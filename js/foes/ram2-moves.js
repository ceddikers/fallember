'use strict';
// THE THUNDER RAM: HEAD TO HEAD (plan 30, docs/plan/30-enemy-audit.md 5.2, "Thunder Ram: head to head"). Its rule, its
// moves, its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks is
// js/foes/ram2-fx.js.
//
//  - Challenge: now and then it stamps twice, swings its head round to one of the party, lowers its horns at them and
//    waits (a stance, between its turns). The one it faces carries the Head to Head icon, and so does the ram.
//  - Take it up: that fighter, on their turn, uses Attack on it. They run in and meet the horns: blade (or book, bow,
//    lantern) against horns, and a short press string in their OWN press style decides it:
//      hero: three presses, one for each shove;  mage: three keys first, then her spell goes off by itself;
//      duelist: a key string, like Coup;  archer: one draw, held and let go at the notch;  healer: a call of three,
//      answered.
//    Win (most presses in time): it is knocked aside, Stunned, and loses its turn. Lose: it throws them back and comes
//    straight after them, a Thunder Charge at point blank (its own turn keeps its place).
//  - Leave it: on its turn it charges the one it faced anyway, harder than its usual Thunder Charge. A swap puts the
//    newcomer in the line of it: it charges the place, not the person.

const RM_WIN = 0.6;             // the share of the presses in time that wins the lock (clean 1, good 0.75)
const RM_ODDS = 0.3;            // how often it challenges (never twice running, never its first move)
const RM_HARD = 1.35;           // how much harder its charge is when it is ignored

{
  const C = MOVES.trCharge;
  Object.assign(MOVES, {
    // the challenge: two stamps, its head swung round to the one it means, the horns lowered at them, a snort
    rmChallenge: {
      name: 'Head to Head', who: 'ram', ranged: true, delay: 0.9, rmChallenge: true, stance: 'rmHorns',
      lead: [[0.16, 'trPaw1', 0.18], [0.36, 'trPaw2', 0.14], [0.62, 'trPaw1b', 0.18], [0.8, 'trPaw2b', 0.14],
        [1.08, 'rmAim', 0.24, 'out'], [1.34, 'rmHornsIn', 0.14, 'in'], [1.6, 'rmHorns', 0.24]],
      blows: [], tail: [], end: 1.9,
    },
    // left alone: the charge it was waiting to make, harder (the same run as Thunder Charge)
    rmCharge: Object.assign({}, C, { name: 'Thunder Charge', fromStance: true, rmHard: true,
      blows: C.blows.map(b => Object.assign({}, b, { str: b.str * RM_HARD, wt: 14 })) }),
    // the lock lost: it throws them back and comes straight after them, point blank (a short run, no time to pace it)
    rmPoint: {
      name: 'Point Blank', who: 'ram', reach: 48, delay: 1.1, rmPoint: true, fromStance: true,
      lead: [[0.12, 'trLowerB', 0.12]],
      blows: [
        { at: 0.66, input: 'guard', wt: 10, str: 1.5, wind: -0.36, sfx: 'trBellow', body: true, shock: true,
          keys: [[-0.34, 'trBurst', 0.1, 'in'], [-0.16, 'trGal2', 0.14, 'lin'], [0, 'trRam', 0.05, 'lin'], [0.16, 'trThrough', 0.16, 'lin'], [0.38, 'trSkid', 0.22, 'out']] },
      ],
      tail: C.tail, end: C.end,
    },
  });
}

