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
        { who: 'healer', mood: 'amused', text: 'Where did the mage go? Oh. She\'s sitting in the ash.' },
        { who: 'mage', mood: 'happy', text: 'I\'m making someone. This is the head. And the hair, see? It sticks up.' },
        { who: 'hero', mood: 'neutral', text: 'Is that me?' },
        { who: 'mage', mood: 'happy', text: 'Who else has hair like that?' },
        { who: 'archer', mood: 'aiming', text: 'Can I shoot it?' },
        { who: 'mage', mood: 'pout', text: 'No!' },
      ],
      choices: [
        { label: 'Let her finish it', sub: 'Mage starts the next fight with 2 more Focus', fx: s => RE.next(s, 'mage', { startFocus: 2 }),
          after: [
            { who: 'mage', mood: 'giggle', text: 'There. He even looks grumpy.' },
            { who: 'healer', mood: 'amused', text: 'It does look like you.' },
            { say: 'The wind takes it an hour later. She looks back twice.' },
          ], gain: 'Mage: +2 Focus next fight' },
        { label: 'Let the archer have it', sub: 'Archer starts the next fight with 3 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'archer', mood: 'laughing', text: 'Right between the eyes.' },
            { who: 'mage', mood: 'sad', text: 'I made him eyes.' },
            { who: 'archer', mood: 'neutral', text: 'Make another. I\'ll leave that one alone.' },
          ], gain: 'Archer: +3 Focus next fight' },
        { label: 'Give it a sword', sub: 'Hero starts the next fight with 2 more Focus', fx: s => RE.next(s, 'hero', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'He needs one.' },
            { say: 'He presses a stick into the ash hand. The ember at his side hums, once.' },
            { who: 'mage', mood: 'happy', text: 'Now he looks like you.' },
          ], gain: 'Hero: +2 Focus next fight' },
      ],
    },

    // ---- something left: an ember blade, cold, in the ground
    swordGround: {
      title: 'A SWORD IN THE GROUND', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Sword in the ground. Ember blade, like yours.' },
        { who: 'hero', mood: 'neutral', text: 'It\'s cold.' },
        { who: 'healer', mood: 'sad', text: 'Someone put it there. Cloth on the grip means a grave.' },
        { who: 'duelist', mood: 'neutral', text: 'Then nobody\'s coming back for it. The steel\'s good.' },
      ],
      choices: [
        { label: 'Take it', sub: '+2 materials. Hero starts the next fight with no Focus', fx: s => { RE.parts(s, 2); RE.next(s, 'hero', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'hero', mood: 'worried', text: 'My sword won\'t sit still.' },
            { who: 'healer', mood: 'stern', text: 'I said to leave it.' },
            { say: 'He breaks it down for parts that night. His own blade stays restless until morning.' },
          ], gain: '+2 materials  ·  Hero: no Focus next fight' },
        { label: 'Bury it properly', sub: 'Everyone loses 10% of max HP. Hero\'s ultimate starts full next fight', fx: s => { RE.all(s, -0.1); RE.ring(s, 'hero'); },
          after: [
            { who: 'duelist', mood: 'hurt', text: 'The ash is hot under the top.' },
            { who: 'healer', mood: 'smile', text: 'Thank you. All of you.' },
            { say: 'When the last of it is covered, the ember at his side burns warmer than it has in days.' },
          ], gain: 'Everyone -10% HP  ·  Hero: ultimate full next fight' },
        { label: 'Leave it standing', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'hero', mood: 'neutral', text: 'Leave it where they put it.' }] },
      ],
    },

    // ---- a visitor: the rival, eating on a rock
    rivalBet: {
      title: 'THE RIVAL\'S BET', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'cold', text: 'Gold coat. On the rock. Eating.' },
        { who: 'rival', mood: 'grin', text: 'Matchstick! You made it out here. Still one to nothing, by the way. Me.' },
        { who: 'hero', mood: 'neutral', text: 'Where did you get an apple out here?' },
        { who: 'rival', mood: 'posing', text: 'Here\'s a bet. You touch me once before I touch you. Forty gold.' },
        { who: 'duelist', mood: 'neutral', text: 'He\'s fast. Watch his feet, not his sword.' },
      ],
      choices: [
        { label: 'Take the bet', sub: 'Hero loses 40 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 40); },
          after: [
            { who: 'rival', mood: 'laughing', text: 'Ha! Okay, you got me. I got you first, though.' },
            { who: 'hero', mood: 'neutral', text: 'Pay up.' },
            { who: 'rival', mood: 'annoyed', text: 'Fine. One to one. Don\'t get used to it.' },
            { say: 'He pays the forty and goes back to his apple.' },
          ], gain: '+40 gold  ·  Hero -40 HP' },
        { label: 'Double it', sub: 'Hero loses 80 HP. +80 gold', fx: s => { RE.hurt(s, 'hero', 80); RE.gold(s, 80); },
          after: [
            { who: 'rival', mood: 'grin', text: 'Eighty? Now we\'re talking!' },
            { who: 'mage', mood: 'worried', text: 'That\'s a lot of getting hit.' },
            { say: 'It takes four tries. The fourth one lands.' },
            { who: 'rival', mood: 'impressed', text: 'Fine. That one counts. One to one.' },
          ], gain: '+80 gold  ·  Hero -80 HP' },
        { label: '"I don\'t bet."', sub: '+1 potion anyway', fx: s => RE.bottle('potion', 1),
          after: [
            { who: 'rival', mood: 'generous', text: 'Boring! Here. You look like you need this more than I do.' },
            { say: 'He tosses a potion over his shoulder and walks off whistling.' },
          ], gain: '+1 potion' },
      ],
    },

    // ---- someone in trouble: a glassmaker's cart
    glassCart: {
      title: 'THE GLASS CART', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'That cart. The wheel\'s down a crack, and the crack is glowing.' },
        { name: 'THE GLASSMAKER', text: 'I\'m fine, dears. It\'s the glass I\'m worried about. A month of digging in the back.' },
        { who: 'archer', mood: 'neutral', text: 'Lightning glass. She digs it up after storms.' },
        { name: 'THE GLASSMAKER', text: 'Get the wheel out before it cracks and I\'ll pay you forty.' },
        { who: 'duelist', mood: 'bow', text: 'I can carry you clear first, madam.' },
        { name: 'THE GLASSMAKER', text: 'I\'m not the one that\'s stuck, love.' },
      ],
      choices: [
        { label: 'Lift the cart out', sub: 'Hero loses 30 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 30); RE.gold(s, 40); },
          after: [
            { who: 'hero', mood: 'hurt', text: 'The wheel\'s hot.' },
            { say: 'The cart comes up with a clank. She pays them forty from a tin, all of it in small coins.' },
          ], gain: '+40 gold  ·  Hero -30 HP' },
        { label: 'Have the mage freeze the crack', sub: 'Mage has no Focus next fight. +40 gold, +1 Storm Glass', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.gold(s, 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Ice, but not too much ice...' },
            { say: 'The crack hisses and goes white. The wheel rolls out over the ice.' },
            { name: 'THE GLASSMAKER', text: 'Forty, like I said. And take a piece of the good glass.' },
            { who: 'mage', mood: 'flustered', text: 'I need to sit down for a minute.' },
          ], gain: '+40 gold  ·  +1 Storm Glass  ·  Mage: no Focus next fight' },
        { label: 'Let the duelist carry her', sub: '+1 Honey', fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'duelist', mood: 'bow', text: 'Your carriage, madam.' },
            { say: 'She laughs until she has to wipe her eyes, and tells him no.' },
            { say: 'She gives him a jar of honey for making her laugh, and the others lift the cart.' },
          ], gain: '+1 Honey' },
      ],
    },

    // ---- a gamble: the steam vent
    steamVent: {
      title: 'THE STEAM VENT', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'The ground is whistling. There\'s steam coming out of that hole.' },
        { who: 'healer', mood: 'neutral', text: 'You could cook on that.' },
        { who: 'archer', mood: 'grin', text: 'I\'ve got eggs.' },
        { who: 'hero', mood: 'neutral', text: 'From where?' },
        { who: 'archer', mood: 'neutral', text: 'A nest. Back there.' },
      ],
      choices: [
        { label: 'Cook on it', sub: 'Even odds: everyone heals 30% of max HP, or it blows and everyone loses 15%', odds: 0.5,
          win: { fx: s => RE.all(s, 0.3),
            after: [
              { who: 'archer', mood: 'laughing', text: 'Hot eggs! Who wants one?' },
              { say: 'They eat sitting round the vent while it whistles.' },
            ], gain: 'Everyone heals 30% of max HP' },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { who: 'archer', mood: 'surprised', text: 'It\'s shaking. Why is it shaking?' },
              { say: 'The vent coughs and throws hot mud over all of them. The eggs are gone.' },
              { who: 'healer', mood: 'stern', text: 'Out of the mud. Let me see your arms.' },
            ], gain: 'Everyone -15% HP' } },
        { label: 'Have the mage cool it first', sub: 'Mage has no Focus next fight. Everyone heals 20% of max HP', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.2); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Just a little cooler. There.' },
            { who: 'healer', mood: 'smile', text: 'Good. Everyone sit.' },
            { say: 'The eggs come out right. They eat every one.' },
          ], gain: 'Everyone heals 20% of max HP  ·  Mage: no Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: 'Tonight, then. On the fire.' }] },
      ],
    },

    // ---- a burrow of jackal pups, the mother close
    pups: {
      title: 'THE PUPS', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: 'Faces. In that hole. Four little gray ones.' },
        { who: 'healer', mood: 'worried', text: 'And the mother is growling behind that rock. Nobody move fast.' },
        { who: 'duelist', mood: 'surprised', text: 'They\'re so small.' },
        { who: 'archer', mood: 'neutral', text: 'Jackals. Don\'t get between her and the hole.' },
      ],
      choices: [
        { label: 'Let the healer sing them quiet', sub: 'Healer and archer: bond +2', fx: s => RE.bond(s, 'healer', 'archer', 2),
          after: [
            { say: 'The healer hums, low and slow. The pups go back down the hole one at a time.' },
            { who: 'archer', mood: 'surprised', text: 'How did you do that?' },
            { who: 'healer', mood: 'teasing', text: 'Same way I do it with you.' },
            { say: 'The mother lies down behind her rock and lets them pass.' },
          ], gain: 'Healer and archer: bond +2' },
        { label: 'Drive the mother off', sub: 'Fight two jackals now. +40 gold after', fight: { name: 'The mother', kinds: ['jackal', 'jackal'] },
          after: [
            { who: 'archer', mood: 'aiming', text: 'She\'s coming. Her sister too.' },
          ],
          won: { gold: 40,
            after: [
              { who: 'healer', mood: 'sad', text: 'The pups are big enough. They\'ll be all right.' },
              { say: 'Behind the rock is the mother\'s store: coins and buckles, dragged in from old camps.' },
            ], gain: '+40 gold' } },
        { label: 'Back away slowly', sub: 'Everyone loses 5% of max HP', fx: s => RE.all(s, -0.05),
          after: [
            { who: 'hero', mood: 'neutral', text: 'Slowly. Slower.' },
            { say: 'It takes a long time, and the ash is hot through their boots.' },
          ], gain: 'Everyone -5% HP' },
      ],
    },

    // ---- the ash people: a Herder on the ridge
    herder: {
      title: 'THE HERDER ON THE RIDGE', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'On the ridge. One of the masked ones. Long pole.' },
        { who: 'mage', mood: 'worried', text: 'It\'s knocking the ash off its blade. And watching us.' },
        { who: 'archer', mood: 'aiming', text: 'I can reach it from here.' },
        { who: 'healer', mood: 'stern', text: 'It isn\'t doing anything.' },
        { who: 'hero', mood: 'neutral', text: 'It\'s looking at my sword.' },
      ],
      choices: [
        { label: 'Raise a hand', sub: '+1 Ember Shard', fx: s => RE.mat(s, 'emberShard', 1),
          after: [
            { say: 'For a long time nothing happens. Then it lifts its hand back.' },
            { say: 'When they reach the ridge it is gone. A warm stone sits where it stood.' },
          ], gain: '+1 Ember Shard' },
        { label: 'Draw swords', sub: 'Fight an Ashwalker now. +40 gold after', fight: { name: 'The Herder', kinds: ['ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'If it wants the sword, it can try.' },
            { who: 'healer', mood: 'worried', text: 'It\'s coming down.' },
          ],
          won: { gold: 40,
            after: [
              { say: 'Its pole is cold now. There are coins sewn inside its coat, old ones, from before the ash.' },
              { who: 'mage', mood: 'sad', text: 'It was only watching.' },
            ], gain: '+40 gold' } },
        { label: 'Keep walking, keep watching', sub: 'Nothing gained, nothing lost',
          after: [
            { say: 'It watches them all the way to the next hill. The ember at his side hums the whole time.' },
          ] },
      ],
    },

    // ---- the long one: the burnt watchtower
    watchtower: {
      title: 'THE WATCHTOWER', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'smirk', text: 'A watchtower. Last one to the top carries the pack tomorrow.' },
        { who: 'hero', mood: 'determined', text: 'Fine.' },
        { who: 'healer', mood: 'angry', text: 'The stairs are burnt! Both of you, get back here!' },
        { who: 'mage', mood: 'flustered', text: 'They\'re gone. I guess we\'re climbing too.' },
        { who: 'duelist', mood: 'laughing', text: 'Won.' },
        { who: 'hero', mood: 'neutral', text: 'You climbed the outside.' },
        { who: 'duelist', mood: 'smirk', text: 'Still counts. Took me three falls to learn that one.' },
        { who: 'archer', mood: 'neutral', text: 'Look. The storm ridge. That\'s where we\'re going.' },
        { who: 'mage', mood: 'worried', text: 'Is the sky over it moving? Something in the wound is moving.' },
        { who: 'archer', mood: 'neutral', text: 'Gone now. Big, though.' },
        { who: 'healer', mood: 'neutral', text: 'We camp here tonight. Someone keeps watch.' },
      ],
      choices: [
        { label: 'The hero keeps watch', sub: 'Hero loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'hero', 0.2); allBut(s, 'hero', 0.25); },
          after: [
            { say: 'He sits at the top all night with the ember on his knees, watching the ridge.' },
            { who: 'mage', mood: 'happy', text: 'I brought you tea. It\'s gone cold. Sorry.' },
          ], gain: 'Everyone else heals 25%  ·  Hero -20% HP' },
        { label: 'The duelist keeps watch', sub: 'Duelist loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'duelist', 0.2); allBut(s, 'duelist', 0.25); },
          after: [
            { who: 'duelist', mood: 'neutral', text: 'I\'ll watch. Go to sleep.' },
            { say: 'In the morning he is asleep on his feet, mask on, sword out, still facing the ridge.' },
          ], gain: 'Everyone else heals 25%  ·  Duelist -20% HP' },
        { label: 'Nobody keeps watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'healer', mood: 'tired', text: 'Fine. I\'ll sleep light.' },
            { say: 'Nothing comes. Nobody sleeps well either.' },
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
        { who: 'archer', mood: 'neutral', text: 'Iron rods. Somebody stuck them all over this hill.' },
        { who: 'healer', mood: 'worried', text: 'For the lightning. It hits them instead of the sheep.' },
        { who: 'archer', mood: 'cocky', text: 'So if I hold my arrows up next to one...' },
        { who: 'healer', mood: 'stern', text: 'No.' },
        { who: 'hero', mood: 'neutral', text: 'She\'s going to do it anyway.' },
      ],
      choices: [
        { label: 'Stand close when it strikes', sub: 'Even odds: everyone +2 Focus next fight, or someone loses 50 HP', odds: 0.5,
          win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
            after: [
              { say: 'The bolt hits the rod ten steps away. Every hair on the hill stands up.' },
              { who: 'archer', mood: 'laughing', text: 'My arrows are humming!' },
              { who: 'mage', mood: 'surprised', text: 'So is my book.' },
            ], gain: 'Everyone: +2 Focus next fight' },
          lose: { fx: s => { const ks = runParty(s).map(p => p.kind || 'hero'); RE.hurt(s, ks[Math.floor(s.r() * ks.length)], 50); },
            after: [
              { say: 'The bolt jumps off the rod and across the wet grass.' },
              { who: 'healer', mood: 'stern', text: 'Everyone sit down. I said no.' },
            ], gain: 'Someone -50 HP' } },
        { label: 'Pull up a rod and take it', sub: '+1 Storm Glass. Mage starts the next fight with 2 more Focus', fx: s => { RE.mat(s, 'stormGlass', 1); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'duelist', mood: 'smirk', text: 'There\'s glass on the tip. The lightning made it.' },
            { who: 'mage', mood: 'happy', text: 'Can I hold it? Just for a bit?' },
            { say: 'She holds it the whole next mile. Her hair never quite lies flat again.' },
          ], gain: '+1 Storm Glass  ·  Mage: +2 Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: 'Fine. It would have been great, though.' }] },
      ],
    },

    // ---- a test of hands (the archer): a kite tangled in a rope
    tangle: {
      title: 'THE TANGLED KITE', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'worried', text: 'Something\'s screaming up on that post.' },
        { who: 'archer', mood: 'neutral', text: 'Storm Kite. Caught in an old rope.' },
        { who: 'duelist', mood: 'smirk', text: 'It\'s very angry.' },
        { who: 'archer', mood: 'aiming', text: 'I can cut the rope from here. If it bolts, it bolts at us.' },
      ],
      choices: [
        { label: 'The archer cuts the rope', sub: 'Even odds: +2 Storm Glass, or everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.mat(s, 'stormGlass', 2),
            after: [
              { say: 'The arrow cuts the rope clean. The kite drops, catches the wind and is gone.' },
              { who: 'archer', mood: 'cocky', text: 'It left something.' },
              { say: 'Two bits of glass in the grass, still warm from its tail.' },
            ], gain: '+2 Storm Glass' },
          lose: { fx: s => RE.all(s, -0.1),
            after: [
              { say: 'The rope snaps half a second early. The kite comes straight through them.' },
              { who: 'archer', mood: 'hurt', text: 'That one\'s on me.' },
            ], gain: 'Everyone -10% HP' } },
        { label: 'The duelist climbs up', sub: 'Duelist loses 40 HP. +1 Storm Glass', fx: s => { RE.hurt(s, 'duelist', 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Hold still, friend. I\'m helping.' },
            { say: 'It does not hold still. He comes down with the rope, a burnt sleeve and a bit of glass.' },
            { who: 'duelist', mood: 'neutral', text: 'It didn\'t say thank you.' },
          ], gain: '+1 Storm Glass  ·  Duelist -40 HP' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'mage', mood: 'sad', text: 'Someone will help it. Right?' }] },
      ],
    },

    // ---- the ash people: a Gleaner camp
    ashCamp: {
      title: 'THE ASH CAMP', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: 'Get down. Camp, by the rocks.' },
        { who: 'mage', mood: 'surprised', text: 'They\'re sorting embers into baskets. Big ones, small ones.' },
        { who: 'healer', mood: 'worried', text: 'Every basket is pointed uphill.' },
        { who: 'duelist', mood: 'neutral', text: 'They\'re taking them somewhere.' },
        { who: 'hero', mood: 'neutral', text: 'My sword is warm.' },
      ],
      choices: [
        { label: 'Watch from the rocks', sub: 'Nothing. The mage writes it down',
          after: [
            { say: 'They watch until the fire is out. The baskets go up the ridge on long poles.' },
            { who: 'mage', mood: 'determined', text: 'Baskets, uphill, at night. I wrote it all down.' },
          ] },
        { label: 'Leave a jar of honey at the edge', sub: '-1 Honey. +2 materials in the morning', need: s => Bank.pouch && Bank.pouch.honey > 0, needSay: 'No honey in the pouch',
          fx: s => { RE.bottle('honey', -1); RE.parts(s, 2); },
          after: [
            { say: 'In the morning the jar is gone. Two bits of cold slag sit where it was, in a neat row.' },
            { who: 'healer', mood: 'smile', text: 'That was a thank you.' },
          ], gain: '+2 materials  ·  -1 Honey' },
        { label: 'Take a basket', sub: 'Fight two Ashwalkers. +50 gold after. Hero has no Focus next fight', fight: { name: 'The ash camp', kinds: ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'I just want to see what\'s in one.' },
            { say: 'Two of them stand up from the fire with their glaives.' },
          ],
          won: { gold: 50, fx: s => RE.next(s, 'hero', { startFocus: -FOCUS_MAX * 2 }),
            after: [
              { say: 'The basket is full of embers, all of them warm, all of them humming.' },
              { who: 'hero', mood: 'hurt', text: 'My sword won\'t stop shaking.' },
              { who: 'duelist', mood: 'neutral', text: 'It wants the basket. So did they.' },
            ], gain: '+50 gold  ·  Hero: no Focus next fight' } },
      ],
    },

    // ---- someone in trouble: a ram stuck in glass
    ramGlass: {
      title: 'THE RAM IN THE GLASS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'That ram. Its horn is stuck in the glass.' },
        { who: 'archer', mood: 'neutral', text: 'Lightning hit the sand and it ran into it while it cooled.' },
        { who: 'duelist', mood: 'smirk', text: 'Leave this to me. Animals love me.' },
        { say: 'The ram tries to kick him in the face.' },
        { who: 'duelist', mood: 'neutral', text: 'Most animals.' },
      ],
      choices: [
        { label: 'Break the glass', sub: 'Hero loses 30 HP. +1 material', fx: s => { RE.hurt(s, 'hero', 30); RE.parts(s, 1); },
          after: [
            { say: 'The glass breaks on the third hit. The ram is free, and the hero is the closest thing to it.' },
            { who: 'hero', mood: 'hurt', text: 'You\'re welcome!' },
            { who: 'archer', mood: 'neutral', text: 'It left a chip of horn. Keep it.' },
          ], gain: '+1 material  ·  Hero -30 HP' },
        { label: 'The healer sings it calm first', sub: 'Healer has no Focus next fight. +1 material, everyone heals 10% of max HP', fx: s => { RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); RE.parts(s, 1); RE.all(s, 0.1); },
          after: [
            { say: 'She sings low and slow. The ram\'s ears go down. So do the duelist\'s.' },
            { who: 'healer', mood: 'tired', text: 'Now. Gently.' },
            { say: 'It walks off like nothing happened.' },
          ], gain: '+1 material  ·  everyone heals 10% of max HP  ·  Healer: no Focus next fight' },
        { label: 'Leave it', sub: 'Fight it now, already angry', fight: { name: 'The angry ram', kinds: ['ram'] },
          after: [{ say: 'They turn to go. Behind them, glass cracks.' }, { who: 'duelist', mood: 'surprised', text: 'It\'s out. And it remembers my face.' }],
          won: { after: [{ who: 'duelist', mood: 'hurt', text: 'Animals love me. Just not that one.' }] } },
      ],
    },

    // ---- a party moment: which way it should go
    whichWay: {
      title: 'WHICH WAY IT SHOULD GO', act: 5, when: s => RE.all5(s),
      talk: [
        { say: 'The storm opens for a moment. The wound is right above them, bigger than it ever looked from home.' },
        { who: 'archer', mood: 'determined', text: 'We find a way to shut it. That\'s the job.' },
        { who: 'healer', mood: 'neutral', text: 'Not yet. Nobody knows what\'s on the other side.' },
        { who: 'archer', mood: 'neutral', text: 'You want to wait and see?' },
        { who: 'healer', mood: 'stern', text: 'I want to know before we do something we can\'t undo.' },
        { who: 'mage', mood: 'worried', text: 'They\'re still sharing a blanket, right?' },
        { who: 'duelist', mood: 'neutral', text: 'For now.' },
      ],
      choices: [
        { label: 'Back the archer', sub: 'Archer starts the next fight with 2 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'She\'s right. We came to close it.' },
            { who: 'healer', mood: 'sad', text: 'Fine. Write down that I said so.' },
          ], gain: 'Archer: +2 Focus next fight' },
        { label: 'Back the healer', sub: 'Healer starts the next fight with 2 more Focus', fx: s => RE.next(s, 'healer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'We look first. Then we decide.' },
            { who: 'archer', mood: 'sulking', text: 'Looking is how people get eaten.' },
          ], gain: 'Healer: +2 Focus next fight' },
        { label: 'Say nothing', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'archer', mood: 'neutral', text: 'Thanks for the help.' },
            { who: 'healer', mood: 'neutral', text: 'Yes. Thanks.' },
            { say: 'For once they agree on something.' },
          ] },
      ],
    },

    // ---- something left: the feather
    feather: {
      title: 'THE FEATHER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'That\'s a feather. That\'s a feather as long as you.' },
        { who: 'archer', mood: 'determined', text: 'Claw marks in the rock. Fresh.' },
        { who: 'duelist', mood: 'neutral', text: 'The thing from the woods.' },
        { who: 'archer', mood: 'cocky', text: 'I want it. For my hair.' },
      ],
      choices: [
        { label: 'Take it', sub: '+2 materials. The archer wears it', fx: s => RE.parts(s, 2),
          after: [
            { say: 'She ties it in behind her ear. It reaches past her knees.' },
            { who: 'archer', mood: 'cocky', text: 'Well?' },
            { who: 'mage', mood: 'happy', text: 'You look like a queen. A tall queen.' },
            { who: 'healer', mood: 'worried', text: 'The owner will want it back.' },
          ], gain: '+2 materials' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: 'It would have looked good.' }] },
      ],
    },

    // ---- someone in trouble (the long one): the shelter
    shelter: {
      title: 'THE SHELTER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'A hut. There\'s a light on. Someone\'s in there.' },
        { name: 'A SHEPHERD', text: 'In, in! Quick, before the next one!' },
        { say: 'Inside: a mother, two small kids, an old man, and a lot of wet sheep.' },
        { name: 'A SHEPHERD', text: 'Kites. They come down when the storm\'s right on top of us. They go for the door.' },
        { who: 'mage', mood: 'worried', text: 'Is that why the roof is black?' },
        { name: 'A SHEPHERD', text: 'That\'s why the roof is black.' },
        { who: 'duelist', mood: 'neutral', text: 'The little one is staring at my mask.' },
        { who: 'hero', mood: 'smirk', text: 'Everyone stares at your mask.' },
        { say: 'Something screams overhead. Then something hits the door.' },
        { who: 'archer', mood: 'determined', text: 'Two of them. Maybe more.' },
        { who: 'healer', mood: 'stern', text: 'We\'re not leaving these people alone with that.' },
      ],
      choices: [
        { label: 'Hold the door', sub: 'Fight two kites. +40 gold, +2 materials after', fight: { name: 'The shelter door', kinds: ['kite', 'kite'] },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Bar it behind us, madam. We\'ll knock twice.' },
          ],
          won: { gold: 40, fx: s => RE.parts(s, 2),
            after: [
              { name: 'A SHEPHERD', text: 'That\'s the quietest night we\'ve had all month.' },
              { say: 'The kids fall asleep on the duelist. He doesn\'t move until morning.' },
            ], gain: '+40 gold  ·  +2 materials' } },
        { label: 'The mage grounds the roof', sub: 'Mage has no Focus next fight. Everyone heals 20% of max HP', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.2); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Earth down, storm down, everything down...' },
            { say: 'Stone climbs the walls and over the roof. The next bolt hits it and goes into the ground.' },
            { who: 'mage', mood: 'flustered', text: 'I need a very long nap.' },
            { name: 'A SHEPHERD', text: 'Sleep here. All of you.' },
          ], gain: 'Everyone heals 20% of max HP  ·  Mage: no Focus next fight' },
        { label: 'Stay the night with them', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { say: 'Nothing gets through the door. They sleep in a heap with the sheep.' },
            { who: 'archer', mood: 'neutral', text: 'I smell like sheep.' },
            { who: 'healer', mood: 'smile', text: 'You slept, though.' },
          ], gain: 'Everyone heals 30% of max HP' },
      ],
    },
    // ================================================================ AREA 2, ACT 3: THE EMBER HILLS (plan 27 section 4)
    // Seven beside "The warm egg" (js/roadevents.js). Kept to what the engine does now: no guest fighters yet (the
    // whelp in the helmet doesn't join a fight), the Brazier Bearer isn't built (loose gold wakes whelps, the
    // procession is guarded by Ashwalkers), the ember river is even odds instead of the mage's keys, and "He wants to
    // see it too" waits for duel 2.

    // ---- someone in trouble: a whelp with a helmet stuck on its head
    helmet: {
      title: "THE HELMET", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: "That whelp keeps walking into rocks." },
        { who: 'archer', mood: 'laughing', text: "It's got a helmet stuck on its head." },
        { who: 'healer', mood: 'worried', text: "It can't see. It'll walk off the edge." },
        { who: 'hero', mood: 'smirk', text: "I've had days like that." },
      ],
      choices: [
        { label: "Pull it off", sub: "Hero loses 30 HP. Everyone +1 Focus next fight", fx: s => { RE.hurt(s, 'hero', 30); RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { say: "The helmet comes off with a pop. The whelp bites the first thing it sees." },
            { who: 'hero', mood: 'hurt', text: "That was my hand." },
            { say: "It follows them for a mile after, chirping, then flies home." },
            { who: 'mage', mood: 'happy', text: "It liked you! After it bit you." },
          ], gain: "Everyone: +1 Focus next fight  ·  Hero -30 HP" },
        { label: "The mage cools the metal first", sub: "Mage has no Focus next fight. Everyone +1 Focus next fight", fx: s => { RE.next(s, 'all', { startFocus: 1 }); RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'mage', mood: 'casting', text: "Cold, cold, cold. There." },
            { say: "The helmet slides off. The whelp sniffs her hand, sneezes a spark, and follows them for a mile." },
          ], gain: "Everyone else: +1 Focus next fight  ·  Mage: no Focus next fight" },
        { label: "Leave it", sub: "+1 material", fx: s => RE.parts(s, 1),
          after: [
            { say: "As they pass, the helmet's crest comes off in the duelist's hand." },
            { who: 'duelist', mood: 'sly', text: "A souvenir. It won't miss it." },
          ], gain: "+1 material" },
      ],
    },

    // ---- a gamble: loose gold up a slope
    looseGold: {
      title: "LOOSE GOLD", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "Coins. All the way up the slope." },
        { who: 'archer', mood: 'worried', text: "Up to that heap. Is the heap breathing?" },
        { who: 'healer', mood: 'stern', text: "Nobody touch anything." },
        { who: 'duelist', mood: 'smirk', text: "Just a handful. For the road." },
      ],
      choices: [
        { label: "Take a handful", sub: "+40 gold", fx: s => RE.gold(s, 40),
          after: [
            { say: "He fills one pocket and walks back very slowly." },
            { who: 'duelist', mood: 'laughing', text: "See? Nothing happened." },
          ], gain: "+40 gold" },
        { label: "Take all of it", sub: "Even odds: +70 gold, or +70 gold and everyone loses 20% of max HP", odds: 0.5,
          win: { fx: s => RE.gold(s, 70),
            after: [
              { say: "The heap snores. They fill every pocket and both bags." },
              { who: 'healer', mood: 'stern', text: "Now walk. Do not run." },
            ], gain: "+70 gold" },
          lose: { fx: s => { RE.gold(s, 70); RE.all(s, -0.2); },
            after: [
              { say: "A coin rolls down the slope and hits the heap. The heap opens two eyes. Then two more." },
              { say: "It doesn't get up. It just breathes out, once, down the whole slope." },
              { who: 'archer', mood: 'hurt', text: "Run. Drop nothing. We earned it now." },
            ], gain: "+70 gold  ·  Everyone -20% HP" } },
        { label: "Put one of your own coins on the heap", sub: "-10 gold. Everyone heals 15% of max HP", need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); RE.all(s, 0.15); },
          after: [
            { who: 'mage', mood: 'neutral', text: "For whoever's sleeping. So they don't feel robbed." },
            { say: "Something under the heap sighs. The air on the slope goes warm and easy." },
          ], gain: "Everyone heals 15% of max HP  ·  -10 gold" },
      ],
    },

    // ---- something left: a camp gone grey
    greyCamp: {
      title: "A CAMP GONE GREY", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "Camp. Old. The fire's been out for months." },
        { who: 'mage', mood: 'worried', text: "Five bedrolls." },
        { who: 'healer', mood: 'sad', text: "Five." },
        { who: 'duelist', mood: 'neutral', text: "There's a note under that stone." },
      ],
      choices: [
        { label: "Read the note", sub: "Everyone +1 Focus next fight", fx: s => RE.next(s, 'all', { startFocus: 1 }),
          after: [
            { who: 'mage', mood: 'sad', text: "\"Gone up to see it. Back by dark. Keep the fire going.\"" },
            { say: "Nobody says anything for a while." },
            { who: 'hero', mood: 'determined', text: "We keep going. We come back down." },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Rest here", sub: "Everyone heals 25% of max HP", fx: s => RE.all(s, 0.25),
          after: [
            { say: "They sleep in their own bedrolls, next to the five gray ones." },
            { who: 'healer', mood: 'tired', text: "I'll stay up. I don't mind." },
          ], gain: "Everyone heals 25% of max HP" },
        { label: "Bury the fire", sub: "Everyone loses 10% of max HP. The ember notices", fx: s => RE.all(s, -0.1),
          after: [
            { say: "The ash is still hot underneath, somehow. They burn their hands on it." },
            { who: 'hero', mood: 'worried', text: "My sword went very quiet." },
          ], gain: "Everyone -10% HP" },
      ],
    },

    // ---- the ash people: the procession
    procession: {
      title: "THE PROCESSION", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "Down. Look." },
        { say: "A long line of masked people walk uphill, each carrying a lit brazier. None of them look left or right." },
        { who: 'mage', mood: 'worried', text: "They're carrying the embers up to it. Aren't they." },
        { who: 'healer', mood: 'sad', text: "So it leaves them alone." },
        { who: 'hero', mood: 'neutral', text: "My sword is pulling toward them." },
      ],
      choices: [
        { label: "Hide and watch", sub: "Nothing gained, nothing lost",
          after: [
            { say: "It takes an hour for the line to pass. The last one stops, looks straight at their rock, and walks on." },
            { who: 'duelist', mood: 'cold', text: "It knew." },
          ] },
        { label: "Follow at a distance", sub: "+2 materials", fx: s => RE.parts(s, 2),
          after: [
            { say: "The line takes a path nobody would find alone. Bits of slag fall from the braziers as they go." },
            { who: 'archer', mood: 'neutral', text: "Short way up. Good to know." },
          ], gain: "+2 materials" },
        { label: "Stand in the road", sub: "Fight two Ashwalkers. +60 gold and +2 materials after", fight: { name: 'The procession', kinds: ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: "Stop. Where are you taking them?" },
            { say: "Two of them set their braziers down. The rest keep walking." },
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
        { who: 'mage', mood: 'surprised', text: "The river's made of embers. Slow ones." },
        { who: 'duelist', mood: 'smirk', text: "I can jump that." },
        { who: 'archer', mood: 'neutral', text: "You can't." },
        { who: 'duelist', mood: 'sly', text: "Thirty gold says I can." },
        { who: 'mage', mood: 'determined', text: "Or I freeze stepping stones. Three. In a row." },
      ],
      choices: [
        { label: "The mage freezes stones", sub: "Even odds: everyone crosses, +1 material; or everyone loses 15% of max HP", odds: 0.5,
          win: { fx: s => RE.parts(s, 1),
            after: [
              { who: 'mage', mood: 'casting', text: "One. Two. Three!" },
              { say: "Three white stones hiss up out of the river. Everyone crosses dry." },
              { who: 'mage', mood: 'giggle', text: "I did it in order and everything." },
            ], gain: "+1 material" },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { say: "The second stone melts halfway across. Everyone gets a hot foot." },
              { who: 'mage', mood: 'flustered', text: "Sorry! Sorry. The middle one was too thin." },
            ], gain: "Everyone -15% HP" } },
        { label: "Let the duelist jump", sub: "Even odds: +30 gold, or Duelist loses 60 HP", odds: 0.5,
          win: { fx: s => RE.gold(s, 30),
            after: [
              { say: "He lands on the far side on one foot and bows." },
              { who: 'duelist', mood: 'bow', text: "Thirty, please." },
              { who: 'archer', mood: 'sulking', text: "Fine." },
            ], gain: "+30 gold" },
          lose: { fx: s => RE.hurt(s, 'duelist', 60),
            after: [
              { say: "He lands one boot short." },
              { who: 'duelist', mood: 'hurt', text: "It's fine. Boots are overrated." },
            ], gain: "Duelist -60 HP" } },
        { label: "Walk round", sub: "Nothing gained, nothing lost",
          after: [{ who: 'healer', mood: 'neutral', text: "There's a bridge an hour up. We walk." }] },
      ],
    },

    // ---- a party moment: the sword is warm
    warmSword: {
      title: "WARM", act: 6, when: s => RE.all5(s),
      talk: [
        { say: "This close to the hollow, the hero's sword is hot in its sheath. He hasn't said anything." },
        { who: 'mage', mood: 'worried', text: "You keep moving your hand off it." },
        { who: 'hero', mood: 'neutral', text: "It's fine." },
        { who: 'mage', mood: 'pout', text: "That's your not-fine face." },
      ],
      choices: [
        { label: "Tell her", sub: "Hero and mage: bond +1. Hero heals 15%", fx: s => { RE.bond(s, 'hero', 'mage', 1); const h = s.hpMax || 0; s.hp = Math.min(h, s.hp + Math.round(h * 0.15)); },
          after: [
            { who: 'hero', mood: 'worried', text: "It's hot. It wants to go up there." },
            { who: 'mage', mood: 'determined', text: "Then I'll walk on that side of you." },
            { say: "She gives him her water bottle and won't take it back." },
          ], gain: "Hero and mage: bond +1  ·  Hero heals 15%" },
        { label: "Make a joke of it", sub: "+1 Honey", fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'hero', mood: 'smirk', text: "Saves on firewood." },
            { who: 'mage', mood: 'pout', text: "Eat this. Now." },
            { say: "She feeds people when she's worried. It's a jar of honey." },
          ], gain: "+1 Honey" },
        { label: "Hand it to the duelist to hold", sub: "Nothing gained, nothing lost",
          after: [
            { who: 'duelist', mood: 'surprised', text: "It's cold. In my hand it's ice cold." },
            { say: "He gives it back quickly. Nobody likes that, and nobody says so." },
          ] },
      ],
    },

    // ---- a party moment (the long one): the eggshell
    eggshell: {
      title: "THE EGGSHELL", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'surprised', text: "That's not a hut. That's an eggshell." },
        { who: 'mage', mood: 'surprised', text: "We'd all fit in it." },
        { who: 'healer', mood: 'neutral', text: "It's dry inside. And out of the wind." },
        { say: "They climb in. The archer runs her hand along the inside of the shell." },
        { who: 'archer', mood: 'neutral', text: "There's drawings. Scratched in." },
        { say: "People in wide hats. Small dragons walking beside them, on leads, like sheep." },
        { who: 'mage', mood: 'worried', text: "They used to herd them." },
        { who: 'duelist', mood: 'neutral', text: "The hats. Those are the ash people." },
        { who: 'healer', mood: 'sad', text: "So it was theirs, once." },
        { who: 'hero', mood: 'neutral', text: "And now they feed it." },
        { say: "Nobody says anything for a while. The wind goes round the shell." },
      ],
      choices: [
        { label: "Sleep in it", sub: "Everyone heals 30% of max HP", fx: s => RE.all(s, 0.3),
          after: [
            { say: "It's the best night's sleep any of them have had since the city." },
            { who: 'archer', mood: 'neutral', text: "Warm. Even the walls." },
          ], gain: "Everyone heals 30% of max HP" },
        { label: "The mage copies the drawings", sub: "Everyone +1 Focus next fight", fx: s => RE.next(s, 'all', { startFocus: 1 }),
          after: [
            { who: 'mage', mood: 'determined', text: "Every one. Someone should remember them." },
            { say: "She draws until the light goes. Then the healer holds a lantern and she keeps going." },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "The duelist adds a drawing of himself", sub: "Hero and duelist: bond +2", fx: s => RE.bond(s, 'hero', 'duelist', 2),
          after: [
            { who: 'duelist', mood: 'sly', text: "There. Me. With my sword. Looking good." },
            { who: 'hero', mood: 'smirk', text: "Your head's bigger than the dragon." },
            { who: 'duelist', mood: 'laughing', text: "It's to scale." },
          ], gain: "Hero and duelist: bond +2" },
      ],
    },
  });
})();
