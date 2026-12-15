'use strict';
// THE ASH JACKAL, REMADE (plan 25, docs/plan/done/25-area-2-enemies.md, "Act 1 > Ash Jackal"). Its five moves, its rule (the
// ash double), its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks
// and sounds is js/foes/jackal2-fx.js. Its stats stay as they were (js/foes/jackal-moves.js); its old moves stay defined
// but are out of its kit.
//
//   ajTrail   Cinder Trail  it runs a full circle round one of them with its tail in the embers (the line glows on the
//                           floor), the circle shuts into a low ring of fire (1.70, Burn 1 if taken), it skids round
//                           behind them and leaps back through the middle, pulling the fire up after it (2.30).
//   ajDouble  Ash Double    it stamps and a jackal of ash peels off its side. Both run in, the copy half a body ahead.
//                           The copy bursts on them at 1.10, harmless; the real one lands at 1.50 (always 0.40 after).
//                           A press on the copy is an early miss. The real one has lit eyes and a shadow; the copy none.
//   ajKick    Coal Kick     it turns its back halfway over and digs like a dog: three live coals kicked up in high
//                           arcs, each higher (kicks 0.56, 0.96, 1.38; they land 1.20, 1.60, 2.00). The third burns.
//   ajDevil   Ash Devil     it throws its head back and howls (the rest of the pack is hasted), the ash spins up into
//                           a whirl taller than the hero, and it herds it along the row from behind, nipping at it
//                           (1.60, 2.10, 2.60). Blind if taken.
//   ajWheel   Fire Wheel    it bites its own burning tail and is a hoop of fire: it rolls through them (1.50), wobbles
//                           round in a wide turn, and rolls back through them (2.40, Burn 2 if taken) to its place.
//                           Only at one of them under half health, and at that one.
// Every blow is guarded (input 'guard').

const AJ_FAKE = 0.40;          // Ash Double: the copy bursts this long before the real one lands
const AJ_EARLY = 0.20;         // how long before the copy's burst a press is already taken as one on the copy

