'use strict';
// ROAD EVENTS (v0.63.0, docs/plan/done/20-act-events.md): the small stops on an act's map where something happens on
// the road. The user (2026-12-07): "yeah more act events please! NO AI WRITING", then picked the style from options:
//  - Characters set the scene. No narrator before the choice: the party (and whoever they meet) say what they see.
//  - A short back-and-forth before the choice, 4-6 lines; one or two an act run to about 12.
//  - The choices are plain actions with their cost under them ("Hero loses 20 HP").
//  - After: a couple of character lines, then one or two warm narrated lines, then what was gained.
//  - The hero jokes to cover nerves. The mage is "a bit of a clutz but means well and is sweet and positive. an
//    optimist" (the user's words).
// The peddler's mule is the user's approved sample, word for word.
//
// How one plays: the talk, in the camp's slab with the talk faces (one line at a time, Space for the next); then the
// choices, with the talk above them; then the after-talk; then the gain, and on down the road. A choice can be a
// gamble (odds: even chances, from the run's dice), a fight (after-talk first, then the fight, then more talk), or the
// mage's candle game (watch the candles light, then press their keys in that order).
//
// An event is { title, act, when(s), talk: [lines], choices: [choice] }. A line is { who, mood, text } (who: a party
// member's kind, or name: for someone they meet) or { say: text } (the narrator, only after the choice). A choice is
// { label, sub, fx(s), after: [lines], gain } or, for a gamble, { label, sub, odds, win: {...}, lose: {...} }.
// gain: the line of what changed, in plain words; boon: true opens a choice of boons after.

// ---------------------------------------------------------------- what a choice can do
const RE = {
  has: (s, k) => k === 'hero' || (s.party || []).some(p => p.kind === k),
  // a set amount off one of them (never below 1)
  hurt(s, k, n) {
    if (k === 'hero') { s.hp = Math.max(1, s.hp - n); return; }
    const p = (s.party || []).find(q => q.kind === k); if (p) p.hp = Math.max(1, p.hp - n);
  },
  // a share of max HP, on or off everyone
  all(s, f) { for (const p of runParty(s)) p.set(clamp(p.hp + Math.round(p.hpMax * f), 1, p.hpMax)); },
  gold(s, n) { s.gold = Math.max(0, s.gold + n); },
  bottle(id, n = 1) { if (typeof Bank !== 'undefined' && Bank.pouch) Bank.pouch[id] = Math.min(POUCH_MAX, (Bank.pouch[id] || 0) + n); },
  // parts for the Forge, into the pack
  parts(s, n) {
    const dr = makeRng((s.seed * 389 + s.n * 53) >>> 0), got = {};
    for (let i = 0; i < n; i++) { const id = ESSENCES[Math.floor(dr() * ESSENCES.length)]; got[id] = (got[id] || 0) + 1; }
    Run.stow(got, 0);
  },
  // for the next fight only: k is a fighter's kind, or 'all'
  next(s, k, mods) { const N = s.nextFx = s.nextFx || {}; N[k] = Object.assign(N[k] || {}, mods); },
  // (v0.84.0) the rarer things an event can give
  // an ultimate's ring filled now, so it starts the next fight full (k: a kind, or 'all' on the field)
  ring(s, k) { for (const q of k === 'all' ? Run.field() : [k]) { const o = q === 'hero' ? s : (s.party || []).find(p => p.kind === q); if (o) o.od = OD_MAX; } },
  // a keepsake: a boon only events give, kept for the run
  keep(s, id) { if (!Run.owns(id)) Run.gain(id); },
  // a material for the Forge, into the pack
  mat(s, id, n = 1) { Run.stow({ [id]: n }, 0); },
  embers(s, n) { Run.stow({}, n); },
  // something rare: a relic not yet found, or else a Heartstone (what it was: s.rareGot, for the gain line)
  rare(s) {
    const r = makeRng((s.seed * 5011 + s.n * 41) >>> 0), id = relicPick(r(), Run.have());
    if (id) { Run.stow({ ['relic_' + id]: 1 }, 0); s.rareGot = GEAR[id].name + ', found whole'; }
    else { Run.stow({ heartstone: 1 }, 0); s.rareGot = '+1 Heartstone'; }
  },
  // one worn piece, at random, tempered +1 for this run (what it was: s.temperGot)
  temper(s) {
    const r = makeRng((s.seed * 7307 + s.n * 59) >>> 0), all = [];
    for (const k of Run.field()) { const o = k === 'hero' ? s : (s.party || []).find(p => p.kind === k); for (const p of (o && o.gear) || []) if (GEAR[p.id] && p.lv < TEMPER_MAX) all.push([k, p]); }
    if (!all.length) { RE.gold(s, 30); s.temperGot = 'Nothing to temper: +30 gold'; return; }
    const [k, p] = all[Math.floor(r() * all.length)]; Run.temper(k, p);
    s.temperGot = KITS[k].name + "'s " + GEAR[p.id].name + ' +' + p.lv + ' for this run';
  },
  // the Unknown stops on this act's map turned over: they show what they are
  reveal(s) { for (const n of Object.values(s.map.nodes)) if (n.type === 'unknown') { Run.reveal(n); n.shown = true; } },
  unknowns: s => Object.values(s.map.nodes).some(n => n.type === 'unknown' && !s.path.includes(n.id)),
  // bond points for a pair (from area 2's first campfire on)
  bond(s, a, b, n) { if (typeof bondGain !== 'function' || !Bank.story.bonds) return; const ups = bondGain([a, b], n); if (ups.length && typeof bondTell === 'function') bondTell(ups); Bank.save(); },
  all5: s => ['mage', 'duelist', 'archer', 'healer'].every(k => RE.has(s, k)),
};

// (v0.84.0) KEEPSAKES: boons only events give (the draw never offers them), each for the whole party
Object.assign(BOONS, {
  kRoadStone:    { party: true, keep: true, set: true, tier: 2, name: 'Road Stone',    text: "Everyone's first attack in each fight deals 25% more.", mod: { firstMul: 0.25 } },
  kBottledEmber: { party: true, keep: true, set: true, tier: 2, name: 'Bottled Ember', text: "Everyone's ultimate fills 15% faster.", mod: { odRate: 0.15 } },
  kStormGlass:   { party: true, keep: true, set: true, tier: 2, name: 'Storm Glass',   text: 'Hits fill the stagger bar 15% faster.', mod: { stagMul: 1.15 } },
  kWhelpScale:   { party: true, keep: true, set: true, tier: 2, name: 'Whelp Scale',   text: 'A blow blocked in time sends 20% of it back into the one who struck.', mod: { thorn: 0.2 } },
});

