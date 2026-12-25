'use strict';
// ROAD EVENTS FOR AREA 3 (polish, 2026-12-23). Areas 1 and 2 have ten to fifteen for every act; area 3 had three between its three acts, all of them made for
// anywhere, and one of those was a smith's children outside their village, who could turn up inside the wound. Four for each act now, in
// the same shape as the others (js/roadevents.js says how one plays). Written with DIALOGUE.md: two people carry each one, and nobody
// says what an ember is, or what the hero's sword is, before the story does (docs/plan/52-area-3.md, section 4).
//  act 7, the stair through the clouds: the rival's lunch, the post goat, the gap, the candles in the wall
//  act 8, the torn edge, where the ground floats: the house going by, the peddler's mule again, rain going up, swords going up
//  act 9, inside the wound, pale and quiet: no sound, somebody's camp, the one that came over, the dropped glove

(function () {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const all5 = s => RE.all5(s), none = 'Nothing gained, nothing lost', focus = (s, k, n) => RE.next(s, k, { startFocus: n });
  Object.assign(ROAD_EVENTS, {
    // ================================================================ act 7: the last climb
    // ---- the rival is an hour ahead of them
    rivalLunch: {
      title: 'LUNCH ON THE STAIR', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: "Don't sit there. That's somebody's lunch." },
        { who: 'mage', mood: 'surprised', text: "It's still warm! And there's a note." },
        { who: 'duelist', mood: 'neutral', text: '"Not for you, Matchstick."' },
        { who: 'hero', mood: 'deadpan', text: "Oh, give it here. What's he left us?" },
        { who: 'healer', mood: 'neutral', text: "It's a meat pie. He cut it in five." },
      ],
      choices: [
        { label: 'Eat it', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'duelist', mood: 'surprised', text: "That's so much salt." },
            { who: 'hero', mood: 'half', text: "He always does that. Here, have the corner. It's mostly crust." },
            { say: 'They eat all five pieces. {hero} folds the note up small and puts it in his pocket.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Leave him some soup', sub: 'Everyone heals 10% of max HP. {hero} starts the next fight with 3 more Focus', fx: s => { RE.all(s, 0.1); focus(s, 'hero', 3); },
          after: [
            { who: 'hero', mood: 'neutral', text: 'Pass me the little pot.' },
            { who: 'archer', mood: 'surprised', text: "You're giving him our soup?" },
            { who: 'hero', mood: 'neutral', text: "He forgets to pack any. Tess, have you got something I can write on?" },
            { say: 'They eat the pie and leave the pot on the step with a lid on it, where he can see it from above.' },
          ], gain: 'Everyone heals 10% of max HP  ·  {hero}: +3 Focus next fight' },
        { label: 'Wrap it back up', sub: none,
          after: [
            { who: 'mage', mood: 'worried', text: 'What if he comes back for it?' },
            { who: 'hero', mood: 'neutral', text: "Then it'll be here." },
            { say: 'They leave the note on top, the way they found it.' },
          ] },
      ],
    },

    // ---- somebody still sends letters up here
    postGoat: {
      title: 'THE POST GOAT', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'surprised', text: "That's a goat." },
        { who: 'mage', mood: 'happy', text: 'With a mailbag!' },
        { who: 'healer', mood: 'neutral', text: 'Who lives up here to get mail?' },
        { who: 'hero', mood: 'neutral', text: "Nobody I know of. Why, were you expecting something?" },
        { who: 'archer', mood: 'neutral', text: "She's very sure about where she's going." },
      ],
      choices: [
        { label: 'Follow her', sub: 'The ? stops on this map show what they are. Everyone heals 10% of max HP', fx: s => { RE.reveal(s); RE.all(s, 0.1); },
          after: [
            { say: 'She turns off behind the stair onto a path none of them had seen, and stops at every post to scratch her neck.' },
            { who: 'archer', mood: 'grin', text: "All right, she can lead. Somebody tell Simon he's been replaced." },
            { say: 'It comes out on a high ledge, out of the wind, where they can see the whole climb. They have a long rest there. So does the goat.' },
          ], gain: 'The ? stops on this map are shown  ·  Everyone heals 10% of max HP' },
        { label: 'Read one of the letters', sub: '{hero} and Celestia: bond +3', fx: s => RE.bond(s, 'hero', 'healer', 3),
          after: [
            { who: 'healer', mood: 'neutral', text: '"We kept your chair." That\'s all it says.' },
            { who: 'hero', mood: 'neutral', text: 'How old is it?' },
            { who: 'healer', mood: 'sad', text: "The ink's nearly gone. Help me put it back, will you?" },
            { say: 'She puts it back in the stack where it was. {hero} does the buckle up, and checks it twice.' },
          ], gain: '{hero} and Celestia: bond +3' },
        { label: 'Scratch her neck', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [
            { who: 'mage', mood: 'giggle', text: "She leans right into you! Simon, come here, give her your shoulder." },
            { say: 'They all get a turn. Simon gets two.' },
          ], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    // ---- twelve steps missing
    stairGap: {
      title: 'THE GAP IN THE STAIR', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'worried', text: "The stair's out. Twelve steps, maybe more." },
        { who: 'hero', mood: 'neutral', text: "The chain's still up." },
        { who: 'duelist', mood: 'smirk', text: "I've walked on thinner." },
        { who: 'healer', mood: 'stern', text: 'Over a floor.' },
        { who: 'duelist', mood: 'neutral', text: '...Over a net, once.' },
      ],
      choices: [
        { label: 'Let Simon take a rope across', sub: 'Simon starts the next fight with no Focus. +60 gold', fx: s => { focus(s, 'duelist', -FOCUS_MAX * 2); RE.gold(s, 60); },
          after: [
            { say: 'He walks the chain with his arms out, and takes a bow at the far end.' },
            { who: 'healer', mood: 'stern', text: 'Tie the rope, Simon!' },
            { who: 'duelist', mood: 'surprised', text: "I know, I know! There's a pack caught in the chain over here. It's full of money!" },
          ], gain: '+60 gold  ·  Simon: no Focus at the start of the next fight' },
        { label: 'Go across hand over hand', sub: 'Everyone loses 10% of max HP. Choose a boon', fx: s => RE.all(s, -0.1), boon: true,
          after: [
            { who: 'mage', mood: 'crying', text: 'I looked down. I looked down!' },
            { who: 'archer', mood: 'determined', text: "Sophie, look at the patch on my boot. The bit you sewed. Follow that." },
            { say: 'They all come off the chain with rust on their hands, and it takes a while before anyone wants to stand up.' },
          ], gain: 'Everyone -10% max HP' },
        { label: 'Take the long way round', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: "There's a ledge we can use. Give me an hour." },
            { who: 'duelist', mood: 'neutral', text: "Can I have that in writing?" },
            { say: "It's three." },
          ] },
      ],
    },

    // ---- the candle game, with something on the other side of it
    wallCandles: {
      title: 'CANDLES IN THE WALL', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'worried', text: 'That candle just lit itself.' },
        { who: 'mage', mood: 'surprised', text: 'So did that one! And that one. Then they all go out and it starts over.' },
        { who: 'archer', mood: 'worried', text: "I don't like it." },
        { who: 'mage', mood: 'determined', text: "It's a copying game. It wants somebody to copy it." },
        { who: 'hero', mood: 'half', text: 'You want to play with the haunted candles.' },
        { who: 'mage', mood: 'happy', text: "You can do the ones on the left. Please? Just once?" },
      ],
      choices: [
        { label: 'Play with it', sub: 'Watch the candles light, then press their keys in that order. +60 gold, and everyone starts the next fight with 2 more Focus', game: 'candles',
          win: { fx: s => { RE.gold(s, 60); focus(s, 'all', 2); },
            after: [
              { who: 'mage', mood: 'giggle', text: "It lit all of them at once! It's clapping!" },
              { say: 'A stone slides out from under the last candle. Behind it is a pile of coins, all different, some of them very old.' },
              { who: 'hero', mood: 'neutral', text: 'I think those are prizes.' },
            ], gain: '+60 gold  ·  Everyone: +2 Focus next fight' },
          lose: {
            after: [
              { who: 'mage', mood: 'flustered', text: 'No, wait, again! I had it!' },
              { say: 'The candles stay dark for a bit. Then the first one lights up again, very small.' },
              { who: 'hero', mood: 'half', text: "Wait, it's giving you another go. Come on, I'll take the left." },
              { say: 'They stay for three more rounds. It wins them all.' },
            ] } },
        { label: 'Take one of the candles', sub: 'Sophie loses 50 HP. +30 embers', fx: s => { RE.hurt(s, 'mage', 50); RE.embers(s, 30); },
          after: [
            { who: 'mage', mood: 'hurt', text: "Ow! It doesn't want to come out!" },
            { who: 'hero', mood: 'neutral', text: 'Then leave it.' },
            { who: 'mage', mood: 'hurt', text: "I've nearly got it now!" },
          ], gain: '+30 embers  ·  Sophie -50 HP' },
        { label: 'Leave them alone', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: 'Thank you.' },
            { say: 'The candles light up behind them one after another, all the way to the next bend.' },
          ] },
      ],
    },

    // ================================================================ act 8: the torn edge
    // ---- a house that came loose
    houseGoing: {
      title: 'THE HOUSE GOING BY', act: 8, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: "There's a house." },
        { who: 'hero', mood: 'neutral', text: 'Where?' },
        { who: 'mage', mood: 'surprised', text: "Up there. No, it's moving. There!" },
        { who: 'archer', mood: 'surprised', text: 'The table\'s still set. I can see plates.' },
        { who: 'duelist', mood: 'sly', text: "It's going to pass right by that ledge." },
        { who: 'healer', mood: 'stern', text: "I know that look, Simon. Nobody's jumping into a house." },
      ],
      choices: [
        { label: 'Jump into the house', sub: '50/50: something rare, or {hero} loses 90 HP', odds: 0.5,
          win: { fx: s => RE.rare(s),
            after: [
              { say: '{hero} lands on the table.' },
              { who: 'hero', mood: 'embarrassed', text: 'Sorry! Sorry about the plates!' },
              { say: "Nobody's home. He grabs a bundle off the shelf over the stove and jumps back out just before the ledge ends." },
            ], gain: s => s.rareGot },
          lose: { fx: s => RE.hurt(s, 'hero', 90),
            after: [
              { say: '{hero} gets half of himself through the window.' },
              { who: 'hero', mood: 'hurt', text: "There's a cat in here!" },
              { who: 'mage', mood: 'worried', text: 'Is it okay?' },
              { who: 'hero', mood: 'hurt', text: "The cat's fine! Could somebody pull me out by the trousers, please?" },
            ], gain: '{hero} -90 HP' } },
        { label: 'Have Tess put a line on it', sub: 'Tess starts the next fight with no Focus. +50 gold, +2 materials', fx: s => { focus(s, 'archer', -FOCUS_MAX * 2); RE.gold(s, 50); RE.parts(s, 2); },
          after: [
            { who: 'archer', mood: 'aiming', text: 'Somebody hold my belt.' },
            { say: 'The arrow goes in through the front door. They all pull, and the house slows down long enough for Simon to run through the kitchen.' },
            { who: 'duelist', mood: 'smirk', text: 'They had very good spoons.' },
          ], gain: '+50 gold  ·  +2 materials for the Forge  ·  Tess: no Focus at the start of the next fight' },
        { label: 'Watch it go', sub: none,
          after: [
            { say: 'Sophie waves at it.' },
            { who: 'hero', mood: 'neutral', text: "There's nobody in there." },
            { who: 'mage', mood: 'sad', text: "I know. We used to wave to the boats, too. You couldn't always see the people." },
            { say: 'It goes up past the last of the chains with its door swinging.' },
          ] },
      ],
    },

    // ---- the peddler from the first road (or for someone who never met him, a peddler)
    muleFloat: {
      title: 'THE MULE ON A ROPE', act: 8, when: all5,
      talk: [
        { name: 'THE PEDDLER', text: "Grab the rope! Not that one, that's the cart!" },
        { who: 'mage', mood: 'surprised', text: 'Your mule\'s flying!' },
        { name: 'THE PEDDLER', text: "She's been up there since Tuesday!" },
        { who: 'hero', mood: 'neutral', text: "She doesn't look scared." },
        { name: 'THE PEDDLER', text: 'No, she likes it! I had to throw her lunch up!' },
      ],
      choices: [
        { label: 'Pull her down', sub: '{hero} loses 40 HP. +50 gold, +1 Honey: a rare item that heals 20% of max HP and gives 2 Focus', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 50); RE.bottle('honey'); },
          after: [
            { who: 'hero', mood: 'hurt', text: "She bit me! Sophie, have a look at her. Does she look familiar to you?" },
            { name: 'THE PEDDLER', text: 'Well, you spoiled it for her.' },
            { say: 'They fill her saddlebags with rocks until all four feet stay on the ground. He pays them, and gives Sophie a jar of honey.' },
          ], gain: '+50 gold  ·  +1 Honey  ·  {hero} -40 HP' },
        { label: 'Buy some honey', sub: '-30 gold. +2 Honey: a rare item that heals 20% of max HP and gives 2 Focus', need: s => s.gold >= 30, fx: s => { RE.gold(s, -30); RE.bottle('honey', 2); },
          after: [
            { name: 'THE PEDDLER', text: 'Now? You want to buy honey now?' },
            { who: 'mage', mood: 'neutral', text: "Two jars, please. I can hold the rope while you get them." },
            { say: 'He counts out the change with the rope in his teeth.' },
          ], gain: '-30 gold  ·  +2 Honey' },
        { label: 'Tie her to the cart', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: "The cart's heavier than you are. Tie her to the cart." },
            { name: 'THE PEDDLER', text: '...Huh.' },
            { say: 'When they look back, he is sitting on the cart eating his lunch. One of its wheels has started to come up off the road.' },
          ] },
      ],
    },

    // ---- rain, the wrong way round
    rainUp: {
      title: 'RAIN GOING UP', act: 8, when: all5,
      talk: [
        { who: 'mage', mood: 'giggle', text: "My hair's going up!" },
        { who: 'duelist', mood: 'flustered', text: "So is mine. Tess, if you pull it I'm letting go of your bag." },
        { who: 'archer', mood: 'surprised', text: "It's rain. It's coming up out of the puddles." },
        { who: 'healer', mood: 'neutral', text: 'We need water. Does anyone know how to fill a canteen upside down?' },
      ],
      choices: [
        { label: 'Hold the canteens upside down', sub: '+2 Rainwater: puts out Burn and burning places for the whole party', fx: s => RE.bottle('rain', 2),
          after: [
            { say: 'It works. They stand in a row with their canteens over the puddles, open end down.' },
            { who: 'archer', mood: 'neutral', text: "Nobody tell the folks back home how long it took us to think of that." },
          ], gain: '+2 Rainwater' },
        { label: 'Stand in it', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'healer', mood: 'smile', text: 'Oh, it\'s warm!' },
            { say: 'It gets them under the chin and up both sleeves. They stay until the puddles run dry.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: "Catch what's coming up with it", sub: '{hero} loses 60 HP. +3 materials for the Forge', fx: s => { RE.hurt(s, 'hero', 60); RE.parts(s, 3); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'That was a rock.' },
            { who: 'mage', mood: 'worried', text: 'There\'s a horseshoe coming. {hero}, horseshoe!' },
            { say: 'The rain brings up everything that was lying in the mud. Most of it finds {hero}.' },
          ], gain: '+3 materials for the Forge  ·  {hero} -60 HP' },
      ],
    },

    // ---- the cold swords, on their way up to the wound
    swordsUp: {
      title: 'SWORDS GOING UP', act: 8, when: all5,
      talk: [
        { who: 'archer', mood: 'worried', text: 'Those are swords.' },
        { who: 'mage', mood: 'worried', text: "They're all cold ones. There's nothing in them." },
        { who: 'hero', mood: 'worried', text: "Mine's shaking." },
        { who: 'healer', mood: 'worried', text: "Here, I'll help you hold it." },
        { who: 'hero', mood: 'worried', text: "You feel that? It's getting worse." },
      ],
      choices: [
        { label: 'Grab one', sub: 'Fight the Cold Blades. +50 gold after, and one equipped piece is tempered +1 for this run',
          fight: { name: 'Swords going up', kinds: ['coldblades'] },
          after: [
            { say: '{hero} gets one by the handle. All the others stop rising.' },
            { who: 'duelist', mood: 'cold', text: "They've turned round." },
          ],
          won: { gold: 50, fx: s => RE.temper(s),
            after: [
              { say: 'The blades drop into the grass and stay there.' },
              { who: 'duelist', mood: 'neutral', text: "The edge on this one's still good. We could use the steel." },
            ], gain: s => '+50 gold  ·  ' + s.temperGot } },
        { label: 'Wait for them to pass', sub: "{hero}'s ultimate starts the next fight full", fx: s => RE.ring(s, 'hero'),
          after: [
            { say: 'It takes a long time. Somewhere in the middle of it the sword in his hand goes still, and warm.' },
            { who: 'mage', mood: 'worried', text: 'Is it all right?' },
            { who: 'hero', mood: 'neutral', text: "...I think so. Can you take it for a second? My fingers are stiff." },
          ], gain: '{hero}: ultimate full next fight' },
        { label: 'Keep walking', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: 'One of those was a bread knife.' },
            { who: 'duelist', mood: 'sad', text: 'I suppose you bring what you have.' },
          ] },
      ],
    },

    // ================================================================ act 9: inside the wound
    // ---- the quiet gets thick enough that nobody can hear anything
    noSound: {
      title: 'NO SOUND', act: 9, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: '...!' },
        { who: 'hero', mood: 'surprised', text: '...?' },
        { name: "SOPHIE'S NOTEBOOK", text: "I can't hear you! Can you hear me? WRITE IT DOWN" },
        { name: "SOPHIE'S NOTEBOOK", text: 'which way' },
        { name: "SOPHIE'S NOTEBOOK", text: "Simon, is that an arrow or did you sign your name?" },
        { who: 'hero', mood: 'deadpan', text: '...' },
      ],
      choices: [
        { label: 'Go where Tess points', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [
            { say: 'She points with two fingers, then makes a fist, and they all stop. Something big goes by in front of them without a sound. A minute later they can hear their boots again.' },
            { who: 'archer', mood: 'sulking', text: "Right. Which one of you thought this meant sit down?" },
          ], gain: 'Everyone: +2 Focus next fight' },
        { label: 'Go where Simon points', sub: '50/50: +90 gold, or everyone loses 8% of max HP', odds: 0.5,
          win: { fx: s => RE.gold(s, 90),
            after: [
              { say: 'He points with his whole arm and walks off that way. They go after him, and he trips over a stone box with a bag of coins in it.' },
              { who: 'hero', mood: 'surprised', text: 'You knew that was there?' },
              { who: 'duelist', mood: 'smirk', text: '...Yes.' },
            ], gain: '+90 gold' },
          lose: { fx: s => RE.all(s, -0.08),
            after: [
              { say: 'He points with his whole arm and walks straight into a wall. They follow the wall for two hours.' },
              { who: 'duelist', mood: 'flustered', text: "I heard you laughing, Tess. That's how I knew we could hear again." },
            ], gain: 'Everyone -8% max HP' } },
        { label: 'Sit down until it passes', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [
            { say: 'They pass the notebook around and play a game with dots and lines. Celestia wins every round.' },
            { who: 'healer', mood: 'teasing', text: "That's four." },
            { who: 'hero', mood: 'surprised', text: '...I heard that.' },
            { who: 'healer', mood: 'teasing', text: "Still four." },
          ], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    // ---- someone else got this far
    otherCamp: {
      title: "SOMEBODY'S CAMP", act: 9, when: all5,
      talk: [
        { who: 'healer', mood: 'surprised', text: "Someone's camped here." },
        { who: 'archer', mood: 'neutral', text: 'A long time ago. The pit\'s cold, and there aren\'t any tracks.' },
        { who: 'mage', mood: 'neutral', text: 'Their cups are still out. Five of them.' },
        { who: 'duelist', mood: 'neutral', text: "...I was hoping you wouldn't count them out loud." },
      ],
      choices: [
        { label: 'Sleep here', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { who: 'mage', mood: 'worried', text: 'Do you think they\'d mind?' },
            { who: 'healer', mood: 'neutral', text: "I'd want someone to use mine. Take the blue one. It's the thickest." },
            { say: 'The blankets are dry and very clean. Sophie folds hers three times before she likes how it looks.' },
          ], gain: 'Everyone heals 30% of max HP' },
        { label: 'Look through their packs', sub: 'Something rare. Everyone loses 20% of max HP', fx: s => { RE.rare(s); RE.all(s, -0.2); },
          after: [
            { who: 'archer', mood: 'neutral', text: "This was wrapped in somebody's good shirt." },
            { who: 'healer', mood: 'sad', text: 'Then keep it in the shirt.' },
            { say: 'After that nobody wants to sleep there. They walk all night instead.' },
          ], gain: s => s.rareGot + '  ·  Everyone -20% max HP' },
        { label: 'Wash the cups', sub: 'Sophie and Celestia: bond +3', fx: s => RE.bond(s, 'mage', 'healer', 3),
          after: [
            { say: 'Celestia washes and Sophie dries. They put all five back where they were.' },
            { who: 'mage', mood: 'flustered', text: 'That one was already chipped.' },
            { who: 'healer', mood: 'amused', text: "I saw you drop it." },
            { who: 'mage', mood: 'neutral', text: "It was chipped before I dropped it." },
            { who: 'healer', mood: 'neutral', text: "I know. That's why I gave you that one." },
          ], gain: 'Sophie and Celestia: bond +3' },
      ],
    },

    // ---- an ember that keeps up with them
    oneEmber: {
      title: 'THE ONE THAT CAME OVER', act: 9, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: 'One of the embers is following us.' },
        { who: 'archer', mood: 'neutral', text: 'They all drift.' },
        { who: 'mage', mood: 'determined', text: '{hero}, walk over there. Now stop.' },
        { who: 'archer', mood: 'surprised', text: '...It stopped.' },
        { who: 'mage', mood: 'surprised', text: 'See?' },
      ],
      choices: [
        { label: 'Hold out a hand', sub: "{hero} loses 60 HP. +25 embers, and {hero}'s ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 60); RE.embers(s, 25); RE.ring(s, 'hero'); },
          after: [
            { say: "It lands in his palm. It's hot enough to hurt, and he doesn't close his hand or pull it away." },
            { who: 'mage', mood: 'worried', text: "It's burning you!" },
            { who: 'hero', mood: 'neutral', text: "A bit. If it gets any worse I'll let go. I promise." },
            { say: 'After a minute it goes back up to the others. The sword stays bright for the rest of the day.' },
          ], gain: '+25 embers  ·  {hero}: ultimate full next fight  ·  {hero} -60 HP' },
        { label: "Offer it Celestia's lantern", sub: "Celestia's ultimate starts the next fight full", fx: s => RE.ring(s, 'healer'),
          after: [
            { who: 'healer', mood: 'smile', text: "Come on, then. There's room." },
            { say: 'It looks at the lantern from every side before it goes in. It rides with them as far as the next rise, then climbs out and goes its own way.' },
          ], gain: 'Celestia: ultimate full next fight' },
        { label: 'Let it be', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: "Don't look back at it. It'll keep coming." },
            { who: 'mage', mood: 'neutral', text: "I'm checking on you. You're back there too." },
            { say: 'She looks back twice.' },
          ] },
      ],
    },

    // ---- a small one: Tess finds something she lost years ago
    lostGlove: {
      title: 'THE GLOVE', act: 9, when: all5,
      talk: [
        { who: 'archer', mood: 'surprised', text: "That's my glove." },
        { who: 'duelist', mood: 'neutral', text: "You're wearing your gloves." },
        { who: 'archer', mood: 'worried', text: 'The old pair. I lost one off the ridge when I was nine. Look at the thumb. I sewed that.' },
        { who: 'duelist', mood: 'surprised', text: "Let me see. Tess, how little were you when you did that?" },
      ],
      choices: [
        { label: 'Look for what else fell up', sub: '+2 materials for the Forge, +40 gold. Tess and Simon lose 40 HP', fx: s => { RE.parts(s, 2); RE.gold(s, 40); RE.hurt(s, 'archer', 40); RE.hurt(s, 'duelist', 40); },
          after: [
            { say: 'There are hats, a great many arrows, and a whole kite. Tess and Simon climb around in it until dark.' },
            { who: 'duelist', mood: 'laughing', text: 'Someone lost a wooden leg!' },
            { who: 'archer', mood: 'laughing', text: 'How do you lose a leg off a ridge?' },
          ], gain: '+2 materials for the Forge  ·  +40 gold  ·  Tess and Simon -40 HP' },
        { label: 'Give her a minute', sub: 'Tess starts the next fight with 3 more Focus. Tess and Simon: bond +2', fx: s => { focus(s, 'archer', 3); RE.bond(s, 'archer', 'duelist', 2); },
          after: [
            { say: "She tries it on. It only goes over three of her fingers." },
            { who: 'duelist', mood: 'neutral', text: "You tied a knot after every stitch." },
            { who: 'archer', mood: 'neutral', text: "I was nine. I didn't know how to finish it." },
            { who: 'duelist', mood: 'neutral', text: "Well, it's held up longer than any of mine. Can I see how you did it?" },
            { say: 'She tucks it into her belt and walks in front for the rest of the day.' },
          ], gain: 'Tess: +3 Focus next fight  ·  Tess and Simon: bond +2' },
      ],
    },
  });
  // the smith's children live by a village road: not up here
  if (ROAD_EVENTS.smithKids) { const w = ROAD_EVENTS.smithKids.when; ROAD_EVENTS.smithKids.when = s => (s.act || 1) <= 6 && w(s); }
})();
