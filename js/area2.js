'use strict';
// AREA 2, THE ASHFALL STEPPE (v0.66.0): docs/plan/done/24-area-2.md, step 1.
//
// Once area 1 is cleared the Gate offers both areas. Area 2 is three acts on the steppe. Inside the game they are
// acts 4, 5 and 6 (ACTS[4..6]), so every area 1 story check (s.act === 2 and so on) stays in area 1; the screens
// show them as "Area 2, Act 1" and so on (areaOf, actNo in js/acts.js).
//
//  - Act 1, the Ash Flats: Ash Jackals and Cinder Beetles. Boss: the rival's second duel (the hero alone).
//  - Act 2, the Storm Ridge: Storm Kites and Thunder Rams. Boss: the hunter's nest (stand-in: her and two kites).
//  - Act 3, the Ember Hills: Ember Whelps and the Brazier Bearers who feed them. Boss: the dragon (stand-in: three whelps until it is drawn).
// The first campfire with all five plays the campfire scene (js/campscene.js), and bonds begin (step 2 builds the
// bond talks; for now fights won together are counted, per pair).

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));

  ACTS[4] = {
    name: 'The Ash Flats', field: 'steppe', elite: 'steppe', bossField: 'steppe', area: 2,
    enc: {
      early: ok([
        { name: 'Two Ash Jackals', kinds: ['jackal', 'jackal'] },
        { name: 'A Cinder Beetle', kinds: ['beetle'], scale: { hp: 1, str: 0.85 } },
        { name: 'Jackal and Beetle', kinds: ['jackal', 'beetle'], scale: { hp: 0.85, str: 0.8 } },
        { name: 'Jackal pack', kinds: ['jackal', 'jackal', 'jackal'] },
        { name: 'An Ashwalker', kinds: ['ashwalker'] },          // (plan 27: the ash people, about one fight in four in act 1)
        { name: 'The Strider', kinds: ['strider'], scale: { hp: 1.6, str: 1 } },          // (plan 46 5.1) alone first: scare it three times and it runs
        { name: 'The Doorman', kinds: ['doorman'], scale: { hp: 2, str: 1 } },          // (plan 46 7.2) on his own first: the third one gets in
      ]),
      late: ok([
        { name: 'Two Cinder Beetles', kinds: ['beetle', 'beetle'], scale: { hp: 0.87, str: 0.87 } },          // (2026-12-13, the balance run: these two were lost half the time at 40% timing)
        { name: 'The Strider and two Jackals', kinds: ['jackal', 'jackal', 'strider'], scale: { hp: 0.85, str: 0.9 } },          // (plan 46 5.1) it runs them over too
        { name: 'The Strider and an Ashwalker', kinds: ['ashwalker', 'strider'], scale: { hp: 0.8, str: 0.85 } },
        { name: 'The Doorman and two Jackals', kinds: ['jackal', 'jackal', 'doorman'], scale: { hp: 0.85, str: 0.9 } },          // (plan 46 7.2) he lets them in
        { name: 'The Doorman and a Beetle', kinds: ['beetle', 'doorman'], scale: { hp: 0.85, str: 0.9 } },
        { name: 'Ashwalker and Jackal', kinds: ['ashwalker', 'jackal'] },
        { name: 'Beetle and two Jackals', kinds: ['beetle', 'jackal', 'jackal'], scale: { hp: 0.85, str: 0.85 } },
        { name: 'Jackal pack', kinds: ['jackal', 'jackal', 'jackal'] },
      ]),
      // (plan 27 step 2) the act's elite: the Ember Smith (plan 25 2.1, js/foes/smith*.js); the two beetles if he isn't drawn
      // (2026-12-13) the Ash Mother (plan 25 2.4, js/foes/ashmother*.js) and the Ash Painter (2.5, js/foes/ashpainter*.js). The first trip's own elite stays the Smith
      elite: ok([{ name: 'The Ember Smith', kinds: ['smith'] }, { name: 'The Ash Mother', kinds: ['ashmother'] }, { name: 'The Ash Painter', kinds: ['ashpainter'] }]).length ? ok([{ name: 'The Ember Smith', kinds: ['smith'] }, { name: 'The Ash Mother', kinds: ['ashmother'] }, { name: 'The Ash Painter', kinds: ['ashpainter'] }]) : [{ name: 'Elite: two Cinder Beetles', kinds: ['beetle', 'beetle'], scale: { hp: 1.4, str: 1.15 } }],
      // (plan 24: "an even duel". The hero alone, like the first one; as an act's boss, losing ends the run.
      // His own new moves are step 4. Until then he is the first duel's rival, made tougher.)
      boss: [{ name: 'The Rival, round two', kinds: ['rival'], solo: true }],          // (plan 25 3.1: his own numbers and rules, js/foes/rival2-moves.js)
    },
  };
  ACTS[5] = {
    name: 'The Storm Ridge', field: 'ridge', elite: 'ridge', bossField: 'nest', area: 2, rule: 'static', foeScale: { hp: 1.3, str: 1.3 },          // (v0.77.1) its common fights: the party is 2 levels higher here
    enc: {
      early: ok([
        { name: 'Two Storm Kites', kinds: ['kite', 'kite'] },
        { name: 'A Thunder Ram', kinds: ['ram'] },
        { name: 'Kite and Ram', kinds: ['kite', 'ram'] },
        { name: 'Ram and Jackal', kinds: ['ram', 'jackal'] },
        { name: 'A Rod Bearer', kinds: ['rodbearer'] },          // (plan 25) the Rod Bearer, beside the storm's animals
        { name: 'Rod Bearer and Kite', kinds: ['rodbearer', 'kite'] },
        { name: 'Gleaner and Kite', kinds: ['gleaner', 'kite'] },
        { name: 'A Cairn', kinds: ['cairn'] },          // (plan 46, js/foes/cairn*.js) the pile of stones: take it down, or let it get too tall
        { name: 'Cairn and Storm Kite', kinds: ['cairn', 'kite'] },
      ]),
      late: ok([
        { name: 'Three Storm Kites', kinds: ['kite', 'kite', 'kite'] },
        { name: 'Two Thunder Rams', kinds: ['ram', 'ram'] },
        { name: 'Ram, Kite and Jackal', kinds: ['ram', 'kite', 'jackal'], scale: { hp: 1.15, str: 1.2 } },          // (2026-12-13, balance: in place of the act's foeScale)
        { name: 'Rod Bearer and Ram', kinds: ['rodbearer', 'ram'] },
        { name: 'Rod Bearer and two Kites', kinds: ['rodbearer', 'kite', 'kite'] },
        { name: 'Ashwalker and Gleaner', kinds: ['ashwalker', 'gleaner'] },
        { name: 'Gleaner, Ram and Kite', kinds: ['gleaner', 'ram', 'kite'] },
        { name: 'Cairn and Rod Bearer', kinds: ['cairn', 'rodbearer'] },
        { name: 'Cairn and Thunder Ram', kinds: ['cairn', 'ram'] },
      ]),
      // (plan 25 2.2) the act's elite: the Storm Dancer (js/foes/dancer*.js); the two rams if she isn't drawn (v0.77.1: tools/area2bal.js, 11/20 at 40%)
      elite: ok([{ name: 'The Storm Dancer', kinds: ['stormdancer'] }, { name: 'The Cloud Eel', kinds: ['cloudeel'] }, { name: 'The Thunder Knight', kinds: ['thknight'] }]).length ? ok([{ name: 'The Storm Dancer', kinds: ['stormdancer'] }, { name: 'The Cloud Eel', kinds: ['cloudeel'] }, { name: 'The Thunder Knight', kinds: ['thknight'] }]) : [{ name: 'Elite: two Thunder Rams', kinds: ['ram', 'ram'], scale: { hp: 2.6, str: 1.85 } }],
      boss: [{ name: 'The Hunter\'s Nest', kinds: ['hunterNest'] }],          // (plan 27 step 8: her two stages, js/foes/nest-moves.js; the stand-in was her and two kites)
    },
  };
  ACTS[6] = {
    name: 'The Ember Hills', field: 'hills', elite: 'hills', bossField: typeof FIELDS !== 'undefined' && FIELDS.hollow ? 'hollow' : 'hills', area: 2, foeScale: { hp: 1.55, str: 1.5 },          // (v0.77.1) its common fights: the party is 4 levels higher here
    enc: {
      early: ok([
        { name: 'An Ember Whelp', kinds: ['whelp'] },
        { name: 'Whelp and Kite', kinds: ['whelp', 'kite'] },
        { name: 'Whelp and Jackal', kinds: ['whelp', 'jackal'] },
        { name: 'Brazier Bearer and Whelp', kinds: ['whelp', 'brazier'], scale: { hp: 1.24, str: 1.5 } },          // (plan 25; approved 2026-12-12) it feeds the whelp
        { name: 'The Coal Toad and a Whelp', kinds: ['coaltoad', 'whelp'], scale: { hp: 1.16, str: 1.5 } },          // (plan 46 7.3) it eats the whelp, and spits it at you
        { name: 'The Stilt Walker', kinds: ['stiltwalker'] },          // (plan 46 7.1) break the stilts by hand, or reach up there with a spell
        { name: 'The Hollow Mail and a Whelp', kinds: ['whelp', 'hollowmail'], scale: { hp: 1.24, str: 1.28 } },          // (plan 46 7.2) beat it last, or its smoke dresses up the whelp
      ]),
      late: ok([
        { name: 'Two Ember Whelps', kinds: ['whelp', 'whelp'] },
        { name: 'Whelp, Ram and Kite', kinds: ['whelp', 'ram', 'kite'], scale: { hp: 1.35, str: 1.3 } },          // (2026-12-13, balance: in place of the act's foeScale, as the next)
        { name: 'Whelp and two Jackals', kinds: ['whelp', 'jackal', 'jackal'], scale: { hp: 1.35, str: 1.3 } },
        { name: 'Brazier Bearer and Whelp', kinds: ['whelp', 'brazier'], scale: { hp: 1.24, str: 1.5 } },
        { name: 'Brazier Bearer and Ram', kinds: ['ram', 'brazier'] },
        { name: 'Two Brazier Bearers', kinds: ['brazier', 'brazier'] },
        { name: 'The Coal Toad and a Brazier Bearer', kinds: ['coaltoad', 'brazier'] },          // (plan 46 7.3) fed two coals, it breathes twice
        { name: 'The Coal Toad and a Jackal', kinds: ['coaltoad', 'jackal'] },
        { name: 'The Stilt Walker and a Brazier Bearer', kinds: ['stiltwalker', 'brazier'], scale: { hp: 1.24, str: 1.5 } },          // (plan 46 7.1) strides into the burning place at once
        { name: 'The Stilt Walker and the Coal Toad', kinds: ['coaltoad', 'stiltwalker'], scale: { hp: 1.24, str: 1.5 } },
        { name: 'The Hollow Mail and two Whelps', kinds: ['whelp', 'whelp', 'hollowmail'], scale: { hp: 0.95, str: 0.93 } },          // (plan 46 7.2)
      ]),
      // (plan 38) an elite of the act: the Ash Pilgrim (js/foes/pilgrim*.js); (plan 25 2.3) another: the Brood Tamer and her
      // drake (js/foes/tamer*.js, drake.js); the three whelps if neither is drawn
      elite: ok([{ name: 'The Ash Pilgrim', kinds: ['pilgrim'] }, { name: 'The Brood Tamer', kinds: ['drake', 'tamer'] }, { name: 'The Hoard Keeper', kinds: ['hoard'] }, { name: 'The Scaled Lancer', kinds: ['lancer'] }]).length ? ok([{ name: 'The Ash Pilgrim', kinds: ['pilgrim'] }, { name: 'The Brood Tamer', kinds: ['drake', 'tamer'] }, { name: 'The Hoard Keeper', kinds: ['hoard'] }, { name: 'The Scaled Lancer', kinds: ['lancer'] }]) : [{ name: 'Elite: three Ember Whelps', kinds: ['whelp', 'whelp', 'whelp'], scale: { hp: 1.35, str: 1.25 } }],          // (v0.77.1: 10/20 at 40%)
      boss: typeof KITS !== 'undefined' && KITS.blackSun ? [{ name: 'The Black Sun', kinds: ['blackSun'], beforeCut: 'hollow', afterCut: 'hand' }] : [{ name: 'The Dragon (stand-in)', kinds: ['whelp', 'whelp', 'whelp'], scale: { hp: 2.2, str: 1.4 }, standIn: true, beforeCut: 'hollow', afterCut: 'hand' }],          // (2026-12-12: js/foes/blacksun*.js)          // (plan 42: the user's two paintings, plan 27 rows 16 and 18)
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [5, 6]) for (const t of ['early', 'late', 'elite']) if (!ACTS[n].enc[t].length) ACTS[n].enc[t] = ACTS[n - 1].enc[t];
})();

