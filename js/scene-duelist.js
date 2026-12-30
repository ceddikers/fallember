'use strict';
// THE DUELIST JOINS (plan 41 step 6, 2026-12-11): the act 2 meeting (EVENTS.duelistMeet, js/acts.js) played as a scene,
// in the style of the first campfire (js/campscene.js). The user: "more animated cutscenes with characters interacting
// w/ each other. Similar to the soup campfire one. But make sure movements and actions are smoothly animated to make
// it not give off a sense of cheap ... scenes flow naturally with normal talk should take priority."
//
// What happens, in Mistpine Hollow (the act's own field, its mist and its low sun):
//   - the hero and the mage come up the path. Ahead of them a masked fencer is holding off two Duskwings. One rears and
//     rakes at him; he slips back from the claws, spins all the way round and cuts it out of the air. The other one
//     backs off up into the mist. He finishes with a salute and a flick of the blade, and turns round to them;
//   - they talk: the mage loves the spin, he says how long it took him, the hero counts the Duskwings, the fencer walks
//     over, they're going the same way, and he holds out his hand. The hero steps in and shakes it. The mage asks about
//     the mask and gets a silly answer;
//   - the third Duskwing drops out of the mist behind him. Time slows right down, and the event's own two choices come
//     up over the scene, still playing: take the one behind him, or shout a warning;
//   - "Take the one behind him": "Get down." The hero runs at it, the fencer ducks, and the fight starts (as before).
//     "Shout a warning": "Behind you!" He spins round into a rising cut and brings it down, but its claws catch his arm
//     first (the cut the choice talks of). Then on to the map (as before).
// The choices and what they do are the event's own (EVENTS.duelistMeet.choices); the scene only plays before them and a
// short beat after each. Why the choice sits inside the scene and not on the event screen after it: the handshake has
// to come before the danger (nobody shakes hands with a Duskwing on their back), and the danger is what the choice is
// about, so the scene ends on the danger and the choice is taken right there, with no screen of text in between.
//
// Built on the campfire scene and the crossroads (js/crossroads.js): their walking (smoothPath, the hero's planted
// stride, castWalk), line timing (times, lineAt, at) and the hero's rig. Started from js/run.js (an event with
// scene: 'duelistMeet') through Cutscene.playAnim (js/cutscene.js). tools/scene-duelist.html plays and films it.

const DM = { V: 24, VC: 30, BAR: 22, SLOW: 0.1 };
// where things are (art pixels, feet)
const DMP = {
  heroIn: [[148, 252], [222, 251], [292, 250]], mageIn: [[118, 261], [196, 260], [264, 259]],
  heroStep: [[292, 250], [304, 250]],
  mageStep: [[264, 259], [280, 260]],
  duel: [406, 247], duelTo: [[406, 247], [372, 250], [329, 249]],
  dwA: [454, 251], dwB: [514, 236], dwC: [372, 244],
  heroRun: [[304, 250], [338, 254], [380, 253]],
};

