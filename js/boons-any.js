'use strict';
// General boons (2026-12-15). The user: "can we make like 10-15 general boons that appear in the party slot sometimes and can be
// equipped to a person of their choice?"
// After a fight the party's card is sometimes one of these instead (ANY_CHANCE). Taking it asks who gets it: anyone who has joined,
// on the field or on the bench. Each fighter can hold each of them once; it is theirs for the run, like a fighter's own boon
// (an entry 'id@kind'). Offered, the entry is 'id@any' until someone is picked.
// Then: "can you research other boons from different games and create a more diverse list of general boons that arent just stat
// increases, except crit". So each one does something, and each comes from a kind of boon other games use well (the game it is
// after is beside it). Only Lucky Charm is a stat. What they do is in js/engine.js (FIGHT_MODS, by name), their effects below.
const ANY_CHANCE = 0.35;
const ANY_BOONS = {
  luckyCharm: { tier: 1, name: 'Lucky Charm',     text: '+15% chance of a critical hit.', stat: { crit: 15 } },          // Darkest Dungeon's crit trinkets
  headStart:  { tier: 1, name: 'Head Start',      text: "Act half a turn sooner at the start of each fight.", mod: { firstSoon: 0.5 } },          // FFX's First Strike
  payback:    { tier: 1, name: 'Payback',         text: "After taking damage, the fighter's next attack deals 30% more damage.", mod: { payback: 0.3 } },          // Hades' Bad Blood, revenge boons
  pennyPinch: { tier: 1, name: 'Penny Pincher',   text: "Every 3rd skill that costs Focus refunds its cost.", mod: { thrifty: 3 } },          // Slay the Spire's Ink Bottle, a count
  phoenix:    { tier: 1, name: 'Phoenix Feather', text: "Once per fight, revive a fallen ally with 25% HP. Cannot revive this boon's holder.", mod: { phoenix: 0.25 } },          // FFX's Auto-Phoenix
  tightSpot:  { tier: 1, name: 'Tight Spot',      text: "Once per fight, dropping below half HP gives Protect and Shell for 2 turns.", mod: { tightSpot: 2 } },          // FFX's SOS Protect and SOS Shell
  jumpSpark:  { tier: 1, name: 'Jumping Spark',   text: "Every 4th hit sends a spark to another enemy for 50% damage. A lone enemy takes both hits.", mod: { jumpSpark: 4 } },          // Risk of Rain's Ukulele
  oilFlask:   { tier: 1, name: 'Oil Flask',       text: "Knocking out an enemy inflicts Burn on all remaining enemies.", mod: { oilKill: 1 } },          // Risk of Rain's Gasoline
  marbles:    { tier: 1, name: 'Bag of Marbles',  text: 'At the start of each fight, a random enemy is Vulnerable for 2 turns.', mod: { startVuln: 2 } },          // Slay the Spire's Bag of Marbles
  rustyNail:  { tier: 1, name: 'Rusty Nail',      text: "CLEAN hits apply Poison for 2 turns. Existing Poison keeps its duration.", mod: { poisonClean: 2 } },          // Slay the Spire's Snecko Skull, Risk of Rain's Tri-Tip Dagger
  wakeUp:     { tier: 1, name: 'Wake-Up Call',    text: "The first damage taken in each fight gives 2 Focus.", mod: { wakeFocus: 2 } },          // Slay the Spire's Centennial Puzzle
  slowFuse:   { tier: 1, name: 'Slow Fuse',       text: "Deal double damage on the fighter's 4th turn in each fight.", mod: { fuseTurn: 4 } },          // Slay the Spire's Stone Calendar
  mercyKnife: { tier: 1, name: 'Mercy Knife',     text: "Critical hits finish off non-boss enemies left below 20% HP.", mod: { mercyCrit: 0.2 } },          // Darkest Dungeon 2's Murder Weapon
  untouched:  { tier: 1, name: 'Untouched',       text: "Gain 6% damage per turn without taking damage, up to 24%. Taking damage resets the bonus.", mod: { calmMul: 0.06 } },          // Balatro's Ride the Bus
  copyStep:   { tier: 1, name: 'Copy Step',       text: "A CLEAN dodge leaves a copy to take the next hit. Limit 1 copy per enemy attack.", mod: { copyStep: 1 } },          // Hades' perfect-dash boons
  afterglow:  { tier: 1, name: 'Afterglow',       text: "Using an ultimate restores 20% of each ally's max HP.", mod: { ultHeal: 0.2 } },          // FF's limit breaks that heal
};
// (2026-12-15) the rest of the boon study's highlights (docs/reference/boon-study.md, part 3). The user: "yeah now go make the rest of
// them too". Some take a new name here: the study's were other games' names or ones Fallember already uses
Object.assign(ANY_BOONS, {
  grandFinish: { tier: 1, name: 'Grand Finish',    text: "Get every press CLEAN to land an extra hit for 30% of the attack's damage.", mod: { grandFinish: 0.3 } },          // Hi-Fi Rush
  oneMore:     { tier: 1, name: 'One More!',       text: "Break an enemy to act again immediately.", mod: { oneMore: 1 } },          // Persona
  tagOut:      { tier: 1, bench: true, name: 'Tag Out',         text: "Swapping out restores 15% of max HP.", mod: { tagHeal: 0.15 } },          // Pokemon's Regenerator
  glare:       { tier: 1, bench: true, name: 'Glare',           text: "Swapping in makes the nearest enemy Weakened for 2 turns, or 1 on a boss.", mod: { glare: 2 } },          // Pokemon's Intimidate
  finalAct:    { tier: 1, name: 'Final Act',       text: "When knocked out by an enemy, strike back once for the damage of a counter.", mod: { finalAct: 1 } },          // FF7's Final Attack
  copycat:     { tier: 1, name: 'Copycat Counter', text: 'After a counter, the fighter hits again for half the damage of their last attack.', mod: { copyCounter: 0.5 } },          // FF7's Counter + Mime
  stickyCharge:{ tier: 1, name: 'Sticky Charge',   text: 'A clean hit sticks a charge on the enemy. It goes off when the enemy\'s next turn starts, for 60% of that hit.', mod: { sticky: 0.6 } },          // Risk of Rain's Sticky Bomb
  longCurse:   { tier: 1, name: 'Long Curse',      text: 'Bad effects inflicted on enemies last 1 turn longer.', mod: { fxLonger: 1 } },          // Noita
  aftershock:  { tier: 1, name: 'Aftershock',      text: "A CLEAN hit starts an aftershock on the enemy. After 2 of the enemy's turns, the aftershock deals 50% of the damage dealt since that hit.", mod: { aftershock: 0.5 } },          // Hades' Doom
  spareChange: { tier: 1, name: 'Spare Change',    text: "Knocking out an enemy gives 1 gold per 25 damage beyond its remaining HP, up to 25 gold per fight.", mod: { overGold: 1 } },          // Balatro
  blueprint:   { tier: 1, name: 'Blueprint',       text: 'The chosen fighter gets a copy of a boon marked CHOOSE A FIGHTER that another fighter holds.' },          // Balatro's Blueprint
});
for (const id in ANY_BOONS) BOONS[id] = Object.assign({ any: true, set: true }, ANY_BOONS[id]);
// and four for the whole party: they change the run more than the fight. Three are run-changers (js/boons37.js),
// the party's card after an elite or a treasure
const ANY_PARTY = {
  openHand:    { party: true, tier: 3, change: true, set: true, name: 'Open Hand',    text: 'Every boon pick after a fight shows one more choice.' },          // Hades' Exclusive Access
  emptyBowl:   { party: true, tier: 1, set: true, name: 'Empty Bowl',   text: 'Skipping the boon after a fight heals everyone 10% of max HP.' },          // Slay the Spire's Singing Bowl
  twinBond:    { party: true, tier: 3, change: true, set: true, name: 'Twin Bond',    text: 'When two fighters hold the same boon, it gets stronger for both. Works on most boons marked CHOOSE A FIGHTER.' },          // Hades' Duo boons
  darkBargain: { party: true, tier: 3, change: true, set: true, name: 'Dark Bargain', text: 'For the next 2 fights, everyone takes 25% more damage. After that, everyone deals 20% more damage for the rest of the run.' },          // Hades' Chaos
};
for (const id in ANY_PARTY) BOONS[id] = ANY_PARTY[id];
// Twin Bond: what each general boon gains when two fighters hold it (mods add up: a count that goes down comes sooner)
const ANY_TWIN = {
  luckyCharm: { stat: { crit: 10 }, text: '+10% more.' }, headStart: { mod: { firstSoon: 0.25 }, text: 'three quarters of a turn sooner.' },
  payback: { mod: { payback: 0.15 }, text: '45% more.' }, pennyPinch: { mod: { thrifty: -1 }, text: 'every 2nd skill.' },
  phoenix: { mod: { phoenix: 0.15 }, text: 'revive with 40% HP.' }, tightSpot: { mod: { tightSpot: 1 }, text: 'for 3 turns.' },
  jumpSpark: { mod: { jumpSpark: -1 }, text: 'every 3rd hit.' }, oilFlask: { mod: { oilKill: 1 }, text: '2 Burn each.' },
  marbles: { mod: { startVuln: 1 }, text: 'for 3 turns.' }, rustyNail: { mod: { poisonClean: 1 }, text: 'for 3 turns.' },
  wakeUp: { mod: { wakeFocus: 1 }, text: '3 Focus.' }, slowFuse: { mod: { fuseTurn: -1 }, text: 'on the 3rd turn.' },
  mercyKnife: { mod: { mercyCrit: 0.05 }, text: 'below 25% HP.' }, untouched: { mod: { calmMul: 0.02 }, text: '8% a turn, up to 32%.' },
  afterglow: { mod: { ultHeal: 0.1 }, text: 'heals 30%.' }, grandFinish: { mod: { grandFinish: 0.15 }, text: '45% of its damage.' },
  tagOut: { mod: { tagHeal: 0.1 }, text: 'heals 25%.' }, glare: { mod: { glare: 1 }, text: 'for 3 turns.' },
  finalAct: { mod: { finalAct: 0.5 }, text: '50% harder.' }, copycat: { mod: { copyCounter: 0.25 }, text: '75% of the damage.' },
  stickyCharge: { mod: { sticky: 0.3 }, text: '90% of that hit.' }, aftershock: { mod: { aftershock: 0.25 }, text: '75% of the damage.' },
};
const anyTwinOn = (s, id) => !!s && s.boons.includes('twinBond') && anyWho(s).filter(k => s.boons.includes(id + '@' + k)).length >= 2;
// card texts that change with the run: Twin Bond's extra, Dark Bargain's fights left
for (const id in ANY_TWIN) { const base = BOONS[id].text; Object.defineProperty(BOONS[id], 'text', { get() { const s = typeof Run !== 'undefined' && Run.s; return base + (s && s.boons && s.boons.includes('twinBond') ? ' Held by two: ' + ANY_TWIN[id].text : ''); } }); }
{ const base = BOONS.darkBargain.text; Object.defineProperty(BOONS.darkBargain, 'text', { get() { const s = typeof Run !== 'undefined' && Run.s; if (!s || !s.boons || !s.boons.includes('darkBargain')) return base; const left = 2 - (s.fights - (s.bargainAt || 0)); return base + (left > 0 ? ` ${left} fight${left > 1 ? 's' : ''} left until the damage bonus.` : ' The damage bonus is active.'); } }); }

