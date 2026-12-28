'use strict';
// THE STORM DRUMMER, on the road (docs/plan/66-the-storm-drummer.md). An optional boss in the Ash Flats (act 4), for all five.
// A festival drummer practising alone by the road, a ring of five drums on his back. He wants somebody to play for.
// The fight: js/foes/drummer-moves.js (the rule), drummer.js (the body), drummer-fx.js (effects, sounds).
// Beating him: His Spare Stick (keepsake), +1 Heartstone, and the first time, Thunderhead (the hero's relic sword).
// Beating him before he ever plays Five Thunders: +1 Heartstone more.
// He remembers: Bank.story.drumman = { how: 'won' | 'lost' | 'walked', won, lost, quiet } (quiet: wins with no Five Thunders).
// His voice: a band leader. Short, exact, counts people in. Pleased by anyone who keeps time.

Object.assign(BOONS, {
  kThdStick: { party: true, keep: true, set: true, tier: 2, name: 'His Spare Stick', text: 'Every 3rd clean block gives everyone 1 Focus.', mod: { drum: 3 } },
});
if (typeof BOON_ICONS !== 'undefined') {
  // a drumstick across a small drum
  BOON_ICONS.kThdStick = ['...............', '...........gG..', '..........gGg..', '....rrrrrgGg...', '..rrGGGGgGgrr..', '.rGGyyygGgGGGr.', '.rGyyygGgyyGGr.', '.rGyygGgyyyyGr.', '.rGygGgyyyyyGr.', '.rGgGgyyyyyGGr.', '.rgGgGGGGGGGrr.', '.gGgrrrrrrrr...', 'gGg............', 'Gg.............', '...............'].map(r => r.padEnd(15, '.').slice(0, 15));
  if (typeof boonIconCache !== 'undefined') delete boonIconCache.kThdStick;
}

// ---------------------------------------------------------------- Thunderhead, for the hero
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.thunderhead = NEW_WEAPONS.thunderhead = { name: 'Thunderhead', slot: 'weapon', rar: 4, relic: true, own: 'THE STORM DRUMMER', stat: { str: 30, crit: 5 },
    fx: { breakEvery: 4 }, text: "Every 4th CLEAN hit fills 25% of the enemy's stagger bar.",
    fx5: { breakEvery: 3 }, text5: "Every 3rd CLEAN hit fills 25% of the enemy's stagger bar.", embers: 200 };
  ITEMS.relic_thunderhead = { name: 'Relic: Thunderhead', rar: 4, kind: 'relic', gear: 'thunderhead' };
}
// its shape: a broad dark blade, notched once near the tip like a bolt, a gold line down it
if (typeof WEAPON_LOOKS !== 'undefined')
  WEAPON_LOOKS.thunderhead = { blade: { half: [[0, 1.4, 1], [0.1, 2.0, 1], [0.55, 2.2, 1], [0.62, 1.3, 1], [0.7, 2.1, 1], [0.92, 1.4, 1], [1, 0.2, 1]], core: [0.06, 0.9] }, steel: ['#0c0c14', '#2a2a3c', '#56566e', '#a8a8c4'], guard: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], grip: '#6a1420', soul: ['#c88a1c', '#ffd040', '#fff0a0'] };

// ---------------------------------------------------------------- what he remembers
const thdPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.drumman) || null;
function thdKeep(how, quiet) { const P = thdPast() || {}; Bank.story.drumman = { how, won: (P.won || 0) + (how === 'won' ? 1 : 0), lost: (P.lost || 0) + (how === 'lost' ? 1 : 0), quiet: (P.quiet || 0) + (how === 'won' && quiet ? 1 : 0) }; }
// whether he got to play Five Thunders: kept on the run as the fight ends
if (typeof Run !== 'undefined' && Run.afterFight) {
  const af = Run.afterFight;
  Run.afterFight = function (F, kind) { const u = F && F.units && F.units.find(q => q.kind === 'drummer'); if (u && this.s) this.s.thdQuiet = !u.thdUlts; return af.apply(this, arguments); };
}

