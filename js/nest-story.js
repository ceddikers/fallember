'use strict';
// (plan 27 step 8) Around the nest: the Kindle lesson as stage 2 starts, "What's in the nest" after she falls (scene
// 12), "You all heard that" at the camp between acts 2 and 3 (scene 13), and the Hunter's ambush going for good once the
// nest is won (plan 27 scope 8). The fight and its fall: js/foes/nest-moves.js; drawn: js/foes/nest.js.
// Lines follow docs/plan/14-writing-style.md: the hero says four words or fewer and counts things; the archer five or
// fewer; the healer gives orders; the mage changes direction halfway; the duelist doesn't put anyone down.
// Answers (plan 27 section 3): the ember's word at the nest is "Brother."; in scene 13 he tells them the first word it
// ever said ("Up.", plan 12), not this one. The eggs are kept: nobody takes an ember from the nest.

// ---------------------------------------------------------------- the Kindle lesson (plan 27 section 7)
if (typeof COACH !== 'undefined') {
  COACH.kindle = { who: 'master', face: 'lesson', title: 'KINDLE', urgent: true, pages: [
    'Kindled: your moves hit harder and do more. It lasts three turns.',
    'Block one of her dives perfectly while Kindled, and she hits the ground.',
  ] };
  if (typeof COACH_SHOWN !== 'undefined') COACH_SHOWN.add('kindle');          // (a fight that can't be won without it: it opens on its own)
}

// ---------------------------------------------------------------- scene 12: what's in the nest
function nestEggsScene() {
  return [
    { pic: 'nest-fall', desc: 'The flat crag at the top of the storm. The huge storm-dark mother wyvern has come down beside her nest of woven dead trees, old swords and shields stuck through it. One torn wing is folded over the nest and her scarred head is laid on the rock. Thin rain.', lines: [
      { text: 'She comes down beside the nest. She folds one wing over it and lays her head on the rock.' },
      { who: 'archer', mood: 'neutral', text: 'She\'s not getting up.' },
      { who: 'healer', mood: 'worried', text: 'Wait. Something\'s under her wing.' },
    ] },
    { pic: 'nest-eggs', desc: 'Close on the nest under the lifted edge of a torn wing: four large dark speckled eggs, and under them a bed of glowing orange embers, the light coming up between the shells.', lines: [
      { text: 'Under the wing there are eggs. Under the eggs, the whole nest is lined with embers, still glowing.' },
      { who: 'hero', mood: 'neutral', text: 'Four.' },
      { who: 'mage', mood: 'surprised', text: 'Why would she need embers? Okay, so they\'re warm, and... oh.' },
      { who: 'archer', mood: 'neutral', text: 'Everything up here eats them.' },
      { who: 'duelist', mood: 'neutral', text: 'That\'s a lot of embers. The smith would pay double.' },
      { who: 'healer', mood: 'stern', text: 'No.' },
      { text: 'Celestia pulls the wing back down over the nest and tucks the edge in.' },
      { who: 'healer', mood: 'stern', text: 'Leave them. All of them.' },
      { who: 'duelist', mood: 'neutral', text: 'I was only saying.' },
    ] },
    { pic: 'nest-clear', desc: 'The storm around the crag thinning and pulling apart into rags of cloud. Through the gap, the burning wound in the night sky. The party of five climbing down the rocks, small, the nest behind them.', lines: [
      { text: 'Nobody takes one. On the way down, the storm thins out and drifts off.' },
      { text: 'Through the gap, the wound is still there. It looks closer from up here.' },
      { who: 'hero', mood: 'neutral', text: 'I\'ll cook tonight.' },
      { who: 'duelist', mood: 'laughing', text: 'Please don\'t.' },
    ] },
  ];
}

