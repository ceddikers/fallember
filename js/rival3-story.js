'use strict';
// (plan 54 section 1, plan 52 scene 4) The rival's third duel, around the fight, at the end of area 3's first act: the
// scene at the bridge ("He's in the way"), alone or together, the score and the prize after. The fight itself is
// js/foes/rival3-moves.js; the bridge is js/fields-bridge.js.
// After the fight his sword is Ash's to equip (js/rivalsword.js): the first win plays the scene where he throws it to him (js/rival3-rest.js),
// where he hands it over, before the spoils.
// Lines follow docs/plan/14-writing-style.md. For once he isn't loud, and he never turns round to say any of it.

function rv3WayScene(s, again) {
  const L = rv3WayLines(s, again).map(l => ({ who: l.who, mood: l.mood, text: l.text }));
  return [{ pic: 'rival-ring', rv3: { again: !!again }, desc: 'A long bridge of old boards and chains above a sea of cloud, the hole in the sky right overhead. The rival stands halfway across with his back to the party, his sword low in his hand.', lines: L }];
}
function rv3WayLines(s, again) {
  const has = k => rv2Has(s, k), L = [];
  if (again) return [
    { id: 'again', who: 'rival', mood: 'quiet', text: 'Thought I talked you out of this.' },
    { id: 'yes', who: 'hero', mood: 'neutral', text: "You didn't." },
    { id: 'way', who: 'rival', mood: 'serious', text: 'Yeah. Didn\'t think so.' },
  ];
  if (has('duelist')) L.push({ id: 'pose', who: 'duelist', mood: 'neutral', text: 'He isn\'t posing.' });
  else if (has('mage')) L.push({ id: 'pose', who: 'mage', mood: 'worried', text: 'He isn\'t posing. Is he okay?' });
  L.push({ id: 'time', who: 'rival', mood: 'quiet', text: "Oh, good. I got here first." });
  L.push({ id: 'home', who: 'rival', mood: 'serious', friends: { archer: 'look' }, text: ['mage', 'duelist', 'archer', 'healer'].some(has) ? 'Matchstick, go home. All of you.' : 'Go home, Matchstick. Please.' });
  if (has('archer')) L.push({ id: 'why', who: 'archer', mood: 'neutral', text: 'Why? What\'s up there?' });
  else if (has('mage')) L.push({ id: 'why', who: 'mage', mood: 'worried', text: 'Why? What\'s up there?' });
  else L.push({ id: 'why', who: 'hero', mood: 'worried', text: 'What happened?' });
  const bowl = typeof Bank !== 'undefined' && Bank.story && Bank.story.rival2Bowl;
  L.push({ id: 'cold', who: 'rival', mood: 'quiet', friends: { hero: 'lean', mage: 'tilt' }, cueWord: 'cold', text: bowl ? "Remember how I told you mine gets warm? Halfway across, it went cold. I couldn't feel my legs." : "My sword went cold halfway across this bridge. Then I couldn't feel my legs." });
  L.push({ id: 'been', who: 'hero', mood: 'worried', text: 'How did you get back?' });
  L.push({ id: 'back', who: 'rival', mood: 'quiet', friends: { hero: 'bow' }, text: bowl ? "I crawled. I kept telling it about my day. Stupid, huh?" : "I crawled. Kept talking to my sword the whole way back." });
  L.push({ id: 'cant', who: 'hero', mood: 'worried', friends: { healer: 'bow' }, cueWord: 'walk', text: bowl ? "No. Can you walk okay now?" : "Can you walk okay now?" });
  L.push({ id: 'way', who: 'rival', mood: 'serious', friends: { hero: 'look' }, cueWord: 'you', text: "Yeah, I'm fine. What happens to you if yours goes out?" });
  L.push({ id: 'pass', who: 'hero', mood: 'worried', text: "I don't know. I still have to get across.", pre: 0.75 });
  L.push({ id: 'block', who: 'rival', mood: 'serious', text: "Then you'll have to get past me.", friends: { hero: 'bow' }, hold: 0.45 });
  return L;
}

