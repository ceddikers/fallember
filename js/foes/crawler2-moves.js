'use strict';
// THE MINE CRAWLER: THE ORE TAIL (plan 30, docs/plan/30-enemy-audit.md 5.2, "Mine Crawler: the ore tail"). Its rule, its
// mind, what it drops and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks
// is js/foes/crawler2-fx.js.
//
// A part you can break. The ore crusted on the end of its tail is a club: Ore Whip swings it, and Coil and Lash brings
// the whole length down with it on the third blow. Break its stagger and the ore cracks off and falls to the floor:
//  - from then it has no Ore Whip (it bites, rushes, spits or drops instead);
//  - its Coil and Lash is two blows instead of three (the club's smash is gone);
//  - and the fight drops extra ore for the forge: the stone and iron the smith works (2 Runed Stone, and a chance of an
//    Iron Band), on top of its usual drops.
// The question: spend stagger to take its best weapon off it, with a prize for doing it.

const OT_DROP = { stone: ['runedStone', 2], iron: ['ironBand', 1, 0.3] };
const otOn = u => !!(u && u.kind === 'crawler' && u.ore !== false && !u.down);
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    for (const u of F.units) if (u.kind === 'crawler') {
      u.ore = !def.otBare;
      if (def.otBreak) u.stag = Math.max(0, u.stagMax - def.otBreak);
    }
    return F;
  };
}
// the break knocks the ore off
function otCrack(F, u) {
  u.ore = false; u.oreOff = true; u.oreGoneT = F.t;
  fightEmit(F, 'otCrack', { unit: u });
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    for (const u of F.units) if (u.kind === 'crawler' && u.ore && u.broken && !u.down) otCrack(F, u);
    return r;
  };
}
// its mind: with the club gone, no Ore Whip; it reaches for its other moves instead
{
  const ai0 = KITS.crawler.ai;
  KITS.crawler.ai = function (F, u) {
    const id = ai0(F, u);
    if (u.ore !== false || id !== 'mcWhip') return id;
    const L = ['mcRush', 'mcFlurry', 'mcLash', 'mcSpit', 'mcDrop', 'mcRush'];
    return L[Math.floor(F.rng() * L.length)];
  };
}
// Coil and Lash without the club: the two blows of the body, and no third
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.kind === 'crawler' && actor.ore === false && moveId === 'mcWhip') moveId = 'mcRush';          // (a forced Whip, as a learned pick might be)
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && actor.kind === 'crawler' && actor.ore === false && moveId === 'mcLash' && a.blows.length > 2) a.blows = a.blows.slice(0, 2);
    return r;
  };
}
// the extra ore, for each Crawler whose ore was knocked off (items.js dropsFor; it isn't loaded in Node before this file)
if (typeof dropsFor === 'function') {
  const df0 = dropsFor;
  dropsFor = function (r, units, kind, untouched, have) {
    const D = df0(r, units, kind, untouched, have);
    const off = units.filter(u => u.oreOff).length;
    if (!off) return D;
    const pile = {}; for (const [id, n] of D.items) pile[id] = n;
    for (let i = 0; i < off; i++) {
      pile[OT_DROP.stone[0]] = (pile[OT_DROP.stone[0]] || 0) + OT_DROP.stone[1];
      if (r() < OT_DROP.iron[2]) pile[OT_DROP.iron[0]] = (pile[OT_DROP.iron[0]] || 0) + OT_DROP.iron[1];
    }
    return Object.assign({}, D, { items: itemList(pile) });
  };
}
KITS.crawler.oreTail = true;
// test fights: its stagger two short of a break (a clean blow knocks the ore off; film with &first=hero), and one bare
FIGHTS.otBreak = Object.assign({}, FIGHTS.crawler, { name: 'Ore Tail', otBreak: 2 });
FIGHTS.otBare = Object.assign({}, FIGHTS.crawler, { name: 'Ore Tail (gone)', otBare: true });

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks otAuto)
// Break its tail: while the ore is on, filling its stagger is worth more than the damage (its best blows go with the
// ore, and the forge gets the ore), the more so the nearer the break.
function otAuto(F, u, id, m, t) {
  if (!otOn(t) || t.broken || !t.stagMax || m.ally) return 0;
  const weak = (m.el && (KITS.crawler.weak || []).includes(m.el)) ? 2 : 1;
  const fill = (m.blows || []).reduce((n, b) => n + (b.beat || b.heal ? 0 : b.wt || 0), 0) * weak;
  if (!fill) return 0;
  const left = Math.max(1, t.stagMax - t.stag);
  return Math.min(1, fill / left) * (90 + autoThreat(F, t) * 0.8) + (fill >= left ? 120 : 0);
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks otStatuses)
function otStatuses(F, u, add) { if (otOn(u)) add('oreTail'); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'oreTail', name: 'Ore Tail', icon: 'oreTail', short: 'Its tail is a club of ore. Breaking it knocks the ore off: no Ore Whip, a weaker Coil and Lash, and ore for the forge.',
    full: 'A Mine Crawler\'s tail end is crusted with ore, and it swings the tail like a club. Breaking the crawler cracks the ore off. After that it cannot use Ore Whip, its Coil and Lash hits two times instead of three, and the fight drops 2 extra Runed Stones, and sometimes an Iron Band.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
function otIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.oreTail) return;
  STATUS_ART.oreTail = { pal: { a: '#f4e8b4', b: '#b09c7c', c: '#6e5e48', d: '#2a221a' }, rows: ['..ab...', '.abba..', 'abbcba.', 'bbcbccd', '.bccdcd', '..cddd.', '.......'] };
}
otIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', otIcons);
