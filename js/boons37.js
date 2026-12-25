'use strict';
// (plan 37, 2026-12-10) Boons you can feel. The user, after a look at every boon: "are all the boons unique, written in
// plain english, and do things like change gameplay a bit/make players feel even incrementally stronger?", "compare
// them to relics from games like slay the spire", then "go ahead and carry out the boon plan" (docs/plan/done/37).
// Here: the boons nobody felt, changed (their rules: engine.js, the plan 37 mods); four cut; counters; run-changers
// (after an elite or a boss, gold cards); boss boons (after an act's boss: a big gain with a real cost); keepsakes, each
// its own. Their icons pop over whoever they helped when they fire (js/boonpop.js).
// Names: the user, "as long as they dont repeat names of moves and are their own names and relate to their effects".
// Words: plain (docs/plan/14-writing-style.md); a boon for one fighter says "they"/"their" (the card names who).

// ---- cut: nobody could feel them (a run that has one keeps it)
for (const id of ['tailwind', 'purse', 'layered', 'hammerWrist']) if (BOONS[id]) BOONS[id].gone = true;

// ---- changed: the same idea, now something you see
const B37_CHANGE = {
  breaker:     { text: 'Every 5th clean hit they land knocks a quarter off the enemy\'s stagger bar.', mod: { breakEvery: 5 }, set: true, mul: false },
  emberHeart:  { text: 'Their first skill in each fight costs no Focus.', mod: { freeSkill: 1 }, set: true, mul: false },
  lastLight:   { text: 'The first time they drop below a third of their HP in a fight, their ultimate ring fills halfway.', mod: { lowRing: 0.5 }, set: true },
  deepBreath:  { text: 'Bracing heals 15% of max HP.', mod: { braceHeal: 0.15 } },
  stoneGuard:  { text: 'Every 3rd clean block gives them a ward worth 15% of their max HP.', mod: { shieldEvery: 3 }, set: true },
  bloodPrice:  { text: 'A critical hit heals 8% of max HP, once per turn.', mod: { critHeal: 0.08 } },
  trueFlight:  { text: "When Tess shoots at full Steady, the shot can't be dodged and its critical hit deals 50% more.", mod: { steadyPierce: 0.5 }, set: true },
  rhythm:      { text: 'Each clean press in a row, by anyone, makes the party hit 3% harder (up to 30%). A miss, or a hit you fail to block, starts it over.', mod: { streakMul: 0.03 } },
  heavyFall:   { text: 'A broken enemy stays down 1 turn longer.', mod: { brokeMore: 1 } },
  primer:      { text: "After a counter, that fighter's next turn comes a third of a turn sooner.", mod: { primeTurn: 0.33 } },
  hourLock:    { text: 'In every fight, enemies wait more than half a turn longer before their first move.' },
  bankedFire:  { text: '{hero} starts each fight with 2 embers of Heat.' },
  shellWill:   { text: 'Bracing also gives a ward worth 10% of max HP until their next turn.' },
};
for (const id in B37_CHANGE) if (BOONS[id]) Object.assign(BOONS[id], B37_CHANGE[id]);
// (their level texts, js/sigboons.js, still said the numbers from before: 8% and 16% for a brace that heals 15% and 30%)
BOONS.deepBreath.lv = [BOONS.deepBreath.text, 'Bracing heals 30% of max HP.'];
BOONS.bloodPrice.lv = [BOONS.bloodPrice.text, 'A critical hit heals 16% of max HP, once per turn.'];
if (BOONS.kTempered) BOONS.kTempered.text = "{hero}'s attacks hit 10% harder after each clean block, up to three times. Taking a hit resets it.", BOONS.kTempered.mod = { tempered: 0.1 };

