'use strict';
// Ember Whelp (area 2 act 3): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A young dragon of the dragon's brood, fed on embers: stocky, big-headed, short-legged, its wings still too small
// for it, so it flies in heavy uneven heaves. The one monster of the steppe that may hit hard enough that a Kindle
// comeback is part of the fight (docs/plan/done/15-limits.md: area 2 act 3 on). Its moves, all different in shape,
// rhythm and number of hits:
//   Ember Bite    quick, one blow: it bounds over, a half beat of its wings lifts it into a hop, and it lands
//                 jaws first on him. Lands 0.62 s in.
//   Scramble      four claws, uneven: it rears up on its hind legs, wings half open for balance, and rakes him
//                 near paw, far paw; a pause while it heaves itself higher; then both paws, and a heavy last rake.
//   Ember Breath  three pulses of one gout of fire from where it stands: it rears, the embers in its hide flare,
//                 its throat lights, and it pours fire across the floor at him. The last can Burn.
//   Ember Fall    the set piece, its heaviest: it heaves itself into the air on big clumsy beats, climbs over him,
//                 hangs there while it glows white-hot through every gap in its hide, folds its wings and drops on
//                 him with its whole weight; the fire under it bursts out round them both (Burn). Hits hard.
// Area 2 numbers, about 1.4 times area 1's (the Tusker: hp 1200, str 32).

