'use strict';
// THE BLACK SUN'S MOVES (plan 25 section 3.3: area 2's last boss). Data only: tools/check.js can load this in Node. Drawn in
// js/foes/blacksun.js, its effects in js/foes/blacksun-fx.js.
// The user approved the body and the first four moves ("keep going", 2026-12-12); the rest of the fight was built after that.
//
// HIS RULES
//  - The swords. A perfect block of one of them breaks it, and it stays out of the ring (a perfect block of the four at once
//    breaks two). With all seven broken the ring goes out: he falls, loses a turn and is open, and then it is lit again.
//  - Stage 1, on the ground. At 65% he takes the sky.
//  - Stage 2, in the air: swords and lances do half, arrows and spells do it in full and bring him down (his stagger).
//    Brought down, he is on the ground for two of his turns before he goes up again.
//  - At 35% he falls and lies still. He is playing dead: hit him and he bites whoever did it. Left alone for a round,
//    he gets up having done nothing.
//  - Stage 3: his fire burns white-gold. Molten Heart leaves his chest open until his next turn: frost and water hits
//    on him then do half as much again. At 20%, once, the Ember Clash; at 10%, once, The Sun Comes Down.
//
//   blkFangs   Black Fangs         glides up and coils; the whole spine throws the head out and the jaws shut on them; it
//                                  hooks back up from below; then he rears to his full height and falls on them.
//   blkBreath  Cinder Breath       the glow climbs his neck in three steps; jaw almost on the floor, one low stream, four
//                                  pulses. The fire stays where it ends (a burning place).
//   blkSwords  Dead Men's Swords   the ring swells and every sword in it turns to point. One flies at each of them, in any
//                                  order; the last four climb over the one he chose first and drop together. Then he calls them
//                                  all back out of the ground.
//   blkFlame   Hundred-Year Flame  takes one long breath in while the ring comes round in front of his mouth, and breathes
//                                  through it: white, across the whole field, three pulses on each of them.
const blkBlow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  blkFangs: {
    name: 'Black Fangs', who: 'blackSun', reach: 116, delay: 1.2,
    lead: [[0.2, 'blkGl0', 0.2], [1.0, 'blkGl', 0.8, 'lin']],
    blows: [
      blkBlow(1.75, [[-0.2, 'blkF1w', 0.55, 'out'], [-0.12, 'blkF1w', 0], [-0.03, 'blkF1o', 0.09, 'in'], [0, 'blkF1', 0.03, 'lin'], [0.14, 'blkF1f', 0.14, 'out']], { wt: 7, str: 0.45, wind: -0.6, body: true }),
      blkBlow(2.4, [[-0.16, 'blkF2w', 0.32, 'out'], [0, 'blkF2', 0.14, 'in'], [0.16, 'blkF2f', 0.16, 'out']], { wt: 7, str: 0.45, body: true }),
      blkBlow(3.55, [[-0.42, 'blkF3w', 0.5, 'out'], [-0.2, 'blkF3h', 0.22], [0, 'blkF3', 0.2, 'in'], [0.12, 'blkF3f', 0.12, 'out']], { wt: 14, str: 0.85, body: true, big: true }),
    ],
    tail: [[0.6, 'blkF3f', 0.1], [1.1, 'blkUp', 0.5], [1.95, 'blkGlB', 0.85, 'lin'], [2.35, 'idle', 0.4, 'out']], end: 2.35,
  },
  blkBreath: {
    name: 'Cinder Breath', who: 'blackSun', ranged: true, delay: 1.2, el: 'fire',
    lead: [[0.4, 'blkB1', 0.4], [0.62, 'blkB2', 0.14], [0.8, 'blkB2', 0], [0.96, 'blkB3', 0.14], [1.14, 'blkB3', 0], [1.34, 'blkB4', 0.18], [1.5, 'blkB4', 0], [1.8, 'blkBl', 0.28, 'in']],
    blows: [2.05, 2.4, 2.75, 3.1].map((at, i) => blkBlow(at, [[-0.1, 'blkBl', 0.08], [0, 'blkBlP', 0.08, 'in'], [0.16, 'blkBl', 0.16, 'out']], Object.assign({ wt: 3, mag: 0.4, el: 'fire', inflict: { id: 'burn', n: 1 } }, i === 3 ? { place: true } : {}))),
    tail: [[0.3, 'blkBl', 0.1], [0.62, 'blkBEnd', 0.3], [1.3, 'idle', 0.6]], end: 1.35,
  },
  blkSwords: {
    name: 'Dead Men\'s Swords', who: 'blackSun', ranged: true, delay: 1.25, spread: 'row', mix: true, signature: true, plan: (F, a) => blkArms(F, a),
    lead: [[0.45, 'blkS1', 0.45, 'out'], [1.15, 'blkS2', 0.65], [1.45, 'blkS3', 0.25, 'out']],
    blows: [
      blkBlow(2.05, [[-0.44, 'blkS3', 0.1], [-0.34, 'blkSt', 0.1, 'in'], [-0.05, 'blkS3', 0.26, 'out'], [0, 'blkS3', 0.02]], { wt: 6, str: 0.5, sword: 1 }),
      blkBlow(2.75, [[-0.44, 'blkS3', 0.06], [-0.34, 'blkSt', 0.1, 'in'], [-0.05, 'blkS3', 0.26, 'out'], [0, 'blkS3', 0.02]], { wt: 6, str: 0.5, sword: 1 }),
      blkBlow(3.4, [[-0.44, 'blkS3', 0.04], [-0.34, 'blkSt', 0.1, 'in'], [-0.05, 'blkS3', 0.26, 'out'], [0, 'blkS3', 0.02]], { wt: 6, str: 0.5, sword: 1 }),
      blkBlow(4.95, [[-1.05, 'blkS4', 0.3, 'out'], [-0.28, 'blkS4', 0], [0, 'blkS5', 0.2, 'in'], [0.2, 'blkS5', 0]], { wt: 13, str: 1, big: true, sword: 2 }),
    ],
    tail: [[0.55, 'blkS5', 0.1], [0.95, 'blkS6', 0.35, 'out'], [1.9, 'blkS6', 0], [2.5, 'idle', 0.6]], end: 2.5,
  },
  blkFlame: {
    name: 'Hundred-Year Flame', who: 'blackSun', ranged: true, delay: 1.3, spread: 'row', el: 'fire', signature: true, plan: (F, a) => blkSlots(F, a),
    lead: [[0.55, 'blkH1', 0.55], [1.75, 'blkH2', 1.15], [2.18, 'blkH2', 0], [2.43, 'blkHB', 0.22, 'in']],
    blows: [0, 1, 2].flatMap(s => [0, 1, 2].map(i => blkBlow(2.65 + s * 1.15 + i * 0.36, [[0, ['blkHB', 'blkHM', 'blkHE'][s], i ? 0.2 : s ? 0.27 : 0.2]], { slot: s, wt: 3, mag: 0.3, el: 'fire' }))),
    tail: [[0.35, 'blkHE', 0.1], [0.8, 'blkHx', 0.4], [1.5, 'blkHx2', 0.5], [2.2, 'idle', 0.7]], end: 2.2,
  },
});
// each blow goes to the fighter of its slot: the row from the back to the front, as the breath crosses it
function blkSlots(F, a) {
  const row = F.living('hero').filter(h => !h.off).sort((p, q) => p.y - q.y);
  a.blows = a.blows.filter(b => b.def.slot < row.length);
  a.blows.forEach((b, i) => { b.i = i; b.tgt = row[b.def.slot]; });
  if (a.blows.length) a.target = a.blows[0].tgt;
}