// ---------------------------------------------------------------- act 1: the road
const ROAD_EVENTS = {
  // (the user's approved sample)
  mule: {
    title: "THE PEDDLER'S MULE", act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { name: 'THE PEDDLER', text: "Grab the strap! The wheel's off the edge!" },
      { who: 'mage', mood: 'surprised', text: "Is the mule going over? It's going over." },
      { name: 'THE PEDDLER', text: "Thirty gold if you get her back up. That cart's all I've got." },
      { who: 'hero', mood: 'neutral', text: "What's in it?" },
      { name: 'THE PEDDLER', text: 'Honey. Forty jars. Pull, will you?' },
    ],
    choices: [
      { label: 'Pull the mule up', sub: '{hero} loses 20 HP. +30 gold, +1 Honey: a rare item that heals 20% of max HP and gives 2 Focus', fx: s => { RE.hurt(s, 'hero', 20); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'She bit me.' },
          { name: 'THE PEDDLER', text: "She bites when she's scared. Here. Thirty, like I said." },
          { say: 'He pays them, and gives Sophie a jar of honey as well.' },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Freeze the wheel to the road', sub: 'Sophie starts the next fight with no Focus. +30 gold, +1 Honey: a rare item that heals 20% of max HP and gives 2 Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'Wheel, stay. Stay. ...It stayed.' },
          { name: 'THE PEDDLER', text: "My boot's frozen to the road with it." },
          { who: 'mage', mood: 'worried', text: "Sorry! It'll thaw. Soon, I think." },
          { say: 'The ice holds until the mule is back on the road. The peddler pays the thirty and adds a jar of honey.' },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Keep walking', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'worried', text: "We're really not helping?" },
          { name: 'THE PEDDLER', text: 'Fine! Go on, then!' },
          { say: 'When they look back, he is still pulling on the strap.' },
        ] },
    ],
  },

  stones: {
    title: 'THE STACKING STONES', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'neutral', text: "There was a pile of stones just like this at the last shrine. Who puts them there?" },
      { who: 'hero', mood: 'neutral', text: "People heading up the road. If your stone stays put, you're meant to have an easy climb." },
      { who: 'mage', mood: 'surprised', text: "What if it falls? Can you leave a coin instead?" },
      { who: 'hero', mood: 'neutral', text: "That's what the bowl's for. I usually put one in anyway." },
    ],
    choices: [
      { label: 'Stack a stone', sub: '50/50: everyone heals 30% of max HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.3),
          after: [
            { who: 'mage', mood: 'surprised', text: "It's staying up! Don't breathe on it." },
            { say: 'The stone stays up. They sit by the shrine for a while, and their aches ease off.' },
          ], gain: 'Everyone heals 30% of max HP' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', text: "Oh! Did it land on you?" },
            { who: 'hero', mood: 'hurt', text: "Right on my foot. Have you got a coin?" },
            { say: 'They stack it again more carefully and leave it there for whoever comes next.' },
          ] } },
      { label: 'Leave a coin in the bowl', sub: '-15 gold. Sophie starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -15); RE.next(s, 'mage', { startFocus: 2 }); },
        after: [
          { who: 'hero', mood: 'neutral', text: "There. I put in fifteen for the two of us." },
          { who: 'mage', mood: 'happy', text: "Don't I have to put my own in?" },
          { who: 'hero', mood: 'half', text: "You can do the next one. I paid at the last shrine too." },
          { say: 'The coins clink into the bowl with the others. Sophie writes down where the shrine is so she can come back to it.' },
        ], gain: '-15 gold  ·  Sophie: +2 Focus next fight', need: s => s.gold >= 15 },
      { label: 'Take the coins', sub: '+25 gold. {hero} loses 50 HP', fx: s => { RE.gold(s, 25); RE.hurt(s, 'hero', 50); },
        after: [
          { say: 'He reaches into the bowl, and the whole stack slides off the shrine onto his hand.' },
          { who: 'hero', mood: 'hurt', text: 'Ow. Okay, fine.' },
          { who: 'mage', mood: 'pout', text: 'Those were for the shrine!' },
          { who: 'hero', mood: 'embarrassed', text: "It's twenty-five gold. I'll put it back next time we come by." },
        ], gain: '+25 gold  ·  {hero} -50 HP' },
    ],
  },

  coldCamp: {
    title: 'THE COLD CAMP', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'neutral', text: "There's a bedroll over here. Do you think somebody's still camping here?" },
      { who: 'hero', mood: 'neutral', text: "Fire's been out for days. Look, there's grass coming up through it." },
      { who: 'mage', mood: 'worried', text: "Then why's their sword still here? Would you leave yours behind?" },
      { who: 'hero', mood: 'sad', text: "Not if I had a choice." },
    ],
    choices: [
      { label: 'Take the sword', sub: '+2 materials for the Forge', fx: s => RE.parts(s, 2),
        after: [
          { who: 'hero', mood: 'neutral', text: "They must've sharpened this the night they stopped. Feel how smooth it is." },
          { who: 'mage', mood: 'worried', text: "Shouldn't we leave it for them?" },
          { who: 'hero', mood: 'neutral', text: "If I thought they were coming back, I would." },
          { say: 'He rolls it up in the bedroll and ties it to the pack. The forge in town can use the steel.' },
        ], gain: '+2 materials for the Forge' },
      { label: 'Bury it by the fire', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => RE.next(s, 'all', { startFocus: 2 }),
        after: [
          { who: 'mage', mood: 'sad', text: 'Here? By the fire?' },
          { who: 'hero', mood: 'neutral', text: "By the fire. If anyone comes looking, they'll see it from the road." },
          { say: 'They push the sword into the ground by the ashes and put stones around it.' },
        ], gain: 'Everyone: +2 Focus next fight' },
      { label: 'Leave it for them', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'neutral', text: "Maybe they're coming back for it." },
          { who: 'hero', mood: 'neutral', text: 'Maybe.' },
          { say: 'They leave the camp the way they found it.' },
        ] },
    ],
  },

  chick: {
    title: 'THE DUSKWING CHICK', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a baby one on the ground. I think it fell out of the nest." },
      { who: 'hero', mood: 'worried', text: "That's a duskwing. They bite, even the little ones." },
      { who: 'mage', mood: 'determined', text: "But the nest's right there. I can put it back if you lift me up." },
      { who: 'hero', mood: 'neutral', text: "Its mother's not going to be far." },
      { who: 'mage', mood: 'worried', text: "Then we'd better be quick." },
    ],
    choices: [
      { label: 'Lift her up to the nest', sub: '{hero} loses 60 HP. Choose a boon', fx: s => RE.hurt(s, 'hero', 60), boon: true,
        after: [
          { who: 'mage', mood: 'determined', text: "Okay, hold still. I'm getting on your shoulders." },
          { who: 'hero', mood: 'hurt', text: "That's my head." },
          { who: 'mage', mood: 'surprised', text: "It's in! Run, run, the mother's back!" },
          { say: "The mother gets him twice before they're clear. After that, the duskwings in the tree just watch them go." },
        ], gain: '{hero} -60 HP' },
      { label: 'Freeze a ramp up the tree', sub: 'Sophie loses 50 HP. Choose a boon', fx: s => RE.hurt(s, 'mage', 50), boon: true,
        after: [
          { who: 'mage', mood: 'casting', text: 'There, a ramp. Up you go, little guy.' },
          { who: 'hero', mood: 'neutral', text: "It's sliding back down." },
          { who: 'mage', mood: 'determined', text: "Hold on, I'll give it something to stand on." },
          { say: 'On the fourth try it hops up by itself. Sophie slips on her own ramp twice and lands hard both times.' },
        ], gain: 'Sophie -50 HP' },
      { label: 'Leave it for its mother', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'worried', text: "You hear that? That's the mother." },
          { who: 'mage', mood: 'worried', text: 'She sounds really big.' },
          { who: 'hero', mood: 'determined', text: 'Walk faster.' },
          { say: 'Something heavy lands on the road behind them. When they look back, the chick is gone.' },
        ] },
    ],
  },

  // (v0.86.1) rewritten as the sample of the plainer way of writing (the user: "dialogue still feels super AI"): people
  // want things and push back, one joke at most and never as the last line, the closing line only says what happened
  soup: {
    title: 'THE SOUP CART', act: 1, when: s => RE.has(s, 'mage') && !!Bank.story.campNight,          // (his soup, from the first night)
    talk: [
      { name: 'THE COOK', text: 'Soup. Ten gold a bowl.' },
      { who: 'mage', mood: 'surprised', text: "Ten? It's four in town." },
      { name: 'THE COOK', text: "Town's a day's walk down. I pushed this pot up here." },
      { who: 'hero', mood: 'neutral', text: "What's in it?" },
      { name: 'THE COOK', text: 'Barley and onion, and a duskwing I found on the road this morning.' },
    ],
    choices: [
      { label: 'Buy two bowls', sub: '-20 gold. Everyone heals 40% of max HP', need: s => s.gold >= 20, fx: s => { RE.gold(s, -20); RE.all(s, 0.4); },
        after: [
          { who: 'mage', mood: 'worried', text: "Could we swap? I think I've got the foot." },
          { who: 'hero', mood: 'neutral', text: "Here. Mine's mostly barley." },
          { say: 'They eat standing by the cart. The cook counts the coins twice.' },
        ], gain: '-20 gold  ·  Everyone heals 40% of max HP' },
      { label: 'Haggle', sub: '50/50: free soup for everyone, or no soup at all', odds: 0.5,
        win: { fx: s => RE.all(s, 0.4),
          after: [
            { who: 'hero', mood: 'smirk', text: "How much for just the barley? We need to keep some money for the climb." },
            { name: 'THE COOK', text: "How far are you going?" },
            { who: 'hero', mood: 'neutral', text: "All the way up to the wound, if we can." },
            { name: 'THE COOK', text: "...My brother went up. Sit down. I'm not charging you for it." },
            { say: 'She fills the bowls to the top and watches the road while they eat.' },
          ], gain: 'Everyone heals 40% of max HP' },
        lose: {
          after: [
            { who: 'hero', mood: 'smirk', text: "Five for the last of it? It'll be cold before anyone else comes by." },
            { name: 'THE COOK', text: "Then I'll eat it myself." },
            { who: 'mage', mood: 'pout', text: "I could've paid the twenty. I was getting it out for you." },
            { say: 'The cook puts the lid on and pushes the cart on up the road.' },
          ] } },
      { label: 'Ask her to teach him', sub: '-10 gold. Rests heal 10% more for the rest of the run', need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'mage', mood: 'determined', text: 'He cooks for us at night. Could you show him how you do yours?' },
          { name: 'THE COOK', text: 'What do you put in first?' },
          { who: 'hero', mood: 'embarrassed', text: 'Water.' },
          { name: 'THE COOK', text: "Onions. In fat, till they're soft. Then the water. Ten gold." },
          { say: 'She makes him do it once on her fire before she lets them go.' },
        ], gain: '-10 gold  ·  Rests heal 10% more' },
    ],
  },

  candles: {
    title: 'CANDLES IN ORDER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "I know some of these runes. Give me a minute, they're all worn away at the bottom." },
      { who: 'hero', mood: 'neutral', text: "What's it say?" },
      { who: 'mage', mood: 'neutral', text: "Four candles. See how the marks under them match the ones up here? That's the order." },
      { who: 'mage', mood: 'determined', text: "I'll read them out. You press when I say." },
    ],
    choices: [
      { label: 'Let her read them out', sub: 'Watch the candles light, then press their keys in that order', game: 'candles',
        win: { fx: s => { RE.parts(s, 2); RE.bottle('draught'); },
          after: [
            { who: 'mage', mood: 'surprised', text: "All four! It's open!" },
            { who: 'hero', mood: 'neutral', text: 'Someone stocked this place.' },
            { say: 'Inside is a small dusty room with supplies on a shelf, left there for anyone who could read the door.' },
          ], gain: '+2 materials for the Forge  ·  +1 Focus Draught' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', text: "The one by your left hand! Sorry, I meant my left." },
            { who: 'hero', mood: 'neutral', text: "They all went out. I'll try it from your side next time." },
            { say: "The candles won't light again. Sophie copies the runes into her book to try next time." },
          ] } },
      { label: 'Kick the door', sub: '{hero} loses 50 HP. +1 material for the Forge', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', text: 'Stand back.' },
          { who: 'mage', mood: 'worried', text: "You'll break the hinges! Let me get my hands out of the way." },
          { say: 'The door holds. On the third kick a plank cracks, and he can reach in and pull out some old iron for the forge. He limps for an hour.' },
        ], gain: '+1 material for the Forge  ·  {hero} -50 HP' },
      { label: 'Leave it shut', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'sad', text: 'I really wanted to know what it said.' },
          { who: 'hero', mood: 'neutral', text: "Write it down. We'll come back." },
          { say: 'She copies the whole door into her book.' },
        ] },
    ],
  },

  bridge: {
    title: 'THE OLD BRIDGE', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'Oh, a bridge! How much walking does it save us?' },
      { who: 'hero', mood: 'neutral', text: 'Half a day.' },
      { who: 'mage', mood: 'worried', text: 'And how many planks is it missing?' },
      { who: 'hero', mood: 'neutral', text: 'Six, maybe seven. Just step where I step.' },
    ],
    choices: [
      { label: 'Cross it', sub: '50/50: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'worried', text: "Watch the gap there. Hey, what are you looking at?" },
            { who: 'mage', mood: 'surprised', text: "There's a purse under that last post. Can you reach it?" },
            { say: "The leather's gone stiff. Nobody's been back for it in years, so they take it." },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { who: 'mage', mood: 'flustered', text: "That plank's going! That one too!" },
            { who: 'hero', mood: 'shout', text: 'Grab the rope!' },
            { say: 'They get across on the ropes, all scraped up, and sit on the other side for a long time before anyone gets up.' },
          ], gain: 'Everyone loses 15% of max HP' } },
      { label: 'Freeze the planks over', sub: "Cold hands: the next fight's timing windows are 15% smaller. +40 gold", fx: s => { RE.cold(s); RE.gold(s, 40); },
        after: [
          { who: 'mage', mood: 'casting', text: 'There. Ice where the planks were.' },
          { who: 'hero', mood: 'half', text: "My boots won't grip it. How are you getting across?" },
          { who: 'mage', mood: 'determined', text: "I'm sitting down. Here, sit behind me and hold on." },
          { say: "They slide most of the way across sitting down. Someone's left a purse under the last post." },
        ], gain: '+40 gold  ·  Cold hands next fight' },
      { label: 'Take the long road', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "We'll go around." },
          { who: 'mage', mood: 'neutral', text: "Half a day, you said?" },
          { who: 'hero', mood: 'neutral', text: "If we hurry. I'd like to get there before dark." },
          { say: 'They reach the far side of the river as it gets dark.' },
        ] },
    ],
  },

  // (the long one of act 1)
  bellTower: {
    title: 'THE FLOODED BELL TOWER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: 'Do you hear a bell?' },
      { who: 'hero', mood: 'neutral', text: "It's the tower out on the water. Someone's ringing it." },
      { name: 'THE BOY', text: "Hey! Up here! The river came up and I can't get down!" },
      { who: 'hero', mood: 'shout', text: 'How long have you been up there?' },
      { name: 'THE BOY', text: 'Since yesterday. I came up for duskwing eggs.' },
      { who: 'mage', mood: 'worried', text: 'Are you hurt?' },
      { name: 'THE BOY', text: "No. But there's a nest up here with two big ones in it, and they keep looking at me." },
      { who: 'hero', mood: 'neutral', text: 'Stay by the bell, away from the nest.' },
      { name: 'THE BOY', text: "My mum thinks I'm at my aunt's. Please hurry." },
      { who: 'mage', mood: 'determined', text: "We're coming! Just stay where you are!" },
    ],
    choices: [
      { label: 'Swim out for him', sub: '{hero} loses 90 HP. +30 gold. Choose a boon', fx: s => { RE.hurt(s, 'hero', 90); RE.gold(s, 30); }, boon: true,
        after: [
          { who: 'hero', mood: 'determined', text: "I'm coming across. When I get there, put your arms round my neck." },
          { name: 'THE BOY', text: "What if I slip? I can't swim." },
          { who: 'hero', mood: 'neutral', text: "I'll hold on to your legs. You just keep your chin up." },
          { say: "The water's cold enough to hurt. He swims the boy back on his shoulders, with the duskwings diving at them the whole way." },
          { name: 'THE BOY', text: "Here, it's all I've got. Don't tell my mum where I was." },
          { say: "He empties his pockets into Sophie's hands. It's thirty gold, saved up for something." },
        ], gain: '+30 gold  ·  {hero} -90 HP' },
      { label: 'Climb the outside', sub: 'Fight the nest at the top. +30 gold after', fight: { name: 'The bell tower nest', kinds: ['duskwing', 'duskwing'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll climb up the outside. Keep him talking." },
          { who: 'mage', mood: 'worried', text: "What do I say to him?" },
          { who: 'hero', mood: 'neutral', text: "Ask him something. He keeps looking back at those birds." },
          { who: 'mage', mood: 'flustered', text: "Hey, how old are you? No, don't show me! Hold on to the bell!" },
          { name: 'THE BOY', text: "Eleven! Look out, they're getting up!" },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE BOY', text: "You knocked it into the bell! I've never heard it that loud." },
            { say: 'They climb down with the boy between them. On the bank he gives Sophie all his money, thirty gold.' },
            { who: 'mage', mood: 'happy', text: "Are you sure? You must've been saving up for something." },
            { name: 'THE BOY', text: "A fishing rod. Mum'd make me give you the money anyway." },
          ], gain: '+30 gold' } },
    ],
  },

  // ---------------------------------------------------------------- act 2: Mistpine Hollow
  // The duelist (picked 2026-12-07): "like sanji from one piece". Gallant with girls, rude and competitive with the
  // boys, cooks, cocky but humble. Two of these come before he joins, so they're the hero and the mage alone.
  sap: {
    title: 'THE STICKY PINE', act: 2, when: s => RE.has(s, 'mage') && !RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'This tree smells like cake. Come smell it.' },
      { who: 'hero', mood: 'neutral', text: "That's sap. Don't touch it." },
      { who: 'mage', mood: 'surprised', text: "...I'm stuck." },
      { who: 'hero', mood: 'neutral', text: 'How stuck?' },
      { who: 'mage', mood: 'flustered', text: 'Both hands, and some of my hair.' },
    ],
    choices: [
      { label: 'Pull her off', sub: 'Sophie loses 40 HP', fx: s => { RE.hurt(s, 'mage', 40); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', text: 'On three. One.' },
          { who: 'mage', mood: 'hurt', text: 'Ow! You said three!' },
          { who: 'hero', mood: 'embarrassed', text: "I know, sorry. Hold still, you've still got some in your hair." },
          { say: 'She comes away with sap up to her elbows and a lump of amber about the size of an egg. The forge can use it.' },
        ], gain: '+1 material for the Forge  ·  Sophie -40 HP' },
      { label: 'Freeze the sap and snap it', sub: "+1 material. Cold hands: the next fight's timing windows are 15% smaller", fx: s => { RE.cold(s); RE.parts(s, 1); },
        after: [
          { who: 'mage', mood: 'casting', text: 'If it freezes, it should snap. I think.' },
          { who: 'hero', mood: 'worried', text: 'Watch your fingers.' },
          { say: 'The frozen sap breaks off clean. She keeps the biggest lump of amber for the forge.' },
        ], gain: '+1 material for the Forge  ·  Cold hands next fight' },
      { label: 'Wait for it to soften', sub: 'Everyone loses 10% of max HP to the cold', fx: s => { RE.all(s, -0.1); RE.bottle('honey'); },
        after: [
          { who: 'hero', mood: 'neutral', text: 'It goes soft when it warms up. We just wait.' },
          { who: 'mage', mood: 'worried', text: 'How long?' },
          { who: 'hero', mood: 'neutral', text: 'An hour, probably.' },
          { say: "It takes an hour, and they're both shivering by the end. She scrapes the soft sap into a jar to eat later." },
        ], gain: '+1 Honey  ·  Everyone -10% HP' },
    ],
  },

  lantern: {
    title: 'A LANTERN IN THE MIST', act: 2, when: s => RE.has(s, 'mage') && !RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a light in the trees. Is someone out there?" },
      { who: 'hero', mood: 'worried', text: "I can't see anybody. Call again, a bit louder." },
      { who: 'mage', mood: 'determined', text: "Hello! Can you hear me? We're out on the road!" },
      { who: 'hero', mood: 'neutral', text: "Behind me, Sophie. I think it heard you." },
    ],
    choices: [
      { label: 'Go and get it', sub: '50/50: +2 materials and the lantern (a keepsake: every ? stop on the map shows what it is), or {hero} loses 50 HP', odds: 0.5,
        win: { fx: s => { RE.parts(s, 2); RE.keep(s, 'kMistLantern'); },
          after: [
            { who: 'mage', mood: 'happy', text: "Oh, it's just a lantern on a hook." },
            { who: 'hero', mood: 'neutral', text: "The wick's still burning. Someone's been here." },
            { who: 'mage', mood: 'happy', text: "Let's take it with us. Maybe we'll catch up to them." },
            { say: 'Under the hook is an old pack, soaked through. The tools inside are still good.' },
          ], gain: '+2 materials for the Forge  ·  Keepsake: Mist Lantern' },
        lose: { fx: s => RE.hurt(s, 'hero', 50),
          after: [
            { who: 'hero', mood: 'hurt', text: "It moved. That's not a lantern." },
            { who: 'mage', mood: 'worried', text: "It's a moth! A huge one! Are you okay?" },
            { say: "The moth beats at him with its wings, then flies off into the mist, still glowing. He's covered in its dust." },
          ], gain: '{hero} -50 HP' } },
      { label: 'Keep to the path', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'worried', text: "I don't like leaving them out there if they're lost." },
          { who: 'hero', mood: 'neutral', text: "Keep calling as we go, then. They'll hear which way we're headed." },
          { say: 'Nobody comes. When they look back, the light is further off in the trees.' },
        ] },
    ],
  },

  goats: {
    title: 'THE LOST GOATS', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE GOATHERD', text: 'Have you seen my goats? White ones, nine of them. They ran off in the mist.' },
      { who: 'duelist', mood: 'neutral', text: 'How far can they get?' },
      { name: 'THE GOATHERD', text: "Far. There's a drop past the pines. If they go over it, that's my winter gone." },
      { who: 'hero', mood: 'neutral', text: "We can't even see our own feet out here." },
      { name: 'THE GOATHERD', text: "I'll pay you thirty-five. Please." },
      { who: 'duelist', mood: 'smirk', text: "I used to call the horses in back home. Goats can't be that much harder." },
    ],
    choices: [
      { label: 'Search the mist together', sub: 'Everyone loses 15% of max HP. +35 gold', fx: s => { RE.all(s, -0.15); RE.gold(s, 35); },
        after: [
          { who: 'mage', mood: 'happy', text: 'Found one! It was eating my bag.' },
          { who: 'duelist', mood: 'hurt', text: "Keep hold of the bag. I've got eight here and the last one's headed straight for you." },
          { who: 'hero', mood: 'hurt', text: "Don't let it round that side! There's a drop past the pines." },
          { say: 'By dark all nine are back in the pen. The goatherd counts them twice before she pays the thirty-five.' },
        ], gain: '+35 gold  ·  Everyone -15% HP' },
      { label: 'Let Simon call them', sub: '50/50: +35 gold, or Simon loses 60 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 35),
          after: [
            { who: 'duelist', mood: 'smirk', text: 'You keep it low and slow. Took me a whole summer to get that right.' },
            { who: 'hero', mood: 'surprised', text: "They're all just walking over to him." },
            { say: 'They follow him out of the mist in a line. The goatherd pays them and shuts the gate behind the last one.' },
          ], gain: '+35 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 60),
          after: [
            { who: 'duelist', mood: 'hurt', text: "Something's charging us. Is that one of hers?" },
            { who: 'mage', mood: 'worried', text: "That's the ram! Run!" },
            { say: 'The ram chases him around a pine three times before the goatherd whistles it off. The other goats come in on their own.' },
          ], gain: 'Simon -60 HP' } },
      { label: 'Wish her luck', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'THE GOATHERD', text: "Fine. I'll find them myself." },
          { who: 'duelist', mood: 'sad', text: "We could've helped her, you know." },
          { who: 'hero', mood: 'neutral', text: "I know. We'd have been out there looking for them after dark." },
          { say: 'They can hear her whistling out in the mist for a long time.' },
        ] },
    ],
  },

  frozenPond: {
    title: 'FISH UNDER THE ICE', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There are fish under the ice! Right there, look." },
      { who: 'duelist', mood: 'neutral', text: "Those are silverbacks. They're good eating if you cook them right." },
      { who: 'hero', mood: 'neutral', text: 'You cook?' },
      { who: 'duelist', mood: 'smirk', text: "I used to do the fish after the late show. Forty people some nights, all hungry at once." },
      { who: 'mage', mood: 'happy', text: "Would you make some for us? I've only ever had it dried." },
    ],
    choices: [
      { label: 'Cut a hole and fish', sub: '{hero} loses 30 HP. Everyone heals 35% of max HP', fx: s => { RE.hurt(s, 'hero', 30); RE.all(s, 0.35); },
        after: [
          { who: 'hero', mood: 'hurt', text: "Well, it's thin here. Can somebody help me get my leg out?" },
          { who: 'duelist', mood: 'neutral', text: "Hold on, you've got a fish wedged against your boot. Pass it up and take my hand." },
          { who: 'mage', mood: 'happy', text: 'This is so good. What did you put on it?' },
          { who: 'duelist', mood: 'smirk', text: 'Pine salt. You scrape it off the bark.' },
          { say: "He cooks them on a flat stone over a small fire. They eat until there's nothing left but bones." },
        ], gain: 'Everyone heals 35% of max HP  ·  {hero} -30 HP' },
      { label: 'Freeze one out for him', sub: 'Sophie starts the next fight with no Focus. Everyone heals 35% of max HP', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.35); },
        after: [
          { who: 'mage', mood: 'casting', text: 'If I freeze around one, we can lift it straight out.' },
          { who: 'duelist', mood: 'surprised', text: "Wait till it turns. There, that big one by your foot." },
          { say: 'He thaws it over the fire and cooks it with pine salt. They eat every bit.' },
        ], gain: 'Everyone heals 35% of max HP  ·  Sophie: no Focus next fight' },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'duelist', mood: 'bored', text: 'Dried bread again, then.' },
          { who: 'mage', mood: 'neutral', text: "I like it if you soak it a bit." },
          { who: 'duelist', mood: 'neutral', text: "In the morning, maybe. I'm still thinking about those fish." },
        ] },
    ],
  },

  armWrestle: {
    title: "THE WOODCUTTER'S STUMP", act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE WOODCUTTER', text: "Either of you want to wrestle me for that purse? Elbows on the stump. You win, forty gold. I win, you chop." },
      { who: 'duelist', mood: 'smirk', text: "Give me a go at him. I used to do this backstage for drinks." },
      { who: 'hero', mood: 'determined', text: "Hang on, I want a turn too." },
      { name: 'THE WOODCUTTER', text: "Take your pick. I've got enough wood for the pair of you." },
    ],
    choices: [
      { label: '{hero} goes', sub: '50/50: +40 gold, or {hero} loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'surprised', text: "That's it? His hand barely touched the stump." },
            { name: 'THE WOODCUTTER', text: "It touched. You won." },
            { who: 'duelist', mood: 'neutral', text: "Thought he had you till you shifted your elbow." },
            { say: 'The woodcutter pays the forty and shakes his hand.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'hero', 40),
          after: [
            { who: 'hero', mood: 'hurt', text: "My arm doesn't bend that way." },
            { name: 'THE WOODCUTTER', text: "Axe is by the shed." },
            { say: 'They chop his wood until sundown. He gives them supper after.' },
          ], gain: '{hero} -40 HP' } },
      { label: 'Simon goes', sub: '50/50: +40 gold, or Simon loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'duelist', mood: 'smirk', text: "That's the same turn I use to knock a sword out of somebody's hand." },
            { name: 'THE WOODCUTTER', text: "I felt it all the way up my shoulder. Here, forty." },
            { say: 'The woodcutter pays up and asks him to come back for another go.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 40),
          after: [
            { who: 'duelist', mood: 'hurt', text: "Okay, that was bad. He's just stronger than me." },
            { name: 'THE WOODCUTTER', text: 'Axe is by the shed.' },
            { say: 'They chop his wood until sundown. Simon does his share left-handed.' },
          ], gain: 'Simon -40 HP' } },
      { label: 'Chop his wood for pay', sub: 'Everyone starts the next fight with 1 less Focus. +20 gold', fx: s => { RE.next(s, 'all', { startFocus: -1 }); RE.gold(s, 20); },
        after: [
          { name: 'THE WOODCUTTER', text: "You know, if you'd rather skip the wrestling, I'll pay twenty for the wood." },
          { who: 'duelist', mood: 'bored', text: "I'll split it. Can somebody carry it round the back?" },
          { who: 'mage', mood: 'determined', text: "I'll do it! Where do you want it stacked?" },
          { say: 'She stacks the logs crooked, and Simon fixes every pile without saying anything. They leave tired, with twenty gold.' },
        ], gain: '+20 gold  ·  Everyone: -1 Focus next fight' },
    ],
  },

  toll: {
    title: 'THE TOLL ROPE', act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE TOLL SISTERS', text: "Road's closed. Thirty gold to pass." },
      { who: 'hero', mood: 'neutral', text: "What's the thirty for? All I can see is a rope." },
      { name: 'THE TOLL SISTERS', text: "It's our rope. We cleared this road after the rockslide. Nobody else did." },
      { who: 'duelist', mood: 'neutral', text: "That explains the blisters. How far did you clear it?" },
      { name: 'THE TOLL SISTERS', text: "All the way to the fork. Pay up and I'll tell you which side the wolves are on." },
    ],
    choices: [
      { label: 'Pay the toll', sub: '-30 gold. Everyone starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -30); RE.next(s, 'all', { startFocus: 2 }); }, need: s => s.gold >= 30,
        after: [
          { name: 'THE TOLL SISTERS', text: 'Stay off the left path. Take the shortcut by the split rock.' },
          { who: 'duelist', mood: 'bow', text: 'Thank you. And thanks for clearing the road.' },
          { say: "The shortcut saves them half a day, and they don't see a single wolf." },
        ], gain: '-30 gold  ·  Everyone: +2 Focus next fight' },
      { label: 'Step over the rope', sub: 'Fight the toll keepers’ wolves', fight: { name: 'The toll rope', kinds: ['fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'neutral', text: "I'm stepping over it." },
          { name: 'THE TOLL SISTERS', text: 'Dogs!' },
          { who: 'hero', mood: 'surprised', text: "Those aren't dogs." },
          { who: 'duelist', mood: 'cold', text: "They're wolves. Stay behind me." },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE TOLL SISTERS', text: 'All right! All right, you can use the road.' },
            { say: 'The sisters leave thirty gold on the rope post and go back up the hill. They take the rope with them.' },
          ], gain: '+30 gold' } },
    ],
  },

  // (the long one of act 2)
  cottage: {
    title: 'THE COTTAGE IN THE SNOW', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a cottage, with smoke. Someone lives all the way out here?" },
      { name: 'THE OLD WOMAN', text: 'Stay where you are! There are wolves about.' },
      { who: 'hero', mood: 'neutral', text: "We'll stay by the gate. Are you all right in there?" },
      { name: 'THE OLD WOMAN', text: "Three nights they've been at my door. I'm out of wood and I can't get to the pile." },
      { who: 'duelist', mood: 'neutral', text: "How many have you seen together?" },
      { name: 'THE OLD WOMAN', text: 'Three. A big gray one leads them.' },
      { who: 'mage', mood: 'worried', text: 'Where are they now?' },
      { name: 'THE OLD WOMAN', text: 'Behind you, dear.' },
      { who: 'duelist', mood: 'cold', text: "We'll keep them away from the door. Get that bolt across!" },
    ],
    choices: [
      { label: 'Stand at her door', sub: 'Fight the pack. +40 gold and +2 materials after', fight: { name: 'The cottage door', kinds: ['fogfang', 'fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'determined', text: 'Three of them, so one each.' },
          { who: 'duelist', mood: 'smirk', text: "I'll take the gray one." },
          { who: 'mage', mood: 'determined', text: "I've got the left one!" },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD WOMAN', text: "Come in, and take your boots off. You'll eat before you go." },
            { who: 'duelist', mood: 'neutral', text: "Would you mind if I cooked? My hands are freezing. I'd love to get near that stove." },
            { say: 'He makes stew out of almost nothing. She tells them about her husband, who built the cottage, and Sophie listens to all of it.' },
            { say: "In the morning she pays them, and gives them his old tools from the shed." },
          ], gain: '+40 gold  ·  +2 materials for the Forge' } },
      { label: 'Chop her wood and stay the night', sub: 'Everyone loses 20% of max HP to the cold. Rests heal 10% more', fx: s => { RE.all(s, -0.2); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'hero', mood: 'neutral', text: "If we keep the fire going all night, they won't come near it." },
          { who: 'duelist', mood: 'neutral', text: "Let's get enough wood inside first. I'll keep it going till morning." },
          { say: 'They chop wood in the snow until their hands go numb. The wolves watch from the trees and never come close.' },
          { name: 'THE OLD WOMAN', text: 'Stack it like that, close in to the fire. Do that and you’ll sleep warm wherever you go.' },
          { who: 'mage', mood: 'happy', text: "Close to the fire. Got it. I've been leaving mine out in the snow." },
        ], gain: 'Rests heal 10% more  ·  Everyone -20% HP' },
    ],
  },

  // ---------------------------------------------------------------- act 3: Hollowdeep
  // The mine. The archer and healer join at its door (the act's second stop), so every one of these has them.
  // Archer (picked 2026-12-07): wild and loud, an excitable outdoorsy kid, big reactions, jumps in first.
  // Healer (picked 2026-12-07): gentle and soft, quiet, kind, nervous about fights, worries out loud.
  // (2026-12-10 rewrite: the archer talks blunt and short but in whole sentences; the healer is bossy in a caring way)
  cart: {
    title: 'THE RUNAWAY CART', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'surprised', text: "There's a cart coming down the rails." },
      { who: 'healer', mood: 'worried', text: 'Is anyone in it?' },
      { who: 'archer', mood: 'neutral', text: "Just ore. Listen to those wheels. It's picking up speed." },
      { who: 'mage', mood: 'surprised', text: "It's going our way, isn't it?" },
      { who: 'archer', mood: 'grin', text: "Yeah. We could jump in as it goes past." },
    ],
    choices: [
      { label: 'Jump in', sub: '50/50: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'archer', mood: 'laughing', text: 'Again!' },
            { who: 'hero', mood: 'neutral', text: "Give me a minute. My knees are still going." },
            { say: 'The cart runs out of hill and stops against a pile of sacks. Some of the ore in it is silver.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { say: 'The cart tips over at the bottom and throws them all into a heap of sacks.' },
            { who: 'healer', mood: 'stern', text: "Tess? Can you hear me? Don't move just yet." },
            { who: 'archer', mood: 'hurt', text: "I can hear you. You're sitting on my coat." },
            { who: 'healer', mood: 'stern', text: "Oh. Sorry. Here, take my hand." },
          ], gain: 'Everyone -15% HP' } },
      { label: 'Stop it', sub: '{hero} loses 50 HP. +2 materials', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 2); },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll stop it." },
          { who: 'hero', mood: 'hurt', text: "I'm going backwards." },
          { who: 'duelist', mood: 'neutral', text: 'Plant your feet wide and lean into it. Like this.' },
          { say: 'Between them they stop it a step from the drop. Some of the ore is good enough for the forge.' },
        ], gain: '+2 materials for the Forge  ·  {hero} -50 HP' },
      { label: 'Let it go by', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', text: "We could have made that." },
          { who: 'healer', mood: 'neutral', text: "I know. I wanted to see where the rails ended first." },
        ] },
    ],
  },

  canary: {
    title: 'THE LITTLE YELLOW BIRD', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a bird in a cage down here. Why would anyone bring a bird into a mine?" },
      { who: 'archer', mood: 'neutral', text: 'Miners do. If the air goes bad, it stops singing.' },
      { who: 'healer', mood: 'worried', text: "How long's it been singing like that? Its water's almost gone." },
      { who: 'archer', mood: 'grin', text: "Give it some of mine. As long as we can hear it, we've got time to look round." },
    ],
    choices: [
      { label: 'Take the bird with you', sub: 'A keepsake: in each fight, the bird sings before the first enemy attack. You get double the time to block it', fx: s => RE.keep(s, 'kCanary'),
        after: [
          { who: 'healer', mood: 'smile', text: 'Come on, then. You can ride with me.' },
          { who: 'mage', mood: 'happy', text: "It's singing louder!" },
          { say: 'Celestia carries the cage and sings back to it under her breath.' },
        ], gain: 'Keepsake: Canary' },
      { label: 'Go down the tunnel', sub: '50/50: +3 materials, or everyone loses 20% of max HP', odds: 0.5,
        win: { fx: s => RE.parts(s, 3),
          after: [
            { who: 'archer', mood: 'laughing', text: 'They left half a dig down here. Look at all this.' },
            { who: 'healer', mood: 'stern', text: 'Fill your bags and come back. And keep listening for the bird.' },
            { say: 'It sings the whole time. They come back up with full packs and soot on their faces.' },
          ], gain: '+3 materials for the Forge' },
        lose: { fx: s => RE.all(s, -0.2),
          after: [
            { who: 'mage', mood: 'worried', text: 'Is it hard to breathe, or is it just me?' },
            { who: 'healer', mood: 'stern', text: 'Everyone out, right now.' },
            { say: "Back at the cage, the bird has stopped singing. It starts again once they're all sitting next to it, coughing." },
          ], gain: 'Everyone -20% HP' } },
      { label: 'Open the cage', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'grin', text: 'Go on, get out.' },
          { who: 'hero', mood: 'neutral', text: 'It went down the tunnel.' },
          { who: 'archer', mood: 'neutral', text: "It'll find its way up. They always do." },
        ] },
    ],
  },

  mushrooms: {
    title: 'THE GLOWING MUSHROOMS', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: "Those are glow caps. I'm eating one." },
      { who: 'healer', mood: 'stern', text: "Which ones? Let me see the underside." },
      { who: 'archer', mood: 'sulking', text: "I know what I'm picking. We used to go out for these after it rained." },
      { who: 'healer', mood: 'stern', text: "I believe you. I want to see if they've got spots underneath." },
      { who: 'mage', mood: 'surprised', text: "Tess, turn it over. I want to see what the spots look like." },
    ],
    choices: [
      { label: 'Let her eat one', sub: '50/50: Tess +3 Focus next fight, or Tess -60 HP', odds: 0.5,
        win: { fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', text: 'I feel great. I can hear everything.' },
            { who: 'healer', mood: 'worried', text: 'Your eyes are really big. Is that normal?' },
            { say: 'She runs ahead of everyone for an hour.' },
          ], gain: 'Tess: +3 Focus next fight' },
        lose: { fx: s => RE.hurt(s, 'archer', 60),
          after: [
            { who: 'archer', mood: 'hurt', text: 'That was a bad one. That was a really bad one.' },
            { who: 'healer', mood: 'healing', text: 'Sit down and breathe. Drink this.' },
            { say: 'Celestia stays with her until she can stand.' },
          ], gain: 'Tess -60 HP' } },
      { label: 'Let Celestia pick some', sub: 'Everyone heals 20% of max HP. Celestia starts the next fight with no Focus', fx: s => { RE.all(s, 0.2); RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); },
        after: [
          { who: 'healer', mood: 'neutral', text: "These are the ones you want. White all the way under the cap." },
          { who: 'hero', mood: 'neutral', text: "How come you know so much about them?" },
          { who: 'healer', mood: 'amused', text: "I picked the wrong ones once. After that the Abbey cook took me with her every time she went out." },
          { say: 'She sorts them for a long time and boils the good ones into a broth for everyone.' },
        ], gain: 'Everyone heals 20% of max HP  ·  Celestia: no Focus next fight' },
      { label: 'Keep walking', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', text: "That's a waste of good caps." },
        ] },
    ],
  },

  lampOil: {
    title: 'THE LAMP SELLER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE LAMP SELLER', text: "Lamp oil, twenty a flask. There's no light at all in the deep tunnels." },
      { who: 'mage', mood: 'surprised', text: "Twenty? We need enough for two lamps." },
      { name: 'THE LAMP SELLER', text: 'I carry it down four hundred steps. If you want it cheaper, carry it yourself.' },
      { who: 'duelist', mood: 'smirk', text: "Two lamps, four hundred steps... let me talk to her." },
    ],
    choices: [
      { label: 'Buy a flask', sub: '-20 gold. Everyone starts the next fight with 1 more Focus', fx: s => { RE.gold(s, -20); RE.next(s, 'all', { startFocus: 1 }); }, need: s => s.gold >= 20,
        after: [
          { name: 'THE LAMP SELLER', text: 'Keep the wick short. It burns longer.' },
          { who: 'mage', mood: 'happy', text: 'Oh, I can see everyone now.' },
          { say: "With the lamps turned up, they can see each turn in the tunnel before they get to it." },
        ], gain: '-20 gold  ·  Everyone: +1 Focus next fight' },
      { label: 'Let Simon haggle', sub: '50/50: everyone +2 Focus next fight, or -40 gold', odds: 0.5,
        win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
          after: [
            { who: 'duelist', mood: 'neutral', text: "Two flasks for twenty, and we tell everyone up top where to find you." },
            { name: 'THE LAMP SELLER', text: "...Fine. Take two. Nobody's come down in weeks." },
            { who: 'archer', mood: 'surprised', text: 'That actually worked?' },
            { say: 'They walk the next mile with both lamps burning.' },
          ], gain: 'Everyone: +2 Focus next fight' },
        lose: { fx: s => RE.gold(s, -40),
          after: [
            { who: 'duelist', mood: 'neutral', text: "Fifteen? We're going to have to make those four hundred steps back up." },
            { name: 'THE LAMP SELLER', text: "You're welcome to make them now. It's forty a flask if you want me to open the crate again." },
            { who: 'hero', mood: 'worried', text: "Wait, you just said twenty!" },
            { name: 'THE LAMP SELLER', text: "Twenty if you buy it when I offer. Forty if you make me unpack twice." },
            { who: 'duelist', mood: 'sad', text: "I'll pay it. Sorry, I thought she'd come down a bit." },
            { say: 'They pay the forty. The flask lasts them the rest of the mine.' },
          ], gain: '-40 gold' } },
      { label: 'Walk on in the dark', sub: 'Nothing lost',
        after: [
          { name: 'THE LAMP SELLER', text: 'Your choice. It only gets darker from here.' },
          { who: 'hero', mood: 'neutral', text: "We'll manage." },
        ] },
    ],
  },

  echo: {
    title: 'THE BIG ECHO', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: 'This cave is huge. Hello!' },
      { who: 'healer', mood: 'stern', text: "Don't yell in caves." },
      { who: 'archer', mood: 'laughing', text: "Shh, listen. There's a second echo way back there. Hello!" },
      { who: 'mage', mood: 'worried', text: "That last one kept going after you stopped." },
      { who: 'hero', mood: 'worried', text: "That's getting closer. Back away from the tunnel." },
    ],
    choices: [
      { label: 'See what answered', sub: 'Fight what lives in the cave. +30 gold after', fight: { name: 'The big echo', kinds: ['moth', 'rockjaw'] },
        after: [
          { who: 'archer', mood: 'aiming', text: "I woke it up, so the first shot's mine." },
          { who: 'healer', mood: 'stern', text: 'Stay where I can reach you.' },
        ],
        won: { gold: 30,
          after: [
            { who: 'archer', mood: 'cocky', text: "You all right? I thought it was going for me." },
            { who: 'healer', mood: 'tired', text: "So did I. Give me a minute." },
            { say: 'Its nest is full of things it took from miners, mostly coins. They split them by the light of Sophie’s spell.' },
          ], gain: '+30 gold' } },
      { label: 'Hush her and sneak past', sub: 'Tess starts the next fight with 1 less Focus (she sulks)', fx: s => RE.next(s, 'archer', { startFocus: -1 }),
        after: [
          { who: 'archer', mood: 'sulking', text: "Fine. I'll be quiet." },
          { who: 'healer', mood: 'smile', text: 'Thank you.' },
          { say: "They sneak past on their toes. She doesn't say a word for an hour." },
        ], gain: 'Tess: -1 Focus next fight' },
    ],
  },

  rooftop: {
    title: 'THE COIN IN THE ROOF', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'cocky', text: "There's a coin stuck up in the rock. I can knock it down from here." },
      { who: 'duelist', mood: 'neutral', text: "You'd have to catch the very edge of it. I don't think you can." },
      { who: 'archer', mood: 'cocky', text: 'Bet me.' },
      { who: 'healer', mood: 'worried', text: "Hear that grit coming down? The roof's cracked right by that coin." },
      { who: 'hero', mood: 'neutral', text: "How about twenty, Simon? I think she can do it." },
    ],
    choices: [
      { label: 'Bet on Tess', sub: '50/50: +30 gold, or -20 gold', odds: 0.5, need: s => s.gold >= 20,
        win: { fx: s => RE.gold(s, 30),
          after: [
            { who: 'archer', mood: 'laughing', text: "There's your coin. Where's the twenty?" },
            { who: 'duelist', mood: 'surprised', text: 'Okay, that was a really good shot.' },
            { say: 'The coin comes down with a few others that were stuck behind it. {hero} keeps his winnings.' },
          ], gain: '+30 gold' },
        lose: { fx: s => RE.gold(s, -20),
          after: [
            { who: 'archer', mood: 'surprised', text: 'It moved. I swear the coin moved.' },
            { who: 'duelist', mood: 'neutral', text: "I was watching it the whole time. That's twenty you owe me." },
            { who: 'healer', mood: 'worried', text: "I felt that come down the back of my neck. Can we go?" },
            { say: 'Her arrow is still stuck up in the rock when they leave.' },
          ], gain: '-20 gold' } },
      { label: 'Talk them out of it', sub: 'Nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "Nobody's shooting the roof." },
          { who: 'archer', mood: 'sulking', text: 'I would have hit it.' },
          { who: 'healer', mood: 'smile', text: "I know. It's what else you'd have brought down that worries me." },
        ] },
    ],
  },

  // (the long one of act 3)
  oldMiner: {
    title: 'THE LAST MINER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'mage'),
    talk: [
      { name: 'THE OLD MINER', text: "Who's there? If you're a crawler, I'm warning you, I bite back." },
      { who: 'hero', mood: 'neutral', text: "We're not crawlers." },
      { name: 'THE OLD MINER', text: "Huh, people. I haven't seen people down here in a month." },
      { who: 'healer', mood: 'worried', text: "A month? Why did the others leave? And what happened to your arm?" },
      { name: 'THE OLD MINER', text: "Crawlers. One caught me while I was asleep. The rest of the crew left after that." },
      { who: 'archer', mood: 'neutral', text: 'How many crawlers are there?' },
      { name: 'THE OLD MINER', text: "Too many to count. They come up the east shaft every night. I haven't slept in a week." },
      { who: 'mage', mood: 'determined', text: "You haven't slept in a week? Let us take tonight." },
      { name: 'THE OLD MINER', text: 'You would? What do you want for it?' },
      { who: 'healer', mood: 'stern', text: "Let me clean that bite before it gets any worse." },
      { name: 'THE OLD MINER', text: "Here. Wait, can you hear that? They're early." },
    ],
    choices: [
      { label: 'Hold the east shaft', sub: 'Fight the crawlers. +40 gold and +2 materials after', fight: { name: 'The east shaft', kinds: ['moth', 'crawler', 'crawler'] },
        after: [
          { who: 'archer', mood: 'aiming', text: "There. Can you see them crossing the far wall?" },
          { who: 'healer', mood: 'stern', text: "I can see the front ones. How far back do they go?" },
          { who: 'hero', mood: 'determined', text: "Doesn't matter. We'll hold them at the shaft." },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD MINER', text: "Hear that? Nothing. I can't remember the last time it was this quiet." },
            { say: 'He gives them the silver from his last dig, and shows Celestia the knot he ties his lamp off with.' },
            { who: 'healer', mood: 'smile', text: "He'll sleep tonight." },
          ], gain: '+40 gold  ·  +2 materials for the Forge' } },
      { label: 'Walk him up to daylight', sub: '+1 Potion. Everyone starts the next fight with 1 less Focus', fx: s => { RE.bottle('potion'); RE.next(s, 'all', { startFocus: -1 }); },
        after: [
          { name: 'THE OLD MINER', text: "Outside? I suppose I could go up for a look. Is it still light?" },
          { who: 'mage', mood: 'happy', text: 'The sun was out when we came down.' },
          { say: "It's a long climb. At the top he stands in the sun with his eyes shut, and nobody hurries him." },
          { name: 'THE OLD MINER', text: 'Take this. My wife made them. She always said I’d need one.' },
        ], gain: '+1 Potion  ·  Everyone: -1 Focus next fight' },
    ],
  },

  // ---------------------------------------------------------------- act 3: Sable (plan 21)
  // The optional boss. A crossroads, two swords in the road, and she waits. She never starts it. Built for the whole
  // party at level 9 (act 3's usual level is 7). A loss ends the event, not the run: everyone keeps the damage.
  // (v0.65.0) played as a scene (js/crossroads.js): they hide behind an ore cart and watch her practise, the archer
  // knows her, she turns round, and the choice comes up over the scene as it plays. The talk and the lines before the fight are the scene's; what comes after is said here.
  sable: {
    title: 'THE CROSSROADS', act: 3, scene: 'crossroads', when: s => (s.party || []).length >= 4 && (!Bank.story.sableMet || makeRng((s.seed * 4271 + 9) >>> 0)() < SABLE_CHANCE),          // (2026-12-07) the user: the first act 3 always has her, then it's a chance
    talk: [],
    choices: [
      { label: 'Confront her', go: 'confront',
        fight: { name: 'Sable', kinds: ['sable'], kind: 'elite' },
        won: { fx: s => sableSpoils(s),
          after: [
            { name: 'SABLE', text: '...Good. That was good.' },
            { who: 'hero', mood: 'half', text: "Five of us, and we're all still standing." },
            { name: 'SABLE', text: "Keep the sword. I'll make another." },
            { who: 'duelist', mood: 'surprised', text: 'Wait, for me?' },
            { name: 'SABLE', text: 'You dodge well. Not well enough yet.' },
            { say: 'She walks back down the road she came by. Nobody follows her.' },
            { who: 'healer', mood: 'tired', text: 'Sit down, all of you. Let me look at you.' },
          ], gain: s => sableGain(s) },
        lost: {
          after: [
            { name: 'SABLE', text: 'Not yet. Come back stronger.' },
            { who: 'mage', mood: 'hurt', text: 'Everything hurts.' },
            { who: 'archer', mood: 'hurt', text: 'She was holding back. I saw it.' },
            { say: 'When they look up, the crossroads is empty. Two cuts in the road show where her swords stood.' },
            { who: 'healer', mood: 'tired', text: "Don't try to get up yet. I've got you, all of you." },
          ], gain: 'Nothing gained. Everyone is left badly hurt' } },
      { label: 'Go around', go: 'around' },
    ],
  },
};

