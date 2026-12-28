'use strict';
// THE DEALER, on the road (docs/plan/56-three-more-secret-bosses.md, sections 2.5 and 2.8, step 4): THE TABLE. An optional boss on the
// Road (act 1), once Sophie has joined. How he is met: js/scene-table.js. The fight: js/foes/dealer*.js.
//   PLAY HIM FOR REAL   the fight, by the cliff road.
//   ONE HAND FOR COIN   no fight. Three cards face down: the ace, the king and a three. Fifteen gold to play. The ace pays thirty, the king
//                       gives the fifteen back, the three loses it. Where they lie is the run's own dice; he never moves a card.
//   WALK ON             free. He calls after them that the chair is still warm.
// His table keeps the score: Bank.story.dealer = { how: 'won' | 'lost' | 'hand' | 'walked', won, lost, hand, walked, aces, card }
//   won: fights the party won (a notch cut in the table's edge for each); lost: fights he won (a stack of chips on his side for each);
//   card: the card turned up in the last hand ('ace' | 'king' | 'low'). After three notches he opens every fight with an Ante.
// His voice: calm and fair, pleased by good play.

const TABLE_BET = 15, TABLE_WIN = 30, TABLE_CHANCE = 0.5, TABLE_ANTE = 3;          // (TABLE_ANTE: notches before he opens with an Ante)
const TABLE_PAY = { ace: TABLE_WIN, king: 0, low: -TABLE_BET };
const tablePast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.dealer) || null;
const tableScore = () => { const P = tablePast() || {}; return { stacks: P.lost || 0, notches: P.won || 0 }; };
function tableKeep(how) {
  const P = tablePast() || {}, s = Run.s, add = k => (P[k] || 0) + (how === k ? 1 : 0), card = how === 'hand' && s ? s.tableCard : P.card;
  Bank.story.dealer = { how, won: add('won'), lost: add('lost'), hand: add('hand'), walked: add('walked'), aces: (P.aces || 0) + (how === 'hand' && card === 'ace' ? 1 : 0), card };
}
// three notches: his first move in every fight is an Ante, his own chips into the pot before anyone has hit anybody
{
  const ai0 = KITS.dealer.ai;
  KITS.dealer.ai = function (F, u) {
    if (!u.mem.dlOpen) { u.mem.dlOpen = true; if (!F.dlTry && tableScore().notches >= TABLE_ANTE) { u.mem.dlN = 1; u.mem.dlAnteN = 1; return (u.mem.last = 'dlAnte'); } }
    return ai0(F, u);
  };
}

// ---------------------------------------------------------------- the stop
const tableFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };          // (built for two levels over the act's usual, so never near its start)
const tableGain = s => ({ ace: `The ace: +${TABLE_WIN} gold`, king: `The king: you keep your ${TABLE_BET} gold`, low: `The three: -${TABLE_BET} gold` }[s.tableCard] || 'Nothing gained, nothing lost');
function tableSpoils(s) {          // (his boons, the Deck and the Ace: js/dealer-gifts.js)
  const ace = !Run.have().ace, got = { heartstone: ace ? 1 : 2 }; if (ace) got.relic_ace = 1; s.tableAce = ace; Run.stow(got, 0); RE.keep(s, 'kDeck'); tableKeep('won');
  const R = RunUI.reward; if (R) { R.title = 'THE DEALER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = DEALER_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; }
}
const tableHim = 'THE DEALER';
ROAD_SCENES.table = () => Table;
ROAD_EVENTS.dealer = {
  title: 'THE TABLE', act: 1, scene: 'table',
  when: s => RE.has(s, 'mage') && tableFar(s) && makeRng((s.seed * 5521 + 17) >>> 0)() < TABLE_CHANCE,
  talk: [],
  choices: [
    { label: 'Play him for real', go: 'fight',
      fight: { name: 'The Dealer', kinds: ['dealer'], kind: 'elite', field: 'cliff' },
      won: { fx: tableSpoils,
        after: [
          { name: tableHim, text: "That's the game. Nicely played, both of you." },
          { who: 'hero', mood: 'tired', text: 'Does that mean we get the pot?' },
          { name: tableHim, text: "It does. Take what the chair won off me as well. It won't mind." },
          { who: 'mage', mood: 'happy', friends: { hero: 'tilt' }, cueWord: "lesson", text: "Can I come back for a lesson? I've got somebody to play with if I can learn the rules." },
          { name: tableHim, friends: { mage: 'duck' }, cueWord: "more", text: 'Next time. Bring more coins.' },
          { say: 'He takes out a little knife and cuts a notch in the edge of his table.' },
        ], gain: s => 'The Deck  ·  ' + (s.tableAce ? 'The Ace  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          tableKeep('lost');
          return [
            { name: tableHim, text: "That's the game. You played it well. The cards just went my way." },
            { who: 'mage', mood: 'hurt', text: "You got every good card in the pack! I was watching your hands the whole time!" },
            { name: tableHim, text: 'Not every card. Sit a minute before you go.' },
            { say: 'He stacks your chips on his side of the table, and passes you his water.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Play one hand for coin', go: 'hand', fx: s => { RE.gold(s, TABLE_PAY[s.tableCard] || 0); tableKeep('hand'); }, after: [], gain: tableGain },
    { label: 'Walk on', go: 'walk', fx: () => tableKeep('walked'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[1] = DEST_EXTRA[1] || []; if (!DEST_EXTRA[1].includes('dealer')) DEST_EXTRA[1].push('dealer'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.dealer = ['relic_ace', 'heartstone']; ROAD_BOSS.dealer = true; }

// ---------------------------------------------------------------- on the map, once he has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.dealer = { kind: 'dealer', acts: [1], row: 3, name: 'THE DEALER', tag: 'DEALER', col: '#3c9060' };
  // a fan of three cards, the two behind face down, the one in front turned up
  SEC_DRAW.dealer = P => {
    const card = (x0, y0, x1, y1, A, B, C) => { P.line(x0, y0, x1, y1, '#141020', 9); P.line(x0, y0, x1, y1, A, 7); P.line(x0 + 0.4, y0 - 1, x1 + 0.2, y1 + 1, B, 5); if (C) P.line(x0 + 0.4, y0 - 2, x1 + 0.2, y1 + 2, C, 3); };
    card(8, 16, 4, 5, '#174a30', '#2a7048', '#174a30'); card(10, 16.5, 10, 4, '#174a30', '#2a7048', '#174a30');
    for (const [x, y] of [[4, 7], [5, 10], [10, 6], [10, 9], [10, 12]]) P.px(x, y, '#5aa47a');
    card(12, 17, 16, 5, '#b4ac98', '#f4eedc', null);
    P.box(13, 9, 2, 3, '#a02430'); P.px(14, 8, '#cc4848'); P.px(12, 10, '#a02430'); P.px(15, 10, '#6e1420'); P.px(13, 12, '#6e1420');
  };
});
// (the table in the fight: a notch in its edge for every fight the party has won, js/foes/dealer.js dlTableProp asks)
const tableNotches = () => Math.min(9, tableScore().notches);