// ---- new: counters (a count you watch fill on the party panel, then something big happens)
Object.assign(BOONS, {
  tenthBlade:  { party: true, tier: 2, set: true, count: true, name: 'Tenth Blade', text: 'Every 10th hit your party lands deals double damage.', mod: { tenth: 10 } },
  drumbeat:    { party: true, tier: 1, set: true, count: true, name: 'Drumbeat',    text: 'Every 4th clean block in a fight gives everyone 1 Focus.', mod: { drum: 4 } },
  thirdSpell:  { for: 'mage',    tier: 2, set: true, count: true, name: 'Third Spell', text: 'Every third paid attack spell hits twice. Free and refunded spells do not count.', mod: { thirdSpell: 3 } },
  fullQuiver:  { for: 'archer',  tier: 2, set: true, count: true, name: 'Full Quiver', text: 'Every 4th shot Tess takes hits every enemy.', mod: { quiver: 4 } },
  longSong:    { for: 'healer',  tier: 2, set: true, count: true, name: 'Long Song',   text: 'Every 3rd song Celestia sings brings back a fallen fighter with 40% of their HP (once a fight).', mod: { longSong: 3 } },
});

// ---- new: run-changers (tier 3): only after an elite or a boss, on a gold card. Each changes a rule.
Object.assign(BOONS, {
  oneFlame:    { party: true, tier: 3, set: true, change: true, name: 'One Flame',    text: 'All your fighters share one Focus bar. Focus anyone earns can be spent by anyone.', mod: { oneFlame: 1 } },
  mirrorStep:  { party: true, tier: 3, set: true, change: true, name: 'Mirror Step',  text: 'Dodging in time counts as a clean block, so a dodge can start a counter too.', mod: { mirrorStep: 1 } },
  openPouch:   { party: true, tier: 3, set: true, change: true, name: 'Open Pouch',   text: 'After you win a fight, your items refill so you have at least 2 of every item.', run: { pouchFill: 2 } },
  handToHand:  { party: true, tier: 3, set: true, change: true, name: 'Hand to Hand', text: 'When a fighter ends their turn with Focus left over, the next fighter in your turn order gets 1 Focus.', mod: { passFocus: 1 } },
  emberTongue: { party: true, tier: 3, set: true, change: true, name: 'Ember Tongue', text: 'When a fire attack hits an enemy, every other enemy gets Burn too.', mod: { fireSpread: 1 } },
  cleanSlate:  { party: true, tier: 3, set: true, change: true, name: 'Clean Slate',  text: "Each turn, a fighter's first missed press counts as a good press instead.", mod: { slate: 1 } },
});

// ---- new: boss boons (tier 4): after an act's boss, three of these instead of the usual pick. Take one or none.
Object.assign(BOONS, {
  burningPact: { party: true, tier: 4, set: true, pact: true, name: 'Burning Pact', text: "Every fighter's ultimate ring starts each fight at least 60% full.", cost: 'Rests heal nothing.', mod: { odStart: 0.6 }, run: { restNone: 1 } },
  heavyCrown:  { party: true, tier: 4, set: true, pact: true, name: 'Heavy Crown',  text: 'Everyone gets 1 Focus at the start of each of their turns.', cost: 'Enemies have 10% more HP.', mod: { turnFocus: 1 }, run: { foeHp: 0.1 } },
  ironWill:    { party: true, tier: 4, set: true, pact: true, name: 'Iron Will',    text: 'A missed block counts as a good block.', cost: 'Clean blocks no longer start counters.', mod: { ironWill: 1 } },
  glassHeart:  { party: true, tier: 4, set: true, pact: true, name: 'Glass Heart',  text: 'Every clean press heals that fighter 3% of their max HP.', cost: "Everyone's max HP is 30% lower.", mod: { cleanHeal: 0.03 }, run: { hpCut: 0.3 } },
  goldTooth:   { party: true, tier: 4, set: true, pact: true, name: 'Gold Tooth',   text: 'Double gold from everything.', cost: 'Heals and items in shops cost double.', run: { goldMore: 1, priceUp: 1 } },
  notYet:      { party: true, tier: 4, set: true, pact: true, name: 'Not Yet',      text: 'Once this run, when your whole party would fall, everyone gets back up with half their HP.', cost: 'Boon picks show 2 choices from now on.', mod: { lastEmber: 1 }, run: { fewer: 1 } },
});
// a boss boon's text ends with its cost, wherever it shows (its card, the Boons list, a tip)
for (const id in BOONS) if (BOONS[id].pact && !BOONS[id].gain) { BOONS[id].gain = BOONS[id].text; BOONS[id].text = BOONS[id].gain + ' The cost: ' + BOONS[id].cost.charAt(0).toLowerCase() + BOONS[id].cost.slice(1); }

