'use strict';
// AREA 5'S GEAR AND BOONS (docs/plan/76-area-5.md section 9; 2026-12-24). What comes over the side, what the Raft swaps, what the Keeper has put away tidily.
//   Twelve materials, four to an act.
//   Five weapons the smith can make, one for each fighter (Legendary), with three armors and three charms.
//   Five gifts from the act bosses, the first time each is beaten: the Whaler's harpoon for Tess and his door for Ash, the Admirals' telescope for Simon and
//   speaking trumpet for Celestia, the Keeper's crank for Sophie.
//   Two Mythics (the Captain's Hat, First Watch), what the secret bosses give (the Umbrella, the Straw Boater, the Tweezers, the Chequered Coat, the Whetstone)
//   and eleven boons that only come up at sea.
// The weapons in their hands and the pictures in the bags are at the end. Every name of the new effects starts with a5 in the code that does them.

// ---------------------------------------------------------------- the materials
{
  const P = (name, rar, where, line) => ({ name, rar, kind: 'part', where, line }), sea = 'Found on the open sea.', raft = 'Found on the Raft.', tower = 'Found in the lighthouse.';
  const A = ['starScale', 'seaSilver', 'oldHarpoon'], B = ['whaleRope', 'seaSilver', 'oldHarpoon'], C = ['patchedSail', 'tinMedal', 'hullOak'], D = ['lanternPaper', 'tinMedal', 'hullOak'], E = ['lensChip', 'clockSpring', 'lampBrass'], G = ['lensChip', 'weatherGlass', 'lampBrass'];
  Object.assign(ITEMS, {
    starScale: P('Star Scale', 1, sea + ' Off a flying fish. It\'s still shining.', A), whaleRope: P('Whale Rope', 1, sea + ' It\'s been towed a long way.', B), seaSilver: P('Sea Silver', 2, sea + ' It\'s only this color at night.', A), oldHarpoon: P('Old Harpoon', 3, sea + ' There\'s a ribbon tied on it.', B),
    patchedSail: P('Patched Sail', 1, raft + ' Eleven different sails, once.', C), lanternPaper: P('Lantern Paper', 1, raft + ' Red, mostly.', D), tinMedal: P('Tin Medal', 2, raft + ' It says FOR SOMETHING OR OTHER.', D), hullOak: P('Hull Oak', 3, raft + ' From the first boat they tied up.', C),
    lensChip: P('Lens Chip', 1, tower + ' The size of a fingernail. It throws a rainbow.', E), clockSpring: P('Clock Spring', 2, tower + ' It keeps trying to be a different shape.', E), weatherGlass: P('Weather Glass', 2, tower + ' It\'s gone cloudy. It does that.', G), lampBrass: P('Lamp Brass', 3, tower + ' Polished three thousand times.', G),
  });
}

// ---------------------------------------------------------------- the effects that are new
Object.assign(FIGHT_MODS, {
  inARow: 0,          // Whalebone: added for each of his attacks in a row on the same enemy, five at most
  setCourse: 0,       // Dead Reckoning: the first spell she casts names an element; this many more of it cost nothing
  tieUp: 0,           // Marlinspike: his first attack on each enemy ties it: it can't go before he does again
  theyWent: 0,        // Rib Bow: her arrows gain this for every fighter who has had a turn since hers, ten at most
  lampOil5: 0,        // Deck Lamp: this share of what she heals past full is kept and goes into her next heal
  sendBack: 0,        // Patchwork Coat: this many bad effects a fight go back to whoever sent them
  medals: 0,          // Medal Jacket: added for each elite or boss beaten this run, three at most
  floats: 0,          // Cork Vest: knocked out, its wearer comes back up three turns later with this share of their HP, once a fight
  lowTide: 0,         // Tide Table: on every third turn of the wearer's, their skills cost this much less
  handOver: 0,        // Second-Best Hat: whoever swaps in for the wearer deals this much more on that turn
  splitLight: 0,      // Prism: this share of the wearer's critical hits goes to every other enemy
  comesBack5: 0,      // the Ninth Harpoon: this share of each shot she missed lands when her next turn starts
  rideDoor: 0,        // the Old Door: every hit of an attack blocked clean, this share of it goes back
  longerYet: 0,       // the Telescope: each hit of an attack deals this much more than the one before
  toBench: 0,         // the Speaking Trumpet: her heals reach the bench, for this share
  crankUp: 0,         // the Crank: this many spells wind it, and the next friend to act goes twice, once a fight
  swapHat: 0,         // the Captain's Hat: this many trades a fight, anywhere
  firstWatch: 0,      // First Watch: its wearer goes first, and while they're unhurt the party deals this much more
  brolly: 0,          // the Umbrella: open one turn (wards and heals up by this) and shut the next (spells up by half of it)
  boater: 0,          // the Straw Boater: this much more dealt above three quarters HP, this much less taken below it
  shrinkIt: 0,        // the Tweezers: each critical hit of his makes the enemy deal this much less, five times at most
  chequer: 0,         // the Chequered Coat: on its white turns the wearer takes this much less, on its black turns they deal this much more
  honed: 0,           // the Whetstone: after a basic attack, his next skill deals this much more
  // the boons
  seaLegs: 0, twoTrades: 0, nightEyes: 0, pumps: 0, allHands: 0, halfLight: 0, ninth: 0, sisTwice: 0, sisHold: 0, bothCheap: 0,
});

