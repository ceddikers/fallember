'use strict';
// THE GLEANER (area 2 act 2, plan 25 section 1, "Gleaner"; stand-in name): its moves, kit, mind and test fights (data and
// engine hooks only: tools/check.js loads this file in Node). Drawn in js/foes/gleaner.js. Look C, "the Lamp" (the
// user's pick, 2026-12-10): one of the ash people, a child's size beside a Herder, the Herders' clay mask far too big,
// a coat too long whose tails drag, a carrying frame on its back that holds a basket of gathered embers over its head
// like a lamp, and iron tongs as long as it is tall. They gather embers; the hero's sword has one in it.
//
// Every move takes its embers out of the lamp over its head:
//   glPick    Pick and Throw   Reaches up into the lamp with the tongs three times (the click is the tell, each time),
//                              cocks them back over its head and whips them forward: three low, flat embers. The third burns.
//   glSpill   Spill            Braces its feet and bows right over (the tell): the frame tips the lamp out over its
//                              head and the embers pour down in front and roll along the row, slower as they go.
//   glSnatch  Snatch the Stray Its mask turns to the hero's sword and stays there (the tell). It runs in low, clamps the
//                              tongs on the weapon and wrenches with both feet braced; sparks pour off the blade, over
//                              its shoulder and up into the lamp, which flares. It lets go and tumbles back.
//                              Taken in full: the hero loses 1 Focus; anyone else loses 20 Kindle (once Kindle is unlocked).
//   glHand    Hand Off         (with an Ashwalker whose blade is cold) It reaches up into the lamp for its brightest
//                              ember, holds it up, and tosses it in a high arc onto the Ashwalker's blade, which
//                              catches. No blow: the Ashwalker's blade is lit (the same lit as Strike the Match).
//   glJab     Hot Tongs        (alone) It holds the tongs up in the lamp until their tips glow (the tell), runs in,
//                              pulls the hot tongs back over its shoulder (facing the party) and jabs. Burn 1.
//   glScatter Scatter          It swats the lamp's basket from below with the tongs (the tell: the tongs cocked
//                              under it): a spray of embers goes up high, and it scurries back out from under them
//                              while they fall one behind another on one of the party. It acts sooner after (Haste).

const GL_SNATCH_KINDLE = 20;          // Kindle a non-hero loses to Snatch the Stray, taken in full
const GL_SCATTER_HASTE = 2;           // (its own action spends one: see the jackal's yip)
const GL_HAND_CATCH = 1.65;           // Hand Off: when the tossed ember lands on the Ashwalker's blade, from the move's start