// ---------------------------------------------------------------- the first campfire, and bonds
// (each scene keeps its own "seen" flag: js/camptalk.js end)
if (typeof CampScene !== 'undefined') {
  CampScene.flag = 'campFirst';
  CampScene.setup = function () { this.S = null; this.seats = {}; this.P = {}; this.bowl = null; this.plan(); };
  CampScene.done = function () { if (this === CampScene) bondsBegin(); };
  if (typeof CampTalk !== 'undefined') CampScene.NAMES = CampTalk.NAMES;
}
if (typeof CampNight !== 'undefined') CampNight.flag = 'campNight';

// Bonds: each pair of the party (docs/plan/done/13-weapon-looks-levels-moves.md section 3). Nothing about them shows before this night.
const BOND_PAIRS = (() => { const K = ['hero', 'mage', 'duelist', 'archer', 'healer'], out = []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) out.push(K[i] + '+' + K[j]); return out; })();
const bondKey = (a, b) => BOND_PAIRS.includes(a + '+' + b) ? a + '+' + b : b + '+' + a;
function bondsBegin() {
  if (!Bank.story.bonds) Bank.story.bonds = { begun: 1 };
  Bank.save();
}
// (v0.70.4) bond points from fights and events, and the ranks: js/bonds.js (bondGain)

