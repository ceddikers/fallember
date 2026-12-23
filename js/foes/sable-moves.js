'use strict';
// SABLE (plan 21, docs/plan/done/21-the-shade.md): her moves, kit and test fight (data and engine logic only). Drawn in
// js/foes/sable.js. Built in plan 21's order; this is step 1 (her body, stance, steps, hurt and idle) with her first
// move, Twin Fang, to show her moving. The three mechanics (read the blade, her shadow, moonless) come in step 2, so
// for now every cut is guarded the usual way.
//
//   saFang    Twin Fang     a skip in (she's at home, then she's at them, nothing between); two crossing cuts, the near
//                           blade falling then the far blade rising. 2 hits (1.05, 1.50). A skip home after.
//   saFang2   Twin Fang     the same in the other order. 2 hits (1.05, 1.52). (Plan 21: "the order changes every time".)
//
// (2026-12-07, the user: "all the original moves for sable, like really cool flashy moves that are still counterable",
// then "different from rival tho, i want like time control/gravity/void based moves") Every blow below is guarded
// (input 'guard'), so a string blocked perfectly still ends in a counter, and the moves at the whole party in the
// party counter. The look of each is in js/foes/sable-fx.js.
//   saRift    Rift Fang       at home she cuts the air; each cut opens a rift by the target and her blade comes out of
//                             it: from above, from behind low, then both blades into one great rift. 3 hits.
//   saPull    Undertow        an open hand; space bends. The target is dragged onto her blade, then a palm throws them
//                             home. 2 hits.
//   saSpear   Void Spear      her orbs melt into a spear, thrown through the target; it bursts back into orbs that rake
//                             back through them. 4 hits.
//   saStop    Stopped Second  time stops (grey); she walks over, cuts three times, the cuts hang in the air; she turns
//                             away, time starts, all three land. 3 hits (4.55, 4.79, 5.03).
//   saRewind  Second Hand     a cut, then time runs back and the same cut comes again, then two more. 4 hits.
//   saInvert  Inversion       the target falls upward; a blade out of a rift in the floor; then gravity slams them down.
//                             2 hits (1.40, 2.05).
//   saCrush   Crushing Weight the stones round every fighter rise, then the weight comes down on each in turn. 1 each.
//   saHorizon Event Horizon   (ultimate, once, at 15%) her orbs fall into a black hole over the field; it pulls them, their
//                             time stutters, eight shards cut them; she cuts the hole, it collapses on each. 8 + 1 each.

// (the first Twin Fang's skim in, kept for reference; the skip below replaced it)
const SA_IN = [[0.14, 'ready', 0.14], [0.42, 'dash', 0.26, 'out']];
const SA_TAIL = [[0.26, 'settle', 0.16], [0.64, 'home', 0.32, 'out']];
const SA_NEAR = (at, lead = -0.26, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.7, wind: -0.2, sfx: 'rvSwish',
  keys: [[lead, 'n1G', 0.12], [0, 'n1', 0.045, 'in'], [0.12, 'n1F', 0.08, 'out']] }, o);
const SA_FAR = (at, lead = -0.24, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.7, wind: -0.18, sfx: 'rvSwish', smear: 'far',
  keys: [[lead, 'f1G', 0.1], [0, 'f1', 0.045, 'in'], [0.12, 'f1F', 0.08, 'out']] }, o);

Object.assign(MOVES, {
  saFang: {
    name: 'Twin Fang', who: 'sable', reach: 44, delay: 0.9,
    lead: SA_IN,
    blows: [SA_NEAR(0.80), SA_FAR(1.24, -0.18)],
    tail: SA_TAIL, end: 0.7,
  },
  saFang2: {
    name: 'Twin Fang', who: 'sable', reach: 44, delay: 0.9,
    lead: SA_IN,
    blows: [SA_FAR(0.80), SA_NEAR(1.26, -0.18)],
    tail: SA_TAIL, end: 0.7,
  },
});

function saAi(F, u) {
  const m = u.mem;
  m.prev = m.prev === 'saFang' ? 'saFang2' : F.rng() < 0.5 ? 'saFang' : 'saFang2';
  return m.prev;
}

// (plan 21 balance, 2026-12-07) whole party of five at level 9, auto-battle bot: 80% timing wins 31/60, 70% 6/40, 60% 0/40;
// at level 7, 80% wins 15/40. Her biggest blows are shares of max HP and thrown-back spells, so timing matters more than level.
KITS.sable = { name: 'Sable', art: 'sable', bossy: true, immune: ['slow'],          // (v0.87.4) a boss in all but the opening; time is hers: can't be Slowed
  hp: 18000, stats: { str: 90, mag: 30, def: 26, res: 26, spd: 32, eva: 0 }, stagger: 60,
  weak: [], resist: [], moves: ['saFang', 'saFang2'], ai: saAi };

