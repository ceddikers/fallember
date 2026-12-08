'use strict';
// BOND TALKS (v0.67.0): docs/plan/24-area-2.md step 2, plan 13 section 3d, plan 12 section 9.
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

const BOND_TALKS = {
  'hero+mage': [
    // 1: the page
    [
      { who: 'mage', mood: 'happy', text: 'Okay, so I started a page on you.' },
      { who: 'hero', mood: 'neutral', text: 'A page.' },
      { who: 'mage', mood: 'neutral', text: 'In the book. Everyone gets one. Yours is the shortest.' },
      { who: 'hero', mood: 'half', text: 'Good.' },
      { who: 'mage', mood: 'pout', text: 'It\'s not good. It says "white hair" and "soup".' },
      { who: 'hero', mood: 'deadpan', text: 'Both true.' },
      { who: 'mage', mood: 'determined', text: 'Tell me one thing. Where\'d you learn the sword?' },
      { who: 'hero', mood: 'neutral', text: 'The yard. Down the hill.' },
      { who: 'mage', mood: 'surprised', text: 'That\'s a place. I asked for a story.' },
      { who: 'hero', mood: 'half', text: 'It\'s a short story.' },
      { who: 'mage', mood: 'giggle', text: 'Okay. Writing "short story". Underlined.' },
    ],
    // 2: the counting (a choice)
    [
      { who: 'mage', mood: 'neutral', text: 'Okay, so, real question. You count things.' },
      { who: 'hero', mood: 'neutral', text: 'Do I.' },
      { who: 'mage', mood: 'determined', text: 'Steps. Swings. Bowls of soup. I\'ve watched you do it.' },
      { who: 'mage', mood: 'neutral', text: 'Why?',
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'half', text: '...It keeps my head quiet.', cps: 18 },
            { who: 'mage', mood: 'surprised', text: 'Oh.' },
            { who: 'mage', mood: 'neutral', text: 'That\'s a really good answer, actually.' },
            { who: 'hero', mood: 'deadpan', text: 'Don\'t write it down.' },
            { who: 'mage', mood: 'giggle', text: 'Already did. Sorry.' },
          ] },
          { label: 'Dodge it', lines: [
            { who: 'hero', mood: 'deadpan', text: 'Nine.' },
            { who: 'mage', mood: 'pout', text: 'Nine what?' },
            { who: 'hero', mood: 'half', text: 'Questions. Tonight.' },
            { who: 'mage', mood: 'flustered', text: 'That\'s... okay, that\'s fair. I\'m writing that down too.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'mage', mood: 'determined', text: 'Okay, so, hold your sword up. Higher.' },
      { who: 'hero', mood: 'neutral', text: 'Why.' },
      { who: 'mage', mood: 'happy', text: 'I want to try something. Don\'t move.' },
      { who: 'hero', mood: 'worried', text: '...Is it lightning?' },
      { who: 'mage', mood: 'giggle', text: 'It\'s a little lightning.' },
      { who: 'hero', mood: 'surprised', text: '...', fx: 'zap', cps: 4 },
      { who: 'mage', mood: 'surprised', text: 'It caught! Your fire took my storm!' },
      { who: 'hero', mood: 'smirk', text: 'Again.' },
      { who: 'mage', mood: 'happy', text: 'Okay. That\'s a new page. That\'s a whole new page.' },
    ],
  ],
  // (v0.69.0) the hero and the duelist. "He shows off. The hero doesn't take the bait, and that gets to him." The
  // third talk is where they work out Crossfire: the sword thrown back and forth.
  'hero+duelist': [
    // 1: the feet
    [
      { who: 'duelist', mood: 'smirk', text: 'You plant your feet too much. Like a fence post.' },
      { who: 'hero', mood: 'neutral', text: 'Fence posts don\'t fall over.' },
      { who: 'duelist', mood: 'laughing', text: 'Fair. They don\'t dodge either, though.' },
      { who: 'duelist', mood: 'neutral', text: 'Weight on the front foot. Now step.' },
      { who: 'hero', mood: 'deadpan', text: '...I stepped.' },
      { who: 'duelist', mood: 'smirk', text: 'You stomped. It\'s fine. Took me a winter.' },
      { who: 'hero', mood: 'half', text: 'You fell on your nose.' },
      { who: 'duelist', mood: 'flustered', text: 'Once! Who told you that?' },
      { who: 'hero', mood: 'smirk', text: 'You did. At the fire.' },
      { who: 'duelist', mood: 'bow', text: '...Right. I did.' },
    ],
    // 2: the mask (a choice)
    [
      { who: 'duelist', mood: 'neutral', text: 'You never ask about the mask.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t seem like my business.' },
      { who: 'duelist', mood: 'sly', text: 'Everyone asks. She asked twice in one night.' },
      { who: 'hero', mood: 'half', text: 'Want me to ask?',
        ask: [
          { label: 'Ask', lines: [
            { who: 'hero', mood: 'neutral', text: 'Why the mask?' },
            { who: 'duelist', mood: 'neutral', text: 'I fight better with it on. Calmer.' },
            { who: 'hero', mood: 'half', text: 'And with it off?' },
            { who: 'duelist', mood: 'sly', text: 'With it off I fight like I mean it.' },
            { who: 'duelist', mood: 'bored', text: 'That\'s worse for everyone. Mostly me.' },
          ] },
          { label: 'Don\'t', lines: [
            { who: 'hero', mood: 'neutral', text: 'No.' },
            { who: 'duelist', mood: 'laughing', text: 'No?' },
            { who: 'hero', mood: 'deadpan', text: 'Tell me when you feel like it.' },
            { who: 'duelist', mood: 'bow', text: '...Okay. That\'s nicer than I expected.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'duelist', mood: 'smirk', text: 'Can I hold your sword?' },
      { who: 'hero', mood: 'worried', text: 'Why.' },
      { who: 'duelist', mood: 'sly', text: 'It\'s heavy. Heavy swords are fun.' },
      { who: 'hero', mood: 'neutral', text: 'It\'s also on fire. Sometimes.' },
      { who: 'duelist', mood: 'laughing', text: 'Even better.' },
      { who: 'duelist', mood: 'neutral', text: 'Listen. You heat it up. You throw it. I cut with it.' },
      { who: 'hero', mood: 'half', text: 'And then?' },
      { who: 'duelist', mood: 'smirk', text: 'Then I throw it back to you. In the air.' },
      { who: 'hero', mood: 'deadpan', text: 'If you drop it...' },
      { who: 'duelist', mood: 'bow', text: 'I won\'t. Mind if I borrow it?' },
      { who: 'hero', mood: 'smirk', text: 'Bring it back.' },
    ],
  ],
  // (v0.70.0) the hero and the archer: her counting, a miss, and Sunfall
  'hero+archer': [
    // 1: the count
    [
      { who: 'archer', mood: 'neutral', text: 'Eleven arrows left.' },
      { who: 'hero', mood: 'neutral', text: 'That\'s fine.' },
      { who: 'archer', mood: 'neutral', text: 'It\'s eleven. Not fine.' },
      { who: 'hero', mood: 'half', text: 'I have one sword.' },
      { who: 'archer', mood: 'grin', text: 'And you drop it.' },
      { who: 'hero', mood: 'deadpan', text: 'Once.' },
      { who: 'archer', mood: 'laughing', text: 'Twice. I counted.' },
      { who: 'hero', mood: 'smirk', text: 'Of course you did.' },
    ],
    // 2: the miss (a choice)
    [
      { who: 'archer', mood: 'sulking', text: 'I missed today.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t see.' },
      { who: 'archer', mood: 'neutral', text: 'You did. You looked away.' },
      { who: 'hero', mood: 'half', text: 'Want me to say something?',
        ask: [
          { label: 'Say something', lines: [
            { who: 'hero', mood: 'neutral', text: 'You don\'t miss much.' },
            { who: 'archer', mood: 'surprised', text: '...That\'s it?' },
            { who: 'hero', mood: 'deadpan', text: 'Two today. Counted.' },
            { who: 'archer', mood: 'laughing', text: 'Liar. It was one.' },
          ] },
          { label: 'Don\'t', lines: [
            { who: 'hero', mood: 'neutral', text: 'No.' },
            { who: 'archer', mood: 'neutral', text: 'Good.' },
            { who: 'archer', mood: 'grin', text: 'You\'re learning.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'archer', mood: 'aiming', text: 'Your sword catches fire.' },
      { who: 'hero', mood: 'neutral', text: 'Sometimes.' },
      { who: 'archer', mood: 'neutral', text: 'Could it light an arrow?' },
      { who: 'hero', mood: 'worried', text: 'Why.' },
      { who: 'archer', mood: 'grin', text: 'I shoot one. Very high.' },
      { who: 'hero', mood: 'half', text: 'And then?' },
      { who: 'archer', mood: 'cocky', text: 'You go get it.' },
      { who: 'hero', mood: 'deadpan', text: 'Arrows come down.' },
      { who: 'archer', mood: 'laughing', text: 'Not as one.' },
      { who: 'archer', mood: 'neutral', text: 'One arrow. You light it.' },
      { who: 'hero', mood: 'smirk', text: 'Just one?' },
    ],
  ],
  // (v0.70.0) the hero and the healer: a blanket, her song, and Dawnbreak
  'hero+healer': [
    // 1: the blanket
    [
      { who: 'healer', mood: 'smile', text: 'Sit.' },
      { who: 'hero', mood: 'neutral', text: 'I\'m fine.' },
      { who: 'healer', mood: 'stern', text: 'Sit. You\'re bleeding on my blanket.' },
      { who: 'hero', mood: 'half', text: 'It\'s my blanket.' },
      { who: 'healer', mood: 'teasing', text: 'Then bleed on yours. Sitting down.' },
      { who: 'hero', mood: 'deadpan', text: '...Sitting.' },
      { who: 'healer', mood: 'smile', text: 'Good. Arm out. Don\'t flinch.' },
      { who: 'hero', mood: 'neutral', text: 'Didn\'t.' },
      { who: 'healer', mood: 'amused', text: 'You flinched twice. I\'m humming now.' },
    ],
    // 2: the song (a choice)
    [
      { who: 'healer', mood: 'tired', text: 'You always stand at the edge.' },
      { who: 'hero', mood: 'neutral', text: 'Someone has to watch.' },
      { who: 'healer', mood: 'worried', text: 'Watch from here. By the fire.' },
      { who: 'hero', mood: 'half', text: 'What are you humming?',
        ask: [
          { label: 'Ask about it', lines: [
            { who: 'hero', mood: 'neutral', text: 'That song. Where\'s it from?' },
            { who: 'healer', mood: 'sad', text: 'Someone taught me. A long time ago.' },
            { who: 'healer', mood: 'smile', text: 'I get the words wrong. Every time.' },
            { who: 'hero', mood: 'smirk', text: 'I noticed.' },
          ] },
          { label: 'Just sit', lines: [
            { who: 'hero', mood: 'neutral', text: 'Fine. Sitting.' },
            { who: 'healer', mood: 'surprised', text: 'Without arguing? Who are you?' },
            { who: 'healer', mood: 'smile', text: 'Stay right there. I\'ll get soup.' },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'healer', mood: 'neutral', text: 'There\'s a song for mornings.' },
      { who: 'hero', mood: 'neutral', text: 'Is there.' },
      { who: 'healer', mood: 'smile', text: 'It brings the sun up. Slowly.' },
      { who: 'hero', mood: 'half', text: 'How slowly?' },
      { who: 'healer', mood: 'teasing', text: "Three songs. You'd have to wait." },
      { who: 'hero', mood: 'worried', text: "I don't wait." },
      { who: 'healer', mood: 'teasing', text: "I know. So don't. Go hit something." },
      { who: 'healer', mood: 'smile', text: "Every song goes into your sword. After the third, come back to me." },
      { who: 'healer', mood: 'stern', text: "Keep swinging. I'll keep singing." },
      { who: 'hero', mood: 'deadpan', text: "Deal." },
    ],
  ],
  // (v0.70.5) the six pairs without the hero, from plan 27 section 5 and plan 12's running things. Each third talk is
  // where their pair move comes from (docs/plan/28-pair-moves-round-two.md).
  // The mage and the duelist: "She wants to know what's under the mask. He gives her a new, sillier answer every time."
  'mage+duelist': [
    // 1: the scar
    [
      { who: 'mage', mood: 'happy', text: "Okay, so. What's under the mask?" },
      { who: 'duelist', mood: 'sly', text: "A scar. A big one." },
      { who: 'mage', mood: 'pout', text: "That's too easy." },
      { who: 'duelist', mood: 'smirk', text: "Easy things are true sometimes." },
      { who: 'mage', mood: 'determined', text: "Is this one?" },
      { who: 'duelist', mood: 'laughing', text: "No. But it's a good scar." },
      { who: 'mage', mood: 'neutral', text: "I'm writing it down anyway. With a question mark." },
      { who: 'duelist', mood: 'bow', text: "Make it two. I worked hard on that one." },
    ],
    // 2: worse answers (a choice: which one she believes)
    [
      { who: 'mage', mood: 'determined', text: "New day. New answer. Go." },
      { who: 'duelist', mood: 'sly', text: "A second mask. A smaller one." },
      { who: 'mage', mood: 'pout', text: "And under that?" },
      { who: 'duelist', mood: 'smirk', text: "My twin brother's face. He has mine." },
      { who: 'mage', mood: 'surprised', text: "That's worse. That's so much worse." },
      { who: 'duelist', mood: 'laughing', text: "Took me all morning." },
      { who: 'mage', mood: 'neutral', text: "Okay. I get to believe one.",
        ask: [
          { label: 'The small mask', lines: [
            { who: 'mage', mood: 'giggle', text: "A tiny mask. With a tinier one under it." },
            { who: 'duelist', mood: 'bow', text: "Masks all the way down." },
            { who: 'mage', mood: 'happy', text: "I'm drawing it. Hold still." },
          ] },
          { label: 'The twin', lines: [
            { who: 'mage', mood: 'worried', text: "Does he know you have his face?" },
            { who: 'duelist', mood: 'laughing', text: "He's furious. He writes every week." },
            { who: 'mage', mood: 'flustered', text: "...I almost believed that. Don't look at me." },
          ] },
          { label: 'Neither', lines: [
            { who: 'mage', mood: 'determined', text: "Neither. You're stalling." },
            { who: 'duelist', mood: 'neutral', text: "...Yeah. A bit." },
            { who: 'mage', mood: 'happy', text: "Ha! New line on your page. 'Stalls.'" },
          ] },
        ] },
    ],
    // 3: someone tired, and a trick with a mirror (Hall of Masks)
    [
      { who: 'mage', mood: 'neutral', text: "I stopped guessing." },
      { who: 'duelist', mood: 'surprised', text: "You? Stopped?" },
      { who: 'mage', mood: 'neutral', text: "I think under it there's someone really tired." },
      { who: 'duelist', mood: 'neutral', text: "...", cps: 4 },
      { who: 'mage', mood: 'worried', text: "Sorry. Was that too much?" },
      { who: 'duelist', mood: 'bow', text: "You're half right." },
      { who: 'duelist', mood: 'sly', text: "Want to see a trick with a mirror?" },
      { who: 'mage', mood: 'surprised', text: "I don't have a mirror." },
      { who: 'duelist', mood: 'smirk', text: "You have ice. Make me three.", fx: 'frost' },
      { who: 'mage', mood: 'giggle', text: "Three mirrors. Okay. Why three?" },
      { who: 'duelist', mood: 'smirk', text: "Two isn't a show." },
    ],
  ],
  // The mage and the archer: "The mage names the monsters. The archer won't use the names. Then one day she does."
  'mage+archer': [
    // 1: that one
    [
      { who: 'mage', mood: 'happy', text: "The jumpy one today? That's a Hopper." },
      { who: 'archer', mood: 'neutral', text: "That one." },
      { who: 'mage', mood: 'pout', text: "It has a name now. I gave it one." },
      { who: 'archer', mood: 'neutral', text: "It had a face. I shot it." },
      { who: 'mage', mood: 'determined', text: "And the big shell one is a Grumbler." },
      { who: 'archer', mood: 'grin', text: "That one too." },
      { who: 'mage', mood: 'pout', text: "You can't call everything 'that one'." },
      { who: 'archer', mood: 'neutral', text: "Watch me." },
    ],
    // 2: almost (a choice: push or not)
    [
      { who: 'archer', mood: 'neutral', text: "Shot one by the river." },
      { who: 'archer', mood: 'neutral', text: "Long neck. Stripes." },
      { who: 'mage', mood: 'happy', text: "A Ribbon Neck!" },
      { who: 'archer', mood: 'neutral', text: "...", cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Wait. You knew I'd say that." },
      { who: 'archer', mood: 'sulking', text: "It's a that one." },
      { who: 'mage', mood: 'determined', text: "You almost said it.",
        ask: [
          { label: 'Push', lines: [
            { who: 'mage', mood: 'happy', text: "Say it. Just once. Ribbon. Neck." },
            { who: 'archer', mood: 'sulking', text: "No." },
            { who: 'mage', mood: 'giggle', text: "Your mouth moved!" },
            { who: 'archer', mood: 'neutral', text: "I yawned." },
          ] },
          { label: 'Let it go', lines: [
            { who: 'mage', mood: 'neutral', text: "Okay. That one. With the stripes." },
            { who: 'archer', mood: 'surprised', text: "...Thanks." },
            { who: 'mage', mood: 'happy', text: "I'm still writing Ribbon Neck." },
          ] },
        ] },
    ],
    // 3: a name out loud (By Name)
    [
      { who: 'archer', mood: 'neutral', text: "Six arrows. Biters, mostly." },
      { who: 'mage', mood: 'surprised', text: "...What did you call them?" },
      { who: 'archer', mood: 'surprised', text: "...", cps: 4 },
      { who: 'archer', mood: 'neutral', text: "It's a good name." },
      { who: 'archer', mood: 'sulking', text: "Don't write that down." },
      { who: 'mage', mood: 'happy', text: "Already did. In big letters." },
      { who: 'mage', mood: 'determined', text: "Okay, so. What's your bow made of?" },
      { who: 'archer', mood: 'neutral', text: "Ash wood. Iron at the tips." },
      { who: 'mage', mood: 'casting', text: "Iron. In a storm.", fx: 'storm' },
      { who: 'archer', mood: 'surprised', text: "...You want to hit me with lightning." },
      { who: 'mage', mood: 'giggle', text: "Your bow. Mostly." },
      { who: 'archer', mood: 'neutral', text: "Mostly." },
      { who: 'mage', mood: 'happy', text: "You catch it. You carry it where I can't reach." },
      { who: 'archer', mood: 'aiming', text: "Then don't hold back." },
      { who: 'mage', mood: 'happy', text: "And you say their names while you do it." },
      { who: 'archer', mood: 'grin', text: "...Maybe." },
    ],
  ],
  // The mage and the healer: "They trade spells for songs, and talk about the other three."
  'mage+healer': [
    // 1: the trade
    [
      { who: 'healer', mood: 'smile', text: "Teach me a spell. I'll teach you a song." },
      { who: 'mage', mood: 'happy', text: "Deal! Song first." },
      { who: 'healer', mood: 'amused', text: "Low note. Then up. Like this." },
      { who: 'mage', mood: 'determined', text: "La... laaa." },
      { who: 'healer', mood: 'teasing', text: "That was a door opening." },
      { who: 'mage', mood: 'pout', text: "Doors are allowed to sing." },
      { who: 'mage', mood: 'casting', text: "Your turn. A little frost. Point and push." },
      { who: 'healer', mood: 'surprised', text: "Oh. Oh, my sleeve.", fx: 'frost' },
      { who: 'mage', mood: 'worried', text: "Sorry! Don't move! It'll crack!" },
      { who: 'healer', mood: 'amused', text: "It's frozen to my knee." },
      { who: 'mage', mood: 'giggle', text: "...So we're even?" },
    ],
    // 2: the other three (a choice: who first)
    [
      { who: 'healer', mood: 'stern', text: "Sit. We're talking about them." },
      { who: 'mage', mood: 'giggle', text: "About who?" },
      { who: 'healer', mood: 'smile', text: "The other three. Pick one.",
        ask: [
          { label: 'The hero', lines: [
            { who: 'mage', mood: 'neutral', text: "He eats everything you give him." },
            { who: 'healer', mood: 'smile', text: "Only him. The others argue." },
            { who: 'mage', mood: 'determined', text: "Why him, though?" },
            { who: 'healer', mood: 'amused', text: "He's too tired to argue." },
            { who: 'mage', mood: 'happy', text: "Writing 'too tired'." },
            { who: 'healer', mood: 'stern', text: "Write 'eats his greens'." },
          ] },
          { label: 'The duelist', lines: [
            { who: 'mage', mood: 'neutral', text: "Does he take the mask off to eat?" },
            { who: 'healer', mood: 'amused', text: "Halfway. Like a lid." },
            { who: 'mage', mood: 'giggle', text: "Like a lid!" },
            { who: 'healer', mood: 'teasing', text: "Don't tell him I said lid." },
          ] },
          { label: 'The archer', lines: [
            { who: 'healer', mood: 'worried', text: "She doesn't sleep before fights." },
            { who: 'mage', mood: 'worried', text: "She says she does." },
            { who: 'healer', mood: 'tired', text: "She only lies about sleep." },
            { who: 'mage', mood: 'neutral', text: "Should we do something?" },
            { who: 'healer', mood: 'smile', text: "Extra blanket. Don't tell her." },
          ] },
        ] },
    ],
    // 3: both at once, by accident (Moon Tide)
    [
      { who: 'mage', mood: 'determined', text: "Okay, so, one more try. Your song, my spell." },
      { who: 'healer', mood: 'smile', text: "Together this time. On three." },
      { who: 'mage', mood: 'happy', text: "One, two..." },
      { who: 'healer', mood: 'surprised', text: "...", fx: 'splash', cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Is the fire... wet?" },
      { who: 'healer', mood: 'surprised', text: "It's light. It's moving like water." },
      { who: 'mage', mood: 'giggle', text: "It went round the pot! Twice!" },
      { who: 'healer', mood: 'amused', text: "Look at the soup." },
      { who: 'mage', mood: 'happy', text: "It's glowing." },
      { who: 'healer', mood: 'stern', text: "Eat it anyway." },
      { who: 'mage', mood: 'determined', text: "Next time I'm doing it on purpose. Bigger." },
      { who: 'healer', mood: 'smile', text: "Then sing with me. Not at the soup." },
    ],
  ],
  // The duelist and the archer: "She is the only one who never claps. He likes her for it, and asks her what he got wrong."
  'duelist+archer': [
    // 1: four claps
    [
      { who: 'duelist', mood: 'smirk', text: "You saw the spin? The last one?" },
      { who: 'archer', mood: 'neutral', text: "Yes." },
      { who: 'duelist', mood: 'bow', text: "Everyone clapped." },
      { who: 'archer', mood: 'neutral', text: "Four people clapped." },
      { who: 'duelist', mood: 'sly', text: "And you?" },
      { who: 'archer', mood: 'grin', text: "Hands were busy." },
      { who: 'duelist', mood: 'laughing', text: "Not even a little clap?" },
      { who: 'archer', mood: 'neutral', text: "No." },
      { who: 'duelist', mood: 'smirk', text: "...Huh. I like that." },
      { who: 'archer', mood: 'neutral', text: "Weird." },
    ],
    // 2: the left foot (a choice)
    [
      { who: 'duelist', mood: 'neutral', text: "Okay. What was wrong with it?" },
      { who: 'archer', mood: 'neutral', text: "Your left foot." },
      { who: 'duelist', mood: 'surprised', text: "My left foot?" },
      { who: 'archer', mood: 'neutral', text: "It lands late." },
      { who: 'duelist', mood: 'laughing', text: "Nobody's ever told me that!" },
      { who: 'archer', mood: 'grin', text: "Nobody watches feet." },
      { who: 'duelist', mood: 'sly', text: "What do I do with that?",
        ask: [
          { label: 'Ask for more', lines: [
            { who: 'duelist', mood: 'neutral', text: "What else? Go on." },
            { who: 'archer', mood: 'neutral', text: "Elbow. And your face." },
            { who: 'duelist', mood: 'surprised', text: "My face?" },
            { who: 'archer', mood: 'neutral', text: "Too pleased." },
            { who: 'duelist', mood: 'laughing', text: "Fair. Took me years to look this pleased." },
          ] },
          { label: 'Try it now', lines: [
            { who: 'duelist', mood: 'smirk', text: "Watch. Left foot first.", fx: 'skate' },
            { who: 'duelist', mood: 'sly', text: "Better?" },
            { who: 'archer', mood: 'neutral', text: "Worse." },
            { who: 'duelist', mood: 'laughing', text: "Worse! Great. Again tomorrow." },
          ] },
        ] },
    ],
    // 3: again, and she shoots when it's right (No Applause)
    [
      { who: 'duelist', mood: 'smirk', text: "Fixed the foot. Took me nine days." },
      { who: 'archer', mood: 'neutral', text: "Show me." },
      { who: 'duelist', mood: 'bow', text: "No crowd. Just you.", fx: 'skate' },
      { who: 'archer', mood: 'neutral', text: "...", cps: 4 },
      { who: 'duelist', mood: 'sly', text: "Well?" },
      { who: 'archer', mood: 'neutral', text: "Better." },
      { who: 'duelist', mood: 'laughing', text: "No clap?" },
      { who: 'archer', mood: 'aiming', text: "Again. I'll shoot when it's right." },
      { who: 'duelist', mood: 'surprised', text: "Shoot at me?" },
      { who: 'archer', mood: 'grin', text: "Near you." },
      { who: 'duelist', mood: 'smirk', text: "...Deal. Mind the mask." },
    ],
  ],
  // The duelist and the healer: "She talks to him the same way with the mask on or off."
  'duelist+healer': [
    // 1: the bowl (his mask off)
    [
      { who: 'healer', mood: 'smile', text: "Bowl. Both hands." },
      { who: 'duelistBare', mood: 'surprised', text: "Oh. Thanks." },
      { who: 'healer', mood: 'smile', text: "Too hot?" },
      { who: 'duelistBare', mood: 'neutral', text: "No. You didn't say anything." },
      { who: 'healer', mood: 'amused', text: "About the soup?" },
      { who: 'duelistBare', mood: 'bow', text: "About my face." },
      { who: 'healer', mood: 'surprised', text: "Is something wrong with it?" },
      { who: 'duelistBare', mood: 'laughing', text: "No. Nothing. Forget it." },
      { who: 'healer', mood: 'stern', text: "Eat first. Then forget it." },
    ],
    // 2: on, off, on (a choice: ask her or not)
    [
      { who: 'duelist', mood: 'smirk', text: "Soup's good." },
      { who: 'healer', mood: 'smile', text: "More?" },
      { who: 'duelistBare', mood: 'neutral', text: "...Still good." },
      { who: 'healer', mood: 'smile', text: "More?" },
      { who: 'duelist', mood: 'sly', text: "And now?" },
      { who: 'healer', mood: 'amused', text: "You're being strange. More?",
        ask: [
          { label: 'Ask her', lines: [
            { who: 'duelistBare', mood: 'neutral', text: "It doesn't change anything for you? On or off?" },
            { who: 'healer', mood: 'smile', text: "You're hungry both ways." },
            { who: 'duelistBare', mood: 'surprised', text: "...That's it?" },
            { who: 'healer', mood: 'stern', text: "Sit. That's it." },
          ] },
          { label: 'Let it go', lines: [
            { who: 'duelist', mood: 'laughing', text: "Yes. More, please." },
            { who: 'healer', mood: 'teasing', text: "That's your third bowl." },
            { who: 'duelist', mood: 'bow', text: "Took me three to be sure." },
          ] },
        ] },
    ],
    // 3: skate while she sings (Plain Face)
    [
      { who: 'healer', mood: 'neutral', text: "Can I ask you something?" },
      { who: 'duelist', mood: 'neutral', text: "Sure." },
      { who: 'healer', mood: 'smile', text: "Skate while I sing. I want to see it." },
      { who: 'duelist', mood: 'surprised', text: "On the pond? Now?" },
      { who: 'healer', mood: 'stern', text: "It's frozen. I checked. Twice." },
      { who: 'duelist', mood: 'laughing', text: "You checked twice?" },
      { who: 'duelist', mood: 'sly', text: "Mask on or off?" },
      { who: 'healer', mood: 'amused', text: "I can't tell the difference." },
      { who: 'duelistBare', mood: 'smirk', text: "...Off, then." },
      { who: 'healer', mood: 'smile', text: "Sit first. Lace your boots." },
      { who: 'healer', mood: 'teasing', text: "I'll ring. You keep time." },
    ],
  ],
  // The archer and the healer: "They disagree about the wound more than anyone. They are also each other's best friend."
  'archer+healer': [
    // 1: one blanket
    [
      { who: 'healer', mood: 'stern', text: "Move over. It's my blanket too." },
      { who: 'archer', mood: 'neutral', text: "Half. Not that half." },
      { who: 'healer', mood: 'teasing', text: "You're on the warm side." },
      { who: 'archer', mood: 'grin', text: "Got here first." },
      { who: 'healer', mood: 'neutral', text: "You still want it shut." },
      { who: 'archer', mood: 'neutral', text: "Yes." },
      { who: 'healer', mood: 'stern', text: "Not yet." },
      { who: 'archer', mood: 'neutral', text: "Yes." },
      { who: 'healer', mood: 'smile', text: "Not yet. Move over." },
      { who: 'archer', mood: 'sulking', text: "...Fine." },
    ],
    // 2: worse, and one falls asleep (a choice: which)
    [
      { who: 'archer', mood: 'determined', text: "Every night it's open, more come down." },
      { who: 'healer', mood: 'stern', text: "And if shutting it hurts him?" },
      { who: 'archer', mood: 'neutral', text: "Then it hurts." },
      { who: 'healer', mood: 'angry', text: "You don't mean that." },
      { who: 'archer', mood: 'sulking', text: "I mean most of it." },
      { who: 'healer', mood: 'tired', text: "We're both too tired for this.",
        ask: [
          { label: 'The archer nods off', lines: [
            { who: 'archer', mood: 'neutral', text: "Most of it... is...", cps: 10 },
            { who: 'healer', mood: 'amused', text: "Asleep. Mid-word. Of course." },
            { who: 'healer', mood: 'smile', text: "Not yet. Goodnight." },
          ] },
          { label: 'The healer nods off', lines: [
            { who: 'healer', mood: 'tired', text: "If we just... wait a...", cps: 10 },
            { who: 'archer', mood: 'sulking', text: "Asleep. On my arm." },
            { who: 'archer', mood: 'neutral', text: "...Fine. Not yet." },
          ] },
        ] },
    ],
    // 3: after this (Lantern Volley)
    [
      { who: 'archer', mood: 'neutral', text: "Still want it shut." },
      { who: 'healer', mood: 'neutral', text: "Still not yet." },
      { who: 'archer', mood: 'neutral', text: "After this, we fight properly." },
      { who: 'healer', mood: 'smile', text: "After this. Loud. With yelling." },
      { who: 'archer', mood: 'grin', text: "You can't yell." },
      { who: 'healer', mood: 'teasing', text: "I'll learn." },
      { who: 'healer', mood: 'healing', text: "Here. Shoot through my lantern." },
      { who: 'archer', mood: 'surprised', text: "Through it?" },
      { who: 'healer', mood: 'smile', text: "It'll light the arrow. Try." },
      { who: 'archer', mood: 'aiming', text: "...", fx: 'twang', cps: 4 },
      { who: 'archer', mood: 'grin', text: "Again." },
      { who: 'healer', mood: 'stern', text: "Sit first. Then again." },
    ],
  ],
};

// ---------------------------------------------------------------- the bond itself
const bondSeen = pair => (Bank.story.bonds && Bank.story.bonds.lv && Bank.story.bonds.lv[pair]) || 0;
const bondNames = pair => pair.split('+').map(k => k === 'hero' ? 'Hero' : KITS[k].name).join(' and ');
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
  CampTalk.say(BOND_TALKS[due.pair][due.n].map(L => Object.assign({}, L)));
  CampTalk.bond = due.pair; CampTalk.askSel = 0;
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
    const pair = this.bond;
    this.bond = null;
    cEnd.call(this);
    if (pair) {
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
    const g = UI.g, w = Math.min(AW - 200, uiTextW(u.text) + 36), x = Math.round(188 + (AW - 188 - w) / 2), y = AH - 46;
    g.save(); g.globalAlpha *= a;
    uiSlab(x, y, w, 20, { lean: 8 });
    uiText(u.text, x + w / 2, y + 13, { color: '#ffe08c', edge: 'line', align: 'center' });
    g.restore();
  };
}

// (v0.70.5) the duelist with his mask off talks under the same name (portrait row duelistBare)
if (typeof CampTalk !== 'undefined' && CampTalk.NAMES && !CampTalk.NAMES.duelistBare) CampTalk.NAMES.duelistBare = CampTalk.NAMES.duelist;
