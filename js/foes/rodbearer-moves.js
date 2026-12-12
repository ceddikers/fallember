'use strict';
// THE ROD BEARER (area 2 act 2, plan 25 section 1; stand-in name), look C "the Catcher" (the user's pick, 2026-12-10,
// docs/look/foes/storm-looks.png): its moves, kit, rods and test fights (data and engine only: tools/check.js loads
// this file in Node). Drawn in js/foes/rodbearer.js.
//
// They don't cast lightning. They catch it and put it where they want.
//
// ITS RULE, PLANTED RODS. It throws a copper rod from the crown on its back into the ground beside one of the party
// (two at most). While a rod stands, Call Down forks along the ground from it to whoever stands beside it. A rod is a
// target of its own (kind rbrod): it falls to any two blows, or to one arrow. When the Bearer falls, its rods fall.
//
//   rbCall    Call Down      The rod up high, the other hand pointing at them. The bolt comes down the rod, through the
//                            body (the whole figure lights white for a frame) and out of the finger: 1.60. With rods
//                            standing, a fork crawls along the ground from each to the one beside it: 2.05, 2.45.
//   rbPlant   Plant          A rod drawn from the crown, spun once and thrown like a javelin; it sticks upright beside
//                            one of them, quivering, and a thread of light joins it to the cloud. No blow.
//   rbWhip    Wire Whip      Copper wire unspooled off the belt and cracked like a whip: it wraps their arm (1.20). A
//                            bead of white light runs down the wire from its hand to theirs, exactly half a second
//                            (the tell), and the current goes in (1.70).
//   rbFault   Ground Fault   Down on one knee, the rod stabbed into the ground in both hands, head bowed. Cracks of
//                            light crawl through the ground to each of them in turn and burst up under them: 1.80,
//                            2.50, 3.20 (slow: the cracks crawl).
//   rbCharge  Overload       (under half health) The rod held up in both hands; three strikes come down into it, each
//                            bigger (1.00, 1.60, 2.20), the body shaking; the rod glows red, orange, white. No blow: it
//                            ends holding the white-hot rod (stance rbHot) and swings it on its next turn.
//   rbSwing   Overload       The white-hot rod swung two-handed, spinning right round, like a bat: 1.00. Stuns.
//   While it holds the white-hot rod, staggering it until it breaks, or a water spell landing on it, sets the rod off
//   in its hands (plan 25: "it takes 400 and is Stunned"), and there is no swing. (Plan 25 had the three strikes and the
//   swing in one move; the party could never act between them, so the swing waits a turn.)

const RB_RODS = 2;              // rods each Bearer carries to plant (its crown holds five; it throws two)
const RB_BLOWUP = 400;          // what the rod going off in its hands does to it
const RB_FORK = [2.05, 2.45];   // when Call Down's forks land, one for each rod standing