// ---------------------------------------------------------------- the gear
const A5_MADE = {
  whalebone: { name: 'Whalebone', slot: 'weapon', rar: 4, stat: { str: 42, crit: 4 },
    fx: { inARow: 0.06 }, text: 'Each attack he makes in a row on the same enemy deals 6% more, up to 30%.', fx5: { inARow: 0.09 }, text5: 'Each attack he makes in a row on the same enemy deals 9% more, up to 45%.',
    needs: [['whaleRope', 5], ['seaSilver', 4], ['oldHarpoon', 2]], embers: 520 },
  deadReckoning: { name: 'Dead Reckoning', slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 45, spd: 2 },
    fx: { setCourse: 2 }, text: 'The first spell she casts in a fight sets her course. Her next 2 spells of that element cost no Focus.', fx5: { setCourse: 3 }, text5: 'The first spell she casts in a fight sets her course. Her next 3 spells of that element cost no Focus.',
    needs: [['starScale', 5], ['lanternPaper', 5], ['clockSpring', 2]], embers: 520 },
  marlinspike: { name: 'Marlinspike', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 41, spd: 4 },
    fx: { tieUp: 1 }, text: "His first attack on each enemy ties it up: it can't go before his next turn.", fx5: { tieUp: 2 }, text5: "His first two attacks on each enemy tie it up: it can't go before his next turn.",
    needs: [['whaleRope', 6], ['tinMedal', 3], ['oldHarpoon', 1]], embers: 520 },
  ribBow: { name: 'Rib Bow', slot: 'weapon', who: 'archer', rar: 4, stat: { str: 42, crit: 6 },
    fx: { theyWent: 0.04 }, text: 'Her arrows deal 4% more for every turn anyone has taken since hers, up to 40%.', fx5: { theyWent: 0.055 }, text5: 'Her arrows deal 5.5% more for every turn anyone has taken since hers, up to 55%.',
    needs: [['starScale', 5], ['patchedSail', 4], ['hullOak', 1]], embers: 520 },
  deckLamp: { name: 'Deck Lamp', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 40, hp: 140 },
    fx: { lampOil5: 1 }, text: "Healing past full HP isn't lost. The lamp keeps it and adds it to her next heal.", fx5: { lampOil5: 1.5 }, text5: "Healing past full HP isn't lost. The lamp keeps one and a half times as much and adds it to her next heal.",
    needs: [['lanternPaper', 5], ['weatherGlass', 3], ['lampBrass', 1]], embers: 520 },
  // ---- for anyone
  patchCoat: { name: 'Patchwork Coat', slot: 'armor', rar: 4, stat: { hp: 300, def: 22, res: 30 },
    fx: { sendBack: 1 }, text: 'The first bad effect the wearer would get in each fight goes back to whoever sent it.', fx5: { sendBack: 2 }, text5: 'The first 2 bad effects the wearer would get in each fight go back to whoever sent them.',
    needs: [['patchedSail', 6], ['lanternPaper', 4], ['whaleRope', 3]], embers: 500 },
  medalJacket: { name: 'Medal Jacket', slot: 'armor', rar: 4, stat: { hp: 240, def: 24, res: 20, str: 8, mag: 8 },
    fx: { medals: 0.08 }, text: 'The wearer deals 8% more for each elite or boss beaten this run, up to 24%.', fx5: { medals: 0.12 }, text5: 'The wearer deals 12% more for each elite or boss beaten this run, up to 36%.',
    needs: [['tinMedal', 5], ['patchedSail', 4], ['seaSilver', 2]], embers: 500 },
  corkVest: { name: 'Cork Vest', slot: 'armor', rar: 4, stat: { hp: 380, def: 30, res: 14 },
    fx: { floats: 0.3 }, text: 'Once a fight, if the wearer is knocked out, they float back up 3 turns later with 30% HP.', fx5: { floats: 0.55 }, text5: 'Once a fight, if the wearer is knocked out, they float back up 3 turns later with 55% HP.',
    needs: [['whaleRope', 5], ['hullOak', 2], ['starScale', 4]], embers: 520 },
  tideTable: { name: 'Tide Table', slot: 'charm', rar: 4, stat: { mag: 12, str: 12, spd: 3 },
    fx: { lowTide: 2 }, text: "On every third turn of the wearer's, their skills cost 2 less Focus.", fx5: { lowTide: 3 }, text5: "On every third turn of the wearer's, their skills cost 3 less Focus.",
    needs: [['clockSpring', 4], ['starScale', 4], ['tinMedal', 1]], embers: 460 },
  secondHat: { name: 'Second-Best Hat', slot: 'charm', rar: 4, stat: { hp: 140, spd: 5 },
    fx: { handOver: 0.25 }, text: 'Whoever swaps in for the wearer deals 25% more on their first turn.', fx5: { handOver: 0.4 }, text5: 'Whoever swaps in for the wearer deals 40% more on their first turn.',
    needs: [['patchedSail', 5], ['tinMedal', 2], ['starScale', 3]], embers: 460 },
  prism5: { name: 'Prism', slot: 'charm', rar: 4, stat: { crit: 10, cdmg: 16 },
    fx: { splitLight: 0.2 }, text: "The wearer's critical hits also do 20% of their damage to every other enemy.", fx5: { splitLight: 0.32 }, text5: "The wearer's critical hits also do 32% of their damage to every other enemy.",
    needs: [['lensChip', 6], ['weatherGlass', 2], ['seaSilver', 2]], embers: 460 },
  // ---- the two Mythics
  captainsHat: { name: "The Captain's Hat", slot: 'charm', rar: 5, stat: { str: 22, mag: 22, hp: 160 },
    fx: { swapHat: 1 }, text: 'Once a fight, anywhere, the party can Trade: two of you swap turns, bad effects or Focus.', fx5: { swapHat: 2 }, text5: 'Twice a fight, anywhere, the party can Trade: two of you swap turns, bad effects or Focus.',
    needs: [['tinMedal', 5], ['hullOak', 2], ['oldHarpoon', 2], ['heartstone', 1]], embers: 1150 },
  firstWatch: { name: 'First Watch', slot: 'armor', rar: 5, stat: { hp: 380, def: 40, res: 40, spd: 3 },
    fx: { firstWatch: 0.12 }, text: 'The wearer always goes first. While they have full HP, the whole party deals 12% more.', fx5: { firstWatch: 0.18 }, text5: 'The wearer always goes first. While they have full HP, the whole party deals 18% more.',
    needs: [['lampBrass', 2], ['clockSpring', 4], ['weatherGlass', 4], ['heartstone', 1]], embers: 1150 },
};
// ---- what the act bosses give, once each. of: whose it was
const A5_GIVEN = {
  ninthHarpoon: { of: 'whaler', name: 'The Ninth Harpoon', slot: 'weapon', who: 'archer', rar: 4, relic: true, own: 'THE WHALER', stat: { str: 47, crit: 7 },
    fx: { comesBack5: 1 }, text: 'Every shot she misses comes back and hits as her next turn starts. The whale sees to it.', fx5: { comesBack5: 1.4 }, text5: 'Every shot she misses comes back as her next turn starts, and hits 40% harder than it would have. The whale sees to it.', embers: 380 },
  oldDoor: { of: 'whaler', name: 'The Old Door', slot: 'armor', who: 'hero', rar: 4, relic: true, own: 'THE WHALER', stat: { hp: 340, def: 36, res: 16 },
    fx: { rideDoor: 0.6 }, text: "When he blocks every hit of an enemy's attack CLEAN, he rides the door back at them for 60% of what it would have done.", fx5: { rideDoor: 0.9 }, text5: "When he blocks every hit of an enemy's attack CLEAN, he rides the door back at them for 90% of what it would have done.", embers: 380 },
  telescope: { of: 'admiralred', name: 'The Telescope', slot: 'weapon', who: 'duelist', rar: 4, relic: true, own: 'THE ADMIRAL OF THE RED', stat: { str: 45, crit: 8 },
    fx: { longerYet: 0.1 }, text: 'Each hit of his attacks deals 10% more than the one before it.', fx5: { longerYet: 0.15 }, text5: 'Each hit of his attacks deals 15% more than the one before it.', embers: 380 },
  speakTrumpet: { of: 'admiralblue', name: 'The Speaking Trumpet', slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'THE ADMIRAL OF THE BLUE', stat: { mag: 46, res: 14, hp: 100 },
    fx: { toBench: 0.5 }, text: 'The bench can hear her. Her heals reach everyone on it for half as much.', fx5: { toBench: 0.8 }, text5: 'The bench can hear her. Her heals reach everyone on it for 80% as much.', embers: 380 },
  theCrank: { of: 'keeper', name: 'The Crank', slot: 'weapon', who: 'mage', rar: 4, relic: true, own: 'THE KEEPER', stat: { mag: 49, res: 12 },
    fx: { crankUp: 3 }, text: 'Her third spell in a fight winds it. The next friend to act goes twice.', fx5: { crankUp: 2 }, text5: 'Her second spell in a fight winds it. The next friend to act goes twice.', embers: 380 },
  // ---- from the secret bosses (js/weatherhouse.js, js/modelshop.js, js/cellar.js, js/rooftops.js give them)
  theBrolly: { of: 'fairfoul', name: 'The Umbrella', slot: 'weapon', who: 'mage', rar: 5, relic: true, own: 'FAIR AND FOUL', stat: { mag: 58, res: 22 },
    fx: { brolly: 0.6 }, text: 'Open one turn, shut the next. Open: her wards and heals are 60% stronger. Shut: her spells deal 30% more.', fx5: { brolly: 0.9 }, text5: 'Open one turn, shut the next. Open: her wards and heals are 90% stronger. Shut: her spells deal 45% more.', embers: 700 },
  strawBoater: { of: 'fairfoul', name: 'The Straw Boater', slot: 'charm', rar: 4, relic: true, own: 'FAIR AND FOUL', stat: { str: 16, mag: 16, hp: 120 },
    fx: { boater: 0.14 }, text: 'Above three quarters HP, the wearer deals 14% more. Below that, they take 14% less.', fx5: { boater: 0.2 }, text5: 'Above three quarters HP, the wearer deals 20% more. Below that, they take 20% less.', embers: 460 },
  tweezers: { of: 'modeller', name: 'The Tweezers', slot: 'weapon', who: 'duelist', rar: 5, relic: true, own: 'THE MODEL MAKER', stat: { str: 54, crit: 12 },
    fx: { shrinkIt: 0.04 }, text: 'Each critical hit of his makes the enemy a little smaller: it deals 4% less, up to 20%.', fx5: { shrinkIt: 0.06 }, text5: 'Each critical hit of his makes the enemy a little smaller: it deals 6% less, up to 30%.', embers: 700 },
  chequerCoat: { of: 'lodger', name: 'The Chequered Coat', slot: 'armor', rar: 5, relic: true, own: 'THE LODGER', stat: { hp: 400, def: 36, res: 36 },
    fx: { chequer: 0.35 }, text: 'White turn, black turn. After a white one the wearer takes 35% less until they go again. On a black one they deal 35% more.', fx5: { chequer: 0.5 }, text5: 'White turn, black turn. After a white one the wearer takes 50% less until they go again. On a black one they deal 50% more.', embers: 800 },
  ashWhetstone: { of: 'rival', name: "Ash's Whetstone", slot: 'charm', who: 'hero', rar: 4, relic: true, own: 'THE RIVAL', stat: { str: 24, crit: 6 },
    fx: { honed: 0.25 }, text: 'After a basic attack, his next skill deals 25% more. He borrowed it in the first year, and he\'s given it back.', fx5: { honed: 0.4 }, text5: 'After a basic attack, his next skill deals 40% more. He borrowed it in the first year, and he\'s given it back.', embers: 460 },
};
Object.assign(GEAR, A5_MADE, A5_GIVEN);
if (typeof NEW_WEAPONS !== 'undefined') for (const id in A5_GIVEN) NEW_WEAPONS[id] = A5_GIVEN[id];
for (const id in A5_MADE) ITEMS['bp_' + id] = { name: 'Blueprint: ' + A5_MADE[id].name, rar: A5_MADE[id].rar, kind: 'print', gear: id };
for (const id in A5_GIVEN) ITEMS['relic_' + id] = { name: 'Relic: ' + A5_GIVEN[id].name, rar: A5_GIVEN[id].rar, kind: 'relic', gear: id };