const DRUMMAN_CHANCE = 0.5;          // (his own dice: half of all runs have him)
const thdFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };
function thdSpoils(s) {
  const sword = !Run.have().thunderhead, got = { heartstone: 1 + (s.thdQuiet ? 1 : 0) + (sword ? 0 : 1) };
  if (sword) got.relic_thunderhead = 1;
  s.thdSword = sword;
  Run.stow(got, 0); RE.keep(s, 'kThdStick'); thdKeep('won', s.thdQuiet);
  const R = RunUI.reward; if (R) { R.title = 'THE STORM DRUMMER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); }
}
const thdHim = 'THE DRUMMER';

ROAD_EVENTS.drumman = {
  title: 'FIVE DRUMS', act: 4,
  when: s => RE.all5(s) && thdFar(s) && makeRng((s.seed * 7129 + 83) >>> 0)() < DRUMMAN_CHANCE,
  get talk() {
    const P = thdPast();
    if (P && (P.won || P.lost)) return [
      { say: 'You hear the drum before you see him. He stops when you come over the rise.' },
      { name: thdHim, text: P.how === 'lost' ? 'Back again. Good. You were late on the fourth beat last time.' : 'You again! I have a new part. You will hate it.' },
      { who: 'archer', mood: 'happy', text: "Can you play the part with the lightning again?" },
      { name: thdHim, text: "You mean the roll at the end? You'll have to play your part first." },
    ];
    return [
      { say: 'A man stands by the road with his back to you, hitting one small drum. There are four more in a ring behind his head.' },
      { who: 'mage', mood: 'surprised', friends: { hero: 'lean' }, text: "Watch his hand. See? Right when he hits it. I want to try that." },
      { name: thdHim, text: "You've got a good eye. Think you could do it with me?" },
      { who: 'hero', mood: 'neutral', text: "Maybe. What's the occasion?" },
      { name: thdHim, text: "The hill festival. They stopped holding it years ago, but every spring I get the drums out." },
      { name: thdHim, friends: { mage: 'bow' }, cueWord: "five", text: "I used to have five players answering me. You could do it with your weapons. Block on the beat." },
      { who: 'archer', mood: 'surprised', text: "What happens if we come in late?" },
      { name: thdHim, friends: { archer: 'recoil' }, cueWord: "thunder", text: "Hear that thunder? That's one drum. Miss enough and you'll hear all five." },
    ];
  },
  choices: [
    { label: 'Keep time with him', sub: 'Fight the Storm Drummer. Each hit that gets through lights a drum. Clean blocks put them out',
      fight: { name: 'The Storm Drummer', kinds: ['drummer'], kind: 'elite', field: 'steppe' },
      won: { fx: thdSpoils,
        get after() {
          const s = Run.s, L = [];
          if (s && s.thdQuiet) L.push({ name: thdHim, text: "I was waiting for that last drum to come in. You kept cutting me off." },
            { who: 'mage', mood: 'happy', text: "Oh! Were we supposed to let you finish?" },
            { name: thdHim, text: "No, you played it right. I'd forgotten how the quiet ending goes. That's worth another stone." });
          else L.push({ name: thdHim, text: "That's the whole piece. Give me a minute. I haven't played it that fast in years." },
            { who: 'mage', mood: 'hurt', text: "Is that high ringing sound part of it? Can somebody else hear it too?" },
            { name: thdHim, friends: { mage: 'look' }, cueWord: 'ears', text: "That's in our ears. It'll go away." });
          if (s && s.thdSword) L.push({ name: thdHim, text: "Here, hold this sword by the grip. Feel that? It's been humming ever since a bolt struck it." },
            { who: 'hero', mood: 'surprised', text: "Yeah. It's warm, too. How long ago was that?" },
            { name: thdHim, text: "Three summers ago. Keep it. Take my spare stick too, if you want to practise the beat." });
          else L.push({ name: thdHim, text: "Take my spare stick. I'd like to hear you lead next time." });
          L.push({ say: 'He sits in the dust with his legs out and taps the beat on his knee until you are out of sight.' });
          return L;
        },
        gain: s => 'His Spare Stick  ·  ' + (s.thdSword ? 'Thunderhead  ·  ' : '') + `+${1 + (s.thdQuiet ? 1 : 0) + (s.thdSword ? 0 : 1)} Heartstone` + (1 + (s.thdQuiet ? 1 : 0) + (s.thdSword ? 0 : 1) > 1 ? 's' : '') },
      lost: {
        get after() {
          thdKeep('lost');
          return [
            { name: thdHim, text: "And rest. That's the end. You can put your arms down now." },
            { who: 'archer', mood: 'hurt', text: "Where did we lose you?" },
            { name: thdHim, friends: { archer: 'duck' }, cueWord: 'roll', text: "Just after the first roll. You were still counting in fours when I went to three." },
            { say: 'He turns his back and starts again on the one small drum.' },
          ];
        }, gain: 'Nothing gained. Everyone is left badly hurt' } },
    { label: 'Leave him to practise', fx: s => thdKeep('walked'),
      after: [
        { who: 'hero', mood: 'neutral', text: "Not today. We've got a long road." },
        { name: thdHim, text: 'Then walk in time, at least. Left foot on the one.' },
        { say: 'He plays you down the road. You are half a mile off before anyone notices you are all in step.' },
        { who: 'archer', mood: 'surprised', friends: { duelist: 'duck' }, cueWord: 'Stop', text: "Stop it. All of you. I just got that tune out of my head." },
      ],
      gain: 'Nothing gained, nothing lost' },
  ],
};
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[4] = DEST_EXTRA[4] || []; if (!DEST_EXTRA[4].includes('drummer')) DEST_EXTRA[4].push('drummer'); }

// ---------------------------------------------------------------- on the map, once he has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];          // (js/secretbosses.js loads after this file and runs these)
SECRET_JOIN.push(() => {
  SECRET.drumman = { kind: 'drummer', acts: [4], row: 3, name: 'THE STORM DRUMMER', col: '#ffd040' };
  // one drum with its three marks, a bolt through it
  SEC_DRAW.drumman = P => {
    P.disc(9.5, 10, 8.4, '#1c0e08'); P.disc(9.5, 10, 7.2, '#7a4a28'); P.disc(9.5, 10, 5.8, '#e6dcc2'); P.disc(8.6, 9, 4, '#fff8e4');
    for (let k = 0; k < 3; k++) { const a = (k * 120 - 90) * Math.PI / 180; P.disc(9.5 + Math.cos(a) * 2.6, 10 + Math.sin(a) * 2.6, 1.2, '#b83038'); }
    for (let k = 0; k < 6; k++) { const a = k * 60 * Math.PI / 180; P.px(Math.round(9.5 + Math.cos(a) * 6.6), Math.round(10 + Math.sin(a) * 6.6), '#dca83c'); }
    P.line(13, 0, 9, 8, '#fff0a0', 2); P.line(9, 8, 12, 9, '#fff0a0', 2); P.line(12, 9, 7, 18, '#ffd040', 2);
  };
});
