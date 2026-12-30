'use strict';
// THE STRIDER (area 2 act 1, plan 46 section 5.1): its moves, kit, its rule, its mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/strider.js, effects in strider-fx.js.
// Every name of its own starts with strd (its poses: lk, nk, ar, bo, bl, gr).
//
// The last of the ash people's old herds. It isn't angry. It's frightened.
//
// ITS RULE: IT SPOOKS. Fire, a crit, or a skill that costs STRD_LOUD Focus or more frightens it one step (u.skFr, one step an attack,
// and only an attack that hits it). Plain blows don't. Left quiet for a turn of its own, it calms down a step. At the third step it
// bolts (strdBolt), at once: through everybody, its own side first and the party after, and then it comes back round, calm.
//  - ITS OPENING: the turn after it has bolted it's blown: it only stands there, and takes STRD_BLOWN times the damage.
//  - LEFT ALONE: if nobody has hit it since its last turn, it doesn't attack. It eats.
//  - LET GO: if it's beaten without ever having bolted, it doesn't fall. It walks off into the ash.
//
//   strdKick   Long Kick   Walks up, turns its back, looks over its shoulder at somebody, and kicks with both back legs (2.3, 2.85).
//   strdNeck   Neck        Swings its whole neck round in a big slow circle, like a man with a hammer. The bell rings at the top (2.75).
//   strdRoll   Ash Roll    Lies down and rolls on its back, and every roll sends a wave of ash at somebody (1.95, 2.5, 3.05).
//   strdBolt   Bolt        The rule. Rears, and goes through all of them in great bounds (1.95, 2.45, 2.95).
//   strdGraze  Graze       Nobody's bothering it. It eats.
//   strdPant   Out of Breath   After a bolt.
//
// WITH AN ASHWALKER: their people kept these. While it's calm, a Herder can whistle it over, swing up, and ride it (awRide, Come By):
// hanging off its side, the glaive going round like a mallet, past everybody in turn (2.75, 3.25, 3.75). Frighten it even once, and
// it won't come when he whistles. So with the two of them there, one loud attack is worth a turn of his.

