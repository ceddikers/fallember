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
      { who: 'stranger', mood: 'thankful', text: 'Thank you. That creature\'s been turning pilgrims back since the spring. I was beginning to miss the noise.' },
      { who: 'mage', mood: 'surprised', text: 'Pilgrims? Where do they all go? Oh, sorry. Hi.' },
      { who: 'stranger', mood: 'smile', with: 'mage', text: 'To the Abbey, a little higher up. We leave a lamp burning in the window. You\'re welcome to stay.' },
      { who: 'stranger', mood: 'smile', without: 'mage', text: "There's an Abbey a little higher up. We leave a lamp burning in the window. You're welcome to stay." },
      { who: 'hero', mood: 'neutral', with: 'mage', text: "We're going all the way up. I'm going to close that hole." },
      { who: 'hero', mood: 'neutral', without: 'mage', text: "Thanks. I'm going all the way up, though. I want to close that hole." },
    ] },
  { pic: 'stranger-help', desc: 'Close, warm lantern light: the man in grey kneels and gently holds the girl mage\'s hurt arm, a soft glow under his hand. She looks embarrassed. Behind them the swordsman stands guard, watching him.',
    lines: [
      { who: 'stranger', mood: 'concerned', with: 'mage', text: 'Before you do, may I have a look at that arm? You haven\'t moved it since the shell came down.' },
      { who: 'mage', mood: 'flustered', text: 'Oh, it\'s fine. See? Ow. Okay, yes, please.' },
      { who: 'stranger', mood: 'lantern', without: 'mage', text: 'Then would you take this, for the road?' },
      { who: 'stranger', mood: 'smile', with: 'mage', text: 'There. Keep it warm tonight. And take some of this with you, would you?' },
      { who: 'hero', mood: 'half', text: 'What is it?' },
      { who: 'stranger', mood: 'lantern', text: 'Ash from our lamps. If someone goes down, this\'ll get them back on their feet.' },
      { who: 'hero', mood: 'neutral', text: 'Thanks. I\'ll bring the rest back.' },
      { who: 'stranger', mood: 'concerned', without: 'mage', text: "Oh, no, thank you. I'd much rather you came back in one piece. Do be careful in that fog." },
      { who: 'stranger', mood: 'concerned', with: 'mage', text: 'Oh, no, thank you. I\'d much rather you came back in one piece. Stay together in that fog.' },
    ] },
  { pic: 'stranger-gone', desc: 'Dusk on the Drowned Court. The lantern light moves away up a far path. The swordsman and the girl mage stand alone on the steps; she is holding her arm, which no longer hurts.',
    lines: [
      { who: 'mage', mood: 'happy', text: 'Look, I can move it again! He was really nice, right?' },
      { who: 'mage', mood: 'worried', text: 'Oh no, I never asked his name.' },
      { who: 'hero', mood: 'worried', without: 'mage', text: "Wait. I didn't get his name." },
    ] },
];

CUTSCENES.stranger.partyOnly = true;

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
