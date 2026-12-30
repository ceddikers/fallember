'use strict';
// Follow-up boons (plan 73, 2026-12-23). The user: "can we create a plan to add followup attacks? think like star rail etc. ...
// could give boons an entirely new sub section", "id love if her followup damage worked even when shes not on the field ... so
// people could realistically build her into a crit machine from the back", then "Yes to all please".
// A follow-up: after someone's attack, another fighter steps in by themselves and hits too. Free, no keys, no turn used. It
// can't miss, it can crit, it never fills the stagger bar, and it never starts another one. One a move, and they take turns. The rules are in js/engine.js
// (FOLLOW, fuJobs), how each looks is in js/followfx.js. Here: the boons, their icons, and when they are offered.
// Five give one fighter their follow-up. Ten make every follow-up better, and only come up once someone in the party has one.
const FU_COL = '#7fd8ff', FU_CHANCE = 0.3;          // (their own colour in the menus; how often the party's card after a fight is one of these)
const FU_BOONS = {
  fanFlames:   { for: 'hero',     tier: 2, name: 'Fan the Flames',  text: 'After an ally attacks an enemy that has Burn, {hero} follows up with a fire slash. That Burn lasts 1 turn longer.', mod: { fuFan: 1.5 } },
  secondBlade: { for: 'duelist',  tier: 2, name: 'Second Blade',    text: 'After an ally attacks an enemy with 3 or more Marks, Simon follows up with a slash. The Marks stay.', mod: { fuBlade: 2 } },
  openShot:    { for: 'archer',   tier: 2, name: 'Open Shot',       text: "After an ally's critical hit, Tess follows up with an arrow. After other ally attacks, the chance is the same as her CRIT. She can follow up from the bench.", mod: { fuOpen: 1, fuEye: 1 } },
  looseMagic:  { for: 'mage',     tier: 2, name: 'Loose Magic',     text: "After an ally hits with a skill, one of Sophie's Echoes follows up on the same enemy. She keeps the Echo.", mod: { fuEcho: 1.4 } },
  answerLight: { for: 'healer',   tier: 2, name: 'Answering Light', text: "After Celestia sings to an ally, she can follow up on one of their attacks with a beam of light.", mod: { fuLight: 1.8 } },
  teamSpirit:  { party: true, boost: true, tier: 1, name: 'Team Spirit',   text: 'Follow-ups deal 30% more damage.', mod: { fuMore: 0.3 } },
  safeTogether:{ party: true, boost: true, tier: 1, name: 'Safe Together', text: 'Each follow-up gives the ally with the lowest HP a ward worth 5% of their max HP. It can build up to 15%.', mod: { fuWard: 0.05 } },
  standingBy:  { party: true, boost: true, tier: 1, name: 'Standing By',   text: 'Every 3rd follow-up gives 1 Focus to the fighter whose attack started it.', mod: { fuFocus: 3 } },
  chargeUp:    { party: true, boost: true, tier: 1, name: 'Charge Up',     text: "A fighter who follows up fills 5% of their ultimate ring.", mod: { fuRing: 0.05 } },
  cheapShot:   { party: true, boost: true, tier: 2, name: 'Cheap Shot',    text: 'When a follow-up is a critical hit, the enemy is Weakened for 1 turn.', mod: { fuWeak: 1 } },
  easyTarget:  { party: true, boost: true, tier: 2, name: 'Easy Target',   text: 'Follow-ups on broken enemies are always critical hits.', mod: { fuSure: 1 } },
  pileOn:      { party: true, boost: true, tier: 2, name: 'Pile On',       text: 'Two fighters can follow up on the same attack.', mod: { fuPile: 2 } },
  doubleUp:    { party: true, boost: true, tier: 2, name: 'Double Up',     text: "After each enemy's turn, the next follow-up happens twice.", mod: { fuTwice: 1 } },
  betterTogether:{ party: true, boost: true, tier: 2, name: 'Better Together', text: 'Risky: follow-ups deal double damage, but all other attacks deal 15% less.', mod: { fuMul: 2, glassMul: 0.85 } },
  everyoneIn:  { party: true, change: true, tier: 3, name: 'Everyone In',  text: 'When an enemy breaks, everyone else on the field follows up on it.', mod: { fuAll: 1 } },
};
for (const id in FU_BOONS) BOONS[id] = Object.assign({ set: true, follow: true }, FU_BOONS[id]);
Object.assign(MOD_KIND, { fuMul: 'mul', fuPile: 'max' });

