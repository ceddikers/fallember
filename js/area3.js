'use strict';
// AREA 3, THE TOP (plan 52, step 1): docs/plan/52-area-3.md.
//
// Once area 2 is cleared the Gate offers all three areas. Area 3 is three acts. Inside the game they are acts 7, 8
// and 9 (ACTS[7..9]); the screens show them as "Area 3, Act 1" and so on (areaOf, actNo in js/acts.js).
//
//  - Act 1, the last climb: an old stair above the clouds. Boss: the rival, duel 3 (built).
//  - Act 2, the torn edge: ground the wound pulls up into the sky. Boss: the giant's hands.
//  - Act 3, inside the wound. Boss: the Stranger, fight 2, and the twist.
//
// STAND-INS: acts 1 and 2 have their own enemies and bosses (plan 54, built 2026-12-19 and 20). Act 3 still uses area 2's foes, made stronger for
// the party's levels, and a tougher Stranger. Each act has its own place (2026-12-20, js/fields-top.js); act 1's boss is on the bridge.

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));
  const place = id => (typeof FIELDS !== 'undefined' && FIELDS[id] ? id : 'tornsky'), STAIR = place('laststair'), EDGE = place('tornedge'), INSIDE = place('woundin');

  ACTS[7] = {
    name: 'The Last Climb', field: STAIR, elite: STAIR, bossField: typeof FIELDS !== 'undefined' && FIELDS.bridge ? 'bridge' : STAIR, area: 3, foeScale: { hp: 1.8, str: 1.7 },
    enc: {
      early: ok([
        // (2026-12-19) the climb's own: all eight of its enemies, after the same embers (no stand-ins left in its fights).
        // scale: in place of the act's foeScale, tuned with tools/climbbal.js (at the act's own scale they fell before their first turn)
        { name: 'The Cinder Picker', kinds: ['cinderpicker'], scale: { hp: 2.4, str: 1.7 } },
        { name: 'A Glowmaw', kinds: ['glowmaw'], scale: { hp: 2.2, str: 1.55 } },
        { name: 'The Chain Warden', kinds: ['chainwarden'], scale: { hp: 2.6, str: 1.9 } },
        { name: 'The Bead Counter', kinds: ['beadcounter'], scale: { hp: 3, str: 1.9 } },
        { name: 'A Lamp-tail', kinds: ['lamptail'], scale: { hp: 2.6, str: 1.8 } },
      ]),
      late: ok([
        { name: 'A Glowmaw and a Cinder Picker', kinds: ['glowmaw', 'cinderpicker'], scale: { hp: 1.6, str: 1.5 } },
        { name: 'Two Glowmaws', kinds: ['glowmaw', 'glowmaw'], scale: { hp: 1.5, str: 1.5 } },
        { name: 'Two Cinder Pickers', kinds: ['cinderpicker', 'cinderpicker'], scale: { hp: 1.7, str: 1.6 } },
        { name: 'The Chain Warden and the Bead Counter', kinds: ['chainwarden', 'beadcounter'], scale: { hp: 1.85, str: 1.7 } },
        { name: 'Two Lamp-tails', kinds: ['lamptail', 'lamptail'], scale: { hp: 1.7, str: 1.6 } },
        { name: 'A Glowmaw and a Lamp-tail', kinds: ['glowmaw', 'lamptail'], scale: { hp: 1.7, str: 1.6 } },
        { name: 'The Chain Warden and a Cinder Picker', kinds: ['chainwarden', 'cinderpicker'], scale: { hp: 1.85, str: 1.65 } },
      ]),
      elite: ok([
        { name: 'The Sweeper', kinds: ['sweeper'], scale: { hp: 2.55, str: 1.8 } },
        { name: 'The Roped Man', kinds: ['ropedman'], scale: { hp: 2.65, str: 1.85 } },
        { name: 'The Glutton', kinds: ['glutton'], scale: { hp: 2.2, str: 1.65 } },
      ]),
      // (plan 52 §6) duel 3: on the last bridge (built 2026-12-19, plan 54: js/foes/rival3-moves.js has his numbers, js/rival3-story.js the scene and the choice before it)
      boss: [{ name: 'The Rival, round three', kinds: ['rival'], solo: true }],
    },
  };
  ACTS[8] = {
    name: 'The Torn Edge', field: EDGE, elite: EDGE, bossField: EDGE, area: 3, foeScale: { hp: 2.1, str: 1.9 },
    enc: {
      early: ok([
        // (2026-12-20) the torn edge's own: all eight of its enemies (no stand-ins left in its fights). scale: in place of the act's foeScale, tuned with tools/edgebal.js
        { name: 'The Anchor Man', kinds: ['anchorman'], scale: { hp: 3.0, str: 2.2 } },
        { name: 'A Root Hanger', kinds: ['roothanger'], scale: { hp: 3.0, str: 2.1 } },
        { name: 'The Tithe Man', kinds: ['titheman'], scale: { hp: 3.2, str: 2.25 } },
        { name: 'The Cold Blades', kinds: ['coldblades'], scale: { hp: 3.3, str: 2.1 } },
        { name: 'The Chain Gang', kinds: ['chaingang'], scale: { hp: 2.8, str: 1.95 } },
      ]),
      late: ok([
        { name: 'The Anchor Man and a Root Hanger', kinds: ['anchorman', 'roothanger'], scale: { hp: 2.0, str: 1.7 } },
        { name: 'The Tithe Man and the Cold Blades', kinds: ['coldblades', 'titheman'], scale: { hp: 2.0, str: 1.7 } },
        { name: 'Two Root Hangers', kinds: ['roothanger', 'roothanger'], scale: { hp: 2.0, str: 1.75 } },
        { name: 'The Chain Gang and the Cold Blades', kinds: ['chaingang', 'coldblades'], scale: { hp: 1.75, str: 1.5 } },
        { name: 'The Anchor Man and the Tithe Man', kinds: ['anchorman', 'titheman'], scale: { hp: 2.0, str: 1.8 } },
        { name: 'The Chain Gang and a Root Hanger', kinds: ['chaingang', 'roothanger'], scale: { hp: 1.85, str: 1.65 } },
      ]),
      elite: ok([
        { name: 'The Skiff Man', kinds: ['skiffman'], scale: { hp: 2.7, str: 1.9 } },
        { name: 'The Surveyor', kinds: ['surveyor'], scale: { hp: 2.7, str: 2.1 } },
        { name: 'The Diver', kinds: ['diver'], scale: { hp: 2.6, str: 1.85 } },
      ]),
      // (plan 52 §6) the giant's hands: two targets, one strikes and one casts (built 2026-12-19, plan 54: js/foes/hands-moves.js has their numbers)
      boss: ok([{ name: 'The Giant\'s Hands', kinds: ['handR', 'handL'] }]),
    },
  };
  ACTS[9] = {
    name: 'Inside the Wound', field: INSIDE, elite: INSIDE, bossField: INSIDE, area: 3, foeScale: { hp: 2.4, str: 2.1 },
    enc: {
      early: ok([
        // (2026-12-20) the wound's own: all eight of its enemies (no stand-ins left in its fights but the boss). scale: in place of the act's foeScale, tuned with tools/woundbal.js
        { name: 'The Snuffer', kinds: ['snuffer'], scale: { hp: 3.8, str: 3.0 } },
        { name: 'The Cantor', kinds: ['cantor'], scale: { hp: 3.8, str: 3.0 } },
        { name: 'The Ring Walker', kinds: ['ringwalker'], scale: { hp: 3.6, str: 2.7 } },
        { name: 'The Sword Planter', kinds: ['swordplanter'], scale: { hp: 4.0, str: 3.6 } },
        { name: 'The Quiet', kinds: ['quiet'], scale: { hp: 3.9, str: 3.3 } },
      ]),
      late: ok([
        { name: 'The Cantor and the Sword Planter', kinds: ['swordplanter', 'cantor'], scale: { hp: 2.2, str: 2.2 } },
        { name: 'The Snuffer and the Ring Walker', kinds: ['ringwalker', 'snuffer'], scale: { hp: 2.1, str: 1.9 } },
        { name: 'The Quiet and the Snuffer', kinds: ['quiet', 'snuffer'], scale: { hp: 2.1, str: 2.0 } },
        { name: 'The Quiet and the Cantor', kinds: ['quiet', 'cantor'], scale: { hp: 2.1, str: 1.9 } },
        { name: 'The Ring Walker and the Sword Planter', kinds: ['ringwalker', 'swordplanter'], scale: { hp: 2.1, str: 1.9 } },
        { name: 'The Quiet and the Ring Walker', kinds: ['quiet', 'ringwalker'], scale: { hp: 2.1, str: 1.8 } },
      ]),
      elite: ok([
        { name: 'The Sleeper', kinds: ['sleeper'], scale: { hp: 2.7, str: 2.4 } },
        { name: 'The One Who Fell', kinds: ['onefell'], scale: { hp: 2.5, str: 2.3 } },
        { name: 'The Two Who Stayed', kinds: ['twostayed'], scale: { hp: 2.7, str: 1.9 } },
      ]),
      // (plan 52 §6) the Stranger, fight 2: the cold swords he collected. Stand-in: his first fight, made much stronger
      boss: [],          // (his files load after this one: js/foes/stranger3-moves.js puts the fight in. Until 2026-12-22 it was listed here, was dropped as not loaded, and the act fell back to the Giant's Hands)
               // (plan 54 §3: his second fight, js/foes/stranger3-moves.js)
    },
  };
  // (a kind that failed to load leaves a pool empty: fall back to the act before)
  for (const n of [7, 8, 9]) for (const t of ['early', 'late', 'elite', 'boss']) if (!ACTS[n].enc[t].length) ACTS[n].enc[t] = ACTS[n === 7 ? 6 : n - 1].enc[t];
})();