// ---------------------------------------------------------------- the run
// everyone who has joined (the field and the bench)
const anyWho = s => ['hero'].concat((s.party || []).map(p => p.kind));
// (2026-12-23: and not one whose own gear already does just this, which a second time does nothing: Dancer's Bells and Copy Step)
const anyWorn = (s, id, k) => { const m = (ANY_BOONS[id] || {}).mod || {}, x = m.copyStep ? 'copyStep' : m.oneMore ? 'oneMore' : null, L = k === 'hero' ? s.gear : ((s.party || []).find(p => p.kind === k) || {}).gear; return !!x && (L || []).some(p => GEAR[p.id] && GEAR[p.id].fx && GEAR[p.id].fx[x]); };
// General boons bypass Run.draw. Check both the offer and the recipient, including copies.
// Leave already owned cards alone, so an older run can still trade them in at the shop.
function anyBlocked(s, id, k) {
  if (ANY_BOONS[id].bench) {
    if (k === 'hero') return KITS.hero.name + ' cannot swap out';
    if ((s.party || []).length <= PARTY_MAX) return 'No one on the bench';
  }
  if (anyWorn(s, id, k)) return 'Equipped gear already does this';
  return s.boons.includes(id + '@' + k) ? 'Already has this boon' : '';
}
const anyFree = (s, id) => anyWho(s).filter(k => !anyBlocked(s, id, k));
{
  // the party's card after a fight: sometimes one of these (one that someone can still take). Not in an elite's or a
  // treasure's rare pick, and never in place of a pair move that is ready
  const pk = Run.pick;
  Run.pick = function (tier2) {
    const out = pk.apply(this, arguments), s = this.s;
    if (this.pactPick) return out;          // an act boss's three boss boons stay as they are
    // Open Hand: one more, for someone on the field (before the party's card)
    if (s.boons.includes('openHand')) { const W = this.field(), e = this.draw(W[Math.floor(s.r() * W.length)], tier2, out); if (e) { const j = out.findIndex(q => !boonWho(q)); if (j >= 0) out.splice(j, 0, e); else out.push(e); } }
    let i = out.findIndex(e => !boonWho(e));
    if (tier2 || (i >= 0 && boonOf(out[i]).pair) || s.r() >= ANY_CHANCE) return out;
    // Not Yet removed the party slot. A general card can still replace a
    // fighter's card within those two choices. Keep any Open Hand bonus.
    if (i < 0 && out.length >= 2 && this.runMod('fewer')) {
      i = boonOf(out[1]).follow ? 0 : 1;
      if (boonOf(out[i]).follow) return out;
    }
    const L = Object.keys(ANY_BOONS).filter(id => (id === 'blueprint' ? anyWho(s).some(k => bpCands(s, k).length) : anyFree(s, id).length));
    if (L.length) { const e = L[Math.floor(s.r() * L.length)] + '@any'; if (i >= 0) out[i] = e; else out.push(e); }
    return out;
  };
  // their stats: a stat boon counts only for whoever holds it (the hero's own sum took every boon's stat)
  Run.stats = function () {
    const st = heroWith(this.s.gear).st;
    for (const e of this.s.boons) { const w = boonWho(e); if (!w || w === 'hero') for (const k in boonOf(e).stat || {}) st[k] += boonOf(e).stat[k]; }
    for (const e of this.s.boons) for (const k in boonOf(e).all || {}) st[k] += boonOf(e).all[k];
    for (const id in ANY_TWIN) if (this.s.boons.includes(id + '@hero') && anyTwinOn(this.s, id)) for (const k in ANY_TWIN[id].stat || {}) st[k] += ANY_TWIN[id].stat[k];
    return st;
  };
  const so = Run.statsOf;
  Run.statsOf = function (kind) {
    const st = so.call(this, kind);
    for (const e of this.s.boons) if (boonWho(e) === kind && boonOf(e).any) for (const k in boonOf(e).stat || {}) st[k] = (st[k] || 0) + boonOf(e).stat[k];
    for (const id in ANY_TWIN) if (this.s.boons.includes(id + '@' + kind) && anyTwinOn(this.s, id)) for (const k in ANY_TWIN[id].stat || {}) st[k] = (st[k] || 0) + ANY_TWIN[id].stat[k];
    return st;
  };
  // Twin Bond: a general boon two fighters hold gets its twin's part, for each of them
  const mf = Run.modsFor;
  Run.modsFor = function (kind) {
    const m = mf.apply(this, arguments), s = this.s;
    if (s && s.boons.includes('twinBond')) for (const id in ANY_TWIN) if (s.boons.includes(id + '@' + kind) && anyTwinOn(s, id)) for (const k in ANY_TWIN[id].mod || {}) modAdd(m, k, ANY_TWIN[id].mod[k]);
    return m;
  };
  // Dark Bargain: two fights of more damage taken (counted from the fight it was taken after), then more damage dealt
  const md = Run.mods;
  Run.mods = function () {
    const m = md.apply(this, arguments), s = this.s;
    if (s && s.boons.includes('darkBargain')) { if (s.fights - (s.bargainAt || 0) < 2) modAdd(m, 'takeMul', 1.25); else modAdd(m, 'glassMul', 1.2); }
    return m;
  };
  const gn = Run.gain;
  Run.gain = function (e) { if (e === 'darkBargain' && this.s) this.s.bargainAt = this.s.fights; return gn.apply(this, arguments); };
  // Spare Change: the gold of a fight won, added with the rest of the spoils
  const af = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const r = af.apply(this, arguments), s = this.s, g = F && F.over === 'won' && F.overGold ? this.bonusGold(Math.min(25, Math.floor(F.overGold / 25))) : 0;
    if (g && s && !s.result) { s.gold += g; if (typeof RunUI !== 'undefined' && RunUI.mode === 'reward' && RunUI.reward) RunUI.reward.gold = (RunUI.reward.gold || 0) + g; }
    return r;
  };
  // Empty Bowl: "Take nothing" heals the party
  const rw = RunUI.rows;
  RunUI.rows = function () {
    const R = rw.apply(this, arguments), s = Run.s, R0 = this.reward;
    if (this.mode === 'reward' && s && s.boons.includes('emptyBowl') && !this.reward.whoFor && !this.reward.copyFor) {
      const i = R.findIndex(r => r.label === 'Take nothing');
      if (i >= 0) { const a0 = R[i].act; R[i] = Object.assign({}, R[i], { sub: 'Everyone heals 10% of max HP', heal: 0.1, act: () => { R0.sure = true; for (const p of runParty(s)) if (p.hp > 0) p.set(Math.min(p.hpMax, p.hp + Math.ceil(p.hpMax * 0.1))); Sfx.play('mend'); a0(); } }); }
    }
    return R;
  };
}
// Blueprint: what each fighter could copy (a general boon someone else holds that they don't)
const bpCands = (s, k) => Object.keys(ANY_BOONS).filter(id => id !== 'blueprint' && !anyBlocked(s, id, k) && anyWho(s).some(w => w !== k && s.boons.includes(id + '@' + w)));
// the reward screen's steps for a general boon: who gets it; for Blueprint, then which boon to copy
function anyRows(UI) {
  const R = UI.reward, s = Run.s, P = runParty(s);
  const back = leave => ({ label: 'Back', act: () => {
    const fighter = R.copyFor, boon = R.whoFor;
    leave();
    const index = UI.rows().findIndex(row => fighter ? row.face === fighter : row.boon && boonId(row.boon) === boon);
    UI.sel = Math.max(0, index);
    Sfx.play('uiBack');
  } });
  if (R.copyFor) { const k = R.copyFor; return bpCands(s, k).map(id => ({ boon: id + '@' + k, act: () => { R.copyFor = R.whoFor = null; R.taken(id + '@' + k); } })).concat([back(() => { R.copyFor = null; })]); }
  const id = R.whoFor, bp = id === 'blueprint';
  return anyWho(s).map((k, i) => {
    const nc = bp ? bpCands(s, k).length : 0, why = bp ? (nc ? '' : 'No boon to copy') : anyBlocked(s, id, k);
    const holds = s.boons.filter((e, j) => (boonWho(e) === k || BOONS[boonId(e)] && BOONS[boonId(e)].who === k) && s.boons.indexOf(e) === j);
    return { label: KITS[k].name, face: k, ok: !why, holds, sub: why || (bp ? `Can copy ${nc} boon${nc > 1 ? 's' : ''}` : [anySub(s, id, k, P[i]), typeof BoonFit !== 'undefined' ? BoonFit.sub(id, k, holds) : ''].filter(Boolean).join('   ')),
      act: () => { if (why) return UI.no(why); if (bp) { R.copyFor = k; UI.sel = 0; Sfx.play('ui'); return; } R.whoFor = null; R.taken(id + '@' + k); } };
  }).concat([back(() => { R.whoFor = null; })]);
}

