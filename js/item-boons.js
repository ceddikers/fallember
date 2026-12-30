'use strict';
// ITEMS THAT GET BETTER (docs/plan/106-items-every-fight.md; 2026-12-31). The user: "make it so that items refresh each combat but its like
// 2 of each - boons and equipment could improve? some boons could be consumable item buffs/like amount or strengths".
// Every fight starts with 2 of each item (POUCH_START, js/moves.js). What is here raises how many, how strong they are, or what they do:
//   boons      Deep Pockets, Last Drop, One for Me, Home Recipe, Bad Medicine, Empties
//              (and two that were there: Open Pouch, js/boons37.js, and Room in the Boat, js/area5-gear.js)
//   equipment  Bandolier, Medicine Bag, Hip Flask, Medic Coat
// The rules run in node too. What they look like is further down.

Object.assign(FIGHT_MODS, {
  bagMore: 0,         // this many more of each item at the start of a fight (Deep Pockets, Bandolier; Travel Light: 1 less)
  itemLast: 0,        // Last Drop: the last item of each kind in a fight counts twice
  itemShare: 0,       // One for Me: an item they use on an ally works on them too
  itemRecipe: 0,      // Home Recipe: every item used makes items this much stronger for the rest of the run
  itemFoe: 0,         // Bad Medicine: items can be used on enemies
  itemEmpty: 0,       // Empties: every 2nd item used, the bottles are thrown at all enemies for this many times the user's STR or MAG
  itemAll: 0,         // Room in the Boat: the first item of each fight works on every active ally
  openPouch: 0,       // Open Pouch: using an item doesn't end the turn, once a turn
  itemMine: 0,        // Medicine Bag: the wearer's items are this much stronger
  itemFree: 0,        // Bandolier at +5: the wearer's first item each fight doesn't end their turn
  itemRaise: 0,       // Medic Coat: Rising Ash used by the wearer revives with this much HP, and that ally acts next
  flask: 0,           // Hip Flask: below FLASK_AT, a Potion is used on the wearer by itself, this many times a fight
});
const RECIPE_TOP = 0.6, FLASK_AT = 0.3, EMPTY_EVERY = 2;
if (typeof PARTY_MODS !== 'undefined') PARTY_MODS.push('bagMore');