// ---------------------------------------------------------------- (v0.84.0) events for anywhere, each area, area 2's acts
// The user (2026-12-09): "develop some more random events with more unique rewards, act specific, area specific,
// general ones". any: on any act's road; area: either act of that area; act: that act only. Their rewards are the
// rarer kinds: keepsakes (boons only events give), the map's ? stops shown, a piece tempered, an ultimate filled,
// bond points, a relic.
Object.assign(ROAD_EVENTS, {
  // ---- anywhere
  mapCase: {
    title: 'THE MAP CASE', any: true, when: s => RE.has(s, 'mage') && RE.unknowns(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a leather tube in the ditch. Is that a map case?" },
      { who: 'hero', mood: 'neutral', text: "Looks like it. The strap's snapped." },
      { who: 'mage', mood: 'worried', text: "There might be a name inside the flap." },
      { who: 'hero', mood: 'neutral', text: "Have a look. I'll keep an eye out for whoever dropped it." },
    ],
    choices: [
      { label: 'Read the map', sub: 'The ? stops on this map show what they are', fx: s => RE.reveal(s),
        after: [
          { who: 'mage', mood: 'surprised', text: "Someone marked every stop on this road. In really tiny writing." },
          { who: 'hero', mood: 'neutral', text: "Wait, that's where we are. There's the bend we just came round." },
          { say: 'They hold the old map up against their own. The marks line up.' },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Keep the case', sub: "+35 gold. It's good leather", fx: s => RE.gold(s, 35),
        after: [
          { who: 'hero', mood: 'neutral', text: "This is good leather. It's worth thirty-five gold in town." },
          { who: 'mage', mood: 'pout', text: "You didn't even look at the map." },
          { who: 'hero', mood: 'neutral', text: "Leave it by the road, in case they come looking." },
          { say: 'He leaves the map on a fence post and keeps the case.' },
        ], gain: '+35 gold' },
    ],
  },

  roadStone: {
    title: 'THE STONE WITH A HOLE', any: true, when: s => RE.has(s, 'mage') && !Run.owns('kRoadStone'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'Look, a stone with a hole right through it. My aunt says those are lucky.' },
      { who: 'hero', mood: 'neutral', text: 'Lucky how?' },
      { who: 'mage', mood: 'neutral', text: "Well, she carried hers everywhere and she once fell off a roof without breaking anything." },
      { who: 'hero', mood: 'neutral', text: 'And if you look through the hole?' },
      { who: 'mage', mood: 'worried', text: "I used to ask her that. She'd always tell me to go find one of my own." },
    ],
    choices: [
      { label: 'Keep it', sub: "A keepsake: once each fight, a hit that would take more than a quarter of someone's HP is stopped", fx: s => RE.keep(s, 'kRoadStone'),
        after: [
          { who: 'hero', mood: 'neutral', text: "I'll carry it." },
          { say: 'He ties it to his belt with a bit of string. It knocks against his sword with every step.' },
        ], gain: 'Keepsake: Road Stone' },
      { label: 'Look through the hole', sub: '50/50: everyone heals 25% of max HP, or {hero} loses 30 HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.25),
          after: [
            { who: 'mage', mood: 'surprised', text: 'Well? What do you see?' },
            { who: 'hero', mood: 'neutral', text: 'Just you, and the road.' },
            { who: 'mage', mood: 'happy', text: "Oh. Let me see if it works the other way round." },
            { say: 'They sit by the stone for a while before they walk on.' },
          ], gain: 'Everyone heals 25% of max HP' },
        lose: { fx: s => RE.hurt(s, 'hero', 30),
          after: [
            { who: 'hero', mood: 'hurt', text: 'Something flew in my eye.' },
            { who: 'mage', mood: 'worried', text: 'Hold still, let me see.' },
            { say: "It's a beetle, and it bites him twice before she gets it out." },
          ], gain: '{hero} -30 HP' } },
    ],
  },

  bundle: {
    title: 'THE WRAPPED BUNDLE', any: true, when: s => RE.has(s, 'mage') && s.gold >= 25,
    talk: [
      { name: 'THE TRADER', text: "Fifty for the parcel. It stays wrapped till you've paid." },
      { who: 'mage', mood: 'surprised', text: "Could you at least tell us what's in it?" },
      { name: 'THE TRADER', text: "All I'll tell you is I need it gone today, before anybody comes looking." },
      { who: 'hero', mood: 'neutral', text: "Here, let me feel the weight. There's metal in there." },
      { name: 'THE TRADER', text: "That's as much of a look as you get. Fifty?" },
    ],
    choices: [
      { label: 'Buy it', sub: '-50 gold. Something rare for the Forge', need: s => s.gold >= 50, fx: s => { RE.gold(s, -50); RE.rare(s); },
        after: [
          { who: 'mage', mood: 'worried', text: "He's gone already. You don't think somebody's going to come looking for us, do you?" },
          { say: 'Inside, rolled up in an old shirt, is something worth a lot more than fifty gold. The trader is already gone.' },
        ], gain: s => '-50 gold  ·  ' + s.rareGot },
      { label: 'Haggle', sub: '50/50: it costs 25 gold, or the trader walks off', odds: 0.5,
        win: { fx: s => { RE.gold(s, -25); RE.rare(s); },
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty-five.' },
            { name: 'THE TRADER', text: 'Forty.' },
            { who: 'hero', mood: 'neutral', text: 'Twenty-five. You said you need it gone today.' },
            { name: 'THE TRADER', text: '...Fine. Take it.' },
            { say: 'He takes the coins and is gone up the road before they even open it.' },
          ], gain: s => '-25 gold  ·  ' + s.rareGot },
        lose: {
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty.' },
            { name: 'THE TRADER', text: "Then I'll find someone else." },
            { say: 'He puts the bundle on his shoulder and walks off.' },
          ], gain: 'Nothing gained' } },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'THE TRADER', text: 'Your loss.' },
          { who: 'mage', mood: 'worried', text: 'Do you think it was stolen?' },
          { who: 'hero', mood: 'neutral', text: 'Probably.' },
        ] },
    ],
  },

  smithKids: {
    title: "THE SMITH'S KIDS", any: true, when: s => RE.has(s, 'mage'),
    talk: [
      { name: 'A KID', text: 'Is that a real sword? Can we see it?' },
      { who: 'hero', mood: 'neutral', text: "Don't touch the edge." },
      { name: 'A KID', text: "It's all chipped. Our dad's a smith, he could fix that." },
      { who: 'mage', mood: 'happy', text: "Do you think he'd do it now? We've got a long walk ahead." },
      { name: 'A KID', text: 'If you show us a move first. A real one.' },
    ],
    choices: [
      { label: 'Show them a move', sub: '{hero} loses 20 HP. One equipped piece is tempered +1 for this run', fx: s => { RE.hurt(s, 'hero', 20); RE.temper(s); },
        after: [
          { say: 'He shows them a spinning cut. On the fourth try he lands on his back.' },
          { name: 'A KID', text: 'Again!' },
          { say: 'Their dad comes out to watch and works on their gear while the kids beg for more.' },
        ], gain: s => '{hero} -20 HP  ·  ' + s.temperGot },
      { label: 'Let Sophie show a spell', sub: '50/50: one equipped piece tempered +1, or Sophie loses 40 HP', odds: 0.5,
        win: { fx: s => RE.temper(s),
          after: [
            { who: 'mage', mood: 'casting', text: 'Okay, one little snowflake. A really small one.' },
            { name: 'A KID', text: 'Bigger!' },
            { say: 'Their dad comes out to see the snow, and works on their gear while he watches.' },
          ], gain: s => s.temperGot },
        lose: { fx: s => RE.hurt(s, 'mage', 40),
          after: [
            { who: 'mage', mood: 'flustered', text: 'That was supposed to be smaller.' },
            { name: 'A KID', text: "Our roof's frozen." },
            { say: 'She spends the afternoon up on the roof thawing it, and falls off once.' },
          ], gain: 'Sophie -40 HP' } },
      { label: 'Not today', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'A KID', text: "You can't do any moves. I knew it." },
          { who: 'hero', mood: 'neutral', text: 'Another day.' },
          { say: 'They follow him to the edge of the village, asking the whole way.' },
        ] },
    ],
  },

  // ---- area 1
  emberFall: {
    title: 'EMBERS FROM THE SKY', area: 1, when: s => RE.has(s, 'mage') && !Run.owns('kBottledEmber'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "I thought that was snow till it landed on my wrist." },
      { who: 'hero', mood: 'neutral', text: "Those are embers, from the hole." },
      { who: 'mage', mood: 'worried', text: "There's one caught in my hair! Can you get it out?" },
      { who: 'hero', mood: 'neutral', text: "Got it. Keep your hood up." },
      { who: 'mage', mood: 'determined', text: "Okay, so, if I held a jar out instead, could I catch one?" },
    ],
    choices: [
      { label: 'Catch one in a jar', sub: "Sophie loses 40 HP. A keepsake: in boss fights, everyone's ultimate starts full", fx: s => { RE.hurt(s, 'mage', 40); RE.keep(s, 'kBottledEmber'); },
        after: [
          { who: 'mage', mood: 'hurt', text: "Got it! Ow. It's in." },
          { who: 'hero', mood: 'worried', text: 'Show me your hand.' },
          { say: 'The ember sits at the bottom of the jar and glows all night. She checks on it every hour.' },
        ], gain: 'Sophie -40 HP  ·  Keepsake: Bottled Ember' },
      { label: 'Sweep them up', sub: '+30 embers for the Forge. Everyone loses 10% of max HP', fx: s => { RE.embers(s, 30); RE.all(s, -0.1); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Twenty-nine, thirty. Ow, these are hot.' },
          { who: 'mage', mood: 'worried', text: 'Your gloves are smoking.' },
          { say: 'They get thirty into a pot for the forge before the embers stop falling.' },
        ], gain: '+30 embers  ·  Everyone -10% HP' },
      { label: 'Get under cover', sub: 'Nothing gained, nothing lost',
        after: [{ say: 'They wait under a ledge until it stops. The road smokes for an hour after.' }] },
    ],
  },

  castShell: {
    title: 'THE EMPTY SHELL', area: 1, when: s => RE.has(s, 'mage') && !!Bank.story.beatShell,
    talk: [
      { who: 'mage', mood: 'surprised', text: "That's a Shell Beast. Nobody move." },
      { who: 'hero', mood: 'neutral', text: "It's empty." },
      { who: 'mage', mood: 'neutral', text: "Look at the split down the back. Did it crawl out through there?" },
      { who: 'hero', mood: 'neutral', text: "Yeah, there's a trail here." },
      { who: 'mage', mood: 'worried', text: "That trail's wider than the shell. How much bigger did it get?" },
    ],
    choices: [
      { label: 'Break off a plate', sub: '+2 Tide Plates for the Forge. {hero} loses 40 HP', fx: s => { RE.mat(s, 'tidePlate', 2); RE.hurt(s, 'hero', 40); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'The edge is still sharp.' },
          { who: 'mage', mood: 'worried', text: "You're bleeding. Let me wrap it." },
          { say: 'The plate comes off with a crack and breaks in two. Both pieces are good for the forge.' },
        ], gain: '+2 Tide Plates  ·  {hero} -40 HP' },
      { label: 'Rest inside it', sub: 'Everyone heals 35% of max HP', fx: s => RE.all(s, 0.35),
        after: [
          { who: 'mage', mood: 'happy', text: "It's warm in here. It smells like the sea." },
          { say: 'They sleep for an hour inside the shell, out of the wind.' },
        ], gain: 'Everyone heals 35% of max HP' },
    ],
  },

  // ---- area 2 (all five walk it)
  buried: {
    title: 'THE BURIED CARAVAN', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'archer', mood: 'neutral', text: "There's a wagon wheel under the ash." },
      { who: 'duelist', mood: 'neutral', text: "I'll dig." },
      { who: 'healer', mood: 'stern', text: 'Not without gloves. The ash is still hot under the top.' },
      { who: 'mage', mood: 'worried', text: 'Could there be people under there?' },
      { who: 'archer', mood: 'neutral', text: "Anyone who got out is long gone. Look at the wheel rims. They're rusted through." },
    ],
    choices: [
      { label: 'Dig them out', sub: 'Everyone loses 15% of max HP. +40 gold and +3 materials', fx: s => { RE.all(s, -0.15); RE.gold(s, 40); RE.parts(s, 3); },
        after: [
          { who: 'duelist', mood: 'hurt', text: "Give me a hand with this end. I can't straighten up." },
          { who: 'healer', mood: 'teasing', text: "Put it down a second. I'll get my shoulder under it." },
          { say: "Under the ash are crates of old coins and tools, packed by someone careful. By the end everyone's hands are burnt raw." },
        ], gain: '+40 gold  ·  +3 materials  ·  Everyone -15% HP' },
      { label: 'Read their tracks', sub: 'The ? stops on this map show what they are', need: s => RE.unknowns(s), needSay: 'No ? stops left on this map', fx: s => RE.reveal(s),
        after: [
          { who: 'archer', mood: 'neutral', text: "The wagons came down that slope. See where they turned?" },
          { who: 'mage', mood: 'surprised', text: "Where? I lose them as soon as they get to the rocks." },
          { who: 'archer', mood: 'neutral', text: "Look for two ruts the same distance apart. Here, I'll draw it for you." },
          { say: 'She draws the road ahead in the ash with an arrow, every turn of it.' },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Let them rest', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'healer', mood: 'neutral', text: 'Leave them be. Come on.' }] },
    ],
  },

  glassField: {
    title: 'THE GLASS FIELD', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "The ground's all glass. Did lightning do this?" },
      { who: 'archer', mood: 'neutral', text: 'Every storm does. Watch your feet.' },
      { who: 'hero', mood: 'hurt', text: 'Too late.' },
      { who: 'healer', mood: 'stern', text: "Let me see. Is there a piece still in there?" },
      { who: 'duelist', mood: 'neutral', text: "I can see it. Hold still, I'll get it. This stuff's worth a fair bit at the forge." },
    ],
    choices: [
      { label: 'Gather the best pieces', sub: '+3 Storm Glass for the Forge. {hero} loses 30 HP', fx: s => { RE.mat(s, 'stormGlass', 3); RE.hurt(s, 'hero', 30); },
        after: [
          { who: 'hero', mood: 'hurt', text: "That's three more cuts." },
          { who: 'healer', mood: 'tired', text: 'Give me your hands.' },
          { say: 'They wrap the pieces in his spare shirt and put them in the pack.' },
        ], gain: '+3 Storm Glass  ·  {hero} -30 HP' },
      { label: 'Have Sophie polish a shard', sub: "Sophie loses 30 HP. A keepsake: the first critical hit in each fight fills that enemy's stagger bar to half", need: s => !Run.owns('kStormGlass'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'mage', 30); RE.keep(s, 'kStormGlass'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'A little water, a little wind... there.' },
          { who: 'duelist', mood: 'surprised', text: "Here, tilt it towards me. I can see my whole face in it." },
          { who: 'archer', mood: 'grin', text: "Let go a second, Simon. Look at her fingers." },
          { say: 'It buzzes when a storm is close. Sophie ties it to her book. Her fingers are cut up from the polishing.' },
        ], gain: 'Sophie -30 HP  ·  Keepsake: Glass Shard' },
      { label: 'Walk around it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', text: "We'll go the long way. It's two hours." }] },
    ],
  },

  // ---- area 2, act 1: the Ash Flats
  ashSpring: {
    title: 'THE HOT SPRING', act: 4, when: s => RE.all5(s),
    talk: [
      { who: 'healer', mood: 'smile', text: "A hot spring! Can we stop? I've had ash down my back since we left camp." },
      { who: 'duelist', mood: 'flustered', text: "I'll wait on the bank. I can't see how deep it is." },
      { who: 'archer', mood: 'neutral', text: "About up to my knees here. Stick to the edge." },
      { who: 'healer', mood: 'stern', text: "There's a ledge just under the water. Come sit next to me." },
      { who: 'hero', mood: 'neutral', text: "Move along a bit. There's only room for four like that." },
    ],
    choices: [
      { label: 'Everyone in', sub: 'Everyone heals 40% of max HP', fx: s => RE.all(s, 0.4),
        after: [
          { who: 'mage', mood: 'happy', text: "I'm never leaving." },
          { say: 'Five of them fit, if {hero} sits on the edge.' },
        ], gain: 'Everyone heals 40% of max HP' },
      { label: 'Race across it', sub: '{hero} and Simon: bond +3. Both lose 30 HP', fx: s => { RE.hurt(s, 'hero', 30); RE.hurt(s, 'duelist', 30); RE.bond(s, 'hero', 'duelist', 3); },
        after: [
          { who: 'duelist', mood: 'laughing', text: 'I win!' },
          { who: 'hero', mood: 'neutral', text: 'You dived.' },
          { who: 'duelist', mood: 'smirk', text: "I thought we were diving! All right, again. You call it this time." },
          { say: 'They race four more times and knock heads once. Neither of them will say who won the most.' },
        ], gain: '{hero} and Simon: bond +3  ·  Both -30 HP' },
      { label: 'Fill bottles to take', sub: '+2 potions for the Item command', fx: s => RE.bottle('potion', 2),
        after: [
          { who: 'healer', mood: 'smile', text: "Bottle some up. It's good for cuts." },
          { say: 'They fill two bottles and wrap them in cloth to keep them warm.' },
        ], gain: '+2 potions' },
    ],
  },

  // ---- area 2, act 2: the Storm Ridge
  kite: {
    title: 'THE KITE ON THE RIDGE', act: 5, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a kite stuck on the rocks. A real one, with a tail." },
      { who: 'archer', mood: 'neutral', text: 'In a lightning storm? No.' },
      { who: 'duelist', mood: 'neutral', text: 'Some kid down in the valley lost that.' },
      { who: 'healer', mood: 'worried', text: "Nobody's climbing up there in this." },
      { who: 'hero', mood: 'neutral', text: "That's three strikes so far." },
    ],
    choices: [
      { label: 'Shoot the string free', sub: 'Tess and Sophie: bond +3. Tess loses 30 HP. A keepsake: the first dodge in time each fight gives everyone Haste', fx: s => { RE.hurt(s, 'archer', 30); RE.bond(s, 'archer', 'mage', 3); RE.keep(s, 'kKiteString'); },
        after: [
          { who: 'archer', mood: 'aiming', text: 'I only need one arrow.' },
          { who: 'mage', mood: 'determined', text: "I'll catch it!" },
          { say: "The string snaps and the kite drops into Sophie's arms. The next strike hits the rock by Tess and knocks her flat." },
          { who: 'archer', mood: 'hurt', text: 'I still got it.' },
          { say: 'They leave the kite by the path with a stone on it, where its owner might look.' },
          { who: 'archer', mood: 'cocky', text: "I'm keeping the string. It's good string." },
        ], gain: 'Tess and Sophie: bond +3  ·  Tess -30 HP  ·  Keepsake: Kite String' },
      { label: 'Hold it up in the storm', sub: "{hero} loses 60 HP. {hero}'s ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 60); RE.ring(s, 'hero'); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Ow.' },
          { who: 'mage', mood: 'surprised', text: "Your hair's standing straight up!" },
          { who: 'duelist', mood: 'surprised', text: "His sword's still crackling." },
          { who: 'healer', mood: 'stern', text: 'Sit. Now.' },
        ], gain: "{hero} -60 HP  ·  {hero}'s ultimate is ready" },
      { label: 'Leave it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', text: "The storm will bring it down. Keep walking." }] },
    ],
  },

  // ---- area 2, act 3: the Ember Hills
  warmEgg: {
    title: 'THE WARM EGG', act: 6, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "It's an egg. It's huge, and really warm." },
      { who: 'archer', mood: 'neutral', text: "It's a whelp egg. It rolled out of the nest." },
      { who: 'healer', mood: 'worried', text: "The mother's going to think we took it." },
      { who: 'hero', mood: 'neutral', text: "There's four whelps up on the hill, and they're watching us." },
    ],
    choices: [
      { label: 'Put it back in the nest', sub: 'Fight two Ember Whelps. +40 gold after', fight: { name: 'The nest', kinds: ['whelp', 'whelp'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll carry it. Watch the sky." },
          { who: 'healer', mood: 'worried', text: "Careful. Don't drop it." },
        ],
        won: { gold: 40,
          after: [
            { who: 'mage', mood: 'happy', text: "It's back in, and nobody dropped it." },
            { who: 'archer', mood: 'neutral', text: "We got two of them. The others won't come down now." },
            { say: 'Something knocks from inside the shell. They leave before it hatches.' },
          ], gain: '+40 gold' } },
      { label: 'Take the egg that knocks', sub: 'Simon loses 40 HP. A keepsake: a small whelp follows you and spits sparks at enemies who attack', need: s => !Run.owns('kWhelpScale'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'duelist', 40); RE.keep(s, 'kWhelpScale'); },
        after: [
          { who: 'duelist', mood: 'hurt', text: 'It hatched in my hands. Then it bit me.' },
          { who: 'archer', mood: 'neutral', text: "It thinks you're its mother. Show me the bite." },
          { say: "After that the whelp rides on his shoulder. It won't let anyone else hold it." },
        ], gain: 'Simon -40 HP  ·  Keepsake: Hatchling' },
      { label: 'Back away', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'healer', mood: 'neutral', text: 'Nobody make a sound. Just back up.' }] },
    ],
  },
});

