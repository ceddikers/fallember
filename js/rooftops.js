'use strict';
// OVER THE ROOFS, on the road (docs/plan/76-area-5.md section 8, docs/plan/77-area-5-enemies.md section 7; 2026-12-24). The rival's fourth duel, in area 5's second act.
// It's the night of the dance. He's noticed that his friend's sister has less light in her than she had, he knows whose fire is in Ash's sword, and he doesn't say so.
// He asks him to put it out (2026-12-25, docs/plan/82-area-5-acts-2-and-3.md section 5.2). Ash alone against him, and both of the swords are only swords (js/coldfire.js).
//   PUT IT OUT      the duel.
//   JUST RACE HIM   no fight. Ash's ultimate is ready for the next one.
//   SIT DOWN        free.
// Bank.story.rival4 = { how, won, lost, raced, sat }. The fight: js/foes/rival4*.js. The place: FIELDS.rooftops5 (js/fields-a5secret.js). The road part of it: js/weatherhouse.js.
// Once they've fought up here, won or lost, he turns up once a run (from this area on) and takes a hit that would have knocked Ash out: the end of this file. He says he was passing.

const RTP_ACT = 14;
a5Road('rival4', {
stowRivalBlade: false,
  FIELD: 'rooftops5', KINDS_ONLY: ['hero', 'rival'], OTHERS: ['rival'], FROM: 'stand', FIRST: 2.4, FOCUS: 350, Z: 1.55, LOW: 22, SONG: 'road-raft', WAITS: { wet: 0.5, oh3: 0.2 },
  AT: { hero: [286, 262], rival: [404, 258] }, NAMES: Object.assign({}, a5RoadBase ? a5RoadBase.NAMES : {}, { rival: 'THE RIVAL' }),
  mode() { const P = a5Past('rival4'); return P.won || P.lost ? (P.how === 'lost' ? 'lost' : 'won') : P.how ? 'met' : 'first'; },
  start(s, then) { this.M = this.mode(); this.x0 = RT5.x; RT5.x = 0; a5RoadBase.start.call(this, Object.assign(Object.create(s || {}), { party: [] }), then); this.s = s; },
  say() {
    if (this.M === 'won') return a5Say(add => {
      add('ag', 'rival', 'neutral', 'Again.');
      add('mid', 'hero', 'neutral', 'It\'s the middle of the night.');
      add('out', 'rival', 'neutral', 'You\'ve put it out already.', { pre: 0.5 });
      add('ask', 'hero', 'half', '...I thought you\'d ask.');
      add('as', 'rival', 'grin', 'So I\'m asking.', { pre: 0.3 });
    });
    if (this.M === 'lost') return a5Say(add => {
      add('lf', 'rival', 'neutral', 'It\'s your left foot.');
      add('kn', 'hero', 'annoyed', 'I know.');
      add('ea', 'rival', 'neutral', 'You put it down too early.');
      add('kn2', 'hero', 'annoyed', 'I KNOW.');
      add('go', 'rival', 'grin', 'So do you want to go again or not?', { pre: 0.3 });
    });
    if (this.M === 'met') return a5Say(add => {
      add('up', 'rival', 'neutral', 'You took your time.');
      add('hen', 'hero', 'neutral', 'There was a chicken on the ladder.');
      add('yes', 'rival', 'neutral', 'She does that.', { pre: 0.3 });
      add('rul', 'rival', 'neutral', 'Your sword\'s still lit.', { pre: 0.5 });
    });
    return a5Say(add => {
      add('who', 'hero', 'neutral', 'Everybody\'s looking for you.');
      add('no', 'rival', 'neutral', 'No, they\'re not.');
      add('me', 'hero', 'half', 'Okay. I am.');
      add('yel', 'rival', 'neutral', 'How is she?', { pre: 0.4 });
      add('did', 'hero', 'half', 'Dancing. She\'s worn out nine people.');
      add('sat', 'rival', 'neutral', 'She sat down twice.', { friends: { hero: 'lean' }, pre: 0.5 });
      add('shoe', 'hero', 'neutral', "I asked her. She had a stone in her shoe.");
      add('tw', 'rival', 'neutral', "That was the first time. What about the second?", { pre: 0.6, hold: 0.9 });
      add('stone','hero','neutral',"It was still in there. I tipped it out myself. See? One pebble.",{friends:{rival:'look'},cueWord:'pebble'});
      add('fine','rival','quiet',"Oh. Good.",{pre:0.5,hold:0.55});
      add('down','hero','half',"She was asking where you were.");
      add('was','rival','surprised',"She was?");
      add('ten','hero','half',"Yeah. You're number ten.",{friends:{rival:'soft'},hold:0.6});
      add('three', 'rival', 'grin', "All right. One quick one first. Put it out.", { friends: { hero: 'tilt' }, cueWord: "out", pre: 0.8 });
      add('wh', 'hero', 'neutral', 'What?');
      add('sw', 'rival', 'neutral', 'The sword. Put it out.');
      add('nev', 'hero', 'deadpan', 'You used to throw LIGHTNING at me.');
      add('rul', 'rival', 'neutral', "And you said it wasn't fair. So I stopped.", { friends: { hero: 'bow' }, pre: 0.3 });
      add('same', 'rival', 'neutral', "I'd like to know which of us would win, just once. Wouldn't you?", { friends: { hero: 'bow' }, cueWord: "know", pre: 0.5 });
    });
  },
  CHOICES() { return [{ label: 'Put it out', sub: '{hero} fights him alone, with no fire. The run goes on after a win or a loss', go: 'fight' }, { label: 'Just race him', sub: '{hero}\'s ultimate is ready at the start of the next fight', go: 'race' }, { label: 'Sit down for a bit', sub: 'Nothing gained, nothing lost', go: 'sit' }].map(c => Object.assign(c, { sub: c.sub.replace('{hero}', typeof KITS !== 'undefined' ? KITS.hero.name : 'Ash') })); },
  more(go) {
    if (go === 'fight') return a5Say(add => {
      add('f0', 'hero', 'neutral', '...', { pre: 0.5, hold: 1.3 });
      if (this.M === 'first' || this.M === 'met') { add('f1', 'rival', 'neutral', 'See the yellow sail? First one there.', { pre: 0.4 }); add('f3', 'hero', 'neutral', 'That\'s a race.'); add('f2', 'rival', 'grin', 'Not if I stop you.', { friends: { hero: 'tilt' } }); }
      else add('f2', 'rival', 'grin', 'You\'re already behind.');
    });
    if (go === 'race') return a5Say(add => { add('r1', 'hero', 'half', 'I\'ll race you instead. To the yellow sail.'); add('r2', 'rival', 'neutral', 'Mind the chicken.', { friends: { hero: 'look' }, pre: 0.3 }); });
    return a5Say(add => { add('s1', 'hero', 'deadpan', 'I\'ve just walked up nine ladders.'); add('s2', 'rival', 'neutral', 'There\'s a rope on the other side.', { friends: { hero: 'recoil' }, pre: 0.5 }); add('s3', 'hero', 'surprised', 'There\'s a rope?', { pre: 0.3, hold: 1.4 }); });
  },
  // off the far side of the picture when they go, and the roofs start to move
  off() { const t = this.go === 'fight' ? this.sAt('f2', 0.7) : this.go === 'race' ? this.sAt('r1', 0.9) : Infinity; return t; },
  ways() {
    const o = this.off(), w = { hero: [[0, 96, 272], [0.3, 96, 272], [2.4, 286, 262]] }; if (!isFinite(o)) return w;
    w.rival = [[o, 404, 258], [o + 0.25, 396, 258], [o + 1.2, 700, 250]]; w.hero.push([o + (this.go === 'race' ? 0.7 : 0.3), 286, 262], [o + (this.go === 'race' ? 2.0 : 1.5), 700, 262]); return w;
  },
  face(k, t) { const o = this.off(); if (k === 'rival') return t > o || (t>this.sAt('fine',0.1) && t<this.sAt('was',-0.1)) || t < (this.any('who') ? this.sAt('no', -0.2) : 1.4) ? 1 : (this.any('yel') && t > this.sAt('yel', 0.3) && t < this.sAt('did', 0.2)) ? 1 : -1; return 1; },
  shots() { const o = this.off(), L = [[0, 320, 180, 1.0], [2.0, 340, 196, 1.3], [this.sAt('no', -0.3), 372, 214, 1.7], [this.sAt('yel', -0.2), 440, 160, 1.25], [this.sAt('did', -0.2), 344, 206, 1.7], [this.sAt('stone'),342,214,1.9],[this.sAt('ten'),344,215,1.84],[this.sAt('three', -0.3), 384, 212, 2.0], [this.sAt('rul', -0.4), 360, 208, 1.7], [this.choiceAt(), 346, 186, 1.25]]; if (isFinite(o)) L.push([o - 0.1, 380, 196, 1.3], [o + 0.8, 430, 180, 1.05]); return L; },
  heroDo(p,S,t) {
    if (this.li('stone') < 0) return p;
    const show = this.ev(t,this.sAt('stone',0.95),this.eAt('fine'),0.7,0.55);
    return show ? poseMix(p,this.heroFlat(S.st,{f:38,s:5,u:68},this.SIDE_L,0.1),show) : p;
  },
  over(q,t) {
    if (this.li('stone') < 0 || t < this.sAt('stone',1.25) || t > this.eAt('fine',0.35)) return;
    const H=this.heroHand();
    if (!H) return;
    A4S.px(q,H.x-2,H.y-4,5,4,'#26191f');
    A4S.px(q,H.x-1,H.y-4,3,3,'#968382');
    A4S.px(q,H.x-1,H.y-4,2,1,'#e4d5b7');
  },
  cuesOf() { return [['po', this.sAt('f0', 0.5), 'hrsOut']]; },
  under(q, t) { const o = this.off(), u = t - o - 0.3; RT5.x = u > 0 ? 150 * u * u : 0; },
  after() { RT5.x = this.x0 || 0; },
});
// what's in his hand up here is the plain sword he sharpens himself (js/foes/rival4.js), not the one with the lightning in it
if (typeof A5_ROAD !== 'undefined' && A5_ROAD.rival4) { const Z = A5_ROAD.rival4, d0 = Z.sprite; if (typeof d0 === 'function') Z.sprite = function (k) { if (typeof R4_STEEL === 'undefined' || k !== 'rival') return d0.apply(this, arguments); R4_STEEL = true; try { return d0.apply(this, arguments); } finally { R4_STEEL = false; } }; }
// the roofs are the whole of the way there and back
if (typeof A5_AFTER_AT !== 'undefined') A5_AFTER_AT.rival4 = 'rooftops5';
{
  const R = (mood, text) => ({ who: 'rival', mood, text }), A = (mood, text) => ({ who: 'hero', mood, text }), FOUR = ['mage', 'duelist', 'archer', 'healer'];
  const won = {
    fx: s => { a5Spoils(s, 'rival4', 'THE RIVAL DEFEATED', ['ashWhetstone']); for (const k of FOUR) if (RE.has(s, k)) RE.bond(s, 'hero', k, 1); },
    get after() {
      const n = a5Past('rival4').won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'They\'re both lying on somebody\'s roof. A window opens underneath them, and a broom comes out and hits the tiles twice.' }, { say: 'He holds a hand out. It takes two goes, because they both pull.' }, R('neutral', 'Works fine without it.'), A('neutral', '...'), { say: 'Then it lights again, all by itself. Down on the deck, somebody\'s waving at them with both arms.' });
      else L.push(R('annoyed', 'Don\'t say it.'), A('neutral', 'I didn\'t say anything.'), R('annoyed', 'You were going to say it was my left foot.'));
      if (g) L.push(R('neutral', 'Here. This is yours.'), A('surprised', Bank.story.a4RivalChoice==='stone' ? "Hang on. That's the one you used on the pier. That's MY whetstone!" : "That's my whetstone! You said it fell in the lake!"), R('neutral', Bank.story.a4RivalChoice==='stone' ? "You made the bag exactly the right size." : "It was in the lake. For a bit.")); return L;
    }, gain: s => a5GainText(s, 'their boons').replace('  ·  one of their boons', '') + '  ·  bond with everyone who watched',
  };
  const lost = { fx: () => a5Keep('rival4', 'lost'), get after() { const n = a5Past('rival4').lost || 0; return n < 2 ? [{ say: 'He pulls him up by the wrist.' }, R('neutral', 'Works fine without it.'), A('tired', 'I lost.'), R('neutral', 'That was you. The sword was fine.'), { say: 'Then it lights again, all by itself. Down on the deck, somebody\'s waving at them with both arms.' }] : [R('neutral', 'It was nearly the right foot.'), A('tired', 'It was the left one.'), R('neutral', 'I know which one it was.')]; }, gain: `Nothing gained. ${typeof KITS !== 'undefined' ? KITS.hero.name : 'Ash'} is left badly hurt` };
  ROAD_EVENTS.rival4 = {
    title: 'OVER THE ROOFS', act: RTP_ACT, scene: 'rival4', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.rival4 && !!Bank.story.rival3Met && !s.rivalAway && makeRng((s.seed * 7793 + 11) >>> 0)() < 0.6,
    choices: [
      { label: 'Put it out', go: 'fight', fight: { name: 'The Rival, over the roofs', kinds: ['rival4'], kind: 'elite', field: 'rooftops5', solo: true, scale: { hp: 5.2, str: 1.2 } }, won, lost },
      { label: 'Just race him', go: 'race', fx: s => { RE.ring(s, 'hero'); if (!a5Past('rival4').won) a5Keep('rival4', 'raced'); }, after: [], gain: '{hero}\'s ultimate is ready' },
      { label: 'Sit down for a bit', go: 'sit', fx: () => { if (!a5Past('rival4').won) a5Keep('rival4', 'sat'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[RTP_ACT] = DEST_EXTRA[RTP_ACT] || []).push('rival4');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.rival4 = ['relic_ashWhetstone', 'heartstone']; ROAD_BOSS.rival4 = true; }
}
a5Secret('rival4', { kind: 'rival4', acts: [RTP_ACT], row: 4, name: 'THE RIVAL', tag: 'RIVAL', col: '#e8c878', say: 'The rival has his own stop on the map from the next run on.' }, P => {
  // two roofs with a gap between them, and somebody halfway over it
  P.box(0, 14, 8, 5, '#141226'); P.box(0, 15, 7, 4, '#a8443c'); P.box(0, 15, 7, 1, '#e88468'); P.box(12, 12, 8, 7, '#141226'); P.box(13, 13, 7, 6, '#38705c'); P.box(13, 13, 7, 1, '#80c898'); P.line(7, 10, 12, 6, '#141226', 4); P.line(7, 11, 9, 8, '#3a3450', 1.6); P.line(9, 8, 13, 8, '#3a3450', 1.6); P.line(9, 8, 11, 4, '#f4ecd8', 2); P.disc(12, 3, 1.8, '#f4ecd8'); P.px(13, 3, '#e8b890'); P.line(9, 3, 4, 6, '#e8c878', 1.6); P.line(12, 6, 18, 3, '#e8f0ff', 1); P.px(18, 3, '#ffffff'); P.px(3, 3, '#ffd45a'); P.px(16, 9, '#ffd45a');
});
// (HE WAS PASSING, what he does for Ash once a run after this, is js/passing.js)
