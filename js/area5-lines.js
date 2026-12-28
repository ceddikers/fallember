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
const a5OarsListener = h => ['healer', 'mage', 'archer', 'duelist'].find(h) || 'hero';
const a5WatchPair = h => !!(h('healer') && h('archer') && typeof Bank !== 'undefined' && Bank.story?.['cut.a5Cough'] &&
  (!Bank.story.a5Watch?.listener || Bank.story.a5Watch.listener === 'healer'));
// Saves from before the stove conversation changed still need the Keeper's
// account. Both versions of the lighthouse share this last stretch.
function a5LeaveTower(add, h, one) {
  const B = typeof Bank !== 'undefined' && Bank.story;
  const t = one('archer','mage','duelist') || 'hero';
  add('huh','sister','worried','{hero}? Look at my hand.',{friends:{hero:'lean'},cueWord:'hand',pre:4.4,hold:0.6});
  add('hurt','hero','worried','Does it hurt?',{pre:0.55});
  add('no','sister','quiet',"No. I can see your face right through it.",{friends:{healer:'bow',archer:'lean'},cueWord:'through',hold:1.05});
  add('feel','hero','worried',"Can you feel that?",{pre:0.8});
  add('hold','sister','quiet',"Yeah. Don't let go yet.",{pre:0.45,hold:1.3,friends:{hero:'nod'}});
  add('not','keeper','sad',"No more turns, love. Sit down a minute.",{pre:1.9});
  if (B?.a5Watch?.lostLamp) {
    add('did','sister','quiet',"Did they see me?",{pre:0.9});
    add('find','hero','neutral',"Hear that?",{pre:1.5});
    add('cold','keeper','neutral',"That's the whole harbour answering you.",{pre:0.85,hold:1.05,friends:{sister:'soft'}});
  } else {
    add('did','keeper','sad',"I took the lamp out in my boat. The Harbour Master missed a move in our chess game.",{pre:0.8});
    add('find','hero','neutral',"You went looking for her?");
    add('cold','keeper','sad',"I thought she'd fallen in. The sea drained away and took the lamp. She was home in bed with a cold.",{pre:0.7,hold:0.9});
  }
  add('go','keeper','neutral',"We'll take my boat. Help me get the lamp back and I'll see you across myself.",{pre:0.7});
  add('way',t,'neutral',t==='hero' ? "I know the way this time." : "Which way, Captain?",{friends:{hero:'nod'},pre:2.6});
  add('str','hero','determined','Straight ahead.',{pre:0.6,hold:2.4});
}
const A5_LINES = {
  // ---------------------------------------------------------------- setting out
  a5Quay: a5Write((add, h, one) => {
    const t = one('archer', 'mage', 'healer', 'duelist') || 'hero';
    add('not', t, 'neutral', 'That isn\'t ours.');
    add('pier', 'porter', 'x', 'It was on the pier.');
    add('piano', t, 'neutral', 'It\'s a piano.', { friends: { duelist: 'tilt' } });
    add('pier2', 'porter', 'x', '...It was on the pier.', { friends: { archer: 'shake' }, cueWord: "pier", pre: 0.5 });
    add('soup', 'host', 'x', 'That\'s soup for Monday, and soup for Tuesday. Wednesday\'s a pie. Please don\'t start on Wednesday.');
    add('wed', 'sister', 'teasing', 'I\'m having Wednesday today.', { friends: { healer: 'look' } });
    add('chart', 'harbourmaster', 'x', 'You. You look like you can read a chart.');
    add('blank', t, 'neutral', 'There\'s nothing on it.', { friends: { mage: 'lean' }, pre: 0.4 });
    add('drew', 'harbourmaster', 'x', 'I used to draw a new one every night. I\'d mark the light first, right here. Then one night I looked up and it was gone.');
    add('way', t, 'worried', 'So which way do we go?');
    add('out', 'harbourmaster', 'x', 'I was rather hoping you\'d know.', { friends: { hero: 'bow' }, cueWord: "hoping" });
    add('left', 'pilot', 'x', 'It\'s easy, my darlings! You keep the light on your left the whole way over, and you can\'t go...');
    add('oh', 'pilot', 'x', 'Oh.', { pre: 0.4, hold: 0.9 });
    add('best', 'pilot', 'x', 'Well. Do your best.');
    const met = typeof Bank !== 'undefined' && Bank.story?.a4Rival;
    const pier = met && Bank.story.a4RivalChoice;
    if (!met) {
      add('why','hero','surprised',"How did you get up here?");
      add('caught','rival','grin',"Same way you did, Matchstick. Nearly caught you in town.");
      add('alone','hero','worried',"You came all that way on your own?");
      add('company','rival','quiet',"Yeah. Once was plenty.", { pre:0.55, friends:{hero:'soft'} });
    } else if (pier==='home') {
      add('why','hero','worried',"I thought you were going home.");
      add('caught','rival','serious',"I am. When you do.", { hold:0.6, friends:{hero:'soft'} });
    } else if (pier==='walk') {
      add('why','hero','half',"How's the view from up there?");
      add('caught','rival','grin',"Better than the one from my window. I can see all of you.");
    } else {
      add('why', one('duelist', 'archer', 'mage', 'healer') || 'hero', 'neutral', "You've had first pick. Where are we sleeping?");
      add('caught','rival','grin',"Up here. You can see the whole sky.");
    }
    add('room','hero','half',!met || pier==='home' ? "Come with us, then. Make room for me up there." : "Move over a bit, then.",{friends:{rival:'look'},hold:0.5});
    add('love', 'rival', 'posing', "Plenty of room! I love boats.", { friends: { mage: 'tilt' }, cueWord: "boats" });
    add('ever', 'hero', 'neutral', 'Have you ever been on a boat?');
    add('now', 'rival', 'grin', 'I\'m on one now.', { friends: { hero: 'tilt' }, cueWord: "now" });
    add('name', 'harbourmaster', 'x', 'Wait. What\'s she called? I can\'t let a boat out with no name. I\'d have nothing to write down.');
    add('hasnt', 'sister', 'surprised', 'She hasn\'t got a NAME?', { friends: { duelist: 'look' }, cueWord: "NAME" });
  }),
  a5Push: a5Write((add, h, one) => {
    add('go', one('mage', 'healer', 'archer') || 'sister', 'neutral', 'How do you make it go?');
    add('rope', one('duelist') || 'hero', 'neutral', "Well, somebody's got to untie the rope.", { friends: { archer: 'look' }, cueWord: "rope" });
    add('did', one('archer', 'healer', 'mage') || 'sister', 'neutral', "I untied it. We're still here.");
    add('look', 'pilot', 'x', 'Oh, look who\'s come to see you off!', { pre: 1.4 });
    add('fing', one('mage', 'healer', 'archer', 'duelist') || 'sister', 'surprised', 'That\'s the finger! He\'s using the new one!', { friends: { hero: 'recoil', duelist: 'recoil' }, cueWord: "finger" });
    add('gent', 'hero', 'worried', 'Gently. Really, really gen...', { friends: { healer: 'duck' }, cueWord: "Gently", pre: 0.3 });
    add('again', 'sister', 'laugh', 'AGAIN!', { friends: { archer: 'look', hero: 'laugh' }, cueWord: "AGAIN", pre: 4.6, hold: 0.8 });
    add('wave', 'harbourmaster', 'x', 'They\'re waving. What am I supposed to do?', { pre: 1.2 });
    add('back', 'pilot', 'x', 'Wave back, love.');
    add('big', 'pilot', 'x', 'Bigger. They can\'t see that.', { friends: { mage: 'soft' }, cueWord: "Bigger", pre: 1.5 });
  }),
  // ---------------------------------------------------------------- act 1
  a5Stars: a5Write((add, h, one) => {
    const m = one('mage', 'healer', 'archer', 'duelist') || 'sister';
    add('goes', m, 'surprised', 'It goes down as well.');
    add('what', 'hero', 'neutral', 'What does?');
    add('sky', m, ({mage:'happy',healer:'smile',archer:'grin',duelist:'surprised'})[m] || 'x', 'The sky! Look over the side. There are stars under us!', { friends: { hero: 'lean' }, cueWord: "sky" });
    add('got', 'sister', 'happy', 'I\'ve got one!', { friends: { mage: 'lean' }, pre: 0.5 });
    add('leaf', 'sister', 'quiet', '...It\'s a leaf.', { friends: { mage: 'soft' }, pre: 0.5 });
    if (h('duelist')) {
      add('hat', 'duelist', 'smirk', 'I found a hat. Does it say captain to you?');
      add('har', one('archer', 'healer', 'mage') || 'hero', 'neutral', 'It says Harold.', { friends: { duelist: 'lean' }, cueWord: "Harold", pre: 0.6 });
      add('cap', 'duelist', 'neutral', 'Captain Harold, then.', { friends: { archer: 'laugh' }, cueWord: "Harold" });
    }
    add('moved', one('healer', 'archer', 'mage') || 'hero', 'worried', 'You haven\'t moved since lunch.', { pre: 0.95 });
    add('fine', 'rival', 'serious', 'I\'m fine. Just don\'t lean on the rail.');
    add('thou', 'hero', 'neutral', 'I thought you loved boats.');
    add('do', 'rival', 'neutral', 'I do.');
    add('stop', 'rival', 'quiet', 'When does it stop?', { friends: { healer: 'tilt' }, cueWord: "stop", pre: 1.0 });
    add('isnt', 'hero', 'neutral', 'We\'re not moving.', { friends: { duelist: 'bow' }, cueWord: "moving" });
    add('right', 'rival', 'quiet', '...Right.', { pre: 0.5 });
    if (h('healer')) { add('far', 'healer', 'neutral', 'Pick something a long way off and look at that. It helps.'); add('all', 'rival', 'annoyed', 'It\'s ALL a long way off.'); }
    if (h('duelist')) {
      add('port', 'duelist', 'neutral', 'You can lean on me.');
      add('sick', 'rival', 'quiet', "I might be sick on you.");
      add('coat', 'duelist', 'smirk', 'Other side, then. This is my good sleeve.', { friends:{ hero:'soft' } });
      add('side', 'rival', 'quiet', '...Thanks.', { pre: 0.75 });
    }
    add('shh', 'sister', 'determined', 'Everybody shush a second.', { friends: { mage: 'look' }, cueWord: "shush", pre: 0.5 });
    add('hear', 'sister', 'quiet', 'I can\'t hear anything.', { pre: 2.2, hold: 0.8 });
    add('loud', 'sister', 'quiet', 'It was so loud in there. Everybody snores.', { friends: { hero: 'bow' }, cueWord: "loud" });
    add('miss','hero','worried',"Do you miss it?",{pre:0.65});
    add('bit','sister','quiet',"A bit.",{pre:0.6,hold:0.8});
    if (h('duelist')) {
      add('name','sister','neutral',"Simon? What was your hat called again?");
      add('again','duelist','neutral',"Harold.");
      add('rank','sister','teasing',"I thought he was a captain.",{friends:{duelist:'soft'},cueWord:'captain'});
      add('aye','duelist','smirk',"My apologies. Captain Harold.",{friends:{sister:'laugh',hero:'soft'}});
    } else {
      add('talk','sister','quiet',"Will you talk to me till I fall asleep?");
      add('whatabout','hero','half',"What about?");
      add('anything','sister','happy',"Anything. I just like hearing you.",{hold:0.7});
    }
  }),
  a5Star: a5Write((add, h, one) => {
    const t = one('archer', 'healer', 'mage', 'duelist');
    if (!t) {
      add('same', 'sister', 'neutral', 'That\'s the same star.', { pre: 0.6 });
      add('lots', 'hero', 'neutral', 'There\'s a lot of stars.');
      add('dog', 'sister', 'teasing', 'See that little one by it? We used to call it the dog. That\'s the third time it\'s gone past.');
      add('dots', 'hero', 'half', 'I know.', { pre: 0.5, hold: 0.6 });
    } else {
      add('same', t, 'neutral', 'That\'s the same star.', { pre: 0.6 });
      add('lots', 'hero', 'neutral', 'How can you tell?');
      add('dog', t, 'neutral', ({ archer: 'Little one next to it. Looks like a dog.', healer: "See the little one next to it? The one that looks like a dog?", mage: "Because I drew it. See? And there's the little one that looks like a dog.", duelist: "I'd know that little dog anywhere. There, just to the left." })[t], { friends: { hero: 'lean' }, cueWord: 'dog' });
      add('three', t, 'neutral', 'We\'ve gone round three times.', { friends: { hero: 'duck' }, pre: 0.6 });
      add('dots', 'hero', 'half', 'She wanted to see the sunrise out here.', { friends: { archer: 'soft' }, pre: 0.5, hold: 0.8 });
      add('wake', t, 'neutral', ({
        archer:"You want me to wake her?",
        healer:"Shall I go and get her?",
        mage:"Should I wake her? I'll get her blanket.",
        duelist:"Shall I go and wake her up?"
      })[t]);
      add('notyet','hero','worried',"No, let her sleep. We can go round again.", {pre:0.3});
      add('late', t, t === 'healer' ? 'smile' : 'neutral', ({
        archer:"All right. Give us a shout when you want me to take over.",
        healer:"You could use some sleep too, you know. I'll take the next watch.",
        mage:"I was hoping we'd get another night out here.",
        duelist:"If anybody asks, I got us lost."
      })[t], { pre: 1.0, friends:{hero:'soft'} });
      if (t === 'mage') {
        add('too','hero','neutral',"You were?");
        add('yes','mage','happy',"Yeah. I like it when it's just us.",{hold:0.6});
      }
      add('thx', 'hero', 'half', t === 'mage' ? "Me too." : "Thanks.");
    }
    add('budge', 'sister', 'happy', 'Budge up. My turn.', { friends: { hero: 'look' }, cueWord: "turn", pre: 1.9 });
    add('long', 'hero', 'surprised', t ? 'How long were you up there?' : 'How long have you known?');
    add('ages', 'sister', 'teasing', t ? 'Since about the second lap. When did I say I wanted to see the sunrise?' : 'Since the second time.', { pre: 0.5 });
    add('bed', 'sister', 'quiet', 'You always did this at bedtime.', { pre: 3.6 });
    add('did', 'hero', 'neutral', 'Did what?');
    add('one', 'sister', 'teasing', 'Another story. Then a drink of water. Then you\'d ask me if I wanted a drink of water.', { friends: { hero: 'duck' }, cueWord: "story" });
    add('thirst', 'hero', 'half', 'I was thirsty.', { pre: 0.4 });
    add('four', 'sister', 'happy', 'You drank mine too. I stayed anyway, didn\'t I?', { friends: { hero: 'soft' }, cueWord: "mine", hold: 1.2 });
  }),
  a5Eye: a5Write((add, h, one) => {
    const ask = one('mage', 'healer', 'duelist') || 'sister', big = one('duelist', 'mage', 'healer', 'archer') || 'hero';
    const who = one('duelist', 'mage', 'healer') || 'hero';
    const other = (k, fallback) => ['archer', 'mage', 'healer', 'duelist'].find(a=>h(a)&&a!==k) || fallback;
    add('green', ask, 'neutral', 'Is the water meant to be green?');
    add('was', other(ask,'hero'), 'worried', 'It wasn\'t a minute ago.', { friends: { mage: 'lean' }, cueWord: "minute" });
    add('under', 'sister', 'surprised', 'It\'s going along underneath us. Look, it\'s still going.', { pre: 0.5 });
    add('big', big, 'surprised', 'That\'s a very big fish.', { friends: { archer: 'tilt' }, cueWord: "fish" });
    add('eye', h('mage') && big!=='mage' ? 'mage' : other(big,'sister'), 'surprised', "That's just its eye!", { friends: { duelist: 'recoil' }, cueWord: 'eye', pre: 1.6, hold: 0.5 });
    add('sword', 'hero', 'worried', 'It\'s looking at my sword.', { friends: { healer: 'look' }, cueWord: "sword", pre: 0.5 });
    add('out', one('archer', 'healer', 'mage', 'duelist') || 'rival', 'neutral', 'Then put it out.', { friends: { hero: 'bow' } });
    add('likes', 'sister', 'happy', 'No, it likes it! Look, it\'s coming up to...', { hold: 0.1 });
    add('down', one('healer', 'archer', 'mage', 'duelist') || 'hero', h('healer') ? 'stern' : 'surprised', 'Sit down! Everybody sit down!', { pre: 0.5 });
    add('that', 'whaler', 'x', 'THAT IS MY WHALE!', { friends: { hero: 'look', duelist: 'duck' }, cueWord: "WHALE", pre: 3.4 });
    add('who', who, 'neutral', 'Who said that?');
    add('door', other(who,'sister'), 'neutral', 'There\'s a man on a door.');
    add('put', 'whaler', 'x', 'YOU PUT IT DOWN!');
    add('hold', 'hero', 'surprised', 'We\'re not holding it!');
    add('nine', 'whaler', 'x', 'Nine years I\'ve been after that whale. Nine! And you turn up with a light on, and it comes straight over to say hello!', { friends: { archer: 'tilt' }, cueWord: "hello", pre: 1.4 });
    add('nice', 'sister', 'neutral', 'Maybe it\'s just being nice?');
    add('nots', 'whaler', 'x', 'It is NOT nice! It is my mortal enemy! Get off its nose!', { friends: { duelist: 'recoil' }, cueWord: "nose" });
    add('line', one('archer','healer','mage') || 'sister', 'worried', "Your line! It's round our boat!", { friends: { hero: 'look', duelist: 'recoil' }, cueWord: 'boat' });
    add('slip', 'sister', 'worried', "It's pulling us under!", { pre: 0.24 });
    add('cut', 'hero', 'determined', "Let go of the rope or I'm cutting it!");
    add('dare', 'whaler', 'x', "Don't you touch that line!", { hold: 0.45 });
  }),
  a5Stubborn: a5Write((add, h, one) => {
    add('done', 'whaler', 'x', 'There. See that? It\'s done it again.');
    add('gave', 'sister', 'happy', 'It gave you your harpoon back.');
    add('every', 'whaler', 'x', 'Every morning! I throw it, and it brings it back. Nine years.', { friends: { mage: 'tilt' }, cueWord: "back" });
    add('fetch', one('healer', 'mage', 'archer', 'duelist') || 'hero', 'neutral', 'Maybe it thinks that\'s the game.', { friends: { duelist: 'soft' } });
    add('dots', 'whaler', 'x', '...', { pre: 0.6, hold: 0.7 });
    add('stub', 'whaler', 'x', 'It\'s a very stubborn animal.');
    add('used', one('mage', 'healer', 'duelist') || 'hero', 'neutral', 'Don\'t whales go places?');
    add('south', 'whaler', 'x', 'South, every winter. It hasn\'t been since the light went out. It just goes round and round here.', { friends: { healer: 'bow' }, cueWord: "light" });
    add('you', one('archer', 'healer', 'mage', 'duelist') || 'sister', 'neutral', 'Have you been anywhere?');
    add('busy', 'whaler', 'x', 'I\'ve been busy.', { friends: { archer: 'shake' }, cueWord: "busy", pre: 0.5 });
    add('rope', 'hero', 'surprised', 'It\'s got our anchor.', { friends: { mage: 'look' }, cueWord: "anchor", pre: 1.2 });
    add('show', 'whaler', 'x', 'It wants to show you something. It\'s never shown ME anything.');
    add('look', 'sister', 'surprised', 'Look! Look! That\'s it! That\'s the light!', { friends: { hero: 'lean' }, cueWord: "light", pre: 2.4 });
    add('lot', 'hero', 'surprised', 'That\'s a lot of light.', { pre: 0.6, hold: 1.0 });
  }),
  // ---------------------------------------------------------------- act 2
  a5Lamps: a5Write((add, h, one) => {
    const d = one('duelist', 'healer', 'mage', 'archer') || 'hero';
    const wide = one('mage', 'healer', 'duelist') || 'hero';
    add('wide', wide, 'neutral', 'It\'s very wide, for a lighthouse.');
    add('up', ['archer','healer','duelist'].find(k=>h(k)&&k!==wide) || (wide==='hero'?'rival':'hero'), 'neutral', 'They usually go up.', { friends: { mage: 'tilt' }, cueWord: "up" });
    add('fell', 'sister', 'neutral', 'Maybe it fell over?');
    add('boats', one('archer', 'mage', 'healer', 'duelist') || 'hero', 'surprised', 'It\'s boats.', { friends: { mage: 'look', hero: 'look' }, cueWord: "boats", pre: 1.2, hold: 1.2 });
    add('lit', 'raft1', 'x', 'It\'s lit! Wake up, it\'s lit! I saw it! It\'s coming this way!', { pre: 2.6 });
    add('mum', 'raft3', 'x', 'Get your coat on! Get everybody\'s coat on! We\'re going home!', { friends: { duelist: 'bow' }, cueWord: "home" });
    add('us', 'rival', 'quiet', 'They think we\'re the light.', { friends: { healer: 'bow' }, pre: 0.6 });
    const beside = one('archer','mage','healer') || 'hero';
    add('tell', ['healer','mage','archer'].find(k=>h(k)&&k!==d) || 'sister', 'worried', "Somebody's got to tell them.", { pre: 0.4 });
    add('ill', d, 'neutral', 'I\'ll do it.', { pre: 1.6 });
    if (h('duelist')) {
      add('wait','duelist','worried',({archer:"Tess?",mage:"Sophie?",healer:"Celestia?",hero:"{hero}?"})[beside],{pre:0.9});
      add('with','duelist','sad',"Will you come up here with me?");
      add('here',beside,'neutral', beside==='archer' ? "Yeah. Go on, I'm here." : "Of course.",{hold:0.4});
    }
    add('its', d, 'neutral', 'It\'s only a deck lamp. I\'m sorry. It\'s just us.', { friends: { mage: 'bow' }, cueWord: "sorry", pre: 1.6, hold: 1.4 });
    add('dots', 'raft1', 'x', '...', { pre: 0.8, hold: 0.8 });
    add('many', 'raft1', 'x', 'How many of you are there?', { pre: 0.5 });
    add('seven', d, 'neutral', ['Three.', 'Four.', 'Five.', 'Six.', 'Seven.'][['duelist', 'mage', 'archer', 'healer'].filter(k => h(k)).length]);
    add('eat', 'raft3', 'x', 'Have you eaten?', { friends: { duelist: 'look' }, cueWord: "eaten", pre: 0.5, hold: 0.6 });
  }),
  a5Cough: a5Write((add, h, one) => {
    const c = a5OarsListener(h);
    add('turn', c, 'neutral', 'Is it all right if I sit here?');
    add('sure', 'oarsman', 'x', 'Of course. Give us a nudge if you see the light. It\'s supposed to be my watch.');
    add('row', c, 'neutral', 'Did you use to row people over?');
    add('last', 'oarsman', 'x', 'Thirty years. The last one I took was a lady with a cough, the night before it went dark. She paid me with a button.', { friends: { healer: 'look' }, cueWord: "cough" });
    add('across', c, 'worried', 'Did she get there?');
    add('walk', 'oarsman', 'x', 'Walked up the beach on her own two feet. She didn\'t cough once.', { friends: { healer: 'look' } });
    add('foll', 'oarsman', 'x', 'She asked me if somebody could follow her over. I said any night he likes.', { friends: { healer: 'bow' }, cueWord: "follow", pre: 0.6 });
    add('dots', c, 'sad', '...', { pre: 0.8, hold: 1.2 });
    add('like', c, 'worried', h('healer') ? 'What did she look like?' : 'Did he ever come looking for her?', { pre: 0.4 });
    add('think', 'oarsman', 'x', h('healer') ? "Well, now. She had this long blue coat, and she..." : "He might have. I've been stuck out here ever since.", { friends: { healer: 'duck' } });
    add('no', c, 'sad', h('healer') ? "No. Don't. Please don't tell me." : "He could still be waiting on the pier.");
    add('ok', 'oarsman', 'x', 'You all right, love?', { friends: { healer: 'bow' }, pre: 1.0 });
    add('min', c, c==='healer'?'tired':'worried', 'Can I just sit here for a bit?', { pre: 0.8 });
    add('long', 'oarsman', 'x', 'Sit as long as you like. Nobody\'s going anywhere.', { hold: 1.4 });
  }),
  a5Trade: a5Write((add, h, one) => {
    const all = h('mage') && h('duelist') && h('archer') && h('healer');
    if (all) {
      add('eyes', 'mage', 'happy', 'Okay, me first! It\'s a stand. For your mirror!');
      add('sweet', 'duelist', 'neutral', 'Sophie. I swapped the mirror.', { friends: { mage: 'look' }, cueWord: "swapped", pre: 0.6 });
      add('for', 'mage', 'surprised', 'What for?');
      add('wax', 'duelist', 'neutral', 'Wax, for Tess\'s spare bowstring.', { friends: { archer: 'duck' } });
      add('string', 'archer', 'neutral', '...I swapped the string.', { friends: { duelist: 'tilt' }, cueWord: "swapped", pre: 0.5 });
      add('thread', 'archer', 'neutral', 'I got thread. For Celestia\'s gloves.', { friends: { healer: 'bow' } });
      add('oh', 'healer', 'worried', 'Oh, Tess.');
      add('glov', 'archer', 'neutral', 'You swapped the gloves.');
      add('this', 'healer', 'smile', 'For something for Sophie. Hold out your hand.', { friends: { mage: 'look' } });
      add('pin', 'mage', 'happy', 'A hairpin! It\'s just like my...', { pre: 0.8 });
      add('mine', 'mage', 'surprised', 'This IS my hairpin.', { friends: { duelist: 'laugh', archer: 'soft' }, cueWord: "hairpin", react: 'spark', pre: 0.9, hold: 0.8 });
    } else {
      add('eyes', 'sister', 'happy', 'Look what I got you! A little case for your pocketknife.');
      add('sweet', 'hero', 'neutral', 'I got you something too.', { pre: 0.5 });
      add('this', 'sister', 'surprised', 'What did you swap for it?');
      add('mine', 'hero', 'half', 'My pocketknife.', { pre: 0.7, hold: 0.8, friends:{sister:'laugh'} });
    }
    add('draw', 'charcoal', 'x', 'That\'s the best one I\'ve heard all week. Stand over there, the lot of you, and I\'ll draw you for it.');
    add('all', 'sister', 'laugh', 'Everybody in! Properly in! You too, with the hair!');
    add('here', 'rival', 'annoyed', 'I\'m fine here.');
    add('noti', 'sister', 'determined', 'You\'re not IN it there!', { friends: { hero: 'soft' }, cueWord: "IN" });
    add('still', 'charcoal', 'x', 'Nobody move.', { pre: 1.6 });
    if (h('duelist')) { add('can', 'duelist', 'neutral', 'Could I just turn a little to the...'); add('nob', 'charcoal', 'x', 'Nobody.'); }
    add('smile', 'sister', 'happy', '{hero}! You\'re smiling!', { friends: { hero: 'duck' }, cueWord: "smiling", pre: 4.4 });
    add('im', 'hero', 'half', 'I\'m not.');
    add('you', one('archer', 'mage', 'healer', 'duelist') || 'sister', 'neutral', 'You are. She got you.', { hold: 1.8 });
  }),
  a5Dance: a5Write((add, h, one) => {
    add('hold', 'sister', 'happy', 'Here. Hold this.');
    add('broom', 'hero', 'neutral', 'It\'s a broom handle.');
    add('two', 'sister', 'happy', 'I\'ve got one too! There\'s this thing the master taught me. It needs two people. I never got to do it, because he won\'t dance.', { friends: { hero: 'tilt' }, cueWord: "dance" });
    add('idk', 'hero', 'worried', 'I don\'t know it.');
    add('left', 'sister', 'teasing', 'I know you don\'t! Left foot. No. Your OTHER left.', { friends: { hero: 'duck' }, cueWord: "OTHER" });
    add('sorry', 'hero', 'worried', 'Sorry. Sorry! Was that your drink?', { pre: 1.6 });
    add('count', 'sister', 'determined', 'You\'re counting. Stop counting.', { friends: { hero: 'duck' } });
    add('imnot', 'hero', 'neutral', 'I\'m not.');
    add('hear', 'sister', 'laugh', 'I can HEAR you counting! Just look where I\'m going, and be on the other side of it.', { friends: { hero: 'lean' }, cueWord: "look", hold: 0.4 });
    // (here they dance: six presses, js/area5-story.js)
    add('late', 'hero', 'half', 'You missed the last step. I thought you were going to turn.', { pre: 13.5 });
    add('know', 'sister', 'happy', 'I know. I wanted to see you do it. You got it right!', { pre: 0.6, hold: 1.0 });
    if (h('duelist')) {
      add('could','duelist','neutral',"I could do that.",{friends:{archer:'look'},pre:0.9});
      if (h('archer')) {
        add('nope','archer','neutral',"Are you going to ask me, then?");
        add('really','duelist','surprised',"Would you?");
        add('yes','archer','grin',"Yeah. Give me your hand.",{friends:{duelist:'nod',healer:'soft'}});
      } else {
        add('nope','sister','teasing',"Come on, then! {hero}, give him your broom.");
        add('accept','duelist','smirk',"All right. Which one's my other left?",{friends:{hero:'laugh'}});
      }
    }
  }),
  a5Hats: a5Write((add, h, one) => {
    add('boat', 'admiralred', 'x', 'Boy! Ask him if that\'s a boat.');
    add('b1', 'cabinboy', 'x', 'Is that a boat?');
    add('see', 'admiralblue', 'x', 'Tell him I can SEE it\'s a boat!', { friends: { mage: 'tilt' }, cueWord: "SEE" });
    add('b2', 'cabinboy', 'x', 'He can see it\'s a boat.', { friends: { hero: 'tilt' } });
    add('ours', 'hero', 'neutral', 'It\'s our boat.');
    add('flag', 'admiralred', 'x', 'Tell him it\'s my new flagship!');
    add('flag2', 'admiralblue', 'x', 'Tell HIM it\'s MY new flagship!', { friends: { hero: 'shake' }, cueWord: "flagship" });
    add('b3', 'cabinboy', 'x', 'It\'s your boat, isn\'t it?', { pre: 0.5 });
    add('yeah', 'hero', 'neutral', 'Yeah.');
    add('b4', 'cabinboy', 'x', 'I\'m not telling them that.', { friends: { archer: 'soft' }, cueWord: "telling" });
    add('about', one('mage', 'healer', 'archer', 'duelist') || 'sister', 'neutral', 'What\'s the war about?');
    add('b5', 'cabinboy', 'x', 'Nobody\'s ever said. And I\'d know, because I\'d have been the one who had to say it.', { friends: { mage: 'bow' }, cueWord: "said" });
    add('leave', 'hero', 'determined', 'We\'re leaving in the morning. To light the lighthouse.');
    add('never', 'admiralred', 'x', 'Nobody leaves the fleet!', { pre: 0.7 });
    add('never2', 'admiralblue', 'x', 'Nobody leaves MY fleet!');
    add('b6', 'cabinboy', 'x', 'They both said no.', { friends: { hero: 'tilt' }, cueWord: "no" });
  }),
  a5Cast: a5Write((add, h, one) => {
    add('where', 'admiralred', 'x', 'This lighthouse. Can you really get it lit?');
    add('idk', 'hero', 'neutral', 'I don\'t know. We\'re going to try.');
    add('boy', 'admiralred', 'x', 'Boy, tell him...', { pre: 0.5 });
    add('end', 'admiralred', 'x', '...You there. In the blue. Would you take that end?', { pre: 1.1 });
    add('got', 'admiralblue', 'x', 'I\'ve got it.', { pre: 0.8 });
    add('bed', 'cabinboy', 'x', 'Can I go to bed?', { pre: 0.8, friends: { hero: 'soft', healer: 'soft' }, cueWord: "bed" });
    add('yes', 'admiralred', 'x', 'Yes.');
    add('yes2', 'admiralblue', 'x', 'Yes.');
    add('one', one('archer', 'duelist', 'mage', 'healer') || 'sister', 'neutral', 'That one\'s ours. Go on.', { pre: 1.8 });
    // (the last rope: one press; then the whole town comes undone, seen from above)
    add('look', 'sister', 'happy', 'They\'re all coming undone!', { friends: { archer: 'look', mage: 'lean' }, cueWord: "undone", pre: 5.4 });
    add('see', 'raft1', 'x', 'You get it lit! We\'ll see it from anywhere!', { friends: { hero: 'nod' }, cueWord: "lit", pre: 2.2, hold: 2.6 });
  }),
  // ---------------------------------------------------------------- act 3
  a5Rocks: a5Write((add, h, one) => {
    const t = one('archer', 'mage', 'healer', 'duelist') || 'sister';
    add('see', t, 'shout', 'I can\'t see anything!');
    add('for', 'hero', 'shout', 'What are you looking for?');
    add('light', t, 'shout', 'A light!');
    add('isnt', ['mage', 'healer', 'duelist'].find(k => h(k) && k!==t) || 'hero', 'shout', 'There ISN\'T one! That\'s why we\'re going!');
    add('gap', t, 'neutral', 'There\'s a bit over there with no lightning in it.', { pre: 1.0 });
    add('way', t, 'neutral', 'Something\'s in the way. Something really tall.', { pre: 0.4 });
    add('oh', 'hero', 'surprised', 'How far away is...', { pre: 0.2 });
  }),
  a5Ashore: a5Write((add, h, one) => {
    const d = h('duelist');
    const onShore = ['archer','mage','healer'].filter(h).length;
    add('one','hero','worried',["You're all right. Where...", "One, two...", "One, two, three...", "One, two, three, four..."][onShore]);
    add('who','hero','worried',d ? "Where's Simon? SIMON!" : "Where is he? He was right behind me!", { friends: { archer:'look',mage:'lean' } });
    if (d) {
      add('ship', 'duelist', 'neutral', 'I went down with the ship.', { friends: { hero: 'tilt' }, cueWord: "ship", pre: 3.6 });
      add('knee', 'rival', 'annoyed', 'It was up to his KNEES. He was saluting.', { friends: { duelist: 'duck', mage: 'soft' }, cueWord: "saluting" });
      add('scared','hero','worried',"I thought I'd lost you!",{pre:0.45});
      add('sorry','duelist','worried',"Sorry. My foot got caught.",{hold:0.45});
      add('back','duelist','sad',"You came back in for me.",{pre:0.45});
      add('course','rival','quiet',"Well, you stopped waving.",{pre:0.55,hold:0.7});
      add('sleeve','rival','neutral',"Oh. I've torn your sleeve.");
      add('better','duelist','smirk',"My good one, too.",{friends:{hero:'breath'},pre:0.5});
      add('sew','rival','serious',"I can sew that up for you.");
      add('seat','duelist','neutral',"Bring a needle to breakfast, then. I'll save you a seat.",{friends:{rival:'soft'},cueWord:'seat'});
      add('eat','rival','quiet',"You reckon I'll be able to eat?",{pre:0.7});
    } else add('knee', 'rival', 'annoyed', 'I\'m here. I was swimming. I\'m a great swimmer.', { pre: 3.6 });
    add('sick', one('healer', 'archer', 'mage') || 'sister', 'neutral', d ? "Well, you're not green any more." : "Hey, you're not green any more.");
    add('land', 'rival', 'laughing', 'I\'m on LAND. I love land.', { friends: { healer: 'soft' }, cueWord: "LAND" });
    add('name', 'sister', 'quiet', 'That\'s all there is left of her?', { friends: { duelist: 'bow' }, cueWord: "left", pre: 0.8 });
    add('board', 'hero', 'half', 'Yeah.', { pre: 0.5, hold: 0.6 });
    add('hands','hero','worried',"Let me see your hands.",{pre:0.65});
    add('cut','sister','quiet',"They're fine. I just held on too tight.",{pre:0.5,hold:0.8});
    add('tall', one('mage', 'archer', 'healer') || 'sister', 'surprised', 'Is that it? Is that the lighthouse?', { pre: 0.6 });
    add('dark', 'sister', 'worried', 'It\'s so dark.', { friends: { hero: 'look' }, cueWord: "dark", pre: 1.8, hold: 0.8 });
    add('knock', 'hero', 'determined', 'It\'s got a door.');
  }),
  a5Dusting: a5Write((add, h, one) => {
    const m = one('mage', 'healer', 'archer', 'duelist') || 'sister', chess = typeof Bank !== 'undefined' && Bank.story && Bank.story.a4Chess && h('mage');
    add('vis', 'keeper', 'laugh', 'Visitors! Come in! Foot, please.', { friends: { duelist: 'look' }, cueWord: "Foot" });
    add('foot', one('duelist', 'mage', 'archer', 'healer') || 'hero', 'surprised', 'He\'s wiping my boots.', { friends: { archer: 'tilt' }, react: 'notice' });
    add('oth', 'keeper', 'neutral', 'And the other one. Lovely.');
    add('clean', 'sister', 'happy', 'Everything\'s so shiny!');
    add('day', 'keeper', 'neutral', 'I polish the brass every morning. Tea? We\'ll have to share a cup.', { friends: { archer: 'tilt' }, cueWord: "cup" });
    add('book', one('archer', 'healer', 'mage') || 'hero', 'neutral', 'You filled all these logbooks?', { friends: { mage: 'lean' }, pre: 0.6 });
    add('some', 'keeper', 'neutral', 'One line a night. More if anything happens.');
    add('chess', m, 'neutral', 'Who are you playing chess with?', { pre: 0.5 });
    add('her', 'keeper', 'neutral', 'The Harbour Master. It\'s her move.', { friends: { mage: 'lean' }, cueWord: "move" });
    add('long', m, 'neutral', 'How long have you been waiting?');
    add('nine', 'keeper', 'neutral', 'Nine years. She likes to think.', { friends: { mage: 'bow' }, cueWord: "years", hold: 0.6 });
    if (chess) {
      add('um', 'mage', 'worried', "I found your bottle. I wrote back.", { pre: 0.9 });
      add('read', 'keeper', 'surprised', 'May I?', { pre: 0.55, hold: 1.2 });
      add('move', 'keeper', 'sad', 'Oh, that\'s a terrible move.', { pre: 1.2 });
      add('check','mage','surprised',"Is it? But I took your queen!");
      add('reply','keeper','sad',"You wrote 'sorry' at the bottom. She does that every time she takes my queen.",{pre:0.7,friends:{mage:'bow'},cueWord:'sorry',hold:0.8});
      add('exc', 'keeper', 'sad', 'Excuse me. I\'ll just see to the kettle.', { pre: 0.8 });
      add('is', 'sister', 'worried', 'Is he crying?', { pre: 2.2 });
      add('ket', one('archer', 'healer', 'duelist') || 'hero', 'neutral', 'He\'s seeing to the kettle.', { pre: 0.4, hold: 0.8 });
    } else {
      add('sis', 'sister', 'happy', 'We met her! You can hear her clear across the harbour.', { friends: { hero: 'look' }, cueWord: "hear", pre: 0.4 });
      add('has', 'keeper', 'surprised', 'You heard her voice?', { pre: 0.9, hold: 1.15 });
      add('ket', 'keeper', 'sad', 'I\'ll just see to the kettle.');
    }
  }),
  a5Hum: a5Write((add, h, one) => {
    const c = one('healer', 'mage', 'archer', 'duelist') || 'hero';
    const ask = one('mage','archer','duelist') || 'sister';
    add('like',ask,'neutral',"How big was the lamp?");
    add('big','keeper','neutral',"Oh, about this high. You could carry it under one arm.");
    add('warm','keeper','neutral',"On cold nights it used to hum.",{friends:{healer:'look'},cueWord:'hum'});
    add('two',c,'worried',"Two notes?",{pre:0.8,friends:{hero:'look'}});
    add('down',c,'neutral',"Down, then back up. Like this.",{hold:2.25});
    add('how','keeper','surprised',"Where did you hear that?",{pre:0.65});
    add('sleep',c,'sad',h('healer') ? "At the Abbey. I used to fall asleep listening to it." : "At the Abbey, up on our mountain.",{friends:{hero:'bow'},pre:0.65});
    add('oh','hero','surprised',"That's the Stranger's lantern.",{pre:0.8,friends:{archer:'look'}});
    const log = typeof picked==='function' && picked('notLit',0);
    add('whole',log?'hero':ask,'worried',log ? "You wrote 'Back in a minute.' Where were you going?" : "How'd it get out of the tower?");
    add('did','keeper','sad',log ? "I took the lamp to look for the Harbour Master. She'd missed a move." : "I took it out in my boat. The Harbour Master missed a move.",{pre:0.7});
    add('find',log?c:'hero','neutral',log ? "In that fog?" : "You went looking for her?");
    add('cold','keeper','sad',"I thought she'd fallen in. Then the sea went down that hole and took the lamp with it.",{hold:0.55});
    add('safe','keeper','sad',"She was home in bed with a cold.",{pre:0.45,friends:{mage:'breath'},hold:0.8});
    add('dry','keeper','sad',"This man at the Abbey... does he keep it dry?",{pre:0.6,friends:{healer:'soft'}});
    add('coat',c,'sad',"He puts it under his coat when it rains.",{pre:0.4});
    add('good','keeper','neutral',"Good. That's what I'd do.",{pre:0.6,hold:1.35});
    if (a5WatchPair(h)) {
      add('tess','healer','worried',"Tess? I think I knew that oarsman's last passenger.",{pre:1.5});
      add('sure','archer','worried',"Did he tell you her name?");
      add('stopped','healer','sad',"He got as far as her blue coat. I made him stop.",{pre:0.45,hold:0.65});
      add('company','healer','worried',"Will you come with me when I ask him?");
      add('with','archer','neutral',"Course I will.",{friends:{healer:'soft'},hold:0.85});
    }
  }),
  a5Size: a5Write((add, h, one) => {
    const a = one('healer', 'archer', 'mage', 'duelist') || 'hero';
    add('goes', 'sister', 'neutral', "Is this where the lamp went?");
    add('did', 'keeper', 'neutral', 'Right in the middle. Mind the glass.');
    add('fits', 'sister', 'happy', 'It\'s my size!', { friends: { mage: 'soft' }, pre: 2.0 });
    add('pose', one('duelist', 'mage') || 'hero', h('mage') && !h('duelist') ? 'happy' : 'smirk', h('duelist') ? 'Chin up. Give the boats something to look at.' : h('mage') ? "Hold your arms out. I want to see what happens." : 'Go on, give us a wave.');
    add('like', 'sister', 'teasing', 'Like this?', { friends: { duelist: 'nod' }, pre: 0.3 });
    add('again', one('mage', 'duelist', 'healer') || 'hero', h('mage') ? 'happy' : h('duelist') ? 'laughing' : h('healer') ? 'smile' : 'half', 'Do it again! The other arm!', { pre: 2.6 });
    add('bright', a, 'neutral', 'You can see all the way down to the rocks.', { pre: 2.6, hold: 1.2 });
    add('eleven', 'keeper', 'surprised', 'All those boats out there... They can see you!', { friends: { hero: 'look' }, cueWord: "boats", pre: 1.4 });
    add('would', 'keeper', 'neutral', 'Would you stay up there tonight? Just till I get them in?', { friends: { hero: 'look', archer: 'tilt' }, cueWord: "tonight", pre: 0.5 });
    add('ok', 'sister', 'happy', 'Sure. Wake me up if I start to nod off.', { friends: { hero: 'bow' }, cueWord: "Wake", pre: 0.5 });
    add('no', 'hero', 'determined', 'And tomorrow night?', { pre: 0.2 });
    add('stand', 'sister', 'determined', '{hero}, I can manage one night.');
    add('no2', 'hero', 'determined', 'I know you can. I\'m asking him.', { friends: { healer: 'look' }, cueWord: "him" });
    add('hurt', 'keeper', 'sad', 'They\'d have to get back, too. I\'d stay up with you.', { friends: { hero: 'bow' } });
    add('come', 'hero', 'determined', 'She wants to go across too. Who\'s going to light the way for her?', { friends: { mage: 'bow' }, cueWord: "her", pre: 0.3 });
    add('sorry', 'keeper', 'sad', 'Oh. I never asked you, did I? I\'m sorry, love.', { friends: { hero: 'breath' }, cueWord: "sorry", pre: 0.6 });
    add('wind', one('archer', 'mage', 'duelist', 'healer') || 'sister', 'worried', 'What\'s he winding?', { pre: 1.6 });
  }),
  a5Turn: a5Write((add, h, one) => {
    const c = one('healer', 'archer', 'mage', 'duelist') || 'hero', m = one('mage', 'duelist', 'healer', 'archer') || 'hero', t = one('archer', 'mage', 'duelist') || 'hero';
    add('watch', 'sister', 'determined', 'I can show them the way once, can\'t I? Give it a turn.', { pre: 1.0 });
    // (one press, and the light goes round once)
    add('beach', t, 'surprised', 'That\'s a beach.', { pre: 12.6, hold: 0.8 });
    add('there', m, 'surprised', 'There\'s somebody out ahead of us. In that little boat, look!', { pre: 1.0 });
    add('row', t, 'neutral', 'He\'s holding a lamp over his head.', { friends: { healer: 'look' }, cueWord: "lamp", pre: 1.6 });
    add('him', c, 'sad', h('healer') ? "I know how heavy that is. He used to let me carry it." : "That's him. That's the man from the Abbey.", { friends: { mage: 'bow' }, pre: 1.0, hold: 1.8 });
    a5LeaveTower(add,h,one);
  }),
};