// ---------------------------------------------------------------- the run
const fuSource = e => { const B = BOONS[boonId(e)]; return B && B.follow && !B.boost; };
// has anyone in the party (the bench too) got a follow-up: a boon, or the level upgrades Cut In and Cover Fire
function fuOpenIn(s) {
  if (!s || !s.boons) return false;
  if (s.boons.some(fuSource)) return true;
  return typeof Ups !== 'undefined' && ['hero'].concat((s.party || []).map(p => p.kind)).some(k => { const m = Ups.mods(k); return FU_KEYS.some(q => m[q]); });
}
// The first time Simon joins, let the usual roll happen first. On the warning route
// the duel may be the next reward. Losing it leaves this for the next party victory.
function fuSimonOffer(s, reward) {
  if (!Bank.story.simonOfferPending || s.act !== 2 || !Run.field().includes('duelist')) return;
  const cards = reward.boons;
  if (!cards.length || cards.some(e => boonOf(e).pact)) return;
  if (!fuOpenIn(s) && !cards.some(fuSource)) {
    // Prefer Simon's slot, then another fighter's. Under Not Yet the only
    // replaceable card can be a general one. Leave special rewards intact.
    let slot = -1;
    for (let i = 0; i < cards.length; i++) {
      const who = boonWho(cards[i]), B = boonOf(cards[i]);
      if (B.pair || B.change || B.keep || B.own || B.sable) continue;
      if (!who || who === 'any') { if (slot < 0) slot = i; continue; }
      slot = i;
      if (who === 'duelist') break;
    }
    if (slot < 0) return;
    cards[slot] = 'secondBlade@duelist';
  }
  delete Bank.story.simonOfferPending;
  Bank.save();
}
// every follow-up card they could take now: their own for whoever is on the field (Tess from the bench too), and the boosts
function fuCards(s, tier2) {
  if (!s.party?.length) return [];          // no ally to start a follow-up yet
  const F = Run.field(), all = ['hero'].concat((s.party || []).map(p => p.kind)), open = fuOpenIn(s), out = [];
  for (const id in FU_BOONS) {
    const B = BOONS[id]; if (B.gone || B.change) continue;
    if (B.boost) { if (open && !Run.owns(id) && (tier2 || B.tier === 1 || s.r() < 0.5)) out.push(id); }
    else if (!Run.owns(id + '@' + B.for) && (B.for === 'archer' ? all : F).includes(B.for)) out.push(id + '@' + B.for);
  }
  return out;
}
{
  // the boosts stay out of every draw until there is a follow-up to boost
  const draw0 = Run.draw;
  Run.draw = function (who, tier2, taken = []) {
    const hide = who || fuOpenIn(this.s) ? [] : Object.keys(FU_BOONS).filter(id => BOONS[id].boost && !BOONS[id].gone);
    if (who === 'hero' && !this.s.party?.length && !BOONS.fanFlames.gone) hide.push('fanFlames');
    hide.forEach(id => { BOONS[id].gone = true; });
    try { return draw0.call(this, who, tier2, taken); } finally { hide.forEach(id => { delete BOONS[id].gone; }); }
  };
  // and after a fight the party's card is sometimes a follow-up one, so a build of them can come together. Never in place of a
  // pair move that is ready, a run-changer or a boss boon
  const pick0 = Run.pick, F0 = () => Run.field();
  Run.pick = function (tier2) {
    const out = pick0.apply(this, arguments), s = this.s; if (this.pactPick || tier2) return out;
    const i = out.findIndex(e => !boonWho(e) || boonWho(e) === 'any'), B = i >= 0 && boonOf(out[i]);
    if (i < 0 || B.pair || B.change || B.follow) return out;
    // (2026-12-23) Tess on the bench is never drawn a card of her own, so Open Shot came at fight 11 on average and in 2 runs of 5
    // never did: a run built on her could not be planned. It is offered once within her first four picks there (1 in 4, 2, 3, then
    // sure). Left on the table, it is one of the others again
    if ((s.party || []).some(p => p.kind === 'archer') && !F0().includes('archer') && !Run.owns('openShot@archer') && !s.fuTess && !out.some(e => boonId(e) === 'openShot')) {
      s.fuTessN = (s.fuTessN || 0) + 1; if (s.r() < s.fuTessN / 4) { s.fuTess = true; out[i] = 'openShot@archer'; return out; }
    } else if (out.some(e => boonId(e) === 'openShot')) s.fuTess = true;
    if (s.r() >= FU_CHANCE) return out;
    const L = fuCards(s, tier2).filter(e => !out.some(o => boonId(o) === boonId(e)));
    if (L.length) out[i] = L[Math.floor(s.r() * L.length)];
    return out;
  };
}

