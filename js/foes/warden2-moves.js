'use strict';
// THE BELL WARDENS, rebuilt (plan 23, 2026-12-07): their new fight's moves, rules, kits (data only: tools/check.js loads
// this in Node). How it looks is js/foes/warden2-fx.js; their bodies js/foes/warden.js. The old kits stay as
// KITS.bwtallOld and KITS.bwquickOld.
//
// The idea: two people who raised the healer, ringing the Abbey's bells. Two bells, one rhythm: everything they do is
// the pair working together, the great bell and the hand bells answering each other.
//
// THEIR RULE, IN TUNE (u.tune): when one of them rings (finishes any move), the other's bell starts to glow. If the
// glowing one acts next, its move is a duet: 25% stronger, and its last blow lays a harm (sleep, silence, weak,
// confused, vulnerable, in turn). Any hit that lands on the glowing one knocks it out of tune. So the party picks who
// to hit to break the rhythm. Kept from before: the healer's songs undo every harm they laid (songUndo), and they never
// lay a harm on her (spare), though their blows still hurt her.
// AT HALF HEALTH (whichever falls to half first): the other steps in front of them; each gets one new move.
//
//   bwToll    Great Toll     tall. Kept, heavier: the bell pumped up over his head and brought down on one of them.
//   bw2Pend   Pendulum       tall. He lets the bell out on its whole chain and swings it low through each of them in
//                            turn, back and forth. 1 each.
//   bw2Ring   Ring Out       quick. She runs a circle round one of them, ringing both bells: in front, behind, in front;
//                            the ring of sound closes on them. 3 hits.
//   bwPatter  Bell Patter    quick. Kept: two fast strikes, a spin, two more, both bells clapped together on them.
//   bw2Wrong  Wrong Note     quick. She rings one of the healer's own songs back at them, slightly off; it undoes every
//                            good effect the party has. 1 each (light).
//   bw2Shelt  Shelter        tall, after half. He swings the bell up over her like a roof; its clang rings out at one
//                            of them. The next blow on her hits the bell instead, and its ring hurts whoever struck.
//   bw2Last   Last Peal      quick, after half. Both bells rung as hard as she can: a heavy wave over each of them in
//                            turn. She's out of breath after (Stunned, a turn).
//   bwPeal    FULL PEAL      the pair, his second turn and every fourth after: rebuilt as a set piece (camera, slow
//                            motion on the slam, a beat for each of them) in warden2-fx.js.

const BW2_HARMS = ['sleep', 'silence', 'weak', 'confused', 'vuln'], BW2_DUET = 1.25;
const bw2Beat = (at, keys, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.45, body: true, bw2Each: true, sfx: 'bwClank', wind: -0.2, keys }, o);

