'use strict';
// THE PAINTER's scene (plan 44, step 5): act 2's road event, played on the road in Mistpine Hollow. Built on the
// crossroads (js/crossroads.js: the party's walk in, line timing, the hero's rig, the choice over the scene).
//
//   - the party comes in from the left. Ahead of them a woman with her back turned is painting the pines at an easel,
//     a brush as tall as she is in her hands. She tells them where to stand without looking round;
//   - she turns, looks them over with her thumb up, and says what she wants;
//   - the choice comes up while she measures them.
//   - STAND FOR HER: she poses the mage ("Chin up. No, the other way. Hold that."), paints, an hour passes, and she walks
//     over with the small sketch. ASK ABOUT THE BRUSH: she puts it over her shoulder and tells them to draw, and goes back
//     to finish her tree; the fight opens on her doing that (ARRIVE.inkmaster).
//   - met before: the picture on her easel is how the last meeting ended (Bank.story.painter), and they get to see it.
const PTP = {
  stop: { mage: [336, 293], hero: [309, 286], duelist: [284, 297], archer: [260, 285], healer: [236, 295] },
  her: [483, 288], easel: [519, 279], jar: [465, 283], give: [366, 291],
};
const PT_ORDER = ['mage', 'hero', 'duelist', 'archer', 'healer'];
// her painting, over and over: how long after the round starts, the pose, how long getting there; st: a stroke of the brush
const PT_LOOP = [[0.3, 'eB', 0.22, 1], [0.62, 'eA', 0.24], [0.98, 'eC', 0.26, 1], [1.3, 'eB', 0.24, 1], [1.7, 'eLook', 0.34], [2.5, 'eLook', 0.1], [2.9, 'eA', 0.34]], PT_LEN = 2.9;