FIGHTS.sable = { name: 'Sable', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sable', x: 452, y: FIGHT_Y }] };
FIGHTS.sableAct = withParty(FIGHTS.sable, [{ kind: 'mage' }, { kind: 'archer' }], [{ kind: 'duelist' }, { kind: 'healer' }]);          // (three on the stage, two on the bench, as in a run)

// ---------------------------------------------------------------- the void orbs: swallowed spells, thrown back
// (2026-12-07, plan 21) The orbs behind her back swallow every spell that reaches her: it does only SA_SWALLOW_KEEP of its
// damage. On her next turn she throws it back at the one who cast it, the same spell to the frame (the view replays its
// effects mirrored, in black and white with her flare: the user, "throws back with the same animation but colored with
// more black and white flare"). Each hit lands when that hit of the spell landed on her, guarded like any blow, for
// about what it would have done to her.
// (each hit: the crossed blades thrown open, as the orb lets it go)
const SA_RET_KEYS = [[-0.12, 'cross', 0.08], [0, 'ready', 0.05, 'in']];
const SA_SWALLOW_KEEP = 0.15, SA_RETURN_K = 0.85;
KITS.sable.swallow = SA_SWALLOW_KEEP;
// (plan 21) Gloom: Focus doesn't come back on its own (no Focus from clean presses or Brace). Her heavy void blows lay
// it, like any status: guarded in time, it doesn't land. The healer's cleanse takes it off.
if (typeof FX !== 'undefined' && !FX.gloom) { FX.gloom = { bad: true, n: 2, noCure: true }; FX_OWN.push('gloom'); }          // (the auto-battle AI reads it: js/auto.js autoDamage)
function sableSwallow(F, a, b, m, dmg, phys) {
  if (phys || !(dmg > 0) || a.actor.side !== 'hero') return dmg;
  const u = a.target, S = u.mem.swallow && u.mem.swallow.t0 === a.t0 ? u.mem.swallow : (u.mem.swallow = { t0: a.t0, id: a.id, by: a.actor.id, el: b.def.el || m.el || null, hits: [] });
  S.hits.push({ at: F.t - a.t0, dmg });
  b.swallowed = true;
  return Math.max(1, Math.round(dmg * SA_SWALLOW_KEEP));
}
// the throw back, made for the spell she holds: one blow for each hit it landed on her, at the same moments
function saReturnMove(F, u) {
  const S = u.mem.swallow, by = F.units.find(q => q.id === S.by && !q.down) || F.living('hero')[0];
  const K = DEF_K, T = by ? by.st : { res: 0 }, per = u.st.mag * K / (K + (T.res || 0)) * DMG_K;
  const hits = S.hits.slice(0, 8), lead = 0.9, big = Math.max(1, (MOVES[S.id] && (MOVES[S.id].ult || MOVES[S.id].pair) && MOVES[S.id].power) || 1);          // (big: an ultimate's extra power, 2026-12-23, stays the party's: she throws back what the hits would be without it. A beat first: an orb comes round to her hand)
  MOVES.saReturn = {
    name: 'Void Return', who: 'sable', ranged: true, reach: 0, delay: 0.5, stay: true, el: S.el, ret: { t0: S.t0, id: S.id, by: S.by, lead },
    aimAt: () => by,
    lead: [[0.3, 'ready', 0.3], [lead - 0.1, 'cross', 0.3]],
    blows: hits.map(h => ({ at: lead + h.at, input: 'guard', wt: 4, str: 0, mag: h.dmg / big * SA_RETURN_K / Math.max(1, per), body: true, keys: SA_RET_KEYS })),
    tail: [[0.4, 'home', 0.4, 'out']], end: 0.6,
  };
  return 'saReturn';
}
{
  const ai0 = saAi;
  KITS.sable.ai = function (F, u) {
    if (u.mem.swallow && (!F.act || F.act.t0 !== u.mem.swallow.t0)) { const id = saReturnMove(F, u); u.mem.thrown = u.mem.swallow; u.mem.swallow = null; return id; }
    return ai0(F, u);
  };
  KITS.sable.voidOrbs = true;
  KITS.sable.moves.push('saReturn');
}
MOVES.saReturn = { name: 'Void Return', who: 'sable', ranged: true, reach: 0, delay: 0.5, stay: true, lead: [], blows: [{ at: 1, input: 'guard', wt: 4, mag: 0.5, body: true, keys: SA_RET_KEYS }], tail: [], end: 0.6 };
FIGHTS.sableMage = withParty(FIGHTS.sable, [{ kind: 'mage' }]);

// ---------------------------------------------------------------- the rest of her kit (2026-12-07)
// (each move's blows are guarded; the moves with saPath/saAt are positioned and drawn by js/foes/sable-fx.js)
const SA_CUTN = (at, lead = -0.42, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.62, wind: lead + 0.08, sfx: 'rvSwish', body: true,
  keys: [[lead, 'n1G', 0.12], [lead + 0.14, 'n1', 0.05, 'in'], [lead + 0.3, 'n1F', 0.1, 'out'], [0, 'n1F', 0.1]] }, o);
const SA_CUTF = (at, lead = -0.42, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.62, wind: lead + 0.08, sfx: 'rvSwish', body: true,
  keys: [[lead, 'f1G', 0.12], [lead + 0.14, 'f1', 0.05, 'in'], [lead + 0.3, 'f1F', 0.1, 'out'], [0, 'f1F', 0.1]] }, o);