Object.assign(MOVES, {
  bw2Pend: {
    name: 'Pendulum', who: 'bwtall', reach: 34, delay: 1.3, plan: bw2Row,
    lead: [[0.42, 'tWalk1', 0.42], [0.86, 'tWalk2', 0.44, 'lin'], [1.2, 'pdSet', 0.34, 'out'], [1.5, 'pdPump1', 0.28], [1.82, 'pdLet', 0.32], [2.12, 'pdPump2', 0.3]],
    blows: [0, 1, 2, 3].map(i => bw2Beat(2.5 + i * 0.8, [[-0.18, i % 2 ? 'pdFwd' : 'pdBack', 0.2], [0, i % 2 ? 'pdBack2' : 'pdFwd2', 0.12, 'in'], [0.22, i % 2 ? 'pdHangB' : 'pdHangF', 0.22, 'out']], { wt: 8, str: 0.62, sfx: 'bwToll', pend: i })),
    tail: [[0.6, 'pdReel', 0.5, 'out'], [1.2, 'tBackA', 0.6], [1.7, 'idle', 0.5, 'out']], end: 1.72,
  },
  bw2Ring: {
    name: 'Ring Out', who: 'bwquick', reach: 22, delay: 1.0,
    lead: [[0.2, 'qDash1', 0.2, 'in'], [0.42, 'qDash2', 0.22, 'lin'], [0.6, 'qSet', 0.18, 'out']],
    blows: [
      { at: 0.95, input: 'guard', wt: 4, str: 0.34, mag: 0.1, wind: -0.2, sfx: 'bwClank', body: true, roStep: 0,
        keys: [[-0.18, 'p1A', 0.14], [0, 'p1', 0.08, 'in'], [0.12, 'p1F', 0.12, 'out']] },
      { at: 1.6, input: 'guard', wt: 4, str: 0.34, mag: 0.1, wind: -0.2, sfx: 'bwClank', body: true, roStep: 1,
        keys: [[-0.3, 'roRun1', 0.14, 'lin'], [-0.16, 'roBA', 0.14, 'out'], [0, 'roB', 0.08, 'in'], [0.14, 'roBF', 0.14, 'out']] },
      { at: 2.3, input: 'guard', wt: 7, str: 0.45, mag: 0.25, wind: -0.3, sfx: 'bwClap', body: true, roStep: 2,
        keys: [[-0.34, 'roRun2', 0.14, 'lin'], [-0.2, 'p5A', 0.12, 'out'], [0, 'p5', 0.08, 'in'], [0.2, 'p5F', 0.2, 'out']] },
    ],
    tail: [[0.4, 'qBackA', 0.26], [0.74, 'qBackB', 0.34, 'lin'], [0.98, 'qidle', 0.24, 'out']], end: 1.0,
  },
  bw2Wrong: {
    name: 'Wrong Note', who: 'bwquick', ranged: true, stay: true, delay: 1.0, plan: bw2Row,
    lead: [[0.34, 'hsHold', 0.34], [0.9, 'wnHum', 0.56, 'out'], [1.3, 'wnLift', 0.4, 'out']],
    blows: [0, 1, 2, 3, 4].map(i => bw2Beat(1.9 + i * 0.8, [[-0.12, i % 2 ? 'srB2' : 'srB1', 0.1], [0, i % 2 ? 'sr2' : 'sr1', 0.08, 'out']], { wt: 2, str: 0.08, mag: 0.18, sfx: 'bwSour', wrong: i })),
    tail: [[0.5, 'srF', 0.5], [1.0, 'qidle', 0.5, 'out']], end: 1.02,
  },
  bw2Shelt: {
    name: 'Shelter', who: 'bwtall', ranged: true, stay: true, delay: 1.0,
    lead: [[0.3, 'shTurn', 0.3], [0.9, 'shLift', 0.6, 'out'], [1.3, 'shRoof', 0.4]],
    blows: [
      { at: 2.0, input: 'guard', wt: 5, str: 0.25, mag: 0.4, wind: -0.5, sfx: 'bwSharp', body: true, shelt: true,
        keys: [[-0.3, 'kBack', 0.2], [-0.12, 'kSnap', 0.12, 'in'], [0, 'kSnapF', 0.1, 'out']] },
    ],
    tail: [[0.4, 'hSettle', 0.4], [0.9, 'idle', 0.5, 'out']], end: 0.92,
  },
  bw2Last: {
    name: 'Last Peal', who: 'bwquick', ranged: true, stay: true, delay: 1.2, plan: bw2Row,
    lead: [[0.4, 'lpBreath', 0.4], [1.0, 'p5A', 0.6, 'out'], [1.36, 'p5B', 0.36], [1.74, 'lpSink', 0.36]],
    blows: [0, 1, 2, 3, 4].map(i => bw2Beat(2.1 + i * 0.8, [[-0.14, i % 2 ? 'p5B' : 'p5A', 0.2, 'out'], [0, i % 2 ? 'lpRing2' : 'lpRing1', 0.1, 'in'], [0.26, 'lpSag', 0.24, 'out']], { wt: 8, str: 0.25, mag: 0.55, sfx: 'bwPeal', last: i })),
    tail: [[0.46, 'lpPant2', 0.46, 'out'], [0.68, 'lpPant', 0.22], [0.92, 'lpPant2', 0.24], [1.14, 'lpPant', 0.22], [1.4, 'lpSpent', 0.26], [1.9, 'qidle', 0.5, 'out']], end: 1.9,
  },
});
// one blow for each of them standing, the nearest first; the rest dropped
function bw2Row(F, a) {
  const row = foeRow(F, F.living('hero'), a), each = a.blows.filter(b => b.def.bw2Each);
  a.blows = a.blows.filter(b => !b.def.bw2Each || each.indexOf(b) < row.length);
  let i = 0; for (const b of a.blows) if (b.def.bw2Each) b.tgt = row[i++];
  a.target = (a.blows.find(b => b.tgt) || {}).tgt || a.target;
  for (const b of a.blows) if (!b.tgt) b.tgt = a.target;
}
// (the Full Peal gets a beat for each of them too: its peal is one blow each, after her two strikes)
if (MOVES.bwPeal) {
  const P = MOVES.bwPeal, rings = P.blows.filter(b => b.ring), peal = P.blows.find(b => b.peal);
  P.blows = rings.concat([0, 1, 2, 3, 4].map(i => Object.assign({}, peal, { at: peal.at + i * 0.8, bw2Each: true, pealBeat: i, inflict: i ? null : peal.inflict, keys: i ? [[0, 'plSlamF', 0.1]] : peal.keys })));
  P.plan = bw2Row; P.spread = false; P.bw2 = true;
}

