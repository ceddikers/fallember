'use strict';
// AREA 6'S GEAR (docs/plan/83-area-6-again.md section 11, docs/plan/78 section 9; 2026-12-28). Its materials are in js/area6-gear.js, its boons in js/area6-boons.js,
// what all of this looks like in js/area6-armsfx.js. Data and rules only: this file runs in Node (tools/area6giftcheck.js).
//   Eleven Legendaries the smith can make: a weapon for each fighter, three armors, three charms. Two Mythics.
//   Six gifts from the act bosses, the first time each is beaten: Hester's White Page and Six O'Clock, Not Yet and the Gatepost from the Three at the Gate,
//   the Plain Sword and the Empty Lantern from the Stranger.
//   Three from the secret bosses: Gunnar's Wraps, the Dark Lantern, the Champion's Sword. (Gunnar and the Smuggler give a keepsake too: js/area6-boons.js)
// Everything new on a fighter, an enemy or a fight starts with a6.

// ---------------------------------------------------------------- the effects that are new
Object.assign(FIGHT_MODS, {
  keelEach: 0,        // Keel: this much more for each ally still standing, the bench too
  blankBook: 0,       // the Blank Book: after three different attack spells, the last two hit again for this share
  razor: 0,           // Razor Shell: this share of the Marks he spends jump to another enemy
  razorStay: 0,       // ...and with nobody else there, this many stay
  oarNear: 0,         // the Oar Bow: up to this much more, the nearer the enemy is to its turn
  glassRow: 0,        // Sea-Glass Lantern: added for each heal in a row on a different ally, four times at most
  itemTimes: 0,       // Beach Robe: an item used on the wearer works this many times
  pebble: 0,          // Pebble Mail: each hit makes the next one this much smaller, four times at most, until the wearer's turn
  marram: 0,          // Marram Cloak: bad effects on the wearer last this many turns less (never under one)
  flatStone: 0,       // Flat Stone: the wearer's first attack, then every third, skips on: each hit this share of the one before
  lookWeak: 0,        // Looking Stone: this much more on a weakness
  dig: 0,             // Bucket and Spade: this chance of another material after a win
  bestOf: 0,          // Somebody's Shoes: the party's best STR and best MAG, times this
  capLap: 0,          // the Keeper's Cap: each time every active ally has had a turn, 1 Focus each and this share of HP
  whitePage: 0,       // the White Page: the first cast of each spell in a fight is free
  whiteMore: 0,       // ...and this much stronger
  sixClock: 0,        // Six O'Clock: 1: no Slow, no push. 2: and Haste as the fight starts
  notYet: 0,          // Not Yet: once in each ally's turn, their hit on a marked enemy adds this many Marks
  gatepost: 0,        // the Gatepost: once she has hit an enemy, everyone fills its stagger bar this much faster
  emptyLamp: 0,       // the Empty Lantern: while she stands, the Blessings, Regen, Protect and Shell she gave don't run out
  emptyLess: 0,       // ...and whoever has one takes this much less
  wraps: 0,           // Gunnar's Wraps: added for each attack in a row on the same enemy, no limit
  darkLamp: 0,        // the Dark Lantern: the last ally she healed can't be singled out until their next turn ends
  darkLess: 0,        // ...and takes this much less from what hits everybody
  practice: 0,        // the Champion's Sword: added to a skill each time he uses it, for the whole run
});
const A6_ROW = 4, A6_FLAT = 3, A6_PRACTICE = 20;          // (how often it can add up; how often the stone skips; how many uses count)
if (typeof MOD_KIND !== 'undefined') for (const k of ['itemTimes', 'sixClock', 'emptyLamp', 'darkLamp', 'whitePage', 'bestOf', 'razorStay']) MOD_KIND[k] = 'max';

