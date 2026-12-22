'use strict';
// THE EMBER SMITH (area 2 act 1's elite, plan 25 section 2.1): its moves, kit, mind and its rule (hot iron) in the
// engine. Drawn in js/foes/smith.js; its effects and sounds are in js/foes/smith-fx.js. The fight is a forging:
// everything is made, heated, struck or thrown.
//
//   esRhythm  Smith's Rhythm  The anvil set down in front of one of them; tap, tap, STRIKE on them, three rounds.
//   esKick    Anvil Kick      The anvil set down at home and shoved with a boot; it skids into their shins. Then he
//                             walks after it and brings the hammer down on it: the shock goes through it into them.
//   esShoes   Horseshoes      Three glowing shoes out of the forge in the tongs: two tossed underarm, the third flipped
//                             up and batted at them with the sledge in both hands.
//   esRivet   Rivet Shot      A strip of rivets held out in the tongs, knocked off one by one with the hammer.
//   esSparks  Spark Shower    One huge strike on a billet on the anvil: a sheet of sparks goes up and falls on each.
//   esBellows Bellows Kick    Three stamps on the bellows, he turns his back: flame out of the forge door along the floor.
//   esCast    Casting         A ladle of molten iron tipped round their feet; it sets; the hammer breaks it.
//   esTongs   Tongs           The long tongs catch their weapon and hold it to the forge door: too hot to hold.
//   esTemper  Temper          The hammer plunged into the water skin, then struck on his own chest plate. Protect 3.
//   esBlade   Draw the Blade  (at white) An unfinished greatsword out of the forge; one overhead cut; the seam bursts.
//   esSlag    Slag Wave       (from half health, for Spark Shower) the forge tipped over and kicked: a wave of slag.
//   esMaster  Masterwork      (signature) a blade forged before everyone, three rounds of tap tap strike (a ring at
//                             each of them), lifted, turned once in slow motion, and one cut through the whole row.

// One blow on each of them, nearest first, for each group (b.def.esEach: the group's name). A group with more blows
// than there are of them loses its extras.
function esRow(F, a) {
  const row = foeRow(F, F.living('hero'), a), groups = {};
  for (const b of a.blows) if (b.def.esEach) (groups[b.def.esEach] = groups[b.def.esEach] || []).push(b);
  a.blows = a.blows.filter(b => !b.def.esEach || groups[b.def.esEach].indexOf(b) < row.length);
  // (a group marked esDeep goes from the farthest back to the nearest the camera: Masterwork's cut sweeps across the row)
  const deep = row.slice().sort((p, q) => p.y - q.y);
  for (const g in groups) groups[g].forEach((b, i) => { if (i < row.length) b.tgt = (b.def.esDeep ? deep : row)[i]; });
  a.target = (a.blows.find(b => b.tgt) || {}).tgt || a.target;
  for (const b of a.blows) if (!b.tgt) b.tgt = a.target;
}
const ES_TAIL = [[0.6, 'shoulder', 0.45], [1.15, 'back1', 0.5], [1.65, 'back2', 0.5, 'lin'], [2.05, 'idle', 0.4, 'out']];
const esG = (at, o, keys) => Object.assign({ at, input: 'guard', wt: 5, wind: -0.3, body: true, keys }, o);

