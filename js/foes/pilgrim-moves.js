'use strict';
// THE ASH PILGRIM (plan 38, docs/plan/38-greatsword-elite.md; 2026-12-10): the Ember Hills' greatsword elite, one of
// the ash people, walking to the dragon with a sword big enough to kill it. Its moves, kit, mind and rule (data and
// engine only: tools/check.js loads this file in Node). How it looks and moves: js/foes/pilgrim.js.
//
// His rule, the ash cloud. Real ash clouds make their own lightning; his does too.
//  - Ash 0..3 (u.ash), shown as icons and as the cloud round him. +1 as each of his turns ends (Yoke Spin and Shake
//    Off add one more), +1 when a fire move of the party's hits him (he feeds on it).
//  - Each Ash: he takes 10% less damage.
//  - At 3 the cloud is charged: his next attack is Dirty Thunder, and his Ash goes back to 0.
//  - A wind move of the party's (any: Tailwind too) blows all of it away; a water move takes 2; breaking him knocks it
//    all off.
//  - Once, at half health, The Long Road: the storm goes out of the cloud and into the sword for good (its crack burns
//    violet). Faster after it, and his Ash can't go above 2 (no more Dirty Thunder): a quicker, cleaner second half.

const PG_ASH_MAX = 3, PG_ASH_CUT = 0.1, PG_ROAD_SPD = 6;

