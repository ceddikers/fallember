'use strict';
// ROAD EVENTS FOR AREA 4 (docs/plan/71-area-4.md section 8, docs/plan/75-area-4-enemies.md; 2026-12-24). The shape is js/area3-events.js's: two people
// carry each one, plain talk, the choice's cost under it. His sister walks with them here, so she is in most of them.
//  act 10, the dry sea floor: dinner on board, the letters in the bottles, the crab race, the gull, the pool, the long stone
//  act 11, the harbour town: free bread, the dance class, his own door, lost property, the street sweeper
//  act 12, the long pier: the glove shed, the man who fishes, the bench, the timetable, the last lamps, room for one more
// Three of them are remembered later: Bank.story.a4Stone (they stopped at the long stone: js/area4-story.js), a4Chess (they answered the last letter: area 5,
// docs/plan/76-area-5.md) and a4Rival (he said he'd come: area 5).

(function () {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const all5 = s => RE.all5(s), none = 'Nothing gained, nothing lost', focus = (s, k, n) => RE.next(s, k, { startFocus: n }), sis = (text, mood) => ({ name: 'HIS SISTER', text, mood }), tell = id => { Bank.story[id] = true; Bank.save(); };
  const stone = choice => { Bank.story.a4Stone = { choice }; Bank.save(); };
  const onPier = choice => { Bank.story.a4RivalChoice = choice; tell('a4Rival'); };
  Object.assign(BOONS, {
    kCrabRibbon: { party: true, keep: true, set: true, tier: 2, name: "Winner's Ribbon", text: "Everyone's first attack in each fight deals 35% more.", mod: { firstMul: 0.35 } },
    kPierLamp:   { party: true, keep: true, set: true, tier: 2, name: 'Pier Lamp', text: "Everyone's ultimate fills 20% faster.", mod: { odRate: 0.2 } },
  });
  Object.assign(ROAD_EVENTS, {
    // ================================================================ act 10: the bottom of the sea
    dinnerAboard: {
      title: 'DINNER ON BOARD', act: 10, when: all5,
      talk: [
        sis("It's laid for six. Can we eat in here?", 'happy'),
        { who: 'duelist', mood: 'surprised', friends: { archer: 'look' }, cueWord: 'side', text: "The boat's on its side. How are the plates staying on?" },
        { say: '{Sis} tries to pick one up. She gets both hands under it and pulls.', friends:{duelist:'lean'}, cueWord:'pulls' },
        sis("They're nailed down! Even the forks!", 'surprised'),
        { who: 'duelist', mood: 'neutral', text: "What about the food?" },
        { ...sis("There's a roll on the ceiling.", 'teasing'), friends:{duelist:'look',hero:'tilt'},cueWord:'ceiling' },
      ],
      choices: [
        { label: 'Sit down and eat', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'duelist', mood: 'flustered', friends: { archer: 'lean' }, cueWord: 'hold', text: "Tess? I can't reach the table and hold on at the same time." },
            { who: 'archer', mood: 'grin', friends: { duelist: 'soft' }, cueWord: 'foot', text: "Put your foot against mine. There. I'll brace you." },
            { who: 'duelist', mood: 'neutral', text: "If I let go, will you go over?" },
            { who: 'archer', mood: 'neutral', text: "Yes." },
            { who: 'duelist', mood: 'neutral', friends: { mage: 'laugh' }, cueWord: 'cutting', text: "Right. Sophie, would you mind cutting this for me?" },
            { who: 'mage', mood: 'giggle', text: "Here. Open up." },
            { who: 'duelist', mood: 'flustered', text: "I can feed myself!" },
            { who: 'archer', mood: 'grin', friends: { duelist: 'recoil' }, cueWord: 'my', text: "Simon, that's my dinner." },
            { say: 'They sit on the wall with their backs to the floor and pass things up to each other. Tess is the only one who doesn\'t spill anything.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Pull the nails out', sub: '+2 Wreck Nails. {hero} loses 20 HP', fx: s => { RE.mat(s, 'wreckNail', 2); RE.hurt(s, 'hero', 20); },
          after: [
            { who: 'hero', mood: 'neutral', text: "They're good nails. They're not even rusty." },
            { say: "He gets the second one out and the whole table comes down on his foot.", friends: { hero: 'recoil', duelist: 'alert' }, cueWord: 'foot' },
            { ...sis('Oh! Can you move your foot?', 'worried'), friends: { hero: 'shake' }, cueWord: 'move' },
            { who: 'hero', mood: 'hurt', friends: { duelist: 'lean' }, cueWord: 'Simon', text: "No. Simon, give me a hand!" },
            { who: 'duelist', mood: 'worried', text: "I'm here. On three." },
            { who: 'hero', mood: 'hurt', text: "Now, Simon!" },
            { say: "Between them they lift it just high enough for him to get his foot out." },
          ], gain: '+2 Wreck Nails  ·  {hero} loses 20 HP' },
        { label: 'Get the roll down', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [
            { who: 'hero', mood: 'determined', text: "Go on, Sophie. I've got you." },
            { who: 'mage', mood: 'surprised', text: "You're wobbling!" },
            { who: 'hero', mood: 'embarrassed', friends: { sister: 'laugh' }, cueWord: 'tickling', text: "Somebody's tickling the back of my knee." },
            { say: "{Sis} lets go of his knee. Tess and Simon get a shoulder under each of his elbows, and Celestia holds out her apron." },
            { who: 'mage', mood: 'happy', friends: { duelist: 'tilt' }, cueWord: 'hard', text: 'Got it! It\'s as hard as a rock!' },
            { who: 'healer', mood: 'teasing', friends: { mage: 'laugh' }, cueWord: 'drop', text: "Well, don't drop it on me." },
            { say:"Celestia gives the roll a tap against the table. The table dents.",friends:{mage:'look',duelist:'duck'},cueWord:'dents' },
          ], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    bottleLetters: {
      title: 'ELEVEN BOTTLES', act: 10, when: all5,
      talk: [
        { who: 'mage', mood: 'happy', text: "Bottles! They've all got letters in, and they're all in order!" },
        { who: 'mage', mood: 'neutral', text: '"To the lighthouse. Your light is keeping me awake. Pawn to the middle."' },
        { who: 'healer', mood: 'neutral', text: '"To the harbour. That is what it\'s for. Pawn to the middle."' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, text: "They're playing chess." },
        { who: 'mage', mood: 'neutral', friends: { healer: 'soft' }, cueWord: "move", text: "One move in every bottle. This last one's from the lighthouse. Nobody ever opened it." },
        { who: 'hero', mood: 'neutral', text: "How can you tell?" },
        { who: 'mage', mood: 'neutral', friends: { hero: 'lean' }, cueWord: 'tower', text: "There's still wax over the cork. Look, it's got a little tower on it." },
      ],
      choices: [
        { label: 'Answer it', sub: 'Sophie starts the next fight with 4 more Focus', fx: s => { tell('a4Chess'); focus(s, 'mage', 4); },
          after: [
            { say: "Sophie pries the wax off with her thumbnail. She reads the last move twice, then turns the letter round." },
            { who: 'mage', mood: 'determined', text: "It's the harbour's turn. I think I can win this." },
            { who: 'duelist', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: 'even', text: "Sophie, do you even know which end you're playing from?" },
            { who: 'mage', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'both', text: "I've been playing both sides since the fourth bottle. Give me the pen!" },
            { who: 'duelist', mood: 'neutral', text: "What are you going to put?" },
            { who: 'mage', mood: 'happy', text: "I'm taking his queen." },
            { who: 'duelist', mood: 'worried', text: "After all that?" },
            { who: 'mage', mood: 'flustered', friends: { duelist: 'soft' }, text: "I'll say I'm sorry!" },
            { say: 'She writes one move and the word sorry, pushes the cork back in, and puts the bottle in her own bag. There\'s no sea to put it in.' },
          ], gain: 'Sophie: +4 Focus next fight' },
        { label: 'Read all of them', sub: '{hero} and Sophie: bond +3', fx: s => RE.bond(s, 'hero', 'mage', 3),
          after: [
            { say: "By the ninth bottle, they're asking after each other's knees. Celestia lays the last three letters out side by side." },
            { who: 'healer', mood: 'smile', friends: { mage: 'lean' }, cueWord: 'king', text: "Look. He could've had her king here. And here." },
            { who: 'hero', mood: 'half', text: "I think he was making bad moves on purpose near the end." },
            { who: 'mage', mood: 'sad', friends: { hero: 'soft' }, cueWord: 'writing', text: "So she'd keep writing? I thought so too." },
          ], gain: '{hero} and Sophie: bond +3' },
        { label: 'Borrow a few of the bottles', sub: '+1 Potion and +1 Focus Draught each fight', fx: s => { RE.bottle('potion', 1); RE.bottle('draught', 1); },
          after: [
            { who: 'healer', mood: 'neutral', text: "Could I have a couple of the empty ones for my medicine?" },
            { who: 'mage', mood: 'worried', text: "But the letters..." },
            { who: 'healer', mood: 'smile', friends: { mage: 'breath' }, cueWord: 'order', text: "Give me your ribbon. I'll tie them up in order." },
            { say: "Sophie slips the ribbon out of her hair. Celestia wraps it twice round the letters and tucks them under a stone." },
          ], gain: '+1 Potion  ·  +1 Focus Draught' },
      ],
    },

    crabRace: {
      title: 'THE CRAB RACE', act: 10, when: all5,
      talk: [
        { name: 'A CRAB', text: '...' },
        { who: 'duelist', mood: 'surprised', text: 'Those three are lined up. Is that a race?' },
        sis('There\'s a rope! And a little flag! {hero}, there\'s a little FLAG!', 'happy'),
        { who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, text: "I've got the one on the left. I saw him stretching." },
        { who: 'hero', mood: 'neutral', text: "What's the prize?" },
        { who: 'duelist', mood: 'smirk', friends: { hero: 'look' }, cueWord: "Forty", text: "Who cares? Forty gold on the fat one." },
        { who: 'archer', mood: 'neutral', text: "You just picked the one nearest your foot." },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'laugh' }, cueWord: 'lace', text: "He picked me. Look, he's got hold of my lace." },
      ],
      choices: [
        { label: 'Bet on the fat one', sub: 'Costs 40 gold. A 1 in 2 chance of 100', need: s => s.gold >= 40, odds: 0.5,
          win: { fx: s => RE.gold(s, 60), after: [{ say: 'He doesn\'t run. He just falls over the line, sideways, while the other two are fighting.' }, { who: 'duelist', mood: 'laughing', friends: { archer: 'soft' }, cueWord: 'EXACTLY', text: 'That is EXACTLY how I would have done it!' }], gain: '+60 gold' },
          lose: { fx: s => RE.gold(s, -40), after: [{ say: 'He sits down half way and has a think about it.' }, { who: 'duelist', mood: 'bored', text: "He's been got at." }, { who: 'archer', mood: 'neutral', friends: { duelist: 'recoil' }, cueWord: 'flag', text: "Simon, he's eating the flag." }], gain: '-40 gold' } },
        { label: 'Bet on the one who was stretching', sub: "Costs 40 gold. A 1 in 4 chance of the Winner's Ribbon", need: s => s.gold >= 40, odds: 0.25,
          win: { fx: s => { RE.gold(s, -40); RE.keep(s, 'kCrabRibbon'); }, after: [{ who: 'archer', mood: 'surprised', friends: { duelist: 'look' }, cueWord: 'ON!', text: 'Go on. Go ON!' }, { say: 'It isn\'t even close. He does a lap afterwards. Tess pins the ribbon on her own coat and nobody dares say anything.' }], gain: "The Winner's Ribbon" },
          lose: { fx: s => RE.gold(s, -40), after: [{ say: "He goes off like an arrow, misses the flag by a yard and keeps going. He's still running when they lose sight of him.", friends: { archer: 'alert' }, cueWord: 'misses' }, { who: 'archer', mood: 'sulking', text: "He was the fastest. You all saw that, didn't you?" },
          { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'Fastest', text: "Fastest crab I've ever seen. He's halfway home by now." }], gain: '-40 gold' } },
        { label: 'Just watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [{ ...sis('I love them. I love all three of them.', 'quiet'), friends: { duelist: 'soft' }, cueWord: 'three' }, { say: 'They stay for the second race as well. And the third.' }], gain: 'Everyone heals 10% of max HP' },
      ],
    },

    gullLunch: {
      title: 'THE GULL', act: 10, when: all5,
      talk: [
        { who: 'hero', mood: 'surprised', react: 'alert', friends: { archer: 'look' }, text: "Hey. HEY!" },
        { who: 'archer', mood: 'neutral', friends: { hero: 'duck' }, cueWord: "lunch", text: "It's got your lunch." },
        { who: 'hero', mood: 'angry', friends: { archer: 'soft' }, cueWord: "KNOW", text: 'I KNOW it\'s got my lunch!' },
        sis("It's looking right at you while it eats it.", 'surprised'),
      ],
      choices: [
        { label: 'Chase it', sub: '+3 Gull Feathers. {hero} loses 15 HP', fx: s => { RE.mat(s, 'gullFeather', 3); RE.hurt(s, 'hero', 15); },
          after: [
            { say: 'He\'s gone for ten minutes. He comes back with sand in his hair, three feathers, and no lunch.' },
            { who: 'duelist', mood: 'neutral', text: 'Did you win?' },
            { who: 'hero', mood: 'embarrassed', friends: { duelist: 'duck' }, cueWord: 'sand', text: "Can you get the sand out of my ear? I'll tell you on the way." },
            { who: 'duelist', mood: 'smirk', friends: { hero: 'duck' }, cueWord: 'lunch', text: "Hold still. You've got a bit of your lunch in there, too." },
          ], gain: '+3 Gull Feathers  ·  {hero} loses 15 HP' },
        { label: 'Share out what\'s left', sub: 'Everyone heals 10% of max HP. {hero} and Tess: bond +2', fx: s => { RE.all(s, 0.1); RE.bond(s, 'hero', 'archer', 2); },
          after: [
            { who: 'archer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'half', text: 'Here. Have half of mine.' },
            { who: 'hero', mood: 'half', text: "You sure? That's the good half." },
            { who: 'archer', mood: 'neutral', text: "Eat it. I'll watch him." },
            { say: 'She sits facing the gull with her bow across her knees. It thinks about it, and leaves.' },
          ], gain: 'Everyone heals 10% of max HP  ·  {hero} and Tess: bond +2' },
        { label: 'Offer it the bread as well', sub: 'The ? stops on this map show what they are', fx: s => RE.reveal(s),
          after: [
            { who: 'healer', mood: 'smile', friends: { hero: 'look' }, cueWord: 'babies', text: 'It has babies. Look, up in the mast.' },
            { who: 'hero', mood: 'half', text: "How many?" },
            { who: 'healer', mood: 'smile', text: "Three. Here comes another head. Four." },
            { who: 'hero', mood: 'neutral', friends: { healer: 'soft' }, text: "...All right. They can have the bread too." },
            { say: 'It takes the bread, very politely this time. Then it walks ahead of them for a while, and stops at every place worth stopping at.' },
          ], gain: 'The ? stops on this map are shown' },
      ],
    },

    gatePool: {
      title: 'THE POOL', act: 10, when: all5,
      talk: [
        { who: 'healer', mood: 'neutral', text: "There's a light in this pool, and it's moving." },
        { who: 'mage', mood: 'surprised', friends: { hero: 'lean' }, text: "That's our town. That's the Gate! We're looking UP at it!" },
        sis('Who\'s that man with the watering can?', 'neutral'),
        { who: 'hero', mood: 'half', friends: { healer: 'soft' }, cueWord: "smith", text: "That's the smith. He does the flowers when he thinks nobody's about." },
        { ...sis('He used to let me do the little ones. That blue pot was mine.', 'quiet'), friends: { hero: 'soft' }, cueWord: 'mine' },
      ],
      choices: [
        { label: 'Watch for a while', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { say: 'The smith does all the pots on the left, and then goes back and does the first one again.' },
            { who: 'archer', mood: 'neutral', text: 'He lost count.' },
            { who: 'hero', mood: 'half', friends: { archer: 'soft' }, cueWord: 'always', text: "He always does. We used to move the pots round to see if he'd notice." },
            sis("You did that. I was supposed to tell you when he came round the corner.", 'teasing'),
            { who: 'hero', mood: 'half', text: "You never did." },
            sis("I liked it when he caught you.", 'happy'),
            { say: 'They lie on their fronts round the pool till he goes in and the lamps go out.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Show her round', sub: "{hero}'s ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'hero'),
          after: [
            { who: 'hero', mood: 'neutral', text: "That's the baker's. That's where I sleep. That's the wall I walked into." },
            sis('Which wall?', 'surprised'),
            { who: 'hero', mood: 'deadpan', text: "All of it. I'd just had my hair cut and I was looking at myself in the window." },
            { ...sis("Was it a good haircut?", 'teasing'), friends: { hero: 'duck' }, cueWord: 'haircut' },
            { who: 'hero', mood: 'neutral', text: "I thought so at the time." },
            { say: 'She wants to know who lives in every house. He knows most of them, which surprises him.' },
          ], gain: "{hero}'s ultimate is ready" },
        { label: 'Drop a coin in', sub: 'Costs 20 gold. Celestia starts the next fight with 3 more Focus', need: s => s.gold >= 20, fx: s => { RE.gold(s, -20); focus(s, 'healer', 3); },
          after: [
            { say: 'It goes in without a splash. A long way off, a very small smith stops, and looks at his boot, and then up at the sky.' },
            { who: 'healer', mood: 'amused', friends: { mage: 'tilt' }, cueWord: 'bit', text: 'He bit it to see if it was real!' },
          ], gain: '-20 gold  ·  Celestia: +3 Focus next fight' },
      ],
    },

    longStone: {
      title: 'THE LONG STONE', act: 10, when: all5, once: true,
      talk: [
        { who: 'mage', mood: 'worried', text: "Can we stop? I've got half the sea in my shoe." },
        { who: 'duelist', mood: 'neutral', text: "Sit on that long grey thing. Here, I'll get the buckle." },
        { who: 'mage', mood: 'happy', friends: { duelist: 'look' }, cueWord: "warm", text: 'It\'s warm! Why is it warm?' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'lean' }, cueWord: 'crease', text: "See that ridge? It goes all the way round. Looks like a crease." },
        { who: 'mage', mood: 'worried', text: "Is it a statue? I think I'm sitting on somebody." },
        { who: 'healer', mood: 'neutral', text: "I can't see a face anywhere." },
        { who: 'duelist', mood: 'neutral', friends: { mage: 'duck' }, cueWord: 'foot', text: "You can have your foot back, Sophie. I've been holding it for ages." },
        { who: 'mage', mood: 'flustered', friends: { duelist: 'soft' }, cueWord: 'sorry', text: "Oh, sorry. Here, give it back." },
      ],
      choices: [
        { label: 'Have a rest on it', sub: 'Everyone heals 15% of max HP', fx: s => { stone('rest'); RE.all(s, 0.15); },
          after: [
            { say: 'All six of them fit, in a row, with their shoes off. It\'s the most comfortable stone any of them has ever sat on.' },
            sis("It's the right shape for sitting on, isn't it?", 'teasing'),
            { who: 'archer', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: 'strange', text: "It's a strange shape for anything." },
          ], gain: 'Everyone heals 15% of max HP' },
        { label: 'Dig round it', sub: '+2 Salt Iron. Tess loses 15 HP', fx: s => { stone('dig'); RE.mat(s, 'saltIron', 2); RE.hurt(s, 'archer', 15); },
          after: [
            { say: 'There\'s as much of it under the sand as over it. The far end is broken off, and it isn\'t a clean break.' },
            { who: 'archer', mood: 'hurt', friends: { mage: 'alert' }, cueWord: 'bit', text: "Ow! Something bit me!" },
            { who: 'mage', mood: 'surprised', friends: { archer: 'shake' }, cueWord: 'stone', text: "The stone?!" },
            { who: 'archer', mood: 'sulking', friends: { duelist: 'duck' }, cueWord: 'crab', text: "A crab. It was a crab." },
          ], gain: '+2 Salt Iron  ·  Tess loses 15 HP' },
        { label: 'Climb up and look about', sub: 'The ? stops on this map show what they are', fx: s => { stone('climb'); RE.reveal(s); },
          after: [
            { say: 'From the top they can see the boats, the poles, and the lights a long way on. Tess stands up there a bit longer than she needs to, looking at the stone.' },
            { who: 'hero', mood: 'neutral', text: 'What?' },
            { who: 'archer', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: 'night', text: "It's going to bother me all night. You've seen that shape before too, haven't you?" },
            { who: 'hero', mood: 'neutral', text: "Yeah. Just can't think where." },
            { who: 'archer', mood: 'worried', friends: { hero: 'soft' }, text: "Don't tell me in the middle of the night if you remember." },
          ], gain: 'The ? stops on this map are shown' },
      ],
    },

    // ================================================================ act 11: the town that is ready for everybody
    freeBread: {
      title: 'TWO HUNDRED LOAVES', act: 11, when: all5,
      talk: [
        { name: 'THE BAKER', text: 'Take one! Take two! Take a bag!' },
        { who: 'healer', mood: 'surprised', text: 'How many did you make?' },
        { name: 'THE BAKER', friends: { hero: 'look', healer: 'look' }, cueWord: "hundred", text: 'Two hundred! Same as every morning! In case of a rush!' },
        { who: 'hero', mood: 'neutral', text: 'And how many do you sell?' },
        { name: 'THE BAKER', friends: { hero: 'bow' }, cueWord: "bag", text: '...Take a bag.' },
        { who: 'healer', mood: 'smile', text: "Could I try that one by the window?" },
        { name: 'THE BAKER', text: "Oh, that's yesterday's. Here. Feel the bottom of this one. Still warm." },
        { say: "Celestia breaks the loaf open. The baker leans across the counter to hear the crust crackle.", friends: { hero: 'lean' }, cueWord: 'crackle' },
      ],
      choices: [
        { label: 'Take one each', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [{ name: 'THE BAKER', text: 'What do you think? Be honest. No, don\'t be honest.' }, { who: 'healer', mood: 'smile', friends: { hero: 'soft' }, cueWord: 'crust', text: "Can I have the end piece? I haven't had a crust like that since I was little." }, { say: 'The baker has to go and stand in the back for a minute.' }], gain: 'Everyone heals 15% of max HP' },
        { label: 'Take the bag', sub: 'Everyone heals 35% of max HP, and starts the next fight with no Focus', fx: s => { RE.all(s, 0.35); RE.next(s, 'all', { startFocus: -FOCUS_MAX * 2 }); },
          after: [{ say: 'By the end of the street {sis} has to turn the bag inside out to get the last crumbs.', friends:{duelist:'duck'},cueWord:'crumbs' }, sis('What? He said it was for a rush.', 'teasing'), { who: 'duelist', mood: 'hurt', friends: { archer: 'soft' }, cueWord: 'bend', text: "I can't bend. If I drop anything, somebody's going to have to pick it up for me." }], gain: 'Everyone heals 35% of max HP  ·  No Focus at the start of the next fight' },
        { label: 'Help with tomorrow\'s', sub: 'Costs 10% of max HP. One worn item is tempered +1 for this run', fx: s => { RE.all(s, -0.1); RE.temper(s); },
          after: [{ who: 'mage', mood: 'happy', text: 'We made two hundred and FOUR!' }, { name: 'THE BAKER', friends: { mage: 'duck' }, cueWord: 'four', text: 'What am I going to do with two hundred and four?' }, { say: 'It\'s hot work by that oven. {hero} puts something in the coals at the back while he\'s there.' }], gain: s => s.temperGot },
      ],
    },

    danceClass: {
      title: 'THE DANCE CLASS', act: 11, when: all5,
      talk: [
        { name: 'THE TEACHER', text: 'Oh! Are you here for the class?' },
        { who: 'duelist', mood: 'neutral', text: 'How many are in it?' },
        { name: 'THE TEACHER', friends: { duelist: 'look' }, text: 'Counting you?' },
        { who: 'hero', mood: 'neutral', text: "We've really got to get to the pier." },
        { name: 'THE TEACHER', friends: { hero: 'soft' }, cueWord: "halves", text: "I've taught both halves of the waltz to a coat stand. Please." },
        { who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: 'one', text: "{hero}, we could stay for one dance, couldn't we?" },
        { who: 'hero', mood: 'half', text: "One." },
        { name: 'THE TEACHER', text: "I'll move the chairs!", friends: { duelist: 'soft' } },
      ],
      choices: [
        { label: "Simon and {hsis}", sub: 'Simon starts the next fight with 4 more Focus', fx: s => focus(s, 'duelist', 4),
          after: [{ ...sis('I don\'t know how to do this!', 'worried'), friends: { duelist: 'soft' }, cueWord: 'know' }, { who: 'duelist', mood: 'neutral', text: "That's all right. Put your hand on my shoulder. I'll count for both of us.", friends: { sister: 'soft' }, cueWord: 'both' },
            { ...sis("One, two, three... Simon, you're going the wrong way!", 'laugh'), friends: { duelist: 'sweat' }, cueWord: 'wrong' },
            { who: 'duelist', mood: 'smirk', text: "So I am. You'd better take over." },
            { say: 'By the third time round she\'s leading. The teacher keeps time on the floor with a stick and has to blow her nose twice.' }], gain: 'Simon: +4 Focus next fight' },
        { label: '{hero} and Tess', sub: '{hero} and Tess: bond +4. {hero} loses 10 HP', fx: s => { RE.bond(s, 'hero', 'archer', 4); RE.hurt(s, 'hero', 10); },
          after: [{ who: 'archer', mood: 'neutral', text: "I haven't done this in years. If you laugh, I'm going to step on you." }, { who: 'hero', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'remember', text: "I'm trying to remember which foot I start on." }, { say: 'She stands on his foot four times. Two of them are accidents.', friends: { hero: 'recoil' }, cueWord: 'foot' },
            { who: 'hero', mood: 'hurt', text: "I didn't laugh!" },
            { who: 'archer', mood: 'grin', text: "You were going to.", friends: { hero: 'soft' }, cueWord: 'going' }], gain: '{hero} and Tess: bond +4  ·  {hero} loses 10 HP' },
        { label: 'Everybody', sub: 'Everyone heals 10% of max HP, and starts the next fight with 1 more Focus', fx: s => { RE.all(s, 0.1); focus(s, 'all', 1); },
          after: [
            { who: 'mage', mood: 'flustered', text: 'Which way are we going?' },
            { who: 'hero', mood: 'neutral', friends: { mage: 'laugh' }, cueWord: 'All', text: 'All of them.' },
            { who: 'mage', mood: 'happy', text: "Oh! How did you do that bit with your feet?" },
            { who: 'hero', mood: 'embarrassed', friends: { mage: 'tilt' }, cueWord: 'tripped', text: "I tripped." },
            { who: 'mage', mood: 'giggle', text: "Can you do it again?" },
            { who: 'hero', mood: 'half', text: "Will you catch me this time?" },
            { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'hands', text: "Both hands. I promise." },
            { say: "It isn't a waltz. The teacher says it's the best class she's ever had, and asks if they can come on Thursdays." },
          ], gain: 'Everyone heals 10% of max HP  ·  +1 Focus next fight' },
      ],
    },

    ownDoor: {
      title: 'HIS DOOR', act: 11, when: all5, once: true,
      talk: [
        sis('{hero}. Found yours.', 'quiet'),
        { who: 'hero', mood: 'neutral', text: 'I said I wasn\'t looking.' },
        { ...sis('"{hero}. Window that opens. Two beds."', 'quiet'), friends: { hero: 'look' } },
        { who: 'hero', mood: 'worried', text: 'Two?' },
        { ...sis("I think one's mine. Remember how I used to push them together when it rained?", 'quiet'), friends: { hero: 'soft' }, cueWord: 'together' },
        { who: 'hero', mood: 'half', text: "You used to get halfway across the room and wake me up to do the rest." },
        sis("You always pretended you'd been awake anyway.", 'quiet'),
        { who: 'hero', mood: 'half', text: "Sometimes I was." },
        { who: 'hero', mood: 'half', friends: { sister: 'soft' }, cueWord: 'bang', text: "Every time you moved it, the headboard would bang against the wall." },
        { ...sis("You could've come and helped a bit sooner, then.", 'teasing'), friends: { hero: 'soft' }, cueWord: 'sooner' },
      ],
      choices: [
        { label: 'Look inside', sub: 'Everyone heals 25% of max HP', fx: s => RE.all(s, 0.25),
          after: [
            { say: 'It\'s their room at home. The same blankets, the same mark on the wall where he threw the shoe. There\'s a chessboard he\'d forgotten about.' },
            { ...sis("They even got the smell right. What was that?", 'quiet'), friends: { hero: 'soft' }, cueWord: 'smell' },
            { who: 'hero', mood: 'smirk', friends: { sister: 'recoil' }, cueWord: 'socks', text: "Your wet socks. You used to dry them on the bedpost." },
            { say: 'She hits him with a pillow. They stay longer than they meant to.' },
          ], gain: 'Everyone heals 25% of max HP' },
        { label: 'Turn the card over', sub: "Everyone's ultimates are ready at the start of the next fight", fx: s => RE.ring(s, 'all'),
          after: [
            { who: 'hero', mood: 'determined', text: 'Not yet.' },
            { say: "On the back he writes, \"Not yet.\" He thinks about it and adds, \"Thank you.\"", friends: { sister: 'lean' }, cueWord: 'Thank' },
            { ...sis('That was polite.', 'teasing'), friends: { hero: 'soft' }, cueWord: 'polite' },
            { who: 'hero', mood: 'neutral', text: "They've gone to a lot of trouble." },
          ], gain: "Everyone's ultimates are ready" },
        { label: 'Leave it shut', sub: none, after: [{ who: 'hero', mood: 'neutral', text: "Can we keep walking a bit?" },
        { ...sis("Sure. Give me your hand.", 'happy'), friends: { hero: 'soft' }, cueWord: 'hand' }, { say: 'She straightens the card on its nail before she goes after him.' }] },
      ],
    },

    lostProperty: {
      title: 'LOST PROPERTY', act: 11, when: all5,
      talk: [
        { name: 'THE CLERK', text: 'Name?' },
        { who: 'hero', mood: 'neutral', text: '{hero}. We\'re just passing.' },
        { name: 'THE CLERK', friends: { hero: 'look' }, cueWord: "swords", text: '{hero}. Nine swords. Fourteen potions. One left boot. You drop a lot when you fall over, don\'t you?' },
        { who: 'hero', mood: 'surprised', friends: { duelist: 'look' }, text: "You've got my boot? Simon, remember how long we looked for that?" },
        { who: 'duelist', mood: 'neutral', text: "Three days. We even went back to the river." },
        { who: 'hero', mood: 'surprised', text: "You said you were going fishing." },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'laugh' }, cueWord: 'boot', text: "I was. For your boot." },
        { name: 'THE CLERK', text: "There's a fee." },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'look' }, cueWord: 'boot', text: "How much to get just the boot back?" },
        { name: 'THE CLERK', text: "Oh, you can have that. We only charge for the valuables.", friends: { hero: 'tilt' }, cueWord: 'valuables' },
      ],
      choices: [
        { label: 'Pay the fee', sub: 'Costs 100 gold. Something rare you lost', need: s => s.gold >= 100, fx: s => { RE.gold(s, -100); RE.rare(s); },
          after: [{ name: 'THE CLERK', friends: { hero: 'tilt' }, cueWord: 'here', text: 'Sign here. And here. And here for the boot.' }, { say: 'It\'s wrapped in brown paper, with a label on it, and the label has his handwriting on it. He has no idea when that happened.' }], gain: s => '-100 gold  ·  ' + s.rareGot },
        { label: 'Just the boot', sub: '{hero} starts the next fight with 2 more Focus', fx: s => focus(s, 'hero', 2),
          after: [
            { who:'hero', mood:'half', friends:{duelist:'tilt'}, cueWord:'boot', text:"I've missed this boot." },
            { who:'duelist', mood:'neutral', text:"You're wearing two already." },
            { who:'hero', mood:'neutral', text:"This one's broken in. Feel how soft it is at the heel." },
          { who:'duelist', mood:'neutral', text:"I know. You stopped limping when you had that one." },
          { who:'hero', mood:'neutral', text:"Is that why you went back?" },
          { who:'duelist', mood:'smirk', text:"I told you. I went fishing.", friends:{hero:'soft'}, cueWord:'fishing' },
          ], gain: '{hero}: +2 Focus next fight' },
        { label: 'Hand something in', sub: '-1 Potion each fight. +2 materials', need: s => (Bank.pouch.potion || 0) > 0, needSay: 'No Potion to hand in', fx: s => { Bank.pouch.potion--; RE.parts(s, 2); },
          after: [{ who: 'mage', mood: 'neutral', text: 'Somebody dropped this.' }, { name: 'THE CLERK', text: 'Who?' }, { who: 'mage', mood: 'flustered', friends: { archer: 'soft' }, cueWord: 'Me', text: '...Me. Just now.' }, { name: 'THE CLERK', text: "Oh! Hang on. I've got a different book for this.", friends: { mage: 'notice' }, cueWord: 'book' },
            { say: 'Nobody has ever handed anything in before. There\'s a reward, it turns out, and it\'s been adding up.' }], gain: '-1 Potion  ·  +2 materials' },
      ],
    },

    streetSweeper: {
      title: 'THE SWEEPER', act: 11, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'feet', text: "That's his fourth trip past us. Simon, lift your feet." },
        { name: 'THE SWEEPER', friends: { archer: 'tilt' }, cueWord: "dirty", text: "Fifth, actually. Hardly gets dirty these days. I used to have to stop and empty the cart." },
        { who: 'healer', mood: 'worried', text: 'Then why do you sweep it?' },
        { name: 'THE SWEEPER', friends: { healer: 'bow' }, text: "I'm the sweeper." },
        { say: "He rolls the empty cart a little farther along the kerb." },
        { who: 'mage', mood: 'neutral', text: "Do you miss it? When there were people here?" },
        { name: 'THE SWEEPER', text: "You could finish one end and come back and do it all over again." },
        { who: 'mage', mood: 'worried', text: "You liked having to start over?" },
        { name: 'THE SWEEPER', text: "Well, you'd get to say good morning to everybody twice.", friends: { mage: 'soft', archer: 'bow' }, cueWord: 'twice' },
      ],
      choices: [
        { label: 'Drop something', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ say: 'Sophie takes a toffee out of her pocket, unwraps it, eats it, and lets go of the paper.' }, { name: 'THE SWEEPER', friends: { mage: 'soft' }, cueWord: 'that', text: '...Oh, now. Look at that. Look at that!' }, { say: 'He sweeps it neatly onto the shovel. Sophie catches him smoothing it out and tucking it into his pocket.' }], gain: 'Everyone: +1 Focus next fight' },
        { label: 'Empty your boots', sub: '+30 embers', fx: s => RE.embers(s, 30),
          after: [{ who: 'hero', mood: 'neutral', text: 'I\'ve got quite a lot of beach in here.' }, { say: 'All six of them do it, in a row, on the kerb. There\'s a drift of it. There are things in it that shine.' }, { name: 'THE SWEEPER', friends: { hero: 'soft' }, cueWord: 'NIGHT', text: "I'll be here all NIGHT!" }, { say: 'He\'s never sounded happier.' }], gain: '+30 embers' },
        { label: 'Take a turn with the broom', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who:'archer', mood:'neutral', friends:{healer:'soft'}, cueWord:'sit', text:"You've missed a bit. Here, let me. You sit with Celestia." },
            { say:"He watches from a step with his chin on his hands and tells Celestia about his knees. Tess goes all the way to the end of the street." },
            { who:'healer', mood:'smile', text:"Good morning, Tess." },
            { who:'archer', mood:'grin', text:"Morning. See you in a minute." },
            { say:"When she comes back up the other side, the sweeper gets to say it too.", friends:{healer:'soft'}, cueWord:'sweeper' },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },

    // ================================================================ act 12: the long pier
    gloveShed: {
      title: 'THE GLOVE SHED', act: 12, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: "It's full of gloves. It's ALL gloves!" },
        { who: 'archer', mood: 'neutral', text: "There aren't two the same. They're all odd ones." },
        { who: 'healer', mood: 'neutral', friends: { mage: 'lean' }, text: "There's a tag on every one. A date, and 'nearly'." },
        sis('It\'s him, isn\'t it? He reaches down for somebody, and all he gets is the glove.', 'worried'),
        { who: 'hero', mood: 'worried', friends: { archer: 'soft' }, cueWord: "trying", text: "I remember him trying to get hold of me. I thought he was going to pull my arm off." },
        sis("Were you scared?", 'quiet'),
        { who: 'hero', mood: 'neutral', text: "I was at the time. I didn't know he was trying to help." },
        sis("Do you think he knows you got up here?", 'quiet'),
        { who: 'hero', mood: 'worried', friends: { sister: 'bow' }, cueWord: 'looking', text: "I don't know. I never thought he'd be looking for me." },
      ],
      choices: [
        { label: 'Look for your own', sub: '+1 of every act 3 material. {hero} loses 10 HP', fx: s => { for (const id of ['tarRope', 'lampOil', 'fogGlass']) RE.mat(s, id, 1); RE.hurt(s, 'hero', 10); },
          after: [{ who: 'hero', mood: 'neutral', friends: { mage: 'lean' }, cueWord: 'mine', text: "Hang on. If he kept all the others, mine might be here too." }, { say: 'It\'s on the bottom shelf by the door, the newest one there. The tag doesn\'t say nearly. It says "sorry".' }, { ...sis("What are you doing?", 'worried'), friends: { hero: 'bow' } },
            { say: "He turns the tag over and writes on the back." },
            { who: 'hero', mood: 'half', text: "Telling him I'm all right.", friends: { sister: 'soft' }, cueWord: 'all right' }], gain: '+1 Tarred Rope, +1 Lamp Oil, +1 Fog Glass  ·  {hero} loses 10 HP' },
        { label: 'Put them in pairs', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [{ who: 'mage', mood: 'determined', friends: { archer: 'look' }, cueWord: 'Brown', text: 'Brown one. Brown one! No, that\'s a mitten.' }, { say: 'There isn\'t a single pair. But they get them sorted by size, and it looks a lot better.' }], gain: 'Everyone heals 20% of max HP' },
        { label: 'Leave him a note', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ who: 'healer', mood: 'neutral', text: 'What do we say?' }, { ...sis("Tell him I said thanks for trying. Can I put my name first?", 'quiet'), friends: { healer: 'bow' }, cueWord: 'thanks' }, { say: 'They all sign it. They have to hang it very high up, where he might see it.' }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    dryFisher: {
      title: 'THE MAN WHO FISHES', act: 12, when: all5,
      talk: [
        { who: 'duelist', mood: 'neutral', text: 'You know there\'s no water down there.' },
        { name: 'THE FISHERMAN', friends: { duelist: 'duck' }, text: 'Shh.' },
        { who: 'duelist', mood: 'flustered', text: "Sorry. Was I meant to whisper or just stop talking?" },
        { name: 'THE FISHERMAN', text: "Just a bit quieter, son. You can hear them down there if you listen.", friends: { duelist: 'lean' }, cueWord: 'listen' },
        { who: 'archer', mood: 'neutral', text: "Hear what? There's no water." },
        { name: 'THE FISHERMAN', text: "Scuttling. Little feet on the wood." },
        { who: 'archer', mood: 'neutral', text: "Have you ever caught anything?" },
        { name: 'THE FISHERMAN', friends: { archer: 'soft', duelist: 'look' }, cueWord: "boot", text: 'A boot. It was a good day.' },
        { who: 'duelist', mood: 'neutral', text: "What did you do with it?" },
        { name: 'THE FISHERMAN', text: "Kept it. I'm waiting for the other one.", friends: { archer: 'tilt' } },
      ],
      choices: [
        { label: 'Sit with him', sub: 'Everyone heals 15% of max HP. Simon and Tess: bond +3', fx: s => { RE.all(s, 0.15); RE.bond(s, 'duelist', 'archer', 3); },
          after: [{ say: 'Nobody says anything for a quarter of an hour. Simon starts to, twice, and Tess puts her hand up without looking at him.' }, { who: 'duelist', mood: 'neutral', text: "That was nice. Can I sit here with you a bit longer?" },
          { who: 'archer', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'talk', text: "Yeah. You can talk now, if you like." },
          { who: 'duelist', mood: 'neutral', text: "I know." }], gain: 'Everyone heals 15% of max HP  ·  Simon and Tess: bond +3' },
        { label: 'Have a go', sub: 'A 1 in 2 chance of something rare. If not, everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.rare(s), after: [{ who: 'hero', mood: 'surprised', text: 'It\'s pulling! Something\'s PULLING!' }, { name: 'THE FISHERMAN', friends: { hero: 'duck' }, cueWord: 'SHH', text: 'SHH!' }, { say: 'It takes three of them to get it up over the rail. The fisherman looks at it for a long time, and says that\'s not a boot.' }], gain: s => s.rareGot },
          lose: { fx: s => RE.all(s, -0.1), after: [{ who: 'hero', mood: 'surprised', text: "It's pulling! Something's PULLING!" }, { say: 'It pulls all of them off the pier. It isn\'t far. It isn\'t soft, either.' }, { name: 'THE FISHERMAN', friends: { hero: 'duck' }, cueWord: 'quiet', text: "Told you. It's got to be quiet." }], gain: 'Everyone loses 10% of max HP' } },
        { label: 'Ask for some line', sub: '+2 Tarred Rope', fx: s => RE.mat(s, 'tarRope', 2),
          after: [{ name: 'THE FISHERMAN', friends: { duelist: 'nod' }, cueWord: 'thick', text: 'Take the thick stuff. I only use that when I\'m being silly.' }], gain: '+2 Tarred Rope' },
      ],
    },

    fiveNames: {
      title: 'THE BENCH', act: 12, when: all5, once: true,
      talk: [
        { who: 'healer', mood: 'neutral', text: "There are names cut in this bench. It's covered." },
        { who: 'archer', mood: 'neutral', text: 'They must have sat here to wait for the boat.' },
        { ...sis('I would have been on here. If I\'d got this far.', 'worried'), friends: { hero: 'bow' } },
        { who: 'hero', mood: 'worried', text: "Where would you have sat?" },
        sis("Right here. You can see the boats coming from here.", 'quiet'),
        { who: 'hero', mood: 'half', friends: { sister: 'soft' }, cueWord: 'name', text: "Move over a bit. I'll put your name there." },
        { who: 'hero', mood: 'neutral', text: "Has anyone got a knife?" },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, cueWord: 'knife', text: "Tess, do you happen to have a knife?" },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'laugh' }, text: "Which one?" },
      ],
      choices: [
        { label: 'Cut her name', sub: '{hero} starts the next fight with his ultimate ready and 3 more Focus', fx: s => { RE.ring(s, 'hero'); focus(s, 'hero', 3); },
          after: [{ say: 'He does it slowly, and he does it well. She sits next to the place with her feet off the ground and tells him when he\'s going crooked.' }, { ...sis('It\'s a bit bigger than everybody else\'s.', 'teasing'), friends: { hero: 'soft' }, cueWord: 'bigger' }, { who: 'hero', mood: 'half', text: 'Is it?' }], gain: "{hero}: ultimate ready, +3 Focus next fight" },
        { label: 'Cut all six', sub: "Everyone's bonds with {hero} grow by 2", fx: s => { for (const k of ['mage', 'duelist', 'archer', 'healer']) RE.bond(s, 'hero', k, 2); },
          after: [
            { who:'duelist', mood:'neutral', text:"Can you move yours up a bit? I want mine next to it." },
            { who:'mage', mood:'happy', friends:{duelist:'soft'}, cueWord:'flower', text:"I've done a flower on mine!" },
            { say:"It takes up the whole of one arm. Tess cuts her name very small, right on the end." },
            { who:'healer', mood:'neutral', text:"Can I borrow that when you're done?" },
            { who:'archer', mood:'neutral', text:"There's more room on the back." },
            { who:'healer', mood:'smile', text:"I know." },
            { say:"She puts hers just under Tess's, in letters exactly the same size.", friends:{archer:'soft'}, cueWord:'under' },
          ], gain: 'Bonds with {hero}: +2 each' },
        { label: 'Read the others', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [{ who: 'healer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'evening', text: '"Boat late. Not cross. Nice evening."' }, { say: 'There are hundreds like that. Nobody here seems to have minded waiting very much.' }], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    timetable: {
      title: 'CANCELLED', act: 12, when: all5,
      talk: [
        { who: 'duelist', mood: 'neutral', text: '"The six o\'clock is cancelled. The seven o\'clock is cancelled."' },
        { who: 'mage', mood: 'giggle', friends: { duelist: 'soft' }, cueWord: "voice", text: "Do the next one in your very important voice." },
        { who: 'duelist', mood: 'bow', friends: { mage: 'soft' }, text: '"The EIGHT o\'clock is cancelled. We apologise to anybody who is here."' },
        { who: 'archer', mood: 'neutral', text: "It goes all the way down. And on to the back." },
        { who: 'duelist', mood: 'worried', text: "...Oh. Are they all like that?" },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'bow' }, text: "Every one." },
        { say: "Simon turns the board round. He starts to read the next one in the same silly voice, then stops." },
        { who: 'healer', mood: 'neutral', friends: { archer: 'bow' }, cueWord: "still", text: 'Somebody still comes and writes it every day.' },
      ],
      choices: [
        { label: 'Change one', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [{ who: 'mage', mood: 'determined', text: 'Lift me up. Which one?' }, { who: 'hero', mood: 'half', friends: { mage: 'nod' }, cueWord: 'eight', text: "Tomorrow's eight o'clock. I might actually be up for that one." }, { say: 'She rubs out one word with her sleeve and writes another one in chalk. ON TIME, it says now. It looks very bold up there on its own.' }], gain: 'Everyone: +2 Focus next fight' },
        { label: 'Look behind the board', sub: '+80 gold', fx: s => RE.gold(s, 80),
          after: [{ who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'Refunds', text: 'Refunds.' }, { say: 'There\'s a tin of coins, counted into little paper twists, one for everybody who ever bought a ticket. There\'s a twist with nobody\'s name on.' }], gain: '+80 gold' },
        { label: 'Wait for the eight o\'clock', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [{ who: 'hero', mood: 'neutral', text: "It's cancelled." }, { ...sis("I know. I like sitting here with you.", 'quiet'), friends: { hero: 'soft' } }, { say: 'An hour later he has pins and needles all down one arm. She stirs against his shoulder.',friends:{hero:'lean'},cueWord:'stirs' }, sis("Did we miss it?",'quiet'), { who:'hero',mood:'half',text:"No. Go back to sleep.",friends:{sister:'bow'},cueWord:'sleep' }], gain: 'Everyone heals 20% of max HP' },
      ],
    },

    lastLamps: {
      title: 'THE LAST LAMPS', act: 12, when: all5,
      talk: [
        { who: 'mage', mood: 'neutral', text: "These four have gone out. They're the last ones before the end." },
        { who: 'healer', mood: 'neutral', friends: { mage: 'look' }, cueWord: "numbered", text: 'They\'re numbered. The man who lit them had a way round.' },
        { who: 'hero', mood: 'neutral', text: 'Does it matter which one goes first?' },
        { who: 'mage', mood: 'neutral', friends: { hero: 'lean' }, text: "I think so. If you hold the matches for me I can do them the way he did." },
        { who: 'hero', mood: 'neutral', text: "Tell me where to stand." },
        { who: 'mage', mood: 'neutral', friends: { hero: 'nod' }, cueWord: 'wind', text: "Just there. You're keeping the wind off it." },
      ],
      choices: [
        { label: 'Light them the way he did', sub: 'Watch the lamps, then press their keys in that order. The Pier Lamp', game: 'candles',
          win: { fx: s => RE.keep(s, 'kPierLamp'), after: [{ say: 'The last one takes, and the whole end of the pier comes up gold. High in the fog, something turns its head. {hero} grabs Sophie\'s hand.', friends: { hero: 'notice' }, cueWord: 'turns' }, { who: 'mage', mood: 'surprised', text: '...Did you see that?' }, { who: 'hero', mood: 'worried', text: "Yeah. Come on. We can walk and look.", friends: { mage: 'alert' }, cueWord: 'walk' },
            { who: 'mage', mood: 'worried', text: "Can I have my hand back first?" },
            { who: 'hero', mood: 'embarrassed', text: "Oh! Sorry.", friends: { mage: 'soft' }, cueWord: 'Sorry' },
            { who: 'mage', mood: 'happy', text: "Here, take this one. That one's got the matches in it.", friends: { hero: 'soft' }, cueWord: 'matches' }], gain: 'The Pier Lamp' },
          lose: { fx: s => RE.next(s, 'mage', { startFocus: 1 }), after: [{ say: 'The third wick goes out as the fourth one catches.' },
            { who: 'mage', mood: 'worried', text: "Oh, I got them mixed up. Sorry." },
            { who: 'hero', mood: 'half', text: "I've got another match. Let's do that one together.", friends: { mage: 'soft' }, cueWord: 'together' },
            { say: 'He cups his hands round hers. This time all four stay lit.' }], gain: 'Sophie: +1 Focus next fight' } },
        { label: 'Fill them and leave them', sub: 'Everyone heals 15% of max HP', fx: s => { RE.all(s, 0.15); },
          after: [{ who: 'archer', mood: 'neutral', friends: { healer: 'nod' }, cueWord: 'himself', text: "He'll want to do it himself, if he comes back." }, { say: 'She trims the wicks and leaves the matches where he\'d look for them.' }], gain: 'Everyone heals 15% of max HP' },
        { label: 'Take the oil', sub: '+2 Lamp Oil', fx: s => RE.mat(s, 'lampOil', 2),
          after: [{ who: 'mage', mood: 'sad', text: 'It feels mean.' }, { who: 'duelist', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'back', text: 'We\'ll bring it back.' }, { say: 'He leaves a card with his name on it. He does have cards.' }], gain: '+2 Lamp Oil' },
      ],
    },

    // ---- he comes after them. Of course he does
    roomForOne: {
      title: 'ROOM FOR ONE MORE', act: 12, when: all5, once: true,
      talk: [
        { who: 'archer', mood: 'neutral', text: "There's somebody behind us. He's been there since the town." },
        { who: 'rival', mood: 'neutral', text: 'You left the door open, Matchstick.' },
        { who: 'hero', mood: 'surprised', friends: { archer: 'soft' }, cueWord: "hole", text: "It's a hole in the sky!" },
        { who: 'rival', mood: 'neutral', friends: { hero: 'tilt' }, text: 'You left the hole in the sky open.' },
        { ...sis("It's the one with the hair! Hi! I'm his sister!", 'happy'), friends: { hero: 'duck' }, cueWord: 'hair' },
        { who: 'rival', mood: 'surprised', friends: { mage: 'soft' }, cueWord: "Hi", text: "Oh! You're... Hi. Sorry. I didn't think I'd get to meet you." },
        { who: 'rival', mood: 'neutral', text: "She's taller than you said." },
        { who: 'hero', mood: 'neutral', text: "I never told you how tall she was." },
        { who: 'rival', mood: 'neutral', friends: { hero: 'duck' }, cueWord: "hold", text: "You did. You used to hold your hand out about here." },
        sis("Show me.", 'quiet'),
        { say: "He holds his hand out flat. She ducks under it, then stands up and bumps it with the top of her head." },
        { who: 'rival', mood: 'grin', friends: { hero: 'soft' }, text: "See? I told you." },
      ],
      choices: [
        { label: 'Walk with him a bit', sub: "Everyone's ultimates are ready at the start of the next fight", fx: s => { onPier('walk'); RE.ring(s, 'all'); },
          after: [
            { who: 'hero', mood: 'half', text: 'You saw your room, didn\'t you?' },
            { who: 'rival', mood: 'neutral', friends: { hero: 'bow' }, cueWord: 'view', text: "It's got a good view." },
            { who: 'hero', mood: 'neutral', text: "You went in?" },
            { who: 'rival', mood: 'quiet', text: "Just long enough to open the window." },
            { who: 'hero', mood: 'neutral', text: "What could you see?" },
            { who: 'rival', mood: 'quiet', friends: { hero: 'bow' }, text: "You lot. Getting further away." },
            { who: 'hero', mood: 'half', text: "We can slow down, you know." },
            { who: 'rival', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'slow', text: "Don't you dare. You're slow enough as it is." },
            { say: 'He tells {hero} everything he\'s doing wrong with his left foot, all the way to the next lamp. Most of it\'s right.' },
          ], gain: "Everyone's ultimates are ready" },
        { label: 'Ask what he brought', sub: 'Two worn items are tempered +1 for this run', fx: s => { onPier('stone'); RE.temper(s); const a = s.temperGot; RE.temper(s); s.temperGot = a + '  ·  ' + s.temperGot; },
          after: [
            { who: 'rival', mood: 'neutral', text: 'A whetstone. Give me those. I can do both.' },
            { who: 'hero', mood: 'half', text: "You still carry that little bag I made you?" },
            { who: 'rival', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: 'back', text: "You're not getting it back. I've only just got the knot out." },
          ], gain: s => s.temperGot },
        { label: 'Tell him to go home', sub: 'Everyone heals 10% of max HP', fx: s => { onPier('home'); RE.all(s, 0.1); },
          after: [
            { who: 'hero', mood: 'worried', text: "You shouldn't be here. Nobody should be here." },
            { who: 'rival', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'walk', text: "I'm not here. I'm out for a walk." },
            { who: 'hero', mood: 'worried', text: "You saw what came through that hole. Keep back from the edge, all right?" },
            { say: "He hands {hsis} half a pie wrapped in a cloth, says nothing about it, and goes to lean on a post where he can see the whole pier." },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },
  });
  // the long stone comes first in its act, and the rival in his: the end of the area leans on one, area 5 on the other
  if (typeof roadPick === 'function') { const rp0 = roadPick; const FIRST = ['longStone', 'roomForOne']; roadPick = function (s) { const met = s.roadMet || []; for (const id of FIRST) { const E = ROAD_EVENTS[id]; if (E && s.act === E.act && !met.includes(id) && !Bank.story['ev_' + id] && roadFits(s, id)) { s.roadMet = s.roadMet || []; s.roadMet.push(id); Bank.story['ev_' + id] = true; return id; } } return rp0.apply(this, arguments); }; }
})();
