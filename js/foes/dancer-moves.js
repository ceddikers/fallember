'use strict';
// THE STORM DANCER (area 2 act 2's elite, plan 25 section 2.2), look A "the Kite-Wing" (picked 2026-12-10,
// docs/look/foes/dancer-looks.png): her moves, kit, wind and test fights (data and engine only: tools/check.js loads
// this file in Node). Drawn in js/foes/dancer.js.
//
// She fights with the wind, not against you. Everything she throws rides it.
//
// HER RULE, THE WIND. It blows one of two ways, and it always shows (streamers on two poles at the back of the stage,
// ash streaks in the air, her sleeves, and an arrow icon on her):
//   tailwind  blowing at the party: what she throws arrives sooner;
//   headwind  blowing at her: it arrives later.
// Each wind move has exactly two timings, one for each wind (blow at: headwind, atT: tailwind). Nothing else changes.
// Turn the Wind flips it; so does any wind spell of the mage's. The first time, the fight opens in headwind. At half
// health she opens the kite on her back and stays in the air (stance dcSky); Opening Step gives way to Stoop.
//
//   dcStep    Opening Step     spins in close, the closed fan down like a baton (1.10), then snapped open across them
//                              (1.44). The wind doesn't matter.
//   dcThrow   Thrown Fan       an open fan thrown in a flat spin: through them (tail 1.50, head 1.90), stuck in the
//                              ground behind; hauled back through them along a wire of lightning (always 2.50). Static 1.
//   dcDown    Downdraft        straight up, both fans over her head, beaten down: a column of wind (2.20). Slow 1.
//   dcTurn    Turn the Wind    a slow full turn on one foot, fans out: a gust brushes each of them (1.50, 1.95, 2.40);
//                              the wind is flipped.
//   dcNeedle  Needle Wind      a closed fan sighted like a pointer and snapped open: a thin line of wind threads the
//                              row the way the wind blows (nearest first in tailwind, farthest first in headwind):
//                              1.60, 2.30, 2.80.
//   dcClap    Thunderclap Fans the fans rubbed together, pulled apart (lightning between), clapped shut at them (1.90).
//                              Static 2.
//   dcLeaf    Leaf on the Wind loose in the wind: until her next turn weapons miss her far more (Evasion +40), and a
//                              miss is answered at once with a fan slap. Spells and arrows hit as usual.
//   dcRain    Needle Rain      five steel ribs flicked out of a fan. Tail: 1.20, then every 0.26. Head: 1.40, then
//                              every 0.34.
//   dcKite    Kite Pass        the kite opened, a run, a lift, one pass over the row trailing a line; a bolt runs down
//                              it onto each. Tail: 2.00, 2.50, 3.00. Head: 2.20, 2.80, 3.40. Static 1 each.
//   dcWaltz   Cyclone Waltz    spinning along the row, fans open (1.50, 1.95, 2.40), turned at the end, and both fans
//                              clapped on the middle one on the way back (3.10).
//   dcStoop   Stoop            (after half) from the air: the kite folded, she falls on them fans first (2.00), and
//                              the kite opens and lifts her away.
//   dcSky     The Sky Opens    (signature: her first turn at 60% or below, then every fifth turn) both fans thrown up;
//                              they multiply into a wheel of fans turning in the sky. She conducts it: the wind flips
//                              three times, 0.9 s before each wave, and each wave brings one fan down on each of them
//                              (0.45 s apart in tailwind, 0.60 in headwind). She catches the last two, and lightning
//                              comes down between them onto one of them in slow motion. Stun 1.

const DC_SLAP = 0.5;                 // Leaf on the Wind's answer to a miss (STR)
const DC_LEAF_EVA = 40;              // and how much harder she is to hit
const DC_SLAPS = 2;                  // the most answers in one action of theirs
const DC_SKY_WAVES = [2.6, 4.8, 7.0], DC_SKY_GAP = { tail: 0.45, head: 0.6 }, DC_SKY_FLIP = 0.9, DC_SKY_BOLT = 9.3;
const DC_THROW_OUT = 1.03;           // the moment the fan leaves her hand (Thrown Fan)
const DC_RAIN_FLICK = 0.13;          // Needle Rain: the next needle leaves the fan this long after each lands
const DC_TURN_FLIP = 1.02;           // Turn the Wind: the wind turns here, halfway round her spin
const dcIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].dancer;
const dcOf = F => F.units.find(u => dcIs(u) && !u.down) || null;
const dcAt = (b, w) => w === 'tail' && b.atT != null ? b.atT : b.at;
const dcRow = (F, a) => foeRow(F, F.living('hero'), a);          // nearest her first
const dcMelee = u => u.kind === 'hero' || u.kind === 'duelist';