// ---------------------------------------------------------------- the first time out: the user's painting of the top
if (typeof AREA_VIEW_LINES !== 'undefined') AREA_VIEW_LINES[3] = [
  { text: 'Past the hills the road turns into a stair. It goes up through the clouds and keeps going.' },
  { text: 'Up there the ground has come loose. Whole hillsides hang in the air on old chains, and the hole in the sky is right overhead.' },
];

// On the first climb. The bridge is behind them, then the hands. Don't
// play either conversation for the first time after they know the truth.
if (typeof CAMP_SCENES !== 'undefined') {
  const evening = (n, scene) => Object.defineProperty(CAMP_SCENES, n, {
    enumerable: true, configurable: true,
    get: () => Bank.story['cut.area3Truth'] ? undefined : scene,
  });
  evening(7, { needs: ['duelist', 'mage'], get lines() {
    // A group without Sophie or Simon may have won the sword on an earlier climb.
    const retell = Bank.story.rival3Rest && !(typeof Run !== 'undefined' && Run.s && Run.s.rv3Loan);
    const bet = !retell && Object.values(Bank.story.campConversations || {}).includes('h-bridge');
    return [
      { who: 'hero', mood: 'neutral', text: bet ? "So we got across. I lost a bet and had to make Simon dinner." : "So we got across. Found a spot out of the wind. Had dinner." },
      { who: 'duelist', mood: 'surprised', text: "That's it?" },
      { who: 'hero', mood: 'embarrassed', text: 'How long have you been listening?' },
      { who: 'duelist', mood: 'sly', text: 'Since "Dear sword".', friends: { hero: 'duck' }, cueWord: 'Dear' },
      { who: 'hero', mood: 'deadpan', text: 'I never said "dear".' },
      { who: 'mage', mood: 'giggle', text: 'You did. Very quietly.' },
      { who: 'hero', mood: 'embarrassed', text: 'Sophie!' },
      { who: 'mage', mood: 'flustered', text: "Sorry! I thought you were talking to me." },
      { who: 'hero', mood: 'neutral', text: Bank.story.rival2Bowl ? (retell ? "When he lent it to me, he asked me to tell it about my day." : "He asked me to tell his sword how today went.") : "He talks to his sword. I thought I'd give it a try." },
      { who: 'duelist', mood: 'neutral', text: retell ? "Oh, tell it the one about the time you cut lightning in half." : "Well, you left out the best part. You cut a bolt of lightning in half!" },
      { who: 'hero', mood: 'half', text: 'It was there.' },
      { who: 'mage', mood: 'happy', text: retell ? "Well, I'd like to hear it. Start from when you won." : "So was I. I'd like to hear it again.", friends: { hero: 'soft' }, cueWord: retell ? 'hear' : 'again' },
      { who: 'hero', mood: 'half', text: "All right. The bridge starts to go, and the first thing that idiot does is jump in front of " + (retell ? "me." : "us.") },
      { who: 'duelist', mood: 'worried', text: retell ? "To take the hit for you?" : "He did, didn't he?" },
      { who: 'hero', mood: 'worried', text: (retell ? "Yeah. " : "") + "He told me you got him home five times.", friends: { mage: 'bow' }, cueWord: 'five' },
      { who: 'hero', mood: 'neutral', text: 'Thanks for doing that.' },
    ];
  } });
  evening(8, { needs: ['archer', 'healer'], lines: [
    { who: 'healer', mood: 'neutral', text: 'Tess, hold out your hand a second.' },
    { who: 'archer', mood: 'neutral', text: 'What\'s this for?' },
    { who: 'healer', mood: 'neutral', text: "Pretend the coin's that little ember. Close your hand the way he did." },
    { who: 'archer', mood: 'worried', text: 'Like this?' },
    { who: 'healer', mood: 'worried', text: 'I thought his thumb went over these two.' },
    { who: 'archer', mood: 'neutral', text: "No. It came round the side. See, there's a gap." },
    { who: 'healer', mood: 'worried', text: 'Oh. There\'s quite a bit of room in there.' },
    { who: 'archer', mood: 'worried', text: 'Celestia, if you\'re going to ask me to leave that hole open tomorrow...' },
    { who: 'healer', mood: 'sad', text: "I don't know what I'm going to ask you." },
    { who: 'archer', mood: 'neutral', text: "My aunt still puts a chair under the door handle every night." },
    { who: 'healer', mood: 'sad', text: 'I know. I showed her how.', friends: { archer: 'bow' }, cueWord: 'showed' },
  ] });
}

