'use strict';
// Short stops between the longer scenes on the last crossing. Use the road
// stage so the cast stays in place across the choice and its reply.
(() => {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const sis = (text, mood = 'happy', friends) => ({ name:'HIS SISTER', mood, text, friends });
  const rival = (text, mood = 'quiet', friends) => ({ who:'rival', mood, text, friends });
  const both = s => !s.sisAway && !s.rivalAway;
  const rest = n => ({ sub:'Everyone recovers ' + n + '% HP', fx:s=>RE.all(s,n/100), gain:'Everyone recovers ' + n + '% HP' });
  Object.assign(ROAD_EVENTS, {
    soupLine: {
      title:'SOUP FOR ELEVEN HUNDRED', act:16, when:both,
      talk:[
        { say:'A bowl of hot soup comes over the rail. Then another. Then six more.' },
        { who:'hero', mood:'half', text:"Oh, good. I was starving." },
        rival("Pass it on. The next boat's waiting."),
        { who:'hero', mood:'surprised', text:"Which one's ours?" },
        sis("The one with the chipped handle. Where'd it go?"),
        rival("How far back can you see?",'serious',{hero:'look'}),
      ],
      choices:[
        { label:'Call down the line', ...rest(20), after:[
          { who:'hero', mood:'determined', text:"Chipped handle! Has anybody got a bowl with a chipped handle?" },
          { say:"Five bowls come back." },
          sis("Oh, I know this one. I dropped it.",'happy',{hero:'soft'}),
          rival("Give me the others. I think I know who dropped those.",'grin'),
        ] },
        { label:'Get a second line going', sub:'+45 gold for helping serve', fx:s=>RE.gold(s,45), gain:'+45 gold', after:[
          { who:'hero', mood:'neutral', text:"Hot ones down this side. Empties up the other." },
          rival("I'm getting a lot of empties here."),
          sis("Wait a minute. Listen to that one.",'teasing',{rival:'look'}),
          { say:"He tips the bowl. A handful of coins lands in his lap." },
          rival("Hang on, I sent about forty of those back.",'annoyed',{hero:'laugh'}),
        ] },
      ],
    },
    sleepingWhale: {
      title:"THE WHALE'S ASLEEP", act:16, when:s=>RE.has(s,'healer') && RE.has(s,'mage'),
      talk:[
        { who:'mage', mood:'worried', text:"Have we run aground?" },
        { who:'healer', mood:'neutral', text:"Watch that little island there. Give it a moment." },
        { say:"The island takes a breath. The whole boat goes up with it." },
        { who:'mage', mood:'surprised', text:"Oh! How do we get off?", friends:{hero:'lean'} },
        { who:'healer', mood:'amused', text:"Well, we could ask." },
      ],
      choices:[
        { label:'Let it sleep', ...rest(25), after:[
          { who:'hero', mood:'half', text:"Wake me up when it does." },
          { who:'mage', mood:'happy', text:"Celestia, can I borrow your pillow?" },
          { who:'healer', mood:'amused', text:"You've got half of it already. Come on, put your head down." },
        ] },
        { label:'Help Celestia sing to it', sub:'Sophie and Celestia gain 3 bond points',
          fx:s=>RE.bond(s,'mage','healer',3), gain:'Sophie and Celestia gain 3 bond points', after:[
            { who:'mage', mood:'worried', text:"I only know the first verse." },
            { who:'healer', mood:'smile', text:"That's all I know too. Ready?" },
            { say:"They get halfway through it. A low, long note rattles the oars in their locks." },
            { who:'mage', mood:'surprised', text:"Did we do that?", friends:{healer:'look'} },
            { who:'healer', mood:'amused', text:"I think that's the second verse." },
          ] },
      ],
    },
    shoePairs: {
      title:"EVERYBODY'S SHOES", act:17, when:s=>RE.has(s,'duelist') && RE.has(s,'archer'),
      talk:[
        { say:"Shoes line the beach in pairs. Simon's halfway into a pair of high red boots." },
        { who:'archer', mood:'neutral', text:"How's the left one?" },
        { who:'duelist', mood:'smirk', text:"Lovely. Hand me the right?" },
        { who:'archer', mood:'grin', text:"That's a left too. Someone's been along here kicking them over." },
        { who:'duelist', mood:'surprised', text:"How far back?" },
        { who:'archer', mood:'neutral', text:"Well, how far did you run before you noticed?", friends:{duelist:'duck'} },
      ],
      choices:[
        { label:'Put the pairs back together', sub:'Tess and Simon gain 3 bond points',
          fx:s=>RE.bond(s,'archer','duelist',3), gain:'Tess and Simon gain 3 bond points', after:[
            { who:'duelist', mood:'neutral', text:"Black, with a buckle. Has yours got a hole in the toe?" },
            { who:'archer', mood:'neutral', text:"Yes. Those two are mine." },
            { who:'duelist', mood:'worried', text:"Both toes? Tess, that must hurt." },
            { who:'archer', mood:'grin', text:"It did till I cut the holes." },
          ] },
        { label:'Go after the ones in the surf', sub:'+40 gold from a grateful swimmer',
          fx:s=>RE.gold(s,40), gain:'+40 gold', after:[
            { say:"Simon wades in to fetch a pair of little green slippers. A woman in a bathing cap rushes over to thank him." },
            { who:'duelist', mood:'neutral', text:"Did you see how far out those were?" },
            { who:'archer', mood:'grin', text:"I saw you take the red boot off before you went in." },
            { who:'duelist', mood:'bow', text:"I do learn, Tess.", friends:{archer:'laugh'} },
          ] },
      ],
    },
    lastScoop: {
      title:'LAST ONE', act:17, when:s=>both(s) && RE.all5(s),
      talk:[
        { say:"The ice cream man opens his last tub. There's one scoop left." },
        { who:'duelist', mood:'neutral', text:"Seven spoons, please." },
        rival("Six. I don't like strawberry."),
        sis("You've been following that bell for half a mile.",'teasing'),
        rival("I thought it was a different bell.",'annoyed',{mage:'laugh'}),
      ],
      choices:[
        { label:'Ask for seven spoons', ...rest(20), after:[
          { who:'mage', mood:'flustered', text:"Quick, somebody get it! It's going down my sleeve." },
          rival("Here. Hold still."),
          { who:'mage', mood:'surprised', text:"Did you just eat it off my arm?",friends:{hero:'look'} },
          rival("You said quick!",'grin'),
        ] },
        { label:'Let him have it', sub:'Everyone starts the next fight with 1 extra Focus',
          fx:s=>RE.next(s,'all',{startFocus:1}),
          gain:'+1 starting Focus for everyone next fight', after:[
            { who:'hero', mood:'half', text:"Would you mind holding mine a minute?" },
            { say:"They get as far as the steps before he catches up with them." },
            rival("You did that on purpose.",'quiet'),
            { who:'hero', mood:'half', text:"Any good?" },
            rival("There were bits of real strawberry in it.",'grin',{hero:'soft'}),
          ] },
      ],
    },
    appleTin: {
      title:'THE HONESTY BOX', act:18, when:s=>!s.sisAway && (!Bank.story['cut.a6Camp'] || Bank.story['cut.a6Cuff']),
      talk:[
        { say:"There's a tin on a table. TAKE WHAT YOU LIKE. PAY WHAT YOU THINK." },
        sis("Oh, look. The little green ones we used to get in the lane."),
        { who:'hero', mood:'neutral', text:"You liked the red ones better." },
        sis("Of course I did. You could reach the green ones.",'teasing',{hero:'soft'}),
        { say:"He turns a red apple over in his hand and checks it for bruises." },
      ],
      choices:[
        { label:'Buy a bag for the walk', sub:'Pay 20 gold. Everyone recovers 35% HP',
          need:s=>s.gold>=20, blocked:RE.healLock, fx:s=>{RE.gold(s,-20);RE.all(s,0.35);}, gain:'-20 gold. Everyone recovers 35% HP', after:[
            sis("Have you got one?"),
            { who:'hero', mood:'neutral', text:"Yeah. I put it in my pocket." },
            sis("The one with the hole in it?",'worried',{hero:'look'}),
            { say:"He changes pockets." },
          ] },
        { label:'Trade for the red one', sub:'Leave a good length of string', fx:()=>{}, gain:'No gold spent', after:[
          { who:'hero', mood:'neutral', text:"Think they'd take string?" },
          sis("Tie the tin down. It's going to blow away."),
          { say:"He ties it to a table leg. The apple goes in his pocket." },
        ] },
      ],
    },
    rollDown: {
      title:'ROLLING DOWN', act:18, when:s=>both(s) && (!Bank.story['cut.a6Camp'] || Bank.story['cut.a6Cuff']),
      talk:[
        sis("How long did it take us to get up here?"),
        { who:'hero', mood:'neutral', text:"About an hour. Why?" },
        { say:"{Sis} lies down at the edge of the slope and tucks her elbows in." },
        rival("Oh, I used to be good at this.",'grin',{hero:'look'}),
      ],
      choices:[
        { label:'Race them to the bottom', ...rest(15), after:[
          { who:'hero', mood:'determined', text:"First one past that bush. Ready? Go!" },
          { say:"They roll. Halfway down, {sis} gets to her feet and runs." },
          rival("You can't do that!",'annoyed'),
          sis("You can if you're about to be sick!",'laugh',{hero:'laugh'}),
          { say:"The three of them lie there until the sky stops turning." },
        ] },
        { label:'Give them a head start', sub:'Start the next fight with 2 extra Focus',
          fx:s=>RE.next(s,'hero',{startFocus:2}), gain:'+2 starting Focus next fight', after:[
            { who:'hero', mood:'half', text:"You two go ahead. I'll watch the bags." },
            { say:"They go over together. He can hear them laughing all the way down." },
            { who:'hero', mood:'worried', text:"Hey! Wait for me!" },
            { say:"He ties the straps of all three packs together and rolls after them." },
          ] },
      ],
    },
  });
})();