Object.assign(MOVES, {
  // ---- Smith's Rhythm (70 off, the anvil at 50): strikes at 1.30, 2.30, 3.30; the taps 0.50 and 0.25 before each
  esRhythm: {
    name: "Smith's Rhythm", who: 'smith', reach: 70, delay: 1.2,
    lead: [[0.2, 'walk1', 0.2], [0.42, 'walk2', 0.22, 'lin'], [0.52, 'rhSwB', 0.12, 'out'], [0.68, 'rhSet', 0.16, 'in']],
    blows: [0, 1, 2].map(i => esG(1.3 + i, { wt: i === 2 ? 8 : 6, str: 0.45, rhythm: i, big: i === 2 },
      [[-0.5, 'rhTap', 0.08, 'in'], [-0.38, 'rhLift', 0.1, 'out'], [-0.25, 'rhTap', 0.1, 'in'], [-0.1, i === 2 ? 'rhUp3' : 'rhUp', 0.15, 'out'], [0, 'rhHit', 0.1, 'in'], [0.16, 'rhReb', 0.1, 'out'], [0.34, 'rhHitF', 0.18, 'out']])),
    tail: [[0.4, 'rhHitF', 0.1], [0.75, 'rhPick', 0.4], [1.15, 'shoulder', 0.4], [1.55, 'back1', 0.4], [1.95, 'back2', 0.4, 'lin'], [2.3, 'idle', 0.35, 'out']], end: 2.32,
  },
  // ---- Anvil Kick (66 off): the anvil reaches their shins at 1.60; three steps after it; the hammer on it at 2.50
  esKick: {
    name: 'Anvil Kick', who: 'smith', reach: 66, delay: 1.2,
    lead: [[0.3, 'kkSwing', 0.3], [0.6, 'kkSet', 0.3, 'in'], [1.0, 'kkFoot', 0.3, 'out']],
    blows: [
      esG(1.6, { wt: 5, str: 0.4, skid: true }, [[-0.45, 'kkShove', 0.1, 'in'], [0, 'kkSkid', 0.45, 'out']]),
      esG(2.5, { wt: 9, str: 1.0, anvilHit: true, big: true },
        [[-0.56, 'kkW1', 0.18, 'lin'], [-0.3, 'kkW2', 0.26, 'lin'], [-0.12, 'kkUp', 0.18, 'out'], [0, 'kkDown', 0.12, 'in'], [0.16, 'kkReb', 0.1, 'out'], [0.32, 'kkDownF', 0.16, 'out']]),
    ],
    tail: [[0.4, 'kkYank', 0.4], [0.8, 'shoulder', 0.4]].concat(ES_TAIL.slice(1).map(k => [k[0] + 0.25, k[1], k[2], k[3]])), end: 2.32,
  },
  // ---- Horseshoes (thrown from where he stands): 1.20, 1.55; the third tossed up at 1.90 and batted, landing at 2.45
  esShoes: {
    name: 'Horseshoes', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.0,
    lead: [[0.32, 'hsDraw', 0.32], [0.6, 'hsReady', 0.26, 'out']],
    blows: [
      esG(1.2, { wt: 4, str: 0.3, shoe: 1 }, [[-0.42, 'hsSwB', 0.14, 'out'], [-0.3, 'hsToss', 0.12, 'in'], [0, 'hsTossF', 0.14, 'out'], [0.1, 'hsSwB2', 0.1, 'out'], [0.18, 'hsToss2', 0.08, 'in']]),
      esG(1.55, { wt: 4, str: 0.3, shoe: 2 }, [[0, 'hsTossF2', 0.17, 'out']]),
      esG(2.45, { wt: 7, str: 0.6, shoe: 3, big: true }, [[-0.55, 'hsFlip', 0.14, 'out'], [-0.3, 'hsCock', 0.25, 'out'], [-0.2, 'hsBat', 0.1, 'in'], [0, 'hsBatF', 0.2, 'out']]),
    ],
    tail: [[0.2, 'hsBatW', 0.2, 'out'], [0.6, 'hsRest', 0.4], [1.0, 'idle', 0.5, 'out']], end: 1.02,
  },
  // ---- Rivet Shot (from where he stands): 1.00, 1.28, 1.56, 1.84, an even beat
  esRivet: {
    name: 'Rivet Shot', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.0,
    lead: [[0.3, 'rvDraw', 0.3], [0.6, 'rvHold', 0.3, 'out'], [0.82, 'rvCock', 0.2, 'out']],
    blows: [0, 1, 2, 3].map(i => esG(1.0 + i * 0.28, { wt: 3, str: 0.22, rivet: i },
      [[-0.08, 'rvHit' + i, 0.04, 'in'], [0, 'rvHitF' + i, 0.08, 'out']].concat(i < 3 ? [[0.1, 'rvCock' + (i + 1), 0.08, 'out']] : []))),
    tail: [[0.35, 'rvDone', 0.3], [0.9, 'idle', 0.5, 'out']], end: 0.92,
  },
  // ---- Spark Shower (magic, the row): the strike on the billet at 1.08; falling on each at 1.70, 2.15, 2.60
  esSparks: {
    name: 'Spark Shower', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.0, plan: esRow, spread: false,
    lead: [[0.34, 'spSet', 0.34, 'in'], [0.56, 'spUp0', 0.2, 'out'], [0.92, 'spUp', 0.36, 'out']],
    blows: [0, 1, 2].map(i => esG(1.7 + i * 0.45, { wt: 4, str: 0, mag: 0.4, esEach: 'sp', spark: i, inflict: { id: 'blind', n: 1 } },
      i ? [[0, i === 1 ? 'spLook' : 'spLook2', 0.25]] : [[-0.64, 'spStrike', 0.1, 'in'], [-0.4, 'spReb', 0.12, 'out'], [-0.24, 'spHold', 0.14, 'out'], [0, 'spLook', 0.23]])),
    tail: [[0.4, 'spLook2', 0.3], [0.8, 'spPick', 0.4], [1.3, 'idle', 0.5, 'out']], end: 1.32,
  },
  // ---- Bellows Kick (magic, the row): stamps at 0.45, 0.75, 1.05; the turn; the flame reaching each at 1.90, 2.35, 2.80
  esBellows: {
    name: 'Bellows Kick', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.0, plan: esRow, spread: false, heats: 2,
    lead: [[0.28, 'blSet', 0.28, 'in'], [0.38, 'blUp', 0.1, 'out'], [0.45, 'blStamp', 0.07, 'in'], [0.62, 'blUp', 0.17, 'out'], [0.75, 'blStamp', 0.08, 'in'],
      [0.95, 'blUp3', 0.18, 'out'], [1.05, 'blStamp3', 0.08, 'in'], [1.25, 'blTurn0', 0.2, 'out'], [1.45, 'blTurn', 0.2, 'in']],
    blows: [0, 1, 2].map(i => esG(1.9 + i * 0.45, { wt: 4, str: 0, mag: 0.5, esEach: 'bl', flame: i, inflict: { id: 'burn', n: 1 } },
      [[0, i % 2 ? 'blBrace2' : 'blBrace', i ? 0.28 : 0.3]])),
    tail: [[0.4, 'blTurn', 0.3], [0.7, 'blTurn0', 0.3], [1.0, 'blPick', 0.3], [1.5, 'idle', 0.5, 'out']], end: 1.52,
  },
  // ---- Casting (46 off): the pour at 1.60 (Slow 2 if it gets through), the hammer at 2.60
  esCast: {
    name: 'Casting', who: 'smith', reach: 46, delay: 1.2,
    lead: [[0.25, 'walk1', 0.25], [0.5, 'walk2', 0.25, 'lin'], [0.8, 'ctDip', 0.3, 'out'], [1.0, 'ctDip2', 0.2]],
    blows: [
      esG(1.6, { wt: 4, str: 0.3, pour: true, slow: 2 }, [[-0.3, 'ctLift', 0.25, 'out'], [0, 'ctPour', 0.3, 'out']]),
      esG(2.6, { wt: 9, str: 0.9, smash: true, big: true }, [[-0.6, 'ctDrop', 0.24, 'out'], [-0.14, 'ctUp', 0.36, 'out'], [0, 'ctSmash', 0.1, 'in'], [0.16, 'ctReb', 0.1, 'out'], [0.34, 'ctSmashF', 0.18, 'out']]),
    ],
    tail: ES_TAIL, end: 2.07,
  },
  // ---- Tongs (70 off): the weapon caught at 1.50, held to the forge door. Weak 2
  esTongs: {
    name: 'Tongs', who: 'smith', reach: 70, delay: 1.2,
    lead: [[0.25, 'walk1', 0.25], [0.5, 'walk2', 0.25, 'lin'], [0.9, 'tgSet', 0.35, 'out']],
    blows: [esG(1.5, { wt: 5, str: 0.3, tongs: true, inflict: { id: 'weak', n: 2 } }, [[-0.3, 'tgOut', 0.3, 'out'], [0, 'tgCatch', 0.08, 'in'], [0.3, 'tgPull', 0.3, 'out'], [0.65, 'tgDoor', 0.3, 'out']])],
    tail: [[0.9, 'tgDoor', 0.25], [1.25, 'tgLet', 0.3, 'out'], [1.7, 'shoulder', 0.4], [2.1, 'back1', 0.4], [2.5, 'back2', 0.4, 'lin'], [2.85, 'idle', 0.35, 'out']], end: 2.87,
  },
  // ---- Temper (no blow): the hammer into the water skin at 0.7 (steam), then on his own chest plate at 1.35. Protect 3
  esTemper: {
    name: 'Temper', who: 'smith', ranged: true, stay: true, reach: 0, delay: 0.8, selfFx: { id: 'protect', n: 3 }, temper: true,
    lead: [[0.35, 'tmLift', 0.35], [0.7, 'tmDip', 0.3, 'in'], [1.0, 'tmDip2', 0.3], [1.2, 'tmBack', 0.2, 'out'], [1.35, 'tmStrike', 0.12, 'in'], [1.5, 'tmStrikeF', 0.15, 'out'], [1.72, 'tmOut', 0.22, 'out'], [2.05, 'idle', 0.4, 'out']],
    blows: [], tail: [], end: 2.05,
  },
  // ---- Draw the Blade (only at white; 72 off): the cut at 2.80, the seam bursting at 3.50
  esBlade: {
    name: 'Draw the Blade', who: 'smith', reach: 72, delay: 1.2, cools: true,
    lead: [[0.3, 'walk1', 0.3], [0.6, 'walk2', 0.3, 'lin'], [1.05, 'bdReach', 0.4, 'out'], [1.35, 'bdGrip', 0.3], [1.55, 'bdHeave', 0.2, 'in'], [1.9, 'bdDraw', 0.35, 'out'], [2.1, 'bdHold', 0.2]],
    blows: [
      esG(2.8, { wt: 10, str: 1.3, blade: true, big: true }, [[-0.42, 'bdRaise', 0.28, 'out'], [-0.1, 'bdTop', 0.32, 'out'], [0, 'bdCut', 0.1, 'in'], [0.1, 'bdCutF', 0.1, 'out'], [0.34, 'bdOver', 0.2, 'out']]),
      esG(3.5, { wt: 7, str: 0.6, seam: true }, [[-0.3, 'bdBend', 0.24, 'out'], [0, 'bdLook', 0.3]]),
    ],
    tail: [[0.3, 'bdThrow', 0.3, 'in'], [0.6, 'bdThrowF', 0.3, 'out']].concat(ES_TAIL.map(k => [k[0] + 0.4, k[1], k[2], k[3]])), end: 2.47,
  },
  // ---- Slag Wave (magic, the row; from half health): the kick at 1.55; the wave through each at 2.00, 2.70, 3.40
  esSlag: {
    name: 'Slag Wave', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.0, plan: esRow, spread: false,
    lead: [[0.4, 'sgUnstrap', 0.4], [0.8, 'sgSwing', 0.4, 'out'], [1.1, 'sgSet', 0.3, 'in'], [1.38, 'sgFoot', 0.28, 'out']],
    blows: [0, 1, 2].map(i => esG(2.0 + i * 0.7, { wt: 6, str: 0, mag: 0.6, esEach: 'sg', slag: i, inflict: { id: 'burn', n: 2 } },
      i ? [[-0.2, i === 1 ? 'sgWatch2' : 'sgRoar', 0.3], [0, i === 1 ? 'sgWatch2' : 'sgRoar', 0.18], [0.26, i === 1 ? 'sgWatch' : 'sgRoar', 0.26]] : [[-0.45, 'sgKick', 0.07, 'in'], [-0.25, 'sgKickF', 0.2, 'out'], [0, 'sgWatch', 0.25]])),
    tail: [[0.45, 'sgSet', 0.4], [0.95, 'sgSwing', 0.5, 'out'], [1.3, 'sgOn', 0.35, 'in'], [1.8, 'idle', 0.5, 'out']], end: 1.82,
  },
  // ---- Masterwork (signature, the row): rings at 2.00, 3.00, 4.00 (tap, tap, strike before each); lifted; turned once
  // in slow motion; the cut through each of them at 6.00, 6.50, 7.00. Worn out after it (Vulnerable 1).
  esMaster: {
    name: 'Masterwork', who: 'smith', ranged: true, stay: true, reach: 0, delay: 1.4, plan: esRow, spread: false, signature: true, cools: true,
    selfFx: { id: 'vuln', n: 1 },
    lead: [[0.45, 'mwWalk', 0.45], [0.9, 'mwSet', 0.4, 'in'], [1.15, 'mwReady', 0.25, 'out']],
    blows: [0, 1, 2].map(i => esG(2.0 + i, { wt: 5, str: 0, mag: 0.5, esEach: 'mr', ring: i },
      [[-0.65, 'mwTap' + i, 0.1, 'in'], [-0.52, 'mwLift' + i, 0.12, 'out'], [-0.4, 'mwTap' + i, 0.11, 'in'], [-0.27, 'mwHigh' + i, 0.13, 'out'], [-0.17, 'mwStrike' + i, 0.1, 'in'], [0, 'mwStrikeF' + i, 0.13, 'out']]))
      .concat([0, 1, 2].map(i => esG(6.0 + i * 0.5, { wt: i === 2 ? 10 : 8, str: 0.9, esEach: 'mc', esDeep: true, cut: i, big: true },
        i ? [[-0.12, 'mwGive' + i, 0.2, 'out'], [0, i === 1 ? 'mwSweep' : 'mwHold', 0.11, 'in']] : [[-1.4, 'mwLiftB', 0.44, 'out'], [-1.2, 'mwRaise', 0.2], [-0.8, 'mwTurn1', 0.4], [-0.5, 'mwTurn1', 0.3], [-0.25, 'mwTurn2', 0.25], [-0.08, 'mwCoil', 0.17, 'out'], [0, 'mwCut', 0.08, 'in'], [0.14, 'mwCutF', 0.14, 'out']]))),
    tail: [[0.45, 'mwHold', 0.3], [0.95, 'mwRed', 0.45], [1.45, 'mwCool', 0.45], [1.9, 'mwCrumble', 0.4], [2.4, 'mwPick', 0.45], [2.9, 'idle', 0.45, 'out']], end: 2.92,
  },
});