// ---------------------------------------------------------------- scene 1 (plan 52 §3): the last time he asks
// Setting out for area 3 the first time. The master is at the Gate before them. He starts to say something, looks at
// the sword, and doesn't. He doesn't count them this time, and the archer notices.
const GateTopScene = typeof GateFiveScene === 'undefined' ? null : Object.assign(Object.create(GateFiveScene), {
  LINES0: [
    { id: 'early', who: 'mage', mood: 'surprised', text: 'Oh. You\'re up.' },
    { id: 'sleep', who: 'master', mood: 'neutral', text: 'Couldn\'t sleep.' },
    { id: 'before', who: 'master', mood: 'neutral', text: 'Before you go up there.', hold: 0.6 },
    { id: 'what', who: 'hero', mood: 'neutral', text: 'What?' },
    { id: 'keep', who: 'master', mood: 'sigh', text: '...It\'ll keep. Tell you when you\'re back.' },
    { id: 'back', who: 'master', mood: 'neutral', friends: { hero: 'nod' }, text: 'So come back.' },
    { id: 'count', who: 'archer', mood: 'neutral', friends: { mage: 'bow', hero: 'look' }, text: 'He didn\'t count us.', alt: ['duelist'] },
  ],
  timing() {
    const T = this.T;
    this.wait = (i, t) => { const id = this.SCRIPT[i].id; return i === 0 ? Math.max(t, 1.7) : id === 'what' ? t + 1.1 : id === 'keep' ? t + 0.9 : id === 'count' ? t + 1.4 : t + 0.25; };
    this.times(0, 0);
    T.go = this.E_('back') + 0.2; const last = this.E[this.E.length - 1];
    this.PATHS = {}; YARD_ORDER.forEach((k, i) => { this.PATHS[k] = [[T.go + [1.5, 0.9, 0.6, 0.3, 0][i], YDP.off[k], [40, 38, 38, 38, 38][i], -1]]; });
    T.alone = Math.max(last + 0.2, T.go + 5.6); this.out = T.alone + 2.2; this.len = this.out + 1.2;
  },
  cnt() { return this.S_('before'); },
  // he looks down at the hero's sword on "Before you go up there", and away on "It'll keep"
  track() {
    const T = this.T; return [[0, 'lean'], [this.S_('sleep') + 0.1, 'shoulder', 0.6], [this.S_('keep') + 0.2, 'shoulder'], [this.S_('keep') + 0.6, 'lean', 0.9],
      [T.alone - 1.6, 'lean'], [T.alone - 0.6, 'shoulder', 0.9]];
  },
  look(t) { return t >= this.S_('before') && t < this.S_('keep') + 0.4 ? 'SE' : 'E'; },
  pose(k, t, C) { const p = A2S.idle(k); if (k !== 'hero') { const n = this.ev(t, this.S_('before') - 0.05, this.S_('keep'), 0.2, 0.4); p.tip -= 3 * n; } return A2S.go(this, k, p, C, t); },
  camera(t) {
    const T = this.T;
    return A2S.cam([[0, { x: 296, y: 216, z: 1.75 }], [this.S_('before') - 0.4, { x: 262, y: 222, z: 2.3 }], [this.S_('what'), { x: 250, y: 224, z: 2.45 }], [this.S_('back') - 0.2, { x: 270, y: 222, z: 2.1 }],
      [T.go + 0.8, { x: 300, y: 220, z: 2.0 }], [T.alone - 1.4, { x: 400, y: 214, z: 1.7 }], [T.alone + 0.9, { x: 236, y: 200, z: 2.0 }], [this.len, { x: 250, y: 190, z: 1.9 }]], t);
  },
  sounds() { this.cue('go', this.T.go, 'step'); this.cue('go2', this.T.go + 1.5, 'step'); },
});
if (GateTopScene && typeof ANIM_SCENES !== 'undefined') ANIM_SCENES.gateTop = GateTopScene;

if (typeof Run !== 'undefined' && !Run.start.area3) {
  // setting out for area 3 the first time
  const st0 = Run.start;
  Run.start = function (...a) {
    if (typeof Ember === 'undefined' || typeof App === 'undefined' || App.area !== 3 || Bank.story.gateTop || !GateTopScene) return st0.apply(this, a);
    const es0 = Ember.start;
    Ember.start = function (then) {
      Ember.start = es0;
      const s = Run.s; if (!s || s.act !== 7) return es0.call(this, then);
      Bank.story.gateTop = true; Bank.save();
      Cutscene.play('gateTop', () => then());
    };
    try { return st0.apply(this, a); } finally { Ember.start = es0; }
  };
  Run.start.area3 = true;
}