const PG_THROW = 0.98;             // Grave Marker: when the sword leaves his hands (it sticks in the ground at the first blow)
const pgRow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  // ---- Shoulder Drop: he walks up, rolls the blade forward off his shoulders over his head and lets it fall
  pgDrop: {
    name: 'Shoulder Drop', who: 'pilgrim', reach: 62, delay: 1.3,
    lead: [[0.75, 'pgWalk', 0.75, 'lin'], [1.0, 'pgTip', 0.25, 'out']],
    blows: [
      { at: 1.6, input: 'guard', wt: 12, str: 1.3, wind: -0.5, body: true, big: true, pgDrop: true,
        keys: [[-0.34, 'pgRoll', 0.2], [-0.12, 'pgOver', 0.22], [0, 'pgDropHit', 0.12, 'in'], [0.18, 'pgDropF', 0.18, 'out']] },
    ],
    tail: [[0.7, 'pgDropF', 0], [1.0, 'pgHeave', 0.3], [1.3, 'pgUp', 0.26, 'in'], [1.55, 'pgCatch', 0.22, 'in'], [2.2, 'pgWalkB', 0.6, 'lin'], [2.5, 'idle', 0.3, 'out']], end: 2.5,
  },
  // ---- Millwheel: swept flat at hip height: out, back, and then the weight of it carries him all the way round
  pgMill: {
    name: 'Millwheel', who: 'pilgrim', reach: 70, delay: 1.3, spread: 'row', mix: true, plan: (F, a) => pgRowPlan(F, a),
    lead: [[0.7, 'pgWalk', 0.7, 'lin'], [0.84, 'pgUp', 0.14], [1.12, 'pgMillWind', 0.26, 'out']],
    blows: [
      pgRow(1.5, [[-0.1, 'pgMillGo', 0.2, 'in'], [0, 'pgMill1', 0.1, 'lin'], [0.16, 'pgMill1F', 0.16, 'out']], { wt: 6, str: 0.5, wind: -0.5, body: true, pgMill: 0 }),
      pgRow(1.98, [[0, 'pgMill2', 0.24, 'in'], [0.16, 'pgMill2F', 0.16, 'lin']], { wt: 6, str: 0.5, body: true, pgMill: 1 }),
      pgRow(2.56, [[-0.28, 'pgMillT1', 0.14, 'lin'], [-0.12, 'pgMillT2', 0.16, 'lin'], [0, 'pgMill3', 0.12, 'lin'], [0.26, 'pgMill3F', 0.26, 'out']], { wt: 7, str: 0.5, body: true, pgMill: 2 }),
    ],
    tail: [[0.62, 'pgMillLift', 0.34], [0.66, 'pgUp', 0.04, 'lin'], [0.9, 'pgCatch', 0.24, 'in'], [1.5, 'pgWalkB', 0.55, 'lin'], [1.8, 'idle', 0.3, 'out']], end: 1.8,
  },
  // ---- Yoke Spin: the sword still across his shoulders, he goes round like a gate in the wind, into one of them: the end
  // of the blade comes round three times
  pgYoke: {
    name: 'Yoke Spin', who: 'pilgrim', reach: 46, delay: 1.2, pgAsh: 1,
    lead: [[0.7, 'pgWalk', 0.7, 'lin'], [1.0, 'pgYokeSet', 0.3, 'out']],
    blows: [
      pgRow(1.4, [[-0.12, 'pgYokeQ', 0.22, 'in'], [0, 'pgYokeH', 0.12, 'lin'], [0.16, 'pgYoke0', 0.16, 'lin']], { wt: 4, str: 0.4, body: true, pgYoke: 0 }),
      pgRow(1.82, [[-0.12, 'pgYokeQ', 0.13, 'lin'], [0, 'pgYokeH', 0.12, 'lin'], [0.16, 'pgYoke0', 0.16, 'lin']], { wt: 4, str: 0.4, body: true, pgYoke: 1 }),
      pgRow(2.2, [[-0.1, 'pgYokeQ', 0.11, 'lin'], [0, 'pgYokeH', 0.1, 'lin'], [0.2, 'pgYokeR', 0.2, 'lin'], [0.48, 'pgYokeStop', 0.28, 'out']], { wt: 5, str: 0.4, body: true, pgYoke: 2 }),
    ],
    tail: [[0.72, 'pgDizzy', 0.24], [0.98, 'pgDizzy2', 0.26], [1.6, 'pgWalkB', 0.55, 'lin'], [1.9, 'idle', 0.3, 'out']], end: 1.9,
  },
  // ---- Grave Marker: he throws the sword, end over end; it sticks in the ground before them. He walks up to it, takes
  // the grip in both hands and rips it out up through them
  pgGrave: {
    name: 'Grave Marker', who: 'pilgrim', reach: 46, delay: 1.4,
    lead: [[0.34, 'pgUpH', 0.34], [0.72, 'pgThrowWind', 0.36, 'out'], [PG_THROW - 0.02, 'pgThrow', 0.14, 'in'], [PG_THROW, 'pgThrown', 0.02, 'lin'], [1.16, 'pgThrownF', 0.16, 'out']],
    blows: [
      { at: 1.4, input: 'guard', wt: 5, str: 0.4, wind: -0.3, pgThrow: true, keys: [[0, 'pgEmpty', 0.22]] },
      { at: 2.8, input: 'guard', wt: 11, str: 1.1, wind: -0.4, body: true, big: true, pgRip: true,
        keys: [[-0.62, 'pgStride', 0.6, 'lin'], [-0.4, 'pgReach', 0.2, 'out'], [-0.38, 'pgGrip', 0.02, 'lin'], [-0.14, 'pgHaul', 0.22], [0, 'pgRip', 0.1, 'in'], [0.22, 'pgRipF', 0.22, 'out']] },
    ],
    tail: [[0.55, 'pgRipF', 0], [0.85, 'pgCatch', 0.28, 'in'], [1.5, 'pgWalkB', 0.6, 'lin'], [1.8, 'idle', 0.3, 'out']], end: 1.8,
  },
  // ---- Ember Grind: he drags the tip along the ground toward them until it glows white, then cuts upward. The fire
  // stays (a burning place, js/burnplace.js)
  pgGrind: {
    name: 'Ember Grind', who: 'pilgrim', reach: 52, delay: 1.3,
    lead: [[0.2, 'pgUpH', 0.2], [0.46, 'pgLower', 0.26, 'in'], [1.46, 'pgDrag', 1.0, 'lin']],
    blows: [
      { at: 1.9, input: 'guard', wt: 10, str: 0.9, mag: 0.4, el: 'fire', wind: -0.3, body: true, pgGrind: true, place: true,
        keys: [[-0.14, 'pgDragHot', 0.28, 'out'], [0, 'pgUpcut', 0.14, 'in'], [0.2, 'pgUpcutF', 0.2, 'out']] },
    ],
    tail: [[0.5, 'pgUpcutF', 0], [0.75, 'pgCatch', 0.24, 'in'], [1.35, 'pgWalkB', 0.55, 'lin'], [1.65, 'idle', 0.3, 'out']], end: 1.65,
  },
  // ---- Shake Off: he plants the sword point down, leans on it and shakes himself like a dog; ash rolls off him in banks
  pgShake: {
    name: 'Shake Off', who: 'pilgrim', ranged: true, delay: 1.1, spread: 'row', mix: true, wild: true, plan: (F, a) => pgRowPlan(F, a), pgAsh: 1,
    lead: [[0.2, 'pgUpH', 0.2], [0.36, 'pgHeaveH', 0.14], [0.5, 'pgPlant', 0.14, 'in'], [0.85, 'pgLean', 0.35]],
    blows: [1.6, 2.1, 2.6].map((at, i) => pgRow(at, [[-0.2, 'pgShakeA', 0.13], [-0.1, 'pgShakeB', 0.1, 'lin'], [0, 'pgShakeA', 0.1, 'lin'], [0.1, 'pgShakeB', 0.1, 'lin'], [0.2, 'pgLean', 0.1]],
      { wt: 2, str: 0.2, pgShake: i, inflict: { id: 'blind', n: 1 } })),
    tail: [[0.3, 'pgLean', 0.1], [0.52, 'pgHeaveH', 0.2], [0.68, 'pgUpH', 0.16, 'in'], [0.88, 'pgCatchH', 0.2, 'in'], [1.2, 'idle', 0.3]], end: 1.25,
  },
  // ---- Dirty Thunder (his charged cloud, in place of his next attack): the sword up into the cloud, lightning down
  // into the blade, the blade down in front of him; the bolt jumps from it to each of them
  pgThunder: {
    name: 'Dirty Thunder', who: 'pilgrim', ranged: true, delay: 1.4, spread: 'row', mix: true, wild: true, plan: (F, a) => pgRowPlan(F, a), pgThunder: true,
    lead: [[0.45, 'pgUpH', 0.45], [0.95, 'pgHigh', 0.4, 'out'], [1.5, 'pgHighHold', 0.5]],
    blows: [
      pgRow(1.9, [[-0.24, 'pgStruck', 0.08, 'in'], [0, 'pgStrike', 0.14, 'in'], [0.16, 'pgStrikeF', 0.16, 'out']], { wt: 9, str: 0.6, mag: 0.4, el: 'storm', pgBolt: 0 }),
      pgRow(2.4, [[0, 'pgStrikeP', 0.12, 'in'], [0.14, 'pgStrikeF', 0.14, 'out']], { wt: 6, str: 0.6, mag: 0.4, el: 'storm', pgBolt: 1 }),
      pgRow(2.9, [[0, 'pgStrikeP', 0.12, 'in'], [0.14, 'pgStrikeF', 0.14, 'out']], { wt: 6, str: 0.6, mag: 0.4, el: 'storm', pgBolt: 2 }),
    ],
    tail: [[0.6, 'pgHeaveH', 0.36], [0.9, 'pgUpH', 0.28, 'in'], [1.14, 'pgCatchH', 0.22, 'in'], [1.5, 'idle', 0.34]], end: 1.55,
  },
  // ---- The Long Road (signature, once, at half health): he holds the sword in both hands, and the cloud goes down into it.
  // He walks the row: one heavy cut on each of them, falling, rising, falling; lightning left standing behind each cut
  pgRoad: {
    name: 'The Long Road', who: 'pilgrim', reach: 54, walks: true, delay: 1.6, spread: 'row', plan: (F, a) => pgRowPlan(F, a), pgRoad: true, signature: true,
    lead: [[0.4, 'pgUpH', 0.4], [0.75, 'pgSalute', 0.32, 'out'], [1.4, 'pgSaluteH', 0.6]],
    blows: [
      pgRow(2.3, [[-0.36, 'pgRoadGo', 0.5, 'lin'], [-0.14, 'pgRoadHigh', 0.2, 'out'], [0, 'pgRoadCut', 0.12, 'in'], [0.2, 'pgRoadCutF', 0.2, 'out']], { wt: 10, str: 0.8, body: true, big: true, pgCut: 0 }),
      pgRow(3.2, [[-0.3, 'pgRoadDrag', 0.34], [-0.14, 'pgRoadLow', 0.16, 'out'], [0, 'pgRoadRise', 0.12, 'in'], [0.2, 'pgRoadRiseF', 0.2, 'out']], { wt: 10, str: 0.8, body: true, big: true, pgCut: 1 }),
      pgRow(4.1, [[-0.3, 'pgRoadStep', 0.34], [-0.13, 'pgRoadTop', 0.17, 'out'], [0, 'pgRoadEnd', 0.12, 'in'], [0.26, 'pgRoadEndF', 0.26, 'out']], { wt: 12, str: 0.8, body: true, big: true, pgCut: 2 }),
    ],
    tail: [[0.9, 'pgRoadEndF', 0], [1.2, 'pgHeave', 0.3], [1.46, 'pgUp', 0.24, 'in'], [1.7, 'pgCatch', 0.22, 'in'], [2.4, 'pgWalkB', 0.65, 'lin'], [2.7, 'idle', 0.3, 'out']], end: 2.7,
  },
});

