'use strict';
// THE BRAZIER BEARER (area 2 act 3, plan 25 section 1; stand-in name), look B "the Hearth" (the user's pick, 2026-12-12,
// docs/look/foes/brazier-looks.png): its moves, kit, the feeding rule, its mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/brazier.js.
//
// One of the ash people, who feeds the dragon. It carries the fire in its arms. Every move handles that fire another way:
// poured, shovelled, thrown to a whelp, eaten, walked through, held up.
//
// ITS RULE: IT FEEDS THE BROOD. With an Ember Whelp beside it that hasn't been fed, it feeds it before anything else. A fed
// whelp heals, is Stoked (its next fire move does 30% more), and its throat lights at once: it will breathe fire next. So
// feeding it also opens it up: clean hits on that throat give it hiccups (js/foes/whelp2-moves.js), and three turn the
// fire back on the whole brood.
//
//   bzPour    Pour           The pot heaved up to the chest, then tipped: coals run along the ground to their feet (0.2 s
//                            there before it goes off, the tell) and go up under them: 1.80. Leaves a burning place.
//   bzShovel  Coal Shovel    The pot set down, the shovel off its back; three loads dug out and flung in high arcs, one
//                            for each of the party in turn: 1.75, 2.45, 3.15.
//   bzFeed    Feed           (a whelp beside it) Picks out the brightest coal with its wrapped fingers and tosses it; the
//                            whelp snaps it out of the air: 1.30. No blow.
//   bzCough   Hot Coal       (no whelp) Eats the coal itself. Its chest lights, it walks up to them, leans back, and
//                            coughs the fire over them: 1.60.
//   bzWalk    Fire Walk      Sets the pot down, tips it out across the ground between them, takes up the empty pot and
//                            walks through its own fire: three slow steps (1.45, 1.85, 2.25), then the pot comes down on
//                            them two-handed: 2.80. It rings.
//   bzOffer   Offering       Down on one knee, the pot held up overhead. The fire climbs out of it as one long body with
//                            a dragon's head, and dives through each of them in turn: 2.30, 2.95, 3.45.

const BZ_CATCH = 1.3;             // Feed: when the whelp catches the coal, from the move's start
const BZ_LOB = 0.55;              // Coal Shovel: how long a load is in the air
const BZ_HEAL = 0.08;             // what it heals a fed whelp, a share of its max health
const BZ_STOKE = 1.3;             // a Stoked monster's next fire move