// ---------------------------------------------------------------- the scene, on the bridge
// They come out onto the boards from the left. He's halfway over, looking up at the hole in the sky, and stays like
// that. His head goes down at "Go home" and round a little at "I crawled"; his hand closes on the sword at the
// end, and his fire comes up. The fight opens on him exactly there, and that is when he turns.
const R3W = {
  rival: [452, 285], hero0: [40, 286], hero: [222, 286],
  in: { duelist: [[-40, 262], [150, 262]], mage: [[-34, 306], [148, 306]], archer: [[-66, 277], [112, 278]], healer: [[-80, 294], [92, 294]] },
  go: { duelist: 0.5, mage: 0.7, archer: 1.0, healer: 1.2 },
};
if (typeof Rv2Base !== 'undefined' && typeof ANIM_SCENES !== 'undefined') {
  ANIM_SCENES.rivalBridge = Object.assign(Object.create(Rv2Base), {
    ID: 'rivalBridge', FIELD: 'bridge', FOCUS: 430,
    variant() { const P = CUTSCENES.rivalBridge; return (P && P[0] && P[0].rv3) || {}; },
    script(s) { return rv3WayLines(s, this.V.again); },
    start(s, E, then) { if (typeof BridgeSpan !== 'undefined') BridgeSpan.reset(RV3.lanterns, 4); Rv2Base.start.call(this, s, E, then); },
    plan() {
      this.S = []; this.E = []; this.C = []; const T = this.T = {};
      T.go = 0.8; T.there = T.go + this.walkLen([R3W.hero0, R3W.hero], 30);
      this.wait = (i, t) => {
        const id = this.LINES[i].id;
        if (i === 0) return Math.max(t, T.there - 1.2);
        return t + (id === 'time' ? 0.9 : id === 'back' ? 1.0 : id === 'cant' ? 0.7 : id === 'way' ? 0.9 : id === 'yes' ? 0.5 : 0.1);
      };
      this.times(0, 0);
      const n = this.LINES.length - 1;
      T.hand = this.S_('way') + 0.2; T.fire = this.E[n] - 0.3;
      this.out = this.E[n] + 1.1; this.len = this.out + 1.3;
    },
    sAt(id, d) { const i = this.li(id); return i >= 0 ? this.S_(id) + d : Infinity; },
    place(k, t) {
      if (k === 'rival') return { x: R3W.rival[0], y: R3W.rival[1], dir: 1, on: 0, gone: 0 };
      const w = this.walk(t, R3W.go[k], R3W.in[k], 30); return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
    },
    pose(k, t) {
      const ev = this.ev;
      if (k !== 'rival') return this.member(k, t, 0, p => {
        // up at the sky as they stop; whoever is talking leans to it
        const id = { duelist: 'pose', archer: 'why', mage: this.li('why') >= 0 && this.LINES[this.li('why')].who === 'mage' ? 'why' : 'pose' }[k], i = id ? this.li(id) : -1;
        p.tip -= 8 * ev(t, this.T.there - 0.6 + R3W.go[k] * 0.3, this.T.there + 1.6, 0.5, 0.7);
        if (i >= 0 && this.LINES[i].who === k) { const w = ev(t, this.S_(id) - 0.1, this.E_(id), 0.25, 0.4); p.tip += 5 * w; p.lean += w; }
        const r = this.up(t, this.T.fire, 0.4); p.tip -= 2 * r; p.drop += r > 0.5 ? 1 : 0;
      });
      const UP = rvq('arLookUp', { fire: 0.2 }), DOWN = rvq('arLookUp', { tip: (RV_POSES_ALL.arLookUp.tip || 0) + 15, fire: 0.2 }), EAR = rvq('arHear', { fire: 0.2 });
      const p = this.rvTrack([
        [0, UP], [this.sAt('home', 0.1), UP], [this.sAt('home', 0.7), DOWN, 0.5],
        [this.sAt('been', 0.2), DOWN], [this.sAt('been', 0.8), UP, 0.5],
        [this.sAt('back', 0), UP], [this.sAt('back', 0.7), EAR, 0.5], [this.sAt('cant', 0.9), EAR],
        [this.sAt('way', 0), this.V.again ? UP : EAR], [this.sAt('way', 0.6), DOWN, 0.5], [this.T.fire, DOWN], [this.T.fire + 0.5, Object.assign({}, UP, { fire: 1 }), 0.4],
      ].filter(q => isFinite(q[0])), t);
      p.breath = 0; p.drop += 0.5 + 0.5 * Math.sin(t * 1.9);
      return p;
    },
    heroAt(t) {
      const w = this.walk(t, this.T.go, [R3W.hero0, R3W.hero], 30); let { p, S } = this.heroStand(t, w);
      const wary = this.up(t, this.T.fire + 0.1, 0.45); if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
      return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.01, ladle: null, glance: false };
    },
    // wide and high at first, so the size of the sky shows; in on the two of them; on him for "I came back down"
    camera(t) {
      const E = this.E, n = this.LINES.length - 1;
      return this.camTrack([
        [0, { x: 322, y: 120, z: 1.3 }], [1.2, { x: 322, y: 124, z: 1.3 }], [this.T.there - 1.6, { x: 300, y: 214, z: 1.3 }], [this.sAt('time', 0.4), { x: 320, y: 220, z: 1.45 }],
        [this.sAt('home', 0.4), { x: 336, y: 232, z: 1.75 }], [this.sAt('why', 0.3), { x: 276, y: 226, z: 1.5 }], [this.sAt('cold', 0.5), { x: 320, y: 232, z: 1.7 }], [this.sAt('been', 0), { x: 330, y: 236, z: 1.75 }],
        [this.sAt('back', 0.4), { x: 388, y: 238, z: 2.2 }], [this.sAt('cant', 0.6), { x: 372, y: 238, z: 2.1 }],
        [this.S[n] + 0.6, { x: 340, y: 226, z: 1.7 }], [E[n] + 0.8, { x: 336, y: 196, z: 1.4 }],
      ], t);
    },
    cueList() { return [['wind', 0.2, 'rv3Wind'], ['creak', 2.2, 'rv3Creak'], ['wind2', this.out - 2.4, 'rv3Wind'], ['lit', this.T.fire + 0.1, 'rvIgnite']]; },
  });
  if (typeof Music !== 'undefined' && Music.SCENES) Music.SCENES.rivalBridge = 'quiet';          // (only the wind; his song starts with the fight: Music.scene below)
}
if (typeof Music !== 'undefined' && Music.scene && !Music.scene.rv3) {
  const sc0 = Music.scene; Music.scene = function () { const id = sc0.call(this); return id === 'quiet' ? null : id; }; Music.scene.rv3 = true;
}