Object.assign(MOVES, {
  ajTrail: {
    name: 'Cinder Trail', who: 'jackal', ranged: true, ownClock: true, el: 'fire', delay: 1.2, ajPath: true,
    lead: [[0.14, 'ajTrSet', 0.14], [0.3, 'ajTrRun', 0.16, 'in']],
    blows: [
      { at: 1.7, input: 'guard', wt: 4, str: 0.5, wind: -0.04, sfx: 'ajRingUp', body: true, inflict: { id: 'burn' },
        keys: [[-0.1, 'ajTrRun', 0.1], [0, 'ajTrYip', 0.1], [0.14, 'ajTrSkid', 0.14, 'out']] },
      { at: 2.3, input: 'guard', wt: 5, str: 0.7, wind: -0.14, sfx: 'ajArch', body: true,
        keys: [[-0.3, 'ajTrSkid', 0.1], [-0.16, 'ajTrCoil', 0.14], [-0.04, 'ajTrUp', 0.12, 'out'], [0, 'ajTrOver', 0.04], [0.16, 'ajTrDown', 0.16, 'in'], [0.26, 'ajTrLand', 0.1, 'out']] },
    ],
    tail: [[0.44, 'ajTrRunHome', 0.18], [0.84, 'ajTrRunHome', 0.4], [0.94, 'ajHmA', 0.1], [0.97, 'ajHmB', 0.03], [1.14, 'home', 0.17, 'out']], end: 1.16,
  },
  ajDouble: {
    name: 'Ash Double', who: 'jackal', reach: 47, delay: 1.1, ajFake: AJ_FAKE,
    lead: [[0.12, 'ajStampUp', 0.12], [0.24, 'ajStamp', 0.08, 'in'], [0.5, 'ajStampHold', 0.24, 'out'], [0.62, 'ajDbLope1', 0.12, 'in'], [0.86, 'ajDbLope2', 0.24, 'lin'], [1.04, 'ajDbBrake', 0.18, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 5, str: 0.85, wind: -0.3, sfx: 'ajSnarl', body: true,
        keys: [[-0.3, 'ajDbCoil', 0.14], [-0.14, 'ajDbSpring', 0.14, 'in'], [-0.04, 'ajDart2', 0.1, 'lin'], [0, 'ajNip', 0.04, 'lin'], [0.14, 'ajNipF', 0.14, 'out']] },
    ],
    tail: [[0.36, 'ajNipSet', 0.2], [0.56, 'ajTrA', 0.2], [0.59, 'ajTrB', 0.03], [0.8, 'ajTurn', 0.21, 'out'], [1.08, 'ajLopeHome', 0.28, 'lin'], [1.24, 'ajHmA', 0.16], [1.27, 'ajHmB', 0.03], [1.46, 'home', 0.19, 'out']], end: 1.48,
  },
  ajKick: {
    name: 'Coal Kick', who: 'jackal', reach: 47, ownClock: true, el: 'fire', delay: 1.2,
    lead: [[0.12, 'ajLope1', 0.12, 'in'], [0.28, 'ajKkBrake', 0.16, 'out'], [0.36, 'ajKkTurnA', 0.08], [0.39, 'ajKkTurnB', 0.03], [0.48, 'ajKkSet', 0.09, 'out'], [0.53, 'ajKkDig1', 0.05], [0.56, 'ajKkKick', 0.03, 'in'], [0.64, 'ajKkDig2', 0.08, 'out']],
    blows: [
      { at: 1.2, input: 'guard', wt: 3, str: 0.35, wind: 0, sfx: 'ajCoalPop', body: true, kickAt: 0.56,
        keys: [[-0.46, 'ajKkDig3', 0.1], [-0.36, 'ajKkDig1', 0.1], [-0.27, 'ajKkDig2', 0.09], [-0.24, 'ajKkKick', 0.03, 'in'], [-0.14, 'ajKkDig3', 0.1, 'out'], [0, 'ajKkDig1', 0.14]] },
      { at: 1.6, input: 'guard', wt: 3, str: 0.35, wind: 0, sfx: 'ajCoalPop', body: true, kickAt: 0.96,
        keys: [[-0.22, 'ajKkKick', 0.02, 'in'], [-0.1, 'ajKkDig2', 0.12, 'out'], [0, 'ajKkDig3', 0.1], [0.12, 'ajKkWatch', 0.12]] },
      { at: 2.0, input: 'guard', wt: 4, str: 0.35, wind: 0, sfx: 'ajCoalPop', body: true, kickAt: 1.38, inflict: { id: 'burn' },
        keys: [[0, 'ajKkWatch', 0.24], [0.12, 'ajKkLaugh', 0.12]] },
    ],
    tail: [[0.34, 'ajKkRise', 0.22], [0.6, 'ajLopeHome', 0.26, 'in'], [0.76, 'ajHmA', 0.16], [0.79, 'ajHmB', 0.03], [0.98, 'home', 0.19, 'out']], end: 1.0,
  },
  ajDevil: {
    name: 'Ash Devil', who: 'jackal', ranged: true, ownClock: true, spread: 'row', delay: 1.3, ajPath: true, ajHaste: 2,
    lead: [[0.2, 'ajHowlSet', 0.2], [0.5, 'ajHowl', 0.3, 'out'], [0.8, 'ajHowl2', 0.3], [0.92, 'ajHerd', 0.12, 'in']],
    blows: [
      { at: 1.6, input: 'guard', wt: 4, str: 0.4, wind: -0.1, sfx: 'ajDevilHit', body: true, inflict: { id: 'blind', n: 2 },
        keys: [[-0.3, 'ajHerd2', 0.38], [0, 'ajHerdNip', 0.08, 'in'], [0.14, 'ajHerd', 0.14, 'out']] },
      { at: 2.1, input: 'guard', wt: 4, str: 0.4, wind: -0.1, sfx: 'ajDevilHit', body: true, inflict: { id: 'blind', n: 2 },
        keys: [[-0.24, 'ajHerd2', 0.1], [0, 'ajHerdNip', 0.08, 'in'], [0.14, 'ajHerd', 0.14, 'out']] },
      { at: 2.6, input: 'guard', wt: 4, str: 0.4, wind: -0.1, sfx: 'ajDevilHit', body: true, inflict: { id: 'blind', n: 2 },
        keys: [[-0.24, 'ajHerd2', 0.1], [0, 'ajHerdNip', 0.08, 'in'], [0.14, 'ajHerd', 0.14, 'out']] },
    ],
    tail: [[0.3, 'ajHerd', 0.16], [0.7, 'ajTrRunHome', 0.36], [0.82, 'ajHmA', 0.12], [0.85, 'ajHmB', 0.03], [1.02, 'home', 0.17, 'out']], end: 1.04,
  },
  ajWheel: {
    name: 'Fire Wheel', who: 'jackal', ranged: true, ownClock: true, delay: 1.3, ajPath: true, ajBurn2: true,
    lead: [[0.2, 'ajWhSet', 0.2], [0.46, 'ajWhCurl', 0.26, 'in'], [0.66, 'ajWhBite', 0.2, 'out'], [0.8, 'ajWhHid', 0.1]],
    blows: [
      { at: 1.5, input: 'guard', wt: 6, str: 0.6, wind: -0.06, sfx: 'ajWheelHit', body: true, keys: [[0, 'ajWhHid', 0]] },
      { at: 2.4, input: 'guard', wt: 7, str: 0.8, wind: -0.06, sfx: 'ajWheelHit', body: true, inflict: { id: 'burn' }, keys: [[0, 'ajWhHid', 0]] },
    ],
    tail: [[0.52, 'ajWhHid', 0], [0.66, 'ajWhOut', 0.14, 'out'], [0.92, 'home', 0.26]], end: 0.95,
    // at the one of them lowest on health, under half
    aimAt: (F, u) => ajLow(F)[0] || null,
  },
});

