'use strict';
// Moves and fighters, as data.
//
// A move:
//   lead     pose keys from the start of the move: [time the pose is reached, pose, seconds taken, ease]
//            (ease: 'in' speeding up, 'out' slowing down, 'lin' straight through at one speed, for a pose
//            that is passed and not stopped in; none: eased in and out)
//   blows    one entry per blow:
//     at       landing time, from the start of the move. Never changes once the move has begun.
//     input    'press' (a hero's attack) or 'guard' (an enemy's: blocked with Space, or dodged with Shift)
//     str, mag its scalings on the striker's STR and MAG (1 is 100%); a hybrid has both (engine.js has
//              the formula)
//     wt       its weight: how heavy it feels (the hold on contact, the knockback) and how much stagger
//              it fills
//     haste    { clean, good }: actions of Haste the striker gains, by timing
//     push     { clean, good }: how far it pushes the target's next turn back, as a share of its wait
//     slow     an enemy's blow: actions of Slow on a hero who takes it in full
//     body     an enemy blow struck with the whole body: no swing smear or slash
//     keys     pose keys timed from the landing: [seconds from the landing, pose, seconds taken, ease].
//              The swing starts 0.045 s before the landing so the freeze on contact catches it mid-cut.
//     wind     when the wind-up sound plays, from the landing (negative: before it), and its name (sfx)
//     slash    the slash drawn for the swing (see Fx.slash)
//   tail     pose keys after the last blow that landed, timed from its landing
//   end      seconds from the last landing until the move is over
//   cutTail, cutEnd   the same, when a missed press ended a chain early
//   reach    how far in front of its target the attacker stands to strike, in art pixels
//   ranged   true: it attacks from where it stands
//   who      the fighter (ART) that performs it, for the checking pages
//   cost     Focus spent (skills)        delay  how far it pushes the fighter's next turn back (1 is normal;
//            the speed classes: Swift 0.6, Quick 0.8, Normal 1, Heavy 1.4, Crushing 1.8)
//   el       its element ('fire'), against a kit's weak and resist lists
//   kind     for skills: 'press', 'hold' (hold the key, let go at the peak) or 'ult' (an ultimate: a cutscene with a press per blow)
//   ult      the move is a fighter's ultimate (its own menu row); on a blow: how the ultimate's effects draw it
//   dashAt   when a hero pushes off toward the target (0.13 s if not given)
//   noCut    a missed press doesn't end the chain: every blow lands (the ultimate)
//   keyed    each press wants one of Q W E R, given in a fresh order each time and shown on screen
//            (the ultimate; a wrong key is a miss)
//   input 'hold': the key goes down while the blade charges; the release is judged against the landing
//
// Rule for the data: the next blow's first key may not begin until 0.16 s after the previous landing,
// because a late press can still arrive until then. The beat-strip page checks this.

