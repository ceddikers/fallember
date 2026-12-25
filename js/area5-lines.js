'use strict';
// AREA 5'S LINES (docs/plan/76-area-5.md section 4; 2026-12-24): what is said in the scenes of js/area5-story.js, and nothing else.
// How they are written: DIALOGUE.md and docs/plan/14-writing-style.md. How she talks: docs/plan/69-first-talk.md.
// h(kind): are they here; one(a, b, ...): the first of them who is. {boat} is what the player called it.
// What nobody says out loud: that Ash was steering in circles on purpose, and that the Keeper once did the same thing for one person.

const A5S = {
  NAMES: { sister: 'HIS SISTER', rival: 'THE RIVAL', stranger: 'THE STRANGER', porter: 'THE PORTER', host: 'THE HOST', pilot: 'THE PILOT', harbourmaster: 'THE HARBOUR MASTER', whaler: 'THE WHALER', admiralred: 'THE RED ADMIRAL', admiralblue: 'THE BLUE ADMIRAL',
    cabinboy: 'THE CABIN BOY', oarsman: 'AN OLD OARSMAN', charcoal: 'THE WOMAN WITH THE CHARCOAL', raft1: 'A SAILOR', raft2: 'A SAILOR', raft3: 'A SAILOR', raft4: 'A SAILOR', keeper: 'THE KEEPER' },
};
const a5Write = f => (h, one) => { const L = []; f((id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, h, one); return L; };
const A5_LINES = {
  // ---------------------------------------------------------------- setting out
  a5Quay: a5Write((add, h, one) => {
    const t = one('archer', 'mage', 'healer', 'duelist') || 'hero';
    add('not', t, 'neutral', 'That isn\'t ours.');
    add('pier', 'porter', 'x', 'It was on the pier.');
    add('piano', t, 'neutral', 'It\'s a piano.');
    add('pier2', 'porter', 'x', '...It was on the pier.', { pre: 0.5 });
    add('soup', 'host', 'x', 'That\'s soup for Monday, and soup for Tuesday. Wednesday\'s a pie. Please don\'t start on Wednesday.');
    add('wed', 'sister', 'x', 'I\'m having Wednesday today.');
    add('chart', 'harbourmaster', 'x', 'You. You look like you can read a chart.');
    add('blank', t, 'neutral', 'There\'s nothing on it.', { pre: 0.4 });
    add('drew', 'harbourmaster', 'x', 'I used to draw a new one every night. I\'d mark the light first, right here. Then one night I looked up and it was gone.');
    add('way', t, 'worried', 'So which way do we go?');
    add('out', 'harbourmaster', 'x', 'I was rather hoping you\'d know.');
    add('left', 'pilot', 'x', 'It\'s easy, my darlings! You keep the light on your left the whole way over, and you can\'t go...');
    add('oh', 'pilot', 'x', 'Oh.', { pre: 0.4, hold: 0.9 });
    add('best', 'pilot', 'x', 'Well. Do your best.');
    add('why', one('duelist', 'archer', 'mage', 'healer') || 'hero', 'neutral', 'Why is he already on our boat?');
    add('love', 'rival', 'posing', 'I love boats.');
    add('ever', 'hero', 'neutral', 'Have you ever been on a boat?');
    add('now', 'rival', 'grin', 'I\'m on one now.');
    add('name', 'harbourmaster', 'x', 'Wait. What\'s she called? I can\'t let a boat out with no name. I\'d have nothing to write down.');
    add('hasnt', 'sister', 'x', 'She hasn\'t got a NAME?');
  }),
  a5Push: a5Write((add, h, one) => {
    add('go', one('mage', 'healer', 'archer') || 'sister', 'neutral', 'How do you make it go?');
    add('rope', one('duelist', 'mage', 'healer') || 'hero', 'neutral', 'There\'s a rope. I think somebody unties the rope.');
    add('did', one('archer', 'healer', 'mage') || 'hero', 'neutral', 'I untied it. We\'re still here.');
    add('look', 'pilot', 'x', 'Oh, look who\'s come to see you off!', { pre: 1.4 });
    add('fing', one('mage', 'healer', 'archer', 'duelist') || 'sister', 'surprised', 'That\'s the finger! He\'s using the new one!');
    add('gent', 'hero', 'worried', 'Gently. Really, really gen...', { pre: 0.3 });
    add('again', 'sister', 'x', 'AGAIN!', { pre: 4.6, hold: 0.8 });
    add('wave', 'harbourmaster', 'x', 'They\'re waving. What am I supposed to do?', { pre: 1.2 });
    add('back', 'pilot', 'x', 'Wave back, love.');
    add('big', 'pilot', 'x', 'Bigger. They can\'t see that.', { pre: 1.5 });
  }),
  // ---------------------------------------------------------------- act 1
  a5Stars: a5Write((add, h, one) => {
    const m = one('mage', 'healer', 'archer', 'duelist') || 'sister';
    add('goes', m, 'surprised', 'It goes down as well.');
    add('what', 'hero', 'neutral', 'What does?');
    add('sky', m, 'happy', 'The sky! Look over the side. There are stars under us!');
    add('got', 'sister', 'x', 'I\'ve got one!', { pre: 0.5 });
    add('leaf', 'sister', 'x', '...It\'s a leaf.', { pre: 0.5 });
    if (h('duelist')) {
      add('hat', 'duelist', 'smirk', 'I found a hat. Does it say captain to you?');
      add('har', one('archer', 'healer', 'mage') || 'hero', 'neutral', 'It says Harold.', { pre: 0.6 });
      add('cap', 'duelist', 'neutral', 'Captain Harold, then.');
    }
    add('moved', one('healer', 'archer', 'mage') || 'hero', 'worried', 'You haven\'t moved since lunch.');
    add('fine', 'rival', 'neutral', 'Fine.');
    add('thou', 'hero', 'neutral', 'I thought you loved boats.');
    add('do', 'rival', 'neutral', 'I do.');
    add('stop', 'rival', 'quiet', 'When does it stop?', { pre: 1.0 });
    add('isnt', 'hero', 'neutral', 'We\'re not moving.');
    add('right', 'rival', 'quiet', '...Right.', { pre: 0.5 });
    if (h('healer')) { add('far', 'healer', 'neutral', 'Pick something a long way off and look at that. It helps.'); add('all', 'rival', 'annoyed', 'It\'s ALL a long way off.'); }
    add('shh', 'sister', 'x', 'Everybody shush a second.', { pre: 0.5 });
    add('hear', 'sister', 'x', 'I can\'t hear anything.', { pre: 2.2, hold: 0.8 });
    add('loud', 'sister', 'x', 'It was so loud in there. Everybody snores.');
  }),
  a5Star: a5Write((add, h, one) => {
    const t = one('archer', 'healer', 'mage', 'duelist');
    if (!t) {
      add('same', 'sister', 'x', 'That\'s the same star.', { pre: 0.6 });
      add('lots', 'hero', 'neutral', 'There\'s a lot of stars.');
      add('dog', 'sister', 'x', 'See that little one by it? We used to call it the dog. That\'s the third time it\'s gone past.');
      add('dots', 'hero', 'half', 'I know.', { pre: 0.5, hold: 0.6 });
    } else {
      add('same', t, 'neutral', 'That\'s the same star.', { pre: 0.6 });
      add('lots', 'hero', 'neutral', 'How can you tell?');
      add('dog', t, 'neutral', ({ archer: 'Little one next to it. Looks like a dog.', healer: "See the little one next to it? The one that looks like a dog?", mage: "Because I drew it. See? And there's the little one that looks like a dog.", duelist: "I'd know that little dog anywhere. There, just to the left." })[t]);
      add('three', t, 'neutral', 'We\'ve gone round three times.', { pre: 0.6 });
      add('dots', 'hero', 'half', 'She wanted to see the sunrise out here.', { pre: 0.5, hold: 0.8 });
      add('late', t, 'neutral', ({ archer: "All right. I'll take the late watch.", healer: "Then let her sleep a bit longer. I'll take the late watch.", mage: "Oh. I'd like to see it too. I'll take the late watch.", duelist: "I'll take the late watch. If anybody asks, I got us lost." })[t], { pre: 1.3 });
      add('thx', 'hero', 'half', 'Thanks.');
    }
    add('budge', 'sister', 'x', 'Budge up. My turn.', { pre: 1.9 });
    add('long', 'hero', 'surprised', t ? 'How long were you up there?' : 'How long have you known?');
    add('ages', 'sister', 'x', t ? 'Since about the second lap. When did I say I wanted to see the sunrise?' : 'Since the second time.', { pre: 0.5 });
    add('bed', 'sister', 'x', 'You always did this at bedtime.', { pre: 3.6 });
    add('did', 'hero', 'neutral', 'Did what?');
    add('one', 'sister', 'x', 'Another story. Then a drink of water. Then you\'d ask me if I wanted a drink of water.');
    add('thirst', 'hero', 'half', 'I was thirsty.', { pre: 0.4 });
    add('four', 'sister', 'x', 'You drank mine too. I stayed anyway, didn\'t I?', { hold: 1.2 });
  }),
  a5Eye: a5Write((add, h, one) => {
    add('green', one('mage', 'healer', 'duelist') || 'sister', 'neutral', 'Is the water meant to be green?');
    add('was', one('archer', 'healer', 'duelist') || 'hero', 'worried', 'It wasn\'t a minute ago.');
    add('under', 'sister', 'x', 'It\'s going along underneath us. Look, it\'s still going.', { pre: 0.5 });
    add('big', one('duelist', 'mage', 'healer', 'archer') || 'hero', 'worried', 'That\'s a very big fish.');
    add('eye', one('mage', 'archer', 'healer', 'duelist') || 'sister', 'surprised', 'That\'s one EYE.', { pre: 1.6, hold: 0.5 });
    add('sword', 'hero', 'worried', 'It\'s looking at my sword.', { pre: 0.5 });
    add('out', one('archer', 'healer', 'mage', 'duelist') || 'sister', 'neutral', 'Then put it out.');
    add('likes', 'sister', 'x', 'No, it likes it! Look, it\'s coming up to...', { hold: 0.1 });
    add('down', one('healer', 'archer', 'mage', 'duelist') || 'hero', 'shout', 'Sit down! Everybody sit down!', { pre: 0.5 });
    add('that', 'whaler', 'x', 'THAT IS MY WHALE!', { pre: 3.4 });
    add('who', one('duelist', 'mage', 'healer') || 'hero', 'neutral', 'Who said that?');
    add('door', one('archer', 'mage', 'healer', 'duelist') || 'sister', 'neutral', 'There\'s a man on a door.');
    add('put', 'whaler', 'x', 'YOU PUT IT DOWN!');
    add('hold', 'hero', 'surprised', 'We\'re not holding it!');
    add('nine', 'whaler', 'x', 'Nine years I\'ve been after that whale. Nine! And you turn up with a light on, and it comes straight over to say hello!', { pre: 1.4 });
    add('nice', 'sister', 'x', 'Maybe it\'s just being nice?');
    add('nots', 'whaler', 'x', 'It is NOT nice! It is my mortal enemy! Get off its nose!');
  }),
  a5Stubborn: a5Write((add, h, one) => {
    add('done', 'whaler', 'x', 'There. See that? It\'s done it again.');
    add('gave', 'sister', 'x', 'It gave you your harpoon back.');
    add('every', 'whaler', 'x', 'Every morning! I throw it, and it brings it back. Nine years.');
    add('fetch', one('healer', 'mage', 'archer', 'duelist') || 'hero', 'neutral', 'Maybe it thinks that\'s the game.');
    add('dots', 'whaler', 'x', '...', { pre: 0.6, hold: 0.7 });
    add('stub', 'whaler', 'x', 'It\'s a very stubborn animal.');
    add('used', one('mage', 'healer', 'duelist') || 'hero', 'neutral', 'Don\'t whales go places?');
    add('south', 'whaler', 'x', 'South, every winter. It hasn\'t been since the light went out. It just goes round and round here.');
    add('you', one('archer', 'healer', 'mage', 'duelist') || 'sister', 'neutral', 'Have you been anywhere?');
    add('busy', 'whaler', 'x', 'I\'ve been busy.', { pre: 0.5 });
    add('rope', 'hero', 'surprised', 'It\'s got our anchor.', { pre: 1.2 });
    add('show', 'whaler', 'x', 'It wants to show you something. It\'s never shown ME anything.');
    add('look', 'sister', 'x', 'Look! Look! That\'s it! That\'s the light!', { pre: 2.4 });
    add('lot', 'hero', 'surprised', 'That\'s a lot of light.', { pre: 0.6, hold: 1.0 });
  }),
  // ---------------------------------------------------------------- act 2
  a5Lamps: a5Write((add, h, one) => {
    const d = one('duelist', 'healer', 'mage', 'archer') || 'hero';
    add('wide', one('mage', 'healer', 'duelist') || 'hero', 'neutral', 'It\'s very wide, for a lighthouse.');
    add('up', one('archer', 'healer', 'duelist') || 'hero', 'neutral', 'They usually go up.');
    add('fell', 'sister', 'x', 'Maybe it fell over?');
    add('boats', one('archer', 'mage', 'healer', 'duelist') || 'hero', 'surprised', 'It\'s boats.', { pre: 1.2, hold: 1.2 });
    add('lit', 'raft1', 'x', 'It\'s lit! Wake up, it\'s lit! I saw it! It\'s coming this way!', { pre: 2.6 });
    add('mum', 'raft3', 'x', 'Get your coat on! Get everybody\'s coat on! We\'re going home!');
    add('us', 'rival', 'quiet', 'They think we\'re the light.', { pre: 0.6 });
    add('tell', one('healer', 'mage', 'archer') || 'sister', 'sad', 'Somebody\'s got to tell them.', { pre: 0.4 });
    add('ill', d, 'neutral', 'I\'ll do it.', { pre: 1.6 });
    add('its', d, 'neutral', 'It\'s only a deck lamp. I\'m sorry. It\'s just us.', { pre: 1.6, hold: 1.4 });
    add('dots', 'raft1', 'x', '...', { pre: 0.8, hold: 0.8 });
    add('many', 'raft1', 'x', 'How many of you are there?', { pre: 0.5 });
    add('seven', d, 'neutral', ['Three.', 'Four.', 'Five.', 'Six.', 'Seven.'][['duelist', 'mage', 'archer', 'healer'].filter(k => h(k)).length]);
    add('eat', 'raft3', 'x', 'Have you eaten?', { pre: 0.5, hold: 0.6 });
  }),
  a5Cough: a5Write((add, h, one) => {
    const c = one('healer', 'mage', 'archer', 'duelist') || 'hero';
    add('turn', c, 'neutral', 'Is it all right if I sit here?');
    add('sure', 'oarsman', 'x', 'Of course. Give us a nudge if you see the light. It\'s supposed to be my watch.');
    add('row', c, 'neutral', 'Did you use to row people over?');
    add('last', 'oarsman', 'x', 'Thirty years. The last one I took was a lady with a cough, the night before it went dark. She paid me with a button.');
    add('across', c, 'worried', 'Did she get there?');
    add('walk', 'oarsman', 'x', 'Walked up the beach on her own two feet. She didn\'t cough once.');
    add('foll', 'oarsman', 'x', 'She asked me if somebody could follow her over. I said any night he likes.', { pre: 0.6 });
    add('dots', c, 'sad', '...', { pre: 0.8, hold: 1.2 });
    add('like', c, 'worried', h('healer') ? 'What did she look like?' : 'Did he ever come looking for her?', { pre: 0.4 });
    add('think', 'oarsman', 'x', h('healer') ? "Well, now. She had this long blue coat, and she..." : "He might have. I've been stuck out here ever since.");
    add('no', c, 'sad', h('healer') ? "No. Don't. Please don't tell me." : "He could still be waiting on the pier.");
    add('ok', 'oarsman', 'x', 'You all right, love?', { pre: 1.0 });
    add('min', c, 'half', 'Can I just sit here for a bit?', { pre: 0.8 });
    add('long', 'oarsman', 'x', 'Sit as long as you like. Nobody\'s going anywhere.', { hold: 1.4 });
  }),
  a5Trade: a5Write((add, h, one) => {
    const all = h('mage') && h('duelist') && h('archer') && h('healer');
    if (all) {
      add('eyes', 'mage', 'happy', 'Okay, me first! It\'s a stand. For your mirror!');
      add('sweet', 'duelist', 'neutral', 'Sophie. I swapped the mirror.', { pre: 0.6 });
      add('for', 'mage', 'surprised', 'What for?');
      add('wax', 'duelist', 'neutral', 'Wax, for Tess\'s spare bowstring.');
      add('string', 'archer', 'neutral', '...I swapped the string.', { pre: 0.5 });
      add('thread', 'archer', 'neutral', 'I got thread. For Celestia\'s gloves.');
      add('oh', 'healer', 'worried', 'Oh, Tess.');
      add('glov', 'archer', 'deadpan', 'You swapped the gloves.');
      add('this', 'healer', 'thankful', 'For something for Sophie. Hold out your hand.');
      add('pin', 'mage', 'happy', 'A hairpin! It\'s just like my...', { pre: 0.8 });
      add('mine', 'mage', 'surprised', 'This IS my hairpin.', { react: 'spark', pre: 0.9, hold: 0.8 });
    } else {
      add('eyes', 'sister', 'x', 'I got you something! Everybody here just swaps things. It\'s a cloth, for your boots.');
      add('sweet', 'hero', 'neutral', 'I got you something too.', { pre: 0.5 });
      add('this', 'sister', 'x', 'What did you swap for it?');
      add('mine', 'hero', 'half', 'My boots.', { pre: 0.7, hold: 0.8 });
    }
    add('draw', 'charcoal', 'x', 'That\'s the best one I\'ve heard all week. Stand over there, the lot of you, and I\'ll draw you for it.');
    add('all', 'sister', 'x', 'Everybody in! Properly in! You too, with the hair!');
    add('here', 'rival', 'annoyed', 'I\'m fine here.');
    add('noti', 'sister', 'x', 'You\'re not IN it there!');
    add('still', 'charcoal', 'x', 'Nobody move.', { pre: 1.6 });
    if (h('duelist')) { add('can', 'duelist', 'neutral', 'Could I just turn a little to the...'); add('nob', 'charcoal', 'x', 'Nobody.'); }
    add('smile', 'sister', 'x', '{hero}! You\'re smiling!', { pre: 4.4 });
    add('im', 'hero', 'half', 'I\'m not.');
    add('you', one('archer', 'mage', 'healer', 'duelist') || 'sister', 'neutral', 'You are. She got you.', { hold: 1.8 });
  }),
  a5Dance: a5Write((add, h, one) => {
    add('hold', 'sister', 'x', 'Here. Hold this.');
    add('broom', 'hero', 'neutral', 'It\'s a broom handle.');
    add('two', 'sister', 'x', 'I\'ve got one too! There\'s this thing the master taught me. It needs two people. I never got to do it, because he won\'t dance.');
    add('idk', 'hero', 'worried', 'I don\'t know it.');
    add('left', 'sister', 'x', 'I know you don\'t! Left foot. No. Your OTHER left.');
    add('sorry', 'hero', 'worried', 'Sorry. Sorry! Was that your drink?', { pre: 1.6 });
    add('count', 'sister', 'x', 'You\'re counting. Stop counting.');
    add('imnot', 'hero', 'neutral', 'I\'m not.');
    add('hear', 'sister', 'x', 'I can HEAR you counting! Just look where I\'m going, and be on the other side of it.', { hold: 0.4 });
    // (here they dance: six presses, js/area5-story.js)
    add('late', 'hero', 'half', 'You were late. At the end.', { pre: 13.5 });
    add('know', 'sister', 'x', 'I know. I wanted to see it.', { pre: 0.6, hold: 1.0 });
    if (h('duelist')) { add('could', 'duelist', 'neutral', 'I could do that.', { pre: 0.9 }); add('nope', one('archer', 'mage', 'healer') || 'hero', 'deadpan', 'No.'); }
  }),
  a5Hats: a5Write((add, h, one) => {
    add('boat', 'admiralred', 'x', 'Boy! Ask him if that\'s a boat.');
    add('b1', 'cabinboy', 'x', 'Is that a boat.');
    add('see', 'admiralblue', 'x', 'Tell him I can SEE it\'s a boat!');
    add('b2', 'cabinboy', 'x', 'He can see it\'s a boat.');
    add('ours', 'hero', 'neutral', 'It\'s our boat.');
    add('flag', 'admiralred', 'x', 'Tell him it\'s my new flagship!');
    add('flag2', 'admiralblue', 'x', 'Tell HIM it\'s MY new flagship!');
    add('b3', 'cabinboy', 'x', 'It\'s your boat, isn\'t it?', { pre: 0.5 });
    add('yeah', 'hero', 'neutral', 'Yeah.');
    add('b4', 'cabinboy', 'x', 'I\'m not telling them that.');
    add('about', one('mage', 'healer', 'archer', 'duelist') || 'sister', 'neutral', 'What\'s the war about?');
    add('b5', 'cabinboy', 'x', 'Nobody\'s ever said. And I\'d know, because I\'d have been the one who had to say it.');
    add('leave', 'hero', 'determined', 'We\'re leaving in the morning. To light the lighthouse.');
    add('never', 'admiralred', 'x', 'Nobody leaves the fleet!', { pre: 0.7 });
    add('never2', 'admiralblue', 'x', 'Nobody leaves MY fleet!');
    add('b6', 'cabinboy', 'x', 'They both said no.');
  }),
  a5Cast: a5Write((add, h, one) => {
    add('where', 'admiralred', 'x', 'This lighthouse. Can you really get it lit?');
    add('idk', 'hero', 'neutral', 'I don\'t know. We\'re going to try.');
    add('boy', 'admiralred', 'x', 'Boy, tell him...', { pre: 0.5 });
    add('end', 'admiralred', 'x', '...You there. In the blue. Would you take that end?', { pre: 1.1 });
    add('got', 'admiralblue', 'x', 'I\'ve got it.', { pre: 0.8 });
    add('bed', 'cabinboy', 'x', 'Can I go to bed?');
    add('yes', 'admiralred', 'x', 'Yes.');
    add('yes2', 'admiralblue', 'x', 'Yes.');
    add('one', one('archer', 'duelist', 'mage', 'healer') || 'sister', 'neutral', 'That one\'s ours. Go on.', { pre: 1.8 });
    // (the last rope: one press; then the whole town comes undone, seen from above)
    add('look', 'sister', 'x', 'They\'re all coming undone!', { pre: 5.4 });
    add('see', 'raft1', 'x', 'You get it lit! We\'ll see it from anywhere!', { pre: 2.2, hold: 2.6 });
  }),
  // ---------------------------------------------------------------- act 3
  a5Rocks: a5Write((add, h, one) => {
    const t = one('archer', 'mage', 'healer', 'duelist') || 'sister';
    add('see', t, 'shout', 'I can\'t see anything!');
    add('for', 'hero', 'shout', 'What are you looking for?');
    add('light', t, 'shout', 'A light!');
    add('isnt', one('mage', 'healer', 'duelist') || 'sister', 'shout', 'There ISN\'T one! That\'s why we\'re going!');
    add('gap', t, 'neutral', 'There\'s a bit over there with no lightning in it.', { pre: 1.0 });
    add('way', t, 'neutral', 'Something\'s in the way. Something really tall.', { pre: 0.4 });
    add('oh', 'hero', 'surprised', 'How far away is...', { pre: 0.2 });
  }),
  a5Ashore: a5Write((add, h, one) => {
    const d = h('duelist');
    add('one', 'hero', 'worried', 'One, two, three, four...');
    add('who', 'hero', 'worried', d ? 'Where\'s Simon?' : 'Where\'s the other one? Hair. Gold coat.');
    if (d) {
      add('ship', 'duelist', 'neutral', 'I went down with the ship.', { pre: 3.6 });
      add('knee', 'rival', 'annoyed', 'It was up to his KNEES. He was saluting.');
    } else add('knee', 'rival', 'annoyed', 'I\'m here. I was swimming. I\'m a great swimmer.', { pre: 3.6 });
    add('sick', one('healer', 'archer', 'mage') || 'sister', 'neutral', 'You\'re not green any more.');
    add('land', 'rival', 'laughing', 'I\'m on LAND. I love land.');
    add('name', 'sister', 'x', 'That\'s all there is left of her?', { pre: 0.8 });
    add('board', 'hero', 'half', 'Yeah.', { pre: 0.5, hold: 0.6 });
    add('tall', one('mage', 'archer', 'healer') || 'sister', 'surprised', 'Is that it? Is that the lighthouse?', { pre: 0.6 });
    add('dark', 'sister', 'x', 'It\'s so dark.', { pre: 1.8, hold: 0.8 });
    add('knock', 'hero', 'determined', 'It\'s got a door.');
  }),
  a5Dusting: a5Write((add, h, one) => {
    const m = one('mage', 'healer', 'archer', 'duelist') || 'sister', chess = typeof Bank !== 'undefined' && Bank.story && Bank.story.a4Chess && h('mage');
    add('vis', 'keeper', 'x', 'Visitors! Are you visitors? Come in, come in! Foot, please.');
    add('foot', one('duelist', 'mage', 'archer', 'healer') || 'hero', 'surprised', 'He\'s wiping my boots.', { react: 'notice' });
    add('oth', 'keeper', 'x', 'And the other one. Lovely.');
    add('clean', 'sister', 'x', 'Everything\'s so shiny!');
    add('day', 'keeper', 'x', 'You have to do the brass every day, or it goes. There\'s tea! I\'ve only got the one cup out, so we\'ll have to take turns.');
    add('book', one('archer', 'healer', 'mage') || 'hero', 'neutral', '"Not lit. Not lit. Not lit." That\'s every page.', { pre: 0.6 });
    add('some', 'keeper', 'x', 'Well, you have to put something.');
    add('chess', m, 'neutral', 'Who are you playing chess with?', { pre: 0.5 });
    add('her', 'keeper', 'x', 'The harbour. It\'s her move.');
    add('long', m, 'neutral', 'How long has it been her move?');
    add('nine', 'keeper', 'x', 'Nine years. She likes to think.', { hold: 0.6 });
    if (chess) {
      add('um', 'mage', 'worried', 'Um. I\'ve got a bottle for you.', { pre: 0.9 });
      add('read', 'keeper', 'x', '...', { pre: 1.6, hold: 1.0 });
      add('move', 'keeper', 'x', 'Oh, that\'s a terrible move.', { pre: 1.2 });
      add('exc', 'keeper', 'x', 'Excuse me. I\'ll just see to the kettle.', { pre: 0.8 });
      add('is', 'sister', 'x', 'Is he crying?', { pre: 2.2 });
      add('ket', one('archer', 'healer', 'duelist') || 'hero', 'neutral', 'He\'s seeing to the kettle.', { pre: 0.4, hold: 0.8 });
    } else {
      add('sis', 'sister', 'x', 'She\'s nice! She\'s got a really loud voice.', { pre: 0.4 });
      add('has', 'keeper', 'x', 'Has she?', { pre: 0.9, hold: 1.0 });
      add('ket', 'keeper', 'x', 'I\'ll just see to the kettle.');
    }
  }),
  a5Hum: a5Write((add, h, one) => {
    const c = one('healer', 'mage', 'archer', 'duelist') || 'hero';
    add('like', one('mage', 'archer', 'duelist') || 'sister', 'neutral', 'What was it like? The lamp.');
    add('big', 'keeper', 'x', 'About so big. You could pick it up. People always thought it\'d be bigger.');
    add('warm', 'keeper', 'x', 'It was warm all the way through. And it hummed, when it was cold out.');
    add('two', c, 'neutral', 'Two notes.', { pre: 1.0 });
    add('par', 'keeper', 'x', 'Pardon?');
    add('down', c, 'neutral', 'It goes down, and then it goes up again.', { hold: 2.4 });
    add('how', 'keeper', 'x', 'How do you know that?', { pre: 0.9 });
    add('sleep', c, 'sad', h('healer') ? 'I used to fall asleep listening to it. At the Abbey.' : 'We\'ve heard it before. In the Abbey on our mountain.', { pre: 0.7 });
    add('oh', 'hero', 'surprised', 'It\'s the Stranger\'s lantern.', { pre: 1.1 });
    add('whole', one('mage', 'archer', 'duelist') || 'sister', 'surprised', 'How did it get all the way up there?');
    add('dont', 'hero', 'neutral', 'Must\'ve gone down the hole with the water.');
    add('dry', 'keeper', 'x', 'Is it all right? Does he keep it dry?', { pre: 0.7 });
    add('coat', c, 'half', 'He puts it under his coat when it rains.', { pre: 0.4 });
    add('good', 'keeper', 'x', 'Good. Good. That\'s what I\'d do.', { pre: 0.6, hold: 1.2 });
  }),
  a5Size: a5Write((add, h, one) => {
    const a = one('healer', 'archer', 'mage', 'duelist') || 'hero';
    add('goes', 'sister', 'x', 'What goes in the middle?');
    add('did', 'keeper', 'x', 'The lamp did.');
    add('fits', 'sister', 'x', 'It\'s my size!', { pre: 2.0 });
    add('pose', one('duelist', 'mage') || 'hero', 'smirk', h('duelist') ? 'Chin up. Give the boats something to look at.' : h('mage') ? "Hold your arms out. I want to see what happens." : 'Go on, give us a wave.');
    add('like', 'sister', 'x', 'Like this?', { pre: 0.3 });
    add('again', one('mage', 'duelist', 'healer') || 'hero', 'happy', 'Do it again! The other arm!', { pre: 2.6 });
    add('bright', a, 'neutral', 'You can see all the way down to the rocks.', { pre: 2.6, hold: 1.2 });
    add('eleven', 'keeper', 'x', 'Eleven hundred boats. They could all see you from here.', { pre: 1.4 });
    add('would', 'keeper', 'x', 'Would you stay up there tonight? Just till I get them in?', { pre: 0.5 });
    add('ok', 'sister', 'x', 'Sure. Wake me up if I start to nod off.', { pre: 0.5 });
    add('no', 'hero', 'determined', 'And tomorrow night?', { pre: 0.2 });
    add('stand', 'sister', 'x', '{hero}, I can manage one night.');
    add('no2', 'hero', 'determined', 'I know you can. I\'m asking him.');
    add('hurt', 'keeper', 'x', 'Well, the boats will have to get back again. I\'d be here with you, of course.');
    add('come', 'hero', 'determined', 'She wants to go across too. Who\'s going to light the way for her?', { pre: 0.3 });
    add('sorry', 'keeper', 'x', 'Oh. I didn\'t think to ask where you were going. I\'m sorry, love.', { pre: 0.6 });
    add('wind', one('archer', 'mage', 'duelist', 'healer') || 'sister', 'worried', 'What\'s he winding?', { pre: 1.6 });
  }),
  a5Turn: a5Write((add, h, one) => {
    const c = one('healer', 'archer', 'mage', 'duelist') || 'hero', m = one('mage', 'duelist', 'healer', 'archer') || 'hero', t = one('archer', 'mage', 'duelist') || 'hero';
    add('watch', 'sister', 'x', 'I can show them the way once, can\'t I? Give it a turn.', { pre: 1.0 });
    // (one press, and the light goes round once)
    add('beach', t, 'surprised', 'That\'s a beach.', { pre: 12.6, hold: 0.8 });
    add('there', m, 'surprised', 'There\'s somebody out ahead of us. In that little boat, look!', { pre: 1.0 });
    add('row', t, 'neutral', 'He\'s holding a lamp over his head.', { pre: 1.6 });
    add('him', c, 'sad', h('healer') ? "I know how heavy that is. He used to let me carry it." : "That's him. That's the man from the Abbey.", { pre: 1.0, hold: 1.8 });
    add('huh', 'sister', 'x', '{hero}? Look at my hand.', { pre: 4.4, hold: 0.6 });
    add('hurt', 'hero', 'worried', 'Does it hurt?', { pre: 0.5 });
    add('no', 'sister', 'x', 'No. It\'s funny. I can see your face right through it.', { hold: 0.9 });
    add('not', 'keeper', 'x', 'No more turns, love. Come and sit down.', { pre: 1.6 });
    add('did', 'keeper', 'x', 'The night the light went out, I took the lamp with me. The Harbour Master missed a move. I thought she\'d fallen in.', { pre: 0.5 });
    add('find', 'hero', 'neutral', 'You went looking for her?');
    add('cold', 'keeper', 'x', 'I did. Then the sea went down the hole and took the lamp off my boat. She was home in bed with a cold.', { pre: 0.7, hold: 0.8 });
    add('go', 'keeper', 'x', 'Take my boat. Bring the lamp back, and I\'ll see you across myself.', { pre: 0.5 });
    add('way', t, 'neutral', t === 'hero' ? "I know the way this time." : "Which way, Captain?", { pre: 2.6 });
    add('str', 'hero', 'determined', 'Straight ahead.', { pre: 0.6, hold: 2.4 });
  }),
};