Object.assign(MOVES, {
  // ---- Pick and Throw: reach (0.36 before), pluck (the click, 0.3 before), cock, throw (0.15 before): the ember flies 0.15 s
  glPick: {
    name: 'Pick and Throw', who: 'gleaner', ranged: true, delay: 0.9,
    lead: [[0.3, 'pkSet', 0.3]],
    blows: [1.0, 1.6, 2.2].map((at, i) => ({
      at, input: 'guard', wt: 3, mag: 0.35, wind: -0.1, pick: i + 1, inflict: i === 2 ? { id: 'burn', n: 1 } : undefined,
      keys: [[-0.36, 'pkUp', 0.08, 'out'], [-0.3, 'pkPluck', 0.06, 'in'], [-0.2, 'pkCock', 0.1, 'lin'], [-0.14, 'pkThrow', 0.05, 'in'], [0, 'pkThrowF', 0.14, 'out']],
    })),
    tail: [[0.3, 'pkSet', 0.3], [0.7, 'idle', 0.4, 'out']], end: 0.72,
  },
  // ---- Spill: the bow held from 0.75, the pour at 1.05; the rolling line reaches each of the row in turn
  glSpill: {
    name: 'Spill', who: 'gleaner', ranged: true, spread: 'sweep', delay: 1.0,
    lead: [[0.35, 'spBrace', 0.35], [0.75, 'spBow', 0.4, 'out'], [1.0, 'spTip', 0.25, 'in'], [1.22, 'spPour', 0.22, 'out']],
    blows: [0, 1, 2].map(i => ({
      at: [1.6, 2.15, 2.7][i], input: 'guard', wt: 3, mag: 0.4, wind: -0.2, spill: i + 1, slot: i, pass: 0, inflict: { id: 'burn', n: 1 },
      keys: [[0, 'spPour', 0]],
    })),
    tail: [[0.3, 'spRight', 0.3, 'out'], [0.7, 'idle', 0.4]], end: 0.72,
  },
  // ---- Snatch the Stray (48 off: the tongs' length): the look from 0.2, the run 0.55 to 0.85, the clamp at 1.2
  glSnatch: {
    name: 'Snatch the Stray', who: 'gleaner', reach: 48, delay: 1.0, aimKind: 'hero',
    lead: [[0.25, 'snLook', 0.25], [0.5, 'snLook2', 0.25], [0.68, 'snRun1', 0.18, 'lin'], [0.86, 'snRun2', 0.18, 'lin'], [0.96, 'snCrouch', 0.1, 'out']],
    blows: [
      { at: 1.2, input: 'guard', wt: 6, str: 0.5, wind: -0.2, snatch: true,
        keys: [[-0.1, 'snReach', 0.1, 'in'], [0, 'snClamp', 0.05, 'in'], [0.16, 'snWrench', 0.16, 'out'], [0.36, 'snWrench2', 0.2], [0.56, 'snWrench', 0.2]] },
    ],
    tail: [[0.66, 'snLetGo', 0.1, 'out'], [0.84, 'snRoll1', 0.18, 'lin'], [1.0, 'snRoll2', 0.16, 'lin'], [1.2, 'snSit', 0.2, 'out'], [1.5, 'snUp', 0.3], [1.85, 'back1', 0.35], [2.2, 'idle', 0.35, 'out']], end: 2.22,
  },
  // ---- Hand Off, with an Ashwalker: reach 0.55, the pluck 0.75, held up 0.95, the toss 1.2, the catch at 1.65 (no blow)
  glHand: {
    name: 'Hand Off', who: 'gleaner', ranged: true, delay: 0.9, blows: [], hand: true,
    lead: [[0.3, 'hdTurn', 0.3], [0.55, 'hdUp', 0.25, 'out'], [0.75, 'hdPluck', 0.12, 'in'], [0.95, 'hdHold', 0.2, 'out'], [1.12, 'hdCock', 0.17], [1.2, 'hdToss', 0.06, 'in'], [1.38, 'hdTossF', 0.18, 'out'],
      [1.7, 'hdWatch', 0.3], [2.0, 'hdWatch', 0], [2.35, 'idle', 0.35, 'out']],
    tail: [], end: 2.4,
  },
  // ---- Hand Off, alone (40 off): the tongs in the lamp 0.3 to 0.9 (their tips heat), the run, the jab at 1.42
  glJab: {
    name: 'Hot Tongs', who: 'gleaner', reach: 40, delay: 1.0,
    lead: [[0.3, 'jbUp', 0.3, 'out'], [0.6, 'jbHeat', 0.3], [0.9, 'jbHeat2', 0.3], [1.0, 'jbDown', 0.1, 'out'], [1.08, 'jbRun', 0.08, 'lin']],
    blows: [
      { at: 1.42, input: 'guard', wt: 6, str: 0.6, wind: -0.2, jab: true, inflict: { id: 'burn', n: 1 },
        keys: [[-0.2, 'jbTurn', 0.12, 'out'], [-0.04, 'jbWind', 0.04, 'lin'], [0, 'jbJab', 0.04, 'in'], [0.16, 'jbJabF', 0.16, 'out']] },
    ],
    tail: [[0.4, 'jbJabF', 0.24], [0.7, 'back1', 0.3], [1.1, 'idle', 0.4, 'out']], end: 1.12,
  },
  // ---- Scatter: the swat at 0.75 throws all four; they land 1.40, 1.66, 1.92, 2.18 (one behind another)
  glScatter: {
    name: 'Scatter', who: 'gleaner', ranged: true, delay: 0.9,
    lead: [[0.3, 'scCrouch', 0.3], [0.58, 'scCock', 0.28, 'out'], [0.75, 'scSwat', 0.06, 'in'], [0.9, 'scSwatF', 0.15, 'out'], [1.05, 'scRun1', 0.15, 'lin'], [1.2, 'scRun2', 0.15, 'lin'], [1.32, 'scHide', 0.12, 'out']],
    blows: [1.4, 1.66, 1.92, 2.18].map((at, i) => ({
      at, input: 'guard', wt: 2, mag: 0.3, wind: -0.1, scatter: i + 1,
      keys: [[0, 'scHide', 0]],
    })),
    tail: [[0.3, 'scPeek', 0.3], [0.7, 'idle', 0.4, 'out']], end: 0.72,
  },
});