const MOVES = {
  // milestone 0's test move: three cuts with uneven gaps, the last one heavy
  testChain: {
    name: 'Three cuts', who: 'puppet', reach: 42,
    lead: [[0.06, 'ready', 0.06], [0.3, 'dash', 0.22]],
    blows: [
      { at: 0.56, input: 'press', wt: 4, str: 1, wind: -0.24, sfx: 'windA',
        keys: [[-0.16, 'gatherA', 0.08], [0, 'cutA', 0.045, 'in'], [0.11, 'followA', 0.06, 'out']],
        slash: { a0: 140, a1: -58, r: 35, w: 8 } },
      { at: 0.96, input: 'press', wt: 4, str: 1, wind: -0.23, sfx: 'windB',
        keys: [[-0.15, 'gatherB', 0.08], [0, 'cutB', 0.045, 'in'], [0.11, 'followB', 0.06, 'out']],
        slash: { a0: -150, a1: 98, r: 35, w: 8 } },
      { at: 1.48, input: 'press', wt: 6, str: 1.5, wind: -0.34, sfx: 'windC',
        keys: [[-0.24, 'gatherC', 0.1], [0, 'cutC', 0.045, 'in'], [0.12, 'followC', 0.07, 'out']],
        slash: { a0: 104, a1: -72, r: 38, w: 11 } },
    ],
    tail: [[0.28, 'settle', 0.12], [0.52, 'home', 0.22]], end: 0.54,
    cutTail: [[0.24, 'slip', 0.1], [0.42, 'settle', 0.12], [0.68, 'home', 0.22]], cutEnd: 0.7,
  },

  // the hero's basic chain: a dash, a falling cut, a rising backhand, and a heavy two-handed cut.
  // The same beats as the test move, which the beat strips and the bot already proved.
  heroChain: {
    name: 'Three cuts', who: 'hero', reach: 58,
    // a held crouch, then a burst that brakes into place (fast start, slowing down)
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.56, input: 'press', wt: 5, str: 1, wind: -0.24, sfx: 'windA',
        keys: [[-0.16, 'gatherA', 0.08], [0, 'cutA', 0.045, 'in'], [0.11, 'followA', 0.06, 'out']],
        slash: { a0: 128, a1: -52, r: 44, w: 8 } },
      { at: 0.96, input: 'press', wt: 5, str: 1, wind: -0.23, sfx: 'windB',
        keys: [[-0.15, 'gatherB', 0.08], [0, 'cutB', 0.045, 'in'], [0.11, 'followB', 0.06, 'out']],
        slash: { a0: -160, a1: 92, r: 44, w: 8 } },
      { at: 1.48, input: 'press', wt: 8, str: 1.6, wind: -0.34, sfx: 'windC',
        keys: [[-0.26, 'gatherC', 0.08], [-0.05, 'coilC', 0.19], [0, 'cutC', 0.045, 'in'], [0.12, 'followC', 0.07, 'out']],
        slash: { a0: 150, a1: -60, r: 46, w: 12 } },
    ],
    tail: [[0.28, 'settle', 0.12], [0.52, 'home', 0.22]], end: 0.54,
    cutTail: [[0.24, 'slip', 0.1], [0.42, 'settle', 0.12], [0.68, 'home', 0.22]], cutEnd: 0.7,
  },

  // ---- the hero's skills
  // Quick Slash (v0.8.0, press): one light cut and straight back out. Swift: his next turn comes much
  // sooner. A press in time gives Haste (the user: "a fast slash which could even have a side effect of
  // speeding you up"): two actions on a clean press, one on a good one.
  quickSlash: {
    name: 'Quick Slash', who: 'hero', reach: 58, cost: 1, delay: 0.6, kind: 'press',
    hint: 'One light cut. Press as it lands.',
    note: 'In time: Haste. Clean 2 actions, good 1.',
    lead: [[0.08, 'ready', 0.07], [0.24, 'dash', 0.15, 'out']],
    blows: [
      { at: 0.48, input: 'press', wt: 4, str: 0.8, haste: { clean: 2, good: 1 }, wind: -0.2, sfx: 'windA',
        keys: [[-0.16, 'qsG', 0.08], [0, 'qsCut', 0.045, 'in'], [0.11, 'qsF', 0.06, 'out']],
        slash: { a0: 100, a1: -30, r: 44, w: 7 } },
    ],
    tail: [[0.22, 'settle', 0.1], [0.4, 'home', 0.18]], end: 0.42,
    cutTail: [[0.22, 'settle', 0.1], [0.4, 'home', 0.18]], cutEnd: 0.42,
  },
  // Rising Ember (press): a low uppercut that carries him into the air, then a plunging two-handed slam.
  risingEmber: {
    name: 'Rising Ember', who: 'hero', reach: 56, cost: 2, delay: 1.4, kind: 'press', el: 'fire',
    hint: 'An uppercut, then a plunging slam. Press as each lands.',
    note: 'A slam in time pushes its next turn back.',
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.62, input: 'press', wt: 7, str: 1.25, mag: 0.3, wind: -0.22, sfx: 'windB',
        keys: [[-0.2, 'reLow', 0.1], [0, 'reRise', 0.045, 'in'], [0.14, 'reUp', 0.12, 'out']],
        slash: { a0: -150, a1: 80, r: 44, w: 9 } },
      { at: 1.12, input: 'press', wt: 12, str: 2.1, mag: 0.5, push: { clean: 0.5, good: 0.25 }, wind: -0.3, sfx: 'windC', burst: true,
        keys: [[-0.22, 'reApex', 0.12], [0, 'reSlam', 0.045, 'in'], [0.14, 'reSlamF', 0.08, 'out']],
        slash: { a0: 160, a1: -70, r: 46, w: 13 } },
    ],
    tail: [[0.3, 'settle', 0.14], [0.56, 'home', 0.22]], end: 0.6,
    cutTail: [[0.26, 'slip', 0.12], [0.44, 'settle', 0.12], [0.7, 'home', 0.22]], cutEnd: 0.72,
  },
  // Heartfire (hold): he draws the blade back to his hip and holds it while it charges. Let go as the
  // blade flares and he runs it through.
  heartfire: {
    name: 'Heartfire', who: 'hero', reach: 60, cost: 3, delay: 1.8, kind: 'hold', el: 'fire',
    hint: 'Hold the key while the blade charges. Let go as it flares.',
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 1.6, input: 'hold', wt: 22, str: 3.6, mag: 1.2, wind: -1.1, sfx: 'charge', pierce: true,
        keys: [[-1.06, 'hfDraw', 0.16], [-0.05, 'hfCoil', 0.85], [0, 'hfThrust', 0.045, 'in'], [0.18, 'hfThrustF', 0.12, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.16], [0.62, 'home', 0.22]], end: 0.66,
    cutTail: [[0.36, 'settle', 0.16], [0.62, 'home', 0.22]], cutEnd: 0.66,
  },
  // ---- the hero's ultimate (v0.5.0): Last Ember, his first. (More ultimates are to be unlocked through
  // progression later; KITS.hero.ult names the one he has.) Costs 6 Focus and has its own menu row.
  // A cutscene (the user: "like a sort of cutscene move"): bars close in over the screen and the camera
  // pushes in while he raises the blade and charges it; then he crosses in a blink and cuts five times.
  // Every cut asks for a press: a press in time hits harder and sets off far more (each clean or good
  // cut stays hanging in the air, and the fifth sets them all off and splits the screen); a missed cut
  // still lands, weak and dull, and the combo goes on (noCut).
  lastEmber: {
    name: 'Last Ember', who: 'hero', reach: 56, cost: 6, delay: 1.8, kind: 'ult', ult: true, noCut: true, keyed: true, el: 'fire',
    hint: 'He charges: press the two keys that come up by him. Then all five cut keys come up: press each as its square closes.',
    note: 'The two charge keys in time: the cuts at full power.',
    // (dashAt: when he pushes off: after the charge)
    dashAt: 2.0,
    // (v0.15.3, the user: "two buttons can be at the initial charge but the rest can be while attacking and
    // actually buttons near him, i don't want the row") Two charge keys come up together by him while he
    // raises the blade (beats: nothing lands; they power the cuts, engine.js fightUltCharge); then each cut's
    // key comes up by him as it comes. The raise to the full charge (ulCall2) now goes with the second key.
    // (v0.15.7, "the next one should appear a second or so later so the player can prepare") the five
    // cut keys come up together a second after the charge, each square closing on its own cut; he holds
    // the blade up, charged, while they come (the cuts all 0.7 s later than in v0.15.6)
    qte: { groups: [[0, 1], [2, 3, 4, 5, 6]] },
    lead: [[0.14, 'ulCall', 0.12]],
    blows: [
      { at: 0.56, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge',
        keys: [[-0.05, 'ulCall', 0.04], [0, 'ulCall', 0.02, 'in']] },
      { at: 0.80, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge',
        keys: [[0, 'ulCall', 0.02, 'in'], [0.25, 'ulCall2', 0.2]] },
      { at: 2.42, input: 'press', wt: 5, str: 0.8, mag: 0.4, wind: -0.16, sfx: 'windA', ult: 'cut',
        keys: [[-0.48, 'ready', 0.1], [-0.26, 'dash', 0.16, 'out'], [-0.16, 'flG', 0.07], [0, 'fl1', 0.045, 'in'], [0.09, 'fl1h', 0.05, 'out']],
        slash: { a0: 150, a1: -40, r: 42, w: 8 } },
      { at: 2.72, input: 'press', wt: 5, str: 0.8, mag: 0.4, wind: -0.1, sfx: 'windB', ult: 'cut',
        keys: [[0, 'fl2', 0.045, 'in'], [0.09, 'fl2h', 0.05, 'out']],
        slash: { a0: -150, a1: 70, r: 42, w: 8 } },
      { at: 3.0, input: 'press', wt: 5, str: 0.8, mag: 0.4, wind: -0.1, sfx: 'windA', ult: 'cut',
        keys: [[0, 'fl3', 0.045, 'in'], [0.09, 'fl3h', 0.05, 'out']],
        slash: { a0: 120, a1: -70, r: 44, w: 9 } },
      { at: 3.28, input: 'press', wt: 5, str: 0.8, mag: 0.4, wind: -0.1, sfx: 'windB', ult: 'cut',
        keys: [[0, 'fl4', 0.045, 'in'], [0.09, 'fl4h', 0.05, 'out']],
        slash: { a0: -170, a1: 40, r: 44, w: 9 } },
      // the fifth: up off the floor with the blade over his head, and down through it
      { at: 3.94, input: 'press', wt: 16, str: 2.6, mag: 1.2, wind: -0.4, sfx: 'charge', ult: 'fall', burst: true,
        keys: [[-0.4, 'ulLow', 0.06], [-0.26, 'ulHang', 0.12], [-0.05, 'ulCoil', 0.2], [0, 'ulSlam', 0.05, 'in'], [0.18, 'ulSlamF', 0.1, 'out']] },
    ],
    tail: [[0.55, 'settle', 0.18], [0.86, 'home', 0.24]], end: 0.9,
  },
  // Cinder Wheel (v0.14.0, press): a skill for a crowd. A flat cut swept round low through the front
  // enemy, then a rising cut; each one sends fire out along the floor through every enemy standing (all:
  // the same blow lands on each). Weaker on one enemy than Rising Ember, far better on three.
  cinderWheel: {
    name: 'Cinder Wheel', who: 'hero', reach: 56, cost: 3, delay: 1.4, kind: 'press', el: 'fire', all: true,
    hint: 'A low sweep, then a rising cut. Each sends fire through every enemy. Press as each lands.',
    note: 'Hits every enemy standing.',
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.62, input: 'press', wt: 6, str: 0.7, mag: 0.25, wind: -0.22, sfx: 'windB', wheel: 1,
        keys: [[-0.2, 'cwLow', 0.1], [0, 'cwCut', 0.045, 'in'], [0.12, 'cwCutF', 0.08, 'out']],
        slash: { a0: -172, a1: 20, r: 50, w: 10 } },
      { at: 1.14, input: 'press', wt: 9, str: 1.1, mag: 0.4, wind: -0.26, sfx: 'windC', wheel: 2,
        keys: [[-0.22, 'reLow', 0.1], [0, 'reRise', 0.045, 'in'], [0.14, 'reUp', 0.12, 'out']],
        slash: { a0: -150, a1: 80, r: 46, w: 11 } },
    ],
    tail: [[0.3, 'settle', 0.14], [0.56, 'home', 0.22]], end: 0.6,
    cutTail: [[0.26, 'slip', 0.12], [0.44, 'settle', 0.12], [0.7, 'home', 0.22]], cutEnd: 0.72,
  },
  // Brace: no attack. A planted stance that takes less damage until his next turn, and Focus.
  brace: {
    name: 'Brace', who: 'hero', ranged: true, delay: 0.8,
    lead: [[0.12, 'bracing', 0.12]], blows: [], tail: [], end: 0.55,
  },

  // ---- the mage's moves (v0.13.0, docs/plan/04 section 4). She fights from where she stands (ranged).
  // (v0.14.2) She presses while a spell charges, never as it hits: the user, "for mages, maybe its better
  // to press the buttons for the charge up itself? ... it feels weird to press the qtes for individual hits
  // unless its like a battlemage". Every press of hers is a beat (beat: true: nothing lands); what hits is
  // a blow with input 'auto' that lands by itself after the charge, as well as the presses went (from: the
  // press it comes from; otherwise all of them; engine.js).
  // Wisp Bolts: her basic attack. Three presses of the action key, each drawing a mote of cold light out of
  // the open book (clean bright, good dim, missed a grey puff); then she flings them, one after another,
  // each hitting as well as its mote was made. Clean presses earn Focus.
  wispBolts: {
    // (echo: v0.17.1, the motes linger like dew: three in time leave a water Echo, so her basic attack sets up
    // the freezing Lance and the arcing Lattice; in the bot fights a twist came up about once a fight)
    name: 'Wisp Bolts', who: 'mage', ranged: true, noCut: true, hint: 'three motes of cold light. Press as each forms, then she throws them. Clean presses earn Focus.', echo: 'water',
    lead: [[0.12, 'ready', 0.1]],
    blows: [
      { at: 0.46, input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'mote', mote: 1,
        keys: [[-0.1, 'moteA', 0.08], [0, 'moteAh', 0.04, 'in']] },
      { at: 0.8, input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'mote', mote: 2,
        keys: [[-0.1, 'moteB', 0.08], [0, 'moteBh', 0.04, 'in']] },
      { at: 1.14, input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'mote', mote: 3,
        keys: [[-0.1, 'moteC', 0.08], [0, 'moteCh', 0.04, 'in']] },
      { at: 1.42, input: 'auto', from: 0, wt: 3, mag: 0.75, bolt: 1,
        keys: [[0, 'boltA', 0.05, 'in'], [0.08, 'boltAh', 0.05, 'out']] },
      { at: 1.56, input: 'auto', from: 1, wt: 3, mag: 0.75, bolt: 1,
        keys: [[0, 'boltB', 0.05, 'in'], [0.08, 'boltBh', 0.05, 'out']] },
      { at: 1.76, input: 'auto', from: 2, wt: 6, mag: 1.25, bolt: 2,
        keys: [[0, 'boltC', 0.06, 'in'], [0.12, 'boltCh', 0.07, 'out']] },
    ],
    tail: [[0.26, 'settle', 0.12], [0.52, 'idle', 0.22]], end: 0.54,
  },
  // Her spells: a key a beat apart, each shown as a rune over her just before its beat (or none, cast
  // blind). Every key charges it; a beat after the last, it goes off by itself. kind 'cast'; noCut: a wrong
  // key weakens the spell, never stops it.
  // Frost Lance: E W Q. Ice grows on the book through the keys, then she throws it through one enemy.
  frostLance: {
    name: 'Frost Lance', who: 'mage', ranged: true, cost: 2, delay: 1, kind: 'cast', el: 'frost', noCut: true, seq: 'EWQ', echo: 'frost', uses: 'water',
    hint: 'Press each key as its rune flares while the ice grows. Then she throws it. Shift as you choose it: blind.',
    note: 'Every key in time: full power. Cast blind: stronger.',
    // (v0.15.7) one steady row: E W Q come up together, evenly spaced
    qte: { groups: [[0, 1, 2]] },
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.74, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 1.14, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trB', 0.09], [0, 'trBh', 0.04, 'in']] },
      { at: 1.54, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      // (v0.14.6: thrown at 1.9, a quarter of a second in the air, so it lands at 2.16)
      { at: 2.16, input: 'auto', wt: 9, mag: 2.4, lance: true, sunder: 2,
        keys: [[-0.35, 'relDraw', 0.09], [-0.26, 'release', 0.04, 'in'], [0, 'releaseF', 0.16, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.14], [0.62, 'idle', 0.24]], end: 0.66,
  },
  // Tidemend: R E (v0.14.1: water; it was Mend, a light spell, in v0.13.0-v0.14.0). Water drawn up into
  // the open book through the keys, then let fall as a soft rain over one hero (ally: aimed at the party).
  mend: {
    name: 'Tidemend', who: 'mage', ranged: true, cost: 2, delay: 0.8, kind: 'cast', el: 'water', noCut: true, ally: true, seq: 'RE', echo: 'water', uses: 'earth',
    // (v0.15.3: each spell's keys have their own rhythm, the user: "i want each abilities qte to feel
    // unique") a ripple: R, and E welling up after it, then a quick double tap
    qte: { groups: [[0, 1]], style: 'ripple' },
    hint: 'Heals one of the party with rain. Press each key as its rune flares. Shift as you choose it: blind.',
    note: 'Heals one ally. Every key in time: full. Cast blind: stronger.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.92, input: 'r', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 1.12, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[0, 'trBh', 0.04, 'in']] },
      { at: 1.52, input: 'auto', wt: 0, heal: 1.8, mend: true,
        keys: [[-0.12, 'relDraw', 0.08], [0, 'mendUp', 0.05, 'in'], [0.2, 'mendUpF', 0.12, 'out']] },
    ],
    tail: [[0.34, 'settle', 0.14], [0.66, 'idle', 0.24]], end: 0.7,
  },
  // Storm Lattice: Q A W S E, down and up across both rows. A net of lightning drawn in the air over one
  // enemy, a node a key; then she throws the book up and down and the net drops. Heavy.
  stormLattice: {
    name: 'Storm Lattice', who: 'mage', ranged: true, cost: 4, delay: 1.4, kind: 'cast', el: 'storm', noCut: true, seq: 'QAWSE', echo: 'storm', uses: 'water',
    // (v0.15.8, the user: "a set for the build of the lattice and a press to execute") Q A W S burst up
    // together and build the net, a node a key, in a quick run; a second later E comes up alone and drops it
    qte: { groups: [[0, 1, 2, 3], [4]], style: 'burst' },
    hint: 'Four keys build the net, a node each. Then one more key drops it. Shift as you choose it: blind.',
    note: 'Every key in time: full power. Cast blind: stronger.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.74, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 0.96, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[0, 'trBh', 0.04, 'in']] },
      { at: 1.18, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[0, 'trAh', 0.04, 'in']] },
      { at: 1.40, input: 's', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[0, 'trBh', 0.04, 'in']] },
      // the drop: E alone, a second after the net is built
      { at: 3.0, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 3.46, input: 'auto', wt: 16, mag: 4.2, storm: true, sunder: 1, push: { clean: 0.35, good: 0.15 },
        keys: [[-0.26, 'stormUp', 0.02], [0, 'stormDown', 0.045, 'in'], [0.16, 'stormDownF', 0.1, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.16], [0.7, 'idle', 0.26]], end: 0.74,
  },
  // She is an elemental mage (the user, 2026-12-04: "I was thinking more that she would be an elemental
  // mage rather than light mage"): frost, storm, water, earth and wind, each with its own spells. (Fire is
  // the hero's.)
  // Stone Ward (v0.14.0 as Lumen Ward; earth since v0.14.1): W R Q. Stones torn up out of the floor that
  // circle each of the party (party: no one to choose) and take the damage of enemy blows until they are
  // all knocked away, or until her next turn.
  stoneWard: {
    name: 'Stone Ward', who: 'mage', ranged: true, cost: 3, delay: 1, kind: 'cast', el: 'earth', noCut: true, ally: true, party: true, seq: 'WRQ', echo: 'earth', uses: 'frost',
    // (v0.15.3) heavy stamps, slow and wide apart; (v0.15.7) all three big keys come up as one set
    qte: { groups: [[0, 1, 2]], style: 'stamp' },
    hint: 'Stones circle the whole party and take blows. Press each key as its rune flares. Shift: blind.',
    note: 'A ward on each ally, until her next turn.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.74, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 1.24, input: 'r', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trB', 0.09], [0, 'trBh', 0.04, 'in']] },
      { at: 1.74, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 2.12, input: 'auto', wt: 0, ward: 1.0, shell: true,
        keys: [[-0.12, 'relDraw', 0.08], [0, 'wardOpen', 0.05, 'in'], [0.2, 'wardOpenF', 0.12, 'out']] },
    ],
    tail: [[0.34, 'settle', 0.14], [0.66, 'idle', 0.24]], end: 0.7,
  },
  // Tailwind (v0.14.0 as Quicken; wind since v0.14.1): Q W. Wind gathered on the book, then flicked at one
  // of the party (or herself), winding round them: Haste, two actions when every key is clean, one
  // otherwise. Quick.
  tailwind: {
    name: 'Tailwind', who: 'mage', ranged: true, cost: 2, delay: 0.8, kind: 'cast', el: 'wind', noCut: true, ally: true, seq: 'QW', echo: 'wind', uses: 'storm',
    // (v0.15.3) a flick: Q and W come up at once and go as one fast roll
    qte: { groups: [[0, 1]], style: 'flick' },
    hint: 'Haste on one of the party. Press each key as its rune flares. Shift as you choose it: blind.',
    note: 'Every key clean: Haste for 2 actions. Otherwise 1.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.96, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[-0.1, 'trA', 0.09], [0, 'trAh', 0.04, 'in']] },
      { at: 1.16, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune',
        keys: [[0, 'trBh', 0.04, 'in']] },
      { at: 1.52, input: 'auto', wt: 0, quicken: true, flick: true,
        keys: [[-0.12, 'relDraw', 0.08], [0, 'quick', 0.04, 'in'], [0.16, 'quickF', 0.1, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.14], [0.6, 'idle', 0.24]], end: 0.64,
  },
  // Spiral Weave (v0.14.3): her first ultimate, kept small on purpose (the user, 2026-12-04: "i want the
  // ult changed to something else not so grand yet as this is just the beginning versions of these
  // chars"; it replaced Wishfall, then Confluence, which filled the screen). A cutscene like his, on one
  // enemy. Five keys over both rows (keyed: 'spell'), shown in an arc round her, a fresh order each time, all of them
  // the charge: each spins one element round the open book as a ring (frost, storm, water, earth, wind).
  // Then she looses them as one beam of five twisted strands: each strand strikes as well as its key was
  // pressed (from), with its own element (weaknesses count), and they end in a knot of all five.
  spiralWeave: {
    name: 'Spiral Weave', who: 'mage', ranged: true, cost: 6, delay: 1.4, kind: 'ult', ult: true, noCut: true, keyed: 'spell', uses: 'all',
    // (v0.15.3, no row: "i don't want the row") all five keys come up in an arc round her, one after
    // another, and are pressed in order round it
    qte: { groups: [[0, 1, 2, 3, 4]], style: 'arc' },
    hint: 'Five keys over both rows, shown in order, each spinning an element round the book. Then she looses them at one enemy.',
    note: 'One enemy, an element a strand, then the knot of all five.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.9, input: 'press', beat: true, wt: 0, el: 'frost', wind: -0.1, sfx: 'rune', ult: 'charge', keys: [[-0.06, 'trA', 0.05], [0, 'trAh', 0.04, 'in']] },
      { at: 1.22, input: 'press', beat: true, wt: 0, el: 'storm', wind: -0.1, sfx: 'rune', ult: 'charge', keys: [[-0.06, 'trB', 0.05], [0, 'trBh', 0.04, 'in']] },
      { at: 1.52, input: 'press', beat: true, wt: 0, el: 'water', wind: -0.1, sfx: 'rune', ult: 'charge', keys: [[-0.06, 'trA', 0.05], [0, 'trAh', 0.04, 'in']] },
      { at: 1.84, input: 'press', beat: true, wt: 0, el: 'earth', wind: -0.1, sfx: 'rune', ult: 'charge', keys: [[-0.06, 'trB', 0.05], [0, 'trBh', 0.04, 'in']] },
      { at: 2.14, input: 'press', beat: true, wt: 0, el: 'wind', wind: -0.1, sfx: 'rune', ult: 'charge', keys: [[-0.06, 'trA', 0.05], [0, 'trAh', 0.04, 'in']] },
      // loosed: the strands, one after another down the beam
      { at: 2.56, input: 'auto', from: 0, wt: 3, mag: 0.8, el: 'frost', ult: 'star', keys: [[-0.12, 'relDraw', 0.08], [0, 'release', 0.04, 'in']] },
      { at: 2.68, input: 'auto', from: 1, wt: 3, mag: 0.8, el: 'storm', ult: 'star', keys: [[0, 'release', 0.02]] },
      { at: 2.8, input: 'auto', from: 2, wt: 3, mag: 0.8, el: 'water', ult: 'star', keys: [[0, 'release', 0.02]] },
      { at: 2.92, input: 'auto', from: 3, wt: 3, mag: 0.8, el: 'earth', ult: 'star', keys: [[0, 'release', 0.02]] },
      { at: 3.04, input: 'auto', from: 4, wt: 3, mag: 0.8, el: 'wind', ult: 'star', keys: [[0, 'release', 0.02]] },
      // the knot
      { at: 3.3, input: 'auto', wt: 12, mag: 2.0, ult: 'fall', keys: [[-0.1, 'relDraw', 0.06], [0, 'release', 0.04, 'in'], [0.16, 'releaseF', 0.1, 'out']] },
    ],
    tail: [[0.4, 'settle', 0.16], [0.76, 'idle', 0.24]], end: 0.8,
  },
  // ---- the enemies' attacks (v0.6.0). The user: "design attacks from the enemy and have blocks be
  // allowed in the same sort of way - a perfect block deflects all damage, and a perfect string of perfect
  // blocks will be a counter attack ... theres no timing square, the player needs to figure out when to
  // press based on experience ... they def need some wind up to moves to allow players a chance to
  // respond". So:
  //  - every blow is blocked with Space (input 'guard'; Shift dodges too, but a dodge never counts toward
  //    a counter);
  //  - nothing on screen says when: each attack is learned from its wind-up, which is long and plain (a
  //    pose held for half a second or more before the first blow), and from its sound;
  //  - some strings hold their last wind-up longer than the beat before it, to catch a press made on
  //    rhythm alone;
  //  - body: the fighter strikes with its whole body (no swing smear or slash).

  // The golem: slow and heavy. Each swing is drawn back a long way first.
  // Haymaker: walks over, draws its fist right back and holds it, then punches.
  // (v0.21.0: every key below is new, the landings are not. It bounds over, its speed kept from one bound
  // to the next; each wind-up is two or three poses it moves through, never one it waits in; the body goes
  // first and the fist after it; the follow-through is long enough to see.)
  slam: {
    name: 'Haymaker', who: 'golem', reach: 64,
    lead: [[0.24, 'walk1', 0.24, 'in'], [0.5, 'walk2', 0.26, 'lin'], [0.72, 'walk3', 0.22, 'out']],
    blows: [
      { at: 1.7, input: 'guard', wt: 10, str: 0.85, wind: -0.6, sfx: 'gWind',
        keys: [[-0.7, 'cockA', 0.2], [-0.42, 'cock', 0.28], [-0.14, 'cockB', 0.28], [-0.05, 'punchA', 0.09, 'in'], [0, 'punch', 0.05, 'lin'], [0.16, 'punchF', 0.16, 'out']] },
    ],
    tail: [[0.34, 'recover', 0.18], [0.52, 'turn', 0.18, 'in'], [0.8, 'runHome', 0.28, 'lin'], [0.94, 'home', 0.14, 'out']], end: 0.95,
  },
  // Overhead smash: swings both fists down and back, heaves them up overhead, and brings them down.
  smash: {
    name: 'Overhead smash', who: 'golem', reach: 56,
    lead: [[0.24, 'walk1', 0.24, 'in'], [0.5, 'walk2', 0.26, 'lin'], [0.72, 'walk3', 0.22, 'out']],
    blows: [
      { at: 1.85, input: 'guard', wt: 13, str: 1.1, wind: -0.8, sfx: 'gWind',
        keys: [[-0.84, 'dip', 0.2], [-0.52, 'raise', 0.3, 'out'], [-0.12, 'raised', 0.4], [0, 'smash', 0.12, 'in'], [0.16, 'smashF', 0.16, 'out']] },
    ],
    tail: [[0.36, 'recover', 0.2], [0.54, 'turn', 0.18, 'in'], [0.84, 'runHome', 0.3, 'lin'], [0.98, 'home', 0.14, 'out']], end: 1.0,
  },
  // Ground pound: from where it stands it lifts both fists and pounds the floor; a wave runs along the
  // floor and breaks on the hero. Block as it arrives. Taken in full, it knocks him off his feet: Slow
  // for his next two actions.
  pound: {
    name: 'Ground pound', who: 'golem', ranged: true,
    lead: [[0.15, 'brace', 0.15]],
    blows: [
      { at: 1.25, input: 'guard', wt: 11, str: 0.9, slow: 2, wind: -0.72, sfx: 'gRumble', poundAt: -0.34, body: true,
        keys: [[-0.86, 'poundDip', 0.2], [-0.5, 'lift', 0.34, 'out'], [-0.34, 'pound', 0.14, 'in'], [-0.2, 'poundF', 0.12, 'out'], [0, 'poundF', 0.01], [0.24, 'rise', 0.22]] },
    ],
    tail: [[0.5, 'home', 0.25]], end: 0.55,
  },
  // One-two and the hammer: a haymaker, an uppercut off its follow-through, then both fists up and down.
  // The hammer comes a beat later than the rhythm of the punches says.
  barrage: {
    name: 'One-two and the hammer', who: 'golem', reach: 60, delay: 1.3,
    lead: [[0.24, 'walk1', 0.24, 'in'], [0.5, 'walk2', 0.26, 'lin'], [0.72, 'walk3', 0.22, 'out']],
    blows: [
      { at: 1.62, input: 'guard', wt: 6, str: 0.5, wind: -0.55, sfx: 'gWind',
        keys: [[-0.66, 'cockA', 0.2], [-0.4, 'cock', 0.26], [-0.14, 'cockB', 0.26], [-0.05, 'punchA', 0.09, 'in'], [0, 'punch', 0.05, 'lin'], [0.14, 'punchF', 0.14, 'out']] },
      { at: 2.24, input: 'guard', wt: 6, str: 0.5, wind: -0.3, sfx: 'gWind', smear: 'far',
        keys: [[-0.25, 'cock2', 0.2], [-0.06, 'punch2A', 0.14, 'in'], [0, 'punch2', 0.06, 'lin'], [0.14, 'punch2F', 0.14, 'out']] },
      { at: 3.45, input: 'guard', wt: 9, str: 0.75, wind: -0.78, sfx: 'gWind',
        keys: [[-0.84, 'dip', 0.2], [-0.52, 'raise', 0.3, 'out'], [-0.12, 'raised', 0.4], [0, 'smash', 0.12, 'in'], [0.16, 'smashF', 0.16, 'out']] },
    ],
    tail: [[0.36, 'recover', 0.2], [0.54, 'turn', 0.18, 'in'], [0.84, 'runHome', 0.3, 'lin'], [0.98, 'home', 0.14, 'out']], end: 1.0,
  },

  // ---- the Tusker: a bristle-backed boar fiend
  // Gore: trots over, drops its head low and holds it, then hooks its tusks up.
  // (v0.21.0: every key below is new, the landings are not.)
  gore: {
    name: 'Gore', who: 'tusker', reach: 80, delay: 1,
    lead: [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out']],
    blows: [
      { at: 1.26, input: 'guard', wt: 9, str: 1, wind: -0.5, sfx: 'tSnort',
        keys: [[-0.5, 'lower', 0.2], [-0.32, 'scrape', 0.16], [-0.14, 'gather', 0.18], [-0.05, 'drive', 0.09, 'in'], [0, 'hook', 0.05, 'lin'], [0.14, 'hookF', 0.14, 'out']] },
    ],
    tail: [[0.32, 'settle', 0.18], [0.52, 'turn', 0.2, 'in'], [0.74, 'trotHome', 0.22, 'lin'], [0.9, 'home', 0.16, 'out']], end: 0.92,
  },
  // Charge: stamps twice where it stands, sinks back on its haunches, springs, and gallops across the
  // floor, faster all the way. Block it as it reaches you.
  charge: {
    name: 'Charge', who: 'tusker', reach: 54, delay: 1.2,
    lead: [[0.2, 'paw', 0.12], [0.36, 'pawDown', 0.1], [0.56, 'paw', 0.12], [0.8, 'set', 0.2]],
    blows: [
      { at: 1.38, input: 'guard', wt: 12, str: 1.3, wind: -0.62, sfx: 'tSquealC', body: true,
        keys: [[-0.43, 'spring', 0.14], [-0.03, 'charge1', 0.4, 'in'], [0, 'ram', 0.03, 'lin'], [0.16, 'ramF', 0.16, 'out']] },
    ],
    tail: [[0.38, 'skid', 0.2], [0.58, 'turn', 0.2, 'in'], [0.84, 'trotHome', 0.26, 'lin'], [1.0, 'home', 0.16, 'out']], end: 1.02,
  },
  // Rear and stamp: trots over, sinks, heaves itself up on its hind legs, paws the air, and crashes down.
  rear: {
    name: 'Rear and stamp', who: 'tusker', reach: 72, delay: 1.2,
    lead: [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 13, str: 1.4, wind: -0.66, sfx: 'tSnort', smear: 'hoof',
        keys: [[-0.78, 'rearSink', 0.18], [-0.5, 'rearUp', 0.26, 'out'], [-0.3, 'rearPaw', 0.2], [-0.12, 'rearHigh', 0.18], [0, 'stamp', 0.12, 'in'], [0.14, 'stampF', 0.14, 'out']] },
    ],
    tail: [[0.36, 'stampUp', 0.2], [0.56, 'turn', 0.2, 'in'], [0.78, 'trotHome', 0.22, 'lin'], [0.94, 'home', 0.16, 'out']], end: 0.96,
  },
  // Frenzy: two hooks, the second thrown out of the first one's recoil, then it rears up and stamps.
  frenzy: {
    name: 'Frenzy', who: 'tusker', reach: 76, delay: 1.3,
    lead: [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out']],
    blows: [
      { at: 1.26, input: 'guard', wt: 5, str: 0.55, wind: -0.5, sfx: 'tSnort',
        keys: [[-0.5, 'lower', 0.2], [-0.32, 'scrape', 0.16], [-0.14, 'gather', 0.18], [-0.05, 'drive', 0.09, 'in'], [0, 'hook', 0.05, 'lin'], [0.12, 'hookF', 0.12, 'out']] },
      { at: 1.9, input: 'guard', wt: 5, str: 0.55, wind: -0.3, sfx: 'tSnort',
        keys: [[-0.27, 'gather', 0.19], [-0.05, 'drive', 0.1, 'in'], [0, 'hook', 0.05, 'lin'], [0.12, 'hookF', 0.12, 'out']] },
      { at: 3.08, input: 'guard', wt: 8, str: 0.9, wind: -0.7, sfx: 'tSnort', smear: 'hoof',
        keys: [[-0.78, 'rearSink', 0.18], [-0.5, 'rearUp', 0.26, 'out'], [-0.3, 'rearPaw', 0.2], [-0.12, 'rearHigh', 0.18], [0, 'stamp', 0.12, 'in'], [0.14, 'stampF', 0.14, 'out']] },
    ],
    tail: [[0.36, 'stampUp', 0.2], [0.56, 'turn', 0.2, 'in'], [0.78, 'trotHome', 0.22, 'lin'], [0.94, 'home', 0.16, 'out']], end: 0.96,
  },

  // ---- the Duskwing: a wyvern that hovers
  // (v0.21.0, the user: "make it use its whole body ... so they arent flashing into attacks but actually using
  // physical movement". Every enemy attack is now moved through, not jumped to: no wind-up is held dead
  // still, each strike travels through in-between poses with the body leading what strikes, and carries on
  // past the blow. The blows land when they always did: only the keys round them changed.)
  // Rake: it springs, rows itself over low, brakes upright with its wings thrown wide; hangs there on one
  // beat of its wings; drops on him feet first; and off the rebound dives along its own neck to bite.
  rake: {
    name: 'Rake', who: 'duskwing', reach: 58, delay: 1,
    lead: [[0.12, 'launch', 0.12], [0.42, 'glide', 0.3, 'in'], [0.6, 'flare', 0.18, 'out']],
    blows: [
      { at: 1.18, input: 'guard', wt: 5, str: 0.6, wind: -0.45, sfx: 'dScreech',
        keys: [[-0.4, 'rakeBack', 0.18, 'out'], [-0.24, 'rakeHang', 0.16], [-0.11, 'rakeTop', 0.13], [0, 'rake1', 0.11, 'in'], [0.13, 'rake1F', 0.13, 'out']] },
      { at: 1.6, input: 'guard', wt: 5, str: 0.6, wind: -0.14, sfx: 'dFlap',
        keys: [[-0.14, 'biteBack', 0.12], [0, 'bite', 0.14, 'in'], [0.14, 'biteF', 0.14, 'out']] },
    ],
    tail: [[0.34, 'flyOut', 0.2], [0.66, 'home', 0.32]], end: 0.7,
  },
  // Dive: climbs on hard beats, hangs at the top with its wings wide, tips over and folds into a dart,
  // falls faster and faster, and throws its wings open as it lands on the hero feet first.
  dive: {
    name: 'Dive', who: 'duskwing', reach: 18, delay: 1.2,
    lead: [[0.1, 'launch', 0.1], [0.4, 'climb', 0.3, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 9, str: 1.1, wind: -0.62, sfx: 'dDive', body: true,
        keys: [[-0.66, 'stall', 0.24], [-0.4, 'fold', 0.2], [-0.07, 'dropA', 0.3, 'in'], [0, 'grab', 0.07, 'lin'], [0.2, 'grabF', 0.18, 'out']] },
    ],
    tail: [[0.42, 'flyOut', 0.2], [0.72, 'home', 0.3]], end: 0.76,
  },
  // Flurry: a claw from each foot, the second off the rebound of the first; then it swings round in the
  // air on a beat of its wings, hangs with its tail coiled over it, and whips the blade down.
  flurry: {
    name: 'Flurry', who: 'duskwing', reach: 58, delay: 1.2,
    lead: [[0.12, 'launch', 0.12], [0.41, 'glide', 0.29, 'in'], [0.58, 'flare', 0.17, 'out']],
    blows: [
      { at: 1.16, input: 'guard', wt: 4, str: 0.5, wind: -0.42, sfx: 'dScreech',
        keys: [[-0.4, 'rakeBack', 0.18, 'out'], [-0.24, 'rakeHang', 0.16], [-0.11, 'rakeTop', 0.13], [0, 'rake1', 0.11, 'in'], [0.13, 'rake1F', 0.13, 'out']] },
      { at: 1.56, input: 'guard', wt: 4, str: 0.5, wind: -0.14, sfx: 'dFlap',
        keys: [[-0.12, 'rakeBack2', 0.12], [0, 'rake2', 0.12, 'in'], [0.12, 'rake2F', 0.12, 'out']] },
      { at: 2.42, input: 'guard', wt: 5, str: 0.6, wind: -0.5, sfx: 'dScreech',
        keys: [[-0.5, 'lashBack', 0.2], [-0.3, 'lashTurn', 0.2], [-0.12, 'lashCock', 0.18], [0, 'lash', 0.12, 'in'], [0.12, 'lashF', 0.12, 'out']] },
    ],
    tail: [[0.34, 'flyOut', 0.2], [0.66, 'home', 0.32]], end: 0.7,
  },
};