const STRD_LOUD = 3, STRD_STEPS = 3, STRD_BLOWN = 1.4, STRD_TRAMPLE = 0.22;
Object.assign(MOVES, {
  strdKick: {
    name: 'Long Kick', who: 'strider', reach: 58, delay: 1.1,
    lead: [[0.24, 'lkLook', 0.24], [1.2, 'lkWalk', 0.96, 'lin'], [1.38, 'lkStop', 0.18, 'out'], [1.82, 'lkTurn', 0.44], [2.0, 'lkTurn', 0]],
    blows: [
      { at: 2.3, input: 'guard', wt: 6, str: 0.6, body: true, keys: [[-0.12, 'lkCoil', 0.18], [0, 'lkHit', 0.12, 'in'], [0.1, 'lkHitF', 0.1, 'out']] },
      { at: 2.85, input: 'guard', wt: 11, str: 0.95, body: true, big: true, keys: [[-0.26, 'lkTuck', 0.19], [-0.13, 'lkCoil2', 0.13], [0, 'lkHit2', 0.13, 'in'], [0.14, 'lkHit2F', 0.14, 'out']] }],
    tail: [[0.4, 'lkDown', 0.26, 'in'], [0.62, 'lkGo', 0.2], [1.5, 'lkHome', 0.88, 'lin'], [1.92, 'idle', 0.4]], end: 1.95,
  },
  strdNeck: {
    name: 'Neck', who: 'strider', reach: 74, delay: 1.2,
    lead: [[0.24, 'lkLook', 0.24], [1.2, 'nkWalk', 0.96, 'lin'], [1.46, 'nkSet', 0.26]],
    blows: [{ at: 2.75, input: 'guard', wt: 13, str: 1.55, body: true, big: true, keys: [[-1.03, 'nkLow', 0.26], [-0.79, 'nkUnder', 0.24], [-0.53, 'nkBack', 0.26], [-0.26, 'nkTop', 0.27], [-0.17, 'nkTop', 0], [0, 'nkHit', 0.17, 'in'], [0.14, 'nkHitF', 0.14, 'out'], [0.36, 'nkHitF', 0]] }],
    tail: [[0.72, 'nkUp', 0.34], [1.7, 'nkHome', 0.98, 'lin'], [1.95, 'idle', 0.25]], end: 1.98,
  },
  strdRoll: {
    name: 'Ash Roll', who: 'strider', ranged: true, spread: 'row', mix: true, delay: 1.3,
    lead: [[0.3, 'arKnees', 0.28], [0.62, 'arDown', 0.3], [0.86, 'arLay', 0.24], [1.14, 'arSide', 0.28], [1.42, 'arOver', 0.28, 'in']],
    blows: [
      { at: 1.95, input: 'guard', wt: 6, str: 0.62, inflict: { id: 'blind', n: 1 }, wave: 0, keys: [[-0.25, 'arBack', 0.25], [0, 'arOverB', 0.25, 'in']] },
      { at: 2.5, input: 'guard', wt: 6, str: 0.62, inflict: { id: 'blind', n: 1 }, wave: 1, keys: [[-0.26, 'arBack', 0.26], [0, 'arOver', 0.26, 'in']] },
      { at: 3.05, input: 'guard', wt: 7, str: 0.7, inflict: { id: 'blind', n: 1 }, wave: 2, keys: [[-0.26, 'arSide', 0.26]] }],
    tail: [[0.06, 'arLay', 0.3], [0.34, 'arDown', 0.28], [0.72, 'arRump', 0.34], [1.06, 'arUp', 0.32], [1.2, 'arUp', 0], [1.62, 'idle', 0.34]], end: 1.65,
  },
  strdBolt: {
    name: 'Bolt', who: 'strider', reach: 34, spread: 'row', walks: true, ownClock: true, hz: 60, delay: 1.2, bolt: true, holdPc: true, plan: (F, a) => strdRowPlan(F, a),
    lead: [[0.16, 'boStare', 0.16], [0.36, 'boStare', 0], [0.66, 'boRear', 0.3, 'out'], [0.84, 'boPaw', 0.18], [1.04, 'boGather', 0.2, 'in'], [1.16, 'boGal', 0.12], [1.5, 'boGal', 0], [1.68, 'boUp', 0.18]],
    blows: [1.95, 2.45, 2.95].map((at, i) => ({ at, input: 'guard', wt: 8, str: 0.72, body: true, big: i === 2, keys: [[0, 'boLand', 0.18, 'in'], [0.1, 'boPush', 0.1], [0.26, i < 2 ? 'boUp' : 'boGal', 0.16]] })),
    tail: [[0.62, 'boGal', 0], [1.02, 'boTurn', 0.36], [2.02, 'boTrot', 0.3], [2.08, 'boTrot', 0], [2.5, 'blown', 0.4]], end: 2.55,
  },
  strdGraze: {
    name: 'Graze', who: 'strider', hint: 'Nobody has hit it, so it eats and does not attack', ranged: true, delay: 1, blows: [], bare: true,
    lead: [[0.42, 'grDown', 0.42], [0.62, 'grPull', 0.2], [0.82, 'grDown', 0.2], [1.0, 'grPull', 0.18], [1.4, 'grChew', 0.36], [1.7, 'grChew', 0], [1.95, 'idle', 0.25]],
    tail: [], end: 1.98,
  },
  strdPant: {
    name: 'Out of Breath', who: 'strider', hint: 'It ran itself out. No attack this turn', ranged: true, delay: 0.7, blows: [], bare: true,
    lead: [[0.3, 'blown', 0.3], [0.95, 'blown', 0], [1.3, 'blUp', 0.34], [1.6, 'idle', 0.3]],
    tail: [], end: 1.63,
  },
});

// straight through the lot of them: each once, the nearest first
function strdRowPlan(F, a) { const T = F.living('hero').sort((p, q) => q.x - p.x || p.y - q.y); a.blows = a.blows.slice(0, Math.max(1, T.length)); a.blows.forEach((b, i) => { b.i = i; b.tgt = T[i]; }); a.target = T[0] || a.target; }

// ---------------------------------------------------------------- its rule
const strdIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].spooks;
const strdFr = u => u.skFr || 0;
// is this attack one that frightens it, whatever it rolls? (a crit does too, whatever the attack was)
const strdLoud = (m, bl) => m.el === 'fire' || (m.cost || 0) >= STRD_LOUD || !!m.ult || !!m.pair || (bl || m.blows || []).some(b => (b.def || b).el === 'fire');

KITS.strider = { name: 'The Strider', art: 'strider', hp: 1900, stats: { str: 50, def: 9, res: 14, spd: 25 }, stagger: 46, weak: ['fire'], resist: [], spooks: true,
  moves: ['strdKick', 'strdNeck', 'strdRoll', 'strdBolt', 'strdGraze', 'strdPant'],
  ai: (F, u) => {
    const m = u.mem; if (u.skBlown) return 'strdPant'; if (strdFr(u) >= STRD_STEPS) return 'strdBolt'; if (!u.skHit && m.n) return 'strdGraze'; m.n = (m.n || 0) + 1;
    const L = ['strdKick', 'strdNeck', 'strdRoll'].filter(id => id !== m.last && (id !== 'strdRoll' || F.living('hero').length > 1)); m.last = L[Math.floor(F.rng() * L.length)]; return m.last;
  } };