// ---------------------------------------------------------------- her moves
const dcBlow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  // ---- Opening Step: a spin in, the baton, the fan snapped open (melee; the wind doesn't matter)
  dcStep: {
    name: 'Opening Step', who: 'stormdancer', reach: 40, delay: 1.0,
    lead: [[0.22, 'stTurn', 0.22], [0.48, 'stIn', 0.26], [0.8, 'stCock', 0.3, 'out']],
    blows: [
      dcBlow(1.10, [[-0.08, 'stBaton', 0.08, 'in'], [0, 'stBatonHit', 0.03, 'in']], { wt: 3, str: 0.4, dcBaton: true }),
      dcBlow(1.44, [[-0.1, 'stOpen', 0.08, 'out'], [0, 'stSnap', 0.04, 'in'], [0.18, 'stSnapF', 0.16, 'out']], { wt: 4, str: 0.6, dcSnap: true }),
    ],
    tail: [[0.35, 'stAway', 0.3], [0.75, 'stAway2', 0.35], [1.2, 'idle', 0.4, 'out']], end: 1.3,
  },
  // ---- Thrown Fan: out with the wind, back on the wire at 2.50 whatever the wind
  dcThrow: {
    name: 'Thrown Fan', who: 'stormdancer', ranged: true, delay: 1.1, dcWind: true, plan: (F, a) => dcWindPlan(F, a),
    lead: [[0.35, 'thOpen', 0.35, 'out'], [0.78, 'thCock', 0.38, 'out'], [DC_THROW_OUT, 'thRelease', 0.08, 'in'], [1.3, 'thFollow', 0.24, 'out']],
    blows: [
      dcBlow(1.90, [[0, 'thGrab', 0.15, 'out']], { atT: 1.50, wt: 4, str: 0.6, dcOut: true }),
      // the haul: planted, one big two-handed yank (the fan rips out of the ground at -0.12 and comes back along the
      // taut cord through them), the near hand up for it, caught closed at +0.17 and snapped open
      dcBlow(2.50, [[-0.30, 'thPlant', 0.14, 'out'], [-0.12, 'thHaul', 0.1, 'in'], [0, 'thHaul2', 0.06, 'out'], [0.1, 'thCatchUp', 0.08, 'out'],
        [0.18, 'thCatch', 0.05, 'in'], [0.32, 'thSnapOpen', 0.08, 'in']], { wt: 4, mag: 0.6, el: 'storm', dcBack: true }),
    ],
    tail: [[0.6, 'thClose', 0.22], [1.0, 'idle', 0.35, 'out']], end: 1.1,
  },
  // ---- Downdraft: up, and the wind beaten down on them
  dcDown: {
    name: 'Downdraft', who: 'stormdancer', ranged: true, delay: 1.2,
    lead: [[0.3, 'ddCrouch', 0.3, 'out'], [0.55, 'ddLeap', 0.2, 'out'], [1.0, 'ddTop', 0.4, 'out'], [1.3, 'ddPull1', 0.26], [1.6, 'ddPull2', 0.26, 'in'], [1.9, 'ddHigh', 0.26, 'out']],
    blows: [dcBlow(2.20, [[-0.12, 'ddRaise', 0.15, 'out'], [0, 'ddBeat', 0.05, 'in'], [0.22, 'ddBeatF', 0.2, 'out']], { wt: 6, str: 1.1, el: 'wind', dcColumn: true, dcSlow: 1 })],
    tail: [[0.4, 'ddFall', 0.18, 'in'], [0.55, 'ddLand', 0.12, 'in'], [1.05, 'idle', 0.45, 'out']], end: 1.1,
  },
  // ---- Turn the Wind: a gust for each of them, and the wind turns with her
  dcTurn: {
    name: 'Turn the Wind', who: 'stormdancer', ranged: true, delay: 1.0, noStatic: true, dcFlip: true, plan: (F, a) => dcEachPlan(F, a),
    // (the wind turns at DC_TURN_FLIP, halfway round her spin; each stroke's gust leaves the fan 0.1 s before it lands)
    lead: [[0.3, 'twOpen', 0.3, 'out'], [0.72, 'twWind', 0.36, 'out'], [0.95, 'twSpinA', 0.23, 'in'], [1.14, 'twSpinB', 0.19], [1.26, 'twSpinC', 0.12, 'out']],
    blows: [
      dcBlow(1.50, [[-0.18, 'twCock0', 0.05, 'out'], [-0.1, 'twHit0', 0.06, 'in'], [0, 'twThru0', 0.1, 'out']], { wt: 1, str: 0.25, el: 'wind', dcGust: 0 }),
      dcBlow(1.95, [[-0.18, 'twCock1', 0.1, 'out'], [-0.1, 'twHit1', 0.06, 'in'], [0, 'twThru1', 0.1, 'out']], { wt: 1, str: 0.25, el: 'wind', dcGust: 1 }),
      dcBlow(2.40, [[-0.18, 'twCock2', 0.1, 'out'], [-0.1, 'twHit2', 0.06, 'in'], [0, 'twThru2', 0.1, 'out']], { wt: 1, str: 0.25, el: 'wind', dcGust: 2 }),
    ],
    tail: [[0.35, 'twDown', 0.3], [0.8, 'idle', 0.4, 'out']], end: 0.9,
  },
  // ---- Needle Wind: one thin line through the row, the way the wind blows
  dcNeedle: {
    name: 'Needle Wind', who: 'stormdancer', ranged: true, delay: 1.1, noStatic: true, plan: (F, a) => dcNeedlePlan(F, a),
    lead: [[0.4, 'nwRaise', 0.4, 'out'], [0.9, 'nwAim', 0.4, 'out'], [1.3, 'nwSight', 0.3, 'out']],
    blows: [
      dcBlow(1.60, [[-0.07, 'nwDraw', 0.2, 'out'], [0, 'nwSnap', 0.06, 'in'], [0.2, 'nwHold', 0.16, 'out']], { wt: 3, str: 0.45, el: 'wind', dcThread: 0 }),
      dcBlow(2.30, [[-0.1, 'nwLead', 0.26, 'out'], [0, 'nwFlick', 0.08, 'in']], { wt: 3, str: 0.45, el: 'wind', dcThread: 1 }),
      dcBlow(2.80, [[-0.1, 'nwLead', 0.2, 'out'], [0, 'nwFlick', 0.08, 'in'], [0.2, 'nwHold2', 0.18, 'out']], { wt: 3, str: 0.45, el: 'wind', dcThread: 2 }),
    ],
    tail: [[0.4, 'nwDown', 0.3], [0.85, 'idle', 0.4, 'out']], end: 0.95,
  },
  // ---- Thunderclap Fans: lightning stretched between the fans, clapped shut at them
  dcClap: {
    name: 'Thunderclap Fans', who: 'stormdancer', ranged: true, delay: 1.1, static: 2,
    lead: [[0.35, 'tcRub1', 0.35, 'out'], [0.55, 'tcRub2', 0.15], [0.75, 'tcRub1', 0.15], [0.95, 'tcRub2', 0.15], [1.35, 'tcPart', 0.35, 'out'], [1.65, 'tcWide', 0.25, 'out']],
    blows: [dcBlow(1.90, [[-0.08, 'tcSwing', 0.09, 'in'], [0, 'tcClap', 0.04, 'in'], [0.2, 'tcClapF', 0.18, 'out']], { wt: 6, mag: 1.1, el: 'storm', dcBolt: true })],
    tail: [[0.4, 'tcDown', 0.3], [0.85, 'idle', 0.4, 'out']], end: 0.95,
  },
  // ---- Leaf on the Wind: no blow; she drifts until her next turn (stance dcLeaf)
  dcLeaf: {
    name: 'Leaf on the Wind', who: 'stormdancer', ranged: true, delay: 0.9, stance: 'dcLeaf', dcLeaf: true,
    lead: [[0.4, 'lfLoose', 0.4, 'out'], [0.9, 'lfDrift1', 0.45], [1.35, 'lfDrift2', 0.45], [1.8, 'dcLeaf', 0.45, 'out']],
    blows: [], tail: [], end: 2.0,
  },
  // ---- Needle Rain: five ribs flicked out, to the wind's rhythm
  dcRain: {
    name: 'Needle Rain', who: 'stormdancer', ranged: true, delay: 1.0, dcWind: true, plan: (F, a) => dcWindPlan(F, a),
    // (each needle is flicked off while the one before it lands: the first at -0.17, the rest at +0.13 after the blow
    // before; so in a headwind they hang in the air 0.21 s and come down steep, in a tailwind 0.13 s, low and flat)
    lead: [[0.35, 'nrOpen', 0.35, 'out'], [0.75, 'nrRaise', 0.35, 'out'], [0.95, 'nrCock0', 0.2, 'out']],
    blows: [0, 1, 2, 3, 4].map(i => dcBlow(1.40 + 0.34 * i, (i === 0 ? [[-0.17, 'nrFlick0', 0.08, 'in']] : []).concat(
      i < 4 ? [[0, 'nrCock' + ((i + 1) % 2), 0.09, 'out'], [DC_RAIN_FLICK, 'nrFlick' + ((i + 1) % 2), 0.08, 'in']] : [[0, 'nrHold', 0.09, 'out']]),
      { atT: 1.20 + 0.26 * i, wt: 2, str: 0.2, dcNeedle: i })),
    tail: [[0.3, 'nrClose', 0.25], [0.75, 'idle', 0.4, 'out']], end: 0.85,
  },
  // ---- Kite Pass: one pass over the row, a bolt down the line onto each
  dcKite: {
    name: 'Kite Pass', who: 'stormdancer', ranged: true, delay: 1.2, dcWind: true, dcPath: 'kite', plan: (F, a) => dcWindPlan(F, a, true),
    lead: [[0.35, 'kpOpen', 0.35, 'out'], [0.75, 'kpRun1', 0.3], [1.05, 'kpRun2', 0.3], [1.4, 'kpLift', 0.35, 'out'], [1.7, 'kpFly', 0.3, 'out']],
    blows: [
      // (each pass: the swing up under the kite, the fan cut down at them; the spark leaves the fan's edge at 0)
      dcBlow(2.20, [[-0.17, 'kpSwing', 0.11, 'out'], [0, 'kpCut', 0.06, 'in'], [0.14, 'kpRegrip', 0.12, 'out']], { atT: 2.00, wt: 3, mag: 0.55, el: 'storm', dcLine: 0 }),
      dcBlow(2.80, [[-0.17, 'kpSwing', 0.11, 'out'], [0, 'kpCut', 0.06, 'in'], [0.14, 'kpRegrip', 0.12, 'out']], { atT: 2.50, wt: 3, mag: 0.55, el: 'storm', dcLine: 1 }),
      dcBlow(3.40, [[-0.17, 'kpSwing', 0.11, 'out'], [0, 'kpCut', 0.06, 'in'], [0.14, 'kpRegrip', 0.12, 'out']], { atT: 3.00, wt: 3, mag: 0.55, el: 'storm', dcLine: 2 }),
    ],
    tail: [[0.5, 'kpTurn', 0.45], [1.1, 'kpGlide', 0.5], [1.6, 'kpLand', 0.4, 'in'], [2.0, 'idle', 0.35, 'out']], end: 2.1,
  },
  // ---- Cyclone Waltz: along the row and back, a clap on the middle one
  dcWaltz: {
    name: 'Cyclone Waltz', who: 'stormdancer', ranged: true, delay: 1.2, dcPath: 'waltz', plan: (F, a) => dcWaltzPlan(F, a),
    // (steps to the first of them; at each a strike drawn back at -0.14 and cut at 0, carried through into the next
    // step; then a step to the middle one, the fans raised at -0.2 and clapped shut at 0)
    lead: [[0.3, 'cwOpen', 0.3, 'out'], [0.58, 'cwStepA', 0.16], [0.82, 'cwStepB', 0.16], [1.06, 'cwStepA', 0.16], [1.26, 'cwStepB', 0.14]],
    blows: [
      dcBlow(1.50, [[-0.14, 'cwWind0', 0.08, 'out'], [0, 'cwCut0', 0.05, 'in'], [0.12, 'cwThru0', 0.08, 'out'], [0.24, 'cwStepC', 0.1]], { wt: 3, str: 0.4, dcSpin: 0 }),
      dcBlow(1.95, [[-0.14, 'cwWind1', 0.06, 'out'], [0, 'cwCut1', 0.05, 'in'], [0.12, 'cwThru1', 0.08, 'out'], [0.24, 'cwStepA', 0.1]], { wt: 3, str: 0.4, dcSpin: 1 }),
      dcBlow(2.40, [[-0.14, 'cwWind2', 0.06, 'out'], [0, 'cwCut2', 0.05, 'in'], [0.12, 'cwThru2', 0.08, 'out'], [0.26, 'cwStepB', 0.1]], { wt: 3, str: 0.4, dcSpin: 2 }),
      dcBlow(3.10, [[-0.4, 'cwStepA', 0.1], [-0.2, 'cwClapOpen', 0.16, 'out'], [0, 'cwClap', 0.06, 'in'], [0.2, 'cwClapF', 0.18, 'out']], { wt: 5, mag: 0.6, dcClapMid: true }),
    ],
    tail: [[0.6, 'cwBack', 0.22], [0.86, 'cwBack2', 0.22], [1.1, 'cwBack', 0.22], [1.4, 'idle', 0.3, 'out']], end: 1.5,
  },
  // ---- Stoop: (after half) the kite folded, a fall on them fans first, and lifted away
  dcStoop: {
    name: 'Stoop', who: 'stormdancer', reach: 30, delay: 1.1,
    lead: [[0.4, 'spRise', 0.4, 'out'], [0.9, 'spHang', 0.45, 'out'], [1.35, 'spFold', 0.3, 'out'], [1.7, 'spTip', 0.3, 'in']],
    blows: [dcBlow(2.00, [[-0.15, 'spDive', 0.12, 'in'], [0, 'spHit', 0.04, 'in'], [0.25, 'spCrouch', 0.2, 'out']], { wt: 7, str: 0.9, dcStoop: true, body: true })],
    tail: [[0.45, 'spOpen', 0.2, 'out'], [0.9, 'spLift', 0.45, 'out'], [1.5, 'idle', 0.55, 'out']], end: 1.6,
  },
  // ---- The Sky Opens: her signature. Three waves of falling fans, the wind flipping before each; then the bolt.
  dcSky: {
    name: 'The Sky Opens', who: 'stormdancer', ranged: true, delay: 1.4, signature: true, dcSkyMove: true, plan: (F, a) => dcSkyPlan(F, a),
    lead: [[0.5, 'skLook', 0.5, 'out'], [1.0, 'skCrouch', 0.4, 'out'], [1.25, 'skThrow', 0.15, 'in'], [1.7, 'skConduct1', 0.45, 'out']],
    blows: [].concat(...DC_SKY_WAVES.map((w, wi) => [0, 1, 2].map(s => dcBlow(w + s * DC_SKY_GAP.head, [[-0.12, 'skConduct1', 0.16, 'out'], [0, 'skConduct2', 0.1, 'in']],
      { wt: 2, str: 0.3, dcWave: wi, slot: s, dcSkyFan: true })))).concat([
      dcBlow(DC_SKY_BOLT, [[-0.6, 'skCatch', 0.25, 'out'], [-0.25, 'skAim', 0.2, 'out'], [0, 'skBolt', 0.05, 'in'], [0.4, 'skBoltF', 0.35, 'out']],
        { wt: 10, mag: 1.4, el: 'storm', big: true, inflict: { id: 'stun', n: 1 }, dcSkyBolt: true })]),
    tail: [[0.6, 'skDown', 0.45], [1.2, 'idle', 0.5, 'out']], end: 1.4,
  },
});