const DuelistScene = Object.assign(Object.create(Crossroads), {
  seats: {}, P: {}, S: null, phase: null, sel: 0, then: null,

  // the script. who; mood (the talk face); id (for the acting); need: only said if they're here; pre: a pause first
  INTRO: [
    { id: 'win', who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: "feet", text: "Look at his feet! He's sliding right under them!" },
    { id: 'hey', who: 'duelist', tag: 'THE DUELIST', mood: 'smirk', friends: { mage: 'tilt' }, cueWord: "audience", text: 'Oh, hey. Sorry, didn\'t know I had an audience.' },
    { id: 'cool', who: 'mage', react: 'spark', mood: 'happy', friends: { hero: 'soft' }, cueWord: "fall", text: "How'd you do that turn? I thought you were going to fall!" },
    { id: 'pond', who: 'duelist', tag: 'THE DUELIST', mood: 'laughing', friends: { mage: 'soft' }, text: 'Honestly? Two winters of falling over on a frozen pond.' },
    { id: 'three', who: 'hero', mood: 'neutral', friends: { mage: 'look' }, cueWord: "three", text: "There were three of them. Where's the other one?" },
    { id: 'ran', who: 'duelist', tag: 'THE DUELIST', mood: 'neutral', text: "The little one ran off. It'll be back." },
    { id: 'up', who: 'duelist', tag: 'THE DUELIST', mood: 'neutral', text: "Are you headed up the mountain too?" },
    { id: 'top', who: 'hero', mood: 'determined', text: "All the way up. You?" },
    { id: 'same', who: 'duelist', tag: 'SIMON', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "watching", text: 'Same. I\'m Simon. Want to go together? I fight better when someone\'s watching.' },
    { id: 'sure', who: 'hero', mood: 'half', text: "{hero}. Sure. Just keep an eye out for that third one." },
    { id: 'mask', who: 'mage', mood: 'neutral', friends: { duelist: 'tilt' }, text: "I'm Sophie! Doesn't that mask make it harder to see?" },
    { id: 'sun', who: 'duelist', tag: 'SIMON', mood: 'sly', text: "I can see fine. Keeps the sun out of my eyes." },
    { id: 'fog', who: 'mage', mood: 'pout', friends: { hero: 'soft' }, cueWord: "fog", text: 'What sun? It\'s all fog!' },
  ],
  FIGHT: [{ id: 'down', who: 'hero', mood: 'shout', text: 'Get down.' }],
  WARN: [
    { id: 'behind', who: 'hero', mood: 'shout', text: 'Behind you!' },
    { id: 'ow', who: 'duelist', tag: 'SIMON', mood: 'hurt', text: 'Ow. Okay, didn\'t see that one.', pre: 0.2 },
  ],

  // ---------------------------------------------------------------- starting
  // s: the run; E: the event (its choices are what the scene offers); then(i): called at the end with the choice taken
  start(s, E, then) {
    const here = ['hero', 'duelist'].concat((s && s.party || []).map(p => p.kind));
    this.here = k => here.includes(k);
    this.kinds = ['hero', 'mage', 'duelist'].filter(k => this.here(k));
    this.E = E; this.CHOICES = E.choices; this.then = then; this.sel = 0; this.go = null; this.cues = {};
    this.seats = {}; this.P = {}; this.bowl = null; this.dw = {};
    this.LINES = this.cast(this.INTRO);
    this.plan();
    this.phase = 'intro'; this.tc = 0; this.w0 = App.wall; this.rateK = 1;
    if (typeof Fx !== 'undefined') Fx.clear();
  },
  cast(L) {
    const solo = !this.here('mage');
    return L.filter(l => this.here(l.who)).map(l => {
      if (solo && l.id === 'pond') return { ...l, text: "Did you see that turn? Two winters of falling over on a frozen pond." };
      if (solo && l.id === 'sun') return { ...l, text: "I'll see it coming this time." };
      return l;
    }).map(nameLine);
  },
  clock() { return this.tc; },
  li(id) { return this.LINES.findIndex(l => l.id === id); },
  // when the word of a line is said (a line not in this cast: never)
  atId(id, word) { const i = this.li(id); return i < 0 ? Infinity : this.at(i, word); },
  S_(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; },
  E_(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.walkH = -1.6; T.walkM = -1.2;
    // (lines that wait on the acting: the first after a second of quiet; the fencer's first once he has turned round;
    // the hero's answer while they shake; the mage's question once they let go)
    this.wait = (i, t) => {
      const id = this.LINES[i].id, S = this.S, E = this.E, prev = this.LINES[i - 1];
      if (i === 0) return Math.max(t, 2.7);
      if (prev && prev.id === 'win' || (id === 'hey' && T.cut == null)) { T.cut = (prev && prev.id === 'win' ? E[i - 1] : t) + 0.15; T.rk = T.cut - 1.05; T.fl = T.cut + 0.75; T.turn = T.cut + 2.55; }
      if (id === 'hey') return Math.max(t, T.turn + 0.55);
      if (id === 'up') { T.dWalk = E[i - 1] - 0.2; return Math.max(t, T.dWalk + 0.55); }
      if (id === 'same') return Math.max(t, T.dWalk + this.walkLen(DMP.duelTo, DM.VC) + 0.2);
      if (id === 'sure') {
        const j = this.li('same'), k = this.LINES[j].text.indexOf('I fight');
        T.offer = S[j] + this.C[j][k] - 0.25; T.step = T.offer + 0.3; T.grip = T.step + 0.95; T.rel = T.grip + 1.6;
        return Math.max(t, T.grip + 0.15);
      }
      if (id === 'mask') return Math.max(t, T.rel - 0.1);
      return t;
    };
    this.times(0, 0);
    if (T.cut == null) { T.cut = 4.5; T.rk = T.cut - 1.05; T.fl = T.cut + 0.75; T.turn = T.cut + 2.55; }
    if (T.dWalk == null) T.dWalk = T.turn + 6;
    if (T.offer == null) { T.offer = T.dWalk + 4; T.step = T.offer + 0.3; T.grip = T.step + 0.95; T.rel = T.grip + 1.6; }
    T.mStep = this.S_('mask') - 0.35;
    T.dive = this.E[this.LINES.length - 1] + 0.1;
    T.slow = T.dive + 0.82; T.choice = T.dive + 1.05;
    this.out = Infinity; this.len = Infinity;
  },
  // when each letter of each line shows (as the crossroads', a little quicker to read on: a scene of normal talk)
  times(i0, t) {
    const S = this.S, E = this.E, C = this.C;
    for (let i = i0; i < this.LINES.length; i++) {
      const L = this.LINES[i];
      t += L.pre || 0;
      if (this.wait) t = Math.max(t, this.wait(i, t));
      S[i] = t;
      const cps = (L.cps || 34) * textK(), at = []; let u = 0;
      for (let k = 0; k < L.text.length; k++) {
        at.push(u); u += 1 / cps;
        const ch = L.text[k], nx = L.text[k + 1];
        if (nx === ' ' && (ch === '.' || ch === '?' || ch === '!')) u += 0.3; else if (ch === ',') u += 0.14;
      }
      C[i] = at;
      t += u + 0.7 + L.text.split(' ').length * 0.13 + (L.hold || 0);
      E[i] = t; t += 0.25;
    }
    return t;
  },
  walkLen(pts, v) { const P = pts.length > 2 ? this.smoothPath(pts) : pts; let D = 0; for (let i = 1; i < P.length; i++) D += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return D / v + Math.min(0.4, D / v); },

  // after the choice: its lines on the end of the script, timed from now
  branch(go) {
    const t = this.tc, T = this.T, B = this.cast(go === 'fight' ? this.FIGHT : this.WARN), i0 = this.LINES.length;
    this.LINES = this.LINES.concat(B); this.go = go; T.b = t;
    this.wait = (i, u) => (this.LINES[i].id === 'ow' ? Math.max(u, T.b + 2.0) : u);
    const end = this.times(i0, t + 0.05);
    this.out = go === 'fight' ? T.b + 1.25 : Math.max(end + 0.2, T.b + 3.6); this.len = this.out + (go === 'fight' ? 0.7 : 1.0);
    this.phase = 'branch';
  },
  // how fast the scene runs now (real seconds to scene seconds): slowed right down as the Duskwing rears behind him,
  // held while the choice is up, and back up to speed once it's taken; stopped while Options are open
  rate() {
    if (typeof Options !== 'undefined' && Options.open) return 0;
    if (this.phase === 'intro') return lerp(1, DM.SLOW, smooth((this.tc - this.T.slow) / 0.22));
    if (this.phase === 'choose') return DM.SLOW;
    if (this.phase === 'branch') return lerp(DM.SLOW, 1, smooth((App.wall - this.pickW) / 0.3));
    return 1;
  },
  tick() {
    const dt = clamp(App.wall - this.w0, 0, 0.1); this.w0 = App.wall;
    this.tc += this.readStep(this.tc, dt * this.rate());
    const T = this.T;
    if (this.phase === 'intro' && this.tc >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.tc >= this.len) this.end();
  },

  // ---------------------------------------------------------------- moving about
  // a track of key poses: [[time reached, pose, how long it takes to get there, ease]], each from the one before
  keys(K, t) {
    let cur = K[0][1];
    for (let i = 1; i < K.length; i++) {
      const [tk, pk, d, e] = K[i];
      if (t >= tk) { cur = pk; continue; }
      if (!(d > 0)) return cur;          // (a key with no blend time holds what came before until it is reached: a NaN here hid him)
      const s = tk - d;
      if (t <= s) return cur;
      let u = (t - s) / d;
      u = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'lin' ? u : smooth(u);
      return poseMix(cur, pk, u);
    }
    return cur;
  },
  // a number along a track the same way: [[time, value, how long, ease]]
  num(K, t) { return this.keys(K.map(k => [k[0], { v: k[1] }, k[2], k[3]]), t).v; },

  place(k, t) {
    const T = this.T, P = (xy, dir, w) => Object.assign({ x: xy[0], y: xy[1], dir, gone: 0, on: 0 }, w || {});
    if (k === 'mage') {
      const w = t < T.mStep ? this.walk(t, T.walkM, DMP.mageIn, DM.V) : this.walk(t, T.mStep, DMP.mageStep, DM.V * 0.7);
      return P([w.x, w.y], 1, w);
    }
    if (k === 'duelist') {
      if (t < T.dWalk) return P([DMP.duel[0] + this.duelDx(t), DMP.duel[1]], this.duelDir(t));
      const w = this.walk(t, T.dWalk, DMP.duelTo, DM.VC); return P([w.x, w.y], this.duelDir(t), w);
    }
    return null;
  },
  // the fencer's feet slide back from the claws (a glide, both feet on the ground) and on in with the cut
  bout() { return this.T.rk - 5.3; },
  duelDx(t) { const T = this.T, b = this.bout(); return this.num([[0, 0], [b + 0.5, 0], [b + 0.75, -7, 0.22, 'out'], [b + 1.4, 0, 0.5], [b + 1.66, 0], [b + 2.0, 7, 0.34], [b + 2.8, 2, 0.6], [b + 3.05, 2], [b + 3.47, -7, 0.22, 'out'], [b + 3.66, 5, 0.14, 'in'], [b + 4.4, 0, 0.6], [T.rk + 0.05, -8, 0.3, 'out'], [T.cut + 0.02, 3, 0.4], [T.cut + 0.5, 2, 0.4]], t); },
  // which way he faces: at the Duskwings; through the spin and back; round to them; (warned) round to the one behind
  duelDir(t) {
    const T = this.T; let d = 1;
    if (t >= T.cut - 0.27 && t < T.cut - 0.12) d = -1;
    const b = this.bout(); if (t >= b + 1.78 && t < b + 1.93) d = -1;          // (the bout's spin: his back to them for a moment)
    if (t >= T.turn) d = -1;
    if (this.go === 'warn' && t >= T.b + 0.62) d = 1;
    return d;
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    if (k === 'duelist') return this.duelPose(t);
    if (k === 'mage') return this.magePose(t);
    return null;
  },
  breath(t, id) { return Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1; },

  magePose(t) {
    const T = this.T, ev = this.ev, up = this.up, C = this.P.mage, at = (id, w) => this.atId(id, w);
    const p = Object.assign({}, MAGE_POSES.idle);
    // walking: the body bobbing on her steps (her skirt is to the ground), leaning into it
    if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
    else p.drop += this.breath(t, 3);
    // "is he winning?": her free hand out at the fight, up on her toes to see over
    const pt = ev(t, this.S_('win') + 0.1, T.cut + 0.05, 0.35, 0.3);
    p.lEx += 4 * pt; p.lEy -= 4 * pt; p.lHx += 9 * pt; p.lHy -= 8 * pt; p.tip -= 3 * pt;
    // the cut: a start (back on her heels), then both hands up at her mouth
    const st = ev(t, T.cut - 0.02, T.cut + 0.3, 0.08, 0.3); p.lean -= 1.5 * st; p.tip -= 6 * st; p.drop -= st > 0.5 ? 1 : 0;
    const wow = ev(t, T.cut + 0.25, T.turn + 0.2, 0.3, 0.5);
    p.lEx += -1 * wow; p.lEy -= 6 * wow; p.lHx += -1 * wow; p.lHy -= 9 * wow; p.tip -= 2 * wow;
    // "No, that was so cool!": two little bounces on her toes, her hands together up at her chin; "How do you...":
    // her free hand drawing a circle (the spin)
    const cool = ev(t, this.S_('cool') - 0.05, this.atId('cool', 'How') - 0.05, 0.2, 0.3), q = t - this.S_('cool');
    p.lEy -= 7 * cool; p.lHy -= 11 * cool; p.lHx += 1 * cool; p.rHy -= 3 * cool; p.by -= 2 * cool; p.tip -= 4 * cool;
    p.drop -= cool * 1.6 * Math.max(0, Math.sin(q * TAU * 1.7)) ** 2 * (q < 1.2 ? 1 : 0);
    const spin = ev(t, at('cool', 'How') - 0.05, this.E_('cool') - 0.2, 0.3, 0.4), sa = (t - at('cool', 'How')) * TAU * 0.9;
    p.lEx += 4 * spin; p.lEy -= 5 * spin; p.lHx += spin * (7 + 3 * Math.cos(sa)); p.lHy -= spin * (12 + 3 * Math.sin(sa)); p.lean += spin;
    // she laughs at the frozen pond
    const lg = ev(t, at('pond', 'frozen') - 0.1, this.E_('pond') + 0.3, 0.2, 0.4); p.tip += 3 * lg; p.drop += lg > 0.3 && Math.floor(t * 7) % 2 ? 1 : 0;
    // she looks up into the mist with them
    const mist = ev(t, at('three', 'three') - 0.2, this.atId('ran', 'It') + 0.2, 0.4, 0.5); p.tip -= 8 * mist; p.look = mist > 0.5 ? 1 : p.look;
    // the handshake: up on her toes, watching it
    const hs = ev(t, T.step + 0.2, T.rel + 0.2, 0.4, 0.4); p.lean += 1 * hs; p.tip -= 2 * hs;
    // the mask: she leans right in, head on one side; "It's really foggy": her free hand turned up at the mist
    const mk = ev(t, this.S_('mask') - 0.2, this.E_('sun') + 0.2, 0.4, 0.4); p.lean += 2 * mk; p.tip += 6 * mk;
    const fog = ev(t, this.S_('fog') - 0.1, T.dive + 0.5, 0.3, 0.4);
    p.lEx += 5 * fog; p.lEy -= 1 * fog; p.lHx += 10 * fog; p.lHy -= 3 * fog; p.tip -= 4 * fog; p.lean -= 1 * fog;
    // the Duskwing behind him: she sees it first, hugs the book tight and shrinks back
    const fr = up(t, T.dive + 0.55, 0.3) * (this.go === 'warn' ? 1 - up(t, T.b + 1.6, 0.6) : 1);
    p.fear = 0.9 * fr; p.bx -= 3 * fr; p.by -= 2 * fr; p.br += 14 * fr; p.lean -= 2 * fr; p.tip -= 6 * fr;
    // taking it on: the book open, her free hand up with light in it
    if (this.go === 'fight') { const r = up(t, T.b + 0.2, 0.35); Object.assign(p, poseMix(p, Object.assign({}, MAGE_POSES.ready, { fear: 0 }), r)); }
    return p;
  },

  duelPose(t) {
    const T = this.T, ev = this.ev, up = this.up, C = this.P.duelist, at = (id, w) => this.atId(id, w), bt = this.bout();
    const D = DUEL_POSES, wk0 = o => Object.assign(castPose(o), { wk: 0 });
    const STAND = wk0(D.idle); STAND.lHx = -4; STAND.lHy = -14;
    const READY = castPose(D.ready);
    // (a slip back from the claws: the weight thrown onto the back foot, the blade drawn in)
    const SLIP = castPose(Object.assign({}, D.slip, { adv: 0 }));
    // the flourish: the blade up before his face, held, then flicked down and out to the side, the point low
    const SAL = castPose(Object.assign({}, D.salute, { wk: 0 }));
    const FLICK = wk0(Object.assign({}, D.idle, { rEx: 3, rEy: -16, rHx: 8, rHy: -13, wa: 52, lHx: -4, lHy: -14 }));
    const TURN = wk0(Object.assign({}, D.spMid, { adv: 0, drop: -1, wa: -70 }));
    let p = this.keys([
      [0, READY],
      // (2026-12-11, the user: "make the cutscene have the duelist like actually spinning and fighting as hero and
      // mage approach") the bout they walk up on: B lunges and he glides back into a rising parry; he spins into A
      // and cuts its wing; A rakes, he slips back and runs it through the guard with a lunge; then the last rake below
      [bt + 0.45, READY],
      [bt + 0.7, castPose(D.riG), 0.22, 'out'],
      [bt + 0.78, castPose(D.ri), 0.08, 'in'],
      [bt + 1.05, castPose(D.riF), 0.27, 'out'],
      [bt + 1.45, READY, 0.4],
      [bt + 1.68, castPose(D.spG), 0.23],
      [bt + 1.86, castPose(D.spMid), 0.1, 'in'],
      [bt + 1.92, castPose(D.spMid), 0.06],
      [bt + 1.98, castPose(D.sp), 0.06, 'in'],
      [bt + 2.3, castPose(D.spF), 0.32, 'out'],
      [bt + 2.8, READY, 0.5],
      [bt + 3.25, castPose(Object.assign({}, D.slip, { adv: 0 })), 0.22, 'out'],
      [bt + 3.52, castPose(D.thG), 0.22],
      [bt + 3.64, castPose(D.th), 0.1, 'in'],
      [bt + 3.95, castPose(D.thF), 0.3, 'out'],
      [bt + 4.35, READY, 0.4],
      [T.rk - 0.3, READY],
      [T.rk + 0.05, SLIP, 0.3, 'out'],
      [T.cut - 0.3, castPose(D.spG), 0.28],
      [T.cut - 0.2, castPose(D.spMid), 0.1, 'in'],
      [T.cut - 0.07, castPose(D.spMid), 0.13],
      [T.cut, castPose(D.sp), 0.07, 'in'],
      [T.cut + 0.3, castPose(D.spF), 0.3, 'out'],
      [T.fl, castPose(D.settle), 0.45],
      [T.fl + 0.5, SAL, 0.45],
      [T.fl + 1.15, SAL, 0.65],
      [T.fl + 1.3, FLICK, 0.15, 'out'],
      [T.turn - 0.2, FLICK, 0.4],
      [T.turn - 0.02, TURN, 0.25],
      [T.turn + 0.4, STAND, 0.42],
    ], t);
    p = Object.assign({}, p);
    // on guard: the point turning small circles at them; a breath
    const guard = (1 - up(t, T.rk - 0.4, 0.3)) * (1 - ev(t, bt + 0.4, bt + 4.3, 0.15, 0.35));
    p.wa += 4 * guard * Math.sin(t * 3.3); p.rHy -= 1.2 * guard * Math.sin(t * 3.3 + 1.2); p.rHx += 1.2 * guard * Math.cos(t * 3.3);
    // the flick overshoots past where it stops, the wrist settling
    p.wa += 14 * ev(t, T.fl + 1.3, T.fl + 1.55, 0.05, 0.3);
    // the turn: a dip as he comes round
    p.drop += 1.2 * ev(t, T.turn + 0.1, T.turn + 0.35, 0.12, 0.25);
    if (t > T.turn) p.drop += this.breath(t, 2) * (C.on > 0.1 ? 0 : 1);

    // ---- talking (facing them)
    // "Oh, hey.": his chin up; "Sorry...": the half bow to her, the blade swept out behind (over and behind him)
    p.tip -= 5 * ev(t, this.S_('hey') - 0.1, at('hey', 'Sorry') - 0.1, 0.2, 0.3);
    const BOW = castPose(Object.assign({}, D.bow, { wa: D.bow.wa - 360, wk: 0 })), bow = ev(t, at('hey', 'audience') - 0.2, this.E_('hey') + 0.15, 0.4, 0.45);
    p = poseMix(p, BOW, bow * 0.85);
    // "Honestly?": a shrug, free hand open; "falling over": the hand tips over; he laughs at himself
    const hon = ev(t, this.S_('pond') - 0.1, at('pond', 'Two') + 0.1, 0.25, 0.3);
    p.lHx += 9 * hon; p.lHy -= 6 * hon; p.lEx += 4 * hon; p.lEy -= 1 * hon; p.tip -= 4 * hon; p.drop += hon > 0.5 ? 1 : 0;
    const fall = ev(t, at('pond', 'falling') - 0.1, at('pond', 'frozen') + 0.2, 0.2, 0.35), fq = clamp((t - at('pond', 'falling')) / 0.6, 0, 1);
    p.lHx += fall * (8 - 3 * fq); p.lHy -= fall * (10 - 8 * fq); p.lEx += 4 * fall; p.lEy -= 2 * fall;
    const laugh = ev(t, at('pond', 'frozen') - 0.05, this.E_('pond') + 0.2, 0.2, 0.4);
    p.tip -= 7 * laugh; p.lean -= 1 * laugh; p.drop += laugh > 0.3 && Math.floor(t * 8) % 2 ? 1 : 0;
    // "There were three of them.": he looks up into the mist with the hero; "one ran off": a thumb over his shoulder
    const look = ev(t, at('three', 'three') - 0.1, this.atId('ran', 'It') + 0.1, 0.35, 0.4); p.tip -= 9 * look;
    const thumb = ev(t, at('ran', 'one') - 0.1, at('ran', 'It') + 0.3, 0.25, 0.35);
    p.lEx -= 4 * thumb; p.lEy -= 7 * thumb; p.lHx -= 4 * thumb; p.lHy -= 12 * thumb; p.tip += 4 * thumb;
    // walking over, the blade carried up on his shoulder
    this.castWalk(p, C.gone, C.on);
    const carry = ev(t, T.dWalk - 0.1, T.rel + 0.5, 0.3, 0.5);
    p.wa = lerp(p.wa, -128, carry); p.rHy -= 3 * carry; p.rEy -= 1 * carry;
    // "Want to go together?": his free hand held out to the hero; the hero's hand meets it, and they shake
    const off = ev(t, T.offer, T.rel, 0.45, 0.45), hh = this.seats.hero && this.seats.hero.hands, H = this.P.hero;
    if (off > 0 && hh && H) {
      // (the meeting point: in front of him until the hero's hand gets there, then the hero's hand)
      const g = up(t, T.grip - 0.25, 0.25), mx = C.x - 11, my = C.y - 21;
      const hx = lerp(mx, H.x + hh.R.x, g), hy = lerp(my, H.y + hh.R.y, g);
      this.reach(p, 'l', off, C, hx, hy);
      p.lean += 1 * off; p.tip += 3 * off;
    }
    // laughing at "Just keep up."
    const kl = ev(t, at('sure', 'keep') + 0.1, this.E_('sure') + 0.3, 0.2, 0.4); p.tip -= 6 * kl; p.drop += kl > 0.3 && Math.floor(t * 8) % 2 ? 1 : 0;
    // "Sun gets in my eyes.": two fingers up to the mask, setting it straight; "It's really foggy": an open hand, caught
    const mk = ev(t, this.S_('sun') - 0.25, this.E_('sun') - 0.2, 0.35, 0.45);
    p.lEx += (4 - p.lEx) * mk; p.lEy += (-25 - p.lEy) * mk; p.lHx += (3 - p.lHx) * mk; p.lHy += (-31 - p.lHy) * mk; p.tip -= 4 * mk;
    const caught = ev(t, this.atId('fog', 'fog!') - 0.1, T.dive + 2, 0.3, 0.4);
    p.lHx += 7 * caught; p.lHy -= 4 * caught; p.lEx += 3 * caught; p.tip -= 3 * caught; p.lean -= 1 * caught;

    // ---- after the choice
    if (this.go === 'fight') {
      // "Get down.": he drops low as the hero goes past him, the blade up over his head
      const dn = up(t, T.b + 0.25, 0.22);
      p.drop += 8 * dn; p.lean += 3 * dn; p.tip += 10 * dn; p.wa = lerp(p.wa, -100, dn); p.ff += 2 * dn; p.fb -= 2 * dn;
    }
    if (this.go === 'warn') {
      // "Behind you!": round on his toes (the blade straight up as he turns), down into a crouch with it trailing
      // behind his hip, and up through a rising cut into a hop; its claws catch his arm on the way; he lands holding it
      const b = T.b;
      p = this.keys([
        [0, p],
        [b + 0.62, castPose(Object.assign({}, D.spMid, { adv: 0 })), 0.32],
        [b + 0.82, castPose(Object.assign({}, D.riG, { adv: 0 })), 0.2, 'in'],
        [b + 0.92, castPose(Object.assign({}, D.riG, { adv: 0 })), 0.1],
        [b + 1.0, castPose(Object.assign({}, D.ri, { adv: 0 })), 0.08, 'in'],
        [b + 1.25, castPose(Object.assign({}, D.riF, { adv: 0 })), 0.25, 'out'],
        [b + 1.6, castPose(Object.assign({}, D.settle, { adv: 0, air: 0 })), 0.35, 'in'],
        [b + 2.1, wk0(Object.assign({}, D.idle, { lEx: 4, lEy: -20, lHx: 6, lHy: -19, tip: 6, lean: 1 })), 0.5],
      ], t);
      p = Object.assign({}, p);
      // the claws across his arm: thrown back for a moment
      const hit = ev(t, b + 0.86, b + 0.95, 0.04, 0.1); p.lean -= 2 * hit; p.tip -= 8 * hit; p.drop += 1.5 * hit;
      p.drop += 1.4 * ev(t, b + 1.56, b + 1.66, 0.06, 0.25);          // (he lands)
      const ow = ev(t, this.S_('ow') - 0.1, this.len, 0.3, 0.3); p.tip -= 3 * ow;
    }
    return p;
  },

  // the smear behind his blade as it cuts (from where the swing began)
  smearOf(t) {
    const T = this.T, D = DUEL_POSES, W = (a, L, from) => (t >= a && t < L + 0.12 ? { from: castPose(from), tail: easeOut(clamp((t - L) / 0.12, 0, 1)), seed: Math.round(a * 10), tones: DUEL_SMEAR } : null);
    const b = this.bout();
    return W(T.cut - 0.07, T.cut, D.spMid) || W(b + 0.7, b + 0.78, D.riG) || W(b + 1.92, b + 1.98, D.spMid) || W(b + 3.55, b + 3.64, D.thG) || (this.go === 'warn' ? W(T.b + 0.92, T.b + 1.0, D.riG) : null);
  },

  // ---------------------------------------------------------------- the hero
  heroAt(t) {
    const T = this.T, H = this.HERO, { pz, stn } = GC, ev = this.ev, up = this.up, at = (id, w) => this.atId(id, w);
    const SIDE_L = { f: 2, s: -8, u: 70 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 });
    // where he is: walking up; a step in to shake hands; (fight) running at the Duskwing
    let w;
    if (this.go === 'fight' && t > T.b + 0.3) w = this.walk(t, T.b + 0.3, DMP.heroRun, 90);
    else if (t >= T.step) w = this.walk(t, T.step, DMP.heroStep, DM.V * 0.8);
    else w = this.walk(t, T.walkH, DMP.heroIn, DM.V);
    const S = this.heroStride(w.gone, w.on);
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * w.on * sw; p.hLf -= 2 * w.on * sw;
    // "There were three of them.": his near hand up at the mist, the three fingers' worth of pointing
    const pt = ev(t, at('three', 'There') - 0.2, at('three', 'them') + 0.5, 0.35, 0.4);
    if (pt > 0) p = poseMix(p, flat(S.st, { f: 22, s: 3, u: 130 }, SIDE_L, 0.0), pt);
    // a nod for "All the way up."
    p.leanF += 0.12 * ev(t, at('top', 'way') - 0.1, at('top', 'up') + 0.1, 0.12, 0.2);
    // the handshake: his hand out as he steps in, gripped, two shakes, let go
    const hs = ev(t, T.step + 0.1, T.rel + 0.15, 0.55, 0.45);
    if (hs > 0) {
      const sh = ev(t, T.grip + 0.1, T.grip + 1.0, 0.1, 0.15) * Math.sin((t - T.grip - 0.1) * TAU * 2.2);
      p = poseMix(p, flat(S.st, { f: 32, s: 2, u: 78 + 5 * sh }, SIDE_L, 0.08), hs);
    }
    // the Duskwing: his hand goes to his sword
    const draw = up(t, T.dive + 0.6, 0.3) * (this.go === 'warn' ? 1 - up(t, T.b + 1.8, 0.6) : 1);
    if (draw > 0 && this.go !== 'fight') p = poseMix(p, flat(S.st, { f: 6, s: -5, u: 74 }, SIDE_L, 0.1), draw);
    // "Behind you!": his arm thrown out at it
    if (this.go === 'warn') { const sh = ev(t, T.b + 0.02, T.b + 1.2, 0.12, 0.4); p = poseMix(p, flat(S.st, { f: 40, s: 2, u: 112 }, SIDE_L, 0.18), sh); }
    if (this.go === 'fight') p.leanF += 0.15 * up(t, T.b + 0.2, 0.2);
    const br = Math.sin(t * TAU / 3.4); p.stt += br * 0.3;
    return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.05, ladle: null, glance: false };
  },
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
    this.P.hero = { x: h.x, y: h.y, dir: 1, h };
    const tick = Math.floor(t * 30);
    if (S.tick !== tick || !S.f) {
      S.tick = tick;
      const f = gcFrameInfo(h.p, r.J, t, false, S.mem);
      f.sheathed = true;
      if (r.gaitOn) { f.stance = 'run'; f.gait = Math.floor(r.phase * 8) % 8; }
      S.f = f; S.J = r.J;
    }
    const key = [S.tick, S.f.dB, S.f.dH, Looks.key('hero')].join();
    if (key !== S.key) { S.key = key; GC.hunterFrame(S.st, S.J, heroSwordPal(), S.f, { rim: '#ffd6a8', post: (st, hands) => { if (hands) S.hands = hands; } }); }
    return S.st;
  },

  // ---------------------------------------------------------------- the fencer's sprite (with his blade's smear)
  sprite(kind, t) {
    if (kind === 'hero') return this.heroSprite(t);
    const S = this.seats[kind] = this.seats[kind] || { v: { x: 0, y: 0, lift: 0, art: ART[kind] }, st: {}, m: {} };
    const A = S.v.art, C = this.P[kind];
    S.v.x = C.x; S.v.y = C.y;
    const p = this.listeningPose(kind, t, this.pose(kind, t)), cloth = View.clothOf(S.v, p, t), sm = kind === 'duelist' ? this.smearOf(t) : null;
    S.p = p;
    const key = Object.values(p).map(n => Math.round(n * 4)).join() + (cloth ? '|' + cloth.key : '') + (sm ? '|' + Math.round(sm.tail * 20) + '|' + Math.round(t * 60) : '');
    if (key !== S.key) { A.draw(p, S.st, { cloth, smear: sm }); S.key = key; S.flip = null; }
    if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; }
    return S.st;
  },

  // ---------------------------------------------------------------- the Duskwings
  // A: rakes at him and is cut down; B: backs off up into the mist; C: drops in behind him at the end
  dwState(id, t) {
    const T = this.T, A = ART[artOf('duskwing')], P = A.poses, Q = n => P[n] || P.idle, idle = Object.assign({}, Q('idle'));
    const fallAt = (t0, x, y) => {
      const F = FALL.duskwing, s = t - t0, K = F.keys.map(k => [t0 + k[0], Q(k[1]), Math.max(0.001, k[2]), k[3]]);
      const p = this.keys([[0, idle]].concat(K), t), d = F.at({}, Math.max(0, s));
      // (thrown back off the blade as it stalls, so it comes down clear of him)
      return { x: x + d.dx + 36 * easeOut(clamp(s / 0.5, 0, 1)), y, dy: d.dy, p, a: 1 - clamp((s - F.len - F.lie) / 0.6, 0, 1), fall: true };
    };
    if (id === 'A') {
      const [x, y] = DMP.dwA;
      if (t >= T.cut) return fallAt(T.cut, x, y);
      const b = this.bout(), hitX = this.num([[0, 0], [b + 1.98, 0], [b + 2.12, 11, 0.14, 'out'], [b + 2.9, 0, 0.6], [b + 3.25, -5, 0.25, 'in'], [b + 3.66, -5], [b + 3.8, 9, 0.14, 'out'], [b + 4.5, 0, 0.5]], t);
      const p = this.keys([[0, idle], [b + 1.98, idle], [b + 2.1, Q('flare'), 0.12, 'out'], [b + 2.7, idle, 0.45], [b + 3.0, Q('rakeBack'), 0.28], [b + 3.24, Q('rakeTop'), 0.22], [b + 3.4, Q('rake1'), 0.12, 'in'], [b + 3.78, Q('flare'), 0.16, 'out'], [b + 4.3, idle, 0.45], [T.rk - 0.55, Q('rakeBack'), 0.4], [T.rk - 0.22, Q('rakeTop'), 0.3], [T.rk, Q('rake1'), 0.12, 'in'], [T.rk + 0.25, Q('rake1F'), 0.25, 'out'], [T.cut - 0.25, Q('flare'), 0.5]], t);
      return { x: x + hitX, y, dy: 0, p, idle: (t < T.rk - 0.9 ? 1 - up01(t, T.rk - 1.3, 0.4) : 0) * (1 - this.ev(t, b + 1.95, b + 4.25, 0.08, 0.3)) };
    }
    if (id === 'B') {
      const [x, y] = DMP.dwB, go = this.up(t, T.cut + 0.5, 2.6), k = go * go, b = this.bout();
      const lx = this.num([[0, 0], [b + 0.2, 0], [b + 0.76, -50, 0.5, 'in'], [b + 0.96, -36, 0.2, 'out'], [b + 1.8, 0, 0.8]], t);
      const p = this.keys([[0, idle], [b + 0.15, idle], [b + 0.4, Q('rakeBack'), 0.25], [b + 0.62, Q('rakeTop'), 0.22], [b + 0.78, Q('rake1'), 0.12, 'in'], [b + 0.98, Q('flare'), 0.2, 'out'], [b + 1.9, idle, 0.6], [T.cut + 0.55, Q('flare'), 0.3], [T.cut + 1.0, Q('flyOut'), 0.45]], t);
      return { x: x + lx + 120 * k, y: y - 6 * k, dy: -70 * k, p, a: 1 - smooth((t - T.cut - 1.4) / 1.6), idle: (1 - this.up(t, T.cut + 0.4, 0.3)) * (1 - this.ev(t, b + 0.18, b + 1.85, 0.12, 0.4)) };
    }
    if (id === 'C') {
      // down a slant out of the mist, wings folded; thrown open over him; reared up roaring (ARRIVE.duskwing's way in)
      const [x, y] = DMP.dwC, s = t - T.dive;
      if (s < 0) return null;
      const D = 0.6, k = s < D ? (s / D) ** 1.6 : 1, b = s < D ? 0 : easeOut(clamp((s - D) / 0.3, 0, 1));
      let px = s < D ? lerp(x + 150, x + 18, k) : lerp(x + 18, x, b), dy = s < D ? lerp(-190, -18, k) : -18 * (1 - b);
      const K = [[0, Q('lfDart')], [T.dive + 0.6, Q('lfDart'), 0.01], [T.dive + 0.76, Q('lfOpen'), 0.16, 'out'], [T.dive + 1.0, Q('lfRear'), 0.24]];
      if (this.go === 'warn') {
        const b0 = T.b;
        K.push([b0 + 0.62, Q('rakeTop'), 0.4], [b0 + 0.86, Q('rake1'), 0.12, 'in']);
        if (t >= b0 + 1.0) return fallAt(b0 + 1.0, x, y);
      }
      if (this.go === 'fight') K.push([T.b + 0.9, Q('rakeBack'), 0.5]);
      return { x: px, y, dy, p: this.keys(K, t), a: smooth(s / 0.25) };
    }
    return null;
  },
  dwSprite(id, t) {
    const D = this.dwState(id, t); if (!D) return null;
    const A = ART[artOf('duskwing')], S = this.dw[id] = this.dw[id] || { st: {}, mem: {} };
    const p = Object.assign({}, D.p);
    if (D.idle > 0 && A.idle) { const q = Object.assign({}, p); A.idle(q, t, { A: 1, B: 2, C: 3 }[id], { aimed: false }); for (const c in q) if (typeof q[c] === 'number') p[c] = lerp(p[c], q[c], D.idle); }
    if ('beat' in p) p.beat = Math.floor(t * 24) / 24 + { A: 0.1, B: 0.47, C: 0.8 }[id];
    const key = Object.values(p).map(n => (typeof n === 'number' ? Math.round(n * 8) : n)).join();
    if (key !== S.key) { A.draw(p, S.st, {}); S.key = key; }
    return { st: S.st, x: D.x, y: D.y + D.dy, floor: D.y, a: D.a === undefined ? 1 : D.a };
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    if (this.camFix) return this.camFix;          // (tools/scene-duelist.html &cam=x,y,z: a fixed camera, for looking)
    const T = this.T, S_ = id => this.S_(id);
    const keys = [
      [0, { x: 358, y: 220, z: 2.0 }],
      [T.cut + 0.4, { x: 354, y: 221, z: 2.1 }],
      [T.turn + 0.6, { x: 320, y: 223, z: 2.25 }],
      [Math.min(S_('three'), T.dWalk) - 0.3, { x: 320, y: 223, z: 2.25 }],
      [S_('three') + 0.6, { x: 346, y: 212, z: 2.25 }],
      [T.dWalk + 0.4, { x: 336, y: 222, z: 2.4 }],
      [T.offer + 0.4, { x: 318, y: 227, z: 2.8 }],
      [T.rel + 0.2, { x: 318, y: 227, z: 2.8 }],
      [S_('mask') + 0.6, { x: 314, y: 226, z: 2.6 }],
      [T.dive + 0.2, { x: 316, y: 226, z: 2.6 }],
      [T.dive + 1.0, { x: 350, y: 200, z: 1.85 }],
    ].filter(k => isFinite(k[0])).sort((a, b) => a[0] - b[0]);
    if (this.go === 'warn') keys.push([T.b + 0.3, { x: 350, y: 200, z: 1.85 }], [T.b + 1.4, { x: 346, y: 216, z: 2.4 }]);
    if (this.go === 'fight') keys.push([T.b + 0.2, { x: 350, y: 200, z: 1.85 }], [T.b + 1.4, { x: 362, y: 214, z: 2.3 }]);
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- one frame
  draw(ctx) { this.tick(); if (this.phase) this.render(ctx, this.tc); },
  render(ctx, t) {
    this.t = t;
    const T = this.T;
    this.sounds(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('mere');          // (2026-12-11, the user: on an actual frozen pond, the Frozen Mere)
    Lens.focus = 450;          // (sharp where they stand; the hollow behind them soft)
    const g = Lens.begin();
    Stage.draw(g);
    Light.build(App.wall, []);
    Light.apply(g);
    // the people, then the Duskwings; back to front
    const all = [];
    for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); const st = this.sprite(k, t); if (st && st.w) all.push({ k, at: this.P[k], st, flip: false, a: 1 }); }
    const beat = this.stageReaction(t, all);
    for (const id of ['A', 'B', 'C']) { const d = this.dwSprite(id, t); if (d && d.st.w && d.a > 0.01) all.push({ k: 'dw' + id, at: { x: d.x, y: d.floor }, yDraw: d.y, st: d.st, a: d.a }); }
    all.sort((a, b) => a.at.y - b.at.y);
    Lens.chunky(q => Fx.drawFloor(q, t));
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * s.a * (s.k.startsWith('dw') ? 0.6 : 1)); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw == null ? s.at.y : s.yDraw, { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: s.a }); }
    Lens.chunky(q => Fx.draw(q, t));
    this.drawReaction(beat); Stage.drawFront(g);
    // slowed: the light dims a little round the edges
    const sl = this.phase === 'intro' ? smooth((t - T.slow) / 0.25) : this.phase === 'choose' ? 1 : this.phase === 'branch' ? 1 - smooth((App.wall - this.pickW) / 0.3) : 0;
    Lens.end(ctx, { tilt: 0.6 });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t, sl); uiEnd(ctx);
  },
  // sounds and sparks, each once as its moment passes
  sounds(t) {
    const T = this.T, A = DMP.dwA;
    const b = this.bout(), D0 = DMP.duel, sp = (x, y, t0, n) => Fx.sparks({ x, y, t0, n, tones: DUEL_SMEAR.slice(0, 3) });
    this.cue('bLunge', b + 0.35, 'dScreech');
    this.cue('bRake', b + 0.6, 'dFlap');
    this.cue('parry', b + 0.78, 'guardClean', () => sp(D0[0] + 18, D0[1] - 34, b + 0.78, 6));
    this.cue('bSpin', b + 1.8, 'whoosh');
    this.cue('bWing', b + 1.98, 'hitGood', () => { Fx.slash({ x: DMP.dwA[0] - 4, y: DMP.dwA[1] - 30, t0: b + 1.98, dir: 1, ang: 20, tones: DUEL_SMEAR.slice(0, 3) }); sp(DMP.dwA[0] - 2, DMP.dwA[1] - 30, b + 1.98, 5); });
    this.cue('aRake', b + 3.2, 'dFlap');
    this.cue('aSlip', b + 3.3, 'skate');
    this.cue('lunge', b + 3.64, 'ting', () => sp(DMP.dwA[0] - 14, DMP.dwA[1] - 28, b + 3.64, 5));
    this.cue('rkScreech', T.rk - 0.5, 'dScreech');
    this.cue('rk', T.rk, 'dFlap');
    this.cue('slip', T.rk + 0.02, 'skate');
    this.cue('spin', T.cut - 0.25, 'whoosh');
    this.cue('cut', T.cut, 'hitClean', () => { Fx.slash({ x: A[0] - 6, y: A[1] - 34, t0: T.cut, dir: 1, tones: DUEL_SMEAR.slice(0, 3) }); Fx.sparks({ x: A[0] - 4, y: A[1] - 32, t0: T.cut, n: 7, tones: DUEL_SMEAR.slice(0, 3) }); });
    this.cue('aDown', T.cut + 0.58, 'thud', () => { Fx.dust({ x: A[0] - 16, y: A[1], dir: 1, n: 6, t0: T.cut + 0.58 }); Fx.dust({ x: A[0] + 20, y: A[1], dir: -1, n: 5, t0: T.cut + 0.58 }); });
    this.cue('bScreech', T.cut + 0.6, 'dScreech');
    this.cue('flick', T.fl + 1.3, 'ting');
    this.cue('turn', T.turn, 'step');
    this.cue('dive', T.dive, 'dDive');
    this.cue('open', T.dive + 0.62, 'dFlap', () => Fx.dust({ x: DMP.dwC[0], y: DMP.dwC[1], dir: -1, n: 4, t0: T.dive + 0.62 }));
    this.cue('roar', T.dive + 0.85, 'dScreech');
    if (this.go === 'warn') {
      const b = T.b, C = DMP.dwC;
      this.cue('wSpin', b + 0.6, 'whoosh');
      this.cue('wClaw', b + 0.88, 'hurt', () => { const D = (this.P && this.P.duelist) || { x: DMP.duelTo[2][0], y: DMP.duelTo[2][1] }; Fx.sparks({ x: D.x + 4, y: D.y - 22, t0: b + 0.88, n: 5, tones: ['#ffffff', '#ff9a8a', '#b8283a'] }); });
      this.cue('wCut', b + 1.0, 'hitClean', () => { Fx.slash({ x: C[0] - 4, y: C[1] - 40, t0: b + 1.0, dir: 1, ang: -60, tones: DUEL_SMEAR.slice(0, 3) }); Fx.sparks({ x: C[0] - 2, y: C[1] - 38, t0: b + 1.0, n: 7, tones: DUEL_SMEAR.slice(0, 3) }); });
      this.cue('wDown', b + 1.58, 'thud', () => Fx.dust({ x: C[0] - 10, y: C[1], dir: 1, n: 6, t0: b + 1.58 }));
    }
    if (this.go === 'fight') this.cue('fRun', T.b + 0.3, 'dash');
    if (this.go) this.cue('fade', this.out, 'whoosh');
  },
  cue(id, at, snd, fx) { const t = this.t, k = id + '@' + (this.go || ''); if (t >= at && t < at + 0.5 && !this.cues[k]) { this.cues[k] = true; if (snd) Sfx.play(snd); if (fx && typeof Fx !== 'undefined') fx(); } },

  drawUI(t, slow = 0) {
    const g = UI.g, BAR = DM.BAR;
    if (slow > 0.01) { g.save(); g.globalAlpha = 0.22 * slow; uiBox(0, 0, AW, AH, '#0a0612'); g.restore(); }
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      // (as at the campfire: the box at the foot of the screen, the face on the side they stand on, looking in)
      const L = N.L, C = this.P[L.who] || { x: 0 }, right = L.who === 'duelist', top = AH - BAR - 74, face = TalkFaces.has(L.who);
      g.save(); g.globalAlpha = N.a;
      if (face) uiTalkBust(L.who, L.mood, right, top + 4, { n: N.n, text: L.text });          // (2026-12-11: the cut-out stands on the box)
      r2Panel(g, 24, top + 4, AW - 48, 64, { lean: 12 });
      const x = 56, w = AW - 56 - 64;
      uiNameTag(L.tag || this.NAMES[L.who] || L.who.toUpperCase(), x, top + 12);
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      let left = N.n;
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 32 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
      g.restore();
    }
    if (this.phase === 'choose') this.drawChoice();
    r2Keys(this.phase === 'choose' ? [['ARROWS', 'choose'], ['SPACE', 'pick']] : [['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, Math.max(6, Math.round(BAR / 2) + 4));
    const dark = Math.max(1 - smooth((t - 0.2) / 1.4), smooth((t - this.out) / (this.go === 'fight' ? 0.6 : 0.9)));
    if (dark > 0.004) { g.save(); g.globalAlpha = dark; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  // the choices, over the scene as it plays on slowed right down
  rowsXY() { return this.CHOICES.map((c, i) => ({ x: 28, y: DM.BAR + 22 + i * 40, w: 340, h: 34 })); },

  // ---------------------------------------------------------------- keys and the mouse
  key(code) {
    const t = this.tc;
    if (this.phase === 'choose') {
      const n = this.CHOICES.length;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + n - 1) % n; Sfx.play('uiMove'); }
      else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % n; Sfx.play('uiMove'); }
      else if (ACT_KEYS.has(code)) this.pick(this.sel);
      return true;
    }
    if (DODGE_KEYS.has(code)) {
      // skip to just before the Duskwing comes down (so the choice still has its moment), or to the end of a branch
      Sfx.play('uiBack'); if (typeof Fx !== 'undefined') Fx.clear();
      if (this.phase === 'intro' && t < this.T.dive - 0.4) this.tc = this.T.dive - 0.4;
      else if (this.phase === 'branch') this.tc = Math.max(t, this.out);
      return true;
    }
    if (!ACT_KEYS.has(code)) return true;
    return this.readAhead(t, this.phase === 'intro' ? this.T.dive : this.out);
  },
  pick(i) {
    if (App.wall - this.chooseT < 0.35) return;
    Sfx.play('ui');
    this.picked = i; this.pickW = App.wall;
    this.branch(i === 0 ? 'fight' : 'warn');
  },
  end() {
    const i = this.picked, then = this.then;
    this.phase = null; this.then = null;
    if (typeof Fx !== 'undefined') Fx.clear();
    if (then) then(i == null ? 1 : i);
  },
});
const up01 = (t, a, r) => smooth((t - a) / r);

// (plan 41) the animated scenes Cutscene.playAnim can play, by name
Object.assign(ANIM_SCENES, { duelistMeet: DuelistScene });