// ---- keepsakes: only events give them. Each fits its event, and none copies a boon. (The ids of the first four stay,
// so a run that kept one keeps its new version.)
Object.assign(BOONS.kRoadStone,    { text: "Once each fight, a hit that would take more than a quarter of someone's HP is stopped.", mod: { stoneStop: 1 } });
Object.assign(BOONS.kBottledEmber, { text: "In boss fights, everyone's ultimate ring starts full.", mod: {}, run: { bossRing: 1 } });
Object.assign(BOONS.kStormGlass,   { name: 'Glass Shard', text: "The first critical hit in each fight fills that enemy's stagger bar to half.", mod: { glassCrit: 1 } });
Object.assign(BOONS.kWhelpScale,   { name: 'Hatchling', text: 'A small whelp follows you. When an enemy attacks, it sometimes spits a spark at it: a little fire damage and Burn.', mod: { whelpSpark: 0.35 } });
Object.assign(BOONS, {
  kCanary:      { party: true, keep: true, set: true, tier: 2, name: 'Canary',       text: 'In each fight, the bird sings before the first enemy attack. You get double the time to block it.', mod: { canary: 1 } },
  kHawkFeather: { party: true, keep: true, set: true, tier: 2, name: 'Hawk Feather', text: "Tess's timing windows when she draws are 50% wider.", mod: { tautMore: 0.5 } },
  kKiteString:  { party: true, keep: true, set: true, tier: 2, name: 'Kite String',  text: 'The first dodge in time each fight gives everyone Haste.', mod: { kiteHaste: 1 } },
  kMistLantern: { party: true, keep: true, set: true, tier: 2, name: 'Mist Lantern', text: 'Every ? stop on the map shows what it is.', run: { reveal: 1 } },
});