const SA_HOME = [[0.3, 'settle', 0.24], [0.7, 'home', 0.36, 'out']];
// (2026-12-07, the user: "different from rival tho, i want like time control/gravity/void based moves") No dash-ins, no
// blink flurries, no sword-energy crescents: she skips through time, stops it, winds it back, turns gravity over, puts
// weight on it, and opens a hole in the world. Each move's look is in js/foes/sable-fx.js.
// a skip: she's at home, and then (no motion between) she's at the strike point; the same out
const SA_SKIPIN = [[0.3, 'ready', 0.3], [0.62, 'settle', 0.02, 'in']];
const SA_SKIPOUT = [[0.26, 'settle', 0.16], [0.5, 'home', 0.02, 'in'], [0.7, 'home', 0.1]];
MOVES.saFang.lead = SA_SKIPIN; MOVES.saFang.blows = [SA_NEAR(1.05), SA_FAR(1.50, -0.18)]; MOVES.saFang.tail = SA_SKIPOUT; MOVES.saFang.saSkip = true;
MOVES.saFang2.lead = SA_SKIPIN; MOVES.saFang2.blows = [SA_FAR(1.05), SA_NEAR(1.52, -0.18)]; MOVES.saFang2.tail = SA_SKIPOUT; MOVES.saFang2.saSkip = true;
// a plan for the moves at the whole party: saEach blows, one for each fighter standing, nearest her first (the rest
// dropped); saCycle blows round the row again and again
function saRowPlan(F, a) {
  const row = foeRow(F, F.living('hero'), a);
  // (saEach may be a group number: one blow per fighter in each group, e.g. a pull-in and then a blast)
  const grp = b => (b.def.saEach === true ? 0 : b.def.saEach), J = {}, E = {};
  a.blows = a.blows.filter(b => !b.def.saEach || (J[grp(b)] = (J[grp(b)] || 0) + 1) <= row.length);
  let c = 0;
  a.blows.forEach((b, i) => { b.i = i; if (b.def.saEach) { const g = grp(b); b.tgt = row[E[g] = (E[g] || 0)]; E[g]++; } else if (b.def.saCycle) b.tgt = row[c++ % row.length]; });
  a.target = a.blows[0].tgt;
}
const SA_QN = (at, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.6, wind: -0.12, sfx: 'rvSwish', keys: [[-0.1, 'n1G', 0.06], [0, 'n1', 0.04, 'in'], [0.12, 'n1F', 0.08, 'out']] }, o);
const SA_QF = (at, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.6, wind: -0.12, sfx: 'rvSwish', smear: 'far', keys: [[-0.1, 'f1G', 0.06], [0, 'f1', 0.04, 'in'], [0.1, 'f1F', 0.06, 'out']] }, o);
// Event Horizon: eight shards torn loose round the row, then the hole cut and its collapse on each of them
const SA_HOR = [];
for (let i = 0; i < 8; i++) SA_HOR.push({ at: 2.2 + i * 0.3, input: 'guard', wt: 4, str: 0.42, mag: 0.12, body: true, saCycle: true, saShard: i, sfx: 'rvSwish', wind: -0.1, keys: [[0, i % 2 ? 'reach2' : 'reach', 0.12]] });
for (let i = 0; i < 5; i++) SA_HOR.push({ at: 5.45 + i * 0.22, input: 'guard', wt: i ? 7 : 14, str: i ? 0.9 : 1.3, mag: 0.35, body: true, shock: !i, saEach: true, saFall: true,
  keys: i ? [[0, 'thrH', 0.05]] : [[-0.6, 'crossUpH', 0.1], [-0.4, 'thrH', 0.06, 'in'], [0, 'thrH', 0.1]] });
const SA_CRUSH = [];
for (let i = 0; i < 5; i++) SA_CRUSH.push({ at: 1.9 + i * 0.24, input: 'guard', wt: i ? 7 : 9, str: 0.72, mag: 0.15, body: true, saEach: true, saCrush: i, sfx: 'rvHeavy', wind: -0.06,
  keys: i ? [[0, 'pressDown', 0.05]] : [[-0.14, 'pressUp', 0.1], [0, 'pressDown', 0.05, 'in']] });