// ---------------------------------------------------------------- the rule: hot iron
// u.heat: 0 cold, 1 red, 2 white. Each attack heats it one step when its last blow lands (Bellows Kick two; Temper
// none). Draw the Blade and Masterwork leave it cold. At white his blows do 25% more, lay Burn 1 (when the blow lays
// nothing else) and are shock blows (a good block still takes the Burn: only a perfect one is safe). A water or frost
// blow of the party's that lands in time on white iron cracks it: that blow does 50% more, he loses his next turn
// (Stun 1) and the iron is cold. On red iron it only cools it. From half health the forge door is open and stays
// open, the iron never drops below red, his idle is faster and Slag Wave takes Spark Shower's place.
const esHeat = u => (u.heat != null ? u.heat : (KITS[u.kind] && KITS[u.kind].startHeat) || 0);
const esIsSmith = u => !!(u && KITS[u.kind] && KITS[u.kind].art === 'smith');
const esIsHalf = u => !!(u && (u.esHalf || (KITS[u.kind] && KITS[u.kind].startHalf)));
const esWet = el => el === 'water' || el === 'frost';
function esSetHeat(F, u, h, why) {
  const was = esHeat(u);
  h = clamp(h, esIsHalf(u) ? 1 : 0, 2);
  u.heat = h;
  if (h !== was) fightEmit(F, 'esHeat', { unit: u, from: was, to: h, why });
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (esIsSmith(actor)) { if (actor.heat == null) actor.heat = esHeat(actor); if (KITS[actor.kind].startHalf && !actor.esHalf) { actor.esHalf = true; actor.esHalfT = -9; } }
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && esIsSmith(actor)) {
      a.esWhite = actor.heat === 2;
      actor.esNumHeat = actor.heat;          // (his numbers this move: the colour of the iron he swings)
      actor.esW = a.esWhite;
      if (a.esWhite) a.blows = a.blows.map(b => b.def ? Object.assign({}, b, { def: Object.assign({}, b.def, { shock: true }, b.def.inflict ? {} : { inflict: { id: 'burn', n: 1 } }) }) : b);
    }
    return r;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    let k = 1;
    if (from && from.esW && esIsSmith(from)) k *= 1.25;
    if (to && esIsSmith(to) && from && from.side === 'hero' && esHeat(to) === 2 && esWet((d && d.el) || (m && m.el))) k *= 1.5;
    return fd0(from, to, d, m, k === 1 ? mul : mul * k, K);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), U = a.actor;
    // his own move: the iron heats when its last blow is done
    if (esIsSmith(U) && b === a.blows[a.blows.length - 1]) {
      U.esW = false;
      if (a.move.cools) esSetHeat(F, U, 0, 'cool');
      else if (!U.down) esSetHeat(F, U, esHeat(U) + (a.move.heats || 1), 'heat');
    }
    // water or frost on it
    if (U.side === 'hero' && (b.grade === 'clean' || b.grade === 'good')) {
      const el = (b.d && b.d.el) || (b.def && b.def.el) || a.move.el;
      if (esWet(el)) for (const t of [a.target].concat(F.units.filter(q => q.side === 'enemy' && q !== a.target && (a.move.all || a.move.row)))) {
        if (!t || t.down || !esIsSmith(t)) continue;
        const h = esHeat(t);
        if (h === 2) {
          esSetHeat(F, t, 0, 'crack');
          t.mem = t.mem || {}; t.mem.cracked = true; t.mem.crackedAt = F.t;
          fightAfflict(F, t, 'stun', { n: 1, by: U });
          fightEmit(F, 'esCrack', { unit: t, el });
        } else if (h === 1 && !esIsHalf(t)) { esSetHeat(F, t, 0, 'quench'); fightEmit(F, 'esCool', { unit: t, el }); }
      }
    }
    // half health: the forge door kicked open
    for (const t of F.units) if (esIsSmith(t) && !t.down && !t.esHalf && t.hp <= t.hpMax / 2) {
      t.esHalf = true; t.esHalfT = F.t;
      if (esHeat(t) < 1) esSetHeat(F, t, 1, 'half');
      fightEmit(F, 'esHalf', { unit: t });
    }
    return r;
  };
}