// ---------------------------------------------------------------- alone or together
function rv3Choose(s, e, kind, f0) {
  const go = solo => { s.rv3Solo = solo; f0.call(Run, Object.assign({}, e, { solo }), kind); };
  RunUI.event = {
    title: 'THE LAST BRIDGE',
    lines: ['He draws his sword and plants his feet in the middle of the bridge.', 'The bridge is wide enough for everyone.'],
    choices: [
      { label: 'Fight him alone', sub: 'One on one. Win: a relic, on top of the usual spoils', act: () => go(true) },
      { label: 'Fight him together', sub: 'The whole party. He has twice the health', act: () => go(false) },
    ],
  };
  RunUI.open('event');
}
const rv3IsDuel3 = (s, enc, kind) => kind === 'boss' && enc && (enc.kinds || []).includes('rival') && typeof areaOf === 'function' && areaOf(s) === 3;
if (typeof Run !== 'undefined' && !Run.fight.rv3) {
  const f0 = Run.fight;
  Run.fight = function (enc, kind) {
    const s = this.s;
    if (!rv3IsDuel3(s, enc, kind)) return f0.call(this, enc, kind);
    const e = Object.assign({}, enc, { field: enc.field || 'bridge' });
    s.rv3Duel = true;
    if (typeof Cutscene === 'undefined' || typeof RunUI === 'undefined') return f0.call(this, e, kind);
    if (s.rv3Met) return rv3Choose(s, e, kind, f0);
    s.rv3Met = true;
    const first = !Bank.story.rival3Met; Bank.story.rival3Met = true; Bank.save();
    CUTSCENES.rivalBridge = rv3WayScene(s, !first);
    Cutscene.play('rivalBridge', () => { App.screen = 'run'; rv3Choose(s, e, kind, f0); });
  };
  Object.assign(Run.fight, f0, { rv3: true });
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    if (!s || !s.rv3Duel || s.duel || kind !== 'boss') return af0.call(this, F, kind);
    s.rv3Duel = false;
    const won = F.over === 'won', B = Bank.story, sc = B.rivalScore = rv2Score();
    if (won) sc.you++; else sc.him++;
    B.rival3 = won ? 'lost' : 'won';          // (how it went from his side, as B.rival2)
    const sword = won && GEAR.rivalSword && !Bank.gear.some(p => p.id === 'rivalSword');          // (his sword, the first time Ash beats him here: js/rivalsword.js. Home at once, so a fall later in the run can't lose it)
    if (sword) Bank.add('relic_rivalSword', 1);
    const rest = won && !B.rival3Rest && typeof rv3RestScene === 'function';
    if (rest) { B.rival3Rest = true; s.rv3Loan = true; }          // this climb's camp can remember who saw the catch
    Bank.save();
    // Use the boss aftermath path so Continue can restore the catch and its spoils together.
    if (rest) { CUTSCENES.rivalRest = rv3RestScene(s); s.afterCut = 'rivalRest'; }
    af0.call(this, F, kind);
    if (sword && RunUI.reward) RunUI.reward.drops = [['relic_rivalSword', 1]].concat(RunUI.reward.drops || []);
    if (won && s.rv3Solo) {
      const extra = rv2SoloPrize(this, s);
      if (RunUI.reward) { RunUI.reward.drops = (RunUI.reward.drops || []).concat(extra); RunUI.reward.title = 'THE RIVAL DEFEATED ALONE'; }
    }
  };
  Object.assign(Run.afterFight, af0);
}
if (typeof CUTSCENES !== 'undefined') CUTSCENES.rivalBridge = rv3WayScene(null);
if (typeof CUTSCENE_NAMES !== 'undefined') CUTSCENE_NAMES.rivalBridge = 'THE LAST BRIDGE';