Object.assign(MOVES, {
  rbCall: {
    name: 'Call Down', who: 'rodbearer', ranged: true, delay: 1.2, rbCall: true, plan: (F, a) => rbCallPlan(F, a),
    lead: [[0.3, 'cdLift', 0.3], [0.75, 'cdHigh', 0.4, 'out'], [1.3, 'cdAim', 0.4, 'out']],
    blows: [
      { at: 1.6, input: 'guard', wt: 6, mag: 1.0, rbBolt: true, el: 'storm',
        keys: [[-0.06, 'cdAim', 0.04], [0, 'cdZap', 0.03, 'in'], [0.12, 'cdZapF', 0.12, 'out']] },
      { at: RB_FORK[0], input: 'guard', wt: 3, mag: 0.5, rbFork: 0, el: 'storm', keys: [[0, 'cdZapF', 0.1]] },
      { at: RB_FORK[1], input: 'guard', wt: 3, mag: 0.5, rbFork: 1, el: 'storm', keys: [[0, 'cdZapF', 0.1]] },
    ],
    tail: [[0.4, 'cdDown', 0.35], [0.9, 'idle', 0.45, 'out']], end: 1.2,
  },
  rbPlant: {
    name: 'Plant', who: 'rodbearer', ranged: true, delay: 1.0, rbPlant: true,
    lead: [[0.3, 'plReach', 0.3], [0.5, 'plDraw', 0.2, 'out'], [0.72, 'plSpin1', 0.11, 'lin'], [0.83, 'plSpin2', 0.11, 'lin'], [0.94, 'plSpin3', 0.11, 'lin'],
      [1.16, 'plCock', 0.22, 'out'], [1.3, 'plThrow', 0.08, 'in'], [1.46, 'plFollow', 0.16, 'out'], [2.0, 'idle', 0.5, 'out']],
    blows: [], tail: [], end: 2.1,
  },
  rbWhip: {
    name: 'Wire Whip', who: 'rodbearer', reach: 92, delay: 1.2, rbWhip: true,
    lead: [[0.35, 'walk1', 0.35], [0.6, 'wwUnspool', 0.25, 'out'], [0.92, 'wwCock', 0.3, 'out']],
    blows: [
      { at: 1.2, input: 'guard', wt: 4, str: 0.5, wind: -0.2, rbLash: true,
        keys: [[-0.08, 'wwCrack', 0.08, 'in'], [0, 'wwSnap', 0.04, 'in'], [0.18, 'wwTaut', 0.18, 'out']] },
      { at: 1.7, input: 'guard', wt: 5, mag: 0.6, el: 'storm', rbCurrent: true,
        keys: [[-0.12, 'wwBrace', 0.14, 'out'], [0, 'wwJolt', 0.03, 'in'], [0.14, 'wwYank', 0.14, 'out']] },
    ],
    tail: [[0.45, 'wwReel', 0.4], [0.95, 'back1', 0.5], [1.4, 'idle', 0.45, 'out']], end: 1.45,
  },
  rbFault: {
    name: 'Ground Fault', who: 'rodbearer', ranged: true, delay: 1.2, spread: 'row', plan: (F, a) => rbRowPlan(F, a),
    lead: [[0.4, 'gfLift', 0.4, 'out'], [0.85, 'gfHigh', 0.35, 'out'], [1.05, 'gfStab', 0.12, 'in'], [1.3, 'gfBow', 0.25, 'out']],
    blows: [1.8, 2.5, 3.2].map((at, i) => ({ at, input: 'guard', wt: 3, mag: 0.5, el: 'storm', rbCrack: i,
      keys: [[0, 'gfBowB', 0.05, 'in'], [0.2, 'gfBow', 0.14, 'out']] })),
    tail: [[0.4, 'gfPull', 0.3, 'out'], [0.8, 'gfRise', 0.35], [1.3, 'idle', 0.45, 'out']], end: 1.35,
  },
  rbCharge: {
    name: 'Overload', who: 'rodbearer', ranged: true, delay: 1.2, rbCharge: true, stance: 'rbHot',
    lead: [[0.45, 'ovUp', 0.45, 'out'], [0.92, 'ovUp', 0.1], [1.0, 'ovJolt1', 0.04, 'in'], [1.3, 'ovShake1', 0.26, 'out'],
      [1.6, 'ovJolt2', 0.04, 'in'], [1.9, 'ovShake2', 0.26, 'out'], [2.2, 'ovJolt3', 0.04, 'in'], [2.55, 'ovShake3', 0.3, 'out'], [3.0, 'rbHot', 0.4]],
    blows: [], tail: [], end: 3.2,
  },
  rbSwing: {
    name: 'Overload', who: 'rodbearer', reach: 52, delay: 1.0, fromStance: true, rbSwing: true,
    lead: [[0.3, 'swRun', 0.3], [0.62, 'swWind', 0.28, 'out']],
    blows: [
      { at: 1.0, input: 'guard', wt: 12, str: 1.0, mag: 0.8, wind: -0.36, body: true, big: true, el: 'storm', rbBat: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.12, 'swTurn', 0.12, 'lin'], [0, 'swHit', 0.05, 'in'], [0.16, 'swThrough', 0.16, 'lin'], [0.4, 'swRound', 0.24, 'out']] },
    ],
    tail: [[0.55, 'swCool', 0.4], [1.0, 'back1', 0.5], [1.5, 'idle', 0.5, 'out']], end: 1.55,
  },
});