// ---------------------------------------------------------------- where they come from (as area 4's do: js/area4-gear.js)
const A5_PRINTS = Object.keys(A5_MADE), A5_GIVES = {};
for (const id in A5_GIVEN) if (['whaler', 'admiralred', 'admiralblue', 'keeper'].includes(A5_GIVEN[id].of)) (A5_GIVES[A5_GIVEN[id].of] = A5_GIVES[A5_GIVEN[id].of] || []).push('relic_' + id);
{
  const area = () => (typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' ? areaOf(Run.s) : 1), can = id => !GEAR[id].who || GEAR[id].who === 'hero' || typeof rosterOpen !== 'function' || rosterOpen(GEAR[id].who);
  const pp0 = printPool, df0 = dropsFor;
  printPool = function (tier, have = {}) {
    const L = pp0(tier, have).filter(id => !A5_PRINTS.includes(id)); if (area() !== 5 || tier === 'normal') return L;
    const own = A5_PRINTS.filter(id => !have[id] && can(id) && (GEAR[id].rar < 5 || tier === 'boss')), easy = own.filter(id => GEAR[id].rar < 5); if (easy.length) return easy; if (own.length) return own;
    const far = typeof A4_PRINTS !== 'undefined' ? A4_PRINTS.filter(id => !have[id] && can(id)) : []; return far.length ? far : L;
  };
  dropsFor = function (r, units, kind, untouched, have = {}) {
    const D = df0(r, units, kind, untouched, have); if (kind !== 'boss') return D;
    const gives = [...new Set(units.flatMap(u => (u.kind === 'admirals' ? ['admiralred', 'admiralblue'] : [u.kind]).flatMap(k => A5_GIVES[k] || [])))]; if (!gives.length) return D;
    const pile = Object.fromEntries(D.items), left = gives.filter(i => !have[ITEMS[i].gear] && can(ITEMS[i].gear));
    if (left.length) for (const i of left) { pile[i] = 1; have[ITEMS[i].gear] = true; } else pile.heartstone = (pile.heartstone || 0) + 1;
    D.items = itemList(pile); return D;
  };
}

// ---------------------------------------------------------------- the boons (they come up in area 5 only: js/boons-ash.js hides them elsewhere)
{
  const act = (...n) => () => typeof Run !== 'undefined' && !!Run.s && n.includes(Run.s.act), her = () => typeof sisWith === 'function' && sisWith();
  const B5 = {
    seaLegs:    { party: true, tier: 1, name: 'Sea Legs', text: "Fighting uphill doesn't cut the party's damage.", mod: { seaLegs: 1 }, ashNeeds: act(13) },
    hardBargain:{ party: true, tier: 1, name: 'Hard Bargain', text: 'You can Trade twice a round.', mod: { twoTrades: 1 }, ashNeeds: act(13, 14) },
    nightVision:{ party: true, tier: 1, name: 'Night Vision', text: "On the Raft and in the lighthouse, everyone's critical hits deal 30% more.", mod: { nightEyes: 0.3 }, ashNeeds: act(14, 15) },
    manPumps:   { party: true, tier: 1, name: 'Man the Pumps', text: 'When someone drops below a third of their HP, everyone else gets 1 Focus.', mod: { pumps: 1 } },
    allHands5:  { party: true, tier: 1, name: 'All Hands', text: 'Everyone deals 5% more for each time you have swapped someone in this fight, up to 20%.', mod: { allHands: 0.05 } },
    followLight:{ party: true, tier: 1, name: 'Follow That Light', text: 'Whoever acts right after someone in the light deals 25% more.', mod: { halfLight: 0.25 }, ashNeeds: act(15) },
    nineYears:  { party: true, tier: 3, change: true, name: "Nine Years' Practice", text: "Every ninth attack or spell the party uses deals double damage.", mod: { ninth: 9 } },
    roomInBoat: { party: true, tier: 1, name: 'Room in the Boat', text: 'You can carry 2 more of every item.' },
    sisTwo:     { party: true, tier: 3, change: true, name: 'One More Go', text: 'His sister can step in twice in every boss fight.', mod: { sisTwice: 1 }, ashNeeds: her },
    sisGuard:   { party: true, tier: 1, name: 'Not on My Watch', text: "When his sister steps in, nobody can be knocked out until someone in the party goes again.", mod: { sisHold: 1 }, ashNeeds: her },
    bothHalf:   { party: true, tier: 1, name: 'In Step', text: "Both of Us only uses half of {hero}'s ultimate ring.", mod: { bothCheap: 0.5 }, ashNeeds: () => her() && !!Bank.story.bothOfUs },
  };
  for (const id in B5) BOONS[id] = Object.assign({ area: 5, set: true }, B5[id]);
}

// ---------------------------------------------------------------- what they do
{
  const M = u => (u && u.mods) || {}, live = (F, s) => F.living(s).filter(u => !u.off), party = (F, k) => live(F, 'hero').find(u => M(u)[k] && !u.a5Off), spell = m => !!m && m.kind === 'cast';
  const hit = a => !!a && !a.counter && !a.move.ally && a.blows.some(b => !b.def.beat && (b.def.str || b.def.mag));
  // ---- as a fight starts
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), H = F.units.filter(u => u.side === 'hero'), S = typeof Run !== 'undefined' && Run.s; F.a5Won = o && o.a5Won != null ? o.a5Won : (S && S.a5Won) || 0; F.a5Swaps = 0;
    const w = H.find(u => M(u).firstWatch); if (w && !F.script) { const n = Math.min(...F.units.filter(u => !u.off).map(u => u.next)); if (w.next > n - 0.01) { w.next = n - 0.01; fightBoon(F, w, 'firstWatch'); } }
    for (const u of H.concat(F.bench || [])) if (M(u).brolly) { u.a5Open = false; u.a5Ward = u.mods.wardMul; }
    const c0 = F.costOf; F.costOf = (m, u = F.turn, plain = false) => {
      let n = c0(m, u, plain); if (plain || !(n > 0) || !u || u.side !== 'hero' || m.ult || !m.cost) return n;
      if (u.a5Course && u.a5CourseN > 0 && spell(m) && m.el === u.a5Course) return 0; if (M(u).lowTide && u.turnN > 0 && u.turnN % 3 === 0) n = Math.max(0, n - M(u).lowTide); return n;
    };
    return F;
  };
  // ---- how hard they hit
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0(F, a, b, beat); const u = a.actor, T = b.struckU || a.target, m = M(u), d = b.def; if (beat || !(d.str || d.mag)) return k;
    if (u.side === 'enemy') return k;
    const say = id => fightBoonOnce(F, a, u, id);
    if (m.inARow && u.a5Row && u.a5Row.t === a.target && !a.counter) { k *= 1 + m.inARow * Math.min(5, u.a5Row.n); say('inARow'); }
    if (m.theyWent && u.a5Went > 0) k *= 1 + m.theyWent * Math.min(10, u.a5Went);
    if (m.medals && F.a5Won) k *= 1 + m.medals * Math.min(3, F.a5Won);
    if (u.a5Hand) { k *= 1 + u.a5Hand; say('handOver'); }
    if (m.longerYet && !a.counter) { const i = a.blows.indexOf(b); k *= 1 + m.longerYet * Math.max(0, a.blows.slice(0, i).filter(q => q.dmg > 0).length); }
    if (m.brolly && spell(a.move) && !u.a5Open) k *= 1 + m.brolly / 2;
    if (m.boater && u.hp >= u.hpMax * 0.75) k *= 1 + m.boater;
    if (m.chequer && u.a5Black) { k *= 1 + m.chequer; say('chequer'); }
    if (m.honed && u.a5Honed && a.move.cost && !a.counter) { k *= 1 + m.honed; say('honed'); }
    const w = F.units.find(q => q.side === 'hero' && !q.down && M(q).firstWatch && q.hp >= q.hpMax); if (w) k *= 1 + M(w).firstWatch;
    if (m.nightEyes && b.crit && F.def && (F.def.night5 || (typeof Run !== 'undefined' && Run.s && Run.s.act >= 14))) k *= 1 + m.nightEyes;
    if (m.allHands && F.a5Swaps) k *= 1 + m.allHands * Math.min(4, F.a5Swaps);
    if (m.halfLight && u.a5Half) { k *= 1 + m.halfLight; say('halfLight'); }
    if (m.ninth && a.a5Ninth) { k *= 2; say('ninth'); }
    return k;
  };
  // ---- how hard they are hit (an enemy's blow doesn't go through twBoost: it is settled here)
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const u = a.actor, T = a.target; if (dmg > 0 && u.side === 'enemy' && T && T.side === 'hero') { let k = 1; if (u.a5Small) k *= 1 - u.a5Small; if (M(T).boater && T.hp < T.hpMax * 0.75) k *= 1 - M(T).boater; if (M(T).chequer && T.a5White) k *= 1 - M(T).chequer; if (k < 1) dmg = Math.max(1, Math.round(dmg * k)); }
    return cg0.call(this, F, a, b, dmg, g);
  };
  // ---- a move begins: whose ninth it is
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const out = fs0.apply(this, arguments), a = F.act; if (!a || a.actor !== u || u.side !== 'hero') return out;
    if (hit(a) && M(u).ninth) { F.a5N = (F.a5N || (typeof Run !== 'undefined' && Run.s && Run.s.a5N) || 0) + 1; if (F.a5N >= M(u).ninth) { F.a5N = 0; a.a5Ninth = true; } if (typeof Run !== 'undefined' && Run.s) Run.s.a5N = F.a5N; }
    a.a5Oil = u.a5OilN || 0; return out;
  };
  // ---- a hit lands
  const so0 = sigOverheal; sigOverheal = function (F, from, to, over, a) { if (over > 0) { F.a5Over = (F.a5Over || 0) + over; const k = M(from).lampOil5; if (k) { const cap = Math.ceil(from.hpMax * 0.5), n = Math.min(cap, (from.a5OilN || 0) + Math.round(over * k)); if (n > (from.a5OilN || 0)) { from.a5OilN = n; F.a5OilUp = from; } } } return so0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, m = M(u), d = b.def, heals = u.side === 'hero' && (d.heal || d.healParty || d.healAll), H = heals ? F.units.map(q => q.hp) : null; F.a5Over = 0;
    const open = heals && m.brolly && u.a5Open, mag = u.st.mag; if (open) u.st.mag = mag * (1 + m.brolly); let r; try { r = fr0.apply(this, arguments); } finally { if (open) u.st.mag = mag; }
    const T = b.struckU || a.target;
    if (heals) {
      let best = 0; F.units.forEach((q, i) => { if (q.side === 'hero' && H[i] != null) best = Math.max(best, q.hp - H[i]); }); best = Math.max(best, F.a5Over ? Math.round(F.a5Over / Math.max(1, d.heal ? 1 : live(F, 'hero').length)) : 0);
      // the Deck Lamp: what was in it goes to whoever needs it most
      if (a.a5Oil > 0) { const L = live(F, 'hero').filter(h => h.hp < h.hpMax).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0]; if (L) { const n = Math.min(L.hpMax - L.hp, a.a5Oil); L.hp += n; u.a5OilN = Math.max(0, (u.a5OilN || 0) - n); a.a5Oil = 0; fightEmit(F, 'heal', { unit: L, heal: n }); fightEmit(F, 'a5Oil', { unit: L, from: u, n }); fightBoon(F, u, 'lampOil5'); } }
      if (m.toBench && best > 0 && (F.bench || []).length) { let any = 0; for (const h of F.bench) if (h.hp > 0 && !h.down && h.hp < h.hpMax) { const n = Math.min(h.hpMax - h.hp, Math.round(best * m.toBench)); h.hp += n; any += n; } if (any) { fightEmit(F, 'a5Bench', { from: u, n: any }); fightBoonOnce(F, a, u, 'toBench'); } }
      return r;
    }
    if (u.side === 'hero' && T && T.side === 'enemy' && (d.str || d.mag) && !d.beat) {
      if (b.dmg > 0) {
        if (m.splitLight && b.crit) { const L = live(F, 'enemy').filter(e => e !== T && !e.passive); for (const e of L) { sigHit(F, e, b.dmg * m.splitLight); } if (L.length) { fightEmit(F, 'a5Prism', { from: T, units: L, n: Math.round(b.dmg * m.splitLight) }); fightBoonOnce(F, a, u, 'splitLight'); } }
        if (m.shrinkIt && b.crit && !T.down) { const s = Math.min(m.shrinkIt * 5, (T.a5Small || 0) + m.shrinkIt); if (s > (T.a5Small || 0)) { T.a5Small = s; fightEmit(F, 'a5Shrunk', { unit: T, k: s }); fightBoonOnce(F, a, u, 'shrinkIt'); } }
      } else if (m.comesBack5 && !a.counter && a.move.kind !== 'cast') { const n = Math.round(fightDamage(u, T, d, a.move, 1) * m.comesBack5); if (n > 0) { u.a5Lost = (u.a5Lost || []).concat({ t: T, n }).slice(-5); } }
    }
    // the Old Door: he had every one of them
    if (u.side === 'enemy' && T && T.side === 'hero' && M(T).rideDoor && (d.str || d.mag) && !d.beat) { const D = a.a5Door = a.a5Door || {}, q = D[T.id] = D[T.id] || { u: T, n: 0, ok: true }; q.n += Math.max(1, Math.round(fightDamage(u, T, d, a.move, 1))); if (b.grade !== 'clean') q.ok = false; }
    return r;
  };
  // ---- hurt: the pumps
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const h0 = u.hp; if (u.side === 'hero' && F.a5Hold && dmg > 0 && u.hp > 0 && dmg >= u.hp + (u.ward ? u.ward.n : 0)) { const n = u.hp - 1 + (u.ward ? u.ward.n : 0); const r = fh0.call(this, F, u, Math.max(0, n)); fightBoon(F, u, 'sisHold'); return r; }
    const r = fh0.apply(this, arguments); if (u.side === 'hero' && M(u).pumps && h0 >= u.hpMax / 3 && u.hp < u.hpMax / 3 && !u.down) { for (const h of live(F, 'hero')) if (h !== u) fightGain(h, M(u).pumps); fightBoon(F, null, 'pumps'); } return r;
  };
  // ---- a move ends
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a.actor, m = M(u), T = a.target;
    if (u.side === 'enemy' && a.a5Door && !u.down) for (const k in a.a5Door) { const q = a.a5Door[k]; if (q.ok && !q.u.down && q.n > 0) { const n = Math.round(q.n * M(q.u).rideDoor); fightEmit(F, 'a5Door', { unit: u, from: q.u, n }); sigHit(F, u, n); F.followWait = Math.max(F.followWait || 0, 1.0); fightBoon(F, q.u, 'rideDoor'); } }
    const out = ae0.apply(this, arguments); if (u.side !== 'hero' || a.trDeal) return out;
    if (!a.free) { u.a5Hand = 0; u.a5Half = false; u.a5Went = 0; }
    if (hit(a) && T && T.side === 'enemy') {
      if (m.inARow) u.a5Row = u.a5Row && u.a5Row.t === T ? { t: T, n: Math.min(5, u.a5Row.n + 1) } : { t: T, n: 1 };
      if (m.tieUp && !T.down && !a.free) { const C = u.a5Tied = u.a5Tied || {}; if ((C[T.id] || 0) < m.tieUp) { C[T.id] = (C[T.id] || 0) + 1; const to = Math.min(u.next + 0.01, T.next + 100 / T.spd); if (to > T.next) { T.next = to; fightEmit(F, 'a5Tied', { unit: T, from: u }); fightBoon(F, u, 'tieUp'); } } }
      if (m.honed) u.a5Honed = !a.move.cost && !a.move.ult;
    }
    if (spell(a.move)) {
      if (m.setCourse) { if (!u.a5Course && a.move.el) { u.a5Course = a.move.el; u.a5CourseN = m.setCourse; fightEmit(F, 'a5Course', { unit: u, el: a.move.el }); fightBoon(F, u, 'setCourse'); } else if (u.a5CourseN > 0 && a.move.el === u.a5Course && a.move.cost && !a.move.ult) u.a5CourseN--; }
      if (m.crankUp && !F.a5Crank) { u.a5Turns = (u.a5Turns || 0) + 1; if (u.a5Turns >= m.crankUp) { F.a5Crank = u; fightEmit(F, 'a5Wound', { unit: u }); fightBoon(F, u, 'crankUp'); return out; } }
    }
    if (F.a5Crank && F.a5Crank !== u && !F.a5CrankUsed && !u.down && !a.free && !F.over) { F.a5CrankUsed = true; u.next = F.now + 0.001; fightEmit(F, 'a5Again', { unit: u, from: F.a5Crank }); }
    return out;
  };
  // ---- a turn starts
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const was = F.a5Last, lit0 = F.bm && F.bm.who, out = nt0.apply(this, arguments), u = F.turn; if (F.over || !u) return out;
    if (F.stats.turns !== was) {
      F.a5Last = F.stats.turns; for (const h of F.units) if (h !== u && h.side === 'hero' && M(h).theyWent) h.a5Went = (h.a5Went || 0) + 1;
      if (u.side === 'hero') { F.a5Hold = false; const m = M(u); if (m.brolly) { u.a5Open = !u.a5Open; u.mods.wardMul = (u.a5Ward || 1) * (u.a5Open ? 1 + m.brolly : 1); fightEmit(F, 'a5Brolly', { unit: u, open: u.a5Open }); } if (m.chequer) { u.a5White = !u.a5White; u.a5Black = !u.a5White; fightEmit(F, 'a5Chequer', { unit: u, white: u.a5White }); } if (m.halfLight && lit0 && lit0 !== u) u.a5Half = true; }
      // the Cork Vest: three turns under, then up
      for (const h of F.units) if (h.side === 'hero' && h.down && M(h).floats && !h.a5Floated) { h.a5Under = (h.a5Under || 0) + 1; if (h.a5Under > 3) { h.a5Floated = true; h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * M(h).floats)); h.next = F.now + 100 / h.spd * 0.6; if (typeof fightCleanse === 'function') fightCleanse(h); fightEmit(F, 'fxEnd', { unit: h, id: 'revive', how: 'rise', heal: h.hp }); fightEmit(F, 'a5Float', { unit: h }); fightBoon(F, h, 'floats'); } }
    }
    return out;
  };
  // ---- trades: Hard Bargain gives a second one each round; the Captain's Hat brings one or two along to fights that have none
  if (typeof trDo === 'function') {
    const mk0 = makeFight; makeFight = function () { const F = mk0.apply(this, arguments), n = Math.max(0, ...F.units.filter(h => h.side === 'hero').map(h => M(h).swapHat || 0)); if (F.tr && n) { F.tr.hat = n; if (!F.tr.on) { F.tr.on = F.tr.free = F.tr.byHat = true; F.tr.skip = 1e9; } } return F; };
    const nt1 = fightNextTurn; fightNextTurn = function (F) { const r = nt1.apply(this, arguments), R = F.tr; if (R && R.byHat && !R.hat) R.free = false; return r; };
    const td0 = trDo; trDo = function (F) { const R = F.tr, r = td0.apply(this, arguments); if (!r) return r; if (!R.byHat && F.mods && F.mods.twoTrades && R.two !== R.n) { R.two = R.n; R.free = true; } else if (R.hat) { R.hat--; R.free = R.byHat ? R.hat > 0 : true; if (!R.byHat) fightBoon(F, F.turn, 'swapHat'); } return r; };
  }
  // ---- his sister: twice in a boss fight, and nobody falls while she's looking
  if (typeof SisStep !== 'undefined') { const ss0 = SisStep.start; SisStep.start = function (F) { const r = ss0.apply(this, arguments); if (F.mods && F.mods.sisHold) F.a5Hold = true; if (F.mods && F.mods.sisTwice && !F.sis2 && F.units.some(u => u.side === 'enemy' && KITS[u.kind].boss)) { F.sis2 = true; F.sisUsed = false; } return r; }; }
  // the Ninth Harpoon: what she missed comes home as her turn starts, before her menu
  const tm0 = turnMends; turnMends = function (F, u) {
    if (u.side === 'hero' && u.a5Lost && u.a5Lost.length && !u.down) { const L = u.a5Lost, E = live(F, 'enemy').filter(e => !e.passive); u.a5Lost = null; if (E.length) { let n = 0, t = L.find(q => !q.t.down && !q.t.off); t = t ? t.t : E[0]; for (const q of L) n += q.n; sigHit(F, t, n); fightEmit(F, 'a5Back', { unit: t, from: u, n, k: L.length }); fightBoon(F, u, 'comesBack5'); } }
    return tm0.apply(this, arguments);
  };
  const tf0 = turnFxTime; turnFxTime = function (type, d) { return type === 'a5Back' ? 1.1 : tf0.apply(this, arguments); };
  // ---- the Patchwork Coat
  const fa0 = fightAfflict; fightAfflict = function (F, u, id, o = {}) {
    const D = FX[id], by = o.by, n = M(u).sendBack; if (D && D.bad && n && u.side === 'hero' && !u.down && by && by.side === 'enemy' && !by.down && (u.a5Sent || 0) < n && !fxBlocked(u, id)) { u.a5Sent = (u.a5Sent || 0) + 1; fightEmit(F, 'a5Sent', { unit: by, from: u, id }); fightBoon(F, u, 'sendBack'); return fa0.call(this, F, by, id, Object.assign({}, o, { by: u })); }
    return fa0.apply(this, arguments);
  };
  // ---- swapping
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const r = sw0.apply(this, arguments); if (r) { F.a5Swaps = (F.a5Swaps || 0) + 1; if (M(out).handOver) { inn.a5Hand = M(out).handOver; fightBoon(F, out, 'handOver'); } } return r; };
  // ---- the boons that belong to the act's rules
  if (typeof lnFeel === 'function') { const f0 = lnFeel; lnFeel = function (F) { const r = f0.apply(this, arguments); for (const u of F.units) if (u.side === 'hero' && M(u).seaLegs && u.lnM < 1) u.lnM = 1; return r; }; }
}
// how many elites and bosses this run has beaten (the Medal Jacket)
if (typeof Run !== 'undefined' && Run.afterFight) { const af = Run.afterFight; Run.afterFight = function (F, kind) { if (this.s && F && F.over === 'won' && (kind === 'elite' || kind === 'boss')) this.s.a5Won = (this.s.a5Won || 0) + 1; return af.apply(this, arguments); }; }

