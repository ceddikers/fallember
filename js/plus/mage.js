'use strict';
// (v0.53 plan 17) The mage's new spells: their data (MOVES, ARTS, LEARN), then their poses and effects (page only).
// The user, 2026-12-06: "create 3 new moves for every character for now and make the animations super cool and fun,
// and give the QTEs". The design is in docs/plan/done/17-new-moves.md.
//
// (v0.54 plan 17, round 2) The user: "mage is charge at start with timing". So every spell here presses the way her
// older ones do (Frost Lance, Storm Lattice): her keys come first, in one of her own layouts and rhythms, and then the
// spell plays out by itself. No keys during the spell, no keys that come sooner. Each key builds one piece; a missed
// key's piece is never built, and what lands is as big as what was built (mfxBuilt, mfxShare in js/magefx.js). Each
// spell leaves its element's Echo and takes another for its twist (twist: on a blow, engine.js fightStart).
//   Hailbloom (frost): Q W E R in one steady row. An ice flower over every enemy opens a ring of petals a key, then
//     bursts into hail. Every key clean: they freeze for a turn. Water Echo: they freeze even without every key clean.
//   Riptide (water): A S A S in a ripple raise a swell behind her; a moment later D alone sends it. She springs onto
//     her open grimoire on its crest and rides it across the floor, knees giving with the swell, arms out; leans into
//     it as it curls over the enemy, springs off as it breaks and lands home lightly. Its next turn comes later.
//     Wind Echo: every enemy's next turn comes later too.
//   Chain Spark (storm): R F E D in a quick burst; each key sends a spark running ahead to where the lightning will
//     strike. Then the bolt follows the path by itself, a hit each jump, and back to the first. With one enemy it
//     jumps down to the floor and back up into it. Frost Echo: each one it hits has its next turn pushed back.
//   Fire Lark (fire, her sixth element; the user: "I want her to know fire magic too if possible"): S W D F in a row.
//     A lark of rose-gold flame is built on her open book a piece a key (its heart, its wings, its tail, its head);
//     she throws it up, it flies to the enemy, circles it once in a ring of fire and bursts into a blossom of flame.
//     Keys in time: it burns. Wind Echo: two Burns at once. (Not the hero's fire: his is a blade's heat in blazing
//     sheets; hers is a living bird, pink and gold.)

Object.assign(MOVES, {
  hailbloom: {
    name: 'Hailbloom', who: 'mage', ranged: true, cost: 3, delay: 1.6, kind: 'cast', el: 'frost', noCut: true, all: true, seq: 'QWER', echo: 'frost', uses: 'water',
    // one steady row, evenly spaced (as Frost Lance's)
    qte: { groups: [[0, 1, 2, 3]] },
    hint: 'Ice flowers open over every enemy, then burst into hail.',
    note: 'Hits every enemy. If every key is clean, they are Frozen for a turn and a shelled enemy loses a plate.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'hold', 0.3]],
    blows: [
      { at: 0.9, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'hbA', 0.09], [0, 'hbAh', 0.04, 'in']] },
      { at: 1.26, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'hbB', 0.09], [0, 'hbBh', 0.04, 'in']] },
      { at: 1.62, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'hbC', 0.09], [0, 'hbCh', 0.04, 'in']] },
      { at: 1.98, input: 'r', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'hbD', 0.09], [0, 'hbDh', 0.04, 'in']] },
      // the flowers burst (the petals' shards), then the hail comes down on them
      { at: 2.5, input: 'auto', wt: 4, mag: 0.9, hbBurst: true, keys: [[-0.2, 'hbGrip', 0.12], [0, 'hbSnap', 0.05, 'in']] },
      { at: 2.94, input: 'auto', wt: 9, mag: 1.6, hbHail: true, sunder: 1, inflict: { id: 'frozen', n: 1 }, cleanOnly: true, twist: { water: { cleanOnly: false } },
        keys: [[-0.16, 'hbDrag', 0.2], [0, 'hbDown', 0.06, 'in'], [0.16, 'hbDownF', 0.12, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.16], [0.72, 'idle', 0.26]], end: 0.76,
  },
  riptide: {
    name: 'Riptide', who: 'mage', ranged: true, cost: 2, delay: 1, kind: 'cast', el: 'water', noCut: true, seq: 'ASASD', echo: 'water', uses: 'wind',
    // four keys in a ripple (Tidemend's water rhythm) raise the swell; D alone, a moment later, sends it
    qte: { groups: [[0, 1, 2, 3], [4]], style: 'ripple' },
    hint: 'She raises a wave and rides it into the targeted enemy.',
    note: "Hits the targeted enemy. The target's next turn comes later. Clean keys also break a plate off a shelled enemy.",
    prompt: a => (!a.blows[3].grade ? 'Press each key as the light lands on it' : !a.blows[4].grade ? 'Now D to send the wave' : ''),
    lead: [[0.14, 'gather', 0.14], [0.5, 'rtHold', 0.3]],
    blows: [
      { at: 0.86, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.08, 'rtA', 0.07], [0, 'rtAh', 0.04, 'in']] },
      { at: 1.18, input: 's', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.08, 'rtB', 0.07], [0, 'rtBh', 0.04, 'in']] },
      { at: 1.5, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.08, 'rtA', 0.07], [0, 'rtAh', 0.04, 'in']] },
      { at: 1.82, input: 's', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.08, 'rtB', 0.07], [0, 'rtBh', 0.04, 'in']] },
      // D: she crouches as the wave rears up behind her, drops the open book at her feet and springs onto the crest
      { at: 2.5, input: 'd', beat: true, wt: 0, wind: -0.36, sfx: 'rtSwell', keys: [[-0.3, 'rtWait', 0.14], [-0.1, 'rtCrouch', 0.2], [0, 'rtSend', 0.1, 'in'], [0.14, 'rtAir', 0.12, 'out']] },
      // the ride (RT_LAND before the crash she lands on the crest): knees taking it, arms out, carving low, rising,
      // leaning into it as it curls over; at the crash she springs off it, tucks, and lands home lightly
      { at: 3.52, input: 'auto', wt: 11, mag: 2.7, rtCrash: true, sunder: 1, push: { clean: 0.8, good: 0.4 }, twist: { wind: { pushAll: 0.5 } },          // (v0.87.3: was 0.4/0.2, wind 0.3)
     
        keys: [[-0.78, 'rtLand', 0.08, 'in'], [-0.64, 'rtRideA', 0.12], [-0.46, 'rtRideB', 0.17], [-0.28, 'rtRideC', 0.17], [-0.1, 'rtLean', 0.17],
          [0, 'rtKick', 0.1, 'out'], [0.15, 'rtTuck', 0.13], [0.31, 'rtReach', 0.15], [0.4, 'rtLand2', 0.07, 'in'], [0.54, 'rtWatch', 0.13], [0.68, 'rtWatchF', 0.12, 'out']] },
    ],
    tail: [[0.8, 'settle', 0.12], [1.0, 'idle', 0.2]], end: 0.84,
  },
  chainSpark: {
    name: 'Chain Spark', who: 'mage', ranged: true, cost: 3, delay: 1.2, kind: 'cast', el: 'storm', noCut: true, hops: true, seq: 'RFED', echo: 'storm', uses: 'frost',
    // a quick burst of four (Storm Lattice's layout); each key sends the spark ahead to the next place it will strike
    qte: { groups: [[0, 1, 2, 3]], style: 'burst' },
    hint: 'Lightning hits the targeted enemy, jumps to 2 other enemies, then comes back to the target.',
    note: '4 hits. With fewer enemies, extra jumps hit the target again. Clean keys also break a plate off a shelled enemy.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'csHold', 0.3]],
    blows: [
      { at: 0.86, input: 'r', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'csA', 0.08], [0, 'csAh', 0.05, 'in']] },
      { at: 1.16, input: 'f', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[0, 'csBh', 0.14, 'in']] },
      { at: 1.46, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[0, 'csCh', 0.14, 'in']] },
      { at: 1.76, input: 'd', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[0, 'csDh', 0.14, 'in']] },
      // the bolt down the path, by itself: hop k lands on the k-th enemy after the first (engine.js, the per-blow target)
      { at: 2.26, input: 'auto', from: 0, hop: 0, csHit: 0, wt: 3, mag: 0.85, twist: { frost: { push: { clean: 0.25, good: 0.12 } } }, keys: [[-0.2, 'csDraw', 0.1], [0, 'csFling', 0.05, 'in']] },
      { at: 2.38, input: 'auto', from: 1, hop: 1, csHit: 1, wt: 3, mag: 0.85, twist: { frost: { push: { clean: 0.25, good: 0.12 } } }, keys: [[0, 'csFlingB', 0.06]] },
      { at: 2.5, input: 'auto', from: 2, hop: 2, csHit: 2, wt: 3, mag: 0.85, twist: { frost: { push: { clean: 0.25, good: 0.12 } } }, keys: [[0, 'csFlingC', 0.06]] },
      { at: 2.7, input: 'auto', from: 3, hop: 0, csHit: 3, wt: 8, mag: 1.4, sunder: 1, twist: { frost: { push: { clean: 0.25, good: 0.12 } } },
        keys: [[-0.1, 'csPush', 0.06], [0, 'csPushF', 0.04, 'in'], [0.16, 'csPushH', 0.12, 'out']] },
    ],
    tail: [[0.34, 'settle', 0.16], [0.7, 'idle', 0.26]], end: 0.74,
  },
  fireLark: {
    name: 'Fire Lark', who: 'mage', ranged: true, cost: 3, delay: 1, kind: 'cast', el: 'fire', noCut: true, seq: 'SWDF', echo: 'fire', uses: 'wind',
    power: 1.25,          // (v0.80.0) far under Chain Spark (same cost); its Burn makes up the rest
    // one steady row of four, a piece of the bird each
    qte: { groups: [[0, 1, 2, 3]] },
    hint: 'A lark of fire grows on her book, circles the targeted enemy and bursts.',
    note: 'If no key is missed, the target is set on fire (Burn). Clean keys also break a plate off a shelled enemy.',
    lead: [[0.14, 'gather', 0.14], [0.5, 'flHold', 0.3]],
    blows: [
      { at: 0.82, input: 's', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'flA', 0.09], [0, 'flAh', 0.04, 'in']] },
      { at: 1.18, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'flB', 0.09], [0, 'flBh', 0.04, 'in']] },
      { at: 1.54, input: 'd', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'flC', 0.09], [0, 'flCh', 0.04, 'in']] },
      { at: 1.9, input: 'f', beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[-0.1, 'flD', 0.09], [0, 'flDh', 0.04, 'in']] },
      // she lifts the book and throws the lark up; it flies to the enemy and wraps it in a ring of fire (the first hit)
      { at: 2.86, input: 'auto', wt: 3, mag: 1.0, flWrap: true, twist: { wind: { inflict: { id: 'burn', n: 3 } } },
        keys: [[-0.64, 'flLift', 0.14], [-0.54, 'flToss', 0.08, 'in'], [-0.4, 'flTossF', 0.14, 'out'], [0, 'flWatch', 0.24]] },
      // it dives into the enemy and bursts into a blossom of flame
      { at: 3.36, input: 'auto', wt: 10, mag: 2.4, flBurst: true, sunder: 1, inflict: { id: 'burn', n: 3 },
        keys: [[-0.18, 'flPoint', 0.14], [0, 'flOpen', 0.05, 'in'], [0.16, 'flOpenF', 0.12, 'out']] },
    ],
    tail: [[0.42, 'settle', 0.16], [0.74, 'idle', 0.26]], end: 0.78,
  },
});
// (v0.89.1, plan 43) the poses of her first spells (js/moves.js), danced; poses only, every press and landing is where it was
{
  const put = (id, rows) => rows.forEach((k, i) => { if (k) MOVES[id].blows[i].keys = k; });
  put('wispBolts', [
    [[-0.2, 'wbA', 0.14], [0, 'wbAh', 0.07, 'in']], [[-0.09, 'wbB', 0.09], [0, 'wbBh', 0.07, 'in']], [[-0.09, 'wbC', 0.09], [0, 'wbCh', 0.08, 'in']],
    [[-0.06, 'wbW1', 0.06], [0, 'wbT1', 0.06, 'in']], [[-0.05, 'wbW2', 0.08], [0, 'wbT2', 0.05, 'in']], [[-0.08, 'wbW3', 0.11], [0, 'wbT3', 0.06, 'in'], [0.18, 'wbT3F', 0.14, 'out']],
  ]);
  put('mend', [
    [[-0.24, 'mnA', 0.18], [0, 'mnAh', 0.09, 'in']], [[0, 'mnBh', 0.04, 'in']], [[-0.1, 'mnG', 0.14], [0, 'mnUp', 0.09, 'in'], [0.22, 'mnOpen', 0.18, 'out']],
  ]);
  put('spiralWeave', [
    ['swA', 'swAh'], ['swB', 'swBh'], ['swC', 'swCh'], ['swD', 'swDh'], ['swE', 'swEh'],
  ].map(([x, y]) => [[-0.07, x, 0.07], [0, y, 0.07, 'in']]).concat([
    [[-0.14, 'swPull', 0.12], [0, 'swGo', 0.06, 'in'], [0.05, 'swK', 0.05]],
    [[0, 'swGo', 0.04, 'in'], [0.06, 'swK', 0.06]], [[0, 'swGo', 0.04, 'in'], [0.06, 'swK', 0.06]], [[0, 'swGo', 0.04, 'in'], [0.06, 'swK', 0.06]], [[0, 'swGo', 0.04, 'in']],
    [[-0.07, 'swTw', 0.14], [0, 'swOpen', 0.07, 'in'], [0.24, 'swOpenF', 0.18, 'out']],
  ]));
}
ARTS.mage.skills.push('hailbloom', 'riptide', 'chainSpark', 'fireLark');
Object.assign(LEARN.mage, { hailbloom: { lv: 8 }, riptide: { lv: 10 }, chainSpark: { lv: 12 }, fireLark: { lv: 14 } });