// ---------------------------------------------------------------- what the smith can make
const A6_MADE = {
  keel: { name: 'Keel', slot: 'weapon', rar: 4, stat: { str: 49, def: 14 },
    fx: { keelEach: 0.06 }, text: 'Ash deals 6% more damage for each ally still standing, bench included.', fx5: { keelEach: 0.08 }, text5: 'Ash deals 8% more damage for each ally still standing, bench included.',
    needs: [['netCork', 5], ['holedStone', 3], ['starterBell', 2]], embers: 560 },
  blankBook: { name: 'The Blank Book', slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 52, spd: 2 },
    fx: { blankBook: 1 / 3 }, text: 'After 3 different attack spells, the last 2 hit again for a third of their damage.', fx5: { blankBook: 0.5 }, text5: 'After 3 different attack spells, the last 2 hit again for half of their damage.',
    needs: [['raceRibbon', 5], ['larkFeather', 5], ['lightningGlass', 2]], embers: 560 },
  razorShell: { name: 'Razor Shell', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 48, spd: 4 },
    fx: { razor: 0.5, razorStay: 1 }, text: 'Half of the Marks Simon spends jump to another enemy. If there isn\'t one, 1 Mark stays.', fx5: { razor: 1, razorStay: 2 }, text5: 'All of the Marks Simon spends jump to another enemy. If there isn\'t one, 2 Marks stay.',
    needs: [['greenGlass', 5], ['motherPearl', 4], ['starterBell', 1]], embers: 560 },
  oarBow: { name: 'The Oar Bow', slot: 'weapon', who: 'archer', rar: 4, stat: { str: 49, crit: 6 },
    fx: { oarNear: 0.4 }, text: "The closer an enemy is to its turn, the more damage Tess deals to it, up to 40% more.", fx5: { oarNear: 0.6 }, text5: "The closer an enemy is to its turn, the more damage Tess deals to it, up to 60% more.",
    needs: [['netCork', 5], ['raceRibbon', 4], ['morningSand', 1]], embers: 560 },
  glassLantern: { name: 'Sea-Glass Lantern', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 47, hp: 150 },
    fx: { glassRow: 0.15 }, text: 'Each heal in a row on a different ally adds 15%, up to 60%. Healing the same ally twice resets it.', fx5: { glassRow: 0.2 }, text5: 'Each heal in a row on a different ally adds 20%, up to 80%. Healing the same ally twice resets it.',
    needs: [['greenGlass', 6], ['holedStone', 2], ['beachAmber', 2]], embers: 560 },
  beachRobe: { name: 'Beach Robe', slot: 'armor', rar: 4, stat: { hp: 330, def: 24, res: 34 },
    fx: { itemTimes: 2 }, text: 'Items used on the wearer work twice.', fx5: { itemTimes: 3 }, text5: 'Items used on the wearer work 3 times.',
    needs: [['raceRibbon', 5], ['marramGrass', 4], ['motherPearl', 2]], embers: 540 },
  pebbleMail: { name: 'Pebble Mail', slot: 'armor', rar: 4, stat: { hp: 380, def: 42, res: 18, spd: -2 },
    fx: { pebble: 0.1 }, text: "Each hit the wearer takes makes the next one 10% weaker, up to 40%. Resets when their turn starts.", fx5: { pebble: 0.15 }, text5: "Each hit the wearer takes makes the next one 15% weaker, up to 60%. Resets when their turn starts.",
    needs: [['oldBunting', 6], ['holedStone', 4], ['netCork', 3]], embers: 540 },
  marramCloak: { name: 'Marram Cloak', slot: 'armor', rar: 4, stat: { hp: 300, def: 26, res: 38, spd: 3 },
    fx: { marram: 1 }, text: 'Bad effects on the wearer end 1 turn sooner. They still last at least 1 turn.', fx5: { marram: 2 }, text5: 'Bad effects on the wearer end 2 turns sooner. They still last at least 1 turn.',
    needs: [['marramGrass', 7], ['larkFeather', 3], ['beachAmber', 1]], embers: 540 },
  flatStone: { name: 'Flat Stone', slot: 'charm', rar: 4, stat: { str: 16, mag: 16, crit: 4 },
    fx: { flatStone: 0.5 }, text: "The wearer's 1st attack skips across every other enemy at half damage each time. So does every 3rd attack after it. A lone enemy gets hit twice.", fx5: { flatStone: 0.7 }, text5: "The wearer's 1st attack skips across every other enemy at 70% damage each time. So does every 3rd attack after it. A lone enemy gets hit twice.",
    needs: [['oldBunting', 5], ['holedStone', 2], ['lightningGlass', 1]], embers: 500 },
  lookingStone: { name: 'Looking Stone', slot: 'charm', rar: 4, stat: { str: 16, mag: 16, crit: 6 },
    fx: { lookWeak: 0.2 }, text: 'Hits on a weakness deal 20% more damage.', fx5: { lookWeak: 0.3 }, text5: 'Hits on a weakness deal 30% more damage.',
    needs: [['holedStone', 4], ['greenGlass', 4], ['larkFeather', 2]], embers: 500 },
  bucketSpade: { name: 'Bucket and Spade', slot: 'charm', rar: 4, stat: { hp: 180, spd: 4, crit: 4 },
    fx: { dig: 1 / 3 }, text: 'After every win, the wearer has a 1 in 3 chance to dig up another material.', fx5: { dig: 2 / 3 }, text5: 'After every win, the wearer has a 2 in 3 chance to dig up another material.',
    needs: [['greenGlass', 4], ['netCork', 4], ['morningSand', 1]], embers: 500 },
  // ---- the two Mythics
  somebodyShoes: { name: "Somebody's Shoes", slot: 'armor', rar: 5, stat: { hp: 440, def: 44, res: 44, spd: 4 },
    fx: { bestOf: 1 }, text: "The wearer fights with the party's highest STR and highest MAG, whoever they belong to.", fx5: { bestOf: 1.1 }, text5: "The wearer fights with the party's highest STR and highest MAG, whoever they belong to, plus 10%.",
    needs: [['motherPearl', 3], ['marramGrass', 5], ['morningSand', 2], ['heartstone', 1]], embers: 1250 },
  keepersCap: { name: "The Keeper's Cap", slot: 'charm', rar: 5, stat: { str: 26, mag: 26, hp: 180 },
    fx: { capLap: 0.04 }, text: 'Each time every active ally has had a turn, they all gain 1 Focus and 4% HP.', fx5: { capLap: 0.07 }, text5: 'Each time every active ally has had a turn, they all gain 1 Focus and 7% HP.',
    needs: [['starterBell', 2], ['lightningGlass', 4], ['beachAmber', 2], ['heartstone', 1]], embers: 1250 },
};
// ---- what the bosses give, once each. of: whose it was
const A6_GIVEN = {
  whitePage: { of: 'hester', name: 'The White Page', slot: 'weapon', who: 'mage', rar: 4, relic: true, own: 'HESTER', stat: { mag: 57, res: 14 },
    fx: { whitePage: 1 }, text: "Sophie's first cast of each spell in a fight is free.", fx5: { whitePage: 1, whiteMore: 0.2 }, text5: "Sophie's first cast of each spell in a fight is free and deals 20% more damage.", embers: 420 },
  sixOClock: { of: 'hester', name: "Six O'Clock", slot: 'charm', rar: 4, relic: true, own: 'HESTER', stat: { spd: 7, hp: 170 },
    fx: { sixClock: 1 }, text: "The wearer can't be slowed, and nothing can push their turn back.", fx5: { sixClock: 2 }, text5: "The wearer can't be slowed, nothing can push their turn back, and they start each fight with Haste for 2 turns.", embers: 420 },
  notYet: { of: 'gateyew', name: 'Not Yet', slot: 'weapon', who: 'duelist', rar: 4, relic: true, own: 'THE THREE AT THE GATE', stat: { str: 54, crit: 9 },
    fx: { notYet: 1 }, text: "Once per turn, when another ally hits a marked enemy, Simon adds 1 Mark to it.", fx5: { notYet: 2 }, text5: "Once per turn, when another ally hits a marked enemy, Simon adds 2 Marks to it.", embers: 420 },
  gatepost: { of: 'gateyew', name: 'The Gatepost', slot: 'weapon', who: 'archer', rar: 4, relic: true, own: 'THE THREE AT THE GATE', stat: { str: 55, crit: 7 },
    fx: { gatepost: 0.25 }, text: "Once Tess has hit an enemy, the whole party deals 25% more stagger to it.", fx5: { gatepost: 0.4 }, text5: "Once Tess has hit an enemy, the whole party deals 40% more stagger to it.", embers: 420 },
  plainSword: { of: 'strangerlast', name: 'The Plain Sword', slot: 'weapon', rar: 5, relic: true, own: 'THE STRANGER', stat: { str: 92 },
    fx: {}, text: "Ash's strongest sword. No special effect.", fx5: {}, text5: "Ash's strongest sword. No special effect.", embers: 900 },
  emptyLantern: { of: 'strangerlast', name: 'The Empty Lantern', slot: 'weapon', who: 'healer', rar: 5, relic: true, own: 'THE STRANGER', stat: { mag: 66, res: 22, hp: 170 },
    fx: { emptyLamp: 1 }, text: "While Celestia stands, the Blessings, Regen, Protect and Shell she gives don't run out.", fx5: { emptyLamp: 1, emptyLess: 0.1 }, text5: "While Celestia stands, the Blessings, Regen, Protect and Shell she gives don't run out. Allies with one take 10% less damage.", embers: 900 },
  // ---- from the secret bosses (js/fiveoclock.js, js/darklantern.js, js/lastchair.js)
  gunnarWraps: { of: 'gunnar', name: "Gunnar's Wraps", slot: 'charm', rar: 5, relic: true, own: 'GUNNAR', stat: { str: 28, mag: 28, crit: 4 },
    fx: { wraps: 0.1 }, text: 'Each attack in a row on the same enemy deals 10% more damage than the last, with no limit. Switching targets resets it.', fx5: { wraps: 0.14 }, text5: 'Each attack in a row on the same enemy deals 14% more damage than the last, with no limit. Switching targets resets it.', embers: 800 },
  darkLantern: { of: 'smuggler', name: 'The Dark Lantern', slot: 'weapon', who: 'healer', rar: 5, relic: true, own: 'THE SMUGGLER', stat: { mag: 63, res: 24, spd: 3 },
    fx: { darkLamp: 1 }, text: "Enemies can't pick the last ally Celestia healed as their target until that ally's next turn ends.", fx5: { darkLamp: 1, darkLess: 0.3 }, text5: "Enemies can't pick the last ally Celestia healed as their target until that ally's next turn ends. Attacks on the whole party deal 30% less to them.", embers: 800 },
  championSword: { of: 'champion', name: "The Champion's Sword", slot: 'weapon', rar: 5, relic: true, own: 'THE CHAMPION', stat: { str: 64, crit: 10 },
    fx: { practice: 0.02 }, text: 'Each time Ash uses a skill, that skill deals 2% more damage for the rest of the run, up to 40%.', fx5: { practice: 0.03 }, text5: 'Each time Ash uses a skill, that skill deals 3% more damage for the rest of the run, up to 60%.', embers: 800 },
};
Object.assign(GEAR, A6_MADE, A6_GIVEN);
if (typeof NEW_WEAPONS !== 'undefined') for (const id in A6_GIVEN) NEW_WEAPONS[id] = A6_GIVEN[id];
for (const id in A6_MADE) ITEMS['bp_' + id] = { name: 'Blueprint: ' + A6_MADE[id].name, rar: A6_MADE[id].rar, kind: 'print', gear: id };
for (const id in A6_GIVEN) ITEMS['relic_' + id] = { name: 'Relic: ' + A6_GIVEN[id].name, rar: A6_GIVEN[id].rar, kind: 'relic', gear: id };

