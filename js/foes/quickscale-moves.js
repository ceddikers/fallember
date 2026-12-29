'use strict';
// THE QUICKSCALE, area 1's rare runaway (plan 30 section 11; the user, 2026-12-09: "rare run away i want" ... "rare forge
// material is good and decent exp"). Its moves, its kit, its rules, where it turns up, its mind for the party's
// auto-battle, its status icon and test fights (data and engine only: tools/check.js loads this file in Node). How it
// looks is js/foes/quickscale.js, its effects js/foes/quickscale-fx.js.
//
// A small, nervous skink, near-black, with a back of quicksilver scales that flashes when it darts. It carries nothing
// and wants nothing; it is fast and frightened.
//  - When: about one fight in 25 anywhere in area 1 (QS_RATE), alone or beside one common foe. Never a run's first fight,
//    never twice in a run.
//  - How it fights: very fast (SPD 40, often first), Evasion 70, 10 HP (any blow that lands fells it). It never attacks:
//    on its turns it darts, looks about, freezes. On its third turn it bolts (Bolt): IT GOT AWAY!, and the fight ends if
//    it was alone.
//  - Its own rule: it slips anything that isn't in time (a missed press doesn't graze it), and a blow in time most of
//    the time, spells and the duelist's cuts too (his Marks pin it for everyone); once it has slipped a move, the rest
//    of that move misses. Asleep, stunned or frozen it can't dodge at all, and a turn it loses doesn't count toward
//    its flight.
//  - The prize: one Quicksilver Scale (items.js; only it drops one) and a burst of experience, about five fights' worth
//    (LV_XP.runaway in levels.js), paid in full even above the act's usual level. The Scale makes Quickstep Boots (gear.js).

const QS = { turns: 3, eva: 70, slip: 0.85, slipClean: 0.68, rate: 1 / 25 };
// (2026-12-29) Every area has one now, and they all share what's in this file. The other five: js/foes/runaways-moves.js.
//   area: where it lives. part: what one leaves. xp: what catching one pays. said: its name with "a" in front. calm: the turn it takes if it's handed a move it doesn't have
//   odds(F, a, b, u, inTime, clean): how likely it is to get out of the way, for one with a rule of its own (null: the usual)
const QS_KINDS = { quickscale: { area: 1, part: 'quicksilverScale', xp: 150, said: 'A Quickscale', calm: 'qsDart' } };
const qsIs = k => !!k && Object.prototype.hasOwnProperty.call(QS_KINDS, k);

