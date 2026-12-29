'use strict';
// THE FENCE LINE's scene (plan 44, step 12): area 2 act 1's road event, played on the Ash Flats. Built on the Painter's
// scene (js/scene-painter.js), which is built on the crossroads (js/crossroads.js).
//
//   - the party walks in from the left and it is very quiet. Then it isn't: a man on a broken fence has shot a tin cup off
//     a post behind him, over his shoulder, with his hat over his eyes. He pushes the hat up with the pistol to see who
//     it is, and he is delighted;
//   - the choice comes up (js/gunman.js: what each one does). The cups cost 20 gold, so that row is dim with less;
//   - TAKE HIS BET: he tells them how he fights, pulls his hat back down, and the fight opens on that (ARRIVE.sixshot).
//   - SHOOT THE CUPS: the archer walks round past him. Four cups stand on posts, each further off; the fifth he throws over
//     his shoulder as she draws. Hold the key, let go at the mark: her own draw, with her own timing window. He never turns
//     round to look. He can hear them.
//   - KEEP WALKING: they walk past in front of him, and he shoots an empty bottle off the hero's belt without looking, so
//     they'll stop. They go on anyway. It costs nothing.
//   - met before: he remembers how it went (gunPast), and the post has the notches (gunNotches).
const FNP = {
  stop: { archer: [314, 289], mage: [290, 294], hero: [266, 286], duelist: [242, 296], healer: [219, 291] },
  post: [404, 282], seat: [395, 282], shoot: [428, 293], first: [466, 244],
  // her four cups: the foot of the post each stands on, and how tall it is
  cups: [[508, 282, 30], [541, 282, 34], [573, 282, 27], [605, 282, 36]],
};
const FN_ORDER = ['archer', 'mage', 'hero', 'duelist', 'healer'];
// a draw of hers: how long to the mark, for each of the five
const FN_DRAW = [0.95, 0.85, 0.75, 0.68, 0.9], FN_NOTCH = 0.72, FN_G = 330;
// what he calls out with his back turned: it went down, it didn't
const FN_HEARD = ['Heard that one!', 'And another!', 'Oh, very nice!', "That's the far one!", 'Got it!'], FN_MISS = ['That was dirt.', 'Sounded like a post.', 'Missed!', 'Nope!', "That's my good cup gone for nothing."];

// ---------------------------------------------------------------- his poses on the rail (ARRIVE.sixshot's seat)
{
  const N = 360, R0 = { ff: 12.5, fb: 4.5, ffy: 14.5, fby: 0, air: 10, lean: -3, lEx: 7, lEy: -19, lHx: 5, lHy: -15.5, seat: 1, ht: -14, hx: -1, hy: 1, face: 2 }, A = (n, o) => sixPoseAdd(n, Object.assign({}, R0, o));
  const DOWN = { ht: 24, hx: 0.5, hy: 4.5, face: 3 };
  // over his shoulder at something behind him, the hat still down: the barrel swings under and comes to rest; the kick
  // Keep the grip clear of his cheek. His elbow takes the recoil while
  // his wrist stays behind his shoulder, even with the brim pulled low.
  A('gOver', Object.assign({}, DOWN, { tip: 6, rEx: -4, rEy: -32, rHx: -12, rHy: -31, wa: 179 + N, gs: -1 }));
  A('gKick', Object.assign({}, DOWN, { tip: 10, lean: -2, rEx: -3, rEy: -32, rHx: -10, rHy: -33, wa: 199 + N, gs: -1 }));
  // the same with his hat up (walking past him)
  A('gOver2', { tip: 2, rEx: -4, rEy: -31, rHx: -12, rHy: -31, wa: 148 + N, gs: -1 });
  A('gKick2', { tip: 6, lean: -2, rEx: -3, rEy: -32, rHx: -10, rHy: -33, wa: 172 + N, gs: -1 });
  // talking: the pistol waved at them, both hands open, leaning down to them, the thumb at the post behind him
  A('gWave', { tip: -4, rEx: 1, rEy: -22, rHx: 10, rHy: -27, wa: -44 + N });
  A('gWave2', { tip: 2, rEx: 1, rEy: -20, rHx: 12, rHy: -22, wa: -14 + N });
  A('gOpen', { tip: -8, lean: -4, rEx: -2, rEy: -20, rHx: 5, rHy: -23, wa: -80 + N, lEx: 10, lEy: -23, lHx: 17, lHy: -27, lf: 1, op: 1 });
  A('gLean', { tip: 8, lean: 3, rEx: 4, rEy: -19, rHx: 11, rHy: -17, wa: 40 + N, lEx: 8, lEy: -18, lHx: 12, lHy: -17, lf: 1 });
  A('gThumb', { tip: -10, rEx: 0, rEy: -20, rHx: 5, rHy: -19, wa: 50 + N, lEx: 4, lEy: -25, lHx: 0, lHy: -30, lf: 1, op: 1 });
  A('gRest', { tip: -2, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N });
  // his hat pulled down again by its brim
  A('gBrim', { tip: 2, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, hg: 1, lf: 1, lEx: 10, lEy: -24, lHx: 9, lHy: -32 });
  A('gPull', Object.assign({}, DOWN, { tip: 10, rEx: 0, rEy: -20, rHx: 10, rHy: -20, wa: 60 + N, hg: 1, lf: 1, lEx: 10, lEy: -24, lHx: 9, lHy: -28 }));
  // his own cup: held at his chest, at his mouth, and over his shoulder
  A('gCup', { tip: 0, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, lEx: 9, lEy: -20, lHx: 11, lHy: -22, lf: 1 });
  A('gSip', { tip: -14, lean: -4, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, lEx: 11, lEy: -24, lHx: 8, lHy: -29, lf: 1, face: 3 });
  A('gDip', { tip: 6, lean: 0, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, lEx: 9, lEy: -16, lHx: 14, lHy: -12, lf: 1 });
  A('gToss', { tip: -10, lean: -4, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, lEx: 4, lEy: -29, lHx: -2, lHy: -37, lf: 1, op: 1 });
  // one ear up, listening behind him
  A('gEar', { tip: 10, rEx: 0, rEy: -20, rHx: 10, rHy: -19, wa: 56 + N, lEx: 9, lEy: -20, lHx: 11, lHy: -22, lf: 1, face: 3 });
}

