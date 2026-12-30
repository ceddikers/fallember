'use strict';
// AREA 4'S STORY (docs/plan/71-area-4.md section 4, docs/plan/75-area-4-enemies.md section 1; 2026-12-24). Twelve moving scenes, played on the same
// stage as the rival's and the stranger's (js/scenes-d.js Rv2Base).
//   a4Ask       setting out: the top of the mountain. She wants to go through, and something has its hands in the way.
//   a4Up        out of a hole in the ground, on the bottom of a sea. She isn't in his sword any more.
//   a4Bread     act 1's first camp: she's hungry.
//   a4Early     before the Pilot: "You're breathing."          a4Lamp     after her
//   a4Doors     the town: the names on the doors.
//   a4Laid      act 2's first camp: a table laid for one.
//   a4Dinner    before the Host: dinner's at eight.            a4Chairs   after him
//   a4Back      the pier: that isn't a hill.
//   a4Edge      act 3's first camp: he has been walking slowly.
//   a4List      before the Harbour Master: they aren't on the list.
//   a4Sea       after her, and the end of the area: the finger, the gap, and the water coming back.
// Nobody says in area 4 what fell through the hole with the sea (plan 75 section 1): only that the boats have no light to steer by.
// How the lines are written: DIALOGUE.md, docs/plan/14-writing-style.md, and the way she talks in docs/plan/69-first-talk.md.
// (When the three talks of plan 69 are in the game, a4Ask and a4Up are the two to look at again: here he sees her for the first time.)
// Viewer: tools/area4story.html?id=a4Up

const A4S = {
  NAMES: { sister: 'HIS SISTER', pilot: 'THE PILOT', host: 'THE HOST', harbourmaster: 'THE HARBOUR MASTER', stranger: 'THE STRANGER', rival: 'THE RIVAL' },
  // where they stand when nothing else is said: him in front, her beside him, the rest behind
  at: { hero: [262, 288], sister: [232, 270], mage: [202, 306], duelist: [184, 262], archer: [150, 281], healer: [122, 297] },
  walkIn: { hero: 0.3, sister: 0.1, mage: 0.7, duelist: 0.55, archer: 0.95, healer: 1.2 },
};