// what taking it would change for this fighter, for the chooser: a stat from and to, or their HP
const ANY_STAT = { str: 'STR', mag: 'MAG', def: 'DEF', res: 'RES', spd: 'SPD', crit: 'CRIT' };
function anySub(s, id, k, P) {
  const B = ANY_BOONS[id], st = k === 'hero' ? Run.stats() : Run.statsOf(k), pc = x => (x === 'crit' ? '%' : '');
  if (!B) return '';
  if (B.stat) return Object.keys(B.stat).map(x => `${ANY_STAT[x]} ${st[x] || 0}${pc(x)} > ${(st[x] || 0) + B.stat[x]}${pc(x)}`).join('   ');
  return '';          // (2026-12-23: their HP stood here, and stands at the left already)
}

// ---------------------------------------------------------------- their pictures (js/boonicons.js: 15 x 15, a letter a material)
{
  const I = {
    // a four-leaf clover
    luckyCharm: ['....mmm.mmm....', '...mmmmmmmmm...', '...mmmmMmmmm...', '....mmmMmmm....', '..mm..mMm..mm..', '.mmmmmmymmmmmm.', '.mmmmMMyMMmmmm.', '..mm..mMm..mm..', '....mmmMmmm....', '...mmmmMmmmm...', '...mmmmmmmmm...', '....mmm.Mmm....', '.........MM....', '..........M....'],
    // an arrow off the mark, fire behind it
    headStart: ['.........y.....', '.........gy....', '.ff......ggy...', '.....ggggggggy.', '.ff..gggggggggy', '.....ggggggggG.', '.ff......ggG...', '.........gG....', '.........G.....'],
    // a boomerang: it comes back
    payback: ['......ccb......', '.....cbbbb.....', '....cbbbbbb....', '...cbbbBbbbb...', '..cbbbB.Bbbbb..', '.cbbbB...Bbbbb.', 'cbbbB.....BbbbB', 'bbbB.......BbbB', '.BB.........BB.'],
    // three coins in a stack
    pennyPinch: ['....yyyyyyy....', '...ygggggggG...', '...GGGGGGGGG...', '...yyyyyyyyy...', '..ygggggggggG..', '..GGGGGGGGGGG..', '...yyyyyyyyy...', '..ygggggggggG..', '..GgggggggggG..', '..GGGGGGGGGGG..'],
    // a feather of fire
    phoenix: ['..........yy...', '.........yfFy..', '........yfFFe..', '.......yfFFeE..', '......yfFFeE...', '.....yfFFeE....', '....yfFFeE.....', '...yfFFeE......', '...fFFeE.......', '..fFeE.........', '..FeE..........', '.c.............', 'c..............'],
    // a shield, half Protect blue and half Shell violet
    tightSpot: ['.sssssssssssss.', '.sIIIIIsvvvvvs.', '.sIiIIIsvVvvvs.', '.sIIIIIsvvvvvs.', '.sIIIIIsvvvvvs.', '.sIIIIIsvvvvvs.', '..sIIIIsvvvvs..', '..sIIIIsvvvvs..', '...sIIIsvvvs...', '....sIIsvvs....', '.....sssss.....', '.......s.......'],
    // a forked bolt
    jumpSpark: ['.......yyyyyy..', '......ygggggG..', '.....ygggggG...', '....ygggggG....', '...ygggggG.....', '..ygggggggggy..', '..GGGGGggggG...', '......ggggG....', '.....gggG......', '....ggG........', '...gG..........', '..G............'],
    // a flask of oil, alight
    oilFlask: ['......F.F......', '.....FfyfF.....', '......fyf......', '......ccc......', '......nnn......', '.....nNNNn.....', '....naaaaan....', '...naaaaaaAn...', '...naAaaaaAn...', '...naaaaaAAn...', '....nAAAAAn....', '.....nnnnn.....'],
    // a pouch spilling marbles
    marbles: ['.....bbbbb.....', '......cBc......', '....bbbbbbb....', '...bbcbbbbbb...', '..bbcbbbbbbbb..', '..bbbbbbbbbbB..', '..bbbbbbbbbBB..', '...bbbbbbbBB...', '....BBBBBBB....', '...........ii..', '.rr....mm..iI..', '.rR...mmM......'],
    // a bent, rusty nail with a green drip
    rustyNail: ['.sssss.........', '.sSSSS.........', '...sS..........', '...sS..........', '...bS..........', '...sB..........', '...bS..........', '...sBb.........', '....bBb........', '.....RbB.......', '......RB.......', '.......m.......', '.......m.......', '......mmm......'],
    // a hand bell
    wakeUp: ['.......c.......', '......cBc......', '.......y.......', '.....yyggg.....', '....yggggGG....', '....yggggGG....', '...ygggggggG...', '...ygggggggG...', '..yggggggggGG..', '..GGGGGGGGGGG..', '.......G.......', '......GGG......'],
    // a round bomb with a lit fuse
    slowFuse: ['...........y...', '..........yfy..', '.........b.y...', '........b......', '.....SSSb......', '...SSsssSS.....', '..SsswssssS....', '..SswssssSS....', '.SsssssssSSS...', '.SsssssssSSS...', '..SssssSSSS....', '..SSSSSSSS.....', '....SSSS.......'],
    // a small knife
    mercyKnife: ['...........www.', '..........wssS.', '.........wssS..', '........wssS...', '.......wssS....', '......wssS.....', '.....wssS......', '...GgssS.......', '....GgS........', '....cbG........', '...cbB.........', '..cbB..........', '.BBB...........'],
    // a white lily
    untouched: ['.......n.......', '......nNn......', '..n...nNn...n..', '..nn..nNn..nn..', '...nnnnynnnn...', '....nnyyynn....', '...nnnnynnnn...', '..nn...m...nn..', '.......m.......', '.......m.......', '.....mmm.......'],
    // two figures, one pale: the copy
    copyStep: ['....II.....ss..', '...IiiI...swws.', '...IiiI...swws.', '....II.....ss..', '...IIII...ssss.', '..IIiiII.sswwss', '..I.ii.I.s.ww.s', '....ii.....ww..', '...I..I...s..s.', '...I..I...s..s.', '..II..II.ss..ss'],
    // a sun going down
    afterglow: ['.......y.......', '..y....y....y..', '...y.......y...', '.....ggggg.....', '....gyyyygg....', '...gyyyyyygG...', '..gyyyyyyyygG..', 'aaaaaaaaaaaaaaa', '..AAAAAAAAAAA..', '....AAAAAAA....', '......AAA......'],
    // two gold cuts crossed, a spark where they meet
    grandFinish: ['y.............y', 'gy...........yg', '.gy.........yg.', '..gy.......yg..', '...gy.....yg...', '....gy...yg....', '.....gywyg.....', '......www......', '.....gywyg.....', '....gG...Gg....', '...gG.....Gg...', '..gG.......Gg..', '.gG.........Gg.', 'GG...........GG'],
    // a big exclamation mark
    oneMore: ['....RRRRRR.....', '...RrpppprR....', '...RrppprrR....', '...RrpprrrR....', '....RrprrR.....', '....RrprrR.....', '....RrprrR.....', '.....RrrR......', '.....RrrR......', '...............', '.....RrrR......', '....RrpprR.....', '.....RRRR......'],
    // two arrows passing, one each way
    tagOut: ['..........m....', '..........mm...', '.mmmmmmmmmmMm..', '.mmmmmmmmmmMMm.', '..........MM...', '..........M....', '....a..........', '...aa..........', '..aAaaaaaaaaaa.', '.aAAaaaaaaaaaa.', '..AA...........', '...A...........'],
    // a glaring red eye
    glare: ['...............', '....RRRRRRR....', '..RRrrrrrrrRR..', '.RrrpprrrrrrrR.', 'RrrrppkkkrrrrrR', 'RrrrrkkkkkrrrrR', 'RrrrrkkkkkrrrrR', '.RrrrrkkkrrrrR.', '..RRrrrrrrrRR..', '....RRRRRRR....'],
    // a broken sword, a last spark off it
    finalAct: ['..........y....', '.........yfy...', '..........y....', '.......ws......', '......wsS......', '.....wsS.......', '....wsS........', '...............', '..GgG..........', '...cb..........', '..cbB..........', '.cbB...........', 'BBB............'],
    // two blades, one a violet copy of the other
    copycat: ['.w.........v...', '.sw.......vV...', '..sw.....vV....', '...sw...vV.....', '....sw.vV......', '.....swV.......', '....vVsw.......', '...vV..sw......', '..gg....vv.....', '.cg......Vv....', 'cb........XX...'],
    // a round charge with a red light
    stickyCharge: ['.......r.......', '......rpr......', '.......R.......', '.....OOOOO.....', '...OOoooooOO...', '..OooowooooOO..', '..OoowoooooOO..', '.OoooooooooOOO.', '.OoooooooooOOO.', '..OoooooooOOO..', '..OOooooOOOOO..', '...OOOOOOOOO...', '.....OOOOO.....'],
    // an hourglass with violet sand
    longCurse: ['.bbbbbbbbbbbbb.', '..bbbbbbbbbbb..', '...nvvvvvvvn...', '....nvvvvvn....', '.....nvvvn.....', '......nvn......', '......nvn......', '.....n.v.n.....', '....n..v..n....', '...n..vVv..n...', '...nvvvVVVvn...', '..bbbbbbbbbbb..', '.bbbbbbbbbbbbb.'],
    // cracked ground with rings rising from it
    aftershock: ['...............', '....aaaaaaa....', '..aa.......aa..', '.a...aaaaa...a.', '....a.....a....', '......aaa......', '...............', 'ooooooo.ooooooo', 'oOooooo.oooOooo', 'ooooo.....ooooo', 'oooo.oo.oo.oooo', 'OOOOOOO.OOOOOOO'],
    // a coin flipping, sparks round it
    spareChange: ['.y..........y..', 'yfy...gggg.yfy.', '.y..gyyyyyG.y..', '...gyyggggyG...', '...gyggyygyG...', '...gyggyygyG...', '...gyggggggG...', '...gyyggggyG...', '....gGyyyGG....', '.....GGGGG.....', '............y..', '...........yfy.', '............y..'],
    // a sheet of plans, white lines on blue
    blueprint: ['IIIIIIIIIIIIIII', 'IiiiiiiiiiiiiiJ', 'IiJJJJJJJiiiiiJ', 'IiJiiiiiJiiiiiJ', 'IiJiiiiiJJJJJiJ', 'IiJiiiiiiiiiJiJ', 'IiJiiiiiiiiiJiJ', 'IiJJJJJJJJJJJiJ', 'IiiiiiiiiiiiiiJ', 'IiJJJiiJJJJJiiJ', 'IiiiiiiiiiiiiiJ', 'JJJJJJJJJJJJJJJ'],
    // three cards fanned out, and a fourth
    openHand: ['.......nnnnn...', '...nnnnwnnnnN..', '..nwnnnnnnnnN..', '..nnnnnnrnnnN..', '..nnnnnrrrnnN..', '..nnnnnnrnnnN..', '..nnnnnnnnnnN..', '..nnnynnnnnnN..', '..nnyyynnnnnN..', '..nnnynnnnnNN..', '..nnnnnnnnnN...', '..NNNNNNNNNN...'],
    // an empty bowl, a wisp of steam
    emptyBowl: ['.....n...n.....', '......n...n....', '.....n...n.....', '...............', 'bbbbbbbbbbbbbbb', 'BccccccccccccbB', '.bbbbbbbbbbbbB.', '..bbbbbbbbbbB..', '...BbbbbbbbB...', '.....BBBBB.....', '....BBBBBBB....'],
    // two gold rings, linked
    twinBond: ['...............', '..gggg...gggg..', '.gy..gg.gy..gg.', 'gy....ygy....gG', 'g.....gyg.....G', 'g.....gyg.....G', 'gg....ygy....GG', '.gg..gg.gg..GG.', '..gggg...GGGG..'],
    // a cracked violet heart
    darkBargain: ['..vvv.....vvv..', '.vVVvv...vvvvv.', 'vvVvvvvXvvvvvvv', 'vvvvvvXvvvvvvvv', 'vvvvvvvXvvvvvvX', '.vvvvvvvXvvvvX.', '..vvvvvXvvvvX..', '...vvvvvXvvX...', '....vvvXvvX....', '.....vvvvX.....', '......vvX......', '.......X.......'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- the second batch in a fight (called from js/engine.js)
// After a blow of theirs on an enemy: Grand Finish, Sticky Charge, Aftershock, One More!, and the last attack's damage (Copycat Counter)
function anyAfterHit(F, a, b, c, M, send, last, allClean, hit) {
  const u = a.actor, t = a.target, m = a.move;
  if (m.ally) return;
  if (last && !c.beat) u.lastTot = a.blows.reduce((n, q) => n + (q.dmg || 0), 0);
  if (M.grandFinish && last && allClean && !c.beat && !a.finished) {
    const tot = a.blows.reduce((n, q) => n + (q.dmg || 0), 0), o = !t.down ? t : sigOther(F, t);
    if (o && tot > 0) { a.finished = true; send(Object.assign({ id: 'anyFinish', unit: o, from: u }, sigHit(F, o, tot * M.grandFinish))); fightBoon(F, u, 'grandFinish'); }
  }
  if (M.sticky && c.g === 'clean' && hit && c.dmg > 0 && !t.down && !t.sticky && !a.stuck) { a.stuck = true; t.sticky = { dmg: Math.round(c.dmg * M.sticky), by: u.id }; send({ id: 'anySticky', unit: t, from: u }); fightBoon(F, u, 'sticky'); }
  if (M.aftershock && c.g === 'clean' && hit && !t.down && !t.shock) { t.shock = { n: 2, sum: 0, k: M.aftershock, by: u.id }; send({ id: 'anyShock', unit: t, from: u }); fightBoon(F, u, 'aftershock'); }
  if (M.oneMore && c.broke && c.broke.side === 'enemy' && !a.hourglass && !u.down) { a.hourglass = true; send({ id: 'anyMore', unit: u, from: u }); fightBoon(F, u, 'oneMore'); }
}
// An enemy is hurt: what Aftershock counts, and Spare Change's overkill
function anyEnemyHurt(F, u, dmg) {
  if (dmg <= 0) return;
  if (u.shock) u.shock.sum += Math.min(dmg, Math.max(0, u.hp));
  // who knocked it out: the one acting, or the hero it attacked (a counter)
  const X = F.act && F.act.actor, A = X && (X.side === 'hero' ? X : X === u && F.act.target && F.act.target.side === 'hero' ? F.act.target : null);
  if (u.hp > 0 && dmg > u.hp && !u.minHp && A && modsOf(F, A).overGold) {
    const g0 = Math.min(25, Math.floor((F.overGold || 0) / 25)); F.overGold = (F.overGold || 0) + dmg - u.hp;
    const n = Math.min(25, Math.floor(F.overGold / 25)) - g0;          // what this one adds to the fight's gold (it never passes 25)
    (F.sigQ = F.sigQ || []).push({ id: 'anyGold', unit: u, from: A, n }); fightBoon(F, A, 'overGold');
  }
}
// A fighter of theirs is knocked out: Final Act
function anyHeroFell(F, u) {
  const M = modsOf(F, u), A = F.act && F.act.actor;
  if (!M.finalAct || !A || A.side !== 'enemy' || A.down) return;
  const K = KITS[u.kind], n = fightDamage(u, A, K.counterMag ? { mag: K.counterMag } : { str: K.counter || 1 }, null, M.finalAct * critMul(u) * fightSpread(F), F.K);
  (F.sigQ = F.sigQ || []).push(Object.assign({ id: 'anyFinal', unit: A, from: u }, sigHit(F, A, n)));
  fightBoon(F, u, 'finalAct');
}
// An enemy countered by one of theirs: Copycat Counter
function anyCountered(F, a, b, c, send) {
  const h = a.target, foe = a.actor, M = modsOf(F, h);
  if (!M.copyCounter || !h.lastTot || foe.down || h.down || a.mimed) return;
  a.mimed = true;
  send(Object.assign({ id: 'anyMime', unit: foe, from: h }, sigHit(F, foe, h.lastTot * M.copyCounter)));
  fightBoon(F, h, 'copyCounter');
}
// An enemy's turn starts: a Sticky Charge goes off, an Aftershock counts down. True when that ended its turn (it fell)
function anyFoeTurn(F, u) {
  if (u.sticky) { const S = u.sticky; u.sticky = null; const r = sigHit(F, u, S.dmg); fightEmit(F, 'sig', Object.assign({ id: 'anyBoom', unit: u, from: F.units[S.by] }, r)); }
  if (!u.down && u.shock && --u.shock.n <= 0) { const S = u.shock; u.shock = null; const r = sigHit(F, u, S.sum * S.k); if (r.dmg) fightEmit(F, 'sig', Object.assign({ id: 'anyShockBoom', unit: u, from: F.units[S.by] }, r)); }
  if (!u.down) return false;
  if (!F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return true; }
  F.phase = 'gap'; F.gapT = F.t + TURN_GAP + 0.3; return true;
}
// A swap: Tag Out heals the one who leaves, Glare weakens the enemy nearest the one who comes in
{
  const fs0 = fightSwap;
  fightSwap = function (F, out, inn) {
    const ok = fs0.apply(this, arguments); if (!ok) return ok;
    const Mo = modsOf(F, out), Mi = modsOf(F, inn);
    if (Mo.tagHeal && !out.down) { const n = Math.min(out.hpMax - out.hp, Math.ceil(out.hpMax * Mo.tagHeal)); out.hp += n; fightEmit(F, 'sig', { id: 'anyTag', unit: inn, from: out, heal: n }); fightBoon(F, null, 'tagHeal'); }
    if (Mi.glare) {
      const L = F.living('enemy').filter(q => !q.off), o = L.length ? L.reduce((p, q) => (Math.abs(q.x - inn.x) < Math.abs(p.x - inn.x) ? q : p)) : null;
      if (o && fightAfflict(F, o, 'weak', { n: Mi.glare, by: inn })) { fightEmit(F, 'sig', { id: 'anyGlare', unit: o, from: inn }); fightBoon(F, inn, 'glare'); }
    }
    return ok;
  };
}

// ---------------------------------------------------------------- what they look like when they go off (js/sigfx.js's way)
{
  const sig0 = SigFx.on;
  const SG_TOXIC = ['#0e1a08', '#2e5a14', '#6ec832', '#c8f88a', '#ffffff'];
  SigFx.on = function (V, e) {
    const u = e.unit, from = e.from, t = e.t, d = q => Math.max(0, t + q - V.F.t), sd = Math.round(t * 97) & 1023;
    switch (e.id) {
      case 'anySpark': {          // Jumping Spark: a bolt arcs from the one hit to the next
        const a = this.body(V, e.at0), b = this.body(V, u), T = t + 0.16;
        Fx.kind('sgBloom', { x: a.x, y: a.y, r: 9, n: 6, core: 2, tones: SG_GOLD, life: 0.16, t0: t + 0.02, seed: sd });
        Fx.kind('sgBolt', { x0: a.x, y0: a.y - 4, x1: b.x, y1: b.y, tones: SG_GOLD, life: 0.24, t0: t + 0.06, seed: sd + 1 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 14, n: 10, core: 3, tones: SG_GOLD, life: 0.24, t0: T, seed: sd + 2 });
        this.light(V, b.x, b.y, 46, [255, 220, 120], 0.4, T, 0.22);
        Sfx.play('zap', d(0.06)); V.num(u, null, 0, 'SPARK', 'word', T + 0.04);
        this.struck(V, e, T, from, 'good', 1);
        return;
      }
      case 'anyNail': {          // Rusty Nail: green seeps out of the cut
        const b = this.body(V, u);
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 12, n: 10, core: 2, tones: SG_TOXIC, life: 0.4, t0: t + 0.08, seed: sd });
        Fx.kind('motes', { x: b.x, y: b.y + 6, w: 12, n: 8, tones: SG_TOXIC, t0: t + 0.12, life: 0.7 });
        Sfx.play('splash', d(0.08)); V.num(u, null, 0, 'POISON', 'word', t + 0.2);
        return;
      }
      case 'anyOil': {          // Oil Flask: fire runs from the one that fell to every other enemy
        const a = this.feet(V, u);
        Fx.kind('sgBloom', { x: a.x, y: a.y, r: 22, ry: 0.3, n: 14, core: 0, tones: SG_FIRE, life: 0.35, t0: t + 0.1, seed: sd, floor: true });
        e.hits.forEach((o, i) => {
          const p = this.feet(V, o), T = t + 0.22 + i * 0.08;
          Fx.kind('sgComet', { x0: a.x, y0: a.y - 4, x1: p.x, y1: p.y - 10, h: 16 + 6 * i, tones: SG_FIRE.slice(1), size: 2.4, fly: 1, life: 0.26, t0: t + 0.1 + i * 0.08, seed: sd + 2 + i, trail: 0.8 });
          Fx.kind('sgPlume', { x: p.x, y: p.y, w: 30, h: 34, r: 10, heat: 1, len: 18, life: 0.5, t0: T, seed: sd + 9 + i });
          this.light(V, p.x, p.y - 10, 44, [255, 140, 70], 0.35, T, 0.35);
          Sfx.play('ignite', d(T - t));
        });
        V.num(u, null, 0, 'OIL', 'word', t + 0.15);
        return;
      }
      case 'anyCopy': {          // Copy Step: a pale copy is left where they stood
        const p = this.feet(V, u), x = p.x - ANY_COPY_DX;
        Fx.ring({ x, y: p.y - 22, t0: t + 0.05, r0: 18, r1: 4, life: 0.25, tones: ANY_COPY_T.slice(2) });
        Fx.kind('motes', { x, y: p.y - 4, w: 12, n: 8, tones: ANY_COPY_T, t0: t + 0.05, life: 0.5 });
        Sfx.play('whoosh', d(0.04)); V.num(u, null, 0, 'COPY', 'word', t + 0.15);
        return;
      }
      case 'anyCopyTake': {          // the copy takes the blow and breaks apart
        const p = this.feet(V, u), x = p.x - ANY_COPY_DX;
        Fx.kind('sgShards', { x, y: p.y - 22, floorY: p.y + 2, n: 14, speed: 90, tones: ANY_COPY_T, life: 0.7, t0: t, seed: sd });
        Fx.ring({ x, y: p.y - 22, t0: t, r0: 4, r1: 24, life: 0.3, tones: ANY_COPY_T.slice(2) });
        this.light(V, x, p.y - 22, 44, [170, 210, 255], 0.4, t, 0.25);
        Sfx.play('frost', d(0)); V.num(u, null, 0, 'COPY TOOK THE HIT', 'word', t + 0.08);
        return;
      }
      case 'anyFinish': {          // Grand Finish: a gold cross cut, the free hit
        const b = this.body(V, u), T = t + 0.12, G = SG_GOLD;
        Fx.kind('sgBolt', { x0: b.x - 20, y0: b.y - 18, x1: b.x + 20, y1: b.y + 14, tones: G, life: 0.2, t0: t + 0.02, seed: sd });
        Fx.kind('sgBolt', { x0: b.x + 20, y0: b.y - 18, x1: b.x - 20, y1: b.y + 14, tones: G, life: 0.2, t0: t + 0.1, seed: sd + 1 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 20, n: 14, core: 4, tones: G, life: 0.3, t0: T, seed: sd + 2 });
        this.light(V, b.x, b.y, 56, [255, 210, 120], 0.45, T, 0.25);
        Sfx.play('crit', d(0.02)); Sfx.play('hitClean', d(0.12)); V.num(u, null, 0, 'GRAND FINISH', 'word', T + 0.05);
        this.struck(V, e, T, from, 'clean', 1);
        return;
      }
      case 'anyMore': {          // One More!: a burst of light round them, their turn comes again
        const p = this.feet(V, u);
        Fx.ring({ x: p.x, y: p.y - 20, t0: t + 0.05, r0: 6, r1: 34, life: 0.35, tones: ['#ffffff', SG_RED[3], SG_RED[2]] });
        Fx.kind('motes', { x: p.x, y: p.y - 4, w: 16, n: 12, tones: SG_RED, t0: t + 0.05, life: 0.6 });
        Sfx.play('flare', d(0.05)); V.num(u, null, 0, 'ONE MORE!', 'word', t + 0.1);
        return;
      }
      case 'anyTag': {          // Tag Out: the one leaving heals (they are on the bench: their number shows where they stood)
        const p = this.feet(V, u);
        Fx.kind('motes', { x: p.x, y: p.y - 4, w: 14, n: 10, tones: SG_GREEN, t0: t, life: 0.6 });
        if (e.heal) V.num(u, null, 0, KITS[from.kind].name.toUpperCase() + ' +' + e.heal, 'word', t + 0.2);
        Sfx.play('mend', d(0.05));
        return;
      }
      case 'anyGlare': {          // Glare: a red flash at the enemy as they come in
        const b = this.body(V, u);
        Fx.ring({ x: b.x, y: b.y, t0: t + 0.15, r0: 30, r1: 6, life: 0.3, tones: SG_RED.slice(2) });
        this.light(V, b.x, b.y, 40, [255, 90, 90], 0.35, t + 0.15, 0.3);
        Sfx.play('zap', d(0.15)); V.num(u, null, 0, 'GLARE', 'word', t + 0.2);
        return;
      }
      case 'anyFinal': {          // Final Act: as they fall, one last strike flies at the attacker
        const a = this.body(V, from), b = this.body(V, u), T = t + 0.3;
        Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: b.x, y1: b.y, h: 26, tones: SG_GOLD, size: 3, fly: 1, life: 0.28, t0: t + 0.04, seed: sd, trail: 0.85 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 22, n: 14, core: 5, tones: SG_GOLD, life: 0.32, t0: T, seed: sd + 1 });
        this.light(V, b.x, b.y, 56, [255, 210, 120], 0.45, T, 0.3);
        Sfx.play('whoosh', d(0.04)); Sfx.play('hitClean', d(0.3)); V.num(u, null, 0, 'FINAL ACT', 'word', T + 0.04);
        this.struck(V, e, T, from, 'clean', 1);
        return;
      }
      case 'anyMime': {          // Copycat Counter: a violet copy of the hit lands again
        const b = this.body(V, u), T = t + SLOW.hit + 0.17;          // (2026-12-24: just after the counter's own hit. It was before it)
        Fx.ring({ x: b.x, y: b.y, t0: T - 0.17, r0: 26, r1: 4, life: 0.2, tones: SG_VIOLET.slice(2) });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 18, n: 12, core: 4, tones: SG_VIOLET, life: 0.3, t0: T, seed: sd });
        Sfx.play('hitGood', d(SLOW.hit + 0.17)); V.num(u, null, 0, 'COPYCAT', 'word', T + 0.04);
        this.struck(V, e, T, from, 'good', 1);
        return;
      }
      case 'anySticky': {          // Sticky Charge: a small charge sticks on (it blinks while it waits: drawn below)
        const b = this.body(V, u);
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 8, n: 6, core: 2, tones: SG_FIRE, life: 0.2, t0: t + 0.05, seed: sd });
        Sfx.play('hitGood', d(0.05)); V.num(u, null, 0, 'STUCK', 'word', t + 0.1);
        return;
      }
      case 'anyBoom': {          // it goes off
        const b = this.body(V, u), T = t + 0.05;
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 30, n: 18, core: 6, tones: SG_FIRE, life: 0.4, t0: T, seed: sd });
        Fx.kind('sgShards', { x: b.x, y: b.y, floorY: u.y + 2, n: 12, speed: 110, tones: SG_FIRE, life: 0.6, t0: T, seed: sd + 1 });
        this.light(V, b.x, b.y, 64, [255, 150, 70], 0.5, T, 0.3); V.shake = { t0: T, amp: 3, dir: 1, len: 0.2 };
        Sfx.play('ignite', d(0.05)); V.num(u, null, 0, 'BOOM', 'word', T + 0.04);
        this.struck(V, e, T, from, 'good', 1);
        return;
      }
      case 'anyShock': {          // Aftershock set: a dull ring sinks into it
        const p = this.feet(V, u);
        Fx.kind('sgBloom', { x: p.x, y: p.y, r: 20, ry: 0.3, n: 10, core: 0, tones: SG_STEAM, life: 0.35, t0: t + 0.05, seed: sd, floor: true });
        V.num(u, null, 0, 'AFTERSHOCK', 'word', t + 0.1);
        return;
      }
      case 'anyShockBoom': {          // it comes back up through the ground
        const p = this.feet(V, u), T = t + 0.05;
        Fx.kind('sgShards', { x: p.x, y: p.y - 6, floorY: p.y + 2, n: 16, speed: 120, tones: SG_STEAM, life: 0.6, t0: T, seed: sd });
        Fx.ring({ x: p.x, y: p.y - 4, t0: T, r0: 6, r1: 36, life: 0.35, tones: SG_STEAM.slice(1) });
        V.shake = { t0: T, amp: 4, dir: 1, len: 0.25 };
        Sfx.play('hitClean', d(0.05)); V.num(u, null, 0, 'AFTERSHOCK', 'word', T + 0.04);
        this.struck(V, e, T, from, 'good', 1);
        return;
      }
      case 'anyGold': {          // Spare Change: coins jump off the one who fell
        const b = this.body(V, u);
        Fx.kind('sgShards', { x: b.x, y: b.y, floorY: u.y + 2, n: 8, speed: 80, tones: SG_GOLD, life: 0.7, t0: t + 0.1, seed: sd });
        Sfx.play('coin', d(0.15)); if (e.n) V.num(u, null, 0, '+' + e.n + ' GOLD', 'word', t + 0.25);
        return;
      }
      case 'anyMercy': {          // Mercy Knife: one quick white cut across it, and it drops
        const b = this.body(V, u), T = t + 0.12;
        Fx.kind('sgBolt', { x0: b.x - 22, y0: b.y - 16, x1: b.x + 22, y1: b.y + 12, tones: ['#2a2a34', '#8a8a9a', '#e8e8f0', '#ffffff', '#ffffff'], life: 0.18, t0: t + 0.04, seed: sd });
        Fx.ring({ x: b.x, y: b.y, t0: T, r0: 4, r1: 22, life: 0.25, tones: ['#ffffff', '#e8e8f0', '#8a8a9a'] });
        this.light(V, b.x, b.y, 50, [240, 240, 255], 0.45, T, 0.2);
        Sfx.play('crit', d(0.04)); Sfx.play('hitClean', d(0.12)); V.num(u, null, 0, 'FINISHED', 'word', T + 0.05);
        this.struck(V, e, T, from, 'clean', 1);
        return;
      }
    }
    return sig0.call(this, V, e);
  };
}