// Its turns. None of them strikes: each is the whole body (whole-body darts and freezes, js/foes/quickscale.js).
//   qsDart    Dart         it darts out at an angle, freezes, darts back the other way and settles at home
//   qsLook    Look About   it rears on its front legs and its head flicks round (the party, the way out, the sky);
//                          its tongue tastes the air; the tail curls
//   qsFreeze  Freeze       it flattens to the floor and lies dead still, its scales laid flat and dull; then one twitch
//   qsBolt    Bolt         its flight: the scales stand up and flash, it whips round, its feet scrabble on the spot
//                          (grit flies), it catches and is gone off the right of the stage in a streak of silver
Object.assign(MOVES, {
  qsDart: {
    name: 'Dart', who: 'quickscale', ranged: true, calm: true, delay: 1, blows: [], tail: [], end: 1.72,
    lead: [[0.1, 'dtSet', 0.1], [0.3, 'dtOut', 0.18, 'in'], [0.36, 'dtOutS', 0.06, 'out'], [0.74, 'dtFrz', 0.36], [0.88, 'dtTurn', 0.12, 'in'],
      [1.1, 'dtBack', 0.2, 'in'], [1.16, 'dtBackS', 0.06, 'out'], [1.36, 'dtLook', 0.06, 'out'], [1.72, 'home', 0.34]],
  },
  qsLook: {
    name: 'Look About', who: 'quickscale', ranged: true, calm: true, delay: 1, blows: [], tail: [], end: 1.7,
    lead: [[0.14, 'lkRear', 0.14, 'out'], [0.22, 'lkL', 0.05, 'out'], [0.56, 'lkL', 0], [0.61, 'lkUp', 0.05, 'out'], [0.92, 'lkUp', 0],
      [0.97, 'lkP', 0.05, 'out'], [1.12, 'lkTongue', 0.06], [1.2, 'lkP', 0.06], [1.4, 'lkDown', 0.18], [1.7, 'home', 0.3]],
  },
  qsFreeze: {
    name: 'Freeze', who: 'quickscale', ranged: true, calm: true, delay: 1, blows: [], tail: [], end: 1.5,
    lead: [[0.12, 'fzFlat', 0.12, 'out'], [0.3, 'fzFlat2', 0.18], [1.05, 'fzFlat2', 0], [1.13, 'fzTwitch', 0.06, 'out'], [1.22, 'fzFlat2', 0.09], [1.5, 'home', 0.28]],
  },
  qsBolt: {
    name: 'Bolt', who: 'quickscale', ranged: true, calm: true, qsBolt: true, delay: 1, blows: [], tail: [], end: 2.1,
    lead: [[0.12, 'blUp', 0.12, 'out'], [0.3, 'blUp2', 0.18], [0.42, 'blTurn', 0.12, 'in'], [0.48, 'blTurnS', 0.06, 'out'],
      [0.62, 'blScrab', 0.14], [0.98, 'blScrab2', 0.36], [1.08, 'blGo', 0.1, 'in'], [1.62, 'blGone', 0.54, 'in'], [2.1, 'blGone', 0]],
  },
});

// Its mind: on its third turn it bolts; before that it darts, looks about or freezes (its own dice).
function qsAi(F, u) {
  if ((u.mem.qsN || 0) >= QS.turns - 1) return 'qsBolt';
  return aiMix(F, u, ['qsDart', 'qsLook', 'qsFreeze', 'qsDart']);
}
KITS.quickscale = { name: 'Quickscale', art: 'quickscale', hp: 10, stats: { str: 1, mag: 0, def: 0, res: 0, spd: 40, eva: QS.eva }, stagger: 0,
  weak: [], resist: [], runaway: QS.turns, moves: ['qsDart', 'qsLook', 'qsFreeze', 'qsBolt'], ai: qsAi };