// ---------------------------------------------------------------- the rods
const rbRods = (F, B) => F.units.filter(u => u.kind === 'rbrod' && u.rbOwner === B.id);
const rbStanding = (F, B) => rbRods(F, B).filter(r => !r.down);
// whoever of the party stands beside a rod: the nearest on the stage
const rbBeside = (F, r) => F.living('hero').slice().sort((p, q) => Math.abs(p.x - r.x) + Math.abs(p.y - r.y) - Math.abs(q.x - r.x) - Math.abs(q.y - r.y) || p.id - q.id)[0] || null;
function rbDormant(r) { Object.assign(r, { down: true, hp: 0, rbDormant: true, fx: {}, stag: 0, broken: false, next: 1e9, static: 0 }); }
// a rod thrown in beside h, a little toward the enemies, where nobody else's rod stands
function rbPlantAt(F, B, h) {
  const r = rbRods(F, B).find(q => q.rbDormant);
  if (!r || !h) return null;
  Object.assign(r, { down: false, rbDormant: false, hp: r.hpMax, x: h.x + 17, y: h.y + 2, fx: {}, stag: 0, broken: false, next: 1e9, rbBy: h.id, rbT: F.t });
  B.rbThrown = (B.rbThrown || 0) + 1;
  fightEmit(F, 'rbPlanted', { unit: r, by: B, beside: h });
  return r;
}
// Call Down: the main bolt at the one aimed at, then one fork for each rod standing, at whoever is beside it (not the
// one the bolt just struck: there the fork goes into the ground)
function rbCallPlan(F, a) {
  const B = a.actor, rods = rbStanding(F, B);
  a.blows[0].tgt = a.target;
  a.blows = a.blows.filter(b => b.def.rbFork == null || b.def.rbFork < rods.length);
  for (const b of a.blows) if (b.def.rbFork != null) { const r = rods[b.def.rbFork], h = rbBeside(F, r); b.rod = r; b.tgt = h && h !== a.target ? h : null; }
  a.blows = a.blows.filter(b => b.def.rbFork == null || b.tgt);
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}
// Ground Fault: one crack for each of them standing, nearest first
function rbRowPlan(F, a) {
  const n = F.living('hero').length;
  a.blows = a.blows.slice(0, Math.max(1, n));
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- its mind
// Plant on its first turn. The white-hot rod is always swung next. Overload only under half health, never twice
// running. Another rod now and then while it has one to throw. Otherwise Call Down (likelier with rods standing),
// Wire Whip or Ground Fault, never the same twice running.
function rbAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (u.stance === 'rbHot') return done('rbSwing');
  const free = rbRods(F, u).some(r => r.rbDormant), up = rbStanding(F, u).length;
  if (!m.planted && free) { m.planted = true; return done('rbPlant'); }
  if (u.hp < u.hpMax / 2 && m.prev !== 'rbSwing' && m.prev !== 'rbCharge' && F.rng() < 0.5) return done('rbCharge');
  if (free && up < RB_RODS && m.prev !== 'rbPlant' && F.rng() < 0.3) return done('rbPlant');
  const ids = ['rbCall', 'rbWhip', 'rbFault'].filter(id => id !== m.prev), w = ids.map(id => id === 'rbCall' ? 1 + up : 1);
  let k = F.rng() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < ids.length; i++) { k -= w[i]; if (k <= 0) return done(ids[i]); }
  return done(ids[0]);
}
KITS.rodbearer = { name: 'Rod Bearer', art: 'rodbearer', storm: true, hp: 1400, stats: { str: 34, mag: 95, def: 12, res: 22, spd: 30 }, stagger: 26,
  weak: ['earth'], resist: ['storm'], moves: ['rbCall', 'rbPlant', 'rbWhip', 'rbFault', 'rbCharge', 'rbSwing'], ai: rbAi };
