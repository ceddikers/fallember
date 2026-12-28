'use strict';
// FIVE O'CLOCK, on the road (docs/plan/83-area-6-again.md section 6, docs/plan/85-area-6-build.md section 10; 2026-12-28). A secret boss of area 6's first act: Gunnar.
// There's a hole in the sea, with a man at the bottom of it, hitting the water. A wave took his boat with his boy in it, nine years ago.
//   CLIMB DOWN TO HIM   the fight, on the bottom of the sea.
//   ROW AROUND IT       free.
// Bank.story.fiveoclock = { how, won, lost, left }. The fight: js/foes/gunnar*.js, the place: js/fields-gunnar.js. His scene, his gear and his songs come later (this stop is a talk for now).
// He doesn't tell anybody his name here: they read that off a toy boat, after Hester (a6Still, js/area6-lines.js). Behind an ordinary event stop until he's been fought once, then on the map under his own icon (js/secretbosses.js).

const GNR_ACT = 16, GNR_SCALE = { hp: 1, str: 1.4 };
const gnrPast = () => a5Past('fiveoclock'), gnrName = () => (secFaced('fiveoclock') ? 'GUNNAR' : 'THE MAN DOWN THERE');
{
  const D = (text, o) => Object.assign({ who: 'gunnar', name: gnrName(), mood: 'neutral', text }, o || {}), F = (who, mood, text, o) => Object.assign({ who, mood, text }, o || {});
  const won = {
    fx: s => { a5Spoils(s, 'fiveoclock', 'GUNNAR DEFEATED', ['gunnarWraps']); RE.keep(s, 'kSmallBoat'); },
    get after() {
      if ((gnrPast().won || 0) > 1) return [F('healer', 'worried', 'How are your hands?'), D('They hurt.'), F('healer', 'surprised', "They didn't before?"), D('No.')];
      return [{ say: "He sits down in the water. It only comes up to his ankles. His hands won't close." }, F('archer', 'neutral', 'Give me that one.'), { say: 'Tess unwinds the cloth and washes his hand. He lets her.' }, D("It's stopped."), F('archer', 'worried', 'Yes. Now the other one.', { friends: { healer: 'look' }, cueWord: 'other' }), { say: "He's asleep before she's finished." }];
    },
    gain: s => a5GainText(s, '').replace(/  ·  one of $/, '') + '  ·  The Small Boat',
  };
  const lost = {
    fx: () => a5Keep('fiveoclock', 'lost'),
    get after() { return (gnrPast().lost || 0) < 2 ? [D("Go back up. It's coming in."), F('hero', 'hurt', 'So come with us!'), D('Not without him.')] : [D("You'll drown down here."), F('hero', 'hurt', 'So will you.'), D('Go on. Up.')]; },
    gain: 'Nothing gained. Everyone is left badly hurt',
  };
  ROAD_EVENTS.fiveoclock = {
    title: "FIVE O'CLOCK", act: GNR_ACT, when: s => RE.all5(s) && !!ART.gunnar && makeRng((s.seed * 5051 + 29) >>> 0)() < 0.65,
    get talk() {
      const P = gnrPast(); if (P.won) return [F('mage', 'worried', 'The hole in the sea is back.'), F('hero', 'neutral', 'I thought he was asleep.'), D('I was. Then I heard it.')];
      if (P.lost) return [F('mage', 'worried', "He's still down there."), F('hero', 'determined', 'Then we go and get him.')];
      if (P.left) return [F('mage', 'worried', "He hasn't stopped."), F('hero', 'neutral', 'I know. I can hear it too.')];
      return [F('mage', 'surprised', "Stop the boat! There's a hole in the sea!", { friends: { hero: 'recoil' }, cueWord: 'boat' }), F('hero', 'neutral', "There's somebody at the bottom."), F('archer', 'worried', "He's holding it open. Every time it starts to close, he hits it.", { friends: { mage: 'look' }, cueWord: 'hits' }), F('mage', 'worried', 'What happens when he gets tired?')];
    },
    choices: [
      { label: 'Climb down to him', go: 'fight', sub: A5_HARD, get after() { return gnrPast().won || gnrPast().lost ? [F('hero', 'neutral', 'Come up with us. Please.'), D('Get out of the way.')] : [F('hero', 'neutral', "You've got to come up! It's closing!"), D("It's got my boy."), F('healer', 'worried', 'How long has he been under?'), D('Get out of the way.')]; }, fight: { name: 'Gunnar', kinds: ['gunnar'], kind: 'elite', field: 'gnrsea', scale: GNR_SCALE }, won, lost },
      { label: 'Row around it', go: 'leave', sub: 'Nothing gained, nothing lost', fx: () => { if (!gnrPast().won && !gnrPast().lost) a5Keep('fiveoclock', 'left'); }, get after() { return [F('duelist', 'neutral', 'If he hit it a bit further to the left, we could walk the rest of the way.'), F('hero', 'deadpan', 'Row, Simon.')]; }, gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[GNR_ACT] = DEST_EXTRA[GNR_ACT] || []).push('gunnar');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.fiveoclock = ['relic_gunnarWraps', 'heartstone']; ROAD_BOSS.fiveoclock = true; }
}
// his face in the talk: himself, from the stage, close to
if (typeof TalkBust !== 'undefined') {
  const h0 = TalkBust.has, g0 = TalkBust.get; let c = null; TalkBust.has = function (k) { return (k === 'gunnar' && !!ART.gunnar) || h0.apply(this, arguments); };
  TalkBust.get = function (k) {
    if (k !== 'gunnar' || h0.call(this, k)) return g0.apply(this, arguments); if (c) return c; const st = Portraits.of({ kind: 'gunnar' }), f = ART.gunnar.face; if (!st || !st.c) return null;
    const w = 34, h = 46, z = 4, C = document.createElement('canvas'), q = C.getContext('2d'); C.width = w * z; C.height = h * z; q.imageSmoothingEnabled = false; q.drawImage(st.c, Math.round(f.x - st.ox - w / 2) + 2, Math.round(f.y - st.oy - h * 0.3), w, h, 0, 0, w * z, h * z); return (c = C);
  };
}
// ---------------------------------------------------------------- on the map, once he's been fought: a wall of green water with a hole in it, and the sun coming up on the other side
a5Secret('fiveoclock', { kind: 'gunnar', acts: [GNR_ACT], row: 3, name: 'GUNNAR', tag: "FIVE O'CLOCK", col: '#90d8b4', her: false }, P => {
  const K = '#062028', D = '#0c4450', M = '#1c7070', L = '#40a894', W = '#a0e4c4'; for (let x = 0; x < 26; x++) { const t = 1 + Math.round(1.4 * Math.sin(x * 0.8)), h = 20 - t; P.box(x, t, 1, h, x % 5 === 1 ? M : x % 5 === 3 ? K : D); P.box(x, t, 1, 2, x % 3 ? W : '#ffffff'); P.box(x, 19 + (x % 2), 1, 1, L); }
  for (let j = -7; j <= 7; j++) { const w = Math.round(Math.sqrt(49 - j * j) * 1.15); if (!w) continue; P.box(13 - w - 1, 11 + j, w * 2 + 2, 1, W); P.box(13 - w, 11 + j, w * 2, 1, j < -3 ? '#5c4c84' : j < 0 ? '#b0647c' : j < 3 ? '#f0a070' : '#241c2c'); }
  P.box(11, 9, 5, 3, '#ffe8a8'); P.box(12, 8, 3, 1, '#ffffff'); P.box(12, 12, 3, 5, '#14101c'); P.box(12, 10, 2, 2, '#14101c'); P.line(14, 13, 17, 10, '#14101c', 1.6); P.px(18, 9, '#ffffff');
});
