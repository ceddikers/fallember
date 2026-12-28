'use strict';
// THE DARK LANTERN, on the road (docs/plan/81-area-6-enemies.md section 7.1, docs/plan/83-area-6-again.md section 6; 2026-12-28). The other secret boss of area 6's first act: the Smuggler.
// Everybody else out here is going one way. She goes the other way, at night, and there's room for two. Somebody always has to stay instead.
//   ASK WHO STAYS       the fight, from boat to boat.
//   TELL HER NO         free.
// Bank.story.darklantern = { how, won, lost, left }. The fight: js/foes/smuggler*.js, both places: js/fields-smuggler.js. The scene with the rival in her boat, her gear and her songs come later (this stop is a talk for now).
// She's only out in runs after you've met Gunnar. Behind an ordinary event stop until she's been fought once, then on the map under her own icon (js/secretbosses.js).

const SMG_ACT = 16, SMG_SCALE = { hp: 1, str: 1.35 };
const smgPast = () => a5Past('darklantern'), smgMetHim = () => { const P = a5Past('fiveoclock'); return !!(P.won || P.lost || P.left || secFaced('fiveoclock')); };
{
  const D = (text, o) => Object.assign({ who: 'smuggler', name: 'THE SMUGGLER', mood: 'neutral', text }, o || {}), F = (who, mood, text, o) => Object.assign({ who, mood, text }, o || {});
  const won = {
    fx: s => { a5Spoils(s, 'darklantern', 'THE SMUGGLER DEFEATED', ['darkLantern']); RE.keep(s, 'kFalseBottom'); },
    get after() {
      if ((smgPast().won || 0) > 1) return [D('Same time tomorrow?'), F('hero', 'neutral', 'No.'), D("That's what he said, the first time.")];
      return [F('healer', 'neutral', 'The ones who stayed behind. Who were they?'), D('Whoever got picked. It never took anybody long.'), { say: '{hero} goes and sits at the other end of the boat.' }, F('archer', 'neutral', 'You said no.', { friends: { mage: 'look' }, cueWord: 'no' }), F('hero', 'worried', 'I asked, though.')];
    },
    gain: s => a5GainText(s, '').replace(/  ·  one of $/, '') + '  ·  The False Bottom',
  };
  const lost = {
    fx: () => a5Keep('darklantern', 'lost'),
    get after() { return (smgPast().lost || 0) < 2 ? [{ say: "When the lamps come back, everybody's still on the boat. She isn't." }, F('archer', 'worried', "She could've taken any one of us."), F('hero', 'hurt', "I didn't pick.")] : [D("You'll pick one of them. Everybody does."), F('hero', 'hurt', 'Go away.')]; },
    gain: 'Nothing gained. Everyone is left badly hurt',
  };
  ROAD_EVENTS.darklantern = {
    title: 'THE DARK LANTERN', act: SMG_ACT, when: s => RE.all5(s) && !!ART.smuggler && smgMetHim() && makeRng((s.seed * 6067 + 41) >>> 0)() < 0.6,
    get talk() {
      const P = smgPast(); if (P.won || P.lost) return [F('mage', 'worried', "There's that gap in the lamps again.", { friends: { hero: 'look' }, cueWord: 'gap' }), D("There's still room for two.")];
      if (P.left) return [F('mage', 'worried', "It's her. She's still out here."), D('Still going the other way. You can still be home tonight.')];
      return [F('mage', 'neutral', "There's a boat missing. Look, there's a gap in the lamps."), F('archer', 'worried', "It's getting bigger.", { friends: { hero: 'look', mage: 'recoil' }, cueWord: 'bigger' }), { say: 'A black boat comes alongside. Nobody heard any oars.' }, D('{hero}, is it? You and your sister could be home tonight. I go the other way.'), F('duelist', 'worried', 'What does that cost?', { friends: { hero: 'look' }, cueWord: 'cost' }), D('Nothing. Somebody stays here instead of him.')];
    },
    choices: [
      { get label() { const P = smgPast(); return P.won || P.lost ? "Don't let her go" : 'Ask who stays'; }, go: 'fight', sub: A5_HARD, get after() { const P = smgPast(); return P.won || P.lost ? [F('hero', 'determined', "You're not taking anybody."), D('Then who are you leaving?'), F('hero', 'neutral', 'Nobody.')] : [F('hero', 'neutral', 'Who stays?'), D("You choose. They're all right here."), F('archer', 'worried', '{hero}.', { friends: { mage: 'look', healer: 'look' } }), F('hero', 'hurt', 'No. Forget I asked.')]; }, fight: { name: 'The Smuggler', kinds: ['smuggler'], kind: 'elite', field: 'smgsea', scale: SMG_SCALE }, won, lost },
      { label: 'Tell her no', go: 'leave', sub: 'Nothing gained, nothing lost', fx: () => { if (!smgPast().won && !smgPast().lost) a5Keep('darklantern', 'left'); }, get after() { return [F('hero', 'neutral', "No. We're going this way."), D("I'll be out here if you change your mind."), { say: "The gap moves off down the line, and there are lamps where it was." }]; }, gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[SMG_ACT] = DEST_EXTRA[SMG_ACT] || []).push('smuggler');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.darklantern = ['relic_darkLantern', 'heartstone']; ROAD_BOSS.darklantern = true; }
}
// her face in the talk: herself, from the stage, close to
if (typeof TalkBust !== 'undefined') {
  const h0 = TalkBust.has, g0 = TalkBust.get; let c = null; TalkBust.has = function (k) { return (k === 'smuggler' && !!ART.smuggler) || h0.apply(this, arguments); };
  TalkBust.get = function (k) {
    if (k !== 'smuggler' || h0.call(this, k)) return g0.apply(this, arguments); if (c) return c; const st = Portraits.of({ kind: 'smuggler' }), f = ART.smuggler.face; if (!st || !st.c) return null;
    const w = 34, h = 46, z = 4, C = document.createElement('canvas'), q = C.getContext('2d'); C.width = w * z; C.height = h * z; q.imageSmoothingEnabled = false; q.drawImage(st.c, Math.round(f.x - st.ox - w / 2) + 2, Math.round(f.y - st.oy - h * 0.3), w, h, 0, 0, w * z, h * z); return (c = C);
  };
}
// ---------------------------------------------------------------- on the map, once she's been fought: lamps along the dark, a gap in them, and a lantern shining black
a5Secret('darklantern', { kind: 'smuggler', acts: [SMG_ACT], row: 5, name: 'THE SMUGGLER', tag: 'THE GAP', col: '#b890ff', her: true }, P => {
  const V = '#6c38ac', L = '#b080f0', W = '#e4ccff'; P.box(0, 3, 26, 17, '#0a0718'); P.box(0, 2, 26, 1, '#1c1440'); for (const x of [1, 4, 6, 20, 23, 25]) { P.px(x, 8, '#fff0c0'); P.px(x, 9, '#ffb050'); P.px(x, 11, '#a8583c'); P.px(x, 13, '#5c3440'); }
  for (let i = 0; i < 9; i++) { P.box(11 - i, 11 + Math.round(i * 0.55), 1, 1, i % 3 ? V : L); P.box(15 + i, 11 + Math.round(i * 0.55), 1, 1, i % 3 ? V : L); P.box(12 - i, 12 + Math.round(i * 0.55), 3 + 2 * i, 5, '#020104'); } P.box(3, 17, 20, 3, '#020104');
  P.box(12, 1, 2, 2, L); P.box(10, 3, 6, 1, W); P.box(9, 4, 8, 1, V); P.box(10, 5, 6, 7, '#050308'); P.box(9, 5, 1, 7, L); P.box(16, 5, 1, 7, L); P.box(12, 6, 2, 5, '#ffffff'); P.box(12, 7, 2, 3, '#c8a8ff'); P.box(9, 12, 8, 1, W); P.line(5, 18, 20, 18, V, 1);
});
