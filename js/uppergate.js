'use strict';
// LORD HARU, on the road (docs/plan/74-the-blossom-lord.md, section 6; 2026-12-23): PLEASE KNOCK. An optional boss of the Last Climb, area 3's first act.
// How he is met: js/scene-gate.js. The fight: js/foes/haru*.js. The place: js/fields-gate.js.
//   ASK FOR A MATCH      the fight, in front of the gate.
//   READ HIM HIS LETTER  no fight. He sharpens one weapon, the one you pick: that fighter deals GATE_EDGE more damage for GATE_FIGHTS fights.
//   GO ROUND THE GATE    free. He looks at the tree until they're past.
// Bank.story.haru = { how: 'won' | 'lost' | 'letter' | 'walked', won, lost, letter, walked }. Run.s.hrEdge = { who, n }: whose weapon, and how many fights are left.
// What he gives: js/haru-gifts.js. The Gate Sword goes to whoever beats him and hasn't got it, so also to anyone who beat him before it was made.
// His voice: polite, dry, and completely serious.

const GATE_ACT = 7, GATE_CHANCE = 0.6, GATE_EDGE = 1.12, GATE_FIGHTS = 3;
const gatePast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.haru) || null;
function gateKeep(how) { const P = gatePast() || {}, add = k => (P[k] || 0) + (how === k ? 1 : 0); Bank.story.haru = Object.assign({}, P, { how, won: add('won'), lost: add('lost'), letter: add('letter'), walked: add('walked') }); }
const gateFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };
const gateThing = k => ({ hero: 'sword', mage: 'book', duelist: 'rapier', archer: 'arrows', healer: 'lantern' }[k]);
// the weapon he sharpened, for as long as it lasts
if (typeof Run !== 'undefined') {
  const dr = Run.dress; Run.dress = function (def) {
    const r = dr.apply(this, arguments), s = this.s, E = s && s.hrEdge; if (!E || !(E.n > 0)) return r;
    for (const h of (def.heroes || []).concat(def.bench || [])) if (h.kind === E.who) { h.mods = h.mods || {}; modAdd(h.mods, 'glassMul', GATE_EDGE); }
    E.n--; if (E.n <= 0) s.hrEdge = null; return r;
  };
}
// he was on his feet, with his tea finished, as the scene ended: the fight takes it from there
if (typeof ARRIVE !== 'undefined' && ARRIVE.haru) {
  const A0 = ARRIVE.haru, A1 = { len: 1.5, there: true, star: true, keys: [[0, 'idle', 0], [0.55, 'idle', 0], [0.63, 'tick', 0.08, 'in'], [0.95, 'tick', 0], [1.15, 'tick2', 0.16], [1.5, 'idle', 0.3]], cues: [[0.61, () => Sfx.play('hrTick', 0)]] };
  Object.defineProperty(ARRIVE, 'haru', { configurable: true, enumerable: true, get: () => { const s = typeof Run !== 'undefined' && Run.s; return s && s.roadAfter && s.roadAfter.id === 'haru' ? A1 : A0; }, set() { /* (fixed) */ } });
}