Object.assign(MOVES, {
  bzPour: {
    name: 'Pour', who: 'brazier', ranged: true, delay: 1.2, el: 'fire',
    lead: [[0.4, 'poLift', 0.4, 'out'], [0.85, 'poHigh', 0.4], [1.1, 'poTip', 0.16, 'in'], [1.45, 'poTipF', 0.35, 'out']],
    blows: [{ at: 1.8, input: 'guard', wt: 8, mag: 0.9, el: 'fire', pour: true, place: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.1, 'poShake', 0.14], [0, 'poTipF', 0.08, 'out']] }],
    tail: [[0.5, 'poRight', 0.4], [1.0, 'idle', 0.45, 'out']], end: 1.05,
  },
  bzShovel: {
    name: 'Coal Shovel', who: 'brazier', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, el: 'fire', plan: (F, a) => bzRowPlan(F, a),
    lead: [[0.34, 'setDown', 0.34], [0.44, 'setGo', 0.1, 'out'], [0.6, 'svDraw', 0.16, 'out'], [0.78, 'svWind', 0.16], [0.97, 'svDig', 0.16, 'in'], [1.09, 'svHeave', 0.12, 'in'], [1.2, 'svTop', 0.1, 'out'], [1.38, 'svWind', 0.16]],
    // (a load is in the air for BZ_LOB: while one comes down the next is being dug; the last has nothing after it, bzRowPlan)
    blows: [1.75, 2.45, 3.15].map((at, i) => ({ at, input: 'guard', wt: 4, mag: 0.5, el: 'fire', load: i + 1,
      keys: [[-0.13, 'svDig', 0.2, 'in'], [0, 'svHeave', 0.13, 'in'], [0.15, 'svTop', 0.12, 'out'], [0.33, 'svWind', 0.16]] })),
    tail: [[0.45, 'svBack', 0.3], [0.8, 'setGo', 0.3], [1.15, 'setDown', 0.3], [1.55, 'idle', 0.4, 'out']], end: 1.58,
  },
  bzFeed: {
    name: 'Feed', who: 'brazier', ranged: true, delay: 0.9, blows: [], feed: true,
    lead: [[0.3, 'fdReach', 0.3, 'out'], [0.5, 'fdPick', 0.14, 'in'], [0.72, 'fdHold', 0.22, 'out'], [0.88, 'fdCock', 0.16], [0.97, 'fdToss', 0.08, 'in'], [1.15, 'fdTossF', 0.18, 'out'], [1.55, 'fdWatch', 0.3], [1.95, 'idle', 0.4, 'out']],
    tail: [], end: 2.0,
  },
  bzCough: {
    name: 'Hot Coal', who: 'brazier', reach: 52, delay: 1.1, el: 'fire',
    lead: [[0.3, 'fdReach', 0.3, 'out'], [0.45, 'fdPick', 0.12, 'in'], [0.66, 'ctEat', 0.2, 'out'], [0.8, 'ctGulp', 0.14, 'in'], [1.15, 'ctWalk', 0.35, 'lin'], [1.26, 'ctSwell', 0.11, 'out']],
    blows: [{ at: 1.6, input: 'guard', wt: 7, mag: 0.7, el: 'fire', cough: true, keys: [[-0.12, 'ctFull', 0.2, 'out'], [0, 'ctCough', 0.07, 'in'], [0.18, 'ctCoughF', 0.18, 'out'], [0.32, 'ctHack', 0.12], [0.44, 'ctCoughF', 0.12, 'out']] }],
    tail: [[0.7, 'ctSmoke', 0.26], [1.35, 'ctHome', 0.6], [1.75, 'idle', 0.4, 'out']], end: 1.78,
  },
  bzWalk: {
    name: 'Fire Walk', who: 'brazier', reach: 34, delay: 1.5, el: 'fire',
    lead: [[0.55, 'wkGo', 0.55, 'lin'], [0.72, 'wkSet', 0.17, 'out'], [0.92, 'wkTip', 0.16, 'in'], [1.12, 'wkTake', 0.2, 'out'],
      [1.45, 'wk1', 0.3], [1.85, 'wk2', 0.36], [2.25, 'wk3', 0.36]],
    blows: [{ at: 2.8, input: 'guard', wt: 12, str: 1.2, el: 'fire', bell: true, big: true, inflict: { id: 'burn', n: 1 },
      keys: [[-0.22, 'wkRaise', 0.3, 'out'], [-0.1, 'wkRaise2', 0.12], [0, 'wkSlam', 0.08, 'in'], [0.14, 'wkSlamB', 0.12, 'out'], [0.4, 'wkSlamF', 0.24]] }],
    tail: [[0.8, 'wkLift', 0.35], [1.6, 'wkHome', 0.75, 'lin'], [2.0, 'idle', 0.4, 'out']], end: 2.05,
  },
  bzOffer: {
    name: 'Offering', who: 'brazier', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, el: 'fire', plan: (F, a) => bzRowPlan(F, a),
    lead: [[0.45, 'ofKneel', 0.45], [0.7, 'ofBow', 0.22], [1.15, 'ofLift', 0.42, 'out'], [1.6, 'ofHold', 0.35], [1.9, 'ofGive', 0.2, 'out']],
    blows: [2.3, 2.95, 3.45].map((at, i) => ({ at, input: 'guard', wt: 6, mag: 0.6, el: 'fire', dive: i + 1, keys: [[0, i % 2 ? 'ofGive' : 'ofGive2', 0.22]] })),
    tail: [[0.5, 'ofHold', 0.4], [0.95, 'ofLow', 0.4], [1.4, 'ofBow', 0.4], [1.85, 'idle', 0.45, 'out']], end: 1.9,
  },
});

