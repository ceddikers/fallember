'use strict';
// THE THEATER, on the road (docs/plan/82-area-5-acts-2-and-3.md, section 3.3; 2026-12-25). An optional boss of area 5's second act: Odile, one o'clock.
// A stage on a barge at the far end of the town, lit from the floor, with nobody on it. She's sitting on the bar where the scenery hangs from.
//   GO UP ON STAGE    the fight.
//   SIT DOWN          no fight. She puts the show on for four seats: everyone heals, and the next fight starts with Focus.
//   GO HOME           free. She says you'll be back.
// Simon saw her show once, from the roof across the way, when he was nine. It's the only time he's quiet.
// Bank.story.odile = { how, won, lost, sat, left }. The place: FIELDS.theater5 (js/fields-theater5.js). The fight: js/foes/odile*.js. The road part of it: js/weatherhouse.js.

const THB_ACT = 14, THB_HEAL = 0.25;
a5Road('odile', {
stowRapier:true, noBlade:true,
  FIELD: 'theater5', OTHERS: ['sister', 'odile', 'odlpup'], FROM: 'stand', FIRST: 3.4, FOCUS: 330, Z: 1.5, LOW: 20, SONG: 'event', WAITS: {},
  NAMES: castTags(Object.assign({}, typeof A5S !== 'undefined' ? A5S.NAMES : {}, { odile: 'ODILE' })), RIGHT: Object.assign({}, a5RoadBase ? a5RoadBase.RIGHT : {}, { odile: true }),
  AT: { hero: [250, 292], sister: [292, 276], mage: [206, 306], duelist: [180, 268], archer: [146, 290], healer: [112, 304], odile: [452, 140], odlpup: [382, 296] },
  mode() { const P = a5Past('odile'); return P.won ? 'won' : P.lost ? 'lost' : P.how ? 'met' : 'first'; },
  start(s, then) { this.M = this.mode(); a5RoadBase.start.call(this, s, then); },
  say(h, one) {
    const a = one('archer', 'mage', 'healer') || 'hero', c = one('healer', 'mage', 'archer') || 'sister', D = h('duelist');
    if (this.M === 'won') return a5Say(add => {
      add('ear', 'odile', 'x', 'You\'re early. I\'ve only just sat down.', { tag: 'ODILE' });
      add('slp', c, 'neutral', 'We thought you\'d still be asleep.');
      add('was', 'odile', 'x', 'I was. It was wonderful. Then somebody across the water started clapping in the middle of the night, for no reason at all.', { pre: 0.3 });
      add('agn', 'sister', 'x', 'They want another one!', { pre: 0.2 });
      add('top', 'odile', 'x', 'Yes. Well. From the top, then.', { pre: 0.8 });
    });
    if (this.M === 'lost') return a5Say(add => {
      add('bk', 'odile', 'x', 'You came back. Good. You were late on nearly everything.');
      add('wd', 'hero', 'embarrassed', 'We didn\'t know the steps.');
      add('no', 'odile', 'x', 'Nobody does. You watch whoever\'s in front of you. Again?', { pre: 0.3 });
    });
    if (this.M === 'met') return a5Say(add => { add('st', 'odile', 'x', 'You\'re back for the second half. Everybody comes back for the second half.'); add('nt', 'sister', 'x', 'I need to know what happens!', { pre: 0.3 }); });
    return a5Say(add => {
      add('th', 'sister', 'x', 'It\'s a theater!');
      add('wh', a, 'neutral', 'Where is everybody?');
      add('on', a==='hero' ? 'sister' : 'hero', 'neutral', "It's one in the morning.");
      add('dl', 'sister', 'x', 'There\'s a man here. He\'s fallen over.', { pre: 1.4 });
      add('ts', c, 'neutral', 'He\'s a puppet. Look, he\'s got strings.', { friends: { mage: 'lean' }, cueWord: "puppet" });
      add('dt', 'odile', 'x', 'Please don\'t touch him. He\'s got a very difficult second half.', { friends: { healer: 'look' }, pre: 0.9, tag: 'SOMEBODY UP THERE' });
      add('up', a, 'worried', 'Up there. On the bar.', { pre: 1.0 });
      if (D) {
        add('od', 'duelist', 'surprised', 'That\'s Odile.', { friends: { archer: 'lean', hero: 'look' }, cueWord: "Odile", pre: 0.8 });
        add('wo', 'sister', 'neutral', 'Who\'s Odile?');
        add('sh', 'duelist', 'neutral', 'Shh. Please.', { friends: { archer: 'bow' }, cueWord: "Please", pre: 0.5, hold: 0.8 });
        add('sm', 'hero', 'worried', "Simon? Hey. You're shaking.", { pre: 0.4 });
        add('nn', 'duelist', 'worried', "I'm fine. I was nine when I saw her. I couldn't afford a ticket, so I climbed up on the roof. I sat there all night.", { friends: { healer: 'look' }, cueWord: "nine", pre: 0.6 });
        add('rf', 'odile', 'x', 'The roof had the best view. I always thought so.', { pre: 0.8 });
        add('saw','duelist','surprised',"You could see me?",{pre:0.5});
        add('feet','odile','x',"Your feet. You were doing all the steps.",{friends:{duelist:'look'},cueWord:'feet'});
        add('knew','sister','happy',"Simon, she remembers you!",{friends:{hero:'soft'}});
        add('yes','duelist','sad',"I know.",{pre:0.6,hold:0.8});
      } else { add('who', 'hero', 'neutral', 'Who are you?', { pre: 0.3 }); add('me', 'odile', 'x', 'Odile. I do the hands.', { pre: 0.5 }); }
      add('yr', 'odile', 'x', 'And you\'re the little girl who came back.', { friends: { duelist: 'recoil' }, cueWord: "little", pre: 1.2 });
      add('hi', 'sister', 'surprised', 'Hello.', { pre: 0.65 });
      add('nin', 'odile', 'x', 'I\'ve spent nine years trying to get back. What\'s the trick?');
      add('tr', 'sister', 'quiet', 'There isn\'t one. My brother came and got me.', { pre: 0.3 });
      add('sh2', 'odile', 'x', 'Then he can show me. All of you, please, on your marks.', { friends: { hero: 'lean' }, cueWord: "show", pre: 1.0 });
    });
  },
  CHOICES() { return [{ label: 'Go up on stage', sub: A5_HARD, go: 'fight' }, { label: 'Ask to see the show', sub: `Everyone heals ${Math.round(THB_HEAL * 100)}% HP and starts the next fight with 1 more Focus`, go: 'show' }, { label: 'Go home', sub: 'Nothing gained, nothing lost', go: 'leave' }]; },
  more(go, h, one) {
    if (go === 'fight') return a5Say(add => { add('f1', h('duelist') ? 'duelist' : 'hero', 'neutral', h('duelist') ? 'I know where my mark is.' : 'Which one\'s mine?'); add('f2', 'odile', 'x', h('duelist') ? 'I rather thought you might.' : 'You\'re standing on it.', { friends: { hero: 'recoil', mage: 'recoil' }, cueWord: h('duelist') ? 'rather' : 'standing', pre: 0.5 }); });
    if (go === 'show') return a5Say(add => {
      add('s1', 'sister', 'neutral', 'Can we see the show first?'); add('s2', 'odile', 'x', '...You\'d like to see it?', { pre: 0.8 }); add('s3', 'sister', 'happy', 'Yes please.', { hold: 1.2 });
      add('s4', one('mage', 'healer', 'archer', 'duelist') || 'hero', 'sad', 'He was only looking for his hat!', { pre: 4.6 }); add('s5', 'sister', 'surprised', 'He had it on the WHOLE TIME!', { friends: { duelist: 'soft' }, pre: 0.3 });
      add('s6', 'odile', 'x', 'Go home. I\'ll do the rest tomorrow. I still want to know.', { pre: 1.4 });
    });
    return a5Say(add => { add('l1', 'hero', 'determined', 'Not tonight.'); add('l2', 'odile', 'x', 'As you like. The doors don\'t open until one.', { friends: { hero: 'bow' }, pre: 0.5 }); });
  },
  ways() {
    const w = {}, L = ['hero', 'sister', 'duelist', 'archer', 'mage', 'healer']; L.forEach((k, i) => { const p = this.AT[k], d = 0.4 + i * 0.3; w[k] = [[0, -70 - i * 26, p[1]], [d, -70 - i * 26, p[1]], [d + 3.0 + 0.1 * i, p[0], p[1]]]; });
    const g = this.sAt('dl', -1.3); if (isFinite(g)) w.sister.push([g, 292, 276], [g + 1.0, 346, 288]); const b = this.sAt('up', 0.1); if (isFinite(b)) w.sister.push([b, 346, 288], [b + 0.9, 288, 284]);
    if(this.li('knew')>=0) {
      const t=this.sAt('knew',-0.85);
      w.sister.push([t,288,284],[t+1.2,223,270]);
    }
    const l = this.sAt('l1', 1.0); if (isFinite(l)) L.forEach((k, i) => { const q = w[k][w[k].length - 1]; w[k].push([l + i * 0.15, q[1], q[2]], [l + i * 0.15 + 4, -80, q[2]]); }); return w;
  },
  // she's on the bar, swinging a little; she's only a pair of shoes until somebody looks up
  place(k, t) { const C = this.where(k, t); if (k === 'odile') { C.x += 5 * Math.sin(t * 0.7); C.y = 140; C.lift = 0; } return C; },
  face(k,t) {
    if(k==='hero' && t>=this.sAt('sh') && t<this.eAt('nn')) return -1;
    if(k==='sister' && ((t>=this.sAt('wo',-0.3) && t<this.eAt('nn')) ||
      (t>=this.sAt('knew',-0.8) && t<this.eAt('yes')))) return -1;
    return k==='odile' || k==='odlpup' ? -1 : 1;
  },
  posed: { odile: ['sit'], odlpup: ['down'] },
  acts() { const p = this.sAt('s3', 0.6), L = []; if (isFinite(p)) ['fnA', 'prA', 'prB', 'prC', 'ovr', 'prA', 'idle', 'down'].forEach((n, i) => { L.push([p + i * 0.62, ART.odlpup && ART.odlpup.poses[n] ? n : 'idle', 0.3]); }); const f = this.sAt('f2', 0.1); return { odile: [[0, 'sit', 0], [this.sAt('dt', 0.1), 'sitF', 0.4], [this.sAt('yr', -0.2), 'sitH', 0.5], [this.sAt('sh2', 0.2), 'sitF', 0.3]], odlpup: [[0, 'down', 0], [f, 'hpT', 0.3], [f + 0.4, 'ovr', 0.5]].concat(L) }; },
  shots() { return [[0, 320, 170, 1.0], [3.0, 330, 200, 1.1], [this.sAt('th', -0.2), 280, 220, 1.5], [this.sAt('dl', -1.2), 360, 230, 1.7], [this.sAt('dt', -0.5), 376, 226, 1.6], [this.sAt('up', 0.2), 440, 84, 1.7], [this.sAt('od', -0.3), 220, 214, 1.8], [this.sAt('nn', 0.2), 200, 214, 2.0], [this.eAt('nn',-0.7),212,222,1.85],
      [this.sAt('rf',0.2),326,184,1.15],[this.eAt('rf',-0.2),326,184,1.15],
      [this.sAt('saw',0.2),218,224,1.75],[this.sAt('feet'),219,225,1.8],
      [this.sAt('knew',0.25),220,233,1.8],[this.eAt('yes',-0.8),215,233,1.82],[this.sAt('who', -0.3), 270, 214, 1.6], [this.sAt('me', -0.4), 440, 84, 1.9], [this.sAt('yr', -0.6), 448, 70, 2.0], [this.sAt('hi', -0.2), 238, 226, 1.9], [this.sAt('nin', -0.2), 448, 84, 1.9], [this.sAt('tr', -0.2), 238, 226, 1.7], [this.sAt('sh2', -0.4), 448, 84, 2.0], [this.sAt('ear', -0.3), 440, 84, 1.8], [this.sAt('slp', -0.2), 270, 214, 1.6], [this.sAt('was', -0.2), 444, 84, 1.8], [this.sAt('bk', -0.3), 440, 84, 1.8], [this.sAt('wd', -0.2), 270, 214, 1.6], [this.sAt('st', -0.3), 440, 84, 1.8], [this.choiceAt(), 340, 170, 1.1], [this.sAt('f1', -0.2), 230, 216, 1.8], [this.eAt('f1', -0.7), 230, 216, 1.8], [this.sAt('f2', -0.1), 290, 220, 1.45], [this.sAt('f2', 1.3), 292, 220, 1.45], [this.sAt('f2', 3.1), 420, 150, 1.25],          // (he is up on his feet in front of them, then up his strings to her)
      [this.sAt('s1', -0.2), 290, 216, 1.8], [this.eAt('s1', -0.8), 290, 216, 1.8], [this.sAt('s2', -0.3), 446, 84, 2.0], [this.eAt('s2', -0.7), 446, 84, 2.0], [this.sAt('s3', 0.6), 366, 220, 1.5], [this.sAt('s4'),302,226,1.55],[this.sAt('s5'),285,223,1.58],[this.eAt('s5', -0.4),285,223,1.58],[this.sAt('s6', -0.3), 446, 84, 1.8], [this.sAt('l1', 1.0), 250, 210, 1.3], [this.sAt('l2', -0.4), 440, 84, 1.8]]; },
  // the bar, and her strings: down to him, and his go tight when he gets up
  under(q, t) { const y = 111, sw = 5 * Math.sin(t * 0.7); q.fillStyle = '#2c2434'; q.fillRect(Math.round(396 + sw), y + 2, 112, 3); q.fillStyle = '#8c6c4c'; q.fillRect(Math.round(396 + sw), y + 2, 112, 1); for (const x of [402, 502]) { q.fillStyle = '#4c4454'; q.fillRect(Math.round(x + sw * 0.7), -20, 1, y + 22); } },
  over(q, t) { const P = this.P.odlpup, O = this.P.odile; if (!P || !O) return; const up = Math.max(on01q(t, this.sAt('f2', 0.1), 0.5), on01q(t, this.sAt('s3', 0.6), 0.3) * (1 - on01q(t, this.sAt('s4', -0.6), 0.5))), hx = O.x - 12, hy = O.y - 44; for (let i = 0; i < 4; i++) { const x1 = P.x - 26 + i * 17, y1 = P.y - lerp(10, 74 + 6 * Math.sin(t * 6 + i), up), sag = (1 - up) * (44 + i * 9); for (let j = 0; j <= 60; j++) { const u = j / 60, x = lerp(hx, x1, u) - Math.sin(u * Math.PI) * sag * 0.5, y = lerp(hy, y1, u) + Math.sin(u * Math.PI) * sag; q.globalAlpha = (0.4 + 0.5 * up) * (0.7 + 0.3 * Math.sin(u * 9 + t * 2 + i)); q.fillStyle = up > 0.5 && (j + Math.floor(t * 30)) % 17 < 2 ? '#ffffff' : '#c8303c'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } } q.globalAlpha = 1; },
  cuesOf() { const p = this.sAt('s3', 0.6), L = [['hb', 1.4, 'hrsBell'], ['cr', this.sAt('dt', -0.6), 'hvCreak'], ['sn', this.sAt('f2', 0.1), 'odlSnp']]; if (isFinite(p)) for (let i = 0; i < 8; i++) L.push(['pp' + i, p + i * 0.62, 'odlStp']); return L.filter(c => typeof SOUNDS === 'undefined' || SOUNDS[c[2]]); },
});
function on01q(t, a, d) { return isFinite(a) ? smooth(clamp((t - a) / d, 0, 1)) : 0; }
A5_AFTER_AT.odile = 'theater5';
{
  const D = text => ({ name: 'ODILE', text }), H = (who, mood, text) => ({ who, mood, text }), S = text => ({ name: 'HIS SISTER', text });
  const won = {
    fx: s => a5Spoils(s, 'odile', 'ODILE DEFEATED', ['blackGlove']),
    get after() {
      const n = a5Past('odile').won || 0, s = Run.s || {}, g = s.a5Got && s.a5Got.g, L = [];
      if (n < 2) L.push({ say: 'There are people on every roof along the canal, and they\'re still clapping.' }, S('She\'s asleep. She fell asleep in the middle of bowing.'), H('duelist', 'neutral', 'She never came out for one. Not once. My sister and I used to wait.'), H('healer', 'neutral', 'She came out for that one.'), H('duelist', 'neutral', '...Yes. She did.'));
      else L.push(D('Better. You were nearly together.'), H('archer', 'smirk', 'Nearly?'), D('It\'s the highest praise I give.'));
      if (g) L.push(S('Her glove\'s come off. It\'s still moving.')); return L;
    }, gain: s => a5GainText(s, 'her three boons'),
  };
  const lost = { fx: () => a5Keep('odile', 'lost'), get after() { const n = a5Past('odile').lost || 0; return n < 2 ? [D('No, no, no. Stop. Sit down, all of you, before you fall down.'), H('hero', 'tired', 'Did we... was that...'), D('You were watching the puppet. Everybody watches the puppet.')] : [D('Closer. You all died at the same time, which is something.'), H('archer', 'tired', 'We didn\'t die.'), D('I know. You\'ll need to work on that as well.')]; }, gain: 'Nothing gained. Everyone is left badly hurt' };
  ROAD_EVENTS.odile = {
    title: 'THE THEATER', act: THB_ACT, scene: 'odile', talk: [], when: s => RE.all5(s) && gateFar(s) && ART.odile && makeRng((s.seed * 5273 + 61) >>> 0)() < 0.65,
    choices: [
      { label: 'Go up on stage', go: 'fight', fight: { name: 'Odile', kinds: ['odile'], kind: 'elite', field: 'theater5' }, won, lost },
      { label: 'Ask to see the show', go: 'show', fx: s => { RE.all(s, THB_HEAL); RE.next(s, 'all', { startFocus: 1 }); if (!a5Past('odile').won) a5Keep('odile', 'sat'); }, after: [], gain: `Everyone heals ${Math.round(THB_HEAL * 100)}% HP  ·  1 more Focus at the start of the next fight` },
      { label: 'Go home', go: 'leave', fx: () => { if (!a5Past('odile').won) a5Keep('odile', 'left'); }, after: [], gain: 'Nothing gained, nothing lost' },
    ],
  };
  if (typeof DEST_EXTRA !== 'undefined') (DEST_EXTRA[THB_ACT] = DEST_EXTRA[THB_ACT] || []).push('odile');
  if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.odile = ['relic_blackGlove', 'heartstone']; ROAD_BOSS.odile = true; }
}
a5Secret('odile', { kind: 'odile', acts: [THB_ACT], row: 3, name: 'ODILE', tag: 'ONE O\'CLOCK', col: '#e04c4c', her: true }, P => {
  // half a white mask, and a hand of a clock through black hair
  for (let y = 3; y < 18; y++) { const w = 7.4 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 9) / 8.6, 2))); P.box(10 - w - 1, y, w * 2 + 2, 1, '#0a0812'); } for (let y = 4; y < 17; y++) { const w = 6.4 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 9) / 7.8, 2))); P.box(10 - w, y, w, 1, '#ece6de'); P.box(10, y, w, 1, '#232440'); P.box(10 - w, y, 1, 1, '#fffdf6'); }
  P.box(5, 9, 4, 1, '#11111e'); P.box(6, 10, 2, 1, '#11111e'); P.box(9, 5, 1, 11, '#b4aebc'); P.line(4, 3, 16, 1, '#a87828', 1.6); P.line(4, 3, 16, 1, '#ecc054', 0.9); P.disc(4, 3, 1.4, '#fff0b0'); P.line(13, 12, 16, 19, '#a01c30', 1); P.line(8, 14, 6, 19, '#a01c30', 1);
});
