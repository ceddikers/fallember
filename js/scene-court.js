'use strict';
// COURT IS IN SESSION (plan 56, step 17; 2026-12-20): how the Magistrate is met. Built on the crossroads scene (js/crossroads.js). What each
// way through it gives: js/court.js. His body: js/foes/magistrate.js. The room: js/fields-court.js.
//
//   - the party walks into a round room with no roof and half a floor. He is sat at the far side on a pile of his own tablets, reading. He
//     tells them they are late without looking up, and reads their names off a list. Then he looks up;
//   - STAND TRIAL: he has a page to finish. The fight opens on him finishing it (ARRIVE.magistrate);
//   - PAY THE FINE: Simon walks the money over, he counts it, writes a receipt, tears it out and hands it over;
//   - LEAVE THE ROOM: he writes down that they left, and when, and everything they say about it;
//   - met before: he reads the last case back out of the book: who broke which law, and whether the Sentence landed.
const CTP = {
  stop: { archer: [300, 285], duelist: [276, 298], hero: [250, 286], mage: [226, 299], healer: [202, 287] },
  him: [452, 288], pay: [421, 290], hand: [439, 258],          // (his place, the same one as in the fight; where Simon stands to pay; his hand, held out)
};
// what each of them says to having theirs read out
const CT_BACK = {
  hero: { mood: 'half', text: 'Yeah, that was me.' }, mage: { mood: 'flustered', text: 'I said sorry!' }, duelist: { mood: 'smirk', text: "I'd do it again." },
  archer: { mood: 'surprised', text: 'You wrote that down?' }, healer: { mood: 'neutral', text: 'I had a good reason.' },
};
const CT_END = { hit: 'The Sentence landed.', guarded: 'Guarded the Sentence.', clean: 'Blocked the Sentence, and cracked my tablet.' };
const Court = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ magistrate: 'THE MAGISTRATE' }),
  FIRST: [
    { id: 'see', who: 'mage', mood: 'neutral', text: "Is that a courtroom? What's it doing up here?" },
    { id: 'half', who: 'duelist', mood: 'neutral', text: "Look where you're putting your feet. Here, take my arm." },
    { id: 'hi', who: 'magistrate', friends: { hero: 'look' }, text: "You're late." },
    { id: 'what', who: 'hero', mood: 'surprised', text: 'Late for what?' },
    { id: 'list', who: 'magistrate', friends: { mage: 'lean' }, cueWord: "hearing", text: "Your hearing. {hero}, Sophie, Simon, Tess, Celestia. All present now." },
    { id: 'why', who: 'archer', mood: 'surprised', text: "He knew we were coming. Did any of you know about a hearing?" },
    { id: 'did', who: 'mage', mood: 'worried', text: "No. Were we supposed to get a letter or something?" },
    { id: 'find', who: 'magistrate', friends: { healer: 'tilt' }, text: "It was posted on the door. You can contest the charge or pay forty gold." },
    { id: 'for', who: 'healer', mood: 'surprised', text: "Which door? There's a whole wall missing." },
    { id: 'late', who: 'magistrate', friends: { duelist: 'tilt' }, cueWord: "fell", text: "The one that fell. Shall I put you down for a trial?" },
  ],
  STAND: [
    { id: 'take', who: 'hero', mood: 'determined', text: "We'll stand trial. How could we be on time if we never got the notice?", pre: 0.2 },
    { id: 'rule', who: 'magistrate', text: "You may raise that in court. I'll post a law each round. Break it and I pass sentence." },
    { id: 'you', who: 'mage', mood: 'worried', friends: { hero: 'look' }, cueWord: "laws", text: "Do those laws apply to you too?" },
    { id: 'never', who: 'magistrate', text: "They do. I've yet to break one." },
    { id: 'tire', who: 'duelist', mood: 'surprised', text: "What happens if you do?" },
    { id: 'page', who: 'magistrate', friends: { duelist: 'tilt', archer: 'soft' }, text: "I suppose I'd have to write myself up. One moment, I need a fresh page." },
  ],
  PAY: [
    { id: 'just', who: 'hero', mood: 'half', text: "We'll just pay it. Simon?", pre: 0.2 },
    { id: 'carry', who: 'duelist', mood: 'bored', text: "Remind me how I ended up looking after the money." },
    { id: 'allow', who: 'archer', mood: 'grin', friends: { duelist: 'duck' }, text: "You said you didn't trust me with it. You want to change your mind?" },
    { id: 'count', who: 'magistrate', text: 'Thirty-eight. Thirty-nine. Forty. Thank you.' },
    { id: 'write', who: 'magistrate', text: 'Received, forty gold, for being late. Paid in full.' },
    { id: 'do', who: 'duelist', mood: 'neutral', text: 'What does this do?', pre: 1.2 },
    { id: 'says', who: 'magistrate', text: 'It says you paid.' },
    { id: 'lose', who: 'duelist', mood: 'neutral', text: 'And if I lose it?' },
    { id: 'then', who: 'magistrate', friends: { hero: 'bow' }, text: "Then it doesn't." },
  ],
  LEAVE: [
    { id: 'go', who: 'hero', mood: 'half', text: 'I think we might just go, actually.', pre: 0.2 },
    { id: 'left', who: 'magistrate', text: 'Left the room, ten past four.' },
    { id: 'time', who: 'archer', react: 'jump', mood: 'surprised', text: 'Is it ten past four already?' },
    { id: 'ask', who: 'magistrate', friends: { archer: 'duck' }, text: 'Came back to ask the time, eleven past four.' },
    { id: 'stop', who: 'mage', mood: 'flustered', text: "Tess, please stop helping. He's writing it all down!" },
    { id: 'told', who: 'magistrate', text: 'All of it, yes. Eleven past four.', pre: 0.3 },
  ],
  // met before: how it went, read back out of the book
  again(P) {
    const L = [], say = (id, text) => L.push({ id, who: 'magistrate', text }), talk = (who, mood, text) => L.push({ who, mood, text });
    L.push({ id: 'see', who: 'archer', mood: 'neutral', text: "Oh no. It's the book man." });
    if (P.how === 'paid') { say('hi', "You're late again."); talk('duelist', 'smirk', 'I still have the receipt.'); say('find', "That was for last time. It's forty gold, or you can stand trial."); return L; }
    if (P.how === 'left') { say('hi', 'Came back, twenty past four.'); talk('archer', 'surprised', 'We were gone for days!'); say('find', "I'll put that in. Will it be the trial this time, or the fine?"); return L; }
    say('hi', `Sit down, please. Case number ${(P.won || 0) + (P.lost || 0)}. I'll read it back.`); talk('hero', 'half', "There's nothing to sit on.");
    // (the same one breaking the same law twice is read once)
    const B = (P.book || []).filter(b => MJ_LAWS[b.law]), seen = new Set(), all = B.filter(b => { const k = b.who + b.law; if (seen.has(k)) return false; seen.add(k); return true; }), R = all.slice(0, COURT_READ), more = all.length - R.length;
    const nm = k => (k === 'hero' ? '{hero}' : CAST_NAMES[k] || KITS[k].name);
    R.forEach((b, i) => say('r' + i, `${nm(b.who)} broke ${MJ_LAWS[b.law].name}. ${CT_END[b.how] || CT_END.hit}`));
    if (R.length) { const w = R[R.length - 1].who, A = CT_BACK[w]; if (A) talk(w, A.mood, A.text); } else { say('r0', 'Nobody broke a single law.'); talk('healer', 'happy', "That was good, wasn't it?"); say('r1', 'It was very short.'); }
    if (more > 0) say('more', more === 1 ? "There's one more. You know what you did." : `There are ${more} more. I won't read them all.`);
    const won = P.how === 'won', cr = (P.cracked || []).length; say('verd', won ? 'The party won.' : 'The court won.');
    say('find', cr ? `I've had the ${cr > 1 ? 'tablets' : 'tablet'} mended. We'll start with ${cr > 1 ? 'those' : 'that one'}. Or there's the fine.` : won ? "And you're late for this one. Trial, or the fine?" : "You can ask for another trial. Or there's the fine.");
    return L;
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = XR_ORDER.filter(k => here.includes(k)).concat('magistrate'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.fx0 = Fx.list; Fx.list = [];
    const past = courtPast(); this.first = !(past && past.how);
    this.LINES = this.cast(this.first ? this.FIRST : this.again(past)); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); }, St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.b = T.go = T.up = T.tear = T.slip = T.took = T.leave = T.run = Infinity;
    this.wait = (i, t) => (i === this.li('see') ? Math.max(t, this.first ? 2.2 : T.arrive - 2.4) : i === this.li('hi') ? Math.max(t, T.arrive + 0.5) : t);
    this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast({ fight: this.STAND, pay: this.PAY, walk: this.LEAVE }[go])); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'pay' && i === at('count')) { T.go = this.S[at('allow')] + 0.5; T.up = T.go + 3.1; return Math.max(u, T.up + 0.7); }
      if (go === 'pay' && i === at('do')) { T.tear = this.E[i - 1] + 0.05; T.slip = T.tear + 0.35; T.took = T.slip + 0.75; return Math.max(u, T.took + 0.4); }
      if (go === 'walk' && i === at('left')) T.leave = u - 0.4; if (go === 'walk' && i === at('told')) T.run = u - 0.5; return u;
    };
    const end = this.times(i0, t); this.phase = 'branch'; this.out = go === 'walk' ? Math.max(end, T.run + 2.2) : end + 0.1; this.len = this.out + 1;
  },

  // ---------------------------------------------------------------- him
  hisPose(t) {
    const T = this.T, p = Object.assign({}, MJ_POSES.aRead), mix = (o, k) => { if (k > 0.002) for (const c in o) p[c] = c === 'face' ? (k > 0.5 ? o[c] : p[c]) : lerp(p[c], o[c], k); }, sp = (id, a = -0.15, b = 0.1) => this.ev(t, this.St(id) + a, this.En(id) + b, 0.28, 0.35);
    castBreath(p, t, 0);
    const UP = { tip: -4, lean: 2, face: 0 }, PEN = { rEx: 3, rEy: -27, rHx: 12, rHy: -37, tip: 17, lean: 4 }, OUT = { rEx: 8, rEy: -27, rHx: 19, rHy: -30, tip: -1, lean: 6, face: 0 };
    // a page turned every few seconds; none while he writes or looks at them
    for (const a of [T.arrive - 2.2, T.arrive + 0.1].concat([0, 1, 2, 3, 4, 5, 6, 7].map(i => T.choice + 2.5 + i * 4.6).filter(a => a < T.b))) if (t > a && t < a + 0.5) p.pg = (t - a) / 0.5;
    // his finger down the list of names, and down what he reads back
    const LI = ['list', 'r0', 'r1', 'r2']; for (const id of LI) { const k = sp(id); if (k > 0) mix({ rEx: 2, rEy: -27, rHx: 14, rHy: -38 + 5 * clamp((t - this.St(id)) / Math.max(0.1, this.En(id) - this.St(id)), 0, 1), tip: 14 }, k); }
    mix(UP, Math.max(sp('find', 0.2), sp('late'), sp('rule', 0.5), sp('never', -0.2, 0.3), this.first ? 0 : sp('verd'), sp('says'), sp('then'), this.ev(t, this.En('for') - 0.8, this.En('late'), 0.3, 0.4)));
    // the money: his hand out for it, then each coin turned over with a thumb
    mix(OUT, this.ev(t, T.up - 0.7, T.up + 0.35, 0.35, 0.3)); mix({ rEx: 4, rEy: -25, rHx: 12, rHy: -30 + (Math.floor(t * 6) % 2), tip: 12, lean: 4 }, sp('count', 0, -0.4));
    // writing, the nib going to and fro
    const w = Math.max(sp('write', 0.1, -0.1), sp('left', 0.1), sp('ask', 0.1), sp('told', -0.1, 0.8)); if (w > 0) { const q = Math.floor(t * 15) / 15; mix(Object.assign({}, PEN, { rHx: PEN.rHx - 1 + 4 * (q * 1.4 % 1), rHy: PEN.rHy + Math.floor(q * 7.5) % 2 }), w); }
    // the page torn out, and held out to Simon
    mix({ rEx: 5, rEy: -29, rHx: 14 + 5 * smooth((t - T.tear) / 0.2), rHy: -39, tip: 8 }, this.ev(t, T.tear - 0.2, T.slip, 0.18, 0.25)); mix(OUT, this.ev(t, T.slip, T.took + 0.15, 0.3, 0.4));
    return p;          // (his near hand is never on the maul here: aRead has gn 0)
  },
  pose(k, t) {
    if (k === 'magistrate') return this.hisPose(t); const p = Crossroads.pose.call(this, k, t), T = this.T, C = this.P[k]; if (!p) return p;
    if (k === 'duelist' && this.go === 'pay') {
      const [hx, hy] = CTP.hand, purse = this.ev(t, T.go - 0.2, T.up - 0.1, 0.3, 0.2), give = this.ev(t, T.up - 0.45, T.up + 0.15, 0.3, 0.3), take = this.ev(t, T.slip + 0.2, T.took, 0.3, 0.25), read = this.ev(t, T.took + 0.05, this.out + 2, 0.3, 0.3);
      this.reach(p, 'l', purse * (1 - give), C, C.x + 11, C.y - 26); this.reach(p, 'l', Math.max(give, take), C, hx, hy + 1); this.reach(p, 'l', read * (1 - take), C, C.x + 10, C.y - 28); p.tip += 8 * read * (1 - this.ev(t, this.St('says'), this.En('says'), 0.2, 0.2));
    }
    if (C.run > 0) { p.lean += 3 * C.run; p.tip += 3 * C.run; p.drop += C.run; }
    return p;
  },
  low() { return 0; },
  sprite(kind, t) {
    if (kind === 'magistrate' && !this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART.magistrate, u: { id: 0, kind, side: 'enemy', mem: {} } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- where everyone is
  pathIn(k) { const [x, y] = CTP.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'magistrate') return { x: CTP.him[0] + Math.round(MJ_POSES.aRead.sx || 0), y: CTP.him[1], dir: -1, gone: 0, on: 0 };
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, [x, y] = CTP.stop[k], w = this.walk(t, T.walk - off, this.pathIn(k), XR.V);
    if (this.go === 'pay' && k === 'duelist' && t > T.go) return Object.assign(this.walk(t, T.go, [[x, y], [lerp(x, CTP.pay[0], 0.5), y + 4], CTP.pay], 56), { dir: 1 });
    if (this.go === 'walk' && t > T.leave) {
      // off they go; Tess turns back to ask the time, Sophie turns back for Tess; then all of them run for it
      const lag = { healer: 0, mage: 0.12, hero: 0.3, duelist: 0.2, archer: 0.45 }[k] || 0, q = this.walk(t, T.leave + lag, [[x, y], [x - 24, y + 3], [x - 46, y + 4]], XR.V * 1.15);
      if (t > T.run + lag * 0.6) { const r = this.walk(t, T.run + lag * 0.6, [[x - 46, y + 4], [x - 150, y + 6], [x - 290, y + 4]], XR.V * 3); return Object.assign(r, { dir: -1, run: clamp(((r.spd || 0) - 30) / 30, 0, 1) }); }
      const back = k === 'archer' ? t > this.St('time') - 0.35 : k === 'mage' ? t > this.St('stop') - 0.3 : t > this.St('ask') + 0.2 + lag; return Object.assign(q, { dir: t < T.leave + lag || (q.done && back) ? 1 : -1 });
    }
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, W = [344, 240, 1.4], HIM = [434, 250, 2.35], ALL = [350, 248, 1.75], THEM = [264, 250, 2.1];
    k(T.arrive - 2.4, 0, 0, 0); k(T.arrive + 0.4, ...ALL);
    if (this.first) { k(this.St('list') - 0.4, ...ALL); k(this.St('list') + 0.8, ...HIM); k(this.En('list') - 0.2, 438, 250, 2.45); k(this.St('why') + 0.5, ...THEM); k(this.En('did') - 0.2, ...THEM); k(this.St('find') + 0.6, ...HIM); k(this.En('find') - 0.2, ...HIM); k(this.St('for') + 0.6, ...ALL); }
    else if (this.li('r0') >= 0) { k(this.St('r0') - 0.4, ...ALL); k(this.St('r0') + 0.8, ...HIM); k(this.St('verd') - 0.3, ...HIM); k(this.St('verd') + 0.7, ...ALL); }
    k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); if (this.go) k(T.b, ...W);
    if (this.go === 'fight') { k(T.b + 0.8, ...ALL); k(this.St('never') - 0.3, ...ALL); k(this.St('never') + 0.6, ...HIM); k(this.En('never'), ...HIM); k(this.St('tire') + 0.5, ...ALL); k(this.St('page'), ...ALL); k(this.out + 0.4, 418, 250, 1.95); }
    if (this.go === 'pay') { k(T.b + 0.8, ...ALL); k(T.go + 0.8, ...ALL); k(T.up - 0.2, 432, 252, 2.4); k(this.out, 432, 252, 2.5); }
    if (this.go === 'walk') { k(T.b + 0.8, ...ALL); k(T.leave, ...ALL); k(T.leave + 1.8, 318, 246, 1.6); k(T.run + 0.4, 318, 246, 1.6); k(T.run + 2.2, 372, 248, 1.8); }
    const F = { x: lead + 80, y: 240, z: 1.7 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- what is handed over: the purse, and the slip of paper
  drawHanded(q, t) {
    const T = this.T; if (this.go !== 'pay') return; const D = this.P.duelist, [hx, hy] = CTP.hand, R = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
    if (D && t > T.go && t < T.up + 0.5) {          // (in Simon's hand on the way over, then in his)
      const k = smooth((t - T.up + 0.45) / 0.35), x = lerp(D.x + 12, hx, k), y = lerp(D.y - 22, hy + 4, k), d = t > T.up + 0.1 ? 3 * smooth((t - T.up - 0.1) / 0.3) : 0;
      R(x - 4, y - 2 + d, 8, 6, '#1e120e'); R(x - 3, y - 3 + d, 6, 8, '#1e120e'); R(x - 3, y - 2 + d, 6, 5, '#7a4a28'); R(x - 3, y - 2 + d, 2, 4, '#b07840'); R(x - 2, y - 4 + d, 4, 2, '#e8b040'); R(x - 2, y - 5 + d, 4, 1, '#7a4a28');
    }
    if (t > T.tear + 0.1) {          // (torn out of the book, held out, and then in Simon's hand for good)
      const a = { x: CTP.him[0] - 9, y: CTP.him[1] - 40 }, k1 = smooth((t - T.slip) / 0.35), k2 = D ? smooth((t - T.took) / 0.35) : 0, x = lerp(lerp(a.x, hx, k1), D ? D.x + 11 : hx, k2), y = lerp(lerp(a.y, hy - 2, k1), D ? D.y - 32 : hy, k2), f = Math.sin(t * 9) * (1 - k2) * 0.6;
      R(x - 4, y - 5 + f, 8, 10, '#2a1c18'); R(x - 3, y - 4 + f, 6, 8, '#f0e4c8'); R(x - 3, y - 4 + f, 6, 1, '#fffaf0'); for (const [j, w] of [[-2, 4], [0, 3], [2, 2]]) R(x - 2, y + j + f, w, 1, '#8a7460'); R(x + 1, y + 2 + f, 2, 2, '#c8862c');
    }
  },

  // ---------------------------------------------------------------- one frame
  sounds(t) {
    const T = this.T, at = id => this.St(id); for (const [id, a] of [['p0', T.arrive - 2.2], ['p1', T.arrive + 0.1]].concat([0, 1, 2, 3].map(i => ['q' + i, T.choice + 2.5 + i * 4.6]))) if (a < T.b) this.cue(id, a, 'mjPage');
    for (const id of ['write', 'left', 'ask', 'told']) for (let i = 0; i < 3; i++) if (at(id) + 0.3 + i * 0.6 < this.En(id)) this.cue(id + i, at(id) + 0.3 + i * 0.6, 'mjPen');
    this.cue('purse', T.up + 0.05, 'coin'); for (let i = 0; i < 3; i++) this.cue('c' + i, at('count') + 0.2 + i * 0.75, 'mjCoin'); this.cue('tear', T.tear + 0.05, 'mjTear'); this.cue('took', T.took, 'mjPage');
  },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; } this.sounds(t);
    const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use('hangcourt');
    const g = Lens.begin();          // (after the camera: the lens reads Cam when it begins)
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => Fx.drawFloor(q, t));
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    const beat = this.stageReaction(t, all);
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const A = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw ?? s.at.y, { shade: A.shade, rimL: A.rimL, rimR: A.rimR }); }
    Lens.chunky(q => { this.drawHanded(q, t); Fx.draw(q, t); });
    this.drawReaction(beat); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; if (this.CHOICES[i].dim) { Sfx.play('deny'); return; } Crossroads.pick.call(this, i); },
  end() { Fx.list = this.fx0 || []; Crossroads.end.call(this); },
}));
// (worked out each time it is asked for, so the gold they have is the gold they have now)
Object.defineProperty(Court, 'CHOICES', { configurable: true, get() {
  const s = Run.s, poor = !s || s.gold < COURT_FINE;
  return [
    { label: 'Stand trial', sub: 'Fight the Magistrate. You keep going whether you win or lose', go: 'fight' },
    { label: 'Pay the fine', sub: poor ? `You need ${COURT_FINE} gold` : `-${COURT_FINE} gold. You get a receipt`, go: 'pay', dim: poor },
    { label: 'Leave the room', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ];
} });
Object.assign(SOUNDS, {
  // a nib on paper; one coin put down on another; a page torn out along the spine
  mjPen(S, t) { for (let i = 0; i < 5; i++) S.swish(t + i * 0.1 + 0.02 * (i % 2), { dur: 0.07, f0: 3000, fp: 4600 + 500 * (i % 3), f1: 3200, q: 2, gain: 0.03, peak: 0.5, pan: 0.2 }); },
  mjCoin(S, t) { S.tone(t, 0.16, { type: 'triangle', f0: 2900, f1: 2850, gain: 0.045, attack: 0.001 }); S.tone(t, 0.1, { type: 'sine', f0: 4300, f1: 4250, gain: 0.025, attack: 0.001 }); },
  mjTear(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.03, { dur: 0.03, f: 2200 + 240 * i, q: 1.2, gain: 0.05 + 0.005 * i }); },
});