// ---------------------------------------------------------------- where they come from (as area 5's do: js/area5-gear.js)
const A6_PRINTS = Object.keys(A6_MADE), A6_GIVES = { hester: ['relic_whitePage', 'relic_sixOClock'], gateyew: ['relic_notYet', 'relic_gatepost'], strangerlast: ['relic_plainSword', 'relic_emptyLantern'] };
const A6_PARTS = { 16: ['netCork', 'raceRibbon', 'holedStone'], 17: ['greenGlass', 'oldBunting', 'motherPearl'], 18: ['marramGrass', 'larkFeather', 'lightningGlass'] }, A6DIG = { k: 0 };
{
  const run = () => typeof Run !== 'undefined' && Run.s, area = () => (run() && typeof areaOf === 'function' ? areaOf(Run.s) : 1), can = id => !GEAR[id].who || GEAR[id].who === 'hero' || typeof rosterOpen !== 'function' || rosterOpen(GEAR[id].who);
  const pp0 = printPool, df0 = dropsFor;
  printPool = function (tier, have = {}) {
    const L = pp0(tier, have).filter(id => !A6_PRINTS.includes(id)); if (area() !== 6 || tier === 'normal') return L;
    const own = A6_PRINTS.filter(id => !have[id] && can(id) && (GEAR[id].rar < 5 || tier === 'boss')), easy = own.filter(id => GEAR[id].rar < 5); if (easy.length) return easy; if (own.length) return own;
    const far = typeof A5_PRINTS !== 'undefined' ? A5_PRINTS.filter(id => !have[id] && can(id)) : []; return far.length ? far : L;
  };
  // the Bucket and Spade digs up one of the act's own materials (outside area 6, one of what the fight's enemies carry)
  const dug = (r, units) => { const own = run() && A6_PARTS[Run.s.act], L = own || (typeof DROPS_OF === 'undefined' ? [] : units.flatMap(u => DROPS_OF[u.kind] || []).filter(i => ITEMS[i] && ITEMS[i].kind === 'part' && ITEMS[i].rar < 3)); return L.length ? L[Math.floor(r() * L.length)] : null; };
  dropsFor = function (r, units, kind, untouched, have = {}) {
    const D = df0(r, units, kind, untouched, have), gives = kind === 'boss' ? [...new Set(units.flatMap(u => A6_GIVES[u.kind] || []))] : [], digs = A6DIG.k > 0; if (!gives.length && !digs) return D;
    const pile = Object.fromEntries(D.items);
    if (gives.length) { const left = gives.filter(i => !have[ITEMS[i].gear] && can(ITEMS[i].gear)); if (left.length) for (const i of left) { pile[i] = 1; have[ITEMS[i].gear] = true; } else pile.heartstone = (pile.heartstone || 0) + 1; }
    if (digs && r() < A6DIG.k) { const i = dug(r, units); if (i) { pile[i] = (pile[i] || 0) + 1; D.dug = i; } }
    D.items = itemList(pile); return D;
  };
}