// a Sticky Charge waiting on an enemy: a round dark charge, a pale rim so it reads on dark bodies, a red light that blinks
const ANY_STICKY = ['..ooo..', '.okkko.', 'okkkkko', 'okkRkko', 'okkkkko', '.okkko.', '..ooo..'];
function anyStickyDraw(g, x, y, on) {
  const C = { o: '#e8d2a8', k: '#2c1c1c', R: on ? '#ff5a40' : '#6a1810' };
  ANY_STICKY.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] !== '.') { g.fillStyle = C[r[i]]; g.fillRect(x - 3 + i, y - 3 + j, 1, 1); } });
  if (on) { g.fillStyle = 'rgba(255,90,64,0.35)'; g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillStyle = '#ffd0b0'; g.fillRect(x, y, 1, 1); }
}
{
  const de = SigFx.drawEchoes;
  SigFx.drawEchoes = function (V, g, t) {
    const r = de.apply(this, arguments);
    for (const u of V.F ? V.F.units : []) if (u.sticky && !u.down) { const b = this.body(V, u), on = Math.floor(t * 4) % 2; anyStickyDraw(g, Math.round(b.x) + 6, Math.round(b.y) + 4, on); }
    return r;
  };
}
// Copy Step's copy, drawn while it stands: a pale-blue copy of them in their ready pose, a step behind them, among the afterimages
// (View.ghostsOf), so it is drawn behind every fighter and never over the one it belongs to
const ANY_COPY_DX = 24, ANY_COPY_K = 9, ANY_COPY_T = ['#1a2a4a', '#4a6aa8', '#8ab4ec', '#d8ecff', '#ffffff'];
GHOST_ALPHA[ANY_COPY_K] = 0.5;
{
  const go = View.ghostsOf;
  View.ghostsOf = function (v, t) {
    const out = go.call(this, v, t), u = v.u;
    if (!u || !u.copy || u.down || u.side !== 'hero') return out;
    const P = v.art.poses, p = Object.assign({}, P[v.art.rest] || P.ready || P.idle || v.p), gk = Object.values(p).map(n => Math.round(n * 4)).join();
    v.gst = v.gst || []; const s = v.gst[ANY_COPY_K] = v.gst[ANY_COPY_K] || {};
    if (s.key !== gk) { s.key = gk; v.art.draw(p, s, { tint: { color: '#9cc8ff', a: 0.65 } }); }
    out.push({ k: ANY_COPY_K, p, x: Math.round(u.x - ANY_COPY_DX + Math.sin(t * 3) * 1), y: u.y });
    return out;
  };
}
