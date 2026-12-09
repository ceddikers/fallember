'use strict';
// ROAD EVENTS (v0.63.0, docs/plan/20-act-events.md): the small stops on an act's map where something happens on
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
      { who: 'mage', mood: 'surprised', text: 'Is that a mule? Why is it sideways?' },
      { who: 'hero', mood: 'deadpan', text: "It's not sideways. It's going over." },
      { name: 'THE PEDDLER', text: "Don't just stand there! Grab the strap!" },
      { who: 'mage', mood: 'flustered', text: "Got it! I've got-- no, that's my sleeve. Hang on!" },
      { who: 'hero', mood: 'half', text: "Great. Now we're both going over." },
      { who: 'mage', mood: 'determined', text: "We're not! Probably! Pull!" },
    ],
    choices: [
      { label: 'Pull the mule up', sub: 'Hero loses 20 HP', fx: s => { RE.hurt(s, 'hero', 20); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'mage', mood: 'happy', text: 'You did it! It bit you, but you did it!' },
          { who: 'hero', mood: 'smirk', text: "It's fine. It was a friendly bite." },
          { say: "The peddler presses a jar of honey into the mage's hands and won't take it back." },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Freeze the wheel to the road', sub: 'Mage starts the next fight with no Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.gold(s, 30); RE.bottle('honey'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'Wheel, stay! Stay! ...It stayed!' },
          { who: 'hero', mood: 'deadpan', text: "So did his boot." },
          { name: 'THE PEDDLER', text: "I can't feel my toes. Thank you. I think." },
          { say: 'The ice holds until the mule finds its feet. The peddler pays them in coins that are still a bit cold, and a jar of honey.' },
        ], gain: '+30 gold  ·  +1 Honey' },
      { label: 'Keep walking', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'worried', text: "We're really not helping?" },
          { name: 'THE PEDDLER', text: "Fine! I've got it! I've always got it!" },
          { say: "When they look back, the cart is up again and the mule is eating the peddler's hat." },
        ] },
    ],
  },

  stones: {
    title: 'THE STACKING STONES', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'Oh, a luck shrine! You put a stone on top, and if it stays up, the road is kind to you.' },
      { who: 'hero', mood: 'half', text: 'And if it falls?' },
      { who: 'mage', mood: 'neutral', text: "Then it falls. I don't think anything bad happens. I hope." },
      { who: 'hero', mood: 'neutral', text: "There's a bowl of coins under it." },
      { who: 'mage', mood: 'pout', text: "Those are for the shrine. Don't even look at them." },
    ],
    choices: [
      { label: 'Stack a stone', sub: 'Even odds: everyone heals 30% of max HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.3),
          after: [
            { who: 'mage', mood: 'surprised', text: "It's staying. It's staying! Don't breathe on it." },
            { who: 'hero', mood: 'deadpan', text: "I'm not breathing. I might never breathe again." },
            { say: 'The stone stays. The road feels kinder for a while, and their aches ease off.' },
          ], gain: 'Everyone heals 30% of max HP' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', text: 'It fell. But it fell nicely! That has to count.' },
            { who: 'hero', mood: 'hurt', text: 'It fell on my foot.' },
            { say: 'They stack it again, properly this time, and leave it standing for whoever comes next.' },
          ] } },
      { label: 'Leave a coin in the bowl', sub: '-15 gold. The mage starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -15); RE.next(s, 'mage', { startFocus: 2 }); },
        after: [
          { who: 'hero', mood: 'smirk', text: 'There. One coin. Now the road owes me.' },
          { who: 'mage', mood: 'giggle', text: "That's not how it works. ...Okay, maybe it is." },
          { say: 'The coin rings against the others. The mage hums for the whole next stretch of road.' },
        ], gain: '-15 gold  ·  Mage: +2 Focus next fight', need: s => s.gold >= 15 },
      { label: 'Take the coins', sub: '+25 gold. Hero loses 50 HP', fx: s => { RE.gold(s, 25); RE.hurt(s, 'hero', 50); },
        after: [
          { say: 'As he reaches in, the whole stack slides off the shrine and onto his hand.' },
          { who: 'hero', mood: 'hurt', text: 'Ow. Okay. I get it.' },
          { who: 'mage', mood: 'pout', text: "I'm not saying anything." },
          { who: 'hero', mood: 'embarrassed', text: "You're saying it with your face." },
        ], gain: '+25 gold  ·  Hero -50 HP' },
    ],
  },

  coldCamp: {
    title: 'THE COLD CAMP', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'neutral', text: 'Someone camped here. The ashes are cold.' },
      { who: 'hero', mood: 'neutral', text: "Cold for days. Their bedroll's still out." },
      { who: 'mage', mood: 'worried', text: "And their sword. People don't leave their sword. Do they?" },
      { who: 'hero', mood: 'sad', text: 'Not on purpose.' },
    ],
    choices: [
      { label: 'Take the sword', sub: '+2 parts for the Forge', fx: s => RE.parts(s, 2),
        after: [
          { who: 'hero', mood: 'neutral', text: "It's a good blade. Somebody looked after it." },
          { who: 'mage', mood: 'determined', text: "Then we'll look after it too. That's fair." },
          { say: 'He wraps it in the bedroll and ties it to the pack. The forge in town can make it into something new.' },
        ], gain: '+2 parts for the Forge' },
      { label: 'Bury it by the fire', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => RE.next(s, 'all', { startFocus: 2 }),
        after: [
          { who: 'mage', mood: 'sad', text: 'Here? By the fire?' },
          { who: 'hero', mood: 'neutral', text: 'They liked it here. They stayed long enough.' },
          { say: 'They push the sword into the ground by the cold ashes and set stones around it. Nobody talks for the next mile.' },
        ], gain: 'Everyone: +2 Focus next fight' },
      { label: 'Leave it for them', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'happy', text: "Maybe they're coming back for it." },
          { who: 'hero', mood: 'neutral', text: "Maybe. I'd come back for mine." },
          { who: 'mage', mood: 'giggle', text: "You'd come back for your spoon." },
          { who: 'hero', mood: 'deadpan', text: "It's a good spoon." },
          { say: 'They leave the camp the way they found it.' },
        ] },
    ],
  },

  chick: {
    title: 'THE DUSKWING CHICK', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "Oh no. Oh no, it's a baby one." },
      { who: 'hero', mood: 'worried', text: "It's a duskwing. They bite." },
      { who: 'mage', mood: 'pout', text: 'It\'s this big. It could bite a finger, at most.' },
      { who: 'hero', mood: 'deadpan', text: 'I like my fingers.' },
      { who: 'mage', mood: 'determined', text: 'The nest is right up there. I can reach it if you hold the ladder.' },
      { who: 'hero', mood: 'half', text: "We don't have a ladder." },
      { who: 'mage', mood: 'happy', text: 'We do now. It\'s you.' },
    ],
    choices: [
      { label: 'Be the ladder', sub: 'Hero loses 60 HP. Choose a boon', fx: s => RE.hurt(s, 'hero', 60), boon: true,
        after: [
          { who: 'mage', mood: 'determined', text: "Hold still! Okay, I'm on your shoulders." },
          { who: 'hero', mood: 'hurt', text: "That's my head." },
          { who: 'mage', mood: 'happy', text: "Got it! It's home! It bit you on the way past, but it's home." },
          { who: 'hero', mood: 'deadpan', text: 'Lovely.' },
          { say: 'The chick tucks in with the rest of its family. All five of them watch the party go, and none of them dive.' },
        ], gain: 'Hero -60 HP' },
      { label: 'Freeze a ramp up the tree', sub: 'Mage loses 50 HP. Choose a boon', fx: s => RE.hurt(s, 'mage', 50), boon: true,
        after: [
          { who: 'mage', mood: 'casting', text: 'A little ramp. Up you go, little one. Up you... it\'s sliding down.' },
          { who: 'hero', mood: 'smirk', text: 'It likes it.' },
          { who: 'mage', mood: 'giggle', text: 'It does like it! Again!' },
          { say: 'On the fourth slide it gives up and hops up the tree on its own. The mage slips on her own ramp twice.' },
        ], gain: 'Mage -50 HP' },
      { label: 'Leave it for its mother', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'worried', text: "Its mother's coming. I can hear her." },
          { who: 'mage', mood: 'happy', text: "Then it'll be fine! ...She sounds very big." },
          { who: 'hero', mood: 'shout', text: 'Walk faster.' },
          { say: 'Something heavy lands on the road behind them. When they look back, the chick is gone, and so is half the hedge.' },
        ] },
    ],
  },

  soup: {
    title: 'THE SOUP CART', act: 1, when: s => RE.has(s, 'mage') && !!Bank.story.campNight,          // (his soup, from the first night)
    talk: [
      { name: 'THE COOK', text: 'Soup! Hot soup! You two look like you need it.' },
      { who: 'mage', mood: 'happy', text: "We do! He makes soup too. It's very... soupy." },
      { who: 'hero', mood: 'half', text: 'You said it was good.' },
      { who: 'mage', mood: 'flustered', text: 'I said it was soupy.' },
      { name: 'THE COOK', text: "Ten gold a bowl. Twenty for two. I don't do deals." },
    ],
    choices: [
      { label: 'Buy two bowls', sub: '-20 gold. Everyone heals 40% of max HP', need: s => s.gold >= 20, fx: s => { RE.gold(s, -20); RE.all(s, 0.4); },
        after: [
          { who: 'mage', mood: 'happy', text: 'Oh. Oh, this is good. This is really good.' },
          { who: 'hero', mood: 'deadpan', text: "Mine's better." },
          { who: 'mage', mood: 'giggle', text: 'Yours is warm!' },
          { say: "The cook fills their bowls twice and won't take more for it. They walk on full and slow." },
        ], gain: '-20 gold  ·  Everyone heals 40% of max HP' },
      { label: 'Haggle', sub: 'Even odds: free soup for everyone, or no soup at all', odds: 0.5,
        win: { fx: s => RE.all(s, 0.4),
          after: [
            { who: 'hero', mood: 'smirk', text: 'Ten gold? For soup? Ours is free.' },
            { name: 'THE COOK', text: 'Then eat yours.' },
            { who: 'mage', mood: 'worried', text: "Please. We've had his. We'd really like yours." },
            { name: 'THE COOK', text: '...Sit down. Both of you. This one\'s on me.' },
            { say: 'She feeds them until they can\'t move. The mage writes the recipe down, and spells "onion" wrong.' },
          ], gain: 'Everyone heals 40% of max HP' },
        lose: {
          after: [
            { who: 'hero', mood: 'smirk', text: 'Five gold. For both.' },
            { name: 'THE COOK', text: 'Ten. Each.' },
            { who: 'hero', mood: 'half', text: 'Six?' },
            { name: 'THE COOK', text: 'Goodbye.' },
            { who: 'mage', mood: 'pout', text: 'She was nice! Until you.' },
            { say: 'The cart rolls off up the road, smelling wonderful.' },
          ] } },
      { label: 'Ask her to teach him', sub: '-10 gold. Rests heal 10% more for the rest of the run', need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'mage', mood: 'determined', text: "Could you teach him? Please? It's for both of us." },
          { name: 'THE COOK', text: 'Onions first. Always onions first. Never let them burn.' },
          { who: 'hero', mood: 'embarrassed', text: '...I burn them.' },
          { name: 'THE COOK', text: 'I know. I can smell it on you.' },
          { say: 'She writes it on the bottom of a bowl and gives them the bowl too.' },
        ], gain: '-10 gold  ·  Rests heal 10% more' },
    ],
  },

  candles: {
    title: 'CANDLES IN ORDER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's writing on this door. Old rune writing. I can read about half of it." },
      { who: 'hero', mood: 'half', text: 'Which half?' },
      { who: 'mage', mood: 'happy', text: 'The half that says "candles". Look, four of them, and a rune under each one.' },
      { who: 'hero', mood: 'neutral', text: 'And the other half?' },
      { who: 'mage', mood: 'determined', text: 'Probably "in order". It\'s always "in order". You press, I\'ll read!' },
    ],
    choices: [
      { label: 'Let her read them out', sub: 'Watch the candles light, then press their keys in that order', game: 'candles',
        win: { fx: s => { RE.parts(s, 2); RE.bottle('draught'); },
          after: [
            { who: 'mage', mood: 'surprised', text: "That's all four! Did I do that? We did that!" },
            { who: 'hero', mood: 'smirk', text: 'You did the reading. I did the pressing.' },
            { who: 'mage', mood: 'happy', text: 'Team!' },
            { say: 'The door swings open on a dusty little room. Someone left supplies here long ago, for anyone who could read the door.' },
          ], gain: '+2 parts for the Forge  ·  +1 Focus Draught' },
        lose: {
          after: [
            { who: 'mage', mood: 'flustered', text: 'No, the other one! The other other one.' },
            { who: 'hero', mood: 'deadpan', text: 'They all went out.' },
            { who: 'mage', mood: 'pout', text: "They're shy. That's all." },
            { say: "The candles won't light again. The mage copies the runes into her book, to try next time." },
          ] } },
      { label: 'Kick the door', sub: 'Hero loses 50 HP. +1 part for the Forge', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', text: 'I know a trick for doors.' },
          { who: 'mage', mood: 'worried', text: 'Is the trick kicking?' },
          { who: 'hero', mood: 'hurt', text: 'The trick is kicking.' },
          { say: 'The door holds. His foot doesn\'t. On the third kick a plank gives, just enough to get a hand in.' },
        ], gain: '+1 part for the Forge  ·  Hero -50 HP' },
      { label: 'Leave it shut', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'sad', text: 'I wanted to know what it said.' },
          { who: 'hero', mood: 'neutral', text: 'Write it down. We\'ll come back.' },
          { say: 'She does, in her neatest letters, with a little drawing of the door.' },
        ] },
    ],
  },

  bridge: {
    title: 'THE OLD BRIDGE', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'A bridge! That cuts off half the road.' },
      { who: 'hero', mood: 'worried', text: 'Half the planks are missing.' },
      { who: 'mage', mood: 'neutral', text: "So it's half a bridge. For half the road. That's fair." },
      { who: 'hero', mood: 'deadpan', text: "I don't think bridges work like that." },
      { who: 'mage', mood: 'determined', text: "We'll go light. Think light thoughts." },
    ],
    choices: [
      { label: 'Cross it', sub: 'Even odds: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'worried', text: "Don't look down." },
            { who: 'mage', mood: 'happy', text: "I looked down. It's fine! There's a nest down there. Hi, nest!" },
            { say: 'On the far side, tucked under the last post, someone has left a purse. A toll nobody ever came to collect.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { who: 'mage', mood: 'flustered', text: 'Light thoughts! Light thoughts!' },
            { who: 'hero', mood: 'shout', text: 'My thoughts weigh more than I do!' },
            { say: 'A plank goes, then another. They make it across on the ropes alone, scraped and shaking, and sit down for a long time.' },
          ], gain: 'Everyone loses 15% of max HP' } },
      { label: 'Freeze the planks over', sub: 'Mage starts the next fight with no Focus. +40 gold', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.gold(s, 40); },
        after: [
          { who: 'mage', mood: 'casting', text: "There. Now it's an ice bridge. That's better, isn't it?" },
          { who: 'hero', mood: 'half', text: "It's slippery." },
          { who: 'mage', mood: 'giggle', text: "It's slippery and better." },
          { say: 'They slide most of the way across sitting down. Under the last post, someone has left a purse.' },
        ], gain: '+40 gold  ·  Mage: no Focus next fight' },
      { label: 'Take the long road', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "We'll take the road." },
          { who: 'mage', mood: 'happy', text: 'The long road has the best views. I\'ve decided.' },
          { say: 'It does have good views. It takes all afternoon.' },
        ] },
    ],
  },

  // (the long one of act 1)
  bellTower: {
    title: 'THE FLOODED BELL TOWER', act: 1, when: s => RE.has(s, 'mage'),
    talk: [
      { who: 'mage', mood: 'surprised', text: 'Do you hear that? A bell.' },
      { who: 'hero', mood: 'neutral', text: "Over the water. There's a tower." },
      { who: 'mage', mood: 'worried', text: "The bottom's all flooded. Someone's ringing it from the top!" },
      { name: 'THE BOY', text: 'Hey! Hey! Up here!' },
      { who: 'hero', mood: 'shout', text: 'We see you!' },
      { name: 'THE BOY', text: 'I came up for duskwing eggs. Then the river came up too.' },
      { who: 'mage', mood: 'worried', text: 'Are you hurt?' },
      { name: 'THE BOY', text: "No! I'm hungry. And there's a nest up here and it's looking at me." },
      { who: 'hero', mood: 'deadpan', text: "Don't look back at it." },
      { name: 'THE BOY', text: "I'm already looking at it!" },
      { who: 'mage', mood: 'determined', text: "Okay. Okay! We're coming. Just keep... being up there!" },
    ],
    choices: [
      { label: 'Swim out for him', sub: 'Hero loses 90 HP. +30 gold. Choose a boon', fx: s => { RE.hurt(s, 'hero', 90); RE.gold(s, 30); }, boon: true,
        after: [
          { who: 'hero', mood: 'determined', text: "Hold your breath. I'm holding mine." },
          { name: 'THE BOY', text: "You're not even in the water yet!" },
          { who: 'hero', mood: 'half', text: "I'm practising." },
          { say: 'The water is so cold it hurts. He swims the boy back on his shoulders, and the duskwings shriek at them the whole way.' },
          { name: 'THE BOY', text: "I'm telling my mum you're my friends." },
          { who: 'mage', mood: 'happy', text: 'We are your friends!' },
          { say: "On the bank he empties his pockets into the mage's hands: three coins, a marble and a very old egg." },
        ], gain: '+30 gold  ·  Hero -90 HP' },
      { label: 'Climb the outside', sub: 'Fight the nest at the top. +30 gold after', fight: { name: 'The bell tower nest', kinds: ['duskwing', 'duskwing'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll go up the outside. You keep him talking." },
          { who: 'mage', mood: 'worried', text: 'What do I say?' },
          { who: 'hero', mood: 'smirk', text: "Anything. You're good at anything." },
          { who: 'mage', mood: 'flustered', text: "...Thank you? Hi! What's your favourite bird?" },
          { name: 'THE BOY', text: 'Not these ones!' },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE BOY', text: 'You hit it with the bell! Do it again!' },
            { who: 'hero', mood: 'half', text: "Let's not do it again." },
            { say: "They climb down with the boy between them. On the bank he empties his pockets into the mage's hands: three coins, a marble and a very old egg." },
            { who: 'mage', mood: 'happy', text: "I'll keep the egg forever." },
            { who: 'hero', mood: 'worried', text: 'Please don\'t.' },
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
      { who: 'hero', mood: 'half', text: "I'm good. Trees don't smell like cake." },
      { who: 'mage', mood: 'surprised', text: "This one does. Oh. Oh no. I'm stuck to it." },
      { who: 'hero', mood: 'deadpan', text: 'How stuck?' },
      { who: 'mage', mood: 'flustered', text: 'Both hands and some of my hair stuck!' },
    ],
    choices: [
      { label: 'Pull her off', sub: 'Mage loses 40 HP', fx: s => { RE.hurt(s, 'mage', 40); RE.parts(s, 1); },
        after: [
          { who: 'hero', mood: 'determined', text: 'On three. One--' },
          { who: 'mage', mood: 'hurt', text: 'OW. That was one!' },
          { who: 'hero', mood: 'embarrassed', text: 'I panicked.' },
          { say: 'She comes away with sap to the elbows and a lump of amber the size of an egg. She says it was worth it.' },
        ], gain: '+1 part for the Forge  ·  Mage -40 HP' },
      { label: 'Freeze the sap and snap it', sub: 'Mage starts the next fight with no Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.parts(s, 1); },
        after: [
          { who: 'mage', mood: 'casting', text: 'If it goes hard, it goes snappy. I think.' },
          { who: 'hero', mood: 'worried', text: 'You think?' },
          { who: 'mage', mood: 'happy', text: 'Snappy! See? Free!' },
          { say: 'The frozen sap breaks off clean. She keeps the best piece and holds it up to the light for a mile.' },
        ], gain: '+1 part for the Forge  ·  Mage: no Focus next fight' },
      { label: 'Wait for it to soften', sub: 'Everyone loses 10% of max HP to the cold', fx: s => { RE.all(s, -0.1); RE.bottle('honey'); },
        after: [
          { who: 'hero', mood: 'neutral', text: "We'll wait. I'll sit. I'm great at sitting." },
          { who: 'mage', mood: 'giggle', text: 'You are really good at it.' },
          { say: "It takes an hour and they're both shivering by the end. She scrapes the sap into a jar. It does smell like cake." },
        ], gain: '+1 Honey  ·  Everyone -10% HP' },
    ],
  },

  lantern: {
    title: 'A LANTERN IN THE MIST', act: 2, when: s => RE.has(s, 'mage') && !RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a light. Over there, in the trees." },
      { who: 'hero', mood: 'worried', text: "Lights in the mist. That's how the stories start." },
      { who: 'mage', mood: 'determined', text: 'Or someone dropped their lantern and wants it back!' },
      { who: 'hero', mood: 'deadpan', text: 'You have a very nice brain.' },
    ],
    choices: [
      { label: 'Go and get it', sub: 'Even odds: +2 parts, or Hero loses 50 HP', odds: 0.5,
        win: { fx: s => RE.parts(s, 2),
          after: [
            { who: 'mage', mood: 'happy', text: 'Just a lantern! On a hook! See?' },
            { who: 'hero', mood: 'smirk', text: 'I was never worried.' },
            { say: 'Under the hook is an old pack, soaked through. The tools inside are still good.' },
          ], gain: '+2 parts for the Forge' },
        lose: { fx: s => RE.hurt(s, 'hero', 50),
          after: [
            { who: 'hero', mood: 'hurt', text: 'It moved. Lanterns should not move.' },
            { who: 'mage', mood: 'worried', text: 'It was a moth! A really big moth! Are you okay?' },
            { say: 'The moth drifts off with its glow. He spends the next mile picking dust out of his collar.' },
          ], gain: 'Hero -50 HP' } },
      { label: 'Keep to the path', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'mage', mood: 'pout', text: "Fine. But if it was someone's lantern, they'll be sad." },
          { who: 'hero', mood: 'half', text: "If it was someone's lantern, they'll find it. It's very bright." },
          { say: 'When they look back, the light has moved further into the trees. Neither of them says it.' },
        ] },
    ],
  },

  goats: {
    title: 'THE LOST GOATS', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE GOATHERD', text: "Sorry! Have you seen goats? White ones. About nine." },
      { who: 'duelist', mood: 'bow', text: "Miss. For you, I'll find ten." },
      { name: 'THE GOATHERD', text: 'There were nine.' },
      { who: 'duelist', mood: 'smirk', text: "Then I'll find nine, and bring you a flower for the tenth." },
      { who: 'hero', mood: 'deadpan', text: "We can't see our own feet in this mist." },
      { who: 'duelist', mood: 'cold', text: 'Then stay here and look at nothing. Nobody asked you.' },
    ],
    choices: [
      { label: 'Search the mist together', sub: 'Everyone loses 15% of max HP. +35 gold', fx: s => { RE.all(s, -0.15); RE.gold(s, 35); },
        after: [
          { who: 'mage', mood: 'happy', text: 'Found one! It was eating my bag, but I found it!' },
          { who: 'duelist', mood: 'hurt', text: 'Eight... One of them kicked me. Nine!' },
          { who: 'hero', mood: 'smirk', text: 'I found one too. It found me first.' },
          { say: "By dark all nine are back. The goatherd pays them in coins and cheese, and the duelist won't stop smiling." },
        ], gain: '+35 gold  ·  Everyone -15% HP' },
      { label: 'Let the duelist call them', sub: 'Even odds: +35 gold, or the duelist loses 60 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 35),
          after: [
            { who: 'duelist', mood: 'smirk', text: 'Goats like a gentleman. Everyone does.' },
            { who: 'hero', mood: 'surprised', text: "...They're all just walking to him." },
            { say: 'They follow him out of the mist in a line. The goatherd laughs so hard she has to sit down.' },
          ], gain: '+35 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 60),
          after: [
            { who: 'duelist', mood: 'hurt', text: "That one's not a goat. That one has horns. That one is very angry." },
            { who: 'mage', mood: 'worried', text: "That's the ram! Run!" },
            { say: "The ram chases him three times round a pine before the goatherd whistles it off. He bows to her anyway, limping." },
          ], gain: 'Duelist -60 HP' } },
      { label: 'Wish her luck', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'duelist', mood: 'sad', text: 'We left a lady alone in the mist. I will think about this forever.' },
          { who: 'hero', mood: 'half', text: 'She has a dog.' },
          { who: 'duelist', mood: 'cold', text: "The dog isn't me." },
        ] },
    ],
  },

  frozenPond: {
    title: 'FISH UNDER THE ICE', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There are fish under the ice! Look, they're right there!" },
      { who: 'duelist', mood: 'neutral', text: 'Silverbacks. Those are good eating. I could do something with those.' },
      { who: 'hero', mood: 'half', text: 'You cook?' },
      { who: 'duelist', mood: 'smirk', text: "Better than you fight." },
      { who: 'hero', mood: 'deadpan', text: 'Rude. Accurate, but rude.' },
    ],
    choices: [
      { label: 'Cut a hole and fish', sub: 'Hero loses 30 HP. Everyone heals 35% of max HP', fx: s => { RE.hurt(s, 'hero', 30); RE.all(s, 0.35); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Found the thin part of the ice. With my whole leg.' },
          { who: 'duelist', mood: 'laughing', text: "You found the fish too. Hand it over. Don't touch anything else." },
          { who: 'mage', mood: 'happy', text: "This is the best thing I've ever eaten. I mean it!" },
          { who: 'duelist', mood: 'flustered', text: 'Miss, you can have mine as well. And his.' },
          { say: 'He cooks on a flat stone over a little fire, and serves the mage first, and the hero last.' },
        ], gain: 'Everyone heals 35% of max HP  ·  Hero -30 HP' },
      { label: 'Freeze one out for him', sub: 'Mage starts the next fight with no Focus. Everyone heals 35% of max HP', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.35); },
        after: [
          { who: 'mage', mood: 'casting', text: 'If I freeze around one, we can just lift it out. Like a fish lolly.' },
          { who: 'duelist', mood: 'surprised', text: "...That's genius. Miss, you're a genius." },
          { who: 'hero', mood: 'smirk', text: "She's eating a fish lolly." },
          { say: 'He thaws it over the fire and cooks it with pine salt. Nobody talks until it is gone.' },
        ], gain: 'Everyone heals 35% of max HP  ·  Mage: no Focus next fight' },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { who: 'duelist', mood: 'bored', text: 'Fine. Dried bread again. My favourite.' },
          { who: 'mage', mood: 'giggle', text: "I like dried bread." },
          { who: 'duelist', mood: 'bow', text: "Then so do I." },
        ] },
    ],
  },

  armWrestle: {
    title: "THE WOODCUTTER'S STUMP", act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE WOODCUTTER', text: 'Beat me at the stump and the purse is yours. Lose and you chop my wood.' },
      { who: 'duelist', mood: 'smirk', text: 'Easy. Him first, though. I want to watch him lose.' },
      { who: 'hero', mood: 'angry', text: "I'm not going to lose." },
      { who: 'duelist', mood: 'sly', text: "You've got arms like a fork." },
      { who: 'hero', mood: 'deadpan', text: 'Forks are very strong. Ask any food.' },
    ],
    choices: [
      { label: 'The hero goes', sub: 'Even odds: +40 gold, or Hero loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'hero', mood: 'surprised', text: 'I won. Did I win? I won!' },
            { who: 'duelist', mood: 'cold', text: 'He let you.' },
            { name: 'THE WOODCUTTER', text: "I didn't let him." },
            { say: 'The woodcutter pays up and shakes his hand. The duelist is quiet for a long time after.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'hero', 40),
          after: [
            { who: 'hero', mood: 'hurt', text: "My arm doesn't bend that way. It does now." },
            { who: 'duelist', mood: 'laughing', text: "Like a fork. I said it. Didn't I say it?" },
            { say: 'They chop his wood until sundown. The woodcutter gives them supper anyway.' },
          ], gain: 'Hero -40 HP' } },
      { label: 'The duelist goes', sub: 'Even odds: +40 gold, or the duelist loses 40 HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'duelist', mood: 'smirk', text: "Wrists. It's all in the wrists. Fencers have the best wrists." },
            { who: 'hero', mood: 'half', text: "You'll put that on your grave." },
            { say: 'He spends the purse at once, on nothing, and gives the change to the mage.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.hurt(s, 'duelist', 40),
          after: [
            { who: 'duelist', mood: 'flustered', text: "I slipped. The stump's wet. I'm very humble. Let's go." },
            { who: 'hero', mood: 'smirk', text: 'Fork arms.' },
            { who: 'duelist', mood: 'angry', text: 'Say it again and I chop YOU.' },
          ], gain: 'Duelist -40 HP' } },
      { label: 'Chop his wood for pay', sub: 'Everyone starts the next fight with 1 less Focus. +20 gold', fx: s => { RE.next(s, 'all', { startFocus: -1 }); RE.gold(s, 20); },
        after: [
          { who: 'duelist', mood: 'bored', text: "This is beneath me. Like, a lot." },
          { who: 'mage', mood: 'determined', text: "I'm good at stacking! Look, I stacked nine!" },
          { say: 'She stacks them crooked and he fixes every one without a word. They leave tired, and a little richer.' },
        ], gain: '+20 gold  ·  Everyone: -1 Focus next fight' },
    ],
  },

  toll: {
    title: 'THE TOLL ROPE', act: 2, when: s => RE.has(s, 'duelist'),
    talk: [
      { name: 'THE TOLL SISTERS', text: "Road's closed. Unless you pay the toll." },
      { who: 'hero', mood: 'neutral', text: "There's a rope across it. That's not a road closing. That's a rope." },
      { name: 'THE TOLL SISTERS', text: "It's a very serious rope." },
      { who: 'duelist', mood: 'bow', text: "Ladies. Name your price. Name two." },
      { who: 'hero', mood: 'worried', text: "Don't name two." },
    ],
    choices: [
      { label: 'Pay the toll', sub: '-30 gold. Everyone starts the next fight with 2 more Focus', fx: s => { RE.gold(s, -30); RE.next(s, 'all', { startFocus: 2 }); }, need: s => s.gold >= 30,
        after: [
          { who: 'duelist', mood: 'smirk', text: 'And a little more, for the rope. It is a beautiful rope.' },
          { name: 'THE TOLL SISTERS', text: "...We'll throw in the shortcut. Stay off the left path." },
          { say: 'The shortcut saves them half a day. The duelist waves until the trees take the sisters out of sight.' },
        ], gain: '-30 gold  ·  Everyone: +2 Focus next fight' },
      { label: 'Step over the rope', sub: 'Fight the toll keepers\u2019 wolves', fight: { name: 'The toll rope', kinds: ['fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'smirk', text: "I'm just going to step over it." },
          { name: 'THE TOLL SISTERS', text: 'Dogs!' },
          { who: 'hero', mood: 'surprised', text: "Those aren't dogs!" },
          { who: 'duelist', mood: 'cold', text: "Fine. I don't fight ladies. Wolves are fine." },
        ],
        won: { gold: 30,
          after: [
            { name: 'THE TOLL SISTERS', text: "Okay. Okay! You can use the road." },
            { who: 'duelist', mood: 'bow', text: 'Your wolves fought with honour. Like you.' },
            { who: 'hero', mood: 'deadpan', text: 'They tried to eat us.' },
            { say: 'The sisters leave a few coins on the rope post as they go, as if it was their idea.' },
          ], gain: '+30 gold' } },
    ],
  },

  // (the long one of act 2)
  cottage: {
    title: 'THE COTTAGE IN THE SNOW', act: 2, when: s => RE.has(s, 'mage') && RE.has(s, 'duelist'),
    talk: [
      { who: 'mage', mood: 'surprised', text: 'A cottage! With smoke! Someone lives out here?' },
      { name: 'THE OLD WOMAN', text: "Don't come any closer! There's wolves about." },
      { who: 'hero', mood: 'neutral', text: "We know. We've met them. They were rude." },
      { name: 'THE OLD WOMAN', text: "They've been at my door three nights. I've run out of wood. I can't go out for more." },
      { who: 'duelist', mood: 'bow', text: "Madam. You won't be cold another minute. Not while I'm here." },
      { name: 'THE OLD WOMAN', text: "Aren't you a sweet boy. Are you hungry?" },
      { who: 'duelist', mood: 'flustered', text: "...I am a little hungry." },
      { who: 'hero', mood: 'deadpan', text: 'He was very brave for a whole sentence.' },
      { who: 'mage', mood: 'worried', text: 'Where are the wolves now?' },
      { name: 'THE OLD WOMAN', text: 'Behind you, dear.' },
      { who: 'mage', mood: 'surprised', text: 'Behind me?!' },
      { who: 'duelist', mood: 'cold', text: 'Get inside, madam. This part is ours.' },
    ],
    choices: [
      { label: 'Stand at her door', sub: 'Fight the pack. +40 gold and +2 parts after', fight: { name: 'The cottage door', kinds: ['fogfang', 'fogfang', 'fogfang'] },
        after: [
          { who: 'hero', mood: 'determined', text: "Three of them. Okay. That's one each. Don't take mine." },
          { who: 'duelist', mood: 'smirk', text: "I'll take yours. You can watch." },
          { who: 'mage', mood: 'determined', text: "Nobody's taking mine!" },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD WOMAN', text: 'Come in, come in. Boots off.' },
            { who: 'duelist', mood: 'neutral', text: "Let me cook, madam. You sit. I mean it, sit." },
            { say: 'He makes stew out of almost nothing. She tells them about her husband, and the mage cries a bit, happy.' },
            { who: 'hero', mood: 'half', text: 'He did the dishes too. I want that written down somewhere.' },
          ], gain: '+40 gold  ·  +2 parts for the Forge' } },
      { label: 'Chop her wood and stay the night', sub: 'Everyone loses 20% of max HP to the cold. Rests heal 10% more', fx: s => { RE.all(s, -0.2); s.restMore = (s.restMore || 0) + 0.1; },
        after: [
          { who: 'hero', mood: 'neutral', text: "We'll keep the fire up. They won't come near it." },
          { who: 'duelist', mood: 'neutral', text: "I'll take first watch. And second. You two sleep." },
          { say: 'They chop wood in the snow until their hands go numb. The wolves watch from the trees and never come close.' },
          { name: 'THE OLD WOMAN', text: 'You build a good fire. Build them like that and you\u2019ll sleep warm wherever you go.' },
          { who: 'mage', mood: 'happy', text: "I'm going to remember that forever." },
        ], gain: 'Rests heal 10% more  ·  Everyone -20% HP' },
    ],
  },

  // ---------------------------------------------------------------- act 3: Hollowdeep
  // The mine. The archer and healer join at its door (the act's second stop), so every one of these has them.
  // Archer (picked 2026-12-07): wild and loud, an excitable outdoorsy kid, big reactions, jumps in first.
  // Healer (picked 2026-12-07): gentle and soft, quiet, kind, nervous about fights, worries out loud.
  cart: {
    title: 'THE RUNAWAY CART', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'surprised', text: 'Cart! Cart coming! Can we ride it?' },
      { who: 'hero', mood: 'worried', text: 'Why is that your first question?' },
      { who: 'healer', mood: 'worried', text: "Is anyone in it? Please say there's no one in it." },
      { who: 'archer', mood: 'grin', text: 'Nobody! Just rocks! Shiny ones!' },
      { who: 'mage', mood: 'surprised', text: "It's going really fast for rocks." },
    ],
    choices: [
      { label: 'Jump in', sub: 'Even odds: +40 gold, or everyone loses 15% of max HP', odds: 0.5,
        win: { fx: s => RE.gold(s, 40),
          after: [
            { who: 'archer', mood: 'laughing', text: 'AGAIN! Can we go again?' },
            { who: 'hero', mood: 'deadpan', text: 'My stomach is still at the top.' },
            { say: 'The cart runs out of hill and stops against a pile of sacks. Some of the shiny rocks turn out to be silver.' },
          ], gain: '+40 gold' },
        lose: { fx: s => RE.all(s, -0.15),
          after: [
            { who: 'archer', mood: 'grin', text: 'Okay. There were no brakes. Good to know.' },
            { who: 'healer', mood: 'worried', text: "Is everyone's head on? Count your fingers. Out loud, please." },
            { say: 'The cart throws them into a heap of sacks. Nothing is broken. The healer checks twice anyway.' },
          ], gain: 'Everyone -15% HP' } },
      { label: 'Stop it', sub: 'Hero loses 50 HP. +2 parts', fx: s => { RE.hurt(s, 'hero', 50); RE.parts(s, 2); },
        after: [
          { who: 'hero', mood: 'determined', text: "I've got it. I've got it. I've--" },
          { who: 'hero', mood: 'hurt', text: "I don't have it. I'm going backwards." },
          { who: 'duelist', mood: 'cold', text: 'Plant your feet, idiot. Like this.' },
          { say: 'Between the two of them they stop it a step from the drop. Some of the ore is good enough for the Forge.' },
        ], gain: '+2 parts for the Forge  ·  Hero -50 HP' },
      { label: 'Let it go by', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', text: 'We could have ridden it.' },
          { who: 'healer', mood: 'smile', text: 'Next time. Maybe. Probably not.' },
        ] },
    ],
  },

  canary: {
    title: 'THE LITTLE YELLOW BIRD', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'mage', mood: 'happy', text: "There's a bird in a cage down here. A little yellow one!" },
      { who: 'healer', mood: 'sad', text: 'Miners bring them down. If the air goes bad, the bird feels it first.' },
      { who: 'hero', mood: 'worried', text: 'Feels it how?' },
      { who: 'healer', mood: 'sad', text: 'It stops singing.' },
      { who: 'archer', mood: 'surprised', text: "It's singing right now. So the air's fine! Let's see what's down the tunnel!" },
    ],
    choices: [
      { label: 'Take the bird with you', sub: 'The healer starts the next fight with 2 more Focus', fx: s => RE.next(s, 'healer', { startFocus: 2 }),
        after: [
          { who: 'healer', mood: 'smile', text: "Hello. It's all right. You can come with us." },
          { who: 'mage', mood: 'giggle', text: "It's singing louder. It likes you." },
          { say: 'The healer sings back to it under her breath, and for once she forgets to be scared of the dark.' },
        ], gain: 'Healer: +2 Focus next fight' },
      { label: 'Go down the tunnel', sub: 'Even odds: +3 parts, or everyone loses 20% of max HP', odds: 0.5,
        win: { fx: s => RE.parts(s, 3),
          after: [
            { who: 'archer', mood: 'laughing', text: 'Look at this! They left half their dig!' },
            { who: 'healer', mood: 'worried', text: 'Fill your bag and come back. Please. The bird is still singing, right?' },
            { say: 'It sings the whole time. They come back up with full packs and lamp soot on their faces.' },
          ], gain: '+3 parts for the Forge' },
        lose: { fx: s => RE.all(s, -0.2),
          after: [
            { who: 'mage', mood: 'worried', text: "Is it me, or is it hard to breathe? Okay, it's not me." },
            { who: 'healer', mood: 'stern', text: 'Out. Everybody out. Right now.' },
            { say: 'Back at the cage, the little bird is quiet. It starts singing again once they are all sitting by it, coughing.' },
          ], gain: 'Everyone -20% HP' } },
      { label: 'Open the cage', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'grin', text: 'Go on! Go find the sky!' },
          { who: 'hero', mood: 'half', text: 'It went down the tunnel.' },
          { who: 'archer', mood: 'sulking', text: "...It'll figure it out." },
        ] },
    ],
  },

  mushrooms: {
    title: 'THE GLOWING MUSHROOMS', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: "Mushrooms that glow! I'm eating one." },
      { who: 'healer', mood: 'surprised', text: 'No! Wait, wait. Let me look first.' },
      { who: 'archer', mood: 'sulking', text: 'You always say that.' },
      { who: 'healer', mood: 'worried', text: 'Because you always eat things.' },
      { who: 'mage', mood: 'happy', text: 'They look like little lamps.' },
    ],
    choices: [
      { label: 'Let her eat one', sub: 'Even odds: Archer +3 Focus next fight, or Archer -60 HP', odds: 0.5,
        win: { fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', text: 'I feel AMAZING. I can hear my hair.' },
            { who: 'healer', mood: 'worried', text: "That's... is that good? I think that's good?" },
            { say: 'She runs ahead of everyone for an hour, glowing a little around the mouth.' },
          ], gain: 'Archer: +3 Focus next fight' },
        lose: { fx: s => RE.hurt(s, 'archer', 60),
          after: [
            { who: 'archer', mood: 'hurt', text: 'Okay. Bad one. That was a bad one.' },
            { who: 'healer', mood: 'healing', text: 'Sit. Breathe slowly. I told you so, but nicely.' },
            { say: "The healer rubs her back until she's steady, and doesn't mention it again." },
          ], gain: 'Archer -60 HP' } },
      { label: 'Let the healer pick some', sub: 'Everyone heals 20%. Healer starts the next fight with no Focus', fx: s => { RE.all(s, 0.2); RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); },
        after: [
          { who: 'healer', mood: 'neutral', text: 'These ones. Not those. Never the spotty ones.' },
          { who: 'hero', mood: 'half', text: "How do you know all this?" },
          { who: 'healer', mood: 'smile', text: 'I ate a spotty one once.' },
          { say: 'She spends a long while sorting them and makes a broth that tastes like the forest floor. It works.' },
        ], gain: 'Everyone heals 20% of max HP  ·  Healer: no Focus next fight' },
      { label: 'Keep walking', sub: 'Nothing lost',
        after: [
          { who: 'archer', mood: 'sulking', text: "I'm going to think about those mushrooms forever." },
        ] },
    ],
  },

  lampOil: {
    title: 'THE LAMP SELLER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { name: 'THE LAMP SELLER', text: "Oil! Lamp oil! It's dark down there and it gets darker." },
      { who: 'duelist', mood: 'bow', text: "Madam. With you standing here, it isn't dark at all." },
      { who: 'archer', mood: 'laughing', text: 'HA! Did he just say that out loud?' },
      { who: 'hero', mood: 'deadpan', text: 'He does that. You get used to it.' },
      { who: 'healer', mood: 'amused', text: '...It was a little sweet.' },
      { who: 'duelist', mood: 'flustered', text: 'Thank you.' },
    ],
    choices: [
      { label: 'Buy a flask', sub: '-20 gold. Everyone starts the next fight with 1 more Focus', fx: s => { RE.gold(s, -20); RE.next(s, 'all', { startFocus: 1 }); }, need: s => s.gold >= 20,
        after: [
          { name: 'THE LAMP SELLER', text: 'Keep the wick short. It burns longer.' },
          { who: 'mage', mood: 'happy', text: "Everything's so much brighter. Hi, everyone! I can see you now!" },
          { say: 'With the lamps turned up, the tunnels stop feeling like they go on forever.' },
        ], gain: '-20 gold  ·  Everyone: +1 Focus next fight' },
      { label: 'Let the duelist haggle', sub: 'Even odds: everyone +2 Focus next fight, or -40 gold', odds: 0.5,
        win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
          after: [
            { name: 'THE LAMP SELLER', text: 'Oh, just take it. Take two. You talk too much.' },
            { who: 'duelist', mood: 'smirk', text: 'A pleasure doing business, madam.' },
            { who: 'archer', mood: 'surprised', text: 'That WORKED?' },
            { say: 'He walks with his head high for the next mile. Nobody has the heart to bring him down.' },
          ], gain: 'Everyone: +2 Focus next fight' },
        lose: { fx: s => RE.gold(s, -40),
          after: [
            { who: 'duelist', mood: 'bow', text: "Twenty? For oil this fine? I couldn't. I'll pay forty." },
            { who: 'hero', mood: 'angry', text: 'That is not how haggling works!' },
            { name: 'THE LAMP SELLER', text: "I'll take it. Thank you, sweetheart." },
            { say: 'The flask goes to the duelist, who carries it like a gift. Nobody else is allowed to touch it.' },
          ], gain: '-40 gold' } },
      { label: 'Walk on in the dark', sub: 'Nothing lost',
        after: [
          { who: 'duelist', mood: 'sad', text: 'Farewell, madam. I will think of you every time it gets dark.' },
          { who: 'hero', mood: 'deadpan', text: "We're in a mine. It's always dark." },
        ] },
    ],
  },

  echo: {
    title: 'THE BIG ECHO', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer'),
    talk: [
      { who: 'archer', mood: 'grin', text: 'This cave is HUGE. HELLO!' },
      { who: 'healer', mood: 'worried', text: "Please don't. Please don't yell in the cave." },
      { who: 'archer', mood: 'laughing', text: "It yelled back! Did you hear it? HELLO!" },
      { who: 'mage', mood: 'worried', text: "Okay, that last echo didn't sound like her." },
      { who: 'hero', mood: 'worried', text: "Nope. That one had teeth." },
    ],
    choices: [
      { label: 'See what answered', sub: 'Fight what lives in the cave. +30 gold after', fight: { name: 'The big echo', kinds: ['moth', 'rockjaw'] },
        after: [
          { who: 'archer', mood: 'aiming', text: 'I woke it up. I get the first shot. That is the rule.' },
          { who: 'healer', mood: 'worried', text: "That's not a rule. Nobody made that rule." },
        ],
        won: { gold: 30,
          after: [
            { who: 'archer', mood: 'cocky', text: 'See? Totally fine.' },
            { who: 'healer', mood: 'tired', text: "I'm going to need a minute. And then another minute." },
            { say: 'Its nest is full of things it took from miners, coins mostly. They split them by the light of the mage’s spell.' },
          ], gain: '+30 gold' } },
      { label: 'Hush her and sneak past', sub: 'Archer starts the next fight with 1 less Focus (she sulks)', fx: s => RE.next(s, 'archer', { startFocus: -1 }),
        after: [
          { who: 'archer', mood: 'sulking', text: "Fine. I'm being quiet. Look how quiet I'm being." },
          { who: 'healer', mood: 'smile', text: 'Thank you. You did it so well.' },
          { say: "They creep past on their toes. She doesn't speak for an hour, which might be a record." },
        ], gain: 'Archer: -1 Focus next fight' },
    ],
  },

  rooftop: {
    title: 'THE COIN IN THE ROOF', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'duelist'),
    talk: [
      { who: 'archer', mood: 'cocky', text: 'See that coin stuck up in the rock? I can knock it down from here.' },
      { who: 'duelist', mood: 'smirk', text: "You? From here? You'd miss the whole roof." },
      { who: 'archer', mood: 'angry', text: 'Wanna bet?!' },
      { who: 'healer', mood: 'worried', text: "Please don't shoot the roof. We're under the roof." },
      { who: 'hero', mood: 'smirk', text: "I'm putting money on this." },
    ],
    choices: [
      { label: 'Bet on the archer', sub: 'Even odds: +30 gold, or -20 gold', odds: 0.5, need: s => s.gold >= 20,
        win: { fx: s => RE.gold(s, 30),
          after: [
            { who: 'archer', mood: 'laughing', text: 'HA! HA! Pay up, fancy boy!' },
            { who: 'duelist', mood: 'bored', text: 'Lucky. ...That was a very good shot.' },
            { say: "The coin comes down with a little rain of others that were stuck behind it. She lets the hero keep his winnings." },
          ], gain: '+30 gold' },
        lose: { fx: s => RE.gold(s, -20),
          after: [
            { who: 'archer', mood: 'surprised', text: 'It moved! The coin moved!' },
            { who: 'duelist', mood: 'smirk', text: 'Coins do not move.' },
            { who: 'healer', mood: 'worried', text: 'Some dust fell. Is that dust bad? Should we go?' },
            { say: "Her arrow is still stuck up there. She says she'll come back for it. She won't." },
          ], gain: '-20 gold' } },
      { label: 'Talk them out of it', sub: 'Nothing lost',
        after: [
          { who: 'hero', mood: 'neutral', text: "Okay, nobody shoots the roof. The roof's doing great." },
          { who: 'archer', mood: 'sulking', text: 'I would have hit it.' },
          { who: 'healer', mood: 'smile', text: 'I know you would. Thank you for not.' },
        ] },
    ],
  },

  // (the long one of act 3)
  oldMiner: {
    title: 'THE LAST MINER', act: 3, when: s => RE.has(s, 'archer') && RE.has(s, 'healer') && RE.has(s, 'mage'),
    talk: [
      { name: 'THE OLD MINER', text: "Who's there? If you're a crawler, I'll warn you, I bite back." },
      { who: 'hero', mood: 'surprised', text: "We're not crawlers. We're people. Mostly." },
      { name: 'THE OLD MINER', text: "Huh. People. Haven't seen people down here in a month." },
      { who: 'healer', mood: 'worried', text: 'A month? Have you been eating? Are you hurt? Let me look at that arm.' },
      { name: 'THE OLD MINER', text: "Everyone else went up. I stayed. Forty years I dug this mine. I'm not leaving it to bugs." },
      { who: 'archer', mood: 'grin', text: "That's so cool. You're like a guard." },
      { name: 'THE OLD MINER', text: "I'm like an old man who can't sleep for the scratching. They come up the east shaft every night." },
      { who: 'mage', mood: 'determined', text: "Then we'll stop them! That's what we're good at. Mostly." },
      { who: 'hero', mood: 'half', text: "She said mostly. That's our word now." },
      { name: 'THE OLD MINER', text: "You'd do that? For a stubborn old man?" },
      { who: 'healer', mood: 'smile', text: "You're not that stubborn. You let me look at your arm." },
      { name: 'THE OLD MINER', text: '...Here they come. Listen.' },
    ],
    choices: [
      { label: 'Hold the east shaft', sub: 'Fight the crawlers. +40 gold and +2 parts after', fight: { name: 'The east shaft', kinds: ['moth', 'crawler', 'crawler'] },
        after: [
          { who: 'archer', mood: 'aiming', text: "I see them! I see like, so many legs!" },
          { who: 'healer', mood: 'worried', text: "Everyone stay close to me. I mean it. Please." },
          { who: 'hero', mood: 'determined', text: "Okay. Nobody gets bitten. Except the bugs." },
        ],
        won: { gold: 40, fx: s => RE.parts(s, 2),
          after: [
            { name: 'THE OLD MINER', text: "Quiet. Listen to that. Nothing. I'd forgotten what nothing sounds like." },
            { who: 'archer', mood: 'laughing', text: "It sounds like we WON." },
            { say: 'He gives them the good silver from his last dig, and shows the healer the knot he uses to tie off a lamp. She practises it for a week.' },
            { who: 'healer', mood: 'smile', text: "He's going to sleep tonight. That's the best part." },
          ], gain: '+40 gold  ·  +2 parts for the Forge' } },
      { label: 'Walk him up to daylight', sub: '+1 Potion. Everyone starts the next fight with 1 less Focus', fx: s => { RE.bottle('potion'); RE.next(s, 'all', { startFocus: -1 }); },
        after: [
          { name: 'THE OLD MINER', text: "Up? I haven't been up in... fine. Fine. Just to look." },
          { who: 'mage', mood: 'happy', text: "You'll love it. There's sky. It's really big." },
          { say: 'It is a long climb. At the top he stands in the sun with his eyes shut for a long time, and nobody hurries him.' },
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
            { who: 'hero', mood: 'half', text: 'Still five of us. I counted.' },
            { name: 'SABLE', text: "Keep the sword. I'll make another." },
            { who: 'duelist', mood: 'surprised', text: 'Her sword? For me?' },
            { name: 'SABLE', text: 'You dodge well. Not well enough yet.' },
            { say: 'She walks back down the road she came by. Nobody follows her.' },
            { who: 'healer', mood: 'tired', text: "Sit down, all of you. Let me see. Oh, look at you all..." },
          ], gain: s => sableGain(s) },
        lost: {
          after: [
            { name: 'SABLE', text: 'Not yet. Come back stronger.' },
            { who: 'mage', mood: 'hurt', text: 'Okay, so... ow. Everything. Ow.' },
            { who: 'archer', mood: 'hurt', text: 'That was AWESOME. Ow. But awesome.' },
            { say: 'When they look up, the crossroads is empty. Only two cuts in the road are left where her swords stood.' },
            { who: 'healer', mood: 'tired', text: "Slowly. Slowly. I've got you. I've got all of you." },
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
      { who: 'hero', mood: 'neutral', text: "Somebody's map case." },
      { who: 'mage', mood: 'happy', text: 'Okay, so they lost it. Which makes it ours. Sort of.' },
      { who: 'hero', mood: 'half', text: 'Sort of.' },
      { who: 'mage', mood: 'determined', text: "I'm opening it. If it's a snake, that's on you." },
    ],
    choices: [
      { label: 'Read the map', sub: 'The ? stops on this map show what they are', fx: s => RE.reveal(s),
        after: [
          { who: 'mage', mood: 'surprised', text: 'Someone marked every stop on our road. In tiny writing.' },
          { who: 'hero', mood: 'smirk', text: 'Every stop. One smudge.' },
          { who: 'mage', mood: 'giggle', text: "The smudge is mine. Don't look at the smudge." },
          { say: 'They hold the old map against their own. The marks line up.' },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Keep the case', sub: "+35 gold. It's good leather", fx: s => RE.gold(s, 35),
        after: [
          { who: 'hero', mood: 'neutral', text: 'Good leather. Thirty-five gold.' },
          { who: 'mage', mood: 'pout', text: "You didn't even look at the map." },
          { who: 'hero', mood: 'deadpan', text: "Maps are free. Leather isn't." },
          { say: 'He leaves the map on a fence post for whoever comes back for it.' },
        ], gain: '+35 gold' },
    ],
  },

  roadStone: {
    title: 'THE STONE WITH A HOLE', any: true, when: s => RE.has(s, 'mage') && !Run.owns('kRoadStone'),
    talk: [
      { who: 'mage', mood: 'happy', text: 'A stone with a hole right through it! Those are lucky.' },
      { who: 'hero', mood: 'neutral', text: 'Says who?' },
      { who: 'mage', mood: 'neutral', text: 'My aunt. She also said cats can see ghosts.' },
      { who: 'hero', mood: 'half', text: 'Can they?' },
      { who: 'mage', mood: 'worried', text: "...I don't want to talk about the cats." },
    ],
    choices: [
      { label: 'Keep it', sub: "A keepsake: everyone's first attack in each fight deals 25% more", fx: s => RE.keep(s, 'kRoadStone'),
        after: [
          { who: 'hero', mood: 'smirk', text: 'One lucky stone. No ghosts.' },
          { who: 'mage', mood: 'giggle', text: 'So far.' },
          { say: 'He ties it to his belt with a bit of string. It knocks against his sword with every step.' },
        ], gain: 'Keepsake: Road Stone' },
      { label: 'Look through the hole', sub: 'Even odds: everyone heals 25% of max HP, or the hero loses 30 HP', odds: 0.5,
        win: { fx: s => RE.all(s, 0.25),
          after: [
            { who: 'mage', mood: 'surprised', text: 'Well? What do you see?' },
            { who: 'hero', mood: 'neutral', text: 'You. Smiling.' },
            { who: 'mage', mood: 'happy', text: "That's lucky! I think that's lucky." },
            { say: 'Nothing changes. Everyone walks a little lighter for a while anyway.' },
          ], gain: 'Everyone heals 25% of max HP' },
        lose: { fx: s => RE.hurt(s, 'hero', 30),
          after: [
            { who: 'hero', mood: 'hurt', text: 'A bug flew in my eye.' },
            { who: 'mage', mood: 'flustered', text: "That's... probably also lucky? For the bug?" },
          ], gain: 'Hero -30 HP' } },
    ],
  },

  bundle: {
    title: 'THE WRAPPED BUNDLE', any: true, when: s => RE.has(s, 'mage') && s.gold >= 25,
    talk: [
      { name: 'THE TRADER', text: "Fifty gold. Don't ask what's in it." },
      { who: 'mage', mood: 'surprised', text: "What's in it?" },
      { name: 'THE TRADER', text: "That's asking." },
      { who: 'hero', mood: 'neutral', text: "It's heavy. Metal." },
      { name: 'THE TRADER', text: 'Could be. Could be a very heavy sandwich.' },
    ],
    choices: [
      { label: 'Buy it', sub: '-50 gold. Something rare for the Forge', need: s => s.gold >= 50, fx: s => { RE.gold(s, -50); RE.rare(s); },
        after: [
          { who: 'mage', mood: 'surprised', text: "It's not a sandwich!" },
          { who: 'hero', mood: 'smirk', text: "Shame. I'm hungry." },
          { say: 'Inside, rolled in an old shirt, is something worth far more than fifty gold. The trader is already gone.' },
        ], gain: s => '-50 gold  ·  ' + s.rareGot },
      { label: 'Haggle', sub: 'Even odds: it costs 25 gold, or the trader walks off', odds: 0.5,
        win: { fx: s => { RE.gold(s, -25); RE.rare(s); },
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty-five.' },
            { name: 'THE TRADER', text: 'Forty.' },
            { who: 'hero', mood: 'neutral', text: 'Twenty-five. And my spoon.' },
            { name: 'THE TRADER', text: '...Show me the spoon.' },
            { say: "It's a very good spoon. He doesn't say a word for the next hour." },
          ], gain: s => '-25 gold  ·  ' + s.rareGot },
        lose: {
          after: [
            { who: 'hero', mood: 'neutral', text: 'Twenty.' },
            { name: 'THE TRADER', text: 'Goodbye.' },
            { who: 'mage', mood: 'pout', text: 'It might have been a sandwich.' },
          ], gain: 'Nothing gained' } },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'THE TRADER', text: 'Your loss.' },
          { who: 'mage', mood: 'neutral', text: 'It was probably a sandwich. Right?' },
        ] },
    ],
  },

  smithKids: {
    title: "THE SMITH'S KIDS", any: true, when: s => RE.has(s, 'mage'),
    talk: [
      { name: 'A KID', text: "You've got a real sword. Can we see?" },
      { who: 'hero', mood: 'surprised', text: "Sure. Don't touch the edge." },
      { name: 'A KID', text: "It's all chipped. Our dad could fix that." },
      { who: 'mage', mood: 'happy', text: "Your dad's a smith? Okay, so that's really lucky." },
      { name: 'A KID', text: 'Only if you show us a real move first.' },
    ],
    choices: [
      { label: 'Show them a move', sub: 'Hero loses 20 HP. One worn piece is tempered +1 for this run', fx: s => { RE.hurt(s, 'hero', 20); RE.temper(s); },
        after: [
          { who: 'hero', mood: 'hurt', text: "And that's how you fall over." },
          { name: 'A KID', text: 'Do it again!' },
          { say: 'He does it four more times. Their dad laughs the whole time he works, and does a good job anyway.' },
        ], gain: s => 'Hero -20 HP  ·  ' + s.temperGot },
      { label: 'Let the mage show a spell', sub: 'Even odds: one worn piece tempered +1, or the mage loses 40 HP', odds: 0.5,
        win: { fx: s => RE.temper(s),
          after: [
            { who: 'mage', mood: 'casting', text: 'Okay, so. One little snowflake. Very gentle.' },
            { name: 'A KID', text: 'Again! Bigger!' },
            { say: 'Their dad comes out to see the snow, and fixes the sword while he watches.' },
          ], gain: s => s.temperGot },
        lose: { fx: s => RE.hurt(s, 'mage', 40),
          after: [
            { who: 'mage', mood: 'flustered', text: 'That was meant to be smaller. Is everyone okay?' },
            { name: 'A KID', text: 'Our roof is frozen.' },
            { who: 'mage', mood: 'hurt', text: "...I'll help thaw it." },
            { say: 'It takes her the rest of the afternoon.' },
          ], gain: 'Mage -40 HP' } },
      { label: 'Not today', sub: 'Nothing gained, nothing lost',
        after: [
          { name: 'A KID', text: "You can't do any moves. I knew it." },
          { who: 'hero', mood: 'embarrassed', text: 'I can do two.' },
        ] },
    ],
  },

  // ---- area 1
  emberFall: {
    title: 'EMBERS FROM THE SKY', area: 1, when: s => RE.has(s, 'mage') && !Run.owns('kBottledEmber'),
    talk: [
      { who: 'mage', mood: 'surprised', text: "It's snowing. No, wait. It's warm. Why is it warm?" },
      { who: 'hero', mood: 'neutral', text: 'Embers. From the hole.' },
      { who: 'mage', mood: 'worried', text: "Okay, so we're standing in it. Should we not stand in it?" },
      { who: 'hero', mood: 'neutral', text: 'Probably not.' },
      { who: 'mage', mood: 'determined', text: 'I could catch one. In a jar. A safe jar.' },
    ],
    choices: [
      { label: 'Catch one in a jar', sub: "Mage loses 40 HP. A keepsake: everyone's ultimate fills 15% faster", fx: s => { RE.hurt(s, 'mage', 40); RE.keep(s, 'kBottledEmber'); },
        after: [
          { who: 'mage', mood: 'hurt', text: "Got it! Ow. Got it. It's in. Ow." },
          { who: 'hero', mood: 'smirk', text: 'Two burns. One jar.' },
          { say: 'The ember sits at the bottom of the jar and glows all night. She checks on it every hour.' },
        ], gain: 'Mage -40 HP  ·  Keepsake: Bottled Ember' },
      { label: 'Sweep them up', sub: '+30 embers for the Forge. Everyone loses 10% of max HP', fx: s => { RE.embers(s, 30); RE.all(s, -0.1); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Thirty. Thirty-one. Hot.' },
          { who: 'mage', mood: 'giggle', text: "You're counting burns now?" },
          { who: 'hero', mood: 'deadpan', text: 'Thirty-two.' },
        ], gain: '+30 embers  ·  Everyone -10% HP' },
      { label: 'Get under cover', sub: 'Nothing gained, nothing lost',
        after: [{ say: 'They wait under a ledge until it stops. The road smokes for an hour after.' }] },
    ],
  },

  castShell: {
    title: 'THE EMPTY SHELL', area: 1, when: s => RE.has(s, 'mage') && !!Bank.story.beatShell,
    talk: [
      { who: 'mage', mood: 'surprised', text: "That's a Shell Beast. Don't move. Nobody move." },
      { who: 'hero', mood: 'neutral', text: "It's empty." },
      { who: 'mage', mood: 'neutral', text: "It's... oh. Just the shell. They grow out of them?" },
      { who: 'hero', mood: 'half', text: 'Like boots.' },
      { who: 'mage', mood: 'giggle', text: 'Huge, horrible boots.' },
    ],
    choices: [
      { label: 'Break off a plate', sub: '+2 Tide Plates for the Forge. Hero loses 40 HP', fx: s => { RE.mat(s, 'tidePlate', 2); RE.hurt(s, 'hero', 40); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Still sharp.' },
          { who: 'mage', mood: 'worried', text: "You're bleeding on the boot." },
          { say: 'The plate comes away with a crack that runs all the way down the beach.' },
        ], gain: '+2 Tide Plates  ·  Hero -40 HP' },
      { label: 'Rest inside it', sub: 'Everyone heals 35% of max HP', fx: s => RE.all(s, 0.35),
        after: [
          { who: 'mage', mood: 'happy', text: "It's warm in here. It smells like the sea." },
          { who: 'hero', mood: 'deadpan', text: 'It smells like the beast.' },
          { say: 'They sleep an hour in the shell, out of the wind. Nobody admits how good it was.' },
        ], gain: 'Everyone heals 35% of max HP' },
    ],
  },

  // ---- area 2 (all five walk it)
  buried: {
    title: 'THE BURIED CARAVAN', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'archer', mood: 'neutral', text: 'Wagon wheel. Under the ash.' },
      { who: 'duelist', mood: 'smirk', text: "I'll dig. I'm a great digger. Took me a week to learn." },
      { who: 'healer', mood: 'stern', text: 'Nobody digs without gloves.' },
      { who: 'mage', mood: 'worried', text: 'Okay, so... could there be people under there?' },
      { who: 'archer', mood: 'neutral', text: 'Not for years. Three wagons.' },
    ],
    choices: [
      { label: 'Dig them out', sub: 'Everyone loses 15% of max HP. +40 gold and +3 parts', fx: s => { RE.all(s, -0.15); RE.gold(s, 40); RE.parts(s, 3); },
        after: [
          { who: 'duelist', mood: 'hurt', text: "My back. Fencers aren't built for digging." },
          { who: 'healer', mood: 'teasing', text: 'Then what was that noise?' },
          { say: 'Under the ash are crates of old coin and tools, packed by someone careful.' },
        ], gain: '+40 gold  ·  +3 parts  ·  Everyone -15% HP' },
      { label: 'Read their tracks', sub: 'The ? stops on this map show what they are', need: s => RE.unknowns(s), needSay: 'No ? stops left on this map', fx: s => RE.reveal(s),
        after: [
          { who: 'archer', mood: 'neutral', text: 'They went that way. Then that way.' },
          { who: 'mage', mood: 'surprised', text: 'How can you tell? It all looks grey.' },
          { who: 'archer', mood: 'grin', text: 'Grew up here.' },
          { say: 'She draws the road ahead in the ash with an arrow, every turn of it.' },
        ], gain: 'The ? stops on this map are shown' },
      { label: 'Let them rest', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'healer', mood: 'neutral', text: 'Leave them be. Come on, all of you.' }] },
    ],
  },

  glassField: {
    title: 'THE GLASS FIELD', area: 2, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "The ground's all glass. Did lightning do this?" },
      { who: 'archer', mood: 'neutral', text: 'Every storm. Mind your feet.' },
      { who: 'hero', mood: 'hurt', text: 'Six cuts.' },
      { who: 'healer', mood: 'stern', text: 'Sit down. Show me.' },
      { who: 'duelist', mood: 'sly', text: 'I could make a mirror out of this. For my face.' },
    ],
    choices: [
      { label: 'Gather the best pieces', sub: '+3 Storm Glass for the Forge. Hero loses 30 HP', fx: s => { RE.mat(s, 'stormGlass', 3); RE.hurt(s, 'hero', 30); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Seven cuts.' },
          { who: 'healer', mood: 'tired', text: 'Sit. Down.' },
          { say: 'The pieces go into the pack wrapped in his spare shirt. He picks glass out of his gloves for a week.' },
        ], gain: '+3 Storm Glass  ·  Hero -30 HP' },
      { label: 'Have the mage polish a shard', sub: 'Mage loses 30 HP. A keepsake: hits fill the stagger bar 15% faster', need: s => !Run.owns('kStormGlass'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'mage', 30); RE.keep(s, 'kStormGlass'); },
        after: [
          { who: 'mage', mood: 'casting', text: 'Okay, so a little water, a little wind... there.' },
          { who: 'duelist', mood: 'surprised', text: 'I can see my whole face in it.' },
          { who: 'archer', mood: 'grin', text: 'Shame.' },
          { say: 'It hums when a storm is near. The mage ties it to her book.' },
        ], gain: 'Mage -30 HP  ·  Keepsake: Storm Glass' },
      { label: 'Walk around it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', text: 'Long way round. Two hours.' }] },
    ],
  },

  // ---- area 2, act 1: the Ash Flats
  ashSpring: {
    title: 'THE HOT SPRING', act: 4, when: s => RE.all5(s),
    talk: [
      { who: 'healer', mood: 'smile', text: "A hot spring. Everyone in. That's an order." },
      { who: 'duelist', mood: 'flustered', text: "In front of everyone? I'm keeping the mask on." },
      { who: 'archer', mood: 'neutral', text: "It's ash water. It's grey." },
      { who: 'healer', mood: 'stern', text: "It's warm. Sit." },
      { who: 'hero', mood: 'neutral', text: 'Four of us fit.' },
    ],
    choices: [
      { label: 'Everyone in', sub: 'Everyone heals 40% of max HP', fx: s => RE.all(s, 0.4),
        after: [
          { who: 'mage', mood: 'happy', text: "Okay, so I'm never leaving. I live here now." },
          { who: 'archer', mood: 'neutral', text: 'Still grey.' },
          { say: 'Five of them fit after all, if the hero sits on the edge.' },
        ], gain: 'Everyone heals 40% of max HP' },
      { label: 'Race across it', sub: 'Hero and duelist: bond +3. Both lose 30 HP', fx: s => { RE.hurt(s, 'hero', 30); RE.hurt(s, 'duelist', 30); RE.bond(s, 'hero', 'duelist', 3); },
        after: [
          { who: 'duelist', mood: 'laughing', text: 'Won. Took me one breath.' },
          { who: 'hero', mood: 'deadpan', text: 'You dived.' },
          { who: 'duelist', mood: 'smirk', text: "Diving isn't cheating. Took me a year to learn." },
          { say: 'They race four more times. Neither will say who won the most.' },
        ], gain: 'Hero and duelist: bond +3  ·  Both -30 HP' },
      { label: 'Fill bottles to take', sub: '+2 potions for the Item command', fx: s => RE.bottle('potion', 2),
        after: [
          { who: 'healer', mood: 'smile', text: 'Warm water mends. Even grey water.' },
          { who: 'archer', mood: 'sulking', text: 'Still grey.' },
        ], gain: '+2 potions' },
    ],
  },

  // ---- area 2, act 2: the Storm Ridge
  kite: {
    title: 'THE KITE ON THE RIDGE', act: 5, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "There's a kite stuck on the rocks. A real one, with a tail." },
      { who: 'archer', mood: 'neutral', text: 'In a lightning storm. No.' },
      { who: 'duelist', mood: 'sly', text: "Somebody's kid is crying about it right now." },
      { who: 'healer', mood: 'worried', text: 'Nobody climbs up there in this.' },
      { who: 'hero', mood: 'neutral', text: 'Three strikes so far.' },
    ],
    choices: [
      { label: 'Shoot the string free', sub: 'Archer and mage: bond +3. Archer loses 30 HP', fx: s => { RE.hurt(s, 'archer', 30); RE.bond(s, 'archer', 'mage', 3); },
        after: [
          { who: 'archer', mood: 'aiming', text: 'One arrow.' },
          { who: 'mage', mood: 'determined', text: "I've got it! I've... I've got it!" },
          { who: 'archer', mood: 'grin', text: 'One arrow.' },
          { say: "The kite comes down into the mage's arms, singed along one side. They leave it by the path, weighted with a stone." },
        ], gain: 'Archer and mage: bond +3  ·  Archer -30 HP' },
      { label: 'Hold it up in the storm', sub: "Hero loses 60 HP. The hero's ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 60); RE.ring(s, 'hero'); },
        after: [
          { who: 'hero', mood: 'hurt', text: 'Ow.' },
          { who: 'mage', mood: 'surprised', text: 'Your hair is standing straight up!' },
          { who: 'duelist', mood: 'laughing', text: "Best it's ever looked." },
          { who: 'healer', mood: 'stern', text: 'Sit. Now.' },
        ], gain: "Hero -60 HP  ·  Hero's ultimate is ready" },
      { label: 'Leave it', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'archer', mood: 'neutral', text: "It'll come down. In pieces." }] },
    ],
  },

  // ---- area 2, act 3: the Ember Hills
  warmEgg: {
    title: 'THE WARM EGG', act: 6, when: s => RE.all5(s),
    talk: [
      { who: 'mage', mood: 'surprised', text: "An egg! It's huge. And warm. Really, really warm." },
      { who: 'archer', mood: 'neutral', text: "Whelp egg. Mother's close." },
      { who: 'duelist', mood: 'smirk', text: "I could fight a dragon's mother. Give me a day to stretch." },
      { who: 'healer', mood: 'stern', text: "Nobody's fighting anybody's mother." },
      { who: 'hero', mood: 'neutral', text: 'Four whelps on the hill.' },
    ],
    choices: [
      { label: 'Put it back in the nest', sub: 'Fight two Ember Whelps. +40 gold after', fight: { name: 'The nest', kinds: ['whelp', 'whelp'] },
        after: [
          { who: 'hero', mood: 'determined', text: "I'll carry it. You lot watch the sky." },
          { who: 'healer', mood: 'worried', text: "Slowly. Don't drop it." },
        ],
        won: { gold: 40,
          after: [
            { who: 'mage', mood: 'happy', text: "It's back! It's home! Nobody dropped it!" },
            { who: 'archer', mood: 'neutral', text: 'Two whelps down. One egg back.' },
            { say: 'Something knocks from inside the shell. They leave before anyone has to meet whatever it is.' },
          ], gain: '+40 gold' } },
      { label: 'Take a scale from the nest', sub: 'Duelist loses 40 HP. A keepsake: a blow blocked in time sends 20% back', need: s => !Run.owns('kWhelpScale'), needSay: 'You already have one', fx: s => { RE.hurt(s, 'duelist', 40); RE.keep(s, 'kWhelpScale'); },
        after: [
          { who: 'duelist', mood: 'hurt', text: 'It bit me. The egg bit me.' },
          { who: 'archer', mood: 'laughing', text: "Eggs don't bite." },
          { who: 'duelist', mood: 'flustered', text: 'Something in that nest bit me.' },
          { say: "He holds up a scale the colour of a hot coal. He won't let anyone else hold it." },
        ], gain: 'Duelist -40 HP  ·  Keepsake: Whelp Scale' },
      { label: 'Walk away quietly', sub: 'Nothing gained, nothing lost',
        after: [{ who: 'healer', mood: 'neutral', text: 'Quietly. All of you. Quietly.' }] },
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
  return (s.sableBlade ? 'Seamcutter (a sword for the duelist)  ·  +1 Heartstone' : '+2 Heartstones') + '  ·  one of her three boons';
}

// ---------------------------------------------------------------- where they go on the map
// (v0.63.0) Two or three of an act's plain fights (rows 1, 2, 4 and 5 then; v0.84.0: more on longer maps) become road stops; which event each one is,
// is drawn when it's reached, from those of the act not yet met this run. Its own dice, so the map is as it was.
function roadPlace(M, s) {
  const act = s.act || 1;
  if (!Object.keys(ROAD_EVENTS).some(id => { const E = ROAD_EVENTS[id]; return E.any || (E.area ? E.area === areaOf(s) : E.act === act); })) return;          // (v0.84.0: area and anywhere events too)
  const r = makeRng((s.seed * 7477 + act * 131) >>> 0);
  // (v0.84.0) any row but the first, the treasure's and the rest's; act 3's longest map gets one more
  const last = mapRows(M) - 2, mid = Math.round(last / 2), more = mapRows(M) >= 12 ? 1 : 0;          // (Unknown stops may hold events too)
  const can = Object.values(M.nodes).filter(n => n.type === 'fight' && n.row > 0 && n.row < last && n.row !== mid);
  for (let k = 2 + more + (r() < 0.4 ? 1 : 0); k > 0 && can.length; k--) {
    const n = can.splice(Math.floor(r() * can.length), 1)[0];
    n.type = 'event'; n.road = true;
    if (!M.unknownPut) { M.unknownPut = true; n.type = 'unknown'; n.road = false; }          // (v0.84.0) the first of them is an Unknown stop (it may be an event still)
    // never two side by side on one row
    for (let i = can.length - 1; i >= 0; i--) if (can[i].row === n.row) can.splice(i, 1);
  }
}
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
  const id = (all.includes('sable') && !Bank.story.sableMet) ? 'sable' : ids[Math.floor(s.r() * ids.length)];          // (her first time is sure: the first act 3 road stop is hers)
  if (id === 'sable') Bank.story.sableMet = true;
  if (ROAD_EVENTS[id].once) Bank.story['ev_' + id] = true;
  met.push(id);
  return id;
}

