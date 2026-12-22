'use strict';
// THE ARCHER'S LORE, ROUND TWO (plan 29, docs/plan/done/29-archer-lore.md). The user, 2026-12-09: lore from "elites bosses
// and normal enemies that have something unique they do", each with new animations ("dont reuse old animations and
// create new ones since you have a better idea of what i like"). Each move: her own take on the enemy's trick, drawn
// and let go on the notch like all her shots, with poses and effects of its own.
//
// Data first (MOVES, LORE), then the page: poses, effects, sounds.

// ---------------------------------------------------------------- 1. Tether Shot (the Sackhead's Yo-Yo Roll)
// The Sackhead bowls its millstone past you on a rope and yanks it back into you from behind. Hers: she knots a cord to
// an arrow and shoots it low through the target and into the ground behind it. The cord now runs through it. Her second
// draw is the haul: she winds the cord round her forearm, leaning back as it goes taut, and on the notch throws her whole
// weight back. The arrow rips out of the ground and tears back through it tail first, and she snatches it out of the air.
Object.assign(MOVES, {
  tetherShot: {
    name: 'Tether Shot', who: 'archer', lore: 'sackhead', ranged: true, cost: 2, delay: 1.1, kind: 'hold', noCut: true, ts: true,
    hint: 'A corded arrow through the targeted enemy into the ground. Then haul it back through.',
    note: 'Two hits. The haul back can\'t miss, and Slows the enemy for 2 turns.',
    lead: [[0.2, 'tsKnot', 0.14], [0.42, 'tsKnot2', 0.1]],
    blows: [
      { at: 1.24, input: 'hold', wt: 8, str: 1.0, shaft: true, ts: 1, fly: 0.09, wind: -0.8, sfx: 'draw', notch: 0.62,
        keys: [[-0.78, 'tsDraw', 0.2], [-0.05, 'tsFull', 0.58], [0, 'tsLoose', 0.045, 'in'], [0.1, 'tsLooseF', 0.08, 'out'], [0.24, 'tsGrab', 0.12], [0.42, 'tsBrace', 0.16]] },
      { at: 2.5, input: 'hold', wt: 14, str: 1.5, shaft: true, ts: 2, fly: 0.045, noEvade: true, slows: 2, wind: -0.74, sfx: 'draw', notch: 0.48,
        keys: [[-0.72, 'tsWind', 0.14], [-0.5, 'tsWind2', 0.16], [-0.3, 'tsWind', 0.12], [-0.05, 'tsHaul', 0.24], [0, 'tsYank', 0.05, 'in'], [0.12, 'tsYankF', 0.1, 'out'], [0.26, 'tsCatch', 0.1, 'in'], [0.46, 'tsTwirl', 0.16]] },
    ],
    tail: [[0.72, 'tsStow', 0.18], [0.98, 'idle', 0.22]], end: 1.02,
  },

  // ---------------------------------------------------------------- 2. Burrow Shot (the Rockjaw's Burrow)
  // The Rockjaw dives into the floor and comes up under you. Hers: up on her toes over the spot, she shoots straight down
  // in front of her feet, then drops to one knee with her palm on the floor, listening. A ridge of heaving floor runs out
  // under the stage; she points, and the arrow bursts up under the target with a fan of broken slabs and a choking cloud.
  // (Two blows: the shot into the floor is judged; the burst lands on its own as well as it went.)
  burrowShot: {
    name: 'Burrow Shot', who: 'archer', lore: 'rockjaw', ranged: true, cost: 2, delay: 1, kind: 'hold', noCut: true, bs: true,
    hint: 'She shoots into the floor. The arrow tunnels under and bursts up beneath the targeted enemy.',
    note: 'Never misses. A clean shot Blinds the enemy.',
    lead: [[0.14, 'bsStep', 0.14]],
    blows: [
      { at: 0.95, input: 'hold', beat: true, wt: 0, shaft: true, bs: 1, wind: -0.7, sfx: 'draw', notch: 0.55,
        keys: [[-0.66, 'bsDraw', 0.18], [-0.05, 'bsFull', 0.5], [0, 'bsLoose', 0.04, 'in'], [0.1, 'bsLooseF', 0.1, 'out'], [0.24, 'bsKneel', 0.14], [0.44, 'bsListen', 0.14]] },
      { at: 1.62, input: 'auto', from: 0, wt: 12, str: 2.3, shaft: true, noEvade: true, bs: 2, inflict: { id: 'blind' }, cleanOnly: true,
        keys: [[-0.14, 'bsPoint', 0.1, 'in'], [0.18, 'bsRise', 0.16]] },
    ],
    tail: [[0.4, 'idle', 0.2]], end: 0.46,
  },

  // ---------------------------------------------------------------- 3. Pop Fly (the Road Ogre's Batting Practice)
  // The Ogre bats you into the air. Hers: crouched low, she skips an arrow off the floor twice into the target's feet,
  // and it goes up. Her second draw is from one knee, aimed up: time stretches as it hangs at the top of its arc, and on
  // the notch she shoots it there. It comes down hard enough to crack the floor.
  popFly: {
    name: 'Pop Fly', who: 'archer', lore: 'ogre', ranged: true, cost: 3, delay: 1.3, kind: 'hold', noCut: true, pf: true,
    hint: 'A low arrow skips off the floor and kicks the targeted enemy into the air. Draw again and shoot it at the top.',
    note: 'Two hits. Big stagger, and its next turn comes later.',
    lead: [[0.14, 'pfCrouch', 0.14]],
    blows: [
      { at: 0.95, input: 'hold', beat: true, wt: 0, shaft: true, pf: 1, wind: -0.7, sfx: 'draw', notch: 0.56,
        keys: [[-0.66, 'pfDraw', 0.18], [-0.05, 'pfFull', 0.5], [0, 'pfLoose', 0.04, 'in'], [0.1, 'pfLooseF', 0.1, 'out']] },
      { at: 1.22, input: 'auto', from: 0, wt: 6, str: 1.2, shaft: true, pf: 2, keys: [[0.04, 'pfKnee', 0.18]] },
      { at: 2.15, input: 'hold', wt: 22, str: 2.8, shaft: true, pf: 3, fly: 0.07, push: { clean: 1, good: 0.5 },          // (v0.87.3: was 0.5/0.25)
      wind: -0.6, sfx: 'draw', notch: 0.5,
        keys: [[-0.56, 'pfUpDraw', 0.16], [-0.05, 'pfUpFull', 0.42], [0, 'pfUpLoose', 0.04, 'in'], [0.12, 'pfUpLooseF', 0.1, 'out'], [0.34, 'pfWatch', 0.16]] },
    ],
    tail: [[0.56, 'pfStand', 0.16], [0.8, 'idle', 0.2]], end: 0.86,
  },

  // ---------------------------------------------------------------- 4. Mist Veil (the Mire Stalker's Hide in Mist)
  // The Stalker steps back into a bank of mist. Hers: she turns side-on, draws straight down and shoots into the floor
  // at her own toes. The fletching bursts into a low grey-green mist that rolls out and climbs around her, and she sinks
  // into a crouch inside it. It stays round her, drifting, until she shoots out of it.
  mistVeil: {
    name: 'Mist Veil', who: 'archer', lore: 'stalker', ranged: true, cost: 2, delay: 0.8, kind: 'hold', noCut: true, ally: true, party: true, self: true, mv: true,
    hint: 'She shoots into the floor at her feet and sinks into the mist.',
    note: 'Time it right. Until her next turn, enemies aim at someone else. Her next shot is a critical hit if it lands.',
    lead: [[0.12, 'mvTurn', 0.14]],
    blows: [
      { at: 0.85, input: 'hold', beat: true, wt: 0, veil: true, mv: 1, wind: -0.62, sfx: 'draw', notch: 0.55,
        keys: [[-0.58, 'mvDraw', 0.16], [-0.05, 'mvFull', 0.46], [0, 'mvLoose', 0.04, 'in'], [0.1, 'mvLooseF', 0.1, 'out'], [0.3, 'mvSink', 0.24], [0.6, 'mvCrouch', 0.22]] },
    ],
    tail: [[0.86, 'mvCrouch', 0.1]], end: 0.92,
  },

  // ---------------------------------------------------------------- 5. Ghost Herd (the White Stag's Ghost Tracks)
  // The Stag's ghost tracks run at you out of the snow. Hers: she raises the bow high and bows her head over it, and the
  // arrowhead fills with pale light. On the loose she throws both arms wide: the arrow comes apart into a herd of spirit
  // deer that gallop across the floor through every enemy, hoofprints of light behind them, and leap away into motes.
  ghostHerd: {
    name: 'Ghost Herd', who: 'archer', lore: 'stag', ranged: true, cost: 3, delay: 1.2, kind: 'hold', all: true, noCut: true, gh: true,
    hint: 'The arrow breaks into a herd of spirit deer that run through every enemy.',
    note: 'Hits every enemy twice. A clean shot Slows them all for 2 turns.',
    lead: [[0.14, 'ghRaise', 0.16]],
    blows: [
      { at: 1.0, input: 'hold', beat: true, wt: 0, gh: 1, wind: -0.74, sfx: 'draw', notch: 0.56,
        keys: [[-0.7, 'ghBow', 0.2], [-0.05, 'ghFull', 0.52], [0, 'ghLoose', 0.04, 'in'], [0.12, 'ghWide', 0.12, 'out'], [0.28, 'ghWatch', 0.16]] },
      { at: 1.3, input: 'auto', from: 0, wt: 5, str: 1.0, shaft: true, gh: 2, keys: [[0, 'ghWatch', 0.02]] },
      { at: 1.46, input: 'auto', from: 0, wt: 6, str: 0.9, shaft: true, gh: 3, slows: 2, cleanOnly: true, keys: [[0, 'ghWatch', 0.02]] },
    ],
    tail: [[0.34, 'idle', 0.22]], end: 0.44,
  },

  // ---------------------------------------------------------------- 6. Rime Coffin (the Frozen Bearer's Coffin)
  // The Bearer shuts you in ice. Hers: she breathes on the arrowhead and frost runs up the shaft; a long, still draw; the
  // arrow flies leaving hanging crystals. Where it strikes, frost climbs over the target in branching lines, and pillars
  // of ice grow up round it into a coffin that closes over its head.
  rimeCoffin: {
    name: 'Rime Coffin', who: 'archer', lore: 'bearer', ranged: true, cost: 3, delay: 1.3, kind: 'hold', noCut: true, el: 'frost', rc: true,
    hint: 'An arrow of ice. Frost climbs the targeted enemy and shuts it in a coffin.',
    note: 'Frost damage. A clean shot Freezes the enemy.',
    lead: [[0.12, 'rcBreathe', 0.16], [0.5, 'rcBreathe2', 0.14]],
    blows: [
      { at: 1.3, input: 'hold', wt: 12, str: 2.2, mag: 0.5, shaft: true, rc: 1, fly: 0.09, inflict: { id: 'frozen' }, cleanOnly: true, wind: -0.72, sfx: 'draw', notch: 0.5,
        keys: [[-0.68, 'rcDraw', 0.2], [-0.05, 'rcFull', 0.5], [0, 'rcLoose', 0.04, 'in'], [0.12, 'rcLooseF', 0.1, 'out'], [0.4, 'rcHold', 0.2]] },
    ],
    tail: [[0.72, 'idle', 0.22]], end: 0.8,
  },

  // ---------------------------------------------------------------- 7. Snare Line (the Thing on the Roof's Snatch)
  // The Thing snatches you up off the floor. Hers is the other way round: she whirls a weighted line over her head, sets
  // it on an arrow, and shoots it at the target. The weights swing round it and wrap it in coils, the line goes taut,
  // and she sets her heel and drags it down.
  snareLine: {
    name: 'Snare Line', who: 'archer', lore: 'roof', ranged: true, cost: 2, delay: 1.1, kind: 'hold', noCut: true, sn: true,
    hint: 'A weighted line wraps the targeted enemy and she drags it down.',
    note: 'One that hangs out of reach is pulled down to the floor for 2 turns. One already on the floor loses time.',
    lead: [[0.12, 'snWhirl', 0.12], [0.3, 'snWhirl2', 0.1], [0.46, 'snWhirl', 0.1], [0.62, 'snWhirl2', 0.1]],
    blows: [
      { at: 1.45, input: 'hold', wt: 10, str: 2.0, shaft: true, sn: 1, fly: 0.11, ground: 2, wind: -0.64, sfx: 'draw', notch: 0.52,
        keys: [[-0.6, 'snDraw', 0.16], [-0.05, 'snFull', 0.46], [0, 'snLoose', 0.04, 'in'], [0.12, 'snLooseF', 0.1, 'out'], [0.3, 'snSet', 0.12], [0.46, 'snDrag', 0.1, 'in'], [0.66, 'snDrag2', 0.14]] },
    ],
    tail: [[0.9, 'idle', 0.22]], end: 0.98,
  },

  // ---------------------------------------------------------------- 8. Knell (the Bell Wardens' Full Peal)
  // The Wardens ring a peal you have to block on the beat. Hers: she taps the arrowhead on her bow and it rings; she draws
  // with it humming; it flies singing, and strikes like a bell. The ring runs out of the target into every enemy, each
  // shuddering with it, and goes quiet all at once.
  knell: {
    name: 'Knell', who: 'archer', lore: 'bwtall', ranged: true, cost: 3, delay: 1.2, kind: 'hold', all: true, noCut: true, kn: true,
    hint: 'A ringing arrow. Its ring runs through every enemy.',
    note: 'Hits every enemy. A clean shot Silences them all.',
    lead: [[0.12, 'knTap', 0.12], [0.3, 'knTap2', 0.06], [0.44, 'knListen', 0.14]],
    blows: [
      { at: 1.25, input: 'hold', wt: 8, str: 1.0, mag: 0.8, shaft: true, kn: 1, fly: 0.1, inflict: { id: 'silence' }, cleanOnly: true, wind: -0.66, sfx: 'draw', notch: 0.52,
        keys: [[-0.62, 'knDraw', 0.18], [-0.05, 'knFull', 0.48], [0, 'knLoose', 0.04, 'in'], [0.12, 'knLooseF', 0.1, 'out'], [0.36, 'knHush', 0.2]] },
    ],
    tail: [[0.7, 'idle', 0.22]], end: 0.78,
  },

  // ---------------------------------------------------------------- 9. Kept Light (the Stranger's Keeping)
  // The Stranger keeps people in lanterns. Hers keeps someone safe instead: she cups the arrowhead and blows a spark into
  // it, shoots it high over an ally, and at the top of its arc it opens into a small paper lantern that drifts down and
  // hangs over their head. If they fall, the lantern burns up and brings them back.
  keptLight: {
    name: 'Kept Light', who: 'archer', lore: 'stranger', ranged: true, cost: 3, delay: 1.0, kind: 'hold', ally: true, noCut: true, kl: true,
    hint: 'An arrow opens into a lantern over an ally. If they fall, it brings them back.',
    note: 'Time it right to give one ally Revive.',
    lead: [[0.12, 'klCup', 0.14], [0.36, 'klBlow', 0.1]],
    blows: [
      { at: 1.15, input: 'hold', wt: 0, grant: { id: 'revive' }, kl: 1, fly: 0.24, wind: -0.62, sfx: 'draw', notch: 0.52,
        keys: [[-0.58, 'klDraw', 0.18], [-0.05, 'klFull', 0.46], [0, 'klLoose', 0.04, 'in'], [0.12, 'klLooseF', 0.1, 'out'], [0.4, 'klWatch', 0.2]] },
    ],
    tail: [[0.9, 'idle', 0.22]], end: 0.98,
  },

  // ---------------------------------------------------------------- 10. Still Second (Sable's Stopped Second)
  // Sable stops time and cuts you three times in it. Hers: she lets one arrow go, and on the loose the second stops. The
  // world goes grey and still and her arrow hangs in the air. She nocks and looses three more into the stopped second,
  // quick as breathing, each hanging beside the first; then she snaps her fingers. Time starts, and all four land at once.
  stillSecond: {
    name: 'Still Second', who: 'archer', lore: 'sable', ranged: true, cost: 4, delay: 1.5, kind: 'hold', noCut: true, ss: true,
    hint: 'Time stops on her loose. She looses three more arrows, and all four land at once.',
    note: "Four hits. The enemy's next turn comes later.",
    lead: [[0.12, 'ssReady', 0.14]],
    blows: [
      { at: 1.0, input: 'hold', beat: true, wt: 0, ss: 1, wind: -0.7, sfx: 'draw', notch: 0.5,
        keys: [[-0.66, 'ssDraw', 0.18], [-0.05, 'ssFull', 0.5], [0, 'ssLoose', 0.04, 'in'], [0.12, 'ssLooseF', 0.06, 'out'],
          [0.2, 'ssNock', 0.06], [0.28, 'ssQuick', 0.05], [0.33, 'ssQuickL', 0.03, 'in'],
          [0.42, 'ssNock', 0.06], [0.5, 'ssQuick', 0.05], [0.55, 'ssQuickL', 0.03, 'in'],
          [0.64, 'ssNock', 0.06], [0.72, 'ssQuick', 0.05], [0.77, 'ssQuickL', 0.03, 'in'], [0.9, 'ssSnap0', 0.1], [1.0, 'ssSnap', 0.04, 'in']] },
      { at: 2.06, input: 'auto', from: 0, wt: 6, str: 1.4, shaft: true, ss: 2, keys: [[0, 'ssSnap', 0.02]] },
      { at: 2.09, input: 'auto', from: 0, wt: 6, str: 1.4, shaft: true, ss: 3, keys: [[0, 'ssSnap', 0.02]] },
      { at: 2.12, input: 'auto', from: 0, wt: 6, str: 1.4, shaft: true, ss: 4, keys: [[0, 'ssSnap', 0.02]] },
      { at: 2.15, input: 'auto', from: 0, wt: 12, str: 1.4, shaft: true, ss: 5, push: { clean: 1, good: 0.5 },          // (v0.87.3: was 0.7/0.35)
      keys: [[0, 'ssSnap', 0.02], [0.3, 'ssDone', 0.2]] },
    ],
    tail: [[0.56, 'idle', 0.22]], end: 0.62,
  },

  // ---------------------------------------------------------------- 11. Thunderhead (the Storm Kite's Lightning Drop)
  // The Kite drops lightning on you from above. Hers: she shoots straight up into the sky. A dark cloud boils up over the
  // target, flickering; she brings her arm down at it like a judge, and a branching bolt comes down.
  thunderhead: {
    name: 'Thunderhead', who: 'archer', lore: 'kite', ranged: true, cost: 3, delay: 1.3, kind: 'hold', noCut: true, el: 'storm', th: true,
    hint: 'An arrow straight up into the clouds. Lightning comes down on the targeted enemy.',
    note: 'Storm damage. A clean shot Stuns the enemy.',
    lead: [[0.12, 'thSet', 0.14]],
    blows: [
      { at: 0.95, input: 'hold', beat: true, wt: 0, th: 1, wind: -0.7, sfx: 'draw', notch: 0.55,
        keys: [[-0.66, 'thDraw', 0.18], [-0.05, 'thFull', 0.5], [0, 'thLoose', 0.04, 'in'], [0.12, 'thLooseF', 0.1, 'out'], [0.34, 'thRaise', 0.16]] },
      { at: 1.6, input: 'auto', from: 0, wt: 14, str: 1.7, mag: 1.0, th: 2, inflict: { id: 'stun' }, cleanOnly: true, keys: [[-0.06, 'thCall', 0.06, 'in'], [0.3, 'thCallF', 0.16]] },
    ],
    tail: [[0.42, 'idle', 0.22]], end: 0.5,
  },
});

LORE.sackhead = { name: 'Sackhead', from: 'sqRoll', move: 'tetherShot', says: 'Rope it through, pull it back. Easy.' };
LORE.rockjaw = { name: 'Rockjaw', from: 'rjBurrow', move: 'burrowShot', says: "Under the floor. Didn't see that one coming." };
LORE.ogre = { name: 'Road Ogre', from: 'ogBat', move: 'popFly', says: 'Up it goes. My turn.' };
LORE.stag = { name: 'White Stag', from: 'sg2Tracks', move: 'ghostHerd', says: 'Run, then. All of you.' };
LORE.bearer = { name: 'Frozen Bearer', from: 'fgCoffin', move: 'rimeCoffin', says: 'Cold enough to keep. Good.' };
LORE.roof = { name: 'Thing on the Roof', from: 'rfSnatch', move: 'snareLine', says: 'Down here. With the rest of us.' };
LORE.bwtall = { name: 'Bell Warden', from: 'bwPeal', move: 'knell', says: 'Hear that? Now nobody talks.' };
LORE.stranger = { name: 'The Stranger', from: 'vgKeep', move: 'keptLight', says: 'A lantern to keep you. Not to keep you in.' };
LORE.sable = { name: 'Sable', from: 'saStop', move: 'stillSecond', says: "One second. That's all I need." };
LORE.kite = { name: 'Storm Kite', from: 'ktBolt', move: 'thunderhead', says: 'Up, then down. Simple.' };
LORE.stalker = { name: 'Mire Stalker', from: 'msHide', move: 'mistVeil', says: "Can't hit what you can't find." };

