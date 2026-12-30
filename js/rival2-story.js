'use strict';
// (plan 27 scope 4) The rival's second duel, around the fight: where it is (the duelling ground, js/fields-ring.js),
// the scene before it ("Score", section 3 scene 5), the one after it, win or lose ("A sixth bowl", scene 7, with
// Answer 2: he stops short), and what he leaves when he loses: His Spare Whetstone (section 5's charms).
// The score is Bank.story.rivalScore ({ him, you }), started by duel 1 (js/act2.js duelOver); duel 2 changes it.
// Lines follow docs/plan/14-writing-style.md: the hero says four words or fewer; the rival is loud, rounds the
// score his way and calls him Matchstick; the healer tells people to sit.

// ---------------------------------------------------------------- His Spare Whetstone
// A relic in all but where it comes from: never a random find (the sable flag keeps it out of relicPick), only his.
if (typeof GEAR !== 'undefined') {
  GEAR.spareWhetstone = { name: 'His Spare Whetstone', slot: 'charm', rar: 4, relic: true, sable: true, stat: { crit: 4, cdmg: 10 },
    fx: { whetFirst: 1 }, text: '{hero} only. His first attack in each fight is always a critical hit.',
    fx5: { whetFirst: 2 }, text5: '{hero} only. His first two attacks in each fight are always critical hits.', embers: 200 };
  if (typeof ITEMS !== 'undefined') ITEMS.relic_spareWhetstone = { name: 'Relic: His Spare Whetstone', rar: 4, kind: 'relic', gear: 'spareWhetstone' };
}
// the rule: the hero's first attacks of a fight (whetFirst of them) crit on every blow that lands, as a shot out of
// the archer's mist does (engine.js, a.veilShot)
if (typeof fightStart === 'function' && !fightStart.whet) {
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const out = fs0(F, actor, moveId, target), a = F.act, m = MOVES[moveId];
    if (a && a.actor === actor && actor.kind === 'hero' && m && !m.ally && (m.blows || []).length && moveId !== 'brace' && moveId !== (KITS.hero && KITS.hero.brace)) {
      const n = modsOf(F, actor).whetFirst || 0;
      if (n && (actor.whetN || 0) < n) { actor.whetN = (actor.whetN || 0) + 1; a.veilShot = true; }
    }
    return out;
  };
  fightStart.whet = true;
}