Object.assign(MOVES, {
  saRift: {
    name: 'Rift Fang', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true,
    lead: [[0.3, 'ready', 0.3]],
    blows: [
      SA_CUTN(1.10, -0.46, { saRift: 'high' }),
      SA_CUTF(1.78, -0.40, { saRift: 'low' }),
      { at: 2.72, input: 'guard', wt: 11, str: 1.0, mag: 0.2, wind: -0.5, sfx: 'rvHeavy', body: true, saRift: 'big', shock: true,
        keys: [[-0.62, 'cross', 0.12], [-0.44, 'thr', 0.06, 'in'], [0, 'thr', 0.3]] },
    ],
    tail: SA_HOME, end: 0.8,
  },
  saPull: {
    name: 'Undertow', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, saAt: true,
    lead: [[0.3, 'reach', 0.3], [0.9, 'reach2', 0.4]],
    blows: [
      SA_CUTN(1.30, -0.30, { wt: 7, str: 0.7, keys: [[-0.24, 'n1G', 0.1], [0, 'n1', 0.05, 'in'], [0.14, 'n1F', 0.1, 'out']] }),
      { at: 1.92, input: 'guard', wt: 10, str: 0.85, mag: 0.25, wind: -0.3, sfx: 'rvThrust', body: true, saPush: true,
        keys: [[-0.32, 'palmG', 0.12], [0, 'palm', 0.04, 'in'], [0.2, 'palm', 0.2]] },
    ],
    tail: SA_HOME, end: 0.8,
  },
  saSpear: {
    name: 'Void Spear', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true,
    lead: [[0.3, 'cross', 0.3], [0.6, 'raise', 0.3], [1.3, 'raise', 0.3], [1.48, 'throwG', 0.16]],
    blows: [
      { at: 1.74, input: 'guard', wt: 12, str: 1.0, mag: 0.3, wind: -0.3, sfx: 'rvThrust', body: true, saSpear: 0, shock: true, inflict: { id: 'gloom', n: 2 }, keys: [[-0.2, 'throw', 0.05, 'in'], [0, 'throw', 0.1]] },
      { at: 2.02, input: 'guard', wt: 3, str: 0.32, mag: 0.1, body: true, saSpear: 1, keys: [[0, 'throwF', 0.1]] },
      { at: 2.26, input: 'guard', wt: 3, str: 0.32, mag: 0.1, body: true, saSpear: 2, keys: [[0, 'throwF', 0.05]] },
      { at: 2.50, input: 'guard', wt: 3, str: 0.32, mag: 0.1, body: true, saSpear: 3, keys: [[0, 'throwF', 0.05]] },
    ],
    tail: SA_HOME, end: 0.9,
  },
  // Stopped Second: a click of the blades and the world stops, grey. She walks over to them through it, cuts three times,
  // and each cut stays hanging in the air. She turns her back and puts the blades away; time starts, and all three land.
  saStop: {
    name: 'Stopped Second', who: 'sable', reach: 44, delay: 1.0, saSkip: true, saStop: true,
    lead: [[0.3, 'ready', 0.3], [0.55, 'cross', 0.12, 'in'], [0.95, 'walk1', 0.35], [1.3, 'walk2', 0.35], [1.65, 'walk3', 0.35], [2.0, 'walk4', 0.35], [2.35, 'walk5', 0.35], [2.7, 'walk6', 0.35]],
    blows: [
      { at: 4.55, input: 'guard', wt: 8, str: 0.78, wind: -0.06, sfx: 'rvSnap', saHang: 0,
        keys: [[-1.55, 'n1G', 0.2], [-1.4, 'n1', 0.06, 'in'], [-1.2, 'n1F', 0.12], [-1.0, 'f1G', 0.16], [-0.85, 'f1', 0.06, 'in'], [-0.6, 'thrA', 0.14, 'in'], [-0.3, 'eclBackA', 0.2], [-0.2, 'eclSheatheA', 0.06, 'in'], [0, 'eclSheatheA', 0.1]] },
      { at: 4.79, input: 'guard', wt: 8, str: 0.78, wind: -0.06, sfx: 'rvSnap', saHang: 1, keys: [[0, 'eclSheatheA', 0.05]] },
      { at: 5.03, input: 'guard', wt: 12, str: 1.0, mag: 0.2, wind: -0.06, sfx: 'rvSnap', saHang: 2, shock: true, inflict: { id: 'gloom', n: 2 }, keys: [[0, 'eclSheatheA', 0.05]] },
    ],
    tail: SA_SKIPOUT, end: 0.8,
  },
  // Second Hand: a cut; then time runs back (her, them, the cut) and the same cut comes again, and two more after it
  saRewind: {
    name: 'Second Hand', who: 'sable', reach: 44, delay: 0.9, saSkip: true, saRew: true,
    lead: SA_SKIPIN,
    blows: [
      SA_NEAR(1.05),
      { at: 2.05, input: 'guard', wt: 6, str: 0.62, wind: -0.2, sfx: 'rvSwish', saAgain: true,
        keys: [[-0.62, 'n1F', 0.05], [-0.45, 'n1', 0.12, 'lin'], [-0.3, 'n1G', 0.12, 'lin'], [0, 'n1', 0.045, 'in'], [0.12, 'n1F', 0.08, 'out']] },
      SA_QF(2.40),
      SA_QN(2.72, { wt: 9, str: 0.85, shock: true }),
    ],
    tail: SA_SKIPOUT, end: 0.7,
  },
  // Inversion: a finger up and the target falls upward; her blade comes up at them out of a rift in the floor; then her
  // hand comes down and so does gravity, and they're thrown into the ground
  saInvert: {
    name: 'Inversion', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, saAt: true,
    lead: [[0.3, 'ready', 0.3], [0.62, 'pointUp', 0.2, 'out']],
    blows: [
      { at: 1.40, input: 'guard', wt: 7, str: 0.7, wind: -0.3, sfx: 'rvThrust', body: true, saUp: true, keys: [[-0.3, 'stabG', 0.14], [0, 'stab', 0.05, 'in'], [0.15, 'stab', 0.1]] },
      { at: 2.05, input: 'guard', wt: 12, str: 0.95, mag: 0.3, wind: -0.1, sfx: 'rvHeavy', body: true, saDown: true, shock: true,
        keys: [[-0.35, 'pointUp', 0.12], [0, 'pointDown', 0.05, 'in'], [0.2, 'pointDown', 0.15]] },
    ],
    tail: SA_HOME, end: 0.8,
  },
  // Crushing Weight: both hands up and the stones round each of them rise; her hands come down, and so does the weight,
  // on each of them in turn
  saCrush: {
    name: 'Crushing Weight', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, spread: 'row',
    lead: [[0.3, 'ready', 0.3], [0.6, 'pressUp', 0.25, 'out']],
    blows: SA_CRUSH, plan: saRowPlan,
    tail: SA_HOME, end: 0.8,
  },
  // Event Horizon (her ultimate, once a fight, at 15% health): the light goes; her orbs fall together into a black hole
  // over the field. It pulls at them and their time stutters; shards of the world tear loose and cut them on the way in.
  // Then she's up at it, cuts it in two, and it collapses on all of them.
  saHorizon: {
    name: 'Event Horizon', who: 'sable', ranged: true, reach: 0, delay: 1.2, spread: 'row', banner: true, saPath: true,
    lead: [[0.3, 'cross', 0.3], [0.9, 'crossUp', 0.5], [1.5, 'crossUp', 0.4]],
    blows: SA_HOR, plan: saRowPlan,
    tail: [[0.5, 'thrH', 0.3], [0.8, 'home', 0.02, 'in'], [1.2, 'home', 0.3]], end: 1.25,
  },
});

// her mind, by phase: the opening (above 60%), from 60%, below 30%; Event Horizon once, at 15%
{
  const P1 = ['saFang', 'saRift', 'saPull', 'saInvert', 'saFang2', 'saRift'],
    P2 = ['saFang', 'saRift', 'saPull', 'saInvert', 'saStop', 'saRewind', 'saSpear', 'saCrush'],
    P3 = ['saFang2', 'saRift', 'saPull', 'saInvert', 'saStop', 'saRewind', 'saSpear', 'saCrush', 'saStop', 'saCrush'];
  KITS.sable.moves.push('saRift', 'saPull', 'saSpear', 'saStop', 'saRewind', 'saInvert', 'saCrush', 'saHorizon');
  const ai1 = KITS.sable.ai;
  KITS.sable.ai = function (F, u) {
    if (u.mem.swallow) return ai1(F, u);          // (a swallowed spell goes back first)
    const m = u.mem, k = u.hp / u.hpMax;
    if (k <= 0.15 && !m.horizon) { m.horizon = true; return (m.prev = 'saSeam'); }          // (2026-12-07: World's Seam took Event Horizon's place)
    const L = k > 0.6 ? P1 : k > 0.3 ? P2 : P3;
    let id = L[Math.floor(F.rng() * L.length)];
    for (let n = 0; (id === m.prev || (id === 'saFang' && m.prev === 'saFang2') || (id === 'saFang2' && m.prev === 'saFang')) && n < 8; n++) id = L[(L.indexOf(id) + 1 + n) % L.length];
    if (id === 'saFang' && F.rng() < 0.5) id = 'saFang2';
    return (m.prev = id);
  };
}

