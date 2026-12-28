'use strict';
// ROOM FOR TWO (plan 72, section 2.7; 2026-12-23): how the Climber is met. Built on the crossroads scene (js/crossroads.js). What each way
// through it gives: js/roomfortwo.js. Their body: js/foes/climber.js. The place and the camp: js/fields-seafloor.js.
//
//   - on the dry sea floor (area 4's first act since 2026-12-24; before that, a piece of it across the stair in area 3), a boat on its side. Somebody has a tent up beside it, and soup on. There
//     is a number on the boat, painted with great care, and older ones crossed out under it. Everyone trips on the rope;
//   - CLIMBERS' RULE: the lid goes on, the pack goes on, and it comes round over everybody's heads twice. That is the fight;
//   - SHARE THE SOUP: they sit along the log, the bowls go down the row from hand to hand, and the map gets drawn on. What's said about it
//     is true: the ? stops are turned over first (rmTruth), and the line is picked by what one of them was;
//   - WALK ON: they fold up the entire camp in four seconds and are ahead of you at the next stop with it all put up again. The fight
//     can still be had there ('fight2'), on the stair itself;
//   - met before: the number has gone up by one for every run of yours, and they remember how it went.
const RM_AT = {
  stop: { archer: [388, 283], hero: [362, 284], duelist: [338, 298], mage: [312, 284], healer: [288, 297] },
  seat: { archer: [474, 258], hero: [450, 255], mage: [427, 255], healer: [403, 254], duelist: [381, 258] },
  him: [541, 268], pack: [582, 247], fight: [452, 288], peg: [266, 309],          // (the Climber at the pot; the pack's middle, stood on the ground; where they stand in the fight; the peg of the rope)
};
const RM_ORDER = ['archer', 'duelist', 'hero', 'mage', 'healer'], RM_ROW = ['archer', 'hero', 'mage', 'healer', 'duelist'];          // (RM_ROW: along the log from the pot)
// numbers as they are said
const RM_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], RM_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const RM_TH = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
function rmNum(n) { n = Math.round(n); if (n > 999) return String(n); const h = Math.floor(n / 100), r = n % 100, a = r < 20 ? RM_ONES[r] : RM_TENS[Math.floor(r / 10)] + (r % 10 ? '-' + RM_ONES[r % 10] : ''); return (h ? RM_ONES[h] + ' hundred' + (r ? ' and ' : '') : '') + a; }
function rmNth(n) { const w = rmNum(n), m = w.match(/^(.*?)([a-z]+)$/); if (!m) return w + 'th'; const e = m[2]; return m[1] + (RM_TH[e] || (e.endsWith('y') ? e.slice(0, -1) + 'ieth' : e + 'th')); }
const rmCap = s => s[0].toUpperCase() + s.slice(1);

