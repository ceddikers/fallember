'use strict';
// PLEASE KNOCK (plan 74, section 6; 2026-12-23): how Lord Haru is met. Built on the crossroads scene (js/crossroads.js). What each way through it gives:
// js/uppergate.js. His body: js/foes/haru.js. His tree: js/foes/haru3-fx.js. The place: js/fields-gate.js.
//
//   - a shut gate with no wall on either side of it, and a man on a bench who says it's closed. While Tess argues with him, Simon strolls round the
//     end of it, and knocks from the other side;
//   - ASK FOR A MATCH: he finishes his tea first. That is the fight;
//   - READ HIM HIS LETTER: Sophie reads it out, and he stands at the tree with his back to them until it's over. Then he sharpens one weapon;
//   - GO ROUND THE GATE: he looks at the tree, very hard, while they go by;
//   - met before: he remembers how it went, and there is another letter.
const GT_AT = {
  stop: { archer: [394, 282], hero: [368, 285], duelist: [343, 298], mage: [318, 284], healer: [293, 296] },
  seat: [473, 288], stand: [452, 288], tree: [522, 291], bench: [476, 287], read: [455, 292], hand: [430, 289],          // (him on the bench, in the fight, at the tree; Sophie at the bench; whoever's weapon it is, beside him)
};
const GT_ORDER = ['archer', 'duelist', 'hero', 'mage', 'healer'];
const GT_ROUND = [[262, 243], [222, 232], [202, 218], [197, 204]], GT_BACK = [300, 203];          // (round the end of the gate where the kerb is worn, and behind it)