// his ultimate: two flares at each of them, in any order; then the landing, in another
function blkSunPlan(F, a) {
  const r = makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 11, 1597334677)) >>> 0), mix = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, H = F.living('hero').filter(h => !h.off), one = mix(H.slice()), two = mix(H.slice());
  a.blows = a.blows.filter(b => b.def.slot < H.length); a.blows.forEach((b, i) => { b.i = i; b.tgt = (b.def.land ? two : one)[b.def.slot]; }); if (a.blows.length) a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- the rest of them
//   blkCoil    Black Coil          slides along the floor and winds his own body round them, then tightens it three times.
//   blkDevour  Devour              jaws wide, the ring open behind him like a second mouth: he breathes their fire in, one
//                                  fighter at a time. Not blocked: it takes 30 Kindle and heals him.
//   blkSky     Takes the Sky       up off the ground, out of the top and once round over them, to hang in the air.
//   blkComet   Black Comet         out of the top, and back down along one line at the one he picked, jaws first, his whole
//                                  length after it, along the floor and up again.
//   blkWheel   Burning Wheel       the ring comes off his back with the swords for spokes and rolls through them all, out of
//                                  one side, and falls back into place from above.
//   blkAnswer  Playing Dead        the bite of one who was not dead.
//   blkWake    (he gets up)        his fire turns white-gold.
//   blkHeart   Molten Heart        the plate over his heart opens; two heartbeats, two rings of heat each, on one of them.
//   blkClash   Ember Clash         his breath, and the hero's answer: a swing that throws fire back at it, then eight pushes.
//                                  Enough of them in time and it goes back down his throat. (drawn in blacksun-clash.js)
//   blkSun     The Sun Comes Down  his ultimate, an eclipse (drawn in blacksun-sun.js). He swims round the wound until it is
//                                  black. Six flares, two at each of them: every one blocked perfectly takes a twelfth off the
//                                  landing. Then it goes dark, and he falls, and the ground goes up under each of them.
const BLK_PARTY = new Set(['blkSwords', 'blkDevour', 'blkFlame', 'blkWheel', 'blkSun']);
const blkStageOf = u => (u.mem && u.mem.st) || 1;
Object.assign(MOVES, {
  blkCoil: {
    name: 'Black Coil', who: 'blackSun', ranged: true, delay: 1.4, ownClock: true, fly: true,
    lead: [[0.3, 'blkFly', 0.3], [1.8, 'blkCl', 0.5]],
    blows: [2.25, 2.95, 3.75].map((at, i) => blkBlow(at, [[-0.2, 'blkClW', i ? 0.3 : 0.2], [-0.14, 'blkClW', 0], [0, 'blkSq', 0.14, 'in'], [0.16, 'blkCl', 0.16, 'out']], { wt: i === 2 ? 11 : 6, str: [0.4, 0.4, 0.7][i], body: true, big: i === 2 })),
    tail: [[0.5, 'blkFly', 0.3], [1.7, 'blkFly', 0], [2.2, 'idle', 0.45]], end: 2.2,
  },
  blkDevour: {
    name: 'Devour', who: 'blackSun', ranged: true, delay: 1.2, spread: 'row', mix: true, el: 'fire',
    lead: [[0.4, 'blkDv0', 0.4], [0.95, 'blkDv', 0.5, 'out']],
    blows: [1.8, 2.5, 3.2].map(at => blkBlow(at, [[-0.12, 'blkDvP', 0.36], [0, 'blkDvS', 0.1, 'in'], [0.14, 'blkDv', 0.14, 'out']], { wt: 4, mag: 0.35, el: 'fire', eats: true })),
    tail: [[0.45, 'blkDvE', 0.3], [1.0, 'blkDvE', 0], [1.5, 'idle', 0.5]], end: 1.5,
  },
  blkSky: { name: 'Takes the Sky', who: 'blackSun', ranged: true, delay: 0.7, fly: true, ownClock: true, lead: [[0.3, 'blkUpW', 0.3, 'out'], [0.55, 'blkUpW', 0], [0.8, 'blkFlyJ', 0.2, 'in'], [1.3, 'blkFly', 0.3], [2.2, 'blkFly', 0], [2.7, 'idle', 0.5]], blows: [], tail: [], end: 2.7 },
  blkComet: {
    name: 'Black Comet', who: 'blackSun', ranged: true, delay: 1.25, ownClock: true, fly: true, signature: true,
    lead: [[0.35, 'blkUpW', 0.35, 'out'], [0.6, 'blkFly', 0.2, 'in'], [2.0, 'blkFly', 0]],
    blows: [blkBlow(2.65, [[-0.3, 'blkFlyJ', 0.15], [-0.04, 'blkFlyJ', 0], [0, 'blkFlyB', 0.04, 'in'], [0.2, 'blkFly', 0.2, 'out']], { wt: 15, str: 1.5, body: true, big: true })],
    tail: [[1.7, 'blkFly', 0], [2.2, 'idle', 0.5]], end: 2.2,
  },
  blkWheel: {
    name: 'Burning Wheel', who: 'blackSun', ranged: true, delay: 1.2, spread: 'row', pass: true, ownClock: true, signature: true,
    lead: [[0.4, 'blkWh1', 0.4], [1.15, 'blkWh2', 0.75, 'in'], [1.34, 'blkWhT', 0.16, 'in'], [1.6, 'blkWhF', 0.24, 'out']],
    blows: [2.1, 2.6, 3.1].map(at => blkBlow(at, [[0, 'blkWhF', 0.3]], { wt: 8, str: 0.6, sword: 1 })),
    tail: [[0.4, 'blkWhF', 0.1], [0.9, 'blkWhU', 0.4], [1.35, 'blkWhU', 0], [1.47, 'blkWhC', 0.1, 'in'], [2.1, 'idle', 0.6]], end: 2.1,
  },
  blkAnswer: {
    name: 'Playing Dead', who: 'blackSun', reach: 116, delay: 1.2, fromStance: true,
    lead: [[0.3, 'blkAnW', 0.3]],
    blows: [blkBlow(0.95, [[-0.24, 'blkAnW', 0.1], [0, 'blkF1o', 0.22, 'in'], [0.04, 'blkF1', 0.04, 'lin'], [0.2, 'blkF1f', 0.16, 'out']], { wt: 12, str: 1, body: true, big: true })],
    tail: [[0.5, 'blkF1f', 0.1], [1.0, 'blkUp', 0.45], [1.7, 'blkGlB', 0.7, 'lin'], [2.0, 'blkWkW', 0.3], [2.3, 'blkWk', 0.2, 'in'], [3.0, 'blkWk', 0], [3.5, 'idle', 0.5]], end: 3.5,
  },
  blkWake: { name: 'He was awake', who: 'blackSun', ranged: true, delay: 0.5, fromStance: true, lead: [[0.5, 'blkWkU', 0.5], [1.0, 'blkWkW', 0.45], [1.3, 'blkWk', 0.2, 'in'], [2.2, 'blkWk', 0], [2.8, 'idle', 0.55]], blows: [], tail: [], end: 2.8 },
  blkHeart: {
    name: 'Molten Heart', who: 'blackSun', ranged: true, delay: 1.3, el: 'fire',
    lead: [[0.5, 'blkHt0', 0.5], [1.1, 'blkHt', 0.55, 'out']],
    blows: [2.0, 2.36, 3.3, 3.66].map((at, i) => blkBlow(at, [[0, 'blkHtB', 0.14, 'in'], [0.12, 'blkHt', 0.12, 'out']], Object.assign({ wt: 5, mag: i % 2 ? 0.5 : 0.4, el: 'fire' }, i === 3 ? { inflict: { id: 'burn', n: 1 } } : {}))),
    tail: [[0.4, 'blkHt', 0.1], [1.2, 'idle', 0.7]], end: 1.2,
  },
  blkClash: {
    name: 'Ember Clash', who: 'blackSun', ranged: true, delay: 1.25, el: 'fire', aimAt: F => blkClasher(F), plan: (F, a) => blkClashPlan(F, a),
    lead: [[0.4, 'blkB1', 0.4], [0.75, 'blkB2', 0.2], [1.1, 'blkB3', 0.2], [1.45, 'blkB4', 0.25], [1.75, 'blkB4', 0], [2.05, 'blkC', 0.28, 'in']],
    blows: [0, 1, 2, 3, 4, 5, 6, 7].map(i => blkBlow(3.5 + i * 0.44, [[0, i % 2 ? 'blkCP' : 'blkC', 0.2]], { wt: 3, mag: 0.12, el: 'fire', clash: true })).concat([blkBlow(7.5, [[-0.5, 'blkC', 0.1], [0, 'blkCE', 0.2, 'in'], [0.2, 'blkCE', 0]], { wt: 14, mag: 1.5, el: 'fire', big: true, over: true })]),
    tail: [[0.5, 'blkCE', 0.1], [1.1, 'blkBEnd', 0.5], [1.8, 'idle', 0.6]], end: 1.8,
  },
  blkSun: {
    name: 'The Sun Comes Down', who: 'blackSun', ranged: true, delay: 1.2, ownClock: true, fly: true, el: 'fire', signature: true, ult: true, plan: (F, a) => blkSunPlan(F, a),
    lead: [[0.35, 'blkUpW', 0.35, 'out'], [0.6, 'blkFlyJ', 0.2, 'in'], [1.2, 'blkFly', 0.4]],
    blows: [0, 1, 2].flatMap(s => [0, 1].map(i => blkBlow(3.9 + s * 0.95 + i * 0.44, [[0, 'blkFly', 0.2]], { slot: s, wt: 4, mag: 0.4, el: 'fire' })))
      .concat([0, 1, 2].map(s => blkBlow(8.9 + s * 0.52, s ? [[0, 'blkFly', 0.2]] : [[-1.5, 'blkFly', 0.3], [-1.25, 'blkFlyJ', 0.25], [-0.75, 'blkFlyJ', 0], [-0.6, 'blkFlyB', 0.15, 'in'], [0, 'blkFly', 0.4]], { slot: s, wt: s ? 12 : 15, mag: 1.2, el: 'fire', land: true, big: true }))),
    tail: [[0.8, 'blkFly', 0], [1.7, 'blkFly', 0], [2.3, 'idle', 0.5]], end: 2.3,
  },
});
// the swords still in his ring: how many are thrown, and the four together only if there are more than three left
function blkArms(F, a) {
  const left = 7 - (a.actor.mem.broke || 0), B = a.blows, one = B.filter(b => !b.def.big).slice(0, Math.max(1, Math.min(3, left))), four = left > 3 ? B.filter(b => b.def.big) : [];
  a.blows = one.concat(four); a.blows.forEach((b, i) => { b.i = i; }); if (four.length) four[0].tgt = one[0].tgt; a.target = a.blows[0].tgt;
}
// Ember Clash. The hero answers it. If he is standing it is aimed at him. If he is down it is aimed at one of the others, and he
// gets up (a fifth of his health) and puts himself in front of them before it arrives. While he holds it off he can't fall; only
// the end of it, lost, can put him down.
// If he is on the bench he runs in from off the stage instead, and takes the place of the one he covers: they get away to the
// bench while he holds it. (F.units has him in their place from the moment he sets off; their picture runs off on its own.)
const BLK_STAND = 1.15, BLK_STEP = 1.75, BLK_COME = 1.5;          // (seconds in: when he gets up, when he goes; when he sets off from the bench)
const blkHeroOf = F => F.units.concat(F.bench || []).find(h => h.side === 'hero' && h.kind === 'hero');
const blkStepOf = a => (a.blkIn ? BLK_COME : BLK_STEP), blkRunOf = a => (a.blkIn ? 0.8 : 0.5);
function blkClasher(F) { const L = F.living('hero').filter(h => !h.off); return L.find(h => h.kind === 'hero') || L.slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0]; }
function blkClashPlan(F, a) { const h = blkHeroOf(F); a.blkHero = h && !h.off ? h : null; a.blkIn = !!h && (F.bench || []).includes(h); if (h && (h.down || a.blkIn)) a.blkFor = a.target; for (const b of a.blows) b.tgt = a.target; }
// the end of it when the hero wins. Seconds after the last push: he drops low, cuts, it reaches the dragon; he
// leaps, is over him, comes down, and lands the final blow. Seconds after that: he goes back to his place, and the move is over
const BLK_WIN = { coil: 0.3, cut: 1.02, hit: 1.26, rise: 1.6, top: 2.14, fall: 2.66, burst: 2.92, home: 1.12, end: 3 };
function blkClashStep(F) {
  const a = F.act; if (!a || a.id !== 'blkClash' || !a.blkHero) return; const h = a.blkHero, s = F.t - a.t0;
  if (a.blkIn && !a.blkUp && s >= BLK_COME) {
    const f = a.blkFor, i = F.units.indexOf(f), k = F.bench.indexOf(h); a.blkUp = true; if (h.down) { h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * 0.2)); h.fx = {}; }
    h.id = f.id; f.id = -1; F.units[i] = h; F.bench[k] = f; h.next = Math.max(F.now, f.next); h.brace = false; if (f.fx) delete f.fx.burn; f.static = 0;
    a.blkAt = { x: f.x, y: f.y }; a.blkFrom = { x: -70, y: f.y + 2 }; a.blkTo = { x: f.x + 36, y: f.y + 2 }; for (const b of a.blows) b.tgt = h; a.target = h; fightEmit(F, 'blkCame', { unit: h, out: f, slot: i });
  }
  if (a.blkFor && !a.blkIn && !a.blkUp && s >= BLK_STAND) { a.blkUp = true; h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * 0.2)); h.fx = {}; h.stag = 0; h.haste = h.slow = 0; h.next = F.now + 100 / h.spd; fightEmit(F, 'blkStood', { unit: h, heal: h.hp }); }
  if (a.blkFor && a.blkUp && !a.blkAt && s >= BLK_STEP) { const f = a.blkFor; a.blkAt = { x: h.x, y: h.y }; a.blkTo = { x: f.x + 36, y: f.y + 2 }; for (const b of a.blows) b.tgt = h; a.target = h; }
  // (where he stands: over there in half a second, and home again once it is done: thrown back if he lost, a step back if he won)
  if (a.blkAt) { const E = a.blows[8].L, go = clamp((s - blkStepOf(a)) / blkRunOf(a), 0, 1), from = go < 1 && a.blkFrom || a.blkAt, bk = !a.done ? 0 : a.blkWon ? smooth(clamp((F.t - E - BLK_WIN.home) / 0.42, 0, 1)) : clamp((F.t - E - 0.08) / 0.55, 0, 1), k = (a.blkIn ? 1 - Math.pow(1 - go, 1.6) : smooth(go)) * (1 - bk); h.x = lerp(from.x, a.blkTo.x, k); h.y = lerp(from.y, a.blkTo.y, k); a.blkBack = bk; }
  if (a.bi < 8 && !h.down && (!a.blkFor || a.blkUp)) h.minHp = 1; else if (h.minHp) h.minHp = 0;
}
function blkClashOver(a) { const h = a.blkHero; if (!h) return; h.minHp = 0; if (a.blkAt) { h.x = a.blkAt.x; h.y = a.blkAt.y; } }
{
  const fu0 = fightUpdate;
  fightUpdate = function (F) { blkClashStep(F); return fu0(F); };
}