Object.assign(MOVES, {
  // ---- Ember Bite: a trot, a gathered bound, a hop on one half beat of the wings, and the bite as it lands; it
  // wrenches its head back with what it caught, wheels round and trots home.
  ewBite: {
    name: 'Ember Bite', who: 'whelp', reach: 40, delay: 0.8,
    lead: [[0.1, 'ewSet', 0.1]],
    blows: [
      { at: 0.62, input: 'guard', wt: 5, str: 0.9, wind: -0.4, sfx: 'ewGrowl', body: true, bite: true,
        keys: [[-0.4, 'ewRun1', 0.11, 'in'], [-0.3, 'ewHop', 0.1, 'lin'], [-0.13, 'ewAir', 0.17, 'lin'], [-0.04, 'ewLunge', 0.09, 'lin'], [0, 'ewBite', 0.04, 'lin'], [0.18, 'ewBiteF', 0.18, 'out']] },
    ],
    tail: [[0.4, 'ewShake', 0.22], [0.62, 'ewTurn', 0.22, 'in'], [0.98, 'ewTrotHome', 0.36, 'lin'], [1.18, 'home', 0.2, 'out']], end: 1.2,
  },
  // ---- Scramble: it trots over and rears; rakes with the near paw, then the far, its whole body pitching down
  // into each; heaves itself higher on a beat of its wings; then both paws together, and the last rake carries
  // its whole weight down onto him.
  ewClaw: {
    name: 'Scramble', who: 'whelp', reach: 38, delay: 1.1,
    lead: [[0.12, 'ewSet', 0.12], [0.36, 'ewRun1', 0.24, 'in'], [0.52, 'ewRun2', 0.16, 'lin']],
    blows: [
      { at: 1.0, input: 'guard', wt: 4, str: 0.42, wind: -0.3, sfx: 'ewGrowl', body: true, claw: 1,
        keys: [[-0.34, 'ewRear', 0.14, 'out'], [-0.14, 'ewCockN', 0.2], [-0.04, 'ewRakeNA', 0.1, 'in'], [0, 'ewRakeN', 0.04, 'lin'], [0.13, 'ewRakeNF', 0.13, 'out']] },
      { at: 1.3, input: 'guard', wt: 4, str: 0.42, wind: -0.1, sfx: 'ewSnap', body: true, claw: 2,
        keys: [[-0.1, 'ewCockF', 0.04, 'out'], [-0.03, 'ewRakeFA', 0.07, 'in'], [0, 'ewRakeF', 0.03, 'lin'], [0.13, 'ewRakeFF', 0.13, 'out']] },
      { at: 1.86, input: 'guard', wt: 4, str: 0.5, wind: -0.44, sfx: 'ewFlap', body: true, claw: 3,
        keys: [[-0.3, 'ewHeave', 0.1, 'out'], [-0.18, 'ewHigh', 0.12], [-0.08, 'ewCockB', 0.1], [-0.03, 'ewRakeBA', 0.05, 'in'], [0, 'ewRakeB', 0.03, 'lin'], [0.12, 'ewRakeBF', 0.12, 'out']] },
      { at: 2.2, input: 'guard', wt: 7, str: 0.78, wind: -0.1, sfx: 'ewRoar', body: true, claw: 4,
        keys: [[-0.14, 'ewCock4', 0.04, 'out'], [-0.04, 'ewRake4A', 0.1, 'in'], [0, 'ewRake4', 0.04, 'lin'], [0.18, 'ewRake4F', 0.18, 'out']] },
    ],
    tail: [[0.44, 'ewDropDown', 0.26], [0.7, 'ewTurn', 0.24, 'in'], [1.06, 'ewTrotHome', 0.36, 'lin'], [1.26, 'home', 0.2, 'out']], end: 1.28,
  },
  // ---- Ember Breath: from where it stands it rears back, chest swelling, every seam in its hide flaring; its head
  // comes forward and down and the fire pours out of it in one gout along the floor to him: it rocks into each
  // pulse. The last pulse is the longest, and can Burn.
  ewBreath: {
    name: 'Ember Breath', who: 'whelp', ranged: true, delay: 1.3, el: 'fire',
    lead: [[0.16, 'ewBrSet', 0.16], [0.5, 'ewBrDraw', 0.34, 'out']],
    blows: [
      { at: 1.24, input: 'guard', wt: 4, str: 0.5, wind: -0.62, sfx: 'ewInhale', body: true, breath: 1,
        keys: [[-0.6, 'ewBrDraw2', 0.14], [-0.3, 'ewBrHigh', 0.3], [-0.12, 'ewBrPour', 0.12, 'in'], [0, 'ewBr1', 0.06, 'lin'], [0.12, 'ewBr1F', 0.12, 'out']] },
      { at: 1.56, input: 'guard', wt: 4, str: 0.5, wind: -0.1, sfx: 'ewSnap', body: true, breath: 2,
        keys: [[-0.1, 'ewBrPour2', 0.06], [0, 'ewBr2', 0.1, 'in'], [0.12, 'ewBr2F', 0.12, 'out']] },
      { at: 2.04, input: 'guard', wt: 6, str: 0.72, wind: -0.28, sfx: 'ewRoar', body: true, breath: 3, inflict: { id: 'burn', n: 1 },
        keys: [[-0.24, 'ewBrHeave', 0.08, 'out'], [-0.1, 'ewBrPour3', 0.14], [0, 'ewBr3', 0.1, 'in'], [0.24, 'ewBr3F', 0.24, 'out']] },
    ],
    tail: [[0.56, 'ewBrDone', 0.3], [0.86, 'home', 0.3]], end: 0.88,
  },
  // ---- Ember Fall: it crouches and springs, heaves itself up on big clumsy beats and climbs over him; hangs there
  // beating hard while it heats white through every gap in its hide; folds its wings and drops on him with its whole
  // weight. The fire packed under it bursts out round them a moment later.
  ewFall: {
    name: 'Ember Fall', who: 'whelp', reach: 18, delay: 1.7, el: 'fire',
    lead: [[0.2, 'ewCrouch', 0.2], [0.4, 'ewSpring', 0.14, 'in'], [0.86, 'ewClimb', 0.46, 'out'], [1.2, 'ewOver', 0.34]],
    blows: [
      { at: 2.44, input: 'guard', wt: 12, str: 1.75, wind: -0.9, sfx: 'ewRoar', body: true, fall: 1,
        keys: [[-1.0, 'ewHang', 0.24], [-0.24, 'ewHot', 0.6], [-0.12, 'ewFold', 0.12, 'in'], [-0.04, 'ewDrop', 0.08, 'in'], [0, 'ewSlam', 0.04, 'lin'], [0.14, 'ewSlamF', 0.14, 'out']] },
      { at: 2.74, input: 'guard', wt: 6, str: 0.55, wind: -0.12, sfx: 'ewBurst', body: true, fall: 2, inflict: { id: 'burn', n: 1 },
        keys: [[-0.1, 'ewPress', 0.04], [0, 'ewBurst', 0.05, 'in'], [0.2, 'ewBurstF', 0.2, 'out']] },
    ],
    tail: [[0.4, 'ewHopOff', 0.3], [0.66, 'ewTurn', 0.24, 'in'], [1.02, 'ewTrotHome', 0.36, 'lin'], [1.22, 'home', 0.2, 'out']], end: 1.24,
  },
  // ---- Tail Brand (plan 25, 2026-12-10): its tail tip glows. It trots up, spins once on the spot and sweeps the
  // tail round their feet: the tip draws a burning circle on the ground round them. It hops back and watches; the
  // circle brightens and a column of fire goes up in it. The fire stays: a burning place (js/burnplace.js). Its tell
  // is the tail, not the throat (not a fire move to the hiccups: the fire is on the blows).
  ebBrand: {
    name: 'Tail Brand', who: 'whelp', reach: 30, delay: 1.3,
    lead: [[0.12, 'ebLit', 0.12], [0.36, 'ewRun1', 0.24, 'in'], [0.56, 'ebRun2', 0.2, 'lin']],
    blows: [
      { at: 1.30, input: 'guard', wt: 5, str: 0.5, el: 'fire', wind: -0.5, sfx: 'ewSnap', body: true, brand: 1,
        keys: [[-0.6, 'ebCoil', 0.14, 'out'], [-0.16, 'ebWind', 0.3], [-0.06, 'ebSwing', 0.1, 'in'], [0, 'ebSweep', 0.06, 'lin'], [0.2, 'ebSweepF', 0.2, 'out']] },
      { at: 2.00, input: 'guard', wt: 7, str: 0.7, el: 'fire', wind: -0.3, sfx: 'ewBurst', brand: 2, place: true, inflict: { id: 'burn', n: 2 },
        keys: [[-0.44, 'ebRound', 0.06, 'out'], [-0.34, 'ebHop', 0.1, 'in'], [-0.18, 'ebLand', 0.16, 'in'], [0, 'ebWatch', 0.18, 'out'], [0.3, 'ebWatchF', 0.3]] },
    ],
    tail: [[0.34, 'ebTurnH', 0.3, 'in'], [0.7, 'ewTrotHome', 0.36, 'lin'], [0.9, 'home', 0.2, 'out']], end: 0.92,
  },
  // ---- Wing Fan (plan 25, 2026-12-12): it leans back on its tail, spreads its wings as wide as they go and fans them
  // hard, once for each of them, harder every time: each beat drives a wave of heat along the ground into one fighter.
  // The last throws it over backwards onto its tail, where it finds its own chest glowing: it has fanned its own fire
  // up (Stoked, js/foes/brazier-moves.js; set in whelp2-moves.js). Not a fire move to the hiccups: the fire is on the blows.
  ewFan: {
    name: 'Wing Fan', who: 'whelp', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, fan: true, plan: (F, a) => ewFanPlan(F, a),
    lead: [[0.16, 'fnSet', 0.16], [0.5, 'fnSit', 0.34, 'out'], [0.94, 'fnWide', 0.4, 'out']],
    blows: [
      { at: 1.50, input: 'guard', wt: 4, str: 0.35, el: 'fire', wind: -0.5, sfx: 'ewFlap', fan: 1, keys: [[-0.3, 'fnUp', 0.2], [-0.18, 'fnDown', 0.12, 'in'], [0, 'fnLow', 0.18, 'out'], [0.16, 'fnSit', 0.16, 'in']] },
      { at: 2.05, input: 'guard', wt: 4, str: 0.35, el: 'fire', wind: -0.1, sfx: 'ewFlap', fan: 2, keys: [[-0.28, 'fnUp2', 0.11, 'out'], [-0.18, 'fnDown2', 0.1, 'in'], [0, 'fnLow2', 0.18, 'out'], [0.16, 'fnSit', 0.16, 'in']] },
      { at: 2.60, input: 'guard', wt: 5, str: 0.35, el: 'fire', wind: -0.1, sfx: 'ewFlap', fan: 3, keys: [[-0.28, 'fnUp3', 0.11, 'out'], [-0.18, 'fnDown3', 0.1, 'in'], [0, 'fnTip', 0.18, 'out']] },
    ],
    tail: [[0.14, 'fnSat', 0.14, 'in'], [0.5, 'fnLook', 0.26], [0.95, 'fnGlow', 0.3, 'out'], [1.25, 'fnRise', 0.28], [1.5, 'home', 0.25, 'out']], end: 1.55,
  },
});
// one beat for each of them standing, two at least; the last one standing in line gets the one that tips it over
function ewFanPlan(F, a) {
  const n = Math.max(2, Math.min(3, F.living('hero').length)), all = a.blows;
  a.blows = all.slice(0, n);
  if (n < 3) { const b = a.blows[n - 1]; b.def = Object.assign({}, b.def, { fan: 3, keys: all[2].def.keys }); }
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}

KITS.whelp = {
  name: 'Ember Whelp', art: 'whelp', hp: 1750, stats: { str: 46, def: 16, res: 12, spd: 24 }, stagger: 30,
  weak: ['frost', 'water'], resist: ['fire'],
  moves: ['ewBite', 'ewClaw', 'ewBreath', 'ewFall', 'ebBrand', 'ewFan'],
  // (Stoked, it breathes fire or falls on them next: it never wastes it)
  ai: (F, u) => u.stoked ? (F.rng() < 0.5 ? 'ewBreath' : 'ewFall') : aiMix(F, u, ['ewBite', 'ebBrand', 'ewFan', 'ewClaw', 'ewBreath', 'ewFall']),
};

FIGHTS.whelp = { name: 'An Ember Whelp', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'whelp', x: 452, y: FIGHT_Y }] };