// ---------------------------------------------------------------- the mind
// Smith's Rhythm first (it teaches the beat Masterwork uses). Draw the Blade the turn after the iron goes white (a
// crack has made it cold). Masterwork on his first turn at 60% or below, then every fifth turn. Otherwise from the
// fight's dice, never the same move twice running; Slag Wave in Spark Shower's place from half health.
function esAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.turns = (m.turns || 0) + 1;
  if (!m.prev) return done('esRhythm');
  if (esHeat(u) === 2 && m.prev !== 'esBlade') return done('esBlade');
  if (u.hp <= u.hpMax * 0.6 && m.prev !== 'esMaster' && (m.mwAt == null || m.turns - m.mwAt >= 5)) { m.mwAt = m.turns; return done('esMaster'); }
  const pool = ['esRhythm', 'esKick', 'esShoes', 'esRivet', esIsHalf(u) ? 'esSlag' : 'esSparks', 'esBellows', 'esCast', 'esTongs', 'esTemper'];
  const ids = pool.filter(id => id !== m.prev && !(id === 'esTemper' && u.fx && u.fx.protect));
  return done(ids[Math.floor(F.rng() * ids.length)]);
}
// (auto-battle, js/auto.js autoValue) water or frost is held for white iron: on white it cracks it (50% more, his next
// turn lost, no Draw the Blade); on red it would only cool it, wasting the chance, so it is kept back.
function esAutoValue(F, u, e, m, threat) {
  if (!esIsSmith(e) || e.down) return 0;
  if (!(esWet(m.el) || (m.blows || []).some(b => esWet(b.el)))) return 0;
  const h = esHeat(e);
  if (h === 2) return 320 + threat * 1.6;
  if (h === 1 && !esIsHalf(e)) return -420 - threat * 1.2;
  return 0;
}
KITS.smith = { name: 'The Ember Smith', art: 'smith', hp: 6400, stats: { str: 66, mag: 66, def: 28, res: 14, spd: 17 }, stagger: 52,
  weak: ['water', 'frost'], resist: ['fire'], elite: true,
  moves: ['esRhythm', 'esKick', 'esShoes', 'esRivet', 'esSparks', 'esBellows', 'esCast', 'esTongs', 'esTemper', 'esBlade', 'esSlag', 'esMaster'], ai: esAi };
