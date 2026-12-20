'use strict';
// THE HOARD KEEPER (area 2 act 3's elite, plan 25 section 2.8): its moves, kit, rule, mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/hoard.js, effects and sounds in hoard-fx.js.
//
// ITS RULE, FINDERS KEEPERS. Some of what it throws is treasure (the line under the move says so):
//    Caught (a perfect block)   the party keeps 6 gold a piece, 60 at most in the fight. Three catches and it leaves an item more behind
//    Hits (not blocked)         the piece rolls back to it, and it heals 1%
// At half health the shell splits down the middle and gold runs out over the floor: it has less armour after that, and is quicker.
//
//   hkToss    Coin Toss         (treasure) four coins off one claw, hard and flat (1.00, 1.30, 1.60, 1.90)
//   hkBlades  Old Blades        every sword in its back stands up; it throws them, and one comes down on each of you (1.75, 2.20, 2.65).
//                               They stay standing in the ground behind you
//   hkCall    Called Back       (only with the swords out) they come back to it, through each of you, from behind (1.40, 1.85, 2.30)
//   hkSlide   Gold Slide        the shell tipped forwards: a wave of coins along the row (1.60, 2.05, 2.50). Slow 1
//   hkIdol    Idol Club         a gold statue, dragged along by the feet and brought over (2.30)
//   hkMelt    Molten Gold       what is still melted in its throat, poured over one of you (1.45, 1.80, 2.15). Burn 1 each
//   hkCrown   Crown             (treasure) a crown, down over somebody's eyes (1.35). Blind 2. Caught, it is worth 20
//   hkRoll    Shell Roll        shut tight, and over each of you in turn (1.30, 1.90, 2.50)
//   hkGrasp   Grasp             (after half) one claw at the purse (1.25). The party loses 15 gold and it heals 2%
//   hkShare   The Dragon's Share (its ultimate: the first turn at 60%, then every fifth) the whole hoard goes out over the row as a wave; then
//                               it calls, and the hoard stands up behind it as the dragon it was taken from, and comes down on you