// ---------------------------------------------------------------- the party's side of the lock, one for each press style
// (each fighter runs in to the horns and holds them; the presses are the shoves; the last blow is the heave that throws
// the ram aside, and it only lands if the lock was won)
const RM_IN = [[0.08, 'ready', 0.07], [0.32, 'rmIn', 0.22, 'out'], [0.48, 'rmSet', 0.1, 'in']];
const RM_SHOVE = [[-0.08, 'rmShA', 0.08], [0, 'rmShB', 0.04, 'in']];
const RM_HEAVE = [[-0.22, 'rmCoil', 0.12], [0, 'rmHeave', 0.05, 'in'], [0.14, 'rmHeaveF', 0.08, 'out']];
const RM_TAIL = [[0.3, 'rmBack', 0.2], [0.6, 'rmHome', 0.25]];
const RM_LOCK = {
  hero: { lead: RM_IN, kind: 'press',
    blows: [0.85, 1.2, 1.55].map(at => ({ at, input: 'press', beat: true, wt: 0, wind: -0.08, sfx: 'rmShoveS', rmShove: true, keys: RM_SHOVE }))
      .concat([{ at: 2.05, input: 'auto', wt: 8, str: 1.2, wind: -0.22, sfx: 'windC', rmHeave: true, keys: RM_HEAVE }]) },
  mage: { lead: RM_IN, kind: 'cast', seq: 'QWE', qte: { groups: [[0, 1, 2]] },
    blows: [['q', 0.85], ['w', 1.25], ['e', 1.65]].map(([k, at]) => ({ at, input: k, beat: true, wt: 0, wind: -0.08, sfx: 'rune', rmShove: true, keys: RM_SHOVE }))
      .concat([{ at: 2.15, input: 'auto', wt: 8, mag: 1.3, wind: -0.22, rmHeave: true, keys: RM_HEAVE }]) },
  duelist: { lead: RM_IN, kind: 'press', string: true,
    blows: [{ at: 0.62, input: 'string', beat: true, wt: 0, rmShove: true, keys: [[0, 'rmSet', 0.05]] },
      { at: 1.12, input: 'auto', wt: 8, str: 1.2, wind: -0.22, sfx: 'windC', rmHeave: true, keys: RM_HEAVE }] },
  archer: { lead: RM_IN, kind: 'hold',
    blows: [{ at: 1.3, input: 'hold', beat: true, wt: 0, wind: -0.62, sfx: 'draw', notch: 0.55, rmShove: true,
      keys: [[-0.56, 'rmDraw', 0.14], [-0.05, 'rmFull', 0.45], [0, 'rmShB', 0.045, 'in']] },
    { at: 1.86, input: 'auto', wt: 8, str: 1.2, wind: -0.22, rmHeave: true, keys: RM_HEAVE }] },
  healer: { lead: RM_IN, kind: 'song',
    song: { start: 0.62, rest: 0.4, pats: [[0, 0.3, 0.6], [0, 0.3, 0.45]], notes: [[78, 81, 86], [86, 81, 78]],
      callKeys: call => call.flatMap(c => [[c.t - 0.08, 'rmShA', 0.06], [c.t, 'rmShB', 0.04, 'in']]) },
    blows: [1.6, 1.9, 2.2].map(at => ({ at, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, rmShove: true, keys: [[-0.04, 'rmShA', 0.04], [0, 'rmShB', 0.03, 'in']] }))
      .concat([{ at: 2.72, input: 'auto', wt: 8, mag: 1.3, wind: -0.22, rmHeave: true, keys: RM_HEAVE }]) },
};
for (const k in RM_LOCK) {
  const L = RM_LOCK[k];
  MOVES['rmLock_' + k] = Object.assign({ name: 'Lock Horns', who: k, reach: 20, delay: 1.1, noCut: true, rmLock: true,
    hint: 'Meet its horns head on. Press in time to throw it aside.', note: 'Win: it is Stunned and loses its turn. Lose: it charges you point blank.',
    tail: RM_TAIL, end: 0.64 }, L);
}

