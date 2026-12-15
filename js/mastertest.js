'use strict';
// THE MASTER'S TEST, the scenes and the fight's place (plan 53 step 5): docs/plan/53-the-masters-test.md §1 and §5.
//
// After the dragon, home: "Five back" ends with the master's "Ask me again when you can stand up straight." Straight on:
//   standUp    the yard the next morning. The hero asks again; "Fine. All of you, though." The fight.
//   goodEnough won: he stops it himself. "Good enough." The cold tea. "She was faster." Area 3 opens (Bank.story.masterWon).
//   yardLost   lost: he helps each of them up and says one thing to each. "Come back when you've slept." Nothing is taken;
//              area 3 stays shut, and the Gate has a new row, The yard, to try again (no scene before it then).
// Area 2's clear still counts either way. A save that saw "Five back" before this was built gets The yard at the Gate too.

// ---------------------------------------------------------------- the scenes (the yard, everyone in their row)
// (each standing still: a path of two points a pixel apart, never set out on)
const MT_STAND = () => { const P = {}; YARD_ORDER.forEach(k => { P[k] = [[1e9, [YDP.row[k], [YDP.row[k][0] - 1, YDP.row[k][1]]], 40, -1]]; }); return P; };
const MasterYardScene = Object.assign(Object.create(YardScene), {
  timing() {
    this.wait = (i, t) => (i === 0 ? Math.max(t, 1.4) : t + (this.SCRIPT[i].gap || 0.25));
    this.times(0, 0);
    this.PATHS = MT_STAND();
    const last = this.E[this.E.length - 1]; this.out = last + 1.6; this.len = this.out + 1.0;
  },
  heroAt(t) { return this.heroWalking(t, Math.PI * 0.98); },
  look() { return 'E'; },
  sounds() {},
  camera(t) { return A2S.cam([[0, { x: 300, y: 216, z: 1.7 }], [this.len * 0.5, { x: 286, y: 220, z: 1.95 }], [this.len, { x: 276, y: 222, z: 2.1 }]], t); },
});

const StandUpScene = Object.assign(Object.create(MasterYardScene), {
  LINES0: [
    { id: 'dawn', text: 'The next morning. The sun isn\'t over the wall yet, and the hero is already out in the yard.' },
    { id: 'ask', who: 'hero', mood: 'neutral', text: 'You said ask again.' },
    { id: 'look', who: 'master', mood: 'neutral', text: 'I did.', gap: 1.1 },
    { id: 'fine', who: 'master', mood: 'sigh', text: 'Fine. All of you, though.' },
    { id: 'eat', who: 'mage', mood: 'surprised', text: 'Before breakfast?', alt: ['archer'] },
    { id: 'yes', who: 'master', mood: 'lesson', text: 'Before breakfast. Pick up your weapons.' },
  ],
  track() { return [[0, 'lean'], [this.S_('fine') - 0.2, 'shoulder', 0.5], [this.S_('yes'), 'point', 0.4], [this.E_('yes') + 0.4, 'point']]; },
});

const GoodEnoughScene = Object.assign(Object.create(MasterYardScene), {
  LINES0: [
    { id: 'stop', text: 'He lowers the practice sword. Nobody is quite standing.' },
    { id: 'good', who: 'master', mood: 'neutral', text: 'Good enough.' },
    { id: 'that', who: 'duelist', mood: 'surprised', text: 'That\'s it?', alt: ['archer', 'mage'] },
    { id: 'lot', who: 'master', mood: 'neutral', text: 'That\'s a lot.' },
    { id: 'tea', text: 'He picks his tea up off the fence. It has gone cold. He drinks it anyway.', gap: 0.6 },
    { id: 'her', who: 'master', mood: 'neutral', text: 'She was faster.', gap: 0.9 },
    { id: 'who', who: 'hero', mood: 'surprised', text: 'Who was?' },
    { id: 'gone', text: 'He has already gone inside.' },
  ],
  track() { return [[0, 'shoulder'], [this.S_('good'), 'lean', 0.6], [this.S_('tea'), 'lean']]; },
});