// ---------------------------------------------------------------- how strong an item is
const itemRecipe = F => (!F.mods.itemRecipe ? 0 : Math.min(RECIPE_TOP, F.mods.itemRecipe * (F.recipe != null ? F.recipe : (typeof Run !== 'undefined' && Run.s && Run.s.recipe) || 0)));
// is it the last of its kind (before it is used: 1 left)
const itemIsLast = (F, id) => !!F.mods.itemLast && ((fightPouch(F) || {})[id] || 0) === 1;
function itemPower(F, u, id, last) { return (1 + itemRecipe(F) + (u && u.side === 'hero' ? modsOf(F, u).itemMine || 0 : 0)) * (last ? 2 : 1); }
// do something with the item as strong as it is in these hands
function itemWith(F, u, id, last, fn) {
  const I = POUCH[id], k = itemPower(F, u, id, last), was = { heal: I.heal, focus: I.focus, raise: I.raise }, up = I.raise && u && u.side === 'hero' ? modsOf(F, u).itemRaise || 0 : 0;
  if (I.heal) I.heal = Math.min(1, I.heal * k); if (I.focus) I.focus = Math.round(I.focus * k); if (I.raise) I.raise = Math.min(1, Math.max(I.raise, up) * k);
  try { return fn(I); } finally { for (const q in was) if (was[q] !== undefined) I[q] = was[q]; }
}
// can it be used on this enemy (Bad Medicine)
const itemFoeOk = (F, id, u) => !!(F && F.mods.itemFoe && u && u.side === 'enemy' && !u.down && !u.off && ITEM_FOE[id]);
// would an item cost this fighter no turn right now
const itemFreeBy = (F, u) => { if (!u || u.side !== 'hero') return null; const M = modsOf(F, u); return F.mods.openPouch && !u.opUsed ? 'openPouch' : F.mods.handsFull && !u.hfUsed ? 'handsFull' : M.itemFree && (u.ifUsed || 0) < M.itemFree ? 'itemFree' : null; };
// what each item does to an enemy
const ITEM_FOE = {
  potion:  { says: 'Poison', go: (F, t, u) => { fightAfflict(F, t, 'poison', { by: u }); } },
  draught: { says: 'delays its turn', go: (F, t, u) => { const q = fightPush(F, t, 0.45); if (q.n > 0) fightEmit(F, 'a4Push', { tempo: q, unit: t, from: u }); } },
  clear:   { says: 'Vulnerable, effects off', go: (F, t, u) => { itemStrip(F, t); fightAfflict(F, t, 'vuln', { n: 2, by: u }); } },
  ash:     { says: 'Burn and Blind', go: (F, t, u) => { fightAfflict(F, t, 'burn', { by: u }); fightAfflict(F, t, 'burn', { by: u }); fightAfflict(F, t, 'blind', { by: u }); } },
  honey:   { says: 'delays its turn a lot', go: (F, t, u) => { const q = fightPush(F, t, 0.7); if (q.n > 0) fightEmit(F, 'a4Push', { tempo: q, unit: t, from: u }); } },
  rain:    { says: 'Weakened', go: (F, t, u) => { fightAfflict(F, t, 'weak', { by: u }); } },
  pin:     { says: 'Paralyze', go: (F, t, u) => { fightAfflict(F, t, 'paralyze', { by: u }); } },
};
function itemStrip(F, t) {
  if (t.haste > 0) t.haste = 0; if (t.bless) t.bless = 0;
  for (const id of Object.keys(t.fx || {})) if (FX[id] && !FX[id].bad) { delete t.fx[id]; fightEmit(F, 'fxEnd', { unit: t, id, how: 'cure' }); }
}
// what is said and shown of it waits until the bottle is there
const itemLate = (F, n, by) => { for (let i = n; i < F.events.length; i++) F.events[i].t += by; };
// an item was used, by hand or by the flask: the count, and what it sets off
function itemUsed(F, u, t) {
  F.itemN = (F.itemN || 0) + 1;
  if (F.mods.itemRecipe) { const k0 = itemRecipe(F); F.recipe = (F.recipe != null ? F.recipe : (typeof Run !== 'undefined' && Run.s && Run.s.recipe) || 0) + 1; if (itemRecipe(F) > k0) fightBoon(F, t && t.side === 'hero' ? t : u, 'itemRecipe'); }
  if (F.mods.itemEmpty && F.itemN % EMPTY_EVERY === 0) {
    const n = F.mods.itemEmpty * Math.max(u.st.str, u.st.mag) * DMG_K, hits = [], n0 = F.events.length;
    for (const o of F.living('enemy').filter(q => !q.off)) { const h = Object.assign({ unit: o }, sigHit(F, o, n * (1 - SPREAD + 2 * SPREAD * F.spreadRng()))); if (!o.down) fightAfflict(F, o, 'vuln', { n: 1, by: u }); hits.push(h); }
    itemLate(F, n0, 0.7);
    if (hits.length) { fightEmit(F, 'boonHit', { unit: hits[0].unit, from: u, kind: 'itemEmpty', hits, dmg: hits[0].dmg }); fightBoon(F, u, 'itemEmpty'); return true; }
  }
  return false;
}
{
  // ---- it lands
  const I0 = fightItem; fightItem = function (F, a) {
    const u = a.actor, id = a.item, t = a.target, self = this;
    if (!u || u.side !== 'hero' || !t) return I0.apply(self, arguments);
    const last = !!F.mods.itemLast && ((fightPouch(F) || {})[id] || 0) === 0, M = modsOf(F, u), I = POUCH[id], also = [];
    const use = h => itemWith(F, u, id, last, () => I0.call(self, F, h === t ? a : Object.assign({}, a, { target: h })));
    let out;
    if (t.side === 'enemy') { out = { id, unit: t, foe: true }; if (!t.down) { const n0 = F.events.length; ITEM_FOE[id].go(F, t, u); if (last) ITEM_FOE[id].go(F, t, u); itemLate(F, n0, 0.3); } fightBoon(F, u, 'itemFoe'); }
    else {
      const was = t.down; out = use(t);
      if (out.raised && was && M.itemRaise) { t.next = F.now + 0.001; fightBoon(F, u, 'itemRaise'); }
      let who = [];
      if (F.mods.itemAll && !F.itemAllUsed) { F.itemAllUsed = true; who = F.units.filter(h => h.side === 'hero' && h !== t && pouchFits(id, h)); if (who.length) fightBoon(F, null, 'itemAll'); }
      else if (last && I.cleanse) who = F.living('hero').filter(h => h !== t);
      for (const h of who) also.push(use(h));
      if (M.itemShare && t !== u && !who.includes(u) && !u.down && !I.unburn) {
        const o = I.raise ? itemWith(F, u, id, last, J => { const heal = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * J.raise)); u.hp += heal; return { id, unit: u, heal }; }) : use(u);
        o.mine = true; also.push(o); fightBoon(F, u, 'itemShare');
      }
    }
    if (last) { out.last = true; fightBoon(F, t.side === 'hero' ? t : u, 'itemLast'); }
    if (itemPower(F, u, id, last) > 1.2 && !out.foe) out.strong = true;
    if (also.length) fightEmit(F, 'boonHit', { unit: also[0].unit, from: u, kind: 'itemAlso', also });
    if (M.itemMine && !out.foe && (out.heal || out.focus)) fightBoon(F, u, 'itemMine');
    if (itemUsed(F, u, t)) a.tailLate = (a.tailLate || 0) + 0.55; else if (also.length) a.tailLate = (a.tailLate || 0) + 0.15;
    return out;
  };
  // ---- it costs no turn
  const S0 = fightStart; fightStart = function (F, u, id) {
    const by = id === 'useItem' ? itemFreeBy(F, u) : null, hf = u && u.hfUsed; if (by && by !== 'handsFull') u.hfUsed = true;          // (Hands Full, js/juggler-gifts.js, is kept for when this one is used up)
    const r = S0.apply(this, arguments), a = F.act;
    if (by && by !== 'handsFull') { u.hfUsed = hf; if (a && a.actor === u) { a.free = a.hasted = true; a.itemFree = by; if (by === 'openPouch') u.opUsed = true; else u.ifUsed = (u.ifUsed || 0) + 1; } }
    return r;
  };
  const E0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor;
    if (u && !a.counter) for (const h of F.units.concat(F.bench || [])) if (h.opUsed && (h !== u || !a.itemFree && !a.hfFree)) h.opUsed = false;
    if (u && a.itemFree && !u.down) { u.next = F.now; fightBoon(F, u, a.itemFree); }
    return E0.apply(this, arguments);
  };
  // ---- the Hip Flask
  const H0 = fightHurt; fightHurt = function (F, u) {
    const hp0 = u.hp, r = H0.apply(this, arguments);
    if (u.side === 'hero' && u.hp > 0 && !u.down && u.hp < hp0 && u.hp < u.hpMax * FLASK_AT && !F.over) {
      const n = modsOf(F, u).flask || 0, P = n > (u.flaskN || 0) && fightPouch(F);
      if (P && P.potion > 0) {
        u.flaskN = (u.flaskN || 0) + 1; const last = itemIsLast(F, 'potion'); P.potion--; (F.used = F.used || {}).potion = (F.used.potion || 0) + 1;
        const heal = itemWith(F, u, 'potion', last, I => Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * I.heal))); u.hp += heal;
        fightEmit(F, 'boonHit', { unit: u, from: u, kind: 'itemAlso', late: 0.4, also: [{ id: 'potion', unit: u, heal, last }] }); fightBoon(F, u, 'flask'); itemUsed(F, u, u);
        // (2026-12-31) at the start of a turn (Poison, Burn, Bleeding) nobody else looks whether the bottles of Empties took the last enemy
        if (!F.act && !F.over && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
      }
    }
    return r;
  };
  // ---- the auto fighter: a stronger item is worth more, and one that costs no turn is worth using early
  if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) {
    const L = O0.apply(this, arguments), u = F.turn; if (!u || u.side !== 'hero') return L;
    for (const o of L) if (o.cmd === 'item' && POUCH[o.item].heal) o.v *= itemPower(F, u, o.item, itemIsLast(F, o.item));
    // what this turn is worth without an item, and an item that costs no turn: before everything else
    const free = itemFreeBy(F, u), A = Math.max(1, ...L.filter(o => o.cmd === 'attack').map(o => o.v)), FREE = 1e6;
    if (F.mods.itemFoe) {          // Bad Medicine: on the enemy with the most HP left, once it is worth it. The ones kept for the party: one Potion and one Rising Ash
      const Q = fightPouch(F), t = F.living('enemy').filter(e => itemFoeOk(F, 'potion', e)).sort((a, b) => b.hp - a.hp || a.id - b.id)[0], fx = (t && t.fx) || {};
      if (t && t.hp > A * (free ? 1.5 : 6)) for (const [id, keep, has, v] of [['clear', 0, 'vuln', 1.1], ['ash', 1, 'burn', 0], ['potion', 1, 'poison', 0], ['draught', 1, null, 0]]) if ((free || v) && Q[id] > keep && !(has && fx[has])) { L.push({ cmd: 'item', item: id, target: t.id, v: free ? FREE * 0.8 : A * v }); break; }
    }
    const P = free && fightPouch(F); if (P) for (const t of F.living('hero')) {
      if (P.potion > 0 && t.hp < t.hpMax * 0.55) L.push({ cmd: 'item', item: 'potion', target: t.id, v: FREE * (2 - t.hp / t.hpMax) });
      if (P.draught > 0 && t === u && t.focus <= 3) L.push({ cmd: 'item', item: 'draught', target: t.id, v: FREE * 0.9 });
    }
    return L.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
  }; }
  // ---- Home Recipe goes on from fight to fight
  if (typeof Run !== 'undefined' && Run.afterFight) { const A0 = Run.afterFight; Run.afterFight = function (F) { if (F && F.recipe != null && this.s) this.s.recipe = Math.max(this.s.recipe || 0, F.recipe); return A0.apply(this, arguments); }; }
}