// ---------------------------------------------------------------- the rule
const rmOn = u => !!(u && u.kind === 'ram' && !u.down);
const rmStanced = u => rmOn(u) && u.stance === 'rmHorns';
// the one it faces now: the one it lowered its horns at, or whoever has taken their place
const rmFoe = (F, u) => rmStanced(u) ? F.units.find(h => h.side === 'hero' && !h.down && h.id === u.mem.rmFoe) || null : null;
// the lock: how it went (the share of presses in time)
function rmScore(a) {
  if (a.str) return a.str.i / a.str.keys.length;
  const P = a.blows.filter(b => b.input !== 'auto');
  return P.length ? P.reduce((n, b) => n + (b.grade === 'clean' ? 1 : b.grade === 'good' ? 0.75 : 0), 0) / P.length : 0;
}
{
  const ai0 = KITS.ram.ai;
  KITS.ram.ai = function (F, u) {
    const m = u.mem;
    if (m.rmPointBy) return 'rmPoint';
    if (u.stance === 'rmHorns') return 'rmCharge';
    // (never on its first move, never twice running, only with someone to face)
    if ((m.n || 0) >= 1 && !m.rmLast && F.living('hero').length && F.rng() < RM_ODDS) { m.rmLast = true; return 'rmChallenge'; }
    m.rmLast = false;
    return ai0(F, u);
  };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (!F.script) {
      // the party: the one it faces, attacking it, takes the challenge
      if (actor.side === 'hero' && rmStanced(target) && target.mem.rmFoe === actor.id && moveId === kitBasic(actor) && MOVES['rmLock_' + actor.kind]) moveId = 'rmLock_' + actor.kind;
      if (actor.kind === 'ram') {
        const m = actor.mem;
        if (moveId === 'rmPoint') { const by = m.rmPointBy; m.rmPointBy = null; if (by && F.units.includes(by) && !by.down) target = by; else moveId = 'trButt'; }
        else if (moveId === 'rmCharge') { const f = rmFoe(F, actor); if (f) target = f; }
        else if (actor.stance === 'rmHorns') actor.stance = null;          // (a learned move took its turn instead: the challenge is off)
        if (moveId === 'rmChallenge') { m.rmFoe = target.id; m.rmT = F.t; }
        else if (moveId !== 'rmCharge') m.rmFoe = null;
      }
    }
    return fs0(F, actor, moveId, target);
  };
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    // the heave: it lands only when the lock was won; lost, it is no blow at all
    if (a.move.rmLock && b.def.rmHeave && a.rmWin == null) {
      a.rmScore = rmScore(a); a.rmWin = a.rmScore >= RM_WIN - 1e-9;
      if (!a.rmWin) b.def = Object.assign({}, b.def, { beat: true, str: 0, mag: 0, wt: 0 });
    }
    const r = fr0(F, a, b);
    if (a.move.rmLock && b.def.rmHeave) {
      const ram = a.target;
      if (rmOn(ram)) {
        ram.stance = null; ram.mem.rmFoe = null;
        if (a.rmWin) fightAfflict(F, ram, 'stun', { n: 1, by: a.actor });
        else ram.mem.rmPointBy = a.actor;
      }
      fightEmit(F, 'rmLockEnd', { act: a, win: a.rmWin, unit: ram, by: a.actor });
    }
    return r;
  };
}
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    fe0(F);
    if (!a || F.over) return;
    // lost: it comes straight after them, before anyone else's turn; its own turn keeps its place
    if (a.move.rmLock) { const ram = a.target, m = ram && ram.mem; if (m && m.rmPointBy && rmOn(ram) && !fxHelpless(ram)) { if (m.rmNext == null) m.rmNext = ram.next; ram.next = F.now; } else if (m) m.rmPointBy = null; }
    // its horns are lowered: the one it faces always has a turn before it charges
    if (a.move.rmChallenge) { const f = rmFoe(F, a.actor); if (f && f.next < 1e8 && f.next >= a.actor.next) a.actor.next = f.next + 0.01; }
    if (a.move.rmPoint && a.actor.mem.rmNext != null) { a.actor.next = Math.max(a.actor.mem.rmNext, F.now + 0.01); a.actor.mem.rmNext = null; }
  };
}
KITS.ram.headToHead = true;
KITS.ram.moves.push('rmChallenge', 'rmCharge', 'rmPoint');
// test fights: it opens with its challenge at the hero (film with &first=ram); with the duelist at the front for his string,
// and the party of four with a bench (the auto-battle's choices)
FIGHTS.rmHorns = { name: 'Head to Head', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'ram', x: 452, y: FIGHT_Y }], rmOpen: 'hero' };
for (const k of ['mage', 'duelist', 'archer', 'healer'])
  FIGHTS['rmHorns_' + k] = { name: 'Head to Head (' + k + ')', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: k, x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'ram', x: 452, y: FIGHT_Y }], rmOpen: k };
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.rmOpen) for (const u of F.units) if (u.kind === 'ram') {
      // its first move is the challenge, at the one named
      const who = F.units.find(h => h.kind === def.rmOpen);
      u.mem.rmOpen = who ? who.id : null;
      u.mem.rmOpenAi = true;
    }
    return F;
  };
  const ai1 = KITS.ram.ai;
  KITS.ram.ai = function (F, u) {
    if (u.mem.rmOpenAi) { u.mem.rmOpenAi = false; u.mem.rmLast = true; return 'rmChallenge'; }
    return ai1(F, u);
  };
  const fs1 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.kind === 'ram' && moveId === 'rmChallenge' && actor.mem.rmOpen != null) { const w = F.units.find(h => h.id === actor.mem.rmOpen); actor.mem.rmOpen = null; if (w) target = w; }
    return fs1(F, actor, moveId, target);
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks rmAuto)
// Take the challenge only with a strong presser: won, its next turn is gone; lost, a point-blank charge on top of its
// turn. Left, the hard charge comes anyway. p: how likely the lock is won, from how well this fight's presses have gone.
function rmAuto(F, u, id, m, t) {
  if (!rmStanced(t) || t.mem.rmFoe !== u.id || id !== kitBasic(u) || !MOVES['rmLock_' + u.kind]) return 0;
  const S = F.stats, n = (S.clean || 0) + (S.good || 0) + (S.miss || 0), rate = n >= 3 ? ((S.clean || 0) + 0.75 * (S.good || 0)) / n : 0.6;
  const p = clamp((rate - 0.5) / 0.35, 0, 1), D = fightDamage(t, u, { str: 1 }, {}, 1, F.K);
  const hard = MOVES.rmCharge.blows[0].str, point = MOVES.rmPoint.blows[0].str + 1;
  return (hard - (1 - p) * point) * D;
}