// one load (or dive) for each of them standing, two at least; the first at the one it picked
function bzRowPlan(F, a) {
  a.blows = a.blows.slice(0, Math.max(2, Math.min(3, F.living('hero').length)));
  a.blows.forEach((b, i) => { b.i = i; });
  if (a.id === 'bzShovel') { const b = a.blows[a.blows.length - 1]; b.def = Object.assign({}, b.def, { keys: [[-0.1, 'svWind', 0.1], [0, 'svWatch', 0.1]] }); }
  a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- the rule: feeding the brood
const BZ_EATS = ['whelp', 'drake'];
// the one it would feed: the most hurt of the brood beside it that isn't Stoked yet (a whelp about to backfire is left alone)
function bzHungry(F, u) {
  return F.units.filter(q => q !== u && q.side === u.side && !q.down && !q.off && BZ_EATS.includes(q.kind) && !q.stoked && !(q.mem && q.mem.whBack))
    .sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0] || null;
}
const bzBroodNear = (F, u) => F.units.some(q => q !== u && q.side === u.side && !q.down && BZ_EATS.includes(q.kind));
// Feed whenever one of the brood isn't Stoked (never twice running); otherwise a mix, never the same twice running. Hot Coal
// only when there is nobody to feed.
function bzAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (m.prev !== 'bzFeed' && bzHungry(F, u)) return done('bzFeed');
  const ids = ['bzPour', 'bzShovel', 'bzWalk', 'bzOffer'].concat(bzBroodNear(F, u) ? [] : ['bzCough']).filter(id => id !== m.prev);
  return done(ids[Math.floor(F.rng() * ids.length)]);
}
// (its magic is set for act 3 outright: an act's foeScale raises health and strength only. tools/area2bal.js, 2026-12-12)
KITS.brazier = { name: 'Brazier Bearer', art: 'brazier', hp: 2000, stats: { str: 48, mag: 135, def: 18, res: 16, spd: 20 }, stagger: 30,
  weak: ['water'], resist: ['fire'], moves: ['bzPour', 'bzShovel', 'bzFeed', 'bzCough', 'bzWalk', 'bzOffer'], ai: bzAi };

FIGHTS.brazier = { name: 'A Brazier Bearer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'brazier', x: 452, y: FIGHT_Y }] };
FIGHTS.brazierWhelp = { name: 'Brazier Bearer and Whelp', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'whelp', x: 430, y: FIGHT_Y + 12 }, { kind: 'brazier', x: 520, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') {
  FIGHTS.brazierAct = withParty(FIGHTS.brazier, [{ kind: 'mage' }, { kind: 'archer' }], []);
  if (KITS.whelp) FIGHTS.brazierWhelpAct =          // (tools/check.js loads the foes by name, this one first)
    withParty(FIGHTS.brazierWhelp, [{ kind: 'mage' }, { kind: 'duelist' }], []);
}

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (!a || a.actor !== actor) return r;
    if (a.move.feed) a.feedTo = bzHungry(F, actor);
    // a Stoked monster's fire move: this once, 30% more
    if (actor.stoked && a.move.el === 'fire' && a.move.blows.length) { a.move = Object.assign({}, a.move, { power: (a.move.power || 1) * BZ_STOKE }); a.stoked = true; actor.stoked = false; fightEmit(F, 'bzStoke', { unit: actor, spent: true }); }
    return r;
  };
  // the catch: it heals, it is Stoked, and its throat lights (its next move is fire)
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act, w = a && a.feedTo;
    if (w && F.phase === 'act' && !a.fed && F.t >= a.t0 + BZ_CATCH) {
      a.fed = true;
      if (!w.down && !a.actor.down) {
        const n = Math.min(w.hpMax - w.hp, Math.round(w.hpMax * (a.move.heal || BZ_HEAL))); w.hp += n; w.stoked = true; w.mem.fedT = F.t;
        if (n > 0) fightEmit(F, 'heal', { unit: w, heal: n });
        if (w.kind === 'whelp' && !(w.mem.whNext && whFire(w.mem.whNext))) w.mem.whNext = F.rng() < 0.5 ? 'ewBreath' : 'ewFall';
        if (w.kind === 'whelp' && !w.mem.whGlow) { w.mem.whGlow = true; w.mem.glowT = F.t; fightEmit(F, 'whGlow', { unit: w }); }
        fightEmit(F, 'bzStoke', { unit: w, by: a.actor });
      }
    }
    return fu0(F);
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks bzAuto)
// With a whelp beside it, the one who feeds it is worth felling first.
function bzAuto(F, u, id, m, t) {
  if (!t || t.kind !== 'brazier' || t.down || m.ally || !bzBroodNear(F, t)) return 0;
  return 120 + 180 * (1 - t.hp / t.hpMax);
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks bzStatuses)
function bzStatuses(F, u, add) { if (u.stoked && !u.down) add('stoked'); }
