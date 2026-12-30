'use strict';
// (plan 70, docs/plan/70-upgrades-every-5-levels.md) Level upgrades. The user, on picking 1 of 2 for good every 5 levels:
// "4 sounds amazing, can you develop a plan that gives really good variations that arent already in the boons for every
// char at 5, 10, 15, 20 ,25, 30, etc.", then "yeah go".
//  - Every 5 levels, up to 50, two cards come up after the bonus wheel and any new skill (LevelShow, js/levels.js). One is
//    picked, and it is theirs in every run. (plan 91, 2026-12-28, the user: "I also want to increase the level cap to 50":
//    35 and 40 as the plan had them, 45 and 50 new.)
//  - Picks can be changed for free in town, on the fighter's page (js/ui2-gear.js, UPGRADES), never during a run. Picks
//    missed (someone already past that level, or who joined late) wait there too.
//  - What each one does in a fight is a number on a mod of its own (up...: FIGHT_MODS, js/engine.js); the rules are the
//    up* functions there. Run.modsFor hands them to their fighter.
// Words: what it does first, in plain words. A move's card in a fight shows what the upgrade adds to it (says).
//
// UPS: per fighter, the two styles (one a side), and the pair at each level.
const UPS = {
  hero:     { styles: ['FIRE', 'BLOCKS AND COUNTERS'],    5: ['stackedFire', 'hotBlocks'],     10: ['hotWheel', 'followUp'],          15: ['warmInside', 'overHere'],     20: ['leaveItBurning', 'everythingHeHas'],
              25: ['setItOff', 'lastBlock'],        30: ['keepWarm', 'onMyWay'],           35: ['stillHot', 'breakThrough'],   40: ['whiteHot', 'bigCounter'],
              45: ['moreFuel', 'behindMe'],         50: ['cantPutItOut', 'onThree'] },
  mage:     { styles: ['ECHOES', 'SUPPORT'], 5: ['boltEcho', 'poppingWard'],      10: ['fifthEcho', 'kindWater'],        15: ['echoStep', 'safeInside'],     20: ['leftovers', 'wideWeave'],
              25: ['freeEcho', 'soreSpot'],         30: ['passItOn', 'windForAll'],        35: ['fourColors', 'sameAgain'],    40: ['fullNotebook', 'doubleCast'],
              45: ['anyEchoWillDo', 'staysUp'],     50: ['allAtOnce', 'whileImHere'] },
  duelist:  { styles: ['MARKS', 'SPEED AND THE MASK'],    5: ['sixthMark', 'fastHands'],       10: ['deepCut', 'quickExit'],          15: ['wornDown', 'secondMask'],     20: ['curtainForAll', 'backOnStage'],
              25: ['spreadTheMarks', 'maskOff'],    30: ['sharedTarget', 'cutIn'],         35: ['goldFirst', 'perfectTiming'], 40: ['doubleFinish', 'bothFaces'],
              45: ['weakPoints', 'bigReveal'],      50: ['goldLasts', 'twiceAsFast'] },
  archer:   { styles: ['BIG SHOTS', 'HUNTING AND LORE'],  5: ['steadyNow', 'goodEye'],         10: ['lineThemUp', 'knowYourPrey'],    15: ['shootBack', 'stayLow'],       20: ['crater', 'starShower'],
              25: ['holdIt', 'oldTricks'],          30: ['openTarget', 'coverFire'],       35: ['sixSteady', 'extraPocket'],   40: ['nothingInTheWay', 'twiceLearned'],
              45: ['openSeason', 'betterThanTheirs'], 50: ['alreadyAimed', 'everyWeakSpot'] },
  healer:   { styles: ['HEALING', 'FIGHTING WITH LIGHT'], 5: ['saveYourBreath', 'brightNotes'], 10: ['emergencySong', 'tooBright'],   15: ['lanternShield', 'notDoneYet'], 20: ['longMorning', 'brightNoon'],
              25: ['sharedBlessing', 'cantLookAway'], 30: ['fullHearts', 'followTheLight'], 35: ['eightBells', 'quickSong'],    40: ['neverEmpty', 'sunrise'],
              45: ['secondVerse', 'someForYou'],    50: ['iveGotYou', 'brightEnough'] },
};
const UP_LEVELS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
// text: the card. mod: what it is worth in a fight. on: the moves it changes, and says: the line on their card.
// need: a skill it does nothing without.
const UPGRADES = {
  // ---- Ash
  stackedFire: { name: 'Stacked Fire', text: 'Burn stacks up to 5 times on enemies instead of 3.', mod: { upStack: 5 } },
  hotBlocks: { name: 'Hot Blocks', text: 'Each clean block gives {hero} 1 ember of Heat instead of half.', mod: { upBlockHeat: 1 } },
  hotWheel: { name: 'Hot Wheel', text: 'Time both Cinder Wheel hits to Burn all enemies.', mod: { upWheel: 1 }, on: ['cinderWheel'], says: 'time both hits to Burn all enemies.', need: 'cinderWheel' },
  followUp: { name: 'Quick Start', text: 'After Quick Slash, the next different skill {hero} uses costs 1 less Focus.', mod: { upFollow: 1 }, on: ['quickSlash'], says: 'the next different skill costs 1 less Focus.', need: 'quickSlash' },
  warmInside: { name: 'Warm Inside', text: 'At full Heat, {hero} recovers 4% of his max HP at the start of his turn.', mod: { upWarm: 0.04 } },
  overHere: { name: 'Over Here!', text: 'When {hero} Braces, enemies target him until his next turn. Group attacks and some special moves ignore this.', mod: { upTaunt: 1 }, on: ['brace'], says: 'most enemies target {hero} until his next turn.' },
  leaveItBurning: { name: 'Leave It Burning', text: 'After his ultimate, {hero} applies the maximum Burn stacks to all enemies.', mod: { upLeave: 1 }, on: 'ult', says: 'applies maximum Burn to all enemies.' },
  everythingHeHas: { name: 'Everything He Has', text: "{hero}'s ultimate spends all his Heat for 12% more damage per ember.", mod: { upAllHeat: 0.12 }, on: 'ult', says: 'spend all Heat for +12% damage per ember.' },
  setItOff: { name: 'Set It Off', text: 'Time Heartfire to consume all Burn on its target and deal twice the remaining Burn damage at once.', mod: { upSet: 2 }, on: ['heartfire'], says: 'time the hit to spend all Burn and deal twice its remaining damage.', need: 'heartfire' },
  lastBlock: { name: 'Last Block', text: '{hero} can counter with a clean block on the final hit, even if he missed earlier blocks.', mod: { upLast: 1 } },
  keepWarm: { name: 'Keep Warm', text: '{hero} starts each fight with 4 embers of Heat. At full Heat the party deals 15% more damage.', mod: { upKeep: 0.15, upHeat: 8 } },
  onMyWay: { name: 'On My Way', text: 'Once per fight, {hero} acts next when an ally drops below 30% HP.', mod: { upRush: 0.3 } },
  stillHot: { name: 'Still Hot', text: '{hero} keeps half his Heat for the next fight.', mod: { upStill: 0.5 } },
  breakThrough: { name: 'Break Through', text: 'When {hero} breaks an enemy, his next skill costs no Focus.', mod: { upThrough: 1 } },
  whiteHot: { name: 'White Hot', text: 'At full Heat, Heartfire costs no Focus. It uses up all his Heat instead.', mod: { upWhite: 1 }, on: ['heartfire'], says: 'at full Heat, spend all Heat instead of Focus.', need: 'heartfire' },
  bigCounter: { name: 'Big Counter', text: "{hero}'s counters deal 50% more damage and delay the enemy's next turn.", mod: { upBig: 0.5, upBigWait: 0.35 } },
  moreFuel: { name: 'More Fuel', text: 'Each time Burn damages an enemy, {hero} gains 1 ember of Heat.', mod: { upFuel: 2 } },
  behindMe: { name: 'Behind Me', text: 'While an ally is below 30% HP, enemies target {hero} instead and deal half damage to him. Group attacks and some special moves ignore this.', mod: { upBehind: 0.3, upBehindTake: 0.5 } },
  cantPutItOut: { name: "Can't Put It Out", text: "When {hero}'s Heat fills up, it stays full for his next 3 turns, even if he spends it or gets hit.", mod: { upLock: 3 } },
  onThree: { name: 'On Three', text: 'When {hero} counters an enemy, everyone else on the field counters it too.', mod: { upThree: 1 } },
  // ---- Sophie
  boltEcho: { name: 'Bolt Echo', text: 'Land all 3 Wisp Bolts cleanly to gain an extra Echo of the last element Sophie used.', mod: { upBolt: 1 }, on: ['wispBolts'], says: '3 clean bolts leave an Echo of the last element.' },
  poppingWard: { name: 'Popping Ward', text: "When one of Sophie's wards breaks, the attacker takes damage equal to half the ward's full strength.", mod: { upPop: 0.5 }, on: ['stoneWard'], says: "on breaking, deal half the ward's strength to the attacker." },
  fifthEcho: { name: 'Fifth Echo', text: 'Sophie can hold 5 Echoes instead of 4.', mod: { upEchoMax: 1 } },
  kindWater: { name: 'Kind Water', text: 'Hit every key on Tidemend to cure 1 ailment.', mod: { upKind: 1 }, on: ['mend'], says: 'hit every key to cure 1 ailment.', need: 'mend' },
  echoStep: { name: 'Echo Step', text: 'Dodge in time to give Sophie an Echo of the last element she used.', mod: { upEchoStep: 1 } },
  safeInside: { name: 'Safe Inside', text: 'Once per turn, Sophie recovers her last spent Echo when the ward on her breaks.', mod: { upSafe: 1 } },
  leftovers: { name: 'Leftovers', text: 'Sophie recovers up to 2 Echoes spent on Spiral Weave.', mod: { upLeft: 2 }, on: ['spiralWeave'], says: 'recover up to 2 spent Echoes.' },
  wideWeave: { name: 'Wide Weave', text: 'Spiral Weave also hits every other enemy for half damage.', mod: { upWide: 0.5 }, on: ['spiralWeave'], says: 'also hits every other enemy for half damage.' },
  freeEcho: { name: 'Free Echo', text: 'Sophie keeps the first 2 Echoes she spends each fight.', mod: { upFreeEcho: 2 } },
  soreSpot: { name: 'Sore Spot', text: "Hit every spell key to fill 10% of the target's stagger bar. Fill 20% if the spell hits a weakness.", mod: { upSore: 0.1 } },
  passItOn: { name: 'Pass It On', text: 'When Sophie uses an Echo, the next ally to attack deals 25% more damage.', mod: { upPass: 0.25 } },
  windForAll: { name: 'Wind for All', text: 'Tailwind gives Haste to the whole party.', mod: { upWind: 2 }, on: ['tailwind'], says: 'the whole party gets Haste.', need: 'tailwind' },
  fourColors: { name: 'Four Colors', text: 'After Sophie casts 4 different elements in a fight, her spells cost 1 less Focus until it ends.', mod: { upColors: 4 } },
  sameAgain: { name: 'Same Again', text: 'When Sophie casts the same element twice in a row, the second spell deals 40% more damage.', mod: { upSame: 0.4 } },
  fullNotebook: { name: 'Full Notebook', text: "While Sophie holds 4 or more Echoes, her spells cost no Focus.", mod: { upNotebook: 4 } },
  doubleCast: { name: 'Double Cast', text: "The first spell Sophie casts each fight does not end her turn.", mod: { upDouble: 1 } },
  anyEchoWillDo: { name: 'Any Echo Will Do', text: "Sophie's spells can use any Echo, not only the one listed on their card.", mod: { upAny: 1 } },
  staysUp: { name: 'Stays Up', text: "Sophie's wards last until they break.", mod: { upStays: 1 }, on: ['stoneWard'], says: 'the wards last until they break.', need: 'stoneWard' },
  allAtOnce: { name: 'All at Once', text: 'When Sophie uses an Echo, hit every key to make each of her other Echoes also hit an enemy. Those Echoes are kept.', mod: { upAll: 1.2 } },
  whileImHere: { name: "While I'm Here", text: "Once per turn, Sophie can cast a spell on an ally without ending her turn.", mod: { upBeside: 1 } },
  // ---- Simon
  sixthMark: { name: 'Sixth Mark', text: 'Enemies can hold 6 Marks. Simon still takes his mask off at 5.', mod: { upMarkMax: 1 } },
  fastHands: { name: 'Fast Hands', text: "After spending Marks, Simon pays 1 less Focus for his next skill that adds Marks. This discount does not stack.", mod: { upFree1: 1 }, on: 'builder', says: 'costs 1 less Focus after spending Marks.' },
  deepCut: { name: 'Deep Cut', text: "Rend's bleed lasts 2 turns longer.", mod: { upBleed: 2 }, on: ['rend'], says: 'the bleed lasts 2 turns longer.', need: 'rend' },
  quickExit: { name: 'Quick Exit', text: 'Simon waits 35% less between a finisher and his next turn.', mod: { upExit: 0.35 }, on: 'finisher', says: "35% less time until Simon's next turn." },
  wornDown: { name: 'Worn Down', text: 'Enemies deal 5% less damage for each Mark on them.', mod: { upWorn: 0.05 } },
  secondMask: { name: 'Second Mask', text: "Brace while Unmasked to put Simon's mask back on and keep all remaining Marks.", mod: { upMask: 1 } },
  curtainForAll: { name: 'Curtain for All', text: 'Last Curtain also hits every other marked enemy for half damage.', mod: { upCurtain: 0.5 }, on: ['lastCurtain'], says: 'half damage to other marked enemies.' },
  backOnStage: { name: 'Back on Stage', text: 'Simon acts again immediately after Last Curtain.', mod: { upStage: 1 }, on: ['lastCurtain'], says: 'Simon acts again immediately.' },
  spreadTheMarks: { name: 'Spread the Marks', text: 'When Simon Marks a single target, every other enemy gains 1 Mark.', mod: { upSpread: 1 }, on: 'marks', says: 'other enemies gain 1 Mark.' },
  maskOff: { name: 'Mask Off', text: "Simon's finishers cost no Focus while he is Unmasked.", mod: { upBare: 1 }, on: 'finisher', says: 'free while Unmasked.' },
  sharedTarget: { name: 'Shared Target', text: 'Other party members deal 3% more damage per Mark on the enemy.', mod: { upShared: 0.03 } },
  cutIn: { name: 'Cut In', text: 'When an ally breaks an enemy, Simon follows up for free. He also adds 1 golden Mark if he is masked.', mod: { upCut: 6 } },
  goldFirst: { name: 'Gold First', text: 'The first Mark Simon puts on each enemy is golden.', mod: { upGold1: 1 } },
  perfectTiming: { name: 'Perfect Timing', text: "Finish the keys of a finisher in half the time to get its Focus back. Ultimates do not count.", mod: { upQuick: 0.5 }, on: 'finisher', says: 'finish the keys in half the time to get the Focus back.' },
  doubleFinish: { name: 'Double Finish', text: 'Hit every key on a finisher that spends 5 or more Marks and it strikes twice. Ultimates do not count.', mod: { upTwin: 5 }, on: 'finisher', says: 'hit every key with 5 or more Marks to strike twice.' },
  bothFaces: { name: 'Both Faces', text: 'Simon can add Marks while Unmasked.', mod: { upFaces: 1 } },
  weakPoints: { name: 'Weak Points', text: "Hit every key on a finisher and each Mark it spends also fills 5% of the enemy's stagger bar.", mod: { upPoints: 0.05 }, on: 'finisher', says: 'hit every key for +5% stagger per Mark.' },
  bigReveal: { name: 'Big Reveal', text: 'When Simon takes his mask off, he acts again immediately.', mod: { upReveal: 1 } },
  goldLasts: { name: 'Gold Lasts', text: "Finishers turn golden Marks into normal Marks instead of using them up.", mod: { upGoldStay: 1 } },
  twiceAsFast: { name: 'Twice as Fast', text: "While Simon is Unmasked, his turns come twice as often.", mod: { upFast: 2 } },
  // ---- Tess
  steadyNow: { name: 'Steady Now', text: 'Tess gains 2 Steady when she Braces.', mod: { upBraceAim: 2 }, on: ['brace'], says: '+2 Steady.' },
  goodEye: { name: 'Good Eye', text: "Study is free. Time it to delay the enemy's next turn.", mod: { upStudy: 0.5 }, on: ['study'], says: 'free. Time it to delay the target.', need: 'study' },
  lineThemUp: { name: 'Line Them Up', text: 'Heartseeker also hits another enemy for half damage.', mod: { upLine: 0.5 }, on: ['heartseeker'], says: 'also hits another enemy for half damage.', need: 'heartseeker' },
  knowYourPrey: { name: 'Know Your Prey', text: 'Tess deals 20% more damage to Studied enemies.', mod: { upPrey: 0.2 }, on: ['study'], says: '+20% damage against Studied enemies.', need: 'study' },
  shootBack: { name: 'Shoot Back', text: 'When Tess dodges in time, she fires back once for half the damage of Loose.', mod: { upShoot: 0.5 } },
  stayLow: { name: 'Stay Low', text: "A clean dodge lets Tess Study the attacker for the rest of the fight.", mod: { upLow: 1 } },
  crater: { name: 'Crater', text: "Time Falling Star's second shot to fill 50% of the target's stagger bar, or 25% against a boss.", mod: { upCrater: 0.5 }, on: ['fallingStar'], says: 'time the second shot for +50% stagger, or +25% against a boss.' },
  starShower: { name: 'Star Shower', text: 'Falling Star also hits every other enemy for half damage.', mod: { upShower: 0.5 }, on: ['fallingStar'], says: 'also hits every other enemy for half damage.' },
  holdIt: { name: 'Hold It', text: 'When Tess spends full Steady on a critical hit, she keeps half.', mod: { upHold: 0.5 } },
  oldTricks: { name: 'Old Tricks', text: "Tess's Lore skills cost 1 less Focus.", mod: { upLore: 1 }, on: 'lore', says: 'costs 1 less Focus.', need: 'lore' },
  openTarget: { name: 'Open Target', text: 'When Tess lands a crit, the next ally to attack that enemy gets guaranteed crits too.', mod: { upOpen: 1 } },
  coverFire: { name: 'Cover Fire', text: 'Tess follows up on Studied enemies even from the bench. In front, she halves their damage to allies below 50% HP.', mod: { upCover: 0.5, upVolley: 1.2 }, need: 'study' },
  sixSteady: { name: 'Six Steady', text: 'Tess can hold 6 Steady instead of 4. She still gets her guaranteed crit at 4, and only spends it at 6.', mod: { upSteadyMax: 2 } },
  extraPocket: { name: 'Extra Pocket', text: 'Tess can have 1 more skill equipped.', mod: { upPocket: 1 } },
  nothingInTheWay: { name: 'Nothing in the Way', text: "At full Steady, Tess's shots ignore all of the target's DEF and Plate unless she misses.", mod: { upPierce: 1 } },
  twiceLearned: { name: 'Twice Learned', text: 'The first Lore skill Tess uses each fight happens twice.', mod: { upLoreTwice: 1 }, on: 'lore', says: 'the first one each fight happens twice.', need: 'lore' },
  openSeason: { name: 'Open Season', text: "Shots at a broken enemy do not use up Tess's Steady.", mod: { upSeason: 1 } },
  betterThanTheirs: { name: 'Better Than Theirs', text: "Every Good or Clean hit of Tess's Lore skills is a critical hit.", mod: { upLoreCrit: 1 }, on: 'lore', says: 'every Good or Clean hit is critical.', need: 'lore' },
  alreadyAimed: { name: 'Already Aimed', text: "When Tess fills her Steady, she acts again immediately. This cannot happen twice in a row.", mod: { upAimed: 1 } },
  everyWeakSpot: { name: 'Every Weak Spot', text: 'Studied enemies are weak to every element.', mod: { upEvery: 1 }, on: ['study'], says: 'the target becomes weak to every element.', need: 'study' },
  // ---- Celestia
  saveYourBreath: { name: 'Save Your Breath', text: 'Celestia spends 1 less Resonance on each song that uses it.', mod: { upBreath: 1 } },
  brightNotes: { name: 'Bright Notes', text: 'Each point of Resonance gives Celestia 10% more attack damage.', mod: { upNotes: 0.1 } },
  emergencySong: { name: 'Emergency Song', text: 'Mending Light costs no Resonance on an ally below 30% HP.', mod: { upEmergency: 0.3 }, on: ['mendLight'], says: 'free on an ally below 30% HP.', need: 'mendLight' },
  tooBright: { name: 'Too Bright', text: 'Hit every note cleanly on Dazzle to Blind all enemies for 1 turn.', mod: { upDazzle: 1 }, on: ['dazzle'], says: 'all clean notes Blind enemies for 1 turn.', need: 'dazzle' },
  lanternShield: { name: 'Lantern Shield', text: 'On a clean block, Celestia wards the ally with the lowest HP percentage for 10% of their max HP.', mod: { upLantern: 0.1 } },
  notDoneYet: { name: 'Not Done Yet', text: 'Once per fight, Celestia spends 2 Resonance to keep a Blessed ally at 1 HP through a lethal attack.', mod: { upNotYet: 2 } },
  longMorning: { name: 'Long Morning', text: 'Daybreak gives the party Regen and Protect for 2 turns.', mod: { upMorning: 2 }, on: ['daybreak'], says: 'party gains Regen and Protect for 2 turns.' },
  brightNoon: { name: 'Bright Noon', text: 'Daybreak deals 130% more damage. Neither Daybreak nor Vigil can revive allies.', mod: { upNoon: 2.3 }, on: ['daybreak'], says: '+130% damage. No revivals.' },
  sharedBlessing: { name: 'Shared Blessing', text: "Lantern's Blessing reaches a second ally, favoring the next to act.", mod: { upShare: 1 }, on: ['blessing'], says: 'also blesses a second ally.', need: 'blessing' },
  cantLookAway: { name: "Can't Look Away", text: 'Hit every Dazzle note to make all enemies Vulnerable for 1 turn (+30% damage taken).', mod: { upLook: 1 }, on: ['dazzle'], says: 'hit every note for 1 turn of Vulnerable.', need: 'dazzle' },
  fullHearts: { name: 'Full Hearts', text: 'Healing a Blessed ally at full HP without missing a note makes Blessing last 1 more attack, once per Blessing.', mod: { upFull: 1 }, on: 'mend', says: 'extend Blessing once at full HP.' },
  followTheLight: { name: 'Follow the Light', text: 'After Celestia hits an enemy, the next ally to hit it recovers 20% of the damage they deal as HP.', mod: { upLight: 0.2 } },
  eightBells: { name: 'Eight Bells', text: 'Celestia can hold 8 Resonance instead of 6.', mod: { upChimeMax: 2 } },
  quickSong: { name: 'Quick Song', text: "Celestia's first healing song each fight does not end her turn.", mod: { upSong: 1 } },
  neverEmpty: { name: 'Never Empty', text: 'At 6 or more Resonance, Celestia can sing one healing song for no Resonance. This is ready again after she drops below 6.', mod: { upNever: 6 } },
  sunrise: { name: 'Sunrise', text: 'Each Resonance Celestia spends makes her next attack deal 20% more damage.', mod: { upSun: 0.2 } },
  secondVerse: { name: 'Second Verse', text: "Hit every note of a healing song and it heals again at the start of Celestia's next turn, for half as much.", mod: { upVerse: 0.5 }, on: 'mend', says: 'hit every note to heal again next turn for half as much.' },
  someForYou: { name: 'Some for You', text: 'When Celestia attacks without a miss, the most hurt party member recovers 25% of the damage as HP.', mod: { upSome: 0.25 } },
  iveGotYou: { name: "I've Got You", text: 'When an ally drops below 30% HP, Celestia spends 2 Resonance to heal them right away.', mod: { upGot: 2 } },
  brightEnough: { name: 'Bright Enough to Burn', text: "Hit every note of a healing song and it also damages every enemy for half the amount healed.", mod: { upGlare: 0.5 }, on: 'mend', says: 'hit every note to damage every enemy for half as much.' },
};
for (const k in UPS) for (const lv of UP_LEVELS) UPS[k][lv].forEach((id, side) => Object.assign(UPGRADES[id], { id, kind: k, lv, side }));