// ---------------------------------------------------------------- poses (page only)
// One more channel on all her poses: surf (1: the open grimoire lies under her feet, not in her hands; Riptide's ride,
// drawn by the mageBook hook below).
if (typeof MAGE_POSES !== 'undefined') (function () {
  Object.assign(MAGE_BASE, { surf: 0 });
  for (const n in MAGE_POSES) if (!('surf' in MAGE_POSES[n])) MAGE_POSES[n].surf = 0;
  const P = MAGE_POSES, m = (from, o) => Object.assign({}, MAGE_BASE, from, o);
  // Hailbloom: she conducts the bloom. The free hand scoops low under the book and flicks up and out with each key,
  // higher and wider each time, the book rising with it; on the last she is flung open, arms high and wide. Then the
  // fist drawn in to her chest, thrown down (the burst), raised once more and both hands swept down (the hail).
  P.hbA = m(P.hold, { rEx: -7, rEy: -17, rHx: -6, rHy: -22, lEx: 8, lEy: -16, lHx: 12, lHy: -16, lean: 0, tip: 2 });
  P.hbAh = m(P.hbA, { lEx: 11, lEy: -21, lHx: 18, lHy: -27, lean: 2, bf: 1, by: -32, tip: -2, look: 1 });
  P.hbB = m(P.hold, { rEx: -8, rEy: -19, rHx: -8, rHy: -25, lEx: 8, lEy: -18, lHx: 11, lHy: -19, lean: 0, bf: 1, by: -32 });
  P.hbBh = m(P.hbB, { rEx: -10, rEy: -22, rHx: -13, rHy: -29, lEx: 12, lEy: -24, lHx: 19, lHy: -31, lean: 1, bf: 0, by: -33, tip: -6, look: 1 });
  P.hbC = m(P.hold, { rEx: -7, rEy: -20, rHx: -6, rHy: -25, lEx: 8, lEy: -20, lHx: 10, lHy: -22, lean: -1, drop: 4, by: -33, tip: -2 });
  P.hbCh = m(P.hbC, { rEx: -11, rEy: -24, rHx: -14, rHy: -32, lEx: 12, lEy: -27, lHx: 20, lHy: -35, lean: 0, drop: 3, by: -35, bf: 1, tip: -10, look: 1 });
  P.hbD = m(P.hold, { rEx: -8, rEy: -22, rHx: -8, rHy: -28, lEx: 9, lEy: -23, lHx: 12, lHy: -27, lean: -1, drop: 4, by: -35, bf: 1, tip: -4 });
  P.hbDh = m(P.hbD, { rEx: -12, rEy: -27, rHx: -16, rHy: -36, lEx: 12, lEy: -30, lHx: 19, lHy: -40, lean: -1, drop: 3, by: -38, bx: 14, bf: 0, tip: -12, look: 1, glow: 1 });
  P.hbGrip = m(P.hold, { rEx: -9, rEy: -22, rHx: -10, rHy: -27, lEx: 6, lEy: -26, lHx: 6, lHy: -33, lean: -2, drop: 3, bx: 13, by: -37, tip: -8, look: 1 });
  P.hbSnap = m(P.hold, { rEx: -6, rEy: -16, rHx: -9, rHy: -19, lEx: 12, lEy: -18, lHx: 19, lHy: -16, lean: 2, drop: 4, bx: 16, by: -28, br: 12, tip: 2, look: 1 });
  P.hbDrag = m(P.hold, { rEx: -8, rEy: -20, rHx: -9, rHy: -26, lEx: 10, lEy: -24, lHx: 14, lHy: -31, lean: 0, drop: 3, bx: 15, by: -31, br: 0, tip: -6, look: 1 });
  P.hbDown = m(P.hold, { rEx: 0, rEy: -15, rHx: 4, rHy: -14, lEx: 12, lEy: -16, lHx: 20, lHy: -13, lean: 3, drop: 4, bx: 17, by: -24, br: 18, tip: 4, look: 1, glow: 1 });
  P.hbDownF = m(P.hbDown, { lHy: -10, glow: 0.6, palm: 0.5 });
  // Chain Spark: the book pointed at the enemies, the free hand on it crackling; each key a jab of that hand, up and
  // out, then low and out, along the zigzag; then the book drawn up and back, thrust out (the bolt), a recoil on each
  // jump, and both arms driven out for the last.
  P.csHold = m(P.hold, { rEx: 1, rEy: -15, rHx: 8, rHy: -17, lEx: 8, lEy: -19, lHx: 12, lHy: -21, bx: 12, by: -20, br: 4, drop: 3, lean: 1, glow: 0.9, palm: 1, look: 1, tip: 0 });
  P.csA = m(P.csHold, { lEx: 7, lEy: -21, lHx: 8, lHy: -24, lean: 0, tip: -2 });
  P.csAh = m(P.csHold, { lEx: 12, lEy: -26, lHx: 20, lHy: -32, lean: 2, tip: -8 });
  P.csB = m(P.csHold, { lEx: 7, lEy: -18, lHx: 9, lHy: -19, lean: 1 });
  P.csBh = m(P.csHold, { lEx: 13, lEy: -17, lHx: 21, lHy: -14, lean: 4, drop: 5, tip: 4 });
  P.csC = m(P.csHold, { lEx: 7, lEy: -21, lHx: 8, lHy: -25, lean: 0, tip: -2 });
  P.csCh = m(P.csHold, { lEx: 12, lEy: -27, lHx: 19, lHy: -34, lean: 2, tip: -10 });
  P.csD = m(P.csHold, { lEx: 7, lEy: -18, lHx: 9, lHy: -19, lean: 1 });
  P.csDh = m(P.csHold, { lEx: 13, lEy: -16, lHx: 21, lHy: -12, lean: 4, drop: 6, tip: 6 });
  P.csDraw = m(P.hold, { rEx: -8, rEy: -20, rHx: -9, rHy: -26, lEx: 4, lEy: -21, lHx: 3, lHy: -27, bx: 8, by: -33, br: -15, drop: 3, lean: -3, tip: -8, glow: 1, palm: 1 });
  P.csFling = m(P.hold, { rEx: 2, rEy: -17, rHx: 9, rHy: -20, lEx: 11, lEy: -21, lHx: 19, lHy: -23, bx: 19, by: -25, br: 14, drop: 5, lean: 5, tip: 0, look: 1, glow: 1, palm: 1 });
  P.csFlingB = m(P.csFling, { lean: 4, bx: 18, lHx: 17, lHy: -25, drop: 4 });
  P.csFlingC = m(P.csFling, { lean: 5, bx: 19, lHx: 19, lHy: -22, drop: 5 });
  P.csPush = m(P.csFling, { lean: 2, bx: 15, by: -28, lHx: 12, lHy: -29, drop: 4, tip: -4 });
  P.csPushF = m(P.csFling, { rEx: 3, rEy: -16, rHx: 10, rHy: -18, lEx: 12, lEy: -20, lHx: 21, lHy: -20, bx: 20, by: -24, br: 18, drop: 6, lean: 5, tip: 2 });
  P.csPushH = m(P.csPushF, { glow: 0.6, palm: 0.5 });
  // Riptide: the book held low like a bowl of water; rocking back toward the swell (the book swung up behind her) and
  // forward (swung down in front), deeper each time; then waiting, swaying with it. D: a deep crouch, and she springs,
  // arms thrown up, the open book under her feet (surf). On the crest: knees taking the landing in a wide stance, arms
  // out for balance, carving low, rising, leaning into it as it curls; she springs off it as it breaks, snatches the
  // book up in a tuck, reaches her legs down and lands lightly, then throws her hand after the wave.
  P.rtHold = m(P.hold, { rEx: -5, rEy: -14, rHx: 2, rHy: -15, lEx: 7, lEy: -14, lHx: 9, lHy: -16, bx: 8, by: -19, br: -10, drop: 3, lean: 0, glow: 0.9, palm: 0.6 });
  P.rtA = m(P.rtHold, { rEx: -9, rEy: -18, rHx: -10, rHy: -23, lEx: 4, lEy: -16, lHx: 2, lHy: -19, bx: 0, by: -27, br: -22, lean: -3, drop: 4, tip: -6 });
  P.rtAh = m(P.rtA, { lean: -4, bx: -2, by: -29, br: -28, rHx: -12, rHy: -25, tip: -8, glow: 1 });
  P.rtB = m(P.rtHold, { rEx: 1, rEy: -15, rHx: 7, rHy: -16, lEx: 10, lEy: -18, lHx: 17, lHy: -22, bx: 15, by: -21, br: 18, lean: 3, drop: 4, tip: 2, look: 1 });
  P.rtBh = m(P.rtB, { lean: 4, bx: 17, by: -20, br: 24, lHx: 19, lHy: -21, glow: 1 });
  P.rtWait = m(P.rtHold, { rEx: -3, rEy: -15, rHx: 3, rHy: -17, lEx: 9, lEy: -17, lHx: 14, lHy: -20, bx: 10, by: -21, br: 6, drop: 3, lean: 1, tip: -2, look: 1, glow: 0.9, palm: 0.8 });
  P.rtCrouch = m(P.rtHold, { rEx: -6, rEy: -11, rHx: -2, rHy: -6, lEx: 4, lEy: -11, lHx: 6, lHy: -6, bx: 2, by: -5, br: 0, bo: 1, drop: 6, lean: 3, tip: 6, look: 1, glow: 0.8, palm: 0.4 });
  P.rtSend = m(P.rtHold, { rEx: -6, rEy: -27, rHx: -8, rHy: -35, lEx: 9, lEy: -28, lHx: 12, lHy: -36, drop: 1, lean: 1, tip: -8, look: 1, glow: 0.35, palm: 0, surf: 1 });
  P.rtAir = m(P.rtSend, { rEx: -10, rEy: -22, rHx: -16, rHy: -25, lEx: 11, lEy: -22, lHx: 17, lHy: -24, drop: 3, lean: 0, tip: -4 });
  P.rtLand = m(P.rtAir, { drop: 6, lean: 2, rEx: -10, rEy: -15, rHx: -16, rHy: -16, lEx: 11, lEy: -16, lHx: 18, lHy: -17, tip: 3 });
  P.rtRideA = m(P.rtLand, { drop: 3, lean: -1, rEx: -10, rEy: -20, rHx: -17, rHy: -24, lEx: 11, lEy: -18, lHx: 18, lHy: -17, tip: -5 });
  P.rtRideB = m(P.rtLand, { drop: 5, lean: 2, rEx: -9, rEy: -22, rHx: -13, rHy: -30, lEx: 12, lEy: -15, lHx: 19, lHy: -12, tip: 1 });
  P.rtRideC = m(P.rtLand, { drop: 3, lean: 0, rEx: -11, rEy: -18, rHx: -18, rHy: -17, lEx: 10, lEy: -21, lHx: 17, lHy: -25, tip: -6, glow: 0.5 });
  P.rtLean = m(P.rtLand, { drop: 6, lean: 4, rEx: -10, rEy: -19, rHx: -17, rHy: -23, lEx: 12, lEy: -19, lHx: 21, lHy: -20, tip: 4, glow: 0.8, palm: 1 });
  P.rtKick = m(P.rtLand, { drop: 0, lean: -2, rEx: -8, rEy: -25, rHx: -10, rHy: -33, lEx: 8, lEy: -26, lHx: 11, lHy: -34, tip: -10, glow: 0.5, palm: 0.6 });
  P.rtTuck = m(P.hold, { drop: 4, lean: -1, rEx: -2, rEy: -14, rHx: 4, rHy: -17, lEx: 6, lEy: -15, lHx: 6, lHy: -19, bx: 5, by: -18, bo: 0, br: -10, tip: -6, look: 1, glow: 0.4, palm: 0, surf: 0 });
  P.rtReach = m(P.rtTuck, { drop: 1, lean: -1, rEx: -6, rEy: -16, rHx: -2, rHy: -18, lEx: 10, lEy: -19, lHx: 16, lHy: -22, bx: 1, by: -19, br: -14, tip: -4 });
  P.rtLand2 = m(P.rtReach, { drop: 4, lean: 2, lEx: 11, lEy: -15, lHx: 17, lHy: -14, tip: 4 });
  P.rtWatch = m(P.rtLand2, { drop: 2, lean: 3, rEx: 0, rEy: -14, rHx: 6, rHy: -16, lEx: 11, lEy: -21, lHx: 18, lHy: -26, bx: 9, by: -18, bo: 1, br: 0, tip: -2, glow: 0.9, palm: 1 });
  P.rtWatchF = m(P.rtWatch, { drop: 1, lHx: 19, lHy: -25, glow: 0.6, palm: 0.6 });
  // Fire Lark: the book floating open before her at her chest, the lark built on its pages; her free hand coaxes each
  // piece up (a scoop for the heart, arms spread for the wings, a sweep back for the tail, up high for the head). Then
  // the book raised over her head in both hands and thrown up and out (the lark leaves it), her hand following it; she
  // draws the hand in to her chest and flings it open as the lark bursts.
  P.flHold = m(P.hold, { bx: 14, by: -27, br: -4, glow: 1, palm: 0.6, look: 1 });
  P.flA = m(P.flHold, { lEx: 8, lEy: -17, lHx: 11, lHy: -19, rEx: -7, rEy: -17, rHx: -6, rHy: -21, tip: 2 });
  P.flAh = m(P.flA, { lEx: 11, lEy: -22, lHx: 16, lHy: -29, tip: -3, bf: 1 });
  P.flB = m(P.flHold, { lEx: 9, lEy: -20, lHx: 13, lHy: -23, rEx: -8, rEy: -19, rHx: -10, rHy: -24 });
  P.flBh = m(P.flB, { lEx: 13, lEy: -21, lHx: 21, lHy: -24, rEx: -11, rEy: -21, rHx: -17, rHy: -25, lean: 1, tip: -2 });
  P.flC = m(P.flHold, { lEx: 8, lEy: -18, lHx: 10, lHy: -20, br: -10 });
  P.flCh = m(P.flC, { lEx: 5, lEy: -20, lHx: 2, lHy: -25, br: -14, lean: -1, tip: -4, bf: 1 });
  P.flD = m(P.flHold, { lEx: 9, lEy: -21, lHx: 12, lHy: -25, by: -29 });
  P.flDh = m(P.flD, { lEx: 11, lEy: -27, lHx: 15, lHy: -35, by: -31, tip: -8, glow: 1 });
  P.flLift = m(P.hold, { rEx: -6, rEy: -24, rHx: -3, rHy: -32, lEx: 9, lEy: -27, lHx: 12, lHy: -35, bx: 6, by: -40, br: -6, drop: 2, lean: -2, tip: -10, look: 1, glow: 1, palm: 1 });
  P.flToss = m(P.hold, { rEx: 2, rEy: -20, rHx: 9, rHy: -25, lEx: 11, lEy: -23, lHx: 19, lHy: -28, bx: 18, by: -31, br: 12, drop: 4, lean: 4, tip: -4, look: 1, glow: 1, palm: 1 });
  P.flTossF = m(P.flToss, { lHx: 20, lHy: -26, drop: 3, lean: 3 });
  P.flWatch = m(P.hold, { rEx: 1, rEy: -15, rHx: 8, rHy: -17, lEx: 10, lEy: -20, lHx: 15, lHy: -25, bx: 12, by: -19, bo: 1, br: 0, drop: 2, lean: 2, glow: 0.8, palm: 0.8, look: 1, tip: -2 });
  P.flPoint = m(P.flWatch, { lEx: 7, lEy: -19, lHx: 8, lHy: -22, lean: 0, drop: 3, palm: 1, tip: 0 });
  P.flOpen = m(P.flWatch, { lEx: 13, lEy: -20, lHx: 22, lHy: -22, lean: 5, drop: 4, palm: 1, glow: 1, tip: 2 });
  P.flOpenF = m(P.flOpen, { lHx: 21, lHy: -23, palm: 0.6, glow: 0.6 });
})();