const Painter = Object.assign(Object.create(Crossroads), {
  NAMES: castTags({ inkmaster: 'THE PAINTER' }),
  FIRST: [
    { who: 'mage', mood: 'neutral', text: "Oh, look, she's painting the pines! Can we go see? I want to see how she does the needles." },
    { id: 'stop', who: 'inkmaster', friends: { hero: 'recoil' }, cueWord: 'foot', text: "Careful! Your foot. There's a pot of ink there." },
    { id: 'sorry', who: 'hero', mood: 'surprised', text: "Sorry. Here, we'll go round behind you." },
    { id: 'turn', who: 'inkmaster', friends: { hero: 'tilt' }, cueWord: "wait", text: "No, wait. Let me have a look at you." },
    { id: 'still', who: 'inkmaster', text: "Nine days I've been painting these same trees. Would you stand there for me a while?" },
    { who: 'mage', mood: 'happy', text: "You want us in the picture?" },
    { who: 'inkmaster', text: "Yes, all of you. Come a little closer so I can fit you in." },
    { who: 'healer', mood: 'worried', text: "How long would we have to stand still?", need: 'healer' },
    { who: 'hero', mood: 'neutral', text: "How long would we have to stand still?", without: 'healer' },
    { id: 'long', who: 'inkmaster', friends: { duelist: 'look' }, text: "Give me an hour and I'll do a little one for you to take along." },
    { id: 'big', who: 'duelist', react: 'jump', mood: 'surprised', friends: { archer: 'shake' }, text: "An hour? Somebody take my sword. I'll start fiddling with it." },
  ],
  AGAIN: {
    stood: [
      { who: 'mage', mood: 'happy', text: "It's the painter! Hello!" },
      { id: 'turn', who: 'inkmaster', text: "You're back. Good. Look at this." },
      { id: 'see', who: 'mage', react: 'spark', mood: 'surprised', text: "That's us!" },
      { id: 'say', who: 'inkmaster', text: "The hands are all wrong. I need to see them again." },
      { id: 'still', who: 'inkmaster', text: 'Stand over there. Same as last time.' },
    ],
    won: [
      { who: 'mage', mood: 'happy', text: "It's the painter! Hello!" },
      { id: 'turn', who: 'inkmaster', text: "There you are. Look at this." },
      { id: 'see', who: 'hero', react: 'notice', mood: 'surprised', text: "Is that the one you gave us? I thought we had it." },
      { id: 'say', who: 'inkmaster', text: "You do. I tried it again from memory. I think I had you a little further to the left." },
      { id: 'still', who: 'inkmaster', text: "Would you stand for me again? Same spot." },
    ],
    lost: [
      { who: 'mage', mood: 'worried', text: "Oh no. It's her." },
      { id: 'turn', who: 'inkmaster', text: "You can walk again. Good. Look at this." },
      { id: 'see', who: 'duelist', react: 'jump', mood: 'surprised', text: "You really did paint us lying there!" },
      { id: 'say', who: 'inkmaster', text: "You asked for a look. Sorry I couldn't stay. The light was going." },
      { who: 'hero', mood: 'determined', text: "How about one with us on our feet?" },
      { id: 'still', who: 'inkmaster', text: "Good. Over there, where I can see you." },
    ],
    walked: [
      { who: 'mage', mood: 'worried', text: "It's the painter. Do you think she's still mad at us?" },
      { id: 'turn', who: 'inkmaster', text: 'You lot. Look at this.' },
      { id: 'see', who: 'mage', react: 'spark', mood: 'surprised', text: 'You really put trees on us!' },
      { id: 'say', who: 'inkmaster', text: 'It looks terrible. I need the rest of you.' },
      { id: 'still', who: 'inkmaster', text: 'Stand over there, and this time nobody goes anywhere.' },
    ],
  },
  STAND: [
    { id: 'close', who: 'inkmaster', text: 'Closer together. Put the swords away.', pre: 0.4 },
    { id: 'chin', who: 'inkmaster', text: 'You, in front. Chin up. No, the other way. Hold that.', pre: 0.7 },
    { id: 'itch', who: 'mage', mood: 'worried', friends: { hero: 'tilt', duelist: 'soft' }, cueWord: "nose", text: "My nose itches. If I move, will she have to do me all over again?" },
    { id: 'let', who: 'inkmaster', text: "Go on, scratch it. I'm doing his hair." },
    { id: 'done', who: 'inkmaster', text: "Done. The small one's yours. Keep it dry." },
    { id: 'us', who: 'mage', mood: 'happy', friends: { duelist: 'lean', hero: 'lean' }, text: "Look, she got that bit of your hair that sticks up!" },
    { who: 'hero', mood: 'worried', text: "Let me see. Oh. I thought you were making that up to get me to brush it." },
  ],
  FIGHT: [
    { id: 'ask', who: 'hero', mood: 'neutral', text: "Could you paint us moving instead? With that big brush?", pre: 0.4 },
    { id: 'people', who: 'inkmaster', text: "I can paint you in a fight with this one. If you're willing to spar." },
    { who: 'hero', mood: 'surprised', text: "You mean with you?" },
    { id: 'posing', who: 'inkmaster', text: "Yes. I've got plenty of pictures of swordsmen posing. I'd like to see you actually use those things." },
    { who: 'duelist', mood: 'smirk', text: "I can show you the turn I do with my sword. Want to see it?" },
    { id: 'swords', who: 'inkmaster', text: "Yes. Try to get past my brush with it. Swords out, all of you." },
    { who: 'mage', mood: 'worried', text: "You sure? What if we knock you down?" },
    { id: 'tree', who: 'inkmaster', friends: { mage: 'look' }, text: "Then you win. Just let me finish this branch before you start." },
  ],
  // walking off before she has finished looking at them
  WALK: [
    { id: 'go', who: 'hero', mood: 'neutral', text: "I'm sorry. If we stay here any longer we'll be walking in the dark.", pre: 0.3 },
    { id: 'hey', who: 'inkmaster', text: "Wait, where are you going? I've already done your legs!" },
    { id: 'legs', who: 'duelist', or: 'hero', react: 'notice', mood: 'surprised', friends: { mage: 'soft' }, text: 'Just our legs?' },
    { id: 'only', who: 'inkmaster', text: 'I always start with the legs! What am I supposed to do with only legs?' },
    { id: 'trees', who: 'mage', mood: 'happy', text: 'Put some trees on top!' },
    { id: 'no', who: 'inkmaster', text: "I'm not putting trees on you! Come back here!" },
  ],
  CHOICES: [
    { label: 'Stand for her', sub: 'She gives you a small sketch to keep. The enemies in your next fight act first', go: 'stand' },
    { label: 'Ask her to paint you in motion', sub: 'A hard fight. The run goes on after a win or a loss', go: 'fight' },
    { label: 'Keep walking', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ],

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = PT_ORDER.filter(k => here.includes(k)).concat('inkmaster');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {};
    this.seats = {}; this.P = {}; this.bowl = null;
    this.past = this.pastFix !== undefined ? this.pastFix : painterPast();
    this.who = here;          // (everyone who stood for her is in it)
    this.LINES = this.cast(this.past ? this.AGAIN[this.past.how] : this.FIRST);
    this.plan();
    this.phase = 'intro'; this.t0 = App.wall;
  },
  cast(L) { return Crossroads.cast.call(this, L.filter(l => !l.without || !this.here(l.without))); },
  li(id) { return this.LINES.findIndex(l => l.id === id); },
  St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; },
  En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  // when a word of a line is said
  word(id, w) { const i = this.li(id); if (i < 0) return Infinity; const k = this.LINES[i].text.indexOf(w); return this.S[i] + this.C[i][Math.max(0, k)]; },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4;
    const iStop = this.li('stop'), iTurn = this.li('turn'), iSee = this.li('see');
    this.wait = (i, t) => {
      if (i === 0) return Math.max(t, 2.2);
      if (i === iStop) return Math.max(t, T.arrive - 0.6);
      // (she has her back to them until here; she turns first, sees them, and then talks)
      if (i === iTurn) { T.turn = Math.max(t, T.arrive + 0.3) + 0.5; return T.turn + 1.15; }
      if (i === iSee) { T.see = t + 0.3; return t + 1.9; }
      return t;
    };
    this.times(0, 0);
    T.unsee = iSee >= 0 ? this.En('say') + 0.1 : Infinity; if (iSee < 0) T.see = Infinity; T.show = T.unshow = Infinity;
    T.meas = this.En('still') - 0.9;
    T.choice = this.E[this.LINES.length - 1] + 0.3;
    this.out = Infinity; this.len = Infinity;
    this.herKeys();
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length;
    this.LINES = this.LINES.concat(this.cast(go === 'stand' ? this.STAND : go === 'walk' ? this.WALK : this.FIGHT)); this.go = go; T.b = t;
    if (go === 'walk') {
      this.wait = (i, u) => { if (i === i0 + 1) T.leave = u + 0.9; return u; };
      const end = this.times(i0, t); T.past = this.St('only') + 1.7;          // (she turns after them as they go by)
      this.out = Math.max(end, T.leave + 9); this.len = this.out + 1.0;
    } else
    if (go === 'stand') {
      const iC = i0 + 1, iI = i0 + 2, iD = this.li('done'), iU = iD + 1;
      this.wait = (i, u) => {
        if (i === iC) return Math.max(u, T.b + 2.4);
        // (the pose held; she turns back to the easel and paints a while before anyone dares to speak)
        if (i === iI) { T.back = u + 0.3; return u + 4.4; }
        // (an hour: into the dark, and out of it)
        if (i === iD) { T.dip = u + 0.9; T.later = T.dip + 1.9; T.turn2 = T.later + 2.6; return T.turn2 + 0.9; }
        if (i === iU) { T.give = u + 0.1; const d = Math.abs(PTP.her[0] - this.giveAt()[0]) / 34 + 0.4; T.show = T.give + d + 0.5; return T.show + 2.0; }
        return u;
      };
      const end = this.times(i0, t);
      T.unshow = this.E[iU] + 0.1;
      this.out = end + 0.1; this.len = this.out + 1.0;
    } else {
      this.wait = (i, u) => {
        if (i === i0 + 1) { T.sling = u + 0.35; return u + 1.2; }
        if (i === this.LINES.length - 1) { T.back = u + this.lineLen(i) * 0.62; return u; }
        return u;
      };
      this.times(i0, t);
      this.out = T.back + 2.6; this.len = this.out + 1.0;
    }
    this.phase = 'branch'; this.herKeys();
  },
  lineLen(i) { const L = this.LINES[i].text; return L.length / (XR.CPS * textK()) + 0.34 + 0.85 + L.split(' ').length * 0.2; },

  // ---------------------------------------------------------------- her: one list of key poses for the whole scene
  herKeys() {
    const T = this.T, K = [], P = IK_POSES; this.strokes = [];
    const key = (t, pose, d, ease) => K.push({ t, pose, in: Math.max(0.01, d), ease });
    const paint = (t0, t1) => { for (let n = 0; t0 + n * PT_LEN < t1; n++) for (const [q, pose, d, st] of PT_LOOP) { const t = t0 + n * PT_LEN + q; if (t > t1) return; key(t, pose, d); if (st) this.strokes.push(t - d); } };
    const round = t => { key(t + 0.2, 'eLook', 0.2); key(t + 0.36, 'eT0', 0.14, 'in'); key(t + 0.39, 'eT1', 0.03); key(t + 0.58, 'eSee', 0.18, 'out'); };          // round to face them
    const away = t => { key(t + 0.3, 'eSee', 0.28); key(t + 0.46, 'eT1', 0.16, 'in'); key(t + 0.49, 'eT0', 0.03); key(t + 0.72, 'eA', 0.22, 'out'); };
    paint(0, T.turn - 0.05); round(T.turn); key(T.turn + 1.6, 'eSee', 0.1); key(T.turn + 2.1, 'idle', 0.45);
    // sizing them up, one eye shut, through the choice
    key(T.meas, 'idle', 0.01); key(T.meas + 0.5, 'measure', 0.45);
    if (this.go === 'stand') {
      key(T.b + 0.2, 'measure', 0.01); key(this.St('close') + 0.5, 'idle', 0.4); key(this.St('chin') - 0.1, 'idle', 0.01); key(this.St('chin') + 0.4, 'measure', 0.45); key(T.back - 0.05, 'measure', 0.01);
      key(T.back + 0.25, 'eSee', 0.3); away(T.back + 0.2); paint(T.back + 1, T.turn2 - 0.05); round(T.turn2);
      key(T.give - 0.02, 'eSee', 0.05); key(T.show + 0.1, 'ptGive', 0.35); key(T.unshow, 'ptGive', 0.01); key(T.unshow + 0.6, 'idle', 0.45);
    } else if (this.go === 'fight') {
      key(T.sling - 0.02, 'measure', 0.01); key(T.sling + 0.5, 'eWind', 0.5); key(T.back - 0.1, 'eWind', 0.01); key(T.back + 0.2, 'eSee', 0.3); away(T.back + 0.1); paint(T.back + 0.85, this.out + 2);
    }
    if (this.go === 'walk') {
      const h = this.St('hey'); key(h - 0.1, 'measure', 0.01); key(h + 0.3, 'idle', 0.35); key(h + 0.75, 'ptGive', 0.4); key(T.past - 0.3, 'ptGive', 0.01); key(T.past - 0.1, 'eSee', 0.2);
      key(T.past + 0.06, 'eT1', 0.16, 'in'); key(T.past + 0.09, 'eT0', 0.03); key(T.past + 0.4, 'ptCall', 0.3, 'out');
      for (const id of ['only', 'no']) { const a = Math.max(T.past + 0.5, this.St(id) + 0.2), b = this.En(id) - 0.2; let up = false; for (let u = a; u < b; u += 0.42) key(u, (up = !up) ? 'ptCall2' : 'ptCall', 0.2); }
    }
    this.HK = K.sort((a, b) => a.t - b.t);
  },
  herPose(t) {
    const p = Object.assign({}, poseAt(this.HK, IK_POSES, 'eA', t));
    p.fl = p.fl > 0.5 ? 1 : 0; p.face = Math.round(p.face); p.lf = p.lf > 0.5 ? 1 : 0;
    const T = this.T, C = this.P.inkmaster;
    if (C && C.on > 0.01) ikWalk(p, C.gone, 9.5, C.on);
    else if (p.fl) castBreath(p, t, 1);
    // moving her thumb down them and up again while she measures
    const m = p.thm > 0.6 ? 1 : 0; if (m) { const q = Math.floor(t * 30) / 30, w = Math.sin(q * 1.9); p.lHy += 3 * w; p.lEy += 1.5 * w; p.tip += 3 * w; }
    return p;
  },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = PTP.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  low() { return 0; },
  giveAt() { return this.here('mage') ? PTP.give : [PTP.give[0] - 19, PTP.give[1]]; },          // (without Sophie the hero takes it)
  place(k, t) {
    const T = this.T;
    if (k === 'inkmaster') {
      const p = poseAt(this.HK, IK_POSES, 'eA', t), dir = p.fl > 0.5 ? -1 : 1;
      if (this.go === 'stand' && t > T.give) return Object.assign(this.walk(t, T.give, [PTP.her, [430, 293], this.giveAt()], 34), { dir: -1 });
      return { x: PTP.her[0], y: PTP.her[1], dir, gone: 0, on: 0 };
    }
    const off = { mage: 0.25, hero: 0.18, duelist: 0.12, archer: 0.05, healer: 0 }[k] || 0, w = this.walk(t, T.walk - off, this.pathIn(k), XR.V);
    if (!w.done || !this.go) return Object.assign(w, { dir: 1 });
    const [x, y] = PTP.stop[k];
    if (this.go === 'walk' && k === 'mage') {
      // she was the one who wanted to see: she lets the others by, comes after them, and stops to say it over her shoulder
      const v = XR.V * 1.1, tr = this.St('trees'), t0 = Math.max(T.leave + 1.5, tr - 1.1 - 176 / v), a = this.walk(t, t0, [[x, y], [430, 301], [512, 303]], v), b = this.En('trees') - 0.2;
      return t < b ? Object.assign(a, { dir: t > tr - 0.25 ? -1 : 1 }) : Object.assign(this.walk(t, b, [[512, 303], [580, 302], [740, 299]], XR.V * 1.5), { dir: 1 });
    }
    if (this.go === 'walk') { const lag = { hero: 0, duelist: 0.3, archer: 0.6, healer: 0.9 }[k], low = 301 + (y - 290) * 0.5; return Object.assign(this.walk(t, T.leave + lag, [[x, y], [lerp(x, 420, 0.5), low], [500, low], [730, low - 4]], XR.V * 1.1), { dir: 1 }); }
    if (this.go === 'stand') {
      // closer together: everyone shuffles up to the mage
      const d = { mage: -4, hero: 4, duelist: 9, archer: 14, healer: 19 }[k], w2 = this.walk(t, this.St('close') + 0.7 + off, [[x, y], [x + d, y]], XR.V * 0.7);
      return Object.assign(w2, { dir: 1 });
    }
    // spread out: the hero and the duelist past the mage, the rest behind
    const go = { mage: [-22, 4], hero: [26, 0], duelist: [76, 12], archer: [-6, -2], healer: [-6, 2] }[k], at = this.St('swords') + 0.9;          // (he's well past her before she speaks)
    const w2 = this.walk(t, at + off, [[x, y], [x + go[0] * 0.5, y + go[1] + 3], [x + go[0], y + go[1]]], XR.V * 1.25);
    return Object.assign(w2, { dir: 1 });
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    const T = this.T, C = this.P[k], ev = this.ev, late = this.go === 'stand' ? this.up(t, T.later - 0.3, 0.1) * (1 - this.up(t, this.St('done') - 0.4, 0.5)) : 0;
    if (k === 'inkmaster') return this.herPose(t);
    const held = this.go === 'stand' && t > this.En('chin') - 0.6 && t < this.St('done') - 0.4;          // (nobody dares to breathe)
    const breath = id => (held ? 0 : Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);
    const arm = this.go === 'fight' ? this.up(t, this.St('swords') + (k === 'mage' ? 2.2 : 1.6), 0.5) : 0;
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle);
      if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      p.drop += breath(3);
      // up on her toes at being painted
      const joy = this.LINES.findIndex(l => l.who === 'mage' && l.mood === 'happy'), tj = joy >= 0 ? this.S[joy] : Infinity;
      for (const q of [tj + 0.05, tj + 0.45]) { const u = clamp((t - q) / 0.34, 0, 1); p.air = (p.air || 0) + 3 * Math.sin(Math.PI * u); }
      if (this.go === 'stand') {
        // "Chin up." (far too far) "No, the other way." (too far again) "Hold that."
        const a = this.word('chin', 'Chin') + 0.25, b = this.word('chin', 'No,') + 0.35, c = this.word('chin', 'Hold') - 0.1, e = this.St('done') - 0.4;
        p.tip += castKeys(t, [[a, [0]], [a + 0.22, [-18]], [b, [-18]], [b + 0.3, [17]], [c, [17]], [c + 0.2, [-5]], [e, [-5]], [e + 0.4, [0]]])[0];
        const it = ev(t, this.St('itch') - 0.6, this.St('let') + 0.3, 0.2, 0.2); if (it) p.tip += 5 * it * Math.sin(Math.floor(t * 15) * 1.3);
        const scratch = ev(t, this.word('let', 'scratch'), this.En('let') - 0.72, 0.32, 0.3);
        if (scratch > 0) {
          p = poseMix(p, { ...p, lEx: 11, lEy: -24, lHx: 5, lHy: -29 + 1.5 * Math.sin(20 * t), tip: 4 }, scratch);
        }
        p.look = 0;
      }
      p = poseMix(p, MAGE_POSES.ready, arm);
      return p;
    }
    if (k === 'duelist') {
      p = castPose(DUEL_POSES.idle); p.wk = 0;
      if (this.go === 'stand') p = poseMix(p, castPose(DUEL_POSES.vic), this.up(t, this.St('chin') - 0.4, 0.5) * (1 - this.up(t, this.St('done') - 0.2, 0.5)));          // (he strikes a pose without being asked)
      const a2 = this.go === 'fight' ? this.up(t, this.S[this.S.length - 2], 0.4) : 0;
      p = poseMix(p, Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), a2);
    } else if (k === 'archer') { p = castPose(ARCH_POSES.idle); p = poseMix(p, castPose(ARCH_POSES.ready), arm); }
    else if (k === 'healer') { p = castPose(HEAL_POSES.idle); p = poseMix(p, castPose(HEAL_POSES.ready), arm); }
    if (!p) return null;
    this.castWalk(p, C.gone, C.on);
    p.drop += (C.on > 0.1 ? 0 : breath({ duelist: 2, archer: 1, healer: 4 }[k] || 0)) + 2 * late; p.tip += 5 * late;          // (an hour on, they are sagging)
    return p;
  },
  heroAt(t) {
    const H = this.HERO, { pz } = GC, C = this.place('hero', t), SIDE_L = { f: 2, s: -8, u: 70 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), S = this.heroStride(C.gone, C.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    const arm = this.go === 'fight' ? this.up(t, this.St('swords') + 1.4, 0.45) * (1 - C.on) : 0;
    if (arm) p = poseMix(p, GCH.poses.idle, arm);
    // (seen this close, a walk posed with his hips at 12 looks like a crouch: he walks taller here, and stands on his drawn legs)
    p.sth += 2.4 * (1 - arm);
    if (C.on < 0.02) { p.stOn = 0; p.lunge = arm > 0.4 ? 1 : 0; }
    this.heroDrawn = this.go === 'fight' && t > this.St('swords') + 1.6;
    return { x: C.x, y: C.y, ang: 0, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  // (the crossroads' own, but his sword comes out when she asks for it)
  heroSprite(t) {
    const S = this.seats.hero = this.seats.hero || { st: {}, mem: {} };
    let r = S.rig;
    const toRig = h => ({ x: h.x / GC.ART_S, y: h.y / (GC.ART_S * GC.TILT) });
    if (!r || t < S.t - 1e-6 || t - S.t > 0.5) {
      const h = this.heroAt(t), q = toRig(h);
      r = S.rig = new GC.Biped(q.x, q.y, h.ang); r.snap = true; r.t = gcPose(h.p); r.update(1 / 60); r.snap = false;
      S.t = t; S.mem = {};
    }
    const steps = Math.min(30, Math.floor((t - S.t) * 60 + 1e-6));
    for (let i = 1; i <= steps; i++) {
      const u = S.t + i / 60, h = this.heroAt(u), h0 = this.heroAt(u - 1 / 60), q = toRig(h), q0 = toRig(h0);
      r.x = q.x; r.y = q.y; r.vx = (q.x - q0.x) * 60; r.vy = (q.y - q0.y) * 60; r.thU = r.thL = h.ang; r.t = gcPose(this.listeningHero(h, u));
      r.update(1 / 60);
    }
    S.t += steps / 60;
    const h = this.heroAt(t);
    this.P.hero = { x: h.x, y: h.y, dir: Math.cos(h.ang) >= -0.01 ? 1 : -1, h };
    const tick = Math.floor(t * 30);
    if (S.tick !== tick || !S.f) {
      S.tick = tick;
      const f = gcFrameInfo(h.p, r.J, t, false, S.mem);
      f.sheathed = !this.heroDrawn;
      if (r.gaitOn) { f.stance = 'run'; f.gait = Math.floor(r.phase * 8) % 8; }
      S.f = f; S.J = r.J;
    }
    const key = [S.tick, S.f.dB, S.f.dH, Looks.key('hero')].join();
    if (key !== S.key) { S.key = key; GC.hunterFrame(S.st, S.J, heroSwordPal(), S.f, { rim: '#ffd6a8' }); }
    return S.st;
  },  sprite(kind, t) {
    if (kind === 'inkmaster' && !this.seats.inkmaster) this.seats.inkmaster = { v: { x: 0, y: 0, lift: 0, art: ART.inkmaster, u: { id: 0 } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.mage ? this.P.mage.x : 190, keys = [];
    const K = (at, x, y, z) => { if (at < 1e6) keys.push([at, { x, y, z }]); };
    K(this.E[0] - 0.4, 356, 220, 1.4); K(this.E[0] + 1.6, 452, 258, 2.1);          // on to her as they come up
    K(T.turn - 0.3, 452, 260, 2.1); K(T.turn + 0.9, 466, 262, 2.6);          // in on her as she turns round
    K(this.En('turn') - 0.2, 460, 262, 2.5); K(this.En('turn') + 1.2, 398, 258, 1.95);
    if (this.past) { K(T.see - 0.3, 398, 258, 1.95); K(T.see + 0.9, 480, 250, 2.4); K(T.unsee, 480, 250, 2.4); K(T.unsee + 1.0, 398, 258, 1.95); }
    const ib = this.li('big'); if (ib >= 0) { K(this.S[ib] - 0.3, 398, 258, 1.95); K(this.S[ib] + 0.9, 340, 260, 2.3); K(this.E[ib] - 0.3, 340, 260, 2.3); }
    K(T.choice - 0.95, 398, 258, 1.95); K(T.choice + 0.3, 392, 248, 1.6);
    if (this.go === 'stand') {
      K(T.b, 392, 248, 1.6); K(this.St('chin') - 0.5, 392, 252, 1.8); K(this.St('chin') + 0.6, 340, 262, 2.6); K(T.back, 340, 262, 2.6); K(T.back + 1.6, 410, 256, 1.9); K(T.dip, 424, 256, 2.0);
      K(T.later, 348, 214, 1.34); K(T.later + 0.8, 348, 214, 1.34); K(T.later + 2.8, 400, 258, 1.9); K(T.give, 420, 258, 1.95); K(T.show, 350, 262, 2.4); K(this.out, 340, 262, 2.45);
    } else if (this.go === 'walk') {
      K(T.b, 392, 248, 1.6); K(T.leave + 1.2, 400, 254, 1.75); K(T.leave + 4, 440, 254, 1.8); K(T.leave + 9, 500, 250, 1.75);
    } else if (this.go === 'fight') {
      K(T.b, 392, 248, 1.6); K(T.sling - 0.2, 430, 256, 2.0); K(T.sling + 1, 462, 258, 2.5); K(this.En('people') - 0.7, 462, 258, 2.5); K(this.En('people') + 0.9, 382, 254, 1.7);          // (in on her for the big brush, and back out: from here on they all talk)
      K(this.St('posing') + 0.6, 382, 254, 1.7); K(this.St('posing') + 3, 404, 256, 1.85); K(this.En('posing') - 0.6, 404, 256, 1.85); K(this.En('posing') + 1.2, 380, 255, 1.8); K(this.En('swords') + 0.8, 384, 256, 1.8); K(T.back, 390, 256, 1.8); K(T.back + 2.2, 474, 258, 2.2);
    }
    keys.sort((a, b) => a[0] - b[0]);
    const F0 = { x: lead + 70, y: 214, z: 1.32 };
    if (t < keys[0][0]) return F0;
    keys[0][1] = F0;
    this.easePans(keys);
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0])), A = a[1];
    return { x: lerp(A.x, b[1].x, k), y: lerp(A.y, b[1].y, k), z: lerp(A.z, b[1].z, k) };
  },
  // (her theme comes in as she throws the brush over her shoulder, and carries on into the fight)
  song() { return this.go === 'fight' && this.clock() > this.T.sling ? 'boss-inkmaster' : 'event'; },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.strokes.forEach((s, i) => { if (!(this.go === 'stand' && s > T.dip && s < T.later)) this.cue('st' + i, s, 'ikPaint'); });
    this.cue('turn', T.turn + 0.3, 'ikCloth');
    if (this.past) this.cue('show', T.see, 'ikCloth');
    if (this.go === 'stand') { this.cue('back', T.back + 0.4, 'ikCloth'); this.cue('turn2', T.turn2 + 0.3, 'ikCloth'); for (let i = 0; i < 4; i++) this.cue('s' + i, T.give + 0.5 + i * 0.75, 'ikStep'); this.cue('give', T.show, 'ikCloth'); }
    if (this.go === 'fight') { this.cue('sling', T.sling + 0.2, 'ikCloth'); this.cue('draw', this.St('swords') + 1.7, 'rvSwish'); this.cue('back', T.back + 0.3, 'ikCloth'); }
    if (this.go) this.cue('fade', this.out, 'whoosh');
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('mistpine');
    const g = Lens.begin();
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g);
    const sp = {};
    for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    const beat = this.stageReaction(t, all);
    Lens.chunky(q => this.drawEasel(q));
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw ?? s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); }
    Lens.chunky(q => this.drawSketch(q, t));
    this.drawReaction(beat); Stage.drawFront(g);
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  // her easel and her jar of ink. Met before, the board holds that picture, small
  drawEasel(q) {
    const [x, y] = PTP.easel, [jx, jy] = PTP.jar;
    q.globalAlpha = 0.35; q.fillStyle = '#05060c';
    for (const [cx, cy, rx] of [[x, y, 17], [jx, jy, 8]]) for (let d = -2; d <= 2; d++) { const w = Math.round(rx * Math.sqrt(1 - d * d / 6.5)); q.fillRect(Math.round(cx - w), Math.round(cy + d), w * 2, 1); }
    q.globalAlpha = 1;
    const put = (st, X, Y) => q.drawImage(st.c, 0, 0, st.w, st.h, Math.round(X) + st.ox, Math.round(Y) + st.oy, st.w, st.h);
    put(ikProp('easel'), x, y); put(ikProp('jar'), jx, jy);
    if (this.past) {
      const B = this.board = this.board && this.boardOf === this.past ? this.board : (() => { const c = document.createElement('canvas'); c.width = 24; c.height = 28; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(inkPicture(this.past), 34, 14, 108, 98, 0, 0, 24, 28); this.boardOf = this.past; return c; })();
      for (let i = 0; i < 24; i++) q.drawImage(B, i, 0, 1, 28, x - 12 + i, y - 45 + Math.round(2 - 4 * i / 23), 1, 28);
    }
    // (walking off: five pairs of legs, as far as she got)
    else if (this.go === 'walk') this.who.forEach((k, i) => { const a = x - 8 + i * 4; q.fillStyle = '#20253a'; q.fillRect(a, y - 27 - (i % 2), 1, 5); q.fillRect(a + 2, y - 27 - (i % 2), 1, 5); });
    // (this close, the bare paper would flare white in the lens: the evening is on it)
    q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.3; q.fillStyle = '#4a3a6a'; q.fillRect(x - 16, y - 52, 32, 36); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  },
  // the little sheet in her hand as she brings it over, and then in the mage's
  drawSketch(q, t) {
    const T = this.T; if (this.go !== 'stand' || t < T.give) return;
    const C = this.P.inkmaster, M = this.P.mage || this.P.hero, k = this.up(t, T.show + 0.3, 0.4), G = ikRig(this.herPose(t)), a = { x: C.x - G.handL.x - 4, y: C.y + G.handL.y - 5 }, b = { x: M.x + 9, y: M.y - 19 };
    const x = Math.round(lerp(a.x, b.x, k)), y = Math.round(lerp(a.y, b.y, k) - 3 * Math.sin(Math.PI * k));
    q.fillStyle = '#4a4030'; q.fillRect(x - 4, y - 5, 9, 11); q.fillStyle = '#ece2ca'; q.fillRect(x - 3, y - 4, 7, 9);
    q.fillStyle = '#20253a'; for (const [i, j, h] of [[-2, 0, 4], [0, -1, 5], [2, 0, 4]]) q.fillRect(x + i, y + j, 1, h); q.fillStyle = '#c8301c'; q.fillRect(x + 2, y - 3, 1, 1);
  },
  drawUI(t) {
    const T = this.T, g = UI.g;
    // the hour that goes by
    const dip = this.go === 'stand' ? this.ev(t, T.dip, T.later, 0.6, 0.7) : 0;
    if (dip > 0.004) { g.save(); g.globalAlpha = dip; uiBox(0, 0, AW, AH, '#05040a'); uiText('An hour later', AW / 2, AH / 2, { color: CREAM, align: 'center', font: 'M' }); g.restore(); }
    // what they are looking at: the picture on the easel, or the sketch she has handed over
    const pic = (P, a, b) => inkPictureDraw(P, AW / 2, 222 + 10 * (1 - this.up(t, a, 0.45)), this.ev(t, a, b, 0.45, 0.35));
    if (this.past) pic(this.past, T.see, T.unsee);
    if (this.go === 'stand') pic({ how: 'stood', who: this.who }, T.show + 1, T.unshow);
    Crossroads.drawUI.call(this, t);
  },
});
// handing the sketch over: her far arm out, the brush stood on its end beside her
ikPoseAdd('ptGive', { fl: 1, ff: 7, fb: -5, lean: 3, tip: 6, lEx: 9, lEy: -22, lHx: 16, lHy: -24, lf: 1, face: 0 });
// calling after them as they go: round the other way, her far arm up and then down, over and over
ikPoseAdd('ptCall', { fl: 0, ff: 7, fb: -5, lean: 4, tip: 4, lEx: 8, lEy: -28, lHx: 13, lHy: -36, lf: 1, face: 0 });
ikPoseAdd('ptCall2', { fl: 0, ff: 7, fb: -5, lean: 6, tip: 9, lEx: 9, lEy: -23, lHx: 16, lHy: -25, lf: 1, face: 0 });
for (const n of ['ptGive', 'ptCall', 'ptCall2']) for (const c of ['vm', 'gone', 'pot', 'scr', 'sr2', 'rd', 'wk']) if (IK_POSES[n][c] == null) IK_POSES[n][c] = 0;