// ---------------------------------------------------------------- the icons (15 x 15, js/boonicons.js)
{
  const I = {
    // a sword stroke with a flame running along it
    fanFlames: ['...........ww..', '..........wss..', '.f.......wss...', '.ff.....wss.f..', '..Ff...wss.fF..', '..fF..wss.fFf..', '.fFff.ss.fFeF..', '.FeFfss.fFeeF..', '..FeFs.fFeEF...', '...gGgfFeeF....', '..bgGgFeeF.....', '.bB.g.FFF......', 'bB.............'],
    // two blades side by side, the second a violet shade of the first
    secondBlade: ['..........ww..v', '.........wss.vv', '........wss.vvX', '.......wss.vvX.', '......wss.vvX..', '.....wss.vvX...', '....wss.vvX....', '...wss.vvX.....', '.g.ss.vvX......', '..gg.VvX.......', '..bgG.VX.......', '.bB..GV.V......', 'bB....V........'],
    // an arrow going into the middle of a ring
    openShot: ['....RRRRR......', '..RRrrrrrRR....', '..RrnnnnnrR....', '.RrnnnnnnnrR...', '.RrnnrrrnnrR...', '.RrnnrwwnnrR...', '.RrnnrwbnnrR...', '.RrnnnnnbnrR...', '..Rrnnnnnbr....', '..RRrrrrrRbm...', '....RRRRR..bmm.', '...........mbm.', '............mM.'],
    // a wisp of magic with a small star let loose from it
    looseMagic: ['...........i...', '..........iIi..', '...VVVV....i...', '..VvvvvV.......', '.VvvwwvvV...i..', '.VvwIIwvvV.....', '.VvwIiIwvV..v..', '.VvvwIIwvV.v...', '..VvvwwvvVvv...', '...VVvvvvvv....', '.....VVVVV.....', '..i............', '.iIi...........', '..i............'],
    // a beam of light down from a small sun
    answerLight: ['.....y.y.y.....', '......ggg......', '...y.gyyyg.y...', '......ggg......', '.....y.w.y.....', '......ywy......', '......ywy......', '.....gywyg.....', '.....gywyg.....', '.....gywyg.....', '....ggywygg....', '...g.gywyg.g...', '..g..ggggg..g..'],
    // three small flags on one staff: a team's colours
    teamSpirit: ['.......y.......', '.......b.......', '..rrrrrbvvvvv..', '..rprrrbvvvvX..', '..rrrrRbvvvX...', '...RRRRbXXX....', '.......b.......', '..mmmmmb.......', '..mmmmMb.......', '...MMMMb.......', '.......b.......', '......bbB......', '.....bbbbB.....'],
    // a shield held in two hands
    safeTogether: ['...iiiiiiiii...', '..iIIIIwIIIIi..', '..iIIIwwwIIIi..', '..iIIIIwIIIIi..', '..iIIIIwIIIJi..', '...iIIIIIIJi...', 'c..iIIIIIJJi..c', 'cc..iIIIJJi..cc', '.cb..iIJJi..bc.', '.cbb..iJi..bbc.', '..cbb..i..bbc..', '...cbB...Bbc...'],
    // a hand held up, a gold spark of Focus over it
    standingBy: ['.......y.......', '......yyy......', '.....yygyy.....', '......yyy......', '.......y.......', '...............', '....c.c.c......', '....c.c.c.c....', '....ccccc.c....', '.c..cbbbbbc....', '.cc.cbbbbbb....', '..ccbbbbbB.....', '...cbbbbB......', '....bbbB.......'],
    // a ring filling up with light
    chargeUp: ['.....ggggg.....', '...ggyyyyygg...', '..gyy.....yyg..', '..gy...f...yg..', '.gy...ff....yg.', '.gy..fff....yg.', '.gy.ffFfff..yg.', '.gy...fff...yg.', '.oo...ff...oo..', '..oo..f...oo...', '...ooo.oooo....', '.....oOOOO.....'],
    // a fist from behind, a crack where it lands
    cheapShot: ['............w..', '.........w.w...', '..........w..w.', '...ccccc....w..', '..cbbcbbc.ww...', '..cbbcbbbc..w..', '.ccccccbbc.w.w.', '.cbbbbbbbb.....', '.cbbbbbbbB.....', '..bbbbbbB......', '..rrrrrR.......', '..rrrrrR.......', '..RRRRR........'],
    // a cracked bull's-eye
    easyTarget: ['.....RRRRR.....', '...RRrrkrrRR...', '..RrrnnknnrrR..', '..RrnnnnknnrR..', '.RrnnrrkrrnnrR.', '.RrnnrykyrnnrR.', '.RrnnryyykrnkR.', '.RrnnryyyrknrR.', '.RrnnrrkrrnnrR.', '..RrnnknnnnrR..', '..RrrnnknnrrR..', '...RRrrrkrRR...', '.....RRRRR.....'],
    // three blades coming down on one spot
    pileOn: ['.w.....w.....w.', '.ss....s....ss.', '..ss...s...ss..', '...ss..s..ss...', '....ss.s.ss....', '.....ssssS.....', '......sSS......', '...y...S...y...', '....y.yyy.y....', '......yfy......', '..yy.yfFfy.yy..', '......yfy......', '....y..y..y....'],
    // the same arrowhead, twice
    doubleUp: ['...............', '..gg....gg.....', '..yyg...yyg....', '...yyg...yyg...', '....yyg...yyg..', '.....yyg...yyg.', '......yyg...yyg', '.....yyG...yyG.', '....yyG...yyG..', '...yyG...yyG...', '..yyG...yyG....', '..GG....GG.....'],
    // two hands clasped, over a small flame
    betterTogether: ['.......f.......', '......fFf......', '......FeF......', '.......F.......', '...............', 'rr...........vv', 'rrrc.......cvvv', '.rrccc...cccvv.', '..Rcccc.cccbX..', '....cccccbb....', '....bcccbbB....', '.....bbbbB.....', '......BBB......'],
    // arrows from every side into the middle
    everyoneIn: ['.......v.......', '......vvv......', '.......V.......', '.......V.......', '...............', '..r....w....m..', '.rrRR.wyw.MMmm.', '..r....w....m..', '...............', '.......I.......', '.......I.......', '......iIi......', '.......i.......'],
  };
  if (typeof BOON_ICONS !== 'undefined') for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
