'use strict';
// THE STEPPE'S GEAR (plan 27 step 14; built 2026-12-13): what js/weapons-ash.js's ten weapons do in a fight, three coats,
// three charms, where their blueprints and the Dragon's Coal come from, and the rules of the ash trader's two bottles.
// (His Spare Whetstone, the plan's fourth charm, is js/rival2-story.js's.) Each effect is a mod read off its wearer,
// wrapped round the engine here. Two changed from the plan: the Pinion Bow's second mark is a third arrow on her basic
// shot (one more release to time, the same as her others), and the Scale Vest puts a burning place out instead of halving it.

Object.assign(FIGHT_MODS, {
  burnLonger: 0,      // Herder's Edge: turns added to a Burn he lays
  kindleBurn: 0,      // Hollowbrand: more Burn for each cut in time while Kindled
  stormMark: 0,       // Glass Folio: her storm spells mark; the next spell on that enemy deals this much more
  parrySpark: 0,      // Wirepoint: the share of a blow a perfect parry sends back
  markBurn: 0,        // Coal Needle: Burn laid when his Marks are spent
  chargeStag: 1,      // Ramhorn Bow: multiplies the stagger of a clean full draw
  secondMark: 0,      // Pinion Bow: a third arrow on her basic shot, this strong
  songGround: 0,      // Storm Lamp: Static her songs take off each fighter
  healRegen: 0,       // Hearth Lantern: turns of Regen her heals leave
  placeLess: 0,       // Scale Vest: 1, a burning place goes out after a turn; 2, it never lights
  noBlind: 0,         // Clay Mask: 1, can't be Blinded; 2, nor Silenced
  kinMore: 0,         // Jackal's Eye: the Kindle gauge fills this much faster
});
MOD_KIND.chargeStag = 'mul';
const ASH_GEAR = {
  ashCoat:   { name: 'Ash Coat', slot: 'armor', rar: 3, stat: { hp: 150, def: 14, res: 10 },
    fx: { burnLess: 0.5 }, text: 'Burn hurts the wearer half as much.', fx5: { burnLess: 0.75 }, text5: 'Burn hurts the wearer a quarter as much.',
    needs: [['burntCloth', 4], ['singedPelt', 3], ['maskShard', 1]], embers: 200 },
  waxCoat:   { name: 'Wax Coat', slot: 'armor', rar: 3, stat: { hp: 130, def: 10, res: 18 },
    fx: { grounded: 1 }, text: "The wearer can't have more than 2 Static, so it never Stuns them.", fx5: { grounded: 2 }, text5: "The wearer can't have more than 1 Static, so it never Stuns them.",
    needs: [['chargedWool', 4], ['glassEye', 1], ['wireTail', 2]], embers: 200 },
  scaleVest: { name: 'Scale Vest', slot: 'armor', rar: 3, stat: { hp: 160, def: 24 },
    fx: { placeLess: 1 }, text: 'A burning place under the wearer goes out after 1 turn.', fx5: { placeLess: 2 }, text5: "Burning places can't light under the wearer.",
    needs: [['softScale', 4], ['stovePlate', 3], ['milkFang', 1]], embers: 200 },
  clayMask:  { name: 'Clay Mask', slot: 'charm', rar: 3, stat: { res: 12, hp: 50 },
    fx: { noBlind: 1 }, text: "The wearer can't be Blinded.", fx5: { noBlind: 2 }, text5: "The wearer can't be Blinded or Silenced.",
    needs: [['maskShard', 2], ['burntCloth', 3]], embers: 160 },
  glassFork: { name: 'Glass Fork', slot: 'charm', rar: 3, stat: { spd: 4, crit: 4 },
    fx: { boltMore: 0.5 }, text: 'Static the wearer throws back hits 50% harder.', fx5: { boltMore: 1 }, text5: 'Static the wearer throws back hits twice as hard.',
    needs: [['caughtBolt', 1], ['copperWire', 3]], embers: 180 },
  jackalEye: { name: "Jackal's Eye", slot: 'charm', rar: 3, stat: { str: 8, mag: 8 },
    fx: { kinMore: 0.25 }, text: "The wearer's Kindle gauge fills 25% faster.", fx5: { kinMore: 0.5 }, text5: "The wearer's Kindle gauge fills 50% faster.",
    needs: [['emberEye', 1], ['coalTooth', 2]], embers: 180 },
};
Object.assign(GEAR, ASH_GEAR);
for (const id in ASH_GEAR) ITEMS['bp_' + id] = { name: 'Blueprint: ' + ASH_GEAR[id].name, rar: ASH_GEAR[id].rar, kind: 'print', gear: id };
// (two of the weapons say what they now do)
Object.assign(GEAR.hollowbrand, { text: 'While he is Kindled, each cut in time puts 1 more Burn on the enemy.', text5: 'While he is Kindled, each cut in time puts 2 more Burn on the enemy.' });
Object.assign(GEAR.pinionBow, { fx: { secondMark: 1 }, text: 'Her basic attack shoots a third arrow.', fx5: { secondMark: 1.5 }, text5: 'Her basic attack shoots a third arrow, and it hits 50% harder.' });
Object.assign(GEAR.glassFolio, { text: 'Her storm spells mark the enemy. Her next spell on it deals 25% more.', text5: 'Her storm spells mark the enemy. Her next spell on it deals 40% more.' });
Object.assign(GEAR.ramhornBow, { text: 'Her clean shots fill the stagger bar 30% more.', text5: 'Her clean shots fill the stagger bar 50% more.' });