// ---------------------------------------------------------------- its status icons (main.js unitStatuses asks rmStatuses)
function rmStatuses(F, u, add) {
  if (u.side === 'enemy') { if (rmStanced(u)) add('headToHead'); return; }
  if (F.units.some(r => rmStanced(r) && r.mem.rmFoe === u.id)) add('facedDown');
}
if (typeof GLOSSARY !== 'undefined') {
  const es = [
    { id: 'headToHead', name: 'Head to Head', icon: 'headToHead', short: 'Its horns are lowered at one of you. That one can Attack it to lock horns. Left alone, it charges them, harder.',
      full: 'A Thunder Ram lowers its horns at one of the party and waits. If that fighter uses Attack on it, they lock horns: press in time to throw it aside (it is Stunned and loses its turn). Lose, and it charges them point blank. Leave it, and on its turn it charges them anyway, harder. Swapping them out puts the newcomer in its way.' },
    { id: 'facedDown', name: 'Faced Down', icon: 'headToHead', short: 'A Thunder Ram has its horns lowered at you. Attack it to lock horns, or it charges you, harder.',
      full: 'A Thunder Ram has its horns lowered at this fighter. Their Attack on it locks horns, and a short press string in their own style decides it.' },
  ];
  for (const e of es) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}
function rmIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.headToHead) return;
  STATUS_ART.headToHead = { pal: { a: '#f0e8ff', b: '#a080ff', c: '#5a3aa8', d: '#2a1a50' }, rows: ['.aa.aa.', 'abb.bba', 'b.c.c.b', '..cdc..', '.c...c.', '.b...b.', '.......'] };
}
rmIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', rmIcons);