// ---------------------------------------------------------------- what you see of it
if (typeof View !== 'undefined' && View.on && typeof FX_KINDS !== 'undefined') {
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  // the door, on the front of a wave, going across the stage into them
  FX_KINDS.a5Door = (q, e, u, dt) => {
    const k = clamp(dt / 0.42, 0, 1), x = lerp(e.x0, e.x1, k * k * (3 - 2 * k)), y = lerp(e.y0, e.y1, k), d = Math.sign(e.x1 - e.x0) || 1, gone = clamp((dt - 0.44) / 0.4, 0, 1); if (gone >= 1) return;
    q.save(); q.globalAlpha = 1 - gone; for (let i = 0; i < 30; i++) { const z = j => hash2(i, j, 7001), b = z(1) * 54, h = (22 * Math.exp(-b / 22) + 5 * z(2)) * (1 - gone); px(q, x + d * (16 - b), y - h, 3, h, i % 3 ? '#3a86a8' : '#7cc8d8'); px(q, x + d * (16 - b), y - h - 1, 3, 2, '#e8fcff'); }
    for (let i = 0; i < 14; i++) { const z = j => hash2(i, j, 7003), v = (dt * (1.6 + z(1)) + z(2)) % 1; px(q, x + d * (18 + 16 * v * z(3)), y - 16 - 26 * Math.sin(v * Math.PI) * z(4), 2, 2, '#f4ffff'); }
    q.translate(Math.round(x), Math.round(y - 12 - (k >= 1 ? 16 * Math.sin(gone * 3) : 0))); q.rotate(d * (-0.28 + (k >= 1 ? 1.6 * gone : 0.1 * Math.sin(dt * 20)))); px(q, -21, -4, 42, 8, '#1a120e'); px(q, -20, -3, 40, 6, '#a83a2c'); px(q, -20, -3, 40, 1, '#e87a58'); px(q, -20, 2, 40, 1, '#6a1e18'); for (const a of [-17, -3, 11]) px(q, a, -2, 9, 3, '#8a2c22'); px(q, 14, -1, 2, 2, '#ffd880'); q.restore();
  };
  // a rope thrown round them, drawn tight
  FX_KINDS.a5Rope = (q, e, u, dt) => { const k = clamp(dt / 0.16, 0, 1), out = clamp((dt - 0.75) / 0.25, 0, 1), w = lerp(34, e.w, k); if (out >= 1) return; q.save(); q.globalAlpha = 1 - out; for (let r = 0; r < 3; r++) { const y = e.y - e.h * (0.32 + r * 0.14); for (let i = -14; i <= 14; i++) { const a = i / 14, X = e.x + a * w, Y = y + 5 * (1 - a * a) + r; px(q, X - 1, Y, 3, 3, '#2a1c10'); px(q, X - 1, Y, 3, 2, (i + r) & 1 ? '#d8b078' : '#a07c48'); } } q.restore(); };
  // a crooked rainbow out of one enemy into the rest
  FX_KINDS.a5Split = (q, e, u, dt) => { const C = ['#ff6a6a', '#ffb060', '#fff07a', '#7af0a0', '#7ac8ff', '#b890ff'], k = clamp(dt / 0.12, 0, 1), out = 1 - clamp((dt - 0.18) / 0.22, 0, 1); if (out <= 0) return; q.save(); q.globalAlpha = out; const n = 26; C.forEach((c, j) => { for (let i = 0; i < n * k; i++) { const v = i / n, x = lerp(e.x0, e.x1, v), y = lerp(e.y0, e.y1, v) + (j - 2.5) * 5 * Math.sin(v * Math.PI); px(q, x, y, 5, 2, c); } }); q.restore(); };
  // shots coming home from off the side: harpoons, a line on each
  FX_KINDS.a5Home = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const s = dt - i * 0.09, k = clamp(s / 0.26, 0, 1); if (s < 0 || s > 0.7) continue; const x0 = e.x + 330, y0 = e.y - 150 + i * 26, x = lerp(x0, e.x - 4 + i * 3, k * k), y = lerp(y0, e.y - 6 + i * 4, k * k), a = Math.atan2(e.y - y0, e.x - x0); q.save(); q.globalAlpha = 1 - clamp((s - 0.45) / 0.25, 0, 1); q.translate(Math.round(x), Math.round(y)); q.rotate(a); px(q, -26, -1, 28, 2, '#8a6a44'); px(q, -26, -1, 28, 1, '#d8b078'); px(q, 0, -3, 7, 6, '#46566a'); px(q, 2, -2, 8, 3, '#d0e0f0'); px(q, 8, -1, 4, 1, '#ffffff'); px(q, -30, -3, 5, 3, '#e8503c'); if (k < 1) for (let j = 0; j < 8; j++) px(q, -32 - j * 7, j % 3 - 1, 5, 1, '#bfe8ff'); q.restore(); } };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), T = e.t, v = e.unit && this.of(e.unit), f = e.from && this.of(e.from), P = (u, d = 24) => { const w = this.of(u); return { x: w ? w.x : u.x, y: (w ? w.y : u.y) - d }; };
    if (e.type === 'a5Door' && v && f) { const T1 = T + 0.42; Fx.list.push({ type: 'a5Door', x0: f.x + 14, y0: f.y + 2, x1: v.x - 12, y1: v.y + 2, t0: T, life: 0.86, front: true }); this.num(e.unit, e.n, T1 - T, null, null, T1); this.shake = { t0: T1, amp: 3.4, dir: 1, len: 0.24 }; Sfx.play('lnWave'); Sfx.play('edgHeavy', 0.42); }
    if (e.type === 'a5Tied' && v) { Fx.list.push({ type: 'a5Rope', x: v.x, y: v.y, w: 17, h: Math.max(44, (KITS[e.unit.kind].pickY || 40) * 1.4), t0: T, life: 1.0, front: true }); this.num(e.unit, null, 0, 'TIED UP', 'slow', T + 0.1); Sfx.play('hvCreak'); }
    if (e.type === 'a5Prism') { const a = P(e.from, 30); for (const o of e.units) { const b = P(o, 30); Fx.list.push({ type: 'a5Split', x0: a.x, y0: a.y, x1: b.x, y1: b.y, t0: T, life: 0.4, front: true }); this.num(o, e.n, 0.1, null, null, T + 0.1); } Sfx.play('ting'); }
    if (e.type === 'a5Back' && v) { const b = P(e.unit, 30); Fx.list.push({ type: 'a5Home', x: b.x, y: b.y, n: Math.min(5, e.k), t0: T, life: 1.2, front: true }); this.num(e.unit, e.n, 0.3, null, null, T + 0.3); this.shake = { t0: T + 0.27, amp: 2.6, dir: -1, len: 0.2 }; Sfx.play('whoosh'); Sfx.play('edgHeavy', 0.26); }
    if (e.type === 'a5Shrunk' && v) this.num(e.unit, null, 0, 'SMALLER: -' + Math.round(e.k * 100) + '%', 'slow', T + 0.25);
    if (e.type === 'a5Sent' && v) { this.num(e.unit, null, 0, 'YOU KEEP IT', 'bad', T + 0.1); Sfx.play('trToss'); }
    if (e.type === 'a5Course') this.num(e.unit, null, 0, 'COURSE SET: ' + String(e.el).toUpperCase(), 'haste', T + 0.2);
    if (e.type === 'a5Wound') { this.num(e.unit, null, 0, 'WOUND UP', 'haste', T + 0.1); Sfx.play('bmSwing'); }
    if (e.type === 'a5Again') this.num(e.unit, null, 0, 'GO AGAIN', 'haste', T + 0.1);
    if (e.type === 'a5Bench') this.num(e.from, null, 0, 'THE BENCH: +' + e.n + ' HP', 'heal', T + 0.3);
    if (e.type === 'a5Float' && v) { this.num(e.unit, null, 0, 'AFLOAT', 'haste', T + 0.2); Sfx.play('lnWave'); }
    return r;
  };
}