// ---------------------------------------------------------------- playing one
const RoadEv = {
  E: null, phase: null, lines: [], i: 0, lt0: 0, CPS: 42, log: [], out: null, game: null,
  NAMES() { return (typeof CampTalk !== 'undefined' && CampTalk.NAMES) || {}; },

  // into the event: its talk first
  begin(id) {
    const E = ROAD_EVENTS[id];
    this.E = E; this.id = id; this.log = []; this.out = null; this.game = null;
    RunUI.event = { title: E.title, choices: [], road: true };
    // (v0.65.0) an event played as a scene: it has its own talk and choice, and calls back with the choice taken
    if (E.scene === 'crossroads' && typeof Crossroads !== 'undefined') { this.phase = 'scene'; Crossroads.start(Run.s, go => this.sceneDone(go)); RunUI.open('event'); return; }
    this.play(E.talk, 'choose');
    RunUI.open('event');
  },
  // a run of lines; then the phase after them
  play(lines, then) { this.phase = 'talk'; this.lines = lines || []; this.i = 0; this.lt0 = App.wall + 0.5; this.then = then; if (!this.lines.length) this.go(then); },
  go(ph) {
    this.phase = ph; RunUI.sel = 0; RunUI.t0 = App.wall; RunUI.n = (RunUI.n || 0) + 1;
    if (ph === 'done' && this.out && this.out.onDone) { const f = this.out.onDone; this.out.onDone = null; f(); }
  },
  busy() { return this.phase === 'talk' || this.phase === 'game' || this.phase === 'scene'; },
  // (v0.65.0) the scene is over: its fight, or on down the road
  sceneDone(go) {
    const s = Run.s, c = this.E.choices.find(q => q.go === go);
    this.phase = null;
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
    this.out = { gain: A.lost.gain || '' };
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
  top() { return this.phase === 'done' ? 172 : 92 + Math.min(5, this.log.length) * 13 + 10; },

  key(code) {
    if (this.phase === 'game') return this.gameKey(code);
    if (this.phase === 'scene') return Crossroads.key(code);          // (v0.65.0) the crossroads
    if (this.phase !== 'talk') return false;
    if (!ACT_KEYS.has(code) && code !== 'Escape') return true;
    const L = this.lines[this.i], typed = Math.floor((App.wall - this.lt0) * this.CPS);
    if (code === 'Escape') { this.log.push(...this.lines.slice(this.i)); this.go(this.then); Sfx.play('uiBack'); return true; }
    if (L && typed < this.text(L).length) this.lt0 = App.wall - this.text(L).length / this.CPS;
    else { this.log.push(L); if (++this.i >= this.lines.length) this.go(this.then); else this.lt0 = App.wall; }
    Sfx.play('ui');
    return true;
  },
  text: L => L.text || L.say,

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
      uiText(keyName(keyOf(this.KEYS[k])), x, y + 46, { color: lit ? '#ffe08c' : HY.cream, edge: 'line', align: 'center', font: 'M' });
    }
    const say = t < show ? 'Watch the candles.' : G.end ? '' : 'Now light them in the same order.';
    if (say) uiText(say, cx, 160, { color: HY.body, edge: 'line', align: 'center' });
    uiText(`${G.at} / ${G.seq.length}`, cx, 290, { color: HY.dim, edge: 'line', align: 'center' });
  },

  // ---- drawing (inside the run's choice screen, under its title)
  draw(open) {
    this.gameStep();
    const N = this.NAMES(), nm = L => (L.say ? '' : L.name || N[L.who] || (L.who || '').toUpperCase());
    if (this.phase === 'game') { this.drawGame(); return; }
    // what has been said, above the choices (the last five lines)
    if (this.phase === 'choose') {
      const L = this.log.slice(-5);
      L.forEach((l, i) => {
        if (open < 0.1 + i * 0.05) return;
        const name = nm(l), y = 92 + i * 13;
        let x = 222;
        if (name) x += uiText(name, x, y, { color: HY.hot[2] }) + 6;
        uiText(this.text(l), x, y, { color: i === L.length - 1 ? '#fff2cc' : HY.body, edge: 'line' });
      });
    }
    if (this.phase === 'done' && this.out) {
      if (this.out.gain) uiText(this.out.gain, 418, 140, { color: HY.gold, edge: 'line', align: 'center', font: 'M' });
      else uiText('Nothing gained.', 418, 140, { color: HY.dim, edge: 'line', align: 'center' });
    }
    if (this.phase !== 'talk') return;
    // a line in the slab: the face on the speaker's side (the hero left, everyone else right); the narrator has none
    const L = this.lines[this.i]; if (!L) return;
    // (beside the run's panel on the left, not over it)
    const X0 = 190, X1 = AW - 20, top = AH - 92, right = L.who !== 'hero', n = Math.max(0, Math.floor((App.wall - this.lt0) * this.CPS));
    uiSlab(X0, top, X1 - X0, 66, { lean: 12 });
    const face = L.who && TalkFaces.has(L.who);
    if (face) uiPortrait(L.who, L.mood || 'neutral', right ? X1 - 12 - 64 : X0 + 12, top + 1, 64, { flip: right });
    const x = face && !right ? X0 + 88 : X0 + 22, w = X1 - X0 - 88 - 22 - 8, name = nm(L);
    if (name) uiText(name, x, top + 14, { color: HY.hot[2], track: 1 });
    const rows = uiWrapLines(this.text(L), w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + (name ? 30 : 22) + i * 12, { color: L.say ? HY.body : HY.cream, edge: 'line' }); left -= r.length + 1; });
    uiText('Space: next   Esc: skip', AW - 10, AH - 8, { color: HY.dim, align: 'right' });
  },
};