FIGHTS.strider = { name: 'The Strider', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'strider', x: 470, y: FIGHT_Y }] };
FIGHTS.strdDogs = { name: 'The Strider and two Jackals', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'strider', x: 536, y: FIGHT_Y }, { kind: 'jackal', x: 402, y: FIGHT_Y + 20 }, { kind: 'jackal', x: 436, y: FIGHT_Y - 22 }] };
FIGHTS.strdWalker = { name: 'The Strider and an Ashwalker', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ashwalker', x: 416, y: FIGHT_Y + 14 }, { kind: 'strider', x: 528, y: FIGHT_Y - 12 }] };
if (typeof withParty === 'function') for (const [id, need] of [['strider', 'strider'], ['strdDogs', 'jackal'], ['strdWalker', 'ashwalker']]) if (KITS[need]) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, strdIs(to) && to.skBlown && from.side !== to.side ? mul * STRD_BLOWN : mul, K); };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act; if (a && a.actor === actor && a.move.rides) a.skHorse = strdMount(F) || F.units.find(q => strdIs(q) && !q.down); if (!a || a.actor !== actor || !strdIs(actor)) return r;
    // who's in its way on its own side, the nearest to it first, and when it gets to each of them
    if (moveId === 'strdBolt') { a.skTr = F.living('enemy').filter(o => o !== actor && !o.off).sort((p, q) => q.x - p.x).map((o, i, L) => ({ u: o, t: a.t0 + lerp(1.22, 1.62, (i + 1) / (L.length + 1)) })); actor.skBolted = true; }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.actor.side !== 'hero') return fr0(F, a, b);
    const T = F.living('enemy').filter(strdIs), pre = T.map(u => u.hp), r = fr0(F, a, b);
    T.forEach((u, i) => { if (u.hp >= pre[i]) return; const H = a.skOn || (a.skOn = new Map()), h = H.get(u) || { loud: false }; if (strdLoud(a.move, a.blows) || b.crit) h.loud = true; H.set(u, h); u.skHit = true; fightEmit(F, 'strdHit', { unit: u }); });
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.skTr) while (a.skTr.length && F.t >= a.skTr[0].t) {
      const { u } = a.skTr.shift(); if (u.down) continue; const n = Math.min(u.hp, Math.max(1, Math.round(u.hpMax * STRD_TRAMPLE))); fightHurt(F, u, n); F.stats.dealt += n; fightEmit(F, 'strdTrample', { unit: u, by: a.actor, dmg: n });
    }
    return fu0(F);
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; let wait = 0;
    if (a && a.skOn) for (const [q, h] of a.skOn) if (h.loud && !q.down && strdFr(q) < STRD_STEPS) { q.skFr = strdFr(q) + 1; q.skNew = true; fightEmit(F, 'strdSpook', { unit: q, n: q.skFr }); if (q.skFr >= STRD_STEPS && !q.broken) { q.next = Math.min(q.next, F.now + (100 / q.spd) * 0.02); wait = 0.5; } }
    if (a && u && strdIs(u)) {
      if (a.id === 'strdBolt') { u.skFr = 0; u.skBlown = true; fightEmit(F, 'strdBlown', { unit: u }); }
      else { if (a.id === 'strdPant') u.skBlown = false; if (strdFr(u) > 0 && strdFr(u) < STRD_STEPS && !u.skNew) { u.skFr--; fightEmit(F, 'strdCalm', { unit: u, n: u.skFr }); } }
      u.skNew = false; u.skHit = false;
    }
    const r = fe0(F); if (wait && F.phase === 'gap') F.gapT += wait; return r;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks strdAuto)
// Loud or quiet, but not in between: two steps and then no more isn't worth anything. With its friends in front of it, frighten it.
// On its own, hit it with everything while it's blown, and don't take it to the third step with somebody about to fall.
function strdAuto(F, u, id, m, t) {
  if (m.ally || !t || !strdIs(t) || !(m.blows || []).length || t.broken ) return 0; const c = m.cost || 0, loud = strdLoud(m), n = strdFr(t), pals = F.living('enemy').filter(o => o !== t && !o.off).length;
  if (t.skBlown) return 8 + 9 * c; if (!loud) return 0; const weak = F.living('hero').some(h => h.hp < h.hpMax * 0.3); return pals ? 12 + 8 * n + (!n && F.living('enemy').some(o => o.kind === 'ashwalker') ? 10 : 0) : n === STRD_STEPS - 1 ? (weak ? -40 : 6) : 0;
}

