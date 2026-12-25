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
  const all5 = s => RE.all5(s), none = 'Nothing gained, nothing lost', focus = (s, k, n) => RE.next(s, k, { startFocus: n }), sis = text => ({ name: 'HIS SISTER', text }), tell = id => { Bank.story[id] = true; Bank.save(); };
  Object.assign(BOONS, {
    kCrabRibbon: { party: true, keep: true, set: true, tier: 2, name: "Winner's Ribbon", text: "Everyone's first attack in each fight deals 35% more.", mod: { firstMul: 0.35 } },
    kPierLamp:   { party: true, keep: true, set: true, tier: 2, name: 'Pier Lamp', text: "Everyone's ultimate fills 20% faster.", mod: { odRate: 0.2 } },
  });
  Object.assign(ROAD_EVENTS, {
    // ================================================================ act 10: the bottom of the sea
    dinnerAboard: {
      title: 'DINNER ON BOARD', act: 10, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: "There's a table in this boat. It's laid for six." },
        { who: 'mage', mood: 'surprised', text: "The boat's on its side! Why haven't the plates come off?" },
        sis("Somebody's nailed them down! They've nailed the forks down!"),
        { who: 'duelist', mood: 'neutral', text: "There's a bread roll on the ceiling." },
        { who: 'hero', mood: 'deadpan', text: 'That one got away.' },
      ],
      choices: [
        { label: 'Sit down and eat', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'duelist', mood: 'cold', text: 'How do you sit on this?' },
            { who: 'archer', mood: 'grin', text: "Put your foot against mine. There. I'll brace you." },
            { say: 'They sit on the wall with their backs to the floor and pass things up to each other. Tess is the only one who doesn\'t spill anything.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Pull the nails out', sub: '+2 Wreck Nails. {hero} loses 20 HP', fx: s => { RE.mat(s, 'wreckNail', 2); RE.hurt(s, 'hero', 20); },
          after: [
            { who: 'hero', mood: 'neutral', text: "They're good nails. They're not even rusty." },
            { say: 'He gets the second one out and the whole table comes down on his foot.' },
            sis('Was that the last nail?'),
            { who: 'hero', mood: 'pained', text: "That was the last nail. Can you get Simon? I can't lift this by myself." },
          ], gain: '+2 Wreck Nails  ·  {hero} loses 20 HP' },
        { label: 'Get the roll down', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [
            { say: 'It takes all six of them, and Sophie on somebody\'s shoulders.' },
            { who: 'mage', mood: 'happy', text: 'Got it! It\'s as hard as a rock!' },
            { say: 'Nobody eats it. They all feel better, though.' },
          ], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    bottleLetters: {
      title: 'ELEVEN BOTTLES', act: 10, when: all5,
      talk: [
        { who: 'mage', mood: 'happy', text: "Bottles! They've all got letters in, and they're all in order!" },
        { who: 'mage', mood: 'neutral', text: '"To the lighthouse. Your light is keeping me awake. Pawn to the middle."' },
        { who: 'healer', mood: 'neutral', text: '"To the harbour. That is what it\'s for. Pawn to the middle."' },
        { who: 'archer', mood: 'neutral', text: "They're playing chess." },
        { who: 'mage', mood: 'worried', text: "One move in every bottle. This last one's from the lighthouse. Nobody ever opened it." },
      ],
      choices: [
        { label: 'Answer it', sub: 'Sophie starts the next fight with 4 more Focus', fx: s => { tell('a4Chess'); focus(s, 'mage', 4); },
          after: [
            { who: 'mage', mood: 'determined', text: "It's the harbour's turn. I think I can win this." },
            { who: 'duelist', mood: 'neutral', text: "Sophie, do you even know which end you're playing from?" },
            { who: 'mage', mood: 'neutral', text: "I've been playing both sides since the fourth bottle. Give me the pen!" },
            { say: 'She writes one move and the word sorry, pushes the cork back in, and puts the bottle in her own bag. There\'s no sea to put it in.' },
          ], gain: 'Sophie: +4 Focus next fight' },
        { label: 'Read all of them', sub: '{hero} and Sophie: bond +3', fx: s => RE.bond(s, 'hero', 'mage', 3),
          after: [
            { say: 'It takes an hour. They never talk about anything but the chess and the weather, and by the ninth bottle they\'re asking about each other\'s knees.' },
            { who: 'hero', mood: 'half', text: "I think he was making bad moves on purpose near the end." },
            { who: 'mage', mood: 'sad', text: "So she'd keep writing? I thought so too." },
          ], gain: '{hero} and Sophie: bond +3' },
        { label: 'Borrow a few of the bottles', sub: '+1 Potion and +1 Focus Draught', fx: s => { RE.bottle('potion', 1); RE.bottle('draught', 1); },
          after: [
            { who: 'healer', mood: 'neutral', text: 'I need something to put this in.' },
            { say: 'She keeps the letters in order, with a string round them, and leaves them under a stone where the bottles were.' },
          ], gain: '+1 Potion  ·  +1 Focus Draught' },
      ],
    },

    crabRace: {
      title: 'THE CRAB RACE', act: 10, when: all5,
      talk: [
        { name: 'A CRAB', text: '...' },
        { who: 'duelist', mood: 'surprised', text: 'Those three are lined up. Is that a race?' },
        sis('There\'s a rope! And a little flag! {hero}, there\'s a little FLAG!'),
        { who: 'archer', mood: 'neutral', text: "I've got the one on the left. I saw him stretching." },
        { who: 'hero', mood: 'neutral', text: "What's the prize?" },
        { who: 'duelist', mood: 'grin', text: "Who cares? Forty gold on the fat one." },
      ],
      choices: [
        { label: 'Bet on the fat one', sub: 'Costs 40 gold. A 1 in 2 chance of 100', need: s => s.gold >= 40, odds: 0.5,
          win: { fx: s => RE.gold(s, 60), after: [{ say: 'He doesn\'t run. He just falls over the line, sideways, while the other two are fighting.' }, { who: 'duelist', mood: 'laugh', text: 'That is EXACTLY how I would have done it!' }], gain: '+60 gold' },
          lose: { fx: s => RE.gold(s, -40), after: [{ say: 'He sits down half way and has a think about it.' }, { who: 'duelist', mood: 'sulking', text: "He's been got at." }, { who: 'archer', mood: 'neutral', text: "Simon, he's eating the flag." }], gain: '-40 gold' } },
        { label: 'Bet on the one who was stretching', sub: "Costs 40 gold. A 1 in 4 chance of the Winner's Ribbon", need: s => s.gold >= 40, odds: 0.25,
          win: { fx: s => { RE.gold(s, -40); RE.keep(s, 'kCrabRibbon'); }, after: [{ who: 'archer', mood: 'surprised', text: 'Go on. Go ON!' }, { say: 'It isn\'t even close. He does a lap afterwards. Tess pins the ribbon on her own coat and nobody dares say anything.' }], gain: "The Winner's Ribbon" },
          lose: { fx: s => RE.gold(s, -40), after: [{ say: 'He goes off like an arrow, straight past the line, and away over the sand. He\'s still going when they lose sight of him.' }, { who: 'archer', mood: 'neutral', text: "He was the fastest. You all saw that, didn't you?" },
          { who: 'duelist', mood: 'neutral', text: "Fastest crab I've ever seen. He's halfway home by now." }], gain: '-40 gold' } },
        { label: 'Just watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [sis('I love them. I love all three of them.'), { say: 'They stay for the second race as well. And the third.' }], gain: 'Everyone heals 10% of max HP' },
      ],
    },

    gullLunch: {
      title: 'THE GULL', act: 10, when: all5,
      talk: [
        { who: 'hero', mood: 'surprised', text: 'Hey. HEY!' },
        { who: 'archer', mood: 'neutral', text: "It's got your lunch." },
        { who: 'hero', mood: 'angry', text: 'I KNOW it\'s got my lunch!' },
        sis("It's looking right at you while it eats it."),
      ],
      choices: [
        { label: 'Chase it', sub: '+3 Gull Feathers. {hero} loses 15 HP', fx: s => { RE.mat(s, 'gullFeather', 3); RE.hurt(s, 'hero', 15); },
          after: [
            { say: 'He\'s gone for ten minutes. He comes back with sand in his hair, three feathers, and no lunch.' },
            { who: 'duelist', mood: 'neutral', text: 'Did you win?' },
            { who: 'hero', mood: 'tired', text: "Can you get the sand out of my ear? I'll tell you on the way." },
          ], gain: '+3 Gull Feathers  ·  {hero} loses 15 HP' },
        { label: 'Share out what\'s left', sub: 'Everyone heals 10% of max HP. {hero} and Tess: bond +2', fx: s => { RE.all(s, 0.1); RE.bond(s, 'hero', 'archer', 2); },
          after: [
            { who: 'archer', mood: 'neutral', text: 'Here. Have half of mine.' },
            { who: 'hero', mood: 'half', text: "You sure? That's the good half." },
            { who: 'archer', mood: 'neutral', text: "Eat it. I'll watch him." },
            { say: 'She sits facing the gull with her bow across her knees. It thinks about it, and leaves.' },
          ], gain: 'Everyone heals 10% of max HP  ·  {hero} and Tess: bond +2' },
        { label: 'Offer it the bread as well', sub: 'The ? stops on this map show what they are', fx: s => RE.reveal(s),
          after: [
            { who: 'healer', mood: 'smile', text: 'It has babies. Look, up in the mast.' },
            { say: 'It takes the bread, very politely this time. Then it walks ahead of them for a while, and stops at every place worth stopping at.' },
          ], gain: 'The ? stops on this map are shown' },
      ],
    },

    gatePool: {
      title: 'THE POOL', act: 10, when: all5,
      talk: [
        { who: 'healer', mood: 'neutral', text: "There's a light in this pool, and it's moving." },
        { who: 'mage', mood: 'surprised', text: "That's our town. That's the Gate! We're looking UP at it!" },
        sis('Who\'s that man with the watering can?'),
        { who: 'hero', mood: 'half', text: "That's the smith. He does the flowers when he thinks nobody's about." },
      ],
      choices: [
        { label: 'Watch for a while', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { say: 'The smith does all the pots on the left, and then goes back and does the first one again.' },
            { who: 'archer', mood: 'neutral', text: 'He lost count.' },
            { who: 'hero', mood: 'half', text: "He always does. We used to move the pots round to see if he'd notice." },
            { say: 'They lie on their fronts round the pool till he goes in and the lamps go out.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Show her round', sub: "{hero}'s ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'hero'),
          after: [
            { who: 'hero', mood: 'neutral', text: "That's the baker's. That's where I sleep. That's the wall I walked into." },
            sis('Which wall?'),
            { who: 'hero', mood: 'deadpan', text: "All of it. I'd just had my hair cut and I was looking at myself in the window." },
            sis("Was it a good haircut?"),
            { who: 'hero', mood: 'neutral', text: "I thought so at the time." },
            { say: 'She wants to know who lives in every house. He knows most of them, which surprises him.' },
          ], gain: "{hero}'s ultimate is ready" },
        { label: 'Drop a coin in', sub: 'Costs 20 gold. Celestia starts the next fight with 3 more Focus', need: s => s.gold >= 20, fx: s => { RE.gold(s, -20); focus(s, 'healer', 3); },
          after: [
            { say: 'It goes in without a splash. A long way off, a very small smith stops, and looks at his boot, and then up at the sky.' },
            { who: 'healer', mood: 'laugh', text: 'He bit it to see if it was real!' },
          ], gain: '-20 gold  ·  Celestia: +3 Focus next fight' },
      ],
    },

    longStone: {
      title: 'THE LONG STONE', act: 10, when: all5, once: true,
      talk: [
        { who: 'mage', mood: 'tired', text: "Can we stop? I've got half the sea in my shoe." },
        { who: 'duelist', mood: 'neutral', text: "Sit on that long grey thing. Here, I'll get the buckle." },
        { who: 'mage', mood: 'happy', text: 'It\'s warm! Why is it warm?' },
        { who: 'archer', mood: 'neutral', text: "There's a line across the end of it. All the way round, like it was cut on." },
        { who: 'healer', mood: 'neutral', text: "It's not a statue. There's no face." },
      ],
      choices: [
        { label: 'Have a rest on it', sub: 'Everyone heals 15% of max HP', fx: s => { tell('a4Stone'); RE.all(s, 0.15); },
          after: [
            { say: 'All six of them fit, in a row, with their shoes off. It\'s the most comfortable stone any of them has ever sat on.' },
            sis("It's the right shape for sitting on, isn't it?"),
            { who: 'archer', mood: 'neutral', text: "It's a strange shape for anything." },
          ], gain: 'Everyone heals 15% of max HP' },
        { label: 'Dig round it', sub: '+2 Salt Iron. Tess loses 15 HP', fx: s => { tell('a4Stone'); RE.mat(s, 'saltIron', 2); RE.hurt(s, 'archer', 15); },
          after: [
            { say: 'There\'s as much of it under the sand as over it. The far end is broken off, and it isn\'t a clean break.' },
            { who: 'archer', mood: 'pained', text: 'Something bit me. A crab, I think. It was a CRAB.' },
          ], gain: '+2 Salt Iron  ·  Tess loses 15 HP' },
        { label: 'Climb up and look about', sub: 'The ? stops on this map show what they are', fx: s => { tell('a4Stone'); RE.reveal(s); },
          after: [
            { say: 'From the top they can see the boats, the poles, and the lights a long way on. Tess stands up there a bit longer than she needs to, looking at the stone.' },
            { who: 'hero', mood: 'neutral', text: 'What?' },
            { who: 'archer', mood: 'neutral', text: "It's going to bother me all night. You've seen that shape before too, haven't you?" },
          ], gain: 'The ? stops on this map are shown' },
      ],
    },

    // ================================================================ act 11: the town that is ready for everybody
    freeBread: {
      title: 'TWO HUNDRED LOAVES', act: 11, when: all5,
      talk: [
        { name: 'THE BAKER', text: 'Take one! Take two! Take a bag!' },
        { who: 'healer', mood: 'surprised', text: 'How many did you make?' },
        { name: 'THE BAKER', text: 'Two hundred! Same as every morning! In case of a rush!' },
        { who: 'hero', mood: 'neutral', text: 'And how many do you sell?' },
        { name: 'THE BAKER', text: '...Take a bag.' },
      ],
      choices: [
        { label: 'Take one each', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [{ name: 'THE BAKER', text: 'What do you think? Be honest. No, don\'t be honest.' }, { who: 'healer', mood: 'happy', text: "Can I have the end piece? I haven't had a crust like that since I was little." }, { say: 'The baker has to go and stand in the back for a minute.' }], gain: 'Everyone heals 15% of max HP' },
        { label: 'Take the bag', sub: 'Everyone heals 35% of max HP, and starts the next fight with no Focus', fx: s => { RE.all(s, 0.35); RE.next(s, 'all', { startFocus: -FOCUS_MAX * 2 }); },
          after: [{ say: 'His sister carries the bag. By the end of the street she\'s just carrying a bag.' }, sis('What? He said it was for a rush.'), { who: 'duelist', mood: 'pained', text: "I can't bend. If I drop anything, somebody's going to have to pick it up for me." }], gain: 'Everyone heals 35% of max HP  ·  No Focus at the start of the next fight' },
        { label: 'Help with tomorrow\'s', sub: 'Costs 10% of max HP. One worn item is tempered +1 for this run', fx: s => { RE.all(s, -0.1); RE.temper(s); },
          after: [{ who: 'mage', mood: 'happy', text: 'We made two hundred and FOUR!' }, { name: 'THE BAKER', text: 'What am I going to do with two hundred and four?' }, { say: 'It\'s hot work by that oven. {hero} puts something in the coals at the back while he\'s there.' }], gain: s => s.temperGot },
      ],
    },

    danceClass: {
      title: 'THE DANCE CLASS', act: 11, when: all5,
      talk: [
        { name: 'THE TEACHER', text: 'Oh! Are you here for the class?' },
        { who: 'duelist', mood: 'neutral', text: 'How many are in it?' },
        { name: 'THE TEACHER', text: 'Counting you?' },
        { who: 'hero', mood: 'neutral', text: "We've really got to get to the pier." },
        { name: 'THE TEACHER', text: "I've taught both halves of the waltz to a coat stand. Please." },
      ],
      choices: [
        { label: "Simon and {hero}'s sister", sub: 'Simon starts the next fight with 4 more Focus', fx: s => focus(s, 'duelist', 4),
          after: [sis('I don\'t know how to do this!'), { who: 'duelist', mood: 'smile', text: "I know. Here, put your hand on my shoulder. I'll count for both of us." }, { say: 'By the third time round she\'s leading. The teacher keeps time on the floor with a stick and has to blow her nose twice.' }], gain: 'Simon: +4 Focus next fight' },
        { label: '{hero} and Tess', sub: '{hero} and Tess: bond +4. {hero} loses 10 HP', fx: s => { RE.bond(s, 'hero', 'archer', 4); RE.hurt(s, 'hero', 10); },
          after: [{ who: 'archer', mood: 'neutral', text: "I haven't done this in years. If you laugh, I'm going to step on you." }, { who: 'hero', mood: 'neutral', text: "I'm trying to remember which foot I start on." }, { say: 'She stands on his foot four times. Two of them are accidents.' }], gain: '{hero} and Tess: bond +4  ·  {hero} loses 10 HP' },
        { label: 'Everybody', sub: 'Everyone heals 10% of max HP, and starts the next fight with 1 more Focus', fx: s => { RE.all(s, 0.1); focus(s, 'all', 1); },
          after: [{ who: 'mage', mood: 'dizzy', text: 'Which way are we going?' }, { who: 'hero', mood: 'neutral', text: 'All of them.' }, { say: 'It isn\'t a waltz. The teacher says it\'s the best class she\'s ever had, and asks if they can come on Thursdays.' }], gain: 'Everyone heals 10% of max HP  ·  +1 Focus next fight' },
      ],
    },

    ownDoor: {
      title: 'HIS DOOR', act: 11, when: all5, once: true,
      talk: [
        sis('{hero}. Found yours.'),
        { who: 'hero', mood: 'neutral', text: 'I said I wasn\'t looking.' },
        sis('"{hero}. Window that opens. Two beds."'),
        { who: 'hero', mood: 'worried', text: 'Two?' },
        sis("I think one's mine. Remember how I used to push them together when it rained?"),
      ],
      choices: [
        { label: 'Look inside', sub: 'Everyone heals 25% of max HP', fx: s => RE.all(s, 0.25),
          after: [
            { say: 'It\'s their room at home. The same blankets, the same mark on the wall where he threw the shoe. There\'s a chessboard he\'d forgotten about.' },
            sis("They even got the smell right. What was that?"),
            { who: 'hero', mood: 'half', text: "Your wet socks. You used to dry them on the bedpost." },
            { say: 'She hits him with a pillow. They stay longer than they meant to.' },
          ], gain: 'Everyone heals 25% of max HP' },
        { label: 'Turn the card over', sub: "Everyone's ultimates are ready at the start of the next fight", fx: s => RE.ring(s, 'all'),
          after: [
            { who: 'hero', mood: 'determined', text: 'Not yet.' },
            { say: 'He writes it on the back as well, so that whoever does the rooms will know: not yet, thank you.' },
            sis('That was polite.'),
            { who: 'hero', mood: 'neutral', text: "They've gone to a lot of trouble." },
          ], gain: "Everyone's ultimates are ready" },
        { label: 'Leave it shut', sub: none, after: [{ who: 'hero', mood: 'neutral', text: "Can we keep walking a bit?" },
        sis("Sure. Give me your hand."), { say: 'She straightens the card on its nail before she goes after him.' }] },
      ],
    },

    lostProperty: {
      title: 'LOST PROPERTY', act: 11, when: all5,
      talk: [
        { name: 'THE CLERK', text: 'Name?' },
        { who: 'hero', mood: 'neutral', text: '{hero}. We\'re just passing.' },
        { name: 'THE CLERK', text: '{hero}. Nine swords. Fourteen potions. One left boot. You drop a lot when you fall over, don\'t you?' },
        { who: 'hero', mood: 'surprised', text: "You've got my boot? Simon, remember how long we looked for that?" },
        { name: 'THE CLERK', text: "There's a fee." },
      ],
      choices: [
        { label: 'Pay the fee', sub: 'Costs 100 gold. Something rare you lost', need: s => s.gold >= 100, fx: s => { RE.gold(s, -100); RE.rare(s); },
          after: [{ name: 'THE CLERK', text: 'Sign here. And here. And here for the boot.' }, { say: 'It\'s wrapped in brown paper, with a label on it, and the label has his handwriting on it. He has no idea when that happened.' }], gain: s => '-100 gold  ·  ' + s.rareGot },
        { label: 'Just the boot', sub: '{hero} starts the next fight with 2 more Focus', fx: s => focus(s, 'hero', 2),
          after: [{ who: 'hero', mood: 'half', text: "I've missed this boot." }, { who: 'duelist', mood: 'neutral', text: "You're wearing two already." }, { who: 'hero', mood: 'neutral', text: "This one's broken in. Feel how soft it is at the heel." }], gain: '{hero}: +2 Focus next fight' },
        { label: 'Hand something in', sub: '-1 Potion. +2 materials', need: s => (Bank.pouch.potion || 0) > 0, needSay: 'No Potion to hand in', fx: s => { Bank.pouch.potion--; RE.parts(s, 2); },
          after: [{ who: 'mage', mood: 'neutral', text: 'Somebody dropped this.' }, { name: 'THE CLERK', text: 'Who?' }, { who: 'mage', mood: 'flustered', text: '...Me. Just now.' }, { say: 'Nobody has ever handed anything in before. There\'s a reward, it turns out, and it\'s been adding up.' }], gain: '-1 Potion  ·  +2 materials' },
      ],
    },

    streetSweeper: {
      title: 'THE SWEEPER', act: 11, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: "That's his fourth trip past us. Simon, lift your feet." },
        { name: 'THE SWEEPER', text: "Four. It doesn't get dirty, you see. There's nobody to dirty it." },
        { who: 'healer', mood: 'worried', text: 'Then why do you sweep it?' },
        { name: 'THE SWEEPER', text: "I'm the sweeper." },
      ],
      choices: [
        { label: 'Drop something', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ say: 'Sophie takes a toffee out of her pocket, unwraps it, eats it, and lets go of the paper.' }, { name: 'THE SWEEPER', text: '...Oh, now. Look at that. Look at that!' }, { say: 'He gets it on the first try. He has it framed, she thinks. He was going to have it framed.' }], gain: 'Everyone: +1 Focus next fight' },
        { label: 'Empty your boots', sub: '+30 embers', fx: s => RE.embers(s, 30),
          after: [{ who: 'hero', mood: 'neutral', text: 'I\'ve got quite a lot of beach in here.' }, { say: 'All six of them do it, in a row, on the kerb. There\'s a drift of it. There are things in it that shine.' }, { name: 'THE SWEEPER', text: "I'll be here all NIGHT!" }, { say: 'He\'s never sounded happier.' }], gain: '+30 embers' },
        { label: 'Take a turn with the broom', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [{ who: 'archer', mood: 'neutral', text: "You've missed a bit. Here, let me. You sit with Celestia." }, { say: 'She does the whole street, properly, right into the corners. He watches from a step with his chin on his hands and tells Celestia about his knees.' }], gain: 'Everyone heals 10% of max HP' },
      ],
    },

    // ================================================================ act 12: the long pier
    gloveShed: {
      title: 'THE GLOVE SHED', act: 12, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: "It's full of gloves. It's ALL gloves!" },
        { who: 'archer', mood: 'neutral', text: "There aren't two the same. They're all odd ones." },
        { who: 'healer', mood: 'neutral', text: "There's a tag on every one. A date, and 'nearly'." },
        sis('It\'s him, isn\'t it? He reaches down for somebody, and all he gets is the glove.'),
        { who: 'hero', mood: 'worried', text: "I remember him trying to get hold of me. I thought he was going to pull my arm off." },
      ],
      choices: [
        { label: 'Look for your own', sub: '+1 of every act 3 material. {hero} loses 10 HP', fx: s => { for (const id of ['tarRope', 'lampOil', 'fogGlass']) RE.mat(s, id, 1); RE.hurt(s, 'hero', 10); },
          after: [{ who: 'hero', mood: 'neutral', text: 'It grabbed me, on the mountain. I lost a glove.' }, { say: 'It\'s on the bottom shelf by the door, the newest one there. The tag doesn\'t say nearly. It says "sorry".' }, { who: 'hero', mood: 'half', text: "It's all right." }], gain: '+1 Tarred Rope, +1 Lamp Oil, +1 Fog Glass  ·  {hero} loses 10 HP' },
        { label: 'Put them in pairs', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [{ who: 'mage', mood: 'determined', text: 'Brown one. Brown one! No, that\'s a mitten.' }, { say: 'There isn\'t a single pair. But they get them sorted by size, and it looks a lot better.' }], gain: 'Everyone heals 20% of max HP' },
        { label: 'Leave him a note', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ who: 'healer', mood: 'neutral', text: 'What do we say?' }, sis("Tell him I said thanks for trying. Can I put my name first?"), { say: 'They all sign it. They have to hang it very high up, where he might see it.' }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    dryFisher: {
      title: 'THE MAN WHO FISHES', act: 12, when: all5,
      talk: [
        { who: 'duelist', mood: 'neutral', text: 'You know there\'s no water down there.' },
        { name: 'THE FISHERMAN', text: 'Shh.' },
        { who: 'duelist', mood: 'whisper', text: "Sorry. Was I meant to whisper or just stop talking?" },
        { name: 'THE FISHERMAN', text: "I had water. All that happened was, it got quiet. I like it quiet." },
        { who: 'archer', mood: 'neutral', text: 'Have you ever caught anything?' },
        { name: 'THE FISHERMAN', text: 'A boot. It was a good day.' },
      ],
      choices: [
        { label: 'Sit with him', sub: 'Everyone heals 15% of max HP. Simon and Tess: bond +3', fx: s => { RE.all(s, 0.15); RE.bond(s, 'duelist', 'archer', 3); },
          after: [{ say: 'Nobody says anything for a quarter of an hour. Simon starts to, twice, and Tess puts her hand up without looking at him.' }, { who: 'duelist', mood: 'half', text: "That was nice. Can I sit here with you a bit longer?" },
          { who: 'archer', mood: 'neutral', text: "Yeah. You can talk now, if you like." },
          { who: 'duelist', mood: 'neutral', text: "I know." }], gain: 'Everyone heals 15% of max HP  ·  Simon and Tess: bond +3' },
        { label: 'Have a go', sub: 'A 1 in 2 chance of something rare. If not, everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.rare(s), after: [{ who: 'hero', mood: 'surprised', text: 'It\'s pulling! Something\'s PULLING!' }, { name: 'THE FISHERMAN', text: 'SHH!' }, { say: 'It takes three of them to get it up over the rail. The fisherman looks at it for a long time, and says that\'s not a boot.' }], gain: s => s.rareGot },
          lose: { fx: s => RE.all(s, -0.1), after: [{ who: 'hero', mood: 'surprised', text: "It's pulling! Something's PULLING!" }, { say: 'It pulls all of them off the pier. It isn\'t far. It isn\'t soft, either.' }, { name: 'THE FISHERMAN', text: "Told you. It's got to be quiet." }], gain: 'Everyone loses 10% of max HP' } },
        { label: 'Ask for some line', sub: '+2 Tarred Rope', fx: s => RE.mat(s, 'tarRope', 2),
          after: [{ name: 'THE FISHERMAN', text: 'Take the thick stuff. I only use that when I\'m being silly.' }], gain: '+2 Tarred Rope' },
      ],
    },

    fiveNames: {
      title: 'THE BENCH', act: 12, when: all5, once: true,
      talk: [
        { who: 'healer', mood: 'neutral', text: "There are names cut in this bench. It's covered." },
        { who: 'archer', mood: 'neutral', text: 'They must have sat here to wait for the boat.' },
        sis('I would have been on here. If I\'d got this far.'),
        { who: 'hero', mood: 'neutral', text: '...Has anyone got a knife?' },
        { who: 'duelist', mood: 'neutral', text: "He's asking Tess if she's got a knife. Which one would you like?" },
      ],
      choices: [
        { label: 'Cut her name', sub: '{hero} starts the next fight with his ultimate ready and 3 more Focus', fx: s => { RE.ring(s, 'hero'); focus(s, 'hero', 3); },
          after: [{ say: 'He does it slowly, and he does it well. She sits next to the place with her feet off the ground and tells him when he\'s going crooked.' }, sis('It\'s a bit bigger than everybody else\'s.'), { who: 'hero', mood: 'half', text: 'Is it?' }], gain: "{hero}: ultimate ready, +3 Focus next fight" },
        { label: 'Cut all six', sub: "Everyone's bonds with {hero} grow by 2", fx: s => { for (const k of ['mage', 'duelist', 'archer', 'healer']) RE.bond(s, 'hero', k, 2); },
          after: [{ who: 'duelist', mood: 'neutral', text: "Can you move yours up a bit? I want mine next to it." }, { who: 'mage', mood: 'happy', text: 'I\'ve done a flower on mine!' }, { say: 'It takes up the whole of one arm. Tess does hers last, very small, on the end, where you\'d have to be looking for it.' }], gain: 'Bonds with {hero}: +2 each' },
        { label: 'Read the others', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [{ who: 'healer', mood: 'neutral', text: '"Boat late. Not cross. Nice evening."' }, { say: 'There are hundreds like that. Nobody here seems to have minded waiting very much.' }], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    timetable: {
      title: 'CANCELLED', act: 12, when: all5,
      talk: [
        { who: 'duelist', mood: 'neutral', text: '"The six o\'clock is cancelled. The seven o\'clock is cancelled."' },
        { who: 'mage', mood: 'giggle', text: "Do the voice! The one you did while we were waiting for the soup!" },
        { who: 'duelist', mood: 'grin', text: '"The EIGHT o\'clock is cancelled. We apologise to anybody who is here."' },
        { who: 'archer', mood: 'neutral', text: "It goes all the way down. And on to the back." },
        { who: 'healer', mood: 'neutral', text: 'Somebody still comes and writes it every day.' },
      ],
      choices: [
        { label: 'Change one', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [{ who: 'mage', mood: 'determined', text: 'Lift me up. Which one?' }, { who: 'hero', mood: 'neutral', text: 'Tomorrow.' }, { say: 'She rubs out one word with her sleeve and writes another one in chalk. ON TIME, it says now. It looks very bold up there on its own.' }], gain: 'Everyone: +2 Focus next fight' },
        { label: 'Look behind the board', sub: '+80 gold', fx: s => RE.gold(s, 80),
          after: [{ who: 'archer', mood: 'neutral', text: 'Refunds.' }, { say: 'There\'s a tin of coins, counted into little paper twists, one for everybody who ever bought a ticket. There\'s a twist with nobody\'s name on.' }], gain: '+80 gold' },
        { label: 'Wait for the eight o\'clock', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [{ who: 'hero', mood: 'neutral', text: "It's cancelled." }, sis("I know. I like sitting here with you."), { say: 'They give it an hour. It doesn\'t come. It\'s a good hour, though.' }], gain: 'Everyone heals 20% of max HP' },
      ],
    },

    lastLamps: {
      title: 'THE LAST LAMPS', act: 12, when: all5,
      talk: [
        { who: 'mage', mood: 'neutral', text: "These four have gone out. They're the last ones before the end." },
        { who: 'healer', mood: 'neutral', text: 'They\'re numbered. The man who lit them had a way round.' },
        { who: 'hero', mood: 'neutral', text: 'Does it matter which one goes first?' },
        { who: 'mage', mood: 'determined', text: "I think so. If you hold the matches for me I can do them the way he did." },
      ],
      choices: [
        { label: 'Light them the way he did', sub: 'Watch the lamps, then press their keys in that order. The Pier Lamp', game: 'candles',
          win: { fx: s => RE.keep(s, 'kPierLamp'), after: [{ say: 'The last one takes, and the whole end of the pier comes up gold. Somewhere out in the fog, a very long way up, something turns its head to look.' }, { who: 'mage', mood: 'surprised', text: '...Did you see that?' }, { who: 'hero', mood: 'worried', text: 'Nope.' }], gain: 'The Pier Lamp' },
          lose: { fx: s => RE.next(s, 'mage', { startFocus: 1 }), after: [{ say: 'They get them all lit in the end. Not in the right order, and Sophie\'s sorry about it, but it\'s a good deal better than dark.' }], gain: 'Sophie: +1 Focus next fight' } },
        { label: 'Fill them and leave them', sub: 'Everyone heals 15% of max HP', fx: s => { RE.all(s, 0.15); },
          after: [{ who: 'archer', mood: 'neutral', text: "He'll want to do it himself, if he comes back." }, { say: 'She trims the wicks and leaves the matches where he\'d look for them.' }], gain: 'Everyone heals 15% of max HP' },
        { label: 'Take the oil', sub: '+2 Lamp Oil', fx: s => RE.mat(s, 'lampOil', 2),
          after: [{ who: 'mage', mood: 'sad', text: 'It feels mean.' }, { who: 'duelist', mood: 'neutral', text: 'We\'ll bring it back.' }, { say: 'He leaves a card with his name on it. He does have cards.' }], gain: '+2 Lamp Oil' },
      ],
    },

    // ---- he comes after them. Of course he does
    roomForOne: {
      title: 'ROOM FOR ONE MORE', act: 12, when: all5, once: true,
      talk: [
        { who: 'archer', mood: 'neutral', text: "There's somebody behind us. He's been there since the town." },
        { who: 'rival', mood: 'neutral', text: 'You left the door open, Matchstick.' },
        { who: 'hero', mood: 'surprised', text: "It's a hole in the sky!" },
        { who: 'rival', mood: 'neutral', text: 'You left the hole in the sky open.' },
        sis("It's the one with the hair! Hi! I'm his sister!"),
        { who: 'rival', mood: 'surprised', text: "Oh! You're... Hi. Sorry. I didn't think I'd get to meet you." },
        { who: 'rival', mood: 'neutral', text: "She's taller than you said." },
        { who: 'hero', mood: 'neutral', text: "I never told you how tall she was." },
        { who: 'rival', mood: 'neutral', text: "You did. You used to hold your hand out about here." },
      ],
      choices: [
        { label: 'Walk with him a bit', sub: "Everyone's ultimates are ready at the start of the next fight", fx: s => { tell('a4Rival'); RE.ring(s, 'all'); },
          after: [
            { who: 'hero', mood: 'half', text: 'You saw your room, didn\'t you?' },
            { who: 'rival', mood: 'neutral', text: "It's got a good view." },
            { say: 'He tells {hero} everything he\'s doing wrong with his left foot, all the way to the next lamp. Most of it\'s right.' },
          ], gain: "Everyone's ultimates are ready" },
        { label: 'Ask what he brought', sub: 'Two worn items are tempered +1 for this run', fx: s => { tell('a4Rival'); RE.temper(s); const a = s.temperGot; RE.temper(s); s.temperGot = a + '  ·  ' + s.temperGot; },
          after: [
            { who: 'rival', mood: 'neutral', text: 'A whetstone. You never have one.' },
            { who: 'hero', mood: 'half', text: 'I had one. You took it.' },
            { who: 'rival', mood: 'neutral', text: "Well, I'm giving it back. You can keep the little bag, too." },
          ], gain: s => s.temperGot },
        { label: 'Tell him to go home', sub: 'Everyone heals 10% of max HP', fx: s => { tell('a4Rival'); RE.all(s, 0.1); },
          after: [
            { who: 'hero', mood: 'worried', text: "You shouldn't be here. Nobody should be here." },
            { who: 'rival', mood: 'neutral', text: "I'm not here. I'm out for a walk." },
            { say: "He hands {hero}'s sister half a pie wrapped in a cloth, says nothing about it, and goes to lean on a post where he can see the whole pier." },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },
  });
  // the long stone comes first in its act, and the rival in his: the end of the area leans on one, area 5 on the other
  if (typeof roadPick === 'function') { const rp0 = roadPick; const FIRST = ['longStone', 'roomForOne']; roadPick = function (s) { const met = s.roadMet || []; for (const id of FIRST) { const E = ROAD_EVENTS[id]; if (E && s.act === E.act && !met.includes(id) && !Bank.story['ev_' + id] && roadFits(s, id)) { s.roadMet = s.roadMet || []; s.roadMet.push(id); Bank.story['ev_' + id] = true; return id; } } return rp0.apply(this, arguments); }; }
})();
