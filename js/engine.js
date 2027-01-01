'use strict';
// The timing engine: fight logic with no drawing in it.
//
// - Logic runs in fixed steps of 1/60 s. The same seed and the same presses always give the same fight.
// - A press is judged by time, not by frame: each press carries the fight-clock time it was made at
//   (worked out from the key event's own timestamp), and that is compared with the landing time of the
//   blow, which comes from the move's data. A slow frame cannot turn a clean press into a miss.
// - Moves are data (moves.js): for each blow its landing time, the kind of input, and pose keys timed
//   backward and forward from the landing. Heroes and enemies use the same format.
//
// Nothing here touches the page, the canvas, sound or the save, so tools can run fights flat out.

const STEP = 1 / 60;

// How close to the landing a press must be, in seconds. clean: either side of the landing. good: this
// early at most. late: this late at most (a blow waits this long for a press before it counts as missed).
const WINDOWS = {
  strict: { clean: 0.05, good: 0.12, late: 0.07 },
  normal: { clean: 0.07, good: 0.16, late: 0.10 },
  generous: { clean: 0.10, good: 0.22, late: 0.13 },
  // (v0.33.0) Assist, for players who need more help (the user: "timing help can be adjusted for players who need it but
  // they lose perfects? or whats a good balance there?"). The 'in time' band is far wider, so blocks and hits land, but the
  // clean (perfect) band stays Generous's size: perfects aren't taken away, they just aren't made easier. A good press
  // already earns less (no Focus, no Heat, half a block), so Assist keeps fights winnable without handing out the rewards.
  // good stays under OPEN_MIN so an early press still can't belong to the next blow.
  assist: { clean: 0.10, good: 0.28, late: 0.22 },
};
const OPEN_MIN = 0.30;       // a press earlier than this before a landing isn't meant for that blow
const HOLD_MIN = 0.3;        // a hold must begin at least this long before its peak to count as charging
// (plan 17, the archer's charge to perfect) a hold blow with notch (where its perfect point sits on her tension bar, 0-1)
// is judged in windows this much tighter, and held past the late window it is overdrawn: a miss there and then
const TAUT_K = 0.8;
const tautK = b => (b.def.notch != null ? TAUT_K : 1);
// (v0.16.0) Focus is each hero's own: their own moves spend it, their own play earns it (the user: "i
// dont want the characters to share focus but each have their own individual playstyle"; docs/plan/done/06)
const FOCUS_MAX = 8, FOCUS_START = 2;
// Heat rewards strong play. Only Firebreak, Split Second and gear that pays with Heat spend any.
// A Clean attack input or perfect block adds 1 Heat, up to 10 (5 embers).
// Each point adds 2% damage. Taking damage costs 4 Heat before modifiers.
const HEAT_STEP = 0.02, HEAT_HIT = 4;
const TWO_EMBERS = 4;          // Firebreak's ward or Split Second's empowered slash.
function emberWardTarget(F) {
  return F.living('hero').filter(h => !h.ward).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0];
}
// The weapon can have paid the Focus price before a skill starts. Preview
// the same Heat balance without consuming that once-per-fight payment.
function skillStartHeat(F, u, m) {
  const rate = modsOf(F, u).heatPay;
  if (rate && m.cost && !m.ult && !F.costOf(m, u)) return u.heat - rate * F.costOf(m, u, false, false, true);
  return u.heat || 0;
}
// (v0.26.0) The later party members' gauges. Steady (the archer): each point +STEADY_STEP on her shots. Resonance (the
// healer): each point +CHIME_STEP on her mends, and GLOW_HEAL x MAG to the lowest of the party as her turn comes.
// A blessing: BLESS_MUL on the blessed one's attacks.
const STEADY_STEP = 0.08, CHIME_STEP = 0.06, GLOW_HEAL = 0.07, BLESS_MUL = 1.3;
// (v0.17.0) Echoes, the mage's own (plan 06 step 3, after Lune's stains in Expedition 33): a spell cast with
// every key in time leaves an Echo of its element (a move's echo), up to the kit's echoes (4; a fifth
// pushes out the oldest). A spell with uses takes one Echo of that element as it starts, if she has one,
// for its twist (a.echo); Spiral Weave (uses: 'all') takes them all (a.echoes), each doubling its strand.
const ECHO_FREEZE = 0.8, ECHO_ARC = 0.5, ECHO_WARD = 0.5, ECHO_ICE = 0.8;
const BRACE_FOCUS = 2, BRACE_TAKE = 0.5;   // Brace: Focus gained, and the share of damage taken until the next turn
const TURN_GAP = 0.4;        // the pause between one turn and the next
const DMG_MULT = { clean: 1.5, good: 1, miss: 0.5, wrong: 0.5 };
// Stats and damage (v0.8.0, docs/plan/done/04). Every fighter has HP and seven stats: STR, MAG, DEF, RES, SPD,
// CRIT (percent) and CDMG (percent of extra critical damage). Every blow has its own scaling on STR and
// MAG (a hybrid has both), and each half is cut by its own defence:
//   blow = (STR x str x K/(K + DEF)  +  MAG x mag x K/(K + RES)) x DMG_K
//          x timing x crit x element x broken x spread
// Defence never makes a fighter immune: DEF equal to K halves that half, three times K takes it to a quarter.
//
// v0.8.3 (docs/plan/done/05-damage-formulas.md, after the user asked to "research damage formulas ... to apply
// accurate scale", and then: "id like a random spread and build it"):
//  - K is the fight's own (F.K), DEF_K in the first area. When later areas multiply every stat, K is
//    multiplied with them (makeFight's o.defK), so a point of defence keeps its worth against that area's
//    blows and fights stay as long. With a fixed K, fights would take twice the chains by the fourth area.
//  - Spread: every blow is multiplied by a number from 1 - SPREAD to 1 + SPREAD, from the fight's own
//    dice for it (F.spreadRng), so the same seed and presses still give the same fight. It is small
//    beside the timing (a clean press is x1.5), so a clean press always beats a good one.
//  - Plate (the stat plate): a flat amount taken off the physical half of every blow, after everything
//    else. Magic goes through it. A broken fighter has none until it gets up. Light, quick blows lose
//    the most to it, and heavy ones, clean presses and crits the least.
const DMG_K = 3, DEF_K = 100, SPREAD = 0.06;
const STATS0 = { str: 10, mag: 0, def: 0, res: 0, plate: 0, spd: 10, crit: 0, cdmg: 0, eva: 0 };
// (v0.30.0) Evasion (the stat eva, in %): only enemies have it, and most have none. The user: "the marks can be
// thought of piercing his enemy's weakness and exploiting weak points, but also making them become less evasive
// because ... their pressure points are being hit". It is the chance a party member's physical blow misses it
// (spells that are mostly magic, heals and the duelist's own cuts always land: he is the one who finds the opening). A clean press halves
// it. Each Mark on it takes EVA_PIN of it away (a golden one counts as GOLD_MARK), so a full set leaves none, and
// while it is Exposed (his Expose spends the Marks: EXPOSED_TURNS of its turns) it has none at all. Misses use
// evened-out luck like crits (u.evaLuck), so no long streaks of them either way.
// (v0.30.1) The user: "a perfect press string will never miss unless its scripted/a high evasion enemy". Every press of
// the action clean so far: it can't miss an enemy whose own EVA is under EVA_HIGH. Enemies at EVA_HIGH or more are the
// evasive kind the duelist is for; they can slip even a perfect string. A fight's script can make a blow miss outright
// (F.script.evade(F, a, b) true).
const EVA_PIN = 0.2, EVA_CLEAN = 0.5, EXPOSED_TURNS = 2, EVA_HIGH = 30;
const ELEMENT = { weak: 1.5, resist: 0.5 };
// Critical hits. Only heroes crit. The chance is CRIT, plus CRIT_CLEAN on a clean press; a missed press
// never crits. A crit multiplies the blow by CRIT_BASE plus CDMG. A counter always crits.
const CRIT_BASE = 1.25, CRIT_CLEAN = 10, CRIT_CAP = 75;
// Tempo: Haste and Slow change how long a fighter waits after each of its next few actions.
const TEMPO = { haste: 0.6, slow: 1.5 };          // (v0.87.5: was 0.7, 1.4; FFX halves and doubles, but ours last 1-2 turns)
// The counter (v0.6.0): every blow of an enemy's attack blocked perfectly earns a riposte. Its STR scaling
// is the hero's counter value plus COUNTER_PER_BLOW for each blow after the first; it fills the stagger
// gauge by COUNTER_STAG, plus COUNTER_STAG_BLOW for each blow after the first.
const COUNTER_PER_BLOW = 0.65, COUNTER_STAG = 12, COUNTER_STAG_BLOW = 4;
// Stagger (v0.6.3, plan section 3). An enemy with a gauge (its kit's stagger) fills it from the hero's
// clean presses (the blow's weight, wt), good presses (less), each perfect block of its blows, and counters. Full,
// it breaks: it reels, loses its next turn, and takes BREAK_MULT damage until it gets up at the start of
// the turn after.
const STAG_GOOD = 0.4, STAG_BLOCK = 2, BREAK_MULT = 1.5;
// (v0.87.4, the user: "Lower daze received and increase the amount each daze") enemies were dazed (broken) on a third
// to a half of their turns. Every hit and block now fills the gauge STAG_TAKE as much, and each daze makes the gauge
// STAG_GROW of its first size bigger for the rest of the fight (fightNextTurn, as it gets up).
const STAG_TAKE = 0.55, STAG_GROW = 1.25;          // (tuned with test fights at 60% timing: normal foes dazed ~1 turn in 5, elites ~1 in 6, a boss ~1.5 times a fight)
const GRADES = ['clean', 'good', 'miss', 'wrong'];
// The keys of a keyed move (an ultimate): each press wants one of these, shown on screen in order.
const QWER = ['q', 'w', 'e', 'r'];
// (v0.27.2) the duelist's sweep: a clean Q inside the middle PERFECT_K of the clean window lays a golden Mark,
// which counts as GOLD_MARK Marks when a finisher spends it. When an enemy carries all the Marks it can, he takes
// his mask off at the end of that move, for this many of his turns (counted as they come, so BARE_TURNS - 1
// turns fought unmasked).
const PERFECT_K = 0.4, GOLD_MARK = 2, BARE_TURNS = 4;
// (v0.28.0) The user: "once an enemy reaches max marks ... the mask comes out and he gains a crit damage". While
// unmasked his CDMG is BARE_CDMG higher; the mask goes back on once no enemy carries his Marks (or after
// BARE_TURNS of his turns at most). How he spends Marks is the difference: a finisher's key string (Coup: STR_*
// below), Bleed (Rend: BLEED_TURNS ticks as the enemy's turns come, each BLEED_K of his STR per Mark, through
// any defence), or crits (Expose: EXPOSE_CRIT more CRIT per Mark and EXPOSE_CDMG more CDMG per golden Mark, for
// his next EXPOSE_N attacks).
const BARE_CDMG = 40, BLEED_TURNS = 3, BLEED_K = 0.32, EXPOSE_CRIT = 20, EXPOSE_CDMG = 15, EXPOSE_N = 2;
// The key string (the user: "the Auron idea of you have a string of buttons and you gotta press them all in the
// right order and then the animation plays. If you can't press them all in the right order within the time
// limit, it deals reduced damage."): STR_MIN keys and one more for every two Marks it spends, at most STR_MAX;
// STR_T0 seconds plus STR_PER for each key. Short of the end when time runs out, what lands is STR_FLOOR of a
// clean finish, and STR_PART more for the share of keys pressed.
// (v0.28.1) the user: "gotta press the buttons within 5s or something? you can balance the timing": STR_T0 plus STR_PER a
// key, at most STR_TMAX.
const STR_MIN = 3, STR_MAX = 8, STR_T0 = 2.0, STR_PER = 0.36, STR_TMAX = 5, STR_FLOOR = 0.5, STR_PART = 0.3;
// What the Marks on an enemy are worth when spent: a golden one counts as GOLD_MARK (more with Golden Hour)
// A short finisher takes ordinary Marks first. Its string, prediction and
// damage all use only the Marks it can spend.
function spendableMarks(m, u) {
  if (!m.markLimit) return u;
  const marks = Math.min(m.markLimit, u.marks || 0);
  return { marks, gold: Math.max(0, (u.gold || 0) - (u.marks || 0) + marks) };
}
const markWorth = (F, u) => { const d = F.units.concat(F.bench || []).find(q => q.side === 'hero' && q.markMax); return (u.marks || 0) + (u.gold || 0) * (GOLD_MARK + modsOf(F, d).goldMark - 1); };          // (the duelist's own: Golden Hour)
// (v0.30.0) A fighter's evasion now, in %: its eva, less EVA_PIN for each Mark's worth on it; none while Exposed
const fightEva = (F, u) => u.side !== 'enemy' || u.exposed > 0 || u.broken ? 0 : Math.max(0, ((u.st.eva || 0) + fightStanceEva(u)) * (1 - EVA_PIN * markWorth(F, u)));
// (plan 16, Mire Stalker) a kit's stanceEva: { pose: n } adds n Evasion while it holds that pose between turns
const fightStanceEva = u => { const K = KITS[u.kind]; return K && K.stanceEva && u.stance ? K.stanceEva[u.stance] || 0 : 0; };
// What a crit multiplies a blow by: CRIT_BASE and the fighter's CDMG, unmasked and Exposed
const critMul = u => CRIT_BASE + (u.st.cdmg + (u.bare ? BARE_CDMG : 0) + (u.xp && !u.xp.fresh ? u.xp.cdmg : 0)) / 100;
// a fighter's basic attack now (the duelist unmasked has his own)
const kitBasic = u => (u.bare && !(u.mods && u.mods.upFaces) && KITS[u.kind].bareBasic) || KITS[u.kind].basic;          // (upFaces: with Both Faces his masked one, Marks and all)
// Spells (v0.13.0, docs/plan/done/04 section 4): every spell has one fixed sequence of keys over Q W E R and,
// for the stronger ones, A S D F, a beat apart. Each key is a blow of the move (input: the key); the
// keys before the last are beats (beat: true), where nothing lands yet; the last key casts the spell,
// and its power is the average timing of every key (a wrong key weakens it and never cancels it).
const SPELL_KEYS = ['q', 'w', 'e', 'r', 'a', 's', 'd', 'f'];
// the key a press must be to answer blow b
// (an enemy's blow, input 'guard', is answered with 'act' (a block) or 'dodge': either is right)
const fightWants = b => SPELL_KEYS.includes(b.input) ? b.input : b.input === 'dodge' ? 'dodge' : 'act';
// (v0.14.2) A caster presses while the spell charges, never as it hits (the user: "press the buttons for
// the charge up itself ... it feels weird to press the qtes for individual hits unless its like a
// battlemage"). So her presses are beats, and what hits is a blow with input 'auto': it takes no press
// and lands on its own once the charge is done, as well as the presses that charged it went. from: the
// one press it comes from (a bolt from its mote); without it, all the presses of the move.
const fightPresses = a => a.blows.filter(q => q.input !== 'auto');
const fightNoMiss = a => fightPresses(a).every(q => q.grade === 'clean' || q.grade === 'good');          // (plan 91) no key of it missed
const fightChargeMul = (a, b) => a.pc ? DMG_MULT[pcGrade(a.pc)] : a.str ? DMG_MULT.clean * a.strMul : b && b.def.from != null ? DMG_MULT[a.blows[b.def.from].grade || 'miss']
  : !fightPresses(a).length ? DMG_MULT.clean : fightPresses(a).reduce((n, q) => n + DMG_MULT[q.grade || 'miss'], 0) / fightPresses(a).length;
// (plan 16, Thing on the Roof) did the hero block the move's grab in time?
const fightEscaped = a => a.blows.some(q => q.def.grab && (q.grade === 'clean' || q.grade === 'good'));
// Is this the last of his own blows, with every press so far clean, so that his extra hit comes after it (HERO_FIN, js/herofin.js)?
function finComes(a, b) { return !b.fin && a.blows.slice(b.i + 1).every(q => q.input === 'auto') && !a.fin && !a.cut && !a.actor.down && finHas(a) && finClean(a); }
const finHas = a => typeof HERO_FIN !== 'undefined' && !!HERO_FIN[a.id] && a.actor.kind === (HERO_FIN[a.id].who || 'hero');          // (2026-12-28: who: Sophie's spells have them too, js/plus/sophie-moves.js)
const finClean = a => a.pc ? pcGrade(a.pc) === 'clean' : a.str ? a.str.i >= a.str.keys.length && !a.str.wrong : fightPresses(a).length > 0 && fightPresses(a).every(q => q.grade === 'clean');          // (a key string done to the end counts too)
function fightAutoGrade(a, b) {
  if (a.pc) return pcGrade(a.pc);          // (v0.74.0) a pair move: every blow lands as well as its charge string went
  if (a.str) return a.str.i >= a.str.keys.length ? 'clean' : 'good';          // (a key string: it always lands)
  const src = b.def.from != null ? [a.blows[b.def.from]] : fightPresses(a);
  return src.every(q => q.grade === 'clean') ? 'clean' : src.some(q => q.grade === 'clean' || q.grade === 'good') ? 'good' : 'miss';
}
// A spell's power from the timing of all its keys (1.5 when every key is clean, like any clean press).
const fightCastMul = a => fightChargeMul(a);          // (v0.61.0: casting from memory removed)
// (v0.15.3) A fighter's ultimate with charge keys (beats with ult: 'charge', Last Ember's two): its cuts land
// at full power when every charge key was clean, a good key counts six tenths, a missed or wrong one nothing,
// and with nothing at all they land at 0.85. (So a clean charge is today's full power; it never adds.)
const CHARGE_FLOOR = 0.85;
function fightUltCharge(a) {
  const ch = a.blows.filter(q => q.def.beat && q.def.ult === 'charge');
  if (!ch.length) return 1;
  const score = ch.reduce((n, q) => n + (q.grade === 'clean' ? 1 : q.grade === 'good' ? 0.6 : 0), 0) / ch.length;
  return CHARGE_FLOOR + (1 - CHARGE_FLOOR) * score;
}

// def: { heroes: [{ kind, x, y }], enemies: [{ kind, x, y }] }, kinds from KITS (moves.js)
// o: seed, windows ('strict' | 'normal' | 'generous' | 'assist'), hold (seconds a blow stays open longer, to
// make room for a positive timing offset), mods (a run's boons, see FIGHT_MODS)
// A hero in def may carry hp and hpMax (a run carries them from fight to fight).
// The changes a run's boons make to a fight (v0.7.0, run.js), with their defaults:
const FIGHT_MODS = {
  grounded: 0, heatPay: 0, prism: 0, arrivalMarks: 0, arrivalAim: 0, benchMend: 0,
  skillMul: 1,        // multiplies each blow of a skill (and the ultimate)
  counterMul: 1,      // multiplies the counter
  goodBlock: 0.5,     // the share of a blow that gets through a good block
  startFocus: 0,      // Focus at the start, on top of FOCUS_START
  dodgeFocus: 0,      // Focus for a dodge in time
  stagMul: 1,         // how fast stagger fills
  breakMult: BREAK_MULT, // damage taken while broken
  ultDiscount: 0,     // Focus off the ultimate's cost (only where the ultimate is still paid in Focus: the test pages)
  odRate: 0,          // (v0.62.0) how much faster the ultimate's gauge fills (0.25: a quarter faster)
  // v0.9.0: the special effects of crafted gear (gear.js). Every default changes nothing.
  counterStag: 1,     // multiplies the stagger a counter does
  hasteMore: 0,       // actions added to any Haste the hero earns
  critFocus: 0,       // Focus for a critical hit, once an action
  critBroken: 0,      // 1: a clean press on a broken enemy is always a critical hit
  openCrit: 0,        // 1: a fighter's first clean blow on each enemy is a critical hit
  dodgeHaste: 0,      // actions of Haste for a dodge in time
  blockHeal: 0,       // the share of his health a perfect block restores
  reflect: 0,         // the share of the blows blocked that a counter gives back, on top
  swiftDelay: 0,      // what a Swift move costs in turn order (0: its own delay)
  cleanFocus: 0,      // Gambler's Die: first clean hit per skill
  tideMul: 0, repeatMul: 0, improvFocus: 0, passTorch: 0,
  missFocus: 0,       // Focus lost on a missed press
  braceHeal: 0,       // the share of his health Brace restores
  // v0.26.0: boons for the later party members (run.js). Every default changes nothing.
  reapMore: 0,        // added to what each Mark gives the duelist's finishers
  markMore: 0,        // Marks added by each of his clean cuts
  steadyStart: 0,     // the archer's Steady at the start of a fight
  steadyMore: 0,      // added to what each point of Steady gives her shots
  chimeStart: 0,      // the healer's Resonance at the start of a fight
  glowMore: 0,        // the share added to her lantern's mend each turn
  // v0.27.0: boons drawn from how the user plays (run.js). Every default changes nothing.
  streakMul: 0,       // damage added to the party's blows for each clean press in a row (a miss, or a blow taken, ends it)
  streakCap: 10,      // the longest the streak counts
  lastStand: 0,       // 1: once a fight, each hero lives through a felling blow with 1 health
  braceWard: 0,       // Brace also wards that share of the hero's health, until their next turn
  primed: 0,          // after a counter, the one who countered deals this much more with their next action
  crestPrime: 0,      // Crestfeather Bow: the wearer's own counter bonus, separate from the boons
  glassMul: 1,        // the party's blows deal this much more ...
  glassTight: 1,      // ... and every timing window is this much the size
  breakFocus: 0,      // Focus to the one whose blow breaks an enemy
  breakMarks: 0,      // 1: an enemy breaking doubles the Marks on it
  firstMul: 0,        // added to each hero's first attack of a fight
  killFocus: 0,       // Focus for felling an enemy
  killHeal: 0,        // the share of their health felling an enemy restores
  lowMul: 0,          // added to a hero's blows while below a third of their health
  coverFocus: 0,      // Focus to everyone else when one hero counters
  songMore: 0,        // Resonance added for a song answered with every note clean
  heatStart: 0,       // the hero's Heat at the start of a fight
  // v0.27.1: more of them
  critHeal: 0,        // the share of their health a crit restores, once an action
  blockStag: 1,       // multiplies the stagger a perfect block does
  fallFocus: 0,       // Focus to the others when a hero falls ...
  fallMul: 0,         // ... and added to their blows for the rest of the fight, for each who fell
  thorn: 0,           // the share of a blow blocked in time that goes back into the one who struck
  lowFoeMul: 0,       // added to blows on an enemy below a quarter of its health
  wardMul: 1,         // multiplies every ward
  steadyKeep: 0,      // 1: a missed release halves the archer's Steady instead of losing it
  echoStart: '',      // the Echo the mage holds as a fight starts
  heatKeep: 0,        // Heat a blow that gets through no longer knocks off
  bareLess: 0,        // turns off the duelist's time unmasked
  perfectMore: 0,     // added to the share of the clean window that lays a golden Mark
  goldMark: 0,        // added to what a golden Mark counts as when spent
  songFocus: 0,       // Focus to every hero for a song of hers answered all clean
  nonCritMul: 1,      // what a blow that does not crit deals
  braceNext: 0,       // added to the next action after a Brace
  // (plan 21) Sable's boons
  // (2026-12-13) the steppe's gear (js/gear-ash.js)
  boltMore: 0,        // Glass Fork: Static thrown back hits this much harder
  burnLess: 0,        // Ash Coat: Burn on its wearer hurts this much less
  foeLate: 0,         // each enemy's first turn comes this share of a turn later
  startWard: 0,       // each hero starts the fight with a ward worth this share of their health (it lasts until it breaks)
  // (plan 30) the Quickscale's boots
  sidestep: 0,        // the chance an enemy blow that wasn't blocked or dodged in time misses all the same
  // (plan 35) the signature boons (each counts its level, 1 to 3) and the pair boons (1): see SIG below
  sigGround: 0, sigReturn: 0, sigFlare: 0, sigOverflow: 0, sigBrittle: 0, sigRain: 0, sigStep: 0, sigEncore: 0, sigEcho: 0,
  sigRicochet: 0, sigPin: 0, sigFireArrow: 0, sigRing: 0, sigCup: 0, sigToll: 0, pairSteam: 0, pairHunt: 0, pairLantern: 0,
  // (plan 35) the relics that change how something plays
  oathBlock: 0,       // Oathbell: this many of the first blocks of a fight are clean, with any press at all
  cinderBurst: 0,     // Cinder Reliquary: the first drop below half health sets every enemy burning, this many stacks
  entryWard: 0, entryVuln: 0, entryFocus: 0, entryCharge: 0, // clean swap attacks
  entryHaste: 0, entryRefund: 0, partingWard: 0, // Tempo Dial and Parting Mantle
  relayFocus: 0,      // Focus passed to the incoming fighter on the wearer's first swap
  slipEdge: 0,        // next action after a clean dodge
  bankedGuard: 0,     // extra Focus on every third clean block
  mirrorSpell: 0,     // Mirrorpane Mail: this many of the first magic hits aimed at its wearer are thrown back
  nobTwice: 0,        // (plan 51: js/weapons-nobody-fx.js has this one and his four others)
  hourglass: 0,       // Hunter's Hourglass: this many times a fight, a knockout brings the next turn at once
  lensBreak: 0,       // Stormglass Lens: her spell breaking an enemy fills every other one's break bar by this share
  chainThird: 0,      // Wyrmchain Foil: every third clean cut of his also hits another enemy, for this share
  thornShot: 0,       // Thornstring: a hit that gets through to her is answered with a shot, this share of her Loose
  mothBlind: 0,       // Moth-Glass Lantern: her clean block Blinds the attacker for this many turns
  // (plan 37, 2026-12-10) boons you can feel. Counters (every Nth ...), run-changers, boss boons and keepsakes. Every
  // default changes nothing.
  breakEvery: 0,      // Breaker: every this many clean hits by this fighter knock a quarter off the enemy's stagger bar
  freeSkill: 0,       // Ember Heart: this fighter's first skill in a fight costs no Focus
  lowRing: 0,         // Last Light: the first drop below a third of HP fills the ultimate ring by this share
  shieldEvery: 0,     // Stone Guard: every this many clean blocks give a shield worth 15% of max HP
  steadyPierce: 0,    // True Flight: a shot at full Steady goes through Evasion and its crit deals this much more
  brokeMore: 0,       // Heavy Fall: a broken enemy stays down this many more turns
  primeTurn: 0,       // Riposte Primer: after a counter, that fighter's next turn comes this share of a turn sooner
  tenth: 0,           // Tenth Blade: every this many hits the party lands, one deals double damage
  thirdSpell: 0,      // Third Spell: the mage's every this many spells strikes twice
  drum: 0,            // Drumbeat: every this many clean blocks give everyone 1 Focus
  quiver: 0,          // Full Quiver: the archer's every this many shots hit every enemy
  longSong: 0,        // Long Song: the healer's every this many songs bring back a fallen fighter (once a fight)
  oneFlame: 0,        // One Flame: the party shares one Focus pool
  mirrorStep: 0,      // Mirror Step: dodges in time count as clean blocks toward a counter
  passFocus: 0,       // Hand to Hand: a turn ended with Focus left gives the next fighter 1
  fireSpread: 0,      // Ember Tongue: a fire hit sets Burn on every other enemy
  slate: 0,           // Clean Slate: each turn, a fighter's first missed press counts as good
  odStart: 0,         // Burning Pact: ultimate rings start at least this full (0.6: 60%)
  turnFocus: 0,       // Heavy Crown: Focus at the start of each fighter's turn
  ironWill: 0,        // Iron Will: a missed block counts as good; clean blocks start no counters
  cleanHeal: 0,       // Glass Heart: a clean press heals that fighter this share of max HP
  stoneStop: 0,       // Road Stone: once a fight, a hit taking over a quarter of a fighter's HP is stopped
  whelpSpark: 0,      // Ember Whelp: the chance it spits a spark at an enemy that attacks
  canary: 0,          // Canary: the first enemy attack of a fight has double the time to block
  tautMore: 0,        // Hawk Feather: the archer's draw windows this much wider
  // (plan 44, the Ink Master's own: js/painter.js)
  wetInk: 0,          // Wet Ink: each fighter's first hit on each enemy leaves ink on it; the next ally's hit deals this much more
  cleanPage: 0,       // Clean Page: the first bad effect on each fighter in a fight doesn't stick
  steadyHand: 0,      // Steady Hand: this many clean presses in a row make the next skill cost no Focus
  sketch: 0,          // Small Sketch: the first Brace in a fight gives everyone this much Focus
  mixEl: 0,           // The Long Brush: a spell of another element than her last costs this much less
  // (plan 44, Six-Shot's own: js/gunman.js)
  // (2026-12-15, the general boons: js/boons-any.js)
  firstSoon: 0,       // Head Start: this fighter's first turn comes this share of a turn sooner
  tightSpot: 0,       // Tight Spot: the first drop below half HP gives Protect and Shell for this many turns
  phoenix: 0,         // Phoenix Feather: once a fight, a fighter who falls gets back up with this share of HP (this one standing)
  jumpSpark: 0,       // Jumping Spark: every this many hits, a spark jumps to another enemy
  oilKill: 0,         // Oil Flask: knocking out an enemy sets Burn on the others
  startVuln: 0,       // Bag of Marbles: a random enemy starts each fight Vulnerable for this many turns
  poisonClean: 0,     // Rusty Nail: a clean hit poisons, for this many turns (not while already poisoned)
  wakeFocus: 0,       // Wake-Up Call: the first time they take damage in a fight, this much Focus
  fuseTurn: 0,        // Slow Fuse: on this turn of theirs in a fight, their attack deals double
  mercyCrit: 0,       // Mercy Knife: a crit on a non-boss enemy below this share of HP finishes it
  calmMul: 0,         // Untouched: this much more damage for each of their turns in a row without taking damage (up to 5)
  ultHeal: 0,         // Afterglow: their ultimate heals the party this share of max HP
  grandFinish: 0,     // Grand Finish: an attack with every press clean ends with a free hit for this share of its damage
  oneMore: 0,         // One More!: breaking an enemy gives them another turn at once
  tagHeal: 0,         // Tag Out: swapping out heals this share of max HP
  glare: 0,           // Glare: swapping in puts Weak on the nearest enemy for this many turns
  finalAct: 0,        // Final Act: knocked out, they hit back once (this times a counter)
  copyCounter: 0,     // Copycat Counter: after their counter, a hit for this share of their last attack
  sticky: 0,          // Sticky Charge: a clean hit sticks a charge worth this share of it, set off when the enemy's turn starts
  fxLonger: 0,        // Long Curse: harmful statuses they put on enemies last this many turns longer
  aftershock: 0,      // Aftershock: the first clean hit on an enemy; at its 2nd turn after, this share of what it took since
  overGold: 0,        // Spare Change: damage past an enemy's last HP turns into gold
  takeMul: 1,         // (Dark Bargain) the party takes this much damage
  copyStep: 0,        // Copy Step: a clean dodge leaves a copy that takes the next blow (once per enemy attack)
  payback: 0,         // Payback: after a hit gets through, this fighter's next attack deals this much more
  thrifty: 0,         // Penny Pincher: every this many skills give back the Focus they cost
  spareRound: 0,      // Spare Round: once a fight, the first fighter to run out of Focus gets this much back
  bankShot: 0,        // Bank Shot: a single-target skill that fells an enemy sends the damage it had left into another
  steadyDraw: 0,      // Steady Draw: each fighter's first attack in a fight is always a critical hit
  coinFlip: 0,        // His Coin: once a fight, a fighter who would fall has even odds of staying on 1 HP
  sixth: 0,           // The Sixer (the archer's bow): every this many of her arrows, one is a Big one
  bigShot: 0,         // ...and how much more it deals
  // (plan 48, the Shrouded Man's own: js/nightman.js; the rules: nm* below)
  wish: 0,            // Make a Wish: once a fight, with everyone on the field under half health, all of them heal this share
  starFall: 0,        // Falling Star: an enemy broken has a star come down on it, this many times the breaker's attack
  lastPiece: 0,       // Last Piece: a skill that takes the last of a fighter's Focus deals this much more
  starMend: 0,        // Road Star: whoever is under half health as a fight starts heals this share
  fivePiece: 0,       // the Five-Piece Sword (the hero's): an ally's turn opens a piece, up to this many...
  pieceMul: 0,        // ...and his next attack deals this much more for each
  // (plan 49, the Saint's own: js/quietnight.js; the rules: qn* below)
  fullTurn: 0,        // Full Moon: every this many of a fighter's turns...
  fullMul: 0,         // ...their attacks that turn deal this much more
  giveBack: 0,        // Give It Back: after a hit for more than a fifth of their max HP, a fighter's next attack deals this much more
  benchNap: 0,        // Sleep It Off: each time one of the party starts a turn, everyone on the bench heals this share
  startRegen: 0,      // Her Blanket: everyone starts a fight with Regen for this many turns
  lentLight: 0,       // The Night Lamp (the healer's): the last one she healed deals this much more, until an attack hurts them
  // (plan 50, the two as one: js/twonight.js; the rules: tw* below)
  nextHit: 0,         // Back to Back: attacking what another fighter attacked last, with no enemy turn in between: this much more
  takeHalf: 0,        // Half Each: a hit for more than this share of a fighter's max HP: whoever else has the most HP takes half of it
  pairKeep: 0,        // Finish My Sentence: a pair move leaves this share of both ultimate rings
  ringShare: 0,       // Half a Moon (a charm): the wearer's ultimate fills this much of everyone else's ring
  // (plan 45, the Collector's own: js/collect.js; the rules: cqB* below)
  followThru: 0,      // Follow Through: each hit after the first in a move deals this much more than the one before
  comesBack: 0,       // Comes Back: each fighter's first attack in a fight hits again on their next turn, for this share
  shutDoor: 0,        // Shut the Door: this much less damage from the enemy that fighter attacked last
  snag: 0,            // Snag: once an attack, a perfect guard takes a good status off the enemy (none: 1 Focus)
  caughtYou: 0,       // Caught You: once a fight, a friend takes the hit that would fell a fighter, at this share of it
  neverTwice: 0,      // Never Twice: a move they didn't use last turn deals this much more
  stuckFast: 0,       // Stuck: once a fight, a perfect guard on a move's last hit costs the enemy its next turn (a boss: part of one)
  lastWord: 0,        // Last Word: whoever acts right before an enemy deals this much more
  counterAll: 0,      // Crescent Edge (his sword): his counters hit every other enemy too, for this share
  markStay: 0,        // Hook Foil (the duelist's): this many Marks stay on when he uses them up
  healNext: 0,        // Lantern on a Rope (the healer's): a heal on one fighter swings on to the lowest of the others, for this share
  foesFirst: 0,       // (a road event's cost) every enemy acts before the party
  kiteHaste: 0,       // Kite String: the first dodge in time each fight gives everyone Haste
  lastEmber: 0,       // Last Ember: once a run, the party gets back up at half HP instead of losing (the run passes it while unused)
  glassCrit: 0,       // Glass Shard: the first crit each fight fills that enemy's stagger bar to half
  // (plan 70) the level upgrades (js/upgrades.js: one of two every 5 levels). Each is one fighter's own
  upStack: 0,         // Stacked Fire: Burn on an enemy stacks this high
  upBlockHeat: 0,     // Hot Blocks: this much more Heat from a clean block (2 = an ember)
  upWheel: 0,         // Hot Wheel: Cinder Wheel Burns every enemy
  upFollow: 0,        // Quick Start: after Quick Slash, his next other skill costs this much less
  upWarm: 0,          // Warm Inside: at full Heat, he heals this share at the start of each turn
  upTaunt: 0,         // Over Here!: while he Braces, enemies go for him
  upLeave: 0,         // Leave It Burning: his ultimate puts the most Burn on every enemy
  upAllHeat: 0,       // Everything He Has: his ultimate uses up his Heat, for this much more damage an ember
  upBolt: 0,          // Bolt Echo: every Wisp Bolt clean, an Echo of the last element she used too
  upPop: 0,           // Popping Ward: a ward of hers breaks, and the attacker takes this share of what it blocked
  upEchoMax: 0,       // Fifth Echo: this many more Echoes held
  upKind: 0,          // Kind Water: Tidemend cures one bad effect
  upEchoStep: 0,      // Echo Step: an attack dodged in time leaves an Echo of the last element she used
  upSafe: 0,          // Safe Inside: recover her last spent Echo when her ward breaks
  upLeft: 0,          // Leftovers: this many of her Echoes back after Spiral Weave
  upWide: 0,          // Wide Weave: Spiral Weave hits every other enemy too, for this share
  upMarkMax: 0,       // Sixth Mark: this many more Marks on one enemy
  upFree1: 0,         // Fast Hands: spending Marks primes a discount on the next builder
  upBleed: 0,         // Deep Cut: Rend's bleed lasts this many turns longer
  upExit: 0,          // Quick Exit: after a finisher, his next turn comes this share sooner
  upWorn: 0,          // Worn Down: an enemy deals this much less for each Mark on it
  upMask: 0,          // Second Mask: Brace to remask early
  upCurtain: 0,       // Curtain for All: Last Curtain hits every other marked enemy too, for this share
  upStage: 0,         // Back on Stage: another turn right after Last Curtain
  upBraceAim: 0,      // Steady Now: this much Steady from a Brace
  upStudy: 0,         // Good Eye: Study is free, and delays the enemy's next turn by this share
  upLine: 0,          // Line Them Up: Heartseeker hits another enemy too, for this share
  upPrey: 0,          // Know Your Prey: this much more damage to Studied enemies
  upShoot: 0,         // Shoot Back: an attack dodged in time, and she shoots back for this share of Loose
  upLow: 0,           // Stay Low: Study an attacker on a clean dodge
  upCrater: 0,        // Crater: Falling Star fills this share of the stagger bar
  upShower: 0,        // Star Shower: Falling Star hits every other enemy too, for this share
  upBreath: 0,        // Save Your Breath: songs that cost Resonance cost this much less
  upNotes: 0,         // Bright Notes: this much more damage for each Resonance
  upEmergency: 0,     // Emergency Song: Mending Light is free on an ally below this share of HP
  upDazzle: 0,        // Too Bright: every note clean, Dazzle Blinds every enemy for this many turns
  upLantern: 0,       // Lantern Shield: her clean blocks put a ward of this share on whoever is lowest
  upNotYet: 0,        // Not Done Yet: Resonance needed to save a Blessed ally
  upMorning: 0,       // Long Morning: Daybreak gives everyone Regen and Protect for this many turns
  upNoon: 0,          // Bright Noon: Daybreak's damage times this, and nobody is brought back
  // (levels 25 and 30)
  upSet: 0,           // Set It Off: Heartfire uses up its Burn for this many times what the Burn had left to deal
  upLast: 0,          // Last Block: the last hit blocked clean is enough for a counter
  upKeep: 0,          // Keep Warm: with Ash at full Heat, the party deals this much more
  upHeat: 0,          // ... and he starts each fight with this much Heat (2 is an ember), on top of Banked Fire's
  upRush: 0,          // On My Way: once a fight, an ally drops below this share of HP and his turn comes at once
  upFreeEcho: 0,      // Free Echo: this many of her Echoes a fight aren't used up
  upSore: 0,          // Sore Spot: a spell of hers with no key missed also fills this share of the stagger bar (twice it on a weakness)
  upPass: 0,          // Pass It On: she uses an Echo, and the next ally to attack deals this much more
  upWind: 0,          // Wind for All: Tailwind gives everyone Haste
  upSpread: 0,        // Spread the Marks: an attack of his puts Marks on one enemy, and every other enemy gets this many
  upBare: 0,          // Mask Off: Unmasked, the moves that use up Marks are free
  upShared: 0,        // Shared Target: the others deal this much more for each Mark on it
  upCut: 0,           // Cut In: an ally breaks an enemy, and he leaps in and stabs it (this much of his STR), leaving a golden Mark
  upHold: 0,          // Hold It: a shot at full Steady leaves this share of it
  upLore: 0,          // Old Tricks: her Lore skills cost this much less
  upOpen: 0,          // Open Target: she crits, and the next ally to hit it crits too
  upCover: 0,         // Cover Fire: a Studied enemy's attack on an ally below half HP deals this much less
  upVolley: 0,        // Cover Fire: and after an ally's attack on a Studied enemy, she shoots it too (this much of her STR)
  upShare: 0,         // Shared Blessing: Lantern's Blessing goes on this many more allies
  upLook: 0,          // Can't Look Away: Dazzle leaves every enemy Vulnerable for this many turns
  upFull: 0,          // Full Hearts: extend Blessing once when healing a full ally
  upLight: 0,         // Follow the Light: she hits an enemy, and the next ally to hit it heals for this share of the damage
  // (plan 91: levels 35 to 50)
  upStill: 0,         // Still Hot: this share of his Heat goes on to the next fight (upKeepHeat, js/upgrades.js)
  upThrough: 0,       // Break Through: he breaks an enemy, and his next skill costs no Focus
  upWhite: 0,         // White Hot: at full Heat, Heartfire is free and uses up the Heat
  upBig: 0,           // Big Counter: his counters deal this much more
  upBigWait: 0,       // ... and set the enemy's next turn back by this share of its wait
  upFuel: 0,          // More Fuel: this much Heat each time Burn hurts an enemy (2 is an ember)
  upBehind: 0,        // Behind Me: with an ally below this share of HP, enemies go for him
  upBehindTake: 0,    // ... for this much less
  upLock: 0,          // Can't Put It Out: his Heat fills up, and it can't go down for this many of his turns
  upThree: 0,         // On Three: he counters, and so does everyone else on the field
  upColors: 0,        // Four Colors: this many different elements cast, and her spells cost 1 less for the rest of the fight
  upSame: 0,          // Same Again: the same element twice in a row, and the second deals this much more
  upNotebook: 0,      // Full Notebook: holding this many Echoes, her spells are free
  upDouble: 0,        // Double Cast: this many spells a fight don't end her turn
  upAny: 0,           // Any Echo Will Do: a spell takes any Echo for the one it wants
  upStays: 0,         // Stays Up: her wards last until they break
  upAll: 0,           // All at Once: she uses an Echo, and each of the others hits an enemy too (this much of her MAG)
  upBeside: 0,        // While I'm Here: once a turn, a spell on an ally doesn't end her turn
  upGold1: 0,         // Gold First: the first Mark on each enemy is golden
  upQuick: 0,         // Perfect Timing: a finisher's keys done in this share of their time, and its Focus comes back
  upTwin: 0,          // Double Finish: a finisher that used this many Marks hits twice
  upFaces: 0,         // Both Faces: he can add Marks while Unmasked
  upPoints: 0,        // Weak Points: each Mark a finisher uses fills this share of the stagger bar
  upReveal: 0,        // Big Reveal: his mask comes off, and he acts again at once
  upGoldStay: 0,      // Gold Lasts: the golden Marks a finisher uses stay on as plain ones
  upFast: 0,          // Twice as Fast: Unmasked, his speed is this many times what it was
  upSteadyMax: 0,     // Six Steady: this many more Steady (a sure crit still comes at 4)
  upPocket: 0,        // Extra Pocket: this many more skills equipped (js/upgrades.js)
  upPierce: 0,        // Nothing in the Way: a shot at full Steady goes through DEF and Plate
  upLoreTwice: 0,     // Twice Learned: the first Lore skill of a fight is played again
  upSeason: 0,        // Open Season: shots at a broken enemy use no Steady
  upLoreCrit: 0,      // Better Than Theirs: her Lore skills always crit
  upAimed: 0,         // Already Aimed: her Steady fills up, and she acts again at once
  upEvery: 0,         // Every Weak Spot: a Studied enemy is weak to every element
  upChimeMax: 0,      // Eight Bells: this many more Resonance
  upSong: 0,          // Quick Song: this many heals a fight don't end her turn
  upNever: 0,         // Never Empty: at this much Resonance, her next heal is free
  upSun: 0,           // Sunrise: each Resonance she spends adds this to her next attack
  upVerse: 0,         // Second Verse: her heals happen again as her next turn starts, for this share
  upSome: 0,          // Some for You: she attacks, and the most hurt of the party heals for this share of it
  upGot: 0,           // I've Got You: an ally drops below UP_GOT, and she heals them for this much Resonance
  upGlare: 0,         // Bright Enough to Burn: her heals hit every enemy for this share
  // (plan 73) the follow-up boons (js/boons-follow.js). One for each fighter: how hard it hits (their STR or MAG times this)
  fuFan: 0,           // Fan the Flames: an ally attacks an enemy with Burn, and Ash cuts it too
  fuBlade: 0,         // Second Blade: ... with FU_MARKS Marks, and Simon does
  fuOpen: 0,          // Open Shot: an ally lands a critical hit, and Tess shoots it (from the bench too)
  fuEye: 0,           // ... and with no critical hit, this much of her own CRIT is the chance that she shoots anyway (fuEyes)
  fuEcho: 0,          // Loose Magic: an ally's skill hits, and one of Sophie's Echoes does too
  fuLight: 0,         // Answering Light: Celestia healed an ally, and a beam follows their next attack
  // and what boosts them all, for the whole party
  fuMore: 0,          // Team Spirit: this much more damage
  fuMul: 1,           // Better Together: their damage times this
  fuWard: 0,          // Safe Together: each gives whoever is lowest a ward of this share of max HP (up to FU_WARD_MAX of these)
  fuFocus: 0,         // Standing By: every this many, 1 Focus to whoever's attack it followed
  fuRing: 0,          // Charge Up: each fills this share of that fighter's ultimate ring
  fuWeak: 0,          // Cheap Shot: a critical one leaves the enemy Weakened for this many turns
  fuSure: 0,          // Easy Target: always critical on a broken enemy
  fuPile: 1,          // how many fighters can follow the same move. Pile On: 2
  fuTwice: 0,         // Double Up: the first after each enemy's turn happens twice
  fuAll: 0,           // Everyone In: an enemy breaks, and everyone else on the field follows up on it
  // equipment that follows up (js/followup-gear.js)
  fuNth: 0, fuTopple: 0, fuCopy: 0, fuCopyKeep: 0, fuCall: 0, fuCallCrit: 0, fuGuard: 0, fuGuardWeak: 0, fuWatch: 0, fuWatchMax: 0, fuRow: 0, fuRowTwice: 0,
};
// How two sources of the same change combine (a run's boons and the pieces worn): multiplied, the
// lower, the higher, or (anything not named here) added.
// (v0.58.0) The mods that belong to the whole party, never to one fighter: read from F.mods. The rest are read
// from the unit they are about (modsOf), which holds the party's mods plus its own boons and pieces.
const PARTY_MODS = ['entryHaste', 'entryRefund', 'partingWard', 'entryFocus', 'entryCharge', 'nextHit', 'takeHalf', 'pairKeep', 'fullTurn', 'fullMul', 'giveBack', 'benchNap', 'startRegen', 'wish', 'starFall', 'lastPiece', 'starMend', 'followThru', 'comesBack', 'shutDoor', 'snag', 'caughtYou', 'neverTwice', 'stuckFast', 'lastWord', 'spareRound', 'bankShot', 'steadyDraw', 'coinFlip', 'foeLate', 'lastStand', 'fallFocus', 'fallMul', 'streakMul', 'streakCap', 'glassMul', 'glassTight', 'coverFocus'];
const modsOf = (F, u) => (u && u.mods) || F.mods;
const MOD_KIND = { skillMul: 'mul', counterMul: 'mul', stagMul: 'mul', counterStag: 'mul', goodBlock: 'min', swiftDelay: 'min', breakMult: 'max', critBroken: 'max', openCrit: 'max', glassMul: 'mul', takeMul: 'mul', glassTight: 'min', lastStand: 'max', streakCap: 'max', breakMarks: 'max', blockStag: 'mul', wardMul: 'mul', nonCritMul: 'mul', steadyKeep: 'max', echoStart: 'max' };
// (polish, 2026-12-23) Counts ("every 4th hit"). Two of the same used to add up: the Thunderhead sword (every 4th) with
// Breaker (every 5th) fired every 9th. Now the sooner one counts, and holding both makes it one sooner still. (Twin Bond's
// own changes are less than 0 and still add.)
const MOD_COUNTS = new Set(['breakEvery', 'shieldEvery', 'thrifty', 'jumpSpark', 'quiver', 'thirdSpell', 'tenth', 'drum', 'steadyHand', 'sixth', 'countThree', 'fuseTurn']);
function modAdd(m, k, v) {
  if (MOD_COUNTS.has(k) && m[k] > 0 && v > 0) { m[k] = Math.max(2, Math.min(m[k], v) - 1); return m; }
  if (MOD_COUNTS.has(k) && m[k] > 0 && v < 0) { m[k] = Math.max(Math.min(2, m[k]), m[k] + v); return m; }          // (Twin Bond's one sooner: never every single time)
  const kind = MOD_KIND[k];
  m[k] = m[k] === undefined ? v : kind === 'mul' ? m[k] * v : kind === 'min' ? Math.min(m[k], v) : kind === 'max' ? Math.max(m[k], v) : m[k] + v;
  return m;
}
function makeFight(def, o = {}) {
  const mods = Object.assign({}, FIGHT_MODS, o.mods || {});
  const F = {
    mods,
    def, seed: (o.seed || 1) >>> 0, rng: makeRng(o.seed || 1),
    // crits have their own dice, so the player's presses never change which attacks the enemies pick
    critRng: makeRng((Math.imul(o.seed || 1, 40503) ^ 0x5bd1e995) >>> 0),
    // and so has the spread of each blow
    spreadRng: makeRng((Math.imul(o.seed || 1, 69069) ^ 0x2545f491) >>> 0),
    // and which hero an enemy goes for, when there is more than one (so a party never changes the rest)
    aimRng: makeRng((Math.imul(o.seed || 1, 83492791) ^ 0x68e31da4) >>> 0),
    coinRng: makeRng((Math.imul(o.seed || 1, 60493) ^ 0x3c6ef372) >>> 0),          // (plan 44) His Coin, on dice of its own
    // (v0.31.2) and the statuses that come by chance (a burn from his Heat, a confused turn), so they change nothing else
    fxRng: makeRng((Math.imul(o.seed || 1, 2654435761) ^ 0x1b873593) >>> 0),
    K: o.defK || def.defK || DEF_K,     // the defence constant of this fight's area
    win: WINDOWS[o.windows || 'normal'], hold: Math.max(0, o.hold || 0), readT: o.readT || 0,
    t: 0, n: 0, units: [], phase: 'gap', gapT: 0, turn: null, act: null, lastAct: null, now: 0,
    queue: [], inputs: [], events: [], over: null, digest: 2166136261,
    stats: { clean: 0, good: 0, miss: 0, wrong: 0, turns: 0, perfect: 0, dodges: 0, counters: 0, crits: 0, best: 0, dealt: 0, taken: 0 },
  };
  const add = (u, side) => {
    const K = KITS[u.kind], n = F.units.length, st = Object.assign({}, STATS0, K.stats || {}, u.stats || {}), hpMax = u.hpMax || K.hp;
    const um = Object.assign({}, mods); for (const k in (side === 'hero' && u.mods) || {}) modAdd(um, k, u.mods[k]);          // (v0.58.0) its own boons and pieces
    F.units.push({ id: n, side, kind: u.kind, encounterTier: side === 'enemy' ? def.encounterTier : undefined, name: u.name || K.name, hp: u.hp != null ? u.hp : hpMax, hpMax, x: u.x, y: u.y, down: false, passive: !!K.passive, mem: {}, mods: um,
      st, spd: st.spd, brace: false, stag: 0, stagMax: u.stagMax || K.stagger || 0, broken: false,
      // (v0.25.0) shell plates (a kit's plates: { n, each }): each whole plate is worth `each` Plate; a spell's
      // Sunder breaks them, Plate up grows them back. open: they are lifted (Deepwake), worth nothing, until
      // its next turn. stance: a pose it holds between turns (reared up for Tidebreak), lost when it is broken.
      plates: K.plates ? K.plates.n : 0, platesMax: K.plates ? K.plates.n : 0, plateEach: K.plates ? K.plates.each : 0, open: false, stance: null,
      ink: Array.from({ length: Math.min(INK_MAX, u.ink || 0) }, (_, i) => ({ id: -1 - i, slot: i, red: false, at: -9 })),          // (plan 44) wet ink hanging by it (u.ink: a test fight's start)
      luck: LUCK_START,     // the crit tally: evened-out luck, see fightCrit
      haste: 0, slow: 0,    // actions left under Haste or Slow
      fx: {},               // (v0.31.0) its statuses (FX): { id: { n, ... } }
      focus: side === 'hero' ? clamp(FOCUS_START + um.startFocus, 0, FOCUS_MAX) : 0,   // their own Focus
      od: side === 'hero' ? Math.max(0, Math.min(OD_MAX, u.od || 0)) : 0, odMode: side === 'hero' ? u.odMode || odModeOf(u.kind) : null,          // (v0.62.0) the ultimate's gauge, and how it fills
      heat: Math.min(K.heat || 0, (um.heatStart || 0) + (um.upHeat || 0) + (side === 'hero' && u.heat || 0)), heatMax: K.heat || 0,                                                      // his Heat (only a kit with heat)
      echoes: K.echoes && um.echoStart ? [um.echoStart] : [], echoMax: K.echoes ? K.echoes + (side === 'hero' ? um.upEchoMax : 0) : 0,                                                 // her Echoes, oldest first
      // (v0.26.0) the later party members' own gauges. marks: the duelist's Marks on an enemy (markMax on him:
      // how many one enemy can carry); steady: the archer's Steady; chime: the healer's Resonance; bless: actions
      // left under a blessing (damage up)
      marks: 0, markMax: K.marks ? K.marks + (side === 'hero' ? um.upMarkMax : 0) : 0, steady: Math.min(K.steady || 0, um.steadyStart || 0), steadyMax: K.steady ? K.steady + (side === 'hero' ? um.upSteadyMax : 0) : 0, chime: Math.min(K.chime || 0, um.chimeStart || 0), chimeMax: K.chime ? K.chime + (side === 'hero' ? um.upChimeMax : 0) : 0, bless: 0,
      // the turn clock: heroes start a little ahead, enemies are spread out so they don't act together
      next: (100 / st.spd) * (side === 'hero' ? 0.55 : 0.8 + 0.17 * def.enemies.indexOf(u)) });
  };
  def.heroes.forEach(u => add(u, 'hero'));
  def.enemies.forEach(u => add(u, 'enemy'));
  // (v0.38.0) the bench: party members waiting off the stage, made like the rest, swapped in with F.swap
  F.bench = [];
  F.kindle = o.kindle != null ? !!o.kindle : typeof Bank !== 'undefined' && !!(Bank.story && Bank.story.kindle);          // (v0.52.0, plan 15) Kindle, once unlocked
  for (const u of def.bench || []) { add(u, 'hero'); const b = F.units.pop(); b.id = -1; F.bench.push(b); }
  F.units.forEach(fightPlates);
  // (v0.62.0) the ultimate has its own gauge (u.od). The test pages (Store.canWrite false) keep the old Focus-paid ultimate,
  // so their films of ultimates still play. odCount: what each fighter did this fight, toward learning new charge modes.
  F.odOn = o.od != null ? !!o.od : !(typeof Store !== 'undefined' && Store.canWrite === false); F.odCount = {};
  for (const u of F.units) if (KITS[u.kind].rounds) u.cyl = KITS[u.kind].rounds(F, u, true);          // (plan 44, Six-Shot)
  for (const u of F.units) if (KITS[u.kind].darkBlade) fightDark(u);          // (plan 16, Frozen Bearer)
  for (const u of F.units) if (KITS[u.kind].dropsIn) { u.stance = KITS[u.kind].dropsIn; u.off = true; u.next = 0; }          // (plan 18, hunter) up in her storm, off the stage: she takes the first turn and drops in (js/foes/hunter-moves.js)
  for (const u of F.units) if (KITS[u.kind].yields) u.minHp = Math.ceil(u.hpMax * KITS[u.kind].yields);          // (plan 18, stranger) he stops himself at this share of his health
  fightWards(F);          // (plan 18, stranger)
  upWeakAll(F);          // (plan 91, Every Weak Spot)
  // (plan 21, Sable's boons) Hour Lock: the enemies' first turns later; Void Mantle: a ward on each hero to start
  if (mods.foeLate) for (const u of F.units) if (u.side === 'enemy' && !u.off) fightPush(F, u, mods.foeLate);
  for (const u of F.units.concat(F.bench)) { const W = u.side === 'hero' && u.mods.startWard; if (W && !u.ward) { const n = Math.ceil(u.hpMax * W * u.mods.wardMul); u.ward = { n, max: n, by: -9 }; } }
  // (plan 37) the boons that act as a fight starts pop over each fighter; Burning Pact fills the rings
  for (const u of F.units) if (u.side === 'hero') {
    const M = modsOf(F, u);
    for (const k of ['startFocus', 'heatStart', 'echoStart', 'steadyStart', 'chimeStart', 'startWard']) if (M[k] && !PARTY_MODS.includes(k)) fightBoon(F, u, k);
    if (M.upHeat && u.heatMax) { if (u.heat < u.heatMax) fightBoon(F, u, 'upHeat'); upWarmth(F, u); }          // (Keep Warm; with Banked Fire he can start full)
    if (M.upStill && u.heatMax && (def.heroes.find(q => q.kind === u.kind) || {}).heat > 0) { fightBoon(F, u, 'upStill'); upWarmth(F, u); }          // (Still Hot)
    if (M.odStart && F.odOn && u.od < OD_MAX * Math.min(1, M.odStart)) { u.od = OD_MAX * Math.min(1, M.odStart); fightBoon(F, u, 'odStart'); }
  }
  if (mods.foeLate) fightBoon(F, null, 'foeLate');
  // (2026-12-15, Bag of Marbles) a random enemy starts Vulnerable
  for (const u of F.units) if (u.side === 'hero' && modsOf(F, u).startVuln) { const L = F.units.filter(q => q.side === 'enemy' && !q.down && !q.off); if (L.length) { fightAfflict(F, L[Math.floor(F.rng() * L.length)], 'vuln', { n: modsOf(F, u).startVuln, by: u }); fightBoon(F, u, 'startVuln'); } }
  for (const u of F.units) if (u.side === 'hero' && modsOf(F, u).firstSoon) { u.next -= (100 / u.spd) * modsOf(F, u).firstSoon; fightBoon(F, u, 'firstSoon'); }          // (Head Start)
  // (polish, 2026-12-23) a common enemy on its own takes its first turn right after your first fighter's. It used to start behind all three, was
  // staggered by the second or third move, and was beaten without ever having done anything: half of such fights had no enemy turn at all
  if (def.loneSoon && !mods.foeLate) { const E = F.units.filter(u => u.side === 'enemy' && !u.down && !u.off && !u.passive), H = F.units.filter(u => u.side === 'hero' && !u.down).map(u => u.next).sort((a, b) => a - b); if (E.length === 1 && !KITS[E[0].kind].runaway && H.length > 1 && E[0].next > H[0] + 0.01) E[0].next = H[0] + 0.01; }
  if (mods.starMend) for (const u of F.units) if (u.side === 'hero' && !u.down && u.hp < u.hpMax / 2) { const n = Math.ceil(u.hpMax * mods.starMend); u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); fightBoon(F, u, 'starMend'); }          // (plan 48, Road Star)
  if (mods.startRegen) { for (const u of F.units) if (u.side === 'hero' && !u.down) fightAfflict(F, u, 'regen', { n: mods.startRegen }); fightBoon(F, null, 'startRegen'); }          // (plan 49, Her Blanket)
  // (plan 44) the time the party spent standing still for the painter: every enemy goes before any of them
  if (mods.foesFirst) {
    const E = F.units.filter(u => u.side === 'enemy' && !u.off), H = F.units.filter(u => u.side === 'hero');
    if (E.length && H.length) { const d = Math.max(...E.map(u => u.next)) - Math.min(...H.map(u => u.next)) + 0.01; if (d > 0) for (const u of H) u.next += d; }
  }
  if (mods.oneFlame) fightPool(F);
  def.enemies.forEach((e, i) => { if (e.grounded) F.units[def.heroes.length + i].grounded = e.grounded; });          // (plan 16, Thing on the Roof) a test fight's start on the floor
  // (plan 16, monsters learn) in act 2 or 3 (def.act, from js/run.js) a monster kept from an earlier act has learned moves
  // (js/foes/learn-moves.js): u.learn, which learnPick works into its turns, and a little more STR. Act 1: nothing.
  if (def.act > 1 && typeof learnOf === 'function') for (const u of F.units) if (u.side === 'enemy') { const L = learnOf(u.kind, def.act); if (L.moves.length) { u.learn = L.moves; u.st.str += L.str; } }

  // (v0.38.0) FFX's swap: one of the party on the stage (not him) goes to the bench and one from the bench takes their
  // place. On the leaver's own turn the newcomer takes that turn, once they have run in; otherwise it costs no turn.
  F.swap = (out, inn) => fightSwap(F, out, inn);
  // (2026-12-10) one swap a turn (the user: "just first swap per turn"), so going out and back in costs a turn on the
  // bench ("going to bench and ending turn in bench can count as resting"). A turn handed over by a swap has had its swap.
  F.canSwap = () => !(F.swapLock != null && F.stats.turns <= F.swapLock);

  // A press of 'act', 'dodge', 'release' or one of QWER made at fight time t. Presses may arrive a little
  // out of order.
  F.press = (key, t) => {
    const p = { t, key };
    let i = F.queue.length;
    while (i > 0 && F.queue[i - 1].t > t) i--;
    F.queue.splice(i, 0, p);
    F.inputs.push([t, key]);
  };

  // One step of 1/60 s.
  F.step = () => {
    const t1 = (F.n + 1) * STEP;
    while (F.queue.length && F.queue[0].t <= t1) fightPress(F, F.queue.shift());
    F.n++; F.t = t1;
    fightUpdate(F);
    if (F.mods.oneFlame) fightPool(F);          // (plan 37, One Flame)
  };
  F.living = side => F.units.filter(u => u.side === side && !u.down);
  // (plan 18, hunter) off the stage (u.off: carried off, or the one carrying them): no one can aim at them. While
  // any of a side is still on the stage they are left out; with none on it, they are all there is (a fight is
  // never won or lost while they are away)
  { const all = F.living; F.living = side => { const L = all(side), on = L.filter(u => !u.off); return on.length ? on : L; }; }

  // The hero's choice on their turn: { cmd: 'attack' | 'skill' | 'ult' | 'brace', move, target (unit id),
  // }. A move with ally: true (a mend) aims at a hero instead of an enemy.
  // Returns false (and changes nothing) if it can't be done.
  F.choose = c => {
    if (F.phase !== 'menu' || F.over) return false;
    const u = F.turn, K = KITS[u.kind];
    if (c.cmd === 'brace') { u.skillRun = null; F.inputs.push([F.t, 'brace']); fightBrace(F, u); return true; }
    // (v0.48.0) Item: a bottle from the pouch to one of the party (Rising Ash only to the fallen). Spent as it is chosen.
    if (c.cmd === 'item') {
      const P = fightPouch(F), I = POUCH[c.item], tgt = F.units[c.target];
      if (!I || !P || !(P[c.item] > 0) || !tgt || (tgt.side !== u.side ? !(typeof itemFoeOk === 'function' && itemFoeOk(F, c.item, tgt)) : !pouchFits(c.item, tgt))) return false;
      P[c.item]--; (F.used = F.used || {})[c.item] = (F.used[c.item] || 0) + 1;
      F.inputs.push([F.t, 'item', c.item, tgt.id]);
      u.skillRun = null;
      fightStart(F, u, 'useItem', tgt); F.act.item = c.item;
      return true;
    }
    const id = c.cmd === 'attack' ? kitBasic(u) : c.cmd === 'ult' ? K.ult : c.move, m = MOVES[id], tgt = F.units[c.target];
    if (m && upNoMarks(u, m)) return false;          // (v0.27.0) unmasked, the duelist can't build Marks
    if (m && c.cmd !== 'attack' && fxHas(u, 'silence') && fxSpell(m)) return false;          // (v0.31.0) Silence: no spells or songs (the basic attack still goes)
    if (m && c.cmd !== 'attack' && fxHas(u, 'smother') && m.el === 'fire') return false;          // (plan 18, stranger) Smother: no fire moves
    if (!m || !tgt || tgt.down || (m.ally ? tgt.side !== u.side : tgt.side === u.side)) return false;
    const cost = F.costOf(m);
    if (c.cmd === 'skill' && ((!K.skills.includes(id) && !(m.pair && typeof pairOk === 'function' && pairOk(F, u, m))) || u.focus < cost)) return false;          // (plan 24) a pair move (js/pairmoves.js)
    if (c.cmd === 'lore' && (!(K.lore || []).includes(id) || u.focus < cost)) return false;          // (v0.44.0) the archer's lore
    const rc = F.resOf(m, u, tgt); if (rc > u.chime) return false;          // (v0.27.0) her heals spend Resonance
    if (c.cmd === 'ult' && (!K.ult || !fightUltReady(F, u))) return false;
    if (m.resCost) {
      const never = !rc && upNeverOn(F, u, m);
      if (rc < m.resCost) fightBoon(F, u, modsOf(F, u).upEmergency && !rc && upLowHp(F, u, tgt) ? 'upEmergency' : never ? 'upNever' : 'upBreath');
      if (never && !upLowHp(F, u, tgt)) u.upNeverUsed = true;
      u.chime -= rc; upSpentChime(F, u, rc);
    }
    const skill = !m.ult && (c.cmd === 'skill' || c.cmd === 'lore');
    // Previewing the price is free. Spend the discount only on an accepted choice it made cheaper.
    const price = skill && modsOf(F, u).heatPay ? F.costOf(m, u, false, false, true) : cost;
    const upgradeCost = skill && u.torchReady ? F.costOf(m, u, false, true, true) : price;
    const torch = upgradeCost > price;
    if (price > cost) {
      u.heat -= price * modsOf(F, u).heatPay;
      u.heatPaid = true;
      fightBoon(F, u, 'heatPay');
    }
    const ownFree = m.cost > 0 && !m.ult && (c.cmd === 'skill' || c.cmd === 'lore') && upCost(F, m, u, m.cost) <= 0;          // (plan 70) free by an upgrade: no other boon's free skill is spent on it
    if (m.cost && skill) {
      if (ownFree && u.upGo && upCostKey(F, m, u) === 'upThrough') { u.upGo = false; fightBoon(F, u, 'upThrough'); }          // (plan 91, Break Through)
      else if (u.upBuilder && m.markBuild && !m.pair && modsOf(F, u).upFree1 && (ownFree || F.costOf(m, u, true) > 0)) {
        u.upBuilder = false; fightBoon(F, u, 'upFree1');
      } else if (u.upNext && m !== MOVES.quickSlash && upgradeCost < F.costOf(m, u, true)) { fightBoon(F, u, 'upFollow'); u.upNext = false; }
      else if (ownFree || upgradeCost < F.costOf(m, u, true)) fightBoon(F, u, upCostKey(F, m, u));
    }
    if (cost && skill && u.a5CourseN && cost < F.costOf(m, u, false, false, false, true)) {
      u.a5CourseN--; fightBoon(F, u, 'setCourse');
    }
    if (torch) { u.torchReady = 0; fightBoon(F, u, 'passTorch'); }
    u.nmDry = cost > 0 && u.focus <= cost;          // (plan 48, Last Piece)
    // A charge is consumed only by the accepted choice it paid for. In
    // particular, Kindle and Three Breaths must not also spend a gear charge.
    const source = skill && m.cost && !ownFree && !torch && price === cost && !cost ? freeSource(m, u) : '';
    if (cost) u.focus -= cost;
    if (source === 'threeBreaths') { u.breathFree = false; u.breathN = 0; }
    if (source === 'steadyHand') { F.steadyFree = false; F.cnt.steadyHand = 0; fightBoon(F, u, source); }
    if (source === 'freeSkill') {
      u.freeUsed = true;
      if (u.mods.morningGift) GearPassives.share(F, u, u.mods.morningGift);
      fightBoon(F, u, source);
    }
    if (source === 'atlas') { u.atlasEl = null; fightBoon(F, u, source); }
    if (source === 'starBreak') { u.starFree = false; fightBoon(F, u, source); }
    if (m.kind === 'cast' && m.el && modsOf(F, u).mixEl) { if (u.lastEl && u.lastEl !== m.el && m.cost > cost && cost) fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'mix' }); u.lastEl = m.el; }          // (plan 44, The Long Brush)
    const refunded = skill && cost > 0 && u.mods.thrifty && fightCount(F, u, 'thrifty', u.mods.thrifty);
    if (refunded) { fightGain(u, cost); fightBoon(F, u, 'thrifty'); }
    if (cost && u.focus < 1) fightSpare(F, u);          // (plan 44, Spare Round)
    if (c.cmd === 'ult' && F.odOn && u.side === 'hero') { u.od = 0; twRing(F, u); }          // (v0.62.0) the gauge is spent
    F.inputs.push([F.t, 'choose', id, tgt.id]);
    // (a move on every enemy goes at the nearest, whichever was chosen: he steps up to the front one)
    fightStart(F, u, id, m.all ? F.living('enemy').reduce((b, q) => (Math.abs(q.x - u.x) < Math.abs(b.x - u.x) ? q : b)) : tgt);
    if (skill) {
      const a = F.act;
      // a.free concerns the turn clock. focusSpent tracks the net Focus
      // payment after discounts and a possible full Penny Pincher refund.
      a.focusSpent = refunded ? 0 : cost;
      if (source === 'freeSkill' && u.mods.atlas && m.kind === 'cast') a.atlasOpening = m.el || id;
      if (a.focusSpent && u.mods.thirdSpell && u.kind === 'mage' && m.kind === 'cast' && !m.ally &&
          fightCount(F, u, 'thirdSpell', u.mods.thirdSpell)) {
        a.twice = true; fightBoon(F, u, 'thirdSpell');
      }
    }
    if (skill && m.kind === 'cast' && modsOf(F, u).prism) {
      const els = u.prismEls || (u.prismEls = []);
      if (els.length === 3 && !m.ally && m.blows.some(b => b.mag || b.str)) {
        F.act.prism = modsOf(F, u).prism;
        els.length = 0;
        fightBoon(F, u, 'prism');
      } else if (m.el && els.length < 3 && !els.includes(m.el)) els.push(m.el);
    }
    if (skill) fightSkillRun(F, u, F.act);
    else u.skillRun = null;
    return true;
  };

  // What a move costs in Focus here (a boon can make the ultimate cheaper).
  // plain: without what an upgrade takes off (upCost)
  F.costOf = (m, u = F.turn, plain = false, skipTorch = false, skipHeat = false, skipCourse = false) => {
    const n = costBase(m, u);
    if (plain || !u || u.side !== 'hero') return n;
    const discount = !skipTorch && !m.ult && m.cost ? u.torchReady || 0 : 0;
    const price = Math.max(0, upCost(F, m, u, n) - discount), rate = modsOf(F, u).heatPay;
    if (!skipHeat && rate && !m.ult && !u.heatPaid && u.heat >= rate * price) return 0;
    if (!price || m.ult || !m.cost) return price;
    const tide = u.turnN > 0 && u.turnN % 3 === 0 ? modsOf(F, u).lowTide || 0 : 0;
    const course = !skipCourse && u.a5CourseN > 0 && m.kind === 'cast' && m.el === u.a5Course ? 2 : 0;
    return Math.max(1, price - tide - course);
  };
  // (plan 70) what a song costs in Resonance here; t: who it is sung to, if that is known
  F.resOf = (m, u = F.turn, t = null) => { if (!m.resCost || !u) return 0; const M = modsOf(F, u); return m === MOVES.mendLight && upLowHp(F, u, t) || upNeverOn(F, u, m) ? 0 : Math.max(0, m.resCost - (M.upBreath || 0)); };
  const freeSource = (m, u) => {
    if (!u || u.side !== 'hero' || m.ult || !m.cost) return '';
    const cast = m.kind === 'cast';
    if (cast && fightKin(u)?.free) return 'kindle';
    if (u.breathFree) return 'threeBreaths';
    if (F.steadyFree) return 'steadyHand';
    if (!u.freeUsed && modsOf(F, u).freeSkill) return 'freeSkill';
    if (cast && u.atlasEl && (m.el ? u.atlasEl === m.el : MOVES[u.atlasEl] === m)) return 'atlas';
    if (cast && u.starFree) return 'starBreak';
    return '';
  };
  const costBase = (m, u) => {
    if (m.ult && F.odOn && u && u.side === 'hero') return 0;
    if (freeSource(m, u)) return 0;
    const off = m.ult ? modsOf(F, u).ultDiscount : mixOff(F, m, u);
    return Math.max(m.cost && !m.ult && off ? 1 : 0, (m.cost || 0) - off);
  };
  // How far a hero's move sets his next turn back here (a charm can make Swift moves swifter).
  F.delayOf = (m, u = F.turn) => {
    const d0 = m.delay || 1, M = modsOf(F, u), sw = M.swiftDelay, d = d0 <= 0.65 && sw ? Math.min(d0, sw) : d0;
    if (M.upStage && m === MOVES.lastCurtain || upGoesOn(F, u, m)) return 1e-4;          // (plan 70) Back on Stage: the next turn at once; (plan 91) a move that doesn't end the turn
    return M.upExit && upFinisher(m) ? d * (1 - M.upExit) : d;          // Quick Exit
  };

  // The next n turns as units, the current one first. delay: what the acting unit's move will cost it
  // (a menu shows how a choice moves the hero's next turn before it is made). free: that move gives
  // Haste itself, so the Haste the unit already has doesn't speed it up.
  // push: [[unit, share of its wait], ...] the move would push back with clean presses (v0.87.3, so the strip shows
  // Rising Ember's slam), as far as the push rules let it (fightPush).
  // (v0.87.3, the user: "make sure the turn order tracker is completely accurate all of the time") it follows the fight's
  // own rules step by step: the one acting is first only while it acts (in the beat after, everyone's clock is already
  // set); a free action leaves its own clock alone; a pair move takes the partner's turn too; a turn that will be lost
  // (broken, asleep, frozen, stunned) leaves Haste and Slow alone. Break recovery depends on tier. An extra clock (the
  // rival's ember, F.extraClock: { card, at, wait, acting }) gets its turns. tools/turncheck.js holds it to the turns
  // that really come.
  // tempo (v0.87.4): [[unit, { h, s, clear, raise }]] what the move would do to turns: Haste or Slow (h, s: actions, from
  // its next turn on), clear (a cleanse: Sleep, Frozen, Stun and Slow gone), raise (a fallen one back, a full wait from now)
  F.forecast = (n = 8, delay, free, push, tempo) => {
    const up = new Set((tempo || []).filter(q => q[1].raise && q[0].down).map(q => q[0]));
    const L = F.units.filter(u => (!u.down || up.has(u)) && !u.passive), nx = new Map(L.map(u => [u, up.has(u) ? F.now + 100 / u.spd : u.next])), out = [];
    if (push) {
      const sum = new Map();
      for (const [u, p] of push) if (nx.has(u) && u !== F.turn) sum.set(u, (sum.get(u) || 0) + p);
      for (const [u, p] of sum) nx.set(u, nx.get(u) + (100 / u.spd) * pushShare(u, p));
    }
    // Haste and Slow wear off one action at a time, in the forecast as in the fight
    // (one carried off by the Hunter loses the turn that comes while she holds them, js/foes/hunter-moves.js)
    const tp = new Map(L.map(u => [u, { h: u.haste, s: u.slow, skips: Number(u.skip) || 0, lost: Math.max(fightLostAhead(u), F.carry && F.carry.who === u ? 1 : 0) }]));
    if (tempo) for (const [u, q] of tempo) {
      const r = tp.get(u); if (!r) continue;
      if (up.has(u)) { r.h = r.s = r.skips = r.lost = 0; continue; }
      if (q.clear) { r.s = 0; r.lost = r.skips; }
      if (q.clearLast) { const id = fxNewest(u); if (id === 'slow') r.s = 0; else if (FX_BUSY.includes(id)) r.lost = Math.max(r.skips, ...FX_BUSY.filter(k => k !== id).map(k => (u.fx[k] ? u.fx[k].n || 1 : 0))); }
      if (q.h) { r.h = Math.max(r.h, q.h); r.s = 0; } if (q.s) { r.s = Math.max(r.s, q.s); r.h = 0; }
    }
    const wait = (u, d, free, acting) => {
      const q = tp.get(u);
      if (!acting && q.lost > 0) {
        q.lost--;
        return q.skips > 0 ? breakWait(u, q.skips--) : 100 / u.spd;
      }
      let k = 1; if (!free) { if (q.h > 0) { k = TEMPO.haste; q.h--; } else if (q.s > 0) { k = TEMPO.slow; q.s--; } }
      const recovery = (100 / u.spd) * d * k;
      // A self-Haste action still pays salt and weight, even though it skips the tempo modifier.
      if (u.side !== 'hero' || (acting && F.act?.free)) return recovery;
      return Math.max(0, recovery + fightRecoveryShift(u, d));
    };
    const X = typeof F.extraClock === 'function' ? F.extraClock(F) : null, a = F.act;
    const cur = F.turn && nx.has(F.turn) && (F.phase === 'menu' || (a && a.actor === F.turn)) ? F.turn : null;
    if (X && X.acting) out.push(X.card);
    else if (cur) {
      out.push(cur);
      const mine = !!a && a.actor === cur, d = delay !== undefined ? delay : mine ? fightDelay(F, a) : 1;
      const follows = mine && fightPhaseContinues(a);
      if (follows && out.length < n) out.push(cur);
      const w = wait(cur, follows ? 1 : d, mine && !follows ? a.hasted : free, true);
      if (mine && (a.hourglass || a.upAgain || a.upAim1 && !cur.upAimT && modsOf(F, cur).upAimed)) nx.set(cur, F.now + 0.001);          // (plan 91: Big Reveal, Already Aimed)
      else if (!(mine && a.free)) { nx.set(cur, F.now + w + (mine && !follows && a.pushed ? 100 / cur.spd * a.pushed : 0)); if (F.turnFloor) F.turnFloor(cur, nx); }          // (the Arena: js/foes/ar-kit-moves.js, never twice in a row)
      if (mine && a.partner && nx.has(a.partner)) nx.set(a.partner, Math.max(nx.get(a.partner), F.now) + 100 / a.partner.spd);
    }
    if (push && cur) for (const [u, , tied] of push) if (tied && nx.has(u)) {
      const next = nx.get(u), used = (u.pushed || 0) + (next - u.next) * u.spd / 100;
      nx.set(u, next + 100 / u.spd * pushShare(u, tiePush(u, nx.get(cur), next), used));
    }
    let xat = X ? X.at : Infinity;
    let follow = nx.has(F.phaseFollow) ? F.phaseFollow : null, pending = L.find(u => u.phasePriority && u !== cur);
    while (out.length < n && L.length) {
      let b = follow;
      if (!b) for (const u of L) if (!b || nx.get(u) < nx.get(b) - 1e-9 || (Math.abs(nx.get(u) - nx.get(b)) < 1e-9 && u.id < b.id)) b = u;
      if (xat < nx.get(b) - 1e-9) { out.push(X.card); xat += X.wait; continue; }
      follow = null;
      if (b === pending) {
        pending = null;
        if (out.length + 1 < n) out.push(b);
      }
      out.push(b); nx.set(b, nx.get(b) + wait(b, 1)); if (F.turnFloor) F.turnFloor(b, nx);
    }
    return out;
  };
  return F;
}

// (plan 44, The Long Brush) how much less a spell costs her for being another element than her last one
const mixOff = (F, m, u) => (u && u.side === 'hero' && m.kind === 'cast' && m.el && u.lastEl && u.lastEl !== m.el ? modsOf(F, u).mixEl || 0 : 0);
function fightEmit(F, type, data) {
  // Voluntary swaps, fallen allies and scripted switches all pass here.
  // The Black Sun uses a separate event when it calls in a replacement.
  if ((type === 'swap' || type === 'blkCame') && data?.out?.side === 'hero') data.out.fought = true;
  if (F.fxHold != null) F.fxHold = Math.max(F.fxHold, turnFxTime(type, data || {}));
  F.events.push(Object.assign({ type, t: F.t }, data));
}
// Record accepted skill choices once per fighter. Free attacks, counters and other fighters' turns
// never pass through here. Snapshot the bonus on the action so every hit gets the same multiplier.
function fightSkillRun(F, u, a) {
  const M = F.mods;
  if (!(M.tideMul || M.repeatMul || M.improvFocus)) return;
  const run = u.skillRun || (u.skillRun = { last: null, repeats: 0, different: [] });
  const same = run.last === a.id;
  run.repeats = same ? Math.min(3, run.repeats + 1) : 0;
  if (same && M.repeatMul) a.skillBonus = run.repeats * M.repeatMul;
  if (!same && run.last && M.tideMul) a.skillBonus = M.tideMul;
  if (a.skillBonus) a.skillBoon = same ? 'repeatMul' : 'tideMul';
  run.last = a.id;
  if (!M.improvFocus) return;
  // Keep the longest distinct suffix. A, B, A leaves B, A available for a third skill.
  const ids = run.different;
  ids.splice(0, ids.indexOf(a.id) + 1);
  ids.push(a.id);
  if (ids.length === 3) {
    ids.length = 0;
    fightGain(u, M.improvFocus);
    fightBoon(F, u, 'improvFocus');
  }
}

// (plan 37) A boon did something: the view pops its icon over the fighter it helped (u: null for the whole party).
// key: the mod that fired (the view finds which of the run's boons holds it). Once: only the first time in this action.
function fightBoon(F, u, key, at) { fightEmit(F, 'boon', { unit: u, key, at }); }
function fightBoonOnce(F, a, u, key) { const P = a.bp = a.bp || {}; if (P[key]) return; P[key] = 1; fightBoon(F, u, key); }
// a count kept on a fighter (or the party: u null) that fires every n: true when it does (and it starts again)
// (plan 44, Spare Round) once a fight: the first of them to run out of Focus gets some back
function fightSpare(F, u) { if (!F.mods.spareRound || F.spared || u.side !== 'hero' || u.down || u.focus >= 1) return; F.spared = true; fightGain(u, F.mods.spareRound); fightBoon(F, u, 'spareRound'); fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'spare' }); }
function fightCount(F, u, key, n) { const C = u ? (u.cnt = u.cnt || {}) : (F.cnt = F.cnt || {}); C[key] = (C[key] || 0) + 1; if (C[key] < n) return false; C[key] = 0; return true; }
// (plan 37) the counters on show (the party panel draws their pips): { key, unit (null: the party's), n, max }
const BOON_COUNTERS = [['sixth', 1], ['fivePiece', 1], ['fullTurn', 1], ['breakEvery', 1], ['shieldEvery', 1], ['thrifty', 1], ['jumpSpark', 1], ['quiver', 1], ['thirdSpell', 1], ['longSong', 1], ['tenth', 0], ['drum', 0], ['steadyHand', 0]];
function fightCounters(F) {
  const out = [];
  for (const [k, own] of BOON_COUNTERS) {
    if (!own) { if (F.mods[k]) out.push({ key: k, unit: null, n: (F.cnt || {})[k] || 0, max: F.mods[k] }); continue; }
    for (const u of F.units) if (u.side === 'hero' && !u.down && u.mods && u.mods[k] && !(k === 'longSong' && F.songRaised)) out.push({ key: k, unit: u, n: (u.cnt || {})[k] || 0, max: u.mods[k] });
  }
  if (F.mods.streakMul) out.push({ key: 'streakMul', unit: null, n: Math.min(F.mods.streakCap, F.streak || 0), max: F.mods.streakCap });
  return out;
}
// (plan 37, One Flame) the party's Focus is one pool: what anyone gained or spent since the last look goes to it
function fightPool(F) {
  const H = F.units.concat(F.bench || []).filter(u => u.side === 'hero');
  if (F.pool == null) { F.pool = Math.max(0, ...H.map(u => u.focus)); F.poolSeen = new Map(); }
  else { let d = 0; for (const u of H) d += u.focus - (F.poolSeen.has(u) ? F.poolSeen.get(u) : F.pool); if (!d && H.every(u => u.focus === F.pool)) return; F.pool = clamp(F.pool + d, 0, FOCUS_MAX); }
  for (const u of H) { u.focus = F.pool; F.poolSeen.set(u, F.pool); }
}
// (plan 37) Clean Slate and Iron Will change a missed press before the blow is worked out
function fightBoonGrade(F, a, b) {
  if (b.grade !== 'miss') return;
  const hero = a.actor.side === 'hero' ? a.actor : a.target; if (!hero || hero.side !== 'hero' || b.input === 'auto' || b.def.beat) return;
  if (a.actor.side === 'enemy' && b.input === 'guard' && F.mods.ironWill) { b.grade = 'good'; b.key = 'act'; fightBoonOnce(F, a, hero, 'ironWill'); return; }
  if (modsOf(F, hero).slate && !hero.slateUsed) { hero.slateUsed = true; b.grade = 'good'; if (!b.key && b.input === 'guard') b.key = 'act'; fightBoon(F, hero, 'slate'); }
}
// (plan 37) as an action ends: Third Spell's second strike, Long Song's rising, Hand to Hand
function fightBoonEnd(F, a, u) {
  if (!a || !u || u.side !== 'hero') return;
  if ((a.twice || a.upTwin && fightNoMiss(a)) && a.target && a.target.side === 'enemy' && !a.target.down) {          // (upTwin: plan 91, Double Finish)
    const d = a.blows.reduce((n, q) => n + (q.dmg || 0), 0); if (a.upTwin && fightNoMiss(a) && d > 0) fightBoon(F, u, 'upTwin');
    if (d > 0) { const r = sigHit(F, a.target, d); fightEmit(F, 'boonHit', { unit: a.target, from: u, dmg: r.dmg, kind: 'twice', twin: !!a.upTwin }); }
  }
  if (a.longSong && !F.songRaised) {
    const f = F.units.find(q => q.side === 'hero' && q.down);
    if (f) { F.songRaised = true; f.down = false; f.hp = Math.max(1, Math.round(f.hpMax * 0.4)); f.next = F.now + 100 / f.spd; f.stag = 0; f.haste = f.slow = 0; f.fx = {}; fightEmit(F, 'boonRise', { unit: f, heal: f.hp, from: u }); fightBoon(F, u, 'longSong'); }
  }
  if (F.mods.passFocus && u.focus > 0 && !u.down && !F.mods.oneFlame) {
    const nx = F.forecast(8).find((q, i) => i > 0 && q.side === 'hero' && q !== u);
    if (nx) { fightGain(nx, 1); fightBoon(F, nx, 'passFocus'); }
  }
}

// ---------------------------------------------------------------- (plan 45) the Collector's boons and weapons (js/collect.js)
// how much harder a hero's blow lands: Follow Through, Never Twice, Last Word
function cqBoost(F, a, b, beat) {
  const M = F.mods, u = a.actor; if (u.side !== 'hero' || beat || a.counter || !(M.followThru || M.neverTwice || M.lastWord)) return 1;
  let k = 1;
  if (M.followThru && (b.def.str || b.def.mag)) { const n = a.cqHits || 0; a.cqHits = n + 1; if (n) { k *= 1 + M.followThru * Math.min(n, 5); fightBoonOnce(F, a, u, 'followThru'); } }
  if (M.neverTwice && u.cqMove != null && u.cqMove !== a.id) { k *= 1 + M.neverTwice; fightBoonOnce(F, a, u, 'neverTwice'); }
  if (M.lastWord) { if (a.cqWord == null) { const N = F.forecast(2); a.cqWord = !!(N[1] && N[1].side === 'enemy'); } if (a.cqWord) { k *= 1 + M.lastWord; fightBoonOnce(F, a, u, 'lastWord'); } }
  return k;
}
// an enemy's blow on one of them, as it is judged
function cqGuarded(F, a, b, dmg, g) {
  const M = F.mods, t = a.target, e = a.actor; if (!t || t.side !== 'hero' || t.down || e.side !== 'enemy') return dmg;
  if (g === 'clean' && b.key === 'act') {
    if (M.snag && !a.cqSnag && !e.down) {
      a.cqSnag = true; const id = ['haste', 'bless', 'protect', 'shell', 'regen'].find(k => (k === 'haste' || k === 'bless' ? e[k] > 0 : fxHas(e, k)));
      if (!id) fightGain(t, 1);
      else if (id === 'haste' || id === 'bless') { t[id] = Math.max(t[id] || 0, e[id]); e[id] = 0; if (id === 'haste') t.slow = 0; }
      else { const n = e.fx[id].n || 2; delete e.fx[id]; fightEmit(F, 'fxEnd', { unit: e, id, how: 'cleanse' }); fightAfflict(F, t, id, { n, by: t }); }
      fightEmit(F, 'boonHit', { unit: t, from: e, dmg: 0, kind: 'snag', id: id || null }); fightBoon(F, t, 'snag');
    }
    if (M.stuckFast && !F.cqStuck && b.i === a.blows.length - 1 && !e.down) { F.cqStuck = true; a.cqStuckOn = true; fightEmit(F, 'boonHit', { unit: e, from: t, dmg: 0, kind: 'stuck' }); fightBoon(F, t, 'stuckFast'); }
  }
  if (dmg > 0 && M.shutDoor && t.cqLast === e.id) { dmg = Math.max(1, Math.round(dmg * (1 - M.shutDoor))); fightBoonOnce(F, a, t, 'shutDoor'); }
  if (dmg > 0 && M.caughtYou && !F.cqCaught && dmg >= t.hp + (t.ward ? t.ward.n : 0) && !fxHas(t, 'revive')) {
    const h = F.living('hero').filter(q => q !== t && q.hp > 1 && !q.off).sort((p, q) => q.hp - p.hp || p.id - q.id)[0];
    if (h) { F.cqCaught = true; const n = Math.min(h.hp - 1, Math.max(1, Math.round(dmg * M.caughtYou))); fightHurt(F, h, n); F.stats.taken += n; fightEmit(F, 'boonHit', { unit: h, from: t, dmg: n, kind: 'caught' }); fightBoon(F, h, 'caughtYou'); return 0; }
  }
  if (M.takeHalf && dmg > 0) dmg = twHalf(F, t, dmg);          // (plan 50)
  return dmg;
}
// a move over: what they used, who they went for, and the first attack of theirs on its way back
function cqActEnd(F, a) {
  if (!a || !a.actor) return; const u = a.actor, M = F.mods;
  if (u.side === 'enemy') {
    if (a.cqStuckOn && !u.down) { const K = KITS[u.kind]; if (K.boss || K.bossy || !fightAfflict(F, u, 'stun', { n: 1 })) fightPush(F, u, M.stuckFast); }
    return;
  }
  if (!a.counter && a.move && a.move.blows && a.move.blows.length) u.cqMove = a.id;
  const t = a.target; if (!t || t.side !== 'enemy' || a.counter) return;
  u.cqLast = t.id;
  const d = M.comesBack && !u.cqCame ? a.blows.reduce((n, q) => n + (q.struckU && q.struckU.side === 'enemy' ? q.dmg || 0 : 0), 0) : 0;
  if (d > 0) { u.cqCame = true; u.cqBack = { id: t.id, d: Math.round(d * M.comesBack) }; }
}
// ...and here it comes. True when that was the last of them
function cqComeBack(F, u) {
  const q = u.cqBack; u.cqBack = null; let t = F.units[q.id]; if (!t || t.down || t.off) t = F.living('enemy')[0]; if (!t) return false;
  const r = sigHit(F, t, q.d); fightBoon(F, u, 'comesBack'); fightEmit(F, 'boonHit', { unit: t, from: u, dmg: r.dmg, kind: 'back' });
  if (F.living('enemy').length) return false;
  fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return true;
}
// ---------------------------------------------------------------- (plan 48) the Shrouded Man's boons and his sword (js/nightman.js)
// Last Piece; and the Five-Piece Sword: every blow of the attack has what stood open when it began
function nmBoost(F, a, b, beat) {
  const u = a.actor; if (u.side !== 'hero' || beat || a.counter || !(b.def.str || b.def.mag)) return 1;
  let k = 1; const M = modsOf(F, u);
  if (F.mods.lastPiece && u.nmDry && a.move.cost && !a.move.ult) { k *= 1 + F.mods.lastPiece; fightBoonOnce(F, a, u, 'lastPiece'); }
  if (M.pieceMul) { if (a.nmOpen == null) { const C = u.cnt = u.cnt || {}; a.nmOpen = C.fivePiece || 0; C.fivePiece = 0; if (a.nmOpen) fightEmit(F, 'boonHit', { unit: u, from: u, dmg: 0, kind: 'pieces', n: a.nmOpen }); } k *= 1 + M.pieceMul * a.nmOpen; }
  return k;
}
// an ally's turn has come: a piece of his sword opens
function nmTurn(F, u) { if (u.side !== 'hero') return; for (const h of F.units) if (h.side === 'hero' && h !== u && !h.down && h.mods && h.mods.fivePiece) { const C = h.cnt = h.cnt || {}; C.fivePiece = Math.min(h.mods.fivePiece, (C.fivePiece || 0) + 1); } }
// a move over: a star for whatever was broken by it, and the wish
function nmActEnd(F, a) {
  const M = F.mods;
  if (M.starFall && F.nmBroke) for (const q of F.nmBroke) if (!q.u.down && q.by) { const r = sigHit(F, q.u, M.starFall * Math.max(q.by.st.str, q.by.st.mag) * DMG_K); fightEmit(F, 'boonHit', { unit: q.u, from: q.by, dmg: r.dmg, kind: 'starFall' }); fightBoon(F, q.by, 'starFall'); }
  F.nmBroke = null;
  const L = F.living('hero');
  if (M.wish && !F.wished && L.length && F.living('enemy').length && L.every(h => h.hp < h.hpMax / 2)) { F.wished = true; fightEmit(F, 'boonHit', { unit: L[0], dmg: 0, kind: 'wish' }); for (const h of L) { const n = Math.ceil(h.hpMax * M.wish); h.hp += n; fightEmit(F, 'heal', { unit: h, heal: n }); } fightBoon(F, null, 'wish'); }
}
// ---------------------------------------------------------------- (plan 49) the Saint's boons and her lamp (js/quietnight.js)
// Full Moon, Give It Back and the Night Lamp's light: what they add to a blow (the first two for the whole attack)
function qnBoost(F, a, b, beat) {
  const u = a.actor; if (u.side !== 'hero' || beat || !(b.def.str || b.def.mag)) return 1; let k = 1;
  if (F.mods.fullTurn && !a.counter && (u.cnt || {}).fullTurn >= F.mods.fullTurn) { k *= 1 + F.mods.fullMul; fightBoonOnce(F, a, u, 'fullTurn'); }
  if (F.mods.giveBack && !a.counter && (u.qnOwed || a.qnOwed)) { if (!a.qnOwed) { a.qnOwed = true; u.qnOwed = false; } k *= 1 + F.mods.giveBack; fightBoonOnce(F, a, u, 'giveBack'); }
  if (F.qnLit && F.qnLit.u === u && !F.qnLit.by.down) k *= 1 + F.qnLit.k;
  return k;
}
// one of the party starts a turn: the moon fills a step, and the bench gets some sleep
function qnTurn(F, u) {
  if (u.side !== 'hero') return;
  if (F.mods.fullTurn) { const C = u.cnt = u.cnt || {}; C.fullTurn = (C.fullTurn || 0) >= F.mods.fullTurn ? 1 : (C.fullTurn || 0) + 1; }
  if (F.mods.benchNap) for (const h of F.bench || []) if (!h.down && h.hp > 0 && h.hp < h.hpMax) h.hp = Math.min(h.hpMax, h.hp + Math.ceil(h.hpMax * F.mods.benchNap));
}
// a fighter has been hurt: a big one is owed back, and the lamp's light goes out
function qnHurt(F, u, n) { if (u.side !== 'hero' || n <= 0) return; if (F.mods.giveBack && n > u.hpMax * 0.2) u.qnOwed = true; if (F.qnLit && F.qnLit.u === u) { F.qnLit = null; fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'lampOut' }); } }
// she has healed someone (everyone: the one with the least HP): they have her light now
function qnLend(F, a, t) {
  const u = a.actor, k = modsOf(F, u).lentLight; if (!k || a.qnLent) return; if (!t) t = F.living('hero').filter(h => h !== u).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0] || u; a.qnLent = true;
  if (F.qnLit && F.qnLit.u === t) return; F.qnLit = { u: t, by: u, k }; fightEmit(F, 'boonHit', { unit: t, from: u, dmg: 0, kind: 'lampLit' });
}
// ---------------------------------------------------------------- (plan 50) the two as one: their boons and the charm (js/twonight.js)
// Back to Back: what the one before them went for, and no enemy has had a turn since
function twBoost(F, a, b, beat) {
  const u = a.actor; if (!F.mods.nextHit || u.side !== 'hero' || a.counter || beat || !(b.def.str || b.def.mag)) return 1;
  if (a.twOn == null) a.twOn = !!(F.twLast && F.twLast.u !== u && F.twLast.t === a.target); if (!a.twOn) return 1;
  fightBoonOnce(F, a, u, 'nextHit'); return 1 + F.mods.nextHit;
}
function twActEnd(F, a) { if (!F.mods.nextHit || !a || a.counter) return; if (a.actor.side !== 'hero') F.twLast = null; else if (a.target && a.target.side === 'enemy' && !a.move.ally) F.twLast = { u: a.actor, t: a.target }; }
// Half a Moon: their ultimate goes off, and everyone else's ring fills a part of the way
function twRing(F, u) {
  const k = modsOf(F, u).ringShare; if (!k) return; fightEmit(F, 'boonHit', { unit: u, from: u, dmg: 0, kind: 'twRing' });
  const on = F.living('hero'), off = (F.bench || []).filter(q => !q.down && !on.includes(q));          // (whoever is off the field too)
  for (const h of on.concat(off)) if (h !== u && h.od < OD_MAX) { h.od = Math.min(OD_MAX, h.od + OD_MAX * k); if (h.od >= OD_MAX && on.includes(h)) fightEmit(F, 'odFull', { unit: h }); }
}
// Half Each: somebody else steps in for half of a heavy one (never their last point of it)
function twHalf(F, t, dmg) {
  if (dmg <= t.hpMax * F.mods.takeHalf) return dmg; const h = F.living('hero').filter(q => q !== t && q.hp > 1 && !q.off).sort((p, q) => q.hp - p.hp || p.id - q.id)[0]; if (!h) return dmg;
  const n = Math.min(h.hp - 1, Math.round(dmg / 2)); if (n < 1) return dmg; fightHurt(F, h, n); F.stats.taken += n; fightEmit(F, 'boonHit', { unit: h, from: t, dmg: n, kind: 'twHalf' }); fightBoon(F, h, 'takeHalf'); return dmg - n;
}
// the lantern swings on from the one she healed to the lowest of the others
function cqHealNext(F, a, n) {
  const h = F.living('hero').filter(q => q !== a.target && q.hp < q.hpMax).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0]; if (!h) return;
  n = Math.min(h.hpMax - h.hp, Math.max(1, Math.round(n))); h.hp += n; fightEmit(F, 'heal', { unit: h, heal: n }); fightEmit(F, 'boonHit', { unit: h, from: a.target, dmg: 0, kind: 'swing' }); fightBoonOnce(F, a, a.actor, 'healNext');
}

// grade of a press (or a release) d seconds from the landing
// (plan 40) How much a blow's windows are scaled, as the judge scales them: a guard (Canary doubles it), a held blow
// (tighter with a notch, frost, tautMore), any other key (its own tight, frost). The cues read pressWin, so the moment a
// key flashes is the moment the judge calls clean.
function pressK(F, a, b) {
  if (b.input === 'guard') return (a.canary ? 2 : 1) * (b.def.oneCut ? b.def.tight : 1);          // (plan 54: the rival's One Cut, half the time)
  if (b.input === 'hold') return tautK(b) * fxTight(a, b) * (1 + (modsOf(F, a.actor).tautMore || 0));
  return (b.def.tight || 1) * fxTight(a, b);
}
function pressWin(F, a, b) { const k = pressK(F, a, b) * F.mods.glassTight, W = F.win; return { clean: W.clean * k, good: W.good * k, late: W.late * k }; }
function fightGrade(F, d, k = 1) {
  const W = F.win;
  k *= F.mods.glassTight;
  return Math.abs(d) <= W.clean * k ? 'clean' : d >= -W.good * k && d <= W.late * k ? 'good' : 'miss';
}

// (v0.74.0) a pair move's charge string (a.pc): each key in order; a wrong one only flashes and costs time. With the last
// key the scene comes on sooner (PC_LEAD after it).
const PC_KEYS = 5, PC_IN = 0.45, PC_T = 3.2, PC_LEAD = 0.4;
const pcGrade = S => (S.i >= S.keys.length ? 'clean' : S.i * 2 >= S.keys.length ? 'good' : 'miss');
function fightPairKey(F, a, p) {
  const S = a.pc;
  if (p.t < S.t0 || !QWER.includes(p.key)) return;
  if (p.key !== S.keys[S.i]) { S.wrong++; S.bad = { t: p.t, i: S.i, key: p.key }; return; }
  S.i++; S.at.push(p.t);
  if (S.i < S.keys.length) return;
  S.done = true; S.end = p.t;
  const dt = a.t0 - (p.t + PC_LEAD);
  if (dt > 0) { a.t0 -= dt; a.lastL -= dt; for (const q of a.blows) q.L -= dt; }
}

function fightPress(F, p) {
  if (F.over || F.phase !== 'act') return;
  const a = F.act; let b = a.blows[a.bi];
  if (b && b.grade && b.input === 'hold' && p.t < blowHitT(b) && a.blows[a.bi + 1]) b = a.blows[a.bi + 1];          // (2026-12-22) her last arrow is still in the air: this press is for the next draw
  if (a.pc && !a.pc.done) return fightPairKey(F, a, p);          // (v0.74.0) a pair move's charge string
  if (a.done || !b || b.grade || b.input === 'auto') return;       // already answered (or wants none): a press changes nothing
  if (b.input === 'string') {
    // (v0.28.0) a key string: each key in order; a wrong one only flashes (the time runs on). The last key sends
    // the finish in at once: the blows after it come that much sooner.
    const S = a.str;
    if (p.t < b.open || !QWER.includes(p.key)) return;
    if (p.key !== S.keys[S.i]) { S.wrong++; S.bad = { t: p.t, i: S.i, key: p.key }; return; }
    S.i++; S.at.push(p.t);
    if (S.i >= S.keys.length) {
      const dt = p.t - b.L;
      for (const q of a.blows) q.L += dt;
      b.pressT = p.t; b.d = 0; b.key = p.key; b.grade = 'clean'; a.strUsed = (p.t - S.t0) / S.T;          // (strUsed: how much of the time it took, for Perfect Timing)
    }
    return;
  }
  if (b.input === 'hold') {
    // hold and release: the key goes down while the blade charges, and the release is what is judged
    if (p.key === 'act' && b.holdT === null && p.t >= b.open && p.t <= b.L - HOLD_MIN) b.holdT = p.t;
    else if (p.key === 'release' && b.holdT !== null) { b.pressT = p.t; b.d = p.t - b.L; b.key = 'release'; b.grade = fightGrade(F, b.d, pressK(F, a, b)); }          // (plan 17, charge to perfect: tighter with a notch) (plan 16, Frozen Bearer: frost)
    return;
  }
  if (p.key === 'release') return;
  if (p.t < b.open) return;                  // too early to be meant for this blow
  if (b.input === 'guard' && fxHelpless(a.target)) return;          // (v0.31.0) asleep, frozen or stunned: no guard
  b.pressT = p.t; b.d = p.t - b.L; b.key = p.key;
  if (b.input === 'guard') b.grade = p.key === 'act' || p.key === 'dodge' ? fightGrade(F, b.d, pressK(F, a, b)) : 'wrong';          // (plan 37, Canary: double the time)
  if (b.input === 'guard') sigOath(F, a, b);          // (plan 35, Oathbell)
  else b.grade = p.key !== fightWants(b) ? 'wrong' : fightGrade(F, b.d, pressK(F, a, b));          // (plan 16, Frozen Bearer: frost)
  // (v0.27.2) the sweep's perfect zone: the middle of the clean window
  if (b.grade === 'clean' && a.move.sweep && b.def.mark) b.perfect = Math.abs(b.d) <= F.win.clean * (b.def.tight || 1) * F.mods.glassTight * ((a.move.perfectK || PERFECT_K) + modsOf(F, a.actor).perfectMore);
}

// (v0.48.0) The pouch a fight uses. (plan 106) Its own, filled the first time anything asks for it: nothing carries over to the next.
const fightPouch = F => F.pouch || (F.pouch = typeof pouchFill === 'function' ? pouchFill(F.mods) : null);
// An item lands on the one it was thrown to. Returns what it did, for the 'land' event.
function fightItem(F, a) {
  const I = POUCH[a.item], u = a.target, out = { id: a.item, unit: u };
  if (I.raise) {
    if (!u.down) return out;
    u.down = false; u.hp = Math.max(1, Math.round(u.hpMax * I.raise)); u.next = F.now + 100 / u.spd; u.stag = 0; u.haste = u.slow = 0; u.fx = {};
    out.heal = u.hp; out.raised = true; return out;
  }
  if (u.down) return out;
  if (I.heal) { out.heal = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * I.heal)); u.hp += out.heal; }
  if (I.focus) { const f0 = u.focus; fightGain(u, I.focus); out.focus = u.focus - f0; }
  if (I.cleanse) { fightCleanse(u); out.cleansed = true; }
  // (2026-12-13) Rain Water: Burn and burning places, off everyone on the field. Copper Pin: Static for Focus
  if (I.unburn) for (const h of F.living('hero')) {
    if (h.fx && h.fx.burn) { delete h.fx.burn; out.cleansed = true; fightEmit(F, 'fxEnd', { unit: h, id: 'burn', how: 'cure' }); }
    if (h.place && typeof placeOut === 'function') { placeOut(F, h, 'water'); out.cleansed = true; }
  }
  if (I.unstatic && u.static > 0) { const n = u.static, f0 = u.focus; u.static = 0; fightGain(u, n); out.focus = u.focus - f0; out.cleansed = true; }
  return out;
}
// Brace: no attack; Focus, and less damage until this hero's next turn. A short move with no blows.
function fightBrace(F, u) {
  u.brace = true; u.braceFell = false;
  if (!fxHas(u, 'gloom')) fightGain(u, BRACE_FOCUS);          // (plan 21, Sable's Gloom: no Focus on its own)
  const UM = modsOf(F, u);
  if (UM.braceWard && !u.ward) { const n = Math.ceil(u.hpMax * UM.braceWard * UM.wardMul); u.ward = { n, max: n, by: u.id }; }      // (Shell of Will)
  if (UM.royalWard && GearPassives.ward(F, u, GearPassives.weakest(F, u), UM.royalWard)) fightBoon(F, u, 'royalWard');
  if (UM.braceHeal) { const heal = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * UM.braceHeal)); u.hp += heal; if (heal) fightEmit(F, 'heal', { unit: u, heal }); }
  fightStart(F, u, KITS[u.kind].brace || 'brace', null);
  if (F.mods.sketch && !F.sketched) { F.sketched = true; for (const h of F.living('hero')) fightGain(h, F.mods.sketch); fightBoon(F, null, 'sketch'); }          // (plan 44, Small Sketch)
  if (UM.upBraceAim && u.steadyMax && u.steady < u.steadyMax) { u.steady = Math.min(u.steadyMax, u.steady + UM.upBraceAim); fightBoon(F, u, 'upBraceAim'); }          // (plan 70, Steady Now)
  if (UM.upMask && u.bare) { fightMask(F, u); fightBoon(F, u, 'upMask'); }
  if (UM.upTaunt && F.living('hero').length > 1) fightBoon(F, u, 'upTaunt');
  if (UM.braceNext) u.primed = Math.max(u.primed || 0, UM.braceNext);
  for (const k of ['braceWard', 'braceHeal', 'braceNext']) if (UM[k]) fightBoon(F, u, k);          // (plan 37)          // (Patient Blade: after fightStart, which spends it)
}

// (2026-12-10) An enemy's row of the party, for a move that strikes them in turn: nearest it first, but the one it chose
// for this move (a.want, the one its cue named) always first. The user: "make them walk to the correct target first too,
// they always just walk to hero first. retroactively fix all enemies that do that."
function foeRow(F, list, a = F.act) {
  const row = list.slice().sort((p, q) => q.x - p.x || p.id - q.id), w = a && a.actor && a.actor.side === 'enemy' ? a.want : null;
  return w && row.includes(w) ? [w].concat(row.filter(u => u !== w)) : row;
}
// (2026-12-20) The user: "i'm seeing a lot of hit one unit then splash to the other two ... multiple hits on one unit, a few on one and then
// randomly on to others - less predictable than now". m.wild, on a move whose blows are each a hit of their own: the one it chose first,
// then each blow either stays on whoever it just hit (WILD_STAY of the time) or goes to any of the others. Drawn fresh every time
const WILD_STAY = 0.45;
function foeWild(row, n, r) {
  const L = [row[0]];
  while (L.length < n) { const last = L[L.length - 1], O = row.filter(u => u !== last); L.push(!O.length || r() < WILD_STAY ? last : O[Math.floor(r() * O.length)]); }
  return L;
}
// (2026-12-13) The user: "the player needs a sec to even read the keys up", "i dont want it to pause", "just make the telegraphs
// start .75s later", and then "just the starting one needs the pause ... if theres a part two like hero's ult, then just
// continue as normal". In the mage's spells and in ultimates, the first keys come up when they always did, and what goes along
// them sets out F.readT seconds later than it used to: every blow comes that much later (she gathers, he charges, a little
// longer), and any keys after the first row keep their old rhythm. F.readT is 0 unless the game sets it (main.js readTime), so
// the tools and the replays play as they did. b.read, on the first blow: by how much (skillfx.js qteDraw).
function readRoom(F, a) {
  const m = a.move; if (!m.qte || a.pc || m.pair || m.song || !(m.ult || (m.kind === 'cast' && a.actor.kind === 'mage'))) return;
  const b = a.blows.find(q => q.input !== 'auto'); if (!b) return;
  b.read = a.read = F.readT; if (m.dashAt > 0) a.dashMore = F.readT;          // (he pushes off that much later too)
  for (const q of a.blows) q.L += F.readT;
}
// (2026-12-24) The user: "a lot of the ultimates feel like they're insta hits without any sort of build up". An enemy's great move can be
// given a build-up: GATHER[move] = { B, K, P, dark, tint }. For B seconds before anything in the move as it was made, its owner gathers.
// The whole move starts that much later (a.t0), so everything in it is timed as before, and in the build-up the time since a.t0 is below 0.
// a.up0: when the turn really started. a.gB: how long the build-up is. K: its poses, P: where it goes, both with times below 0 (a list, or a
// function of (F, a)). What is drawn meanwhile: js/foes/gather-fx.js
const GATHER = {};
function gatherIn(F, a, G) {
  const B = typeof G.B === 'function' ? G.B(F, a) : G.B; if (!B) return; a.up0 = a.t0; a.gB = B; a.t0 += B; a.lastL = a.t0; for (const b of a.blows) { b.L += B; b.open += B; }
}
function gatherKeys(F, a, G) {
  if (!a.gB) return; const f = q => (typeof q === 'function' ? q(F, a) : q), K = f(G.K), P = f(G.P);
  if (K) a.move = Object.assign({}, a.move, { lead: K.concat(a.move.lead || []).sort((p, q) => p[0] - q[0]) });
  if (a.sf) { if (P && a.sf.P) a.sf.P = P.concat(a.sf.P); if (G.fl) a.sf.fl = f(G.fl).concat(a.sf.fl || []); }
  if (G.then) G.then(F, a);          // (whatever else has to be got ready: somebody else who is moving in the same act)
}
function fightStart(F, actor, moveId, target) {
  const m = MOVES[moveId], t0 = F.t;
  // (v0.44.0) a studied enemy using its lore move with the archer standing there: she has seen it (learned when it's won)
  const lo = actor.side === 'enemy' && actor.studied && typeof LORE !== 'undefined' && LORE[actor.kind];
  if (lo && lo.from === moveId && F.living('hero').some(h => h.kind === 'archer')) (F.lore = F.lore || {})[actor.kind] = lo.move;
  const a = F.act = {
    id: moveId, move: m, actor, target, want: target, t0, bi: 0, cut: false, done: false, endT: Infinity, lastL: t0,
    blows: m.blows.map((b, i) => ({ def: b, i, L: t0 + b.at, input: b.input, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null })),
    echo: null, echoes: null,   // the Echo this spell took for its twist; all of them (Spiral Weave)
    paid: actor.side === 'hero' && !m.ally && (m.blows || []).length ? actor.paid || 0 : 0,          // (2026-12-15, Payback: used up by this action)
    primed: actor.primed || 0,  // (v0.27.0, Riposte Primer: this action deals that much more)
    // (v0.59.1) A tester: "I just missed every QTE the first time I did any move". The first try of each move (the page
    // says which: F.firstTry) gets wider timing windows (FIRST_K)
    first: actor.side === 'hero' && moveId !== 'useItem' && moveId !== 'brace' && moveId !== 'whistle' && !!(F.firstTry && F.firstTry(actor.kind, moveId)),
  };
  // A Stun inflicted during this action must still protect the next turn.
  if (actor.stunGuard) a.afterStun = true;
  if (actor.side === 'enemy' && typeof foeRhythm === 'function') foeRhythm(F, a);          // (js/foerhythm.js: the waits between its hits are not the same every time)
  actor.primed = 0;
  if (a.paid) { actor.paid = 0; fightBoon(F, actor, 'payback'); }
  if (actor.side === 'hero') upStart(F, a); else upFoeStart(F, a);          // (plan 70)
  // (plan 37) the counters that count a move: Full Quiver (her shots), Long Song (her songs)
  if (actor.side === 'hero' && (m.blows || []).length) {
    const AM = modsOf(F, actor);
    if (AM.quiver && actor.kind === 'archer' && !m.ally && !m.all && fightCount(F, actor, 'quiver', AM.quiver)) { a.quiver = true; fightBoon(F, actor, 'quiver'); }
    if (AM.longSong && m.song && !F.songRaised && fightCount(F, actor, 'longSong', AM.longSong)) a.longSong = true;
  }
  if (actor.side === 'enemy' && (m.blows || []).some(b => b.input === 'guard')) {
    // (Canary) the first enemy attack of a fight: the bird sings, and blocks have double the time
    if (F.mods.canary && !F.canaried) { F.canaried = true; a.canary = true; fightBoon(F, null, 'canary'); }
    // (Ember Whelp) it sometimes spits a spark at an enemy that attacks
    if (F.mods.whelpSpark && F.critRng() < F.mods.whelpSpark && !actor.down) {
      const src = F.units.find(q => q.side === 'hero' && q.kind === 'hero') || F.living('hero')[0];
      if (src) { const r = sigHit(F, actor, fightDamage(src, actor, { mag: 0.5 }, null, 1, F.K)); fightAfflict(F, actor, 'burn', { n: 1, by: src }); fightEmit(F, 'boonHit', { unit: actor, dmg: r.dmg, kind: 'whelp' }); fightBoon(F, null, 'whelpSpark'); }
    }
  }
  if (actor.kind === 'hero' && !m.ally && (m.blows || []).length) F.heroAct = a;          // (plan 35, Fire Arrows: what the hero struck last)
  if (actor.veiled && !(m.blows || []).some(b => b.veil)) { a.veilShot = !m.ally; actor.veiled = 0; }          // (v0.82.0, plan 29) out of the mist: this shot crits
  if (m.pair && typeof pairPartner === 'function') a.partner = pairPartner(F, actor, m);          // (plan 24) a pair move: the one who does it with them
  if (m.pair) (F.pairUsed = F.pairUsed || {})[Object.keys(MOVES).find(k => MOVES[k] === m)] = true;          // (v0.68.0) once a fight
  if (m.pair && F.odOn && actor.side === 'hero') for (const q of [actor, a.partner]) if (q && KITS[q.kind].ult) { q.od = OD_MAX * F.mods.pairKeep; if (F.mods.pairKeep) fightBoon(F, q, 'pairKeep'); }          // (plan 50, Finish My Sentence) (v0.78.0) a pair move empties both ultimate gauges
  // (v0.74.0) the user: "the buttons need to be in an easier place or just remove the presses throughout the combo and
  // just have a small combo at the start while they charge up". A pair move with a scene opens on a key string (a.pc):
  // the two of them charge up while the keys are pressed in order, then the whole scene plays by itself, every blow
  // landing as well as the string went. The keys: Q W E R, never the same twice running, the same every use (seeded
  // from the move's name). The scene waits for the string: it starts PC_LEAD after the last key, or when the time is up.
  const SC = m.pair && m.pair.area ? m.pair : m.scene || m.combo;          // (plan 33: a solo ultimate's scene opens on a key string too)
  if (SC && !SC.live && !(typeof window !== 'undefined' && window.PC_OFF)) {          // (2026-12-28, plan 91) m.scene.live: a film with a press on every hit, and no keys first. (2026-12-29) m.combo: { pcKeys }, the same keys before a move that isn't a film
    let ks = 2166136261; for (const c of String(m.id || m.name) + '+pc') ks = Math.imul(ks ^ c.charCodeAt(0), 16777619) >>> 0;
    const kr = makeRng(ks), keys = [];
    for (let i = 0; i < (SC.pcKeys || PC_KEYS); i++) { const pick = QWER.filter(k => k !== keys[i - 1]); keys.push(pick[Math.floor(kr() * pick.length)]); }
    const pcMore = F.readT && actor.side === 'hero' ? F.readT : 0;          // (2026-12-13) time to read them
    a.pc = { keys, i: 0, wrong: 0, at: [], bad: null, t0: t0 + PC_IN, T: PC_T + pcMore, done: false, end: null };
    const sh = PC_IN + PC_T + pcMore + PC_LEAD;
    a.t0 += sh; a.lastL = a.t0;
    for (const b of a.blows) { b.L += sh; b.input = 'auto'; }
  }
  if (F.readT && actor.side === 'hero') readRoom(F, a);
  if (m.uses && actor.echoMax) {
    if (m.uses === 'all') { if (actor.echoes.length) a.echoes = actor.echoes.splice(0); }
    else { const el = upEchoFor(F, actor, m.uses); if (el) { actor.echoes.splice(actor.echoes.indexOf(el), 1); a.echo = m.uses; if (el !== m.uses) { a.upTook = el; fightBoon(F, actor, 'upAny'); } } }          // (plan 91: Any Echo Will Do)
    const spent = a.echoes ? a.echoes.length : a.echo ? 1 : 0; if (spent) { fightOd(F, actor, 'echo', OD_GAIN.echoSpend * spent, spent); upEchoUsed(F, a); }          // (v0.62.0; plan 70: Free Echo)
  }
  // (plan 17, Hailbloom, Riptide, Chain Spark) a blow's own Echo twist (twist: { element: flags }): with that Echo taken, the
  // blow plays with those flags added (any a blow already has: push, pushAll, inflict, cleanOnly...)
  if (a.echo) for (const b of a.blows) if (b.def.twist && b.def.twist[a.echo]) b.def = Object.assign({}, b.def, b.def.twist[a.echo]);
  // (v0.27.0) a song (the healer, m.song): her bell plays a short rhythm (the call), and the presses answer it
  // a bar later, in the same rhythm, from memory. One of the move's rhythms is picked by the seed and the
  // moment; the answers (the first blows, as many as the rhythm has notes) and what follows are moved to it.
  if (m.song) {
    const S = m.song, sr = makeRng((Math.imul(F.seed, 3266489917) ^ Math.imul(F.n + 3, 668265263)) >>> 0), pi = Math.floor(sr() * S.pats.length);
    const pat = S.pats[pi], notes = S.notes[pi % S.notes.length], n = pat.length, len = pat[n - 1];
    const c0 = t0 + S.start, r0 = c0 + len + S.rest;               // the call starts at c0; the answer at r0
    a.call = pat.map((o, i) => ({ t: c0 + o, m: notes[i] })); a.answer0 = r0; a.song = pi;
    const shift = r0 + len - (t0 + m.blows[n - 1].at);
    a.blows.forEach((b, i) => { b.L = i < n ? r0 + pat[i] : t0 + b.def.at + shift; b.note = i < n ? notes[i] : null; });
    a.callKeys = [];
    if (S.callKeys) a.callKeys.push(...S.callKeys(a.call, r0, pat));          // (plan 17, Lullaby, Sanctuary, Lantern Comet) a song's own poses for its call, when it has them
    else for (const c of a.call) a.callKeys.push([c.t - 0.08, 'tollUp', 0.06], [c.t, 'toll', 0.04, 'in'], [c.t + 0.1, 'tollF', 0.06, 'out']);
    a.callKeys.push([r0 - 0.25, 'ready', 0.15]);
  }
  // (v0.62.0) a volley (m.volley, an enemy's): it sets its shots in the air one on each beat of a rhythm (the set), and
  // after a rest of about a second fires them in the very same rhythm (the user: "setting the feathers ... into the air
  // and then after a second they shoot at the player with the exact same rhythm"). One of the move's rhythms is picked by
  // the seed and the moment. A shot leaves at its beat and lands fly seconds later, so the landings keep the rhythm too:
  // each is one blow, guarded. Blow defs: the move's first blow for every shot, its last (when it has two) for the last.
  if (m.volley) {
    const V = m.volley, vr = makeRng((Math.imul(F.seed, 2654435789) ^ Math.imul(F.n + 11, 1597334677)) >>> 0), pi = Math.floor(vr() * V.pats.length);
    const pat = V.pats[pi], n = pat.length, len = pat[n - 1], c0 = t0 + V.start, r0 = c0 + len + V.rest, last = m.blows[m.blows.length - 1];
    a.vol = { pat: pi, sets: pat.map(o => c0 + o), fires: pat.map(o => r0 + o), fly: V.fly, notes: (V.notes || [])[pi % Math.max(1, (V.notes || []).length)] || null };
    a.blows = pat.map((o, i) => ({ def: i === n - 1 ? last : m.blows[0], i, L: r0 + o + V.fly, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null }));
    a.callKeys = V.keys ? V.keys(a.vol) : [];
  }
  a.blows.forEach((b, i) => {
    // a blow takes presses once the one before it has landed: an unanswered blow keeps the press for
    // itself until its late window closes (it stays the current blow), so the windows never fight
    const prev = i ? a.blows[i - 1].L + 0.02 : t0;
    // a hold can begin as soon as the move does
    b.open = b.input === 'hold' ? prev : Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), prev);
  });
  // a keyed move (m.keyed): each press is given one of Q W E R, never the same twice running. The order
  // comes from the seed and the moment, not from F.rng, so the rest of the fight plays out the same.
  // (keyed: 'spell', a caster's ultimate: the keys come from both rows, Q W E R and A S D F)
  if (m.keyed) {
    // (v0.70.9) a pair move's keys are random but the same every time it is used: seeded from its name alone
    let ks = (Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 1, 40503)) >>> 0;
    if (m.pair) { ks = 2166136261; for (const c of String(m.id || m.name)) ks = Math.imul(ks ^ c.charCodeAt(0), 16777619) >>> 0; }
    const kr = makeRng(ks), pool = m.keyed === 'spell' ? SPELL_KEYS : QWER;
    let last = null;
    for (const b of a.blows) {
      if (b.input !== 'press') continue;
      const pick = pool.filter(k => k !== last);
      b.input = last = pick[Math.floor(kr() * pick.length)];
    }
  }
  // a spread move (m.spread, Tidebreak): one blow for each hero standing (at least two), each thrown at one of
  // them picked at random, so a hero may take two and another none. Drawn from the seed and the moment, not
  // F.rng, like the keys above.
  if (m.spread) {
    const sr = makeRng((Math.imul(F.seed, 2246822519) ^ Math.imul(F.n + 7, 3266489917)) >>> 0), hs0 = F.living('hero'), hs = F.reach && actor.side === 'enemy' && (a.blows.length < hs0.length || !/row|sweep/.test(m.spread)) ? F.reach(actor, moveId, hs0) : hs0, want = a.target;
    // (2026-12-10) the user: "make them walk to the correct target first too, they always just walk to hero first". The
    // one it chose (and the cue named) is struck first; the rest follow in the order they stood, nearest first
    // (plan 16, Thing on the Roof) m.spreadAll: every blow kept, each at random; m.spread 'row': every blow kept, on
    // each hero in turn, nearest the attacker first, round again if there are more blows than heroes
    // (plan 18, stranger) m.spread 'sweep': blows in passes (b.def.pass) of slots (b.def.slot), one slot for each hero standing,
    // nearest the attacker first, the next pass back the other way; the slots past the heroes standing are dropped
    if (m.spread === 'sweep') {
      const row = actor.side === 'enemy' ? foeRow(F, hs, a) : hs.slice().sort((p, q) => p.x - q.x);
      a.blows = a.blows.filter(b => b.def.slot < row.length);
      a.blows.forEach((b, i) => { b.i = i; b.tgt = row[b.def.pass % 2 ? row.length - 1 - b.def.slot : b.def.slot]; b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : t0); });
    } else if (m.spread === 'row') { const row = actor.side === 'enemy' ? foeRow(F, hs, m.pass ? null : a) :          // (2026-12-23: m.pass, one thing that goes through all of them on one way across, a wheel or a skipped stone: nearest first, whoever was picked)
        hs.slice().sort((p, q) => p.x - q.x);
      // (2026-12-12) the user: "make sure targeting is random". m.mix: a shot of its own for each of them, so after the one it
      // chose (already random) the rest come in any order. Moves that travel along the row keep nearest first.
      if (m.mix && actor.side === 'enemy') for (let i = row.length - 1; i > 1; i--) { const j = 1 + Math.floor(sr() * i); [row[i], row[j]] = [row[j], row[i]]; }
      const W = m.wild && actor.side === 'enemy' ? foeWild(row, a.blows.length, sr) : null;
      a.blows.forEach((b, i) => { b.tgt = W ? W[i] : row[i % row.length]; }); }
    else {
      if (!m.spreadAll) a.blows = a.blows.slice(0, Math.max(2, Math.min(a.blows.length, hs.length)));
      for (const b of a.blows) b.tgt = hs[Math.floor(sr() * hs.length)];
      if (want && hs.includes(want) && a.blows.length && a.blows[0].tgt !== want) { const j = a.blows.findIndex(b => b.tgt === want); if (j > 0) { const t = a.blows[0].tgt; a.blows[0].tgt = want; a.blows[j].tgt = t; } else a.blows[0].tgt = want; }
    }
    a.target = a.blows[0].tgt;
  }
  // (v0.63.0) a move that times its own blows (m.plan): the Road Ogre's Boomerang Club lays down its flight and each blow
  // lands when the club gets to its fighter
  const GA = actor.side === 'enemy' && GATHER[moveId]; if (GA) gatherIn(F, a, GA);
  if (m === MOVES.firebreak) a.wardReady = actor.heat >= TWO_EMBERS;
  if (m.prep && (a.blows.length || m.bare)) m.prep(F, a);          // (plan 44: something worked out as it starts, its blows and who they are for left as they are)
  if (GA) gatherKeys(F, a, GA);
  if (m.plan && a.blows.length) {
    m.plan(F, a);
    a.blows.forEach((b, i) => { b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : t0); });
  }
  // (2026-12-11) the user: "it is a little weird when the boss flies up to one of the characters and then attacks a different
  // one". An enemy's blow at its body's reach that lands on someone else within 0.3 s of the one before (a sweep, a
  // splash): the whole move is struck from one place that reaches them all (as the Road Ogre's Wide Swing, View.plantAt),
  // not from in front of the first while the others are hit from there
  // (2026-12-11, the user) "when its a party hit move unless its physical contact with body its probably better to stay in
  // one spot and just turn the body to target ... I don't really like it when it teleports": any enemy melee move on more
  // than one of them is a.multi, and View.strikeAt keeps it in one place (m.walks: a move whose body goes to each in turn)
  if (actor.side === 'enemy' && !m.ranged && !m.planted && ((m.wild && m.walks) || new Set(a.blows.map(b => b.tgt).filter(Boolean)).size > 1)) a.multi = true;
  // (v0.28.0) a key string (m.string, Coup): the first blow takes the keys, from its moment on, and the blows after
  // it wait until the time runs out (or come sooner, when the last key is pressed). The keys: from Q W E R, never
  // the same twice running, drawn from the seed and the moment like a keyed move's.
  if (m.string && target) {
    const w = markWorth(F, spendableMarks(m, target)), n = Math.min(STR_MAX, STR_MIN + Math.ceil(w / 2)), T = Math.min(STR_TMAX, STR_T0 + STR_PER * n), b0 = a.blows[0];
    const kr = makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 5, 40503)) >>> 0), keys = [];
    for (let i = 0; i < n; i++) { const pick = QWER.filter(k => k !== keys[i - 1]); keys.push(pick[Math.floor(kr() * pick.length)]); }
    a.str = { keys, i: 0, wrong: 0, at: [], bad: null, t0: t0 + b0.def.at, T, worth: w };
    a.strMul = 1;
    for (const q of a.blows) q.L += T;
    b0.open = a.str.t0;
  }
  if (m.opens) { actor.open = true; fightPlates(actor); }
  if (m.fromStance) actor.stance = null;
  F.phase = 'act';
  if (!a.blows.length) { a.done = true; if (!isFinite(a.endT)) a.endT = t0 + a.move.end; }          // (area 5: the move as it was worked out, m is what's on paper. A move that missed was cut off early)
  fightEmit(F, 'act', { act: a });
}

// (2026-12-22) A shot let go by hand still has to get there: it does its damage as it arrives, not as she lets go. fly: how
// long it is in the air (seconds; a plain arrow takes 0.05, ARROW_FLY in js/partyfx.js). Let go early, it leaves in time to
// land on the beat, as before.
const blowFly = b => (b.input !== 'hold' ? 0 : b.def.fly != null ? b.def.fly : b.def.arrow && !b.def.rain ? 0.05 : 0);
const blowHitT = b => (b.pressT != null && b.input === 'hold' ? Math.max(b.L, b.pressT + blowFly(b)) : b.L);
function fightUpdate(F) {
  // (plan 56) an entrance that strikes: ARRIVE[kind].hit = { at, dmg }. At that second of its entrance the hero nearest it
  // takes dmg (never his last point), shown by ARRIVE[kind].onHit (event 'arriveHit'). No entrance (Reduced motion), no blow.
  if (F.arrive) for (const u of F.units) {
    const H = typeof ARRIVE !== 'undefined' && ARRIVE[u.kind] && ARRIVE[u.kind].hit, s = F.arrive[u.id];
    if (!H || s == null || u.arrHit || F.t < s + H.at) continue;
    u.arrHit = true;
    const L = F.living('hero'), h = L.length ? L.reduce((b, q) => (Math.abs(q.x - u.x) < Math.abs(b.x - u.x) ? q : b)) : null;
    if (h) { const dmg = Math.max(0, Math.min(H.dmg, h.hp - 1)); h.hp -= dmg; F.stats.taken += dmg; fightEmit(F, 'arriveHit', { unit: h, by: u, dmg }); }
  }
  if (F.phase === 'act') {
    const a = F.act;
    if (a.turnAt && F.t >= a.turnAt) { a.turnAt = 0; if (a.target.side === a.actor.side) a.target = F.living('enemy')[0] || a.target; }          // (Hearthguard's extra hit, fightLand)
    if (a.pc && !a.pc.done && F.t >= a.pc.t0 + a.pc.T) { a.pc.done = true; a.pc.end = a.pc.t0 + a.pc.T; }          // (v0.74.0) the string's time is up
    while (!a.done) {
      const b = a.blows[a.bi];
      if (b.input === 'auto' && F.t >= b.L) { b.grade = fightAutoGrade(a, b); fightResolve(F, a, b); }
      else if (b.input === 'string' && !b.grade && F.t >= b.L) {
        // the time is up short of the end: the finish lands weaker, by the share of keys pressed
        const S = a.str; a.strMul = STR_FLOOR + STR_PART * S.i / S.keys.length; b.grade = S.i ? 'good' : 'miss'; fightResolve(F, a, b);
      }
      else if (b.grade && F.t >= blowHitT(b)) fightResolve(F, a, b);
      // (plan 17, charge to perfect) held past a notch's late window: overdrawn (b.over, when the time came), a miss
      else if (!b.grade && b.def.notch != null && F.t >= b.L + F.win.late * TAUT_K * F.mods.glassTight * (1 + (modsOf(F, a.actor).tautMore || 0)) + F.hold) { b.grade = 'miss'; if (b.holdT !== null) b.over = F.t; fightResolve(F, a, b); }
      else if (!b.grade && F.t >= b.L + F.win.late * (a.canary && b.input === 'guard' ? 2 : 1) + F.hold) { b.grade = 'miss'; fightResolve(F, a, b); }
      else break;
    }
    if (a.done && F.t >= a.endT) fightEndAction(F);
  // (v0.20.0) a script (the master's lessons, js/lessons.js) can hold the fight between turns
  } else if (F.phase === 'gap' && F.t >= F.gapT && !(F.script && F.script.hold(F)) && !(typeof Coach !== 'undefined' && Coach.holds(F)) && !fightTurnFx(F)) fightNextTurn(F);          // (v0.59.0) a member's first lesson holds it
}

function fightHurt(F, u, dmg) {
  if (F.drill && !u.down) dmg = Math.min(dmg, Math.max(0, u.hp - 1));
  u.hp0 = Math.max(0, u.hp);          // (what was there to lose: the most a blow is said to have done, js/howclose.js)
  // (2026-12-23) one missed block never knocks out a fighter who was at full health: about 60 enemy moves could, for a party a level or two early
  if (u.side === 'hero' && !u.down && u.hp > 1 && u.hp >= u.hpMax * 0.98 && dmg >= u.hp) dmg = u.hp - 1;
  if (F.act && F.act.upRescued === u && dmg >= u.hp && u.hp > 0) { u.hp = 1; return; }
  // (v0.27.0, Second Wind: once a fight a hero stands through the blow that would fell them)
  if (F.mods.lastStand && u.side === 'hero' && !u.stood && dmg > 0 && u.hp > 1 && u.hp - dmg <= 0) { u.stood = true; u.hp = 1; fightEmit(F, 'stand', { unit: u }); fightBoon(F, u, 'lastStand'); return; }
  // (plan 44, His Coin) once a fight: it goes up for whoever would fall. Heads, they stay on 1 HP (its own dice: F.coinRng)
  if (F.mods.coinFlip && !F.flipped && u.side === 'hero' && !u.down && dmg > 0 && u.hp - dmg <= 0 && !(u.fx && u.fx.revive)) {
    const heads = F.flipped = F.coinRng() < 0.5 ? 'heads' : 'tails';
    fightBoon(F, u, 'coinFlip'); fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'flip', heads: heads === 'heads' });
    if (heads === 'heads') { u.hp = 1; return; }          // (no 'stand' event: that one shows Second Wind's name and takes its halo)
  }
  if (u.side === 'hero' && !u.down && dmg > 0 && u.hp > 0 && u.hp - dmg <= 0 && !(u.fx && u.fx.revive) && upStand(F, u)) return;          // Not Done Yet
  // (plan 37, Last Ember) once a run: the last fighter standing would fall, and everyone gets back up at half HP
  if (F.mods.lastEmber && !F.emberUsed && u.side === 'hero' && !u.down && dmg >= u.hp && !F.living('hero').some(q => q !== u)) {
    F.emberUsed = true;
    for (const h of F.units) if (h.side === 'hero') { const was = h.down; h.down = false; h.hp = Math.max(1, Math.round(h.hpMax / 2)); h.fx = {}; if (was) { h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; fightEmit(F, 'boonRise', { unit: h, heal: h.hp }); } }
    fightBoon(F, null, 'lastEmber'); return;
  }
  if (u.side === 'hero' && dmg > 0) fightKindleGain(F, u, KINDLE_HURT * Math.min(dmg, u.hp) / u.hpMax);          // (v0.52.0)
  const hp0 = u.hp;
  if (u.side === 'enemy' && typeof anyEnemyHurt === 'function') anyEnemyHurt(F, u, dmg);          // (2026-12-15, Aftershock, Spare Change: js/boons-any.js)
  if (u.cyl && u.cyl.open) u.cyl.hurt += dmg;          // (plan 44, Six-Shot) how well they used his reload
  u.hp = Math.max(u.minHp || 0, u.hp - dmg);         // (minHp: a sparring partner that can't fall yet, v0.20.0)
  if (u.side === 'hero' && u.hp > 0) qnHurt(F, u, hp0 - u.hp);          // (plan 49)
  if (u.side === 'hero' && u.hp > 0) sigHurt(F, u, hp0);          // (plan 35, Cinder Reliquary)
  // (plan 37, Last Light) the first drop below a third of HP in a fight fills the ultimate ring partway at once
  if (u.side === 'hero' && u.hp > 0 && u.hp < u.hpMax / 3 && hp0 >= u.hpMax / 3 && !u.lowRang && F.odOn && modsOf(F, u).lowRing) {
    u.lowRang = true; u.od = Math.min(OD_MAX, u.od + OD_MAX * modsOf(F, u).lowRing); fightBoon(F, u, 'lowRing'); if (u.od >= OD_MAX) fightEmit(F, 'odFull', { unit: u });
  }
  // (2026-12-15, the general boons: js/boons-any.js) Tight Spot, Untouched, Wake-Up Call, Payback
  if (u.side === 'hero' && u.hp > 0 && u.hp < u.hpMax / 2 && hp0 >= u.hpMax / 2 && !u.caught && modsOf(F, u).tightSpot) { u.caught = true; fightAfflict(F, u, 'protect', { n: modsOf(F, u).tightSpot }); fightAfflict(F, u, 'shell', { n: modsOf(F, u).tightSpot }); fightBoon(F, u, 'tightSpot'); }
  if (u.side === 'hero' && hp0 > u.hp) { u.calm = 0; if (!u.woke && modsOf(F, u).wakeFocus) { u.woke = true; if (u.hp > 0) { fightGain(u, modsOf(F, u).wakeFocus); fightBoon(F, u, 'wakeFocus'); } } }          // (Untouched, Wake-Up Call)
  if (u.side === 'hero' && u.hp > 0 && hp0 > u.hp && modsOf(F, u).payback) u.paid = modsOf(F, u).payback;
  if (u.side === 'hero' && hp0 > u.hp) { upHurt(F, u, hp0); upGotYou(F, u, hp0); }          // (plan 70, On My Way; plan 91, I've Got You)
  // (fellBroken: it went down while broken, which doubles its better drops: items.js)
  // (2026-12-15, Phoenix Feather) once a fight, whoever holds it pulls a fallen fighter back up (as Revive does)
  if (u.hp <= 0 && !u.down && u.side === 'hero' && !(u.fx && u.fx.revive)) {
    const sv = F.living('hero').find(h => h !== u && !h.phoenixUsed && modsOf(F, h).phoenix);
    if (sv) { sv.phoenixUsed = true; fightCleanse(u); u.hp = Math.max(1, Math.round(u.hpMax * modsOf(F, sv).phoenix)); fightEmit(F, 'fxEnd', { unit: u, id: 'revive', how: 'rise', heal: u.hp }); fightBoon(F, sv, 'phoenix'); return; }
  }
  // (v0.31.0) Revive: it gets straight back up, once
  if (u.hp <= 0 && !u.down && u.fx && u.fx.revive) { delete u.fx.revive; fightCleanse(u); u.hp = Math.max(1, Math.round(u.hpMax * FX.revive.hp)); fightEmit(F, 'fxEnd', { unit: u, id: 'revive', how: 'rise', heal: u.hp }); return; }
  if (u.hp <= 0 && !u.down) {
    u.down = true; u.fellBroken = !!u.broken; u.fx = {}; u.upOn = false; u.braceFell = !!u.brace;          // (plan 91: a turn that was going on is over too. braceFell: Sentry's Coat ends here)
    if (u.ink.length) inkOff(F, u, u.ink, 'fell');          // (plan 44)
    if (KITS[u.kind].onFall) KITS[u.kind].onFall(F, u);          // (plan 44, Six-Shot) what he lifted goes back
    if (u.side === 'enemy' && KITS[u.kind].mends) fightWards(F);          // (plan 18, stranger) a lamp out: is he still warded?
    if (u.side === 'hero') { u.kindled = 0; for (const h of F.living('hero')) fightKindleGain(F, h, KINDLE_FALL); }
    if (u.side === 'hero' && typeof anyHeroFell === 'function') anyHeroFell(F, u);          // (2026-12-15, Final Act)          // (v0.52.0) the others take it to heart
    // (v0.27.1, Grief into Fire: the others take up the fight)
    if (u.side === 'hero' && (F.mods.fallFocus || F.mods.fallMul)) { F.fallen = (F.fallen || 0) + 1; for (const h of F.living('hero')) fightGain(h, F.mods.fallFocus); }
  }
}
function fightHitRefund(a, amount) {
  // Basic attacks and ultimates retain their regular crit rewards.
  if (a.focusSpent != null) {
    const floor = a.move.kind === 'cast' ? 1 : 0;
    amount = Math.min(amount, a.focusSpent - floor - (a.hitRefund || 0));
  }
  if (amount <= 0) return false;
  a.hitRefund = (a.hitRefund || 0) + amount;
  fightGain(a.actor, amount);
  return true;
}
const fightGain = (u, n) => { if (u.side === 'hero') u.focus = Math.min(FOCUS_MAX, u.focus + n); };

// (v0.62.0) The ultimate's gauge, filled in a way the player picks for each fighter (FFX's Overdrive modes). The user:
// "i think giving the ultimate a toggle-able charge method could be cool, like FFX", after "why use other focus spenders
// when you can just use your ulti?". So the ultimate costs no Focus: Focus is for skills. Each fighter starts with one
// mode (the first in OD_KITS) and learns the others by doing what they count, OD_LEARN times, in any mode (Bank.od).
// Kindle already fills from being hurt, clean blocks and an ally falling, so those (FFX's Stoic, Rook, Avenger) are not
// here. The gauge carries over from fight to fight in a run (Run keeps it), as FFX's does.
const OD_MAX = 100;
const OD_MODES = {
  warrior:   { name: 'Warrior',   short: 'Fills on each hit landed. Clean hits fill the most.' },
  slayer:    { name: 'Slayer',    short: 'Fills on each enemy this fighter defeats.' },
  ally:      { name: 'Ally',      short: 'Fills slightly on each turn taken.' },
  echo:      { name: 'Echo',      short: 'Fills when an Echo is used, and when a spell is cast with every key in time.' },
  tactician: { name: 'Tactician', short: 'Fills when this fighter gives an enemy a bad effect, pushes its turn back, or breaks its plates.' },
  dancer:    { name: 'Dancer',    short: 'Fills on each dodge in time (Shift).' },
  finisher:  { name: 'Finisher',  short: 'Fills for each Mark a finisher spends. Golden Marks fill twice as much.' },
  daredevil: { name: 'Daredevil', short: 'Fills by a large amount on each turn started under half HP.' },
  marksman:  { name: 'Marksman',  short: 'Fills on critical hits, and on each enemy this fighter defeats.' },
  healer:    { name: 'Healer',    short: 'Fills with the amount of HP healed.' },
  comrade:   { name: 'Comrade',   short: 'Fills when allies take damage.' },
  victor:    { name: 'Victor',    short: 'Fills when the party wins a fight.' },
};
// each fighter's modes: the first they know from the start; the others are learned
const OD_KITS = { hero: ['warrior', 'slayer', 'ally'], mage: ['echo', 'tactician', 'ally'], duelist: ['dancer', 'finisher', 'daredevil'], archer: ['marksman', 'slayer', 'tactician'], healer: ['healer', 'comrade', 'victor'] };
// how many times they must do it to learn the mode (counted whatever mode they are in)
const OD_LEARN = { slayer: 20, ally: 60, tactician: 20, finisher: 40, daredevil: 12, comrade: 30, victor: 12 };
// how much each thing fills (out of OD_MAX)
// (tuned on bot fights, tools: about a third of the gauge a fight in the usual modes, so an ultimate every two or three
// fights of a run; the gauge keeps what is left over)
const OD_GAIN = { clean: 4, good: 2.5, miss: 1, warriorUltCap: 24, kill: 30, turn: 6, echoSpend: 15, echoCast: 8, status: 22, dodge: 16, mark: 10, lowTurn: 16, crit: 12, shot: 20, heal: 100, healCap: 35, hurt: 80, hurtCap: 25, win: 25, breakBy: 15, breakAll: 8, fall: 5, block: 2 };
// what is saved (Bank.story.od): pick, each fighter's mode; n, how many times each fighter has done what each mode counts
const odSaved = () => (typeof Bank !== 'undefined' && Bank.story ? (Bank.story.od = Bank.story.od || { pick: {}, n: {} }) : { pick: {}, n: {} });
const odDone = (kind, mode) => odSaved().n[kind + ':' + mode] || 0;
const odKnown = (kind, mode) => !!OD_KITS[kind] && (OD_KITS[kind][0] === mode || (OD_KITS[kind].includes(mode) && odDone(kind, mode) >= (OD_LEARN[mode] || 0)));
const odModeOf = kind => { const p = odSaved().pick[kind]; return p && odKnown(kind, p) ? p : (OD_KITS[kind] || [null])[0]; };
// after a fight: what each did, added up; returns the modes learned just now ([kind, mode])
function odLearn(F) {
  if (!F || F.odBanked || !F.odCount) return []; F.odBanked = true;
  const S = odSaved(), got = [];
  for (const key in F.odCount) {
    const [kind, mode] = key.split(':'); if (!OD_KITS[kind] || !OD_KITS[kind].includes(mode)) continue;
    const was = odKnown(kind, mode); S.n[key] = (S.n[key] || 0) + F.odCount[key];
    if (!was && odKnown(kind, mode)) got.push([kind, mode]);
  }
  return got;
}
const fightUltReady = (F, u) => (F.odOn && u.side === 'hero' ? u.od >= OD_MAX : u.focus >= F.costOf(MOVES[KITS[u.kind].ult], u));
// a fighter did what a mode counts: tallied toward learning it, and it fills their gauge if it is their mode
function fightOd(F, u, mode, n, count = 1) {
  if (!u || u.side !== 'hero' || !(n > 0)) return;
  if (F.odCount) F.odCount[u.kind + ':' + mode] = (F.odCount[u.kind + ':' + mode] || 0) + count;
  if (!F.odOn || u.odMode !== mode || u.down || u.od >= OD_MAX) return;
  // Only direct Warrior refunds share this action's cap. Count every hit for learning,
  // apply rate bonuses afterwards and keep Break and kill awards independent.
  const a = F.act;
  if (mode === 'warrior' && a && a.actor === u && (a.move.ult || a.move.pair || a.move.team)) {
    n = Math.min(n, OD_GAIN.warriorUltCap - (a.odWarrior || 0));
    if (n <= 0) return;
    a.odWarrior = (a.odWarrior || 0) + n;
  }
  u.od = Math.min(OD_MAX, u.od + n * (1 + (modsOf(F, u).odRate || 0)));
  if (u.od >= OD_MAX) fightEmit(F, 'odFull', { unit: u });
}
// (2026-12-23) in any mode: breaking or beating an enemy fills everyone's ring a little, and a clean block that fighter's own. Fights
// that end quickly gave a tenth of a ring or less, so the ultimates hardly came up between bosses
function fightOdAny(F, u, n) {
  if (!F.odOn || !u || u.side !== 'hero' || u.down || !(n > 0) || u.od >= OD_MAX) return;
  u.od = Math.min(OD_MAX, u.od + n * (1 + (modsOf(F, u).odRate || 0))); if (u.od >= OD_MAX) fightEmit(F, 'odFull', { unit: u });
}
function fightOdBreak(F, foe, by) { if (foe.side === 'enemy') for (const h of F.living('hero')) fightOdAny(F, h, h === by ? OD_GAIN.breakBy : OD_GAIN.breakAll); }
// what one blow did, for the gauges
function fightOdLand(F, a, b, o) {
  const m = a.move, G = OD_GAIN;
  if (o.attacking && a.actor.side === 'hero') {
    const u = a.actor;
    if (o.dmg > 0) fightOd(F, u, 'warrior', o.g === 'clean' ? G.clean : o.g === 'good' ? G.good : G.miss);
    if (o.crit) fightOd(F, u, 'marksman', G.crit);
    if (o.reaped) fightOd(F, u, 'finisher', G.mark * (o.reaped + (o.reapedGold || 0)), o.reaped);
    if (o.bled) fightOd(F, u, 'tactician', G.status);
    if (o.exposed) fightOd(F, u, 'tactician', G.status);
    if (o.tempo && o.tempo.unit && o.tempo.unit.side === 'enemy' && ['freeze', 'push', 'slow'].includes(o.tempo.kind) && o.tempo.n > 0) fightOd(F, u, 'tactician', G.status);
    if (o.sunder > 0) fightOd(F, u, 'tactician', G.status / 2 * o.sunder, o.sunder);
    const healed = (o.heal > 0 && a.target.side === 'hero' ? [{ unit: a.target, heal: o.heal }] : []).concat(o.heals || []);
    // (2026-12-23) not from an ultimate, and 50 at most from one move: Daybreak on a hurt party filled its own ring again before it was over
    if (m.ult) { if (F.odCount) F.odCount[u.kind + ':healer'] = (F.odCount[u.kind + ':healer'] || 0) + healed.filter(h => h.heal > 0).length; }
    else for (const h of healed) if (h.heal > 0) { const n = Math.min(G.healCap, h.heal / h.unit.hpMax * G.heal, 50 - (a.odHeal || 0)); if (n > 0) { a.odHeal = (a.odHeal || 0) + n; fightOd(F, u, 'healer', n); } }
  }
  // a dodge in time
  if (!o.attacking && a.target.side === 'hero' && b.key === 'dodge' && (o.g === 'clean' || o.g === 'good')) fightOd(F, a.target, 'dancer', G.dodge);
  // one of the party hurt: the others' Comrade
  if (!o.attacking && a.target.side === 'hero' && o.dmg > 0) for (const h of F.living('hero')) if (h !== a.target) fightOd(F, h, 'comrade', Math.min(G.hurtCap, o.dmg / a.target.hpMax * G.hurt));
  // enemies this blow brought down (a counter's too): Slayer and Marksman for whoever did it
  const by = o.attacking ? a.actor : a.target, hit = o.attacking ? [a.target].concat((o.splash || []).map(s => s.unit)) : [a.actor];
  for (const e of hit) if (e.side === 'enemy' && e.down && !e.odDown) { e.odDown = true; for (const h of F.living('hero')) fightOdAny(F, h, G.fall); fightOd(F, by, 'slayer', G.kill); fightOd(F, by, 'marksman', G.shot); }
}
// the fight is won: Victor, for everyone in the party (the bench too)
function fightOdWin(F) { for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero') fightOd(F, h, 'victor', OD_GAIN.win); }

// (v0.52.0, plan 15) Kindle: each hero's gauge (u.kin, 0 to KINDLE_MAX) fills from damage taken (all their health's
// worth: KINDLE_HURT), perfect guards and allies falling. Full, it kindles them as their next turn comes, for
// KINDLE_TURNS of their turns (u.kindled counts them down). Only once it is unlocked (F.kindle: Bank.story.kindle).
const KINDLE_MAX = 100, KINDLE_TURNS = 3, KINDLE_HURT = 120, KINDLE_GUARD = 6, KINDLE_FALL = 25;
// each fighter's Kindle: mul, their blows hit harder; the rest are read where they act
// (tones: the colours of their flare, light to dark; says: their line as it starts)
const KINDLE = {
  hero:    { mul: 1.3, burn: true, tones: ['#fff6dc', '#ffb04a', '#e0502a'], says: 'Not yet.' },
  mage:    { mul: 1.25, free: true, tones: ['#ffffff', '#ffc4e4', '#d868a8'], says: 'Okay. Okay! My turn.' },
  archer:  { pierce: 0.5, lone: 1.3, tones: ['#ffffff', '#d8f8c0', '#6ab83a'], says: "Now I'm awake." },
  duelist: { mark: 1, tones: ['#ffffff', '#e2ccff', '#9a58f0'], says: 'Ah. There it is.' },
  healer:  { party: true, tones: ['#ffffff', '#ffe9a8', '#e89a28'], says: 'Everyone, behind me.' },
};
const KINDLE_SAYS = { hero: '30% more damage, and clean hits Burn', mage: '25% more damage, and spells cost no Focus', archer: 'arrows also hit every other enemy for half damage, or deal 30% more to a lone enemy', duelist: 'each clean cut leaves 1 more Mark', healer: 'Mending Light heals everyone' };
// the same in a few words, for the moment it happens
const KINDLE_DOES = { hero: '30% more damage, and clean hits Burn', mage: '25% more damage, and spells cost no Focus', archer: 'arrows hit every enemy, or deal 30% more to a lone enemy', duelist: 'each clean cut leaves 1 more Mark', healer: 'Mending Light heals everyone' };
const kindleSays = k => 'Fills on damage taken, clean blocks and fallen allies. When full, for three turns: ' + (KINDLE_SAYS[k] || 'more damage') + '.';
const fightKin = u => (u.kindled && KINDLE[u.kind]) || null;
// (2026-12-23) how much harder a kindled fighter hits. The archer's arrows went on to every other enemy, which did nothing against a boss on its own
const fightKinMul = (F, u) => { const k = fightKin(u); return !k ? 1 : (k.mul || 1) * (k.lone && F.living('enemy').length === 1 ? k.lone : 1); };
function fightKindleGain(F, u, n) {
  if (!F.kindle || u.side !== 'hero' || u.down || u.kindled || !(n > 0)) return;
  const was = u.kin || 0; u.kin = Math.min(KINDLE_MAX, was + n);
  if (was < KINDLE_MAX && u.kin >= KINDLE_MAX) fightEmit(F, 'kinFull', { unit: u });
}

// What a blow does before timing, crits and a break: each half of its scaling against its own defence,
// times the element (a move's el against the target kit's weak and resist lists).
// d: { str, mag } scalings (a blow of a move, or the counter); m: its move, for the element.
const upByNature = (to, d, m) => { const w = to.upWeakAll; to.upWeakAll = false; const x = fightElement(to, d, m); to.upWeakAll = w; return x; };          // (plan 91: what it is by itself, for the Archive)
function fightElement(to, d, m) {
  const el = d.el || (m && m.el), K = KITS[to.kind];
  if (el && to.studied && to.upWeakAll) return ELEMENT.weak;          // (plan 91, Every Weak Spot)
  return !el ? 1 : (K.weak || []).includes(el) ? ELEMENT.weak : (K.resist || []).includes(el) ? ELEMENT.resist : 1;
}
// (plan 16, Frozen Bearer) A dark blade (a kit's darkBlade: { floor, from, melt }): while u.dark is set it can't fall
// below floor of its health (minHp). At from of its health or under, the hero's fire landing in time on it lights the
// blade (fightResolve): it can fall again, melt takes its plates away, and its kit's AI starts its last phase.
function fightDark(u) { const D = KITS[u.kind].darkBlade; u.dark = { from: D.from }; u.minHp = Math.ceil(u.hpMax * D.floor); }
function fightLight(F, u, by) {
  const D = KITS[u.kind].darkBlade;
  u.dark = null; u.minHp = 0;
  if (D.melt && u.plates) { u.plates = 0; fightPlates(u); }
  fightEmit(F, 'lit', { unit: u, by });
}
// (plan 18, stranger) His lamps (a kit's ward: { by, k }): while any lamp of that kind is lit he takes k of every
// blow (u.lampWard, read by fightDamage). Kept up to date as lamps fall or are lit again.
function fightWards(F) {
  for (const u of F.units) { const W = KITS[u.kind].ward; if (W) u.lampWard = F.units.some(q => q.kind === W.by && q.side === u.side && !q.down) ? W.k : 1; }
}
// (plan 18, stranger) what his moves leave behind as they end: a lamp's mend (move mend: that share of his health), the
// fallen lamps lit again (move relight), every lamp spent (move spend), one of the party called off the stage (a
// callOut blow taken: swapped with whoever is fittest on the bench, or stunned with nobody there), and at the share of
// his health his kit yields at, the end: he stops, and his lamps go out with him (u.yielded).
function fightStrangerEnd(F, a) {
  const u = a.actor, m = a.move;
  if (m.mend) { const K = KITS[u.kind], b = F.living(u.side).find(q => q.kind === K.mends); if (b && b.hp < b.hpMax) { const n = Math.min(b.hpMax - b.hp, Math.round(m.mend * b.hpMax)); b.hp += n; fightEmit(F, 'heal', { unit: b, heal: n, mend: u }); } }
  if (m.relight) {
    for (const q of F.units) if (q.kind === m.relight && q.down && !q.spent) { q.down = false; q.hp = Math.round(q.hpMax * 0.6); q.stag = 0; q.broken = false; q.fx = {}; q.next = F.now + 100 / q.spd * 0.6; fightEmit(F, 'relit', { unit: q, by: u }); }
    fightWards(F);
  }
  if (m.spend) { for (const q of F.units) if (q.kind === m.spend && !q.down) { q.hp = 0; q.down = true; q.spent = true; q.fx = {}; fightEmit(F, 'spent', { unit: q }); } fightWards(F); }
  if (a.callOut && !a.callOut.down && a.callOut.side === 'hero') {
    const out = a.callOut, inn = (F.bench || []).filter(q => !q.down && q.hp > 0).sort((p, q) => q.hp / q.hpMax - p.hp / p.hpMax)[0], i = F.units.indexOf(out);
    if (inn && out.kind !== 'hero' && i >= 0) {
      const bi = F.bench.indexOf(inn);
      inn.id = out.id; inn.x = out.x; inn.y = out.y; F.units[i] = inn; F.bench[bi] = out; out.id = -1;
      inn.next = Math.max(F.now, out.next) + 100 / inn.spd * 0.3; inn.brace = false;
      fightEmit(F, 'swap', { out, inn, acting: false, slot: i, called: true });
    } else fightAfflict(F, out, 'stun', { n: 1, by: u });
  }
  for (const q of F.units) if (q.side === 'enemy' && !q.down && KITS[q.kind].yields && q.minHp && q.hp <= q.minHp && !(KITS[q.kind].holds && !(q.mem && q.mem.formed && q.mem.formDone))) {          // (plan 53, the master: holds, he stays at his floor until his last move is done)
    q.down = true; q.yielded = true;
    for (const o of F.units) if (o.side === 'enemy' && !o.down) { o.down = true; o.spent = true; o.hp = 0; }
    fightEmit(F, 'yield', { unit: q });
  }
}
// A plated fighter's Plate follows its whole plates (none while they are lifted open).
function fightPlates(u) { if (u.platesMax) u.st.plate = u.open ? 0 : u.plates * u.plateEach; }
// The Plate a fighter has now (none while it is broken).
const fightPlate = u => (u.broken ? 0 : u.st.plate || 0);
// What a blow takes off the target. mul: everything that multiplies it (timing, crit, break, spread, a
// boon). The target's Plate comes off the physical half after that; at least 1 always gets through.
// The menu's forecast calls this too, so what it says is what lands.
// (v0.79.0) The user: "basic attack should be cut by 20%", for everyone. With the basic chain as strong as it was,
// spending Focus on a skill beat it by only a few percent; at 0.8, Basic then Heartfire beats basic-only by ~30%.
const BASIC_MUL = 0.8;
// (plan 44, Six-Shot) a kit with rounds (js/foes/sixshot-moves.js) has a cylinder, u.cyl. While he reloads it (u.cyl.open)
// he takes CYL_HURT the damage, and his stagger bar fills CYL_STAG as fast
const CYL_HURT = 1.5, CYL_STAG = 2, cylOpen = (u, k) => (u.cyl && u.cyl.open && !u.broken ? k : 1);
const fightBasicMul = (from, m) => { const K = from.side === 'hero' && KITS[from.kind]; return K && (m === MOVES[K.basic] || (K.bareBasic && m === MOVES[K.bareBasic])) ? BASIC_MUL : 1; };
// Area 4 onward: only the excess of a heavily boosted ultimate against
// an act boss sees diminishing returns. Charge timing, attack stats, marks,
// weaknesses and the move's own power stay outside this calculation.
// Vulnerable is applied inside fightDamage, so include it only for the ratio.
function ultimateStack(F, m, target, stack) {
  if (!m.ult || !(F.def?.area >= 4) || F.def.encounterTier === 'elite' ||
      target.side !== 'enemy' || !KITS[target.kind]?.boss) return stack;
  const total = stack * (fxHas(target, 'vuln') ? FX.vuln.mul : 1);
  return total > 4 ? stack * (4 + (total - 4) * 0.7) / total : stack;
}
function fightDamage(from, to, d, m, mul, K = DEF_K) {
  const amount = fightDirectDamage(from, to, d, m, mul, K);
  return d.teamFloor ? d.teamFloor.credit(to, amount) : amount;
}
// Compare All of Us lineups without running on-hit effects or consuming more random draws.
function fightDirectDamage(from, to, d, m, mul, K) {
  const A = from.st, T = to.st, k = DMG_K * fightElement(to, d, m) * mul * cylOpen(to, CYL_HURT) * (to.lampWard || 1) * fightBasicMul(from, m) * ((m && m.power) || 1), X = fxMul(from, to);          // (v0.80.0) m.power: one move's coefficient, to even out moves of the same cost          // (plan 18, stranger: lampWard, warded by his lamps)          // (X: Weak, Vulnerable, Protect, Shell)
  const phys = (d.str || 0) * A.str * K / (K + (d.noDef ? 0 : T.def)) * k * X.phys * fightAloft(to, d), mag = (d.mag || 0) * A.mag * K / (K + T.res) * k * X.mag;
  const cut = d.studiedCut && to.studied ? d.studiedCut : d.plateCut || 0;
  return Math.max(1, Math.round(Math.max(0, phys - fightPlate(to) * (1 - cut)) + mag));          // (plateCut: an arrow that goes through plate)
}
// (plan 16, Lantern Moth) a kit's aloft k: it hangs out of reach, so the physical part of a blow that isn't an arrow
// (d.arrow) takes only k of its damage, until it is broken and falls into reach
const fightAloft = (to, d) => { const K = KITS[to.kind]; return K && K.aloft && !d.arrow && !d.shaft && !to.broken && !(to.grounded > 0) ? K.aloft : 1; };
// (plan 16, Thing on the Roof) a kit's aloftStag: while it hangs out of reach, a physical blow that isn't an arrow fills
// its stagger gauge by the same share (arrows and spells bring it down). to.grounded: its turns on the floor after it
// was brought down (a kit's grounded), open to every blow; counted down as it acts.
const fightAloftStag = (to, d) => (KITS[to.kind] && KITS[to.kind].aloftStag && (d.str || 0) > (d.mag || 0) ? fightAloft(to, d) : 1);
// The spread of one blow: one number from the fight's spread dice, every blow, whatever came of it.
const fightSpread = F => 1 + SPREAD * (2 * F.spreadRng() - 1);

// Evened-out luck for crits (docs/plan/done/04, section 3). Plain dice are streaky: at 15% a player can go 60
// blows without a crit. Here each fighter keeps a tally, u.luck: every blow in time adds its chance, and
// every crit takes 1 away. The chance of a blow is its plain chance scaled by the tally: next to nothing
// just after a crit, climbing steadily until the next. The tally can't run away either way, so over a
// fight the share of crits is the chance asked for, whatever mix of clean and good presses made it up;
// but long dry spells can't happen, and back-to-back crits are rarer. A fight starts with the tally where
// it sits on average (LUCK_START), so the first blows are neither lucky nor unlucky.
// (tools/check.js prints the share and the longest dry spell.)
const LUCK_K = 1.4, LUCK_START = -0.3;
const critChance = (u, clean) => Math.min(CRIT_CAP, u.st.crit + (u.xp && !u.xp.fresh ? u.xp.crit : 0) + (clean ? CRIT_CLEAN : 0)) / 100;
// Does this blow crit? (A blow in time only: a missed press is never asked.)
// (v0.30.0) Does this physical blow miss the enemy? Evened-out like crits, on the enemy's own tally.
function fightEvade(F, u, clean) {
  const p = fightEva(F, u) * (clean ? EVA_CLEAN : 1) / 100;
  if (p <= 0) return false;
  if (u.evaLuck == null) u.evaLuck = LUCK_START;
  const miss = F.critRng() < clamp(LUCK_K * p * (1 + u.evaLuck), 0, 1);
  u.evaLuck += p - (miss ? 1 : 0);
  return miss;
}
function fightCrit(F, u, clean) {
  const p = critChance(u, clean);
  if (p <= 0) return false;
  const hit = F.critRng() < clamp(LUCK_K * p * (1 + u.luck), 0, 1);
  u.luck += p - (hit ? 1 : 0);
  return hit;
}

// ---------------------------------------------------------------- status effects
// (v0.31.0) The common statuses of the genre, after a look at Final Fantasy, Dragon Quest and Expedition 33 (the user:
// "go look up status effects in other games like ff, dragon quest, etc and get the most common effects and put them in
// this game and in the glossary so we can use them in the future"). Any side can give or take any of them: a blow
// carries inflict: { id, n } (on its target), a move's blow carries grant: { id, n } (on the ally it aims at, or the whole
// party with m.party). They live in u.fx[id] = { n, ... }. The older ones (Haste, Slow, Bleeding, Exposed, wards,
// blessings) keep their own fields. Every rule is decisive (no dice) except Confused, which uses evened-out luck.
//   Harmful: poison, burn (ticks), sleep, stun, frozen (lose turns), blind, silence, confused, paralyze, weak, vuln, doom.
//   Helpful: regen (heals), protect, shell (less damage), revive (back up once).
// A party member's blow inflicts on a press in time; an enemy's blow inflicts only if it is taken in full (a guard or a
// dodge in time stops it). n: the turns it lasts (doom: the count; revive: none).
const FX = {
  poison:   { bad: true, n: 3, tick: 0.05 },          // a share of its own max HP each turn, through any defence
  burn:     { bad: true, n: 3, tick: 0.25, cap: 3 },  // the burner's MAG (or STR, the higher) x this each turn; stacks, up to cap
  sleep:    { bad: true, n: 3, lose: true },          // loses its turns; a blow that lands wakes it
  stun:     { bad: true, n: 1, lose: true },          // loses its next turn
  frozen:   { bad: true, n: 2, lose: true, shatter: 1.5 },   // loses its turns; a physical blow shatters it, for more
  blind:    { bad: true, n: 3 },                      // its physical blows: a party member must press clean to land one;
                                                      // an enemy's are stopped by any guard in time
  silence:  { bad: true, n: 3 },                      // no spells or songs
  confused: { bad: true, n: 3, self: 0.5, p: 0.5 },   // half its turns (evened out) it hurts itself instead
  paralyze: { bad: true, n: 3, p: 0.35 },            // (2026-12-10, the user: "a % chance to make you not act during your turn")
                                                      // about one turn in three (evened out, as Confused) it can't move
  weak:     { bad: true, n: 3, mul: 0.7 },            // deals less damage
  vuln:     { bad: true, n: 3, mul: 1.3 },            // takes more damage
  doom:     { bad: true, n: 3, noCure: true },        // falls when the count runs out (bosses can't be doomed); can't be cured
  regen:    { n: 3, tick: 0.06 },                     // heals a share of its max HP each turn
  protect:  { n: 3, mul: 2 / 3 },                     // takes less physical damage
  shell:    { n: 3, mul: 2 / 3 },                     // takes less magic damage
  revive:   { n: 0, hp: 0.25 },                       // once: when it falls, it gets back up with this share of its HP
  frost:    { bad: true, n: 2, tight: 0.7 },          // (plan 16, Frozen Bearer) frost on the weapon: its own presses are judged in windows this size
};
const FX_BUSY = ['sleep', 'frozen', 'stun'];          // can't act, and can't guard
// How many of its coming turns it will lose as things stand (broken, or a status that takes turns), for the forecast
const fightLostAhead = u => Math.max(u.skip === true ? 1 : +u.skip || 0, ...FX_BUSY.map(id => (u.fx && u.fx[id] ? u.fx[id].n || 1 : 0)));

// Share one delay allowance across the opening, skills, gear and counters.
// A skipped turn isn't an action. Keep the delay already used until the foe acts.
const PUSH_CAP = 0.75, PUSH_ELITE = 0.50, PUSH_BOSS = 0.30;
function enemyTurnTier(u) {
  if (u.side !== 'enemy') return null;
  const k = KITS[u.kind] || {};
  if (k.boss || k.bossy || u.encounterTier === 'boss' ||
      (typeof ROAD_BOSS !== 'undefined' && ROAD_BOSS[u.kind])) return 'boss';
  if (k.elite || u.encounterTier === 'elite' ||
      (typeof ELITE_KIND !== 'undefined' && ELITE_KIND[u.kind])) return 'elite';
  return 'normal';
}
function pushLimit(u) {
  const tier = enemyTurnTier(u);
  return tier === 'boss' ? PUSH_BOSS : tier === 'elite' ? PUSH_ELITE : tier === 'normal' ? PUSH_CAP : 1;
}
// Only shorten the wait from the last lost Break turn to recovery. Heavy Fall
// still earns its full extra turn. Other skips and status effects use normal time.
function breakWait(u, skips) {
  const tier = u.broken && skips === 1 ? enemyTurnTier(u) : null;
  const recovery = tier === 'boss' ? (KITS[u.kind]?.breakRecovery ?? 0.70) : tier === 'elite' ? 0.85 : 1;
  return (100 / u.spd) * recovery;
}
function pushRes(u) {
  const limit = pushLimit(u);
  const scale = limit === PUSH_BOSS ? 0.5 : limit === PUSH_ELITE ? 0.75 : 1;
  return Math.min(scale, KITS[u.kind]?.pushRes ?? 1);
}
function pushShare(u, p, used = u.pushed || 0) {
  const res = pushRes(u);
  return Math.max(0, Math.min(p * res, Math.min(pushLimit(u), res) - used));
}
// Marlinspike tries to put its target just behind Simon. Submit it as
// a regular push so resistance, immunity and earlier delays still matter.
function tiePush(target, actorNext, targetNext) {
  return Math.max(0, Math.min(1, (actorNext + 0.01 - targetNext) * target.spd / 100));
}
function fightPush(F, u, p, kind = 'push') {
  const n = pushShare(u, p);
  u.next += (100 / u.spd) * n;
  u.pushed = (u.pushed || 0) + n;
  // A counter (e.g. the Boathook) lands before the attacker's next turn
  // has been scheduled. Carry that delay into the forecast and final clock.
  if (n && u.side === 'enemy' && F.act?.actor === u) F.act.pushed = (F.act.pushed || 0) + n;
  return { unit: u, kind, n, less: n < p - 1e-9, capped: n < p * pushRes(u) - 1e-9 };
}
const FX_OWN = ['weak', 'blind', 'silence', 'confused', 'frost'];   // change what it does: they count its actions (a lost turn counts)
// (plan 16, Frozen Bearer) how much smaller a press's windows are for its maker: frost on a party member's weapon
// shrinks the windows of their own presses (not their blocks); 1 for everything else
const FIRST_K = 1.8;          // (v0.59.1) how much wider a move's windows are on its first try
const fxTight = (a, b) => (b.input !== 'guard' && fxHas(a.actor, 'frost') ? FX.frost.tight : 1) * (a.first && b.input !== 'guard' ? FIRST_K : 1);
function fxActed(F, u) { if (u.fx) for (const id of FX_OWN) if (u.fx[id] && --u.fx[id].n <= 0) { delete u.fx[id]; fightEmit(F, 'fxEnd', { unit: u, id, how: 'over' }); } }
const fxHas = (u, id) => !!(u.fx && u.fx[id]);
const fxHelpless = u => FX_BUSY.some(id => fxHas(u, id));
// a spell (silence stops it): a cast, a song, or a move whose blows lean on MAG
const fxSpell = m => !!m && (m.kind === 'cast' || !!m.song || (m.blows || []).some(b => (b.mag || 0) > (b.str || 0)));
// Lay a status on u. o: { n, by (a unit) }. Returns what was laid, or null (immune, or down).
// (v0.87.4) Bosses and statuses (the user agreed 2026-12-10). A boss (kit boss: true, or bossy: true for the Rival and
// Sable, whose fights open their own way) can't be Doomed, put to Sleep or Confused; Stun and Frozen cost it one turn,
// then it can't be stunned or frozen again for its next two turns (u.lockGuard counts them down, fightNextTurn);
// Blind, Silence, Weak, Paralysis and Slow last half as long; Poison ticks half as hard. Each boss also has one immunity of its own
// (kit immune). Burn, Bleeding, Vulnerable, Marks, plates and stagger work in full.
const fightBossy = u => { const K = KITS[u.kind] || {}; return !!(K.boss || K.bossy || u.bossy); };
const BOSS_IMMUNE = ['doom', 'sleep', 'confused'], BOSS_HALF = ['blind', 'silence', 'weak', 'paralyze'], BOSS_LOCK = ['stun', 'frozen'], BOSS_LOCK_GUARD = 2;
// 'immune' is permanent. 'guard' covers temporary protection after a disabling effect.
function fxBlocked(u, id) {
  const K = KITS[u.kind] || {};
  if ((K.immune || []).includes(id)) return 'immune';
  if (id === 'stun' && u.stunGuard) return 'guard';
  if (!fightBossy(u) || !FX[id] || !FX[id].bad) return '';
  if (BOSS_IMMUNE.includes(id)) return 'immune';
  if (BOSS_LOCK.includes(id) && u.lockGuard > 0) return 'guard';
  return '';
}
// Resolve a move's alternative against the actual target, also used by the
// damage preview and Auto. Temporary protection never triggers a fallback.
const blowStatus = (inf, target) => inf?.fallback && fxBlocked(target, inf.id) === 'immune' ? inf.fallback : inf;
// (plan 44, Clean Page) the first bad effect on each fighter in a fight slides off
function pageClean(F, u) { if (!F.mods.cleanPage || u.pageUsed) return false; u.pageUsed = true; fightBoon(F, u, 'cleanPage'); return true; }
function fightAfflict(F, u, id, o = {}) {
  const D = FX[id], K = KITS[u.kind];
  if (!D || u.down) return null;
  const no = fxBlocked(u, id);
  if (no) { if (D.bad && (u.side === 'enemy' || no === 'guard')) fightEmit(F, 'fxBlocked', { unit: u, id, why: no }); return null; }
  if (o.by && D.bad && KITS[o.by.kind].spare === u.kind) return null;          // (plan 16, Bell Wardens) kit.spare: they never ring a harm onto the one they raised
  if (D.bad && u.side === 'hero' && pageClean(F, u)) return null;          // (plan 44, Clean Page)
  u.fx = u.fx || {};
  // Long Curse must not give a Doomed enemy more time to live.
  const boss = fightBossy(u) && D.bad, n0 = (o.n || D.n) + (D.bad && id !== 'doom' && u.side === 'enemy' && o.by && o.by.side === 'hero' ? modsOf(F, o.by).fxLonger || 0 : 0);          // (2026-12-15, Long Curse)
  const n = boss && BOSS_HALF.includes(id) ? Math.max(1, Math.ceil(n0 / 2)) : boss && BOSS_LOCK.includes(id) ? 1 : n0, by = o.by, old = u.fx[id];
  if (n0 > (o.n || D.n)) fightBoon(F, o.by, 'fxLonger');
  if (boss && BOSS_LOCK.includes(id)) u.lockGuard = 1 + BOSS_LOCK_GUARD;          // the lost turn, then two of its own
  let S;
  if (id === 'poison') S = { n, dmg: Math.max(1, Math.round(D.tick * u.hpMax * (boss ? 0.5 : 1))) };
  else if (id === 'regen') S = { n, heal: Math.max(1, Math.round(D.tick * u.hpMax)) };
  else if (id === 'burn') {          // (the tick: the burner's better of MAG and STR)
    const one = Math.max(1, Math.round(D.tick * (by ? Math.max(by.st.mag, by.st.str) : 10) * DMG_K * (1 - modsOf(F, u).burnLess))), cap = u.side === 'enemy' ? Math.max(D.cap, upParty(F, 'upStack')) : D.cap, k = o.k ? cap : Math.min(cap, (old ? old.k : 0) + 1);          // (o.k: as high as it goes)
    if (k > D.cap && by && (!old || old.k < k)) { const w = F.units.find(q => q.side === 'hero' && q.mods && q.mods.upStack); if (w) fightBoon(F, w, 'upStack'); }
    S = { n: Math.max(n, old ? old.n : 0), k, one: Math.max(one, old ? old.one : 0) }; S.dmg = S.one * S.k;
  }
  else if (id === 'doom') S = old ? old : { n };                       // a doom already counting isn't reset
  else S = { n: Math.max(n, old ? old.n : 0) };
  if (by) S.by = by.id;
  S.at = F.t;          // (v0.87.5) when, for curing the newest
  u.fx[id] = S;
  // A cleanse removes the status but the hero still gets a turn before another Stun.
  if (u.side === 'hero' && id === 'stun') u.stunGuard = true;
  if (id === 'regen') delete u.fx.poison; else if (id === 'poison') delete u.fx.regen;     // (they cancel, as in FF VII)
  if (!old && by && D.bad && u.side === 'enemy') fightOd(F, by, 'tactician', OD_GAIN.status);          // (v0.62.0)
  if (!old || id === 'burn') fightEmit(F, 'afflict', { unit: u, id, n: S.n, by, k: S.k });          // (a refresh says nothing; a burn says each stack)
  return S;
}
// (v0.31.2) The chance a hit of u's in time sets the target burning (a kit's burns: { base, per Heat point }), and the roll:
// evened out like crits (u.burnLuck), so a run of hits won't go long without one, or burn on every hit.
// (v0.31.3) times how strong the hit is (the user: "the stronger the move the stronger the chance"): its STR and MAG
// scalings together, against 1 for a plain hit, kept between BURN_POW.
const BURN_POW = [0.5, 3];
const burnPower = d => (d ? clamp((d.str || 0) + (d.mag || 0), BURN_POW[0], BURN_POW[1]) : 1);
const burnChance = (u, d) => { const B = KITS[u.kind].burns; return B ? Math.min(1, (B.base + B.per * (u.heat || 0)) * burnPower(d)) : 0; };
function fxBurnRoll(F, u, d) {
  const p = burnChance(u, d);
  if (p <= 0) return false;
  if (u.burnLuck == null) u.burnLuck = LUCK_START;
  const hit = F.fxRng() < clamp(LUCK_K * p * (1 + u.burnLuck), 0, 1);
  u.burnLuck += p - (hit ? 1 : 0);
  return hit;
}
// Clear the harmful ones (a cleansing mend), Slow and Bleeding with them.
// (v0.87.5, the user: "have the curing effects thing say the effects they cure ... a 'curable' tag") Curing takes off
// the bad effects that can be cured: every one but those marked noCure (Doom, and a boss's own: Encased, Gloom,
// Smother). last: only the newest of them (Mending Light, Tide Hymn), by when it was laid on (S.at, slowAt).
const fxCurable = id => id === 'slow' || id === 'bleed' || (!!FX[id] && FX[id].bad && !FX[id].noCure);
function fxNewest(u) {
  let best = null, at = -Infinity;
  for (const id in u.fx || {}) if (fxCurable(id) && (u.fx[id].at || 0) >= at) { best = id; at = u.fx[id].at || 0; }
  if (u.slow > 0 && (u.slowAt || 0) >= at) { best = 'slow'; at = u.slowAt || 0; }
  if (u.bleed && (u.bleed.at || 0) >= at) best = 'bleed';
  return best;
}
// Kindle can spread Mending Light. Check each recipient's Blessing separately.
function mendCleanse(a, b, h) {
  const full = b.def.blessedCure && h.bless > 0 && fightPresses(a).every(q => q.grade === 'clean');
  fightCleanse(h, b.def.cleanse === 'last' && !full);
}
function fightCleanse(u, last) {
  if (last) {
    const best = fxNewest(u);
    if (best === 'slow') u.slow = 0; else if (best === 'bleed') u.bleed = null; else if (best) delete u.fx[best];
    return best ? [best] : [];
  }
  const out = [];
  if (u.fx) for (const id in u.fx) if (fxCurable(id)) { delete u.fx[id]; out.push(id); }
  if (u.slow > 0) out.push('slow'); if (u.bleed) out.push('bleed');
  u.slow = 0; u.bleed = null; u.exposed = 0;
  return out;
}
// The multiplier the statuses put on a blow from `from` to `to`, for its physical and its magic half.
function fxMul(from, to) {
  const out = (fxHas(from, 'weak') ? FX.weak.mul : 1) * (fxHas(to, 'vuln') ? FX.vuln.mul : 1);
  return { phys: out * (fxHas(to, 'protect') ? FX.protect.mul : 1), mag: out * (fxHas(to, 'shell') ? FX.shell.mul : 1) };
}
// A blow landed on u for dmg (physical if phys): it wakes, and a frozen one shatters (for more). Returns the damage.
function fxStruck(F, u, dmg, phys, lulls) {          // (lulls: the blow lays Sleep itself, so it doesn't wake it)
  if (!u.fx || dmg <= 0) return dmg;
  if (u.fx.frozen && phys) { delete u.fx.frozen; dmg = Math.round(dmg * FX.frozen.shatter); fightEmit(F, 'fxEnd', { unit: u, id: 'frozen', how: 'shatter' }); }
  if (u.fx.sleep && !lulls) { delete u.fx.sleep; fightEmit(F, 'fxEnd', { unit: u, id: 'sleep', how: 'wake' }); }
  return dmg;
}
// As u's turn begins: the ticks (poison, burn, regen), doom's count, and the turns the timed ones have left. Returns
// 'lost' if it loses the turn (asleep, frozen, stunned, or hurting itself in confusion), 'down' if it fell, else ''.
function fxTurnStart(F, u) {
  const X = u.fx;
  if (!X) return '';
  const tick = (id, n) => { const by = X[id].by != null ? F.units[X[id].by] : null; fightHurt(F, u, n); if (u.side === 'enemy') F.stats.dealt += n; fightEmit(F, 'fxTick', { unit: u, id, dmg: n, by }); if (id === 'burn' && u.side === 'enemy') upFuel(F); };          // (upFuel: plan 91, More Fuel)
  if (X.poison) tick('poison', Math.min(u.hp, X.poison.dmg));
  if (!u.down && X.burn) tick('burn', Math.min(u.hp, X.burn.dmg));
  if (!u.down && X.regen) { const n = Math.min(u.hpMax - u.hp, X.regen.heal); u.hp += n; fightEmit(F, 'fxTick', { unit: u, id: 'regen', heal: n }); }
  if (!u.down && X.doom && --X.doom.n <= 0) { delete X.doom; fightEmit(F, 'fxEnd', { unit: u, id: 'doom', how: 'fall' }); fightHurt(F, u, u.hp); }
  if (u.down) return 'down';
  // A damage tick can cross a phase threshold on the boss's own turn.
  if (fightPhaseMove(F, u, true)) fightPhaseCleanse(F, u);
  // what the turn is lost to (the first that holds it), before the turns tick down
  let lost = FX_BUSY.find(id => X[id]) || '';
  if (!lost && X.confused) {
    if (u.confLuck == null) u.confLuck = LUCK_START;
    const p = FX.confused.p, hit = F.fxRng() < clamp(LUCK_K * p * (1 + u.confLuck), 0, 1);
    u.confLuck += p - (hit ? 1 : 0);
    if (hit) {
      const n = fightDamage(u, u, { str: u.st.str >= u.st.mag ? FX.confused.self : 0, mag: u.st.mag > u.st.str ? FX.confused.self : 0 }, null, 1, F.K);
      fightHurt(F, u, n); if (u.side === 'enemy') F.stats.dealt += n;
      fightEmit(F, 'fxTick', { unit: u, id: 'confused', dmg: n });
      lost = 'confused';
    }
  }
  // (paralyze) its body locks up: the same evened-out luck as Confused, its own count, so a streak of lost turns is rare
  if (!lost && X.paralyze) {
    if (u.paraLuck == null) u.paraLuck = LUCK_START;
    const p = FX.paralyze.p, hit = F.fxRng() < clamp(LUCK_K * p * (1 + u.paraLuck), 0, 1);
    u.paraLuck += p - (hit ? 1 : 0);
    if (hit) lost = 'paralyze';
  }
  // the timed ones count down as its turns come (doom counted above; revive has no time; the ones that change what it
  // does count down as it finishes acting, fxActed, so each lasts that many of its actions)
  for (const id of Object.keys(X)) if (id !== 'doom' && id !== 'revive' && !FX_OWN.includes(id) && X[id] && --X[id].n <= 0) { delete X[id]; fightEmit(F, 'fxEnd', { unit: u, id, how: 'over' }); }
  if (u.down) return 'down';
  return lost;
}

// A blow lands: work out what it does from how it was answered.
// (v0.62.0) the party's counter together: each one's own counter times this, and the stagger it does times the other.
// (2026-12-11) they all strike together, in one slow-motion moment (View.partyCounter); the move's end waits
// PARTY_COUNTER_HOLD for its hold and their way home
const PARTY_COUNTER_K = 0.6, PARTY_COUNTER_STAG = 1.5, PARTY_COUNTER_HOLD = 0.2;
const SIX_MARKS = 6, SIX_HOLD = { gold: 0.8, any: 0.15 }, FIVE_HOLD = 0.4;          // (plan 70, Sixth Mark) how long a finisher with six Marks holds: all golden, or not
const CLEAN_STAND = 0.3;          // (2026-12-15) the hero's clean last blow: how long he holds the follow-through (see fightResolve)
// (plan 25 section 0, plan 27 step 6) STATIC, the Storm Ridge's rule (the fight's def.rule 'static', from its act).
// An enemy's storm move (the blow's or move's el 'storm', or any blow with no element from a kit with storm: true)
// that gets through, even half blocked, leaves Static on that fighter once (the move's static, default 1; u.static, up to STATIC_MAX). Each one makes
// storm blows hurt them STATIC_HURT more. At the most, a storm blow that isn't perfectly blocked also Stuns. A perfect
// block throws it back: all their Static leaps to the attacker as a bolt (STATIC_BOLT each, and stagger). A dodge in
// time keeps it off; the bench clears it (fightSwap).
const STATIC_MAX = 3, STATIC_HURT = 0.15, STATIC_BOLT = 40, STATIC_STAG = 6;
function fightStormy(F, a, b) {
  if (!F.def || F.def.rule !== 'static' || a.actor.side !== 'enemy') return false;
  const el = b.def.el || a.move.el;
  return !a.move.noStatic && (el === 'storm' || (!el && !!(KITS[a.actor.kind] || {}).storm));          // (noStatic: a wind move of a storm kit)
}
function fightResolve(F, a, b) {
  // (2026-12-15, Copy Step: js/boons-any.js) the copy takes this blow: a clean dodge, whatever was pressed. It starts no counter and
  // makes no new copy
  if (a.actor.side === 'enemy' && b.input === 'guard' && a.target && a.target.side === 'hero' && a.target.copy && !b.def.beat) {
    a.target.copy = false; b.grade = 'clean'; b.key = 'dodge'; b.copyTook = true;
    (F.sigQ = F.sigQ || []).push({ id: 'anyCopyTake', unit: a.target, act: a, blow: b });
  }
  fightBoonGrade(F, a, b);          // (plan 37) Clean Slate, Iron Will
  const m = a.move, attacking = a.actor.side === 'hero', g = b.grade, M = modsOf(F, attacking ? a.actor : a.target), inTime0 = g === 'clean' || g === 'good';
  // (v0.87.5, the user: "any effects should require no misses") a party move's effects (statuses, Haste, Slow, pushes,
  // blessings, Sleep) need every press so far in time; one miss and the move only deals its damage. fxIn: this blow in
  // time and none missed before it. (inTime0, this blow alone, still sets the damage and the rest.)
  const noMiss = !attacking || fightPresses(a).every(q => !q.grade || q.grade === 'clean' || q.grade === 'good'), inTime = inTime0, fxIn = inTime0 && noMiss;
  // Read Burn before this strike can apply it, or Set It Off consumes it.
  const bankEmber = attacking && b.def.burnEmber && g === 'clean' && a.target.fx && a.target.fx.burn;
  const emberCut = attacking && b.def.emberCut && g === 'clean' && noMiss && a.actor.heat >= TWO_EMBERS;
  let partyCounter = null, evaded = false, bled = null, exposed = null, gilded = false, reapedGold = 0, thorn = 0, dmg = 0, counter = 0, counterStag = 0, crit = false, tempo = null, heal = 0, ward = 0, warded = 0, sunder = 0, marked = 0, reaped = 0, blessed = null, raised = null, item = null;
  const splash = [], heals = [];
  // (a move that strikes every enemy, m.all: once the one it was aimed at is down, it goes on at the next)
  if (attacking && m.all && a.target.down && F.living('enemy').length) a.target = F.living('enemy')[0];
  // (plan 17) A per-blow target, for moves that jump from enemy to enemy (the archer's Ricochet, the mage's Chain Spark):
  // a blow with hop k lands on the k-th enemy standing after the one the move was first aimed at, wrapping round (with
  // one enemy, that one again; hop 0, the first). A move with hops: true goes on while any enemy stands.
  if (attacking && b.def.hop != null) { const L = F.living('enemy'); a.hop0 = a.hop0 || a.target; if (L.length) a.target = L[(Math.max(0, L.indexOf(a.hop0)) + b.def.hop) % L.length]; }
  // (v0.84.0) a fighter swapped off the field partway through an enemy's move is not hit on the bench: the blow goes to
  // whoever took their place (or anyone standing). Found by tools/autorun.js: Sable's row moves aim every blow at the start
  if (!attacking && a.target && a.target.side === 'hero' && !F.units.includes(a.target)) {
    const was = a.target, inn = F.units.find(q => q.side === 'hero' && !q.down && Math.abs(q.x - was.x) < 1) || F.living('hero')[0];
    if (inn) { for (const q of a.blows) if (q.tgt === was) q.tgt = inn; a.target = inn; }
  }
  const spread = fightSpread(F);
  const cast = m.kind === 'cast', beat = !!b.def.beat, auto = b.input === 'auto', phys = (b.def.str || 0) > (b.def.mag || 0);
  // A volley keeps the Steady damage bonus it fired with until the next release.
  // The guaranteed crit and other full-gauge effects use the actual gauge.
  if (!auto && a.volleySteady) a.volleySteady = 0;
  const timing = (cast ? fightCastMul(a) * (auto && b.def.from != null ? fightChargeMul(a, b) / fightChargeMul(a) : 1) : auto ? fightChargeMul(a, b) : DMG_MULT[g])
    * (m.ult && !cast && !auto && !beat ? fightUltCharge(a) : 1)
    * (m.charged && !m.ult && !cast && !auto && !beat ? fightUltCharge(a) : 1)          // (plan 17, Sunbreaker) a skill's charge beat (ult: 'charge') sets how hard its blows land, as Last Ember's keys do
    * (attacking && !beat && a.actor.heatMax ? 1 + HEAT_STEP * a.actor.heat : 1)
    * (attacking && !beat && a.actor.steadyMax ? 1 + (STEADY_STEP + (M.steadyMore || 0)) * (a.volleySteady || a.actor.steady) : 1)
    * (attacking && !beat && a.actor.bless ? BLESS_MUL : 1)
    * (auto && a.echoes && b.def.el && a.echoes.includes(b.def.el) ? 2 : 1);
  if (attacking && beat) {
    // a beat of a spell: the key is judged, and nothing lands until the last one
  } else if (attacking && b.def.item) {
    item = fightItem(F, a);          // (v0.48.0) a bottle from the pouch
  } else if (attacking && b.def.ward) {
    // a ward (v0.14.0): a shell of light over every hero standing, MAG times its scaling, that takes the
    // damage of enemy blows until it is used up or the caster's next turn comes (fightNextTurn)
    ward = Math.max(1, Math.round(b.def.ward * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean * (m.cost ? M.skillMul : 1) * spread * M.wardMul));
    // (Echo of frost: the stones are ice, and hit back whoever breaks them)
    const ice = a.echo === 'frost' ? Math.max(1, Math.round(ECHO_ICE * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean)) : 0;
    for (const h of F.living('hero')) h.ward = { n: ward, max: ward, by: a.actor.id, ice };
  } else if (attacking && b.def.gift) {
    // (2026-12-28) Tailwind done all Clean: the wind comes back to her. Haste for one of her own turns, or 1 Focus if it was herself she cast it on
    const u = a.actor; if (a.target !== u) { const n = 1 + M.hasteMore; if (u.haste > 0) u.haste = Math.max(u.haste, Math.min(u.haste + n, 3)); else { u.haste = n; a.hasted = true; } u.slow = 0; tempo = { unit: u, kind: 'haste', n }; } else fightGain(u, 1);          // (if she had some already, this turn still uses one of it)
  } else if (attacking && b.def.quicken) {
    // Haste on one hero (v0.14.0): two actions when every key was clean, one otherwise
    const n = (fightPresses(a).every(q => q.grade === 'clean') ? 2 : 1) + modsOf(F, a.target).hasteMore, u = a.target;
    if (noMiss) {          // (v0.87.5) no Haste if a key was missed
      u.haste = Math.max(u.haste, n); u.slow = 0;
      if (u === a.actor) a.hasted = true;
      tempo = { unit: u, kind: 'haste', n };
      if (M.upWind) upWind(F, a, u, n);          // (plan 70, Wind for All)
    }
    if (a.echo === 'storm') fightGain(u, 1);          // (Echo of storm: and 1 Focus)
  } else if (attacking && b.def.bless) {
    // a blessing (v0.26.0): the one it is laid on deals BLESS_MUL for that many of their actions (one more when every key was clean)
    const n = b.def.bless + (fightPresses(a).every(q => q.grade === 'clean') ? 1 : 0), u = a.target;
    if (noMiss) { upBless(u, n); blessed = { unit: u, n }; if (M.upShare) upShareBless(F, a, u, n); }          // (plan 70, Shared Blessing)
  } else if (attacking && b.def.raise) {
    // raise the fallen (v0.26.0): every hero down stands again with that share of their health (by the keys' timing)
    raised = [];
    if (!M.upNoon) for (const h of F.units) if (h.side === 'hero' && h.down) {          // (plan 70, Bright Noon: nobody is brought back)
      h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * b.def.raise * timing / DMG_MULT.clean)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {};
      raised.push({ unit: h, heal: h.hp });
    }
  } else if (attacking && b.def.healParty) {
    // a mend on every hero standing (v0.26.0): MAG times its scaling each, more with her Resonance
    const hb = b.def.partner && a.partner ? a.partner : a.actor;          // (v0.70.0) a pair move's heal: on the partner's MAG
    for (const h of F.living('hero')) {
      const raw = Math.max(1, Math.round(b.def.healParty * hb.st.mag * DMG_K * timing / DMG_MULT.clean * (1 + CHIME_STEP * (hb.chime || 0)) * (m.cost ? M.skillMul : 1) * spread)), n = Math.min(h.hpMax - h.hp, raw);
      upFullHeal(F, hb, h, noMiss); upHealed(F, a, hb, h, raw);
      h.hp += n; heals.push({ unit: h, heal: n }); sigOverheal(F, hb, h, raw - n, a);          // (plan 35, Overflowing Cup)
      if (b.def.cleanse && noMiss) fightCleanse(h, b.def.cleanse === 'last');
      else if (b.def.cleanseOne && noMiss) fightCleanse(h, true);          // (v0.76.0, Tide Hymn) one bad status off each
    }
    if (M.lentLight && hb === a.actor) qnLend(F, a, null);          // (plan 49)
  } else if (attacking && b.def.heal && fightKin(a.actor) && fightKin(a.actor).party) {
    // (v0.52.0) the healer kindled: her mend reaches every hero standing
    for (const h of F.living('hero')) {
      const raw = Math.max(1, Math.round(b.def.heal * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean * (1 + CHIME_STEP * a.actor.chime) * (m.cost ? M.skillMul : 1) * spread)), n = Math.min(h.hpMax - h.hp, raw);
      upFullHeal(F, a.actor, h, noMiss); upHealed(F, a, a.actor, h, raw);
      h.hp += n; heals.push({ unit: h, heal: n }); if (b.def.cleanse && noMiss) mendCleanse(a, b, h); sigOverheal(F, a.actor, h, raw - n, a);
    }
    if (M.lentLight) qnLend(F, a, a.target);          // (plan 49)
  } else if (attacking && b.def.heal) {
    // a mend: MAG times its scaling, at full power when every key is clean (no crits, no defences)
    heal = Math.max(1, Math.round(b.def.heal * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean * (1 + CHIME_STEP * a.actor.chime) * (m.cost ? M.skillMul : 1) * spread));
    const raw = heal; heal = Math.min(a.target.hpMax - a.target.hp, heal);
    upFullHeal(F, a.actor, a.target, noMiss); upHealed(F, a, a.actor, a.target, raw);
    sigOverheal(F, a.actor, a.target, raw - heal, a);          // (plan 35, Overflowing Cup)
    if (b.def.cleanse && noMiss) mendCleanse(a, b, a.target);
    a.target.hp += heal;
    if (M.healNext) cqHealNext(F, a, raw * M.healNext);          // (plan 45, the Lantern on a Rope)
    if (M.lentLight) qnLend(F, a, a.target);          // (plan 49, the Night Lamp)
    // (Echo of earth: a small stone ward on the one healed, until her next turn)
    if (a.echo === 'earth' && !a.target.ward) {
      const n = Math.max(1, Math.round(ECHO_WARD * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean * (m.cost ? M.skillMul : 1) * spread * M.wardMul));
      a.target.ward = { n, max: n, by: a.actor.id };
    }
  } else if (attacking && b.def.lull) {
    // (plan 17) Lullaby: every answer clean, every enemy falls asleep; otherwise the one in front, if the song was in time
    const every = fightPresses(a).every(q => q.grade === 'clean');
    a.lulled = (every ? F.living('enemy') : fxIn ? [a.target] : []).filter(o => fightAfflict(F, o, 'sleep', { n: b.def.lull, by: a.actor }));
  } else if (attacking && m.ally && b.def.grant) {
    // (v0.44.0) a status laid on an ally and nothing else (granted below)
} else if (attacking) {
    // (what this showed of the target's elements, for the menu and the Archive: nothing here reads it)
    const el = b.def.el || m.el;
    if (el && a.target.studied && a.target.upWeakAll && !beat && inTime) upFirst(F, 'upEvery');          // (plan 91, Every Weak Spot)
    if (el) { const x = upByNature(a.target, b.def, m); (F.aff = F.aff || {})[a.target.kind + ':' + el] = x > 1 ? 'weak' : x < 1 ? 'resist' : 'normal'; }
    // (gear: a clean press that is certain to crit takes no roll, and leaves the luck tally alone)
    const clean = cast ? fightPresses(a).every(q => q.grade === 'clean') : g === 'clean';
    // (v0.27.0 boons) the streak, Glass Edge, the first attack, low health, a counter's primer
    const boost = (1 + (a.prism || 0)) * (1 + (a.skillBonus || 0)) * fightKinMul(F, a.actor) * (M.streakMul ? 1 + M.streakMul * Math.min(M.streakCap, F.streak || 0) : 1) * M.glassMul * (M.firstMul && !a.actor.acted ? 1 + M.firstMul : 1)
      * (M.lowMul && a.actor.hp < a.actor.hpMax / 3 ? 1 + M.lowMul : 1) * (1 + a.primed) * (1 + (a.paid || 0)) * (attacking && M.fuseTurn && a.actor.turnN === M.fuseTurn && !a.free ? 2 : 1) * (attacking && M.calmMul ? 1 + M.calmMul * Math.max(0, (a.actor.calm || 0) - 1) : 1)
      * (M.lowFoeMul && a.target.hp < a.target.hpMax / 4 ? 1 + M.lowFoeMul : 1) * (M.fallMul ? 1 + M.fallMul * (F.fallen || 0) : 1) * cqBoost(F, a, b, beat) * nmBoost(F, a, b, beat) * qnBoost(F, a, b, beat) * twBoost(F, a, b, beat) * upBoost(F, a);
    const loreCrit = M.upLoreCrit && inTime && !beat && (b.def.str || b.def.mag) && upIsLore(a.actor, m); if (loreCrit) fightBoonOnce(F, a, a.actor, 'upLoreCrit');          // (plan 91, Better Than Theirs)
    const sure = loreCrit || (inTime && !beat && (b.def.str || b.def.mag) && upOpened(F, a)) || (a.veilShot && g !== 'miss') || (KITS[a.target.kind].stare && typeof hoSure === 'function' && hoSure(F, a, g)) || (a.target.softBack && g !== 'miss' && (b.def.str || 0) > (b.def.mag || 0)) || clean && ((M.critBroken && a.target.broken) || (M.openCrit && !(a.target.opened && a.target.opened[a.actor.kind])) || upSteadyFull(a.actor) || (b.def.sureAt && a.target.marks >= b.def.sureAt) || b.def.sureCrit);          // (plan 30) softBack: a Rockjaw turned away, any blow in time crits          // (v0.82.0) a.veilShot: her shot out of the mist crits on any hit that lands          // (v0.62.1) sureCrit: Hawk Dive, from above
    // (v0.26.0) Marks: a finisher spends up to its limit (normally all) and hits harder for each
    // (v0.27.2) a golden Mark counts as GOLD_MARK of them
    const pool = spendableMarks(m, a.target), worth = markWorth(F, pool), gold0 = pool.gold || 0;
    let reap = b.def.reap && inTime && a.target.marks ? 1 + (b.def.reap + (M.reapMore || 0)) * worth : 1;
    // (v0.28.0) the other ways to spend them: Rend leaves them bleeding (v0.30.0: longer for each golden Mark),
    // Expose turns them into crits for his next attacks
    const spend = (b.def.reap || b.def.rend || b.def.expose) && inTime && a.target.marks;
    if (spend) {
      reaped = pool.marks; reapedGold = gold0; a.spent = { n: reaped, gold: gold0 };
      if (M.upFree1) a.actor.upBuilder = true;
      const keep = Math.min(a.target.marks, M.markStay || 0);
      a.target.marks -= reaped; a.target.gold = Math.max(0, (a.target.gold || 0) - gold0);
      if (M.upGoldStay && gold0) { a.target.marks += gold0; fightBoonOnce(F, a, a.actor, 'upGoldStay'); }          // (plan 91, Gold Lasts)
      if (keep > a.target.marks) { a.target.marks = keep; fightBoonOnce(F, a, a.actor, 'markStay'); }
      if (M.upTwin && reaped >= M.upTwin && !m.ult) a.upTwin = true;          // (Double Finish)
      if (M.upPoints) a.upPts = reaped;          // (Weak Points)
    }
    if (spend && b.def.rend) {
      const per = Math.max(1, Math.round(b.def.rend * a.actor.st.str * DMG_K * worth * (clean ? 1 : 0.7) * (m.cost ? M.skillMul : 1)));
      // (v0.30.0) each golden Mark makes it bleed one turn longer (it no longer breaks plates: those are the mage's)
      a.target.bleed = { at: F.t, n: BLEED_TURNS + gold0 + (M.upBleed || 0), dmg: Math.max(per, a.target.bleed ? a.target.bleed.dmg : 0), by: a.actor.id };
      bled = a.target.bleed; if (M.upBleed) fightBoonOnce(F, a, a.actor, 'upBleed');
    }
    if (spend && b.def.expose) {
      const k = clean ? 1 : 0.7;
      a.actor.xp = { n: EXPOSE_N, crit: Math.round(EXPOSE_CRIT * worth * k), cdmg: Math.round(EXPOSE_CDMG * gold0 * k), fresh: true };
      exposed = a.actor.xp;
      // (v0.30.0) and it is Exposed: no evasion for its next EXPOSED_TURNS turns
      a.target.exposed = EXPOSED_TURNS;
    }
    // (v0.30.0) a physical blow may miss an evasive enemy (not the duelist's: his cuts find the opening)
    const perfectSoFar = fightPresses(a).every(q => q.i > b.i || q.grade === 'clean');
    // (v0.31.0) Blind: only a clean press lands a physical blow
    const blindMiss = inTime && !clean && phys && fxHas(a.actor, 'blind');
    evaded = blindMiss || inTime && !a.actor.markMax && !b.def.noEvade && !(b.fin && a.finHold) && (b.def.str || 0) > (b.def.mag || 0) && (!!(F.script && F.script.evade && F.script.evade(F, a, b))
      || (!(perfectSoFar && (a.target.st.eva || 0) < EVA_HIGH) && fightEvade(F, a.target, clean)));
    if (a.target.slips && typeof qsSlip === 'function') evaded = blindMiss || qsSlip(F, a, b, inTime, clean, phys);          // (plan 30, Quickscale) its own way of slipping blows, spells too
    if (KITS[a.target.kind].leans && typeof nobSlip === 'function') evaded = blindMiss || nobSlip(F, a, b, inTime, clean);          // (plan 51, the secret boss) only a perfect press touches him; anything less is his (a.nobMine)
    if (KITS[a.target.kind].stare && typeof hoSlip === 'function') evaded = blindMiss || hoSlip(F, a, b, a.target, inTime, clean);          // (plan 46, the Hush Owl) it dodges the one it is watching, and nobody else
    // (plan 37, True Flight) a shot at full Steady goes through Evasion
    const fullSteady = M.steadyPierce && upSteadyFull(a.actor);
    if (evaded && !blindMiss && fullSteady) { evaded = false; fightBoonOnce(F, a, a.actor, 'steadyPierce'); }
    const first = M.steadyDraw && !a.actor.acted && a.actor.side === 'hero' && !beat && !a.counter;          // (plan 44, Steady Draw)
    // (plan 44, The Sixer) her arrows are counted as they land, as his rounds are; the sixth is a Big one
    if (!evaded && inTime && M.sixth && !beat && (b.def.str || b.def.mag) && fightCount(F, a.actor, 'sixth', M.sixth)) b.big = true;
    crit = !evaded && inTime && (sure || first || b.big || fightCrit(F, a.actor, clean));
    if (first && crit) fightBoonOnce(F, a, a.actor, 'steadyDraw');
    if (clean && !evaded && M.openCrit && !(a.target.opened && a.target.opened[a.actor.kind])) fightBoonOnce(F, a, a.actor, 'openCrit');
    if (clean && !evaded) (a.target.opened = a.target.opened || {})[a.actor.kind] = true;          // (2026-12-23: each fighter has their own first clean hit; an ally hitting first used to take it)
    const hitBoost = (target, normal) => ultimateStack(F, m, target, boost * (m.cost ? M.skillMul : 1)
      * (crit ? critMul(a.actor) : normal) * (target.broken ? M.breakMult : 1));
    let bd = fxIn ? upThroughAll(M, a.actor, b.def) : b.def; if (bd !== b.def && !evaded) fightBoonOnce(F, a, a.actor, 'upPierce');          // (plan 91, Nothing in the Way)
    if (a.teamFloor) {
      a.teamFloor.record(b, boost, timing, crit, spread);
      bd = { ...bd, teamFloor: a.teamFloor };
    }
    dmg = evaded ? 0 : fightDamage(b.def.partner && a.partner ? a.partner : a.actor, a.target, bd, m, hitBoost(a.target, M.nonCritMul) * timing * reap * upPrey(F, a, a.target) * spread * (emberCut ? 1 + b.def.emberCut : 1), F.K);
    if (!evaded && dmg > 0) dmg = sigPreHit(F, a, b, dmg, phys, beat);          // (plan 35, Brittle: a chilled enemy shatters)
    if (crit && fullSteady && dmg > 0) { dmg = Math.round(dmg * (1 + M.steadyPierce)); fightBoonOnce(F, a, a.actor, 'steadyPierce'); }
    if (b.big && dmg > 0) { dmg = Math.round(dmg * (1 + M.bigShot)); fightBoon(F, a.actor, 'sixth'); fightEmit(F, 'boonHit', { unit: a.target, from: a.actor, dmg: 0, kind: 'big' }); }
    // (plan 37, Tenth Blade) every tenth hit the party lands deals double
    if (!evaded && dmg > 0 && F.mods.tenth && !beat && fightCount(F, null, 'tenth', F.mods.tenth)) { dmg *= 2; b.tenth = true; fightBoon(F, a.actor, 'tenth'); }
    // (plan 44, Wet Ink) each fighter's first hit on each enemy leaves ink on it; the next ally to hit it deals more
    if (!evaded && dmg > 0 && F.mods.wetInk && !beat && !m.ally) {
      const t = a.target, w = t.wetBy, by = (b.def.partner && a.partner ? a.partner : a.actor).id; t.wetSeen = t.wetSeen || {};
      if (a.wetOn === t.id) dmg = Math.round(dmg * (1 + F.mods.wetInk));          // (the rest of the same attack: the card says the next ally deals 50% more, and it was only their first blow)
      else if (w != null && w !== by) { a.wetOn = t.id; dmg = Math.round(dmg * (1 + F.mods.wetInk)); t.wetBy = null; b.wetPop = true; fightEmit(F, 'boonHit', { unit: t, dmg: 0, kind: 'wetPop' }); fightBoonOnce(F, a, a.actor, 'wetInk'); }
      if (!t.wetSeen[by] && t.wetBy == null && a.wetOn !== t.id) { t.wetSeen[by] = true; t.wetBy = by; fightEmit(F, 'boonHit', { unit: t, dmg: 0, kind: 'wetOn' }); }
    }
    if (typeof rivalGuard === 'function' && KITS[a.target.kind].parry) dmg = rivalGuard(F, a, b, dmg, inTime, phys);
    if (typeof sableSwallow === 'function' && KITS[a.target.kind].voidOrbs) dmg = sableSwallow(F, a, b, m, dmg, phys);          // (plan 21, Sable) his orbs swallow a spell, to throw it back          // (plan 18, rival) out-of-time cuts parried; his poses are openings
    // (his cuts in time leave Marks: `mark` of them on a clean press, one fewer on a good one)
    // (v0.71.1) a partner's blow in a pair move leaves the partner's Marks (the duelist's, in a move the mage leads)
    const mby = b.def.partner && a.partner && a.partner.markMax ? a.partner : a.actor;
    const bleedMark = clean && b.def.bleedMark && a.target.bleed && a.target.bleed.n > 0 ? 1 : 0;
    const mk0 = b.def.mark && inTime && mby.markMax ? (clean ? b.def.mark + bleedMark : b.def.mark - 1) + (clean ? M.markMore || 0 : 0) + (b.perfect && b.def.goldMore ? b.def.goldMore : 0) : 0;          // (plan 17, Fleche) goldMore: that many more Marks from the gold core
    const mk = mk0 > 0 && fightKin(mby) && fightKin(mby).mark ? mk0 + fightKin(mby).mark : mk0;          // (v0.52.0) the duelist kindled: one Mark more
    if (mk > 0 && !a.target.down) {
      const n0 = a.target.marks; a.target.marks = Math.min(mby.markMax, n0 + mk); marked = a.target.marks - n0;
      // (v0.27.2) the sweep's perfect zone: one of them golden (even onto a full set, a purple one turns gold)
      if (b.perfect) { a.target.gold = Math.min(a.target.marks, (a.target.gold || 0) + 1); gilded = true; }
      if (upGoldFirst(F, mby, a.target)) gilded = true;          // (plan 91, Gold First)
      // a full set of Marks: he will take his mask off as this move ends
      if (a.actor.markMax && !a.actor.bare && a.target.marks >= Math.min(a.actor.markMax, KITS[a.actor.kind].marks || a.actor.markMax)) a.unmask = true;          // (plan 70, Sixth Mark: his mask still comes off at 5)
      if (!m.all && !b.def.all && modsOf(F, mby).upSpread) upSpreadMarks(F, a, mby);          // (plan 70, Spread the Marks; a move that hits everyone has marked them already)
    }
    // (m.all: the same blow lands on every other enemy standing, each with its own spread, the crit shared)
    // (Echo of water on the lattice's drop: it arcs to every other enemy, at half damage)
    const arc = !m.all && !b.def.all && a.echo === 'water' && b.def.storm;
    const pierce = !m.all && !b.def.all && !arc && !evaded && fightKin(a.actor) && fightKin(a.actor).pierce;          // (v0.52.0) the archer kindled: every arrow goes through
    // (v0.69.0) b.def.all: one blow of a move lands on every enemy (a pair move's finish); b.def.partner: with their stats
    const allB = m.all || b.def.all || a.quiver, by = b.def.partner && a.partner ? a.partner : a.actor;          // (plan 37, Full Quiver)
    if (allB || arc || pierce) for (const o of F.living('enemy')) if (o !== a.target) {
      if (el) { const x = upByNature(o, b.def, m); F.aff[o.kind + ':' + el] = x > 1 ? 'weak' : x < 1 ? 'resist' : 'normal'; }
      if (mk > 0) { o.marks = Math.min(mby.markMax, o.marks + mk); upGoldFirst(F, mby, o); }
      // (v0.71.0, Arrowstep's drill) a finisher on all of them takes every enemy's Marks, each its own
      const rp = allB && b.def.reap && inTime && o.marks ? 1 + (b.def.reap + (M.reapMore || 0)) * markWorth(F, o) : 1;
      if (rp > 1) { o.marks = 0; o.gold = 0; }
      const splashMul = rp * hitBoost(o, 1) * upPrey(F, a, o) * (arc ? ECHO_ARC : pierce ? pierce : 1) * timing;
      const splashRoll = fightSpread(F);
      if (a.teamFloor) a.teamFloor.rolls.push(splashRoll);
      splash.push({ unit: o, arc, marked: mk > 0, dmg: fightDamage(by, o, bd, m, splashMul * splashRoll, F.K) });
      if (o.slips && typeof qsSplashSlip === 'function' && qsSplashSlip(F, a, b, o, inTime, clean)) Object.assign(splash[splash.length - 1], { dmg: 0, evaded: true });          // (plan 30, Quickscale)
      if (KITS[o.kind].stare && typeof hoSlip === 'function' && hoSlip(F, a, b, o, inTime, clean)) Object.assign(splash[splash.length - 1], { dmg: 0, evaded: true });          // (plan 46, the Hush Owl)
    }
    // (plan 70) an upgrade's own: the same blow on others too, for a share of it (Wide Weave, Curtain for All, Line Them Up, Star Shower)
    if (!allB && !beat && !evaded && (b.def.str || b.def.mag)) for (const [o, k] of upSplash(F, a, b)) {
      if (splash.some(q => q.unit === o)) continue;
      if (el) { const x = upByNature(o, b.def, m); F.aff[o.kind + ':' + el] = x > 1 ? 'weak' : x < 1 ? 'resist' : 'normal'; }
      splash.push({ unit: o, up: true, dmg: fightDamage(by, o, bd, m, reap * hitBoost(o, 1) * k * upPrey(F, a, o) * timing * fightSpread(F), F.K) });
    }
    // (healAll: the blow also mends every hero standing, MAG times it, by this press's timing)
    if (b.def.healAll) for (const h of F.living('hero')) {
      const n = Math.min(h.hpMax - h.hp, Math.max(1, Math.round(b.def.healAll * a.actor.st.mag * DMG_K * timing / DMG_MULT.clean * spread)));
      h.hp += n; heals.push({ unit: h, heal: n });
    }
    // Sunder n (v0.25.0): the blow breaks that many of the target's plates; one fewer unless every key was clean
    if (b.def.sunder && inTime && a.target.plates > 0) {
      sunder = Math.min(a.target.plates, clean ? b.def.sunder : b.def.sunder - 1);
      if (sunder > 0) { a.target.plates -= sunder; fightPlates(a.target); }
    }
    if (crit && M.critHeal && !a.critHealed && !a.actor.down) { a.critHealed = true; const n = Math.min(a.actor.hpMax - a.actor.hp, Math.ceil(a.actor.hpMax * M.critHeal)); a.actor.hp += n; if (n) fightEmit(F, 'heal', { unit: a.actor, heal: n }); }
    // A fully refunded or free skill cannot mint Focus. Clean and crit
    // refunds share one budget. Paid spells always retain a 1 Focus cost.
    if (g === 'clean' && M.cleanFocus && m.cost && !m.ult && !a.diePaid) {
      a.diePaid = true;
      if (fightHitRefund(a, 1)) fightBoon(F, a.actor, 'cleanFocus');
    }
    if (crit && M.critFocus && !a.critPaid) {
      a.critPaid = true;
      if (fightHitRefund(a, M.critFocus)) fightBoonOnce(F, a, a.actor, 'critFocus');
    }
    if (!inTime && M.missFocus) a.actor.focus = Math.max(0, a.actor.focus - M.missFocus);
    // (plan 37) the boons that just helped, each once in this action
    { const u = a.actor, P = k => fightBoonOnce(F, a, u, k);
      if (crit && M.critHeal) P('critHeal');
      if (!evaded && dmg > 0) {
        if (a.skillBoon) P(a.skillBoon);
        if (M.firstMul && !u.acted) P('firstMul'); if (M.lowMul && u.hp < u.hpMax / 3) P('lowMul');
        if (M.lowFoeMul && a.target.hp < a.target.hpMax / 4) P('lowFoeMul'); if (M.fallMul && F.fallen) P('fallMul');
        if (a.target.broken && M.breakMult > BREAK_MULT) P('breakMult');
        if (a.primed && a.primed === M.crestPrime) P('crestPrime');
        else if (a.primed && M.braceNext) P('braceNext');
        if (M.fuseTurn && u.turnN === M.fuseTurn) P('fuseTurn'); if (M.calmMul && u.calm > 1) P('calmMul');          // (2026-12-15)
      }
      if (marked && clean && M.markMore) P('markMore'); if (reaped && M.reapMore) P('reapMore'); if (reapedGold && M.goldMark) P('goldMark');
      if (gilded && M.perfectMore) P('perfectMore');
      if (g === 'clean' && M.cleanHeal && !u.down) { const n = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * M.cleanHeal)); if (n) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); P('cleanHeal'); } }
      if ((b.def.el || m.el) === 'fire' && F.mods.fireSpread && !evaded && dmg > 0 && !a.spread) { a.spread = true; const L = F.living('enemy').filter(o => o !== a.target && !o.off); for (const o of L) { fightAfflict(F, o, 'burn', { n: 2, by: u }); fightEmit(F, 'boonHit', { unit: o, from: a.target, dmg: 0, kind: 'spread' }); } if (L.length) P('fireSpread'); }          // (every other one: it was only the nearest, little for a gold card)
    }
  } else {
    const stormy = b.stormy = fightStormy(F, a, b);
    const full = b.full = fightDamage(a.actor, a.target, b.def, m, (a.target.side === 'hero' ? F.mods.takeMul || 1 : 1) * upWorn(F, a) * spread * (b.def.perPlate ? 1 + b.def.perPlate * a.actor.plates : 1) * (stormy ? 1 + STATIC_HURT * (a.target.static || 0) : 1), F.K);
    if (b.key === 'dodge') {
      // a dodge: in time, nothing lands; it never counts toward a counter
      dmg = inTime ? 0 : full;
      if (g === 'clean' && !b.copyTook && M.copyStep && !a.target.copy && !a.copyMade && !a.target.down) { a.copyMade = a.target.copy = true; (F.sigQ = F.sigQ || []).push({ id: 'anyCopy', unit: a.target, act: a, blow: b }); fightBoon(F, a.target, 'copyStep'); }          // (Copy Step)
      if (inTime && M.dodgeHaste) { a.target.haste = Math.max(a.target.haste, M.dodgeHaste + M.hasteMore); a.target.slow = 0; tempo = { unit: a.target, kind: 'haste', n: M.dodgeHaste + M.hasteMore }; fightBoon(F, a.target, 'dodgeHaste'); }
      if (inTime && F.mods.kiteHaste && !F.kited) { F.kited = true; for (const h of F.living('hero')) { h.haste = Math.max(h.haste, 1 + modsOf(F, h).hasteMore); h.slow = 0; } fightBoon(F, a.target, 'kiteHaste'); }          // (plan 37, Kite String)
    } else {
      // a block: perfect (clean) turns the whole blow aside; good takes half
      // (v0.31.0) a Blind attacker's physical blow: any block in time stops it
      dmg = g === 'clean' || (g === 'good' && phys && fxHas(a.actor, 'blind')) ? 0 : g === 'good' ? Math.ceil(full * M.goodBlock) : full;
      // (plan 16, Thing on the Roof) a grab blocked in time (blow grab: true) is a hero who got away: its drop (blow
      // drop: true, which takes no press) has no one to drop
      if (b.def.drop && fightEscaped(a)) dmg = 0;
      if (inTime && M.thorn && !a.actor.down) thorn = Math.max(1, Math.round(full * M.thorn));          // (v0.27.1, Barbed Guard)
      if (g === 'clean' && M.blockHeal && !a.target.down) { heal = Math.min(a.target.hpMax - a.target.hp, Math.ceil(a.target.hpMax * M.blockHeal)); a.target.hp += heal; if (heal) fightBoon(F, a.target, 'blockHeal'); }
      if (thorn) fightBoon(F, a.target, 'thorn');
      if (g === 'good' && dmg > 0 && M.goodBlock < FIGHT_MODS.goodBlock) fightBoonOnce(F, a, a.target, 'goodBlock');
      // (plan 37) Stone Guard: every third clean block, a shield; Drumbeat: every fourth, Focus for everyone
      if (g === 'clean' && b.key === 'act' && !a.target.down && M.shieldEvery && fightCount(F, a.target, 'shieldEvery', M.shieldEvery)) { const n = Math.ceil(a.target.hpMax * 0.15), w = a.target.ward; a.target.ward = { n: (w ? w.n : 0) + n, max: (w ? w.max : 0) + n, by: -9 }; fightBoon(F, a.target, 'shieldEvery'); }
      if (g === 'clean' && b.key === 'act' && F.mods.drum && fightCount(F, null, 'drum', F.mods.drum)) { for (const h of F.living('hero')) fightGain(h, 1); fightBoon(F, null, 'drum'); }
    }
      // the last blow of a string, and every blow of it blocked perfectly: a counter, always a crit
      // (plan 37) Mirror Step: dodges in time count as clean blocks; Iron Will: clean blocks start no counters
      // (plan 70, Last Block) the last one blocked clean is enough for Ash: his counter counts the hits he did block
      // (2026-12-23, a.allIn: every second hit back in ???'s rally. Only the last of it has to be clean, and everybody strikes: js/foes/nobody4f-moves.js)
      const allIn = !!a.allIn && b.grade === 'clean' && b.key === 'act' && !b.copyTook, allClean = a.blows.every(q => q.grade === 'clean' && !q.copyTook && (q.key === 'act' || (F.mods.mirrorStep && q.key === 'dodge'))), lastOnly = !allClean && !allIn && !!M.upLast && g === 'clean' && b.key === 'act' && !b.copyTook;
      if (b.i === a.blows.length - 1 && !F.mods.ironWill && !m.noCounter && (allClean || lastOnly || allIn)) {
        if (lastOnly) fightBoon(F, a.target, 'upLast');
        else if (F.mods.mirrorStep && a.blows.some(q => q.key === 'dodge')) fightBoon(F, a.target, 'mirrorStep');
        const hero = a.target, more = lastOnly ? a.blows.filter(q => q.grade === 'clean' && q.key === 'act' && (!q.tgt || q.tgt === hero)).length - 1 : a.blows.length - 1, HK = KITS[hero.kind];
        // (a caster's counter is a spell: on MAG, against RES)
        counter = fightDamage(hero, a.actor, HK.counterMag ? { mag: HK.counterMag + COUNTER_PER_BLOW * more } : { str: (HK.counter || 0) + COUNTER_PER_BLOW * more }, null,
          M.counterMul * critMul(hero) * (a.actor.broken ? M.breakMult : 1) * upTeam(F, hero) * upOn(F, hero, a.actor) * fightSpread(F), F.K);
        if (M.upBig) counter = Math.round(counter * (1 + M.upBig));          // (plan 91, Big Counter)
        if (M.reflect) counter += Math.round(M.reflect * a.blows.reduce((n, q) => n + (q.full || 0), 0));
        counterStag = (COUNTER_STAG + COUNTER_STAG_BLOW * more) * M.counterMul * M.counterStag;
        if (M.primeTurn) { hero.next = Math.max(F.now, hero.next - (100 / hero.spd) * M.primeTurn); fightBoon(F, hero, 'primeTurn'); }          // (plan 37, Riposte Primer)
        if (M.counterMul > 1) fightBoon(F, hero, 'counterMul');
        if (M.coverFocus) { for (const h of F.living('hero')) if (h !== hero) fightGain(h, M.coverFocus); fightBoon(F, null, 'coverFocus'); }   // (Covering Call)
        // (v0.62.0) a move at the whole party (m.spread) blocked perfectly by every one of it it reached: the party counters
        // together (the user: "if its full party then they should do a full party counter"), each with their own
        // counter, PARTY_COUNTER_K of it each
        const hit = [...new Set(a.blows.map(q => q.tgt).filter(Boolean))];
        // (plan 91, On Three) his counter brings everyone else on the field in too, whoever the move was at: his own at full strength
        const all = (m.spread || m.seal) && hit.length >= 2 && !lastOnly || a.allIn && F.living('hero').length > 1, three = !all && M.upThree && F.living('hero').length > 1;
        if (three) fightBoon(F, hero, 'upThree');
        if (all || three) {
          partyCounter = F.living('hero').map(h => {
            const K2 = KITS[h.kind];
            return { unit: h, dmg: fightDamage(h, a.actor, K2.counterMag ? { mag: K2.counterMag + COUNTER_PER_BLOW * more } : { str: (K2.counter || 0) + COUNTER_PER_BLOW * more }, null,
              (three && h === hero ? 1 : PARTY_COUNTER_K) * (h === hero && M.upBig ? 1 + M.upBig : 1) * M.counterMul * critMul(h) * (a.actor.broken ? M.breakMult : 1) * upTeam(F, h) * upOn(F, h, a.actor) * fightSpread(F), F.K) };
          });
          counter = partyCounter.reduce((n, q) => n + q.dmg, 0) + (M.reflect ? Math.round(M.reflect * a.blows.reduce((n, q) => n + (q.full || 0), 0)) : 0);
          counterStag *= PARTY_COUNTER_STAG;
        }
        // Tess can join a party counter even when the last blow was aimed at someone else.
        for (const h of partyCounter ? partyCounter.map(q => q.unit) : [hero]) {
          const bonus = modsOf(F, h).crestPrime;
          if (bonus) h.primed = Math.max(h.primed || 0, bonus);
        }
      }
      if (!attacking && dmg > a.target.hpMax / 4 && F.mods.stoneStop && !F.stoned && !a.target.down) { F.stoned = true; dmg = 0; b.stone = true; fightBoon(F, a.target, 'stoneStop'); }          // (plan 37, Road Stone)
    if (!attacking) dmg = upCovered(F, a, dmg);          // (plan 70, Cover Fire)
    if (!attacking) dmg = cqGuarded(F, a, b, dmg, g);          // (plan 45) Shut the Door, Snag, Stuck, Caught You
    if (sigMirror(F, a, b, b.full)) dmg = 0;          // (plan 35, Mirrorpane Mail) caught and thrown back
    // (plan 30, Quickstep Boots) a blow not blocked or dodged in time may miss them all the same
    if (!inTime && dmg > 0 && M.sidestep && !a.target.down && F.critRng() < M.sidestep) { dmg = 0; b.sidestep = true; }
    // a blow taken in full can Slow the hero (the golem's ground pound knocks him off his feet)
    if (b.def.slow && !inTime && !b.sidestep && !a.target.down && !pageClean(F, a.target)) { a.target.slow = Math.max(a.target.slow, b.def.slow); a.target.slowAt = F.t; a.target.haste = 0; tempo = { unit: a.target, kind: 'slow', n: b.def.slow }; }
  }
  // (v0.31.0) statuses: a blow that lands wakes a sleeper and shatters ice (for more); inflict lays one on the target
  // (a party member's in time, an enemy's taken in full), grant on the ally (or the whole party) a move aims at
  const inf = b.def.inflict, lulls = !!inf && inf.id === 'sleep';
  if (dmg > 0) dmg = fxStruck(F, a.target, dmg, phys, lulls);
  for (const s of splash) s.dmg = fxStruck(F, s.unit, s.dmg, phys, lulls);
  // (plan 16, Thunder Ram) b.def.shock: an enemy blow whose inflict also goes off on a merely good block; only a
  // perfect block (or a dodge in time) is safe
  const shockGood = !attacking && b.def.shock && g === 'good' && b.key !== 'dodge';
  if (inf && (attacking ? (b.def.cleanOnly ? g === 'clean' && noMiss : fxIn) && !evaded && !b.def.ally : (!inTime && !b.sidestep) || shockGood)) {
    for (const t of inf.primary ? [a.target] : [a.target, ...splash.map(s => s.unit)]) {
      const effect = blowStatus(inf, t);
      if (effect.noRefresh && fxHas(t, effect.id)) continue;
      // A stronger Rusty Nail or Lancer's Vial still supplies its full duration.
      const n = attacking && effect.id === 'poison' ? Math.max(effect.n || FX.poison.n, M.poisonClean || 0) : effect.n;
      fightAfflict(F, t, effect.id, { n, by: a.actor });
    }
  }
  // (v0.82.0, plan 29) slows: a party blow that Slows (that many of its turns); ground: one that hangs out of reach is
  // pulled down to the floor for that many turns (one already down loses time instead). cleanOnly as for inflict.
  if (attacking && (b.def.slows || b.def.ground) && (b.def.cleanOnly ? g === 'clean' && noMiss : fxIn) && !evaded) for (const t of [a.target, ...splash.map(s => s.unit)]) {
    if (!t || t.down) continue;
    if (b.def.slows && !(KITS[t.kind].immune || []).includes('slow')) { t.slow = Math.max(t.slow || 0, fightBossy(t) ? Math.max(1, Math.ceil(b.def.slows / 2)) : b.def.slows);          // (v0.87.4) half as long on a boss
      t.haste = 0; tempo = { unit: t, kind: 'slow', n: b.def.slows }; }
    if (b.def.ground) { if (KITS[t.kind].aloft && !(t.grounded > 0)) { t.grounded = b.def.ground; tempo = { unit: t, kind: 'push', n: 0.35 }; } else tempo = fightPush(F, t, 0.35); }
  }
  // (v0.75.0, Great Bell) dispel: an enemy hit in time loses its good statuses
  if (attacking && b.def.dispel && inTime && !evaded) for (const t of [a.target, ...splash.map(s => s.unit)]) if (t && t.fx) for (const id of Object.keys(t.fx)) if (FX[id] && !FX[id].bad) delete t.fx[id];
  // Static (see fightStormy): a perfect block throws it all back; anything else that gets through adds one, or at the
  // most Stuns
  let zap = 0;
  if (!attacking && b.stormy && !a.target.down && !b.sidestep) {
    const T = a.target, dodged = b.key === 'dodge' && inTime;
    if (g === 'clean' && b.key === 'act') {
      if (T.static > 0 && !a.actor.down) { const n = T.static; T.static = 0; zap = Math.round(STATIC_BOLT * n * (1 + modsOf(F, T).boltMore)); counterStag += STATIC_STAG * n * (T.mods && T.mods.groundStake ? 2 : 1); if (T.mods && T.mods.groundStake) fightBoon(F, T, 'groundStake'); F.staticBacked = true; fightEmit(F, 'staticBack', { unit: T, to: a.actor, n, dmg: zap }); }
    } else if (!dodged) {
      // once a move for each fighter it reaches (the move's static, default 1; plan 25 gives each move its amount); full
      // before the move began: the Stun instead
      const G = a.staticTo = a.staticTo || new Map();
      if (!G.has(T)) {
        G.set(T, T.static || 0);
        if ((T.static || 0) >= STATIC_MAX) fightAfflict(F, T, 'stun', { n: 1, by: a.actor });
        else { const cap = Math.max(1, STATIC_MAX - ((T.mods && T.mods.grounded) || 0)), was = T.static || 0; T.static = Math.min(cap, was + (m.static || 1)); if (T.static > was) fightEmit(F, 'static', { unit: T, n: T.static }); else if (cap < STATIC_MAX) fightBoon(F, T, 'grounded'); }          // (ash boon Grounded: never past 2, so it never stuns)
      }
    }
  }
  if (!attacking && b.def.callOut && (!inTime || shockGood) && !a.target.down) a.callOut = a.target;          // (plan 18, stranger) called off the stage, once the move is over
  // (v0.31.2) his hits in time may set it burning, more likely the more Heat he has (asked before this blow's Heat is added)
  if (attacking && inTime && !evaded && !beat && dmg > 0 && !a.target.down && burnChance(a.actor, b.def) > 0 && fxBurnRoll(F, a.actor, b.def)) fightAfflict(F, a.target, 'burn', { by: a.actor });
  else if (attacking && g === 'clean' && !evaded && !beat && dmg > 0 && !a.target.down && fightKin(a.actor) && fightKin(a.actor).burn) fightAfflict(F, a.target, 'burn', { by: a.actor });          // (v0.52.0) the hero kindled: clean cuts set it burning
  // (plan 16, Cinder Beetle) a kit with hotShell burns whoever lands a physical blow on it up close (not ranged, not a
  // spell), once an attack, unless its shell is cool; a move of its own with vent cools it until its next move
  if (attacking && KITS[a.target.kind].hotShell && !a.target.shellCool && !m.ranged && m.kind !== 'cast' && phys && !evaded && dmg > 0 && !a.scorched && !a.actor.down) { a.scorched = true; a.target.scorched = F.t; fightAfflict(F, a.actor, 'burn', { by: a.target }); }
  if (!attacking && KITS[a.actor.kind].hotShell) { if (!m.vent) a.actor.shellCool = false; else if (b.i === a.blows.length - 1) a.actor.shellCool = true; }
  // (v0.44.0) Study: a clean release, and the archer knows what to watch it for, for the rest of the fight
  if (attacking && b.def.veil && fxIn) { a.actor.veiled = 1; fightEmit(F, 'veiled', { unit: a.actor }); }          // (v0.82.0, plan 29, Mist Veil)
  if (attacking && b.def.study && g === 'clean' && !a.target.down && !a.target.studied) { a.target.studied = true; fightEmit(F, 'studied', { unit: a.target }); }
  if (attacking && b.def.grant && fxIn) for (const t of m.party ? F.living('hero') : [a.target]) {
    const grant = b.def.grant;
    fightAfflict(F, t, grant.id, { n: grant.blessed && t.bless ? grant.blessed : grant.n, by: a.actor });
  }
  if (attacking && b.def.sunderBuffs && g === 'clean' && !evaded && !a.target.down) {
    // Limit dispel to the two standard defenses, never strip a boss mechanic.
    for (const id of ['protect', 'shell']) if (fxHas(a.target, id)) {
      delete a.target.fx[id]; fightEmit(F, 'fxEnd', { unit: a.target, id, how: 'cleanse' });
    }
    if (a.target.studied) fightAfflict(F, a.target, 'weak', { n: 2, by: a.actor });
  }
  if (!attacking && dmg && a.target.brace) dmg = Math.max(1, Math.ceil(dmg * BRACE_TAKE));
  // a ward takes what it can of the blow first
  const wd = a.target.ward;
  let shatter = 0;
  if (!attacking && dmg && wd) {
    warded = Math.min(wd.n, dmg); wd.n -= warded; dmg -= warded;
    if (wd.n <= 0) { a.target.ward = null; if (wd.ice && !a.actor.down) shatter = wd.ice;   // (ice: it hits back as it breaks)
      const h = a.target;
      if (M.upSafe && h.upSpentEcho && h.upSafeTurn !== (h.turnN || 0)) {
        upEcho(F, h, h.upSpentEcho, 'upSafe');
        h.upSafeTurn = h.turnN || 0;
        h.upSpentEcho = null;
      }
      const own = wd.by >= 0 ? F.units[wd.by] : null; if (own && own.mods && own.mods.upPop) b.upPop = { by: own, n: Math.round(wd.max * own.mods.upPop) }; }          // (plan 70, Popping Ward)
  }
  // Focus: clean presses in your own basic attack, and perfect blocks (to the one blocking)
  if (g === 'clean' && !auto && (attacking ? a.id === kitBasic(a.actor) : b.key === 'act') && !fxHas(attacking ? a.actor : a.target, 'gloom')) fightGain(attacking ? a.actor : a.target, 1);          // (Gloom: none)
  if (!attacking && b.key === 'dodge' && inTime && M.dodgeFocus) { fightGain(a.target, M.dodgeFocus); fightBoon(F, a.target, 'dodgeFocus'); }
  if (!attacking && !auto && !b.copyTook && g === 'clean') {
    const h = a.target;
    if (M.slipEdge && b.key === 'dodge' && (h.primed || 0) < M.slipEdge) {
      h.primed = M.slipEdge; fightBoon(F, h, 'slipEdge');
    }
    if (M.bankedGuard && b.key === 'act' && fightCount(F, h, 'bankedGuard', 3)) {
      fightGain(h, M.bankedGuard); fightBoon(F, h, 'bankedGuard');
    }
  }
  // Heat: his clean presses and perfect blocks build it; a blow that gets through knocks some off
  const hu = attacking ? a.actor : a.target;
  if (hu.heatMax) {
    if (g === 'clean' && !auto && !beat && (attacking || b.key === 'act')) { if (!attacking && M.upBlockHeat && hu.heat < hu.heatMax - 1) fightBoonOnce(F, a, hu, 'upBlockHeat'); hu.heat = Math.min(hu.heatMax, hu.heat + 1 + (attacking ? 0 : M.upBlockHeat || 0)); }          // (plan 70, Hot Blocks)
    if (emberCut && !evaded && dmg > 0) hu.heat -= TWO_EMBERS;
    if (attacking && b.def.emberWard && a.wardReady && !evaded && hu.heat >= TWO_EMBERS && fightPresses(a).every(q => q.grade === 'clean')) {
      const low = emberWardTarget(F);
      if (low) {
        hu.heat -= TWO_EMBERS;
        const n = Math.ceil(low.hpMax * b.def.emberWard * M.wardMul);
        low.ward = { n, max: n, by: hu.id }; a.wardFor = low;
      }
    }
    if (bankEmber && !evaded && dmg > 0) hu.heat = Math.min(hu.heatMax, hu.heat + 2);
    if (!attacking && dmg > 0) { hu.heat = Math.max(0, hu.heat - Math.max(0, HEAT_HIT - M.heatKeep)); if (M.heatKeep) fightBoonOnce(F, a, hu, 'heatKeep'); }
    if (hu.upLockN > 0) hu.heat = hu.heatMax;          // (plan 91, Can't Put It Out)
  }
  // (v0.26.0) Steady: her clean releases build it, a missed one loses it all, a blow that gets through knocks one off;
  // A delayed arrow or an automatic hit can spend full Steady. Only a release builds it.
  let spentAim = false;
  if (hu.steadyMax) {
    if (attacking && !beat) {
      if (crit && hu.steady >= hu.steadyMax) {          // Six Steady guarantees crits at 4 and 5 but only spends at 6.
        if (M.upSeason && a.target.broken) fightBoonOnce(F, a, hu, 'upSeason');
        else {
          spentAim = true;
          a.volleySteady = hu.steady;
          hu.steady = steadyRetained(hu, M);
          if (M.upHold) fightBoonOnce(F, a, hu, 'upHold');
        }
      } else if (!auto) {
        if (g === 'clean') hu.steady = Math.min(hu.steadyMax, hu.steady + 1);
        else if (!inTime) hu.steady = M.steadyKeep ? Math.floor(hu.steady / 2) : 0;
        if (a.upAim0 === false && upSteadyFull(hu)) a.upAim1 = true;          // Already Aimed
      }
    }
    if (!attacking && dmg > 0) hu.steady = Math.max(0, hu.steady - 1);
  }
  // Resonance: every toll of hers in time builds it (a clean one), a missed toll loses one; a move that spends it empties it
  // (v0.27.0) her songs build Resonance, one for each clean answer; the heals that spend it build none
  if (hu.chimeMax && attacking && !auto && !m.resCost) {
    if (g === 'clean') hu.chime = Math.min(hu.chimeMax, hu.chime + 1);
  }
  if (attacking && b.def.spendChime && a.bi + 1 >= a.blows.length) { upSpentChime(F, a.actor, a.actor.chime); a.actor.chime = 0; }
  // (v0.27.0, Perfect Pitch: a song answered with every note clean rings on in more Resonance)
  if (attacking && m.song && M.songMore && b.i === a.blows.length - 1 && a.blows.every(q => !q.def.answer || q.grade === 'clean')) a.actor.chime = Math.min(a.actor.chimeMax, a.actor.chime + M.songMore);
  if (attacking && m.song && M.songFocus && b.i === a.blows.length - 1 && a.blows.every(q => !q.def.answer || q.grade === 'clean')) for (const h of F.living('hero')) fightGain(h, M.songFocus);      // (Harmony)
  if (attacking && m.song && b.i === a.blows.length - 1 && a.blows.every(q => !q.def.answer || q.grade === 'clean')) { if (M.songMore) fightBoon(F, a.actor, 'songMore'); if (M.songFocus) fightBoon(F, a.actor, 'songFocus'); }
  // (v0.27.0, Unbroken Rhythm: clean presses in a row, the party's together; a miss or a blow that gets through ends it)
  // (plan 44, Steady Hand) clean presses in a row, the party's together: the count holds once it is full
  if (F.mods.steadyHand && !auto && b.input !== 'auto' && !beat && !F.steadyFree) {
    const C = F.cnt = F.cnt || {}; C.steadyHand = g === 'clean' ? (C.steadyHand || 0) + 1 : 0;
    if (C.steadyHand >= F.mods.steadyHand) { F.steadyFree = true; fightBoon(F, null, 'steadyHand'); }
  }
  // (polish, 2026-12-23) counted in every fight now, with the boon or without: js/cleanrow.js shows it
  if (!auto && b.input !== 'auto') {
    if (g === 'clean') { F.streak = (F.streak || 0) + 1; F.stats.row = Math.max(F.stats.row || 0, F.streak); }
    else if (!inTime) F.streak = 0;
    if (!attacking && dmg > 0) F.streak = 0;
  }
  const wasDown = a.target.down, hpWas = a.target.hp;
  if (!attacking && b.def.leave1) dmg = Math.min(dmg, Math.max(0, a.target.hp - 1));          // (plan 44, High Noon's draw) it can't fell them
  b.dmg = dmg; b.crit = crit; b.at = F.t; b.struckU = a.target;          // (struckU: who it hit, for the view: a.target has moved on to the next blow's one by the time it draws this)
  const finNext = attacking && finComes(a, b), left1 = (u, n) => (finNext && !evaded && u.side === 'enemy' && n >= u.hp && (u.hp > 1 || a.finHold) && !u.slips && !KITS[u.kind].leans && !KITS[u.kind].stare ? (a.finHold = true, u.hp - 1) : n);          // (2026-12-28) his extra hit is coming: it's the one that finishes them
  fightHurt(F, a.target, left1(a.target, dmg));
  if (!attacking && KITS[a.actor.kind].onLand) KITS[a.actor.kind].onLand(F, a, b, { g, inTime });          // (plan 44, Six-Shot) what an attack of his leaves behind
  inkLand(F, a, b, { attacking, g, inTime, noMiss, last: b.i === a.blows.length - 1 });          // (plan 44) wet ink left, cut, washed or set off
  // (plan 16, Frozen Bearer) its dark blade: the hero's fire landing in time on it, once it is low enough, lights it
  if (attacking && inTime && !evaded && a.target.dark && a.actor.kind === 'hero' && (b.def.el || m.el) === 'fire' && a.target.hp <= a.target.hpMax * a.target.dark.from) fightLight(F, a.target, a.actor);
  // (v0.27.0, Reaper's Due: felling an enemy)
  if (attacking && !wasDown && a.target.down && (M.killFocus || M.killHeal)) {
    fightGain(a.actor, M.killFocus); fightBoon(F, a.actor, 'killFocus');
    if (M.killHeal && !a.actor.down) { const n = Math.min(a.actor.hpMax - a.actor.hp, Math.ceil(a.actor.hpMax * M.killHeal)); a.actor.hp += n; if (n) fightEmit(F, 'heal', { unit: a.actor, heal: n }); }
  }
  // (plan 44, Bank Shot) what a single-target skill still had in it when the enemy fell: the rest of this blow, and the blows
  // that never came. It comes off the fallen one and into another, a moment later
  if (attacking && !wasDown && a.target.down && a.target.side === 'enemy' && F.mods.bankShot && m.cost && !m.ult && !m.all && !m.hops && !b.def.all && !beat) {
    const o = F.living('enemy').sort((p, q) => Math.abs(p.x - a.target.x) - Math.abs(q.x - a.target.x))[0];
    let left = Math.max(0, dmg - hpWas); for (let j = a.bi + 1; j < a.blows.length; j++) { const d = a.blows[j].def; if (d.str || d.mag) left += fightDamage(a.actor, a.target, d, m, 1, F.K); }
    left = Math.round(left * F.mods.bankShot);
    if (o && left > 0) { const r = sigHit(F, o, left); fightBoon(F, a.actor, 'bankShot'); fightEmit(F, 'boonHit', { unit: o, from: a.target, dmg: r.dmg, kind: 'bank' }); }
  }
  if (counter) { fightHurt(F, a.actor, counter); a.actor.countered = (a.actor.countered || 0) + 1; if (M.counterAll) for (const o of F.living('enemy')) if (o !== a.actor && !o.off) { const r = sigHit(F, o, (partyCounter ? partyCounter[0].dmg : counter) * M.counterAll); fightEmit(F, 'boonHit', { unit: o, from: a.actor, dmg: r.dmg, kind: 'round' }); fightBoonOnce(F, a, b.struckU, 'counterAll'); }
    if (M.counterAll && !a.actor.down && !F.living('enemy').some(o => o !== a.actor && !o.off)) { const r = sigHit(F, a.actor, (partyCounter ? partyCounter[0].dmg : counter) * M.counterAll / 2); fightEmit(F, 'boonHit', { unit: a.actor, from: a.actor, dmg: r.dmg, kind: 'round' }); fightBoonOnce(F, a, b.struckU, 'counterAll'); } }          // (plan 45, the Crescent Edge; 2026-12-23: alone, the enemy takes the edge again, at half that)
  if (counter && M.upBigWait && !a.actor.down) { const q = fightPush(F, a.actor, M.upBigWait); if (!tempo) tempo = q; fightBoon(F, a.target, 'upBig'); }          // (plan 91, Big Counter)
  if (shatter) { fightHurt(F, a.actor, shatter); F.stats.dealt += shatter; }
  if (thorn) { fightHurt(F, a.actor, thorn); F.stats.dealt += thorn; }
  if (zap) { fightHurt(F, a.actor, zap); F.stats.dealt += zap; }
  // tempo, by timing: a blow can haste its striker (haste: { clean: turns, good: turns }) or push the
  // target's next turn back (push: { clean: share of its wait, good: share })
  if (attacking && fxIn) {
    // (v0.86.0: the hasteAll test came last in an && chain, so h was true, i.e. 1 turn, never the 2 a clean press gives)
    const h = b.def.haste && (!b.def.hasteAll || fightPresses(a).every(q => q.grade === 'clean')) ? b.def.haste[g] || 0 : 0, p = b.def.push ? b.def.push[g] : b.def.study && M.upStudy ? M.upStudy * (g === 'clean' ? 1 : 0.5) : 0;          // (plan 70, Good Eye: Study delays its next turn)          // (plan 17) hasteAll: only when every press was clean
    if (h) { const n = h + M.hasteMore; a.actor.haste = Math.max(a.actor.haste, n); a.actor.slow = 0; a.hasted = true; tempo = { unit: a.actor, kind: 'haste', n }; }
    if (p && !a.target.down) tempo = fightPush(F, a.target, p);
  }
  const sore = attacking && M.upSore && !beat && fxSpell(m) ? upSoreFill(F, a, b, !evaded && dmg > 0, splash, inTime && noMiss) : null;          // (plan 70, Sore Spot) what the spell adds to each stagger bar, on its last blow
  // (v0.26.0) pushAll: every enemy's next turn pushed back by that share of its wait (half on a good press)
  if (attacking && fxIn && b.def.pushAll) { let t0 = null; for (const o of F.living('enemy')) { const q = fightPush(F, o, b.def.pushAll * (g === 'clean' ? 1 : 0.5)); if (o === a.target || !t0) t0 = q; } if (t0) tempo = Object.assign(t0, { unit: a.target.down ? t0.unit : a.target, all: true }); }
  // (plan 16, Fogfang) b.def.rally: an enemy blow (guarded or not: it is the howl before it) brings every other
  // living enemy's next turn sooner, by that share of its wait (one howls and the others go first)
  if (!attacking && b.def.rally) for (const o of F.living('enemy')) if (o !== a.actor) o.next = Math.max(F.now, o.next - (100 / o.spd) * b.def.rally);
  // (Echo of water on the lance: the target is chilled, its next turn later (v0.31.0: was 'freezes'; Frozen is now the status))
  if (attacking && auto && noMiss && a.echo === 'water' && b.def.lance && !a.target.down) tempo = fightPush(F, a.target, ECHO_FREEZE, 'freeze');
  // stagger: the hero's clean and good presses fill the target's gauge (twice as fast against a weakness);
  // perfect blocks and the counter fill the attacker's
  const foe = attacking ? a.target : a.actor;
  const add = attacking ? (beat || b.def.heal || evaded ? 0 : cast ? (inTime ? b.def.wt * timing / DMG_MULT.clean : 0) : g === 'clean' ? b.def.wt : g === 'good' ? b.def.wt * STAG_GOOD : 0) * (fightElement(a.target, b.def, m) > 1 ? 2 : 1) * cylOpen(a.target, CYL_STAG) * fightAloftStag(a.target, b.def)          // (plan 16, Thing on the Roof)
    : (g === 'clean' && b.key === 'act' ? STAG_BLOCK * M.blockStag : 0) + counterStag;
  // (plan 37) Breaker: every fifth clean hit by them knocks a quarter off; Glass Shard: the fight's first crit fills it to half
  if (attacking && g === 'clean' && !evaded && M.breakEvery && foe.stagMax && !foe.broken && !foe.down && fightCount(F, a.actor, 'breakEvery', M.breakEvery)) { foe.stag = Math.min(foe.stagMax, foe.stag + foe.stagMax * 0.25); fightBoon(F, a.actor, 'breakEvery'); }
  if (attacking && a.id === 'fallingStar' && b.i === m.blows.length - 1 && inTime && !evaded && M.upCrater && foe.stagMax && !foe.broken && !foe.down) { foe.stag = Math.min(foe.stagMax, foe.stag + foe.stagMax * M.upCrater * (fightBossy(foe) ? UP_BOSS : 1)); fightBoon(F, a.actor, 'upCrater'); }          // (plan 70, Crater)
  if (attacking && a.id === 'pinShot' && b.i === 0 && !b.fin && g === 'clean' && !evaded && M.sigPin && foe.stagMax && !foe.broken && !foe.down && !rootsTo(F, foe).length) { const s0 = foe.stag; foe.stag = Math.min(foe.stagMax, foe.stag + foe.stagMax * sigLv(SIG.rootStag, M.sigPin)); a.rootStag = foe.stag - s0; }          // (Spreading Roots, a lone enemy)
  if (attacking && crit && F.mods.glassCrit && !F.glassed && foe.stagMax && !foe.broken && !foe.down) { F.glassed = true; foe.stag = Math.max(foe.stag, foe.stagMax / 2); fightBoon(F, a.actor, 'glassCrit'); }
  let broke = false;
  const pts = attacking && noMiss && a.upPts && foe.stagMax && !foe.broken && !foe.down ? foe.stagMax * M.upPoints * a.upPts : 0; a.upPts = 0; if (pts) fightBoonOnce(F, a, a.actor, 'upPoints');          // (plan 91, Weak Points)
  if ((add || pts || sore && sore.get(foe)) && foe.stagMax && !foe.broken && !foe.down) {
    foe.stag = Math.min(foe.stagMax, foe.stag + add * M.stagMul * STAG_TAKE + (sore && sore.get(foe) || 0) + pts);
    if (foe.stag >= foe.stagMax) {
      foe.broken = true; foe.skip = true; broke = true; foe.stance = null; inkBroken(F, foe); upBroke(F, foe, attacking ? a.actor : a.target); if (F.mods.starFall && foe.side === 'enemy') (F.nmBroke = F.nmBroke || []).push({ u: foe, by: attacking ? a.actor : a.target });
      // (v0.27.0, Shatterpoint: a break pays the one who did it, and doubles the Marks on it)
      const by = attacking ? a.actor : a.target; fightOdBreak(F, foe, by);
      if (M.breakFocus) fightGain(by, M.breakFocus);
      if (M.breakFocus) fightBoon(F, by, 'breakFocus');
      if (F.mods.brokeMore) { foe.skip = 1 + F.mods.brokeMore; fightBoon(F, null, 'brokeMore'); }          // (plan 37, Heavy Fall)
      if (M.breakMarks && foe.marks) { const dm = F.units.reduce((n, q) => Math.max(n, q.markMax || 0), 0); foe.marks = Math.min(dm, foe.marks * 2); }
    }
  }
  // the other enemies a sweeping blow struck: hurt, and their own gauges filled (by their own weaknesses)
  for (const s of splash) {
    fightHurt(F, s.unit, left1(s.unit, s.dmg));
    F.stats.dealt += s.dmg; if (s.dmg > F.stats.best) { F.stats.best = s.dmg; F.stats.bestBy = [a.actor.kind, a.id]; }
    const o = s.unit, k = (cast ? (inTime ? b.def.wt * timing / DMG_MULT.clean : 0) : g === 'clean' ? b.def.wt : g === 'good' ? b.def.wt * STAG_GOOD : 0) * (fightElement(o, b.def, m) > 1 ? 2 : 1) * cylOpen(o, CYL_STAG);
    if ((k || sore && sore.get(o)) && o.stagMax && !o.broken && !o.down) {
      o.stag = Math.min(o.stagMax, o.stag + k * M.stagMul * STAG_TAKE + (sore && sore.get(o) || 0));
      if (o.stag >= o.stagMax) { o.broken = true; o.skip = true; s.broke = true; o.stance = null; inkBroken(F, o); upBroke(F, o, a.actor); if (F.mods.starFall) (F.nmBroke = F.nmBroke || []).push({ u: o, by: a.actor }); fightOdBreak(F, o, a.actor); }
    }
  }
  if (!auto) {
    F.stats[g]++;
    const who = attacking ? a.actor : a.target;
    const tally = F.stats.presses ||= {};
    const p = tally[who.kind] ||= { clean: 0, good: 0, missed: 0 };
    p[g === 'clean' || g === 'good' ? g : 'missed']++;
  }
  // the fight's tally, for the summary after it (nothing reads these during the fight)
  const S = F.stats;
  if (attacking) { S.dealt += dmg; if (dmg > S.best) { S.best = dmg; S.bestBy = [a.actor.kind, a.id]; } }
  else { S.taken += dmg; a.took = (a.took || 0) + Math.min(dmg, a.target.hp0 != null ? a.target.hp0 : dmg); if (a.took > (S.hurt || 0)) { S.hurt = a.took; S.hurtBy = [a.id, a.target.kind]; S.hurtFoe = a.actor.kind; }          // (the move that hurt the party most, all its hits together: js/howclose.js)
    if (g === 'clean' && b.key === 'act') { S.perfect++; fightKindleGain(F, a.target, KINDLE_GUARD); fightOdAny(F, a.target, OD_GAIN.block); } if (b.key === 'dodge' && (g === 'clean' || g === 'good')) S.dodges++; }
  if (counter) { S.counters++; S.dealt += counter; if (counter > S.best) { S.best = counter; S.bestBy = [partyCounter ? 'party' : a.target.kind, 'counter']; } }
  if (crit) S.crits++;
  a.bi++; a.lastL = b.L;
  if (m.seal) inkSealNext(F, a);          // (plan 44)
  const trackParty = m.spread || a.useBlowTargets;
  if ((trackParty || m.plan) && a.blows[a.bi]) { const nb = a.blows[a.bi];          // (m.plan: blows it aimed itself, v0.63.0)
  if (nb.tgt.down || (nb.tgt.side === 'hero' && !F.units.includes(nb.tgt))) nb.tgt = (a.actor.side === 'enemy' ? foeRow(F, F.reach ? F.reach(a.actor, a.id, F.living('hero')) : F.living('hero'), a)[0] : F.living('hero')[0]) || nb.tgt; a.target = nb.tgt; }          // (v0.84.0: or swapped off; 2026-12-11: the next in its row, not always the hero)
  // her Echo: the spell's last blow, with every key in time
  if (attacking && a.bi >= a.blows.length && !a.fin && m.echo && a.actor.echoMax && fightPresses(a).every(q => q.grade === 'clean' || q.grade === 'good')) {
    const E = a.actor.echoes; E.push(m.echo); if (E.length > a.actor.echoMax) E.shift(); a.echoed = m.echo;
    fightOd(F, a.actor, 'echo', OD_GAIN.echoCast);          // (v0.62.0)
  }
  // (plan 57, docs/plan/57-hero-finishers.md) the user: "after pressing the last button of an ability, there should always be at
  // least one more hit that ends in like a slow mo/cool animation ... when all the presses are clean". His last press
  // landed and every press was clean: one more blow of his own goes on the end (HERO_FIN, js/herofin.js), struck in slow
  // motion (the view). It needs no key: fightAutoGrade grades it clean from the presses. Not if the enemy it was on is down
  if (attacking && a.bi >= a.blows.length && !a.fin && finHas(a) && !a.actor.down && !a.cut
    && (m.all || m.hops || m.ally ? F.living('enemy').length : !a.target.down) && finClean(a)) {
    // (2026-12-28) D.at: when it lands in his own film, and D.more: how much longer the film runs for it. A move on his own side (Hearthguard) turns to the enemy for it
    const D = HERO_FIN[a.id], nb = { def: D.def, i: a.blows.length, L: D.at != null ? a.t0 + D.at : b.L + finGap(D, b), input: 'auto', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, fin: true };
    if (m.ally && !D.keep) a.forTeam = a.target; if (D.more) a.sceneMore = D.more;          // (D.keep: it's for the party as well)
    if (m.ally && !D.keep) a.turnAt = b.L + 0.64; else if (m.all && a.target.down) a.target = F.living('enemy')[0];          // (he turns to them once this press has been seen on his own side: at once, its CLEAN and a 0 came up over an enemy)
    a.blows.push(nb); a.fin = { from: b, blow: nb, D };
  }
  const last = a.bi >= a.blows.length; let stop = (m.all || m.hops ? !F.living('enemy').length : trackParty ? !F.living('hero').length : a.target.down) || a.actor.down;
  // (v0.67.1) a move that goes on while any enemy stands (m.hops): the one it was on is down, so it turns to the next at
  // once (the next blow's hop would pick the same one), and its next moves are seen going there
  if (attacking && m.hops && !last && !stop && a.target.down) a.target = F.living('enemy')[0];
  // (2026-12-15) the user: "can it be a bit smoother if an enemy dies mid combo", "i was just wanting the combo to either finish
  // or resolve at those times", then "id like it if the hero just jumps back maybe if it isnt a cutscene move". A fighter up
  // close whose one falls with blows still to come jumps back home from there (a.hopBack: HOPBACK_TAIL, js/moves.js; the poses
  // are made from each fighter's own in js/view.js). Not a scene, a pair move, one from afar or a blink through them
  const hopBack = stop && attacking && !last && !a.cut && a.actor.side === 'hero' && !a.actor.down && a.target.down && !m.ranged && !a.multi && !m.all && !m.hops && !m.spread && !m.pair && !m.scene && !m.song && !m.ownClock && !m.planted && !m.ally && !m.blink;
  // a missed press ends a hero's chain there
  // Dawnbreak and Open the Door still owe the party a heal if the damage cleared the field.
  if (attacking && stop && !last && (m.pair || m === MOVES.openTheDoor) && !a.actor.down) {
    const j = a.blows.findIndex((q, i) => i >= a.bi && q.def.healParty);
    if (j >= 0) { a.bi = j; stop = false; }
  }
  if (attacking && (g === 'miss' || g === 'wrong') && !last && !stop && !m.noCut) a.cut = true;
  if (a.nobMine && a.nobMine.cut && !last && !stop) a.cut = true;          // (plan 51) he has taken the rest of it
  if (last || a.cut || stop) {
    a.done = true;
    // (v0.27.2) the enemy full of his Marks: he takes his mask off as the move ends (UNMASK_TAIL in moves.js), and
    // fights unmasked for BARE_TURNS of his turns
    if (a.unmask && !a.actor.down) { a.actor.bare = true; a.actor.bareTurns = Math.max(1, BARE_TURNS - modsOf(F, a.actor).bareLess); a.actor.bareAt = b.L + UNMASK_AT; a.endT = b.L + UNMASK_END; upFastSet(F, a.actor); if (M.upReveal) a.upAgain = 'upReveal'; }          // (plan 91: Twice as Fast, Big Reveal)
    // (v0.28.1) unmasked, and this move spent the last of his Marks: he puts the mask back on as it ends (REMASK_TAIL)
    else if (a.actor.bare && !a.actor.down && a.blows.some(q => q.def.reap || q.def.rend || q.def.expose) && !F.living('enemy').some(q => q.marks > 0)) {
      const bl = m.blink || 0; a.remask = true; a.actor.maskAt = b.L + bl + REMASK_AT; a.endT = b.L + bl + REMASK_END;
    }
    else if (hopBack) { a.hopBack = true; a.endT = b.L + HOPBACK_END; }
    else a.endT = (m.ownClock ? a.blows[a.blows.length - 1].L : b.L) + (a.cut ? m.cutEnd || m.end : a.fin && a.fin.D.end || m.end);          // (plan 57: a finishing hit's own end)          // (an ownClock move ends on its own time)
    { const SL = m.pair || m.scene; if (SL && SL.len) a.endT = Math.max(a.endT, last || SL.stay ? a.t0 + SL.len + (a.sceneMore || 0) : b.L + SL.outro); }          // (plan 33) a solo ultimate's film plays out even if they all fall early          // (v0.68.0) a pair scene holds the fight to its end (js/pairscene.js)
    // (v0.57.1) the move is known to be over only now, a little after its last landing: a tail that would already be under
    // way waits for this moment (actionKeys), and so do its end and the mask's moments (the pose used to jump a frame)
    const T = a.unmask ? UNMASK_TAIL : a.remask ? REMASK_TAIL : a.hopBack ? HOPBACK_TAIL : a.cut ? m.cutTail || m.tail : a.fin && a.fin.D.tail || m.tail;
    // (and the hold on contact the view gives the last blow, so the follow-through isn't rushed to make up for it)
    // (an ownClock move's tail never waits: actionKeys gives it from the start, on the clock, v0.63.0)
    a.tailLate = m.ownClock ? 0 : T && T.length ? Math.max(0, F.t + freezeOf(g, blowWeight(b.def)) - (b.L + (m.blink || 0) + T[0][0] - T[0][2])) : 0;
    if (a.tailLate) { a.endT += a.tailLate; if (a.unmask) a.actor.bareAt += a.tailLate; if (a.remask) a.actor.maskAt += a.tailLate; }
    if (partyCounter && partyCounter.length > 1) { const w = PARTY_COUNTER_HOLD; a.endT += w; if (!m.ownClock) a.tailLate = (a.tailLate || 0) + w; }
    // (plan 70, Sixth Mark) a finisher that used six Marks: he holds the pose while the extra cuts go through (js/sixfx.js)
    if (attacking && last && !m.pair && a.spent && a.spent.n >= SIX_MARKS) {
      const w = a.spent.gold >= SIX_MARKS ? SIX_HOLD.gold : SIX_HOLD.any;
      a.endT += w; if (m.blink) a.blinkHold = w; else if (!m.ownClock) a.tailLate = (a.tailLate || 0) + w; if (a.remask) a.actor.maskAt += w; if (a.unmask) a.actor.bareAt += w;          // (blinkHold: he blinks home that much later, actionKeys)
    }
    // (2026-12-23) Spiral Weave with an Echo of each of the five elements: the same, for its ending (js/fiveweave.js)
    if (attacking && last && a.id === 'spiralWeave' && a.echoes && new Set(a.echoes).size >= 5) { a.endT += FIVE_HOLD; a.tailLate = (a.tailLate || 0) + FIVE_HOLD; }
    // (2026-12-15) the user: "hero's final hits should have a bit more impact it feels kinda like he just finishes the last hit
    // and then jumps back ... especially quick slash. i feel like the attack after a clean button press should feel satisfying".
    // His last blow pressed clean: he holds the follow-through a beat (CLEAN_STAND) before he settles and goes home, and the view
    // gives that blow more weight (a.cleanStand, js/view.js heroLands). Only where his own tail plays (not a cut chain, a hop
    // back, a scene or a move on its own clock)
    if (attacking && last && g === 'clean' && a.actor.kind === 'hero' && !a.cut && !a.hopBack && !a.unmask && !a.remask && !m.ownClock && !m.pair && !m.scene && !m.song && T && T.length) {
      a.cleanStand = CLEAN_STAND; a.endT += CLEAN_STAND; a.tailLate = (a.tailLate || 0) + CLEAN_STAND;
    }
  }
  if (attacking && M.benchMend && (b.def.heal || b.def.healParty)) {
    const best = Math.max(heal || 0, ...(heals || []).map(h => h.heal || 0));
    const reserve = F.bench.filter(h => !h.down && h.hp > 0 && !h.off && h.hp < h.hpMax)
      .sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0];
    const n = reserve && Math.min(reserve.hpMax - reserve.hp, Math.round(best * M.benchMend));
    if (n > 0) {
      reserve.hp += n;
      fightEmit(F, 'a5Bench', { from: a.actor, n });
      fightBoonOnce(F, a, a.actor, 'benchMend');
    }
  }
  if (typeof GearPassives !== 'undefined') GearPassives.land(F, a, b, attacking, reaped, hpWas, wasDown, noMiss, spentAim);
  sigAfter(F, a, b, { attacking, g, inTime, evaded, beat, dmg, counter, heal, heals, broke: broke ? foe : null, wasDown });          // (plan 35)
  upAfter(F, a, b, { attacking, g, inTime, evaded, noMiss, dmg, crit, counter, splash, heals });          // (plan 70)
  fightOdLand(F, a, b, { attacking, g, dmg, crit, heal, heals, splash, reaped, reapedGold, bled, exposed, tempo, sunder });          // (v0.62.0)
  let h = F.digest;
  for (const v of [F.n, GRADES.indexOf(g), dmg, counter, crit ? 1 : 0, ...F.units.map(u => u.focus), ...F.units.map(u => u.heat), ...F.units.map(u => u.echoes.length), ...F.units.map(u => u.hp)]) h = Math.imul(h ^ v, 16777619) >>> 0;
  F.digest = h;
  // (v0.85.1) the blow that fells the last enemy: the view gives it a moment of its own
  const finale = attacking && !F.finaleSent && !F.units.some(q => q.side === 'enemy' && !q.down); if (finale) F.finaleSent = true;
  fightEmit(F, 'land', { finale, act: a, blow: b, grade: g, dmg, counter, party: partyCounter, crit, tempo, heal, d: b.d, broke: broke ? foe : null, splash, heals, ward, warded, shatter, thorn, sunder, marked, reaped, blessed, raised, gilded, reapedGold, bled, exposed, evaded, item });
  sigFlush(F);          // (plan 35) the boons' and relics' own moments, after the blow
}

// (plan 44, docs/plan/44-three-road-bosses.md 2.3) WET INK, the Ink Master's rule. An enemy blow with ink: n that isn't
// blocked perfectly or dodged in time leaves n strokes (twice that if it wasn't guarded in time) hanging by that fighter (u.ink: { id, slot, red, at }, INK_MAX at
// most). They stay with the fighter, on the bench too, and do nothing until a move with seal: true: one blow for each
// stroke on the field (inkSealPlan), guarded like any hit; the bench's go off with the first, for INK_BENCH of it,
// unguarded, and never fell anyone. Ways to take them down: any water spell of the party's with no key missed washes
// off every black one (red: true only goes the other ways); a perfect block of one of her other hits cuts one of that
// fighter's own; and a kit with ink: true that is broken (dazed) drops them all, the rest of a Seal too.
// Events: 'ink' { unit, stroke }, 'inkOff' { unit, strokes, how: 'wash' | 'cut' | 'daze' | 'burst' | 'fell' }, 'inkBench' { unit, dmg, n }.
// (step 4) A red stroke (s.red) hits harder at the Seal, INK_RED; one she has painted over (s.coat, her Second Coat: a
// blow with coat: true, on a.coat, the stroke it is for) counts double. Event 'inkCoat' { unit, stroke }. Her Long Scroll
// (m.scroll) ends with a Seal of whatever strokes are up then: inkScrollSeal, once its last blow has landed.
const INK_MAX = 3, INK_RED = 1.4, INK_COAT = 2, INK_BENCH = 0.5;
const inkTimes = s => (s.coat ? INK_COAT : s.red ? INK_RED : 1);
const inkCount = (F, bench) => F.units.concat(bench ? F.bench || [] : []).reduce((n, u) => n + (u.side === 'hero' && !u.down && u.ink ? u.ink.length : 0), 0);
const inkWater = a => a.move.el === 'water' || (a.move.blows || []).some(b => b.el === 'water');
function inkAdd(F, u, red) {
  if (u.down || u.ink.length >= INK_MAX) return;
  const s = { id: F.inkN = (F.inkN || 0) + 1, slot: [0, 1, 2].find(i => !u.ink.some(q => q.slot === i)), red: !!red, at: F.t };
  u.ink.push(s); fightEmit(F, 'ink', { unit: u, stroke: s });
}
function inkOff(F, u, L, how) {
  if (!L.length) return;
  u.ink = u.ink.filter(s => !L.includes(s)); fightEmit(F, 'inkOff', { unit: u, strokes: L, how });
}
function inkClear(F, how, keepRed) { for (const u of F.units.concat(F.bench || [])) if (u.ink && u.ink.length) inkOff(F, u, u.ink.filter(s => !keepRed || !s.red), how); }
function inkBroken(F, foe) {
  if (KITS[foe.kind].onBroken) KITS[foe.kind].onBroken(F, foe);          // (plan 44, Six-Shot) dazed half way through a reload
  if (!KITS[foe.kind].ink) return;
  inkClear(F, 'daze');
  const a = F.act; if (a && a.actor === foe && a.move.seal && a.blows.length > a.bi + 1) { a.blows.length = a.bi + 1; if (a.moveWas && a.bi < a.sealFrom) a.move = a.moveWas; }
}
// The Seal's blows: fighter by fighter (the one it aimed at first), each one's strokes close together and a longer beat
// before the next fighter's. m.sealAt: when the first goes off; m.sealGap: [between one fighter's, before the next's]
function inkSealPlan(F, a) {
  const m = a.move, D = a.blows[0].def, out = []; let t = a.t0 + m.sealAt, was = null;
  for (const u of foeRow(F, F.living('hero'), a)) for (const s of u.ink) {
    if (was) t += m.sealGap[was === u ? 0 : 1]; was = u;
    out.push({ def: s.red ? Object.assign({}, D, { str: D.str * inkTimes(s), wt: D.wt + (s.coat ? 5 : 3) }) : D, i: out.length, L: t, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt: u, stroke: s });
  }
  if (out.length) { a.blows = out; a.target = out[0].tgt; }
}
// The Long Scroll's own Seal: its last blow has landed, and each stroke still up is one more blow, m.sealAfter from then
function inkScrollSeal(F, a, b) {
  const G = MOVES.ikSign, m = a.move, t = b.L + m.sealAfter, q = { actor: a.actor, want: a.want, t0: t - G.sealAt, move: G, blows: [{ def: G.blows[0] }], target: a.target };
  a.stampT = b.L + m.stampAfter;
  inkSealPlan(F, q); if (!q.blows[0].stroke) return;
  a.sealFrom = a.blows.length; a.moveWas = m; a.move = Object.assign({}, m, { seal: true, tail: m.sealTail, end: G.end });
  for (const w of q.blows) { w.i = a.blows.length; w.def = Object.assign({}, w.def, { keys: m.sealKeys }); const p = a.blows[w.i - 1]; w.open = Math.max(w.L - Math.max(OPEN_MIN, F.win.good + 0.08), p.L + 0.02); a.blows.push(w); }
}
// after a blow has done its damage
function inkLand(F, a, b, o) {
  const u = a.target;
  if (o.attacking) { if (o.last && o.noMiss && inkWater(a) && inkCount(F, true)) inkClear(F, 'wash', true); return; }
  const perfect = o.g === 'clean' && b.key === 'act';
  if (b.stroke) {
    if (b.i === (a.sealFrom || 0)) for (const h of F.bench || []) if (!h.down && h.ink.length) {
      const n = h.ink.length, dmg = Math.min(h.hp - 1, Math.round(INK_BENCH * h.ink.reduce((k, s) => k + fightDamage(a.actor, h, MOVES.ikSign.blows[0], a.move, inkTimes(s), F.K), 0)));
      h.hp -= dmg; F.stats.taken += dmg; inkOff(F, h, h.ink.slice(), 'burst'); fightEmit(F, 'inkBench', { unit: h, dmg, n });
    }
    inkOff(F, u, u.ink.filter(s => s === b.stroke), perfect ? 'cut' : 'burst');
  } else if (b.def.coat) {          // (Second Coat: on the one stroke it is for. Blocked clean, that one is cut; taken, it is red and counts double)
    const s = a.coat; if (!s || u.down || !u.ink.includes(s)) return;
    if (perfect) inkOff(F, u, [s], 'cut');
    else if (!(b.key === 'dodge' && o.inTime) && !b.sidestep) { s.red = s.coat = true; s.coatAt = b.L; fightEmit(F, 'inkCoat', { unit: u, stroke: s }); }
  } else if (KITS[a.actor.kind].ink && !u.down) {
    if (perfect) inkOff(F, u, u.ink.slice().sort((p, q) => q.red - p.red || p.id - q.id).slice(0, 1), 'cut');
    else if (b.def.ink && !(b.key === 'dodge' && o.inTime) && !b.sidestep) for (let i = 0; i < b.def.ink * (o.inTime ? 1 : 2); i++) inkAdd(F, u, b.def.red);
  }
  if (a.move.scroll && !a.move.seal && b.def.rider) inkScrollSeal(F, a, b);
}
// a fighter who fell partway through a Seal takes their strokes with them: their blows are dropped and the rest close up
function inkSealNext(F, a) {
  const gone = b => b.i >= a.bi && b.tgt.down;
  if (!a.blows.some(gone)) return;
  const nx = a.blows[a.bi], keep = a.blows.filter(b => !gone(b)), k = keep.find(b => b.i >= a.bi);
  if (k) { const d = k.L - nx.L; for (const b of keep) if (b.i >= a.bi) { b.L -= d; b.open -= d; } }
  keep.forEach((b, i) => { b.i = i; }); a.blows = keep;
}

// Award a move's self-buff once per fighter, after scheduling its next turn.
// Interruptions and Arena openings take priority. A stolen buff stays stolen.
function fightEnemyBuff(F, a) {
  const u = a.actor, buff = a.move.enemyBuff;
  if (!buff || u.side !== 'enemy' || u.kind !== a.move.who || u.down || u.broken || u.arOpen || a.cut) return;
  const used = u.buffMoves || (u.buffMoves = new Set());
  if (used.has(a.id)) return;
  used.add(a.id);
  if (buff.id === 'haste') {
    u.haste = Math.max(u.haste || 0, buff.n);
    u.slow = 0;
    fightEmit(F, 'enemyHaste', { unit: u, kind: 'haste', n: u.haste });
  } else fightAfflict(F, u, buff.id, { n: buff.n, by: u });
}

// How far an action sets its fighter's next turn back: the move's delay, or for a hero what the
// fight's rules make of it (F.delayOf).
const fightDelay = (F, a) => (a.actor.side === 'hero' ? F.delayOf(a.move, a.actor) : a.move.delay || 1);

// The boss AI mutates its phase flags on selection. Check readiness before
// asking it to act. A protected opening can delay priority until the normal turn.
function fightPhaseMove(F, u, natural = false) {
  if (u.side !== 'enemy' || u.down || u.off || u.passive || u.arOpen ||
      F.script || F.turnFloor || F.hbmOrder || F.carry) return null;
  return KITS[u.kind]?.phaseMove?.(F, u, natural) || null;
}

// Phase changes clear even normally incurable ailments. Keep buffs, Study,
// Marks and boss-specific state. Let normal recovery handle the Broken pose,
// Stagger growth and retained Stagger. One Favor has a separate skip flag.
function fightPhaseCleanse(F, u) {
  for (const id in u.fx) if (FX[id]?.bad) {
    delete u.fx[id];
    fightEmit(F, 'fxEnd', { unit: u, id, how: 'cleanse' });
  }
  u.skip = u.agLose = false;
  u.slow = u.slowAt = u.exposed = u.static = 0;
  u.bleed = u.chill = u.ground = null;
  if (u.rodArrow) { u.rodArrow = 0; fightEmit(F, 'rodGone', { unit: u }); }
  u.glassMark = u.upOpen = u.upLit = null;
  // Delayed damage attached to this target. Hero-held counters stay intact.
  u.sticky = u.shock = u.hgCut = u.agBolt = null;
}

function fightPhasePriority(F) {
  for (const u of F.units) {
    const move = fightPhaseMove(F, u);
    if (!move) continue;
    fightPhaseCleanse(F, u);
    // Finish any same-turn replays, then put the phase ahead of ordinary
    // actions. Leave other clocks alone, even when this boss is already first.
    let next = Infinity;
    for (const q of F.units) {
      if (q === u || q.down || q.passive || q.next <= F.now + 0.001) continue;
      next = Math.min(next, q.next);
    }
    u.next = Math.min(u.next, Math.max(F.now + 0.001, next - 1e-6));
    if (u.phasePriority !== move) fightEmit(F, 'phasePriority', { unit: u, move });
    u.phasePriority = move;
    return;
  }
}

// A completed opener grants one normal turn. A cut-short opener, a defeated
// boss or an ordinary repeat of the same move earns none.
function fightPhaseContinues(a) {
  return a.phaseOpener && !a.cut && !a.actor.down && (!a.done || a.bi >= a.blows.length);
}

// Salt and weight add a share of a base turn after Haste/Slow. Immediate
// follow-ups have no recovery to modify. The forecast uses the same rule.
function fightRecoveryShift(u, delay) {
  if (u.side !== 'hero' || delay <= 1e-4) return 0;
  return (100 / u.spd) * ((u.brcSalt ? BRC_LATE * u.brcSalt : 0) + (u.nllW ? NLL_LATE * u.nllW : 0));
}
// Several hits can change the same hero's salt or weight. Keep any excess
// advance within this action so a later hit can undo it without losing time.
function fightShiftPending(F, h, share) {
  if (h === F.turn) return;
  const a = F.act, next = h.next + (100 / h.spd) * share - (a?.earlyBy?.get(h) || 0);
  h.next = Math.max(F.now, next);
  if (a && (next < F.now || a.earlyBy)) (a.earlyBy ||= new Map()).set(h, h.next - next);
}
function fightEndAction(F) {
  const a = F.act;
  F.lastAct = a; F.act = null;
  // the turn clock: the next turn comes sooner or later by the move's weight, and by Haste or Slow, which
  // wear off one action at a time (the action that gave the Haste is not sped up by it)
  const u = a.actor;
  const continuePhase = a.done && fightPhaseContinues(a);
  let k = 1;
  if (!continuePhase && !a.hasted) { if (u.haste > 0) { k = TEMPO.haste; u.haste--; } else if (u.slow > 0) { k = TEMPO.slow; u.slow--; } }
  if (!continuePhase && !a.free) {
    const delay = fightDelay(F, a);
    u.next = F.now + (100 / u.spd) * (delay * k + (a.pushed || 0));
    const shift = fightRecoveryShift(u, delay);
    if (shift) u.next = Math.max(F.now, u.next + shift);
    if (a.afterStun) u.stunGuard = false;
    fxActed(F, u);
  }
  if (a.hourglass && !u.down) u.next = F.now + 0.001;          // (plan 35, Hunter's Hourglass) the next turn at once
  upTurnEnd(F, a, u);          // (plan 91)
  if (a.atlasOpening) {
    const presses = fightPresses(a);
    if (presses.length && presses.every(b => b.grade === 'clean')) {
      u.atlasEl = a.atlasOpening;
      fightBoon(F, u, 'atlas');
    }
  }
  sigActEnd(F, a);          // (plan 35, Bell Toll)
  // (2026-12-15, Afterglow) their ultimate heals the party
  if (u.side === 'hero' && a.move.ult && !u.down) {
    const M = modsOf(F, u);
    if (M.heartChorus && GearPassives.share(F, u, M.heartChorus)) fightBoon(F, u, 'heartChorus');
    if (M.ultHeal) {
      for (const h of F.living('hero')) {
        const raw = Math.ceil(h.hpMax * M.ultHeal), n = Math.min(h.hpMax - h.hp, raw);
        if (n) { h.hp += n; fightEmit(F, 'heal', { unit: h, heal: n }); }
        if (M.harbour && raw > n) GearPassives.ward(F, u, h, Math.min(M.harbour, (raw - n) / h.hpMax));
      }
      fightBoon(F, u, 'ultHeal');
    }
  }
  if (a.partner && !a.partner.down) a.partner.next = Math.max(a.partner.next, F.now) + 100 / a.partner.spd;          // (plan 24) a pair move takes the partner's turn too          // (plan 18, hunter: a.free, her coming back down with the one she carried costs no turn)          // (v0.31.0) Weak, Blind, Silence, Confused count its actions
  if (typeof rivalAfter === 'function') rivalAfter(F, a);          // (plan 18, rival) a sloppy string brings his counter now; his own turn keeps its place
  // (plan 16, Bell Wardens) a kit with songUndo: any song of the party's (the healer's) undoes every harm it laid on the party
  if (u.side === 'hero' && a.move.song) for (const h of F.living('hero')) for (const id in h.fx) { const by = h.fx[id].by != null && F.units[h.fx[id].by]; if (by && FX[id] && FX[id].bad && KITS[by.kind].songUndo) { delete h.fx[id]; fightEmit(F, 'fxEnd', { unit: h, id, how: 'song', by: u }); } }
  if (!a.move.ally && a.blows.some(q => !q.def.beat)) { if (u.bless > 0) u.bless--; if (u.side === 'hero' && a.move.blows.length) u.acted = true; }          // (a blessing lasts that many of their attacks)
  // (v0.28.0) Expose lasts that many of his attacks after the one that gave it
  if (u.xp && a.blows.some(q => !q.def.beat)) { if (u.xp.fresh) u.xp.fresh = false; else if (--u.xp.n <= 0) u.xp = null; }
  // the mask goes back on once no enemy standing carries his Marks
  if (u.bare && !a.unmask && !F.living('enemy').some(q => q.marks > 0)) fightMask(F, u, a.remask);
  if (a.move.enemyBuff) fightEnemyBuff(F, a);
  if (a.move.selfFx && !u.down) fightAfflict(F, u, a.move.selfFx.id, { n: a.move.selfFx.n, by: u });          // (v0.62.2, the Millstone Man's Turn the Stone) a status on itself
  if (a.move.selfStr && !u.down) { u.st.str = Math.round(u.st.str * (1 + a.move.selfStr)); u.nails = (u.nails || 0) + 1; }          // (v0.63.0, the Road Ogre's Hammer It In) a nail in the club: his blows hit harder for the fight
  if (a.move.plateUp && u.platesMax) { u.plates = u.platesMax; fightPlates(u); fightEmit(F, 'plated', { unit: u }); }
  fightStrangerEnd(F, a);          // (plan 18, stranger) mends, relights, spent lamps, a call off the stage, and his yielding
  if (a.move.stance && !u.broken && !u.down) u.stance = a.move.stance;
  if (KITS[u.kind].actEnd && !u.broken && !u.down) KITS[u.kind].actEnd(F, u, a);          // (plan 44, the Ink Master) what it gets ready as its move ends
  if (u.grounded > 0 && !u.broken) u.grounded--;          // (plan 16, Thing on the Roof) a turn on the floor gone
  if (a.move.carry && typeof fightCarryStart === 'function') fightCarryStart(F, a);          // (plan 18, hunter) Snatch taken: she carries them off the stage
  fightBoonEnd(F, F.lastAct, F.lastAct && F.lastAct.actor);          // (plan 37)
  nmActEnd(F, F.lastAct);          // (plan 48)
  upActEnd(F);          // (plans 70 and 73) the follow-ups
  twActEnd(F, F.lastAct);          // (plan 50, Back to Back)
  cqActEnd(F, F.lastAct);          // (plan 45) Comes Back, Never Twice, Shut the Door, Stuck
  fightEmit(F, 'actEnd', { act: F.lastAct });
  if (!F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return; }
  if (!F.living('hero').length) { F.over = 'lost'; F.phase = 'over'; fightEmit(F, 'over', { result: 'lost' }); return; }
  if (u.side === 'hero' && !u.upOn && !a.free) fightPhasePriority(F);
  if (continuePhase && !u.down) {
    fightPhaseCleanse(F, u);
    u.next = F.now;
    F.phaseFollow = u;
    fightEmit(F, 'phaseReset', { unit: u });
  }
  F.phase = 'gap'; F.gapT = F.t + TURN_GAP + (F.followWait || 0); F.followWait = 0;          // (a follow-up plays out first)
}

function fightMask(F, u, shown) { u.bare = false; u.bareAt = undefined; u.maskAt = undefined; upFastSet(F, u); fightEmit(F, 'mask', { unit: u, shown: !!shown }); }

const SWAP_T = 1.05;          // (v0.38.0) how long a swap's run takes before the newcomer acts
function swapTarget(F, inn) {
  const L = F.living('enemy');
  if (!L.length) return null;
  return L.includes(F.ciLast) ? F.ciLast : L.reduce((b, q) => Math.abs(q.x - inn.x) < Math.abs(b.x - inn.x) ? q : b);
}
function fightSwap(F, out, inn) {
  const i = F.units.indexOf(out), bi = (F.bench || []).indexOf(inn);
  if (i < 0 || bi < 0 || out.side !== 'hero' || out.kind === 'hero' || inn.down || F.over || out.off) return false;          // (plan 18, hunter: not one who is carried off)
  if (F.phase !== 'menu' || (F.turn && F.turn.side !== 'hero')) return false;
  if (F.canSwap && !F.canSwap()) return false;          // (one swap a turn)
  const acting = F.turn === out;
  F.swapLock = F.stats.turns + (acting ? 1 : 0);
  inn.id = out.id; inn.x = out.x; inn.y = out.y;
  F.units[i] = inn; F.bench[bi] = out; out.id = -1;
  if (acting) { inn.next = F.now - 1e-6; F.turn = null; F.phase = 'gap'; F.gapT = F.t + SWAP_T; }
  else inn.next = Math.max(F.now, out.next);
  inn.brace = false;
  if (out.fx && out.fx.burn) delete out.fx.burn;          // (v0.77.0, plan 27) the bench puts out Burn
  out.static = 0;          // (plan 27 step 6) and grounds Static
  F.stats.swaps = (F.stats.swaps || 0) + 1;
  fightEmit(F, 'swap', { out, inn, acting, slot: i });
  const incoming = modsOf(F, inn);
  if (incoming.arrivalAim && inn.steady < inn.steadyMax) {
    inn.steady = Math.min(inn.steadyMax, inn.steady + incoming.arrivalAim);
    fightBoon(F, inn, 'arrivalAim');
  }
  if (incoming.arrivalMarks && inn.markMax && !inn.bare) {
    const target = swapTarget(F, inn);
    if (target && target.marks < inn.markMax) {
      target.marks = Math.min(inn.markMax, target.marks + incoming.arrivalMarks);
      fightBoon(F, inn, 'arrivalMarks');
    }
  }
  if (F.mods.passTorch) inn.torchReady = F.mods.passTorch;
  // Only a voluntary swap counts. The first departure is spent even if better shields are up.
  if (F.mods.partingWard && !out.down && !out.parted) {
    out.parted = true;
    const n = Math.ceil(out.hpMax * F.mods.partingWard);
    let protectedAny = false;
    for (const h of F.living('hero')) {
      if (h === inn || h.off || (h.ward && h.ward.n >= n)) continue;
      h.ward = { n, max: n, by: -9 };
      protectedAny = true;
    }
    if (protectedAny) fightBoon(F, null, 'partingWard');
  }
  for (const h of [out, inn]) {
    const n = modsOf(F, h).relayFocus;
    if (n && !h.relayUsed) { h.relayUsed = true; fightGain(inn, n); fightBoon(F, h, 'relayFocus'); }
  }
  return true;
}

// ---------------------------------------------------------------- what happens as a turn starts
// (2026-12-24, the user: "any sort of 'start of turn' effect should have that few seconds to do what its supposed to before the
// enemy acts/player acts") What a turn starts with plays on its own, before the menu opens or the enemy moves: fightTurnFx does
// the next step of TURN_STEPS for whoever is up, and when a step did something you can see, the gap goes on for TURN_FX_T
// seconds before the next one. A turn with nothing at its start begins at once, as before.
// To add one: emit it from a step (or wrap turnMends / anyFoeTurn) and give its event a time in turnFxTime.
const TURN_FX_T = { cut: 2.3, blow: 1.3, tick: 1.2, mend: 1.0, kindle: 1.25 };
function turnFxTime(type, d) {
  if (type === 'bleed' || type === 'fxTick' && d.dmg) return TURN_FX_T.tick;
  if (type === 'heal' || type === 'fxTick') return TURN_FX_T.mend;
  if (type === 'kindle') return TURN_FX_T.kindle;
  if (type === 'boonHit' || type === 'fxEnd' && d.how === 'fall') return TURN_FX_T.blow;
  if (type === 'sig') return d.id === 'hgCut' ? TURN_FX_T.cut : ['anyBoom', 'anyShockBoom', 'groundBurn', 'nobRead'].includes(d.id) ? TURN_FX_T.blow : 0;
  return 0;
}
// the living fighter whose next turn comes first (by speed and by the weight of what it last did)
function turnPick(F) {
  // The transition ended. Use the regular turn pipeline, winning even an
  // exact clock tie, without pushing any other fighter back.
  if (F.phaseFollow && !F.phaseFollow.down && !F.phaseFollow.off) return F.phaseFollow;
  let u = null;
  for (const c of F.units) if (!c.down && !c.passive && (!u || c.next < u.next - 1e-9)) u = c;
  // (v0.20.0) a script can say whose turn it is: the others wait until after it, so the clock never runs back
  const f = F.script && F.script.next(F);
  if (f && !f.down && f !== u) { for (const c of F.units) if (c !== f && !c.down && !c.passive && c.next <= f.next) c.next = f.next + 0.001 * (c.id + 1); u = f; }
  return u;
}
function turnReady(F) {}          // before anyone is picked (js/outrider-gifts.js wraps it)
// what mends or warms a fighter as their turn comes
function turnMends(F, u) {
  // (v0.26.0) her lantern's glow: as her turn comes, whoever of the party is lowest is mended a little, more with her Resonance
  if (u.chimeMax && u.chime > 0 && modsOf(F, u).glowMore) {          // (v0.27.0) only with Warm Lantern now: she is no longer a mend every turn
    const extra = modsOf(F, u).dayGlow || 0;
    const hurt = F.living('hero').filter(q => q.hp < q.hpMax).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id);
    for (const low of hurt.slice(0, extra ? 2 : 1)) {
      const n = Math.min(low.hpMax - low.hp, Math.max(1, Math.round(GLOW_HEAL * u.st.mag * DMG_K * u.chime * (1 + extra))));
      low.hp += n; fightEmit(F, 'heal', { unit: low, heal: n, glow: u });
    }
    if (hurt.length) fightBoon(F, u, 'glowMore');
  }
  if (u.side === 'hero' && u.heatMax && u.heat >= u.heatMax && u.hp < u.hpMax && modsOf(F, u).upWarm) { const n = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * modsOf(F, u).upWarm)); u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); fightBoon(F, u, 'upWarm'); }          // (plan 70, Warm Inside)
  if (u.upVerse) upSecondVerse(F, u);          // (plan 91)
}
// one at a time, each with its own moment. S.fr: what the turn is lost to ('' if it isn't)
const TURN_STEPS = [
  (F, u) => {
    if (u.side !== 'enemy') return;
    if (fightPhaseMove(F, u, true)) fightPhaseCleanse(F, u);
    if (typeof anyFoeTurn === 'function') anyFoeTurn(F, u);  // Sticky Charge, Aftershock, Gate Sword
  },
  (F, u, S) => {
    // (v0.28.0) Bleed: as its turn comes, it bleeds (through any defence), until the ticks run out
    if (u.bleed && u.bleed.n > 0) {
      const n = Math.min(u.hp, u.bleed.dmg), by = F.units[u.bleed.by];
      // (v0.30.4) anyone can bleed (the user: "enemies will def be able to apply bleeding later"): what the party bleeds
      // isn't damage dealt, and the last of the party bleeding out loses the fight
      fightHurt(F, u, n); if (u.side === 'enemy') F.stats.dealt += n;
      if (--u.bleed.n <= 0) u.bleed = null;
      fightEmit(F, 'bleed', { unit: u, dmg: n, by });
      if (u.down) return;
    }
    if (u.side === 'enemy') sigTurnStart(F, u);          // (plan 35) Burning Ground under it
    S.fr = fxTurnStart(F, u);          // (v0.31.0) its statuses: the ticks, doom, the turns left, and whether it loses this turn
  },
  (F, u, S) => {
    if (S.fr || u.skip) return;
    turnMends(F, u);
    // (v0.52.0) Kindle: a full gauge kindles them now; kindled, it burns down a third each turn, then goes out
    if (F.kindle && u.side === 'hero') {
      if (u.kindled) { if (--u.kindled <= 0) { u.kindled = 0; u.kin = 0; fightEmit(F, 'kindleEnd', { unit: u }); } else u.kin = Math.round(KINDLE_MAX * u.kindled / KINDLE_TURNS); }
      else if ((u.kin || 0) >= KINDLE_MAX) { u.kindled = KINDLE_TURNS; u.kinT = F.t; F.stats.kindles = (F.stats.kindles || 0) + 1; fightEmit(F, 'kindle', { unit: u }); }
    }
  },
  (F, u, S) => { if (!S.fr && !u.skip && u.side === 'hero' && u.nobRead) nobReadBack(F, u); },          // (plan 51, Read It Again) the spell she kept goes off again, and that may have been the last of them
  (F, u, S) => { if (!S.fr && !u.skip && u.side === 'hero' && u.cqBack) cqComeBack(F, u); },          // (plan 45, Comes Back) and it may have been the last of them
];
// they fell to it: the fight may be over. True when the turn goes no further
function turnFell(F, u) {
  if (F.over) return true;
  if (!u.down) return false;
  u.tsFx = null;
  if (!F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
  else if (!F.living('hero').length) { F.over = 'lost'; F.phase = 'over'; fightEmit(F, 'over', { result: 'lost' }); }
  else { F.phase = 'gap'; F.gapT = Math.max(F.gapT, F.t + TURN_GAP + 0.3); }
  return true;
}
// The gap before a turn is up: play what it starts with. True while there is something to watch; false when the turn can begin.
function fightTurnFx(F) {
  if (F.over || F.carry) return false;
  F.fxHold = 0; turnReady(F);
  for (const c of F.units) if (c.down) c.tsFx = null;
  const u = turnPick(F);
  if (u && !u.off && !F.fxHold) { const S = u.tsFx || (u.tsFx = { i: 0, fr: '' }); while (S.i < TURN_STEPS.length && !F.fxHold && !u.down && !F.over) TURN_STEPS[S.i++](F, u, S); }
  const T = F.fxHold; F.fxHold = null;
  if (u && turnFell(F, u)) { if (!F.over) F.gapT = Math.max(F.gapT, F.t + T); return true; }
  if (!T) return false;
  F.phase = 'gap'; F.gapT = Math.max(F.gapT, F.t + T); return true;
}
function fightNextTurn(F) {
  const u = turnPick(F), follow = F.phaseFollow === u;
  if (F.phaseFollow) F.phaseFollow = null;
  F.turn = u; F.now = u.next; if (!u.upOn) F.stats.turns++;
  if (u.side === 'hero') u.pushed = 0;
  if (u.lockGuard > 0) u.lockGuard--;          // (v0.87.4) a boss's guard against Stun and Frozen wears off, one of its turns at a time
  const on = !!u.upOn; if (!on) { u.upHelped = false; u.upReplay = null; }          // (plan 91) her turn goes on: it isn't counted again
  if (u.side === 'hero' && !on) { u.turnN = (u.turnN || 0) + 1; u.calm = Math.min(5, (u.calm || 0) + 1); }          // (2026-12-15, Slow Fuse and Untouched)
  if (u.side === 'hero' && !on) { fightOd(F, u, 'ally', OD_GAIN.turn); if (u.hp < u.hpMax / 2) fightOd(F, u, 'daredevil', OD_GAIN.lowTurn); }          // (v0.62.0)
  if ((F.carry || u.off) && typeof fightCarryTurn === 'function' && fightCarryTurn(F, u)) return;          // (plan 18, hunter) she comes back down with the one she carried
  if (u.bare && !on && --u.bareTurns <= 0) fightMask(F, u);
  u.brace = false;
  if (u.exposed > 0 && !on) u.exposed--;          // (v0.30.0) Exposed wears off as its turns come
  // what the turn starts with has been played by now (fightTurnFx); anything left of it (a check that calls this itself) goes at once
  const S = u.tsFx || { i: 0, fr: '' }; u.tsFx = null;
  while (S.i < TURN_STEPS.length && !u.down && !F.over) TURN_STEPS[S.i++](F, u, S);
  if (turnFell(F, u)) return;
  const phase = fightPhaseMove(F, u, true);
  if (phase) fightPhaseCleanse(F, u);
  if (u.phasePriority) u.phasePriority = null;
  const fr = phase ? '' : S.fr;
  // a ward lasts until its caster's next turn
  if (!on && !(u.side === 'hero' && modsOf(F, u).upStays)) for (const h of F.units) if (h.ward && h.ward.by === u.id) h.ward = null;          // (plan 91: Stays Up. on: her turn never ended)
  u.upOn = false; upWeakAll(F);
  if (u.skip) {
    // broken: it lies dazed through this turn (lost), still broken, so the hero gets a turn on it
    u.next = F.now + breakWait(u, Number(u.skip));
    u.skip = u.skip > 1 ? u.skip - 1 : false;          // (plan 37, Heavy Fall: down a turn longer)
    fightEmit(F, 'lost', { unit: u });
    F.phase = 'gap'; F.gapT = F.t + TURN_GAP + 0.3;
    return;
  }
  if (fr) {
    // (v0.31.0) asleep, frozen, stunned, or it hurt itself in its confusion: the turn goes by
    u.next = F.now + 100 / u.spd; fxActed(F, u);
    fightEmit(F, 'lost', { unit: u, why: fr });
    F.phase = 'gap'; F.gapT = F.t + TURN_GAP + 0.3;
    return;
  }
  if (u.open) { u.open = false; fightPlates(u); fightEmit(F, 'shut', { unit: u }); }   // its lifted plates close as its turn comes
  if (u.broken) {
    // the turn after: it gets up, the gauge empty, and acts
    u.broken = false; u.stag = 0; const keep = u.stagKeep || 0; u.stagKeep = 0;
    u.stagMax0 = u.stagMax0 || u.stagMax; u.dazes = (u.dazes || 0) + 1; u.stagMax = Math.round(u.stagMax0 * (1 + STAG_GROW * u.dazes));          // (v0.87.4) harder each time
    if (keep) u.stag = Math.round(u.stagMax * keep);          // (Stormglass Lens, an enemy on its own)
    if (KITS[u.kind].grounded) u.grounded = KITS[u.kind].grounded;          // (plan 16, Thing on the Roof) it gets up on the floor
    fightEmit(F, 'recover', { unit: u });
  }
  if (u.side === 'hero' && !on) { u.slateUsed = false; if (F.mods.turnFocus) { fightGain(u, F.mods.turnFocus); fightBoon(F, u, 'turnFocus'); } }          // (plan 37)
  if (!on) nmTurn(F, u);          // (plan 48, the Five-Piece Sword)
  if (!on) qnTurn(F, u);          // (plan 49, Full Moon, Sleep It Off)
  fightEmit(F, 'turn', { unit: u });
  if (u.side === 'hero') { if (u.upReplay) upPlayAgain(F, u); else F.phase = 'menu'; }          // (plan 91, Twice Learned)
  else {
    // an enemy goes for one hero; with a party, which one comes from its own dice
    let id = (F.script && F.script.move(F, u)) || KITS[u.kind].ai(F, u);
    if (u.learn && !F.script && typeof learnPick === 'function') id = learnPick(F, u, id);          // (plan 16, monsters learn)
    const hs = F.living('hero');
    // (v0.31.0) silenced: a spell gives way to its first move that isn't one; with none, the turn goes by
    if (fxHas(u, 'silence') && fxSpell(MOVES[id])) {
      id = (KITS[u.kind].moves || []).find(k => !fxSpell(MOVES[k]));
      if (!id) { u.next = F.now + 100 / u.spd; fxActed(F, u); fightEmit(F, 'lost', { unit: u, why: 'silence' }); F.phase = 'gap'; F.gapT = F.t + TURN_GAP + 0.3; return; }
    }
    // (plan 16, monsters learn) a move with aimBack goes for whoever stands furthest back (the party's back row)
    const aimK = (MOVES[id].aimAt && MOVES[id].aimAt(F, u)) || (MOVES[id].aimKind && hs.find(q => q.kind === MOVES[id].aimKind));          // (plan 21, Sable: aimAt, the one whose spell he throws back)          // (plan 18, stranger) a move made for one of them (Banked Fire: the hero)
    const hsv = hs.filter(q => !q.veiled), pool0 = hsv.length ? hsv : hs, pool = F.reach ? F.reach(u, id, pool0) : pool0;          // (F.reach: with all five on the stage, the ones in front, js/fivestage.js)
             // (v0.82.0, plan 29) one in the mist is passed over while anyone else stands
    const taunt = upTaunter(F, pool);          // (plan 70, Over Here!)
    u.pushed = 0; // Only a real enemy action refreshes its delay allowance.
    fightStart(F, u, id, aimK ? aimK : taunt ? taunt : MOVES[id].aimBack && pool.length > 1 ? pool.reduce((b, q) => (q.x < b.x ? q : b)) : pool.length > 1 ? upPick(F, pool, F.aimRng()) : pool[0]);
    // Crossing two thresholds in one hit cannot chain a third action.
    if (!follow && phase && id === phase && F.act?.id === phase && F.act.actor === u) F.act.phaseOpener = true;
  }
}

// How heavy a blow looks (0 to about 1.3), for its freeze, its sounds and how far it throws the target.
function blowWeight(def, mass = 1) {
  return clamp((def.wt - 3) / 7, 0, 1.3) * (def.burst || def.pierce ? 1.25 : 1) * (0.85 + 0.15 * mass);
}
// (v0.57.1, from view.js: the engine leaves room for the hold when a move ends) the hold on contact for a blow of weight w, by timing: a clean heavy blow holds about 0.15 s
const freezeOf = (g, w) => g === 'clean' ? 0.07 + 0.06 * w : g === 'good' ? 0.045 + 0.04 * w : 0.02 + 0.02 * w;

// ---------------------------------------------------------------- (plan 35) signature boons, pair boons and relics
// The user approved plan 35 (2026-12-09): "signature boons" that change how one of a fighter's moves works, each with its
// own effect on screen, levels I to III when picked again (js/sigboons.js has the cards), pair boons, and relics that
// change how something plays rather than adding a number. Their rules are here, read from each fighter's mods (the boon
// mods count levels: 1, 2 or 3); what they look like is js/sigfx.js, from the 'sig' events these send. A sig event sent
// while a blow lands waits in F.sigQ and goes out just after that blow's 'land', so the view has seen the blow first.
// Every default changes nothing.
const SIG = {
  ground: [2, 3, 4],          // Burning Ground: how many of the enemy's turns the fire lasts
  ret: [0.5, 0.75, 1],        // Return Cut: the second cut, a share of the counter
  flare: [1 / 2, 3 / 4, 1],              // Flare: what the burst does to every other enemy, a share of the last cut
  overflow: [0.4, 0.6, 0.8],  // Overflow: the copy, a share of the spell
  brittle: [0.8, 1.2, 1.6],   // Brittle: added to the physical hit that shatters the Chill
  rain: [0.08, 0.12, 0.16],   // Spring Rain: the share of max HP it heals
  step: [1, 2, 3],            // Riposte Step: Marks for a dodge in time (once an enemy move)
  echo: [0.8, 1.1, 1.4],      // Afterimage: the copy's cut, a share of the last cut
  ricochet: [0.4, 0.6, 0.8],  // Ricochet: the bounce, a share of the shot
  roots: 0.4, rootStag: [0.1, 0.2, 0.3], // Spreading Roots: how far every other enemy's next turn is pushed back (a share of its wait), and how much of its stagger bar they fill (a lone enemy's own). The levels raise only the bar: the delay limit would eat the rest
  fireArrow: [1, 2, 3],       // Fire Arrows: Burn stacks
  ring: [0.9, 1.35, 1.8],     // Ringing Note: the note's MAG scaling (once, one and a half times and twice her Lantern Song's hit)
  cup: [0.5, 0.75, 1],        // Overflowing Cup: the share of the overflow that becomes a shield
  toll: [1, 2, 2],            // Bell Toll: Focus to everyone (III: on every third song)
  steam: 1, cupCap: 0.3,    // Steam's MAG scaling on each enemy; the Cup's shield at most this share of max HP
};
const sigLv = (arr, L) => arr[clamp(Math.round(L), 1, arr.length) - 1];
// what an enemy blow aimed at a hero in time looks like: (Oathbell) the first blocks of a fight with any press at all
// are clean ones
function sigOath(F, a, b) {
  const u = a.target, n = u && u.side === 'hero' ? modsOf(F, u).oathBlock || 0 : 0;
  if (!n || b.key !== 'act' || b.grade === 'clean' || (u.oathN || 0) >= n) return;
  u.oathN = (u.oathN || 0) + 1; b.grade = 'clean'; b.oath = true;
}
// A party blow about to land on an enemy for dmg: (Brittle) a physical hit on a chilled enemy shatters the Chill
function sigPreHit(F, a, b, dmg, phys, beat) {
  const t = a.target;
  if (t.chill && phys && !beat && dmg > 0) {
    const k = t.chill.k, by = F.units[t.chill.by];
    t.chill = null;
    const add = Math.round(dmg * k);
    F.sigQ = F.sigQ || []; F.sigQ.push({ id: 'shatter', unit: t, by, from: a.actor, dmg: add, act: a });
    return dmg + add;
  }
  return dmg;
}
// A heal of from's put n more than the target needed: (Overflowing Cup) the rest becomes a shield
function sigOverheal(F, from, to, over, a) {
  const L = modsOf(F, from).sigCup || 0;
  if (!L || over <= 0 || to.down) return;
  const n = Math.min(Math.ceil(to.hpMax * SIG.cupCap), Math.round(over * sigLv(SIG.cup, L)));
  if (n <= 0) return;
  const w = to.ward && to.ward.by === -9 ? to.ward : null, now = w ? Math.min(Math.ceil(to.hpMax * SIG.cupCap), w.n + n) : n;
  to.ward = { n: now, max: Math.max(now, w ? w.max : 0), by: -9 };
  F.sigQ = F.sigQ || []; F.sigQ.push({ id: 'cup', unit: to, from, n, act: a });
}
// An extra hit of a boon or relic on enemy o for n: hurt, counted, and whether it fell to it
function sigHit(F, o, n) {
  if (!o || o.down || n <= 0) return { dmg: 0, killed: false };
  n = Math.max(1, Math.round(n));
  fightHurt(F, o, n); F.stats.dealt += n; if (n > F.stats.best) { F.stats.best = n; F.stats.bestBy = null; }
  return { dmg: n, killed: !!o.down };
}
// Spreading Roots: who the roots run on to from t (nobody: it stands alone). Things that never take a turn (a planted rod, a lamp, a coffin) are nobody
const rootsTo = (F, t) => F.living('enemy').filter(o => o !== t && !o.off && !o.passive);
const sigOther = (F, t) => F.living('enemy').filter(q => q !== t && !q.off).sort((p, q) => Math.abs(p.x - t.x) - Math.abs(q.x - t.x) || p.id - q.id)[0] || null;
// Only a voluntary swap can earn these. A timed press and its auto damage
// are separate blows for Sophie and Celestia. Resolve once on the damage.
function cleanEntry(F, u, t) {
  const M = F.mods;
  if (M.entryHaste && F.ciAt != null) {
    F.ciCut = 1;
    if (M.entryRefund) fightGain(u, M.entryRefund);
    fightBoon(F, null, 'entryHaste');
  }
  if (M.entryWard) {
    const n = Math.ceil(u.hpMax * M.entryWard);
    if (!u.ward || u.ward.n < n) {
      u.ward = { n, max: n, by: -9 };
      fightBoon(F, null, 'entryWard');
    }
  }
  if (M.entryVuln && !t.down && fightAfflict(F, t, 'vuln', { n: M.entryVuln, by: u })) fightBoon(F, null, 'entryVuln');
  if (M.entryFocus) {
    const others = F.living('hero').filter(q => q !== u && q.focus < FOCUS_MAX);
    for (const q of others) fightGain(q, M.entryFocus);
    if (others.length) fightBoon(F, null, 'entryFocus');
  }
  if (M.entryCharge && F.odOn && u.od < OD_MAX) {
    fightOdAny(F, u, M.entryCharge);
    fightBoon(F, null, 'entryCharge');
  }
}

// After a blow has landed (every kind: a hit, a heal, a block, a dodge): the boons and relics that answer it
function sigAfter(F, a, b, c) {
  const Q = F.sigQ = F.sigQ || [], m = a.move, u = a.actor, t = a.target, last = b.i === a.blows.length - 1;
  const send = o => { Q.push(Object.assign({ act: a, blow: b }, o)); };
  if (!c.attacking && c.counter > 0 && t && t.side === 'hero' && typeof anyCountered === 'function') anyCountered(F, a, b, c, send);          // (2026-12-15, Copycat Counter)
  if (c.attacking) {
    const M = modsOf(F, u), allClean = fightPresses(a).every(q => q.grade === 'clean'), hit = c.inTime && !c.evaded && !c.beat;
    if (a.comeIn === 'swap' && last && hit && allClean && c.dmg > 0 && !c.wasDown) cleanEntry(F, u, t);
    if (u.kind === 'hero' && hit && c.dmg > 0 && t.side === 'enemy') t.heroHit = F.heroAct;
    // ---- (2026-12-15) the general boons, for anyone who holds them (js/boons-any.js)
    if (t.side === 'enemy' && u.side === 'hero' && typeof anyAfterHit === 'function') anyAfterHit(F, a, b, c, M, send, last, allClean, hit);
    if (t.side === 'enemy' && u.side === 'hero') {
      if (M.mercyCrit && b.crit && hit && !t.down && !fightBossy(t) && !t.minHp && t.hp < t.hpMax * M.mercyCrit) send(Object.assign({ id: 'anyMercy', unit: t, from: u }, sigHit(F, t, t.hp))), fightBoon(F, u, 'mercyCrit');
      if (M.poisonClean && c.g === 'clean' && hit && c.dmg > 0 && !t.down && !fxHas(t, 'poison') && fightAfflict(F, t, 'poison', { n: M.poisonClean, by: u })) { send({ id: 'anyNail', unit: t, from: u }); fightBoon(F, u, 'poisonClean'); }
      if (M.jumpSpark && hit && c.dmg > 0 && fightCount(F, u, 'jumpSpark', M.jumpSpark)) { const o = sigOther(F, t) || (!t.down ? t : null); if (o) { send(Object.assign({ id: 'anySpark', unit: o, from: u, at0: t }, sigHit(F, o, c.dmg * 0.5))); fightBoon(F, u, 'jumpSpark'); } }          // (alone, it was counted and nothing jumped)
      if (M.oilKill && !c.wasDown && t.down) { const L = F.living('enemy').filter(o => !o.off && fightAfflict(F, o, 'burn', { by: u })); if (L.length) send({ id: 'anyOil', unit: t, from: u, hits: L }); fightBoon(F, u, 'oilKill'); }
    }          // (for Fire Arrows: the hero's latest action struck it)
    // ---- the hero: the last of his Three cuts
    if (a.id === 'heroChain' && last && !c.evaded) {
      if (M.sigGround && c.inTime && !t.down) { t.ground = { n: sigLv(SIG.ground, M.sigGround), by: u.id, t0: F.t }; send({ id: 'ground', unit: t, from: u }); }
      if (M.sigFlare && allClean && c.dmg > 0) {
        const L = F.living('enemy').filter(o => o !== t), hits = L.map(o => Object.assign({ unit: o }, sigHit(F, o, c.dmg * sigLv(SIG.flare, M.sigFlare))));
        send({ id: 'flare', unit: t, from: u, hits });
      }
    }
    // ---- the mage: a spell's last blow
    if (u.kind === 'mage' && last && m.kind === 'cast') {
      const el = m.el, landed = c.g !== 'miss';
      if (M.sigOverflow && !m.ally && allClean) {
        const tot = a.blows.reduce((n, q) => n + (q.dmg || 0), 0), o = sigOther(F, t) || (!t.down ? t : null);
        if (tot > 0 && o) send(Object.assign({ id: 'overflow', unit: o, from: u, el: el || 'storm', at0: t }, sigHit(F, o, tot * sigLv(SIG.overflow, M.sigOverflow))));
      }
      if (M.sigBrittle && el === 'frost' && !m.ally && landed && !t.down) { t.chill = { k: sigLv(SIG.brittle, M.sigBrittle), by: u.id }; send({ id: 'chill', unit: t, from: u }); }
      if (M.sigRain && el === 'water' && landed) {
        const low = F.living('hero').filter(h => h.hp < h.hpMax).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0];
        if (low) { const n = Math.min(low.hpMax - low.hp, Math.ceil(low.hpMax * sigLv(SIG.rain, M.sigRain))); low.hp += n; send({ id: 'rain', unit: low, from: u, heal: n }); }
      }
      // (Steam) any water spell of hers, a heal too, while an enemy burns: the steam off it hits every enemy
      const hot = F.living('enemy').find(o => fxHas(o, 'burn'));
      if (M.pairSteam && el === 'water' && landed && !a.steamed && hot) {
        a.steamed = true;
        const hits = F.living('enemy').map(o => Object.assign({ unit: o }, sigHit(F, o, fightDamage(u, o, { mag: SIG.steam }, null, 1, F.K))));
        send({ id: 'steam', unit: hot, from: u, hits });
      }
    }
    // ---- the duelist
    if (u.kind === 'duelist') {
      if (M.sigEcho && a.id === 'duelString' && last && hit && c.dmg > 0 && !t.down) send(Object.assign({ id: 'echo', unit: t, from: u }, sigHit(F, t, c.dmg * sigLv(SIG.echo, M.sigEcho))));
      if (M.sigEncore && a.spent && !a.encored && !c.wasDown && t.down) {
        a.encored = true;
        const o = sigOther(F, t);
        if (o) {
          const L = M.sigEncore, n = Math.min(u.markMax, L >= 3 ? a.spent.n + 1 : L >= 2 ? a.spent.n : Math.ceil(a.spent.n / 2)), m0 = o.marks;
          o.marks = Math.min(u.markMax, o.marks + n); if (L >= 2 && a.spent.gold) o.gold = Math.min(o.marks, (o.gold || 0) + a.spent.gold);
          send({ id: 'encore', unit: o, from: u, at0: t, n: o.marks - m0 });
        }
      }
      // (relic: Wyrmchain Foil) every third clean cut of one of his attacks strikes another enemy too
      if (M.chainThird && c.g === 'clean' && !c.beat && !c.evaded && c.dmg > 0) {
        a.cleanN = (a.cleanN || 0) + 1;
        if (a.cleanN % 3 === 0) { const o = sigOther(F, t) || (t.down ? null : t); if (o) { send(Object.assign({ id: 'chain', unit: o, from: u, at0: t }, sigHit(F, o, c.dmg * M.chainThird))); fightBoonOnce(F, a, u, 'chainThird'); } }
      }
    }
    // ---- the archer: a shot
    if (u.kind === 'archer' && (b.def.arrow || b.input === 'hold') && !c.beat) {
      if (M.sigRicochet && c.g === 'clean' && c.dmg > 0 && !m.all) {
        const o = sigOther(F, t) || (!t.down ? t : null);
        if (o) send(Object.assign({ id: 'ricochet', unit: o, from: u, at0: t }, sigHit(F, o, c.dmg * sigLv(SIG.ricochet, M.sigRicochet))));
      }
      // (Spreading Roots, 2026-12-31; it was Pinned, whose longer delay on the same enemy the delay limit always ate) the roots run on to every other enemy: later turns, fuller
      // stagger bars. On a lone one they fill its own bar: that's in fightResolve, before the blow asks whether it breaks (a.rootStag)
      if (M.sigPin && a.id === 'pinShot' && c.g === 'clean' && !c.evaded && !a.rooted) {
        a.rooted = true; const to = rootsTo(F, t).map(o => {
          const h = Object.assign({ unit: o }, fightPush(F, o, SIG.roots)); if (!o.stagMax || o.broken) return h;
          const s0 = o.stag; o.stag = Math.min(o.stagMax, o.stag + o.stagMax * sigLv(SIG.rootStag, M.sigPin)); h.stag = o.stag - s0;
          if (o.stag >= o.stagMax) { h.broke = o.broken = o.skip = true; o.stance = null; inkBroken(F, o); upBroke(F, o, u); if (F.mods.starFall) (F.nmBroke = F.nmBroke || []).push({ u: o, by: u }); fightOdBreak(F, o, u); }
          return h;
        });
        if (to.length || a.rootStag) send({ id: 'roots', unit: t, from: u, act: a, to, stag: a.rootStag || 0 });
      }
      if (M.sigFireArrow && hit && c.dmg > 0 && !t.down && F.heroAct && t.heroHit === F.heroAct && !(a.sigFired || []).includes(t)) {
        (a.sigFired = a.sigFired || []).push(t);
        for (let k = 0; k < sigLv(SIG.fireArrow, M.sigFireArrow); k++) fightAfflict(F, t, 'burn', { by: u });
        send({ id: 'fireArrow', unit: t, from: u });
      }
      if (M.pairHunt && hit && !t.down && t.marks > 0) {
        const d = F.units.concat(F.bench || []).find(q => q.side === 'hero' && q.markMax);
        if (d && t.marks < d.markMax) { t.marks++; send({ id: 'hunt', unit: t, from: u }); }
      }
    }
    // ---- the healer: a song's end, and her heals
    if (u.kind === 'healer') {
      const answered = a.blows.every(q => !q.def.answer || q.grade === 'clean');
      if (M.sigRing && m.song && last && answered) {
        const o = F.living('enemy').filter(q => !q.off).sort((p, q) => p.x - q.x || p.id - q.id)[0];
        if (o) send(Object.assign({ id: 'ring', unit: o, from: u }, sigHit(F, o, fightDamage(u, o, { mag: sigLv(SIG.ring, M.sigRing) }, null, 1, F.K))));
      }
      if (M.pairLantern && !a.lanterned && (c.heal > 0 || (c.heals || []).some(h => h.heal > 0))) {
        const h = F.living('hero').find(q => q.kind === 'hero' && q.heatMax);
        if (h) { a.lanterned = true; h.heat = Math.min(h.heatMax, h.heat + 2); send({ id: 'lantern', unit: h, from: u }); }
      }
    }
    // (relic: Stormglass Lens) her spell breaks an enemy: lightning to every other one, filling its break bar
    if (M.lensBreak && c.broke && m.kind === 'cast') {
      const hits = [];
      for (const o of F.living('enemy')) if (o !== c.broke && o.stagMax && !o.broken) {
        o.stag = Math.min(o.stagMax, o.stag + o.stagMax * M.lensBreak);
        const br = o.stag >= o.stagMax; if (br) { o.broken = true; o.skip = true; o.stance = null; inkBroken(F, o); fightOdBreak(F, o, u); }
        hits.push({ unit: o, broke: br });
      }
      if (!hits.length && !c.broke.down && !F.living('enemy').some(o => o !== c.broke)) { c.broke.stagKeep = M.lensBreak; hits.push({ unit: c.broke, broke: false, self: true }); }          // (2026-12-23) alone: its next bar starts part full
      if (hits.length) send({ id: 'lens', unit: c.broke, from: u, hits });
    }
    // (relic: Hunter's Hourglass) a knockout, and the next turn comes at once
    if (M.hourglass && !c.wasDown && t.down && t.side === 'enemy' && (u.hourN || 0) < M.hourglass && F.living('enemy').length) { u.hourN = (u.hourN || 0) + 1; a.hourglass = true; send({ id: 'hourglass', unit: u }); }
  } else if (t && t.side === 'hero') {
    // ---- an enemy's blow at one of the party
    const M = modsOf(F, t), e = u;
    if (b.oath) send({ id: 'oath', unit: t, from: e });
    if (M.sigStep && t.markMax && b.key === 'dodge' && c.inTime && !e.down && !a.stepped) {
      a.stepped = true; const m0 = e.marks; e.marks = Math.min(t.markMax, e.marks + sigLv(SIG.step, M.sigStep));
      if (e.marks > m0) send({ id: 'step', unit: e, from: t, n: e.marks - m0 });
    }
    if (c.counter && M.sigReturn && !e.down && t.kind === 'hero') send(Object.assign({ id: 'return', unit: e, from: t }, sigHit(F, e, c.counter * sigLv(SIG.ret, M.sigReturn))));
    if (b.mirror && !e.down) send(Object.assign({ id: 'mirror', unit: e, from: t }, sigHit(F, e, b.mirror)));
    if (M.thornShot && t.kind === 'archer' && c.dmg > 0 && !e.down && !t.down && !a.thorned) { a.thorned = true; send(Object.assign({ id: 'thorn', unit: e, from: t }, sigHit(F, e, fightDamage(t, e, { str: 3.1 * M.thornShot }, null, 1, F.K)))); }
    if (M.mothBlind && c.g === 'clean' && b.key === 'act' && !e.down && !a.mothed && !fxHas(e, 'blind')) { a.mothed = true; if (fightAfflict(F, e, 'blind', { n: M.mothBlind, by: t })) send({ id: 'moth', unit: e, from: t }); }
  }
}
// (relic: Mirrorpane Mail) the first magic hits aimed at its wearer are caught and thrown back whole: none of it lands
function sigMirror(F, a, b, full) {
  const u = a.target, n = u && u.side === 'hero' ? modsOf(F, u).mirrorSpell || 0 : 0;
  if (!n || !(fxSpell(a.move) || (b.def.mag || 0) > (b.def.str || 0)) || (u.mirrorN || 0) >= n || !(full > 0)) return false;
  u.mirrorN = (u.mirrorN || 0) + 1; b.mirror = full; return true;
}
// (relic: Cinder Reliquary) the first time its wearer drops below half health in a fight, they burst into flame
function sigHurt(F, u, hp0) {
  const n = u.side === 'hero' ? modsOf(F, u).cinderBurst || 0 : 0;
  if (!n || u.cinderDone || u.down || hp0 < u.hpMax / 2 || u.hp >= u.hpMax / 2) return;
  u.cinderDone = true;
  const L = F.living('enemy');
  for (const o of L) for (let k = 0; k < n; k++) fightAfflict(F, o, 'burn', { by: u });
  fightEmit(F, 'sig', { id: 'cinder', unit: u, hits: L.map(o => ({ unit: o })) });
}
// As an enemy's turn comes: (Burning Ground) the fire under it burns it
function sigTurnStart(F, u) {
  const G = u.ground;
  if (!G) return;
  const by = F.units[G.by] || F.units.find(q => q.kind === 'hero');
  fightAfflict(F, u, 'burn', { by });
  if (--G.n <= 0) u.ground = null;
  fightEmit(F, 'sig', { id: 'groundBurn', unit: u, from: by, out: !u.ground });
}
// An action is over: (Bell Toll) her songs counted, the third rings for everyone
function sigActEnd(F, a) {
  const u = a.actor;
  if (u.kind !== 'healer' || !a.move.song || u.down) return;
  u.songs = (u.songs || 0) + 1;
  const L = modsOf(F, u).sigToll || 0;
  if (L && (u.songs === 3 || (L >= 3 && u.songs % 3 === 0))) {
    const n = sigLv(SIG.toll, L);
    for (const h of F.living('hero')) fightGain(h, n);
    fightEmit(F, 'sig', { id: 'toll', unit: u, n, hits: F.living('hero').map(h => ({ unit: h })) });
  }
}
// (the press bot) a duelist with Riposte Step dodges the first blow of an enemy's attack (his Marks), and blocks the rest
function sigBotKey(F, a, b, key) {
  const u = a.target;
  if (b.input !== 'guard' || key !== 'act' || !u || u.side !== 'hero' || !u.markMax || !modsOf(F, u).sigStep) return key;
  return a.blows.slice(0, b.i).some(q => q.input === 'guard') ? key : 'dodge';
}
// ---------------------------------------------------------------- the level upgrades (docs/plan/70, js/upgrades.js)
// One of two for each fighter every 5 levels up to 50, theirs in every run. The numbers are in js/upgrades.js, each on a
// mod of its own (FIGHT_MODS, up...); without one, nothing here changes a fight. fightBoon shows its name as it helps.
const UP_BOSS = 0.5;          // Crater fills this much of its share on a boss
// the most any of the party has of one (the bench too): for what is laid on an enemy
const upParty = (F, key) => F.units.concat(F.bench || []).reduce((n, u) => (u.side === 'hero' && u.mods ? Math.max(n, u.mods[key] || 0) : n), 0);
// a finisher: a move that uses up Marks
const upFinisher = m => (m.blows || []).some(b => b.reap || b.rend || b.expose);
// (Emergency Song) this one is low enough for a free Mending Light
const upLowHp = (F, u, t) => !!t && t.side === 'hero' && !t.down && t.hp < t.hpMax * (modsOf(F, u).upEmergency || 0);
// what a skill costs once their upgrades have had their say (n: what it would cost)
function upCost(F, m, u, n) {
  if (!(n > 0) || m.ult || !m.cost) return n;
  const M = modsOf(F, u), k = upFreeKey(F, m, u);
  if (k) return k === 'upColors' ? Math.max(0, n - 1) : 0;          // (plan 91)
  if (M.upFree1 && u.upBuilder && m.markBuild && !m.pair) return Math.max(0, n - 1);          // Fast Hands
  if (M.upBare && u.bare && upFinisher(m) && !m.pair) return 0;          // Mask Off
  if (M.upStudy && m === MOVES.study) return 0;               // Good Eye
  if (M.upLore && upIsLore(u, m)) return Math.max(0, n - M.upLore);          // Old Tricks
  return u.upNext && M.upFollow && m !== MOVES.quickSlash ? Math.max(0, n - M.upFollow) : n;          // Quick Start
}
const upIsLore = (u, m) => (KITS[u.kind].lore || []).some(id => MOVES[id] === m);
// (which of them it was, for its name)
const upCostKey = (F, m, u) => { const M = modsOf(F, u), k = upFreeKey(F, m, u); return k ? k : m === MOVES.study ? 'upStudy' : M.upBare && u.bare && upFinisher(m) ? 'upBare' : M.upLore && upIsLore(u, m) ? 'upLore' : 'upFree1'; };
// a move of theirs begins
function upStart(F, a) {
  const u = a.actor, m = a.move, M = modsOf(F, u);
  if (m.ult && u.heatMax && M.upAllHeat && u.heat > 0) { a.upEmbers = u.heat / 2; fightBoon(F, u, 'upAllHeat'); }          // (an ember is 2 Heat)
  if (u.echoMax && m.kind === 'cast' && m.el) u.upEl = m.echo || m.el;
  upBegin(F, a, u, m, M);          // (plan 91)
  // (Pass It On) the ally's attack that takes what Sophie passed on
  if (F.upPassed && F.upPassed.by !== u && !m.ally && (m.blows || []).some(b => b.str || b.mag)) { a.upPass = F.upPassed.k; F.upPassed = null; fightEmit(F, 'boonHit', { unit: u, dmg: 0, kind: 'upPassOn' }); }
}
// an enemy's attack begins: (Cover Fire) one she has Studied, and whoever is below half HP now
function upFoeStart(F, a) {
  const w = !a.move.spread && !a.move.plan && a.target && a.target.side === 'hero' && upBehind(F, F.living('hero')); if (w && w === a.target) { a.upBehind = w; fightBoon(F, w, 'upBehind'); }          // (plan 91, Behind Me)
  if (a.actor.studied && upParty(F, 'upCover')) a.upLow = F.living('hero').filter(h => h.hp < h.hpMax * UP_LOW); }
const UP_LOW = 0.5;
// the first time in a fight that one of them helps, its name (for the ones that are always on)
function upFirst(F, key, u) { const S = F.upSaid = F.upSaid || {}; if (S[key]) return; const w = u || F.units.find(q => q.side === 'hero' && !q.down && q.mods && q.mods[key]); if (!w) return; S[key] = 1; fightBoon(F, w, key); }
// (Free Echo) her Echoes used: the first two of a fight go back where they were. (Pass It On) and the next ally's attack is stronger
function upEchoUsed(F, a) {
  const u = a.actor, M = modsOf(F, u);
  const L = a.echoes || [a.upTook || a.echo], n = Math.min(L.length, (M.upFreeEcho || 0) - (u.upFreed || 0));
  if (M.upAll) a.upRest = u.echoes.slice();          // (plan 91, All at Once)
  if (n > 0) { u.upFreed = (u.upFreed || 0) + n; a.upKept = L.slice(0, n); u.echoes.unshift(...a.upKept); fightBoon(F, u, 'upFreeEcho'); }
  // Only record Echoes that Free Echo and Leftovers did not already return.
  const last = L.length - 1 - (a.id === 'spiralWeave' ? M.upLeft || 0 : 0);
  if (M.upSafe && last >= Math.max(0, n)) u.upSpentEcho = L[last];
  if (M.upPass) { F.upPassed = { by: u, k: M.upPass }; fightBoon(F, u, 'upPass'); }
}
// ---- what the party's own add to a blow of u's: (Keep Warm) while Ash is at full Heat
function upTeam(F, u) {
  if (u.side !== 'hero') return 1;
  let k = 1;
  if (F.units.some(q => q.side === 'hero' && !q.down && q.heatMax && q.heat >= q.heatMax && q.mods && q.mods.upKeep)) k *= 1 + upParty(F, 'upKeep');
  return k;
}
// ...and to one that lands on t: (Know Your Prey) Studied, (Shared Target) Simon's Marks, for everyone but him
function upOn(F, u, t) {
  if (!t || u.side !== 'hero' || t.side !== 'enemy') return 1;
  let k = t.studied ? 1 + (modsOf(F, u).upPrey || 0) : 1;
  if (t.marks > 0) { const w = F.units.concat(F.bench || []).find(q => q.side === 'hero' && q.mods && q.mods.upShared); if (w && w !== u) k *= 1 + w.mods.upShared * t.marks; }
  return k;
}
// what they add to a blow's damage
function upBoost(F, a) {
  const u = a.actor; if (u.side !== 'hero' || a.move.ally) return 1;
  const M = modsOf(F, u); let k = 1;
  if (a.upEmbers) k *= 1 + M.upAllHeat * a.upEmbers;
  if (M.upNotes && u.chime > 0) k *= 1 + M.upNotes * u.chime;
  if (M.upNoon && a.id === 'daybreak') k *= M.upNoon;
  if (a.upPass) k *= 1 + a.upPass;
  if (a.upSun) k *= 1 + a.upSun;          // (plan 91: Sunrise, Same Again)
  if (a.upSame) k *= 1 + a.upSame;
  return k * upTeam(F, u);
}
function upPrey(F, a, t) { const k = upOn(F, a.actor, t); if (t && t.marks > 0 && k > 1 && !modsOf(F, a.actor).upShared && upParty(F, 'upShared')) upFirst(F, 'upShared'); return k; }
const upWorn = (F, a) => { const e = a.actor; if (e.side !== 'enemy' || !(e.marks > 0)) return 1; return Math.max(0.2, 1 - upParty(F, 'upWorn') * e.marks); };
// who else a blow of theirs lands on, and for how much of it: [[enemy, share]]
function upSplash(F, a, b) {
  const u = a.actor, M = modsOf(F, u), t = a.target, rest = () => F.living('enemy').filter(o => o !== t && !o.off);
  if (u.side !== 'hero') return [];
  const go = (key, L) => { if (L.length) fightBoonOnce(F, a, u, key); return L.map(o => [o, M[key]]); };
  if (M.upWide && a.id === 'spiralWeave') return go('upWide', rest());
  if (M.upCurtain && a.id === 'lastCurtain') return go('upCurtain', rest().filter(o => o.marks > 0));
  if (M.upShower && a.id === 'fallingStar') return go('upShower', rest());
  if (M.upLine && a.id === 'heartseeker') { const o = sigOther(F, t); return go('upLine', o ? [o] : []); }
  return [];
}
// (Open Target) Tess crit it: the next ally's attack on it crits, every hit of it
function upOpened(F, a) {
  const t = a.target; if (!t || t.side !== 'enemy') return false;
  if (t.upOpen && t.upOpen !== a.actor) { (a.upOpenOn = a.upOpenOn || []).push(t); t.upOpen = null; }
  return !!a.upOpenOn && a.upOpenOn.includes(t);
}
// (Spread the Marks) an attack of his has put Marks on one enemy: one on each of the others too, once an attack
function upSpreadMarks(F, a, u) {
  if (a.upSpreadOn) return; a.upSpreadOn = true;
  const full = Math.min(u.markMax, KITS[u.kind].marks || u.markMax), L = F.living('enemy').filter(o => o !== a.target && !o.off && o.marks < u.markMax); if (!L.length) return;
  for (const o of L) { o.marks = Math.min(u.markMax, o.marks + modsOf(F, u).upSpread); upGoldFirst(F, u, o); if (u === a.actor && !u.bare && o.marks >= full) a.unmask = true; fightEmit(F, 'boonHit', { unit: o, from: a.target, dmg: 0, kind: 'upSpread', at: a.at || 0 }); }
  fightBoon(F, u, 'upSpread');
}
// (Wind for All) Tailwind on t: the same Haste on everyone else
function upWind(F, a, t, n) {
  const L = F.living('hero').filter(h => h !== t); if (!L.length) return;
  for (const h of L) { const k = Math.min(n, modsOf(F, a.actor).upWind) + (modsOf(F, h).hasteMore || 0); h.haste = Math.max(h.haste, k); h.slow = 0; if (h === a.actor) a.hasted = true; fightEmit(F, 'boonHit', { unit: h, dmg: 0, kind: 'upWind', n: k }); }
  fightBoon(F, a.actor, 'upWind');
}
// (Shared Blessing) and on the ally who acts next, too
function upShareBless(F, a, t, n) {
  const L = F.living('hero').filter(h => h !== t).sort((p, q) => (p === a.actor) - (q === a.actor) || p.next - q.next || p.id - q.id).slice(0, modsOf(F, a.actor).upShare); if (!L.length) return;
  for (const h of L) { upBless(h, n); fightEmit(F, 'boonHit', { unit: h, from: a.actor, dmg: 0, kind: 'upBless', n }); }
  fightBoon(F, a.actor, 'upShare');
}
// (Sore Spot) the enemies a spell of hers has struck so far, and whether on a weak spot; on its last blow, with no key
// missed, what each one's stagger bar gets on top (Map: enemy -> points)
function upSoreFill(F, a, b, struck, splash, clean) {
  const S = a.upSored = a.upSored || new Map(), L = [...(struck ? [a.target] : []), ...splash.filter(s => s.dmg > 0).map(s => s.unit)];
  for (const t of L) S.set(t, S.get(t) || fightElement(t, b.def, a.move) > 1);
  if (b.i !== a.move.blows.length - 1 || !clean) return null;
  const out = new Map(); for (const [t, weak] of S) if (t.stagMax && !t.broken && !t.down) out.set(t, t.stagMax * modsOf(F, a.actor).upSore * (weak ? 2 : 1));
  if (out.size) fightBoonOnce(F, a, a.actor, 'upSore');
  return out;
}
// (On My Way) someone else dropped below his line: Ash is next, unless he already was, or would only lose the turn
function upHurt(F, u, hp0) {
  const w = F.units.find(q => q.side === 'hero' && !q.down && q !== u && q.mods && q.mods.upRush && !q.upRushed && !q.off); if (!w) return;
  const at = u.hpMax * w.mods.upRush; if (!(hp0 >= at && u.hp < at) || (F.act && F.act.actor === w) || F.turn === w && F.phase === 'menu' || fightLostAhead(w) > 0) return;
  const L = F.forecast(2), nx = L[0] === F.turn && L.length > 1 ? L[1] : L[0]; if (nx === w) return;
  w.upRushed = true; w.next = Math.min(w.next, F.now + 1e-4); fightBoon(F, w, 'upRush');
}
// ---- follow-ups (docs/plan/73-follow-ups.md): an ally steps in by themselves as someone's move ends. Nothing to press, no
// turn used, nothing on the stagger bar. They can't miss, they can crit (as a clean hit does), and one never starts another.
// One fighter follows a move, once, and they take turns (fuRoom, fuQueue). The event is sent as the move ends (js/followfx.js plays it). hit: seconds from
// there to the strike. wait: what it adds to the pause before the next turn. len: when the next one of a row may start.
// link: from one enemy to the next, when Simon cuts in on several.
const FOLLOW = {
  cutIn:       { hit: 0.5,  wait: 0.7,  len: 0.62, link: 0.52, mask: 1.2, maskWait: 0.65 },
  coverFire:   { hit: 0.14, wait: 0.2,  len: 0.26 },
  openShot:    { hit: 0.14, wait: 0.2,  len: 0.26 },
  fanFlames:   { hit: 0.3,  wait: 0.5,  len: 0.34 },
  secondBlade: { hit: 0.34, wait: 0.42, len: 0.3 },
  looseMagic:  { hit: 0.32, wait: 0.36, len: 0.24 },
  answerLight: { hit: 0.36, wait: 0.44, len: 0.3 },
};
const FU_MARKS = 3, FU_BURN_MAX = 4, FU_WARD_MAX = 3, FU_TWICE_GAP = 0.2;
// what each fighter does when Everyone In calls them: their own follow-up's id, and how hard without its boon (STR, or MAG)
const FU_OWN = { hero: ['fanFlames', 'fuFan', 1.5], duelist: ['secondBlade', 'fuBlade', 1.5], archer: ['openShot', 'fuOpen', 1], mage: ['looseMagic', 'fuEcho', 1.3], healer: ['answerLight', 'fuLight', 1.5] };
// has anyone in the party got a follow-up? (the ten boosts are only offered then; js/boons-follow.js asks the run the same)
const FU_KEYS = ['upCut', 'upVolley', 'fuFan', 'fuBlade', 'fuOpen', 'fuEcho', 'fuLight'];
const fuAble = q => !!q && q.side === 'hero' && !q.down && !q.off && !fxHelpless(q);
// Tess shoots from the bench too, whoever is on the field (the user: "id love if her followup damage worked even when shes
// not on the field ... so people could realistically build her into a crit machine from the back")
const fuTess = F => F.units.concat(F.bench || []).find(q => q.side === 'hero' && q.mods && (q.mods.upVolley || q.mods.fuOpen)) || null;
const fuBenched = (F, u) => !!(F.bench && F.bench.includes(u));
// (Team Spirit and Better Together add up, they don't multiply each other: a full set stays near a full set of any others)
// u strikes t for d (str or mag, el) of theirs, at seconds after the move's end. o: more(r) what else its event says
function followHit(F, id, u, t, d, at, o = {}) {
  if (!o.back) u.fuAt = F.fuGone = (F.fuGone || 0) + 1;          // (whose turn it is to follow: fuQueue. back: they hit back at an enemy's attack, which isn't their turn)
  const M = modsOf(F, u), P = F.mods, crit = o.sure || (P.fuSure && t.broken) || fightCrit(F, u, true);
  const k = (t.broken ? M.breakMult : 1) * upTeam(F, u) * upOn(F, u, t) * (u.steadyMax ? 1 + (STEADY_STEP + (M.steadyMore || 0)) * u.steady : 1)
    * (1 + (P.fuMore || 0) + (P.fuMul || 1) - 1) * (crit ? critMul(u) : M.nonCritMul || 1);
  const r = sigHit(F, t, fightDamage(u, t, Object.assign({ arrow: !!u.steadyMax }, d), null, k, F.K));
  const e = Object.assign({ id, unit: t, from: u, dmg: r.dmg, killed: r.killed, crit: !!crit, at, el: d.el || null, bench: fuBenched(F, u) }, o.more && o.more(r));
  if (r.killed && !F.finaleSent && !F.units.some(q => q.side === 'enemy' && !q.down)) { e.finale = F.finaleSent = true; F.fuWon = at + FOLLOW[id].hit; }          // (the blow that wins the fight: js/followfx.js freezes on it)
  if (crit) { F.stats.crits++; if (P.fuSure && t.broken) fightBoonOnce(F, F.lastAct || {}, null, 'fuSure'); }
  F.followWait = Math.max(F.followWait || 0, (e.unmask ? e.end : at) + FOLLOW[id].wait + (e.unmask ? FOLLOW[id].maskWait : 0));
  fightEmit(F, 'follow', e);
  if (!o.quiet) fuAfter(F, u, t, r, crit);          // (quiet: more of the same follow-up, on another enemy)
  return r;
}
// what every follow-up may do besides (the party's boosts)
function fuAfter(F, u, t, r, crit) {
  const P = F.mods, a = F.lastAct || {}, by = a.actor && a.actor.side === 'hero' ? a.actor : a.target && a.target.side === 'hero' ? a.target : null;
  F.fuN = (F.fuN || 0) + 1;
  if (P.fuWard) {
    const h = F.living('hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0];
    if (h) { const one = Math.ceil(h.hpMax * P.fuWard), w = h.ward && h.ward.by === -9 ? h.ward.n : 0, n = Math.min(one * FU_WARD_MAX, w + one); if (!h.ward || n > h.ward.n) { h.ward = { n, max: Math.max(n, one * FU_WARD_MAX), by: -9 }; fightBoonOnce(F, a, h, 'fuWard'); } }
  }
  if (P.fuFocus && F.fuN % P.fuFocus === 0 && by && !by.down) { fightGain(by, 1); fightBoon(F, by, 'fuFocus'); }
  if (P.fuRing && F.odOn && u.od < OD_MAX) { u.od = Math.min(OD_MAX, u.od + OD_MAX * P.fuRing); fightBoonOnce(F, a, u, 'fuRing'); if (u.od >= OD_MAX && !fuBenched(F, u)) fightEmit(F, 'odFull', { unit: u }); }
  // (Open Target, Follow the Light) a follow-up of theirs is a hit of theirs like any other, from the bench too
  const M = modsOf(F, u);
  if (M.upOpen && crit && !t.down) { if (!t.upOpen) fightBoonOnce(F, a, u, 'upOpen'); t.upOpen = u; }
  if (M.upLight && !t.down) t.upLit = u;
  if (P.fuWeak && crit && !t.down && !fxHas(t, 'weak') && fightAfflict(F, t, 'weak', { n: P.fuWeak, by: u })) fightBoonOnce(F, a, u, 'fuWeak');
}
// (Cut In) someone broke it: Simon goes in at the end of the move. (Everyone In) and so does everyone else. And for any break,
// everyone who has a follow-up ready goes (fuRoom)
function upBroke(F, foe, by) {
  if (typeof GearPassives !== 'undefined') GearPassives.broke(F, foe, by);
  if (foe.side === 'enemy' && by && by.mods && by.mods.upThrough) by.upGo = true;          // (plan 91, Break Through)
  if (foe.side === 'enemy') (F.upBroken = F.upBroken || []).push({ u: foe, by });
}
// who follows this move, and how: { id, u, t, d, key (whose boon's name shows), done() }, in the order they go in
function fuJobs(F, a, broke) {
  if (a && a.comeIn) return [];          // entry hits stand alone, including Tess's early draw
  const J = [], used = new Set(), field = F.living('hero'), mine = !!a && a.actor.side === 'hero' && !a.counter, ok = o => !!o && !o.down && !o.off;
  const free = q => fuAble(q) && !used.has(q) && !(a && (q === a.actor && mine || q === a.partner)), add = j => { used.add(j.u); J.push(j); };
  const who = key => field.find(q => q.mods && q.mods[key] && free(q));
  const hit = (S, f) => (!S ? null : S.has(a.target) && ok(a.target) && f(a.target) ? a.target : [...S].find(o => ok(o) && f(o)) || null);
  // Everyone In: each of them, on the one that broke
  const all = q => { const O = FU_OWN[q.kind], L = (broke || []).filter(z => z.by !== q && ok(z.u)); if (!O || !L.length) return; const t = L[0].u, v = q.mods[O[1]] || O[2]; add({ id: O[0], u: q, t, d: fuDef(F, q, t, O[1], v), key: 'fuAll', party: true }); };
  const B = F.mods.fuAll && broke ? field.filter(q => free(q)) : [];
  // each their own, on what this move hit
  if (mine && a.upHit) {
    let q, t;
    if ((q = who('fuFan')) && (t = hit(a.upHit, o => fxHas(o, 'burn')))) add({ id: 'fanFlames', u: q, t, d: { str: q.mods.fuFan, el: 'fire' }, key: 'fuFan', fan: true });
    if ((q = who('fuBlade')) && (t = hit(a.upHit, o => o.marks >= FU_MARKS))) add({ id: 'secondBlade', u: q, t, d: { str: q.mods.fuBlade }, key: 'fuBlade' });
    if (a.move.cost > 0 && !a.move.ult && (q = who('fuEcho')) && q.echoes.length && (t = hit(a.upHit, () => true))) add({ id: 'looseMagic', u: q, t, d: fuDef(F, q, t, 'fuEcho', q.mods.fuEcho), key: 'fuEcho' });
    const s = upCoverShot(F, a); if (s && free(s.w)) add({ id: s.id, u: s.w, t: s.t, d: { str: s.str }, key: s.key });
    if (a.actor.fuLit && !a.move.ally) { const w = a.actor.fuLit; if (free(w) && field.includes(w) && (t = hit(a.upHit, () => true))) { add({ id: 'answerLight', u: w, t, d: { mag: modsOf(F, w).fuLight }, key: 'fuLight', lit: a.actor }); } }
  }
  for (const q of B) if (free(q)) all(q);
  return J;
}
// How many of them go (2026-12-30; the user: "i think followups might get too much can we figure out a good limit", then "Build it"):
// one after each move, two with Pile On. Everyone who is ready goes when the move broke an enemy, and everyone on the field when it is Stopwatch's.
// They take turns: the one whose last follow-up is longest ago goes first (u.fuAt, kept by followHit)
// (an enemy that its own rules opened during an ally's attack is a break too: the Porter without his bags, the Coal Toad choking. upWere: who was open before it)
const fuBroke = (F, a, broke) => !!(broke && broke.length) || !!(a && a.upWere && a.actor.side === 'hero') && F.units.some(o => o.side === 'enemy' && o.broken && !o.down && !a.upWere.includes(o));
const fuRoom = (F, a, broke) => (fuBroke(F, a, broke) || a && a.upFree === 'fuWatch' ? Infinity : Math.max(1, F.mods.fuPile || 1));
const fuWaited = (p, q) => (p.fuAt || 0) - (q.fuAt || 0);
function fuQueue(F, a, broke, J) {
  const n = fuRoom(F, a, broke), called = j => +!!(j.why && j.why.some(w => w.key === 'fuCall')); if (n === Infinity && !fuBroke(F, a, broke)) return J.filter(j => !fuBenched(F, j.u));
  return n < J.length ? J.slice().sort((p, q) => fuWaited(p.u, q.u) || called(q) - called(p)) : J;          // (the same wait: whoever the Signal Lamp hangs over)
}
// what a follow-up of q's is made of: hers goes out in the element of one of her Echoes, one it is weak to if she has it
function fuDef(F, q, t, key, v) {
  if (key === 'fuLight') return { mag: v };
  if (key === 'fuFan') return { str: v, el: 'fire' };
  if (key !== 'fuEcho') return { str: v };
  const E = q.echoes || [], el = E.find(x => fightElement(t, { el: x }, null) > 1) || E.slice().reverse().find(x => fightElement(t, { el: x }, null) >= 1) || E[E.length - 1] || null;
  return { mag: v, el };
}
// Reserve the same time for Tess's early draw and the actual attack, even
// if the first hit kills its target. A repeat fits between two landings.
const fuCutTime = (n, twice) => n ? (n - 1) * FOLLOW.cutIn.link + FOLLOW.cutIn.len + (n === 1 && twice ? FU_TWICE_GAP : 0) : 0;
// (js/followfx.js) how long after this move ends her shot goes, so she is seen drawing before it does; null: she has none
function fuShotAt(F, a) {
  const L = F.upBroken, s = L && F.living('hero').find(q => q.mods && q.mods.upCut), n = s && fuAble(s) ? L.filter(q => q.by !== s && !q.u.down).length : 0;
  let at = fuCutTime(n, F.fuFirst), first = !!F.fuFirst && !n; if (n && fuGearLate({ u: s })) return null;
  let room = fuRoom(F, a, L);
  for (const j of fuQueue(F, a, L, fuJobs(F, a, L))) {
    if (n && j.u === s) continue;
    if (room-- <= 0) return null;          // (it is someone else's turn)
    if (j.id === 'openShot' || j.id === 'coverFire') return { w: j.u, t: j.t, at };
    if (fuGearLate(j, first)) return null;
    at += FOLLOW[j.id].len + (first ? FU_TWICE_GAP : 0); first = false;
  }
  return null;
}
function upActEnd(F) {
  const a = F.lastAct, L = F.upBroken, P = F.mods; F.upBroken = null;
  if (a && a.comeIn) return;          // discard any breaks from a swap or a replacement
  if (a && a.actor.side === 'enemy' && P.fuTwice) F.fuFirst = true;          // (Double Up: an enemy has had its turn)
  let at = fuGuarded(F, a, L), n = at ? 1 : 0;          // (Sentry's Coat, js/followup-gear.js)
  const s = L && F.living('hero').find(q => q.mods && q.mods.upCut), cut = s && fuAble(s) ? L.filter(q => q.by !== s && !q.u.down) : [];
  const J = fuJobs(F, a, L).filter(j => !cut.length || j.u !== s);
  // Double Up belongs to the first hit, even if it finishes the target. Repeat
  // the damage, not the Mark, the Burn extension or the rest of a Cut In path.
  function repeat(id, u, t, d, start, sure) {
    if (!F.fuFirst) return null;
    F.fuFirst = false;
    if (t.down || t.off) return null;
    const r = followHit(F, id, u, t, d, start + FU_TWICE_GAP, { sure, more: () => ({ again: true }) });
    fightBoon(F, u, 'fuTwice');
    return r;
  }
  // (Cut In) one enemy after another, without coming home between them
  if (cut.length) {
    const C = FOLLOW.cutIn, c0 = at, end = c0 + (cut.length - 1) * C.link, path = cut.map(q => q.u), d = { str: s.mods.upCut };
    at = c0 + fuCutTime(path.length, F.fuFirst);
    let down = false; path.forEach((t, i) => {
      down = followHit(F, 'cutIn', s, t, d, c0 + i * C.link, { more: r => Object.assign({ link: i, path, end }, r.killed || s.bare && !s.mods.upFaces ? {} : upCutMark(F, s, t, c0 + i * C.link, end)) }).killed || down;
      if (!i) repeat('cutIn', s, t, d, c0);
    });
    fightBoon(F, s, 'upCut'); n++; at += fuGearChain(F, { u: s }, down, at);
  }
  let room = fuRoom(F, a, L), shot = false;
  for (const j of fuQueue(F, a, L, J)) {
    if (room <= 0) break;
    let t = j.t; if (t.down) { if (!(t = fuGearAim(F, a, j))) continue; }          // (js/followup-gear.js)
    const C = FOLLOW[j.id]; if (n && room < Infinity) fightBoonOnce(F, a || {}, null, 'fuPile'); room--; shot = shot || j.id === 'openShot' || j.id === 'coverFire';
    fuGearSet(j, t); let dead = followHit(F, j.id, j.u, t, j.d, at, { sure: j.sure, more: j.row && (() => ({ pierce: j.row.filter(q => !q.down && !q.off) })) }).killed; fuGearDone(j, t); dead = fuGearRow(F, j, t, at) || dead;
    if (j.fan && !t.down && t.fx && t.fx.burn) t.fx.burn.n = Math.min(Math.max(FU_BURN_MAX, t.fx.burn.n), t.fx.burn.n + 1);          // (Fan the Flames: and its Burn lasts a turn longer)
    if (j.lit) { j.lit.fuLit = null; }
    fightBoon(F, j.party ? null : j.u, j.key);
    if (F.fuFirst) { if (j.key === 'fuRow' && j.again) at += FU_TWICE_GAP; const r = repeat(j.id, j.u, t, j.d, at, j.sure); dead = !!r && r.killed || dead; at += FU_TWICE_GAP; }
    at += C.len + fuGearChain(F, j, dead, at); n++;
  }
  if (a && a.fuEye && !shot) { const w = fuTess(F); if (w) w.eyeLuck += 1; }          // (her own CRIT called her and it was someone else's turn: that luck isn't used up, fuEyes)
  if (P.fuMul > 1 && n) upFirst(F, 'fuMul');
  fuGearCount(F, a);
}
// (Cut In) the golden Mark it leaves: like any Mark of his it can spread, and a full set takes his mask off (as he lands:
// end, how long the rest of the row takes)
function upCutMark(F, s, t, at, end) {
  const full = Math.min(s.markMax, KITS[s.kind].marks || s.markMax), p = { actor: s, target: t, at: at + FOLLOW.cutIn.hit };
  t.marks = Math.min(s.markMax, (t.marks || 0) + 1); t.gold = Math.min(t.marks, (t.gold || 0) + 1);
  if (modsOf(F, s).upSpread) upSpreadMarks(F, p, s);
  const unmask = !s.bare && (!!p.unmask || t.marks >= full);
  if (unmask) { if (modsOf(F, s).upReveal) { s.next = Math.min(s.next, F.now + 1e-4); fightBoon(F, s, 'upReveal'); } s.bare = true; s.bareTurns = Math.max(1, BARE_TURNS - (modsOf(F, s).bareLess || 0)); s.bareAt = F.t + end + FOLLOW.cutIn.mask; s.maskAt = undefined; upFastSet(F, s); }
  return { gold: true, unmask };
}
// what Tess shoots after this move, from the field or the bench: (Open Shot) one an ally crit, (Cover Fire) one she has
// Studied that an ally hurt. Both: the stronger of the two, once
function upCoverShot(F, a) {
  if (!a || !a.upHit || a.counter || a.actor.side !== 'hero') return null;
  const w = fuTess(F); if (!fuAble(w) || w === a.actor || w === a.partner) return null;
  const pick = (S, f) => (!S ? null : S.has(a.target) && f(a.target) ? a.target : [...S].find(f) || null), up = o => !o.down && !o.off, L = [];
  if (w.mods.fuOpen) { const t = pick(a.upCrit, up) || (a.fuEye ? pick(a.upHit, up) : null); if (t) L.push({ id: 'openShot', key: 'fuOpen', str: w.mods.fuOpen, w, t }); }
  if (w.mods.upVolley) { const t = pick(a.upHit, o => up(o) && o.studied); if (t) L.push({ id: 'coverFire', key: 'upVolley', str: w.mods.upVolley, w, t }); }
  return L.sort((p, q) => q.str - p.str)[0] || null;
}
// (Open Shot, 2026-12-23) The user: "let tess's own crit make her jump in more". Nobody still standing took a critical hit
// from this attack, so her own CRIT is the chance that she shoots one it hit anyway. Asked once, as the attack's last blow
// lands: the picture (fuShotAt) and the rules read the same answer. Evened out like critical hits (fightCrit), on her own tally
function fuEyes(F, a) {
  if (a.comeIn || !a.upHit || a.counter || a.actor.side !== 'hero') return;
  const w = fuTess(F), up = o => !o.down && !o.off; if (!fuAble(w) || !w.mods.fuEye || w === a.actor || w === a.partner) return;
  if (![...a.upHit].some(up) || a.upCrit && [...a.upCrit].some(up)) return;
  const p = critChance(w, false) * w.mods.fuEye; if (p <= 0) return;
  if (w.eyeLuck == null) w.eyeLuck = LUCK_START;
  a.fuEye = F.critRng() < clamp(LUCK_K * p * (1 + w.eyeLuck), 0, 1); w.eyeLuck += p - (a.fuEye ? 1 : 0);
}
// (Cover Fire) who covers t against this attack: a Studied enemy's, on an ally who was below half HP as it began
const upCoverBy = (F, a, t) => (a.upLow && t && t.side === 'hero' && a.upLow.includes(t) && F.living('hero').find(q => q !== t && q.mods && q.mods.upCover && !q.off && !fxHelpless(q))) || null;
function upCovered(F, a, dmg) {
  if (dmg > 0 && a.upBehind && a.upBehind === a.target) dmg = Math.max(1, Math.round(dmg * (1 - modsOf(F, a.target).upBehindTake)));          // (plan 91, Behind Me)
  const w = dmg > 0 ? upCoverBy(F, a, a.target) : null; if (!w) return dmg;
  if (!a.upCovered) { a.upCovered = true; fightEmit(F, 'boonHit', { unit: a.actor, from: w, dmg: 0, kind: 'upCover' }); fightBoon(F, w, 'upCover'); }
  return Math.max(1, Math.round(dmg * (1 - w.mods.upCover)));
}
// (Follow the Light) Celestia hit these: the next ally to hit one, if they are hurt, heals for a share of what they do to it
function upLitHit(F, a, H) {
  const u = a.actor, me = modsOf(F, u).upLight;
  for (const [t, d] of H) {
    if (t.down && !(d > 0)) continue;
    if (me) { if (!t.down) t.upLit = u; continue; }
    if (t.upLit && t.upLit !== u && u.hp < u.hpMax) { (a.upLitOn = a.upLitOn || new Map()).set(t, t.upLit); t.upLit = null; }
    if (a.upLitOn && a.upLitOn.has(t)) a.upHeal = (a.upHeal || 0) + d;
  }
}
// (Keep Warm) its name as his Heat fills up
function upWarmth(F, u) { upLockHeat(F, u); if (!u.heatMax || !modsOf(F, u).upKeep) return; const on = u.heat >= u.heatMax; if (on && !u.upHot) fightBoon(F, u, 'upKeep'); u.upHot = on; }
function upEcho(F, u, el, key) { if (!u.echoMax || !el || u.down) return; u.echoes.push(el); if (u.echoes.length > u.echoMax) u.echoes.shift(); fightBoon(F, u, key); }
// a blow has landed (c: what it was), and maybe the move is over (a.done)
function upAfter(F, a, b, c) {
  const u = a.actor, m = a.move, end = b.i === m.blows.length - 1;
  if (c.attacking) {
    const M = modsOf(F, u), P = fightPresses(a), clean = P.length > 0 && P.every(q => q.grade === 'clean'), foes = () => F.living('enemy').filter(o => !o.off);
    if (end && M.upWheel && a.id === 'cinderWheel' && c.noMiss) { for (const o of foes()) fightAfflict(F, o, 'burn', { by: u }); fightBoon(F, u, 'upWheel'); }
    if (end && M.upBolt && a.id === 'wispBolts' && clean) upEcho(F, u, u.upEl, 'upBolt');
    if (M.upKind && a.id === 'mend' && b.def.heal && c.noMiss && fightCleanse(b.struckU || a.target, true).length) fightBoon(F, u, 'upKind');
    if (end && M.upDazzle && a.id === 'dazzle' && clean) { if (foes().filter(o => fightAfflict(F, o, 'blind', { n: M.upDazzle, by: u })).length) fightBoon(F, u, 'upDazzle'); }
    if (M.upStudy && b.def.study && c.noMiss && c.inTime) fightBoonOnce(F, a, u, 'upStudy');
    // (plan 73, Answering Light) whoever she sings to is lit: her beam follows their next attack
    if (M.fuCall && u.side === 'hero') fuGearCall(F, a, b, c, u, m, M);
    if (M.fuLight && u.side === 'hero') {
      const L = new Set((c.heals || []).map(q => q.unit)), t0 = b.struckU || a.target;
      if (b.def.heal) L.add(t0);
      if (m.ally && b.i === a.blows.length - 1) for (const h of m.party ? F.living('hero') : [t0]) L.add(h);          // (a song that isn't a heal: her Blessing, Vigil)
      for (const h of L) if (h && h !== u && h.side === 'hero' && !h.down && h.fuLit !== u) { h.fuLit = u; fightEmit(F, 'fuLit', { unit: h, from: u }); }
    }
    // who this blow hurt
    const H = [[a.target, c.dmg]].concat((c.splash || []).map(s => [s.unit, s.dmg])).filter(q => q[0] && q[0].side === 'enemy' && q[1] > 0);
    if (H.length) {
      for (const [t] of H) { (a.upHit = a.upHit || new Set()).add(t); if (c.crit) (a.upCrit = a.upCrit || new Set()).add(t); }          // (for the follow-ups: who it hit, and who it crit)
      if (M.upOpen && c.crit) for (const [t] of H) if (!t.down) { if (!t.upOpen) fightBoonOnce(F, a, u, 'upOpen'); t.upOpen = u; }
      upLitHit(F, a, H);
      if (M.upSome && !m.pair) a.upDealt = (a.upDealt || 0) + H.reduce((n, q) => n + q[1], 0);          // (plan 91, Some for You)
    }
    if (end && M.upLook && a.id === 'dazzle' && c.noMiss) { if (foes().filter(o => fightAfflict(F, o, 'vuln', { n: M.upLook, by: u })).length) fightBoon(F, u, 'upLook'); }
    upWarmth(F, u);
    if (a.done && !a.upOver) {
      a.upOver = true; fuEyes(F, a); upDone(F, a, u, m, M, foes);
      if (M.upFollow && a.id === 'quickSlash') u.upNext = true;
      if (M.upSet && a.id === 'heartfire' && c.noMiss && c.inTime && !a.target.down && a.target.fx && a.target.fx.burn) {          // (Set It Off)
        const t = a.target, B = t.fx.burn, n = B.dmg * B.n * M.upSet; delete t.fx.burn; fightEmit(F, 'fxEnd', { unit: t, id: 'burn', how: 'over' });
        const r = sigHit(F, t, n); fightEmit(F, 'boonHit', { unit: t, from: u, dmg: r.dmg, kind: 'upSet', stacks: B.k, left: B.n }); fightBoon(F, u, 'upSet');
      }
      if (a.upHeal && !u.down && u.hp < u.hpMax) {          // (Follow the Light)
        const w = [...a.upLitOn.values()][0], n = Math.min(u.hpMax - u.hp, Math.max(1, Math.round(a.upHeal * modsOf(F, w).upLight))); u.hp += n;
        fightEmit(F, 'boonHit', { unit: u, from: a.target, dmg: 0, kind: 'upLight', heal: n }); if (F.units.includes(w)) fightBoon(F, w, 'upLight');
      }
      if (m.ult) {
        if (M.upLeave && u.heatMax) { const L = foes(); for (const o of L) fightAfflict(F, o, 'burn', { by: u, k: true }); if (L.length) fightBoon(F, u, 'upLeave'); }
        if (a.upEmbers) u.heat = 0;
        if (M.upLeft && a.id === 'spiralWeave' && a.echoes && a.echoes.length > (a.upKept || []).length) { for (const el of a.echoes.slice((a.upKept || []).length).slice(-M.upLeft)) { u.echoes.push(el); if (u.echoes.length > u.echoMax) u.echoes.shift(); } fightBoon(F, u, 'upLeft'); }
        if (M.upStage && a.id === 'lastCurtain' && foes().length) fightBoon(F, u, 'upStage');
        if (M.upMorning && a.id === 'daybreak') { for (const h of F.living('hero')) { fightAfflict(F, h, 'regen', { n: M.upMorning, by: u }); fightAfflict(F, h, 'protect', { n: M.upMorning, by: u }); } fightBoon(F, u, 'upMorning'); }
        if (M.upNoon && a.id === 'daybreak') fightBoon(F, u, 'upNoon');
      } else if (M.upExit && upFinisher(m)) fightBoon(F, u, 'upExit');
    }
    return;
  }
  // ---- an enemy's blow at one of the party
  const t = b.struckU || a.target; if (!t || t.side !== 'hero') return;
  const M = modsOf(F, t), dodged = b.key === 'dodge' && c.inTime, blocked = b.key === 'act' && c.g === 'clean';
  if (b.upPop && !u.down) { const r = sigHit(F, u, b.upPop.n); fightEmit(F, 'boonHit', { unit: u, from: t, dmg: r.dmg, kind: 'upPop' }); fightBoon(F, b.upPop.by, 'upPop'); }
  if (dodged && c.g === 'clean' && M.upLow && !b.sidestep && !u.studied && !u.down) {
    u.studied = true; fightEmit(F, 'studied', { unit: u }); fightBoon(F, t, 'upLow');
  }
  if (dodged && M.upEchoStep && !a.upStep && t.upEl) { a.upStep = true; upEcho(F, t, t.upEl, 'upEchoStep'); }
  if (dodged && M.upShoot && !a.upShot && !u.down && !t.down) {
    a.upShot = true; const r = sigHit(F, u, fightDamage(t, u, { str: LOOSE_STR * M.upShoot, arrow: true }, null, 1, F.K));
    (F.sigQ = F.sigQ || []).push(Object.assign({ id: 'thorn', unit: u, from: t, act: a, blow: b }, r)); fightBoon(F, t, 'upShoot');
  }
  upWarmth(F, t);
  // (a counter of theirs is a hit, and a critical one)
  if (c.counter && !u.down) { if (M.upOpen) { if (!u.upOpen) fightBoon(F, t, 'upOpen'); u.upOpen = t; } if (M.upLight) u.upLit = t; }
  if (blocked && M.upLantern && !t.down) {
    const L = F.living('hero').filter(h => h !== t), low = (L.length ? L : [t]).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0], n = Math.ceil(low.hpMax * M.upLantern * M.wardMul);
    if (!low.ward || low.ward.n < n) { low.ward = { n, max: n, by: -9 }; fightBoon(F, t, 'upLantern'); }          // (it lasts until it is used up, and never piles up past one ward's worth)
  }
}
const LOOSE_STR = 3.1;          // Loose's two arrows together
// A new application can earn one extra attack. Healing repeatedly cannot
// keep refreshing it. A weaker reapplication never raises the previous cap.
function upBless(h, n) {
  if (n >= (h.bless || 0)) { h.bless = n; h.upExtended = false; }
}
function upFullHeal(F, from, h, noMiss) {
  if (!noMiss || h.hp !== h.hpMax || !h.bless || h.upExtended || !modsOf(F, from).upFull) return;
  h.bless++; h.upExtended = true;
  fightBoon(F, from, 'upFull');
  fightEmit(F, 'boonHit', { unit: h, from, dmg: 0, kind: 'upBless', n: h.bless });
}
// Not Done Yet protects one teammate through the rest of that enemy action.
// Other automatic saves and Revive take precedence over spending Resonance.
function upStand(F, u) {
  const a = F.act;
  if (!a || a.actor.side !== 'enemy' || !u.bless || F.upRescueUsed) return false;
  const h = F.living('hero').find(q => q !== u && !q.off && !fxHelpless(q) &&
    q.chimeMax && modsOf(F, q).upNotYet && q.chime >= modsOf(F, q).upNotYet);
  if (!h) return false;
  h.chime -= modsOf(F, h).upNotYet; upSpentChime(F, h, modsOf(F, h).upNotYet);
  F.upRescueUsed = true;
  a.upRescued = u;
  const hp0 = u.hp; u.hp = 1;
  fightEmit(F, 'boonHit', { unit: u, from: h, dmg: 0, kind: 'upNotYet' });
  fightBoon(F, h, 'upNotYet'); upHurt(F, u, hp0);
  return true;
}
// (Over Here!) the one of the party who is Bracing with it picked, while others stand
function upTaunter(F, pool = F.living('hero')) { return pool.length > 1 ? pool.find(q => q.brace && modsOf(F, q).upTaunt) || upBehind(F, pool) : null; }
// ---------------------------------------------------------------- (plan 91, 2026-12-28) the upgrades of levels 35 to 50
// The user: "I also want to increase the level cap to 50". The same way as the ones above: a number on a mod of its own.
const UP_GOT = 0.3;          // I've Got You: below this share of HP
// a heal of hers (what Quick Song, Never Empty and the rest mean by one)
const upHeals = m => !m.ult && !m.pair && (m.blows || []).some(b => b.heal || b.healParty);
// Steady enough for a sure crit: 4, with Six Steady too
const upSteadyFull = (u, steady = u.steady) => !!u.steadyMax && steady >= Math.min(u.steadyMax, KITS[u.kind].steady || u.steadyMax);
const steadyRetained = (u, M) => Math.floor(u.steadyMax * (M.upHold || 0));
// (Both Faces) a move that adds Marks, and he can't while Unmasked
const upNoMarks = (u, m) => !!(u && u.bare && m.markBuild && !(u.mods && u.mods.upFaces));
// (Any Echo Will Do) the Echo a spell that wants el would take, or null
const upEchoFor = (F, u, el) => (!u.echoes || !u.echoes.length ? null : u.echoes.includes(el) ? el : modsOf(F, u).upAny ? u.echoes[0] : null);
// what makes a skill free (or 1 cheaper: Four Colors), if one of them does
function upFreeKey(F, m, u) {
  const M = modsOf(F, u); if (!m.cost || m.ult || m.pair) return '';
  if (M.upWhite && m === MOVES.heartfire && u.heatMax && u.heat >= u.heatMax) return 'upWhite';
  if (M.upThrough && u.upGo) return 'upThrough';
  if (m.kind !== 'cast' || !u.echoMax) return '';
  return M.upNotebook && u.echoes.length >= M.upNotebook ? 'upNotebook' : M.upColors && u.upEls && u.upEls.size >= M.upColors ? 'upColors' : '';
}
// what lets this move not end their turn, if anything does: they are up next again, and nothing on them wears off
function upGoesOn(F, u, m) {
  if (!u || u.side !== 'hero' || !m || m.ult || m.pair) return ''; const M = modsOf(F, u), cast = m.kind === 'cast' && m.cost > 0 && u.echoMax;
  if (M.upBeside && cast && m.ally && !u.upHelped) return 'upBeside';
  if (M.upDouble && cast && (u.upDoubled || 0) < M.upDouble) return 'upDouble';
  return M.upSong && upHeals(m) && (u.upSang || 0) < M.upSong ? 'upSong' : '';
}
const upNeverOn = (F, u, m) => { const n = modsOf(F, u).upNever; return !!n && upHeals(m) && u.chime >= n && !u.upNeverUsed; };
// (Sunrise) Resonance spent, kept for her next attack
function upSpentChime(F, u, n) { const k = modsOf(F, u).upSun; if (k && n > 0) u.upSunK = (u.upSunK || 0) + k * n; }
function upWeakAll(F) { if (upParty(F, 'upEvery')) for (const o of F.units) if (o.side === 'enemy') o.upWeakAll = true; }
const upThroughAll = (M, u, d, steady = u.steady) => (M.upPierce && d.str && upSteadyFull(u, steady) ? Object.assign({}, d, { noDef: true, plateCut: 1, studiedCut: 0 }) : d);
// (Gold First) the first Mark he puts on this one: golden (true when it made it so)
function upGoldFirst(F, u, t) { if (!t || t.upGilt || !(t.marks > 0) || !modsOf(F, u).upGold1) return false; t.upGilt = true; if (t.gold > 0) return false; t.gold = 1; fightBoonOnce(F, F.act || {}, u, 'upGold1'); return true; }
// (Twice as Fast) his speed while the mask is off
function upFastSet(F, u) { const k = modsOf(F, u).upFast, on = !!u.bare && k > 1; if (on === !!u.upFastOn) return; u.upFastOn = on; u.spd = on ? u.spd * k : u.spd / k; if (on) fightBoon(F, u, 'upFast', Math.max(F.t, u.bareAt || 0)); }          // (its name comes with the mask)
// (More Fuel) Burn has hurt an enemy
function upFuel(F) { const w = F.units.find(q => q.side === 'hero' && !q.down && !q.off && q.heatMax && q.mods && q.mods.upFuel); if (!w || w.heat >= w.heatMax) return; w.heat = Math.min(w.heatMax, w.heat + w.mods.upFuel); fightBoon(F, w, 'upFuel'); upWarmth(F, w); }
// (Can't Put It Out) his Heat has filled up: it stays there for his next few turns. It has to drop before it can do that again
function upLockHeat(F, u) {
  const n = modsOf(F, u).upLock; if (!n || !u.heatMax) return;
  if (u.upLockN > 0) { u.heat = u.heatMax; return; }
  if (u.heat < u.heatMax) { u.upLocked = false; return; }
  if (u.upLocked) return; u.upLocked = true; u.upLockN = n; if (F.act && F.act.actor === u) F.act.upLockSet = true; fightBoon(F, u, 'upLock');
}
// (Behind Me) him, while someone else in the party is nearly down
function upBehind(F, pool) { const w = pool.find(q => q.mods && q.mods.upBehind && !q.off && !fxHelpless(q)); return w && F.living('hero').some(h => h !== w && !h.off && h.hp < h.hpMax * w.mods.upBehind) ? w : null; }
// a move of theirs begins (upStart)
function upBegin(F, a, u, m, M) {
  a.upWere = F.units.filter(o => o.broken);          // (fuBroke)
  const hits = !m.ally && (m.blows || []).some(b => b.str || b.mag), el = m.kind === 'cast' && m.cost > 0 && !m.ult && !m.pair && u.echoMax ? m.echo || m.el : null, go = upGoesOn(F, u, m);
  if (M.upWhite && m === MOVES.heartfire && u.heat >= u.heatMax) a.upWhite = true;
  if (u.steadyMax) a.upAim0 = upSteadyFull(u);
  if (M.upSun && u.upSunK && hits) { a.upSun = u.upSunK; u.upSunK = 0; fightBoon(F, u, 'upSun'); }
  if (el && M.upColors) { const S = u.upEls = u.upEls || new Set(), n = S.size; S.add(el); if (n < M.upColors && S.size >= M.upColors) fightBoon(F, u, 'upColors'); }
  if (el && M.upSame) { if (u.upLastEl === el && hits) { a.upSame = M.upSame; u.upLastEl = null; fightBoon(F, u, 'upSame'); } else u.upLastEl = el; }
  if (go) { a.upFree = go; a.free = a.hasted = true; if (go === 'upBeside') u.upHelped = true; else if (go === 'upDouble') u.upDoubled = (u.upDoubled || 0) + 1; else if (go === 'fuWatch') { u.watchReady = false; u.watchUsed = (u.watchUsed || 0) + 1; } else u.upSang = (u.upSang || 0) + 1; }
  else if (M.upLoreTwice && !u.upLored && upIsLore(u, m)) { u.upLored = true; a.upLoreAgain = true; a.free = a.hasted = true; }
}
// ...and is over, as its last blow lands (upAfter)
function upDone(F, a, u, m, M, foes) {
  if (a.upWhite) { u.heat = 0; upLockHeat(F, u); }
  if (M.upQuick && upFinisher(m) && !m.ult && a.strUsed != null && a.strUsed <= M.upQuick && a.focusSpent > 0 && !u.down) { fightGain(u, a.focusSpent); fightBoon(F, u, 'upQuick'); }
  // (All at Once) her other Echoes, one after another: at the one she aimed at, or whoever is left
  const all = fightNoMiss(a);
  if (M.upAll && all && a.upRest && a.upRest.length && !u.down) {
    let i = 0; for (const el of a.upRest) {
      const L = foes(); if (!L.length) break; const t = L.includes(a.target) ? a.target : L[i % L.length], r = sigHit(F, t, fightDamage(u, t, { mag: M.upAll, el }, null, 1, F.K));
      fightEmit(F, 'boonHit', { unit: t, from: u, dmg: r.dmg, kind: 'upAll', el, i: i++ });
    }
    if (i) fightBoon(F, u, 'upAll');
  }
  // (Some for You)
  if (M.upSome && all && a.upDealt > 0) {
    const h = F.living('hero').filter(q => q.hp < q.hpMax && !q.off).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id)[0], n = h ? Math.min(h.hpMax - h.hp, Math.max(1, Math.round(a.upDealt * M.upSome))) : 0;
    if (n) { h.hp += n; fightEmit(F, 'boonHit', { unit: h, from: a.target, dmg: 0, kind: 'upSome', heal: n }); fightBoon(F, u, 'upSome'); }
  }
  // (Bright Enough to Burn) the heal, on every enemy, for a share of it
  if (M.upGlare && all && a.upGlare > 0) { const L = foes(); for (const o of L) { const r = sigHit(F, o, a.upGlare * M.upGlare); fightEmit(F, 'boonHit', { unit: o, from: u, dmg: r.dmg, kind: 'upGlare' }); } if (L.length) fightBoon(F, u, 'upGlare'); }
}
// a heal of hers on h (raw: what it would be with nothing full)
function upHealed(F, a, from, h, raw) {
  const M = modsOf(F, from); if (from.side !== 'hero' || !from.chimeMax || a.move.pair) return;
  if (M.upVerse && fightNoMiss(a)) (from.upVerse = from.upVerse || []).push({ h, n: Math.max(1, Math.round(raw * M.upVerse)) });
  if (M.upGlare) a.upGlare = Math.max(a.upGlare || 0, raw);
}
// (Second Verse) as her next turn starts
function upSecondVerse(F, u) {
  const L = new Map(); for (const q of u.upVerse) L.set(q.h, (L.get(q.h) || 0) + q.n); u.upVerse = null; let any = false;
  for (const [h, v] of L) { const n = h.down || !F.units.includes(h) ? 0 : Math.min(h.hpMax - h.hp, v); if (n > 0) { h.hp += n; any = true; fightEmit(F, 'heal', { unit: h, heal: n, glow: u }); } }
  if (any) fightBoon(F, u, 'upVerse');
}
// (I've Got You) someone else has dropped low: Mending Light's worth of HP, at once
function upGotYou(F, u, hp0) {
  const at = u.hpMax * UP_GOT; if (!(hp0 >= at && u.hp < at && u.hp > 0) || u.down) return;
  const w = F.units.find(q => q.side === 'hero' && !q.down && !q.off && q !== u && q.mods && q.mods.upGot && q.chime >= q.mods.upGot && !fxHelpless(q)); if (!w) return;
  const n = Math.min(u.hpMax - u.hp, Math.round(MOVES.mendLight.blows.find(b => b.heal).heal * w.st.mag * DMG_K * (1 + CHIME_STEP * w.chime)));
  w.chime -= w.mods.upGot; upSpentChime(F, w, w.mods.upGot); u.hp += n;
  fightEmit(F, 'boonHit', { unit: u, from: w, dmg: 0, kind: 'upGot', heal: n }); fightBoon(F, w, 'upGot');
}
// their action is over, and their next turn set (fightEndAction): a turn that goes on, one that comes at once, and what wears off
function upTurnEnd(F, a, u) {
  if (u.side !== 'hero' || u.down) return; const M = modsOf(F, u);
  if (u.upLockN > 0 && !a.upLockSet && !a.free) u.upLockN--;
  if (a.upFree || a.upLoreAgain) {
    u.next = F.now - 1e-6; u.upOn = true; if (a.upAim1) u.upAim2 = true; u.tsFx = { i: TURN_STEPS.length, fr: '' };          // (what a turn starts with has been played)
    if (a.upFree) fightBoon(F, u, a.upFree); else u.upReplay = { id: a.id, t: a.target };
    return;
  }
  u.upHelped = false;
  if (M.upAimed) { if ((a.upAim1 || u.upAim2) && !u.upAimT) a.upAgain = 'upAimed'; u.upAimT = a.upAgain === 'upAimed'; u.upAim2 = false; }          // (never twice in a row; upAim2: filled the first time Twice Learned played it)
  if (a.upAgain) { u.next = F.now + 1e-4; fightBoon(F, u, a.upAgain); }
  if (M.upNever && u.chime < M.upNever) u.upNeverUsed = false;
}
// (Twice Learned) the same skill again, at the same one if they still stand, with its keys to press again
function upPlayAgain(F, u) {
  const R = u.upReplay, m = MOVES[R.id]; u.upReplay = null;
  const t = R.t && !R.t.down && F.units.includes(R.t) && (R.t.side === 'hero') === !!m.ally ? R.t : m.ally ? u : F.living('enemy').sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x))[0];
  if (!t) { F.phase = 'menu'; return; }
  fightBoon(F, u, 'upLoreTwice'); fightStart(F, u, R.id, t); F.act.focusSpent = 0; F.act.upPlayed = true;
}
// Keep the targeting hook for scripted enemies such as the Lamp Crab.
function upPick(F, pool, r) { return pool[Math.floor(r * pool.length)]; }
function sigFlush(F) { const Q = F.sigQ; if (!Q || !Q.length) return; F.sigQ = []; for (const q of Q) fightEmit(F, 'sig', q); }

// ---------------------------------------------------------------- the press bot

// Plays a fight flat out, landing a set share of its presses cleanly. Of the rest, half are good and
// half are missed (not pressed, pressed too early, or the wrong key). It records what it meant each
// press to be, so its intentions can be checked against what the engine judged.
// o: seed, skill (0..1), windows, maxT
function botRun(def, o = {}) {
  const F = makeFight(def, { seed: o.seed, windows: o.windows, mods: o.mods });
  const B = botMake(F, o);
  const out = { F, blows: 0, mismatch: 0, list: [] };
  while (!F.over && F.t < (o.maxT || 900)) {
    botStep(B);
    F.step();
    for (const e of F.events) {
      if (e.type !== 'land' || e.blow.input === 'auto') continue;
      out.blows++;
      if (e.blow.want !== e.grade) { out.mismatch++; out.list.push({ t: e.t, want: e.blow.want, got: e.grade, d: e.d }); }
    }
    F.events.length = 0;
  }
  return out;
}

// The bot's mind, one step at a time, so a page can film the fight it plays.
function botMake(F, o = {}) {
  return { F, o, r: makeRng(((o.seed || 1) * 7919 + Math.round((o.skill || 0) * 1000)) >>> 0), planned: null, readyAt: -1 };
}
// What the bot does on its turn: a skill when it has the Focus (most of the time), Brace now and then
// when hurt, otherwise the basic attack, always at the weakest enemy.
function botChoose(B) {
  const F = B.F, r = B.r, u = F.turn, K = KITS[u.kind];
  const foes = F.living('enemy').slice().sort((a, b) => a.hp - b.hp || a.id - b.id), target = foes[0].id;
  if (B.o.only) return F.choose(Object.assign({ target }, B.o.only));
  if (B.o.auto && typeof autoChoose === 'function') return autoChoose(F);          // (v0.33.0: the auto-battle AI)
  // a healer mends whoever is lowest, once someone is under half
  if (K.heals && MOVES[K.heals].cost <= u.focus && (MOVES[K.heals].resCost || 0) <= u.chime) {
    const low = F.living(u.side).filter(q => q.hp < q.hpMax * 0.5).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
    if (low && r() < 0.8) return F.choose({ cmd: 'skill', move: K.heals, target: low.id });
  }
  // (and now and then wards the party once someone is hurt)
  if (K.wards && MOVES[K.wards].cost <= u.focus && F.living(u.side).some(q => q.hp < q.hpMax * 0.7) && r() < 0.25) return F.choose({ cmd: 'skill', move: K.wards, target: u.id });
  // (v0.26.0) raises the fallen when someone is down; blesses the strongest now and then; reaps a marked enemy
  if (K.raises && MOVES[K.raises].cost <= u.focus && (MOVES[K.raises].resCost || 0) <= u.chime && F.units.some(q => q.side === 'hero' && q.down)) return F.choose({ cmd: 'skill', move: K.raises, target: u.id });
  if (K.blesses && MOVES[K.blesses].cost <= u.focus && r() < 0.3) { const best = F.living('hero').filter(q => q !== u && !q.bless).sort((p, q) => q.st.str + q.st.mag - p.st.str - p.st.mag || p.id - q.id)[0]; if (best) return F.choose({ cmd: 'skill', move: K.blesses, target: best.id }); }
  if (K.ult && K.spends && fightUltReady(F, u) && r() < 0.8) return F.choose({ cmd: 'ult', target });
  if (K.spends) return botDuel(B, foes);
  if (K.reaps && MOVES[K.reaps].cost <= u.focus) { const mk = F.living('enemy').filter(q => q.marks >= 3).sort((p, q) => q.marks - p.marks || p.id - q.id)[0]; if (mk) return F.choose({ cmd: 'skill', move: K.reaps, target: mk.id }); }
  if (K.ult && fightUltReady(F, u) && r() < 0.8) return F.choose({ cmd: 'ult', target });
  const can = (K.skills || []).filter(id => MOVES[id].cost <= u.focus && (MOVES[id].resCost || 0) <= u.chime && !MOVES[id].ally && id !== K.reaps && !upNoMarks(u, MOVES[id]));
  // (v0.17.1) a spell whose partner Echo she holds, most of the time, for its twist
  const tw = can.filter(id => MOVES[id].uses && u.echoes.includes(MOVES[id].uses));
  if (tw.length && r() < 0.7) return F.choose({ cmd: 'skill', move: tw[Math.floor(r() * tw.length)], target });
  if (can.length && r() < 0.7) return F.choose({ cmd: 'skill', move: can[Math.floor(r() * can.length)], target });
  if (u.hp < u.hpMax * 0.4 && r() < 0.2) return F.choose({ cmd: 'brace' });
  return F.choose({ cmd: 'attack', target });
}

// (v0.28.0) The duelist: build Marks on one enemy (Tierce, Remise or his basic), then spend them, mostly with Coup,
// sometimes Rend or Expose (v0.30.0: Expose most often on an evasive enemy, to Expose it).
function botDuel(B, foes) {
  const F = B.F, r = B.r, u = F.turn, K = KITS[u.kind], ok = id => K.skills.includes(id) && MOVES[id].cost <= u.focus;
  const tg = foes.slice().sort((p, q) => q.marks - p.marks || p.hp - q.hp || p.id - q.id)[0];
  if (u.bare || tg.marks >= 4) {
    const pick = (tg.st.eva || 0) > 0 && ok('expose') && r() < 0.6 ? 'expose' : r() < 0.6 ? 'coup' : r() < 0.6 ? 'rend' : 'expose';
    for (const id of [pick, 'coup', 'rend', 'expose']) if (ok(id)) return F.choose({ cmd: 'skill', move: id, target: tg.id });
  }
  if (!u.bare) {
    if (ok('tierce') && tg.marks <= 2 && r() < 0.7) return F.choose({ cmd: 'skill', move: 'tierce', target: tg.id });
    if (ok('remise') && r() < 0.5) return F.choose({ cmd: 'skill', move: 'remise', target: tg.id });
  }
  if (u.hp < u.hpMax * 0.4 && r() < 0.2) return F.choose({ cmd: 'brace' });
  return F.choose({ cmd: 'attack', target: tg.id });
}

function botStep(B) {
  const F = B.F, o = B.o, r = B.r;
  if (F.phase === 'menu') { if (B.readyAt < 0) B.readyAt = F.t + 0.25 + (F.turn.kindled === KINDLE_TURNS && F.turn.kinT != null && F.t - F.turn.kinT < 0.2 ? 1.25 : 0); if (F.t >= B.readyAt) botChoose(B); return; }          // (v0.52.1: waits out Kindle's moment, as the menu does)
  B.readyAt = -1;
  if (F.phase !== 'act') return;
  const a = F.act, b = a.blows[a.bi];
  if (a.pc && !a.pc.planned) {
    // (v0.74.0) a pair move's charge string: read and press each key, like Coup's
    a.pc.planned = true;
    const sk = o.skill || 0;
    let t = a.pc.t0 + 0.35 + r() * 0.15;
    for (const k of a.pc.keys) {
      if (r() < (1 - sk) * 0.25) { F.press(QWER[(QWER.indexOf(k) + 1 + Math.floor(r() * 3)) % 4], t); t += 0.18; }
      t += lerp(0.5, 0.26, sk) * (0.8 + 0.4 * r());
      F.press(k, t);
    }
  }
  if (a.done || !b || b === B.planned) return;
  B.planned = b;
  if (b.input === 'auto') return;          // (lands by itself)
  if (b.input === 'string') {
    // (v0.28.0) a key string: read and press each key in turn, quicker with skill; now and then a wrong key first
    const S = a.str, sk = o.skill || 0;
    let t = b.open + 0.3 + r() * 0.15;
    for (const k of S.keys) {
      if (r() < (1 - sk) * 0.25) { F.press(QWER[(QWER.indexOf(k) + 1 + Math.floor(r() * 3)) % 4], t); t += 0.18; }
      t += lerp(0.42, 0.2, sk) * (0.8 + 0.4 * r());
      F.press(k, t);
    }
    b.want = t < b.L ? 'clean' : 'good';
    return;
  }
  const gk = F.mods.glassTight * fxTight(a, b), W = { clean: F.win.clean * gk, good: F.win.good * gk, late: F.win.late * gk }, key = fightWants(b), other = QWER.includes(key) ? QWER[(QWER.indexOf(key) + 1 + Math.floor(r() * 3)) % 4]
    : SPELL_KEYS.includes(key) ? SPELL_KEYS[(SPELL_KEYS.indexOf(key) + 1 + Math.floor(r() * 7)) % 8] : key === 'act' ? 'dodge' : 'act';
  if (b.input === 'hold') {
    // hold from early on, and let go: clean, good, too soon or never (with a notch, never is an overdraw)
    // (plan 17, charge to perfect: a notch's windows are tighter)
    if (b.def.notch != null) for (const k in W) W[k] *= TAUT_K;
    const down = Math.max(b.open, b.L - 0.8) + 0.02 + r() * 0.1;
    F.press('act', down);
    if (r() < (o.skill || 0)) { b.want = 'clean'; F.press('release', b.L + (r() * 2 - 1) * W.clean * 0.9); }
    else if (r() < 0.5) { b.want = 'good'; F.press('release', r() < 0.3 ? b.L + lerp(W.clean + 0.004, W.late - 0.004, r()) : b.L - lerp(W.clean + 0.004, W.good - 0.004, r())); }
    else { b.want = 'miss'; if (r() < 0.5) F.press('release', b.L - W.good - 0.02 - r() * 0.1); }
    return;
  }
  // (v0.27.0) the duelist's string: from the fourth thrust it takes the safe finish (E) half the time, or as told
  const kw = W.clean * (b.def.tight || 1);
  if (r() < (o.skill || 0)) { b.want = 'clean'; F.press(sigBotKey(F, a, b, key), b.L + (r() * 2 - 1) * kw * 0.9); }          // (plan 35: sigBotKey, Riposte Step's dodge)
  else if (r() < 0.5) {
    b.want = 'good';
    F.press(key, r() < 0.3 ? b.L + lerp(W.clean + 0.004, W.late - 0.004, r()) : b.L - lerp(W.clean + 0.004, W.good - 0.004, r()));
  } else {
    const how = r();
    if (how < 0.4) b.want = 'miss';                                            // no press at all
    else if (how < 0.75) { b.want = 'miss'; F.press(key, b.L - W.good - 0.01 - r() * 0.03); }   // too early
    else if (b.input === 'guard') { b.want = 'clean'; F.press('dodge', b.L + (r() * 2 - 1) * W.clean * 0.9); }   // a dodge in time
    else { b.want = 'wrong'; F.press(other, b.L + (r() * 2 - 1) * W.clean * 0.9); }
  }
}
// (js/followup-gear.js replaces these; the check tools load the engine without that file)
function fuGearAim(F, a, j) { return ['fuAll', 'fuEcho', 'fuLight'].includes(j.key) && a && a.upHit && [...a.upHit].find(q => !q.down && !q.off) || null; }
function fuGearSet() {}
function fuGearDone() {}
function fuGearRow() { return false; }
function fuGearLate() { return false; }
function fuGearChain() { return 0; }
function fuGearCount() {}
function fuGearCall() {}
function fuGuarded() { return 0; }
