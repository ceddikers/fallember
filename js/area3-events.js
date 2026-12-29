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
        { who: 'duelist', mood: 'neutral', friends: { hero: 'tilt' }, text: '"Not for you, Matchstick."' },
        { who: 'hero', mood: 'deadpan', text: "Oh, give it here. What's he left us?" },
        { who: 'healer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "pie", text: "It's a meat pie. He cut it in five." },
        { who: 'hero', mood: 'half', text: "That's funny. If it's not for me, who's the fifth piece for?" },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'laugh' }, cueWord: 'both', text: "Me. He's cut both of mine a bit small." },
      ],
      choices: [
        { label: 'Eat it', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'duelist', mood: 'surprised', friends: { hero: 'soft' }, cueWord: 'salt', text: "That's so much salt." },
            { who: 'hero', mood: 'half', text: "Here, have the corner. It's mostly crust." },
            { who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: 'two', text: "Thanks. Which of my two pieces did that come off?" },
            { say: 'They eat all five pieces. {hero} folds the note up small and puts it in his pocket.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: 'Leave him some soup', sub: 'Everyone heals 10% of max HP. {hero} starts the next fight with 3 more Focus', fx: s => { RE.all(s, 0.1); focus(s, 'hero', 3); },
          after: [
            { who: 'hero', mood: 'neutral', text: 'Pass me the little pot.' },
            { who: 'archer', mood: 'surprised', friends: { hero: 'tilt' }, cueWord: 'soup', text: "You're giving him our soup?" },
            { who: 'hero', mood: 'neutral', text: "He left us a whole pie. Got anything I can write on?" },
            { who: 'archer', mood: 'neutral', text: "Turn his note over." },
            { say: "{hero} borrows Sophie's pencil and writes 'Not for you, either' on the back." },
            { who: 'mage', mood: 'worried', text: "He'll think we're serious." },
            { who: 'hero', mood: 'half', text: "He won't." },
            { say: "He pins the note under the handle. Then he takes the pencil back.", friends: { mage: 'lean' }, cueWord: 'back' },
            { who: 'mage', mood: 'giggle', friends: { hero: 'duck' }, cueWord: 'lid', text: "What did you put on the lid?" },
            { who: 'hero', mood: 'neutral', text: '"Eat it while it\'s hot."' },
            { say: 'They leave the pot on the step where he can see it from above.' },
          ], gain: 'Everyone heals 10% of max HP  ·  {hero}: +3 Focus next fight' },
        { label: 'Wrap it back up', sub: none,
          after: [
            { who: 'mage', mood: 'worried', text: 'What if he comes back for it?' },
            { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'here', text: "Then it'll be here." },
            { say: 'They leave the note on top, the way they found it.' },
          ] },
      ],
    },

    // ---- somebody still sends letters up here
    postGoat: {
      title: 'THE POST GOAT', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'surprised', text: "That's a goat." },
        { who: 'mage', mood: 'happy', friends: { archer: 'lean', duelist: 'soft' }, cueWord: "mailbag", text: 'With a mailbag!' },
        { who: 'healer', mood: 'neutral', text: 'Who lives up here to get mail?' },
        { who: 'hero', mood: 'neutral', text: "Nobody I know of. Why, were you expecting something?" },
        { who: 'healer', mood: 'smile', text: "No. I was wondering who taught her the way." },
        { who: 'archer', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: "sure", text: "She's very sure about where she's going." },
      ],
      choices: [
        { label: 'Follow her', sub: 'The ? stops on this map show what they are. Everyone heals 10% of max HP', fx: s => { RE.reveal(s); RE.all(s, 0.1); },
          after: [
            { say: 'She turns off behind the stair onto a path none of them had seen, and stops at every post to scratch her neck.' },
            { who: 'archer', mood: 'grin', friends: { mage: 'soft' }, cueWord: 'lead', text: "All right, she can lead. Somebody tell Simon he's been replaced." },
            { who: 'duelist', mood: 'neutral', text: "Fine with me. Does she get my share of lunch, too?" },
            { say: "The goat noses his pack open.", friends: { duelist: 'sweat', archer: 'laugh' }, cueWord: 'pack' },
            { say: "The path comes out on a high ledge, out of the wind. They stop for a long rest. So does the goat." },
          ], gain: 'The ? stops on this map are shown  ·  Everyone heals 10% of max HP' },
        { label: 'Read one of the letters', sub: '{hero} and Celestia: bond +3', fx: s => RE.bond(s, 'hero', 'healer', 3),
          after: [
            { who: 'healer', mood: 'neutral', text: '"We kept your chair." That\'s all it says.' },
            { who: 'hero', mood: 'neutral', text: 'How old is it?' },
            { who: 'healer', mood: 'sad', friends: { hero: 'bow' }, cueWord: 'ink', text: "The ink's nearly gone. Help me put it back, will you?" },
            { say: 'She puts it back in the stack where it was. {hero} does the buckle up, and checks it twice.' },
          ], gain: '{hero} and Celestia: bond +3' },
        { label: 'Scratch her neck', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [
            { who: 'mage', mood: 'giggle', friends: { duelist: 'lean' }, cueWord: 'Simon', text: "She leans right into you! Simon, come here, give her your shoulder." },
            { who: 'duelist', mood: 'neutral', text: "She's fallen asleep on me." },
            { who: 'mage', mood: 'giggle', friends: { duelist: 'soft' }, text: "I know. I can hear her snoring from here." },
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
        { who: 'duelist', mood: 'smirk', friends: { healer: 'tilt' }, cueWord: "thinner", text: "I've walked on thinner." },
        { who: 'healer', mood: 'stern', friends: { duelist: 'duck' }, text: 'Over a floor.' },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, cueWord: "net", text: '...Over a net, once.' },
      ],
      choices: [
        { label: 'Let Simon take a rope across', sub: 'Simon starts the next fight with no Focus. +60 gold', fx: s => { focus(s, 'duelist', -FOCUS_MAX * 2); RE.gold(s, 60); },
          after: [
            { say: 'He walks the chain with his arms out, and takes a bow at the far end.' },
            { who: 'healer', mood: 'stern', react: 'alert', friends: { duelist: 'recoil' }, cueWord: 'rope', text: "Tie the rope, Simon!" },
            { who: 'duelist', mood: 'surprised', text: "I know! There's a pack caught in the chain over here. It's full of money!" },
            { who: 'healer', mood: 'stern', text: "Simon." },
            { who: 'duelist', mood: 'flustered', friends: { healer: 'breath' }, cueWord: 'tied', text: "It's tied! Give it a pull!" },
            { say: "Celestia gives it a good hard tug. Simon nearly sits down.", friends: { duelist: 'recoil', healer: 'notice' }, cueWord: 'tug' },
            { who: 'duelist', mood: 'flustered', text: "I was going to bow again." },
          ], gain: '+60 gold  ·  Simon: no Focus at the start of the next fight' },
        { label: 'Go across hand over hand', sub: 'Everyone loses 10% of max HP. Choose a boon', fx: s => RE.all(s, -0.1), boon: true,
          after: [
            { who: 'mage', mood: 'crying', friends: { archer: 'look' }, cueWord: 'down', text: 'I looked down. I looked down!' },
            { who: 'archer', mood: 'determined', text: "Sophie, look at the patch on my boot. The bit you sewed. Follow that." },
            { who: 'mage', mood: 'worried', text: "Tess, slow down. I can't reach." },
            { who: 'archer', mood: 'neutral', text: "Here. I've stopped. Tell me when." },
            { who: 'mage', mood: 'neutral', friends: { archer: 'nod' }, text: "...Okay. One more." },
            { say: 'They all come off the chain with rust on their hands, and it takes a while before anyone wants to stand up.' },
          ], gain: 'Everyone -10% max HP' },
        { label: 'Take the long way round', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: "There's a ledge we can use. Give me an hour." },
            { who: 'duelist', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: 'find', text: "An hour from now, or an hour from when you find it?" },
            { say: "It takes her an hour to find the ledge and two more to get them across." },
          ] },
      ],
    },

    // ---- the candle game, with something on the other side of it
    wallCandles: {
      title: 'CANDLES IN THE WALL', act: 7, when: all5,
      talk: [
        { who: 'archer', mood: 'worried', friends: { mage: 'look' }, cueWord: "lit", text: 'That candle just lit itself.' },
        { who: 'mage', mood: 'surprised', friends: { archer: 'recoil' }, text: 'So did that one! And that one. Then they all go out and it starts over.' },
        { who: 'archer', mood: 'worried', text: "I don't like it." },
        { who: 'mage', mood: 'surprised', text: "Tess, do that again. Touch the one by your elbow." },
        { say: "Tess taps the stone. A light runs along the wall and comes back to her hand.", friends: { archer: 'notice', mage: 'lean' }, cueWord: 'light' },
        { who: 'mage', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: "game", text: "It's a copying game. It wants somebody to copy it." },
        { who: 'hero', mood: 'half', text: 'You want to play with the haunted candles.' },
        { who: 'mage', mood: 'happy', text: "You can do the ones on the left. Please? Just once?" },
      ],
      choices: [
        { label: 'Play with it', sub: 'Watch the candles light, then press their keys in that order. +60 gold, and everyone starts the next fight with 2 more Focus', game: 'candles',
          win: { fx: s => { RE.gold(s, 60); focus(s, 'all', 2); },
            after: [
              { who: 'mage', mood: 'giggle', react: 'spark', friends: { hero: 'soft' }, cueWord: 'clapping', text: "It lit all of them at once! It's clapping!" },
              { say: 'A stone slides out from under the last candle. Behind it is a pile of coins, all different, some of them very old.' },
              { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: 'prizes', text: 'I think those are prizes.' },
            ], gain: '+60 gold  ·  Everyone: +2 Focus next fight' },
          lose: {
            after: [
              { who: 'mage', mood: 'flustered', text: 'No, wait, again! I had it!' },
              { say: 'The candles stay dark for a bit. Then the first one lights up again, very small.' },
              { who: 'hero', mood: 'half', friends: { mage: 'look' }, cueWord: 'another', text: "Wait, it's giving you another go. Come on, I'll take the left." },
              { say: 'They stay for three more rounds. It wins them all.' },
            ] } },
        { label: 'Take one of the candles', sub: 'Sophie loses 50 HP. +30 embers', fx: s => { RE.hurt(s, 'mage', 50); RE.embers(s, 30); },
          after: [
            { who: 'mage', mood: 'hurt', friends: { hero: 'look' }, cueWord: 'Ow', text: "Ow! It doesn't want to come out!" },
            { who: 'hero', mood: 'neutral', text: 'Then leave it.' },
            { who: 'mage', mood: 'hurt', text: "I've nearly got it now!" },
            { say: "The wick comes away in her hand and scatters hot embers up her sleeve.", friends: { mage: 'recoil', hero: 'alert' }, cueWord: 'embers' },
            { who: 'hero', mood: 'worried', text: "Hold still, I've got them. Does it hurt?" },
            { who: 'mage', mood: 'hurt', text: "Yes. You can say you told me so." },
            { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, text: "I'd rather you let me see your arm." },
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
        { who: 'mage', mood: 'surprised', friends: { hero: 'look', archer: 'look' }, cueWord: "moving", text: "Up there. No, it's moving. There!" },
        { who: 'archer', mood: 'surprised', text: 'The table\'s still set. I can see plates.' },
        { who: 'duelist', mood: 'sly', friends: { healer: 'tilt' }, cueWord: "pass", text: "It's going to pass right by that ledge." },
        { who: 'healer', mood: 'stern', friends: { duelist: 'duck' }, cueWord: "Simon", text: "I know that look, Simon. Nobody's jumping into a house." },
        { who: 'duelist', mood: 'neutral', text: "I was going to say we could put a rope on it." },
        { who: 'archer', mood: 'neutral', text: "Then why are you taking your pack off?" },
        { who: 'duelist', mood: 'smirk', friends: { hero: 'duck' }, cueWord: 'his', text: "I'm not. Look who's handing me his." },
        { who: 'healer', mood: 'surprised', text: "{hero}!" },
        { who: 'hero', mood: 'embarrassed', friends: { duelist: 'sweat' }, cueWord: 'still', text: "I'm still thinking about it." },
      ],
      choices: [
        { label: 'Jump into the house', sub: '50/50: something rare, or {hero} loses 90 HP', odds: 0.5,
          win: { fx: s => RE.rare(s),
            after: [
              { say: '{hero} lands on the table.' },
              { who: 'hero', mood: 'embarrassed', friends: { healer: 'duck' }, cueWord: 'plates', text: 'Sorry! Sorry about the plates!' },
              { say: "Nobody's home. He grabs a bundle off the shelf over the stove and jumps back out just before the ledge ends." },
            ], gain: s => s.rareGot },
          lose: { fx: s => RE.hurt(s, 'hero', 90),
            after: [
              { say: '{hero} gets half of himself through the window.' },
              { who: 'hero', mood: 'hurt', friends: { mage: 'look' }, cueWord: 'cat', text: "There's a cat in here!" },
              { who: 'mage', mood: 'worried', text: 'Is it okay?' },
              { who: 'hero', mood: 'hurt', text: "The cat's fine! Could somebody pull me out by the trousers, please?" },
              { who: 'duelist', mood: 'worried', text: "Hang on! I'm pulling!" },
              { say: "They land in a heap on the ledge. The cat takes a seat in the window." },
              { who: 'mage', mood: 'neutral', text: "It's watching you." },
              { who: 'hero', mood: 'hurt', friends: { duelist: 'laugh' }, text: "It's had a very good view of me." },
            ], gain: '{hero} -90 HP' } },
        { label: 'Have Tess put a line on it', sub: 'Tess starts the next fight with no Focus. +50 gold, +2 materials', fx: s => { focus(s, 'archer', -FOCUS_MAX * 2); RE.gold(s, 50); RE.parts(s, 2); },
          after: [
            { who: 'archer', mood: 'aiming', text: 'Somebody hold my belt.' },
            { say: 'The arrow goes in through the front door. They all pull, and the house slows down long enough for Simon to run through the kitchen.' },
            { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, cueWord: 'spoons', text: 'They had very good spoons.' },
            { who: 'archer', mood: 'neutral', text: "Where's the rest of it?" },
            { who: 'duelist', mood: 'flustered', friends: { archer: 'sweat' }, text: "You had me in there for about three seconds." },
          ], gain: '+50 gold  ·  +2 materials for the Forge  ·  Tess: no Focus at the start of the next fight' },
        { label: 'Watch it go', sub: none,
          after: [
            { say: 'Sophie waves at it.' },
            { who: 'hero', mood: 'neutral', text: "There's nobody in there." },
            { who: 'mage', mood: 'sad', friends: { hero: 'bow' }, cueWord: 'wave', text: "I know. We used to wave to the boats, too. You couldn't always see the people." },
            { say: "{hero} lifts a hand beside hers." },
            { say: 'It goes up past the last of the chains with its door swinging.' },
          ] },
      ],
    },

    // ---- the peddler from the first road (or for someone who never met him, a peddler)
    muleFloat: {
      title: 'THE MULE ON A ROPE', act: 8, when: all5,
      talk: [
        { name: 'THE PEDDLER', text: "Grab the rope! Not that one, that's the cart!" },
        { who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: "flying", text: 'Your mule\'s flying!' },
        { name: 'THE PEDDLER', friends: { hero: 'lean' }, text: "She's been up there since Tuesday!" },
        { who: 'hero', mood: 'neutral', text: "She doesn't look scared." },
        { name: 'THE PEDDLER', friends: { mage: 'laugh' }, cueWord: "likes", text: 'No, she likes it! I had to throw her lunch up!' },
      ],
      choices: [
        { label: 'Pull her down', sub: '{hero} loses 40 HP. +50 gold, +1 Honey: a rare item that heals 20% of max HP and gives 2 Focus', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 50); RE.bottle('honey'); },
          after: [
            { who: 'hero', mood: 'hurt', react: 'alert', friends: { mage: 'recoil' }, cueWord: 'bit', text: "She bit me!" },
            { who: 'mage', mood: 'worried', get text() { return Run.s?.roadMet?.includes('mule') && typeof picked === 'function' && picked('mule', 0) ? "You told us she only did that when she was scared!" : "Did we scare her?"; } },
            { who: 'hero', mood: 'hurt', friends: { mage: 'look' }, cueWord: 'back', text: "Scared? She's trying to get back up there!" },
            { name: 'THE PEDDLER', text: 'Well, you spoiled it for her.' },
            { say: 'They fill her saddlebags with rocks until all four feet stay on the ground. He pays them, and gives Sophie a jar of honey.' },
          ], gain: '+50 gold  ·  +1 Honey  ·  {hero} -40 HP' },
        { label: 'Buy some honey', sub: '-30 gold. +2 Honey: a rare item that heals 20% of max HP and gives 2 Focus', need: s => s.gold >= 30, blocked: () => RE.room('honey', 2) ? '' : 'Need room for 2 Honey', fx: s => { RE.gold(s, -30); RE.bottle('honey', 2); },
          after: [
            { name: 'THE PEDDLER', text: 'Now? You want to buy honey now?' },
            { who: 'mage', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: 'jars', text: "Two jars, please. I can hold the rope while you get them." },
            { name: 'THE PEDDLER', text: "I need both hands for the lid. You sure?" },
            { who: 'mage', mood: 'determined', text: "Both hands on the rope. See?" },
            { say: "Her heels lift off the ground. {hero} catches her round the waist.", friends: { mage: 'alert', hero: 'recoil' }, cueWord: 'lift' },
            { who: 'hero', mood: 'worried', friends: { mage: 'duck' }, cueWord: 'hurry', text: "Could you hurry up with that lid?" },
            { say: "The peddler takes the rope back and counts out the change with it between his teeth." },
          ], gain: '-30 gold  ·  +2 Honey' },
        { label: 'Tie her to the cart', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'heavier', text: "The cart's heavier than you are. Tie her to the cart." },
            { name: 'THE PEDDLER', text: '...Huh.' },
            { say: 'When they look back, he is sitting on the cart eating his lunch. One of its wheels has started to come up off the road.' },
          ] },
      ],
    },

    // ---- rain, the wrong way round
    rainUp: {
      title: 'RAIN GOING UP', act: 8, when: all5,
      talk: [
        { who: 'mage', mood: 'giggle', friends: { duelist: 'look' }, cueWord: "hair", text: "My hair's going up!" },
        { who: 'duelist', mood: 'flustered', friends: { archer: 'soft' }, text: "So is mine. Tess, if you pull it I'm letting go of your bag." },
        { who: 'archer', mood: 'surprised', friends: { duelist: 'notice' }, cueWord: 'puddles', text: "I didn't touch it. Look at the puddles. The rain's going up too." },
        { who: 'healer', mood: 'neutral', text: 'We need water. Does anyone know how to fill a canteen upside down?' },
        { say: "Sophie turns hers over and holds it out. The first few drops go up her sleeve." },
        { who: 'mage', mood: 'giggle', friends: { archer: 'lean' }, cueWord: 'sleeve', text: "Oh! It's going straight up my sleeve!" },
      ],
      choices: [
        { label: 'Hold the canteens upside down', sub: '+2 Rainwater: puts out Burn and burning places for the whole party', fx: s => RE.bottle('rain', 2),
          after: [
            { say: 'It works. They stand in a row with their canteens over the puddles, open end down.' },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'tell', text: "Nobody tell the folks back home how long it took us to think of that." },
          ], gain: '+2 Rainwater' },
        { label: 'Stand in it', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [
            { who: 'healer', mood: 'smile', friends: { mage: 'look' }, cueWord: 'warm', text: 'Oh, it\'s warm!' },
            { say: 'It gets them under the chin and up both sleeves. They stay until the puddles run dry.' },
          ], gain: 'Everyone heals 20% of max HP' },
        { label: "Catch what's coming up with it", sub: '{hero} loses 60 HP. +3 materials for the Forge', fx: s => { RE.hurt(s, 'hero', 60); RE.parts(s, 3); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'That was a rock.' },
            { who: 'mage', mood: 'worried', react: 'alert', friends: { hero: 'recoil' }, cueWord: 'horseshoe', text: "There's a horseshoe coming. {hero}, horseshoe!" },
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
        { who: 'hero', mood: 'worried', friends: { healer: 'lean' }, text: "Mine's shaking." },
        { who: 'healer', mood: 'worried', text: "Here, I'll help you hold it." },
        { who: 'hero', mood: 'worried', friends: { mage: 'bow' }, cueWord: "feel", text: "You feel that? It's getting worse." },
        { who: 'healer', mood: 'worried', text: "I can feel it through your sleeve." },
        { who: 'mage', mood: 'worried', friends: { hero: 'bow' }, cueWord: 'let go', text: "Those other swords... were they all doing this before somebody let go?" },
      ],
      choices: [
        { label: 'Grab one', sub: 'Fight the Cold Blades. +50 gold after, and one equipped piece is tempered +1 for this run',
          fight: { name: 'Swords going up', kinds: ['coldblades'] },
          after: [
            { say: "{hero} gets one by the handle. All the others stop rising.", friends: { duelist: 'alert', hero: 'recoil' }, cueWord: 'stop' },
            { who: 'duelist', mood: 'cold', friends: { archer: 'look' }, cueWord: 'turned', text: "They've turned round." },
          ],
          won: { gold: 50, fx: s => RE.temper(s),
            after: [
              { say: 'The blades drop into the grass and stay there.' },
              { who: 'duelist', mood: 'worried', text: 'Anybody cut?' },
              { who: 'archer', mood: 'neutral', text: "Just your sleeve. Stay still." },
              { say: "Tess fishes the tip of a broken blade out of his cuff.", friends: { duelist: 'recoil' }, cueWord: 'tip' },
              { who: 'duelist', mood: 'surprised', text: "That went right past my wrist." },
              { who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'steel', text: "Keep it. That's good steel." },
            ], gain: s => '+50 gold  ·  ' + s.temperGot } },
        { label: 'Wait for them to pass', sub: "{hero}'s ultimate starts the next fight full", fx: s => RE.ring(s, 'hero'),
          after: [
            { say: 'It takes a long time. Somewhere in the middle of it the sword in his hand goes still, and warm.' },
            { who: 'mage', mood: 'worried', text: 'Is it all right?' },
            { who: 'hero', mood: 'neutral', friends: { mage: 'lean' }, cueWord: 'take', text: "...I think so. Can you take it for a second? My fingers are stiff." },
            { who: 'mage', mood: 'neutral', text: "Here. I've got it." },
            { who: 'hero', mood: 'worried', text: "Both hands, Sophie." },
            { who: 'mage', mood: 'neutral', friends: { hero: 'breath' }, text: "I'm using both. It's just sitting there now." },
          ], gain: '{hero}: ultimate full next fight' },
        { label: 'Keep walking', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'knife', text: 'One of those was a bread knife.' },
            { who: 'duelist', mood: 'sad', text: 'I suppose you bring what you have.' },
          ] },
      ],
    },

    // ================================================================ act 9: inside the wound
    // ---- the quiet gets thick enough that nobody can hear anything
    noSound: {
      title: 'NO SOUND', act: 9, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', react: 'alert', friends: { hero: 'look' }, text: "...!" },
        { who: 'hero', mood: 'surprised', text: '...?' },
        { name: "SOPHIE'S NOTEBOOK", friends: { hero: 'look' }, text: "I can't hear you! Can you hear me? WRITE IT DOWN" },
        { name: "SOPHIE'S NOTEBOOK", text: "No. Which way do we go?", friends: { archer: 'look', duelist: 'lean' }, cueWord: 'way' },
        { say: "Simon takes the pencil and draws a long curling arrow. Tess points in the opposite direction." },
        { name: "SOPHIE'S NOTEBOOK", friends: { duelist: 'recoil' }, cueWord: "arrow", text: "Simon, is that an arrow or did you sign your name?" },
        { say: "{hero} looks from one to the other. Simon turns the book round." },
      ],
      choices: [
        { label: 'Go where Tess points', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [
            { say: "Tess raises a fist. As the others stop, Simon catches the back of her coat and pulls her down.", friends: { archer: 'recoil' }, cueWord: 'pulls' },
            { say: "Something big passes right over their heads. A minute later they can hear their boots again." },
            { who: 'archer', mood: 'sulking', friends: { duelist: 'duck' }, cueWord: 'sit', text: "Simon. This means stop. It doesn't mean sit down." },
            { who: 'duelist', mood: 'flustered', friends: { archer: 'look' }, cueWord: 'You', text: "I know what it means. You were right in its way." },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'sweat' }, cueWord: 'now', text: "...Thanks. You can let go now." },
          ], gain: 'Everyone: +2 Focus next fight' },
        { label: 'Go where Simon points', sub: '50/50: +90 gold, or everyone loses 8% of max HP', odds: 0.5,
          win: { fx: s => RE.gold(s, 90),
            after: [
              { say: "He points with his whole arm and sets off. Just round the bend he trips over a stone box.", friends: { duelist: 'recoil', hero: 'notice' }, cueWord: 'trips' },
              { say: "The lid comes off. The first thing they hear is the jingle of coins spilling out." },
              { who: 'hero', mood: 'surprised', friends: { duelist: 'duck' }, cueWord: 'knew', text: 'You knew that was there?' },
              { who: 'duelist', mood: 'smirk', text: '...Yes.' },
            ], gain: '+90 gold' },
          lose: { fx: s => RE.all(s, -0.08),
            after: [
              { say: "He points with his whole arm and walks straight into a wall.", friends: { duelist: 'recoil', archer: 'laugh' }, cueWord: 'wall' },
              { say: "They follow the wall for two hours." },
              { who: 'duelist', mood: 'flustered', friends: { archer: 'duck', mage: 'laugh' }, cueWord: 'laughing', text: "I heard you laughing, Tess. That's how I knew we could hear again." },
            ], gain: 'Everyone -8% max HP' } },
        { label: 'Sit down until it passes', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [
            { say: 'They pass the notebook around and play a game with dots and lines. Celestia wins every round.' },
            { who: 'healer', mood: 'teasing', text: "That's four." },
            { who: 'hero', mood: 'surprised', text: '...I heard that.' },
            { who: 'healer', mood: 'teasing', friends: { hero: 'soft' }, cueWord: 'four', text: "Still four." },
          ], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    // ---- someone else got this far
    otherCamp: {
      title: "SOMEBODY'S CAMP", act: 9, when: all5,
      get talk() {
        const L = [
          { who: 'healer', mood: 'surprised', text: "Someone's camped here." },
          { who: 'archer', mood: 'neutral', text: "A long time ago. The pit's cold, and there aren't any tracks." },
          { who: 'mage', mood: 'neutral', friends: { duelist: 'bow', healer: 'bow' }, cueWord: "cups", text: 'Their cups are still out. Five of them.' },
          { who: 'duelist', mood: 'neutral', text: "...I was hoping you wouldn't count them out loud." },
          { who: 'mage', mood: 'worried', text: "Sorry. I kept hoping there'd be a sixth." },
          { who: 'duelist', mood: 'worried', friends: { mage: 'soft' }, text: "I know. I checked too." },
        ];
        if (Bank.story.a2GreyNote) L.push(
          { say: "Simon lifts a flat stone by the fire pit, then another.", friends: { duelist: 'lean', mage: 'look' }, cueWord: 'stone' },
          { who: 'mage', mood: 'worried', text: "You think it's the same five? The ones who said they'd be back by dark?" },
          { who: 'duelist', mood: 'worried', text: "If it is, they might've left another note." },
          { say: "Sophie helps him look. When they run out of stones she goes round and checks them all again." });
        return L;
      },
      choices: [
        { label: 'Sleep here', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { who: 'mage', mood: 'worried', text: "Do you think they'd mind if we used their blankets?" },
            { who: 'healer', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'mine', text: "I'd want someone to use mine. Take the blue one. It's the thickest." },
            { who: 'mage', mood: 'worried', text: 'Where are you sleeping?' },
            { who: 'healer', mood: 'smile', friends: { mage: 'soft' }, cueWord: 'here', text: "Right here. That all right?" },
            { say: 'Sophie pulls a corner of the blue blanket over Celestia. In the morning she folds it three times before she likes how it looks.' },
          ], gain: 'Everyone heals 30% of max HP' },
        { label: 'Look through their packs', sub: 'Something rare. Everyone loses 20% of max HP', fx: s => { RE.rare(s); RE.all(s, -0.2); },
          after: [
            { who: 'archer', mood: 'neutral', text: "There's something heavy in this shirt." },
            { who: 'archer', mood: 'neutral', text: "Feels like I'm going through somebody's laundry." },
            { say: "She starts to unwrap it, then stops." },
            { who: 'healer', mood: 'sad', friends: { archer: 'nod' }, cueWord: 'shirt', text: "Here. I'll fold it back up. Leave them the shirt." },
            { say: "Tess takes what was inside. Celestia puts the shirt back at the top of the pack." },
            { say: 'After that nobody wants to sleep there. They walk all night instead.' },
          ], gain: s => s.rareGot + '  ·  Everyone -20% max HP' },
        { label: 'Wash the cups', sub: 'Sophie and Celestia: bond +3', fx: s => RE.bond(s, 'mage', 'healer', 3),
          after: [
            { say: 'Celestia washes and Sophie dries. They put all five back where they were.' },
            { who: 'mage', mood: 'flustered', text: 'That one was already chipped.' },
            { who: 'healer', mood: 'amused', friends: { mage: 'duck' }, cueWord: 'drop', text: "I saw you drop it." },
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
        { who: 'mage', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: "walk", text: '{hero}, walk over there. Now stop.' },
        { who: 'archer', mood: 'surprised', friends: { mage: 'look', hero: 'look' }, cueWord: "stopped", text: '...It stopped.' },
        { who: 'hero', mood: 'neutral', text: "What if I go back?" },
        { say: "The ember doubles back. Tess takes a step to the side to let it through." },
        { who: 'mage', mood: 'surprised', text: 'See?' },
      ],
      choices: [
        { label: 'Hold out a hand', sub: "{hero} loses 60 HP. +25 embers, and {hero}'s ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 60); RE.embers(s, 25); RE.ring(s, 'hero'); },
          after: [
            { say: "It lands in his palm. His fingers curl around it before he can stop them.", friends: { mage: 'alert' }, cueWord: 'curl' },
            { who: 'mage', mood: 'worried', friends: { hero: 'look' }, cueWord: 'burning', text: "It's burning you!" },
            { who: 'hero', mood: 'neutral', text: "A bit. If it gets any worse I'll let go. I promise." },
            { who: 'mage', mood: 'worried', text: "Can you, though? Open your hand a little." },
            { who: 'hero', mood: 'worried', text: "I... can you help me with this finger?" },
            { who: 'mage', mood: 'determined', text: 'Here. Slowly.' },
            { who: 'hero', mood: 'neutral', friends: { mage: 'breath' }, cueWord: 'barely', text: "There. It's barely touching me now." },
            { say: 'After a minute it goes back up to the others. Sophie keeps hold of his hand all the way up the hill.' },
          ], gain: '+25 embers  ·  {hero}: ultimate full next fight  ·  {hero} -60 HP' },
        { label: "Offer it Celestia's lantern", sub: "Celestia's ultimate starts the next fight full", fx: s => RE.ring(s, 'healer'),
          after: [
            { who: 'healer', mood: 'smile', friends: { mage: 'soft' }, cueWord: 'room', text: "Come on, then. There's room." },
            { say: 'It looks at the lantern from every side before it goes in. It rides with them as far as the next rise, then climbs out and goes its own way.' },
          ], gain: 'Celestia: ultimate full next fight' },
        { label: 'Let it be', sub: none,
          after: [
            { who: 'archer', mood: 'neutral', text: "Don't look back at it. It'll keep coming." },
            { who: 'mage', mood: 'neutral', friends: { archer: 'look' }, cueWord: 'you', text: "I'm checking on you. You're back there too." },
            { say: 'She looks back twice.' },
          ] },
      ],
    },

    // ---- a small one: Tess finds something she lost years ago
    lostGlove: {
      title: 'THE GLOVE', act: 9, when: all5,
      talk: [
        { who: 'archer', mood: 'surprised', text: "That's my glove." },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: "wearing", text: "You're wearing your gloves." },
        { who: 'archer', mood: 'worried', friends: { duelist: 'lean' }, text: 'The old pair. I lost one off the ridge when I was nine. Look at the thumb. I sewed that.' },
        { who: 'duelist', mood: 'surprised', text: "That little thing fit you when you were nine? Let me see." },
        { say: "Simon reaches for the glove. Tess draws it back against her coat.", friends: { duelist: 'duck' }, cueWord: 'back' },
        { who: 'duelist', mood: 'neutral', text: "Sorry. I should've asked." },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'nod' }, cueWord: 'thumb', text: "It's all right. Just mind the thumb." },
      ],
      choices: [
        { label: 'Look for what else fell up', sub: '+2 materials for the Forge, +40 gold. Tess and Simon lose 40 HP', fx: s => { RE.parts(s, 2); RE.gold(s, 40); RE.hurt(s, 'archer', 40); RE.hurt(s, 'duelist', 40); },
          after: [
            { say: 'There are hats, a great many arrows, and a whole kite. Tess and Simon climb around in it until dark.' },
            { who: 'duelist', mood: 'laughing', friends: { archer: 'look' }, cueWord: 'leg', text: 'Someone lost a wooden leg!' },
            { who: 'archer', mood: 'laughing', text: 'How do you lose a leg off a ridge?' },
          ], gain: '+2 materials for the Forge  ·  +40 gold  ·  Tess and Simon -40 HP' },
        { label: 'Give her a minute', sub: 'Tess starts the next fight with 3 more Focus. Tess and Simon: bond +2', fx: s => { focus(s, 'archer', 3); RE.bond(s, 'archer', 'duelist', 2); },
          after: [
            { say: "She tries it on. It only goes over three of her fingers." },
            { who: 'duelist', mood: 'neutral', text: "You tied a knot after every stitch." },
            { who: 'archer', mood: 'neutral', text: "I was nine. I didn't know how to finish it." },
            { who: 'duelist', mood: 'smirk', friends: { archer: 'soft' }, cueWord: 'held', text: "It's held up better than mine. Will you show me how you did it?" },
            { who: 'archer', mood: 'neutral', text: "I thought you were making fun of me." },
            { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'mine', text: "I was. Then I had a look at mine." },
            { say: "Simon holds up his glove. His thumb sticks all the way through." },
            { who: 'archer', mood: 'grin', friends: { duelist: 'soft' }, cueWord: 'tonight', text: "Give it here. I'll show you tonight." },
            { say: "She tucks both gloves into her belt and walks in front for the rest of the day." },
          ], gain: 'Tess: +3 Focus next fight  ·  Tess and Simon: bond +2' },
      ],
    },
  });
  // the smith's children live by a village road: not up here
  if (ROAD_EVENTS.smithKids) { const w = ROAD_EVENTS.smithKids.when; ROAD_EVENTS.smithKids.when = s => (s.act || 1) <= 6 && w(s); }
})();