// Lost, the last of it takes this much of his whole health (the user: "if it fails ... massive damage"). A block or a dodge in time
// halves it; nothing stops it.
const BLK_OVER = 0.9;
const BLK_CLASH = 11;          // the clash is his unless the pushes come to this: a clean one counts 2, a good one 1, of 16
// Only the first takeoff. The 35% feint gives every hero time to leave him alone.
const blkPhaseMove = (F, u) => !u.mem.dead && blkStageOf(u) === 1 && u.hp / u.hpMax <= 0.65 ? 'blkSky' : null;
function blkAi(F, u) {
  const m = u.mem, st = blkStageOf(u), hp = u.hp / u.hpMax;
  if (st === 3 && m.sunned) u.minHp = 0;          // (2026-12-15) the turn after his ultimate nothing holds him up any more, even if it was cut short (it only ended with the move before, and a fight could go on for ever at 5%)
  const done = id => { m.sinceParty = BLK_PARTY.has(id) ? 0 : (m.sinceParty == null ? 2 : m.sinceParty + 1); m.prev2 = m.prev; m.prev = id; m.turns = (m.turns || 0) + 1; return id; };
  const pick = L => { const ok = L.filter(q => q !== m.prev && q !== m.prev2 && ((m.sinceParty == null ? 2 : m.sinceParty) >= 1 || !BLK_PARTY.has(q)) && !(q === 'blkSwords' && (m.broke || 0) > 4)); return done(ok.length ? aiMix(F, u, ok) : L.find(q => q !== m.prev) || L[0]); };
  if (m.dead) return done(m.answer && !m.answer.down && F.units.includes(m.answer) ? 'blkAnswer' : 'blkWake');
  const phase = blkPhaseMove(F, u);
  if (phase) return done(phase);
  if (st === 2 && m.crash) return m.crash++ >= 2 ? done('blkSky') : pick(['blkFangs', 'blkCoil', 'blkBreath']);
  if (st === 3 && hp <= 0.1 && !m.sunned) { m.sunned = true; return done('blkSun'); }
  if (st === 3 && hp <= 0.2 && !m.clashed) { m.clashed = true; return done('blkClash'); }
  // he eats their fire when there is fire to eat
  m.sinceEat = (m.sinceEat || 0) + 1;
  if (m.sinceEat > 3 && m.prev !== 'blkDevour' && (m.sinceParty == null || m.sinceParty >= 1) && F.living('hero').filter(h => (h.kin || 0) >= 50 && !h.kindled).length >= 2) { m.sinceEat = 0; return done('blkDevour'); }
  if (st === 1) return !m.turns ? done('blkFangs') : m.turns === 1 ? done('blkSwords') : pick(['blkFangs', 'blkCoil', 'blkBreath', 'blkSwords', 'blkCoil', 'blkFangs']);
  if (st === 2) return !m.up2 ? (m.up2 = 1, done('blkComet')) : pick(['blkComet', 'blkWheel', 'blkBreath', 'blkSwords', 'blkComet']);
  return !m.s3 ? (m.s3 = 1, done('blkFlame')) : pick(['blkHeart', 'blkFangs', 'blkWheel', 'blkCoil', 'blkFlame', 'blkHeart', 'blkSwords', 'blkBreath']);
}
KITS.blackSun = { name: 'The Black Sun', art: 'blackSun', boss: true, hp: 27000, stats: { str: 70, mag: 102, def: 30, res: 26, spd: 28 }, stagger: 80,
  weak: ['frost', 'water'], resist: ['fire'], immune: ['burn'], aloft: 0.5, aloftStag: true,
  moves: ['blkFangs', 'blkBreath', 'blkSwords', 'blkCoil', 'blkDevour', 'blkSky', 'blkComet', 'blkWheel', 'blkAnswer', 'blkWake', 'blkHeart', 'blkFlame', 'blkClash', 'blkSun'],
  phaseMove: blkPhaseMove, ai: blkAi,
  actEnd(F, u, a) {
    const m = u.mem; m.open = a.id === 'blkHeart';
    if (a.id === 'blkSky') { m.st = 2; m.crash = 0; m.fellT = null; u.grounded = 0; u.minHp = Math.round(u.hpMax * 0.35); fightEmit(F, 'blkStage', { unit: u, n: 2 }); }
    if (a.id === 'blkWake' || a.id === 'blkAnswer') { m.st = 3; m.dead = 0; m.answer = null; u.stance = null; u.minHp = Math.round(u.hpMax * 0.05); u.stag = 0; fightEmit(F, 'blkStage', { unit: u, n: 3 }); }
    if (a.id === 'blkSun') u.minHp = 0;
    if (a.id === 'blkSun' || a.id === 'blkWake') for (const h of F.units.concat(F.bench || [])) if (h.place && typeof placeOut === 'function') placeOut(F, h, 'burnt');
    if (blkStageOf(u) !== 2) u.grounded = 99;
  },
};