// (her prompt line, as on her other shots: js/plus/archer.js gives it to the moves loaded before this file)
for (const id in MOVES) if (MOVES[id].who === 'archer' && MOVES[id].lore && MOVES[id].blows.some(b => b.notch != null) && !MOVES[id].prompt) MOVES[id].prompt = a => (a.done ? '' : 'Hold Space or the left button to draw · let go on the bright notch');

// ---------------------------------------------------------------- the page
if (typeof document !== 'undefined' && typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES, cp = o => castPose(o), ART_A = ART.archer;
  const ADD = { roll: 0, piv: 20, jy: 0, ha: 0, haA: 0 };

  // --- Tether Shot. The knot: the bow tucked down along her leg, both hands up at her chest, the arrow across them
  P.tsKnot = cp({ ff: 4, fb: -3, drop: 1, lean: 1, tip: 6, lEx: 4, lEy: -17, lHx: 5, lHy: -14, wa: 16, pull: 0, wk: 0, rEx: -3, rEy: -18, rHx: 3, rHy: -22, ha: 1, haA: -8, glow: 0 });
  //   pulled tight: the hands thrown apart, elbows out, chin up
  P.tsKnot2 = cp({ ff: 5, fb: -4, drop: 1, lean: -1, tip: -2, lEx: 6, lEy: -18, lHx: 7, lHy: -15, wa: 16, pull: 0, wk: 0, rEx: -8, rEy: -22, rHx: -9, rHy: -25, ha: 1, haA: -30, glow: 0 });
  // the draw: the widest stance she has, sunk into a long lunge, aimed low through it
  P.tsDraw = cp(archAim(11, -18, 9, 0.5, { ff: 12, fb: -10, drop: 5, lean: 2, tip: 4 }));
  P.tsFull = cp(archAim(12, -17, 10, 1, { ff: 13, fb: -11, drop: 7, lean: 3, tip: 7 }));
  P.tsLoose = cp({ ff: 13, fb: -11, drop: 7, lean: 4, tip: 6, lEx: 8, lEy: -19, lHx: 14, lHy: -16, wa: 12, pull: 0, wk: 0, rEx: -8, rEy: -16, rHx: -13, rHy: -13, glow: 0.5 });
  //   the string hand comes straight back down the line to catch the cord running out
  P.tsLooseF = cp(Object.assign({}, P.tsLoose, { lean: 2, tip: 4, wa: 30, lHx: 12, lHy: -14, rEx: -2, rEy: -15, rHx: 4, rHy: -15, glow: 0 }));
  // the cord in her fist, the bow let drop along her leg; she stands up out of the lunge and plants
  P.tsGrab = cp({ ff: 10, fb: -8, drop: 4, lean: 0, tip: 2, lEx: 4, lEy: -17, lHx: 6, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: -1, rEy: -17, rHx: 6, rHy: -17, glow: 0 });
  P.tsBrace = cp({ ff: 11, fb: -9, drop: 5, lean: -2, tip: 0, lEx: 4, lEy: -17, lHx: 5, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: -2, rEy: -18, rHx: 4, rHy: -18, glow: 0 });
  // the haul: two turns of the cord round her forearm (the fist circling up and back, then down and back), sinking and
  // leaning further back each time; then all of her leaning back on it, chin up, the cord singing
  P.tsWind = cp({ ff: 11, fb: -9, drop: 5, lean: -3, tip: -2, lEx: 3, lEy: -17, lHx: 4, lHy: -13, wa: 18, pull: 0, wk: 0, rEx: -4, rEy: -25, rHx: 2, rHy: -27, glow: 0 });
  P.tsWind2 = cp({ ff: 12, fb: -9, drop: 6, lean: -5, tip: -4, lEx: 2, lEy: -17, lHx: 3, lHy: -13, wa: 20, pull: 0, wk: 0, rEx: -7, rEy: -17, rHx: -5, rHy: -15, glow: 0.2 });
  P.tsHaul = cp({ ff: 14, fb: -8, drop: 7, lean: -8, tip: -8, lEx: 1, lEy: -17, lHx: 1, lHy: -13, wa: 24, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -9, rHy: -18, glow: 0.6 });
  // the yank: her whole weight thrown back, the fist flung up over her shoulder, the front foot kicked off the floor
  P.tsYank = cp({ ff: 12, ffy: 4, fb: -13, drop: 3, lean: -11, tip: -12, lEx: 2, lEy: -18, lHx: 2, lHy: -14, wa: 30, pull: 0, wk: 0, rEx: -12, rEy: -29, rHx: -17, rHy: -33, glow: 0.6 });
  P.tsYankF = cp(Object.assign({}, P.tsYank, { ffy: 2, lean: -7, tip: -8, drop: 4, rEx: -11, rEy: -27, rHx: -15, rHy: -30, glow: 0 }));
  // the catch: the same hand whipped forward and up to snatch the arrow coming home, tail first
  P.tsCatch = cp({ ff: 8, fb: -9, drop: 3, lean: 2, tip: -4, lEx: 4, lEy: -17, lHx: 5, lHy: -13, wa: 16, pull: 0, wk: 0, rEx: 1, rEy: -27, rHx: 8, rHy: -31, ha: 1, haA: 196, glow: 0 });
  // a flourish: spun once over her knuckles, and down to the quiver
  P.tsTwirl = cp({ ff: 7, fb: -7, drop: 2, lean: 1, tip: 2, lEx: 3, lEy: -18, lHx: 5, lHy: -14, wa: 60, pull: 0, wk: 0, rEx: -2, rEy: -24, rHx: 3, rHy: -26, ha: 1, haA: 330, glow: 0 });
  P.tsStow = cp({ ff: 5, fb: -5, drop: 1, lean: 0, tip: 2, lEx: 5, lEy: -18, lHx: 8, lHy: -15, wa: 20, pull: 0, wk: 0, rEx: -8, rEy: -18, rHx: -7, rHy: -12, ha: 1, haA: 100, glow: 0 });

  for (const k in P) for (const c in ADD) if (P[k][c] === undefined) P[k][c] = ADD[c];

  const T = PFX.archer;
  // the cord: a dark edge, two hemp tones, a pale glint; taut, it carries her green
  const HEMP = ['#1e140c', '#6a5230', '#b0925c', '#e6d2a0'];
  const SOIL = ['#140c08', '#3a2a1c', '#6a5034', '#9a7c58'];
  // where her string hand is on the stage now (the cord is in it)
  const handAt = v => { const G = archRig(v.p); return { x: v.x + G.hand.x, y: v.y + v.lift + G.hand.y }; };
  const contactOf = (V, u, dir, dy = 0) => { const A = V.artOf(u); return { x: u.x - dir * (A.hitX || 5), y: u.y - (A.hitY || 25) + dy }; };
  const stillDrawn = b => b.input === 'hold' && b.def.notch != null && b.holdT !== null && b.pressT == null && !b.grade;
  // when a shot leaves: on the notch's moment, or later if she let go late
  const goAt = (b, lead) => (b.pressT != null && b.pressT > b.L - lead ? b.pressT : b.L - lead);
  const line = (q, A, B, col, skip) => { const n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); for (let i = 0; i <= n; i++) { if (skip && skip(i, n)) continue; fxPx(q, Math.round(lerp(A.x, B.x, i / Math.max(1, n))), Math.round(lerp(A.y, B.y, i / Math.max(1, n))), col); } };

  // ---------------------------------------------------------------- Tether Shot
  // a.ts: the path, worked out once as the arrow leaves (from her bow, through the target's middle, down into the floor
  // behind it), and when each part happens. OUT: seconds from the bow to the target; then on to the pin. BACK: from the
  // pin to the target on the haul; then on home to her hand.
  const TS_OUT = 0.09, TS_PIN = 0.06, TS_BACK = 0.045, TS_HOME = 0.12;
  const TS_SLOW = { rate: 0.4, inT: 0.06, prep: 0.18, hit: 0.24, stop: 0.07, stopT: 0.05, outT: 0.4, zoom: 1.55, punch: 1.85, dark: 0.26 };
  function tsAct(V, a, t, due, dir) {
    const [b1, b2] = a.blows, R = a.ts = a.ts || {};
    // the loose (or a wide one: overdrawn, it still flies, low under it, so the cord still runs past it)
    if (!R.s1 && !stillDrawn(b1) && (b1.pressT != null || b1.over != null || t >= b1.L - TS_OUT)) {
      const v = V.of(a.actor), c = contactOf(V, a.target, dir), from = V.bladeAt(v), low = b1.over != null;
      R.s1 = b1.over != null ? b1.over : goAt(b1, TS_OUT); R.from = from; R.dir = dir; R.wide = low;
      R.thru = { x: c.x, y: low ? a.target.y - 4 : c.y + 4 };
      const back = Math.max(24, (V.artOf(a.target).w || 40) * 0.5 + 10);
      R.pin = { x: a.target.x + dir * back, y: a.target.y + 1 };
      R.tPin = R.s1 + TS_OUT + TS_PIN;
      Fx.kind('tsCord', { a, t0: R.s1, life: 4 });
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.02 - t);
      Fx.kind('tsSnapOff', { x: from.x, y: from.y, dir, t0: R.s1, life: 0.16 });
    }
    if (R.s1 && due('tsPin', R.tPin)) {
      Sfx.play('pcPin', R.tPin - t);
      Fx.kind('tsClods', { x: R.pin.x, y: R.pin.y, dir, n: 6, seed: 3, t0: R.tPin, life: 0.5 });
      V.shake = { t0: R.tPin, amp: 1.2, dir, len: 0.1 };
    }
    // the haul: as she winds, the cord rises off the floor and goes taut (tsCord reads it from b2's draw)
    if (R.s1 && !R.y0 && !stillDrawn(b2) && (b2.pressT != null || b2.over != null || t >= b2.L - TS_BACK)) {
      R.y0 = b2.over != null ? b2.over : goAt(b2, TS_BACK); R.weak = b2.over != null;
      R.tHome = R.y0 + TS_BACK + TS_HOME;
      Sfx.play('pcRip', R.y0 - t); Sfx.play('whoosh', R.y0 + 0.02 - t);
      Fx.kind('tsRip', { x: R.pin.x, y: R.pin.y, dir, seed: 5, t0: R.y0, life: 0.6 });
      Fx.kind('tsWhip', { a, t0: R.y0 - 0.06, life: 0.12 });
      if (!R.weak && Settings.motion !== 'reduced') {
        const c = contactOf(V, a.target, dir);
        V.slowmo = { t0: b2.L - TS_SLOW.hit, P: TS_SLOW, x: lerp(a.actor.x, c.x, 0.62), y: c.y - 4, ex: c.x };
      }
    }
    if (R.y0 && due('tsHome', R.tHome)) {
      const v = V.of(a.actor), h = handAt(v);
      Fx.kind('tsGlint', { x: h.x, y: h.y, t0: R.tHome, life: 0.22 });
      Sfx.play('step', R.tHome - t);
      Fx.kind('tsCoil', { x: a.actor.x + dir * 6, y: a.actor.y, dir, t0: R.tHome, life: 0.7 });
    }
  }
  function tsLand(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', t = e.t, d = e.blow.def, R = a.ts;
    if (!R) return;
    const dir = R.dir, c = contactOf(V, a.target, dir);
    if (d.ts === 1) {
      if (!hit) return;
      // through it: a seam of light where the cord went in, and hemp and her green thrown out of its back
      Fx.kind('tsThread', { x: c.x, y: R.thru.y, dir, big: g === 'clean', seed: 1, t0: t, life: 0.34 });
      V.lights.push({ x: c.x, y: R.thru.y, r: 28, col: KITS.archer.glow, a: 0.22, t0: t, life: 0.14 });
      V.shake = { t0: t, amp: 1.5, dir, len: 0.12 };
      return;
    }
    if (!hit) return;
    // back through it, tail first: the tear runs out of its front toward her; the camera kicks
    Fx.kind('tsTear', { x: c.x, y: c.y + 2, dir: -dir, big: g === 'clean', seed: 7, t0: t, life: 0.5 });
    HeroFx.flashes.push({ t0: t, life: 0.05, col: '#f4ffe8', a: g === 'clean' ? 0.1 : 0.06 });
    V.lights.push({ x: c.x, y: c.y, r: 30, col: KITS.archer.glow, a: 0.18, t0: t, life: 0.16 });
    V.punch = { t0: t, amp: g === 'clean' ? 0.08 : 0.05, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 3.5 : 2.5, dir: -dir, len: 0.24 };
  }

  // where the arrow is at time t, and which way its head points (ux): out along bow -> through -> pin; pinned; hauled
  // pin -> through -> her hand, tail first
  function tsArrow(a, t) {
    const R = a.ts, V = View;
    if (!R || !R.s1 || t < R.s1) return null;
    if (!R.y0 || t < R.y0) {
      if (t < R.s1 + TS_OUT) { const k = (t - R.s1) / TS_OUT; return { x: lerp(R.from.x, R.thru.x, k), y: lerp(R.from.y, R.thru.y, k), A: R.from, B: R.thru, fly: true }; }
      if (t < R.tPin) { const k = (t - R.s1 - TS_OUT) / TS_PIN; return { x: lerp(R.thru.x, R.pin.x, k), y: lerp(R.thru.y, R.pin.y, k * k), A: R.thru, B: R.pin, fly: true }; }
      return { x: R.pin.x, y: R.pin.y, A: R.thru, B: R.pin, pinned: true };
    }
    const v = V.of(a.actor), home = v ? handAt(v) : R.from;
    if (t < R.y0 + TS_BACK) { const k = (t - R.y0) / TS_BACK; return { x: lerp(R.pin.x, R.thru.x, k), y: lerp(R.pin.y, R.thru.y, Math.sqrt(k)), A: R.thru, B: R.pin, back: true }; }
    if (t < R.tHome) { const k = (t - R.y0 - TS_BACK) / TS_HOME; return { x: lerp(R.thru.x, home.x, k), y: lerp(R.thru.y, home.y, k) - Math.sin(Math.PI * k) * 6, A: home, B: R.thru, back: true }; }
    return null;
  }
  // The cord and the arrow on it. Paying out: a travelling wave behind the arrow. Pinned: slack, it sags to the floor
  // between them. Hauled in (b2 drawn): it rises and straightens, humming; at full tension a thread of her green runs
  // along it. Yanked: what's ahead of the arrow folds up in loops as it comes home. Then gone.
  FX_KINDS.tsCord = (q, e, u, dt, t) => {
    const a = e.a, R = a.ts, V = View, v = V.of(a.actor);
    if (!R || !v || !v.p) return;
    const ar = tsArrow(a, t);
    if (!ar && R.tHome && t > R.tHome) return;
    const h = handAt(v), b2 = a.blows[1];
    // the tension of the haul: 0 slack, 1 drawn to the notch (it grows with her draw)
    const s0 = b2.L + b2.def.wind, ten = R.y0 ? 1 : b2.holdT != null ? clamp((t - s0) / -b2.def.wind, 0, 1) : 0;
    const tail = ar ? { x: ar.x - (ar.back ? -1 : 1) * R.dir * 9, y: ar.y } : R.pin;
    const D = Math.hypot(tail.x - h.x, tail.y - h.y) || 1, N = Math.ceil(D * 1.2);
    const floor = Math.max(a.actor.y, a.target.y) - 1;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      let x = lerp(h.x, tail.x, s), y = lerp(h.y, tail.y, s);
      if (ar && ar.fly) {
        // paying out: a wave running back along it from the arrow, shrinking toward her hand
        y += Math.sin(s * 9 - dt * 30) * 3 * s * (1 - s * 0.4);
      } else if (!R.y0) {
        // slack: a deep sag that the floor flattens, lifted as the tension grows; humming near full
        const sag = (1 - ten) * 34 * Math.sin(Math.PI * s);
        y = Math.min(floor, y + sag);
        if (ten > 0.8) y += Math.sin(s * 40 + t * 90) * (ten - 0.8) * 4;
      } else {
        // hauled: the run of cord between the arrow and her hand folds up as it comes in
        const k = clamp((t - R.y0) / (TS_BACK + TS_HOME), 0, 1);
        y += Math.sin(s * 26) * 5 * k * (1 - s * 0.2);
        x += Math.cos(s * 26) * 3 * k;
      }
      const taut = ten > 0.92 && !R.y0;
      fxPx(q, Math.round(x), Math.round(y) + 1, HEMP[0]);
      fxPx(q, Math.round(x), Math.round(y), taut && (i + Math.floor(t * 40)) % 7 < 2 ? T[4] : taut ? T[3] : (i % 5 === 0 ? HEMP[1] : HEMP[2]));
      if (ten > 0.5 && !R.y0 && i % 3 === 0) fxPx(q, Math.round(x), Math.round(y) - 1, HEMP[3]);
    }
    if (!ar) return;
    // the arrow: head out along its way; hauled back, it comes tail first (its head trails)
    const ux = (ar.B.x - ar.A.x), uy = (ar.B.y - ar.A.y), L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
    const head = ar.back ? { x: ar.x - nx * 0, y: ar.y } : ar, hd = ar.back ? -1 : 1;
    const wob = ar.pinned ? Math.round(Math.sin((t - R.tPin) * 60) * 2 * Math.max(0, 1 - (t - R.tPin) / 0.4)) : 0;
    for (let s2 = 0; s2 < 14; s2++) {
      const bend = ar.pinned ? Math.round(wob * s2 / 13) : 0;
      const x = Math.round(head.x - nx * s2 * hd) - R.dir * bend, y = Math.round(head.y - ny * s2 * hd);
      fxPx(q, x, y + 1, '#1a1210');
      fxPx(q, x, y, s2 < 2 ? (ar.pinned ? '#5a4a34' : T[4]) : s2 < 11 ? '#efe6cc' : T[3]);
      if (s2 >= 11) { fxPx(q, x, y - 1, T[2]); fxPx(q, x, y + 1, T[2]); }
    }
    // a streak behind it in flight
    if (!ar.pinned) for (let s2 = 14; s2 < 30; s2++) { if (hash2(s2, Math.floor(t * 60), 4) < s2 / 40) continue; fxPx(q, Math.round(head.x - nx * s2 * hd), Math.round(head.y - ny * s2 * hd), s2 < 20 ? T[3] : T[2]); }
  };
  // the string snapping forward off the bow: a short bright fan, two frames
  FX_KINDS.tsSnapOff = (q, e, u) => {
    if (u > 0.5 && Math.floor(u * 8) % 2) return;
    for (let i = -3; i <= 3; i++) { const L = 5 - Math.abs(i); for (let s = 1; s <= L; s++) fxPx(q, Math.round(e.x + e.dir * s * (1 + u * 2)), Math.round(e.y + i * s * 0.5), s < 2 ? '#ffffff' : T[3]); }
  };
  // through the front: a stitch of light along the line it took, and hemp fibres and green flecks out of its back
  FX_KINDS.tsThread = (q, e, u, dt) => {
    const n = e.big ? 12 : 8;
    if (u < 0.4) { const L = Math.round(26 * (1 - u)); for (let s = -L; s <= L; s += 2) fxPx(q, Math.round(e.x + s * e.dir), e.y, Math.abs(s) < 4 ? '#ffffff' : T[3]); }
    for (let i = 0; i < n; i++) {
      const an = (hash2(i, e.seed, 1) - 0.5) * 1.6, sp = 40 + hash2(i, e.seed, 2) * 80, r = sp * dt, g = 60 * dt * dt;
      const x = Math.round(e.x + e.dir * (6 + Math.cos(an) * r)), y = Math.round(e.y + Math.sin(an) * r + g);
      if (u > 0.7 && hash2(i, e.seed, Math.floor(u * 20)) < 0.5) continue;
      fxPx(q, x, y, i % 3 ? HEMP[i % 2 ? 2 : 3] : T[3]);
      if (i % 3 === 0 && u < 0.5) fxPx(q, x - e.dir, y, T[2]);
    }
  };
  // clods thrown up where it goes into the floor, and their shadows; a short crack at the pin
  FX_KINDS.tsClods = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const vx = (hash2(i, e.seed, 1) - 0.3) * 60 * e.dir, vy = -60 - hash2(i, e.seed, 2) * 70, x = e.x + vx * dt, y = Math.min(e.y, e.y + vy * dt + 260 * dt * dt);
      if (y >= e.y && dt > 0.1 && u > 0.6) continue;
      const sz = 1 + (i % 2);
      for (let j = 0; j < sz; j++) for (let k = 0; k < sz; k++) fxPx(q, Math.round(x) + j, Math.round(y) + k, k ? SOIL[1] : SOIL[3]);
    }
    if (u < 0.8) for (let s = 0; s < 7; s++) fxPx(q, e.x - e.dir * s, e.y + (s % 3 === 1 ? 1 : 0), SOIL[0]);
  };
  // ripped out of the floor: the ground bursts upward in a fan of soil chunks and grit, a split runs back along the line
  // it came out on, and a puff of dust hangs a moment
  FX_KINDS.tsRip = (q, e, u, dt) => {
    // the split in the floor: jagged, widening, then fading in quarters
    if (u < 0.85) { mfxQuarter(q, 1 - u); for (let s = 0; s < 22; s++) { const x = Math.round(e.x - e.dir * s), y = e.y + (hash2(s, e.seed, 3) < 0.4 ? 1 : 0); fxPx(q, x, y, SOIL[0]); if (s < 12 * Math.min(1, dt / 0.08) && s % 2) fxPx(q, x, y - 1, SOIL[1]); } q.globalAlpha = 1; }
    // the chunks: thrown up and back toward her (the arrow's way), each with a light top and a dark side
    for (let i = 0; i < 11; i++) {
      const vx = -e.dir * (30 + hash2(i, e.seed, 1) * 110), vy = -90 - hash2(i, e.seed, 2) * 110, x = e.x + vx * dt, y = e.y - 2 + vy * dt + 330 * dt * dt;
      if (y > e.y + 1) continue;
      const big = i < 4;
      fxPx(q, Math.round(x), Math.round(y), SOIL[3]); fxPx(q, Math.round(x), Math.round(y) + 1, SOIL[1]);
      if (big) { fxPx(q, Math.round(x) + 1, Math.round(y), SOIL[2]); fxPx(q, Math.round(x) + 1, Math.round(y) + 1, SOIL[0]); }
    }
    // grit: single pale pixels, faster
    for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 - e.dir * (0.2 + hash2(i, e.seed, 5) * 1.0), sp = 120 + hash2(i, e.seed, 6) * 120, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 200 * dt * dt; if (u > 0.5) continue; fxPx(q, Math.round(x), Math.round(y), u < 0.2 ? '#fff4dc' : SOIL[3]); }
    // the dust: a low flat cloud, stepped thinner
    const k = Math.min(1, dt / 0.12);
    mfxQuarter(q, 0.5 * (1 - u));
    q.fillStyle = SOIL[3];
    for (let j = 0; j < 4; j++) { const w = Math.round((10 + j * 3) * k); q.fillRect(Math.round(e.x - w), Math.round(e.y - 2 - j * 2 * k), w * 2, 2); }
    q.globalAlpha = 1;
  };
  // the crack of the cord going taut on the yank: a bright kink running from her fist to the pin in a blink
  FX_KINDS.tsWhip = (q, e, u, dt, t) => {
    const a = e.a, R = a.ts, v = View.of(a.actor);
    if (!R || !v || !v.p) return;
    const h = handAt(v), N = Math.ceil(Math.hypot(R.pin.x - h.x, R.pin.y - h.y)), at = Math.round(N * u);
    for (let i = Math.max(0, at - 10); i <= Math.min(N, at + 2); i++) {
      const s = i / N, x = Math.round(lerp(h.x, R.pin.x, s)), y = Math.round(lerp(h.y, R.pin.y, s)), kink = i === at ? -3 : i === at - 1 ? -2 : i === at + 1 ? 2 : 0;
      fxPx(q, x, y + kink, i >= at - 2 ? '#ffffff' : T[3]);
    }
  };
  // back through it, tail first: a long ragged tear of her green and white out of its front toward her, hemp and
  // splinters flung along it, and two hooked arcs bending away from the line (the cord whipping through)
  FX_KINDS.tsTear = (q, e, u, dt) => {
    const L = Math.round((e.big ? 46 : 32) * Math.min(1, dt / 0.06));
    if (u < 0.5) {
      for (let s = 0; s < L; s++) {
        const fade = s / L, w = Math.round((1 - fade) * (e.big ? 3 : 2) * (1 - u * 2)), x = Math.round(e.x + e.dir * s);
        if (fade > 0.6 && hash2(s, e.seed, Math.floor(dt * 40)) < fade - 0.4) continue;
        for (let j = -w; j <= w; j++) fxPx(q, x, e.y + j, Math.abs(j) === w && w > 0 ? T[2] : fade < 0.3 ? '#ffffff' : T[3]);
      }
    }
    // the hooks: two short arcs, above and below, curling back toward the target
    if (u < 0.6) for (const sg of [-1, 1]) for (let i = 0; i < 12; i++) {
      const an = i / 11 * 1.4, r = 10 + 14 * Math.min(1, dt / 0.1), x = Math.round(e.x + e.dir * (6 + Math.sin(an) * r)), y = Math.round(e.y + sg * (Math.cos(an) * r * 0.5 - r * 0.5) * -1);
      if (hash2(i, sg + 3, Math.floor(u * 30)) < u) continue;
      fxPx(q, x, y, i < 4 ? T[4] : T[3]);
    }
    // flung debris: hemp fibres (short dashes) and green flecks, along the tear and spreading
    for (let i = 0; i < (e.big ? 16 : 10); i++) {
      const an = (hash2(i, e.seed, 1) - 0.5) * 1.2, sp = 70 + hash2(i, e.seed, 2) * 140, r = sp * dt, x = e.x + e.dir * Math.cos(an) * r, y = e.y + Math.sin(an) * r + 90 * dt * dt;
      if (u > 0.75 && hash2(i, e.seed, Math.floor(u * 24)) < 0.5) continue;
      const c = i % 3 === 0 ? T[3] : HEMP[2 + (i % 2)];
      fxPx(q, Math.round(x), Math.round(y), c); if (i % 3) fxPx(q, Math.round(x - e.dir), Math.round(y), HEMP[1]);
    }
  };
  // the catch: a four-point glint in her fist, two frames, then gone
  FX_KINDS.tsGlint = (q, e, u) => {
    if (u > 0.6 && Math.floor(u * 10) % 2) return;
    const L = u < 0.3 ? 4 : 2;
    for (let s = 0; s <= L; s++) { const c = s < 2 ? '#ffffff' : T[3]; fxPx(q, e.x + s, e.y, c); fxPx(q, e.x - s, e.y, c); fxPx(q, e.x, e.y + s, c); fxPx(q, e.x, e.y - s, c); }
  };
  // the cord let fall at her feet: a few loose loops on the floor, gone in quarters
  FX_KINDS.tsCoil = (q, e, u) => {
    mfxQuarter(q, 1 - u);
    for (let l = 0; l < 3; l++) for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, x = Math.round(e.x + e.dir * l * 3 + Math.cos(an) * (5 - l)), y = Math.round(e.y - 1 + Math.sin(an) * 1.6); fxPx(q, x, y, i % 4 ? HEMP[2] : HEMP[3]); }
    q.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- shared bits for the moves below
  const ROCK = ['#0e0a08', '#2a221c', '#4e4236', '#7c6a56', '#b49c80', '#e0ceb0'];
  const MIST = ['#1c2824', '#3a5048', '#62806f', '#93b0a0', '#c6dacd'];
  // an arrow, head at (x, y), pointing along (nx, ny): a dark under-edge, a pale shaft, a bright head, her green fletching
  const shaftPx = (q, x, y, nx, ny, len = 14, head = T[4]) => {
    const px = Math.round(-ny), py = Math.round(nx);
    for (let s = 0; s < len; s++) {
      const X = Math.round(x - nx * s), Y = Math.round(y - ny * s);
      fxPx(q, X - px, Y - py + 1, '#1a1210');
      fxPx(q, X, Y, s < 2 ? head : s < len - 3 ? '#efe6cc' : T[3]);
      if (s >= len - 3) { fxPx(q, X + px, Y + py, T[2]); fxPx(q, X - px, Y - py, T[2]); }
    }
  };
  // a soft round puff, stepped in quarters of strength (no smooth fades: the game's look)
  const puff = (q, x, y, r, col, a) => {
    if (r < 1 || a <= 0) return;
    mfxQuarter(q, a); q.fillStyle = col;
    for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); q.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); }
    q.globalAlpha = 1;
  };
  // a slab of rock thrust up out of the floor: its foot from x0 to x1 on the floor at y, its point at (ax, y - h);
  // the face toward the light pale, the other dark, a dark edge, a bright chip at the tip
  const slab = (q, x0, x1, ax, y, h) => {
    h = Math.round(h);
    for (let r = 0; r < h; r++) {
      const s = r / h, l = Math.round(lerp(x0, ax, s)), rr = Math.round(lerp(x1, ax, s)), Y = Math.round(y - r), mid = lerp(l, rr, 0.42);
      for (let x = l; x <= rr; x++) fxPx(q, x, Y, x === l || x === rr ? ROCK[0] : x <= mid ? (x === l + 1 ? ROCK[4] : ROCK[3]) : ROCK[1 + (r % 5 === 0 ? 1 : 0)]);
    }
    fxPx(q, Math.round(ax), Math.round(y - h), ROCK[5]);
  };

  // ---------------------------------------------------------------- Burrow Shot
  // Up on her toes over the spot, aimed straight down past her front foot; the loose throws her up a little, she lands
  // in a crouch with her palm flat on the floor, head tipped, listening to it run; then she points, and stands.
  P.bsStep = cp({ ff: 6, fb: -4, drop: 1, lean: 2, tip: 4, lEx: 5, lEy: -22, lHx: 8, lHy: -26, wa: -30, pull: 0, wk: 0, rEx: -6, rEy: -26, rHx: -4, rHy: -33, ha: 1, haA: 80, glow: 0 });
  P.bsDraw = cp(archAim(6, -25, 70, 0.5, { ff: 4, fb: -4, drop: 0, lean: 6, tip: 14 }));
  P.bsFull = cp(archAim(6, -27, 76, 1, { ff: 3, fb: -3, drop: 0, jy: 2, lean: 7, tip: 18 }));
  P.bsLoose = cp({ ff: 3, fb: -3, drop: 0, jy: 6, lean: 4, tip: 10, lEx: 5, lEy: -24, lHx: 8, lHy: -22, wa: 74, pull: 0, wk: 0, rEx: -7, rEy: -28, rHx: -9, rHy: -34, glow: 0.5 });
  P.bsLooseF = cp({ ff: 8, fb: -8, drop: 8, jy: 0, lean: 8, tip: 14, lEx: 3, lEy: -16, lHx: 1, lHy: -11, wa: 18, pull: 0, wk: 0, rEx: 5, rEy: -12, rHx: 11, rHy: -3, glow: 0 });
  P.bsKneel = cp({ ff: 9, fb: -9, drop: 11, lean: 9, tip: 16, lEx: 2, lEy: -14, lHx: 0, lHy: -10, wa: 16, pull: 0, wk: 0, rEx: 6, rEy: -10, rHx: 13, rHy: -1, glow: 0 });
  //   listening: the head tipped hard to one side, the palm still flat on the floor
  P.bsListen = cp(Object.assign({}, P.bsKneel, { tip: 22, lean: 7, rHx: 14 }));
  //   there: the string hand flung out at it, chin up
  P.bsPoint = cp({ ff: 9, fb: -8, drop: 7, lean: -1, tip: -6, lEx: 2, lEy: -15, lHx: 0, lHy: -11, wa: 16, pull: 0, wk: 0, rEx: 6, rEy: -24, rHx: 15, rHy: -27, glow: 0 });
  P.bsRise = cp({ ff: 6, fb: -5, drop: 2, lean: 0, tip: -2, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 16, pull: 0, wk: 0, rEx: -4, rEy: -20, rHx: 2, rHy: -21, glow: 0 });

  const BS_DOWN = 0.05;
  function bsAct(V, a, t, due, dir) {
    const [b0, b1] = a.blows, R = a.bs = a.bs || {};
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - BS_DOWN)) {
      const v = V.of(a.actor);
      R.s1 = b0.over != null ? b0.over : goAt(b0, BS_DOWN); R.dir = dir; R.from = V.bladeAt(v);
      R.in = { x: a.actor.x + dir * 15, y: a.actor.y };
      R.out = { x: a.target.x - dir * 2, y: a.target.y };
      R.tIn = R.s1 + BS_DOWN; R.tOut = b1.L;
      Sfx.play('twang', R.s1 - t);
      Fx.kind('bsShaft', { a, t0: R.s1, life: BS_DOWN + 0.3 });
    }
    if (R.s1 && due('bsIn', R.tIn)) {
      Sfx.play('rjDig', R.tIn - t); Sfx.play('rjRumble', R.tIn + 0.06 - t);
      Fx.kind('bsCrater', { x: R.in.x, y: R.in.y, dir, seed: 2, t0: R.tIn, life: 0.8 });
      Fx.kind('bsRidge', { a, t0: R.tIn, life: Math.max(0.2, R.tOut - R.tIn) + 0.7 });
      V.shake = { t0: R.tIn, amp: 1.6, dir, len: 0.12 };
    }
    if (R.s1 && due('bsRumble', R.tIn + 0.14)) V.shake = { t0: R.tIn + 0.14, amp: 0.7, dir, len: Math.max(0.12, R.tOut - R.tIn - 0.14) };
  }
  function bsLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, d = e.blow.def, R = a.bs;
    if (!R || d.bs !== 2) return;
    const dir = R.dir, A = V.artOf(a.target), top = a.target.y - (A.tall || 46);
    Sfx.play('rjBurst', 0); Sfx.play('crack', 0.02);
    Fx.kind('bsBurst', { x: R.out.x, y: R.out.y, dir, seed: 9, big: g === 'clean', t0: t, life: 1.0 });
    Fx.kind('bsUp', { x: R.out.x, y: R.out.y, top: top - 26, back: R.out.x + dir * 22, dir, t0: t, life: 0.9 });
    if (g === 'clean') Fx.kind('bsDust', { x: a.target.x, y: a.target.y - (A.hitY || 25) - 8, seed: 4, t0: t + 0.06, life: 1.3 });
    V.lights.push({ x: R.out.x, y: R.out.y - 10, r: 34, col: KITS.archer.glow, a: 0.2, t0: t, life: 0.16 });
    V.punch = { t0: t, amp: g === 'clean' ? 0.07 : 0.045, x: R.out.x, y: R.out.y - 16 };
    V.shake = { t0: t, amp: g === 'clean' ? 4 : 2.8, dir: 0, len: 0.26 };
  }
  // straight down into the floor; it sinks in, the fletching last, and goes under
  FX_KINDS.bsShaft = (q, e, u, dt) => {
    const R = e.a.bs; if (!R) return;
    const ux = R.in.x - R.from.x, uy = R.in.y - R.from.y, L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
    if (dt < BS_DOWN) { const k = dt / BS_DOWN, x = lerp(R.from.x, R.in.x, k), y = lerp(R.from.y, R.in.y, k); shaftPx(q, x, y, nx, ny); for (let s = 14; s < 24; s++) if (hash2(s, Math.floor(dt * 90), 2) > s / 30) fxPx(q, Math.round(x - nx * s), Math.round(y - ny * s), T[3]); return; }
    // in: how much still shows above the floor, shaking as it goes under
    const k = clamp((dt - BS_DOWN) / 0.24, 0, 1), show = Math.round(12 * (1 - k * k)), sh = Math.round(Math.sin(dt * 80) * (1 - k));
    for (let s = 0; s < show; s++) { const X = Math.round(R.in.x - nx * s) + sh, Y = Math.round(R.in.y - ny * s); fxPx(q, X, Y, s > show - 4 ? T[3] : '#efe6cc'); if (s > show - 4) { fxPx(q, X - 1, Y, T[2]); fxPx(q, X + 1, Y, T[2]); } }
  };
  // where it went in: a star of cracks, chips thrown up, a ring of grit settling
  FX_KINDS.bsCrater = (q, e, u, dt) => {
    mfxQuarter(q, u < 0.6 ? 1 : (1 - u) / 0.4);
    for (let r = 0; r < 6; r++) { const an = r / 6 * TAU + hash2(r, e.seed, 1) * 0.6, L = 5 + hash2(r, e.seed, 2) * 7; for (let s = 2; s < L * Math.min(1, dt / 0.06); s++) fxPx(q, Math.round(e.x + Math.cos(an) * s), Math.round(e.y + Math.sin(an) * s * 0.35), ROCK[0]); }
    q.globalAlpha = 1;
    for (let i = 0; i < 9; i++) {
      const vx = (hash2(i, e.seed, 3) - 0.5) * 90, vy = -70 - hash2(i, e.seed, 4) * 80, x = e.x + vx * dt, y = e.y + vy * dt + 300 * dt * dt;
      if (y > e.y + 1) continue;
      fxPx(q, Math.round(x), Math.round(y), i % 3 ? ROCK[3] : ROCK[5]); if (i < 3) fxPx(q, Math.round(x) + 1, Math.round(y), ROCK[2]);
    }
    puff(q, e.x, e.y - 2 - dt * 6, Math.round(3 + dt * 14), ROCK[3], 0.5 * (1 - u));
  };
  // the run under the stage: a heaving ridge of floor with her green showing in its cracks; pebbles tumble off its
  // sides; behind it a jagged split that closes up again
  const bsHead = (R, t) => { const k = clamp((t - R.tIn) / Math.max(0.05, R.tOut - R.tIn), 0, 1), s = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return { k, x: lerp(R.in.x, R.out.x, s), y: lerp(R.in.y, R.out.y, s) }; };
  FX_KINDS.bsRidge = (q, e, u, dt, t) => {
    const R = e.a.bs; if (!R) return;
    const H = bsHead(R, t), done = t >= R.tOut, gone = done ? clamp((t - R.tOut) / 0.6, 0, 1) : 0, dir = R.dir;
    // the split behind it, older the further back; it closes from the back
    const span = Math.abs(H.x - R.in.x);
    for (let s = 0; s < span; s++) {
      const age = (span - s) / Math.max(1, Math.abs(R.out.x - R.in.x)) * (R.tOut - R.tIn) + gone * 0.6;
      if (age > 0.5 && hash2(s, 7, Math.floor(age * 12)) < (age - 0.5) * 2.5) continue;
      const x = Math.round(R.in.x + dir * s), y = Math.round(lerp(R.in.y, R.out.y, s / Math.max(1, Math.abs(R.out.x - R.in.x)))) + (hash2(s, 3, 1) < 0.35 ? 1 : 0);
      fxPx(q, x, y, ROCK[0]); if (s % 3 === 0) fxPx(q, x, y - 1, ROCK[3]);
    }
    if (done) return;
    // the ridge: a hump of floor, its top heaving, lit on top
    for (let dx = -13; dx <= 13; dx++) {
      const c = Math.cos(dx / 13 * Math.PI / 2), h = Math.round(9 * c * c * (1 + 0.25 * Math.sin(t * 46 + dx * 1.3)));
      const x = Math.round(H.x + dx), y = Math.round(H.y);
      for (let j = 0; j <= h; j++) fxPx(q, x, y - j, j === h ? ROCK[4] : j === h - 1 ? ROCK[3] : ROCK[2]);
      fxPx(q, x, y + 1, ROCK[0]);
      if (h > 3 && hash2(dx, Math.floor(t * 24), 5) < 0.18) fxPx(q, x, y - h + 2, hash2(dx, 1, Math.floor(t * 30)) < 0.5 ? T[4] : T[3]);
    }
    // pebbles off its sides
    for (let i = 0; i < 6; i++) {
      const ph = (t * 5 + i / 6) % 1, side = i % 2 ? 1 : -1, x = H.x - dir * ph * 14 + side * (3 + ph * 6), y = H.y - 5 - Math.sin(Math.PI * ph) * 8 + ph * 4;
      fxPx(q, Math.round(x), Math.round(y), i % 3 ? ROCK[3] : ROCK[4]);
    }
    puff(q, H.x - dir * 8, H.y - 3, 4, ROCK[3], 0.25);
  };
  // up under it: a fan of broken slabs thrust up round the spot (the middle one tallest), then crumbling back down; grit
  // spraying; the floor split in a star
  FX_KINDS.bsBurst = (q, e, u, dt) => {
    const up = Math.min(1, dt / 0.07), down = clamp((dt - 0.55) / 0.4, 0, 1);
    const n = e.big ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) / ((n - 1) / 2), hx = e.x + s * 16 + (hash2(i, e.seed, 1) - 0.5) * 4, w = 4 + hash2(i, e.seed, 2) * 4;
      const H = (e.big ? 32 : 24) * (1 - Math.abs(s) * 0.55) * (0.8 + hash2(i, e.seed, 3) * 0.3), lean = s * 8;
      const h = H * up * (1 - down * down) - down * 4;
      if (h < 1) continue;
      slab(q, hx - w, hx + w, hx + lean, e.y + Math.round(down * 3), h);
    }
    // the star of splits in the floor
    if (u < 0.8) for (let r = 0; r < 8; r++) { const an = r / 8 * TAU + 0.2, L = 10 + hash2(r, e.seed, 6) * 14; for (let s = 6; s < L * up; s++) fxPx(q, Math.round(e.x + Math.cos(an) * s), Math.round(e.y + Math.sin(an) * s * 0.3), ROCK[0]); }
    // grit: up and out, light first then dark
    for (let i = 0; i < (e.big ? 22 : 14); i++) {
      const an = -Math.PI / 2 + (hash2(i, e.seed, 4) - 0.5) * 2.2, sp = 110 + hash2(i, e.seed, 5) * 150, x = e.x + Math.cos(an) * sp * dt, y = e.y - 6 + Math.sin(an) * sp * dt + 380 * dt * dt;
      if (y > e.y + 2) continue;
      fxPx(q, Math.round(x), Math.round(y), dt < 0.08 ? ROCK[5] : i % 3 ? ROCK[3] : ROCK[1]);
      if (i < 6) fxPx(q, Math.round(x) + 1, Math.round(y), ROCK[2]);
    }
  };
  // the arrow out of the rock: a bright streak straight up through it, the arrow turning over at the top and coming
  // down point first, to stick in the floor behind it
  FX_KINDS.bsUp = (q, e, u, dt) => {
    const UP = 0.12;
    if (dt < UP) {
      const k = 1 - (1 - dt / UP) * (1 - dt / UP), y = lerp(e.y, e.top, k);
      for (let s = 0; s < (e.y - y); s++) { if (s > 40 && hash2(s, 2, Math.floor(dt * 80)) < 0.5) continue; const w = s < 6 ? 1 : 0; for (let j = -w; j <= w; j++) fxPx(q, e.x + j, Math.round(y + s), s < 10 ? '#ffffff' : T[3]); }
      shaftPx(q, e.x, y, 0, -1);
      return;
    }
    const k = clamp((dt - UP) / 0.42, 0, 1), x = lerp(e.x, e.back, k), y = lerp(e.top, e.y - 1, k * k), an = -Math.PI / 2 + k * Math.PI * 1.0 - (k > 0.9 ? 0 : 0);
    if (k < 1) shaftPx(q, x, y, Math.cos(an) * e.dir * (k < 0.5 ? 1 : 0.4), Math.sin(an) + (k >= 0.5 ? 0.6 : 0));
    else for (let s = 0; s < 9; s++) { const X = Math.round(e.back - e.dir * s * 0.4), Y = Math.round(e.y - 1 - s); fxPx(q, X, Y, s > 6 ? T[3] : '#efe6cc'); if (s > 6) fxPx(q, X - 1, Y, T[2]); }
  };
  // the choking cloud round its head (Blind): lumpy rolling puffs of rock dust, slowly spreading and thinning
  FX_KINDS.bsDust = (q, e, u, dt) => {
    for (let i = 0; i < 9; i++) {
      const an = i / 9 * TAU + dt * (0.8 + hash2(i, e.seed, 1)), r = 8 + dt * 10 + hash2(i, e.seed, 2) * 5;
      const x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.45 - dt * 4;
      puff(q, x, y, Math.round(4 + hash2(i, e.seed, 3) * 3 + dt * 3), i % 3 ? ROCK[3] : ROCK[4], 0.75 * (1 - u));
    }
  };

  // ---------------------------------------------------------------- Pop Fly
  // Low and wide, the bow canted, she skips it off the floor; down on one knee to watch it go up; then aimed up from the
  // knee, and the shot at the top; she watches it come down, and stands.
  P.pfCrouch = cp({ ff: 12, fb: -10, drop: 9, lean: 6, tip: 8, lEx: 6, lEy: -13, lHx: 10, lHy: -11, wa: 12, pull: 0, wk: 0, rEx: -6, rEy: -18, rHx: -4, rHy: -24, ha: 1, haA: 60, glow: 0 });
  P.pfDraw = cp(archAim(11, -12, 14, 0.5, { ff: 13, fb: -11, drop: 10, lean: 6, tip: 8 }));
  P.pfFull = cp(archAim(12, -11, 15, 1, { ff: 14, fb: -12, drop: 11, lean: 7, tip: 9 }));
  P.pfLoose = cp({ ff: 14, fb: -12, drop: 11, lean: 8, tip: 8, lEx: 9, lEy: -13, lHx: 15, lHy: -10, wa: 16, pull: 0, wk: 0, rEx: -9, rEy: -15, rHx: -14, rHy: -18, glow: 0.5 });
  P.pfLooseF = cp(Object.assign({}, P.pfLoose, { lean: 5, tip: 4, lHx: 13, lHy: -11, rEx: -7, rEy: -16, rHx: -10, rHy: -16, glow: 0 }));
  //   down on one knee, the bow upright on the floor beside her, head up after it
  P.pfKnee = cp({ ff: 9, fb: -9, drop: 13, lean: 1, tip: -10, lEx: 4, lEy: -12, lHx: 7, lHy: -8, wa: 16, pull: 0, wk: 0, rEx: -4, rEy: -16, rHx: -2, rHy: -24, ha: 1, haA: 70, glow: 0 });
  P.pfUpDraw = cp(archAim(8, -15, -22, 0.5, { ff: 9, fb: -9, drop: 13, lean: -4, tip: -12 }));
  P.pfUpFull = cp(archAim(8, -16, -24, 1, { ff: 9, fb: -9, drop: 13, lean: -5, tip: -15 }));
  P.pfUpLoose = cp({ ff: 9, fb: -9, drop: 13, lean: -6, tip: -14, lEx: 6, lEy: -18, lHx: 11, lHy: -21, wa: -18, pull: 0, wk: 0, rEx: -8, rEy: -14, rHx: -12, rHy: -11, glow: 0.5 });
  P.pfUpLooseF = cp(Object.assign({}, P.pfUpLoose, { lean: -4, tip: -10, wa: -6, glow: 0 }));
  P.pfWatch = cp({ ff: 9, fb: -9, drop: 12, lean: -1, tip: -4, lEx: 4, lEy: -13, lHx: 7, lHy: -9, wa: 16, pull: 0, wk: 0, rEx: -3, rEy: -16, rHx: 1, rHy: -15, glow: 0 });
  P.pfStand = cp({ ff: 6, fb: -5, drop: 3, lean: 0, tip: 0, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 16, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -2, rHy: -16, glow: 0 });

  const PF_UP = 0.4, PF_FALL = 0.12, PF_SHOT = 0.07;
  const PF_SLOW = { rate: 0.35, inT: 0.05, prep: 0.16, hit: 0.22, stop: 0.07, stopT: 0.06, outT: 0.45, zoom: 1.45, punch: 1.8, dark: 0.24 };
  // how high the target is off the floor at time t: kicked up, hanging at the top, shot and slammed down, a bounce
  function pfUp(R, t) {
    if (!R || !R.up0 || t < R.up0) return 0;
    const q = t - R.up0, end = R.hitT || R.lateT;
    if (t < end || !end) { if (q < PF_UP) { const k = q / PF_UP; return R.H * (1 - (1 - k) * (1 - k)); } return R.H + Math.sin((q - PF_UP) * 6) * 2.5; }
    const f = t - end, top = R.H + Math.sin((end - R.up0 - PF_UP) * 6) * 2.5;
    if (f < PF_FALL) { const k = f / PF_FALL; return top * (1 - k * k); }
    const b = (f - PF_FALL) / 0.22; return b < 1 ? Math.sin(Math.PI * b) * 7 : 0;
  }
  let pfHooked = false;
  const pfHook = () => {
    if (pfHooked) return; pfHooked = true;
    const ph0 = View.posHook;
    View.posHook = function (v, t) {
      const o = ph0 && ph0.call(this, v, t);
      if (o) return o;
      const a = this.F && this.F.act;
      if (!a || a.target !== v.u || !(a.pf || a.sn)) return null;
      const up = Math.round(a.pf ? pfUp(a.pf, t) : snUp(a.sn, t, a.blows[0].L));
      return up > 0 ? { x: v.x, y: v.y, up } : null;
    };
  };
  function pfAct(V, a, t, due, dir) {
    pfHook();
    const [b0, b1, b2] = a.blows, R = a.pf = a.pf || {};
    // the skip: off the floor twice into its feet, on its own clock to land as the kick does
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - 0.02)) {
      const v = V.of(a.actor);
      R.s1 = b0.over != null ? b0.over : goAt(b0, 0.02); R.dir = dir; R.from = V.bladeAt(v);
      R.feet = { x: a.target.x - dir * ((V.artOf(a.target).hitX || 5) + 2), y: a.target.y - 4 };
      const span = R.feet.x - R.from.x;
      R.k1 = { x: R.from.x + span * 0.38, y: a.actor.y }; R.k2 = { x: R.from.x + span * 0.72, y: Math.round(lerp(a.actor.y, a.target.y, 0.7)) };
      R.tKick = b1.L; R.tK1 = lerp(R.s1, R.tKick, 0.34); R.tK2 = lerp(R.s1, R.tKick, 0.7);
      R.lateT = b2.L + 0.6;
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.01 - t);
      Fx.kind('pfSkip', { a, t0: R.s1, life: R.tKick - R.s1 + 0.02 });
    }
    if (R.s1 && due('pfK1', R.tK1)) { Sfx.play('hop', R.tK1 - t); Fx.kind('pfSpurt', { x: R.k1.x, y: R.k1.y, dir, seed: 1, t0: R.tK1, life: 0.4 }); }
    if (R.s1 && due('pfK2', R.tK2)) { Sfx.play('hop', R.tK2 - t); Fx.kind('pfSpurt', { x: R.k2.x, y: R.k2.y, dir, seed: 2, t0: R.tK2, life: 0.4 }); }
    // the shot at the top
    if (R.up0 && !R.s3 && !stillDrawn(b2) && (b2.pressT != null || b2.over != null || t >= b2.L - PF_SHOT)) {
      const v = V.of(a.actor);
      R.s3 = b2.over != null ? b2.over : goAt(b2, PF_SHOT); R.from3 = V.bladeAt(v); R.weak = b2.over != null;
      Sfx.play('twang', R.s3 - t); Sfx.play('lnWhoosh', R.s3 + 0.01 - t);
      Fx.kind('pfShot', { a, t0: R.s3, life: PF_SHOT + 0.1 });
      if (!R.weak && Settings.motion !== 'reduced') {
        const c = contactOf(V, a.target, dir), y = c.y - R.H;
        V.slowmo = { t0: b2.L - PF_SLOW.hit, P: PF_SLOW, x: lerp(a.actor.x, c.x, 0.6), y: y + 10, ex: c.x };
      }
    }
    const end = R.hitT || R.lateT;
    if (R.up0 && end && due('pfCrash', end + PF_FALL)) {
      const x = a.target.x, y = a.target.y, A = V.artOf(a.target);
      Sfx.play('rtCrash', end + PF_FALL - t); Sfx.play('thud', end + PF_FALL - t);
      Fx.kind('pfCrash', { x, y, w: Math.max(20, (A.w || 40) * 0.55), seed: 5, big: !!R.hitT && R.g3 === 'clean', t0: end + PF_FALL, life: 1.0 });
      V.shake = { t0: end + PF_FALL, amp: R.g3 === 'clean' ? 5 : 3.5, dir: 0, len: 0.3 };
    }
  }
  function pfLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, d = e.blow.def, R = a.pf;
    if (!R) return;
    const dir = R.dir, c = contactOf(V, a.target, dir);
    if (d.pf === 2) {
      // the kick: up it goes
      R.up0 = t; R.H = g === 'clean' ? 54 : g === 'good' ? 44 : 30;
      Sfx.play('thud', 0); Sfx.play('whoosh', 0.04);
      Fx.kind('pfKick', { x: R.feet.x, y: a.target.y, dir, seed: 3, t0: t, life: 0.6 });
      Fx.kind('pfLift', { u: a.target, a, t0: t, life: PF_UP + 0.5 });
      V.shake = { t0: t, amp: 2, dir, len: 0.12 };
      return;
    }
    if (d.pf !== 3) return;
    R.hitT = t; R.g3 = g;
    if (g === 'miss') return;
    const y = c.y - pfUp(R, t);
    Fx.kind('pfStar', { x: c.x, y, dir, big: g === 'clean', seed: 6, t0: t, life: 0.5 });
    HeroFx.flashes.push({ t0: t, life: 0.05, col: '#f4ffe8', a: g === 'clean' ? 0.09 : 0.05 });
    V.lights.push({ x: c.x, y, r: 36, col: KITS.archer.glow, a: 0.22, t0: t, life: 0.18 });
    V.punch = { t0: t, amp: g === 'clean' ? 0.09 : 0.05, x: c.x, y };
  }
  // the skip: low over the floor, bouncing twice, a streak behind it
  const pfPath = (R, t) => {
    if (t < R.tK1) { const k = (t - R.s1) / (R.tK1 - R.s1); return { x: lerp(R.from.x, R.k1.x, k), y: lerp(R.from.y, R.k1.y, k * k) }; }
    if (t < R.tK2) { const k = (t - R.tK1) / (R.tK2 - R.tK1); return { x: lerp(R.k1.x, R.k2.x, k), y: lerp(R.k1.y, R.k2.y, k) - Math.sin(Math.PI * k) * 11 }; }
    const k = Math.min(1, (t - R.tK2) / (R.tKick - R.tK2)); return { x: lerp(R.k2.x, R.feet.x, k), y: lerp(R.k2.y, R.feet.y, k) - Math.sin(Math.PI * k) * 6 };
  };
  FX_KINDS.pfSkip = (q, e, u, dt, t) => {
    const R = e.a.pf; if (!R || t > R.tKick) return;
    const p = pfPath(R, t), p0 = pfPath(R, Math.max(R.s1, t - 0.012)), L = Math.hypot(p.x - p0.x, p.y - p0.y) || 1;
    shaftPx(q, p.x, p.y, (p.x - p0.x) / L, (p.y - p0.y) / L);
    for (let i = 1; i < 10; i++) { const s = pfPath(R, Math.max(R.s1, t - i * 0.006)); if (hash2(i, Math.floor(t * 60), 3) < i / 14) continue; fxPx(q, Math.round(s.x), Math.round(s.y), i < 4 ? T[4] : T[3]); }
  };
  // a skip off the floor: a flat spurt of grit forward and a scuff mark
  FX_KINDS.pfSpurt = (q, e, u, dt) => {
    for (let s = 0; s < 6; s++) fxPx(q, Math.round(e.x - e.dir * s), e.y, u < 0.7 ? ROCK[1] : ROCK[2]);
    for (let i = 0; i < 7; i++) { const vx = e.dir * (40 + hash2(i, e.seed, 1) * 80), vy = -30 - hash2(i, e.seed, 2) * 50, x = e.x + vx * dt, y = e.y + vy * dt + 240 * dt * dt; if (y > e.y) continue; fxPx(q, Math.round(x), Math.round(y), i % 2 ? ROCK[3] : ROCK[4]); }
    puff(q, e.x + e.dir * dt * 20, e.y - 2, Math.round(2 + dt * 10), ROCK[3], 0.4 * (1 - u));
  };
  // the kick: dirt bursting from under its feet, and lines of speed rising with it
  FX_KINDS.pfKick = (q, e, u, dt) => {
    for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + (hash2(i, e.seed, 1) - 0.5) * 2.4, sp = 70 + hash2(i, e.seed, 2) * 90, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 300 * dt * dt; if (y > e.y + 1) continue; fxPx(q, Math.round(x), Math.round(y), i % 3 ? ROCK[3] : ROCK[5]); }
    puff(q, e.x, e.y - 2, Math.round(4 + dt * 18), ROCK[3], 0.5 * (1 - u));
    for (let s = 0; s < 12; s++) fxPx(q, Math.round(e.x - 6 + s), e.y, s % 4 ? ROCK[0] : ROCK[1]);
  };
  // rising: streaks falling away below it; at the top a slow spin of grit hanging round it
  FX_KINDS.pfLift = (q, e, u, dt, t) => {
    const R = e.a.pf; if (!R || (R.hitT && t > R.hitT)) return;
    const up = pfUp(R, t), A = View.artOf(e.u), cx = e.u.x, top = e.u.y - up;
    const rising = dt < PF_UP;
    for (let i = 0; i < 6; i++) {
      const x = cx + (i - 2.5) * ((A.w || 40) / 6), y0 = top + 4 + hash2(i, 3, 1) * 8, L = rising ? 10 + (1 - dt / PF_UP) * 18 : 4;
      if (!rising && hash2(i, Math.floor(t * 12), 2) < 0.6) continue;
      for (let s = 0; s < L; s++) fxPx(q, Math.round(x), Math.round(y0 + s * 1.4), s < 3 ? '#ffffff' : ROCK[4]);
    }
    if (!rising) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 3, x = cx + Math.cos(an) * ((A.w || 40) * 0.5 + 4), y = top - (A.hitY || 25) + Math.sin(an) * 6; fxPx(q, Math.round(x), Math.round(y), i % 2 ? ROCK[3] : ROCK[4]); }
    // its shadow, left on the floor, shrinking as it goes up
    const sw = Math.round((A.w || 40) * 0.4 * (1 - Math.min(0.6, up / 90)));
    mfxQuarter(q, 0.5); q.fillStyle = '#000000'; q.fillRect(Math.round(cx - sw), e.u.y, sw * 2, 2); q.globalAlpha = 1;
  };
  // the shot up at it: a long hard streak
  FX_KINDS.pfShot = (q, e, u, dt, t) => {
    const a = e.a, R = a.pf, V = View; if (!R || dt > PF_SHOT) return;
    const c = contactOf(V, a.target, R.dir), to = { x: c.x, y: c.y - pfUp(R, R.s3 + PF_SHOT) }, k = dt / PF_SHOT;
    const x = lerp(R.from3.x, to.x, k), y = lerp(R.from3.y, to.y, k), ux = to.x - R.from3.x, uy = to.y - R.from3.y, L = Math.hypot(ux, uy) || 1;
    shaftPx(q, x, y, ux / L, uy / L);
    for (let s = 14; s < 60; s++) { if (hash2(s, Math.floor(dt * 120), 5) < s / 70) continue; fxPx(q, Math.round(x - ux / L * s), Math.round(y - uy / L * s), s < 30 ? T[4] : T[3]); }
  };
  // hit at the top: a hard eight-point star, long and short spokes, a white heart, gone in a blink; feathers of light
  FX_KINDS.pfStar = (q, e, u, dt) => {
    if (u < 0.55) for (let r = 0; r < 8; r++) {
      const an = r / 8 * TAU + 0.39, L = (r % 2 ? 10 : 22) * (e.big ? 1.2 : 0.9) * (1 - u * 0.8) * Math.min(1, dt / 0.03);
      for (let s = 0; s < L; s++) { const w = s < L * 0.3 ? 1 : 0; for (let j = -w; j <= w; j++) fxPx(q, Math.round(e.x + Math.cos(an) * s - Math.sin(an) * j), Math.round(e.y + Math.sin(an) * s + Math.cos(an) * j), s < 4 ? '#ffffff' : s < L * 0.6 ? T[4] : T[3]); }
    }
    for (let i = 0; i < 10; i++) { const an = hash2(i, e.seed, 1) * TAU, sp = 60 + hash2(i, e.seed, 2) * 70, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 60 * dt * dt; if (u > 0.7 && i % 2) continue; fxPx(q, Math.round(x), Math.round(y), i % 3 ? T[3] : '#ffffff'); }
  };
  // down hard: the floor cracks out from under it, slabs tip up at the edges, a wall of dust rolls out both ways
  FX_KINDS.pfCrash = (q, e, u, dt) => {
    mfxQuarter(q, u < 0.7 ? 1 : (1 - u) / 0.3);
    for (let r = 0; r < 9; r++) { const an = r / 9 * TAU + hash2(r, e.seed, 1) * 0.4, L = (e.w + 6) * (0.6 + hash2(r, e.seed, 2) * 0.6) * Math.min(1, dt / 0.05); let x = e.x, y = e.y; for (let s = 0; s < L; s++) { x += Math.cos(an); y += Math.sin(an) * 0.3; if (s % 4 === 3) y += hash2(s, r, 4) < 0.5 ? 0.5 : -0.5; fxPx(q, Math.round(x), Math.round(y), ROCK[0]); } }
    q.globalAlpha = 1;
    // the edges tip up
    for (const sd of [-1, 1]) { const k = Math.min(1, dt / 0.06) * (1 - clamp((dt - 0.3) / 0.3, 0, 1)), x = e.x + sd * (e.w + 2); if (k > 0.1) slab(q, x - 4, x + 4, x + sd * 2, e.y + 1, (e.big ? 9 : 6) * k); }
    // the dust rolling out both ways, low
    for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const x = e.x + sd * (e.w * 0.6 + dt * (60 + j * 18)), y = e.y - 3 - j * 2 - dt * 4; puff(q, x, y, Math.round(4 + j + dt * 8), j % 2 ? ROCK[3] : ROCK[4], 0.6 * (1 - u)); }
    for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 + (hash2(i, e.seed, 5) - 0.5) * 2.8, sp = 60 + hash2(i, e.seed, 6) * 90, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 300 * dt * dt; if (y > e.y + 1) continue; fxPx(q, Math.round(x), Math.round(y), i % 2 ? ROCK[3] : ROCK[4]); }
  };

  // ---------------------------------------------------------------- Mist Veil
  // She turns side-on and lifts the bow; draws it flat across her front, aimed straight down at her own toes; the loose
  // flings her string hand up; and she sinks into a crouch as the mist climbs round her.
  P.mvTurn = cp({ ff: 3, fb: -3, drop: 0, lean: -1, tip: -2, lEx: 4, lEy: -24, lHx: 6, lHy: -29, wa: -60, pull: 0, wk: 0, rEx: -5, rEy: -26, rHx: -2, rHy: -32, ha: 1, haA: 90, glow: 0 });
  P.mvDraw = cp(archAim(5, -23, 84, 0.5, { ff: 3, fb: -3, drop: 0, lean: 4, tip: 16 }));
  P.mvFull = cp(archAim(5, -25, 86, 1, { ff: 2, fb: -2, drop: 0, jy: 1, lean: 5, tip: 20 }));
  P.mvLoose = cp({ ff: 2, fb: -2, drop: 0, lean: 2, tip: 8, lEx: 5, lEy: -24, lHx: 7, lHy: -22, wa: 82, pull: 0, wk: 0, rEx: -4, rEy: -30, rHx: 0, rHy: -37, glow: 0.5 });
  P.mvLooseF = cp(Object.assign({}, P.mvLoose, { tip: 4, rEx: -5, rEy: -28, rHx: -2, rHy: -33, glow: 0 }));
  P.mvSink = cp({ ff: 5, fb: -6, drop: 7, lean: 2, tip: 6, lEx: 4, lEy: -16, lHx: 6, lHy: -12, wa: 16, pull: 0, wk: 0, rEx: -4, rEy: -17, rHx: 0, rHy: -14, glow: 0 });
  P.mvCrouch = cp({ ff: 7, fb: -8, drop: 11, lean: 4, tip: 10, lEx: 4, lEy: -13, lHx: 8, lHy: -10, wa: 70, pull: 0, wk: 0, rEx: -4, rEy: -14, rHx: -6, rHy: -20, glow: 0 });

  const MV_DOWN = 0.035;
  function mvAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.mv = a.mv || {};
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - MV_DOWN)) {
      const v = V.of(a.actor);
      R.s1 = b0.over != null ? b0.over : goAt(b0, MV_DOWN); R.dir = dir; R.from = V.bladeAt(v);
      R.at = { x: a.actor.x + dir * 6, y: a.actor.y + 1 }; R.tIn = R.s1 + MV_DOWN;
      Sfx.play('twang', R.s1 - t);
      Fx.kind('mvShaft', { a, t0: R.s1, life: 2 });
    }
  }
  function mvLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.mv = a.mv || {};
    if (!R.at) R.at = { x: a.actor.x + V.dirOf(a.actor) * 6, y: a.actor.y + 1 };          // (the beat can come in before the frame that looses it)
    const inTime = g === 'clean' || g === 'good';
    Sfx.play('sgMist', 0); Sfx.play('gust', 0.02);
    Fx.kind('mvRoll', { x: R.at.x, y: R.at.y, seed: 3, thin: !inTime, t0: t, life: 1.1 });
    if (inTime) Fx.kind('mvBank', { u: a.actor, seed: 7, t0: t + 0.25, life: 600 });
    V.lights.push({ x: R.at.x, y: R.at.y - 10, r: 30, col: KITS.archer.glow, a: 0.12, t0: t, life: 0.3 });
  }
  // down into the floor at her toes; it stands there quivering, then the mist takes it
  FX_KINDS.mvShaft = (q, e, u, dt) => {
    const R = e.a.mv; if (!R) return;
    const ux = R.at.x - R.from.x, uy = R.at.y - R.from.y, L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
    if (dt < MV_DOWN) { const k = dt / MV_DOWN; shaftPx(q, lerp(R.from.x, R.at.x, k), lerp(R.from.y, R.at.y, k), nx, ny); return; }
    const f = dt - MV_DOWN; if (f > 0.9) return;
    const wob = Math.sin(f * 70) * 2 * Math.max(0, 1 - f / 0.35);
    mfxQuarter(q, f < 0.6 ? 1 : (0.9 - f) / 0.3);
    for (let s = 3; s < 13; s++) { const X = Math.round(R.at.x - nx * s + wob * s / 12), Y = Math.round(R.at.y - ny * s); fxPx(q, X, Y, s > 9 ? T[3] : '#efe6cc'); if (s > 9) { fxPx(q, X - 1, Y, T[2]); fxPx(q, X + 1, Y, T[2]); } }
    q.globalAlpha = 1;
  };
  // the mist bursting out of the fletching: a low roll out along the floor both ways, curling up at its ends, and
  // a column climbing round her
  FX_KINDS.mvRoll = (q, e, u, dt) => {
    const k = 1 - Math.pow(1 - Math.min(1, dt / 0.5), 3), a = (e.thin ? 0.4 : 0.8) * (1 - clamp((u - 0.5) / 0.5, 0, 1));
    for (const sd of [-1, 1]) for (let j = 0; j < 6; j++) {
      const x = e.x + sd * (6 + j * 7) * k * 1.4, y = e.y - 3 - Math.max(0, j - 3) * 3 * k - Math.sin(dt * 3 + j) * 1;
      puff(q, x, y, Math.round((3 + j * 0.8) * (0.6 + k * 0.6)), j % 2 ? MIST[1] : MIST[2], a * 0.7 * (1 - j * 0.1));
    }
    if (!e.thin) for (let j = 0; j < 6; j++) { const h = j * 8 * k, x = e.x - 4 + Math.sin(dt * 4 + j * 1.7) * 6; puff(q, x, e.y - 6 - h, Math.round(5 - j * 0.5 + (j % 2)), j % 2 ? MIST[2] : MIST[3], a * (0.55 - j * 0.07)); }
    if (dt < 0.1) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, r = dt * 120; fxPx(q, Math.round(e.x + Math.cos(an) * r), Math.round(e.y - 6 + Math.sin(an) * r * 0.5), MIST[4]); }
  };
  // the bank she sits in, for as long as she is in it: drifting layered puffs from her feet to over her head, thickest
  // round her middle; her eyes catch the light inside it now and then. Thins out and goes when she shoots out of it.
  FX_KINDS.mvBank = (q, e, u, dt, t) => {
    const w = e.u, F = View.F;
    if (!F || !F.units.includes(w)) return;
    if (!w.veiled || w.down) { if (e.off == null) e.off = t; } else e.off = null;
    const k = e.off == null ? Math.min(1, dt / 0.3) : 1 - (t - e.off) / 0.5;
    if (k <= 0) return;
    const v = View.of(w); if (!v) return;
    const x0 = v.x, y0 = v.y;
    // thick round her legs, thinner up her body, wisps over her head; each layer drifting its own way
    for (let j = 0; j < 14; j++) {
      const h = j * 3.6, up = Math.min(1, h / 48), side = j % 2 ? 1 : -1;
      const drift = Math.sin(t * (0.7 + (j % 4) * 0.25) + j * 2.3) * (5 + up * 6);
      const r = Math.round(7 - up * 4 + (j % 3 === 0 ? 1 : 0));
      puff(q, x0 + drift + side * (5 + up * 3), y0 - 2 - h, r, j % 3 === 2 ? MIST[3] : MIST[2], k * (0.42 - up * 0.26));
    }
    // a low skirt along the floor
    for (let i = -3; i <= 3; i++) puff(q, x0 + i * 7 + Math.sin(t * 1.3 + i) * 2, y0 - 2, 4, MIST[1], k * 0.4);
    // her eyes: two points of her green, now and then
    if (e.off == null && Math.floor(t * 2.3 + e.seed) % 4 === 0) { const ex = x0 + (View.dirOf ? View.dirOf(w) : 1) * 3; fxPx(q, Math.round(ex), Math.round(y0 - 40), T[4]); fxPx(q, Math.round(ex) + 2, Math.round(y0 - 40), T[4]); }
  };

  // ---------------------------------------------------------------- Ghost Herd
  // The bow raised high and her head bowed over it; the draw made slowly, the light filling the head; on the loose both
  // arms flung wide; then she turns her head to watch them run.
  P.ghRaise = cp({ ff: 5, fb: -5, drop: 1, lean: -2, tip: 4, lEx: 6, lEy: -28, lHx: 9, lHy: -34, wa: -40, pull: 0, wk: 0, rEx: -4, rEy: -27, rHx: 2, rHy: -32, ha: 1, haA: 30, glow: 0.2 });
  P.ghBow = cp(archAim(10, -27, -8, 0.5, { ff: 7, fb: -7, drop: 2, lean: 1, tip: 12 }));
  P.ghFull = cp(archAim(11, -27, -8, 1, { ff: 8, fb: -8, drop: 3, lean: 1, tip: 16 }));
  P.ghLoose = cp({ ff: 8, fb: -8, drop: 3, lean: -2, tip: -4, lEx: 9, lEy: -26, lHx: 16, lHy: -27, wa: -6, pull: 0, wk: 0, rEx: -9, rEy: -25, rHx: -15, rHy: -27, glow: 0.6 });
  //   arms wide: the bow out at arm's length on one side, the open hand on the other, chin up
  P.ghWide = cp({ ff: 8, fb: -8, drop: 2, lean: -4, tip: -10, lEx: 9, lEy: -24, lHx: 17, lHy: -22, wa: 30, pull: 0, wk: 0, rEx: -10, rEy: -24, rHx: -17, rHy: -22, glow: 0.3 });
  P.ghWatch = cp({ ff: 6, fb: -6, drop: 1, lean: 0, tip: 2, lEx: 7, lEy: -20, lHx: 11, lHy: -17, wa: 22, pull: 0, wk: 0, rEx: -6, rEy: -21, rHx: -4, rHy: -16, glow: 0 });

  const SPIRIT = ['#1c3a30', '#4f9a7c', '#9fe0c4', '#d8fff0', '#ffffff'];
  // a spirit deer at (x, y) on the floor (its feet), running dir; ph: its stride (0..1); big: a stag's antlers; a: how
  // much of it shows. Drawn from its parts each frame: body, neck and head, antlers, four legs in a gallop, a tail tuft.
  const deer = (q, x, y, dir, ph, big, a) => {
    if (a <= 0) return;
    mfxQuarter(q, a);
    const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), by = y - 9 - Math.round(Math.max(0, s) * 2), P = (dx, dy, col) => fxPx(q, Math.round(x + dir * dx), Math.round(by + dy), col);
    // legs: the front pair reaching and folding against the back pair (a gallop), each two pixels of light
    const leg = (hx, sw) => { const fx = hx + sw * 4, fy = 8 - Math.abs(sw) * 2; for (let i = 0; i <= 8; i++) { const k = i / 8; P(lerp(hx, fx, k), lerp(2, fy, k), i > 6 ? SPIRIT[3] : SPIRIT[2]); } };
    leg(4, c); leg(5, c * 0.7 + 0.2); leg(-4, -c); leg(-5, -c * 0.7 - 0.2);
    // the body: a long oval, lit along the back
    for (let dx = -7; dx <= 7; dx++) { const h = Math.round(3 * Math.sqrt(1 - (dx / 7.5) * (dx / 7.5))); for (let dy = -h; dy <= h; dy++) P(dx, dy, dy === -h ? SPIRIT[4] : dy < 0 ? SPIRIT[3] : SPIRIT[2]); P(dx, h + 1, SPIRIT[1]); }
    // neck and head, held forward and up as it runs
    for (let i = 0; i < 6; i++) { P(6 + i * 0.6, -2 - i, SPIRIT[3]); P(7 + i * 0.6, -2 - i, SPIRIT[2]); }
    for (let dx = 0; dx < 4; dx++) { P(9 + dx, -8, SPIRIT[3]); P(9 + dx, -7, dx === 3 ? SPIRIT[4] : SPIRIT[2]); }
    P(10, -9, SPIRIT[4]);          // the ear
    // antlers: swept back, branching
    const L = big ? 7 : 4;
    for (let i = 0; i < L; i++) { P(9 - i * 0.7, -9 - i, SPIRIT[4]); if (i === 2 || i === 4) { P(9 - i * 0.7 + 1, -10 - i, SPIRIT[3]); P(9 - i * 0.7 + 2, -11 - i, SPIRIT[3]); } }
    P(-8, -2, SPIRIT[4]); P(-9, -3, SPIRIT[3]);          // the tail tuft
    q.globalAlpha = 1;
  };
  // the herd: each deer's lane, start delay, speed and size
  const GH_HERD = [{ dy: 6, d: 0.03, v: 540 }, { dy: -4, d: 0.06, v: 600 }, { dy: 16, d: 0.09, v: 520 }];
  const GH_SPLIT = 0.08;
  function ghAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.gh = a.gh || {};
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - 0.02)) {
      const v = V.of(a.actor);
      R.s1 = b0.over != null ? b0.over : goAt(b0, 0.02); R.dir = dir; R.from = V.bladeAt(v);
      R.split = { x: R.from.x + dir * 40, y: Math.round(lerp(a.actor.y, FIGHT_Y, 0.5)) };
      R.weak = b0.over != null;
      // The two big deer reach each lane on its two damage beats. Fixed
      // speeds left the herd halfway across the field for distant targets.
      R.herd = GH_HERD.slice(0, R.weak ? 1 : 3);
      for (const foe of V.F.living('enemy')) {
        for (const [i, b] of a.blows.slice(1, 3).entries()) {
          const travel = b.L - R.s1 - GH_SPLIT;
          const d = Math.min(i * 0.12, Math.max(0, travel - 0.1));
          const distance = (foe.x - R.split.x) * dir - 12;
          R.herd.push({ dy: foe.y - R.split.y - (i ? 4 : 12), d,
            v: Math.max(1, distance) / Math.max(0.02, travel - d), big: !R.weak });
        }
      }
      Sfx.play('twang', R.s1 - t); Sfx.play('sgMist', R.s1 + GH_SPLIT - t);
      Fx.kind('ghRun', { a, t0: R.s1, life: 1.6 });
    }
    if (R.s1) for (let i = 0; i < 3; i++) if (due('ghHoof' + i, R.s1 + GH_SPLIT + 0.08 + i * 0.12)) Sfx.play('sgHoof', R.s1 + GH_SPLIT + 0.08 + i * 0.12 - t);
  }
  function ghLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, d = e.blow.def, R = a.gh;
    if (!R || !(g === 'clean' || g === 'good') && d.gh === 2) return;
    // each enemy: a shimmer of hoofprint light bursting off it as the herd runs through
    for (const u of [a.target, ...(e.splash || []).map(s => s.unit)]) {
      if (!u) continue;
      const A = V.artOf(u);
      Fx.kind('ghThrough', { x: u.x, y: u.y - (A.hitY || 25), dir: R.dir, seed: u.id + d.gh, cold: d.gh === 3 && g === 'clean', t0: t, life: 0.5 });
    }
    if (d.gh === 3) { V.shake = { t0: t, amp: 2.2, dir: R.dir, len: 0.2 }; Sfx.play('hoof', 0); }
  }
  // the arrow, then the herd: the arrow's light breaks at the split into running deer, each leaving afterimages and
  // hoofprints that fade; at the far side they leap and come apart into motes
  FX_KINDS.ghRun = (q, e, u, dt, t) => {
    const R = e.a.gh; if (!R) return;
    if (dt < GH_SPLIT) {
      const k = dt / GH_SPLIT, x = lerp(R.from.x, R.split.x, k), y = lerp(R.from.y, R.split.y - 8, k), ux = R.split.x - R.from.x, uy = R.split.y - 8 - R.from.y, L = Math.hypot(ux, uy) || 1;
      shaftPx(q, x, y, ux / L, uy / L, 14, '#ffffff');
      for (let s = 0; s < 8; s++) fxPx(q, Math.round(x + Math.cos(s) * 3), Math.round(y + Math.sin(s * 1.7) * 3), SPIRIT[3]);
      return;
    }
    const f = dt - GH_SPLIT, n = R.herd.length, far = R.dir > 0 ? 700 : -60;
    if (f < 0.12) { const r = Math.round(f * 160); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; fxPx(q, Math.round(R.split.x + Math.cos(an) * r), Math.round(R.split.y - 8 + Math.sin(an) * r * 0.6), i % 2 ? SPIRIT[3] : SPIRIT[4]); } }
    for (let i = 0; i < n; i++) {
      const D = R.herd[i], g = f - D.d; if (g < 0) continue;
      const x = R.split.x + R.dir * D.v * g, y = R.split.y + D.dy, ph = g * 5.5 + i * 0.3;
      const past = (x - far) * R.dir;          // beyond the far side: the leap away
      const leap = past > -60 ? clamp((past + 60) / 60, 0, 1) : 0, ly = y - Math.sin(Math.PI * Math.min(1, leap)) * 16 - leap * 10;
      // hoofprints: small marks of light where it has run, fading behind
      for (let k = 1; k < 10; k++) {
        const hx = x - R.dir * k * 11, age = k * 11 / D.v; if ((hx - R.split.x) * R.dir < 0) break;
        mfxQuarter(q, 0.6 * (1 - age / 0.2)); if (age < 0.2) { fxPx(q, Math.round(hx), Math.round(y + (k % 2 ? 1 : -1)), SPIRIT[3]); fxPx(q, Math.round(hx) + 1, Math.round(y + (k % 2 ? 1 : -1)), SPIRIT[2]); }
      }
      q.globalAlpha = 1;
      // two afterimages, then the deer
      deer(q, x - R.dir * 10, ly, R.dir, ph - 0.12, D.big, 0.25 * (1 - leap));
      deer(q, x - R.dir * 5, ly, R.dir, ph - 0.06, D.big, 0.45 * (1 - leap));
      deer(q, x, ly, R.dir, ph, D.big, 0.9 * (1 - leap));
      // coming apart: motes rising
      if (leap > 0) for (let m = 0; m < 10; m++) { const mx = x + (hash2(m, i, 1) - 0.5) * 18, my = ly - 8 - hash2(m, i, 2) * 10 - leap * 20 * (0.5 + hash2(m, i, 3)); if (hash2(m, i, 4) < leap * 0.8) continue; fxPx(q, Math.round(mx), Math.round(my), m % 2 ? SPIRIT[3] : SPIRIT[4]); }
    }
  };
  // through an enemy: streaks of light torn along the way they ran, and (a clean pass that Slows) frost-pale flakes
  // hanging on it
  FX_KINDS.ghThrough = (q, e, u, dt) => {
    for (let i = 0; i < 7; i++) {
      const y = e.y + (hash2(i, e.seed, 1) - 0.5) * 30, x0 = e.x - e.dir * 14 + (hash2(i, e.seed, 2) - 0.5) * 8, L = Math.round((14 + hash2(i, e.seed, 3) * 16) * (1 - u));
      for (let s = 0; s < L; s++) fxPx(q, Math.round(x0 + e.dir * (s + dt * 140)), Math.round(y), s < 3 ? SPIRIT[4] : SPIRIT[2]);
    }
    if (e.cold) for (let i = 0; i < 8; i++) { const x = e.x + (hash2(i, e.seed, 5) - 0.5) * 30, y = e.y - 6 + (hash2(i, e.seed, 6) - 0.5) * 24 + dt * 16; if (u > 0.7 && i % 2) continue; fxPx(q, Math.round(x), Math.round(y), SPIRIT[3]); fxPx(q, Math.round(x) + 1, Math.round(y), SPIRIT[1]); }
  };

  // ---------------------------------------------------------------- Rime Coffin
  // The arrow lifted to her lips and breathed on; a turn to fill her lungs again; the draw long and still, head level;
  // the loose; then she lowers the bow slowly and lets her breath go.
  P.rcBreathe = cp({ ff: 4, fb: -4, drop: 1, lean: 1, tip: 6, lEx: 5, lEy: -18, lHx: 8, lHy: -15, wa: 16, pull: 0, wk: 0, rEx: 2, rEy: -26, rHx: 6, rHy: -34, ha: 1, haA: -100, glow: 0 });
  P.rcBreathe2 = cp(Object.assign({}, P.rcBreathe, { lean: 2, tip: 10, rHx: 7, rHy: -33 }));
  P.rcDraw = cp(archAim(10, -22, 0, 0.5, { ff: 9, fb: -8, drop: 3, lean: -1, tip: -2 }));
  P.rcFull = cp(archAim(11, -22, 0, 1, { ff: 10, fb: -9, drop: 4, lean: -1, tip: -2 }));
  P.rcLoose = cp({ ff: 10, fb: -9, drop: 4, lean: -2, tip: -3, lEx: 9, lEy: -24, lHx: 15, lHy: -22, wa: 2, pull: 0, wk: 0, rEx: -9, rEy: -23, rHx: -14, rHy: -23, glow: 0.4 });
  P.rcLooseF = cp(Object.assign({}, P.rcLoose, { lHx: 14, lHy: -21, rEx: -8, rHx: -12, rHy: -21, glow: 0 }));
  P.rcHold = cp({ ff: 8, fb: -7, drop: 2, lean: 0, tip: 4, lEx: 7, lEy: -20, lHx: 12, lHy: -16, wa: 12, pull: 0, wk: 0, rEx: -6, rEy: -20, rHx: -5, rHy: -15, glow: 0 });

  const ICE = ['#0c1c2a', '#2a5574', '#5d9cc2', '#a6dcf2', '#e6fbff'];
  const RC_FLY = 0.09;
  function rcAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.rc = a.rc || {};
    // her breath on the head: a little cloud, frost running down the shaft in her hand
    if (due('rcBreath', a.t0 + 0.24)) { const v = V.of(a.actor); Fx.kind('rcBreath', { u: a.actor, dir, t0: a.t0 + 0.24, life: 0.7 }); Sfx.play('frost', a.t0 + 0.24 - t); }
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - RC_FLY)) {
      const v = V.of(a.actor), c = contactOf(V, a.target, dir);
      R.s1 = b0.over != null ? b0.over : goAt(b0, RC_FLY); R.dir = dir; R.from = V.bladeAt(v); R.to = b0.over != null ? { x: c.x, y: c.y + 16 } : c;
      Sfx.play('twang', R.s1 - t); Sfx.play('fbWhoosh', R.s1 + 0.01 - t);
      Fx.kind('rcFly', { a, seed: 3, t0: R.s1, life: 1.1 });
    }
  }
  function rcLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.rc;
    if (!R || !(g === 'clean' || g === 'good')) return;
    const A = V.artOf(a.target), c = contactOf(V, a.target, R.dir);
    Sfx.play('fbIce', 0); Sfx.play('ting', 0.3);
    Fx.kind('rcCoffin', { x: a.target.x, y: a.target.y, hx: c.x, hy: c.y, w: Math.max(16, (A.w || 40) * 0.5 + 4), h: (A.tall || 46) + 8, dir: R.dir, shut: g === 'clean', seed: 5, t0: t, life: g === 'clean' ? 1.5 : 1.0 });
    V.lights.push({ x: c.x, y: c.y, r: 40, col: KITS.archer.glow, a: 0.16, t0: t, life: 0.3 });
    V.punch = { t0: t, amp: 0.05, x: c.x, y: c.y };
    V.shake = { t0: t, amp: 2.4, dir: R.dir, len: 0.18 };
  }
  // her breath: a small pale cloud off her lips, curling forward, with a glitter of frost in it
  FX_KINDS.rcBreath = (q, e, u, dt) => {
    const v = View.of(e.u); if (!v) return;
    const x = v.x + e.dir * (8 + dt * 18), y = v.y - 40 - dt * 6;
    for (let i = 0; i < 4; i++) puff(q, x + e.dir * i * 3, y + Math.sin(dt * 6 + i) * 1.5, 2 + i, ICE[3], 0.5 * (1 - u) * (1 - i * 0.15));
    for (let i = 0; i < 5; i++) if (hash2(i, Math.floor(dt * 20), 3) < 0.5) fxPx(q, Math.round(x + e.dir * hash2(i, 1, 2) * 12), Math.round(y + (hash2(i, 2, 2) - 0.5) * 6), ICE[4]);
  };
  // the ice arrow: a glassy shaft with a long frost wake of crystals that hang in the air, glint and fall
  FX_KINDS.rcFly = (q, e, u, dt) => {
    const R = e.a.rc; if (!R) return;
    const ux = R.to.x - R.from.x, uy = R.to.y - R.from.y, L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L, k = Math.min(1, dt / RC_FLY);
    const x = lerp(R.from.x, R.to.x, k), y = lerp(R.from.y, R.to.y, k);
    // crystals left along the way: each appears as the arrow passes, hangs, then drops and fades
    for (let i = 0; i < 26; i++) {
      const s = (i + 0.5) / 26; if (s > k) break;
      const born = s * RC_FLY, age = dt - born, cx = lerp(R.from.x, R.to.x, s) + (hash2(i, e.seed, 1) - 0.5) * 4, cy = lerp(R.from.y, R.to.y, s) + (hash2(i, e.seed, 2) - 0.5) * 6 + Math.max(0, age - 0.25) * Math.max(0, age - 0.25) * 60;
      if (age > 0.9) continue;
      const glint = Math.floor(age * 12 + i) % 5 === 0;
      mfxQuarter(q, age < 0.6 ? 1 : (0.9 - age) / 0.3);
      fxPx(q, Math.round(cx), Math.round(cy), glint ? ICE[4] : ICE[3]);
      if (i % 3 === 0) { fxPx(q, Math.round(cx) + 1, Math.round(cy), ICE[2]); fxPx(q, Math.round(cx), Math.round(cy) - 1, ICE[2]); }
      q.globalAlpha = 1;
    }
    if (dt < RC_FLY) {
      for (let s2 = 0; s2 < 15; s2++) { const X = Math.round(x - nx * s2), Y = Math.round(y - ny * s2); fxPx(q, X, Y + 1, ICE[0]); fxPx(q, X, Y, s2 < 3 ? '#ffffff' : s2 < 12 ? ICE[3] : ICE[2]); }
      for (let s2 = 15; s2 < 40; s2++) if (hash2(s2, Math.floor(dt * 120), 4) > s2 / 50) fxPx(q, Math.round(x - nx * s2), Math.round(y - ny * s2), ICE[3]);
    }
  };
  // the coffin: frost lines branch out over it from the hit; pillars of ice grow up round it from the floor, middle
  // first, leaning in, with a glassy front over it; shut (a clean shot), a lid of ice closes over its head with a white
  // seam; then it cracks and flakes away (the Frozen status keeps its own look)
  FX_KINDS.rcCoffin = (q, e, u, dt) => {
    // the frost lines, in the first moments
    if (dt < 0.6) {
      mfxQuarter(q, dt < 0.4 ? 1 : (0.6 - dt) / 0.2);
      for (let b = 0; b < 7; b++) {
        let x = e.hx, y = e.hy, an = b / 7 * TAU + hash2(b, e.seed, 1);
        const L = Math.min(1, dt / 0.18) * (10 + hash2(b, e.seed, 2) * 14);
        for (let s = 0; s < L; s++) { x += Math.cos(an); y += Math.sin(an); if (s % 4 === 3) an += (hash2(s, b, 3) - 0.5) * 1.4; fxPx(q, Math.round(x), Math.round(y), s < 4 ? ICE[4] : ICE[3]); if (s === 6) { fxPx(q, Math.round(x + Math.cos(an + 1) * 2), Math.round(y + Math.sin(an + 1) * 2), ICE[3]); fxPx(q, Math.round(x + Math.cos(an - 1) * 2), Math.round(y + Math.sin(an - 1) * 2), ICE[3]); } }
      }
      q.globalAlpha = 1;
    }
    const grow = clamp((dt - 0.08) / 0.3, 0, 1), crack = clamp((u * e.life - (e.life - 0.45)) / 0.45, 0, 1);
    if (grow <= 0) return;
    const n = 7, w = e.w, H = e.h;
    // the glassy front: a thin wash between the pillars
    const fh = Math.round(H * grow * (1 - crack));
    if (fh > 2) { mfxQuarter(q, 0.3); q.fillStyle = ICE[3]; q.fillRect(Math.round(e.x - w), Math.round(e.y - fh), Math.round(w * 2), fh); q.globalAlpha = 1; }
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) / ((n - 1) / 2), stag = Math.abs(s) * 0.35, g = clamp((grow - stag) / (1 - stag), 0, 1);
      const x = e.x + s * w + (hash2(i, e.seed, 7) - 0.5) * 6, ph = H * (0.62 + 0.25 * (1 - Math.abs(s))) * (0.9 + hash2(i, e.seed, 4) * 0.15) * g, lean = -s * 5 * g;
      if (ph < 2) continue;
      // a pillar: a narrow crystal, facets pale on the light side, a dark edge, a bright point; dropping when it cracks
      const drop = crack * (20 + hash2(i, e.seed, 5) * 20), cx = x + s * crack * 10;
      for (let r = 0; r < ph; r++) {
        const k = r / ph, hw = Math.max(1, Math.round((2 + hash2(i, e.seed, 8) * 3) * (1 - k * k * 0.8))), X = Math.round(cx + lean * k), Y = Math.round(e.y - r + drop);
        if (crack > 0 && hash2(r, i, Math.floor(crack * 8)) < crack * 0.5) continue;
        mfxQuarter(q, 0.75);
        for (let j = -hw; j <= hw; j++) fxPx(q, X + j, Y, j === -hw || j === hw ? ICE[1] : j === -hw + 1 ? ICE[4] : (r + j * 3) % 11 === 0 ? ICE[4] : j < 1 ? ICE[3] : ICE[2]);
        q.globalAlpha = 1;
      }
      fxPx(q, Math.round(cx + lean), Math.round(e.y - ph + drop) - 1, '#ffffff');
    }
    // shut: the lid closes over its head, two sheets meeting with a white seam and a glint
    if (e.shut && grow >= 1 && crack < 1) {
      const lk = clamp((dt - 0.38) / 0.12, 0, 1), top = Math.round(e.y - H * 1.0);
      for (const sd of [-1, 1]) for (let r = 0; r < Math.round(w * lk); r++) { const X = Math.round(e.x + sd * (w - r)), Y = top + Math.round(r * 0.35); if (crack > 0 && hash2(r, sd + 4, Math.floor(crack * 8)) < crack) continue; fxPx(q, X, Y, ICE[4]); fxPx(q, X, Y + 1, ICE[2]); fxPx(q, X, Y + 2, ICE[1]); }
      if (lk >= 1 && dt < 0.7) { const gl = 4 - Math.round((dt - 0.5) * 16); for (let s = 0; s <= gl; s++) { fxPx(q, Math.round(e.x) + s, top + Math.round(w * 0.35), '#ffffff'); fxPx(q, Math.round(e.x) - s, top + Math.round(w * 0.35), '#ffffff'); fxPx(q, Math.round(e.x), top + Math.round(w * 0.35) - s, '#ffffff'); } }
    }
    // breath of cold rolling off its foot
    puff(q, e.x - w - 4 - dt * 10, e.y - 2, Math.round(3 + dt * 4), ICE[3], 0.35 * (1 - u));
    puff(q, e.x + w + 4 + dt * 10, e.y - 2, Math.round(3 + dt * 4), ICE[3], 0.35 * (1 - u));
  };

  // ---------------------------------------------------------------- Snare Line
  // The line whirled over her head, the hand circling (two poses, back and forth); set on the arrow and drawn; the loose;
  // then she grabs the line, sets her back heel and drags it down with her whole body, twice.
  P.snWhirl = cp({ ff: 6, fb: -6, drop: 2, lean: -2, tip: -4, lEx: 6, lEy: -19, lHx: 10, lHy: -16, wa: 18, pull: 0, wk: 0, rEx: -2, rEy: -32, rHx: 5, rHy: -40, glow: 0 });
  P.snWhirl2 = cp(Object.assign({}, P.snWhirl, { lean: -3, rEx: -6, rEy: -31, rHx: -8, rHy: -39 }));
  P.snDraw = cp(archAim(10, -23, -6, 0.5, { ff: 9, fb: -8, drop: 3, lean: -1, tip: -3 }));
  P.snFull = cp(archAim(11, -23, -6, 1, { ff: 10, fb: -9, drop: 4, lean: -2, tip: -5 }));
  P.snLoose = cp({ ff: 10, fb: -9, drop: 4, lean: -2, tip: -5, lEx: 9, lEy: -25, lHx: 15, lHy: -24, wa: -4, pull: 0, wk: 0, rEx: -8, rEy: -24, rHx: -12, rHy: -26, glow: 0.4 });
  P.snLooseF = cp(Object.assign({}, P.snLoose, { rEx: -2, rEy: -22, rHx: 5, rHy: -21, glow: 0 }));
  //   the line in her fist, the bow let fall to her side; the heel set back
  P.snSet = cp({ ff: 11, fb: -12, drop: 6, lean: -4, tip: -4, lEx: 4, lEy: -17, lHx: 5, lHy: -12, wa: 16, pull: 0, wk: 0, rEx: 1, rEy: -20, rHx: 7, rHy: -20, glow: 0 });
  //   the drag: down and back, all her weight behind it, then again
  P.snDrag = cp({ ff: 12, ffy: 2, fb: -14, drop: 9, lean: -10, tip: -8, lEx: 3, lEy: -16, lHx: 3, lHy: -11, wa: 18, pull: 0, wk: 0, rEx: -8, rEy: -14, rHx: -13, rHy: -9, glow: 0 });
  P.snDrag2 = cp(Object.assign({}, P.snDrag, { ffy: 0, drop: 8, lean: -7, tip: -5, rEx: -6, rEy: -15, rHx: -10, rHy: -12 }));

  const SN_FLY = 0.11;
  function snAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.sn = a.sn || {};
    if (due('snWhoosh', a.t0 + 0.2)) { Sfx.play('windA', a.t0 + 0.2 - t); Fx.kind('snWhirl', { u: a.actor, dir, t0: a.t0 + 0.12, life: 0.62 }); }
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - SN_FLY)) {
      const v = V.of(a.actor), c = contactOf(V, a.target, dir);
      R.s1 = b0.over != null ? b0.over : goAt(b0, SN_FLY); R.dir = dir; R.from = V.bladeAt(v); R.to = c; R.wide = b0.over != null;
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.01 - t);
      Fx.kind('snLine', { a, t0: R.s1, life: 1.4 });
    }
    // the drags: the line snaps taut, and (if it wrapped) the enemy is jerked toward her and down
    for (const [k, at] of [['snD1', b0.L + 0.46], ['snD2', b0.L + 0.66]]) if (R.s1 && R.hit && due(k, at)) {
      Sfx.play('rvSnap', at - t); V.shake = { t0: at, amp: k === 'snD1' ? 3 : 2, dir: -dir, len: 0.16 };
      if (k === 'snD1') { const A = V.artOf(a.target); Fx.kind('snSlam', { x: a.target.x, y: a.target.y, w: Math.max(16, (A.w || 40) * 0.5), seed: 4, t0: at + 0.06, life: 0.7 }); Sfx.play('thud', at + 0.06 - t); }
    }
  }
  function snLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.sn;
    if (!R || !(g === 'clean' || g === 'good')) return;
    R.hit = t;
    const A = V.artOf(a.target);
    // one pulled down off its perch: it hangs in the coils at the height it was hit until the drag brings it down
    if (KITS[a.target.kind].aloft && a.target.grounded > 0) { R.H = clamp(a.target.y - 30 - R.to.y, 0, 140); pfHook(); }
    Sfx.play('csLock', 0);
    Fx.kind('snWrap', { u: a.target, w: Math.max(14, (A.w || 40) * 0.45), h: (A.tall || 46), dir: R.dir, t0: t, life: 1.1 });
    V.shake = { t0: t, amp: 1.8, dir: R.dir, len: 0.12 };
  }
  // how high one pulled off its perch still hangs: up until the first drag, then down in a blink
  const snUp = (R, t, L) => { if (!R || !R.H) return 0; const q = t - (L + 0.46); return q < 0 ? R.H : q < 0.12 ? R.H * (1 - (q / 0.12) * (q / 0.12)) : 0; };
  // where the line is pulled toward her: the target's offset this frame (a jerk on each drag)
  const snJerk = (R, t, L) => { if (!R || !R.hit) return 0; let o = 0; for (const at of [L + 0.46, L + 0.66]) { const q = t - at; if (q > 0 && q < 0.3) o += Math.sin(Math.min(1, q / 0.08) * Math.PI / 2) * (1 - Math.max(0, q - 0.12) / 0.18) * 5; } return o; };
  // the whirl over her head: a hissing circle of line with the two weights at its end
  FX_KINDS.snWhirl = (q, e, u, dt) => {
    const v = View.of(e.u); if (!v || !v.p) return;
    const h = handAt(v), an = dt * 22, r = 11;
    for (let i = 0; i < 14; i++) { const a2 = an - i * 0.16, x = h.x + Math.cos(a2) * r, y = h.y - 3 + Math.sin(a2) * r * 0.35; fxPx(q, Math.round(x), Math.round(y), i < 3 ? HEMP[3] : HEMP[2]); }
    const wx = h.x + Math.cos(an) * r, wy = h.y - 3 + Math.sin(an) * r * 0.35;
    for (const o of [-1, 1]) { fxPx(q, Math.round(wx + o), Math.round(wy), ROCK[3]); fxPx(q, Math.round(wx + o), Math.round(wy + 1), ROCK[1]); }
  };
  // the line: out with the arrow, the weights swinging behind it; once it wraps, from her fist to the coils, going
  // slack between drags and snapping taut on each one
  FX_KINDS.snLine = (q, e, u, dt, t) => {
    const a = e.a, R = a.sn, V = View, v = V.of(a.actor); if (!R || !v || !v.p) return;
    const h = handAt(v), b0 = a.blows[0], jerk = snJerk(R, t, b0.L);
    let end;
    if (dt < SN_FLY) {
      const k = dt / SN_FLY, x = lerp(R.from.x, R.to.x, k), y = lerp(R.from.y, R.to.y, k), ux = R.to.x - R.from.x, uy = R.to.y - R.from.y, L = Math.hypot(ux, uy) || 1;
      shaftPx(q, x, y, ux / L, uy / L);
      end = { x: x - ux / L * 14, y: y - uy / L * 14 };
      // the weights, swinging behind it
      const sw = dt * 60;
      for (const o of [0, Math.PI]) { const wx = end.x + Math.cos(sw + o) * 4, wy = end.y + Math.sin(sw + o) * 4; fxPx(q, Math.round(wx), Math.round(wy), ROCK[3]); fxPx(q, Math.round(wx) + 1, Math.round(wy), ROCK[1]); }
    } else if (R.hit) end = { x: R.to.x - R.dir * jerk, y: R.to.y + 2 + (R.H ? R.H - snUp(R, t, b0.L) : 0) };
    else { if (dt > SN_FLY + 0.3) return; end = { x: R.to.x + R.dir * 30, y: a.target.y }; }
    // the line itself: slack (a sag), taut on a drag (straight, and a pale glint running along)
    const D = Math.hypot(end.x - h.x, end.y - h.y) || 1, N = Math.ceil(D);
    const taut = R.hit ? Math.max(...[b0.L + 0.46, b0.L + 0.66].map(at => { const q2 = t - at; return q2 > -0.04 && q2 < 0.16 ? 1 : 0; })) : dt < SN_FLY ? 0.6 : 0;
    for (let i = 0; i <= N; i++) {
      const s = i / N, x = lerp(h.x, end.x, s), y = lerp(h.y, end.y, s) + (1 - taut) * 10 * Math.sin(Math.PI * s);
      fxPx(q, Math.round(x), Math.round(y) + 1, HEMP[0]);
      fxPx(q, Math.round(x), Math.round(y), taut && (i + Math.floor(t * 50)) % 9 < 2 ? HEMP[3] : i % 5 ? HEMP[2] : HEMP[1]);
    }
  };
  // the coils: the weights swing round it twice, laying loops round its body that tighten, then the line falls away
  FX_KINDS.snWrap = (q, e, u, dt, t) => {
    const v = View.of(e.u); if (!v) return;
    const R = View.F && View.F.act && View.F.act.sn, L = View.F && View.F.act && View.F.act.blows[0].L, jerk = snJerk(R, t, L || 0);
    const cx = v.x - e.dir * jerk, base = v.y + (v.lift || 0), top = base - e.h * 0.75;
    const wrap = Math.min(1, dt / 0.25), fall = clamp((dt - 0.85) / 0.25, 0, 1);
    // loops: ellipses round it at a few heights, drawn front half bright, back half dark, appearing as it wraps
    for (let l = 0; l < 4; l++) {
      if (wrap < l / 4) break;
      const y = lerp(base - e.h * 0.25, top, l / 3) + fall * 10, rx = e.w * (1 - Math.abs(l - 1.5) * 0.08) * (1 - wrap * 0.1), ry = 3;
      for (let i = 0; i < 28; i++) { const an = i / 28 * TAU, front = Math.sin(an) > 0; if (fall && hash2(i, l, Math.floor(fall * 8)) < fall) continue; fxPx(q, Math.round(cx + Math.cos(an) * rx), Math.round(y + Math.sin(an) * ry), front ? (i % 4 ? HEMP[2] : HEMP[3]) : HEMP[0]); }
    }
    // the weights, still swinging round as it wraps
    if (wrap < 1) { const an = dt * 40; for (const o of [0, Math.PI]) { const x = cx + Math.cos(an + o) * e.w, y = lerp(base - e.h * 0.25, top, wrap) + Math.sin(an + o) * 3; fxPx(q, Math.round(x), Math.round(y), ROCK[3]); fxPx(q, Math.round(x) + 1, Math.round(y), ROCK[1]); } }
  };
  // dragged down: a slap of dust and a scuff where it hits the floor
  FX_KINDS.snSlam = (q, e, u, dt) => {
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) puff(q, e.x + sd * (e.w * 0.6 + dt * (40 + j * 14)), e.y - 2 - j * 2, Math.round(3 + j + dt * 6), j % 2 ? ROCK[3] : ROCK[4], 0.55 * (1 - u));
    for (let s = -e.w; s < e.w; s++) if (hash2(s, e.seed, 1) < 0.6) fxPx(q, Math.round(e.x + s), e.y + 1, ROCK[0]);
    for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + (hash2(i, e.seed, 2) - 0.5) * 2.6, sp = 50 + hash2(i, e.seed, 3) * 60, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt + 260 * dt * dt; if (y > e.y + 1) continue; fxPx(q, Math.round(x), Math.round(y), ROCK[3]); }
  };

  // ---------------------------------------------------------------- Knell
  // She taps the arrowhead on the bow (two taps), holds it up by her ear to listen; the draw, humming; the loose; then
  // she puts a finger to her lips as it all goes quiet.
  P.knTap = cp({ ff: 4, fb: -4, drop: 1, lean: 0, tip: 4, lEx: 6, lEy: -22, lHx: 10, lHy: -24, wa: -20, pull: 0, wk: 0, rEx: 2, rEy: -24, rHx: 8, rHy: -26, ha: 1, haA: -10, glow: 0 });
  P.knTap2 = cp(Object.assign({}, P.knTap, { rEx: 3, rEy: -25, rHx: 10, rHy: -25 }));
  P.knListen = cp({ ff: 4, fb: -4, drop: 1, lean: -1, tip: 12, lEx: 5, lEy: -19, lHx: 8, lHy: -16, wa: 16, pull: 0, wk: 0, rEx: -2, rEy: -30, rHx: 0, rHy: -37, ha: 1, haA: -90, glow: 0 });
  P.knDraw = cp(archAim(10, -24, -4, 0.5, { ff: 8, fb: -7, drop: 2, lean: 0, tip: 2 }));
  P.knFull = cp(archAim(11, -24, -4, 1, { ff: 9, fb: -8, drop: 3, lean: 0, tip: 4 }));
  P.knLoose = cp({ ff: 9, fb: -8, drop: 3, lean: -2, tip: 0, lEx: 9, lEy: -25, lHx: 15, lHy: -25, wa: -2, pull: 0, wk: 0, rEx: -8, rEy: -24, rHx: -12, rHy: -27, glow: 0.4 });
  P.knLooseF = cp(Object.assign({}, P.knLoose, { rEx: -6, rHx: -9, rHy: -25, glow: 0 }));
  //   hush: the bow lowered, a finger to her lips
  P.knHush = cp({ ff: 6, fb: -5, drop: 1, lean: 0, tip: 4, lEx: 6, lEy: -19, lHx: 10, lHy: -15, wa: 20, pull: 0, wk: 0, rEx: 3, rEy: -27, rHx: 4, rHy: -37, glow: 0 });

  const BRASS = ['#2a1a08', '#6a4a18', '#b08a3a', '#e8cc78', '#fff4c8'];
  const KN_FLY = 0.1;
  function knAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.kn = a.kn || {};
    for (const [k, at] of [['knT1', a.t0 + 0.22], ['knT2', a.t0 + 0.36]]) if (due(k, at)) { Sfx.play('ting', at - t); Fx.kind('knTing', { u: a.actor, t0: at, life: 0.35 }); }
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - KN_FLY)) {
      const v = V.of(a.actor), c = contactOf(V, a.target, dir);
      R.s1 = b0.over != null ? b0.over : goAt(b0, KN_FLY); R.dir = dir; R.from = V.bladeAt(v); R.to = b0.over != null ? { x: c.x, y: c.y - 20 } : c;
      Sfx.play('twang', R.s1 - t); Sfx.play('bwChime', R.s1 + 0.01 - t);
      Fx.kind('knFly', { a, t0: R.s1, life: KN_FLY + 0.02 });
    }
  }
  function knLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.kn;
    if (!R || !(g === 'clean' || g === 'good')) return;
    const all = [a.target, ...(e.splash || []).map(s => s.unit)].filter(Boolean), c = contactOf(V, a.target, R.dir);
    Sfx.play('bellHit', 0); Sfx.play('bell', 0.12);
    Fx.kind('knStrike', { x: c.x, y: c.y, big: g === 'clean', t0: t, life: 0.6 });
    all.forEach((u, i) => {
      const A = V.artOf(u), at = t + (u === a.target ? 0 : 0.08 + i * 0.05);
      Fx.kind('knHum', { u, h: (A.tall || 46), w: Math.max(12, (A.w || 40) * 0.5), hush: g === 'clean', from: u === a.target ? null : c, t0: at, life: 1.1 });
    });
    V.shake = { t0: t, amp: 2, dir: R.dir, len: 0.4 };
    V.punch = { t0: t, amp: 0.05, x: c.x, y: c.y };
  }
  // a tap on the bow: a tiny bright ting at the head, two short lines either side
  FX_KINDS.knTing = (q, e, u) => {
    const v = View.of(e.u); if (!v || !v.p) return;
    const h = handAt(v), L = Math.round(4 * (1 - u));
    for (let s = 1; s <= L; s++) { fxPx(q, h.x + s + 2, h.y - s, BRASS[4]); fxPx(q, h.x - s - 2, h.y - s, BRASS[4]); }
    fxPx(q, h.x, h.y - 1, '#ffffff');
  };
  // the singing arrow: a brass head, and the sound around it as standing waves along the line it flies (two wavering
  // strands crossing over the shaft, beating)
  FX_KINDS.knFly = (q, e, u, dt) => {
    const R = e.a.kn; if (!R || dt > KN_FLY) return;
    const k = dt / KN_FLY, x = lerp(R.from.x, R.to.x, k), y = lerp(R.from.y, R.to.y, k), ux = R.to.x - R.from.x, uy = R.to.y - R.from.y, L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L;
    shaftPx(q, x, y, nx, ny, 14, BRASS[4]);
    for (let s = 0; s < 46; s++) { const w = Math.sin(s * 0.5 - dt * 90) * 4 * (1 - s / 50), X = x - nx * s, Y = y - ny * s; fxPx(q, Math.round(X - ny * w), Math.round(Y + nx * w), s % 2 ? BRASS[3] : BRASS[2]); fxPx(q, Math.round(X + ny * w), Math.round(Y - nx * w), BRASS[2]); }
  };
  // the strike: a bell-shaped flare of brass light opening forward off it (its mouth wide), and a white heart
  FX_KINDS.knStrike = (q, e, u, dt) => {
    if (u > 0.7) return;
    const r = (e.big ? 18 : 13) * Math.min(1, dt / 0.06) * (1 + u * 0.6);
    for (let i = -10; i <= 10; i++) { const s = i / 10, y = e.y + s * r, x = e.x + Math.abs(s) * Math.abs(s) * r * 0.7; fxPx(q, Math.round(x), Math.round(y), Math.abs(i) < 3 ? '#ffffff' : BRASS[3]); fxPx(q, Math.round(x) - 1, Math.round(y), BRASS[2]); }
    if (dt < 0.08) for (let s = 0; s < 5; s++) { fxPx(q, e.x + s, e.y, '#ffffff'); fxPx(q, e.x, e.y + s, '#ffffff'); fxPx(q, e.x, e.y - s, '#ffffff'); }
  };
  // the ring through each enemy: from the first one, a wavering line of sound leaps to it; on it, its outline hums
  // (bands of brass shuddering up and down it); with a clean shot the bands stop dead and a mute bar crosses it
  FX_KINDS.knHum = (q, e, u, dt, t) => {
    const v = View.of(e.u); if (!v) return;
    const cx = v.x, base = v.y + (v.lift || 0), top = base - e.h;
    // the leap: a short wavering strand from the first one's strike
    if (e.from && dt < 0.12) { const k = dt / 0.12, N = 30; for (let i = 0; i <= N * k; i++) { const s = i / N, x = lerp(e.from.x, cx, s), y = lerp(e.from.y, base - e.h * 0.5, s) + Math.sin(s * 18 + t * 80) * 3; fxPx(q, Math.round(x), Math.round(y), BRASS[3]); } }
    const stop = e.hush ? clamp((dt - 0.6) / 0.06, 0, 1) : 0, fade = clamp((u - 0.7) / 0.3, 0, 1);
    if (fade >= 1) return;
    mfxQuarter(q, 1 - fade);
    // the bands: three, at the edges and the middle, shuddering
    for (const sd of [-1, 0, 1]) {
      const X0 = cx + sd * (e.w + 4);
      if (stop >= 1 && dt > 0.75) continue;          // (hushed: the bands go out)
      for (let y = Math.round(top); y < base; y += 1) { const w = stop ? 0 : Math.sin(y * 0.6 + t * 70 + sd) * (2 + (sd === 0 ? 0 : 1)) * (1 - dt / e.life); if (sd === 0 && Math.abs(y - (top + base) / 2) > e.h * 0.3) continue; if ((y + Math.floor(t * 30)) % 3 === 0) continue; fxPx(q, Math.round(X0 + w), y, sd === 0 ? BRASS[2] : BRASS[3]); }
    }
    // hushed: a bar across it, and two small marks of silence over its head
    if (stop > 0 && dt < 0.95) {
      for (let s = -Math.round(e.w * 0.6); s <= Math.round(e.w * 0.6); s++) { fxPx(q, Math.round(cx + s), Math.round(base - e.h * 0.55), BRASS[4]); fxPx(q, Math.round(cx + s), Math.round(base - e.h * 0.55) + 1, BRASS[1]); }
      for (let s = 0; s < 4; s++) { fxPx(q, Math.round(cx - 3 + s), Math.round(top - 6 + s), BRASS[4]); fxPx(q, Math.round(cx + 3 - s), Math.round(top - 6 + s), BRASS[4]); }
    }
    q.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- Kept Light
  // The bow hung on her arm, the arrowhead cupped in both hands close to her face; head bowed into them to blow on it;
  // drawn high; the loose; then she watches it, a hand up.
  P.klCup = cp({ ff: 4, fb: -4, drop: 1, lean: 1, tip: 8, lEx: 4, lEy: -21, lHx: 4, lHy: -27, wa: 20, pull: 0, wk: 0, rEx: 0, rEy: -22, rHx: 5, rHy: -28, ha: 1, haA: -60, glow: 0 });
  P.klBlow = cp(Object.assign({}, P.klCup, { tip: 16, lean: 3, lHy: -28, rHy: -29 }));
  P.klDraw = cp(archAim(8, -27, -40, 0.5, { ff: 6, fb: -6, drop: 1, lean: -2, tip: -8 }));
  P.klFull = cp(archAim(8, -28, -42, 1, { ff: 6, fb: -6, drop: 2, lean: -3, tip: -11 }));
  P.klLoose = cp({ ff: 6, fb: -6, drop: 2, lean: -3, tip: -10, lEx: 7, lEy: -29, lHx: 11, lHy: -33, wa: -38, pull: 0, wk: 0, rEx: -7, rEy: -22, rHx: -10, rHy: -20, glow: 0.4 });
  P.klLooseF = cp(Object.assign({}, P.klLoose, { wa: -28, lean: -2, tip: -7, glow: 0 }));
  P.klWatch = cp({ ff: 5, fb: -5, drop: 1, lean: -1, tip: -6, lEx: 5, lEy: -19, lHx: 8, lHy: -15, wa: 18, pull: 0, wk: 0, rEx: 2, rEy: -28, rHx: 5, rHy: -38, glow: 0 });

  const PAPER = ['#2a1408', '#8a4a1c', '#d88a3a', '#f8c870', '#fff4d0'];
  const KL_FLY = 0.24;
  function klAct(V, a, t, due, dir) {
    const [b0] = a.blows, R = a.kl = a.kl || {};
    if (due('klSpark', a.t0 + 0.44)) { Sfx.play('ignite', a.t0 + 0.44 - t); Fx.kind('klSpark', { u: a.actor, t0: a.t0 + 0.44, life: 0.7 }); }
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - KL_FLY)) {
      const v = V.of(a.actor), A = V.artOf(a.target);
      R.s1 = b0.over != null ? b0.over : goAt(b0, KL_FLY); R.from = V.bladeAt(v);
      R.top = { x: a.target.x, y: a.target.y - (A.tall || 46) - 52 };
      Sfx.play('twang', R.s1 - t);
      Fx.kind('klArc', { a, t0: R.s1, life: KL_FLY + 0.05 });
    }
  }
  function klLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.kl;
    if (!R) return;
    if (!(g === 'clean' || g === 'good')) { Fx.kind('klFizzle', { x: R.top.x, y: R.top.y, t0: t, life: 0.5 }); return; }
    Sfx.play('mend', 0); Sfx.play('bwChime', 0.1);
    Fx.kind('klLantern', { u: a.target, top: R.top, t0: t, life: 600 });
    V.lights.push({ x: R.top.x, y: R.top.y, r: 40, col: [255, 200, 120], a: 0.3, t0: t, life: 0.3 });
  }
  // her spark: blown into the cupped head, a few embers jumping off her hands
  FX_KINDS.klSpark = (q, e, u, dt) => {
    const v = View.of(e.u); if (!v || !v.p) return;
    const h = handAt(v), r = Math.round(3 * (1 - u));
    for (let i = -r; i <= r; i++) { fxPx(q, h.x + i, h.y - 1, i ? PAPER[3] : '#ffffff'); fxPx(q, h.x, h.y - 1 + i, i ? PAPER[3] : '#ffffff'); }
    for (let i = 0; i < 6; i++) { const x = h.x + (hash2(i, 3, 1) - 0.5) * 10 * dt * 4, y = h.y - 2 - dt * (20 + hash2(i, 3, 2) * 30); if (hash2(i, Math.floor(dt * 20), 4) < u) continue; fxPx(q, Math.round(x), Math.round(y), PAPER[3]); }
  };
  // up in a high arc, a warm spark at its head and a thin trail of embers
  FX_KINDS.klArc = (q, e, u, dt) => {
    const R = e.a.kl; if (!R || dt > KL_FLY) return;
    const at = k => ({ x: lerp(R.from.x, R.top.x, k), y: lerp(R.from.y, R.top.y, k) - Math.sin(Math.PI * k) * 40 });
    const k = dt / KL_FLY, p = at(k), p0 = at(Math.max(0, k - 0.04)), L = Math.hypot(p.x - p0.x, p.y - p0.y) || 1;
    shaftPx(q, p.x, p.y, (p.x - p0.x) / L, (p.y - p0.y) / L, 14, PAPER[4]);
    for (let i = 1; i < 14; i++) { const s = at(Math.max(0, k - i * 0.025)); if (hash2(i, Math.floor(dt * 50), 2) < i / 16) continue; fxPx(q, Math.round(s.x), Math.round(s.y), i < 5 ? PAPER[3] : PAPER[2]); }
  };
  // a miss: the spark goes out at the top in a puff
  FX_KINDS.klFizzle = (q, e, u, dt) => { puff(q, e.x, e.y - dt * 10, Math.round(2 + dt * 8), '#8a8494', 0.4 * (1 - u)); };
  // The lantern: it opens out of the arrow at the top (the paper unfolding top to bottom, the light coming on inside),
  // drifts down swaying to hang over their head, and stays, its flame breathing, as long as they keep the Revive. When
  // it is used (or the fight ends) it burns up from the bottom into rising embers.
  const lanternPx = (q, x, y, open, glow, burn) => {
    const H = Math.round(13 * open), W = 5;
    // the hanging cord and the cap
    for (let i = 0; i < 6; i++) fxPx(q, x, y - 9 - i, PAPER[0]);
    for (let j = -2; j <= 2; j++) fxPx(q, x + j, y - 8, PAPER[1]);
    for (let r = 0; r < H; r++) {
      if (burn && r > H * (1 - burn)) continue;
      const w = Math.round(W * Math.sin(Math.PI * (r + 0.5) / Math.max(1, H)) + 1), Y = y - 7 + r;
      for (let j = -w; j <= w; j++) fxPx(q, x + j, Y, j === -w || j === w ? PAPER[1] : r % 3 === 0 ? PAPER[2] : (Math.abs(j) < 2 && glow > 0.5 ? PAPER[4] : PAPER[3]));
    }
    if (H > 6 && !burn) { fxPx(q, x, y - 1, '#ffffff'); if (glow > 0.7) fxPx(q, x, y - 2, PAPER[4]); }
    for (let j = -2; j <= 2; j++) fxPx(q, x + j, y - 7 + H, PAPER[1]);
  };
  FX_KINDS.klLantern = (q, e, u, dt, t) => {
    const w = e.u, F = View.F;
    if (!F || !F.units.includes(w)) return;
    const v = View.of(w); if (!v) return;
    const has = w.fx && w.fx.revive;
    if (!has) { if (e.off == null) e.off = t; } else e.off = null;
    const A = View.artOf(w), hang = { x: v.x, y: v.y + (v.lift || 0) - (A.tall || 46) + 2 };
    const drop = smooth(clamp((dt - 0.25) / 0.6, 0, 1)), open = clamp(dt / 0.22, 0, 1);
    const sway = Math.sin(t * 2.1) * 2 * drop + Math.sin(dt * 9) * 4 * (1 - drop);
    const x = Math.round(lerp(e.top.x, hang.x, drop) + sway), y = Math.round(lerp(e.top.y, hang.y, drop) + Math.sin(t * 1.6) * 1.5 * drop);
    if (e.off != null) {
      // burning up: the paper goes from the bottom, embers rising
      const b = (t - e.off) / 0.6; if (b >= 1) return;
      lanternPx(q, x, y, 1, 1, b);
      for (let i = 0; i < 10; i++) { const ex = x + (hash2(i, 9, 1) - 0.5) * 12, ey = y + 2 - b * (20 + hash2(i, 9, 2) * 24); if (hash2(i, 9, 3) < b) continue; fxPx(q, Math.round(ex), Math.round(ey), i % 2 ? PAPER[3] : PAPER[4]); }
      return;
    }
    const glow = 0.7 + 0.3 * Math.sin(t * 5 + Math.sin(t * 13));
    // its light on them: a warm pool, in quarters
    puff(q, x, y + 2, 7, PAPER[3], 0.18 * open);
    lanternPx(q, x, y, open, glow, 0);
  };

  // ---------------------------------------------------------------- Still Second
  // Ready, a breath; drawn with her eyes half shut; the loose; then three quick nocks and looses in the stopped second (a
  // hand to the quiver, a short draw, the loose); a hand raised by her ear, and the snap, flung out; the bow let down.
  P.ssReady = cp({ ff: 5, fb: -5, drop: 1, lean: 0, tip: 6, lEx: 6, lEy: -20, lHx: 9, lHy: -17, wa: 14, pull: 0, wk: 0, rEx: -6, rEy: -27, rHx: -6, rHy: -33, ha: 1, haA: 70, glow: 0 });
  P.ssDraw = cp(archAim(10, -23, -2, 0.5, { ff: 8, fb: -7, drop: 2, lean: 0, tip: 6 }));
  P.ssFull = cp(archAim(11, -23, -2, 1, { ff: 9, fb: -8, drop: 3, lean: -1, tip: 8 }));
  P.ssLoose = cp({ ff: 9, fb: -8, drop: 3, lean: -2, tip: 2, lEx: 9, lEy: -24, lHx: 15, lHy: -24, wa: -1, pull: 0, wk: 0, rEx: -8, rEy: -23, rHx: -12, rHy: -25, glow: 0.3 });
  P.ssLooseF = cp(Object.assign({}, P.ssLoose, { glow: 0 }));
  P.ssNock = cp({ ff: 9, fb: -8, drop: 3, lean: -1, tip: 2, lEx: 9, lEy: -24, lHx: 15, lHy: -24, wa: -1, pull: 0, wk: 0, rEx: -7, rEy: -29, rHx: -6, rHy: -35, ha: 1, haA: 60, glow: 0 });
  P.ssQuick = cp(archAim(11, -24, -1, 0.85, { ff: 9, fb: -8, drop: 3, lean: -1, tip: 2 }));
  P.ssQuickL = cp(Object.assign({}, P.ssLoose, { lean: -1, rHx: -11, rHy: -24 }));
  P.ssSnap0 = cp({ ff: 7, fb: -6, drop: 2, lean: 0, tip: -2, lEx: 6, lEy: -20, lHx: 10, lHy: -16, wa: 16, pull: 0, wk: 0, rEx: 1, rEy: -30, rHx: 5, rHy: -37, glow: 0 });
  P.ssSnap = cp({ ff: 7, fb: -6, drop: 2, lean: -1, tip: -4, lEx: 6, lEy: -20, lHx: 10, lHy: -16, wa: 16, pull: 0, wk: 0, rEx: -6, rEy: -30, rHx: -12, rHy: -36, glow: 0 });
  P.ssDone = cp({ ff: 5, fb: -5, drop: 1, lean: 0, tip: 3, lEx: 5, lEy: -18, lHx: 8, lHy: -14, wa: 18, pull: 0, wk: 0, rEx: -6, rEy: -19, rHx: -3, rHy: -14, glow: 0 });

  const STILL = ['#202024', '#5a5a64', '#a4a4b0', '#e8e8f0'];
  // where each arrow hangs (the share of the way to the target, and a little up or down), and when each is loosed
  const SS_HANG = [{ k: 0.6, dy: 0 }, { k: 0.5, dy: -9 }, { k: 0.66, dy: 8 }, { k: 0.43, dy: 3 }];
  const SS_GO = [0, 0.33, 0.55, 0.77], SS_FLY = 0.05;
  const ssWin = a => { const R = a.ss; if (!R || !R.s1) return null; return { S0: R.s1 + 0.03, S1: a.blows[0].L + 1.04 }; };
  function ssAct(V, a, t, due, dir) {
    ssHook();
    const [b0] = a.blows, R = a.ss = a.ss || {};
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - 0.01)) {
      const v = V.of(a.actor);
      R.s1 = b0.over != null ? b0.over : goAt(b0, 0.01); R.dir = dir; R.to = contactOf(V, a.target, dir);
      R.weak = b0.over != null;
      R.from = [V.bladeAt(v)];
      Sfx.play('twang', R.s1 - t); Sfx.play('saStop', R.s1 + 0.03 - t);
      Fx.kind('ssArrows', { a, t0: R.s1, life: 3 });
      Fx.kind('ssStop', { x: R.from[0].x, y: R.from[0].y, t0: R.s1 + 0.03, life: 0.45 });
    }
    if (!R.s1) return;
    // the three in the stopped second, each from wherever her bow is as she looses it
    for (let i = 1; i < 4; i++) if (due('ssGo' + i, b0.L + SS_GO[i])) { const v = V.of(a.actor); R.from[i] = V.bladeAt(v); Sfx.play('twang', b0.L + SS_GO[i] - t); Sfx.play('saTick', b0.L + SS_GO[i] + 0.04 - t); }
    const W = ssWin(a);
    if (due('ssSnap', W.S1 - 0.02)) { Sfx.play('ffSnap', W.S1 - 0.02 - t); Sfx.play('whoosh', W.S1 - t); const v = V.of(a.actor); Fx.kind('ssClick', { u: a.actor, t0: W.S1 - 0.02, life: 0.3 }); }
  }
  function ssLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, d = e.blow.def, R = a.ss;
    if (!R || !(g === 'clean' || g === 'good')) return;
    const c = R.to, n = d.ss - 2;
    Fx.kind('ssPin', { x: c.x, y: c.y + SS_HANG[n].dy * 0.4, dir: R.dir, last: n === 3, big: g === 'clean', seed: n, t0: t, life: n === 3 ? 0.7 : 0.3 });
    if (n === 3) { V.punch = { t0: t, amp: g === 'clean' ? 0.09 : 0.06, x: c.x, y: c.y }; V.shake = { t0: t, amp: 4, dir: R.dir, len: 0.3 }; V.lights.push({ x: c.x, y: c.y, r: 36, col: KITS.archer.glow, a: 0.22, t0: t, life: 0.2 }); }
  }
  // the four arrows: out to where each hangs (a short burst before it stops dead), hanging there trembling, grey; when
  // time comes back, each goes on into the target at its own moment, with its colour back
  FX_KINDS.ssArrows = (q, e, u, dt, t) => {
    const a = e.a, R = a.ss, W = ssWin(a); if (!R || !W) return;
    const b0 = a.blows[0], n = R.weak ? 1 : 4;
    for (let i = 0; i < n; i++) {
      const go = i ? b0.L + SS_GO[i] : R.s1, from = R.from[i]; if (!from || t < go) continue;
      const land = a.blows[1 + i].L;
      if (t > land) continue;
      const H = SS_HANG[i], hx = lerp(from.x, R.to.x, H.k), hy = lerp(from.y, R.to.y, H.k) + H.dy;
      let x, y, ux, uy, moving;
      if (t < W.S1) { const k = clamp((t - go) / 0.06, 0, 1), kk = 1 - (1 - k) * (1 - k); x = lerp(from.x, hx, kk); y = lerp(from.y, hy, kk); ux = hx - from.x; uy = hy - from.y; moving = k < 1; }
      else { const k = clamp((t - W.S1) / (land - W.S1), 0, 1); x = lerp(hx, R.to.x, k * k); y = lerp(hy, R.to.y + H.dy * 0.4, k * k); ux = R.to.x - hx; uy = R.to.y + H.dy * 0.4 - hy; moving = true; }
      const L = Math.hypot(ux, uy) || 1, nx = ux / L, ny = uy / L, still = t < W.S1 && !moving;
      // hanging: a fine tremble, a faint after-line behind it where it came from
      const tr = still ? (Math.floor(t * 40 + i) % 2 ? 0.5 : -0.5) : 0;
      if (still) for (let s = 14; s < 30; s += 2) fxPx(q, Math.round(x - nx * s), Math.round(y - ny * s), STILL[2]);
      shaftPx(q, x, y + tr, nx, ny, 14, still ? STILL[3] : '#ffffff');
      if (moving && t >= W.S1) for (let s = 14; s < 44; s++) if (hash2(s, Math.floor(t * 90), i) > s / 60) fxPx(q, Math.round(x - nx * s), Math.round(y - ny * s), s < 26 ? T[4] : T[3]);
    }
  };
  // the stop: a single hard ring of light out from her bow that freezes half-way and hangs as a broken circle
  FX_KINDS.ssStop = (q, e, u, dt) => {
    const r = Math.round(Math.min(1, dt / 0.08) * 26);
    for (let i = 0; i < 48; i++) { if (i % 6 === 5 || (u > 0.5 && hash2(i, 1, Math.floor(u * 10)) < (u - 0.5) * 2)) continue; const an = i / 48 * TAU; fxPx(q, Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * 0.8), i % 2 ? STILL[3] : '#ffffff'); }
  };
  // the snap: three short white lines off her fingers
  FX_KINDS.ssClick = (q, e, u) => {
    const v = View.of(e.u); if (!v || !v.p) return;
    const h = handAt(v), L = Math.round(5 * (1 - u)) + 1;
    for (const an of [-2.4, -1.57, -0.7]) for (let s = 2; s < 2 + L; s++) fxPx(q, Math.round(h.x + Math.cos(an) * s), Math.round(h.y + Math.sin(an) * s), '#ffffff');
  };
  // each arrow going in: a short burst; the last one, the four lines of them crossing as a star
  FX_KINDS.ssPin = (q, e, u, dt) => {
    const L = Math.round((e.last ? 22 : 10) * (1 - u));
    for (let s = 0; s < L; s++) { fxPx(q, Math.round(e.x + e.dir * s), e.y, s < 3 ? '#ffffff' : T[3]); fxPx(q, Math.round(e.x + e.dir * s * 0.7), Math.round(e.y - s * 0.6), T[3]); fxPx(q, Math.round(e.x + e.dir * s * 0.7), Math.round(e.y + s * 0.6), T[3]); }
    if (e.last) for (let i = 0; i < 12; i++) { const an = hash2(i, e.seed, 1) * TAU, sp = 50 + hash2(i, e.seed, 2) * 60, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt; if (u > 0.7 && i % 2) continue; fxPx(q, Math.round(x), Math.round(y), i % 3 ? T[3] : '#ffffff'); }
  };
  // the stopped second on the screen: the colour drained toward a cold green-grey, and everyone else held still
  const ssGrey = (g, k) => {
    g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.85 * k; g.fillStyle = '#808080'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.25 * k; g.fillStyle = '#a6b8ac'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore();
  };
  const ssK = (a, t) => { const W = ssWin(a); if (!W) return 0; return smooth(clamp((t - W.S0) / 0.08, 0, 1)) * (1 - smooth(clamp((t - W.S1) / 0.1, 0, 1))); };
  // (put in place the first time it is used: View loads after this file)
  let ssHooked = false;
  const ssHook = () => {
    if (ssHooked) return; ssHooked = true;
    const im0 = View.drawImpact;
    View.drawImpact = function (g, t) {
      im0.call(this, g, t);
      const a = this.F && this.F.act; if (!a || !a.move || !a.move.ss) return;
      const k = ssK(a, t); if (k > 0) ssGrey(g, k);
    };
    const pf0 = View.poseOf;
    View.poseOf = function (v, t) {
      const a = this.F && this.F.act;
      if (a && a.move && a.move.ss && v.u !== a.actor) { const W = ssWin(a); if (W && t > W.S0 && t < W.S1) return pf0.call(this, v, W.S0); }
      return pf0.call(this, v, t);
    };
  };

  // ---------------------------------------------------------------- Thunderhead
  // Set, the bow lifted; drawn straight up at the sky; the loose; the string arm raised high, finger up; then it comes
  // down at the target like a judge's, her weight forward onto it.
  P.thSet = cp({ ff: 5, fb: -5, drop: 1, lean: -1, tip: -4, lEx: 5, lEy: -24, lHx: 8, lHy: -29, wa: -60, pull: 0, wk: 0, rEx: -5, rEy: -27, rHx: -3, rHy: -33, ha: 1, haA: 90, glow: 0 });
  P.thDraw = cp(archAim(4, -29, -84, 0.5, { ff: 6, fb: -6, drop: 2, lean: -3, tip: -14 }));
  P.thFull = cp(archAim(4, -30, -86, 1, { ff: 7, fb: -7, drop: 3, lean: -4, tip: -18 }));
  P.thLoose = cp({ ff: 7, fb: -7, drop: 3, lean: -4, tip: -16, lEx: 4, lEy: -29, lHx: 5, lHy: -36, wa: -84, pull: 0, wk: 0, rEx: -4, rEy: -17, rHx: -6, rHy: -13, glow: 0.5 });
  P.thLooseF = cp(Object.assign({}, P.thLoose, { wa: -70, glow: 0 }));
  P.thRaise = cp({ ff: 6, fb: -6, drop: 2, lean: -2, tip: -10, lEx: 4, lEy: -18, lHx: 6, lHy: -13, wa: 18, pull: 0, wk: 0, rEx: 0, rEy: -32, rHx: 2, rHy: -42, glow: 0 });
  P.thCall = cp({ ff: 11, fb: -8, drop: 5, lean: 5, tip: 6, lEx: 3, lEy: -17, lHx: 4, lHy: -12, wa: 18, pull: 0, wk: 0, rEx: 7, rEy: -24, rHx: 16, rHy: -20, glow: 0 });
  P.thCallF = cp(Object.assign({}, P.thCall, { lean: 3, tip: 3, rHx: 15, rHy: -19 }));

  const STORM = ['#12162a', '#323c6a', '#6a80c8', '#bcd0ff', '#ffffff'];
  function thAct(V, a, t, due, dir) {
    const [b0, b1] = a.blows, R = a.th = a.th || {};
    if (!R.s1 && !stillDrawn(b0) && (b0.pressT != null || b0.over != null || t >= b0.L - 0.02)) {
      const v = V.of(a.actor), A = V.artOf(a.target);
      R.s1 = b0.over != null ? b0.over : goAt(b0, 0.02); R.from = V.bladeAt(v); R.dir = dir;
      R.cloud = { x: a.target.x, y: a.target.y - (A.tall || 46) - 40 }; R.tB = b1.L;
      Sfx.play('twang', R.s1 - t); Sfx.play('whoosh', R.s1 + 0.01 - t);
      Fx.kind('thUp', { a, t0: R.s1, life: 0.2 });
      Fx.kind('thCloud', { a, seed: 4, t0: R.s1 + 0.12, life: R.tB - R.s1 + 0.8 });
      Sfx.play('storm', R.s1 + 0.15 - t);
    }
  }
  function thLand(V, e) {
    const a = e.act, g = e.grade, t = e.t, R = a.th, d = e.blow.def;
    if (!R || d.th !== 2) return;
    const c = contactOf(V, a.target, R.dir);
    Sfx.play('rvThunder', 0); Sfx.play('crack', 0.01);
    Fx.kind('thBolt', { x: R.cloud.x, y: R.cloud.y + 10, tx: a.target.x, ty: a.target.y, cy: c.y, big: g === 'clean', seed: 11, t0: t, life: 0.45 });
    HeroFx.flashes.push({ t0: t, life: 0.06, col: '#e8f0ff', a: g === 'clean' ? 0.22 : 0.12 });
    V.lights.push({ x: a.target.x, y: a.target.y - 20, r: 70, col: [200, 220, 255], a: 0.45, t0: t, life: 0.2 });
    V.punch = { t0: t, amp: g === 'clean' ? 0.08 : 0.05, x: c.x, y: c.y };
    V.shake = { t0: t, amp: g === 'clean' ? 4.5 : 3, dir: 0, len: 0.3 };
  }
  // straight up and gone, a fading line behind it
  FX_KINDS.thUp = (q, e, u, dt) => {
    const R = e.a.th; if (!R) return;
    const y = R.from.y - dt * 900;
    shaftPx(q, R.from.x, y, 0, -1);
    for (let s = 14; s < 60; s++) if (hash2(s, Math.floor(dt * 80), 3) > s / 70 + u) fxPx(q, Math.round(R.from.x), Math.round(y + s), s < 30 ? T[4] : T[3]);
  };
  // the cloud: dark puffs boiling together over the target, lit from inside now and then; it grows until the bolt,
  // then thins and drifts apart
  FX_KINDS.thCloud = (q, e, u, dt, t) => {
    const R = e.a.th; if (!R) return;
    const grow = clamp(dt / 0.4, 0, 1), after = clamp((t - R.tB) / 0.6, 0, 1), k = grow * (1 - after);
    if (k <= 0) return;
    // two layers: a dark, heavy underside, then lit tops rolling over it
    for (let L = 0; L < 2; L++) for (let i = 0; i < 14; i++) {
      const an = i / 14 * TAU + dt * (0.4 + hash2(i, e.seed + L, 1) * 0.6) * (L ? -1 : 1), r = (8 + hash2(i, e.seed + L, 2) * 30) * grow + after * 16;
      const x = R.cloud.x + Math.cos(an) * r * 1.5, y = R.cloud.y - L * 7 + Math.sin(an) * r * 0.3;
      puff(q, x, y, Math.round((7 + hash2(i, e.seed + L, 3) * 6) * (0.5 + grow * 0.5)), L ? (i % 3 === 0 ? STORM[2] : STORM[1]) : STORM[0], (L ? 0.75 : 0.9) * k);
    }
    // ragged wisps hanging off its underside
    for (let i = 0; i < 8; i++) { const x = R.cloud.x + (i - 3.5) * 9 * grow, L2 = Math.round((4 + hash2(i, e.seed, 9) * 7) * k); for (let s2 = 0; s2 < L2; s2++) fxPx(q, Math.round(x + Math.sin(dt * 3 + s2 * 0.5 + i) * 1.5), Math.round(R.cloud.y + 8 + s2), STORM[1]); }
    // flickers inside
    if (t < R.tB && hash2(Math.floor(t * 18), e.seed, 5) < 0.35 * grow) { const x = R.cloud.x + (hash2(Math.floor(t * 18), e.seed, 6) - 0.5) * 40; puff(q, x, R.cloud.y, 6, STORM[3], 0.5); for (let s = 0; s < 6; s++) fxPx(q, Math.round(x + (hash2(s, Math.floor(t * 18), 7) - 0.5) * 8), Math.round(R.cloud.y + s), STORM[4]); }
  };
  // the bolt: a jagged path down from the cloud to its feet, two branches off it; a white core, a blue edge; struck
  // three times in a blink, a new path each time; a splash of light and sparks at the bottom
  const thPath = (x0, y0, x1, y1, seed) => { const pts = [{ x: x0, y: y0 }]; const N = 9; for (let i = 1; i < N; i++) { const s = i / N; pts.push({ x: lerp(x0, x1, s) + (hash2(i, seed, 1) - 0.5) * 22 * Math.sin(Math.PI * s), y: lerp(y0, y1, s) }); } pts.push({ x: x1, y: y1 }); return pts; };
  const thLine = (q, pts, w) => { for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); for (let s = 0; s <= n; s++) { const x = Math.round(lerp(A.x, B.x, s / n)), y = Math.round(lerp(A.y, B.y, s / n)); for (let j = -w; j <= w; j++) fxPx(q, x + j, y, Math.abs(j) === w && w ? STORM[3] : '#ffffff'); fxPx(q, x - w - 1, y, STORM[2]); fxPx(q, x + w + 1, y, STORM[2]); } } };
  FX_KINDS.thBolt = (q, e, u, dt) => {
    const strike = Math.floor(dt / 0.05);
    if (strike < 3 && dt % 0.05 < 0.035) {
      const pts = thPath(e.x, e.y, e.tx, e.ty, e.seed + strike);
      thLine(q, pts, e.big && strike === 0 ? 1 : 0);
      for (const bi of [3, 6]) { const p = pts[bi], br = thPath(p.x, p.y, p.x + (hash2(bi, e.seed + strike, 4) - 0.5) * 50, p.y + 26, e.seed + bi + strike * 7); thLine(q, br.slice(0, 6), 0); }
    }
    // the ground splash: a flat burst of light and sparks at its feet
    if (u < 0.6) { const r = Math.round(6 + dt * 80); for (let i = 0; i < 20; i++) { const an = i / 20 * TAU; if (i % 3 === 2) continue; fxPx(q, Math.round(e.tx + Math.cos(an) * r), Math.round(e.ty + Math.sin(an) * r * 0.25), i % 2 ? STORM[3] : STORM[4]); } }
    for (let i = 0; i < 14; i++) { const an = -Math.PI / 2 + (hash2(i, e.seed, 8) - 0.5) * 2.6, sp = 70 + hash2(i, e.seed, 9) * 90, x = e.tx + Math.cos(an) * sp * dt, y = e.ty - 2 + Math.sin(an) * sp * dt + 260 * dt * dt; if (y > e.ty + 1 || (u > 0.6 && i % 2)) continue; fxPx(q, Math.round(x), Math.round(y), i % 3 ? STORM[3] : '#ffffff'); }
  };

  // ---------------------------------------------------------------- hooked into her effects (js/partyfx.js)
  // (each move's flag: its effects while it plays, and as each blow lands)
  const quiet = () => {};          // (a beat with nothing of the stock flare on it: the move draws its own)
  const LORE_FX = { ts: { act: tsAct, land: tsLand }, bs: { act: bsAct, land: bsLand, beat: quiet }, pf: { act: pfAct, land: pfLand, beat: quiet }, mv: { act: mvAct, beat: mvLand },
    gh: { act: ghAct, land: ghLand, beat: quiet }, rc: { act: rcAct, land: rcLand }, sn: { act: snAct, land: snLand }, kn: { act: knAct, land: knLand },
    kl: { act: klAct, land: klLand }, ss: { act: ssAct, land: ssLand, beat: quiet }, th: { act: thAct, land: thLand, beat: quiet } };
  const act0 = PartyFx.act, land0 = PartyFx.land;
  PartyFx.act = function (V, a, t, due, dir, strike) {
    act0.call(this, V, a, t, due, dir, strike);
    for (const k in LORE_FX) if (a.move[k]) LORE_FX[k].act(V, a, t, due, dir);
  };
  PartyFx.land = function (V, e) {
    land0.call(this, V, e);
    // (a late release lands in the same frame it is let go, before the frame's effects have seen it: set the shot up first)
    const ready = k => LORE_FX[k].act(V, e.act, e.t, () => false, V.dirOf(e.act.actor));
    for (const k in LORE_FX) if (e.blow.def[k] && LORE_FX[k].land) { ready(k); LORE_FX[k].land(V, e); }
  };
  // (a beat, a draw that lands nothing itself, goes to HeroFx.chargeKey, not to land: the ones that do something
  // on it, Mist Veil, are told here)
  const key0 = HeroFx.chargeKey;
  HeroFx.chargeKey = function (V, e) {
    if (e.act.actor.kind === 'archer') { for (const k in LORE_FX) if (e.blow.def[k] && LORE_FX[k].beat) { LORE_FX[k].act(V, e.act, e.t, () => false, V.dirOf(e.act.actor)); return LORE_FX[k].beat(V, e); } }
    return key0.call(this, V, e);
  };
}
