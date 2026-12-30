'use strict';
// ELEVEN MORE STOPS ON THE LAST CROSSING (2026-12-29): the user asked for more road events in area 6, which had six where the
// other areas have twelve to thirty-three. Four at sea, four on the beach, three in the dunes. Same shape as js/area6-events.js.
// Every one starts from something in front of them (a hat, a map with jam on it, eight sets of footprints), two people carry it,
// and both choices finish it. Nothing here touches the button, the man over the hill, or the bench at the top.
(() => {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const sis = (text, mood = 'happy', friends) => ({ name: 'HIS SISTER', mood, text, friends });
  const rival = (text, mood = 'quiet', friends) => ({ who: 'rival', mood, text, friends });
  const by = name => text => ({ name, text });
  const both = s => !s.sisAway && !s.rivalAway;
  const rest = n => ({ sub: 'Everyone recovers ' + n + '% HP', fx: s => RE.all(s, n / 100), gain: 'Everyone recovers ' + n + '% HP' });
  const bonds = (a, b, A, B) => ({ sub: A + ' and ' + B + ' gain 3 bond points', fx: s => RE.bond(s, a, b, 3), gain: A + ' and ' + B + ' gain 3 bond points' });
  // materials, by the names the pack shows; cost: what they pay for it in HP (0.05: a twentieth of everyone's)
  const mats = (M, cost = 0) => {
    const L = Object.keys(M).map(id => '+' + M[id] + ' ' + ITEMS[id].name).join(', '), hp = cost ? 'Everyone loses ' + Math.round(cost * 100) + '% HP. ' : '';
    return { sub: hp + L, fx: s => { if (cost) RE.all(s, -cost); for (const id in M) RE.mat(s, id, M[id]); }, gain: hp + L };
  };
  const pays = (n, cost = 0) => { const hp = cost ? 'Everyone loses ' + Math.round(cost * 100) + '% HP. ' : ''; return { sub: hp + '+' + n + ' gold', fx: s => { if (cost) RE.all(s, -cost); RE.gold(s, n); }, gain: hp + '+' + n + ' gold' }; };

  // ---------------------------------------------------------------- act 16: the crossing
  const bald = by('A BALD MAN'), wife = by('A WOMAN WITH A MAP'), man = by('HER HUSBAND'), boy = by('A BOY'), rope = by('A WOMAN WITH A ROPE');
  Object.assign(ROAD_EVENTS, {
    haroldHat: {
      title: "THAT'S MY HAT", act: 16, when: s => RE.has(s, 'duelist') && RE.has(s, 'archer') && !!Bank.story['cut.a5Stars'],
      talk: [
        { say: 'A rowing boat pulls in close. The man in it is bald and very sunburnt, and he\'s staring at the hat on the bench next to Simon.' },
        bald("Excuse me. I think that's mine."),
        { who: 'duelist', mood: 'surprised', text: "It can't be. I found it in the sea." },
        bald("That's where I lost it. Does it say Harold inside?"),
        { say: 'Simon turns the hat over. Tess leans in to look.' },
        { who: 'archer', mood: 'grin', text: "Does it say Harold?", friends: { duelist: 'duck' } },
        { who: 'duelist', mood: 'flustered', text: "It does say Harold." },
      ],
      choices: [
        { label: 'Give Harold his hat', ...pays(45), after: [
          bald("My wife sews them in for me. That's the fifth one I've lost."),
          { who: 'archer', mood: 'surprised', text: "How do you lose five hats?" },
          bald("I look over the side a lot."),
          { say: 'He pays Simon for looking after it, then leans right out to shake his hand.' },
          { who: 'duelist', mood: 'worried', text: "Sir! Your hat!", friends: { archer: 'laugh' } },
        ] },
        { label: 'Ask if he would swap', ...bonds('archer', 'duelist', 'Tess', 'Simon'), after: [
          { who: 'duelist', mood: 'flustered', text: "Would you take something else for it? I've got used to it." },
          { say: "Tess unwinds her spare scarf and ties it round the man's head, with the knot at the back." },
          bald("Oh, that's much better! That can't blow off."),
          { who: 'duelist', mood: 'smirk', text: "You like the hat." },
          { who: 'archer', mood: 'neutral', text: "It keeps the sun off you. You moan when you burn." },
          { who: 'duelist', mood: 'neutral', text: "Tess." },
          { who: 'archer', mood: 'grin', text: "I like the hat." },
        ] },
      ],
    },
    whoseMap: {
      title: 'THAT\'S NOT AN ISLAND', act: 16, when: s => RE.has(s, 'archer'),
      talk: [
        { say: 'Two people in a dinghy are holding a map up between them, one corner each. The dinghy is drifting backward.' },
        wife("That's the island. We go round it."),
        man("That's jam."),
        wife("You said it was an island on Tuesday!"),
        man("I hadn't tried it on Tuesday."),
        { who: 'archer', mood: 'neutral', text: "Can I have a look?", friends: { hero: 'lean' } },
      ],
      choices: [
        { label: 'Have Tess draw a new map', ...mats({ holedStone: 1 }), after: [
          { who: 'archer', mood: 'neutral', text: "You're here. Keep the lights on your left, all the way to the beach." },
          man("And what's this bit?"),
          { who: 'archer', mood: 'grin', text: "That's my thumb. Ignore that." },
          { say: "The woman pays with the stone she'd been holding the old map down with. There's a hole right through the middle." },
          { who: 'archer', mood: 'neutral', text: "Won't you need it?" },
          wife("No, he can sit on this one."),
        ] },
        { label: 'Tie them on behind', ...pays(60, 0.05), after: [
          { say: 'Two boats are a lot heavier than one. After half an hour Ash looks round.' },
          { who: 'hero', mood: 'deadpan', text: "Are you two rowing back there?" },
          wife("He is."),
          man("I thought you were."),
          { who: 'archer', mood: 'laughing', text: "They've got their feet up! She's having a sandwich!", friends: { hero: 'bow' } },
        ] },
      ],
    },
    oneOar: {
      title: 'GOING ROUND', act: 16, when: s => RE.has(s, 'healer'),
      talk: [
        { say: "A boy in a very small boat goes past with one oar. A minute later he goes past again." },
        { who: 'healer', mood: 'neutral', text: "Are you all right, love? Where are you going?" },
        boy("That way."),
        { say: "He points. By the time he's finished, he's pointing at Ash." },
        { who: 'hero', mood: 'half', text: "That's me." },
        boy("I mean over there. My mum's on the green boat. She keeps waving at me."),
      ],
      choices: [
        { label: 'Tow him over to his mum', ...rest(20), after: [
          { who: 'healer', mood: 'amused', text: "She isn't waving, love. She's shouting." },
          boy("What's she shouting?"),
          { who: 'healer', mood: 'smile', text: "Let's get a bit closer and find out." },
          { say: "It's his name, all four parts of it. She stops when she sees him, and then there's cake for everybody." },
          boy("Told you she was waving."),
        ] },
        { label: 'Give him one of our oars', sub: "Celestia's ultimate starts the next fight full", blocked: s => (((s.party || []).find(p => p.kind === 'healer') || {}).od >= OD_MAX ? 'Ultimate already ready' : ''),
          fx: s => RE.ring(s, 'healer'), gain: "Celestia's ultimate starts the next fight full", after: [
          { who: 'hero', mood: 'worried', text: "How are we going to row with three?" },
          { who: 'healer', mood: 'teasing', text: "In a circle, I should think." },
          { say: 'The boy gets both oars in the water, screws his eyes shut and pulls. He goes straight past his mother.' },
          { who: 'healer', mood: 'surprised', text: "Open your eyes! Pull left! LEFT!", friends: { hero: 'recoil' } },
          { say: 'He hits the green boat square in the middle, and everyone on it cheers.' },
        ] },
      ],
    },
    holdThis: {
      title: 'HOLD THIS', act: 16, when: both,
      talk: [
        { say: "A boat bumps alongside. A woman with a rope in her teeth leans over and puts a baby in the rival's arms." },
        rival("Wait. I've never held one of these.", 'surprised'),
        rope("You're doing it now. Two minutes. My sail's stuck."),
        sis("Hold his head up.", 'teasing'),
        rival("His head's fine. He keeps looking at me.", 'annoyed'),
        { who: 'hero', mood: 'smirk', text: "What did you say to him?" },
      ],
      choices: [
        { label: 'Take a turn holding him', ...rest(25), after: [
          { say: "The baby gets a good grip on Ash's scarf and puts the end of it in his mouth." },
          { who: 'hero', mood: 'worried', text: "Don't eat that. It's been in a swamp." },
          sis("You used to do that to mine.", 'teasing', { hero: 'look' }),
          { who: 'hero', mood: 'half', text: "I did not." },
          sis("There's still a hole in it. Look, that's you.", 'laugh', { hero: 'bow' }),
        ] },
        { label: 'Help her with the sail', ...mats({ netCork: 2, raceRibbon: 1 }), after: [
          { say: "It takes all of them and a boathook. When they get back, the rival hasn't moved." },
          rope("Thank you! I'll have him back now."),
          rival("He's asleep. Keep your voice down.", 'serious'),
          rope("Well, I've got to get going."),
          rival("Can you get going in a minute?", 'quiet', { hero: 'soft' }),
        ] },
      ],
    },
  });

  // ---------------------------------------------------------------- act 17: the last beach
  const girl = by('A GIRL IN A BUCKET'), old = by('AN OLD WOMAN');
  Object.assign(ROAD_EVENTS, {
    castle: {
      title: 'BEFORE THE TIDE', act: 17, when: s => both(s) && RE.has(s, 'mage'),
      talk: [
        { say: 'Three children are building a sandcastle much too close to the water. One of them is wearing the bucket.' },
        { who: 'mage', mood: 'happy', text: "This is wonderful! What's this room for?" },
        girl("That's the dungeon. The sea's coming to get us."),
        { who: 'mage', mood: 'worried', text: "When?" },
        girl("In about ten minutes."),
        { who: 'hero', mood: 'determined', text: "How high's the wall?", friends: { mage: 'look' } },
      ],
      choices: [
        { label: 'Dig them a moat', ...mats({ motherPearl: 1 }, 0.1), after: [
          { say: "In ten minutes there's a moat, a second wall, and a moat round that." },
          rival("It's coming over on the left!", 'serious', { hero: 'look' }),
          { who: 'hero', mood: 'determined', text: "More sand! Sophie, freeze it!" },
          { who: 'mage', mood: 'flustered', text: "Is that allowed?" },
          girl("YES!"),
          { say: 'The sea goes round. The girl takes a shell off the tallest tower and gives it to Sophie.' },
        ] },
        { label: 'Sit down and watch it go', ...rest(20), after: [
          sis("You always jumped on yours before the sea got to it.", 'teasing'),
          { who: 'hero', mood: 'half', text: "That's so the sea couldn't." },
          { say: 'A wave takes the front wall. The children scream, and then they jump on what\'s left.' },
          sis("See? It's more fun when you do it yourself.", 'laugh', { hero: 'soft' }),
        ] },
      ],
    },
    theQueue: {
      title: 'AFTER YOU', act: 17, when: s => RE.has(s, 'healer'),
      talk: [
        { say: "There's a queue for the gate. The old woman at the very front keeps letting people past." },
        old("After you. No, go on, after you."),
        { who: 'healer', mood: 'neutral', text: "You were at the front when we came down the beach." },
        old("I'm just doing up my shoe."),
        { who: 'hero', mood: 'half', text: "You're not wearing any shoes.", friends: { healer: 'look' } },
        old("Well, no. Not yet."),
      ],
      choices: [
        { label: "Ask who's waiting for her", ...rest(30), after: [
          old("My sister. I haven't seen her since I was twenty."),
          { who: 'healer', mood: 'worried', text: "Do you think she won't come?" },
          old("Oh, she'll come. She was nineteen. Look at the state of me."),
          { who: 'healer', mood: 'neutral', text: "Did she tease you a lot?" },
          old("All day long."),
          { who: 'healer', mood: 'teasing', text: "Then she's going to be so pleased." },
          { say: "The old woman laughs until she has to hold on to Celestia's arm. The next time the queue moves, she goes with it." },
        ] },
        { label: 'Keep her company for a while', ...bonds('hero', 'healer', '{hero}', 'Celestia'), after: [
          { say: 'She has a pack of cards in her sleeve. They sit down in the sand and play three hands, and she wins all of them.' },
          { who: 'hero', mood: 'deadpan', text: "Did she just take a card out from under her foot?" },
          { who: 'healer', mood: 'amused', text: "Yes. She did it last time as well." },
          old("My sister taught me that. She always won."),
          { who: 'healer', mood: 'smile', text: "When did you last play her?" },
          old("Fifty years ago. I've been practicing."),
          { say: 'She puts the cards back up her sleeve and gets in the queue.' },
        ] },
      ],
    },
    bandstand: {
      title: 'SOMEBODY PLAY SOMETHING', act: 17, when: s => RE.all5(s) && !s.sisAway,
      talk: [
        { say: "There's a bandstand at the top of the beach. The instruments are all there. The band isn't. The whole queue is looking at it." },
        { who: 'duelist', mood: 'neutral', text: "Can anybody play the trumpet?" },
        { who: 'archer', mood: 'neutral', text: "Can you?" },
        { who: 'duelist', mood: 'smirk', text: "I can hold one very well." },
        sis("I want the drum!", 'happy'),
        { who: 'hero', mood: 'worried', text: "Nobody give her the drum." },
      ],
      choices: [
        { label: 'Everybody play', sub: 'Skills and ultimates deal 15% more in the next fight', fx: s => RE.next(s, 'all', { skillMul: 1.15 }), gain: 'Skills and ultimates deal 15% more in the next fight', after: [
          { say: "It's a march when they start. A minute later it's three marches." },
          { who: 'mage', mood: 'worried', text: "Which one are we on?" },
          { who: 'healer', mood: 'amused', text: "I'm following Simon. Stop when he stops." },
          { who: 'duelist', mood: 'surprised', text: "I stopped ages ago!", friends: { healer: 'laugh' } },
          { say: 'The queue is dancing anyway.' },
        ] },
        { label: 'Give her the drum', ...pays(45), after: [
          { say: 'She hits it once. Every gull on the beach takes off.' },
          sis("I love it.", 'happy', { hero: 'recoil' }),
          by('A MAN IN THE QUEUE')("How much to make it stop?"),
          { who: 'archer', mood: 'cocky', text: "Forty-five." },
        ] },
      ],
    },
    oneTooMany: {
      title: 'ONE TOO MANY', act: 17, when: s => RE.all5(s) && both(s),
      talk: [
        { say: 'Tess has stopped. She\'s looking back at their footprints.' },
        { who: 'archer', mood: 'neutral', text: "How many of us are there?" },
        { who: 'duelist', mood: 'neutral', text: "Seven. Why?" },
        { who: 'archer', mood: 'worried', text: "There's eight sets." },
        { who: 'mage', mood: 'worried', text: "Couldn't somebody have come this way before us?" },
        { who: 'archer', mood: 'worried', text: "They stop right behind Simon." },
        { who: 'duelist', mood: 'worried', text: "How far behind?", friends: { mage: 'recoil' } },
      ],
      choices: [
        { label: 'Turn round', sub: 'Fight what\'s there. +70 gold after', fight: { name: 'The Unseen', kinds: ['unseen'], scale: { hp: 8.6, str: 2.8 } },
          after: [
            { who: 'archer', mood: 'determined', text: "Simon, get down!" },
            { say: 'He drops flat. Something goes over him, and the back of his collar comes off.' },
          ],
          won: { gold: 70, gain: '+70 gold', after: [
            { who: 'archer', mood: 'neutral', text: "There. Seven." },
            { who: 'duelist', mood: 'worried', text: "Count them again." },
            { who: 'archer', mood: 'grin', text: "Seven, Simon." },
            { who: 'duelist', mood: 'flustered', text: "I'm walking in the middle from now on.", friends: { archer: 'laugh' } },
          ] },
        },
        { label: 'Walk in the sea', ...rest(10), after: [
          { say: 'They go along with the waves over their feet. After a while Tess looks back again.' },
          { who: 'archer', mood: 'neutral', text: "There's no prints at all now." },
          { who: 'duelist', mood: 'worried', text: "That's worse! Now we can't count him!" },
          { who: 'mage', mood: 'flustered', text: "Can everyone please hold hands?" },
        ] },
      ],
    },
  });

  // ---------------------------------------------------------------- act 18: the dunes
  const oldman = by('AN OLD MAN');
  Object.assign(ROAD_EVENTS, {
    pathNest: {
      title: 'RIGHT IN THE PATH', act: 18, when: s => RE.has(s, 'archer') && RE.has(s, 'mage'),
      talk: [
        { say: 'A small brown bird runs out in front of them, dragging one wing.' },
        { who: 'mage', mood: 'worried', text: "Oh no, she's hurt!" },
        { who: 'archer', mood: 'neutral', text: "She isn't. Look behind you. Mind your feet." },
        { say: 'There are four eggs in the middle of the path.' },
        { who: 'mage', mood: 'surprised', text: "She's pretending?", friends: { hero: 'look' } },
        { who: 'archer', mood: 'grin', text: "She wants us to chase her. She's very good." },
      ],
      choices: [
        { label: 'Move the path round the nest', ...mats({ larkFeather: 2 }), after: [
          { say: 'They lift six planks and lay them again in a bend. The bird drags her wing up and down the whole time.' },
          { who: 'mage', mood: 'flustered', text: "We're nearly done! You can stop!" },
          { who: 'archer', mood: 'neutral', text: "She won't. She's got two feathers stuck in the sand from doing that." },
          { who: 'mage', mood: 'happy', text: "May we have them?" },
          { say: 'The bird sits down on her eggs and watches them go.' },
        ] },
        { label: 'Fall for it', ...rest(20), after: [
          { who: 'mage', mood: 'determined', text: "Oh no! Your poor wing!" },
          { who: 'archer', mood: 'cocky', text: "What a shame. We'll have to eat her." },
          { who: 'mage', mood: 'flustered', text: "Tess! She can hear you!", friends: { archer: 'laugh' } },
          { say: "They follow her a long way round the eggs. Then she gets up, shakes herself and flies back, and both wings work fine." },
        ] },
      ],
    },
    onePlank: {
      title: 'THREE TO GO', act: 18,
      talk: [
        { say: "An old man is laying planks up the side of the dune, one step at a time. There are three left on his cart." },
        oldman("Mind the next one. It isn't there yet."),
        { who: 'hero', mood: 'surprised', text: "Did you build all of these?" },
        oldman("My wife's got bad knees. She said she'd come up if there were steps."),
        { who: 'hero', mood: 'half', text: "What if there weren't?" },
        oldman("I'd have to carry her. Have you met my wife?"),
      ],
      choices: [
        { label: 'Carry the last three up', sub: 'Everyone loses 10% HP. One equipped piece is tempered +1 for this run', fx: s => { RE.all(s, -0.1); RE.temper(s); }, gain: s => s.temperGot, after: [
          { say: "They're heavier than they look. He knocks in the last nail and stands on it twice." },
          oldman("That's her done. Give me that, it's blunt."),
          { say: 'He gets a file out of his apron, and fixes that as well.' },
          { who: 'hero', mood: 'neutral', text: "How many steps is it, all the way up?" },
          oldman("Three hundred and twelve. Don't you dare tell her."),
        ] },
        { label: 'Stop for tea with him', ...rest(25), after: [
          { who: 'hero', mood: 'surprised', text: "How much sugar's in this?" },
          oldman("Four. That's how she has it."),
          { who: 'hero', mood: 'neutral', text: "Is this her cup?" },
          oldman("She's not coming till Thursday. Drink up, I can't stand the stuff."),
        ] },
      ],
    },
    kiteBackSoon: {
      title: 'BACK SOON', act: 18, when: s => RE.all5(s),
      talk: [
        { say: "There's a big red kite tied to a post, with a note pinned to the string." },
        { who: 'mage', mood: 'neutral', text: "It says, 'Back soon. It pulls.'" },
        { who: 'duelist', mood: 'smirk', text: "How hard can a kite pull?" },
        { say: 'Simon unties it. He goes up about four feet and stays there.' },
        { who: 'duelist', mood: 'surprised', text: "Sophie?", friends: { mage: 'recoil' } },
      ],
      choices: [
        { label: 'Grab his legs', ...bonds('mage', 'duelist', 'Sophie', 'Simon'), after: [
          { say: "Now they're both about four feet up." },
          { who: 'mage', mood: 'flustered', text: "This hasn't helped!" },
          { who: 'duelist', mood: 'neutral', text: "It's better company, though." },
          { say: 'Celestia gets hold of Sophie, Tess gets hold of Celestia, and they all sit down at once.' },
          { who: 'mage', mood: 'giggle', text: "Can we do it again?", friends: { duelist: 'laugh' } },
        ] },
        { label: 'Ask him what he can see', sub: 'The ? stops on this map show what they are', need: s => RE.unknowns(s), needSay: 'No ? stops left on this map', fx: s => RE.reveal(s), gain: 'The ? stops on this map show what they are', after: [
          { who: 'hero', mood: 'neutral', text: "What's up ahead?" },
          { who: 'duelist', mood: 'neutral', text: "Everything! Give me a minute!" },
          { who: 'archer', mood: 'grin', text: "Have you got a minute?" },
          { who: 'duelist', mood: 'worried', text: "My arms say no!" },
          { say: 'He shouts it all down in one breath, lets go and lands in a bush.' },
        ] },
      ],
    },
  });
})();