// a row move: one blow for each of them standing (the engine's spread 'row' then puts each on one of them in turn)
function pgRowPlan(F, a) {
  const n = F.living('hero').length;
  a.blows = a.blows.slice(0, Math.max(1, n));
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- his mind
// Dirty Thunder whenever charged. The Long Road once, at half. Shake Off when he has no Ash. Grave Marker at whoever has
// the most health, Ember Grind at whoever stands on no burning place. Otherwise mostly Shoulder Drop.
// Never the same twice running.
function pgAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (u.ash >= PG_ASH_MAX && !u.pgRoad) return done('pgThunder');
  if (!u.pgRoad && u.hp <= u.hpMax / 2) return done('pgRoad');
  if (!(u.ash > 0) && m.prev !== 'pgShake' && F.rng() < 0.45) return done('pgShake');
  const ids = ['pgDrop', 'pgMill', 'pgYoke', 'pgGrave', 'pgGrind'].filter(id => id !== m.prev), w = ids.map(id => ({ pgDrop: 3, pgMill: 1.6, pgYoke: 2, pgGrave: 2, pgGrind: 2 })[id]);          // (mostly one of them at a time)
  let k = F.rng() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < ids.length; i++) { k -= w[i]; if (k <= 0) return done(ids[i]); }
  return done(ids[0]);
}

