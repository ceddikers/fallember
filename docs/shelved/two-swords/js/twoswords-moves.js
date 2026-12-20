'use strict';
// (plan 52 section 5) The two moves Ash can only do with two swords. Data only (Node reads this too): their poses and effects
// are in js/twoswords-fx.js, his two-sword body in js/twoswords.js. Both are learned when he takes up the second sword
// (Bank.story.twoSwords). Their names are stand-ins.
//
//   Flint and Steel (skill): the gold sword goes in and holds them; his own is struck down onto it and dragged along it,
//     guard to point, showering sparks, and out through them; then the gold one is ripped up out of them.
//     A press as each lands. A clean last press leaves them Vulnerable.
//     Every press clean: the gold one held out flat, his own struck down across it, once, like a match.
//   Carry It Home (his fourth ultimate): a wing of fire off each sword, one red and one gold. He cuts in among them, beats
//     the wings once behind them and goes up, opens them over them all, then comes down through them all and lands back on his own
//     side. The two fires he left behind him meet over them and go up as one bird. (A film on the fight's own stage, like
//     Furnace Heart: the keys are pressed while he charges.)

// the film's moments, seconds from its start (after the keys)
const CARRY = { run: 0.55, cuts: [1.0, 1.42, 1.9], behind: 2.2, open: 2.36, beat: 3.0, top: 3.75, wide: 4.1, fold: 5.3, dive: 5.5, pass: 5.8, land: 6.12,
  still: 6.75, clink: 7.45, meet: 7.5, bird: 8.0, blast: 8.45, finish: 10.1 };
const CARRY_POS = { bx: 600, by: 250, mx: 450, my: 290, hx: 232, hy: 290 };          // set as the film starts (path)
const CARRY_SCENE = {
  stay: true, portAt: 0, bannerOut: 0.5, finish: CARRY.finish,
  path(A) {
    const [hx, hy] = A.home.actor, F = [...Array(A.n)].map((_, k) => A.foe(k)).sort((p, q) => p[0] - q[0]), f = k => F[Math.min(k, F.length - 1)];
    const mx = F.reduce((n, p) => n + p[0], 0) / F.length, my = F.reduce((n, p) => n + p[1], 0) / F.length, last = F[F.length - 1][0];
    Object.assign(CARRY_POS, { bx: Math.min(588, Math.round(last + 72)), by: Math.round(my), mx, my, hx: hx + 46, hy });
    const { bx, by } = CARRY_POS, C = CARRY.cuts, ux = CARRY_POS.ux = Math.min(490, Math.round(mx + 20));          // (ux: where he hangs, over the middle of them)
    return { actor: [
      [0, hx, hy], [CARRY.run, hx, hy],
      [C[0] - 0.02, f(0)[0] - 40, f(0)[1], 'io'], [C[0] + 0.14, f(0)[0] - 34, f(0)[1], 'out'],
      [C[1] - 0.02, f(1)[0] - 38, f(1)[1], 'io'], [C[1] + 0.14, f(1)[0] - 32, f(1)[1], 'out'],
      [C[2] - 0.02, f(2)[0] - 36, f(2)[1], 'io', 12], [C[2] + 0.06, f(2)[0] - 20, f(2)[1], 'lin', 26],
      [CARRY.behind, bx, by, 'in', 0, true], [CARRY.beat - 0.06, bx, by, 'lin', 0, true],
      [CARRY.top, ux, my, 'out', 94, true], [CARRY.fold, ux, my, 'io', 102, true], [CARRY.dive, ux + 34, my, 'io', 120, true],
      [CARRY.pass, mx, my, 'in', 10, true], [CARRY.land, CARRY_POS.hx + 40, hy, 'lin', 0, true],
      [CARRY.still, CARRY_POS.hx - 8, hy, 'out', 0, true], [CARRY.finish - 0.75, CARRY_POS.hx - 8, hy, 'lin', 0, true], [CARRY.finish - 0.25, hx, hy, 'io', 0, false]] };
  },
  // [t, shot, zoom, ease in (0: a cut), push each second, { dx, dy }]
  shots: [
    [0, 'actor', 1.9, 0, 0.04],
    [CARRY.run, 'foes', 1.5, 0.35, 0.05],
    [CARRY.cuts[2], 'foes', 1.65, 0.2],
    [CARRY.behind + 0.05, A => [CARRY_POS.bx - 10, CARRY_POS.by - 34], 2.4, 0.35, 0.03],                  // close on him, behind them
    [CARRY.beat, A => [CARRY_POS.ux + 20, CARRY_POS.my - 108], 1.22, 0.5],                                 // up with him
    [CARRY.top - 0.1, A => [CARRY_POS.ux - 20, CARRY_POS.my - 134], 1.24, 0.6, 0.03],                      // the wings open, the whole sky behind them
    [CARRY.dive, A => [CARRY_POS.mx, CARRY_POS.my - 72], 1.12, 0.25],
    [CARRY.land, A => [CARRY_POS.hx + 62, CARRY_POS.hy - 36], 1.7, 0.4, 0.03],                             // with him as he lands, them behind him
    [CARRY.clink - 0.2, A => [CARRY_POS.hx + 22, CARRY_POS.hy - 30], 2.1, 0.45, 0.06],
    [CARRY.meet + 0.12, A => [(CARRY_POS.mx + CARRY_POS.hx) / 2 + 20, CARRY_POS.my - 92], 1.04, 0.4, 0.006],   // him small in front, the bird over them
    [CARRY.finish - 0.9, 'wide', 1.1, 0.6],
  ],
  frames: [
    [CARRY.beat, 'speed', 0.35, { at: 'actor', col: '#ffe8b0', a: 0.3 }],
    [CARRY.dive, 'speed', 0.45, { at: 'foes', col: '#ffe8b0', a: 0.4 }],
    [CARRY.blast, 'impact', 0.03, { at: 'foes' }],
  ],
  slow: [[CARRY.top, 0.45, 0.5], [CARRY.fold - 0.02, 0.3, 0.4], [CARRY.pass - 0.02, 0.22, 0.3], [CARRY.blast - 0.3, 0.42, 0.4]],
};