// ---------------------------------------------------------------- where they come from
// Their blueprints drop only on the steppe, and there they come up first. Hollowbrand and the other Dragon's Coal pieces
// can only be learned from a boss. The dragon leaves a Dragon's Coal every time.
const ASH_PRINTS = Object.keys(ASH_WEAPONS).concat(Object.keys(ASH_GEAR));
{
  const pp0 = printPool, df0 = dropsFor;
  printPool = function (tier, have) {
    const here = typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' && areaOf(Run.s) === 2, L = pp0(tier, have);
    const own = L.filter(id => ASH_PRINTS.includes(id)), rest = L.filter(id => !ASH_PRINTS.includes(id));
    return here && own.length && tier !== 'normal' ? own : rest;
  };
  dropsFor = function (r, units, kind, untouched, have) {
    const D = df0(r, units, kind, untouched, have);
    if (kind === 'boss' && units.some(u => u.kind === 'blackSun')) { const p = Object.fromEntries(D.items); p.dragonCoal = (p.dragonCoal || 0) + 1; D.items = itemList(p); }
    return D;
  };
}

// ---------------------------------------------------------------- what they do
const gaM = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0;
{
  // Herder's Edge, Clay Mask
  const fa0 = fightAfflict;
  fightAfflict = function (F, u, id, o = {}) {
    if (id === 'burn' && u && u.side === 'enemy' && o.by && gaM(o.by, 'burnLonger')) o = Object.assign({}, o, { n: (o.n || FX.burn.n) + gaM(o.by, 'burnLonger') });
    return fa0(F, u, id, o);
  };
  const fb0 = fxBlocked;
  fxBlocked = function (u, id) { const n = gaM(u, 'noBlind'); return (id === 'blind' && n >= 1) || (id === 'silence' && n >= 2) ? 'immune' : fb0(u, id); };
  // Jackal's Eye
  const kg0 = fightKindleGain;
  fightKindleGain = function (F, u, n) { return kg0(F, u, n * (1 + gaM(u, 'kinMore'))); };
  // Scale Vest
  const bp0 = burnPlace;
  burnPlace = function (F, u, by) { const k = gaM(u, 'placeLess'); if (k >= 2) return; bp0(F, u, by); if (k && u.place) u.place.n = 1; };
  // Pinion Bow: her basic shot with one more arrow, drawn and let go like the second
  let pin = null;
  const pinShot3 = k => {
    const m = MOVES.bowShot, b2 = m.blows[m.blows.length - 1];
    if (!pin || pin.from !== m || pin.k !== k) pin = { from: m, k, move: Object.assign({}, m, { blows: m.blows.concat([Object.assign({}, b2, { at: b2.at + 1.06, str: 1.1 * k, wt: 6 })]) }) };
    return pin.move;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const k = moveId === 'bowShot' && gaM(actor, 'secondMark'); if (!k) return fs0(F, actor, moveId, target);
    const m = MOVES.bowShot, p = pinShot3(k);
    MOVES.bowShot = p; try { return fs0(F, actor, moveId, target); } finally { MOVES.bowShot = m; }
  };
  // Glass Folio: the spell being worked out now, and whom its mark is on
  let glass = null;
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, glass && from === glass.by && to === glass.on ? mul * (1 + glass.k) : mul, K); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = a.actor, m = a.move, T = a.target, hero = u.side === 'hero', inTime = b.grade === 'clean' || b.grade === 'good', tmp = [];
    const lend = (q, k, v) => { tmp.push([q, k, q.mods[k]]); q.mods[k] = v; };
    const spell = hero && m.kind === 'cast' && gaM(u, 'stormMark');
    if (spell && T && T.glassMark && T.glassMark.act !== a) { glass = { by: u, on: T, k: T.glassMark.k }; a.glassUsed = T; }
    if (hero && b.input === 'hold' && b.grade === 'clean' && gaM(u, 'chargeStag') > 1) lend(u, 'stagMul', (u.mods.stagMul || 1) * u.mods.chargeStag);
    if (!hero && T && b.key === 'act' && b.grade === 'clean' && gaM(T, 'parrySpark')) lend(T, 'thorn', (T.mods.thorn || 0) + T.mods.parrySpark);
    let r;
    try { r = fr0(F, a, b); } finally { glass = null; for (const [q, k, v] of tmp) q.mods[k] = v; }
    if (!hero) return r;
    const foe = b.struckU || T;
    if (spell && inTime && !b.def.beat && b.dmg > 0 && (b.def.el || m.el) === 'storm' && foe && foe.side === 'enemy' && !foe.down) foe.glassMark = { act: a, k: spell };
    if (gaM(u, 'kindleBurn') && u.kindled && inTime && !b.def.beat && b.dmg > 0 && foe && foe.side === 'enemy' && !foe.down) {
      for (let i = 0; i < gaM(u, 'kindleBurn'); i++) fightAfflict(F, foe, 'burn', { by: u });
      fightBoonOnce(F, a, u, 'kindleBurn');
    }
    if (gaM(u, 'markBurn') && a.spent && !a.markBurned) {
      a.markBurned = true;
      if (foe && !foe.down) {
        for (let i = 0; i < gaM(u, 'markBurn'); i++) fightAfflict(F, foe, 'burn', { by: u });
        fightBoonOnce(F, a, u, 'markBurn');
      }
    }
    if (gaM(u, 'songGround') && m.song && b.i === a.blows.length - 1) for (const h of F.living('hero')) if (h.static > 0) { h.static = Math.max(0, h.static - gaM(u, 'songGround')); fightEmit(F, 'fxEnd', { unit: h, id: 'static', how: 'cure' }); }
    if (gaM(u, 'healRegen') && !(b.def.partner && a.partner)) {
      const all = b.def.healParty || (b.def.heal && fightKin(u) && fightKin(u).party);
      if (all || b.def.heal) for (const h of all ? F.living('hero') : [T]) {
        if (gaM(u, 'hearthWard') && fxHas(h, 'regen')) GearPassives.ward(F, u, h, u.mods.hearthWard);
        fightAfflict(F, h, 'regen', { n: gaM(u, 'healRegen'), by: u });
        fightBoonOnce(F, a, u, 'healRegen');
      }
    }
    return r;
  };
  // (the mark is gone once a spell has used it, unless that spell was a storm one and laid a new one)
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act, g = a.glassUsed; if (g && g.glassMark && g.glassMark.act !== a) g.glassMark = null; return fe0(F); };
}
// the mark, with the enemy's other effects
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'glassMark', name: 'Glass Mark', icon: 'glassMark', short: "Sophie's next spell on it deals more damage.", full: "The Glass Folio's storm spells leave this on an enemy. Sophie's next spell on that enemy deals 25% more damage (40% at +5) and uses the mark up." };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
if (typeof STATUS_ART !== 'undefined') STATUS_ART.glassMark = { pal: { a: '#ffffff', b: '#c8dcff', c: '#7a9ae8', d: '#34488a' }, rows: ['...bb...', '..bab...', '.bacb...', 'baacbbb.', '.bbbacb.', '...bcb..', '...bd...', '...d....'] };
if (typeof unitStatuses === 'function') {
  const us0 = unitStatuses;
  unitStatuses = function (F, u) {
    const L = us0(F, u);
    if (u.glassMark && !u.down) { const G = GLOSS.glassMark; glossMet('glassMark'); L.push({ id: 'glassMark', icon: G.icon, n: 0, name: G.name, desc: G.short, unit: G.unit }); }
    return L;
  };
}