KITS.pilgrim = { name: 'The Ash Pilgrim', art: 'pilgrim', elite: true, hp: 8200, stats: { str: 80, mag: 70, def: 26, res: 18, spd: 22 }, stagger: 50,
  weak: ['water'], resist: ['fire'], moves: ['pgDrop', 'pgMill', 'pgYoke', 'pgGrave', 'pgGrind', 'pgShake', 'pgThunder', 'pgRoad'], ai: pgAi };

FIGHTS.pilgrim = { name: 'The Ash Pilgrim', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'pilgrim', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.pilgrimAct = withParty(FIGHTS.pilgrim, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the ash cloud, in the engine (wrapped, not edited)
function pgAsh(F, u, n, why) {
  if (!u || u.kind !== 'pilgrim' || u.down) return;
  const cap = u.pgRoad ? PG_ASH_MAX - 1 : PG_ASH_MAX, was = u.ash || 0, now = clamp(was + n, 0, cap);
  if (now === was) return;
  u.ash = now;
  fightEmit(F, 'pgAsh', { unit: u, n: now, was, why, charged: now >= PG_ASH_MAX });
}
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    const r = fd0(from, to, d, m, mul, K);
    return to && to.kind === 'pilgrim' && to.ash > 0 ? Math.max(1, Math.round(r * (1 - PG_ASH_CUT * to.ash))) : r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, wasBroken = t && t.broken, hp0 = t ? t.hp : 0;
    const r = fr0(F, a, b);
    if (t && t.kind === 'pilgrim' && a.actor.side === 'hero' && !t.down) {
      if (t.broken && !wasBroken) pgAsh(F, t, -PG_ASH_MAX, 'break');
      else if (!a.pgFed && t.hp < hp0 && ((b.def && b.def.el) || a.move.el) === 'fire') { a.pgFed = true; pgAsh(F, t, 1, 'fire'); }
    }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, m = a && a.move;
    if (u && m) {
      const els = [m.el, ...(m.blows || []).map(q => q.el)];
      if (u.side === 'hero') {
        for (const p of F.units) if (p.kind === 'pilgrim' && !p.down && p.ash > 0) {
          if (els.includes('wind')) pgAsh(F, p, -PG_ASH_MAX, 'wind');
          else if (els.includes('water')) pgAsh(F, p, -2, 'water');
        }
      }
      if (u.kind === 'pilgrim' && !u.down) {
        if (m.pgThunder) pgAsh(F, u, -PG_ASH_MAX, 'spent');
        else pgAsh(F, u, 1 + (m.pgAsh || 0), 'turn');
        if (m.pgRoad && !u.pgRoad) { u.pgRoad = true; u.spd += PG_ROAD_SPD; if (u.ash > PG_ASH_MAX - 1) pgAsh(F, u, -1, 'road'); }
      }
    }
    return fe0(F);
  };
}
// ---------------------------------------------------------------- statuses (main.js unitStatuses asks rbStatuses)
if (typeof rbStatuses === 'function') {
  const st = rbStatuses;
  rbStatuses = function (F, u, add) {
    st(F, u, add);
    if (u.kind === 'pilgrim' && !u.down && u.ash > 0) { pgIcons(); add(u.ash >= PG_ASH_MAX ? 'pgCharged' : 'pgAsh', u.ash); }
  };
}
// the party's auto-battle (js/auto.js asks pgAuto when it has it): clear his cloud at 2 Ash or more, keep fire off him
function pgAuto(F, u, id, m, t) {
  const p = F.units.find(q => q.kind === 'pilgrim' && !q.down); if (!p) return 0;
  const els = [m.el, ...(m.blows || []).map(q => q.el)];
  let v = 0;
  if ((p.ash || 0) >= 2 && els.includes('wind')) v += 600;
  if ((p.ash || 0) >= 2 && els.includes('water') && t === p) v += 450;
  if (t === p && els.includes('fire')) v -= 300;
  return v;
}