FIGHTS.quickscale = { name: 'A Quickscale', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quickscale', x: 452, y: FIGHT_Y }] };
// test fights: alone (it comes first), and beside a Tusker (it stands in front)
FIGHTS.qsAlone = Object.assign({}, FIGHTS.quickscale, { name: 'Quickscale (alone)' });
FIGHTS.qsPair = { name: 'Quickscale and Tusker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'quickscale', x: 440, y: FIGHT_Y + 14 }, { kind: 'tusker', x: 522, y: FIGHT_Y - 14 }] };

// ---------------------------------------------------------------- the rules
const qsOn = u => !!(u && qsIs(u.kind) && !u.down);
const qsLeft = u => Math.max(0, QS.turns - (u.mem.qsN || 0));          // its turns before it bolts (the icon's number)
// every turn it takes counts toward its flight; a turn it loses (asleep, stunned, frozen, broken) never reaches here
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor && qsIs(actor.kind)) {
      if (MOVES[moveId] && !MOVES[moveId].calm) moveId = QS_KINDS[actor.kind].calm;          // (it has nothing else)
      actor.mem.qsN = (actor.mem.qsN || 0) + 1;
    }
    return fs0(F, actor, moveId, target);
  };
}
// a blow on it: asleep, stunned or frozen it can't dodge (its Evasion is gone until it is up again)
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    for (const u of F.units) if (qsIs(u.kind)) { u.st.eva = fxHelpless(u) ? 0 : QS.eva; u.slips = !fxHelpless(u); }
    return fr0(F, a, b);
  };
}
// (engine.js asks this for every blow of the party's on it, in place of the usual Evasion roll) It is too quick to be
// worn down by luck: a blow out of time never touches it; one in time it slips QS.slip of the time (a clean one less,
// QS.slipClean), the duelist's included, each of his Marks on it taking EVA_PIN off that; and once it has slipped a
// move it is out of its reach for the rest of it. Exposed, asleep, stunned or frozen it slips nothing; a blow that
// only lays a status (no damage) never misses it.
function qsSlipChance(F, a, u, clean) {
  if (!u.slips || u.exposed > 0) return 0;
  return (clean ? QS.slipClean : QS.slip) * Math.max(0, 1 - EVA_PIN * markWorth(F, u));
}
function qsSlipRoll(F, a, b, u, inTime, clean) {
  if (!u.slips || a.actor.side !== 'hero' || b.def.beat || b.def.heal || b.def.item || !(b.def.str || b.def.mag)) return false;
  const k = 'qs' + u.id;
  if (a[k]) return true;
  const own = QS_KINDS[u.kind] && QS_KINDS[u.kind].odds, p = own ? own(F, a, b, u, inTime, clean) : null;
  const slip = p == null ? !inTime || F.critRng() < qsSlipChance(F, a, u, clean) : p >= 1 || (p > 0 && F.critRng() < p);
  if (slip) a[k] = true;
  return slip;
}
function qsSlip(F, a, b, inTime, clean, phys) { return qsSlipRoll(F, a, b, a.target, inTime, clean); }
// (engine.js) the same for one a sweeping blow reaches beside its target
function qsSplashSlip(F, a, b, o, inTime, clean) { return qsSlipRoll(F, a, b, o, inTime, clean); }
// the flight: once Bolt has played out it is gone (down, and fled: no Scale, no experience). Alone, the fight ends.
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor;
    if (u && qsIs(u.kind) && a.move.qsBolt && !u.down) {
      u.down = true; u.fled = true; u.fx = {}; u.bleed = null;
      F.qsFled = (F.qsFled || 0) + 1;
      fightEmit(F, 'qsAway', { unit: u });
      fe0(F);
      if (F.over === 'won') F.qsAwayEnd = true;          // (the fight ended with its flight: IT GOT AWAY, not VICTORY)
      return;
    }
    return fe0(F);
  };
}

