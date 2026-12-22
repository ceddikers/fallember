'use strict';
// THE SWEEPER (elite, area 3 act 1, plan 54 section 4): her moves, kit, her rule and the heap, her mind and test fights (data and engine only).
// Drawn in js/foes/sweeper.js, effects in sweeper-fx.js. Every name of hers starts with swp.
//
// A tiny old woman with a broom twice her height, who keeps the stair clean and tells you off for being on it.
//
// HER RULE: THE HEAP.
//  - Tidy Up takes every ember that's lying about and sweeps it onto a heap behind her, with one more out of her dustpan;
//  - the heap is a target of its own (kind swpile). Each blow on it knocks one ember back out between you, where you can catch it;
//  - with five on it she lights her broom at it and hits the whole heap across at you: Bonfire. Then she has to start again.
//
//   swpTidy   Tidy Up          Trots out to the embers, one long sweep of hot ash at you (1.2), then everything goes back over her shoulder.
//   swpSwat   Swat             The broom down on your head (0.95), and up under your chin (1.55).
//   swpFeet   Mind Your Feet   Down the row of you, a sweep at each one's ankles, left, right, left (1.0, 1.5, 2.0).
//   swpPan    Dustpan          A panful of ash off the heap, in your eyes (1.45). Blind.
//   swpShove  Out of My Way    The broom levelled, and she runs you back with it (1.2). Your next turn comes later.
//   swpHandle Handle End       The other end of it: in the ribs, in the knee, and on the head (0.85, 1.2, 1.95).
//   swpMop    Mop              The broom down between the boards into the cloud, and out wet across the floor (1.5). Slow. Cures her.
//   swpSpring Spring Clean     (under half health) Round and round with the broom out, through all of you (1.35, 1.9, 2.45).
//   swpFire   Bonfire          (five on the heap) See above: 2.75, 3.25, 3.75. Burn.