// ---------------------------------------------------------------- the wind
// F.dcWind: 'head' or 'tail'; F.dcWindT: when it last turned (the stage swings round over the next moments)
function dcFlip(F, why, at) {
  F.dcWind = F.dcWind === 'tail' ? 'head' : 'tail';
  F.dcWindT = at == null ? F.t : at;
  fightEmit(F, 'dcWind', { wind: F.dcWind, why: why || 'turn' });
}
// a wind move: each blow at its time for the wind blowing now (b.def.atT in a tailwind); the row's, in turn
function dcWindPlan(F, a, row) {
  const w = F.dcWind || 'head', R = row ? dcRow(F, a) : null;
  if (row) a.blows = a.blows.slice(0, Math.max(1, R.length));
  a.blows.forEach((b, i) => { b.i = i; b.L = a.t0 + dcAt(b.def, w); b.tgt = row ? R[i] : a.target; });
  a.dcWindNow = w;
  a.target = a.blows[0].tgt;
}
// one blow for each of them standing, nearest first
function dcEachPlan(F, a) {
  const R = dcRow(F, a);
  a.blows = a.blows.slice(0, Math.max(1, R.length));
  a.blows.forEach((b, i) => { b.i = i; b.tgt = R[i]; });
  a.target = a.blows[0].tgt;
}
// Needle Wind: the line goes the way the wind blows: nearest first in a tailwind, farthest first in a headwind
function dcNeedlePlan(F, a) {
  const R = dcRow(F, a), w = F.dcWind || 'head';
  if (w === 'head') R.reverse();
  a.blows = a.blows.slice(0, Math.max(1, R.length));
  a.blows.forEach((b, i) => { b.i = i; b.tgt = R[i]; });
  a.dcWindNow = w;
  a.target = a.blows[0].tgt;
}
// Cyclone Waltz: a cut for each of them along the row, nearest first; the clap on the middle one (of two, the far one)
function dcWaltzPlan(F, a) {
  const R = dcRow(F, a), cuts = a.blows.filter(b => b.def.dcSpin != null).slice(0, Math.max(1, R.length)), clap = a.blows.find(b => b.def.dcClapMid);
  cuts.forEach((b, i) => { b.tgt = R[i]; });
  clap.tgt = R[Math.floor(R.length / 2)] || R[0];
  a.blows = cuts.concat([clap]);
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}
// The Sky Opens: three waves, each one fan for each of them (nearest first), spaced by the wind that wave flips to; the
// streamers flip DC_SKY_FLIP before each wave. The bolt on whoever has the most health left.
function dcSkyPlan(F, a) {
  const R = dcRow(F, a);
  let w = F.dcWind || 'head';
  a.dcFlips = [];
  const fans = [];
  DC_SKY_WAVES.forEach((W, wi) => {
    w = w === 'tail' ? 'head' : 'tail';
    a.dcFlips.push({ at: a.t0 + W - DC_SKY_FLIP, done: false });
    for (const b of a.blows) if (b.def.dcWave === wi && b.def.slot < R.length) { b.L = a.t0 + W + b.def.slot * DC_SKY_GAP[w]; b.tgt = R[b.def.slot]; b.dcWindNow = w; fans.push(b); }
  });
  const bolt = a.blows.find(b => b.def.dcSkyBolt);
  bolt.tgt = R.slice().sort((p, q) => q.hp - p.hp || p.id - q.id)[0] || R[0];
  a.blows = fans.concat([bolt]);
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- her mind (plan 25: "Mind")
// Opens with Thrown Fan, so "the return is always the same" is learned first. The Sky Opens on her first turn at 60% or
// below, then every fifth turn. Turn the Wind about every third turn, never twice running. Leaf on the Wind when two or
// more who fight up close are on the stage (not while she drifts already). Otherwise from the fight's dice, never the
// same move twice running; Stoop in Opening Step's place once the kite is open.
function dcAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; if (id === 'dcTurn') m.turnAt = m.turns; return id; };
  m.turns = (m.turns || 0) + 1;
  if (!m.prev) return done('dcThrow');
  if (u.hp <= u.hpMax * 0.6 && m.prev !== 'dcSky' && (m.skyAt == null || m.turns - m.skyAt >= 5)) { m.skyAt = m.turns; return done('dcSky'); }
  const since = m.turns - (m.turnAt || 0);
  if (m.prev !== 'dcTurn' && (since >= 3 || (since === 2 && F.rng() < 0.25))) return done('dcTurn');
  const leafy = u.stance === 'dcLeaf' || u.stance === 'dcLeafSky';
  if (!leafy && m.prev !== 'dcLeaf' && F.living('hero').filter(dcMelee).length >= 2 && F.rng() < 0.25) return done('dcLeaf');
  const pool = [u.dcKite ? 'dcStoop' : 'dcStep', 'dcThrow', 'dcDown', 'dcNeedle', 'dcClap', 'dcRain', 'dcKite', 'dcWaltz'].filter(id => id !== m.prev);
  return done(pool[Math.floor(F.rng() * pool.length)]);
}
KITS.stormdancer = { name: 'The Storm Dancer', art: 'stormdancer', dancer: true, elite: true, hp: 5600, stats: { str: 58, mag: 90, def: 16, res: 24, spd: 30, eva: 20 }, stagger: 40,
  weak: ['earth'], resist: ['storm', 'wind'], stanceEva: { dcLeaf: DC_LEAF_EVA, dcLeafSky: DC_LEAF_EVA },
  moves: ['dcStep', 'dcThrow', 'dcDown', 'dcTurn', 'dcNeedle', 'dcClap', 'dcLeaf', 'dcRain', 'dcKite', 'dcWaltz', 'dcStoop', 'dcSky'], ai: dcAi };
