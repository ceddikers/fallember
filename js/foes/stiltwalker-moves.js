'use strict';
// THE STILT WALKER (area 2 act 3, plan 46 section 7.1): their moves, kit, their rule, their mind and test fights (data and engine
// only: tools/check.js loads this file in Node). Drawn in js/foes/stiltwalker.js, effects in stiltwalker-fx.js.
// Every name of their own starts with stilt.
//
// One of the ash people, at the top of two stilts taller than the hero, because the ground here is too hot to stand on.
//
// THEIR RULE: TWO LEGS, ONE LEG, NONE. Up there a sword only reaches the stilts, so a blow by hand does STILT_SHARE of its damage
// and the rest goes into the wood. Arrows and spells reach the body in full. Each stilt breaks on its own (STILT_WOOD of their
// health, by hand), at the end of the move that breaks it:
//  - on two: high, slow, long in the reach;
//  - on one: hopping, with the broken half for a spear. The break sets their turn back;
//  - on none: half the size you thought, barefoot on the hot floor, and quick. The fall hurts (STILT_FALL), everything lands in
//    full, and the floor burns them a little at the start of each of their turns (STILT_HOT).
//
//   stiltStride  Stride         (two) Steps across the stage, lifts one leg up over somebody, and puts it down on them (2.05).
//   stiltRake    Rake Coals     (two) Bends right down from the waist and rakes a line of coals open under each of them in turn
//                               (1.7, 2.2, 2.7). The last one is left standing on a burning place.
//   stiltPole    Pole Dance     (one) Hops in, swings all the way round the stilt and kicks somebody (1.91), and sticks them with
//                               the broken half on the way past (2.5).
//   stiltPogo    Pogo           (one) Up, and down on one of them, iron first, and off them onto the next (1.15, 1.85, 2.55).
//   stiltFeet    Hot Feet       (none) Runs at somebody and hammers them with the rake's handle, hopping (0.95, 1.3, 1.75).
//   stiltShoe    Iron Shoe      (none) A red-hot shoe on the end of its own wet cloth, round and round overhead, and down (1.85).