// ---------------------------------------------------------------- scene 13: you all heard that (the camp after act 2)
// (js/camptalk.js CAMP_SCENES: n is the act just finished, counted over both areas: area 2's act 2 is 5)
// (2026-12-14) what he says about it fits what the player has heard: it used to be "It talked once before", and by
// then it had corrected his elbow every time he fell.
function swordTalk() {
  const said = (typeof Bank !== 'undefined' && Bank.story && Bank.story.emberSaid) || {}, ids = Object.keys(said);
  const fell = ids.some(i => i.startsWith('f-')), nags = ['f-elbow', 'f-feet', 'f-guard'].some(i => said[i]);
  if (!ids.length) return [
    { who: 'hero', mood: 'neutral', text: 'That was the first time.' },
    { who: 'healer', mood: 'worried', text: 'It\'s never said anything before?' },
    { who: 'hero', mood: 'half', text: 'It gets warm. That\'s all.' },
    { who: 'mage', mood: 'surprised', text: 'So it waited until we were all on the floor, and then it talked. That\'s nice? Is that nice?' },
  ];
  return [
    { who: 'hero', mood: 'neutral', text: fell ? 'It talks sometimes. When I fall.' : 'It talks sometimes. When we set out.' },
    { who: 'healer', mood: 'worried', text: 'What does it say?' },
    { who: 'hero', mood: 'half', text: nags ? '"Up." And then it fixes my stance.' : '"Up." That\'s about it.' },
    { who: 'mage', mood: 'surprised', text: nags ? 'So it tells you to get up, and then it teaches you. That\'s nice? Is that nice?' : 'So it\'s a sword that tells you to get up. That\'s nice? Is that nice?' },
    { who: 'archer', mood: 'neutral', text: 'Did it ever say "brother" before?' },
    { who: 'hero', mood: 'neutral', text: 'No.' },
  ];
}
if (typeof CAMP_SCENES !== 'undefined') CAMP_SCENES[5] = { needs: ['mage', 'duelist', 'archer', 'healer'], get lines() { return [
  { who: 'mage', mood: 'worried', text: 'So, um. Are we going to talk about the sword?' },
  { who: 'duelist', mood: 'smirk', text: 'The talking one? I was hoping someone would ask.' },
  { who: 'hero', mood: 'deadpan', text: 'It was the wind.' },
  { who: 'duelist', mood: 'laughing', text: 'The wind called you brother?' },
  { who: 'hero', mood: 'neutral', text: 'Windy place.' },
  { who: 'archer', mood: 'neutral', text: 'You went white. I saw.' },
  { who: 'hero', mood: 'neutral', text: '...' },
  ...swordTalk(),
  // (her page from the camp before: js/area2-story.js, "It's not finished!")
  ...(typeof Bank !== 'undefined' && Bank.story && Bank.story.campAct4 ? [
    { who: 'mage', mood: 'worried', text: 'Can I write that down? It kind of goes with the other thing I\'m working on.' },
    { who: 'duelist', mood: 'neutral', text: 'The thing you won\'t show us?' },
    { who: 'mage', mood: 'flustered', text: 'It\'s still not finished.' },
  ] : []),
  { who: 'healer', mood: 'stern', text: 'Okay. Nobody outside this fire hears about the sword. Now everyone lie down.' },
]; } };

// ---------------------------------------------------------------- after the fight
if (typeof CUTSCENES !== 'undefined') CUTSCENES.nestEggs = nestEggsScene();
if (typeof Run !== 'undefined' && !Run.afterFight.nest) {
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    if (s && kind === 'boss' && F && F.nest && F.over === 'won') {
      Bank.story.nestWon = true;
      // What's in the nest: the first time she is beaten, before the spoils
      if (!Bank.story.nestEggs && typeof Cutscene !== 'undefined') { Bank.story.nestEggs = true; CUTSCENES.nestEggs = nestEggsScene(); s.afterCut = 'nestEggs'; }
      Bank.save();
    }
    return af0.call(this, F, kind);
  };
  Run.afterFight.nest = true;
}
// (plan 27 scope 8) her ambush: in area 2 only in its first act, and never again once the nest is won
if (typeof hunterJoins === 'function' && !hunterJoins.nest) {
  const hj0 = hunterJoins;
  hunterJoins = function (s, enc, kind) {
    if (typeof areaOf === 'function' && areaOf(s) === 2 && (s.act !== 4 || (Bank.story && Bank.story.nestWon))) return enc;
    return hj0(s, enc, kind);
  };
  hunterJoins.nest = true;
}
