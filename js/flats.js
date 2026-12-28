'use strict';
// THE OUTRIDER, on the road (docs/plan/56-three-more-secret-bosses.md, section 3.5, step 11): DUST ON THE FLATS. An optional boss on the
// Ash Flats (act 4), for all five. How she is met: js/scene-flats.js. The fight: js/foes/outrider*.js.
//   STAND IN THE ROAD   the fight.
//   RACE HER            on foot, to the marker stone. She always wins. It costs everyone a tenth of their health, and she gives them
//                       some rainwater for it: one, or two if they were close when she went past.
//   STEP ASIDE          free. The horse is disappointed.
// She remembers: Bank.story.outrider = { how: 'won' | 'lost' | 'raced' | 'walked', won, lost, raced, best, thrown }
//   best: how close to the stone the party was when she passed them, in paces; thrown: they have knocked her off her horse at least once.
// The marker stone keeps the score: hers on the left (fights she won, races), the party's on the right.
// Her voice: easy and teasing. She talks to the horse as much as to anybody else, and the horse has opinions.

const flatsPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.outrider) || null;
const flatsScore = () => { const P = flatsPast() || {}; return { hers: (P.lost || 0) + (P.raced || 0), ours: P.won || 0 }; };
function flatsKeep(how, o = {}) {
  const P = flatsPast() || {}, s = Run.s, add = k => (P[k] || 0) + (how === k ? 1 : 0), best = Math.min(P.best == null ? 999 : P.best, o.left == null ? 999 : o.left);
  Bank.story.outrider = { how, won: add('won'), lost: add('lost'), raced: add('raced'), best: best === 999 ? null : best, thrown: !!(P.thrown || (s && s.ouThrew)) };
}
// knocked off her horse: from then on it wears a ribbon for it (js/foes/outrider.js ouHorse asks)
const ouRibbonOn = () => !!(flatsPast() || {}).thrown;
{ const em0 = fightEmit; fightEmit = function (F, type, data) { const r = em0(F, type, data); if (type === 'ouThrown' && typeof App !== 'undefined' && F === App.F && Run.s) Run.s.ouThrew = true; return r; }; }

const FLATS_CHANCE = 0.5, FLATS_NEAR = 38;          // (her own dice: half of all runs have her; FLATS_NEAR: paces from the stone that count as close)
const flatsFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };          // (built for two levels over the act's usual, so never near its start)
const flatsWater = s => (s.flatsLeft != null && s.flatsLeft <= FLATS_NEAR ? 2 : 1);
function flatsSpoils(s) {          // (her boons, the Long Sabre and the Whistle: js/outrider-gifts.js)
  const sabre = !Run.have().longSabre, got = { heartstone: sabre ? 1 : 2 }; if (sabre) got.relic_longSabre = 1; s.flatsSabre = sabre;
  Run.stow(got, 0); RE.keep(s, 'kWhistle'); flatsKeep('won');
  const R = RunUI.reward; if (R) {
    R.title = 'THE OUTRIDER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got));
    const left = OUTRIDER_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left;
  }
}
const flatsHer = 'THE OUTRIDER';
ROAD_SCENES.flats = () => Flats;
ROAD_EVENTS.outrider = {
  title: 'DUST ON THE FLATS', act: 4, scene: 'flats',
  when: s => RE.all5(s) && flatsFar(s) && makeRng((s.seed * 7159 + 83) >>> 0)() < FLATS_CHANCE,
  talk: [],
  choices: [
    { label: 'Stand in the road', go: 'fight',
      fight: { name: 'The Outrider', kinds: ['outrider', 'outhorse'], kind: 'elite' },
      won: { fx: flatsSpoils,
        get after() { const s = Run.s; return [
          { name: flatsHer, text: "That's enough, you win! Easy, boy. Give him a little room, please." },
          { who: 'mage', mood: 'worried', text: 'Is he all right?' },
          { name: flatsHer, friends: { mage: 'soft' }, cueWord: "fine", text: "He'll be fine once he's got his breath. Do you lot really walk this far every day?" },
          { who: 'hero', mood: 'tired', text: "Most days. We go till it gets dark or somebody starts asking about supper." },
          ...(s && s.flatsSabre ? [
            { name: flatsHer, text: "You in the mask, were you skating? I've got a sabre I can't swing unless we're at a full gallop. See how it feels." },
            { who: 'duelist', mood: 'happy', text: "Oh, I like the weight. I'd need a good stretch of ice to get it going." },
          ] : []),
          { name: flatsHer, text: "If you get tired of walking, blow this whistle. He'll come running. Be ready to jump on." },
          { who: 'archer', mood: 'happy', friends: { duelist: 'tilt' }, cueWord: "now", text: "Can I try it now?" },
          { name: flatsHer, text: "Let him catch his breath first. He's got his eye on that patch of grass." },
          { say: 'She leans down on her way past the marker stone and scratches a line on your side of it.' },
        ]; }, gain: s => 'Her Whistle  ·  ' + (s.flatsSabre ? 'The Long Sabre  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          flatsKeep('lost');
          return [
            { name: flatsHer, text: "And that's all of you on the ground! He's going to be impossible about this." },
            { who: 'archer', mood: 'hurt', text: "Could you get him to back up? He's on my foot and I think he's gone to sleep." },
            { name: flatsHer, text: "Oh! Sorry, he's trying to get a look at you. Back up, boy." },
            { say: 'She scratches a line on her side of the marker stone. Then she sits with you until everyone can stand up.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Race her to the stone', go: 'race',
      fx: s => { RE.all(s, -0.1); RE.bottle('rain', flatsWater(s)); flatsKeep('raced', { left: s.flatsLeft }); }, after: [],
      gain: s => `Everyone loses 10% of max HP  ·  +${flatsWater(s)} Rainwater` },
    { label: 'Step aside', go: 'walk', fx: s => flatsKeep('walked'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[4] = DEST_EXTRA[4] || []; if (!DEST_EXTRA[4].includes('outrider')) DEST_EXTRA[4].push('outrider'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.outrider = ['relic_longSabre', 'heartstone']; ROAD_BOSS.outrider = true; }

// ---------------------------------------------------------------- on the map, once she has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.outrider = { kind: 'outrider', acts: [4], row: 3, name: 'THE OUTRIDER', tag: 'OUTRIDER', col: '#58a0d2', her: true };
  // a horseshoe, open end up, with her blue ribbon through it
  SEC_DRAW.outrider = P => {
    const R = [[4, 2], [3, 6], [3, 10], [5, 14], [9.5, 16.5], [14, 14], [16, 10], [16, 6], [15, 2]], L = (c, w, d) => { for (let i = 1; i < R.length; i++) P.line(R[i - 1][0] + d, R[i - 1][1] + d, R[i][0] + d, R[i][1] + d, c, w); };
    L('#141020', 6, 0); L('#5a6478', 4, 0); L('#96a2b8', 2, -0.6); P.line(3, 3, 2, 8, '#e8eef8', 1); P.line(14, 3, 15, 8, '#e8eef8', 1);
    for (const [x, y] of [[3, 5], [4, 10], [7, 14], [13, 14], [16, 10], [16, 5]]) P.px(x, y, '#141020');
    P.line(1, 8, 18, 12, '#123a5c', 4); P.line(1, 8, 18, 12, '#3a80b8', 2); P.line(1, 7, 17, 11, '#8ccaf0', 1); P.line(17, 12, 18, 18, '#3a80b8', 2); P.line(14, 12, 13, 18, '#2a628f', 2); P.px(17, 13, '#8ccaf0');
  };
});