// (tools/area2bal.js, 40 fights each at level 11 with the mage and duelist, archer and healer on the bench: at plan 25's
// 5,600 HP, STR 58 and MAG 90 the party won 20/20 at 40% timing with 54% of its health left. At these, 20/40, 39/40
// and 40/40 at 40/60/80%: the Ember Smith's numbers, plan 25 section 6's "wins about half / most / nearly all".)
KITS.stormdancer.hp = 8600; KITS.stormdancer.stats.str = 86; KITS.stormdancer.stats.mag = 124;
// (for filming and checks: one already past half, the kite open; one that opens in a tailwind)
KITS.stormdancerHalf = Object.assign({}, KITS.stormdancer, { dcHalf: true });
FIGHTS.stormdancer = { name: 'The Storm Dancer', rule: 'static', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stormdancer', x: 448, y: FIGHT_Y }] };
FIGHTS.stormdancerTail = Object.assign({}, FIGHTS.stormdancer, { name: 'The Storm Dancer, in a tailwind', dcWind: 'tail' });
FIGHTS.stormdancerHalf = Object.assign({}, FIGHTS.stormdancer, { name: 'The Storm Dancer, kite open', enemies: [{ kind: 'stormdancerHalf', x: 448, y: FIGHT_Y }] });
if (typeof withParty === 'function') for (const k of ['stormdancer', 'stormdancerTail', 'stormdancerHalf']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.stormdancer = ELITE_KIND.stormdancerHalf = true;

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  // the wind she brings: headwind the first time (the page says whether she has been met: dcMetBefore), after that
  // either, from the fight's seed (never its dice)
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), D = F.units.find(dcIs);
    if (D) {
      const met = typeof dcMetBefore === 'function' && dcMetBefore();
      F.dcWind = def.dcWind || (met && (Math.imul(F.seed | 0, 2654435761) >>> 0) % 2 ? 'tail' : 'head');
      F.dcWindT = -9;
      if (KITS[D.kind].dcHalf) { D.hp = Math.round(D.hpMax * 0.49); dcKiteOpen(F, D, true); }
    }
    return F;
  };
  // her turn: Leaf on the Wind ends (she lands back in the sky if the kite is open); a wind move's flips are scheduled
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (dcIs(actor) && (actor.stance === 'dcLeaf' || actor.stance === 'dcLeafSky')) actor.stance = actor.dcKite ? 'dcSky' : null;
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.move.dcFlip && a.blows[0]) a.dcFlips = [{ at: a.t0 + DC_TURN_FLIP, done: false }];
    return r;
  };
  // the flips land on the fight's own clock; the kite keeps her stance in the sky
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const r = fu0(F), a = F.act;
    if (a && a.dcFlips) for (const f of a.dcFlips) if (!f.done && F.t >= f.at) { f.done = true; if (!a.actor.down) dcFlip(F, a.move.dcSkyMove ? 'sky' : 'turn', f.at); }
    for (const u of F.units) if (u.dcKite && !u.down && dcIs(u) && !(F.act && F.act.actor === u)) {
      if (u.stance === 'dcLeaf') u.stance = 'dcLeafSky';
      else if (u.stance !== 'dcLeafSky' && u.stance !== 'dcSky') u.stance = 'dcSky';
    }
    return r;
  };
  // at half health the kite opens
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    const r = fh0(F, u, dmg);
    if (dcIs(u) && !u.down && !u.dcKite && u.hp <= u.hpMax / 2) dcKiteOpen(F, u);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, leaf = dcIs(t) && (t.stance === 'dcLeaf' || t.stance === 'dcLeafSky') && a.actor.side === 'hero';
    // (Leaf on the Wind: arrows hit as usual)
    const keep = t && t.stance;
    if (leaf && a.actor.kind === 'archer') t.stance = null;
    const n0 = F.events.length, r = fr0(F, a, b);
    if (leaf && a.actor.kind === 'archer' && !t.down) t.stance = keep;
    // a miss into Leaf on the Wind: answered at once with a fan slap
    if (leaf && !t.down && !a.actor.down && (a.dcSlaps || 0) < DC_SLAPS && F.events.slice(n0).some(e => e.type === 'land' && e.blow === b && e.evaded)) {
      a.dcSlaps = (a.dcSlaps || 0) + 1;
      const dmg = fightDamage(t, a.actor, { str: DC_SLAP }, null, 1, F.K);
      fightHurt(F, a.actor, dmg);
      fightEmit(F, 'dcSlap', { unit: t, to: a.actor, dmg });
    }
    // Downdraft taken in full: Slow
    if (a.actor.side === 'enemy' && b.def.dcSlow && t && !t.down && b.grade !== 'clean' && b.grade !== 'good' && !b.sidestep && !(KITS[t.kind].immune || []).includes('slow')) {
      t.slow = Math.max(t.slow || 0, b.def.dcSlow); t.haste = 0;
      fightEmit(F, 'dcSlowed', { unit: t });
    }
    // the mage's wind spells turn the wind (once a spell, as it lands)
    if (a.actor.kind === 'mage' && !a.dcTurned && ((b.def.el || a.move.el) === 'wind') && dcOf(F)) { a.dcTurned = true; dcFlip(F, 'mage'); }
    return r;
  };
}
function dcKiteOpen(F, D, quiet) {
  D.dcKite = true;
  D.stance = D.stance === 'dcLeaf' ? 'dcLeafSky' : 'dcSky';
  if (!quiet) fightEmit(F, 'dcKiteOpen', { unit: D });
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks dcAuto)
// The guard timing reads the wind on its own (the blows land when the wind says). Into Leaf on the Wind: spells and
// arrows, not weapons.
function dcAuto(F, u, id, m, t) {
  if (!dcIs(t) || t.down || m.ally) return 0;
  if (t.stance !== 'dcLeaf' && t.stance !== 'dcLeafSky') return 0;
  const phys = (m.blows || []).some(b => (b.str || 0) > (b.mag || 0)), shot = u.kind === 'archer';
  if (m.kind === 'cast' || shot || !phys) return 160;
  return -260;
}