// Fighters. hp and stats (STR, MAG, DEF, RES, SPD, CRIT percent, CDMG percent: engine.js has the formula). stagger: the size of an enemy's stagger gauge. basic: the
// move the action key starts. counter: the STR scaling of the riposte after every blow of an enemy's attack is blocked perfectly (more for longer strings: COUNTER_PER_BLOW
// in engine.js). weak, resist: lists of elements. passive: never takes a turn. ai(F, unit): picks an enemy's move.
// (v0.8.0: the numbers are set so each fight takes as many clean chains, and each enemy blow takes the same share of the hero's health, as before the stats came in:
// tools/check.js prints both.)
const KITS = {
  puppet: { name: 'Stand-in', art: 'puppet', hp: 300, stats: { str: 25, def: 10, spd: 20 }, basic: 'testChain', counter: 1.9 },
  post: { name: 'Training post', art: 'post', hp: 600, stats: { def: 10 }, passive: true },
  // heat: his Heat holds this much (v0.16.4: 10, shown as 5 embers in halves; engine.js HEAT_*)
  hero: { name: 'Hero', art: 'hero', hp: 520, heat: 10, stats: { str: 30, mag: 14, def: 20, res: 12, spd: 24, crit: 5, cdmg: 0 },
    basic: 'heroChain', counter: 1.9, skills: ['quickSlash', 'risingEmber', 'heartfire', 'cinderWheel'], ult: 'lastEmber', brace: 'brace',
    // (v0.31.2) his hits in time can Burn: base chance, more for each point of Heat (the user: "Maybe hero can apply burn at a chance, increased by heat?")
    burns: { base: 0.1, per: 0.03 } },
  // The mage (v0.13.0): the party's second member, a caster. Low health and DEF, high MAG and RES. Her
  // counter is a spell (counterMag: on MAG). heals: the spell a bot mends with.
  mage: { name: 'Mage', art: 'mage', hp: 400, stats: { str: 10, mag: 34, def: 12, res: 26, spd: 21, crit: 5, cdmg: 0 },
    echoes: 4, basic: 'wispBolts', counterMag: 1.9, skills: ['frostLance', 'mend', 'stoneWard', 'tailwind', 'stormLattice'], ult: 'spiralWeave', heals: 'mend', wards: 'stoneWard', brace: 'brace' },
  // (v0.7.0: normal enemies have three attack patterns each; the golem, an elite, has four. Rear and
  // stamp stays in MOVES for later.)
  // (No fighter has Plate yet. The user, 2026-12-04: "plate is good, and it should be something introduced later,
  // after the mage gets made". The stat works: add plate: n to an enemy's stats. With Plate 30 the golem was tuned to 1800 health.)
  golem: { name: 'Sparring Golem', art: 'golem', hp: 2400, stats: { str: 42, def: 40, res: 5, spd: 18 }, stagger: 46, weak: ['storm'], moves: ['slam', 'smash', 'pound', 'barrage'], ai: (F, u) => aiMix(F, u, ['slam', 'barrage', 'smash', 'pound']) },
  tusker: { name: 'Tusker', art: 'tusker', hp: 1200, stats: { str: 32, def: 15, res: 10, spd: 18 }, stagger: 28, weak: ['frost'], moves: ['gore', 'charge', 'frenzy'], ai: (F, u) => aiMix(F, u, ['gore', 'frenzy', 'charge']) },
  duskwing: { name: 'Duskwing', art: 'duskwing', hp: 580, stats: { str: 28, def: 5, res: 15, spd: 24, eva: 15 }, stagger: 16, weak: ['storm'], resist: ['frost'], moves: ['rake', 'dive', 'flurry'], ai: (F, u) => aiMix(F, u, ['rake', 'flurry', 'dive']) },
};

