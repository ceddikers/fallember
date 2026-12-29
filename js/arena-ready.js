'use strict';
// THE ARENA'S READY-MADE RUNS (docs/plan/86-arena.md, section 3, 2026-12-26). One for each tournament, so there's always one to walk in with. They
// show eight ways to play, and a run you've built yourself should beat them: a finished run has 12 to 14 boons, these have 8 to 12.
//
//   ArenaReady[id].make()   a run in the shape Arena.make builds (js/arena.js), new every time: ready: true, id (the tournament's), name, plays (how
//                           to play it, two lines on the card), boons, gear, line-up, skills and an ultimate for everybody, by (the attack that
//                           ended it: the One Who Fell shows it when there are too few lost runs)
//
// AR_READY, one entry a tournament:
//   boons   'id', or 'id@who' for one that's somebody's own. None from a secret boss, and none that does nothing in here
//   who     the line-up in its order: Ash, the two beside him, then the bench. gear 'id+temper', what somebody who has just finished that area has
//           on. arts and ult: what they know by the tournament's level (the others are a level under Ash). Somebody further down has fewer of them,
//           and an empty place fills by itself once there's a skill for it, as it does at home
// Health is what they'd have in that gear at the level they are now: nothing on the road gives more except tempering, and that's in the gear.
const AR_READY = {
  stone: {
    name: 'Counters', plays: 'Block a whole attack clean and you hit back, hard. Everyone else gets Focus for it too.',
    boons: ['riposte@hero', 'riposte@duelist', 'riposte@mage', 'copycat@hero', 'copycat@duelist', 'rattle@hero', 'barbs@mage', 'barbs@hero', 'primer@duelist', 'stoneGuard@mage', 'coverCall', 'drumbeat'],
    by: { id: 'fgForm', n: 4, kind: 'bearer' },
    who: {
      hero: { gear: 'heartbrand+2 mirrorMail+2 emberLocket+2', arts: 'quickSlash risingEmber heartfire cinderWheel', ult: 'lastEmber' },
      duelist: { gear: 'shellRapier+3 runeboundMail+2 quickstep+1', arts: 'remise tierce coup rend', ult: 'lastCurtain' },
      mage: { gear: 'crestGrimoire+2 bastionCoat+2 frostBead+2', arts: 'frostLance mend stoneWard', ult: 'spiralWeave' },
      archer: { gear: 'crestBow+2 windrunner+2 tuskToken+3', arts: 'study pinShot galeShot heartseeker', ult: 'fallingStar' },
    },
  },
  fire: {
    name: 'Marks and Burn', plays: 'Simon puts Marks on an enemy and Ash burns it. Then they both join in when anyone else attacks it.',
    boons: ['fanFlames@hero', 'secondBlade@duelist', 'flourish@duelist', 'hedge@duelist', 'allIn@duelist', 'executioner@duelist', 'conductor@duelist', 'teamSpirit'],
    by: { id: 'blkSwords', n: 4, kind: 'blackSun' },
    who: {
      hero: { gear: 'herdersEdge+3 furnaceShell+2 jackalEye+2', arts: 'risingEmber heartfire searBrand blazingRush', ult: 'twinEmbers' },
      duelist: { gear: 'coalNeedle+2 knightPlate+2 lancerVial+2', arts: 'remise tierce coup rend expose', ult: 'lastCurtain' },
      healer: { gear: 'heartLantern+2 motherPelt+2 emberLocket+2', arts: 'mendLight vigil blessing benediction dazzle', ult: 'daybreak' },
      mage: { gear: 'glassFolio+2 waxCoat+2 painterBag+2', arts: 'frostLance mend stoneWard tailwind stormLattice', ult: 'spiralWeave' },
      archer: { gear: 'heartstring+2 ashCoat+2 quickstep+2', arts: 'study pinShot galeShot heartseeker arrowRain', ult: 'fallingStar' },
    },
  },
  sky: {
    name: 'Follow-Ups', plays: 'One attack sets off the next. Critical hits bring in Tess, and skills bring in Sophie.',
    boons: ['openShot@archer', 'looseMagic@mage', 'gambit@hero', 'gambit@mage', 'gambit@archer', 'teamSpirit', 'pileOn', 'doubleUp', 'everyoneIn', 'easyTarget'],
    by: { id: 'hndDrum', n: 4, kind: 'handR' },
    who: {
      hero: { gear: 'hollowbrand+2 climberMail+2 skyBottle+2', arts: 'risingEmber blazingRush phoenixSpiral sunbreaker', ult: 'twinEmbers' },
      archer: { gear: 'pinionBow+2 cloudCoat+2 coldRing+2', arts: 'pinShot galeShot heartseeker arrowRain hawkDive', ult: 'fallingStar' },
      mage: { gear: 'ashAtlas+2 eelCoat+3 lancerVial+3', arts: 'frostLance mend stormLattice hailbloom riptide', ult: 'spiralWeave' },
      duelist: { gear: 'heartsting+3 knightPlate+3 quickstep+3', arts: 'remise tierce coup estoc waltz', ult: 'lastCurtain' },
      healer: { gear: 'heartLantern+3 motherPelt+3 emberLocket+3', arts: 'mendLight vigil blessing benediction sanctuary', ult: 'daybreak' },
    },
  },
  salt: {
    name: 'Always Swapping', plays: 'Swap as often as you can. A clean swap attack shields whoever comes in, and whoever goes out heals.',
    boons: ['passingTorch', 'safeLanding', 'openSeam', 'freshLegs', 'glare@duelist', 'glare@archer', 'tagOut@duelist', 'tagOut@archer', 'tagOut@mage', 'tagOut@healer'],
    by: { id: 'hstSilver', n: 5, kind: 'host' },
    who: {
      hero: { gear: 'wreckblade+2 oilskin+2 nightCandle+2', arts: 'risingEmber searBrand backdraft wildfire', ult: 'twinEmbers' },
      duelist: { gear: 'curtainCall+5 stewardJacket+2 spyglass+2', arts: 'remise coup estoc waltz fleche', ult: 'lastCurtain' },
      archer: { gear: 'driftBow+2 cloudCoat+3 gullCharm+2', arts: 'pinShot galeShot heartseeker hawkDive quickdraw', ult: 'fallingStar' },
      mage: { gear: 'shipsLog+2 climberMail+3 coldRing+3', arts: 'frostLance mend hailbloom riptide chainSpark', ult: 'spiralWeave' },
      healer: { gear: 'glassFloat+2 diverSuit+2 skyBottle+3', arts: 'mendLight vigil benediction sanctuary lanternComet', ult: 'daybreak' },
    },
  },
  glass: {
    name: 'Never the Same Skill', plays: "Don't use a skill twice in a row. The next one hits harder, and three different ones give Focus back.",
    boons: ['changingTides', 'improvisation', 'kindling', 'kindling', 'handToHand', 'pennyPinch@hero', 'pennyPinch@mage', 'pennyPinch@healer', 'luckyCharm@hero', 'luckyCharm@mage'],
    by: { id: 'kprTen', n: 4, kind: 'keeper' },
    who: {
      hero: { gear: 'whalebone+2 corkVest+2 tideTable+2', arts: 'quickSlash searBrand blazingRush backdraft', ult: 'furnace' },
      mage: { gear: 'shipsLog+3 patchCoat+2 prism5+2', arts: 'frostLance mend riptide chainSpark fireLark', ult: 'spiralWeave' },
      healer: { gear: 'deckLamp+2 diverSuit+3 nightCandle+3', arts: 'mendLight blessing benediction dazzle sanctuary', ult: 'daybreak' },
      duelist: { gear: 'marlinspike+2 stewardJacket+3 spyglass+3', arts: 'remise tierce coup estoc arabesque', ult: 'lastCurtain' },
      archer: { gear: 'ribBow+2 cloudCoat+4 coldRing+3', arts: 'pinShot galeShot heartseeker hawkDive quickdraw', ult: 'fallingStar' },
    },
  },
  iron: {
    name: 'Good Medicine', plays: "Celestia and Sophie keep everyone full. What's too much for one of them turns into a shield.",
    boons: ['overflowingCup@healer', 'warmLantern@healer', 'lanternFire', 'coolHands@healer', 'springRain@mage', 'kMoonSheaf', 'kPaintedLine', 'kBoatCat', 'rhythm', 'untouched@hero'],
    by: { id: 'kprTen', n: 4, kind: 'keeper' },
    who: {
      hero: { gear: 'whalebone+3 harbourCoat+2 tideTable+3', arts: 'risingEmber searBrand blazingRush backdraft', ult: 'furnace' },
      healer: { gear: 'deckLamp+3 diverSuit+3 nightCandle+3', arts: 'mendLight vigil blessing benediction sanctuary', ult: 'daybreak' },
      mage: { gear: 'shipsLog+3 patchCoat+3 prism5+3', arts: 'frostLance mend stoneWard riptide fireLark', ult: 'spiralWeave' },
      duelist: { gear: 'marlinspike+3 stewardJacket+3 spyglass+3', arts: 'remise tierce coup estoc waltz', ult: 'lastCurtain' },
      archer: { gear: 'ribBow+3 cloudCoat+4 coldRing+3', arts: 'pinShot galeShot heartseeker arrowRain quickdraw', ult: 'fallingStar' },
    },
  },
  light: {
    name: 'Out of the Way', plays: 'Dodge as much as you block. A dodge in time gives Focus, speed and a Mark, and it can start a counter.',
    boons: ['lightStep@hero', 'lightStep@duelist', 'lightStep@archer', 'slipstream@hero', 'mirrorStep', 'riposteStep@duelist', 'copyStep@duelist', 'kKiteString', 'riposte@hero', 'copycat@hero', 'untouched@archer'],
    by: { id: 'ygtFour', n: 4, kind: 'gatethorn' },
    who: {
      hero: { gear: 'whalebone+3 corkVest+3 shipsBell+2', arts: 'quickSlash searBrand phoenixSpiral wildfire', ult: 'twinEmbers' },
      duelist: { gear: 'marlinspike+3 firstWatch+2 quickstep+4', arts: 'remise tierce coup arabesque fleche', ult: 'lastCurtain' },
      archer: { gear: 'ribBow+3 cloudCoat+4 spyglass+3', arts: 'pinShot heartseeker arrowRain hawkDive quickdraw', ult: 'fallingStar' },
      mage: { gear: 'heartGrimoire+4 patchCoat+3 tideTable+3', arts: 'frostLance mend tailwind stormLattice chainSpark', ult: 'spiralWeave' },
      healer: { gear: 'glassFloat+4 diverSuit+3 secondHat+3', arts: 'mendLight blessing benediction dazzle lanternComet', ult: 'daybreak' },
    },
  },
  last: {
    name: 'Ultimates', plays: "Everyone's ultimate is more than half full when a fight starts. Use it early, because it fills up fast.",
    boons: ['burningPact', 'kPierLamp', 'chargeUp', 'twoByTwo', 'longKindle', 'brightProud', 'lastLight@hero', 'lastLight@mage', 'afterglow@mage', 'afterglow@duelist', 'openShot@archer'],
    by: { id: 'ygtFour', n: 4, kind: 'gatethorn' },
    who: {
      hero: { gear: 'whalebone+4 harbourCoat+3 shipsBell+3', arts: 'risingEmber blazingRush phoenixSpiral wildfire', ult: 'twinEmbers' },
      mage: { gear: 'heartGrimoire+5 patchCoat+4 tideTable+4', arts: 'frostLance mend stormLattice chainSpark fireLark', ult: 'spiralWeave' },
      duelist: { gear: 'marlinspike+4 firstWatch+2 prism5+4', arts: 'remise tierce coup arabesque deathSpiral', ult: 'lastCurtain' },
      archer: { gear: 'ribBow+4 corkVest+4 spyglass+4', arts: 'pinShot heartseeker arrowRain hawkDive quickdraw', ult: 'fallingStar' },
      healer: { gear: 'deckLamp+4 diverSuit+4 secondHat+4', arts: 'mendLight vigil blessing benediction lanternComet', ult: 'daybreak' },
    },
  },
};
function arReady(id) {
  const D = AR_READY[id], T = arT(id), tag = 'ready-' + id + '-', here = k => k === 'hero' || !!KITS[k] && (typeof rosterOpen !== 'function' || rosterOpen(k)), kinds = Object.keys(D.who).filter(here);
  const one = k => { const gear = Arena.pieces(D.who[k].gear.split(' ').map(p => { const [g, lv] = p.split('+'); return { id: g, lv: +lv || 0 }; }), tag + k), hp = Arena.hpNow(k, gear); return { hpMax: hp, hp0: hp, gear }; }, H = one('hero');
  // (v: the skills a fighter carries are set aside if they're from before that number: artsOf, js/arts.js)
  const arts = {}, lv = {}; for (const k of kinds) { arts[k] = { skills: D.who[k].arts.split(' ').filter(m => MOVES[m]), left: [], ult: D.who[k].ult, v: ARTS[k].v || 1 }; lv[k] = Levels.level(k); }
  return { id, ready: true, name: D.name, plays: D.plays, when: 0, area: T.area, seed: 1, lock: false, boons: D.boons.filter(e => BOONS[boonId(e)] && (!boonWho(e) || kinds.includes(boonWho(e)))), gear: H.gear, hpMax: H.hpMax, hp0: H.hp0,
    party: kinds.slice(1).map(k => Object.assign({ kind: k }, one(k))), arts, lore: [], a5Won: 0, paintWho: [], lv, by: MOVES[D.by.id] ? Object.assign({}, D.by) : null };
}
const ArenaReady = {}; for (const id in AR_READY) ArenaReady[id] = { make: () => arReady(id) };