// ---------------------------------------------------------------- the rules
const bw2Kind = u => u && (u.kind === 'bwtall' || u.kind === 'bwquick') && KITS[u.kind] && KITS[u.kind].tuneRule;
const bw2Mate = (F, u) => F.units.find(q => q !== u && bw2Kind(q) && !q.down);
function bw2Half(F) { return F.units.some(q => bw2Kind(q) && q.hp <= q.hpMax * 0.5); }
{
  // in tune: 25% stronger; Shelter: nothing gets through to her
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (to && to.shelter && bw2Kind(to)) return 0;
    if (from && from.tune && bw2Kind(from)) mul = (mul == null ? 1 : mul) * BW2_DUET;
    return fd0(from, to, d, m, mul, K);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const n0 = F.events.length, tg = b && (b.tgt || a.target), sh = tg && tg.shelter;
    const r = fr0(F, a, b), ev = F.events.slice(n0).reverse().find(e => e.type === 'land' && e.act === a);
    const u = a.actor;
    // a hit on a warden: out of tune; on the sheltered one, the bell rings back at whoever struck
    if (u.side === 'hero' && bw2Kind(tg) && ev && !ev.evaded) {
      if (sh) { tg.shelter = false; const n = Math.max(1, Math.round(u.hpMax * 0.08)); fightHurt(F, u, n); fightEmit(F, 'bwShelter', { unit: tg, by: u, dmg: n }); }
      else if (tg.tune && ev.dmg > 0) { tg.tune = false; fightEmit(F, 'bwDetune', { unit: tg }); }
    }
    // a warden's move ends: a duet lays its harm; the other is in tune now
    if (bw2Kind(u) && a.blows[a.blows.length - 1] === b) {
      if (u.tune) {
        const L = F.living('hero'), h = (b.tgt && !b.tgt.down ? b.tgt : L[Math.floor(F.aimRng() * L.length)]);
        u.mem.harm = ((u.mem.harm == null ? -1 : u.mem.harm) + 1) % BW2_HARMS.length;
        if (h) fightAfflict(F, h, BW2_HARMS[u.mem.harm], { by: u, n: BW2_HARMS[u.mem.harm] === 'sleep' ? 2 : 3 });
        u.tune = false; fightEmit(F, 'bwDuet', { unit: u, target: h });
      }
      const mate = bw2Mate(F, u);
      if (mate) { mate.tune = true; fightEmit(F, 'bwTune', { unit: mate }); }
      if (a.id === 'bw2Shelt' && mate && mate.kind === 'bwquick') mate.shelter = true;
      if (a.id === 'bw2Wrong') for (const h of F.living('hero')) for (const id in h.fx || {}) if (FX[id] && !FX[id].bad) { delete h.fx[id]; fightEmit(F, 'fxEnd', { unit: h, id, how: 'wrong' }); }
      if (a.id === 'bw2Last') fightAfflict(F, u, 'stun', { n: 1 });
    }
    return r;
  };
}