// An enemy's pick: each of its attacks once, in order, then a seeded mix that never uses one three
// times running.
function aiMix(F, u, list) {
  const m = u.mem;
  m.n = (m.n || 0) + 1;
  let id = m.n <= list.length ? list[m.n - 1] : list[Math.floor(F.rng() * list.length)];
  if (m.n > list.length && id === m.last && id === m.last2) id = list[(list.indexOf(id) + 1) % list.length];
  m.last2 = m.last; m.last = id;
  return id;
}

const FIGHTS = {
  golem: { name: 'The Sparring Golem', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'golem', x: 452, y: FIGHT_Y }] },
  tuskers: { name: 'Two Tuskers', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
    enemies: [{ kind: 'tusker', name: 'Tusker A', x: 440, y: FIGHT_Y + 14 }, { kind: 'tusker', name: 'Tusker B', x: 520, y: FIGHT_Y - 14 }] },
  pack: { name: 'Tusker and Duskwings', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
    enemies: [{ kind: 'tusker', x: 430, y: FIGHT_Y + 12 }, { kind: 'duskwing', name: 'Duskwing A', x: 486, y: FIGHT_Y - 22 }, { kind: 'duskwing', name: 'Duskwing B', x: 556, y: FIGHT_Y + 2 }] },
  test: { heroes: [{ kind: 'puppet', x: 196, y: FIGHT_Y }], enemies: [{ kind: 'post', x: 444, y: FIGHT_Y }] },
};

