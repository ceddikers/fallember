'use strict';
// THE MODEL MAKER'S SHOP, on the road (docs/plan/76-area-5.md section 8, docs/plan/77-area-5-enemies.md section 6.2; 2026-12-24). An optional boss of area 5's second act.
// A shop full of ships in bottles, and they aren't models. She found them out there with their lamps going out and nobody coming, so she put them somewhere safe. One has their boat's name on it.
//   PICK UP THE ONE WITH YOUR NAME ON IT    the fight: half of it in the shop, half of it inside the bottle.
//   ASK HER TO MEND SOMETHING               gold, and two worn pieces are tempered for the run.
//   TIPTOE OUT                              free. Somebody sneezes.
// Bank.story.modeller = { how, won, lost, mended, left }. The fight: js/foes/modeller*.js. The place: FIELDS.modelshop and FIELDS.inbottle (js/fields-a5secret.js). The road part of it: js/weatherhouse.js.

const MSP_ACT = 14, MSP_COST = 70;
// a bottle in somebody's hand, with a very small boat in it
function mspBottle(q, x, y, t, o = {}) {
  const L = 34, r = 10, px = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x + a), Math.round(y + b), w, h); }; q.save(); if (o.rot) { q.translate(Math.round(x), Math.round(y)); q.rotate(o.rot); q.translate(-Math.round(x), -Math.round(y)); }
  px(-L / 2, -r + 2, 24, r * 2 - 4, '#0c2c30'); px(-L / 2 + 2, -r, 20, r * 2, '#0c2c30'); px(-L / 2 + 1, -r + 3, 23, r * 2 - 6, '#1c5c54'); px(-L / 2 + 3, -r + 1, 18, r * 2 - 2, '#1c5c54'); px(7, -5, 4, 10, '#0c2c30'); px(6, -4, 4, 8, '#2c7c68'); px(10, -3, 8, 7, '#0c2c30'); px(10, -2, 8, 5, '#3c9c80'); px(18, -3, 5, 7, '#5c3820'); px(18, -2, 4, 5, '#c89058');
  px(-L / 2 + 2, 3, 21, 5, '#1c5c80'); px(-L / 2 + 2, 3, 21, 1, '#c8f0f0'); const b = Math.sin(t * 2) > 0 ? 0 : 1; px(-14, 0 + b, 15, 3, '#5c3024'); px(-14, 0 + b, 15, 1, '#c8844c'); px(-13, 3 + b, 12, 1, '#3c2028'); px(-7, -7 + b, 1, 7, '#6c4430'); px(-12, -6 + b, 5, 2, '#f0e4c8'); px(-6, -6 + b, 5, 5, '#fff8e4'); px(0, -2 + b, 2, 2, '#fff4b0'); px(0, -3 + b, 1, 1, '#ffb04c');
  px(-L / 2 + 4, -r + 2, 12, 1, '#e8fff4'); px(-L / 2 + 2, -r + 4, 1, 5, '#a8f0d0'); q.restore();
}
a5Road('modeller', {
  FIELD: 'modelshop', OTHERS: ['sister', 'modeller'], FROM: 'walk', FIRST: 3.0, FOCUS: 350, Z: 1.6, LOW: 28, SONG: 'event', WAITS: { shh: 0.2, name: 0.8 },
  AT: { hero: [282, 290], sister: [322, 266], mage: [230, 306], duelist: [204, 262], archer: [172, 284], healer: [140, 302], modeller: [476, 266] },
  mode() { const P = a5Past('modeller'); return P.won ? 'won' : P.lost ? 'lost' : P.how ? 'met' : 'first'; },
  start(s, then) { this.M = this.mode(); a5RoadBase.start.call(this, s, then); },
  say(h, one) {
    const t = one('mage', 'healer', 'archer', 'duelist') || 'sister', q = one('archer', 'healer', 'duelist') || 'hero';
    if (this.M === 'won') return a5Say(add => {
      add('dr', 'modeller', 'x', 'Mind the draft. I haven\'t got a wall there any more.');
      add('kept', 'sister', 'x', 'You\'ve still got some!');
      add('these', 'modeller', 'x', 'These ones are only models. I made them. It\'s much harder.', { pre: 0.3 });
      add('has', t, 'neutral', 'This one\'s got a door in the cork.');
      add('door', 'modeller', 'x', 'Yes. I thought that would be better.');
      add('mast', 'modeller', 'x', 'I don\'t suppose you\'d get in and shake it about a bit? I want to see if the masts stay up.', { pre: 0.4 });
    });
    if (this.M === 'lost') return a5Say(add => {
      add('oh', 'modeller', 'x', 'Oh, thank goodness. You got out in the night and I didn\'t know where you were.');
      add('got', 'hero', 'neutral', 'We\'re fine.');
      add('col', 'modeller', 'x', 'You\'ve got a cough.', { pre: 0.3 });
      add('no', one('duelist', 'mage', 'healer', 'archer') || 'hero', 'surprised', 'That was a sneeze!');
      add('new', 'modeller', 'x', 'I\'ve made you a bigger one. It\'s got a little stove in it.', { pre: 0.5 });
      add('dots', q, 'half', '...It is quite a nice stove.', { pre: 0.6 });
    });
    if (this.M === 'met') return a5Say(add => {
      add('bk', 'modeller', 'x', 'You came back. I kept it for you.');
      add('kp', t, 'worried', 'It\'s still got our name on it.');
      add('sm', 'modeller', 'x', 'Well, it\'s yours. Nobody else would fit.', { pre: 0.3 });
    });
    return a5Say(add => {
      add('hel', t, 'neutral', 'Hello? Is anybody he...');
      add('shh', 'modeller', 'x', 'Shh.', { friends: { mage: 'duck' } });
      add('rig', 'modeller', 'x', 'Sorry. It\'s only that a loud voice can bring a mast down.');
      add('lamp', 'sister', 'x', "Come down here and look! Even the little one's got a lamp on.", { pre: 0.5 });
      add('who', q, 'neutral', 'Who lights them all?');
      add('do', 'modeller', 'x', 'They do.', { friends: { archer: 'lean' }, hold: 0.6 });
      add('fnd', 'modeller', 'x', 'They were out there with their oil running down, and nobody was coming. I couldn\'t mend the lighthouse. I\'m good with small things.', { friends: { archer: 'look' } });
      add('name', 'hero', 'surprised', 'This one says {boat} on it.');
      add('saw', 'modeller', 'x', 'I saw you go past on Tuesday. All those people, and one lamp, and you\'ve got a stove on a wooden deck.');
      add('wor', 'modeller', 'x', 'I haven\'t slept.', { friends: { healer: 'bow' }, cueWord: "slept", pre: 0.3 });
      add('ok', 'hero', 'worried', "We take turns watching it. I promise. Nobody goes to bed till the fire's out.");
      add('too', 'modeller', 'x', 'They all say that, dear. Hold it up to the light, if you like. There\'s plenty of room in there.', { friends: { hero: 'tilt' }, pre: 0.5 });
    });
  },
  CHOICES() { return [{ label: this.M === 'won' ? 'Get in and shake it about' : 'Pick up the one with your name on it', sub: A5_HARD, go: 'fight' }, { label: 'Ask her to mend something', sub: `-${MSP_COST} gold. Two pieces of equipment are tempered +1 for this run`, go: 'mend', need: q => q.gold >= MSP_COST }, { label: 'Tiptoe out', sub: 'Nothing gained, nothing lost', go: 'leave' }]; },
  more(go, h, one) {
    const d = one('duelist', 'mage', 'healer', 'archer') || 'sister';
    if (go === 'fight') return this.M === 'won' ? a5Say(add => { add('w1', 'modeller', 'x', 'Knock on the glass when you\'ve had enough. I will hear you.'); }) : a5Say(add => { add('f1', 'hero', 'determined', 'I\'m going to open it.'); add('f2', 'modeller', 'x', 'Oh, please don\'t.', { friends: { hero: 'bow', mage: 'look' }, cueWord: "please", pre: 0.4 }); });
    if (go === 'mend') return a5Say(add => { add('m1', 'modeller', 'x', 'Who did this? With what, a spoon?'); add('m2', 'hero', 'embarrassed', '...It was a good spoon.', { friends: { mage: 'soft' }, pre: 0.3 }); });
    return a5Say(add => { add('l1', d, 'worried', 'Ah... ah...', { pre: 1.5 }); add('l2', one('archer', 'healer', 'mage') && one('archer', 'healer', 'mage') !== d ? one('archer', 'healer', 'mage') : 'hero', 'angry', 'Don\'t you dare.'); add('l3', d, 'surprised', 'CHOO!', { friends: { hero: 'recoil' }, pre: 0.9 }); add('l4', 'modeller', 'x', 'Bless you.', { pre: 1.2 }); });
  },
  ways() {
    const w = { sister: [[this.sAt('lamp', -2.2), 322, 266], [this.sAt('lamp', -0.4), 372, 246], [this.sAt('name', 0.3), 372, 246], [this.sAt('name', 1.7), 341, 268]], modeller: [[this.sAt('fnd', -0.2), 476, 266], [this.sAt('fnd', 1.6), 432, 258], [this.sAt('name', 0.6), 432, 258], [this.sAt('name', 2.0), 400, 272]] };
    const L = this.sAt('l1', -1.4); if (isFinite(L)) ['healer', 'archer', 'mage', 'duelist', 'hero', 'sister'].forEach((k, i) => { const p = this.AT[k], o = 0.18 * i; w[k] = (w[k] || []).concat([[L + o, ...(k === 'sister' && this.any('name') ? [341, 268] : p)], [L + o + 3.6, 92 + i * 18, (p ? p[1] : 280)], [this.sAt('l3', 0.5), 92 + i * 18, p[1]], [this.sAt('l3', 1.6), -60, p[1]]]); }); return w;
  },
  face(k, t) { return k === 'modeller' ? -1 : k === 'sister' && t > this.sAt('lamp', -0.4) && t < this.sAt('fnd') ? 1 : 1; },
  acts() { return { modeller: [[0, 'work', 0], [this.any('shh') ? this.sAt('shh', 0.05) : 1.6, 'shh', 0.25], [this.any('shh') ? this.sAt('rig', 0.1) : 2.4, 'talk', 0.3], [this.sAt('do'), 'idle', 0.3], [this.sAt('fnd', 0.4), 'talk', 0.35], [this.sAt('saw', 0.1), 'look', 0.35], [this.sAt('too', 0.2), 'hold', 0.4], [this.sAt('f2', 0), 'shh', 0.2]] }; },
  shots() { return [[0, 330, 180, 1.0], [2.4, 300, 214, 1.3], [this.sAt('shh', -0.15), 450, 206, 1.9], [this.sAt('lamp', -1.0), 372, 170, 1.7], [this.sAt('who', -0.4), 330, 200, 1.5], [this.sAt('fnd', -0.4), 420, 200, 1.75], [this.sAt('name', -0.6), 296, 236, 2.2], [this.sAt('saw', -0.3), 350, 222, 1.7], [this.sAt('too', -0.3), 366, 214, 1.9], [this.choiceAt(), 330, 190, 1.25], [this.sAt('l1', -1.2), 230, 210, 1.4], [this.sAt('l3', -0.3), 200, 214, 1.7], [this.sAt('l3', 0.7), 260, 200, 1.4], [this.sAt('l4', -0.4), 440, 210, 1.9], [this.sAt('f2', -0.3), 400, 214, 2.0]]; },
  heroDo(p, S, t) { const k = this.ev(t, this.any('name') ? this.sAt('name', -0.9) : 1.2, this.go && this.go !== 'fight' ? this.goAt : 1e9, 0.35, 0.5); return k > 0 ? poseMix(p, this.heroFlat(S.st, { f: 15, s: 3, u: 68 }, this.SIDE_L, 0.04), k) : p; },
  over(q, t) {
    // the bottle, once he's got hold of it, and what it does to his face
    const a = this.any('name') ? this.sAt('name', -0.7) : 1.4, u = smooth(clamp((t - a) / 0.5, 0, 1)), end = this.go && this.go !== 'fight' ? this.goAt + 0.2 : 1e9, C = this.P.hero; if (u > 0 && t < end && C) mspBottle(q, C.x + 23 * (C.dir || 1), C.y - lerp(6, 30, u), t, { rot: -0.12 * (1 - u) + (this.go === 'fight' ? 0.05 * Math.sin(t * 40) : 0) });
    // every lamp in the shop jumps
    const z = t - this.sAt('l3', 0); FIELDS.modelshop.out = z > 0 && z < 1.4 ? (i, h) => ((h * 7 + z * 6) % 1) > 0.4 : null;
  },
  before() { FIELDS.modelshop.out = null; }, after() { FIELDS.modelshop.out = null; },
  cuesOf() { return [['shake', this.sAt('l3', 0.05), 'a5Tink']].filter(c => typeof SOUNDS === 'undefined' || SOUNDS[c[2]]); },
});
A5_AFTER_AT.modeller = 'modelshop';
{
  const M = text => ({ name: 'THE MODEL MAKER', text });
  const won = {
    fx: s => a5Spoils(s, 'modeller', 'THE MODEL MAKER DEFEATED', ['tweezers']),
    get after() {
      const n = a5Past('modeller').won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'There\'s wet glass all over the floor, and she\'s sitting in it. Behind her the ships are going out through the wall one after another, and they get bigger as they go.' }, M('They\'ll only get lost again.'), { name: 'HIS SISTER', text: 'You could go with them.' }, M('I get seasick.'), { say: 'Somebody on the last one waves. She puts her hand up, not very high.' });
      else L.push(M('Oh, well done. The front one stayed up.'), { who: 'mage', mood: 'dizzy', text: 'You put a storm in it.' }, M('Only a small one.'));
      if (g) L.push({ who: 'duelist', mood: 'surprised', text: 'Are those tweezers?' }, M('You take them. My hands won\'t stop shaking.')); return L;
    }, gain: s => a5GainText(s, 'her three boons'),
  };
  const lost = { fx: () => a5Keep('modeller', 'lost'), after: [{ say: 'It\'s dry in there, and quiet, and there\'s a very small stove. They\'re on the shelf for hours.' }, { who: 'duelist', mood: 'worried', text: 'Ah... ah...' }, { who: 'archer', mood: 'neutral', text: 'Actually, yes. Do.' }, { say: 'The sneeze takes the end off the bottle. They\'re all the right size again by the time they get to the door.' }], gain: 'Nothing gained. Everyone is left badly hurt' };
  ROAD_EVENTS.modeller = {
    title: 'SHIPS IN BOTTLES', act: MSP_ACT, scene: 'modeller', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.modeller && makeRng((s.seed * 5903 + 17) >>> 0)() < 0.6,
    choices: [
      { label: 'Pick up the one with your name on it', go: 'fight', fight: { name: 'The Model Maker', kinds: ['modeller'], kind: 'elite', field: 'modelshop', scale: { hp: 1.08, str: 1.5 } }, won, lost },
      { label: 'Ask her to mend something', go: 'mend', fx: s => { RE.gold(s, -MSP_COST); RE.temper(s); const a = s.temperGot; s.n++; RE.temper(s); s.n--; s.a5Mend = a + '  ·  ' + s.temperGot; if (!a5Past('modeller').won) a5Keep('modeller', 'mended'); }, after: [], gain: s => `-${MSP_COST} gold  ·  ${s.a5Mend}` },
      { label: 'Tiptoe out', go: 'leave', fx: () => { if (!a5Past('modeller').won) a5Keep('modeller', 'left'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[MSP_ACT] = DEST_EXTRA[MSP_ACT] || []).push('modeller');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.modeller = ['relic_tweezers', 'heartstone']; ROAD_BOSS.modeller = true; }
}
a5Secret('modeller', { kind: 'modeller', acts: [MSP_ACT], row: 3, name: 'THE MODEL MAKER', tag: 'BOTTLES', col: '#7ce0b8', her: true }, P => {
  // a ship in a bottle, with its lamp on
  P.box(0, 6, 14, 10, '#0a1c24'); P.box(1, 5, 12, 12, '#0a1c24'); P.box(1, 7, 13, 8, '#1c6c5c'); P.box(2, 6, 10, 10, '#1c6c5c'); P.box(13, 8, 4, 6, '#0a1c24'); P.box(13, 9, 4, 4, '#54b48c'); P.box(16, 7, 4, 8, '#5c3820'); P.box(17, 8, 2, 6, '#c89058'); P.box(2, 13, 11, 3, '#2c74a0'); P.box(2, 13, 11, 1, '#d8f8f0'); P.box(4, 11, 7, 2, '#5c2c24'); P.box(4, 11, 7, 1, '#d08c50'); P.line(7, 6, 7, 11, '#5c3424', 1); P.box(4, 7, 3, 4, '#fff8e4'); P.box(8, 7, 3, 4, '#e4d4b0'); P.px(11, 10, '#ffd45a'); P.px(11, 9, '#ffb04c'); P.box(3, 6, 5, 1, '#e8fff4');
});
