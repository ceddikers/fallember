'use strict';
// LIGHTS OUT (plan 49, step 5; 2026-12-13): how the Saint is met, in the Ember Hills. Built on the Painter's scene
// (js/scene-painter.js), as the Shrouded Man's is (js/scene-clearnight.js). What each way through it gives: js/quietnight.js.
//
//   - the party walks in through the hills, yawning. The braziers go out, one after another, and the red goes out of everything;
//   - there are people asleep along the road, each with a blanket over them, and the things that would have eaten them asleep next
//     to them. Overhead there's a full moon where the hole in the sky was;
//   - the moon empties to a thin crescent, and somebody is sitting in it. It comes down to them like a swing. She has put everyone
//     to sleep because they looked tired, and it hasn't crossed her mind to wake anybody up;
//   - WAKE EVERYONE UP: she goes up out of the picture and takes the light with her. The fight opens in the dark (ARRIVE.saint).
//   - SIT DOWN FOR A MINUTE: she swings, slower each time, and they drop off one by one. The hero has to stay awake: a press each
//     time the moon goes by the middle, three times out of four, with his own eyelids closing over the picture.
//   - KEEP WALKING: past her, quietly.
//   - met before: what she says goes by how it ended the last time.
const LO_SEAT = { x: 462, y: 270, up: 3, sky: [420, 84], r: 42 };
const LOUT = {
  stop: { archer: [312, 284], duelist: [288, 296], hero: [264, 285], mage: [238, 297], healer: [214, 286] },
  fires: [0, 2, 1, 3],          // (the order the braziers go out: HILLS_BRAZIERS)
  // who is asleep: a man with a jackal for a pillow first
  folk: [{ k: 'man', x: 392, y: 304, d: 1, s: 1 }, { k: 'jackal', x: 364, y: 302, d: 1 }, { k: 'whelp', x: 560, y: 300, d: -1 }, { k: 'man', x: 520, y: 322, d: -1, s: 2 }, { k: 'man', x: 378, y: 252, d: -1, s: 5 }, { k: 'man', x: 566, y: 256, d: 1, s: 3 }, { k: 'man', x: 170, y: 326, d: 1, s: 4, more: true }, { k: 'man', x: 300, y: 340, d: 1, s: 0, more: true }, { k: 'man', x: 596, y: 330, d: 1, s: 6, more: true }],
};
const LO_ORDER = ['archer', 'duelist', 'hero', 'mage', 'healer'];
const LO_GAPS = [1.45, 1.6, 1.8, 2.05];          // (seconds from one pass of the moon to the next: she rocks slower and slower)
const loPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.saintMet) || null;
if (typeof SAI_POSES !== 'undefined') {
  const P = SAI_POSES, A = (b, o) => Object.assign({}, b, o);
  P.loSit = A(P.arD, { drop: 8, ff: 21, ffy: 5, fb: 12, fby: 13, lean: -5, tip: 12, lHx: 12, lHy: -38, la: 40, jy: 0 });
  P.loTalk = A(P.loSit, { tip: 18, lHx: 17, lHy: -42, la: 8, ls: -1 });          // a palm turned up, at the ones on the ground
  P.loHush = A(P.loSit, { tip: 16, lHx: 8, lHy: -57, la: -70, lf: 0.6 });          // a finger up by her mouth
}