const SWP_FULL = 5;
Object.assign(MOVES, {
  swpTidy: {
    name: 'Tidy Up', who: 'sweeper', reach: 88, delay: 1, swpTidy: 0.66,
    lead: [[0.14, 'swSet', 0.14], [0.56, 'swTrot', 0.42, 'lin'], [0.88, 'tdBack', 0.3]],
    blows: [{ at: 1.2, input: 'guard', wt: 6, str: 0.5, mag: 0.14, keys: [[-0.12, 'tdSweep', 0.2, 'in'], [0.04, 'tdThru', 0.16, 'out']] }],
    tail: [[0.44, 'tdPull', 0.28], [0.66, 'tdHeap', 0.2, 'in'], [0.82, 'tdHeapF', 0.16, 'out'], [1.4, 'swHome', 0.5, 'lin'], [1.64, 'idle', 0.24, 'out']], end: 1.66,
  },
  swpSwat: {
    name: 'Swat', who: 'sweeper', reach: 46, delay: 1,
    lead: [[0.14, 'swSet', 0.14], [0.5, 'swTrot', 0.36, 'lin'], [0.72, 'stUp', 0.24, 'out']],
    blows: [
      { at: 0.95, input: 'guard', wt: 6, str: 0.7, keys: [[0, 'stDown', 0.18, 'in'], [0.14, 'stDownF', 0.14, 'out']] },
      { at: 1.55, input: 'guard', wt: 6, str: 0.75, keys: [[-0.24, 'stLow', 0.2], [0, 'stChin', 0.2, 'in'], [0.14, 'stChinF', 0.14, 'out']] }],
    tail: [[0.4, 'swPlant', 0.26], [0.94, 'swHome', 0.5, 'lin'], [1.18, 'idle', 0.24, 'out']], end: 1.2,
  },
  swpFeet: {
    name: 'Mind Your Feet', who: 'sweeper', reach: 44, spread: 'row', mix: true, wild: true, walks: true, delay: 1.2,
    lead: [[0.14, 'swSet', 0.14], [0.6, 'swTrot', 0.44, 'lin'], [0.78, 'ftBack', 0.18]],
    blows: [
      { at: 1.0, input: 'guard', wt: 5, str: 0.6, keys: [[0, 'ftSweep', 0.2, 'in'], [0.13, 'ftThru', 0.13, 'out']] },
      { at: 1.5, input: 'guard', wt: 5, str: 0.6, keys: [[-0.2, 'ftBackB', 0.16], [0, 'ftSweepB', 0.2, 'in'], [0.13, 'ftThruB', 0.13, 'out']] },
      { at: 2.0, input: 'guard', wt: 5, str: 0.6, keys: [[-0.2, 'ftBack', 0.16], [0, 'ftSweep', 0.2, 'in'], [0.13, 'ftThru', 0.13, 'out']] }],
    tail: [[0.4, 'swPlant', 0.26], [0.94, 'swHome', 0.5, 'lin'], [1.18, 'idle', 0.24, 'out']], end: 1.2,
  },
  swpPan: {
    name: 'Dustpan', who: 'sweeper', ranged: true, delay: 1,
    lead: [[0.28, 'pnTurn', 0.28], [0.6, 'pnDip', 0.28, 'in'], [1.0, 'pnBack', 0.36]],
    blows: [{ at: 1.45, input: 'guard', wt: 5, str: 0.25, mag: 0.16, inflict: { id: 'blind', n: 2 }, keys: [[-0.22, 'pnFling', 0.18, 'in'], [-0.04, 'pnFlingF', 0.18, 'out']] }],
    tail: [[0.32, 'pnShake', 0.26], [0.74, 'idle', 0.4]], end: 0.78,
  },
  swpShove: {
    name: 'Out of My Way', who: 'sweeper', reach: 52, delay: 1.1,
    lead: [[0.3, 'svSet', 0.3], [0.62, 'svLow', 0.26], [1.15, 'svRun', 0.42, 'in']],
    blows: [{ at: 1.2, input: 'guard', wt: 10, str: 1.1, big: true, shoves: 0.4, keys: [[0, 'svHit', 0.05, 'in'], [0.3, 'svPush', 0.3, 'out']] }],
    tail: [[0.62, 'swPlant', 0.28], [1.16, 'swHome', 0.5, 'lin'], [1.4, 'idle', 0.24, 'out']], end: 1.42,
  },
  swpHandle: {
    name: 'Handle End', who: 'sweeper', reach: 40, delay: 1,
    lead: [[0.14, 'swSet', 0.14], [0.48, 'swTrot', 0.34, 'lin'], [0.68, 'hnBack', 0.2]],
    blows: [
      { at: 0.85, input: 'guard', wt: 4, str: 0.4, keys: [[0, 'hnPoke', 0.14, 'in'], [0.1, 'hnPokeF', 0.1, 'out']] },
      { at: 1.2, input: 'guard', wt: 4, str: 0.4, keys: [[-0.12, 'hnBackB', 0.13], [0, 'hnPokeB', 0.12, 'in'], [0.1, 'hnPokeBF', 0.1, 'out']] },
      { at: 1.95, input: 'guard', wt: 8, str: 0.85, big: true, keys: [[-0.4, 'hnUp', 0.26, 'out'], [-0.16, 'hnUpB', 0.2], [0, 'hnBonk', 0.15, 'in'], [0.14, 'hnBonkF', 0.14, 'out']] }],
    tail: [[0.42, 'swPlant', 0.28], [0.96, 'swHome', 0.5, 'lin'], [1.2, 'idle', 0.24, 'out']], end: 1.22,
  },
  swpMop: {
    name: 'Mop', who: 'sweeper', ranged: true, delay: 1, cures: 0.72,
    lead: [[0.3, 'mpDip', 0.3], [0.5, 'mpDown', 0.18, 'in'], [0.72, 'mpStir', 0.2], [1.1, 'mpUp', 0.32, 'out']],
    blows: [{ at: 1.5, input: 'guard', wt: 6, str: 0.3, mag: 0.21, el: 'water', slow: 2, keys: [[-0.22, 'mpSlosh', 0.17, 'in'], [-0.04, 'mpSloshF', 0.18, 'out']] }],
    tail: [[0.3, 'swPlant', 0.28], [0.7, 'idle', 0.36]], end: 0.74,
  },
  swpSpring: {
    name: 'Spring Clean', who: 'sweeper', reach: 46, spread: 'row', mix: true, wild: true, backs: 40, walks: true, delay: 1.3,
    lead: [[0.3, 'spRoll', 0.3], [0.62, 'spGo', 0.3, 'in'], [0.86, 'spFront', 0.24, 'lin'], [1.1, 'spBack', 0.24, 'lin']],
    blows: [
      { at: 1.35, input: 'guard', wt: 8, str: 0.85, big: true, keys: [[0, 'spFront', 0.24, 'lin']] },
      { at: 1.9, input: 'guard', wt: 8, str: 0.85, big: true, keys: [[-0.27, 'spBack', 0.26, 'lin'], [0, 'spFront', 0.26, 'lin']] },
      { at: 2.45, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.27, 'spBack', 0.26, 'lin'], [0, 'spFront', 0.26, 'lin'], [0.2, 'spThru', 0.2, 'out']] }],
    tail: [[0.55, 'spPuff', 0.32], [0.95, 'spPuff', 0], [1.5, 'swHome', 0.5, 'lin'], [1.74, 'idle', 0.24, 'out']], end: 1.76,
  },
  swpFire: {
    name: 'Bonfire', who: 'sweeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, swpFire: 2.3,
    lead: [[0.36, 'fiTurn', 0.34], [0.66, 'fiPoke', 0.26, 'in'], [1.06, 'fiPokeB', 0.36], [1.46, 'fiUp', 0.34, 'out'], [1.98, 'fiWind', 0.46], [2.3, 'fiHit', 0.18, 'in'], [2.46, 'fiHitF', 0.16, 'out']],
    blows: [
      { at: 2.75, input: 'guard', wt: 9, mag: 0.87, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'fiWatch', 0.26]] },
      { at: 3.25, input: 'guard', wt: 9, mag: 0.87, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'fiWatchB', 0.4]] },
      { at: 3.75, input: 'guard', wt: 9, mag: 0.87, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'fiWatch', 0.4]] }],
    tail: [[0.34, 'fiPuff', 0.3], [0.74, 'fiPuff', 0], [1.2, 'idle', 0.42]], end: 1.24,
  },
});

const swpIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].sweeps, swpHeap = (F, u) => F.units.find(q => q.kind === 'swpile' && q.swpOwner === u.id) || null, swpN = (F, u) => { const h = swpHeap(F, u); return h && !h.down ? h.hp : 0; };
KITS.sweeper = { name: 'The Sweeper', art: 'sweeper', elite: true, hp: 3000, stats: { str: 58, mag: 250, def: 18, res: 20, spd: 30 }, stagger: 62, weak: ['water'], resist: ['fire'],
  sweeps: true, wantsEmbers: true, moves: ['swpTidy', 'swpSwat', 'swpFeet', 'swpPan', 'swpShove', 'swpHandle', 'swpMop', 'swpSpring', 'swpFire'],
  ai: (F, u) => {
    const m = u.mem, n = swpN(F, u), say = id => { m.n = (m.n || 0) + 1; if (id === 'swpMop') m.mop = m.n; if (id === 'swpSpring') m.spring = m.n; return (m.last = id); };
    if (n >= SWP_FULL) return say('swpFire'); if (m.last == null) return say('swpTidy');
    if (u.hp < u.hpMax / 2 && (m.spring == null || m.n - m.spring >= 4) && m.last !== 'swpSpring') return say('swpSpring');
    if (m.last !== 'swpTidy' && emfFree(F, 0.9).length && F.rng() < 0.75) return say('swpTidy');
    const row = F.living('hero').length > 1, ill = Object.keys(u.fx || {}).some(k => fxCurable(k)) || u.slow > 0, L = ['swpSwat', 'swpShove', 'swpHandle'].concat(row ? ['swpFeet'] : [], n ? ['swpPan'] : [], ill && (m.mop == null || m.n - m.mop >= 4) ? ['swpMop', 'swpMop'] : []).filter(k => k !== m.last);
    return say(L[Math.floor(F.rng() * L.length)]);
  } };