// ---------------------------------------------------------------- the scenes
const RV2_NUM = ['nothing', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const rv2Num = n => RV2_NUM[n] || String(n);
const rv2Score = () => { const S = (typeof Bank !== 'undefined' && Bank.story && Bank.story.rivalScore) || {}; return { him: S.him || 0, you: S.you || 0 }; };
const rv2Has = (s, k) => !!(s && (s.party || []).some(p => p.kind === k));
// how he reads the score out: always rounded his way
function rv2ScoreLine() {
  const { him, you } = rv2Score();
  if (him > you) return `Score's ${rv2Num(him)} to ${rv2Num(you)}. Me. Round that up and it's basically ${rv2Num(him + 1)}.`;
  if (you > him) return `Score's ${rv2Num(you)} to ${rv2Num(him)}. You. I had a cold that day, so call it even. Even rounds to me.`;
  if (!him) return 'Score\'s nothing to nothing. Which rounds to me.';
  return `Score's ${rv2Num(him)} to ${rv2Num(you)}. I was going easy in one of those, so round it to me.`;
}
// SCORE: he is waiting in the ring. The others are told to sit outside the stones; they do, and heckle.
function rv2ScoreScene(s) {
  const L = [
    { who: 'rival', mood: 'grin', friends: { mage: 'tilt' }, cueWord: "swept", text: 'There you are! I swept the whole ring for this. Took me all morning.' },
    { who: 'hero', mood: 'deadpan', text: "All this? How'd you know we were coming?" },
    { who: 'rival', mood: 'grin', text: "I didn't. I've swept it three mornings running." },
    { who: 'hero', mood: 'half', text: "How long have you been waiting for a rematch?" },
    { who: 'rival', mood: 'serious', text: "Since the walk home.", friends: { mage: 'soft' } },
    { who: 'rival', mood: 'posing', text: rv2ScoreLine() },
  ];
  const audience = ['mage', 'duelist', 'archer', 'healer'].some(k => rv2Has(s, k));
  if (audience) L.push({ who: 'rival', mood: 'generous', text: "Rest of you, sit outside the stones. This one's just us." });
  if (rv2Has(s, 'healer')) L.push({ who: 'healer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: "sit", text: 'You heard him. Everyone sit down.' });
  if (rv2Has(s, 'archer')) L.push({ who: 'archer', mood: 'grin', text: 'Aim for the hair!' });
  if (rv2Has(s, 'duelist')) L.push({ who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "poses", text: 'He poses before every swing. I counted nine before he hit me.' });
  if (rv2Has(s, 'mage')) L.push({ who: 'mage', mood: 'happy', text: rv2Has(s, 'duelist') ? "Okay, that's one! Do we count the jump off the rock?" : "Okay, I'm sitting! You can hit him now!" });
  if (audience) L.push({ who: 'rival', mood: 'annoyed', friends: { mage: 'duck', duelist: 'soft' }, cueWord: "hear", text: rv2Has(s, 'duelist') && rv2Has(s, 'mage') ? "I can hear you counting." : "I can hear you." });
  L.push({ who: 'rival', mood: 'serious', text: 'No going easy this time. Even fight. Ready, Matchstick?' });
  return [{ pic: 'rival-ring', rv2: { scene: 'score' }, desc: 'A ring of old standing stones on the burnt steppe in late afternoon, the sky clear and violet, the sun low and gold. A long crimson coat with gold trim hangs from one stone. The tall rival with wild amber-gold hair hops down from another, grinning. The ash inside the ring is swept flat, with a circle scraped round it.', lines: L }];
}
// A SIXTH BOWL: that night he turns up at their fire with a bowl. He talks too much, then stops. Win or lose.
function rv2BowlScene(s, won, caught, give) {
  const { him, you } = rv2Score(), host = rv2Has(s, 'healer') ? 'healer' : rv2Has(s, 'mage') ? 'mage' : null;
  const L = [];
  if (host === 'healer') L.push({ who: 'healer', mood: 'surprised', text: 'There\'s someone out there. Oh, it\'s just him.' });
  else if (host === 'mage') L.push({ who: 'mage', mood: 'surprised', text: 'Someone\'s out there. Oh! Okay, it\'s just him.' });
  if (rv2Has(s, 'duelist')) L.push({ who: 'duelist', mood: 'smirk', text: 'Quick. Hide the pot.', friends: { mage: 'duck' }, cueWord: 'Hide' });
  L.push({ who: 'rival', mood: 'generous', text: rv2Has(s, 'duelist') ? "I can see the pot, Simon. Is there any left? I brought my own bowl." : "Is there any left? I brought my own bowl." });
  L.push({ who: 'hero', mood: 'half', text: "I was wondering when you'd smell it." });
  if (host === 'healer') L.push({ who: 'healer', mood: 'smile', text: 'There\'s plenty. Go ahead and sit.' });
  else if (host === 'mage') L.push({ who: 'mage', mood: 'happy', text: 'There\'s lots! Sit anywhere. Not there, that\'s hot.' });
  if (won) {
    L.push({ who: 'rival', mood: 'grin', text: `So it's ${rv2Num(Math.max(him, you))} to ${rv2Num(Math.min(him, you))}. ${you > him ? 'You. ' : you === him ? 'Even. ' : ''}Which is fine. Scores go up and down. Mine mostly goes up.` });
    L.push({ who: 'rival', mood: 'laughing', friends: { duelist: 'look' }, cueWord: "stealing", text: caught ? 'That catch, though. You threw my own bolt back at me. I\'m stealing that.' : 'That last cut, though. Where did you learn that? I\'m stealing it.' });
  } else {
    L.push({ who: 'rival', mood: 'serious', text: `That was close. Closer than ${rv2Num(him)} to ${rv2Num(you)} makes it sound.` });
  }
  L.push({ who: 'hero', mood: 'neutral', text: won ? "I'll show you tomorrow. I'm heading up the ridge early." : "Next time I'll get you. Then I'm going up the ridge." });
  L.push({ who: 'rival', mood: 'grin', text: 'Are you going all the way up? Past the nest?' });
  L.push({ who: 'hero', mood: 'neutral', text: 'Yeah. Why?' });
  L.push({ who: 'rival', mood: 'grin', friends: { mage: 'look', duelist: 'tilt' }, cueWord: 'house', text: 'There\'s a bird up there the size of a house. I came down so fast I passed a rock I\'d kicked loose. And before you ask, I wasn\'t running. It was downhill.' });
  L.push({ who: 'hero', mood: 'worried', text: "Were you up there on your own?" });
  L.push({ who: 'rival', mood: 'quiet', text: "Yeah. Most days I am." });
  L.push({ text: 'For a while the only sound is his spoon scraping the bowl.' });
  L.push({ text: 'He glances at {hero}\'s sword, then down at his own. This time {hero} notices.' });
  L.push({ who: 'rival', mood: 'quiet', text: 'Does yours ever say anything?' });
  L.push({ who: 'hero', mood: 'neutral', text: 'Why? Does yours?' });
  L.push({ who: 'rival', mood: 'serious', friends: { healer: 'soft' }, cueWord: "warm", text: 'Sometimes I run my hand along here and it gets warm. Do you think the embers can hear us?' });
  L.push({ who: 'hero', mood: 'neutral', text: "I don't know. What do you say to it?", friends: { healer: 'look' } });
  L.push({ who: 'rival', mood: 'quiet', friends: { duelist: 'tilt' }, cueWord: "soup", text: 'What I did that day. Who I ran into. Is there any more soup?' });
  L.push({ who: 'hero', mood: 'half', text: "Yeah. Bring your bowl over." });
  L.push({ who: 'hero', mood: 'neutral', text: ['mage', 'duelist', 'archer', 'healer'].some(k => rv2Has(s, k)) ? "You can just come and sit with us, you know. Even if we've eaten." : "If you see my fire, come and sit with me. Even if I've eaten.", friends: { mage: 'soft' } });
  L.push({ who: 'rival', mood: 'quiet', text: "...I might do that." });
  L.push({ text: won && give ? 'He eats two more bowls. In the morning he\'s gone. The bowl is washed and left by the fire, with a whetstone in it.'
    : 'In the morning he\'s gone. The bowl is washed and left by the fire.' });
  return [{ pic: 'rival-bowl', rv2: { scene: 'bowl', won, caught, give }, desc: won
    ? 'Night on the steppe. The party sits round their campfire. At the edge of the light the tall rival with wild amber-gold hair stands holding out an empty bowl, his crimson coat over one shoulder, his sword quiet at his hip.'
    : 'Night on the steppe. The party sits round their campfire, the white-haired swordsman bandaged. At the edge of the light the tall rival with wild amber-gold hair stands holding out an empty bowl, his crimson coat over one shoulder.', lines: L }];
}

// HIM AGAIN? Every later run: a short rematch, which changes with the score and with how the last one went.
function rv2AgainScene(s) {
  const last = Bank.story.rival2, who = rv2Has(s, 'duelist') ? 'duelist' : rv2Has(s, 'archer') ? 'archer' : rv2Has(s, 'mage') ? 'mage' : null;
  const L = [];
  if (who === 'duelist') L.push({ who, mood: 'cold', text: 'Him again?' });
  else if (who === 'archer') L.push({ who, mood: 'grin', text: 'Him again?' });
  else if (who === 'mage') L.push({ who, mood: 'surprised', text: 'Is that him again?' });
  L.push(last === 'won'
    ? { who: 'rival', mood: 'grin', text: 'Matchstick! Back for more? Last time went great. For me.' }
    : { who: 'rival', mood: 'serious', text: "There you are. I've been practicing every day since. Ask anyone." });
  L.push({ who: 'hero', mood: 'half', text: last === 'won' ? "You'd think I'd forgotten. What's the score now?" : "I saw that last swing. That's new." });
  if (last !== 'won') L.push({ who: 'rival', mood: 'grin', text: "You like it? Wait till you see the rest." });
  L.push({ who: 'rival', mood: 'posing', text: rv2ScoreLine() });
  L.push({ who: 'rival', mood: 'grin', text: 'Same rules. Just us. Unless you want help.' });
  return [{ pic: 'rival-ring', rv2: { scene: 'again' }, desc: 'The ring of standing stones in late afternoon. The rival is already waiting in the middle of the swept circle, sword on his shoulder, his crimson coat hung on a stone.', lines: L }];
}
// after a later duel 2: one line from him, no bowl
function rv2AfterScene(won) {
  return [{ pic: 'rival-ring', rv2: { scene: 'after', won }, desc: 'The ring of standing stones at sunset. The rival, sword lowered, out of breath.', lines: [won
    ? { who: 'rival', mood: 'laughing', text: "Fine! That one counts. Don't get used to it, Matchstick." }
    : { who: 'rival', mood: 'generous', text: "Get up, Matchstick. Same ring, next time. I'll sweep." }] }];
}

// ---------------------------------------------------------------- alone or together (2026-12-10)
// The user: "the player should have a cutscene first and then an option to choose to fight solo or with the party -
// fighting solo grants an extra, strong reward if you complete it solo". Together, he has twice the health
// (RV2.partyHp); alone and won, a relic on top of the usual spoils (rv2SoloPrize).
function rv2Choose(s, e, kind, f0) {
  const go = solo => { s.rv2Solo = solo; f0.call(Run, Object.assign({}, e, { solo }), kind); };
  RunUI.event = {
    title: 'THE DUELLING GROUND',
    lines: ['He wants a duel, just the two of you.', 'The others are sitting outside the stones. They could still step in.'],
    choices: [
      { label: 'Fight him alone', sub: 'One on one. Win: a relic, on top of the usual spoils', act: () => go(true) },
      { label: 'Fight him together', sub: 'The whole party. He has twice the health', act: () => {
        CUTSCENES.rivalTogether = rv2TogetherScene(s);
        Cutscene.play('rivalTogether', () => go(false));
      } },
    ],
  };
  RunUI.open('event');
}
// the party steps into the ring
function rv2TogetherScene(s) {
  const L = [{ who: 'rival', mood: 'annoyed', text: 'All of you? I swept this for two people!' }];
  if (rv2Has(s, 'mage')) L.push({ who: 'mage', mood: 'happy', text: "We'll stand on the swept bits!" });
  else if (rv2Has(s, 'duelist')) L.push({ who: 'duelist', mood: 'smirk', text: 'You missed a bit over here.' });
  L.push({ who: 'hero', mood: 'half', text: "We'll help you sweep up afterwards." });
  L.push({ who: 'rival', mood: 'posing', text: "You heard him. I'm holding you to that.", friends: { duelist: 'laugh' } });
  L.push({ who: 'rival', mood: 'grin', text: 'Fine. More room on that side. Come on!' });
  return [{ pic: 'rival-ring', desc: 'The ring of standing stones in late afternoon. The party steps over the stones into the swept circle. The rival, sword on his shoulder, watches them come.', lines: L }];
}
// a win alone: a relic (or gold, if none is left to find)
function rv2SoloPrize(run, s) {
  const r = makeRng((s.seed * 7717 + 31) >>> 0), id = typeof relicPick === 'function' ? relicPick(r(), run.have()) : null;
  if (id) { const got = { ['relic_' + id]: 1 }; run.stow(got, 0); return itemList(got); }
  s.gold = (s.gold || 0) + 150;
  return [];
}

// ---------------------------------------------------------------- around the fight (js/run.js, wrapped)
const rv2IsDuel2 = (s, enc, kind) => kind === 'boss' && enc && (enc.kinds || []).includes('rival') && typeof areaOf === 'function' && areaOf(s) === 2;
if (typeof Run !== 'undefined' && !Run.fight.rv2) {
  const f0 = Run.fight;
  // before: Score, once a run, and the fight is at the duelling ground
  Run.fight = function (enc, kind) {
    const s = this.s;
    if (!rv2IsDuel2(s, enc, kind)) return f0.call(this, enc, kind);
    const e = Object.assign({}, enc, { field: enc.field || 'duelring' });
    s.rv2Duel = true;
    if (typeof Cutscene === 'undefined' || typeof RunUI === 'undefined') return f0.call(this, e, kind);
    if (s.rv2Met) return rv2Choose(s, e, kind, f0);
    s.rv2Met = true;
    // Score in full the first time ever; after that, Him again?
    const first = !Bank.story.rival2Met;
    Bank.story.rival2Met = true; Bank.save();
    CUTSCENES.rivalScore = first ? rv2ScoreScene(s) : rv2AgainScene(s);
    Cutscene.play('rivalScore', () => rv2Choose(s, e, kind, f0));
  };
  Run.fight.rv2 = true;
  // after: the score changes; A sixth bowl plays, then the spoils (won) or the end of the run (lost); won, he leaves
  // his whetstone (once: not if it is already the player's)
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    if (!s || !s.rv2Duel || s.duel || kind !== 'boss') return af0.call(this, F, kind);
    s.rv2Duel = false;
    // (B.rival2: how the last duel 2 went, from his side of it: 'won' is the hero's win)
    const won = F.over === 'won', B = Bank.story, sc = B.rivalScore = rv2Score(), give = won && !this.have().spareWhetstone;
    if (won) sc.you++; else sc.him++;
    B.rival2 = won ? 'lost' : 'won';
    // A sixth bowl after the first duel 2 only, win or lose; later ones end on a line from him
    const bowl = !B.rival2Bowl; B.rival2Bowl = true;
    CUTSCENES.rivalBowl = bowl ? rv2BowlScene(s, won, !!F.rv2caught, give) : rv2AfterScene(won);
    Bank.save();
    if (!won) { Cutscene.play('rivalBowl', () => af0.call(this, F, kind)); return; }
    s.afterCut = 'rivalBowl';
    af0.call(this, F, kind);
    if (s.rv2Solo) {
      const extra = rv2SoloPrize(this, s);
      if (RunUI.reward) { RunUI.reward.drops = (RunUI.reward.drops || []).concat(extra); RunUI.reward.title = 'THE RIVAL DEFEATED ALONE'; }
    }
    if (give) {
      const got = { relic_spareWhetstone: 1 };
      this.stow(got, 0);
      if (RunUI.reward) RunUI.reward.drops = (RunUI.reward.drops || []).concat(itemList(got));
    }
  };
}
if (typeof CUTSCENES !== 'undefined') { CUTSCENES.rivalScore = rv2ScoreScene(null); CUTSCENES.rivalBowl = rv2BowlScene(null, true, false, true); }
