'use strict';
// THE MASTER'S TEST, the scenes and the fight's place (plan 53 step 5; moved 2026-12-18, the user: "he should be the fight
// between area 1 act 3 and area 2 act 1 ... a fight with all 3 acts of boons").
//
// Home from area 1's last boss, the first time, before the fire's homecoming:
//   askAgain   the yard that evening. The hero says they are going on; "Ask me again when you can stand up straight."
//   standUp    the yard the next morning. The hero asks again; "Fine. All of you, though." The fight.
//   goodEnough won: he stops it himself. "Good enough." The cold tea. "She was faster." Area 2 opens (Bank.story.masterWon).
//   yardLost   lost: he helps each of them up and says one thing to each. "Come back when you've slept." Nothing is taken;
//              area 2 stays shut, and the Gate has a new row, The yard, to try again (no scene before it then).
// The party fights as it cleared area 1: its levels, what each of them wears, and that run's boons (kept in
// Bank.story.masterKit, so a later try has the same ones). Area 1's clear still counts either way.
// A save that had already set out for area 2 before this was moved is past him: area 2 and 3 open as they did.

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

const AskAgainScene = Object.assign(Object.create(MasterYardScene), {
  LINES0: [
    { id: 'eve', text: 'The yard, that evening. Nobody has washed yet.' },
    { id: 'road', who: 'hero', mood: 'neutral', text: 'The road keeps going. Past the Abbey, out onto the flats.' },
    { id: 'going', who: 'hero', mood: 'neutral', text: 'We\'re going on.' },
    { id: 'lean', who: 'master', mood: 'sigh', text: 'You\'re leaning on that sword.', gap: 0.7 },
    { id: 'rest', who: 'hero', mood: 'deadpan', text: 'I\'m resting.' },
    { id: 'go', who: 'master', mood: 'neutral', text: 'Get some sleep. Ask me again when you can stand up straight.', gap: 0.6 },
  ],
  track() { return [[0, 'lean'], [this.S_('lean') - 0.2, 'shoulder', 0.5], [this.S_('go'), 'lean', 0.6]]; },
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

Object.assign(ANIM_SCENES, { mtAskAgain: AskAgainScene, mtStandUp: StandUpScene, mtGoodEnough: GoodEnoughScene, mtYardLost: YardLostScene });
if (typeof Music !== 'undefined' && Music.SCENES) Object.assign(Music.SCENES, { mtAskAgain: 'lantern', mtStandUp: 'lantern', mtGoodEnough: 'lantern', mtYardLost: 'lantern' });

// ---------------------------------------------------------------- the fight
const MasterTest = {
  then: null,
  // whether area 2 is open: won, or a save that was already out there before he stood in the way
  open2() { const B = Bank.story; return !!(B.masterWon || B.cleared2 || B.gateFive || B.fiveBack || (+B.reach2 || 1) > 1); },
  // the Gate's row, after a loss (or a save that cleared area 1 before the fight stood here)
  canRetry() { const B = Bank.story; return !!(B.cleared1 && !this.open2()); },
  // what the run that cleared area 1 gave them, kept for every try: its boons, and the health it added over their own
  keep(s) {
    const hp = { hero: s.hpMax - heroWith(s.gear).hp };
    for (const p of s.party || []) hp[p.kind] = p.hpMax - fighterWith(p.kind, p.gear || []).hp;
    Bank.story.masterKit = { boons: s.boons.slice(), hp, paintWho: (s.paintWho || []).slice() };
  },
  // the fight, with each of them as a run would send them in: levels, what they wear now, and the kept boons
  dressed() {
    const K = Bank.story.masterKit || {}, up = K.hp || {}, P = partyOf().slice(0, PARTY_MAX), bench = ROSTER.filter(k => rosterOpen(k) && !P.includes(k));
    const R = Object.create(Run);
    R.s = { boons: (K.boons || []).filter(e => { try { return !!boonOf(e); } catch (x) { return false; } }), gear: wornNowOf('hero'), party: P.concat(bench).map(kind => ({ kind, gear: wornNowOf(kind) })),
      paintWho: K.paintWho || [], fights: 99, bargainAt: 0, nextFx: null };
    const one = (kind, st, gear) => { const hp = Math.max(1, fighterWith(kind, gear).hp + (up[kind] || 0)); return { kind, hp, hpMax: hp, stats: st }; };
    const of = k => one(k, R.statsOf(k), R.s.party.find(p => p.kind === k).gear);
    const base = Object.assign({}, FIGHTS.master, { heroes: [Object.assign({}, FIGHTS.master.heroes[0], one('hero', R.stats(), R.s.gear))] });
    const def = Object.assign({}, withParty(base, P.map(of), bench.map(of)), { field: 'yard', area: 1, act: 3 });
    return { def: R.dress(def), mods: R.mods() };
  },
  start(then, scene = true) {
    const B = Bank.story, go = () => {
      const D = this.dressed();
      FIGHTS.masterTest = D.def;
      this.then = then; App.masterTest = true; App.fight = 'masterTest'; App.runKind = 'boss';
      beginFight(D.def, (Bank.runs || 1) * 31 + 7, D.mods);
    };
    B.masterMet = true; Bank.save();
    if (scene) Cutscene.play('mtAskAgain', () => Cutscene.play('mtStandUp', go)); else go();
  },
  after(F) {
    const B = Bank.story, then = this.then || (() => Town.open('gate', true)), won = F.over === 'won';
    App.masterTest = false; App.runKind = null; this.then = null;
    if (won) B.masterWon = true; else B.masterLost = true;
    Bank.save();
    Cutscene.play(won ? 'mtGoodEnough' : 'mtYardLost', then);
  },
};

// the fight's end comes here, not to the run (the run is over by now: area 1's last boss was its last fight)
if (typeof Run !== 'undefined') {
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) { if (App.masterTest) return MasterTest.after(F); return af0.call(this, F, kind); };
}
if (typeof Town !== 'undefined') {
  const ga0 = Town.goArea, de0 = Town.dests, ro0 = Town.rows, ho0 = Town.home;
  // home from clearing area 1, the first time: the yard comes first, then the homecoming as ever
  Town.home = function () {
    const s = typeof Run !== 'undefined' && Run.s, B = Bank.story;
    if (s && s.result === 'won' && s.before && (typeof areaOf === 'function' ? areaOf(s) : 1) === 1 && !B.masterMet && !MasterTest.open2()) { MasterTest.keep(s); return MasterTest.start(() => Town.home()); }
    return ho0.apply(this, arguments);
  };
  // the Gate: area 2 only once he is beaten; The yard to try again until then
  Town.goArea = function () { const a = ga0.call(this); return a === 2 && !MasterTest.open2() ? 1 : a; };
  Town.dests = function () { const L = de0.call(this); return MasterTest.open2() ? L : L.filter(D => D.area !== 2); };
  Town.rows = function () {
    const R = ro0.call(this);
    if (this.mode !== 'gate' || !MasterTest.canRetry()) return R;
    const i = R.findIndex(r => r.label === 'Set out');
    R.splice(i < 0 ? R.length : i, 0, { label: 'The yard', go: true, text: 'Ask him again.', act: () => { Sfx.play('ui'); MasterTest.start(() => Town.open('gate', true), !Bank.story.masterMet); } });
    return R;
  };
}
