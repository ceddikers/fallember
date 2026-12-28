'use strict';
// Area 6. Keep the oarsman\'s evidence on the main path even on a Gate start.
// The button and the gatepost also have to work on a later-act start.
const A6_LINES = {
  a6Fleet: a5Write((say, h, one) => {
    const watch = one('archer','mage','duelist') || 'hero', c = one('healer','mage') || 'hero';
    say('front', watch, 'neutral', 'I can still see him. A little to the left.');
    say('oars', 'sister', 'worried', 'Can you hear that? Stop rowing a second.');
    say('one', 'rival', 'quiet', 'I stopped a while ago.', { hold: 1.3 });
    say('all', watch, 'surprised', 'Look behind us!', { react:'notice', friends: { hero: 'look', mage: 'lean' } });
    say('boats', 'keeper', 'surprised', "That's the whole harbour. Eleven hundred boats!", { pre: 1.1 });
    say('room', 'harbourmaster', 'x', 'Move over.');
    say('sit', 'keeper', 'surprised', Bank.story.a5Yellow ? "Oh. You do wear a yellow coat." : 'Oh. Hello.', { pre: 0.65, hold: 0.8 });
    say('together', 'harbourmaster', 'x', "Well, take an oar. I'm not doing both.");
    if (typeof Bank === 'undefined' || !Bank.story['cut.a5Hum']) {
      say('dry', 'keeper', 'neutral', "If you get close enough, listen. My lamp hums when it\'s cold.");
      say('hum', c, 'worried', "Two notes? Down and back up?");
      say('recognise', 'keeper', 'surprised', 'You know it?');
      say('abbey', c, 'worried', "That\'s the lantern at the Abbey.", { hold: 0.8 });
    }
    say('ease', 'oarsman', 'x', "Easy there! I can't row that fast anymore.");
    const spoke = Bank.story.a5Watch?.listener || c;
    const knows = Bank.story['cut.a5Cough'] && h(spoke);
    const promised = knows && spoke === 'healer' && h('archer') &&
      (Bank.story.a5Watch?.pair ?? Bank.story['cut.a5Hum']);
    if (knows) {
      if (promised) {
        say('along','archer','neutral',"That's him, isn't it? The one you sat with.", { friends:{healer:'look'} });
        say('coatAgain','healer','worried',"You were telling me about a woman in a blue coat. I'm sorry I stopped you.");
      }
      say('button', 'oarsman', 'x', promised ? "That's all right, love. I found her button." : "Remember that lady with the cough? Blue coat, gave me a button? I found it.");
      say('why', spoke, 'worried', "Can I see it?");
      say('passage', 'oarsman', 'x', "Keep it. That was her husband just went past, wasn't it?");
      say('land', 'sister', 'worried', "How did you know?");
      say('yes', 'oarsman', 'x', "She told me to look out for a man with his collar up round his ears, even in summer.", { hold: 0.65 });
    } else {
      say('coat', 'oarsman','x', "That old fellow up ahead. Did he ever find his wife?");
      say('lady', c, 'worried', "You knew her?");
      say('remember', 'oarsman','x', "Long blue coat? She sat right where you're sitting.");
      say('button', 'oarsman', 'x', "Here. She paid me with this.");
      say('why', c, 'worried', 'A button? You took her across?');
      say('passage', 'oarsman', 'x', "Last fare I ever took. Night before we lost the light. Coughed the whole way over.");
      say('land', 'sister', 'worried', 'Did she make it?');
      say('yes', 'oarsman', 'x', "Walked right up the beach. Didn't cough once. Asked if her husband could follow her.");
    }
    if (h('healer')) {
      say('cuff', 'healer', 'worried', "I sewed this on for her. I didn't have any blue thread.", { pre: 0.9, friends: { archer: 'look' } });
      say('wife', 'healer', 'sad', "He still thinks she's in that lamp. How am I going to tell him?", { hold: 0.85 });
      if (h('archer')) {
        if (promised) {
          say('offer','archer','neutral',"Start with the button.");
          say('with','healer','worried',"What if I can't get the words out?");
          say('course','archer','neutral',"Then squeeze my hand. I'll take over.", { friends:{healer:'breath'}, hold:0.7 });
        } else {
          say('offer', 'archer', 'worried', "Want me to do it?");
          say('with', 'healer', 'sad', "No. Tess, would you come with me, though?");
          say('course', 'archer', 'neutral', "Course I will.", { friends:{healer:'breath'}, hold:0.7 });
        }
      }
    } else {
      say('cuff', c, 'worried', "There's still a bit of white thread on it.", { pre: 0.9 });
      say('wife', 'hero', 'worried', "He thinks she's in that lamp. We've got to catch him.", { hold: 0.85 });
    }
  }),
  a6Blanket: a5Write((say,h,one) => {
    const w = one('archer','mage') || 'hero';
    say('tug','sister','teasing', "Every time you turn over, I lose the blanket.");
    say('edge','rival','quiet', "Sorry. Here, tuck it under your feet.");
    say('fold','rival','serious', "The trick is, everybody rolls over at the same time.");
    say('how',w,'neutral', "How do we know when?");
    say('call','rival','grin', "I'll call it.");
    say('sleep','sister','teasing', "How? You'll be asleep.", { friends:{ hero:'soft' } });
    say('think','rival','quiet', '...Right.', { hold: 0.6, react:'sweat' });
    if (h('duelist')) {
      say('turn','duelist','bored', 'Turn.', { pre: 0.55, friends:{ hero:'look', archer:'look' } });
      say('awake',w,'surprised', "Simon? I thought you were asleep.");
      say('was','duelist','bored', 'I was.');
    }
    say('give','rival','quiet', 'Here. Have my end.', { pre: 0.85 });
    say('warm','sister','quiet', "I'm warm enough. It's just my feet sticking out.");
    say('why','rival','quiet', "Does that bother you?");
    say('tuck','sister','happy', "I like being tucked in.", { friends:{ hero:'soft' }, hold:0.65 });
    say('itch','rival','grin', 'Well, lift your feet, then.');
  }),
  a6Chips: a5Write((say,h,one) => {
    const judge = one('duelist','mage') || 'rival';
    say('bag','sister','teasing', 'You said we\'d split them.');
    say('share','hero','neutral', 'We did. You had twelve. I had twelve.');
    say('long','sister','determined', 'Stand yours up next to mine.');
    say('pick','hero','neutral', "Which one?");
    say('hide','sister','teasing', "The one you're hiding under your thumb.", { friends:{ hero:'duck' } });
    say('judge',judge,judge==='rival'?'serious':'neutral', "She's right. That's a very long chip.");
    if (h('duelist')) {
      say('help','hero','deadpan', "Simon. Whose side are you on?", { react:'sweat' });
      say('half','duelist','neutral', "How much of it would I get?", { friends:{ sister:'laugh', archer:'laugh' } });
    }
    say('break','hero','deadpan', 'There. Two short ones.', { friends:{ archer:'laugh', healer:'soft' } });
    say('more','sister','laugh', 'So now you\'ve got thirteen.', { hold: 0.5 });
    say('side','hero','half', "Here. Have the crispy end.");
    say('end','sister','happy', "Now I've got thirteen.");
    say('usual','hero','half', "I know. Eat it before I change my mind.", { friends:{ mage:'soft', duelist:'laugh' } });
  }),
  a6Sandbar: a5Write((say,h,one) => {
    const c = one('healer','mage') || 'hero', w = one('archer','duelist','mage') || 'hero';
    say('there', w, 'worried', "He's run aground. He's standing in the water!");
    say('morning', 'strangerlast','smile', 'Good morning. Have you got room for two?', { pre: 0.8, friends: { healer:'bow' } });
    say('hand', c, 'worried', 'Here. Give me your hand.');
    say('both', 'strangerlast','concerned', "I need both. I\'m afraid I\'ll drop her.");
    say('lean', c, 'neutral', "All right. Lean on me, then. I\'ve got you.", { hold: 1.15 });
    say('speak', c, 'worried', "There's something I need to tell you about your wife.");
    say('sleep', 'sister','quiet', "He's asleep.", { pre: 1.1 });
    if (h('archer') && h('healer')) {
      say('arm','archer','worried', "Here, I'll take him. You're shaking.");
      say('let','healer','sad', "I know. Let him stay here a minute.", { hold: 1.1 });
    } else say('let', c, 'sad', "Just give him a minute.", { hold: 1.1 });
    say('back', w, 'worried', 'What happened to the boats at the back?', { friends:{ mage:'look', hero:'look' } });
    say('dark', 'rival','serious', "They\'re still there. Their lights are going out. Ours is next.");
    say('stop', 'hester','x', 'Turn round while you can still see one another.', { pre: 1.1 });
    say('lost', 'hero','worried', "They\'ll hit the sandbar! Put the lights back on!");
    say('saw', 'hester','x', "I\'ve been over that hill. I had to crawl back down it. Please don\'t make them go.");
    say('ask', 'sister','worried', 'Were you on your own?');
    say('answer', 'hester','x', 'Yes.', { pre: 0.8 });
    say('like', 'sister','quiet', "I don't much want to go up there on my own either. Will you come with me?", { pre:0.5 });
    say('refuse', 'hester','x', "Oh, no. No, I can't. Get back in the boat.", { friends:{ hero:'lean' }, pre:0.65 });
    say('push', 'hero','determined', 'Get your hand off her!');
  }),
  a6Still: a5Write((say,h,one) => {
    const w = one('archer','mage') || 'hero';
    say('wake', 'sister','worried', "Hester? Can you hear me?");
    say('breath', one('healer') || 'rival',h('healer')?'neutral':'quiet', "She's breathing. Help me get her in the boat.");
    say('sand', w,'worried', "The water\'s going out. We\'ll be stuck here till it comes back.");
    say('gunnar', 'sister','determined', "Wait! If you hit that wave you'll split the boats in half!");
    say('hold', w, 'worried', 'Could you hold it there? Just for five minutes?', { pre: 0.5 });
    say('still', 'rival','quiet', "Look. You can see the whole sky in it.", { pre: 1.85, hold: 1.1 });
    say('toy', w, 'neutral', "There's a little boat down there in the sand. Is it yours?");
    if (h('duelist')) {
      say('careful','duelist','worried', "Careful. There's a name on it, but the paint's coming off.");
      say('say','duelist','neutral', "Gunn... Is there more round the other side?", { pre: 0.6 });
    } else say('say', w, 'worried', "It says 'Gunn' on the side. Am I reading it right?", { pre: 0.6 });
    say('mine', 'gunnar','x', "Gunnar. My boy painted it for me. He ran out of room.", { pre: 1.1, hold: 1.25 });
    say('keep', one('duelist') || w, 'neutral', "I'll keep it dry for you.");
    say('last', 'sister','happy', 'That\'s the last one. You can let go now.', { pre: 1.45 });
    say('eleven', w, 'neutral', 'That was eleven minutes, Gunnar. Thank you.', { hold: 0.85 });
  }),
  a6Beach: a5Write((say,h,one) => {
    const c = one('healer','mage') || 'hero';
    say('race', 'sister','happy','Come on! Shoes off!');
    say('what','sister','teasing', "What are you waiting for?", { pre: 1.4 });
    say('cold', 'hero','worried', "I can't feel my toes. How are you still in there?", { hold: 0.45 });
    say('raceback','sister','laugh', "I can't feel mine either! Quick, where are my shoes?");
    say('pile','hero','neutral', "I put them with mine. Under that coat.");
    say('coat', c, 'surprised', "Wait. Isn't that his coat?", { react:'notice' });
    say('gone', 'rival','quiet', "He was asleep under it a minute ago.", { friends:{ healer:'look' } });
    say('when',c,'worried', "Where is he?");
    say('left','rival','quiet', "I don't know. I only went to get him something to eat.", { friends:{ hero:'look' } });
    say('prints', 'hero','neutral', 'There. Those are his boot prints. They go right up to the gate.');
  }),
  a6Gate: a5Write((say,h,one) => {
    const c = one('healer','mage') || 'hero';
    say('trail', c,'worried', 'His footprints go straight through.');
    say('rule', 'gateyew','x', "He said he\'d be back in a minute. Lent him my key and everything.");
    say('names', 'sister','surprised', "Are those names? All the way up the post?");
    say('blue', c,'worried', 'I\'m looking for a lady in a long blue coat. Nine years ago.');
    say('higher', 'gateyew','x', 'Higher. Just above my head.');
    say('up', 'rival','grin', h('healer') ? 'Here. Step on my knee.' : 'Third line from the top. See it?');
    say('read', c,'neutral', 'One to follow.', { pre: 0.8 });
    say('who', 'gateyew','x', "Her husband. She made me cut it in twice as deep so it wouldn\'t wear away.", { hold: 0.8 });
    if (h('duelist')) {
      const friend = one('archer','mage') || 'hero';
      say('look', 'duelist','worried', "Hang on. That's my name.", { react:'notice', friends:{ archer:'look' } });
      say('date', 'duelist','worried', "And there's yours. We've all got the same date.", { hold: 0.7 });
      say('year', friend,'surprised', 'What year?');
      say('didnt', 'duelist','flustered', "I didn't look. The day and the month were the same and I...", { friends:{ mage:'recoil', archer:'lean' } });
      say('readit',friend,'worried', "Do you want me to look?");
      say('dont','duelist','worried', "No. Come away from there, please.", { hold:0.55 });
      say('down', friend, 'neutral', "All right. I'm coming.", {friends:{duelist:'breath'}, hold:0.6});
    }
    say('today', 'gaterowan','x', h('duelist') ? "It isn't today. Go on home, the lot of you. Except the young lady there." : "Back you go. All of you except the young lady there.");
    say('open', 'gatethorn','x', "You can go on up, dear. We\'ve been expecting you.");
    say('okay', 'sister','quiet', 'Okay.', { hold: 1.3 });
    say('wrong', 'gatethorn','x', 'Something wrong?');
    say('with', 'sister','determined', "I'm waiting for my brother.", { friends:{ hero:'bow' } });
    say('edge', 'hero','worried', "We just need to get that lamp back. Can we go as far as the ridge?");
    say('no', 'gaterowan','x', "You know how many people promise they\'ll stop at the ridge?");
    say('count', 'gateyew','x', "Well, one. And he\'s still got my key.");
    say('try', 'hero','determined', "Then I'll bring that back too.");
    say('guard', 'gatethorn','x', 'Rowan. Stop them.', { hold: 0.8 });
  }),
  a6Pass: a5Write((say,h,one) => {
    say('limit','gaterowan','x', 'See where the grass stops?');
    say('yes','hero','neutral','Yeah.');
    say('walk','gaterowan','x',"Keep one foot in the grass and you can walk back down. Put both feet over and that\'s it.");
    if (h('mage')) {
      say('sleeve','hero','neutral', "Sophie, you can let go of my sleeve now.");
      say('already','mage','worried', "I know.");
      say('other','hero','worried', "Actually... hang on to it.", { pre:0.8, friends:{mage:'soft'}, hold:0.65 });
    }
    say('key','gateyew','x', "I'll hold this open. You'd better come back with my key.");
    say('why','sister','surprised','What changed your mind?');
    say('step','gatethorn','x', "You came back down the steps for your brother. In all the time I've been here, nobody's ever done that.", { hold: 0.85 });
  }),
  a6Camp: a5Write((say,h,one) => {
    const potato = Object.values(Bank.story.campConversations || {}).includes('badportrait');
    if (h('archer')) {
      say('top','sister','neutral',"Tess? When you get to the top of a hill, what do you do first?");
      say('map','archer','neutral','Usually wait for the others.');
      if (h('duelist')) {
        say('slow','duelist','neutral', "She means me.");
        say('company','archer','grin', "You stop to point things out. I like that.", { friends:{duelist:'soft'} });
      }
      say('alone','sister','neutral',"And if it\'s just you?");
      say('pick','archer','grin', 'Pick out the next place I want to go.', { friends:{ hero:'look' } });
      say('want','sister','happy',"Oh. I think I\'d like that.", { hold: 0.65 });
    }
    if (h('mage')) {
      say('book','sister','teasing', 'Sophie, you missed a bit. Right at the bottom.', {pre:1.1});
      say('line','mage','neutral', "I'm saving it. It's the last line on your page.");
      if (potato) {
        say('other','hero','surprised', "Wait. You've still got the potato?");
        say('boots','mage','happy', "Of course I have. Look at my little boots!", { friends:{hero:'soft'} });
        say('laugh','sister','laugh', "Did you do this one of him asleep?", { pre:0.45 });
        say('open','mage','giggle', "He was snoring so loud I couldn't sleep.");
      } else {
        say('other','hero','half', "You've drawn me asleep again.");
        say('other2','mage','giggle', "It's the only time you sit still.");
        say('laugh','sister','laugh', "Oh, that's exactly what he looks like!", { friends:{ hero:'duck', mage:'laugh' } });
      }
      say('before','sister','happy', "He used to fall asleep like that waiting for me to come home.");
      say('last','hero','worried', "I stayed up the night you didn't come home.", { pre: 1.0, hold: 0.85 });
      say('ask','mage','worried', "Do you want us to go?", { pre: 0.55 });
      say('stay','hero','worried', "No. Stay, Sophie.", { hold: 0.85 });
    }
    say('question','hero','worried', h('mage') ? "When you left that morning... did you know you weren't coming back?" : "The morning you went up the mountain... did you know you weren't coming back?", { pre: 1.0, friends:{ archer:'bow' } });
    say('apple','sister','quiet', "I took one apple up that mountain. One.", { pre: 0.75 });
    say('supper','sister','worried', "I thought I\'d be home for supper.", { hold: 1.0 });
    const signal = Object.values(Bank.story.c4Heard || {}).includes('nightSignal');
    say('wait','hero','worried', "I sat at the window till it got light.", { pre: 0.65 });
    say('remember','sister','quiet', "I could see our window. You kept putting your hand over the lamp.");
    say('signal','hero','worried', signal ? "Three times." : "Three for 'hurry home.'", {pre:0.45});
    say('answer','sister','quiet', signal ? "I thought you were eating my supper." : "I used to run the whole way when you did that.", {hold:0.85});
    say('turn','hero','worried', "Were you on your way down?");
    say('ledge','sister','quiet', "Yeah. I heard a man yelling on the ledge below me. His foot was stuck under a rock.");
    say('blade','sister','worried', "I used my sword to pry it up. I could feel the ground going under my boots.", { friends:{ healer:'bow', duelist:'bow' }, hold: 0.7 });
    say('man','hero','worried', "Did he get out?");
    say('clear','sister','quiet', "He did. He reached back for me.", {pre:0.4});
    say('fall','sister','quiet', "Then the ledge broke.", {pre:0.95, hold:1.3, friends:{hero:'bow'}});
    say('breathe','hero','worried','Were you scared?', { pre: 0.85 });
    say('terrified','sister','worried','Yeah.', { pre: 0.5, hold: 1.15 });
    say('sword','hero','worried', "I wish I'd been there.", {pre:0.75});
    say('home','sister','quiet', "When I woke up in the sword, I didn't know which way was home.", {pre:1.25});
    say('again','sister','quiet', "Then you did it again.", {pre:0.55});
    say('lamp','hero','surprised', "The lamp?", {pre:0.65});
    say('aim','sister','happy', "You showed me where to land.", {hold:1.45, friends:{hero:'breath'}});
    say('miss','sister','teasing', "I meant to land on the mat.", { pre: 0.6 });
    say('gate','hero','half', 'You missed.', { hold: 0.85 });
    say('mat','sister','happy','By how much?');
    say('little','hero','half','About a yard.', { friends:{ mage:'soft' }, hold:0.65 });
    say('packed','hero','neutral', typeof picked==='function' && picked('appleTin') ? "Still want the red one?" : "Here. I saved you an apple.", {pre:0.85});
    say('later','sister','quiet', "Keep it for me? I\'d like to take it with me tomorrow.");
    say('over','sister','determined', "I want to go over that hill, {hero}. I want to see what\'s there.", { pre: 1.1 });
    say('yes','hero','worried','Yeah.', { pre: 1.35 });
    say('okay','hero','half','Okay.', { hold: 1.3 });
    if (h('mage')) {
      say('pencil','sister','quiet', "Sophie? Can I borrow your pencil?", { pre: 1.25 });
      say('finish','mage','worried', "Do you want to write the last line?", { pre: 0.5 });
      say('draw','sister','happy', "No, I want to draw you.");
      say('me','mage','surprised', 'Me?');
      say('sit','sister','teasing', "{hero}, get in beside her.", { pre: 0.5 });
      say('closer','sister','happy', "A bit closer.", { pre: 0.95, friends:{ mage:'soft',hero:'soft' }, hold: 1.55 });
    }
  }),
  a6Knock: a5Write((say,h,one) => {
    const c = one('healer','mage') || 'hero';
    if (!Bank.story['cut.a6Gate']) say('post', c, 'worried', 'I found her name on the gatepost. She left room for him right underneath.', { hold: 0.65 });
    say('knock','strangerlast','asking', "Hello? I\'m sorry to bother you so early. I\'ve brought my wife.");
    say('hear','sister','surprised', 'Listen. Somebody\'s humming.', { hold: 1.5 });
    say('like','strangerlast','smile', "Sounds just like you, doesn't she?", { pre: 0.65 });
    say('there', c,'worried', "It's coming from over the hill.", { hold:0.55 });
    if (h('healer') && h('archer')) {
      say('tess','healer','worried', 'Tess...');
      say('beside','archer','neutral', "I'm here.", { friends:{ healer:'breath' }, hold:0.65 });
    }
    say('button',c,'sad', h('healer') ? "Do you remember this button? I sewed it on her coat with white thread." : "This button's from your wife's blue coat.", { friends:{ hero:'bow' } });
    say('wife',c,'sad',"She gave it to the man who rowed her across. She made it to the beach.", { hold: 0.7 });
    say('lamp',c,'sad',"The light you've been carrying... it's the one the Keeper lost.", {pre:0.5});
    say('tired','strangerlast','sad', h('healer') ? "Celestia, what are you doing up? You should be in bed." : "You've come a long way. You ought to get some sleep.", { pre: 1.0 });
    say('promise',c,'worried', h('healer') ? "You used to send me to bed when you wanted to cry." : "She asked them to keep you a place. It's right there on the gate.", { hold:0.8 });
    if (h('healer')) {
      say('wall','healer','sad',"I could hear you through the wall.", { pre:0.45, hold:0.75 });
      say('listen','healer','sad',"Please. Just listen to her.");
    }
    say('know','strangerlast','concerned', "I\'d know. I\'d know if it wasn\'t her.", { pre: 0.8, hold: 0.6 });
    say('put','hero','worried', 'Put the lamp down for a minute. You can pick it right back up.');
    say('no','strangerlast','firm', "No. You keep away from her.", { pre: 1.1, friends:{ healer:'bow', hero:'recoil' } });
  }),
  a6Cuff: a5Write((say,h,one) => {
    const c = one('healer','mage') || 'hero';
    say('caught', 'sister','surprised', 'Somebody caught it!', { hold: 1.1 });
    say('blue',c,'surprised','The sleeve. Look where the button ought to be.', { friends:{ hero:'lean' } });
    say('cough','strangerlast','concerned', "How's her cough?", { pre: 1.8, hold: 0.7 });
    say('gone',c,'sad', "Gone. He said she didn\'t cough once on the beach.", { hold: 1.4 });
    say('dear','strangerlast','closed', 'Oh, good.', { pre: 0.7 });
    say('give','strangerlast','asking', "You want me to take it back? Where?", { pre: 0.9 });
    say('sea','sister','neutral', "She\'s pointing at the boats.");
    say('wait','strangerlast','concerned', 'How long have they been out there?');
    say('years',one('archer','duelist','healer') || 'hero','worried','Nine years.');
    say('again','strangerlast','sad','All that time?', { pre:0.8 });
    say('me','strangerlast','sad',"I took their light. How did they get home?", { pre: 1.1, hold: 1.1 });
    say('place',c,'neutral',"They couldn't. Look, they're all out there. You can get them home now.", { pre:0.65 });
    say('room','strangerlast','asking',"If I stay a little longer, will they keep my place?", {pre:0.8});
    say('roomYes',c,'neutral',Bank.story['cut.a6Gate'] ? "She had them carve it twice as deep. It'll be there." : "Your wife left room for you on the gatepost. I saw it.", {hold:0.75});
    say('pocket','strangerlast','asking', "May I have that button? I'd like to take it with me.", { pre: 0.6 });
    say('hand',c,h('healer')?'smile':'neutral', "Here you are.", { hold:0.9 });
    say('key','strangerlast','neutral', "Would you give this key back to the man at the gate?");
    say('take','hero','neutral', Bank.story['cut.a6Gate'] ? "Yeah. I promised him I would." : "Yeah, I'll take it.");
    say('back','strangerlast','thankful', "Could you take me to the lighthouse? It's the Keeper's turn to go home.");
    say('show',c,h('healer')?'smile':'neutral', "Come on. I'll walk with you.", { hold:0.85 });
  }),
  a6Apple: a5Write((say,h,one) => {
    say('scarf','sister','happy', Object.values(Bank.story.c4Heard || {}).includes('crookedKnot') ? "Come here. I promised I'd do your scarf." : "Come here. Your scarf's come undone.");
    say('knot','hero','half', "Don\'t do it so tight this time.");
    say('steer','sister','teasing', "You still steer like an idiot, by the way.");
    say('round','hero','half', 'I knew where I was going.');
    say('know','sister','quiet', 'I know.', { pre: 0.7, hold: 1.15 });
    say('here','hero','neutral', 'Here. For the walk.', { hold: 0.7 });
    say('thanks','sister','quiet','Thanks.', { pre: 0.6, hold: 1.3 });
    say('call','sister','happy', '{hero}!', { pre: 2.1 });
    say('good','sister','laugh','This is a REALLY good apple!', { hold: 1.25 });
  }),
  a6Path: a5Write((say,h,one) => {
    say('right','hester','x','I went up the hill with your sister.', { hold: 0.7 });
    say('where','hero','worried','How far did you get?');
    say('see','hester','x','Just far enough to see her pick out the next hill.', { hold: 1.3 });
    if (h('archer') && Bank.story['cut.a6Camp']) say('found','archer','sad', "Of course she did.", { pre:0.6, hold:1.0 });
    say('key','gateyew','x', 'My key?', { pre:0.6 });
    say('give','hero','neutral', 'Sorry. Nearly walked off with it.');
    say('fingers','gateyew','x', 'Would you mind opening your hand?');
    say('core','hero','half', 'Oh. Wrong pocket.', { hold: 0.8 });
    const friend = one('mage','duelist','healer','archer');
    if (friend) {
      say('mine',friend,'worried', "Here. I'll get it.", { pre:0.35 });
      say('keep','hero','worried', "I keep thinking she's going to come running back down.", { pre:1.0, hold:0.95 });
      say('wait',friend,friend==='mage'?'sad':'neutral', "We can wait a bit.", { pre:0.65, hold:1.65 });
    } else {
      say('keyback','hero','worried',"Here you go. Could I stay a bit?", { pre:0.8 });
      say('keep','gateyew','x',"Take your time, lad. I'll see myself back.", { hold:1.3 });
    }
  }),
  a6Light: a5Write((say,h,one) => {
    say('cap','keeper','neutral', 'Keep the cap. You\'ll need it up on the rail.', { pre: 0.9 });
    say('way','strangerlast','listening', 'Clockwise. With a dry cloth. Have I got that right?');
    say('polish','keeper','neutral', 'For the brass. I\'ll write it down.');
    say('wait','hero','neutral','Wait for it.', { pre: 0.5 });
    say('twice', one('mage','archer','healer','duelist') || 'hero',h('mage')?'happy':h('archer')?'grin':h('healer')?'smile':h('duelist')?'surprised':'half',"It's coming round again!", { pre: 1.1 });
    say('bag','harbourmaster','x', 'Nine years to pack and that\'s all you brought?');
    say('week','keeper','laugh', "Well, I was only going away for the weekend.");
  }),
  a6Jump: a5Write((say,h,one) => {
    say('steel',one('archer','mage') || 'hero','worried', 'What happened to the swords?');
    say('finger','rival','serious', "They came up the hill after us. What's holding it open?");
    say('six',one('mage','healer') || 'hero','neutral', "Look down there. He's got the tip of his finger in the gap.");
    say('last','hero','neutral', "We're the last ones! You can let go as soon as we're through!", { pre: 0.7 });
    say('wait','rival','quiet', "Your sister told us what to do last time.", { hold: 1.05 });
    say('yeah','hero','worried', 'Yeah.', { pre:0.55 });
    say('hand','hero','neutral', Object.values(Bank.story.c4Heard || {}).includes('practiceGrip') ? 'My wrist. Like we practised.' : 'Give me your hand.', { hold:0.55 });
    if(h('mage')) {
      say('ash','mage','worried','{hero}? Can I have the other one?');
      say('answer','hero','neutral','Here, Sophie.', { friends:{ mage:'soft' } });
    }
    say('hold',one('healer','archer','mage','duelist') || 'hero','worried','Everybody hold on to somebody.', { pre: 0.95, hold:0.7 });
    say('up','hero','half','Up.', { pre: 4.5, hold: 1.25 });
  }),
  a6Home: a5Write((say,h,one) => {
    if (h('archer')) {
      say('road','archer','worried',"Who's on watch on the east road?", {pre:0.65});
      say('off','master','sigh',"I sent them home. Didn't you see it close?");
      const chair = h('healer') && Bank.story.campAct8;
      say('look','archer','neutral',chair ? "I did. Celestia? Still coming with me to my aunt's?" :
        h('healer') ? "I did. I just wanted to hear somebody say it." : "I did. I think I can sleep tonight.", {pre:0.8,hold:0.8});
      if (h('healer')) say('home','healer','smile',chair ? "Of course. I want to sit in that chair." : "It's closed, Tess.",
        {pre:0.4,friends:{archer:'breath'},hold:1.1});
    }
    if (h('duelist')) say('meal','duelist','neutral', 'Is it too late for breakfast?', {pre:0.85});
    say('go','rival','quiet', "Well. I'm walking home.");
    if (h('duelist')) {
      const seat = Bank.story.a5AshoreSimon;
      say('where','duelist','surprised', seat ? "What, now? I saved you a seat!" : "What, now? I thought you were sitting with me.", { react:'notice' });
      say('long','rival','quiet', "It's a long walk.");
      if (seat) {
        say('sleeve','duelist','neutral', "Who's going to mend my sleeve?");
        say('needle','rival','quiet', "I did bring the needle.", {pre:0.6,friends:{duelist:'soft'}});
      }
      say('food','duelist','neutral', seat ? "Good. I'll get us some eggs." : "You'd better have some eggs, then.");
    } else say('food',one('archer') || 'hero','neutral',"What, before breakfast? We've got eggs.");
    say('stay','rival','grin', 'How many eggs?', { pre: 0.45, friends:{duelist:'soft'} });
    say('eat','master','sigh', 'Did she eat?', { pre: 1.35, friends:{ hero:'look' } });
    say('yeah','hero','half','Yeah. She had an apple.', { pre: 0.85, hold: 1.05 });
    if (h('mage')) {
      say('spot','mage','neutral', 'Are you going to plant that here?', { pre: 2.65 });
      say('goat','hero','half', "The goat'll get it.");
      say('pick','mage','neutral', 'Up by the gate, then.');
      say('tree','hero','half', 'Would you draw it for me?', { pre: 0.7 });
      say('empty','mage','neutral', "There isn't a tree yet.");
      say('visit','hero','half', "I know. You'll have to come back.");
      say('staytoo','mage','happy', "I was going to anyway.", { friends:{ hero:'soft' }, hold:1.25 });
    } else say('spot','hero','neutral',"Somewhere the goat can't get at it.", { pre: 2.5 });
  }),
  // On a return visit the camera stays with the people on the bench. They
  // arrived on the same morning even though they grew old on the other side.
  a6Bench: a5Write((say) => {
    say('boot','oldSimon','x',"Tess, could you shift your foot? You're standing on my coat.");
    say('coat','oldTess','x',"I'm sitting on your coat.");
    say('why','oldSimon','x',"Why?");
    say('wind','oldTess','x',"Last time it blew away, you made me go and get it.", {hold:0.75});
    say('post','oldCel','x',"Did you look at the post on the way up, Simon?");
    say('year','oldSimon','x',"I did. Finally got a look at the year.", {pre:0.7});
    say('all','oldSophie','x',"And? Did all five of us get the same date?");
    say('wait','oldAsh','x',"We did. You lot waited for me.", {pre:0.6});
    say('long','oldSimon','x',"Do you know how many years I was scared of that day?");
    say('breakfast','oldCel','x',"Oh, Simon. Is that why you used to come round for breakfast?", {pre:0.95});
    say('count','oldSimon','x',"I liked to get everybody in one room. Just for the morning.", {hold:0.95});
    say('early','oldTess','x',"You turned up at my house at four once.");
    say('light','oldSimon','x',"It was light out.");
    say('proof','oldSophie','x',"It was pitch dark. Look. I drew you by the window.");
    say('moon','oldSimon','x',"There's the sun. See that bit of yellow?");
    say('egg','oldSophie','x',"That's a fried egg, Simon.", {hold:1.15});
    const drawing = Bank.story.a6Sketch;
    say('page','oldAsh','x',drawing ? "Go back a bit, would you? To the night before we went up the hill." : "Have you got the one of us under the apple tree?");
    say('here','oldSophie','x',"Here.", {pre:1.35, hold:1.05});
    say('closer','oldAsh','x',drawing ? "She kept telling me to sit closer to you." : "You made me sit right over the roots.", {hold:0.95});
    say('closer2','oldSophie','x',drawing ? "You could stand to come a bit closer now." : "I saved you a good spot this time. Come a bit closer.", {pre:0.55});
    say('there','oldAsh','x',"That better?", {pre:1.25});
    say('yes','oldSophie','x',"Much.", {hold:1.3});
    say('again','oldCel','x',"We've got a bit of time. Tell the one about the roof.", {pre:1.1});
    say('which','oldAsh','x',"When I fell off it?");
    say('before','oldCel','x',"Before that. When you used to sit up there together.", {hold:1.7});
  }),
  a6Check: a5Write((say) => {
    say('check','harbourmaster','x','Check.', { hold: 0.85 });
    say('oh','keeper','surprised','Oh. Is it?', { pre: 1.15, hold: 1.3 });
  }),
};