const LightsOut = Object.create(Painter, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ saint: 'THE SAINT' }),
  FIRST: [
    { id: 'yawn', who: 'mage', mood: 'worried', text: 'Sorry, I keep yawning. Is anyone else really tired?' },
    { id: 'catch', who: 'duelist', mood: 'bored', friends: { mage: 'duck' }, cueWord: "please", text: "Sophie, please. Every time you do that I... Oh, there I go." },
    { id: 'fires', who: 'archer', or: 'duelist', mood: 'surprised', friends: { duelist: 'look' }, text: "Hey. Who's putting the fires out?" },
    { id: 'man', who: 'healer', or: 'mage', mood: 'worried', text: "There's somebody over there. I think he's asleep." },
    { id: 'pillow', who: 'duelist', mood: 'surprised', friends: { archer: 'tilt' }, cueWord: "jackal", text: 'On a jackal?' },
    { id: 'hole', who: 'hero', mood: 'surprised', friends: { mage: 'recoil', healer: 'look' }, cueWord: "gone", text: "The wound's gone." },
    { id: 'awake', who: 'saint', text: "It's behind me. It was keeping everyone awake." },
    { id: 'long', who: 'healer', or: 'mage', mood: 'worried', text: 'How long have they been asleep?' },
    { id: 'spring', who: 'saint', text: 'Him? Since the spring. He was so tired.' },
    { id: 'look', who: 'mage', mood: 'worried', text: 'But somebody must be looking for him!' },
    { id: 'room', who: 'saint', friends: { mage: 'bow' }, cueWord: "tired", text: "Then they'll be tired too. Sit down, there's room for all of you." },
  ],
  AGAIN: {
    won: [
      { id: 'yawn', who: 'mage', mood: 'surprised', text: "I'm yawning again. It's her, isn't it?" },
      { id: 'fires', who: 'archer', or: 'duelist', mood: 'neutral', text: 'Yeah. There go the fires.' },
      { id: 'man', who: 'healer', or: 'mage', mood: 'smile', text: "At least there's nobody on the ground this time." },
      { id: 'awake', who: 'saint', text: 'I slept. Nine hours, after you left.' },
      { id: 'long', who: 'hero', mood: 'half', text: 'Nine hours is good.' },
      { id: 'spring', who: 'saint', text: "I'd never done it before. I've been trying to do it again ever since." },
      { id: 'look', who: 'duelist', or: 'mage', mood: 'surprised', text: 'So you want us to fight you until you need a nap?' },
      { id: 'room', who: 'saint', text: 'Yes, please.' },
    ],
    lost: [
      { id: 'yawn', who: 'mage', mood: 'worried', text: "I'm yawning again. Nobody sit down." },
      { id: 'fires', who: 'archer', or: 'duelist', mood: 'neutral', text: 'There go the fires.' },
      { id: 'man', who: 'healer', or: 'mage', mood: 'worried', text: "There's more of them than last time." },
      { id: 'pillow', who: 'duelist', mood: 'bored', text: "I had that jackal on my legs all night. None of you thought to move him?" },
      { id: 'awake', who: 'saint', text: "You got up so early. I wasn't finished." },
      { id: 'long', who: 'hero', mood: 'determined', text: "We've got somewhere to be." },
      { id: 'room', who: 'saint', text: "It'll still be there in the morning. Sit down." },
    ],
    past: [
      { id: 'yawn', who: 'mage', mood: 'surprised', text: "I'm yawning again. It's her, isn't it?" },
      { id: 'fires', who: 'archer', or: 'duelist', mood: 'neutral', text: 'Yeah. There go the fires.' },
      { id: 'man', who: 'healer', or: 'mage', mood: 'worried', text: "That man's still here. He hasn't even moved." },
      { id: 'awake', who: 'saint', text: 'He turned over once. I was so proud of him.' },
      { id: 'look', who: 'mage', mood: 'worried', text: 'We really should wake him up.' },
      { id: 'room', who: 'saint', text: "Let him rest. There's still room for you." },
    ],
  },
  FIGHT: [
    { id: 'go', who: 'hero', mood: 'determined', text: () => ((loPast() || {}).how === 'won' ? "All right. Let's get you to sleep." : "We're going to wake them up."), pre: 0.3 },
    { id: 'shout', who: 'saint', text: () => ((loPast() || {}).how === 'won' ? "Thank you. I won't go easy on you." : "Please don't shout.") },
    { id: 'bad', who: 'duelist', mood: 'sad', friends: { healer: 'nod' }, cueWord: "bad", text: 'I feel bad about this one already.' },
    { id: 'stay', who: 'healer', or: 'mage', mood: 'stern', text: 'Nobody lie down, whatever she says.' },
  ],
  REST: [
    { id: 'go', who: 'hero', mood: 'half', text: 'One minute. Then we keep going.', pre: 0.3 },
    { id: 'shut', who: 'saint', friends: { healer: 'bow' }, text: "Shut your eyes. I'll watch the road." },
  ],
  HELD: [
    { id: 'up', who: 'hero', mood: 'determined', text: "Okay, that's a minute. Everybody up.", pre: 0.5 },
    { id: 'rest', who: 'mage', mood: 'flustered', text: "I wasn't asleep. I heard somebody say my name." },
    { id: 'gift', who: 'saint', text: "Then take a blanket with you. It's cold further up." },
  ],
  SLEPT: [
    { id: 'up', who: 'healer', or: 'mage', mood: 'surprised', text: "Get up! Everybody get up, we've been here for hours!", pre: 2.6 },
    { id: 'watch', who: 'archer', or: 'duelist', mood: 'angry', text: 'Who was supposed to stay awake?' },
    { id: 'me', who: 'hero', mood: 'embarrassed', text: "Me. I was going to wake you up and ask if I could lean on you for a minute." },
    { id: 'gift', who: 'saint', text: "You all looked so happy. I didn't want to say anything." },
  ],
  BACK: [
    { id: 'go', who: 'hero', mood: 'neutral', text: "We can't stop here. Sorry.", pre: 0.3 },
    { id: 'wait', who: 'saint', text: "Wait, where are you going? It's bedtime." },
    { id: 'come', who: 'mage', mood: 'flustered', friends: { archer: 'look' }, text: "It's not bedtime! We haven't even had dinner!" },
    { id: 'nap', who: 'saint', text: 'Then call it a nap.' },
    { id: 'no', who: 'hero', mood: 'determined', text: 'No naps! Keep walking!' },
    { id: 'grump', who: 'saint', text: "You're all going to be so grumpy later." },
  ],
  get CHOICES() {
    const w = this.past && this.past.how === 'won';
    return [
      { label: w ? 'Help her get to sleep' : 'Wake everyone up', sub: 'A hard fight. The run goes on after a win or a loss', go: 'fight' },
      { label: 'Sit down for a minute', sub: 'Stay awake to win a prize. Fall asleep, and the enemies go first in your next fight', go: 'rest' },
      { label: 'Keep walking', sub: 'Nothing gained, nothing lost', go: 'back' },
    ];
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = LO_ORDER.filter(k => here.includes(k)).concat('saint');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.seats = {}; this.P = {}; this.bowl = null; this.heroDrawn = false; this.strokes = []; this.game = null; this.fx = []; this.got = []; this.gotT = []; this.doneAt = 0; this.humAt = -9; this.nap = null;
    this.seed = s.seed || 1;
    const past = this.past = this.pastFix !== undefined ? this.pastFix : loPast(), how = past && past.how;
    this.folk = LOUT.folk.filter(f => how !== 'won' && (!f.more || how === 'lost'));          // (once she has been beaten, everyone is up and gone home)
    this.LINES = this.cast(past ? this.AGAIN[how === 'won' || how === 'lost' ? how : 'past'] : this.FIRST);
    this.plan(); this.phase = 'intro'; this.t0 = App.wall;
    if (typeof saiMoonSoon === 'function') saiMoonSoon(LO_SEAT.r, 1, 1.1);
  },
  cast(L) { return Painter.cast.call(this, L.map(l => (typeof l.text === 'function' ? Object.assign({}, l, { text: l.text() }) : l))); },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}, I = id => this.li(id);
    T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.out = []; T.up = T.wane = T.rise = T.arm = T.sit = T.wake = T.gift = T.leave = Infinity; T.p = [];
    const fires = t => { T.out = [0, 0.75, 1.45, 2.1].map(u => t + u); };
    this.wait = (i, t) => {
      if (i === 0) t = 2.4;          // (whoever is there to say the first of them)
      if (!T.out.length && (i === I('man') || i === I('hole') || i === I('awake'))) { fires(t + 0.3); t = T.out[3] + 0.2; }          // (nobody has mentioned the fires in a small party: they go out all the same)
      if (i === I('catch')) { fires(t + 1.1); return t; }
      if (i === I('fires')) { if (!T.out.length) { fires(t + 0.3); return T.out[2] + 0.4; } return Math.max(t, T.out[1] + 0.5); }
      if (i === I('man')) return Math.max(t + 0.9, T.out[3] + 0.8);
      if (i === I('hole')) { T.up = t + 0.1; return T.up + 1.9; }
      if (i === I('awake')) { if (T.up > 1e6) { T.up = t + 0.1; t = T.up + 1.6; } T.wane = t + 0.1; return T.wane + 4.5; }
      return t;
    };
    this.times(0, 0);
    T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = Infinity; this.len = Infinity; this.herKeys();
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t;
    this.LINES = this.LINES.concat(this.cast(go === 'fight' ? this.FIGHT : go === 'rest' ? this.REST : this.BACK)); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'fight' && i === at('bad')) { T.rise = u + 0.1; T.arm = u + 0.5; return u + 1.2; }
      if (go === 'rest' && i === at('shut')) { T.sit = u - 0.4; return u + 1.0; }
      if (go === 'back' && T.leave > 1e6 && (i === at('come') || i === at('nap'))) { T.leave = this.E[i - 1] - 0.5; return u; }
      return u;
    };
    const end = this.times(i0, t);
    if (go === 'fight') { if (T.rise > 1e6) { T.rise = end - 0.6; T.arm = T.rise + 0.4; } this.out = Math.max(end, T.rise + 3.1); this.len = this.out + 0.9; }
    else if (go === 'back') { this.out = Math.max(end, T.leave + 4.6); this.len = this.out + 1.0; }
    else { let u = end + 1.9; T.p = LO_GAPS.map((g, i) => (i ? (u += g) : u)); this.out = this.len = Infinity; }
    this.phase = 'branch'; this.herKeys();
  },
  // stayed awake or not: what happens after it
  settleRest(ok) {
    const t = this.clock(), T = this.T; this.game = { ok, at: t, lid: this.lidAt(t) }; if (Run.s) Run.s.saintUp = ok; this.phase = 'branch'; const i0 = this.LINES.length; this.LINES = this.LINES.concat(this.cast(ok ? this.HELD : this.SLEPT)); const at = id => this.li(id);
    this.wait = (i, u) => { if (i === at('up')) T.wake = ok ? u + 0.3 : u - 0.5; if (i === at('gift')) T.gift = u + 0.9; return u; };
    const end = this.times(i0, t); this.out = end + 0.5; this.len = this.out + 1.0; this.herKeys();
  },

  // ---------------------------------------------------------------- her
  herKeys() {
    const T = this.T, K = [], key = (t, pose, d) => { if (t < 1e6) K.push({ t, pose, in: Math.max(0.01, d) }); }, say = (id, pose) => { const i = this.li(id); if (i >= 0 && this.S[i] < 1e6) { key(this.S[i] - 0.1, 'loSit', 0.01); key(this.S[i] + 0.5, pose, 0.6); key(this.E[i] - 0.2, pose, 0.01); key(this.E[i] + 0.5, 'loSit', 0.7); } };
    key(0, 'loSit', 0.01); say('spring', 'loTalk'); say('room', 'loTalk'); say('shout', 'loHush'); say('wait', 'loTalk'); say('nap', 'loHush'); say('grump', 'loTalk'); say('shut', 'loHush'); say('gift', 'loTalk');
    this.HK = K.sort((a, b) => a.t - b.t);
  },
  // how far she is above her place on the road
  herUp(t) { const T = this.T, d = smooth(clamp((t - T.wane - 1.7) / 3.2, 0, 1)), r = smooth(clamp((t - T.rise) / 2.6, 0, 1)); return lerp(LO_SEAT.y - LO_SEAT.sky[1] - 61, LO_SEAT.up, d) + 260 * r * r + 2 * Math.sin(t * 0.8); },
  // the swing: -1 to 1, 0 as the moon passes the middle (T.p are the passes that are counted)
  swing(t) {
    const P = this.T.p, soft = 0.28 * Math.sin(t * 1.15); if (!P.length) return soft; let ph; const n = P.length;
    if (t < P[0]) ph = (t - P[0]) / LO_GAPS[0]; else if (t >= P[n - 1]) ph = n - 1 + (t - P[n - 1]) / 2.3; else { let i = 0; while (i < n - 2 && t >= P[i + 1]) i++; ph = i + (t - P[i]) / (P[i + 1] - P[i]); }
    const k = smooth(clamp((t - P[0] + 2 * LO_GAPS[0]) / 1.6, 0, 1)) * (1 - 0.7 * smooth(clamp((t - P[n - 1] - 0.4) / 2, 0, 1))); return lerp(soft, Math.sin(Math.PI * ph), k);
  },
  herPose(t) {
    const p = Object.assign({}, poseAt(this.HK, SAI_POSES, 'loSit', t)), q = Math.floor(t * 12) / 12, w = this.swing(t), v = this.swing(t + 0.05) - w; p.T = q; p.jy = this.herUp(t); p.mo = SAI_POSES.loSit.mo - 9 * w; p.lean += 30 * v; p.cl += 1.2 * Math.sin(t * 0.7) - 40 * v; p.tip += 2 * Math.sin(q * 0.5);
    p.ff += 2 * Math.sin(q * 1.2); p.ffy = (p.ffy || 0) + 1.5 * Math.sin(q * 1.2 + 0.5); return p;
  },
  herAlpha(t) { return smooth(clamp((t - this.T.wane - 0.9) / 0.8, 0, 1)); },
  moonAt(t) { const C = this.P.saint, p = this.seats.saint && this.seats.saint.p; return C && p ? { x: C.x - p.mx, y: C.y + p.my - p.jy } : null; },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = LOUT.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'saint') return { x: lerp(LO_SEAT.sky[0] - 4, LO_SEAT.x, smooth(clamp((t - T.wane - 1.7) / 3.2, 0, 1))) + 15 * this.swing(t) * smooth(clamp((t - T.wane - 2) / 2, 0, 1)), y: LO_SEAT.y, dir: -1, gone: 0, on: 0 };
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, w = this.walk(t, T.walk - off, this.pathIn(k), XR.V); if (!this.go || !w.done) return Object.assign(w, { dir: 1 });
    const [x, y] = LOUT.stop[k];
    if (this.go === 'back') { const lag = { archer: 0, duelist: 0.4, hero: 0.8, mage: 1.2, healer: 1.9 }[k]; return Object.assign(this.walk(t, T.leave + lag, [[x, y], [lerp(x, 440, 0.6), lerp(y, 284, 0.8)], [470, 284], [700, 282]], XR.V * 1.35), { dir: 1 }); }
    if (this.go === 'fight') { const go = { archer: [-14, -6], duelist: [34, 6], hero: [36, 0], mage: [4, 4], healer: [0, 0] }[k]; return Object.assign(this.walk(t, T.arm - 0.2 + off, [[x, y], [x + go[0], y + go[1]]], XR.V * 1.1), { dir: 1 }); }
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the acting
  upAt(t, i) { const T = this.T; return this.ev(t, T.up + 0.1 + (i % 3) * 0.14, T.wane + 3.4 + (i % 2) * 0.2, 0.5, 1.2) * 11; },
  // sitting down for a minute: how far down, and how far asleep
  sitAt(t, k) { const T = this.T; return this.up(t, T.sit + { healer: 0, mage: 0.2, duelist: 0.45, archer: 0.8, hero: 1 }[k], 0.7) * (1 - this.up(t, T.wake + { healer: 0, hero: 0, archer: 0.4, duelist: 0.7, mage: 1.0 }[k], 0.5)); },
  napAt(t, k) { const P = this.T.p; if (!P.length) return 0; const at = { mage: P[0] - 0.5, healer: P[1] - 0.6, duelist: P[2] - 0.7, archer: P[3] - 0.9, hero: this.game && !this.game.ok ? this.game.at : 1e9 }[k]; return this.up(t, at, 0.8) * (1 - this.up(t, this.T.wake + { healer: -0.2, hero: 0, archer: 0.3, duelist: 0.5, mage: 0.8 }[k], 0.35)); },
  yawn(t, id) { const i = this.li(id); return i < 0 ? 0 : this.ev(t, this.S[i] - 1.0, this.S[i] - 0.15, 0.4, 0.4); },
  pose(k, t) {
    const T = this.T, C = this.P[k]; if (k === 'saint') return this.herPose(t);
    const nap = this.napAt(t, k), sit = this.sitAt(t, k), slow = nap > 0.5 ? 0.45 : 1, breath = id => (Math.floor((Math.floor(t * 10 * slow) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1), arm = this.go === 'fight' ? this.up(t, T.arm + { duelist: 0, archer: 0.1, healer: 0.25, mage: 0.2 }[k], 0.35) : 0;
    const down = p => { p.drop += 9 * sit + 3 * nap + breath({ duelist: 2, archer: 1, healer: 4, mage: 3 }[k] || 0) * (C.on > 0.1 ? 0 : 1); p.lean += 2 * sit + 4 * nap; p.tip += 2 * sit + 20 * nap - this.upAt(t, { mage: 0, duelist: 1, archer: 2, healer: 3 }[k]); return p; };
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle); if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      const y = this.yawn(t, 'yawn'), hug = Math.max(0.7 * this.ev(t, this.St('man') - 0.2, T.up, 0.4, 0.6), 0.6 * sit); p.tip -= 12 * y; p.lean -= 2 * y; p.fear = 0.8 * hug; p.bx -= 3 * hug; p.by -= 2 * hug; p.br += 14 * hug; return poseMix(down(p), MAGE_POSES.ready, arm);
    }
    if (k === 'duelist') { p = castPose(DUEL_POSES.idle); p.wk = 0; const y = this.yawn(t, 'catch'); p.tip -= 12 * y; p.lean -= 2 * y; p = poseMix(p, Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), arm); }
    else if (k === 'archer') { p = castPose(ARCH_POSES.idle); p = poseMix(p, castPose(ARCH_POSES.ready), arm); const look = this.ev(t, this.St('fires') - 0.5, this.En('fires'), 0.2, 0.4); p.tip -= 4 * look; }
    else { p = castPose(HEAL_POSES.idle); p = poseMix(p, castPose(HEAL_POSES.ready), arm); p.tip += 8 * this.ev(t, this.St('man') - 0.6, this.En('man'), 0.3, 0.4); }
    this.castWalk(p, C.gone, C.on); return down(p);
  },
  heroAt(t) {
    const H = this.HERO, { pz, stn } = GC, T = this.T, C = this.place('hero', t), SIDE_L = { f: 2, s: -8, u: 70 }, KNEE = { f: 9, s: 6, u: 58 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), S = this.heroStride(C.gone, C.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on); const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    const low = this.sitAt(t, 'hero'), nap = this.napAt(t, 'hero'), arm = this.go === 'fight' ? this.up(t, T.arm, 0.4) * (1 - C.on) : 0;
    if (low > 0.01) p = poseMix(p, flat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), KNEE, SIDE_L, 0.3 + 0.25 * nap + (T.p.length ? 0.07 * this.lidAt(t) : 0)), low);
    if (arm) p = poseMix(p, GCH.poses.idle, arm); p.stt += 0.3 * Math.sin(t * TAU / 3.4); p.sth += 2.4 * (1 - arm) * (1 - low); if (C.on < 0.02 && low < 0.02) { p.stOn = 0; p.lunge = arm > 0.4 ? 1 : 0; }
    this.heroDrawn = this.go === 'fight' && t > T.arm + 0.12; return { x: C.x, y: C.y, ang: C.dir < 0 ? Math.PI : 0, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  sprite(kind, t) {
    if (kind === 'saint' && !this.seats.saint) this.seats.saint = { v: { x: 0, y: 0, lift: 0, art: ART.saint, u: { id: 0 } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, W = [372, 214, 1.36], won = this.past && this.past.how === 'won', O = T.out;
    if (O.length) { k(O[0] - 0.6, 0, 0, 0); k(O[0] + 0.3, 300, 244, 1.5); k(O[3] + 0.2, 320, 240, 1.4); }
    const m = this.St('man'); if (m < 1e6) { k(m - 0.9, 320, 240, 1.42); k(m + 0.5, won ? 340 : 366, 266, won ? 1.7 : 2.3); k(T.up, won ? 350 : 370, 268, won ? 1.75 : 2.45); } else k(T.up, 320, 240, 1.42);
    k(T.up + 1.7, 418, 112, 1.5); k(T.wane + 1.6, 418, 100, 1.64); k(T.wane + 2.6, 430, 104, 1.64); k(T.wane + 4.9, 448, 220, 1.9); k(this.En('awake') + 0.2, 448, 221, 1.95); k(this.En('awake') + 1.6, 386, 226, 1.56); k(T.choice - 0.95, 386, 225, 1.56); k(T.choice + 0.3, ...W);
    if (this.go === 'fight') { k(T.b, ...W); k(T.rise - 0.2, 400, 228, 1.6); k(T.rise + 1.8, 410, 190, 1.5); k(T.rise + 3, 380, 214, 1.4); }
    if (this.go === 'rest') { const a = T.p[0]; k(T.b, ...W); k(T.sit + 1.2, 360, 238, 1.62); k(a - 1.2, 366, 238, 1.66); if (!this.game) k(T.p[3] + 1, 380, 236, 1.9); else { const g = this.game.at, u = clamp((g - a + 1.2) / (T.p[3] + 2.2 - a), 0, 1); k(Math.max(g, a), lerp(366, 380, u), 237, lerp(1.66, 1.9, u)); k(Math.max(g, a) + 1.4, 340, 230, 1.6); k(T.gift, 340, 230, 1.6); k(T.gift + 1.2, 372, 229, 1.56); } }
    if (this.go === 'back') { k(T.b, ...W); k(T.leave + 0.8, 380, 236, 1.6); k(T.leave + 4, 470, 236, 1.75); k(T.leave + 7, 480, 234, 1.8); }
    const F = { x: lead + 46, y: 240, z: 1.7 }; if (!K.length || t < K[0][0]) return F; if (O.length) K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { const t = this.clock(), T = this.T; return T.out.length && t > T.out[0] ? null : 'event'; },          // (what she hums is all there is once the fires are out)

  // ---------------------------------------------------------------- the night coming over the hills: a quarter of it with each fire
  night(t) { return this.T.out.reduce((n, o) => n + 0.25 * smooth(clamp((t - o) / 0.9, 0, 1)), 0); },
  lidAt(t) {          // his eyelids: 0 open, 1 shut
    const P = this.T.p, G = this.game, go = (a, d) => smooth(clamp((t - a) / d, 0, 1)); if (!P.length) return 0;
    if (G) return G.ok ? lerp(G.lid, 0, go(G.at, 0.4)) : t < this.T.wake ? lerp(G.lid, 1, go(G.at, 0.8)) : 1 - go(this.T.wake, 0.5);
    let k = 0.16 * go(P[0] - 1.6, 1.2) + 0.16 * this.got.filter(g => g === 0).length; for (const p of P) k += 0.3 * go(p - 0.9, 0.85) - 0.22 * go(p + 0.05, 0.22); return clamp(k, 0, 0.84);
  },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T, W = WINDOWS[Settings.windows] || WINDOWS.normal;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.go === 'rest' && !this.game && t >= T.p[0] - 1.3) this.phase = 'rest';
    if (this.phase === 'rest') { const i = this.got.length; if (i < T.p.length && !this.doneAt && t > T.p[i] + W.late) this.count(0); }
    if (this.phase === 'rest' && this.doneAt && t >= this.doneAt) { this.doneAt = 0; this.settleRest(this.got.filter(g => g === 0).length < 2); }
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.sounds(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus, n = this.night(t);
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('hillsnight'); Stage.use(n >= 1 ? 'hillsnight' : 'hills'); const day = Stage.cache.hills, dk = Stage.cache.hillsnight; Light.amb = [0, 1, 2].map(i => lerp(FIELDS.hills.amb[i], FIELDS.hillsnight.amb[i], n));          // (both painted before either is needed)
    const sp = {}; for (const q of this.kinds) { if (q !== 'hero') this.P[q] = this.place(q, t); sp[q] = this.sprite(q, t); }
    const g = Lens.begin(), out = i => t >= T.out[LOUT.fires.indexOf(i)];
    if (n <= 0 || n >= 1 || !dk || !dk.bg) Stage.draw(g); else Lens.chunky(q => {          // the two pictures of it, one over the other; each fire stops on its own
      const M = Stage.M; q.drawImage(day.bg, -M, -M); q.save(); q.beginPath(); q.rect(-100, -100, 860, 580); HILLS_BRAZIERS.forEach(([x, b, h], i) => { if (out(i)) q.rect(x - 14, b - h - 60, 28, 64); }); q.clip('evenodd'); FIELD_ANIM.hills.back(q, App.wall); q.restore(); q.globalAlpha = n; q.drawImage(dk.bg, -M, -M); q.globalAlpha = 1;
    });
    if (n > 0) Lens.chunky(q => { HILLS_BRAZIERS.forEach(([x, b, h], i) => { const s = t - T.out[LOUT.fires.indexOf(i)]; if (s > 0 && s < 2.6) for (let m = 0; m < 18; m++) { const u = s / 2.6, y = b - h - 4 - 34 * u - m * 1.6, w = 3 * Math.sin(y * 0.16 + s * 2) * Math.min(1, m / 6); q.globalAlpha = (1 - u) * 0.5 * (1 - m / 20); faPx(q, x + w, y, '#9aa0ba'); faPx(q, x + 1 + w, y - 1, '#5a607e'); } }); q.globalAlpha = 1; });          // (smoke off each one)
    const al = this.herAlpha(t), M = this.moonAt(t), full = this.go ? 0 : smooth(clamp((n - 0.3) / 0.5, 0, 1));
    if (full > 0 && t < T.wane + 2) Lens.chunky(q => this.drawMoon(q, t, full));
    const rise = smooth(clamp((t - T.rise - 0.8) / 2, 0, 1)), lights = [];
    if (al > 0 && M) lights.push({ x: M.x, y: M.y + 18, r: 120, col: [255, 226, 180], a: 0.42 * al * (1 - rise) }, { x: M.x, y: Math.max(M.y + 40, 262), r: 80, col: [255, 226, 180], a: 0.3 * al * (1 - rise) }); else if (full > 0) lights.push({ x: LO_SEAT.sky[0], y: LO_SEAT.sky[1], r: 150, col: [255, 236, 206], a: 0.4 * full });
    if (n < 1) HILLS_BRAZIERS.forEach(([x, b, h], i) => { if (!out(i)) lights.push({ x, y: b - h - 6, r: 60, col: [255, 170, 90], a: 0.4 }); });
    Light.build(App.wall, lights); Light.apply(g);
    const all = this.kinds.filter(q => q !== 'saint' || al > 0.01 && this.herUp(t) < 300).map(q => ({ k: q, at: this.P[q], st: sp[q] })).filter(s => s.st && s.st.w).concat(n > 0 ? this.folk.map(f => ({ f, at: f })) : []).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) if (s.k) { const L = Light.at(s.at.x), hi = s.k === 'saint' ? clamp(1 - this.herUp(t) / 120, 0, 1) * al : 1; if (hi > 0) sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * hi); }
    for (const s of all) { if (s.f) { this.drawFolk(g, s.f, t, n); continue; } const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y - (s.k === 'saint' ? this.herUp(t) : 0), { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: s.k === 'saint' ? al : 1 }); }
    Lens.chunky(q => this.drawGift(q, t));
    { const A = FIELD_ANIM[n > 0.5 ? 'hillsnight' : 'hills']; if (n <= 0 || n >= 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; A.glow(g, App.wall); g.restore(); } Lens.chunky(q => A.front(q, App.wall)); g.imageSmoothingEnabled = false; g.drawImage((n > 0.5 ? dk : day).front, -Stage.M, -Stage.M); }
    if (rise > 0) Lens.chunky(q => { q.globalAlpha = rise * (0.58 + 0.39 * smooth(clamp((t - this.out + 0.7) / 0.9, 0, 1))); q.fillStyle = '#05040e'; q.fillRect(-100, -100, 860, 580); q.globalAlpha = 1; });
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); const lid = this.lidAt(t); if (lid > 0.01) this.drawLids(lid); if (this.phase === 'rest' || this.game && t < this.game.at + 0.4) this.drawRest(t); this.drawUI(t); uiEnd(ctx);
  },
  sounds(t) {
    const T = this.T; T.out.forEach((o, i) => this.cue('out' + i, o, 'loOut')); this.cue('moon', T.up + 0.9, 'saiBell'); this.cue('wane', T.wane, 'saiHush'); this.cue('come', T.wane + 1.7, 'saiCome');
    if (T.out.length && t > T.out[3] + 1 && t < T.rise && !(this.humAt > t - 8 && this.humAt <= t)) { this.humAt = t; Sfx.play('loHum'); }
    if (this.go === 'fight') { this.cue('rise', T.rise, 'saiTurn'); this.cue('arm', T.arm + 0.1, 'rvSwish'); } if (this.game && this.game.ok) this.cue('gift', T.gift + 0.8, 'loPat'); if (this.go) this.cue('fade', this.out, 'whoosh');
  },

  // ---------------------------------------------------------------- the moon where the hole was: full; then its own dark comes down over it until there's only the seat left
  drawMoon(q, t, k) {
    const [x, y] = LO_SEAT.sky, R = LO_SEAT.r, w = t - this.T.wane, e = smooth(clamp(w / 1.6, 0, 1)), im = saiMoonImg(R, 1, 1.1), a = k * (1 - smooth(clamp((w - 1.4) / 0.5, 0, 1))); if (a <= 0) return;
    for (let i = 0; i < 260; i++) { const b = i / 260 * TAU, r = R + 1 + 6 * hash2(i, 1, 2811) * (0.7 + 0.3 * Math.sin(t * 1.3 + i)); q.globalAlpha = 0.55 * a * (1 - e); faPx(q, x + Math.cos(b) * r, y + Math.sin(b) * r, hash2(i, 2, 2811) > 0.5 ? '#a83848' : '#5a2038'); }          // (what's behind it, at the edges)
    q.globalAlpha = a; q.drawImage(im, x - R, y - R);
    if (e > 0) { const d = lerp(-2.05, -0.26, e) * R, r = 0.96 * R; q.save(); q.beginPath(); q.arc(x, y, R + 0.5, 0, TAU); q.clip(); q.fillStyle = '#0c0e24'; for (let j = -R; j <= R; j++) { const v = j - d, h = Math.sqrt(Math.max(0, r * r - v * v)); if (h > 0) q.fillRect(Math.round(x - h), y + j, Math.round(2 * h), 1); } q.restore(); }
    q.globalAlpha = 1;
  },
  // the ones asleep: they come out of the dark as the fires go
  drawFolk(g, f, t, n) {
    const x = f.x, y = f.y, br = 0.5 + 0.5 * Math.sin(t * 1.25 + f.x), al = smooth(clamp((n - 0.2) / 0.6, 0, 1)); if (al <= 0) return;
    Lens.chunky(q => { q.globalAlpha = 0.45 * al; q.fillStyle = '#04040c'; for (let i = -24; i <= 24; i++) { const w = Math.sqrt(1 - (i / 25) * (i / 25)); q.fillRect(x + i, Math.round(y + 1 - 2.5 * w), 1, Math.round(5 * w)); } q.globalAlpha = al; if (f.k === 'man') loSleeper(q, x, y, f.d, f.s, br); q.globalAlpha = 1; }); if (f.k === 'man') return;
    const S = this.nap || (this.nap = {}), key = f.k; let s = S[key]; if (!s) { const A = ART[key]; if (!A) return; const P = A.poses, st = {}, po = P[{ jackal: 'ajFallBall', whelp: 'ewFallLie' }[key]] || P.down || P[A.rest]; A.draw(Object.assign({}, A.poses[A.rest], po), st, {}); s = S[key] = { st, m: {} }; sprFlip(st, s.m); s.f = s.m; }
    const L = Light.at(x), st = f.d < 0 ? s.st : s.f; sprDraw(g, st, x, y + (br > 0.5 ? 0 : 1), { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: al });
  },
  // a blanket, folded, that comes down off her lap and lands by him
  drawGift(q, t) {
    const G = this.game, T = this.T; if (!G || !G.ok || t < T.gift) return; const u = clamp((t - T.gift) / 0.8, 0, 1); loFold(q, Math.round(lerp(LO_SEAT.x - 12, 334, u)), Math.round(lerp(LO_SEAT.y - 44, 312, u * u) - 26 * Math.sin(Math.PI * u)));
  },
  drawLids(k) {
    const H = AH / 2; for (let x = 0; x < AW; x += 2) { const e = (x - AW / 2) / (AW / 2), c = 0.5 * (1 - k) * e * e * Math.min(1, k * 4), top = Math.round(H * Math.min(1, k * 1.04 + c)), bot = Math.round(H * Math.min(1, k * 0.96 + c * 0.8 + (k > 0.98 ? 0.05 : 0))); uiBox(x, 0, 2, top, '#04030a'); uiBox(x, AH - bot, 2, bot, '#04030a'); if (top < H - 2) { uiBox(x, top, 2, 2, 'rgba(4,3,10,0.6)'); uiBox(x, top + 2, 2, 2, 'rgba(4,3,10,0.28)'); uiBox(x, AH - bot - 2, 2, 2, 'rgba(4,3,10,0.45)'); } }
  },
  // her moon going to and fro over the middle: press each time it is there
  drawRest(t) {
    const T = this.T, g = UI.g, G = this.game, W = WINDOWS[Settings.windows] || WINDOWS.normal, cx = AW / 2, y = AH - 66, a = smooth(clamp((t - T.p[0] + 1.3) / 0.25, 0, 1)) * (G ? 1 - smooth(clamp((t - G.at) / 0.35, 0, 1)) : 1); if (a < 0.01) return;
    const i = this.got.length, li = i - 1, since = li >= 0 ? t - this.gotT[li] : 9, hot = i < T.p.length && Math.abs(t - T.p[i]) < W.clean;
    g.save(); g.globalAlpha = a; r2Panel(g, cx - 118, y - 26, 236, 50, { lean: 10 });
    const at = w => ({ x: cx + 84 * w, y: y - 12 + 16 * Math.sqrt(1 - 0.75 * w * w) }); for (let k = -20; k <= 20; k++) { const p = at(k / 20); uiBox(Math.round(p.x) - 1, Math.round(p.y), 2, 1, Math.abs(k) < 2 ? '#e0a860' : '#4a4660'); }
    const m = at(0), ring = (r, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(m.x + 0.5, m.y + 0.5, r, 0, TAU); g.stroke(); }; ring(11, 2, hot ? '#fffbea' : '#e0a860');
    if (since < 0.35) { g.globalAlpha = a * (1 - since / 0.35); ring(11 + 14 * easeOut(since / 0.35), 2, this.got[li] ? '#fffbea' : '#b04a5c'); g.globalAlpha = a; }
    const b = at(this.swing(t)), R = 8; for (let j = -R; j <= R; j++) { const w = Math.sqrt(R * R - j * j), v = j + 3, h = Math.sqrt(Math.max(0, 52 - v * v)), X = Math.round(b.x), Y = Math.round(b.y + j); if (w <= h) continue; if (h < 0.5) uiBox(X - Math.round(w), Y, Math.round(2 * w), 1, '#ffe4b4'); else { const n = Math.max(1, Math.round(w - h)); uiBox(X - Math.round(w), Y, n, 1, '#ffe4b4'); uiBox(X + Math.round(w) - n, Y, n, 1, '#fffbea'); } }
    T.p.forEach((p, k) => { const v = this.got[k], X = cx - 24 + k * 16, Y = y - 37; uiBox(X - 4, Y - 4, 9, 9, '#0b0a14'); uiBox(X - 3, Y - 3, 7, 7, v == null ? '#2e2c40' : v ? '#ffe4b4' : '#7a2a3c'); });
    if (!G) r2Keys([['SPACE', 'press as the moon passes the middle']], cx + 116, y + 38); g.restore();
  },
  drawUI(t) { this.keysNow = this.phase === 'rest' ? () => [] : null; Crossroads.drawUI.call(this, t); },

  // ---------------------------------------------------------------- keys
  count(ok) {
    const t = this.clock(), T = this.T, n = this.got.length; this.got.push(ok); this.gotT[n] = t; if (ok) Sfx.play('saiBell', 0, { i: n, soft: ok < 2 }); else Sfx.play('loNod'); if (this.got.filter(g => g === 0).length >= 2) this.doneAt = t + 0.25; else if (this.got.length >= T.p.length) this.doneAt = t + 0.6;
  },
  key(code) {
    const t = this.clock(), T = this.T, W = WINDOWS[Settings.windows] || WINDOWS.normal;
    if (this.phase === 'rest') { const i = this.got.length; if (!ACT_KEYS.has(code) || i >= T.p.length || this.doneAt) return true; const d = t - T.p[i]; if (d < -0.5) return true; this.count(d < -W.good ? 0 : Math.abs(d) <= W.clean ? 2 : 1); return true; }          // (nothing counts until it is on its way back)
    if (this.go === 'rest' && !this.game && (ACT_KEYS.has(code) || DODGE_KEYS.has(code))) {          // (skipping stops a moment before her moon is to be counted)
      const stop = T.p[0] - 2.2;
      if (!DODGE_KEYS.has(code)) return this.readAhead(t, stop);
      this.t0 = App.wall - Math.max(t, stop); Sfx.play('uiBack'); return true;
    }
    return Crossroads.key.call(this, code);
  },
  end() { Light.amb = FIELDS[Stage.field].amb; this.nap = null; Crossroads.end.call(this); },
}));

