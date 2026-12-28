'use strict';
// THE TABLE (plan 56, step 4; 2026-12-21): how the Dealer is met. Built on the crossroads scene (js/crossroads.js). What each way through
// it gives: js/table.js. His body and his table: js/foes/dealer.js.
//
//   - the two of them walk up the cliff road. A folding table at the edge, a lantern on it, and an old man sat at it, playing cards
//     against an empty stool and losing: he deals, turns both cards up, and pushes his chips across to the stool;
//   - Sophie wants to learn the rules. {hero} says they don't have time, then goes and sits on the stool;
//   - PLAY HIM FOR REAL: {hero} gets up again. He squares the deck against the table (he always does) and the fight starts;
//   - ONE HAND FOR COIN: three cards dealt face down: the ace, the king, a three. The player picks one. He turns it over, then the other
//     two, so you can see he played it straight;
//   - PLAY CARDS WITH HIM (2026-12-24, js/cards.js): his own game, Three Pots. It opens over the scene; when they get up he says how it went, and the same choices are still there;
//   - WALK ON: they go; he calls after them that the chair is still warm;
//   - met before: his table has kept the score, and he says so. Chips stacked on his side for each fight he won, a notch cut in the edge
//     for each one he lost.
const TBP = {
  stop: { hero: [338, 291], mage: [312, 296] }, watch: [334, 299], back: [358, 290],          // (where they stop; where Sophie goes to watch once {hero} sits)
  table: [404, 292], seat: [380, 289], him: [426, 289],          // (the table's middle, at its feet; the empty stool; his stool)
  slots: [391, 404, 417], hand: [413, 268],          // (where the three cards of the hand are laid, over the table; his hand, dealing)
};
const TB_LOOP = 6.4, TB_CW = 32, TB_CH = 44;          // (his game against the stool, one hand; a card of the hand on the screen)
const TB_RANK = { ace: 'A', king: 'K', low: '3' };
// where the three cards lie: the run's own dice. He never moves one
function tableDeal(s) {
  const r = makeRng(((s.seed || 1) * 4421 + (s.n || 0) * 13 + 5) >>> 0), sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { order: sh(['ace', 'king', 'low']), suits: sh(DL_SUIT_IDS.slice()).slice(0, 3) };
}
const Table = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ dealer: 'THE DEALER' }),
  FIRST: [
    { id: 'see', who: 'mage', mood: 'surprised', text: 'Is he playing cards against that stool?' },
    { id: 'win', who: 'dealer', text: 'Queen against my nine. Yours again.' },
    { id: 'lose', who: 'hero', mood: 'half', friends: { mage: 'look' }, cueWord: "stool", text: "And the stool's winning." },
    { id: 'five', who: 'dealer', friends: { mage: 'lean' }, text: "Five in a row now. It's a very careful player." },
    { id: 'how', who: 'mage', mood: 'happy', text: "Ooh, what's the game? Can you show me the rules?" },
    { id: 'no', who: 'hero', mood: 'deadpan', text: "Sophie, if we start a game now we'll be here till dark.", sit: true },
    { id: 'sat', who: 'mage', mood: 'surprised', friends: { hero: 'duck' }, text: '{hero}, you just sat down.' },
    { id: 'legs', who: 'hero', mood: 'half', friends: { mage: 'soft' }, cueWord: "sit", text: "I can sit down and still be in a hurry." },
    { id: 'rules', who: 'dealer', text: 'I can play you one hand for coins. Or a proper game. Or we can play the long way.' },
    { id: 'long', who: 'mage', mood: 'neutral', text: "What's the long way?" },
    { id: 'way', who: 'dealer', friends: { mage: 'recoil' }, cueWord: "throw", text: 'I throw the cards at you. Every hit goes in the pot, and one card decides who takes it.' },
  ],
  STAND: [
    { id: 'long', who: 'hero', mood: 'determined', friends: { mage: 'tilt' }, cueWord: "long", text: 'The long way.', pre: 0.2 },
    { id: 'good', who: 'dealer', text: 'Good. Up you get, then. I need room to set up.' },
    { id: 'how', who: 'mage', mood: 'worried', text: 'Wait, how does the pot work again?' },
    { id: 'pot', who: 'dealer', text: 'Block my card cleanly and the whole pot hits me. Miss it, and the whole pot hits you.' },
    { id: 'fair', who: 'hero', mood: 'half', text: 'That sounds fair, actually.' },
    { id: 'is', who: 'dealer', friends: { hero: 'look' }, text: 'It is. Stand back a little.' },
  ],
  HAND: [
    { id: 'one', who: 'hero', mood: 'half', text: 'Just one hand. For coins.', pre: 0.2 },
    { id: 'deal', who: 'dealer', text: `${TABLE_BET} gold to play. One of these is the ace. Find it and I pay you ${TABLE_WIN}.` },
    { id: 'king', who: 'dealer', text: `Turn up the king and you get your ${TABLE_BET} back.` },
    { id: 'pick', who: 'mage', mood: 'happy', friends: { hero: 'tilt' }, text: 'Pick the middle one!' },
  ],
  WALK: [
    { id: 'go', who: 'hero', mood: 'half', text: 'Actually, we should keep moving. Sorry.', pre: 0.2 },
    { id: 'fine', who: 'dealer', text: "No harm done. Mind the edge, it's a long way down." },
    { id: 'warm', who: 'dealer', text: "The chair's still warm, if you change your mind!", cps: 34 },
    { id: 'nice', who: 'mage', mood: 'happy', friends: { hero: 'shake' }, text: "He seemed nice. I wish we'd played one hand." },
    { id: 'took', who: 'hero', mood: 'deadpan', text: "He'd have had all our money by lunch." },
  ],
  // (they have just played cards with him: nobody wishes they had)
  WALKED: [
    { id: 'go', who: 'hero', mood: 'half', text: 'We should get moving. Thanks for the game.', pre: 0.2 },
    { id: 'fine', who: 'dealer', text: "Thank you for sitting down. Mind the edge, it's a long way down." },
    { id: 'warm', who: 'dealer', text: "The chair's still warm, if you change your mind!", cps: 34 },
    { id: 'nice', who: 'mage', mood: 'happy', text: 'I want to play him next time.' },
    { id: 'took', who: 'hero', mood: 'deadpan', text: "I'll play you tonight. You have to stop showing me your cards when you get excited, though." },
  ],
  // a proper game of cards: the first time; once they have played before; once he has been beaten
  CARDS: {
    first: [
      { id: 'cGo', who: 'hero', mood: 'half', text: 'A proper game, then.', pre: 0.2 },
      { id: 'cDeck', who: 'dealer', text: "Good. This one's called Three Pots. You can borrow a deck." },
      { id: 'cHelp', who: 'mage', mood: 'happy', text: 'Can I help?' },
      { id: 'cYes', who: 'dealer', text: "You can tell him when he's about to do something silly." },
      { id: 'cDo', who: 'mage', mood: 'happy', friends: { hero: 'duck' }, text: 'I already do that.' },
    ],
    more: [{ id: 'cGo', who: 'hero', mood: 'half', text: 'Can we play cards again?', pre: 0.2 }, { id: 'cDeck', who: 'dealer', text: 'We can. Let me shuffle first.' }],
    beat: [{ id: 'cGo', who: 'hero', mood: 'smirk', text: 'Another game?', pre: 0.2 }, { id: 'cDeck', who: 'dealer', text: 'Yes. And go easy on me this time.' }],
  },
  // and how it went
  PLAYED: {
    first: [
      { id: 'pWell', who: 'dealer', text: "Well played. I didn't see that coming.", pre: 0.5 },
      { id: 'pWon', who: 'mage', mood: 'surprised', text: 'You won! Do we get his chips?' },
      { id: 'pCard', who: 'dealer', text: 'You get one of my cards. Put it in your deck, and keep the deck.' },
      { id: 'pReal', who: 'hero', mood: 'surprised', text: 'We can just have it?' },
      { id: 'pFire', who: 'dealer', text: "You'll need it. When I see your campfire tonight, I'm coming over to win that card back." },
    ],
    win: [{ id: 'pWell', who: 'dealer', text: 'That was a good game. I need to change my deck.', pre: 0.5 }],
    lose: [
      { id: 'pMine', who: 'dealer', text: 'My game. You had me worried for a while.', pre: 0.5 },
      { id: 'pNums', who: 'mage', mood: 'neutral', text: 'Can I tell you where you went wrong?', friends: { hero: 'look' } },
      { id: 'pTold', who: 'hero', mood: 'tired', text: "Later. I want to hear how close I came again." },
      { id: 'pAgain', who: 'dealer', text: 'I was quite worried.', friends: { mage: 'soft', hero: 'soft' } },
    ],
    draw: [{ id: 'pEven', who: 'dealer', text: "A tie. I don't get many of those.", pre: 0.5 }],
    none: [{ id: 'pLeft', who: 'dealer', text: 'We can finish it another time.', pre: 0.5 }],
  },
  // what he says to the card turned up
  END: {
    ace: [
      { id: 'r0', who: 'dealer', text: "The ace. Nicely done, that one's yours." },
      { id: 'r1', who: 'hero', mood: 'surprised', text: 'Wait, really? I won?' },
      { id: 'r2', who: 'mage', mood: 'happy', text: 'You won! Do another one!' },
      { id: 'r3', who: 'dealer', text: 'One hand, we said. Good luck on the road.' },
    ],
    king: [
      { id: 'r0', who: 'dealer', text: `The king. That's a push, so your ${TABLE_BET} comes back to you.` },
      { id: 'r1', who: 'mage', mood: 'neutral', text: 'Is a push good?' },
      { id: 'r2', who: 'hero', mood: 'half', text: 'Nobody lost anything.' },
      { id: 'r3', who: 'dealer', text: 'Nobody won anything, either. Safe travels.' },
    ],
    low: [
      { id: 'r0', who: 'dealer', text: 'The three. Sorry, that one goes to me.' },
      { id: 'r1', who: 'hero', mood: 'tired', text: 'So where was the ace?' },
      { id: 'r2', who: 'dealer', text: 'Right where it was the whole time. Have a look.' },
      { id: 'r3', who: 'mage', mood: 'flustered', text: "He isn't even cheating. Somehow that's worse." },
    ],
  },
  // met before: what the table says about last time
  again(P) {
    const L = [], n = this.score.notches, say = (id, text, o) => L.push(Object.assign({ id, who: 'dealer', text }, o)), talk = (id, who, mood, text, o) => L.push(Object.assign({ id, who, mood, text }, o));
    talk('see', 'mage', 'happy', "It's the card man! He's still here.");
    if (P.how === 'won') { say('hi', n > 1 ? `You two. That's ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || n} notches I've cut for you now.` : 'You two. I cut a notch in the table for you, look.'); talk('keep', 'hero', 'half', 'You keep score on the table?'); say('sit', 'Somebody should. Sit down.', { sit: true }); }
    else if (P.how === 'lost') { say('hi', "Back for your chips? They're right there on my side."); talk('lot', 'mage', 'worried', "That's a lot of chips."); say('sit', 'Sit down. You can try to win them back.', { sit: true }); }
    else if (P.how === 'hand' && P.card === 'ace') { say('hi', 'You found my ace last time. I moved it.'); talk('did', 'mage', 'surprised', 'You moved it?'); say('sit', "It's somewhere new, that's all. Sit down.", { sit: true }); }
    else if (P.how === 'hand') { say('hi', 'One more hand? Or are you ready for the long way?'); talk('sit', 'hero', 'half', 'Let me sit down first.', { sit: true }); }
    else { say('hi', "The chair's still warm."); talk('said', 'hero', 'tired', 'You said that last time.'); say('sit', 'And it still is. Sit down.', { sit: true }); }
    if (n >= TABLE_ANTE) say('ante', n === TABLE_ANTE ? "Three notches. If we play for real, I'll put my own chips in first." : "If we play for real, I'll put my own chips in first again.");
    say('rules', 'Same as before. One hand for coins, a proper game, or the long way.');
    return L;
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = ['hero', 'mage'].filter(k => here.includes(k)).concat('dealer'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.fx0 = Fx.list; Fx.list = [];
    this.played = false; this.hand = tableDeal(s); this.bsel = 1; this.bpick = null; this.rects = []; s.tableCard = null; this.score = tableScore();
    const past = tablePast(); this.first = !(past && past.how);
    this.LINES = this.cast(this.first ? this.FIRST : this.again(past)); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); }, St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4;
    T.sit = T.b = T.deal = T.bet = T.pick = T.o1 = T.o2 = T.pay = T.up = T.leave = T.on = T.sq = T.turn = T.run = T.cards = T.back = Infinity;
    const iD = this.LINES.findIndex(l => l.who === 'dealer'), iS = this.LINES.findIndex(l => l.sit);
    this.wait = (i, t) => {
      if (i === this.li('see')) return Math.max(t, this.first ? 2.2 : T.arrive - 2.4);
      if (i === iD) return Math.max(t, T.arrive + 0.4);
      if (iS >= 0 && i === iS + 1) { T.sit = this.E[iS] - 0.2; return Math.max(t, T.sit + 2.4); }          // (over to the stool and sat down, before anyone says anything)
      return t;
    };
    this.times(0, 0); if (!isFinite(T.sit)) T.sit = this.E[this.LINES.length - 1];
    T.choice = Math.max(this.E[this.LINES.length - 1] + 0.3, T.sit + 2.4); this.out = this.len = Infinity;
    // his game against the stool, in step with his first line: the chips pushed across as he says it. He finishes the hand he is on when
    // {hero} sits down, and plays no more
    this.L0 = this.S[iD] + 0.7 - 3.7; T.playEnd = this.L0 + Math.ceil((T.sit + 0.6 - this.L0) / TB_LOOP) * TB_LOOP;
    const [x, y] = TBP.stop.hero, [sx, sy] = TBP.seat; T.sat = T.sit + Math.hypot(sx - x, sy - y) / 30 + 0.45;
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast({ fight: this.STAND, hand: this.HAND, walk: this.played ? this.WALKED : this.WALK, cards: go === 'cards' && this.CARDS[Cards.beat() ? 'beat' : (Cards.save() || {}).games ? 'more' : 'first'] }[go])); const i1 = i0 + this.LINES.slice(i0).findIndex(l => l.id === 'cDeck'), at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'hand' && i === at('deal')) T.deal = u + 1.3;
      if (go === 'fight' && i === at('good')) T.up = u + 1.2;
      if (go === 'fight' && i === at('is')) T.sq = u + 1.3;
      if (go === 'cards' && i === i1) T.sq = u + 0.9;
      if (go === 'walk' && i === at('fine')) { T.up = u - 0.5; T.leave = u + 1.6; }
      if (go === 'walk' && i === at('warm')) return Math.max(u, T.leave + 3.2);
      if (go === 'walk' && i === at('took')) T.on = u + 0.4;
      return u;
    };
    const end = this.times(i0, t); this.phase = 'branch';
    if (go === 'hand') { T.bet = Math.max(end - 0.3, T.deal + 1.4); this.out = this.len = Infinity; }
    else if (go === 'cards') { T.cards = Math.max(end, T.sq + 1.2); this.out = this.len = Infinity; }
    else if (go === 'fight') { this.out = Math.max(end, T.sq + 1.4); this.len = this.out + 1; }
    else { this.out = Math.max(end, T.on + 3.4); this.len = this.out + 1; }
  },
  // his card game, over the scene (js/cards.js); then what he has to say about it, and back to the same choices
  cardsBegin() {
    this.phase = 'away'; if (!Cards.start('road', r => { this.played = this.played || !!r.res; this.cardsOver(r); })) this.cardsOver({ failed: true });
  },
  cardsOver(r) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.phase = 'branch'; T.cards = Infinity; T.b = t; this.wait = (i, u) => u;
    this.LINES = this.LINES.concat(r.failed ? [] : this.cast(this.PLAYED[r.first ? 'first' : r.res || 'none'])); T.back = r.failed ? t : this.times(i0, t);
  },
  // the card picked: turned over, then he turns over the other two; and what he says to it
  pickCard(i) {
    const t = this.clock(), T = this.T, s = Run.s, i0 = this.LINES.length, card = this.hand.order[i]; if (App.wall - this.betT < 0.3) return;
    this.bpick = i; if (s) s.tableCard = card; T.pick = t; T.o1 = t + 1.35; T.o2 = t + 1.75; this.phase = 'branch'; Sfx.play('dlFlick');
    this.LINES = this.LINES.concat(this.cast(this.END[card])); this.wait = (j, u) => (j === i0 ? Math.max(u, T.o2 + 0.8) : u);
    const end = this.times(i0, t); T.pay = card === 'low' ? Infinity : this.S[i0] + 0.5; this.out = end + 0.3; this.len = this.out + 1;
  },

  // ---------------------------------------------------------------- him
  loopU(t) { return (((t - this.L0) % TB_LOOP) + TB_LOOP) % TB_LOOP; },
  loopN(t) { return Math.floor((Math.min(t, this.T.playEnd - 0.01) - this.L0) / TB_LOOP); },
  hisPose(t) {
    const T = this.T, B = DL_POSES, p = Object.assign({}, B.fSit, { face: 0, tip: 5 }), sp = (id, a = -0.15, b = 0.1) => this.ev(t, this.St(id) + a, this.En(id) + b, 0.28, 0.35);
    const mix = (o, k) => { if (k > 0.002) for (const c in o) if (c in p) p[c] = c in DL_SWITCH ? (k > 0.5 ? o[c] : p[c]) : lerp(p[c], o[c], k); };
    castBreath(p, t, 0);
    const LAY = B.fLay, REACH = Object.assign({}, B.fLay, { rHx: 17, lean: 9, tip: 18 });
    // his game against the stool: deal it a card, lay his own, turn its card over, look, push the chips across, gather the cards up, the pipe
    if (t < T.playEnd) {
      const u = this.loopU(t), e = (a, b) => this.ev(u, a, b, 0.2, 0.25);
      mix(REACH, e(0.15, 0.8)); mix(LAY, e(0.95, 1.45)); mix(REACH, e(1.85, 2.45)); mix(B.fLook, e(2.55, 3.35)); mix(B.fPush, e(3.45, 4.25)); mix(LAY, e(4.45, 5.05)); mix(B.fRest, e(5.2, 6.25));
    } else if (t < T.b) mix(B.fRest, this.ev((t - T.playEnd) % 7, 2.5, 4.2, 0.3, 0.4));          // (waiting on them: a draw on the pipe now and then)
    // talking: he looks up at them
    for (const L of this.LINES) if (L.who === 'dealer') { const k = sp(L.id); if (k > 0) mix({ face: 0, tip: 3, pt: 0 }, k); }
    // the hand: three cards dealt; the other two turned over after the pick; the ace paid
    for (let i = 0; i < 3; i++) mix(LAY, this.ev(t, T.deal + i * 0.32 - 0.12, T.deal + i * 0.32 + 0.18, 0.12, 0.18));
    mix(REACH, Math.max(this.ev(t, T.o1 - 0.25, T.o1 + 0.2, 0.15, 0.2), this.ev(t, T.o2 - 0.2, T.o2 + 0.25, 0.15, 0.2)));
    mix(B.fPush, this.ev(t, T.pay - 0.2, T.pay + 0.6, 0.25, 0.3));
    // squaring the deck against the table before the fight, twice
    const sq = this.ev(t, T.sq - 0.35, T.sq + 1.0, 0.25, 0.35); if (sq > 0) mix({ rEx: 5, rEy: -16, rHx: 12, rHy: -13 + (this.ev(t, T.sq, T.sq + 0.1, 0.05, 0.05) + this.ev(t, T.sq + 0.4, T.sq + 0.5, 0.05, 0.05)) * 1.5, lEx: 6, lEy: -16, lHx: 12, lHy: -13, dka: -90, face: 4, tip: 12, lean: 5, pt: 0 }, sq);
    // (his fall's poses sit him behind the table; here it is at his side, so his hands come up onto the felt)
    p.rHy -= 7; p.lHy -= 7; p.rEy -= 3; p.lEy -= 3;
    // calling after them: a hand up
    mix({ face: 0, tip: -2, lean: -1, rEx: 3, rEy: -25, rHx: 7, rHy: -37, pt: 0 }, sp('warm', 0, -0.2));
    return p;
  },
  pose(k, t) {
    if (k === 'dealer') return this.hisPose(t); const p = Crossroads.pose.call(this, k, t), T = this.T; if (!p) return p;
    if (k === 'mage') { const look = Math.max(this.ev(t, T.sat + 0.6, T.up, 0.6, 0.5), this.ev(t, T.deal, T.o2 + 1.5, 0.5, 0.6)); p.lean += 2 * look; p.tip += 4 * look; }
    return p;
  },
  low() { return 0; },
  sprite(kind, t) {
    if (kind === 'dealer' && !this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART.dealer, u: { id: 0, kind, side: 'enemy', mem: {} } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- where everyone is
  pathIn(k) { const [x, y] = TBP.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'dealer') return { x: TBP.him[0], y: TBP.him[1], dir: -1, gone: 0, on: 0 };
    const [x, y] = TBP.stop[k], w = this.walk(t, T.walk - (k === 'hero' ? 0.12 : 0), this.pathIn(k), XR.V), [sx, sy] = TBP.seat;
    if (k === 'hero') {
      if (this.go === 'walk' && t > T.on) return Object.assign(this.walk(t, T.on + 0.25, [[sx - 100, sy + 4], [sx - 300, sy + 4]], 30), { dir: -1, sit: 0 });
      if (this.go === 'walk' && t > T.leave) return Object.assign(this.walk(t, T.leave, [[sx, sy], [sx - 40, sy + 3], [sx - 100, sy + 4]], 28), { dir: this.back(t) ? 1 : -1, sit: 0 });
      if (this.go === 'fight' && t > T.up + 0.45) return Object.assign(this.walk(t, T.up + 0.45, [[sx, sy], TBP.back], 20), { dir: t > T.up + 0.55 && t < T.up + 1.5 ? -1 : 1, sit: 0 });
      if (t > T.sit) { const g = this.walk(t, T.sit, [[x, y], [sx - 10, sy + 1], [sx, sy]], 30); return Object.assign(g, { dir: 1, sit: smooth((t - T.sat + 0.1) / 0.5) * (1 - smooth((t - T.up) / 0.45)) }); }
      return Object.assign(w, { dir: 1, sit: 0 });
    }
    if (this.go === 'walk' && t > T.on) return Object.assign(this.walk(t, T.on, [[TBP.watch[0] - 98, 299], [TBP.watch[0] - 300, 299]], 30), { dir: -1 });
    if (this.go === 'walk' && t > T.leave + 0.15) return Object.assign(this.walk(t, T.leave + 0.15, [TBP.watch, [TBP.watch[0] - 40, 298], [TBP.watch[0] - 98, 299]], 28), { dir: this.back(t, 0.2) ? 1 : -1 });
    if (t > T.sit + 0.7) return Object.assign(this.walk(t, T.sit + 0.7, [[x, y], TBP.watch], 24), { dir: 1 });
    return Object.assign(w, { dir: 1 });
  },
  // (walking on: they stop and look back when he calls after them, until Sophie has said her piece)
  back(t, lag = 0) { return t > this.St('warm') + 0.35 + lag && t < this.En('nice') - 0.4; },
  // {hero} on the stool: sat, his forearms on the table's edge
  heroAt(t) {
    const o = Crossroads.heroAt.call(this, t), k = this.place('hero', t).sit || 0; if (k <= 0.001) return o;
    const { pz, stn } = GC, flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 });
    const SEAT = stn(10, 0, 0, 0, [13, -3], [14, 3]), look = this.ev(t, this.T.deal, this.T.o2 + 1.5, 0.5, 0.6);
    o.p = poseMix(o.p, flat(SEAT, { f: 36, s: 4, u: 98 - 4 * look }, { f: 32, s: -6, u: 96 - 4 * look }, 0.2 + 0.1 * look), k); o.p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    return o;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); };
    const W = [376, 246, 1.5], ALL = [372, 252, 1.9], TAB = [404, 256, 3.1], HIM = [416, 258, 2.4], GONE = [330, 250, 1.75];
    k(T.arrive - 2.4, 0, 0, 0); k(T.arrive + 0.4, ...ALL);
    const d0 = this.LINES.find(l => l.who === 'dealer'); if (d0) { k(this.St(d0.id) - 0.4, ...ALL); k(this.St(d0.id) + 0.6, ...TAB); k(this.En(d0.id) + 0.4, ...TAB); }
    if (this.first) { k(this.St('lose') + 0.4, ...HIM); k(this.En('five'), ...HIM); k(this.St('how') + 0.5, ...ALL); }
    k(T.sit, ...ALL); k(T.sat + 1, ...ALL); k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); k(T.again, ...ALL); k(T.again + 1, ...W); if (this.go) k(T.b, ...(this.go === 'cards' && isFinite(T.back) ? ALL : W));
    if (this.go === 'cards') { k(T.b + 0.8, ...ALL); if (!isFinite(T.back)) { k(T.sq - 0.6, ...ALL); k(T.sq + 0.5, ...HIM); } }
    if (this.go === 'hand') { k(T.b + 0.8, ...ALL); k(T.deal - 0.5, ...ALL); k(T.deal + 0.5, ...TAB); if (isFinite(this.out)) k(this.out, ...TAB); }
    if (this.go === 'fight') { k(T.b + 0.8, ...ALL); k(T.sq - 1, ...ALL); k(T.sq, ...HIM); k(this.out + 0.4, 418, 258, 2.6); }
    if (this.go === 'walk') { k(T.b + 0.8, ...ALL); k(T.leave, ...ALL); k(T.leave + 2.6, ...GONE); k(T.on + 0.4, ...GONE); k(this.out, 300, 250, 1.6); }
    const F = { x: lead + 80, y: 242, z: 1.7 }; if (t < K[0][0]) return F; K[0][1] = F; K.sort((a, b) => a[0] - b[0]); let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- the table: the stools, the felt, what is on it, the lantern
  drawStool(q, x, y) { q.globalAlpha = 0.35; q.fillStyle = '#05060c'; q.fillRect(Math.round(x) - 4, Math.round(y), 9, 1); q.globalAlpha = 1; dlBlit(q, dlStoolSprite(), x, y, 1); },
  stack(q, x, y, n, c0 = 0) { for (let i = 0; i < n; i++) dlChipQ(q, x, y - i, c0 + i, 0.34); },
  flat(q, x, y, face) { dlCardQ(q, x, y, { w: 5, h: 3, back: !face, suit: '' }); },
  drawTable(q, t) {
    const T = this.T, [cx, cy] = TBP.table, fy = cy - DL_TH - 2, S = this.score;
    q.globalAlpha = 0.4; q.fillStyle = '#05060c'; q.fillRect(cx - 14, cy, 28, 1); q.fillRect(cx - 12, cy + 1, 24, 1); q.globalAlpha = 1;
    dlBlit(q, dlTableSprite({ chips: [], cards: [] }), cx, cy, 1); dlNotchQ(q, cx, cy, Math.min(9, S.notches));
    // the lantern, at the back of the felt
    const R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(cx + a, fy + b, w, h); }, fl = Math.floor(t * 9) % 3;
    R(-3, -11, 6, 1, '#141016'); R(-1, -13, 2, 2, '#141016'); R(-2, -10, 5, 8, '#141016'); R(-1, -9, 3, 6, ['#e8a848', '#f0c060', '#dc9a3c'][fl]); R(0, -8, 1, 3, fl === 1 ? '#fff4d0' : '#ffe8a8'); R(-3, -2, 7, 1, '#2a2228');
    q.globalAlpha = 0.1; q.fillStyle = '#f0c060'; q.fillRect(cx - 7, fy - 14, 15, 13); q.globalAlpha = 1;
    // what he has won off the party before: a tall stack on his side for each fight
    for (let i = 0; i < Math.min(3, S.stacks); i++) this.stack(q, cx + 10 - i * 3, fy, 6, 1);
    // his game against the stool: its pile grows, his goes down
    const n = this.loopN(t), u = this.loopU(t), playing = t < T.playEnd, done = playing && u > 4.1 ? 1 : 0, paid = smooth((t - T.pay) / 0.4), hers = clamp(3 + n + done, 1, 9), his = clamp(9 - n - done, 2, 9);
    this.stack(q, cx - 10, fy + 2, hers + (paid >= 1 ? 2 : 0), 0); this.stack(q, cx + 10, fy + 2, his - (paid > 0 ? 2 : 0), 0);
    if (playing && u > 3.65 && u < 4.1) this.stack(q, lerp(cx + 10, cx - 10, smooth((u - 3.65) / 0.45)), fy + 2, 2, 5);
    if (paid > 0 && paid < 1) this.stack(q, lerp(cx + 10, cx - 10, paid), fy + 2, 2, 5);
    if (playing) {
      if (u > 0.35 && u < 4.95) { const k = smooth((u - 0.35) / 0.4), g = smooth((u - 4.5) / 0.4); this.flat(q, lerp(lerp(cx + 9, cx - 8, k), cx + 9, g), fy + 2, u > 2.2); }
      if (u > 1.2 && u < 4.95) this.flat(q, lerp(cx + 7, cx + 9, smooth((u - 4.5) / 0.4)), fy + 2, true);
    }
  },

  // ---------------------------------------------------------------- the hand: three big cards over the table, on the screen
  drawCards(t) {
    const T = this.T; this.rects = []; if (this.go !== 'hand' || t < T.deal) return; const g = UI.g, H = this.hand, from = this.toUI(...TBP.hand);
    for (let i = 0; i < 3; i++) {
      const a = T.deal + i * 0.32, k = smooth((t - a) / 0.28); if (k <= 0) continue;
      const to = this.toUI(TBP.slots[i], 247), on = this.phase === 'bet' && this.bsel === i, picked = this.bpick === i, lift = (on ? 5 : 0) + (picked ? 4 : 0);
      const x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k) - 12 * Math.sin(Math.PI * k) - lift;
      const turnAt = this.bpick == null ? Infinity : picked ? T.pick + 0.15 : i === (this.bpick + 1) % 3 ? T.o1 : T.o2, f = clamp((t - turnAt) / 0.3, 0, 1), sq = Math.cos(Math.PI * f);
      const sc = lerp(0.35, 1, k), w = Math.max(1, Math.round(TB_CW * sc * Math.abs(sq))), h = Math.round(TB_CH * sc);
      this.cardUI(g, x, y, w, h, f > 0.5, H.order[i], H.suits[i], on || (picked && f >= 1), this.bpick != null && !picked && f >= 1);
      this.rects.push({ x: to.x - TB_CW / 2 - 2, y: to.y - TB_CH / 2 - 8, w: TB_CW + 4, h: TB_CH + 12, i });
    }
    if (this.phase === 'bet') {
      const hint = `Ace: +${TABLE_WIN} gold     King: no change     Three: -${TABLE_BET} gold`, at = this.toUI(TBP.slots[1], 247), wd = uiTextW(hint, {});
      uiText(hint, Math.round(at.x - wd / 2), Math.round(at.y - TB_CH / 2 - 12), { color: HY.cream, edge: 'line' });
    }
  },
  cardUI(g, cx, cy, w, h, face, card, suit, hot, dim) {
    const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), S = DL_SIGN[suit];
    uiBox(x - 1, y - 1, w + 2, h + 2, hot ? HOT[0] : '#120c0a'); if (hot) { uiBox(x - 2, y, 1, h, HOT[0]); uiBox(x + w + 1, y, 1, h, HOT[0]); }
    if (!face) {
      uiBox(x, y, w, h, '#174a30'); if (w > 4) { uiBox(x + 1, y + 1, w - 2, h - 2, '#5aa47a'); uiBox(x + 2, y + 2, w - 4, h - 4, '#2a7048'); for (let j = 3; j < h - 3; j += 2) for (let i = 3 + (j % 4 === 1 ? 1 : 0); i < w - 3; i += 2) uiBox(x + i, y + j, 1, 1, '#174a30'); }
      return;
    }
    uiBox(x, y, w, h, '#f4eedc'); uiBox(x, y + h - 2, w, 2, '#dcd4c0'); if (w < TB_CW - 3 || !S) return;
    const pip = (px, py, s) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const z = S.rows[j][i]; if (z !== '.') uiBox(px + i * s, py + j * s, s, s, S.pal[z]); } };
    uiText(TB_RANK[card], x + 3, y + 9, { color: S.pal.a }); uiText(TB_RANK[card], x + w - 8, y + h - 4, { color: S.pal.a });
    if (card === 'ace') pip(x + Math.round(w / 2) - 10, y + Math.round(h / 2) - 10, 3);
    else if (card === 'king') pip(x + Math.round(w / 2) - 7, y + Math.round(h / 2) - 7, 2);
    else for (let n = 0; n < 3; n++) pip(x + Math.round(w / 2) - 3, y + 9 + n * 10, 1);
    if (dim) { g.save(); g.globalAlpha = 0.35; uiBox(x, y, w, h, '#05040a'); g.restore(); }
  },

  // ---------------------------------------------------------------- one frame
  sounds(t) {
    const T = this.T;
    if (t < T.playEnd) { const n = Math.floor((t - this.L0) / TB_LOOP), b = this.L0 + n * TB_LOOP; for (const [id, at, snd] of [['d', 0.4, 'dlLay'], ['m', 1.15, 'dlLay'], ['f', 2.2, 'dlSlap'], ['c', 3.75, 'dlChips'], ['g', 4.85, 'dlSquare']]) this.cue(id + n, b + at, snd); }
    this.cue('sit', T.sat, 'dlSit'); for (let i = 0; i < 3; i++) this.cue('deal' + i, T.deal + i * 0.32, 'dlFlick');
    this.cue('o1', T.o1, 'dlSlap'); this.cue('o2', T.o2, 'dlSlap'); this.cue('pay', T.pay, 'dlChips'); this.cue('sq0', T.sq, 'dlSquare'); this.cue('sq1', T.sq + 0.4, 'dlSquare');
    if (this.go && isFinite(this.out)) this.cue('fade', this.out, 'whoosh');
  },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    if (this.go === 'hand' && this.bpick == null && this.phase === 'branch' && t >= T.bet) { this.phase = 'bet'; this.betT = App.wall; Sfx.play('uiMove'); }
    if (this.go === 'cards' && this.phase === 'branch' && t >= T.cards) this.cardsBegin();
    if (this.go === 'cards' && this.phase === 'branch' && t >= T.back) { this.go = null; T.again = t; T.b = T.sq = T.back = Infinity; this.sel = 0; this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    this.sounds(t);
    const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    // (the camera before the lens opens: it reads Cam when it begins)
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use(typeof actField === 'function' && Run.s ? actField(Run.s, 'fight') : 'cliff');
    const g = Lens.begin();
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => Fx.drawFloor(q, t));
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w);
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    const D = all.map(s => ({ y: s.at.y, f: () => { const A = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: A.shade, rimL: A.rimL, rimR: A.rimR }); } }));
    D.push({ y: TBP.seat[1] - 0.5, f: () => Lens.chunky(q => this.drawStool(q, TBP.seat[0], TBP.seat[1] + 1)) }, { y: TBP.him[1] - 0.5, f: () => Lens.chunky(q => this.drawStool(q, TBP.him[0], TBP.him[1] + 1)) }, { y: TBP.table[1], f: () => Lens.chunky(q => this.drawTable(q, t)) });
    D.sort((a, b) => a.y - b.y).forEach(d => d.f());
    Lens.chunky(q => Fx.draw(q, t)); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  drawUI(t) { this.drawCards(t); Crossroads.drawUI.call(this, t); },
  keysNow() { return this.phase === 'bet' ? [['ARROWS', 'choose'], ['SPACE', 'pick']] : this.phase === 'away' ? [] : null; },
  key(code) {
    if (this.phase === 'away') return true;
    if (this.phase === 'bet') {
      if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowUp' || code === 'KeyW') { this.bsel = (this.bsel + 2) % 3; Sfx.play('uiMove'); }
      else if (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowDown' || code === 'KeyS') { this.bsel = (this.bsel + 1) % 3; Sfx.play('uiMove'); }
      else if (ACT_KEYS.has(code)) this.pickCard(this.bsel);
      return true;
    }
    // (before the hand is picked, nothing skips past the deal)
    const o = this.out; if (this.go === 'hand' && this.bpick == null) this.out = this.T.bet; else if (this.go === 'cards' && this.phase === 'branch') this.out = Math.min(this.T.cards, this.T.back); const r = Crossroads.key.call(this, code); this.out = o; return r;
  },
  cardAt(x, y) { const r = this.rects.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); return r ? r.i : -1; },
  hover(x, y) { if (this.phase === 'bet') { const i = this.cardAt(x, y); if (i >= 0 && i !== this.bsel) { this.bsel = i; Sfx.play('uiMove'); } return; } Crossroads.hover.call(this, x, y); },
  click(x, y, button) { if (this.phase === 'away') return; if (this.phase === 'bet') { const i = this.cardAt(x, y); if (i >= 0) { this.bsel = i; this.pickCard(i); } return; } Crossroads.click.call(this, x, y, button); },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; if (this.CHOICES[i].dim) { Sfx.play('deny'); return; } Crossroads.pick.call(this, i); },
  end() { Fx.list = this.fx0 || []; Crossroads.end.call(this); },
}));
// (worked out each time it is asked for, so the gold they have is the gold they have now)
Object.defineProperty(Table, 'CHOICES', { configurable: true, get() {
  const s = Run.s, poor = !s || s.gold < TABLE_BET;
  return [
    { label: 'Play him for real', sub: 'Fight the Dealer. You keep going whether you win or lose', go: 'fight' },
    { label: 'Play one hand for coin', sub: poor ? `You need ${TABLE_BET} gold` : `${TABLE_BET} gold to play. Pick one of three cards`, go: 'hand', dim: poor },
  ].concat(typeof Cards !== 'undefined' ? [{ label: 'Play cards with him', sub: 'A game of Three Pots. Losing costs you nothing, and you can still fight him after', go: 'cards' }] : [], [
    { label: 'Walk on', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ]);
} });