const hkIs = u => !!u && u.kind === 'hoard', hkOf = F => F.units.find(u => hkIs(u) && !u.down) || null, hkB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o), HK_MAX = 60, HK_PIECE = 6, HK_HEAL = 0.01;
Object.assign(MOVES, {
  hkToss: {
    name: 'Coin Toss', who: 'hoard', ranged: true, delay: 1, treasure: true,
    lead: [[0.6, 'hkTsW', 0.5]],
    blows: [0, 1, 2, 3].map(i => hkB(1 + i * 0.3, [[-0.16, 'hkTsB', 0.14], [-0.06, 'hkTs', 0.09, 'in']], { wt: 2, str: 0.24, coin: i, gold: HK_PIECE })),
    tail: [[0.1, 'hkTs', 0], [0.7, 'idle', 0.55, 'out']], end: 0.75,
  },
  hkBlades: {
    name: 'Old Blades', who: 'hoard', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, plan: (F, a) => hkTrim(F, a),
    lead: [[0.55, 'hkBrW', 0.5], [0.92, 'hkBrW', 0], [1.06, 'hkBr', 0.11, 'in'], [1.4, 'hkBr', 0]],
    blows: [0, 1, 2].map(i => hkB(1.75 + i * 0.45, i ? [] : [[0, 'hkBrE', 0.35]], { wt: 5, str: 0.62, blade: i })),
    tail: [[0.5, 'idle', 0.45, 'out']], end: 0.55,
  },
  hkCall: {
    name: 'Called Back', who: 'hoard', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, behind: true, plan: (F, a) => hkTrim(F, a),
    lead: [[0.6, 'hkCaW', 0.55], [1, 'hkCaW', 0]],
    blows: [0, 1, 2].map(i => hkB(1.4 + i * 0.45, [[-0.24, 'hkCa', 0.14, 'in'], [0.1, 'hkCaW', 0.24]], { wt: 5, str: 0.58, back: i })),
    tail: [[0.6, 'idle', 0.5, 'out']], end: 0.65,
  },
  hkSlide: {
    name: 'Gold Slide', who: 'hoard', ranged: true, spread: 'row', delay: 1.2, plan: (F, a) => hkTrim(F, a),
    lead: [[0.7, 'hkSlW', 0.6], [0.95, 'hkSlW', 0], [1.15, 'hkSl', 0.2, 'in']],
    blows: [0, 1, 2].map(i => hkB(1.6 + i * 0.45, i ? [] : [[0, 'hkSl', 0]], { wt: 5, str: 0.5, wave: i, inflict: { id: 'slow', n: 1 } })),
    tail: [[0.2, 'hkSl', 0], [0.9, 'idle', 0.65, 'out']], end: 0.95,
  },
  hkIdol: {
    name: 'Idol Club', who: 'hoard', reach: 88, delay: 1.4,
    lead: [[0.5, 'hkIdW', 0.45], [1.5, 'hkIdD', 0.95, 'lin'], [1.8, 'hkIdG', 0.26], [1.98, 'hkIdG', 0], [2.16, 'hkIdU', 0.18]],
    blows: [hkB(2.3, [[0, 'hkId', 0.12, 'in'], [0.2, 'hkId', 0]], { wt: 12, str: 1.5, body: true, big: true, idol: true })],
    tail: [[0.55, 'hkIdE', 0.3], [1.3, 'hkWalkB', 0.72, 'lin'], [1.65, 'idle', 0.35, 'out']], end: 1.65,
  },
  hkMelt: {
    name: 'Molten Gold', who: 'hoard', ranged: true, delay: 1.1, el: 'fire',
    lead: [[0.85, 'hkMlW', 0.75], [1.08, 'hkMlW', 0]],
    blows: [0, 1, 2].map(i => hkB(1.45 + i * 0.35, i ? [] : [[-0.2, 'hkMl', 0.14, 'in']], { wt: 3, mag: 0.48, el: 'fire', pour: i, inflict: { id: 'burn', n: 1 } })),
    tail: [[0.25, 'hkMl', 0], [0.6, 'hkMlE', 0.3], [1.1, 'idle', 0.5, 'out']], end: 1.15,
  },
  hkCrown: {
    name: 'Crown', who: 'hoard', reach: 86, delay: 1, treasure: true,
    lead: [[0.75, 'hkWalk', 0.75, 'lin'], [1, 'hkCrW', 0.24], [1.18, 'hkCrH', 0.18]],
    blows: [hkB(1.35, [[0, 'hkCr', 0.11, 'in'], [0.2, 'hkCrE', 0.2, 'out']], { wt: 4, str: 0.5, body: true, crown: true, gold: 20, inflict: { id: 'blind', n: 2 } })],
    tail: [[0.5, 'hkReady', 0.3], [1.2, 'hkWalkB', 0.68, 'lin'], [1.55, 'idle', 0.35, 'out']], end: 1.55,
  },
  hkRoll: {
    name: 'Shell Roll', who: 'hoard', reach: 34, walks: true, spread: 'row', mix: true, delay: 1.2, plan: (F, a) => hkTrim(F, a),
    lead: [[0.4, 'hkRoW', 0.36], [0.62, 'hkRoH', 0.2], [0.8, 'hkRoH', 0]],
    blows: [0, 1, 2].map(i => hkB(1.3 + i * 0.6, [[0, 'hkRo', i ? 0.56 : 0.46, i ? 'lin' : 'in']], { wt: 6, str: 0.6, body: true, roll: i })),
    tail: [[0.6, 'hkRoH', 0.58, 'out'], [0.9, 'hkUp', 0.28], [1.3, 'idle', 0.38, 'out']], end: 1.3,
  },
  hkGrasp: {
    name: 'Grasp', who: 'hoard', reach: 96, delay: 0.9,
    lead: [[0.72, 'hkWalk', 0.72, 'lin'], [1, 'hkGrW', 0.26], [1.12, 'hkGrW', 0]],
    blows: [hkB(1.25, [[0, 'hkGr', 0.1, 'in'], [0.22, 'hkGrE', 0.18, 'out']], { wt: 4, str: 0.55, body: true, grasp: true })],
    tail: [[0.5, 'hkGrE', 0], [1.1, 'hkWalkB', 0.58, 'lin'], [1.45, 'idle', 0.35, 'out']], end: 1.45,
  },
  hkShare: {
    name: 'The Dragon\'s Share', who: 'hoard', ranged: true, spread: 'row', delay: 1.9, ownClock: true, signature: true, ult: true, plan: (F, a) => hkSharePlan(F, a),
    lead: [[0.8, 'hkShW', 0.75], [1.3, 'hkShW', 0], [1.55, 'hkSh', 0.24, 'in']],
    blows: Array.from({ length: 6 }, (_, i) => hkB(2.1 + i * 0.5, i ? [] : [[0, 'hkSh', 0]], i < 3 ? { wt: 5, str: 0.45, share: i, gold: HK_PIECE } : { wt: 10, str: 0.75, mag: 0.4, el: 'fire', big: true, fall: i - 3 })),
    tail: [[0.8, 'hkShE', 0.5], [1.6, 'hkShE', 0], [2.3, 'idle', 0.65, 'out']], end: 2.35,
  },
});
function hkTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
// the wave along the row (nearest it first), then the dragon: down on the one at the back, and breaking over the other two
function hkSharePlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), far = row.slice().sort((p, q) => p.y - q.y), near = far.slice().sort((p, q) => q.x - p.x), B = []; near.forEach((u, i) => { const b = a.blows[i]; b.tgt = u; b.L = a.t0 + 2.1 + i * 0.5; B.push(b); }); a.hkRise = B[n - 1].L + 0.7;
  const Z = a.hkRise + 2.5; far.forEach((u, i) => { const b = a.blows[3 + i]; b.tgt = u; b.L = Z + i * 0.42; b.def = Object.assign({}, b.def, { keys: i ? [] : [[-2.4, 'hkShW', 0.6], [-1.75, 'hkShR', 0.4], [-0.42, 'hkShR', 0], [0, 'hkShB', 0.3, 'in']] }); B.push(b); }); B.forEach((b, i) => { b.i = i; }); a.blows = B; a.target = B[0].tgt; a.hkFall = Z;
}