// ---------------------------------------------------------------- the Ash Flats the first time (plan 27 section 1)
// Set by hand until area 2's act 1 has been cleared once, so it can teach, as area 1's first run does: two jackals
// (Burn, lightly), a stop on the road, the first campfire with all five, a beetle and a jackal, an Ashwalker alone
// (the first of the ash people), the shop, the act's elite, a rest, then the rival.
// (The road stop is "The ash figure" (js/area2-events.js). The elite is the act's elite pool until the Ember Smith,
// plan 27 step 2.)
const STEPPE_STOPS = [
  [0, 2, 'fight', { name: 'Two Ash Jackals', kinds: ['jackal', 'jackal'] }],
  [1, 2, 'event', 'ashFigure'],
  [2, 2, 'rest'],
  [3, 1, 'fight', { name: 'Jackal and Beetle', kinds: ['beetle', 'jackal'] }],
  [3, 2, 'event'],
  [3, 3, 'fight'],
  [4, 1, 'fight', { name: 'An Ashwalker', kinds: ['ashwalker'] }],
  [4, 2, 'treasure'],
  [4, 3, 'unknown'],
  [5, 1, 'shop'],
  [5, 2, 'event'],
  [5, 3, 'well'],
  [6, 1, 'elite', { name: 'The Ember Smith', kinds: ['smith'] }],          // (plan 27 step 2; the act's pool if he isn't drawn)
  [6, 3, 'fight'],
  [7, 2, 'rest'],
];
// (2026-12-10, plan 27 step 6) the Storm Ridge the first time: two kites (Static, lightly), Rods on the Hill, a ram,
// a rest for bond talks, a Rod Bearer and a kite (the first planted rods), the Gleaners' ash camp, the act's elite (the
// Storm Dancer, js/foes/dancer*.js), then shop and rest before the Hunter's nest.
const RIDGE_STOPS = [
  [0, 2, 'fight', { name: 'Two Storm Kites', kinds: ['kite', 'kite'] }],
  [1, 2, 'event', 'rods'],
  [2, 1, 'fight', { name: 'A Thunder Ram', kinds: ['ram'] }],
  [2, 2, 'event'],
  [2, 3, 'unknown'],
  [3, 2, 'rest'],
  [4, 1, 'fight', { name: 'Rod Bearer and Kite', kinds: ['rodbearer', 'kite'] }],
  [4, 2, 'treasure'],
  [4, 3, 'fight'],
  [5, 2, 'event', 'ashCamp'],
  [6, 1, 'elite', { name: 'The Storm Dancer', kinds: ['stormdancer'] }],          // (plan 25 2.2, js/foes/dancer*.js; the act's pool if she isn't drawn)
  [6, 2, 'fight'],
  [6, 3, 'smith'],
  [7, 1, 'shop'],
  [7, 2, 'event'],
  [7, 3, 'fight'],
  [8, 2, 'rest'],
];
// (2026-12-12, plan 27 step 9) the Ember Hills the first time: a whelp and a kite, the whelp in the helmet, the first
// Brazier Bearer (feeding a whelp), a rest for bond talks, the procession, a Bearer and a ram, the Brood Tamer and her
// drake, then shop and rest: the night before the dragon.
const HILLS_STOPS = [
  [0, 2, 'fight', { name: 'Whelp and Kite', kinds: ['whelp', 'kite'] }],
  [1, 2, 'event', 'helmet'],
  [2, 1, 'fight', { name: 'Brazier Bearer and Whelp', kinds: ['whelp', 'brazier'], scale: { hp: 1.24, str: 1.5 } }],
  [2, 2, 'unknown'],
  [2, 3, 'fight'],
  [3, 2, 'rest'],
  [4, 2, 'event', 'procession'],
  [5, 1, 'fight', { name: 'Brazier Bearer and Ram', kinds: ['ram', 'brazier'] }],          // (the plan had two Bearers: the procession may just have been that fight)
  [5, 2, 'treasure'],
  [5, 3, 'event'],
  [6, 1, 'elite', { name: 'The Brood Tamer', kinds: ['drake', 'tamer'] }],          // (plan 25 2.3; the act's pool if they aren't drawn)
  [6, 2, 'fight'],
  [6, 3, 'smith'],
  [7, 1, 'shop'],
  [7, 2, 'event'],
  [7, 3, 'fight'],
  [8, 2, 'rest'],
];
// (2026-12-15) each of the three forks now: the stops that teach something new or tell the story are still on every road (mapSet, js/run.js)
const steppeFirstMap = (STOPS = STEPPE_STOPS) => mapSet(STOPS);
if (typeof actMap === 'function') {
  const am0 = actMap;
  actMap = function (s) {
    if (s.act === 4 && !Bank.story.cleared2 && !((+Bank.story.reach2 || 1) >= 2)) { const M = steppeFirstMap(); s.steppeFirst = true; return M; }
    if (s.act === 5 && !Bank.story.cleared2 && !((+Bank.story.reach2 || 1) >= 3)) { const M = steppeFirstMap(RIDGE_STOPS); s.ridgeFirst = true; return M; }
    if (s.act === 6 && !Bank.story.cleared2) { const M = steppeFirstMap(HILLS_STOPS); s.hillsFirst = true; return M; }
    return am0(s);
  };
}