// ---------------------------------------------------------------- the lines. h(kind): who is there; one(a, b, ...): the first of them who is
const A4_LINES = {
  a4Ask(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, E = (id, text, o) => L.push(Object.assign({ id, voice: 'ember', text }, o || {}));
    add('here', 'hero', 'neutral', 'Well? You said to ask you again when we got here.');
    E('think', 'I want to go through. Will you come with me?', { friends: { hero: 'look' } });
    add('thru', 'hero', 'neutral', "Yeah. How do we get through there?");
    E('was', 'I remember trying to get to the other side. There were people ahead of me. Then we all got stuck.');
    add('arm', 'stranger', 'asking', 'I\'ve tried reaching through. I couldn\'t feel anything. Just cold water, right up to my shoulder.');
    const warning=one('archer','mage','duelist','healer') || 'hero';
    add('hand', warning, 'worried', 'What about that hand?', { friends: { mage: 'lean', hero: 'look' }, cueWord: "hand" });
    const eye=['mage','healer','duelist','archer'].find(k=>h(k)&&k!==warning) || 'stranger';
    add('big', eye, eye==='stranger'?'asking':'surprised', "I can see it from here! It's still got hold of the edge.", { hold: 0.3 });
    E('stop', 'I wonder if he can hear us. I\'ve been yelling at him to let go for years.');
    add('ask', 'hero', 'determined', 'Maybe we\'d have better luck talking to him from the other side.');
    if (h('duelist')) {
      add('ask2', 'duelist', 'worried', "You're doing the talking. He nearly took my head off.");
      add('nice', 'hero', 'half', "I'll do it. You can stand behind me.", { friends:{duelist:'duck'} });
    }
    add('if', 'stranger', 'sad', 'And if he does let go? The wound will close. I can\'t get all these people out in time.');
    add('know', 'hero', 'neutral', 'Could you hold it open? Just long enough for us to find a way to get them through?');
    add('stay', 'stranger', 'smile', 'I can try. Give me a shout before he lets go, would you?');
    if (h('duelist')) {
      add('roof', 'duelist', 'sad', Bank.story.campActPair ? 'Remember that ember I told you about? The one that came through our roof?' : 'An ember came through the roof of our theater once. Burned the whole place down.', { pre: 0.85, friends: { archer: 'look', hero: 'look' } });
      add('someone', 'duelist', 'worried', 'Do you think that was somebody?', { pre: 0.45, hold: 0.75 });
      add('unsure', h('archer') ? 'archer' : 'hero', 'worried', "I don't know.", { pre: 0.65 });
      add('tickets', 'duelist', 'sad', "I used to think if I'd been inside, I could've put it out.", { friends: { mage: 'bow' }, hold: 0.65 });
      if (h('archer')) add('inside', 'archer', 'worried', "I'm glad you were outside, Simon.", { pre: 0.4, friends: { duelist: 'bow' }, cueWord: 'outside' });
      if (h('archer')) {
        add('quietly', 'duelist', 'sad', "...Me too.", { hold: 0.5 });
        add('together', 'archer', 'neutral', "Here. Want to go down together?", { pre: 0.7, friends: { duelist: 'look' } });
        add('please', 'duelist', 'sad', 'Yeah. Please.');
      } else {
        add('inside','hero','worried',"I'm glad you weren't in there, Simon.",{hold:0.6});
        add('please','duelist','sad',"Can I hang on to you on the way down?");
        add('handhere','hero','neutral',"Here. I've got you.",{friends:{duelist:'nod'}});
      }
    } else if (h('archer')) {
      add('roof', 'archer', 'worried', "I came up here so nobody else would have to run from those things.", { pre: 0.7 });
      add('unsure', 'hero', 'worried', "I still want it shut, Tess.");
      add('please', 'archer', 'neutral', "Then let's get them out of there.", { hold: 0.55 });
    }
    if (h('mage')) {
      add('falling', 'mage', 'worried', "Look, there's another one coming down.", { friends: { hero: 'look' }, cueWord: 'another' });
      add('mark', 'mage', 'worried', 'It landed by the road.', { pre: 1.15, friends: { hero: 'look' } });
      add('page', 'mage', 'neutral', "I'll put it on the map.", { hold: 0.45 });
      add('where', 'hero', 'worried', "Can I see?");
      add('friend', 'mage', 'neutral', "See that tree on the bend? It landed just past there.");
      add('knowtree', 'hero', 'half', "The one that looks like a chicken.");
      add('samebird', 'mage', 'happy', "I thought it was just me.", { friends: { hero: 'soft' }, hold: 0.55 });
    }
    E('ready', one('archer','duelist','mage','healer') ? 'Ready? Everybody hang on to somebody. {hero}, you hang on to me.' : 'Ready? {hero}, hang on tight.', { friends: { healer: 'breath' }, cueWord: 'hang', pre: 0.9 });
    return L;
  },
  a4Up(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, other = one('mage', 'archer', 'healer', 'duelist');
    add('sick', one('mage', 'healer', 'archer'), 'flustered', 'We were going up. Why did we come out on the floor?');
    if (h('duelist')) { add('feet', 'duelist', 'smirk', 'I landed on my feet, if anyone was looking.'); add('nobody', one('archer', 'healer', 'mage'), 'neutral', 'Nobody was looking.'); }
    add('all', 'hero', 'worried', other ? 'Is everybody okay?' : 'Hey. We made it. You all right in there?');
    if(h('healer'))add('check','healer','neutral', "I think so. How about you?");
    add('sword', 'hero', 'surprised', 'My sword\'s gone out. She\'s not in it.', { react: 'alert', friends: { mage: 'recoil', healer: 'look' }, cueWord: "out", pre: 0.5, hold: 0.3 });
    add('hey', 'hero', 'worried', 'Hey! Where are you? Can you hear me?');
    add('down', 'sister', 'happy', 'Down here! Give me a hand! {hero}, I\'ve got hands!', { friends: { hero: 'bow' } });
    add('dots', 'hero', 'surprised', '...', { pre: 1.6 });
    add('what', 'sister', 'surprised', 'What? What is it? Is it my hair?');
    add('you', 'hero', 'half', 'You\'re here.');
    add('look', 'sister', 'laugh', 'I\'m here! Look, I\'ve got feet! I left a footprint! {hero}, I left a FOOTPRINT!', { friends: { mage: 'soft' } });
    if (other) {
      add('hi', other, other === 'mage' ? 'happy' : 'neutral', { mage: 'Hi! I\'m Sophie!', archer: 'Hi. I\'m Tess.', healer: 'Hello. I\'m Celestia.', duelist: 'Hi. Simon. You might have heard of me.' }[other]);
      add('know', 'sister', 'happy', { mage: 'I know who you are! I\'ve been listening to you talk for months!', archer: 'I know! You\'re the one who\'s nice to him when he\'s asleep!', healer: 'I know! I love your songs. I do the low part, you just can\'t hear me!', duelist: 'I know. I\'ve heard you practise that.' }[other]);
      if (other === 'mage') {
        add('heard', 'mage', 'flustered', "Oh. Even when I was practising what to say to you?", { friends: { hero: 'look' }, cueWord: 'practising' });
        add('intro', 'sister', 'teasing', "I liked the bit about the frogs.", { friends: { mage: 'duck', hero: 'soft' }, cueWord: 'frogs' });
        add('private','mage','flustered', "{hero}! You said she was asleep!");
        add('secret','hero','half', "She said good night!");
        add('first','sister','happy', "I wanted to hear the rest! Can I see the drawings later?");
        add('show','mage','happy', "Yeah! I'll show you when we stop.", { friends:{hero:'soft'},hold:0.5 });
      }
      if (other === 'archer') add('not', 'archer', 'sulking', "I'm nice to him when he's awake, too.", { friends:{hero:'soft'} });
    }
    // Her name (js/names.js): the first time any of them hears it. Until he says it she is ASH'S SISTER over her own lines. The two of them bicker over it
    // (the user, of a sad first version: "way too serious, i want it more as a playful? natural relationship")
    if (other) {
      const asks = (other === 'mage' ? one('archer', 'duelist', 'healer') : ['healer', 'duelist'].find(k => h(k) && k !== other)) || other;
      add('nmAsk', asks, asks === 'mage' ? 'surprised' : 'neutral', { archer: 'So what do we call you?', duelist: "I didn't catch your name.", healer: "What's your name, by the way?", mage: "Wait, what's your name?" }[asks]);
      add('nmTold', 'sister', 'surprised', "He didn't tell you?", { friends: { hero: 'look' } });
      add('nmJust', asks, asks === 'mage' ? 'surprised' : 'neutral', { archer: 'He just says "my sister."', duelist: 'He only ever says "my sister."', healer: 'He always says "my sister."', mage: 'No! He just says "my sister"!' }[asks]);
      add('nmHey', 'sister', 'surprised', "{hero}! I've got a name!", { friends: { hero: 'duck' }, cueWord: 'name' });
      add('nmKnow', 'hero', 'deadpan', "I know you've got a name.");
      add('nmThen', 'sister', 'teasing', 'So tell them!');
      add('nmRin', 'hero', 'smirk', 'This is Rin. She turned our goat pink.', { friends: { mage: 'look', duelist: 'tilt' }, cueWord: 'pink' });
      add('nmHi', 'sister', 'laugh', 'That was an accident! Hi!', { friends: { mage: 'laugh', archer: 'laugh' }, cueWord: 'accident', hold: 0.4 });
    } else {
      add('nmRin', 'hero', 'deadpan', 'Rin. That was my foot.');
      add('nmHi', 'sister', 'laugh', 'Oops! Sorry!', { hold: 0.4 });
    }
    add('tall', 'sister', 'surprised', 'Wait. You got so tall! When did you get so tall?', { friends: { hero: 'soft' }, cueWord: "tall", pre: 0.45 });
    add('ages', 'hero', 'half', 'It\'s been a while.');
    add('measure', 'sister', 'teasing', "You used to stand on your toes to see over my shoulder.");
    add('still', 'hero', 'half', "You'd crouch down and pretend I was taller.", { friends: { mage: 'soft' } });
    add('caught', 'hero', 'half', "There. You're doing it again.", { hold: 0.65 });
    add('sea', one('archer', 'mage', 'healer', 'duelist') || 'hero', 'surprised', "Hang on. Those are boats over there. Are we on the bottom of the sea?",{pre:0.85});
    add('where', 'sister', 'surprised', 'Then where\'s the sea?');
    add('lights', one('archer', 'duelist', 'mage', 'healer') || 'hero', 'neutral', 'I don\'t know, but there are lights on past the boats. That\'s a town.');
    add('race', 'sister', 'laugh', 'Race you!', { friends: { archer: 'look' }, cueWord: "Race" });
    add('she', 'hero', 'half', '...She\'s going to do that the whole way.');
    { const n = L.findIndex(l => l.id === 'nmRin'); L.forEach((l, i) => { if (l.who === 'sister') l.tag = i < n ? '{HERO}\'S SISTER' : 'RIN'; }); }
    return L;
  },
  a4Bread(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, cook = one('healer', 'archer', 'mage', 'duelist');
    add('is', 'sister', 'neutral', 'Is anybody going to eat that?');
    add('mine', cook || 'hero', 'neutral', ({
      healer: "Go on. Careful, the middle's hot.",
      archer: "I was. Here, take it.",
      mage: "Oh! Did I miss you? Here.",
      duelist: "After you. Leave me a corner, would you?"
    })[cook] || "You can have mine.");
    add('good', 'sister', 'surprised', 'This is so good. What is it?', { friends: { healer: 'soft' }, cueWord: "good" });
    add('bread', cook || 'hero', cook === 'mage' ? 'surprised' : 'neutral', 'It\'s bread.');
    add('love', 'sister', 'laugh', 'I love bread! I forgot about bread! Is there butter?', { friends: { mage: 'soft' } });
    // A stop at the stranded boat can give her dinner before this fire.
    add('last', h('mage') ? 'mage' : 'hero', 'worried', h('mage') ? 'Do you remember the last thing you ate at home?' : 'What did you have the day you went up?');
    add('morn', 'sister', 'happy', "That morning? An apple. I didn't even sit down.", { friends: { mage: 'bow', healer: 'bow' }, cueWord: 'morning' });
    if (h('mage')) {
      add('oh', 'mage', 'sad', '...Oh.', { hold: 0.45 });
      add('butter', 'mage', 'determined', "I'll get the butter.");
    } else add('oh', 'hero', 'worried', "...There's butter in my bag.");
    add('half', 'sister', 'neutral', "Here. I saved you the end.");
    add('take', 'hero', 'neutral', "You have it.");
    add('not', 'sister', 'worried', "But you're not eating.");
    add('no', 'hero', 'neutral', 'I\'m not hungry.');
    add('stare', 'sister', 'teasing', 'You\'re just staring at me.', { friends: { hero: 'duck' }, cueWord: "staring" });
    add('chew', 'hero', 'half', 'You chew really loud.');
    add('years', 'sister', 'laugh', 'I\'ve got years to catch up on!', { friends: { healer: 'soft' } });
    return L;
  },
  a4Early(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('oh', 'pilot', 'x', 'Oh! There you are! Stop there, don\'t come straight at me, it\'s soft in the middle.');
    add('every', 'pilot', 'x', 'I\'ve been out here with the lamp every single night. I\'d started to think I\'d got the wrong beach.');
    add('hi', 'sister', 'happy', 'Hi! Is that the town?');
    add('town', 'pilot', 'x', 'That\'s the town! Your beds are made and there\'s soup on. Come on, all of you. Stay by the light and step where I step.');
    add('wait', 'hero', 'neutral', 'Hang on. You were waiting for us?');
    add('for', 'pilot', 'x', 'For anybody! Hold still a second, love, let me have a look at your face.', { friends: { archer: 'lean' } });
    add('oh2', 'pilot', 'x', '...You\'re breathing.', { friends: { hero: 'tilt' }, pre: 1.1, hold: 0.7 });
    add('yeah', 'hero', 'deadpan', 'Yeah?');
    add('allb', 'pilot', 'x', h('mage') || h('archer') || h('healer') || h('duelist') ? "You're ALL breathing! Back up, please. Off the path!" : "Back up, love. Off the path!", { friends: { mage: 'alert', hero: 'recoil' }, cueWord: 'Back' });
    add('me', 'sister', 'surprised', 'Me too?');
    add('pass', 'pilot', 'x', "Oh, no, sweetheart. You can go straight on in. He has to stay here.");
    add('what', one('archer', 'duelist', 'mage', 'healer') || 'hero', 'worried', 'What\'s wrong with breathing?');
    add('early', 'pilot', 'x', 'Love, once you go in, you might not get back out. How am I supposed to explain that to your families?', { friends: { hero: 'bow' } });
    add('turn', 'sister', 'worried', "{hero}? I can go the rest of the way on my own, if you want.", { pre: 0.6, friends: { hero: 'look' } });
    add('alone', 'hero', 'worried', "No. You did that last time.", { pre: 0.4, friends: { mage: 'bow' },hold:0.65 });
    add('family', 'hero', 'determined', "She's my family. I'm going with her.", { friends: { healer: 'soft' }, cueWord:'family', pre:0.55 });
    const friend=one('mage','archer','duelist','healer');
    if(friend){
      add('others','hero','worried', "You can wait for us here, though.");
      add('which',friend,'neutral',({mage:"How long?",archer:"How long do you reckon you'll be?",duelist:"How long are we talking?",healer:"For how long?"})[friend]);
      add('answer','hero','worried', "I don't know.");
      add('coming',friend,friend==='mage'?'worried':'neutral',({
        mage:"I don't want to sit here wondering if you're coming back. I'm coming too.",
        archer:"I hate waiting. Which bit did she say was soft?",
        duelist:"I think I'd rather take my chances with you.",
        healer:"Well, I can't look after either of you from here."
      })[friend],{friends:{hero:'look'},hold:0.5});
    }
    add('take','hero','neutral',friend ? "Can you let us through, please?" : "Please let me through.",{pre:0.6});
    add('home', 'pilot', 'x', 'Oh, sweetheart. I\'m sorry. You\'ll have to get past me first.');
    return L;
  },
  a4Lamp(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('allr', 'pilot', 'x', 'All right. All right, I\'m done. My knees are done.');
    add('ok', 'sister', 'worried', 'Are you okay?');
    add('hit', 'pilot', 'x', 'First people in all this time, and I hit them with the lamp.');
    add('check', 'sister', 'determined', "Let me see. You've got sand in that cut.", { pre: 0.55 });
    add('who', 'pilot', 'x', "You're looking after me?", { hold: 0.45 });
    add('still', 'sister', 'teasing', "Well, I'm trying to. Hold still.", { friends: { healer: 'soft' }, cueWord: 'trying' });
    add('nob', one('healer', 'mage', 'archer', 'duelist') || 'hero', 'worried', 'You said we were the first. How long have you been waiting?', { pre: 0.55 });
    add('boats', 'pilot', 'x', 'Nine years. We used to send boats out every night. Then one night the whole sea just ran away.', { friends: { healer: 'bow' } });
    add('hole', 'hero', 'neutral', 'Down the hole we came through? There\'s a man with both hands in it.');
    add('him', 'pilot', 'x', 'Oh, bless him. When the boats couldn\'t go out, he got down on his knees and started fishing people out himself.', { friends: { archer: 'look' } });
    add('him2', one('archer', 'duelist', 'mage', 'healer') || 'sister', 'surprised', 'He was trying to pull us out?', { friends: { hero: 'look' }, cueWord: "pull" });
    add('mistake', 'hero', 'worried', "We hit him. Every time he reached for us.", { pre: 0.6, friends: { archer: 'bow', duelist: 'bow' }, hold: 0.65 });
    if(h('duelist')){
      add('both','duelist','worried',"I thought he was going to crush you.");
      add('knew','hero','worried',"So did I.",{hold:0.65});
    }
    add('let', 'hero', 'neutral', 'I need to talk to him. Can you get me up there?');
    add('she', 'pilot', 'x', 'You want the Harbour Master, love. She\'s on the pier, straight through town.');
    if (h('healer')) { add('lamp', 'pilot', 'x', 'Here, you have this, you\'ve got the hands for it. I know the way in the dark.'); add('sure', 'healer', 'worried', 'Are you sure? What if someone comes?'); add('shout', 'pilot', 'x', 'Then I\'ll shout.'); }
    else add('wipe', 'pilot', 'x', 'Go on, before I change my mind.');
    add('feet', 'pilot', 'x', 'And wipe your feet! They\'ve only just done the floors!', { friends: { mage: 'duck' }, cueWord: "wipe" });
    return L;
  },
  a4Doors(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, a = one('mage', 'healer', 'archer', 'duelist');
    add('names', a || 'hero', a === 'mage' ? 'surprised' : 'neutral', 'There\'s a name on every door.');
    add('who', ['archer', 'duelist', 'healer'].find(k => h(k) && k !== a) || 'sister', 'neutral', 'Anybody we know?');
    if (h('mage')) { add('no', 'mage', 'neutral', 'No. No. No... Oh.'); add('me', 'mage', 'surprised', 'It says "Sophie. Two candles. Doesn\'t like the dark."', { friends: { hero: 'lean', healer: 'bow' }, cueWord: "candles", hold: 0.4 }); add('lots', 'hero', 'neutral', 'Lots of people are called Sophie.'); add('candles', 'mage', 'worried', 'I do have two candles, though.', { friends: { duelist: 'bow' } });
      add('candle', 'hero', 'worried', "I know. You always leave one by my boots so I can find them.", { friends: { mage: 'soft' }, cueWord: 'boots' });
      add('close', 'mage', 'worried', "Will you come over here? I don't want to look in there by myself.");
      add('stay', 'hero', 'half', "Sure. I'm right here.", { hold: 0.45 });
      add('inside', 'mage', 'worried', "There's only one by the bed.", { pre: 0.8 });
      add('other', 'hero', 'worried', "Where's the other one?");
      add('boots', 'mage', 'worried', "Down here. Right where you take your boots off.", { friends: { hero: 'bow' }, pre: 0.45, hold: 0.65 });
      add('shut', 'hero', 'worried', "Shall I shut it?");
      add('please', 'mage', 'worried', "Please.", { hold: 0.65 });
    }
    if (h('duelist')) {
      add('small', 'duelist', 'neutral', h('mage') ? "Sophie? Do you want to know what's in mine?" : "Well, I've found mine.");
      add('sm2', one('mage', 'archer', 'healer') || 'hero', 'neutral', h('mage') ? "Go on." : "What's in there?");
      add('room', 'duelist', 'cold', "Six mirrors. You'd think I could have a bed instead of one of them.", { friends: { mage: 'soft', archer: 'tilt' }, cueWord: 'Six' });
      if(h('mage')){
        add('howmany','mage','neutral',"Did you look in all six?");
        add('allof','duelist','neutral',"Well, I had to check the back of my head.",{friends:{mage:'laugh'},cueWord:'back'});
      }
      add('yours', 'duelist', 'neutral', "What did you get, {hero}?");
      add('nolook', 'hero', 'deadpan', "I'm not looking.");
    }
    if (h('healer')) {
      add('warm', 'healer', 'neutral', "They've even warmed the sheets.");
      if(h('archer')){
        add('out','archer','worried', "Celestia? Come out of there.");
        add('heel','healer','smile', "Tess, I've still got one foot in the street.");
        add('two','archer','neutral', "Good. Let's have the other one.", {friends:{healer:'soft'}});
      }
    }
    add('friend', 'sister', 'happy', 'There\'s one for your friend with the hair! It\'s got a really good view!', { friends: { hero: 'look' } });
    add('dont', 'hero', 'half', 'Don\'t tell him that.');
    add('mine', 'sister', 'quiet', 'Oh. Here\'s me.', { friends: { hero: 'bow' }, cueWord: "me", pre: 1.2 });
    add('is', 'hero', 'neutral', 'Is it nice?');
    add('light', 'sister', 'surprised', 'They left the light on.', { pre: 0.5, hold: 0.8 });
    add('waited', 'hero', 'worried', "Do you think somebody's in there?");
    add('lefton', 'sister', 'quiet', "No. I think they left it on for me.", { pre: 0.55, friends: { hero: 'bow' } });
    add('go', 'hero', 'worried', 'Do you want to go in?');
    add('noty', 'sister', 'determined', 'Not yet. Come on, it\'s this way.', { friends: { healer: 'soft' }, pre: 0.8 });
    return L;
  },
  a4Laid(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('forty', one('archer', 'duelist', 'mage', 'healer') || 'hero', 'neutral', 'There are forty made beds on this street, and we\'re sleeping on the road.');
    add('you', 'hero', 'neutral', one('archer', 'duelist', 'mage', 'healer') ? 'You can have one.' : "You sure you don't want yours?");
    add('nope', one('archer', 'duelist', 'mage', 'healer') || 'sister', 'neutral', 'I\'m good.', { friends: { healer: 'tilt' }, cueWord: "good" });
    if (h('duelist')) {
      add('home', 'duelist', 'neutral', 'First thing I do when we\'re home, I\'m putting on a show. All of us in it.');
      add('part', 'sister', 'happy', 'Who am I?');
      add('lead', 'duelist', 'smirk', 'You\'re the lead. You\'ve got the hair for it. {hero} can be a tree.', { friends: { mage: 'lean' }, cueWord: "lead" });
      add('tree', 'hero', 'deadpan', 'I\'ve been a tree. I was good.', { friends: { duelist: 'tilt' } });
      add('cost', 'sister', 'happy', 'Can I have a sword fight? On a roof? And then I...', { friends: { hero: 'look' }, cueWord: "sword" });
      add('when', 'duelist', 'neutral', 'And then you what?', { pre: 0.7 });
    } else {
      add('home', one('mage', 'healer', 'archer') || 'hero', 'neutral', 'First thing I do when we\'re home, I\'m sleeping for two days.');
      add('part', 'sister', 'happy', 'I\'m going to go and see that goat! And I\'m going to sit on the roof, and...');
      add('when', 'hero', 'neutral', 'And what?', { pre: 0.7 });
    }
    add('soup', 'sister', 'quiet', 'I keep doing that. Making plans for when we get home.', { friends: { hero: 'bow', duelist: 'bow' } });
    add('today', 'hero', 'worried', "I nearly asked if you still wanted the bed by the window.", { pre: 0.65 });
    add('bunk', 'sister', 'quiet', "I do.", { friends: { hero: 'soft' }, hold: 0.8 });
    if (h('duelist')) {
      add('roofpart', 'duelist', 'neutral', "Would you still like to do the fight?");
      add('here', 'sister', 'surprised', "Here?");
      const bell = h('archer') ? 'archer' : 'hero';
      add('here2', 'duelist', 'neutral', "What do you mean, here? We're on a roof. It's nearly midnight.", { friends: { hero: 'soft' } });
      add('tiles', 'duelist', 'smirk', "Somewhere below us, a clock begins to strike...", { friends: { archer: 'look' }, cueWord: 'clock' });
      add('chime', bell, 'neutral', "Bong.", { pre: 0.55, friends: { duelist: 'nod' } });
      add('small', 'sister', 'determined', "Ha! Got you!", { pre: 0.2, friends: { duelist: 'recoil' }, cueWord: 'Got' });
      add('wound', 'duelist', 'flustered', "Already? I've got a whole speech.", { pre: 0.45 });
      add('lastwords', 'sister', 'teasing', "You can say it while you're dying.");
      add('again', bell, bell === 'hero' ? 'half' : 'grin', "Bong.", { pre: 0.5, friends: { sister: 'laugh', mage: 'laugh' }, hold: 1.05 });
    }
    add('every', 'sister', 'quiet', "I went back to that room, you know. While you were getting the fire going.", { pre: 0.85, hold: 0.5 });
    add('sit', 'hero', 'worried', "I wondered where you'd got to. Did you go in?");
    add('did', 'sister', 'quiet', "Just for a minute. They'd set a place for me. I was going to eat in there, but I could hear you out here.", { friends: { hero: 'soft' }, cueWord: "minute", pre: 0.5 });
    add('bread', 'sister', 'happy', 'I brought the bread out with me. Want half?', { pre: 0.9 });
    return L;
  },
  a4Dinner(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('eve', 'host', 'x', 'Good evening! And right on time. May I take your coats?');
    add('not', 'hero', 'neutral', 'We\'re not staying. We\'re just trying to get to the pier.');
    add('course', 'host', 'x', 'Of course you are. After dinner.');
    if (h('duelist')) { add('what', 'duelist', 'neutral', 'What\'s for dinner?', { friends: { archer: 'look' } }); add('sim', one('archer', 'healer', 'mage') || 'hero', 'neutral', 'Simon.'); add('ask', 'duelist', 'neutral', 'I\'m only asking.'); }
    add('lock', 'host', 'x', 'Excuse me, there\'s a terrible draught.', { hold: 0.7 });
    add('did', one('healer', 'archer', 'mage') || 'hero', 'worried', 'Did he just lock us in?', { react: 'alert', friends: { hero: 'recoil' } });
    add('sorry', 'hero', 'neutral', 'Could you unlock it, please? We need to get to the pier.');
    add('sixty', 'host', 'x', 'I lay sixty places every night. Every morning I put them all away again. Sixty!');
    add('soup', 'host', 'x', 'And tonight somebody finally walks in, and they want to leave before the SOUP?', { friends: { healer: 'bow' }, cueWord: "somebody" });
    add('think', 'sister', 'worried', '{hero}, I think you should sit down.', { friends: { hero: 'lean' } });
    add('offer', 'hero', 'neutral', "I'll sit down if you unlock the door.");
    add('cold', 'host', 'x', "You'll be gone the minute I turn my back.", { hold: 0.35 });
    add('key', 'hero', 'determined', 'Give me the key.', { pre: 0.45, friends: { duelist: 'look' } });
    add('rule', 'host', 'x', 'Nobody goes away hungry. It\'s the only rule I\'ve got.');
    return L;
  },
  a4Chairs(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('nice', 'host', 'x', 'Oh. So that\'s what they\'re like.');
    add('what', one('duelist', 'mage', 'archer', 'healer') || 'hero', 'neutral', 'What are?');
    add('chair', 'host', 'x', 'The chairs. I\'ve never had a minute.', { friends: { duelist: 'bow' }, cueWord: "chairs" });
    add('taste', 'sister', 'neutral', "Have you tried the soup?");
    add('own', 'host', 'x', "I made it, my dear.");
    add('taste2', 'sister', 'determined', "I know. Have you had any?");
    add('taste3', 'host', 'x', "...No. I suppose I haven't.", { friends: { healer: 'bow' }, hold: 0.45 });
    add('good', 'sister', 'happy', "You should. It's really good.", { friends: { hero: 'look' } });
    add('ate', 'hero', 'deadpan', 'Were you eating that the whole time?', { friends: { mage: 'notice' }, cueWord: 'eating' });
    add('only', 'sister', 'teasing', "I had to keep moving my bowl. You nearly stepped in it.", { friends: { duelist: 'soft', archer: 'tilt' }, cueWord: "stepped" });
    add('really', 'host', 'x', "You don't think it's a bit salty?");
    add('sec', 'sister', 'happy', "No! Can I have the recipe?", { friends: { healer: 'soft' }, cueWord: "recipe", pre: 0.4 });
    add('back', 'host', 'x', "I'll write it down. Oh! The key. Catch!", { hold: 1.0, friends: { hero: 'look' }, cueWord: 'key' });
    add('pier', 'host', 'x', "Straight through that curtain for the pier.");
    add('bowl','hero','neutral',"Could I have some of that soup first?");
    add('you','host','x',"I thought you were in a hurry.");
    add('door','hero','half',"Well, I've got the key now.",{friends:{duelist:'soft'}});
    add('sitdown','host','x',"Oh. Well, pull up a chair, then.",{pre:0.5,hold:0.8});
    if (h('mage')) { add('sign', 'host', 'x', 'Before you go, would you sign the book? People are meant to sign on the way out. Nobody\'s ever gone out.'); add('put', 'mage', 'surprised', 'What do I write?'); add('like', 'host', 'x', 'Whatever you like! I don\'t mind!'); add('wrote', 'mage', 'happy', '"Lovely soup. Bit of a fight."', { friends: { hero: 'soft', duelist: 'laugh' }, cueWord: 'fight' }); }
    else add('again', 'host', 'x', 'Do come back. Not soon. But do.');
    return L;
  },
  a4Back(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, t = one('archer', 'healer', 'mage', 'duelist') || 'hero', far = typeof Bank !== 'undefined' && Bank.story && Bank.story.a4Stone;
    add('whoa', one('duelist', 'mage', 'healer', 'archer') || 'sister', 'surprised', 'Whoa! Is it supposed to do that?', { react: 'notice' });
    add('hold', 'hero', 'determined', 'Hold on to the rail!', { react: 'alert', friends: { mage: 'recoil' } });
    add('stop', one('mage', 'healer', 'archer') || 'sister', 'worried', 'It\'s stopped. What was that?');
    add('rope', 'sister', 'surprised', 'It\'s the ropes. Somebody\'s pulling on them. Look, they go all the way out to that hill.');
    add('hill', one('mage', 'healer', 'duelist') || 'hero', 'neutral', 'What hill?', { hold: 0.6 });
    add('moved', one('healer', 'mage', 'duelist') || 'sister', 'surprised', 'It moved. Hills don\'t move.', { friends: { archer: 'lean' }, cueWord: "moved", pre: 1.4 });
    add('back', t, 'neutral', 'That\'s not a hill. That\'s somebody\'s back.', { hold: 0.9 });
    add('five', t, 'neutral', 'Five.', { pre: 1.0 });
    add('fwhat', t === 'hero' ? 'sister' : 'hero', 'neutral', 'Five what?');
    add('fing', t, 'neutral', far ? 'Fingers. The one that grabbed us only had four. And that long stone on the sand, with the line across the end. That was a fingernail.' : 'Fingers. The hand that grabbed us only had four, I counted. The other one\'s got five.', { friends: { hero: 'bow', mage: 'look' } });
    if (far) {
      const reply = ['mage', 'duelist', 'healer'].find(k => k !== t && h(k)) || (t === 'hero' ? 'sister' : 'hero');
      const memory = far.choice;
      const line = memory === 'rest' ? 'I sat on it!' :
        memory === 'dig' ? (h('archer') ? 'Tess, are you sure that was a crab?' : 'We dug under his fingernail!') :
        memory === 'climb' ? 'We could see the boats from the top of his finger!' : "Oh, so that's why it was warm!";
      add('ew', reply, 'surprised', line, { react: 'jump' });
    }
    add('knees', 'sister', 'worried', 'He\'s on his knees. He\'s got both arms down that hole, right up to here.', { friends: { healer: 'bow' }, cueWord: "knees" });
    add('long', 'hero', 'neutral', 'How long do you think he\'s been like that?');
    add('dunno', 'sister', 'quiet', 'I don\'t know. My arms hurt just looking at him.', { friends: { hero: 'look' }, cueWord: "arms" });
    return L;
  },
  a4Edge(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('slow', 'sister', 'teasing', 'You\'re walking really slowly, you know.');
    add('not', 'hero', 'neutral', 'I\'m not.');
    add('are', 'sister', 'teasing', 'You are. You stopped to look at a bucket.', { friends: { hero: 'duck' } });
    add('buck', 'hero', 'deadpan', 'It was a good bucket.', { pre: 0.4 });
    add('dots', 'sister', 'quiet', '...', { pre: 0.5 });
    add('when', 'hero', 'neutral', 'Can I ask you something?', { pre: 0.9 });
    add('mm', 'sister', 'neutral', 'Mm?');
    add('stay', 'hero', 'neutral', 'When we get to the other side, you\'re staying, aren\'t you?', { hold: 0.7 });
    add('yeah', 'sister', 'quiet', 'Yeah. I think so.', { friends: { hero: 'bow' }, pre: 1.1, hold: 0.6 });
    add('ok', 'hero', 'neutral', 'Okay.', { pre: 1.0 });
    add('mad', 'sister', 'worried', 'Are you mad?');
    add('no', 'hero', 'neutral', 'No. I only just got you back on Tuesday.', { pre: 0.5 });
    add('is', 'sister', 'surprised', 'Is it Tuesday?', { friends: { hero: 'tilt' }, cueWord: "Tuesday" });
    add('idk', 'hero', 'half', 'I don\'t know.');
    add('ex', 'sister', 'happy', 'Tomorrow we can walk slowly. I\'ll look at the buckets with you.', { friends: { hero: 'soft' }, cueWord: "Tomorrow", pre: 0.8 });
    return L;
  },
  a4List(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); };
    add('list', 'harbourmaster', 'x', 'Names.');
    add('hero', 'hero', 'neutral', '{hero}. Are you the Harbour Master?');
    add('noton', 'harbourmaster', 'x', 'You\'re not on my list. Hang on. Did you come up by yourselves?');
    add('let', 'hero', 'neutral', 'Yeah. We need your help getting the others out. Can you get him to let go?');
    add('know', 'harbourmaster', 'x', "Let go? Here. See how many names are on this list? They're all still down there.");
    add('nine', 'harbourmaster', 'x', "In nine years I've crossed off one name. Yours, love.", { friends: { hero: 'look', mage: 'bow' }, cueWord: "years" });
    add('one', 'sister', 'surprised', "Just me?", { friends: { hero: 'bow' }, hold: 0.5 });
    add('others', 'sister', 'worried', "The others were right beside me. Why couldn't he get them too?", { friends: { hero: 'look' } });
    add('best', 'harbourmaster', 'x', "You saw his hands. He's scared he'll crush them if he tries to pick them up.", { friends: { hero: 'look' }, cueWord: "crush", hold: 0.4 });
    add('near', 'hero', 'worried', "Could you hear them?", { pre: 0.45 });
    add('reach', 'sister', 'quiet', "One of them kept asking me if I was all right.", { friends: { hero: 'bow', mage: 'bow' }, hold: 0.85 });
    if (h('healer')) {
      add('him','healer','worried',"What did you say?");
      add('told','sister','quiet',"I said yes. She kept asking. I don't think she could hear me.",{pre:0.6,hold:0.8,friends:{hero:'bow'}});
    }
    add('sea', 'hero', 'determined', "We can't leave them there. If he lets go, the water comes back. You could send the boats out again.", { pre: 0.45 });
    add('and', 'harbourmaster', 'x', 'And what\'s going to keep that hole from closing on everybody down there?', { friends: { archer: 'lean' }, pre: 0.3 });
    add('dots', 'hero', 'worried', "A friend of mine. He said he'd try.", { pre: 0.6 });
    add('what', 'harbourmaster', 'x', "Try? And if he can't, I lose every last person on this list. Get off my pier.", { friends: { hero: 'bow' }, cueWord: "lose" });
    add('wait', 'hero', 'worried', "Just let me talk to him. I won't ask him to let go.", { pre: 0.6 });
    add('no', 'harbourmaster', 'x', "You take one more step and I'll put you off it myself.", { friends: { mage: 'recoil' } });
    return L;
  },
  a4Sea(h, one) {
    const L = [], add = (id, who, mood, text, o) => { if (who) L.push(Object.assign({ id, who, mood, text }, o || {})); }, t = one('archer', 'mage', 'healer', 'duelist') || 'hero';
    add('tell', 'harbourmaster', 'x', 'All right, you can talk to him. Good luck. I\'ve been trying to get his attention for nine years.');
    add('hand', t, 'neutral', 'Wait a second. What happened to his finger?');
    add('years', 'harbourmaster', 'x', 'He lost it the night the sea drained out. It\'s down on the sand somewhere. He\'s never let go long enough to look for it.');
    const seen = typeof Bank !== 'undefined' && Bank.story && Bank.story.a4Stone;
    add('stone', t, 'surprised', seen ? "We know where it is! It's down by the boats!" : "There, by the boats! I thought that was a rock!", { friends: { mage: 'look' } });
    add('hey', t, 'surprised', 'HEY! I know where your finger is!', { pre: 0.5 });
    add('arms', 'sister', 'worried', 'Wait! He needs that hand to pick it up!', { friends: { archer: 'duck' }, pre: 1.6, hold: 1.6 });
    add('back', one('mage', 'healer', 'duelist') || 'sister', h('mage') ? 'happy' : h('healer') ? 'smile' : 'surprised', 'It still fits!', { pre: 3.4, hold: 0.5 });
    add('shut', 'hero', 'worried', 'HEY! Can you hear me down there? It\'s closing!', { react: 'alert', pre: 0.9 });
    add('stop', 'sister', 'surprised', 'It stopped! What\'s that in the gap?', { pre: 1.8 });
    add('swords', 'hero', 'surprised', 'The swords from the Abbey. He\'s wedged them in.', { friends: { healer: 'look' }, cueWord: "swords" });
    add('got', 'stranger', 'lantern', 'A little more warning next time, please! I don\'t know how long these will hold!');
    add('brace', 'stranger', 'sad', "One's bending already! Get him to put a finger in here!", { hold: 0.5 });
    add('catch', 'sister', 'determined', "There! Just there! Yes, hold it like that!", { friends: { hero: 'lean' } });
    add('listen', 'harbourmaster', 'x', 'Be quiet, all of you. Listen.', { pre: 0.6, hold: 1.0 });
    add('water', 'sister', 'surprised', 'Is that water?', { friends: { mage: 'lean' }, cueWord: "water", pre: 1.6, hold: 2.2 });
    add('float', 'harbourmaster', 'x', 'They float. Would you look at that. They all still float.', { friends: { hero: 'breath' }, cueWord: "float", pre: 2.2 });
    add('so', 'hero', 'neutral', 'How soon can you get the boats out?');
    add('dark', 'harbourmaster', 'x', 'We can\'t. The lighthouse went dark the night we lost the water. Without it, I can\'t get a single boat across.');
    add('far', 'hero', 'neutral', 'Then we\'ll go and get it lit. Which way?');
    add('sail', 'sister', 'happy', one('duelist', 'mage', 'archer', 'healer') ? 'Hold on, {hero}. Can any of you sail?' : 'Hang on, {hero}. Can you sail?', { pre: 0.5 });
    add('played', one('duelist', 'mage', 'archer', 'healer') || 'hero', 'neutral', h('duelist') ? 'I\'ve played a sailor.' : 'No.');
    add('do', 'sister', 'laugh', h('duelist') ? 'That\'ll do!' : 'Me neither! Come on!', { friends: { duelist: 'nod' } });
    return L;
  },
};
const a4Here = s => k => k === 'hero' || ['sister', 'pilot', 'host', 'harbourmaster', 'stranger', 'rival'].includes(k) || (typeof rv2Has === 'function' ? rv2Has(s, k) : !!(s && (s.party || []).some(p => p.kind === k)));
const a4Lines = (id, s) => { const h = a4Here(s); return A4_LINES[id](h, (...k) => k.find(h)); };