// ---------------------------------------------------------------- her icons and words (plain, for the status row)
if (typeof GLOSSARY !== 'undefined') {
  const dc = [
    { id: 'dcHead', name: 'Headwind', icon: 'dcHead', short: 'The wind blows at the Storm Dancer. What she throws reaches you later.',
      full: 'The Storm Dancer fights with the wind. In a headwind (blowing at her) her fans, needles and the kite all reach you later than in a tailwind. Watch the streamers at the back: they point the way it blows. Turn the Wind flips it, and so does any wind spell of the mage\'s.' },
    { id: 'dcTail', name: 'Tailwind', icon: 'dcTail', short: 'The wind blows at you. What she throws reaches you sooner.',
      full: 'In a tailwind (blowing at the party) the Storm Dancer\'s fans, needles and the kite all reach you sooner than in a headwind. Her moves that don\'t fly don\'t change. Turn the Wind flips it, and so does any wind spell of the mage\'s.' },
    { id: 'dcLeafFx', name: 'Leaf on the Wind', icon: 'dcLeafFx', short: 'Weapons miss her far more often until her next turn, and she slaps back at a miss. Spells and arrows hit as usual.',
      full: 'Leaf on the Wind: until her next turn the Storm Dancer drifts with the wind. Swords miss her far more often (Evasion +40), and each miss is answered at once with a slap of her fan. Spells and arrows hit her as usual.' },
    { id: 'dcKiteFx', name: 'Kite Open', icon: 'dcKiteFx', short: 'Below half HP she flies on her kite. She falls on you from above (Stoop).',
      full: 'Below half HP the Storm Dancer opens the kite on her back and stays in the air. Instead of Opening Step she now drops on you from above (Stoop).' },
  ];
  for (const e of dc) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}
// on her: the wind's arrow (always), Leaf on the Wind, the kite
function dcStatuses(F, u, add) {
  if (!dcIs(u) || u.down) return;
  add(F.dcWind === 'tail' ? 'dcTail' : 'dcHead');
  if (u.stance === 'dcLeaf' || u.stance === 'dcLeafSky') add('dcLeafFx');
  if (u.dcKite) add('dcKiteFx');
}

// ---------------------------------------------------------------- her parts (three, as every foe has)
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.ribbonSilk = { name: 'Ribbon Silk', rar: 1, kind: 'part', from: 'stormdancer' };
  ITEMS.ankleBell = { name: 'Ankle Bell', rar: 2, kind: 'part', from: 'stormdancer' };
  ITEMS.fanEdge = { name: 'Storm Fan Edge', rar: 3, kind: 'part', from: 'stormdancer' };
  DROPS_OF.stormdancer = DROPS_OF.stormdancerHalf = ['ribbonSilk', 'ankleBell', 'fanEdge'];
}