// ---------------------------------------------------------------- the boons
if (typeof BOONS !== 'undefined') {
  if (typeof ANY_BOONS !== 'undefined') {
    ANY_BOONS.oneForMe = { tier: 1, name: 'One for Me', text: 'Items this fighter uses on an ally also work on this fighter.', mod: { itemShare: 1 } };
    BOONS.oneForMe = Object.assign({ any: true, set: true }, ANY_BOONS.oneForMe);
  }
  Object.assign(BOONS, {
    deepPockets: { party: true, tier: 1, set: true, name: 'Deep Pockets', text: '+1 of each item in every fight.', mod: { bagMore: 1 } },
    lastDrop:    { party: true, tier: 1, set: true, name: 'Last Drop', text: 'The last item of each kind in a fight is twice as strong. The last Clearwater cures all active allies.', mod: { itemLast: 1 } },
    homeRecipe:  { party: true, tier: 2, set: true, name: 'Home Recipe', mod: { itemRecipe: 0.03 },
      get text() { const n = typeof Run !== 'undefined' && Run.s && (Run.s.boons || []).includes('homeRecipe') ? Math.round(Math.min(RECIPE_TOP, (Run.s.recipe || 0) * 0.03) * 100) : -1; return 'Each item used makes all items 3% stronger for the rest of the run, up to 60%.' + (n >= 0 ? ' Now: +' + n + '%.' : ''); } },
    badMedicine: { party: true, tier: 2, set: true, name: 'Bad Medicine', text: 'Items can be used on enemies. Potion: Poison. Focus Draught: delays a turn. Clearwater: ends good effects, Vulnerable. Rising Ash: Burn and Blind.', mod: { itemFoe: 1 } },
    empties:     { party: true, tier: 2, set: true, name: 'Empties', text: 'After every 2nd item used in a fight, both empty bottles are thrown. All enemies take damage and are Vulnerable for 1 turn.', mod: { itemEmpty: 1.5 } },
  });
}
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a satchel pocket with three bottles standing in it
    deepPockets: ['....c.....c....', '...yyy.c.iii...', '...yyy.r.iii...', '..yywyrrriwii..', '..yyyyrprriii..', '..yyyyrrrriii..', '.bbbbbbbbbbbbb.', '.bcccccccccccb.', '.bbbbbbbbbbbbb.', '.bbbbbggbbbbbb.', '.bbbbbggbbbbbb.', '.BbbbbbbbbbbbB.', '..BbbbbbbbbbB..', '...BBBBBBBBB...', '...............'],
    // a bottle turned over, one drop falling out of it
    lastDrop: ['...sssssssss...', '...swwssssss...', '...swsssssss...', '...swsssssss...', '...sssssssss...', '...srrrrrrrs...', '....srrrrrs....', '.....srrrs.....', '......srs......', '......srs......', '.....sssss.....', '...............', '.......p.......', '......prr......', '......rrr......'],
    // two bottles, one bigger than the other, a plus between them
    oneForMe: ['..cc...........', '..ss......cc...', '.rrrr.....ss...', 'rwrrrr...rrrr..', 'rwrrrr..rwrrrr.', 'rrrrrr..rwrrrr.', 'rrrrrr..rrrrrr.', '.rrrr...rrrrrr.', '.........rrrr..', '..y............', '.yyy......y....', 'yyyyy.....y....', '..y......yy....', '..yy....yy.....', '...yyyyyy......'],
    // a pot on the fire with a spoon in it
    homeRecipe: ['..........cc...', '.........cc....', '........cc.....', '..mmmmmcmmmmm..', '.dmmymmmmmymmd.', 'ddddddddddddddd', '.dsssssssssssd.', '.dsddddddddddd.', '.dsddddddddddd.', '.ddddddddddddd.', '..ddddddddddd..', '....f..f..f....', '...fyf.yfffyf..', '..cbbbcbbbcbbb.', '...............'],
    // a green bottle with a skull on its label
    badMedicine: ['......ccc......', '......ccc......', '......mmm......', '.....mmmmm.....', '...mmmmmmmmm...', '..mmmmmmmmmmm..', '..mmwwwwwwwmm..', '..mwwwwwwwwwm..', '..mwkkwwwkkwm..', '..mwkkwwwkkwm..', '..mmwwwkwwwmm..', '..mmmwkwkwmmm..', '..mmmwwwwwmmm..', '..mmmmmmmmmmm..', '...mmmmmmmmm...'],
    // a bottle flying, broken glass round it
    empties: ['..........cc...', '.i.......cc....', '........iii..i.', '..i....iiwii...', '......iiwiii...', '.....iiwiii..i.', '....iiiiii.....', '...iiiiii...i..', '..iiiiii.......', '.IIiii....i....', 'i.II...i.......', '..I..i......i..', '.....II...i....', '...i....II.....', '........i......'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- the equipment
if (typeof GEAR !== 'undefined') Object.assign(GEAR, {
  hipFlask: { name: 'Hip Flask', slot: 'charm', rar: 2, stat: { hp: 40, res: 3 }, fx: { flask: 1 }, text: 'Once per fight, when an attack leaves the wearer below 30% HP, a Potion is used on them automatically.',
    fx5: { flask: 2 }, text5: 'Twice per fight, when an attack leaves the wearer below 30% HP, a Potion is used on them automatically.', needs: [['chargedWool', 4], ['glassEye', 1]], embers: 140 },
  medicineBag: { name: 'Medicine Bag', slot: 'charm', rar: 3, stat: { mag: 8, res: 6 }, fx: { itemMine: 0.5 }, text: 'Potions, Focus Draughts and Rising Ash used by the wearer are 50% stronger.',
    fx5: { itemMine: 0.8 }, text5: 'Potions, Focus Draughts and Rising Ash used by the wearer are 80% stronger.', needs: [['chargedWool', 5], ['kiteSkin', 2]], embers: 200 },
  bandolier: { name: 'Bandolier', slot: 'charm', rar: 4, stat: { str: 10, mag: 10, spd: 2 }, fx: { bagMore: 1 }, text: '+1 of each item in every fight.',
    fx5: { bagMore: 1, itemFree: 1 }, text5: '+1 of each item in every fight. The first item the wearer uses each fight does not end their turn.', needs: [['floatStone', 5], ['coldEmber', 2], ['skyPiece', 1]], embers: 320 },
  medicCoat: { name: 'Medic Coat', slot: 'armor', rar: 4, stat: { hp: 220, def: 18, res: 26 }, fx: { itemRaise: 0.6 }, text: 'Rising Ash used by the wearer revives with 60% HP, and the revived ally acts next.',
    fx5: { itemRaise: 0.9 }, text5: 'Rising Ash used by the wearer revives with 90% HP, and the revived ally acts next.', needs: [['floatStone', 6], ['coldEmber', 4]], embers: 320 },
});
if (typeof ITEMS !== 'undefined' && typeof GEAR !== 'undefined') {
  for (const id of ['hipFlask', 'medicineBag', 'bandolier', 'medicCoat']) ITEMS['bp_' + id] = { name: 'Blueprint: ' + GEAR[id].name, rar: GEAR[id].rar, kind: 'print', gear: id };
  if (typeof ASH_PRINTS !== 'undefined') ASH_PRINTS.push('hipFlask', 'medicineBag');
  if (typeof FAR_PRINTS !== 'undefined') FAR_PRINTS.push('bandolier', 'medicCoat');
}
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    ibFlask: '....ccc..../....ccc..../...CCCCC.../..CwCCCCD../.CwCCCCCCD./.CwCcccCCD./.CCCcwcCCD./.CCCcccCCD./.CCCCCCCDD./..CCCCCDD../...DDDDD...',
    ibBag: '...ccccc.../..c.....c../.c.......c./CCCCCCCCCCC/CwCCCwCCCCD/CCCCCwCCCCD/CCCwwwwwCCD/CCCCCwCCCCD/CCCCCwCCCDD/.CCCCCCCDD./..DDDDDDD..',
    ibBand: '.........cc/........ccC/.w.....ccC./.w.w..ccC../.o.w.ccC.../.o.occC..../...ocC.w.../..ccC..w.w./.ccC...o.w./ccC....o.o./cC.......o.',
    ibCoat: '...CwCwC.../..CCCwCCC../.CCCwCwCCC./CCCCwCwCCCC/CCDCCwCCDCC/CCDCCrCCDCC/CCDCrrrCDCC/CCDCCrCCDCC/cc.CCwCC.cc/..CCCwCCC../..DDDwDDD..',
  });
  Object.assign(IT_SPECIAL, { hipFlask: 'ibFlask', medicineBag: 'ibBag', bandolier: 'ibBand', medicCoat: 'ibCoat' });
  Object.assign(IT_PAL, { hipFlask: ['#c8a05a', '#9aa4b8', '#5c6880'], medicineBag: ['#5a3018', '#a8603a', '#743c22'], bandolier: ['#b0743c', '#7a4a24', '#5a3418'], medicCoat: ['#7c8494', '#e6e2d8', '#b4aea6'] });
}

