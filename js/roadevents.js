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
};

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
  sable: {
    title: 'THE CROSSROADS', act: 3, when: s => (s.party || []).length >= 4 && (!Bank.story.sableMet || makeRng((s.seed * 4271 + 9) >>> 0)() < SABLE_CHANCE),          // (2026-12-07) the user: the first act 3 always has her, then it's a chance
    talk: [
      { who: 'archer', mood: 'surprised', text: "Hey! There's somebody at the crossroads! Hi!" },
      { who: 'hero', mood: 'deadpan', text: 'Two swords. One person. Great.' },
      { name: 'THE SWORDSWOMAN', text: 'You took your time.' },
      { who: 'mage', mood: 'surprised', text: 'Okay, so, were you waiting for us? Since when?' },
      { name: 'THE SWORDSWOMAN', text: "Since this morning. I don't mind waiting." },
      { who: 'duelist', mood: 'bow', text: "Madam. Whatever you need, it's yours." },
      { name: 'THE SWORDSWOMAN', text: 'Your best. All five of you.' },
      { who: 'archer', mood: 'grin', text: "Look at her stand. She's SO strong. I want to fight her so bad." },
      { who: 'healer', mood: 'worried', text: "Please, can we not? We could just go round. Round is nice." },
      { name: 'THE SWORDSWOMAN', text: "Go round, then. I'll be here next time." },
    ],
    choices: [
      { label: 'Draw your weapons', sub: 'Fight her. Best at level 9. Losing ends this, not the run',
        fight: { name: 'Sable', kinds: ['sable'], kind: 'elite' },
        after: [
          { who: 'hero', mood: 'determined', text: 'Okay. Five on one.' },
          { name: 'THE SWORDSWOMAN', text: 'Five is fair.' },
          { who: 'mage', mood: 'determined', text: "Was that a compliment? I'm taking it." },
          { name: 'THE SWORDSWOMAN', text: "I'm Sable. Try to keep up." },
        ],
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
          ], gain: 'Nothing gained  ·  Everyone keeps the damage' } },
      { label: 'Walk the long way round', sub: 'Nothing lost',
        after: [
          { who: 'healer', mood: 'smile', text: "Thank you. Really. The long way is good. I like the long way." },
          { who: 'duelist', mood: 'sad', text: 'It hurts to keep a lady waiting.' },
          { name: 'THE SWORDSWOMAN', text: "I'll wait." },
          { say: 'The long way takes an hour. Nobody complains about it.' },
        ] },
    ],
  },
};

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
// (v0.63.0) Two or three of an act's plain fights (rows 1, 2, 4 and 5) become road stops; which event each one is,
// is drawn when it's reached, from those of the act not yet met this run. Its own dice, so the map is as it was.
function roadPlace(M, s) {
  const act = s.act || 1;
  if (!Object.values(ROAD_EVENTS).some(E => E.act === act)) return;
  const r = makeRng((s.seed * 7477 + act * 131) >>> 0);
  const can = Object.values(M.nodes).filter(n => n.type === 'fight' && [1, 2, 4, 5].includes(n.row));
  for (let k = 2 + (r() < 0.4 ? 1 : 0); k > 0 && can.length; k--) {
    const n = can.splice(Math.floor(r() * can.length), 1)[0];
    n.type = 'event'; n.road = true;
    // never two side by side on one row
    for (let i = can.length - 1; i >= 0; i--) if (can[i].row === n.row) can.splice(i, 1);
  }
}
// the event a road stop holds: one of the act's not yet met this run that fits the party now
function roadPick(s) {
  const met = s.roadMet = s.roadMet || [], act = s.act || 1;
  const ids = Object.keys(ROAD_EVENTS).filter(id => ROAD_EVENTS[id].act === act && !met.includes(id) && (!ROAD_EVENTS[id].when || ROAD_EVENTS[id].when(s)));
  if (!ids.length) return null;
  const id = (ids.includes('sable') && !Bank.story.sableMet) ? 'sable' : ids[Math.floor(s.r() * ids.length)];          // (her first time is sure: the first act 3 road stop is hers)
  if (id === 'sable') Bank.story.sableMet = true;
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
    this.play(E.talk, 'choose');
    RunUI.open('event');
  },
  // a run of lines; then the phase after them
  play(lines, then) { this.phase = 'talk'; this.lines = lines || []; this.i = 0; this.lt0 = App.wall + 0.5; this.then = then; if (!this.lines.length) this.go(then); },
  go(ph) {
    this.phase = ph; RunUI.sel = 0; RunUI.t0 = App.wall; RunUI.n = (RunUI.n || 0) + 1;
    if (ph === 'done' && this.out && this.out.onDone) { const f = this.out.onDone; this.out.onDone = null; f(); }
  },
  busy() { return this.phase === 'talk' || this.phase === 'game'; },

  // a choice taken: its cost now, then its after-talk
  choose(c) {
    const s = Run.s;
    if (c.need && !c.need(s)) { RunUI.no('Not enough gold'); return; }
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
    this.out = { gain: res.gain || '', boon: !!(boon || res.boon) };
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