// ---------------------------------------------------------------- the rules
const blkIn = F => F.units.find(q => q.kind === 'blackSun');
// the ring goes out (every sword broken), or the clash goes his own way: down, a turn lost, open
function blkBreak(F, u) { u.broken = true; u.skip = true; u.stance = null; u.stag = u.stagMax; }
// after anything lands on him: off the air if his stagger broke, or down to lie still at 35%
function blkCheck(F) {
  const u = blkIn(F); if (!u || u.down) return; const m = u.mem;
  if (blkStageOf(u) !== 2 || m.dead) return;
  if (u.hp <= Math.round(u.hpMax * 0.35)) {
    m.dead = 1; m.deadBy = F.act; if (!(u.grounded > 0)) m.fellT = F.t; u.grounded = 99; u.broken = false; u.skip = false; u.stag = 0; u.fx = {}; u.stance = 'blkDead';
    u.next = Math.max(F.now, ...F.living('hero').map(h => h.next)) + 0.01; fightEmit(F, 'blkFell', { unit: u });
  } else if (u.broken && !m.crash) { m.crash = 1; m.fellT = F.t; u.grounded = 99; fightEmit(F, 'blkCrash', { unit: u }); }
}
if (!makeFight.blk) {
  const mf0 = makeFight;
  makeFight = function (def, o = {}) {
    const F = mf0(def, o), u = blkIn(F); if (!u) return F;
    const st = def.blkStage || 1; u.mem.st = st; u.grounded = st === 2 ? 0 : 99; u.minHp = Math.round(u.hpMax * (st === 1 ? 0.4 : st === 2 ? 0.35 : 0.05)); u.mem.broke = def.blkBroke || 0; if (def.blkLast) { u.minHp = 0; u.mem.sunned = u.mem.clashed = 1; }
    if (st > 1) u.hp = Math.round(u.hpMax * (st === 2 ? 0.64 : 0.34)); if (def.blkDead) { u.mem.dead = 1; u.grounded = 99; u.stance = 'blkDead'; }
    return F;
  };
  makeFight.blk = true;
}
if (!fightDamage.blk) {          // his heart open: frost and water do half as much again
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { const n = fd0(from, to, d, m, mul, K), el = (d && d.el) || (m && m.el); return to.kind === 'blackSun' && to.mem && to.mem.open && (el === 'frost' || el === 'water') ? Math.round(n * 1.5) : n; };
  fightDamage.blk = true;
}
if (!fightResolve.blk) {
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = blkIn(F); if (!u) return fr0(F, a, b);
    const mine = a.actor === u, T = b.tgt || a.target; if (mine && b.def.land && a.blkCut && !b.cut) { b.cut = true; b.def = Object.assign({}, b.def, { mag: b.def.mag * (1 - a.blkCut / 12) }); }
    if (mine && b.def.over && !a.blkWon && T && !T.down) { if (b.grade === 'clean' || (b.key === 'dodge' && b.grade === 'good')) { b.grade = 'good'; b.key = 'act'; } b.def = Object.assign({}, b.def, { mag: BLK_OVER * T.hpMax / Math.max(1e-6, fightDamage(u, T, { mag: 100, el: 'fire' }, a.move, 1, F.K) / 100) }); }
    const out = fr0(F, a, b), ok = b.grade === 'clean' || b.grade === 'good';
    if (mine) {
      if (a.id === 'blkSun' && !b.def.land && b.grade === 'clean') { a.blkCut = (a.blkCut || 0) + 1; fightEmit(F, 'blkCut', { unit: u, at: T, n: a.blkCut }); }
      if (b.def.sword && b.grade === 'clean' && b.key === 'act' && (u.mem.broke || 0) < 7) { b.snap = Math.min(b.def.sword, 7 - (u.mem.broke || 0)); u.mem.broke = (u.mem.broke || 0) + b.snap; fightEmit(F, 'blkSnap', { unit: u, at: T, n: u.mem.broke }); }
      if (b.def.eats && !ok && T && !T.down) { const k = T.kindled ? 0 : Math.min(30, T.kin || 0); if (k) T.kin -= k; const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * 0.008)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } fightEmit(F, 'blkAte', { unit: T, n: k }); }
      if (b.def.clash && a.bi === 8 && !a.done) { a.blkWon = a.blows.slice(0, 8).reduce((n, q) => n + (q.grade === 'clean' ? 2 : q.grade === 'good' ? 1 : 0), 0) >= BLK_CLASH; if (a.blkWon) { const l = a.blows[8]; l.def = Object.assign({}, l.def, { mag: 0, str: 0 }); l.grade = 'clean'; l.key = 'none'; l.d = 0; l.L = a.blows[7].L + BLK_WIN.burst; } }
      if (b.def.over && a.blkWon && !u.down) { const n = Math.min(u.hp - 1, Math.round(u.hpMax * 0.05)); fightHurt(F, u, n); F.stats.dealt += n; a.blkBreak = true; a.endT = b.L + BLK_WIN.end; fightEmit(F, 'blkClashWon', { unit: u, dmg: n }); }
    } else blkCheck(F);
    return out;
  };
  fightResolve.blk = true;
}
if (!fightEndAction.blk) {
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const u = blkIn(F), a = F.act; if (!u || !a) return fe0(F);
    if (a.id === 'blkClash') blkClashOver(a);
    const r = fe0(F); if (F.over || u.down) return r; const m = u.mem;
    if (a.actor === u) {
      if ((m.broke || 0) >= 7) { blkBreak(F, u); m.ringOut = true; fightEmit(F, 'blkRingOut', { unit: u }); }
      else if (a.blkBreak) blkBreak(F, u);
    } else if (a.actor.side === 'hero' && m.dead && m.deadBy !== a && !m.answer && !a.move.ally && (a.move.blows || []).length) { m.answer = a.actor; u.next = F.now + 0.0005; u.stag = 0; u.broken = false; u.skip = false; u.fx = {}; u.stance = 'blkDead'; fightEmit(F, 'blkWoke', { unit: u, by: a.actor }); }
    blkCheck(F); return r;
  };
  fightEndAction.blk = true;
}
// the ring is lit again as he gets up
if (!fightNextTurn.blk) {
  const fn0 = fightNextTurn;
  fightNextTurn = function (F) { const u = blkIn(F), r = fn0(F); if (u && u.mem.ringOut && !u.broken && !u.down) { u.mem.ringOut = false; u.mem.broke = 0; fightEmit(F, 'blkRelit', { unit: u }); } return r; };
  fightNextTurn.blk = true;
}

// test fights (tools/film.html &fight=): each stage, and him lying there
{
  const one = o => Object.assign({ name: 'The Black Sun', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'blackSun', x: 455, y: FIGHT_Y }] }, o);
  FIGHTS.blackSun = one({}); FIGHTS.blackSun2 = one({ blkStage: 2 }); FIGHTS.blackSunD = one({ blkStage: 2, blkDead: true }); FIGHTS.blackSun3 = one({ blkStage: 3 }); FIGHTS.blackSunE = one({ blkStage: 3, blkLast: true });
}