// ---------------------------------------------------------------- their minds
function bw2TallAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  const mate = F.living('enemy').find(q => q.kind === 'bwquick' && !fxHelpless(q) && !q.broken);
  if (mate && (m.n === 2 || (m.n > 2 && (m.n - 2) % 4 === 0)) && m.prev !== 'bwPeal') return done('bwPeal');
  if (bw2Half(F) && mate && !mate.shelter && m.prev !== 'bw2Shelt' && m.n % 3 === 0) return done('bw2Shelt');
  return done(m.prev === 'bwToll' ? 'bw2Pend' : m.prev === 'bw2Pend' ? 'bwToll' : (F.rng() < 0.5 ? 'bwToll' : 'bw2Pend'));
}
function bw2QuickAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  if (bw2Half(F) && m.prev !== 'bw2Last' && (m.lastN == null || m.n - m.lastN >= 3)) { m.lastN = m.n; return done('bw2Last'); }
  const good = F.living('hero').some(h => Object.keys(h.fx || {}).some(id => FX[id] && !FX[id].bad));
  if (good && m.prev !== 'bw2Wrong') return done('bw2Wrong');
  return done(m.prev === 'bw2Ring' ? 'bwPatter' : 'bw2Ring');
}
KITS.bwtallOld = KITS.bwtall; KITS.bwquickOld = KITS.bwquick;
KITS.bwtall = Object.assign({}, KITS.bwtallOld, { tuneRule: true, hp: 3400, stats: Object.assign({}, KITS.bwtallOld.stats, { str: 62, mag: 48, def: 22 }), moves: ['bwToll', 'bw2Pend', 'bwPeal', 'bw2Shelt'], ai: bw2TallAi });
// (v0.64.3, area 1 balance: str 52 to 44, spd 30 to 22, still quicker than the tall one's 18. Her Ring Out and Patter
// did most of a 40% party's damage taken: they won 4 of 20 at act 3's level and it killed more 60% runs than either boss)
KITS.bwquick = Object.assign({}, KITS.bwquickOld, { tuneRule: true, hp: 2400, stats: Object.assign({}, KITS.bwquickOld.stats, { str: 44, mag: 54, eva: 25, spd: 22 }), moves: ['bw2Ring', 'bwPatter', 'bw2Wrong', 'bw2Last'], ai: bw2QuickAi });
// (in the game, their new look must have loaded too: if js/foes/warden2-fx.js didn't, the old fight is used)
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.bwtall && ART.bwtall.bw2)) { KITS.bwtall = KITS.bwtallOld; KITS.bwquick = KITS.bwquickOld; } });
// withParty copies foe stats when called, so rebuild the act fight now that the kits have changed
FIGHTS.wardenAct = withParty(FIGHTS.warden, [{ kind: 'archer' }, { kind: 'healer' }], [{ kind: 'mage' }, { kind: 'duelist' }]);
// a test fight at half health (for filming Shelter and Last Peal)
FIGHTS.wardenHalf = Object.assign({}, FIGHTS.wardenAct, { bw2Half: true });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.bw2Half) for (const u of F.units) if (u.kind === 'bwtall') u.hp = Math.round(u.hpMax * 0.45);
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks bw2Auto)
// a warden in tune is worth hitting first (it breaks the duet); the sheltered one is not worth hitting
function bw2Auto(F, u, id, m, t) {
  if (!t || !bw2Kind(t) || m.ally) return 0;
  if (t.shelter) return -400;
  return t.tune ? 220 : 0;
}