// ---------------------------------------------------------------- what they do
{
  const M = u => (u && u.mods) || {}, live = (F, s) => F.living(s).filter(u => !u.off), spell = m => !!m && m.kind === 'cast', back = F => (F.bench || []).filter(h => !h.down && h.hp > 0);
  const hits = a => !!a && !a.counter && !a.move.ally && a.blows.some(b => !b.def.beat && (b.def.str || b.def.mag)), heals = d => !!(d.heal || d.healParty || d.healAll);
  const GOOD = ['regen', 'protect', 'shell'], keeper = (F, id) => { const w = id == null ? null : F.units.find(q => q.id === id); return !!(w && !w.down && !w.off && M(w).emptyLamp); };
  // ---- as a fight starts
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), H = F.units.filter(u => u.side === 'hero'), all = H.concat(F.bench || []), S = typeof Run !== 'undefined' && Run.s;
    F.a6Prac = (o && o.a6Prac) || (S && (S.a6Prac = S.a6Prac || {})) || {}; F.a6Lap = new Set(); A6DIG.k = F.script ? 0 : Math.max(0, ...all.map(u => M(u).dig || 0));
    if (all.some(u => M(u).bestOf)) { const s = Math.max(...all.map(u => u.st.str || 0)), m = Math.max(...all.map(u => u.st.mag || 0)); for (const u of all) if (M(u).bestOf) { u.st.str = Math.round(s * M(u).bestOf); u.st.mag = Math.round(m * M(u).bestOf); fightBoon(F, u, 'bestOf'); } }
    for (const u of H) if (M(u).sixClock > 1 && !F.script) { u.haste = Math.max(u.haste || 0, 2); fightBoon(F, u, 'sixClock'); }
    // the White Page: what hasn't been cast yet costs nothing. (Whatever already makes it free, or a boon's own free skill, goes first)
    const c0 = F.costOf; F.costOf = function (m, u = F.turn, ...rest) { const n = c0.call(this, m, u, ...rest); return n > 0 && u && u.side === 'hero' && M(u).whitePage && spell(m) && !m.ult && !m.pair && !(u.a6Cast && u.a6Cast[m.name]) ? 0 : n; };
    return F;
  };
  // ---- how hard they hit
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0(F, a, b, beat); const u = a.actor, T = b.struckU || a.target, m = M(u), d = b.def; if (beat || !(d.str || d.mag) || u.side === 'enemy') return k; const say = id => fightBoonOnce(F, a, u, id);
    if (m.keelEach) k *= 1 + m.keelEach * (live(F, 'hero').filter(h => h !== u && !h.down).length + back(F).filter(h => h !== u).length);
    if (m.oarNear && T && T.side === 'enemy' && !a.counter) { const q = 1 - clamp((T.next - F.now) / (100 / T.spd), 0, 1); k *= 1 + m.oarNear * q; if (q > 0.6) say('oarNear'); }
    if (m.lookWeak && T && T.side === 'enemy' && fightElement(T, d, a.move) > 1) { k *= 1 + m.lookWeak; say('lookWeak'); }
    if (m.wraps && !a.counter && u.a6Row && u.a6Row.t === a.target) { k *= 1 + m.wraps * u.a6Row.n; say('wraps'); }
    if (m.whiteMore && a.a6White) { k *= 1 + m.whiteMore; say('whiteMore'); }
    if (m.practice && a.a6Prac) k *= 1 + m.practice * Math.min(A6_PRACTICE, a.a6Prac);
    return k;
  };
  // ---- how hard they are hit (settled here for an enemy's blow, as in area 5)
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const u = a.actor, T = a.target, foe = dmg > 0 && u.side === 'enemy' && T && T.side === 'hero', m = M(T);
    if (foe) {
      let k = 1; if (m.pebble && T.a6Peb) { k *= 1 - m.pebble * Math.min(A6_ROW, T.a6Peb); fightBoonOnce(F, a, T, 'pebble'); }
      if (T.a6Dark && T.a6Dark.less && a6Wide(a)) k *= 1 - T.a6Dark.less;
      const w = F.units.find(q => q.side === 'hero' && !q.down && M(q).emptyLess); if (w && ((T.bless > 0 && T.a6Bless === w.id) || GOOD.some(i => T.fx && T.fx[i] && T.fx[i].by === w.id))) k *= 1 - M(w).emptyLess;
      if (k < 1) dmg = Math.max(1, Math.round(dmg * k));
    }
    const r = cg0.call(this, F, a, b, dmg, g); if (foe && m.pebble && r > 0) T.a6Peb = Math.min(A6_ROW, (T.a6Peb || 0) + 1); return r;
  };
  // a move that isn't for one of them alone
  const a6Wide = a => !!(a.move.all || a.move.party || a.move.spread || new Set((a.blows || []).map(q => q.struckU || q.tgt).filter(Boolean)).size > 1);
  // ---- a move begins
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const free = u.side === 'hero' && M(u).whitePage && MOVES[id] && spell(MOVES[id]) && !MOVES[id].ult && !MOVES[id].pair && MOVES[id].cost > 0 && !(u.a6Cast && u.a6Cast[MOVES[id].name]), out = fs0.apply(this, arguments), a = F.act; if (!a || a.actor !== u || u.side !== 'hero') return out;
    if (free) { (u.a6Cast = u.a6Cast || {})[MOVES[id].name] = true; a.a6White = true; fightEmit(F, 'a6White', { unit: u, el: a.move.el || '' }); fightBoon(F, u, 'whitePage'); }
    if (M(u).practice && a.move.cost && !a.move.ult) { a.a6Prac = F.a6Prac[id] || 0; if (a.a6Prac) fightEmit(F, 'a6Prac', { unit: u, n: a.a6Prac, k: M(u).practice * a.a6Prac }); } return out;
  };
  // ---- a hit lands, or a heal
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, m = M(u), d = b.def, T = b.struckU || a.target, mine = u.side === 'hero', hl = mine && heals(d), dmgs = mine && (d.str || d.mag) && !d.beat;
    // the lantern: a different one each time
    let mag = null; if (hl && m.glassRow) { if (a.a6Glass == null) { const one = d.heal && !d.healParty && !d.healAll ? T : null; u.a6Glass = u.a6GlassAt === undefined || (one && one === u.a6GlassAt) ? 0 : Math.min(A6_ROW, (u.a6Glass || 0) + 1); u.a6GlassAt = one; a.a6Glass = u.a6Glass; if (a.a6Glass) { fightEmit(F, 'a6Glass', { unit: one || u, all: !one, n: a.a6Glass, k: m.glassRow * a.a6Glass }); fightBoon(F, u, 'glassRow'); } } if (a.a6Glass) { mag = u.st.mag; u.st.mag = mag * (1 + m.glassRow * a.a6Glass); } }
    const post = dmgs && T && T.side === 'enemy' && T.a6Post, st0 = post && u.mods ? u.mods.stagMul : null; if (post && u.mods) u.mods.stagMul = (st0 == null ? 1 : st0) * (1 + post);
    const E = dmgs ? F.units.filter(q => q.side === 'enemy') : null, h0 = E && E.map(q => q.hp), slow0 = !mine && F.units.map(q => q.slow || 0), low = hl && m.darkLamp ? live(F, 'hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0] : null, hh = low && F.units.map(q => q.hp);
    let r; try { r = fr0.apply(this, arguments); } finally { if (mag != null) u.st.mag = mag; if (post && u.mods) u.mods.stagMul = st0; }
    if (dmgs) {
      const got = E.map((q, i) => [q, h0[i] - q.hp]).filter(e => e[1] > 0);
      if (got.length) { a.a6Hit = a.a6Hit || new Map(); for (const [q, n] of got) a.a6Hit.set(q, (a.a6Hit.get(q) || 0) + n); }
      if (m.gatepost) for (const [q] of got) if (q.stagMax && !q.a6Post) { q.a6Post = m.gatepost; fightEmit(F, 'a6Post', { unit: q, from: u, k: m.gatepost }); fightBoonOnce(F, a, u, 'gatepost'); }
      // Not Yet: he adds to what a friend has hit
      if (!a.a6Nyet && T && b.dmg > 0 && !T.down && T.marks > 0 && !a.counter) { const s = live(F, 'hero').find(q => q !== u && !q.down && q.markMax && M(q).notYet); if (s && T.marks < s.markMax) { a.a6Nyet = true; const n = Math.min(s.markMax - T.marks, M(s).notYet); T.marks += n; fightEmit(F, 'a6Nyet', { unit: T, from: s, n }); fightBoon(F, s, 'notYet'); } }
    }
    if (mine && d.bless && m.emptyLamp && T && T.bless > 0) T.a6Bless = u.id;
    // the Dark Lantern: whoever it was. (A heal for everybody: whoever was worst off)
    if (low) { const one = d.heal && !d.healParty && !d.healAll ? T : low; if (one && !one.down && (one.hp > hh[F.units.indexOf(one)] || d.heal)) { for (const q of F.units) if (q !== one && q.a6Dark) { q.a6Dark = null; fightEmit(F, 'a6DarkEnd', { unit: q }); } if (!one.a6Dark) fightEmit(F, 'a6Dark', { unit: one, from: u }); one.a6Dark = { less: m.darkLess || 0, own: one === u }; fightBoonOnce(F, a, u, 'darkLamp'); } }
    // the cloak: Slow is a bad effect too
    if (slow0) F.units.forEach((q, i) => { if (q.side === 'hero' && M(q).marram && q.slow > slow0[i]) q.slow = Math.max(1, slow0[i], q.slow - M(q).marram); });
    return r;
  };
  // ---- the bad effects: Marram Cloak, Six O'Clock
  let laying = 0;
  const fa0 = fightAfflict; fightAfflict = function (F, u, id, o = {}) {
    const D = FX[id], k = D && D.bad && u.side === 'hero' && id !== 'doom' ? M(u).marram || 0 : 0, n0 = D ? o.n || D.n : 0, n = Math.max(1, n0 - k); laying++;
    try { const r = fa0.call(this, F, u, id, k && n < n0 ? Object.assign({}, o, { n }) : o); if (r && k && n < n0) fightBoon(F, u, 'marram'); return r; } finally { laying--; }
  };
  const pc0 = pageClean; pageClean = function (F, u) { if (!laying && u.side === 'hero' && M(u).sixClock) { fightEmit(F, 'a6Six', { unit: u, slow: true }); fightBoon(F, u, 'sixClock'); return true; } return pc0.apply(this, arguments); };
  const fp0 = fightPush; fightPush = function (F, u, p, kind = 'push') { if (u.side === 'hero' && M(u).sixClock && p > 0) { fightEmit(F, 'a6Six', { unit: u }); fightBoon(F, u, 'sixClock'); return { unit: u, kind, n: 0, less: true, capped: true }; } return fp0.apply(this, arguments); };
  // ---- an item on whoever has the robe
  const fi0 = fightItem; fightItem = function (F, a) {
    const u = a.target, out = fi0.apply(this, arguments), n = u && u.side === 'hero' ? M(u).itemTimes || 0 : 0; if (n < 2 || !(out.heal || out.focus || out.cleansed || out.raised)) return out;
    for (let i = 1; i < n; i++) { if (out.raised) { const k = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * POUCH[a.item].raise)); u.hp += k; out.heal += k; continue; } const q = fi0.apply(this, arguments); if (q.heal) out.heal = (out.heal || 0) + q.heal; if (q.focus) out.focus = (out.focus || 0) + q.focus; }
    fightEmit(F, 'a6Twice', { unit: u, n }); fightBoon(F, u, 'itemTimes'); return out;
  };
  // ---- who an enemy goes for
  const pk0 = upPick; upPick = function (F, pool, r) { const L = pool.filter(q => !q.a6Dark); return pk0.call(this, F, L.length ? L : pool, r); };
  // ---- what is still going on when a move is over: here, and not after the turn, so that it can win the fight
  const go = (F, t, n) => { const w = t && !t.down && !t.off ? t : live(F, 'enemy').filter(e => !e.passive)[0]; if (!w || !(n > 0)) return null; n = Math.max(1, Math.round(n)); sigHit(F, w, n); return { unit: w, n }; };
  const ua0 = upActEnd; upActEnd = function (F) {
    ua0.apply(this, arguments); const a = F.lastAct, u = a && a.actor; if (!a || u.side !== 'hero' || F.over || a.trDeal || a.comeIn || !a.a6Hit || !hits(a)) return; const m = M(u), sum = [...a.a6Hit].map(([t, n]) => ({ t, n }));
    if (m.blankBook && spell(a.move) && !a.move.ult) {
      const L = u.a6Book = (u.a6Book || []).filter(q => q.id !== a.id).concat({ id: a.id, el: a.move.el || '', hit: sum });
      if (L.length >= 3) { const two = L.slice(-2), out = []; u.a6Book = []; two.forEach((q, i) => { for (const h of q.hit) { const g = go(F, h.t, h.n * m.blankBook); if (g) out.push(Object.assign(g, { el: q.el, page: i })); } }); if (out.length) { fightEmit(F, 'a6Pages', { unit: u, hits: out, els: two.map(q => q.el) }); F.followWait = Math.max(F.followWait || 0, 1.3); fightBoon(F, u, 'blankBook'); } }
      else fightEmit(F, 'a6Page', { unit: u, el: a.move.el || '', n: L.length, els: L.map(q => q.el) });
    }
    if (m.flatStone && !a.free) {
      const c = u.a6Flat = (u.a6Flat || 0) + 1; if ((c - 1) % A6_FLAT === 0) {
        const T = sum.slice().sort((p, q) => q.n - p.n)[0], rest = live(F, 'enemy').filter(e => e !== T.t && !e.passive).sort((p, q) => Math.abs(p.x - T.t.x) - Math.abs(q.x - T.t.x) || p.id - q.id), to = rest.length ? rest : T.t.down ? [] : [T.t], out = []; let n = T.n;
        for (const e of to) { n *= m.flatStone; const g = go(F, e, n); if (g) out.push(g); } if (out.length) { fightEmit(F, 'a6Skip', { from: u, at: T.t, hits: out }); F.followWait = Math.max(F.followWait || 0, 0.75 + 0.3 * out.length); fightBoon(F, u, 'flatStone'); }
      }
    }
  };
  // ---- a move ends
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a.actor, m = M(u), T = a.target, mine = u.side === 'hero', keep = mine && u.bless > 0 && keeper(F, u.a6Bless) ? u.bless : 0, out = ae0.apply(this, arguments); if (!mine) return out;
    if (keep && !u.down) u.bless = Math.max(u.bless || 0, keep); if (a.trDeal || a.comeIn) return out;
    for (const h of F.units) if (h.side === 'hero' && h.slow > 0 && M(h).sixClock) h.slow = 0;
    if (m.wraps && hits(a) && T && T.side === 'enemy') { u.a6Row = T.down ? null : u.a6Row && u.a6Row.t === T ? { t: T, n: u.a6Row.n + 1 } : { t: T, n: 1 }; if (u.a6Row && u.a6Row.n > 1) fightEmit(F, 'a6Wraps', { unit: u, n: u.a6Row.n, k: m.wraps * u.a6Row.n }); }
    if (m.practice && a.move.cost && !a.move.ult && !a.counter) F.a6Prac[a.id] = Math.min(A6_PRACTICE, (F.a6Prac[a.id] || 0) + 1);
    if (m.razor && a.spent && a.spent.n > 0 && !F.over && T) {
      const o = live(F, 'enemy').filter(e => e !== T && !e.passive).sort((p, q) => Math.abs(p.x - T.x) - Math.abs(q.x - T.x) || p.id - q.id)[0] || null, to = o || (T.down ? null : T), n = o ? Math.ceil(a.spent.n * m.razor) : m.razorStay;
      if (to && u.markMax) { const k = Math.min(u.markMax - (to.marks || 0), n); if (k > 0) { to.marks = (to.marks || 0) + k; fightEmit(F, 'a6Razor', { unit: to, at: T, from: u, n: k, same: !o }); fightBoon(F, u, 'razor'); } }
    }
    if (u.a6Dark && !a.free) { if (u.a6Dark.own) u.a6Dark.own = false; else { u.a6Dark = null; fightEmit(F, 'a6DarkEnd', { unit: u }); } }
    // the Keeper's Cap: once round
    if (!a.free && !F.over) { F.a6Lap.add(u.id); const H = live(F, 'hero').filter(h => !h.down), w = H.find(h => M(h).capLap); if (w && H.every(h => F.a6Lap.has(h.id))) { F.a6Lap.clear(); const L = []; for (const h of H) { fightGain(h, 1); const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * M(w).capLap)); h.hp += n; L.push({ unit: h, n }); } fightEmit(F, 'a6Lap', { unit: w, heals: L }); fightBoon(F, w, 'capLap'); } }
    return out;
  };
  // ---- a turn starts: the stones settle, and what she gave stays
  const ft0 = fxTurnStart; fxTurnStart = function (F, u) { if (u.side === 'hero') { u.a6Peb = 0; if (u.fx) for (const id of GOOD) if (u.fx[id] && keeper(F, u.fx[id].by)) u.fx[id].n++; } return ft0.apply(this, arguments); };
}