// (plan 27 step 2, tools/area2bal.js, 20 fights each at level 9 with the mage and duelist, archer and healer on the bench:
// at plan 25's 6,400 HP and STR 66 the party won 18/20 at 40% timing with 65% of its health left. At these, 10/20,
// 19/20 and 20/20 at 40/60/80%: plan 25 section 6's "wins about half / most / nearly all" for an elite.)
KITS.smith.hp = 8200; KITS.smith.stats.str = 88; KITS.smith.stats.mag = 88;
// (for filming: one whose iron is already white; one past half health)
KITS.smithWhite = Object.assign({}, KITS.smith, { startHeat: 2 });
KITS.smithHalf = Object.assign({}, KITS.smith, { startHeat: 1, startHalf: true });

FIGHTS.smith = { name: 'The Ember Smith', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'smith', x: 440, y: FIGHT_Y }] };
FIGHTS.smithWhite = { name: 'The Ember Smith, white iron', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'smithWhite', x: 440, y: FIGHT_Y }] };
FIGHTS.smithHalf = { name: 'The Ember Smith, past half', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'smithHalf', x: 440, y: FIGHT_Y }] };
if (typeof withParty === 'function') for (const k of ['smith', 'smithWhite', 'smithHalf']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- its icons and words (plain, for the status row)
if (typeof GLOSSARY !== 'undefined') {
  const es = [
    { id: 'esCold', name: 'Cold Iron', icon: 'esCold', short: 'His hammer is cold. Each attack heats it one step: cold, red, white.',
      full: 'The Ember Smith\'s hammer shows how hot its iron is: gray is cold, red is hot, white is the hottest. Each of his attacks heats it one step. Bellows Kick heats it two.' },
    { id: 'esRed', name: 'Red Iron', icon: 'esRed', short: 'His hammer is red hot. One more attack and it is white. Water or frost now only cools it.',
      full: 'Red hot iron. Water or frost on it now only cools it back to gray. Wait for white.' },
    { id: 'esWhite', name: 'White Iron', icon: 'esWhite', short: 'White hot: his attacks hit 25% harder and burn, even through a good block. Water or frost now cracks it.',
      full: 'White hot iron. His attacks hit 25% harder, cause Burn, and only a clean block stops the Burn. Hit him with water or frost now: that spell does 50% more, the iron cracks and goes cold, and he loses his next turn. If you don\'t, he draws a great blade from the forge on his next turn.' },
    { id: 'esForge', name: 'Forge Open', icon: 'esForge', short: 'The forge door is open. His iron never cools below red.',
      full: 'Below half HP the Ember Smith kicks his forge door open. From then his iron never cools below red, and he can tip the forge over (Slag Wave).' },
  ];
  for (const e of es) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}
function esIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.esCold) return;
  const ham = ['.aaaaa.', '.abbbc.', '.abbbc.', '..ccc..', '...d...', '...d...', '...d...'];
  STATUS_ART.esCold = { pal: { a: '#c8c8d0', b: '#8a8a96', c: '#4a4a56', d: '#7a5a3a' }, rows: ham };
  STATUS_ART.esRed = { pal: { a: '#ffc078', b: '#f05a1c', c: '#901e08', d: '#7a5a3a' }, rows: ham };
  STATUS_ART.esWhite = { pal: { a: '#ffffff', b: '#fff0c0', c: '#ffae48', d: '#7a5a3a' }, rows: ham };
  STATUS_ART.esForge = { pal: { a: '#fff0c0', b: '#f47a1c', c: '#4c4c5a', d: '#1e1e26' }, rows: ['..cc...', '.cddc..', 'cdddddc', 'cdaabdc', 'cdbabdc', 'cdbbbdc', 'ccccccc'] };
}
esIcons();
function esStatuses(F, u, add) {
  if (!esIsSmith(u) || u.down) return;
  add(['esCold', 'esRed', 'esWhite'][esHeat(u)]);
  if (esIsHalf(u)) add('esForge');
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  esIcons();
  if (typeof unitStatuses === 'function' && !unitStatuses.es) {
    const base = unitStatuses;
    unitStatuses = function (F, u) {
      const L = base(F, u);
      esStatuses(F, u, (id, n) => { const G = GLOSS[id]; if (G && typeof glossMet === 'function') glossMet(id); if (G) L.unshift({ id, icon: G.icon, n: n || 0, name: G.name, desc: G.short, unit: G.unit }); });
      return L;
    };
    unitStatuses.es = true;
  }
});

