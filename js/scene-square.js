'use strict';
// TONIGHT ONLY (plan 72, section 3.7; 2026-12-23): how the Juggler is met. Built on the crossroads scene (js/crossroads.js). What each way
// through it gives: js/square.js. Her body: js/foes/juggler.js. The place: js/fields-square.js.
//
//   - a square in area 4's harbour town (js/fields-square2.js; before 2026-12-24 a piece of it hung in the wound), its lamps lit. Somebody is doing a show in it, very loudly, to empty chairs.
//     She finishes on the knives, nobody claps, and she bows to the chairs;
//   - SIT DOWN AND WATCH: all five sit. She sees them and doesn't know what to do with herself. Then she does the whole show properly. It
//     goes on after the bow, if somebody will catch things. That is the fight;
//   - ASK FOR A LESSON: no fight. She throws, {hero} catches and throws back, with her real things in their real times (JG_THING, jgPath),
//     so whoever plays it knows how each one falls when it comes to a fight. Three on the ground and it's over;
//   - WALK PAST: they go by on tiptoe, right in front of her. She starts again from the beginning;
//   - met before: the bill by the stage has kept count of the shows, and of how many people came.
const SQP = {
  chair: { archer: [302, 281], hero: [256, 281], healer: [210, 281], duelist: [279, 294], mage: [233, 294] },
  her: [452, 288], trunk: [497, 277], learn: [336, 291], bill: [334, 224],          // (her place, the same as in the fight; her trunk's middle; where {hero} stands to learn)
};
const SQ_ORDER = ['archer', 'duelist', 'hero', 'mage', 'healer'];
const SQ_FULL = ['ball', 'plate', 'torch', 'ball', 'knife'], SQ_ALL = ['ball', 'chair', 'torch', 'plate', 'knife', 'brolly', 'ball'];
const SQ_WIN = 0.16, SQ_LOST = 3, SQ_TOP = 60, SQ_HANDS = [12, -27];          // (the lesson: how near a press has to be, how many may land on the ground, the most she will throw; {hero}'s hands from their feet)
const SQ_NEW = [[0, 'ball'], [0, 'ball'], [0, 'plate'], [4, 'torch'], [8, 'knife'], [12, 'feather'], [16, 'chair'], [21, 'brolly'], [27, 'iron']];          // (after how many throws each comes out of the trunk)
// sitting on a chair: the duelist's sword laid across behind him, her bow on her knees, the lantern held upright beside her
const SQ_SIT = {}, sqSit = k => castPose(k === 'duelist' ? { drop: 11, ff: 10, fb: 5, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 }
  : k === 'archer' ? { drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 } : Object.assign({}, HEAL_POSES.idle, { drop: 10, ff: 10, fb: 6, lean: -1 }));