// somebody asleep on the ground, curled up on their side with a blanket over them: shoulder, waist, hip and knees under the wool, and a
// head on a rolled-up coat. The moon is above them, so the tops are pale and the near side falls into the dark.
const LO_WOOL = [['#080c1a', '#111a30', '#1c2a48', '#2e4064', '#6c7ca0', '#7a6258'], ['#10081a', '#22122c', '#38203f', '#523457', '#94809c', '#8c7c66'], ['#081414', '#10221f', '#1c362f', '#2e4f44', '#7c9890', '#86705c'], ['#141012', '#241e1c', '#3a3028', '#54473a', '#9c9082', '#5c6a86'], ['#0c0c1e', '#181834', '#28284c', '#3e3e68', '#8484aa', '#80586a'], ['#140c12', '#281a20', '#402a2e', '#5c4042', '#a48c8c', '#6a7e86']];
const LO_HAIR = [['#140f1a', '#3a2c38', '#5c4a54'], ['#241e24', '#5a5058', '#88808a'], ['#0c0c16', '#24222e', '#44445c'], ['#2c2630', '#6c6068', '#a0949a'], ['#1a1218', '#4c3438', '#705458'], ['#4a4650', '#8c8890', '#c4c0c8']];
function loSleeper(q, x, y, d, s, br) {
  const W = LO_WOOL[s % 6], H = LO_HAIR[s % 6], P = (a, b, c) => { q.fillStyle = c; q.fillRect(Math.round(x + d * a), Math.round(y + b), 1, 1); }, G = (i, c, w) => Math.exp(-Math.pow((i - c) / w, 2));
  // the coat under their head, then the head, turned away from us: hair, an ear and the back of a neck
  for (let i = -31; i <= -17; i++) for (let j = -1; j <= 4; j++) { const r = Math.hypot((i + 24) / 7.6, (j - 1.5) / 3.2); if (r <= 1) P(i, j, j < 0 ? '#4c465c' : j < 2 ? '#2e2a3a' : '#191722'); }
  for (let i = -18; i >= -21; i--) for (let j = -3; j <= 1; j++) P(i, j, j < -1 ? '#a07c7c' : '#6c4c56');
  for (let i = -31; i <= -18; i++) for (let j = -10; j <= 2; j++) { const r = Math.hypot((i + 25) / 5.6, (j + 3.8) / 5.4), n = hash2(i + 50, (j + 50) >> 1, 2823 + s); if (r > 1 || r > 0.86 && n > 0.75) continue; const l = -(j + 3.8) / 5.4 - 0.25 * (i + 25) / 5.6 + (n - 0.5) * 0.5; P(i, j, l > 0.62 ? H[2] : l > -0.25 ? H[1] : H[0]); }
  P(-23, -3, '#a07c7c'); P(-23, -2, '#8a6468'); P(-22, -3, '#6c4c56');
  // boots, poking out at the other end
  for (const [a, b] of [[23, 0], [22, 4]]) for (let i = 0; i < 6; i++) for (let j = -3; j <= 1; j++) if (i > 3 || j > -2) P(a + i, b + j, i === 5 || j === 1 ? '#0e0a10' : j < -1 ? '#4a3c42' : '#2a2026');
  const up = i => 3 + (8 + 1.1 * br) * G(i, -10, 8) + 6 * G(i, 5, 8) + 3 * G(i, 17, 6), lo = i => 3.4 + 2.4 * G(i, 8, 9) + 0.7 * Math.sin(i * 0.42 + s) + 1 * G(i, -10, 7);          // the top of the wool, and its hem on the ground
  for (let i = -19; i <= 24; i++) {
    const a = up(i), b = lo(i), edge = i < -17 || i > 22 ? 1 : 0, sl = up(i + 1) - up(i - 1), A = Math.round(a) - edge, B = Math.round(b) - edge;
    for (let j = -A; j <= B; j++) {
      const v = (j + A) / (A + B); let t = 3.5 - 3.4 * v + sl * 0.35 * d * (1 - v) + (hash2(i + 40, j + 40, 2821 + s) - 0.5) * 0.35;
      const f1 = i - (-2 - 5 * v), f2 = i - (12 + 6 * v), f3 = i - (-13 - 3 * v), f4 = i - (5 + 1.5 * v); for (const [f, k, from] of [[f1, 0.7, 0.2], [f2, 0.7, 0.25], [f3, 0.5, 0.5], [f4, 0.5, 0.55]]) if (v > from) t -= f >= 0 && f < 1.2 ? k : f >= 1.2 && f < 2.4 ? -0.5 * k : 0;          // (creases: from the waist, behind the knees, off the shoulder)
      let c = W[clamp(Math.round(t), 0, 3)]; const st = i - (17.5 + 1.5 * v); if ((st >= 0 && st < 2 || st >= 3 && st < 4) && t > 0.6) c = W[5]; if (j === -A) c = W[sl * d < -1.4 ? 3 : 4]; else if (j === B) c = W[0]; P(i, j, c);
    }
  }
  for (let j = 0; j < 4; j++) P(-18, -3 + j, '#a8868a'); P(-17, 0, '#8a6468');          // a hand, holding the edge of it
}
function loFold(q, x, y) { const K = LO_WOOL[0], W = [K[1], K[2], K[3], K[4], K[5]]; for (let j = 0; j < 8; j++) for (let i = -8; i <= 8; i++) { if (j === 7 && Math.abs(i) > 7) continue; q.fillStyle = j === 0 ? W[0] : j === 7 ? W[3] : j === 4 || j === 2 ? W[0] : i > 3 && i < 6 ? W[4] : j > 4 ? W[2] : W[1]; q.fillRect(x + i, y - j, 1, 1); } }

