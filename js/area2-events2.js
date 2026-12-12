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
        { who: 'mage', mood: 'surprised', text: 'Wait, there\'s a little one. One of the masked ones, but it\'s like half the size.' },
        { who: 'archer', mood: 'neutral', text: 'It dropped its basket. It\'s picking the embers back up with those tongs, one at a time.' },
        { who: 'healer', mood: 'worried', text: 'Its mask is way too big for it. I don\'t know how it can see.' },
        { who: 'hero', mood: 'neutral', text: 'It can see fine. It keeps looking at my sword.' },
        { who: 'duelist', mood: 'neutral', text: 'There\'s a big one over the rise too. I saw the pole.' },
      ],
      choices: [
        { label: 'Help it pick them up', sub: "Healer loses 30 HP. Hero's ultimate starts the next fight full", fx: s => { RE.hurt(s, 'healer', 30); RE.ring(s, 'hero'); },
          after: [
            { who: 'healer', mood: 'hurt', text: 'Ow, ow. Okay, I should have used a stick.' },
            { say: 'When the basket is full again, the little one holds out one last ember in its tongs. It touches it to the hero\'s sword, then walks off without looking back.' },
            { who: 'hero', mood: 'surprised', text: 'Huh. That\'s really warm now.' },
          ], gain: "Hero: ultimate full next fight  ·  Healer -30 HP" },
        { label: 'Take the basket', sub: 'Fight the little one and the big one. +40 gold and +1 ' + partName('burntCloth', 'material') + ' after',
          fight: { name: 'The spilled basket', kinds: has('gleaner') ? ['ashwalker', 'gleaner'] : ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'duelist', mood: 'cold', text: 'Here comes the big one. It\'s not happy.' },
            { who: 'mage', mood: 'worried', text: 'Are you sure about this?' },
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
        { who: 'archer', mood: 'worried', text: 'Wind\'s coming. Look at that wall of ash, it\'s going to be on us in a minute.' },
        { who: 'healer', mood: 'stern', text: 'Everyone get behind that chimney. Cover your mouths.' },
        { who: 'duelist', mood: 'hurt', text: 'I have a mask on and it\'s still getting in.' },
        { who: 'mage', mood: 'worried', text: 'There was a whole house here. There\'s still a door, it\'s just lying in the ash.' },
        { who: 'hero', mood: 'neutral', text: 'Bet there\'s a cellar under that door.' },
      ],
      choices: [
        { label: 'Wait it out behind the chimney', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [
            { say: 'They sit with their backs to the bricks for about an hour. The archer falls asleep and nobody wakes her.' },
            { who: 'healer', mood: 'tired', text: 'Okay, it\'s stopping. Everyone shake out your boots before we go.' },
          ], gain: 'Everyone heals 15% of max HP' },
        { label: 'Walk through it', sub: 'Everyone loses 10% of max HP. +2 materials', fx: s => { RE.all(s, -0.1); RE.parts(s, 2); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'I can\'t see my own feet.' },
            { say: 'Halfway across, the duelist walks into a cart buried up to its wheels. There\'s still a crate of tools in the back.' },
            { who: 'duelist', mood: 'neutral', text: 'I meant to do that.' },
          ], gain: '+2 materials  ·  Everyone -10% HP' },
        { label: 'Open the cellar', sub: '50/50: +1 potion and +20 gold, or the hero falls in and loses 40 HP', odds: 0.5,
          win: { fx: s => { RE.bottle('potion', 1); RE.gold(s, 20); },
            after: [
              { who: 'hero', mood: 'smirk', text: 'Told you. Stairs and everything.' },
              { say: 'Most of the jars down there broke a long time ago. One potion didn\'t, and there\'s a purse on a hook by the stairs.' },
            ], gain: '+1 potion  ·  +20 gold' },
          lose: { fx: s => RE.hurt(s, 'hero', 40),
            after: [
              { say: 'The stairs are gone. He finds that out the hard way.' },
              { who: 'hero', mood: 'hurt', text: 'I\'m okay! There\'s nothing down here, by the way.' },
              { who: 'mage', mood: 'worried', text: 'Hold on, we\'re getting a rope!' },
            ], gain: 'Hero -40 HP' } },
      ],
    },

    // ================================================================ act 5: the Storm Ridge
    // ---- a visitor: a Rod Bearer sitting out the storm
    rodTrader: {
      title: 'THE ONE WITH THE RODS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Someone\'s under that ledge. It\'s got a whole fan of rods on its back.' },
        { name: 'THE ROD BEARER', text: 'You\'re walking around up here with an iron sword. In this weather. Are you trying to get hit?' },
        { who: 'hero', mood: 'neutral', text: 'It\'s not iron. And it hasn\'t happened yet.' },
        { name: 'THE ROD BEARER', text: 'Yet. I sell what I catch. Thirty for a bolt in a bottle, and I don\'t haggle.' },
        { who: 'mage', mood: 'surprised', text: 'You catch lightning? In bottles?' },
        { name: 'THE ROD BEARER', text: 'In rods. The bottle is for people like you who can\'t hold a rod.' },
      ],
      choices: [
        { label: 'Buy a bolt', sub: '-30 gold. +1 ' + partName('caughtBolt', 'material') + '. Mage starts the next fight with 2 more Focus', need: s => s.gold >= 30,
          fx: s => { RE.gold(s, -30); part(s, 'caughtBolt'); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'mage', mood: 'happy', text: 'It\'s moving! The light inside is moving around!' },
            { name: 'THE ROD BEARER', text: 'Don\'t shake it.' },
            { say: 'She doesn\'t shake it. She looks at it every few minutes for the rest of the day.' },
          ], gain: '+1 ' + partName('caughtBolt', 'material') + '  ·  Mage: +2 Focus next fight' },
        { label: 'Pay it to keep the storm off your camp', sub: '-20 gold. Everyone heals 25% of max HP', need: s => s.gold >= 20,
          fx: s => { RE.gold(s, -20); RE.all(s, 0.25); },
          after: [
            { say: 'That night it plants three rods around their camp and sits on a rock with its back to the fire. The lightning hits the rods and nothing else.' },
            { who: 'healer', mood: 'smile', text: 'First time on this ridge I slept the whole night.' },
            { who: 'duelist', mood: 'neutral', text: 'It never took the mask off. Not even to eat.' },
          ], gain: 'Everyone heals 25% of max HP' },
        { label: 'Take its rods', sub: 'Fight it and a kite. +40 gold and +1 ' + partName('copperWire', 'material') + ' after',
          fight: { name: 'The one with the rods', kinds: has('rodbearer') ? ['rodbearer', 'kite'] : ['kite', 'kite'] },
          after: [
            { name: 'THE ROD BEARER', text: 'Fine. Stand right there.' },
            { who: 'archer', mood: 'worried', text: 'It\'s pointing at the sky. Why is it pointing at the sky?' },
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
        { who: 'archer', mood: 'neutral', text: 'It goes all the way down the hill to a pit. That\'s where the lightning goes.' },
        { who: 'mage', mood: 'worried', text: 'So if it hits while we\'re climbing over...' },
        { who: 'hero', mood: 'smirk', text: 'Then we climb really fast.' },
        { who: 'healer', mood: 'stern', text: 'Or we walk around, like normal people.' },
      ],
      choices: [
        { label: 'Climb over it fast', sub: '50/50: everyone +1 Focus next fight, or everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.next(s, 'all', { startFocus: 1 }),
            after: [
              { say: 'The bolt hits the fence just after the last of them jumps down. They can feel it in their teeth.' },
              { who: 'archer', mood: 'laughing', text: 'Again! No, I\'m kidding. Don\'t look at me like that.' },
            ], gain: 'Everyone: +1 Focus next fight' },
          lose: { fx: s => RE.all(s, -0.1),
            after: [
              { say: 'The mage is still on top of the fence when it hits. It throws all of them flat.' },
              { who: 'mage', mood: 'flustered', text: 'I\'m sorry! My cloak got caught on the post!' },
              { who: 'healer', mood: 'tired', text: 'Everyone\'s still breathing, so that\'s fine. Get up.' },
            ], gain: 'Everyone -10% HP' } },
        { label: 'Cut some of the wire', sub: 'Duelist loses 40 HP. +1 ' + partName('copperWire', 'material') + ', +1 material', fx: s => { RE.hurt(s, 'duelist', 40); part(s, 'copperWire'); RE.parts(s, 1); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'There was still something in it. My whole arm went numb.' },
            { who: 'hero', mood: 'neutral', text: 'You okay?' },
            { who: 'duelist', mood: 'neutral', text: 'Yeah. Just carry the wire for me, I can\'t feel my fingers.' },
          ], gain: '+1 ' + partName('copperWire', 'material') + '  ·  +1 material  ·  Duelist -40 HP' },
        { label: 'Walk around it', sub: 'Everyone starts the next fight with 1 less Focus', fx: s => RE.next(s, 'all', { startFocus: -1 }),
          after: [
            { say: 'The fence goes on for a long way. It\'s almost dark when they get to the end of it.' },
            { who: 'archer', mood: 'sulking', text: 'We could have been over it in ten seconds.' },
          ], gain: 'Everyone: -1 Focus next fight' },
      ],
    },

    // ================================================================ act 6: the Ember Hills
    // ---- something left: rows of embers set in the hillside
    emberRows: {
      title: 'THE EMBER ROWS', act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Somebody planted embers. Look, they go in rows all the way up the hill.' },
        { who: 'archer', mood: 'neutral', text: 'There\'s a pair of tongs stuck in the ground at the end of each row.' },
        { who: 'healer', mood: 'worried', text: 'The ash people. These must be theirs.' },
        { who: 'duelist', mood: 'sly', text: 'Nobody\'s here though. And embers sell.' },
        { who: 'hero', mood: 'neutral', text: 'My sword really wants me to walk into the middle of that.' },
      ],
      choices: [
        { label: 'Fill a pouch', sub: 'Everyone loses 10% of max HP. +40 embers', fx: s => { RE.all(s, -0.1); RE.embers(s, 40); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'Okay, they\'re hotter than they look. Use the tongs.' },
            { say: 'They take one ember from each row, so nobody can say they took a whole row.' },
            { who: 'healer', mood: 'stern', text: 'That doesn\'t make it okay.' },
          ], gain: '+40 embers  ·  Everyone -10% HP' },
        { label: 'Let the hero walk in', sub: "Hero loses 50 HP. Everyone's ultimate starts the next fight full", fx: s => { RE.hurt(s, 'hero', 50); RE.ring(s, 'all'); },
          after: [
            { who: 'mage', mood: 'worried', text: 'Your boots are smoking!' },
            { who: 'hero', mood: 'determined', text: 'I know. Just give me a second.' },
            { say: 'He stands in the middle of the rows until his sword is too hot to touch. When he walks out, the others can feel the heat coming off him.' },
          ], gain: "Everyone: ultimate full next fight  ·  Hero -50 HP" },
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
        { who: 'archer', mood: 'neutral', text: 'Empty since this morning. I didn\'t want to say.' },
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
            { who: 'archer', mood: 'neutral', text: 'My legs are going to hate me tomorrow.' },
          ], gain: 'Everyone heals 30% of max HP  ·  Weary: half Focus for 2 fights' },
        { label: 'The mage tries again, in the shade', sub: 'Everyone heals 15% of max HP. Mage starts the next fight with no Focus', fx: s => { RE.all(s, 0.15); RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Under the rock, where it\'s cooler... come on, come on...' },
            { say: 'She gets a block of ice the size of a loaf to stay frozen long enough to drop it in the pot. Then she has to lie down.' },
            { who: 'hero', mood: 'neutral', text: 'That was really good, you know.' },
            { who: 'mage', mood: 'flustered', text: 'I know. Don\'t talk to me for a bit.' },
          ], gain: 'Everyone heals 15% of max HP  ·  Mage: no Focus next fight' },
        { label: 'Share what\'s left and keep going', sub: 'Everyone loses 10% of max HP', fx: s => RE.all(s, -0.1),
          after: [
            { say: 'The healer pours it out, one cap each. The duelist gives his cap to the archer when he thinks nobody is looking.' },
            { who: 'healer', mood: 'tired', text: 'I saw that.' },
          ], gain: 'Everyone -10% HP' },
      ],
    },
  });
})();
