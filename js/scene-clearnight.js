'use strict';
// A CLEAR NIGHT (plan 48, step 5; 2026-12-13): how the Shrouded Man is met, on the Storm Ridge. Built on the Painter's scene
// (js/scene-painter.js), which is built on the crossroads (js/crossroads.js). What each way through it gives: js/nightman.js.
//
//   - the party walks in through the storm. The rain slows down, and stops in the air. The cloud opens over their heads, with
//     every star there is behind it. When they look down again somebody is standing on the road;
//   - he has his back to them, the five pieces of his sword open behind him. They ask him things. He doesn't answer. His eye opens;
//   - the choice comes up over it.
//   - GO THROUGH HIM: he turns round, and says one word. The pieces shut one at a time, and each takes a fifth of the stars with it.
//     The fight opens in the dark (ARRIVE.shroud).
//   - WALK PAST HIM: the others are by. The first piece shuts as the hero comes level with him; the sword comes when the fifth does,
//     and it can be blocked. Then he is gone, and it is raining.
//   - TURN BACK: he lets them.
//   - met before: there is a star over the road for every fight they have had, gold for one won, red for one lost (rnightWing).
const CNIGHT = {
  stop: { archer: [318, 285], duelist: [294, 296], hero: [270, 286], mage: [244, 297], healer: [220, 287] },
  him: [492, 288], past: { archer: [622, 280], duelist: [600, 291], healer: [580, 279], mage: [556, 290], hero: [444, 279] }, star: [476, 300],
};
const CN_NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const CN_ORDER = ['archer', 'duelist', 'hero', 'mage', 'healer'];
const CN_SHUT = -0.36;          // (how far the pieces nest when the sword is one blade: js/foes/shroud.js)
if (typeof SHR_POSES !== 'undefined') {
  const P = SHR_POSES, A = o => Object.assign({}, SHR_BASE, o);
  P.cnBack = A({ pa: 162, sp: 0.36, eye: 0, tip: 12, cl: 1 });          // his back to them, the sword hanging open behind him
  P.cnHear = A({ pa: 162, sp: 0.36, eye: 1.8, tip: -2, cl: 3 });        // he has heard them
  P.cnTurn = A({ pa: 160, sp: 0.5, eye: 1.8, tip: 14, cl: 13, drop: 3, lean: 3 });          // coming round, the cloak after him
  P.cnFace = A({ pa: 168, sp: 0.5, eye: 1.9, tip: 4, cl: 1 });
  P.cnShut = A({ pa: 168, sp: CN_SHUT, eye: 2, tip: 8, cl: 4 });
}