// ---------------------------------------------------------------- where it turns up (js/run.js: a run's fights)
// About one fight in 25 anywhere in its area, on its own dice (the run's other dice are untouched): never the first fight
// of a run, never twice in one. Half the time alone, half the time beside one common foe from the fight it replaces.
// (past area 1 a fight has its own strength, set for how many are in it: the runaway only brings somebody along out of a
// fight that had more than one, and never gets any of that strength itself)
function qsRoll(s, enc, kind) {
  if (kind !== 'fight' || !s || s.qsMet || (s.fights || 0) < 1 || s.duel || !enc || !enc.kinds || enc.solo || enc.qs || enc.hunter) return enc;
  const area = typeof areaOf === 'function' ? areaOf(s) : 1, it = Object.keys(QS_KINDS).find(k => QS_KINDS[k].area === area);
  if (area === 1 && enc.scale) return enc;
  if (it && QS_KINDS[it].acts && !QS_KINDS[it].acts.includes(s.act || 1)) return enc;          // (the crab needs sand: not on the open sea of act 16)
  if (!it || !KITS[it] || (typeof ART !== 'undefined' && !ART[it])) return enc;
  // (only a fight drawn from the act's own pools: the story's stops and the events' fights stay as they are)
  const P = t => (typeof actPool === 'function' ? actPool(s, t) : ENCOUNTERS[t]) || [];
  if (!P('early').includes(enc) && !P('late').includes(enc)) return enc;
  const r = makeRng((Math.imul((s.seed >>> 0) + 17, 2246822519) ^ Math.imul((s.n || 0) + 5, 3266489917)) >>> 0);
  if (r() >= QS.rate) return enc;
  s.qsMet = true;
  const mates = area > 1 && enc.kinds.length < 2 ? [] : enc.kinds.filter(k => KITS[k] && !KITS[k].boss), alone = r() < 0.5 || !mates.length, mate = mates[Math.floor(r() * mates.length)];
  const more = area > 1 ? Object.assign({}, enc.scale && !alone ? { scale: enc.scale } : {}, enc.field ? { field: enc.field } : {}) : {};
  return Object.assign(more, alone ? { name: QS_KINDS[it].said, kinds: [it], qs: true } : { name: KITS[it].name + ' and ' + KITS[mate].name, kinds: [it, mate], qs: true });
}
if (typeof runEnemy === 'function') { const re0 = runEnemy; runEnemy = function (e, enc, kind, s, sc) { return qsIs(e.kind) ? re0(e, enc, kind, s, null) : re0.apply(this, arguments); }; }
if (typeof Run !== 'undefined') {
  const f0 = Run.fight;
  Run.fight = function (enc, kind) { return f0.call(this, qsRoll(this.s, enc, kind), kind); };
  // what a fight taught: a Quickscale that got away was met, not felled
  const n0 = Run.note;
  Run.note = function (foes, won, kind) {
    const know = n0.call(this, foes.filter(u => !u.fled), won, kind);
    for (const k of new Set(foes.filter(u => u.fled && qsIs(u.kind)).map(u => u.kind))) if (!foes.some(u => u.kind === k && !u.fled)) know(k).met++;
    return know;
  };
  // the reward screen's title
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const r = af0.call(this, F, kind);
    if (typeof RunUI !== 'undefined' && RunUI.reward && F.over === 'won' && kind === 'fight' && F.units.some(u => qsIs(u.kind)))
      RunUI.reward.title = F.qsAwayEnd ? 'IT GOT AWAY' : F.units.some(u => qsIs(u.kind) && u.down && !u.fled) ? 'CAUGHT IT!' : RunUI.reward.title;
    return r;
  };
}
// ---------------------------------------------------------------- the prize
// One Quicksilver Scale for each one caught (it rolls on no table), and its embers; one that got away leaves nothing.
const QS_EMBERS = [8, 12];
if (typeof dropsFor === 'function') {
  const df0 = dropsFor;
  dropsFor = function (r, units, kind, untouched, have) {
    const qs = units.filter(u => qsIs(u.kind)), rest = units.filter(u => !qsIs(u.kind));
    if (!qs.length) return df0(r, units, kind, untouched, have);
    const D = rest.length ? df0(r, rest, kind, untouched, have) : { items: [], embers: 0 }, pile = {};
    for (const [id, n] of D.items) pile[id] = n;
    let embers = D.embers;
    for (const u of qs) if (!u.fled) { const id = QS_KINDS[u.kind].part; pile[id] = (pile[id] || 0) + 1; embers += QS_EMBERS[0] + Math.floor(r() * (QS_EMBERS[1] - QS_EMBERS[0] + 1)); }
    return { items: itemList(pile), embers };
  };
}
// Experience: about five fights' worth at the act's usual level (QS_KINDS: five fights of two common foes), never less
// above that level (the usual falling-off for a fighter ahead of the act doesn't touch it). Use the normal reserve share.
if (typeof Levels !== 'undefined' && Levels.xpOf) {
  const xo0 = Levels.xpOf;
  Levels.xpOf = function (F, fightKind) {
    const qs = F.units.filter(u => qsIs(u.kind));
    if (!qs.length) return xo0.call(this, F, fightKind);
    const F2 = Object.assign(Object.create(F), { units: F.units.filter(u => !qsIs(u.kind)) });
    const out = F2.units.some(u => u.side === 'enemy') ? xo0.call(this, F2, fightKind) : {};
    const pay = qs.filter(u => u.down && !u.fled).reduce((n, u) => n + QS_KINDS[u.kind].xp, 0);
    if (!pay) return out;
    const par = lvPar(F.def && F.def.act, F.def && F.def.area), k = kind => Math.max(1, lvXpK(this.level(kind), par));
    for (const u of F.units) if (u.side === 'hero') out[u.kind] = (out[u.kind] || 0) + Math.round(pay * k(u.kind));
    for (const u of F.bench || []) if (!F.units.includes(u)) out[u.kind] = (out[u.kind] || 0) + Math.round(pay * this.benchShare(u) * k(u.kind));
    return out;
  };
}

