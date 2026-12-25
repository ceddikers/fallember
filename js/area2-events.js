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
        { who: 'healer', mood: 'amused', text: 'Sophie? What are you doing down there?' },
        { who: 'mage', mood: 'happy', text: "Guess who it is. No, wait, I haven't done the hair yet. ...There." },
        { who: 'hero', mood: 'neutral', text: 'Is that me?' },
        { who: 'mage', mood: 'happy', text: "Yes! Don't touch your hair. I'm still doing the back." },
        { who: 'archer', mood: 'aiming', text: 'Can I shoot it?' },
        { who: 'mage', mood: 'pout', text: 'No!' },
      ],
      choices: [
        { label: 'Let her finish it', sub: 'Sophie starts the next fight with 2 more Focus', fx: s => RE.next(s, 'mage', { startFocus: 2 }),
          after: [
            { who: 'mage', mood: 'giggle', text: 'Done! I even gave him your grumpy face.' },
            { who: 'healer', mood: 'amused', text: "That's the face you make when I ask you to get up for watch." },
            { say: 'The wind blows it away about an hour later. She looks back at the spot twice.' },
          ], gain: 'Sophie: +2 Focus next fight' },
        { label: 'Let Tess have it', sub: 'Tess starts the next fight with 3 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', text: 'Right between the eyes.' },
            { who: 'mage', mood: 'sad', text: 'I just made those eyes!' },
            { who: 'archer', mood: 'neutral', text: "...I'm sorry. Show me how you did the eyes? I'll make you some more." },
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
        { who: 'archer', mood: 'neutral', text: "Hey, there's a sword stuck in the ground over here. It's one like yours." },
        { who: 'hero', mood: 'neutral', text: "It's cold. Like the one the lantern man took to the Abbey." },
        { who: 'healer', mood: 'sad', text: "Somebody's tied a cloth round the handle. I think it's a grave." },
        { who: 'duelist', mood: 'neutral', text: 'With his own sword?' },
        { who: 'healer', mood: 'sad', text: "That's how you'd know whose it was." },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. Chipped blade: {hero}'s attacks deal 15% less until the next rest", fx: s => { RE.parts(s, 2); RE.chip(s); },
          after: [
            { who: 'hero', mood: 'worried', text: "Okay. My sword won't stop shaking." },
            { who: 'healer', mood: 'stern', text: "It's a grave." },
            { who: 'hero', mood: 'neutral', text: "I know. I hoped you'd tell me I was wrong." },
            { say: 'He takes it apart for materials that night. His sword keeps shaking until morning.' },
          ], gain: '+2 materials  ·  Chipped blade until the next rest' },
        { label: 'Bury it properly', sub: 'Everyone loses 10% of max HP. {hero}\'s ultimate starts full next fight', fx: s => { RE.all(s, -0.1); RE.ring(s, 'hero'); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'Ow. The ash is still hot underneath.' },
            { who: 'healer', mood: 'smile', text: "Give me your gloves, I'll knock the ash out of them." },
            { who: 'duelist', mood: 'neutral', text: "Just this corner left. Hold the cloth out of the way for me?" },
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
        { who: 'duelist', mood: 'cold', text: "Oh, great. It's him." },
        { who: 'rival', mood: 'grin', text: 'Matchstick! You made it all the way out here!' },
        { who: 'hero', mood: 'neutral', text: "Where'd you even get an apple?" },
        { who: 'rival', mood: 'posing', text: 'Never mind the apple. You and me, right now. Land one hit on me and I\'ll give you forty gold.' },
        { who: 'duelist', mood: 'neutral', text: "He does that little hop before he comes in. Watch his feet." },
      ],
      choices: [
        { label: 'Take the bet', sub: '{hero} loses 40 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 40); },
          after: [
            { who: 'rival', mood: 'laughing', text: 'Ha! Okay, okay, you got me. I hit you like three times first, though.' },
            { who: 'hero', mood: 'neutral', text: "I know. I'm going to spend the first ten on bandages." },
            { who: 'rival', mood: 'annoyed', text: 'Fine, here. This doesn\'t count for the score, by the way.' },
            { say: 'He pays the forty and goes back to eating his apple.' },
          ], gain: '+40 gold  ·  {hero} -40 HP' },
        { label: 'Double it', sub: '{hero} loses 80 HP. +80 gold', fx: s => { RE.hurt(s, 'hero', 80); RE.gold(s, 80); },
          after: [
            { who: 'rival', mood: 'grin', text: 'Eighty? Now we\'re talking!' },
            { who: 'mage', mood: 'worried', text: 'Wait, how many times is he allowed to hit you?' },
            { who: 'hero', mood: 'neutral', text: "...Could you ask him while I catch my breath?" },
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
        { who: 'archer', mood: 'surprised', text: 'Is that lightning glass?' },
        { name: 'THE GLASSMAKER', text: 'The good stuff. Forty gold if you get this wheel out before it cooks the lot.' },
        { who: 'duelist', mood: 'bow', text: 'Let me carry you out of there first, madam.' },
        { name: 'THE GLASSMAKER', text: "I'm not the one that's stuck, love." },
      ],
      choices: [
        { label: 'Lift the cart out', sub: '{hero} loses 30 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 30); RE.gold(s, 40); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'Ow. The wheel\'s hot.' },
            { say: 'The cart comes up with a clank. She pays them forty out of a tin, all in small coins.' },
          ], gain: '+40 gold  ·  {hero} -30 HP' },
        { label: 'Have Sophie freeze the crack', sub: "Cold hands: the next fight's timing windows are 15% smaller. +40 gold, +1 Storm Glass", fx: s => { RE.cold(s); RE.gold(s, 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Okay, ice. But not too much ice...' },
            { say: 'The crack hisses and goes white, and the wheel rolls out over the ice.' },
            { name: 'THE GLASSMAKER', text: "There it goes! Here's your forty. And take a piece of the good glass." },
            { who: 'mage', mood: 'flustered', text: "Could you put it in my bag? I can't feel my fingers." },
            { who: 'healer', mood: 'neutral', text: "Give them here. Can you feel me doing this?" },
            { who: 'mage', mood: 'neutral', text: "Yes. Don't stop yet." },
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
        { who: 'healer', mood: 'neutral', text: 'You could cook on that.' },
        { who: 'archer', mood: 'grin', text: 'I\'ve got eggs.' },
        { who: 'hero', mood: 'neutral', text: 'From where?' },
        { who: 'archer', mood: 'neutral', text: "A nest back there. You held the ladder, remember?" },
      ],
      choices: [
        { label: 'Cook on it', sub: '50/50: everyone heals 30% of max HP, or it blows up and everyone loses 15%', odds: 0.5,
          win: { fx: s => RE.all(s, 0.3),
            after: [
              { who: 'archer', mood: 'laughing', text: "Who likes the runny ones? I saved you two, Sophie." },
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
        { who: 'duelist', mood: 'surprised', text: "There's little faces in that hole. Like four of them." },
        { who: 'healer', mood: 'worried', text: "And that's their mother growling. Nobody move fast." },
        { who: 'duelist', mood: 'surprised', text: 'Where?' },
        { who: 'archer', mood: 'neutral', text: 'Behind you.' },
        { who: 'duelist', mood: 'worried', text: '...Right.' },
      ],
      choices: [
        { label: 'Let Celestia sing to them', sub: 'Celestia and Tess: bond +2', fx: s => RE.bond(s, 'healer', 'archer', 2),
          after: [
            { say: 'Celestia sings something low. The pups go back down the hole one at a time.' },
            { who: 'archer', mood: 'surprised', text: 'How did you do that?' },
            { who: 'healer', mood: 'teasing', text: "Same song I used to sing to you." },
            { who: 'archer', mood: 'neutral', text: "I remember the song. I don't remember growling at you." },
            { who: 'healer', mood: 'neutral', text: "You were very tired." },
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
            { who: 'hero', mood: 'neutral', text: "Simon, come back to me. Nice and slow. I've got hold of your coat." },
            { say: 'It takes forever, and the ash is hot through their boots.' },
          ], gain: 'Everyone -5% HP' },
      ],
    },

    // ---- the ash people: a Herder on the ridge
    herder: {
      title: 'THE HERDER ON THE RIDGE', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'There\'s one of the masked ones up on the ridge. It\'s got a long pole.' },
        { who: 'mage', mood: 'worried', text: 'Is it watching us?' },
        { who: 'archer', mood: 'aiming', text: 'I can hit it from here.' },
        { who: 'healer', mood: 'stern', text: "It isn't doing anything, Tess." },
        { who: 'hero', mood: 'neutral', text: "It's looking at my sword. Tess, keep an eye on it, will you?" },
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
              { who: 'mage', mood: 'sad', text: "I wish we'd waved first. I think it would've waved back." },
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
        { who: 'duelist', mood: 'smirk', text: 'Hey, a watchtower. Last one to the top carries the pack tomorrow.' },
        { who: 'hero', mood: 'determined', text: 'You\'re on.' },
        { who: 'healer', mood: 'angry', text: 'Simon! The stairs are burnt through! Both of you, get back here!' },
        { who: 'mage', mood: 'flustered', text: "And they're gone. I guess we're climbing too." },
        { who: 'duelist', mood: 'laughing', text: 'I won!' },
        { who: 'hero', mood: 'neutral', text: 'You climbed up the outside.' },
        { who: 'duelist', mood: 'smirk', text: 'Still counts.' },
        { who: 'archer', mood: 'neutral', text: "Look over there. See that ridge, under the storm? That's where we're going." },
        { who: 'mage', mood: 'worried', text: 'Wait, is something moving up in the wound? Right over it?' },
        { who: 'archer', mood: 'surprised', text: "...It's gone now. It was big." },
        { who: 'healer', mood: 'neutral', text: "We're camping here tonight. And somebody's keeping watch." },
      ],
      choices: [
        { label: '{hero} keeps watch', sub: '{hero} loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'hero', 0.2); allBut(s, 'hero', 0.25); },
          after: [
            { say: 'He sits at the top all night with his sword on his knees, watching the ridge.' },
            { who: 'mage', mood: 'happy', text: "I made you tea. It got cold on the way up, sorry." },
            { who: 'hero', mood: 'neutral', text: "There's two cups." },
            { who: 'mage', mood: 'neutral', text: "Well, it was a long climb. Mind if I stay for a bit?" },
          ], gain: 'Everyone else heals 25%  ·  {hero} -20% HP' },
        { label: 'Simon keeps watch', sub: 'Simon loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'duelist', 0.2); allBut(s, 'duelist', 0.25); },
          after: [
            { who: 'duelist', mood: 'neutral', text: "I'll take it. Go to sleep. And give me that pack, I did cheat a little on the stairs." },
            { say: 'In the morning he\'s asleep on his feet with his sword out, still facing the ridge.' },
          ], gain: 'Everyone else heals 25%  ·  Simon -20% HP' },
        { label: 'Nobody keeps watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'healer', mood: 'tired', text: "All right. But I'm sleeping light." },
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
        { who: 'healer', mood: 'stern', text: 'No.' },
        { who: 'hero', mood: 'neutral', text: "Tess, you're grinning. Put your arrows away." },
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
              { who: 'healer', mood: 'stern', text: 'Everyone sit down. I said no.' },
            ], gain: 'Someone -50 HP' } },
        { label: 'Pull up a rod and take it', sub: '+1 Storm Glass. Sophie starts the next fight with 2 more Focus', fx: s => { RE.mat(s, 'stormGlass', 1); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'duelist', mood: 'smirk', text: 'There\'s glass on the tip. The lightning made that.' },
            { who: 'mage', mood: 'happy', text: "Can I hold it? Just till we get to the bend?" },
            { who: 'duelist', mood: 'neutral', text: "I'll want it back at the bend, Sophie." },
            { say: 'She ends up carrying it for the next mile.' },
          ], gain: '+1 Storm Glass  ·  Sophie: +2 Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: "Fine. It would've been really cool." }] },
      ],
    },

    // ---- a test of hands (the archer): a kite tangled in a rope
    tangle: {
      title: 'THE TANGLED KITE', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'worried', text: 'Something\'s screaming up on that post.' },
        { who: 'archer', mood: 'neutral', text: 'It\'s a Storm Kite. It\'s caught in an old rope.' },
        { who: 'duelist', mood: 'neutral', text: "It doesn't sound happy about it." },
        { who: 'archer', mood: 'aiming', text: "I can cut the rope from here. But if it panics, it's coming right at us." },
        { who: 'mage', mood: 'worried', text: "We can't just leave it up there." },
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
              { who: 'archer', mood: 'hurt', text: "Sophie? Did it catch you? Come on, let me see." },
            ], gain: 'Everyone -10% HP' } },
        { label: 'Simon climbs up', sub: 'Simon loses 40 HP. +1 Storm Glass', fx: s => { RE.hurt(s, 'duelist', 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Hold still, friend. I\'m helping.' },
            { say: 'It doesn\'t hold still. He comes down with a burnt sleeve and a bit of glass.' },
            { who: 'duelist', mood: 'neutral', text: "I liked this shirt." },
            { who: 'mage', mood: 'neutral', text: "I've got some blue thread. It won't quite match." },
            { who: 'duelist', mood: 'neutral', text: "Blue's fine. Thank you." },
          ], gain: '+1 Storm Glass  ·  Simon -40 HP' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'mage', mood: 'sad', text: 'Someone will help it. Right?' }] },
      ],
    },

    // ---- the ash people: a Gleaner camp
    ashCamp: {
      title: 'THE ASH CAMP', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Get down.' },
        { who: 'mage', mood: 'surprised', text: 'What? Where?' },
        { who: 'archer', mood: 'neutral', text: "By the rocks. There's a camp." },
        { who: 'mage', mood: 'neutral', text: "They're sorting embers. All the little ones go in one basket." },
        { who: 'archer', mood: 'neutral', text: 'What for?' },
        { who: 'mage', mood: 'worried', text: "I don't know. When a basket's full, they turn it to face uphill." },
        { who: 'hero', mood: 'neutral', text: "My sword's getting warm." },
        { who: 'archer', mood: 'neutral', text: 'Then keep it down.' },
      ],
      choices: [
        { label: 'Watch from the rocks', sub: 'Nothing. Sophie writes it down',
          after: [
            { say: 'They watch until the fire goes out. The baskets go up the ridge on long poles.' },
            { who: 'mage', mood: 'determined', text: "I got as far as the second basket. Tess, how many did you count?" },
          ] },
        { label: 'Leave a jar of honey at the edge', sub: '-1 Honey. +2 materials in the morning', need: s => Bank.pouch && Bank.pouch.honey > 0, needSay: 'No honey in the pouch',
          fx: s => { RE.bottle('honey', -1); RE.parts(s, 2); },
          after: [
            { say: 'In the morning the jar is gone. There are two bits of cold slag where it was, set in a neat row.' },
            { who: 'healer', mood: 'smile', text: "They left two. One for each of us who went up there, maybe." },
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
              { who: 'duelist', mood: 'neutral', text: "Here, give it to me for a minute. Let your hand rest." },
              { who: 'hero', mood: 'worried', text: "Simon, I let go of it. Look." },
            ], gain: '+50 gold  ·  Chipped blade until the next rest' } },
      ],
    },

    // ---- someone in trouble: a ram stuck in glass
    ramGlass: {
      title: 'THE RAM IN THE GLASS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'That ram\'s horn is stuck in the glass.' },
        { who: 'archer', mood: 'neutral', text: "The lightning turns the sand to glass. He must've run into it before it cooled." },
        { who: 'duelist', mood: 'smirk', text: 'Leave this to me. Animals love me.' },
        { say: 'The ram tries to kick him in the face.' },
        { who: 'duelist', mood: 'neutral', text: 'Most animals.' },
      ],
      choices: [
        { label: 'Break the glass', sub: '{hero} loses 30 HP. +1 material', fx: s => { RE.hurt(s, 'hero', 30); RE.parts(s, 1); },
          after: [
            { say: 'The glass breaks on the third hit. The ram gets free and kicks the closest person, which is him.' },
            { who: 'hero', mood: 'hurt', text: 'Ow! You\'re welcome, I guess.' },
            { who: 'archer', mood: 'neutral', text: "He lost a bit of horn. Here. After that kick, I think it's yours." },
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
        { who: 'archer', mood: 'neutral', text: 'So you want to wait and see?' },
        { who: 'healer', mood: 'stern', text: "I want one look before we do something we can't undo." },
        { who: 'archer', mood: 'angry', text: 'My village is right under that thing.' },
        { who: 'healer', mood: 'sad', text: 'I know where it is, Tess. I was there with you.' },
        { who: 'mage', mood: 'worried', text: 'Should we... give them a minute?' },
        { who: 'duelist', mood: 'neutral', text: "I think they're waiting for you, {hero}." },
      ],
      choices: [
        { label: 'Back Tess', sub: 'Tess starts the next fight with 2 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: "Tess is right. I'm closing it." },
            { who: 'healer', mood: 'sad', text: "I thought you'd at least want to know." },
            { who: 'hero', mood: 'neutral', text: "I do. I'm scared she'll go home and there won't be a village left." },
          ], gain: 'Tess: +2 Focus next fight' },
        { label: 'Back Celestia', sub: 'Celestia starts the next fight with 2 more Focus', fx: s => RE.next(s, 'healer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'Let\'s look first, then decide.' },
            { who: 'archer', mood: 'sulking', text: "And what do I tell them if we're too late?" },
            { who: 'hero', mood: 'neutral', text: "You won't have to do that by yourself. I'll go with you." },
          ], gain: 'Celestia: +2 Focus next fight' },
        { label: 'Say nothing', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'archer', mood: 'sulking', text: 'Thanks for the help.' },
            { who: 'healer', mood: 'stern', text: "I asked because I wanted to know what you thought." },
            { say: 'Neither of them talks to him for the rest of the afternoon.' },
          ] },
      ],
    },

    // ---- something left: the feather
    feather: {
      title: 'THE FEATHER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Is that a feather? It\'s as long as you are!' },
        { who: 'archer', mood: 'determined', text: "There's claw marks in the rock. They're fresh." },
        { who: 'duelist', mood: 'neutral', text: 'It\'s the thing from the woods, isn\'t it.' },
        { who: 'archer', mood: 'cocky', text: 'Probably. I want it for my hair.' },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. A keepsake: Tess's timing windows when she draws are 50% wider", fx: s => { RE.parts(s, 2); RE.keep(s, 'kHawkFeather'); },
          after: [
            { say: 'She ties it in behind her ear. It hangs down past her knees.' },
            { who: 'archer', mood: 'cocky', text: 'Well?' },
            { who: 'mage', mood: 'happy', text: "Turn round. Oh, Tess, wait, hold still. I want to draw you like that." },
            { who: 'healer', mood: 'worried', text: 'Whatever lost that is going to want it back.' },
          ], gain: '+2 materials  ·  Keepsake: Hawk Feather' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: "I know exactly where I'd have put it." },
          { who: 'mage', mood: 'neutral', text: "Behind your left ear, right?" },
          { who: 'archer', mood: 'neutral', text: "Yeah. You do know me." }] },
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
        { who: 'mage', mood: 'worried', text: "Is that why the roof's black?" },
        { name: 'A SHEPHERD', text: 'They set it on fire. Twice last month.' },
        { who: 'duelist', mood: 'neutral', text: "The little one's staring at my mask." },
        { who: 'hero', mood: 'smirk', text: "You keep making faces at him through the holes." },
        { say: 'Something screams over the roof, and then something hits the door hard.' },
        { who: 'archer', mood: 'determined', text: 'That\'s two of them, maybe more.' },
        { who: 'healer', mood: 'stern', text: "We're not leaving these people alone with that." },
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
        { label: 'Sophie grounds the roof', sub: 'Everyone heals 50% of max HP. Sophie is worn out: she starts the next 2 fights with half Focus', fx: s => { RE.weary(s, 'mage'); RE.all(s, 0.5); },
          after: [
            { who: 'mage', mood: 'casting', text: 'If I can get stone over the whole roof...' },
            { say: 'Stone grows up the walls and over the roof. The next bolt hits it and goes straight into the ground.' },
            { who: 'mage', mood: 'flustered', text: "Could somebody wake me up when there's food? I don't think I'm going to make it." },
            { name: 'A SHEPHERD', text: 'Sleep here. All of you.' },
          ], gain: 'Everyone heals 50% of max HP  ·  Sophie: half Focus for 2 fights' },
        { label: 'Stay the night with them', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { say: 'Nothing gets through the door. They sleep in a pile with the sheep.' },
            { who: 'archer', mood: 'neutral', text: "I've got wool in my mouth." },
            { who: 'healer', mood: 'smile', text: 'You were hugging one.' },
            { who: 'archer', mood: 'surprised', text: "...Well, it was shivering." },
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
        { who: 'healer', mood: 'worried', text: "It can't see. It's heading right for the edge." },
        { who: 'mage', mood: 'worried', text: 'Do they bite?' },
        { who: 'archer', mood: 'neutral', text: 'Not with that on.' },
      ],
      choices: [
        { label: "Pull it off", sub: "{hero} loses 30 HP. Everyone +1 Focus next fight", fx: s => { RE.hurt(s, 'hero', 30); RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { say: "The helmet comes off with a pop. The whelp bites the first thing it sees." },
            { who: 'hero', mood: 'hurt', text: "Ow! That's my hand! Let go!" },
            { who: 'mage', mood: 'happy', text: "Aw, I think he likes you." },
            { who: 'hero', mood: 'neutral', text: "Could you get him to like my other hand for a bit?" },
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
            { who: 'duelist', mood: 'sly', text: "Sophie, how would this look on my mask?" },
            { who: 'mage', mood: 'neutral', text: "I want to see if it'll fit." },
          ], gain: "+1 material" },
      ],
    },

    // ---- a gamble: loose gold up a slope
    looseGold: {
      title: "LOOSE GOLD", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "There's coins all the way up that slope." },
        { who: 'archer', mood: 'worried', text: 'Is that heap breathing?' },
        { who: 'duelist', mood: 'neutral', text: 'What heap?' },
        { who: 'archer', mood: 'worried', text: 'The one the coins go up to.' },
        { who: 'healer', mood: 'stern', text: 'Nobody touch anything.' },
        { who: 'duelist', mood: 'smirk', text: 'One handful. I can reach the loose ones from here.' },
      ],
      choices: [
        { label: "Take a handful", sub: "+40 gold", fx: s => RE.gold(s, 40),
          after: [
            { say: "He fills one pocket and tiptoes back." },
            { who: 'duelist', mood: 'laughing', text: "See? Nothing happened." },
            { who: 'archer', mood: 'neutral', text: "I can hear the money when you walk. Come here, put it in this sock." },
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
                { who: 'healer', mood: 'stern', text: 'I said nobody touch anything.' },
                { who: 'duelist', mood: 'smirk', text: "Here, let me carry yours. I did get you into it." },
              ], gain: "+70 gold" } } },
        { label: "Put one of your own coins on the heap", sub: "-10 gold. Everyone heals 15% of max HP", need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); RE.all(s, 0.15); },
          after: [
            { who: 'mage', mood: 'neutral', text: "This one's for whoever's sleeping there. So they don't feel robbed." },
            { say: "Something under the heap lets out a long breath. The air on the slope turns warm, and everyone feels better." },
          ], gain: "Everyone heals 15% of max HP  ·  -10 gold" },
      ],
    },

    // ---- something left: a camp gone grey
    greyCamp: {
      title: "THE OLD CAMP", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "This camp's old. The fire's been out for months." },
        { who: 'mage', mood: 'worried', text: 'Five bedrolls.' },
        { who: 'healer', mood: 'sad', text: 'Same as us.' },
        { who: 'duelist', mood: 'neutral', text: "There's a note under that stone." },
      ],
      choices: [
        { label: "Read the note", sub: "Everyone +1 Focus next fight", fx: s => RE.next(s, 'all', { startFocus: 1 }),
          after: [
            { who: 'mage', mood: 'sad', text: "\"Went up to see it. We'll be back by dark, keep the fire going.\"" },
            { say: "Nobody says anything for a while." },
            { who: 'hero', mood: 'determined', text: "When we get back down, I want to come by here again. See if anybody's been back." },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Rest here", sub: "Everyone heals 25% of max HP", fx: s => RE.all(s, 0.25),
          after: [
            { say: "They sleep in their own bedrolls, next to the five gray ones." },
            { who: 'healer', mood: 'tired', text: "I'll stay up a while. Anybody want company?" },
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
        { who: 'mage', mood: 'worried', text: 'Are they taking the embers up to it?' },
        { who: 'healer', mood: 'sad', text: 'Looks like it.' },
        { who: 'mage', mood: 'worried', text: 'Why?' },
        { who: 'hero', mood: 'neutral', text: "...My sword's pulling that way too." },
      ],
      choices: [
        { label: "Hide and watch", sub: "Lie down for an hour. Everyone heals 20% of max HP", fx: s => RE.all(s, 0.2),
          after: [
            { say: "It takes an hour for the line to pass. The last one stops, looks straight at their rock, and walks on." },
            { who: 'duelist', mood: 'cold', text: "It looked right at us. Did you see?" },
            { who: 'archer', mood: 'neutral', text: "Yeah. It waited for you to get your head down." },
          ], gain: "Everyone heals 20% of max HP" },
        { label: "Follow at a distance", sub: "+2 materials", fx: s => RE.parts(s, 2),
          after: [
            { say: "They take a path nobody would ever find on their own. Bits of slag fall off the braziers as they go." },
            { who: 'archer', mood: 'neutral', text: "I can get us up there. Simon, help me remember. Which way after the split?" },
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
        { who: 'mage', mood: 'surprised', text: "That whole river is embers? It's barely moving." },
        { who: 'duelist', mood: 'smirk', text: "I can jump that." },
        { who: 'archer', mood: 'neutral', text: "You can't." },
        { who: 'duelist', mood: 'sly', text: 'Thirty gold says I can.' },
        { who: 'archer', mood: 'grin', text: 'Thirty gold says you lose a boot.' },
        { who: 'mage', mood: 'determined', text: 'Or I could freeze some stepping stones. Like three of them, in a row.' },
      ],
      choices: [
        { label: "Sophie freezes stepping stones", sub: "50/50: everyone crosses and +3 materials, or everyone loses 15% of max HP", odds: 0.5,
          win: { fx: s => RE.parts(s, 3),
            after: [
              { who: 'mage', mood: 'casting', text: "One, two, three!" },
              { say: "Three white stones hiss up out of the river, and everyone gets across dry." },
              { who: 'mage', mood: 'giggle', text: "I was so sure the middle one would go." },
              { who: 'duelist', mood: 'neutral', text: "Sophie, I'm still standing on it." },
            ], gain: "+3 materials" },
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
              { who: 'archer', mood: 'sulking', text: "All right, come get it. Same way back." },
            ], gain: "+30 gold" },
          lose: { fx: s => RE.hurt(s, 'duelist', 60),
            after: [
              { say: "He lands one boot short." },
              { who: 'duelist', mood: 'hurt', text: "Ow, ow! Tess, help me get this boot off. You can have the thirty." },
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
        { who: 'mage', mood: 'worried', text: 'Is your sword hot? You keep taking your hand off it.' },
        { who: 'hero', mood: 'neutral', text: "It's fine." },
        { who: 'mage', mood: 'pout', text: "You keep changing hands. Is it burning you?" },
      ],
      choices: [
        { label: "Tell her", sub: "{hero} and Sophie: bond +1. {hero} heals 15% of max HP", fx: s => { RE.bond(s, 'hero', 'mage', 1); const h = s.hpMax || 0; s.hp = Math.min(h, s.hp + Math.round(h * 0.15)); },
          after: [
            { who: 'hero', mood: 'worried', text: "Yeah, it's hot. It kind of wants to go up there." },
            { who: 'mage', mood: 'worried', text: "Oh. Is it hard to hold on to?" },
            { who: 'mage', mood: 'determined', text: "Here, give me your bag. I'll walk on that side in case you need a hand." },
            { say: "She gives him her water bottle and won't take it back." },
          ], gain: "{hero} and Sophie: bond +1  ·  {hero} heals 15% of max HP" },
        { label: "Make a joke of it", sub: "+1 Honey", fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'hero', mood: 'smirk', text: "Saves on firewood." },
            { who: 'mage', mood: 'pout', text: "That's very funny. When did you last eat? Here." },
            { say: "She hands him a jar of honey and watches until he eats some." },
          ], gain: "+1 Honey" },
        { label: "Hand it to Simon to hold", sub: "Nothing gained, nothing lost",
          after: [
            { who: 'duelist', mood: 'surprised', text: "Wait, it's ice cold for me." },
            { who: 'hero', mood: 'neutral', text: "Are you sure?" },
            { who: 'duelist', mood: 'neutral', text: "Feel my hand. Here, before it warms up." },
            { say: "He hands it back pretty fast. Nobody says anything about it." },
          ] },
      ],
    },

    // ---- a party moment (the long one): the eggshell
    eggshell: {
      title: "THE EGGSHELL", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'surprised', text: "Wait, that's not a hut. That's an eggshell." },
        { who: 'mage', mood: 'surprised', text: "We could all fit in there!" },
        { who: 'healer', mood: 'neutral', text: "It's dry, too." },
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
            { who: 'archer', mood: 'neutral', text: "Even the walls are warm. I woke up with my cheek stuck to one." },
          ], gain: "Everyone heals 30% of max HP" },
        { label: "Sophie copies the drawings", sub: "Everyone +1 Focus next fight", fx: s => { Bank.story.herders = true; RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { who: 'mage', mood: 'determined', text: "I'll just do the one with the baby dragon. Then I'm done, I promise." },
            { who: 'healer', mood: 'neutral', text: "You said that three dragons ago. I'll get the lamp." },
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