// ---------------------------------------------------------------- what it looks like
const IbFx = {
  tones: id => POUCH[id].tones,
  rgb: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  // glass and what was in it, where a bottle breaks (n: how many pieces)
  smash(V, x, y, T, t0, n = 12, dir = 1) {
    Fx.kind('ibGlass', { x, y, T, n, dir, seed: Math.round(t0 * 131 + x) & 1023, t0, life: 0.55 });
    Fx.kind('ibCrack', { x, y, T, seed: Math.round(t0 * 77 + y) & 1023, t0, life: n > 8 ? 0.3 : 0.2 }); Fx.sparks({ x, y, dx: dir, dy: -0.6, n: 6, speed: 70, t0, tones: [T[0], T[1], T[2]] });
    V.lights.push({ x, y, r: 34, col: this.rgb(T[1]), a: 0.3, t0, life: 0.25 });
  },
  // the same bottle again, for somebody else
  also(V, e) {
    const a = e.from;
    e.also.forEach((it, i) => {
      const u = it.unit, T = this.tones(it.id), t0 = e.t + (e.late || 0.1) + i * 0.1, own = u === a, fly = own ? 0.22 : 0.34, t1 = t0 + fly, uv = V.of(u), dir = u.x >= a.x ? 1 : -1;
      if (it.heal && uv) uv.hpHold = { hp: u.hp - it.heal, t0: e.t, until: t1 };
      Fx.kind('pBottle', { x0: a.x + dir * 8, y0: a.y - 34, x1: u.x, y1: u.y - 30, fly, h: own ? 18 : 30, T, t0, life: fly });
      Fx.kind('motes', { x: u.x, y: u.y - 30, w: 9, n: 8, tones: T, t0: t1, life: 0.7 }); V.lights.push({ x: u.x, y: u.y - 24, r: 30, col: this.rgb(T[1]), a: 0.3, t0: t1, life: 0.4 });
      Sfx.play(it.raised ? 'bellHit' : it.id === 'draught' ? 'quick' : 'mend', Math.max(0, t1 - V.F.t));
      if (it.raised) V.num(u, null, 0, 'REVIVED', 'heal', t1 + 0.04);
      if (it.heal) V.num(u, null, 0, '+' + it.heal, 'heal', t1 + (it.raised ? 0.3 : 0.05)); if (it.focus) V.num(u, null, 0, '+' + it.focus + ' FOCUS', 'haste', t1 + 0.05); if (it.cleansed) V.num(u, null, 0, 'CLEARED', 'heal', t1 + 0.05);
      if (it.last) this.last(V, u, t1);
    });
  },
  // Last Drop: a drop of gold comes down into them, and a cross of light
  last(V, u, t0) { Fx.kind('ibDrop', { x: u.x, y: u.y - 34, t0: t0 - 0.02, life: 0.6 }); V.lights.push({ x: u.x, y: u.y - 30, r: 46, col: [255, 220, 130], a: 0.4, t0: t0 + 0.1, life: 0.35 }); },
  // Bad Medicine: it breaks on them
  foe(V, e) {
    const it = e.item, u = it.unit, a = e.act.actor, T = this.tones(it.id), c = SigFx.body(V, u), dir = Math.sign(c.x - a.x) || 1, fly = 0.3, t1 = e.t + fly;
    Fx.kind('ibFly', { x0: a.x + dir * 8, y0: a.y - 34, x1: c.x, y1: c.y, fly, h: 24, dir, T, t0: e.t, life: fly }); this.smash(V, c.x, c.y, T, t1, 16, dir);
    Fx.kind('ibSplash', { x: c.x, y: c.y, T, seed: u.id + 3, t0: t1, life: 0.75 });
    const v = V.of(u); if (v) { v.hit = { t0: t1, amp: 2.6, dir, fl: 0.4 }; }
    Sfx.play('whoosh', 0.02); Sfx.play('hbShatter', Math.max(0, t1 - V.F.t));
  },
  // Empties: both of them, one after the other, end over end, each breaking against the row
  empties(V, e) {
    const a = e.from, n = e.hits.length, d = q => Math.max(0, e.t + q - V.F.t), T = ['#ffffff', '#bfe4ee', '#5a90a8'];
    for (let j = 0; j < 2; j++) {
      const h = e.hits[j ? n - 1 : 0], c = SigFx.body(V, h.unit), dir = Math.sign(c.x - a.x) || 1, t0 = e.t + 0.42 + j * 0.14, fly = 0.26;
      Fx.kind('ibFly', { x0: a.x + dir * 8, y0: a.y - 40, x1: c.x, y1: c.y, fly, h: 14 + j * 12, dir, turns: 1.6 + j * 0.5, T, t0, life: fly }); this.smash(V, c.x, c.y, T, t0 + fly, 22, dir);
      Sfx.play('whoosh', d(0.42 + j * 0.14)); Sfx.play('hbShatter', d(0.68 + j * 0.14));
    }
    e.hits.forEach((h, i) => { const t1 = e.t + 0.68 + (n > 1 ? 0.14 * i / (n - 1) : 0), c = SigFx.body(V, h.unit); if (i && i < n - 1) this.smash(V, c.x, c.y, T, t1, 7); SigFx.struck(V, h, t1, e.from, 'good', 1); });
    V.shake = { t0: e.t + 0.68, amp: 2.4, dir: 1, len: 0.2 };
  },
};
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a bottle thrown hard: end over end, with what it has passed through still bright behind it
  ibFly(q, e, u, dt) {
    const T = e.T, at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - e.h * 4 * k * (1 - k)], k1 = clamp(dt / e.fly, 0, 1); if (k1 >= 1) return;
    for (let i = 1; i < 12; i++) { const k = k1 - i * 0.035; if (k < 0) break; const [x, y] = at(k); if (i < 8 || i % 2) fxPx(q, Math.round(x), Math.round(y), T[i < 4 ? 1 : 2]); if (i < 5) fxPx(q, Math.round(x), Math.round(y) + 1, T[2]); }
    const [x, y] = at(k1), an = -0.6 + e.dir * k1 * (e.turns || 1.3) * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an), dot = (s, o, c) => fxPx(q, Math.round(x + cs * s - sn * o), Math.round(y + sn * s + cs * o), c);
    for (let s = -6; s <= 7; s += 0.5) { const w = s < 2 ? 3 : s < 4 ? 2 : 1; for (let o = -w - 1; o <= w + 1; o += 0.5) dot(s, o, '#141020'); }
    for (let s = -5; s <= 6; s += 0.5) { const w = s < 2 ? 2.5 : s < 4 ? 1.5 : 0.5; for (let o = -w; o <= w; o += 0.5) dot(s, o, s > 5 ? '#c89a6a' : o < -w + 1 ? T[0] : o > w - 1 ? T[2] : T[1]); }
  },
  // where it breaks: a jagged burst of light, thin points of different lengths
  ibCrack(q, e, u, dt) {
    const T = e.T, g = Math.sin(Math.min(1, u * 2.4) * Math.PI / 2) * (1 - Math.max(0, u - 0.4) / 0.6);
    for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2 + hash2(i, e.seed, 3) * 0.5, L = (11 + 17 * hash2(i, e.seed, 6)) * g, from = u > 0.4 ? L * (u - 0.4) * 1.5 : 0;
      for (let s = from; s < L; s++) { const f = s / Math.max(1, L), x = Math.round(e.x + Math.cos(an) * s), y = Math.round(e.y + Math.sin(an) * s * 0.85); fxPx(q, x, y, f < 0.45 ? T[0] : T[1]); if (f < 0.4) { fxPx(q, x + 1, y, T[0]); fxPx(q, x, y + 1, T[1]); } } }
  },
  // pieces of glass: each a small triangle of light turning as it falls
  ibGlass(q, e, u, dt) {
    const T = e.T;
    for (let i = 0; i < e.n; i++) {
      const s = hash2(i, e.seed, 1), w = hash2(i, e.seed, 2), an = -Math.PI * (0.1 + 0.8 * s), v = 40 + 75 * w, x = e.x + (Math.cos(an) * v + e.dir * 26) * dt, y = e.y + Math.sin(an) * v * dt + 190 * dt * dt;
      if (u > 0.45 + 0.55 * w) continue; const turn = Math.floor(dt * 18 + i * 1.7) % 4, big = w > 0.45;
      fxPx(q, Math.round(x), Math.round(y), T[turn === 0 ? 0 : 1]); if (big) fxPx(q, Math.round(x) + (turn % 2 ? 1 : 0), Math.round(y) + (turn % 2 ? 0 : 1), T[turn === 2 ? 0 : 1]); if (big && turn < 2) fxPx(q, Math.round(x) + 1, Math.round(y) + 1, T[2]);
    }
  },
  // what was in it, running down off them in streaks
  ibSplash(q, e, u, dt) {
    const T = e.T;
    for (let i = 0; i < 9; i++) {
      const w = hash2(i, e.seed, 4), x = Math.round(e.x + (i - 4) * 4 + w * 3 - 1.5), top = e.y - 9 + 10 * hash2(i, e.seed, 5), go = clamp((dt - w * 0.1) / 0.45, 0, 1); if (go <= 0) continue;
      const y1 = top + go * (14 + 16 * w), y0 = top + Math.max(0, go - 0.35) * (14 + 16 * w) + (u > 0.6 ? (u - 0.6) * 60 : 0);
      for (let y = Math.round(y0); y < y1; y++) fxPx(q, x, y, y > y1 - 3 ? T[1] : T[2]); if (y1 > y0) { fxPx(q, x, Math.round(y1), T[0]); fxPx(q, x + 1, Math.round(y1) - 1, T[1]); }
    }
  },
  // one gold drop, then a cross of light where it lands
  ibDrop(q, e, u, dt) {
    const G = ['#fffbe0', '#ffd860', '#c88a2a'];
    if (dt < 0.14) { const y = Math.round(e.y - 26 + 26 * (dt / 0.14) ** 2), x = Math.round(e.x); fxPx(q, x, y - 3, G[2]); fxPx(q, x, y - 2, G[1]); for (let k = -1; k < 2; k++) { fxPx(q, x + k, y - 1, G[1]); fxPx(q, x + k, y, G[k ? 1 : 0]); } fxPx(q, x, y + 1, G[1]); return; }
    const k = (dt - 0.14) / (e.life - 0.14), n = Math.round(16 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * (1 - Math.max(0, k - 0.45) / 0.55)), x = Math.round(e.x), y = Math.round(e.y);
    for (let i = 1; i <= n; i++) { const c = i < n * 0.4 ? G[0] : i < n * 0.75 ? G[1] : G[2]; fxPx(q, x, y - i, c); fxPx(q, x, y + i, c); if (i < n * 0.6) { fxPx(q, x - i, y, c); fxPx(q, x + i, y, c); } }
    if (n > 3) for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) fxPx(q, x + a, y + b, G[0]);
  },
});
if (typeof PartyFx !== 'undefined' && PartyFx.item) { const P0 = PartyFx.item; PartyFx.item = function (V, e) {
  if (e.item.foe) return IbFx.foe(V, e); const r = P0.apply(this, arguments), it = e.item, u = it.unit; if (it.last) IbFx.last(V, u, e.t + 0.32);
  else if (it.strong) Fx.kind('motes', { x: u.x, y: u.y - 30, w: 16, n: 12, tones: ['#fffbe0', '#ffd860', '#c88a2a'], t0: e.t + 0.36, life: 0.9 }); return r;
}; }
if (typeof BoonPop !== 'undefined') { const e0 = BoonPop.event; BoonPop.event = function (V, e) {
  if (e.type !== 'boonHit' || (e.kind !== 'itemAlso' && e.kind !== 'itemEmpty')) return e0.apply(this, arguments);
  if (e.kind === 'itemAlso') IbFx.also(V, e); else IbFx.empties(V, e);
}; }