ROAD_SCENES.gate = () => UpperGate;
{
  const him = 'LORD HARU', H = text => ({ name: him, text });
  const won = {
    fx: s => {
      const got = { heartstone: (gatePast() || {}).won ? 2 : 1 }, sword = !Run.have().gateSword; if (sword) got.relic_gateSword = 1;
      s.gateGot = got.heartstone; s.gateSword = sword; Run.stow(got, 0); gateKeep('won');
      const R = RunUI.reward; if (R) { R.title = 'LORD HARU DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = HARU_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; }
    },
    get after() {
      const n = (gatePast() || {}).won || 0, s = Run.s, give = !!(s && s.gateSword);
      // the bar across his gate is hollow, and there's a sword in it. It's the only place he had that was long enough
      const bar = [{ say: 'Something slides about inside the bar as he puts it down.' }, { who: 'hero', mood: 'surprised', text: 'Is there a sword in there?' }, H("Yes. It's too long for the cupboard."), { who: 'duelist', mood: 'half', text: "So you've been locking the gate with it." }, H("It's a very good sword."),
        { say: 'He slides it out and looks it over. Then he holds it out to Ash with both hands.' }, H('You should have it. It would like to get out more.'), { who: 'hero', mood: 'happy', text: 'Thank you. I will.' }];
      if (n < 2) return [H('That was very well done. Thank you.'), { who: 'hero', mood: 'half', friends: { mage: 'look' }, cueWord: "cups", text: 'Is your cup all right?' }, H("It's two cups now."), H('Well. I have to open the gate.'),
        { say: 'He lifts off the bar and pulls both doors open. Behind them is the same stair you could already see round the side.' }, ...(give ? bar : []),
        { who: 'mage', mood: 'surprised', friends: { healer: 'soft' }, cueWord: "bud", text: "There's a bud on your tree!" }, H("I haven't done anything to it."),
        { say: "It's on the lowest branch, and it's real. He looks at it for a long time." }, H("I'd better go and tell my mother.")];
      const L = [H("Well done. I'll get the gate."), { who: 'archer', mood: 'neutral', text: "You don't have to. We can go round." }, H('Please. I like opening it.')];
      if (give) L.push({ say: 'He lifts off the bar and pulls both doors open.' }, ...bar); else if (n === 2) L.push({ who: 'hero', mood: 'half', text: "What's in the bar now?" }, H('A broom.'));
      return L.concat([{ who: 'mage', mood: 'happy', text: 'There are more buds!' }, H(`${rmCap(rmNum(n + 2))} now. I count them every morning.`)]);
    }, gain: s => `${s.gateSword ? 'The Gate Sword  ·  ' : ''}+${s.gateGot || 1} Heartstone${s.gateGot > 1 ? 's' : ''}  ·  one of his three boons`,
  };
  const lost = {
    fx: () => gateKeep('lost'),
    get after() {
      const n = (gatePast() || {}).lost || 0, L = [H("I'm so sorry. Is anybody badly hurt?"), { who: 'healer', mood: 'tired', text: "We'll live. I'd like a word with whoever suggested this, though." }, H("Good. Please go round. I won't tell anyone.")];
      return n < 2 ? L.concat([{ who: 'archer', mood: 'surprised', text: "We could've done that an hour ago." }, H('You did ask for a match.')]) : L;
    }, gain: 'Nothing gained. Everyone is left badly hurt',
  };
  ROAD_EVENTS.haru = {
    title: 'PLEASE KNOCK', act: GATE_ACT, scene: 'gate',
    when: s => RE.all5(s) && gateFar(s) && makeRng((s.seed * 7411 + 59) >>> 0)() < GATE_CHANCE,
    talk: [],
    choices: [
      { label: 'Ask for a match', go: 'fight', fight: { name: 'Lord Haru', kinds: ['haru'], kind: 'elite', field: 'uppergate' }, won, lost },
      { label: 'Read him his letter', go: 'letter', fx: s => { s.hrEdge = { who: UpperGate.who || 'hero', n: GATE_FIGHTS }; gateKeep('letter'); }, after: [], gain: s => `${KITS[(s.hrEdge || {}).who || 'hero'].name} deals ${Math.round((GATE_EDGE - 1) * 100)}% more damage for the next ${GATE_FIGHTS} fights` },
      { label: 'Go round the gate', go: 'pass', fx: () => gateKeep('walked'), after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
}
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[GATE_ACT] = DEST_EXTRA[GATE_ACT] || []; if (!DEST_EXTRA[GATE_ACT].includes('haru')) DEST_EXTRA[GATE_ACT].push('haru'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.haru = ['relic_gateSword', 'heartstone']; ROAD_BOSS.haru = true; }

// ---------------------------------------------------------------- on the map, once he has been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];
SECRET_JOIN.push(() => {
  SECRET.haru = { kind: 'haru', acts: [GATE_ACT], row: 3, name: 'LORD HARU', tag: 'HARU', col: '#ec7ca4' };
  // his hat, with a flower on it, and the sword behind it
  SEC_DRAW.haru = P => {
    P.line(2, 18, 17, 3, '#16101c', 4); P.line(3, 17, 16, 4, '#d4def2', 2); P.line(3, 16, 15, 4, '#ffffff', 1); P.line(1, 19, 4, 16, '#262236', 3); P.line(3, 14, 6, 17, '#e4bc60', 2);
    for (let y = 0; y < 9; y++) { const w = 1 + Math.round(y * 0.95); P.box(10 - w - 1, 4 + y, w * 2 + 2, 1, '#2c1a10'); P.box(10 - w, 4 + y, w * 2, 1, '#c89c54'); P.box(10 - w, 4 + y, Math.max(1, Math.round(w * 0.7)), 1, '#f0d490'); P.box(10 + Math.round(w * 0.5), 4 + y, Math.max(1, Math.round(w * 0.5)), 1, '#8c6430'); } P.box(0, 12, 20, 1, '#8c6430'); P.box(1, 13, 18, 1, '#2c1a10');
    for (const [x, y] of [[13, 6], [16, 6], [12, 9], [17, 9], [14.5, 11]]) P.disc(x, y, 1.9, '#6a1840'); for (const [x, y] of [[13, 6], [16, 6], [12, 9], [17, 9], [14.5, 11]]) P.disc(x, y, 1.3, '#ec7ca4'); P.px(12, 5, '#ffd4e0'); P.px(15, 5, '#ffd4e0'); P.px(11, 8, '#ffd4e0'); P.disc(14.5, 8.2, 1, '#ffeca8');
  };
});
