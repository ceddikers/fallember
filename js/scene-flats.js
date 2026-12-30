'use strict';
// DUST ON THE FLATS (plan 56, step 11; 2026-12-20): how the Outrider is met. Built on the crossroads scene (js/crossroads.js). What each way
// through it gives: js/flats.js. Her body, and the horse's: js/foes/outrider.js.
//
//   - the party walks along, and a long way off a rider keeps level with them. They stop, and so does the rider. Tess waves;
//   - she comes down off the rise at a gallop, pulls up in front of them, and asks which one of them is the fast one;
//   - STAND IN THE ROAD: she goes back for a run-up. The fight opens on her coming in (ARRIVE.outrider);
//   - RACE HER: they go back to a line, she counts to ten, badly, and they run for the marker stone. Tap to run. She always wins; what
//     the tapping decides is how close they are when she goes by;
//   - STEP ASIDE: the horse hangs its head. It takes Tess's bread on the way past;
//   - met before: what's said goes by how it ended the last time, and the stone has the score on it.
const FLP = {
  stop: { archer: [300, 285], duelist: [276, 297], hero: [250, 286], mage: [226, 298], healer: [202, 287] },
  line: { archer: [140, 283], duelist: [128, 297], hero: [116, 288], mage: [100, 299], healer: [86, 285] },
  her: [420, 290], stone: [554, 281], rise: 203, far: 0.17, back: [30, 273],
};
// the race: how far it is, how fast they go with nobody tapping and at best, and how far along they get before she is sure to have set off
const FLR = { D: 394, slow: 40, top: 94, tap: 13, tire: 0.03, count: 4.3, off: 0.5, horse: 400, pace: { archer: 1, duelist: 0.97, hero: 0.94, mage: 0.8, healer: 0.76 } };
const FLC = ['one', 'two', 'three', 'four', 'five', 'six'];
const Flats = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ outrider: 'THE OUTRIDER' }),
  FIRST: [
    { id: 'see', who: 'mage', mood: 'neutral', text: "That rider's been up on the hill next to us since breakfast." },
    { id: 'stop', who: 'hero', mood: 'neutral', text: "Yeah, and every time we stop, she stops. Look." },
    { id: 'dont', who: 'duelist', mood: 'neutral', text: "Don't wave, Tess. She'll think we need help." },
    { id: 'wave', who: 'archer', mood: 'surprised', friends: { duelist: 'duck', mage: 'soft' }, cueWord: "already", text: 'Oh. I already did.' },
    { id: 'come', who: 'mage', mood: 'flustered', text: "She's coming down here!" },
    { id: 'hi', who: 'outrider', friends: { archer: 'look', hero: 'look' }, text: "Hi! Which of you was it running up that hill? He couldn't keep up with you." },
    { id: 'me', who: 'archer', mood: 'grin', text: "That was me.", pre: 0.9 },
    { who: 'duelist', mood: 'smirk', text: "Well, you could've warned me we were racing." },
    { who: 'hero', mood: 'half', text: 'Were you following us?' },
    { id: 'five', who: 'outrider', friends: { archer: 'soft' }, cueWord: "catch", text: "Trying to catch up! I had to keep stopping so he could get his breath back. Now he wants another go." },
    { id: 'ask', who: 'hero', mood: 'neutral', text: "Against all of us?" },
    { id: 'race', who: 'outrider', text: "If you're willing! Race us to that stone up ahead. Or stand in the road and see if you can stop us." },
  ],
  AGAIN: {
    won: [
      { id: 'stop', who: 'archer', mood: 'neutral', text: "It's her again. Hi!" },
      { id: 'hi', who: 'outrider', text: "There you are! We want another go. He says last time didn't count." },
      { who: 'duelist', mood: 'smirk', text: 'The horse said that?' },
      { id: 'race', who: 'outrider', text: "He says it about everything. So what is it, the road or the stone?" },
    ],
    thrown: [
      { id: 'stop', who: 'archer', mood: 'neutral', text: "It's her again. Hi!" },
      { id: 'hi', who: 'outrider', text: "Look, he got a ribbon for throwing me last time." },
      { who: 'mage', mood: 'surprised', text: "I thought we knocked you off!" },
      { id: 'race', who: 'outrider', text: "You had help. He ducked right out from under me. Want to try it again, or shall we race?" },
    ],
    lost: [
      { id: 'stop', who: 'mage', mood: 'worried', text: "Oh no, it's the horse." },
      { id: 'hi', who: 'outrider', text: "You're all walking! He was worried about you. I said you'd be fine." },
      { who: 'hero', mood: 'half', text: 'Tell him thanks, I guess.' },
      { id: 'race', who: 'outrider', text: "He's right here, tell him yourself. Do you want to try that again? Or there's the stone, if you'd rather run." },
    ],
    raced: [
      { id: 'stop', who: 'archer', mood: 'neutral', text: "There's the stone. So where's..." },
      { id: 'hi', who: 'outrider', text: "Hi! How are your feet?" },
      { who: 'hero', mood: 'hurt', text: 'They still hurt, actually.' },
      { id: 'race', who: 'outrider', text: "So do mine. I've been walking him since breakfast. Care to race again? Or you could try stopping him this time." },
    ],
    walked: [
      { id: 'stop', who: 'mage', mood: 'neutral', text: "It's the lady with the sad horse." },
      { id: 'hi', who: 'outrider', text: "There you are! He waited by the stone till dark last time. Wouldn't even come in for dinner." },
      { who: 'healer', mood: 'worried', text: "Oh, I'm sorry. Did he get anything to eat?" },
      { id: 'race', who: 'outrider', text: "Eventually. His dinner and half of mine. Are you up for a race today, or do you want to try stopping us?" },
    ],
  },
  STAND: [
    { id: 'here', who: 'hero', mood: 'determined', text: "We'll stand right here, then.", pre: 0.2 },
    { id: 'sure', who: 'outrider', friends: { duelist: 'lean' }, cueWord: "try", text: "You want to try stopping him? Give yourselves some room." },
    { who: 'duelist', mood: 'smirk', text: "I'll take this side. How far back are you starting?" },
    { id: 'go', who: 'outrider', friends: { hero: 'nod' }, text: "Back past the stone. He gets faster every time we turn, so catch him early if you can!" },
  ],
  RACE: [
    { id: 'fine', who: 'hero', mood: 'determined', text: "Fine, we'll race you.", pre: 0.2 },
    { id: 'start', who: 'outrider', text: "All five of you, against him? You'd better have a head start. Go back a bit, I'll count to ten." },
    { id: 'legs', who: 'duelist', mood: 'smirk', text: "Come on, up here beside me. If I start too fast, pull me back." },
    { id: 'add', who: 'mage', mood: 'worried', friends: { archer: 'recoil' }, text: "She's already counting! Come on!" },
    { id: 'ready', who: 'outrider', text: 'Ready? Go!', hold: -0.6 },
  ],
  END0: [
    { id: 'got', who: 'outrider', text: "You made it! I gave him an apple while we were waiting." },
    { who: 'duelist', mood: 'hurt', text: "Could you all look the other way for a minute? I think I'm going to be sick." },
    { id: 'drink', who: 'outrider', text: "Not near him, please. Here, have some water. That's one for us on the stone!" },
  ],
  END1: [
    { id: 'got', who: 'outrider', text: "That wasn't bad! I had to ask him to try a bit, near the end." },
    { who: 'hero', mood: 'worried', text: "He wasn't... trying?" },
    { id: 'drink', who: 'outrider', text: "He was thinking about lunch. Here, have some water. And that's one for us on the stone." },
  ],
  END2: [
    { id: 'got', who: 'outrider', text: "Oh, you nearly had us! Did you see his face?" },
    { who: 'archer', mood: 'angry', text: "You said ten... right after {n}!" },
    { id: 'drink', who: 'outrider', text: "He does the counting, I only say it. Take two of these, you need it. It still goes on our side, though." },
  ],
  ASIDE: [
    { id: 'no', who: 'hero', mood: 'half', text: "We're good, thanks. You go ahead.", pre: 0.2 },
    { id: 'wait', who: 'outrider', text: "Wait, nobody's going to do anything? I brushed him for this!" },
    { id: 'sad', who: 'mage', mood: 'worried', text: 'He looks really sad about it.' },
    { id: 'on', who: 'outrider', text: "He's putting it on. Come on, you big baby." },
    { id: 'bread', who: 'archer', mood: 'surprised', friends: { duelist: 'soft' }, text: 'Hey! He took my bread!' },
  ],
  CHOICES: [
    { label: 'Stand in the road', sub: 'Fight the Outrider. The run goes on after a win or a loss', go: 'fight' },
    { label: 'Race her to the stone', sub: 'Everyone loses 10% of max HP. +1 Rainwater each fight, or +2 for a close race', go: 'race' },
    { label: 'Step aside', sub: 'Nothing gained, nothing lost', go: 'walk' },
  ],

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = XR_ORDER.filter(k => here.includes(k)).concat('outrider'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.R = null; this.marks = flatsScore(); this.hoof = null; this.puffT = 0; s.flatsLeft = null;
    this.fx0 = Fx.list; Fx.list = [];
    const past = flatsPast(), how = past && past.how; this.first = !how;
    this.LINES = this.cast((how ? this.AGAIN[how === 'won' && past.thrown ? 'thrown' : how] || this.AGAIN.walked : this.FIRST).slice()); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); }, St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.come = T.wave = T.b = T.leave = T.line = T.race = T.over = T.mark = Infinity; T.in = 3.1;
    this.wait = (i, t) => {
      if (i === this.li('see')) return Math.max(t, T.arrive - 4.6); if (i === this.li('stop')) return Math.max(t, T.arrive - 0.5);
      if (i === this.li('wave')) { T.wave = t - 1.2; return t; } if (i === this.li('come')) { T.come = this.E[i - 1] - 0.5; return Math.max(t, T.come + 0.8); }
      if (i === this.li('hi')) { if (!isFinite(T.come)) T.come = t - 0.7; return Math.max(t, T.come + T.in + 0.3); } return t;
    };
    this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
    // her way down: along the rise at their pace, round, out to the edge and in at them, and pulled up short
    const c = T.come, [hx, hy] = FLP.her, y = FLP.rise, z = FLP.far, K = [[0, 300, y, z], [T.arrive + 0.5, 372, y, z], [T.arrive + 0.9, 374, y, z], [c, 374, y, z], [c + 0.5, 396, y + 3, z * 1.15], [c + 1.2, 520, 226, 0.42], [c + 1.7, 600, 252, 0.72], [c + 2.1, 586, 276, 0.95], [c + 2.6, hx + 58, hy, 1], [c + T.in, hx, hy, 1], [c + T.in + 1, hx, hy, 1]];
    this.ways = [{ t0: 0, W: ouLine(K.map(([t, x, y2, z2]) => ({ t, x, y: y2, z: z2 })), [[-1, 0.01, -1], [c + 1.66, 0.34, 1]]), stop: c + T.in }];
  },
  // on from where she is, along these places: [seconds from now, x, y]; turns the same way
  ride(t, L, turns) {
    const H = this.herAt(t), K = [[0, H.x, H.y]].concat(L); this.ways = this.ways.filter(w => w.t0 <= t);
    this.ways.push({ t0: t, d0: H.d, W: ouLine(ouPts(K), [[-1, 0.01, H.c < 0 ? -1 : 1]].concat(turns || [])) });
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast({ fight: this.STAND, race: this.RACE, walk: this.ASIDE }[go])); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'race' && i === at('legs')) { T.line = this.E[at('start')] - 0.9; return u; } if (go === 'race' && i === at('ready')) return Math.max(u, T.line + 4.9);
      if (go === 'walk' && i === at('on')) { T.leave = u + 1.1; return u; } if (go === 'walk' && i === at('bread')) return Math.max(u, T.leave + 1.9); return u;
    };
    const end = this.times(i0, t), [hx, hy] = FLP.her; this.phase = 'branch';
    if (go === 'fight') { T.leave = this.En('go') - 1.5; this.ride(T.leave, [[0.4, hx + 18, hy - 2], [1.5, 660, 268], [2.2, 900, 262]], [[0.05, 0.34, -1]]); this.out = Math.max(end, T.leave + 1.5); this.len = this.out + 1; }
    if (go === 'race') { const [bx, by] = FLP.back; this.ride(T.line + 0.3, [[0.6, hx - 40, 279], [3.3, bx + 70, by], [4.0, bx, by], [4.5, bx, by]], [[3.95, 0.4, -1]]); T.race = this.St('ready') + 0.75; this.out = this.len = Infinity; }
    if (go === 'walk') { this.ride(T.leave, [[0.7, hx - 24, 280], [1.5, 338, 272], [2.4, 296, 271], [5.2, 60, 270], [6.4, -70, 269]], []); this.out = Math.max(end, T.leave + 5.2); this.len = this.out + 1; }
  },

  // ---------------------------------------------------------------- the race, worked out a sixtieth at a time
  runRace(t) {
    const T = this.T; if (this.go !== 'race' || t < T.race) return;
    if (!this.R) { this.R = { t: T.race, d: 0, v: 0, hd: 0, hv: 0, off: null, past: null, done: null, legs: this.herAt(T.race).d }; this.phase = 'race'; this.raceT = App.wall; }
    const R = this.R, gap = FLP.line.archer[0] - FLP.back[0];
    while (R.t < t && !R.done) {
      R.t += 1 / 60; const s = R.t - T.race, to = R.past != null ? 52 : FLR.slow; R.v += (to - R.v) * (R.v < to ? 0.07 : FLR.tire);
      if (R.d < FLR.D) R.d += Math.min(R.v, R.past == null && R.d > FLR.D - 22 ? 8 : 999) / 60;          // (she is always past them before the stone)
      if (R.off == null && (s > FLR.count || R.d > FLR.D * FLR.off)) { R.off = s; R.hold = 0.35; R.n = this.counted(s); }
      if (R.off != null && s > R.off + R.hold) { R.hv = Math.min(R.d > FLR.D - 40 && R.past == null ? 430 : FLR.horse, R.hv + 16); R.hd += R.hv / 60; }
      if (R.past == null && R.hd > R.d + gap + 14) { R.past = s; R.left = Math.max(1, Math.round((FLR.D - R.d) / 2)); }
      if (R.past != null && R.hd > FLP.stone[0] - FLP.back[0] - 120) { R.done = R.t; }          // (never before she has gone by them)
    }
    if (R.done && !R.over && t >= R.done) this.raceOver(t);
  },
  counted(s) { return Math.min(6, 1 + Math.floor(s / (FLR.count / 6.2))); },          // (how far she has counted out loud)
  // she has got there: she pulls up past the stone and turns round, they come in after her, and she says what she thinks of it
  raceOver(t) {
    const R = this.R, T = this.T, i0 = this.LINES.length, s = Run.s; R.over = true; T.over = t; R.x0 = R.d; if (s) s.flatsLeft = R.left; const x = FLP.back[0] + R.hd, [sx, sy] = FLP.stone, v = R.hv;
    this.ways = [{ t0: t, d0: R.legs + R.hd, W: ouLine(ouPts([[0, x, FLP.back[1]], [0.16, x + v * 0.16, FLP.back[1]], [0.75, sx + 24, 275], [1.1, sx + 30, 276], [1.5, sx + 26, 277], [2, sx + 24, 277]]), [[-1, 0.01, -1], [0.85, 0.36, 1]]) }];
    R.rest = Math.max(0, (FLR.D - 60 - R.d) / 62) + 1.2; const tier = R.left <= FLATS_NEAR ? 2 : R.left <= 75 ? 1 : 0; R.tier = tier;
    this.LINES = this.LINES.concat(this.cast(this['END' + tier].map(l => Object.assign({}, l, { text: l.text.replace('{n}', FLC[R.n - 1]) })))); this.wait = (i, u) => (i === this.li('got') ? Math.max(u, t + R.rest + 0.5) : u);
    const end = this.times(i0, t); T.mark = this.En('drink') - 0.9; this.out = Math.max(end, T.mark + 1.6); this.len = this.out + 1; this.phase = 'branch';
  },

  // ---------------------------------------------------------------- her and the horse
  herAt(t) {
    const R = this.R; if (R && !R.over) { const x = FLP.back[0] + R.hd; return { x, y: FLP.back[1], z: 1, c: -1, d: R.legs + R.hd, sp: R.hv }; }
    let w = this.ways[0]; for (const q of this.ways) if (q.t0 <= t) w = q; const O = ouOn(w.W, Math.max(0, t - w.t0)); O.d += w.d0 || 0; return O;
  },
  herPose(t) {
    const H = this.her = this.herAt(t), T = this.T, p = Object.assign({}, OU_POSES.idle), far = H.z < 0.9, sp = H.sp, run = smooth(clamp((sp - 8) / 30, 0, 1)), kind = far && t < T.come ? 'walk' : sp < 75 ? 'walk' : sp < 235 ? 'canter' : 'gallop', G = OU_GAIT[kind], ph = H.d / G.stride;
    if (run < 1 && !far) ART.outrider.idle(p, t, 0, null); p.mw = t * (2 + sp * 0.04); p.wd = clamp(sp / 320, 0, 1); p.fl = H.c > 0 ? 1 : 0; p.tn = Math.max(0.34, Math.abs(H.c));
    if (kind === 'gallop') { const L = OU_POSES.gGo; if (L) for (const c of ['lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lg']) p[c] = lerp(p[c], L[c], run); }
    if (run > 0) ouGait(p, kind, ph, run);
    // pulled up short: the horse sits back on its quarters
    const sk = (a, b) => this.ev(t, a, b, 0.14, 0.3), st = Math.max(sk(T.come + T.in - 0.42, T.come + T.in + 0.05), isFinite(T.over) ? sk(T.over + 0.42, T.over + 0.95) : 0);
    if (st > 0 && OU_POSES.stop) for (const c of OU_MOVED) if (!(c in OU_SWITCH)) p[c] = lerp(p[c], OU_POSES.stop[c], st);
    if (!far && run < 0.5) {
      // talking: down to its ear for what is meant for the horse, the lance pointed at the stone, a line scratched on it
      const say = (id, a, b) => this.ev(t, this.St(id) + a, this.St(id) + b, 0.35, 0.4), mix = (o, k) => { if (k > 0) for (const c in o) p[c] = c in OU_SWITCH ? (k > 0.5 ? o[c] : p[c]) : lerp(p[c], o[c], k); };
      mix({ lean: 10, tip: 20, lEx: 11, lEy: -37, lHx: 17, lHy: -39, rn: 0, face: 3, er: 0.9, hk: 14 }, say('five', -0.2, 1.7));
      mix({ lean: -3, tip: -6, rEx: -9, rEy: -40, rHx: -13, rHy: -42, wa: 184, lg: 30 }, say('race', 0.1, 2.4) * (this.first ? 1 : 0));
      const sad = this.go === 'walk' ? this.ev(t, this.En('wait') - 0.5, T.leave + 0.9, 0.7, 0.5) : 0; mix({ nk: 34, hk: 4, er: 0.8, ey: sad > 0.6 ? 1 : 0, lEx: 9, lEy: -36, lHx: 13, lHy: -38 }, sad); if (sad > 0.5) ouPats(p, (t - this.St('on')) % 0.9, 1);
      if (isFinite(T.mark)) { const k = this.ev(t, T.mark - 0.5, T.mark + 0.9, 0.35, 0.4), u = clamp((t - T.mark) / 0.4, 0, 1); mix({ lean: 12, tip: 18, rEx: 5, rEy: -36, rHx: 12, rHy: -33, wa: 18 + 16 * u, lg: 30 }, k); }
    }
    const bite = this.go === 'walk' ? this.ev(t, T.leave + 1.75, T.leave + 2.15, 0.16, 0.25) : 0; if (bite > 0) { p.nk = lerp(p.nk, 30, bite); p.hk = lerp(p.hk, -18, bite); }
    // its hooves, heard and seen
    const beat = Math.floor(ph * 4), k = kind + beat; if (run > 0.3 && this.hoof !== k) { this.hoof = k; if (kind === 'walk' || beat % 4 !== 3) Sfx.play(H.z < 0.35 ? null : H.z < 0.9 ? 'ouHoofFar' : kind === 'walk' ? 'ouHoof' : 'ouHoofHard'); }
    if (!far && sp > 90 && t > this.puffT) { this.puffT = t + 0.06; const d = H.c > 0 ? 1 : -1; Fx.kind('ouDust', { x: H.x + d * 16, y: H.y, d, r: 3.5 + sp * 0.012, t0: t, life: 0.8, seed: Math.floor(t * 31) % 90 }); if (st > 0.4) Fx.kind('ouClods', { x: H.x - d * 8, y: H.y, d: -d, n: 4, t0: t, life: 0.5, seed: Math.floor(t * 17) % 90 }); }
    return p;
  },
  pose(k, t) {
    if (k === 'outrider') return this.herPose(t); const p = Crossroads.pose.call(this, k, t), T = this.T, C = this.P[k]; if (!p) return p;
    if (k === 'archer') { const w = this.ev(t, T.wave, T.wave + 1.7, 0.25, 0.35); if (w > 0) this.reach(p, 'r', w, C, C.x + 6 + 4 * Math.sin(t * 13), C.y - 44); }
    if (C.run > 0) { p.lean += 4 * C.run; p.tip += 5 * C.run; p.drop += 1.5 * C.run; }
    if (C.puff > 0) { p.drop += (5 + 1.2 * Math.sin(t * 8 + C.x)) * C.puff; p.lean += 7 * C.puff; p.tip += (12 + 3 * Math.sin(t * 8 + C.x)) * C.puff; }          // (hands on knees, out of breath)
    return p;
  },
  low() { return 0; },
  sprite(kind, t) { if (kind === 'outrider' && !this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART.outrider, u: { id: 0, kind: 'outrider', side: 'enemy', mem: {} } }, st: {}, m: {} }; if (kind === 'outrider') { this.seats[kind].v.flip = (this.herAt(t).c > 0); } return Crossroads.sprite.call(this, kind, t); },

  // ---------------------------------------------------------------- where everyone is
  pathIn(k) { const [x, y] = FLP.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T, R = this.R; if (k === 'outrider') { const H = this.herAt(t); return { x: H.x, y: H.y, dir: 1, gone: 0, on: 0 }; }
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, [x, y] = FLP.stop[k], w = this.walk(t, T.walk - off, this.pathIn(k), XR.V);
    if (this.go === 'race' && t > T.line) {
      const [lx, ly] = FLP.line[k], q = this.walk(t, T.line + off, [[x, y], [lerp(x, lx, 0.5), y + 3], [lx, ly]], 58); if (!R) return Object.assign(q, { dir: q.done || t < T.line + off ? 1 : -1 });
      const f = FLR.pace[k], end = FLP.line.archer[0] + FLR.D - 34 - { archer: 0, duelist: 22, hero: 40, mage: 62, healer: 80 }[k], s = t - T.race; let g = R.d * f, v = R.v * f;
      if (R.over) { g += (t - T.over) * 62 * Math.max(f, 0.88); v = 62; } const left = end - lx - g, e = clamp(left / 30, 0, 1); if (left <= 0) { g = end - lx; v = 0; } v *= 0.25 + 0.75 * e;
      const on = left <= 0 ? 0 : clamp(v / 24, 0, 1); return { x: lx + g, y: lerp(ly, FLP.stop[k][1], clamp(g / 200, 0, 1)), dir: 1, gone: g * 0.62, spd: v, on, done: left <= 0, run: on * clamp((v - 30) / 30, 0, 1), puff: left <= 0 ? Math.min(1, (t - (this.rst = this.rst || {})[k] || (this.rst[k] = t, 0)) / 0.4) : (this.rst && (this.rst[k] = 0), 0), s };
    }
    if (this.go === 'walk') { const b = this.ev(t, T.leave + 0.2, T.leave + 7, 0.6, 0.5); return Object.assign(w, { y: w.y + 10 * b, dir: t > T.leave + 2.6 + off ? -1 : 1 }); }          // (out of her way, and looking after her)
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, R = this.R, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, W = [350, 236, 1.35];
    k(T.arrive - 2.6, 0, 0, 0); k(T.arrive - 1.0, 340, 232, 1.7); k(T.arrive + 0.6, 350, 224, 1.85); k(T.come - 0.2, 350, 224, 1.85); k(T.come + 1.5, 400, 236, 1.35); k(T.come + T.in + 0.2, 376, 250, 1.7); k(T.choice - 0.95, 372, 250, 1.75); k(T.choice + 0.3, ...W);
    if (this.go) k(T.b, ...W);
    if (this.go === 'fight') { k(T.b + 0.8, 372, 250, 1.8); k(T.leave - 0.2, 372, 250, 1.8); k(T.leave + 1.4, 420, 240, 1.4); }
    if (this.go === 'race') { k(T.b + 0.8, 372, 250, 1.75); k(T.line, 372, 250, 1.7); k(T.line + 3.2, 230, 244, 1.45); if (!R) k(T.race, 225, 244, 1.45); }
    if (this.go === 'walk') { k(T.b + 0.9, 384, 250, 1.8); k(this.St('sad') + 0.2, 400, 256, 2.2); k(T.leave, 396, 254, 2.1); k(T.leave + 1.8, 320, 248, 1.8); k(T.leave + 4, 270, 246, 1.6); }
    if (R) {          // (with the front runner, and wide enough for the horse as it comes up)
      const x = this.P.archer ? this.P.archer.x : lead, u = smooth(clamp((t - T.race) / 0.8, 0, 1)), A = { x: lerp(225, x + 40, u), y: 244, z: 1.45 }; if (!R.over) return A;
      const v = smooth(clamp((t - T.over) / 1.4, 0, 1)), B = { x: 540, y: 252, z: 1.85 }; return { x: lerp(A.x, B.x, v), y: lerp(A.y, B.y, v), z: lerp(A.z, B.z, v) };
    }
    const F = { x: lead + 70, y: 236, z: 1.6 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return 'event'; },

  // ---------------------------------------------------------------- the marker stone: hers on the left, the party's on the right
  drawStone(q, t) {
    const [x, y] = FLP.stone, M = this.marks, R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); };
    q.fillStyle = 'rgba(4,4,10,0.4)'; q.fillRect(x - 12, y - 1, 34, 4);
    for (let j = 0; j < 34; j++) { const w = j < 2 ? 6 + j * 2 : j < 5 ? 10 : j > 30 ? 13 : 11 + (j > 18 ? 1 : 0), s = j < 4 ? 1 : 0; R(-w + 3 + s, j - 33, w * 2 - 3, 1, '#1a1418'); R(-w + 4 + s, j - 33, w * 2 - 5, 1, '#5e5560'); R(-w + 4 + s, j - 33, 4, 1, '#897c82'); R(w - 4, j - 33, 2, 1, '#3c3440'); }
    R(-5, -32, 8, 1, '#a89a9c'); for (const [a, b, w] of [[-3, -14, 4], [4, -22, 3], [-6, -6, 5], [3, -9, 3]]) R(a, b, w, 1, '#4a424e');
    const cut = (n, a, last) => { for (let i = 0; i < Math.min(n, 8); i++) { const k = last && i === n - 1 ? last : 1; R(a, -29 + i * 3, Math.round(5 * k), 1, '#e8dcd0'); if (k === 1) R(a, -28 + i * 3, 5, 1, '#2c252e'); } };
    const add = t > this.T.mark ? clamp((t - this.T.mark) / 0.4, 0.05, 1) : 0; cut(M.hers + (add ? 1 : 0), -7, add); cut(M.ours, 2, 0); R(0, -30, 1, 24, '#4a424e');
  },
  // who is faster, for as long as they are running: the two of them along a line, and the stone at the end
  drawRace(t) {
    const R = this.R; if (!R || (R.over && t > this.T.over + 0.6)) return; const g = UI.g, x = 170, y = XR.BAR + 14, w = 300, gap = FLP.line.archer[0] - FLP.back[0], full = FLR.D + 20, a = clamp(R.d / full, 0, 1), b = clamp((R.hd - gap) / full, 0, 1);
    r2Panel(g, x - 18, y - 9, w + 36, 22, { lean: 8 }); uiBox(x, y + 2, w, 1, '#6a5448'); uiBox(x + w - 2, y - 4, 4, 11, '#a89a9c'); uiBox(Math.round(x + w * b) - 2, y - 2, 5, 5, '#58a0d2'); uiBox(Math.round(x + w * a) - 2, y - 2, 5, 5, '#ffb060');
    if (R.past == null && App.wall - this.raceT < 2.4) uiText('TAP TO RUN!', AW / 2, XR.BAR + 50, { color: HOT[0], font: 'M', align: 'center' });
    if (R.off == null || t - this.T.race < R.off + 0.9) { const n = this.counted(t - this.T.race), said = R.off == null ? (n === 1 ? 'One' : FLC[n - 1]) + ',' : 'ten!'; uiText(said, 96, AH - XR.BAR - 20, { color: '#8ccaf0', font: 'M' }); uiText('THE OUTRIDER', 96, AH - XR.BAR - 36, { color: CREAM, track: 1 }); }
  },
  keysNow() { return this.phase === 'race' ? [['SPACE', 'run']] : null; },
  key(code) { if (this.phase !== 'race') return Crossroads.key.call(this, code); const R = this.R; if (R && ACT_KEYS.has(code) && R.past == null) { R.v = Math.min(FLR.top, R.v + FLR.tap); Sfx.play('step'); } return true; },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; } this.runRace(t);
    this.cue('skid', T.come + T.in - 0.42, 'ouSkid'); this.cue('neigh', T.come + 0.2, 'ouHoofFar'); this.cue('snort', T.come + T.in + 0.5, 'ouSnort'); this.cue('skid2', T.over + 0.42, 'ouSkid'); this.cue('mark', T.mark, 'ouScrape'); if (this.go === 'walk') { this.cue('sad', this.St('sad') - 0.3, 'ouSnort'); this.cue('bite', T.leave + 1.9, 'ouCloth'); } if (this.R && this.R.off != null) this.cue('rush', T.race + this.R.off + this.R.hold, 'ouRush'); if (this.go) this.cue('fade', this.out, 'whoosh');
    const sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use('steppe');
    const g = Lens.begin();          // (after the camera: the lens reads Cam when it begins)
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => Fx.drawFloor(q, t));
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w), H = this.her; if (sp.outrider) sp.outrider.ouS = H.z;
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    const L = all.map(s => ({ y: s.at.y, f: () => { const A = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: A.shade, rimL: A.rimL, rimR: A.rimR, flip: s.k === 'outrider' && H.c > 0 }); } })).concat({ y: FLP.stone[1], f: () => Lens.chunky(q => this.drawStone(q, t)) }).sort((a, b) => a.y - b.y);
    for (const s of L) s.f(); Lens.chunky(q => Fx.draw(q, t));
    Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); this.drawRace(t); uiEnd(ctx);
  },
  end() { Fx.list = this.fx0 || []; this.rst = null; Crossroads.end.call(this); },
}));