// ---------------------------------------------------------------- Hour Lock (2026-12-07, the user's design)
// The user: "sable chooses a player, snaps her fingers after sticking her hand up and in that half a second moment later,
// the player needs to dodge or block or they're frozen for the hit ... underneath player a black void circle appears and
// shoots up like a pillar of time around them ... the move then consists of a 5 hit combo with her going to the player,
// dashing across and hitting in the pass, and when she dashes across, her orbs remain in front of the player and then
// they come one by one and each is a hit as they pass through the player, and then that black circle from before
// erupts again".
// So: the hand up, the snap (the circle under them), and half a second later the pillar (saLock: guard or dodge it in
// time and they're free; miss it and they're locked in time, and every blow after it lands as a miss, for full damage).
// Then the dash through them (1), her four orbs left in front of them coming through one by one (4), and the circle
// erupting again (the finisher). 7 blows.
const SA_ORB = (at, i) => ({ at, input: 'guard', wt: 4, str: 0.18, mag: 0.26, body: true, saOrbHit: i, sfx: 'rvSwish', wind: -0.1, keys: [[0, i % 2 ? 'passCall2' : 'passCall', 0.08]] });
MOVES.saLock = {
  name: 'Hour Lock', who: 'sable', reach: 44, delay: 1.0, saSkip: true,
  lead: [[0.3, 'ready', 0.3], [0.7, 'snapUp', 0.3, 'out'], [1.0, 'snap', 0.05, 'in']],
  blows: [
    { at: 1.5, input: 'guard', wt: 5, str: 0, mag: 0.22, body: true, saLock: true, sfx: 'saTick', wind: -0.5, keys: [[0, 'snap', 0.1]] },
    { at: 2.42, input: 'guard', wt: 8, str: 0.75, wind: -0.3, sfx: 'rvSwish', saPass: true,
      keys: [[-0.6, 'settle', 0.14, 'out'], [-0.3, 'n1G', 0.12], [0, 'passCut', 0.06, 'in'], [0.15, 'passF', 0.1, 'out']] },
    SA_ORB(2.95, 0), SA_ORB(3.2, 1), SA_ORB(3.45, 2), SA_ORB(3.7, 3),
    { at: 4.3, input: 'guard', wt: 12, str: 0.3, mag: 0.6, body: true, shock: true, saErupt: true, sfx: 'rvSnap', wind: -0.02,
      keys: [[-0.25, 'passSnapUp', 0.1], [0, 'passSnap', 0.05, 'in']] },
  ],
  tail: [[0.3, 'passHold', 0.2], [0.6, 'home', 0.02, 'in'], [0.8, 'home', 0.1]], end: 0.85,
};
KITS.sable.moves.push('saLock');
// a pillar not guarded in time: they're held in it, and every blow after it lands in full
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    if (b.def.saLock && b.grade !== 'clean' && b.grade !== 'good' && !a.target.down) {
      a.saFrozen = { t: F.t, who: a.target.id };
      for (const q of a.blows) if (q !== b && !q.grade) { q.grade = 'miss'; q.d = F.win.late; }
    }
    return r;
  };
}
// (in her mind from 60%, like Stopped Second)
{
  const ai2 = KITS.sable.ai;
  KITS.sable.ai = function (F, u) {
    const id = ai2(F, u), k = u.hp / u.hpMax;
    if (k <= 0.6 && !u.mem.swallow && id !== 'saHorizon' && id !== 'saSeam' && u.mem.prevLock !== true && F.rng() < 0.2) { u.mem.prevLock = true; return (u.mem.prev = 'saLock'); }
    u.mem.prevLock = false;
    return id;
  };
}

// ---------------------------------------------------------------- five more (2026-12-07, the user: "can we get like 5
// more moves lol on that level of sickness?")
//   saDial    Twelve O'Clock  a great clock face round the target, one of her blades at every hour; the hand sweeps and
//                             each odd hour's blade fires into them as it passes, faster and faster; at twelve the six
//                             left all fire at once. 6 + 1.
//   saOrbit   Orbit           her open hand and the target falls into orbit round her: swung over her head and round,
//                             cut each time they come past her front, faster each lap; then a palm throws them home. 3 + 1.
//   saWell    Gravity Well    her orbs pressed into one black sphere, thrown into the middle of the party; it drags them
//                             all in and crushes them, then blows apart and hurls them back. 1 + 1 per fighter.
//   saDelay   Delayed Hour    a skip in and a tap of the blade that leaves a clock over their head at III; she's home
//                             again; it counts down, a black clock hand stabbing down at each number; at nothing, the
//                             hour strikes and two great hands close on them like shears. 1 + 3 + 1.
//   saPend    Pendulum        a giant blade on a chain from a rift in the sky swings in from off the screen, through one
//                             fighter and off the other side, then back through the next. 4 swings, one hit each.
const SA_DIAL_AT = [1.6, 1.86, 2.1, 2.32, 2.52, 2.71];
const SA_WELL = [];
for (let i = 0; i < 5; i++) SA_WELL.push({ at: 2.4 + i * 0.2, input: 'guard', wt: 5, str: 0.2, mag: 0.4, body: true, saEach: 1, saCrushIn: true, sfx: 'rvHeavy', wind: -0.05, keys: [[0, i % 2 ? 'raise' : 'fist', 0.02]] });
for (let i = 0; i < 5; i++) SA_WELL.push({ at: 3.8 + i * 0.2, input: 'guard', wt: i ? 6 : 10, str: 0.3, mag: 0.55, body: true, shock: !i, saEach: 2, saBlast: true, sfx: 'rvBoom', wind: -0.04,
  keys: i ? [[0, 'palm', 0.02]] : [[-0.3, 'palmG', 0.12], [0, 'palm', 0.04, 'in']] });