// ---------------------------------------------------------------- its mind
// Treasure and the swords while it is whole; the heavy ones once it is open. With the swords out it calls them back within two turns.
function hkAi(F, u) {
  const m = u.mem; m.n = (m.n || 0) + 1; const go = id => { m.last2 = m.last; m.last = id; return id; }, low = u.hp <= u.hpMax * 0.6;
  if (m.n === 1) return go('hkToss'); if (low && (m.sh == null || m.n - m.sh >= 5)) { m.sh = m.n; return go('hkShare'); }
  if (u.hkBlades) { m.bl = (m.bl || 0) + 1; if (m.bl >= 2 || F.rng() < 0.45) { m.bl = 0; return go('hkCall'); } }
  const T = ['hkToss', 'hkCrown', 'hkSlide'], H = ['hkIdol', 'hkMelt', 'hkRoll'].concat(u.hkHalf ? ['hkGrasp'] : []), L = (F.rng() < (u.hkHalf ? 0.3 : 0.55) ? T : H).concat(u.hkBlades || m.last === 'hkCall' ? [] : ['hkBlades']), ids = L.filter(q => q !== m.last && q !== m.last2); return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.hoard = { name: 'The Hoard Keeper', art: 'hoard', elite: true, hp: 10800, stats: { str: 132, mag: 120, def: 38, res: 20, spd: 18 }, stagger: 60, weak: ['storm'], resist: ['fire'],
  moves: ['hkToss', 'hkBlades', 'hkCall', 'hkSlide', 'hkIdol', 'hkMelt', 'hkCrown', 'hkRoll', 'hkGrasp', 'hkShare'], ai: hkAi };
FIGHTS.hoard = { name: 'The Hoard Keeper', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hoard', x: 462, y: FIGHT_Y }] };
FIGHTS.hoardHalf = Object.assign({}, FIGHTS.hoard, { name: 'The Hoard Keeper, split open', hkHalf: true });
FIGHTS.hoardOut = Object.assign({}, FIGHTS.hoard, { name: 'The Hoard Keeper, its swords out', hkOut: true });
if (typeof withParty === 'function') for (const k of ['hoard', 'hoardHalf', 'hoardOut']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.hoard = true;

// ---------------------------------------------------------------- finders keepers, in the engine (wrapped, not edited)
function hkOpen(F, u) { if (u.hkHalf) return; u.hkHalf = true; u.st.def = Math.max(0, u.st.def - 12); u.st.spd += 7; }
const hkSpots = F => F.living('hero').map(u => ({ x: u.x - 38, y: u.y + 3 }));
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(hkIs); if (u) { F.hkGold = 0; F.hkCaught = 0; if (def.hkHalf) { u.hp = Math.round(u.hpMax * 0.49); hkOpen(F, u); } if (def.hkOut) u.hkBlades = hkSpots(F); } return F; };
  const heal = (F, u, k) => { const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * k)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, r = fr0(F, a, b), u = a.actor;
    if (hkIs(u) && !u.down) {
      if (b.def.gold) { if (b.grade === 'clean') { const n = Math.min(b.def.gold, HK_MAX - (F.hkGold || 0)); F.hkCaught = (F.hkCaught || 0) + 1; F.hkGold = (F.hkGold || 0) + Math.max(0, n); fightEmit(F, 'hkCatch', { unit: t, from: u, n: Math.max(0, n), caught: F.hkCaught }); } else if (b.grade !== 'good') { heal(F, u, HK_HEAL); fightEmit(F, 'hkRollBack', { unit: u, from: t }); } }
      if (b.def.grasp && b.grade !== 'clean' && b.grade !== 'good') { F.hkLost = (F.hkLost || 0) + 15; heal(F, u, 0.02); fightEmit(F, 'hkRollBack', { unit: u, from: t, n: 5 }); }
      if (b.def.blade != null) (u.hkNew || (u.hkNew = [])).push({ x: t.x - 38, y: t.y + 3 });
    }
    if (hkIs(t) && a.actor.side === 'hero' && !t.down && !t.hkHalf && t.hp <= t.hpMax / 2) { hkOpen(F, t); fightEmit(F, 'hkSplit', { unit: t }); } return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor; if (hkIs(u)) { if (a.id === 'hkBlades') { u.hkBlades = u.hkNew || hkSpots(F); u.hkNew = null; } if (a.id === 'hkCall') u.hkBlades = null; } return fe0(F); };
}
// the run's side of it: what the party kept, less what was taken (js/run.js adds it to the gold), and the extra item after three catches
const hkPurse = F => (F && F.units && F.units.some(hkIs) ? (F.hkGold || 0) - (F.hkLost || 0) : 0), hkExtra = F => !!(F && F.units && F.units.some(hkIs) && (F.hkCaught || 0) >= 3);

