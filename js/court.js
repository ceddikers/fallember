'use strict';
// THE MAGISTRATE, on the road (docs/plan/56-three-more-secret-bosses.md, sections 4.5 and 4.8, step 17): COURT IS IN SESSION. An optional
// boss at the Torn Edge (act 8), for all five. How he is met: js/scene-court.js. The room: js/fields-court.js. The fight: js/foes/magistrate*.js.
//   STAND TRIAL      the fight.
//   PAY THE FINE     40 gold, and a receipt that does nothing.
//   LEAVE THE ROOM   free. He writes it down.
// His book: Bank.story.magistrate = { how: 'won' | 'lost' | 'paid' | 'left', won, lost, paid, left, book, cracked }
//   book:    the last trial's broken laws in order, [{ who, law, how }]; how: 'hit' (the Sentence landed) | 'guarded' | 'clean' (blocked clean: the law was struck out)
//   cracked: the laws struck out in that trial. Next time they are the first ones he puts up.
// His voice: dry and exact, never raised, and a little bit funny without meaning to be.

const COURT_FINE = 40, COURT_CHANCE = 0.5, COURT_READ = 3;          // (COURT_READ: how many lines of the book he reads out, at most)
const courtPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.magistrate) || null;
function courtKeep(how) {
  const P = courtPast() || {}, s = Run.s, add = k => (P[k] || 0) + (how === k ? 1 : 0), fought = how === 'won' || how === 'lost', B = fought ? ((s && s.mjBook) || []).slice(0, 12) : P.book || [];
  Bank.story.magistrate = { how, won: add('won'), lost: add('lost'), paid: add('paid'), left: add('left'), book: B, cracked: fought ? [...new Set(B.filter(b => b.how === 'clean').map(b => b.law))] : P.cracked || [] };
}
// the fight writes the book as it goes; on the road only (a practice fight has no book)
const courtOnRoad = () => !!(typeof Run !== 'undefined' && Run.s && Run.s.roadAfter && Run.s.roadAfter.id === 'magistrate');
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = mjOf(F); if (!u) return F; F.mjBook = []; F.mjFirst = [];
    if (courtOnRoad()) { Run.s.mjBook = F.mjBook; F.mjFirst = ((courtPast() || {}).cracked || []).slice(); }
    return F;
  };
  const ol0 = KITS.magistrate.onLand;
  KITS.magistrate.onLand = function (F, a, b, r) {
    if (b.def.mj === 'sentence' && a.mjLaw && F.mjBook) F.mjBook.push({ who: a.target.kind, law: a.mjLaw, how: r.g === 'clean' && b.key === 'act' ? 'clean' : r.inTime ? 'guarded' : 'hit' });
    return ol0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- the receipt
BOONS.kReceipt = { party: true, keep: true, set: true, tier: 1, name: 'Receipt', text: `It says you paid ${COURT_FINE} gold for being late. It doesn't do anything.` };
if (typeof BOON_ICONS !== 'undefined') {
  // a slip of paper, its bottom edge torn, a few lines of small writing and his stamp on it
  BOON_ICONS.kReceipt = ['...............', '..nnnnnnnnnn...', '..nwwwwwwwwn...', '..nwbbbbbwwn...', '..nwwwwwwwwn...', '..nwbbbbbbwn...', '..nwwwwwwwwn...', '..nwbbbbwwwn...', '..nwwwwwgggn...', '..nwbbwggGggg..', '..nwwwwgGgGgg..', '..nwwwwggGggg..', '..nwnwwwgggn...', '..n.nn.nn.nn...', '...............'];
  if (typeof boonIconCache !== 'undefined') delete boonIconCache.kReceipt;
}

// ---------------------------------------------------------------- the stop
const courtFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };          // (built for two levels over the act's usual, so never near its start)
function courtSpoils(s) {          // (his boons and the Blank Tablet: js/magistrate-gifts.js)
  const scales = !Run.have().fairScales, got = { heartstone: scales ? 1 : 2 }; if (scales) got.relic_fairScales = 1; s.courtScales = scales; Run.stow(got, 0); RE.keep(s, 'kBlankTab'); courtKeep('won');
  const R = RunUI.reward; if (R) { R.title = 'THE MAGISTRATE DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = COURT_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; }
}
const courtHim = 'THE MAGISTRATE';
ROAD_SCENES.court = () => Court;
ROAD_EVENTS.magistrate = {
  title: 'COURT IS IN SESSION', act: 8, scene: 'court',
  when: s => RE.all5(s) && courtFar(s) && makeRng((s.seed * 6367 + 41) >>> 0)() < COURT_CHANCE,
  talk: [],
  choices: [
    { label: 'Stand trial', go: 'fight',
      fight: { name: 'The Magistrate', kinds: ['magistrate'], kind: 'elite', field: 'hangcourt' },
      won: { fx: courtSpoils,
        get after() { const s = Run.s; return [
          { name: courtHim, friends: { hero: 'look' }, cueWord: "guilty", text: 'That will do. Not guilty.' },
          { who: 'hero', mood: 'tired', text: "Does that mean we can keep the forty gold?" },
          { name: courtHim, text: "Yes. The charge of arriving late has been dismissed." },
          { who: 'duelist', mood: 'surprised', friends: { archer: 'soft' }, cueWord: "keep", text: "Wait, he gets to keep it? I want to hear that law again." },
          { name: courtHim, text: "Those were the rules of the hearing. The charge was lateness." },
          ...(s && s.courtScales ? [
            { name: courtHim, text: "Before you go, would you take the scales? Your lantern will fit the empty pan." },
            { who: 'healer', mood: 'surprised', text: "I can lend you the lantern. Won't you need the scales for the next hearing?" },
            { name: courtHim, text: "They balanced for the first time today. I'd like to leave them that way." },
          ] : []),
          { name: courtHim, text: "You can go. Mind the edge, it's closer than it was." },
          { say: 'He finds his page again before you are out of the room.' },
        ]; }, gain: s => 'The Blank Tablet  ·  ' + (s.courtScales ? 'The Fair Scales  ·  +1 Heartstone' : '+2 Heartstones') },
      lost: {
        get after() {
          courtKeep('lost');
          return [
            { name: courtHim, text: 'Guilty.' },
            { who: 'mage', mood: 'hurt', text: "Is there a jail? Do we all have to go, or just the person who was carrying the money?" },
            { name: courtHim, text: 'It fell off.' },
            { who: 'healer', mood: 'worried', text: 'Then can we go?' },
            { name: courtHim, text: 'Once everyone can walk. Take your time. I have it down as a recess.' },
            { say: 'He reads. Nobody says anything until you can all stand up.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Pay the fine', go: 'pay', fx: s => { RE.gold(s, -COURT_FINE); RE.keep(s, 'kReceipt'); courtKeep('paid'); }, after: [], gain: `-${COURT_FINE} gold  ·  Receipt` },
    { label: 'Leave the room', go: 'walk', fx: () => courtKeep('left'), after: [], gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[8] = DEST_EXTRA[8] || []; if (!DEST_EXTRA[8].includes('magistrate')) DEST_EXTRA[8].push('magistrate'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.magistrate = ['relic_fairScales', 'heartstone']; ROAD_BOSS.magistrate = true; }

// ---------------------------------------------------------------- on the map, once he has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.magistrate = { kind: 'magistrate', acts: [8], row: 3, name: 'THE MAGISTRATE', tag: 'MAGISTRATE', col: '#dcbe72' };
  // his maul, standing head up in front of one of his tablets
  SEC_DRAW.magistrate = P => {
    P.box(1, 7, 18, 13, '#1c1820'); P.box(2, 8, 16, 11, '#5e5954'); P.box(2, 8, 16, 1, '#aaa49c'); P.box(2, 8, 1, 11, '#85807a');
    for (const y of [12, 14, 16]) { P.box(4, y, 3, 1, '#dcbe72'); P.box(13, y, 3, 1, '#dcbe72'); }
    P.box(8, 8, 4, 13, '#1c1820'); P.box(9, 8, 2, 12, '#7a5232'); P.box(9, 8, 1, 12, '#b07c4c');
    P.box(3, 0, 14, 9, '#1c1820'); P.box(4, 1, 12, 7, '#85807a'); P.box(4, 1, 12, 1, '#cfc8ba'); P.box(4, 6, 12, 2, '#4a4540'); P.box(8, 1, 4, 7, '#dcbe72'); P.box(8, 6, 4, 2, '#a3823c');
  };
});
