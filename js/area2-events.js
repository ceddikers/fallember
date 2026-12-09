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
        { label: 'Take it', sub: '+2 parts. Hero starts the next fight with no Focus', fx: s => { RE.parts(s, 2); RE.next(s, 'hero', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'hero', mood: 'worried', text: 'My sword won\'t sit still.' },
            { who: 'healer', mood: 'stern', text: 'I said to leave it.' },
            { say: 'He breaks it down for parts that night. His own blade stays restless until morning.' },
          ], gain: '+2 parts  ·  Hero: no Focus next fight' },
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
        { label: 'Cook on it', sub: 'Even odds: everyone heals 30%, or it blows and everyone loses 15%', odds: 0.5,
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
        { label: 'Have the mage cool it first', sub: 'Mage has no Focus next fight. Everyone heals 20%', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.2); },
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
        { who: 'duelist', mood: 'surprised', text: 'Faces. In that hole. Four little grey ones.' },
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
        { label: 'Nobody keeps watch', sub: 'Everyone heals 10%', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'healer', mood: 'tired', text: 'Fine. I\'ll sleep light.' },
            { say: 'Nothing comes. Nobody sleeps well either.' },
          ], gain: 'Everyone heals 10% of max HP' },
      ],
    },
  });
})();