// ---------------------------------------------------------------- ridden (Come By)
MOVES.awRide = {
  name: 'Come By', who: 'ashwalker', reach: 34, spread: 'row', walks: true, ownClock: true, hz: 60, delay: 1.2, rides: true, holdPc: true, plan: (F, a) => strdRowPlan(F, a),
  lead: [[0.2, 'rdCall', 0.2], [0.75, 'rdCall', 0], [1.05, 'rdWait', 0.3], [1.28, 'rdCrouch', 0.23], [1.5, 'rdUp', 0.2, 'out'], [1.72, 'rdSit', 0.22], [2.0, 'rdSit', 0], [2.35, 'rdHang', 0.3]],
  blows: [2.75, 3.25, 3.75].map((at, i) => ({ at, input: 'guard', wt: 7, str: 0.5, body: true, litBurn: 1, big: i === 2,
    keys: i ? [[-0.24, 'rdOver', 0.1, 'lin'], [-0.14, 'rdHang', 0.1, 'lin'], [-0.06, 'rdLow', 0.08, 'in'], [0, 'rdHit', 0.06, 'lin'], [0.1, 'rdThru', 0.1, 'out']] : [[-0.07, 'rdLow', 0.12, 'in'], [0, 'rdHit', 0.07, 'lin'], [0.1, 'rdThru', 0.1, 'out']] })),
  tail: [[0.42, 'rdSit', 0.3], [0.8, 'rdHome', 0.3], [1.95, 'rdHome', 0], [2.12, 'rdOff', 0.17], [2.36, 'rdLand', 0.22, 'in'], [2.8, 'idle', 0.42]], end: 3.55,
};
// the one it would ride: standing, calm, and not out of breath
const strdMount = F => F.living('enemy').find(q => strdIs(q) && !q.off && !q.broken && !q.skBlown && !strdFr(q)) || null;
if (KITS.ashwalker) {
  KITS.ashwalker.moves = KITS.ashwalker.moves.concat('awRide'); const ai0 = KITS.ashwalker.ai;
  KITS.ashwalker.ai = function (F, u) { const m = u.mem; m.rdN = (m.rdN || 0) + 1; if (m.rdN >= 2 && strdMount(F)) { m.rdN = -1; m.prev = 'awRide'; return 'awRide'; } return ai0(F, u); };
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks strdStatuses)
function strdStatuses(F, u, add) { if (u.down || !strdIs(u)) return; if (u.skBlown) { add('strdBlown'); return; } add(['strdCalm', 'strdJumpy', 'strdWild', 'strdWild'][strdFr(u)]); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['strdCalm', 'Calm', 'Fire, crits and skills that cost 3 or more scare it. Scare it three times and it runs through everybody.', 'It is calm. Fire, crits and skills that cost 3 or more each scare it one step. At three it runs through everybody, its own side too, and then it is worn out for a turn. It calms down a step on each turn that nothing scared it. If nobody hits it, it does not attack. An Ashwalker can ride it, but only while it is calm.'],
  ['strdJumpy', 'Nervous', 'Scared once. Two more and it runs through everybody, its own side too.', 'It has been scared once. Two more scares (fire, a crit, or a skill that costs 3 or more) and it runs through everybody, its own side too. It calms down if nothing scares it before its next turn.'],
  ['strdWild', 'About to Run', 'One more scare and it runs through everybody, its own side too.', 'It has been scared twice. One more scare (fire, a crit, or a skill that costs 3 or more) and it runs through everybody, its own side too. A basic attack without fire or a crit does not scare it.'],
  ['strdBlown', 'Out of Breath', 'Takes 40% more damage, and skips its next turn.', 'It ran until it was worn out. It takes 40% more damage and does nothing on its next turn.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function strdIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.strdCalm) return;
  const pal = { k: '#1a161a', g: '#544a4c', G: '#8a7a76', w: '#ffffff', r: '#ae463a', R: '#dc8c70', y: '#ffc94a', b: '#8fd8ff', i: '#9a9aa8' };
  STATUS_ART.strdCalm = { pal, rows: ['..GG...', '.GggGG.', '.gkgggG', '.ggg...', '.gg....', '.rr....', '.gg....'] };
  STATUS_ART.strdJumpy = { pal, rows: ['G.GG..y', '.GggGGy', '.gwkggG', '.ggg..y', '.gg....', '.rr....', '.gg....'] };
  STATUS_ART.strdWild = { pal, rows: ['G.G.y.y', 'GGggy.y', '.wkwy.y', '.gwg...', '.gg.y.y', '.rr....', '.gg....'] };
  STATUS_ART.strdBlown = { pal, rows: ['.......', '.gg....', '.ggg...', '.rrgG..', '..ggkG.', '...ggGb', '....b.b'] };
}
strdIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', strdIcons);