const UpperGate = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ haru: 'LORD HARU' }),
  FIRST: [
    { id: 'shut', who: 'mage', mood: 'worried', text: "Oh no. It's shut." },
    { id: 'closed', who: 'haru', text: "Good afternoon. The gate's closed. I'm very sorry." },
    { id: 'wall', who: 'archer', mood: 'neutral', friends: { mage: 'tilt' }, cueWord: "wall", text: "There's no wall, though." },
    { id: 'no', who: 'haru', friends: { archer: 'tilt' }, text: 'No.' },
    { id: 'round', who: 'archer', mood: 'grin', text: "So we could just walk round it? Simon, wait a minute." },
    { id: 'most', who: 'haru', text: 'You can. Most people are too polite to bring it up.' },
    { id: 'busy', who: 'haru', friends: { duelist: 'recoil' }, cueWord: "closed", text: "We're closed!" },
    { id: 'side', who: 'duelist', mood: 'smirk', friends: { mage: 'soft' }, text: "It's only me! I'm round the back!" },
    { id: 'come', who: 'haru', text: "Could you come back, please? We hadn't finished." },
    { id: 'sorry', who: 'duelist', mood: 'flustered', friends: { hero: 'soft' }, cueWord: "Sorry", text: "Sorry, I went to have a look. What did I miss?" },
    { id: 'match', who: 'haru', text: "Nobody's asked me for a match yet. If I lose, I have to open the gate." },
    { id: 'any1', who: 'hero', mood: 'neutral', text: 'Does anybody ask?' },
    { id: 'boy', who: 'haru', friends: { hero: 'lean' }, cueWord: "Tuesday", text: 'A boy did, on Tuesday. He shouted the name of every attack before he did it. I found that very helpful.' },
    { id: 'know', who: 'hero', mood: 'deadpan', text: '...I know him. Did he win?' },
    { id: 'went', who: 'haru', friends: { archer: 'soft' }, cueWord: "round", text: 'No. He went round. Then he put a note in my letterbox to say it was a draw.' },
    { id: 'post', who: 'healer', react: 'notice', mood: 'surprised', text: 'Are those all from him?' },
    { id: 'mum', who: 'haru', text: "No, the rest are from my mother. She can see this tree from her window. If it isn't pink, she worries." },
    { id: 'pink', who: 'mage', mood: 'worried', text: "It isn't pink." },
    { id: 'morn', who: 'haru', text: 'It was this morning. Very briefly.', pre: 0.4 },
    { id: 'say', who: 'mage', mood: 'neutral', text: 'So what do they say?' },
    { id: 'open', who: 'haru', friends: { healer: 'bow' }, text: "I don't know. I haven't opened them." },
    { id: 'any2', who: 'archer', react: 'jump', mood: 'surprised', text: 'Any of them?' },
    { id: 'nine', who: 'haru', text: "This one's been on the bench for nine days. I'm working up to it.", hold: 0.5 },
    { id: 'now', who: 'haru', text: 'Anyway. Would you like a match, or are you going round?' },
  ],
  again(P) {
    const L = [], h = (id, text, o) => L.push(Object.assign({ id, who: 'haru', text }, o)), k = (id, who, mood, text, pre) => L.push({ id, who, mood, text, pre });
    const old = P.letter ? 'another letter' : 'still the letter';
    if (P.how === 'won' && P.won < 2) { k('shut', 'mage', 'surprised', 'You closed it again!'); h('closed', 'Good afternoon. I had to. I went home for four days.'); k('w1', 'archer', 'neutral', 'So who was watching it?'); h('w2', 'Nobody. It was closed.'); k('w3', 'mage', 'happy', 'Was your mother happy to see you?'); h('w4', 'Very. She had a list.'); k('w5', 'mage', 'neutral', 'Of what?'); h('w6', 'The roof, mostly.', { hold: 0.4 }); h('ask', `It's nice to be sitting down. Did you want another match? Or there's ${old}, if somebody feels like reading.`); }
    else if (P.how === 'won') { k('shut', 'mage', 'happy', 'Hello again!'); h('closed', "Good afternoon. It's closed, I'm afraid. I told my mother about our last match."); k('w1', 'healer', 'neutral', 'What did she say?'); h('w2', 'That I drop my left shoulder.'); k('w3', 'archer', 'surprised', 'She can see that from her window?'); h('w4', "It's a very good window.", { hold: 0.4 }); h('ask', `I've been working on the shoulder, if you'd like another match. Or there's ${old}, if somebody feels like reading.`); }
    else if (P.how === 'lost') { k('shut', 'mage', 'surprised', "He's still here."); h('closed', "Good afternoon. You're all on your feet. I'm so glad."); h('l1', 'I wrote to my mother about you, and she wrote back.'); k('l2', 'hero', 'half', 'And you opened it?'); h('l3', 'It was about you. She says you should block more.'); k('l4', 'hero', 'tired', '...Thanks.', 0.3); h('ask', `Would you like to try it now? Or there's ${old}, if somebody feels like reading.`); }
    else if (P.how === 'letter') { k('shut', 'mage', 'happy', 'Did you write back to her?'); if (P.letter < 2) { h('closed', 'Good afternoon. I did. I told her it had been windy.'); k('t1', 'archer', 'surprised', "You didn't."); } else { h('closed', 'Good afternoon. I did. It took me all of Sunday.'); k('t1', 'mage', 'surprised', 'How long was it?'); h('t2', 'Four lines.'); } h('ask', "She's answered already. Would you read it to me? Or we could have a match, if you'd rather."); }
    else { k('shut', 'mage', 'surprised', "He's still here."); h('closed', "Good afternoon. The gate's closed. I don't think we've met."); k('t1', 'hero', 'embarrassed', 'We went round it last time.'); h('t2', "I wouldn't know. I was looking at the tree.", { hold: 0.4 }); h('ask', `Would you like a match this time? Or there's ${old}, if somebody feels like reading.`); }
    return L;
  },
  FIGHT: [
    { id: 'yes', who: 'hero', mood: 'determined', text: 'A match, please.', pre: 0.2 },
    { id: 'tea', who: 'haru', friends: { mage: 'soft' }, text: "Thank you. I'll just finish this." },
    { id: 'easy', who: 'healer', mood: 'worried', text: 'You could go easy on us, if you like.', pre: 1.6 },
    { id: 'check', who: 'haru', friends: { hero: 'tilt' }, text: "I'm not allowed to. I did check." },
    { id: 'mind', who: 'haru', text: "Right. Please mind the gravel. I've only just done it." },
  ],
  FIGHTB: [
    { id: 'yes', who: 'hero', mood: 'determined', text: 'A match, please.', pre: 0.2 },
    { id: 'tea', who: 'haru', text: "Of course. I'll just finish this." },
    { id: 'mind', who: 'haru', text: 'Please mind the gravel.', pre: 1.6 },
  ],
  letter(P) {
    const n = P.letter || 0, m = (id, text, o) => Object.assign({ id, who: 'mage', mood: 'neutral', text }, o), h = (id, text, o) => Object.assign({ id, who: 'haru', text }, o), a = [m('sure', n ? "Okay, I'm ready!" : "I could read you the letter, if you want.", { mood: 'happy', pre: 0.2 }), h('over', n ? "Thank you. I'll be over here again." : "Would you? Thank you. I'll be over here.")];
    const L = n === 0 ? [
      m('d1', "'Haru. The tree wasn't pink on Thursday.'"), h('r1', 'It was windy on Thursday.'), m('d2', "'Don't tell me it was windy.'"), { id: 'like', who: 'archer', mood: 'grin', text: 'Oh, I like her.' },
      m('d3', "'Are you eating? You never say.'"), h('r3', "I'm eating."), { id: 'what', who: 'healer', mood: 'neutral', text: 'What have you had today?' }, h('r4', 'Tea.'), m('d4', "'Tea doesn't count.'"),
      m('d5', "'Come home when you can. I've aired your room. Love, your mother.'", { hold: 1.2 }), m('ps', "'PS. Wear the hat.'"), h('hat', "I'm wearing the hat."),
    ] : n % 2 ? [
      m('d1', "'Haru. I asked next door. It wasn't windy.'"), { id: 'like', who: 'archer', mood: 'grin', text: 'She asked next door!' }, h('r1', '...'),
      m('d2', "'Your friend who reads sounds nice. Give her something to eat.'"), m('me', "That's me!", { mood: 'happy' }), h('hat', "I've only got tea."), m('tea', 'I like tea!', { mood: 'happy' }),
    ] : [
      m('d1', "'Haru. It's been pink all week. Well done.'", { hold: 0.6 }), h('r1', "She's never said that before."), { id: 'what', who: 'healer', mood: 'happy', text: 'What did you do?' }, h('r3', 'I got up earlier.'),
      m('ps', "'PS. Your hat's crooked.'"), h('hat', "She can't possibly see that."),
    ];
    return a.concat(L, n ? [h('owe', 'Thank you for that. Whose weapon shall I do this time?', { pre: 0.5 })] : [h('thanks', 'Thank you. That was a lot shorter than I expected.', { pre: 0.5 }), h('owe', "Let me do something for you. Your weapons have been bothering me since you walked in."), { id: 'wrong', who: 'hero', mood: 'embarrassed', text: "What's wrong with them?" }, h('one', "They're blunt. I've got time to sharpen one. Whose shall I do?")]);
  },
  EDGE: {
    hero: [{ id: 'e1', who: 'haru', text: 'When did you last sharpen that?' }, { id: 'e2', who: 'hero', mood: 'embarrassed', friends: { archer: 'shake' }, text: '...Sharpen it?' }, { id: 'e3', who: 'haru', text: 'I see.' }, { id: 'f1', who: 'haru', text: 'There. Be careful with it. It cuts now.' }, { id: 'f2', who: 'hero', mood: 'half', text: 'It cut before.' }, { id: 'f3', who: 'haru', text: 'No.' }],
    duelist: [{ id: 'e1', who: 'duelist', mood: 'smirk', text: "Be gentle with her, please. I've had that sword longer than I've had most of my friends." }, { id: 'e2', who: 'haru', text: "It's bent." }, { id: 'e3', who: 'duelist', mood: 'surprised', text: "It's supposed to bend!" }, { id: 'f1', who: 'haru', text: "There. It's sharp. It's still bent." }],
    archer: [{ id: 'e1', who: 'archer', mood: 'neutral', text: "It's a bow. You can't sharpen a bow." }, { id: 'e3', who: 'haru', text: 'May I see the arrows?' }, { id: 'f1', who: 'haru', text: 'There. All twenty-three. One of them was a stick.' }, { id: 'f2', who: 'archer', mood: 'embarrassed', text: "It's a good stick." }],
    mage: [{ id: 'e1', who: 'mage', mood: 'worried', text: 'Mine is a book, though.' }, { id: 'e3', who: 'haru', text: 'Yes. The corners are very blunt.' }, { id: 'f1', who: 'haru', text: 'There you are.' }, { id: 'f2', who: 'mage', mood: 'surprised', text: 'Thank y- ow!' }, { id: 'f3', who: 'haru', text: 'Mind the corners.' }],
    healer: [{ id: 'e1', who: 'healer', mood: 'worried', text: "It's only a lantern. I don't really hit people with it." }, { id: 'e2', who: 'haru', text: "There's a dent in it." }, { id: 'e3', who: 'healer', mood: 'embarrassed', text: 'That was one time.' }, { id: 'f1', who: 'haru', text: "There. It's a good deal brighter. I left the dent." }],
  },
  BYE: [{ id: 'write', who: 'haru', text: 'Well. I suppose I should write back to her.', pre: 0.3 }, { id: 'hi', who: 'mage', mood: 'happy', text: 'Tell her we said hi!' }],
  pass(n) {
    return [
      { id: 'go', who: 'hero', mood: 'half', text: "We'll go round, if that's all right.", pre: 0.2 },
      { id: 'look', who: 'haru', text: n ? "I'm going to look at the tree again." : "I'm going to look at this tree for a while." },
      { id: 'ta', who: 'mage', mood: 'happy', text: 'Thank you!' },
      { id: 'none', who: 'haru', text: "There's nobody there." },
    ];
  },
  get CHOICES() { return this.phase2 ? this.kinds.filter(k => k !== 'haru').sort((a, b) => GT_WHO.indexOf(a) - GT_WHO.indexOf(b)).map(k => ({ label: `${k === 'hero' ? heroName() : KITS[k].name}'s ${gateThing(k)}`, go: 'edge', k })) : this.CH1; },
  CH1: [
    { label: 'Ask for a match', sub: 'A hard fight. The run goes on after a win or a loss', go: 'fight' },
    { label: 'Read him his letter', sub: 'No fight. He sharpens one weapon: 12% more damage for the next 3 fights', go: 'letter' },
    { label: 'Go round the gate', sub: 'Nothing gained, nothing lost', go: 'pass' },
  ],
  rowsXY() { return this.phase2 ? this.CHOICES.map((c, i) => ({ x: 200, y: XR.BAR + 70 + i * 32, w: 240, h: 27 })) : Crossroads.rowsXY.call(this); },

  // ---------------------------------------------------------------- the clock
  // (2026-12-23, the user: "make sure it flows naturally") an answer comes sooner after a line than in the other scenes, soonest of all when it's a few words
  cast(L) { const C = Crossroads.cast.call(this, L); return C.map((l, i) => { const n = C[i + 1]; return l.hold != null || !n || n.who === l.who || n.pre ? l : Object.assign({}, l, { hold: n.text.split(' ').length <= 4 ? -0.5 : -0.3 }); }); },
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind)), past = gatePast(), S = GT_AT.seat;
    this.kinds = GT_ORDER.filter(k => here.includes(k)).concat('haru'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.fx0 = Fx.list; Fx.list = [];
    this.first = !(past && past.how); this.past = past || {}; this.phase2 = 0; this.who = null; this.TF = {};
    this.v = { x: S[0], y: S[1], lift: 0, art: ART.haru, u: { id: 0, kind: 'haru', side: 'enemy', x: S[0], y: S[1], mem: {} } }; this.st = {}; this.stK = null;
    this.K = [{ t: -9, p: 'seat', d: 0 }]; this.X = [{ t0: -9, t1: -8.9, x: S[0], y: S[1], fl: 1 }]; this.SF = [];
    this.LINES = this.cast(this.first ? this.FIRST : this.again(this.past)); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { for (let i = this.LINES.length - 1; i >= 0; i--) if (this.LINES[i].id === id) return i; return -1; },
  St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.off = T.knock = T.back = T.past = T.take = T.home = T.work = T.done = T.b = Infinity;
    this.wait = (i, t) => {
      if (i === this.li('shut')) return Math.max(t, 3.4); if (i === this.li('closed')) return Math.max(t, T.arrive - 0.4);
      if (this.first && this.here('duelist')) {
        if (i === this.li('busy')) { T.off = this.S[this.li('wall')] + 0.6; T.knock = Math.max(t + 0.3, T.off + this.simD() + 0.3); return T.knock + 1; }
        if (i === this.li('sorry')) { T.back = this.S[this.li('come')] + 1.4; return Math.max(t, T.back + 2.2); }
      } return t;
    };
    this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
    // his tea, all through it
    this.tea(1.6); this.act(this.St('closed') - 0.15, 'seatL', 0.3); if (this.first) { this.tea(this.St('round') - 0.1); this.act(this.St('come') - 0.1, 'seatO', 0.25, 1.8); this.act(this.St('match') - 0.1, 'seatO', 0.25, 1.6); this.tea(this.St('know') - 0.2); this.act(this.St('morn') - 0.1, 'seatL', 0.25, 1.8); this.act(this.St('open') - 0.1, 'seatL', 0.25, 1.6); this.act(this.St('nine') - 0.1, 'seatP', 0.3, 2.4); this.act(this.St('now') - 0.1, 'seatO', 0.25, 2); } else { this.act(this.St('closed') - 0.1, 'seatL', 0.25, 1.6); this.act(this.St('ask') - 0.1, 'seatO', 0.25, 2); }
    if (T.knock < 1e6) for (const d of [0, 0.16, 0.32]) this.sf('gtKnock', T.knock + d);
  },
  // (how long Simon takes to get behind the gate from where he stands)
  simPath() { return [GT_AT.stop.duelist].concat(GT_ROUND, [GT_BACK]); },
  simD() { const P = this.smoothPath(this.simPath()); let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return d / 40 + 0.4; },
  tea(t) { if (!(t < 1e6)) return t; this.act(t, 'rchA', 0.3); this.sf('hrCup', t + 0.34); this.act(t + 0.34, 'cupUp', 0.02); this.act(t + 0.4, 'sip', 0.35); this.sf('hrSip', t + 0.8); this.act(t + 1.4, 'cupUp', 0.3); this.act(t + 1.75, 'rchC', 0.25); this.sf('hrCup', t + 2); this.act(t + 2.02, 'rchA', 0.02); this.act(t + 2.1, 'seat', 0.3); return t + 2.4; },
  // onto his feet, and to a place: t0, where, which way he faces there
  walkTo(t, [x, y], fl, up) { if (up) { this.act(t, 'rise', 0.25); this.sf('hrCloth', t); t += 0.3; } const A = this.X[this.X.length - 1], d = Math.max(0.35, Math.hypot(x - A.x, y - A.y) / 34); this.act(t, 'idle', 0.25); this.X.push({ t0: t, t1: t + d, x, y, fl, run: 1 }); for (let u = 0.2, i = 0; u < d; u += 0.36, i++) this.sf('hrStep', t + u, { i: i % 2 }); return t + d; },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length, at = id => this.li(id); T.b = t;
    if (go === 'edge') { this.who = this.picked && this.picked.k || 'hero'; this.LINES = this.LINES.concat(this.cast(this.EDGE[this.who].concat(this.BYE))); this.phase2 = 2; }
    else { this.go = go; this.LINES = this.LINES.concat(this.cast(go === 'fight' ? (this.past.won || this.past.lost ? this.FIGHTB : this.FIGHT) : go === 'letter' ? this.letter(this.past) : this.pass(this.past.walked))); }
    this.wait = (i, u) => {
      if (i < i0) return u;
      if (go === 'fight' && i === at('mind')) { T.up = this.walkTo(Math.max(this.S[at('tea')] + 3.4, u - 0.3), GT_AT.stand, 1, true); return Math.max(u, T.up + 0.3); }
      if (go === 'letter') { if (i === at('d1')) { const b = this.walkTo(this.S[at('over')] + 1, GT_AT.tree, 0, true); T.take = this.S[at('over')] + 1.5; T.letter = T.take + 2.1; return Math.max(u, b, T.letter + 1.1); } if (i === at('owe') || i === at('thanks')) { if (T.home > 1e6) { T.home = this.walkTo(u + 0.1, GT_AT.stand, 1, false); return u + 0.5; } } }
      if (go === 'edge') { if (i === at('f1')) { T.give = this.E[at('e3')] + 0.1; T.work = T.give + 0.7; T.done = T.work + 3; return T.done + 0.5; } if (i === at('write')) T.ret = this.S[at('f1')] + 0.5; }
      if (go === 'pass') { if (i === at('look')) this.walkTo(u + 0.9, GT_AT.tree, 0, true); if (i === at('ta')) { T.past = this.S[at('look')] + 1.9; return Math.max(u, T.past + 7.2); } }
      return u;
    };
    const end = this.times(i0, t); this.phase = 'branch'; this.out = end; this.len = end + 1;
    if (go === 'fight') { this.tea(this.St('tea') + 0.9); this.act(this.out - 0.2, 'bow', 0.3); this.out += 0.5; this.len = this.out + 1; }
    if (go === 'letter') { for (const id of ['r1', 'r3', 'r4']) if (this.St(id) < 1e6 && this.LINES[at(id)].text !== '...') this.act(this.St(id) - 0.05, 'chin', 0.2, 1, 'idle'); this.sf('hrPaper', T.letter); this.sf('hrPaper', T.letter + 0.4, { i: 1 }); if (/hat/.test(this.LINES[at('hat')].text) || at('ps') >= 0) this.act(this.St('hat') - 0.1, 'brim', 0.25, 1.5, 'idle'); this.sf('hrPaper', this.En('hat') + 0.2); T.fold = this.En('hat') + 0.2; T.sit = this.sitDown(this.St(at('one') >= 0 ? 'wrong' : 'owe') - 0.2); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity; this.phase = 'talk2'; }
    if (go === 'edge') { this.act(T.give, 'seatO', 0.2); this.act(T.give + 0.5, 'grA', 0.2); for (let k = 0; k < 5; k++) { const u = T.work + 0.2 + k * 0.54; this.act(u, 'grB', 0.3); this.sf('gtHone', u, { i: k }); this.act(u + 0.34, 'grA', 0.18); } this.act(T.done, 'seatO', 0.3, 1.6); }
  },
  sitDown(t) { t = Math.max(t, this.T.home + 0.1); const b = this.walkTo(t, GT_AT.seat, 1, false); this.act(b, 'rise', 0.15); this.act(b + 0.15, 'seat', 0.25); this.sf('hrCloth', b + 0.1); return b + 0.4; },

  // ---------------------------------------------------------------- him: a pose by the clock, and where he's walking
  get PO() {
    if (this.PO_) return this.PO_; const P = {}, H = HR_POSES, AR = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h }), D = (n, b, o) => { P[n] = Object.assign({}, H[b], o); };
    for (const n of ['idle', 'rchA', 'cupUp', 'sip', 'rise', 'brim']) P[n] = Object.assign({}, H[n]);
    D('seat', 'tuck', Object.assign({ lean: 0, tip: 3 }, AR(0, -25, 8, -20, 8, -25, 12, -20))); D('seatL', 'tuck', Object.assign({ lean: 0, tip: -3 }, AR(0, -25, 8, -20, 8, -25, 12, -20))); D('seatO', 'tuck', Object.assign({ lean: 1, tip: 0 }, AR(0, -25, 8, -20, 9, -25, 18, -27))); D('seatP', 'tuck', Object.assign({ lean: -1, tip: 8 }, AR(-6, -26, -9, -18, 8, -25, 12, -20)));          // (seatP: a hand on the letter beside him)
    D('rchC', 'rchA', { cup: 1 }); D('chin', 'idle', { tip: -6 }); D('bow', 'idle', { lean: 7, tip: 16, drop: 1 }); D('grA', 'tuck', Object.assign({ lean: 2, tip: 14 }, AR(-3, -24, 3, -18, 8, -24, 11, -20))); D('grB', 'tuck', Object.assign({ lean: 4, tip: 16 }, AR(-3, -24, 3, -18, 11, -25, 25, -20)));
    return (this.PO_ = P);
  },
  act(t, p, d = 0.25, back, then) { if (!(t < 1e6)) return; this.K.push({ t, p, d }); if (back != null) this.K.push({ t: t + back, p: then || 'seat', d: 0.3 }); this.K.sort((a, b) => a.t - b.t); },
  poseAt: RoomTwo.poseAt, sf: RoomTwo.sf,
  himNow(t) {
    const v = this.v, p = this.poseAt(t); let x = GT_AT.seat[0], y = GT_AT.seat[1], fl = 1, on = 0, gone = 0; for (const M of this.X) if (t >= M.t0) { const k = clamp((t - M.t0) / Math.max(0.001, M.t1 - M.t0), 0, 1), e = lerp(k, smooth(k), 0.5), x1 = lerp(x, M.x, e), y1 = lerp(y, M.y, e), dx = M.x - x; if (k < 1 && M.run) { on = Math.min(1, k * 8, (1 - k) * 8); gone = Math.hypot(M.x - x, M.y - y) * e; } fl = k < 1 && Math.abs(dx) > 3 ? (dx < 0 ? 1 : 0) : M.fl; x = x1; y = y1; }
    if (on) { const ph = gone / 4.6, a = 8 * on; p.ff = lerp(p.ff, 1 + a * Math.cos(ph), on); p.fb = lerp(p.fb, 1 - a * Math.cos(ph), on); p.ffy = Math.max(0, Math.sin(ph)) * 2.4 * on; p.fby = Math.max(0, -Math.sin(ph)) * 2.4 * on; p.drop += 0.8 * Math.abs(Math.cos(ph)) * on; p.lean += on; }
    if (Math.floor(t * 10) % 40 >= 20) p.lHy += p.drop > 9 ? 0 : 1; p.sy += Math.round(0.8 * Math.sin(t * 1.3) + 0.5 * Math.sin(t * 2.9) - 3 * on); p.fl = fl; v.x = x; v.y = y; v.lift = 0; v.p = p; const G = castRig(HRB, p); this.hR = jgWorld(v, p, G.hand); this.hL = jgWorld(v, p, G.handL); this.cupOut = p.cup > 0.5;
    jgAngles(v, p, jgChain(v, 'hrTail', jgWorld(v, p, hrNape(p, G)), HR_SN, HR_SL, t, { drag: 0.92, g: 0.11, wind: 0.045 }), 's', HR_SN); const key = Object.values(p).map(q => Math.round(q * 4)).join(); if (key !== this.stK) { this.stK = key; ART.haru.draw(p, this.st, {}); }
  },

  // ---------------------------------------------------------------- where everyone is
  spot(k) { return GT_AT.stop[k]; },
  pathIn(k) { const [x, y] = this.spot(k); return [[x - 150, y + 8], [x - 60, y + 4], [x, y]]; },
  way(w) { return Object.assign(w, { dir: w.on > 0.05 && w.dx < -0.5 ? -1 : 1 }); },
  place(k, t) {
    const T = this.T; if (k === 'haru') return { x: this.v.x, y: this.v.y, dir: -1, gone: 0, on: 0 }; const [x, y] = this.spot(k), n = GT_ORDER.indexOf(k), RV = L => L.slice().reverse();
    if (this.go === 'pass' && t > T.past) { const o = { healer: 0, mage: 1, duelist: 2, hero: 3, archer: 4 }[k]; return this.way(this.walk(t, T.past + 0.4 * o, [[x, y]].concat(GT_ROUND.map(([a, b]) => [a, b]), [[GT_BACK[0] + 40 - o * 14, GT_BACK[1]]]), 46)); }
    if (k === 'duelist' && t > T.back) return this.way(this.walk(t, T.back, RV(this.simPath()), 46)); if (k === 'duelist' && t > T.off) return this.way(this.walk(t, T.off, this.simPath(), 40));
    if (k === 'mage' && t > T.take) { const [rx, ry] = GT_AT.read, m = [[x, y], [392, 300], [rx, ry]]; if (t > T.fold + 0.4) return this.way(this.walk(t, T.fold + 0.4, RV(m), 44)); return this.way(this.walk(t, T.take, m, 74)); }
    return Object.assign(this.walk(t, T.walk - 0.25 + 0.06 * n, this.pathIn(k), XR.V), { dir: 1 });
  },
  low() { return 0; },
  pose(k, t) {
    const T = this.T, p = Crossroads.pose.call(this, k, t); if (!p) return p;
    if (k === 'mage' && t > T.letter) { const e = this.ev(t, T.letter, T.fold + 0.1, 0.3, 0.35); p.rEx = lerp(p.rEx, 3, e); p.rEy = lerp(p.rEy, -15, e); p.rHx = lerp(p.rHx, 9, e); p.rHy = lerp(p.rHy, -17, e); p.lEx = lerp(p.lEx, 8, e); p.lEy = lerp(p.lEy, -16, e); p.lHx = lerp(p.lHx, 14, e); p.lHy = lerp(p.lHy, -18, e); p.bx = lerp(p.bx, 0, e); p.by = lerp(p.by, -14, e); p.tip += 6 * e; }
    if (this.go === 'pass' && t > T.past && k !== 'mage') { const C = this.P[k]; p.drop += 2 * C.on; p.lean += 2 * C.on; }          // (on tiptoe)
    if (this.lent(k, t)) return Object.assign({}, p, k === 'mage' ? { nob: 1 } : k === 'healer' ? { noLamp: 1 } : { lent: 1 });
    return p;
  },
  // (whoever has given him theirs is without it until it's back in their hands: her book, the lantern off its crook, the rapier, his sword)
  lent(k, t) { return this.phase2 === 2 && this.who === k && k !== 'archer' && t > this.T.give && t < this.T.ret + 0.45; },
  heroSprite(t) {
    const st = Crossroads.heroSprite.call(this, t), S = this.seats.hero; if (!this.lent('hero', t)) return st;
    if (S.key !== 'lent' + S.tick) { S.key = 'lent' + S.tick; GC.hunterFrame(S.st, S.J, heroSwordPal(), Object.assign({}, S.f, { sheathed: 'down' }), { rim: '#ffd6a8' }); } return st;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6 && (at > 0 || !K.length)) K.push([at, { x, y, z }]); }, W = [380, 214, 1.35], ALL = [412, 236, 1.75], HIM = [474, 246, 2.3], GATE = [300, 146, 2.1], BOX = [448, 158, 2.1], TREE = [488, 246, 2.15];
    k(T.arrive - 3, 330, 190, 1.3); k(T.arrive - 1, 330, 190, 1.3); const c = this.St('closed'); k(c - 0.3, ...W); k(c + 0.6, ...HIM); k(this.En('closed'), ...HIM); k(this.En('closed') + 0.8, ...ALL);
    if (this.first) {
      if (T.knock < 1e6) { k(T.knock - 1.1, ...ALL); k(T.knock - 0.1, ...GATE); k(this.En('side'), ...GATE); k(this.En('side') + 0.7, ...HIM); k(this.St('come') + 1.3, ...HIM); k(this.St('come') + 2.2, 262, 206, 1.95); k(this.En('sorry') - 0.3, 262, 206, 1.95); k(this.En('sorry') + 0.7, ...ALL); }
      k(this.St('boy') - 0.1, ...ALL); k(this.St('boy') + 1, ...HIM); k(this.En('went'), ...HIM); k(this.St('post') + 0.6, ...BOX); k(this.St('mum') + 0.5, ...BOX); k(this.St('mum') + 1.6, 510, 190, 1.6); k(this.En('mum'), 510, 180, 1.6); k(this.En('mum') + 0.8, ...ALL); k(this.St('nine') - 0.1, ...ALL); k(this.St('nine') + 0.8, ...HIM); k(this.En('nine') + 0.1, ...HIM); k(this.En('nine') + 1.1, ...ALL);
    }
    k((T.choice0 || T.choice) - 0.95, ...ALL); k((T.choice0 || T.choice) + 0.3, ...W);
    if (this.go) k(this.b0, ...W);
    if (this.go === 'fight') { k(this.b0 + 1, ...ALL); k(this.St('tea') + 0.9, ...HIM); k(this.En('tea') + 1.4, ...HIM); k(T.up + 0.4, ...ALL); k(this.out, 380, 230, 1.5); }
    if (this.go === 'letter') { k(this.b0 + 1, ...ALL); k(T.take + 0.6, ...ALL); k(T.letter + 0.4, ...TREE); k(this.St('hat') - 0.3, ...TREE); k(this.St('hat') + 0.6, 512, 248, 2.6); k(this.En('hat') + 0.1, 512, 248, 2.6); k(this.En('hat') + 1.1, ...ALL); k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); if (this.phase2 === 2) { k(T.b, ...W); k(T.b + 0.8, ...ALL); k(T.give, ...ALL); k(T.give + 0.9, 508, 250, 2.9); k(T.done, 508, 250, 2.9); k(T.done + 0.9, ...ALL); } }
    if (this.go === 'pass') { k(this.b0 + 0.9, ...ALL); k(T.past + 0.6, ...ALL); k(T.past + 2.2, 330, 214, 1.55); k(this.St('none') - 0.3, 330, 214, 1.55); k(this.St('none') + 0.7, 486, 240, 2); }
    const F = { x: lead + 60, y: 214, z: 1.5 }; if (t < K[0][0]) return F; K[0][1] = F;
    this.easePans(K);
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- one frame
  sounds(t) { for (const s of this.SF) if (!s.done && t >= s.at) { s.done = true; if (t < s.at + 0.4) Sfx.play(s.id, 0, s.o); } if (this.go && isFinite(this.out)) this.cue('fade', this.out, 'whoosh'); },
  sprite(kind, t) {
    if (kind === 'haru') { this.himNow(t); return this.st; }
    if (kind === 'duelist' && !this.seats.duelist) this.seats.duelist = { v: { x: 0, y: 0, lift: 0, art: Object.assign(Object.create(ART.duelist), { draw: (p, st, o) => ART.duelist.draw(p, st, p.lent ? Object.assign({}, o, { noBlade: true }) : o) }) }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },
  drawBench(q) {
    const [x, y] = GT_AT.bench, B = hrPic('bench'), T = this.T, t = this.t; q.imageSmoothingEnabled = false; q.globalAlpha = 0.35; q.fillStyle = '#05060c'; q.fillRect(x - 19, y, 38, 2); q.globalAlpha = 1; q.drawImage(B.c, x + B.ox, y + B.oy); if (!this.cupOut) { const C = hrPic('cup'); q.drawImage(C.c, x + 13 + C.ox, y - 11 + C.oy); }
    if (!(t > T.letter - 0.2)) { q.fillStyle = '#8480a0'; q.fillRect(x + 1, y - 13, 9, 2); q.fillStyle = '#f0eef8'; q.fillRect(x + 1, y - 14, 9, 1); q.fillStyle = '#b83c70'; q.fillRect(x + 5, y - 14, 1, 1); }          // (the letter)
  },
  drawTree(q) { const C = hrTreeUp(this.TF, 0); q.imageSmoothingEnabled = false; q.globalAlpha = 0.4; q.fillStyle = '#05060c'; q.fillRect(HR_TREE.x - 24, HR_TREE.y + 2, 52, 3); q.globalAlpha = 1; for (let i = 0; i < 3; i++) q.drawImage(C[i], -HR_OX, 0); },
  // the letter in Sophie's hands; the weapon he's been given, and the light coming off its edge
  drawHeld(q, t) {
    const T = this.T, R = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); }; if (t > T.letter - 0.2 && t < T.fold + 0.5 && this.P.mage) { const C = this.P.mage, k = clamp((t - T.letter) / 0.35, 0, 1), o = 1 - clamp((t - T.fold) / 0.3, 0, 1), h = Math.max(2, Math.round(11 * Math.min(k, o))), x = C.x + 12, y = C.y - 20 - h / 2; R(x - 5, y - 1, 11, h + 2, '#4a4460'); R(x - 4, y, 9, h, '#f0eef8'); for (let i = 2; i < h - 1; i += 2) R(x - 3, y + i, 5 + (i % 4 ? 2 : 0), 1, '#8480a0'); }
    if (!(this.phase2 === 2 && t > T.give && t < T.ret + 0.45)) return; const w = this.who, G = this.P[w], a = { x: G.x + 9, y: G.y - 22 }, L = { x: this.hR.x - 6, y: this.hR.y }, out = t > T.ret, k = smooth(clamp((t - (out ? T.ret : T.give)) / 0.45, 0, 1)), p = out ? L : a, e = out ? a : L, x = lerp(p.x, e.x, k), y = lerp(p.y, e.y, k) - 34 * k * (1 - k), an = (w === 'archer' ? -0.05 : -0.1) + (k < 1 ? 1.2 * Math.sin(Math.PI * k) * (out ? 1 : -1) : 0);
    q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(an); const B = (u, v, ww, h, c) => { q.fillStyle = c; q.fillRect(u, v, ww, h); };
    if (w === 'hero' || w === 'duelist') { const n = w === 'hero' ? 30 : 32, h = w === 'hero' ? 3 : 1; B(-n + 5, -h, n + 7, h + 2, '#141020'); B(-n + 6, 1 - h, n - 4, h, '#8494b8'); B(-n + 6, 1 - h, n - 4, 1, '#f4f8ff'); B(3, -4, 2, 8, '#e4bc60'); B(5, -1, 6, 2, '#4a3040'); }
    else if (w === 'archer') for (let i = 0; i < 3; i++) { B(-14, -3 + i * 3, 26, 1, '#a07448'); B(-18, -3 + i * 3 - 1, 4, 2, '#d4def2'); B(9, -4 + i * 3, 4, 3, i === 1 ? '#6a4c30' : '#c8505a'); }
    else if (w === 'mage') { B(-8, -10, 16, 13, '#1c1230'); B(-7, -9, 14, 11, '#8c3048'); B(-7, 1, 14, 1, '#f0e8d0'); B(-3, -7, 6, 6, '#e4bc60'); for (const [u, v] of [[-7, -9], [5, -9], [-7, 0], [5, 0]]) B(u, v, 2, 2, '#ffe8b0'); }
    else { B(-5, -12, 10, 14, '#1c1018'); B(-4, -10, 8, 10, '#ffc864'); B(-2, -8, 4, 6, '#fff4c8'); B(-5, -12, 10, 2, '#a87c34'); B(-5, 0, 10, 2, '#a87c34'); B(3, -6, 1, 3, '#5a3c14'); }
    q.restore();
    if (k >= 1 && !out) { const H = this.hL; R(this.hR.x - 2, this.hR.y - 1, 3, 3, '#e8bc98'); R(this.hR.x - 2, this.hR.y + 1, 3, 1, '#a87058'); if (t < T.done) { R(H.x - 3, H.y - 1, 6, 3, '#3c3850'); R(H.x - 2, H.y - 1, 5, 1, '#a8a4c0'); R(H.x - 1, H.y - 3, 3, 2, '#e8bc98'); } }          // (one hand holds it, the other has the stone)
    for (let i = 0; i < 5; i++) { const s = t - T.work - 0.2 - i * 0.54; if (s < 0 || s > 0.4) continue; const X = this.hL.x + 2; for (let j = 0; j < 7; j++) { const z = clamp(s - j * 0.025, 0, 0.26) / 0.26; if (z > 0 && z < 1) R(X - 4 - 13 * z * hash2(j, i, 61), this.hL.y - 1 - 12 * z * (hash2(i, j, 62) - 0.1) + 14 * z * z, j % 3 ? 1 : 2, 1, z < 0.4 ? '#ffffff' : z < 0.7 ? '#ffd890' : '#d8784c'); } }
    if (t > T.done && t < T.done + 0.4) { const u = (t - T.done) / 0.4, X = L.x + (w === 'mage' || w === 'healer' ? lerp(-7, 7, u) : lerp(-26, 8, u)), n = Math.round(5 * Math.sin(Math.PI * u)); R(X - n, L.y, n * 2 + 1, 1, '#ffffff'); R(X, L.y - n, 1, n * 2 + 1, '#ffffff'); }
  },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if ((this.phase === 'intro' || this.phase === 'talk2') && t >= T.choice) { if (this.phase === 'talk2') this.phase2 = 1; else T.choice0 = T.choice; this.sel = 0; this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.sounds(t); const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); } this.P.haru = this.place('haru', t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use('uppergate');
    const g = Lens.begin(); Stage.draw(g); Lens.chunky(q => ugNight(q, 0, t)); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => { this.drawTree(q); Fx.drawFloor(q, t); });
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w), hid = s => s.at.y < UG.base - 1, CL = f => { g.save(); g.beginPath(); g.rect(-50, -50, UG.L - 9 + 50, 500); g.rect(UG.R + 9, -50, 400, 500); g.clip(); f(); g.restore(); };          // (whoever is behind the gate isn't seen through it)
    const beat = this.stageReaction(t, all);
    for (const s of all) { const L = Light.at(s.at.x), f = () => sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); if (hid(s)) CL(f); else f(); }
    const D = all.map(s => ({ y: s.at.y, f: () => { const A = Light.at(s.at.x), f = () => sprDraw(g, s.st, s.at.x, s.yDraw ?? s.at.y, Object.assign({ shade: A.shade, rimL: A.rimL, rimR: A.rimR }, s.k === 'haru' ? { flip: this.v.p.fl > 0.5 } : {})); if (hid(s)) CL(f); else f(); } })); D.push({ y: GT_AT.bench[1], f: () => Lens.chunky(q => this.drawBench(q)) });
    D.sort((a, b) => a.y - b.y).forEach(d => d.f());
    Lens.chunky(q => { this.drawHeld(q, t); this.drawPetals(q, t); Fx.draw(q, t); }); this.drawReaction(beat); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  drawPetals(q, t) { for (let i = 0; i < 7; i++) { const h = k => jgH(i, 71, k), k = (t / (7 + 4 * h(1)) + h(2)) % 1; hrPet(q, 420 + 200 * h(3) - 120 * k + 12 * Math.sin(t * (0.8 + h(4)) + i), lerp(120 + 40 * h(5), 300, k), t * 4 + i, 0.8 * Math.min(1, k * 8, (1 - k) * 8)); } q.globalAlpha = 1; },          // (a few left over from this morning)
  pick(i) { if (App.wall - this.chooseT < 0.35) return; if (!this.phase2) this.b0 = this.clock(); Crossroads.pick.call(this, i); },
  key(code) {
    if (this.phase === 'talk2') {          // (the second lot of talk before a choice: the same keys, stopping at it)
      const t = this.clock(), T = this.T; if (DODGE_KEYS.has(code)) { Sfx.play('uiBack'); this.t0 = App.wall - T.choice; return true; } if (!ACT_KEYS.has(code)) return true;
      return this.readAhead(t, T.choice);
    } return Crossroads.key.call(this, code);
  },
  end() { Fx.list = this.fx0 || []; this.SF = []; Crossroads.end.call(this); },
}));
const GT_WHO = ['hero', 'mage', 'duelist', 'archer', 'healer'];

Object.assign(SOUNDS, {
  gtKnock(S, t) { S.thump(t, { f0: 190, f1: 96, dur: 0.1, gain: 0.55 }); S.burst(t, { dur: 0.02, f: 620, q: 1.6, gain: 0.3 }); S.noise(t + 0.01, 0.08, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.12, attack: 0.002 }); },
  gtHone(S, t, o = {}) { S.noise(t, 0.3, { filter: 'bandpass', f0: 2600 + 160 * (o.i || 0), f1: 5200 + 260 * (o.i || 0), q: 5, gain: 0.13, attack: 0.05 }); S.tone(t + 0.26, 0.4, { type: 'sine', f0: 2900 + 120 * (o.i || 0), f1: 2890 + 120 * (o.i || 0), gain: 0.025, attack: 0.002 }); },
});