// ================================================================ THE STAGE
// Each scene is data on one base: who else is there (OTHERS), where (FIELD), moves (ways: a list of [seconds, x, y] for each of them, walked), poses
// (acts: [seconds, pose, how long it takes to get there] for his sister, the bosses and the stranger), extra waits before a line, and what is drawn
// under and over them.
const A4_SCENES = {};
if (typeof Rv2Base !== 'undefined' && typeof ANIM_SCENES !== 'undefined') {
  const LIT = { x: 0, y: 0 };
  function guestPortrait({who,mood,text},top,alpha,right=false,n){
    if(who==='strangerlast')return uiTalkBust('stranger',mood,right,top,{alpha,n,text});
    if((who!=='sister' && who!=='keeper') || typeof Skit==='undefined')return;
    const pic=Skit.portrait(who==='keeper'?'THE KEEPER':who,mood);
    if(!pic)return;
    const g=UI.g, life=TalkBust.life(who,mood,right,n,text);          // (plan 104)
    g.save();g.globalAlpha*=alpha;
    g.beginPath();g.rect(0,0,AW,top+4);g.clip();
    g.translate((right?AW-26:26)+life.x,top+Math.max(0,life.y));
    if(right)g.scale(-1,1);
    uiBreathing(g,pic,0,-142,142,142,life.breath+Math.max(0,-life.y));          // (her picture ends where the box begins: only what's above the waist goes up)
    g.restore();
  }
  A4S.guestPortrait = guestPortrait;
  // Rebuild on opening. Party, boat name and previous encounters can all
  // change between registering a scene and reading its illustrated version.
  A4S.illustrate = scene => {
    if (typeof CUTSCENES === 'undefined' || CUTSCENES[scene.ID]) return;
    const others = scene.OTHERS;
    CUTSCENES[scene.ID] = [{ pic:'area4', field:scene.FIELD, desc:'', guestPortrait, get lines() {
      const s = typeof Run !== 'undefined' && Run.s;
      const view = Object.create(scene);
      view.here = k => !s || k==='hero' || others.includes(k) || (s.party||[]).some(p=>p.kind===k);
      return view.script(s || null).map(l=>l.who && scene.NAMES[l.who] ? {...l,tag:l.tag || scene.NAMES[l.who]} : l);
    }}];
  };
  const A4Base = Object.assign(Object.create(Rv2Base), {
    NAMES: castTags(A4S.NAMES), RIGHT: { stranger: true, rival: true }, OTHERS: ['sister'], FIELD: 'shore', FOCUS: 330, Z: 1.75, FROM: 'walk', AT: {},
    variant() { return {}; },
    script(s) { return a4Lines(this.ID, s); },
    sAt(id, d = 0) { const i = this.li(id); return i >= 0 ? this.S[i] + d : Infinity; }, eAt(id, d = 0) { const i = this.li(id); return i >= 0 ? this.E[i] + d : Infinity; },
    // the first of these lines that is said
    any(...ids) { return ids.find(id => this.li(id) >= 0); },
    plan() {
      this.S = []; this.E = []; this.C = []; this.T = {}; const W = Object.assign({}, this.WAIT);
      // Waiting on an input belongs to this performance, never the next one.
      if (this.HOLD && this.waited) W[this.HOLD.id] = (W[this.HOLD.id] || 0) + this.waited;
      this.wait = (i, t) => { const id = this.LINES[i].id; return i === 0 ? Math.max(t, this.FIRST == null ? 2.4 : this.FIRST) : t + (W[id] || 0); };
      this.times(0, 0); const n = this.LINES.length - 1; this.out = this.E[n] + (this.TAIL == null ? 1.0 : this.TAIL); this.len = this.out + 1.2;
      const at = Object.assign({}, A4S.at, this.AT), go = A4S.walkIn; this.W = {};
      for (const k of this.kinds) { const p = at[k]; if (!p) continue; this.W[k] = this.FROM === 'walk' && go[k] != null ? [[go[k], p[0] - 190, p[1] - (p[1] - 282) * 0.4], [go[k] + 190 / (k === 'sister' ? 70 : 52), p[0], p[1]]] : [[0, p[0], p[1]]]; }
      if (this.ways) { const M = this.ways(); for (const k in M) if (this.W[k] || !A4S.at[k]) this.W[k] = (M[k][0][0] < 0 ? [] : this.W[k] || []).concat(M[k].map(q => [Math.max(0, q[0]), q[1], q[2], q[3]])).filter(q => isFinite(q[0])); }
      for (const k in this.W) { const L = this.W[k]; let d = 0; L[0].d = 0; for (let i = 1; i < L.length; i++) { d += Math.hypot(L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]); L[i].d = d; } }
      this.K = this.acts ? this.acts() : {}; for (const k in this.K) this.K[k] = this.K[k].filter(q => isFinite(q[0])).sort((a, b) => a[0] - b[0]);
      this.CAM = this.shots ? this.shots().filter(q => isFinite(q[0])) : null;
    },
    // Start slowing just before a staged move. The actor can still be
    // perfectly still in the last rendered frame before a short step.
    actingAt(t) {
      for (const k of this.kinds) {
        const path = this.W[k], poses = this.K[k];
        if (path) for (let i = 1; i < path.length; i++) {
          const a = path[i - 1], b = path[i];
          if (t >= a[0] - 0.14 && t < b[0] && b.d - a.d >= 2) return true;
        }
        if (poses) for (const [at, , blend] of poses) {
          if (blend > 0 && t >= at - blend - 0.14 && t < at + 0.1) return true;
        }
      }
      return false;
    },
    // where somebody is: along their way, eased out of and into each stop; dir: the way they are going, or facing
    where(k, t) {
      const L = this.W[k]; if (!L) return { x: 0, y: 288, dir: 1, on: 0, gone: 0 }; let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; const a = L[i], b = L[i + 1], face = this.face ? this.face(k, t) : null, d0 = this.OTHERS.includes(k) && k !== 'sister' ? -1 : 1;
      if (!b || t < a[0]) { let dir = face; if (!dir) { const c = L[i - 1]; dir = d0; if (c && this.STAY && Math.abs(a[1] - c[1]) > 8) dir = Math.sign(a[1] - c[1]); } return { x: a[1], y: a[2], dir, on: 0, gone: a.d || 0 }; }
      const T = b[0] - a[0], u = clamp((t - a[0]) / T, 0, 1), r = Math.min(0.25, 0.3 / Math.max(0.3, T)), v = 1 / (1 - r), s = u < r ? v * u * u / (2 * r) : u < 1 - r ? v * (u - r / 2) : 1 - v * (1 - u) * (1 - u) / (2 * r), still = Math.hypot(b[1] - a[1], b[2] - a[2]) < 2;
      return { x: lerp(a[1], b[1], s), y: lerp(a[2], b[2], s), dir: still ? face || d0 : Math.abs(b[1] - a[1]) > 4 ? Math.sign(b[1] - a[1]) : d0, on: still ? 0 : clamp(Math.min(u / r, (1 - u) / r), 0, 1), gone: lerp(a.d, b.d, s), v: still ? 0 : (b.d - a.d) / T };
    },
    place(k, t) { return this.where(k, t); },
    // their pose: a track of named poses for his sister and the others; the party's own standing and walking for the rest
    named(k, n) { const P = ART[k].poses, p = P[n] || P.idle || P[ART[k].rest]; return p; },
    pose(k, t) {
      const C = this.P[k];
      if (this.MEMBERS.includes(k)) return this.member(k, t, this.sits ? this.sits(k, t) : 0, p => { this.lines(p, k, t); if (this.touch) this.touch(p, k, t); });
      const K = this.K[k]; let p = Object.assign({}, K && K.length ? this.keys(K.map(q => [q[0], typeof q[1] === 'string' ? this.named(k, q[1]) : q[1], q[2], q[3]]), t) : this.named(k, 'idle'));
      if (C.on > 0.01) {
        if (k === 'sister') { const ph = (C.gone / 17) % 2, u = ph < 1 ? smooth(ph) : 1 - smooth(ph - 1), R = poseMix(ART.sister.poses.runA, ART.sister.poses.runB, u); p = poseMix(p, R, smooth(clamp(C.on * 1.6, 0, 1))); }
        else if (k === 'rival') p = Object.assign(p, poseMix(p, Object.assign({}, p, { go: 1 }), C.on));
        else { const w = ART[k].poses; const R = w.arW || w.walk || w.run; if (R) { p = poseMix(p, R, smooth(clamp(C.on * 1.8, 0, 1))); p.go = C.on > 0.3 ? 1 : 0; p.gait = C.gone / 40; } }
      }
      const q = Math.floor(t * 12) / 12; if (k !== 'sister') { p.drop = (p.drop || 0) + 0.5 + 0.5 * Math.sin(q * 1.7 + 1); if ('sw' in p) p.sw = 2.2 * Math.sin(q * 1.3) - 4 * C.on * C.dir; if ('tm' in p) p.tm = Math.floor(t * 12); }
      this.lines(p, k, t); if (this.touch) this.touch(p, k, t); return p;
    },
    // whoever is talking leans in to it, and what they do with their hands (hands: { line id: [who, what is different, when from the start of it, how long] })
    lines(p, k, t) {
      // A small intake of breath, then one accent. A continuous head
      // bob looked especially frantic while advancing a long sentence.
      for (let i = 0; i < this.LINES.length; i++) {
        const L = this.LINES[i], a = this.S[i], b = this.E[i];
        if (L.who !== k || t < a - 0.12 || t > b + 0.4 || /^\.+$/.test(L.text)) continue;
        const w = this.ev(t, a - 0.12, b - 0.2, 0.4, 0.55);
        const accent = this.ev(t, a + 0.08, a + 0.45, 0.35, 0.5);
        if ('tip' in p) p.tip += (1.5 + 3 * accent) * w;
        if ('lean' in p) p.lean += (L.mood === 'worried' ? -1 : 1.2) * w;
      }
      const H = this.hands; if (H) for (const id in H) for (const h of Array.isArray(H[id][0]) ? H[id] : [H[id]]) { const [who, o, d0 = 0, len = 0] = h; if (who !== k && !(who === 'all' && k !== 'hero')) continue; const a = this.sAt(id, d0); if (!isFinite(a)) continue; const w = this.ev(t, a, len ? a + len : this.eAt(id, 0.1), 0.25, 0.45); if (w > 0) for (const c in o) if (c in p && typeof o[c] === 'number') p[c] += (o[c] - p[c]) * w; }
    },
    heroAt(t) {
      const w = this.where('hero', t); let { p, S } = this.heroStand(t, { gone: w.gone, on: w.on });
      if (w.on < 1) {
        // Keep the stride under him and his hands free during a walk.
        const listen = this.listening('hero', t) * (1 - w.on);
        p.leanF += 0.065 * listen;
        p.stt += 0.5 * listen;
        for (let i = 0; i < this.S.length; i++) {
          const L = this.LINES[i], a = this.S[i];
          if (L.who !== 'hero' || t < a - 0.1 || t > this.E[i] + 0.4 || /^\.+$/.test(L.text)) continue;
          const k = this.ev(t, a - 0.1, Math.min(this.E[i] - 0.2, a + 1.05), 0.42, 0.65) * (1 - w.on);
          if (L.mood === 'deadpan' || L.text.length < 12) { p.stt -= 0.65 * k; continue; }
          const hand = L.mood === 'worried' ? { f: 4, s: 2, u: 72 } : { f: 10, s: 5, u: 60 };
          p = poseMix(p, this.heroFlat(S.st, hand, this.SIDE_L, 0.11), 0.7 * k);
        }
      }
      if (this.heroDo) p = this.heroDo(p, S, t) || p;
      return { x: w.x, y: w.y, ang: w.dir < 0 ? Math.PI : 0, p, walking: w.on > 0.01, ladle: null, glance: false };
    },
    // his sister is on Ash's own kind of rig: it is stepped here every frame, as the fights do it
    sprite(kind, t) {
      const A = ART[kind]; if (kind !== 'sister' || !A || !A.live) return Rv2Base.sprite.call(this, kind, t);
      const C = this.P.sister, S = this.seats.sister = this.seats.sister || { v: { x: 0, y: 0, lift: 0, u: { id: 9, side: 'hero', kind: 'sister' } }, st: {}, m: {} }, v = S.v, p = this.pose('sister', t);
      if (S.t != null && t < S.t) v.gc = null; S.t = t; v.x = C.x; v.y = C.y; v.lift = -(C.lift || 0); v.flip = C.dir < 0; S.p = p; const live = A.live(v, p, t, null, null); if (this.solid) live.solid = this.solid(t); if (this.grow) live.grow = this.grow(t);
      const key = live.key + '|' + (live.solid || 0) + '|' + (live.grow == null ? 1 : live.grow.toFixed(2)); if (key !== S.key) { S.key = key; A.draw(p, S.st, { live, noBlade: this.noBlade || this.ID === 'a4Edge' || this.ID === 'a4Up' || this.ID === 'a4Early' || this.ID === 'a4Bread' || this.ID === 'a4Laid' }); S.flip = null; }
      if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; } return S.st;
    },
    afterOf(k) { return k === 'rival' && this.OTHERS.includes('rival') ? Rv2Base.afterOf.call(this, k) : null; },
    // the camera: what the scene says, or else round whoever is talking, never far from the rest
    camera(t) {
      const drift = 2.5 * Math.sin(t * 0.33);
      if (this.CAM && this.CAM.length) { const c = this.camTrack(this.CAM.map(q => [q[0], { x: q[1], y: q[2], z: q[3] }]), t); c.x += drift; c.y = Math.min(c.y, 360 - 181 / c.z); return c; }
      let x = 0, y = 0, n = 0; for (const k of this.kinds) { const c = this.P[k]; if (!c) continue; const w = k === 'hero' || this.OTHERS.includes(k) ? 2 : 1; x += clamp(c.x, 60, 580) * w; y += c.y * w; n += w; } if (!n) return { x: 300, y: 220, z: this.Z };
      x /= n; y /= n; let i = this.LINES.length - 1; while (i >= 0 && t < this.S[i] - 0.3) i--; const at = j => { const L = this.LINES[j], c = L && L.who && this.P[L.who]; return c ? clamp(c.x, 60, 580) : x; }, u = i < 0 ? 0 : smooth(clamp((t - this.S[i] + 0.3) / 0.9, 0, 1)), sx = lerp(i > 0 ? at(i - 1) : x, i >= 0 ? at(i) : x, u);
      const z = this.Z + 0.1 * Math.min(1, t / 8); return { x: lerp(x, sx, 0.38) + drift, y: Math.min(y - 42, 360 - 181 / z), z };
    },
    // her voice while she is still in his sword: no box and no name, the words alone in warm light (js/cutscene.js, js/stranger3-story.js)
    // Take the outgoing picture before the dialogue layer is composited,
    // so a reveal during a dissolve can't leave a second subtitle behind.
    blendShot(t, at, duration) {
      if (!App.live || !App.canvas || !uiMotion() || !Number.isFinite(at)) return;
      const age = t - at;
      if (age < -0.12) return;
      if (age < 0) {
        const frame = this.still ||= document.createElement('canvas');
        if (frame.width !== AW || frame.height !== AH) { frame.width = AW; frame.height = AH; }
        frame.getContext('2d').drawImage(App.canvas, 0, 0, AW, AH);
        this.stillAt = at;
        return;
      }
      if (!this.still || this.stillAt !== at) return;
      this.blendStart ??= App.wall;
      const elapsed = App.wall - this.blendStart;
      if (elapsed >= duration || age > duration * 3) {
        this.still = this.blendStart = null;
        return;
      }
      UI.g.save();
      UI.g.globalAlpha = 1 - smooth(elapsed / duration);
      UI.g.drawImage(this.still, 0, 0);
      UI.g.restore();
    },
    drawUI(t) {
      this.cutaways?.(t);
      const N = this.lineAt(t), mine = N && N.L.voice === 'ember';
      if (N && !mine) guestPortrait(N.L, AH-SCB.BAR-70, N.a, true, N.n);
      if (mine) { this.lineAt = () => null; try { Rv2Base.drawUI.call(this, t); } finally { delete this.lineAt; } } else Rv2Base.drawUI.call(this, t);
      if (!mine) return; const g = UI.g, y = AH - SCB.BAR - 60; g.save(); g.globalAlpha = 0.5 * N.a; uiBox(0, y - 8, AW, 46, '#05040a'); g.globalAlpha = N.a;
      const rows = uiWrapLines(N.L.text, 380, {}); let left = N.n, y0 = y + (rows.length > 1 ? 4 : 11); rows.forEach((r, i) => { if (left <= 0) return; const w = uiTextW(r); uiText(r.slice(0, left), Math.round((AW - w) / 2), y0 + i * 14, { color: '#ffc890', edge: 'line' }); left -= r.length + 1; }); g.restore();
    },
    sounds(t) {
      for (const k of this.kinds) { const C = this.P[k]; if (!C || !(C.on > 0.4) || k === 'hero') continue; const n = Math.floor(C.gone / 17); this.stepN = this.stepN || {}; if (this.stepN[k] != null && n !== this.stepN[k] && k === 'sister') Sfx.play('step'); this.stepN[k] = n; }
      if (this.cuesOf) for (const [id, at, snd, fx] of this.cuesOf()) if (isFinite(at)) this.cue(id, at, snd, fx);
    },
    start(s, E, then) { this.stepN = this.still = this.blendStart = null; if (this.before) this.before(s); Rv2Base.start.call(this, s, E, i => { if (this.after) this.after(s); then(i); }); },
  });
  A4S.Base = A4Base;          // (area 5's scenes are on the same base: js/area5-story.js)
  const scene = (id, o) => {
    A4_SCENES[id] = ANIM_SCENES[id] = Object.assign(Object.create(A4Base), { ID: id }, o);
    A4S.illustrate(ANIM_SCENES[id]);
    return ANIM_SCENES[id];
  };
  // little things drawn by hand
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // a jump on the spot: how high, t seconds into it
  const hop = (t, h = 9, n = 1, d = 0.42) => (t < 0 || t > n * d ? 0 : h * Math.abs(Math.sin(Math.PI * t / d)));
  // the hole they come out of: a pool of light in the sand, darker water-blue at its edge, light standing up out of it
  function a4Hole(q, x, y, w, k, t) {
    if (k <= 0) return; const h = w * 0.3, s0 = q.globalAlpha;
    for (let j = -Math.ceil(h); j <= h; j++) { const u = Math.sqrt(Math.max(0, 1 - (j / h) * (j / h))), n = Math.round(w * u * k); px(q, x - n, y + j, n * 2, 1, '#0c2a30'); const m = Math.round(n * 0.86); px(q, x - m, y + j, m * 2, 1, j < -h * 0.3 ? '#1c5a58' : j < h * 0.35 ? '#48a898' : '#90e0c8'); const c = Math.round(n * 0.5); if (Math.abs(j) < h * 0.5) px(q, x - c, y + j, c * 2, 1, '#d8fff0'); }
    for (let i = 0; i < 9; i++) { const a = hash2(i, 3, 991) * 2 - 1, up = (t * (18 + 14 * hash2(i, 5, 991)) + hash2(i, 7, 991) * 70) % 70, g = 1 - up / 70; q.globalAlpha = s0 * k * g * 0.8; px(q, x + a * w * 0.7, y - up, 1, 2 + 2 * g, '#c8fff0'); } q.globalAlpha = s0;
  }
  // the light coming up out of it, over them
  function a4Shaft(q, x, y, w, k, t) { if (k <= 0) return; const s0 = q.globalAlpha; for (let i = 0; i < 6; i++) { const d = (i - 2.5) * w * 0.3, a = 0.05 + 0.04 * Math.sin(t * 1.3 + i * 2); q.globalAlpha = s0 * k * a; q.fillStyle = '#c8ffee'; q.beginPath(); q.moveTo(x + d - 6, y); q.lineTo(x + d + 6, y); q.lineTo(x + d * 1.9 + 16, y - 190); q.lineTo(x + d * 1.9 - 16, y - 190); q.fill(); } q.globalAlpha = s0; }
  const lamp = (q, x, y, r, t) => { const s0 = q.globalAlpha; for (let i = 3; i > 0; i--) { q.globalAlpha = s0 * 0.07 * i; q.fillStyle = '#ffd890'; q.beginPath(); q.arc(x, y, r * (1.2 - i * 0.25) * (1 + 0.03 * Math.sin(t * 9)), 0, TAU); q.fill(); } q.globalAlpha = s0; };

  // ================================================================ setting out
  scene('a4Ask', {
    FIELD: 'woundin', OTHERS: ['stranger'], FOCUS: 470, Z: 1.6, AT: { hero: [262, 288], mage: [198, 301], duelist: [192, 262], archer: [156, 280], healer: [128, 296], stranger: [392, 290] }, WAIT: { arm: 0.3, hand: 0.6, stay: 0.3, ready: 0.5 }, TAIL: 1.4,
    // up at the wound when they look at it: something has hold of both its edges. Both of them in the picture first, the hand over
    // the talk box and everyone under it; near it as it's said that it still holds on; and back to the ones looking up at it.
    // (and as Ash and the stranger settle it, both of them clear of their own faces, so the frame can stay put)
    shots() { const a = this.sAt('arm', -0.4), h = this.sAt('hand', -0.5), n = this.sAt('big', 0.3), b = this.sAt('stop', -0.5), c = this.sAt('ask', -0.4); return [[0, 262, 238, 1.5], [3, 268, 246, 1.65], [a, 282, 246, 1.65], [a + 1.4, 264, 206, 1.3], [h, 260, 206, 1.29], [n, 256, 206, 1.29], [n + 1.7, 168, 120, 2.0], [b, 165, 117, 2.07], [b + 1.6, 256, 206, 1.29], [c, 260, 206, 1.29], [c + 1.2, 274, 246, 1.62], [this.sAt('if', -0.3), 272, 246, 1.62], [this.sAt('if', 1.5), 296, 246, 1.51], [this.eAt('stay', -0.6), 296, 246, 1.54], ...this.companionShots(), [this.eAt('ready', -1.4), 262, 247, 1.75], [this.len, 256, 232, 1.9]]; },
    companionShots() {
      const shots = [];
      if (this.li('roof') >= 0) {
        shots.push([this.sAt('roof', 0.45), 206, 246, 1.76], [this.eAt('please'), 203, 251, 1.83]);
      }
      if (this.li('page') >= 0) {
        shots.push([this.sAt('page'), 212, 255, 1.83], [this.sAt('friend'), 227, 256, 1.95],
          [this.eAt('samebird'), 230, 256, 1.95]);
      }
      return shots;
    },
    named(k, n) { return k === 'stranger' ? Object.assign({}, KS_POSES.idle, { lg: 0.7 }) : A4Base.named.call(this, k, n); },
    touch(p, k, t) {
      if (k !== 'mage' || this.li('page') < 0) return;
      // Hold the book between them for Ash's reply too. Sophie traces the bend with her finger.
      const open = this.ev(t, this.sAt('page', 0.8), this.eAt('samebird', -0.4), 0.48, 0.58);
      const point = this.ev(t, this.sAt('friend'), this.eAt('friend'), 0.36, 0.4);
      const pose = { bx: 10, by: -20, bo: 1, br: -8, lEx: 6, lEy: -17, lHx: 12, lHy: -19,
        rEx: 2, rEy: -17, rHx: 6 + 5 * point, rHy: -19 - 4 * point, tip: 6 };
      for (const key in pose) p[key] = lerp(p[key], pose[key], open);
    },
    hands: { together: ['archer', { lHx: 13, lHy: -22, lEx: 7, lEy: -24, tip: 3 }], please: ['duelist', { tip: 8, lean: 3 }], mark: ['mage', { tip: 14, lean: 4 }], arm: ['stranger', { lEx: 9, lEy: -50, lHx: 19, lHy: -56, tip: -6 }], if: ['stranger', { lean: 5, tip: 14, drop: 2 }], stay: ['stranger', { rHx: 12, rHy: -54, sa: -36, lean: -2, tip: -6, lg: 1 }], big: ['all', { tip: -9 }], hand: ['all', { tip: -7 }] },
    // the last thing: everyone holds on to him, and the light takes them up
    ways() {
      const g = this.eAt('ready', 0.1) - 1.6, a = this.sAt('unsure'), together = this.li('together') >= 0;
      // Give Sophie room to open her book, then let Ash come to her.
      const map = this.li('page') >= 0, page = this.sAt('page'), see = this.sAt('where');
      const steps = map ? {
        mage: [[page,198,301],[page+0.85,215,294],[g,215,294],[g+1,244,298]],
        hero: [[see,262,288],[see+0.78,242,291],[g,242,291],[g+0.75,262,288]],
      } : { mage: [[g,198,301],[g+1,244,298]] };
      const path = (x,y,dx,dy) => together ? [[a,x,y],[a+1.05,x+dx,y+dy],[g,x+dx,y+dy]] : [[g,x,y]];
      return { ...steps, duelist: [...path(192,262,16,-10),[g+1.1,248,268]], archer: [...path(156,280,6,3),[g+1.3,221,276]], healer: [[g,128,296],[g+1.4,226,293]] };
    },
    face(k,t) {
      if (t >= this.sAt(this.any('roof','mark')) && t < this.sAt('ready')) {
        if (k === 'hero' || (k === 'duelist' && this.li('together') >= 0 && t >= this.sAt('unsure'))) return -1;
        if (k === 'archer') return 1;
      }
      return k === 'stranger' ? -1 : 1;
    },
    heroDo(p, S, t) { const up = this.ev(t, this.eAt('ready', -0.8), this.len, 0.5, 0.5); return up > 0 ? poseMix(p, this.heroFlat(S.st, { f: 8, s: -3, u: 92 }, this.SIDE_L, 0.05), up) : p; },
    over(q, t) {
      const H = this.heroHand(), k = Math.max(this.ev(t, this.sAt('think', -0.2), this.eAt('was', 0.2), 0.5, 0.6), this.ev(t, this.sAt('stop', -0.2), this.eAt('stop', 0.2), 0.5, 0.6), this.ev(t, this.sAt('ready', -0.2), this.len, 0.4, 0.5)); if (H && k > 0) lamp(q, H.x, H.y - 6, 26 * k, t);
      // somebody's fingers over both edges of it, from the other side: four on the left of it, five on the right. They tighten
      const f = this.up(t, this.sAt(this.any('arm')) - 0.2, 0.8); if (f > 0) { q.globalAlpha = f; const sq = Math.max(0, Math.sin(t * 0.8)) * 1.5; for (const [d, n] of [[-1, 4], [1, 5]]) for (let i = 0; i < n; i++) { const y = 76 + i * 15 + (d < 0 ? 6 : 0) + Math.round(sq * 0.5), e = 150 + d * (4 + 9 * Math.sin(clamp((y - 46) / 118, 0, 1) * Math.PI)), L = 12 + sq, B = 15 + 3 * hash2(i, d + 3, 5), at = (a, w, y0, h, c) => px(q, d > 0 ? e + a : e - a - w, y + y0, w, h, c);
        for (let r = -5; r <= 5; r++) { const cut = Math.abs(r) > 3 ? 2 : 0; at(-3, L + 3 - cut, r, 1, r < -3 ? '#8a93a8' : r < 0 ? '#4c556c' : r < 3 ? '#30384c' : '#1c2234'); } at(2, 1, -4, 9, '#161a28'); at(L - 4, 3, -5, 11, '#b07a2c'); at(L - 4, 3, -5, 2, '#ffd880'); at(L - 4, 3, 4, 2, '#6a4418');
        for (let a = 0; a < B; a++) { const h = 3.6 * (1 - a / B) + 0.4, y1 = 0.012 * a * a; at(L - 1 + a, 1, y1 - h, h, '#e8f0f4'); at(L - 1 + a, 1, y1, h, '#8c9aac'); at(L - 1 + a, 1, y1 - h - 1, 1, '#1c2234'); at(L - 1 + a, 1, y1 + h, 1, '#1c2234'); } } q.globalAlpha = 1; }
      const g = this.up(t, this.eAt('ready', -0.2), 1.1); if (g > 0) { q.globalAlpha = g * 0.9; q.fillStyle = '#ffe8c0'; const w = 34 + 150 * g; q.fillRect(this.P.hero.x - w / 2, 0, w, 320); q.globalAlpha = 1; }
    },
    cuesOf() { return [['say', this.sAt('think'), 'ember'], ['rum', this.sAt(this.any('hand'), -0.2), 'hbmRumble'], ['go', this.eAt('ready', -0.4), 'homeRise']]; },
  });

  // ================================================================ out of the hole
  scene('a4Up', {
    FIELD: 'shore', FROM: 'stand', FIRST: 2.0, FOCUS: 320, Z: 1.8, TAIL: 1.6, AT: { hero: [286, 292], sister: [338, 279], mage: [214, 306], duelist: [204, 247], archer: [169, 281], healer: [146, 298] },
    WAIT: { sword: 0.4, down: 0.4, dots: 0.4, know: 0, sea: 0.3 },
    // she isn't there till her hand comes up out of the light; then she runs at him, and then everywhere
    ways() {
      const u = this.sAt('down', 1.6), l = this.sAt('look', 0.3), hi = this.any('hi'), r = this.sAt('race', 0.5), W = [[-1, 338, 279], [u + 1.1, 338, 279], [u + 1.7, 312, 288], [this.eAt('you', -0.2), 312, 288], [l + 0.7, 392, 296], [l + 1.4, 332, 268], [l + 2.0, 314, 286]];
      if (!hi) {
        W.push([r,314,286],[r+2.6,720,280]);
        return { sister: W };
      }
      // He makes room for her to run over to the person saying hello.
      const o = this.LINES[this.li('hi')].who, P = this.W[o][0], hello = this.sAt('hi'), h = this.sAt('know', -0.25);
      const x = P[1] + 32, y = P[2] - 1;
      W.push([h,314,286],[h+0.53,289,307],[h+1.42,x,y],
        [this.sAt('tall',-0.45),x,y],[this.sAt('tall',0.7),258,291],
        [r,258,291],[r+0.53,311,307],[r+2.85,720,280]);
      return { sister: W, hero: [[hello,286,292],[hello+0.72,301,262],
        [this.sAt('tall',-0.55),301,262],[this.sAt('tall',0.55),294,288],
        [this.sAt('race',-0.2),294,288],[r,287,266]] };
    },
    face(k, t) {
      const met = this.li('hi') >= 0;
      if (k === 'sister') return met && t >= this.sAt('nmHey', -0.2) && !(t > this.sAt('nmHi', 0.95) && t < this.sAt('tall', -0.45)) ? 1 : -1;          // (round to him to complain; "Hi!" is for the others)
      if (k === 'hero' && met && t >= this.sAt('know',0.16) && t < this.sAt('race',0.94)) return -1;
      return null;
    },
    touch(p, k, t) {
      if (k !== 'sister') return;
      const measure = this.ev(t, this.sAt('measure'), this.eAt('measure', -0.15), 0.55, 0.5);
      const crouch = this.ev(t, this.sAt('still',0.4), this.sAt('caught',0.65), 0.6, 0.7);
      p.hLf = lerp(p.hLf, 17, measure);
      p.hLu = lerp(p.hLu, 93, measure);
      p.sth -= 4 * crouch;
      p.stt += 2 * crouch;
    },
    place(k, t) {
      const C = this.where(k, t); if (k !== 'sister') return C; const u = this.sAt('down', 1.3), up = smooth(clamp((t - u) / 1.0, 0, 1)); C.lift = -46 * (1 - up) + hop(t - u - 1.0, 5) + hop(t - this.sAt('look'), 9, 3) + (this.li('know') >= 0 ? hop(t - this.sAt('know', 1.3), 6, 2) : 0); if (t < u) C.a = 0; C.a = C.a == null ? smooth(clamp((t - u) / 0.25, 0, 1)) : C.a; return C;
    },
    acts() { const u = this.sAt('down', 1.3); return { sister: [[0, 'kneel', 0], [u + 0.7, 'kneel', 0], [u + 1.0, 'idle', 0.3], [this.sAt('what'), 'bounce', 0.2], [this.eAt('what'), 'idle', 0.3], [this.sAt('look'), 'hopA', 0.12], [this.sAt('look', 1.3), 'up', 0.2], [this.eAt('look'), 'idle', 0.3], [this.sAt('race'), 'bounce', 0.15]] }; },
    // the party on hands and knees, then up one by one; Simon is on his feet
    sits(k, t) { return k === 'duelist' ? 0 : 1 - smooth(clamp((t - { mage: 2.2, healer: 1.6, archer: 1.2 }[k]) / 0.9, 0, 1)); },
    heroDo(p, S, t) { const a = this.sAt('sword'), lk = this.ev(t, a - 0.2, this.eAt('hey'), 0.35, 0.4), re = this.ev(t, this.sAt('down', 0.5), this.sAt('down', 2.4), 0.3, 0.4); if (lk > 0) p = poseMix(p, this.heroFlat(S.st, { f: 8, s: 3, u: 58 }, this.SIDE_L, 0.12), lk); if (re > 0) p = poseMix(p, this.heroFlat(S.st, { f: 16, s: 2, u: 26 }, { f: 12, s: -4, u: 30 }, 0.45), re); return p; },
    hands: { feet: ['duelist', { lEx: -8, lEy: -20, lHx: -4, lHy: -30, tip: -6 }], hi: [['mage', { lEx: 7, lEy: -26, lHx: 10, lHy: -36 }], ['healer', { lEx: 5, lEy: -22, lHx: 8, lHy: -28 }]], lights: ['archer', { rEx: 8, rEy: -27, rHx: 18, rHy: -29 }] },
    under(q, t) { a4Hole(q, 340, 288, 34, 1, t); if (t > this.sAt('look')) for (const [x, y] of [[312, 289], [326, 285], [352, 292], [372, 297], [384, 291], [362, 280], [340, 270]]) if (t > this.sAt('look', 0.2 + (x % 7) * 0.2)) { px(q, x, y, 4, 2, '#1c3a3a'); px(q, x, y + 2, 4, 1, '#8ad0c0'); } },
    over(q, t) { a4Shaft(q, 340, 288, 34, 1 - 0.6 * this.up(t, this.sAt('look'), 2), t); },
    glows() { return [{ x: 340, y: 284, r: 120, soft: 70, col: [150, 240, 215], a: 0.4 }]; },
    cuesOf() { const u = this.sAt('down', 1.3); return [['land', 0.3, 'edgHeavy'], ['wet', 0.5, 'pltIn'], ['up', u, 'homeRise'], ['feet', this.sAt('look'), 'pltStep'], ['feet2', this.sAt('look', 0.42), 'pltStep'], ['feet3', this.sAt('look', 0.84), 'pltStep']]; },
  });

  // ================================================================ before and after the Pilot
  scene('a4Early', {
    FIELD: 'shoreboss', OTHERS: ['sister', 'pilot'], FOCUS: 360, Z: 1.5, WAIT: { oh: 0.4, hi: 0.1, early: 0.2 }, AT: { pilot: [430, 288], sister: [242, 254], duelist: [181, 249], hero: [279, 290] }, FIRST: 3.0,
    ways() { const c = this.sAt('for', -0.2); const W = { sister: [[this.sAt('turn', -0.35), 242, 254], [this.sAt('turn', 0.58), 242, 272]], pilot: [[-1, 700, 286], [0.6, 700, 286], [3.4, 424, 288], [c, 424, 288], [c + 1.6, 330, 288], [this.sAt('oh2', 0.9), 330, 288], [this.sAt('oh2', 1.9), 392, 288], [this.sAt('take'), 392, 288], [this.sAt('home', 0.4), 428, 288]] };
      const i = this.li('which');
      if (i >= 0) {
        const k = this.LINES[i].who, p = this.AT[k] || A4S.at[k];
        W[k] = [[this.eAt('answer', -0.45), ...p], [this.sAt('coming', 0.85), 244, 310]];
      }
      return W;
    },
    face(k, t) {
      if (k === 'hero' && ((t >= this.sAt('turn', 0.3) && t < this.sAt('family', -0.1)) ||
          (t >= this.sAt('others', -0.3) && t < this.sAt('take', -0.1)))) return -1;
      return k === 'pilot' ? -1 : null;
    },
    acts() { return { pilot: [[0, 'arW', 0], [3.2, 'arW', 0], [3.6, 'arU', 0.3], [this.eAt('every'), 'arU', 0], [this.sAt('town'), 'arH', 0.3], [this.eAt('town'), 'idle', 0.3], [this.sAt('for', 1.2), 'arP', 0.4], [this.sAt('oh2'), 'arP', 0], [this.sAt('oh2', 0.8), 'arH2', 0.3], [this.sAt('allb', 0.2), 'arH', 0.25], [this.sAt('early'), 'arU', 0.2], [this.eAt('early'), 'idle', 0.3], [this.eAt('home', -1.0), 'arU', 0.3]], sister: [[0, 'idle', 0], [this.sAt('hi'), 'bounce', 0.15], [this.eAt('hi'), 'idle', 0.3]] }; },
    cuesOf() { return [['a', 1.0, 'pltStep'], ['b', 1.6, 'pltStep'], ['c', 2.2, 'pltStep'], ['d', 2.8, 'pltStep'], ['bell', 3.4, 'pltBell'], ['lift', this.sAt('for', 1.2), 'pltFlare'], ['drop', this.sAt('early'), 'pltBell']]; },
  });
  scene('a4Lamp', {
    noBlade: true, stowRapier: true,
    FIELD: 'shoreboss', OTHERS: ['sister', 'pilot'], FROM: 'stand', FIRST: 1.6, FOCUS: 360, Z: 1.8, AT: { pilot: [388, 290], hero: [282, 290], sister: [322, 276], mage: [226, 306], duelist: [222, 264], archer: [182, 280], healer: [252, 300] },
    ways() {
      const W = { sister: [[0.4,322,276], [1.32,353,279], [this.sAt('hole'),353,279], [this.sAt('hole',1.18),317,271]] };
      if (this.here('healer')) W.healer = [[this.eAt('she',-1.0),252,300],[this.sAt('lamp',0.95),355,304]];
      return W;
    },
    face(k,t) {
      if (k==='hero' && t>=this.sAt('both') && t<this.sAt('let')) return -1;
      if (k==='sister' && t>=this.eAt('boats') && t<this.sAt('him2')) return -1;
      return null;
    },
    touch(p,k,t) {
      if (k==='sister') {
        const check=this.ev(t,this.sAt('check',-0.4),this.eAt('still'),0.65,0.7);
        const dab=this.ev(t,this.sAt('still',0.2),this.sAt('still',0.66),0.28,0.48);
        p.hLf=lerp(p.hLf,37-5*dab,check);
        p.hLu=lerp(p.hLu,51+6*dab,check);
        p.leanF+=0.12*check;
      }
      if (k==='pilot') {
        const wait=this.ev(t,this.eAt('hit',-0.4),this.eAt('still'),0.52,0.6);
        p.lHx=lerp(p.lHx,18,wait); p.lHy=lerp(p.lHy,-33,wait);
        p.tip+=19*wait; p.lean+=11*wait;
      }
    },
    hands: { lamp: ['healer', { lHx: 12, lHy: -26, lEx: 7, lEy: -20, tip: 6 }, 1.0], sure: ['healer', { tip: -4 }] },
    acts() { return { pilot: [[0, 'fSit', 0], [this.sAt('ok'), 'fHat', 0.4], [this.sAt('boats'), 'fSit', 0.4], [this.eAt('she', -1.2), 'fWave', 0.4], [this.eAt('she', 0.2), 'fSit', 0.4], [this.sAt(this.any('lamp', 'wipe')), 'fWave', 0.4], [this.eAt(this.any('lamp', 'wipe')), 'fHat', 0.4], [this.sAt('feet', 0.3), 'fWave', 0.25]], sister: [[0, 'idle', 0], [this.sAt('ok', 0.2), 'kneel', 0.5], [this.sAt('hole',-0.25), 'idle', 0.6]] }; },
  });

  // ================================================================ the town
  // Carry the point above shoulder height while walking in company.
  function carryRapier(p) {
    p.wa = -69; p.rHx = 10; p.rHy = -19; p.rEx = 4; p.rEy = -16;
  }
  scene('a4Doors', {
  RIGHT: { archer:true, healer:true },
    noBlade: true,
    FIELD: 'harbourtown', FOCUS: 330, Z: 1.6, AT: { hero: [292, 292], sister: [422, 278], mage: [236, 300], duelist: [190, 266], archer: [156, 284], healer: [128, 298] }, WAIT: { names: 0.2, me: 0.6, light: 0.6 }, TAIL: 1.6,
    ways() {
      const W = {}, g = this.sAt('noty', 0.8);
      if (this.li('no') >= 0) W.mage = [[this.sAt('no', -0.3), 236, 300], [this.sAt('no', 0.8), 286, 252], [this.sAt('no', 1.2), 286, 252], [this.sAt('me', -0.4), 390, 250], [this.sAt('is', 0.2), 390, 250], [this.sAt('is', 1.9), 286, 302]];
      if (this.li('small') >= 0) W.duelist = [[this.sAt('small', -2.4), 190, 266], [this.sAt('small', -1.0), 239, 252]];
      if (this.here('healer')) {
        const w = this.sAt('warm'), back = this.eAt(this.any('two','warm'));
        W.healer = [[w-1.55,128,298],[w-0.1,133,245],[back-0.55,133,245],[back+0.55,110,294]];
        if (this.here('archer')) W.archer = [[this.sAt('out',-0.2),156,284],[this.sAt('out',0.62),177,267],[back,177,267],[back+0.8,159,284]];
      }
      W.sister = [[this.sAt('friend', -1.6), 422, 278], [this.sAt('friend', -0.4), 452, 268], [this.sAt('mine', -0.9), 452, 268], [this.sAt('mine', 0.2), 512, 262], [g, 512, 262], [g + 2.4, 700, 284]];
      W.hero = [[this.sAt('is', -1.7), 292, 292], [this.sAt('is', -0.1), 452, 288], [g + 1.4, 452, 288], [g + 3.4, 560, 288]];
      if (this.li('close') >= 0) W.hero.unshift(
        [this.eAt('close', -0.95), 292, 292], [this.sAt('stay', 0.1), 343, 258],
        [this.eAt('please', 0.2), 343, 258], [this.eAt('please', 1.45), 292, 292]);
      return W;
    },
    STAY: false, face(k, t) {
      if (k === 'mage' && t >= this.sAt('me', -0.35) && t < this.sAt('friend')) return -1;
      if (k === 'hero' && t >= this.sAt('small') && t < this.eAt('nolook')) return -1;
      if (k === 'archer' && t >= this.sAt('warm',0.2) && t < this.eAt('two')+0.6) return -1;
      if (k === 'hero' && t >= this.sAt('warm') && t < this.eAt(this.any('two','warm'))) return -1;
      if (k === 'duelist' && !this.here('mage') && this.here('archer') && t >= this.sAt('sm2') && t < this.sAt('room', 0.8)) return -1;
      if (k === 'sister' && ((t > this.sAt('friend') && t < this.sAt('mine', -0.9)) ||
          (t >= this.sAt('waited') && t < this.sAt('noty', 0.8)))) return -1;
      return null;
    },
    touch(p, k, t) {
      if (k === 'duelist') carryRapier(p);
      if (k !== 'mage') return;
      const peek = this.ev(t, this.eAt('stay'), this.eAt('boots'), 0.6, 0.5);
      p.lean += 3 * peek;
      p.tip += 12 * this.ev(t, this.sAt('boots', -0.45), this.eAt('boots'), 0.5, 0.4);
    },
    acts() { return { sister: [[0, 'idle', 0], [this.sAt('friend'), 'hopA', 0.15], [this.sAt('friend', 0.6), 'bounce', 0.2], [this.eAt('friend'), 'idle', 0.3]] }; },
    hands: { names: ['mage', { tip: -6 }], me: ['mage', { lEx: 7, lEy: -24, lHx: 13, lHy: -26 }], room: ['duelist', { lEx: 7, lEy: -22, lHx: 14, lHy: -22 }], light: ['sister', {}] },
    shots() {
      // Come back down the street with Tess, keeping both women clear of the portrait.
      return [[0,250,236,1.45],[2.4,280,244,1.65],
        [this.sAt('stay'),330,239,1.85],[this.eAt('please'),330,239,1.85],
        [this.sAt('small',0.25),300,238,1.75],[this.eAt('nolook',-0.9),292,238,1.72],
        [this.sAt('warm',0.4),194,236,1.85],[this.eAt(this.any('two','warm'),-0.35),185,238,1.9],
        [this.sAt('friend',0.85),353,242,1.6],[this.sAt('mine',-0.6),440,240,1.8],
        [this.sAt('light'),486,236,2.2],[this.eAt('go'),484,236,2.3],[this.sAt('noty',1.2),480,240,1.9]];
    },
    glows() { return [{ x: 520, y: 240, r: 110, soft: 60, col: [255, 214, 140], a: 0.35 * this.up(this.t || 0, this.sAt('mine'), 1.2) }]; },
    // the fronts of the houses, right along the street, a door every few steps and a name on each. Hers has its light on
    under(q, t) {
      const K = this.HOUSE, st = this.houses = this.houses || document.createElement('canvas'), Y = 232, X0 = 96, W = 470, H = 150; if (!st.width || st.key !== 1) { st.width = W; st.height = H; st.key = 1; const g = st.getContext('2d'), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; void K;
        for (let b = 0; b < 6; b++) { const x = b * 79 - 4, C = [['#5c4668', '#7a5e80', '#4a3858'], ['#46587a', '#62789a', '#384664'], ['#74505a', '#94686c', '#5c3e4c'], ['#4a665e', '#688878', '#3a5250'], ['#6a5a50', '#8c7864', '#544644'], ['#54507c', '#706c9c', '#423e66']][b]; for (let y = 0; y < H; y++) for (let i = 0; i < 79; i++) { const n = hash2((x + i) >> 2, y >> 1, 77), row = y % 8 === 0; r(x + i, y, 1, 1, i < 2 || i > 76 ? C[2] : row && y > 100 ? C[2] : n > 0.86 ? C[1] : C[0]); } r(x, 0, 79, 3, C[1]); r(x, 104, 79, 2, C[2]); r(x, H - 6, 79, 6, '#3a3448'); r(x, H - 6, 79, 1, '#6a6080');
          // a window up above, with somebody's curtains
          for (const w of [10, 50]) { r(x + w, 18, 20, 28, '#2a2438'); r(x + w + 1, 19, 18, 26, b % 2 ? '#ffd890' : '#ffe8b8'); r(x + w + 9, 19, 1, 26, '#5a4030'); r(x + w + 1, 31, 18, 1, '#5a4030'); r(x + w + 1, 19, 4, 26, '#d06a60'); r(x + w + 15, 19, 4, 26, '#d06a60'); r(x + w - 2, 46, 24, 3, C[1]); for (let i = 0; i < 22; i += 3) r(x + w - 1 + i, 43 - (i % 2), 3, 4, ['#e87878', '#f0c060', '#80b868'][i % 3]); }
          // the door
          const d = x + 27, D = [['#2e5a6a', '#4a8494', '#1c3c4a'], ['#7a2e3a', '#a84a52', '#521e2a'], ['#2f6048', '#4c8a66', '#1e4232'], ['#6a4a8a', '#8c6cae', '#483064'], ['#8a5a26', '#b8803c', '#5c3a18'], ['#c89a40', '#ecc468', '#8a6420']][b]; r(d - 4, 62, 34, 88, '#d8cfc0'); r(d - 4, 62, 34, 2, '#fff8e8'); r(d - 4, 148, 34, 2, '#8a8078'); r(d, 66, 26, 82, D[0]); r(d, 66, 1, 82, D[1]); for (const [a, c] of [[3, 72], [14, 72], [3, 106], [14, 106]]) { r(d + a, c, 9, 28, D[2]); r(d + a, c + 27, 9, 1, D[1]); } r(d + 22, 104, 2, 3, '#ffe08c'); r(d + 5, 92, 16, 9, '#e8c878'); r(d + 5, 92, 16, 1, '#fff6d0'); r(d + 5, 100, 16, 1, '#8a6424'); for (let i = 0; i < 4 + (b % 3); i++) r(d + 7 + i * 2, 95 + (i % 2), 1, 3, '#5a3a18'); r(d + 11, 54, 4, 6, '#3a3040'); r(d + 10, 58, 6, 2, '#5a5060'); } }
      const L = Light.at(300); void L; q.globalAlpha = 0.97; q.drawImage(st, X0, Y - H); q.globalAlpha = 1;
      // Sophie cracks the purple door. The second candle is on the floor.
      if (this.li('stay') >= 0) {
        const open = this.ev(t, this.eAt('stay', -0.4), this.sAt('please', 0.35), 0.8, 0.6);
        if (open > 0) {
          const gap = Math.round(open * 17), x = X0 + 3 * 79 + 23, y = Y - H + 66;
          px(q, x, y, 26, 82, '#291a29');
          q.drawImage(st, x - X0, 66, 26, 82, x, y, 26 - gap, 82);
          if (gap > 8) {
            const cx = x + 21;
            lamp(q, cx, Y - 14, (gap - 8) * 1.8, t);
            px(q, cx - 1, Y - 11, 3, 8, '#efc493');
            px(q, cx, Y - 15, 1, 4, '#ffef9a');
          }
        }
      }
      // Celestia keeps one foot outside. Leave the door ajar until
      // she's back by Tess, even if Sophie also saw her two candles.
      if (this.li('warm') >= 0) {
        const u = this.ev(t, this.sAt('warm', -0.78), this.eAt(this.any('two','warm')), 0.62, 0.75);
        if (u > 0) {
          const x=X0+23, y=Y-H+66, crack=Math.round(14*u);
          px(q,x,y,26,82,'#f5b96f');
          q.drawImage(st,23,66,26,82,x,y,26-crack,82);
          lamp(q,x+22,Y-6,25*u,t);
        }
      }
      // the step lamps: every one is dark but hers
      const hx = X0 + 5 * 79 - 4 + 40, on = this.up(t, this.sAt('mine', -1.2), 0.9), f = 1 + 0.04 * Math.sin(t * 11); lamp(q, hx, Y - H + 57, 15 + 24 * on * f, t); px(q, hx - 2, Y - H + 54, 5, 6, '#fff2c0'); q.globalAlpha = 0.5 * on; for (let y = 0; y < 26; y++) { const w = 13 + y * 0.8; px(q, hx - w, Y + y, w * 2, 1, y % 3 ? '#e8a850' : '#ffd080'); if (y > 12) q.globalAlpha = 0.5 * on * (1 - (y - 12) / 14); } q.globalAlpha = 1;
    },
  });
  // ================================================================ before and after the Host
  scene('a4Dinner', {
    FIELD: 'diningroom', OTHERS: ['sister', 'host'], FOCUS: 400, Z: 1.46,
    // Stagger both sword bearers above the others, including when the whole
    // group turns to follow the Host to the door.
    AT: { host: [408, 288], hero: [291, 288], sister: [243, 253], duelist: [183, 249], archer: [137, 284], healer: [108, 297] }, WAIT: { not: 0.1, did: 0.65, sixty: 0.5, rule: 0.6 },
    ways() { const c = this.sAt('lock', 0.4); return { host: [[-1, 640, 287], [0.3, 640, 287], [2.0, 400, 288], [c, 400, 288], [c + 1.6, 66, 254], [this.sAt('did', -0.3), 66, 254], [this.sAt('did', 1.4), 408, 288]] }; },
    face(k, t) { return k === 'host' ? (t > this.sAt('did', -0.3) && t < this.sAt('did', 1.4) ? 1 : -1) : t > this.sAt('lock', 1.5) && t < this.sAt('did', 0.9) ? -1 : null; },
    acts() { return { host: [[0, 'run', 0], [1.9, 'run', 0], [2.2, 'bow', 0.3], [this.sAt('eve', 1.4), 'bowB', 0.3], [this.eAt('eve'), 'idle', 0.3], [this.sAt('course'), 'look', 0.3], [this.eAt('course'), 'idle', 0.3], [this.sAt('sixty'), 'look', 0.3], [this.sAt('soup'), 'idle', 0.2], [this.eAt('soup', -0.9), 'guard', 0.15], [this.sAt('rule'), 'idle', 0.4], [this.eAt('rule', -0.6), 'bow', 0.3]] }; },
    cuesOf() { return [['in', 1.4, 'hstChink'], ['lock', this.sAt('lock', 2.0), 'nckKey'], ['lock2', this.sAt('lock', 2.05), 'edgHeavy'], ['soup', this.eAt('soup', -0.9), 'hstChink']]; },
  });
  scene('a4Chairs', {
    noBlade: true,
    FIELD: 'diningroom', OTHERS: ['sister', 'host'], FROM: 'stand', FIRST: 1.6, FOCUS: 400, Z: 1.8, AT: { host: [404, 290], hero: [283, 285], sister: [348, 278], mage: [248, 302], duelist: [206, 259], archer: [171, 276], healer: [136, 298] },
    ways() {
      const W = { sister: [[this.sAt('taste', -0.6),348,278], [this.sAt('taste', 0.4),365,282]] };
      // A small party stands close: whoever is there takes the nearest places, clear of Ash's face on the talk box.
      const near = [[248,302], [206,259], [171,276], [136,298]];
      ['mage','duelist','archer','healer'].filter(k => this.here(k)).forEach((k,i) => { if (k !== 'mage') W[k] = [[-1, ...near[i]]]; });
      if (this.li('put') >= 0) {
        W.hero = [[this.sAt('sign', 0.6),283,285], [this.sAt('sign', 1.5),272,259]];
        W.mage = [[this.sAt('put', -1.95),248,302], [this.sAt('put', -0.3),318,302]];
      }
      return W;
    },
    face(k,t) {
      if (k === 'sister' && ((t >= this.sAt('ate') && t < this.eAt('only')) || t >= this.sAt('put'))) return -1;
      if (k === 'hero' && t >= this.sAt('sign') && this.where('mage',t).x < 272) return -1;
      return null;
    },
    heroDo(p, S, t) {
      const catchKey = this.ev(t, this.toss()-0.1, this.sAt('pier',0.3), 0.48, 0.68);
      if (catchKey) p=poseMix(p,this.heroFlat(S.st,{f:25,s:4,u:78},this.SIDE_L,0.08),catchKey);
      const sit = this.ev(t, this.sAt('sitdown',0.7), this.sAt(this.any('sign','again'),-0.1),0.55,0.55);
      return sit ? poseMix(p, a4Sit(t), sit) : p;
    },
    toss() { return this.eAt('back',-1.15); },
    cuesOf() { return [['catch',this.toss()+0.72,'nckKey']]; },
    writing(t) {
      if (this.li('wrote') < 0) return 0;
      return this.ev(t, this.eAt('like', -0.65), this.sAt('wrote', 0.75), 0.48, 0.45);
    },
    touch(p, k, t) {
      if (k === 'duelist') carryRapier(p);
      if (k === 'host') {
        const a=this.toss(), wave=this.ev(t,a-0.34,a+0.25,0.34,0.62);
        p.rHx+=16*wave; p.rHy-=31*wave; p.tip-=14*wave;
      }
      if (k === 'sister') {
        const sip = this.ev(t, this.eAt('taste3', -0.65), this.sAt('good', 0.1), 0.48, 0.4);
        const hold = this.ev(t, this.sAt('taste', 0.5), this.eAt('only'), 0.5, 0.5);
        p.hLf = lerp(p.hLf, 18 - 8 * sip, hold);
        p.hLu = lerp(p.hLu, 49 + 17 * sip, hold);
        p.hLs = lerp(p.hLs, -4, hold);
      }
      if (k === 'mage') {
        const w = this.writing(t);
        p.lean += 3 * w; p.tip += 12 * w;
        p.lHx = lerp(p.lHx, 12 + 2 * Math.sin(11 * t), w);
        p.lHy = lerp(p.lHy, -21 + Math.sin(19 * t), w);
        p.lEx = lerp(p.lEx, 8, w);
      }
    },
    acts() { return { host: [[0, 'flSit', 0], [this.sAt('really'), 'flSit', 0]], sister: [[0, 'idle', 0], [this.sAt('good'), 'bounce', 0.2], [this.eAt('good'), 'idle', 0.3], [this.sAt('only'), 'bounce', 0.2], [this.eAt('only'), 'idle', 0.3]] }; },
    under(q,t) {
      const chair = (x,y) => {
        px(q, x + 9, y - 44, 3, 44, '#6a3a20');
        px(q, x + 10, y - 44, 1, 44, '#c08848');
        px(q, x + 7, y - 46, 7, 3, '#e0b060');
        for (const j of [-38, -31]) px(q, x + 5, y + j, 5, 2, '#8a5028');
        px(q, x - 10, y - 18, 21, 4, '#b02c40');
        px(q, x - 10, y - 18, 21, 1, '#f07078');
        px(q, x - 10, y - 14, 21, 2, '#6a3a20');
        px(q, x - 9, y - 12, 2, 12, '#6a3a20');

      };
      chair(404,290);
      const pull = this.up(t,this.sAt('sitdown',-0.15),0.85);
      q.save();
      q.translate(316-34*pull,285); q.scale(-1,1);
      chair(0,0);
      q.restore();
    },
    over(q, t) {
      // The Host gives up the key before Ash asks to stay. Let the arc
      // clear his sister's head and end in Ash's raised hand.
      const a=this.toss(), H=this.heroHand(), P=this.seats.host?.p;
      if (P && H && t>a-0.55 && t<this.eAt('pier')) {
        const hand=hstRigOf(P).hand, u=clamp((t-a)/0.72,0,1);
        const x=lerp(this.P.host.x-hand.x,H.x,u), y=lerp(this.P.host.y+hand.y,H.y,u)-132*u*(1-u);
        q.save();
        q.translate(Math.round(x),Math.round(y));
        q.rotate(u*TAU);
        px(q,-2,-2,5,5,'#986628'); px(q,-1,-2,3,4,'#ffdc77'); px(q,0,-1,1,2,'#604128');
        px(q,0,2,1,6,'#ffd681'); px(q,1,5,2,2,'#e3a948');
        q.restore();
      }
      const C = this.P.sister, hand = this.seats.sister?.st.hand;
      if (C && hand) {
        const x = C.x + C.dir * hand.x, y = C.y + hand.y - 4;
        px(q, x - 5, y, 11, 3, '#e8e0f0'); px(q, x - 4, y + 3, 9, 1, '#a89ab8');
        px(q, x - 4, y, 9, 1, '#e0a050');
        px(q, x - 1 + Math.sin(t * 3), y - 3 - (t * 5 % 4), 1, 2, '#fff4e0');
      }
      if (!this.here('mage')) return;
      // The visitors' book is on a stand. Sophie keeps her own book tucked in.
      px(q, 332, 288, 4, 15, '#6b3821'); px(q, 327, 302, 14, 2, '#ad6736');
      px(q, 323, 285, 22, 4, '#8b4b26'); px(q, 324, 280, 20, 7, '#8f2535');
      for (const x of [325, 334]) px(q, x, 280, 8, 6, '#ffedc5');
      const ink = this.up(t, this.eAt('like', -0.15), 0.78);
      if (ink) px(q, 326, 282, 6 * ink, 1, '#543842');
      if (this.writing(t) > 0.45) {
        const h = ART.mage.palmAt(this.seats.mage.p);
        const x = this.P.mage.x + h.x, y = this.P.mage.y + h.y;
        for (let j = -2; j <= 6; j++) px(q, x + j * 0.55, y - j, j > 1 ? 3 : 1, 1, j > 1 ? '#f3d590' : '#40252e');
      }
    },
  });

  // ================================================================ the pier
  scene('a4Back', {
    noBlade: true, AT: { duelist: [171, 257], archer: [135, 279], healer: [104, 296], mage: [202, 297] },
    FIELD: 'longpier', FOCUS: 330, Z: 1.5, WAIT: { whoa: 0.4, hill: 0.2 }, FIRST: 3.0, TAIL: 1.5,
    // the planks tip as the rope goes tight, and everyone goes with them
    tilt(t) { const a = this.sAt('whoa', -0.5), b = this.sAt(this.any('stop', 'rope'), -0.4), m = this.sAt('moved', -0.7); return 1 * this.ev(t, a, b, 0.35, 0.7) + 0.4 * this.ev(t, m, m + 1.6, 0.4, 0.8); },
    touch(p, k, t) {
      if (k === 'duelist') carryRapier(p);
      if (k === 'sister') {
        const reach = this.ev(t, this.sAt('knees', 0.5), this.eAt('knees'), 0.6, 0.55);
        p.hLf = lerp(p.hLf, 22, reach); p.hLu = lerp(p.hLu, 80, reach);
      }
      const w = this.tilt(t);
      if (w <= 0 || !('lean' in p)) return;
      p.lean -= 7 * w; p.tip -= 6 * w; if ('drop' in p) p.drop += 3 * w;
    },
    // Both the hero rig and the party sprites query where() for their footing.
    where(k, t) {
      const C = A4Base.where.call(this, k, t);
      C.x += 16 * this.tilt(t) * (k === 'duelist' ? 1.5 : 1);
      return C;
    },
    face(k, t) {
      if (k === 'hero' && t >= this.sAt('five') && t < this.eAt('dunno')) return -1;
      if (k === 'sister' && t >= this.sAt('five') && t < this.sAt('knees')) return -1;
      return null;
    },
    heroDo(p, S, t) { const w = clamp(this.tilt(t), 0, 1); return w > 0 ? poseMix(p, this.heroFlat(S.st, { f: 15, s: 6, u: 40 }, { f: 12, s: -8, u: 38 }, -0.18), w) : p; },
    // "What hill?": they go up to the rail to look
    ways() {
      const a = this.sAt('hill', 0.4), to = { sister: [232, 270, 258, 0], mage: [202, 297, 272, 0.1], hero: [262, 288, 269, 0.3], archer: [135, 279, 264, 0.45], duelist: [171, 257, 247, 0.6], healer: [104, 296, 270, 0.5] };
      return Object.fromEntries(Object.entries(to).map(([k, [x, y, y1, d]]) => [k, [[a + d, x, y], [a + d + 0.45 + (y - y1) / 45, x, y1]]]));
    },
    // the hill and the people looking at it in one picture, over the talk box: so nearly the whole of the pier
    shots() {
      const h = this.sAt('hill', -0.3);
      return [[0, 250, 232, 1.4], [2.6, 224, 242, 1.6], [h, 280, 236, 1.5], [h + 1.6, 312, 165, 1.02], [this.sAt('moved', -0.3), 312, 165, 1.02], [this.sAt('five', -0.6), 311, 166, 1.03],
        [this.sAt('five', 0.8), 206, 232, 1.6], [this.eAt('fing', -1), 208, 232, 1.62], [this.sAt('knees', 1.2), 318, 208, 1.35], [this.eAt('knees', -0.6), 326, 204, 1.33], [this.sAt('long', 0.9), 238, 232, 1.65]];
    },
    // the hill moves: everything roosting on it goes up at once, and grit runs off it into the fog
    under(q, t) {
      const m = this.sAt('moved', -0.8), T = t - m, w = this.tilt(t); if (T > 0 && T < 7) { for (let i = 0; i < 26; i++) { const H = j => hash2(i, j, 1201), d = 0.5 * H(1), u = T - d; if (u <= 0) continue; const x = 285 + 330 * H(2) - (60 + 90 * H(3)) * u, y = 62 + 40 * H(4) - (34 + 30 * H(5)) * u, f = Math.sin(t * 16 + i * 2) > 0; px(q, x, y, 2, 1, '#e8f0f0'); px(q, x - 3, y + (f ? -2 : 1), 3, 1, '#c8d4dc'); px(q, x + 2, y + (f ? -2 : 1), 3, 1, '#c8d4dc'); } for (let i = 0; i < 60; i++) { const H = j => hash2(i, j, 1301), u = T - H(1) * 1.4; if (u <= 0 || u > 1.5) continue; const x = 300 + 300 * H(2), y = 70 + 40 * H(3) + 70 * u * u; q.globalAlpha = 0.7 * (1 - u / 1.5); px(q, x, y, 1 + 2 * H(4), 2, '#8a94a0'); } q.globalAlpha = 1; }
      void w; },
    cuesOf() { return [['creak', this.sAt('whoa', -0.9), 'hvCreak'], ['pull', this.sAt('whoa', -0.4), 'hvTight'], ['mov', this.sAt('moved', -0.9), 'hvCreak'], ['mv2', this.sAt('moved', -0.4), 'hbmRumble'], ['gull', this.sAt('moved', -0.6), 'step']]; },
  });
  scene('a4List', {
    noBlade: true,
    FIELD: 'pierend', OTHERS: ['sister', 'harbourmaster'], FOCUS: 400, Z: 1.5, AT: { harbourmaster: [446, 288], mage: [202, 296], duelist: [171, 257], archer: [135, 279], healer: [104, 296] }, WAIT: { hero: 0.1, best: 0.1, dots: 0.3 },
    touch(p, k) { if (k === 'duelist') carryRapier(p); },
    camera(t) {
      const c = A4Base.camera.call(this, t);
      // Keep the Harbour Master in shot while Ash makes his last appeal.
      c.x = Math.max(c.x, 478 - AW / (2 * c.z));
      return c;
    },
    ways() { const a = this.eAt('no', -0.6); return { hero: [[a,262,288],[a+0.54,276,288]], harbourmaster: [[-1,446,288],[a+0.3,446,288],[a+0.88,424,288]] }; },
    face(k, t) {
      if (k === 'harbourmaster') return -1;
      if (k === 'hero' && t >= this.sAt('near', -0.3) && t < this.sAt('sea', -0.15)) return -1;
      return null;
    },
    acts() { return { harbourmaster: [[0, 'flLook', 0], [this.sAt('list', -0.2), 'idle', 0.35], [this.sAt('noton'), 'ltA', 0.3], [this.eAt('noton', -0.6), 'ltB', 0.2], [this.eAt('noton'), 'idle', 0.3], [this.sAt('know'), 'ltA', 0.3], [this.eAt('nine'), 'idle', 0.3], [this.sAt('best'), 'wsB', 0.15], [this.eAt('best'), 'idle', 0.3], [this.sAt('what', 0.4), 'ltA', 0.3], [this.eAt('what', -1.0), 'wsB', 0.2]], sister: [[0, 'idle', 0], [this.sAt('one'), 'bounce', 0.15], [this.eAt('one'), 'idle', 0.3]] }; },
    cuesOf() { return [['t1', this.sAt('noton', 0.4), 'hbmTick'], ['t2', this.sAt('noton', 0.8), 'hbmTick'], ['p', this.eAt('what', -1.0), 'hbmPip'], ['r', this.sAt('nine', 0.2), 'hbmRumble']]; },
  });

  // ================================================================ the three camps. By the fire: seats in a ring, her next to him
  // sat down, his arms on his knees; and what he's sitting on
  const a4Sit = t => { const { pz, stn } = GC, p = gcFlat(pz({ st: stn(7, -1, 0.8, 0, [7, -3], [8, 3]), crouch: 0, leanF: 0.26, twist: 0, hR: { f: 11, s: 2, u: 63 }, hL: { f: 11, s: -2, u: 62 }, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 0 }); p.stt += Math.sin(t * TAU / 3.4) * 0.3; return p; };
  const a4Seat = (q, x, y) => { for (let j = 0; j < 10; j++) { const w = 13 - (j === 0 || j === 9 ? 2 : 0); px(q, x - w, y - 9 + j, w * 2, 1, ['#d0a878', '#b48a5c', '#a07848', '#8c663c', '#7c5832', '#6c4a2a', '#5c3e24', '#4c321e', '#3c2818', '#2c1e14'][j]); } for (let i = 0; i < 5; i++) px(q, x - 11 + i * 5, y - 7 + (i % 3) * 2, 4, 1, '#5c3e24'); px(q, x - 14, y, 28, 2, 'rgba(10,12,26,0.4)'); };
  const camp = o => Object.assign({ FROM: 'stand', FIRST: 1.8, FOCUS: 330, Z: 2.0, AT: { hero: [258, 292], sister: [350, 294], mage: [218, 306], duelist: [204, 274], archer: [390, 276], healer: [414, 302] },
    sits() { return 1; }, face(k) { return k === 'archer' || k === 'healer' || k === 'sister' ? -1 : null; }, acts() { return { sister: [[0, 'kneel', 0]] }; },
    heroDo(p, S, t) { return a4Sit(t); }, fire: [304, 296],
    under(q) { const [x, y] = this.fire, h = this.P.hero || { x: 258, y: 292 }; for (let i = -2; i <= 2; i++) px(q, x + i * 5 - 2, y + 2 - Math.abs(i), 5, 3, i % 2 ? '#4a3426' : '#6a4a30'); a4Seat(q, h.x - 3, h.y); },
    over(q, t) { this.flame(q, t); if (this.more) this.more(q, t); },
    flame(q, t) { const [x, y] = this.fire, C = ['#8a2a1c', '#e2662a', '#ffb04c', '#ffe6a4']; for (let j = 0; j < 22; j++) { const u = j / 22, w = 7 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.18)) * (1 - u * 0.5), s = 2.4 * u * Math.sin(t * 7 + j * 0.4); for (let c = 0; c < 4; c++) { const W = w * (1 - c * 0.26) - (c * u * 3); if (W > 0.4) px(q, x + s - W, y + 1 - j, W * 2, 1, C[c]); } } for (let i = 0; i < 5; i++) { const a = (t * (0.5 + 0.1 * i) + i * 0.37) % 1; q.globalAlpha = 1 - a; px(q, x + 7 * Math.sin(t * 2 + i * 2) * a, y - 18 - 44 * a, 1, 1, '#ffc860'); } q.globalAlpha = 1; },
    glows(t) { return [{ x: this.fire[0], y: this.fire[1] - 8, r: 150, soft: 80, col: [255, 170, 90], a: 0.55 + 0.05 * Math.sin((t || 0) * 8) }]; },
    camera(t) { return { x: 306 + 3 * Math.sin(t * 0.3), y: 252, z: 1.9 + 0.12 * Math.min(1, t / 20) }; },
  }, o);
  scene('a4Bread', camp({ FIELD: 'shore', WAIT: { good: 0.8, chew: 0.4 },
    // well to the left of the crack in the sand: sat on it, she was too bright to see
    AT: { hero: [162, 292], sister: [254, 294], mage: [122, 306], duelist: [108, 274], archer: [294, 276], healer: [318, 302] }, fire: [208, 296], FOCUS: 234,
    camera(t) { return { x: 212 + 3 * Math.sin(t * 0.3), y: 252, z: 1.9 + 0.12 * Math.min(1, t / 20) }; },
    // Lift the same hand that carries the bread. Hold out the heel until Ash
    // declines, and take the last bite when he teases her about chewing.
    breadPose(t) {
      const reach = this.ev(t, this.sAt('half', -0.2), this.eAt('take'), 0.55, 0.65);
      const bites = [this.sAt('good', -0.75), this.eAt('love', -0.75), this.sAt('chew', -0.65)];
      let lift = 0, width = 11;
      for (const a of bites) {
        lift += this.ev(t, a, a + 0.58, 0.34, 0.38);
        if (t > a + 0.49) width -= 4;
      }
      return { reach, lift, width };
    },
    touch(p, k, t) {
      if (k !== 'sister') return;
      const { reach, lift } = this.breadPose(t);
      const hold = this.ev(t, this.sAt('mine', 0.35), this.eAt('chew'), 0.55, 0.55);
      p.hLf = lerp(p.hLf, 14 - 5 * lift + 12 * reach, hold);
      p.hLu = lerp(p.hLu, 51 + 20 * lift + 6 * reach, hold);
      p.hLs = lerp(p.hLs, -4, hold);
      p.stt += 1.4 * reach + 0.65 * lift;
    },
    more(q, t) {
      const C = this.P.sister, hand = this.seats.sister?.st.hand;
      if (!C || !hand || t < this.sAt('mine', 0.8)) return;
      const { width: w } = this.breadPose(t);
      if (w < 2) return;
      const x = C.x + C.dir * hand.x - Math.floor(w / 2), y = C.y + hand.y - 3;
      px(q, x, y, w, 4, '#c8843c');
      px(q, x, y, w, 1, '#ffca80');
      px(q, x + 1, y + 3, w - 2, 1, '#8a5424');
    },
    hands: { mine: [['healer', { lEx: 7, lEy: -24, lHx: 14, lHy: -22 }], ['archer', { rEx: 7, rEy: -24, rHx: 14, rHy: -22 }]] } }));
  scene('a4Laid', camp({ FIELD: 'harbourtown', WAIT: { soup: 0.5, sit: 0.2 },
    // Their stage is the space across the fire. Simon raises an empty
    // hand for his entrance. She gets him on the very first stroke.
    stowRapier: true, noBlade: true,
    sits(k,t) {
      if (k!=='duelist') return 1;
      return 1-this.ev(t,this.sAt('here2',-0.22),this.sAt('again',0.08),0.85,0.62);
    },
    acts() {
      const K=[[0,'kneel',0]];
      if (this.li('here2')>=0) K.push([this.sAt('tiles',0.25),'idle',0.75],
        [this.sAt('chime',0.28),'ready',0.52],[this.sAt('small',0.36),'n1c',0.29],
        [this.sAt('wound',0.12),'idle',0.72],[this.eAt('again',-0.35),'kneel',0.9]);
      return {sister:K};
    },
    heroDo(p,S,t) {
      const q=a4Sit(t);
      const hold=this.ev(t,this.sAt('soup'),this.eAt('bunk'),0.95,0.86);
      q.leanF+=hold*0.12; q.hRu-=5*hold;
      const play=this.ev(t,this.sAt('here2'),this.eAt('again'),0.65,0.85);
      q.hd=Math.PI*0.38*play;
      return q;
    },
    camera(t) {
      const stage=this.ev(t,this.sAt('here2',-0.6),this.eAt('again',-0.1),1.4,1.9);
      const home=this.ev(t,this.sAt('soup'),this.sAt(this.any('here2','every')),1.7,1.2);
      return { x:305-11*stage, y:251-12*stage, z:1.93-0.23*stage+0.34*home };
    },
    touch(p, k, t) {
      if (k==='duelist') {
        const intro=this.ev(t,this.sAt('tiles',-0.4),this.sAt('small'),0.75,0.28);
        const hit=this.ev(t,this.sAt('small',0.28),this.sAt('wound'),0.23,0.48);
        const heart=this.ev(t,this.sAt('small',0.36),this.eAt('again'),0.36,0.72);
        const bow=this.ev(t,this.sAt('again',0.34),this.eAt('again',-0.12),0.55,0.8);
        p.lHx=lerp(p.lHx,12,intro); p.lHy=lerp(p.lHy,-39,intro); p.lEy=lerp(p.lEy,-29,intro);
        p.rHx=lerp(p.rHx,2,heart); p.rHy=lerp(p.rHy,-25,heart);
        p.lean+=6*bow-5*hit; p.tip+=18*bow-12*hit-9*intro;
      }
      if (k==='archer') {
        for (const id of ['chime','again']) p.tip+=8*this.ev(t,this.sAt(id),this.sAt(id,0.26),0.23,0.36);
      }
      if (k !== 'sister') return;
      const reach = this.up(t, this.sAt('bread', -0.4), 0.8);
      p.hLf = lerp(p.hLf, 26, reach); p.hLu = lerp(p.hLu, 39, reach);
      p.stt += 1.2 * reach;
    },
    more(q, t) {
      const C = this.P.sister, hand = this.seats.sister?.st.hand;
      if (!C || !hand || t < this.sAt('bread', -0.35)) return;
      const x = C.x + C.dir * hand.x, y = C.y + hand.y - 4;
      px(q, x - 6, y, 12, 4, '#bd7436'); px(q, x - 5, y - 1, 10, 2, '#ffcf83');
      px(q, x - 7, y + 3, 14, 2, '#e8e4f4'); px(q, x - 5, y + 5, 10, 1, '#a8a0c0');
    },
  }));
  // the end of the planks: just the two of them, their legs over the side, no sea under them
  scene('a4Edge', { FIELD: 'longpier', FROM: 'stand', FIRST: 2.6, FOCUS: 300, Z: 2.1, TAIL: 2.4, AT: { hero: [292, 296], sister: [326, 296], mage: [60, 280], duelist: [76, 262], archer: [40, 270], healer: [30, 290] }, face(k) { return k === 'sister' ? 1 : null; },
    sits(k) { return 1; }, acts() { return { sister: [[0, 'kneel', 0]] }; },
    // Side by side at first. She turns on his question and stays with
    // him through the awkward pause, then looks out over the water again.
    touch(p, k, t) {
      if (k !== 'sister') return;
      const turn = this.ev(t, this.eAt('when', -0.6), this.sAt('ex', 0.6), 0.95, 1.25);
      const nod = this.ev(t, this.sAt('yeah', -0.28), this.sAt('yeah', 0.25), 0.46, 0.65);
      const close = this.ev(t, this.sAt('mad', -0.4), this.eAt('no'), 0.7, 0.9);
      p.hd = Math.PI * 0.6 * turn;
      p.leanF += 0.12 * close + 0.1 * nod;
      p.stt -= 1.6 * nod;
      p.hRf += 3 * close;
    },
    heroDo(p, S, t) {
      const q = a4Sit(t);
      const fold = this.ev(t, this.sAt('stay', 0.4), this.sAt('no'), 1.6, 0.9);
      const shrug = this.ev(t, this.sAt('buck'), this.sAt('buck', 0.5), 0.45, 0.6);
      q.leanF += 0.14 * fold;
      q.stt -= fold;
      q.hRf += 4 * shrug;
      q.hRu += 9 * shrug - 4 * fold;
      return q;
    },
    under(q) { const h = this.P.hero || { x: 292, y: 296 }; a4Seat(q, h.x - 3, h.y); },
    camera(t) { const n = this.sAt('stay'), k = smooth(clamp((t - n + 3) / 8, 0, 1)), e = smooth(clamp((t - this.eAt('ex', -2)) / 5, 0, 1)); return { x: 312 + 3 * Math.sin(t * 0.25), y: 254 - 24 * e, z: 1.8 + 0.4 * k - 0.6 * e }; },
    over(q, t) { lamp(q, 356, 262, 46, t); px(q, 354, 262, 5, 7, '#ffe8a8'); px(q, 353, 260, 7, 2, '#8a6420'); px(q, 353, 269, 7, 2, '#8a6420'); px(q, 356, 271, 1, 20, '#3a3040'); }, glows() { return [{ x: 356, y: 264, r: 130, soft: 70, col: [255, 214, 140], a: 0.45 }]; } });

  // ================================================================ after the Harbour Master: his finger, the gap, and the sea
  const STONE = () => (A4S.st = A4S.st || clbRamp(['#242b3a', '#454e60', '#6c7684', '#9aa4aa', '#ccd2cc']));
  // the finger: a long grey stone with a line across the end of it. x, y the end that was broken; ang the way it points
  const FG = {};
  function a4Finger(q, x, y, ang, k = 1) { const A = Math.round(ang / 6) * 6; clbStamp(q, FG[A] = FG[A] || {}, 'f' + A, [-64, -64, 64, 64], () => { const R = STONE(), u = castAt({ x: 0, y: 0 }, A); prPart(); prCap(u(0), u(20), 10, 9.4, R); prPart(); prCap(u(19), u(38), 9.4, 8.6, R); prPart(); prCap(u(37), u(50), 8.6, 7.4, R); prPart(); prPoly([u(46, -5.6), u(57, -4), u(57, 4), u(46, 5.6)], clbRamp(['#6a7078', '#a0a6a6', '#ccd0c8', '#e8eae0', '#ffffff']), 0.6); for (const d of [19, 37]) prLine(u(d, -8), u(d, 8), R.d, true); prLine(u(-3, -7), u(4, 6), R.d, true); }, x, y, { rim: '#ffe8b8', alpha: k }); }
  // Keep the same hand and the same contact point when we return to the pier.
  A4S.brace = (q, cache, reach) => {
    if (reach<=0) return;
    const p=gntPose('gnPoint');
    gntDraw(q, cache, p, 367-236+65*(1-reach), 210-246-238*(1-reach));
  };
  // sea water, from the line Y down to the edge of the planks, and what shows on it
  function a4Water(q, t, Y, x0, x1) {
    const B = 212, C = ['#dff6ee', '#7cc0b8', '#3c8088', '#2a6474', '#1f4e62', '#183e54', '#133248']; if (Y >= B || x1 <= x0) return; x0 = Math.round(x0); x1 = Math.round(x1);
    for (let y = Math.round(Y); y < B; y++) { const d = y - Y, c = d < 1 ? 0 : d < 2 ? 1 : 2 + Math.min(4, Math.floor(d / 6)); px(q, x0, y, x1 - x0, 1, C[c]); const n = 5 + Math.floor(d / 5); for (let i = 0; i < n; i++) { const w = 6 + 16 * hash2(i, y, 31) + d * 0.3, X = ((hash2(i, y, 33) * (AW + 80) + t * (6 + d * 0.6) * (hash2(y, 2, 35) < 0.5 ? 1 : -1)) % (AW + 80) + AW + 80) % (AW + 80) - 40, a = Math.max(x0, X), b = Math.min(x1, X + w); if (b > a && Math.sin(t * 1.6 + i * 3 + y) > -0.2) px(q, a, y, b - a, 1, C[Math.max(1, c - 1 - (i % 5 === 0 ? 1 : 0))]); } }
  }
  scene('a4Sea', {
    noBlade: true,
    FIELD: 'pierface', OTHERS: ['sister', 'harbourmaster', 'stranger'], FROM: 'stand', FIRST: 2.2, FOCUS: 400, Z: 1.6, TAIL: 5.5, AT: { harbourmaster: [408, 290], hero: [292, 292], sister: [330, 278], mage: [240, 306], duelist: [228, 264], archer: [262, 278], healer: [190, 296], stranger: [212, 268] },
    WAIT: { arms: 1.4, stop: 0.4, listen: 0.5 },
    before() { for (const f of ['woundin', 'pierface']) if (!Stage.cache[f]) Stage.warmOne(f); this.L = {}; this.R = {}; },
    // the two places: out on the pier, and down in the wound for his two lines
    cut(t) { return t > this.sAt('swords', -0.5) && t < this.eAt('brace', 0.35); },
    // The hero rig bypasses place(). Keep him off the wound stage as well.
    heroSprite(t) {
      if (!this.cut(t)) return A4Base.heroSprite.call(this, t);
      this.P.hero = this.place('hero', t);
      return null;
    },
    cutaways(t) {
      this.blendShot(t, this.sAt('swords', -0.5), 0.24);
      this.blendShot(t, this.eAt('brace', 0.35), 0.28);
    },
    place(k, t) { const C = this.where(k, t), c = this.cut(t); if (k === 'stranger' ? !c : c) C.a = 0; if (k === 'archer') { const h = this.li('hey') >= 0 ? hop(t - this.sAt('hey', 0.05), 7, 2) : 0; C.lift = h; } if (k === 'sister') C.lift = hop(t - this.sAt('arms'), 8, 3); return C; },
    face(k, t) {
      if (k === 'harbourmaster' || k === 'stranger') return -1;
      if (k === 'sister' && t >= this.sAt('sail', -0.25)) return -1;
      if (k === 'hero' && t >= this.sAt('played') && this.here('duelist')) return -1;
      return null;
    },
    ways() { const e = this.sAt('water', -0.2); return { hero: [[e, 292, 292], [e + 1.2, 330, 276]], sister: [[e, 330, 278], [e + 0.7, 362, 270]], archer: [[this.sAt('hey', -0.9), 262, 278], [this.sAt('hey', -0.1), 366, 268], [e, 366, 268], [e + 1.4, 300, 268]], mage: [[e + 0.2, 240, 306], [e + 1.8, 270, 284]] }; },
    acts() { const D = this; return { harbourmaster: [[0, 'flKnee', 0], [this.sAt('tell', -0.3), 'flKnee', 0], [this.sAt('tell', 0.8), 'flUp', 0.5], [this.sAt('years'), 'flTell', 0.4], [this.eAt('years'), 'flLook', 0.4], [this.sAt('arms', -0.7), 'sgHaul', 0.28], [this.sAt('shut'), 'flLook', 0.46], [this.sAt('listen'), 'idle', 0.3], [this.sAt('float', -0.4), 'flLook', 0.5], [this.sAt('dark'), 'flTell', 0.4], [this.eAt('dark'), 'flLook', 0.5]], sister: [[0, 'idle', 0], [this.sAt('arms'), 'hopA', 0.12], [this.sAt('arms', 1.3), 'idle', 0.3], [this.sAt('sail'), 'bounce', 0.15], [this.eAt('sail'), 'idle', 0.3], [this.sAt('do'), 'hopA', 0.12], [this.sAt('do', 0.5), 'up', 0.2]], stranger: [[0, Object.assign({}, KS_POSES.idle, { rHx: 12, rHy: -52, lHx: 14, lHy: -44, sa: -30, lean: 7, tip: -4, lg: 1 }), 0]] }; void D; },
    touch(p, k, t) {
      if (k === 'duelist') carryRapier(p);
      if (k === 'stranger' && this.cut(t)) { p.lean += 1.2 * Math.sin(t * 40); p.tip += 1.5 * Math.sin(t * 33); }
    },
    hands: { stone: ['archer', { rEx: 8, rEy: -27, rHx: 18, rHy: -29 }] },
    times2() { const b = this.sAt('back'); return { up: this.sAt('arms', -1.3), over: this.sAt('arms', 0.9), boom: b - 2.7, ret: b - 2.2, on: b - 0.35, shut: this.sAt('shut', -0.7), stop: this.sAt('stop', -0.9), sea: this.sAt('water', -1.3), pull: this.eAt('do', 0.2) }; },
    // how much of the hole is still open: 1, down to a hand's width
    gap(t) { const T = this.times2(); return 1 - 0.86 * smooth(clamp((t - T.shut) / Math.max(0.5, T.stop - T.shut), 0, 1)); },
    shots() {
      const T = this.times2(), c0 = this.sAt('swords', -0.5), c1 = this.eAt('brace', 0.35), e = 0.002; return [[0, 330, 236, 1.45], [2, 340, 244, 1.6], [this.sAt('hey', -0.4), 340, 244, 1.6], [this.sAt('hey', 0.5), 372, 196, 1.35], [T.up, 384, 180, 1.3], [T.over, 360, 170, 1.15], [T.boom, 340, 176, 1.12], [T.ret + 0.4, 368, 172, 1.25], [T.on, 372, 160, 1.5], [this.eAt('back', 0.2), 372, 164, 1.45], [T.shut, 380, 184, 1.4], [T.stop, 400, 200, 1.75], [c0 - e, 400, 202, 1.8],
        // Start with the swords, then follow the lantern down to his face.
        [c0, 215, 173, 1.25], [c0 + 2.3, 212, 195, 1.5], [c1 - e, 206, 208, 1.7],
        [c1, 350, 236, 1.6], [this.sAt('listen', 0.4), 352, 230, 1.6], [T.sea, 356, 214, 1.4], [T.sea + 2.4, 340, 190, 1.15], [this.eAt('water', 0.4), 340, 196, 1.2], [this.sAt('so', -0.2), 350, 222, 1.4], [this.sAt('dark'), 380, 222, 1.45], [this.sAt('sail', -0.3), 340, 232, 1.6], [T.pull, 336, 230, 1.5], [T.pull + 4.4, 320, 180, 1.02], [this.len + 9, 320, 180, 1.02]];
    },
    // the picture: which place, and his eyes (wide when it fits; looking at what he's doing before that)
    render(ctx, t) { const c = this.cut(t), T = this.times2(); this.FIELD = c ? 'woundin' : 'pierface'; this.FOCUS = c ? 190 : 400; const e0 = window.PIR_EYES; if (!c && ((t > T.up && t < T.over) || (t > T.on && t < T.on + 3))) window.PIR_EYES = 1; try { A4Base.render.call(this, ctx, t); } finally { window.PIR_EYES = e0; } },
    under(q, t) {
      const T = this.times2(); if (this.cut(t)) { this.inside(q, t); return; }
      // the light of the hole along the foot of him: a wide band of it, then a thread
      const g = this.gap(t); { const h = 46 * g, s0 = q.globalAlpha; for (let i = 0; i < 5; i++) { q.globalAlpha = 0.1 + 0.04 * i; q.fillStyle = ['#ffe090', '#ffe8a8', '#fff0c0', '#fff6d8', '#ffffff'][i]; const H = h * (1 - i * 0.18); q.beginPath(); q.moveTo(206, 206); q.quadraticCurveTo(420, 206 - H * 2, 660, 206); q.fill(); } q.globalAlpha = s0; if (g < 0.99) { px(q, 214, 204, 430, 1, '#ffffff'); if (t > T.stop - 0.05 && t < T.sea + 3) for (let i = 0; i < 7; i++) { const x = 262 + i * 48, f = t - T.stop, fl = f < 0.5 ? 1 : 0.5 + 0.3 * Math.sin(t * 20 + i * 2); q.globalAlpha = fl; px(q, x - 1, 204 - 9 * fl, 3, 10, '#bfe4ff'); px(q, x, 204 - 14 * fl, 1, 15, '#ffffff'); } q.globalAlpha = 1; } }
      this.sea(q, t, T);
      this.big(q, t, T);
      const held = this.up(t,this.sAt('catch',-0.28),1.15);
      A4S.brace(q,this.R,held);
    },
    // his hands. The right comes up out of the light first; then both of them are over the town; then they're back, with a finger in one of them
    big(q, t, T) {
      if (t < T.up || t > T.shut + 1.2) return; const R0 = gntPose('gnHold'), R1 = gntPose('gnOpen');
      if (t < T.ret) { const u = clamp((t - T.up) / 1.3, 0, 1), k = 1 - Math.pow(1 - u, 2.4), v = Math.max(0, t - T.over), a = smooth(clamp(v / 1.1, 0, 1)), flex = smooth(clamp((t - T.up - 1.2) / 0.5, 0, 1)) * (0.6 + 0.4 * Math.sin((t - T.up) * 6)), p = gntMix(R0, R1, flex), x = -60 - 330 * a, y = 240 * (1 - k) - 250 * a - 3 * Math.sin(t * 9) * (1 - a);
        if (a < 1) { q.save(); if (k < 0.98) { q.beginPath(); q.rect(-20, -60, AW + 40, 266); q.clip(); } gntDraw(q, this.R, p, x, y); q.restore(); }
        // light running off it, back down into the hole
        for (let i = 0; i < 40; i++) { const H = j => hash2(i, j, 1401), s = (t - T.up - 0.3 - H(1) * 1.6); if (s < 0 || s > 0.8) continue; q.globalAlpha = 1 - s / 0.8; px(q, 390 + 190 * H(2) + x + 60, 150 + 40 * H(3) + 200 * s * s, 2, 4, i % 3 ? '#ffe8a0' : '#ffffff'); } q.globalAlpha = 1;
        // its shadow going over everybody
        const s = clamp((v - 0.15) / 1.3, 0, 1); if (s > 0 && s < 1) { q.globalAlpha = 0.34 * Math.sin(Math.PI * s); q.fillStyle = '#0a1024'; q.beginPath(); q.ellipse(560 - 620 * s, 290, 190, 54, 0, 0, TAU); q.fill(); q.globalAlpha = 1; } return; }
      // back again: the left hand down from above with its stump, the right bringing the finger to it
      const b = smooth(clamp((t - T.ret) / 1.1, 0, 1)), o = smooth(clamp((t - T.shut) / 0.9, 0, 1)), on = t >= T.on, w = on ? Math.max(0, 1 - (t - T.on - 0.5) / 2.2) : 0, wig = on && t > T.on + 0.5 ? Math.sin((t - T.on) * 11) * w : 0;
      const Lp = Object.assign({}, HND_P.L.idle); for (let i = 0; i < 4; i++) Lp['y' + i] += 7 * wig * (i % 2 ? 1 : -1); const lx = -40, ly = -210 * (1 - b) - 230 * o + (on ? 5 * Math.exp(-(t - T.on) * 7) * Math.cos((t - T.on) * 30) : 0), S = HND_SPEC.L;
      const G = hndRig(Lp, S), f = G.F[3], A = f[0], B = f[Math.min(1, f.length - 1)], hx = HND_AT.L[0] + lx + B[0], hy = HND_AT.L[1] + ly + B[1], an = Math.atan2(B[1] - A[1], B[0] - A[0]) / D2R; const LL = Object.assign({}, Lp, { ex: Lp.ex - Math.min(0, lx), sx0: Lp.sx0 - lx, sx1: Lp.sx1 - lx, sy0: Lp.sy0 - ly, sy1: Lp.sy1 - ly }); hndDraw(LL, this.L, q, S); const lt = Light.at(420); sprDraw(q, this.L, Math.round(HND_AT.L[0] + lx), Math.round(HND_AT.L[1] + ly), { shade: lt.shade, rimL: lt.rimL, rimR: lt.rimR });
      const j = smooth(clamp((t - T.ret - 0.9) / (T.on - T.ret - 0.9), 0, 1)), px0 = 60 * (1 - j * j), py0 = 34 * (1 - j * j), turn = 30 * (1 - j); const fx = hx + px0, fy = hy + py0, bend = on ? 12 * wig : 0;
      a4Finger(q, fx, fy, an + turn + bend); if (!on || t < T.on + 0.35) { const back = on ? (t - T.on) / 0.35 : 0, u = castAt({ x: fx, y: fy }, an + turn), m = u(44), p = gntPose('gnPoint'); gntDraw(q, this.R, p, m.x - (HND_AT.R[0] + p.x0) + 200 * smooth(back) + 260 * (1 - b), m.y - (HND_AT.R[1] + p.y0) + 40 * smooth(back)); }
      if (on && t < T.on + 0.5) { const z = (t - T.on) / 0.5; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.2, r = 12 + 60 * Math.sqrt(z) * (0.6 + 0.4 * hash2(i, 1, 9)); q.globalAlpha = 1 - z; px(q, hx + Math.cos(a) * r, hy + Math.sin(a) * r, 3, 3, i % 3 ? '#ffe8a0' : '#ffffff'); } q.globalAlpha = 1; }
    },
    // down inside: the way out, a hand's width across, and seven swords holding it there
    inside(q, t) {
      const c0 = this.sAt('swords', -0.5), s = t - c0, j = 0.8 * Math.sin(t * 38); for (let y = 40; y < 168; y++) { const u = (y - 40) / 128, w = 17 * Math.sin(Math.PI * u) * 0.9; const cr = 0.42 + 0.05 * Math.sin(y * 0.4 + t * 3); px(q, 150 - w - 3 + j * 0.4, y, w * (1 - cr) + 3, 1, y % 5 ? '#4a3468' : '#64487e'); px(q, 150 + w * cr + j * 0.4, y, w * (1 - cr) + 3, 1, y % 5 ? '#4a3468' : '#64487e'); px(q, 150 - w * cr + j * 0.4, y, 1, 1, '#ffd890'); px(q, 150 + w * cr + j * 0.4, y, 1, 1, '#ffd890'); }
      CSW_IDS.slice(0, 7).forEach((id, i) => { const y = 62 + i * 15, d = i % 2 ? 1 : -1, X = 150 - d * 15 + j * d; cswDraw(q, id, X, y, d > 0 ? 0 : 180, 'lit', t + i * 0.3); lamp2(q, 150, y, 9 + 2 * Math.sin(t * 13 + i), 0.55); });
      for (let i = 0; i < 30; i++) { const H = k => hash2(i, k, 1501), z = (t * (1.1 + H(1)) + H(2)) % 1; q.globalAlpha = 1 - z; px(q, 150 + (H(3) - 0.5) * 70 * z, 60 + 100 * H(4) + 40 * z * z, 1, 2, i % 2 ? '#dff2ff' : '#ffffff'); } q.globalAlpha = 1;
    },
    // the water: a white front from the right that runs the whole length of the picture; then it comes up, and everything that was lying down gets up
    sea(q, t, T) {
      const s = t - T.sea; if (s < 0) return; const run = smooth(clamp(s / 2.1, 0, 1)), X = AW + 40 - (AW + 120) * run, lv = 206 - 6 * clamp(s / 0.8, 0, 1) - 25 * smooth(clamp((s - 1.4) / 4.5, 0, 1)) + 1.2 * Math.sin(t * 1.3);
      hbmFleet(q, 0, smooth(clamp((s - 2.0) / 4.5, 0, 1)), t);
      a4Water(q, t, lv, X, AW + 8);
      if (run < 1) { for (let i = 0; i < 90; i++) { const H = j => hash2(i, j, 1601), z = (t * (1.6 + H(1)) + H(2)) % 1, h = 26 + 30 * H(3); q.globalAlpha = 0.95 * (1 - z); px(q, X - 6 + 46 * H(4) - 16 * z, 206 - h * Math.sin(Math.PI * Math.min(1, z * 1.1)) * (1 - H(4) * 0.6), 2 + 3 * H(5), 2, i % 4 ? '#f4fffb' : '#a8dcd4'); } q.globalAlpha = 1; for (let y = lv - 12; y < 206; y++) px(q, X - 4 + 5 * Math.sin(y * 0.5 + t * 12), y, 16, 1, '#e8faf4'); }
      // the boats: on their sides, then lifting, then upright, each one with its lamp
      const BO = [[70, 0, 20, 2.6], [250, 2, 170, 3.3], [560, 1, 200, 2.0], [330, 1, 12, 4.4], [604, 0, 160, 3.6]]; this.B = this.B || BO.map(() => ({})); q.save(); q.beginPath(); q.rect(-20, -60, AW + 40, 272); q.clip(); BO.forEach(([x, c, yaw, d], i) => { const k = clamp((s - d) / 1.8, 0, 1), e = 1 - Math.pow(1 - k, 2); if (k <= 0) return; const y = 226 - (226 - lv - 7) * e, b = Math.sin(t * 1.5 + i * 2), ov = 14 * Math.exp(-(s - d) * 1.1) * Math.sin((s - d) * 5); hbmBoatOn(q, this.B[i], c, x + 6 * Math.sin(t * 0.4 + i), y + 1.5 * b, 0, yaw, 0, 50 * (1 - e) + ov + 4 * b, { shade: 0 }); const L = clamp((s - d - 1.8 - i * 0.25) / 0.4, 0, 1); if (L > 0) { lamp(q, x + 6 * Math.sin(t * 0.4 + i), y - 20 + 1.5 * b, 20 * L, t + i); px(q, x + 6 * Math.sin(t * 0.4 + i) - 1, y - 21 + 1.5 * b, 3, 4, '#fff0b8'); px(q, x + 6 * Math.sin(t * 0.4 + i), y - 17 + 1.5 * b, 1, 9, '#4a3a34'); for (let j = 0; j < 7; j++) { q.globalAlpha = 0.5 * L; px(q, x - 3 + 4 * Math.sin(t * 3 + j), y + 6 + j * 2, 7, 1, '#ffd880'); } q.globalAlpha = 1; } }); q.restore();
      // the rail and the lamp posts are in front of it: put back from the painting
      const bg = Stage.bg, M = Stage.M, cp = (x, y, w, h) => q.drawImage(bg, x + M, y + M, w, h, x, y, w, h); if (X < 208) { for (const x of [2, 98, 194]) cp(x, 168, 13, 40); cp(0, 175, 206, 3); cp(0, 189, 206, 3); cp(60, 186, 26, 22); for (const x of [45, 167]) cp(x, 80, 3, 128); cp(0, 204, 210, 4); }
    },
    glows() { return []; },
    cuesOf() { const T = this.times2(); return [['up', T.up, 'hbmRumble'], ['up2', T.up + 0.9, 'hvCreak'], ['over', T.over, 'hbmRumble'], ['boom', T.boom, 'edgHeavy'], ['boom2', T.boom + 0.05, 'hbmRumble'], ['on', T.on, 'edgHeavy'], ['on2', T.on + 0.04, 'hvHold'], ['shut', T.shut, 'hvCreak'], ['shut2', T.shut + 0.4, 'hbmRumble'], ['stop', T.stop, 'hvHold'], ['cold', this.sAt('swords', -0.5), 'hvHold'], ['sea', T.sea - 0.6, 'hbmRumble'], ['sea2', T.sea + 0.2, 'pltIn'], ['sea3', T.sea + 1.4, 'pltIn'], ['horn', T.sea + 4.2, 'hbmHorn'], ['bell', T.pull + 1.4, 'pltBell']]; },
  });
  Object.assign(A4S, { px, hop, lamp, water: a4Water, finger: a4Finger });          // (area 5's scenes draw with these too)
  function lamp2(q, x, y, r, a) { const s0 = q.globalAlpha; for (let i = 3; i > 0; i--) { q.globalAlpha = s0 * a * 0.2 * i; q.fillStyle = '#cfeaff'; q.beginPath(); q.arc(x, y, r * (1.3 - i * 0.28), 0, TAU); q.fill(); } q.globalAlpha = s0; }
}

