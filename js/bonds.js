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
// recall: alternate text indexed by the second talk's answer. Keep text as the default for older saves.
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
      { who: 'mage', mood: 'neutral', text: "Can you turn your head a little? No, the other way." },
      { who: 'hero', mood: 'neutral', text: "Am I in your light?" },
      { who: 'mage', mood: 'worried', friends: { hero: 'notice' }, text: "No, I'm drawing you. Sorry. I usually ask first." },
      { who: 'hero', mood: 'half', text: "That's me? Let me see." },
      { who: 'mage', mood: 'pout', text: "Well, you were looking down until somebody told you to turn your head. I like the hair, though." },
      { who: 'mage', mood: 'determined', text: "How old were you when you got your first sword?" },
      { who: 'hero', mood: 'neutral', text: "Six. It was wood." },
      { who: 'mage', mood: 'neutral', text: "Was it one of those little ones?" },
      { who: 'hero', mood: 'neutral', text: "Full size. The old man had to stand behind me and put his hands over mine." },
      { who: 'mage', mood: 'happy', text: "Oh, stay like that. I'd rather draw that." },
    ],
    // 2: the counting (a choice)
    [
      { who: 'mage', mood: 'neutral', text: "You were counting again today. I got up to seventeen before I lost you." },
      { who: 'hero', mood: 'neutral', text: "You counted with me?" },
      { who: 'mage', mood: 'determined', text: "Well, you started over. I thought I'd missed something." },
      { who: 'mage', mood: 'neutral', text: "What happens at seventeen?",
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'half', text: "That's about when I start thinking about getting hit again. So I start over.", cps: 18 },
            { who: 'mage', mood: 'worried', text: "Does it help?" },
            { who: 'hero', mood: 'neutral', text: "Sometimes. Helps more when I can hear you behind me." },
            { who: 'mage', mood: 'neutral', text: "Oh. I thought I talked too much." },
          ] },
          { label: 'Dodge it', lines: [
            { who: 'hero', mood: 'deadpan', friends: { mage: 'sweat' }, text: "Eighteen." },
            { who: 'mage', mood: 'pout', text: "I walked right into that one, didn't I?" },
            { who: 'hero', mood: 'half', text: "Yeah." },
            { who: 'mage', mood: 'worried', text: "Okay. I'll try to keep up next time." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'mage', mood: 'determined', text: "Would you mind holding your sword out? I want to try something with the flame." },
      { who: 'hero', mood: 'neutral', text: "Just the sword? You don't need my good side?" },
      { who: 'mage', mood: 'neutral', friends: { hero: 'sweat' }, text: "You've got two of those. Here, watch it lean towards my hand." },
      { who: 'hero', mood: 'worried', text: "Sophie, is that lightning?" },
      { who: 'mage', mood: 'casting', text: "A little. Hold still." },
      { who: 'hero', mood: 'surprised', text: '...', fx: 'zap', cps: 4 },
      { who: 'mage', mood: 'surprised', text: "I let go! Look, it's still going!" },
      { who: 'hero', mood: 'smirk', text: "How long does it last?" },
      { who: 'mage', mood: 'happy', text: "Hold it there. I'll count.", recall: ["I'll count. You can listen to me this time.","How about we see if we can get past seventeen?"] },
    ],
  ],
  // (v0.69.0) the hero and the duelist. The duelist shows him a step he didn't ask for; the hero practises it alone;
  // the third talk is where they work out Crossfire: the sword thrown back and forth.
  'hero+duelist': [
    // 1: the step
    [
      { who: 'duelist', mood: 'neutral', text: "Can I show you something? That step you take before you swing." },
      { who: 'hero', mood: 'neutral', text: "What's wrong with it?" },
      { who: 'duelist', mood: 'smirk', text: "I can tell where you're going to land before you move. Here, try stepping into me." },
      { who: 'hero', mood: 'deadpan', friends: { duelist: 'notice' }, text: "I just did." },
      { who: 'duelist', mood: 'neutral', text: "My toes noticed. Little step, like you're on ice." },
      { who: 'hero', mood: 'neutral', text: "Simon. I'm tired." },
      { who: 'duelist', mood: 'bow', text: "All right. Sit down. I'm going to do it a couple of times anyway." },
      { who: 'duelist', mood: 'neutral', text: "Don't feel like you have to watch." },
      { who: 'hero', mood: 'half', text: "Wait. Do the bit with your heel again." },
    ],
    // 2: caught practising (a choice)
    [
      { who: 'duelist', mood: 'smirk', text: "How long have you been getting up before me?" },
      { who: 'hero', mood: 'neutral', text: "Couldn't sleep." },
      { who: 'duelist', mood: 'neutral', text: "I saw you doing the step. You've nearly got it." },
      { who: 'hero', mood: 'half', text: "How long were you watching?" },
      { who: 'duelist', mood: 'neutral', text: "Long enough to see your back foot drag. Try turning it out. There!",
        ask: [
          { label: 'Thank him', lines: [
            { who: 'hero', mood: 'neutral', text: "Thanks. You can come over next time, you know." },
            { who: 'duelist', mood: 'surprised', text: "Oh. I thought you wanted to be left alone." },
            { who: 'duelist', mood: 'neutral', text: "I'll bring breakfast." },
          ] },
          { label: 'Say nothing', lines: [
            { who: 'hero', mood: 'neutral', text: '...' },
            { who: 'duelist', mood: 'smirk', text: "Okay, I'll go back behind my tree." },
            { who: 'duelist', mood: 'neutral', text: "If you need me, you know which one." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'duelist', mood: 'smirk', text: "Can I borrow your sword a second?", recall: ["Tomorrow, you're bringing breakfast. Can I borrow your sword a second?","Permission to come out from behind the tree and borrow your sword?"] },
      { who: 'hero', mood: 'worried', text: "What for?" },
      { who: 'duelist', mood: 'neutral', text: "You change hands halfway through the turn. I've been trying to do it and I keep dropping mine." },
      { who: 'hero', mood: 'neutral', text: "Mine gets hot. You'll drop it too." },
      { who: 'duelist', mood: 'sly', text: "What if you throw it to me? Just as you turn. I take the next swing." },
      { who: 'hero', mood: 'half', text: "On the step you taught me?" },
      { who: 'duelist', mood: 'smirk', text: "No, that funny little sideways one you do." },
      { who: 'hero', mood: 'deadpan', friends: { duelist: 'sweat' }, text: "That IS the step you taught me." },
      { who: 'duelist', mood: 'bow', text: "Mine goes straight ahead. Come here, let me show you yours." },
      { who: 'hero', mood: 'smirk', text: "Watch my toes." },
    ],
  ],
  // (v0.70.0) the hero and the archer: saving feathers, a miss, and Sunfall
  'hero+archer': [
    // 1: the count
    [
      { who: 'archer', mood: 'neutral', text: "Eleven left. Did you see where the last one went?" },
      { who: 'hero', mood: 'neutral', text: "I picked it up." },
      { who: 'archer', mood: 'neutral', text: "Where is it?" },
      { who: 'hero', mood: 'neutral', text: "Which half do you want?" },
      { who: 'archer', mood: 'neutral', text: "Oh. Give me the end with the feathers." },
      { who: 'hero', mood: 'neutral', text: "Here. I've got a few more in my bag." },
      { who: 'archer', mood: 'neutral', text: "You've been carrying all these around?" },
      { who: 'hero', mood: 'half', text: "I saw you take the feathers off one. Thought you might want them." },
      { who: 'archer', mood: 'grin', text: "I do. Here, I'll show you how to get them off in one piece." },
    ],
    // 2: the miss (a choice)
    [
      { who: 'archer', mood: 'sulking', text: "You can stop pretending you didn't see me miss." },
      { who: 'hero', mood: 'neutral', text: "I was looking for your arrow." },
      { who: 'archer', mood: 'neutral', text: "You were looking at the sky." },
      { who: 'hero', mood: 'half', text: "I thought you might want a minute.",
        ask: [
          { label: 'Say something', lines: [
            { who: 'hero', mood: 'neutral', text: "That was a hard shot. I couldn't have made it." },
            { who: 'archer', mood: 'neutral', text: "You couldn't have made it from half as far." },
            { who: 'hero', mood: 'neutral', text: "That's what I'm saying." },
            { who: 'archer', mood: 'grin', text: "Sorry. I'm still a bit mad about it." },
          ] },
          { label: "Don't", lines: [
            { who: 'hero', mood: 'neutral', text: "..." },
            { who: 'archer', mood: 'neutral', text: "Here. Found it myself." },
            { who: 'archer', mood: 'neutral', text: "Give me your bag. I'll do the feathers tonight." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'archer', mood: 'aiming', text: "Have you got a minute? I want to try something.", recall: ["I found a shot we can both miss.","Remember that arrow I missed with? I've got an idea."] },
      { who: 'hero', mood: 'neutral', text: "Go on." },
      { who: 'archer', mood: 'neutral', text: "Can you light an arrow with your sword?" },
      { who: 'hero', mood: 'worried', text: "Yeah, if you hold it still." },
      { who: 'archer', mood: 'neutral', text: "I was thinking I'd shoot it straight up." },
      { who: 'hero', mood: 'half', text: "That'd be the opposite of holding it still." },
      { who: 'archer', mood: 'cocky', text: "I've seen you jump. Remember that ledge? I called for help and you were up there before I could blink." },
      { who: 'hero', mood: 'deadpan', friends: { archer: 'laugh' }, text: "I had a running start." },
      { who: 'archer', mood: 'neutral', text: "Then I'll give you room. When the arrow comes down, hit it with the flat of your sword." },
      { who: 'hero', mood: 'smirk', text: "You want me to break another one?" },
      { who: 'archer', mood: 'neutral', text: "I want to see how far the sparks go. And you know how to fix the feathers now." },
      { who: 'hero', mood: 'neutral', text: "All right. Tell me when." },
    ],
  ],
  // (v0.70.0) the hero and the healer: swapped blankets, keeping watch, and Dawnbreak
  'hero+healer': [
    // 1: the blanket
    [
      { who: 'healer', mood: 'stern', text: "Come here. Let me see that arm." },
      { who: 'hero', mood: 'neutral', text: "It stopped bleeding." },
      { who: 'healer', mood: 'stern', text: "That's good. Could you get it off my blanket, then?" },
      { who: 'hero', mood: 'half', friends: { healer: 'notice' }, text: "That's my blanket." },
      { who: 'healer', mood: 'teasing', text: "Is it? Oh, there's the patch. I've been sleeping under this all week." },
      { who: 'hero', mood: 'neutral', friends: { healer: 'sweat' }, text: "I know." },
      { who: 'healer', mood: 'smile', text: "You could've said something. Hold still, this might sting." },
      { who: 'hero', mood: 'neutral', text: "Didn't feel it." },
      { who: 'healer', mood: 'amused', text: "You nearly took my hand with you. Here, hold the end of this." },
      { who: 'healer', mood: 'smile', text: "And take my blanket tonight. It's the one without blood on it." },
    ],
    // 2: why he listens (a choice)
    [
      { who: 'healer', mood: 'tired', text: "I've saved you a place. Come sit down." },
      { who: 'hero', mood: 'neutral', text: "I can see the road better from here." },
      { who: 'healer', mood: 'neutral', text: "I know. I've been sitting here watching it for you." },
      { who: 'hero', mood: 'neutral', text: "Okay. Move over a bit." },
      { who: 'healer', mood: 'surprised', text: "Oh! I had a whole argument ready. What changed your mind?",
        ask: [
          { label: 'Tell her', lines: [
            { who: 'hero', mood: 'neutral', text: "My sister used to do that. Sit outside with me till I was ready to come in." },
            { who: 'healer', mood: 'sad', text: "What did you do out there?" },
            { who: 'hero', mood: 'neutral', text: "Waited to see where the embers fell. She always spotted them first." },
            { who: 'healer', mood: 'smile', text: "I'll sit out here with you a while, then." },
          ] },
          { label: 'Shrug', lines: [
            { who: 'hero', mood: 'neutral', text: "You looked cold." },
            { who: 'healer', mood: 'amused', text: "Did I?" },
            { who: 'healer', mood: 'smile', text: "Well, I am. Give me back my half of the blanket." },
          ] },
        ] },
    ],
    // 3: the move
    [
      { who: 'healer', mood: 'neutral', text: "Do you mind if I sing for a bit? I've forgotten how the last verse goes.", recall: ["Can I ask you to sit with me this time? I can't remember how a song goes.","You can have the whole blanket if you'll help me remember a song."] },
      { who: 'hero', mood: 'neutral', text: "Which song?" },
      { who: 'healer', mood: 'smile', text: "The one we sang at sunrise. In winter we'd rush through it so we could get back inside." },
      { who: 'hero', mood: 'worried', text: "Can you do the bit you were humming just now?" },
      { who: 'healer', mood: 'teasing', text: "What, this bit?" },
      { who: 'healer', mood: 'neutral', text: "Oh! Your sword lit up. Hold it out a little, let me try that again." },
      { who: 'hero', mood: 'half', text: "It gets brighter when you go up at the end." },
      { who: 'healer', mood: 'stern', text: "Wait for the third verse. That's the high one. Try a swing when I nod." },
      { who: 'healer', mood: 'worried', text: "If I can remember the words." },
      { who: 'hero', mood: 'neutral', text: "Go back to the beginning. I'll listen." },
      { who: 'healer', mood: 'smile', text: "All right. Sit by me so you can hear the low part." },
    ],
  ],
  // (v0.70.5) the six pairs without the hero, from plan 27 section 5 and plan 12's running things. Each third talk is
  // where their pair move comes from (docs/plan/done/28-pair-moves-round-two.md).
  // The mage and the duelist: "She wants to know what's under the mask. He gives her a new, sillier answer every time."
  'mage+duelist': [
    // 1: the scar
    [
      { who: 'mage', mood: 'neutral', text: "Can I ask you something about the mask?" },
      { who: 'duelist', mood: 'smirk', text: "Everybody gets one question. Make it good." },
      { who: 'mage', mood: 'determined', text: "What's underneath?" },
      { who: 'duelist', mood: 'sly', text: "A terrible scar. Right across here." },
      { who: 'mage', mood: 'pout', text: "Is there really?" },
      { who: 'duelist', mood: 'neutral', text: "That was two questions. No." },
      { who: 'mage', mood: 'surprised', text: "Then why tell me that?" },
      { who: 'duelist', mood: 'neutral', text: "People hear \"scar\" and suddenly they're very polite about leaving me alone." },
      { who: 'mage', mood: 'neutral', text: "Oh. Do you want me to leave you alone?" },
      { who: 'duelist', mood: 'bow', text: "I'd quite like to see how you drew the scar." },
    ],
    // 2: worse answers (a choice: which one she believes)
    [
      { who: 'mage', mood: 'determined', text: "New day. I get another question. What's under the mask?" },
      { who: 'duelist', mood: 'sly', text: "Another mask. A smaller one." },
      { who: 'mage', mood: 'pout', text: "And under that?" },
      { who: 'duelist', mood: 'smirk', friends: { mage: 'laugh' }, text: "My brother's face. We swapped." },
      { who: 'mage', mood: 'surprised', text: "Wow, you worked on that one." },
      { who: 'duelist', mood: 'laughing', text: "All morning. That's two good answers I've given you now." },
      { who: 'mage', mood: 'neutral', text: "Hang on. I'm still trying to pick my favorite.",
        ask: [
          { label: 'The small mask', lines: [
            { who: 'mage', mood: 'neutral', text: "The smaller mask. Do you ever take that one off?" },
            { who: 'duelist', mood: 'neutral', text: "Sometimes. When there's no one around." },
            { who: 'mage', mood: 'happy', text: "Okay. I'll leave that part of the drawing blank." },
          ] },
          { label: 'The brother', lines: [
            { who: 'mage', mood: 'worried', text: "The brother. Do you really have one?" },
            { who: 'duelist', mood: 'neutral', text: "Sophie, could we leave my family out of the book?" },
            { who: 'mage', mood: 'sad', text: "Oh. Sure. Sorry, I thought we were still playing." },
          ] },
          { label: 'Neither', lines: [
            { who: 'mage', mood: 'determined', text: "I don't think I believe either one." },
            { who: 'duelist', mood: 'neutral', text: "Going to ask again tomorrow?" },
            { who: 'mage', mood: 'neutral', text: "I might. I like hearing what you come up with." },
          ] },
        ] },
    ],
    // 3: the sketchbook and the ramp of ice (Rime Spiral)
    [
      { who: 'mage', mood: 'neutral', text: "I've got a question. About skating, this time.", recall: ["I left your face blank. Do you want to draw it yourself?","Here. I took the part about your family out. You can check.","I thought of a better question for today."] },
      { who: 'duelist', mood: 'surprised', text: "How many pages have you got on me now?" },
      { who: 'mage', mood: 'neutral', text: "Two. There's a whole bit about you breaking your nose on the ice. I forgot to ask how." },
      { who: 'duelist', mood: 'neutral', text: "...", cps: 4 },
      { who: 'mage', mood: 'worried', text: "You don't have to tell me." },
      { who: 'duelist', mood: 'bow', text: "No, hang on. I'm trying to remember which fall it was." },
      { who: 'duelist', mood: 'neutral', text: "Oh, I remember. Went backwards off the bank and caught my nose on my own knee. Here, I'll show you." },
      { who: 'mage', mood: 'surprised', text: "You mean the jump, right? There's no ice here." },
      { who: 'duelist', mood: 'smirk', text: "You could make me some. A ramp, curling up like a staircase.", fx: 'frost' },
      { who: 'mage', mood: 'determined', text: "How high?" },
      { who: 'duelist', mood: 'neutral', text: "Keep building it just ahead of me. When I run out of ice, I'll jump." },
      { who: 'mage', mood: 'worried', text: "And when you come down?" },
      { who: 'duelist', mood: 'sly', text: "Break it up underneath me. I'll try to keep my knees out of my face." },
      { who: 'mage', mood: 'happy', text: "Wait, I'm drawing this one from the side." },
    ],
  ],
  // The mage and the archer: "The mage names the monsters. The archer won't use the names. Then one day she does."
  'mage+archer': [
    // 1: that one
    [
      { who: 'mage', mood: 'happy', text: "I think I'm going to call those little jumpy ones Hoppers." },
      { who: 'archer', mood: 'neutral', text: "I'd rather you didn't." },
      { who: 'mage', mood: 'pout', text: "I thought you'd like that one. It's short." },
      { who: 'archer', mood: 'neutral', friends: { mage: 'sweat' }, text: "I watched you wait for one to get back on its feet before you hit it." },
      { who: 'mage', mood: 'worried', text: "It was stuck on its back!" },
      { who: 'archer', mood: 'neutral', text: "And it bit you." },
      { who: 'mage', mood: 'neutral', text: "A little." },
      { who: 'archer', mood: 'neutral', text: "Call it \"that one\" when I'm there, will you?" },
      { who: 'mage', mood: 'determined', text: "What if it's just Hopper in my book?" },
      { who: 'archer', mood: 'neutral', text: "Deal." },
    ],
    // 2: almost (a choice: push or not)
    [
      { who: 'archer', mood: 'neutral', text: "I saw one I don't think you've got. By the river. Long neck, stripes." },
      { who: 'mage', mood: 'happy', text: "A Ribbon Neck! Which bank?" },
      { who: 'archer', mood: 'neutral', text: "Left. There was a little one too.", cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Wait. You came all the way back here to tell me about it?" },
      { who: 'archer', mood: 'sulking', text: "I was coming back anyway." },
      { who: 'mage', mood: 'determined', text: "You nearly said Ribbon Neck.",
        ask: [
          { label: 'Push', lines: [
            { who: 'mage', mood: 'neutral', text: "Go on. I want to hear you say it." },
            { who: 'archer', mood: 'sulking', text: "Sophie, I shot the big one." },
            { who: 'mage', mood: 'worried', text: "Oh. Was the little one still there?" },
            { who: 'archer', mood: 'neutral', text: "Yeah. That's why I don't like giving them names." },
          ] },
          { label: 'Let it go', lines: [
            { who: 'mage', mood: 'neutral', text: "All right. That one with the stripes. How big was the little one?" },
            { who: 'archer', mood: 'surprised', text: "About as tall as your knee." },
            { who: 'archer', mood: 'neutral', text: "Here, I'll show you where the stripes go." },
          ] },
        ] },
    ],
    // 3: a name out loud (Thunderline)
    [
      { who: 'archer', mood: 'neutral', text: "I'm going to need more arrows. I used six on those Biters." },
      { who: 'mage', mood: 'surprised', text: "Did you just say Biters?" },
      { who: 'archer', mood: 'surprised', text: "...", cps: 4 },
      { who: 'archer', mood: 'sulking', text: "Don't you dare write that down." },
      { who: 'mage', mood: 'happy', text: "I won't. Here, look at what I drew instead.", recall: ["I won't. I remember what you told me at the river.","I won't. Do you want to see how the stripes came out?"] },
      { who: 'archer', mood: 'neutral', text: "Is that my bow on the next page?" },
      { who: 'mage', mood: 'determined', text: "I couldn't work out what these little caps are made of." },
      { who: 'archer', mood: 'neutral', text: "Iron. Why's your hand doing that?" },
      { who: 'mage', mood: 'casting', text: "Oh! The lightning's jumping across to the tips.", fx: 'storm' },
      { who: 'archer', mood: 'surprised', text: "Sophie, I'm still holding it." },
      { who: 'mage', mood: 'neutral', text: "Sorry! I thought if I could get it to stay there, you could run it right up to them." },
      { who: 'archer', mood: 'aiming', text: "Try again. I'll tell you when to stop." },
      { who: 'mage', mood: 'worried', text: "Are you sure?" },
      { who: 'archer', mood: 'grin', text: "You can let go of my sleeve now. I'm staying." },
    ],
  ],
  // The mage and the healer: "They trade spells for songs, and talk about the other three."
  'mage+healer': [
    // 1: the trade
    [
      { who: 'healer', mood: 'smile', text: "If I teach you the high part, will you show me how to do that thing with the frost?" },
      { who: 'mage', mood: 'happy', text: "Deal! Song first." },
      { who: 'healer', mood: 'neutral', text: "Start down here. I'll come in when you get to the high bit." },
      { who: 'mage', mood: 'determined', text: "La... laaa." },
      { who: 'healer', mood: 'amused', friends: { mage: 'sweat' }, text: "That's already the high bit, Sophie." },
      { who: 'mage', mood: 'pout', friends: { healer: 'laugh' }, text: "Well, that's as low as I go!" },
      { who: 'mage', mood: 'casting', text: "Your turn. Start with a little frost. Point at the pot and push." },
      { who: 'healer', mood: 'surprised', text: "Oh. My sleeve.", fx: 'frost' },
      { who: 'mage', mood: 'worried', text: "Don't bend your arm! It'll crack." },
      { who: 'healer', mood: 'amused', text: "I can't. My sleeve's frozen to my knee." },
      { who: 'mage', mood: 'worried', text: "I'm sorry! Stop laughing, I need you to hold still." },
    ],
    // 2: the other three (a choice: who first)
    [
      { who: 'healer', mood: 'stern', text: "You've drawn us all at dinner. Can I see?" },
      { who: 'mage', mood: 'neutral', text: "Which page? There are three." },
      { who: 'healer', mood: 'neutral', text: "The one with the little faces down the side. Who's this?",
        ask: [
          { label: '{hero}', lines: [
            { who: 'mage', mood: 'neutral', text: "That's {hero} coming back for seconds. He never does that when I cook." },
            { who: 'healer', mood: 'smile', text: "Do you want to know what he asked me yesterday?" },
            { who: 'mage', mood: 'worried', text: "Was it how to get the salt out?" },
            { who: 'healer', mood: 'neutral', text: "It was how to make those little dumplings you put in." },
          ] },
          { label: 'Simon', lines: [
            { who: 'mage', mood: 'neutral', text: "Simon. I can't get his mouth right. How does he eat with the mask on?" },
            { who: 'healer', mood: 'amused', friends: { mage: 'laugh' }, text: "He tips it up a bit. Like a lid." },
            { who: 'mage', mood: 'neutral', text: "Yesterday he took it right off. I didn't want him to catch me looking." },
            { who: 'healer', mood: 'smile', friends: { mage: 'sweat' }, text: "He was trying to get you to pass the butter. I think he'd have liked you to look." },
          ] },
          { label: 'Tess', lines: [
            { who: 'healer', mood: 'worried', text: "Tess? Is that what time she came off watch?" },
            { who: 'mage', mood: 'worried', text: "No, that's when I went to bed. She told me she was coming too." },
            { who: 'healer', mood: 'tired', text: "She walked around the fire till morning. I could hear her." },
            { who: 'mage', mood: 'neutral', text: "You were awake that long?" },
            { who: 'healer', mood: 'smile', text: "Yes. I suppose I could've gone and sat with her." },
          ] },
        ] },
    ],
    // 3: both at once (Tide Hymn)
    [
      { who: 'mage', mood: 'determined', text: "How about we try your song and my spell together?", recall: ["The dumplings can wait. Can we try your song with my spell?","I passed Simon the butter this time. Ready to try your song with my spell?","If you can't sleep either, can we try the song again?"] },
      { who: 'healer', mood: 'smile', text: "Sleeves rolled up this time. On three." },
      { who: 'mage', mood: 'happy', text: "One, two... three!" },
      { who: 'healer', mood: 'surprised', text: "Sophie? Look under the pot.", fx: 'splash', cps: 4 },
      { who: 'mage', mood: 'surprised', text: "Is that the fire running up the sides?" },
      { who: 'healer', mood: 'surprised', text: "It's the water! It's picking up the light from my song." },
      { who: 'mage', mood: 'happy', text: "Look, it's coming round again!" },
      { who: 'healer', mood: 'neutral', text: "Keep singing with me. Slower now." },
      { who: 'mage', mood: 'determined', text: "Could we get it to go round everybody?" },
      { who: 'healer', mood: 'smile', text: "If you take the high bit, I think we could." },
    ],
  ],
  // The duelist and the archer: "She is the only one who never claps. He likes her for it, and asks her what he got wrong."
  'duelist+archer': [
    // 1: no clap
    [
      { who: 'duelist', mood: 'smirk', text: "Did you see that last spin?" },
      { who: 'archer', mood: 'neutral', text: "Yes." },
      { who: 'duelist', mood: 'neutral', text: "Funny. I didn't hear you clap." },
      { who: 'archer', mood: 'neutral', text: "My hands were full." },
      { who: 'duelist', mood: 'surprised', text: "With what?" },
      { who: 'archer', mood: 'neutral', text: "My bow. I was shooting the bird that came up behind you while you were taking a bow." },
      { who: 'duelist', mood: 'neutral', text: "How close did it get?" },
      { who: 'archer', mood: 'neutral', text: "Hold still. There's a feather in your collar." },
    ],
    // 2: the left foot (a choice)
    [
      { who: 'duelist', mood: 'neutral', text: "Say I leave out the bow. What else would you change?" },
      { who: 'archer', mood: 'neutral', text: "Your left foot." },
      { who: 'duelist', mood: 'surprised', friends: { archer: 'laugh' }, text: "I'm quite attached to it." },
      { who: 'archer', mood: 'neutral', text: "You land on it half a step late. That's when the bird got in." },
      { who: 'duelist', mood: 'laughing', text: "I've been doing it that way for two years. Nobody's ever said a word." },
      { who: 'duelist', mood: 'sly', text: "You really watched the whole thing?",
        ask: [
          { label: 'Ask for more', lines: [
            { who: 'duelist', mood: 'neutral', text: "Tell me what else you saw." },
            { who: 'archer', mood: 'neutral', text: "You look for the crowd before you land." },
            { who: 'duelist', mood: 'surprised', text: "I was looking at you." },
            { who: 'archer', mood: 'neutral', text: "I know. Watch your feet." },
          ] },
          { label: 'Try it now', lines: [
            { who: 'duelist', mood: 'smirk', text: "All right, watch this. Left foot first.", fx: 'skate' },
            { who: 'duelist', mood: 'sly', text: "Better?" },
            { who: 'archer', mood: 'neutral', text: "Worse." },
            { who: 'duelist', mood: 'neutral', text: "Okay. Tomorrow, then. Will you come watch?" },
          ] },
        ] },
    ],
    // 3: fast enough (Arrowstep)
    [
      { who: 'duelist', mood: 'smirk', text: "I finally got the left foot right. Want to see?", recall: ["Kept my eyes on my feet this time. Want to see?","I practiced. I think it's safe for you to watch now."] },
      { who: 'archer', mood: 'neutral', text: "Show me." },
      { who: 'duelist', mood: 'bow', text: "Just you in the audience tonight.", fx: 'skate' },
      { who: 'archer', mood: 'neutral', text: "...", cps: 4 },
      { who: 'duelist', mood: 'sly', text: "Well? How'd I do?" },
      { who: 'archer', mood: 'neutral', text: "I'd clap, but I need my hands for something. How narrow a thing can you land on?" },
      { who: 'duelist', mood: 'surprised', text: "How narrow?" },
      { who: 'archer', mood: 'aiming', text: "An arrow. I could put one right under your foot as you come down." },
      { who: 'duelist', mood: 'neutral', text: "And if I need another step?" },
      { who: 'archer', mood: 'neutral', text: "I'll be watching your feet. You'll have it." },
      { who: 'duelist', mood: 'smirk', text: "Okay. Let's start low." },
    ],
  ],
  // The duelist and the healer: "She talks to him the same way with the mask on or off."
  'duelist+healer': [
    // 1: the bowl (his mask off)
    [
      { who: 'healer', mood: 'smile', text: "Both hands, Simon. I filled it right to the top." },
      { who: 'duelistBare', mood: 'surprised', text: "Oh. Thanks." },
      { who: 'healer', mood: 'neutral', text: "Is it too hot?" },
      { who: 'duelistBare', mood: 'neutral', text: "No. You didn't say anything." },
      { who: 'healer', mood: 'neutral', text: "About what?" },
      { who: 'duelistBare', mood: 'neutral', text: "I took my mask off. People usually say something." },
      { who: 'healer', mood: 'surprised', text: "Oh, I'm sorry. I thought you wanted to eat in peace." },
      { who: 'duelistBare', mood: 'laughing', text: "I do. It's just hard to eat when you're waiting to hear what somebody's going to say." },
      { who: 'healer', mood: 'stern', friends: { duelist: 'laugh' }, text: "Well, if you get any on your chin I'll let you know." },
    ],
    // 2: on, off, on (a choice: ask her or not)
    [
      { who: 'duelist', mood: 'smirk', text: "I think you've given me more than anybody else." },
      { who: 'healer', mood: 'smile', text: "I have. You missed lunch." },
      { who: 'duelistBare', mood: 'neutral', text: "Celestia? Can you hear me all right from there?" },
      { who: 'healer', mood: 'smile', text: "Yes. Why are you backing away?" },
      { who: 'duelist', mood: 'sly', text: "How about now? Any difference?" },
      { who: 'healer', mood: 'amused', text: "That's three times you've had that mask on and off. What am I listening for?",
        ask: [
          { label: 'Ask her', lines: [
            { who: 'duelistBare', mood: 'neutral', text: "Do I sound any different without it?" },
            { who: 'healer', mood: 'neutral', text: "A little. I can hear you take a breath before you speak." },
            { who: 'duelistBare', mood: 'surprised', text: "You can hear that?" },
            { who: 'healer', mood: 'smile', text: "Mm. I used to do that before a solo. Is that what you're worried about?" },
          ] },
          { label: 'Let it go', lines: [
            { who: 'duelist', mood: 'neutral', text: "Oh, nothing. Can I have a little more?" },
            { who: 'healer', mood: 'teasing', text: "Of course. Come back over here. I'm not walking all that way." },
            { who: 'duelistBare', mood: 'neutral', text: "Sorry. Here, let me get yours too." },
          ] },
        ] },
    ],
    // 3: skate while she rings (Great Bell)
    [
      { who: 'healer', mood: 'neutral', text: "Can I ask you something?", recall: ["I tried that breath of yours before I sang today. It helped. Can I ask you something?","You can leave the bowls. Can I ask you something?"] },
      { who: 'duelist', mood: 'neutral', text: "Go ahead." },
      { who: 'healer', mood: 'smile', text: "Would you skate for me? I've been trying to keep time with you on the bell." },
      { who: 'duelist', mood: 'surprised', text: "Here? Where am I going to find ice?" },
      { who: 'healer', mood: 'stern', text: "I've got a patch of ice picked out. You won't need much room." },
      { who: 'duelist', mood: 'sly', text: "Want the mask on?" },
      { who: 'healer', mood: 'amused', text: "Up to you. I'll be watching your feet." },
      { who: 'duelistBare', mood: 'smirk', text: "...Off, then." },
      { who: 'healer', mood: 'neutral', text: "I'll ring on the turns. Slow down a little if I fall behind." },
      { who: 'duelistBare', mood: 'neutral', text: "What if I miss a turn?" },
      { who: 'healer', mood: 'smile', text: "Keep going. I'll catch you on the next one." },
    ],
  ],
  // The archer and the healer: "They disagree about the wound more than anyone. They are also each other's best friend."
  'archer+healer': [
    // 1: one blanket
    [
      { who: 'healer', mood: 'stern', text: "Tess, you've got all the blanket." },
      { who: 'archer', mood: 'neutral', text: "You've got half." },
      { who: 'healer', mood: 'teasing', text: "I've got the corner with the hole in it." },
      { who: 'archer', mood: 'grin', friends: { healer: 'laugh' }, text: "Put your nose through. You can breathe." },
      { who: 'healer', mood: 'neutral', text: "I thought you'd come to bed hours ago." },
      { who: 'archer', mood: 'neutral', text: "I was thinking about home. I'd shut that hole tomorrow if I could." },
      { who: 'healer', mood: 'worried', text: "Is that why you've been taking everybody's watch?" },
      { who: 'archer', mood: 'neutral', text: "You were tired." },
      { who: 'healer', mood: 'neutral', text: "So were you. Come here. I'll take the bit with the hole." },
      { who: 'archer', mood: 'sulking', text: "Give it here. I can sew that up." },
    ],
    // 2: worse, and one falls asleep (a choice: which)
    [
      { who: 'archer', mood: 'determined', text: "You took my watch. I thought you were still mad at me." },
      { who: 'healer', mood: 'stern', text: "I am. You said you'd shut the wound tomorrow if you could." },
      { who: 'archer', mood: 'neutral', text: "I would. You saw what they did to my village." },
      { who: 'healer', mood: 'angry', text: "I saw. And I keep thinking about who else we'd lose if we did." },
      { who: 'archer', mood: 'sulking', text: "I know. I just wish I could go home and tell them how long it'll be." },
      { who: 'healer', mood: 'tired', text: "I wish I knew. Here, give me that needle before you fall asleep on it.",
        ask: [
          { label: 'Tess nods off', lines: [
            { who: 'archer', mood: 'neutral', text: "I've only got a couple more...", cps: 10 },
            { who: 'healer', mood: 'amused', text: "Tess? Oh, sweetheart. You sewed it to my skirt." },
            { who: 'healer', mood: 'smile', text: "All right. I suppose I'm sleeping here." },
          ] },
          { label: 'Celestia nods off', lines: [
            { who: 'healer', mood: 'tired', text: "I'll just close my eyes while you finish...", cps: 10 },
            { who: 'archer', mood: 'sulking', text: "Celestia. You're on my arm." },
            { who: 'archer', mood: 'neutral', text: "Oh, well. It'll keep till morning." },
          ] },
        ] },
    ],
    // 3: remembering the night before (Night Hunt)
    [
      { who: 'archer', mood: 'neutral', text: "I finished the blanket.", recall: ["I got your skirt loose. Sorry about that.","I couldn't feel my fingers when I woke up."] },
      { who: 'healer', mood: 'neutral', text: "Good. I was getting used to sleeping with my nose out.", recall: ["Good. I was wondering how we'd get up without tearing it.","You could've woken me up."] },
      { who: 'archer', mood: 'neutral', text: "You were singing in your sleep, you know." },
      { who: 'healer', mood: 'smile', text: "Was I any good?" },
      { who: 'archer', mood: 'grin', text: "I liked the bit about me." },
      { who: 'healer', mood: 'teasing', text: "Oh, Te-ess... That bit?" },
      { who: 'healer', mood: 'healing', text: "Wait, your bowstring's caught on my lantern. Let me get it." },
      { who: 'archer', mood: 'surprised', text: "I got it. Sing my name again, would you? The string lit up." },
      { who: 'healer', mood: 'neutral', text: "Try an arrow this time. I'll hold the note." },
      { who: 'archer', mood: 'aiming', text: "...", fx: 'twang', cps: 4 },
      { who: 'archer', mood: 'surprised', text: "I can still see it. All the way out there." },
      { who: 'healer', mood: 'stern', text: "There. Now I can keep an eye on you even in the dark." },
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
  // A previous answer can change how they bring this up. Old saves and skipped choices use the ordinary line.
  const reply = Bank.story.bonds?.answers?.[due.pair];
  let L = BOND_TALKS[due.pair][due.n].map(l => ({ ...l, text: l.recall?.[reply] || l.text }));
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
    if (this.bond) {
      const B = Bank.story.bonds;
      (B.answers || (B.answers = {}))[this.bond] = i;
    }
    this.lines.splice(this.i + 1, 0, ...o.lines.map(q => nameLine(Object.assign({}, q))));
    this.chose = o.label;
    this.i++; this.lt0 = App.wall; this.nextTap = App.wall + 0.12; Sfx.play('ui');
  };
  CampTalk.key = function (code) {
    const L = asking(this);
    if (L) {
      if (code === 'ArrowUp' || code === 'KeyW') { this.askSel = (this.askSel + L.ask.length - 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (code === 'ArrowDown' || code === 'KeyS') { this.askSel = (this.askSel + 1) % L.ask.length; Sfx.play('uiMove'); return true; }
      if (ACT_KEYS.has(code) && App.wall - this.lt0 < L.text.length / this.CPS + 0.3) return true;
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