const SA_PEND_N = 4;
const SA_PEND = [...Array(SA_PEND_N)].map((_, i) => ({ at: 1.8 + i, input: 'guard', wt: i === SA_PEND_N - 1 ? 9 : 6, str: i === SA_PEND_N - 1 ? 0.75 : 0.6, mag: 0.15, body: true, pass: i,
  shock: i === SA_PEND_N - 1, sfx: 'rvSwish', wind: -0.08, keys: [[0, i % 2 ? 'reach2' : 'reach', 0.02]] }));
// (2026-12-07, the user: "gravity well and pendulum amount of hits seem hard to judge and hard to pull off blocking for
// humans") one even beat per hit, far enough apart that no two guard windows touch (good is +-0.16 at most), timed here
// once the fighters standing are known, so a party of one, two or three gets the same steady beat. A closing ring on
// each fighter shows whose hit is next (saCue in sable-fx.js).
const SA_WELL_BEAT = 0.65, SA_WELL_GAP = 0.9, SA_BLAST_BEAT = 0.55;
function saT0(a) { const b = a.blows[0]; return b.L - b.def.at; }
function saWellPlan(F, a) {
  saRowPlan(F, a);
  const t0 = saT0(a), crush = a.blows.filter(b => b.def.saCrushIn), blast = a.blows.filter(b => b.def.saBlast);
  crush.forEach((b, j) => { b.L = t0 + 2.7 + j * SA_WELL_BEAT; });
  const c1 = crush.length ? crush[crush.length - 1].L : t0 + 2.7;
  blast.forEach((b, j) => { b.L = c1 + SA_WELL_GAP + j * SA_BLAST_BEAT; });
}
// Pendulum (2026-12-07, the user: "a back and forth motion like left goes through one player then goes off screen, right
// comes back and hits another player"): SA_PEND_N swings, each from off the screen on one side, through ONE fighter's
// chest, and off the other side; the next comes back the other way through the next fighter. The chain hangs from high
// above the screen (px, SA_PEND_PY), so the swing is a pendulum's: high at the ends, fastest as it goes through them.
// Each swing passes at its own fighter's depth, so it misses the rest. The swing is planned once, the hits timed from it.
const SA_PEND_D = 1.1, SA_PEND_PY = -320, SA_PEND_RISE = 150;
function saPendPath(F, a) {
  const row = foeRow(F, F.living('hero'), a); if (!row.length) return null;
  const xs = row.map(u => u.x), px = Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
  const W = Math.max(px - (Math.min(...xs) - 280), (a.actor.x + 220) - px);
  const S0 = saT0(a) + 1.8 - SA_PEND_D / 2;
  const sw = a.blows.map((b, i) => ({ u: row[i % row.length], from: i % 2 ? -1 : 1, t0: S0 + i * SA_PEND_D }));
  return { px, W, S0, sw, end: S0 + sw.length * SA_PEND_D, py: SA_PEND_PY };
}
// where the tip is at time t: x eases in from the end to the fighter (half a swing) and out to the other end; y is their
// chest, risen toward the ends, its depth moving to the next fighter's while it is off the screen
function saPendTip(P, t) {
  const n = P.sw.length, k = (t - P.S0) / SA_PEND_D, i = clamp(Math.floor(k), 0, n - 1), u = clamp(k - i, 0, 1), S = P.sw[i];
  const e0 = P.px + S.from * P.W, e1 = P.px - S.from * P.W, tx = S.u.x;
  const x = u < 0.5 ? lerp(e0, tx, (u / 0.5) ** 2) : lerp(tx, e1, 1 - (1 - (u - 0.5) / 0.5) ** 2);
  const ch = j => P.sw[j].u.y - 24;
  let d = ch(i);
  if (u < 0.25 && i > 0) d = lerp((ch(i - 1) + ch(i)) / 2, ch(i), smooth(u / 0.25));
  else if (u > 0.75 && i < n - 1) d = lerp(ch(i), (ch(i) + ch(i + 1)) / 2, smooth((u - 0.75) / 0.25));
  const r = v => ((v - P.px) / P.W) ** 2;
  return { x, y: d - SA_PEND_RISE * (r(x) - r(tx)) };
}
function saPendPlan(F, a) {
  const P = a.saPP = saPendPath(F, a); if (!P) return;
  a.blows.forEach((b, i) => { b.i = i; b.tgt = P.sw[i].u; b.L = P.sw[i].t0 + SA_PEND_D / 2; });
  a.target = a.blows[0].tgt;
}
Object.assign(MOVES, {
  saDial: {
    name: "Twelve O'Clock", who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true,
    lead: [[0.3, 'ready', 0.3], [0.62, 'crossUp', 0.2, 'out']],
    blows: [
      ...SA_DIAL_AT.map((at, i) => ({ at, input: 'guard', wt: 4, str: 0.4, mag: 0.1, body: true, saHour: 2 * i + 1, sfx: 'rvSwish', wind: -0.06, keys: [[0, i % 2 ? 'reach2' : 'reach', 0.02]] })),
      { at: 3.31, input: 'guard', wt: 13, str: 0.9, mag: 0.3, body: true, shock: true, saHour: 12, sfx: 'rvHeavy', wind: -0.1, keys: [[-0.32, 'crossUp', 0.12], [0, 'thr', 0.05, 'in']] },
    ],
    tail: SA_HOME, end: 0.8,
  },
  saOrbit: {
    name: 'Orbit', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, saAt: true,
    lead: [[0.3, 'ready', 0.3], [0.6, 'reach', 0.2, 'out']],
    blows: [
      SA_CUTN(1.5, -0.3, { wt: 6, str: 0.6, keys: [[-0.24, 'n1G', 0.1], [0, 'n1', 0.05, 'in'], [0.14, 'n1F', 0.1, 'out']] }),
      SA_CUTF(2.1, -0.3, { wt: 6, str: 0.6, keys: [[-0.24, 'f1G', 0.1], [0, 'f1', 0.05, 'in'], [0.14, 'f1F', 0.1, 'out']] }),
      SA_CUTN(2.6, -0.26, { wt: 7, str: 0.7, keys: [[-0.2, 'n1G', 0.08], [0, 'n1', 0.04, 'in'], [0.12, 'n1F', 0.08, 'out']] }),
      { at: 3.12, input: 'guard', wt: 11, str: 0.6, mag: 0.4, wind: -0.25, sfx: 'rvThrust', body: true, shock: true, saFling: true,
        keys: [[-0.26, 'palmG', 0.1], [0, 'palm', 0.04, 'in'], [0.2, 'palm', 0.15]] },
    ],
    tail: SA_HOME, end: 0.9,
  },
  saWell: {
    name: 'Gravity Well', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, spread: 'row',
    lead: [[0.3, 'cross', 0.3], [0.6, 'raise', 0.3], [1.0, 'raise', 0.3], [1.12, 'throwG', 0.12], [1.3, 'throw', 0.05, 'in'], [1.7, 'throwF', 0.3]],
    blows: SA_WELL, plan: saWellPlan,
    tail: SA_HOME, end: 0.9,
  },
  saDelay: {
    name: 'Delayed Hour', who: 'sable', reach: 44, delay: 0.9, saSkip: true,
    lead: SA_SKIPIN,
    blows: [
      SA_NEAR(1.05, -0.26, { wt: 4, str: 0.35, saTap: true }),
      { at: 2.2, input: 'guard', wt: 5, str: 0.2, mag: 0.35, body: true, saCount: 3, sfx: 'saTick', wind: -0.04,
        keys: [[-0.65, 'settle', 0.1], [-0.6, 'home', 0.02, 'in'], [-0.3, 'cross', 0.2], [0, 'reach', 0.08, 'in']] },
      { at: 2.75, input: 'guard', wt: 5, str: 0.2, mag: 0.35, body: true, saCount: 2, sfx: 'saTick', wind: -0.04, keys: [[0, 'reach2', 0.08]] },
      { at: 3.25, input: 'guard', wt: 5, str: 0.2, mag: 0.35, body: true, saCount: 1, sfx: 'saTick', wind: -0.04, keys: [[0, 'reach', 0.08]] },
      { at: 3.97, input: 'guard', wt: 13, str: 0.6, mag: 0.5, body: true, shock: true, saStrike: true, sfx: 'saBell', inflict: { id: 'gloom', n: 2 }, wind: -0.35,
        keys: [[-0.4, 'eclBack', 0.15], [-0.15, 'eclSheathe', 0.06, 'in'], [0, 'eclSheathe', 0.1]] },
    ],
    tail: SA_HOME, end: 0.8,
  },
  saPend: {
    name: 'Pendulum', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true,
    lead: [[0.3, 'ready', 0.3], [0.62, 'crossUp', 0.2, 'out']],
    blows: SA_PEND, plan: saPendPlan,
    tail: SA_HOME, end: 0.9,
  },
});
KITS.sable.moves.push('saDial', 'saOrbit', 'saWell', 'saDelay', 'saPend');
// in her mind: Twelve O'Clock and Orbit from the start, the other three from 60%
{
  const ai3 = KITS.sable.ai;
  KITS.sable.ai = function (F, u) {
    const id = ai3(F, u), k = u.hp / u.hpMax;
    if (u.mem.swallow || id === 'saHorizon' || id === 'saSeam' || id === 'saReturn' || F.rng() < 0.55) return id;
    const L = k > 0.6 ? ['saDial', 'saOrbit'] : ['saDial', 'saOrbit', 'saWell', 'saDelay', 'saPend'];
    let pick = L[Math.floor(F.rng() * L.length)];
    if (pick === u.mem.prev2) pick = L[(L.indexOf(pick) + 1) % L.length];
    u.mem.prev2 = pick;
    return (u.mem.prev = pick);
  };
}