// ---------------------------------------------------------------- the run
// the draw never offers run-changers, boss boons or keepsakes among the usual cards
{
  const draw0 = Run.draw;
  Run.draw = function (who, tier2, taken = []) {
    const hide = Object.keys(BOONS).filter(id => (BOONS[id].tier || 1) >= 3 && !BOONS[id].gone);
    hide.forEach(id => { BOONS[id].gone = true; BOONS[id].hid37 = true; });
    try { return draw0.call(this, who, tier2, taken); } finally { hide.forEach(id => { delete BOONS[id].gone; delete BOONS[id].hid37; }); }
  };
}
// the pick after a fight: after an elite or a boss, the party's card is a run-changer; after an act's boss, three
// boss boons instead; with Not Yet, two cards
const b37Left = (s, f) => Object.keys(BOONS).filter(id => f(BOONS[id]) && !BOONS[id].gone && !Run.owns(id));
{
  const pick0 = Run.pick;
  Run.pick = function (big) {
    const s = this.s, kind = this.kind37;
    if (kind === 'boss' && (s.act || 1) % 3 !== 0) {
      const L = b37Left(s, B => B.pact), out = [];
      while (L.length && out.length < 3) out.push(L.splice(Math.floor(s.r() * L.length), 1)[0]);
      if (out.length) { this.pactPick = true; return out; }
    }
    this.pactPick = false;
    let out = pick0.call(this, big);
    if (big) {
      const L = b37Left(s, B => B.change);
      if (L.length) { const i = out.findIndex(e => !boonWho(e)), c = L[Math.floor(s.r() * L.length)]; if (i >= 0) out[i] = c; else out.push(c); }
    }
    if (this.runMod('fewer')) out = out.slice(0, 2);
    return out;
  };
}
// after a fight: which kind it was (for the pick), Not Yet spent, Open Pouch's refill
{
  const after0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    this.kind37 = kind;
    if (F && F.emberUsed && this.s) this.s.emberUsed = true;
    if (F && F.over === 'won' && this.s && this.runMod('pouchFill') && typeof Bank !== 'undefined' && Bank.pouch && typeof POUCH_ORDER !== 'undefined')
      for (const id of POUCH_ORDER) Bank.pouch[id] = Math.max(Bank.pouch[id] || 0, this.runMod('pouchFill'));
    try {
      const r = after0.call(this, F, kind);
      // the boss boons' pick says what it is under the act's title
      if (this.pactPick && typeof RunUI !== 'undefined' && RunUI.reward && RunUI.reward.boons) RunUI.reward.pact = true;
      return r;
    } finally { this.kind37 = null; }
  };
}
// Glass Heart takes from everyone's max HP as it is taken (and from whoever joins later)
{
  const gain0 = Run.gain;
  Run.gain = function (id) {
    const r = gain0.call(this, id), B = boonOf(id);
    if (B.run && B.run.hpCut) for (const p of runParty(this.s)) p.grow(-Math.round(p.hpMax * B.run.hpCut));
    if (B.run && B.run.reveal && this.s.map && typeof RE !== 'undefined') RE.reveal(this.s);
    return r;
  };
}
// a fight starting: Heavy Crown's tougher enemies, Bottled Ember's full rings in a boss fight, Not Yet only while unspent
{
  const start0 = startRunFight;
  startRunFight = function (def, seed, mods, kind) {
    if (typeof Run !== 'undefined' && Run.s && App.runKind !== 'lesson') {
      const up = Run.runMod('foeHp');
      if (up) for (const e of def.enemies || []) { const hp = e.hpMax || (KITS[e.kind] && KITS[e.kind].hp); if (hp) e.hpMax = Math.round(hp * (1 + up)); }
      if (kind === 'boss' && Run.runMod('bossRing')) for (const h of (def.heroes || []).concat(def.bench || [])) h.od = OD_MAX;
      if (Run.s.emberUsed && mods) mods = Object.assign({}, mods, { lastEmber: 0 });
      // the event costs (RE.weary, RE.chip, RE.cold): tired, a chipped blade, cold hands
      const s = Run.s, H = (def.heroes || []).concat(def.bench || []);
      if (s.weary > 0) { s.weary--; for (const h of H) if (s.wearyWho === 'all' || !s.wearyWho || s.wearyWho === h.kind) { h.mods = h.mods || {}; modAdd(h.mods, 'startFocus', -Math.ceil(FOCUS_START / 2)); } }
      if (s.chipped) for (const h of H) if (h.kind === 'hero') { h.mods = h.mods || {}; modAdd(h.mods, 'glassMul', 0.85); }
      if (s.foesFirst) { s.foesFirst = false; mods = Object.assign({}, mods || {}, { foesFirst: 1 }); }          // (plan 44: time lost standing for the painter)
      if (s.cold) { s.cold = false; mods = Object.assign({}, mods || {}); mods.glassTight = (mods.glassTight || 1) * 0.85; }
    }
    return start0(def, seed, mods, kind);
  };
}
// a new act's map: the Mist Lantern shows every ? stop
{
  const am0 = typeof actMap === 'function' ? actMap : null;
  if (am0) actMap = function (s) { const m = am0(s); if (Run.s === s && Run.runMod('reveal')) setTimeout(() => { if (Run.s === s && s.map === m && typeof RE !== 'undefined') RE.reveal(s); }, 0); return m; };
}
// rests: Burning Pact heals nothing (run.js and stophub.js ask this); shop heals and items: Gold Tooth doubles them
const restShare = (s, f) => (typeof Run !== 'undefined' && Run.s === s && Run.runMod('restNone') ? 0 : f);
{
  const base = MEND.gold;
  Object.defineProperty(MEND, 'gold', { get: () => base * (typeof Run !== 'undefined' && Run.s && Run.runMod('priceUp') ? 2 : 1), configurable: true });
}
const shopPrice = n => n * (typeof Run !== 'undefined' && Run.s && Run.runMod('priceUp') ? 2 : 1);