// Riptide's open grimoire under her feet (pose channel surf): her book, grown to a board's length, lying open with its
// pages up, seen from a low angle: the rose-plum cover's edge and gold corners underneath, the two pages rising from the
// spine in a shallow V, a line of writing on each, the ribbon marker streaming back. Drawn in place of the book in her
// hands, inside her own sprite (so it moves with her and takes her outline).
if (typeof mageBook === 'function' && typeof prPoly === 'function') {
  const mageBook0 = mageBook;
  // eslint-disable-next-line no-global-assign
  mageBook = function (G, p, R) {
    if (!(p.surf > 0.5)) return mageBook0(G, p, R);
    const y0 = 0.6, L = 11.5, ft = Math.sin((p.rib || 0)) * 0.8;
    // the cover's edge under the pages (its thickness), dark below
    prPart(); prPoly([{ x: -L - 0.5, y: y0 - 0.4 }, { x: L + 0.5, y: y0 - 0.4 }, { x: L - 0.2, y: y0 + 2.6 }, { x: -L + 0.2, y: y0 + 2.6 }], R.cover, 0.3);
    // the pages: two blocks rising from the spine to their outer edges
    prPart(); prPoly([{ x: -L + 0.6, y: y0 - 2.3 }, { x: -0.5, y: y0 - 0.9 }, { x: -0.5, y: y0 + 0.9 }, { x: -L + 0.8, y: y0 + 0.9 }], R.page, 0.2);
    prPart(); prPoly([{ x: 0.5, y: y0 - 0.9 }, { x: L - 0.6, y: y0 - 2.3 }, { x: L - 0.8, y: y0 + 0.9 }, { x: 0.5, y: y0 + 0.9 }], R.page, 0.2);
    prLine({ x: -L + 1.5, y: y0 - 2.1 }, { x: -1.2, y: y0 - 1.0 }, R.page.h, true); prLine({ x: 1.2, y: y0 - 1.0 }, { x: L - 1.5, y: y0 - 2.1 }, R.page.h, true);
    prLine({ x: -L + 2.5, y: y0 - 0.6 }, { x: -2.2, y: y0 + 0.1 }, R.cover.m, true); prLine({ x: 2.2, y: y0 + 0.1 }, { x: L - 2.5, y: y0 - 0.6 }, R.cover.m, true);
    prDot({ x: 0, y: y0 - 0.2 }, R.cover.d);
    for (const s of [-1, 1]) prDot({ x: s * (L - 0.2), y: y0 + 0.6 }, R.gold.l);
    // the ribbon marker, streaming back off the spine
    prPart(); prLine({ x: -0.2, y: y0 + 1.8 }, { x: -4, y: y0 + 2.6 + ft }, R.sash.l); prLine({ x: -4, y: y0 + 2.6 + ft }, { x: -7, y: y0 + 2.2 - ft }, R.sash.m);
  };
}