// ---------------------------------------------------------------- his parts and his keepsake (plan 27 section 7)
// Three parts, as every foe has: the common and uncommon off his gear, the rare a piece of the Masterwork blade.
// As an elite (ELITE_KIND, js/items.js) he rolls on the elite table.
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.scorchedLeather = { name: 'Scorched Leather', rar: 1, kind: 'part', from: 'smith' };
  ITEMS.anvilChip = { name: 'Anvil Chip', rar: 2, kind: 'part', from: 'smith' };
  ITEMS.masterworkShard = { name: 'Masterwork Shard', rar: 3, kind: 'part', from: 'smith' };
  DROPS_OF.smith = DROPS_OF.smithWhite = DROPS_OF.smithHalf = ['scorchedLeather', 'anvilChip', 'masterworkShard'];
}
// Tempered (his keepsake): the hero's blows hit 6% harder after each perfect block, up to three; a blow taken resets
// it. The mod (tempered: the share for each) is read off the hero's own mods; u.esTmp counts his perfect blocks.
if (typeof FIGHT_MODS !== 'undefined') FIGHT_MODS.tempered = 0;
if (typeof BOONS !== 'undefined')
  BOONS.kTempered = { party: true, keep: true, set: true, tier: 2, name: 'Tempered', text: "{hero}'s attacks hit 6% harder after each clean block, up to three times. Taking a hit resets it.", mod: { tempered: 0.06 } };