// (the hunter doesn't drop into its fight: js/act2.js)
if (typeof hunterJoins === 'function') { const hj0 = hunterJoins; hunterJoins = function (s, enc, kind) { return enc && enc.qs ? enc : hj0(s, enc, kind); }; }

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks qsAuto)
// Go for it first, with the surest hits: the chance a move lands on it at all, times what catching it is worth. Many
// blows beat one big one, the duelist's cuts and anything on a sleeper are near sure, and a sleep or stun on it is worth
// a good deal (its clock stops, and it can't dodge).
function qsLand(F, u, m, t) {
  if (fxHelpless(t) || t.exposed > 0) return (m.blows || []).some(b => !b.beat && (b.str || b.mag) && !b.heal) ? 1 : 0;
  if (!(m.blows || []).some(b => !b.beat && (b.str || b.mag) && !b.heal)) return 0;
  const K = QS_KINDS[t.kind], bl = (m.blows || []).find(b => !b.beat && (b.str || b.mag) && !b.heal);
  if (K && K.odds) { const a = { actor: u, move: m, target: t, blows: [] }, b = { def: bl }; return Math.max(0, 0.54 * (1 - K.odds(F, a, b, t, true, true)) + 0.36 * (1 - K.odds(F, a, b, t, true, false))); }
  const pin = Math.max(0, 1 - EVA_PIN * markWorth(F, t));
  return 0.9 * (1 - (0.6 * QS.slipClean + 0.4 * QS.slip) * pin);          // (in time about nine presses in ten, most of them clean)
}
function qsAuto(F, u, id, m, t) {
  if (!t || m.ally) return 0;
  const qs = F.living('enemy').filter(q => qsIs(q.kind));
  if (!qs.length) return 0;
  if (!qsIs(t.kind)) return m.all ? 0 : -1500;          // (anything else can wait)
  const land = qsLand(F, u, m, t), worth = 2600 + 600 * (QS.turns - qsLeft(t));          // (the nearer its flight, the more it matters)
  let v = land * worth;
  for (const b of m.blows || []) if (b.inflict && ['sleep', 'stun', 'frozen'].includes(b.inflict.id) && !fxHelpless(t)) v += 500 * (b.str || b.mag ? land : 0.9);
  if (u.markMax && (m.blows || []).some(b => b.mark)) v += 120 * (QS.turns - qsLeft(t) < 2 ? 1 : 0.3);          // (his Marks make it easier for everyone)
  if ((m.blows || []).some(b => b.lull) && !fxHelpless(t)) v += 400;
  return v;
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks qsStatuses)
function qsStatuses(F, u, add) { if (!qsOn(u)) return; if (qsLeft(u) > 0) add('qsRun', qsLeft(u)); const K = QS_KINDS[u.kind]; if (K.status) K.status(F, u, add); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'qsRun', name: 'Runs Away', icon: 'qsRun', short: 'It runs away on its third turn. The number is its turns left. Sleep or Stun stops the count.',
    full: 'Each area has one rare enemy that never attacks. It runs away on its third turn, and if it was alone the fight ends. The number on the icon is how many of its turns are left. A turn it loses to Sleep, Stun or Frozen does not count, and while it can\'t move it can\'t dodge. It dodges spells too, and a press out of time never touches it. Each of Simon\'s Marks on it makes it easier to hit.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
function qsIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.qsRun) return;
  // a quicksilver scale with two speed lines behind it
  STATUS_ART.qsRun = { pal: { a: '#ffffff', b: '#c8d4e4', c: '#7a8aa4', d: '#2a3040' }, rows: ['....a..', '...abb.', 'cc.abbc', '...bbcd', 'cc.bccd', '...ccd.', '....d..'] };
}
qsIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', qsIcons);