// The mind. Hand Off first while an Ashwalker beside it has a cold blade; Snatch the Stray at the hero when he is on
// the stage (every other turn at most); otherwise its other moves, never the same twice running.
function glAshCold(F, u) {
  return F.units.find(q => q.side === 'enemy' && !q.down && q !== u && KITS[q.kind] && KITS[q.kind].art === 'ashwalker'
    && !(typeof awIsLit === 'function' ? awIsLit(q) : q.lit)) || null;
}
function glAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; if (id === 'glScatter') { u.haste = Math.max(u.haste || 0, GL_SCATTER_HASTE); u.slow = 0; } return id; };
  if (glAshCold(F, u) && m.prev !== 'glHand') return done('glHand');
  const hero = F.living('hero').some(q => q.kind === 'hero');
  if (hero && m.prev !== 'glSnatch' && F.rng() < 0.5) return done('glSnatch');
  const ids = ['glPick', 'glSpill', 'glJab', 'glScatter'].concat(hero ? [] : ['glSnatch']).filter(id => id !== m.prev && !(id === 'glScatter' && u.haste > 0));
  return done(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.gleaner = { name: 'Gleaner', art: 'gleaner', hp: 700, stats: { str: 30, mag: 60, def: 6, res: 14, spd: 34, eva: 20 }, stagger: 16,
  weak: ['water'], resist: ['fire'], moves: ['glPick', 'glSpill', 'glSnatch', 'glHand', 'glJab', 'glScatter'], ai: glAi };

FIGHTS.gleaner = { name: 'A Gleaner', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'gleaner', x: 440, y: FIGHT_Y }] };
FIGHTS.gleanerAw = { name: 'A Gleaner and an Ashwalker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'ashwalker', x: 430, y: FIGHT_Y + 10 }, { kind: 'gleaner', x: 500, y: FIGHT_Y - 18 }] };
if (typeof withParty === 'function') {
  FIGHTS.gleanerAct = withParty(FIGHTS.gleaner, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.gleanerAwAct = withParty(FIGHTS.gleanerAw, [{ kind: 'mage' }, { kind: 'duelist' }], []);
}

// ---- engine hooks
{
  // Hand Off: the Ashwalker it tosses to is picked as the move starts (a.handTo) and its blade is lit then, in the
  // engine (so the fight plays the same however it is drawn); js/foes/gleaner.js keeps it looking cold until the
  // ember lands on it (GL_HAND_CATCH).
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && moveId === 'glHand') {
      const to = glAshCold(F, actor);
      a.handTo = to;
      if (to) { to.lit = true; to.litAt = a.t0 + GL_HAND_CATCH; fightEmit(F, 'awLit', { unit: to, by: actor }); }
    }
    return r;
  };
  // Snatch the Stray, taken in full: the hero loses a Focus; anyone else loses Kindle (only once it is unlocked)
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), T = a.target;
    if (b.def && b.def.snatch && b.grade !== 'clean' && b.grade !== 'good' && !b.sidestep && T && !T.down && T.side === 'hero') {
      if (T.kind === 'hero') { if (T.focus > 0) { T.focus -= 1; fightEmit(F, 'glSnatched', { unit: T, by: a.actor, focus: 1 }); } }
      else if (F.kindle && !T.kindled && (T.kin || 0) > 0) { const n = Math.min(T.kin, GL_SNATCH_KINDLE); T.kin -= n; fightEmit(F, 'glSnatched', { unit: T, by: a.actor, kin: n }); }
    }
    return r;
  };
}
