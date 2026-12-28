'use strict';
// THE CELLAR, on the road (docs/plan/76-area-5.md section 8, docs/plan/77-area-5-enemies.md section 6.3; 2026-12-24). An optional boss of area 5's last act: the Lodger.
// She came to the lighthouse for a weekend, nine years ago. The floor of the cellar is a chess board, and her set is made of driftwood and whalebone. (2026-12-25: a throne, not a sofa, and she's colder.)
//   PLAY HER          the fight.
//   ASK FOR A LESSON  no fight. For the next three fights, everyone's first turn comes sooner.
//   GO BACK UP        free. She counts it as a draw.
// If Sophie answered the last bottle in area 4 (Bank.story.a4Chess), the Lodger has seen the move, and her pawn is there at the end of the fight (js/foes/lodger*.js).
// Bank.story.lodger = { how, won, lost, taught, drawn }. The place: FIELDS.cellar5 (js/fields-a5secret.js). The road part of it: js/weatherhouse.js.

const CLR_ACT = 15, CLR_LESSON = 3, CLR_SOON = 0.35;
a5Road('lodger', {
  FIELD: 'cellar5', OTHERS: ['sister', 'lodger'], FROM: 'stand', FIRST: 3.2, FOCUS: 330, Z: 1.55, LOW: 20, SONG: 'event', WAITS: { which: 0.2, rain: 0.8 },
  AT: { hero: [286, 286], sister: [330, 262], mage: [236, 306], duelist: [208, 258], archer: [176, 282], healer: [140, 302], lodger: [500, 230] },
  mode() { const P = a5Past('lodger'); return P.won ? 'won' : P.lost ? 'lost' : P.how ? 'met' : 'first'; },
  start(s, then) { this.M = this.mode(); this.CH = !!(Bank.story && Bank.story.a4Chess); a5RoadBase.start.call(this, s, then); },
  say(h, one) {
    const t = one('mage', 'healer', 'archer', 'duelist') || 'sister', q = one('archer', 'healer', 'duelist', 'mage') || 'sister', n = a5Past('lodger').won || 0;
    if (this.M === 'won') return a5Say(add => {
      add('good', 'lodger', 'x', 'Good. Shut the door, there\'s a draft.');
      add('few', q, 'neutral', n < 3 ? 'You\'re a castle short.' : 'Where are all your pieces?');
      add('off', 'lodger', 'x', n < 3 ? 'I took it off. You need the help.' : 'I\'ve taken a few more off. It\'s only polite.');
      add('up', 'sister', 'x', 'Don\'t you ever go up?', { pre: 0.3 });
      add('st', 'lodger', 'x', 'When I\'ve finished.');
    });
    if (this.M === 'lost') return a5Say(add => {
      add('ah', 'lodger', 'x', 'Ah. The one who moved his king forward.');
      add('did', 'hero', 'embarrassed', 'It looked lonely.');
      add('dots', 'lodger', 'x', '...', { pre: 0.5 });
      add('aga', 'lodger', 'x', 'I\'ve put the board back. White or black? You can be white. You\'ll want it.');
    });
    if (this.M === 'met') return a5Say(add => {
      add('bk', 'lodger', 'x', 'You\'re back. Are you going to play, or only look?');
      add('hv', 'hero', 'neutral', 'We had some stairs to do.');
    });
    return a5Say(add => {
      add('noise', 'lodger', 'x', 'Shut the door, please. There\'s a draft.');
      add('isnt', t, 'surprised', 'Somebody\'s down here.');
      add('no', 'lodger', 'x', 'I came for a weekend. I was told it was quiet.', { pre: 0.4 });
      add('who', 'hero', 'neutral', 'When was that?');
      add('lod', 'lodger', 'x', 'Nine years ago.', { friends: { hero: 'look', mage: 'look' }, cueWord: "years" });
      add('which', 'sister', 'x', 'And nobody\'s ever come down?');
      add('rain', 'lodger', 'x', 'Lots of people have come down.');
      if (this.CH && h('mage')) {
        add('bot', 'lodger', 'x', 'One of you answered his bottle. I saw the move.', { pre: 0.5 });
        add('me', 'mage', 'happy', 'That was me! Was it good?');
        add('aw', 'lodger', 'x', "No. He can mate you in one.");
        add('oh', 'mage', 'embarrassed', 'Oh.', { pre: 0.3 });
        add('mv', 'lodger', 'x', 'Still, nobody else even tried to answer him.', { pre: 0.5 });
      }
      add('do', 'lodger', 'x', 'Do any of you play?', { pre: 0.4 });
      if (h('duelist')) { add('nev', 'duelist', 'smirk', 'I\'ve never lost.', { friends: { archer: 'tilt' } }); add('kn', one('archer', 'mage', 'healer') || 'hero', 'neutral', "Ask him what happened to the board the last time he was losing."); }
      add('hor', 'hero', 'neutral', "I can play a bit. My sister taught me how the horses go.");
      add('dn', 'lodger', 'x', 'Good. So do they.', { pre: 0.7 });
      add('one', 'lodger', 'x', 'I\'d like one good game. Nobody\'s managed it yet.');
    });
  },
  CHOICES() { return [{ label: 'Play her', sub: A5_HARD, go: 'fight' }, { label: 'Ask for a lesson', sub: `For the next ${CLR_LESSON} fights, everyone's first turn comes sooner`, go: 'lesson' }, { label: 'Go back up', sub: 'Nothing gained, nothing lost', go: 'leave' }]; },
  more(go, h, one) {
    const t = one('mage', 'healer', 'archer', 'duelist') || 'sister';
    if (go === 'fight') return a5Say(add => { add('f1', 'hero', 'determined', 'Okay. Where do we stand?'); add('f2', 'lodger', 'x', 'You\'re standing on it.', { friends: { hero: 'bow' }, pre: 0.3 }); });
    if (go === 'lesson') return a5Say(add => { add('s1', 'lodger', 'x', 'All right. Sit down. This one\'s the horse.'); add('s2', t, 'neutral', 'We know that one\'s the horse.'); add('s3', 'lodger', 'x', 'You\'re further along than I thought.', { friends: { archer: 'tilt' }, pre: 0.4 }); });
    return a5Say(add => { add('l1', 'hero', 'neutral', 'We should probably get on.'); add('l2', 'lodger', 'x', 'That\'s a draw, then. I\'ll write it down.', { friends: { hero: 'look' }, pre: 0.5 }); });
  },
  ways() {
    const w = {}, L = ['hero', 'sister', 'duelist', 'archer', 'mage', 'healer']; L.forEach((k, i) => { const p = this.AT[k], d = 0.4 + i * 0.32; w[k] = [[0, -70 - i * 26, 262 + (i % 3) * 14], [d, -70 - i * 26, 262 + (i % 3) * 14], [d + 3.0 + 0.1 * i, p[0], p[1]]]; });
    const l = this.sAt('l1', 1.0); if (isFinite(l)) L.forEach((k, i) => { const p = this.AT[k]; w[k].push([l + i * 0.15, p[0], p[1]], [l + i * 0.15 + 4, -80, p[1]]); }); return w;
  },
  face(k, t) { return k === 'lodger' ? -1 : 1; },
  acts() { const f = this.sAt('f2', -0.1); return { lodger: [[0, 'lie', 0], [this.sAt('lod', 0.1), 'lieTalk', 0.4], [this.sAt('rain'), 'lie', 0.5], [this.sAt('do', 0.1), 'lieTalk', 0.4], [this.sAt('dn', -0.3), 'lieUp', 0.35], [f, 'lieUp', 0.3]] }; },
  shots() { return [[0, 300, 180, 1.0], [1.55, 330, 190, 1.15], [this.sAt('noise', -0.4), 470, 192, 1.6], [this.sAt('isnt', -0.3), 360, 206, 1.4], [this.sAt('no', -0.3), 440, 192, 1.6], [this.sAt('which', -0.3), 420, 198, 1.5], [this.sAt('rain', -0.2), 480, 184, 2.0], [this.sAt('bot', -0.5), 380, 204, 1.4], [this.sAt('aw', -0.3), 440, 192, 1.6], [this.sAt('nev', -0.4), 250, 218, 1.7], [this.sAt('dn', -0.4), 470, 184, 2.0], [this.choiceAt(), 330, 186, 1.2], [this.sAt('f1', -0.2), 330, 220, 1.5], [this.sAt('l1', 1.0), 260, 214, 1.35], [this.sAt('l2', -0.4), 450, 190, 1.7]]; },
  // one more mark on the wall
  under(q, t) { const u = t - this.sAt('l2', 0.9); if (u > 0) { q.fillStyle = '#e8f4e8'; for (let i = 0; i < Math.min(9, u * 14); i++) q.fillRect(446, 176 + i, 1, 1); for (let i = 0; i < clamp((u - 0.8) * 14, 0, 9); i++) q.fillRect(449, 176 + i, 1, 1); } },
  cuesOf() { return [['ck', this.sAt('l2', 0.9), 'a5Scratch']].filter(c => typeof SOUNDS === 'undefined' || SOUNDS[c[2]]); },
});
A5_AFTER_AT.lodger = 'cellar5';
// the lesson, for as long as it lasts
if (typeof Run !== 'undefined') { const dr = Run.dress; Run.dress = function (def) { const r = dr.apply(this, arguments), s = this.s; if (s && s.clrLesson > 0) { for (const h of (def.heroes || []).concat(def.bench || [])) { h.mods = h.mods || {}; modAdd(h.mods, 'firstSoon', CLR_SOON); } s.clrLesson--; } return r; }; }
{
  const D = text => ({ name: 'THE LODGER', text });
  const won = {
    fx: s => a5Spoils(s, 'lodger', 'THE LODGER DEFEATED', ['chequerCoat']),
    get after() {
      const n = a5Past('lodger').won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'She\'s lying on her back in the middle of the board with her hair all over two squares.' }, { who: 'healer', mood: 'worried', text: 'Are you hurt?' }, D('I lost.'), { who: 'healer', mood: 'worried', text: 'I know. Are you...' }, D('I haven\'t lost since I was eleven. I\'d forgotten what it\'s like. It\'s wonderful.'), D('It\'s mate in one, you know. Upstairs. For either of them. It has been for nine years.'), { who: 'archer', mood: 'surprised', text: 'Haven\'t you told him?' }, D('Then he\'d have to stop playing.'));
      else L.push(D('You did that on purpose. With the horse.'), { who: 'hero', mood: 'neutral', text: '...Yes.' }, { who: 'mage', mood: 'half', text: 'He didn\'t.' });
      if (g) L.push(D('Take the coat. I\'ve got another one just like it.')); L.push(D('Again?')); return L;
    }, gain: s => a5GainText(s, 'her three boons'),
  };
  const lost = { fx: () => a5Keep('lodger', 'lost'), get after() { const n = a5Past('lodger').lost || 0; return n < 2 ? [D('Don\'t get up. You were all right in the middle.'), { who: 'duelist', mood: 'tired', text: 'Which part was the middle?' }, D('When you were all standing up.')] : [D('Better. That was nearly eleven minutes.'), { who: 'hero', mood: 'tired', text: 'What\'s the record?' }, D('Eleven minutes.')]; }, gain: 'Nothing gained. Everyone is left badly hurt' };
  ROAD_EVENTS.lodger = {
    title: 'THE CELLAR', act: CLR_ACT, scene: 'lodger', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.lodger && makeRng((s.seed * 4801 + 23) >>> 0)() < 0.65,
    choices: [
      { label: 'Play her', go: 'fight', fight: { name: 'The Lodger', kinds: ['lodger'], kind: 'elite', field: 'cellar5' }, won, lost },
      { label: 'Ask for a lesson', go: 'lesson', fx: s => { s.clrLesson = CLR_LESSON; if (!a5Past('lodger').won) a5Keep('lodger', 'taught'); }, after: [], gain: `For the next ${CLR_LESSON} fights, everyone's first turn comes sooner` },
      { label: 'Go back up', go: 'leave', fx: () => { if (!a5Past('lodger').won) a5Keep('lodger', 'drawn'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[CLR_ACT] = DEST_EXTRA[CLR_ACT] || []).push('lodger');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.lodger = ['relic_chequerCoat', 'heartstone']; ROAD_BOSS.lodger = true; }
}
a5Secret('lodger', { kind: 'lodger', acts: [CLR_ACT], row: 3, name: 'THE LODGER', tag: 'LODGER', col: '#58d8a0', her: true }, P => {
  // a chess piece in her colors: a queen with a pawn for a hairpin
  P.box(3, 15, 14, 4, '#0c1c20'); P.box(4, 16, 12, 2, '#e8dcb8'); P.box(4, 16, 4, 2, '#fffbe8'); P.box(5, 13, 10, 3, '#0c1c20'); P.box(6, 13, 8, 2, '#1c8c60'); for (let y = 6; y < 13; y++) { const w = 2 + Math.round((y - 6) * 0.35); P.box(10 - w - 1, y, w * 2 + 2, 1, '#0c1c20'); for (let x = -w; x < w; x++) P.px(10 + x, y, ((x + 20 >> 1) + (y >> 1)) & 1 ? '#e8dcb8' : '#1c8c60'); }
  P.line(3, 2, 5, 7, '#0c1c20', 3); P.line(17, 2, 15, 7, '#0c1c20', 3); P.line(10, 1, 10, 7, '#0c1c20', 3); P.box(4, 5, 12, 3, '#0c1c20'); P.line(3, 2, 6, 7, '#f0c04c', 1.3); P.line(17, 2, 14, 7, '#f0c04c', 1.3); P.line(10, 1, 10, 7, '#f0c04c', 1.3); P.box(5, 6, 10, 1, '#f0c04c'); P.disc(3, 2, 1.3, '#ff8a48'); P.disc(10, 1.4, 1.4, '#ff8a48'); P.disc(17, 2, 1.3, '#ff8a48');
});