const ClearNight = Object.assign(Object.create(Painter), {
  NAMES: castTags({ shroud: 'THE SHROUDED MAN' }),
  FIRST: [
    { id: 'rain', who: 'mage', mood: 'surprised', text: 'Did the rain just stop?' },
    { id: 'sky', who: 'archer', or: 'duelist', mood: 'neutral', friends: { mage: 'look' }, cueWord: "here", text: 'Only right here. You can see the stars.' },
    { id: 'count', who: 'hero', mood: 'neutral', text: 'Sixty. Sixty-one.' },
    { id: 'there', who: 'healer', or: 'duelist', mood: 'worried', friends: { hero: 'recoil' }, cueWord: 'Stop', text: "Stop. There's a man ahead of us." },
    { id: 'twice', who: 'duelist', mood: 'surprised', friends: { mage: 'look', archer: 'lean' }, cueWord: "before", text: "He wasn't there before. I looked twice." },
    { id: 'ask', who: 'mage', mood: 'worried', text: "Excuse me! Can we get past?" },
    { id: 'heard', who: 'archer', or: 'duelist', mood: 'neutral', text: 'He heard you.' },
  ],
  AGAIN: {
    won: [
      { id: 'rain', who: 'mage', mood: 'surprised', text: "It's stopped again." },
      { id: 'sky', who: 'archer', or: 'duelist', mood: 'neutral', text: 'Same stars.' },
      { id: 'count', who: 'hero', mood: 'neutral', text: () => (cnScore().won > 1 ? `${CN_NUM[Math.min(9, cnScore().won)]} of those are ours.` : "That one's ours.") },
      { id: 'there', who: 'healer', or: 'duelist', mood: 'stern', text: "If you want a closer look, take me with you this time." },
      { id: 'twice', who: 'duelist', mood: 'smirk', text: "I was only looking. ...All right, I will." },
      { id: 'heard', who: 'archer', or: 'duelist', mood: 'neutral', text: "He knows we're here." },
    ],
    lost: [
      { id: 'rain', who: 'mage', mood: 'worried', text: "It's stopped raining. I don't like it." },
      { id: 'sky', who: 'archer', or: 'duelist', mood: 'neutral', text: "It's him." },
      { id: 'count', who: 'hero', mood: 'neutral', text: () => (cnScore().lost > 1 ? `${CN_NUM[Math.min(9, cnScore().lost)]} red ones.` : "One of them's red.") },
      { id: 'there', who: 'healer', or: 'mage', mood: 'worried', text: "That's from the night we lost." },
      { id: 'twice', who: 'duelist', mood: 'determined', text: 'I lasted eleven seconds. I can do better than eleven.' },
      { id: 'heard', who: 'archer', or: 'duelist', mood: 'neutral', text: "He's seen us." },
    ],
    past: [
      { id: 'rain', who: 'mage', mood: 'surprised', text: "It's stopped again. Same as last time." },
      { id: 'sky', who: 'archer', or: 'duelist', mood: 'neutral', text: "It's him." },
      { id: 'count', who: 'hero', mood: 'neutral', text: () => (Run.s && Run.s.act === 6 ? 'Same stars. Different road.' : 'Same stars. Same road.') },
      { id: 'there', who: 'healer', or: 'mage', mood: 'worried', text: 'Stay close to me, please.' },
      { id: 'twice', who: 'duelist', mood: 'determined', text: "I haven't stopped thinking about that sword." },
      { id: 'heard', who: 'archer', or: 'duelist', mood: 'neutral', text: "He knows we're here." },
    ],
  },
  FIGHT: [
    { id: 'go', who: 'hero', mood: 'determined', text: "We're going through.", pre: 0.3 },
    { id: 'draw', who: 'shroud', friends: { hero: 'look', duelist: 'recoil' }, text: 'Draw.' },
    { id: 'ten', who: 'duelist', mood: 'smirk', friends: { hero: 'look' }, cueWord: "first", text: "Give me the first swing. I want you to see how he does it." },
    { id: 'close', who: 'healer', or: 'mage', mood: 'stern', text: 'Stay close. All of you.' },
  ],
  WALK: [
    { id: 'go', who: 'hero', mood: 'neutral', text: 'Walk. Nobody run.', pre: 0.3 },
    { id: 'look', who: 'mage', mood: 'worried', friends: { archer: 'look' }, text: "He's not looking at us. That's good, right?" },
    { id: 'eyes', who: 'healer', or: 'archer', mood: 'stern', text: 'Just keep walking.' },
  ],
  HELD: [
    { id: 'word', who: 'shroud', text: 'Go.', pre: 1.5 },
    { id: 'star', who: 'mage', mood: 'happy', text: 'Wait, he dropped something. Is that a star?' },
    { id: 'gone', who: 'archer', or: 'duelist', mood: 'surprised', text: "Where'd he go?", pre: 0.5 },
  ],
  CUT: [
    { id: 'saw', who: 'duelist', mood: 'hurt', text: "I didn't even see his hand move.", pre: 1.3 },
    { id: 'sit', who: 'healer', or: 'mage', mood: 'worried', text: "Give me your hand. Can you move those two fingers?" },
    { id: 'gone', who: 'archer', or: 'duelist', mood: 'surprised', text: "...He's gone.", pre: 0.4 },
  ],
  BACK: [
    { id: 'go', who: 'hero', mood: 'neutral', text: "Not tonight. Let's go back.", pre: 0.3 },
    { id: 'wait', who: 'shroud', friends: { hero: 'recoil' }, text: 'Wait.', pre: 1.1 },
    { id: 'did', who: 'mage', mood: 'surprised', text: 'Did he just say wait?' },
    { id: 'where', who: 'shroud', text: 'Where are you going?' },
    { id: 'away', who: 'archer', or: 'duelist', mood: 'surprised', text: 'Away from you!' },
    { id: 'just', who: 'shroud', text: 'You just got here.', pre: 0.5 },
  ],
  CHOICES: [
    { label: 'Go through him', sub: 'A hard fight. The run goes on after a win or a loss', go: 'fight' },
    { label: 'Walk past him', sub: 'Block his sword in time to win a prize. If you miss, everyone loses 10% HP', go: 'walk' },
    { label: 'Turn back', sub: 'Nothing gained, nothing lost', go: 'back' },
  ],

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = CN_ORDER.filter(k => here.includes(k)).concat('shroud');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.seats = {}; this.P = {}; this.bowl = null; this.heroDrawn = false; this.strokes = []; this.game = null; this.missed = false; this.fx = [];
    this.seed = s.seed || 1; this.F0 = s.act === 6 ? 'hills' : 'ridge'; this.F1 = this.F0 + 'night';          // (plan 50: he comes to the Ember Hills too, and the rain with him)
    const past = this.past = this.pastFix !== undefined ? this.pastFix : nightPast();
    this.LINES = this.cast(past ? this.AGAIN[past.how === 'won' || past.how === 'lost' ? past.how : 'past'] : this.FIRST);
    this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  cast(L) { return Painter.cast.call(this, L).map(l => (typeof l.text === 'function' ? Object.assign({}, l, { text: l.text() }) : l)); },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}, I = id => this.li(id);
    T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.hush = T.arrive - 2.6; T.still = T.hush + 1.1; T.shut = T.go = T.gone = T.turn = T.run = Infinity; T.c = [];
    this.wait = (i, t) => {
      if (i === 0) t = T.still + 0.7;          // (the first of these lines whoever says it: without Sophie that's the one about the stars)
      if (i === I('sky')) { T.open = t + 0.2; return t; }
      if (i === I('count')) { if (T.open == null) T.open = t + 0.2; return Math.max(t, T.open + 2.5); }          // (a small party: whoever says the line before it may not be there)
      if (i === I('there')) { T.down = t + (this.past && this.past.sky ? 1.5 : 0.3); return T.down + 1.6; }
      if (i === I('heard')) { T.hear = t + 1.1; return T.hear + 1.1; }          // (nobody says anything for a moment, and his eye opens)
      return t;
    };
    let end = this.times(0, 0) - 0.3;
    if (T.down == null) T.down = this.En('count') + 0.1; if (T.hear == null) { T.hear = Math.max(end + 0.4, T.down + 1.7); end = T.hear + 1.1; }          // (nobody there to say so: he hears them all the same)
    T.choice = end + 0.3; this.out = Infinity; this.len = Infinity; this.herKeys();
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; const L = go === 'fight' ? this.FIGHT : go === 'walk' ? this.WALK : this.BACK;
    this.LINES = this.LINES.concat(this.cast(L)); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'fight') {
        if (i === at('draw')) { T.turn = u + 0.1; return T.turn + 1.7; }
        if (i === at('ten')) { T.arm = u - 0.2; return u + 0.5; }
        if (i === at('close')) { if (T.arm == null) T.arm = u - 0.2; T.c = [0, 1, 2, 3, 4].map(k => u + 0.5 + k * 0.62 + (k === 4 ? 0.3 : 0)); return T.c[1] + 0.2; }
      } else if (go === 'walk' && (i === at('look') || i === at('eyes') && !(T.go < 1e6))) { T.go = this.E[i - 1] - 0.4; return Math.max(u, T.go + 2.2); }
      else if (go === 'back') { if (i === at('wait')) T.leave = this.E[i - 1] - 0.3; if (i === at('where')) { T.turn = u - 0.1; return u + 0.8; } if (i === at('away')) T.run = u + 0.4; if (i === at('just') && !(T.run < 1e6)) T.run = u - 0.2; }
      return u;
    };
    const end = this.times(i0, t);
    if (go === 'fight') { if (T.arm == null) T.arm = end; if (!T.c.length) T.c = [0, 1, 2, 3, 4].map(k => end + 0.5 + k * 0.62 + (k === 4 ? 0.3 : 0)); } if (go === 'walk' && !(T.go < 1e6)) T.go = this.En('go') - 0.4;
    if (go === 'fight') { this.out = Math.max(end, T.c[4] + 1.0); this.len = this.out + 1.0; }
    else if (go === 'back') { this.out = end + 0.3; this.len = this.out + 1.0; }
    else {          // the hero is the last one by: the first piece shuts as he comes level
      const w = this.walk(0, 0, this.pathPast('hero'), XR.V * 1.15); let d = 0.4; while (!this.walk(d, 0, this.pathPast('hero'), XR.V * 1.15).done && d < 40) d += 0.1;
      const r = makeRng((this.seed * 977 + 13) >>> 0); T.level = Math.max(end - 0.2, T.go + 1.5 + d); let u = T.level; T.c = [0, 0.62, 0.56, 0.6].map((g, i) => (u += g + (i ? 0.16 * (r() - 0.5) : 0))); T.c.push(u + 0.85 + 0.75 * r());          // (and the last one takes its time)
      this.out = this.len = Infinity;
    }
    this.phase = 'branch'; this.herKeys();
  },
  // blocked or not: what happens after it
  settleBlade(d) {
    const t = this.clock(), T = this.T, W = WINDOWS[Settings.windows] || WINDOWS.normal, ok = d != null && d >= -W.good && d <= W.late, G = this.game = { ok, d, clean: ok && Math.abs(d) <= W.clean, at: Math.max(t, T.c[4]) };
    Run.s && (Run.s.nightOk = ok); this.phase = 'branch'; const i0 = this.LINES.length; this.LINES = this.LINES.concat(this.cast(ok ? this.HELD : this.CUT)); const at = id => this.li(id);
    this.wait = (i, u) => { if (i === at('star')) { T.star = u + 0.1; return u + 1.1; } if (i === at('gone')) { if (ok && T.star == null) { T.star = u + 0.1; u += 1.6; } T.gone = u - 0.2; return u + 0.7; } return u; };
    let end = this.times(i0, Math.max(t, G.at)); if (ok && T.star == null) { T.star = end + 0.1; end += 1.6; } if (!(T.gone < 1e6)) { T.gone = end + (ok ? 0 : 1.5); end = T.gone + 1.4; } T.shut = end - 0.5; this.out = end + 1.7; this.len = this.out + 1.0; this.herKeys();
  },

  // ---------------------------------------------------------------- him
  herKeys() {
    const T = this.T, K = [], key = (t, pose, d, ease) => { if (t < 1e6) K.push({ t, pose, in: Math.max(0.01, d), ease }); };
    key(0, 'cnBack', 0.01); key(T.hear, 'cnBack', 0.01); key(T.hear + 0.3, 'cnHear', 0.3, 'out');
    if (this.go === 'fight') { key(T.turn, 'cnHear', 0.01); key(T.turn + 0.28, 'cnTurn', 0.28, 'in'); key(T.turn + 0.8, 'cnFace', 0.5, 'out'); key(T.c[4] - 0.05, 'cnFace', 0.01); key(T.c[4], 'cnShut', 0.05, 'in'); }
    if (this.go === 'back') { key(T.turn, 'cnHear', 0.01); key(T.turn + 0.28, 'cnTurn', 0.28, 'in'); key(T.turn + 0.8, 'cnFace', 0.5, 'out'); }
    if (this.go === 'walk') {
      const c = T.c[4]; key(c - 0.09, 'cnHear', 0.01); key(c - 0.04, 'shPsT', 0.05, 'in'); key(c, 'shPsK', 0.04);
      const a = this.game && this.game.at; if (a && this.game.ok) { key(a + 0.34, 'shPsK', 0.01); key(a + 0.62, 'shPsT', 0.28, 'out'); key(a + 1.2, 'cnShut', 0.5); }
      else if (a) { key(a, 'shPsK', 0.01); key(a + 0.1, 'shPsF', 0.1, 'out'); key(a + 0.7, 'shPsE', 0.4); key(a + 1.3, 'cnShut', 0.5); }
    }
    this.HK = K.sort((a, b) => a.t - b.t);
  },
  // how many pieces stand open, and which way he faces
  openAt(t) { let n = 5; for (const c of this.T.c) n -= smooth(clamp((t - c + 0.07) / 0.07, 0, 1)); return n; },
  himDir(t) { const T = this.T; return this.go === 'fight' || this.go === 'back' ? (t < T.turn + 0.3 ? 1 : -1) : this.go === 'walk' && t > T.c[4] - 0.09 ? -1 : 1; },
  himPose(t) {
    const p = Object.assign({}, poseAt(this.HK, SHR_POSES, 'cnBack', t)), q = Math.floor(t * 12) / 12, n = this.openAt(t), still = this.go === 'walk' && t > this.T.c[0] - 0.4 && t < this.T.c[4] + 0.6 ? 0.2 : 1;
    p.fl = 1; p.T = q; p.adv = p.bk = 0; p.op = this.go === 'walk' && t > this.T.c[4] ? 0 : n; if (n < 4.9 && p.sp > 0) p.sp = lerp(CN_SHUT, p.sp, n / 5);
    p.hk += 0.7 * Math.sin(q * 1.15); p.drop += 0.5 + 0.5 * Math.sin(q * 1.15 + 0.6); p.cl += (1.6 * Math.sin(t * 0.7) + 2.6 * castBump(t % 9, 5.4, 8.2, 1.2, 1.4)) * still; p.pa += 2 * Math.sin(t * 0.8) * still;
    p.dk = Math.max(p.dk || 0, smooth(clamp((t - this.T.gone) / 0.5, 0, 1)));
    return p;
  },
  himAlpha(t) { return 1 - smooth(clamp((t - this.T.gone - 0.25) / 0.45, 0, 1)); },
  himEye(t) { const p = this.seats.shroud && this.seats.shroud.p; if (!p) return null; const G = shrRig(p), d = this.himDir(t); return { x: CNIGHT.him[0] + d * G.eye.x, y: CNIGHT.him[1] + G.eye.y }; },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = CNIGHT.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  pathPast(k) { const [x, y] = CNIGHT.stop[k], [a, b] = CNIGHT.past[k]; return k === 'hero' ? [[x, y], [350, 280], [a, b]] : [[x, y], [lerp(x, 492, 0.5), lerp(y, 264, 0.6)], [492, 262], [lerp(492, a, 0.5), lerp(262, b, 0.5)], [a, b]]; },
  place(k, t) {
    const T = this.T; if (k === 'shroud') return { x: CNIGHT.him[0], y: CNIGHT.him[1], dir: this.himDir(t), gone: 0, on: 0 };
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, w = this.walk(t, T.walk - off, this.pathIn(k), XR.V); if (!this.go || !w.done) return Object.assign(w, { dir: 1 });
    const [x, y] = CNIGHT.stop[k];
    if (this.go === 'walk') {
      const lag = { archer: 0, duelist: 0.45, healer: 0.9, mage: 1.35, hero: 1.9 }[k], n = this.walk(t, T.go + lag, this.pathPast(k), XR.V * (k === 'hero' ? 1.15 : 1.5));
      // (the far side of him, they stop and look back. The hero goes by once it is over)
      if (k === 'hero' && this.game && t > T.c[4] + 1.9) return Object.assign(this.walk(t, T.c[4] + 1.9, [CNIGHT.past.hero, [470, 264], [522, 264], [546, 276], [536, 301]], XR.V * 1.3), { dir: t > T.gone - 0.4 && t < T.shut ? -1 : 1 });
      return Object.assign(n, { dir: k !== 'hero' && n.done && t > T.c[1] ? -1 : 1 });
    }
    if (this.go === 'back') { const lag = { healer: 0, mage: 0.15, hero: 0.5, duelist: 0.3, archer: 0.7 }[k]; const m = [x - 40, y + 4]; return t > T.run + lag ? Object.assign(this.walk(t, T.run + lag, [m, [x - 130, y + 8], [x - 330, y + 10]], XR.V * 1.7), { dir: -1 }) : Object.assign(this.walk(t, T.leave + lag, [[x, y], m], XR.V * 0.9), { dir: 1 }); }          // (backwards, until he speaks)
    const go = { archer: [-18, -6], duelist: [36, 6], hero: [38, 0], mage: [4, 4], healer: [0, 0] }[k];
    return Object.assign(this.walk(t, this.St('go') + 0.6 + off, [[x, y], [x + go[0], y + go[1]]], XR.V * 1.1), { dir: 1 });
  },

  // ---------------------------------------------------------------- the acting
  // looking up at it: how far back their heads are
  upAt(t, k) { const T = this.T; return this.ev(t, T.open + 0.3 + (k % 3) * 0.16, T.down - 0.2 + (k % 2) * 0.12, 0.5, 0.4) * 11; },
  hurtAt(t) { const G = this.game; return G && !G.ok ? this.ev(t, G.at + 0.05, G.at + 1.5, 0.06, 0.7) : 0; },
  pose(k, t) {
    const T = this.T, C = this.P[k]; if (k === 'shroud') return this.himPose(t);
    const breath = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1), arm = this.go === 'fight' ? this.up(t, T.arm + { duelist: 0, archer: 0.1, healer: 0.25, mage: 0.2 }[k], 0.35) : 0, hit = this.hurtAt(t), low = (this.go === 'walk' && t < T.c[4] || this.go === 'back') && t > T.b ? 1 : 0;
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle); if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      const hug = Math.max(this.up(t, this.St('ask') - 0.4, 0.4) * (this.go === 'fight' ? 1 - arm : 1), this.go === 'walk' ? 1 : 0) * 0.8; p.fear = 0.8 * hug; p.bx -= 3 * hug; p.by -= 2 * hug; p.br += 14 * hug;
      const joy = this.St('star') + 0.2; for (const q of [joy, joy + 0.42]) p.air = (p.air || 0) + 3 * Math.sin(Math.PI * clamp((t - q) / 0.34, 0, 1));
      p.drop += breath(3) + 3 * hit; p.tip += 8 * hit - this.upAt(t, 0); return poseMix(p, MAGE_POSES.ready, arm);
    }
    if (k === 'duelist') { p = castPose(DUEL_POSES.idle); p.wk = 0; p = poseMix(p, Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), Math.max(arm, this.ev(t, this.St('twice') - 0.2, T.choice + 99, 0.5) * (this.go ? 0 : 0.4))); }
    else if (k === 'archer') { p = castPose(ARCH_POSES.idle); p = poseMix(p, castPose(ARCH_POSES.ready), arm); if (low) this.reach(p, 'r', 0.9 * this.up(t, T.b + 0.6, 0.4) * (1 - hit), C, C.x - C.dir * 5, C.y - 33); }          // (her hand back on her quiver, all the way by him)
    else { p = castPose(HEAL_POSES.idle); p = poseMix(p, castPose(HEAL_POSES.ready), arm); }
    this.castWalk(p, C.gone, C.on); p.drop += (C.on > 0.1 ? 0 : breath({ duelist: 2, archer: 1, healer: 4 }[k] || 0)) + 3 * hit + low; p.tip += 9 * hit - this.upAt(t, { duelist: 1, archer: 2, healer: 3 }[k]); p.lean -= 4 * hit; return p;
  },
  heroAt(t) {
    const H = this.HERO, { pz } = GC, T = this.T, C = this.place('hero', t), SIDE_L = { f: 2, s: -8, u: 70 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), S = this.heroStride(C.gone, C.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on); const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    const c = T.c[4], walk = this.go === 'walk', G = this.game;
    let arm = this.go === 'fight' ? this.up(t, T.arm, 0.4) * (1 - C.on) : 0;
    if (arm) p = poseMix(p, GCH.poses.idle, arm);
    // past him with a hand on the hilt; it comes out when the sword comes, if it was pressed in time
    if (walk) { const on = this.ev(t, T.c[0] - 0.3, G ? c + (G.ok ? 1.2 : 0.02) : 1e9, 0.4, 0.5); p.sth -= 1.2 * on; arm = Math.max(arm, on * 0.5); if (G && G.ok) { const g = this.ev(t, c - 0.04, c + 0.7, 0.04, 0.45); p = poseMix(p, GCH.poses.guard, g); arm = Math.max(arm, g); } const h = this.hurtAt(t); if (h) { p = poseMix(p, GCH.poses.hurt, h); arm = Math.max(arm, h); } }
    p.sth += 2.4 * (1 - arm); if (C.on < 0.02) { p.stOn = 0; p.lunge = arm > 0.4 ? 1 : 0; }
    this.heroDrawn = this.go === 'fight' ? t > T.arm + 0.12 : walk && !!G && G.ok && t > c - 0.06 && t < c + 1.5;
    return { x: C.x, y: C.y, ang: C.dir < 0 ? Math.PI : 0, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  sprite(kind, t) {
    if (kind === 'shroud' && !this.seats.shroud) this.seats.shroud = { v: { x: 0, y: 0, lift: 0, art: ART.shroud, u: { id: 0 } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, B = [370, 246, 1.6], W = [366, 214, 1.36];
    k(T.hush - 0.5, 0, 0, 0); k(T.hush + 1.2, 300, 258, 2.15); k(T.open, 300, 258, 2.15); k(T.open + 1.9, 330, 101, 1.62); k(T.down, 342, 101, 1.62); k(T.down + 1.25, 470, 254, 2.05);          // up with them, and down on to him
    k(this.St('twice') - 0.2, 470, 254, 2.05); k(this.St('twice') + 1.1, ...B); k(T.hear - 0.9, ...B); k(T.hear + 0.5, 488, 240, 2.9); k(this.En('heard') - 0.85, 488, 240, 2.95); k(T.choice + 0.3, ...W);
    if (this.go === 'fight') { k(T.b, ...W); k(T.turn - 0.2, 410, 244, 1.8); k(T.turn + 0.9, 488, 242, 2.7); k(this.En('draw') - 0.2, 488, 242, 2.75); k(this.En('draw') + 0.8, 384, 236, 1.6); k(T.c[0], 384, 226, 1.5); k(T.c[4], 420, 226, 1.56); k(T.c[4] + 1, 480, 238, 2.1); }
    if (this.go === 'walk') {
      const c = T.c[4], L = this.walk(t, T.go, this.pathPast('mage'), XR.V * 1.5).x; k(T.b, ...W); k(T.go + 0.8, 360, 246, 1.75); k(T.go + 5, clamp(L, 380, 490), 248, 1.75); k(T.level - 1.2, 466, 250, 1.85); k(T.level + 0.3, 468, 252, 2.5); k(c - 0.05, 468, 252, 2.75);
      if (this.game) { k(c + 0.02, 468, 250, 2.5); k(c + 0.9, 470, 250, 2.4); k(c + 2.4, 506, 248, 1.8); k(T.shut, 512, 244, 1.75); k(T.shut + 1.6, 500, 210, 1.4); }
    }
    if (this.go === 'back') { k(T.b, ...W); k(T.leave + 1, 350, 240, 1.6); const a = this.St('wait'), d = this.St('did'); k(a - 0.3, 356, 240, 1.6); k(a + 0.6, 478, 232, 2.1); k(d - 0.2, 478, 232, 2.1); k(d + 0.7, 350, 238, 1.5); k(T.turn - 0.2, 356, 238, 1.5); k(T.turn + 1, 482, 230, 2.1); k(T.run - 0.5, 482, 230, 2.1); k(T.run + 0.4, 356, 236, 1.45); k(T.run + 2.4, 420, 236, 1.6); k(T.run + 6, 484, 236, 2.1); }
    const F = { x: lead + 46, y: 240, z: 1.7 }; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; if (t < K[0][0]) return F;
    const u = a === b ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0])); return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  // (nothing plays once the rain has stopped)
  song() { const t = this.clock(), T = this.T; return t < T.hush ? 'event' : t > T.shut + 0.6 ? 'event' : null; },

  // ---------------------------------------------------------------- the storm, and the hole in it
  hole(t) { const T = this.T, a = smooth(clamp((t - T.open) / 3, 0, 1)), b = smooth(clamp((t - T.shut) / 1.5, 0, 1)); return Math.pow(a, 1.5) * (1 - b); },
  // the rain's own clock: it runs down and stops, and starts again
  rainT(t) { const T = this.T, u = clamp((t - T.hush) / 1.1, 0, 1); return 60 + Math.min(t, T.hush) + 1.1 * (u - u * u / 2) + Math.max(0, t - T.shut); },
  holePath(q, k, t) {          // the edge of it: torn cloud, spreading from the eye
    const R = 470 * k, n = 130; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), r = R * (0.84 + 0.3 * bzNoise(c * 2.1 + 5, s * 2.1 + t * 0.35, 6)) + 18 * Math.min(1, k * 4) * (bzNoise(c * 8 + 20, s * 8 - t * 0.5, 8) - 0.5); q[i ? 'lineTo' : 'moveTo'](Math.round(RNIGHT.x + c * r * 1.15), Math.round(RNIGHT.y + s * r * 0.95)); } q.closePath();
  },
  outside(q, k, t, f) { if (k <= 0) { f(q); return; } if (k >= 0.97) return; q.save(); q.beginPath(); q.rect(-100, -100, 860, 580); this.holePath(q, k, t); q.clip('evenodd'); f(q); q.restore(); },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.go === 'walk' && !this.game && t >= T.c[0] - 0.4) this.phase = 'blade';
    if (this.phase === 'blade' && t > T.c[4] + (this.missed ? 0 : (WINDOWS[Settings.windows] || WINDOWS.normal).late)) this.settleBlade(null);
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.sounds(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus, G = this.game, k = this.hole(t); if (G && t - G.at < 0.3 && t >= G.at) { const a = 3 * (1 - (t - G.at) / 0.3); c.x += a * Math.sin(t * 95); c.y += a * 0.5 * Math.sin(t * 121); }
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use(this.F0); Stage.use(k > 0 ? this.F1 : this.F0); Light.amb = [0, 1, 2].map(i => lerp(FIELDS[this.F0].amb[i], FIELDS[this.F1].amb[i], k));          // (both painted before either is needed)
    const sp = {}; for (const q of this.kinds) { if (q !== 'hero') this.P[q] = this.place(q, t); sp[q] = this.sprite(q, t); }
    const g = Lens.begin(); Stage.draw(g);
    if (k > 0 && k < 0.97) Lens.chunky(q => this.outside(q, k, t, q => { q.drawImage(Stage.cache[this.F0].bg, -Stage.M, -Stage.M); FIELD_ANIM[this.F0].back(q, App.wall); }));
    if (k > 0 && this.F0 === 'hills' && this.past && this.past.sky) Lens.chunky(q => { q.save(); if (k < 0.97) { q.beginPath(); this.holePath(q, k, t); q.clip(); } rnightWing(q, t, this.past.sky.slice(-CN_WING.length)); q.restore(); });          // (his stars are over any road he is on)
    const E = this.himEye(t), dark = this.go === 'fight' ? (5 - this.openAt(t)) / 5 : 0, lights = []; if (E && t > T.hear && k > 0) lights.push({ x: E.x, y: E.y, r: 40, col: SHR_LT, a: 0.25 * this.himAlpha(t) }); if (T.star && t > T.star + 0.5) lights.push({ x: CNIGHT.star[0], y: CNIGHT.star[1], r: 60, col: SHR_LT, a: 0.5 }); if (G && t >= G.at && t < G.at + 0.2) lights.push({ x: 464, y: 250, r: 120, col: [255, 226, 200], a: 0.9 * (1 - (t - G.at) / 0.2) });
    Light.build(App.wall, lights); Light.apply(g);
    const him = t > T.open + 1.9 ? this.himAlpha(t) : 0;          // (he is not there until they have looked away)
    const all = this.kinds.filter(q => q !== 'shroud' || him > 0.01).map(q => ({ k: q, at: this.P[q], st: sp[q] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * (s.k === 'shroud' ? him : 1)); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: s.k === 'shroud' ? him : 1 }); }
    Lens.chunky(q => this.drawFx(q, t, E, dark));
    // the rain over it all: falling, hanging, and only outside the hole
    { const A = FIELD_ANIM[Stage.field]; g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; A.glow(g, App.wall); g.restore(); Lens.chunky(q => this.outside(q, k, t, q => FIELD_ANIM.ridge.front(q, this.rainT(t)))); g.imageSmoothingEnabled = false; g.drawImage(Stage.front, -Stage.M, -Stage.M); }
    if (dark > 0) Lens.chunky(q => this.drawDark(q, t, E, dark));
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); if (this.phase === 'blade' || (G && t < G.at + 0.5)) this.drawBlade(t); this.drawUI(t); uiEnd(ctx);
  },
  sounds(t) {
    const T = this.T, wet = t < T.hush || t > T.shut; if (wet && !(this.wetAt > t - 0.7 && this.wetAt <= t)) { this.wetAt = t; Sfx.play('cnRain', 0, { g: t > T.shut ? 1.3 : 1 }); }
    this.cue('hush', T.hush, 'cnStop'); this.cue('open', T.open + 0.1, 'cnOpen'); this.cue('see', T.hear, 'shrSee');
    if (this.go === 'fight') { this.cue('turn', T.turn + 0.1, 'shrPart'); this.cue('arm', T.arm + 0.1, 'rvSwish'); }
    T.c.forEach((c, i) => { if (t >= c && t < c + 0.4 && !this.cues['c' + i + this.go]) { this.cues['c' + i + this.go] = true; Sfx.play('shrClack', 0, { i }); } });
    if (this.game) { this.cue('cut', this.game.at, 'shrCut'); if (this.game.ok) { this.cue('held', this.game.at, this.game.clean ? 'guardClean' : 'guardGood'); this.cue('star', T.star, 'shrTwinkle'); } else this.cue('five', this.game.at + 0.02, 'shrFive'); this.cue('gone', T.gone, 'shrGone'); this.cue('back', T.shut, 'cnStop'); }
    if (this.go) this.cue('fade', this.out, 'whoosh');
  },
  drawFx(q, t, E, dark) {
    const T = this.T, G = this.game;
    if (E && t > T.hear && t < T.hear + 0.5) shrStar(q, E.x, E.y, 13 * Math.sin(Math.PI * clamp((t - T.hear) / 0.5, 0, 1)), t, 0);          // his eye opens
    if (G && t >= G.at) {
      const s = t - G.at;
      if (G.ok) {          // steel on steel, between them
        if (s < 0.36) { const x = 464, y = 250; shrStar(q, x, y, (G.clean ? 34 : 24) * (1 - s / 0.36), t, 0); for (let i = 0; i < 22; i++) { const a = -2.6 + hash2(i, 1, 2601) * 3.4, r = (14 + 46 * hash2(i, 2, 2601)) * easeOut(s / 0.36); for (let m = 0; m < 4; m++) shrPx(q, x + Math.cos(a) * (r - m), y + Math.sin(a) * (r - m) + 30 * s * s, SHX[Math.min(5, 1 + m + Math.floor(s * 8))]); } }
        if (t >= T.star) {          // and one star comes down out of the sky, and lies on the road
          const u = clamp((t - T.star) / 0.5, 0, 1), x = lerp(CNIGHT.star[0] + 46, CNIGHT.star[0], u * u), y = lerp(-20, CNIGHT.star[1], u * u); if (u < 1) for (let m = 0; m < 46; m++) shrPx(q, x + m * 0.15, y - m, SHX[Math.min(5, 1 + Math.floor(m / 9))]);
          else { const b = t - T.star - 0.5; if (b < 0.4) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 30 * easeOut(b / 0.4); shrPx(q, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, SHX[2 + Math.floor(b * 8)]); } }
          shrStar(q, x, y - 2, u < 1 ? 10 : 6 + 2 * Math.sin(t * 3), t, 0);
        }
      } else if (s < 0.5) {          // a line through all of them, and then they feel it
        const u = s / 0.5, w = Math.max(1, Math.round(4 * (1 - u))); for (let x = -40; x < 680; x++) { const m = Math.abs(x - 500) / 300; if (m > 1.1 || hash2(x >> 1, 3, 2603) < u * 1.2 - 0.2) continue; const y = 252 - (x - 500) * 0.07; q.fillStyle = SHX[Math.min(5, Math.floor(u * 4 + m))]; q.fillRect(x, Math.round(y - w / 2), 1, w); }
        for (const k of this.kinds) { const P = this.P[k]; if (k === 'shroud' || s < 0.06) continue; shrStar(q, P.x, 252 - (P.x - 500) * 0.07, 12 * (1 - u), t, 2); }
      }
    }
  },
  // each piece that shuts takes a fifth of the light. His eye goes last, and it doesn't go
  drawDark(q, t, E, k) {
    q.globalAlpha = Math.min(1, k * 1.02) * (k > 0.79 ? 1 : 0.94); q.fillStyle = SHR_NT; q.fillRect(-100, -100, 860, 580); q.globalAlpha = 1;
    if (!E) return; const p = this.seats.shroud.p, a = this.T.c[4], G = shrRig(p), d = this.himDir(t), n = Math.floor(this.openAt(t) + 0.5);
    for (let i = 0; i < 5; i++) { const c = G.pc[i]; if (i < n) shrPx(q, CNIGHT.him[0] + d * c.x, CNIGHT.him[1] + c.y, SHX[2], 1, 2); }
    const f = clamp((t - a) / 0.4, 0, 1); shrStar(q, E.x, E.y, 4 + (t > a ? 22 * Math.sin(Math.PI * f) : 0), t, 0);
  },

  // the five pieces along the bottom, going out one by one, and a ring that closes on the last: press as it shuts
  drawBlade(t) {
    const T = this.T, g = UI.g, G = this.game, c = T.c[4], x0 = AW / 2 - 68, y = AH - 62, a = smooth(clamp((t - T.c[0] + 0.4) / 0.25, 0, 1)) * (G ? 1 - smooth(clamp((t - G.at - 0.2) / 0.3, 0, 1)) : 1); if (a < 0.01) return;
    g.save(); g.globalAlpha = a; r2Panel(g, x0 - 26, y - 20, 188, 40, { lean: 10 });
    for (let i = 0; i < 5; i++) {
      const s = clamp((t - T.c[i] + 0.05) / 0.06, 0, 1), x = x0 + i * 34 - Math.round(5 * s), lit = s >= 1, hot = t >= T.c[i] && t < T.c[i] + 0.16, col = hot ? '#ffffff' : lit ? '#5a6488' : '#ffd6bc', edge = lit ? '#2b3154' : '#f58aa0';
      for (let j = -6; j <= 6; j++) { const w = 22 - Math.abs(j) * 0.4, o = 6 - Math.abs(j); g.fillStyle = Math.abs(j) > 4 ? edge : col; g.globalAlpha = a * (lit && !hot ? 0.9 : 0.75); g.fillRect(Math.round(x - 11 + o), y + j, Math.round(w - 4), 1); }
    }
    // the ring sets off as the fourth one shuts
    const r0 = T.c[3], u = clamp((t - r0) / (c - r0), 0, 1); g.globalAlpha = a;
    if (t > r0 && !G) uiRingBold(x0 + 4 * 34 - 1, y, 9 + 30 * (1 - u), u > 0.86 ? '#ffffff' : '#ffd6bc');
    if (G) uiText(G.ok ? (G.clean ? 'PERFECT' : 'BLOCKED') : this.missed ? 'TOO EARLY' : 'TOO LATE', AW / 2, y - 26, { color: G.ok ? '#fff3de' : '#f58aa0', align: 'center', font: 'M' });
    else r2Keys([['SPACE', 'block as the last piece shuts']], AW / 2 + 92, y + 34);
    g.restore();
  },
  drawUI(t) {          // (the base's, without its Skip keys while the sword is coming)
    if (this.phase === 'blade') { this.keysNow = () => []; } else this.keysNow = null;
    Crossroads.drawUI.call(this, t);
  },

  // ---------------------------------------------------------------- keys
  key(code) {
    const t = this.clock(), T = this.T;
    if (this.phase === 'blade') {          // (nothing counts until the ring is closing; after that, one press)
      if (!ACT_KEYS.has(code) || this.missed || t < T.c[3] + 0.12) return true; const d = t - T.c[4], W = WINDOWS[Settings.windows] || WINDOWS.normal;
      if (d < -W.good) { this.missed = true; Sfx.play('uiBack'); } else this.settleBlade(d); return true;
    }
    if (this.go === 'walk' && !this.game && (ACT_KEYS.has(code) || DODGE_KEYS.has(code))) {          // (skipping never lands on the sword: it stops a moment before)
      const stop = T.c[0] - 1.1;
      if (!DODGE_KEYS.has(code)) return this.readAhead(t, stop);
      this.t0 = App.wall - Math.max(t, stop); Sfx.play('uiBack'); return true;
    }
    return Crossroads.key.call(this, code);
  },
  end() { Light.amb = FIELDS[Stage.field].amb; Crossroads.end.call(this); },
});