// ---------------------------------------------------------------- Sable's spoils (plan 21)
// How often she's at the crossroads in a run's act 3 (her own dice, so the map stays as it was).
const SABLE_CHANCE = 0.5;
// Beating her: her blade for the duelist (once; a Heartstone in its place after that), a Heartstone for sure, and a
// pick of her three boons in place of the usual ones.
function sableSpoils(s) {
  const got = { heartstone: 1 }, blade = !Run.have().seamcutter;
  if (blade) got.relic_seamcutter = 1; else got.heartstone = 2;
  s.sableBlade = blade;
  Run.stow(got, 0);
  Bank.story.sableBeat = (Bank.story.sableBeat || 0) + 1;
  const R = RunUI.reward;
  if (R) {
    R.title = 'SABLE DEFEATED';
    R.drops = (R.drops || []).concat(itemList(got));
    const left = SABLE_BOONS.filter(id => !Run.owns(id));
    if (left.length) R.boons = left;
  }
}
function sableGain(s) {
  return (s.sableBlade ? 'Seamcutter (a sword for Simon)  ·  +1 Heartstone' : '+2 Heartstones') + '  ·  one of her three boons';
}

// ---------------------------------------------------------------- where they go on the map
// The event stops are dealt out with the rest of the map (mapKinds, js/run.js). Which event each one is, is drawn when it's reached,
// from those that fit the act and haven't been met yet this run.
// (v0.84.0) an event fits an act when it is that act's (act: a number), its area's (area: 1 or 2), or anyone's
// (any: true); once: met in one run at most, ever only once a save (Bank.story.ev_<id>)
function roadFits(s, id) {
  const E = ROAD_EVENTS[id], act = s.act || 1, met = s.roadMet || [];
  const here = E.any || (E.area ? E.area === areaOf(s) : E.act === act) || (Array.isArray(E.acts) && E.acts.includes(act));
  return here && !met.includes(id) && !(E.once && Bank.story['ev_' + id]) && (!E.when || E.when(s));
}
function roadLeft(s) { return Object.keys(ROAD_EVENTS).filter(id => roadFits(s, id)).length; }
// the event a road stop holds: one of the act's not yet met this run that fits the party now
function roadPick(s) {
  const met = s.roadMet = s.roadMet || [], act = s.act || 1;
  const all = Object.keys(ROAD_EVENTS).filter(id => roadFits(s, id));
  // (v0.84.0) the act's own come first, then its area's, then the ones that can happen anywhere
  const own = all.filter(id => ROAD_EVENTS[id].act === act), area = all.filter(id => ROAD_EVENTS[id].area), any = all.filter(id => ROAD_EVENTS[id].any);
  const ids = own.length && s.r() < 0.6 ? own : area.length && s.r() < 0.6 ? area : any.length ? any : all;
  if (!ids.length) return null;
  const id = (all.includes('sable') && !Bank.story.sableMet) ? 'sable' : all.includes('saintnight') ? 'saintnight' : all.includes('nightman') ? 'nightman' : all.includes('painter') ? 'painter' : all.includes('gunman') ? 'gunman' : all.includes('dealer') ? 'dealer' : all.includes('outrider') ? 'outrider' : all.includes('magistrate') ? 'magistrate' : ids[Math.floor(s.r() * ids.length)];          // (her first time is sure: the first act 3 road stop is hers)
  if (id === 'sable') Bank.story.sableMet = true;
  if (ROAD_EVENTS[id].once) Bank.story['ev_' + id] = true;
  met.push(id);
  return id;
}