// those of the party standing under half health, lowest first
function ajLow(F) {
  return F.living('hero').filter(h => !h.off && h.hp < h.hpMax * 0.5).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax);
}

// ---------------------------------------------------------------- its kit and its mind
KITS.jackal.moves = ['ajTrail', 'ajDouble', 'ajKick', 'ajDevil', 'ajWheel'];
// A pack opens with Ash Devil from one of them (the first to act). Ash Double never twice running. Fire Wheel only when
// one of them is under half health. Otherwise its own dice, weighted (and the same move as last time less often).
KITS.jackal.ai = function (F, u) {
  const m = u.mem, pack = F.living('enemy').length >= 2;
  let id;
  if (pack && !F.ajOpened) { F.ajOpened = true; id = 'ajDevil'; }
  else {
    const low = ajLow(F).length > 0;
    const W = [['ajTrail', 3], ['ajDouble', m.ajLast === 'ajDouble' ? 0 : 3.2], ['ajKick', 3], ['ajDevil', pack ? 1.4 : 1], ['ajWheel', low ? 4 : 0]];
    for (const w of W) if (w[0] === m.ajLast) w[1] *= 0.5;
    let r = F.rng() * W.reduce((n, w) => n + w[1], 0);
    id = 'ajTrail';
    for (const w of W) if (w[1] > 0 && (r -= w[1]) <= 0) { id = w[0]; break; }
  }
  m.ajLast = id;
  return id;
};

// ---------------------------------------------------------------- the engine hooks
// The rule: a press on the copy (from a little before it bursts until it is gone, before the real blow's window opens)
// is taken at once as an early miss, and the real one then lands in full.
{
  const fp0 = fightPress;
  fightPress = function (F, p) {
    const a = F.act, b = a && !a.done ? a.blows[a.bi] : null;
    if (b && !F.over && F.phase === 'act' && a.move.ajFake && a.actor.kind === 'jackal' && !b.grade && b.input === 'guard' && (p.key === 'act' || p.key === 'dodge')) {
      const fake = b.L - a.move.ajFake;
      if (p.t >= fake - AJ_EARLY && p.t < Math.min(b.open, fake + 0.12) && !fxHelpless(a.target)) {
        b.pressT = p.t; b.d = p.t - b.L; b.key = p.key; b.grade = 'miss'; b.ajFooled = true;
        fightEmit(F, 'ajFooled', { unit: a.target, by: a.actor });
        return;
      }
    }
    return fp0(F, p);
  };
}
// Ash Devil's howl: the rest of the pack is hasted as it starts (Haste 2)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target);
    const a = F.act, m = MOVES[moveId];
    if (a && a.actor === actor && actor.kind === 'jackal' && m && m.ajHaste) {
      const got = [];
      for (const q of F.living('enemy')) if (q !== actor) { q.haste = Math.max(q.haste || 0, m.ajHaste); q.slow = 0; got.push(q); }
      if (got.length) fightEmit(F, 'ajPackHaste', { units: got, by: actor, at: a.t0 + 0.55 });
    }
    return r;
  };
}
// Fire Wheel's second pass: Burn 2 (two stacks) if taken
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const two = a.move.ajBurn2 && a.actor.side === 'enemy' && b.def.inflict && b.def.inflict.id === 'burn', u = a.target;
    const k0 = two && u && u.fx && u.fx.burn ? u.fx.burn.k : 0;
    const r = fr0(F, a, b);
    if (two && u && !u.down && u.fx && u.fx.burn && u.fx.burn.k > k0) fightAfflict(F, u, 'burn', { n: b.def.inflict.n, by: a.actor });
    return r;
  };
}

// test fights: one jackal at the party of three (Ash Devil along the row), and a pack of two
FIGHTS.ajParty = { name: 'Ash Jackal (party)', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }, { kind: 'duelist', x: 186, y: FIGHT_Y + 30 }],
  enemies: [{ kind: 'jackal', x: 452, y: FIGHT_Y }] };
FIGHTS.ajPack = { name: 'Ash Jackals (two)', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }, { kind: 'duelist', x: 186, y: FIGHT_Y + 30 }],
  enemies: [{ kind: 'jackal', x: 440, y: FIGHT_Y - 22 }, { kind: 'jackal', x: 470, y: FIGHT_Y + 22 }] };