// ---------------------------------------------------------------- the stars he leaves: one for every fight, gold or red, and they make a wing
const CN_WING = [[300, 122], [330, 111], [322, 117], [352, 117], [364, 103], [352, 92], [384, 106], [402, 89], [386, 75], [420, 93], [444, 78], [424, 62], [454, 83], [484, 69], [470, 54]], CN_BONES = [[0, 2], [2, 1], [2, 3], [1, 4], [4, 5], [3, 6], [5, 7], [7, 8], [6, 9], [8, 10], [10, 11], [9, 12], [11, 13], [13, 14]];
function rnightWing(q, t, L) {
  const has = i => i < L.length, col = i => (L[i] === 'w' ? ['#fff6d8', '#ffd27a', '#8a5a24'] : ['#ffd0d4', '#f0506a', '#6a1a30']);
  q.globalAlpha = 0.3; for (const [a, b] of CN_BONES) if (has(a) && has(b)) { const [x0, y0] = CN_WING[a], [x1, y1] = CN_WING[b], n = Math.hypot(x1 - x0, y1 - y0); for (let i = 5; i < n - 4; i += 2) faPx(q, lerp(x0, x1, i / n), lerp(y0, y1, i / n), '#c8b8e8'); } q.globalAlpha = 1;
  for (let i = 0; i < L.length; i++) { const [x, y] = CN_WING[i], c = col(i), tw = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9), r = i === L.length - 1 ? 5 + Math.round(2 * tw) : 3 + Math.round(tw); for (let m = 1; m <= r; m++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) faPx(q, x + a * m, y + b * m, m < 2 ? c[0] : m < r ? c[1] : c[2]); faPx(q, x, y, '#ffffff'); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) faPx(q, x + a, y + b, c[1]); }
}
if (typeof FIELD_ANIM !== 'undefined') { const b0 = FIELD_ANIM.ridgenight.back; FIELD_ANIM.ridgenight.back = function (q, t) { b0(q, t); const P = typeof nightPast === 'function' && nightPast(); if (P && P.sky) rnightWing(q, t, P.sky.slice(-CN_WING.length)); }; }