function hkExtraDrop(D, r) { const L = (DROPS_OF.hoard || []).slice(), k = r(), id = L[k < 0.55 ? 0 : k < 0.88 ? 1 : 2], h = id && D.items.find(i => i[0] === id); if (h) h[1]++; else if (id) D.items.push([id, 1]); }

// ---------------------------------------------------------------- its icons and words (main.js unitStatuses asks hkStatuses)
function hkStatuses(F, u, add) { if (u.down || !hkIs(u)) return; add('hkTreasure', F.hkCaught ? { n: Math.min(9, F.hkCaught) } : undefined); if (u.hkBlades) add('hkOut'); if (u.hkHalf) add('hkSplit'); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'hkTreasure', name: 'Treasure', icon: 'hkTreasure', short: 'Block its treasure perfectly to keep it. The number is how many you have caught.', full: 'Coin Toss, Crown and The Dragon\'s Share throw treasure. A perfect block catches a piece: 6 gold, or 20 for the crown, up to 60 in one fight. After three catches it drops one more item when you win. If a piece hits you, it goes back to the Hoard Keeper and heals it 1%.' },
  { id: 'hkOut', name: 'Swords Out', icon: 'hkOut', short: 'Its swords are in the ground behind you. It can call them back.', full: 'The swords from its back are standing in the ground behind your party. Called Back pulls them home, and they hit each of you from behind on the way.' },
  { id: 'hkSplit', name: 'Split Shell', icon: 'hkSplit', short: 'Its shell has cracked open. Lower DEF, but it is faster.', full: 'At half health the shell splits. It loses 12 DEF and gains 7 SPD, and it can use Grasp, which takes 15 gold and heals it 2%.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.oldCoin = { name: 'Old Coin', rar: 1, kind: 'part', from: 'hoard' }; ITEMS.meltedCup = { name: 'Melted Cup', rar: 2, kind: 'part', from: 'hoard' }; ITEMS.goldHorn = { name: 'Gold Horn Tip', rar: 3, kind: 'part', from: 'hoard' }; DROPS_OF.hoard = ['oldCoin', 'meltedCup', 'goldHorn'];
}