// ---------------------------------------------------------------- their looks in the hand
if (typeof WEAPON_LOOKS !== 'undefined') {
  const BONE = ['#4e4638', '#a09478', '#e6dec4', '#fffdf2'], BRASS = ['#4a2e0c', '#9a6a20', '#dca844', '#ffeaa8'], ROPE = ['#3a2a18', '#7a5c34', '#b8945a', '#ecd49a'], INK = ['#070c1c', '#16223e', '#34507a', '#88b0dc'], STEEL = ['#1e2634', '#5c6c80', '#a8b8c8', '#ffffff'], RED = ['#3a0a10', '#8a2028', '#d84a40', '#ffb0a0'], SEA = ['#0c3a5a', '#2a8ab8', '#8ae0f4', '#f0ffff'], PAPER = ['#8a7450', '#d0b884', '#f4e6bc', '#fffdf0'], WHITE = ['#7a7688', '#c8c4d4', '#f4f0f8', '#ffffff'];
  Object.assign(WEAPON_LOOKS, {
    // Whalebone: a long pale rib, thick along its back, bending down and then up again; no guard, a rope round the grip, the whale's ribbon
    whalebone: { blade: { half: [[0, 1.4, 1.2], [0.08, 2.5, 0.8], [0.3, 3.0, 0.2], [0.55, 3.0, 0.2], [0.78, 2.2, 1.0], [0.92, 1.0, 1.9], [1, -0.8, 1.9]], core: [0.1, 0.5] }, steel: BONE, guard: ROPE.slice(0, 3), grip: '#5a4228', soul: ['#2a7ab0', '#8ad8f4', '#f0ffff'], x: ['a5bone'] },
    deadReckoning: { cover: PAPER, trim: BRASS, corners: 'none', emblem: 'none', crystal: SEA, page: ['#8a7450', '#d0b884', '#f4e6bc', '#fffdf0'], shape: 'rect', w: 1.02, h: 0.7, x: ['a5chart'], glow: '#8ae0f4' },
    marlinspike: { len: 25, w: 0.6, blade: 'needle', guard: 'a5none', steel: STEEL, guardC: ROPE, core: SEA, x: ['a5spike'] },
    ribBow: { wood: BONE, tips: BONE, grip: ROPE, len: 15.5, bend: 3.6, flex: 1.2, x: ['a5rib'] },
    deckLamp: { wood: ROPE, brass: BRASS, lamp: ['#a85a10', '#ffa838', '#ffe8a0', '#ffffff'], cage: 'a5deck', crook: 'hook', bells: 0, glow: '#ffc060' },
    ninthHarpoon: { wood: ['#3a2416', '#7a4e2c', '#b88450', '#f0cc94'], tips: STEEL, grip: RED, len: 14, bend: 2.6, glow: '#8ad8f4', x: ['a5harp'] },
    telescope: { len: 29, w: 0.6, blade: 'needle', guard: 'a5none', steel: STEEL, guardC: BRASS, core: RED, x: ['a5scope'] },
    speakTrumpet: { wood: INK, brass: BRASS, lamp: ['#a86a10', '#ffc850', '#fff4c0', '#ffffff'], cage: 'a5horn', crook: 'fork', bells: 0, glow: '#ffd870', aura: 'motes' },
    theCrank: { cover: ['#123a30', '#1f5a4a', '#3a8a70', '#8ad0b0'], trim: BRASS, corners: 'caps', emblem: 'gem', crystal: ['#a86a10', '#ffc850', '#fff4c0', '#ffffff'], shape: 'rect', w: 1, h: 1.08, x: ['a5crank'], glow: '#ffe08a' },
    theBrolly: { cover: RED, trim: BRASS, corners: 'none', emblem: 'none', crystal: ['#c08a20', '#ffe070', '#ffffe0', '#ffffff'], shape: 'rect', w: 0.4, h: 0.5, x: ['a5brolly'], glow: '#ffe8a0' },
    tweezers: { len: 28, w: 0.4, blade: 'none', guard: 'a5none', steel: WHITE, guardC: BRASS, core: SEA, x: ['a5tweez'], glow: '#c8f0ff' },
  });
  const R = a => Looks.ramp(a);
  if (typeof lookSwordX === 'function') { const sx = lookSwordX; lookSwordX = function (H, T, P) {
    sx(H, T, P); const X = P.lookX; if (!X || !X.includes('a5bone')) return; const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return; const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), q = k => 1.8 + Math.max(1.5, L - 1.8) * k, S = R(BONE), O = R(ROPE), C = R(RED);
    for (const k of [0.16, 0.34, 0.52, 0.7]) prLine(at(q(k), 1.8), at(q(k) + 3.4, 1.4), S.d, true); prLine(at(q(0.1), -0.2), at(q(0.76), 0), S.h, true);          // (the long grain of it)
    prPart(); for (const d of [-0.6, 0.8, 2.2]) prCap(at(d, -1.6), at(d + 0.5, 1.8), 0.7, 0.7, O, 0.6);
    const e = at(-3); prPart(); prChain([e, { x: e.x - 2, y: e.y + 2.4 }, { x: e.x - 1.2, y: e.y + 5.4 }, { x: e.x - 2.8, y: e.y + 7.6 }], [0.9, 0.9, 0.8, 0.3], C, 0.6); prDot({ x: e.x - 1.4, y: e.y + 4.4 }, C.h);
  }; }
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    const X = L.x || []; if (!X.some(f => /^a5/.test(f))) return lr(at, L); const S = R(L.steel), G = R(L.guardC), C = R(L.core), n = L.len;
    if (X.includes('a5spike')) {          // one long cone of steel, polished down one side, a rope's loop round the hand
      prPart(); prChain([at(1.4), at(7), at(16), at(n)], [2.3, 2.0, 1.2, 0.25], S, 0.55); prLine(at(3, -0.9), at(n - 3, -0.2), S.h, true); prLine(at(3, 1.1), at(n - 7, 0.4), S.d, true); prPart(); prCap(at(0.6, -2.4), at(0.6, 2.4), 0.8, 0.8, G, 0.6); prPart(); prChain([at(0.4, 2.2), at(-2.4, 4.4), at(-5.2, 3), at(-4.4, 0)], [0.7, 0.7, 0.7, 0.7], G, 0.6); prDot(at(-3, 4.2), G.h); prPart(); prCap(at(-0.6), at(-4.4), 0.9, 1.2, R(['#2a1a14', '#5a3a28', '#8a6040', '#c89a68']), 0.6);
    } else if (X.includes('a5scope')) {          // three brass tubes, each out of the last, and a blade out of the end where the eye goes
      prPart(); prCap(at(1), at(8.6), 2.5, 2.4, G, 0.55); prPart(); prCap(at(8.6), at(14.6), 1.9, 1.8, G, 0.55); prPart(); prCap(at(14.6), at(19.4), 1.3, 1.2, G, 0.55); for (const [d, w] of [[8.4, 2.8], [14.4, 2.1], [19.2, 1.6]]) { prPart(); prCap(at(d, -w), at(d, w), 0.7, 0.7, G, 0.6); prDot(at(d, -w + 0.4), G.h); }
      prLine(at(2, -1.4), at(18, -0.5), G.h, true); prPart(); prCap(at(20), at(n), 0.9, 0.25, S, 0.6); prLine(at(20.6), at(n - 1), S.h, true); prPart(); prCap(at(4, -2.4), at(4, 2.4), 0.9, 0.9, C, 0.6); prDot(at(4, -1), C.h); prPart(); prCap(at(-0.4), at(-3.4), 1.3, 1.6, G, 0.6); prDot(at(-3.2, -0.4), G.h);
    } else {          // the tweezers: two arms from one point, bowed apart, meeting at the tip
      for (const s of [-1, 1]) { prPart(); prChain([at(-2, 0), at(4, s * 1.9), at(13, s * 2.3), at(n - 4, s * 0.8), at(n, s * 0.15)], [1.0, 0.95, 0.85, 0.6, 0.25], S, 0.6); prLine(at(4, s * 2.2), at(n - 5, s * 1.1), s < 0 ? S.h : S.d, true); }
      for (const d of [6.4, 8, 9.6]) for (const s of [-1, 1]) prDot(at(d, s * 2.3), S.d); prPart(); prEll(at(-2.6), 1.4, 1.4, G, 0.5); prDot(at(-3, -0.4), G.h); prDot(at(n, 0), C.h);
    }
  }; }
  if (typeof lookBookX === 'function') { const bx = lookBookX; lookBookX = function (at, Rr, L, w, h, lit, open) {
    bx(at, Rr, L, w, h, lit, open); const X = L.x || [], T = Rr.gold, P = R(PAPER), C = R(RED), I = R(SEA);
    if (X.includes('a5chart')) {          // folds of the chart standing up like a fan, wider when she's casting
      const n = open ? 7 : 5, sp = open ? 1.05 : 0.62, r = open ? 11 : 9; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * sp / (n - 1) * 2, b = a + sp / (n - 1) * 2, p = v => at(Math.sin(v) * r, -h * 0.2 - Math.cos(v) * r); prPart(); prPoly([at(0, h * 0.5), p(a), p(b)], P, i & 1 ? 0.2 : 0.7); prLine(at(0, h * 0.4), p(a), i & 1 ? P.d : P.h, true); }
      const c = v => at(Math.sin(v) * r * 0.72, -h * 0.2 - Math.cos(v) * r * 0.72); for (let i = 0; i < 6; i++) prDot(c((i - 2.5) * sp * 0.34), i === 4 ? C.l : I.m); prDot(c(0.5 * sp), C.h);
    }
    if (X.includes('a5crank')) { const a = open ? w : w + 0.2, k = (typeof App !== 'undefined' && App.wall || 0) * (lit ? 9 : 1.2), c = at(a + 0.8, 0), e = { x: c.x + Math.cos(k) * 3.4, y: c.y + Math.sin(k) * 3.4 }; prPart(); prCap(at(a - 0.6, 0), c, 0.9, 0.9, T, 0.6); prPart(); prCap(c, e, 0.7, 0.7, T, 0.6); prPart(); prCap(e, { x: e.x + 1.6, y: e.y }, 0.9, 0.9, C, 0.6); prDot(c, T.h); }
    if (X.includes('a5brolly')) {
      const W = R(WHITE), at0 = at; at = (a, b) => at0(a / (L.w || 1), b / (L.h || 1)); if (open) { const top = at(0, -14), p = i => at((i - 3) * 3.6, -4.4 - (i % 3 ? 1.4 : 0)), m = i => at((i - 3) * 2.6, -11 + Math.abs(i - 3) * 0.7); prLine(at(0, -13), at(0, 5), T.m, true); prPart(); prPoly([p(0), m(0), m(1), top, m(5), m(6), p(6), p(5), p(4), p(3), p(2), p(1)], C, 0.6); for (const i of [1, 3, 5]) for (const o of [-0.7, 0, 0.7]) { const a = p(i - 0.5), b = m(i - 0.5); prLine(at(0, -13), { x: b.x + o, y: b.y }, W.l, true); prLine({ x: b.x + o, y: b.y }, { x: a.x + o * 1.3, y: a.y }, W.l, true); } for (let i = 0; i <= 6; i++) prDot(p(i), T.h); prPart(); prCap(top, at(0, -16.4), 0.6, 0.3, T, 0.6); for (let i = 0; i <= 6; i++) prDot(p(i), T.h); }
      else { prPart(); prPoly([at(-3, 4), at(-1.8, -2), at(0, -13), at(1.8, -2), at(3, 4), at(0, 5)], C, 0.6); prLine(at(-1.2, 3.4), at(-0.2, -11), W.h, true); prLine(at(0, 4), at(0, -9), W.l, true); prLine(at(1.8, 3.4), at(0.5, -7), C.d, true); prPart(); prCap(at(0, -13), at(0, -15.4), 0.6, 0.25, T, 0.6); prPart(); prCap(at(-2, -1), at(2, -1), 0.7, 0.7, T, 0.6); prPart(); prChain([at(0, 5), at(0, 9.4), at(2, 10.6), at(3.4, 8.8)], [0.7, 0.8, 0.8, 0.6], T, 0.6); }
    }
  }; }
  if (typeof lookBow === 'function') { const lb = lookBow; lookBow = function (G, B, Rr, p) {
    lb(G, B, Rr, p); const L = Looks.of('archer') || {}, X = L.x || []; if (!X.includes('a5rib') && !X.includes('a5harp')) return; const add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL, W = R(L.wood), O = R(ROPE), S = R(STEEL), C = R(RED);
    if (X.includes('a5rib')) for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) { const d = { x: B.n.x * sd, y: B.n.y * sd }; prLine(add(mid(g, m, 0.3), [u, 0.8]), add(mid(m, tip, 0.8), [u, 0.7]), W.h, true); for (const k of [0.4, 0.9]) prDot(mid(g, m, k), W.d); prPart(); prCap(tip, add(tip, [d, 1.6], [u, sd * 0.4 + 1.4]), 1.0, 0.5, W, 0.6); for (const k of [0.55, 0.75]) { prPart(); prCap(add(mid(m, tip, k), [u, -1.1]), add(mid(m, tip, k), [u, 1.2]), 0.4, 0.4, O, 0.6); } }
    else { const a = add(g, [u, 1.4]), b = add(g, [u, 9.6]); prPart(); prCap(a, b, 0.9, 0.7, W, 0.6); prPart(); prPoly([add(b, [B.n, -2.2], [u, -1.6]), add(b, [u, 4.2]), add(b, [B.n, 2.2], [u, -1.6]), add(b, [u, 0.2])], S, 0.5); prDot(add(b, [u, 3.4]), S.h); prDot(add(b, [B.n, -1.6], [u, -0.8]), S.h);
      const e = add(g, [u, 6]); prPart(); prChain([e, { x: e.x - 0.6, y: e.y + 3 }, { x: e.x + 1, y: e.y + 6 }], [0.8, 0.8, 0.3], C, 0.6); prDot({ x: e.x - 0.4, y: e.y + 2.4 }, C.h); prPart(); for (const k of [-1.2, 0, 1.2]) prDot(add(g, [B.n, k], [u, 1]), O.l); }
  }; }
  if (typeof lookLantern === 'function') { const ll = lookLantern; lookLantern = function (G, Rr, p) {
    ll(G, Rr, p); const L = Looks.of('healer'); if (!L || (L.cage !== 'a5deck' && L.cage !== 'a5horn')) return; const B = R(L.brass), lit = R(L.lamp), g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : Rr.dim, c = G.lamp, P = (x, y) => ({ x: c.x + x, y: c.y + y }), D = R(INK);
    if (L.cage === 'a5deck') {          // a square iron box with a pane each side and a chimney, on a hook that swings
      prPart(); prPoly([P(-3.6, -2.8), P(3.6, -2.8), P(3.6, 3.8), P(-3.6, 3.8)], D, 0.5); prPart(); prPoly([P(-2.5, -1.8), P(2.5, -1.8), P(2.5, 2.8), P(-2.5, 2.8)], LR, 0.3); prLine(P(0, -1.8), P(0, 2.8), D.d, true); prDot(P(-1.2, 0.2), LR.h); prDot(P(1.2, 0.2), LR.h); prPart(); prCap(P(-2, -3.6), P(2, -3.6), 0.8, 0.8, B, 0.6); prPart(); prCap(P(0, -4.2), P(0, -5.8), 1.0, 0.8, B, 0.6); prPart(); prCap(P(-3.8, 4.2), P(3.8, 4.2), 0.7, 0.7, B, 0.6); prDot(P(-2.6, 4), B.h); prDot(P(-1.4, -3.8), B.h); for (const s of [-1, 1]) prDot(P(s * 3.2, 0.4), D.h);
    } else {          // the trumpet: a brass cone pointing where she is, a red cord on it
      const T = R(RED); prPart(); prPoly([P(-3.6, -1), P(4.2, -4.4), P(5.4, 0), P(4.2, 4.4), P(-3.6, 1)], B, 0.6); prLine(P(-3, -0.8), P(4, -3.6), B.h, true); prLine(P(-3, 0.9), P(4, 3.6), B.d, true); prPart(); prEll(P(4.9, 0), 1.5, 4.4, B, 0.4); prPart(); prEll(P(5, 0), 0.9, 3.2, LR, 0.4); if (g > 0.25) prDot(P(5, -1), LR.h); prPart(); prCap(P(-3.6, 0), P(-5.4, 0), 1.0, 1.4, B, 0.6); prPart(); prChain([P(-2, 1), P(-1, 4.6), P(1.6, 2.6)], [0.5, 0.5, 0.5], T, 0.6); prDot(P(-1, 5.4), T.h); }
  }; }
}