// ================================================================ when they play (each once a save, 'cut.' + id in Bank.story)
if (typeof Run !== 'undefined' && typeof ACTS !== 'undefined' && ACTS[10] && !Run.start.area4 && Object.keys(A4_SCENES).length) {
  // round the bosses (js/run.js plays these)
  for (const [n, a, b] of [[10, 'a4Early', 'a4Lamp'], [11, 'a4Dinner', 'a4Chairs'], [12, 'a4List', 'a4Sea']]) for (const E of ACTS[n].enc.boss) if (['pilot', 'host', 'harbourmaster'].includes(E.kinds[0])) { E.beforeCut = a; E.afterCut = b; }
  const seen = id => !!Bank.story['cut.' + id], mark = id => { Bank.story['cut.' + id] = true; Bank.save(); };
  // setting out for area 4 the first time: the top of the mountain, then the bottom of the sea
  const st0 = Run.start;
  Run.start = function (...a) {
    if (typeof Ember === 'undefined' || typeof App === 'undefined' || App.area !== 4 || seen('a4Up')) return st0.apply(this, a);
    const es0 = Ember.start;
    Ember.start = function (then) { Ember.start = es0; const s = Run.s; if (!s || s.act !== 10) return es0.call(this, then); mark('a4Up'); Cutscene.play('a4Ask', () => Cutscene.play('a4Up', () => { Bank.story.campActRin = true; Bank.save(); then(); })); };
    try { return st0.apply(this, a); } finally { Ember.start = es0; }
  };
  Run.start.area4 = true;
  // the town the first time, the pier the first time, and the first fire of each act
  const OPEN = { 11: 'a4Doors', 12: 'a4Back' }, FIRE = { 10: 'a4Bread', 11: 'a4Laid', 12: 'a4Edge' }, en0 = Run.enter;
  Run.enter = function (n) {
    const s = this.s, id = s && n && (OPEN[s.act] && !seen(OPEN[s.act]) ? OPEN[s.act] : n.type === 'rest' && !s.actCamp && FIRE[s.act] && !seen(FIRE[s.act]) ? FIRE[s.act] : null);
    if (!id) return en0.apply(this, arguments);
    mark(id); const quiet = n.type === 'rest' && id === FIRE[s.act] && typeof CampTalk !== 'undefined' ? CampTalk : null;
    Cutscene.play(id, () => { App.screen = 'run'; const ar = quiet && quiet.arrive; if (quiet) quiet.arrive = () => {}; try { en0.call(this, n); } finally { if (quiet) quiet.arrive = ar; } });
  };
}