const STILT_SHARE = 0.4, STILT_WOOD = [0.09, 0.14], STILT_FALL = 0.06, STILT_HOT = 0.03, STILT_WADE = 1.25;
Object.assign(MOVES, {
  stiltStride: {
    name: 'Stride', who: 'stiltwalker', reach: 62, delay: 1.3, aimAt: (F, u) => stiltInFire(F, u),
    // (the user: "can you make his walk with the stilts over to the player a bit more convincing") three steps, each one a heave, a
    // clunk and a wobble; the fourth goes up instead of down
    lead: [[0.22, 'stLean', 0.22], [0.7, 'stW1', 0.46], [0.75, 'stW1', 0], [1.16, 'stW2', 0.41], [1.21, 'stW2', 0], [1.58, 'stW3', 0.37], [1.88, 'stLift', 0.28, 'out'], [2.24, 'stHigh', 0.32]],
    blows: [{ at: 2.42, input: 'guard', wt: 13, str: 1.5, big: true, keys: [[0, 'stStamp', 0.13, 'in'], [0.14, 'stStampF', 0.14, 'out'], [0.42, 'stStampF', 0]] }],
    tail: [[0.72, 'stOff', 0.3], [1.0, 'stBack', 0.26], [1.36, 'stH1', 0.34], [1.7, 'stH2', 0.32], [2.03, 'stH3', 0.31], [2.35, 'stHome', 0.3], [2.6, 'idle', 0.24, 'out']], end: 2.63,
  },
  stiltRake: {
    name: 'Rake Coals', who: 'stiltwalker', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, el: 'fire',
    lead: [[0.3, 'stSplay', 0.3], [0.72, 'stBend', 0.4], [0.92, 'stReach', 0.18], [1.3, 'stDraw', 0.36, 'in'], [1.46, 'stFling', 0.14, 'out']],
    blows: [
      { at: 1.7, input: 'guard', wt: 5, mag: 0.48, el: 'fire', coals: 0, keys: [[0.1, 'stFling', 0]] },
      { at: 2.2, input: 'guard', wt: 5, mag: 0.48, el: 'fire', coals: 1, keys: [[-0.1, 'stWatch', 0.3]] },
      { at: 2.7, input: 'guard', wt: 6, mag: 0.55, el: 'fire', coals: 2, place: true, inflict: { id: 'burn', n: 1 }, keys: [[-0.1, 'stWatch', 0]] }],
    tail: [[0.55, 'stWatch', 0.1], [1.0, 'idle', 0.42]], end: 1.05,
  },
  stiltPole: {
    name: 'Pole Dance', who: 'stiltwalker', reach: 46, delay: 1.1,
    lead: [[0.24, 'soCrouch', 0.22], [1.28, 'soHop', 1.0, 'lin'], [1.44, 'soPlant', 0.14, 'in'], [1.6, 'soSwA', 0.16, 'in'], [1.75, 'soSwB', 0.15, 'lin']],
    blows: [
      { at: 1.91, input: 'guard', wt: 8, str: 0.85, keys: [[0, 'soKick', 0.16, 'lin'], [0.16, 'soSwC', 0.16, 'lin'], [0.34, 'soDraw', 0.18, 'out']] },
      { at: 2.5, input: 'guard', wt: 8, str: 0.8, big: true, keys: [[-0.1, 'soDraw', 0], [0, 'soStab', 0.1, 'in'], [0.2, 'soStab', 0]] }],
    tail: [[0.46, 'soPull', 0.22], [1.3, 'soBack', 0.8, 'lin'], [1.55, 'soIdle', 0.25, 'out']], end: 1.58,
  },
  stiltPogo: {
    name: 'Pogo', who: 'stiltwalker', reach: 2, spread: 'row', mix: true, wild: true, walks: true, delay: 1.2,
    lead: [[0.28, 'soSquat', 0.28], [0.42, 'soUp', 0.12, 'in'], [0.82, 'soTop', 0.42, 'out']],
    blows: [1.15, 1.85, 2.55].map((at, i) => ({ at, input: 'guard', wt: 6, str: 0.55, pogo: i, big: i === 2, keys: [[0, 'soDown', 0.3, 'in'], [0.09, 'soDownS', 0.09, 'out'], [0.36, i < 2 ? 'soTop' : 'soTopB', 0.26, 'out']] })),
    tail: [[0.74, 'soLandB', 0.36, 'in'], [1.0, 'soIdle', 0.26, 'out']], end: 1.05,
  },
  stiltFeet: {
    name: 'Hot Feet', who: 'stiltwalker', reach: 20, delay: 0.85,
    lead: [[0.14, 'sgShout', 0.14], [0.66, 'sgRun', 0.5, 'lin'], [0.8, 'sgUpA', 0.14, 'out']],
    blows: [
      { at: 0.95, input: 'guard', wt: 4, str: 0.5, hop: 0, keys: [[0, 'sgHitA', 0.1, 'in']] },
      { at: 1.3, input: 'guard', wt: 4, str: 0.5, hop: 1, keys: [[-0.14, 'sgUpB', 0.18, 'out'], [0, 'sgHitB', 0.1, 'in']] },
      { at: 1.75, input: 'guard', wt: 7, str: 0.7, hop: 2, big: true, keys: [[-0.16, 'sgUpC', 0.24, 'out'], [0, 'sgHitC', 0.1, 'in'], [0.16, 'sgHitC', 0]] }],
    tail: [[0.34, 'sgYow', 0.2], [0.85, 'sgFlee', 0.5, 'lin'], [1.05, 'sgIdle', 0.2, 'out']], end: 1.08,
  },
  stiltShoe: {
    name: 'Iron Shoe', who: 'stiltwalker', reach: 86, delay: 1.1,
    lead: [[0.34, 'sgGrab', 0.32], [0.62, 'sgWhirl', 0.26], [1.14, 'sgWhirlF', 0.5, 'lin'], [1.52, 'sgWhirlF', 0], [1.68, 'sgHaul', 0.16, 'out']],
    blows: [{ at: 1.85, input: 'guard', wt: 11, str: 0.85, mag: 0.3, el: 'fire', big: true, inflict: { id: 'burn', n: 1 }, keys: [[0, 'sgSling', 0.14, 'in'], [0.14, 'sgSlingF', 0.14, 'out'], [0.36, 'sgSlingF', 0]] }],
    tail: [[0.62, 'sgReel', 0.26], [1.1, 'sgFleeB', 0.46, 'lin'], [1.3, 'sgIdle', 0.2, 'out']], end: 1.34,
  },
});