// ---------------------------------------------------------------- its words and icons
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.pgAsh) {
  for (const e of [
    { id: 'pgAsh', name: 'Ash cloud', icon: 'pgAsh', short: 'Each Ash: he takes 10% less damage. At 3 it charges. Wind blows it away, water takes 2.',
      full: "The Ash Pilgrim carries a cloud of ash. He gains 1 Ash as each of his turns ends, and 1 more when fire hits him. Each Ash makes him take 10% less damage. At 3 the cloud is charged with lightning. Any wind move blows all of it away, a water move takes 2, and filling his stagger bar knocks it all off." },
    { id: 'pgCharged', name: 'Charged cloud', icon: 'pgCharged', short: 'His next attack is Dirty Thunder, on all of you. Blow it away with wind first.',
      full: "His ash cloud is full and charged. His next attack is Dirty Thunder: lightning through the sword and on to each of you. Use a wind or water move, or fill his stagger bar, before his turn, and it never comes." },
  ]) { GLOSSARY.push(e); GLOSS[e.id] = e; }
}
function pgIcons() {          // (as the page is ready, or the first time one is asked for: the film and check pages ask sooner)
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.pgAsh) return;
  STATUS_ART.pgAsh = { pal: { a: '#c8c0b8', b: '#8a8078', c: '#5a524c', d: '#ff9a3a' }, rows: ['..aab..', '.abbba.', 'abbcbba', 'bbcccbb', '.bcdcb.', '..ccc..', '...c...'] };
  STATUS_ART.pgCharged = { pal: { a: '#ffffff', b: '#b8a8ff', c: '#6a5a8a', d: '#3a3440' }, rows: ['.cdddc.', 'cddbddc', 'ddbadd.', '.dbaa..', '..aab..', '..ab...', '.a.....'] };
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', pgIcons);

// ---------------------------------------------------------------- his parts (three, as every foe has)
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.burntRope = { name: 'Burnt Rope', rar: 1, kind: 'part', from: 'pilgrim' };
  ITEMS.swordSplinter = { name: 'Greatsword Splinter', rar: 2, kind: 'part', from: 'pilgrim' };
  ITEMS.ashGlass = { name: 'Ash Glass', rar: 3, kind: 'part', from: 'pilgrim' };
  DROPS_OF.pilgrim = ['burntRope', 'swordSplinter', 'ashGlass'];
}