// a planted rod: two hits (one arrow) fell it, whatever they would do; it never acts, and nothing takes hold on it
KITS.rbrod = { name: 'Rod', art: 'rbrod', hp: 2, stats: { str: 0, mag: 0, def: 0, res: 0, spd: 10 }, stagger: 0, passive: true, noScale: true,
  immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom'], moves: [], ai: () => null };

FIGHTS.rodbearer = { name: 'A Rod Bearer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rodbearer', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.rodbearerAct = withParty(FIGHTS.rodbearer, [{ kind: 'mage' }, { kind: 'archer' }], []);
// (for filming: Static on, three of the party)
if (FIGHTS.rodbearerAct) FIGHTS.rodbearerStorm = Object.assign({}, FIGHTS.rodbearerAct, { name: 'A Rod Bearer on the ridge', rule: 'static' });

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  // every Bearer brings its rods, dormant (down, out of the turn order) until it throws them
  const mf0 = makeFight;
  makeFight = function (def, o) {
    let d = def;
    const n = (def.enemies || []).filter(e => e.kind === 'rodbearer').length;
    if (n && !(def.enemies || []).some(e => e.kind === 'rbrod')) {
      const en = [];
      for (const e of def.enemies) { en.push(e); if (e.kind === 'rodbearer') for (let i = 0; i < RB_RODS; i++) en.push({ kind: 'rbrod', x: e.x - 20, y: e.y }); }
      d = Object.assign({}, def, { enemies: en });
    }
    const F = mf0(d, o);
    let owner = null;
    for (const u of F.units) {
      if (u.kind === 'rodbearer') owner = u;
      else if (u.kind === 'rbrod') { u.rbOwner = owner ? owner.id : -1; u.hpMax = KITS.rbrod.hp; rbDormant(u); }
    }
    return F;
  };
  // Plant: the rod goes in as the throw lands (the move's own moment, not a blow)
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.move.rbPlant) {
      const taken = new Set(rbStanding(F, actor).map(q => q.rbBy)), L = F.living('hero');
      const h = (target && target.side === 'hero' && !taken.has(target.id) ? target : null) || L.find(q => !taken.has(q.id)) || target;
      a.rbPlant = { at: a.t0 + 1.62, h };
      a.target = h;
    }
    if (a && a.actor === actor && a.move.rbSwing) actor.rbHot = false;
    return r;
  };
  // the turn's own clock: the planted rod goes in when the thrown one lands
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const r = fu0(F), a = F.act;
    if (a && a.rbPlant && !a.rbPlant.done && F.t >= a.rbPlant.at) { a.rbPlant.done = true; if (!a.actor.down) rbPlantAt(F, a.actor, a.rbPlant.h && !a.rbPlant.h.down ? a.rbPlant.h : F.living('hero')[0]); }
    return r;
  };
  // a rod takes hits, not damage: one each (an arrow, all of them); when the Bearer falls its rods fall with it
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (u.kind === 'rbrod' && dmg > 0 && !u.down) dmg = F.rbArrow ? u.hp : 1;
    const was = u.down;
    fh0(F, u, dmg);
    if (!was && u.down) {
      if (u.kind === 'rbrod') { u.rbDormant = true; fightEmit(F, 'rbFelled', { unit: u }); }
      if (u.kind === 'rodbearer') for (const q of rbStanding(F, u)) { fh0(F, q, q.hp); q.rbDormant = true; fightEmit(F, 'rbFelled', { unit: q, owner: true }); }
    }
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target;
    F.rbArrow = a.actor.side === 'hero' && a.actor.kind === 'archer' && t && t.kind === 'rbrod';
    const wasBroken = t && t.broken, wasHot = t && t.kind === 'rodbearer' && t.stance === 'rbHot';
    const r = fr0(F, a, b);
    F.rbArrow = false;
    // the white-hot rod set off in its hands: broken while it holds it, or a water spell landing on it in time
    if (wasHot && !t.down && a.actor.side === 'hero') {
      const el = (b.def && b.def.el) || a.move.el, water = el === 'water' && (b.grade === 'clean' || b.grade === 'good');
      if ((t.broken && !wasBroken) || water) {
        t.stance = null;
        fightEmit(F, 'rbBlowup', { unit: t, by: a.actor, why: water ? 'water' : 'break' });
        fightHurt(F, t, RB_BLOWUP);
        if (!t.down && !t.broken) fightAfflict(F, t, 'stun', { n: 1, by: a.actor });
      }
    }
    return r;
  };
}
// ---------------------------------------------------------------- statuses (main.js unitStatuses asks rbStatuses)
// on a rod: Rod; on the fighter beside a standing rod: Beside a Rod; on the Bearer holding the white-hot rod: Overloaded
function rbStatuses(F, u, add) {
  if (u.down) return;
  if (u.kind === 'rbrod') add('rbRod');
  if (u.kind === 'rodbearer' && u.stance === 'rbHot') add('rbHot');
  if (u.side === 'hero' && F.units.some(r => r.kind === 'rbrod' && !r.down && rbBeside(F, r) === u)) add('rbNear');
}
// the party's auto-battle (js/auto.js asks rbAuto): felling a rod is worth about a fork it would throw; the white-hot
// rod is worth setting off (a break or water on it)
function rbAuto(F, u, id, m, t) {
  let v = 0;
  if (t && t.kind === 'rbrod' && !t.down && !m.ally) v += 260 + (u.kind === 'archer' ? 200 : 0);
  if (t && t.kind === 'rodbearer' && t.stance === 'rbHot' && !m.ally) {
    if (m.el === 'water' || (m.blows || []).some(b => b.el === 'water')) v += 700;
    v += 220 * clamp(t.stag / Math.max(1, t.stagMax), 0, 1);
  }
  return v;
}
// a rod drops nothing and gives no embers of its own
if (typeof dropsFor === 'function') {
  const df0 = dropsFor;
  dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'rbrod'), ...rest); };
}
