'use strict';
// BOND TALKS (v0.67.0): docs/plan/done/24-area-2.md step 2, plan 13 section 3d, plan 12 section 9.
//
// From area 2's first campfire (js/area2.js: bondsBegin), every pair has a bond. Fights won with both of them on the
// field count for it (Bank.story.bonds[pair]). When a pair has fought together enough and both are at the fire, a
// "Bond talk" row comes up at a rest or the camp between acts: a short talk of their own about their running thing.
// Three per pair; the third ends with a pair move (js/pairmoves.js). One bond talk a fire. Never in area 1.
//
// A line may carry ask: [{ label, lines }]: a small choice, the lines after it are the chosen one's. A line may carry
// fx: a sound and a flash as it starts (her little lightning).
//
// Written first: the hero and the mage. "She asks. He dodges. She keeps a page on him and reads from it."

// (v0.70.4) Bond ranks. The user: "they'll need bond rank 5 (going through events and fighting with them in your party
// gives bond exp) and add a tutorial explaining bonds and what reward you get for getting them to 5. maybe some sort of
// small reward from 1-4 too?" A pair's bond points (Bank.story.bonds[pair]) come from fights won with both on the field
// (1, an elite 2, a boss 3) and from every event both are in the party for (1). Points make the rank, 0 to 5. Each
// rank from 1 to 4 gives both a small boost in fights they are both on the field for; rank 5 opens the last talk, and
// with it their pair move. A fighter with several bonds on the field uses the best one (the boosts don't stack).
const BOND_XP = [3, 7, 12, 18, 25];          // points for ranks 1 to 5
const BOND_TALK_AT = [1, 3, 5];          // the rank each talk needs
const BOND_PERKS = [
  null,
  { text: 'Both start fights with 1 more Focus.', mod: { startFocus: 1 } },
  { text: 'Both fill their ultimate ring 10% faster.', mod: { odRate: 0.1 } },
  { text: 'Both start fights with 2 more Focus.', mod: { startFocus: 1 } },          // (each rank adds to the one before)
  { text: 'Both fill their ultimate ring 20% faster.', mod: { odRate: 0.1 } },
  { text: 'Their last bond talk, and their pair move.' },
];
const BOND_GAIN = { fight: 1, elite: 2, boss: 3, event: 1 };
const bondPts = pair => (typeof Bank !== 'undefined' && Bank.story.bonds && Bank.story.bonds[pair]) || 0;
const bondRank = pair => BOND_XP.filter(n => bondPts(pair) >= n).length;
// points to every pair among these fighters; the ranks that went up, as [{ pair, rank }]
function bondGain(kinds, n) {
  const B = Bank.story.bonds, ups = []; if (!B || !n) return ups;
  const K = [...new Set(kinds)];
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
    const pair = bondKey(K[i], K[j]); if (!BOND_PAIRS.includes(pair)) continue;
    const r0 = bondRank(pair); B[pair] = (B[pair] || 0) + n;
    const r1 = bondRank(pair); if (r1 > r0) ups.push({ pair, rank: r1 });
  }
  return ups;
}
// a rank reached, said plainly: what it gives, and the talk it opens
function bondUpText(u) {
  const P = BOND_PERKS[u.rank], talk = BOND_TALKS[u.pair] && BOND_TALK_AT.includes(u.rank);
  return bondNames(u.pair) + ': bond rank ' + u.rank + '. ' + (u.rank < 5 ? P.text : '') + (talk ? (u.rank < 5 ? ' ' : '') + 'A bond talk is ready at a rest.' : '');
}
// the best bond a fighter has with someone else on the field
function bondBest(kind, field) { return Math.max(0, ...field.filter(k => k !== kind).map(k => bondRank(bondKey(kind, k)))); }