// ---------------------------------------------------------------- their pictures (boonicons.js letters and light)
const B37_ICONS = {
  // two blades crossed: an X, ten
  tenthBlade: ['w.............w', '.ws.........sw.', '..ws.......sw..', '...ws.....sw...', '....ws...sw....', '.....ws.sw.....', '......wsw......', '.......w.......', '......sws......', '.....bS.Sb.....', '....gb...bg....', '...bg.....gb...', '..Gb.......bG..', '.GG.........GG.'],
  // a drum and its stick
  drumbeat: ['.............c.', '............cB.', '...........cB..', '....nnnnnnnB...', '..nnNNNNNNNnn..', '.nNNnnnnnnnNNn.', '.RnnnnnnnnnnnR.', '.rRRnnnnnnnRRr.', '.rgrrRRRRRrrgr.', '.rrgrrrrrrrgrr.', '.rrrgrrrrrgrrr.', '.rrrrgrrrgrrrr.', '.RrrrrgrgrrrrR.', '..RRRRRgRRRRR..', '....RRRRRRR....'],
  // three sparks of a spell, the third alight
  thirdSpell: ['..........X....', '.........XvX...', '........XvwvX..', '.......XvwwwvX.', '........XvwvX..', '.....V...XvX...', '....VvV...X....', '...VvvvV.......', '....VvV........', '.v...V.........', 'vVv............', '.v.............'],
  // a quiver full of arrows
  fullQuiver: ['...r..r..r.....', '..rpr.rpr.rpr..', '...r..r..r.....', '...n..n..n.....', '..BBBBBBBBBB...', '..BccccccccB...', '..BcbbbbbbcB...', '..BcbbbbbbcB...', '..BcbGggbbcB...', '..BcbbbbbbcB...', '..BcbbbbbbcB...', '..BcbbbbbbcB...', '...BcbbbbcB....', '....BBBBBB.....'],
  // her bell, and a heart coming back
  longSong: ['......G........', '.....GyG.......', '....GgygG......', '...GgyyggG.....', '...GgyggggG....', '...GgygggggG...', '..GgygggggggG..', '..GgggggggggG..', '.GGGGGGGGGGGGG.', '.......g.......', '.........rr.rr.', '........rpprppr', '........rpppppr', '.........rpppr.', '..........rpr..'],
  // one flame in one bowl
  oneFlame: ['.......y.......', '......yfy......', '......ffy......', '.....fFfF......', '....fFyfFf.....', '....FyyfFF.....', '....FfyfeF.....', '.....FeeeF.....', '......eE.......', '..GGGGGGGGGGG..', '..GgggggggggG..', '...GgyygggGG...', '....GGGGGGG....', '......GgG......', '.....GGGGG.....'],
  // a hand mirror
  mirrorStep: ['.....GGGGG.....', '....GiiiiiG....', '...GiwiiIIJG...', '...GiwiiIJJG...', '...GiiiIIJJG...', '...GiiIIJJJG...', '...GiIIJJJJG...', '....GJJJJJG....', '.....GGGGG.....', '.......b.......', '.......b.......', '.......c.......', '.......b.......', '......BbB......'],
  // a pouch, open, bottles in it
  openPouch: ['....r....i.....', '...rpr..iwi....', '...rrr..iii....', '....n....n.....', '..cBbbBbbbBc...', '.cbbccbbbbbbc..', '.bbbbbbbbbbbb..', '.bbBbbbbbbBbb..', '.bbbbbbgbbbbb..', '.Bbbbbbbbbbbb..', '.BBbbbbbbbbBB..', '..BBbbbbbbBB...', '...BBBBBBBB....'],
  // a Focus flame, and an arrow passing it on
  handToHand: ['....gggggg.....', '...g......g....', '..g........g...', '..G.........gG.', '...........GgG.', '............G..', '.......a.......', '......afa......', '.....afyfa.....', '.....aFyFa.....', '.....aFFFa.....', '......aaa......'],
  // a flame forking in two
  emberTongue: ['..y.........y..', '.yfy.......yfy.', '..fF.......Ff..', '..fFf.....fFf..', '...FFf...fFF...', '...fFyf.fyFf...', '....FyyfyyF....', '....FfyyyfF....', '.....FeyeF.....', '.....FeeeF.....', '......EeE......', '.......E.......'],
  // a slate, half of it wiped clean
  cleanSlate: ['.BBBBBBBBBBBBB.', '.BcccccccccccB.', '.BcOOOOOOOOOcB.', '.BcOnOnOOOOOcB.', '.BcOOnNOOOOOcB.', '.BcOnOOnOOOOcB.', '.BcOOOnOOOOOcB.', '.BcOnnOOOOOOcB.', '.BcOOOOOOOOOcB.', '.BcccccccccccB.', '.BBBBBBBBBBBBB.'],
  // a scroll sealed in fire
  burningPact: ['..nnnnnnnnnn...', '.nNnnnnnnnnNn..', '.nnNNNNNNNNnn..', '..nnnnnnnnnn...', '..nNNNNNNNNn...', '..nnnnnnnnnn...', '..nNNNNNNNn....', '..nnnnnnrrr....', '..nNNNNrfFfr...', '..nnnnnrFyFr...', '.nNnnnnrfFfr...', '.nnNNNNNrrr....'],
  // a crown on an iron band
  heavyCrown: ['..g....g....g..', '.gyg..gyg..gyg.', '.gGg..gGg..gGg.', '.GgGggGgGggGgG.', '.GgggggggggggG.', '.GgrgggiggggrG.', '.GgggggggggggG.', '.SSSSSSSSSSSSS.', '.SdSdSdSdSdSdS.', '.SSSSSSSSSSSSS.'],
  // an iron helm, face on
  ironWill: ['.....SSSSS.....', '...SSsssssSS...', '..SsswwsssssS..', '.SsswsssssssSS.', '.SssssssssssSS.', '.SsdddddddddsS.', '.Ssd.......dsS.', '.SsdddSdSdddsS.', '.Sss..SdS..ssS.', '.SsssSSdSSsssS.', '..SsssSdSsssS..', '...SSsSdSsSS...', '.....SSSSS.....'],
  // a heart of glass, cracked down the middle
  glassHeart: ['..iii.....iii..', '.iwIIi...iIIJi.', 'iwwIIIi.iIIJJJi', 'iwIIIIIiIIIJJJi', 'iIIIIIIkIIJJJJi', 'iIIIIIkIIJJJJJi', '.iIIIIIkJJJJJi.', '..iIIIkIJJJJi..', '...iIIIkJJJi...', '....iIIkJJi....', '.....iIJJi.....', '......iJi......', '.......i.......'],
  // a gold tooth
  goldTooth: ['...GGGGGGGGG...', '..GgyyyggggGG..', '.GgyywygggggG..', '.GgyygggggggGG.', '.GgygggggggggG.', '.GgggggggggggG.', '.GggggggggggGG.', '..GgggGGgggGG..', '..Ggggg.ggggG..', '..Gggg..Ggggg..', '...Ggg...GggG..', '...GG.....GG...'],
  // a flame rising from ash
  notYet: ['.......y.......', '......yfy......', '......ffy......', '.....fFyfF.....', '.....FyyfF.....', '......FfF......', '.......e.......', '......a.a......', '.....a.A.a.....', '...aaAaaaAa....', '..aAaaAaAaaAa..', '.AaaAaaaaAaaaA.', '.AAAAAAAAAAAAA.'],
  // keepsakes: a whelp's head out of its egg, a yellow bird, a hawk's feather, a kite on its string, a lantern
  kWhelpScale: ['.....RR........', '....RrrpE......', '....Rrrrrr.....', '.....RrR.......', '...nNn.nNNn....', '..nnnNnNnnnn...', '..nnnnnnnnnnn..', '.nnnnnnnnnnNn..', '.nnnnnnnnnnNn..', '.nNnnnnnnnNNn..', '.nnNnnnnnnNNn..', '..nnNNnnnNNn...', '...nnNNNNNn....', '.....nnnn......'],
  kCanary: ['.......yyy.....', '......yyyyy....', '.....yyykyyA...', '.....yyyyyaAA..', '......yyyyy....', '..aa.yyyyyyy...', '.aAAyyyyyyyyy..', '..aAAyyyyyyyy..', '....aAyyyyyy...', '......yyyyy....', '.......b..b....', '......BbBBbB...'],
  kHawkFeather: ['............nn.', '...........nbn.', '..........nbbN.', '.........nbnbN.', '........nbbnB..', '.......nbnbB...', '......nbbnB....', '.....nbnbB.....', '....nbbnB......', '...nbnbB.......', '...NbbB........', '..N.BB.........', '.N.............', 'N..............'],
  kKiteString: ['.......r.......', '......rpr......', '.....rpprr.....', '....rppyrrr....', '...rpppyrrrR...', '..rrrrryRRRRR..', '...rrrryRRRR...', '....RrrrRRR....', '.....RrRRR.....', '......RRR......', '.......n.......', '........n......', '.......n.......', '......n.n......', '.....n...n.....'],
  kMistLantern: ['.......G.......', '......G.G......', '.....GGGGG.....', '....GgggggG....', '....GiwiiiG....', '....GiiiIiG....', '....GiwIIiG....', '....GiiIIiG....', '....GiiiIiG....', '....GgggggG....', '.....GGGGG.....', '.......G.......'],
};
for (const id in B37_ICONS) { BOON_ICONS[id] = B37_ICONS[id].map(r => r.padEnd(15, '.').slice(0, 15)); delete boonIconCache[id]; }