// A fight with the party (v0.13.0): the hero in front and the mage behind him, each with what the run
// carries (party: [{ kind, hp, hpMax, stats }]). With two heroes the enemies have PARTY_HP times their
// health, so a fight takes about as many of their turns as it does against him alone.
// (v0.17.2) and PARTY_STR times their strength (PARTY_SPD their speed, left at 1): with two to aim at,
// each of the party took half the blows, and a weak player's party won every fight with three quarters of
// its health left. Now (30% clean) it wins most, with about half; a strong player's party is unchanged.
const PARTY_HP = 1.6, PARTY_STR = 1.9, PARTY_SPD = 1.0;
// (v0.26.0) three heroes (two companions, chosen at the Gate): the enemies grow again
const PARTY3_HP = 2.5, PARTY3_STR = 2.9;
function withParty(def, party) {
  if (!party || !party.length) return def;
  const h = def.heroes[0], out = Object.assign({}, def, { party: true });
  out.heroes = [Object.assign({}, h, { x: h.x + 6, y: h.y + 10 })].concat(party.map((p, i) => Object.assign({ x: h.x - 44 - i * 40, y: h.y - 14 + i * 8 }, p)));
  out.enemies = def.enemies.map(e => { const st = Object.assign({}, KITS[e.kind].stats, e.stats || {}); st.str = Math.round((st.str || 0) * (party.length > 1 ? PARTY3_STR : PARTY_STR)); st.spd = Math.round((st.spd || 20) * PARTY_SPD); return Object.assign({}, e, { hpMax: Math.round((e.hpMax || KITS[e.kind].hp) * (party.length > 1 ? PARTY3_HP : PARTY_HP)), stats: st }); });
  return out;
}