// how many so far, and the best there has been: the lesson's, and the Red Ball's (js/redball.js)
function sqCount(g, x, y, n, word, best, pop) {
  r2Slab(g, x, y, 116, 40, { lean: 8 }); const w = uiText(String(n), x + 14, y + 27 - Math.round(3 * pop), { font: 'M', n: 2, color: pop > 0.4 ? HOT[0] : CREAM, edge: 'line' }), X = x + 22 + Math.max(22, w); uiText(word, X, y + 15, { color: HY.cream });
  if (best) uiText('best ' + best, X, y + 28, { color: n > best ? HY.gold : HY.dim });
}
const Square = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ juggler: 'THE JUGGLER' }),
  FIRST: [
    { id: 'see', who: 'mage', mood: 'surprised', text: 'Is there a show on?' },
    { id: 'half', who: 'hero', mood: 'half', text: "I can't see anyone watching it." },
    { id: 'part', who: 'juggler', friends: { hero: 'look' }, cueWord: "LADIES", text: 'AND NOW, LADIES AND GENTLEMEN, THE PART WITH THE KNIVES!', cps: 26 },
    { id: 'who', who: 'archer', mood: 'neutral', text: "Who's she talking to?" },
    { id: 'chairs', who: 'duelist', mood: 'neutral', friends: { mage: 'bow', healer: 'bow' }, cueWord: "chairs", text: 'The chairs, I think.' },
    { id: 'kind', who: 'juggler', text: "THANK YOU! THANK YOU! YOU'RE VERY KIND!", cps: 26 },
    { id: 'bowed', who: 'mage', mood: 'worried', friends: { duelist: 'soft' }, text: "She still bowed. I'd feel awful doing that to a row of empty chairs." },
    { id: 'good', who: 'duelist', mood: 'neutral', friends: { archer: 'look' }, text: "When I was starting out I'd put my coat in a chair. It helped." },
  ],
  SIT: [
    { id: 'feet', who: 'healer', mood: 'tired', text: "Well, there are chairs, and my feet hurt.", pre: 0.2 },
    { id: 'oh', who: 'juggler', text: 'Oh.', hold: 0.5 },
    { id: 'purpose', who: 'juggler', text: 'Are you sitting there? On purpose?' },
    { id: 'again', who: 'mage', mood: 'happy', text: 'Yes! Can you do the knives again?' },
    { id: 'better', who: 'juggler', friends: { mage: 'lean' }, cueWord: "better", text: "I've got better than the knives." },
    { id: 'now', who: 'juggler', text: 'Thanks. Um. What do I do now?' },
    { id: 'bow', who: 'duelist', mood: 'neutral', text: 'You bow.' },
    { id: 'more', who: 'juggler', friends: { duelist: 'soft' }, text: "Right! Yes. It's just that there's more, after the bow. I've never got to do it, because it needs people." },
    { id: 'what', who: 'hero', mood: 'neutral', text: 'To do what?' },
    { id: 'throw', who: 'juggler', text: 'I throw you everything, and you throw it back.' },
    { id: 'miss', who: 'archer', mood: 'neutral', text: 'And if we miss one?' },
    { id: 'hits', who: 'juggler', friends: { mage: 'recoil' }, text: "It hits you. I'm sorry about that. I'm saying it now in case I forget later." },
    { id: 'iron', who: 'mage', mood: 'worried', friends: { hero: 'recoil' }, cueWord: "cannon", text: 'Is that a cannonball in there?' },
    { id: 'one', who: 'juggler', text: "There's only one!" },
    { id: 'move', who: 'hero', mood: 'half', text: 'Okay. Everybody move your chairs back.' },
    { id: 'tonight', who: 'juggler', text: 'LADIES AND GENTLEMEN! TONIGHT ONLY!', cps: 26 },
  ],
  LESSON: [
    { id: 'can', who: 'mage', mood: 'happy', text: 'Excuse me! Could you teach us that?', pre: 0.2 },
    { id: 'oh', who: 'juggler', text: 'Oh! How long have you been standing there?' },
    { id: 'since', who: 'duelist', mood: 'smirk', text: 'Since the knives.' },
    { id: 'fine', who: 'juggler', text: "That's all right, then. The start's not very good." },
    { id: 'you', who: 'juggler', text: 'You, with the scarf. Come here and put your hands out.' },
    { id: 'look', who: 'juggler', text: "I throw it, you catch it just as it gets to you, and you throw it back. They don't all fall the same way." },
    { id: 'me', who: 'hero', mood: 'worried', friends: { mage: 'duck' }, text: "Hang on, she asked for the lesson! Why me?" },
    { id: 'near', who: 'juggler', text: "You're nearest!" },
  ],
  WALK: [
    { id: 'busy', who: 'hero', mood: 'half', text: "She's busy. Let's just go past.", pre: 0.2 },
    { id: 'quiet', who: 'healer', mood: 'neutral', text: 'Quietly, please.' },
    { id: 'from', who: 'juggler', friends: { hero: 'look' }, text: 'AND NOW, LADIES AND GENTLEMEN, FROM THE BEGINNING!', cps: 26 },
    { id: 'seen', who: 'mage', mood: 'worried', text: "I think she's seen us." },
    { id: 'keep', who: 'archer', mood: 'neutral', text: "She hasn't. Keep walking." },
    { id: 'five', who: 'juggler', text: "THERE'S ROOM AT THE FRONT FOR ALL OF YOU!", cps: 26 },
    { id: 'fast', who: 'hero', mood: 'embarrassed', text: 'Okay, faster.' },
  ],
  // what she says to the number caught: the first of these it reaches
  END: [
    [30, n => [{ id: 'r0', who: 'juggler', text: `${n}! Do you want a job? I mean it. I've got a spare costume.` }, { id: 'r1', who: 'hero', mood: 'half', text: 'What colour is it?' }, { id: 'r2', who: 'juggler', text: 'All of them!' }]],
    [15, n => [{ id: 'r0', who: 'juggler', text: `${n}! You've done this before.` }, { id: 'r1', who: 'hero', mood: 'half', text: 'People throw a lot of things at me.' }]],
    [5, n => [{ id: 'r0', who: 'juggler', text: `${n}! I dropped the first one for a month.` }, { id: 'r1', who: 'mage', mood: 'happy', text: "You did it! I shut my eyes when she threw the plate." }]],
    [1, n => [{ id: 'r0', who: 'juggler', text: `That's ${n} more than most people.` }, { id: 'r1', who: 'hero', mood: 'tired', text: 'How many do most people do?' }, { id: 'r2', who: 'juggler', text: 'They leave.' }]],
    [0, () => [{ id: 'r0', who: 'juggler', text: 'Well, you kept your hands out the whole time. A lot of people forget.' }, { id: 'r1', who: 'duelist', mood: 'laughing', text: 'He did! They were right out there.' }]],
  ],
  again(P) {
    const L = [], say = (id, text, o) => L.push(Object.assign({ id, who: 'juggler', text }, o)), talk = (id, who, mood, text, o) => L.push(Object.assign({ id, who, mood, text }, o)), came = P.came || 0;
    talk('see', 'mage', 'happy', "It's her! She's still going!");
    say('hi', { won: "It's you! I kept your chairs!", lost: "It's you! And you're all walking! I did worry." }[P.how] || (P.how === 'lesson' ? "It's you! With the hands!" : "It's you! You went right past the front last time."));
    if (P.how === 'won' || P.how === 'lost') { if (came > 1) { talk('how', 'duelist', 'neutral', 'Did anyone come after we left?'); say('came', `No. But ${came} came for you. I wrote it on the bill, look.`); } else talk('sore', 'healer', 'tired', 'Some of us are still sore.'); }
    else if (P.how === 'lesson') { talk('best', 'hero', 'half', P.best ? 'Has anyone beaten my score?' : 'I was hoping you forgot that.'); say('rec', P.best ? `Nobody. It's still ${P.best}. Nobody else has had a go.` : "It's on the bill! I left you a big space for next time."); }
    else { talk('sorry', 'hero', 'embarrassed', 'Sorry. We were in a hurry.'); say('ok', "It's all right! I had to start again anyway."); }
    say('will', P.how === 'lesson' ? 'Do you want another go? Or would you like to sit down and see the rest?' : 'Will you sit down this time? Or I can teach you some of it.');
    return L;
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind)), past = squarePast();
    this.kinds = SQ_ORDER.filter(k => here.includes(k)).concat('juggler'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.fx0 = Fx.list; Fx.list = []; this.G = null;
    this.first = !(past && past.how); this.past = past || {};
    // her: her own place on the stage, what she does by the clock, and everything in the air
    this.v = { x: SQP.her[0], y: SQP.her[1], lift: 0, art: ART.juggler, u: { id: 0, kind: 'juggler', side: 'enemy', x: SQP.her[0], y: SQP.her[1], mem: {} }, jgF: { jgSeats: 0 } }; this.st = {};
    this.SF = null; this.stK = null; this.K = [{ t: -9, p: 'idle', d: 0 }]; this.X = []; this.O = []; this.on = 0; this.folk = [];
    this.LINES = this.cast(this.first ? this.FIRST : this.again(past)); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); }, St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.b = T.sit = T.saw = T.up = T.learn = T.past = T.on = T.stop = T.run = T.clap = T.clapE = Infinity; T.ov = [];
    this.wait = (i, t) => {
      if (i === this.li('see')) return Math.max(t, 2.4); if (i === this.li('part')) return Math.max(t, T.arrive + 0.3); if (i === this.li('who')) return t + 0.4;
      if (i === this.li('kind')) { T.k1 = this.S[this.li('part')] + 2.6; const e = this.knives(T.k1, t - 0.6); return e + 1.3; }
      if (i === this.li('bowed')) return t + 0.2; if (i === this.li('hi')) return Math.max(t, T.arrive + 0.3); return t;
    };
    this.air(-9, SQ_FULL);          // (going already as they come in: some of it on her hands)
    { const a = Math.round((T.arrive - 3.8) / 0.3) * 0.3; if (this.first) this.stand(a, a + 2.4); }
    this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
    if (this.first) { this.act(this.St('part') - 0.1, 'xFinger', 0.25, 1.35); const k = this.St('kind'); this.act(k - 0.1, 'uBow', 0.35); this.act(this.En('kind') - 0.5, 'idle', 0.4); this.air(this.En('kind') - 0.3, SQ_FULL, 0.2); }
    else { const h = this.St('hi'); this.act(h - 0.15, 'xClap0', 0.2, 1); this.X.push({ t0: h - 0.1, t1: h + 0.35, x: SQP.her[0], h: 14 }); }
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast({ fight: this.SIT, lesson: this.LESSON, walk: this.WALK }[go])); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'fight') {
        if (i === at('oh')) { T.sit = this.S[at('feet')] + 0.5; T.saw = Math.max(u, T.sit + 2.6); return T.saw; }
        if (i === at('now')) { T.show = u - 0.3; T.showE = this.show(T.show); T.clap = T.showE + 0.7; T.clapE = T.clap + 2.2; return T.clap + 1.2; }
        if (i === at('tonight')) { T.up = this.S[at('move')] + 0.9; return Math.max(u, T.up + 1.9); }
      }
      if (go === 'lesson') { if (i === at('oh')) T.saw = u; if (i === at('look')) T.learn = this.S[at('you')] + 0.9; if (i === at('me')) return Math.max(u, T.learn + 1.4); }
      if (go === 'walk') { if (i === at('quiet')) { T.past = u + 1.2; } if (i === at('from')) { T.stop = T.past + 4.6; return Math.max(u, T.stop); } if (i === at('keep')) T.on = u + 1; if (i === at('five')) { T.stop2 = u; return u; } if (i === at('fast')) T.run = u + 0.5; }
      return u;
    };
    const end = this.times(i0, t); this.phase = 'branch';
    if (go === 'fight') {
      const a = T.saw; this.act(a - 0.05, 'eSee', 0.14); this.act(a + 1.6, 'gLook', 0.4); this.act(this.St('purpose') + 0.4, 'idle', 0.5); this.fall(a + 0.12);
      this.act(this.St('now') - 0.1, 'uEmpty', 0.35); this.act(this.St('more') + 0.05, 'xClap0', 0.2, 0.7); this.act(this.St('more') + 1.4, 'idle', 0.4); this.act(this.St('throw') - 0.05, 'vPoint', 0.2, 1.3); this.act(this.St('hits') - 0.1, 'uEmpty', 0.3, 1.8); this.act(this.St('one') - 0.05, 'xFinger', 0.2, 0.9);
      const s = this.St('tonight'); this.act(s - 0.35, 'tSpin0', 0.15); this.act(s - 0.1, 'tSpin1', 0.34); this.act(s + 0.26, 'tDa', 0.16); this.X.push({ t0: s - 0.12, t1: s + 0.26, x: SQP.her[0], h: 22 }); T.tada = s + 0.3;
      this.out = Math.max(end - 0.5, s + 2.3); this.len = this.out + 1;
    } else if (go === 'lesson') { this.act(T.saw - 0.05, 'eSee', 0.14, 0.9); this.act(this.St('you') - 0.05, 'vPoint', 0.2, 1.2); T.play = Math.max(end, T.learn + 2); this.out = this.len = Infinity; }
    else { this.act(this.St('from') - 0.1, 'tDa', 0.2, 1.2); this.stand(Math.ceil((this.En('from') + 0.2) / 0.3) * 0.3, this.En('keep') - 0.2); this.act(this.St('five') - 0.1, 'vPoint', 0.2, 2.2); this.out = Math.max(end, T.run + 2.4); this.len = this.out + 1; }
  },

  // ---------------------------------------------------------------- her: a pose by the clock, a hop or a step, what is in the air
  // from t on she is in pose p, got to over d; back to standing after `back`, if it's given
  act(t, p, d = 0.25, back) { const K = this.K; K.push({ t, p, d }); if (back != null) K.push({ t: t + back, p: 'idle', d: 0.35 }); K.sort((a, b) => a.t - b.t); },
  poseAt(t, n = this.K.length - 1, deep = 0) {
    const K = this.K; let i = n; while (i > 0 && K[i].t > t) i--; const P = JG_POSES[K[i].p] || JG_POSES.idle; if (!K[i].d || t >= K[i].t + K[i].d || !i || deep > 3) return Object.assign({}, P);
    const u = (t - K[i].t) / K[i].d, a = this.poseAt(K[i].t, i - 1, deep + 1); return poseMix(a, P, K[i].d < 0.2 ? 1 - (1 - u) * (1 - u) : smooth(u));
  },
  // up on her hands from a to b, sending everything back up with her feet
  stand(a, b) { this.act(a, 'hDip', 0.2); this.act(a + 0.2, 'hReach', 0.16); this.act(a + 0.36, 'hUp', 0.18); let i = 0; for (let t = a + 0.6; t < b - 0.35; t += 0.3, i++) { this.act(t, 'hB' + (1 + i % 2), 0.12); this.act(t + 0.15, 'hK' + (1 + i % 2), 0.07); } this.act(b - 0.2, 'hOff', 0.24); this.act(b + 0.08, 'hOff0', 0); this.act(b + 0.12, 'idle', 0.35); this.X.push({ t0: b - 0.2, t1: b + 0.06, x: SQP.her[0], h: 12 }); },
  // new things up out of the trunk, one after another; what was up there before goes back into it
  air(t, L, gap = 0) { this.O.forEach(o => { if (o.t1 > t) { o.t1 = t; o.how = 'in'; o.end = t + 0.5; } }); L.forEach((k, i) => this.O.push({ k, n: ++this.on, t0: t + i * gap, t1: Infinity, pop: gap > 0 })); },
  up1(t, k) { const o = { k, n: ++this.on, t0: t, t1: Infinity, pop: true }; this.O.push(o); return o; },
  // everything up out of sight, and down into the trunk one by one. Returns when the lid shuts
  allUp(t, hang = 1.35) { let e = t; this.O.filter(o => o.t1 > t && o.t0 <= t).forEach((o, i) => { o.t1 = t + i * 0.05; o.how = 'high'; o.end = e = t + hang + i * 0.13; }); return e; },
  fall(t) { const o = this.O.find(q => q.k === 'ball' && q.t1 > t && q.t0 < t); if (o) { o.t1 = t; o.how = 'drop'; o.end = t + 1.5; } },
  // THE PART WITH THE KNIVES, from a, its finish not before b: over, under a leg, up with a spin under them, and in the trunk behind her
  knives(a, b) {
    this.air(a - 0.9, ['knife', 'knife', 'knife'], 0.12); this.act(a - 0.5, 'wReady', 0.25); let t = a; const F = ['wu1', 'wf2', 'wo1', 'wu2', 'wf1', 'wo2']; for (let i = 0; t < b - 0.3 || i < 5; i++, t += 0.45) { const p = F[i % 6]; this.act(t, p + 'a', 0.16); this.act(t + 0.2, p + 'b', 0.09); this.sf('jgFlick', t + 0.2); }
    return this.finish(t);
  },
  finish(t) {
    this.act(t, 'uThrow0', 0.22); this.act(t + 0.3, 'uThrow', 0.09); const e = this.allUp(t + 0.33, 1.5); this.sf('jgThrow', t + 0.3); this.sf('jgWhistle', t + 0.55, { d: 1 });
    this.act(t + 0.6, 'tSpin0', 0.16); this.act(t + 0.8, 'tSpin1', 0.36); this.X.push({ t0: t + 0.78, t1: t + 1.2, x: SQP.her[0], h: 26 }); this.sf('jgSwish', t + 0.8); this.act(t + 1.18, 'oLand', 0.06); this.act(t + 1.19, 'oLand', 0); this.act(e - 0.12, 'tDa', 0.16); this.T.ov.push([t + 0.33 + 0.5, e]); this.sf('jgLid', e + 0.02); this.sf('jgTada', e + 0.06); this.act(e + 1.1, 'idle', 0.5); return e;
  },
  // THE SHOW: everything out of the trunk, up on her hands, off them, a run and a cartwheel under it, and the finish. Returns when it ends
  show(t0) {
    const X0 = SQP.her[0]; this.act(t0, 'gKick0', 0.2); this.act(t0 + 0.22, 'gKick', 0.08); this.act(t0 + 0.6, 'idle', 0.3); this.sf('jgKick', t0 + 0.24); this.air(t0 + 0.3, SQ_ALL, 0.17);
    const a = Math.ceil((t0 + 1.9) / 0.3) * 0.3, b = a + 2.7; this.stand(a, b); let t = b + 0.5;
    for (const [p, x] of [['cW', X0 - 62], ['cW', X0]]) { const m = x < X0; this.act(t, p + '0', 0.16); this.act(t + 0.18, p + '1', 0.42); this.act(t + 0.62, p + '2', 0); this.X.push({ t0: t + 0.16, t1: t + 0.62, x, h: 6, fl: m ? 1 : 0 }); this.sf('jgSwish', t + 0.18); t += 0.74; }
    this.act(t, 'idle', 0.2); this.X.push({ t0: t, t1: t + 0.01, x: X0, h: 0, fl: 1 }); for (const [p, d] of [['wu1', 0], ['wo2', 0.36], ['wu2', 0.72]]) { this.act(t + d + 0.1, p + 'a', 0.14); this.act(t + d + 0.28, p + 'b', 0.09); this.sf('jgFlick', t + d + 0.28); }
    return this.finish(t + 1.35);
  },
  sf(id, at, o) { (this.SF = this.SF || []).push({ id, at, o, n: (this.SN = (this.SN || 0) + 1) }); },
  herNow(t) {
    const v = this.v, p = this.poseAt(t); let x = SQP.her[0], y = 0, fl = 1; for (const M of this.X) if (t >= M.t0) { const k = clamp((t - M.t0) / Math.max(0.001, M.t1 - M.t0), 0, 1); y = 4 * M.h * k * (1 - k); x = lerp(x, M.x, k); if (M.fl != null) fl = M.fl; }
    const i = this.K.length - 1; let c = i; while (c > 0 && this.K[c].t > t) c--; const id = this.K[c].p, n = this.O.filter(o => o.t0 <= t && t < o.t1).length;
    if (n && (id === 'idle' || id === 'wReady')) { const J = jgHands(v, t), w = clamp((t - this.K[c].t - this.K[c].d + 0.2) / 0.3, 0, 1); p.rHx += J.r.x * w; p.rHy += J.r.y * w; p.rEy += J.r.y * 0.4 * w; p.lHx += J.l.x * w; p.lHy += J.l.y * w; p.lEy += J.l.y * 0.4 * w; }
    if (id === 'idle') { castBreath(p, t, 0); p.lean += Math.sin(t * 2.2) * 0.8; } p.fl = fl; v.x = x; v.lift = -y - (p.jy || 0); v.p = p;
    const G = castRig(JGB, p); v.jgR = jgWorld(v, p, G.hand); v.jgL = jgWorld(v, p, G.handL); v.jgFt = [jgWorld(v, p, G.front.F), jgWorld(v, p, G.back.F)]; v.jgHd = jgWorld(v, p, { x: G.headX + 8, y: G.headY + 4 });
    jgAngles(v, p, jgChain(v, 'jgTl', jgWorld(v, p, jgKnot(p, G)), JG_TN, JG_TL, t, { drag: 0.93, g: 0.13, wind: 0.05 }), 't', JG_TN); jgAngles(v, p, jgChain(v, 'jgSa', jgWorld(v, p, jgHip(p, G)), JG_SN, JG_SL, t, { drag: 0.9, g: 0.11, wind: 0.045 }), 's', JG_SN);
    const key = Object.values(p).map(q => Math.round(q * 4)).join(); if (key !== this.stK) { this.stK = key; ART.juggler.draw(p, this.st, {}); }
  },
  // where each thing is: in the pattern, on its way out of the trunk or back into it, up out of sight, on the ground
  drawAir(q, t) {
    const v = this.v, E = jgEnds(v, t), L = this.O.filter(o => o.t0 <= t && t < o.t1), TR = { x: SQP.trunk[0], y: SQP.trunk[1] - 14 }, show = (o, x, y, a) => jgShow(q, o.k, x, y, a, { f: o.k === 'torch' ? Math.floor(t * 14 + o.n) % 2 : o.k === 'brolly' ? 1 : 0 });
    L.forEach((o, i) => {
      const S = jgSpot(E, i, L.length, t, o.k); let { x, y, ang } = S; if (o.i !== i || o.nn !== L.length) { if (o.i != null && o.x != null) { o.dx = o.x - S.x; o.dy = o.y - S.y; o.dt = t; } o.i = i; o.nn = L.length; }
      if (o.dt != null) { const w = 1 - smooth(clamp((t - o.dt) / 0.4, 0, 1)); x += o.dx * w; y += o.dy * w; if (w <= 0) o.dt = null; }
      const f = o.from || (o.pop && TR), j = f ? clamp((t - o.t0) / 0.5, 0, 1) : 1; if (j < 1) { x = lerp(f.x, x, j); y = lerp(f.y, y, j) - (o.from ? 0 : 40) * 4 * j * (1 - j) * 0.5; ang += 300 * (1 - j); } o.x = x; o.y = y; o.ang = ang;
      if (o.k === 'torch') for (let z = 0; z < 4; z++) jgPx(q, x + Math.cos(ang * D2R) * 9 + (hash2(z, Math.floor(t * 20), 1) - 0.5) * 5, y + Math.sin(ang * D2R) * 9 - z * 2.6, ['#ffd860', '#ff8a28', '#c03818'][Math.min(2, z)], 0.8 - z * 0.2); show(o, x, y, ang);
    });
    for (const o of this.O) if (t >= o.t1 && t < o.end) {
      const u = (t - o.t1) / (o.end - o.t1), x0 = o.x == null ? v.x : o.x, y0 = o.y == null ? v.y - 50 : o.y;
      if (o.how === 'in' || o.how === 'high') show(o, lerp(x0, TR.x, o.how === 'high' ? smooth(clamp((u - 0.35) / 0.4, 0, 1)) : u), lerp(y0, TR.y, u) - (o.how === 'high' ? 250 : 26) * 4 * u * (1 - u), (o.ang || 0) + 900 * u * (o.how === 'high' ? 1 : 0.3));
      else if (o.how === 'drop') { const fy = v.y + 6, h = clamp(u / 0.22, 0, 1), r = clamp((u - 0.22) / 0.78, 0, 1), x = lerp(x0, x0 - 24, h) - 78 * (1 - (1 - r) * (1 - r)), b = r < 0.3 ? 12 * 4 * (r / 0.3) * (1 - r / 0.3) : 0; show(o, x, h < 1 ? lerp(y0, fy - 4, h * h) : fy - 4 - b, -720 * u); o.fx = x; }
    } else if (o.how === 'drop' && t >= o.end) show(o, (o.fx == null ? 340 : o.fx), v.y + 2, -720);
    jgPx(q, 0, 0, '#000', 0); q.globalAlpha = 1;
  },
  lid(t) { let k = 0; for (const o of this.O) { if (o.pop) k = Math.max(k, this.ev(t, o.t0 - 0.1, o.t0 + 0.12, 0.1, 0.18)); if (o.end && o.how !== 'drop' && o.how !== 'thrown') k = Math.max(k, this.ev(t, o.end - (o.how === 'high' ? 0.7 : 0.2), o.end, 0.15, 0.06)); } return Math.round(k * 4) / 4; },

  // ---------------------------------------------------------------- the lesson
  // what is thrown and when: each keeps its own time in the air. They land one at a time, sooner and sooner after each other
  startGame() {
    const t = this.clock(), s = Run.s || {}; this.phase = 'game'; this.G = { t0: t, r: makeRng(((s.seed || 1) * 877 + (s.n || 0) * 31 + (this.past.lesson || 0) * 7 + 3) >>> 0), Q: [], i: 0, L: t + 1.5, caught: 0, lost: 0, thrown: 0, at: {}, over: null };
    this.air(t - 0.2, ['ball', 'ball', 'plate'], 0.15); this.act(t - 0.3, 'wReady', 0.3); this.G.new = SQ_NEW.slice(3);
  },
  feed(t) {
    const G = this.G, r = G.r; if (G.over) return;
    while (G.new.length && G.i >= G.new[0][0]) { this.up1(t + 0.1, G.new.shift()[1]); Sfx.play('jgPop'); }
    while (G.L < t + 3.1 && G.i < SQ_TOP) {
      const P = this.O.filter(o => o.t1 === Infinity && o.t0 < t + 0.7), gap = lerp(1.2, 0.5, Math.min(1, G.i / 42)) * [0.78, 1, 1.28][Math.floor(r() * 3)]; let done = false;
      for (let n = 0; n < 40 && !done; n++) {
        const o = P[Math.floor(r() * P.length)]; if (!o) { G.L = t + 3; break; } const K = JG_THING[o.k], fly = K.fly + (K.hang ? Math.round(r() * K.hang * 20) / 20 : 0), L = Math.max(G.L + gap + n * 0.03, t + fly + 0.25), T = L - fly, free = o.free || o.t0 + 0.6;
        if (T < free || (P.length > 2 && n < 25 && G.last === o.n) || G.Q.some(q => Math.abs(q.T - T) < 0.24)) continue;
        G.Q.push({ o, k: o.k, T, L, fly, i: G.i++, how: null }); o.free = L + 1.0; G.L = L; G.last = o.n; done = true; const A = JG_ARM[o.k], p = 'w' + A + (1 + G.i % 2); this.act(T - 0.15, p + 'a', 0.13); this.act(T, p + 'b', 0.08); this.act(T + 0.3, 'wReady', 0.25);
      }
      if (!done) { G.L += 0.2; if (G.L > t + 6) break; }
    }
    if (G.i >= SQ_TOP && G.Q.every(q => q.how)) this.endGame(t);
  },
  handsAt() { const H = this.P.hero || { x: SQP.learn[0], y: SQP.learn[1] }; return { x: H.x + SQ_HANDS[0], y: H.y + SQ_HANDS[1] }; },
  runGame(t) {
    const G = this.G, H = this.handsAt(), v = this.v; this.feed(t);
    for (const q of G.Q) {
      if (!q.out && t >= q.T) { q.out = true; const o = q.o; o.t1 = q.T; o.how = 'thrown'; o.end = 0; const h = o.x != null ? { x: o.x, y: o.y } : v.jgR; q.e = Fx.kind('jgFly', { k: q.k, x0: v.x - 14, y0: v.y - 34, x1: H.x, y1: H.y, fly: q.fly, t0: q.T, life: q.fly + 0.01, o0: { x: h.x - v.x + 14, y: h.y - v.y + 34 } }); Sfx.play('jgFlick'); const s = { ball: 'jgLob', knife: 'jgZip', plate: 'jgWhirr', chair: 'jgTumble' }[q.k]; if (s) Sfx.play(s, 0, { d: q.fly }); if (q.k === 'iron') Sfx.play('jgWhistle', 0, { d: q.fly }); if (q.k === 'brolly') Sfx.play('jgSnap', q.fly - 0.34); }
      if (!q.how && (q.early ? t >= q.L : t > q.L + SQ_WIN)) this.missed(q, t);
      if (q.how === 'got' && !q.back && t >= q.at + 0.24) { q.back = true; Fx.kind('jgToss', { k: q.k, x0: H.x, y0: H.y, x1: v.x - 8, y1: v.y - 46, up: 34, t0: t, life: 0.42 }); Sfx.play('jgThrow'); q.home = t + 0.42; }
      if (q.back && !q.in && t >= q.home) { q.in = true; const o = q.o; o.t1 = Infinity; o.how = null; o.t0 = t; o.from = { x: v.x - 8, y: v.y - 46 }; o.pop = false; o.i = null; o.x = null; }
    }
    G.Q = G.Q.filter(q => !(q.in || q.how === 'lost' && t > q.at + 2));
    if (this.G.auto && !G.over) for (const q of G.Q) if (!q.how && q.out && t >= q.L - 0.02 + (q.off || 0)) this.press(t);
  },
  press(t) {
    const G = this.G; if (G.over) return; const q = G.Q.filter(x => !x.how && !x.early && x.L > t - SQ_WIN - 0.01).sort((a, b) => a.L - b.L)[0]; G.at.press = t; if (!q || !q.out || q.L - t > 0.42) return;
    if (q.L - t > SQ_WIN) { q.early = true; return; }          // (too soon: his hands have shut on nothing when it gets there)
    q.how = 'got'; q.at = Math.max(t, q.L); G.caught++; G.at.got = t; if (q.e) q.e.gone = Math.max(0.01, t - q.T); const H = this.handsAt(); q.held = true; Fx.kind('jgHands', { x: H.x, y: H.y, t0: t, life: 0.22 }); Sfx.play('jgCatch'); if (G.caught % 10 === 0) { Sfx.play('jgClaps', 0, { n: 5, short: 1 }); G.at.cheer = t; }
  },
  missed(q, t) {
    const G = this.G, H = this.handsAt(); if (G.over) { q.how = 'lost'; q.at = t; if (q.out) { Fx.kind('jgSpill', { k: q.k, x: H.x - 4, y: H.y, vx: -30, vy: -70, fy: SQP.learn[1] + 3, t0: t, life: 1.6, seed: q.i }); Sfx.play('jgBonk'); } return; }          // (one still in the air as it ends)
    q.how = 'lost'; q.at = t; G.lost++; G.at.lost = t; G.at.hard = q.k === 'iron'; Fx.kind('jgKnock', { x: H.x - 5, y: H.y + 1, ang: Math.PI, t0: t, life: 0.34, seed: q.i, big: q.k === 'iron', cols: JG_BITS[q.k] }); Fx.kind('jgSpill', { k: q.k, x: H.x - 4, y: H.y, vx: -26 - 9 * (q.i % 3), vy: -90, fy: SQP.learn[1] + 3, t0: t, life: 1.6, seed: q.i });
    Sfx.play({ knife: 'jgWood', torch: 'jgBurn', plate: 'jgPlate', feather: 'jgPuff', iron: 'jgBoom', chair: 'jgWood' }[q.k] || 'jgBonk'); q.o.t1 = -1; q.o.end = 0; if (G.lost < SQ_LOST) { const o = this.up1(t + 0.5, q.k); o.free = t + 1.2; } else this.endGame(t);
  },
  endGame(t) {
    const G = this.G, i0 = this.LINES.length, n = G.caught; if (G.over) return; G.over = t; if (Run.s) Run.s.squareN = n; this.K = this.K.filter(k => k.t <= t); this.act(t + 0.1, 'wReady', 0.3); this.air(t + 0.4, []); this.act(t + 0.7, n >= 15 ? 'xClap0' : 'uEmpty', 0.25, 1.3);
    this.LINES = this.LINES.concat(this.cast(this.END.find(e => n >= e[0])[1](n))); this.wait = (i, u) => (i === i0 ? u + 1.1 : u); const end = this.times(i0, t); this.phase = 'branch'; this.out = end + 0.2; this.len = this.out + 1;
  },

  // ---------------------------------------------------------------- where everyone is
  spot(k) { const [x, y] = SQP.chair[k]; return [x - 18, y + 1]; },
  pathIn(k) { const [x, y] = this.spot(k); return [[x - 150, y + 24], [x - 60, y + 20], [x, y]]; },
  sitAt(k, t) { const T = this.T, d = { healer: 0, mage: 0.35, hero: 0.5, duelist: 0.7, archer: 0.9 }[k]; return this.up(t, T.sit + d + 0.75, 0.5) * (1 - this.up(t, T.up + d * 0.35, 0.4)); },
  place(k, t) {
    const T = this.T; if (k === 'juggler') return { x: this.v.x, y: this.v.y, dir: -1, gone: 0, on: 0 }; const [x, y] = this.spot(k), n = SQ_ORDER.indexOf(k), w = this.walk(t, T.walk - 0.25 + 0.06 * n, this.pathIn(k), XR.V);
    if (this.go === 'fight' && t > T.sit) {
      const d = { healer: 0, mage: 0.35, hero: 0.5, duelist: 0.7, archer: 0.9 }[k], [cx, cy] = SQP.chair[k]; if (t > T.up + d * 0.35 + 0.35) return Object.assign(this.walk(t, T.up + d * 0.35 + 0.35, [[cx, cy + 1], [cx - 22, cy + 6]], 20), { dir: 1 });
      return Object.assign(this.walk(t, T.sit + d, [[x, y], [x + 8, y + 5], [cx, cy + 1]], 26), { dir: 1 });
    }
    if (this.go === 'lesson' && k === 'hero' && t > T.learn) return Object.assign(this.walk(t, T.learn, [[x, y], [x + 34, y + 20], SQP.learn], 34), { dir: 1 });
    if (this.go === 'walk' && t > T.past) {          // (along the front, past her, stopping dead when she starts, and then as fast as they can)
      const lag = 0.16 * n, a = T.past + lag, P = [[x, y], [x + 40, 316], [x + 100, 321]], X1 = x + 100, w1 = this.walk(t, a, P, 30); if (t > T.run + lag * 0.4) { const q = this.walk(t, T.run + lag * 0.4, [[X1 + 34, 322], [X1 + 200, 320], [X1 + 420, 318]], XR.V * 3.2); return Object.assign(q, { dir: 1, run: clamp((q.spd - 30) / 30, 0, 1) }); }
      if (t > T.on + lag) return Object.assign(this.walk(t, T.on + lag, [[X1, 321], [X1 + 34, 322]], 22), { dir: 1 }); return Object.assign(w1, { dir: 1 });
    }
    return Object.assign(w, { dir: 1 });
  },
  low(k, t) { const T = this.T; return this.go === 'walk' && k !== 'juggler' ? 0.34 * this.up(t, T.past - 0.3, 0.4) * (1 - this.up(t, T.run, 0.3)) : 0; },
  clapAt(k, t) { const T = this.T; return this.ev(t, T.clap + { mage: 0, duelist: 0.1, healer: 0.25, hero: 0.3, archer: 0.45 }[k], T.clapE - { archer: 0.4, hero: 0.2 }[k] || T.clapE, 0.18, 0.3); },
  pose(k, t) {
    const T = this.T, C = this.P[k], sit = this.go === 'fight' ? this.sitAt(k, t) : 0, clap = this.clapAt(k, t), hand = clap * (3.4 * Math.abs(Math.sin(t * 13 + SQ_ORDER.indexOf(k)))), look = this.ev(t, T.show || Infinity, (T.showE || 0) + 0.5, 0.5, 0.5); let p;
    if (k === 'mage' && sit > 0.5) { p = Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15, bx: 6, by: -14, bo: 0, br: -20, bf: 0, drop: 1, lean: 1 + look, tip: -2 - 6 * look, look: 1, glow: 0.2, palm: 0, sb: 0 }); }
    else { p = Crossroads.pose.call(this, k, t); if (!p) return p; if (k !== 'mage') { if (sit > 0) p = poseMix(p, SQ_SIT[k] || (SQ_SIT[k] = sqSit(k)), sit); p.tip -= 7 * look; } else p.drop += 6 * sit; }
    if (clap > 0.01) { p.rHx = lerp(p.rHx, 9 - hand, clap); p.rHy = lerp(p.rHy, k === 'mage' ? -21 : -23, clap); p.lHx = lerp(p.lHx, 9 + hand * 0.6, clap); p.lHy = lerp(p.lHy, k === 'mage' ? -22 : -24, clap); p.rEx = lerp(p.rEx, 1, clap); p.lEx = lerp(p.lEx, 5, clap); }
    if (C.run > 0) { p.lean += 3 * C.run; p.tip += 3 * C.run; }
    return p;
  },
  heroAt(t) {
    const o = Crossroads.heroAt.call(this, t), T = this.T, { pz, stn } = GC, flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), sit = this.go === 'fight' ? this.sitAt('hero', t) : 0;
    if (sit > 0.001) { const c = this.clapAt('hero', t), h = c * 5 * Math.abs(Math.sin(t * 13)); o.p = poseMix(o.p, flat(stn(10, 0, 0, 0, [13, -3], [14, 3]), { f: lerp(16, 22, c), s: 4 + h * 0.4, u: lerp(66, 88, c) }, { f: lerp(13, 22, c), s: -5 - h * 0.4, u: lerp(66, 88, c) }, 0.12), sit); }
    const g = this.go === 'lesson' ? this.up(t, T.learn + 1.9, 0.4) * (1 - this.up(t, (this.G && this.G.over || Infinity) + 1, 0.5)) : 0;
    if (g > 0.001) {          // (hands out in front; in as one is caught, out hard as it goes back; knocked back by one that isn't)
      const A = this.G ? this.G.at : {}, got = A.got == null ? 0 : this.ev(t, A.got, A.got + 0.14, 0.05, 0.1), thr = A.got == null ? 0 : this.ev(t, A.got + 0.22, A.got + 0.3, 0.06, 0.2), hit = A.lost == null ? 0 : this.ev(t, A.lost, A.lost + 0.1, 0.04, A.hard ? 0.6 : 0.32), sn = A.press != null && A.press !== A.got ? this.ev(t, A.press, A.press + 0.06, 0.04, 0.14) : 0;
      o.p = poseMix(o.p, flat(stn(14 - 1.2 * got + 0.4 * thr, 0.6 + 1.5 * thr - 2.4 * hit, 0, 0, [6, -4], [-6, 4]), { f: 24 - 7 * got + 9 * thr - 8 * hit + 3 * sn, s: 7 - 4 * sn, u: 84 - 5 * got + 14 * thr + 12 * hit }, { f: 24 - 7 * got + 7 * thr - 6 * hit + 3 * sn, s: -7 + 4 * sn, u: 82 - 5 * got + 10 * thr + 16 * hit }, 0.1 - 0.06 * got + 0.14 * thr - 0.24 * hit), g);
    }
    return o;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6 && at > 0) K.push([at, { x, y, z }]); }, W = [376, 214, 1.36], ALL = [372, 232, 1.56], HER = [448, 236, 2.1], BACK = [452, 206, 1.6], THEM = [262, 254, 2.15];
    k(T.arrive - 2.4, 0, 0, 0); k(T.arrive - 0.2, 392, 218, 1.42);
    if (this.first) { k(this.St('part') - 0.3, 400, 216, 1.45); k(this.St('part') + 0.9, ...HER); k(this.En('part') - 0.5, ...BACK); k(this.St('who') + 0.3, 402, 214, 1.44); k(this.St('kind') - 1.4, 402, 214, 1.44); k(this.St('kind') - 0.5, ...HER); k(this.En('kind') - 0.6, ...HER); k(this.St('bowed') + 0.4, ...THEM); k(this.En('good') - 0.3, ...THEM); }
    else { k(this.St('hi') - 0.3, 400, 216, 1.45); k(this.St('hi') + 0.6, ...HER); k(this.En('hi') - 0.2, ...HER); k(this.En('hi') + 0.6, ...ALL); const c = Math.min(this.St('came'), this.past.how === 'lesson' ? this.St('rec') : Infinity); if (c < 1e6) { k(c + 0.6, ...ALL); k(c + 1.5, 352, 200, 2.6); k(Math.min(this.En('came'), this.En('rec')) - 0.1, 352, 200, 2.6); } }
    k(T.choice - 0.95, ...(this.first ? THEM : ALL)); k(T.choice + 0.3, ...W); if (this.go) k(T.b, ...W);
    if (this.go === 'fight') { k(T.sit + 0.8, ...THEM); k(T.saw - 0.5, ...THEM); k(T.saw + 0.25, ...HER); k(this.St('again') + 0.2, ...HER); k(this.St('again') + 0.9, ...ALL); k(T.show, ...ALL); k(T.show + 1.2, 432, 206, 1.42); k(T.showE - 1.7, 432, 206, 1.42); k(T.showE - 0.3, 452, 232, 1.95); k(T.clap - 0.1, 452, 232, 2.0); k(T.clap + 0.7, ...THEM); k(this.St('now') - 0.1, ...THEM); k(this.St('now') + 0.7, ...ALL); k(this.St('more') + 0.2, ...ALL); k(this.St('more') + 1, ...HER); k(this.En('more'), ...HER); k(this.St('what') + 0.7, ...ALL); k(this.St('tonight') - 0.8, ...ALL); k(this.St('tonight') + 0.2, 450, 228, 1.8); k(this.out, 450, 224, 1.9); }
    // Read-ahead temporarily sets a finite out point before the juggling game exists.
    if (this.go === 'lesson') { k(T.b + 0.8, ...ALL); k(T.learn, ...ALL); k(T.learn + 2, 398, 214, 1.44); if (this.G && this.G.over != null) { k(this.G.over + 0.5, 398, 214, 1.44); k(this.G.over + 1.6, ...ALL); } }
    if (this.go === 'walk') { k(T.b + 0.8, ...ALL); k(T.past, ...ALL); k(T.stop - 0.2, 388, 236, 1.62); k(T.stop + 0.5, 420, 232, 1.62); k(T.run, 420, 232, 1.62); k(T.run + 2.4, 452, 226, 1.7); }
    const F = { x: lead + 96, y: 226, z: 1.6 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- what stands about: the chairs, the bill of shows, the trunk
  drawBill(q) {          // (one line for each show they have been in: a star for one they won. The best count from the lesson at the bottom)
    const [x, y] = SQP.bill, P = this.past, R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); }; R(-11, 0, 22, 1, 'rgba(8,5,22,0.5)'); R(-8, -34, 2, 34, '#3c2430'); R(6, -34, 2, 34, '#3c2430'); R(-10, -38, 20, 26, '#4a2c34'); R(-9, -37, 18, 24, '#8c7a72'); R(-9, -37, 18, 1, '#a8948a'); R(-7, -35, 14, 4, '#7c2438'); R(-5, -34, 10, 1, '#c89a88');
    let n = 0; const S = []; for (let i = 0; i < (P.won || 0); i++) S.push(1); for (let i = 0; i < (P.lost || 0); i++) S.push(0); for (const w of S.slice(-5)) { const j = -29 + n * 3; R(-7, j, 9, 1, '#46344a'); if (w) { R(4, j - 1, 3, 1, '#e0a030'); R(5, j - 2, 1, 3, '#e0a030'); } else R(4, j, 3, 1, '#64505e'); n++; } if (P.best) { R(-7, -15, 14, 1, '#7c2438'); }
    if (!S.length) for (let i = 0; i < 4; i++) { R(-7, -29 + i * 3, 9, 1, '#766660'); }
  },
  chairAt(k, t) { const T = this.T, [x, y] = SQP.chair[k], d = { healer: 0, mage: 0.35, hero: 0.5, duelist: 0.7, archer: 0.9 }[k], u = this.go === 'fight' ? smooth(clamp((t - T.up - d * 0.35 - 0.6) / 0.6, 0, 1)) : 0; return { x: x - 40 * u, y: y - 34 * u }; },
  drawChair(q, x, y, front) {          // (from the side, its back to the left; front: only the seat and its near leg, over whoever is sitting on it)
    x = Math.round(x); y = Math.round(y); const R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); };
    if (!front) { R(-10, 1, 16, 1, 'rgba(8,5,22,0.45)'); R(-9, -23, 2, 24, '#5a3424'); R(-9, -23, 1, 24, '#8a5a38'); R(-10, -24, 4, 2, '#b07848'); R(-7, -20, 2, 11, '#a03048'); R(-7, -20, 1, 11, '#d85a68'); R(-5, -5, 1, 5, '#3a2018'); R(-8, -7, 13, 1, '#d85a68'); }
    R(3, -5, 2, 6, '#5a3424'); R(3, -5, 1, 6, '#8a5a38'); R(-8, -6, 13, 1, '#8a2840'); R(-8, -5, 13, 1, '#5a3424');
  },

  // ---------------------------------------------------------------- one frame
  sounds(t) {
    const T = this.T; for (const s of this.SF || []) if (!s.done && t >= s.at) { s.done = true; if (t < s.at + 0.4) Sfx.play(s.id, 0, s.o); }
    this.cue('pat', T.arrive - 1, 'jgPop'); for (let i = 0; i < 4; i++) this.cue('pp' + i, this.En('kind') - 0.3 + i * 0.2, 'jgPop'); this.cue('oops', T.saw + 0.05, 'jgOops'); this.cue('roll', T.saw + 0.45, 'jgBonk');
    if (this.go === 'fight') { this.cue('cl', T.clap, 'jgClaps'); this.cue('cl2', T.clap + 0.8, 'jgClaps'); for (const [i, k] of SQ_ORDER.entries()) { this.cue('sc' + i, T.up + 0.65 + 0.12 * i, 'jgScrape'); } this.cue('td', T.tada, 'jgTada'); } if (this.go && isFinite(this.out)) this.cue('fade', this.out, 'whoosh');
  },
  sprite(kind, t) { if (kind === 'juggler') { this.herNow(t); return this.st; } return Crossroads.sprite.call(this, kind, t); },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    if (this.go === 'lesson' && !this.G && t >= T.play) this.startGame(); this.sounds(t);
    const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); } this.P.juggler = this.place('juggler', t); if (this.G) this.runGame(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use(FIELDS.townsquare ? 'townsquare' : 'nightsquare');
    const g = Lens.begin(), v = this.v;          // (after the camera: the lens reads Cam when it begins)
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => { Fx.drawFloor(q, t); this.drawBill(q); jgFolkDraw(q, v, t); q.fillStyle = 'rgba(5,4,10,0.35)'; q.fillRect(SQP.trunk[0] - 13, SQP.trunk[1] + 11, 27, 1); jgShow(q, 'trunk', SQP.trunk[0], SQP.trunk[1], 0, { f: this.lid(t) }); q.globalAlpha = 1; });
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w), up = clamp(1 + v.lift / 60, 0.3, 1);
    for (const s of all) { const L = Light.at(s.at.x); if (s.k !== 'juggler') sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); else { g.save(); g.globalAlpha = 0.45 * up; g.fillStyle = '#0a0618'; g.beginPath(); g.ellipse(v.x, v.y + 1, 15 * up, 3, 0, 0, TAU); g.fill(); g.restore(); } }
    const D = all.map(s => ({ y: s.at.y, f: () => { const A = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y + (s.k === 'juggler' ? v.lift : 0), Object.assign({ shade: A.shade, rimL: A.rimL, rimR: A.rimR }, s.k === 'juggler' ? { flip: v.p.fl > 0.5, roll: (v.p.roll || 0) * D2R, piv: v.p.piv } : {})); } }));
    for (const k of SQ_ORDER) { const C = this.chairAt(k, t); D.push({ y: C.y - 0.5, f: () => Lens.chunky(q => this.drawChair(q, C.x, C.y)) }); if (this.go === 'fight' && this.sitAt(k, t) > 0.6) D.push({ y: C.y + 1.5, f: () => Lens.chunky(q => this.drawChair(q, C.x, C.y, 1)) }); }
    D.sort((a, b) => a.y - b.y).forEach(d => d.f());
    Lens.chunky(q => { this.drawAir(q, t); this.drawHeld(q, t); Fx.draw(q, t); }); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  drawHeld(q, t) { const G = this.G; if (!G) return; const H = this.handsAt(); for (const x of G.Q) if (x.how === 'got' && !x.back) jgShow(q, x.k, H.x - 4 * this.up(t, x.at, 0.14), H.y + 1, x.k === 'knife' || x.k === 'torch' ? -70 : 0, { f: x.k === 'brolly' ? 1 : 0 }); q.globalAlpha = 1; },
  drawUI(t) {
    Crossroads.drawUI.call(this, t); const G = this.G; if (!G || t > (G.over || Infinity) + 1) return; const g = UI.g, a = smooth((t - G.t0) / 0.4) * (1 - smooth(clamp((t - (G.over || Infinity) - 0.6) / 0.4, 0, 1))), pop = G.at.got != null ? Math.max(0, 1 - (t - G.at.got) / 0.25) : 0, x = 20, y = XR.BAR + 12;
    g.save(); g.globalAlpha = a; sqCount(g, x, y, G.caught, 'caught', this.past.best, pop);
    for (let i = 0; i < SQ_LOST; i++) jgIcon('ball', x + 14 + i * 11, y + 44, a * (i < SQ_LOST - G.lost ? 1 : 0.2)); g.restore(); g.globalAlpha = 1;
  },
  keysNow() { return this.phase === 'game' ? [['SPACE', 'catch']] : null; },
  key(code) {
    if (this.phase === 'game') { if (ACT_KEYS.has(code)) this.press(this.clock()); return true; }
    const o = this.out; if (this.go === 'lesson' && !this.G) this.out = this.T.play; const r = Crossroads.key.call(this, code); this.out = o; return r;          // (nothing skips past the lesson itself)
  },
  hover(x, y) { if (this.phase !== 'game') Crossroads.hover.call(this, x, y); },
  click(x, y, button) { if (this.phase === 'game') { this.press(this.clock()); return; } Crossroads.click.call(this, x, y, button); },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; Crossroads.pick.call(this, i); },
  end() { Fx.list = this.fx0 || []; this.SF = null; Crossroads.end.call(this); },
  CHOICES: [
    { label: 'Sit down and watch', sub: 'It turns into a hard fight. You keep going whether you win or lose', go: 'fight' },
    { label: 'Ask for a lesson', sub: `Catch what she throws. 1 gold for each one, up to ${SQUARE_PAY}`, go: 'lesson' },
    { label: 'Walk past', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ],
}));
