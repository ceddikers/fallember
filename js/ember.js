'use strict';
// THE EMBER'S VOICE (v0.49.0): the story plan's build order, step 3 (docs/plan/12-story.md, sections 5 and 10).
// "A voice from the sword as it carries him home." One line each time it carries him home, and one at the start
// of each run once it has spoken. It doesn't know who it was. It wakes a little each time it carries him home.
//
//   stage 1  waking up                                 "Up."
//   stage 2  corrections, like an old habit           "Elbow. Your elbow's out."
//   stage 3  it knows things and doesn't know why     "You still drop your left when you're tired."
//   stage 4  teasing, like family                     "Thirty-one falls. I'm counting too. Don't look so proud."
//   stage 5  it knows ("You got tall.")               after the twist, area 3: not here yet
//
// The hero knows the voice by stage 2. He says nothing: he goes quiet whenever it speaks. He answers only the very
// first time, and with a "..." the first time it corrects him.
//
// Bank.story.emberWoke: how many times it has carried him home (falls) or seen a clear. Bank.story.emberSaid:
// which lines have been said, so each comes once before any comes again.
// Shown over the opening's picture of the blade (scene.cs.intro-ember), darkened, with no name and warm text.

const EMBER_STAGE_AT = [0, 1, 3, 6, 10];          // emberWoke needed for stages 1 to 4

const NUM_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const NUM_TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const NUM_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
function inWords(n) {
  if (n < 10) return NUM_ONES[n];
  if (n < 20) return NUM_TEENS[n - 10];
  if (n < 100) return NUM_TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM_ONES[n % 10] : '');
  return String(n);
}

// each stage's lines, said in order the first time through. text may be a function of c ({ falls, wins }).
const EMBER_LINES = {
  fall: {
    1: [
      { id: 'f-up', text: 'Up.', reply: { mood: 'surprised', text: '...Who\'s there?' } },
      { id: 'f-home', text: "We're home." },
      { id: 'f-again', text: 'Oh, no. Again?' },
    ],
    2: [
      { id: 'f-elbow', text: 'Elbow. Your elbow\'s out.', reply: { mood: 'worried', text: '...' } },
      { id: 'f-feet', text: 'Spread your feet a bit. That\'s better.' },
      { id: 'f-early', text: 'You went early. Wait for the swing.' },
      { id: 'f-breathe', text: 'You can breathe now.' },
      { id: 'f-guard', text: 'Keep that guard up. Even when you\'re tired.' },
    ],
    3: [
      { id: 'f-left', text: 'You still drop your left when you\'re tired.' },
      { id: 'f-count', text: 'You were counting out loud again. I used to do that with you.' },
      { id: 'f-rush', text: 'I was going to tell you to duck. How do I get you to hear me sooner?' },
      { id: 'f-oldman', text: 'Oh, I know that cut! The old man showed me. When was that?' },
    ],
    4: [
      { id: 'f-falls', text: c => inWords(c.falls).replace(/^./, m => m.toUpperCase()) + ' falls. I\'m counting too. Don\'t look so proud.' },
      { id: 'f-heavy', text: 'You\'re heavier than last time. Good. Someone\'s feeding you.' },
      { id: 'f-nearly', text: 'You nearly had it. Hey, you did. I was right there.' },
      { id: 'f-cook', text: 'I used to have to carry you to bed. You\'d pretend you were asleep.' },
    ],
  },
  start: {
    1: [{ id: 's-go', text: 'Ready?' }, { id: 's-up', text: 'Up you get.' }],
    2: [{ id: 's-elbow', text: 'Mind that elbow.' }, { id: 's-left', text: 'Left foot first.' }, { id: 's-out', text: 'You\'re holding your breath again.' }],
    3: [{ id: 's-road', text: 'We used to run down this hill. I think I won.' }, { id: 's-slow', text: 'Slow down a bit. We\'ve got all day.' }],
    4: [{ id: 's-walk', text: 'Try not to fall. It\'s a long walk home for me too.' }, { id: 's-eat', text: 'Did you eat? You never eat first.' }, { id: 's-carry', text: 'Go on. I\'ve got you.' }],
  },
};

const Ember = {
  woke() { return Bank.story.emberWoke || 0; },
  stage() { const w = this.woke(); let st = 0; EMBER_STAGE_AT.forEach((at, i) => { if (i && w >= at) st = i; }); return st; },
  // a line of this kind for the stage it is at: the first not said yet, else any but a first-time one
  pick(kind) {
    const st = this.stage(), L = st && EMBER_LINES[kind][st];
    if (!L) return null;
    const said = Bank.story.emberSaid = Bank.story.emberSaid || {};
    let r = L.find(x => !said[x.id]);
    if (!r) { const again = L.filter(x => !x.reply); r = again[Math.floor(Math.random() * again.length)] || L[0]; }
    said[r.id] = true; Bank.save();
    const c = { falls: Bank.falls(), wins: Bank.wins };
    return { text: typeof r.text === 'function' ? r.text(c) : r.text, reply: r.reply || null };
  },
  // the voice over the darkened blade, then on (then)
  play(line, then) {
    const lines = [{ voice: 'ember', text: line.text }];
    if (line.reply) lines.push({ who: 'hero', mood: line.reply.mood, text: line.reply.text });
    CUTSCENES.ember = [{ pic: PORTRAIT_ART['scene.cs.ember-carry'] ? 'ember-carry' : 'intro-ember', dim: PORTRAIT_ART['scene.cs.ember-carry'] ? 0.85 : 0.68, desc: 'The ember blade in the dark.', lines }];          // (v0.56.0) the user's picture for the ember's voice
    Cutscene.play('ember', then);
  },

  // ---- when it speaks
  // he has fallen: it carries him home, and wakes a little
  fall(then) {
    this.kind = 'fall';          // (plan 41: the animated scene, js/scenes-c.js, plays where he fell)
    Bank.story.emberWoke = this.woke() + 1; Bank.save();
    const line = this.pick('fall');
    if (line) this.play(line, then); else then();
  },
  // the area is cleared: it wakes a little, and says nothing
  clear() { Bank.story.emberWoke = this.woke() + 1; Bank.save(); },
  // a run starts: one line, once it has spoken before
  start(then) {
    this.kind = 'start';          // (plan 41: on the road, js/scenes-c.js)
    const line = this.woke() > 0 && this.pick('start');
    if (line) this.play(line, then); else then();
  },
};