const RoomTwo = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ climber: 'THE CLIMBER' }),
  // what they make of how many times you've been up: the first of these that fits
  COUNT: [
    [8, n => [{ id: 'op', who: 'climber', text: `${rmCap(rmNum(n))}? That's quick! Who's been helping you?` }, { id: 'op2', who: 'mage', mood: 'happy', friends: { hero: 'soft' }, text: 'We have!' }]],
    [20, n => [{ id: 'op', who: 'climber', text: n === 12 ? 'I got lost on my twelfth. I went the wrong way for a day and a half.' : `${rmCap(rmNum(n))}! I got lost on my twelfth. I went the wrong way for a day and a half.` }, { id: 'op2', who: 'archer', mood: 'neutral', text: "There's only one way up." }, { id: 'op3', who: 'climber', text: 'I know.' }]],
    [60, n => [{ id: 'op', who: 'climber', text: `${rmCap(rmNum(n))}. That's about when I stopped bringing the chair.` }, { id: 'op2', who: 'duelist', mood: 'surprised', text: 'You brought a chair?' }, { id: 'op3', who: 'climber', text: 'It was a good chair.' }]],
    [Infinity, n => [{ id: 'op', who: 'climber', text: `${rmCap(rmNum(n))}! And nobody's told you to stop?` }, { id: 'op2', who: 'hero', mood: 'half', text: "Everybody's told me to stop." }, { id: 'op3', who: 'climber', text: 'Same!' }]],
  ],
  first1(n, N) {
    return [
      { id: 'sand', who: 'mage', mood: 'surprised', text: "There's a tent down here." },
      { id: 'boat', who: 'archer', mood: 'neutral', text: "There's a whole camp. The fire's lit." },
      { id: 'soup', who: 'duelist', mood: 'neutral', text: 'Can anyone else smell soup?' },
      { id: 'good', who: 'climber', friends: { mage: 'look' }, cueWord: "People", text: 'Oh, good! People!' },
      { id: 'rope', who: 'climber', text: 'Mind the rope. Everyone trips on the rope.' },
      { id: 'found', who: 'duelist', mood: 'flustered', friends: { mage: 'lean', archer: 'soft' }, cueWord: "Found", text: 'Found it.' },
      { id: 'how', who: 'climber', text: 'How many is this for you?' },
      { id: 'what', who: 'hero', mood: 'neutral', text: 'How many what?' },
      { id: 'runs', who: 'climber', friends: { hero: 'look' }, text: `Times up! This is my ${rmNth(N)}.` },
      { id: 'mine', who: 'hero', mood: 'half', text: n < 2 ? 'Oh. One.' : `${rmCap(rmNum(n))}, I think.` },
      ...this.COUNT.find(c => n <= c[0])[1](n),
      { id: 'or', who: 'climber', text: 'So! Do you want soup, or do you want to do the rule?', pre: 0.2 },
      { id: 'rule', who: 'archer', mood: 'neutral', text: 'What rule?' },
      { id: 'said', who: 'climber', text: "When two climbers meet on the way up, they fight once. Winner picks one of the loser's boons." },
      { id: 'made', who: 'healer', mood: 'tired', text: 'Who made that up?' },
      { id: 'me', who: 'climber', friends: { duelist: 'laugh' }, cueWord: "slow", text: "Me. It was a slow year. But it's good soup, too!" },
    ];
  },
  FIGHT: [
    { id: 'yes', who: 'hero', mood: 'determined', text: 'All right. Once.', pre: 0.2 },
    { id: 'thanks', who: 'climber', text: 'Really? Thank you! Most people just want the soup.' },
    { id: 'lose', who: 'archer', mood: 'neutral', text: 'What happens if we lose?' },
    { id: 'lend', who: 'climber', friends: { duelist: 'look' }, cueWord: "borrow", text: "I borrow one of yours. You'd still have it. I only want to see what it's like." },
    { id: 'lid', who: 'climber', text: "I'll put the lid on. This won't take long." },
    { id: 'rude', who: 'duelist', mood: 'neutral', text: 'Was that rude?' },
    { id: 'burns', who: 'climber', friends: { mage: 'breath', healer: 'look' }, cueWord: "burns", text: 'What? No! It burns if you leave it.' },
    { id: 'heads', who: 'climber', text: 'Is that everything? Mind your heads.' },
  ],
  FIGHTB: [
    { id: 'yes', who: 'hero', mood: 'determined', text: 'The rule.', pre: 0.2 },
    { id: 'lid', who: 'climber', text: "I'll put the lid on!" },
    { id: 'heads', who: 'climber', text: 'Is that everything? Mind your heads.' },
  ],
  FIGHT2: [
    { id: 'yes', who: 'hero', mood: 'half', text: 'Fine. The rule. Once.', pre: 0.2 },
    { id: 'thanks', who: 'climber', text: 'Really? Thank you! Give me four seconds.' },
    { id: 'three', who: 'mage', mood: 'happy', text: 'That was three!' },
    { id: 'heads', who: 'climber', text: 'Is that everything? Mind your heads.' },
  ],
  soup(first, T) {
    const L = first ? [
      { id: 'sit', who: 'climber', text: "Sit anywhere! Not there. That's wet.", pre: 0.2 },
      { id: 'wet', who: 'duelist', mood: 'flustered', text: "Ah. Could somebody lend me a dry coat?" },
      { id: 'nice', who: 'mage', mood: 'happy', text: "Oh, try this. What's in the soup?" },
      { id: 'weed', who: 'climber', text: "It's the seaweed. There's loads of it, and nobody else wants it." },
      { id: 'on', who: 'duelist', mood: 'smirk', text: "I'm sitting on some." },
      { id: 'beds', who: 'mage', mood: 'neutral', text: 'Why are there two beds?' },
      { id: 'case', who: 'climber', friends: { healer: 'bow' }, text: 'In case someone came! I only ever pictured one, though. The rest of you would be on the floor.' },
      { id: 'stay', who: 'healer', mood: 'neutral', text: "We can't stay the night." },
      { id: 'bowls', who: 'climber', text: "No, no. That's fine. I've only got the six bowls." },
    ] : [
      { id: 'sit', who: 'climber', text: "Sit anywhere! Not there, that's still wet.", pre: 0.2 },
      { id: 'wet', who: 'duelist', mood: 'flustered', text: "I know, I know. Same place I sat last time." },
      { id: 'nice', who: 'mage', mood: 'happy', text: "What's in it this time?" },
      { id: 'weed', who: 'climber', text: 'Seaweed!' },
    ];
    return L.concat([{ id: 'map', who: 'climber', text: 'Give me your map a second.' }], T, [{ id: 'bye', who: 'climber', text: "Thanks for stopping. Leave the bowls, I'll do them." }]);
  },
  walk1(n) {
    return n ? [
      { id: 'go', who: 'hero', mood: 'half', text: 'We should keep going.', pre: 0.2 },
      { id: 'luck', who: 'climber', text: 'See you in a minute!' },
      { id: 'did', who: 'archer', mood: 'neutral', text: "There they go." },
    ] : [
      { id: 'go', who: 'hero', mood: 'half', text: 'We should keep going.', pre: 0.2 },
      { id: 'luck', who: 'climber', text: "Oh, that's fine! Good luck up there!" },
      { id: 'did', who: 'archer', mood: 'surprised', friends: { mage: 'look' }, text: 'Did they just pack a tent?' },
      { id: 'pot', who: 'mage', react: 'jump', mood: 'surprised', text: 'And the pot!' },
    ];
  },
  walk2(n) {
    return n ? [
      { id: 'near', who: 'climber', text: "It's nearly done!" },
      { id: 'cnt', who: 'mage', mood: 'happy', text: 'I counted! It took them four seconds.' },
      { id: 'slow', who: 'climber', text: "Four? I'm getting slow." },
      { id: 'ask2', who: 'climber', text: "We could still do the rule. I'm all warmed up now." },
    ] : [
      { id: 'near', who: 'climber', text: "Soup's nearly done!" },
      { id: 'left', who: 'hero', mood: 'surprised', text: 'We just left you.' },
      { id: 'hope', who: 'climber', text: 'I know! I was hoping you\'d come this way.' },
      { id: 'only', who: 'hero', mood: 'half', text: "It's the only way." },
      { id: 'ask2', who: 'climber', text: "Lucky, then! We could still do the rule. I'm all warmed up now." },
    ];
  },
  PASS2: [
    { id: 'no', who: 'hero', mood: 'half', text: "We're going to keep walking.", pre: 0.2 },
    { id: 'next', who: 'climber', text: 'See you at the next one!' },
    { id: 'too', who: 'mage', mood: 'worried', text: "They're going to be at the next one too, aren't they?" },
    { id: 'yeah', who: 'hero', mood: 'tired', text: "Yeah. Want me to save you a place by the fire?" },
  ],
  again(P, n, N) {
    const L = [], say = (id, text, o) => L.push(Object.assign({ id, who: 'climber', text }, o)), talk = (id, who, mood, text) => L.push({ id, who, mood, text }), cards = (P.cards || []).length, times = (P.won || 0) + (P.lost || 0) + (P.soup || 0) + (P.walked || 0);
    talk('see', 'mage', 'happy', "It's the soup person!"); say('good', 'Mind the...'); talk('rope', 'duelist', 'half', 'The rope. I know.');
    if (P.how === 'won') { if (cards >= 10) { say('hi', "It's you! That's all ten now. I can hardly stand up."); talk('hi2', 'healer', 'worried', 'You could put some down.'); say('hi3', "But you picked them!"); } else if (cards) { say('hi', `It's you! I've been practising with the one you picked. ${CL_CARDS[P.cards[cards - 1]] ? CL_CARDS[P.cards[cards - 1]].name + '. It took me ages.' : ''}`); talk('hi2', 'hero', 'worried', 'How did that go?'); say('hi3', "You'll see!"); } else say('hi', "It's you! I've been practising."); }
    else if (P.how === 'lost') { say('hi', "You're all walking! Good. How's the arm?"); talk('hi2', 'healer', 'neutral', 'It came back.'); say('hi3', 'I said it would! ' + (P.lent ? "I've still got the one I borrowed." : '')); }
    else if (P.how === 'soup') { say('hi', "It's you! Was I right about the map?"); talk('hi2', 'hero', 'half', 'You were, actually.'); say('hi3', "Oh, good. I wasn't sure about one of them."); }
    else { say('hi', "You're stopping!"); talk('hi2', 'hero', 'embarrassed', 'It saves time.'); }
    say('runs', `My ${rmNth(N)}! What are you on?`); talk('mine', 'hero', 'neutral', `${rmCap(rmNum(n))}.`);
    if (times === 1) { say('op', "You're catching up!"); talk('op2', 'mage', 'neutral', "He can't be. You both go up one at a time."); say('op3', 'Oh. So we do.'); }
    say('ask', P.how === 'won' ? "Soup? Or the rule? You won last time, so I'm allowed to be better." : 'Soup, or the rule?'); return L;
  },
  // what is said over the map. The ? stops on it are turned over first, so it's true
  truth() {
    const s = Run.s, L = []; this.seenN = 0; if (!s || !s.map) return [{ id: 'mark', who: 'climber', text: "There. I've done all the ones I could remember." }];
    const Q = Object.values(s.map.nodes).filter(q => q.type === 'unknown' && !q.shown), at = s.map.nodes[s.at], E = s.map.edges, reach = new Set(), go = [s.at]; while (go.length) for (const c of E[go.pop()] || []) if (!reach.has(c)) { reach.add(c); go.push(c); }
    if (Q.length) RE.reveal(s); this.seenN = Q.length; const A = Q.filter(q => reach.has(q.id) && (!at || q.row > at.row)).sort((a, b) => a.row - b.row), q = A[0];
    if (!q) { L.push({ id: 'mark', who: 'climber', text: Q.length ? "Oh, these ones are all behind you. I've done them anyway." : "You've got it all marked already. That's a good map." }, { id: 'fact', who: 'climber', text: "There's always a campfire right before the big one. I don't know who lights them." }, { id: 'ask', who: 'archer', mood: 'neutral', text: "It isn't you?" }, { id: 'isnt', who: 'climber', text: 'I thought it was you lot.' }); return L; }
    const ty = q.type === 'event' && q.secret ? 'event' : q.type, W = { fight: "Something's hiding in this one. You can hear it breathing.", elite: "Don't walk into this one with your eyes shut. It's a big one.", treasure: "There's a chest in this one. I couldn't get it open.", rest: 'This one is a campfire. I left it tidy.', well: "There's a well in this one. It's only a bit strange.", smith: "This one is a smith. He'll want to look at your sword.", shop: "This one is a shop. I'm not allowed back in.", event: "Somebody is in this one. They looked busy." };
    L.push({ id: 'mark', who: 'climber', text: W[ty] || "There. I've done all the ones I could remember." }, { id: 'ask', who: 'archer', mood: 'neutral', text: 'How do you know?' }, { id: 'isnt', who: 'climber', text: 'I went in.' }); return L;
  },
  get CHOICES() { return this.phase2 ? this.CH2 : this.CH1; },
  CH1: [
    { label: "Climbers' rule", sub: 'A hard fight. You keep going whether you win or lose', go: 'fight' },
    { label: 'Share the soup', sub: "No fight. Everyone heals, and they mark the ? stops on your map", go: 'soup' },
    { label: 'Walk on', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ],
  CH2: [
    { label: "Climbers' rule", sub: 'A hard fight. You keep going whether you win or lose', go: 'fight2' },
    { label: 'Keep walking', sub: 'Nothing gained, nothing lost', go: 'pass2' },
  ],

  // ---------------------------------------------------------------- the clock
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind)), past = roomPast();
    this.kinds = RM_ORDER.filter(k => here.includes(k)).concat('climber'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.fx0 = Fx.list; Fx.list = [];
    this.first = !(past && past.how); this.past = past || {}; this.phase2 = 0; this.two = false; this.f2 = typeof actField === 'function' ? actField(s) : 'laststair'; this.n = (Bank.runs || 0) + 1; this.N = roomNumber(); SEA_N = this.N;
    SeaCamp.pics(); SeaCamp.reset(); this.v = { x: RM_AT.him[0], y: RM_AT.him[1], lift: 0, art: ART.climber, u: { id: 0, kind: 'climber', side: 'enemy', x: RM_AT.him[0], y: RM_AT.him[1], mem: {} } }; this.st = {}; this.stK = null;
    this.K = [{ t: -9, p: 'stir', d: 0 }]; this.X = [{ t0: -9, t1: -8.9, x: RM_AT.him[0], y: RM_AT.him[1], h: 0, fl: 1 }]; this.KP = []; this.SF = []; this.FL = [];
    this.LINES = this.cast(this.first ? this.first1(this.n, this.N) : this.again(this.past, this.n, this.N)); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { for (let i = this.LINES.length - 1; i >= 0; i--) if (this.LINES[i].id === id) return i; return -1; },          // (the last one of that name: a second branch can use the same)
  St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.b = T.sit = T.up = T.past = T.cut = T.trip = T.heads = T.lidOn = T.map = T.mapE = T.stare = T.ladle = Infinity; T.sw = []; T.got = {};
    this.wait = (i, t) => { if (i === this.li('sand') || i === this.li('see')) return Math.max(t, 2.4); if (i === this.li('good')) return Math.max(t, T.arrive - 0.6); if (i === this.li('found')) { T.trip = this.En('rope') + 0.5; return T.trip + 1.1; } return t; };
    this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity; if (!this.first) T.trip = Infinity;
    const g = this.St('good'); this.act(g - 0.15, 'look', 0.16); this.act(g + 0.1, 'wave', 0.2, this.first ? 1.7 : 1, 'stir'); this.sf('clWhoa', g - 0.1); const h = this.St('runs'); this.act(h - 0.1, 'point', 0.25, 2.3, 'open'); this.act(this.St(this.first ? 'or' : 'ask') - 0.1, 'open', 0.3); if (this.first) { this.act(this.St('how') - 0.1, 'open', 0.25); this.act(this.St('said') - 0.1, 'tell', 0.3, 2, 'open'); this.act(this.St('me') - 0.1, 'shrug', 0.25, 1.2, 'open'); } else { this.act(this.St('hi') - 0.1, 'open', 0.25); if (this.St('op3') < 1e6) this.act(this.St('op3') - 0.05, 'shrug', 0.25, 1.1, 'open'); }
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length, B = { fight: this.first || !(this.past.won || this.past.lost) ? this.FIGHT : this.FIGHTB, fight2: this.FIGHT2, pass2: this.PASS2, walk: this.walk1(this.past.walked) }[go] || this.soup(!this.past.soup, this.truth()); this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast(B)); const at = id => this.li(id);
    if (this.K[this.K.length - 1].p !== 'stir') this.act(t + 0.1, 'stir', 0.3);
    this.wait = (i, u) => {
      if (go === 'fight') { if (i === at('rude') || (i === at('heads') && at('rude') < 0)) { T.lidOn = this.S[at('lid')] + 0.9; T.on = this.packOn(this.S[at('lid')] + 1.5); if (at('rude') < 0) return Math.max(u, T.on + 0.6); } if (i === at('heads')) return Math.max(u, T.on + 0.5); }
      if (go === 'fight2') { if (i === at('three')) { T.on = this.packUp(this.E[at('thanks')] - 0.2); return Math.max(u, T.on + 0.2); } if (i === at('heads')) return Math.max(u, T.on + 0.6); }
      if (go === 'soup') { if (i === at('sit')) T.sit = u + 0.7; if (i === at('wet')) return Math.max(u, T.sit + this.seatD('duelist') + 0.9); if (i === at('nice')) { T.ladle = this.E[at('wet')] + 0.1; return Math.max(u, this.ladle(T.ladle) + 1.6); } if (i === at('mark')) { T.map = this.S[at('map')] + 0.8; return Math.max(u, T.map + 3); } if (i === at('bye')) T.mapE = this.E[i - 1] - 0.4; }
      if (go === 'walk') { if (i === at('did')) { T.past = this.S[at('luck')] + 1; const e = this.packUp(this.En('luck') + 0.6); T.runs = e + 0.15; T.stare = e + 0.2; return e + 1.3; } }
      if (go === 'pass2') { if (i === at('next')) T.past = u + 1.1; if (i === at('too')) return Math.max(u, T.past + 1.6); }
      return u;
    };
    const end = this.times(i0, t); this.phase = 'branch'; this.out = end; this.len = end + 1;
    if (go === 'fight' || go === 'fight2') { this.sweep(this.St('heads') + 0.9); this.out = T.ready + 0.7; this.len = this.out + 1; if (go === 'fight') { this.act(this.St('thanks') - 0.1, 'open', 0.2, 1.4, 'stir'); if (at('lend') >= 0) this.act(this.St('lend') - 0.1, 'tell', 0.25, 2.2, 'stir'); } else this.act(this.St('thanks') - 0.1, 'open', 0.2); }
    if (go === 'soup') { this.act(this.St('sit') - 0.1, 'open', 0.2, 1.3, 'stir'); this.act(this.St('sit') + 1.4, 'tell', 0.16, 0.8, 'stir'); this.sitDown(this.gotAll + 0.5); T.up = Infinity; }
    if (go === 'walk') { this.act(this.St('luck') - 0.1, 'wave', 0.2, 1.5, 'stir'); this.dash(T.runs); T.cut = this.out + 0.6; this.len = T.cut; }
    if (go === 'pass2') this.act(this.St('next') - 0.1, 'wave', 0.2, 3, 'stir');
  },
  // walking on: the picture goes dark, and comes up again further on, with all of it in front of them
  further() {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.two = true; this.phase2 = 1; this.go = null; this.sel = 0; SeaCamp.reset({ seats: 0 }); this.K = [{ t: -9, p: 'stir', d: 0 }]; this.X = [{ t0: -9, t1: -8.9, x: RM_AT.him[0], y: RM_AT.him[1], h: 0, fl: 1 }]; this.KP = []; this.FL = []; this.P = {}; this.seats = {}; this.phase = 'intro';
    T.past = T.stare = T.runs = T.on = Infinity; T.walk = t + 0.5; T.arrive = T.walk + 150 / XR.V + 0.4; T.cut2 = t; this.LINES = this.LINES.concat(this.cast(this.walk2(this.past.walked))); this.wait = (i, u) => (i === i0 ? Math.max(u, T.arrive - 1.4) : u); this.times(i0, t); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
    const g = this.St('near'); this.act(g - 0.1, 'wave', 0.2, 2.2, 'stir'); this.act(this.St('hope') - 0.1, 'shrug', 0.2, 1.2, 'stir'); this.act(this.St('ask2') - 0.1, 'open', 0.3); if (this.St('slow') < 1e6) this.act(this.St('slow') - 0.1, 'look', 0.2, 1, 'stir');
  },

  // ---------------------------------------------------------------- them: a pose by the clock, a step or a run, and where the pack is
  get PO() {
    if (this.PO_) return this.PO_; const A = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h }), B = { ff: 6, fb: -5, drop: 1, lean: 1, tip: 0, pn: 1 }, P = {}, D = (n, o, a) => { P[n] = Object.assign({}, CAST_BASE, CL_BASE, B, o, a); };
    const OUT = A(9, -23, 16, -27, -4, -20, 3, -15);          // (the ladle hand over the pot, the other on their hip)
    D('stir', { lean: 5, tip: 7 }, OUT); D('look', { lean: 2, tip: -6, face: 3 }, OUT); D('open', { lean: 3, tip: -2, face: 0 }, Object.assign({}, OUT, A(9, -23, 16, -27, 9, -21, 16, -25))); D('wave', { lean: 0, tip: -6, face: 2 }, A(9, -23, 16, -27, 5, -32, 10, -43)); D('point', { lean: -3, tip: -16, face: 1 }, A(9, -23, 16, -27, 3, -34, 4, -47));
    D('tell', { lean: 5, tip: 2, face: 0 }, A(9, -23, 16, -27, 10, -24, 19, -29)); D('shrug', { lean: -1, tip: 5, face: 2 }, A(9, -22, 15, -28, -8, -23, -14, -29)); D('lid', { lean: 9, tip: 10, drop: 3 }, A(11, -23, 20, -25, 9, -22, 18, -24)); D('lid0', { lean: -2, tip: 2, drop: 2 }, A(6, -31, 9, -41, 2, -30, 5, -40));
    D('free', { lean: 1 }, A(-3, -20, 1, -14, 5, -20, 8, -14)); D('grab', { drop: 8, lean: 9, tip: 6, ff: 9, fb: -8 }, A(11, -19, 18, -15, 9, -18, 16, -12)); D('tug', { drop: 5, lean: -7, tip: -4, ff: 12, fb: -7, face: 2 }, A(7, -24, 14, -22, 5, -22, 13, -19)); D('high', { drop: -1, lean: -2, tip: -14, face: 1, ff: 6, fb: -6 }, A(7, -36, 9, -47, -3, -36, 0, -47)); D('push', { drop: 6, lean: 11, tip: 14, face: 2 }, A(11, -26, 17, -18, 8, -26, 15, -17)); D('kick', { lean: -6, tip: 2, ff: 18, ffy: 6, fb: -4 }, A(-6, -24, -12, -27, 6, -24, 12, -28));
    D('on', { pn: 0, drop: 5, lean: 5, tip: 4, ff: 8, fb: -7 }, A(8, -19, 8, -25, 5, -20, 8, -24)); D('worn', { pn: 0, lean: 2, ff: 5, fb: -5 }, A(8, -19, 8, -25, 5, -20, 8, -24)); D('peer', { pn: 0, lean: 7, tip: 6, face: 0, ff: 7, fb: -7, drop: 2 }, A(8, -19, 8, -25, 9, -26, 14, -32)); D('ready', { pn: 0, lean: 3, drop: 3, face: 4, ff: 8, fb: -7 }, A(8, -19, 8, -25, 5, -20, 8, -24)); D('hop', { ff: 9, fb: 4, ffy: 5, fby: 5, lean: -3 }, A(8, -26, 14, -31, -6, -26, -12, -30));
    const S = { pn: 0, pk: 1, px: -1, py: -14, pa: -90, air: 11.5, drop: 0, ff: 9, ffy: 2, fb: 4, fby: 1, lean: -1, tip: 0 }; D('sit', S, A(8, -20, 12, -23, 5, -17, 9, -20)); D('eat', Object.assign({}, S, { tip: 6, face: 2 }), A(8, -24, 10, -30, 5, -20, 9, -26)); D('read', Object.assign({}, S, { tip: 12, lean: 2 }), A(8, -21, 13, -22, 6, -19, 13, -19)); D('mark', Object.assign({}, S, { tip: 14, lean: 3 }), A(8, -22, 12, -25, 6, -19, 13, -19)); D('give', Object.assign({}, S, { tip: 0, lean: 4, face: 0 }), A(10, -22, 19, -23, 5, -17, 8, -14));
    return (this.PO_ = P);
  },
  // from t they are in pose p, got to over d; then in `then`, after `back`
  act(t, p, d = 0.25, back, then) { if (!(t < 1e6)) return; this.K.push({ t, p, d }); if (back != null) this.K.push({ t: t + back, p: then || 'stir', d: 0.3 }); this.K.sort((a, b) => a.t - b.t); },
  go1(t0, t1, x, y, fl, h = 0, run = 1) { const X = this.X, L = X[X.length - 1]; X.push({ t0, t1, x, y, fl: fl == null ? L.fl : fl, h, run }); return t1; },
  poseAt(t, n = this.K.length - 1, deep = 0) {
    const K = this.K; let i = n; while (i > 0 && K[i].t > t) i--; const P = this.PO[K[i].p]; if (!K[i].d || t >= K[i].t + K[i].d || !i || deep > 3) return Object.assign({}, P);
    const u = (t - K[i].t) / K[i].d, a = this.poseAt(K[i].t, i - 1, deep + 1); return poseMix(a, P, K[i].d < 0.2 ? 1 - (1 - u) * (1 - u) : smooth(u));
  },
  sf(id, at, o) { this.SF.push({ id, at, o }); },
  // where the pack is when it isn't on them: { x, y, a, t0, d } from t0 over d; `gone` when it's on their back or under them
  pk(t0, d, o) { this.KP.push(Object.assign({ t0, d }, o)); },
  packAt(t) { let P = { x: RM_AT.pack[0], y: RM_AT.pack[1], a: 0 }; for (const k of this.KP) if (t >= k.t0) { const u = k.d ? clamp((t - k.t0) / k.d, 0, 1) : 1; P = { x: lerp(P.x, k.x == null ? P.x : k.x, u), y: lerp(P.y, k.y == null ? P.y : k.y, u) - (k.h || 0) * 4 * u * (1 - u), a: lerp(P.a, k.a == null ? P.a : k.a, u), gone: k.gone && u >= 1, jolt: k.jolt && t - k.t0 < 0.3 ? Math.sin((t - k.t0) * 40) * 6 * (1 - (t - k.t0) / 0.3) : 0 }; } return P; },
  // the pack up off the ground, over their head and on. Returns when it's on. (they're at x, its left side, turned to it)
  heave(t) {
    const x = RM_AT.pack[0], y = RM_AT.pack[1]; this.act(t, 'grab', 0.2); this.sf('clBuckle', t + 0.1); this.act(t + 0.3, 'tug', 0.24); this.sf('clCreak', t + 0.3); this.pk(t + 0.32, 0.24, { x: x - 2, y: y - 2, a: -12 }); this.act(t + 0.66, 'high', 0.18); this.pk(t + 0.66, 0.2, { x: x - 18, y: y - 38, a: -50 }); this.pk(t + 0.86, 0.16, { x: x - 38, y: y - 8, a: -8, gone: true }); this.act(t + 0.98, 'on', 0.06);
    this.sf('clPackHit', t + 1.02); this.sf('clRattle', t + 1.04, { n: 14 }); this.jolt = t + 1.02; this.act(t + 1.4, 'worn', 0.25); return t + 1.3;
  },
  packOn(t) {
    this.act(t - 0.75, 'lid0', 0.16); this.act(t - 0.62, 'lid', 0.08); this.sf('rmLid', t - 0.58); this.FL.push({ id: 'lid', t: t - 0.58 }); this.act(t - 0.2, 'free', 0.25);
    this.go1(t, t + 0.75, RM_AT.pack[0] - 22, 268, 0, 0, 1); return this.heave(t + 0.8);
  },
  // the entire camp, in about four seconds. Every piece goes into the top of the pack (SeaCamp.fly)
  packUp(t) {
    const px = RM_AT.pack[0], top = RM_AT.pack[1] - 24, X = px - 22, put = (id, a, d) => { this.FL.push({ id, t: a, d, x: px, y: top }); this.sf('rmStuff', a + d - 0.04); this.pk(a + d, 0.001, { jolt: 1 }); };
    this.act(t, 'lid0', 0.14); this.act(t + 0.14, 'lid', 0.07); this.sf('rmLid', t + 0.18); this.FL.push({ id: 'lid', t: t + 0.18 }); this.act(t + 0.4, 'kick', 0.1); this.sf('rmHiss', t + 0.46); this.FL.push({ id: 'fire', t: t + 0.46 }); this.act(t + 0.66, 'grab', 0.1); this.act(t + 0.8, 'high', 0.1); this.sf('clSwing', t + 0.78); put('pot', t + 0.8, 0.5);
    this.go1(t + 1, t + 1.24, 566, 262, 0, 5); this.act(t + 1.06, 'free', 0.1); this.act(t + 1.26, 'grab', 0.1); this.sf('rmPeg', t + 1.34); this.sf('rmPeg', t + 1.44); this.act(t + 1.5, 'tug', 0.1); this.sf('rmFlap', t + 1.5); put('tent', t + 1.52, 0.66);
    this.go1(t + 1.95, t + 2.15, X, 268, 0, 6); this.act(t + 2.24, 'push', 0.08); this.sf('clRummage', t + 2.26, { i: 0 }); this.pk(t + 2.28, 0.001, { jolt: 1 }); this.act(t + 2.4, 'high', 0.08); this.act(t + 2.52, 'push', 0.07); this.sf('clRummage', t + 2.54, { i: 2 }); this.pk(t + 2.56, 0.001, { jolt: 1 }); this.sf('clBuckle', t + 2.74); return this.heave(t + 2.8);
  },
  // off with it, past everybody
  dash(t) { this.go1(t, t + 0.3, 566, 292, 0, 0, 1.6); this.go1(t + 0.3, t + 1.35, 790, 300, 0, 0, 2.4); this.act(t + 0.1, 'on', 0.1); this.act(t + 0.3, 'worn', 0.2); for (let i = 0; i < 9; i++) this.sf('clStep', t + 0.1 + i * 0.12, { i: i % 2 }); this.sf('clRattle', t + 0.4, { n: 16 }); this.sf('clRattle', t + 0.85, { n: 10 }); },
  // to where the fight is. Round to see if they've left anything, and the pack comes round with them. Twice
  sweep(t) {
    const T = this.T, [fx, fy] = RM_AT.fight, L = this.X[this.X.length - 1], a = Math.min(t, T.on + 0.3) + 0.1, go = Math.max(a, T.on + 0.15); this.go1(go, go + 1.5, 432, 291, 1, 0, 1); for (let i = 0; i < 5; i++) this.sf('clStep', go + 0.2 + i * 0.28, { i: i % 2 }); void L; void fx;
    const s = Math.max(t + 0.5, go + 1.75); this.go1(s, s + 0.16, 432, 291, 0, 0, 0); this.act(s - 0.02, 'peer', 0.16); this.sf('clWhoom', s, { i: 0 }); T.sw = [s, s + 1.25]; this.go1(s + 1.25, s + 1.41, 434, 290, 1, 0, 0); this.sf('clWhoom', s + 1.25, { i: 1 }); this.act(s + 1.2, 'worn', 0.2); this.go1(s + 1.7, s + 2.15, 452, fy, 1, 0, 1); this.act(s + 2.1, 'ready', 0.25); this.jolts = [s, s + 1.25]; T.ready = s + 2.2;
  },
  seatD(k) { return { archer: 0, hero: 0.2, mage: 0.35, healer: 0.5, duelist: 0.3 }[k]; },
  // a bowl for each, down the row from hand to hand. Returns when the last one has got where it's going
  ladle(t) { const T = this.T, R = RM_ROW.filter(k => this.here(k)); let e = t; this.BW = []; R.slice().reverse().forEach((k, i) => { const a = t + i * 0.5, n = R.indexOf(k) + 1; this.BW.push({ k, t: a + 0.2, n }); this.sf('clSlosh', a + 0.1, { i }); T.got[k] = a + 0.2 + n * 0.26; e = Math.max(e, T.got[k]); }); this.gotAll = e; return e; },
  sitDown(t) {
    const px = RM_AT.pack[0]; this.act(t - 0.1, 'free', 0.2); this.go1(t, t + 0.6, px - 20, 268, 0, 0, 1); this.pk(t + 0.5, 0.25, { x: px, y: 254, a: -90 }); this.sf('clPackHit', t + 0.72); this.act(t + 0.8, 'hop', 0.12); this.go1(t + 0.8, t + 1.12, px + 1, 268, 1, 20, 0); this.sf('clStep', t + 0.8); this.pk(t + 1.1, 0.001, { gone: true }); this.act(t + 1.12, 'sit', 0.06); this.sf('clThump', t + 1.12); this.T.himSat = t + 1.15;
    const T = this.T; let q = t + 1.9; while (q < T.map - 1.2) { this.act(q, 'eat', 0.22, 0.7, 'sit'); this.sf('rmSlurp', q + 0.24); q += 3.1; } const m = this.St('map'); this.act(m - 0.05, 'give', 0.22); this.act(m + 1.0, 'read', 0.3); for (let k = 0, u = T.map + 0.9; u < T.map + 2.7; u += 0.22, k++) { this.act(u, k % 2 ? 'mark' : 'read', 0.12); if (k % 2) this.sf('rmScrib', u); } this.act(T.map + 2.8, 'read', 0.2); this.act(this.St('bye') - 0.4, 'give', 0.3, 1, 'sit');
  },
  himNow(t) {
    const v = this.v, p = this.poseAt(t); let x = RM_AT.him[0], y = RM_AT.him[1], lift = 0, fl = 1, on = 0, gone = 0; for (const M of this.X) if (t >= M.t0) { const k = clamp((t - M.t0) / Math.max(0.001, M.t1 - M.t0), 0, 1), e = M.run ? lerp(k, smooth(k), M.run > 1.2 ? 0 : 0.7) : smooth(k), x1 = lerp(x, M.x, e), y1 = lerp(y, M.y, e); if (k < 1 && M.run) { on = 1; gone = Math.hypot(M.x - x, M.y - y) * e; } lift = M.h * 4 * k * (1 - k); x = x1; y = y1; fl = M.fl; }
    if (on) { const ph = gone / 5.2, amp = 9; p.ff = 1 + amp * Math.cos(ph); p.fb = 1 - amp * Math.cos(ph); p.ffy = Math.max(0, Math.sin(ph)) * 4; p.fby = Math.max(0, -Math.sin(ph)) * 4; p.drop += 1.3 * Math.abs(Math.cos(ph)); p.lean += 3; p.pa += 5 * Math.sin(ph * 2); p.dg = 16 * Math.sin(ph * 2 - 0.7); }
    const id = this.K.filter(k => k.t <= t).pop().p; if (id === 'stir') { const a = t * 2.1; p.rHx += 2.6 * Math.cos(a); p.rHy += 1.1 * Math.sin(a); p.rEx += 1 * Math.cos(a); p.lean += 0.6 * Math.cos(a); } if (id === 'wave') { const w = Math.sin(t * 13); p.lHx += 4 * w; p.lEx += 1.4 * w; } castBreath(p, t, 0);
    for (const j of (this.jolts || []).concat(this.jolt || [])) { const s = t - j; if (s >= 0 && s < 0.9) { const w = Math.exp(-s * 4.4); p.pa += 16 * w * Math.sin(s * 15); p.dg = 44 * w * Math.sin(s * 13); } }
    p.fl = fl; v.x = x; v.y = y; v.lift = -lift - (p.air || 0); v.p = p; const G = castRig(CLB, p); this.hR = jgWorld(v, p, G.hand); this.hL = jgWorld(v, p, G.handL); this.poseId = id;
    jgAngles(v, p, jgChain(v, 'clSc', jgWorld(v, p, clNape(p, G)), CL_SN, CL_SL, t, { drag: 0.9, g: 0.1, wind: 0.05 }), 's', CL_SN);
    const key = Object.values(p).map(q => Math.round(q * 4)).join(); if (key !== this.stK) { this.stK = key; ART.climber.draw(p, this.st, {}); }
  },

  // ---------------------------------------------------------------- where everyone is
  spot(k) { return RM_AT.stop[k]; },
  pathIn(k) { const [x, y] = this.spot(k); if (k === 'duelist' && this.first && !this.two) return [[x - 150, y + 6], [x - 118, y + 4], [250, y + 2]]; return [[x - 150, y + 6], [x - 60, y + 3], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'climber') return { x: this.v.x, y: this.v.y, dir: -1, gone: 0, on: 0 }; const [x, y] = this.spot(k), n = RM_ORDER.indexOf(k), D = q => Object.assign(q, { dir: 1 });
    if (this.go === 'soup' && t > T.sit) { const [sx, sy] = RM_AT.seat[k]; return D(this.walk(t, T.sit + this.seatD(k), [[x, y], [lerp(x, sx, 0.5), lerp(y, sy, 0.3)], [sx, sy]], 44)); }
    if ((this.go === 'walk' || this.go === 'pass2') && t > T.past) {          // (along the front, all in a line; and stopping to look, as somebody goes by with a tent)
      const lag = 0.22 * n, X = [x + 60, 312 + (n % 2) * 7], stop = this.go === 'walk' ? 188 - n * 5 : 420, w = this.walk(t, T.past + lag, [[x, y], X, [x + stop, 313 + (n % 2) * 7]], 40); return D(w);
    }
    if (k === 'duelist' && this.first && !this.two && t > T.trip - 0.5) { const w = this.walk(t, T.trip - 0.5, [[250, y + 2], [286, y + 2], [x, y]], 38); return D(w); }
    return D(this.walk(t, T.walk - 0.25 + 0.06 * n, this.pathIn(k), XR.V));
  },
  sat(k, t) { return this.go === 'soup' && t > this.T.sit ? this.up(t, this.T.sit + this.seatD(k) + (this.P[k] && this.P[k].done ? 0 : 0) + Math.hypot(RM_AT.seat[k][0] - RM_AT.stop[k][0], RM_AT.seat[k][1] - RM_AT.stop[k][1]) / 44, 0.45) : 0; },
  // down, as the pack comes round: everyone it goes over
  low(k, t) { let c = 0; if (k === 'climber') return 0; const d = { archer: 0, hero: 0.04, duelist: 0.07, mage: 0.12, healer: 0.16 }[k]; for (const s of this.T.sw) c = Math.max(c, this.ev(t, s - 0.14 + d, s + 0.3 + d, 0.12, 0.25)); return c; },
  sipAt(k, t) { const g = this.T.got[k]; if (!(t > g + 0.5) || t > this.T.up) return 0; const u = (t - g + RM_ROW.indexOf(k) * 0.83) % 3.3; return this.ev(u, 1.2, 2, 0.25, 0.3); },
  pose(k, t) {
    const T = this.T, C = this.P[k], sit = this.sat(k, t), got = t > T.got[k] ? this.up(t, T.got[k] - 0.1, 0.2) : 0, sip = got ? this.sipAt(k, t) : 0; let p;
    if (k === 'mage' && sit > 0.5) p = Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15, bx: 6, by: -14, bo: 0, br: -20, bf: 0, drop: 1, lean: 1, tip: -2, look: 1, glow: 0.2, palm: 0, sb: 0 });
    else { p = Crossroads.pose.call(this, k, t); if (!p) return p; if (k !== 'mage') { if (sit > 0) p = poseMix(p, SQ_SIT[k] || (SQ_SIT[k] = sqSit(k)), sit); } else p.drop += 6 * sit; }
    if (got > 0 && k !== 'duelist' || got > 0 && k === 'duelist') { const y = (k === 'mage' ? -15 : -20) - 7 * sip; p.rHx = lerp(p.rHx, 8, got); p.rHy = lerp(p.rHy, y, got); p.lHx = lerp(p.lHx, 12, got); p.lHy = lerp(p.lHy, y, got); p.rEx = lerp(p.rEx, 1, got); p.lEx = lerp(p.lEx, 6, got); p.tip += 7 * sip; this.bowls[k] = { x: C.x + 10 + (k === 'mage' ? 0 : 0), y: C.y + y - 1 + (sit > 0.5 && k !== 'mage' ? 1 : 0) }; }
    if (k === 'duelist' && t > T.trip && t < T.trip + 1) { const e = this.ev(t, T.trip, T.trip + 0.24, 0.07, 0.5); p.lean += 14 * e; p.tip += 10 * e; p.drop += 3 * e; p.fb = lerp(p.fb, -14, e); p.fby = (p.fby || 0) + 5 * e; p.rHx = lerp(p.rHx, 16, e); p.rHy = lerp(p.rHy, -27, e); p.lHx = lerp(p.lHx, 19, e); p.lHy = lerp(p.lHy, -21, e); }
    if (k === 'duelist' && this.go === 'soup' && this.St('sit') < 1e6) { const u = this.St('wet'), e = this.ev(t, u - 0.35, u + 1.1, 0.12, 0.4); p.tip += 9 * e; p.lean -= 2 * e; }          // (he looks at what he's sitting in)
    return p;
  },
  heroAt(t) {
    const o = Crossroads.heroAt.call(this, t), T = this.T, { pz, stn } = GC, flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), sit = this.sat('hero', t), got = t > T.got.hero ? this.up(t, T.got.hero - 0.1, 0.2) : 0, sip = got ? this.sipAt('hero', t) : 0;
    if (sit > 0.001) { o.p = poseMix(o.p, flat(stn(10, 0, 0, 0, [13, -3], [14, 3]), { f: lerp(16, 19, got), s: 4, u: lerp(66, 70 + 14 * sip, got) }, { f: lerp(13, 19, got), s: -4, u: lerp(66, 70 + 14 * sip, got) }, 0.12), sit); if (got > 0) this.bowls.hero = { x: o.x + 11, y: o.y - 20 - 6 * sip }; }
    return o;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, two = this.two, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6 && (at > 0 || !K.length)) K.push([at, { x, y, z }]); }, W = [446, 214, 1.4], ALL = [440, 226, 1.6], HIM = [540, 224, 2.05], THEM = [352, 254, 2.05], HULL = [508, 150, 1.78];
    if (two) { const a = T.walk; K.push([a, { x: 0, y: 0, z: 0 }]); k(T.arrive - 1.6, 420, 220, 1.42); k(T.arrive - 0.2, ...ALL); k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); if (this.go) { k(T.b, ...W); k(T.b + 0.8, ...ALL); if (this.go === 'pass2') { k(T.past + 0.4, ...ALL); k(this.out, 470, 232, 1.62); } if (this.go === 'fight2') this.camHeads(k, ALL, 1); } }
    else {
      k(T.arrive - 3, 0, 0, 0); k(T.arrive - 0.8, ...W); const g = this.St('good'); k(g - 0.1, ...W); k(g + 0.7, ...HIM);
      if (this.first) { k(this.St('rope') + 0.5, ...HIM); k(T.trip - 0.3, ...THEM); k(this.En('found') - 0.2, ...THEM); k(this.En('found') + 0.7, ...ALL); k(this.St('runs') + 0.2, ...ALL); k(this.St('runs') + 1.1, ...HULL); k(this.En('runs') + 0.1, ...HULL); k(this.En('runs') + 0.9, ...ALL); } else { k(this.En('good'), ...HIM); k(this.En('good') + 0.7, ...ALL); k(this.St('runs') - 0.1, ...ALL); k(this.St('runs') + 0.7, ...HULL); k(this.En('runs'), ...HULL); k(this.En('runs') + 0.7, ...ALL); }
      k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); if (this.go) k(T.b, ...W);
      if (this.go === 'fight') { k(T.b + 0.9, ...ALL); this.camHeads(k, ALL); }
      if (this.go === 'soup') { const R = [470, 218, 1.9], M = [548, 218, 2.15]; k(T.sit + 0.4, ...W); k(T.sit + 2.6, ...R); k(this.St('map') + 0.2, ...R); k(this.St('map') + 1.2, ...M); k(this.St('mark') + 0.6, ...M); k(this.En('mark') + 0.4, ...R); k(this.out, 480, 214, 1.7); }
      if (this.go === 'walk') { k(T.b + 0.8, ...ALL); k(T.past + 0.6, ...ALL); k(T.past + 2.4, 506, 214, 1.56); k(this.out, 524, 218, 1.6); }
    }
    const F = { x: lead + 96, y: 226, z: 1.6 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  camHeads(k, ALL) { const T = this.T, s = T.sw[0]; k(Math.min(T.lidOn, T.on - 1.4) - 0.6, ...ALL); k(T.on - 1, 520, 220, 1.7); k(T.on + 0.2, 520, 220, 1.7); k(s - 0.2, 410, 246, 1.95); k(T.sw[1] + 0.3, 410, 246, 1.95); k(this.out, 416, 230, 1.6); },
  song() { return 'event'; },

  // ---------------------------------------------------------------- one frame
  sounds(t) {
    const T = this.T; for (const s of this.SF) if (!s.done && t >= s.at) { s.done = true; if (t < s.at + 0.4) Sfx.play(s.id, 0, s.o); }
    if (this.first && t > T.trip && t < T.trip + 0.4) { this.cue('trip', T.trip, 'rmTrip'); this.cue('trip2', T.trip + 0.14, 'clRattle'); }
    if (this.go && isFinite(this.out)) this.cue('fade' + this.phase2, this.out, 'whoosh');
  },
  sprite(kind, t) { if (kind === 'climber') { this.himNow(t); return this.st; } return Crossroads.sprite.call(this, kind, t); },
  // the camp: what's still up, what's in the air on its way to the pack
  campState(t) { const H = SeaCamp.has; for (const f of this.FL) if (t >= f.t) { if (f.id === 'lid') H.lid = 1; else if (f.id === 'fire') H.fire = 0; else { H[f.id] = 0; if (f.id === 'pot') H.lid = 0; } } },
  drawRope(q, t) {          // (from the boat's bow down to a peg in the sand, right across the way in)
    const [px, py] = RM_AT.peg, bx = 369, by = 91, s = t - this.T.trip, w = s > 0 && s < 1.4 ? 5 * Math.exp(-s * 3) * Math.sin(s * 30) : 0; for (let i = 0; i <= 150; i++) { const k = i / 150, x = lerp(px, bx, k), y = lerp(py - 4, by, k) + 13 * Math.sin(Math.PI * k) + w * Math.sin(Math.PI * k); q.fillStyle = i % 5 < 3 ? '#cdbb90' : '#8a7450'; q.fillRect(Math.round(x), Math.round(y), 1, 2); }
    q.fillStyle = '#5a3c26'; q.fillRect(px - 1, py - 7, 3, 9); q.fillStyle = '#9a7048'; q.fillRect(px - 1, py - 7, 1, 9); q.fillRect(px - 2, py - 8, 5, 2);
  },
  drawBowl(q, x, y) { x = Math.round(x); y = Math.round(y); const R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); }; R(-5, -3, 10, 6, '#1c1014'); R(-3, 3, 6, 1, '#1c1014'); R(-4, -3, 8, 1, '#c89058'); R(-3, -3, 6, 1, '#6c9440'); R(-2, -3, 2, 1, '#b8d070'); R(-4, -2, 8, 2, '#8a5632'); R(-3, 0, 6, 1, '#6c4026'); R(-2, 1, 4, 1, '#4c2a1c'); R(-4, -2, 2, 1, '#c48c54'); R(-3, -1, 1, 1, '#a87040'); q.globalAlpha = 0.4; R(-1 + Math.round(Math.sin(this.t * 3 + x)), -7, 1, 3, '#f4ffe8'); R(1 + Math.round(Math.sin(this.t * 2.6 + x)), -9, 1, 3, '#f4ffe8'); q.globalAlpha = 1; },
  drawHeld(q, t) {
    const T = this.T; if ((this.poseId === 'stir' || this.poseId === 'look' || this.poseId === 'open' || this.poseId === 'wave' || this.poseId === 'point' || this.poseId === 'tell' || this.poseId === 'shrug') && SeaCamp.has.pot && !SeaCamp.has.lid) {          // (the ladle, from their hand into the pot)
      const a = this.hR, stir = this.poseId === 'stir', b = { x: SEA_POT[0] + (stir ? 4 * Math.cos(t * 2.1) : 4), y: SEA_POT[1] - 7 }, n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y)); for (let i = -4; i <= n; i++) { const k = i / n; q.fillStyle = i % 7 ? '#a47448' : '#d8a468'; q.fillRect(Math.round(lerp(a.x, b.x, k)), Math.round(lerp(a.y, b.y, k)), 1, 1); q.fillStyle = '#5a3820'; q.fillRect(Math.round(lerp(a.x, b.x, k)), Math.round(lerp(a.y, b.y, k)) + 1, 1, 1); } }
    if (this.go === 'soup') {
      for (const B of this.BW || []) if (t > B.t && t < T.got[B.k]) { const R = RM_ROW.filter(k => this.here(k)), u = (t - B.t) / 0.26, j = Math.floor(u), f = u - j, at = i => (i < 0 ? { x: SEA_POT[0] - 8, y: SEA_POT[1] - 10 } : { x: this.P[R[i]].x + 10, y: this.P[R[i]].y - (R[i] === 'mage' ? 16 : 20) }), a = at(j - 1), b = at(Math.min(j, R.length - 1)); this.drawBowl(q, lerp(a.x, b.x, f), lerp(a.y, b.y, f) - 9 * 4 * f * (1 - f) * 0.6); }
      for (const k in this.bowls) if (t >= T.got[k]) this.drawBowl(q, this.bowls[k].x, this.bowls[k].y);
      if (t > T.himSat + 0.5 && t < this.St('map') - 0.1) this.drawBowl(q, lerp(this.hR.x, this.hL.x, 0.5) - 1, Math.min(this.hR.y, this.hL.y) + 1);
      const m0 = this.St('map') + 0.5, m1 = m0 + 0.6, e = this.St('bye') + 0.1; if (t > m0 && t < e + 0.7) {          // (the map: out of Ash's hands, drawn on, and back)
        const H = this.bowls.hero || this.P.hero, hx = H.x + 2, hy = H.y - (this.bowls.hero ? 6 : 22), k = smooth(clamp((t - m0) / (m1 - m0), 0, 1)) * (1 - smooth(clamp((t - e) / 0.6, 0, 1))), cx = lerp(hx, lerp(this.hR.x, this.hL.x, 0.5) - 5, k), cy = lerp(hy, this.hL.y - 3, k) - 22 * 4 * k * (1 - k) * 0.5, X = Math.round(cx), Y = Math.round(cy); q.fillStyle = '#6a5030'; q.fillRect(X - 10, Y - 7, 20, 14); q.fillStyle = '#e8d8a8'; q.fillRect(X - 9, Y - 7, 18, 13); q.fillStyle = '#c4b080'; q.fillRect(X - 3, Y - 7, 1, 13); q.fillRect(X + 3, Y - 7, 1, 13); q.fillStyle = '#8a6c48'; for (const [a, b] of [[-6, 3], [-5, 0], [-6, -3], [0, 3], [1, 0], [0, -3], [5, 1], [6, -2]]) q.fillRect(X + a, Y + b, 2, 1);
        const n = clamp(Math.floor((t - T.map - 0.9) / 0.44), 0, 4); q.fillStyle = '#c03828'; for (let i = 0; i < n; i++) { const [a, b] = [[-7, -4], [0, -1], [4, -4], [-2, 2]][i]; q.fillRect(X + a, Y + b, 1, 1); q.fillRect(X + a + 2, Y + b, 1, 1); q.fillRect(X + a + 1, Y + b + 1, 1, 1); q.fillRect(X + a, Y + b + 2, 1, 1); q.fillRect(X + a + 2, Y + b + 2, 1, 1); } }
    }
  },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { if (this.go === 'walk') this.further(); else { this.end(); return; } }
    this.sounds(t); this.bowls = {}; this.campState(t); SeaCamp.off = this.two;          // (on the sea floor the field draws the camp. On the stair it's drawn here)
    const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); } this.P.climber = this.place('climber', t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use(this.two ? this.f2 : 'seafloor');
    const g = Lens.begin(), v = this.v, PK0 = this.packAt(t); Stage.draw(g); if (this.two) Lens.chunky(q => SeaCamp.draw(q, App.wall)); Light.build(App.wall, []); Light.apply(g);
    if (this.two && SeaCamp.has.fire) { g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; SeaCamp.glow(g, App.wall); g.restore(); g.imageSmoothingEnabled = false; }
    Lens.chunky(q => { Fx.drawFloor(q, t); if (t > T.himSat) { q.fillStyle = 'rgba(5,4,10,0.45)'; q.fillRect(RM_AT.pack[0] - 26, 268, 62, 3); q.fillRect(RM_AT.pack[0] - 18, 271, 44, 1); } if (!PK0.gone) { q.fillStyle = 'rgba(5,4,10,0.4)'; q.fillRect(Math.round(PK0.x) - 16, 268, 34, 2); } });
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w), up = clamp(1 + v.lift / 60, 0.3, 1);
    const beat = this.stageReaction(t, all);
    for (const s of all) { const L = Light.at(s.at.x); if (s.k !== 'climber') sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); else { g.save(); g.globalAlpha = 0.45 * up; g.fillStyle = '#0a0618'; g.beginPath(); g.ellipse(v.x, v.y + 1, 15 * up, 3, 0, 0, TAU); g.fill(); g.restore(); } }
    const D = all.map(s => ({ y: s.at.y, f: () => { const A = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, (s.yDraw ?? s.at.y) + (s.k === 'climber' ? v.lift : 0), Object.assign({ shade: A.shade, rimL: A.rimL, rimR: A.rimR }, s.k === 'climber' ? { flip: v.p.fl > 0.5 } : {})); } }));
    if (!PK0.gone) D.push({ y: t > T.himSat ? 260 : 267, f: () => Lens.chunky(q => clPackShow(q, PK0.x, PK0.y, PK0.a + (PK0.jolt || 0), (PK0.jolt || 0) * 4 + 2 * Math.sin(t * 1.3), 1)) }); if (!this.two) D.push({ y: 301, f: () => Lens.chunky(q => this.drawRope(q, t)) });
    D.sort((a, b) => a.y - b.y).forEach(d => d.f());
    Lens.chunky(q => { for (const f of this.FL) if (f.d && t >= f.t && t < f.t + f.d) SeaCamp.fly(q, f.id, (t - f.t) / f.d, f.x, f.y); this.drawPuff(q, t); this.drawHeld(q, t); Fx.draw(q, t); }); this.drawReaction(beat); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  drawPuff(q, t) {          // (the fire going out; the sand kicked up as they set off)
    for (const f of this.FL) if (f.id === 'fire' && t >= f.t && t < f.t + 1.1) { const u = (t - f.t) / 1.1; for (let i = 0; i < 16; i++) { const r = 3.5 * (1 - u) + 1, x = SEA_FIRE[0] + (hash2(i, 1, 3201) - 0.5) * 34 * Math.sqrt(u), y = SEA_FIRE[1] - 30 * u * hash2(i, 2, 3201) - 3; q.globalAlpha = 0.6 * (1 - u); q.fillStyle = i % 3 ? '#9aa8a0' : '#d8e4d0'; q.fillRect(Math.round(x - r), Math.round(y - r * 0.6), Math.round(r * 2), Math.round(r * 1.2)); } }
    if (this.go === 'walk' && t > this.T.runs && t < this.T.runs + 1.8) for (let i = 0; i < 12; i++) { const a = this.T.runs + 0.1 + i * 0.1, u = (t - a) / 0.6; if (u < 0 || u > 1) continue; const x = 566 + clamp((a - this.T.runs - 0.3) / 1.05, 0, 1) * 224; for (let j = 0; j < 4; j++) { q.globalAlpha = 0.7 * (1 - u); q.fillStyle = j % 2 ? '#8c7c64' : '#c8b48c'; q.fillRect(Math.round(x - 14 * u * (0.4 + hash2(i, j, 3203))), Math.round(300 - 13 * u * hash2(j, i, 3205)), 2, 2); } } q.globalAlpha = 1;
  },
  drawUI(t) {
    const o = this.out; if (this.go === 'walk') this.out = Infinity; Crossroads.drawUI.call(this, t); this.out = o; const T = this.T, dk = Math.max(this.go === 'walk' ? smooth(clamp((t - this.out) / 0.55, 0, 1)) : 0, T.cut2 != null && this.phase2 ? 1 - smooth(clamp((t - T.cut2 - 0.15) / 0.8, 0, 1)) : 0); if (dk > 0.004) { const g = UI.g; g.save(); g.globalAlpha = dk; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; Crossroads.pick.call(this, i); },
  end() { if (Run.s) Run.s.roomOn = this.two ? 1 : 0; Fx.list = this.fx0 || []; this.SF = []; this.jolts = null; this.jolt = null; const f = this.go === 'fight'; SeaCamp.reset(f ? { lid: 1 } : {}); SeaCamp.off = false; Crossroads.end.call(this); },
}));