const Fence = Object.assign(Object.create(Painter), {
  NAMES: castTags({ sixshot: 'SIX-SHOT' }),
  FIRST: [
    { id: 'quiet', who: 'mage', mood: 'neutral', text: "Why'd you stop talking? I liked that story." },
    { id: 'what', who: 'hero', mood: 'surprised', friends: { mage: 'recoil' }, text: 'Was that a shot?' },
    { id: 'him', who: 'archer', mood: 'neutral', text: "That man on the fence. He's not even looking." },
    { id: 'four', who: 'sixshot', friends: { mage: 'recoil' }, cueWord: "left", text: 'Four left! Good morning!' },
    { id: 'five', who: 'sixshot', text: "Oh, there's five of you! That's a lot better than the morning I was having." },
    { who: 'mage', mood: 'worried', text: 'Were you shooting at us?' },
    { id: 'no', who: 'sixshot', friends: { archer: 'lean', hero: 'breath' }, cueWord: "cups", text: "No, no, at the cups! I've been on this road a month looking for somebody faster than me, and cups is all there is." },
    { who: 'duelist', mood: 'smirk', text: 'Faster at what?' },
    { id: 'bet', who: 'sixshot', text: 'Anything you like! First one to make the other sit down wins.' },
    { who: 'archer', mood: 'neutral', friends: { duelist: 'tilt' }, cueWord: "hit", text: "I could hit those cups. Hold my bag, will you?" },
    { id: 'cold', who: 'sixshot', text: "Could you? Well, there's four left and I've got all day." },
  ],
  AGAIN: {
    won: [
      { id: 'quiet', who: 'archer', mood: 'neutral', text: "He's on his fence again." },
      { id: 'four', who: 'sixshot', text: "There you are! I've been practising that last shot you got me with." },
      { id: 'post', who: 'sixshot', text: "Look at the post. Your notches are on the left." },
      { who: 'duelist', mood: 'smirk', text: () => gunTally() },
      { id: 'cold', who: 'sixshot', text: "Plenty of room on that post. Same bet? Or there's the cups, if you're tired." },
    ],
    lost: [
      { id: 'quiet', who: 'mage', mood: 'worried', text: "Oh no, it's him again." },
      { id: 'four', who: 'sixshot', text: "You're all walking! Good, I felt bad about that." },
      { id: 'post', who: 'sixshot', text: "I marked it on the post. Yours on the left, mine on the right." },
      { who: 'hero', mood: 'neutral', text: () => gunTally() },
      { id: 'cold', who: 'sixshot', text: "Same bet, then. Or there's the cups, if you're still sore." },
    ],
    cups: [
      { id: 'quiet', who: 'mage', mood: 'happy', text: "It's the man with the cups!" },
      { id: 'four', who: 'sixshot', text: "The bow! I've been up since five hammering these back into shape." },
      { who: 'archer', mood: 'happy', text: "Don't bother, I'm only going to do it again." },
      { id: 'cold', who: 'sixshot', text: "We'll see! Or the real bet, I still want that one. First one to make the other sit down." },
    ],
    cupsLost: [
      { id: 'quiet', who: 'mage', mood: 'happy', text: "It's the man with the cups!" },
      { id: 'four', who: 'sixshot', text: "There's my archer! Same bet as last time?" },
      { who: 'archer', mood: 'neutral', text: "Can I stand on the other side? I'm tired of hearing how I had the sun in my eyes." },
      { id: 'cold', who: 'sixshot', text: "Pick your spot. Or we could have that duel. I'd still like a go at you." },
    ],
    walked: [
      { id: 'quiet', who: 'mage', mood: 'worried', text: "It's the man who shot our bottle." },
      { id: 'four', who: 'sixshot', text: 'You came back! Last time you walked right by me.' },
      { who: 'hero', mood: 'neutral', text: 'You shot my water bottle for it.' },
      { id: 'cold', who: 'sixshot', text: 'And you stopped, so it worked! Come on, one bet! First one to make the other sit down.' },
    ],
  },
  BET: [
    { id: 'ok', who: 'hero', mood: 'determined', text: "All right, you're on.", pre: 0.3 },
    { id: 'rule', who: 'sixshot', friends: { archer: 'look', healer: 'look' }, cueWord: "six", text: "Good! So I get six shots, and then I have to stop and load. That's when you want to come at me." },
    { who: 'mage', mood: 'surprised', text: 'Why are you telling us that?' },
    { id: 'hat', who: 'sixshot', text: "It's no fun if you don't know! Go on, spread out. I'll shut my eyes till you're ready." },
  ],
  BET2: [
    { id: 'ok', who: 'hero', mood: 'determined', text: "You're on.", pre: 0.3 },
    { id: 'rule', who: 'sixshot', text: 'Good! Six rounds and then I load, same as always.' },
    { who: 'duelist', mood: 'smirk', text: 'We remember.' },
    { id: 'hat', who: 'sixshot', text: "Then spread out! I'm just going to shut my eyes a minute." },
  ],
  CUPS: [
    { id: 'me', who: 'archer', mood: 'determined', text: "I'll shoot your cups.", pre: 0.2 },
    { id: 'deal', who: 'sixshot', text: "Twenty gold says you can't hit four. I'll throw the fifth one if you get that far." },
    { id: 'look', who: 'archer', mood: 'neutral', text: "Aren't you going to watch?" },
    { id: 'hear', who: 'sixshot', friends: { archer: 'tilt' }, text: "I can hear a cup. Go on, whenever you're ready." },
  ],
  CUPS5: [
    { id: 'all', who: 'sixshot', text: "All five! Nobody gets the one I throw. Here, seventy gold. I'm not even cross." },
    { who: 'archer', mood: 'happy', text: 'You look a bit cross.' },
  ],
  CUPS4: [
    { id: 'all', who: 'sixshot', text: "That's four! Forty gold to the bow. I should have bet you five." },
    { who: 'archer', mood: 'happy', text: 'You can next time.' },
  ],
  CUPS0: [
    { id: 'all', who: 'sixshot', text: "And that's twenty to me! It's harder than it looks, isn't it?" },
    { who: 'archer', mood: 'worried', text: 'Your posts are crooked.' },
    { who: 'sixshot', text: "They are! I've never fixed them, they get everybody." },
  ],
  WALK: [
    { id: 'no', who: 'hero', mood: 'neutral', text: () => Fence.past?.how === 'walked' ? "We're walking. Leave my bottle alone this time." : Fence.past ? "We'll pass today. See you on the way down." : "We'll pass, thanks. I owe Sophie the end of a story.", pre: 0.2 },
    { id: 'fine', who: 'sixshot', text: "Hey, wait, where are you going? We haven't even started!" },
    { id: 'hey', who: 'hero', mood: 'surprised', friends: { mage: 'recoil' }, text: () => Fence.past?.how === 'walked' ? "I JUST bought that one!" : 'Hey! That was my water bottle!' },
    { id: 'stop', who: 'sixshot', text: 'It was empty, I could hear it! And look, you stopped!' },
    { id: 'on', who: 'hero', mood: 'half', text: "Well, we're going again." },
    { id: 'bye', who: 'sixshot', text: "Oh, come on! I've got nobody else to play with!" },
  ],
  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = FN_ORDER.filter(k => here.includes(k)).concat('sixshot');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {};
    this.seats = {}; this.P = {}; this.bowl = null; this.fx = []; this.game = null; this.heroDrawn = false; this.flask = null; this.lt = null; this.puff = null;
    this.past = this.pastFix !== undefined ? this.pastFix : gunPast();
    this.LINES = this.cast(this.past && this.AGAIN[this.past.how] ? this.AGAIN[this.past.how] : this.FIRST);
    this.plan();
    this.phase = 'intro'; this.t0 = App.wall;
  },
  cast(L) { return Crossroads.cast.call(this, L).map(l => (typeof l.text === 'function' ? Object.assign({}, l, { text: l.text() }) : l)); },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.walk = 0.5; T.arrive = T.walk + 120 / XR.V + 0.4; T.b = Infinity;
    const iQ = this.li('quiet'), iF = this.li('four');
    this.wait = (i, t) => {
      if (i === iQ) return Math.max(t, 2.0);
      // (the shot comes as they stop, a moment after somebody has said how quiet it is)
      if (i === iQ + 1) { T.shot = Math.max(t + 0.1, T.arrive - 0.5); if (i !== iF) return T.shot + 1.1; }
      // (his hat goes up with the end of the barrel before he says a word)
      if (i === iF) { T.hat = Math.max(t, T.shot + 1.0); return T.hat + 1.35; }
      return t;
    };
    this.times(0, 0);
    T.choice = this.E[this.LINES.length - 1] + 0.2;
    this.out = Infinity; this.len = Infinity;
    this.himKeys();
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length, s = Run.s;
    const L = go === 'fight' ? (this.past && (this.past.won || this.past.lost) ? this.BET2 : this.BET) : go === 'cups' ? this.CUPS : this.WALK;
    this.LINES = this.LINES.concat(this.cast(L)); this.go = go; T.b = t; this.iB = i0;
    if (go === 'fight') {
      this.wait = null;
      const end = this.times(i0, t);
      T.down = this.word('hat', 'shut') - 0.2; this.out = Math.max(end, T.down + 1.1) + 0.2; this.len = this.out + 1.0;
    } else if (go === 'cups') {
      T.step = t + 0.5;
      this.wait = (i, u) => (i === i0 + 2 ? Math.max(u, T.step + 4.6) : u);
      T.game = this.times(i0, t) + 0.4;          // (his last line has gone before the count and the bar come up)
      this.out = Infinity; this.len = Infinity;
      this.game = { n: 0, hits: 0, shots: [], st: 'wait', at: T.game };
    } else {
      T.go = t + 1.6;
      // (walking past him, the hero about two steps beyond the post when it happens)
      const D = Math.hypot(492 - FNP.stop.hero[0], 14); T.bang = T.go + 0.3 + D / 36 + 0.1; T.go2 = T.bang + 3.0;
      this.wait = (i, u) => (i === i0 + 2 ? Math.max(u, T.bang + 0.55) : u);
      const end = this.times(i0, t);
      T.go2 = this.St('on') + 0.9; this.out = end + 0.3; this.len = this.out + 1.0;
    }
    this.phase = 'branch'; this.himKeys();
  },
  // the cups are done: what he says about it, and out
  settleCups() {
    const t = this.clock(), i0 = this.LINES.length, n = this.game.hits;
    if (Run.s) Run.s.gunCups = n;
    this.LINES = this.LINES.concat(this.cast(n >= 5 ? this.CUPS5 : n >= CUP.need ? this.CUPS4 : this.CUPS0));
    this.wait = null; const end = this.times(i0, t + 0.3); this.T.said = t; this.out = end + 0.1; this.len = this.out + 1.0; this.phase = 'branch'; this.himKeys();
    Sfx.play(n >= CUP.need ? 'won' : 'sixHat');
  },

  // ---------------------------------------------------------------- him: one list of key poses for the whole scene
  himKeys() {
    const T = this.T, K = [], key = (t, pose, d, ease) => { if (t < 1e6) K.push({ t, pose, in: Math.max(0.01, d), ease }); };
    key(0, 'aSit', 0.01); key(T.shot - 0.34, 'aSit', 0.01); key(T.shot - 0.06, 'gOver', 0.28); key(T.shot, 'gOver', 0.01); key(T.shot + 0.05, 'gKick', 0.05, 'out'); key(T.shot + 0.3, 'gOver', 0.22); key(T.shot + 0.5, 'gOver', 0.01);
    key(T.hat - 0.02, 'aSit', Math.min(0.4, T.hat - T.shot - 0.55)); key(T.hat + 0.38, 'aUnder', 0.34); key(T.hat + 0.48, 'aUnder', 0.01); key(T.hat + 0.68, 'aPush', 0.2); key(T.hat + 0.82, 'aPush', 0.01); key(T.hat + 1.06, 'aLook', 0.2);
    // what his hands do with each thing he says; between them he sits back
    const say = { four: 'gWave', five: 'gOpen', no: 'gWave2', bet: 'gLean', cold: 'gThumb', post: 'gThumb', rule: 'gWave', deal: 'gLean', fine: 'gOpen', all: 'gOpen' };
    let cur = 'aLook', freeAt = T.hat + 1.1;
    this.LINES.forEach((l, i) => {
      if (l.who !== 'sixshot' || !say[l.id]) return;
      const a = Math.max(this.S[i] - 0.1, freeAt), b = this.E[i] - 0.25, p = say[l.id]; if (b < a + 0.6) return;
      key(a, cur, 0.01); key(a + 0.32, p, 0.32); key(b, p, 0.01); cur = 'gRest'; key(b + 0.45, cur, 0.45); freeAt = b + 0.47;
    });
    const cut = t => { for (let i = K.length - 1; i >= 0; i--) if (K[i].t > t) K.splice(i, 1); };
    if (this.go === 'fight') { cut(T.down - 0.02); key(T.down - 0.01, 'gRest', 0.3); key(T.down + 0.34, 'gBrim', 0.34); key(T.down + 0.62, 'gPull', 0.28); key(T.down + 0.7, 'gPull', 0.01); key(T.down + 1.0, 'aSit', 0.3); }
    if (this.go === 'walk') { cut(T.bang - 0.4); key(T.bang - 0.34, 'gRest', 0.1); key(T.bang - 0.06, 'gOver2', 0.28); key(T.bang, 'gOver2', 0.01); key(T.bang + 0.05, 'gKick2', 0.05, 'out'); key(T.bang + 0.3, 'gOver2', 0.22); key(T.bang + 0.9, 'gOver2', 0.01); key(T.bang + 1.3, 'gThumb', 0.4); key(this.En('stop') - 0.2, 'gThumb', 0.01); key(this.En('stop') + 0.3, 'gRest', 0.45); key(this.St('bye') - 0.1, 'gRest', 0.01); key(this.St('bye') + 0.25, 'gOpen', 0.35); key(this.En('bye') + 0.2, 'gOpen', 0.01); key(this.En('bye') + 0.7, 'gRest', 0.45); }
    if (this.go === 'cups') {
      // his own cup out of the sack beside him, and a drink, while she gets her arrow out
      const a = this.St('look') - 0.1; cut(a - 0.02); key(a, 'gRest', 0.2); key(a + 0.4, 'gCup', 0.4); key(a + 1.0, 'gCup', 0.01); key(a + 1.35, 'gSip', 0.35); key(a + 1.9, 'gSip', 0.01); key(a + 2.25, 'gCup', 0.35); T.cup = a + 0.25;
      const G = this.game;
      if (G) G.shots.forEach((q, i) => {
        if (i === 4) { key(q.a - 0.02, 'gCup', 0.2); key(q.a + 0.02, 'gDip', 0.04); key(q.a + 0.14, 'gToss', 0.12, 'in'); key(q.a + 0.5, 'gToss', 0.01); key(q.a + 0.85, 'gRest', 0.35); }
        else { key(q.a, 'gCup', 0.2); key(q.a + 0.3, 'gEar', 0.3); if (q.end) { key(q.end + 0.1, 'gEar', 0.01); key(q.end + 0.4, 'gCup', 0.3); } }
      });
      if (this.T.said) { const i = this.li('all'); key(this.S[i], 'gRest', 0.2); key(this.S[i] + 0.35, 'gOpen', 0.35); key(this.E[i] - 0.2, 'gOpen', 0.01); key(this.E[i] + 0.3, 'gRest', 0.45); }
    }
    this.HK = K.sort((a, b) => a.t - b.t);
  },
  himPose(t) {
    // The first draw past a shot can already be several ticks into recoil.
    // Show the aimed pose on the same frame as the muzzle flash.
    const T = this.T;
    let q = sixQ(t);
    if (t >= T.shot && t < T.shot + 0.16 && !this.cues.oshot) q = T.shot;
    if (this.go === 'walk' && t >= T.bang && t < T.bang + 0.16 && !this.cues.obang) q = T.bang;
    const p = Object.assign({}, poseAt(this.HK, SIX_POSES, 'aSit', q));
    for (const c in SIX_SWITCH) if (p[c] != null) p[c] = c === 'face' ? Math.round(p[c]) : p[c] > 0.5 ? 1 : 0;
    const b = Math.floor(q * 10) % 20 < 10 ? 0 : 1; p.rHy += b * 0.6; p.tip += b * 1.5;
    // the muzzle under the brim for as long as it is pushing it (as ARRIVE.sixshot does)
    const s = q - T.hat + 0.62, w = smooth(clamp((s - 0.78) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.44) / 0.18, 0, 1)));
    if (w > 0) { const G = sixRig(p), m = castAt({ x: 0, y: 0 }, p.wa)(20.5, -2.6 * p.gs), e = sixHat(G, p, 7, 2.5), R = sixReach(p, 'r', { x: e.x - m.x, y: e.y - m.y }); p.rHx = lerp(p.rHx, R.rHx, w); p.rHy = lerp(p.rHy, R.rHy, w); }
    // his mouth, and his boot swinging, while he talks
    const N = this.lineAt(t); if (N && N.L.who === 'sixshot' && N.n < N.L.text.length) { if (Math.floor(q * 8) % 2) p.tip += 2.5; p.ffy += 1.2 * Math.sin(q * 6); }
    return p;
  },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = FNP.stop[k]; return [[x - 120, y + 3], [x - 60, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T, off = { archer: 0.25, mage: 0.19, hero: 0.12, duelist: 0.06, healer: 0 }[k] || 0;
    if (k === 'sixshot') return { x: FNP.seat[0], y: FNP.seat[1], dir: -1, gone: 0, on: 0 };
    const w = this.walk(t, T.walk - off, this.pathIn(k), XR.V), [x, y] = FNP.stop[k];
    if (!w.done || !this.go) return Object.assign(w, { dir: 1 });
    if (this.go === 'cups' && k === 'archer') return Object.assign(this.walk(t, T.step, [[x, y], [366, 298], FNP.shoot], 30), { dir: 1 });
    if (this.go === 'fight') {
      // Fan out in the order they arrived. Crossing the two ranks put
      // Simon's rapier through Sophie as she tried to get behind him.
      const d = { archer: [31, -8], mage: [16, 11], hero: [4, -14], duelist: [-12, 9], healer: [-28, -10] }[k];
      return Object.assign(this.walk(t, this.word('hat', 'spread') + 0.3 + off, [[x, y], [x + d[0], y + d[1]]], XR.V * 1.1), { dir: 1 });
    }
    if (this.go === 'walk') {
      // past him in a line, a little nearer to us than the fence; they stop when the bottle goes, and then go on
      const gap = x - FNP.stop.hero[0], m = [492 + gap, 300 + (y - 290) * 0.5], w1 = this.walk(t, T.go + (46 - gap) / 46 * 0.3, [[x, y], [x + (m[0] - x) * 0.4, m[1]], m], 36);
      if (t < T.go2) return Object.assign(w1, { dir: 1 });
      return Object.assign(this.walk(t, T.go2 + (46 - gap) / 46 * 0.25, [m, [m[0] + 170, m[1]]], 40), { dir: 1 });
    }
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the acting
  // everyone ducks at a shot, each a moment after it
  flinch(k, t) {
    let d = 0; const l = { hero: 0.04, archer: 0.03, duelist: 0.05, mage: 0.07, healer: 0.08 }[k] || 0.05, big = { mage: 1.3, healer: 1.2, archer: 0.35 }[k] || 0.8;
    for (const s of [this.T.shot, this.go === 'walk' ? this.T.bang : Infinity]) { const u = t - s - l; if (u > 0 && u < 1.3) d = Math.max(d, big * smooth(u / 0.08) * (1 - smooth((u - 0.45) / 0.8))); }
    return d;
  },
  pose(k, t) {
    const T = this.T, C = this.P[k], f = this.flinch(k, t);
    if (k === 'sixshot') return this.himPose(t);
    const breath = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);
    const arm = this.go === 'fight' ? this.up(t, this.St('ok') + { archer: 0.9, mage: 1.3, duelist: 0.6, healer: 1.4 }[k], 0.5) : 0;
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle);
      if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      p.drop += breath(3) + 5 * f; p.lean -= 1.5 * f; p.tip += 8 * f; p.fear = 0.8 * Math.min(1, f);
      // up on her toes when a cup goes
      const G = this.game; if (G) for (const q of G.shots) if (q.hit && q.land) { const u = clamp((t - q.land - 0.1) / 0.36, 0, 1); p.air = (p.air || 0) + 3.5 * Math.sin(Math.PI * u); }
      return poseMix(p, MAGE_POSES.ready, arm);
    }
    if (k === 'archer') {
      const g = this.game && this.go === 'cups' ? this.shotPose(t) : null;
      if (g) return g;
      p = poseMix(castPose(ARCH_POSES.idle), castPose(ARCH_POSES.ready), arm);
    } else if (k === 'duelist') { p = Object.assign(castPose(DUEL_POSES.idle), { wk: 0 }); p = poseMix(p, Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), arm); }
    else if (k === 'healer') p = poseMix(castPose(HEAL_POSES.idle), castPose(HEAL_POSES.ready), arm);
    if (!p) return null;
    this.castWalk(p, C.gone, C.on);
    // Keep his point down while the line opens up, then lift it clear.
    if (k === 'duelist' && arm) {
      const space = this.up(t, this.word('hat','spread') + 0.62, 0.65);
      p.wa = lerp(p.wa, 67, arm * (1 - space));
    }
    p.drop += (C.on > 0.1 ? 0 : breath({ duelist: 2, archer: 1, healer: 4 }[k] || 0)) + 5 * f; p.lean -= 1.5 * f; p.tip += 8 * f;
    return p;
  },
  heroAt(t) {
    const H = this.HERO, { pz, stn } = GC, C = this.place('hero', t), SIDE_L = { f: 2, s: -8, u: 70 }, f = this.flinch('hero', t);
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), S = this.heroStride(C.gone, C.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    if (f > 0.01) p = poseMix(p, flat(stn(8, 0, 1, 0, [4, -3], [-4, 3]), H.side, { f: 7, s: -4, u: 88 }, 0.2), Math.min(1, f));
    const arm = this.go === 'fight' ? this.up(t, this.word('hat','spread') + 0.6, 0.45) * (1 - C.on) : 0;
    if (arm) p = poseMix(p, GCH.poses.idle, arm);
    p.sth += 2.4 * (1 - arm) * (1 - f);
    if (C.on < 0.02) { p.stOn = 0; p.lunge = arm > 0.4 ? 1 : 0; }
    this.heroDrawn = this.go === 'fight' && arm > 0.48;
    return { x: C.x, y: C.y, ang: 0, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  sprite(kind, t) {
    if (kind === 'sixshot' && !this.seats.sixshot) this.seats.sixshot = { v: { x: 0, y: 0, lift: 0, art: ART.sixshot, flip: true, u: { id: 0, side: 'enemy' } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },
  // a point of his art, in the field
  himPt(q) { return { x: FNP.seat[0] - q.x - 0.5, y: FNP.seat[1] + q.y }; },

  // ---------------------------------------------------------------- the cups
  win() { const W = WINDOWS[Settings.windows] || WINDOWS.normal; return { good: W.good * TAUT_K, late: W.late * TAUT_K, clean: W.clean * TAUT_K }; },
  // how full the bar is, u seconds into a draw that is at the mark at D
  fill(u, D) { return clamp(FN_NOTCH * Math.pow(Math.max(0, u) / D, 2), 0, 1); },
  // the cup of shot i, standing: its middle
  cupAt(i) { const c = FNP.cups[i]; return { x: c[0], y: c[1] - c[2] - 4 }; },
  // the one he throws: where it is, s after it left his hand. At the top as her draw reaches the mark
  flyAt(s) {
    const hand = this.himPt(sixRig(SIX_POSES.gToss).handL);
    const x0 = hand.x - 1, y0 = hand.y - 2, u = (s - 0.14) / (FN_DRAW[4] - 0.14);
    return { x: lerp(x0, 496, u), y: 168 + (y0 - 168) * (1 - u) ** 2 };
  },
  // the key goes down: she draws. It comes up: she lets go
  draw1() {
    const G = this.game, t = this.clock(); if (!G || this.phase !== 'cups' || G.st !== 'wait' || t < G.at) return;
    G.shots.push({ a: t, D: FN_DRAW[G.n] }); G.st = 'draw'; Sfx.play('draw'); if (G.n === 4) { Sfx.play('sixCloth', 0.06); Sfx.play('sixFlick', 0.14); } this.himKeys();
  },
  letGo(at) {
    const G = this.game; if (!G || this.phase !== 'cups' || G.st !== 'draw') return;
    const t = at || this.clock(), q = G.shots[G.n], W = this.win(), d = t - q.a - q.D;
    q.rel = t; q.d = d; q.over = d > W.late; q.hit = d >= -W.good && d <= W.late; q.clean = Math.abs(d) <= W.clean; G.st = 'fly';
    // where it goes: at the cup; short, into the ground in front of it; or pulled too far and over the top
    const c = G.n === 4 ? this.flyAt(t - q.a + 0.2) : this.cupAt(G.n), m = [FNP.shoot[0] + 14, FNP.shoot[1] - (G.n === 4 ? 30 : 21)];
    q.from = { x: m[0], y: m[1] }; q.fly = q.hit ? (G.n === 4 ? 0.2 : 0.1 + Math.abs(c.x - m[0]) / 900) : 0.26;
    q.to = q.hit ? c : d < 0 ? { x: lerp(m[0], c.x, 0.72), y: 291 } : { x: c.x + 90, y: c.y - 26 };
    if (!q.hit && G.n === 4) q.to = d < 0 ? { x: c.x - 22, y: c.y + 60 } : { x: c.x + 70, y: c.y - 90 };
    q.land = t + q.fly; q.end = q.land;
    Sfx.play('twang'); if (q.hit) { G.hits++; Sfx.play('sixPing', q.fly); Sfx.play('sixTink', q.fly + 0.5); if (q.clean) Sfx.play('ting', q.fly); } else if (d < 0 && G.n < 4) Sfx.play('sixWood', q.fly); else Sfx.play('whoosh', 0.05);
    if (!q.hit && G.n === 4) Sfx.play('sixTink', 0.75);
    q.say = q.hit ? FN_HEARD[G.n] : FN_MISS[G.n]; G.next = q.land + (G.n === 4 ? 1.5 : 1.15); this.himKeys();
  },
  // once a frame while it is on: a draw held too long lets itself go, and the next cup
  step() {
    const G = this.game, t = this.clock(), q = G.shots[G.n];
    if (G.st === 'draw' && t - q.a - q.D > this.win().late + 0.05) { Sfx.play('overdraw'); this.letGo(t); }
    if (G.st === 'fly' && t >= G.next) { if (G.n === 4) { G.st = 'over'; this.settleCups(); } else { G.n++; G.st = 'wait'; G.at = t; } }
  },
  // her, from one cup to the next: an arrow out, up and waiting, the draw as full as the bar, let go
  shotPose(t) {
    const G = this.game, T = this.T; if (t < T.game - 0.5) return null;
    const ang = i => { const c = i === 4 ? { x: 500, y: 168 } : this.cupAt(i); return Math.atan2(c.y - (FNP.shoot[1] - 21), c.x - FNP.shoot[0] - 8) / D2R; };
    const aim = (pull, i, dr) => { const a = ang(i), up = clamp((-a - 10) / 48, 0, 1), o = archAim(lerp(10, 7, up), lerp(-21, -27, up), a, pull, { ff: 7, fb: -5 - pull, drop: 1 + pull + dr, lean: -1 - pull - up, tip: -4 * pull - 10 * up }); return castPose(o); };
    const loose = i => { const p = castPose(-ang(i) > 35 ? ARCH_POSES.looseUp : ARCH_POSES.loose); if (-ang(i) <= 35) p.wa = ang(i) + 2; return p; }, br = Math.floor(t * 10) % 30 < 15 ? 0 : 1;
    const rest = (i, t0) => { const a = this.up(t, t0, 0.22), b = this.up(t, t0 + 0.22, 0.3), from = i > 0 && t0 > T.game ? loose(i - 1) : castPose(ARCH_POSES.idle); let p = poseMix(from, castPose(ARCH_POSES.nock), a); if (b > 0) p = poseMix(p, aim(0.18, Math.min(4, i), 0), b); if (b > 0.5) p.wk = 1; else p.wk = 0; p.drop += br; return p; };
    if (G.st === 'over') return null;
    const n = G.n, q = G.shots[n];
    if (!q) return rest(n, n === 0 ? T.game - 0.5 : G.at - 0.35);
    if (!q.rel) { const f = this.fill(t - q.a, q.D) / FN_NOTCH, sh = f > 1 ? Math.sin(t * 70) * 1.2 : 0, p = aim(clamp(0.18 + 0.82 * f, 0, 1), n, 0); p.wa += sh; p.lHy += sh * 0.4; p.glow = clamp(f, 0, 1); return p; }
    if (n < 4 && t > G.next - 0.35) return rest(n + 1, G.next - 0.35);
    const p = loose(n), k = this.up(t, q.rel + 0.25, 0.4); if (n === 4 && k > 0) return poseMix(p, castPose(ARCH_POSES.idle), this.up(t, q.rel + 0.7, 0.5)); p.glow = 0.4 * (1 - k); p.lean += k; return p;
  },
  // a tin cup, its middle at (x, y), turned by a
  tin(q, x, y, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), P = (i, j, col) => sixPx(q, x + c * i - s * j, y + s * i + c * j, col);
    for (let j = -3; j <= 3; j += 0.7) for (let i = -2.6; i <= 2.6; i += 0.7) P(i, j, j < -2.3 ? '#1c1820' : i < -1.6 ? '#e2d6d0' : i < 0.2 ? '#b0a4a8' : i < 1.6 ? '#7a6c78' : '#483c4c');
    for (const [i, j] of [[3.5, -1.5], [4.2, -0.6], [4.2, 0.6], [3.5, 1.5]]) P(i, j, '#8a7c88'); P(-1.6, -3, '#ffffff'); P(-0.6, -3.1, '#d8ccc8');
    q.globalAlpha = 1;
  },
  // one that has been hit s ago, from c: up and over, down, a hop, and still
  tinHit(q, c, s, seed, clean) {
    const vx = 40 + 26 * hash2(seed, 1, 77), v0 = clean ? 150 : 112, H = 291 + 3 * hash2(seed, 2, 77) - c.y, T1 = (v0 + Math.sqrt(v0 * v0 + 2 * FN_G * H)) / FN_G, T2 = 0.34;
    let x, y, a; if (s < T1) { x = c.x + vx * s; y = c.y - v0 * s + FN_G * s * s / 2; a = s * 17; }
    else { const b = Math.min(s - T1, T2); x = c.x + vx * T1 + 34 * b; y = c.y + H - 4 * 9 * (b / T2) * (1 - b / T2); a = s - T1 < T2 ? T1 * 17 + b * 9 : Math.PI / 2; }
    this.tin(q, x, y, a);
  },
  // an arrow from a to b, u of the way; stuck once it is there
  shaft(q, a, b, u, stuck, drop = 0) {
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, dx = (b.x - a.x) / L, dy = (b.y - a.y) / L, x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u);
    for (let k = 0; k < 13; k++) sixPx(q, x - dx * k, y - dy * k, k < 2 ? '#dfe6ea' : k > 9 ? '#7fd06a' : '#8a6238');
    if (!stuck) for (let k = 13; k < Math.min(L * u, 60); k++) sixPx(q, x - dx * k, y - dy * k, '#d8f8c0', 0.5 - k * 0.008); q.globalAlpha = 1;
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.archer ? this.P.archer.x : 200, keys = [], K = (at, x, y, z) => { if (at < 1e6) keys.push([at, { x, y, z }]); };
    K(T.shot - 1.6, 330, 226, 1.4); K(T.shot + 0.25, 356, 236, 1.62); K(T.hat - 0.4, 356, 240, 1.66); K(T.hat + 0.7, 388, 238, 2.4);
    const iF = this.li('four'); K(this.E[iF] - 0.1, 388, 238, 2.35); K(this.E[iF] + 1.0, 356, 240, 1.95);
    const iP = this.li('post'); if (iP >= 0) { K(this.S[iP] + 0.2, 356, 240, 1.95); K(this.S[iP] + 1.1, 400, 236, 2.8); K(this.E[iP] - 0.1, 400, 236, 2.8); K(this.E[iP] + 0.8, 350, 240, 1.95); }
    const iB = this.li('bet'); if (iB >= 0) { K(this.S[iB] - 0.2, 356, 240, 1.95); K(this.S[iB] + 0.8, 384, 238, 2.3); K(this.E[iB], 384, 238, 2.3); K(this.E[iB] + 0.9, 360, 240, 1.95); }
    K(T.choice - 0.95, 356, 240, 1.95); K(T.choice + 0.3, 362, 182, 1.5);
    if (this.go === 'fight') {
      const spread = this.word('hat', 'spread');
      K(T.b, 362, 182, 1.5); K(this.St('rule'), 353, 242, 1.86);
      K(this.St('rule') + 1.2, 364, 243, 1.96);
      // Make room behind Simon before Celestia takes her step back.
      K(spread - 1.3, 364, 243, 1.96);
      K(spread + 0.4, 328, 241, 1.84); K(T.down + 1, 326, 241, 1.84);
    }
    if (this.go === 'walk') { K(T.b, 362, 182, 1.5); K(T.go + 0.8, 362, 242, 1.8); K(T.bang - 0.6, 452, 243, 1.9); K(T.bang + 0.12, 454, 245, 2.02); K(T.go2, 454, 243, 1.9); K(T.go2 + 2, 462, 238, 1.65); }
    if (this.go === 'cups') {
      K(T.b, 362, 182, 1.5); K(T.step + 0.6, 372, 242, 1.9); K(T.step + 4, 410, 241, 1.95); K(T.game - 1.0, 412, 241, 1.95); K(T.game + 0.2, 492, 244, 1.7);
      const G = this.game, q = G && G.shots[4]; if (G && G.n === 4) { const a = G.shots[3].end + 0.6; K(a, 492, 244, 1.7); K(a + 0.7, 478, 232, 1.62); }
      if (T.said) { K(T.said, G.n === 4 ? 478 : 492, G.n === 4 ? 232 : 244, G.n === 4 ? 1.62 : 1.7); K(T.said + 1.2, 414, 240, 2.05); }
    }
    keys.sort((a, b) => a[0] - b[0]);
    const F0 = { x: lead + 110, y: 214, z: 1.3 }; keys[0][1] = t < keys[0][0] ? F0 : keys[0][1];
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    if (i === 0) { const k = t < keys[0][0] ? 0 : smooth((t - keys[0][0]) / Math.max(0.01, keys[1][0] - keys[0][0])), b = keys[1][1]; return { x: lerp(F0.x, b.x, k), y: lerp(F0.y, b.y, k), z: lerp(F0.z, b.z, k) }; }
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  song() { return this.go === 'fight' && this.clock() > this.T.down && SONGS['boss-sixshot'] ? 'boss-sixshot' : 'event'; },

  // ---------------------------------------------------------------- his shots
  add(k, o) { this.fx.push(Object.assign({ k, seed: this.fx.length * 7 + 3, t0: this.t }, o)); },
  // one round from the pistol as he holds it now, into c
  fire(c, big) {
    const p = this.seats.sixshot.p || this.himPose(this.t), m = this.himPt(sixMuzzle(p)), ang = Math.atan2(c.y - m.y, c.x - m.x);
    this.add('sixFlash', { x: m.x, y: m.y, ang, w: 1, life: 0.2 }); this.add('sixRoll', { x: m.x, y: m.y, ang, w: 0.8, life: 1.1 }); this.add('sixTrace', { x0: m.x, y0: m.y, x1: c.x, y1: c.y, w: 1.3, fly: 0.05, life: 0.4 }); this.add('sixHit', { x: c.x, y: c.y, dx: c.x - m.x, dy: c.y - m.y, w: 1, life: 0.34 });
    this.lit = { x: m.x, y: m.y, t: this.t }; this.kick = this.t; Sfx.play('sixShot');
  },
  once(id, at) { const t = this.t, k = 'o' + id; if (t >= at && !this.cues[k]) { this.cues[k] = true; return t < at + 0.4; } return false; },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.go === 'cups' && !T.said && t >= T.game) this.phase = 'cups';
    if (this.phase === 'cups') this.step();
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.cue('cloth', T.hat + 0.1, 'sixCloth'); this.cue('click', T.hat + 0.46, 'sixClick'); this.cue('spin', T.shot - 0.3, 'sixCloth');
    if (this.go === 'fight') { this.cue('hat', T.down + 0.5, 'sixHat'); this.cue('draw', this.word('hat','spread') + 0.85, 'rvSwish'); }
    if (this.go === 'cups') this.cue('cup', T.cup, 'sixTink');
    if (this.go) this.cue('fade', this.out, 'whoosh');
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    if (this.kick && t - this.kick < 0.2) c.x += Math.sin((t - this.kick) * 80) * 1.6 * (1 - (t - this.kick) / 0.2);
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('steppe');
    const sp = {};
    for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    if (this.once('shot', T.shot)) this.fire({ x: FNP.first[0], y: FNP.first[1] - 4 });
    if (this.go === 'walk' && this.once('bang', T.bang)) { const H = this.P.hero; this.flask = { x: H.x - 6, y: H.y - 19, t }; this.fire(this.flask); Sfx.play('sixGlassHit', 0.02); Sfx.play('sixGlassSmall', 0.06); }
    const lit = this.lit && t - this.lit.t < 0.12 ? [{ x: this.lit.x, y: this.lit.y, r: 90, col: [255, 210, 140], a: 0.7 * (1 - (t - this.lit.t) / 0.12) }] : [];
    const g = Lens.begin();
    Stage.draw(g); Light.build(App.wall, lit); Light.apply(g);
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    Lens.chunky(q => this.drawFence(q, t));
    for (const s of all) { if (s.k === 'sixshot') continue; const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    const one = s => { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); };
    for (const s of all) if (s.k === 'sixshot') one(s);
    Lens.chunky(q => this.drawHis(q, t));
    for (const s of all) if (s.k !== 'sixshot') one(s);
    Lens.chunky(q => this.drawFx(q, t));
    this.drawReaction(this.stageReaction(t, all));
    Stage.drawFront(g);
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  // the fence, the row of posts past it, and the cups on them
  drawFence(q, t) {
    const [x, y] = FNP.post, st = sixFenceArt(), R = gunRow();
    q.globalAlpha = 0.4; q.fillStyle = '#05060c'; for (const [dx, w] of [[0, 7], [-24, 5], [62, 6], [104, 5]].concat(FNP.cups.slice(1).map(c => [c[0] - x, 5]))) { q.fillRect(x + dx - w, y, w * 2, 1); q.fillRect(x + dx - w + 2, y + 1, w * 2 - 4, 1); } q.globalAlpha = 1;
    q.drawImage(R.c, 0, 0, R.w, R.h, x + R.ox, y + R.oy, R.w, R.h);
    q.save(); q.translate(x, y); q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
    gunNotches(q, x, y, this.past ? { won: this.past.won || 0, lost: this.past.lost || 0 } : { won: 0, lost: 0 });
    const T = this.T, F = { x: FNP.first[0], y: FNP.first[1] - 4 };
    if (t < T.shot) this.tin(q, F.x, F.y); else this.tinHit(q, F, t - T.shot, 1, true);
    const G = this.game;
    for (let i = 0; i < 4; i++) { const c = this.cupAt(i), s = G && G.shots[i]; if (s && s.hit && t >= s.land) this.tinHit(q, c, t - s.land, i + 2, s.clean); else this.tin(q, c.x, c.y); }
  },
  // what is in his hand: his own cup, once he has it out
  drawHis(q, t) {
    const T = this.T, S = this.seats.sixshot, p = S && S.p, thrown = this.game && this.game.shots[4]; if (!p || this.go !== 'cups' || t < T.cup || (thrown && t - thrown.a >= 0.14)) return;
    const G = sixRig(p), h = this.himPt(G.handL); this.tin(q, h.x - 1, h.y - 2, p.tip < -9 && p.lHy < -27 ? -0.9 : 0);
  },
  drawFx(q, t) {
    for (const e of this.fx) { const dt = t - e.t0; if (dt < 0 || dt >= e.life) continue; FX_KINDS[e.k](q, e, dt / e.life, dt, t); q.globalAlpha = 1; }
    // the bottle on his belt, until it isn't
    if (this.go === 'walk') {
      const H = this.P.hero, B = this.flask;
      if (!B) { const x = Math.round(H.x - 6), y = Math.round(H.y - 19); for (const [i, j, w, h, c] of [[-2, -2, 5, 6, '#2a1c20'], [-1, -4, 3, 2, '#6a4a2a'], [-1, -1, 3, 4, '#d04a56'], [-1, -1, 1, 3, '#ffb4a8']]) { q.fillStyle = c; q.fillRect(x + i, y + j, w, h); } }
      else { const s = t - B.t; if (s < 1.6) for (let i = 0; i < 54; i++) { const g = i % 2, a = hash2(i, 1, 5) * TAU, v = 24 + 96 * hash2(i, 2, 5), x = B.x + (Math.cos(a) * v + 26) * Math.min(s, 0.5), yy = B.y + Math.sin(a) * v * 0.6 * s - 40 * s + 170 * s * s; sixPx(q, x, Math.min(yy, H.y + 2 + 3 * hash2(i, 3, 5)), g ? (i % 4 === 1 ? '#ffffff' : '#a8c0cc') : i % 4 ? '#c83a4a' : '#ff9a94', s < 1 ? 1 : 1 - (s - 1) / 0.6, g ? 1 : 2, i % 4 ? 1 : 2); } q.globalAlpha = 1; }
    }
    const G = this.game; if (!G) return;
    G.shots.forEach((s, i) => {
      // the thrown one, until it is hit or comes down
      if (i === 4) {
        const u = t - s.a, hitAt = s.hit ? s.land : Infinity;
        if (u >= 0.14 && t < hitAt) { const P = this.flyAt(u); if (P.y < 290) this.tin(q, P.x, P.y, u * 9); else this.tin(q, P.x, 291, Math.PI / 2); }
        else if (t >= hitAt) this.tinHit(q, s.to, t - hitAt, 9, s.clean);
      }
      if (s.rel) {
        const u = (t - s.rel) / s.fly;
        if (u < 1) this.shaft(q, s.from, s.to, clamp(u, 0, 1));
        else if (s.hit) { const b = t - s.land; if (b < 0.5) { const d = { x: s.to.x + (s.to.x - s.from.x), y: s.to.y + (s.to.y - s.from.y) }; this.shaft(q, s.to, d, b * 1.6); } if (b < 0.34) FX_KINDS.sixHit(q, { x: s.to.x, y: s.to.y, dx: 1, dy: -0.3, w: s.clean ? 1.35 : 0.9, seed: i + 4 }, b / 0.34, b, t); }
        else if (s.d < 0 && i < 4) { this.shaft(q, s.from, s.to, 1, true); const b = t - s.land; if (b < 0.4) FX_KINDS.sixPuff(q, { x: s.to.x, y: s.to.y, vx: 8, vy: -14, r: 2.6, seed: i }, b / 0.4, b, t); }
        else { const b = (t - s.land) * 1.4; if (b < 1) this.shaft(q, s.to, { x: s.to.x + (s.to.x - s.from.x), y: s.to.y + (s.to.y - s.from.y) * 0.4 }, b); }
      }
    });
    q.globalAlpha = 1;
  },

  // ---------------------------------------------------------------- over the picture
  drawUI(t) {
    Crossroads.drawUI.call(this, t);
    const G = this.game; if (!G || !(this.phase === 'cups' || this.T.said)) return;
    const g = UI.g, a = this.up(t, this.T.game, 0.35) * (this.T.said ? 1 - this.up(t, this.T.said + 0.2, 0.4) : 1); if (a <= 0.01) return;
    g.save(); g.globalAlpha = a;
    // five cups across the top: one she has hit is lit, one missed is crossed out
    const x0 = AW / 2 - 78, y0 = XR.BAR + 12; r2Slab(g, x0 - 16, y0 - 6, 188, 30, { lean: 8 });
    for (let i = 0; i < 5; i++) {
      const s = G.shots[i], x = x0 + i * 22, on = s && s.hit && t >= s.land, no = s && !s.hit && s.rel && t >= s.land, now = !s && i === G.n && this.phase === 'cups';
      for (const [bx, by, w, h, c] of [[0, 0, 12, 14, on ? '#7a5010' : '#0c0a0c'], [1, 1, 10, 12, on ? '#ffce6a' : no ? '#3a2a2a' : '#4a4a56'], [1, 1, 10, 2, on ? '#fff6d0' : no ? '#4a3434' : '#7a7a8a'], [12, 4, 3, 1, on ? '#dca83c' : '#4a4a56'], [14, 4, 1, 6, on ? '#dca83c' : '#4a4a56'], [12, 9, 3, 1, on ? '#dca83c' : '#4a4a56']]) uiBox(x + bx, y0 + 2 + by, w, h, c);
      if (no) for (let k = 0; k < 12; k++) { uiBox(x + k, y0 + 3 + k, 2, 1, '#ff6a4a'); uiBox(x + 11 - k, y0 + 3 + k, 2, 1, '#ff6a4a'); }
      if (now && Math.floor(t * 3) % 2) uiBox(x, y0 + 19, 12, 1, HY.gold);
    }
    const hit = G.shots.filter(s => s.hit && t >= s.land).length; uiText(`${hit} hit`, x0 + 116, y0 + 13, { color: hit >= CUP.need ? HY.gold : CREAM });
    // what he calls out, without looking
    const q = G.shots.filter(s => s.land && t >= s.land + 0.15).pop();
    if (q) { const b = this.ev(t, q.land + 0.15, q.land + 1.25, 0.12, 0.2); if (b > 0.01) { const P = this.toUI(FNP.seat[0] - 6, 222); g.globalAlpha = a * b; uiText(q.say, P.x, P.y - 4 * b, { color: CREAM, edge: 'line', align: 'center' }); g.globalAlpha = a; } }
    if (this.phase === 'cups') this.drawBar(t);
    g.restore();
  },
  // her bar (js/plus/archer.js's, in her green): the fill runs to the notch; let go there
  drawBar(t) {
    const G = this.game, q = G.shots[G.n], W = this.win(), D = q ? q.D : FN_DRAW[G.n], A = 44, P = this.toUI(FNP.shoot[0] + 18, 313), cx = Math.round(P.x), by = Math.round(P.y), x0 = cx - A, X = f => Math.round(x0 + f * 2 * A), fe = d => this.fill(D + d, D);
    const fade = q && q.rel ? 1 - clamp((t - q.rel - 0.5) / 0.25, 0, 1) : 1; if (fade <= 0) return;
    const g = UI.g; g.save(); g.globalAlpha *= fade;
    uiBox(x0 - 4, by - 6, 2 * A + 9, 13, '#0a0607'); uiBox(x0 - 3, by - 5, 2 * A + 7, 11, '#0e1a0a'); uiBox(x0 - 3, by - 5, 2 * A + 7, 1, '#22381a');
    const gL = X(fe(-W.good)), gR = X(fe(W.late)), cL = X(fe(-W.clean)), cR = X(fe(W.clean));
    uiBox(gR + 1, by - 3, X(1) - gR, 7, '#3a1014'); uiBox(gL, by - 3, gR - gL + 1, 7, '#2e4a22'); uiBox(cL, by - 4, cR - cL + 1, 9, '#2c5a1c'); uiBox(cL, by - 3, cR - cL + 1, 7, '#4e9a30');
    const f = q ? this.fill((q.rel || t) - q.a, D) : 0, fx = X(f), bad = q && q.rel && !q.hit;
    if (fx > x0) { uiBox(x0, by - 2, fx - x0, 5, bad ? '#c02a30' : '#8ada62'); uiBox(x0, by - 2, fx - x0, 1, '#ffffff'); uiBox(fx - 1, by - 3, 2, 7, bad ? '#ffd0c0' : '#d8f8c0'); }
    const nx = X(FN_NOTCH); uiBox(nx, by - 5, 1, 11, '#fff4dc'); uiBox(nx - 1, by - 9, 3, 2, '#fff4dc'); uiBox(nx, by - 7, 1, 2, '#fff4dc'); uiBox(nx - 1, by + 8, 3, 2, '#fff4dc'); uiBox(nx, by + 6, 1, 2, '#fff4dc');
    if (q && q.rel) { const c = q.clean ? '#ffd27a' : q.hit ? '#f4ecdc' : '#e8503a', s = t - q.rel; uiBox(fx - 1, by - 8, 3, 1, c); uiBox(fx - 1, by + 8, 3, 1, c); if (q.clean && s < 0.2) { const r = Math.round(8 + s * 60); uiBox(fx - 2, by - 6, 5, 13, '#fff4c8'); uiBox(fx - r, by - 1, 2 * r + 1, 1, '#ffd27a'); } }
    const lbl = keyLabel('act'), kw = Math.max(15, uiTextW(lbl, { font: 'M', n: 1 }) + 8), kx = X(1) + 8, dn = q && !q.rel ? 1 : 0;
    uiBox(kx - 1, by - 9, kw + 2, 17, '#0a0607'); uiBox(kx, by - 8 + dn, kw, 15 - dn, dn ? '#d8f8c0' : '#f4ecdc'); uiBox(kx, by + 5, kw, 2, '#4e9a30'); if (!dn) uiBox(kx, by - 8, kw, 1, '#fffaf0');
    uiText(lbl, kx + kw / 2, by + 3 + dn, { font: 'M', n: 1, color: '#1a1018', align: 'center' });
    const word = !q ? (G.n === 4 ? 'Hold to draw, and he throws it' : 'Hold to draw, let go at the mark') : q.rel ? (q.hit ? (q.clean ? 'CLEAN!' : 'HIT') : q.over ? 'TOO LONG' : 'TOO SOON') : '';
    if (word) uiText(word, cx, by - 14, { color: !q ? CREAM : q.hit ? HY.gold : '#ff8a7a', edge: 'line', align: 'center' });
    g.restore();
  },
  drawChoice() {
    const C = this.CHOICES, k = uiEase(App.wall - this.chooseT, 0.3), g = UI.g;
    this.rowsXY().forEach((r, i) => {
      const c = C[i], on = i === this.sel, dx = Math.round((1 - uiEase(App.wall - this.chooseT - i * 0.07, 0.25)) * 80);
      g.save(); g.globalAlpha = k * (c.dim ? 0.6 : 1);
      if (on && !c.dim) r2Blade(g, r.x + dx - 2, r.y - 1, r.w + 4, r.h + 2, App.wall - this.chooseT, { lean: 10, tip: 10 }); else r2Slab(g, r.x + dx, r.y, r.w, r.h, { lean: 10 });
      uiText(c.label, r.x + dx + 22, r.y + 14, { color: on && !c.dim ? HOT[0] : CREAM, font: 'M' }); uiText(c.sub, r.x + dx + 22, r.y + 27, { color: on && !c.dim ? HY.gold : HY.dim });
      g.restore();
    });
  },

  // ---------------------------------------------------------------- keys and the mouse
  keysNow() { return this.phase === 'cups' ? [[keyLabel('act'), 'hold to draw, let go to shoot']] : null; },
  key(code) {
    if (this.phase === 'cups') { if (ACT_KEYS.has(code)) this.draw1(); return true; }
    if (DODGE_KEYS.has(code) && this.phase === 'branch' && this.go === 'cups' && !this.T.said) { Sfx.play('uiBack'); this.t0 = App.wall - this.T.game; return true; }          // (skipping goes to the cups, not past them)
    if (this.phase === 'branch' && this.go === 'cups' && !this.T.said && ACT_KEYS.has(code)) return this.readAhead(this.clock(), this.T.game);
    return Crossroads.key.call(this, code);
  },
  pick(i) { if (App.wall - this.chooseT < 0.35) return; if (this.CHOICES[i].dim) { Sfx.play('deny'); return; } Crossroads.pick.call(this, i); },
  click(x, y, button) { if (this.phase === 'cups') { if (button !== 2) this.draw1(); return; } Crossroads.click.call(this, x, y, button); },
});
// (worked out each time it is asked for, so the gold he has is the gold he has now)
Object.defineProperty(Fence, 'CHOICES', { configurable: true, get() {
  const s = Run.s, poor = !s || s.gold < CUP.bet;
  return [
    { label: 'Take his bet', sub: 'This will be a hard fight, but you keep going whether you win or lose', go: 'fight' },
    { label: 'Shoot the cups instead', sub: poor ? `You need ${CUP.bet} gold to bet` : `Bet ${CUP.bet} gold. Hit 4 of the 5 cups to win ${CUP.win}, or all 5 to win ${CUP.all}`, go: 'cups', dim: poor },
    { label: 'Keep walking', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ];
} });
// what the post says, for whoever reads it
function gunTally() { const P = Fence.past || gunPast() || {}, w = P.won || 0, l = P.lost || 0; return w > l ? "We're still ahead." : l > w ? "You're still ahead." : "So it's even."; }
// the key (or the mouse) coming up: she lets go
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('keyup', e => { if (Fence.phase === 'cups' && !gameWindowOpen() && ACT_KEYS.has(e.code)) Fence.letGo(); });
  window.addEventListener('mouseup', e => { if (Fence.phase === 'cups' && !gameWindowOpen() && e.button === 0) Fence.letGo(); });
}
// the posts past the end of his fence, one for each cup (the first stands on the fence's own last post)
function gunRow() {
  if (SIX_PROPS.row) return SIX_PROPS.row;
  castRamps(SIX); const R = SIX.R, st = {}, X = FNP.cups.slice(1).map(c => [c[0] - FNP.post[0], c[2]]);
  prBegin(120, -50, 214, 10);
  X.forEach(([x, h], i) => {
    const w = 2, l = [1.5, -1, 0.5][i];
    prPart(); prPoly([{ x: x - w, y: 0 }, { x: x + w, y: 0 }, { x: x + w + l, y: -h }, { x: x - w + l, y: -h }], R.rail, 0.7); prStrokes(R.rail, Math.PI / 2, { len: 11, wid: 1, seed: 20 + i, clump: 0.3 }); prLine({ x: x - w + l, y: -h }, { x: x - w, y: -1 }, R.rail.h, true);
    for (let j = 0; j < 4; j++) { const d = (j - 1.5) * 1.9; prPart(); prNoRim(); prCap({ x: x + d, y: 1 }, { x: x + d * 1.7, y: -2 - 3 * hash2(j, i, 913) }, 0.6, 0.5, R.rail); }
  });
  sprKeep(st, true, null, '#e8c8b8');
  return (SIX_PROPS.row = st);
}