Object.assign(SOUNDS, {
  cnRain(S, t, o = {}) { const g = o.g || 1; S.noise(t, 1.5, { filter: 'bandpass', f0: 2600, f1: 2400, q: 0.5, gain: 0.05 * g, attack: 0.5 }); S.noise(t, 1.5, { filter: 'lowpass', f0: 500, f1: 420, gain: 0.07 * g, attack: 0.5 }); },
  cnStop(S, t) { S.noise(t, 1.1, { filter: 'lowpass', f0: 2600, f1: 120, gain: 0.12, attack: 0.02 }); S.tone(t, 1.6, { type: 'sine', f0: 98, f1: 49, gain: 0.14, attack: 0.1 }); },
  cnOpen(S, t) { S.noise(t, 2.8, { filter: 'bandpass', f0: 240, f1: 1200, q: 0.8, gain: 0.07, attack: 1.4 }); [[293.7, 0], [440, 0.5], [587.3, 1.0], [880, 1.5], [1174.7, 1.9], [1760, 2.2]].forEach(([f, d]) => S.tone(t + d, 3.4, { type: 'sine', f0: f, f1: f, gain: 0.03, attack: 0.7 })); for (let i = 0; i < 10; i++) S.tone(t + 1 + i * 0.17, 0.5, { type: 'sine', f0: 2093 + 340 * ((i * 7) % 9), f1: 2093 + 340 * ((i * 7) % 9), gain: 0.008, attack: 0.02 }); },
});