// the heap: an ember to a blow, whatever the blow would do. It never acts and nothing takes hold on it
KITS.swpile = { name: 'Heap of Embers', art: 'swpile', hp: SWP_FULL, stats: { str: 0, mag: 0, def: 0, res: 0, spd: 10, eva: 0 }, stagger: 0, passive: true, noScale: true, immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom', 'slow'], moves: [], ai: () => null };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.sweeper = { name: 'The Sweeper', field: 'laststair', heroes: H(), enemies: [{ kind: 'sweeper', x: 452, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.sweeperAct = withParty(FIGHTS.sweeper, two, []);
  if (FIGHTS.sweeperAct) FIGHTS.sweeperFull = Object.assign({}, FIGHTS.sweeperAct, { swpStart: SWP_FULL });          // (for filming: the heap full already)
}
const swpSleep = h => Object.assign(h, { down: true, hp: 0, fx: {}, stag: 0, broken: false, next: 1e9 });
function swpPut(F, u, n, from) {
  const h = swpHeap(F, u); if (!h || n <= 0) return; if (h.down) Object.assign(h, { down: false, hp: 0, x: Math.min(610, u.x + 56), y: u.y + 7, fx: {}, stag: 0, broken: false, next: 1e9, swpT: F.t });
  h.hp = Math.min(SWP_FULL, h.hp + n); fightEmit(F, 'swpPut', { unit: h, by: u, n: h.hp, from: from || [] });
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    let d = def; if ((def.enemies || []).some(e => e.kind === 'sweeper') && !def.enemies.some(e => e.kind === 'swpile')) { const en = []; for (const e of def.enemies) { en.push(e); if (e.kind === 'sweeper') en.push({ kind: 'swpile', x: (e.x || 452) + 56, y: e.y }); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0.call(this, d, o); let own = null; for (const u of F.units) { if (u.kind === 'sweeper') own = u; else if (u.kind === 'swpile') { u.swpOwner = own ? own.id : -1; u.hpMax = SWP_FULL; swpSleep(u); if (def.swpStart && own) swpPut(F, own, def.swpStart); } } return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !swpIs(actor)) return r; const m = a.move;
    if (m.swpTidy) a.swpTidy = a.blows[a.blows.length - 1].L + m.swpTidy; if (m.swpFire) a.swpFire = a.t0 + m.swpFire; if (m.cures) a.swpCure = a.t0 + m.cures;
    if (moveId === 'swpPan' && swpN(F, actor)) { a.swpPan = a.t0 + 0.6; for (const b of a.blows) b.def = Object.assign({}, b.def, { mag: b.def.mag + 0.1 }); } return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null, u = a && swpIs(a.actor) && !a.actor.down ? a.actor : null;
    if (u && a.swpTidy && F.t >= a.swpTidy) { a.swpTidy = null; const L = emfFree(F, 0).slice(), P = L.map(e => ({ x: e.x, y: e.y })); for (const e of L) emfTake(F, e, 'foe', u); P.push({ x: u.x - 60, y: u.y - 14 }); swpPut(F, u, P.length, P); }
    if (u && a.swpPan && F.t >= a.swpPan) { a.swpPan = null; const h = swpHeap(F, u); if (h && !h.down) { if (h.hp > 1) h.hp--; else swpSleep(h); } }
    if (u && a.swpFire && F.t >= a.swpFire) { a.swpFire = null; const h = swpHeap(F, u); if (h) { fightEmit(F, 'swpGone', { unit: h, how: 'fire' }); swpSleep(h); } }
    if (u && a.swpCure && F.t >= a.swpCure) { a.swpCure = null; fightCleanse(u); }
    const r = fu0(F); for (const h of F.units) if (h.kind === 'swpile' && !h.down) { const o = F.units.find(q => q.id === h.swpOwner); if (!o || o.down) { fightEmit(F, 'swpGone', { unit: h, how: 'fell' }); swpSleep(h); } }
    // (she fell with the heap still up, so the engine's own look at who's left has been and gone: it's won here)
    if (!F.over && F.phase !== 'act' && F.units.some(swpIs) && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } return r;
  };
  // a blow on the heap knocks one ember out of it, over to where you can catch it
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (u.kind !== 'swpile') return fh0.apply(this, arguments); if (!(dmg > 0) || u.down) return; const from = { x: u.x - 8, y: u.y - 14 };
    u.hp = Math.max(0, u.hp - 1); emfDrop(F, from, 'heap'); fightEmit(F, 'swpHit', { unit: u, n: u.hp }); if (u.hp <= 0) swpSleep(u);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const s = b.swpSeen, r = fr0(F, a, b); b.swpSeen = !!b.grade; if (!s && b.grade && b.def.shoves && b.grade !== 'clean' && b.grade !== 'good') { const h = b.tgt || a.target; if (h && !h.down) fightPush(F, h, b.def.shoves); } return r; };
  if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'swpile'), ...rest); }; }
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'swpHeap', name: 'Heap of Embers', icon: 'swpHeap', short: 'At 5 she hits it all across at you. Each blow on it knocks an ember out for you to catch.', full: 'The Sweeper sweeps every ember off the floor onto this heap. With 5 on it, her next move is Bonfire, fire over all of you. Attack the heap: each blow knocks one ember back out onto the floor, where you can catch it for Focus.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
function swpStatuses(F, u, add) { if (u.kind === 'swpile' && !u.down) add('swpHeap', u.hp); }
// Auto: two or more on the heap is worth a string of blows; at four it comes first
function swpAuto(F, u, id, m, t) { if (!t || t.kind !== 'swpile' || m.ally) return 0; const n = Math.min(t.hp, (m.blows || []).length || 1); return t.hp >= 3 ? 60 * n + (t.hp >= 4 ? 260 : 60) : 0; }
