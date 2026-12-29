'use strict';
// (plan 57, docs/plan/57-hero-finishers.md) The hero's finishing hits. The user (2026-12-15): "after pressing the last
// button of an ability, there should always be at least one more hit that ends in like a slow mo/cool animation to really
// make it feel like "ah man i did that" when all the presses are clean ... i know it'll but damage but i think its needed".
// Every press of one of his attacks clean: the engine puts one more blow on the end (fightResolve, js/engine.js), with no
// key of its own. Each move's is a body of its own from the Gravecaller pose sets, struck in slow motion, with an effect
// of its own. The rules part (HERO_FIN, finGap) is read by the engine; the rest is the page's.

// For each move: the blow (def: keys from the moment it lands; wt, str, mag, as any blow), fx (its effect, below), and
// for a hit that leaves him past the enemy, his own way home (tail, end). The damage is about half the last press's.
const HERO_FIN = {
  // Three cuts. Oathbreaker: he sinks low, the blade back behind his hip, and unwinds into one huge rising
  // backhand that ends tall on his toes
  heroChain: { fx: 'pillar', def: { wt: 8, str: 0.9, wind: -0.3, sfx: 'windC',
    keys: [[-0.34, 'fnHcG', 0.16], [-0.16, 'fnHcLoad', 0.18], [0, 'fnHcS', 0.16, 'in'], [0.16, 'fnHcF', 0.15, 'out'], [0.39, 'fnHcE', 0.18]], slash: { a0: -165, a1: 95, r: 48, w: 12 } } },
  // Quick Slash. Severance: low, the blade level behind him, then gone through it; he stands still behind it with his
  // back to it, and the cut opens late
  quickSlash: { fx: 'sever', def: { wt: 6, str: 0.9, wind: -0.08, sfx: 'brBlink',
    keys: [[-0.3, 'fnQsG', 0.14], [-0.105, 'fnQsLoad', 0.195], [0, 'fnQsS', 0.105, 'in'], [0.14, 'fnQsF', 0.135, 'out']] },
    tail: [[0.42, 'fnQsSt', 0.2], [0.66, 'fnQsTurn', 0.18], [1.06, 'home', 0.4]], end: 1.1 },
  // Rising Ember. Serpent's Lash: up out of the slam's crouch, reared back, then the whole arm thrown out flat from a long
  // low lunge, and it whips back across him
  risingEmber: { fx: 'lash', def: { wt: 9, str: 1.4, mag: 0.35, wind: -0.26, sfx: 'windC',
    keys: [[-0.32, 'fnReG', 0.16], [-0.15, 'fnReLoad', 0.17], [0, 'fnReS', 0.15, 'in'], [0.14, 'fnReF', 0.135, 'out'], [0.34, 'fnReE', 0.16]] } },          // (no slash: the arm's throw is too wide for the blade's own fire; the whip is its fire)
  // Heartfire. Gravebreaker: he pulls the blade out low, leaps with it over his head, and drives it into the floor
  heartfire: { fx: 'cross', def: { wt: 12, str: 2.2, mag: 0.8, wind: -0.3, sfx: 'windC',
    keys: [[-0.42, 'fnHfG', 0.12], [-0.235, 'fnHfA', 0.185, 'out'], [-0.165, 'fnHfLoad', 0.07], [0, 'fnHfS', 0.165, 'in'], [0.16, 'fnHfF', 0.15, 'out'], [0.37, 'fnHfE', 0.16]], slash: { a0: 115, a1: -85, r: 46, w: 12 } } },
  // Cinder Wheel. Crescent Reap: a full turn on the lead foot with the blade out at arm's length
  cinderWheel: { fx: 'wheel', def: { wt: 8, str: 0.8, mag: 0.3, wind: -0.28, sfx: 'windC',
    keys: [[-0.3, 'fnCwG', 0.16], [-0.16, 'fnCwLoad', 0.14], [0, 'fnCwS', 0.16, 'in'], [0.14, 'fnCwF', 0.135, 'out'], [0.32, 'fnCwE', 0.16]], slash: { a0: -175, a1: 10, r: 52, w: 11 } } },
  // Searing Brand. Widow's Line: a fencer's guard, the point on it, then his longest lunge, and he rocks back
  searBrand: { fx: 'brand', def: { wt: 7, str: 0.8, mag: 0.3, wind: -0.1, sfx: 'windA',
    keys: [[-0.3, 'fnSbG', 0.16], [-0.115, 'fnSbLoad', 0.185], [0, 'fnSbS', 0.115, 'in'], [0.14, 'fnSbF', 0.135, 'out'], [0.36, 'fnSbE', 0.18]] } },
  // Blazing Rush. Broken Leash: turned back round to it, low as a hound, he springs flat out through it a third time and
  // lands in a long slide past it
  blazingRush: { fx: 'star', def: { wt: 8, str: 0.85, mag: 0.3, wind: -0.08, sfx: 'brBlink',
    keys: [[-0.36, 'fnBrG', 0.18], [-0.12, 'fnBrLoad', 0.24], [0, 'fnBrS', 0.12, 'in'], [0.16, 'fnBrF', 0.15, 'out']] },
    tail: [[0.44, 'fnBrSt', 0.2], [0.68, 'fnBrTurn', 0.18], [1.08, 'home', 0.4]], end: 1.12 },
  // Phoenix Spiral. Riposte: up out of the slam, wound across his body, one rising backhand right through it, and he
  // finishes tall, off the floor, the blade out behind him
  phoenixSpiral: { fx: 'wings', def: { wt: 10, str: 1.1, mag: 0.45, wind: -0.28, sfx: 'windC',
    keys: [[-0.32, 'fnPsG', 0.16], [-0.16, 'fnPsLoad', 0.16], [0, 'fnPsS', 0.16, 'in'], [0.16, 'fnPsF', 0.15, 'out'], [0.4, 'fnPsE', 0.22]], slash: { a0: -150, a1: 100, r: 50, w: 12 } } },
  // Sunbreaker (from where he stands). Umbral Rend: sunk low with the blade at his hip, one pull across that throws a
  // crescent of fire over the burning floor. Thrown THROW before it lands (the blow is when it gets there)
  sunbreaker: { fx: 'crescent', throw: 0.36, def: { wt: 10, str: 1.3, mag: 0.6, wind: -0.62, sfx: 'windC',
    keys: [[-0.66, 'fnSuG', 0.16], [-0.51, 'fnSuLoad', 0.15], [-0.36, 'fnSuS', 0.15, 'in'], [-0.2, 'fnSuF', 0.16, 'out'], [0.16, 'fnSuE', 0.28]] } },
  // Backdraft. Feral Pounce: still up in the blast, he springs down on it, the blade trailed, and rakes it across as he
  // lands in a slide
  backdraft: { fx: 'rake', def: { wt: 9, str: 1.0, mag: 0.35, wind: -0.2, sfx: 'windC',
    keys: [[-0.34, 'fnBdG', 0.14], [-0.21, 'fnBdA', 0.13, 'out'], [-0.14, 'fnBdLoad', 0.07], [0, 'fnBdS', 0.14, 'in'], [0.16, 'fnBdF', 0.15, 'out'], [0.36, 'fnBdE', 0.19]] } },
  // Wildfire Relay. Bloodwing: bent low with his arms spread like wings, the blade one of them, a spin round through it,
  // and every fire it lit leaps up at once
  wildfire: { fx: 'flare', def: { wt: 8, str: 0.7, mag: 0.3, all: true, wind: -0.26, sfx: 'windC',
    keys: [[-0.32, 'fnWrG', 0.16], [-0.165, 'fnWrLoad', 0.155], [0, 'fnWrS', 0.165, 'in'], [0.16, 'fnWrF', 0.15, 'out'], [0.36, 'fnWrE', 0.16]] } },          // (no slash: the spin's blade fire closed into a ring over him)
  // Firebreak (2026-12-28: every move of his has one now). Up off his knee, the blade torn up out of the split he made, and the wall comes with it
  firebreak: { fx: 'none', def: { wt: 9, str: 0.8, mag: 0.3, wind: -0.28, sfx: 'windC',
    keys: [[-0.34, 'fnPsG', 0.16], [-0.18, 'fnPsLoad', 0.16], [0, 'fnPsS', 0.17, 'in'], [0.16, 'fnPsF', 0.15, 'out'], [0.4, 'fnPsE', 0.22]] } },
  // Hearthguard. With both presses clean the fire he put round the party goes out at everyone else: the one hit of a move that otherwise only looks after people
  // (all: every enemy; the engine turns him to them)
  hearthguard: { fx: 'none', def: { wt: 8, str: 0.6, mag: 0.6, all: true, wind: -0.3, sfx: 'windC',
    keys: [[-0.4, 'fnSuG', 0.18], [-0.18, 'fnSuLoad', 0.22], [0, 'fnSuS', 0.17, 'in'], [0.16, 'fnSuF', 0.16, 'out'], [0.5, 'fnSuE', 0.28]] } },
};
// His last four moves are films (js/plus/ash-end-*.js). Each draws its own extra hit (scene.encore), and says there when it lands and how much longer it makes the
// film: AE.film puts those times here, over these
Object.assign(HERO_FIN, {
  // his three older ultimates: what's seen of it is in js/ash-again-fin.js, on the clock of these
  lastEmber: { fx: 'none', gap: 2.1, end: 1.6, tail: [[1.2, 'settle', 0.24], [1.56, 'home', 0.32]], def: { wt: 14, str: 1.3, mag: 0.6, wind: -0.2,
    keys: [[-1.42, 'leUp', 0.4], [-0.62, 'leG', 0.2], [-0.42, 'leFlick', 0.09, 'in'], [-0.06, 'leTurn', 0.24], [0, 'leTurn', 0.05]] } },
  twinEmbers: { fx: 'none', gap: 2.15, end: 1.7, tail: [[1.3, 'settle', 0.24], [1.66, 'home', 0.32]], def: { wt: 14, str: 1.4, mag: 0.7, wind: -0.2,
    keys: [[-1.45, 'teFace', 0.34], [-0.94, 'teFace', 0.05], [-0.76, 'teCatch', 0.07, 'out'], [-0.44, 'teG', 0.24], [-0.12, 'teLoad', 0.28], [0, 'teS', 0.12, 'in'], [0.2, 'teF', 0.16, 'out'], [0.7, 'teE', 0.3]] } },
  furnace: { fx: 'none', at: 23.35, more: 2.95, end: 1.3, tail: [[0.98, 'ready', 0.22], [1.26, 'home', 0.3]], def: { wt: 14, str: 1.3, mag: 1.1, all: true, wind: -0.2,
    keys: [[-1.62, 'ready', 0.2], [-1.44, 'fuUp', 0.14, 'out'], [-1.28, 'fuDown', 0.12, 'in'], [-0.5, 'fuGrip', 0.3], [-0.12, 'fuGrip', 0.05], [0, 'fuTear', 0.11, 'in'], [0.24, 'fuEnd', 0.16, 'out']] } },
  runawayBlade: { fx: 'none', at: 4.56, more: 1.9, def: { wt: 10, str: 2.2, mag: 0.9, wind: -0.3, keys: [[0, 'ready', 0.1]] } },
  ashfall: { fx: 'none', at: 5.44, more: 1.25, def: { wt: 10, str: 1.3, mag: 1.5, all: true, wind: -0.3, keys: [[0, 'ready', 0.1]] } },
  splitSecond: { fx: 'none', at: 6.62, more: 1.42, def: { wt: 13, str: 4.6, mag: 2.2, wind: -0.3, keys: [[0, 'ready', 0.1]] } },
  // the Old Mammoth hooks its tusks under all of them (js/arena-call-mammoth.js, CMM_HOOK), and his sword goes up with it
  callMammoth: { fx: 'none', gap: 2.1, end: 2.12, tail: [[0.7, 'brandHigh', 0.1], [1.0, 'cfWatch', 0.3], [1.66, 'cfWatch', 0.3], [2.0, 'home', 0.26]], def: { wt: 14, str: 1.9, all: true, quiet: true, body: true, wind: -1.35, keys: [[-1.3, 'settle', 0.24], [-0.75, 'cfWatch', 0.24], [-0.3, 'brandLow', 0.16], [0, 'brandRise', 0.05, 'in'], [0.12, 'brandHigh', 0.1, 'out']] } },
  everyEmber: { fx: 'none', at: 17.02, more: 3.0, def: { wt: 16, str: 4.2, mag: 4.6, wind: -0.3, keys: [[0, 'ready', 0.1]] } },
});
for (const id in HERO_FIN) HERO_FIN[id].def.fin = id;
// How long after the last press the finishing hit lands: his follow-through out, then its own wind-up
function finGap(D, b) {
  if (D.gap) return D.gap;
  const out = Math.max(0, ...b.def.keys.map(k => k[0])), lead = -Math.min(0, ...D.def.keys.map(k => k[0]));
  return Math.max(0.58, out + 0.12 + lead);
}