// ---------------------------------------------------------------- their pictures in the bags
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    a5bone: '........ww./......wwcl./.....wccl../....wccl.../...wccl..../...wcl...../..wcl....../..bb......./.bb......../r.b......../.r.........',
    a5chart: '...ccccc.../..cwDcwDc../.cwwDcwDcc./cwwwDcwDccc/cwwwDcwDcrc/.cwwDcwDcc./..cwDcwDc../...cwcDc.../....cwc..../.....y...../...........',
    a5spike: '.........w./........wl./.......wls./......wls../.....wlls../....wlls.../...wlls..../..bbls...../.b..b....../.b..b....../..bb.......',
    a5rib: '..cww....../.w..cw...../.w...cw..../.w....cw.../.w....bb.../lllllllllww/.w....bb.../.w....cw.../.w...cw..../.w..cw...../..cww......',
    a5lamp: '.....oo..../....o..o.../.....bb..../....yyyy.../..CCCCCCC../..CyyCyyC../..CywCwyC../..CywCwyC../..CyyCyyC../..CCCCCCC../..ooooooo..',
    a5harp: '.CC....ss../w..CC..sws./w....C.lws./w....Clb.../w...bbb..../w..bbb...../w.bbbr...../wbbb.Cr..../wb...C.r.../w..CC....../.CC........',
    a5scope: '.........w./........wl./......yyl../.....ywyo../....yyyo.../...yrro..../..ywyo...../.yywyo...../yywyo....../.yyo......./..o........',
    a5horn: '........yy./......yywo./....yywyyo./..yywyyyo../yyywyyyyo../yoooyyyo.../.rr.ooyo.../.r...rroo../..rrr..oo../.........../...........',
    a5crank: 'CCCCCCCC.../CcccccCw.../CcyyycCl.../CcyoycCyyyy/CcyyycCw..y/CcccccCl..y/CcccccCw.rr/CCCCCCCl.rr/DDDDDDDD.../.wlwlwl..../...........',
    a5brolly: '.....y...../...ccwcc.../..cwwwwcc../.cwwcwwccc./ccwwcwwcccc/c.cw.y.cc.c/.....y...../.....y...../.....y...../...y.y...../...yyy.....',
    a5tweez: '.........w./........ww./.......wsl./......w.sl./.....w..sl./....w..sl../...w..sl.../..w.ssl..../..wsl....../.yyy......./.yy........',
    a5coat: '..CC...CC../.CwCrrrCcC./CwcCrwrCyyC/CrrCccCCyyC/CC.CwycC.CC/C..CcywC..C/...CyycC.../...CrrwC.../..CcrrCcC../..CwwCyyC../..CC...CC..',
    a5medal: '..rr...rr../...rr.rr.../...rrrrr.../....rrr..../...CCCCC.../..CwwyyyC../.CwyyyyyoC./.CwyyoyyoC./.CyyyyyooC./..CyyoooC../...CCCCC...',
    a5cork: '..CC...CC../.CbbCCCbbC./.CbwCbCbwC./.CbbCbCbbC./.CCCCCCCCC./.CbwCbCbwC./.CbbCbCbbC./.CbbCbCbbC./.CCCCCCCCC./.CbbC.CbbC./..CC...CC..',
    a5table: 'CCCCCCCCC../CwwwwwwwwC./CwDwDDwDwC./CwDwDDwDwC./CwwwwwwwwC./CcwwccwwcC./CwccwwccwC./CwwwwwwwwC./CwDwDDwDwC./CCCCCCCCCC./...........',
    a5hat: '...CCCCC.../..CcwcccC../..CcwcccC../..CcwcccC../..CyyyyyC../..CcccccC../CCCCCCCCCCC/CwccccccccC/.CCCCCCCCC./.........../...........',
    a5prism: '.....w...../....CwC..../....CwC..r./...CwwcC.r./...CwwcCryy/..CwwwccCyg/w.CwwwccCgg/wwwwwwcccbb/.CwwwwcccCb/CCCCCCCCCCC/...........',
    a5captain: '...CCCCC.../.CCcccccCC./CcccyyycccC/CccyywyyccC/.CccyyyccC./CyyyyyyyyyC/CoooooooooC/.CCCCCCCCC./..DDDDDDD../.........../...........',
    a5watch: '..CC.y.CC../.CcCyyyCcC./CcccCyCcccC/CcCccwccCcC/CC.CcwcC.CC/C..CcwcC..C/...CcwcC.../..CccwccC../..CccwccC../.CcccwcccC./.CCCCCCCCC.',
    a5door: '.CCCCCCC.../.CwwwwwD.../.CwcccwD.../.CwcccwD.../.CwcccwD.../.CwwwwyD.../.CwwwwyD.../.CwcccwD.../.CwcccwD.../.CwwwwwD.../.CCCCCCC...',
    a5boater: '.........../...CCCCC.../..CwwcccC../..CwwcccC../..CrrrrrC../..CrrrrrC../CCCCCCCCCCC/CwwcccccccC/.CCCCCCCCC./.........../...........',
    a5chequer: '..CC...CC../.CwCCCCCDC./CwwCwwDCDDC/CDDCwwDCwwC/CC.CDDwC.CC/C..CDDwC..C/...CwwDC.../...CwwDC.../..CDDCwwC../..CDDCwwC../..CC...CC..',
    a5stone: '.........../..CCCCCC.../.CwwcccDCC./CwwcccccDDC/CwccccccDDC/CcccccccDDC/.CCCCCCCDC./...bbbCCC../.........../.........../...........',
    a5sail: 'C........../CC........./CwC......../CwcC......./CwrrC....../CwrrcC...../CwcccDC..../CwcyyDDC.../CwcyyDDDC../CCCCCCCCCC./.CDDDDDDC..',
    a5paper: '...CCCCC.../..CwrrrrC../.CwrwrrrrC./.CrwrrrrDC./.CrwrryrDC./.CrwrryrDC./.CrrrrrrDC./..CrrrrDC../...CCCCC.../.....y...../.....y.....',
    a5chip: '.........../...CC....../..CwwCC..../..CwwwcCC../.CwwwcccDC./.CwwccccDC./CwwcccDDC../CCCCcDDC.../....CCC..../.........../...........',
    a5spring: '.CCCCCC..../C......C.../.CCCCCCC.../C.......C../.CCCCCCCC../C........C./.CCCCCCCC../C.......C../.CCCCCCC.../..C....C.../...CCCC....',
    a5glass: '...CCCC..../...CwwC..../...CwcC..../...CwcC..../...CwDC..../...CwDC..../..CwwDDC.../.CwcDDDDC../.CwDDwDDC../.CDDDDDDC../..CCCCCC...',
    a5ropes: '..CCCC...../.CwcDwC..../CwcC.CDC.../CcC...CDC../CDC...CwC../.CDC.CwcC../..CwDwcCDC./...CCCC.CDC/........CwC/........CcC/.........C.',
    a5harpoon: '.........CC/........CwC/.....C.CwcC/....CCCwcC./.....CwcC../....bCcCC../...bb..C.../..bbr....../.bb.rr...../bb...r...../b..........',
  });
  Object.assign(IT_SPECIAL, { whalebone: 'a5bone', deadReckoning: 'a5chart', marlinspike: 'a5spike', ribBow: 'a5rib', deckLamp: 'a5lamp', ninthHarpoon: 'a5harp', telescope: 'a5scope', speakTrumpet: 'a5horn', theCrank: 'a5crank', theBrolly: 'a5brolly', tweezers: 'a5tweez', patchCoat: 'a5coat', medalJacket: 'a5medal', corkVest: 'a5cork', tideTable: 'a5table', secondHat: 'a5hat', prism5: 'a5prism', captainsHat: 'a5captain', firstWatch: 'a5watch', oldDoor: 'a5door', strawBoater: 'a5boater', chequerCoat: 'a5chequer', ashWhetstone: 'a5stone' });
  Object.assign(IT_PAL, { whalebone: ['#a09478', '#e6dec4', '#5a4e3a'], deadReckoning: ['#a88a50', '#f0dca8', '#7a6034'], ribBow: ['#a09478', '#e6dec4', '#5a4e3a'], deckLamp: ['#26344e', '#6a80a8', '#141c2e'], theBrolly: ['#b03038', '#e8584c', '#701820'], theCrank: ['#1f5a4a', '#3a9a7a', '#103228'], patchCoat: ['#3a4a70', '#7a94c8', '#24304c'], medalJacket: ['#8a5e14', '#f0c04a', '#5a3c0a'], corkVest: ['#6a4a2a', '#d8a868', '#4a3018'], tideTable: ['#3a6a8a', '#a8d8ec', '#24485e'], secondHat: ['#4a3a5a', '#8a749a', '#30243c'], prism5: ['#6a88b8', '#d8f0ff', '#46608a'], captainsHat: ['#182850', '#3a5a98', '#0e1832'], firstWatch: ['#1c2c50', '#4a70b0', '#121c36'], oldDoor: ['#6a1e18', '#a83a2c', '#4a120e'], strawBoater: ['#a07c30', '#f4dc8c', '#6a5018'], chequerCoat: ['#6a6478', '#a8a2b4', '#3a3644'], ashWhetstone: ['#4e5a68', '#a0b0be', '#343e4a'] });
  Object.assign(IT_OWN, { starScale: ['scale', '#4a78b8', '#c8ecff', '#2c4c80'], whaleRope: ['a5ropes', '#5a7080', '#a8c4d0', '#3a4c58'], seaSilver: ['gem', '#6a88a0', '#e0f4ff', '#46607a'], oldHarpoon: ['a5harpoon', '#46566a', '#a8bcd0', '#2a3644'], patchedSail: ['a5sail', '#8a6a48', '#e8d4a8', '#b89868'], lanternPaper: ['a5paper', '#8a1c20', '#e8503c', '#a02c28'], tinMedal: ['a5medal', '#6a707c', '#c8d0dc', '#484e5a'], hullOak: ['tusk', '#5a3a1c', '#b07a44', '#3e2610'],
    lensChip: ['a5chip', '#3a9a88', '#c8fff0', '#24685c'], clockSpring: ['a5spring', '#b08030', '#f0cc70', '#7a5418'], weatherGlass: ['a5glass', '#5a7a98', '#d0e8f8', '#a8c4d8'], lampBrass: ['plate', '#9a6a1c', '#f4d070', '#6a4610'] });
}