// What a blow does, in words (the move cards and the checking page): its scalings, or what it gives
function blowScale(b) {
  const pc = v => Math.round(v * 100) + '%';
  if (b.heal) return 'heals ' + pc(b.heal) + ' MAG';
  if (b.ward) return 'wards ' + pc(b.ward) + ' MAG';
  if (b.quicken) return 'Haste';
  return [b.str ? pc(b.str) + ' STR' : '', b.mag ? pc(b.mag) + ' MAG' : ''].filter(Boolean).join(' + ') + (b.healAll ? ', heals all ' + pc(b.healAll) + ' MAG' : '');
}

// (v0.27.2, v0.28.2) The duelist unmasking: he goes home first (the user: "take his mask off AFTER he gets back, so he
// can take a few seconds to play his animation"), then his far hand goes to the mask, pulls it away with his head
// tossed back (the flick, at UNMASK_AT), swings out wide behind him with the mask in it, and holds there a moment.
// Keys from the last landing; the move ends at UNMASK_END.
const UNMASK_TAIL = [[0.24, 'settle', 0.12], [0.5, 'home', 0.22], [0.86, 'mkFace', 0.26], [1.16, 'mkFace', 0.3], [1.3, 'mkPull', 0.12, 'out'], [1.54, 'mkSwing', 0.2, 'out'], [2.0, 'mkHold', 0.3], [2.4, 'home', 0.34]];
const UNMASK_AT = 1.3, UNMASK_END = 2.45;
// (v0.28.1, v0.28.2) and putting it back on once his Marks are spent, the same backwards: home, the mask in his hand
// swung out wide behind him (from REMASK_SHOW), held, brought round and set on his face (at REMASK_AT).
const REMASK_TAIL = [[0.24, 'settle', 0.12], [0.5, 'home', 0.22], [0.8, 'mkSwing', 0.24, 'out'], [1.08, 'mkHold', 0.26], [1.26, 'mkPull', 0.16, 'in'], [1.38, 'mkFace', 0.1, 'in'], [1.74, 'mkFace', 0.3], [2.1, 'home', 0.32]];
const REMASK_SHOW = 0.66, REMASK_AT = 1.38, REMASK_END = 2.15;
// Every pose key of an action so far, with times on the fight clock, in order.
function actionKeys(a) {
  const m = a.move, K = [];
  const add = (t, k) => K.push({ t: t + k[0], pose: k[1], in: k[2], ease: k[3] });
  for (const k of m.lead || []) add(a.t0, k);
  if (a.callKeys) { for (const k of a.callKeys) add(0, k); K.sort((p, q) => p.t - q.t); }          // (v0.27.0) a song's call, on the fight clock
  const n = a.done ? a.bi : a.blows.length;
  for (let i = 0; i < n; i++) { const b = a.blows[i]; for (const k of b.def.keys) add(b.L, k); }
  // (v0.27.2) a move that filled an enemy with the duelist's Marks ends with him taking his mask off
  // (v0.29.0) a move that leaves him past the enemy (m.blink): he blinks home first, and the rest follows from there
  // (a pose that would send him back out to the strike point becomes one where he stands)
  const bl = a.done && m.blink || 0;
  if (bl) add(a.lastL, [bl, 'home', 0.02, 'in']);
  if (a.done) for (const k of (a.unmask ? UNMASK_TAIL : a.remask ? REMASK_TAIL : a.cut ? m.cutTail || m.tail : m.tail)) add(a.lastL + bl, bl && k[1] === 'settle' ? [k[0], 'ready', k[2], k[3]] : k);
  return K;
}