// ---------------------------------------------------------------- World's Seam (her ultimate from 2026-12-07; the user
// picked it from four: "World's Seam"). Once a fight, at 15% health, in Event Horizon's place.
//   The light goes. She draws one blade level and cuts the world in half sideways: a white line across the whole
//   screen. The top half slides up and away, the bottom half drops away, and the party hangs in her void. Then the
//   void sword (the user, 2026-12-07: the closing jaws looked "so tacky ... can involve using a giant void sword", then
//   "more like simon's from clair 33": a huge slab of a blade, our own): she draws it up out of the seam and swings it at
//   ONE of them three times, a chop, a rising cut, and a drop out of the sky; each missed takes 75% of max HP. Then she
//   sews the seam: a white thread from her blade loops over and down through each of them,
//   one stitch each; on the last she pulls it tight and the two halves of the world slam shut.
//   8 swings at one + 1 stitch per fighter, the last stitch heaviest. Timed here once the fighters standing are known
//   (saSeamPlan); drawn in sable-fx.js (the world behind them in drawSlowBack; the sword and thread as Fx).
// (2026-12-07, the user: "make the sword swings hit just one person and so just blocking normally works, but missing a
// block or dodge is like 75% max hp so two hits and your done") three swings at ONE fighter: a chop down, a rising cut,
// and last the sword dropped point first out of the sky onto them. Each one not blocked or dodged takes 75% of their
// max HP (saMaxHp: fightDamage is wrapped below); blocks work as always (clean: nothing, good: half).
const SA_SEAM_STITCH = 0.6, SA_SEAM_MAXHP = 0.75;
// (then: "the sword should be like a 7-8 hit combo") eight swings at that one: chop, rising cut, backhand, under-sweep,
// thrust, chop, rising cut, and the drop out of the sky (saCleave: which, in sable-fx.js SA_SWINGS)
const SA_SEAM_AT = [4.9, 5.6, 6.3, 7.0, 7.8, 8.5, 9.2, 10.4];
const SA_SEAM = SA_SEAM_AT.map((at, i) => {
  const last = i === SA_SEAM_AT.length - 1, up = i % 2 ? 'pressDown' : 'pressUp', dn = i % 2 ? 'pressUp' : 'pressDown';
  return { at, input: 'guard', wt: last ? 16 : 10, str: 1, body: true, shock: last, saCleave: i, saMaxHp: SA_SEAM_MAXHP, sfx: 'rvHeavy', wind: -0.05,
    keys: last ? [[-0.6, 'raise', 0.25], [0, 'pressDown', 0.06, 'in']] : [[-0.3, up, 0.15], [0, dn, 0.06, 'in']] };
});
for (let i = 0; i < 5; i++) SA_SEAM.push({ at: 11.7 + i * SA_SEAM_STITCH, input: 'guard', wt: 7, str: 0.8, mag: 0.3, body: true, saEach: 2, saStitch: true, sfx: 'rvSwish', wind: -0.06,
  keys: [[0, i % 2 ? 'reach2' : 'reach', 0.06]] });
