'use strict';
// AREA 3, THE TOP (plan 52, step 1): docs/plan/52-area-3.md.
//
// Once area 2 is cleared the Gate offers all three areas. Area 3 is three acts. Inside the game they are acts 7, 8
// and 9 (ACTS[7..9]); the screens show them as "Area 3, Act 1" and so on (areaOf, actNo in js/acts.js).
//
//  - Act 1, the last climb: an old stair above the clouds. Boss: the rival, duel 3.
//  - Act 2, the torn edge: ground the wound pulls up into the sky. Boss: the giant's hands.
//  - Act 3, inside the wound. Boss: the Stranger, fight 2, and the twist.
//
// STAND-INS: area 3 has no foes, places or bosses of its own yet (plan 54 designs them, each drawn and approved first).
// Until then its stops use area 2's foes, made stronger for the party's levels (15, 17 and 19), all three acts are
// fought on the Torn Sky (field 10, js/fields2.js), and the bosses are marked "(stand-in)".

(function () {
  if (typeof ACTS === 'undefined') return;
  const has = k => !!(KITS[k] && ART[KITS[k].art]);
  const ok = L => L.filter(e => e.kinds.every(has));
  const sky = typeof FIELDS !== 'undefined' && FIELDS.tornsky ? 'tornsky' : 'hills';

  ACTS[7] = {
    name: 'The Last Climb', field: sky, elite: sky, bossField: sky, area: 3, standIn: true, foeScale: { hp: 1.8, str: 1.7 },
    enc: {
      early: ok([
        { name: 'Two Storm Kites', kinds: ['kite', 'kite'] },
        { name: 'A Cairn', kinds: ['cairn'] },
        { name: 'Ram and Kite', kinds: ['ram', 'kite'] },
        { name: 'The Strider', kinds: ['strider'] },
        { name: 'An Ember Whelp', kinds: ['whelp'] },
      ]),
      late: ok([
        { name: 'Three Storm Kites', kinds: ['kite', 'kite', 'kite'] },
        { name: 'Cairn and Thunder Ram', kinds: ['cairn', 'ram'] },
        { name: 'Rod Bearer and Ram', kinds: ['rodbearer', 'ram'] },
        { name: 'The Strider and two Kites', kinds: ['kite', 'kite', 'strider'] },
        { name: 'Two Ember Whelps', kinds: ['whelp', 'whelp'] },
      ]),
      elite: ok([{ name: 'The Storm Dancer', kinds: ['stormdancer'] }, { name: 'The Thunder Knight', kinds: ['thknight'] }, { name: 'The Cloud Eel', kinds: ['cloudeel'] }]).map(e => Object.assign({ scale: { hp: 1.35, str: 1.3 } }, e)),
      // (plan 52 §6) duel 3: the hero alone, as duels 1 and 2. Until his own moves are built he is duel 2's rival, made tougher
      boss: [{ name: 'The Rival, round three (stand-in)', kinds: ['rival'], solo: true, standIn: true, scale: { hp: 1.4, str: 1.35 } }],
    },
  };
  ACTS[8] = {
    name: 'The Torn Edge', field: sky, elite: sky, bossField: sky, area: 3, standIn: true, foeScale: { hp: 2.1, str: 1.9 },
    enc: {
      early: ok([
        { name: 'Two Brazier Bearers', kinds: ['brazier', 'brazier'] },
        { name: 'The Stilt Walker', kinds: ['stiltwalker'] },
        { name: 'The Coal Toad and a Whelp', kinds: ['coaltoad', 'whelp'] },
        { name: 'Gleaner and Kite', kinds: ['gleaner', 'kite'] },
        { name: 'The Doorman', kinds: ['doorman'] },
      ]),
      late: ok([
        { name: 'The Stilt Walker and a Brazier Bearer', kinds: ['stiltwalker', 'brazier'] },
        { name: 'The Hollow Mail and two Whelps', kinds: ['whelp', 'whelp', 'hollowmail'] },
        { name: 'Gleaner, Ram and Kite', kinds: ['gleaner', 'ram', 'kite'] },
        { name: 'The Doorman and two Jackals', kinds: ['jackal', 'jackal', 'doorman'] },
        { name: 'The Coal Toad and a Brazier Bearer', kinds: ['coaltoad', 'brazier'] },
      ]),
      elite: ok([{ name: 'The Ash Pilgrim', kinds: ['pilgrim'] }, { name: 'The Scaled Lancer', kinds: ['lancer'] }, { name: 'The Brood Tamer', kinds: ['drake', 'tamer'] }]).map(e => Object.assign({ scale: { hp: 1.45, str: 1.35 } }, e)),
      // (plan 52 §6) the giant's hands: two targets, one strikes and one casts. Stand-in: a knight and a dancer
      boss: ok([{ name: 'The Giant\'s Hands (stand-in)', kinds: ['thknight', 'stormdancer'], standIn: true, scale: { hp: 2.2, str: 1.5 } }]),
    },
  };
  ACTS[9] = {
    name: 'Inside the Wound', field: sky, elite: sky, bossField: sky, area: 3, standIn: true, foeScale: { hp: 2.4, str: 2.1 },
    enc: {
      early: ok([
        { name: 'An Ashwalker and a Gleaner', kinds: ['ashwalker', 'gleaner'] },
        { name: 'Two Rod Bearers', kinds: ['rodbearer', 'rodbearer'] },
        { name: 'The Hollow Mail and a Whelp', kinds: ['whelp', 'hollowmail'] },
        { name: 'A Cairn and a Brazier Bearer', kinds: ['cairn', 'brazier'] },
        { name: 'Two Ashwalkers', kinds: ['ashwalker', 'ashwalker'] },
      ]),
      late: ok([
        { name: 'Three Ashwalkers', kinds: ['ashwalker', 'ashwalker', 'ashwalker'] },
        { name: 'Rod Bearer, Gleaner and Kite', kinds: ['rodbearer', 'gleaner', 'kite'] },
        { name: 'The Stilt Walker and the Coal Toad', kinds: ['coaltoad', 'stiltwalker'] },
        { name: 'Two Brazier Bearers and a Whelp', kinds: ['whelp', 'brazier', 'brazier'] },
        { name: 'The Doorman and an Ashwalker', kinds: ['ashwalker', 'doorman'] },
      ]),
      elite: ok([{ name: 'The Ash Mother', kinds: ['ashmother'] }, { name: 'The Hoard Keeper', kinds: ['hoard'] }, { name: 'The Ember Smith', kinds: ['smith'] }]).map(e => Object.assign({ scale: { hp: 1.7, str: 1.5 } }, e)),
      // (plan 52 §6) the Stranger, fight 2: the cold swords he collected. Stand-in: his first fight, made much stronger
      boss: ok([{ name: 'The Stranger, again (stand-in)', kinds: ['stranger'], standIn: true, scale: { hp: 1.9, str: 1.6 } }]),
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
    { id: 'back', who: 'master', mood: 'neutral', text: 'So come back.' },
    { id: 'count', who: 'archer', mood: 'neutral', text: 'He didn\'t count us.', alt: ['duelist'] },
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
