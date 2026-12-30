'use strict';
// THE CROSSROADS SCENE (v0.65.0): Sable's road event played as a scene, not read in a box. The user (2026-12-08):
// "i wanted it to be less of a like talk with her but them hiding behind something and seeing her with camera zoom ins
// and movement, with maybe the archer knowing her already and saying if we're smart, we'd avoid her", and the choice:
// "confront her. this will be a hard encounter, but you can continue regardless of the result" and then go around.
//
// What happens, in act 3's tunnels (the field her fight is in):
//   - the party walks in from the left, the mage asking which tunnel leads outside. The archer, in front, sees
//     something, and they all duck down behind an ore cart;
//   - the camera goes down the tunnel to where it splits. A woman, her back to them, going through sword moves with
//     two black blades: slow, then a cut too fast to see, then slow again. The camera moves in on her;
//   - dust rises against gravity. Tess knows what's coming and pulls Simon back before the hoist chain parts;
//   - the choice comes up over the scene, still playing, while she goes on practising with her back to them: "Confront
//     her" or "Go around". (The user: "have her not looking at them unless they choose to fight her".)
//   - Confront: they stand up and step out from behind the cart; she hears them, stops, turns round and looks at them
//     for the first time, and drops into her stance; the fight starts on her theme. Go around: they back off the way
//     they came, staying low. She calls them out and they run.
//
// Built on the campfire scene (js/campscene.js): its walking, its stride for the hero, the later members' stride, and
// its line timing. Who is there comes from the run: lines of someone not in the party go to their stand-in (or are
// dropped). The archer's lines go to the duelist when she hasn't joined.

const XR = { V: 24, BAR: 22, CPS: 30 };
// where they crouch behind the cart (art pixels, feet), front of the line first; where she practises
const XRP = {
  stop: { archer: [250, 286], hero: [232, 294], duelist: [212, 281], mage: [192, 296], healer: [172, 284] },
  sable: [478, 284],
  cart: [194, 309],          // (the ore cart's left end, at its wheels: in front of them, nearer the camera)
};
const XR_ORDER = ['archer', 'hero', 'duelist', 'mage', 'healer'];
const XR_CART = { w: 78, h: 22 };

// her practice: key poses of her own moves, each reached over a time (s), then held. fast ones are the cuts you can't
// follow (a swish each); dx: how far she has stepped from her mark
const XR_KATA = [
  { p: 'hang', d: 0.01, hold: 0.6, dx: 0 },
  { p: 'ready', d: 0.9, hold: 0.5, dx: 0 },
  { p: 'n1G', d: 0.85, hold: 0.35, dx: -2 },
  { p: 'n1', d: 0.08, hold: 0, dx: 9, cut: true },
  { p: 'n1F', d: 0.22, hold: 0.6, dx: 10 },
  { p: 'f1G', d: 0.8, hold: 0.25, dx: 6 },
  { p: 'f1', d: 0.07, hold: 0, dx: 13, cut: true },
  { p: 'f1F', d: 0.2, hold: 0.5, dx: 13 },
  { p: 'cross', d: 0.7, hold: 0.9, dx: 8 },
  { p: 'hang', d: 1.1, hold: 0.8, dx: 0 },
];
const XR_KATA_LEN = XR_KATA.reduce((a, k) => a + k.d + k.hold, 0);

