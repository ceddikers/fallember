'use strict';
// AREA 2, ACT 1: THE ASH FLATS' ROAD EVENTS (plan 27 section 4, step 3). Seven more beside the hot spring
// (js/roadevents.js), in the style picked in plan 20: the characters set the scene, a short back-and-forth, plain
// choices with what they cost, a few lines after, then what was gained. The ash figure is also the second stop of
// the first trip through the act (js/area2.js, STEPPE_STOPS).
// Stand-ins kept simple where the plan asked for something the engine can't do yet: the rival's bet is settled on
// the spot (a spar), the pups have no song game, and "remembered at camp" lines are not remembered.

(function () {
  if (typeof ROAD_EVENTS === 'undefined') return;
  // a share of one fighter's max HP off them now (never below 1)
  const cut = (s, k, f) => { const o = k === 'hero' ? s : (s.party || []).find(p => p.kind === k); if (o) RE.hurt(s, k, Math.round((o.hpMax || 0) * f)); };
  // everyone but one heals a share
  const allBut = (s, k, f) => { for (const p of runParty(s)) if (p.kind !== k) p.set(clamp(p.hp + Math.round(p.hpMax * f), 1, p.hpMax)); };

  Object.assign(ROAD_EVENTS, {
    // ---- a party moment: the mage's ash person
    ashFigure: {
      title: 'THE ASH FIGURE', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'amused', text: "Sophie, what are you making down there in the ash?" },
        { who: 'mage', mood: 'happy', text: "Guess who. Hang on, I haven't done the hair yet. There. Now can you tell?" },
        { who: 'hero', mood: 'neutral', text: 'Is that supposed to be me?' },
        { who: 'mage', mood: 'happy', text: 'Who else has hair like that?' },
        { who: 'archer', mood: 'aiming', text: 'Can I shoot it?' },
        { who: 'mage', mood: 'pout', text: 'No!' },
      ],
      choices: [
        { label: 'Let her finish it', sub: 'Sophie starts the next fight with 2 more Focus', fx: s => RE.next(s, 'mage', { startFocus: 2 }),
          after: [
            { who: 'mage', mood: 'giggle', text: 'Done! I even gave him your grumpy face.' },
            { who: 'healer', mood: 'amused', text: 'Yeah, that does look like you.' },
            { say: 'The wind blows it away about an hour later. She looks back at the spot twice.' },
          ], gain: 'Sophie: +2 Focus next fight' },
        { label: 'Let Tess have it', sub: 'Tess starts the next fight with 3 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', text: 'Right between the eyes.' },
            { who: 'mage', mood: 'sad', text: 'I just made those eyes!' },
            { who: 'archer', mood: 'neutral', text: "Sorry. I thought you'd laugh. Want some help fixing it?" },
          ], gain: 'Tess: +3 Focus next fight' },
        { label: 'Give it a sword', sub: '{hero} starts the next fight with 2 more Focus', fx: s => RE.next(s, 'hero', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'He needs a sword.' },
            { say: 'He pushes a stick into the ash hand. His own sword gets warm for a second.' },
            { who: 'mage', mood: 'happy', text: 'Now he really looks like you!' },
          ], gain: '{hero}: +2 Focus next fight' },
      ],
    },

    // ---- something left: an ember blade, cold, in the ground
    swordGround: {
      title: 'A SWORD IN THE GROUND', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Hey, there\'s a sword stuck in the ground over here. It\'s an ember blade, like yours.' },
        { who: 'hero', mood: 'neutral', text: "It's cold. Same as the one he took back to the Abbey." },
        { who: 'healer', mood: 'sad', text: "Look at the cloth round the hilt. Somebody's marked a grave here." },
        { who: 'duelist', mood: 'neutral', text: "With his own sword? I nearly put my hand on it." },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. Chipped blade: {hero}'s attacks deal 15% less until the next rest", fx: s => { RE.parts(s, 2); RE.chip(s); },
          after: [
            { who: 'hero', mood: 'worried', text: "Can you hear that rattling? It's mine. I can't get it to stop." },
            { who: 'healer', mood: 'stern', text: "It started as soon as you pulled that other blade out. Try stepping away from the grave." },
            { say: 'He takes it apart for materials that night. His sword keeps shaking until morning.' },
          ], gain: '+2 materials  ·  Chipped blade until the next rest' },
        { label: 'Bury it properly', sub: 'Everyone loses 10% of max HP. {hero}\'s ultimate starts full next fight', fx: s => { RE.all(s, -0.1); RE.ring(s, 'hero'); },
          after: [
            { who: 'duelist', mood: 'hurt', text: "Can somebody pass me the shovel? The ash down here's burning my fingers." },
            { who: 'healer', mood: 'smile', text: "Here. Give me your gloves, I'll knock the ash out of them." },
            { say: 'When it\'s all covered up, his sword feels warmer than it has in days.' },
          ], gain: 'Everyone -10% HP  ·  {hero}: ultimate full next fight' },
        { label: 'Leave it standing', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'hero', mood: 'neutral', text: 'Let\'s leave it where they put it.' }] },
      ],
    },

    // ---- a visitor: the rival, eating on a rock
    rivalBet: {
      title: 'THE RIVAL\'S BET', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'cold', text: "I know that coat. How'd he get out here ahead of us?" },
        { who: 'rival', mood: 'grin', text: 'Matchstick! You made it all the way out here!' },
        { who: 'hero', mood: 'neutral', text: "Where'd you find an apple? I haven't seen a tree in miles." },
        { who: 'rival', mood: 'posing', text: 'Never mind the apple. You and me, right now. Land one hit on me and I\'ll give you forty gold.' },
        { who: 'duelist', mood: 'neutral', text: 'He\'s fast. Watch his feet, not his sword.' },
      ],
      choices: [
        { label: 'Take the bet', sub: '{hero} loses 40 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 40); },
          after: [
            { who: 'rival', mood: 'laughing', text: 'Ha! Okay, okay, you got me. I hit you like three times first, though.' },
            { who: 'hero', mood: 'neutral', text: 'Pay up.' },
            { who: 'rival', mood: 'annoyed', text: 'Fine, here. This doesn\'t count for the score, by the way.' },
            { say: 'He pays the forty and goes back to eating his apple.' },
          ], gain: '+40 gold  ·  {hero} -40 HP' },
        { label: 'Double it', sub: '{hero} loses 80 HP. +80 gold', fx: s => { RE.hurt(s, 'hero', 80); RE.gold(s, 80); },
          after: [
            { who: 'rival', mood: 'grin', text: 'Eighty? Now we\'re talking!' },
            { who: 'mage', mood: 'worried', text: "Eighty? Wait, can he hit you as many times as he likes?" },
            { say: 'It takes him four tries, but the fourth one lands.' },
            { who: 'rival', mood: 'impressed', text: 'Okay, that was a good one. Eighty. It still doesn\'t count for the score.' },
          ], gain: '+80 gold  ·  {hero} -80 HP' },
        { label: '"I don\'t bet."', sub: '+1 potion anyway', fx: s => RE.bottle('potion', 1),
          after: [
            { who: 'rival', mood: 'generous', text: 'Boring! Here, you look like you need this more than I do.' },
            { say: 'He tosses a potion over his shoulder and walks off whistling.' },
          ], gain: '+1 potion' },
      ],
    },

    // ---- someone in trouble: a glassmaker's cart
    glassCart: {
      title: 'THE GLASS CART', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: "Are you hurt? That wheel's gone right through the road!" },
        { name: 'THE GLASSMAKER', text: 'I\'m fine, dears. It\'s the glass I\'m worried about. That\'s a month of digging in the back.' },
        { who: 'archer', mood: 'neutral', text: "Is that lightning glass? I thought you had to wait till the ground cooled." },
        { name: 'THE GLASSMAKER', text: "You do. Only the ground's opened up again. Forty gold if you can get this wheel free." },
        { who: 'duelist', mood: 'bow', text: "Let me carry you across first, madam. Then we'll see to the wheel." },
        { name: 'THE GLASSMAKER', text: "It's the cart that needs carrying, love. I walked over here." },
      ],
      choices: [
        { label: 'Lift the cart out', sub: '{hero} loses 30 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 30); RE.gold(s, 40); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'Ow. The wheel\'s hot.' },
            { say: 'The cart comes up with a clank. She pays them forty out of a tin, all in small coins.' },
          ], gain: '+40 gold  ·  {hero} -30 HP' },
        { label: 'Have Sophie freeze the crack', sub: "Cold hands: the next fight's timing windows are 15% smaller. +40 gold, +1 Storm Glass", fx: s => { RE.cold(s); RE.gold(s, 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'mage', mood: 'casting', text: "I can freeze a strip under the wheel. Tell me when it starts to turn." },
            { say: 'The crack hisses and goes white, and the wheel rolls out over the ice.' },
            { name: 'THE GLASSMAKER', text: "There it goes! Here's your forty. Take a piece of the good glass too." },
            { who: 'mage', mood: 'flustered', text: "Could you put it in my bag for me? I can't feel my fingers." },
          ], gain: '+40 gold  ·  +1 Storm Glass  ·  Cold hands next fight' },
        { label: 'Let Simon carry her', sub: '+1 Honey', fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'duelist', mood: 'bow', text: 'Your carriage, madam.' },
            { say: 'She laughs so hard she has to wipe her eyes, and then she tells him no.' },
            { say: 'She gives him a jar of honey anyway, and the others lift the cart out.' },
          ], gain: '+1 Honey' },
      ],
    },

    // ---- a gamble: the steam vent
    steamVent: {
      title: 'THE STEAM VENT', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Wait, is the ground whistling? There\'s steam coming out of that hole.' },
        { who: 'healer', mood: 'neutral', text: "That's hot enough to cook on. Do we have anything left?" },
        { who: 'archer', mood: 'grin', text: 'I\'ve got eggs.' },
        { who: 'hero', mood: 'neutral', text: "Where'd you get eggs?" },
        { who: 'archer', mood: 'neutral', text: 'From a nest back there.' },
      ],
      choices: [
        { label: 'Cook on it', sub: '50/50: everyone heals 30% of max HP, or it blows and everyone loses 15%', odds: 0.5,
          win: { fx: s => RE.all(s, 0.3),
            after: [
              { who: 'archer', mood: 'laughing', text: 'Hot eggs! Who wants one?' },
              { say: 'They sit around the vent and eat while it whistles.' },
            ], gain: 'Everyone heals 30% of max HP' },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { who: 'archer', mood: 'surprised', text: 'Is it supposed to shake like that?' },
              { say: 'The vent coughs and throws hot mud all over them. The eggs are gone.' },
              { who: 'healer', mood: 'stern', text: 'Everyone out of the mud. Let me see your arms.' },
            ], gain: 'Everyone -15% HP' } },
        { label: 'Have Sophie cool it first', sub: 'Everyone heals 20% of max HP. Sophie starts the next fight with no Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.2); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Just a little cooler... there.' },
            { who: 'healer', mood: 'smile', text: 'Good. Now everyone sit.' },
            { say: 'The eggs come out just right, and they eat all of them.' },
          ], gain: 'Everyone heals 20% of max HP  ·  Sophie: no Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: 'Fine. I\'ll cook them on the fire tonight.' }] },
      ],
    },

    // ---- a burrow of jackal pups, the mother close
    pups: {
      title: 'THE PUPS', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "There's something in that hole. I can see little noses sticking out." },
        { who: 'healer', mood: 'worried', text: "I can hear their mother. Behind the rock, Simon. Easy." },
        { who: 'duelist', mood: 'surprised', text: "That's her? I thought that noise was coming from the hole." },
        { who: 'archer', mood: 'neutral', text: "The pups are in there. Simon, you're standing right between them and her." },
      ],
      choices: [
        { label: 'Let Celestia sing to them', sub: 'Celestia and Tess: bond +2', fx: s => RE.bond(s, 'healer', 'archer', 2),
          after: [
            { say: 'Celestia sings something low. The pups go back down the hole one at a time.' },
            { who: 'archer', mood: 'surprised', text: "How'd you know that would settle them?" },
            { who: 'healer', mood: 'teasing', text: "I didn't. It worked on the dogs at the Abbey. I had my eyes shut for most of that." },
            { say: 'The mother lies down behind her rock and lets them go by.' },
          ], gain: 'Celestia and Tess: bond +2' },
        { label: 'Drive the mother off', sub: 'Fight two jackals now. +40 gold after', fight: { name: 'The mother', kinds: ['jackal', 'jackal'] },
          after: [
            { who: 'archer', mood: 'aiming', text: 'She\'s coming, and her sister\'s with her.' },
          ],
          won: { gold: 40,
            after: [
              { who: 'healer', mood: 'sad', text: 'The pups are big enough. They\'ll be okay.' },
              { say: 'Behind the rock is where the mother keeps her stash: coins and buckles she dragged in from old camps.' },
            ], gain: '+40 gold' } },
        { label: 'Back away', sub: 'Everyone loses 5% of max HP', fx: s => RE.all(s, -0.05),
          after: [
            { who: 'hero', mood: 'neutral', text: 'Back up. Slower than that.' },
            { say: 'It takes forever, and the ash is hot through their boots.' },
          ], gain: 'Everyone -5% HP' },
      ],
    },

    // ---- the ash people: a Herder on the ridge
    herder: {
      title: 'THE HERDER ON THE RIDGE', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'There\'s one of the masked ones up on the ridge. It\'s got a long pole.' },
        { who: 'mage', mood: 'worried', text: 'It\'s knocking the ash off its blade. And it\'s watching us.' },
        { who: 'archer', mood: 'aiming', text: "It's close enough to hit. Say the word." },
        { who: 'healer', mood: 'stern', text: "Wait. What's it looking at?" },
        { who: 'hero', mood: 'neutral', text: "My sword. See how its head turns when I move it?" },
      ],
      choices: [
        { label: 'Raise a hand', sub: '+1 Ember Shard', fx: s => RE.mat(s, 'emberShard', 1),
          after: [
            { say: 'Nothing happens for a while. Then it raises its hand back.' },
            { say: 'When they get up to the ridge it\'s gone. There\'s a warm stone where it was standing.' },
          ], gain: '+1 Ember Shard' },
        { label: 'Draw swords', sub: 'Fight an Ashwalker now. +40 gold after', fight: { name: 'The Herder', kinds: ['ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'If it wants my sword, it can come and try.' },
            { who: 'healer', mood: 'worried', text: 'It\'s coming down.' },
          ],
          won: { gold: 40,
            after: [
              { say: 'Its pole is cold now. There are old coins sewn inside its coat, from before the ash.' },
              { who: 'mage', mood: 'sad', text: 'It was only watching us.' },
            ], gain: '+40 gold' } },
        { label: 'Keep walking and watch it', sub: 'Nothing gained, nothing lost',
          after: [
            { say: 'It watches them all the way to the next hill. His sword stays warm the whole time.' },
          ] },
      ],
    },

    // ---- the long one: the burnt watchtower
    watchtower: {
      title: 'THE WATCHTOWER', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'smirk', text: "Bet I can beat you to the top of that watchtower. Loser carries the pack tomorrow." },
        { who: 'hero', mood: 'determined', text: 'You\'re on.' },
        { who: 'healer', mood: 'angry', text: "Simon! The stairs are burnt through halfway up!" },
        { who: 'mage', mood: 'flustered', text: "He can't hear you. Here, take my hand. We can go round that bit." },
        { who: 'duelist', mood: 'laughing', text: 'I won!' },
        { who: 'hero', mood: 'neutral', text: 'You climbed up the outside.' },
        { who: 'duelist', mood: 'smirk', text: "You would've too if you'd seen the state of the landing. Here, take my hand." },
        { who: 'archer', mood: 'neutral', text: "Can you two see that ridge from there? The one under the storm?" },
        { who: 'mage', mood: 'worried', text: 'Wait, is something moving up in the wound? Right over the ridge?' },
        { who: 'archer', mood: 'neutral', text: 'It\'s gone now. It was big.' },
        { who: 'healer', mood: 'neutral', text: "Then we need somebody up here watching that ridge tonight." },
      ],
      choices: [
        { label: '{hero} keeps watch', sub: '{hero} loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'hero', 0.2); allBut(s, 'hero', 0.25); },
          after: [
            { say: 'He sits at the top all night with his sword on his knees, watching the ridge.' },
            { who: 'mage', mood: 'happy', text: 'I made you tea. It got cold on the way up, sorry.' },
          ], gain: 'Everyone else heals 25%  ·  {hero} -20% HP' },
        { label: 'Simon keeps watch', sub: 'Simon loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'duelist', 0.2); allBut(s, 'duelist', 0.25); },
          after: [
            { who: 'duelist', mood: 'neutral', text: "I'll do it. I can see the whole ridge from the landing." },
            { say: 'In the morning he\'s asleep on his feet with his sword out, still facing the ridge.' },
          ], gain: 'Everyone else heals 25%  ·  Simon -20% HP' },
        { label: 'Nobody keeps watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'healer', mood: 'tired', text: "All right. If anybody hears anything, wake the rest of us." },
            { say: 'Nothing comes, but nobody sleeps very well.' },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },
    // ================================================================ AREA 2, ACT 2: THE STORM RIDGE (plan 27 section 4)
    // Seven beside "The kite on the ridge" (js/roadevents.js). Kept to what the engine does now: the Gleaner isn't built,
    // so the ash camp's fight is two Ashwalkers; the ram is fought on the spot; nothing skips a stop yet.

    // ---- a gamble: iron rods on the hill
    rods: {
      title: 'RODS ON THE HILL', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Somebody stuck iron rods all over this hill.' },
        { who: 'healer', mood: 'worried', text: 'They\'re for the lightning. It hits them instead of the sheep.' },
        { who: 'archer', mood: 'cocky', text: 'So if I hold my arrows up next to one...' },
        { who: 'healer', mood: 'stern', text: "You saw what it did to the fence down there." },
        { who: 'hero', mood: 'neutral', text: "Tess, at least take them out of the quiver first." },
      ],
      choices: [
        { label: 'Stand close when it strikes', sub: '50/50: everyone +2 Focus next fight, or someone loses 50 HP', odds: 0.5,
          win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
            after: [
              { say: 'The bolt hits a rod ten steps away, and every hair on the hill stands up.' },
              { who: 'archer', mood: 'laughing', text: 'My arrows are buzzing!' },
              { who: 'mage', mood: 'surprised', text: 'My book is too!' },
            ], gain: 'Everyone: +2 Focus next fight' },
          lose: { fx: s => { const ks = runParty(s).map(p => p.kind || 'hero'); RE.hurt(s, ks[Math.floor(s.r() * ks.length)], 50); },
            after: [
              { say: 'The bolt jumps off the rod and runs across the wet grass.' },
              { who: 'healer', mood: 'stern', text: "Let me see your hands. Can you move all your fingers?" },
            ], gain: 'Someone -50 HP' } },
        { label: 'Pull up a rod and take it', sub: '+1 Storm Glass. Sophie starts the next fight with 2 more Focus', fx: s => { RE.mat(s, 'stormGlass', 1); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'duelist', mood: 'smirk', text: 'There\'s glass on the tip. The lightning made that.' },
            { who: 'mage', mood: 'happy', text: 'Can I hold it? Just for a bit?' },
            { say: 'She ends up carrying it for the next mile.' },
          ], gain: '+1 Storm Glass  ·  Sophie: +2 Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: "I just wanted to see if they'd hold a charge." }] },
      ],
    },

    // ---- a test of hands (the archer): a kite tangled in a rope
    tangle: {
      title: 'THE TANGLED KITE', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'worried', text: 'Something\'s screaming up on that post.' },
        { who: 'archer', mood: 'neutral', text: 'It\'s a Storm Kite. It\'s caught in an old rope.' },
        { who: 'duelist', mood: 'smirk', text: "I think we're making it worse. Listen to it every time we move." },
        { who: 'archer', mood: 'aiming', text: 'I can cut the rope from here. But if it panics, it\'s coming right at us.' },
      ],
      choices: [
        { label: 'Tess cuts the rope', sub: '50/50: +2 Storm Glass, or everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.mat(s, 'stormGlass', 2),
            after: [
              { say: 'The arrow cuts the rope clean. The kite drops, catches the wind and flies off.' },
              { who: 'archer', mood: 'cocky', text: 'It left something.' },
              { say: 'There are two bits of glass in the grass, still warm from its tail.' },
            ], gain: '+2 Storm Glass' },
          lose: { fx: s => RE.all(s, -0.1),
            after: [
              { say: 'The rope snaps a half second too early, and the kite flies straight through them.' },
              { who: 'archer', mood: 'hurt', text: 'That one\'s on me.' },
            ], gain: 'Everyone -10% HP' } },
        { label: 'Simon climbs up', sub: 'Simon loses 40 HP. +1 Storm Glass', fx: s => { RE.hurt(s, 'duelist', 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Hold still, friend. I\'m helping.' },
            { say: 'It doesn\'t hold still. He comes down with a burnt sleeve and a bit of glass.' },
            { who: 'duelist', mood: 'neutral', text: 'That was harder than it looked.' },
          ], gain: '+1 Storm Glass  ·  Simon -40 HP' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'mage', mood: 'sad', text: 'Someone will help it. Right?' }] },
      ],
    },

    // ---- the ash people: a Gleaner camp
    ashCamp: {
      title: 'THE ASH CAMP', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Get down. There\'s a camp by the rocks.' },
        { who: 'mage', mood: 'surprised', text: "Look at the baskets. All the little embers go in the same one." },
        { who: 'healer', mood: 'worried', text: "And they turn each one uphill when it's full." },
        { who: 'duelist', mood: 'neutral', text: "Like they're waiting for somebody to pick them up." },
        { who: 'hero', mood: 'neutral', text: "My sword's getting warm. Do you think they can tell we're here?" },
      ],
      choices: [
        { label: 'Watch from the rocks', sub: 'Nothing. Sophie writes it down',
          after: [
            { say: 'They watch until the fire goes out. The baskets go up the ridge on long poles.' },
            { who: 'mage', mood: 'determined', text: 'I wrote it all down. They carry them up at night.' },
          ] },
        { label: 'Leave a jar of honey at the edge', sub: '-1 Honey. +2 materials in the morning', need: s => Bank.pouch && Bank.pouch.honey > 0, needSay: 'No honey in the pouch',
          fx: s => { RE.bottle('honey', -1); RE.parts(s, 2); },
          after: [
            { say: 'In the morning the jar is gone. There are two bits of cold slag where it was, set in a neat row.' },
            { who: 'healer', mood: 'smile', text: 'I think that means thank you.' },
          ], gain: '+2 materials  ·  -1 Honey' },
        { label: 'Take a basket', sub: "Fight two Ashwalkers. +50 gold after. Chipped blade: {hero}'s attacks deal 15% less until the next rest", fight: { name: 'The ash camp', kinds: ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'I just want to see what\'s in one.' },
            { say: 'Two of them get up from the fire with their glaives.' },
          ],
          won: { gold: 50, fx: s => RE.chip(s),
            after: [
              { say: 'The basket is full of warm embers. They buzz when he gets close.' },
              { who: 'hero', mood: 'hurt', text: 'My sword won\'t stop shaking.' },
              { who: 'duelist', mood: 'neutral', text: 'Your sword wants the basket. They wanted it too.' },
            ], gain: '+50 gold  ·  Chipped blade until the next rest' } },
      ],
    },

    // ---- someone in trouble: a ram stuck in glass
    ramGlass: {
      title: 'THE RAM IN THE GLASS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'That ram\'s horn is stuck in the glass.' },
        { who: 'archer', mood: 'neutral', text: 'Lightning turned the sand to glass, and the ram ran into it before it cooled.' },
        { who: 'duelist', mood: 'smirk', text: "We had one like him in a show once. Let me try." },
        { say: 'The ram tries to kick him in the face.' },
        { who: 'duelist', mood: 'neutral', text: "Ours was a bit older." },
      ],
      choices: [
        { label: 'Break the glass', sub: '{hero} loses 30 HP. +1 material', fx: s => { RE.hurt(s, 'hero', 30); RE.parts(s, 1); },
          after: [
            { say: 'The glass breaks on the third hit. The ram gets free and kicks the closest person, which is him.' },
            { who: 'hero', mood: 'hurt', text: 'Ow! You\'re welcome, I guess.' },
            { who: 'archer', mood: 'neutral', text: 'It left a chip of horn. Keep it.' },
          ], gain: '+1 material  ·  {hero} -30 HP' },
        { label: 'Celestia sings it calm first', sub: '+1 material, everyone heals 10% of max HP. Celestia starts the next fight with no Focus', fx: s => { RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); RE.parts(s, 1); RE.all(s, 0.1); },
          after: [
            { say: 'She sings to it for a while, until its ears go down.' },
            { who: 'healer', mood: 'tired', text: 'Now pull, but be careful.' },
            { say: 'It walks off like nothing happened.' },
          ], gain: '+1 material  ·  everyone heals 10% of max HP  ·  Celestia: no Focus next fight' },
        { label: 'Leave it', sub: 'Fight it now, already angry', fight: { name: 'The angry ram', kinds: ['ram'] },
          after: [{ say: 'They start to leave, and behind them they hear the glass crack.' }, { who: 'duelist', mood: 'surprised', text: 'It\'s out, and it\'s looking right at me.' }],
          won: { after: [{ who: 'duelist', mood: 'hurt', text: 'I\'m staying away from rams from now on.' }] } },
      ],
    },

    // ---- a party moment: which way it should go
    whichWay: {
      title: 'WHICH WAY IT SHOULD GO', act: 5, when: s => RE.all5(s),
      talk: [
        { say: 'The clouds break for a minute. The wound is right above them, and it\'s way bigger than it ever looked from home.' },
        { who: 'archer', mood: 'determined', text: 'We find a way to close it. That\'s why we came.' },
        { who: 'healer', mood: 'neutral', text: 'Not yet. Nobody knows what\'s on the other side.' },
        { who: 'archer', mood: 'neutral', text: "How long are we supposed to wait? My village is right under that thing." },
        { who: 'healer', mood: 'stern', text: "I know where it is, Tess. I was there with you. I want one look before we decide." },
        { who: 'mage', mood: 'worried', text: "Should we give them a minute?" },
        { who: 'duelist', mood: 'neutral', text: "I think they're waiting for you, {hero}." },
      ],
      choices: [
        { label: 'Back Tess', sub: 'Tess starts the next fight with 2 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: "Tess is right. I'm still going to close it." },
            { who: 'healer', mood: 'sad', text: "I thought you'd at least want to know." },
          ], gain: 'Tess: +2 Focus next fight' },
        { label: 'Back Celestia', sub: 'Celestia starts the next fight with 2 more Focus', fx: s => RE.next(s, 'healer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'Let\'s look first, then decide.' },
            { who: 'archer', mood: 'sulking', text: "And what do I tell the people down there if we take too long?" },
          ], gain: 'Celestia: +2 Focus next fight' },
        { label: 'Say nothing', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'archer', mood: 'neutral', text: "You heard me, didn't you?" },
            { who: 'healer', mood: 'neutral', text: "He's heard us both, Tess." },
            { say: 'Neither of them talks to him for the rest of the afternoon.' },
          ] },
      ],
    },

    // ---- something left: the feather
    feather: {
      title: 'THE FEATHER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Is that a feather? It\'s as long as you are!' },
        { who: 'archer', mood: 'determined', text: 'There\'s claw marks in the rock, and they\'re fresh.' },
        { who: 'duelist', mood: 'neutral', text: 'It\'s the thing from the woods, isn\'t it.' },
        { who: 'archer', mood: 'cocky', text: "I know. I still want the feather. Think it'd stay in my hair?" },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. A keepsake: Tess's timing windows when she draws are 50% wider", fx: s => { RE.parts(s, 2); RE.keep(s, 'kHawkFeather'); },
          after: [
            { say: 'She ties it in behind her ear. It hangs down past her knees.' },
            { who: 'archer', mood: 'cocky', text: 'Well?' },
            { who: 'mage', mood: 'happy', text: "Here, turn a bit. Oh, Tess, that actually suits you!" },
            { who: 'healer', mood: 'worried', text: "It does. Just keep an eye on the sky while you're wearing it." },
          ], gain: '+2 materials  ·  Keepsake: Hawk Feather' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: 'It would\'ve looked so good.' }] },
      ],
    },

    // ---- someone in trouble (the long one): the shelter
    shelter: {
      title: 'THE SHELTER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'There\'s a hut with a light on. Someone\'s in there.' },
        { name: 'A SHEPHERD', text: 'In, in! Quick, before the next one!' },
        { say: 'Inside there\'s a family with two small kids, and a lot of wet sheep.' },
        { name: 'A SHEPHERD', text: 'Kites. They come down when the storm\'s right on top of us, and they go for the door.' },
        { who: 'mage', mood: 'worried', text: 'Is that why the roof is black?' },
        { name: 'A SHEPHERD', text: 'Yes. They set it on fire twice last month.' },
        { who: 'duelist', mood: 'neutral', text: "The little one's hiding behind you. Is it the mask?" },
        { who: 'hero', mood: 'smirk', text: "I think he wants to try it on. Get down where he can reach you." },
        { say: 'Something screams over the roof, and then something hits the door hard.' },
        { who: 'archer', mood: 'determined', text: 'That\'s two of them, maybe more.' },
        { who: 'healer', mood: 'stern', text: "Can you hold the door a minute? We need to find a way to keep them out." },
      ],
      choices: [
        { label: 'Hold the door', sub: 'Fight two kites. +40 gold, +2 materials after', fight: { name: 'The shelter door', kinds: ['kite', 'kite'] },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Bar it behind us, madam. We\'ll knock twice.' },
          ],
          won: { gold: 40, fx: s => RE.parts(s, 2),
            after: [
              { name: 'A SHEPHERD', text: 'That\'s the quietest night we\'ve had all month.' },
              { say: 'The kids fall asleep on Simon, and he doesn\'t move until morning.' },
            ], gain: '+40 gold  ·  +2 materials' } },
        { label: 'Sophie grounds the roof', sub: 'Everyone heals 20% of max HP. Sophie is worn out: she starts the next 2 fights with half Focus', fx: s => { RE.weary(s, 'mage'); RE.all(s, 0.2); },
          after: [
            { who: 'mage', mood: 'casting', text: 'If I can get stone over the whole roof...' },
            { say: 'Stone grows up the walls and over the roof. The next bolt hits it and goes straight into the ground.' },
            { who: 'mage', mood: 'flustered', text: 'I need a really long nap.' },
            { name: 'A SHEPHERD', text: 'Sleep here. All of you.' },
          ], gain: 'Everyone heals 20% of max HP  ·  Sophie: half Focus for 2 fights' },
        { label: 'Stay the night with them', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { say: 'Nothing gets through the door. They sleep in a pile with the sheep.' },
            { who: 'archer', mood: 'neutral', text: "I've got wool in my mouth. Did I sleep on one of the sheep?" },
            { who: 'healer', mood: 'smile', text: "Two of them. They kept trying to get up and you'd pull them back down." },
          ], gain: 'Everyone heals 30% of max HP' },
      ],
    },
    // ================================================================ AREA 2, ACT 3: THE EMBER HILLS (plan 27 section 4)
    // Seven beside "The warm egg" (js/roadevents.js). Kept to what the engine does now: no guest fighters yet (the
    // whelp in the helmet doesn't join a fight), the ember river is even odds instead of the mage's keys, and "He wants to
    // see it too" waits for duel 2.

    // ---- someone in trouble: a whelp with a helmet stuck on its head
    helmet: {
      title: "THE HELMET", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: "That whelp keeps walking into rocks." },
        { who: 'archer', mood: 'laughing', text: "It's got a helmet stuck on its head." },
        { who: 'healer', mood: 'worried', text: "It can't see. It's going to walk off the edge." },
        { who: 'hero', mood: 'smirk', text: "If we come at it from this side it'll turn away from the drop." },
      ],
      choices: [
        { label: "Pull it off", sub: "{hero} loses 30 HP. Everyone +1 Focus next fight", fx: s => { RE.hurt(s, 'hero', 30); RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { say: "The helmet comes off with a pop. The whelp bites the first thing it sees." },
            { who: 'hero', mood: 'hurt', text: "Ow! That's my hand! Let go!" },
            { who: 'mage', mood: 'happy', text: "Oh, he's letting go. Keep still, I think he's trying to lick it better." },
            { say: "It follows them for about a mile, chirping the whole way, before it flies home." },
          ], gain: "Everyone: +1 Focus next fight  ·  {hero} -30 HP" },
        { label: "Sophie cools the metal first", sub: "Everyone else starts the next fight with 1 more Focus. Sophie starts it with no Focus", fx: s => { RE.next(s, 'all', { startFocus: 1 }); RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'mage', mood: 'casting', text: "Just cold enough... there." },
            { say: "The helmet slides right off. The whelp sniffs her hand and sneezes a spark on her, then follows them for a mile." },
          ], gain: "Everyone else: +1 Focus next fight  ·  Sophie: no Focus next fight" },
        { label: "Leave it", sub: "+1 material", fx: s => RE.parts(s, 1),
          after: [
            { say: "As they walk past, the crest on the helmet comes off in Simon's hand." },
            { who: 'duelist', mood: 'sly', text: "I'll keep it. It's not like it needs it." },
          ], gain: "+1 material" },
      ],
    },

    // ---- a gamble: loose gold up a slope
    looseGold: {
      title: "LOOSE GOLD", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "There's coins all the way up that slope." },
        { who: 'archer', mood: 'worried', text: "Follow them up to that heap. See it rising and falling?" },
        { who: 'healer', mood: 'stern', text: "Simon, leave them. There's something asleep under there." },
        { who: 'duelist', mood: 'smirk', text: "I know. I can reach the loose ones down here without waking it." },
      ],
      choices: [
        { label: "Take a handful", sub: "+40 gold", fx: s => RE.gold(s, 40),
          after: [
            { say: "He fills one pocket and tiptoes back." },
            { who: 'duelist', mood: 'laughing', text: "See? Nothing happened." },
          ], gain: "+40 gold" },
        { label: "Take all of it", sub: "50/50: +70 gold, or fight a Brazier Bearer first. +70 gold after", odds: 0.5,
          win: { fx: s => RE.gold(s, 70),
            after: [
              { say: "The heap snores. They fill every pocket and both bags." },
              { who: 'healer', mood: 'stern', text: "Now walk away. Don't run." },
            ], gain: "+70 gold" },
          lose: { fight: { name: 'Loose gold', kinds: ['brazier'] },
            after: [
              { say: "A coin rolls down the slope and stops against somebody's foot." },
              { say: "One of the ash people is standing there, hugging an iron pot full of fire." },
              { who: 'duelist', mood: 'surprised', text: "Is this yours? We were just... counting it." },
            ],
            won: { gold: 70,
              after: [
                { who: 'healer', mood: 'stern', text: "I could feel it breathing on my wrist. Did you get enough?" },
                { who: 'duelist', mood: 'smirk', text: "Yeah. Here, take the other strap, it's heavier than I thought." },
              ], gain: "+70 gold" } } },
        { label: "Put one of your own coins on the heap", sub: "-10 gold. Everyone heals 15% of max HP", need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); RE.all(s, 0.15); },
          after: [
            { who: 'mage', mood: 'neutral', text: "I'll leave one of mine here. Maybe it'll let us pass without waking up." },
            { say: "Something under the heap lets out a long breath. The air on the slope turns warm, and everyone feels better." },
          ], gain: "Everyone heals 15% of max HP  ·  -10 gold" },
      ],
    },

    // ---- something left: a camp gone grey
    greyCamp: {
      title: "THE OLD CAMP", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "This camp's old. The fire's been out for months." },
        { who: 'mage', mood: 'worried', text: "Five bedrolls. They've set them out just like ours." },
        { who: 'healer', mood: 'sad', text: "Round the fire, with a gap for the pot. Has anybody seen a pack?" },
        { who: 'duelist', mood: 'neutral', text: "No, but there's a note under this stone." },
      ],
      choices: [
        { label: "Read the note", sub: "Everyone +1 Focus next fight", fx: s => RE.next(s, 'all', { startFocus: 1 }),
          after: [
            { who: 'mage', mood: 'sad', text: "\"Went up to see it. We'll be back by dark, keep the fire going.\"" },
            { say: "Nobody says anything for a while." },
            { who: 'hero', mood: 'determined', text: "How long do you think they waited?" },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Rest here", sub: "Everyone heals 25% of max HP", fx: s => RE.all(s, 0.25),
          after: [
            { say: "They sleep in their own bedrolls, next to the five gray ones." },
            { who: 'healer', mood: 'tired', text: "I'll stay up. I don't mind." },
          ], gain: "Everyone heals 25% of max HP" },
        { label: "Bury the fire", sub: "Everyone loses 10% of max HP. One of your boons goes up a level", fx: s => { RE.all(s, -0.1); RE.up(s); },
          after: [
            { say: "The ash is still hot underneath, even after months. They burn their hands on it." },
            { who: 'hero', mood: 'worried', text: "My sword stopped shaking." },
          ], gain: s => "Everyone -10% HP  ·  " + s.upGot },
      ],
    },

    // ---- the ash people: the procession
    procession: {
      title: "THE PROCESSION", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "Get down. Look over there." },
        { say: "A long line of masked people is walking uphill, each one carrying a lit brazier. None of them look around." },
        { who: 'mage', mood: 'worried', text: "Is that where all those embers go? They're carrying them right up to it." },
        { who: 'healer', mood: 'sad', text: "I lose sight of them just past that bend. Can you see round it?" },
        { who: 'hero', mood: 'neutral', text: "No, but I can feel my sword pulling that way." },
      ],
      choices: [
        { label: "Hide and watch", sub: "Nothing gained, nothing lost",
          after: [
            { say: "It takes an hour for the line to pass. The last one stops, looks straight at their rock, and walks on." },
            { who: 'duelist', mood: 'cold', text: "It knew we were here." },
          ] },
        { label: "Follow at a distance", sub: "+2 materials", fx: s => RE.parts(s, 2),
          after: [
            { say: "They take a path nobody would ever find on their own. Bits of slag fall off the braziers as they go." },
            { who: 'archer', mood: 'neutral', text: "That's a shortcut up. Good to know." },
          ], gain: "+2 materials" },
        { label: "Stand in the road", sub: "Fight two Brazier Bearers. +60 gold and +2 materials after", fight: { name: 'The procession', kinds: ['brazier', 'brazier'] },
          after: [
            { who: 'hero', mood: 'determined', text: "Stop. Where are you taking them?" },
            { say: "Two of them turn around, hugging their braziers. The rest keep walking." },
          ],
          won: { gold: 60, fx: s => RE.parts(s, 2),
            after: [
              { say: "The braziers are still burning. Nobody comes back for them." },
              { who: 'healer', mood: 'sad', text: "They didn't even answer." },
            ], gain: "+60 gold  ·  +2 materials" } },
      ],
    },

    // ---- a test of hands (the mage): the ember river
    emberRiver: {
      title: "THE EMBER RIVER", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: "Wait, that whole river is embers? It's barely moving." },
        { who: 'duelist', mood: 'smirk', text: "I can jump that." },
        { who: 'archer', mood: 'neutral', text: "From here? You'd land in the middle." },
        { who: 'duelist', mood: 'sly', text: "Thirty gold says I make it across." },
        { who: 'mage', mood: 'determined', text: "Hang on. If I freeze a few spots across the middle, you won't have to." },
      ],
      choices: [
        { label: "Sophie freezes stepping stones", sub: "50/50: everyone crosses and +1 material, or everyone loses 15% of max HP", odds: 0.5,
          win: { fx: s => RE.parts(s, 1),
            after: [
              { who: 'mage', mood: 'casting', text: "One, two, three!" },
              { say: "Three white stones hiss up out of the river, and everyone gets across dry." },
              { who: 'mage', mood: 'giggle', text: "I was so sure the middle one would go. Look, it's still there!" },
            ], gain: "+1 material" },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { say: "The middle stone melts while they're on it, and everyone burns a foot." },
              { who: 'mage', mood: 'flustered', text: "Sorry! Sorry, I made the middle one too thin." },
            ], gain: "Everyone -15% HP" } },
        { label: "Let Simon jump", sub: "50/50: +30 gold, or Simon loses 60 HP", odds: 0.5,
          win: { fx: s => RE.gold(s, 30),
            after: [
              { say: "He lands on the far side on one foot and bows." },
              { who: 'duelist', mood: 'bow', text: "Thirty, please." },
              { who: 'archer', mood: 'sulking', text: "Ugh. Fine." },
            ], gain: "+30 gold" },
          lose: { fx: s => RE.hurt(s, 'duelist', 60),
            after: [
              { say: "He lands one boot short." },
              { who: 'duelist', mood: 'hurt', text: "Ow, get it off! Yeah, you were right. Get it off first!" },
            ], gain: "Simon -60 HP" } },
        { label: "Walk round", sub: "Nothing gained, nothing lost",
          after: [{ who: 'healer', mood: 'neutral', text: "There's a bridge about an hour upriver. We're walking." }] },
      ],
    },

    // ---- a party moment: the sword is warm
    warmSword: {
      title: "THE WARM SWORD", act: 6, when: s => RE.all5(s),
      talk: [
        { say: "This close to the hollow, {hero}'s sword is hot in its sheath. He hasn't said anything." },
        { who: 'mage', mood: 'worried', text: "You keep taking your hand off your sword. Is it hot?" },
        { who: 'hero', mood: 'neutral', text: "It's fine." },
        { who: 'mage', mood: 'pout', text: "Then why do you keep switching hands?" },
      ],
      choices: [
        { label: "Tell her", sub: "{hero} and Sophie: bond +1. {hero} heals 15% of max HP", fx: s => { RE.bond(s, 'hero', 'mage', 1); const h = s.hpMax || 0; s.hp = Math.min(h, s.hp + Math.round(h * 0.15)); },
          after: [
            { who: 'hero', mood: 'worried', text: "Yeah, it's hot. It kind of wants to go up there." },
            { who: 'mage', mood: 'determined', text: "Then I'll walk on that side of you." },
            { say: "She gives him her water bottle and won't take it back." },
          ], gain: "{hero} and Sophie: bond +1  ·  {hero} heals 15% of max HP" },
        { label: "Make a joke of it", sub: "+1 Honey", fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'hero', mood: 'smirk', text: "Saves on firewood." },
            { who: 'mage', mood: 'pout', text: "Here, have half of mine. You can put the sword down while you eat." },
            { say: "She hands him a jar of honey and watches until he eats some." },
          ], gain: "+1 Honey" },
        { label: "Hand it to Simon to hold", sub: "Nothing gained, nothing lost",
          after: [
            { who: 'duelist', mood: 'surprised', text: "Wait, it's ice cold for me." },
            { say: "He hands it back pretty fast. Nobody says anything about it." },
          ] },
      ],
    },

    // ---- a party moment (the long one): the eggshell
    eggshell: {
      title: "THE EGGSHELL", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'surprised', text: "Wait, that's not a hut, that's an eggshell." },
        { who: 'mage', mood: 'surprised', text: "We could all fit in there!" },
        { who: 'healer', mood: 'neutral', text: "It's dry inside, and out of the wind." },
        { say: "They climb in. Tess runs her hand along the inside of the shell." },
        { who: 'archer', mood: 'neutral', text: "There's drawings scratched in here." },
        { say: "They show people in wide hats walking small dragons on leads." },
        { who: 'mage', mood: 'worried', text: "So they used to herd them?" },
        { who: 'duelist', mood: 'neutral', text: "Look at the hats. Those are the ash people." },
        { who: 'healer', mood: 'sad', text: "So it used to be theirs." },
        { who: 'hero', mood: 'neutral', text: "And now they feed it." },
        { say: "Nobody talks for a while. The wind blows around the shell." },
      ],
      choices: [
        { label: "Sleep in it", sub: "Everyone heals 30% of max HP", fx: s => RE.all(s, 0.3),
          after: [
            { say: "It's the best night's sleep any of them have had since they left town." },
            { who: 'archer', mood: 'neutral', text: "Even the walls are warm." },
          ], gain: "Everyone heals 30% of max HP" },
        { label: "Sophie copies the drawings", sub: "Everyone +1 Focus next fight", fx: s => { Bank.story.herders = true; RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { who: 'mage', mood: 'determined', text: "I'm copying every one. Someone should have these." },
            { say: "She draws until it gets dark, and then Celestia holds up a lantern so she can keep going." },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Simon adds a drawing of himself", sub: "{hero} and Simon: bond +2", fx: s => RE.bond(s, 'hero', 'duelist', 2),
          after: [
            { who: 'duelist', mood: 'sly', text: "There, that's me with my sword. Looking good." },
            { who: 'hero', mood: 'smirk', text: "Your head's bigger than the dragon." },
            { who: 'duelist', mood: 'laughing', text: "Yeah, I messed up the dragon." },
          ], gain: "{hero} and Simon: bond +2" },
      ],
    },
  });
})();