// ---------------------------------------------------------------- the steppe's parts (plan 27 section 7)
// Three parts for each of area 2's foes, as in area 1 (they took area 1's parts until now). What they make comes
// with the steppe's gear (plan 27 step 14).
if (typeof ITEMS !== 'undefined') {
  const P = (id, name, rar, from) => { ITEMS[id] = { name, rar, kind: 'part', from }; };
  P('singedPelt', 'Singed Pelt', 1, 'jackal'); P('coalTooth', 'Coal Tooth', 2, 'jackal'); P('emberEye', 'Ember Eye', 3, 'jackal');
  P('stovePlate', 'Stove Plate', 1, 'beetle'); P('furnaceHorn', 'Furnace Horn', 2, 'beetle'); P('slagPearl', 'Slag Pearl', 3, 'beetle');
  P('wireTail', 'Wire Tail', 1, 'kite'); P('kiteSkin', 'Kite Skin', 2, 'kite'); P('stormBarb', 'Storm Barb', 3, 'kite');
  P('chargedWool', 'Charged Wool', 1, 'ram'); P('splitHorn', 'Split Horn', 2, 'ram'); P('thunderCore', 'Thunder Core', 3, 'ram');
  P('softScale', 'Soft Scale', 1, 'whelp'); P('milkFang', 'Milk Fang', 2, 'whelp'); P('firstSpark', 'First Spark', 3, 'whelp');
  P('copperWire', 'Copper Wire', 1, 'rodbearer'); P('glassEye', 'Glass Eye', 2, 'rodbearer'); P('caughtBolt', 'Caught Bolt', 3, 'rodbearer');
  P('burntCloth', 'Burnt Cloth', 1, 'ashwalker'); P('maskShard', 'Clay Mask Shard', 2, 'ashwalker'); P('herdersCord', "Herder's Cord", 3, 'ashwalker');
  Object.assign(DROPS_OF, {
    jackal: ['singedPelt', 'coalTooth', 'emberEye'], coaltoad: ['stovePlate', 'coalTooth', 'slagPearl'], cinderpicker: ['burntCloth', 'coalTooth', 'emberEye'], glowmaw: ['singedPelt', 'coalTooth', 'emberEye'], chainwarden: ['burntCloth', 'splitHorn', 'slagPearl'], beadcounter: ['burntCloth', 'glassEye', 'herdersCord'], lamptail: ['wireTail', 'kiteSkin', 'glassEye'], sweeper: ['burntCloth', 'copperWire', 'emberEye'], ropedman: ['copperWire', 'splitHorn', 'herdersCord'], glutton: ['singedPelt', 'coalTooth', 'emberEye'], anchorman: ['copperWire', 'splitHorn', 'slagPearl'], roothanger: ['copperWire', 'glassEye', 'emberEye'], titheman: ['burntCloth', 'glassEye', 'emberEye'], coldblades: ['copperWire', 'splitHorn', 'thunderCore'], chaingang: ['burntCloth', 'stovePlate', 'slagPearl'], skiffman: ['burntCloth', 'glassEye', 'herdersCord'], surveyor: ['burntCloth', 'copperWire', 'thunderCore'], diver: ['stovePlate', 'furnaceHorn', 'slagPearl'], stiltwalker: ['burntCloth', 'coalTooth', 'slagPearl'], hollowmail: ['stovePlate', 'coalTooth', 'slagPearl'], doorman: ['burntCloth', 'coalTooth', 'slagPearl'], strider: ['singedPelt', 'burntCloth', 'slagPearl'], cairn: ['copperWire', 'splitHorn', 'thunderCore'], beetle: ['stovePlate', 'furnaceHorn', 'slagPearl'],
    sleeper: ['singedPelt', 'milkFang', 'thunderCore'], onefell: ['burntCloth', 'coalTooth', 'emberEye'], twostayed: ['burntCloth', 'glassEye', 'firstSpark'], snuffer: ['burntCloth', 'maskShard', 'emberEye'], cantor: ['burntCloth', 'glassEye', 'herdersCord'], ringwalker: ['copperWire', 'glassEye', 'caughtBolt'], swordplanter: ['copperWire', 'coalTooth', 'slagPearl'], quiet: ['wireTail', 'maskShard', 'herdersCord'],
    kite: ['wireTail', 'kiteSkin', 'stormBarb'], ram: ['chargedWool', 'splitHorn', 'thunderCore'],
    whelp: ['softScale', 'milkFang', 'firstSpark'], ashwalker: ['burntCloth', 'maskShard', 'herdersCord'], brazier: ['burntCloth', 'maskShard', 'herdersCord'], rodbearer: ['copperWire', 'glassEye', 'caughtBolt'],
  });
}

