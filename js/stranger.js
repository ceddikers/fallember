'use strict';
// THE KIND STRANGER (v0.50.0): the story plan's build order, step 4 (docs/plan/12-story.md, sections 3 and 7).
// "After it, a kind stranger thanks them and helps them. He is the villain."
//
// Once, ever, right after the Shell Beast falls: a tall man with a lantern comes down the steps of the Drowned Court.
// He thanks them, looks at the mage's arm, and gives them a Rising Ash ("ash from our lamps") for the pouch. Nobody
// asks his name. He is the head of the Lantern Abbey, met again in act 3.
//
// How he talks (plan 12 section 9, plan 14): polite from the first line to the last, lines twice as long as anyone
// else's, asks questions and says thank you, never lies. Every line here is true, even the fog.
//
// THE STRANGER is a stand-in name (the user names everyone). Until the user makes the pictures, the panels are the
// cutscene player's dark stand-ins with what each picture is to show (docs/look/cutscenes/prompts.txt).

CUTSCENE_NAMES.stranger = 'THE STRANGER';

CUTSCENES.stranger = [
  { pic: 'stranger-steps', desc: 'The Drowned Court after the Shell Beast: wet stone steps, broken shell plates. A tall, kind-faced man in long grey robes comes down the steps holding a paper lantern. The swordsman and the girl mage look up at him, tired.',
    lines: [
      { who: 'stranger', mood: 'thankful', text: 'Thank you. Truly. That creature has kept every pilgrim off this road since the spring.' },
      { who: 'mage', mood: 'surprised', text: "Where were they headed? Oh, sorry. Hi." },
      { who: 'stranger', mood: 'smile', text: 'To the Abbey, higher up. We keep a light there for anyone who climbs. You would both be welcome.' },
      { who: 'hero', mood: 'neutral', text: "We're going all the way up. Is it far?" },
    ] },
  { pic: 'stranger-help', desc: 'Close, warm lantern light: the man in grey kneels and gently holds the girl mage\'s hurt arm, a soft glow under his hand. She looks embarrassed. Behind them the swordsman stands guard, watching him.',
    lines: [
      { who: 'stranger', mood: 'concerned', text: "A fair walk yet. Before you go, may I see your arm? You've been holding it since the shell came down." },
      { who: 'mage', mood: 'flustered', text: "Oh. I thought it'd wear off. I can't straighten it." },
      { who: 'stranger', mood: 'smile', text: "Try it now. And would you take this along, just in case?" },
      { who: 'hero', mood: 'half', text: 'What is it?' },
      { who: 'stranger', mood: 'lantern', text: "Ash from our lamps. If one of you falls, it'll get them back on their feet. Use it when you need it." },
      { who: 'hero', mood: 'neutral', text: "Thanks. Which way do we go from here?" },
      { who: 'stranger', mood: 'concerned', text: "Through the trees. And thank you again. Keep close once you're in the fog." },
    ] },
  { pic: 'stranger-gone', desc: 'Dusk on the Drowned Court. The lantern light moves away up a far path. The swordsman and the girl mage stand alone on the steps; she is holding her arm, which no longer hurts.',
    lines: [
      { who: 'mage', mood: 'happy', text: "Look, I can straighten it again! I should've thanked him." },
      { who: 'hero', mood: 'neutral', text: "You can thank him when we get to the Abbey." },
      { who: 'mage', mood: 'worried', text: "I didn't even ask his name." },
    ] },
];

const Stranger = {
  // the Shell Beast is down (the act 1 boss): the first time ever, he comes, and gives the ash
  after(s, reward) {
    if (Bank.story.metStranger) return;
    Bank.story.metStranger = true;
    if ((Bank.pouch.ash || 0) < POUCH_MAX) { Bank.pouch.ash = (Bank.pouch.ash || 0) + 1; if (reward) (reward.bottles = reward.bottles || []).push('ash'); }
    Bank.save();
    s.afterCut = 'stranger';
  },
};