const Ups = {
  // what is kept: Bank.story.ups[kind][level] = id
  book() { return Bank.story.ups && typeof Bank.story.ups === 'object' ? Bank.story.ups : (Bank.story.ups = {}); },
  pick(kind, lv) { const B = this.book()[kind], id = B && B[lv]; return id && UPS[kind] && UPS[kind][lv] && UPS[kind][lv].includes(id) ? id : null; },
  // the levels they have reached whose pick is still to make
  owed(kind, lv = Levels.level(kind)) { return UPS[kind] ? UP_LEVELS.filter(n => n <= lv && !this.pick(kind, n)) : []; },
  // everyone who has a pick waiting, of those who have joined
  waiting() { return Object.keys(UPS).filter(k => (k === 'hero' || rosterOpen(k)) && this.owed(k).length); },
  set(kind, lv, id) { const B = this.book(); (B[kind] = B[kind] || {})[lv] = id; if (kind === 'archer' && typeof applyArts === 'function') applyArts(); Bank.save(); },          // (applyArts: Extra Pocket)
  has(kind, id) { const U = UPGRADES[id]; return !!U && U.kind === kind && this.pick(kind, U.lv) === id && Levels.level(kind) >= U.lv; },
  mine(kind) { return UPS[kind] ? UP_LEVELS.filter(n => n <= Levels.level(kind)).map(n => this.pick(kind, n)).filter(Boolean) : []; },
  mods(kind) { const m = {}; for (const id of this.mine(kind)) Object.assign(m, UPGRADES[id].mod); return m; },
  // the skill it needs, if they aren't carrying it
  lacks(id) { const U = UPGRADES[id], K = KITS[U.kind]; if (U.need === 'lore') return (K.lore || []).length || ((Bank.lore || {})[U.kind] || []).length ? null : 'lore'; return U.need && !(K.skills || []).includes(U.need) ? U.need : null; },
};
// (plan 91) Extra Pocket: how many skills she can have equipped (artsOf cuts the list to it)
if (typeof ARTS !== 'undefined' && ARTS.archer) { const n = ARTS.archer.max; Object.defineProperty(ARTS.archer, 'max', { get: () => n + (Ups.has('archer', 'extraPocket') ? 1 : 0), configurable: true, enumerable: true }); }
// Still Hot: what is left of his Heat goes into the run as a fight is won (Run.afterFight, Arena.after), and Run.dress hands it over
function upKeepHeat(F, s) { const u = F.units.find(q => q.side === 'hero' && q.heatMax), k = u && u.mods && u.mods.upStill; s.heat = k && F.over === 'won' && !u.down ? Math.floor(u.heat * k) : 0; }
// the upgrade behind a mod, for the pop over their head
const upOfMod = (key, kind) => Object.keys(UPGRADES).find(id => key in UPGRADES[id].mod && (!kind || UPGRADES[id].kind === kind)) || null;
const upTouches = (U, id, m) => (U.on === 'builder' ? m.markBuild && m.cost > 0 : U.on === 'mend' ? (m.blows || []).some(b => b.heal || b.healParty) : U.on === 'ult' ? !!m.ult : U.on === 'finisher' ? upFinisher(m) : U.on === 'marks' ? !m.all && (m.blows || []).some(b => b.mark) : U.on === 'lore' ? upIsLore(U, m) : Array.isArray(U.on) && U.on.includes(id));
const upSaid = U => (U.name.endsWith('!') ? U.name + ' ' + U.says[0].toUpperCase() + U.says.slice(1) : U.name + ': ' + U.says);
// the lines a move's card gets from what they picked: 'Hot Wheel: Burns every enemy...' (kind: whose card it is)
function upLines(kind, m) {
  const L = typeof App !== 'undefined' && App.screen === 'fight' && App.F && App.F.turn && App.F.turn.kind === kind ? App.F.turn.mods : Ups.mods(kind), id = moveIdOf(m) || '';
  return Object.keys(UPGRADES).filter(u => {
    const U = UPGRADES[u];
    if (U.kind !== kind || !U.says || !L || !Object.keys(U.mod).every(k => L[k])) return false;
    // Mask Off waives Focus only. Back on Stage overrides Quick Exit's shorter wait.
    if (u === 'maskOff' && (m.ult || m.pair)) return false;
    // Double Finish leaves ultimates out. Perfect Timing pays back Focus, so it leaves pair moves out too.
    if (u === 'doubleFinish' && m.ult || u === 'perfectTiming' && (m.ult || m.pair)) return false;
    if (u === 'quickExit' && L.upStage && id === 'lastCurtain') return false;
    return upTouches(U, id, m);
  }).map(u => ({ s: upSaid(UPGRADES[u]), on: true, up: u }));
}
// ---- for the menu's forecast of damage, and for auto-battle
function upPredict(F, u, t, m, perHit = false) {
  const M = modsOf(F, u); if (!M || m.ally) return 1;
  return upTeam(F, u) * upOn(F, u, t) * (F.upPassed && F.upPassed.by !== u ? 1 + F.upPassed.k : 1) * (M.upNotes && u.chime > 0 ? 1 + M.upNotes * u.chime : 1)
    * (M.upAllHeat && m.ult && u.heatMax ? 1 + M.upAllHeat * u.heat / 2 : 1) * (M.upNoon && m === MOVES.daybreak ? M.upNoon : 1)
    // (plan 91) Sunrise, Same Again, Nothing in the Way
    * (M.upSun && u.upSunK ? 1 + u.upSunK : 1) * (M.upSame && m.kind === 'cast' && m.cost > 0 && !m.ult && !m.pair && u.upLastEl && u.upLastEl === (m.echo || m.el) ? 1 + M.upSame : 1)
    * (!perHit && M.upPierce && t && t.side === 'enemy' && upSteadyFull(u) && (m.blows || []).some(b => b.str) ? fightDamage(u, t, { str: 1, noDef: true, plateCut: 1 }, null, 1, F.K) / Math.max(1, fightDamage(u, t, { str: 1 }, null, 1, F.K)) : 1);
}
// (plan 91) what another turn right after this one is worth to auto-battle: a plain attack
const upMoreTurn = (F, u, t) => autoBasic(F, u, t && t.side === 'enemy' ? t : null) * 0.9;
function upAutoValue(F, u, id, m, t, v) {
  const M = modsOf(F, u); if (!M || m.ally) return v;
  v *= upPredict(F, u, t, m);
  const rest = F.living('enemy').filter(o => o !== t), share = { spiralWeave: M.upWide, fallingStar: M.upShower, lastCurtain: M.upCurtain, heartseeker: M.upLine }[id];
  if (share) for (const o of id === 'heartseeker' ? rest.slice(0, 1) : id === 'lastCurtain' ? rest.filter(q => q.marks > 0) : rest) v += Math.min(o.hp, autoDamage(F, u, m, o).dmg * share);
  const burn = u.st.str * 0.25 * DMG_K * 2;
  if (M.upWheel && id === 'cinderWheel') v += burn * (rest.length + 1);
  if (M.upLeave && m.ult && u.heatMax) v += burn * 3 * (rest.length + 1);
  if (M.upDazzle && id === 'dazzle') v += 50 * (rest.length + 1);
  if (M.upStage && id === 'lastCurtain') v += autoBasic(F, u, t);
  if (M.upExit && upFinisher(m) && t.marks) v *= 1.1;
  if (M.upPrey && id === 'study' && !t.studied) { const n = Math.min(4, t.hp / Math.max(1, autoBasic(F, u, t))); if (n > 2) v += autoBasic(F, u, t) * n * M.upPrey + 40; }
  // (Cover Fire) Studied lasts the fight, and she shoots after each ally's attack: worth a shot for each of the next ten
  if (M.upVolley && id === 'study' && !t.studied) { const n = Math.min(10, t.hp / Math.max(1, autoBasic(F, u, t))); if (n > 1.5) v += autoBasic(F, u, t) * n * 0.4 + 40; }
  if (M.upStudy && id === 'study' && t.studied) v -= 40;
  if (M.upSet && id === 'heartfire' && t.fx && t.fx.burn) v += Math.min(t.hp, t.fx.burn.dmg * t.fx.burn.n * (M.upSet - 0.7));
  if (M.upSpread && !m.all && (m.blows || []).some(b => b.mark)) v += rest.filter(o => o.marks < u.markMax).length * autoBasic(F, u, t) * 0.3;
  if (M.upSore && fxSpell(m)) for (const o of m.all ? rest.concat(t) : [t]) if (o.stagMax && !o.broken) v += autoBasic(F, u, o) * M.upSore * 2 * ((m.blows || []).some(b => (b.str || b.mag) && fightElement(o, b, m) > 1) ? 2 : 1);
  if (M.upPass && m.uses && (m.uses === 'all' ? u.echoes.length : upEchoFor(F, u, m.uses))) v += upNextBasic(F, u, t) * M.upPass * 1.3;
  if (M.upLook && id === 'dazzle') v += (rest.length + 1) * 30 + upNextBasic(F, u, t) * 0.6;
  // (plan 91)
  if (upGoesOn(F, u, m)) v += upMoreTurn(F, u, t);
  if (M.upLoreTwice && !u.upLored && upIsLore(u, m)) v *= 1.9;
  if (M.upLoreCrit && upIsLore(u, m)) v *= 1 + (critMul(u) - 1) * (1 - Math.min(0.8, critChance(u, true)));
  if (M.upAll && m.uses && m.uses !== 'all' && upEchoFor(F, u, m.uses)) for (const el of u.echoes.slice(1)) v += Math.min(t.hp, fightDamage(u, t, { mag: M.upAll, el }, null, 1, F.K));
  if (M.upWhite && id === 'heartfire' && u.heat >= u.heatMax && !(u.upLockN > 0)) v -= autoBasic(F, u, t) * 0.5;          // (the Heat it uses up)
  if (upFinisher(m) && !m.ult && t.marks) {
    if (M.upTwin && t.marks >= M.upTwin) v += Math.min(t.hp, autoDamage(F, u, m, t).dmg);
    if (M.upPoints && t.stagMax && !t.broken) v += autoBasic(F, u, t) * M.upPoints * 2 * t.marks;
  }
  if ((M.upReveal || M.upFast) && !u.bare && u.markMax) { const add = (m.blows || []).reduce((n, b) => n + (b.mark || 0), 0), full = KITS[u.kind].marks || 5; if (add && t.marks < full && t.marks + add >= full) v += upMoreTurn(F, u, t) * ((M.upReveal ? 1 : 0) + (M.upFast ? 0.6 : 0)); }
  if (M.upAimed && u.steadyMax && !u.upAimT && !upSteadyFull(u) && u.steady + (m.blows || []).filter(b => b.str && !b.beat).length >= (KITS[u.kind].steady || 4)) v += upMoreTurn(F, u, t);
  if (M.upEvery && id === 'study' && !t.studied) { const n = Math.min(6, t.hp / Math.max(1, autoBasic(F, u, t))); if (n > 1.5) v += autoBasic(F, u, t) * n * 0.35; }
  if (M.upSome) { const h = F.living('hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0]; if (h) v += Math.min(h.hpMax - h.hp, v * M.upSome) * 0.8; }
  if (t.upOpen && t.upOpen !== u) v *= 1 + (0.25 + (u.st.cdmg || 0) / 100) * (1 - Math.min(0.6, critChance(u, true)));
  if (t.upLit && t.upLit !== u) v += Math.min(u.hpMax - u.hp, v * modsOf(F, t.upLit).upLight) * 0.8;
  return v;
}
// about what the next ally's plain attack on t would do
function upNextBasic(F, u, t) { const h = F.living('hero').filter(q => q !== u).sort((p, q) => p.next - q.next)[0]; return h ? autoBasic(F, h, t) : 0; }
// ...and to a move on an ally (o: what the move is worth on one of them)
function upAutoAlly(F, u, id, m, t, one) {
  const M = modsOf(F, u); let v = 0;
  if (M.upWind && id === 'tailwind') for (const h of F.living('hero')) if (h !== t && !h.haste) v += one(h) * 0.75;
  if (M.upShare && id === 'blessing') { const h = F.living('hero').filter(q => q !== t && q !== u && !q.bless).sort((p, q) => p.next - q.next)[0]; if (h) v += one(h) * (BLESS_MUL - 1) * 2 * 1.1; }
  // (plan 91) a turn that goes on, a heal that comes again, a heal that burns, wards worth keeping
  const heals = upHeals(m), hurt = heals && F.living('hero').some(h => h.hp < h.hpMax * 0.7);
  if (upGoesOn(F, u, m) && (!heals || hurt)) v += upMoreTurn(F, u);
  if (heals && u.chimeMax) {
    const k = (m.blows || []).reduce((n, b) => Math.max(n, b.heal || b.healParty || 0), 0) * u.st.mag * DMG_K;
    if (M.upVerse && hurt) v += k * M.upVerse * 0.4;
    if (M.upGlare) for (const o of F.living('enemy')) v += Math.min(o.hp, k * M.upGlare) * 0.9;
    if (M.upSun && m.resCost) v += upMoreTurn(F, u) * M.upSun * F.resOf(m, u, t) * 0.5;
  }
  if (M.upAll && m.uses && m.uses !== 'all' && upEchoFor(F, u, m.uses)) { const o = F.living('enemy')[0]; if (o) for (const el of u.echoes.slice(1)) v += Math.min(o.hp, fightDamage(u, o, { mag: M.upAll, el }, null, 1, F.K)); }
  if (M.upPass && m.uses && m.uses !== 'all' && upEchoFor(F, u, m.uses)) { const f = F.living('enemy')[0]; if (f) v += upNextBasic(F, u, f) * M.upPass; }
  return v;
}
// ---- what is waiting on a fighter, for the small icons over them (unitStatuses, js/main.js)
function upStatuses(F, u, add) {
  if (u.upOpen && !u.down) add('upOpen');
  if (u.upLit && !u.down) add('upLit');
  if (F.upPassed && u.side === 'hero' && F.upPassed.by !== u && !u.down) add('upPassed');
  if (u.upLockN > 0 && !u.down) add('upLock', u.upLockN);          // (plan 91)
  if (u.upSunK > 0 && !u.down) add('upSun', Math.round(u.upSunK * 100) + '%');
}

// ---------------------------------------------------------------- pictures
// Drawn the way the boons' are (js/boonicons.js: each letter a material and a tone, 15 across), under 'up.' + id.
const UP_ICONS = {
  // three flames, one over two
  stackedFire: ['.......f.......', '......fFf......', '......FfF......', '.....fFyFf.....', '.....FywyF.....', '......FyF......', '...f.......f...', '..fFf.....fFf..', '..FfF.....FfF..', '.fFyFf...fFyFf.', '.FywyF...FywyF.', '.FyyyF...FyyyF.', '..FFF.....FFF..'],
  // a shield with fire in it
  hotBlocks: ['..sssssssssss..', '..sSSSSfSSSSs..', '..sSSSfFfSSSs..', '..sSSSFfFSSSs..', '..sSSfFyFfSSs..', '..sSSFyyyFSSs..', '..sSSFywyFSSs..', '...sSSFyFSSs...', '...sSSSFSSSs...', '....sSSSSSs....', '.....sSSSs.....', '......sSs......', '.......s.......'],
  // a wheel of fire
  hotWheel: ['.....fFFFf.....', '...fFFyyyFF....', '..fFyy...yFF...', '..Fy......yF.f.', '.fF...fFf..FfF.', '.Fy..fFyFf.yFF.', '.Fy..FywyF..yF.', '.FFy.fFyFf..yF.', '.FfF..fFf...Ff.', '.f.Fy......yF..', '...FFy...yyFf..', '....FFyyyFFf...', '.....fFFFf.....'],
  // one cut, then a brighter one after it
  followUp: ['...........ww..', '..S.......wsw..', '..SS.....wsw...', '...SS...wsw....', '....SS.wsw.....', '.....Swsw......', '.....wswS......', '....wswSSS.....', '.g.wsw...SS....', '.ggsw.....SS...', '..gg.......SS..', '.bggg.......S..', '.b..g..........'],
  // a heart with a flame inside
  warmInside: ['..rrr.....rrr..', '.rpprr...rrrrr.', '.rprrrr.rrrrrr.', '.rrrrrfrrrrrrr.', '.rrrrfFfrrrrrr.', '.rrrrFfFrrrrrr.', '..rrfFyFfrrrr..', '..rrFywyFrrrr..', '...rrFyFrrrr...', '....rrrrrrr....', '.....rrrrr.....', '......rrr......', '.......r.......'],
  // a shout
  overHere: ['.nnnnnnnnnnnnn.', 'nnnnnnrrrnnnnnn', 'nnnnnnrrrnnnnnn', 'nnnnnnrrrnnnnnn', 'nnnnnnrrrnnnnnn', 'nnnnnnnrnnnnnnn', 'nnnnnnnrnnnnnnn', 'nnnnnnnnnnnnnnn', 'nnnnnnrrrnnnnnn', 'nnnnnnrrrnnnnnn', '.nnnnnnnnnnnnn.', '...nnnn........', '..nnn..........', '..n............'],
  // flames along the ground
  leaveItBurning: ['.......f.......', '......fFf......', '..f...FfF...f..', '.fFf.fFyFf.fFf.', '.FfF.FyyyF.FfF.', 'fFyFfFywyFfFyFf', 'FyyyFFywyFFyyyF', 'FywyFFyyyFFywyF', '.FyFe.FyF.eFyF.', 'BbBbBbBbBbBbBbB', '.BBBBBBBBBBBBB.'],
  // the sword, all of it alight
  everythingHeHas: ['.......f.......', '......fwf......', '.....fFwFf.....', '.....FywyF.....', '....fFywyFf....', '....FyywyyF....', '....FyywyyF....', '....fFywyFf....', '.....FywyF.....', '...ggggggggg...', '...G..gbg..G...', '......bBb......', '......bBb......', '......ggg......'],
  // three bolts, and a gem behind them
  boltEcho: ['.........i.....', '........iIi....', '.......iIIIi...', '......iIIIIIi..', '.......IIIIJ...', '..i.....IIJ....', '.iwi.....J.....', '..i.i..........', '...iwi...i.....', '....i...iwi....', '.........i..i..', '...........iwi.', '............i..'],
  // a ward bursting
  poppingWard: ['.y.....y.....y.', '..g.........g..', '....IIi.iII....', '...IiiI.IiiI...', '..Iii.....iiI..', '..Ii...y...iI..', 'yg....yyy....gy', '..Ii...y...iI..', '..Iii.....iiI..', '...IiiI.IiiI...', '....IIi.iII....', '..g.........g..', '.y.....y.....y.'],
  // five gems
  fifthEcho: ['.......i.......', '......iIi......', '.....iIIIi.....', '......IIJ......', '.i.....J.....i.', 'iIi.........iIi', 'IIIi.......iIII', '.IJ.........IJ.', '....v.....v....', '...vVv...vVv...', '..vVVVv.vVVVv..', '...VVX...VVX...', '....X.....X....'],
  // a drop with a cross in it
  kindWater: ['.......i.......', '......iIi......', '......III......', '.....iIIIi.....', '....iIIIIIi....', '....IIwwIII....', '...iIIwwIIIi...', '...IwwwwwwII...', '...IwwwwwwII...', '...IIIwwIIIJ...', '....IIwwIIJ....', '....JIIIIJJ....', '.....JJJJJ.....'],
  // a light step, gems where it was
  echoStep: ['......bbb......', '......bbb......', '......bbb......', '.....bbbb......', '.....bbbbb.....', '.....bbbbbbbb..', '.....BBBBBBBB..', '...............', '.i.............', 'iIi...i........', '.J...iIi...i...', '......J...iIi..', '...........J...'],
  // a book under a dome
  safeInside: ['.....iiiii.....', '...iiI...Iii...', '..iI.......Ii..', '.iI.........Ii.', '.i...........i.', 'iI.nnn...nnn.Ii', 'i..nNnn.nnNn..i', 'i..nnnn.nnnn..i', 'i..nNNn.nNNn..i', 'i..nnnn.nnnn..i', 'I..BBBBBBBBB..I', 'IJ...........JI', '.JJJJJJJJJJJJJ.'],
  // two gems left in a pouch
  leftovers: ['....i.....i....', '...iIi...iIi...', '..iIIIi.iIIIi..', '...IIJ...IIJ...', '..bbbbbbbbbbb..', '.bbBbbbBbbbBbb.', '..ggggggggggg..', '...bbbbbbbbb...', '..bbbbbbbbbbb..', '.bbbbbbbbbbbbb.', '.bbbbbbbbbbbbb.', '.bbbbbbbbbbbbB.', '..bbbbbbbbbBB..', '...BBBBBBBBB...'],
  // the weave spreading out
  wideWeave: ['i.............v', '.i...........v.', '.Ii....y....vV.', '..Ii..yyy..vV..', '...Iiyywyyvv...', '....yywwwyy....', '...yywwwwwyy...', '....yywwwyy....', '...mmyywyyaa...', '..mm..yyy..aa..', '.mm....y....aa.', '.m...........a.', 'm.............a'],
  // six marks
  sixthMark: ['...v.......v...', '..vVv.....vVv..', '.vVVVv...vVVVv.', '..VVX.....VVX..', '...X...y...X...', '......yyy......', '.....yygyy.....', '......ggG......', '...v...G...v...', '..vVv.....vVv..', '.vVVVv...vVVVv.', '..VVX.....VVX..', '...X.......X...'],
  // two quick blades
  fastHands: ['.w...........w.', '.ws.........sw.', '..ws.......sw..', '...ws.....sw...', '....ws...sw....', '.....ws.sw.....', '......wsw......', '.....swsws.....', '....gg...gg....', '..ggg.....ggg..', '...bg.....gb...', '..bb.......bb..', '.bb.........bb.'],
  // a cut that keeps dripping
  deepCut: ['............rr.', '..........rrp..', '........rrpr...', '......rrprr....', '....rrprrr.....', '...rprrrr......', '..rrr.rr.......', '..r...rr...r...', '......r...rrr..', '..r.......rpr..', '.rrr......rrr..', '.rpr...r.......', '.rrr..rrr......'],
  // out through the curtain
  quickExit: ['bbbbbbbbbbbbbbb', '.rrRrr.........', '.rrRrr.........', '.rrRrr....y....', '.rrRrr....yy...', '.rrRr.yyyyyyy..', '.rrRr.yyyyyyyy.', '.rrRr.yyyyyyy..', '.rrRrr....yy...', '.rrRrr....y....', '.rrRrr.........', '.rrRrrr........', '.RRRRRR........'],
  // a sword with the strength gone out of it
  wornDown: ['......bbb......', '......bbb......', '...ggggggggg...', '......sSs......', '......sSs......', '......s.S......', '.....s.Ss......', '......sSs......', '..v...sS...v...', '.vVv.sSs..vVv..', '..X...sSs..X...', '.......s.......', '.......v.......', '......vVv......', '.......X.......'],
  // a mask cracked down the middle
  secondMask: ['..nnnnn..nnnn..', '.nnnnnn.nnnnnn.', '.nnnnnnn.nnnnn.', '.nkkknn.nkkknn.', '.nnkkkn.kkknnn.', '.nnnnnnn.nnnnn.', '.nnnnnn.nnnnnn.', '..nnnnnn.nnnn..', '..nnkkkk.kkkn..', '...nnkkk.kkn...', '...nnnn.nnnn...', '....nnnn.nn....', '......n.nn.....'],
  // the curtain down over all of it
  curtainForAll: ['ggggggggggggggg', 'rrRrrRrrrRrrRrr', 'rrRrrRrrrRrrRrr', 'rprRrrrrrrrRrpr', 'rrrRrrRrRrrRrrr', 'rrrRrrRrRrrRrrr', 'rprRrrRrRrrRrpr', 'rrrRrrRrRrrRrrr', 'rrrRrrRrRrrRrrr', 'rrrRrrRrRrrRrrr', 'RrrRRrRrRrRRrrR', 'yyyyyyyyyyyyyyy', '.y.y.y.y.y.y.y.'],
  // the light on him again
  backOnStage: ['.....sSs.......', '.....SSSS......', '......yyyy.....', '......yyyyy....', '.....yyyyyyy...', '.....yynnyyyy..', '....yynnnnyyy..', '....yyynnyyyyy.', '...yyyvvvvyyyy.', '...yyvvvvvvyyyy', '..yyyvvvvvvyyyy', '..yyyyvvvvyyyyy', '.bbbbbbbbbbbbbb', '.BBBBBBBBBBBBBB'],
  // a bow held drawn
  steadyNow: ['....bbb........', '......bbb......', '.......wbb.....', '......w..bb....', '.....w....bb...', '....w.....bb...', '.nnsssssssssss.', '....w.....bb...', '.....w....bb...', '......w..bb....', '.......wbb.....', '......bbb......', '....bbb........'],
  // an eye
  goodEye: ['.....mmmmm.....', '...mmmmmmmmm...', '..mmnnnnnnnmm..', '.mmnnmmmmmnnmm.', '.mnnnmkkkmnnnm.', 'mmnnmmkwkmmnnmm', '.mnnnmkkkmnnnm.', '.mmnnmmmmmnnmm.', '..mmnnnnnnnmm..', '...mmmmmmmmm...', '.....mmmmm.....'],
  // one arrow through two targets, one behind the other
  lineThemUp: ['.........rrrr..', '........rnnnnr.', '.......rnnrrnnr', '.......rnrnnrnr', '.rrrr..rnrnnrnr', 'rnnnnr.rnnrrnnr', 'nnrrnnr.rnnnnr.', 'bbssssssssssssw', 'nrnnrnr..rrrr.w', 'nnrrnnr........', 'rnnnnr.........', '.rrrr..........'],
  // a paw print
  knowYourPrey: ['....bb...bb....', '...bbbb.bbbb...', '...bbbb.bbbb...', '.bb.bb...bb.bb.', 'bbbb.......bbbb', 'bbbb..bbb..bbbb', '.bb..bbbbb..bb.', '....bbbbbbb....', '...bbbbbbbbb...', '...bbbbbbbbb...', '...bbbbbbbbb...', '....bbb.bbb....'],
  // an arrow turned round
  shootBack: ['......mmmmm....', '....mmmmmmmmm..', '...mmm....mmm..', '...mm......mm..', '...........mm..', '...........mm..', '...w......mmm..', '..ww.....mmm...', '.wwsssssssm....', 'wwwssssssb.....', '.wwsssssb......', '..ww...........', '...w...........'],
  // two eyes in the grass
  stayLow: ['...............', '......MMM......', '....MMMMMMM....', '...MMMMMMMMM...', '...MMkkkkkMM...', '..mMkykkkykMm..', '..mMkkkkkkkMm..', 'm.mmMkkkkkMmm.m', 'mmmmmMMMMMmmmmm', 'mmMmmmMmMmmmMmm', 'mMmmMmmMmmMmmMm', 'MmMmmMmmmMmmMmM', 'MMMMMMMMMMMMMMM'],
  // a star in the ground
  crater: ['.......w.......', '.......y.......', '......yyy......', '..yyyyyyyyyyy..', '...yyygggyyy...', '....yggggGy....', '....yygggyy....', '...yygG.Ggyy...', '.o.yG.....Gy.o.', 'oo...........oo', '.ooo.......ooo.', '...ooooooooo...', '....OOOOOOO....'],
  // stars coming down
  starShower: ['............y..', '..........yyyyy', '....y....a.yyy.', '..yyyyy.a..y.y.', '...yyy.........', '..ay.y....y....', '.a......yyyyy..', 'a........yyy...', '....y...ay.y...', '..yyyyya.......', '...yyy.........', '..ay.y.........', '.a.............'],
  // one small note
  saveYourBreath: ['.......yyy.....', '.......yyyyy...', '.......y..yyy..', '.......y....y..', '.......y.......', '.......y.......', '.......y.......', '...yyy.y.......', '..yyyyyy.......', '..yygyyy.......', '..ygggy........', '...ggG.........'],
  // two notes, shining
  brightNotes: ['w....yyyyyyyy.w', '.....yyyyyyyy..', '..w..y......y..', '.....y......y..', '.....y......y..', '.....y......y..', '.....y......y..', '..yyyy...yyyy..', '.yyyyy..yyyyy..', '.yggyy..yggyy.w', '.ygggy..ygggy..', '..gGg....gGg...', 'w......w.......'],
  // a heart with a note on it
  emergencySong: ['..rrr.....rrr..', '.rpprr...rrrrr.', '.rprrrr.yyyyrr.', '.rrrrrryrryyrr.', '.rrrrrryrrryrr.', '.rrrrrryrrrrrr.', '..rryyyyrrrrr..', '..ryyyyyrrrrr..', '...yygyrrrrr...', '....rrrrrrr....', '.....rrrrr.....', '......rrr......', '.......r.......'],
  // a light too bright to look at
  tooBright: ['.......y.......', '..y....y....y..', '...y..yyy..y...', '....yywwwyy....', '...yywwwwwyy...', '.yyywwwwwwwyyy.', '...yywwwwwyy...', '....yywwwyy....', '...y..yyy..y...', '..y....y....y..', '.......y.......'],
  // a lantern on a shield
  lanternShield: ['..sssssssssss..', '..sSSSgggSSSs..', '..sSSgSSSgSSs..', '..sSSgggggSSs..', '..sSgyyyyygSs..', '..sSgywwwygSs..', '..sSgywwwygSs..', '...sgyyyyygs...', '...sSgggggSs...', '....sSSSSSs....', '.....sSSSs.....', '......sSs......', '.......s.......'],
  // a candle nearly down, still lit
  notDoneYet: ['.......f.......', '......fFf......', '......FyF......', '.....fFyFf.....', '.....FywyF.....', '......FyF......', '.......k.......', '.....nnnnn.....', '....nnnnnnn....', '....nnnnnNn....', '...nnnnnnnnn...', '.gggggggggggg..', '..GGGGGGGGGG...'],
  // the sun coming up
  longMorning: ['.......y.......', '.y.....y.....y.', '..y....y....y..', '...y.......y...', '......yyy......', '....yyyyyyy....', '...yyywwwyyy...', 'yy.yywwwwwyy.yy', '..yyywwwwwyyy..', 'mmmmmmmmmmmmmmm', 'MmmmmmmmmmmmmmM', '.MMMMMMMMMMMMM.'],
  // the sun straight up
  brightNoon: ['.......g.......', '.g.....g.....g.', '..g..yyyyy..g..', '....yyyyyyy....', '...yyywwwyyy...', '...yywwwwwyy...', 'gg.yywwwwwyy.gg', '...yywwwwwyy...', '...yyywwwyyy...', '....yyyyyyy....', '..g..yyyyy..g..', '.g.....g.....g.', '.......g.......'],
  // ---- levels 25 and 30
  setItOff: ['.......f.......', '.f.....F.....f.', '..F...fFf...F..', '...f.fFyFf.f...', '....fFyyyFf....', '..fFFyywyyFFf..', 'fFFyyywwwyyyFFf', '..fFFyywyyFFf..', '....fFyyyFf....', '...f.fFyFf.f...', '..F...fFf...F..', '.f.....F.....f.', '.......f.......'],
  lastBlock: ['..SSSSSSSS...w.', '.SssssssssS.wsw', '.SsssggsssSwsw.', '.SssgggggswsS..', '.SssggyggwswS..', '.SssgggggsgsS..', '.SsssgggsssS...', '..SsssgsssS....', '..SssssssS.....', '...SssssS......', '....SssS.......', '.....SS........'],
  keepWarm: ['.......f.......', '......fFf......', '..n...FyF...n..', '.nnn.fFyFf.nnn.', '..n..FywyF..n..', '.rrr.FywyF.vvv.', '.rrr.fFyFf.vvv.', '.rrr..FyF..vvv.', '.rrr.bBbBb.vvv.', '..r.bBbbbBb.v..', '...bBb...bBb...'],
  onMyWay: ['........f......', '........fF.....', '.ff.....fyF....', '...fffffFyyF...', '.fFFFFFFyywyF..', 'fFyyyyyyywwwyF.', '.fFFFFFFyywyF..', '...fffffFyyF...', '.ff.....fyF....', '........fF.....', '........f......'],
  freeEcho: ['....ggggggg....', '..ggg.....ggg..', '.gg....i....gg.', '.g....iIi....g.', 'gg...iIIIi...gg', 'g...iIIIIIi...g', 'g....IIIII..ggg', 'g.....IIJ...ggg', 'gg.....J.....g.', '.g.............', '.gg.........gg.', '..ggg.....ggg..', '....ggggggg....'],
  soreSpot: ['.....rrrrr.....', '...rrr...rrr...', '..rr...y...rr..', '.rr....y....rr.', '.r....nnn....r.', 'rr...nrrrn...rr', 'r.yynrrprrnyy.r', 'rr...nrrrn...rr', '.r....nnn....r.', '.rr....y....rr.', '..rr...y...rr..', '...rrr...rrr...', '.....rrrrr.....'],
  passItOn: ['............w..', '...........wsw.', '...i.......wsw.', '..iIi......wsw.', '.iIIIi..y..wsw.', 'iIIIIIi.yy.wsw.', '.IIIII.yyyywsw.', '..IIJ...yy.wsw.', '...J....y..wsw.', '..........ggggg', '............b..', '............b..', '............g..'],
  windForAll: ['....iiii.......', '...i....i......', '........i..iii.', 'iiiiiiii..i...i', '..............i', '.IIIIIIIIIIIII.', '...............', 'iiiiiiiiii.....', '..........i....', '..III......i...', '.I...I....i....', '.....I.iii.....', 'IIIII..........'],
  spreadTheMarks: ['...v.......v...', '..vVv.....vVv..', '..VVX.....VVX..', '...X.y...y.X...', '......y.y......', '.......v.......', '......vVv......', '.....vVVVv.....', '......VVX......', '.......X.......', '.......y.......', '.......v.......', '......vVv......', '......VVX......', '.......X.......'],
  maskOff: ['..nnnnnnnnnnn..', '.nnnnnnnnnnnnn.', '.nnkkknnnkkknn.', '.nkkkknnnkkkkn.', '.nnkknnnnnkknn.', '..nnnnnNnnnnn..', '..nnnnnnnnnnn..', '...nnkkkkknn...', '....nnnnnnn....', '.....nnnnn.....', 'v.....nnn.....v', '.v...........v.', '..vvv.....vvv..'],
  sharedTarget: ['s......s......s', '.s.....s.....s.', '..w....w....w..', '...w...w...w...', '.......v.......', '......vVv......', '.....vVVVv.....', '....vVVVVVv....', '.....VVVVX.....', '......VVX......', '.......X.......', '...w.......w...', '..s.........s..'],
  cutIn: ['.........o..oo.', '........ooo.ooo', '.......oooo..oo', '........oo.oo..', '.g.......o.ooo.', '.gg........ooo.', 'bbgsssssssssw..', 'bbgSSSSSSSSw...', '.gg.......oo.o.', '.g......oo..ooo', '.......ooo.oooo', '........oo..oo.', '.........o..o..'],
  holdIt: ['yyy.yyy.NNN.NNN', 'yyy.yyy.N.N.N.N', 'yyy.yyy.NNN.NNN', '...............', '....bbb........', '......bbb......', '.......wbb.....', '.....ww...bb...', '.nnsssssssssss.', '.....ww...bb...', '.......wbb.....', '......bbb......', '....bbb........'],
  oldTricks: ['.bbbbbbbbbbbb..', '.bnnnnnnnnnnb..', '.bnnmnnnmnnnb..', '.bnmmnmnmmnnb..', '.bnnnmmmnnnnb..', '.bnnmmmmmnnnb..', '.bnnmmmmmnnnb..', '.bnnnmnmnnnnb..', '.bnnnnnnnnnnb..', '.bbbbbbbbbbbbB.', '..BBBBBBBBBBBB.'],
  openTarget: ['....rrrrrr.....', '..rrnnnnnnrr...', '.rnnrrrrrrnnr..', '.rnrrnnnnrrnr..', 'rnrrnnrrnnrrnr.', 'rnrrnrkkrnrrnr.', 'rnrrnrkkrnrrnr.', 'rnrrnnrrnnrrnr.', '.rnrrnnnnrrnr..', '.rnnrrrrrrnnr..', '..rrnnnnnnrr...', '....rrrrrr.....'],
  coverFire: ['..mmmmmmmmm....', '..mMMMMMMMm.ww.', '..mMMMMMMMm.sw.', '..mMMMMMMMms.w.', '..mMMMMMMMs....', '..mMMMMMMsm....', '..mMMMMMsMm....', '..mMMMMsMMm....', '...mMMsMMm.....', '...mMsMMMm.....', '....sMMMm......', '...n.mMm.......', '..nn..m........'],
  sharedBlessing: ['..y.........y..', '.yyy..yyy..yyy.', '..w..yyyyy..w..', '.wsw..yyy..wsw.', '.wsw...y...wsw.', '.wsw.......wsw.', '.wsw.......wsw.', '.wsw.......wsw.', '.wsw.......wsw.', 'ggggg.....ggggg', '..b.........b..', '..b.........b..', '..g.........g..'],
  cantLookAway: ['......yyy......', '..y....y....y..', '...y.......y...', '....nnnnnnn....', '..nnnwwwwwnnn..', '.nnwwyyyyywwnn.', 'nnwwyywkwyywwnn', '.nnwwyyyyywwnn.', '..nnnwwwwwnnn..', '....nnnnnnn....', '...y.......y...', '..y....y....y..', '......yyy......'],
  fullHearts: ['.....rr.rr.....', '....rprrrrr....', '....rrrrrrr....', '.....rrrrr.....', '......rrr......', '.......r.......', '.rr.rr...rr.rr.', 'rprrrrr.rprrrrr', 'rrrrrrr.rrrrrrr', '.rrrrr...rrrrr.', '..rrr.....rrr..', '...r.......r...'],
  followTheLight: ['...ggg.........', '..g...g........', '.ggggggg.......', '.gyyyyyg.......', '.gywwwygy......', '.gywwwyg.yy....', '.gyyyyyg...y...', '.ggggggg.......', '.......rr.rr...', '......rprrrrr..', '......rrrrrrr..', '.......rrrrr...', '........rrr....', '.........r.....'],
  // ---- levels 35 to 50 (plan 91)
  stillHot: ['.......o.......', '......o........', '.......oo......', '........o......', '......ff.......', '....okkFko.....', '...okFFyFko....', '..okFyywyFko...', '..okFFyyFFko...', '..ookFFFkkoo...', '...oookkoooo...', '....ooooooo....'],
  breakThrough: ['..oooo...oooo..', '..ooOo...oOoo..', '..oOo.....ooo..', '..oo..y....oo..', 'bb.....y.......', '.bggssssssssssw', 'bb.....y.......', '..oo..y....oo..', '..oOo.....ooo..', '..ooOo...oOoo..', '..oooo...oooo..'],
  whiteHot: ['.......w.......', '......ww.......', '......www......', '....w.wwww.....', '....wwwwww.w...', '...wwwwwwwww...', '..ywwwwwwwwwy..', '..ywwwnnnwwwy..', '..yywwnNnwwyy..', '..fyywwnwwyyf..', '...ffyywyyff...', '....fffffff....'],
  bigCounter: ['...........w.w.', '.sssss......w..', 'sSSSSSs...wwwww', 'sSgggSs.....w..', 'sSgwgSs....w.w.', 'sSgggSs...w....', 'sSSSSSs..ww....', '.sSSSs..ww.....', '.sSSSs.ww......', '..sSs.gw.......', '...s.bgg.......', '.....b.........'],
  moreFuel: ['.......f.......', '......fF.......', '......fFf......', '.....fFyFf.....', '....fFyyyFf....', '....fFywyFf....', '.....fyyyf.....', '.BBbbbbbbbbbB..', '.BNbbbbbbbbNB..', '...BBBBBBBBB...', '.BbbbbbbbbbbB..', '.BNbbbbbbbbNB..', '..BBBBBBBBBB...'],
  behindMe: ['..nn.......nn..', '.nnnn.....nnnn.', '.nnnn.....nnnn.', '..nnsssssssnn..', '.rrsSSSSSSSsvv.', '.rrsSSgggSSsvv.', '.rrsSgyyygSsvv.', '.rrsSgyyygSsvv.', '...sSSgggSSs...', '...sSSSSSSSs...', '....sSSSSSs....', '.....sSSSs.....', '......sss......'],
  cantPutItOut: ['.i...i...i...i.', 'iIi.iIi.iIi.iIi', '.i...i...i...i.', '.......f.......', '..f...fFf...f..', '..fF.fFyFf.Ff..', '..fFFFyyyFFFf..', '..fFyyywyyyFf..', '..fFyywwwyyFf..', '..fFyywwwyyFf..', '...fFyywyyFf...', '....ffFFFff....'],
  onThree: ['s......s......s', '.s.....s.....s.', '..s....s....s..', '...w...w...w...', '....w..w..w....', '.....w.w.w.....', '......www......', '.....wywyw.....', '....yywwwyy....', '.....wywyw.....', '....y..y..y....', '...f...f...f...'],
  fourColors: ['.......F.......', '......FyF......', '.....FyyyF.....', '......FyF......', '..i....F....m..', '.iIi.......mMm.', 'iIIIi.....mMMMm', '.iIi.......mMm.', '..i....V....m..', '......VvV......', '.....VvvvV.....', '......VvV......', '.......V.......'],
  sameAgain: ['..........i....', '.........iIi...', '........iIIIi..', '..i....iIIIIIi.', '.iIi..iIIIIIIIi', 'iIIIi..IIIIIIJ.', '.IIJ....IIIIJ..', '..J......IIJ...', '..........J....'],
  fullNotebook: ['..i...f...v..y.', '.iIi.fFf.vVvyyy', '..i...f...v..y.', '...............', 'bnnnnnn.nnnnnnb', 'bnNNNnnbnnNNNnb', 'bnnnnnnbnnnnnnb', 'bnNNNnnbnnNNNnb', 'bnnnnnnbnnnnnnb', 'bnNNNnnbnnNNNnb', 'bbbbbbbbbbbbbbb', '.......b.......'],
  doubleCast: ['.......ww......', '.....vvwww.....', '...vvVVwwww....', '.vvVVVVwwww....', '...vvVVwww.....', '.....vvww......', '...............', '..........ww...', '........iiwww..', '......iiIIwwww.', '....iiIIIIwwww.', '......iiIIwww..', '........iiww...'],
  anyEchoWillDo: ['.......i.......', '......iIv......', '.....iIIvv.....', '....iIIIvvv....', '...iIIIIvvvv...', '..iIIIwwwvvvv..', '..mMMMwwwFFFf..', '...mMMMFFFFf...', '....mMMFFFf....', '.....mMFFf.....', '......mFf......', '.......f.......'],
  staysUp: ['....iiiiiii....', '..iiI.....Iii..', '.iI.........Ii.', '.i....nnn....i.', 'iI....nnn....Ii', 'i....vvvvv....i', 'i....vvvvv....i', 'iI...vvvvv...Ii', '.i...vvvvv...i.', '.iI.........Ii.', 'ooooooooooooooo', '.OOOOOOOOOOOOO.'],
  allAtOnce: ['fF...........vV', 'Fff.........vvv', '.fff..www..vvv.', '...f.wwwww.v...', '.....wwywww....', '....wwyyyww....', '.....wwyww.....', '.....wwwww.....', '...i..www..m...', '.iii.......mmm.', 'iii.........mmm', 'Ii...........mM'],
  whileImHere: ['....iiiiii.....', '..iii....iii...', '.ii........iii.', '.i...rr.rr.i.i.', 'ii..rrrrrrr....', 'i...rprrrrr....', 'i...rrrrrrr...i', 'i....rrrrr....i', '.i....rrr....ii', '.ii....r.....i.', '..iii......iii.', '....iiiiiiii...'],
  goldFirst: ['.......y.......', '......yyy......', '.....yywyy.....', '....yywwwyy....', '...yywwwwwyy...', '....gywwwyg....', '.....gyyyg.....', '......gyg......', '.......g.......', '..v.........v..', '.vVv.......vVv.', '..v.........v..'],
  perfectTiming: ['......ggg......', '.......g.......', '....sssssss....', '...snnnkyyys...', '..snnnnkyyyys..', '.snnnnnkyyyyys.', '.snnnnnkyyyyys.', '.snnnnnkkkkyys.', '.snnnnnnnnnnns.', '..snnnnnnnnns..', '...snnnnnnns...', '....sssssss....'],
  doubleFinish: ['w......v......w', '.s....vVv....s.', '..s..vVVVv..s..', '...svVVVVVvs...', '....sVVVVVs....', '...vVsVVVsVv...', '....vVsVsVv....', '.....vVsVv.....', '.....gs.sg.....', '....gg...gg....', '...b.......b...', '..b.........b..'],
  bothFaces: ['..nnnnnnVVVVV..', '.nnnnnnnVVVVVV.', '.nnvvvnnVyyyVV.', '.nvvvvnnVyyyyV.', '.nnvvnnnVVyyVV.', '..nnnnnnVVVVV..', '..nnnnnnVVVVV..', '...nnvvvyyyV...', '....nnnnVVVV...', '.....nnnVVV....', '......nnVV.....', '.......nV......'],
  weakPoints: ['...ooooooooo...', '..oOOOOOOOOOo..', '.oOOyOOOOOyOOo.', '.oOyryOOOyryOo.', '.oOOyOkOOOyOOo.', '.oOOOkOkOOOOOo.', '.oOOkOOOkOOOOo.', '.oOOOOyOkOOOOo.', '..oOOyryOkOOo..', '...oOOyOOkOo...', '....oOOOkOo....', '.....oooko.....'],
  bigReveal: ['rrrrrrrrrrrrrrr', 'rRrRr..y..rRrRr', 'rRrr.y...y.rrRr', 'rRr..nnnnn..rRr', 'rRr.nnnnnnn.rRr', 'rRr.nVVnVVn.rRr', 'rRr.nVVnVVn.rRr', 'rRr.nnnnnnn.rRr', 'rRr..nnnnn..rRr', 'rRrr..nnn..rrRr', 'rRrRr..n..rRrRr', 'rrr.........rrr'],
  goldLasts: ['...y...........', '..yyy..........', '.yywyy.........', 'yywwwyy........', '.gywyg.........', '..gyg...s......', '...g.....s..v..', '....ssssss.vVv.', '.........svVVVv', '........s.vVVVv', '...........VVX.', '............X..'],
  twiceAsFast: ['ww.....ww......', '.www....www....', '..vwww...vwww..', '...vVwww..vVww.', '....vVVww..vVww', '...vVwww..vVww.', '..vwww...vwww..', '.www....www....', 'ww.....ww......'],
  sixSteady: ['yyyy.yyyy.yyyy.', 'yywy.yywy.yywy.', 'yyyy.yyyy.yyyy.', '...............', 'gggg.gggg.gggg.', 'ggyg.ggyg.ggyg.', 'gggg.gggg.gggg.', '...............', 'n............s.', 'nnbbbbbbbbbbsss', 'n............s.'],
  extraPocket: ['....bbbbbbb....', '...b.......b...', '..bbbbbbbbbbb..', '.bNNNNNNNNNNNb.', '.bNNNNbbbNNNNb.', '.bbbbbbgbbbbbb.', '.bNNNNNNNNNNNb.', '.bNNNNwwwNNNNb.', '.bNNwwwwwwwNNb.', '.bNNNNwwwNNNNb.', '.bNNNNwwwNNNNb.', '..bbbbbbbbbbb..'],
  nothingInTheWay: ['..s....s....s..', '.sSs..sSs..sSs.', '.sSs..sSs..sSs.', '.s.s..s.s..s.s.', 'n..............', 'nnbbbbbbbbbbsww', 'n..............', '.s.s..s.s..s.s.', '.sSs..sSs..sSs.', '.sSs..sSs..sSs.', '..s....s....s..'],
  twiceLearned: ['.....bbbbbbbbb.', '.....bnnnnnnnb.', '.bbbbbbbbbmnnb.', '.bnnnnnnnbmmnb.', '.bnmnnnmnbnnnb.', '.bnmnmnmnbmnnb.', '.bnnmmmnnbmmnb.', '.bnmmmmmnbnnnb.', '.bnmmmmmnbnnnb.', '.bnnmmmnnbbbbb.', '.bnnnnnnnb.....', '.bbbbbbbbb.....'],
  openSeason: ['..y....y....y..', '.yyy..yyy..yyy.', '..y....y....y..', '...............', '....rrrrrr.....', '..rrnnnnnnrr...', '.rnnrrrrrnnr...', '.rnrrnnnrrnrn..', '.rnrrnsbbbbbbnn', '.rnrrnnnrrnrn..', '.rnnrrrrrnnr...', '..rrnnnnnnrr...', '....rrrrrr.....'],
  betterThanTheirs: ['.m....m....m...', '.mM...mM...mM..', '..mM...mM...mM.', '..mMM..mMM..mMM', '...mM...mM...mM', '...mMM..mMM..mM', '....mM...mM..mM', '....mM...mM.mM.', '...mM...mM..y..', '..mM...mM..yyy.', '.mm...mm..yywyy', '...........yyy.', '............y..'],
  alreadyAimed: ['....bb.........', '...n..bb.......', '...n....b......', '..n......b.....', '..n......b..y..', '.nn.......b.yy.', 'nnssssssssswwwy', '.nn.......b.yy.', '..n......b..y..', '..n......b.....', '...n....b......', '...n..bb.......', '....bb.........'],
  everyWeakSpot: ['.....mmmmm.....', '....mMMMMMm....', '...mMfMMMiMm...', '..mMfyfMiIiMm..', '.mMMMfMMMiMMMm.', '.mMMMMMMMMMMMm.', '.mMMvMMMMMyMMm.', '.mMvVvMMMywyMm.', '.mMMvMMMMMyMMm.', '..mMMMrMMMMMm..', '...mMrprMMMm...', '....mmrmmmm....'],
  eightBells: ['.......g.......', '.....ggggg.....', '....gyyyyyg....', '....gywyyyg....', '...gyywyyyyg...', '...gyywyyyyg...', '..gyywyyyyyyg..', '..ggggggggggg..', '.......b.......', '...............', 'g.g.g.g.g.g.g.g', 'y.y.y.y.y.y.y.y'],
  quickSong: ['........yyyyyy.', '........yggggy.', 'iiii....y....y.', '........y....y.', '..iiii..y....y.', '........y....y.', 'iii...yyy..yyy.', '.....yyyy.yyyy.', '..ii.yyyy.yyyy.', '......yy...yy..'],
  neverEmpty: ['....yy.y.yy....', '...yyyyyyyyy...', '.ggyywwwwwyygg.', '.ggggggggggggg.', '..gyyyyyyyyyg..', '..gyywyyyyyyg..', '...gyywyyyyg...', '....ggyyygg....', '......ggg......', '.......g.......', '.......g.......', '.....ggggg.....', '....ggggggg....'],
  sunrise: ['.......y.......', '..y....y....y..', '...y.......y...', '.....yyyyy.....', '....yywwwyy....', 'y..yywwwwwyy..y', '...ywwwwwwwy...', '..yywwwwwwwyy..', 'fffffffffffffff', '.FFFFFFFFFFFFF.', '..rrrrrrrrrrr..', '....RRRRRRR....'],
  secondVerse: ['....yyyy...NNNN', '....y..y...N..N', '....y..y...N..N', '..yyy.yy.NNN.NN', '..yyy.yy.NNN.NN', '...............', '.rr.rr...RR.RR.', 'rprrrrr.RRRRRRR', 'rrrrrrr.RRRRRRR', '.rrrrr...RRRRR.', '..rrr.....RRR..', '...r.......R...'],
  someForYou: ['yy..........w..', '.yyy.......www.', '...yyyy..wwwwww', '......yyywwwww.', '.........wwww..', '........w..w...', '......y........', '..rr.rr........', '.rprrrrr.......', '.rrrrrrr.......', '..rrrrr........', '...rrr.........', '....r..........'],
  iveGotYou: ['.....rr.rr.....', '....rprrrrr....', '....rrrrrrr....', '.....rrrrr.....', '.nn...rrr...nn.', '.nnn...r...nnn.', '.nnnn.....nnnn.', '..nnnnn.nnnnn..', '..NnnnnNnnnnN..', '...NnnnNnnnN...', '....yyyNyyy....', '....ggg.ggg....'],
  brightEnough: ['...y...g...y...', '....y.ggg.y....', '......g.g......', '.yy..ggggg..yy.', '.....gyyyg.....', '.....gywyg.....', '.yyy.gywyg.yyy.', '.....gywyg.....', '.....gyyyg.....', '.yy..ggggg..yy.', '.....ggggg.....', '..f...f.f...f..', '.fFf.fFFFf.fFf.'],
};
if (typeof BOON_ICONS !== 'undefined') for (const id in UP_ICONS) { BOON_ICONS['up.' + id] = UP_ICONS[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache['up.' + id]; }

// ---------------------------------------------------------------- the cards
// One upgrade on a card: its style, its picture, its name big, and what it does. o: on (lit), age (seconds since it was
// lit), mine (the one picked), shut (their level is too low), style (its side's name)
function upCard(g, id, x, y, w, h, o = {}) {
  const U = UPGRADES[id], on = o.on, dim = o.shut, L = 8, Y = y - (on ? 3 : 0);
  slab(g, x + 5, y + 5, w, h, L, '#05040a');
  if (on) {
    blade(g, x, Y, w, h, L, 0, steel);
    const qx = x + (((o.age || 0) * 220) % (w + 60)) - 30;          // (the glint along its hot edge, as on every lit blade)
    for (let j = 1; j <= 2; j++) { const a = Math.max(x + 1, qx), b = Math.min(qx + 16, x + w); g.fillStyle = HOT[j - 1]; g.fillRect(Math.round(a), Y + h - j, Math.max(0, Math.round(b - a)), 1); }
  } else { slab(g, x, Y, w, h, L, dim ? '#141011' : '#1c1416'); slab(g, x, Y + h - 2, w - 1, 2, 0, dim ? '#2a2022' : o.mine ? HOT[2] : HOT[4]); }
  if (o.mine && !on) { g.fillStyle = HOT[2]; g.fillRect(x + L, Y, w - 1, 1); }
  // its picture again, large and faint, in the card's lower corner
  const im = boonIcon('up.' + id);
  if (im) { g.save(); g.beginPath(); g.rect(x + 2, Y + 2, w - 4, h - 5); g.clip(); g.globalAlpha *= dim ? 0.05 : on ? 0.2 : 0.11; g.imageSmoothingEnabled = false; g.drawImage(im, x + w - 84, Y + h - 82, im.width * 4, im.height * 4); g.restore(); }
  const X = x + 13, ink = dim ? HY.dim : on ? '#ffffff' : CREAM;
  g.save(); if (dim) g.globalAlpha *= 0.45;
  boonIconDraw('up.' + id, X, Y + 9, { on });
  g.restore();
  uiWrapLines(o.style || '', w - 60, { track: 1 }).slice(0, 2).forEach((s, i, A) => uiText(s, X + 31, Y + (A.length > 1 ? 18 : 24) + i * 11, { color: dim ? HY.dim : HOT[on ? 1 : 2], track: 1 }));
  // the name, big, on as many lines as it needs
  const N = [], big = s => bigText(s, 2, ink, { outline: INK }); let ln = '';
  for (const word of U.name.toUpperCase().split(' ')) { const t = ln ? ln + ' ' + word : word; if (ln && big(t).tw > w - 22) { N.push(ln); ln = word; } else ln = t; } N.push(ln);
  let yy = Y + 38; for (const s of N) { drawT(g, big(s), X - 1, yy); yy += 24; }
  yy += 13;
  for (const s of uiWrapLines(U.text, w - 26)) { uiText(s, X, yy, { color: dim ? HY.dim : on ? CREAM : HY.body }); yy += 11; }
  // a skill it needs that they aren't carrying
  const lack = !dim && Ups.lacks(id);
  if (lack) for (const s of uiWrapLines(lack === 'lore' ? 'No Lore skills yet. Study enemies to learn them.' : MOVES[lack].name + (artsKnown(U.kind, lack) ? ' is unequipped.' : ' is still locked.'), w - 26)) { yy += 1; uiText(s, X, yy, { color: HY.gold }); yy += 11; }
  if (o.mine) { const s = 'PICKED', sw = uiTextW(s, { track: 1 }) + 14; slab(g, x + w - sw - 4, Y + h - 19, sw, 13, 4, HOT[on ? 2 : 4]); uiText(s, x + w - sw + 4, Y + h - 9, { color: '#ffffff', track: 1 }); }
}

// their upgrades on the fighter's page during a run: the pictures, and what the one pointed at does
function upMini(g, kind, x, y) {
  const L = Ups.mine(kind); if (!L.length) return;
  uiText('UPGRADES', x, y, { color: HOT[2], track: 2 });
  let tip = null;
  // (plan 91) up to ten: past six they lose their frames and stand in two rows of five, beside the word
  const many = L.length > 6;
  L.forEach((id, i) => {
    const bx = many ? x + 62 + i % 5 * 18 : x + i * 25, by = y - 12 + (i > 4 ? 17 : 0), over = many ? mouseIn(bx - 1, by - 1, 18, 17) : mouseIn(bx, y + 5, 23, 23), im = many && boonIcon('up.' + id);
    if (im) g.drawImage(im, bx - 1, by - (over ? 1 : 0)); else if (!many) boonIconDraw('up.' + id, bx, y + 5, { on: over });
    if (over) tip = [id, bx];
  });
  if (!tip) return;
  const U = UPGRADES[tip[0]], W0 = 196, T = uiWrapLines(U.text, W0 - 18), X = clamp(tip[1] - 60, 4, UW - W0 - 8);
  r2Panel(g, X, y + 32, W0, 22 + T.length * 10, { lean: 6, col: '#120d0e' });
  uiText(U.name, X + 10, y + 44, { color: '#ffd27a' }); T.forEach((s, i) => uiText(s, X + 10, y + 56 + i * 10, { color: HY.body }));
}