// ---------------------------------------------------------------- the page: poses, slow motion, effects, sounds
if (typeof document !== 'undefined') (function heroFin() {
  const PI = Math.PI, P = GCH.poses;
  const add = (n, q, x) => {
    P[n] = gcFlat(q, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x));
  };
  // Each finisher catches the last ordinary follow-through, then shifts to a new
  // support leg. Give the landing its own key so it can absorb the blow before recovery.
  const pose = (id, x, ...marks) => add('fn' + id, ashPose(...marks), x);
  const coil = { coil: 1 };

  // Oathbreaker. Fold back low, then drive all the way up through the front foot.
  pose('HcG', coil, [1, 7, 7], [15, -9], [1, -6, 60], [-1.76, -0.39], -1.16);
  pose('HcLoad', coil, [-9, 5, 1], [4, -12, 3], [-19, 4, 56], [-2.98, -0.03], -0.74);
  pose('HcS', {}, [9, 11, 6], [16, -5, 0, 3], [34, 4, 67], [-0.08, 0.19], 0.12);
  pose('HcF', {}, [10, 15, -5], [15, -2, 0, 9], [12, 6, 112], [0, 2.32], 0.7);
  pose('HcE', {}, [8, 12, -2], [15, 0], [16, 9, 93], [0.1, 1.24], 0.4);

  // Severance. The point trails on the exit. Stand up behind the target and flick it clean.
  pose('QsG', coil, [-3, 9, 1], [10, -11], [-6, -4, 77], [-2.57, 0.48], -0.9);
  pose('QsLoad', coil, [-9, 4, 9], [5, -12], [-13, 7, 45], [-3.08, 0.02], 0.84, [14, -8, 58]);
  pose('QsS', { bk: 0.62, air: 3 }, [4, 6, 12], [10, -11, 4, 3], [30, 4, 55], [-0.08, 0.02], -0.74, [-8, -12, 68]);
  pose('QsF', { bk: 1.08 }, [5, 4, 9], [16, -10], [3, 10, 61], [2.88, 0.16], -0.6, [23, -7, 47]);
  pose('QsSt', { bk: 1.08 }, [3, 14, -2], [10, -7], [-4, 8, 56], [3, 0.12], 0.2, [9, -9, 61]);
  pose('QsTurn', { bk: 1.08, spin: -PI }, [-2, 9, 3], [9, -11], [14, 6, 76], [0, 0.81], 0.24);

  // Serpent's Lash. Open the chest and let the loose arm take the blade right around.
  pose('ReG', coil, [-2, 11, -4], [12, -10], [5, 9, 79], [-0.81, 0.61], 0.7, [17, -11, 65]);
  pose('ReLoad', coil, [-7, 12, -6], [3, -11, 9], [-23, 10, 94], [-2.96, 0.24], 1.19, [9, -14, 88]);
  pose('ReS', {}, [10, 7, 11], [18, -5, 0, 2], [38, 4, 64], [-0.07, 0.01], -0.62, [0, -16, 85]);
  pose('ReF', {}, [12, 5, 9], [18, -3, 0, 3], [14, 16, 78], [1.93, 0.51], -1.09, [5, -10, 52]);
  pose('ReE', {}, [8, 8, 5], [18, -3], [1, 9, 66], [2.94, 0.19], -0.57, [20, -9, 53]);

  // Gravebreaker. Pull out of the thrust, spring up, hang the sword behind the
  // shoulders for a beat, then bury the cut and stay down on one knee.
  pose('HfG', coil, [-6, 4, 8], [8, -12], [6, 4, 61], [-0.51, 0.22], 0.49);
  pose('HfA', { air: 38, coil: 1 }, [1, 14, -3], [11, -11, 13, 6], [6, 3, 116], [0, 2.08], 0.31);
  pose('HfLoad', { air: 43, coil: 1 }, [-3, 10, -8], [9, -15, 11, 10], [-17, 4, 104], [0, 3.48], 0.58);
  pose('HfS', {}, [8, 10, 10], [16, -5, 0, 5], [34, 3, 83], [0, -0.28], -0.24);
  pose('HfF', {}, [10, 4, 12], [16, -5, 0, 2], [28, 4, 68], [0, -0.26], -0.44);
  pose('HfE', {}, [8, 6, 8], [16, -5], [24, 4, 72], [0, -0.3], -0.26);

  // Crescent Reap. Turn away on the landing, drop the centre of gravity,
  // sweep level at the knees and brake with the free arm.
  pose('CwG', { spin: -1.55, air: 10 }, [1, 11, 3], [8, -10, 9, 4], [14, 8, 89], [-0.3, 0.95], 0.65, [-11, -10, 79]);
  pose('CwLoad', { spin: -2.94, coil: 1 }, [-4, 6, 6], [9, -11], [20, 8, 65], [0, 0.12], 0.8, [-14, -10, 62]);
  pose('CwS', {}, [7, 6, 8], [14, -8], [33, 6, 57], [0, 0.04], -0.44, [-6, -13, 86]);
  pose('CwF', { spin: 1.25 }, [6, 6, 7], [14, -7, 0, 6], [28, 6, 76], [0.89, 0.5], -0.62, [-7, -8, 78]);
  pose('CwE', {}, [4, 8, 4], [14, -7], [9, 10, 68], [2.83, 0.23], 0.24, [18, -12, 55]);

  // Widow's Line. Turn the raised point onto the target, then stamp and extend.
  pose('SbG', coil, [-3, 14, -4], [7, -7, 8], [0, 7, 94], [0, 1.15], 0.34);
  pose('SbLoad', coil, [-8, 10, -3], [2, -12, 7], [-11, 9, 90], [-0.07, -0.18], 0.98, [9, -6, 79]);
  pose('SbS', {}, [10, 10, 9], [18, -4, 0, 4], [36, 4, 76], [0, -0.02], -0.81, [-1, -11, 94]);
  pose('SbF', {}, [13, 6, 11], [18, -2, 0, 2], [40, 3, 69], [0, 0.12], -0.94, [3, -16, 99]);
  pose('SbE', {}, [2, 11, -3], [15, -8], [8, 6, 82], [0, 0.16], 0.25);

  // Broken Leash. Bound out of the turn, clearing the floor before the long skid.
  pose('BrG', { bk: -0.31, spin: 1.28 }, [0, 10, 3], [12, -9, 5], [-4, 7, 84], [-1.9, 0.57], 0.68);
  pose('BrLoad', { bk: -0.31, coil: 1 }, [-8, 5, 10], [6, -11], [-14, 7, 68], [-2.96, 0.26], 1.04, [16, -8, 53]);
  pose('BrS', { bk: 0.54, air: 7 }, [2, 7, 12], [8, -13, 9, 4], [33, 5, 62], [-0.15, -0.1], -0.59, [-8, -9, 75]);
  pose('BrF', { bk: 1.1 }, [0, 5, -5], [15, -11], [18, 4, 68], [0.28, 0.55], -0.39, [-16, -7, 48]);
  pose('BrSt', { bk: 1.1 }, [6, 13, 2], [13, -4], [19, 6, 83], [0.02, 1.39], -0.08);
  pose('BrTurn', { bk: 1.1, spin: PI }, [0, 8, 6], [11, -10], [16, 6, 62], [-0.23, 0.32], -0.28);

  // Riposte. Spring from the bottom of the slam, kick the trailing heel up and land wide.
  const near = { bk: 0.08 };
  pose('PsG', near, [3, 7, 8], [14, -7], [7, -4, 61], [-1.21, -0.39], -1.12);
  pose('PsLoad', { ...near, coil: 1 }, [-6, 4, 6], [8, -11], [-15, 7, 48], [-2.82, -0.16], 0.84, [14, -9, 53]);
  pose('PsS', { ...near, air: 6 }, [7, 12, 5], [14, -5, 9], [32, 6, 63], [-0.14, 0.19], -0.54, [-7, -8, 79]);
  pose('PsF', { ...near, air: 31 }, [2, 14, -7], [10, -12, 6, 12], [4, 8, 111], [0, 2.8], 0.16, [-17, -7, 60]);
  pose('PsE', near, [5, 6, 6], [14, -9], [19, 5, 85], [0, 1.17], -0.24);

  // Umbral Rend. A planted throw. Let the point complete its arc while the fire travels.
  const ranged = { adv: 0 };
  pose('SuG', ranged, [0, 11, -3], [11, -10], [2, 7, 89], [-1.68, 0.79], 0.84);
  pose('SuLoad', { ...ranged, coil: 1 }, [-8, 6, 1], [6, -12], [-18, 8, 60], [-2.98, 0.05], 1.17, [13, -7, 64]);
  pose('SuS', ranged, [8, 9, 8], [15, -6], [33, 4, 69], [-0.06, 0.14], -0.59, [-3, -14, 74]);
  pose('SuF', ranged, [9, 13, 1], [15, -3, 0, 5], [15, 12, 101], [1.06, 1.05], -0.67, [0, -9, 51]);
  pose('SuE', ranged, [5, 10, 3], [15, -5], [14, 7, 78], [0.06, 0.27], 0.22);

  // Feral Pounce. Fold the legs in mid-air, dive shoulder first, catch the ground low.
  pose('BdG', { air: 22 }, [2, 11, -3], [11, -10, 10, 4], [12, 6, 105], [0, 1.98], 0.33);
  pose('BdA', { air: 29 }, [-2, 9, 1], [9, -14, 11, 8], [-8, 8, 96], [0, 2.84], 0.81, [18, -8, 66]);
  pose('BdLoad', { air: 26, coil: 1 }, [0, 8, 9], [10, -14, 8, 9], [-9, 8, 83], [0, 3.18], 0.88, [19, -7, 50]);
  pose('BdS', { bk: 0.08 }, [8, 8, 11], [16, -6, 0, 5], [34, 6, 72], [0, -0.21], -0.7, [0, -12, 73]);
  pose('BdF', { bk: 0.13 }, [10, 4, 11], [16, -5], [19, -6, 60], [-1.26, -0.52], -1.23, [4, 9, 62]);
  pose('BdE', { bk: 0.13 }, [4, 8, 6], [16, -5], [6, -6, 71], [-2.3, 0.06], -0.88, [20, 7, 73]);

  // Bloodwing. Spread both arms, pull them in for the turn, then open at full extension.
  pose('WrG', { spin: -1.22 }, [4, 9, 5], [14, -8], [25, 9, 92], [-0.12, 0.37], -0.24, [-10, -9, 92]);
  pose('WrLoad', { spin: -2.91, coil: 1 }, [-6, 6, 1], [7, -11, 4], [9, 8, 57], [-0.03, 0.06], 0.79);
  pose('WrS', {}, [7, 11, 5], [14, -6, 0, 4], [33, 6, 71], [0, 0.13], -0.62, [-6, -11, 91]);
  pose('WrF', { spin: 1.41, air: 6 }, [4, 14, -4], [12, -8, 3, 10], [18, 10, 104], [0.59, 0.92], -0.52, [-16, -9, 93]);
  pose('WrE', {}, [6, 7, 5], [15, -8], [16, 6, 83], [-0.27, 1.01], -0.15);

  // ---- slow motion. As his last press lands with a finishing hit to come, the clock slows while he winds up, snaps
  // back for the cut, all but stops on contact, and eases out while he holds his finish (View.slowmo, as the counters)
  const SLOW_FIN = { rate: 0.3, inT: 0.06, prep: 0.3, hit: 0.42, stop: 0.08, stopT: 0.02, outT: 0.45, zoom: 1.75, punch: 2.12, dark: 0.34 };
  const hl0 = View.heroLands;
  View.heroLands = function (e) {
    const r = hl0.call(this, e), a = e.act;
    if (a.move.scene || a.move.call) return r;          // (a film draws its own extra hit: scene.encore, js/plus/ash-end-kit.js)
    if (a.fin && a.fin.from === e.blow) { if (Settings.motion !== 'reduced') finSlow(this, a, e); if (a.fin.D.throw) finThrow(this, a); }
    if (e.blow.fin && a.fin) finLand(this, e);
    return r;
  };
  function finSlow(V, a, e) {
    const b = a.fin.blow, foes = V.F.living('enemy'), wide = (a.move.all || b.def.all) && foes.length > 1;
    // (from where he strikes; a hit he throws from where he stands is framed on the ones it hits, the throw flying in:
    // framed on him as well, the punch on contact zoomed in on the empty floor between them)
    const xs = wide ? foes.map(u => u.x) : [a.target.x], x0 = Math.min(a.move.ranged ? Infinity : V.strikeAt(a).x, ...xs), x1 = Math.max(...xs);
    const P = wide ? Object.assign({}, SLOW_FIN, { zoom: 1.3, punch: 1.45 }) : SLOW_FIN;
    const cx = wide ? (x0 + x1) / 2 : a.target.x - V.dirOf(a.actor) * (a.move.ranged ? 30 : 18);
    V.slowmo = { t0: Math.max(e.t + 0.05, b.L - P.hit), x: cx, y: a.target.y - 30, ex: a.target.x, hx: cx, P, hold: 0.06 };          // (hold needs hx: where it drifts to while it stays in)
    const lead = V.slowmo.t0 - e.t;
    Sfx.play('slowmo', lead); const d = Math.max(0.1, b.L - V.slowmo.t0 - 0.02); if (SOUNDS.asPull) Sfx.play('asPull', lead + 0.02, { d, id: a.id }); else Sfx.play('cxSwellFire', lead + 0.02, d);          // (2026-12-16: it was played with no length, which threw)
  }
  // a hit thrown from where he stands (Sunbreaker's crescent): it leaves the blade D.throw before the blow and gets to the
  // one it was aimed at as it lands, then goes on through the rest
  function finThrow(V, a) {
    const D = a.fin.D, L = a.fin.blow.L, dir = V.dirOf(a.actor), c = V.contactAt(a), x0 = a.actor.x + dir * 24, sd = (V.F.n || 1) * 7 + 3;
    const foes = V.F.living('enemy'), far = Math.max(...foes.map(q => q.x)) + 150, v = Math.max(60, (c.x - x0) / D.throw), t0 = L - D.throw;
    Fx.kind('finCrescent', { x0, x1: far, y: c.y, dir, t0, life: (far - x0) / v, seed: sd });
    foes.forEach((q, i) => Fx.kind('finFlare', { x: q.x, y: q.y, h: 46, hitBehind: q, t0: t0 + Math.max(0, q.x - x0) / v, life: 0.6, seed: sd + i }));
  }
  function finLand(V, e) {
    const a = e.act, D = a.fin.D, dir = V.dirOf(a.actor), c = V.contactAt(a), u = a.target, t = e.t + 0.01;
    // (no whole-screen flash from the move's own effects, js/skillfx.js: held by the slow motion's stop, it washed the
    // screen out; the blow that wins the fight keeps its own)
    if (!e.finale && typeof HeroFx !== 'undefined' && HeroFx.flashes) HeroFx.flashes = HeroFx.flashes.filter(f => f.t0 < e.t - 1e-6);
    if (SOUNDS.asEnd) Sfx.play('asEnd'); else { Sfx.play('cxHitHero'); Sfx.play('ignite', 0.04); Sfx.play('cxTailHero', 0.5); }          // (asEnd, js/plus/ash-sfx.js: the three together rang for over a second after every finisher)
    const foes = V.F.units.filter(q => q.side === 'enemy' && (!q.down || q === u));
    const sd = (V.F.n || 1) * 7 + 3;
    switch (D.fx) {
      case 'pillar': Fx.kind('finPillar', { x: c.x, y: u.y, h: 82, hitBehind: u, t0: t, life: 0.95, seed: sd }); break;
      case 'sever': Fx.kind('finSever', { x0: c.x - 54, x1: c.x + 54, y: c.y, hitBehind: u, t0: t, life: 0.85, seed: sd }); break;
      case 'lash': { const sx = V.strikeAt(a).x;          // (from his leading hand, low in the lunge: on contact the pose is still leaving the wind-up)
        Fx.kind('finLash', { x0: sx + dir * 16, y0: a.actor.y - 15, x1: c.x + dir * 54, y1: c.y - 6, dir, hitBehind: u, t0: t - 0.02, life: 0.55, seed: sd }); break; }
      case 'cross':
        Fx.kind('finCross', { x: u.x, y: u.y, t0: t, life: 1.15, seed: sd });
        Fx.kind('finCrossFire', { x: u.x, y: u.y, hitBehind: u, t0: t, life: 0.9, seed: sd }); break;
      case 'wheel': {
        const far = Math.max(...foes.map(q => q.x)) + 30;
        Fx.kind('finWheel', { x0: c.x - 8, x1: far, y: u.y, t0: t, life: 0.7, seed: sd });
        Fx.kind('finScorch', { x0: c.x - 8, x1: far, y: u.y + 1, t0: t, life: 1.6, go: 0.7, seed: sd });
        foes.forEach((q, i) => { const at = t + 0.7 * clamp((q.x - c.x + 8) / (far - c.x + 8), 0, 1); Fx.kind('finFlare', { x: q.x, y: q.y, h: 26, hitBehind: q, t0: at, life: 0.55, seed: sd + i }); });
        break;
      }
      case 'brand':
        Fx.kind('finBrand', { x: u.x, y: u.y, t0: t, life: 1.5, seed: sd });
        Fx.kind('finPoint', { x: c.x, y: c.y, dir, hitBehind: u, t0: t, life: 0.5, seed: sd }); break;
      case 'star': Fx.kind('finStar', { x: c.x, y: c.y + 2, dir, hitBehind: u, t0: t, life: 0.8, seed: sd }); break;
      case 'wings': Fx.kind('finWings', { x: c.x, y: c.y + 4, dir, hitBehind: u, t0: t, life: 1.0, seed: sd }); break;
      case 'crescent': break;          // (thrown before it lands: finThrow)
      case 'rake': Fx.kind('finRake', { x: c.x, y: c.y, dir, t0: t - 0.02,          /* (in front: raked across him) */ life: 0.7, seed: sd }); break;
      case 'flare':
        foes.forEach((q, i) => Fx.kind('finFlare', { x: q.x, y: q.y, h: q === u ? 40 : 32, hitBehind: q, t0: t + 0.03 * i, life: 0.8, seed: sd + i }));
        Fx.kind('finWings', { x: c.x, y: c.y + 6, dir, hitBehind: u, t0: t, life: 0.7, seed: sd, small: true }); break;
    }
    // Keep the silhouette clear at contact. The follow-through kicks dust off the
    // supporting foot as hitstop releases. Passing cuts land beyond the target.
    const release = e.t + (V.warp ? V.warp.hold : 0), pass = D.fx === 'sever' || D.fx === 'star';
    const mark = V.strikeAt(a).x;
    const foot = a.move.ranged ? a.actor.x : pass ? 2 * a.target.x - mark : mark;
    Fx.dust({ x: foot + dir * 12, y: a.actor.y, dir: -dir, n: D.fx === 'cross' ? 9 : 5, t0: release + (pass ? 0.12 : 0) });
    V.lights.push({ x: c.x, y: c.y, r: 70, col: [255, 170, 100], a: 0.16, t0: release, life: 0.34 });
  }

  // ---- the effects. Each is new; all are drawn behind whoever they land on (FX_FLOOR, or hitBehind)
  const RAMP = ['#ffffff', '#fff2c4', '#ffd070', '#ff9a34', '#e8581e', '#a8281a', '#4a0e12'];
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  // a tapered stroke of fire along pts ([x, y, w] each): a white core, gold and orange round it, a dark red rim.
  // fade 0..1 thins it out by a dither
  function stroke(q, pts, fade, seed) {
    const lay = [[1.35, 6], [1.0, 4], [0.62, 2], [0.3, 0]];
    for (const [k, ci] of lay) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [xa, ya, wa] = pts[i], [xb, yb, wb] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya)));
        for (let s = 0; s < n; s++) {
          const f = s / n, x = lerp(xa, xb, f), y = lerp(ya, yb, f), r = lerp(wa, wb, f) * k;
          if (r < 0.35) continue;
          const R = Math.ceil(r);
          for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
            if (dx * dx + dy * dy > r * r + 0.3) continue;
            const hx = Math.round(x + dx), hy = Math.round(y + dy);
            if (fade > 0 && bayer(hx, hy) < fade) continue;
            if (ci === 6 && hash2(hx, hy, seed) < 0.35) continue;
            px(q, hx, hy, RAMP[ci]);
          }
        }
      }
    }
  }
  // embers: n sparks thrown from (x, y), rising (up > 0) or falling, each its own life
  function embers(q, e, dt, n, x, y, spd, up, sd) {
    for (let i = 0; i < n; i++) {
      const L = 0.35 + 0.5 * hash2(i, sd, 1), k = dt / L; if (k >= 1) continue;
      const an = (hash2(i, sd, 2) - 0.5) * 2.4 - PI / 2, v = spd * (0.5 + hash2(i, sd, 3));
      const ex = x + Math.cos(an) * v * dt * (up > 0 ? 0.6 : 1), ey = y + Math.sin(an) * v * dt * (up > 0 ? 1 : 0.4) + (up > 0 ? -up * dt * dt * 20 : 60 * dt * dt);
      px(q, ex, ey, RAMP[k < 0.3 ? 1 : k < 0.6 ? 2 : k < 0.85 ? 3 : 5]);
    }
  }
  // fire standing up out of a source: skBlaze (the game's one coherent fire body, js/skillfx.js)
  const blaze = (q, x0, y0, W, H, src, len, t, seed, wind = 0) => skBlaze(q, x0, y0, W, H, src, { len, t, seed, wind, wisp: 0.8 });
  FX_FLOOR.add('finCross'); FX_FLOOR.add('finWheel'); FX_FLOOR.add('finScorch'); FX_FLOOR.add('finBrand');          // (the crescent is drawn in front: it cuts through them, not behind them)

  Object.assign(FX_KINDS, {
    // Oathbreaker: the rising cut leaves a column of fire standing where it went up, burning down from the top
    finPillar(q, e, u, dt, t) {
      const h = e.h * easeOut(Math.min(1, dt / 0.12)), cool = smooth((u - 0.35) / 0.65), top = e.y - h * (1 - 0.6 * cool);
      blaze(q, e.x - 18, e.y - e.h - 30, 36, e.h + 32, (x, y) => (y > top && y <= e.y && Math.abs(x - e.x) <= 4 - 2 * (y - top) / h) ? 0.95 * (1 - cool) : 0, 22 * (1 - 0.5 * cool), t, e.seed);
      if (dt < 0.1) stroke(q, [[e.x, e.y, 1], [e.x, e.y - e.h * 0.9, 2.4], [e.x, e.y - e.h, 0.5]], dt / 0.1, e.seed);
      embers(q, e, dt, 18, e.x, e.y - e.h * 0.6, 90, 1, e.seed);
    },
    // Severance: one thin white line straight across it; a beat later it splits open into a seam of fire that spills
    finSever(q, e, u, dt) {
      const grow = easeOut(Math.min(1, dt / 0.05)), xa = lerp((e.x0 + e.x1) / 2, e.x0, grow), xb = lerp((e.x0 + e.x1) / 2, e.x1, grow);
      const op = dt < 0.24 ? 0 : easeOut((dt - 0.24) / 0.12), fade = smooth((u - 0.6) / 0.4);
      for (let x = Math.round(xa); x <= xb; x++) {
        const k = Math.abs(x - (e.x0 + e.x1) / 2) / ((e.x1 - e.x0) / 2), d = op * 3.2 * (1 - k * k);
        if (fade > 0 && bayer(x, e.y) < fade) continue;
        if (op <= 0) { px(q, x, e.y, '#ffffff'); if (k < 0.8 && bayer(x, 1) > 0.5) { px(q, x, e.y - 1, RAMP[1]); px(q, x, e.y + 1, RAMP[2]); } continue; }
        for (let y = -Math.ceil(d) - 1; y <= Math.ceil(d) + 1; y++) {
          const a = Math.abs(y), c = a > d + 0.5 ? (hash2(x, y, e.seed) < 0.5 ? null : RAMP[6]) : a > d - 0.6 ? RAMP[1] : a > d * 0.5 ? RAMP[3] : hash2(x >> 1, Math.floor(dt * 14), e.seed) < 0.4 ? RAMP[2] : RAMP[4];
          if (c) px(q, x, e.y + y, c);
        }
      }
      if (op > 0) for (let i = 0; i < 16; i++) {
        const sx = lerp(e.x0 + 10, e.x1 - 10, hash2(i, e.seed, 4)), st = 0.24 + 0.2 * hash2(i, e.seed, 5), k = dt - st; if (k < 0 || k > 0.45) continue;
        px(q, sx + (hash2(i, e.seed, 6) - 0.5) * 20 * k, e.y + 3 + 140 * k * k, RAMP[k < 0.15 ? 1 : k < 0.3 ? 3 : 5]);
      }
    },
    // Serpent's Lash: a whip of fire that snakes out flat past it and cracks at its tip
    finLash(q, e, u, dt) {
      const reach = easeOut(Math.min(1, dt / 0.14)), fade = smooth((u - 0.45) / 0.55), pts = [];
      for (let i = 0; i <= 24; i++) {
        const s = i / 24 * reach, w = Math.sin(s * PI * 2.6 - dt * 22) * 6 * s * (1 - u);
        pts.push([lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) + w, 2.6 * (1 - s) + 0.6]);
      }
      stroke(q, pts, fade, e.seed);
      const tip = pts[pts.length - 1];
      if (dt > 0.12 && dt < 0.26) { const k = (dt - 0.12) / 0.14, L = 3 + 9 * easeOut(k); for (let r = 1; r <= L; r++) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) if (r < L * (1 - k * 0.5)) px(q, tip[0] + ax * r, tip[1] + ay * r, RAMP[r < 3 ? 0 : r < 6 ? 2 : 4]); }
      embers(q, e, dt - 0.12, 12, tip[0], tip[1], 120, 0, e.seed);
    },
    // Gravebreaker, on the floor: a cross split open where the blade went in, glowing, cooling from its ends
    finCross(q, e, u, dt) {
      const open = easeOut(Math.min(1, dt / 0.1)), cool = smooth((u - 0.3) / 0.7);
      const arm = (ax, ay, L) => { for (let s = -L * open; s <= L * open; s += 0.5) { const k = Math.abs(s) / L, x = e.x + ax * s, y = e.y + ay * s; if (k > 1 - cool * 0.9) continue; if (bayer(Math.round(x), Math.round(y)) < cool * 0.7) continue; px(q, x, y, k < 0.3 ? RAMP[1] : k < 0.65 ? RAMP[3] : RAMP[5]); if (k < 0.7) { px(q, x, y - 1, RAMP[6]); if (k < 0.4) px(q, x, y + 1, RAMP[4]); } } };
      arm(1, 0.16, 30); arm(0.8, -0.3, 22);
    },
    finCrossFire(q, e, u, dt, t) {
      const k = 1 - smooth((u - 0.2) / 0.8), L = 34 * k;
      blaze(q, e.x - 34, e.y - 60, 68, 64, (x, y) => {
        const a = Math.abs(y - e.y - 0.16 * (x - e.x)) < 1.5 && Math.abs(x - e.x) < 28, b = Math.abs(y - e.y + 0.3 * (x - e.x) / 0.8) < 1.5 && Math.abs(x - e.x) < 18;
        return (a || b) && y <= e.y + 1 ? 0.9 * k : 0;
      }, Math.max(2, L), t, e.seed);
    },
    // Crescent Reap: a burning wheel that rolls out along the floor through every one of them
    finWheel(q, e, u, dt, t) {
      const k = smooth(u), cx = lerp(e.x0, e.x1, k), cy = e.y - 15, R = 14, rot = dt * 16, fade = smooth((u - 0.8) / 0.2);
      for (let a = 0; a < TAU; a += 0.045) {
        const x = cx + Math.cos(a) * R * 0.55, y = cy + Math.sin(a) * R, hot = Math.sin(a * 3 - rot) > 0.2;
        if (fade && bayer(Math.round(x), Math.round(y)) < fade) continue;
        px(q, x, y, hot ? RAMP[1] : RAMP[3]); px(q, x - 1, y, RAMP[5]);
      }
      for (let s = 0; s < 4; s++) { const a = rot + s * PI / 2; for (let r = 2; r < R; r++) { const x = cx + Math.cos(a) * r * 0.55, y = cy + Math.sin(a) * r; if (!(fade && bayer(Math.round(x), Math.round(y)) < fade)) px(q, x, y, r < 5 ? RAMP[0] : RAMP[2]); } }
      blaze(q, cx - 16, cy - 36, 32, 52, (x, y) => (Math.abs(Math.hypot((x - cx) / 0.55, y - cy) - R) < 2 && y < cy) ? 0.85 * (1 - fade) : 0, 12, t, e.seed, -0.3);
    },
    // and the floor it went over, scorched and glowing, going dark from the near end
    finScorch(q, e, u, dt) {
      const head = lerp(e.x0, e.x1, smooth(Math.min(1, dt / e.go)));
      for (let x = Math.round(e.x0); x < head; x++) {
        const age = (dt - e.go * (x - e.x0) / (e.x1 - e.x0)) / (e.life - e.go * 0.5); if (age > 1) continue;
        for (let y = -2; y <= 2; y++) { if (Math.abs(y) === 2 && hash2(x, y, e.seed) < 0.6) continue; if (bayer(x, e.y + y) < age) continue; px(q, x, e.y + y, age < 0.15 ? RAMP[2] : age < 0.4 ? RAMP[4] : Math.abs(y) < 2 ? RAMP[5] : RAMP[6]); }
      }
    },
    // Widow's Line: a brand burned into the floor under it, a diamond with a cross through it, that fades from its rim
    finBrand(q, e, u, dt, t) {
      const k = easeOut(Math.min(1, dt / 0.16)), cool = smooth((u - 0.25) / 0.75), rx = 22 * k, ry = 6 * k;
      // (burned in: low flames lick up out of it at first, so it reads as fire on the floor and not as a drawn outline)
      const lick = (1 - smooth(u / 0.55)) * k;
      if (lick > 0.02) blaze(q, e.x - 24, e.y - 26, 48, 34, (x, y) => (Math.abs(x - e.x) / (rx + 1) + Math.abs(y - e.y) / (ry + 1) <= 1 ? 0.85 * lick : 0), 6 + 10 * lick, t, e.seed);
      const edge = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (bayer(Math.round(x), Math.round(y)) < cool) continue; px(q, x, y, c); px(q, x + 1, y, c); } };          // (two pixels wide)
      const hot = cool < 0.3 ? RAMP[1] : cool < 0.6 ? RAMP[3] : RAMP[5];
      edge(e.x - rx, e.y, e.x, e.y - ry, hot); edge(e.x, e.y - ry, e.x + rx, e.y, hot); edge(e.x + rx, e.y, e.x, e.y + ry, hot); edge(e.x, e.y + ry, e.x - rx, e.y, hot);
      edge(e.x - rx * 0.55, e.y, e.x + rx * 0.55, e.y, RAMP[cool < 0.4 ? 0 : 4]); edge(e.x, e.y - ry * 0.6, e.x, e.y + ry * 0.6, RAMP[cool < 0.4 ? 0 : 4]);
      edge(e.x - rx - 2, e.y + 1, e.x, e.y + ry + 1, RAMP[6]); edge(e.x, e.y + ry + 1, e.x + rx + 2, e.y + 1, RAMP[6]);
    },
    // and where the point went in: a spike of heat out its far side
    finPoint(q, e, u, dt) {
      const L = 10 + 34 * easeOut(Math.min(1, dt / 0.08)), fade = smooth((u - 0.3) / 0.7);
      stroke(q, [[e.x - e.dir * 6, e.y, 3], [e.x + e.dir * L * 0.5, e.y, 2.6], [e.x + e.dir * L, e.y, 0.4]], fade, e.seed);
      embers(q, e, dt, 10, e.x + e.dir * L * 0.7, e.y, 80, 0, e.seed);
    },
    // Broken Leash: a third line, flat across the X; then all of it bursts at once into a star
    finStar(q, e, u, dt) {
      const L = 62 * easeOut(Math.min(1, dt / 0.06)), fade = smooth((u - 0.55) / 0.45);
      if (dt < 0.3) stroke(q, [[e.x - e.dir * L, e.y, 0.5], [e.x, e.y, 2.4], [e.x + e.dir * L, e.y, 0.5]], dt / 0.3 * 0.5, e.seed);
      if (dt >= 0.22) {
        const k = easeOut(Math.min(1, (dt - 0.22) / 0.14));
        for (let i = 0; i < 6; i++) {
          const a = i * PI / 3 + PI / 6 * (i & 1 ? 0.2 : 0), R = (i & 1 ? 26 : 40) * k;
          stroke(q, [[e.x, e.y, 3.2 * (1 - fade)], [e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.85, 0.4]], fade, e.seed + i);
        }
        embers(q, e, dt - 0.22, 22, e.x, e.y, 130, 0, e.seed);
      }
    },
    // Riposte: two wings of fire opening up and out from the cut, feather by feather, and lifting as they go
    finWings(q, e, u, dt) {
      const open = easeOut(Math.min(1, dt / 0.22)), fade = smooth((u - 0.45) / 0.55), s = e.small ? 0.65 : 1, lift = -14 * smooth(u) * s;
      for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
        // (the wing on his side is shorter and held higher: full size, it was drawn over him)
        const near = side === -(e.dir || 1), a = (-PI / 2) + side * (near ? 0.25 + 0.2 * i : 0.35 + 0.28 * i) * open, L = (34 + 10 * i) * s * open * (near ? 0.62 : 1), bend = side * 0.25;
        const p = []; for (let j = 0; j <= 6; j++) { const f = j / 6, aa = a + bend * f; p.push([e.x + Math.cos(aa) * L * f, e.y + lift + Math.sin(aa) * L * f, 2.2 * (1 - f) + 0.4]); }
        stroke(q, p, Math.max(fade, i * 0.06), e.seed + i * 7 + side);
      }
      embers(q, e, dt, 16, e.x, e.y + lift, 70, 1, e.seed);
    },
    // Umbral Rend: a crescent of fire thrown flat across the floor and through every one of them
    finCrescent(q, e, u, dt) {
      const cx = lerp(e.x0, e.x1, u), fade = smooth((u - 0.62) / 0.38), R = 26;          // (fading out once it is through them)
      const p = []; for (let j = 0; j <= 16; j++) { const a = (-1.1 + 2.2 * j / 16), w = Math.sin(PI * j / 16); p.push([cx + e.dir * Math.cos(a) * R * 0.5, e.y + Math.sin(a) * R, 0.5 + 3.4 * w]); }
      stroke(q, p, fade, e.seed);
      for (let i = 0; i < 14; i++) { const b = hash2(i, e.seed, 1), x = cx - e.dir * (6 + 40 * b), y = e.y + (hash2(i, e.seed, 2) - 0.5) * R * 1.6; if (x * e.dir > e.x0 * e.dir) px(q, x, y, RAMP[b < 0.3 ? 2 : b < 0.7 ? 4 : 6]); }
    },
    // Feral Pounce: three claw marks of fire raked down across it one after another, dripping
    finRake(q, e, u, dt) {
      const fade = smooth((u - 0.5) / 0.5);
      for (let i = 0; i < 3; i++) {
        const k = dt - i * 0.05; if (k <= 0) continue;
        const L = 34 * easeOut(Math.min(1, k / 0.07)), ox = (i - 1) * 7, x0 = e.x + ox - e.dir * 12, y0 = e.y - 18 + i * 2;
        stroke(q, [[x0, y0, 0.4], [x0 + e.dir * L * 0.45, y0 + L * 0.5, 2.4], [x0 + e.dir * L * 0.7, y0 + L * 0.85, 0.4]], fade, e.seed + i);
        embers(q, e, k - 0.06, 5, x0 + e.dir * L * 0.5, y0 + L * 0.6, 40, 0, e.seed + i * 3);
      }
    },
    // the fire on one of them leaping up at once
    finFlare(q, e, u, dt, t) {
      const k = easeOut(Math.min(1, dt / 0.08)) * (1 - smooth((u - 0.3) / 0.7));
      blaze(q, e.x - 22, e.y - e.h - 30, 44, e.h + 32, (x, y) => (y > e.y - e.h * 0.55 && y <= e.y && Math.abs(x - e.x) < 13 - 9 * (e.y - y) / e.h) ? 0.95 * k : 0, Math.max(2, e.h * k), t, e.seed);
    },
  });
})();

// A last press with its own slow motion, and then the extra hit's: the interface stays away in between instead of coming back for a blink (js/main.js, drawing the fight).
function finHide(F, t) {
  const a = F.act; if (!a || !a.actor || a.actor.side !== 'hero' || !HERO_FIN[a.id]) return 0;
  const P = a.blows.filter(b => !b.fin && b.input !== 'auto'), q = P[P.length - 1]; if (!q) return 0;
  if (!q.grade) { if (View.slowK(t) > 0) a.slowAt = t; return 0; }
  if (a.slowAt == null || q.L - a.slowAt > 0.15 || P.some(b => b.grade !== 'clean')) return 0;
  return a.fin ? (t < a.fin.blow.L ? 1 : 0) : !a.done && t < q.L + 1.2 ? 1 : 0;          // (Wildfire spreads first, and only then is there an extra hit)
}