// (plan 42) the two paintings for the end of area 2 (docs/look/cutscenes/hollow, hand; plan 27 rows 16 and 18)
if (typeof CUTSCENES !== 'undefined') Object.assign(CUTSCENES, {
  hollow: Object.assign([
    { pic: 'hollow', desc: 'A bowl of black rock heaped with cold swords and baskets of offerings; a dragon asleep in the dark, one eye opening.',
      lines: [{ text: 'The first sword lies across the path. Past it there are hundreds, all gone cold.' },
        { who: 'mage', mood: 'worried', alt: ['healer', 'archer'], text: 'Did all these people come to close the wound?' },
        { text: 'Baskets sit along the edge, full of food and coins. Somebody still brings them. Something huge is asleep in the middle of it all.' },
        { friends: { hero: 'look' }, text: 'One eye opens. The ember in his sword flares the same colour.' },
        { who: 'mage', mood: 'worried', alt: ['duelist', 'archer', 'healer'], friends: { hero: 'lean' }, cueWord: 'sword', text: "It's following your sword." },
        { who: 'hero', mood: 'surprised', text: "Easy. Look, I'm putting it away." },
        { text: 'He slides the blade into its sheath. The eye follows it all the way down.' }] },
  ], { partyOnly: true }),
  hand: Object.assign([
    { pic: 'hand', desc: 'The embers of a hundred years rising toward the wound; at its torn edge, a giant hand takes hold and pulls.',
      lines: [{ text: 'Its fire goes out from the tail up. A hundred years of embers lift out of it and drift up toward the hole in the sky.' },
        { who: 'healer', mood: 'worried', alt: ['mage', 'archer'], text: 'Where are they all going?' },
        { friends: { hero: 'recoil' }, text: 'At the edge of the wound, the lights slip between enormous fingers. The fingers tighten and pull.' },
        { who: 'hero', mood: 'surprised', text: '...Somebody\'s holding it open.' }] },
  ], { partyOnly: true }),
});