Object.assign(SOUNDS, {
  rmLid(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 740, f1: 716, gain: 0.11, attack: 0.001 }); S.tone(t, 0.34, { type: 'sine', f0: 1190, f1: 1170, gain: 0.07, attack: 0.001 }); S.burst(t, { dur: 0.02, f: 2200, q: 1.4, gain: 0.26 }); S.burst(t + 0.09, { dur: 0.014, f: 1900, q: 2, gain: 0.1 }); },
  rmHiss(S, t) { S.noise(t, 0.6, { filter: 'highpass', f0: 3600, f1: 1800, gain: 0.16, attack: 0.01 }); S.thump(t, { f0: 160, f1: 70, dur: 0.12, gain: 0.3 }); },
  rmStuff(S, t) { S.noise(t, 0.16, { filter: 'lowpass', f0: 1500, f1: 300, gain: 0.32, attack: 0.004 }); S.thump(t + 0.02, { f0: 150, f1: 62, dur: 0.14, gain: 0.5 }); S.burst(t + 0.05, { dur: 0.012, f: 2400, q: 4, gain: 0.1 }); },
  rmFlap(S, t) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.07, 0.1, { filter: 'bandpass', f0: 520 + 160 * i, f1: 1300, q: 0.9, gain: 0.24 - 0.04 * i, attack: 0.012 }); S.thump(t, { f0: 120, f1: 60, dur: 0.16, gain: 0.35 }); },
  rmPeg(S, t) { S.burst(t, { dur: 0.018, f: 1300, q: 3, gain: 0.26 }); S.tone(t, 0.05, { type: 'triangle', f0: 640, f1: 760, gain: 0.08, attack: 0.001 }); },
  rmTrip(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 118, f1: 96, gain: 0.26, attack: 0.002 }); S.tone(t, 0.2, { type: 'sawtooth', f0: 236, f1: 190, gain: 0.04, attack: 0.002 }); S.thump(t + 0.16, { f0: 170, f1: 70, dur: 0.12, gain: 0.45 }); },
  rmSlurp(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 900, f1: 2600, q: 4, gain: 0.09, attack: 0.12 }); },
  rmScrib(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.05, 0.05, { filter: 'bandpass', f0: 2600 + 500 * (i % 2), f1: 3400, q: 2.4, gain: 0.07, attack: 0.01 }); },
});