const Crossroads = Object.assign(Object.create(CampScene), {
  seats: {}, P: {}, S: null, phase: null, sel: 0, then: null,
  NAMES: castTags({ sable: 'SABLE' }),

  // the script. or: who says it if they're not here; need: only said if they are here. pre: a pause before it, for what happens without words.
  opening() {
    const other = ['mage', 'healer', 'duelist'].find(k => this.here(k)) || 'hero';
    const scout = ['archer', 'duelist', 'hero'].find(k => this.here(k));
    const L = [
      { who: 'mage', mood: 'happy', text: "I think I can see daylight! Look, down the..." },
      { id: 'duck', who: scout, mood: 'determined', react: 'alert', startle: 'mage', text: this.kinds.length > 2 ? 'Get down.' : 'Better get down.' },
    ];
    if (this.sableRematch) return L.concat([
      { id: 'who', who: 'mage', or: 'hero', mood: 'surprised', text: "Sable's back." },
      { who: 'duelist', mood: 'neutral', text: "Tess, I'm right here. Both feet behind the cart.", need: 'archer', friends: { archer: 'soft' } },
      { who: 'archer', mood: 'grin', text: "Good. Keep them there.", need: 'duelist' },
      { who: 'hero', mood: 'half', text: Bank.story.sableBeat ? "I wonder if she wants another round." : "I've been practising that dodge." },
      { who: 'healer', mood: 'worried', text: "I'd still rather go round." },
    ]);
    if (!this.here('archer') || !this.here('duelist')) return L.concat([
      { id: 'who', who: other === scout ? 'hero' : other, mood: 'worried', text: "Two swords..." },
      { who: scout, mood: 'neutral', text: this.here('archer') ? "That's Sable. She hunts for the miners." : "That must be Sable." },
      { who: 'mage', mood: 'surprised', text: "I keep missing the cut. How does she do that?" },
      { who: 'archer', mood: 'worried', text: "She can stop time. I'd stay behind the cart." },
      { who: 'hero', mood: 'neutral', text: "I'd like to learn how to dodge that." },
      { who: 'healer', mood: 'worried', text: "We could take the other tunnel." },
    ]);
    return L.concat([
      { id: 'who', who: 'mage', or: 'hero', mood: 'worried', text: "What's she fighting?" },
      { who: 'archer', mood: 'neutral', friends: { healer: 'look' }, cueWord: "Sable", text: "Nothing. That's Sable. She's practising." },
      { id: 'peek', who: 'archer', mood: 'worried', text: "Simon! Get back here!", pre: 0.75, react: 'alert', reactDelay: 0.08, markSide: -1 },
      { id: 'again', who: 'duelist', mood: 'surprised', friends: { hero: 'shake' }, cueWord: "see", text: "I can't see from back there!" },
      { id: 'hide', who: 'archer', mood: 'worried', text: "Down!" },
      { id: 'impact', who: 'duelist', mood: 'surprised', friends: { healer: 'lean' }, cueWord: "head", text: "My head was right there." },
      { id: 'check', who: 'archer', mood: 'worried', text: "Did it get you?" },
      { id: 'sleeve', who: 'duelist', mood: 'worried', friends: { archer: 'duck' }, cueWord: "sleeve", text: "No. Tess, you can let go of my sleeve now." },
      { id: 'know', who: 'hero', mood: 'worried', text: "How'd you know to pull him down?" },
      { who: 'archer', mood: 'neutral', text: "Did you see the dust by the chain?", friends: { mage: 'tilt' }, cueWord: 'dust' },
      { id: 'ask', who: 'mage', or: 'hero', mood: 'surprised', text: "It went up. I thought I was seeing things.", friends: { archer: 'look' }, cueWord: 'up' },
      { id: 'lesson', who: 'archer', mood: 'neutral', text: "She hunts Tuskers for the miners. I saw her do that once in the rain. Every drop went back up." },
      { id: 'bow', who: 'mage', or: 'hero', mood: 'worried', text: "Was that when she cut the chain? I was watching her the whole time. She didn't move." },
      { id: 'now', who: 'archer', mood: 'worried', friends: { mage: 'recoil', hero: 'bow' }, cueWord: "time", text: "She stops time. Just for a second." },
      { id: 'thanks', who: 'duelist', mood: 'worried', text: "Tess? Thanks for grabbing me.", pre: 0.55, friends: { archer: 'nod' } },
      { who: 'archer', mood: 'neutral', text: "Next time I yell, duck." },
      { who: 'duelist', mood: 'neutral', text: "I will. Do you think she'd let me have a go?" },
      { who: 'healer', or: 'hero', mood: 'surprised', text: "At what?" },
      { who: 'duelist', mood: 'worried', text: "Getting out of the way. Tess might not be there to grab me next time.", friends: { archer: 'look' }, cueWord: 'grab' },
      { who: 'archer', mood: 'neutral', text: "Well, I'm here now. I'll go with you." },
      { who: 'healer', mood: 'worried', text: "Or we could all take the other tunnel." },
    ]);
  },
  CONFRONT: [
    { who: 'hero', mood: 'determined', text: 'Sable? Could you show us how to dodge that?', pre: 0.6, friends: { duelist: 'notice', healer: 'duck' }, cueWord: "dodge" },
    { who: 'sable', mood: 'neutral', text: "All of you?" },
    { who: 'duelist', or: 'hero', mood: 'neutral', text: "Me, mostly." },
    { who: 'sable', mood: 'neutral', text: "Watch the dust. If you wait for it to stop, you're too late.", friends: { archer: 'notice', duelist: 'look' }, cueWord: 'dust' },
    { who: 'duelist', mood: 'neutral', need: 'archer', text: "Tess? Give me a shout anyway, would you?", friends: { archer: 'nod' } },
    { who: 'sable', mood: 'neutral', text: "Ready?" },
    { who: 'hero', mood: 'determined', text: "Yeah." },
  ],
  AROUND: [
    { who: 'hero', mood: 'neutral', text: 'Okay, back up. Slowly.', pre: 0.4 },
    { who: 'healer', mood: 'worried', text: 'Stay low, everyone.' },
    // (2026-12-13, the user: walking away from any road boss is "just a kind of like silly 'hey wait where you going' type deal")
    { id: 'caught', who: 'sable', mood: 'neutral', text: "You can come out now.", pre: 0.9 },
    { who: 'mage', or: 'hero', mood: 'worried', text: 'How long have you known we were here?' },
    { id: 'cart', who: 'sable', mood: 'bored', text: "Since you all tried to hide behind the same cart.", friends: { hero: 'sweat' } },
    { id: 'run', who: 'hero', mood: 'embarrassed', text: "Okay. Sorry. We're just leaving." },
    { id: 'part', who: 'sable', mood: 'surprised', text: "Already? I've only just warmed up.", pre: 0.5 },
    { who: 'duelist', mood: 'surprised', text: "That was the warm-up?" },
    { who: 'archer', or: 'mage', need: 'duelist', mood: 'neutral', text: "Simon, keep running!" },
  ],
  CHOICES: [
    { label: 'Confront her', sub: 'A hard fight. The run goes on after a win or a loss', go: 'confront' },
    { label: 'Go around', sub: 'Nothing gained, nothing lost', go: 'around' },
  ],

  // ---------------------------------------------------------------- starting
  // s: the run; then(go): called at the end with 'confront' or 'around'
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = XR_ORDER.filter(k => here.includes(k)).concat('sable');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null;
    this.seats = {}; this.P = {}; this.bowl = null;
    this.sableRematch = typeof Bank !== 'undefined' && !!(Bank.story.sableBeat || Bank.seen?.sable?.met);
    this.LINES = this.cast(this.opening());
    this.plan();
    this.phase = 'intro'; this.t0 = App.wall;
  },
  // a script with who is here: lines of someone missing go to their stand-in, or are dropped
  cast(L) { return L.filter(l => !l.need || this.here(l.need)).map(l => (this.here(l.who) ? l : l.or && this.here(l.or) ? Object.assign({}, l, { who: l.or }) : null)).filter(Boolean).map(nameLine); },
  clock() { return this.readClock(); },

  // ---------------------------------------------------------------- the clock
  // when each letter of each line shows: lines from i0 on, starting no sooner than t
  times(i0, t) {
    const S = this.S, E = this.E, C = this.C;
    for (let i = i0; i < this.LINES.length; i++) {
      const L = this.LINES[i];
      t += L.pre || 0;
      if (this.wait) t = Math.max(t, this.wait(i, t));
      S[i] = t;
      const cps = (L.cps || XR.CPS) * textK(), at = []; let u = 0;
      for (let k = 0; k < L.text.length; k++) {
        at.push(u); u += 1 / cps;
        const ch = L.text[k], nx = L.text[k + 1];
        if (nx === ' ' && (ch === '.' || ch === '?' || ch === '!')) u += 0.34; else if (ch === ',') u += 0.16;
      }
      C[i] = at;
      t += u + 0.85 + L.text.split(' ').length * 0.2 + (L.hold || 0);
      if (L.id === 'hide') t = S[i] + Math.max(u, 0.63);
      E[i] = t; t += 0.3;
    }
    return t;
  },
  idx(who, i0 = 0) { for (let i = i0; i < this.LINES.length; i++) if (this.LINES[i].who === who) return i; return -1; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}, E = this.E, L = this.LINES;
    // the walk in: everyone the same pace, the back of the line setting off a moment sooner
    T.walk = 0.6; T.walkD = 150 / XR.V + 0.4; T.arrive = T.walk + T.walkD;
    const find = id => L.findIndex(l => l.id === id);
    const iDown = find('duck'), iWho = find('who');
    T.duck = T.arrive; T.pan = T.arrive + 1; T.stop = T.turn = Infinity;
    // (some moments wait on what comes before: they duck on "Get down."; the camera goes down the tunnel and watches
    // her a while before anyone whispers. She stops when they speak up or back away, but only turns for the duel.)
    this.wait = (i, t) => {
      if (i === iDown) { const u = Math.max(t, T.arrive - 0.7); T.signal = u; T.duck = u + 0.29; T.pan = u + 1.4; return u; }
      if (i === 0) return Math.max(t, 2.0);
      if (i === iWho) return Math.max(t, T.pan + 7.5);
      if (i === find('know') && find('sleeve') >= 0) return Math.max(t, this.at(find('sleeve'), 'sleeve') + 2.56);
      return t;
    };
    this.times(0, 0);
    if (find('peek') >= 0 && find('sleeve') >= 0) {
      T.catch = this.S[find('peek')];
      T.sneak = T.catch - 1.8;
      T.scrape = T.catch + 0.55;
      T.tug = T.catch + 0.64;
      T.tryAgain = this.at(find('again'), 'see') - 0.4;
      T.hide = this.S[find('hide')];
      T.cut = T.hide + 0.37;
      T.release = this.at(find('sleeve'), 'sleeve') + 0.18;
    }
    if (find('ask') >= 0) {
      T.listen = this.S[find('know')] + 0.28;
      T.ask = this.S[find('ask')];
      T.glance = this.S[find('bow')];
      T.show = this.S[find('now')];
      T.back = E[find('thanks') >= 0 ? find('thanks') : find('now')] - 0.06;
    }
    T.choice = E[L.length - 1] + 0.2;
    this.out = Infinity; this.len = Infinity;
  },
  // after the choice: its lines on the end of the script, timed from now
  branch(go) {
    const t = this.clock(), T = this.T, E = this.E, i0 = this.LINES.length;
    const solo = this.kinds.length === 2;
    let B = this.cast(go === 'confront' ? this.CONFRONT : this.AROUND);
    if (solo) B = this.cast(go === 'confront' ? [
      { who: 'hero', mood: 'determined', text: "Sable? Could you show me how to dodge that?", pre: 0.6 },
      ...this.CONFRONT.slice(3),
    ] : [
      { who: 'hero', mood: 'neutral', text: "I'll take the other tunnel.", pre: 0.4 },
      { id: 'caught', who: 'sable', mood: 'neutral', text: 'You can come out now.', pre: 0.9 },
      { who: 'hero', mood: 'surprised', text: "You could see me?" },
      { id: 'cart', who: 'sable', mood: 'bored', text: "I could hear you. That cart squeaks.", friends: { hero: 'sweat' } },
      { id: 'run', who: 'hero', mood: 'embarrassed', text: "Sorry. I'll get out of your way." },
      this.AROUND.find(l => l.id === 'part'),
    ]);
    else if (go === 'around' && this.kinds.length === 6) {
      const i = B.findIndex(l => l.id === 'cart');
      B[i] = { ...B[i], text: "Since the five of you tried to hide behind one cart." };
    }
    if (go === 'confront' && this.sableRematch) {
      B[0] = { ...B[0], text: solo ? "Sable? How about another round?" : "Sable? Can we try that dodge again?" };
    }
    this.LINES = this.LINES.concat(B); this.go = go; T.b = t;
    if (go === 'confront') {
      // up from behind the cart and out round it on his line; she hears them, stops, turns round to them, and drops
      // into her stance (the only time she looks at them)
      T.rise = t + 0.3; T.step = t + 0.8; T.stepD = 1.6; T.stop = t + 0.7; T.turn = T.stop + 1.0; T.stance = T.turn + 0.8;
      this.wait = (i, u) => (i === i0 + 1 ? Math.max(u, T.stance + 0.9) : u);
      this.out = this.times(i0, t) + 0.2; this.len = this.out + 1.0;
    } else {
      // they back away the way they came, staying low, until she asks where they are going. Caught, they stop and look
      // round; then they're up and off, and she calls after them
      T.leave = t + 1.2; T.caught = T.run = Infinity; const at = id => this.LINES.findIndex(l => l.id === id);
      this.wait = (i, u) => { if (i === at('caught')) { T.stop = u - 0.5; T.turn = T.stop + 0.75; T.caught = u; } if (i === at('run')) T.run = u + 0.5; return u; };
      const end = this.times(i0, t);
      this.out = end + 0.3; this.len = this.out + 1.2;
    }
    this.phase = 'branch';
  },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = XRP.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  pathOut(k) { const [x, y] = XRP.stop[k]; return [[x, y], [x - 16, y + 3], [x - 34, y + 5]]; },
  pathRun(k) { const [x, y] = XRP.stop[k]; return [[x - 34, y + 5], [x - 130, y + 12], [x - 250, y + 16]]; },
  // how far down behind the cart (0 standing, 1 crouched)
  low(k, t) {
    const T = this.T;
    if (k === 'sable' || t < T.duck) return 0;
    let c = this.up(t, T.duck + ({ archer: 0, hero: 0.1, duelist: 0.15, mage: 0.25, healer: 0.2 }[k] || 0), 0.35);
    if (T.sneak != null) {
      if (k === 'duelist') c *= 1 - this.ev(t, T.sneak - 0.24, T.tug + 0.16, 0.44, 0.34);
      // He tries to look over her shoulder again. One word sends him back down.
      const peek = this.ev(t, T.tryAgain, T.hide, 0.5, 0.24);
      if (k === 'duelist') c *= 1 - 0.66 * peek;
      if (k === 'archer') c *= 1 - 0.3 * peek;
      if (k === 'archer') c *= 1 - 0.83 * this.ev(t, T.catch - 0.36, T.tug, 0.32, 0.34);
    }
    if (this.go === 'confront') c *= 1 - this.up(t, T.rise + (k === 'hero' ? 0 : 0.2), 0.4);
    if (this.go === 'around') c *= 1 - this.up(t, T.run - 0.4, 0.4);
    return c;
  },
  place(k, t) {
    const T = this.T;
    if (k === 'sable') return { x: XRP.sable[0] + this.sableDx(t), y: XRP.sable[1], dir: this.sableDir(t), gone: 0, on: 0 };
    // He slips behind the others for a clear view. Tess lunges, catches
    // his sleeve, then pulls him down with her. Walk back behind Ash.
    if (t >= T.sneak && t < T.release + 2.3) {
      if (k === 'duelist') {
        if (t < T.catch + 0.38) {
          const w = this.walk(t, T.sneak, [XRP.stop.duelist, [240, 267], [273, 282]], 40);
          return { ...w, dir: 1 };
        }
        const w = this.walk(t, T.release + 0.12, [[266, 282], [239, 269], XRP.stop.duelist], 35);
        w.x += 7 * (1 - this.up(t, T.tug + 0.08, 0.32));
        return { ...w, dir: t < T.release + 2.21 ? -1 : 1 };
      }
      if (k === 'archer') {
        const step = this.ev(t, T.catch - 0.25, T.tug, 0.46, 0.32);
        return { x: 250 + 7 * step, y: 286, dir: 1, on: 0, gone: 0 };
      }
    }
    if (k === 'archer' && t >= T.listen && t < T.back) {
      return { x: 250, y: 286, dir: -1, on: 0, gone: 0 };
    }
    const off = { archer: 0.25, hero: 0.2, duelist: 0.12, mage: 0.06, healer: 0 }[k] || 0;
    if (this.go === 'around' && t > T.leave) {
      const lag = { healer: 0, mage: 0.15, duelist: 0.3, hero: 0.45, archer: 0.6 }[k] || 0;
      if (t > T.run + lag) return Object.assign(this.walk(t, T.run + lag, this.pathRun(k), XR.V * 1.6), { dir: -1 });
      const w = this.walk(t, T.leave + lag, this.pathOut(k), XR.V * 0.8);
      return Object.assign(w, { dir: t < T.leave + lag - 0.1 || t > T.caught + 0.45 + 0.4 * lag ? 1 : -1 });
    }
    const w = this.walk(t, T.walk - off, this.pathIn(k), XR.V);
    if (!w.done || this.go !== 'confront') return Object.assign(w, { dir: 1 });
    // out from behind the cart: the hero round its front, the rest after him
    const [x, y] = XRP.stop[k], go = { archer: [34, 4], hero: [62, 6], duelist: [40, 2], mage: [22, 0], healer: [24, 0] }[k] || [0, 0];
    const lag = k === 'hero' ? 0 : 0.35;
    const w2 = this.walk(t, T.step + lag, [[x, y], [x + go[0] * 0.5, y + go[1] + 6], [x + go[0], y + go[1]]], XR.V * 1.2);
    return Object.assign(w2, { dir: 1 });
  },

  // ---------------------------------------------------------------- Sable
  // her practice at time t: the pose, how far she has stepped, and how many fast cuts so far
  kata(t) {
    const t0 = this.T.pan - 1.5, cut = this.T.cut;
    // The rest of the party sees her in precisely the same pose either side of the cut.
    if (cut != null) t -= clamp(t - cut + 0.23, 0, 0.46);
    let u = Math.max(0, t - t0);
    const loops = Math.floor(u / XR_KATA_LEN), cutsPer = XR_KATA.filter(k => k.cut).length;
    u -= loops * XR_KATA_LEN;
    let prev = XR_KATA[XR_KATA.length - 1], cuts = loops * cutsPer;
    for (const k of XR_KATA) {
      if (u < k.d) { const f = k.cut ? clamp(u / k.d, 0, 1) : smooth(u / k.d); return { p: poseMix(castPose(SA_POSES[prev.p]), castPose(SA_POSES[k.p]), f), dx: lerp(prev.dx, k.dx, f), cuts }; }
      u -= k.d; if (k.cut) cuts++;
      if (u < k.hold) return { p: castPose(SA_POSES[k.p]), dx: k.dx, cuts };
      u -= k.hold; prev = k;
    }
    return { p: castPose(SA_POSES.hang), dx: 0, cuts };
  },
  // Her practice stops when she addresses them.
  practising(t) { return t < this.T.stop; },
  sableDx(t) {
    const T = this.T, K = this.kata(Math.min(t, T.stop));
    return K.dx * (1 - this.up(t, T.stop, 0.7));
  },
  // She can hear them leaving. She only turns if they ask her for a round.
  sableDir(t) { return this.go === 'confront' && t > this.T.turn ? -1 : 1; },
  sablePose(t) {
    const T = this.T;
    const K = this.kata(Math.min(t, T.stop));
    let p = poseMix(K.p, castPose(SA_POSES.hang), this.up(t, T.stop, 0.7));
    if (this.go !== 'confront') return p;
    // round to face them: a dip as she turns, her head coming up to look straight at the cart
    p.drop += 1.5 * this.ev(t, T.turn - 0.25, T.turn + 0.25, 0.15, 0.25);
    p.tip = lerp(p.tip, -2, this.up(t, T.turn + 0.2, 0.6));
    if (this.go === 'confront') { const d = this.up(t, T.stance, 0.45); p = poseMix(p, castPose(SA_POSES.idle), d); p.drop += 2 * Math.sin(Math.PI * d); }
    return p;
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    const T = this.T, S = this.S, E = this.E, ev = this.ev, C = this.P[k];
    const signal = T.signal ?? Infinity;
    if (k === 'sable') return this.sablePose(t);
    const breath = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);
    const low = this.low(k, t), tense = this.up(t, T.turn, 0.3) * (this.go === 'around' ? 1 - this.up(t, T.run - 0.3, 0.4) : 1);
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle);
      if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      p.drop += 8 * low + breath(3); p.lean += 1.5 * low;
      // the book hugged to her while they hide; tighter when she turns round
      const flinch = ev(t, signal + 0.06, signal + 0.48, 0.12, 0.28);
      p.tip -= 8 * flinch;
      p.lean -= 2 * flinch;
      const recoil = T.cut == null ? 0 : ev(t, T.cut + 0.1, T.cut + 0.44, 0.14, 0.56);
      p.lean -= 3 * recoil; p.tip -= 8 * recoil;
      const hug = Math.max(0.5 * low, tense, flinch, recoil);
      p.fear = 0.8 * hug; p.bx -= 3 * hug; p.by -= 2 * hug; p.br += 14 * hug;
      if (T.ask != null) {
        const ask = ev(t, T.ask - 0.18, T.ask + 0.9, 0.28, 0.4);
        const glance = ev(t, T.glance, T.glance + 1.1, 0.26, 0.3);
        if (t >= T.ask - 0.2 && t < T.back) p.look = 1;
        p.lean += 3 * ask; p.tip += 9 * glance - 6 * ask;
        p.by -= 3 * ask; p.br += 14 * ask;
      }
      return p;
    }
    if (k === 'duelist') {
      p = castPose(DUEL_POSES.idle); p.wk = 0;
      // leaning out to watch her (he can't help it); on guard when she turns; out on guard if they confront
      p = poseMix(p, Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), Math.max(0.8 * tense, this.go === 'confront' ? this.up(t, T.step, 0.5) : 0));
      if (T.sneak != null) {
        const watch = ev(t, T.sneak, T.catch, 0.45, 0.25);
        const pull = ev(t, T.catch + 0.4, T.release, 0.25, 0.25);
        p.lean += 3 * watch - 3 * pull; p.tip -= 4 * watch + 5 * pull;
        p.tip += 8 * ev(t, T.tryAgain, T.hide, 0.4, 0.22);
        const duck = ev(t, T.cut, T.cut + 0.36, 0.12, 0.3);
        p.drop += 4 * duck; p.lean -= 3 * duck;
        p.tip += 10 * duck + 9 * ev(t, T.cut + 0.58, T.cut + 1.25, 0.29, 0.4);
        if (T.back != null) p.tip += 9 * ev(t, T.back - 1.5, T.back - 0.98, 0.31, 0.4);
        // He feels the tug before he turns. Keep the point down on his
        // outside as he turns back, clear of Tess and the hanging chain.
        const check = ev(t, T.catch + 0.13, T.catch + 0.32, 0.1, 0.24);
        p.tip -= 8 * check;
        p.lean -= 2 * check;
        // His point scrapes the floor on the turn. Sable hears it too.
        const nick = ev(t, T.scrape, T.scrape + 0.16, 0.08, 0.28);
        p.tip += 7 * nick; p.rHy -= 3 * nick;
        const lower = ev(t, T.sneak + 0.35, T.release + 2.19, 0.58, 0.48);
        p.wa = lerp(p.wa, 90 + 6 * ev(t, T.catch + 0.38, T.release + 1.82, 0.28, 0.3), lower);
        p.rHx = lerp(p.rHx, -3, lower);
        p.rHy -= 3 * lower;
      }
    } else if (k === 'archer') {
      p = castPose(ARCH_POSES.idle);
      // "Get down.": her free hand up, then pressed down; when she turns: the near hand back to the quiver
      const notice = ev(t, signal - 0.4, signal + 0.12, 0.16, 0.26);
      const hand = ev(t, signal - 0.29, signal + 0.57, 0.21, 0.35);
      p.tip -= 7 * notice;
      p.lean -= 2 * notice;
      const press = this.up(t, signal + 0.09, 0.29);
      if (hand > 0) this.reach(p, 'r', hand, C, C.x - 10 - 3 * press, C.y - 36 + 18 * press);
      if (T.listen != null) {
        const turn = ev(t, T.listen - 0.18, T.listen, 0.18, 0.22) + ev(t, T.back - 0.18, T.back, 0.18, 0.22);
        p.tip += 6 * turn + 8 * ev(t, T.back - 0.9, T.back - 0.59, 0.19, 0.3);
        p.drop += 2 * turn; p.lean += 2 * ev(t, T.show - 0.4, T.show + 0.8, 0.35, 0.45);
      }
      if (T.sneak != null) {
        const grab = ev(t, T.catch - 0.04, T.release, 0.22, 0.18);
        p.lean += 4 * grab; p.tip -= 5 * grab; p.ff += 5 * grab;
        p.tip += 7 * ev(t, T.hide - 0.08, T.hide + 0.14, 0.14, 0.32);
        // Keep her grip through the flinch, then look him over.
        p.drop += 2.8 * ev(t, T.cut + 0.04, T.cut + 0.32, 0.12, 0.45);
        p.tip += 11 * ev(t, T.cut + 0.25, T.release - 0.55, 0.32, 0.48);
      }
      if (tense > 0) this.reach(p, 'r', tense * 0.9, C, C.x - C.dir * 5, C.y - 33);
    } else if (k === 'healer') {
      p = castPose(HEAL_POSES.idle);
      p.lean -= 1 * tense; p.tip -= 2 * tense;
      if (T.cut != null) {
        const gasp = ev(t, T.cut + 0.13, T.cut + 0.54, 0.13, 0.56);
        p.lean -= 3 * gasp; p.tip -= 9 * gasp;
      }
    }
    if (!p) return null;
    this.castWalk(p, C.gone, C.on);
    // crouched behind the cart: down low, leaning into it
    p.drop += 9 * low; p.lean += 2 * low; p.tip += 2 * low;
    p.drop += C.on > 0.1 ? 0 : breath({ duelist: 2, archer: 1, healer: 4 }[k] || 0);
    if (T.sneak != null && (k === 'duelist' || k === 'archer')) {
      // Resolve contact after both crouches. A hand relative to Tess's
      // own feet would slide off Simon as he tries to look up again.
      const hold = ev(t, T.catch - 0.04, T.release, 0.22, 0.18);
      if (hold) {
        const simon = this.place('duelist', t);
        const x = simon.x - 4, y = simon.y - 20 + 9 * this.low('duelist', t)
          + 4 * ev(t, T.cut, T.cut + 0.36, 0.12, 0.3);
        this.reach(p, k === 'archer' ? 'r' : 'l', hold, C, x, y);
      }
    }
    return p;
  },

  // ---------------------------------------------------------------- the hero
  heroAt(t) {
    const T = this.T, H = this.HERO, { pz, stn } = GC, C = this.place('hero', t), low = this.low('hero', t);
    const SIDE_L = { f: 2, s: -8, u: 70 }, KNEE = { f: 9, s: 6, u: 58 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 });
    const S = this.heroStride(C.gone, C.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    // down on one knee behind the cart (going round, crouched as he backs away)
    if (low > 0.01) p = poseMix(p, flat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), KNEE, SIDE_L, 0.3), low * (this.go === 'around' && C.on > 0.05 ? 0.6 : 1));
    const br = Math.sin(t * TAU / 3.4); p.stt += br * 0.3;
    if (T.cut != null) {
      const duck = this.ev(t, T.cut + 0.08, T.cut + 0.35, 0.13, 0.48);
      p.leanF += 0.14 * duck; p.stt -= 3 * duck;
    }
    return { x: C.x, y: C.y, ang: C.dir > 0 ? 0 : Math.PI, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  seated() { return false; },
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
      f.sheathed = true;
      if (r.gaitOn) { f.stance = 'run'; f.gait = Math.floor(r.phase * 8) % 8; }
      S.f = f; S.J = r.J;
    }
    const key = [S.tick, S.f.dB, S.f.dH, Looks.key('hero')].join();
    if (key !== S.key) { S.key = key; GC.hunterFrame(S.st, S.J, heroSwordPal(), S.f, { rim: '#ffd6a8' }); }
    return S.st;
  },

  // ---------------------------------------------------------------- the camera
  // following them in; down to the cart as they duck; on down the tunnel to her, moving in slowly while she
  // practises; back to the cart for the whispers; in close on her when she stops and turns; out wide for the choice
  camera(t) {
    const T = this.T, S = this.S, iWho = this.LINES.findIndex(l => l.id === 'who');
    const keys = [
      [T.duck - 0.6, { x: 236, y: 262, z: 2.2 }],
      [T.pan, { x: 262, y: 262, z: 2.2 }],
      [T.pan + 2.4, { x: 474, y: 262, z: 2.3 }],
      [T.pan + 5.1, { x: 480, y: 266, z: 2.9 }],
      [S[iWho] - 0.3, { x: 236, y: 266, z: 2.4 }],
    ];
    // Keep both heads and Tess's alarm clear of the dialogue panel.
    if (T.sneak != null) keys.push(
      [T.sneak - 1.4, { x: 236, y: 266, z: 2.4 }],
      [T.sneak + 0.4, { x: 240, y: 247, z: 2.15 }],
      [T.release + 1.5, { x: 240, y: 247, z: 2.15 }]);
    if (T.ask != null) keys.push(
      [T.ask - 0.3, { x: 221, y: 254, z: 2.55 }],
      [Math.min(T.back, T.choice - 2.6), { x: 221, y: 254, z: 2.55 }]);
    // Land on the wide shot before the first valid press (choice + 0.35).
    // Otherwise either branch could insert a key before the zoom had ended.
    keys.push(
      [T.choice - 1.35, { x: 250, y: 266, z: 2.3 }],
      [T.choice + 0.3, { x: 340, y: 250, z: 1.35 }]);
    if (this.go === 'confront') keys.push([T.stop, { x: 340, y: 250, z: 1.35 }], [T.turn + 0.3, { x: 466, y: 262, z: 2.6 }], [T.stance + 0.3, { x: 466, y: 262, z: 2.6 }], [T.stance + 1.4, { x: 360, y: 258, z: 1.5 }]);
    if (this.go === 'around') keys.push([T.b, { x: 340, y: 250, z: 1.35 }], [T.leave + 1.4, { x: 240, y: 260, z: 1.9 }], [T.stop - 0.1, { x: 240, y: 260, z: 1.9 }], [T.turn + 0.5, { x: 462, y: 262, z: 2.4 }], [T.caught + 1.5, { x: 462, y: 262, z: 2.4 }], [T.caught + 2.4, { x: 330, y: 252, z: 1.5 }], [T.run, { x: 330, y: 252, z: 1.5 }], [T.run + 2.6, { x: 320, y: 252, z: 1.5 }], [T.run + 5.6, { x: 462, y: 260, z: 2.1 }]);
    if (t < keys[0][0]) {
      const lead = this.place('hero', t).x, k = this.up(t, keys[0][0] - 1.2, 1.2);
      return { x: lerp(lead + 24, 236, k), y: lerp(258, 262, k), z: lerp(2, 2.2, k) };
    }
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },

  // the song: the event's until they duck, then nothing; her theme as she takes her stance; going round, the event's
  // again once they're away
  song() {
    const t = this.clock(), T = this.T;
    if (this.go === 'confront' && t > T.stance) return 'boss-sable';
    if (this.go === 'around' && t > T.run) return 'event';
    return t > T.duck ? null : 'event';
  },

  // The slash, not the text speed, cues the double take.
  listenersAt(t) {
    const age = this === Crossroads ? t - this.T.cut : NaN;
    if (age >= 0 && age < 1.1) return this.replies({ friends: { duelist: 'notice', mage: 'notice' } }, age);
    return CampScene.listenersAt.call(this, t);
  },

  // A hanging hoist just outside the cart. The cut passes through the
  // space Simon has just ducked out of. The broken links stay on the road.
  drawHoist(q, t) {
    if (this.T.cut == null) return;
    const dt = t - this.T.cut, x = 286, y = 248;
    // The dust starts travelling up just before Tess moves. The motes
    // hang still for the same half second as Sable, then fall normally.
    const recoil = this.T.catch - 0.87;
    const rise = this.up(t, recoil, this.T.cut - recoil - 0.23);
    const fall = Math.max(0, dt - 0.23);
    const dustTime = Math.min(t, recoil) - 3.5 * rise + fall;
    q.save();
    for (let i = 0; i < 27; i++) {
      const u = (dustTime * 0.18 + hash2(i, 9, 13) + 10) % 1;
      const dx = (hash2(i, 7, 14) - 0.5) * 46 + 3 * Math.sin(i + 7 * u);
      q.globalAlpha = Math.min(1, u * 7, (1 - u) * 6) * (0.56 + 0.42 * rise * (1 - this.up(fall, 0, 1.1)));
      q.fillStyle = i % 3 ? '#ffd9a1' : '#ffffe2';
      q.fillRect(Math.round(x + dx), Math.round(y - 55 + u * 78), 1 + (i % 4 === 0), 1 + (i % 4 === 0));
    }
    q.restore();
    const link = (cx, cy, i, angle = 0) => {
      q.save(); q.translate(Math.round(cx), Math.round(cy)); q.rotate(angle);
      const w = i % 2 ? 2 : 1;
      q.fillStyle = '#191722'; q.fillRect(-w - 1, -3, 2 * w + 2, 7);
      q.fillStyle = '#908797'; q.fillRect(-w, -2, 2 * w, 5);
      q.fillStyle = '#d8c6a6'; q.fillRect(-w, -2, 1, 4);
      if (w === 2) { q.fillStyle = '#282233'; q.fillRect(-1, -1, 2, 3); }
      q.restore();
    };
    for (let i = 1; i <= 50; i++) {
      const sway = dt < 0 ? 0 : 4 * Math.sin(dt * 12) * Math.exp(-dt * 2.4);
      link(x + sway * Math.max(0, 1 - i / 12), y - 4 * i, i);
    }
    for (let i = 0; i < 7; i++) {
      const u = Math.max(0, dt - 0.09), drop = 43 - i * 4;
      const hit = Math.sqrt(drop / 219), bounce = Math.max(0, u - hit);
      const dx = Math.min(u, hit) * 9 + Math.sin(i * 2) * this.up(u, hit - 0.05, 0.2) * 6;
      const dy = Math.min(drop, 219 * u * u) - Math.max(0, 39 * bounce - 158 * bounce * bounce);
      link(x + dx, y + 4 * i + dy, i, this.up(u, hit - 0.07, 0.21) * (i % 2 ? 1.4 : -1.2));
    }
    const scrape = t - this.T.scrape;
    if (scrape >= 0 && scrape < 0.28 && this.seats.duelist?.p) {
      const p = this.seats.duelist.p, C = this.P.duelist;
      const tip = duelBlade(duelRig(p), p)[1];
      q.save(); q.globalAlpha = 1 - this.up(scrape, 0.1, 0.18);
      for (let i = 0; i < 5; i++) {
        q.fillStyle = i % 2 ? '#ffda82' : '#fff4cc';
        q.fillRect(Math.round(C.x + C.dir * tip.x + (i - 1) * scrape * 16),
          Math.round(C.y + tip.y + scrape * (98 * scrape - 27 - 4 * i)), 1, 2);
      }
      q.restore();
    }
    if (dt < 0 || dt > 0.52) return;
    q.save(); q.translate(x, y); q.rotate(0.14);
    const fade = 1 - this.up(dt, 0.075, 0.18);
    q.globalAlpha = fade;
    q.fillStyle = '#7746b3'; q.fillRect(-23, -2, 45, 4);
    q.fillStyle = '#fff5dc'; q.fillRect(-19, -1, 39, 1);
    for (let i = 0; i < 8; i++) {
      q.globalAlpha = 1 - this.up(dt, 0.14 + i * 0.025, 0.2);
      q.fillStyle = i % 2 ? '#ffd87a' : '#fff1cf';
      q.fillRect(Math.round(dt * 42 * Math.cos(i * 2.4)), Math.round(dt * (88 * dt - 30 + 31 * Math.sin(i * 2.4))), 1, 2);
    }
    q.restore();
  },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    // (sounds: a swish for each cut too fast to see, while she practises; her turn; her stance)
    const cuts = this.practising(t) ? this.kata(t).cuts : this.cutN;
    if (this.cutN !== null && cuts !== this.cutN && this.practising(t) && t > T.pan) Sfx.play('rvSwish');
    this.cutN = cuts;
    if (T.cut != null) {
      this.cue('blade', T.scrape, 'ting');
      this.cue('tick', T.cut - 0.23, 'saTick');
      this.cue('hoist', T.cut, 'rvSnap');
    }
    this.cue('turn', T.turn, 'saTick');
    if (this.go === 'confront') { this.cue('rise', T.rise, 'step'); this.cue('stance', T.stance, 'rvSwish'); }
    if (this.go) this.cue('fade', this.out, 'whoosh');
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    // (never past the field's edges: the stage is AW by AH art pixels)
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use(typeof actField === 'function' && Run.s ? actField(Run.s, 'elite') : 'mine');
    const g = Lens.begin();
    Stage.draw(g);
    Light.build(App.wall, []);
    Light.apply(g);
    // everyone, back to front; the cart in front of them
    const sp = {};
    for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    const beat = this.stageReaction(t, all);
    Lens.chunky(q => this.drawCartShadow(q));
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw ?? s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); }
    if (this.T.cut != null) Lens.chunky(q => this.drawHoist(q, t));
    Lens.chunky(q => this.drawCart(q));
    this.drawReaction(beat);
    Stage.drawFront(g);
    Lens.end(ctx, { tilt: 0.85 });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  cue(id, at, snd) { const t = this.t, k = id + '@' + (this.go || ''); if (t >= at && t < at + 0.5 && !this.cues[k]) { this.cues[k] = true; Sfx.play(snd); } },

  // an ore cart left in the tunnel: a riveted iron box on two wheels, heaped with rock, its handle toward them
  drawCartShadow(q) {
    const [x, y] = XRP.cart, W = XR_CART.w;
    q.fillStyle = 'rgba(4,4,10,0.45)'; q.fillRect(x - 3, y, W + 6, 3); q.fillRect(x + 2, y + 3, W - 4, 1);
  },
  drawCart(q) {
    const [x, y] = XRP.cart, W = XR_CART.w, H = XR_CART.h, R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); };
    const top = -H - 7;
    // the heap of ore on top: a low mound of rocks, a fleck of the blue crystal here and there
    for (let i = 0; i < 70; i++) {
      const rx = 2 + Math.floor(hash2(i, 1, 17) * (W - 6)), m = Math.sin(Math.PI * rx / W), ry = top + 1 - Math.round(5 * m * hash2(i, 2, 17));
      R(rx, ry, 3 + Math.floor(hash2(i, 3, 17) * 3), 2 + Math.round(5 * m), ['#2a2a34', '#3c3a46', '#4e4a56', '#1c1c24'][i % 4]);
      if (i % 11 === 0) R(rx + 1, ry, 1, 1, '#6ad8e0');
    }
    // the box: dark iron, a lighter top edge, rivets, two bands
    const b = -H - 6;
    R(0, b, W, H, '#1a1820'); R(1, b + 1, W - 2, H - 2, '#2a2630'); R(0, b, W, 2, '#4a4452'); R(1, b, W - 2, 1, '#6a6272');
    R(1, b + 8, W - 2, 2, '#3a3440'); R(1, b + H - 7, W - 2, 2, '#3a3440');
    for (let i = 0; i * 8 + 4 < W; i++) { R(4 + i * 8, b + 3, 1, 1, '#7a7282'); R(4 + i * 8, b + H - 3, 1, 1, '#7a7282'); }
    R(0, b + H, W, 1, '#0e0c12');
    // a lantern hung on its side, out
    R(W - 9, b + 4, 3, 5, '#3a3440'); R(W - 8, b + 5, 1, 3, '#5a4a30');
    // its wheels, on the rail
    for (const wx of [10, W - 10]) { R(wx - 5, -7, 10, 8, '#0e0c12'); R(wx - 4, -6, 8, 6, '#2e2a34'); R(wx - 1, -4, 2, 2, '#5a5262'); }
  },

  drawUI(t) {
    const g = UI.g, BAR = XR.BAR;
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      const L = N.L, top = BAR + 6, face = TalkFaces.has(L.who);
      g.save(); g.globalAlpha = N.a;
      r2Panel(g, 24, top + 6, AW - 48, 62, { lean: 12 });          // (plan 40: the new interface's coal panel)
      if (face) uiPortrait(L.who, L.mood, 36, top + 1, 64, {});
      const x = face ? 112 : 56, w = AW - 112 - 56 - 8;
      { const nw = uiTextW(this.NAMES[L.who], { track: 1 }) + 22; blade(g, x - 10, top, nw, 14, 4, 4, steel); uiText(this.NAMES[L.who], x, top + 11, { color: CREAM, track: 1 }); }
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      let left = N.n;
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 30 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
      g.restore();
    }
    if (this.phase === 'choose') this.drawChoice();
    r2Keys(this.keysNow && this.keysNow() ? this.keysNow() : this.phase === 'choose' ? [['ARROWS', 'choose'], ['SPACE', 'pick']] : [['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, AH - Math.max(6, Math.round(BAR / 2) - 4));
    // up out of black at the start, down into it at the end
    const dark = Math.max(1 - smooth((t - 0.2) / 1.4), smooth((t - this.out) / 0.9));
    if (dark > 0.004) { g.save(); g.globalAlpha = dark; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  // the two choices, over the scene as it plays on: dealt in from the right, the one picked lit
  rowsXY() { return this.CHOICES.map((c, i) => ({ x: 120, y: XR.BAR + 84 + i * 40, w: 400, h: 34 })); },
  drawChoice() {
    const k = uiEase(App.wall - this.chooseT, 0.3), g = UI.g;
    this.rowsXY().forEach((r, i) => {
      const c = this.CHOICES[i], on = i === this.sel, dx = Math.round((1 - uiEase(App.wall - this.chooseT - i * 0.07, 0.25)) * 80);
      g.save(); g.globalAlpha = k;
      // (plan 40) a coal slab, the chosen one heated steel
      if (on) r2Blade(g, r.x + dx - 2, r.y - 1, r.w + 4, r.h + 2, App.wall - this.chooseT, { lean: 10, tip: 10 });
      else r2Slab(g, r.x + dx, r.y, r.w, r.h, { lean: 10 });
      uiText(c.label, r.x + dx + 22, r.y + (c.sub ? 14 : 20), { color: on ? HOT[0] : CREAM, font: 'M' });
      if (c.sub) uiText(c.sub, r.x + dx + 22, r.y + 27, { color: on ? HY.gold : HY.dim });
      g.restore();
    });
  },

  // ---------------------------------------------------------------- keys and the mouse
  key(code) {
    const t = this.clock();
    if (this.phase === 'choose') {
      const n = this.CHOICES.length;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + n - 1) % n; Sfx.play('uiMove'); }
      else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % n; Sfx.play('uiMove'); }
      else if (ACT_KEYS.has(code)) this.pick(this.sel);
      return true;
    }
    if (DODGE_KEYS.has(code)) {
      // skip to the choice, or to the end of what follows it
      Sfx.play('uiBack');
      // A second skip during the fade must not send the scene back to its start.
      const target = this.phase === 'intro' ? this.T.choice : this.out;
      if (Number.isFinite(target) && t < target) this.t0 = App.wall - target;
      return true;
    }
    if (!ACT_KEYS.has(code)) return true;
    return this.readAhead(t, this.phase === 'intro' ? this.T.choice : this.out);
  },
  pick(i) {
    if (App.wall - this.chooseT < 0.35) return;
    Sfx.play('ui');
    this.picked = this.CHOICES[i];
    this.branch(this.picked.go);
  },
  rowAt(x, y) { return this.rowsXY().findIndex(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h); },
  hover(x, y) { if (this.phase !== 'choose') return; const i = this.rowAt(x, y); if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); } },
  click(x, y, button) {
    if (this.phase === 'choose') { const i = this.rowAt(x, y); if (i >= 0) { this.sel = i; this.pick(i); } return; }
    this.key(button === 2 ? 'ShiftLeft' : 'Space');
  },
  end() {
    const go = this.go, then = this.then;
    this.phase = null; this.then = null;
    uiWipeStart();
    if (then) then(go);
  },
});