// The pose at time t: every channel eased at one speed from the last pose reached to the next.
// base: the pose before the first key. P: the fighter's table of poses.
function poseAt(K, P, base, t) {
  let cur = P[base], out = cur;
  for (const k of K) {
    if (t >= k.t) { cur = out = P[k.pose]; continue; }
    if (t > k.t - k.in) {
      let u = (t - (k.t - k.in)) / k.in;
      u = k.ease === 'in' ? u * u : k.ease === 'out' ? 1 - (1 - u) * (1 - u) : k.ease === 'lin' ? u : smooth(u);
      const to = P[k.pose]; out = {};
      for (const c in cur) out[c] = cur[c] + (to[c] - cur[c]) * u;
    }
    break;
  }
  return out;
}

// Checks a move's data against the rules above. Returns a list of problems (empty when it's sound).
function checkMove(id) {
  const m = MOVES[id], bad = [];
  let prevEnd = (m.lead || []).reduce((a, k) => Math.max(a, k[0]), 0);
  m.blows.forEach((b, i) => {
    const first = b.at + b.keys[0][0] - b.keys[0][2];
    if (i === 0 && first < prevEnd - 1e-9) bad.push(`blow 1 gathers at ${first.toFixed(3)} before the lead ends at ${prevEnd.toFixed(3)}`);
    // (a blow that takes no press, after another, needs no room for a late press)
    if (i > 0 && !(b.input === 'auto' && m.blows[i - 1].input === 'auto') && first < m.blows[i - 1].at + 0.16 - 1e-9) bad.push(`blow ${i + 1} gathers ${(first - m.blows[i - 1].at).toFixed(3)} s after the last landing (needs 0.16)`);
    if (!b.keys.some(k => k[0] === 0)) bad.push(`blow ${i + 1} has no pose on its landing`);
    for (let j = 1; j < b.keys.length; j++) if (b.keys[j][0] - b.keys[j][2] < b.keys[j - 1][0] - 1e-9) bad.push(`blow ${i + 1} key ${j + 1} starts before key ${j} is reached`);
  });
  return bad;
}