// ---------------------------------------------------------------- (plan 37 §8) new event costs and rewards
Object.assign(RE, {
  // Weary: the next 2 fights start with half Focus (k: one fighter's kind, or everyone)
  weary(s, k = 'all') { s.weary = 2; s.wearyWho = k; },
  // Chipped blade: the hero's attacks deal 15% less until the next rest
  chip(s) { s.chipped = true; },
  // Cold hands: the next fight's timing windows are 15% smaller
  cold(s) { s.cold = true; },
  // a potion gone from the pouch (the one there's most of)
  lose(s) { const P = Bank.pouch || {}, id = Object.keys(P).filter(k => P[k] > 0).sort((a, b) => P[b] - P[a])[0]; if (id) P[id]--; },
  // one of the run's boons up a level (one that has levels left), else 30 gold (what it was: s.upGot)
  up(s) {
    const can = s.boons.filter(e => boonMaxOf(e) > Run.owns(e));
    if (!can.length) { RE.gold(s, 30); s.upGot = 'No boon to level: +30 gold'; return; }
    const e = can[Math.floor(makeRng((s.seed * 6007 + s.n * 31) >>> 0)() * can.length)]; Run.gain(e);
    s.upGot = boonNameOf(e, Run.owns(e)) + ' goes up a level';
  },
});
// a rest sharpens the blade again
{
  const open0 = RunUI.open;
  RunUI.open = function (mode) { if (mode === 'rest' && typeof Run !== 'undefined' && Run.s) Run.s.chipped = false; return open0.call(this, mode); };
}

