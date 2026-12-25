'use strict';
// (plan 27 step 8) Around the nest: the Kindle lesson as stage 2 starts, "What's in the nest" after she falls (scene
// 12), "You all heard that" at the camp between acts 2 and 3 (scene 13), and the Hunter's ambush going for good once the
// nest is won (plan 27 scope 8). The fight and its fall: js/foes/nest-moves.js; drawn: js/foes/nest.js.
// The camp is for the full party. The animated nest adjusts who lifts the wing for smaller groups.
// The ember remembers a little more on each trip.
// Answers (plan 27 section 3): the ember's word at the nest is "Brother."; in scene 13 he tells them the first word it
// he heard on the way home, if anything. Nobody takes an ember from the nest.

// ---------------------------------------------------------------- the Kindle lesson (plan 27 section 7)
if (typeof COACH !== 'undefined') {
  COACH.kindle = { who: 'master', face: 'lesson', title: 'KINDLE', urgent: true, pages: [
    'Kindled: your moves hit harder and do more. It lasts three turns.',
    'Block one of her dives CLEAN while Kindled, and she hits the ground.',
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
      { text: 'Four speckled eggs sit in a hollow lined with glowing embers.' },
      { who: 'hero', mood: 'neutral', text: 'Four.' },
      { who: 'mage', mood: 'surprised', text: 'Oh, she was keeping them warm. All that time we thought she was coming after us.' },
      { who: 'duelist', mood: 'neutral', text: 'Here, I\'ll move these over. That little one\'s right on the edge.' },
      { who: 'healer', mood: 'stern', text: 'Wait. You might crack it.' },
      { text: 'Celestia pulls the wing back down over the nest and tucks the edge in.' },
      { who: 'healer', mood: 'stern', text: 'There. Feel how warm it is under her wing.' },
      { who: 'duelist', mood: 'neutral', text: 'Oh. Even the little one.' },
    ] },
    { pic: 'nest-clear', desc: 'The storm around the crag thinning and pulling apart into rags of cloud. Through the gap, the burning wound in the night sky. The party of five climbing down the rocks, small, the nest behind them.', lines: [
      { text: 'Nobody takes one. On the way down, the storm thins out and drifts off.' },
      { text: 'Through the gap, the wound is still there. It looks closer from up here.' },
    ] },
  ];
}

// ---------------------------------------------------------------- scene 13: you all heard that (the camp after act 2)
// (js/camptalk.js CAMP_SCENES: n is the act just finished, counted over both areas: area 2's act 2 is 5)
// (2026-12-14) what he says about it fits what the player has heard: it used to be "It talked once before", and by
// then it had corrected his elbow every time he fell.
function swordTalk() {
  const said = (typeof Bank !== 'undefined' && Bank.story && Bank.story.emberSaid) || {}, ids = Object.keys(said);
  const fell = ids.some(i => i.startsWith('f-')), nags = ['f-elbow', 's-elbow', 'f-feet', 'f-guard', 's-left'].some(i => said[i]);
  if (!ids.length) return [
    { who: 'hero', mood: 'neutral', text: 'I kept waiting for it to say something else.' },
    { who: 'healer', mood: 'worried', text: 'Has it ever done that before?' },
    { who: 'hero', mood: 'half', text: 'No. It gets warm sometimes, that\'s all.' },
    { who: 'mage', mood: 'worried', text: typeof Bank !== 'undefined' && Bank.story && Bank.story.rival2Bowl ? "That's what he said about his, too. The boy with the bowl." : "I thought I heard you say it at first. Then I saw your face." },
  ];
  return [
    { who: 'hero', mood: 'neutral', text: fell ? 'Sometimes I hear it on the way home. After I fall.' : 'Sometimes I hear it just as I\'m leaving the yard.' },
    { who: 'healer', mood: 'worried', text: 'What does it say?' },
    { who: 'hero', mood: 'half', text: nags ? "Mostly it tells me how to hold my sword." : said['f-up'] ? 'First time, it just said "Up."' : "It checks if I'm ready to go." },
    { who: 'mage', mood: 'surprised', text: nags ? "Wait, you get lessons from the sword too?" : "And all this time I thought you were waiting for me to pack up." },
    { who: 'archer', mood: 'neutral', text: 'Has it called you "brother" before?' },
    { who: 'hero', mood: 'neutral', text: "No. I would've remembered that." },
  ];
}
if (typeof CAMP_SCENES !== 'undefined') CAMP_SCENES[5] = { needs: ['mage', 'duelist', 'archer', 'healer'], get lines() { return [
  { who: 'mage', mood: 'worried', text: '{hero}, can I ask you something about your sword?' },
  { who: 'duelist', mood: 'smirk', text: 'Oh, good. I thought we were all going to pretend we didn\'t hear it.' },
  { who: 'hero', mood: 'deadpan', text: 'What did you hear?' },
  { who: 'duelist', mood: 'laughing', text: typeof Bank !== 'undefined' && Bank.story && Bank.story.campAct4 ? 'See? He did it again. I heard "brother." You?' : '"Brother." Clear as anything. Why, what did you hear?' },
  { who: 'hero', mood: 'neutral', text: 'I wanted to see if you heard it the same way I did.' },
  { who: 'archer', mood: 'neutral', text: 'You knew the voice, didn\'t you?' },
  { who: 'hero', mood: 'neutral', text: "I thought I did." },
  ...swordTalk(),
  // (her page from the camp before: js/area2-story.js, "It's not finished!")
  ...(typeof Bank !== 'undefined' && Bank.story && Bank.story.campAct4 ? [
    { who: 'mage', mood: 'worried', text: 'Should I leave this part out? I can tear out the page.' },
    { who: 'duelist', mood: 'neutral', text: 'Is that what you\'ve been writing? About us?' },
    { who: 'mage', mood: 'flustered', text: 'Some of it. I haven\'t shown anybody.' },
    { who: 'hero', mood: 'half', text: "Keep it. Can I read it sometime?" },
    { who: 'mage', mood: 'happy', text: "Yeah. You can read it now, if you like." },
  ] : []),
  { who: 'healer', mood: 'stern', text: typeof Bank !== 'undefined' && Bank.story && Bank.story.campAct4 ? "In the morning, you two. I want that lamp out." : "All right. That's enough questions for one night. Get some sleep." },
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