// ---------------------------------------------------------------- playing one
// the scenes an event can be played as (E.scene)
const ROAD_SCENES = { crossroads: () => Crossroads };
const RoadEv = {
  E: null, phase: null, lines: [], i: 0, lt0: 0, CPS: 42, log: [], out: null, game: null,
  NAMES() { return (typeof CampTalk !== 'undefined' && CampTalk.NAMES) || {}; },

  // into the event: its talk first
  begin(id) {
    const E = ROAD_EVENTS[id];
    this.E = E; this.id = id; this.log = []; this.out = null; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    // (v0.65.0) an event played as a scene: it has its own talk and choice, and calls back with the choice taken
    if (E.scene && ROAD_SCENES[E.scene]) { this.phase = 'scene'; this.scene().start(Run.s, go => this.sceneDone(go)); RunUI.open('event'); return; }
    this.play(E.talk, 'choose');
    RunUI.open('event');
  },
  // a run of lines; then the phase after them
  play(lines, then) { this.phase = 'talk'; this.lines = lines || []; this.i = 0; this.lt0 = App.wall + 0.5; this.then = then; if (!this.lines.length) this.go(then); },
  go(ph) {
    this.phase = ph; RunUI.sel = 0; RunUI.t0 = App.wall; RunUI.n = (RunUI.n || 0) + 1;
    if (ph === 'done' && this.out && this.out.onDone) { const f = this.out.onDone; this.out.onDone = null; f(); }
  },
  scene() { return ROAD_SCENES[this.E.scene](); },          // (plan 44: the Painter's too)
  busy() { return this.phase === 'talk' || this.phase === 'game' || this.phase === 'scene'; },
  // (v0.65.0) the scene is over: its fight, or on down the road
  sceneDone(go) {
    const s = Run.s, c = this.E.choices.find(q => q.go === go);
    this.phase = null;
    if (c && !c.fight && (c.fx || c.gain)) { this.settle(c); return; }          // (plan 44) no fight, but something gained or paid: what it was, on the event's own screen
    if (c && c.fight) { s.roadAfter = { id: this.id, won: c.won, lost: c.lost }; this.E = null; Run.fight(c.fight, c.fight.kind || 'fight'); return; }
    this.E = null; Bank.save(); RunUI.open('map');
  },

  // a choice taken: its cost now, then its after-talk
  choose(c) {
    const s = Run.s;
    if (c.need && !c.need(s)) { RunUI.no(c.needSay || 'Not enough gold'); return; }          // (v0.84.0: needSay)
    if (c.game) { this.game = { c, seq: [], at: 0, t0: App.wall + 0.6, n: 0, miss: false }; const r = makeRng((s.seed * 211 + s.n * 7) >>> 0), q = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } this.game.seq = q; this.phase = 'game'; return; }
    if (c.fight) {
      // the lines before it, then the fight; what comes after it waits in s.roadAfter
      s.roadAfter = { id: this.id, won: c.won, lost: c.lost };
      this.out = { onDone: () => Run.fight(c.fight, c.fight.kind || 'fight') };
      this.play(c.after, 'done'); return;
    }
    const res = c.odds ? (s.r() < c.odds ? c.win : c.lose) : c;
    if (res.fight) { s.roadAfter = { id: this.id, won: res.won, lost: res.lost }; this.out = { onDone: () => Run.fight(res.fight, res.fight.kind || 'fight') }; this.play(res.after, 'done'); return; }          // (2026-12-12) a gamble can end in a fight (Loose gold)
    this.settle(res, c.boon);
  },
  settle(res, boon) {
    const s = Run.s;
    if (res.fx) res.fx(s);
    Bank.save();
    this.out = { gain: (typeof res.gain === 'function' ? res.gain(s) : res.gain) || '', boon: !!(boon || res.boon) };          // (v0.84.0: a gain line can be worked out)
    Sfx.play(res.gain ? 'coin' : 'ui');
    this.play(res.after, 'done');
  },
  // after the fight a choice started: the rest of its talk, then the reward screen
  afterFight(s) {
    const A = s.roadAfter; s.roadAfter = null;
    if (!A || !A.won) return false;
    const E = ROAD_EVENTS[A.id];
    this.E = E; this.id = A.id; this.log = []; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    if (A.won.fx) A.won.fx(s);
    if (A.won.gold) { RE.gold(s, A.won.gold); if (RunUI.reward) RunUI.reward.gold += A.won.gold; }          // (on the reward screen's gold too)
    this.out = { gain: (typeof A.won.gain === 'function' ? A.won.gain(s) : A.won.gain) || '', toReward: true };
    this.play(A.won.after, 'done');
    RunUI.open('event');
    return true;
  },
  // (plan 21) a road fight that can be lost (Sable): everyone keeps what she left them (at least a quarter), the rest of
  // its talk, and on down the road. False when the fight lost wasn't one of these (the run ends as usual).
  afterLoss(s) {
    const A = s.roadAfter;
    if (!A || !A.lost) return false;
    s.roadAfter = null;
    // (v0.64.3) at least a quarter of their health: the healer sees to them ("I've got all of you"). At 1 HP the next fight
    // ended the run every time (full autopilot runs: 3 of 33 at 60% timing lost to her, then fell to the Bell Wardens),
    // so "losing ends this, not the run" wasn't true. The rival's duel leaves the hero 35% the same way.
    s.hp = Math.max(Math.round(s.hpMax * 0.25), s.hp);
    for (const p of s.party || []) p.hp = Math.max(Math.round(p.hpMax * 0.25), p.hp);
    const E = ROAD_EVENTS[A.id];
    this.E = E; this.id = A.id; this.log = []; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    if (A.lost.fx) A.lost.fx(s);          // (plan 51) a fight lost can pay for how far it got
    this.out = { gain: (typeof A.lost.gain === 'function' ? A.lost.gain(s) : A.lost.gain) || '', toReward: !!(A.lost.reward && A.lost.reward(s)) };
    Bank.save();
    this.play(A.lost.after, 'done');
    RunUI.open('event');
    return true;
  },
  // done: on to the boons, the reward, or the map
  finish() {
    const s = Run.s, O = this.out || {};
    this.E = null; this.phase = null;
    if (O.toReward) { RunUI.open('reward'); return; }
    if (O.boon) { RunUI.reward = { gold: 0, road: true, boons: Run.pick(false), title: 'A THANK-YOU', drops: [], embers: 0 }; RunUI.open('reward'); return; }
    RunUI.open('map');
  },

  rows() {
    const s = Run.s;
    if (this.phase === 'choose') return this.E.choices.map(c => ({ label: c.label, sub: c.sub, tall: true, act: () => this.choose(c), dim: c.need && !c.need(s) }));
    if (this.phase === 'done') return [{ label: this.out && this.out.boon ? 'Choose a boon' : this.out && this.out.toReward ? 'On to the spoils' : 'On down the road', act: () => this.finish() }];
    return [];
  },
  top() { return this.phase === 'done' ? 172 : Math.min(200, 92 + this.logLines().length * 12 + 8, 316 - (this.rowsH || 0)); },
  // (plan 40) what has been said, wrapped to the content column: the last lines that fit (at most nine)
  logLines() {
    const N = this.NAMES(), out = [];
    this.log.slice(-5).forEach((l, i, A) => {
      const name = l.say ? '' : l.name || N[l.who] || (l.who || '').toUpperCase(), nw = name ? uiTextW(name) + 6 : 0;
      uiWrapLines(this.text(l), 412 - nw, {}).forEach((r, j) => out.push({ name: j ? '' : name, nw, text: r, last: i === A.length - 1 }));
    });
    // (2026-12-12) fewer when the choices need the room: a choice's effect can take two lines
    return out.slice(-clamp(Math.floor((216 - (this.phase === 'choose' ? this.rowsH || 0 : 0)) / 12), 1, 9));
  },

  key(code) {
    if (this.phase === 'game') return this.gameKey(code);
    if (this.phase === 'scene') return this.scene().key(code);          // (v0.65.0) the crossroads
    if (this.phase !== 'talk') return false;
    if (!ACT_KEYS.has(code) && !DODGE_KEYS.has(code)) return true;
    const L = this.lines[this.i], typed = Math.floor((App.wall - this.lt0) * this.CPS);
    if (DODGE_KEYS.has(code)) { this.log.push(...this.lines.slice(this.i)); this.go(this.then); Sfx.play('uiBack'); return true; }
    if (L && typed < this.text(L).length) this.lt0 = App.wall - this.text(L).length / this.CPS;
    else { this.log.push(L); if (++this.i >= this.lines.length) this.go(this.then); else this.lt0 = App.wall; }
    Sfx.play('ui');
    return true;
  },
  text: L => nameIn(L.text || L.say),

  // ---- the candles: four of them, on the mage's keys; they light in turn, go out, and are lit again by their keys
  KEYS: ['q', 'w', 'e', 'r'],
  gameKey(code) {
    const G = this.game, t = App.wall - G.t0, shown = t > G.seq.length * 0.55 + 0.4;
    const k = this.KEYS.findIndex(a => keyOf(a) === code);
    if (k < 0 || !shown || G.end) return true;
    if (k === G.seq[G.at]) { G.at++; G.lit = { k, t: App.wall }; Sfx.play('ui'); }
    else { G.miss = true; G.lit = { k, t: App.wall, bad: true }; Sfx.play('deny'); }
    if (G.miss || G.at >= G.seq.length) { G.end = App.wall; G.won = !G.miss; }
    return true;
  },
  gameStep() {
    const G = this.game;
    if (G && G.end && App.wall - G.end > 0.9) { const c = G.c; this.game = null; this.settle(G.won ? c.win : c.lose); }
  },
  drawGame() {
    const G = this.game, t = App.wall - G.t0, show = G.seq.length * 0.55 + 0.4, cx = 418, y = 210;
    for (let k = 0; k < 4; k++) {
      const x = cx - 96 + k * 64;
      // which are lit: while showing, the one whose turn it is; after, the ones already pressed (all, at the end)
      const si = Math.floor(t / 0.55), showing = t >= 0 && t < show - 0.4 && G.seq[si] === k && t - si * 0.55 < 0.42;
      const done = t >= show && G.seq.slice(0, G.at).includes(k);
      const bad = G.lit && G.lit.bad && G.lit.k === k && App.wall - G.lit.t < 0.6;
      const lit = showing || done;
      uiBox(x - 5, y, 10, 30, '#d8c8a8'); uiBox(x - 5, y, 2, 30, '#fff4d8'); uiBox(x + 3, y, 2, 30, '#a8987a');
      uiBox(x - 7, y + 30, 14, 4, '#5a4030');
      uiBox(x, y - 5, 1, 5, '#2a2020');
      if (lit) {
        const f = Math.sin(App.wall * 22 + k) > 0 ? 1 : 0;
        uiBox(x - 3, y - 13 - f, 7, 9, '#ff9a3a'); uiBox(x - 2, y - 16 - f, 5, 6, '#ffd070'); uiBox(x - 1, y - 18 - f, 3, 4, '#fff4c8');
      }
      if (bad) uiBox(x - 4, y - 8, 9, 3, '#8a8a9a');
      // (plan 40) its key on a small slab under it, heated steel while it burns
      if (lit) blade(UI.g, x - 13, y + 38, 26, 16, 4, 0, steel); else slab(UI.g, x - 13, y + 38, 26, 16, 4, '#191213');
      uiText(keyName(keyOf(this.KEYS[k])), x + 1, y + 50, { color: lit ? HOT[0] : CREAM, align: 'center', font: 'M' });
    }
    const say = t < show ? 'Watch the candles.' : G.end ? '' : 'Now light them in the same order.';
    if (say) { r2Panel(UI.g, cx - 110, 146, 220, 20, { lean: 8 }); uiText(say, cx + 4, 160, { color: CREAM, align: 'center' }); }
    txt(UI.g, `${G.at} / ${G.seq.length}`, cx, 276, 2, G.at ? HOT[1] : HY.dim, { outline: INK, align: 'center' });
  },

  // ---- drawing (inside the run's choice screen, under its title)
  draw(open) {
    this.gameStep();
    const N = this.NAMES(), nm = L => (L.say ? '' : L.name || N[L.who] || (L.who || '').toUpperCase());
    if (this.phase === 'game') { this.drawGame(); return; }
    // what has been said, above the choices (the last five lines)
    if (this.phase === 'choose') {
      this.logLines().forEach((l, i) => {
        if (open < 0.1 + i * 0.04) return;
        const y = 92 + i * 12;
        if (l.name) uiText(l.name, 198, y, { color: HOT[2] });
        uiText(l.text, 198 + l.nw, y, { color: l.last ? '#fff2cc' : HY.body, edge: 'line' });
      });
    }
    if (this.phase === 'done' && this.out) {
      const gw = Math.min(410, uiTextW(this.out.gain || 'Nothing gained.', { font: 'M' }) + 50);
      r2Panel(UI.g, Math.round(403 - gw / 2), 124, gw, 26, { lean: 8 });
      if (this.out.gain) uiText(this.out.gain, 406, 141, { color: HY.gold, align: 'center', font: 'M' });
      else uiText('Nothing gained.', 406, 141, { color: HY.dim, align: 'center' });
    }
    if (this.phase !== 'talk') return;
    // a line in the slab: the face on the speaker's side (the hero left, everyone else right); the narrator has none
    const L = this.lines[this.i]; if (!L) return;
    // (beside the run's panel on the left, not over it)
    // (plan 40) a coal panel over the foot bar, which shows the keys
    const X0 = 190, X1 = AW - 16, top = 248, right = L.who !== 'hero', n = Math.max(0, Math.floor((App.wall - this.lt0) * this.CPS));
    r2Panel(UI.g, X0, top, X1 - X0, 68, { lean: 12 });
    const face = L.who && TalkFaces.has(L.who);
    if (face) uiPortrait(L.who, L.mood || 'neutral', right ? X1 - 12 - 64 : X0 + 12, top + 1, 64, { flip: right });
    const x = face && !right ? X0 + 88 : X0 + 22, w = X1 - X0 - 88 - 22 - 8, name = nm(L);
    if (name) { const nw = uiTextW(name, { track: 1 }) + 22; blade(UI.g, x - 10, top - 8, nw, 14, 4, 4, steel); uiText(name, x, top + 3, { color: CREAM, track: 1 }); }
    const rows = uiWrapLines(this.text(L), w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + (name ? 22 : 18) + i * 12, { color: L.say ? HY.body : HY.cream, edge: 'line' }); left -= r.length + 1; });
  },
};
