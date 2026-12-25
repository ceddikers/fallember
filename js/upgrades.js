'use strict';
// (plan 70, docs/plan/70-upgrades-every-5-levels.md) Level upgrades. The user, on picking 1 of 2 for good every 5 levels:
// "4 sounds amazing, can you develop a plan that gives really good variations that arent already in the boons for every
// char at 5, 10, 15, 20 ,25, 30, etc.", then "yeah go".
//  - Every 5 levels, up to 30, two cards come up after the bonus wheel and any new skill (LevelShow, js/levels.js). One is
//    picked, and it is theirs in every run. (Levels 35 and 40 are written in the plan, in case the cap goes up.)
//  - Picks can be changed for free in town, on the fighter's page (js/ui2-gear.js, UPGRADES), never during a run. Picks
//    missed (someone already past that level, or who joined late) wait there too.
//  - What each one does in a fight is a number on a mod of its own (up...: FIGHT_MODS, js/engine.js); the rules are the
//    up* functions there. Run.modsFor hands them to their fighter.
// Words: what it does first, in plain words. A move's card in a fight shows what the upgrade adds to it (says).
//
// UPS: per fighter, the two styles (one a side), and the pair at each level.
const UPS = {
  hero:     { styles: ['FIRE', 'BLOCKS AND COUNTERS'],    5: ['stackedFire', 'hotBlocks'],     10: ['hotWheel', 'followUp'],          15: ['warmInside', 'overHere'],     20: ['leaveItBurning', 'everythingHeHas'],
              25: ['setItOff', 'lastBlock'],        30: ['keepWarm', 'onMyWay'] },
  mage:     { styles: ['ECHOES', 'SUPPORT'], 5: ['boltEcho', 'poppingWard'],      10: ['fifthEcho', 'kindWater'],        15: ['echoStep', 'safeInside'],     20: ['leftovers', 'wideWeave'],
              25: ['freeEcho', 'soreSpot'],         30: ['passItOn', 'windForAll'] },
  duelist:  { styles: ['MARKS', 'SPEED AND THE MASK'],    5: ['sixthMark', 'fastHands'],       10: ['deepCut', 'quickExit'],          15: ['wornDown', 'secondMask'],     20: ['curtainForAll', 'backOnStage'],
              25: ['spreadTheMarks', 'maskOff'],    30: ['sharedTarget', 'cutIn'] },
  archer:   { styles: ['BIG SHOTS', 'HUNTING AND LORE'],  5: ['steadyNow', 'goodEye'],         10: ['lineThemUp', 'knowYourPrey'],    15: ['shootBack', 'stayLow'],       20: ['crater', 'starShower'],
              25: ['holdIt', 'oldTricks'],          30: ['openTarget', 'coverFire'] },
  healer:   { styles: ['HEALING', 'FIGHTING WITH LIGHT'], 5: ['saveYourBreath', 'brightNotes'], 10: ['emergencySong', 'tooBright'],   15: ['lanternShield', 'notDoneYet'], 20: ['longMorning', 'brightNoon'],
              25: ['sharedBlessing', 'cantLookAway'], 30: ['fullHearts', 'followTheLight'] },
};
const UP_LEVELS = [5, 10, 15, 20, 25, 30];
// text: the card. mod: what it is worth in a fight. on: the moves it changes, and says: the line on their card.
// need: a skill it does nothing without.
const UPGRADES = {
  // ---- Ash
  stackedFire: { name: 'Stacked Fire', text: 'Burn on enemies can stack to 5 instead of 3.', mod: { upStack: 5 } },
  hotBlocks: { name: 'Hot Blocks', text: 'Clean blocks give Ash a whole ember of Heat instead of half.', mod: { upBlockHeat: 1 } },
  hotWheel: { name: 'Hot Wheel', text: 'Cinder Wheel also Burns every enemy if no press is missed.', mod: { upWheel: 1 }, on: ['cinderWheel'], says: 'Burns every enemy if no press is missed.', need: 'cinderWheel' },
  followUp: { name: 'Quick Start', text: 'After Quick Slash, the next other skill Ash uses costs 1 less Focus.', mod: { upFollow: 1 }, on: ['quickSlash'], says: 'the next other skill costs 1 less Focus.', need: 'quickSlash' },
  warmInside: { name: 'Warm Inside', text: 'At full Heat, Ash heals 4% of his max HP at the start of each turn.', mod: { upWarm: 0.04 } },
  overHere: { name: 'Over Here!', text: 'When Ash Braces, enemies attack him until his next turn. Attacks that hit everyone, and a few special ones, ignore this.', mod: { upTaunt: 1 }, on: ['brace'], says: 'enemies attack Ash until his next turn.' },
  leaveItBurning: { name: 'Leave It Burning', text: "Ash's ultimate puts the most Burn on every enemy.", mod: { upLeave: 1 }, on: 'ult', says: 'puts the most Burn on every enemy.' },
  everythingHeHas: { name: 'Everything He Has', text: "Ash's ultimate uses up his Heat. It deals 12% more damage for each ember.", mod: { upAllHeat: 0.12 }, on: 'ult', says: 'uses up his Heat for 12% more damage per ember.' },
  setItOff: { name: 'Set It Off', text: "When Heartfire lands, it uses up all Burn on the enemy and deals double that Burn's damage at once.", mod: { upSet: 2 }, on: ['heartfire'], says: "uses up all Burn on the enemy and deals double that Burn's damage at once.", need: 'heartfire' },
  lastBlock: { name: 'Last Block', text: 'Ash counters when he blocks the last hit of an attack clean, even if he missed the hits before it.', mod: { upLast: 1 } },
  keepWarm: { name: 'Keep Warm', text: 'Ash starts each fight with 4 embers of Heat. While his Heat is full, the whole party deals 15% more damage.', mod: { upKeep: 0.15, upHeat: 8 } },
  onMyWay: { name: 'On My Way', text: 'Once per fight, when an ally drops below 30% HP, Ash takes the next turn.', mod: { upRush: 0.3 } },
  // ---- Sophie
  boltEcho: { name: 'Bolt Echo', text: 'When every Wisp Bolt is clean, Sophie also gets an Echo of the last element she used.', mod: { upBolt: 1 }, on: ['wispBolts'], says: 'all clean, it also leaves an Echo of the last element she used.' },
  poppingWard: { name: 'Popping Ward', text: 'When one of her wards breaks, the attacker takes half of what it blocked.', mod: { upPop: 0.5 }, on: ['stoneWard'], says: 'when it breaks, the attacker takes half of what it blocked.' },
  fifthEcho: { name: 'Fifth Echo', text: 'Sophie can hold 5 Echoes instead of 4.', mod: { upEchoMax: 1 } },
  kindWater: { name: 'Kind Water', text: 'Tidemend also cures 1 bad effect if no key is missed.', mod: { upKind: 1 }, on: ['mend'], says: 'also cures 1 bad effect if no key is missed.', need: 'mend' },
  echoStep: { name: 'Echo Step', text: 'When Sophie dodges an attack in time, she gets an Echo of the last element she used.', mod: { upEchoStep: 1 } },
  safeInside: { name: 'Safe Inside', text: "When Sophie's ward breaks, she recovers her last spent Echo. Once per turn.", mod: { upSafe: 1 } },
  leftovers: { name: 'Leftovers', text: 'After Spiral Weave, Sophie gets 2 of her Echoes back.', mod: { upLeft: 2 }, on: ['spiralWeave'], says: 'she gets 2 of her Echoes back after.' },
  wideWeave: { name: 'Wide Weave', text: 'Spiral Weave also hits every other enemy for half damage.', mod: { upWide: 0.5 }, on: ['spiralWeave'], says: 'also hits every other enemy for half damage.' },
  freeEcho: { name: 'Free Echo', text: "The first 2 Echoes Sophie uses in each fight aren't used up.", mod: { upFreeEcho: 2 } },
  soreSpot: { name: 'Sore Spot', text: "If no key is missed, Sophie's spells also fill 10% of the enemy's stagger bar, or 20% if it is weak to that element.", mod: { upSore: 0.1 } },
  passItOn: { name: 'Pass It On', text: 'When Sophie uses an Echo, the next ally to attack deals 25% more damage.', mod: { upPass: 0.25 } },
  windForAll: { name: 'Wind for All', text: 'Tailwind gives Haste to the whole party.', mod: { upWind: 2 }, on: ['tailwind'], says: 'the whole party gets Haste.', need: 'tailwind' },
  // ---- Simon
  sixthMark: { name: 'Sixth Mark', text: 'Enemies can hold 6 Marks instead of 5. His mask still comes off at 5.', mod: { upMarkMax: 1 } },
  fastHands: { name: 'Fast Hands', text: "After spending Marks, Simon's next Mark-building skill costs 1 less Focus. Does not stack.", mod: { upFree1: 1 }, on: 'builder', says: 'costs 1 less Focus after spending Marks.' },
  deepCut: { name: 'Deep Cut', text: "Rend's bleed lasts 2 turns longer.", mod: { upBleed: 2 }, on: ['rend'], says: 'the bleed lasts 2 turns longer.', need: 'rend' },
  quickExit: { name: 'Quick Exit', text: "After a move that uses up Marks, Simon's next turn comes sooner.", mod: { upExit: 0.35 }, on: 'finisher', says: 'his next turn comes sooner.' },
  wornDown: { name: 'Worn Down', text: 'Enemies deal 5% less damage for each Mark on them.', mod: { upWorn: 0.05 } },
  secondMask: { name: 'Second Mask', text: "Bracing while Unmasked puts Simon's mask back on. All remaining Marks stay in place.", mod: { upMask: 1 } },
  curtainForAll: { name: 'Curtain for All', text: 'Last Curtain also hits every other enemy that has a Mark, for half damage.', mod: { upCurtain: 0.5 }, on: ['lastCurtain'], says: 'also hits every other enemy with a Mark for half damage.' },
  backOnStage: { name: 'Back on Stage', text: 'After Last Curtain, Simon takes another turn right away.', mod: { upStage: 1 }, on: ['lastCurtain'], says: 'he takes another turn right away.' },
  spreadTheMarks: { name: 'Spread the Marks', text: "When Simon's attack puts Marks on an enemy, every other enemy gets 1 Mark too.", mod: { upSpread: 1 }, on: 'marks', says: 'every other enemy gets 1 Mark too.' },
  maskOff: { name: 'Mask Off', text: 'While Simon is Unmasked, moves that use up Marks cost no Focus.', mod: { upBare: 1 }, on: 'finisher', says: 'free while he is Unmasked.' },
  sharedTarget: { name: 'Shared Target', text: 'Allies deal 3% more damage to an enemy for each Mark on it.', mod: { upShared: 0.03 } },
  cutIn: { name: 'Cut In', text: 'When an ally breaks an enemy, Simon leaps in and stabs it for free. This adds 1 golden Mark.', mod: { upCut: 6 } },
  // ---- Tess
  steadyNow: { name: 'Steady Now', text: 'When Tess Braces, she gets 2 Steady.', mod: { upBraceAim: 2 }, on: ['brace'], says: '+2 Steady.' },
  goodEye: { name: 'Good Eye', text: "Study costs no Focus and delays the enemy's next turn.", mod: { upStudy: 0.5 }, on: ['study'], says: "free, and it delays the enemy's next turn.", need: 'study' },
  lineThemUp: { name: 'Line Them Up', text: 'Heartseeker also hits another enemy for half damage.', mod: { upLine: 0.5 }, on: ['heartseeker'], says: 'also hits another enemy for half damage.', need: 'heartseeker' },
  knowYourPrey: { name: 'Know Your Prey', text: 'Tess deals 20% more damage to Studied enemies.', mod: { upPrey: 0.2 }, on: ['study'], says: 'she deals 20% more damage to Studied enemies.', need: 'study' },
  shootBack: { name: 'Shoot Back', text: "When Tess dodges an attack in time, she shoots the attacker for half of Loose's damage.", mod: { upShoot: 0.5 } },
  stayLow: { name: 'Stay Low', text: "A clean dodge lets Tess Study the attacker for the rest of the fight.", mod: { upLow: 1 } },
  crater: { name: 'Crater', text: "Falling Star fills half of the enemy's stagger bar. A boss's fills by a quarter.", mod: { upCrater: 0.5 }, on: ['fallingStar'], says: 'fills half of its stagger bar, or a quarter on a boss.' },
  starShower: { name: 'Star Shower', text: 'Falling Star also hits every other enemy for half damage.', mod: { upShower: 0.5 }, on: ['fallingStar'], says: 'also hits every other enemy for half damage.' },
  holdIt: { name: 'Hold It', text: 'When Tess shoots at full Steady, she only loses half of it.', mod: { upHold: 0.5 } },
  oldTricks: { name: 'Old Tricks', text: "Tess's Lore skills cost 1 less Focus.", mod: { upLore: 1 }, on: 'lore', says: 'costs 1 less Focus.', need: 'lore' },
  openTarget: { name: 'Open Target', text: 'After Tess lands a critical hit, the next ally to attack that enemy lands critical hits too.', mod: { upOpen: 1 } },
  coverFire: { name: 'Cover Fire', text: 'After an ally attacks a Studied enemy, Tess follows up with an arrow, even from the bench. While she is on the field, Studied enemies deal half damage to allies below half HP.', mod: { upCover: 0.5, upVolley: 1.2 }, need: 'study' },
  // ---- Celestia
  saveYourBreath: { name: 'Save Your Breath', text: 'Songs that cost Resonance cost 1 less.', mod: { upBreath: 1 } },
  brightNotes: { name: 'Bright Notes', text: "Each Resonance also makes Celestia's attacks deal 10% more damage.", mod: { upNotes: 0.1 } },
  emergencySong: { name: 'Emergency Song', text: 'Mending Light costs no Resonance on an ally below 30% HP.', mod: { upEmergency: 0.3 }, on: ['mendLight'], says: 'free on an ally below 30% HP.', need: 'mendLight' },
  tooBright: { name: 'Too Bright', text: 'If every note is clean, Dazzle also Blinds every enemy for 1 turn.', mod: { upDazzle: 1 }, on: ['dazzle'], says: 'all clean, it also Blinds every enemy for 1 turn.', need: 'dazzle' },
  lanternShield: { name: 'Lantern Shield', text: 'When Celestia blocks clean, the ally with the least HP gets a ward worth 10% of their max HP.', mod: { upLantern: 0.1 } },
  notDoneYet: { name: 'Not Done Yet', text: "Once per fight, spend 2 Resonance to keep another Blessed ally at 1 HP through a lethal attack.", mod: { upNotYet: 2 } },
  longMorning: { name: 'Long Morning', text: 'Daybreak also gives everyone Regen and Protect for 2 turns.', mod: { upMorning: 2 }, on: ['daybreak'], says: 'also gives everyone Regen and Protect for 2 turns.' },
  brightNoon: { name: 'Bright Noon', text: 'Daybreak deals massive damage instead of heavy, but no longer brings back fallen allies.', mod: { upNoon: 2.3 }, on: ['daybreak'], says: 'massive damage, but nobody is brought back.' },
  sharedBlessing: { name: 'Shared Blessing', text: "Lantern's Blessing goes on 2 allies.", mod: { upShare: 1 }, on: ['blessing'], says: 'also goes on a second ally.', need: 'blessing' },
  cantLookAway: { name: "Can't Look Away", text: 'If no note is missed, Dazzle also makes every enemy Vulnerable for 1 turn. They take 30% more damage.', mod: { upLook: 1 }, on: ['dazzle'], says: 'also makes every enemy Vulnerable for 1 turn if no note is missed.', need: 'dazzle' },
  fullHearts: { name: 'Full Hearts', text: "Heal a Blessed ally already at full HP with no misses to extend Blessing by 1 attack. Once per Blessing.", mod: { upFull: 1 }, on: 'mend', says: 'at full HP, extend Blessing once if no notes miss.' },
  followTheLight: { name: 'Follow the Light', text: 'After Celestia hits an enemy, the next ally to hit it heals for 20% of the damage they deal.', mod: { upLight: 0.2 } },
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
  set(kind, lv, id) { const B = this.book(); (B[kind] = B[kind] || {})[lv] = id; Bank.save(); },
  has(kind, id) { const U = UPGRADES[id]; return !!U && U.kind === kind && this.pick(kind, U.lv) === id && Levels.level(kind) >= U.lv; },
  mine(kind) { return UPS[kind] ? UP_LEVELS.filter(n => n <= Levels.level(kind)).map(n => this.pick(kind, n)).filter(Boolean) : []; },
  mods(kind) { const m = {}; for (const id of this.mine(kind)) Object.assign(m, UPGRADES[id].mod); return m; },
  // the skill it needs, if they aren't carrying it
  lacks(id) { const U = UPGRADES[id], K = KITS[U.kind]; if (U.need === 'lore') return (K.lore || []).length || ((Bank.lore || {})[U.kind] || []).length ? null : 'lore'; return U.need && !(K.skills || []).includes(U.need) ? U.need : null; },
};
// the upgrade behind a mod, for the pop over their head
const upOfMod = (key, kind) => Object.keys(UPGRADES).find(id => key in UPGRADES[id].mod && (!kind || UPGRADES[id].kind === kind)) || null;
const upTouches = (U, id, m) => (U.on === 'builder' ? m.markBuild && m.cost > 0 : U.on === 'mend' ? (m.blows || []).some(b => b.heal || b.healParty) : U.on === 'ult' ? !!m.ult : U.on === 'finisher' ? upFinisher(m) : U.on === 'marks' ? !m.all && (m.blows || []).some(b => b.mark) : U.on === 'lore' ? upIsLore(U, m) : Array.isArray(U.on) && U.on.includes(id));
const upSaid = U => (U.name.endsWith('!') ? U.name + ' ' + U.says[0].toUpperCase() + U.says.slice(1) : U.name + ': ' + U.says);
// the lines a move's card gets from what they picked: 'Hot Wheel: Burns every enemy...' (kind: whose card it is)
function upLines(kind, m) {
  const L = typeof App !== 'undefined' && App.screen === 'fight' && App.F && App.F.turn && App.F.turn.kind === kind ? App.F.turn.mods : Ups.mods(kind), id = Object.keys(MOVES).find(k => MOVES[k] === m) || '';
  return Object.keys(UPGRADES).filter(u => { const U = UPGRADES[u]; return U.kind === kind && U.says && L && Object.keys(U.mod).every(k => L[k]) && upTouches(U, id, m); }).map(u => ({ s: upSaid(UPGRADES[u]), on: true, up: u }));
}
// ---- for the menu's forecast of damage, and for auto-battle
function upPredict(F, u, t, m) {
  const M = modsOf(F, u); if (!M || m.ally) return 1;
  return upTeam(F, u) * upOn(F, u, t) * (F.upPassed && F.upPassed.by !== u ? 1 + F.upPassed.k : 1) * (M.upNotes && u.chime > 0 ? 1 + M.upNotes * u.chime : 1)
    * (M.upAllHeat && m.ult && u.heatMax ? 1 + M.upAllHeat * u.heat / 2 : 1) * (M.upNoon && m === MOVES.daybreak ? M.upNoon : 1);
}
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
  if (M.upPass && m.uses && (m.uses === 'all' ? u.echoes.length : u.echoes.includes(m.uses))) v += upNextBasic(F, u, t) * M.upPass * 1.3;
  if (M.upLook && id === 'dazzle') v += (rest.length + 1) * 30 + upNextBasic(F, u, t) * 0.6;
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
  if (M.upPass && m.uses && m.uses !== 'all' && u.echoes.includes(m.uses)) { const f = F.living('enemy')[0]; if (f) v += upNextBasic(F, u, f) * M.upPass; }
  return v;
}
// ---- what is waiting on a fighter, for the small icons over them (unitStatuses, js/main.js)
function upStatuses(F, u, add) {
  if (u.upOpen && !u.down) add('upOpen');
  if (u.upLit && !u.down) add('upLit');
  if (F.upPassed && u.side === 'hero' && F.upPassed.by !== u && !u.down) add('upPassed');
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
  if (lack) for (const s of uiWrapLines(lack === 'lore' ? 'Needs a Lore skill. Study monsters to learn one.' : artsKnown(U.kind, lack) ? 'Needs ' + MOVES[lack].name + ', which is not equipped.' : 'Needs ' + MOVES[lack].name + ', which is not learned yet.', w - 26)) { yy += 1; uiText(s, X, yy, { color: HY.gold }); yy += 11; }
  if (o.mine) { const s = 'PICKED', sw = uiTextW(s, { track: 1 }) + 14; slab(g, x + w - sw - 4, Y + h - 19, sw, 13, 4, HOT[on ? 2 : 4]); uiText(s, x + w - sw + 4, Y + h - 9, { color: '#ffffff', track: 1 }); }
}

// their upgrades on the fighter's page during a run: the pictures, and what the one pointed at does
function upMini(g, kind, x, y) {
  const L = Ups.mine(kind); if (!L.length) return;
  uiText('UPGRADES', x, y, { color: HOT[2], track: 2 });
  let tip = null;
  L.forEach((id, i) => { const bx = x + i * 25, over = mouseIn(bx, y + 5, 23, 23); boonIconDraw('up.' + id, bx, y + 5, { on: over }); if (over) tip = [id, bx]; });
  if (!tip) return;
  const U = UPGRADES[tip[0]], W0 = 196, T = uiWrapLines(U.text, W0 - 18), X = clamp(tip[1] - 60, 4, UW - W0 - 8);
  r2Panel(g, X, y + 32, W0, 22 + T.length * 10, { lean: 6, col: '#120d0e' });
  uiText(U.name, X + 10, y + 44, { color: '#ffd27a' }); T.forEach((s, i) => uiText(s, X + 10, y + 56 + i * 10, { color: HY.body }));
}
