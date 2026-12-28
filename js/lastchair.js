'use strict';
// THE KITCHEN CHAIR, on the road (docs/plan/81-area-6-enemies.md section 7.2, docs/plan/78-area-6.md; 2026-12-26). The secret boss of area 6's second act: the Champion.
// An old lady in a nightgown, resting her eyes on a kitchen chair at the bottom of the dunes, next to a sword that's taller than Ash.
//   FIGHT HER        the fight, on the beach, any time of day she likes.
//   LET HER REST     free. She doesn't take it well.
// Bank.story.lastchair = { how, won, lost, left }. The fight: js/foes/champion*.js. Her scene, her sword and her songs come later (her stop is a talk for now).
// Behind an ordinary event stop until she's been fought once, then on the map under her own icon (js/secretbosses.js).

const LCH_ACT = 17, LCH_SCALE = { hp: 1, str: 1.3 };          // (from tools/seabal.js: somebody who blocks 60% wins about half of them, in five minutes)
const lchPast = () => a5Past('lastchair'), lchName = () => (secFaced('lastchair') ? 'THE CHAMPION' : 'THE OLD LADY');
{
  const D = (text, o) => Object.assign({ who: 'champion', name: lchName(), mood: 'neutral', text }, o || {}), F = (who, mood, text, o) => Object.assign({ who, mood, text }, o || {});
  const won = {
    fx: s => a5Spoils(s, 'lastchair', 'THE CHAMPION DEFEATED', []),
    get after() {
      if ((lchPast().won || 0) > 1) return [F('hero', 'half', 'Same time tomorrow?'), D('If I live that long.', { mood: 'laugh' })];
      return [D("Four hundred fights, and that's the one I'm telling people about.", { mood: 'laugh' }), F('duelist', 'neutral', 'Which part?'), D('The part where I nearly had you.'),
        { say: 'She gets up, brushes the sand off her nightgown and starts up the dune.' }, F('hero', 'surprised', 'Your sword!'), D('Leave it! It was always too heavy.')];
    },
    gain: s => { const h = (s.a5Got || { h: 1 }).h; return `+${h} Heartstone${h > 1 ? 's' : ''}`; },
  };
  const lost = {
    fx: () => a5Keep('lastchair', 'lost'),
    get after() { return (lchPast().lost || 0) < 2 ? [D('Is that it?'), F('hero', 'hurt', 'Give us a minute.'), D("Take a year. I've got nowhere to be.")] : [D('Better. You watched my feet this time.'), F('hero', 'deadpan', "Didn't help."), D("No. I'm very good.")]; },
    gain: 'Nothing gained. Everyone is left badly hurt',
  };
  ROAD_EVENTS.lastchair = {
    title: 'THE KITCHEN CHAIR', act: LCH_ACT, when: s => RE.all5(s) && !!ART.champion && makeRng((s.seed * 5039 + 17) >>> 0)() < 0.65,
    get talk() {
      const P = lchPast(); if (P.won) return [D('...and then the one in the scarf picks up a boat.'), F('hero', 'surprised', "I didn't pick up a boat."), D('You do when I tell it. Again?', { mood: 'laugh' })];
      if (P.lost) return [D('You came back.'), F('hero', 'neutral', 'We practiced.'), D('Show me, then.')];
      if (P.left) return [D('Changed your minds?'), F('mage', 'flustered', "We're still thinking."), D('Think sitting down. Not on the chair.')];
      return [F('mage', 'surprised', 'Is she asleep?'), F('hero', 'neutral', 'With a sword that size?', { friends: { mage: 'look' }, cueWord: 'sword' }), D("I'm resting my eyes. Are any of you any good?", { friends: { mage: 'recoil' }, cueWord: 'eyes' }), F('duelist', 'cold', 'Yes.'), D("Good. I won four hundred fights, and then I died in my sleep. I'm not finishing on that.")];
    },
    choices: [
      { label: 'Fight her', go: 'fight', sub: A5_HARD, get after() { return lchPast().won || lchPast().lost ? [] : [F('healer', 'worried', 'Ash, she has to be ninety.'), D('Ninety-one.')]; }, fight: { name: 'The Champion', kinds: ['champion'], kind: 'elite', field: 'lastbeach', scale: LCH_SCALE }, won, lost },
      { label: 'Let her rest', go: 'leave', sub: 'Nothing gained, nothing lost', fx: () => { if (!lchPast().won && !lchPast().lost) a5Keep('lastchair', 'left'); }, get after() { return [D('Hey! Where are you going? I got out of bed for this!', { mood: 'surprised' }), F('hero', 'neutral', 'Keep walking.')]; }, gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[LCH_ACT] = DEST_EXTRA[LCH_ACT] || []).push('champion');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.lastchair = ['heartstone']; ROAD_BOSS.lastchair = true; }
}
// her face in the talk: herself, from the stage, close to
if (typeof TalkBust !== 'undefined') {
  const h0 = TalkBust.has, g0 = TalkBust.get; let c = null; TalkBust.has = function (k) { return (k === 'champion' && !!ART.champion) || h0.apply(this, arguments); };
  TalkBust.get = function (k) {
    if (k !== 'champion' || h0.call(this, k)) return g0.apply(this, arguments); if (c) return c; const st = Portraits.of({ kind: 'champion' }), f = ART.champion.face; if (!st || !st.c) return null;
    const w = 34, h = 46, z = 4, C = document.createElement('canvas'), q = C.getContext('2d'); C.width = w * z; C.height = h * z; q.imageSmoothingEnabled = false; q.drawImage(st.c, Math.round(f.x - st.ox - w / 2) + 5, Math.round(f.y - st.oy - h * 0.4), w, h, 0, 0, w * z, h * z); return (c = C);
  };
}
// ---------------------------------------------------------------- on the map, once she's been fought: the chair, and the sword leaning on it
a5Secret('lastchair', { kind: 'champion', acts: [LCH_ACT], row: 3, name: 'THE CHAMPION', tag: 'CHAMPION', col: '#f0d8a0', her: true }, P => {
  const K = '#2a1810', W = '#c08044', L = '#f0c080', D = '#7c4c28';
  for (const [x, y0] of [[8, 2], [17, 2]]) { P.box(x - 1, y0, 3, 18, K); P.box(x, y0 + 1, 1, 16, L); } for (const y of [3, 7]) { P.box(9, y - 1, 8, 4, K); P.box(9, y, 8, 2, W); P.box(9, y, 8, 1, L); }
  P.box(6, 11, 14, 4, K); P.box(7, 12, 12, 2, W); P.box(7, 12, 12, 1, L); for (const x of [7, 18]) { P.box(x - 1, 14, 3, 6, K); P.box(x, 14, 1, 5, W); } P.box(8, 16, 10, 1, D);
  P.line(1, 18.5, 5.4, 5, '#1c1830', 4.4); P.line(1.3, 18, 5.4, 5, '#c0bcd8', 2.4); P.line(1, 17.6, 5, 5, '#ffffff', 1); P.line(2.4, 4, 9, 6, '#4a2c08', 3.2); P.line(2.8, 4, 8.6, 5.8, '#f0b850', 1.5); P.line(6, 3.6, 6.9, 0.6, '#3a1c10', 3); P.line(6, 3.6, 6.8, 0.8, '#a06038', 1.3); P.px(7, 0, '#ffe8a0');
});