const YardLostScene = Object.assign(Object.create(MasterYardScene), {
  LINES0: [
    { id: 'up', text: 'He helps them up, one at a time.' },
    { id: 'm1', who: 'master', mood: 'lesson', text: 'You watch your own hands. Watch mine.' },
    { id: 'm2', who: 'master', mood: 'lesson', text: 'You step back every time. Step in once.' },
    { id: 'm3', who: 'master', mood: 'lesson', text: 'You blocked late every time it mattered.' },
    { id: 'sleep', who: 'master', mood: 'neutral', text: 'Come back when you\'ve slept.', gap: 0.8 },
  ],
  track() { return [[0, 'lean'], [this.S_('m1'), 'shoulder', 0.5], [this.S_('sleep'), 'lean', 0.6]]; },
});

Object.assign(ANIM_SCENES, { mtStandUp: StandUpScene, mtGoodEnough: GoodEnoughScene, mtYardLost: YardLostScene });
if (typeof Music !== 'undefined' && Music.SCENES) Object.assign(Music.SCENES, { mtStandUp: 'lantern', mtGoodEnough: 'lantern', mtYardLost: 'lantern' });

// ---------------------------------------------------------------- the fight
const MasterTest = {
  then: null,
  // whether area 3 is open: won, or a save that was already past its first act
  open3() { const B = Bank.story; return !!(B.masterWon || B.cleared3 || (+B.reach3 || 1) > 1); },
  // the Gate's row, after a loss (or a save that heard "Ask me again" before the fight was built)
  canRetry() { const B = Bank.story; return !!(B.cleared2 && !this.open3() && (B.masterMet || B.fiveBack)); },
  start(then, scene = true) {
    const B = Bank.story, go = () => {
      const P = partyOf().slice(0, PARTY_MAX), bench = ROSTER.filter(k => rosterOpen(k) && !P.includes(k));
      FIGHTS.masterTest = Object.assign({}, withParty(FIGHTS.master, P.map(kind => ({ kind })), bench.map(kind => ({ kind }))), { field: 'yard', area: 2, act: 6 });
      this.then = then; App.masterTest = true; App.fight = 'masterTest'; App.runKind = 'boss';
      beginFight(FIGHTS.masterTest, (Bank.runs || 1) * 31 + 7, {});
    };
    B.masterMet = true; Bank.save();
    if (scene) Cutscene.play('mtStandUp', go); else go();
  },
  after(F) {
    const B = Bank.story, then = this.then || (() => Town.open('gate', true)), won = F.over === 'won';
    App.masterTest = false; App.runKind = null; this.then = null;
    if (won) B.masterWon = true; else B.masterLost = true;
    Bank.save();
    Cutscene.play(won ? 'mtGoodEnough' : 'mtYardLost', then);
  },
};

// the fight's end comes here, not to the run (the run is over by now: the dragon was its last fight)
if (typeof Run !== 'undefined') {
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) { if (App.masterTest) return MasterTest.after(F); return af0.call(this, F, kind); };
}
// "Five back" ends, and the next morning comes straight on (the first time only)
if (typeof Cutscene !== 'undefined') {
  const pl0 = Cutscene.play;
  Cutscene.play = function (id, then) {
    if (id !== 'fiveBack' || Bank.story.masterMet || MasterTest.open3()) return pl0.call(this, id, then);
    return pl0.call(this, id, () => MasterTest.start(then));
  };
}
// the Gate: area 3 only once he is beaten; The yard to try again until then
if (typeof Town !== 'undefined') {
  const ga0 = Town.goArea, de0 = Town.dests, ro0 = Town.rows;
  Town.goArea = function () { const a = ga0.call(this); return a === 3 && !MasterTest.open3() ? 2 : a; };
  Town.dests = function () { const L = de0.call(this); return MasterTest.open3() ? L : L.filter(D => D.area !== 3); };
  Town.rows = function () {
    const R = ro0.call(this);
    if (this.mode !== 'gate' || !MasterTest.canRetry()) return R;
    const i = R.findIndex(r => r.label === 'Set out');
    R.splice(i < 0 ? R.length : i, 0, { label: 'The yard', go: true, text: 'Ask him again.', act: () => { Sfx.play('ui'); MasterTest.start(() => Town.open('gate', true), false); } });
    return R;
  };
}