Object.assign(MOVES, {
  flintSteel: {
    name: 'Flint and Steel', who: 'hero', reach: 56, cost: 3, delay: 1.3, kind: 'press', el: 'fire', two: true,
    hint: 'The gold sword holds them, his own is dragged along it, then the gold one is ripped up out of them. Press as each lands.',
    note: 'Time the last cut right to make the target Vulnerable for 2 turns.',
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.62, input: 'press', wt: 5, str: 1.0, mag: 0.3, wind: -0.2, sfx: 'windA', fs: 1,
        keys: [[-0.14, 'fsG', 0.14], [0, 'fsPin', 0.14, 'in'], [0.12, 'fsHold', 0.1, 'out']] },
      { at: 1.22, input: 'press', wt: 8, str: 1.5, mag: 0.6, wind: -0.22, sfx: 'windB', fs: 2,
        keys: [[-0.21, 'fsUp', 0.2], [-0.12, 'fsStrike', 0.09, 'in'], [0, 'fsGrind', 0.12, 'in'], [0.12, 'fsGrindF', 0.1, 'out']] },
      { at: 1.8, input: 'press', wt: 11, str: 2.0, mag: 0.8, inflict: { id: 'vuln', n: 2 }, cleanOnly: true, wind: -0.26, sfx: 'windC', fs: 3,
        keys: [[-0.16, 'fsCross', 0.24], [0, 'fsOpen', 0.16, 'in'], [0.15, 'fsOpenF', 0.13, 'out']] },
    ],
    tail: [[0.34, 'settle', 0.16], [0.6, 'home', 0.22]], end: 0.64,
    cutTail: [[0.26, 'slip', 0.12], [0.44, 'settle', 0.12], [0.7, 'home', 0.22]], cutEnd: 0.72,
  },
  carryHome: {
    name: 'Carry It Home', who: 'hero', cost: 6, delay: 1.8, kind: 'ult', ult: true, keyed: true, noCut: true, ranged: true, all: true, el: 'fire', two: true, scene: CARRY_SCENE,
    hint: 'Press the keys in order while he charges. The better the string, the harder it all lands.',
    note: 'Hits every enemy, and sets them all on fire (Burn).',
    lead: [[0.05, 'chCross', 0.05], [0.42, 'chDraw', 0.22, 'in'], [CARRY.run + 0.12, 'dash', 0.14, 'out']],
    blows: [
      { at: CARRY.cuts[0], input: 'press', wt: 6, str: 1.0, mag: 0.4, wind: -0.14, sfx: 'windA', ult: 'cut',
        keys: [[-0.13, 'gatherA', 0.12], [0, 'cutA', 0.13, 'in'], [0.1, 'followA', 0.09, 'out']] },
      { at: CARRY.cuts[1], input: 'press', wt: 6, str: 1.0, mag: 0.4, wind: -0.14, sfx: 'windB', ult: 'cut',
        keys: [[-0.13, 'gatherB', 0.13], [0, 'cutB', 0.13, 'in'], [0.1, 'followB', 0.09, 'out']] },
      { at: CARRY.cuts[2], input: 'press', wt: 8, str: 1.3, mag: 0.5, wind: -0.18, sfx: 'windC', ult: 'cut',
        keys: [[-0.15, 'gatherC', 0.16], [0, 'cutC', 0.15, 'in'], [0.14, 'followC', 0.13, 'out'], [0.34, 'chLand', 0.16, 'in'], [0.66, 'chCross', 0.24]] },
      { at: CARRY.beat, input: 'press', wt: 9, str: 1.1, mag: 0.9, wind: -0.3, sfx: 'chBeat', ult: 'cut',
        keys: [[-0.14, 'chUp', 0.28], [0, 'chBeat', 0.14, 'in'], [0.2, 'chRise', 0.16, 'out'], [CARRY.top - CARRY.beat, 'chCross', 0.3], [CARRY.wide - CARRY.beat, 'chHang', 0.28, 'out'], [CARRY.fold - CARRY.beat, 'chHang', 0.3], [CARRY.dive - CARRY.beat, 'chFold', 0.2]] },
      { at: CARRY.pass, input: 'press', wt: 14, str: 2.0, mag: 1.3, wind: -0.3, sfx: 'chDive', ult: 'cut',
        keys: [[-0.12, 'chDive', 0.14], [0, 'chPassR', 0.12, 'in'], [0.13, 'chPassG', 0.12, 'in'], [CARRY.land - CARRY.pass, 'chSlide', 0.12], [CARRY.still - CARRY.pass, 'chStand', 0.34], [CARRY.clink - CARRY.pass - 0.2, 'chLift', 0.3], [CARRY.clink - CARRY.pass, 'chClink', 0.1, 'in']] },
      { at: CARRY.blast, input: 'press', wt: 18, str: 2.2, mag: 1.8, inflict: { id: 'burn' }, wind: -0.95, sfx: 'charge', ult: 'cut',
        keys: [[0, 'chClink', 0.1], [0.7, 'chRest', 0.4]] },
    ],
    tail: [[0.9, 'chRest', 0.1], [1.35, 'home', 0.4]], end: 1.4, cutTail: [[0.9, 'chRest', 0.1], [1.35, 'home', 0.4]], cutEnd: 1.4,
  },
});
if (typeof psTimes === 'function') psTimes(CARRY_SCENE);
// Flint and Steel, every press clean: a match struck
if (typeof HERO_FIN !== 'undefined') {
  HERO_FIN.flintSteel = { fx: 'match', def: { wt: 9, str: 1.1, mag: 0.5, wind: -0.3, sfx: 'windC', fin: 'flintSteel',
    keys: [[-0.34, 'fnFsG', 0.18], [-0.16, 'fnFsLoad', 0.18], [0, 'fnFsS', 0.16, 'in'], [0.16, 'fnFsF', 0.15, 'out'], [0.4, 'fnFsE', 0.18]] } };
}
if (typeof ARTS !== 'undefined') { ARTS.hero.skills.push('flintSteel'); ARTS.hero.ults.push('carryHome'); }
if (typeof LEARN !== 'undefined') { LEARN.hero.flintSteel = { story: 'twoSwords', says: 'Later' }; LEARN.hero.carryHome = { story: 'twoSwords', says: 'Later' }; }