// (v0.86.1) all ten pairs rewritten in the plainer way (docs/plan/14-writing-style.md section 11): each pair's three
// talks are about one thing between those two, and it moves on from talk to talk; one joke a talk at most, never last.
const BOND_TALKS = {
  'hero+mage': [
    // 1: the page
    [
      { who: 'mage', mood: 'neutral', text: "So, I started a page on you. In my book." },
      { who: 'hero', mood: 'neutral', text: "Why?" },
      { who: 'mage', mood: 'worried', text: "I write down everyone I meet up here. Just in case they don't... you know. Come back down." },
      { who: 'hero', mood: 'half', text: "What's on mine?" },
      { who: 'mage', mood: 'pout', text: "Well, I drew you. The hair came out all right. I had to start over on the sword." },
      { who: 'mage', mood: 'determined', text: "Did somebody back home teach you how to use it?" },
      { who: 'hero', mood: 'neutral', text: "Yeah, the old man in the yard." },
      { who: 'mage', mood: 'neutral', text: "Were you very young when you started?" },
      { who: 'hero', mood: 'neutral', text: "Little enough he had to help me lift it." },
      { who: 'mage', mood: 'happy', text: "Here, show me how he held your hands. I'll draw that on the next page." },
    ],
    // 2: the counting (a choice)
    [
      { who: 'mage', mood: 'neutral', text: "You count stuff, you know that? Like your steps, or your swings." },
      { who: 'hero', mood: 'neutral', text: "Do I?" },
      { who: 'mage', mood: 'determined', text: "Under your breath. You did it all through the last fight." },
      { who: 'mage', mood: 'neutral', text: "Why do you do that?",
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'half', text: '...It keeps my head quiet.', cps: 18 },
            { who: 'mage', mood: 'worried', text: 'Quiet from what?' },
            { who: 'hero', mood: 'neutral', text: 'I don\'t know. Just quiet.' },
            { who: 'mage', mood: 'neutral', text: "Okay. I won't write that one down." },
          ] },
          { label: 'Dodge it', lines: [
            { who: 'hero', mood: 'deadpan', text: 'Nine.' },
            { who: 'mage', mood: 'pout', text: 'Nine what?' },
            { who: 'hero', mood: 'half', text: 'That\'s how many questions you\'ve asked tonight.' },
            { who: 'mage', mood: 'worried', text: "You count more after a bad fight. I noticed that too." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'mage', mood: 'determined', text: "Hold your sword up for me. A bit higher. There, see it?" },
      { who: 'hero', mood: 'neutral', text: "See what?" },
      { who: 'mage', mood: 'neutral', text: "The flame. Watch which way it leans when I move my hand." },
      { who: 'hero', mood: 'worried', text: "Wait, is that lightning?" },
      { who: 'mage', mood: 'casting', text: "A little bit. Don't move." },
      { who: 'hero', mood: 'surprised', text: '...', fx: 'zap', cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Look! I took my hand away and it's still in there!" },
      { who: 'hero', mood: 'smirk', text: "How long do you think it'll stay?" },
      { who: 'mage', mood: 'happy', text: "I don't know. Hold it there, I'll count." },
    ],
  ],
  // (v0.69.0) the hero and the duelist. The duelist shows him a step he didn't ask for; the hero practises it alone;
  // the third talk is where they work out Crossfire: the sword thrown back and forth.
  'hero+duelist': [
    // 1: the step
    [
      { who: 'duelist', mood: 'neutral', text: "You plant your feet before every cut, you know." },
      { who: 'hero', mood: 'neutral', text: "So I don't fall over." },
      { who: 'duelist', mood: 'smirk', text: "So they know where you're gonna be. Lean forward a little. Now step." },
      { who: 'hero', mood: 'deadpan', text: "...I stepped." },
      { who: 'duelist', mood: 'neutral', text: "You stomped. Make it smaller, like the ground is ice." },
      { who: 'hero', mood: 'neutral', text: "I didn't ask." },
      { who: 'duelist', mood: 'bow', text: "I know. I'll just do it slow, twice. You don't have to watch." },
      { who: 'duelist', mood: 'neutral', text: "It took me a whole winter to get it. You'll be quicker." },
      { who: 'hero', mood: 'half', text: "...Do it again. Slower." },
    ],
    // 2: caught practising (a choice)
    [
      { who: 'duelist', mood: 'smirk', text: "You were up before the rest of us this morning." },
      { who: 'hero', mood: 'neutral', text: "Couldn't sleep." },
      { who: 'duelist', mood: 'neutral', text: "You were doing the step. Over by the trees." },
      { who: 'hero', mood: 'half', text: "...Was I?" },
      { who: 'duelist', mood: 'neutral', text: "Your back foot's late. Turn it out a little. Yeah, like that.",
        ask: [
          { label: 'Thank him', lines: [
            { who: 'hero', mood: 'neutral', text: 'Thanks.' },
            { who: 'duelist', mood: 'surprised', text: "...Oh. Sure, man." },
            { who: 'duelist', mood: 'neutral', text: "Same time tomorrow? I'm usually up." },
          ] },
          { label: 'Say nothing', lines: [
            { who: 'hero', mood: 'neutral', text: '...' },
            { who: 'duelist', mood: 'smirk', text: "Okay. Never happened, got it." },
            { who: 'duelist', mood: 'neutral', text: "Work on the back foot tomorrow." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'duelist', mood: 'smirk', text: "Can I hold your sword?" },
      { who: 'hero', mood: 'worried', text: "Why?" },
      { who: 'duelist', mood: 'neutral', text: "You keep shifting your grip halfway through the step. I want to feel where the weight is." },
      { who: 'hero', mood: 'neutral', text: "The hilt gets hot. You'll drop it." },
      { who: 'duelist', mood: 'sly', text: "Let me try it once. Toss it to me on the turn and I'll take the cut while you step in." },
      { who: 'hero', mood: 'half', text: "Which step?" },
      { who: 'duelist', mood: 'smirk', text: "That little sideways one you do now. I tried it this morning." },
      { who: 'hero', mood: 'deadpan', text: "That's the one you showed me." },
      { who: 'duelist', mood: 'bow', text: "Mine goes straight forward. You've changed it a bit. Here, let me have a go." },
      { who: 'hero', mood: 'smirk', text: "Bring it back." },
    ],
  ],
  // (v0.70.0) the hero and the archer: who talks less, a miss, and Sunfall
  'hero+archer': [
    // 1: the count
    [
      { who: 'archer', mood: 'neutral', text: "I've got eleven arrows left." },
      { who: 'hero', mood: 'neutral', text: "You'll find more." },
      { who: 'archer', mood: 'neutral', text: "Where?" },
      { who: 'hero', mood: 'neutral', text: "...In them?" },
      { who: 'archer', mood: 'neutral', text: "Some. Most of them snap." },
      { who: 'hero', mood: 'neutral', text: '...' },
      { who: 'archer', mood: 'neutral', text: "You ever pull one out for me, don't twist it." },
      { who: 'hero', mood: 'half', text: "I know. I've been keeping the broken ones, too." },
      { who: 'archer', mood: 'grin', text: "Oh. Thanks. I can use the feathers." },
    ],
    // 2: the miss (a choice)
    [
      { who: 'archer', mood: 'sulking', text: "I missed one today. The one by the rocks." },
      { who: 'hero', mood: 'neutral', text: "Didn't see." },
      { who: 'archer', mood: 'neutral', text: "Yes, you did. You looked away so I wouldn't know you saw." },
      { who: 'hero', mood: 'half', text: "I thought you'd want me to leave it alone.",
        ask: [
          { label: 'Say something', lines: [
            { who: 'hero', mood: 'neutral', text: 'You hit the next two.' },
            { who: 'archer', mood: 'neutral', text: 'I was mad by then.' },
            { who: 'hero', mood: 'neutral', text: 'Still counts.' },
            { who: 'archer', mood: 'grin', text: '...Yeah. It does.' },
          ] },
          { label: "Don't", lines: [
            { who: 'hero', mood: 'neutral', text: "..." },
            { who: 'archer', mood: 'neutral', text: "Thanks." },
            { who: 'archer', mood: 'neutral', text: 'Next time I miss, do the same thing.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'archer', mood: 'aiming', text: "Your sword catches fire." },
      { who: 'hero', mood: 'neutral', text: "When it wants to." },
      { who: 'archer', mood: 'neutral', text: "Could it light an arrow?" },
      { who: 'hero', mood: 'worried', text: "Probably. Why?" },
      { who: 'archer', mood: 'neutral', text: "I shoot one straight up, really high. You meet it at the top." },
      { who: 'hero', mood: 'half', text: "How am I supposed to get up there?" },
      { who: 'archer', mood: 'cocky', text: "Same way you got up on that ledge when I yelled for help." },
      { who: 'hero', mood: 'deadpan', text: "I had a running start." },
      { who: 'archer', mood: 'neutral', text: "I'll give you room. Cut it on the way down, see if it splits like the fire off your blade." },
      { who: 'hero', mood: 'smirk', text: "From one arrow?" },
      { who: 'archer', mood: 'neutral', text: "From one. I'm keeping the rest." },
      { who: 'hero', mood: 'neutral', text: "Yeah. Let's try it." },
    ],
  ],
  // (v0.70.0) the hero and the healer: she feeds him and he listens, why he listens, and Dawnbreak
  'hero+healer': [
    // 1: the blanket
    [
      { who: 'healer', mood: 'stern', text: "Sit. You're bleeding." },
      { who: 'hero', mood: 'neutral', text: "It's not bad." },
      { who: 'healer', mood: 'stern', text: "You're getting blood on my blanket. Give me your arm." },
      { who: 'hero', mood: 'half', text: "It's my blanket." },
      { who: 'healer', mood: 'teasing', text: "Oh. I wondered where that patch came from. Sit still a minute." },
      { who: 'hero', mood: 'neutral', text: '...' },
      { who: 'healer', mood: 'smile', text: "There we go. This might sting." },
      { who: 'hero', mood: 'neutral', text: "Didn't feel it." },
      { who: 'healer', mood: 'amused', text: "You pulled away. Here, hold this end for me." },
      { who: 'healer', mood: 'smile', text: "A little tighter. There. You can let go now." },
    ],
    // 2: why he listens (a choice)
    [
      { who: 'healer', mood: 'tired', text: "You always sit way out at the edge of the light." },
      { who: 'hero', mood: 'neutral', text: "Someone has to watch." },
      { who: 'healer', mood: 'neutral', text: "Someone else can watch. Come closer." },
      { who: 'hero', mood: 'neutral', text: '...' },
      { who: 'healer', mood: 'surprised', text: "Oh. Usually I have to ask twice. What made you change your mind?",
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'neutral', text: "Someone used to call me in like that when it was time to eat." },
            { who: 'healer', mood: 'sad', text: '...Who?' },
            { who: 'hero', mood: 'neutral', text: 'It was a long time ago.' },
            { who: 'healer', mood: 'smile', text: "You can tell me about them some other night. Here, there's room." },
          ] },
          { label: 'Shrug', lines: [
            { who: 'hero', mood: 'neutral', text: "You're usually right." },
            { who: 'healer', mood: 'amused', text: 'Usually?' },
            { who: 'healer', mood: 'smile', text: "I'll take it. Move your knee over, you're sitting on my skirt." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'healer', mood: 'neutral', text: "I've been trying to remember the last verse of the morning song. We used to race through it in winter." },
      { who: 'hero', mood: 'neutral', text: "Why in winter?" },
      { who: 'healer', mood: 'smile', text: "We sang outside until the light came up. Three verses, if we got it right." },
      { who: 'hero', mood: 'worried', text: "I'd freeze standing there that long." },
      { who: 'healer', mood: 'teasing', text: "We used to march in place. Actually, you could keep moving while I sing." },
      { who: 'healer', mood: 'neutral', text: "Hang on, your sword lit up when I hummed that bit. Hold it out. I'll try the whole song." },
      { who: 'hero', mood: 'half', text: "What do you want me to do when it lights up?" },
      { who: 'healer', mood: 'stern', text: "Wait till the third verse, then bring it down. I'll give you a nod." },
      { who: 'healer', mood: 'worried', text: "...If I remember how it goes." },
      { who: 'hero', mood: 'neutral', text: "Start at the beginning. I'll listen." },
      { who: 'healer', mood: 'smile', text: "All right. Come sit by me." },
    ],
  ],
  // (v0.70.5) the six pairs without the hero, from plan 27 section 5 and plan 12's running things. Each third talk is
  // where their pair move comes from (docs/plan/done/28-pair-moves-round-two.md).
  // The mage and the duelist: "She wants to know what's under the mask. He gives her a new, sillier answer every time."
  'mage+duelist': [
    // 1: the scar
    [
      { who: 'mage', mood: 'neutral', text: "Can I ask about the mask?" },
      { who: 'duelist', mood: 'smirk', text: "Everyone does. Go ahead." },
      { who: 'mage', mood: 'determined', text: "What's under it?" },
      { who: 'duelist', mood: 'sly', text: "A scar. A big one." },
      { who: 'mage', mood: 'pout', text: "That's too easy. Is it true?" },
      { who: 'duelist', mood: 'neutral', text: "No." },
      { who: 'mage', mood: 'surprised', text: "Then why'd you say it?" },
      { who: 'duelist', mood: 'neutral', text: "It's what people expect. Usually they stop asking after that." },
      { who: 'mage', mood: 'neutral', text: "Well, I didn't. I'm writing 'scar' with a question mark." },
      { who: 'duelist', mood: 'bow', text: "Fair enough." },
    ],
    // 2: worse answers (a choice: which one she believes)
    [
      { who: 'mage', mood: 'determined', text: "New day. What's under the mask?" },
      { who: 'duelist', mood: 'sly', text: "Another mask. A smaller one." },
      { who: 'mage', mood: 'pout', text: "And under that?" },
      { who: 'duelist', mood: 'smirk', text: "My brother's face. We swapped." },
      { who: 'mage', mood: 'surprised', text: "Wow, you worked on that one." },
      { who: 'duelist', mood: 'laughing', text: "All morning." },
      { who: 'mage', mood: 'neutral', text: "Okay, I get to believe one of them.",
        ask: [
          { label: 'The small mask', lines: [
            { who: 'mage', mood: 'neutral', text: "The small mask. Does it ever come off?" },
            { who: 'duelist', mood: 'neutral', text: "...Not in front of people." },
            { who: 'mage', mood: 'happy', text: "Then I'll stop asking in front of people." },
          ] },
          { label: 'The brother', lines: [
            { who: 'mage', mood: 'worried', text: "Wait, do you actually have a brother?" },
            { who: 'duelist', mood: 'neutral', text: "Can we leave my family out of it? I haven't been home in a long time." },
            { who: 'mage', mood: 'sad', text: "Sorry. I thought we were still playing." },
          ] },
          { label: 'Neither', lines: [
            { who: 'mage', mood: 'determined', text: "Neither. You're stalling." },
            { who: 'duelist', mood: 'neutral', text: "...Yeah. A little." },
            { who: 'mage', mood: 'neutral', text: "That's okay. I'll ask again tomorrow." },
          ] },
        ] },
    ],
    // 3: someone tired, and the ramp of ice (Rime Spiral)
    [
      { who: 'mage', mood: 'neutral', text: "I stopped guessing. I went back and read what I'd written down." },
      { who: 'duelist', mood: 'surprised', text: "How many pages have I got?" },
      { who: 'mage', mood: 'neutral', text: "Two. You told me once you broke your nose skating. I just realized I never asked how." },
      { who: 'duelist', mood: 'neutral', text: "...", cps: 4 },
      { who: 'mage', mood: 'worried', text: "We can skip that one too, if you like." },
      { who: 'duelist', mood: 'bow', text: "No, you can ask. I'm trying to remember which fall it was." },
      { who: 'duelist', mood: 'neutral', text: "Oh, I remember. Went backwards off the bank and caught my nose on my own knee. Here, I'll show you." },
      { who: 'mage', mood: 'surprised', text: "The jump, you mean? There's no ice here." },
      { who: 'duelist', mood: 'smirk', text: "Freeze me a ramp. Going round and up, like a stair.", fx: 'frost' },
      { who: 'mage', mood: 'determined', text: "Up to where?" },
      { who: 'duelist', mood: 'neutral', text: "Keep building it just ahead of me and I'll skate it. Just don't stop." },
      { who: 'mage', mood: 'worried', text: "And at the top?" },
      { who: 'duelist', mood: 'sly', text: "I jump. This time I'll keep my knees down. You break the ice out from under me." },
      { who: 'mage', mood: 'happy', text: "Hang on. Let me draw where you'll land." },
    ],
  ],
  // The mage and the archer: "The mage names the monsters. The archer won't use the names. Then one day she does."
  'mage+archer': [
    // 1: that one
    [
      { who: 'mage', mood: 'happy', text: "That jumpy one nearly got away today. I'm calling it a Hopper." },
      { who: 'archer', mood: 'neutral', text: "Don't name them." },
      { who: 'mage', mood: 'pout', text: "Why not?" },
      { who: 'archer', mood: 'neutral', text: "You name it, you wait a breath before you hit it. Then it bites you." },
      { who: 'mage', mood: 'worried', text: "I don't wait." },
      { who: 'archer', mood: 'neutral', text: "You did today. Half a breath." },
      { who: 'mage', mood: 'neutral', text: "...Okay. Maybe half." },
      { who: 'archer', mood: 'neutral', text: "So don't name it. Just say 'that one.'" },
      { who: 'mage', mood: 'determined', text: "It can be Hopper in the book, just not out loud. Deal?" },
      { who: 'archer', mood: 'neutral', text: "Deal." },
    ],
    // 2: almost (a choice: push or not)
    [
      { who: 'archer', mood: 'neutral', text: "I shot one by the river. Long neck, with stripes." },
      { who: 'mage', mood: 'happy', text: "A Ribbon Neck!" },
      { who: 'archer', mood: 'neutral', text: "...", cps: 4 },
      { who: 'mage', mood: 'surprised', text: "You said it like that on purpose, so I'd say it." },
      { who: 'archer', mood: 'sulking', text: "It's that one." },
      { who: 'mage', mood: 'determined', text: "You almost said the name.",
        ask: [
          { label: 'Push', lines: [
            { who: 'mage', mood: 'neutral', text: "Say it once. Nobody's listening." },
            { who: 'archer', mood: 'sulking', text: "No." },
            { who: 'mage', mood: 'worried', text: "Why not?" },
            { who: 'archer', mood: 'neutral', text: "Then it's a thing with a name. I'd rather not know what they are." },
          ] },
          { label: 'Let it go', lines: [
            { who: 'mage', mood: 'neutral', text: "All right. That one, with the stripes." },
            { who: 'archer', mood: 'surprised', text: "...Thanks." },
            { who: 'archer', mood: 'neutral', text: "It was a good shot. If you're writing it down." },
          ] },
        ] },
    ],
    // 3: a name out loud (Thunderline)
    [
      { who: 'archer', mood: 'neutral', text: "I'm down to six arrows. Used most of them on the biters." },
      { who: 'mage', mood: 'surprised', text: "...What did you call them?" },
      { who: 'archer', mood: 'surprised', text: "...", cps: 4 },
      { who: 'archer', mood: 'sulking', text: "Don't write that down." },
      { who: 'mage', mood: 'happy', text: "I won't. I'll just remember it." },
      { who: 'archer', mood: 'neutral', text: "You were drawing my bow, weren't you? Let me see." },
      { who: 'mage', mood: 'determined', text: "It's not finished. What are those little caps on the ends?" },
      { who: 'archer', mood: 'neutral', text: "Ash wood, with iron on the tips." },
      { who: 'mage', mood: 'casting', text: "Iron draws lightning.", fx: 'storm' },
      { who: 'archer', mood: 'surprised', text: "You want to hit me with lightning." },
      { who: 'mage', mood: 'neutral', text: "Your bow! You hold it up, I call it down, and you take it to them. You're faster than I am." },
      { who: 'archer', mood: 'aiming', text: "Then don't hold back." },
      { who: 'mage', mood: 'worried', text: "It's gonna sting." },
      { who: 'archer', mood: 'grin', text: "Do it. I can take it." },
    ],
  ],
  // The mage and the healer: "They trade spells for songs, and talk about the other three."
  'mage+healer': [
    // 1: the trade
    [
      { who: 'healer', mood: 'smile', text: "Teach me a spell, and I'll teach you a song." },
      { who: 'mage', mood: 'happy', text: "Deal! Song first." },
      { who: 'healer', mood: 'neutral', text: "Start low, then go up. I'll sing it with you this time." },
      { who: 'mage', mood: 'determined', text: "La... laaa." },
      { who: 'healer', mood: 'amused', text: "A little lower on the first one. Here, try it without me." },
      { who: 'mage', mood: 'pout', text: "That's as low as I go." },
      { who: 'mage', mood: 'casting', text: "Your turn. Try a little frost. Point at the pot and push." },
      { who: 'healer', mood: 'surprised', text: "Oh. My sleeve.", fx: 'frost' },
      { who: 'mage', mood: 'worried', text: "Sorry! Don't move, it'll crack." },
      { who: 'healer', mood: 'amused', text: "It's frozen to my knee." },
      { who: 'mage', mood: 'worried', text: "Hold still, hold still. Give me a minute." },
    ],
    // 2: the other three (a choice: who first)
    [
      { who: 'healer', mood: 'stern', text: "Can I see the page you were writing at dinner?" },
      { who: 'mage', mood: 'neutral', text: "Which one? I did three tonight." },
      { who: 'healer', mood: 'neutral', text: "The one with the little faces down the side. Let me see who you've got there.",
        ask: [
          { label: '{hero}', lines: [
            { who: 'mage', mood: 'neutral', text: "That's {hero} with his second bowl. He never comes back for seconds when I cook." },
            { who: 'healer', mood: 'smile', text: "He'd been walking all day. He'd have eaten anything tonight." },
            { who: 'mage', mood: 'worried', text: "He left half of mine yesterday. Do you think I put in too much salt?" },
            { who: 'healer', mood: 'neutral', text: "What did you put in it? Start at the beginning." },
          ] },
          { label: 'Simon', lines: [
            { who: 'mage', mood: 'neutral', text: "See, I can't get Simon's mouth right. Does he usually take his mask off to eat?" },
            { who: 'healer', mood: 'amused', text: "Halfway. Like a lid." },
            { who: 'mage', mood: 'neutral', text: "I saw him take it right off yesterday. He hardly said a word." },
            { who: 'healer', mood: 'smile', text: "He had a mouthful of bread, Sophie. I couldn't even get him to pass the butter." },
          ] },
          { label: 'Tess', lines: [
            { who: 'healer', mood: 'worried', text: "Is that Tess on watch? She'll have been up all night again." },
            { who: 'mage', mood: 'worried', text: "She told me she slept till morning." },
            { who: 'healer', mood: 'tired', text: "I know. I've heard her out there walking round the fire." },
            { who: 'mage', mood: 'neutral', text: "Should we do something?" },
            { who: 'healer', mood: 'smile', text: "I'll go sit with her tonight. I wasn't sleeping much either." },
          ] },
        ] },
    ],
    // 3: both at once (Tide Hymn)
    [
      { who: 'mage', mood: 'determined', text: "One more try. Your song and my spell at the same time." },
      { who: 'healer', mood: 'smile', text: "On three. Watch the water in the pot." },
      { who: 'mage', mood: 'happy', text: "One, two... three!" },
      { who: 'healer', mood: 'surprised', text: "...Sophie, look underneath it.", fx: 'splash', cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Why's the fire running down the sides?" },
      { who: 'healer', mood: 'surprised', text: "That's the water! You lifted it right out of the pot. The glow's from my song." },
      { who: 'mage', mood: 'happy', text: "It went around the pot twice!" },
      { who: 'healer', mood: 'neutral', text: "Again. Slower this time, I want to see where it goes." },
      { who: 'mage', mood: 'determined', text: "Could we get it to go round all of us?" },
      { who: 'healer', mood: 'smile', text: "Then I'll need a longer song. I know one." },
    ],
  ],
  // The duelist and the archer: "She is the only one who never claps. He likes her for it, and asks her what he got wrong."
  'duelist+archer': [
    // 1: no clap
    [
      { who: 'duelist', mood: 'smirk', text: "Did you see the spin? The last one?" },
      { who: 'archer', mood: 'neutral', text: "Yes." },
      { who: 'duelist', mood: 'neutral', text: "Everyone clapped but you." },
      { who: 'archer', mood: 'neutral', text: "I don't clap for stuff that nearly gets you killed." },
      { who: 'duelist', mood: 'surprised', text: "...Nearly?" },
      { who: 'archer', mood: 'neutral', text: "There was a bird behind you. I shot it while you were bowing." },
      { who: 'duelist', mood: 'neutral', text: "I thought you were aiming past me. How close was it?" },
      { who: 'archer', mood: 'neutral', text: "Close enough that I got a feather in your collar. It's still there." },
    ],
    // 2: the left foot (a choice)
    [
      { who: 'duelist', mood: 'neutral', text: "Okay. What else was wrong with it?" },
      { who: 'archer', mood: 'neutral', text: "Your left foot lands late." },
      { who: 'duelist', mood: 'surprised', text: "Late?" },
      { who: 'archer', mood: 'neutral', text: "By half a step. Something fast would get you there." },
      { who: 'duelist', mood: 'laughing', text: "Two years I've been doing that spin, and nobody said anything." },
      { who: 'duelist', mood: 'sly', text: "I'm going to have to learn that landing all over again.",
        ask: [
          { label: 'Ask for more', lines: [
            { who: 'duelist', mood: 'neutral', text: "What else? Go on." },
            { who: 'archer', mood: 'neutral', text: "You look at the crowd before you land." },
            { who: 'duelist', mood: 'surprised', text: "...I do, don't I?" },
            { who: 'archer', mood: 'neutral', text: "Look at what you're hitting." },
          ] },
          { label: 'Try it now', lines: [
            { who: 'duelist', mood: 'smirk', text: "Watch. Left foot first.", fx: 'skate' },
            { who: 'duelist', mood: 'sly', text: "Better?" },
            { who: 'archer', mood: 'neutral', text: "Worse." },
            { who: 'duelist', mood: 'neutral', text: "Tomorrow, then. Same place." },
          ] },
        ] },
    ],
    // 3: fast enough (Arrowstep)
    [
      { who: 'duelist', mood: 'smirk', text: "I fixed the foot. It only took me nine days." },
      { who: 'archer', mood: 'neutral', text: "Show me." },
      { who: 'duelist', mood: 'bow', text: "No crowd this time. Just you.", fx: 'skate' },
      { who: 'archer', mood: 'neutral', text: "...", cps: 4 },
      { who: 'duelist', mood: 'sly', text: "Well?" },
      { who: 'archer', mood: 'neutral', text: "Better. Think you could land on something narrower?" },
      { who: 'duelist', mood: 'surprised', text: "How narrow?" },
      { who: 'archer', mood: 'aiming', text: "An arrow. I could put one right under your foot as you come down." },
      { who: 'duelist', mood: 'neutral', text: "While it's still moving?" },
      { who: 'archer', mood: 'neutral', text: "If you push off fast enough. I'll have the next one ready." },
      { who: 'duelist', mood: 'smirk', text: "...Okay. Just aim them somewhere I can land." },
    ],
  ],
  // The duelist and the healer: "She talks to him the same way with the mask on or off."
  'duelist+healer': [
    // 1: the bowl (his mask off)
    [
      { who: 'healer', mood: 'smile', text: "Here's your bowl. Both hands." },
      { who: 'duelistBare', mood: 'surprised', text: "Oh. Thanks." },
      { who: 'healer', mood: 'neutral', text: "Is it too hot?" },
      { who: 'duelistBare', mood: 'neutral', text: "No, it's fine. You didn't say anything." },
      { who: 'healer', mood: 'neutral', text: "About what?" },
      { who: 'duelistBare', mood: 'neutral', text: "My face. People usually do." },
      { who: 'healer', mood: 'surprised', text: "Oh! I thought you wanted me to keep quiet about it." },
      { who: 'duelistBare', mood: 'laughing', text: "I do. Sorry, I just kept waiting for you to say something." },
      { who: 'healer', mood: 'stern', text: "I'll tell you if you get any on your chin." },
    ],
    // 2: on, off, on (a choice: ask her or not)
    [
      { who: 'duelist', mood: 'smirk', text: "Soup's good." },
      { who: 'healer', mood: 'smile', text: "More?" },
      { who: 'duelistBare', mood: 'neutral', text: "Hang on. Can you hear me all right over there?" },
      { who: 'healer', mood: 'smile', text: "Yes, I can hear you. Is something wrong?" },
      { who: 'duelist', mood: 'sly', text: "How about now? Can you hear a difference?" },
      { who: 'healer', mood: 'amused', text: "You've had that mask on and off three times. Are you trying to show me something?",
        ask: [
          { label: 'Ask her', lines: [
            { who: 'duelistBare', mood: 'neutral', text: "Do I sound different with it off? Be honest." },
            { who: 'healer', mood: 'neutral', text: "A little. I can hear you take a breath before you speak." },
            { who: 'duelistBare', mood: 'surprised', text: "You can hear that?" },
            { who: 'healer', mood: 'smile', text: "Yes. I used to sing next to a girl who did it. May I have your bowl?" },
          ] },
          { label: 'Let it go', lines: [
            { who: 'duelist', mood: 'neutral', text: "More, please." },
            { who: 'healer', mood: 'teasing', text: "That's your third bowl." },
            { who: 'duelistBare', mood: 'neutral', text: "I know. Thanks." },
          ] },
        ] },
    ],
    // 3: skate while she rings (Great Bell)
    [
      { who: 'healer', mood: 'neutral', text: "Can I ask you for something?" },
      { who: 'duelist', mood: 'neutral', text: "Sure." },
      { who: 'healer', mood: 'smile', text: "Will you skate for me? I want to see if I can keep time with you on the bell." },
      { who: 'duelist', mood: 'surprised', text: "On the pond? Right now?" },
      { who: 'healer', mood: 'stern', text: "It's frozen. I checked." },
      { who: 'duelist', mood: 'sly', text: "Mask on or off?" },
      { who: 'healer', mood: 'amused', text: "Up to you. I need to see your feet." },
      { who: 'duelistBare', mood: 'smirk', text: "...Off, then." },
      { who: 'healer', mood: 'neutral', text: "I'll ring on the turns. Give me a chance to catch up if you go faster." },
      { who: 'duelistBare', mood: 'neutral', text: "What if you miss one?" },
      { who: 'healer', mood: 'smile', text: "Keep going. I'll come in on the next." },
    ],
  ],
  // The archer and the healer: "They disagree about the wound more than anyone. They are also each other's best friend."
  'archer+healer': [
    // 1: one blanket
    [
      { who: 'healer', mood: 'stern', text: "Move over. It's my blanket too." },
      { who: 'archer', mood: 'neutral', text: "Half. Not that half." },
      { who: 'healer', mood: 'teasing', text: "You're on the warm side." },
      { who: 'archer', mood: 'grin', text: "I got here first." },
      { who: 'healer', mood: 'neutral', text: "You still want it shut, don't you." },
      { who: 'archer', mood: 'neutral', text: "Yes. Tomorrow, if I could." },
      { who: 'healer', mood: 'worried', text: "Even if nobody knows what closing it does?" },
      { who: 'archer', mood: 'neutral', text: "I know what comes out of it." },
      { who: 'healer', mood: 'neutral', text: "Not yet. Move over." },
      { who: 'archer', mood: 'sulking', text: "...Fine." },
    ],
    // 2: worse, and one falls asleep (a choice: which)
    [
      { who: 'archer', mood: 'determined', text: "Every night it's open, more of them come down." },
      { who: 'healer', mood: 'stern', text: "And what if shutting it hurts someone?" },
      { who: 'archer', mood: 'neutral', text: "Then it hurts." },
      { who: 'healer', mood: 'angry', text: "You don't mean that." },
      { who: 'archer', mood: 'sulking', text: "I mean most of it." },
      { who: 'healer', mood: 'tired', text: "We're both too tired for this.",
        ask: [
          { label: 'Tess nods off', lines: [
            { who: 'archer', mood: 'neutral', text: "Most of it... is...", cps: 10 },
            { who: 'healer', mood: 'amused', text: "And she's asleep. In the middle of a sentence." },
            { who: 'healer', mood: 'smile', text: "Not yet. Goodnight." },
          ] },
          { label: 'Celestia nods off', lines: [
            { who: 'healer', mood: 'tired', text: "If we just... wait a...", cps: 10 },
            { who: 'archer', mood: 'sulking', text: "Great. Now she's asleep on my arm." },
            { who: 'archer', mood: 'neutral', text: "...Fine. Not yet." },
          ] },
        ] },
    ],
    // 3: after this (Night Hunt)
    [
      { who: 'archer', mood: 'neutral', text: "I still want it shut." },
      { who: 'healer', mood: 'neutral', text: "And I still say not yet." },
      { who: 'archer', mood: 'neutral', text: "After this, we fight about it properly." },
      { who: 'healer', mood: 'smile', text: "After this. With shouting." },
      { who: 'archer', mood: 'grin', text: "You don't shout." },
      { who: 'healer', mood: 'teasing', text: "I'll practice. How's this? Oh, Te-ess..." },
      { who: 'healer', mood: 'healing', text: "Oh, wait. Lift your bow a second. The string's caught on my lantern." },
      { who: 'archer', mood: 'surprised', text: "There. You sang my name. Wait, why's the string still glowing?" },
      { who: 'healer', mood: 'neutral', text: "I must've lit it up when I sang. Try an arrow. Let's see if the light goes with it." },
      { who: 'archer', mood: 'aiming', text: "...", fx: 'twang', cps: 4 },
      { who: 'archer', mood: 'surprised', text: "It's still glowing. Way out there in the dark." },
      { who: 'healer', mood: 'stern', text: "I can still see it too. Let me try the low part this time." },
    ],
  ],
};

// ---------------------------------------------------------------- the bond itself
const bondSeen = pair => (Bank.story.bonds && Bank.story.bonds.lv && Bank.story.bonds.lv[pair]) || 0;
const bondNames = pair => pair.split('+').map(k => k === 'hero' ? '{hero}' : KITS[k].name).join(' and ');
// the talk due at this fire, if any: { pair, n }
function bondDue(s) {
  const B = Bank.story.bonds;
  if (!B || !s || (s.act || 1) <= 3) return null;
  if (s.bondAt === (s.actCamp ? 'camp' + s.act : s.at)) return null;          // (one a fire)
  const here = k => k === 'hero' || (s.party || []).some(p => p.kind === k);
  for (const pair of Object.keys(BOND_TALKS)) {
    const n = bondSeen(pair), [a, b] = pair.split('+');
    if (n < BOND_TALKS[pair].length && here(a) && here(b) && bondRank(pair) >= BOND_TALK_AT[n]) return { pair, n };
  }
  return null;
}
// a talk heard: the bond goes up; the third teaches their pair move
function bondDone(pair) {
  const B = Bank.story.bonds; if (!B) return null;
  B.lv = Object.assign({}, B.lv || {}); B.lv[pair] = (B.lv[pair] || 0) + 1;
  let learned = null;
  if (B.lv[pair] >= BOND_TALKS[pair].length && typeof PAIR_MOVES !== 'undefined' && PAIR_MOVES[pair]) {
    B.moves = (B.moves || []).filter(k => k !== pair).concat(pair); learned = PAIR_MOVES[pair];
  }
  Bank.save();
  return learned;
}

// ---------------------------------------------------------------- at the fire: the row
if (typeof RunUI !== 'undefined') {
  const rRows = RunUI.rows;
  RunUI.rows = function () {
    const R = rRows.call(this), s = Run.s;
    if (this.mode !== 'rest' || !s) return R;
    const due = bondDue(s);
    if (!due) return R;
    const row = { label: 'Bond talk', sub: bondNames(due.pair) + (due.n === BOND_TALKS[due.pair].length - 1 ? ': the last one' : ''), act: () => bondTalk(s, due) };
    const at = R.findIndex(r => r.label === 'Talk' || r.label === 'Go home');
    return at < 0 ? R.concat(row) : R.slice(0, at).concat(row, R.slice(at));
  };
}
function bondTalk(s, due) {
  s.bondAt = s.actCamp ? 'camp' + s.act : s.at;
  let L = BOND_TALKS[due.pair][due.n].map(L => Object.assign({}, L));
  // (plan 42) the last talk's last three lines are said over the user's painting of that moment (bond.MOVE,
  // js/art2-data.js), played as a one-picture cutscene once the talk at the fire ends
  const pic = bondPic(due.pair);
  CampTalk.bondTail = null;
  if (pic && due.n === BOND_TALKS[due.pair].length - 1 && L.length > 4) { CampTalk.bondTail = L.slice(-3); L = L.slice(0, -3); }
  CampTalk.say(L);
  CampTalk.bond = due.pair; CampTalk.askSel = 0;
}
// the painting of a pair's bond moment, by their pair move's name (bond.firestorm, ...)
function bondPic(pair) {
  const id = typeof PAIR_MOVES !== 'undefined' && PAIR_MOVES[pair], m = id && MOVES[id];
  const name = m && 'bond.' + m.name.toLowerCase().replace(/ /g, '-');
  return name && typeof PORTRAIT_ART !== 'undefined' && PORTRAIT_ART[name] ? name : null;
}

// ---------------------------------------------------------------- CampTalk: choices, flashes, and the end of a bond talk
if (typeof CampTalk !== 'undefined') {
  const cKey = CampTalk.key, cEnd = CampTalk.end, cDraw = CampTalk.drawTalk;
  const asking = C => { const L = C.on && C.kind === 'talk' && C.lines[C.i]; return L && L.ask && Math.floor((App.wall - C.lt0) * C.CPS) >= L.text.length ? L : null; };
  CampTalk.askRects = function (L) {
    const w = 150, h = 18, x = AW - 24 - w, y0 = AH - 92 - 8 - L.ask.length * (h + 4);
    return L.ask.map((o, i) => [x, y0 + i * (h + 4), w, h]);
  };
  CampTalk.pickAsk = function (L, i) {
    const o = L.ask[i]; delete L.ask;
    this.lines.splice(this.i + 1, 0, ...o.lines.map(q => Object.assign({}, q)));
    this.chose = o.label;
    this.i++; this.lt0 = App.wall; Sfx.play('ui');
  };
  CampTalk.key = function (code) {
    const L = asking(this);
    if (L) {
      if (code === 'ArrowUp' || code === 'KeyW') { this.askSel = (this.askSel + L.ask.length - 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (code === 'ArrowDown' || code === 'KeyS') { this.askSel = (this.askSel + 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (ACT_KEYS.has(code)) { this.pickAsk(L, clamp(this.askSel || 0, 0, L.ask.length - 1)); return true; }
      if (code === 'Escape' || DODGE_KEYS.has(code)) { this.pickAsk(L, clamp(this.askSel || 0, 0, L.ask.length - 1)); }          // (skipping picks what is lit)
    }
    return cKey.call(this, code);
  };
  CampTalk.hover = function (x, y) {
    const L = asking(this); if (!L) return;
    const i = this.askRects(L).findIndex(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
    if (i >= 0 && i !== this.askSel) { this.askSel = i; Sfx.play('uiMove'); }
  };
  CampTalk.click = function (x, y, button) {
    const L = asking(this); if (!L || button === 2) return false;
    const i = this.askRects(L).findIndex(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
    if (i >= 0) { this.pickAsk(L, i); return true; }
    return true;          // (a click elsewhere waits for a choice)
  };
  CampTalk.end = function () {
    const pair = this.bond, tail = this.bondTail;
    this.bond = null; this.bondTail = null;
    cEnd.call(this);
    if (pair && tail && typeof Cutscene !== 'undefined') {
      const pic = bondPic(pair), cs = 'bond-' + pic.slice(5);
      PORTRAIT_ART['scene.cs.' + cs] = PORTRAIT_ART[pic];
      CUTSCENES['bond:' + pair] = [{ pic: cs, desc: '', lines: tail.map(L => ({ who: L.who, mood: L.mood, text: L.text, name: CampTalk.NAMES && CampTalk.NAMES[L.who] })) }];
      const mode = RunUI.mode;
      Cutscene.play('bond:' + pair, () => { App.screen = 'run'; RunUI.mode = mode; this.endBond(pair); });
      return;
    }
    if (pair) this.endBond(pair);
  };
  CampTalk.endBond = function (pair) {
    {
      const id = bondDone(pair);
      RunUI.msg = { text: id ? bondNames(pair) + ' learned a pair move: ' + MOVES[id].name + '. Find it in Skills. Both their ultimate rings must be full to use it.' : bondNames(pair) + ': bond talk ' + bondSeen(pair) + ' of ' + BOND_TALKS[pair].length, t0: App.wall };
      if (id) Sfx.play('lvBright');
    }
  };
  CampTalk.drawTalk = function () {
    const L = this.lines[this.i];
    // a line's sound and flash, as it starts
    if (L && L.fx && !L.fxT) { L.fxT = App.wall; Sfx.play(L.fx); }
    if (L && L.fxT && App.wall - L.fxT < 0.25) { const g = UI.g; g.save(); g.globalAlpha = 0.5 * (1 - (App.wall - L.fxT) / 0.25); uiBox(0, 0, AW, AH, '#d8ccff'); g.restore(); }
    // (v0.70.5) in a bond talk the two face each other: the first of the pair on the left, the second on the right
    // (by seat, the mage, archer and healer all sit right of the fire, and the duelist left)
    if (this.bond && typeof Camp !== 'undefined') {
      const [pa, pb] = this.bond.split('+'), S0 = Camp.SEATS, side = k => ({ x: k === pa ? 100 : 500, y: 0, dir: 1 });
      Camp.SEATS = Object.assign({}, S0, { [pa]: side(pa), [pb]: side(pb) }, pa === 'duelist' || pb === 'duelist' ? { duelistBare: side('duelist') } : {});
      try { cDraw.call(this); } finally { Camp.SEATS = S0; }
    } else cDraw.call(this);
    const A = asking(this);
    if (A) this.askRects(A).forEach(([x, y, w, h], i) => {
      const on = i === (this.askSel || 0);
      uiSlab(x, y, w, h, { lean: 6 });
      if (on) { uiBox(x + 4, y + h - 2, w - 8, 1, HY.hot[2]); uiBox(x + 2, y + 4, 2, h - 8, HY.hot[1]); }
      uiText(A.ask[i].label, x + 12, y + 12, { color: on ? '#fff2cc' : HY.body, edge: 'line' });
    });
  };
}

// ---------------------------------------------------------------- (v0.70.4) points from fights and events; the boosts
if (typeof Run !== 'undefined') {
  // each fighter's boost from their best bond on the field
  const rDress = Run.dress;
  Run.dress = function (def) {
    const d = rDress.call(this, def);
    if (!Bank.story.bonds) return d;
    const field = (d.heroes || []).map(h => h.kind);
    for (const h of d.heroes || []) {
      const r = Math.min(4, bondBest(h.kind, field));
      h.mods = h.mods || {};
      for (let i = 1; i <= r; i++) for (const k in BOND_PERKS[i].mod) modAdd(h.mods, k, BOND_PERKS[i].mod[k]);
    }
    return d;
  };
  // a fight won together: every pair on the field at the end (an elite counts 2, a boss 3)
  const rAfter = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    const ups = F.over === 'won' && s && (s.act || 1) > 3 && !s.duel ? bondGain(F.units.filter(u => u.side === 'hero').map(u => u.kind), BOND_GAIN[kind] || BOND_GAIN.fight) : [];
    const out = rAfter.call(this, F, kind);
    if (ups.length) bondTell(ups);
    return out;
  };
  // an event: everyone in the party
  const rEnter = Run.enter;
  Run.enter = function (n) {
    const s = this.s, ev = n && n.type === 'event' && s && (s.act || 1) > 3;
    const ups = ev ? bondGain(['hero'].concat((s.party || []).map(p => p.kind)), BOND_GAIN.event) : [];
    const out = rEnter.call(this, n);
    if (ups.length) bondTell(ups);
    return out;
  };
}
// rank-ups waiting to be shown: a slab each at the top of the run's screens, a few seconds apiece
function bondTell(ups) { if (typeof RunUI === 'undefined') return; RunUI.bondUps = (RunUI.bondUps || []).concat(ups.map(u => ({ text: bondUpText(u), t0: null }))); Bank.save(); }
if (typeof RunUI !== 'undefined') {
  const rDraw = RunUI.draw;
  RunUI.draw = function (t) {
    rDraw.call(this, t);
    const Q = this.bondUps; if (!Q || !Q.length || (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on)) return;
    const u = Q[0]; if (u.t0 == null) { u.t0 = App.wall; Sfx.play('lvBright'); }
    const age = App.wall - u.t0, a = clamp(age / 0.2, 0, 1) * clamp((3.4 - age) / 0.3, 0, 1);
    if (age > 3.4) { Q.shift(); return; }
    const g = UI.g, w = Math.min(AW - 200, uiTextW(u.text) + 36), x = Math.round(188 + (AW - 188 - w) / 2), y = AH - (typeof UI2 !== 'undefined' ? 58 : 46);          // (plan 40: clear of the footer bar)
    g.save(); g.globalAlpha *= a;
    uiSlab(x, y, w, 20, { lean: 8 });
    uiText(u.text, x + w / 2, y + 13, { color: '#ffe08c', edge: 'line', align: 'center' });
    g.restore();
  };
}

// (v0.70.5) the duelist with his mask off talks under the same name (portrait row duelistBare)
if (typeof CampTalk !== 'undefined' && CampTalk.NAMES && !CampTalk.NAMES.duelistBare) Object.defineProperty(CampTalk.NAMES, 'duelistBare', { get() { return this.duelist; } });