if (typeof BOON_ICONS !== 'undefined') BOON_ICONS.kTempered = [          // (an anvil, a white-hot blade on it, a spark)
  '..........y....', '.........yfy...', '..........y....', '...............', '..wwwwwwwwwf...', '.sssssssssssf..', 'SSSSSSSSSSSS...',
  '.dSSSSSSSSSd...', '...dSSSSSd.....', '....dSSSd......', '....dSSSd......', '...dSSSSSd.....', '..dSSSSSSSd....', '..ddddddddd....', '...............'];
{
  const fr1 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr1(F, a, b), T = b && (b.tgt || a.target);
    if (a.actor.side === 'enemy' && T && T.kind === 'hero' && b.def && b.def.input === 'guard' && b.grade) {
      const M = modsOf(F, T);
      if (M.tempered) {
        if (b.grade === 'clean' && b.key === 'act') T.esTmp = Math.min(3, (T.esTmp || 0) + 1);
        else if (b.grade !== 'good') T.esTmp = 0;
      }
    }
    return r;
  };
  const fd1 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (from && from.kind === 'hero' && from.esTmp && to && to.side === 'enemy' && from.mods && from.mods.tempered) mul *= 1 + from.mods.tempered * from.esTmp;
    return fd1(from, to, d, m, mul, K);
  };
}