// ---------------------------------------------------------------- their rule
const stiltIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].stilts;
const stiltOf = u => u.stilt || (u.stilt = { n: 2, wood: 0 });          // how many are left, and how much of this one's wood is gone
const stiltMax = u => u.hpMax * STILT_WOOD[stiltOf(u).n === 2 ? 0 : 1];          // (the second one's thicker, so they get their turns on it)
// by hand: more body than magic in it, and not shot or thrown from a bow
const stiltHand = (d, m) => !!d && !d.arrow && !d.shaft && (d.str || 0) > (d.mag || 0);
const stiltInFire = (F, u) => (u.mem.wade ? F.living('hero').find(h => h.place) || null : null);
const STILT_SETS = [['stiltFeet', 'stiltShoe'], ['stiltPole', 'stiltPogo'], ['stiltStride', 'stiltRake']];
function stiltBreak(F, u) {
  const S = stiltOf(u); if (S.n <= 0 || u.down) return; S.n--; S.wood = 0; let n = 0;
  if (!S.n) { n = Math.min(u.hp - 1, Math.round(u.hpMax * STILT_FALL)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } u.spd = Math.round(u.spd * 1.35); }
  const g = 100 / u.spd; u.next = S.n ? clamp(u.next, F.now + g * 0.25, F.now + g * 0.45) : Math.max(u.next, F.now + g * 0.7); u.mem.wade = false;
  fightEmit(F, 'stiltBreak', { unit: u, left: S.n, dmg: Math.max(0, n) });
}

KITS.stiltwalker = { name: 'The Stilt Walker', art: 'stilt2', hp: 1750, stats: { str: 50, mag: 110, def: 14, res: 14, spd: 25 }, stagger: 44, weak: ['water'], resist: ['fire'], stilts: true,
  moves: ['stiltStride', 'stiltRake', 'stiltPole', 'stiltPogo', 'stiltFeet', 'stiltShoe'],
  // the two attacks of however many legs are left, turn about, now and then one of them twice
  ai: (F, u) => {
    const m = u.mem, S = STILT_SETS[stiltOf(u).n]; if (m.wade) { m.prev = 'stiltStride'; m.same = 0; return m.prev; }
    let id = S[F.rng() < 0.5 ? 0 : 1]; if (id === m.prev && (m.same || 0) >= 1) id = S.find(k => k !== id); m.same = id === m.prev ? (m.same || 0) + 1 : 0; m.prev = id; return id;
  } };