// ---------------------------------------------------------------- effects (page only)
if (typeof document !== 'undefined' && typeof MageFx !== 'undefined' && typeof ART !== 'undefined' && ART.mage) (function () {
  // (plan 17, Fire Lark) fire, her sixth element: its tones (her Echo's gem, her runes, her lights). Not the hero's
  // embers: a rose-gold fire, pink at the edge, gold and white at the heart, like her sash and her book's light.
  MFX.fire = ['#5c1440', '#d23c78', '#ff7894', '#ffd8a0', '#ffffff'];
  MFX_LIT.fire = [255, 170, 150];
  Object.assign(ECHO_TWIST, {
    hailbloom: "freezes even if a key isn't clean",
    riptide: "every enemy's next turn comes later",
    chainSpark: 'every enemy hit acts later',
    fireLark: 'sets two Burns at once',
  });
  const MS = MFX.storm, MW = MFX.water, MF = MFX.frost, ASH = MFX.ash, MR = MFX.fire;
  // the petals behind the flower's heart: a cooler, darker frost
  const FROST_BACK = ['#061820', '#0e4652', '#24808c', '#6cc8cc', '#c8f0f0'];
  const hitOk = q => !!q && (q.grade === 'clean' || q.grade === 'good');
  // a short slow-down and a push in on the biggest hit of each (the camera's own, view.js slowmo)
  const SLOW_P = { rate: 0.34, inT: 0.05, prep: 0.2, hit: 0.26, stop: 0.08, stopT: 0.03, outT: 0.36, zoom: 1.5, punch: 1.7, dark: 0.28 };
  const SLOW_WIDE = Object.assign({}, SLOW_P, { zoom: 1.2, punch: 1.32 });
  const slowIn = (V, at, x, y, ex, P = SLOW_P) => { V.slowmo = { t0: at - P.hit, P, x, y, ex }; };
  // packed pixels for drawing a field in one go (little-endian ABGR), with a see-through level
  const PKC = {};
  const pk = (hex, a = 1) => { const k = hex + a; if (PKC[k] !== undefined) return PKC[k]; const n = parseInt(hex.slice(1), 16); return (PKC[k] = ((Math.round(a * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); };
  const SCR = { cv: null, cx: null, w: 0, h: 0 };
  // buf: packed colours for the box (x0, y0, W, H), 0 for nothing
  function blit(q, x0, y0, W, H, buf) {
    if (!SCR.cv) SCR.cv = document.createElement('canvas');
    if (SCR.w < W || SCR.h < H) { SCR.w = Math.max(SCR.w, W); SCR.h = Math.max(SCR.h, H); SCR.cv.width = SCR.w; SCR.cv.height = SCR.h; SCR.cx = SCR.cv.getContext('2d'); }
    const img = SCR.cx.createImageData(W, H);
    new Uint32Array(img.data.buffer).set(buf);
    SCR.cx.putImageData(img, 0, 0);
    q.drawImage(SCR.cv, 0, 0, W, H, x0, y0, W, H);
  }

  // ---- sounds
  // (v0.56.0) these sounds are in js/sfx.js now, with the rest of the party's (heard in tools/sfx-lab.html)

  // ---------------------------------------------------------------- Hailbloom
  // An ice flower over each enemy (fixed where they stood as she began). Before any key a bud (a few closed petals)
  // swells out of frost gathering there; each key opens a ring of petals round it, wider each ring (a missed key's ring
  // never opens: a grey puff). On the burst the petals break off outward and drop as hail: chunks of ice that fall
  // with weight, hit, bounce once and break on the floor.
  const HB_RINGS = [{ n: 5, r: 3, L: 10, W: 4, up: 1.7 }, { n: 6, r: 6, L: 14, W: 5, up: 1.15 }, { n: 7, r: 10, L: 17, W: 6, up: 0.8 }, { n: 8, r: 14, L: 19, W: 6, up: 0.55 }]          // (v0.89.1, plan 43: half as big again);
  const HB_BUD = 0.62;          // when the buds begin, from the start of the move
  function hbCenter(V, u) { const A = V.artOf(u); const h = (A.tall || (A.hitY || 25) * 2) + 12, over = Math.max(0, h - 62); return { x: Math.round(u.x - Math.min(26, over * 1.5)), y: Math.round(u.y - h + over) }; }          // (v0.89.1, plan 43: over a tall one it was off the top of the screen: there it opens before its face)
  // the petals of one flower at its time: ring k opened K[k] (0..1); bud: how grown the bud is (0..1)
  function hbPetals(c, K, bud) {
    const out = [];
    // the bud: five small petals closed upright round the heart
    if (bud > 0) for (let i = 0; i < 5; i++) {
      const th = i / 5 * TAU + 0.3, op = 0.25 + 0.15 * (K[0] || 0);
      out.push({ th, x: c.x + Math.cos(th) * 1.5, y: c.y + Math.sin(th) * 0.6, dx: Math.cos(th) * op, dy: Math.sin(th) * 0.42 * op - 2, L: 5 * bud, W: 3, ring: -1 });
    }
    HB_RINGS.forEach((R, k) => {
      const o = K[k] || 0;
      if (o <= 0) return;
      const oe = easeOut(o);
      for (let i = 0; i < R.n; i++) {
        const th = i / R.n * TAU + k * 0.37 + 0.2, sp = 0.35 + 0.65 * oe, up = R.up + (1 - oe) * 1.6;
        out.push({ th, x: c.x + Math.cos(th) * R.r * oe, y: c.y + Math.sin(th) * R.r * 0.42 * oe, dx: Math.cos(th) * sp, dy: Math.sin(th) * 0.42 * sp - up, L: R.L * (0.45 + 0.55 * oe), W: R.W, ring: k });
      }
    });
    // back to front: the far petals of the outer rings first, the near ones of the outer rings last
    out.sort((p, r) => Math.sin(p.th) * (p.ring + 2) - Math.sin(r.th) * (r.ring + 2));
    return out;
  }
  function hbDrawFlower(q, c, K, bud, t, seed) {
    const P = hbPetals(c, K, bud);
    for (const p of P) {
      const back = Math.sin(p.th) < -0.15, ang = Math.atan2(p.dy, p.dx);
      mfxCrystal(q, p.x, p.y, ang, p.L, p.W, seed + Math.round(p.th * 10) + p.ring * 31, back ? FROST_BACK : MF, 0.25);
      // the heart sits over the far petals and under the near ones
      if (p === P.find(r => Math.sin(r.th) >= -0.15)) hbHeart(q, c, bud, t);
    }
    if (!P.some(r => Math.sin(r.th) >= -0.15)) hbHeart(q, c, bud, t);
  }
  // the flower's heart: three small crystals standing up out of it, a glint at the top of the tallest
  function hbHeart(q, c, bud, t) {
    if (bud <= 0) return;
    for (const [dx, L, a] of [[-1, 4, -1.85], [1, 4, -1.3], [0, 6, -1.57]]) mfxCrystal(q, c.x + dx, c.y + 1, a, L * bud, 3, 7 + dx, MF, 0.4);
    if (Math.floor(t * 6) % 4 === 0) fxPx(q, c.x, Math.round(c.y - 6 * bud), '#ffffff');
  }

  // ---- hail: chunks of ice. Each starts where a petal was as the flower bursts, pops up a little and falls under a
  // strong pull, timed to reach the enemy's body as the hail lands (hitT); it strikes the floor, bounces once (losing
  // most of its speed), breaks in two, and the halves lie there and melt away in quarters.
  const HAIL_G = 620;
  function hbChunk(q, x, y, s, f, T) {
    // a faceted lump of ice: dark rim, the face to the upper left lit, the other dim; turned by f (its tumble)
    const X = Math.round(x), Y = Math.round(y), flip = f % 2, tall = (f >> 1) % 2;
    for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) {
      const a = Math.abs(i) * (tall ? 1.2 : 0.85) + Math.abs(j) * (tall ? 0.85 : 1.2);
      if (a > s + 0.2) continue;
      const edge = a > s - 0.8, lit = flip ? i - j < 0 : i + j < 0;
      fxPx(q, X + i, Y + j, edge ? (lit ? T[1] : T[0]) : lit ? (i + j <= -s + 1 ? T[4] : T[3]) : T[2]);
    }
  }
  Object.assign(FX_KINDS, {
    // the petals snapping off as the flower bursts: each flies out along where it pointed, turning, and breaks up
    hbPetalFly(q, e, u, dt) {
      const P = hbPetals(e.c, e.K, 1), k = easeOut(clamp(dt / e.life, 0, 1));
      mfxQuarter(q, u < 0.5 ? 1 : 1 - (u - 0.5) * 2);
      for (const p of P) {
        const d = Math.hypot(p.dx, p.dy) || 1, ox = p.dx / d * 14 * k + Math.cos(p.th) * 6 * k, oy = p.dy / d * 10 * k + 30 * dt * dt * 10;
        const ang = Math.atan2(p.dy, p.dx) + (hash2(Math.round(p.th * 10), p.ring, 5) - 0.5) * 3 * k;
        mfxCrystal(q, p.x + ox, p.y + oy, ang, p.L * (1 - 0.6 * k), p.W, 3 + p.ring, Math.sin(p.th) < -0.15 ? FROST_BACK : MF, 0.25);
      }
      q.globalAlpha = 1;
    },
    hbHail(q, e, u, dt) {
      for (let i = 0; i < e.n; i++) {
        const h = j => hash2(i, j, e.seed), s = h(1) < 0.35 ? 4 : 3;
        const x0 = e.x + (h(2) - 0.5) * 26, y0 = e.y + (h(3) - 0.5) * 8, sh = e.hitT + (h(4) - 0.5) * 0.14 + (s > 2 ? -0.02 : 0.02);
        const vy = ((e.hy - y0) - 0.5 * HAIL_G * sh * sh) / sh, vx = (h(5) - 0.5) * 60 + (x0 - e.x) * 0.8;
        const floorY = e.floorY + Math.round((h(6) - 0.5) * 10), sF = (-vy + Math.sqrt(vy * vy + 2 * HAIL_G * (floorY - y0))) / HAIL_G;
        const f = Math.floor(dt * 14 + h(7) * 4);
        if (dt < sF) { hbChunk(q, x0 + vx * dt, y0 + vy * dt + 0.5 * HAIL_G * dt * dt, s, f, MF); continue; }
        // on the floor: a bounce, a burst of frost where it struck, then two halves lying there melting
        const vI = vy + HAIL_G * sF, vb = -0.26 * vI, s2 = dt - sF, sB = -2 * vb / HAIL_G, xF = x0 + vx * sF;
        if (s2 < 0.06) { fxPx(q, Math.round(xF) - 2, floorY - 1, MF[3]); fxPx(q, Math.round(xF) + 2, floorY - 1, MF[3]); fxPx(q, Math.round(xF) - 3, floorY, MF[2]); fxPx(q, Math.round(xF) + 3, floorY, MF[2]); }
        if (s2 < sB) { hbChunk(q, xF + vx * 0.35 * s2, floorY + vb * s2 + 0.5 * HAIL_G * s2 * s2, s, f, MF); continue; }
        const xR = xF + vx * 0.35 * sB, melt = clamp((dt - sF - sB - 0.25) / 0.45, 0, 1);
        if (melt >= 1) continue;
        mfxQuarter(q, Math.ceil((1 - melt) * 4) / 4);
        hbChunk(q, xR - 2, floorY - 1, s - 2, i, MF); hbChunk(q, xR + 2, floorY - 1, s - 2, i + 1, MF);
        q.globalAlpha = 1;
      }
    },
    // frost gathering into the bud: a ring of frost drawn in to where the flower will be
    hbGather(q, e, u, dt) {
      const T = MF;
      for (let i = 0; i < 14; i++) {
        const ph = (u * 1.3 + hash2(i, e.seed, 2)) % 1, r = (1 - ph) * (8 + hash2(i, e.seed, 3) * 10), a = hash2(i, e.seed, 4) * TAU + ph;
        if (ph < 0.15) continue;
        fxPx(q, Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * 0.6), ph > 0.75 ? T[4] : T[3]);
      }
    },
  });
  const HB = {
    act(V, a, t, due) {
      const S = a.p17 || (a.p17 = { flowers: V.F.living('enemy').map(u => ({ u, c: hbCenter(V, u) })) });
      HB.cur = a;
      const T0 = a.t0 + HB_BUD, burst = a.blows.find(b => b.def.hbBurst), hail = a.blows.find(b => b.def.hbHail);
      if (due('hb-bud', T0 - 0.25)) { Sfx.play('hbBud', T0 - 0.25 - t); for (const f of S.flowers) Fx.kind('hbGather', { x: f.c.x, y: f.c.y, t0: T0 - 0.25, life: 0.4, seed: f.u.id * 5 + 1 }); }
      if (burst && due('hb-burst', burst.L)) {
        const T = burst.L, k = mfxShare(a, T), K = mfxBuilt(a, T).map(x => (x >= 1 ? 1 : 0));
        Sfx.play('hbShatter', T - t);
        for (const f of S.flowers) {
          Fx.kind('hbPetalFly', { c: f.c, K, t0: T, life: 0.18 });
          Fx.ring({ x: f.c.x, y: f.c.y, t0: T, r0: 4, r1: 10 + 14 * k, ry: 0.5, life: 0.3, tones: [MF[4], MF[3], MF[1]] });
          V.lights.push({ x: f.c.x, y: f.c.y, r: 24 + 20 * k, col: MFX_LIT.frost, a: 0.12 + 0.22 * k, t0: T, life: 0.2 });
          const n = Math.round(3 + 2 * K.reduce((s, x) => s + x, 0)), A = V.artOf(f.u);
          if (hail) Fx.kind('hbHail', { x: f.c.x, y: f.c.y, hy: f.u.y - (A.hitY || 25), floorY: f.u.y + 2, hitT: hail.L - T, n, seed: f.u.id * 13 + 7, t0: T, life: hail.L - T + 1.4 });
        }
        if (hail) Sfx.play('hbHail', hail.L - 0.05 - t);
      }
      // the hail's slow-down, framing every flower
      if (hail && mfxShare(a, hail.L - 0.5) > 0 && due('hb-slow', hail.L - SLOW_WIDE.hit)) {
        const xs = S.flowers.map(f => f.u.x), mx = (Math.min(...xs) + Math.max(...xs)) / 2, ys = S.flowers.map(f => f.u.y);
        slowIn(V, hail.L, mx - 20, Math.min(...ys) - 40, mx, S.flowers.length > 1 ? SLOW_WIDE : SLOW_P);
      }
    },
    land(V, e) {
      const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, S = a.p17;
      if (!S) return;
      if (d.beat) {
        // a key: its ring opens on every flower (a ring of frost round each and a chime), or a grey puff
        const n = fightPresses(a).indexOf(b);
        for (const f of S.flowers) {
          if (hit) { Fx.ring({ x: f.c.x, y: f.c.y, t0: T, r0: 3, r1: HB_RINGS[n].r + 10, ry: 0.42, life: 0.3, tones: [MF[4], MF[3], MF[2]] }); V.lights.push({ x: f.c.x, y: f.c.y, r: 18 + n * 4, col: MFX_LIT.frost, a: g === 'clean' ? 0.24 : 0.14, t0: T, life: 0.2 }); }
          else Fx.sparks({ x: f.c.x, y: f.c.y, dx: 0, dy: -1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
        }
        if (hit) Sfx.play('hbPetal', 0.02, n);
        return;
      }
      const k = mfxShare(a, T), fz = k <= 0, us = [a.target].concat((e.splash || []).map(s => s.unit));
      if (d.hbBurst) for (const u of us) {
        // the petals' shards strike it
        const y = u.y - (V.of(u).art.hitY || 25);
        Fx.kind('shards', { x: u.x, y: y - 4, n: fz ? 4 : Math.round(6 + 8 * k), life: 0.45, t0: T, speed: 140, spread: 1.6, ang: -90, cols: [MF[0], MF[1], MF[2], MF[3], MF[4], MF[4]], floorY: u.y + 2 });
      }
      if (d.hbHail) {
        Sfx.play(fz ? 'runeBad' : 'frost');
        for (const u of us) {
          // frost thrown up where the hail strikes: crystals pushing up round its feet, a ring on the floor, mist
          // (v0.89.1, plan 43: crystals breaking up out of the floor in clusters, and the hail's splinters off its body)
          Fx.kind('iceField', { x: u.x + 2, y: u.y + 1, n: fz ? 2 : Math.round(4 + 6 * k), w: fz ? 8 : 12 + 16 * k, h: fz ? 7 : 12 + 14 * k, t0: T + 0.03, life: fz ? 0.8 : 1.25, seed: 5 + u.id });
          if (!fz) Fx.kind('wispFrost', { x: u.x - 3, y: u.y - (V.of(u).art.hitY || 25) - 4, a: Math.PI / 2, r: 16 + 16 * k, n: 10, t0: T, life: 0.6, seed: 9 + u.id });
          Fx.ring({ x: u.x, y: u.y, t0: T + 0.02, r0: 6, r1: 16 + 26 * k, life: 0.45, tones: [MF[4], MF[3], MF[1]] });
          if (!fz) Fx.kind('frostMist', { x: u.x, y: u.y, w: 18 + 30 * k, t0: T + 0.06, life: 1.2, seed: 7 + u.id });
          V.lights.push({ x: u.x, y: u.y - 20, r: 30 + 30 * k, col: MFX_LIT.frost, a: 0.08 + 0.2 * k, t0: T, life: 0.3 });
        }
        V.shake = { t0: T, amp: 1 + 4 * k, down: true, len: 0.32 };
        if (k > 0.6) HeroFx.flashes.push({ t0: T, life: 0.05, col: '#e8ffff', a: 0.12 * k });
      }
    },
    draw(q, t, V) {
      const a = HB.cur;
      if (!a || !a.p17) return;
      if (a.done && t > a.lastL + 0.1) { HB.cur = null; return; }
      const burst = a.blows.find(b => b.def.hbBurst);
      if (!burst || t >= burst.L) return;
      const T0 = a.t0 + HB_BUD, bud = easeOut(clamp((t - T0) / 0.25, 0, 1)), K = mfxBuilt(a, t);
      if (bud <= 0) return;
      a.p17.flowers.forEach((f, i) => hbDrawFlower(q, { x: f.c.x, y: f.c.y + (Math.floor(t * 4 + i) % 4 === 0 ? 1 : 0) }, K, bud, t, 11 + i * 3));
    },
  };

  // ---------------------------------------------------------------- Riptide
  // (v0.54, the user: "can we make the water wave animation sick as well? lol i want that to look less stiff!")
  // The wave is one living body of water. Its keys raise a swell behind her that breathes; on D it rears up and runs
  // under her, and she rides its crest on her open grimoire across the floor. As it goes it grows, its lip curls
  // forward over a dark hollow and throws spray off its tip, foam churns down its face and trails behind it on the
  // floor, and bands of light run up through the swell. At the enemy the lip plunges down over it: a heavy crash, a
  // body of white water thrown up and falling back in big drops, and the water running out across the floor.
  // Where she is comes from the wave (rtLift, ART.mage.liftOf): her feet stay on its crest wherever it carries her.
  const RT_LAND = 0.78, RT_HOME = 0.4;          // (round 3: the ride and the hop home trimmed, the move ~4 s)
  const rtTimes = a => { const D = a.blows[4].L, C = a.blows[5].L; return { D, C, land: C - RT_LAND, home: C + RT_HOME }; };
  const rtScale = a => 0.45 + 0.55 * a.blows.slice(0, 4).filter(hitOk).length / 4;
  // whether anything was built to ride (else she stays home and only a splash reaches it)
  const rtRides = (a, t) => mfxShare(a, Math.max(t, rtTimes(a).D + 0.001)) > 0;
  // the wave at time t: its crest (x, y), its floor (base), how far its lip has curled over (0..1), how far it has run
  // (trail), or null
  function rtWave(V, a, t) {
    const T = rtTimes(a), dir = V.dirOf(a.actor), hx = a.actor.x, hy = a.actor.y, K = mfxBuilt(a, t).slice(0, 4);
    const built = K.reduce((s, x) => s + x, 0), s = rtScale(a), en = a.target, A = V.artOf(en), sx = hx - dir * 12;
    const Hs = built > 0 ? (5 + 4.5 * built) * (1 + 0.07 * Math.sin(t * 5.5)) : 0;
    if (t < T.D) return Hs > 0.5 ? { x: sx, y: hy - Hs, base: hy, lip: 0.1 * built / 4, dir, trail: 0 } : null;
    if (!rtRides(a, t) || t >= T.C) return null;
    const HR = 20 + 8 * s, Hc = (26 + 0.45 * (A.hitY || 25)) * (0.75 + 0.25 * s), x1 = hx + dir * 5;
    if (t < T.land) {
      const k = clamp((t - T.D) / (T.land - T.D), 0, 1), e = smooth(k);
      return { x: lerp(sx, x1, e), y: hy - lerp(Math.max(Hs, 6), HR, easeOut(k)), base: hy, lip: lerp(0.1, 0.3, k), dir, trail: 0 };
    }
    const u = (t - T.land) / (T.C - T.land), e = 0.3 * u + 0.7 * u * u, x2 = en.x - dir * ((A.hitX || 5) + 10 + 0.45 * Hc);
    const H = lerp(HR, Hc, Math.pow(u, 1.2)) + 2.4 * Math.sin((t - T.land) * TAU / 0.5) * (1 - 0.6 * u), base = lerp(hy, en.y, e), x = lerp(x1, x2, e);
    return { x, y: base - H, base, lip: lerp(0.3, 1, Math.pow(u, 1.5)), dir, trail: Math.abs(x - x1) };
  }
  // its shape: the back slope (Bk long), the face (Fw, hollowing as it steepens: pf), the lip (radius R, thickness th,
  // curled over through tm radians)
  function rtGeom(W) {
    const H = Math.max(1, W.base - W.y), l1 = clamp(W.lip, 0, 1);
    return { H, Bk: 12 + H * 1.4, Fw: lerp(H * 1.15, H * 0.42, l1), pf: lerp(0.9, 2.1, l1), R: W.R || H * (0.16 + 0.16 * l1), th: 1.5 + H * 0.085, tm: W.tm || l1 * 3.0 };
  }
  // how high the body (not the lip) stands over its floor at x
  function rtTop(W, G, x) {
    const u = (x - W.x) * W.dir;
    if (u <= 0) { const k = -u / G.Bk; return k >= 1 ? 0 : G.H * Math.pow(1 - k * k, 0.75); }
    const k = u / G.Fw;
    return k >= 1 ? 0 : G.H * Math.pow(1 - k, G.pf);
  }
  // the lip's middle line at th (0 the crest .. G.tm): forward, over and down, its tip thrown on ahead
  const rtLipAt = (W, G, th) => ({ x: W.x + W.dir * G.R * (Math.sin(th) + 0.55 * th), y: W.y + G.R * (1 - Math.cos(th)) });
  // The wave, worked out as a mask (body, lip, the hollow under the lip) then shaded pixel by pixel: dark rim, deep water
  // low, lighter up the swell, the sheer face lit with light running up it, contour bands of light sliding up the back,
  // white foam broken along the crest and the lip, churning down the face, spilling down the back and trailing behind
  // it on the floor. Spray thrown off the lip's tip in ropes. fade: how see-through (quarters).
  function rtDrawWave(q, W, t, fade = 1) {
    const G = rtGeom(W), dir = W.dir, T = MW, f12 = Math.floor(t * 12), lip = W.lip;
    if (G.H < 2) return;
    const tip = rtLipAt(W, G, G.tm), trail = Math.min(70, W.trail || 0);
    const xa = W.x - dir * (G.Bk + trail + 3), xb = W.x + dir * (Math.max(G.Fw, (tip.x - W.x) * dir) + G.th + 8);
    const x0 = Math.floor(Math.min(xa, xb)), x1 = Math.ceil(Math.max(xa, xb)), y0 = Math.floor(W.y - G.th - 2), y1 = Math.ceil(W.base) + 2;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (w < 3 || h < 3 || w * h > 80000) return;
    const M = new Uint8Array(w * h), D = new Float32Array(w * h).fill(9), S = new Float32Array(w * h);
    // the body, column by column
    for (let x = 0; x < w; x++) { const top = rtTop(W, G, x0 + x + 0.5); if (top <= 0.4) continue; for (let y = Math.max(0, Math.round(W.base - top) - y0); y <= Math.round(W.base) - y0; y++) M[y * w + x] = 1; }
    // the lip: discs along its middle line, thinning to the tip; where it stands out of the body, it is lip
    if (G.tm > 0.05) for (let th = 0; th <= G.tm + 1e-6; th += 0.035) {
      const P = rtLipAt(W, G, th), r = G.th * (1 - 0.6 * th / Math.max(G.tm, 0.6)), nx = dir * Math.sin(th), ny = -Math.cos(th), R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const X = Math.round(P.x) + i, Y = Math.round(P.y) + j, x = X - x0, y = Y - y0;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const dx = X + 0.5 - P.x, dy = Y + 0.5 - P.y, d = Math.hypot(dx, dy) / r, k = y * w + x;
        if (d >= 1 || d >= D[k] || M[k] === 1) continue;
        D[k] = d; S[k] = (dx * nx + dy * ny) / r; M[k] = 2;
      }
    }
    // the hollow under the lip: in each row, between the face and the lip ahead of it
    if (lip > 0.45) for (let y = Math.max(0, Math.round(W.y) - y0 + 1); y < Math.min(h, Math.round(tip.y) - y0); y++) {
      let x = dir > 0 ? 0 : w - 1, seenB = false, start = -1;
      for (let n = 0; n < w; n++, x += dir) {
        const m = M[y * w + x];
        if (m === 1) { seenB = true; start = -1; continue; }
        if (!seenB) continue;
        if (m === 2) { if (start >= 0) for (let xx = start; xx !== x; xx += dir) M[y * w + xx] = 3; break; }
        if (start < 0) start = x;
      }
    }
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : M[y * w + x]), out = new Uint32Array(w * h), A = fade;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, m = M[i], X = x0 + x, Y = y0 + y, u = (X + 0.5 - W.x) * dir;
      if (!m) {
        // foam trailing behind on the floor (thinning further back), and white water churned up at the foot of the face
        const back = -u - G.Bk;
        if (Y >= W.base - 3 && Y <= W.base + 1 && back > 0 && back < trail * 0.7) {
          // the wake: lumps of foam left lying where it passed, shrinking away behind it
          const xs = W.x - dir * trail, al = (X + 0.5 - xs) * dir, j = Math.round(al / 7), cx = xs + dir * (j * 7 + (hash2(j, 5, 3) - 0.5) * 3), cy = W.base - 0.5 + (hash2(j, 6, 3) - 0.5) * 2;
          const r = (1.4 + 1.3 * hash2(j, 7, 3)) * (1 - back / (trail * 0.7)), dd = ((X + 0.5 - cx) / Math.max(r, 0.1)) ** 2 + ((Y + 0.5 - cy) / Math.max(r * 0.6, 0.1)) ** 2;
          if (r > 0.6 && dd < 1) out[i] = pk(Y + 0.5 < cy ? T[4] : T[3], A);
        }
        else if (lip > 0.5 && Y >= W.base - 1 && Y <= W.base && u > G.Fw - 2 && u < G.Fw + 3 + 4 * lip && hash2(X >> 1, Y, f12) < 0.55) out[i] = pk(T[4], A);
        continue;
      }
      const up = at(x, y - 1), dn = at(x, y + 1), lf = at(x - 1, y), rt = at(x + 1, y);
      let c;
      if (m === 3) c = ((u * 0.9 + Y * 0.6 + t * 34) % 9 + 9) % 9 < 1.3 ? T[2] : T[1];          // dark water seen through the hollow, light running across it
      else if (m === 2) {
        const s = S[i], d = D[i];
        if (!up && s > -0.3) c = hash2(X >> 1, Y >> 1, f12) < 0.55 ? T[4] : T[3];          // foam along its top
        else if (d > 0.8 && s <= 0) c = T[0];
        else c = s > 0.35 ? T[3] : s > -0.4 ? T[2] : T[1];
        if (d < 0.5 && hash2(X >> 1, Y >> 1, f12 + 7) < 0.12 * lip) c = T[4];          // churning inside it
      } else {
        const top = rtTop(W, G, X + 0.5), fr = top > 0 ? (W.base - Y) / top : 0, crest = u > -G.Bk * 0.28;
        const cr = Math.abs(u) < G.Bk * 0.2 + 2;
        if (up === 3 || lf === 3 || rt === 3) c = T[1];
        else if (!up) c = cr ? T[4] : T[3];
        else if (!at(x, y - 2) && cr && hash2(X >> 1, Y, f12) < 0.6) c = T[4];
        else if (Y >= Math.round(W.base)) c = T[1];
        else if (!lf || !rt) c = T[0];
        else {
          c = fr < 0.22 ? T[1] : fr < 0.3 ? ((X + Y) % 2 ? T[1] : T[2]) : fr > 0.86 ? T[3] : fr > 0.78 ? ((X + Y) % 2 ? T[2] : T[3]) : T[2];
          if (u > 0 && fr > 0.3) {
            // the sheer face, with light running up it
            c = ((u * 0.8 + (W.base - Y) - t * 40) % 8 + 8) % 8 < 1.2 ? T[3] : fr > 0.8 ? T[3] : T[2];
          } else if (u <= 0 && fr > 0.14 && fr < 0.9) {
            // bands of light sliding up the swell along its contours
            const ph = fr * 4 - t * 1.1 + u * 0.02;
            if (ph - Math.floor(ph) < 0.11) c = c === T[1] ? T[2] : T[3];
          }
          // foam: churning down the lower face, spilling down the back from the crest
          if (u > -G.Bk * 0.15 && fr < 0.42 && lip > 0.45 && hash2(X >> 1, Y >> 1, f12) < (0.42 - fr) * 2 * (lip - 0.35)) c = hash2(X, Y, f12) < 0.6 ? T[4] : T[3];
          if (u < 0 && crest && fr > 0.7 && hash2(X >> 1, Y >> 1, f12 >> 1) < (fr - 0.7) * 2.4) c = T[4];
        }
      }
      out[i] = pk(c, A);
    }
    blit(q, x0, y0, w, h, out);
    // spray thrown off the lip's tip (and blown back off the crest as it runs): short ropes of water arcing and falling
    if (lip > 0.3) {
      mfxQuarter(q, fade);
      for (let i = 0; i < 6; i++) {
        const per = 0.4, off = hash2(i, 7, 3) * per, cyc = Math.floor((t + off) / per), age = (t + off) % per, fromTip = i < 4;
        const P = fromTip ? tip : { x: W.x, y: W.y - 1 }, vx = (fromTip ? 1 : -1) * dir * (18 + 46 * hash2(i, cyc, 1)), vy = -(30 + 50 * hash2(i, cyc, 2)) * (fromTip ? 1 : 0.6);
        for (let sg = 0; sg < 4; sg++) {
          const a2 = age - sg * 0.014;
          if (a2 < 0) continue;
          const x = Math.round(P.x + vx * a2), y = Math.round(P.y + vy * a2 + 260 * a2 * a2);
          if (y > W.base) continue;
          fxPx(q, x, y, sg === 0 ? T[4] : sg === 1 ? T[3] : T[2]);
        }
      }
      q.globalAlpha = 1;
    }
  }
  // Where her feet are carried from her spot (art pixels), or null: up onto the crest in a hop, along on it, and off it
  // in a high arc home as it breaks.
  function rtLift(V, a, t) {
    const T = rtTimes(a);
    if (t < T.D || t >= T.home || !rtRides(a, t)) return null;
    const hx = a.actor.x, hy = a.actor.y, dir = V.dirOf(a.actor);
    const feet = tt => { const W = rtWave(V, a, tt); if (!W) return { x: hx, y: hy }; const G = rtGeom(W), fx = W.x - dir * 5; return { x: fx, y: W.base - rtTop(W, G, fx) + 1 }; };
    if (t < T.land) { const k = clamp((t - T.D) / (T.land - T.D), 0, 1), F = feet(T.land); return { x: (F.x - hx) * k, y: (F.y - hy) * k - 64 * k * (1 - k) }; }
    if (t < T.C) { const F = feet(t); return { x: F.x - hx, y: F.y - hy }; }
    const k = clamp((t - T.C) / RT_HOME, 0, 1), F = feet(T.C - 1e-3);
    return { x: (F.x - hx) * (1 - k), y: (F.y - hy) * (1 - k) - 110 * k * (1 - k) };
  }
  // the view: where her body goes, and the ride's own life on top of her keyed poses (knees giving with the swell,
  // arms seesawing for balance)
  ART.mage.liftOf = (p, v, t, a) => {
    if (!a || a.id !== 'riptide') return null;
    const V = View, td = V.dispTime(a, t), T = rtTimes(a);
    if (td > T.D - 0.12 && td < T.home + 0.3 && !rtRides(a, td) && fightPresses(a)[4].grade) { Object.assign(p, MAGE_POSES.rtWait, { surf: 0 }); return null; }          // (nothing built: she stays put)
    if (td < T.D - 0.44 && td > a.blows[3].L + 0.2) p.drop += Math.round(0.5 + 0.5 * Math.sin(td * 7));          // (waiting, swaying with the swell)
    const L = rtLift(V, a, td);
    if (!L) return null;
    if (td >= T.land && td < T.C) {
      const r = td - T.land, ph = r * TAU / 0.5, sw = Math.sin(r * TAU / 0.72) * 2.6;
      p.drop += Math.round(1 + Math.cos(ph)); p.lean += Math.round(Math.sin(ph) * 0.7);
      p.rHy -= sw; p.rEy -= sw * 0.5; p.lHy += sw; p.lEy += sw * 0.5;
    }
    return { x: Math.round(L.x), y: Math.round(L.y) };
  };
  // (round 3) The break, after the lip has plunged: no longer a column thrown straight up (it read as a pillar) but the
  // wave carrying on through it. A body of white water surges forward across the enemy and past it, its front leaning
  // over as it goes and its height falling away, until it is a sheet of foam sliding along the floor; spray is thrown
  // forward and down off its front in fat drops (lit on top), and it goes see-through as it spends itself.
  function rtSplash(q, e, s, t) {
    if (s > 0.85) return;
    const T = MW, k = e.k, sz = e.sz, dir = e.dir, f8 = Math.floor(t * 8), base = e.y;
    const xs = e.W ? e.W.x + dir * e.push * 0.6 : e.x - dir * 14, run = (26 + 58 * k) * sz;
    const xf = xs + dir * (8 + run * easeOut(clamp(s / 0.62, 0, 1))), xb = xs - dir * (8 + 10 * sz) + dir * run * 0.5 * clamp(s / 0.8, 0, 1);
    const Hs = (14 + 22 * k) * sz * (1 - easeIn(clamp(s / 0.66, 0, 1))) + 1.5, lean = (9 + 6 * k) * sz * (1 - clamp(s / 0.7, 0, 1));
    const len = Math.abs(xf - xb) || 1;
    // the surge's height at x (front steep, back long), and its front leaning forward with height
    const hAt = x => { const v = (x - xb) * dir / len; if (v <= 0 || v >= 1) return 0; return Hs * (v < 0.8 ? Math.pow(Math.sin(Math.PI / 2 * v / 0.8), 0.7) : Math.pow((1 - v) / 0.2, 0.6)); };
    const drops = [], n = Math.round(5 + 8 * k);
    for (let i = 0; i < n; i++) {
      const t0 = 0.02 + 0.22 * hash2(i, e.seed, 3), tt = s - t0;
      if (tt <= 0) continue;
      const hh = 0.4 + 0.6 * hash2(i, e.seed, 5), x0d = xs + dir * (8 + run * easeOut(clamp(t0 / 0.62, 0, 1))) + dir * lean * hh, y0d = base - Hs * hh;
      const vx = dir * (50 + 110 * hash2(i, e.seed, 1)) * sz, vy = -(20 + 70 * hash2(i, e.seed, 2) * (0.5 + 0.5 * k)) * sz;
      const x = x0d + vx * tt, y = y0d + vy * tt + 420 * tt * tt, r = (1.6 + 2 * hash2(i, e.seed, 4)) * (1 - tt / 0.7);
      if (y > base || r < 0.9) continue;
      drops.push([x, y, x - vx * 0.035, y - (vy + 840 * tt) * 0.035, r]);
    }
    let bx0 = Math.min(xb, xf + dir * (lean + 2)) - 3, bx1 = Math.max(xb, xf + dir * (lean + 2)) + 3, by0 = base - Hs - 4, by1 = base + 1;
    for (const [x, y, px, py, r] of drops) { bx0 = Math.min(bx0, x - r - 1, px - r - 1); bx1 = Math.max(bx1, x + r + 1, px + r + 1); by0 = Math.min(by0, y - r - 1, py - r - 1); }
    const x0 = Math.floor(bx0), y0 = Math.floor(by0), w = Math.ceil(bx1) - x0 + 1, h = Math.ceil(by1) - y0 + 1;
    if (w < 2 || h < 2 || w * h > 90000) return;
    const M = new Uint8Array(w * h), L = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const Y = y0 + y + 0.5, above = base - Y;
      if (above < -0.5) continue;
      for (let x = 0; x < w; x++) {
        // (each row slides forward by the lean, more near the top: an overhanging, breaking front)
        const X = x0 + x + 0.5, hx = hAt(X - dir * lean * Math.pow(clamp(above / Math.max(Hs, 1), 0, 1), 1.6)), rough = 1.2 * (hash2((x0 + x) >> 1, (y0 + y) >> 1, f8) - 0.5);
        if (above < hx + rough || (above < 1.6 && (X - xb) * dir > 0 && (X - xf) * dir < 4)) { M[y * w + x] = 1; L[y * w + x] = hx > 0 ? above / hx : 1; }
      }
    }
    for (const [x, y, px, py, r] of drops) {
      const R = Math.ceil(r) + 2, dx = x - px, dy = y - py, ll = dx * dx + dy * dy || 1;
      for (let j = Math.floor(Math.min(y, py) - R); j <= Math.ceil(Math.max(y, py) + R); j++) for (let i = Math.floor(Math.min(x, px) - R); i <= Math.ceil(Math.max(x, px) + R); i++) {
        const xx = i - x0, yy = j - y0;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const X = i + 0.5, Y = j + 0.5, k2 = clamp(((X - px) * dx + (Y - py) * dy) / ll, 0, 1), rr = r * (0.55 + 0.45 * k2), dd = Math.hypot(X - (px + dx * k2), Y - (py + dy * k2));
        if (dd < rr) { M[yy * w + xx] = 2; L[yy * w + xx] = (Y - (py + dy * k2)) / rr; }
      }
    }
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : M[y * w + x]), out = new Uint32Array(w * h), A = s < 0.22 ? 1 : s < 0.45 ? 0.75 : 0.5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, m = M[i];
      if (!m) continue;
      const X = x0 + x, Y = y0 + y, up = at(x, y - 1), dn = at(x, y + 1), edge = !up || !dn || !at(x - 1, y) || !at(x + 1, y);
      let c;
      if (m === 1) {
        // white water: foam on top and churning through it, blue water showing low and at the back
        const l = L[i], back = (X - xb) * dir / len;
        c = !up ? T[4] : l > 0.6 ? (hash2(X >> 1, Y >> 1, f8) < 0.65 ? T[4] : T[3]) : l > 0.25 ? (hash2(X >> 1, Y >> 1, f8 + 5) < 0.45 ? T[3] : T[2]) : back < 0.3 ? T[1] : T[2];
        if (edge && up && l < 0.5) c = T[1];
      } else c = !up ? T[4] : edge ? T[1] : L[i] < -0.3 ? T[3] : T[2];
      out[i] = pk(c, A);
    }
    blit(q, x0, y0, w, h, out);
  }
  FX_FLOOR.add('rtWaveUnder'); FX_FLOOR.add('rtRunoff');
  Object.assign(FX_KINDS, {
    // the wave, under the fighters (she rides on top of it)
    rtWaveUnder(q, e, u, dt, t) { const a = e.act, td = e.V.dispTime(a, t); if (td >= rtTimes(a).C) return; const W = rtWave(e.V, a, td); if (W) rtDrawWave(q, W, td, 1); },
    // water thrown up off the crest as a key builds it, or as she lands on it or springs off: tapering ropes arcing and falling
    rtSpray(q, e, u, dt) {
      const T = MW;
      for (let i = 0; i < e.n; i++) {
        const vx = (hash2(i, e.seed, 1) - 0.7) * 70 * e.dir, vy = -(50 + 60 * hash2(i, e.seed, 2));
        for (let s = 0; s < 5; s++) {
          const tt = dt - s * 0.014;
          if (tt < 0) continue;
          const x = Math.round(e.x + vx * tt), y = Math.round(e.y + vy * tt + 260 * tt * tt);
          if (y > e.base) continue;
          fxPx(q, x, y, s === 0 ? (u < 0.5 ? T[4] : T[3]) : s < 3 ? T[3] : T[2]);
        }
      }
    },
    // the crash: the lip pitching over and plunging down onto it as the wave falls in on itself, then the splash
    rtCrash(q, e, u, dt, t) {
      const W0 = e.W, dir = e.dir;
      if (W0 && dt < 0.2) {
        const c = easeIn(clamp(dt / 0.14, 0, 1)), G0 = rtGeom(W0), H0 = W0.base - W0.y, H = H0 * (1 - 0.45 * c);
        const W = { x: W0.x + dir * e.push * c, y: W0.base - H, base: W0.base, lip: 1, dir, trail: (W0.trail || 0) + e.push * c, R: lerp(G0.R, H * 0.5, c), tm: lerp(G0.tm, 3.1, c) };
        rtDrawWave(q, W, t, dt < 0.13 ? 1 : 1 - (dt - 0.13) / 0.07);
      }
      if (dt > 0.07) rtSplash(q, e, dt - 0.07, t);
    },
    // the water running out across the floor from under it: a sheet spreading out every way (flattened by the floor's
    // tilt), its edge a rolling band of foam; the sheet soaks away first, then the foam
    rtRunoff(q, e, u, dt, t) {
      const T = MW, s = dt - 0.1;
      if (s <= 0) return;
      const R = (12 + 60 * e.k) * e.sz * easeOut(clamp(s / 0.75, 0, 1)), ry = 0.3, band = 2 + 2 * e.k, f8 = Math.floor(t * 8);
      const aS = s < 0.2 ? 0.75 : s < 0.4 ? 0.5 : s < 0.6 ? 0.25 : 0, aR = s < 0.6 ? 1 : s < 0.8 ? 0.75 : s < 1.0 ? 0.5 : s < 1.15 ? 0.25 : 0;
      if (R < 2 || aR <= 0) return;
      const x0 = Math.floor(e.x - R - 1), y0 = Math.floor(e.y - R * ry - 1), w = Math.ceil(R * 2) + 3, h = Math.ceil(R * ry * 2) + 3, out = new Uint32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x0 + x, Y = y0 + y, d = Math.hypot((X + 0.5 - e.x) / R, (Y + 0.5 - e.y) / (R * ry));
        if (d > 1) continue;
        const fromRim = (1 - d) * R;
        if (fromRim < band) { if (hash2(X >> 1, Y, f8) < 0.7 - 0.25 * fromRim / band) out[y * w + x] = pk(fromRim < 1 ? T[3] : T[4], aR); else if (aS) out[y * w + x] = pk(T[2], aS); }
        else if (aS) out[y * w + x] = pk(hash2(X >> 1, Y, f8 >> 1) < 0.05 ? T[4] : (X + Y) % 3 ? T[2] : T[3], aS);
      }
      blit(q, x0, y0, w, h, out);
    },
  });
  const RT = {
    act(V, a, t, due) {
      const Tm = rtTimes(a), dir = V.dirOf(a.actor), rides = rtRides(a, t);
      if (due('rt-wave', a.t0 + 0.5)) Fx.kind('rtWaveUnder', { V, act: a, t0: a.t0 + 0.5, life: Tm.C - a.t0 + 2 });
      if (rides && due('rt-hop', Tm.D + 0.02)) Sfx.play('hop', Tm.D + 0.02 - t);
      if (rides && due('rt-land', Tm.land)) { Sfx.play('splash', Tm.land - t); Sfx.play('rtRush', Tm.land - t); const W = rtWave(V, a, Tm.land); if (W) Fx.kind('rtSpray', { x: W.x - dir * 4, y: W.y, base: W.base, n: 6, dir: -dir, seed: 3, t0: Tm.land, life: 0.4 }); }
      if (rides && due('rt-kick', Tm.C)) Sfx.play('hop', Tm.C - t);
      if (rides && due('rt-home', Tm.home)) { Sfx.play('step', Tm.home - t); Fx.dust({ x: a.actor.x - 6, y: a.actor.y, dir: -1, n: 2, t0: Tm.home }); Fx.dust({ x: a.actor.x + 6, y: a.actor.y, dir: 1, n: 2, t0: Tm.home }); }
      if (rides && due('rt-slow', Tm.C - SLOW_P.hit)) { const en = a.target; slowIn(V, Tm.C, en.x - dir * 40, en.y - 40, en.x); }
    },
    land(V, e) {
      const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, dir = V.dirOf(a.actor);
      if (d.beat) {
        const n = fightPresses(a).indexOf(b);
        if (n < 4) {
          // a key: the swell rises a step behind her, water thrown up off it
          // (v0.89.0, plan 42: the water sheet's gather) and a column of water rises up off the floor beside the swell, taller each key
          if (hit) { Sfx.play('rtRise', 0.02, n); const W = rtWave(V, a, T + 0.2); if (W) { Fx.kind('rtSpray', { x: W.x, y: W.y, base: W.base, n: 3 + n, dir, seed: n * 7 + 1, t0: T + 0.04, life: 0.45 }); Fx.kind('waterSpout', { x: W.x - dir * (10 + 4 * n), y: W.base, h: 18 + 7 * n, w: 3 + (n >> 1), t0: T, life: 0.5, seed: 31 + n }); } }
        } else if (hit) Fx.ring({ x: a.actor.x - dir * 20, y: a.actor.y, t0: T, r0: 6, r1: 26, life: 0.35, tones: [MW[4], MW[3], MW[1]] });
        return;
      }
      if (!d.rtCrash) return;
      // the crash over it
      const k = mfxShare(a, T), en = a.target, A = V.artOf(en), rides = rtRides(a, T), W = rides ? rtWave(V, a, T - 1e-3) : null;
      Sfx.play(rides ? 'rtCrash' : 'splash');
      const sz = rides ? 1 : 0.4, push = W ? Math.max(4, (en.x - W.x) * dir * 0.7) : 0;
      Fx.kind('rtCrash', { x: en.x, y: en.y, W, push, k: rides ? k : 0.2, sz, dir, seed: 5, t0: T, life: 1.0 });
      Fx.kind('rtRunoff', { x: en.x + dir * 14, y: en.y + 1, k: rides ? k : 0.2, sz, seed: 9, t0: T, life: 1.3 });
      // (v0.89.0, plan 42: the water sheet's last row) what is left: a puddle with ripples running out across it
      Fx.kind('waterPuddle', { x: en.x + dir * 8, y: en.y + 1, rx: (18 + 26 * (rides ? k : 0.2)) * sz + 6, t0: T + 0.6, life: 1.6, seed: 11 });
      Fx.ring({ x: en.x, y: en.y, t0: T + 0.08, r0: 8, r1: 20 + 34 * k * sz, life: 0.45, tones: [MW[4], MW[3], MW[1]] });
      V.lights.push({ x: en.x, y: en.y - 24, r: (40 + 40 * k) * sz, col: MFX_LIT.water, a: (0.1 + 0.22 * k) * sz, t0: T, life: 0.5 });
      V.shake = { t0: T + 0.06, amp: (1.5 + 4.5 * k) * sz, dir, down: true, len: 0.36 };
      if (rides && k > 0.6) HeroFx.flashes.push({ t0: T + 0.06, life: 0.05, col: '#e0f0ff', a: 0.12 * k });
      void A;
    },
  };

  // ---------------------------------------------------------------- Chain Spark
  // Where the lightning goes: hop k strikes the k-th enemy standing after the first (as the engine works it out),
  // and the last goes back to the first. When it strikes the one it struck just before (one enemy, or two), it
  // goes down to the floor beside it first and comes back up into it. Each node: what it strikes (u, hit), the
  // floor point if any, and where its key stands.
  function csNodes(V, a) {
    if (a.p17n) return a.p17n;
    const L = V.F.living('enemy'), first = a.hop0 || a.target, i0 = Math.max(0, L.indexOf(first)), n = L.length, out = [];
    let prev = null;
    a.blows.filter(b => b.def.csHit != null).forEach((b, k) => {
      const u = n ? L[(i0 + b.def.hop) % n] : first, A = V.artOf(u), hit = { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) };
      const floor = prev === u ? { x: Math.round(u.x + [-40, -40, -24, -56][k % 4]), y: u.y + 2 } : null;
      // the key: just in front of the enemy, below its chest (clear of its name over its head), or just below the floor point
      const key = floor ? { x: floor.x, y: floor.y + 14 } : { x: u.x - (A.hitX || 5) - 20, y: u.y - (A.hitY || 25) + 12 };
      out.push({ u, hit, floor, key, to: floor || hit });
      prev = u;
    });
    return (a.p17n = out);
  }
  // A bolt of lightning from (x0, y0) to (x1, y1): a jagged channel split again and again at hashed points, a white
  // core (w: 1 thin, 2 a strike, 3 the last), a deep rim; branches forking off it, each thinner, ending in a tip.
  function csPath(x0, y0, x1, y1, seed, rough = 0.22) {
    let P = [[x0, y0], [x1, y1]], disp = Math.hypot(x1 - x0, y1 - y0) * rough, lvl = 0;
    while ((Math.hypot(x1 - x0, y1 - y0) / (P.length - 1)) > 5 && lvl < 6) {
      const N = [P[0]];
      for (let i = 0; i < P.length - 1; i++) {
        const p = P[i], r = P[i + 1], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy) || 1, h = (hash2(seed, lvl * 97 + i, 7) - 0.5) * 2 * disp;
        N.push([(p[0] + r[0]) / 2 - dy / l * h, (p[1] + r[1]) / 2 + dx / l * h], r);
      }
      P = N; disp *= 0.5; lvl++;
    }
    return P;
  }
  function csBolt(q, x0, y0, x1, y1, seed, w, T, br, upto = 1) {
    const P = csPath(x0, y0, x1, y1, seed), n = Math.max(1, Math.round((P.length - 1) * upto));
    for (let i = 0; i < n; i++) {
      const [ax, ay] = P[i], [bx, by] = P[i + 1], A = [Math.round(ax), Math.round(ay)], B = [Math.round(bx), Math.round(by)];
      if (w >= 2) { skLine(q, A[0], A[1] - 1, B[0], B[1] - 1, T[1]); skLine(q, A[0], A[1] + 1, B[0], B[1] + 1, T[1]); skLine(q, A[0] - 1, A[1], B[0] - 1, B[1], T[1]); skLine(q, A[0] + 1, A[1], B[0] + 1, B[1], T[1]); }
      if (w >= 3) { skLine(q, A[0] + 1, A[1], B[0] + 1, B[1], T[3]); skLine(q, A[0], A[1] + 1, B[0], B[1] + 1, T[2]); }
      skLine(q, A[0], A[1], B[0], B[1], w >= 2 ? T[4] : T[3]);
    }
    // the forks: from hashed points along it, out at an angle, a third to a fifth as long, each maybe forking once more
    const L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    for (let j = 0; j < br; j++) {
      const i = 1 + Math.floor(hash2(seed, j, 11) * (n - 1));
      if (i >= n) continue;
      const [sx, sy] = P[i], sd = hash2(seed, j, 12) < 0.5 ? -1 : 1, a2 = ang + sd * (0.5 + 0.5 * hash2(seed, j, 13)), l2 = L * (0.18 + 0.16 * hash2(seed, j, 14));
      const ex = sx + Math.cos(a2) * l2, ey = sy + Math.sin(a2) * l2, Q = csPath(sx, sy, ex, ey, seed * 3 + j, 0.3);
      for (let m = 0; m < Q.length - 1; m++) skLine(q, Math.round(Q[m][0]), Math.round(Q[m][1]), Math.round(Q[m + 1][0]), Math.round(Q[m + 1][1]), m < Q.length / 2 && w >= 2 ? T[3] : T[2]);
      if (w >= 2 && l2 > 14 && hash2(seed, j, 15) < 0.6) {
        const k2 = Math.floor(Q.length / 2), a3 = a2 - sd * 0.7, l3 = l2 * 0.45, R = csPath(Q[k2][0], Q[k2][1], Q[k2][0] + Math.cos(a3) * l3, Q[k2][1] + Math.sin(a3) * l3, seed * 5 + j, 0.3);
        for (let m = 0; m < R.length - 1; m++) skLine(q, Math.round(R[m][0]), Math.round(R[m][1]), Math.round(R[m + 1][0]), Math.round(R[m + 1][1]), T[2]);
      }
    }
  }
  // a node the spark has reached in time: a knot of static where it will strike, a bright heart and three little arcs
  // jumping round it (a new shape every other frame)
  function csKnot(q, x, y, t, i, T) {
    const f = Math.floor(t * 15);
    q.fillStyle = T[1]; q.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    q.fillStyle = T[3]; q.fillRect(Math.round(x) - 1, Math.round(y) - 2, 3, 5); q.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 3);
    fxPx(q, Math.round(x), Math.round(y), T[4]);
    for (let j = 0; j < 3; j++) {
      const a = hash2(i, j, f) * TAU, r = 4 + hash2(j, i, f) * 4;
      csBolt(q, x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r, i * 31 + j + f * 7, 1, T, 0);
    }
  }
  // (v0.54) the keys come in one quick burst, before any bolt: each key's spark leaves the node before it as that key's
  // moment comes round (the first, a quarter of a second ahead) and reaches its own node on the key
  const csLeadAt = (a, k) => { const P = fightPresses(a); return k ? P[k - 1].L : P[0].L - 0.24; };
  const CS = {
    // the points of the path: where each leg starts (her book for the first), as the leader and the bolt see it
    from(V, a, k, t) { return k ? csNodes(V, a)[k - 1].hit : mageCrystalAt(V, a, t); },
    act(V, a, t, due) {
      CS.cur = a;
      const N = csNodes(V, a), P = fightPresses(a), H = a.blows.filter(b => b.def.csHit != null);
      P.forEach((b, k) => { const T0 = csLeadAt(a, k); if (due('cs-lead' + k, T0)) Sfx.play('csLead', T0 - t); });
      H.forEach((b, k) => {
        if (due('cs-bolt' + k, b.L - 0.04)) Sfx.play(hitOk(a.blows[b.def.from]) ? 'csBolt' : 'zap', b.L - 0.04 - t);
        // a floor bounce: the bolt strikes the floor first (a scorch and a crack), then comes back up
        const nd = N[k];
        if (nd.floor && due('cs-floor' + k, b.L - 0.03)) {
          const ok = hitOk(a.blows[b.def.from]);
          Fx.kind('crack', { x: nd.floor.x, y: nd.floor.y, r: ok ? 14 : 8, n: ok ? 4 : 2, life: 0.8, t0: b.L - 0.03, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
          Fx.sparks({ x: nd.floor.x, y: nd.floor.y - 2, dx: 0, dy: -1, n: ok ? 7 : 3, speed: 120, t0: b.L - 0.03, tones: ok ? [MS[4], MS[3], MS[2]] : ASH.slice(2) });
          V.lights.push({ x: nd.floor.x, y: nd.floor.y - 6, r: 24, col: MFX_LIT.storm, a: ok ? 0.2 : 0.06, t0: b.L - 0.03, life: 0.12 });
        }
      });
      const last = H[H.length - 1];
      if (last && mfxShare(a, last.L - 0.5) > 0 && due('cs-slow', last.L - SLOW_P.hit)) { const u = N[N.length - 1].u; slowIn(V, last.L, u.x - 40, u.y - 40, u.x); }
    },
    land(V, e) {
      const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, N = csNodes(V, a);
      if (d.beat) {
        // a key: the spark locks onto that node (a snap of light there), or sputters out grey
        const k = fightPresses(a).indexOf(b), nd = N[k], at = nd.to;
        if (hit) { Sfx.play('csLock', 0.01); Fx.ring({ x: at.x, y: at.y, t0: T, r0: 3, r1: 14, ry: 0.8, life: 0.24, tones: [MS[4], MS[3], MS[2]] }); V.lights.push({ x: at.x, y: at.y, r: 24, col: MFX_LIT.storm, a: g === 'clean' ? 0.26 : 0.14, t0: T, life: 0.16 }); }
        else Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) });
        return;
      }
      if (d.csHit == null) return;
      // a jump strikes: violet sparks thrown off it, a crack under it on the last
      const nd = N[d.csHit], c = V.contactAt(a), last = d.csHit === N.length - 1, src = a.blows[d.from], ok = hitOk(src), k = last ? mfxShare(a, T) : ok ? 1 : 0;
      Fx.sparks({ x: c.x, y: c.y, dx: -V.dirOf(a.actor) * 0.2, dy: -0.6, n: ok ? (last ? 16 : 8) : 3, speed: last ? 200 : 140, t0: T, tones: ok ? [MS[4], MS[3], MS[2]] : ASH.slice(2) });
      V.lights.push({ x: c.x, y: c.y, r: last ? 50 : 30, col: MFX_LIT.storm, a: ok ? (last ? 0.32 : 0.2) : 0.06, t0: T, life: 0.14 });
      if (last) {
        const u = a.target;
        // (v0.89.0, plan 42: the storm sheet) the last strike bursts out of the floor in violet and leaves sparks crawling on it
        if (k > 0) Fx.kind('stormBurst', { x: u.x, y: u.y, k: 0.6 * k, t0: T, life: 0.45, seed: 29 });
        Fx.kind('stormCrawl', { x: u.x, y: u.y + 1, r: 16 + 32 * k, k, t0: T + 0.05, life: 1.2, seed: 31 });
        Fx.ring({ x: u.x, y: u.y, t0: T, r0: 6, r1: 16 + 30 * k, life: 0.42, tones: [MS[4], MS[3], MS[1]] });
        if (k > 0.5) HeroFx.flashes.push({ t0: T, life: 0.05, col: '#f0eaff', a: 0.15 * k });
        V.shake = { t0: T, amp: 1.5 + 4 * k, down: true, len: 0.32 };
        Sfx.play('storm', 0.01);
      }
      void nd;
    },
    draw(q, t, V) {
      const a = CS.cur;
      if (!a) return;
      if (a.done && t > a.lastL + 0.3) { CS.cur = null; return; }
      const N = csNodes(V, a), P = fightPresses(a), H = a.blows.filter(b => b.def.csHit != null), f = Math.floor(t * 15);
      const strokeT = H.length ? H[0].L - 0.04 : 1e9;
      // the leader: from each point to the next, a step at a time, faint; it waits there, dim and flickering, until
      // the bolt follows it (a missed key's leg goes grey and breaks up)
      P.forEach((b, k) => {
        const T1 = b.L, T0 = csLeadAt(a, k);
        if (t < T0 || t > strokeT + 0.02) return;
        const from = CS.from(V, a, k, k ? t : T0), to = N[k].to, done = b.grade !== null && b.at !== null && t >= b.at, ok = hitOk(b);
        const step = Math.min(1, Math.floor(clamp((t - T0) / (T1 - T0), 0, 1) * 7) / 6);
        if (done && !ok) {
          const u = clamp((t - b.at) / 0.25, 0, 1);
          if (u >= 1) return;
          mfxQuarter(q, 1 - u); csBolt(q, from.x, from.y, to.x, to.y, 300 + k, 1, ASH, 0, 1); q.globalAlpha = 1; return;
        }
        const T = done ? [MS[0], MS[1], MS[2], MS[2], MS[3]] : MS;
        if (done && (f + k) % 3 === 0) return;          // (waiting, it flickers)
        mfxQuarter(q, done ? 0.5 : 0.75);
        csBolt(q, from.x, from.y, to.x, to.y, 300 + k * 13 + (done ? 0 : f >> 1), 1, T, done ? 0 : 1, done ? 1 : step);
        q.globalAlpha = 1;
        if (!done && step < 1) {
          // the leader's tip: a hot point where it has got to
          const Pp = csPath(from.x, from.y, to.x, to.y, 300 + k * 13 + (f >> 1)), tip = Pp[Math.max(0, Math.round((Pp.length - 1) * step))];
          fxPx(q, Math.round(tip[0]), Math.round(tip[1]), MS[4]); fxPx(q, Math.round(tip[0]) + 1, Math.round(tip[1]), MS[3]); fxPx(q, Math.round(tip[0]), Math.round(tip[1]) - 1, MS[3]);
        }
      });
      // the knots of static where the leader locked on, until the bolt arrives there
      P.forEach((b, k) => { if (hitOk(b) && b.at !== null && t >= b.at && t < H[k].L - 0.03) csKnot(q, N[k].to.x, N[k].to.y, t, k, MS); });
      // the bolt: each leg flashes in as its hit comes, white-hot a moment, then hangs and flickers out
      H.forEach((b, k) => {
        const t0 = b.L - 0.05, ok = hitOk(a.blows[b.def.from]), last = k === H.length - 1;
        if (t < t0 || t > b.L + (last ? 0.3 : 0.2)) return;
        const grow = clamp((t - t0) / 0.03, 0, 1), age = t - b.L, from = CS.from(V, a, k, Math.min(t, b.L)), nd = N[k];
        const T = ok ? MS : [ASH[0], ASH[1], ASH[2], ASH[3], ASH[3]], w = !ok ? 1 : last ? 3 : 2, seed = 500 + k * 17 + (f >> 1);
        if (age > 0.08 && (f + k) % 2) return;          // (hanging, it flickers in steps)
        if (age > 0.08) mfxQuarter(q, age > (last ? 0.2 : 0.14) ? 0.25 : 0.5);
        if (nd.floor) {
          // down to the floor beside it, and back up into it
          csBolt(q, from.x, from.y, nd.floor.x, nd.floor.y, seed, w, T, ok ? 2 : 0, grow);
          if (grow >= 1) csBolt(q, nd.floor.x, nd.floor.y, nd.hit.x, nd.hit.y, seed + 7, w, T, ok ? 1 : 0, clamp((t - t0 - 0.03) / 0.02, 0, 1));
        } else csBolt(q, from.x, from.y, nd.hit.x, nd.hit.y, seed, w, T, ok ? (last ? 4 : 2) : 0, grow);
        // the last: a second channel beside the first, and the strike's white heart
        if (last && ok && age < 0.12) { csBolt(q, from.x, from.y - 3, nd.hit.x, nd.hit.y, seed + 99, 1, T, 1, grow); q.fillStyle = MS[4]; q.fillRect(Math.round(nd.hit.x) - 2, Math.round(nd.hit.y) - 2, 5, 5); }
        q.globalAlpha = 1;
      });
    },
  };

  // ---------------------------------------------------------------- Fire Lark
  // (v0.54, the user: "I want her to know fire magic too if possible") Her fire is a living thing, not a blade's heat:
  // a lark of rose-gold flame. It is one body of fire (skBlaze, her own colours: white and gold at the heart, peach,
  // then rose and plum at the edge), wispy at the top, never sparks or separate flames. Each key builds a piece of it
  // on her open book: its heart (the body), its wings, its tail, its head (and the bright bead of its eye); a missed
  // key's piece never forms. She throws it up off the book; it flies in an arc with big uneven wingbeats, circles the
  // enemy once in a rising ring of fire (the ring's far side drawn behind the enemy, its near side in front), dives in,
  // and bursts into a blossom of flame behind and round it.
  const FL_PAL = blazePal([[0.9, '#ffffff', 1], [0.72, '#fff0b4', 1], [0.52, '#ffbe78', 1], [0.34, '#ff7894', 0.95], [0.2, '#d23c78', 0.78], [0.11, '#5c1440', 0.5]]);
  const flTimes = a => { const W = a.blows[4].L, B = a.blows[5].L; return { launch: W - 0.56, wrap: W, dive: B - 0.13, burst: B }; };
  // how built each piece is (heart, wings, tail, head), and the whole
  const flBuilt = (a, t) => { const K = mfxBuilt(a, t); return { K: [K[0] || 0, K[1] || 0, K[2] || 0, K[3] || 0], all: K.reduce((s, x) => s + x, 0) / 4 }; };
  // where the lark is at t: { x, y, ang (its heading), flap (-1 down .. 1 up), sc, front (in front of the enemy) }, or null
  function flLark(V, a, t) {
    const T = flTimes(a), dir = V.dirOf(a.actor), en = a.target, A = V.artOf(en), hY = A.hitY || 25, hX = A.hitX || 5, B = flBuilt(a, t);
    if (t >= T.burst || B.all <= 0) return null;
    const sc = (0.75 + 0.25 * B.all) * 2.2;
    // perched on the open pages, fluttering
    const perch = tt => { const c = mageCrystalAt(V, a, tt); return { x: c.x + dir * 9, y: c.y - 9 + Math.round(Math.sin(tt * 4) * 1) }; };
    // big strokes: a fast downstroke, a slow recovery
    const beat = (tt, hz) => { const ph = (tt * hz) % 1; return ph < 0.32 ? 1 - 2 * smooth(ph / 0.32) : -1 + 2 * smooth((ph - 0.32) / 0.68); };
    const ang0 = dir > 0 ? 0 : Math.PI;
    if (t < T.launch) { const P = perch(t); return { x: P.x, y: P.y, ang: ang0 - dir * 0.15, flap: 0.25 + 0.55 * beat(t, 1.6), sc, front: true }; }
    const P1 = { x: en.x - dir * (hX + 22), y: en.y - hY - 2 }, E = { x: en.x, y: en.y - hY };
    if (t < T.wrap) {
      const P0 = perch(T.launch), C = { x: (P0.x + P1.x) / 2, y: Math.min(P0.y, P1.y) - 46 }, u = Math.pow((t - T.launch) / (T.wrap - T.launch), 1.25);
      const bz = s => ({ x: (1 - s) * (1 - s) * P0.x + 2 * s * (1 - s) * C.x + s * s * P1.x, y: (1 - s) * (1 - s) * P0.y + 2 * s * (1 - s) * C.y + s * s * P1.y });
      const p = bz(u), q2 = bz(Math.min(1, u + 0.02));
      return { x: p.x, y: p.y, ang: Math.atan2(q2.y - p.y, q2.x - p.x), flap: beat(t, 3.4), sc, front: true };
    }
    const rx = Math.max(22, hX * 2 + 16), ry = rx * 0.32, ringAt = s => {
      const al = s * TAU * 1.05, cy = lerp(E.y + hY * 0.6, E.y - hY * 0.35, s);
      return { x: E.x - dir * rx * Math.cos(al), y: cy + ry * Math.sin(al), front: Math.sin(al) > -0.05 };
    };
    if (t < T.dive) {
      const s = (t - T.wrap) / (T.dive - T.wrap), p = ringAt(s), p2 = ringAt(s + 0.02);
      return { x: p.x, y: p.y, ang: Math.atan2(p2.y - p.y, p2.x - p.x), flap: beat(t, 4.2), sc, front: p.front };
    }
    const p = ringAt(1), u = smooth((t - T.dive) / (T.burst - T.dive)), C2 = { x: E.x, y: E.y + hY * 0.25 };
    return { x: lerp(p.x, C2.x, u), y: lerp(p.y, C2.y, u), ang: Math.atan2(C2.y - p.y, C2.x - p.x), flap: -0.6, sc: sc * (1 - 0.4 * u), front: true };
  }
  // the heat the lark puts at (x, y): its body, head, two wings and a fan of tail plumes, each as built
  // (round 3: it read as a comet at play size. The wings are broad triangles of flame now, the near one bright and the far
  // one dimmer and a beat behind, each ending in spread primaries, swung through a big uneven beat; a beaked head; a long
  // forked tail fanned out behind; the trail behind it cut short, so the bird's shape carries the fire, not a streak)
  const flTri = (px, py, A, B, C) => {
    const e = (P, Q) => { const vx = Q.x - P.x, vy = Q.y - P.y, l = Math.hypot(vx, vy) || 1; return ((px - P.x) * vy - (py - P.y) * vx) / l; };
    const d1 = e(A, B), d2 = e(B, C), d3 = e(C, A);
    if (d1 >= 0 && d2 >= 0 && d3 >= 0) return Math.min(d1, d2, d3);
    if (d1 <= 0 && d2 <= 0 && d3 <= 0) return Math.min(-d1, -d2, -d3);
    return -1;
  };
  const flSeg = (f, s, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, ll = vx * vx + vy * vy || 1, k = clamp(((f - ax) * vx + (s - ay) * vy) / ll, 0, 1); return { d: Math.hypot(f - (ax + vx * k), s - (ay + vy * k)), k }; };
  function flBirdHeat(L, K, x, y) {
    const ca = Math.cos(L.ang), sa = Math.sin(L.ang), hs = ca >= 0 ? 1 : -1, dx = x - L.x, dy = y - L.y;
    const f = (dx * ca + dy * sa) / L.sc, s = (-dx * sa + dy * ca) * hs / L.sc;
    let h = 0;
    // the body: a plump teardrop, fuller at the breast
    if (K[0] > 0) { const e = 1 - (f / (f > 0 ? 5 : 6.5)) ** 2 - (s / 2.9) ** 2; if (e > 0) h = Math.max(h, K[0] * Math.min(0.82, 0.46 + e * 0.8)); }
    // the head, and a short beak out ahead of it
    if (K[3] > 0) {
      const e = 1 - Math.hypot(f - 5.6, s + 1.8) / 2.5; if (e > 0) h = Math.max(h, K[3] * Math.min(0.84, 0.5 + e * 0.8));
      const bk = flSeg(f, s, 7.4, -1.6, 10.2, -1.0); if (bk.d < 1.1 - 0.7 * bk.k) h = Math.max(h, K[3] * 0.76);
    }
    // the wings: far (dim, a beat behind) then near
    if (K[1] > 0) for (const [lag, sz, off, I] of [[0.28, 0.82, 1.4, 0.4], [0, 1, 0, 0.6]]) {
      const ph = 0.25 + 1.2 * clamp(L.flap - lag, -1, 1), Lw = 15 * sz * K[1];
      const R1 = { x: 3 + off, y: -1 }, R2 = { x: -3.5 + off, y: -0.5 }, Tp = { x: off - 1 - Lw * 0.42 * Math.cos(ph), y: -1 - Lw * Math.sin(ph) };
      const d = flTri(f, s, R1, R2, Tp);
      if (d >= 0) {
        // brighter toward the leading edge and the root
        const lead = flSeg(f, s, R1.x, R1.y, Tp.x, Tp.y);
        h = Math.max(h, I * Math.min(1, 0.6 + d * 0.25) * (1 - 0.3 * lead.k) + (lead.d < 1.2 ? 0.16 : 0));
      }
      // the primaries: three feathers of flame spread off the tip, back along the trailing edge
      const up = Tp.y < -1 ? -1 : 1;
      for (let pf = 0; pf < 3; pf++) {
        const bx = Tp.x + (R2.x - Tp.x) * (0.06 + pf * 0.12), by = Tp.y + (R2.y - Tp.y) * (0.06 + pf * 0.12);
        const ex = bx - (3.6 - pf * 0.6), ey = by - up * (0.6 + pf * 0.9);
        const q2 = flSeg(f, s, bx, by, ex, ey);
        if (q2.d < 1.2 - 0.7 * q2.k) h = Math.max(h, I * 0.8 * (1 - 0.4 * q2.k));
      }
    }
    // the tail: a long forked fan of plumes, the outer ones longest
    if (K[2] > 0) for (const [ty, len] of [[-4.5, 13], [-1.5, 10], [1.5, 10], [4.5, 13]]) {
      const tx = -5.5 - len * K[2], q2 = flSeg(f, s, -5, ty * 0.25, tx, ty), wdt = 1.9 - 1.1 * q2.k;
      if (q2.d < wdt) h = Math.max(h, 0.56 * Math.min(1, (1 - q2.d / wdt) * 1.6) * (1 - 0.45 * q2.k));
    }
    return h;
  }
  // its trail as it flies (the last third of a second): fire streaming behind it, a ring of fire as it circles
  function flTrail(V, a, t) {
    const T = flTimes(a), out = [];
    if (t < T.launch) return out;
    const N = t < T.wrap ? 5 : 26;          // (round 3: a short wake in flight, so it is a bird and not a comet)
    for (let j = 1; j <= N; j++) {
      const tt = t - j * 0.009;
      if (tt < T.launch) break;
      const L = flLark(V, a, tt);
      if (L) out.push({ x: L.x, y: L.y, I: (t < T.wrap ? 0.5 : 0.85) * Math.pow(1 - j / (N + 1), 0.7), r: (t < T.wrap ? 1.2 : 1.9 - j * 0.03) * L.sc, front: L.front });
    }
    return out;
  }
  // the burst: a blossom of five petals of flame opening out from where it dived in, burning up tall and wispy as it
  // dies (drawn behind the enemy), and the ring flaring outward (its near side in front)
  function flDraw(q, V, a, t, front) {
    const T = flTimes(a), B = flBuilt(a, t), en = a.target, A = V.artOf(en), hY = A.hitY || 25, hX = A.hitX || 5, dir = V.dirOf(a.actor);
    if (B.all <= 0) return;
    const L = flLark(V, a, t), tr = flTrail(V, a, t).filter(p => p.front === front), lark = L && L.front === front ? L : null;
    // the flaring ring and the blossom, after the burst
    const age = t - T.burst, E = { x: en.x, y: en.y - hY * 0.75 }, k = B.all;
    // (v0.89.0, plan 42: the fire sheet's last row) after the blossom, the fire left burning low on the floor round its
    // feet, one body of heat dying down, wispy at the top (behind it, so it burns round its feet)
    const ring = age >= 0 && age < 0.3, bloom = !front && age >= 0 && age < 0.85, after = !front && age >= 0.3 && age < 1.5;
    if (!lark && !tr.length && !ring && !bloom && !after) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
    if (lark) grow(lark.x, lark.y, 26 * lark.sc);
    for (const p of tr) grow(p.x, p.y, p.r + 3);
    const rx = Math.max(22, hX * 2 + 16), R = (14 + 36 * k) * easeOut(clamp(age / 0.22, 0, 1));
    if (ring) grow(E.x, E.y, rx * 1.9 + 6);
    if (bloom) grow(E.x, E.y, R + 6);
    const gw = rx * 0.9 + 10 * k, Ia = after ? 0.95 * Math.pow(1 - (age - 0.3) / 1.2, 0.8) : 0;
    if (after) grow(en.x, en.y, gw + 4);
    const len = Math.max(bloom ? 6 + 26 * k * (1 - clamp(age / 0.85, 0, 1)) : lark ? 3 : 6, after ? 6 + 26 * Ia * k : 0);
    y0 -= len * 2.2 + 6; x0 -= 4; x1 += 4; y1 += 4;
    if (!(x1 > x0) || (x1 - x0) * (y1 - y0) > 70000) return;
    const I = bloom ? (age < 0.08 ? 1.15 : Math.max(0, 1.15 - (age - 0.08) / 0.55)) : 0, spin = t * 1.5, ru = ring ? easeOut(age / 0.3) : 0;
    skBlaze(q, Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0), Math.ceil(y1 - y0), (x, y) => {
      let h = lark ? flBirdHeat(lark, B.K, x, y) : 0;
      // the trail as one streak: each piece a capsule to the next, so it never breaks into dots
      for (let j = 0; j < tr.length; j++) {
        const p = tr[j], n = tr[j + 1] || p, vx = n.x - p.x, vy = n.y - p.y, ll = vx * vx + vy * vy, k2 = ll ? clamp(((x - p.x) * vx + (y - p.y) * vy) / ll, 0, 1) : 0;
        const d = Math.hypot(x - (p.x + vx * k2), (y - (p.y + vy * k2)) * 1.2) / p.r;
        if (d < 1) h = Math.max(h, p.I * (1 - d * d));
      }
      if (bloom && I > 0) {
        const dx = x - E.x, dy = (y - E.y) / 0.8, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), rp = R * (0.55 + 0.45 * Math.abs(Math.cos(2.5 * th + spin)));
        if (d < rp) { let v = I * Math.min(1, (1 - d / rp) * 1.6); const hole = age > 0.18 ? R * 0.55 * clamp((age - 0.18) / 0.35, 0, 1) : 0; if (d < hole) v *= d / hole; h = Math.max(h, v); }
      }
      if (Ia > 0) { const dx = (x - en.x) / gw, dy = y - en.y; if (Math.abs(dx) < 1 && dy <= 1 && dy > -7) h = Math.max(h, Ia * (1 - dx * dx * dx * dx) * (dy > -3 ? 1.05 : 0.8)); }
      if (ring) {
        // the ring flaring outward (only its near or far side, by layer)
        const rr = rx * (1 + 0.8 * ru), dx = (x - E.x) / rr, dy = (y - E.y - hY * 0.1) / (rr * 0.32), d = Math.abs(Math.hypot(dx, dy) - 1) * rr, near = y > E.y + hY * 0.1;
        if (near === front && d < 3) h = Math.max(h, (1 - ru) * 1.05 * (1 - d / 3));
      }
      return h;
    }, { len, wind: L && t > T.launch && t < T.burst ? -Math.cos(L.ang) * 0.12 : 0, wisp: 0.8, seed: 23, t, pal: FL_PAL });
    // the lark's eye: a bright bead on its head (built with the head)
    if (lark && B.K[3] >= 1) {
      const ca = Math.cos(lark.ang), sa = Math.sin(lark.ang), hs = ca >= 0 ? 1 : -1, ex = lark.x + (6.2 * ca - (-2.2 * hs) * sa) * lark.sc, ey = lark.y + (6.2 * sa + (-2.2 * hs) * ca) * lark.sc;
      fxPx(q, Math.round(ex), Math.round(ey), '#ffffff'); fxPx(q, Math.round(ex) + (hs > 0 ? 1 : -1), Math.round(ey), MR[1]);
    }
    void dir;
  }
  FX_FLOOR.add('flBack');
  Object.assign(FX_KINDS, {
    flBack(q, e, u, dt, t) { const td = e.V.dispTime(e.act, t); if (td < flTimes(e.act).burst + 1.55) flDraw(q, e.V, e.act, td, false); },
    flFront(q, e, u, dt, t) { const td = e.V.dispTime(e.act, t); if (td < flTimes(e.act).burst + 0.9) flDraw(q, e.V, e.act, td, true); },
  });
  const FL = {
    act(V, a, t, due) {
      const Tm = flTimes(a), en = a.target, dir = V.dirOf(a.actor);
      if (due('fl-fx', a.t0 + 0.3)) { Fx.kind('flBack', { V, act: a, t0: a.t0 + 0.3, life: Tm.burst - a.t0 + 2 }); Fx.kind('flFront', { V, act: a, t0: a.t0 + 0.3, life: Tm.burst - a.t0 + 2 }); }
      const built = flBuilt(a, Tm.launch).all > 0;
      if (due('fl-call', Tm.launch)) {
        if (built) { Sfx.play('flCall', Tm.launch - t); const L = flLark(V, a, Tm.launch); if (L) V.lights.push({ x: L.x, y: L.y, r: 30, col: MFX_LIT.fire, a: 0.3, t0: Tm.launch, life: 0.2 }); }
        else { const c = mageCrystalAt(V, a, Tm.launch); Fx.sparks({ x: c.x, y: c.y - 4, dx: 0, dy: -1, n: 5, speed: 50, t0: Tm.launch, tones: ASH.slice(2) }); Sfx.play('runeBad', Tm.launch - t); }
      }
      if (built && due('fl-ring', Tm.wrap)) Sfx.play('flRing', Tm.wrap - t);
      if (built && due('fl-slow', Tm.burst - SLOW_P.hit)) slowIn(V, Tm.burst, en.x - dir * 40, en.y - 40, en.x);
    },
    land(V, e) {
      const a = e.act, b = e.blow, d = b.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, en = a.target, A = V.artOf(en);
      if (d.beat) {
        // a key: its piece catches on the lark (a puff of light where it sits), or a grey wisp of smoke
        const n = fightPresses(a).indexOf(b), c = mageCrystalAt(V, a, T), x = c.x + V.dirOf(a.actor) * 2, y = c.y - 8;
        if (hit) { Sfx.play('flCatch', 0.02, n); Fx.ring({ x, y, t0: T, r0: 3, r1: 12 + n * 2, ry: 0.6, life: 0.24, tones: [MR[4], MR[3], MR[2]] }); V.lights.push({ x, y, r: 24 + n * 4, col: MFX_LIT.fire, a: g === 'clean' ? 0.3 : 0.18, t0: T, life: 0.2 }); }
        else Fx.sparks({ x, y, dx: 0, dy: -1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
        return;
      }
      const k = mfxShare(a, T), fz = k <= 0, c = V.contactAt(a);
      if (d.flWrap) {
        V.lights.push({ x: c.x, y: c.y, r: fz ? 16 : 34, col: MFX_LIT.fire, a: fz ? 0.05 : 0.22, t0: T, life: 0.3 });
        if (fz) Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 4, speed: 40, t0: T, tones: ASH.slice(2) });
      }
      if (d.flBurst) {
        Sfx.play(fz ? 'runeBad' : 'flBurst');
        if (fz) { Fx.sparks({ x: en.x, y: en.y - (A.hitY || 25), dx: 0, dy: -1, n: 6, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
        Fx.ring({ x: en.x, y: en.y, t0: T + 0.02, r0: 6, r1: 18 + 34 * k, life: 0.42, tones: [MR[4], MR[3], MR[1]] });
        V.lights.push({ x: en.x, y: en.y - (A.hitY || 25), r: 40 + 50 * k, col: MFX_LIT.fire, a: 0.14 + 0.24 * k, t0: T, life: 0.5 });
        V.shake = { t0: T, amp: 1.5 + 4 * k, down: true, len: 0.32 };
        if (k > 0.6) HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff0e0', a: 0.14 * k });
      }
    },
  };

  // ---------------------------------------------------------------- hooks into her effects (js/magefx.js)
  self.CSX = { csBolt, csKnot };          // (v0.67.1) her lightning, lent to the pair move Firestorm (js/pairmoves.js)
  const OWN = { hailbloom: HB, riptide: RT, chainSpark: CS, fireLark: FL };
  const act0 = MageFx.act, land0 = MageFx.land, draw0 = MageFx.drawFx;
  MageFx.act = function (V, a, t, due, dir) { act0.call(this, V, a, t, due, dir); if (this.caster(a.actor) && OWN[a.id]) OWN[a.id].act(V, a, t, due, dir); };
  MageFx.land = function (V, e) { land0.call(this, V, e); if (OWN[e.act.id]) OWN[e.act.id].land(V, e); };
  MageFx.drawFx = function (q, t, V) { draw0.call(this, q, t, V); HB.draw(q, t, V); CS.draw(q, t, V); };
})();

// (plan 60, 2026-12-16) the rework (Ash's, then Simon's) for Sophie. Every cast was a snap: the hand went out in 0.04 s,
// one drawing. Now each cast takes 0.08 s, drawn 60 times a second, and her body goes first: her hips (the drop into
// her lunge or up out of it), then her shoulders and head, then the hand and the grimoire last, the hand curving out on
// a wide throw. So she puts herself behind each spell before it leaves her hand. Her legs are drawn whole (standing or
// in a lunge), so her weight shows in her hips and shoulders, not her feet. Each press keeps the shape it was given
// (the spell's direction), and when each lands is unchanged. ?kit=old shows the old version.
if (typeof ANIM59 !== 'undefined' && ANIM59) (() => {
  const P = MAGE_POSES;
  const mageStroke = (from, to, t) => {
    const hip = smooth(Math.min(1, 1.26 * t)), chest = smooth(t), hand = Math.pow(t, 1.42), p = poseMix(from, to, t * t);
    const set = (keys, x) => { for (const k of keys) if (from[k] !== undefined && to[k] !== undefined) p[k] = lerp(from[k], to[k], x); };
    set(['drop'], hip); set(['lean', 'tip'], chest);
    set(['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'bx', 'by', 'br'], hand);
    // a long throw of the free hand swings out and up on the way, not straight across
    const d = Math.hypot((to.lHx || 0) - (from.lHx || 0), (to.lHy || 0) - (from.lHy || 0)), arc = Math.sin(Math.PI * hand) * Math.min(1, d / 16);
    p.lHy -= 2.5 * arc; p.lHx += 1.5 * arc; p.lEy -= 1.2 * arc;
    return p;
  };
  // (plan 61) everything else she does: her hips first, then her shoulders and head, her arms, and the grimoire last
  const mageFlow = (from, to, u, k) => {
    const e = k && k.ease === 'out' ? x => x * (2 - x) : k && k.ease === 'lin' ? x => x : smooth, c = x => e(clamp(x, 0, 1)), p = poseMix(from, to, c(u));
    const set = (keys, x) => { for (const q of keys) if (from[q] !== undefined && to[q] !== undefined) p[q] = lerp(from[q], to[q], x); };
    set(['drop'], c(u * 1.25)); set(['lean', 'tip'], c(u * 1.1 - 0.02));
    set(['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], c((u - 0.08) / 0.92)); set(['bx', 'by', 'br'], c((u - 0.14) / 0.86));
    return p;
  };
  Object.defineProperty(P, '_blend', { value: (from, to, u, k) => k.ease === 'in' ? mageStroke(from, to, u) : mageFlow(from, to, u, k) });
  Object.defineProperty(P, '_who', { value: 'mage' });
  ART.mage.hz = 60;
  castRetime('mage', { want: () => 0.08 });
  // (plan 61) her weight behind a throw. Where a cast drives the free hand forward at them (3 px or more), she gathers
  // a pixel back before it and puts her shoulders a pixel further into it (most leant only 1 px from one to the other).
  // Casts thrown up or round keep the lean they were given. Each pose once, however many moves use it.
  const back = new Set(), into = new Set();
  for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || m.who !== 'mage' || m.pair || !m.blows) continue;
    for (const b of m.blows) {
      const K = b.keys || [], i = K.findIndex(k => k[0] === 0 && k[3] === 'in');
      if (i < 1) continue;
      const A = P[K[i - 1][1]], H = P[K[i][1]];
      if (!A || !H || H.lHx - A.lHx < 3 || H.lHy - A.lHy < -8) continue;
      back.add(K[i - 1][1]); into.add(K[i][1]);
    }
  }
  for (const n of back) if (!into.has(n)) P[n].lean -= 1;
  for (const n of into) if (!back.has(n)) P[n].lean = Math.min(6, P[n].lean + 1);
  // (plan 61) her legs are two drawings: standing, or a lunge once her hips are down 2.5 (js/mage.js). A quick pose
  // that dipped across that line between two poses on the other side swapped the legs and straight back within a few
  // frames (Wisp Bolts, Spiral Weave, Rime Spiral, Tide Hymn). Such a pose now keeps the legs its neighbours have:
  // a copy of it with its hips just on their side of the line.
  const LUNGE = 2.5, side = n => (P[n] && P[n].drop || 0) >= LUNGE;
  const keep = (n, on) => {
    const id = n + (on ? '_lg' : '_st');
    if (!P[id]) P[id] = Object.assign({}, P[n], { drop: on ? LUNGE : LUNGE - 0.1 });
    return id;
  };
  // run once every move is loaded (the pair moves load after this file): js/paircharge.js calls it at its end
  window.mageLegsSteady = () => { for (const id in MOVES) {
    const m = MOVES[id];
    if (!m || !m.blows) continue;
    const tracks = [];
    if (m.who === 'mage') {
      const T = [], end = m.blows[m.blows.length - 1].at || 0;
      for (const [i, k] of (m.lead || []).entries()) T.push({ t: k[0], A: m.lead, i });
      for (const b of m.blows) for (const [i, k] of (b.keys || []).entries()) T.push({ t: (b.at || 0) + k[0], A: b.keys, i });
      for (const [i, k] of (m.tail || []).entries()) T.push({ t: end + k[0], A: m.tail, i });
      tracks.push(T);
    }
    if (m.pair && m.pair.who === 'mage' && Array.isArray(m.pair.keys)) tracks.push(m.pair.keys.map((k, i) => ({ t: k[0], A: m.pair.keys, i })));
    for (const T of tracks) {
      T.sort((a, b) => a.t - b.t);
      for (let j = 1; j + 1 < T.length; j++) {
        const a = T[j - 1], k = T[j], b = T[j + 1], pa = a.A[a.i][1], pk = k.A[k.i][1], pb = b.A[b.i][1];
        if (!P[pk] || side(pa) !== side(pb) || side(pk) === side(pa) || b.t - a.t > 0.36) continue;
        k.A[k.i] = [k.A[k.i][0], keep(pk, side(pa)), ...k.A[k.i].slice(2)];
      }
    }
  } };
})();
