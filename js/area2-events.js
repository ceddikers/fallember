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
        { who: 'mage', mood: 'happy', friends: { hero: 'tilt' }, cueWord: "hair", text: "Guess who it is. No, wait, I haven't done the hair yet. ...There." },
        { who: 'hero', mood: 'neutral', text: 'Is that me?' },
        { who: 'mage', mood: 'happy', text: "Yes! Don't touch your hair. I'm still doing the back." },
        { who: 'archer', mood: 'aiming', friends: { mage: 'notice', hero: 'recoil' }, cueWord: "shoot", text: 'Can I shoot it?' },
        { who: 'hero', mood: 'surprised', text: "Why do you want to shoot me?" },
        { who: 'archer', mood: 'grin', text: "I was going to try for the little tuft that sticks up.", friends: { hero: 'sweat' }, cueWord: 'tuft' },
        { who: 'mage', mood: 'pout', react: 'alert', text: "No! That took me ages!" },
      ],
      choices: [
        { label: 'Let her finish it', sub: 'Sophie starts the next fight with 2 more Focus', fx: s => RE.next(s, 'mage', { startFocus: 2 }),
          after: [
            { who: 'mage', mood: 'giggle', friends: { hero: 'tilt', healer: 'soft' }, cueWord: 'grumpy', text: 'Done! I even gave him your grumpy face.' },
            { who: 'healer', mood: 'amused', text: "That's the face you make when I ask you to get up for watch." },
            { who: 'hero', mood: 'neutral', text: "I don't make that face." },
            { who: 'mage', mood: 'giggle', text: "Hold still. There, that's the bit I got wrong. Your eyebrows.", friends: { healer: 'laugh' }, cueWord: 'eyebrows' },
            { say: 'The wind blows it away about an hour later. She looks back at the spot twice.' },
            { who: 'hero', mood: 'neutral', text: "Want to make another one when we stop?" },
            { who: 'mage', mood: 'happy', text: "Will you sit for me?" },
            { who: 'hero', mood: 'deadpan', friends: { mage: 'laugh' }, cueWord: 'eyebrows', text: "Yeah. What do you want me to do with my eyebrows?" },
          ], gain: 'Sophie: +2 Focus next fight' },
        { label: 'Let Tess have it', sub: 'Tess starts the next fight with 3 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 3 }),
          after: [
            { who: 'mage', mood: 'worried', text: "All right. Just the hair, Tess." },
            { who: 'archer', mood: 'laughing', text: 'Right between the eyes.' },
            { who: 'mage', mood: 'sad', friends: { archer: 'duck' }, text: 'I just made those eyes!' },
            { who: 'archer', mood: 'worried', text: "I missed. Sorry, Sophie. Can you show me how to put them back?" },
            { who: 'mage', mood: 'pout', text: "Two little stones. You can go and find them." },
            { who: 'archer', mood: 'neutral', text: "What colour?" },
            { who: 'mage', mood: 'neutral', friends: { hero: 'tilt' }, text: "Come here, {hero}. Let her see." },
          ], gain: 'Tess: +3 Focus next fight' },
        { label: 'Give it a sword', sub: '{hero} starts the next fight with 2 more Focus', fx: s => RE.next(s, 'hero', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'He needs a sword.' },
            { say: 'He pushes a stick into the ash hand. His own sword gets warm for a second.' },
            { who: 'mage', mood: 'surprised', text: "Did you feel that?", friends: { hero: 'notice' } },
            { who: 'hero', mood: 'half', text: "Yeah. I think he likes it." },
            { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'really', text: 'Now he really looks like you!' },
          ], gain: '{hero}: +2 Focus next fight' },
      ],
    },

    // ---- something left: an ember blade, cold, in the ground
    swordGround: {
      title: 'A SWORD IN THE GROUND', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "Hey, there's a sword stuck in the ground over here. It's one like yours." },
        { who: 'hero', mood: 'neutral', friends: { healer: 'bow' }, cueWord: 'cold', text: "It's cold. Even the hilt." },
        { who: 'healer', mood: 'sad', text: "Somebody's tied a cloth round the handle. I think it's a grave." },
        { who: 'duelist', mood: 'worried', text: "Did they leave his name anywhere?" },
        { who: 'healer', mood: 'sad', friends: { hero: 'bow', duelist: 'bow' }, cueWord: "know", text: "Someone who knew him would know that sword." },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. Chipped blade: {hero}'s attacks deal 15% less until the next rest", fx: s => { RE.parts(s, 2); RE.chip(s); },
          after: [
            { who: 'hero', mood: 'worried', friends: { healer: 'look' }, cueWord: 'shaking', text: "My sword won't stop shaking. It started as soon as I pulled this one out." },
            { who: 'healer', mood: 'sad', text: "You knew what it was when you took it." },
            { who: 'hero', mood: 'worried', friends: { healer: 'bow' }, text: "I thought if I left the cloth, it'd still mark the spot." },
            { say: 'He takes it apart for materials that night. His sword keeps shaking until morning.' },
          ], gain: '+2 materials  ·  Chipped blade until the next rest' },
        { label: 'Bury it properly', sub: 'Everyone loses 10% of max HP. {hero}\'s ultimate starts full next fight', fx: s => { RE.all(s, -0.1); RE.ring(s, 'hero'); },
          after: [
            { who: 'duelist', mood: 'hurt', friends: { healer: 'look' }, cueWord: 'hot', text: 'Ow. The ash is still hot underneath.' },
            { who: 'healer', mood: 'worried', text: "Simon, take your gloves off. You've got hot ash inside them." },
            { who: 'duelist', mood: 'neutral', text: "Just this corner left. Hold the cloth out of the way for me?" },
            { who: 'healer', mood: 'stern', text: "I'll finish it. Gloves." },
            { who: 'duelist', mood: 'flustered', friends: { healer: 'soft' }, cueWord: 'hand', text: "Could you give me a hand? I can't get this one off." },
            { say: "Celestia eases the glove off. By the time the grave is covered, {hero}'s sword is warmer than it's been in days." },
          ], gain: 'Everyone -10% HP  ·  {hero}: ultimate full next fight' },
        { label: 'Leave it standing', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'hero', mood: 'neutral', text: "Let's leave it where they put it." },
            { who: 'duelist', mood: 'neutral', text: "Hang on. The knot's coming loose." },
            { say: "Simon ties the cloth back on. He gives it a tug before he lets go." },
          ] },
      ],
    },

    // ---- a visitor: the rival, eating on a rock
    rivalBet: {
      title: 'THE RIVAL\'S BET', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'neutral', text: "Oh, great. It's him." },
        { who: 'rival', mood: 'grin', friends: { hero: 'tilt' }, text: 'Matchstick! You made it all the way out here!' },
        { say: "He's got one boot up on a rock and an apple in his hand. {hero} stops dead.", friends: { hero: 'notice' }, cueWord: 'apple' },
        { who: 'hero', mood: 'neutral', text: "Where'd you even get an apple?" },
        { who: 'rival', mood: 'posing', text: 'Never mind the apple. You and me, right now. Land one hit on me and I\'ll give you forty gold.' },
        { who: 'hero', mood: 'neutral', text: "What if I just want the apple?" },
        { who: 'rival', mood: 'grin', friends: { duelist: 'laugh' }, text: "Then you'd better be quick. There's about two bites left." },
        { who: 'duelist', mood: 'neutral', friends: { mage: 'look' }, cueWord: "hop", text: "He does that little hop before he comes in. Watch his feet." },
      ],
      choices: [
        { label: 'Take the bet', sub: '{hero} loses 40 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 40); RE.gold(s, 40); },
          after: [
            { say: "He hops. This time {hero} catches him on the way down.", friends: { duelist: 'lean', hero: 'notice' }, cueWord: 'hops' },
            { who: 'rival', mood: 'laughing', text: 'Ha! Okay, okay, you got me. I hit you like three times first, though.' },
            { who: 'hero', mood: 'neutral', text: "I know. I'm going to spend the first ten on bandages." },
            { who: 'rival', mood: 'annoyed', friends: { hero: 'tilt' }, cueWord: 'count', text: 'Fine, here. This doesn\'t count for the score, by the way.' },
            { who: 'duelist', mood: 'smirk', text: "See? Told you about the hop." },
            { who: 'hero', mood: 'half', friends: { duelist: 'soft' }, cueWord: 'Thanks', text: "On the fourth one, yeah. Thanks." },
            { say: 'He pays the forty and goes back to eating his apple.' },
          ], gain: '+40 gold  ·  {hero} -40 HP' },
        { label: 'Double it', sub: '{hero} loses 80 HP. +80 gold', fx: s => { RE.hurt(s, 'hero', 80); RE.gold(s, 80); },
          after: [
            { who: 'rival', mood: 'grin', text: 'Eighty? Now we\'re talking!' },
            { say: "He takes a last bite. By the time the core hits the ground, he's landed two hits." },
            { who: 'duelist', mood: 'worried', friends: { mage: 'look' }, cueWord: 'hop', text: "I don't think he heard me about the hop." },
            { who: 'mage', mood: 'worried', friends: { hero: 'duck' }, cueWord: 'times', text: 'Wait, how many times is he allowed to hit you?' },
            { who: 'hero', mood: 'neutral', text: "...Could you ask him while I catch my breath?" },
            { say: 'It takes him four tries, but the fourth one lands.' },
            { who: 'rival', mood: 'impressed', text: 'Okay, that was a good one. Eighty. It still doesn\'t count for the score.' },
          ], gain: '+80 gold  ·  {hero} -80 HP' },
        { label: '"I don\'t bet."', sub: '+1 potion anyway', fx: s => RE.bottle('potion', 1),
          after: [
            { who: 'hero', mood: 'half', text: "I did want the apple, though." },
            { say: "The rival looks down at the core in his hand.", friends: { hero: 'duck' }, cueWord: 'core' },
            { who: 'rival', mood: 'quiet', text: "Oh. Sorry. Here, it's all I've got left." },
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
        { who: 'archer', mood: 'surprised', friends: { duelist: 'lean' }, text: 'Is that lightning glass?' },
        { name: 'THE GLASSMAKER', text: 'The good stuff. Forty gold if you get this wheel out before it cooks the lot.' },
        { who: 'duelist', mood: 'bow', text: 'Let me carry you out of there first, madam.' },
        { name: 'THE GLASSMAKER', friends: { duelist: 'duck', archer: 'soft' }, cueWord: "stuck", text: "I'm not the one that's stuck, love." },
      ],
      choices: [
        { label: 'Lift the cart out', sub: '{hero} loses 30 HP. +40 gold', fx: s => { RE.hurt(s, 'hero', 30); RE.gold(s, 40); },
          after: [
            { who: 'hero', mood: 'hurt', friends: { healer: 'look' }, cueWord: 'hot', text: 'Ow. The wheel\'s hot.' },
            { who: 'duelist', mood: 'neutral', text: "Let go. I've got your side." },
            { who: 'hero', mood: 'worried', text: "Your hands are on the same wheel!" },
            { who: 'duelist', mood: 'hurt', react: 'sweat', friends: { healer: 'recoil' }, text: "Yes, I know that now." },
            { who: 'archer', mood: 'worried', friends: { duelist: 'look' }, cueWord: 'coat', text: "Both of you, let go. Here, fold my coat over it first." },
            { say: 'The cart comes up with a clank. She pays them forty out of a tin, all in small coins.' },
          ], gain: '+40 gold  ·  {hero} -30 HP' },
        { label: 'Have Sophie freeze the crack', sub: "Cold hands: the next fight's timing windows are 15% smaller. +40 gold, +1 Storm Glass", fx: s => { RE.cold(s); RE.gold(s, 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Okay, ice. But not too much ice...' },
            { say: 'The crack hisses and goes white, and the wheel rolls out over the ice.' },
            { name: 'THE GLASSMAKER', text: "There it goes! Here's your forty. And take a piece of the good glass." },
            { who: 'mage', mood: 'flustered', friends: { healer: 'look' }, cueWord: 'bag', text: "Could you put it in my bag? I can't feel my fingers." },
            { who: 'healer', mood: 'neutral', text: "Give them here. Can you feel me doing this?" },
            { say: "Celestia rubs Sophie's fingers between her palms." },
            { who: 'mage', mood: 'worried', friends: { healer: 'soft' }, cueWord: 'other', text: "A little. Could you do the other hand too?" },
          ], gain: '+40 gold  ·  +1 Storm Glass  ·  Cold hands next fight' },
        { label: 'Let Simon carry her', sub: '+1 Honey', fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'duelist', mood: 'bow', friends: { mage: 'soft' }, cueWord: 'carriage', text: 'Your carriage, madam.' },
            { name: 'THE GLASSMAKER', text: "Love, if you can lift me, you can lift that end of the cart." },
            { who: 'duelist', mood: 'bow', friends: { archer: 'laugh' }, text: "...Of course, madam." },
            { say: "She takes his arm anyway. He helps her down, then gets his shoulder under the cart." },
            { say: "Between them they get it out. She slips a jar of honey into Simon's hands." },
          ], gain: '+1 Honey' },
      ],
    },

    // ---- a gamble: the steam vent
    steamVent: {
      title: 'THE STEAM VENT', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Wait, is the ground whistling? There\'s steam coming out of that hole.' },
        { who: 'healer', mood: 'neutral', text: 'You could cook on that.' },
        { who: 'archer', mood: 'grin', friends: { hero: 'look' }, text: 'I\'ve got eggs.' },
        { who: 'hero', mood: 'neutral', text: 'From where?' },
        { who: 'archer', mood: 'neutral', friends: { hero: 'duck' }, cueWord: "nest", text: "A nest back there. You held the ladder, remember?" },
        { who: 'hero', mood: 'surprised', text: "I thought you were looking for the road." },
        { who: 'archer', mood: 'grin', friends: { mage: 'laugh' }, text: "I found that too." },
      ],
      choices: [
        { label: 'Cook on it', sub: '50/50: everyone heals 30% of max HP, or it blows up and everyone loses 15%', odds: 0.5,
          win: { fx: s => RE.all(s, 0.3),
            after: [
              { who: 'archer', mood: 'laughing', friends: { duelist: 'look' }, cueWord: 'runny', text: "Who likes the runny ones? I saved you two, Sophie." },
              { who: 'mage', mood: 'surprised', text: "You remembered?" },
              { who: 'archer', mood: 'grin', friends: { mage: 'soft' }, cueWord: 'swap', text: "You always swap with me when I get one." },
              { say: 'They sit around the vent and eat while it whistles.' },
            ], gain: 'Everyone heals 30% of max HP' },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { who: 'archer', mood: 'surprised', friends: { healer: 'look' }, cueWord: 'shake', text: 'Is it supposed to shake like that?' },
              { say: "The vent coughs and throws hot mud all over them. The eggs are gone.", friends: { archer: 'alert', duelist: 'recoil' }, cueWord: 'coughs' },
              { who: 'healer', mood: 'stern', text: 'Everyone out of the mud. Let me see your arms.' },
              { who: 'duelist', mood: 'worried', text: "Hang on. That one on your elbow. Is that a burn?" },
              { who: 'healer', mood: 'tired', friends: { duelist: 'breath' }, text: "It's yolk." },
            ], gain: 'Everyone -15% HP' } },
        { label: 'Have Sophie cool it first', sub: 'Everyone heals 20% of max HP. Sophie starts the next fight with no Focus', fx: s => { RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); RE.all(s, 0.2); },
          after: [
            { who: 'mage', mood: 'casting', text: 'Just a little cooler... there.' },
            { who: 'archer', mood: 'neutral', text: "Can you keep it like that till I get these on?" },
            { who: 'mage', mood: 'determined', friends: { archer: 'nod' }, cueWord: 'when', text: "Mm-hm. Just tell me when to let go." },
            { who: 'healer', mood: 'smile', friends: { mage: 'soft' }, cueWord: 'Good', text: 'Good. Now everyone sit.' },
            { say: 'The eggs come out just right, and they eat all of them.' },
          ], gain: 'Everyone heals 20% of max HP  ·  Sophie: no Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'archer', mood: 'sulking', text: "Fine. I'll cook them on the fire tonight." },
            { who: 'hero', mood: 'neutral', text: "Here. I'll carry them." },
            { who: 'archer', mood: 'grin', friends: { hero: 'sweat' }, cueWord: 'sit', text: "Top of your pack, all right? Somewhere you won't sit on them again." },
          ] },
      ],
    },

    // ---- a burrow of jackal pups, the mother close
    pups: {
      title: 'THE PUPS', act: 4, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "There's little faces in that hole. Like four of them." },
        { who: 'healer', mood: 'worried', friends: { duelist: 'look' }, cueWord: "mother", text: "And that's their mother growling. Nobody move fast." },
        { who: 'duelist', mood: 'surprised', text: 'Where?' },
        { who: 'archer', mood: 'worried', text: "Behind you.", friends: { duelist: 'alert' }, cueWord: 'Behind' },
        { who: 'duelist', mood: 'flustered', text: '...Right.' },
        { who: 'duelist', mood: 'worried', text: "Is she close?" },
        { who: 'archer', mood: 'worried', friends: { duelist: 'sweat' }, text: "That's her nose against your boot." },
      ],
      choices: [
        { label: 'Let Celestia sing to them', sub: 'Celestia and Tess: bond +2', fx: s => RE.bond(s, 'healer', 'archer', 2),
          after: [
            { say: 'Celestia sings something low. The pups go back down the hole one at a time.' },
            { who: 'archer', mood: 'surprised', text: 'How did you do that?' },
            { who: 'healer', mood: 'teasing', friends: { archer: 'soft' }, cueWord: 'song', text: "Same song I used to sing to you." },
            { who: 'archer', mood: 'neutral', text: "I remember the song. I don't remember growling at you." },
            { who: 'healer', mood: 'teasing', friends: { archer: 'duck', duelist: 'laugh' }, cueWord: 'tired', text: "You were very tired." },
            { say: 'The mother lies down behind her rock and lets them go by.' },
          ], gain: 'Celestia and Tess: bond +2' },
        { label: 'Drive the mother off', sub: 'Fight two jackals now. +40 gold after', fight: { name: 'The mother', kinds: ['jackal', 'jackal'] },
          after: [
            { who: 'archer', mood: 'aiming', friends: { duelist: 'look' }, cueWord: 'sister', text: 'She\'s coming, and her sister\'s with her.' },
          ],
          won: { gold: 40,
            after: [
              { who: 'mage', mood: 'worried', text: "What about the little one? He hasn't come out yet." },
              { say: "They wait. A little black nose pokes through the ash.", friends: { mage: 'notice' }, cueWord: 'nose' },
              { who: 'mage', mood: 'sad', text: "He's looking for her." },
              { who: 'healer', mood: 'sad', friends: { mage: 'bow' }, cueWord: 'rock', text: "I know. Come back a bit. The others are over by the rock." },
              { say: "Once they're out of the way, the last pup bolts across to the others." },
              { say: 'Behind the rock is where the mother keeps her stash: coins and buckles she dragged in from old camps.' },
            ], gain: '+40 gold' } },
        { label: 'Back away', sub: 'Everyone loses 5% of max HP', fx: s => RE.all(s, -0.05),
          after: [
            { who: 'hero', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'Simon', text: "Simon, come back to me. Nice and slow. I've got hold of your coat." },
            { who: 'duelist', mood: 'worried', text: "That's very kind of you. Could you let me take a step?" },
            { who: 'hero', mood: 'embarrassed', friends: { duelist: 'breath' }, text: "Sorry. Go on." },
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
        { who: 'archer', mood: 'neutral', text: "I thought so. {hero}, take a couple of steps to your left." },
        { say: "The mask turns with him.", friends: { hero: 'notice' }, cueWord: "turns" },
        { who: 'healer', mood: 'worried', text: "It's got a hand up. I think it's trying to see past the sun." },
        { who: 'hero', mood: 'neutral', friends: { mage: 'look', archer: 'bow' }, cueWord: "sword", text: "It's looking at my sword. Tess, keep an eye on it, will you?" },
      ],
      choices: [
        { label: 'Raise a hand', sub: '+1 Ember Shard', fx: s => RE.mat(s, 'emberShard', 1),
          after: [
            { say: 'Nothing happens for a while. Then it raises its hand back.' },
            { who: 'mage', mood: 'happy', text: "Do it again. With the other hand." },
            { who: 'hero', mood: 'half', text: "You do it." },
            { say: "Sophie waves with both hands. It nearly drops the pole trying to wave back.", friends: { mage: 'recoil', hero: 'laugh' }, cueWord: 'drops' },
            { say: 'When they get up to the ridge it\'s gone. There\'s a warm stone where it was standing.' },
          ], gain: '+1 Ember Shard' },
        { label: 'Draw swords', sub: 'Fight an Ashwalker now. +40 gold after', fight: { name: 'The Herder', kinds: ['ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'If it wants my sword, it can come and try.' },
            { who: 'healer', mood: 'worried', friends: { hero: 'look' }, cueWord: 'coming', text: 'It\'s coming down.' },
          ],
          won: { gold: 40,
            after: [
              { say: 'Its pole is cold now. There are old coins sewn inside its coat, from before the ash.' },
              { who: 'mage', mood: 'sad', friends: { healer: 'bow' }, cueWord: 'waved', text: "I wish we'd waved first. I think it would've waved back." },
            ], gain: '+40 gold' } },
        { label: 'Keep walking and watch it', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'duelist', mood: 'neutral', text: "Still there?" },
            { who: 'archer', mood: 'neutral', text: "Yes. You can stop turning round. I'll tell you if it moves." },
            { who: 'duelist', mood: 'worried', text: "It's been standing there all this time. Do you think we ought to wave?" },
            { who: 'archer', mood: 'grin', friends: { duelist: 'sweat' }, cueWord: 'another', text: "If you can do it without walking into another rock." },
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
        { who: 'healer', mood: 'angry', react: 'alert', friends: { mage: 'recoil' }, cueWord: 'burnt', text: "Simon! The stairs are burnt through! Both of you, get back here!" },
        { who: 'mage', mood: 'surprised', text: "And they're gone. I guess we're climbing too." },
        { say: "Tess finds a ladder round the back. Sophie goes up first." },
        { say: "Halfway up, Sophie has to duck. Simon's boots go past the window.", friends: { mage: 'alert' }, cueWord: "boots" },
        { who: 'mage', mood: 'surprised', friends: { healer: 'notice' }, text: "How did he get out there?" },
        { say: "A hand reaches down through the hatch. {hero} pulls her up, just as Simon swings a leg over the wall." },
        { who: 'duelist', mood: 'laughing', text: 'I won!' },
        { who: 'hero', mood: 'deadpan', friends: { mage: 'look' }, cueWord: 'Sophie', text: "I was up here before you. I just helped Sophie up." },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, cueWord: 'roof', text: "You said the top. I'm on the roof." },
        { who: 'archer', mood: 'neutral', text: "Since you're both up there, can either of you see the road?" },
        { who: 'hero', mood: 'neutral', text: "Only as far as that ridge." },
        { who: 'archer', mood: 'neutral', text: "The one under the storm? That's the way we have to go." },
        { who: 'mage', mood: 'worried', friends: { archer: 'look' }, cueWord: "moving", text: 'Wait, is something moving up in the wound? Right over it?' },
        { who: 'archer', mood: 'surprised', text: "...It's gone now. It was big." },
        { who: 'hero', mood: 'worried', text: "If we go down, we'll lose sight of it." },
        { who: 'healer', mood: 'worried', text: "Then we stay up here tonight. Who wants first watch?" },
      ],
      choices: [
        { label: '{hero} keeps watch', sub: '{hero} loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'hero', 0.2); allBut(s, 'hero', 0.25); },
          after: [
            { say: "He settles in by the hatch with his sword on his knees. A little later there's a knock from underneath." },
            { who: 'mage', mood: 'flustered', friends: { hero: 'look' }, cueWord: 'both', text: "Can you get that? I've got both hands full." },
            { who: 'mage', mood: 'happy', text: "I made you tea. It got cold on the way up, sorry." },
            { who: 'hero', mood: 'neutral', friends: { mage: 'duck' }, cueWord: 'two', text: "There's two cups." },
            { who: 'mage', mood: 'neutral', text: "Well, it was a long climb. Mind if I stay for a bit?" },
            { who: 'hero', mood: 'half', text: "Here. It's warmer on this side." },
            { who: 'mage', mood: 'neutral', text: "Did it come back?" },
            { who: 'hero', mood: 'neutral', text: "No. I was starting to wonder if we'd really seen it." },
            { who: 'mage', mood: 'worried', friends: { hero: 'bow' }, text: "I wish we hadn't." },
            { say: "He edges over so she can get out of the wind. They finish the tea together." },
          ], gain: 'Everyone else heals 25%  ·  {hero} -20% HP' },
        { label: 'Simon keeps watch', sub: 'Simon loses 20% of max HP. Everyone else heals 25%', fx: s => { cut(s, 'duelist', 0.2); allBut(s, 'duelist', 0.25); },
          after: [
            { who: 'duelist', mood: 'neutral', text: "I'll take it. Go to sleep. Leave the pack up here with me." },
            { who: 'hero', mood: 'neutral', text: "Thought I lost." },
            { who: 'duelist', mood: 'smirk', friends: { hero: 'soft' }, cueWord: 'Sophie', text: "You stopped to help Sophie. I can carry a pack." },
            { who: 'hero', mood: 'neutral', text: "Wake me in a couple of hours, all right?" },
            { who: 'duelist', mood: 'neutral', text: "I will. Go on." },
            { say: "He lets {hero} sleep." },
            { say: 'In the morning he\'s asleep on his feet with his sword out, still facing the ridge.' },
          ], gain: 'Everyone else heals 25%  ·  Simon -20% HP' },
        { label: 'Nobody keeps watch', sub: 'Everyone heals 10% of max HP', fx: s => RE.all(s, 0.1),
          after: [
            { who: 'hero', mood: 'worried', text: "Look at us. I don't think any of us could stay awake." },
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
        { who: 'archer', mood: 'cocky', friends: { healer: 'look' }, text: 'So if I hold my arrows up next to one...' },
        { who: 'healer', mood: 'stern', text: 'No.' },
        { who: 'hero', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: "grinning", text: "Tess, you're grinning. Put your arrows away." },
      ],
      choices: [
        { label: 'Stand close when it strikes', sub: '50/50: everyone +2 Focus next fight, or someone loses 50 HP', odds: 0.5,
          win: { fx: s => RE.next(s, 'all', { startFocus: 2 }),
            after: [
              { say: "The bolt hits a rod ten steps away, and every hair on the hill stands up.", friends: { archer: 'notice', mage: 'alert' }, cueWord: 'hits' },
              { who: 'archer', mood: 'surprised', react: 'spark', text: "My arrows are buzzing!" },
              { who: 'mage', mood: 'surprised', text: 'My book is too!' },
            ], gain: 'Everyone: +2 Focus next fight' },
          lose: { fx: s => { const ks = runParty(s).map(p => p.kind || 'hero'); RE.hurt(s, ks[Math.floor(s.r() * ks.length)], 50); },
            after: [
              { say: "The bolt jumps off the rod and runs across the wet grass.", friends: { healer: 'alert', archer: 'recoil' }, cueWord: 'jumps' },
              { who: 'healer', mood: 'stern', text: "Tess, put them down!" },
              { who: 'archer', mood: 'worried', friends: { healer: 'alert' }, text: "I'm trying! My hand won't open." },
              { say: "When the buzzing stops, Celestia eases the arrows out of her fingers." },
              { who: 'healer', mood: 'worried', text: "Can you squeeze my hand?" },
              { who: 'archer', mood: 'hurt', text: "A bit. Can you feel it?" },
              { who: 'healer', mood: 'smile', friends: { archer: 'soft' }, cueWord: 'better', text: "There. That's better. I'll hang on to these for you." },
            ], gain: 'Someone -50 HP' } },
        { label: 'Pull up a rod and take it', sub: '+1 Storm Glass. Sophie starts the next fight with 2 more Focus', fx: s => { RE.mat(s, 'stormGlass', 1); RE.next(s, 'mage', { startFocus: 2 }); },
          after: [
            { who: 'duelist', mood: 'smirk', text: 'There\'s glass on the tip. The lightning made that.' },
            { who: 'mage', mood: 'happy', text: "Can I hold it? Just till we get to the bend?" },
            { who: 'duelist', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'bend', text: "I'll want it back at the bend, Sophie." },
            { say: 'She ends up carrying it for the next mile.' },
          ], gain: '+1 Storm Glass  ·  Sophie: +2 Focus next fight' },
        { label: 'Walk on', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', friends: { healer: 'tilt' }, cueWord: 'really', text: "Fine. It would've been really cool." }] },
      ],
    },

    // ---- a test of hands (the archer): a kite tangled in a rope
    tangle: {
      title: 'THE TANGLED KITE', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'worried', text: 'Something\'s screaming up on that post.' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, cueWord: "Kite", text: 'It\'s a Storm Kite. It\'s caught in an old rope.' },
        { who: 'duelist', mood: 'neutral', friends: { mage: 'bow' }, text: "It doesn't sound happy about it." },
        { who: 'archer', mood: 'aiming', friends: { healer: 'tilt' }, cueWord: "rope", text: "I can cut the rope from here. But if it panics, it's coming right at us." },
        { who: 'mage', mood: 'worried', text: "We can't just leave it up there." },
      ],
      choices: [
        { label: 'Tess cuts the rope', sub: '50/50: +2 Storm Glass, or everyone loses 10% of max HP', odds: 0.5,
          win: { fx: s => RE.mat(s, 'stormGlass', 2),
            after: [
              { say: 'The arrow cuts the rope clean. The kite drops, catches the wind and flies off.' },
              { who: 'mage', mood: 'worried', text: "Did it hurt its wing?" },
              { who: 'archer', mood: 'neutral', friends: { mage: 'breath' }, cueWord: 'fine', text: "Watch. There, it's turning. Both wings are fine." },
              { who: 'archer', mood: 'cocky', friends: { mage: 'lean' }, cueWord: 'left', text: 'It left something.' },
              { say: 'There are two bits of glass in the grass, still warm from its tail.' },
            ], gain: '+2 Storm Glass' },
          lose: { fx: s => RE.all(s, -0.1),
            after: [
              { say: "The rope snaps just as Tess lets go of the string. The kite flies straight through them.", friends: { mage: 'alert', archer: 'recoil' }, cueWord: 'snaps' },
              { who: 'archer', mood: 'hurt', friends: { healer: 'look' }, cueWord: 'catch', text: "Sophie? Did it catch you? Come on, let me see." },
              { who: 'mage', mood: 'worried', text: "Only my bag. Tess, your arm!" },
              { who: 'archer', mood: 'hurt', friends: { healer: 'look' }, text: "I know. Take the bow a second, will you?" },
              { who: 'mage', mood: 'worried', friends: { healer: 'alert' }, cueWord: 'Celestia', text: "Here. Lean on me. Celestia!" },
            ], gain: 'Everyone -10% HP' } },
        { label: 'Simon climbs up', sub: 'Simon loses 40 HP. +1 Storm Glass', fx: s => { RE.hurt(s, 'duelist', 40); RE.mat(s, 'stormGlass', 1); },
          after: [
            { who: 'duelist', mood: 'sly', text: 'Hold still, friend. I\'m helping.' },
            { say: "It pecks his cuff twice before he gets the knot loose. It flies off. Simon comes down with a burnt sleeve and a bit of glass.", friends: { duelist: 'sweat' }, cueWord: 'cuff' },
            { who: 'duelist', mood: 'neutral', text: "I liked this shirt." },
            { who: 'mage', mood: 'neutral', friends: { duelist: 'soft' }, cueWord: 'thread', text: "I've got some blue thread. It won't quite match." },
            { who: 'duelist', mood: 'neutral', text: "Blue's fine. Thank you." },
          ], gain: '+1 Storm Glass  ·  Simon -40 HP' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'mage', mood: 'sad', text: "Someone will help it. Right?" },
            { who: 'archer', mood: 'worried', text: "I hope so." },
            { say: "Sophie keeps looking back until they lose sight of the post." },
          ] },
      ],
    },

    // ---- the ash people: a Gleaner camp
    ashCamp: {
      title: 'THE ASH CAMP', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'worried', react: 'alert', friends: { mage: 'recoil' }, text: "Get down." },
        { who: 'mage', mood: 'surprised', text: 'What? Where?' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'lean' }, text: "By the rocks. There's a camp." },
        { who: 'mage', mood: 'neutral', friends: { duelist: 'look' }, cueWord: "sorting", text: "They're sorting embers. All the little ones go in one basket." },
        { who: 'archer', mood: 'neutral', text: 'What for?' },
        { who: 'mage', mood: 'worried', text: "I don't know. When a basket's full, they turn it to face uphill." },
        { who: 'hero', mood: 'neutral', friends: { healer: 'bow' }, cueWord: "warm", text: "My sword's getting warm." },
        { who: 'archer', mood: 'neutral', text: 'Then keep it down.' },
      ],
      choices: [
        { label: 'Watch from the rocks', sub: 'Nothing. Sophie writes it down',
          after: [
            { say: 'They watch until the fire goes out. The baskets go up the ridge on long poles.' },
            { who: 'mage', mood: 'determined', friends: { archer: 'look' }, cueWord: 'second', text: "I got as far as the second basket. Tess, how many did you count?" },
            { who: 'archer', mood: 'neutral', text: "Six. Same two people carrying them up every time." },
            { who: 'mage', mood: 'worried', text: "How can you tell?" },
            { who: 'archer', mood: 'neutral', friends: { mage: 'bow' }, text: "One of them limps on the way back down." },
            { who: 'mage', mood: 'worried', text: "Only on the way down?" },
            { who: 'archer', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: 'empty', text: "Yeah. I thought it was the weight of the basket, but it's empty by then." },
          ] },
        { label: 'Leave a jar of honey at the edge', sub: '-1 Honey. +2 materials in the morning', need: s => Bank.pouch && Bank.pouch.honey > 0, needSay: 'No honey in the pouch',
          fx: s => { RE.bottle('honey', -1); RE.parts(s, 2); },
          after: [
            { say: "Celestia and Sophie leave the jar on a flat rock and back away." },
            { say: 'In the morning the jar is gone. There are two bits of cold slag where it was, set in a neat row.' },
            { who: 'healer', mood: 'smile', friends: { mage: 'bow' }, cueWord: 'two', text: "They left two. One for each of us who went up there, maybe." },
            { who: 'mage', mood: 'neutral', text: "Can I have the little one?" },
            { who: 'healer', mood: 'smile', friends: { mage: 'soft' }, cueWord: 'you', text: "That's the one I was going to give you." },
          ], gain: '+2 materials  ·  -1 Honey' },
        { label: 'Take a basket', sub: "Fight two Ashwalkers. +50 gold after. Chipped blade: {hero}'s attacks deal 15% less until the next rest", fight: { name: 'The ash camp', kinds: ['ashwalker', 'ashwalker'] },
          after: [
            { who: 'hero', mood: 'determined', text: 'I just want to see what\'s in one.' },
            { who: 'archer', mood: 'worried', friends: { hero: 'look' }, cueWord: 'wait', text: "We can see what's in them from here. {hero}, wait!" },
            { say: "Two of them get up from the fire with their glaives.", friends: { archer: 'alert' }, cueWord: 'glaives' },
          ],
          won: { gold: 50, fx: s => RE.chip(s),
            after: [
              { say: 'The basket is full of warm embers. They buzz when he gets close.' },
              { who: 'hero', mood: 'hurt', text: 'My sword won\'t stop shaking.' },
              { who: 'duelist', mood: 'neutral', text: "Here, give it to me for a minute. Let your hand rest." },
              { who: 'hero', mood: 'worried', friends: { duelist: 'recoil' }, cueWord: 'let', text: "Simon, I let go of it. Look." },
              { say: "The hilt rattles against the buckle of his belt. Simon takes his hand away." },
            ], gain: '+50 gold  ·  Chipped blade until the next rest' } },
      ],
    },

    // ---- someone in trouble: a ram stuck in glass
    ramGlass: {
      title: 'THE RAM IN THE GLASS', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'That ram\'s horn is stuck in the glass.' },
        { who: 'archer', mood: 'neutral', text: "The lightning turns the sand to glass. He must've run into it before it cooled." },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, cueWord: "Animals", text: 'Leave this to me. Animals love me.' },
        { say: "The ram kicks. Simon ducks so fast he ends up flat on his back.", friends: { duelist: 'recoil', healer: 'alert' }, cueWord: 'kicks' },
        { who: 'duelist', mood: 'neutral', friends: { healer: 'tilt', mage: 'soft' }, cueWord: "Most", text: 'Most animals.' },
        { who: 'healer', mood: 'worried', text: "Simon, can you hear me?" },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'sweat' }, text: "Yes. I can see straight up his nose, too." },
      ],
      choices: [
        { label: 'Break the glass', sub: '{hero} loses 30 HP. +1 material', fx: s => { RE.hurt(s, 'hero', 30); RE.parts(s, 1); },
          after: [
            { say: "On the third hit the glass breaks. {hero} barely gets his arm out of the way before a hoof catches him in the shin.", friends: { hero: 'recoil', archer: 'alert' }, cueWord: 'hoof' },
            { who: 'hero', mood: 'hurt', text: 'Ow! You\'re welcome, I guess.' },
            { who: 'archer', mood: 'neutral', friends: { hero: 'tilt' }, cueWord: 'horn', text: "He lost a bit of horn. Here. After that kick, I think it's yours." },
          ], gain: '+1 material  ·  {hero} -30 HP' },
        { label: 'Celestia sings it calm first', sub: '+1 material, everyone heals 10% of max HP. Celestia starts the next fight with no Focus', fx: s => { RE.next(s, 'healer', { startFocus: -FOCUS_MAX * 2 }); RE.parts(s, 1); RE.all(s, 0.1); },
          after: [
            { say: 'She sings to it for a while, until its ears go down.' },
            { who: 'healer', mood: 'tired', text: 'Now pull, but be careful.' },
            { who: 'duelist', mood: 'worried', text: "Do you mind if I pull from this side?" },
            { who: 'healer', mood: 'amused', friends: { duelist: 'duck' }, text: "The end without the feet? Yes, Simon." },
            { say: "He eases the horn free. The ram leaves him the tip of it and trots off." },
          ], gain: '+1 material  ·  everyone heals 10% of max HP  ·  Celestia: no Focus next fight' },
        { label: 'Leave it', sub: 'Fight it now, already angry', fight: { name: 'The angry ram', kinds: ['ram'] },
          after: [{ say: 'They start to leave, and behind them they hear the glass crack.' }, { who: 'duelist', mood: 'surprised', friends: { archer: 'look' }, cueWord: 'out', text: 'It\'s out, and it\'s looking right at me.' }],
          won: { after: [{ who: 'duelist', mood: 'hurt', friends: { archer: 'soft' }, cueWord: 'rams', text: 'I\'m staying away from rams from now on.' }] } },
      ],
    },

    // ---- a party moment: which way it should go
    whichWay: {
      title: 'WHICH WAY IT SHOULD GO', act: 5, when: s => RE.all5(s),
      talk: [
        { say: 'The clouds break for a minute. The wound is right above them, and it\'s way bigger than it ever looked from home.' },
        { who: 'archer', mood: 'determined', text: "When we get up there, we close it. We all agreed on that, didn't we?" },
        { who: 'healer', mood: 'neutral', friends: { archer: 'look' }, text: 'Not yet. Nobody knows what\'s on the other side.' },
        { who: 'archer', mood: 'neutral', text: 'So you want to wait and see?' },
        { who: 'healer', mood: 'worried', friends: { archer: 'bow' }, text: "What if somebody's still up there? I want a chance to look for them first." },
        { who: 'archer', mood: 'angry', friends: { healer: 'bow', hero: 'bow' }, cueWord: "village", text: 'My village is right under that thing.' },
        { who: 'healer', mood: 'sad', text: 'I know where it is, Tess. I was there with you.' },
        { who: 'archer', mood: 'worried', text: "Then you know how long it takes to get everyone down that road." },
        { who: 'healer', mood: 'sad', text: "I remember. You went back twice for people who couldn't walk." },
        { who: 'archer', mood: 'worried', friends: { healer: 'bow' }, text: "And you came with me." },
        { who: 'mage', mood: 'worried', friends: { duelist: 'tilt' }, cueWord: "give", text: 'Should we... give them a minute?' },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'look' }, text: "Hang on, Sophie. They're both looking at {hero}." },
      ],
      choices: [
        { label: 'Back Tess', sub: 'Tess starts the next fight with 2 more Focus', fx: s => RE.next(s, 'archer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: "Tess is right. I'm closing it." },
            { who: 'healer', mood: 'sad', text: "I thought you'd at least want to know." },
            { who: 'hero', mood: 'worried', friends: { archer: 'bow' }, cueWord: 'home', text: "I do. I'm scared Tess will get home and there won't be a village left." },
            { who: 'archer', mood: 'worried', text: "Come with me when we get there, Celestia. Please." },
            { who: 'healer', mood: 'sad', friends: { archer: 'breath' }, text: "Of course I will." },
          ], gain: 'Tess: +2 Focus next fight' },
        { label: 'Back Celestia', sub: 'Celestia starts the next fight with 2 more Focus', fx: s => RE.next(s, 'healer', { startFocus: 2 }),
          after: [
            { who: 'hero', mood: 'neutral', text: 'Let\'s look first, then decide.' },
            { who: 'archer', mood: 'worried', text: "And what do I tell them if we're too late?" },
            { who: 'hero', mood: 'neutral', friends: { archer: 'bow' }, cueWord: 'with you', text: "I don't know. But I'll go with you, Tess. I'll tell them it was my call." },
            { who: 'archer', mood: 'worried', text: "How long do we look?" },
            { who: 'healer', mood: 'worried', friends: { archer: 'nod' }, cueWord: 'stop', text: "Stay beside me. If you see it getting any wider, you tell me and we stop." },
          ], gain: 'Celestia: +2 Focus next fight' },
        { label: 'Say nothing', sub: 'Nothing gained, nothing lost',
          after: [
            { who: 'archer', mood: 'sulking', friends: { hero: 'bow' }, cueWord: 'help', text: 'Thanks for the help.' },
            { who: 'healer', mood: 'stern', text: "You could at least tell us which way you're leaning." },
            { say: "{hero} looks up at the wound again. Tess shoulders her pack and starts down the road." },
            { say: 'Neither of them talks to him for the rest of the afternoon.' },
          ] },
      ],
    },

    // ---- something left: the feather
    feather: {
      title: 'THE FEATHER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: 'Is that a feather? It\'s as long as you are!' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, cueWord: "claw", text: "There's claw marks in the rock. They're fresh." },
        { who: 'duelist', mood: 'neutral', text: 'It\'s the thing from the woods, isn\'t it.' },
        { who: 'archer', mood: 'neutral', text: "Looks like it. Hold the end of that up for me, will you?" },
        { who: 'mage', mood: 'surprised', text: "What are you doing?" },
        { who: 'archer', mood: 'grin', friends: { duelist: 'laugh' }, cueWord: 'hair', text: "Seeing how it looks in my hair." },
      ],
      choices: [
        { label: 'Take it', sub: "+2 materials. A keepsake: Tess's timing windows when she draws are 50% wider", fx: s => { RE.parts(s, 2); RE.keep(s, 'kHawkFeather'); },
          after: [
            { say: 'She ties it in behind her ear. It hangs down past her knees.' },
            { who: 'archer', mood: 'cocky', text: 'Well?' },
            { who: 'mage', mood: 'happy', friends: { archer: 'look' }, cueWord: 'wait', text: "Turn round. Oh, Tess, wait, hold still. I want to draw you like that." },
            { who: 'healer', mood: 'worried', text: 'Whatever lost that is going to want it back.' },
            { who: 'archer', mood: 'grin', friends: { mage: 'soft' }, cueWord: 'finished', text: "It can have it back when she's finished." },
          ], gain: '+2 materials  ·  Keepsake: Hawk Feather' },
        { label: 'Leave it', sub: 'Nothing gained, nothing lost',
          after: [{ who: 'archer', mood: 'sulking', text: "I know exactly where I'd have put it." },
          { who: 'mage', mood: 'neutral', text: "Behind your left ear, right?" },
          { who: 'archer', mood: 'neutral', friends: { mage: 'soft' }, cueWord: 'know', text: "Yeah. You do know me." }] },
      ],
    },

    // ---- someone in trouble (the long one): the shelter
    shelter: {
      title: 'THE SHELTER', act: 5, when: s => RE.all5(s),
      talk: [
        { who: 'healer', mood: 'worried', text: 'There\'s a hut with a light on. Someone\'s in there.' },
        { name: 'A SHEPHERD', text: 'In, in! Quick, before the next one!' },
        { say: 'Inside there\'s a family with two small kids, and a lot of wet sheep.' },
        { name: 'A SHEPHERD', friends: { mage: 'look' }, text: 'Kites. They come down when the storm\'s right on top of us, and they go for the door.' },
        { who: 'mage', mood: 'worried', text: "Is that why the roof's black?" },
        { name: 'A SHEPHERD', friends: { healer: 'bow' }, cueWord: "Twice", text: 'They set it on fire. Twice last month.' },
        { who: 'duelist', mood: 'neutral', text: "The little one's staring at my mask." },
        { who: 'hero', mood: 'smirk', friends: { duelist: 'duck', mage: 'soft' }, cueWord: "faces", text: "You keep making faces at him through the holes." },
        { say: "Something screams over the roof. The door jumps in its frame.", friends: { duelist: 'alert', mage: 'recoil' }, cueWord: 'jumps' },
        { say: "The little boy catches hold of Simon's sleeve. Simon crouches beside him." },
        { who: 'archer', mood: 'determined', friends: { hero: 'look' }, cueWord: "two", text: 'That\'s two of them, maybe more.' },
        { who: 'healer', mood: 'stern', text: "We're not leaving these people alone with that." },
      ],
      choices: [
        { label: 'Hold the door', sub: 'Fight two kites. +40 gold, +2 materials after', fight: { name: 'The shelter door', kinds: ['kite', 'kite'] },
          after: [
            { maskOff: true, say: "Simon hands the little boy his mask. The boy peeks through the holes." },
            { who: 'duelist', mood: 'neutral', friends: { healer: 'soft' }, cueWord: 'after', text: "Look after that for me, will you?" },
            { who: 'duelist', mood: 'sly', friends: { archer: 'nod' }, cueWord: 'twice', text: 'Bar it behind us, madam. We\'ll knock twice.' },
          ],
          won: { gold: 40, fx: s => RE.parts(s, 2),
            after: [
              { maskOff: true, say: "Simon knocks twice. Two much smaller knocks answer him from inside." },
              { who: 'duelist', mood: 'smirk', friends: { mage: 'laugh' }, text: "Right. Now you're supposed to let us in." },
              { say: "The door opens a crack. Simon's own mask peers out at him." },
              { who: 'duelist', mood: 'bow', friends: { archer: 'laugh' }, cueWord: 'outside', text: "Oh, excuse me. I thought I was outside." },
              { name: 'A SHEPHERD', text: "That's the first time he's laughed in days. Come in, quick." },
              { maskOff: false, say: 'The boy gives Simon his mask back. Both children fall asleep on Simon and he doesn\'t move until morning.' },
            ], gain: '+40 gold  ·  +2 materials' } },
        { label: 'Sophie grounds the roof', sub: 'Everyone heals 50% of max HP. Sophie is worn out: she starts the next 2 fights with half Focus', fx: s => { RE.weary(s, 'mage'); RE.all(s, 0.5); },
          after: [
            { who: 'mage', mood: 'casting', text: 'If I can get stone over the whole roof...' },
            { say: 'Stone grows up the walls and over the roof. The next bolt hits it and goes straight into the ground.' },
            { who: 'mage', mood: 'flustered', friends: { healer: 'bow' }, cueWord: 'wake', text: "Could somebody wake me up when there's food? I don't think I'm going to make it." },
            { who: 'hero', mood: 'neutral', text: "Give me your plate. I'll keep you some." },
            { who: 'mage', mood: 'neutral', text: "Even if there's bread?" },
            { who: 'hero', mood: 'half', friends: { mage: 'soft' }, text: "Especially if there's bread." },
            { name: 'A SHEPHERD', text: 'Sleep here. All of you.' },
          ], gain: 'Everyone heals 50% of max HP  ·  Sophie: half Focus for 2 fights' },
        { label: 'Stay the night with them', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { say: "They brace the door with the table and take turns listening. By dawn they're asleep in a pile with the sheep." },
            { who: 'archer', mood: 'neutral', text: "I've got wool in my mouth." },
            { who: 'healer', mood: 'smile', friends: { archer: 'duck' }, cueWord: 'hugging', text: 'You were hugging one.' },
            { who: 'archer', mood: 'surprised', friends: { healer: 'soft' }, cueWord: 'shivering', text: "...Well, it was shivering." },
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
        { who: 'archer', mood: 'grin', text: "It's got a helmet stuck on its head." },
        { who: 'hero', mood: 'worried', friends: { duelist: 'alert' }, cueWord: 'edge', text: "It can't see. Simon, get between it and the edge!" },
        { who: 'duelist', mood: 'neutral', text: "Here, little fellow. No, this way. That's it." },
        { who: 'mage', mood: 'worried', text: 'Do they bite?' },
        { who: 'archer', mood: 'neutral', friends: { mage: 'soft' }, cueWord: "on", text: 'Not with that on.' },
      ],
      choices: [
        { label: "Pull it off", sub: "{hero} loses 30 HP. Everyone +1 Focus next fight", fx: s => { RE.hurt(s, 'hero', 30); RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { say: "The helmet comes off with a pop. The whelp bites the first thing it sees.", friends: { hero: 'alert', mage: 'recoil' }, cueWord: 'bites' },
            { who: 'hero', mood: 'hurt', text: "Ow! That's my hand! Let go!" },
            { who: 'mage', mood: 'happy', friends: { hero: 'tilt' }, cueWord: 'likes', text: "Aw, I think he likes you." },
            { who: 'hero', mood: 'neutral', text: "Could you get him to like my other hand for a bit?" },
            { say: "Sophie gets a finger under its chin. It lets go to have its neck scratched." },
            { say: "It follows them for about a mile, chirping the whole way, before it flies home." },
          ], gain: "Everyone: +1 Focus next fight  ·  {hero} -30 HP" },
        { label: "Sophie cools the metal first", sub: "Everyone else starts the next fight with 1 more Focus. Sophie starts it with no Focus", fx: s => { RE.next(s, 'all', { startFocus: 1 }); RE.next(s, 'mage', { startFocus: -FOCUS_MAX * 2 }); },
          after: [
            { who: 'mage', mood: 'casting', text: "Just cold enough... there." },
            { say: "The helmet slides off. The whelp sniffs Sophie's hand and sneezes a spark up her sleeve.", friends: { mage: 'alert' }, cueWord: 'spark' },
            { who: 'hero', mood: 'worried', text: "Are you all right?" },
            { who: 'mage', mood: 'giggle', text: "It tickles. Oh, look. He's waiting for us." },
            { say: "He follows them for a mile." },
          ], gain: "Everyone else: +1 Focus next fight  ·  Sophie: no Focus next fight" },
        { label: "Leave it", sub: "+1 material", fx: s => RE.parts(s, 1),
          after: [
            { say: "Simon turns the whelp away from the drop. It shakes its head and the crest comes off in his hand." },
            { who: 'duelist', mood: 'sly', friends: { mage: 'soft' }, cueWord: 'Sophie', text: "Sophie, how would this look on my mask?" },
            { who: 'mage', mood: 'neutral', text: "I want to see if it'll fit." },
          ], gain: "+1 material" },
      ],
    },

    // ---- a gamble: loose gold up a slope
    looseGold: {
      title: "LOOSE GOLD", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'duelist', mood: 'surprised', text: "There's coins all the way up that slope." },
        { who: 'archer', mood: 'worried', friends: { duelist: 'recoil' }, cueWord: "breathing", text: 'Is that heap breathing?' },
        { who: 'duelist', mood: 'neutral', text: 'What heap?' },
        { who: 'archer', mood: 'worried', friends: { duelist: 'recoil' }, text: 'The one the coins go up to.' },
        { who: 'healer', mood: 'stern', text: 'Nobody touch anything.' },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt', healer: 'bow' }, cueWord: "handful", text: 'One handful. I can reach the loose ones from here.' },
      ],
      choices: [
        { label: "Take a handful", sub: "+40 gold", fx: s => RE.gold(s, 40),
          after: [
            { say: "He fills one pocket and tiptoes back." },
            { who: 'duelist', mood: 'laughing', text: "See? Nothing happened." },
            { say: "He takes another step. Something jingles. The heap stirs.", friends: { duelist: 'sweat', archer: 'notice' }, cueWord: "jingles" },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'money', text: "I can hear the money when you walk. Come here, put it in this sock." },
            { who: 'duelist', mood: 'worried', text: "Is that a clean one?" },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'wake', text: "Is it going to matter if we wake that thing up?" },
          ], gain: "+40 gold" },
        { label: "Take all of it", sub: "50/50: +70 gold, or fight a Brazier Bearer first. +70 gold after", odds: 0.5,
          win: { fx: s => RE.gold(s, 70),
            after: [
              { say: "The heap snores. They fill every pocket and both bags." },
              { who: 'healer', mood: 'stern', friends: { duelist: 'nod' }, cueWord: 'run', text: "Now walk away. Don't run." },
            ], gain: "+70 gold" },
          lose: { fight: { name: 'Loose gold', kinds: ['brazier'] },
            after: [
              { say: "A coin rolls down the slope and stops against somebody's foot." },
              { say: "One of the ash people is standing there, hugging an iron pot full of fire." },
              { who: 'duelist', mood: 'flustered', react: 'sweat', friends: { archer: 'sweat' }, text: "Is this yours? We were just... counting it." },
            ],
            won: { gold: 70,
              after: [
                { who: 'healer', mood: 'stern', text: 'I said nobody touch anything.' },
                { who: 'duelist', mood: 'smirk', text: "Here, let me carry yours. I did get you into it." },
              ], gain: "+70 gold" } } },
        { label: "Put one of your own coins on the heap", sub: "-10 gold. Everyone heals 15% of max HP", need: s => s.gold >= 10, fx: s => { RE.gold(s, -10); RE.all(s, 0.15); },
          after: [
            { who: 'mage', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'robbed', text: "This one's for whoever's sleeping there. So they don't feel robbed." },
            { say: "Something under the heap lets out a long breath. The air on the slope turns warm, and everyone feels better." },
          ], gain: "Everyone heals 15% of max HP  ·  -10 gold" },
      ],
    },

    // ---- something left: a camp gone grey
    greyCamp: {
      title: "THE OLD CAMP", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', text: "This camp's old. Look at the grass coming up through the fire pit." },
        { who: 'mage', mood: 'worried', text: 'Five bedrolls.' },
        { who: 'healer', mood: 'sad', friends: { mage: 'bow' }, cueWord: "Same", text: 'Same as us.' },
        { who: 'duelist', mood: 'neutral', friends: { hero: 'look' }, cueWord: "note", text: "There's a note under that stone." },
      ],
      choices: [
        { label: "Read the note", sub: "Everyone +1 Focus next fight", fx: s => { RE.next(s, 'all', { startFocus: 1 }); Bank.story.a2GreyNote = true; Bank.save(); },
          after: [
            { who: 'mage', mood: 'sad', friends: { healer: 'bow' }, text: "\"Went up to see it. We'll be back by dark, keep the fire going.\"" },
            { say: "Sophie turns the paper over. The back is blank." },
            { who: 'hero', mood: 'determined', text: "When we get back down, I want to come by here again. See if anybody's been back." },
            { who: 'mage', mood: 'worried', text: "How will we know?" },
            { who: 'hero', mood: 'neutral', text: "Let's leave our names on the back. Maybe they'll write back." },
            { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'date', text: "I'll put the date on it, too." },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Rest here", sub: "Everyone heals 25% of max HP", fx: s => RE.all(s, 0.25),
          after: [
            { say: "They unroll their beds in a line next to the five grey ones." },
            { who: 'healer', mood: 'tired', friends: { hero: 'nod' }, cueWord: 'stay', text: "I'll stay up a while. Anybody want company?" },
            { who: 'mage', mood: 'worried', text: "Could we move our beds a little closer?" },
            { who: 'healer', mood: 'neutral', friends: { mage: 'breath' }, text: "Here. You can put yours next to mine." },
          ], gain: "Everyone heals 25% of max HP" },
        { label: "Bury the fire", sub: "Everyone loses 10% of max HP. One of your boons goes up a level", fx: s => { RE.all(s, -0.1); RE.up(s); },
          after: [
            { say: "Under the grey crust the ash is still hot. They pull their hands back.", friends: { healer: 'recoil', hero: 'recoil' }, cueWord: 'hot' },
            { who: 'healer', mood: 'worried', text: "Pass me the spade. We'll cover it from this side." },
            { say: "It takes a whole mound of dirt before the last wisp of smoke dies away." },
            { who: 'hero', mood: 'worried', friends: { healer: 'look' }, cueWord: 'stopped', text: "My sword stopped shaking." },
            { who: 'healer', mood: 'worried', text: "When?" },
            { who: 'hero', mood: 'neutral', text: "Just now. When we put the last of the fire out." },
          ], gain: s => "Everyone -10% HP  ·  " + s.upGot },
      ],
    },

    // ---- the ash people: the procession
    procession: {
      title: "THE PROCESSION", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, cueWord: "down", text: "Get down. Look over there." },
        { friends: { mage: 'bow' }, say: "A long line of masked people is walking uphill, each one carrying a lit brazier. None of them look around." },
        { who: 'mage', mood: 'worried', text: 'Are they taking the embers up to it?' },
        { who: 'healer', mood: 'sad', text: 'Looks like it.' },
        { who: 'mage', mood: 'worried', text: 'Why?' },
        { who: 'hero', mood: 'neutral', friends: { healer: 'bow', archer: 'look' }, cueWord: "pulling", text: "...My sword's pulling that way too." },
        { who: 'mage', mood: 'worried', text: "Does it hurt?" },
        { who: 'hero', mood: 'neutral', friends: { mage: 'bow' }, text: "Only when I try and turn the other way." },
        { who: 'mage', mood: 'worried', text: "Do you want me to take your arm?" },
        { who: 'hero', mood: 'neutral', friends: { mage: 'nod' }, cueWord: 'side', text: "Walk on this side, would you? If I start going uphill, pull me back." },
      ],
      choices: [
        { label: "Hide and watch", sub: "Lie down for an hour. Everyone heals 20% of max HP", fx: s => RE.all(s, 0.2),
          after: [
            { say: "It takes an hour for the line to pass. The last one stops, looks straight at their rock, and walks on." },
            { who: 'duelist', mood: 'cold', text: "It looked right at us. Did you see?" },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: 'waited', text: "Yeah. It waited for you to get your head down." },
          ], gain: "Everyone heals 20% of max HP" },
        { label: "Follow at a distance", sub: "+2 materials", fx: s => RE.parts(s, 2),
          after: [
            { say: "They take a path nobody would ever find on their own. Bits of slag fall off the braziers as they go." },
            { who: 'archer', mood: 'neutral', friends: { duelist: 'nod' }, cueWord: 'Simon', text: "I can get us up there. Simon, help me remember. Which way after the split?" },
            { who: 'duelist', mood: 'neutral', text: "Left. Past the rock with the hole in it." },
            { who: 'archer', mood: 'grin', text: "I thought you were asleep on your feet." },
            { who: 'duelist', mood: 'neutral', friends: { archer: 'laugh' }, cueWord: 'head', text: "I was. I hit my head on it." },
          ], gain: "+2 materials" },
        { label: "Stand in the road", sub: "Fight two Brazier Bearers. +60 gold and +2 materials after", fight: { name: 'The procession', kinds: ['brazier', 'brazier'] },
          after: [
            { who: 'hero', mood: 'determined', friends: { mage: 'look' }, cueWord: 'Stop', text: "Stop. Where are you taking them?" },
            { say: "Two of them turn around, hugging their braziers. The rest keep walking." },
          ],
          won: { gold: 60, fx: s => RE.parts(s, 2),
            after: [
              { say: "The braziers are still burning. Nobody comes back for them." },
              { who: 'healer', mood: 'sad', friends: { mage: 'bow' }, cueWord: 'answer', text: "They didn't even answer." },
            ], gain: "+60 gold  ·  +2 materials" } },
      ],
    },

    // ---- a test of hands (the mage): the ember river
    emberRiver: {
      title: "THE EMBER RIVER", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'mage', mood: 'surprised', text: "That whole river is embers? It's barely moving." },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, text: "I can jump that." },
        { who: 'archer', mood: 'neutral', text: "You can't." },
        { who: 'duelist', mood: 'sly', text: 'Thirty gold says I can.' },
        { who: 'archer', mood: 'grin', friends: { duelist: 'duck' }, cueWord: "gold", text: 'Thirty gold says you lose a boot.' },
        { who: 'mage', mood: 'determined', text: 'Or I could freeze some stepping stones. Like three of them, in a row.' },
      ],
      choices: [
        { label: "Sophie freezes stepping stones", sub: "50/50: everyone crosses and +3 materials, or everyone loses 15% of max HP", odds: 0.5,
          win: { fx: s => RE.parts(s, 3),
            after: [
              { who: 'mage', mood: 'casting', text: "One, two, three!" },
              { say: "Three white stones hiss up out of the river. Simon waves the others across ahead of him." },
              { who: 'mage', mood: 'giggle', text: "I was so sure the middle one would go." },
              { who: 'duelist', mood: 'neutral', friends: { mage: 'recoil' }, cueWord: 'standing', text: "Sophie, I'm still standing on it." },
              { who: 'mage', mood: 'surprised', react: 'alert', friends: { duelist: 'recoil' }, text: "Simon, jump!" },
              { say: "He lands beside her, both boots dry. The middle stone goes under." },
            ], gain: "+3 materials" },
          lose: { fx: s => RE.all(s, -0.15),
            after: [
              { say: "The middle stone melts while they're on it, and everyone burns a foot." },
              { who: 'mage', mood: 'flustered', friends: { archer: 'bow' }, cueWord: 'Sorry', text: "Sorry! Sorry, I made the middle one too thin." },
              { who: 'duelist', mood: 'hurt', text: "Did you get across?" },
              { who: 'mage', mood: 'worried', text: "Yes. What about you?" },
              { who: 'duelist', mood: 'neutral', friends: { mage: 'look' }, cueWord: 'here', text: "Over here. Could you give me a hand up?" },
            ], gain: "Everyone -15% HP" } },
        { label: "Let Simon jump", sub: "50/50: +30 gold, or Simon loses 60 HP", odds: 0.5,
          win: { fx: s => RE.gold(s, 30),
            after: [
              { say: "He lands on the far side on one foot and bows." },
              { who: 'duelist', mood: 'bow', text: "Thirty, please." },
              { who: 'archer', mood: 'sulking', friends: { duelist: 'tilt' }, cueWord: 'come', text: "All right, come get it. Same way back." },
            ], gain: "+30 gold" },
          lose: { fx: s => RE.hurt(s, 'duelist', 60),
            after: [
              { say: "He lands one boot short." },
              { who: 'duelist', mood: 'hurt', friends: { archer: 'look' }, cueWord: 'help', text: "Ow, ow! Tess, help me get this boot off. You can have the thirty." },
              { who: 'archer', mood: 'worried', friends: { mage: 'lean' }, text: "Forget the thirty. Lean on me. Sophie, can you cool his foot?" },
              { who: 'mage', mood: 'determined', text: "I've got him. Simon, wiggle your toes for me." },
              { who: 'duelist', mood: 'hurt', friends: { archer: 'look' }, cueWord: 'tell', text: "All right. Can you tell if I'm doing it?" },
            ], gain: "Simon -60 HP" } },
        { label: "Walk round", sub: "Nothing gained, nothing lost",
          after: [{ who: 'healer', mood: 'neutral', friends: { duelist: 'bow' }, cueWord: 'bridge', text: "There's a bridge about an hour upriver. We're walking." }] },
      ],
    },

    // ---- a party moment: the sword is warm
    warmSword: {
      title: "THE WARM SWORD", act: 6, when: s => RE.all5(s),
      talk: [
        { say: "This close to the hollow, {hero}'s sword is hot in its sheath. He hasn't said anything." },
        { who: 'mage', mood: 'worried', text: "Getting hot again? Here, let me see your hand." },
        { who: 'hero', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: "fine", text: "It's fine." },
        { who: 'mage', mood: 'worried', friends: { hero: 'duck' }, text: "That's your left hand. Show me the other one." },
      ],
      choices: [
        { label: "Tell her", sub: "{hero} and Sophie: bond +1. {hero} heals 15% of max HP", fx: s => { RE.bond(s, 'hero', 'mage', 1); const h = s.hpMax || 0; s.hp = Math.min(h, s.hp + Math.round(h * 0.15)); },
          after: [
            { who: 'hero', mood: 'worried', text: "See how it's pulling uphill? It does that every time I loosen my grip." },
            { who: 'mage', mood: 'worried', text: "How long have you been holding it like that?" },
            { who: 'hero', mood: 'worried', friends: { mage: 'bow' }, cueWord: 'breakfast', text: "Since breakfast. I can't get my fingers to open all the way." },
            { who: 'mage', mood: 'determined', text: "Let me take your bag. No, leave it on. I'll get the strap." },
            { who: 'hero', mood: 'neutral', text: "You're carrying two bags now." },
            { who: 'mage', mood: 'neutral', text: "Then you'll have to open this for me." },
            { say: "She waits while he works the stopper out of her water bottle." },
            { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, text: "Good. Now have a drink." },
          ], gain: "{hero} and Sophie: bond +1  ·  {hero} heals 15% of max HP" },
        { label: "Make a joke of it", sub: "+1 Honey", fx: s => RE.bottle('honey', 1),
          after: [
            { who: 'hero', mood: 'smirk', text: "Saves on firewood." },
            { who: 'mage', mood: 'worried', text: "If you'd stopped to eat, you'd know we didn't light a fire." },
            { who: 'hero', mood: 'embarrassed', text: "...You noticed." },
            { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, text: "I saved you some. Here." },
            { say: "She hands him a jar of honey and watches until he eats some." },
          ], gain: "+1 Honey" },
        { label: "Hand it to Simon to hold", sub: "Nothing gained, nothing lost",
          after: [
            { who: 'duelist', mood: 'surprised', friends: { hero: 'look' }, cueWord: 'cold', text: "Wait, it's ice cold for me." },
            { who: 'hero', mood: 'neutral', text: "Are you sure?" },
            { who: 'duelist', mood: 'neutral', text: "Feel my hand. Here, before it warms up." },
            { who: 'hero', mood: 'surprised', text: "You're freezing." },
            { who: 'duelist', mood: 'neutral', text: "I know. If it's all the same to you, I'd like to give it back." },
            { say: "He passes it back. {hero} puts the sword away and takes Simon's cold hand in both of his." },
            { who: 'hero', mood: 'worried', text: "Any better?" },
            { who: 'duelist', mood: 'worried', text: 'A bit. Is yours that hot all the time?' },
            { who: 'hero', mood: 'neutral', text: "Just since we got up here." },
            { who: 'duelist', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'hand', text: "Then leave your hand there. This is quite nice." },
          ] },
      ],
    },

    // ---- a party moment (the long one): the eggshell
    eggshell: {
      title: "THE EGGSHELL", act: 6, when: s => RE.all5(s),
      talk: [
        { who: 'archer', mood: 'surprised', text: "Wait, that's not a hut. That's an eggshell." },
        { who: 'mage', mood: 'surprised', text: "We could all fit in there!" },
        { who: 'healer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "dry", text: "It's dry, too." },
        { say: "They climb in. Tess runs her hand along the inside of the shell." },
        { who: 'archer', mood: 'neutral', friends: { mage: 'lean' }, text: "There's drawings scratched in here." },
        { say: "They show people in wide hats walking small dragons on leads." },
        { who: 'mage', mood: 'worried', text: "So they used to herd them?" },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'look' }, cueWord: "hats", text: "Look at the hats. Those are the ash people." },
        { who: 'healer', mood: 'sad', friends: { mage: 'lean' }, cueWord: 'hand', text: "Look at the little one. It's eating out of that woman's hand." },
        { who: 'hero', mood: 'neutral', text: "What's she giving it?" },
        { who: 'mage', mood: 'worried', friends: { hero: 'bow' }, cueWord: 'embers', text: "See the basket? Those are embers. Just like the ones they carry up the hill." },
        { say: "Nobody talks for a while. The wind blows around the shell." },
      ],
      choices: [
        { label: "Sleep in it", sub: "Everyone heals 30% of max HP", fx: s => RE.all(s, 0.3),
          after: [
            { say: "It's the best night's sleep any of them have had since they left town." },
            { who: 'archer', mood: 'neutral', friends: { healer: 'soft' }, cueWord: 'warm', text: "Even the walls are warm. I woke up with my cheek stuck to one." },
          ], gain: "Everyone heals 30% of max HP" },
        { label: "Sophie copies the drawings", sub: "Everyone +1 Focus next fight", fx: s => { Bank.story.herders = true; RE.next(s, 'all', { startFocus: 1 }); },
          after: [
            { who: 'mage', mood: 'determined', text: "I'll just do the one with the baby dragon. Then I'm done, I promise." },
            { who: 'healer', mood: 'neutral', friends: { mage: 'duck' }, cueWord: 'three', text: "You said that three dragons ago. I'll get the lamp." },
            { say: "Celestia holds the lamp up while Sophie draws. After a while she starts pointing out ones Sophie missed." },
            { who: 'healer', mood: 'smile', friends: { mage: 'notice' }, cueWord: 'tail', text: "There. Under his hat. See the little tail?" },
          ], gain: "Everyone: +1 Focus next fight" },
        { label: "Simon adds a drawing of himself", sub: "{hero} and Simon: bond +2", fx: s => RE.bond(s, 'hero', 'duelist', 2),
          after: [
            { who: 'duelist', mood: 'sly', text: "There, that's me with my sword. Looking good." },
            { who: 'hero', mood: 'smirk', friends: { duelist: 'tilt' }, cueWord: 'head', text: "Your head's bigger than the dragon." },
            { who: 'duelist', mood: 'laughing', friends: { hero: 'laugh' }, cueWord: 'dragon', text: "Yeah, I messed up the dragon." },
          ], gain: "{hero} and Simon: bond +2" },
      ],
    },
  });
})();