FIGHTS.stiltwalker = { name: 'The Stilt Walker', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stiltwalker', x: 462, y: FIGHT_Y }] };
FIGHTS.stiltBrazier = { name: 'The Stilt Walker and a Brazier Bearer', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'stiltwalker', x: 430, y: FIGHT_Y + 14 }, { kind: 'brazier', x: 520, y: FIGHT_Y - 14 }] };
FIGHTS.stiltToad = { name: 'The Stilt Walker and the Coal Toad', field: 'hills', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'coaltoad', x: 424, y: FIGHT_Y + 14 }, { kind: 'stiltwalker', x: 524, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') { FIGHTS.stiltAct = withParty(FIGHTS.stiltwalker, [{ kind: 'mage' }, { kind: 'duelist' }], []); if (KITS.brazier) FIGHTS.stiltBrazierAct = withParty(FIGHTS.stiltBrazier, [{ kind: 'mage' }, { kind: 'duelist' }], []); }

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  // up on the stilts a blow by hand only finds wood (the forecast in the menu asks this too)
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, stiltIs(to) && from.side !== to.side && stiltOf(to).n > 0 && stiltHand(d, m) ? mul * STILT_SHARE : mul, K); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.actor.side !== 'hero' || !stiltHand(b && b.def, a.move)) return fr0(F, a, b);
    const T = F.living('enemy').filter(u => stiltIs(u) && stiltOf(u).n > 0), pre = T.map(u => [u, u.hp]), r = fr0(F, a, b);
    for (const [u, hp] of pre) if (u.hp < hp) { const S = stiltOf(u), w = S.wood, M = stiltMax(u); S.wood += (hp - u.hp) / STILT_SHARE; if (w < M * 0.5 && S.wood >= M * 0.5 && S.wood < M) fightEmit(F, 'stiltCrack', { unit: u }); }
    return r;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (stiltIs(actor)) {
      const S = stiltOf(actor); if (KITS[actor.kind].moves.includes(moveId) && !STILT_SETS[S.n].includes(moveId)) moveId = STILT_SETS[S.n][STILT_SETS.some(L => L[1] === moveId) ? 1 : 0];
      if (!S.n && !actor.down) { const n = Math.min(actor.hp - 1, Math.round(actor.hpMax * STILT_HOT)); if (n > 0) { fightHurt(F, actor, n); F.stats.dealt += n; fightEmit(F, 'stiltHot', { unit: actor, dmg: n }); } }
    }
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !stiltIs(actor)) return r;
    if (moveId === 'stiltStride' && actor.mem.wade) { a.move = Object.assign({}, a.move, { power: (a.move.power || 1) * STILT_WADE }); a.wade = true; } actor.mem.wade = false;
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act; let broke = false;
    if (a && a.actor.side === 'hero') for (const u of F.living('enemy')) if (stiltIs(u) && stiltOf(u).n > 0 && stiltOf(u).wood >= stiltMax(u)) { stiltBreak(F, u); broke = true; }
    // the Brazier Bearer has poured its fire out along the floor: from up there it's nothing. In they go, straight away
    if (a && a.id === 'bzPour' && F.living('hero').some(h => h.place)) { const u = F.living('enemy').find(q => stiltIs(q) && stiltOf(q).n === 2 && !q.broken && !q.off); if (u && !u.mem.wade) { u.mem.wade = true; u.next = Math.min(u.next, F.now + (100 / u.spd) * 0.05); fightEmit(F, 'stiltWade', { unit: u }); } }
    const r = fe0(F); if (broke && F.phase === 'gap') F.gapT += 1.15; return r;          // (everybody watches it go)
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks stiltAuto)
// The move that brings a stilt down is worth the turn it costs them, and everything by hand after it.
function stiltAuto(F, u, id, m, t) {
  if (m.ally || !t || !stiltIs(t) || !(m.blows || []).length) return 0; const S = stiltOf(t); if (!S.n) return 0;
  let n = 0; for (const b of m.blows) if (stiltHand(b, m)) n += fightDamage(u, t, b, m, 1, F.K) / STILT_SHARE;
  const left = stiltMax(t) - S.wood; return n >= left * 0.9 ? 70 + (S.n === 1 ? t.hpMax * STILT_FALL : 0) : Math.min(30, n * 0.12);
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks stiltStatuses)
function stiltStatuses(F, u, add) { if (u.down || !stiltIs(u)) return; const S = stiltOf(u); if (S.n) add(S.n === 2 ? 'stiltTwo' : 'stiltOne', Math.max(1, Math.ceil((1 - S.wood / stiltMax(u)) * 100)) + '%'); else add('stiltNone'); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['stiltTwo', 'Two Stilts', 'Swords and other close attacks do 60% less damage, but break the stilt. Arrows and spells do full damage.', 'Standing on two stilts. Swords and other close attacks only reach the wood, so they do 60% less damage, but they wear the stilt down. The number is how much of it is left. Arrows and spells do full damage.'],
  ['stiltOne', 'One Stilt', 'Hopping on the last one. Close attacks still do 60% less, and break it.', 'Hopping on one stilt. Close attacks still do 60% less damage and wear it down. When it breaks they fall, which hurts them, and then everything does full damage.'],
  ['stiltNone', 'Hot Ground', 'No stilts left. Everything does full damage, but their turns come faster. The ground burns them each turn.', 'Both stilts are broken. Everything does full damage now. Their turns come faster, but the hot ground takes 3% of their health at the start of each one.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function stiltIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.stiltTwo) return;
  const pal = { m: '#8a6248', N: '#c8a080', W: '#f0d8b8', w: '#9c8468', W2: '#dcc8a4', h: '#ffa030', H: '#fff0b0', r: '#e0500c', k: '#322a2d' };
  STATUS_ART.stiltTwo = { pal, rows: ['..kkk..', '..NWN..', '.kkkkk.', '.w.k.w.', '.w...w.', 'w.....w', 'h.....h'] };
  STATUS_ART.stiltOne = { pal, rows: ['..kkk..', '..NWN..', '.kkkkk.', '.k.w...', '...w...', '...w...', '..hHh..'] };
  STATUS_ART.stiltNone = { pal, rows: ['..kkk..', '..NWN..', '.kkkkk.', '..k.k..', '.N...N.', 'r.h.h.r', 'hrHrHrh'] };
}
stiltIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', stiltIcons);
