'use strict';
// ROAD EVENTS FOR AREA 5 (docs/plan/76-area-5.md section 7; 2026-12-24). The shape is js/area4-events.js's. His sister and the rival are both on the boat.
//  act 13, at sea: the captain's hat, a line over the side, Sophie's book, flying fish, a boat with nobody in it, no wind, swimming
//  act 14, the Raft: swaps only, the skipping rope, the wrong boat, forty cats, somebody's wedding, diving off a mast, the last chair
//  act 15, the lighthouse: the log, the stairs, the second cup, what came in on the tide, a puffin with a letter, the spare room, the storm glass
// Remembered later in Bank.story: a5Note (Sophie kept the note from the empty boat), a5Yellow (they told him what she's like).
// THREE SMALL GAMES, all on one button: a choice with beat: 'rope' (jump the skipping rope), 'race' (jump the gaps in the stairs) or 'book' (one shot).

(function () {
  if (typeof ROAD_EVENTS === 'undefined') return;
  const all5 = s => RE.all5(s), none = 'Nothing gained, nothing lost', focus = (s, k, n) => RE.next(s, k, { startFocus: n }), sis = (text, mood) => ({ name: 'HIS SISTER', text, mood }), riv = (mood, text) => ({ who: 'rival', mood, text }), tell = id => { Bank.story[id] = true; Bank.save(); };
  const FIVE = ['hero', 'mage', 'duelist', 'archer', 'healer'], bondAll = (s, n) => { for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (RE.has(s, FIVE[i]) && RE.has(s, FIVE[j])) RE.bond(s, FIVE[i], FIVE[j], n); };
  const COMMON = ['starScale', 'whaleRope', 'patchedSail', 'lanternPaper', 'lensChip', 'seaSilver'], commons = s => COMMON.reduce((n, id) => n + ((s.pack && s.pack[id]) || 0), 0), pay = (s, n) => { for (const id of COMMON) while (n > 0 && s.pack[id] > 0) { s.pack[id]--; n--; if (!s.pack[id]) delete s.pack[id]; } };
  // the hat: a boon that goes back in the box when the act's over
  const hat = (s, id) => { RE.keep(s, id); s.a5Hat = { id, act: s.act }; };
  const elitesAhead = s => RE.ahead(s).filter(n => n.type === 'elite' && !n.burn);
  // two stops on in one go (rowing past one)
  const after1 = s => (s.at && s.map.edges[s.at]) || [], skipTo = s => after1(s).map(id => s.map.nodes[id]).find(n => n && n.type !== 'boss' && n.type !== 'rest' && (s.map.edges[n.id] || []).length);
  const storm = () => { const L = ACTS[13].enc.elite.filter(e => ['octopus', 'rocketeer', 'theeight'].includes(e.kinds[0])); return Object.assign({}, (L.length ? L : ACTS[13].enc.elite)[Math.floor((Run.s ? Run.s.r() : 0.5) * (L.length || ACTS[13].enc.elite.length))], { kind: 'elite' }); };
  Object.assign(BOONS, {
    kHatSimon:  { party: true, keep: true, set: true, tier: 1, name: 'Captain Simon', text: 'Fights give 25% more gold. Until the end of the act.', run: { goldMore: 0.25 } },
    kHatTess:   { party: true, keep: true, set: true, tier: 1, name: 'Captain Tess', text: "Each enemy's first turn comes a fifth of a turn later. Until the end of the act.", mod: { foeLate: 0.2 } },
    kHatRival:  { party: true, keep: true, set: true, tier: 1, name: 'Captain Rival', text: "Everyone's first attack in each fight deals 20% more. Until the end of the act.", mod: { firstMul: 0.2 } },
    kHatSister: { party: true, keep: true, set: true, tier: 1, name: 'Captain Sister', text: 'Everyone heals 4% after each fight. Until the end of the act.', run: { a5Lunch: 0.04 } },
    kSkipRibbon: { party: true, keep: true, set: true, tier: 2, name: 'Skipping Ribbon', text: 'After a counter, whoever countered deals 20% more with their next attack.', mod: { primed: 0.2 } },
    kBoatCat:   { party: true, keep: true, set: true, tier: 2, name: 'The Cat', text: 'It sits on somebody before every fight. Everyone starts with a ward worth 7% of their HP.', mod: { startWard: 0.07 } },
  });
  Object.assign(ROAD_EVENTS, {
    // ================================================================ act 13: at sea
    captainHat: {
      title: 'CAPTAIN', act: 13, when: all5,
      talk: [
        { who: 'duelist', mood: 'bow', text: 'As captain, I say we go left a bit.' },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'tilt' }, cueWord: "breakfast", text: "Since breakfast you've had me tying knots. Does the captain know how to tie one yet?" },
        { who: 'duelist', mood: 'neutral', text: "I know the one you showed me. Show me the other one again?" },
        { who: 'archer', mood: 'grin', text: "Last time I showed you that one, you tied yourself to the rail." },
        { who: 'duelist', mood: 'neutral', text: "Which is why I'd like to see it again.", friends: { mage: 'laugh' }, cueWord: 'again' },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, text: "Fine. Pass me that bit of rope by the bucket. Ugh. Who's been sick in the captain's bucket?" },
        { ...riv('annoyed', '...Me.'), friends: { duelist: 'lean', archer: 'duck' } },
        { who: 'duelist', mood: 'worried', text: "Oh, you poor thing. Here. Sit up this end with me." },
        { who: 'rival', mood: 'neutral', text: "Don't tell anybody." },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'nod' }, cueWord: 'Tess', text: "Of course. Tess, would you mind tipping that over the side?" },
        { who: 'archer', mood: 'grin', friends: { duelist: 'tilt' }, cueWord: 'hat', text: "Hang on. If I'm doing all the work, how come you get the hat?" },
        sis('Vote! We should vote! I vote ME!', 'happy'),
      ],
      choices: [
        { label: 'Simon keeps it', sub: 'Until the end of the act: fights give 25% more gold', fx: s => hat(s, 'kHatSimon'),
          after: [{ who: 'duelist', mood: 'smirk', text: 'The people have spoken.' }, { who: 'archer', mood: 'neutral', friends: { duelist: 'duck', mage: 'laugh' }, cueWord: 'yourself', text: "Simon, you voted for yourself. I watched you write it." }, { say: 'He does look good in it.' }], gain: 'Captain Simon: 25% more gold from fights' },
        { label: 'Tess gets it', sub: "Until the end of the act: each enemy's first turn comes a bit later", fx: s => hat(s, 'kHatTess'),
          after: [{ who: 'archer', mood: 'surprised', text: 'Me? No, I only meant...' }, { who: 'hero', mood: 'half', friends: { archer: 'soft' }, cueWord: 'taught', text: "You taught the rest of us how to do it. Here, try it on." }, { say: 'She puts it on to stop them talking about it. She\'s still got it on at supper.' }], gain: "Captain Tess: each enemy's first turn comes later" },
        { label: 'Give it to the rival', sub: "Until the end of the act: everyone's first attack deals 20% more", fx: s => hat(s, 'kHatRival'),
          after: [riv('annoyed', 'I don\'t want it.'), { who: 'mage', mood: 'happy', text: 'Go on! Say something captainy!' }, { ...riv('annoyed', '...Stop the boat.'), friends: { mage: 'look', duelist: 'duck' }, cueWord: 'Stop' }], gain: 'Captain Rival: first attacks deal 20% more' },
        { label: '{hsis}', sub: 'Until the end of the act: everyone heals 4% after each fight', fx: s => hat(s, 'kHatSister'),
          after: [sis("I'm the CAPTAIN! Everybody has to have a sandwich!", 'determined'), { who: 'duelist', mood: 'neutral', text: "That's your first order?" }, { ...sis("That's all my orders.", 'teasing'), friends: { duelist: 'laugh' }, cueWord: 'orders' }], gain: 'Captain Sister: everyone heals 4% after each fight' },
      ],
    },

    fishingLine: {
      title: 'SOMETHING ON THE LINE', act: 13, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: "Your line's moving." },
        { who: 'hero', mood: 'neutral', text: "That's just the boat." },
        { who: 'archer', mood: 'neutral', friends: { hero: 'look' }, cueWord: "moving", text: "The boat's not moving." },
        { who: 'hero', mood: 'surprised', react: 'alert', friends: { duelist: 'look' }, text: "...It's pulling. It's really pulling!" },
        { who: 'duelist', mood: 'worried', text: "Here, let me get behind you. Can you get your foot up against the rail?" },
        { who: 'hero', mood: 'shout', text: "Simon, that's my coat!" },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'duck' }, cueWord: 'hair', text: "I know. It was that or your hair." },
      ],
      choices: [
        { label: 'Reel it in', sub: 'A 1 in 2 chance of something rare. Otherwise {hero} loses 20 HP', odds: 0.5,
          win: { fx: s => RE.rare(s), after: [
            { say: 'It takes three of them on the rod and Simon holding on to the back of {hero}\'s coat. It\'s a trunk. It\'s got a hotel\'s name on it.' },
            { who: 'hero', mood: 'deadpan', text: "Please tell me there's something in it." },
            { who: 'archer', mood: 'neutral', text: "Three shirts. Very nice ones, actually." },
            { who: 'mage', mood: 'surprised', friends: { archer: 'look' }, cueWord: 'cross', text: 'Somebody\'s going to be so cross when they unpack.' },
          ], gain: s => s.rareGot },
          lose: { fx: s => RE.hurt(s, 'hero', 20), after: [
            { who: 'hero', mood: 'neutral', text: "It's a boot." },
            { who: 'archer', mood: 'neutral', text: "There's something in it." },
            { who: 'hero', mood: 'hurt', friends: { archer: 'recoil' }, cueWord: 'crab', text: "That's a crab! Tess, it's got my thumb!" },
            { who: 'archer', mood: 'surprised', react: 'alert', friends: { hero: 'duck' }, cueWord: 'crab', text: "Hold still! Give me your hand. The one with the crab on it!" },
            { say: 'It takes two of them to get it off his thumb. It takes the boot when it goes.' },
          ], gain: '{hero} loses 20 HP' } },
        { label: 'Let the rival do it', sub: '+2 Sea Silver', fx: s => RE.mat(s, 'seaSilver', 2),
          after: [
            { say: 'He pulls it up over the side with one arm, looking the other way. It\'s a net, full of silver.' },
            { ...riv('neutral', "There you are. And you were going to cut the line."), friends: { hero: 'tilt' }, cueWord: 'were' },
            { say: 'Then he makes the mistake of looking at the water.' },
            { who: 'duelist', mood: 'worried', friends: { archer: 'lean' }, cueWord: 'Bucket', text: "Bucket's behind you. I'll take that." },
          ], gain: '+2 Sea Silver' },
        { label: 'Cut the line', sub: '{hero} starts the next fight with 3 more Focus', fx: s => focus(s, 'hero', 3),
          after: [{ who: 'hero', mood: 'neutral', text: 'It was probably a boot.' }, { ...sis('It was probably a WHALE.', 'teasing'), friends: { hero: 'soft' }, cueWord: 'WHALE' }, { say: 'They argue about it all afternoon. By supper it had two heads.' }], gain: '{hero}: +3 Focus next fight' },
      ],
    },

    bookOver: {
      title: 'MAN OVERBOARD', act: 13, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', friends: { archer: 'recoil', hero: 'recoil' }, cueWord: "book", text: 'My book! {hero}! My BOOK!' },
        { who: 'archer', mood: 'neutral', text: "It's all right. It's floating." },
        { who: 'mage', mood: 'worried', friends: { healer: 'bow' }, cueWord: "long", text: "It won't be for long! It's got six months of notes in it!" },
        sis("One corner's gone under.", 'worried'),
      ],
      choices: [
        { label: 'Go in after it', sub: '{hero} loses 25 HP. {hero} and Sophie: bond +3', fx: s => { RE.hurt(s, 'hero', 25); RE.bond(s, 'hero', 'mage', 3); },
          after: [
            { say: 'He goes in with his boots on, and comes up a long way from where he meant to, holding it over his head.' },
            { who: 'mage', mood: 'worried', text: "I meant get the hook! How are you going to get back with one hand?" },
            { who: 'hero', mood: 'shout', friends: { mage: 'look' }, text: "Throw me a rope! Sophie, I've got it! It's all here!" },
            { say: "Sophie gets the rope to him on the second try. Once he's close enough she grabs him by the collar." },
            { who: 'mage', mood: 'worried', text: "I could see the book the whole time. I couldn't see you." },
            { who: 'hero', mood: 'worried', friends: { mage: 'soft' }, cueWord: 'Sorry', text: "Sorry. I didn't mean to scare you." },
            { who: 'mage', mood: 'neutral', text: "Here, get under my blanket. I can hear your teeth chattering." },
            { who: 'hero', mood: 'embarrassed', friends: { mage: 'bow' }, cueWord: 'shaking', text: "You're shaking too." },
            { who: 'mage', mood: 'worried', text: "I know. Move over." },
            { say: 'She dries it by the stove, one page at a time. He turns them.' },
          ], gain: '{hero} loses 25 HP  ·  {hero} and Sophie: bond +3' },
        { label: 'Tess puts a rope on it', sub: 'One shot, from a boat that\'s moving. Sophie and Tess: bond +3, and 2 Whale Rope', beat: 'book',
          win: { fx: s => { RE.bond(s, 'mage', 'archer', 3); RE.mat(s, 'whaleRope', 2); }, after: [
            { who: 'archer', mood: 'grin', text: 'Got it.' },
            { who: 'mage', mood: 'happy', text: 'You got it! Right through the middle!' },
            { who: 'archer', mood: 'neutral', text: "...Is that bad?" },
            { who: 'mage', mood: 'happy', friends: { archer: 'soft' }, cueWord: 'missed', text: "Oh, it's the page about frogs. Look, you missed the big one!" },
            { who: 'archer', mood: 'worried', text: "I can mend the page. I've got some glue." },
            { who: 'mage', mood: 'happy', friends: { archer: 'soft' }, cueWord: 'pond', text: "Leave it. See? Now he's got a pond." },
          ], gain: 'Sophie and Tess: bond +3  ·  +2 Whale Rope' },
          lose: { fx: s => focus(s, 'archer', 2), after: [
            { say: 'The arrow lands beside the book. The splash pushes it further out.', friends: { mage: 'recoil', archer: 'sweat' }, cueWord: 'splash' },
            { who: 'mage', mood: 'worried', text: "Oh, please, please..." },
            { say: "The rival leans over the rail with a boat hook and lifts the book out by its strap.", friends: { mage: 'soft' }, cueWord: 'lifts' },
            { who: 'mage', mood: 'happy', text: "Thank you! Tess, I..." },
            { who: 'archer', mood: 'sulking', friends: { duelist: 'duck' }, cueWord: 'anything', text: "Nobody say anything." },
            { say:"Nobody does. Tess practises on a bucket till dark. Sophie sits beside her on the rail and hauls the bucket back in after every shot.", friends:{archer:'soft'}, cueWord:'beside' },
          ], gain: 'Tess: +2 Focus next fight' } },
        { label: 'Let it go', sub: "Sophie's ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'mage'),
          after: [
            { who: 'mage', mood: 'sad', text: "I know most of it. I think. There were all those little drawings in the margins, though." },
            { who: 'hero', mood: 'half', friends: { mage: 'look' }, cueWord: 'remember', text: "I remember some of them. I'll sit for you after supper if you like." },
            { who: 'mage', mood: 'neutral', text: "You remember them?" },
            { who: 'hero', mood: 'half', friends: { mage: 'duck' }, cueWord: 'half', text: "You drew me on about half the pages, Sophie." },
            { who: 'mage', mood: 'flustered', text: "You'd sit still for ages. I thought you were asleep." },
            { who: 'hero', mood: 'half', friends: { mage: 'laugh' }, cueWord: 'first', text: "Sometimes I was. Want me to do that one first?" },
            { say: 'She starts it again from page one that night. By morning she\'s got to a part that wasn\'t in it before.' },
          ], gain: "Sophie's ultimate is ready" },
      ],
    },

    flyingFish: {
      title: "THEY'RE JUST FISH", act: 13, when: all5,
      talk: [
        sis('OW!', 'surprised'),
        { who: 'duelist', mood: 'surprised', friends: { archer: 'tilt' }, text: "Ow! Who threw that? Tess, was that you?" },
        { who: 'archer', mood: 'neutral', text: "It's just fish." },
        { who: 'duelist', mood: 'surprised', friends: { mage: 'look' }, cueWord: "FLYING", text: "They're FLYING!" },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: "fish", text: "They're flying fish." },
        { who: 'duelist', mood: 'surprised', text: "Well, how high do they get?" },
        { say: "One goes straight over his head.", friends: { duelist: 'duck', archer: 'notice' }, cueWord: 'over' },
        { who: 'hero', mood: 'worried', text: 'There\'s hundreds of them. Get down!' },
      ],
      choices: [
        { label: 'Throw them back', sub: 'Everyone and everyone: bond +1', fx: s => bondAll(s, 1),
          after: [{ say: 'It takes till midnight. The fish don\'t help.' }, { ...sis('This one keeps coming back! It LIKES it!', 'laugh'), friends: { mage: 'look' }, cueWord: 'back' }], gain: 'Everyone: bond +1' },
        { label: 'Have them for dinner', sub: 'Everyone heals 25% of max HP', fx: s => RE.all(s, 0.25),
          after: [
            { who: 'healer', mood: 'smile', text: "Six each. Simon, where are you going with those?" },
            { who: 'duelist', mood: 'neutral', text: "Up to the bow. Has anyone seen our friend with the hair eat since we left?" },
            { who: 'healer', mood: 'worried', friends: { duelist: 'nod' }, cueWord: 'mine', text: "I don't think so. Here, take half of mine too." },
            { say: "Simon sits with the rival at the bow. By the time they come back, all nine fish are gone." },
          ], gain: 'Everyone heals 25% of max HP' },
        { label: 'Sweep up the scales', sub: '+3 Star Scale', fx: s => RE.mat(s, 'starScale', 3),
          after: [{ who: 'mage', mood: 'happy', friends: { archer: 'look' }, cueWord: 'lit', text: "They're still lit! Look, they stay lit!" }, { say: 'She puts some in a jar by her bed, and has to put a sock over it to get to sleep.' }], gain: '+3 Star Scale' },
      ],
    },

    backMinute: {
      title: 'BACK IN A MINUTE', act: 13, when: all5,
      talk: [
        { who: 'mage', mood: 'surprised', text: "There's a rowing boat with nobody in it!" },
        { who: 'hero', mood: 'neutral', text: 'There\'s a note. "Back in a minute."' },
        { who: 'archer', mood: 'neutral', text: "How long do you think he's been gone? Did anybody see him go in?" },
        { who: 'healer', mood: 'worried', friends: { archer: 'look' }, cueWord: 'wet', text: "Look at my thumb. The paint on the note's still wet." },
        { who: 'mage', mood: 'worried', friends: { archer: 'lean' }, cueWord: 'see', text: "Maybe he went for a swim. Can anybody see him?" },
        sis("There's a tin! It's biscuits!", 'surprised'),
      ],
      choices: [
        { label: 'Have the biscuits', sub: '+1 Honey and +1 Potion each fight', fx: s => { RE.bottle('honey'); RE.bottle('potion', 1); },
          after: [{ ...sis("They've got JAM in.", 'happy'), friends: { duelist: 'look' }, cueWord: 'JAM' }, { who: 'duelist', mood: 'neutral', text: 'Row. Row, before he comes back.' }], gain: '+1 Honey  ·  +1 Potion' },
        { label: 'Take the note', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => { tell('a5Note'); focus(s, 'all', 1); },
          after: [
            { who: 'mage', mood: 'happy', friends: { archer: 'lean' }, cueWord: 'neat', text: 'Look how neat it is. He\'s ruled lines, and then he\'s rubbed them out.' },
            { who: 'hero', mood: 'neutral', text: "How's he going to know who's got it?" },
            { who: 'mage', mood: 'neutral', text: "Pass me that pencil. I'll leave him one of ours." },
            { say: "She tucks his note in her book and pins a new one under the biscuit tin." },
            { who: 'hero', mood: 'neutral', text: "What did you put?" },
            { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'names', text: "Our names. And which way we're going, in case he wants to catch up." },
          ], gain: 'Everyone: +1 Focus next fight' },
        { label: 'Wait for him', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [
            { say: 'They wait a minute. Then they wait about an hour.' },
            { who: 'duelist', mood: 'neutral', friends: { healer: 'bow' }, cueWord: 'me', text: "I keep thinking if it was me I'd want somebody here when I got back." },
            { who: 'healer', mood: 'worried', text: "Me too. But we're drifting. Will you help me tie it up where he can see it?" },
            { say: 'Celestia folds his blanket before they go, and Tess ties his boat up properly.' },
          ], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    deadCalm: {
      title: 'DEAD CALM', act: 13, when: all5,
      talk: [
        { who: 'duelist', mood: 'neutral', text: "Nothing. I licked my finger and held it up and now I've just got a wet finger." },
        { who: 'healer', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: "uncle", text: "My uncle said you should never whistle on a boat. It brings the wind." },
        { who: 'hero', mood: 'neutral', text: 'We want the wind.' },
        { who: 'healer', mood: 'worried', friends: { hero: 'bow' }, text: "He said it doesn't always bring the right amount." },
        { who: 'hero', mood: 'neutral', friends: { healer: 'soft' }, cueWord: 'anyway', text: "Right. Well, I can't whistle anyway." },
        { ...sis('I can whistle REALLY loud.', 'teasing'), friends: { duelist: 'recoil' }, cueWord: 'REALLY' },
        { who: 'hero', mood: 'worried', friends: { sister: 'tilt' }, cueWord: 'really', text: "Wait. How loud is really loud?" },
      ],
      choices: [
        { label: 'Row', sub: 'Everyone loses 10% of max HP. You go straight past the next stop', need: s => !!skipTo(s), needSay: 'Nothing to row past from here', fx: s => { RE.all(s, -0.1); const n = skipTo(s); s.at = n.id; s.path.push(n.id); },
          after: [
            { who: 'archer', mood: 'worried', text: "Can we swap sides? I've got a blister on this hand." },
            { who: 'duelist', mood: 'hurt', friends: { archer: 'soft' }, cueWord: 'pick', text: "You can have your pick of mine. I've got one on every finger." },
            { who: 'duelist', mood: 'neutral', friends: { archer: 'soft' }, cueWord: 'sit', text: "Come on. You sit behind me and just do the count for a bit." },
            { who: 'archer', mood: 'worried', text: "What about your hands?" },
            { who: 'duelist', mood: 'smirk', friends: { archer: 'soft' }, cueWord: 'turn', text: "Five minutes each. Then it's my turn to sit and tell you what to do." },
            { say: 'They row all night. The rival knows a song for it, and it turns out it\'s got sixty verses.' },
          ], gain: 'Everyone loses 10% of max HP  ·  one stop passed' },
        { label: 'Wait for the wind', sub: "Everyone heals 20% of max HP. The next fight starts with the deck leaning the enemy's way", fx: s => { RE.all(s, 0.2); s.lnStart = -1; },
          after: [{ say: 'They lie in the shade of the sail and nobody does anything at all. The wind comes back at four o\'clock, from the wrong side.' }], gain: "Everyone heals 20% of max HP  ·  the next fight leans the enemy's way" },
        { label: 'Let her whistle', sub: 'A 1 in 2 chance of a good wind: everyone +2 Focus, and the deck leans your way. Otherwise, an elite fight that pays 80 more gold', odds: 0.5,
          win: { fx: s => { focus(s, 'all', 2); s.lnStart = 1; }, after: [
            { say: 'She puts two fingers in her mouth. Everyone else puts two fingers in their ears.' },
            { who: 'healer', mood: 'surprised', friends: { mage: 'soft' }, cueWord: 'nice', text: "Oh. That's quite a nice amount." },
          ], gain: 'Everyone: +2 Focus next fight  ·  the deck leans your way' },
          lose: { get fight() { return storm(); }, after: [
            { say: 'She puts two fingers in her mouth. Everyone else puts two fingers in their ears.' },
            { who: 'healer', mood: 'worried', text: "That's too much." },
            { who: 'hero', mood: 'shout', friends: { healer: 'recoil' }, cueWord: 'MUCH', text: "That's TOO MUCH!" },
            { say: 'It isn\'t only the wind that heard her.' },
          ], won: { gold: 80, after: [{ who: 'hero', mood: 'deadpan', text: 'No more whistling.' }, sis('...Not even a little one?', 'worried')], gain: '+80 gold' } } },
      ],
    },

    nightSwim: {
      title: 'SWIMMING', act: 13, when: all5,
      talk: [
        sis("Are you going in or not?", 'teasing'),
        riv('annoyed', "I am. I'm just thinking how cold it's going to be."),
        sis("Want a push?", 'teasing'),
        riv('neutral', "Go on, then. On three."),
        sis("One!", 'happy'),
        { say: "She gives him a shove. He goes straight over the side.", friends: { rival: 'splash', archer: 'alert', healer: 'recoil' }, cueWord: 'shove' },
        { who: 'archer', mood: 'surprised', friends: { sister: 'bow' }, cueWord: 'rope', text: "Grab the rope! Are you all right?" },
        { ...riv('surprised', "I'm standing up, Tess. ...It's WARM!"), friends: { archer: 'duck' }, cueWord: 'standing' },
        { who: 'archer', mood: 'worried', text: "You scared me half to death!" },
        { ...riv('annoyed', "What happened to two?"), friends: { sister: 'laugh' }, cueWord: 'two' },
        sis("You looked like you were going to change your mind.", 'teasing'),
        { ...riv('grin', "I was. Come on in."), friends: { archer: 'breath' } },
      ],
      choices: [
        { label: 'Everybody in', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [{ who: 'duelist', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: 'splash', text: 'Nobody splash.' }, { say: 'Everybody splashes. There are stars on top and stars underneath, and Sophie comes up with one in her hair. It\'s a leaf.', friends: { mage: 'splash', duelist: 'sweat' }, cueWord: 'splashes' }], gain: 'Everyone heals 30% of max HP' },
        { label: 'Stay and mind the boat', sub: 'Tess and Celestia: bond +3', fx: s => RE.bond(s, 'archer', 'healer', 3),
          after: [
            { who: 'archer', mood: 'neutral', text: "Coming down with me?" },
            { who: 'healer', mood: 'worried', text: "Tess, you know I can't swim." },
            { who: 'archer', mood: 'grin', friends: { healer: 'soft' }, cueWord: 'Abbey', text: "Just down to the steps. We can put our feet in, like we used to at the Abbey." },
            { who: 'healer', mood: 'smile', text: "I thought you wanted to dive." },
            { who: 'archer', mood: 'neutral', text: "I'd rather give them marks for it. Want to help?" },
            { who: 'healer', mood: 'neutral', text: "All right. Do you get a point for going in with your mouth open?" },
            { who: 'archer', mood: 'grin', text: "Only if you catch a fish." },
            { who: 'healer', mood: 'amused', text: "Simon! Tess says you can have another go!", friends: { archer: 'laugh' }, cueWord: 'Tess' },
            { say: 'They sit on the side with their feet in it and give everybody marks out of ten.' },
          ], gain: 'Tess and Celestia: bond +3' },
        { label: 'Push Simon in as well', sub: "Simon's ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'duelist'),
          after: [
            { who:'duelist',mood:'smirk',text:"My turn! Same rules? On three?" },
            { ...sis("One!",'happy'),friends:{archer:'duck'},cueWord:'One' },
            { say:"Simon goes over backwards, still trying to kick off his boots.",friends:{duelist:'splash'},cueWord:'boots' },
            { who:'duelist',mood:'surprised',friends:{mage:'soft'},cueWord:'WHO',text:"WHO WAS THAT?" },
            { say:'Everybody points at somebody else.' },
            { ...riv('laughing',"Who do you think? I didn't get a two either."),friends:{duelist:'laugh'},cueWord:'two' },
          ], gain: "Simon's ultimate is ready" },
      ],
    },

    // ================================================================ act 14: the Raft
    swapsOnly: {
      title: 'SWAPS ONLY', act: 14, when: all5,
      talk: [
        { name: 'A WOMAN ON A BARGE', text: 'Put that away. What would I do with money?' },
        { who: 'duelist', mood: 'neutral', text: 'Spend it?' },
        { name: 'A WOMAN ON A BARGE', friends: { duelist: 'duck' }, cueWord: "Where", text: 'Where?' },
        { who: 'duelist', mood: 'neutral', friends: { archer: 'tilt' }, text: "...Fair enough. Tess, empty your pockets. Let's see what we've got." },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'sweat' }, cueWord: 'own', text: "Fine. Two bits of string and a button. Want to try your own pockets now?" },
        { say: "Simon turns both pockets inside out. A third piece of string falls on the deck.", friends: { archer: 'laugh', duelist: 'sweat' }, cueWord: 'third' },
        { name: 'A WOMAN ON A BARGE', text: "It's swaps, or it's nothing. What have you got?" },
      ],
      choices: [
        { label: 'Swap her three things from the bag', sub: "3 of this area's common materials for a Hull Oak and a Tin Medal", need: s => commons(s) >= 3, needSay: 'You need 3 common materials from this area', fx: s => { pay(s, 3); RE.mat(s, 'hullOak', 1); RE.mat(s, 'tinMedal', 1); },
          after: [{ who: 'archer', mood: 'neutral', text: "Don't you want to know what they are?" }, { name: 'A WOMAN ON A BARGE', friends: { archer: 'soft' }, cueWord: 'find', text: "I'll find out, won't I? It's a long evening." }], gain: '-3 materials  ·  +1 Hull Oak  ·  +1 Tin Medal' },
        { label: "Swap her {hero}'s lunch", sub: '{hero} loses 15 HP. +2 Lantern Paper. +1 Focus Draught each fight', fx: s => { RE.hurt(s, 'hero', 15); RE.mat(s, 'lanternPaper', 2); RE.bottle('draught', 1); },
          after: [{ name: 'A WOMAN ON A BARGE', text: 'Is that CHEESE?' }, { who: 'hero', mood: 'neutral', text: '...Yes.' }, { name: 'A WOMAN ON A BARGE', friends: { hero: 'bow' }, cueWord: 'since', text: "I haven't had cheese since the light went out!" }, { say: 'She has it right there, with her eyes shut. He can\'t really ask for any of it back.' }], gain: '{hero} loses 15 HP  ·  +2 Lantern Paper  ·  +1 Focus Draught' },
        { label: 'Swap her a story', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ who: 'duelist', mood: 'smirk', text: "Did I ever tell you about the time I was arrested by a goose?" }, { who: 'archer', mood: 'neutral', friends: { duelist: 'duck' }, cueWord: 'tell', text: "Simon, if you tell it, tell the bit about the trousers." }, { say: 'By the end of it there are six boats tied up alongside, listening. Somebody\'s passing round soup.' }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    ropeSkip: {
      title: 'OVER AND UNDER', act: 14, when: all5,
      talk: [
        { name: 'A SAILOR', text: "OVER she goes! And UNDER! And OVER! Who's next?" },
        { who: 'mage', mood: 'surprised', text: 'Is that a SHIP\'S rope?' },
        { name: 'A SAILOR', text: "It was. Come on, the record's eight!" },
        { who: 'duelist', mood: 'neutral', friends: { mage: 'look' }, cueWord: "thick", text: "It's as thick as my leg. It would take my leg off." },
        { ...sis('{hero} will do it!', 'teasing'), friends: { hero: 'look' } },
        { who: 'hero', mood: 'surprised', text: "I will? You used to cry when I came near your skipping rope." },
        sis("You'd jump in and keep going till I got tired of turning it.", 'teasing'),
        { who: 'hero', mood: 'half', text: "You told me to keep going." },
        sis("I was six! I wanted to see what the record was!", 'happy'),
        { who: 'hero', mood: 'half', text: "Do you remember what I got?" },
        sis("Eleven. You made me write it on the wall.", 'happy'),
        { who: 'hero', mood: 'half', friends: { sister: 'soft' }, cueWord: 'still', text: "It's still there. Behind the cupboard." },
      ],
      choices: [
        { label: 'Go on, then', sub: 'Jump the rope as it comes under you, eight times. Six for the Skipping Ribbon', beat: 'rope',
          win: { fx: s => RE.keep(s, 'kSkipRibbon'), after: [
            { name: 'A SAILOR', friends: { hero: 'soft' }, cueWord: 'ribbon', text: "That's a ribbon! Give us your arm!" },
            { ...sis("Want me to write it on the wall?", 'teasing'), friends: { hero: 'laugh' }, cueWord: 'wall' },
            { who: 'hero', mood: 'half', text: "I think they'd rather you didn't." },
            { say: "They tie the ribbon round his arm. He forgets it's there and wears it for the rest of the week." },
          ], gain: 'The Skipping Ribbon' },
          lose: { fx: s => RE.all(s, 0.1), after: [{ say: 'It gets him round the ankles and he goes over like a plank.' }, sis("That was really good! You only fell over once!", 'laugh'), { who: 'hero', mood: 'hurt', friends: { mage: 'soft' }, cueWord: 'fall', text: "You're only allowed to fall over once." }], gain: 'Everyone heals 10% of max HP' } },
        { label: 'Let {hsis} do it', sub: "{hero}'s ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'hero'),
          after: [{ say: 'She does fifty-one. The sailors have to stop before she does.' }, { who: 'hero', mood: 'half', friends: { mage: 'look' }, cueWord: 'hours', text: "She used to do that for hours. I'd have to change hands every hundred turns." }], gain: "{hero}'s ultimate is ready" },
        { label: 'Take an end and turn it', sub: '{hero} and Tess: bond +3', fx: s => RE.bond(s, 'hero', 'archer', 3),
          after: [{ who: 'archer', mood: 'neutral', text: "You're going too fast." }, { who: 'hero', mood: 'neutral', friends: { archer: 'laugh' }, cueWord: 'fast', text: "YOU'RE going too fast." }, { say: 'They turn it for an hour. There\'s a queue of small children all the way back to the soup.' }], gain: '{hero} and Tess: bond +3' },
      ],
    },

    wrongBoat: {
      title: 'WRONG BOAT', act: 14, when: all5,
      talk: [
        { name: 'A YOUNG MAN', text: "You haven't seen the Marigold, have you? Two masts, all yellow?" },
        { who: 'hero', mood: 'neutral', text: 'How long have you been looking?' },
        { name: 'A YOUNG MAN', friends: { mage: 'bow' }, text: 'Nine years. I only got off to buy milk.' },
        { who: 'mage', mood: 'worried', text: "Which end did you get off at? We could help you look." },
        { name: 'A YOUNG MAN', text: "Oh, they move the boats around all the time." },
        { who: 'archer', mood: 'neutral', text: "Anything we'd know her by if we got up close?" },
        { name: 'A YOUNG MAN', text: "There's a dent in the bell, and one of the boards goes creak. This one, look, it goes just like that." },
        { who: 'archer', mood: 'neutral', friends: { hero: 'look' }, cueWord: "yellow", text: "{hero}. There's yellow under this paint." },
      ],
      choices: [
        { label: 'Tell him', sub: '{hero} and Celestia: bond +3', fx: s => RE.bond(s, 'hero', 'healer', 3),
          after: [
            { who: 'healer', mood: 'smile', text: "I think you're standing on her." },
            { say: 'He scratches at the rail with his thumb until the yellow comes through. Then he sits down on the board that creaks.' },
            { name: 'A YOUNG MAN', friends: { healer: 'look' }, cueWord: 'sleeping', text: "I've been sleeping here for a year. I kept thinking how well I slept on this boat." },
            { who: 'healer', mood: 'smile', text: "Do you want us to go and get the milk?" },
            { name: 'A YOUNG MAN', text: "Would you? I don't think I want to get off again just yet." },
            { who:'hero', mood:'neutral', text:"I'll get it. Celestia, you stay here with him." },
            { who:'healer', mood:'neutral', text:"Do you know how to get back?" },
            { who:'hero', mood:'half', text:"Keep talking. I can find you.", friends:{healer:'soft'}, cueWord:'talking' },
          ], gain: '{hero} and Celestia: bond +3' },
        { label: 'Take him round the whole Raft first', sub: '+2 Patched Sail and +1 Tin Medal', fx: s => { RE.mat(s, 'patchedSail', 2); RE.mat(s, 'tinMedal', 1); },
          after: [
            { say: 'Everybody knows him. Everybody gives him something. By the time they\'ve been all the way round there\'s a crowd following, and they all go quiet when he steps on the board.' },
            { name: 'A YOUNG MAN', friends: { archer: 'bow' }, cueWord: 'like', text: "...This one goes just like that, too." },
            { say: "Then he looks up at the bell. His thumb fits in the dent.", friends: { healer: 'soft' }, cueWord: 'dent' },
            { name: 'A YOUNG MAN', text: "I did that. Dropped it the day we put it up." },
          ], gain: '+2 Patched Sail  ·  +1 Tin Medal' },
        { label: 'Let him work it out', sub: "Tess's ultimate is ready at the start of the next fight", fx: s => RE.ring(s, 'archer'),
          after: [
            { who: 'archer', mood: 'neutral', text: "Say the thing about the bell again." },
            { name: 'A YOUNG MAN', text: "It's got a dent in it. On the left. Like th..." },
            { say: 'Nobody says anything for a bit.' },
            { name: 'A YOUNG MAN', friends: { archer: 'bow' }, cueWord: 'milk', text: 'I never got the milk.' },
          ], gain: "Tess's ultimate is ready" },
      ],
    },

    catsBoat: {
      title: "THE CATS' BOAT", act: 14, when: all5,
      talk: [
        { who: 'healer', mood: 'worried', text: 'Why are they all looking at me?' },
        { who: 'mage', mood: 'happy', friends: { healer: 'look' }, cueWord: "FORTY", text: "There's FORTY of them!" },
        { who: 'healer', mood: 'worried', friends: { mage: 'tilt', archer: 'soft' }, cueWord: "fish", text: "I've only got one fish." },
        { who: 'archer', mood: 'neutral', text: "I think the ones on the next boat heard you too." },
      ],
      choices: [
        { label: 'Give the fish to the big one', sub: 'The Cat: everyone starts each fight with a ward worth 7% of their HP', fx: s => RE.keep(s, 'kBoatCat'),
          after: [
            { say: 'It eats the whole thing, washes one paw, and walks across the plank onto their boat.' },
            { who: 'healer', mood: 'surprised', text: "Oh. Is it... is it coming with us?" },
            { who: 'hero', mood: 'neutral', text: "Depends. Where'd it go?" },
            { who: 'healer', mood: 'smile', text: "Down those steps there." },
            { say: "{hero} follows the trail of wet paw prints down the steps.", friends: { healer: 'lean' }, cueWord: 'paw' },
            { who: 'hero', mood: 'neutral', friends: { healer: 'duck' }, cueWord: 'bed', text: "It's on my bed." },
            { who: 'healer', mood: 'smile', friends: { hero: 'shake' }, cueWord: 'move', text: "Did you move him?" },
            { who: 'hero', mood: 'half', friends: { healer: 'soft' }, cueWord: 'asleep', text: "He's asleep. I'll get my blanket later." },
          ], gain: 'The Cat' },
        { label: 'Buy enough for all of them', sub: 'Costs 50 gold. Celestia and everyone: bond +2', need: s => s.gold >= 50, fx: s => { RE.gold(s, -50); for (const k of ['hero', 'mage', 'duelist', 'archer']) RE.bond(s, 'healer', k, 2); },
          after: [
            { who: 'healer', mood: 'smile', text: "Thirty eight, thirty nine, forty... forty one." },
            { who: 'archer', mood: 'neutral', text: "That one's been round twice." },
            { who: 'healer', mood: 'smile', friends: { archer: 'soft' }, cueWord: 'like', text: "I know. I like him." },
            { who: 'archer', mood: 'neutral', text: "I can tell. You counted him twice before I said anything." },
          ], gain: '-50 gold  ·  Celestia and everyone: bond +2' },
        { label: 'Back away slowly', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ who: 'archer', mood: 'neutral', friends: { mage: 'look' }, cueWord: 'run', text: "Don't run. They like it when you run." }, { say: 'All forty follow them, in a line, as far as the end of the last boat. They sit down there and watch them go.' }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    bestMan: {
      title: 'THE BEST MAN', act: 14, when: all5,
      talk: [
        { who: 'hero', mood: 'neutral', text: 'Are we in the front row of something?' },
        { who: 'healer', mood: 'worried', text: "It's a wedding. Sit down, sit down, they've started." },
        { name: "THE BRIDE'S MOTHER", friends: { duelist: 'look' }, cueWord: "words", text: 'And now, a few words from the best man!' },
        { who: 'mage', mood: 'worried', text: "Is it the one with the flowers in his buttonhole?" },
        { who: 'healer', mood: 'neutral', text: "Yes. Why?" },
        { who: 'mage', mood: 'worried', friends: { duelist: 'alert' }, cueWord: 'barrel', text: "He's asleep in that barrel." },
        { say: "Simon gets up to go and shake him. Somebody starts clapping." },
        { who: 'archer', mood: 'neutral', friends: { duelist: 'look', mage: 'laugh' }, cueWord: "looking", text: "Simon, they're looking at you. Please tell me you've been to a wedding." },
        { who: 'duelist', mood: 'worried', react: 'sweat', friends: { archer: 'duck' }, text: "Only once. I was four." },
        { who: 'duelist', mood: 'flustered', text: "What do I do if they give me a drink?" },
        { who: 'archer', mood: 'grin', friends: { duelist: 'nod' }, cueWord: 'nice', text: "Hold it up. Say something nice. Then you can have it." },
      ],
      choices: [
        { label: 'Simon stands up', sub: '+80 gold', fx: s => RE.gold(s, 80),
          after: [{ who: 'duelist', mood: 'bow', friends: { archer: 'duck', mage: 'laugh' }, cueWord: 'minutes', text: "I've known these two for... it feels like minutes." }, { say: 'He goes on for a quarter of an hour. People put money in his pockets. He never does find out their names.' }], gain: '+80 gold' },
        { label: 'Celestia stands up', sub: 'Everyone heals 25% of max HP', fx: s => RE.all(s, 0.25),
          after: [{ who: 'healer', mood: 'neutral', friends: { duelist: 'bow' }, cueWord: 'seats', text: "I don't know you. But you did save us some seats, and you didn't even know we were coming." }, { say: 'She sits down again, very red. The bride\'s crying. So is the groom. So is Simon.' }], gain: 'Everyone heals 25% of max HP' },
        { label: 'The rival stands up', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [
            riv('neutral', "She walked the whole length of this place in those shoes to get to you. I counted. It's forty boats."),
            riv('neutral', "So dance with her. It's the only time they'll all be watching and nobody'll want a fight."),
            { say: 'He sits down. It\'s gone very quiet.' },
            { who: 'archer', mood: 'grin', text: "That was lovely. I didn't know you could give a speech like that." },
            riv('quiet', "...You mean that? You liked it?"),
            { who: 'archer', mood: 'neutral', text: "Yeah. I did." },
            { who: 'rival', mood: 'grin', friends: { archer: 'laugh' }, cueWord: 'cake', text: "Good. Is there cake?" },
          ], gain: 'Everyone: +2 Focus next fight' },
        { label: '{hero} stands up', sub: '{hero} and Sophie: bond +3', fx: s => RE.bond(s, 'hero', 'mage', 3),
          after: [{ who: 'hero', mood: 'worried', text: 'Um. Well done.' }, { say: 'He sits down. There\'s a pause, and then the whole boat goes mad for it.' }, { who: 'mage', mood: 'happy', friends: { hero: 'duck' }, cueWord: 'PERFECT', text: 'That was PERFECT!' }], gain: '{hero} and Sophie: bond +3' },
      ],
    },

    offTheTop: {
      title: 'OFF THE TOP', act: 14, when: all5,
      talk: [
        { name: 'A JUDGE', text: 'Six! Six! And a... is that a six or a nine?' },
        { who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "numbers", text: "They've painted numbers on the dinner plates." },
        { who: 'archer', mood: 'neutral', text: "That's a long way down. Simon, don't start taking your boots off yet." },
        { who: 'duelist', mood: 'smirk', friends: { archer: 'tilt' }, cueWord: 'yours', text: "I wasn't going to. I was going to offer to hold yours." },
        { who: 'archer', mood: 'neutral', text: "...How high up do you reckon that is?" },
        { who: 'duelist', mood: 'sly', friends: { archer: 'tilt' }, cueWord: 'three', text: "From up there? I'd say about three Simons." },
        { who: 'archer', mood: 'grin', friends: { duelist: 'duck' }, cueWord: 'afternoon', text: "You've been thinking about this all afternoon, haven't you?" },
        { name: 'A JUDGE', friends: { archer: 'duck' }, cueWord: "next", text: "Who's next? Anybody? You've all got feet!" },
      ],
      choices: [
        { label: 'Tess goes up', sub: 'A 3 in 4 chance of 70 gold. Otherwise she loses 15 HP', odds: 0.75,
          win: { fx: s => RE.gold(s, 70), after: [{ friends: { hero: 'look' }, say: 'She walks off the top as if there was another step there. She hardly makes a hole in the water.' }, { name: 'A JUDGE', text: 'Nine! Nine! And... six. No, NINE!' }], gain: '+70 gold' },
          lose: { fx: s => RE.hurt(s, 'archer', 15), after: [{ say: 'A gull goes past at exactly the wrong time.' }, { who: 'archer', mood: 'hurt', friends: { duelist: 'soft' }, cueWord: 'asks', text: "If anybody asks, I went in feet first." }], gain: 'Tess loses 15 HP' } },
        { label: 'Simon goes up', sub: 'A 1 in 2 chance of 2 Tin Medals. Otherwise he loses 15 HP', odds: 0.5,
          win: { fx: s => RE.mat(s, 'tinMedal', 2), after: [{ who: 'duelist', mood: 'bow', friends: { archer: 'tilt' }, cueWord: 'lamps', text: 'Could somebody take the lamps down a little? Thank you.' }, { say: 'He turns over three times on the way down and comes up with his hair still right.' }], gain: '+2 Tin Medal' },
          lose: { fx: s => RE.hurt(s, 'duelist', 15), after: [{ who: 'duelist', mood: 'bow', friends: { archer: 'tilt' }, cueWord: 'lamps', text: 'Could somebody take the lamps down a little? Thank you.' }, { say: 'It turns out he needed the lamps.' }], gain: 'Simon loses 15 HP' } },
        { label: '{hsis} goes up', sub: 'A 1 in 3 chance of something rare. Otherwise, everyone heals 10% of max HP', odds: 1 / 3,
          win: { fx: s => RE.rare(s), after: [{ ...sis('WATCH ME WATCH ME WATCH ME', 'determined'), friends: { hero: 'look', mage: 'soft' } }, { say: 'She goes off backwards. Nobody could say what happens in the middle. The judges break their plates.' }], gain: s => s.rareGot },
          lose: { fx: s => RE.all(s, 0.1), after: [sis('WATCH ME WATCH ME WATCH ME', 'determined'), { say: 'It\'s the loudest noise anybody on the Raft has ever heard water make.' }, { ...sis('Can I go AGAIN?', 'laugh'), friends: { hero: 'soft' }, cueWord: 'AGAIN' }], gain: 'Everyone heals 10% of max HP' } },
      ],
    },

    lastChair: {
      title: 'THE LAST CHAIR', act: 14, when: all5,
      talk: [
        { name: 'A GIRL WITH A LAMP', text: "You can't stand there. You'll get in the light." },
        { who: 'hero', mood: 'neutral', text: 'Sorry. What are you doing?' },
        { name: 'A GIRL WITH A LAMP', friends: { mage: 'soft' }, text: "Looking out. It's Grandad's turn, but he's got a cold." },
        { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "company", text: "We'll keep you company for a bit. What are we looking for?" },
        { name: 'A GIRL WITH A LAMP', text: 'I forgot to ask.' },
        { who: 'hero', mood: 'neutral', text: "We could go and ask him." },
        { name: 'A GIRL WITH A LAMP', text: "I just got him to sleep. He's ever so cross when he's got a cold." },
        { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: 'whisper', text: "Oh. All right. We'll whisper." },
        { name: 'A GIRL WITH A LAMP', text: "You can sit on the box. Just don't put your feet on the biscuits.", friends: { hero: 'look' }, cueWord: 'biscuits' },
      ],
      choices: [
        { label: 'Sit with her', sub: 'Everyone heals 20% of max HP', fx: s => RE.all(s, 0.2),
          after: [{ who: 'mage', mood: 'neutral', text: 'Have you seen anything yet?' }, { name: 'A GIRL WITH A LAMP', friends: { mage: 'soft' }, cueWord: 'you', text: 'A bird. And you.' }, { say: 'They see two more birds before somebody comes to put her to bed.' }], gain: 'Everyone heals 20% of max HP' },
        { label: 'Take the rest of her turn', sub: 'Everyone starts the next fight with 1 less Focus. Choose a boon', boon: true, fx: s => focus(s, 'all', -1),
          after: [{ who: 'archer', mood: 'neutral', friends: { healer: 'nod' }, cueWord: 'turn', text: "We'll take your turn. Go get some sleep. We'll wake you if anything happens." }, { say: 'They do an hour each. In the morning there\'s a basket on the chair, with a cloth over it.' }], gain: 'A boon  ·  everyone: -1 Focus next fight' },
        { label: "Ask her what's out there", sub: 'The ? stops on this map show what they are', fx: s => RE.reveal(s),
          after: [{ name: 'A GIRL WITH A LAMP', friends: { archer: 'look' }, cueWord: 'shop', text: "That one's a shop. That one's a man who shouts. That one's just rocks." }, { say: 'She\'s right about all of them.' }], gain: 'The ? stops on this map are shown' },
      ],
    },

    // ================================================================ act 15: the lighthouse
    notLit: {
      title: 'NOT LIT', act: 15, when: all5,
      get talk() {
        const L = [
          { who: 'hero', mood: 'neutral', text: "How far back have you got?" },
          { who: 'archer', mood: 'neutral', text: "Last winter. Same two words on every page. \"Not lit.\"" },
          { who: 'mage', mood: 'surprised', text: "It ISN'T every page! Look, here. In the middle." },
          { who: 'healer', mood: 'neutral', friends: { hero: 'look', mage: 'look' }, cueWord: "Birthday", text: '"Not lit. Birthday."' },
          { who: 'hero', mood: 'neutral', text: 'Whose?' },
          { who: 'healer', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "His", text: "His, I think. Sophie, have a look at the date. Did we miss it?" },
          { who: 'mage', mood: 'worried', friends: { healer: 'bow' }, cueWord: 'March', text: "March. Oh, we missed it by miles." },
        ];
        if (Bank.story.a5Note) L.push(
          { say: "A slip of paper falls out of the logbook. Sophie flattens it against her knee.", friends: { mage: 'lean' }, cueWord: 'paper' },
          { who: 'mage', mood: 'surprised', text: "That's the note I left under the biscuit tin! That little rowing boat was his!", friends: { hero: 'notice', healer: 'look' }, cueWord: 'tin' });
        return L;
      },
      choices: [
        { label: 'Read back to the night it went out', sub: '{hero} and Celestia: bond +3', fx: s => RE.bond(s, 'hero', 'healer', 3),
          after: [
            { who: 'healer', mood: 'neutral', text: '"Lit. Lit. Lit. Fog. Lit. No answer from the harbour."' },
            { who: 'hero', mood: 'neutral', text: 'And then?' },
            { who: 'healer', mood: 'sad', friends: { hero: 'bow' }, cueWord: 'minute', text: '"Back in a minute."' },
            { say:"After that it's two words a night. She shuts the book." },
          { who:'hero', mood:'worried', text:"Celestia? Do you want to go downstairs?" },
          { who:'healer', mood:'sad', text:"In a minute." },
          { who:'healer', mood:'worried', text:"Oh. Listen to me." },
          { who:'hero', mood:'half', text:"It's all right. I'll wait.", friends:{healer:'soft'}, cueWord:'wait' },
          { say:"He puts the book back for her. They go down together." },
          ], gain: '{hero} and Celestia: bond +3' },
        { label: "Write today's line for him", sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [
            { who: 'mage', mood: 'neutral', text: '"Not lit. Visiters."' },
            { name: 'THE KEEPER', friends: { mage: 'duck' }, cueWord: 'visitors', text: "There's an O in visitors, dear." },
            { say: 'He puts it in himself, very small. Then he reads the line out loud, twice.' },
          ], gain: 'Everyone: +1 Focus next fight' },
        { label: 'Do something about the birthday', sub: 'Everyone heals 30% of max HP', fx: s => RE.all(s, 0.3),
          after: [
            { who: 'archer', mood: 'grin', friends: { mage: 'shake' }, cueWord: 'cake', text: "I don't suppose anybody brought a cake." },
            { ...sis("Then we'd better get started. Who's got a candle?", 'determined'), friends: { archer: 'soft' }, cueWord: 'started' },
            { say: "They stick a candle in a stack of ship's biscuits. He blows it out and wraps the candle in a clean handkerchief." },
            { name: 'THE KEEPER', text: "There. That's next year's sorted.", friends: { mage: 'soft', healer: 'bow' }, cueWord: 'next' },
          ], gain: 'Everyone heals 30% of max HP' },
      ],
    },

    theSteps: {
      title: 'FOUR HUNDRED AND THIRTEEN', act: 15, when: all5,
      talk: [
        { who: 'mage', mood: 'worried', text: "How many was that? Please say a hundred." },
        { who: 'archer', mood: 'neutral', text: 'Sixty.' },
        { who: 'mage', mood: 'surprised', text: 'How many ARE there?' },
        { name: 'THE KEEPER', friends: { mage: 'duck', duelist: 'duck' }, cueWord: "hundred", text: "Four hundred and thirteen! Some of them aren't there any more. You get used to it!" },
        sis('Race you!', 'happy'),
        { who: 'hero', mood: 'surprised', text: "Wait, what did he say about... She's gone." },
        sis("Mind the gap just after the turn!", 'happy'),
        { who: 'hero', mood: 'shout', react: 'alert', friends: { mage: 'recoil' }, cueWord: 'Oh', text: "I can't see a... Oh!" },
        { ...sis("Give me your hand. You can make it from there.", 'determined'), friends: { hero: 'lean' }, cueWord: 'hand' },
      ],
      choices: [
        { label: 'Race her', sub: 'Jump the gaps, eight of them. Clear six to catch her: +2 Clock Spring', beat: 'race',
          win: { fx: s => RE.mat(s, 'clockSpring', 2), after: [sis('You CHEATED!', 'determined'), { who: 'hero', mood: 'half', text: 'How would I have cheated?' }, { ...sis("You've got LONGER LEGS!", 'determined'), friends: { hero: 'laugh' }, cueWord: 'LEGS' }], gain: '+2 Clock Spring' },
          lose: { fx: s => focus(s, 'hero', 2), after: [{ say: 'She\'s sitting at the top with her chin in her hands.' }, { ...sis('I thought you\'d gone HOME.', 'worried'), friends: { hero: 'tilt' }, cueWord: 'HOME' }], gain: '{hero}: +2 Focus next fight' } },
        { label: 'Go up with Celestia', sub: '{hero} and Celestia: bond +3', fx: s => RE.bond(s, 'hero', 'healer', 3),
          after: [{ who: 'healer', mood: 'tired', text: "You don't have to wait for me." }, { who: 'hero', mood: 'embarrassed', friends: { healer: 'soft' }, cueWord: 'wait', text: "I was going to ask you to wait for me. I've been out of breath since the first landing." }, { say: 'They sit down on the two hundredth step and share an apple.' }], gain: '{hero} and Celestia: bond +3' },
        { label: 'Let the rival take the bags', sub: 'Everyone heals 15% of max HP', fx: s => RE.all(s, 0.15),
          after: [riv('grin', 'Give me that. And that. Is that all of it?'), { who: 'duelist', mood: 'surprised', text: 'What\'s got into HIM?' }, { ...riv('laughing', 'STAIRS! They stay where you PUT them!'), friends: { duelist: 'laugh' }, cueWord: 'STAIRS' }], gain: 'Everyone heals 15% of max HP' },
      ],
    },

    twoCups: {
      title: 'TWO CUPS', act: 15, when: all5,
      talk: [
        { who: 'healer', mood: 'neutral', text: "There's another cup at the back here. It's never been used." },
        { who: 'archer', mood: 'neutral', text: "It's still got the price on." },
        { name: 'THE KEEPER', friends: { duelist: 'tilt' }, cueWord: "one", text: "Oh! No, no. That one's for if somebody comes." },
        { who: 'duelist', mood: 'neutral', text: "You've got a fair few visitors right here." },
        { name: 'THE KEEPER', friends: { healer: 'bow' }, text: '...Somebody else.' },
        { who: 'duelist', mood: 'worried', text: "Oh. Sorry. Here, I'll put it back." },
        { name: 'THE KEEPER', text: "It's all right. She won't be here for tea today." },
        { say: "As Simon reaches for the shelf, the Keeper catches the cup by the handle.", friends: { duelist: 'look', healer: 'lean' }, cueWord: 'catches' },
      ],
      choices: [
        { label: 'Ask to use it, just till she comes', sub: 'Everyone starts the next fight with 2 more Focus', fx: s => focus(s, 'all', 2),
          after: [
            { who: 'healer', mood: 'smile', text: "Could I be the first? I promise I'll be careful.", friends: { 'THE KEEPER': 'look' }, cueWord: 'first' },
            { say: 'He washes it twice. Then Celestia has her tea out of it, and he watches every single sip.' },
            { name: 'THE KEEPER', friends: { healer: 'soft' }, cueWord: 'cup', text: "Is it a good cup? I've always wondered." },
            { who: 'healer', mood: 'smile', text: "Lovely. Here, have a sip. I'll turn it round for you." },
            { say: "He takes a sip from the other side.", friends: { healer: 'soft', duelist: 'soft' }, cueWord: 'sip' },
          ], gain: 'Everyone: +2 Focus next fight' },
        { label: 'Put it back where it was', sub: '+1 Honey and +1 Focus Draught each fight', fx: s => { RE.bottle('honey'); RE.bottle('draught', 1); },
          after: [
            { who: 'duelist', mood: 'neutral', text: "Here? Have I got it right?" },
            { name: 'THE KEEPER', text: "Just a little to the left, please." },
            { say: "Simon turns the handle a fraction. The Keeper nods and goes to find them the good biscuits.", friends: { duelist: 'soft', 'THE KEEPER': 'nod' }, cueWord: 'fraction' },
          ], gain: '+1 Honey  ·  +1 Focus Draught' },
        { label: 'Do the washing up', sub: 'Simon and Celestia: bond +3', fx: s => RE.bond(s, 'duelist', 'healer', 3),
          after: [
          { who:'duelist', mood:'neutral', text:"Here, let me wash for once. You can dry." },
          { who:'healer', mood:'surprised', friends:{duelist:'tilt'}, cueWord:'wash', text:"You want to wash?" },
          { who:'duelist', mood:'neutral', friends:{healer:'look'}, cueWord:'just', text:"How hard can it be? You just... Ah." },
          { say:"A saucer shoots out of the suds. Celestia catches it in the towel.", friends:{duelist:'sweat'}, cueWord:'shoots' },
            { who:'healer', mood:'amused', text:"Shall I stand a bit closer?" },
            { who: 'duelist', mood: 'flustered', text: "Yes, please.", friends: { healer: 'soft' } }], gain: 'Simon and Celestia: bond +3' },
      ],
    },

    washedUp: {
      title: 'WASHED UP', act: 15, when: all5,
      talk: [
        sis("That's our mast! {hero}, that's our MAST!", 'surprised'),
        { who: 'archer', mood: 'neutral', text: "That's about half of everything. It's all come in on the tide." },
        { who: 'mage', mood: 'surprised', friends: { duelist: 'look' }, text: 'Is that the PIANO?' },
        { who: 'duelist', mood: 'neutral', text: "Tell me the piano made it and my good shirt didn't." },
        { who: 'archer', mood: 'neutral', text: "Simon, can I borrow your belt? I can get closer if you hold on to me." },
        { who: 'duelist', mood: 'worried', friends: { archer: 'soft' }, cueWord: 'rope', text: "You can have my belt. You're getting a rope as well." },
        { who: 'archer', mood: 'neutral', text: "I only need to get out as far as that rock." },
        { who: 'duelist', mood: 'worried', friends: { archer: 'nod' }, cueWord: 'slip', text: "And if you slip, I want to be able to pull you back. Give me your hand." },
        { who:'archer', mood:'neutral', text:"All right. You hold the other end, though.", friends:{duelist:'nod'}, cueWord:'hold' },
      ],
      choices: [
        { label: 'Go in for one more thing', sub: "One of the boat's lost parts back, for the rest of the run", need: s => !!(s.boat && s.boat.lost && s.boat.lost.length), needSay: 'Nothing else of hers was lost', fx: s => { const id = s.boat.lost.shift(); s.boat.parts.push(id); s.a5Found = BOAT_PARTS[id].name; },
          get after() {
            const part = Run.s?.a5Found || 'something caught in the wreckage';
            return [
              { say: "Tess ties the rope around a piece of the wreck. It takes all of them to haul it in." },
              { who:'archer',mood:'grin',text:"Well? Still good?",friends:{duelist:'lean'},cueWord:'good' },
              { say: "Simon peels off a sheet of wet seaweed. Underneath it is " + (Run.s?.a5Found ? 'the ' + part.toLowerCase() : part) + "." },
              { who:'duelist',mood:'smirk',text:"Good as new. Hold still, you've got a bit in your hair.",friends:{archer:'soft'},cueWord:'hair' },
            ];
          }, gain: s => 'Back: ' + s.a5Found },
        { label: 'Stack the good timber', sub: '+1 Hull Oak and +2 Patched Sail', fx: s => { RE.mat(s, 'hullOak', 1); RE.mat(s, 'patchedSail', 2); },
          after: [
            { who: 'hero', mood: 'neutral', text: "Sophie! Your coat's still on the hook!" },
            { who: 'mage', mood: 'happy', friends: { hero: 'lean' }, cueWord: 'pocket', text: "My coat! Oh, could you check the pocket? There were two pencils in there." },
            { who: 'hero', mood: 'neutral', text: "There's one. Hang on." },
            { say: "He runs his fingers along the hem. Something catches halfway round.", friends: { mage: 'lean' }, cueWord: 'catches' },
            { who: 'hero', mood: 'half', text: "Got it. You've got a hole in your pocket." },
            { who: 'mage', mood: 'giggle', friends: { hero: 'laugh' }, cueWord: 'third', text: "Oh! Could you see if there's a third one? I lost it ages ago." },
          ], gain: '+1 Hull Oak  ·  +2 Patched Sail' },
        { label: 'See if the piano works', sub: 'Everyone heals 25% of max HP', fx: s => RE.all(s, 0.25),
          after: [{ say: 'Nine of the keys still do. Simon finds a song that only needs eight.' }, { say: 'They leave it there on the beach. Some nights the tide gets a note out of it.' }], gain: 'Everyone heals 25% of max HP' },
      ],
    },

    puffinPost: {
      title: 'PUFFIN POST', act: 15, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: "That puffin's got a letter." },
        { who: 'healer', mood: 'worried', text: "That was on his mat. That's HIS." },
        { who: 'mage', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: "running", text: "It's not even running." },
        { who: 'duelist', mood: 'neutral', friends: { mage: 'soft' }, cueWord: "minute", text: "Give me a minute. I'll get round behind it. Tess, stop laughing and help me." },
        { who: 'archer', mood: 'grin', friends: { duelist: 'sweat' }, cueWord: 'see', text: "I'm laughing because you're pointing at it. It can see you, Simon." },
      ],
      choices: [
        { label: 'Chase it', sub: '{hero} loses 20 HP. +3 Lens Chip', fx: s => { RE.hurt(s, 'hero', 20); RE.mat(s, 'lensChip', 3); },
          after: [
            { friends: { archer: 'soft' }, say: 'It walks right between Simon\'s legs and up the rocks. {hero} goes up after it on his hands and knees. At every corner it stops and waits for him.' },
            { who: 'duelist', mood: 'laughing', text: "Come on! You've nearly got him!" },
            { who: 'hero', mood: 'half', text: "Thanks, Simon." },
            { who: 'duelist', mood: 'neutral', friends: { archer: 'laugh' }, cueWord: 'little', text: "Oh. I meant the little fellow." },
            { who: 'hero', mood: 'embarrassed', text: "Will you lot quit cheering for the bird?" },
            { say: 'He doesn\'t get the letter. He does find where it keeps everything else it\'s stolen.' },
          ], gain: '{hero} loses 20 HP  ·  +3 Lens Chip' },
        { label: 'Swap it for a fish', sub: '+2 Weather Glass', fx: s => RE.mat(s, 'weatherGlass', 2),
          after: [
            { who: 'mage', mood: 'neutral', text: '"For nine years of lamp oil. Please pay at once."' },
            { who: 'archer', mood: 'neutral', friends: { mage: 'look' }, cueWord: 'lamp', text: "He hasn't HAD a lamp." },
            { who: 'mage', mood: 'pout', friends: { archer: 'tilt' }, cueWord: 'giving', text: "Then I'm not giving it to him." },
            { who: 'archer', mood: 'grin', friends: { mage: 'laugh' }, cueWord: 'back', text: "Good. Send it back." },
            { say: 'They give it back to the puffin. The puffin gives them something for it.' },
          ], gain: '+2 Weather Glass' },
        { label: 'Let it keep it', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ say: 'It gets to the edge, turns round once, and sits down on the letter.' }, { who: 'healer', mood: 'smile', friends: { mage: 'soft' }, cueWord: 'nest', text: "Oh. It's for a nest." }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },

    spareRoom: {
      title: 'THE SPARE ROOM', act: 15, when: all5,
      talk: [
        { who: 'healer', mood: 'neutral', text: "It's a bedroom. Nobody's ever slept in it." },
        { who: 'archer', mood: 'neutral', text: "The hot-water bottle's warm." },
        { name: 'THE KEEPER', friends: { mage: 'bow', healer: 'bow' }, cueWord: "comes", text: "That's in case she comes over to shout at me. It's a long way back in the dark." },
        { who: 'mage', mood: 'neutral', friends: { hero: 'soft' }, cueWord: "know", text: "Does she know? I'd come a long way for a warm bed like this." },
        { name: 'THE KEEPER', text: "Goodness, no. How would I put that in a bottle?" },
        { who: 'hero', mood: 'neutral', text: "What do you usually write to her?" },
        { name: 'THE KEEPER', text: "How much oil I've got left. Which way the wind's blowing. That sort of thing." },
        { who: 'mage', mood: 'neutral', text: "You could put it at the bottom. After the weather." },
        { name: 'THE KEEPER', text: "What, just... 'I've made up the bed for you'?", friends: { mage: 'nod' }, cueWord: 'bed' },
        { who: 'mage', mood: 'happy', friends: { healer: 'soft' }, cueWord: 'bottle', text: "I'd put the bit about the hot-water bottle in, too." },
      ],
      choices: [
        { label: "Tell him what she's like", sub: 'Sophie and Tess: bond +3', fx: s => { tell('a5Yellow'); RE.bond(s, 'mage', 'archer', 3); },
          after: [
            { who: 'mage', mood: 'happy', text: "She's got a whistle. And a big yellow coat." },
            { name: 'THE KEEPER', friends: { mage: 'look' }, cueWord: 'YELLOW', text: 'A YELLOW one?' },
            { who: 'archer', mood: 'neutral', text: 'She does shout, though.' },
            { name: 'THE KEEPER', text: 'Yes. Yes, I thought she might.' },
            { say: 'He goes down the stairs very slowly. Halfway down, he laughs.', friends: { 'THE KEEPER': 'laugh', archer: 'soft' }, cueWord: 'laughs' },
          ], gain: 'Sophie and Tess: bond +3' },
        { label: 'Shut the door again, quietly', sub: '{hero} and Tess: bond +3', fx: s => RE.bond(s, 'hero', 'archer', 3),
          after: [{ who: 'archer', mood: 'neutral', text: 'He does that every night.' }, { who: 'hero', mood: 'half', friends: { archer: 'bow' }, cueWord: 'used', text: "Yeah. I used to do that with the lamp at home. Leave it on for her." }, { say: 'They don\'t say anything else till the next landing. She holds the door for him there.' }], gain: '{hero} and Tess: bond +3' },
        { label: 'Have a lie down in it', sub: 'Everyone heals 40% of max HP. Everyone starts the next fight with 1 less Focus', fx: s => { RE.all(s, 0.4); RE.next(s, 'all', { startFocus: -1 }); },
          after: [{ who: 'duelist', mood: 'neutral', text: "I'm just going to try the pillow." }, { say: 'When they wake up it\'s dark, there\'s a blanket on each of them, and he\'s standing in the door with his hand over his mouth.' }, { name: 'THE KEEPER', friends: { duelist: 'duck' }, cueWord: 'BOOTS', text: '...In your BOOTS?' }], gain: 'Everyone heals 40% of max HP  ·  everyone: -1 Focus next fight' },
      ],
    },

    stormGlass: {
      title: 'STORM GLASS', act: 15, when: all5,
      talk: [
        { who: 'mage', mood: 'happy', text: "It's a storm glass! It shows you what the weather's going to do!" },
        { who: 'hero', mood: 'neutral', text: "What's it going to do?" },
        { who: 'mage', mood: 'worried', friends: { hero: 'lean' }, text: "Hang on. That's your face in there." },
        { who: 'hero', mood: 'neutral', friends: { mage: 'soft' }, cueWord: "Show", text: "Show me. Is that supposed to be my head?" },
        { who: 'mage', mood: 'happy', text: "That's how your hair looked the day we met. It stuck up on that side all morning." },
        { who: 'hero', mood: 'surprised', text: "You remember that?" },
        { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, cueWord: 'fix', text: "I spent half the morning trying to decide if I knew you well enough to fix it." },
        { who: 'hero', mood: 'half', text: "And now?" },
        { say: "She wets her thumb and smooths it down. It springs right back up.", friends: { mage: 'notice', hero: 'duck' }, cueWord: 'springs' },
        { who: 'mage', mood: 'happy', friends: { hero: 'laugh' }, cueWord: 'why', text: "Well, now I know why you left it like that." },
      ],
      choices: [
        { label: 'Give it a shake', sub: 'The ? stops on this map show what they are', need: RE.unknowns, needSay: 'No ? stops ahead', fx: s => RE.reveal(s),
          after: [{ who: 'mage', mood: 'neutral', text: "Rain. More rain. Oh, there's a man with a sack. He's racing you up the stairs!" }, { who: 'archer', mood: 'neutral', text: 'Does it say who wins?' }, { who: 'mage', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: 'rain', text: "It says rain." }], gain: 'The ? stops on this map are shown' },
        { label: 'Tap it', sub: 'The next elite on this map is a burning one: stronger, with double the gold and a relic', need: s => elitesAhead(s).length > 0, needSay: 'No ordinary elites ahead', fx: s => {
          const elites = elitesAhead(s), row = Math.min(...elites.map(n => n.row));
          for (const n of elites) if (n.row === row) n.burn = true;
        },
          after: [{ say: 'It goes red, all the way up.' }, { who: 'hero', mood: 'worried', text: 'What did you do?' }, { who: 'mage', mood: 'worried', friends: { hero: 'recoil' }, cueWord: 'TAPPED', text: 'I TAPPED it!' }], gain: 'The next elite is burning' },
        { label: 'Put it back on its hook', sub: '+1 Weather Glass and +1 Clock Spring', fx: s => { RE.mat(s, 'weatherGlass', 1); RE.mat(s, 'clockSpring', 1); },
          after: [{ name: 'THE KEEPER', text: 'Do you like it? I\'ve got a box of them. It only ever says rain.' }, { who: 'mage', mood: 'worried', friends: { hero: 'soft' }, cueWord: 'friend', text: "It showed me my friend. Can I try it again?" }], gain: '+1 Weather Glass  ·  +1 Clock Spring' },
      ],
    },
  });

  // ================================================================ what they need from the run
  // a hat comes off when its act is over
  const en0 = Run.enter; Run.enter = function (n) { const s = this.s, H = s && s.a5Hat; if (H && s.act !== H.act) { s.boons = s.boons.filter(b => b !== H.id); s.a5Hat = null; } return en0.apply(this, arguments); };
  const af0 = Run.afterFight; Run.afterFight = function (F) { const k = this.s && !this.s.duel && F && F.over === 'won' ? this.runMod('a5Lunch') : 0; if (k) for (const u of F.units.concat(F.bench || [])) if (u.side === 'hero' && !u.down && u.hp > 0) u.hp = Math.min(u.hpMax, u.hp + Math.ceil(u.hpMax * k)); return af0.apply(this, arguments); };
  // the wind they waited for: how the next fight's deck starts
  const mf0 = makeFight; makeFight = function (def, o) { const s = Run.s; if (s && s.lnStart && Run.inFight && def && (def.lean || (def.enemies || []).some(e => typeof LN_KINDS !== 'undefined' && LN_KINDS.has(e.kind)))) { def = Object.assign({}, def, { lnRoll: s.lnStart }); s.lnStart = 0; } return mf0.call(this, def, o); };

  // ================================================================ the small games: one button, on the beat
  // times: when each press is wanted. need: how many of them. win: how far off still counts
  const BEATS = {
    rope: { times: (() => { const L = []; let t = 1.5, p = 1.15; for (let i = 0; i < 8; i++) { L.push(t); p *= 0.915; t += p; } return L; })(), need: 6, win: 0.17, say: 'Jump as the rope comes under him' },
    race: { times: [1.4, 2.15, 3.2, 3.75, 4.75, 5.2, 6.1, 6.55], need: 6, win: 0.16, say: 'Jump the gaps' },
    book: { times: [2.6], need: 1, win: 0.13, say: 'Shoot when the ring closes on the book' },
  };
  if (typeof RoadEv === 'undefined') return;
  const ch0 = RoadEv.choose, gk0 = RoadEv.gameKey, gs0 = RoadEv.gameStep, dg0 = RoadEv.drawGame;
  RoadEv.choose = function (c) { if (!c.beat || (c.need && !c.need(Run.s))) return ch0.call(this, c); const B = BEATS[c.beat], F = ACTS[14].field; if (c.beat === 'rope' && !Stage.cache[F]) { const was = Stage.field; Stage.use(F); if (was) Stage.use(was); } this.game = { c, beat: c.beat, B, t0: App.wall + 0.5, hit: B.times.map(() => 0), i: 0, jump: -9 }; this.phase = 'game'; RunUI.n = (RunUI.n || 0) + 1; };
  RoadEv.gameKey = function (code) {
    const G = this.game; if (!G || !G.beat) return gk0.call(this, code); if (!ACT_KEYS.has(code) || G.end) return true;
    const t = App.wall - G.t0, B = G.B; if (t - G.jump < 0.3) return true; G.jump = t; const i = B.times.findIndex((b, j) => !G.hit[j] && Math.abs(t - b) < B.win * 2.4); if (i >= 0 && Math.abs(t - B.times[i]) <= B.win) { G.hit[i] = 1; G.hitAt = t; Sfx.play(G.beat === 'book' ? 'a5Snap' : 'pltStep'); } else { if (i >= 0) G.hit[i] = -1; Sfx.play('uiBack'); } return true;
  };
  RoadEv.gameStep = function () {
    const G = this.game; if (!G || !G.beat) return gs0.call(this); const t = App.wall - G.t0, B = G.B; B.times.forEach((b, i) => { if (!G.hit[i] && t > b + B.win) { G.hit[i] = -1; G.fell = t; Sfx.play('edgHeavy'); } else if (G.hit[i] === -1 && G.fell == null) G.fell = t; });
    if (G.beat === 'rope' && !G.end) { const k = B.times.filter(b => b < t).length; if (k !== G.sw) { G.sw = k; Sfx.play('a5Whip'); } }
    if (!G.end && B.times.every((b, i) => G.hit[i]) && t > B.times[B.times.length - 1] + 0.25) G.end = t; if (G.end && t > G.end + 0.9) { const n = G.hit.filter(h => h > 0).length, c = G.c; this.game = null; this.settle(n >= B.need ? c.win : c.lose); }
  };
  const K = {}, spr = (k, pose, id) => { const key = id || k + pose; let e = K[key]; if (e && e.st.w) return e.st; e = K[key] = { st: {} }; try { if (pose === 'still') A5V.still(k, e.st); else { const A = ART[k === 'hero' ? 'heroGC' : k], P = Object.assign({}, A.poses[pose] || A.poses.idle); let L = null; if (k === 'sister') { const v = { x: 0, y: 0, lift: 0, art: A, u: { id: 9, side: 'hero', kind: k } }; for (let i = 0; i < 4; i++) L = A.live(v, P, i / 12, null, null); } A.draw(P, e.st, L ? { live: L } : {}); } } catch (err) { /* (not drawn yet: next time) */ } return e.st; };
  const flipped = (st, key) => { let o = K['f' + key]; if (!o || o.src !== st) { o = K['f' + key] = { src: st, st: {} }; sprFlip(st, o.st); } return o.st; };
  const px = (x, y, w, h, c) => uiBox(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c), lit = { shade: 0, rimL: 0, rimR: 0 };
  RoadEv.drawGame = function () {
    const G = this.game; if (!G || !G.beat) return dg0.call(this); const g = UI.g, t = App.wall - G.t0, B = G.B, X0 = 196, W = 420, Y0 = 96, H = 180, cx = X0 + W / 2, fy = Y0 + H - 28; g.save(); g.beginPath(); g.rect(X0, Y0, W, H); g.clip();
    const lift = clamp((t - G.jump) / 0.42, 0, 1), up = lift < 1 ? 4 * lift * (1 - lift) : 0;
    if (G.beat === 'rope') {
      const C = Stage.cache[ACTS[14].field], M = Stage.M || 0; if (C && C.bg) { g.drawImage(C.bg, M + 320 - W / 2, M + 252 - (H - 28), W, H, X0, Y0, W, H); uiBox(X0, Y0, W, H, 'rgba(10,8,24,0.18)'); } else for (let y = 0; y < H; y++) px(X0, Y0 + y, W, 1, y < 96 ? '#1a2140' : ['#7c4c34', '#8c5a3c'][Math.floor((y - 96) / 14) % 2]);
      for (let i = 0; i < 9; i++) { const x = X0 + 14 + i * 49, y = Y0 + 12 + 7 * Math.sin((i / 8) * Math.PI), f = 0.8 + 0.2 * Math.sin(t * 5 + i * 2); g.globalAlpha = 0.1 * f; for (const [r, h] of [[13, 4], [11, 12], [8, 18], [4, 22]]) px(x + 3 - r, y + 4 - h / 2, r * 2, h, '#ffb050'); g.globalAlpha = 1; px(x - 1, y - 2, 8, 12, '#2c1a20'); px(x, y, 6, 8, ['#ffb050', '#ff7a4c', '#ffd880'][i % 3]); px(x + 2, y + 2, 2, 4, '#fff6d8'); }
      // where the rope is: under him on each beat, over him half way between
      let i = B.times.findIndex(b => b > t); if (i < 0) i = B.times.length; const b0 = i ? B.times[i - 1] : B.times[0] - 1.25, b1 = i < B.times.length ? B.times[i] : b0 + 0.8, u = clamp((t - b0) / (b1 - b0), 0, 1), a = u * TAU, h = -Math.cos(a), back = Math.sin(a) < 0, x0 = X0 + 72, x1 = X0 + W - 72, hy = fy - 28;
      const rope = () => { const n = 90; for (let j = 0; j <= n; j++) { const k = j / n, s = Math.sin(Math.PI * k), y = hy + s * (h > 0 ? h * -62 : -h * 30), th = 5 + 2 * s * (back ? -1 : 1); px(lerp(x0, x1, k), y - 1, (x1 - x0) / n + 1, th + 2, '#1c1010'); px(lerp(x0, x1, k), y, (x1 - x0) / n + 1, th, (j + Math.floor(a * 5)) % 5 < 2 ? '#8c6840' : '#d0a868'); } };
      const fell = G.fell != null && t - G.fell < 0.6; if (!back) rope(); const S = fell ? spr('hero', 'kneel') : up > 0.06 ? spr('hero', 'hop') : spr('hero', 'still'), sw = 26 - 8 * up; uiBox(cx - sw / 2, fy - 2, sw, 4, 'rgba(8,4,10,0.45)'); if (S.w) sprDraw(g, S, cx + (fell ? 3 * Math.sin(t * 50) * Math.max(0, 1 - (t - G.fell) * 4) : 0), fy - (fell ? 0 : 30 * up), lit); if (back) rope();
      const L = spr('raft1', h > 0 ? 'up' : 'up2', 'sl' + (h > 0)), R = spr('raft3', h > 0 ? 'up' : 'up2', 'sr' + (h > 0)); if (L.w) sprDraw(g, flipped(L, 'sl' + (h > 0)), x0 - 12, fy, lit); if (R.w) sprDraw(g, R, x1 + 12, fy, lit);
    } else if (G.beat === 'race') {
      // the inside of the tower going past; steps up to the right, with some missing
      const sp = 150, wx = t * sp, slope = 0.42, WT = ['#2f5c55', '#2b554f', '#274e49', '#234742', '#1f3f3b']; for (let y = 0; y < H; y++) px(X0, Y0 + y, W, 1, y % 20 === 0 ? '#15302d' : y % 20 === 1 ? '#3b6c63' : WT[Math.min(4, Math.floor(y / 36))]);
      for (let r = 0; r * 20 < H; r++) for (let i = -1; i < 16; i++) { const x = X0 + ((i * 34 + (r % 2) * 17 - wx * 0.6) % 510 + 510) % 510 - 34; px(x, Y0 + r * 20, 1, 20, '#15302d'); if (hash2(i, r, 6962) > 0.82) px(x + 1, Y0 + r * 20 + 2, 33, 17, 'rgba(120,190,170,0.08)'); }
      // the windows going by: the sea, a long way down, and what comes in through them
      for (let i = 0; i < 4; i++) { const x = X0 + ((i * 170 - wx * 0.6 + 60) % 680 + 680) % 680 - 100, y = Y0 + 16; px(x - 3, y - 3, 40, 58, '#17211f'); px(x - 2, y - 2, 38, 56, '#8a6a48'); px(x, y, 34, 52, '#1c2c5a'); px(x, y + 20, 34, 12, '#2c427c'); px(x, y + 30, 34, 22, '#16244c'); for (let j = 0; j < 5; j++) px(x + 3 + ((j * 13 + t * 8) % 26), y + 33 + j * 4, 5, 1, '#6c8cc8'); px(x + 24, y + 7, 4, 4, '#f4ecd0'); px(x + 16, y, 2, 52, '#8a6a48'); px(x, y + 25, 34, 2, '#8a6a48'); px(x - 5, y + 54, 44, 4, '#b08a5c'); g.globalAlpha = 0.07; for (let j = 0; j < 80; j += 2) px(x - j * 0.5, y + 58 + j, 34, 2, '#a8c8ff'); g.globalAlpha = 1; }
      const hx = cx - 60, fell0 = () => G.fell != null && t - G.fell < 0.45, gap = X => B.times.some(b => Math.abs((X - hx) + wx - b * sp) < 17), hyAt = X => fy + 6 - (X - hx) * slope; for (let X = X0 - 12 - (wx % 12); X < X0 + W + 12; X += 12) { if (gap(X + 6)) continue; const y = hyAt(X); for (let q = 0; q < 6; q++) px(X, y + q * 22, 12, 22, ['#5c463c', '#4c3a34', '#3e2f2c', '#322624', '#281e1e', '#1e1618'][q]); px(X, y, 12, 5, '#a87a50'); px(X, y, 12, 2, '#d8a878'); px(X, y, 12, 1, '#ffdca0'); px(X, y + 5, 12, 2, '#241818'); px(X, y, 1, 120, '#241818'); px(X + 5, y - 26, 2, 26, '#3c2c2a'); px(X, y - 28, 12, 3, '#8a5c3c'); px(X, y - 28, 12, 1, '#d8a878'); }
      const fr = Math.floor(t * 9) % 2, S = fell0() ? spr('hero', 'hurt') : up > 0 ? spr('hero', lift < 0.5 ? 'cfSpring' : 'cfFly') : spr('hero', fr ? 'cfSprint' : 'dash'), Q = spr('sister', fr ? 'runA' : 'runB'), won = G.hit.filter(q => q > 0).length, lost = G.hit.filter(q => q < 0).length, sx = hx + 120 - 9 * won + 14 * lost, fell = fell0(), bob = Math.abs(Math.sin(t * 14)) * 3, sg = B.times.some(b => Math.abs((sx - hx) + wx - b * sp) < 34); if (Q.w && sx < X0 + W + 20) sprDraw(g, Q, sx, hyAt(sx) + 2 - bob - (sg ? 16 : 0), lit); if (S.w) sprDraw(g, S, hx, hyAt(hx) + 3 - 28 * up - (up ? 0 : bob) + (fell ? 14 * Math.sin((t - G.fell) / 0.45 * Math.PI) : 0), lit);
    } else {
      // the book, going up and down a long way off, and the ring closing on it
      const sw = Math.sin(t * 1.5), bx = cx + 40 + 26 * Math.sin(t * 0.9), by = Y0 + 104 + 9 * sw; for (let y = 0; y < H; y++) px(X0, Y0 + y, W, 1, y < 74 ? ['#6c4c7c', '#a8627c', '#e08c6c', '#f8bc74'][Math.floor(y / 18.6)] : ['#3c4c7c', '#34447a', '#2c3c70', '#263466'][Math.min(3, Math.floor((y - 74) / 27))]); for (let i = 0; i < 70; i++) { const y = Y0 + 78 + 100 * hash2(i, 1, 6961), x = X0 + ((hash2(i, 2, 6961) * W + t * 12 * (0.4 + hash2(i, 3, 6961))) % W); px(x, y, 6 + 14 * hash2(i, 4, 6961), 1, i % 3 ? '#f8bc74' : '#5c74ac'); }
      px(bx - 11, by - 6, 22, 14, '#1c1020'); px(bx - 10, by - 5, 20, 12, '#7c2c4c'); px(bx - 9, by - 4, 18, 9, '#fff4dc'); px(bx, by - 4, 1, 9, '#c8a888'); for (let i = 0; i < 3; i++) { px(bx - 7, by - 2 + i * 2, 5, 1, '#a88878'); px(bx + 3, by - 2 + i * 2, 5, 1, '#a88878'); } for (let i = -14; i < 15; i += 3) px(bx + i, by + 7 + Math.sin(i + t * 5), 3, 1, '#ffe0b0');
      const d = B.times[0] - t, A = spr('archer', 'idle'); if (A.w) sprDraw(g, A, X0 + 60, Y0 + H + 6, lit); if (G.jump > 0) { const k = clamp((t - G.jump) / 0.16, 0, 1), good = G.hit[0] > 0, ex = good ? bx : bx + 34, ey = good ? by : by + 16; for (let i = 0; i < 40; i++) { const j = i / 40 * k; px(lerp(X0 + 78, ex, j), lerp(Y0 + H - 34, ey, j) - 26 * Math.sin(Math.PI * j) * (1 - 0.4 * k), 2, 1, '#e8c890'); } } else { g.restore(); cueRing(bx, by, Math.max(0, d) * 46, 'act', Math.abs(d) < 0.12); g.save(); g.beginPath(); g.rect(X0, Y0, W, H); g.clip(); }
    }
    g.restore();
    r2Panel(g, cx - 130, 62, 260, 20, { lean: 8 }); uiText(B.say, cx + 4, 76, { color: CREAM, align: 'center' }); if (B.times.length > 1) B.times.forEach((b, i) => { const x = cx - B.times.length * 9 + i * 18 + 4, y = Y0 + H + 10; px(x, y, 10, 10, '#0c080c'); px(x + 1, y + 1, 8, 8, G.hit[i] > 0 ? '#ffc860' : G.hit[i] < 0 ? '#4c3038' : '#241a20'); if (G.hit[i] > 0) px(x + 2, y + 2, 3, 2, '#fff4d0'); });
    cueKey(cx, Y0 + H + 36, 15, { letter: 'act', now: B.times.some(b => Math.abs(b - t) < 0.1), next: true, pd: 1 });
  };
})();
