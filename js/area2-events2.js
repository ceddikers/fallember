'use strict';
// AREA 2: SIX MORE ROAD EVENTS (2026-12-10, the user: "make some Ash area specific boons and events"). Two for each act,
// written after the Gleaner and the Rod Bearer were built, in the style of js/area2-events.js (plan 20; plan 14
// sections 11 and 12). Act 4 the Ash Flats, act 5 the Storm Ridge, act 6 the Ember Hills.
// Kept to what the engine does now: no stop is skipped, nothing joins the party.

(function () {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const has = k => typeof KITS !== 'undefined' && !!KITS[k];
  // a part if the game has it, else a random material
  const part = (s, id, n = 1) => { if (typeof ITEMS !== 'undefined' && ITEMS[id]) RE.mat(s, id, n); else RE.parts(s, n); };
  const partName = (id, alt) => (typeof ITEMS !== 'undefined' && ITEMS[id] ? ITEMS[id].name : alt);

  Object.assign(ROAD_EVENTS, {
    // ================================================================ act 4: the Ash Flats
    // ---- the ash people: a Gleaner's spilled basket
    spilledBasket: {
      title: 'THE SPILLED BASKET', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: "Wait, there's a little one. It's like half the size of the others." },
        { who: 'healer', mood: 'worried', text: "It dropped its basket. And that mask's way too big for it." },
        { who: 'mage', mood: 'worried', text: 'How does it even see?' },
        { who: 'hero', mood: 'neutral', text: 'It can see fine. It keeps looking at my sword.' },
        { who: 'mage', mood: 'worried', text: '...Why?' },
        { who: 'duelist', mood: 'cold', text: "There's a big one too, over the rise. I can see the pole." },
      ],
      choices: [
        { label: 'Help it pick them up', sub: "Celestia loses 30 HP. {hero}'s ultimate starts the next fight full", fx: s => { RE.hurt(s, 'healer', 30); RE.ring(s, 'hero'); },
          after: [
            { who: 'healer', mood: 'hurt', text: "Ow, ow! Sophie, can I borrow your pencil? The long one." },
            { say: 'When the basket is full again, the little one holds out one last ember in its tongs. It touches it to {hero}\'s sword, then walks off without looking back.' },
            { who: 'hero', mood: 'surprised', text: "Feel that, Sophie. Just here, by the handle." },
          ], gain: "{hero}: ultimate full next fight  ·  Celestia -30 HP" },
        { label: 'Take the basket', sub: 'Fight the little one and the big one. +40 gold and +1 ' + partName('burntCloth', 'material') + ' after',
          fight: { name: 'The spilled basket', kinds: has('gleaner') ? ['ashwalker', 'gleaner'] : ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'duelist', mood: 'cold', text: 'Here comes the big one.' },
            { who: 'mage', mood: 'worried', text: 'Are you sure about this?' },
            { who: 'hero', mood: 'neutral', text: "No. Simon, how close is the big one?" },
          ],
          won: { gold: 40, fx: s => part(s, 'burntCloth'),
            after: [
              { say: 'The basket is mostly ash by now. There are a few coins at the bottom, all burnt black.' },
              { who: 'mage', mood: 'sad', text: 'It was only picking them up.' },
            ], gain: '+40 gold  ·  +1 ' + partName('burntCloth', 'material') } },
        { label: 'Leave it alone', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'healer', mood: 'neutral', text: 'Let\'s go around. Give it room.' },
            { say: 'It watches them go the whole way to the next hill. Mostly it watches the sword.' },
          ] },
      ],
    },

    // ---- a party moment: an ash wind on the flats
    ashWind: {
      title: 'THE ASH WIND', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'worried', text: "Wind's coming." },
        { who: 'healer', mood: 'stern', text: 'How long?' },
        { who: 'archer', mood: 'worried', text: 'A minute. Less. Look at it.' },
        { who: 'healer', mood: 'stern', text: 'Everyone behind that chimney, and cover your mouths.' },
        { who: 'mage', mood: 'worried', text: "There was a whole house here. The door's just lying in the ash." },
        { who: 'hero', mood: 'neutral', text: "Bet there's a cellar under that." },
      ],
      choices: [
        { label: 'Wait it out behind the chimney', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [
            { say: 'They sit with their backs to the bricks for about an hour. Tess falls asleep and nobody wakes her.' },
            { who: 'healer', mood: 'smile', text: "Tess. It's stopped." },
            { who: 'archer', mood: 'tired', text: "I wasn't asleep." },
            { who: 'healer', mood: 'neutral', text: "You asked me to tell your mother you'd be up in a minute." },
          ], gain: 'Everyone heals 15% of max HP' },
        { label: 'Walk through it', sub: 'Everyone loses 10% of max HP. +2 materials', fx: s => { RE.all(s, -0.1); RE.parts(s, 2); },
          after: [
            { who: 'hero', mood: 'hurt', text: "I can't see my own feet." },
            { say: 'Halfway across, Simon walks into a cart buried up to its wheels. There\'s still a crate of tools in the back.' },
            { who: 'duelist', mood: 'hurt', text: "...Found a cart. Could somebody find me a clean rag? My nose is bleeding." },
          ], gain: '+2 materials  ·  Everyone -10% HP' },
        { label: 'Open the cellar', sub: '50/50: +1 potion and +20 gold, or {hero} falls in and loses 40 HP', odds: 0.5,
          win: { fx: s => { RE.bottle('potion', 1); RE.gold(s, 20); },
            after: [
              { who: 'hero', mood: 'smirk', text: 'Told you. Stairs and everything.' },
              { say: 'Most of the jars down there broke a long time ago. One potion didn\'t, and there\'s a purse on a hook by the stairs.' },
            ], gain: '+1 potion  ·  +20 gold' },
          lose: { fx: s => RE.hurt(s, 'hero', 40),
            after: [
              { say: 'The stairs are gone. He finds that out the hard way.' },
              { who: 'hero', mood: 'hurt', text: "I'm okay! There's nothing down here, by the way." },
              { who: 'mage', mood: 'worried', text: "We're getting a rope! Can you keep talking till I get back? I can't see you down there!" },
            ], gain: '{hero} -40 HP' } },
      ],
    },

    // ================================================================ act 5: the Storm Ridge
    // ---- a visitor: a Rod Bearer sitting out the storm
    rodTrader: {
      title: 'THE ONE WITH THE RODS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "Someone's under that ledge. It's got a whole fan of rods on its back." },
        { name: 'THE ROD BEARER', text: "You're walking around up here with an iron sword. In this weather." },
        { who: 'hero', mood: 'neutral', text: "It's not iron. And I haven't been hit yet." },
        { name: 'THE ROD BEARER', text: "Yet. I sell what I catch. Thirty for a bolt in a bottle, and I don't haggle." },
        { who: 'mage', mood: 'surprised', text: 'You catch lightning?' },
        { name: 'THE ROD BEARER', text: 'Three or four a night.' },
        { who: 'mage', mood: 'happy', text: "Could I watch you do one? I can stay up." },
        { name: 'THE ROD BEARER', text: 'Rods first, then the bottle. Twenty if you just want the storm kept off your camp.' },
      ],
      choices: [
        { label: 'Buy a bolt', sub: '-30 gold. +1 ' + partName('caughtBolt', 'material') + '. Sophie starts the next fight with 2 more Focus', need: s => s.gold >= 30,
          fx: s => { RE.gold(s, -30); part(s, 'caughtBolt'); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'mage', mood: 'happy', text: "It's moving! The light's going round and round in there!" },
            { name: 'THE ROD BEARER', text: "Don't shake it." },
            { say: 'She doesn\'t shake it. She looks at it every few minutes for the rest of the day.' },
          ], gain: '+1 ' + partName('caughtBolt', 'material') + '  ·  Sophie: +2 Focus next fight' },
        { label: 'Pay it to keep the storm off your camp', sub: '-20 gold. Everyone heals 25% of max HP', need: s => s.gold >= 20,
          fx: s => { RE.gold(s, -20); RE.all(s, 0.25); },
          after: [
            { say: 'That night it plants three rods around their camp and sits on a rock with its back to the fire. The lightning hits the rods and nothing else.' },
            { who: 'healer', mood: 'smile', text: "That's the first night I've really slept up here." },
            { who: 'duelist', mood: 'tired', text: "I didn't. One of those rods was right by my head." },
            { who: 'hero', mood: 'neutral', text: "Why didn't you wake me? We could've traded." },
            { who: 'duelist', mood: 'neutral', text: "You looked so happy." },
          ], gain: 'Everyone heals 25% of max HP' },
        { label: 'Take its rods', sub: 'Fight it and a kite. +40 gold and +1 ' + partName('copperWire', 'material') + ' after',
          fight: { name: 'The one with the rods', kinds: has('rodbearer') ? ['rodbearer', 'kite'] : ['kite', 'kite'] },
          after: [
            { name: 'THE ROD BEARER', text: 'Fine. Stand right there.' },
            { who: 'archer', mood: 'worried', text: "Why's it pointing at the sky?" },
          ],
          won: { gold: 40, fx: s => part(s, 'copperWire'),
            after: [
              { say: 'Most of the rods are bent. They take the wire off its belt and a purse with forty in it.' },
              { who: 'healer', mood: 'stern', text: 'It told us its price. We could have just paid it.' },
            ], gain: '+40 gold  ·  +1 ' + partName('copperWire', 'material') } },
      ],
    },

    // ---- something left: a copper wire fence across the ridge
    copperFence: {
      title: 'THE COPPER FENCE', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: 'Somebody strung copper wire right across the path. There\'s posts and everything.' },
        { who: 'archer', mood: 'neutral', text: "It goes all the way down to that pit. That's where the lightning goes." },
        { who: 'mage', mood: 'worried', text: "So if it hits while we're climbing over..." },
        { who: 'hero', mood: 'smirk', text: 'Then we climb fast.' },
        { who: 'healer', mood: 'stern', text: 'Or we walk round it.' },
        { who: 'hero', mood: 'neutral', text: "How far's that?" },
        { who: 'archer', mood: 'neutral', text: "How much do you like walking with us?" },
      ],
      choices: [
        { label: 'Climb over it fast', sub: '50/50: everyone +1 Focus next fight, or everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.next(s, 'all', { startFocus: 1 }),
            after: [
              { say: 'The bolt hits the fence just after the last of them jumps down. They can feel it in their teeth.' },
              { who: 'archer', mood: 'laughing', text: 'Again!' },
              { who: 'healer', mood: 'stern', text: 'No.' },
            ], gain: 'Everyone: +1 Focus next fight' },
          lose: { fx: s => RE.all(s, -0.1),
            after: [
              { say: 'Sophie is still on top of the fence when it hits. It throws all of them flat.' },
              { who: 'mage', mood: 'flustered', text: 'I\'m sorry! My cloak got caught on the post!' },
              { who: 'healer', mood: 'tired', text: "You're all right, Sophie. Come here, let me see where it tore." },
            ], gain: 'Everyone -10% HP' } },
        { label: 'Cut some of the wire', sub: 'Simon loses 40 HP. +1 ' + partName('copperWire', 'material') + ', +1 material', fx: s => { RE.hurt(s, 'duelist', 40); part(s, 'copperWire'); RE.parts(s, 1); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'There was still something in it. My whole arm went numb.' },
            { who: 'hero', mood: 'neutral', text: 'You okay?' },
            { who: 'duelist', mood: 'neutral', text: "Could you carry the wire? I'd rather like to feel my fingers again." },
          ], gain: '+1 ' + partName('copperWire', 'material') + '  ·  +1 material  ·  Simon -40 HP' },
        { label: 'Walk around it', sub: 'Everyone starts the next fight with 1 less Focus', fx: s => RE.next(s, 'all', { startFocus: -1 }),
          after: [
            { say: 'The fence goes on for a long way. It\'s almost dark when they get to the end of it.' },
            { who: 'archer', mood: 'sulking', text: "Ten seconds, we'd have been over." },
            { who: 'mage', mood: 'neutral', text: "I know. Thanks for going round with me." },
          ], gain: 'Everyone: -1 Focus next fight' },
      ],
    },

    // ================================================================ act 6: the Ember Hills
    // ---- something left: rows of embers set in the hillside
    emberRows: {
      title: 'THE EMBER ROWS', act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Somebody planted embers. Look, they go in rows all the way up the hill.' },
        { who: 'healer', mood: 'worried', text: "That'll be the ash people." },
        { who: 'duelist', mood: 'sly', text: "There's nobody here, though. And embers sell." },
        { who: 'healer', mood: 'stern', text: 'Simon.' },
        { who: 'duelist', mood: 'smirk', text: "You were just saying we ought to buy a new pot." },
        { who: 'hero', mood: 'neutral', text: 'My sword really wants me to walk into the middle of that.' },
        { who: 'mage', mood: 'worried', text: 'Do you want to?' },
        { who: 'hero', mood: 'neutral', text: "...A little. Will you come get me if I don't come out?" },
      ],
      choices: [
        { label: 'Fill a pouch', sub: 'Everyone loses 10% of max HP. +40 embers', fx: s => { RE.all(s, -0.1); RE.embers(s, 40); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'Okay, they\'re hotter than they look. Use the tongs.' },
            { say: 'They take one ember from each row.' },
            { who: 'duelist', mood: 'neutral', text: "There. You can't even tell." },
            { who: 'healer', mood: 'stern', text: 'I can tell.' },
          ], gain: '+40 embers  ·  Everyone -10% HP' },
        { label: 'Let {hero} walk in', sub: "{hero} loses 50 HP. Everyone's ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 50); RE.ring(s, 'all'); },
          after: [
            { who: 'mage', mood: 'worried', text: 'Your boots are smoking!' },
            { who: 'hero', mood: 'determined', text: "I know. Count to ten for me. Out loud, so I can hear you." },
            { say: 'He stands in the middle of the rows until his sword is too hot to touch. When he walks out, the others can feel the heat coming off him.' },
          ], gain: "Everyone: ultimate full next fight  ·  {hero} -50 HP" },
        { label: 'Leave them growing', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'healer', mood: 'smile', text: 'Let\'s just sit here a minute. It\'s warm.' },
            { say: 'They eat lunch at the bottom of the hill and leave everything where it was.' },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },

    // ---- the long one, a party moment: the water runs out
    lastWater: {
      title: 'THE LAST WATER', act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'Okay. Everybody show me your water.' },
        { who: 'duelist', mood: 'neutral', text: 'Half. Maybe less.' },
        { who: 'archer', mood: 'neutral', text: "Empty since this morning. I thought we were nearly there." },
        { who: 'mage', mood: 'flustered', text: 'Mine leaked into my bag. Into the book, actually. Some of the pages are stuck now.' },
        { who: 'hero', mood: 'neutral', text: 'I drank mine. It\'s really hot up here, okay?' },
        { who: 'healer', mood: 'stern', text: 'So that\'s half a bottle for five people.' },
        { who: 'mage', mood: 'determined', text: 'I can make ice! I just need to... wait, hold on.' },
        { who: 'mage', mood: 'sad', text: 'It melts before it hits the ground. It\'s too hot here.' },
        { who: 'archer', mood: 'neutral', text: 'There\'s a stream at the bottom of that valley. Half a day down and half a day back up.' },
        { who: 'duelist', mood: 'neutral', text: 'Or we keep going and drink when we find something.' },
        { who: 'healer', mood: 'stern', text: 'Not if you want to be able to swing a sword tomorrow.' },
      ],
      choices: [
        { label: 'Go down to the stream', sub: 'Everyone heals 30% of max HP. Everyone starts the next 2 fights with half Focus', fx: s => { RE.all(s, 0.3); RE.weary(s, 'all'); },
          after: [
            { say: 'It takes the whole day. They lie in the stream with their clothes on and nobody says anything for a long time.' },
            { who: 'archer', mood: 'neutral', text: "I'm sleeping down here. You can come get me in the morning." },
          ], gain: 'Everyone heals 30% of max HP  ·  Weary: half Focus for 2 fights' },
        { label: 'Sophie tries again, in the shade', sub: 'Everyone heals 15% of max HP. Sophie starts the next fight with no Focus', fx: s => { RE.all(s, 0.15); RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Under the rock, where it\'s cooler... come on, come on...' },
            { say: 'She gets a block of ice the size of a loaf to stay frozen long enough to drop it in the pot. Then she has to lie down.' },
            { who: 'hero', mood: 'neutral', text: "You did it. Sophie, that's enough for all of us." },
            { who: 'mage', mood: 'flustered', text: "Good. Could we be quiet for a bit? Just till my head stops aching." },
          ], gain: 'Everyone heals 15% of max HP  ·  Sophie: no Focus next fight' },
        { label: 'Share what\'s left and keep going', sub: 'Everyone loses 10% of max HP. Tess and Simon: bond +3', fx: s => { RE.all(s, -0.1); RE.bond(s, 'archer', 'duelist', 3); },
          after: [
            { say: 'Celestia pours it out, one cap each. Simon gives his cap to Tess when he thinks nobody is looking.' },
            { who: 'healer', mood: 'tired', text: "I saw that." },
            { who: 'duelist', mood: 'neutral', text: "Well, don't tell her." },
            { who: 'archer', mood: 'neutral', text: "I'm sitting right here, Simon. ...Thanks." },
          ], gain: 'Tess and Simon: bond +3  ·  Everyone -10% HP' },
      ],
    },
  });
})();
