'use strict';
// THE JUGGLER, on the road (docs/plan/72-the-far-secret-bosses.md, sections 3.7 to 3.10, step 7; 2026-12-23): TONIGHT ONLY. An optional boss.
// How she is met: js/scene-square.js. The fight: js/foes/juggler*.js. What she gives: js/juggler-gifts.js. The place: js/fields-square.js.
// She is in the harbour town: area 4's second act (js/area4.js), at her full strength. (Until 2026-12-24 a piece of the town hung in area 3's last act with
// her on it, at 0.68 of her health and 0.74 of her strength.)
//   SIT DOWN AND WATCH   the fight, in the square.
//   ASK FOR A LESSON     no fight. {hero} catches what she throws; three on the ground end it. A gold for each caught, up to SQUARE_PAY.
//   WALK PAST            free. She starts again from the beginning.
// The bill by her stage keeps the score: Bank.story.juggler = { how: 'won' | 'lost' | 'lesson' | 'walked', won, lost, lesson, walked, best, came }
//   best: the most caught in a lesson; came: how many people were sitting there at the end of the last fight.
// Her voice: huge on the stage, shy off it.

const SQUARE_PAY = 40, SQUARE_CHANCE = 0.6, SQUARE_ACT = 11, SQUARE_SCALE = { hp: 1, str: 1 };
const squarePast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.juggler) || null;
function squareKeep(how) {
  const P = squarePast() || {}, s = Run.s, add = k => (P[k] || 0) + (how === k ? 1 : 0), F = typeof App !== 'undefined' ? App.F : null, fought = how === 'won' || how === 'lost';
  Bank.story.juggler = { how, won: add('won'), lost: add('lost'), lesson: add('lesson'), walked: add('walked'), best: Math.max(P.best || 0, how === 'lesson' && s ? s.squareN || 0 : 0), came: fought && F ? F.jgSeats || 0 : P.came || 0 };
}
const squareFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };          // (built for a little over the act's usual, so never near its start)
function squareSpoils(s) {
  const bow = !Run.have().longThrow, got = { heartstone: bow ? 1 : 2 }; if (bow) got.relic_longThrow = 1; s.squareBow = bow; Run.stow(got, 0); RE.keep(s, 'kRedBall'); squareKeep('won');
  const R = RunUI.reward; if (R) { R.title = 'THE JUGGLER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = JUGGLER_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; }
}
const squareHer = 'THE JUGGLER';
ROAD_SCENES.square = () => Square;
ROAD_EVENTS.juggler = {
  title: 'TONIGHT ONLY', act: SQUARE_ACT, scene: 'square',
  when: s => RE.all5(s) && squareFar(s) && makeRng((s.seed * 6101 + 29) >>> 0)() < SQUARE_CHANCE,
  talk: [],
  choices: [
    { label: 'Sit down and watch', go: 'fight',
      fight: { name: 'The Juggler', kinds: ['juggler'], kind: 'elite', field: typeof FIELDS !== 'undefined' && FIELDS.townsquare ? 'townsquare' : 'nightsquare', scale: SQUARE_SCALE },
      won: { fx: squareSpoils,
        get after() {
          const P = squarePast() || {}, s = Run.s, L = [
            { name: squareHer, text: "That's everything. I've dropped everything I own." },
            { who: 'duelist', mood: 'half', friends: { mage: 'look' }, cueWord: "clapping", text: "They're still clapping, though." },
          ];
          if ((P.won || 0) < 2) L.push({ name: squareHer, text: 'Where did they all come from?' }, { who: 'archer', mood: 'neutral', text: "Upstairs. They've had their lights on the whole time." }, { name: squareHer, friends: { duelist: 'bow' }, cueWord: 'knocking', text: 'I never thought of knocking.' });
          else L.push({ name: squareHer, text: 'I knocked first this time. I went round all the doors.' });
          if (s && s.squareBow) L.push({ name: squareHer, text: "Here. It's a bow, but I only ever threw it. The arrows stay up." }, { who: 'archer', mood: 'surprised', text: 'What do you mean, they stay up?' }, { name: squareHer, text: "I've got three up there from last spring." });
          L.push({ say: 'She bows until the last person has gone in. Then she throws you the red ball, and forgets to ask for it back.' });
          return L;
        }, gain: s => 'The Red Ball  ·  ' + (s.squareBow ? 'The Long Throw  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          squareKeep('lost');
          return [
            { name: squareHer, text: "Is anyone bleeding? I'm so sorry. I did say." },
            { who: 'healer', mood: 'tired', text: "Before anybody asks for an encore, you're all bleeding." },
            { name: squareHer, text: "It was the best one I've ever done, though. Did you hear them?" },
            { say: 'She goes round all five of you with a wet cloth, and says sorry to each of you by name. She gets two of the names right.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Ask for a lesson', go: 'lesson', fx: s => { RE.gold(s, Math.min(SQUARE_PAY, s.squareN || 0)); squareKeep('lesson'); }, after: [], gain: s => { const n = s.squareN || 0; return `Caught ${n}` + (n ? `: +${Math.min(SQUARE_PAY, n)} gold` : '') + (n && n >= (squarePast() || {}).best && (squarePast() || {}).lesson > 1 ? '  ·  Your best yet' : ''); } },
    { label: 'Walk past', go: 'walk', fx: () => squareKeep('walked'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[SQUARE_ACT] = DEST_EXTRA[SQUARE_ACT] || []; if (!DEST_EXTRA[SQUARE_ACT].includes('juggler')) DEST_EXTRA[SQUARE_ACT].push('juggler'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.juggler = ['relic_longThrow', 'heartstone']; ROAD_BOSS.juggler = true; }

// ---------------------------------------------------------------- on the map, once she has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.juggler = { kind: 'juggler', acts: [SQUARE_ACT], row: 3, name: 'THE JUGGLER', tag: 'JUGGLER', col: '#c02c50', her: true };
  // three balls in the air over two open hands
  SEC_DRAW.juggler = P => {
    const ball = (x, y, D, M, L, H) => { P.disc(x, y, 3.6, '#16101c'); P.disc(x, y, 2.7, D); P.disc(x - 0.3, y - 0.3, 2.1, M); P.disc(x - 0.6, y - 0.7, 1, L); P.px(Math.round(x - 1), Math.round(y - 1.4), H); };
    ball(4, 8.5, '#8a1c38', '#d83c58', '#ff8c94', '#ffe0d8'); ball(10, 4, '#a87c20', '#eab840', '#ffe08c', '#fffbe0'); ball(16, 8.5, '#8a7a78', '#dccfc0', '#fbf2e2', '#ffffff');
    for (const s of [-1, 1]) { const x = 10 + s * 5; P.line(x - 3 * s, 18, x, 15, '#16101c', 4); P.line(x - 2.4, 14.6, x + 2.4, 14.6, '#16101c', 4); P.line(x - 3 * s, 18, x, 15, '#cfc0b4', 2); P.line(x - 2.2, 14.6, x + 2.2, 14.6, '#e8b894', 2); P.px(x - 2, 13, '#e8b894'); P.px(x + 2, 13, '#e8b894'); }
  };
});