function saSeamPlan(F, a) {
  const hs = F.living('hero'), one = hs.includes(a.target) ? a.target : hs[Math.floor(F.rng() * hs.length)];
  saRowPlan(F, a);
  const t0 = saT0(a), st = a.blows.filter(b => b.def.saStitch);
  a.blows.forEach(b => { if (b.def.saCleave != null) { b.tgt = one; b.L = t0 + b.def.at; } });
  const last0 = a.blows.filter(b => b.def.saCleave != null).pop(), s0 = last0.L + 1.3;
  st.forEach((b, j) => { b.L = s0 + j * SA_SEAM_STITCH; });
  const last = st[st.length - 1];
  if (last) { last.def = Object.assign({}, last.def, { wt: 14, str: 1.2, mag: 0.5, shock: true, sfx: 'rvHeavy', keys: [[-0.25, 'raise', 0.12], [0, 'throwF', 0.05, 'in']] }); last.saLast = true; }
  a.target = one;
  a.saSeam = { build: t0 + 0.6, slow: t0 + 0.8, cut: t0 + 2.0, open: t0 + 2.7, opened: t0 + 3.6, s0, slam: last ? last.L + 0.14 : s0 };
}
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return d && d.saMaxHp ? Math.ceil(to.hpMax * d.saMaxHp) : fd0(from, to, d, m, mul, K); };
}
MOVES.saSeam = {
  name: "World's Seam", who: 'sable', ranged: true, reach: 0, delay: 1.2, stay: true, banner: true, saPath: true,
  // (the opening, 2026-12-07: "slowmo or other dramatic effects like even sable doing some sort of animation before"): an
  // iaido draw. She half turns, blade drawn back low, in slow motion; one cut too fast to see; she slides the blade home,
  // and on the click the world comes apart
  lead: [[0.3, 'cross', 0.3], [0.95, 'eclBack', 0.55], [1.86, 'f1G', 0.12], [2.0, 'f1', 0.02, 'in'], [2.25, 'f1F', 0.15, 'out'], [2.68, 'eclSheathe', 0.35], [2.74, 'eclSheathe', 0.04], [3.4, 'raise', 0.5]],
  blows: SA_SEAM, plan: saSeamPlan,
  tail: [[0.4, 'throwF', 0.2], [0.9, 'ready', 0.4], [1.3, 'home', 0.3]], end: 1.3,
};
KITS.sable.moves.push('saSeam');

// ---------------------------------------------------------------- The Other Side (plan 21, her world; 2026-12-07)
// The phase change, once, on her first turn at 60% or below. No cracks or rubble (the user found those tacky in the
// Seam's opening): her performance and the timing carry it. She goes still, blades hanging, head bowed. Then one hand
// comes up slowly and closes, and the colour drains out of the world from her outward. The stage lifts away like
// ash, band by band, and leaves her void: black, white specks, a faint floor. Only the party keeps its colour. As the
// floor goes, its weight presses on each of them once (guarded as usual; the party counters together). The void stays
// for the rest of the fight (drawn in sable-fx.js from u.mem.worldAt) and falls away when she does.
const SA_WORLD = [];
for (let i = 0; i < 5; i++) SA_WORLD.push({ at: 4.3 + i * 0.3, input: 'guard', wt: i ? 6 : 8, str: 0.5, mag: 0.2, body: true, saEach: true, saWorldHit: i, sfx: 'rvHeavy', wind: -0.06,
  keys: i ? [[0, 'pressDown', 0.05]] : [[-0.45, 'pressUp', 0.25], [0, 'pressDown', 0.06, 'in']] });
function saWorldPlan(F, a) {
  saRowPlan(F, a);
  const t0 = saT0(a);
  a.saWorld = { still: t0 + 0.9, raise: t0 + 1.9, drain: t0 + 2.8, lift: t0 + 3.6, done: t0 + 5.2 };
  a.actor.mem.worldAt = a.saWorld;
}
MOVES.saWorld = {
  name: 'The Other Side', who: 'sable', ranged: true, reach: 0, delay: 1.0, stay: true, banner: true,
  lead: [[0.3, 'ready', 0.3], [0.9, 'hang', 0.6, 'out'], [2.0, 'fist', 0.8], [2.8, 'fist', 0.04]],
  blows: SA_WORLD, plan: saWorldPlan,
  tail: SA_HOME, end: 0.8,
};
KITS.sable.moves.push('saWorld');
{
  const aiW = KITS.sable.ai;
  KITS.sable.ai = function (F, u) {
    if (u.hp / u.hpMax <= 0.6 && !u.mem.world) { u.mem.world = true; return (u.mem.prev = 'saWorld'); }
    return aiW(F, u);
  };
}
