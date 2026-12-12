'use strict';
// THE DRAGON'S MOVES (plan 25 section 3.3: area 2's last boss). Data only: tools/check.js can load this in Node. Drawn in
// js/foes/dragon.js, its effects in js/foes/dragon-fx.js.
// DRAFTS (2026-12-12, "can you show me some abilities"): four of the twenty, to look at. Not loaded by index.html, no mind
// of its own yet: its stages, rules and the other moves come once these are approved.
//   drClaws    Ember Claws         (stage 1) walks up; a rake with each forefoot, then up on its hind legs and the near one
//                                  comes down with all its weight. Each claw burns a line in the ground.
//   drBreath   Cinder Breath       (stage 1) the glow climbs its neck in three steps; jaw almost on the floor, one low
//                                  stream, four pulses. The fire stays where it ends (a burning place).
//   drHammer   Hammerfall          (stage 2) one wingbeat and it's gone out of the top; it comes down on one of them, all
//                                  four feet.
//   drFlame    Hundred-Year Flame  (stage 3) plants itself, takes one long breath in, and breathes it out across the whole
//                                  field, slowly, from one side to the other: three pulses on each of them.
const drBlow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  drClaws: {
    name: 'Ember Claws', who: 'dragon', reach: 70, delay: 1.3,
    lead: [[0.24, 'drWalk0', 0.24], [1.0, 'drWalk', 0.76, 'lin']],
    blows: [
      drBlow(1.5, [[-0.12, 'drC1w', 0.34, 'out'], [0, 'drC1', 0.12, 'in'], [0.14, 'drC1f', 0.14, 'out']], { wt: 6, str: 0.4, wind: -0.5, body: true }),
      drBlow(2.05, [[-0.12, 'drC2w', 0.28, 'out'], [0, 'drC2', 0.12, 'in'], [0.14, 'drC2f', 0.14, 'out']], { wt: 6, str: 0.4, body: true }),
      drBlow(3.05, [[-0.34, 'drC3w', 0.46, 'out'], [-0.16, 'drC3w', 0], [0, 'drC3', 0.16, 'in'], [0.2, 'drC3f', 0.18, 'out']], { wt: 12, str: 0.7, body: true, big: true }),
    ],
    tail: [[0.7, 'drC3f', 0.1], [1.1, 'drUp', 0.4], [2.0, 'drWalkB', 0.8, 'lin'], [2.4, 'idle', 0.4, 'out']], end: 2.4,
  },
  drBreath: {
    name: 'Cinder Breath', who: 'dragon', ranged: true, delay: 1.3, el: 'fire',
    lead: [[0.4, 'drB1', 0.4], [0.62, 'drB2', 0.14], [0.8, 'drB2', 0], [0.96, 'drB3', 0.14], [1.14, 'drB3', 0], [1.34, 'drB4', 0.18], [1.5, 'drB4', 0], [1.8, 'drBlow', 0.28, 'in']],
    blows: [2.05, 2.4, 2.75, 3.1].map((at, i) => drBlow(at, [[-0.1, 'drBlow', 0.1], [0, 'drBlowP', 0.08, 'in'], [0.16, 'drBlow', 0.16, 'out']], Object.assign({ wt: 3, mag: 0.4, el: 'fire', inflict: { id: 'burn', n: 1 } }, i === 3 ? { place: true } : {}))),
    tail: [[0.3, 'drBlow', 0.1], [0.62, 'drBEnd', 0.3], [1.3, 'idle', 0.6]], end: 1.35,
  },
  drHammer: {
    name: 'Hammerfall', who: 'dragon', reach: 46, delay: 1.5,
    lead: [[0.4, 'drHmC', 0.4, 'out'], [0.52, 'drHmC', 0], [0.68, 'drHmL', 0.14, 'in'], [0.95, 'drHmU', 0.27, 'lin'], [1.16, 'drHmT', 0.21, 'lin'], [1.66, 'drHmO', 0.46]],
    blows: [drBlow(2.25, [[-0.46, 'drHmO', 0.02], [-0.02, 'drHmS', 0.42, 'in'], [0, 'drHmH', 0.03, 'lin'], [0.1, 'drHmD', 0.1, 'out']], { wt: 16, str: 1.5, body: true, big: true })],
    tail: [[0.55, 'drHmD', 0.2], [1.0, 'drHmR', 0.4], [1.2, 'drHmC2', 0.2], [1.5, 'drHmB', 0.28, 'lin'], [1.86, 'drHmB2', 0.34, 'lin'], [2.0, 'drHmE', 0.12, 'in'], [2.5, 'idle', 0.5, 'out']], end: 2.5,
  },
  drFlame: {
    name: 'Hundred-Year Flame', who: 'dragon', ranged: true, delay: 1.7, spread: 'row', el: 'fire', signature: true, plan: (F, a) => drSlots(F, a),
    lead: [[0.5, 'drF1', 0.5], [1.7, 'drF2', 1.1], [1.95, 'drF2', 0], [2.3, 'drFB', 0.26, 'in']],
    blows: [0, 1, 2].flatMap(s => [0, 1, 2].map(i => drBlow(2.65 + s * 1.15 + i * 0.36, [[0, ['drFB', 'drFM', 'drFE'][s], i ? 0.2 : 0.4]], { slot: s, wt: 3, mag: 0.3, el: 'fire' }))),
    tail: [[0.35, 'drFE', 0.1], [0.8, 'drFx', 0.4], [1.5, 'drFx2', 0.4], [2.1, 'idle', 0.6]], end: 2.1,
  },
});
// each blow goes to the fighter of its slot: the row from the back to the front, as the breath crosses it
function drSlots(F, a) {
  const row = F.living('hero').filter(h => !h.off).sort((p, q) => p.y - q.y);
  a.blows = a.blows.filter(b => b.def.slot < row.length);
  a.blows.forEach((b, i) => { b.i = i; b.tgt = row[b.def.slot]; });
  if (a.blows.length) a.target = a.blows[0].tgt;
}
KITS.dragon = { name: 'The Dragon', art: 'dragon', boss: true, hp: 30000, stats: { str: 60, mag: 90, def: 30, res: 26, spd: 22 }, stagger: 80,
  weak: ['frost', 'water'], resist: ['fire'], moves: ['drClaws', 'drBreath', 'drHammer', 'drFlame'], ai(F, u) { const m = u.mem, k = KITS.dragon.moves; return k[m.i = ((m.i == null ? -1 : m.i) + 1) % k.length]; } };
FIGHTS.dragon = { name: 'The Dragon', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'dragon', x: 470, y: FIGHT_Y }] };