// ---------------------------------------------------------------- the boons' pictures, and the keepsakes' (js/boonicons.js has the letters)
if (typeof BOON_ICONS !== 'undefined') {
  // a captain's hat, and what whoever has it has put on it
  const hat = (...top) => [...top, '..gJIIIIIIIJg..', '.gJIIIyyyIIIJg.', 'gJJIIyygyyIIJJg', 'gJJJIIyyyIIJJJg', '.gJJJJJJJJJJJg.', '..ggggggggggg..', '...............'];
  const I = {
    // a deck on the slope, and somebody standing up straight on it
    seaLegs: ['....rrrrrrr....', '....wwwwwww....', '....rrrrrrr....', '...www..www....', '...rrr...rrr...', '...www...wwww..', '...rrr....rrr..', '..www.....bbb..', '..rrr.....bbbb.', '..www........cc', '..bbb.....cccBB', '..bbbb.cccBBB..', '....cccBBB.....', '.cccBBB........', 'cBBB...........'],
    // a coin one way, an apple the other
    hardBargain: ['..ggg..........', '.gyyyg...ww....', 'gyyGyyg....w...', 'gyyGyyg.....w..', 'gyyGyyg...w.w.w', '.gyyyg.....www.', '..ggg.......w..', '..w.........m..', '.www.......b...', 'w.w.w....rrbrr.', '..w.....rrrrrrr', '..w.....rprrrrr', '...w....rrrrrrr', '....ww...rrrrr.', '..........rrr..'],
    // an eye with the moon in it
    nightVision: ['.i...........i.', '......vvv......', '...vvvnnnvvv...', '..vnnnyyynnnv..', '.vnnnyyyGGnnnv.', 'vnnnyyyGXXXnnnv', 'vnnnyyGXXXXnnnv', 'vnnnyyyGXXXnnnv', '.vnnnyyyGGnnnv.', '..vnnnyyynnnv..', '...vvvnnnvvv...', '......vvv......', '..i.........i..', '.......i.......', '...............'],
    // a ship's pump with the water coming
    manPumps: ['ccc............', '.ccccc.........', '....bcccc......', '......dbccc....', '......d.sss....', '......d.sSd....', '....ssssSSd....', '...sSSSSSSd....', '..sSd..sSSd....', '..sd...sSSd....', '..ii...sSSd....', '..iI...sSSd....', '.iII..ssSSdd...', '.iIIi.bbbbbbb..', 'iIIIIiBBBBBBB..'],
    // three hands up
    allHands5: ['......c.c......', '.....cc.cc.....', '.....ccccc.....', 'c.c..ccccc..c.c', 'c.cc..ccc..cc.c', 'cccc..ccc..cccc', '.ccc..rrr..ccc.', '.cc...rrr...cc.', '.vv...rrr...mm.', '.vvv..rrr..mmm.', '.vvv.rrRrr.mmm.', '.vXv.rrRrr.mMm.', '.vXvvrrRrrmmMm.', '..XvvrrRrrmmM..', '...............'],
    // the lighthouse, and where it's looking
    followLight: ['.....R.........', '....RrR......yy', '...RrrrR...yyyy', '...dyyyd.yyyyyy', '...dywydyyyyyyy', '...dyyyd.yyyyyy', '...ddddd...yyyy', '....nnn......yy', '....rrr........', '....nnn........', '...nnnnn.......', '...rrrrr.......', '...nnnnn.......', '..oooooooo.....', '.oooOooooOo....'],
    // nine scratches on a plank
    nineYears: ['...............', 'bbbbbbbbbbbbbbb', 'bcbbbbbbbbbbbbb', 'bnbnbnbnbbbbbbb', 'bnbnbnnnbbnbnbn', 'bnbnnnbnbbnbnbn', 'bnnnbnbnbbnbnbn', 'nnbnbnbnbbnbnbn', 'bnbnbnbnbbnbnbn', 'bbbbbbbbbbbbbbb', 'bbbbbbbbbcbbbbb', 'BBBBBBBBBBBBBBB', '...............', '...............', '...............'],
    // a rowing boat with a sack in it and space beside it
    roomInBoat: ['...............', '.........n.....', '........nnn....', '.........b.....', '........nnn....', '.......nnnnn...', 'c.....nnnnnnn.c', 'cc....nnnnnnncc', '.ccccccccccccc.', '.bbbbbbbbbbbbb.', '..bBBBBBBBBBb..', '...bbbbbbbbb...', '.ii..iii..iii..', 'iIIiiIIIiiIIIii', '...............'],
    // two cuts, one after the other
    sisTwo: ['...........w...', '..........wp...', '.........wp....', '........wp...w.', '.......wp...wp.', '......wp...wp..', '.....wp...wp...', '....wp...wp....', '...wp...wp.....', '..wp...wp......', '.wp...wp.......', 'wp...wp........', '....wp.........', '...wp..........', '...............'],
    // a shield with a ribbon on it
    sisGuard: ['..sssssssssss..', '.sSSSSSSSSSSSd.', '.sSppSSSSSppSd.', '.sSpppSSSpppSd.', '.sSppppRppppSd.', '.sSpppRRRpppSd.', '.sSppppRppppSd.', '.sSSppSpSppSSd.', '..sSSSppSpSSd..', '..sSSSpSSpSSd..', '...sSppSSpSd...', '....sSSSSSd....', '.....sSSSd.....', '......sdd......', '...............'],
    // two blades crossed inside half a ring
    bothHalf: ['....yyyyyyy....', '..yygg...ggyy..', '.yg.........gy.', '.yw.........wy.', 'yg.ws.....sw.gy', 'yg..ws...sw..gy', '.....ws.sw.....', '......wsw......', '......sws......', '.....sw.ws.....', '....sw...ws....', '..ggw.....wgg..', '...rg.....gp...', '..rr.g...g.pp..', '.rr.........pp.'],
    kHatSimon: hat('..........vv...', '.........vvv...', '........vvvX...', '...ggggvvvXgg..', '..gIIIIvvXIIIg.', '..gIIIIvXIIIIg.', '...............'.replace(/\./g, '.').slice(0, 2) + 'gIIIIIIIIIg..'.slice(0, 13), '..gJIIIIIIIJg..').slice(0, 15),
    kHatTess: hat('...............', '..........m....', '....ggggggmmg..', '...gIIIIIIImmM.', '..gIIIIIIIImMg.', '..gIIIIIIIIIIg.', '..gIIIIIIIIIIg.', '..gJIIIIIIIIJg.').slice(0, 15),
    kHatRival: hat('...............', '...............', '...ggggggggg...', '..grrIIIIIrrg..', '..gIrrIIIrrIg..', '..gIIrrIrrIIg..', '..gIIIrrrIIIg..', '..gIIrrIrrIIg..').slice(0, 15),
    kHatSister: hat('.pp...pp.......', '.pppRppp.......', '.pp.R.ppggggg..', '..gpIpIIIIIIg..', '..gIIIIIIIIIg..', '..gIIIIIIIIIg..', '..gIIIIIIIIIg..', '..gJIIIIIIIJg..').slice(0, 15),
    // a ribbon tied round an arm
    kSkipRibbon: ['...............', '.rrr.......rrr.', 'rprrr.....rrprr', 'rpRrrr...rrrRpr', 'rrR.rrrRrrr.Rrr', 'rrrRRrRRRrRRrrr', '.rrrrrRRRrrrrr.', '...rrrRRRrrr...', '.....rrRrr.....', '....rrr.rrr....', '...rrr...rrr...', '..rprr...rrpr..', '..rrr.....rrr..', '.rr.r.....r.rr.', '...............'],
    // the cat. It hasn't got an opinion
    kBoatCat: ['.a..........a..', '.aa........aa..', '.apa......apa..', '.appaaaaaappa..', '.aaaaAaaAaaaa..', 'aaaaaAaaAaaaaa.', 'aayyyaaaayyyaa.', 'aayXyaaaayXyaa.', 'aayXyaaaayXyaa.', 'aaaaaappaaaaaa.', 'nnaannnnnnaann.', '.aannnnnnnnaa..', '..aannnnnnaa...', '....aaaaaa.....', '...............'],
    // (area 4's two, which never got theirs) a crab with a ribbon on
    kCrabRibbon: ['.rr.........rr.', 'rr.r.......r.rr', 'rrrr.......rrrr', '.rr..w...w..rr.', '..r..k...k..r..', '..rr.r...r.rr..', '...rrrrrrrrr...', '..rrprrrrrrrr..', '..rriirrriirr..', '..rriiiJiiirr..', '..rriirrriirr..', '.rRrrrrrrrrrRr.', 'r.r.RRRRRRR.r.r', '..r.r.....r.r..', '.r..r.....r..r.'],
    // a lamp from the end of a pier
    kPierLamp: ['......ddd......', '.....d...d.....', '......ddd......', '....ddddddd....', '...ddddddddd...', '....sayyyas....', '....sywwwys....', '....sywwwys....', '....sywwwys....', '....sayyyas....', '...ddddddddd...', '.....bBb.......', '.....bBb.......', '.....bBb.......', '....iiiiii.....'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