// ---------------------------------------------------------------- the auto-battle (auto.js): what the counters are worth
{
  const sa0 = typeof sigAuto === 'function' ? sigAuto : null;
  if (sa0) sigAuto = function (F, u, id, m, t) {
    let v = sa0(F, u, id, m, t);
    const foes = F.living('enemy'); if (!foes.length || !m) return v;
    const M = modsOf(F, u), C = u.cnt || {}, tt = t && t.side === 'enemy' ? t : foes[0];
    const hurt = m.ally ? 0 : (m.blows || []).reduce((s, b) => s + (b.str || 0) + (b.mag || 0), 0);
    const ready = k => M[k] && (C[k] || 0) === M[k] - 1;          // the next one sets it off
    // Third Spell: the cast that strikes twice should be a big one
    if (u.kind === 'mage' && m.kind === 'cast' && !m.ult && hurt > 0 && ready('thirdSpell') && !ready('thrifty') && F.costOf(m, u) > 0) v += fightDamage(u, tt, { mag: hurt }, null, 1, F.K) * 0.7;
    // Full Quiver: the shot that hits everyone is worth more with more of them
    if (u.kind === 'archer' && hurt > 0 && !m.all && ready('quiver')) v += (foes.length - 1) * fightDamage(u, tt, { str: hurt }, null, 1, F.K) * 0.6;
    // Long Song: the song that brings someone back, when someone is down
    if (m.song && ready('longSong') && !F.songRaised && F.units.some(h => h.side === 'hero' && h.down)) v += 400;
    // Ember Tongue: Burn on the enemy beside the one hit
    if (M.fireSpread && hurt > 0 && t && t.side === 'enemy' && foes.length > 1) v += 25 * (foes.length - 1);
    return v;
  };
}