Object.assign(SOUNDS, {
  // a brazier going out: a breath, and a little hiss after it
  loOut(S, t) { S.noise(t, 0.22, { filter: 'lowpass', f0: 1400, f1: 200, gain: 0.16, attack: 0.02 }); S.noise(t + 0.08, 0.9, { filter: 'highpass', f0: 3600, f1: 5200, gain: 0.03, attack: 0.05 }); S.thump(t, { f0: 120, f1: 50, dur: 0.14, gain: 0.12 }); },
  // what she hums: the start of her song (js/songs/boss-saint.js), slowly
  loHum(S, t) { [[293.7, 0, 2.5], [311.1, 2.5, 0.45], [293.7, 2.95, 0.5], [392, 3.5, 2.4], [349.2, 5.9, 1.4]].forEach(([f, d, n]) => { S.tone(t + d, n + 0.5, { type: 'sine', f0: f, f1: f, gain: 0.045, attack: 0.22 }); S.tone(t + d, n + 0.3, { type: 'triangle', f0: f * 2, f1: f * 2, gain: 0.005, attack: 0.2 }); S.noise(t + d, n, { filter: 'bandpass', f0: f * 2, f1: f * 2, q: 6, gain: 0.006, attack: 0.2 }); }); },
  loNod(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 196, f1: 130, gain: 0.1, attack: 0.02 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 500, f1: 200, gain: 0.06, attack: 0.05 }); },
  loPat(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.1, gain: 0.14 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 1200, f1: 300, gain: 0.08, attack: 0.01 }); },
});
