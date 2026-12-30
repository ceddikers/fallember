'use strict';
// SOMEONE ASLEEP (plan 51, section 9; 2026-12-15): how the secret boss is met. Built on the crossroads scene (js/crossroads.js), the way One Long Night is. What each way
// through it gives, and when he is there at all: js/nobodyroad.js.
//
//   - the party walks up a road, and there is a man lying across it, asleep, one boot over the other knee and going to a tune;
//   - they can't agree on what to do about him. He says one thing, with his eyes shut;
//   - WAKE HIM UP: they shout at him. The fight opens on him lying right there (ARRIVE.nobody);
//   - TAKE YOUR HANDS OUT OF YOUR POCKETS (once his second form has been seen): one eye opens. That one he gets up for;
//   - LEAVE HIM SOME FOOD: Celestia puts a potion down by his hand, and they go round him. He waits until they've gone to say thanks;
//   - TIPTOE PAST: they nearly make it;
//   - met before: what's said goes by how it ended the last time.
const NBS = { him: [446, 288], stop: { archer: [322, 283], duelist: [296, 296], hero: [270, 285], mage: [243, 297], healer: [217, 286] }, pot: [416, 292] };
const NobodyScene = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ nobody: '???' }),
  FIRST: [
    { id: 'see', who: 'archer', mood: 'neutral', text: "There's someone lying in the road." },
    { id: 'dead', who: 'mage', mood: 'worried', text: 'Is he dead?' },
    { id: 'foot', who: 'archer', or: 'duelist', mood: 'neutral', friends: { mage: 'breath' }, text: "No. He's tapping his foot." },
    { id: 'hey', who: 'duelist', mood: 'neutral', text: "Hey! Get off the road! There are dragons out here!" },
    { id: 'five', who: 'nobody', friends: { duelist: 'tilt' }, text: 'Five more minutes.' },
    { id: 'what', who: 'hero', mood: 'half', text: "He's going to get trampled if we leave him here." },
  ],
  AGAIN: {
    won: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "He's back. He's asleep again." },
      { id: 'foot', who: 'mage', mood: 'happy', text: 'Do you think he still hurts from last time?' },
      { id: 'five', who: 'nobody', text: 'Yes.' },
    ],
    lost: [
      { id: 'see', who: 'archer', mood: 'worried', text: "It's him again." },
      { id: 'foot', who: 'duelist', mood: 'worried', text: "Hey, thanks for the potion. You remember us?" },
      { id: 'five', who: 'nobody', text: "I remember. Did it help?" },
    ],
    bored: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "That's the same guy. The one who walked off." },
      { id: 'foot', who: 'duelist', mood: 'smirk', text: "He gave up before we did. Tell me that counts. I need a win." },
      { id: 'five', who: 'nobody', text: "If you like." },
    ],
    fed: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "He's here again. And there's an empty bottle next to him." },
      { id: 'foot', who: 'healer', mood: 'smile', text: 'He drank it! Do you feel any better?' },
      { id: 'five', who: 'nobody', text: "A bit, thanks. What did you put in it? It was sweet." },
    ],
    past: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "He's still asleep. How does he get ahead of us?" },
      { id: 'foot', who: 'mage', mood: 'neutral', text: "Maybe we keep waking him up and he moves." },
      { id: 'five', who: 'nobody', text: 'Shh.' },
    ],
  },
  // what he says first when there is a reason he came
  WAY: { show: 'You never get hit. I was watching.', two: 'You beat two of them. I heard it from here.', seat: "You counted. Nobody counts.", whistle: 'You followed the song.' },
  WAKE: [
    { id: 'up', who: 'duelist', or: 'mage', mood: 'angry', text: "Hey! Wake up! We want a fight!", pre: 0.2 },
    { id: 'no', who: 'nobody', friends: { hero: 'look' }, text: "You sure you want me on my feet?" },
    { id: 'go', who: 'hero', mood: 'determined', text: "Yeah. Give us a proper fight this time." },
  ],
  HANDS: [
    { id: 'say', who: 'hero', mood: 'determined', text: 'Take your hands out of your pockets.', pre: 0.2 },
    { id: 'eye', who: 'nobody', text: 'One of them.', pre: 1.3 },
  ],
  FOOD: [
    { id: 'give', who: 'healer', mood: 'smile', text: "I'll leave a potion by his hand. He can have it when he wakes up.", pre: 0.2 },
    { id: 'why', who: 'duelist', mood: 'bored', text: "You gave me the last one of those when I was hurt. He won't even say thank you." },
    { id: 'thanks', who: 'nobody', friends: { duelist: 'duck' }, text: 'Thank you.' },
    { id: 'told', who: 'healer', mood: 'stern', text: "See? Took you a day and a half." },
  ],
  BACK: [
    { id: 'shh', who: 'mage', mood: 'worried', text: 'Shh. Walk on your toes.', pre: 0.2 },
    { id: 'snap', who: 'duelist', mood: 'flustered', text: "Sorry. That was me. I thought I'd stepped over it." },
    { id: 'loud', who: 'nobody', friends: { mage: 'duck' }, text: 'There are five of you and all of you are loud.' },
    { id: 'run', who: 'mage', mood: 'flustered', text: 'Sorry! Go back to sleep!' },
  ],
  get CHOICES() {
    const P = nobPast() || {}, out = [{ label: 'Wake him up', sub: 'The hardest fight in the game. The run goes on after a win or a loss', go: 'fight' }];
    if ((P.seen || 0) >= 2) out.push({ label: '"Take your hands out of your pockets."', sub: 'Skips his first form. You get nothing for that one', go: 'hands' });
    if ((Bank.pouch && Bank.pouch.potion) > 0 && !(typeof secFaced === 'function' && secFaced('nobody'))) out.push({ label: 'Leave him a potion', sub: '-1 Potion each fight. He will be easier to find on the next run', go: 'food' });
    out.push({ label: 'Tiptoe past', sub: 'Nothing gained, nothing lost', go: 'back' }); return out;
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = XR_ORDER.filter(k => here.includes(k)).concat('nobody'); this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.bowl = null; this.pot = 0;
    const past = this.past = nobPast(), how = past && past.how, way = s.nobWay;
    let L = (how ? this.AGAIN[this.AGAIN[how] ? how : 'past'] : this.FIRST).slice(); if (this.WAY[way]) L = L.map(q => (q.id === 'five' ? { id: 'five', who: 'nobody', text: this.WAY[way] } : q));
    this.LINES = this.cast(L); this.plan(); this.phase = 'intro'; this.t0 = App.wall;
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); }, St(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; }, En(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.turn = T.step = T.b = T.eye = T.rise = T.leave = T.give = T.snap = T.run = Infinity;
    this.wait = (i, t) => (i === 0 ? Math.max(t, T.arrive - 0.9) : i === this.li('five') ? t + 0.7 : t); this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t; this.LINES = this.LINES.concat(this.cast({ fight: this.WAKE, hands: this.HANDS, food: this.FOOD, back: this.BACK }[go])); const at = id => this.li(id);
    this.wait = (i, u) => {
      if (go === 'hands' && i === at('eye')) { T.eye = this.E[i - 1] + 0.15; return Math.max(u, T.eye + 0.7); }
      if (go === 'food' && i === at('give')) { T.give = u + 0.8; return u; } if (go === 'food' && i === at('why')) { T.leave = T.give + 3.6; return Math.max(u, T.leave + 0.8); } if (go === 'food' && i === at('thanks')) return Math.max(u, T.leave + 4.2);
      if (go === 'back' && i === at('shh')) { T.leave = u + 0.9; return u; } if (go === 'back' && i === at('snap')) { T.snap = Math.max(u, T.leave + 2.5); return T.snap + 0.6; } if (go === 'back' && i === at('run')) { T.run = u + 0.3; return u; } return u;
    };
    const end = this.times(i0, t); if (go === 'hands') T.rise = this.En('eye') - 0.5;
    this.out = go === 'fight' ? end + 0.2 : go === 'hands' ? T.rise + 1.5 : go === 'food' ? Math.max(end, T.leave + 6.2) : Math.max(end, T.run + 2.8); this.len = this.out + 1.0; this.phase = 'branch';
  },

  // ---------------------------------------------------------------- him: asleep in the road, as the fight finds him
  nobPose(t) {
    const N = NOB_POSES, T = this.T, p = Object.assign({}, N.nap), b = Math.abs(Math.sin(t * 3.5)), still = smooth(clamp((t - T.eye) / 0.2, 0, 1)); p.ffy += 2.5 * b * (1 - still); p.ff += b * (1 - still); p.drop += 0.3 * Math.sin(t * 1.5); p.T = Math.floor(t * 12) / 12;
    if (t > T.eye) { p.ey = 0; p.tip = lerp(p.tip, 22, smooth(clamp((t - T.eye) / 0.3, 0, 1))); }
    if (t > T.rise) { const K = [[0, 'napE', 0], [0.3, 'kipA', 0.3], [0.4, 'kipA', 0], [0.54, 'kipB', 0.14, 'in'], [0.7, 'kipC', 0.14, 'lin'], [0.82, 'kipC', 0], [1.2, 'kipD', 0.36, 'out'], [1.7, 'idle', 0.4]].map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })), s = t - T.rise; Object.assign(p, poseAt(K, N, 'napE', s)); if (s > 0.42 && s < 0.68) p.air = 9 * Math.sin((s - 0.42) / 0.26 * Math.PI); }
    return p;
  },
  pose(k, t) {
    if (k === 'nobody') return this.nobPose(t); const p = Crossroads.pose.call(this, k, t), T = this.T; if (!p) return p;
    if (k === 'healer' && this.go === 'food') { const w = this.ev(t, T.give + 1.5, T.give + 2.4, 0.35, 0.35); p.drop += 9 * w; p.lean += 4 * w; p.tip += 8 * w; }
    if (this.go === 'back' && t > T.leave && t < T.run) { const w = smooth(clamp((t - T.leave) / 0.3, 0, 1)); p.drop += 3 * w * (0.6 + 0.4 * Math.sin(t * 9)); p.lean += 2 * w; }
    return p;
  },
  low() { return 0; },
  sprite(kind, t) { if (kind === 'nobody' && !this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART.nobody, u: { id: 0, kind: 'nobody', side: 'enemy', mem: {} } }, st: {}, m: {} }; return Crossroads.sprite.call(this, kind, t); },

  // ---------------------------------------------------------------- where everyone is
  pathIn(k) { const [x, y] = NBS.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'nobody') return { x: NBS.him[0], y: NBS.him[1], dir: -1, gone: 0, on: 0 };
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, w = this.walk(t, T.walk - off, this.pathIn(k), XR.V), [x, y] = NBS.stop[k]; if (!this.go || !w.done) return Object.assign(w, { dir: 1 });
    if (k === 'healer' && this.go === 'food' && t < T.leave + 1.7) return Object.assign(this.walk(t, T.give - 1.2, [[x, y], [x + 60, y + 16], [NBS.pot[0] - 13, NBS.pot[1] + 1]], XR.V * 2.1), { dir: 1 });
    const from = k === 'healer' && this.go === 'food' ? [NBS.pot[0] - 13, NBS.pot[1] + 1] : [x, y], low = y > 290 ? 316 : 309, path = [from, [Math.max(from[0] + 10, 392), low], [500, low + 1], [760, low - 5]];
    if (this.go === 'food') return Object.assign(this.walk(t, T.leave + { archer: 0, duelist: 0.3, hero: 0.6, mage: 0.9, healer: 1.7 }[k], path, XR.V * 1.25), { dir: 1 });
    if (this.go === 'back') {          // (on their toes, until the stick; then as fast as they can)
      const lag = { archer: 0, duelist: 0.25, hero: 0.5, mage: 0.75, healer: 1.0 }[k]; let f = Math.max(0, Math.min(t, T.snap) - T.leave - lag) * 0.72; if (t > T.run) f += (t - T.run) * 2.6;
      const q = this.walk(f, 0, path, XR.V); if (t > T.snap + 0.05 && t < T.run) q.on = 0; return Object.assign(q, { dir: t > T.snap + 0.4 && t < T.run && q.x > NBS.him[0] ? -1 : 1 });
    }
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, W = [370, 238, 1.4];
    k(T.arrive - 1.1, 0, 0, 0); k(T.arrive + 0.7, 400, 258, 1.85); k(this.St('hey') - 0.1, 400, 258, 1.9); k(this.St('five') - 0.2, 430, 262, 2.0); k(this.St('five') + 0.8, 440, 264, 2.5); k(T.choice - 0.95, 440, 264, 2.55); k(T.choice + 0.3, ...W);
    if (this.go) k(T.b, ...W);
    if (this.go === 'fight') { k(this.St('no') - 0.3, 380, 248, 1.6); k(this.St('no') + 0.8, 440, 262, 2.4); k(this.En('no'), 440, 262, 2.4); k(this.En('no') + 0.9, 370, 246, 1.6); }
    if (this.go === 'hands') { k(T.eye - 0.5, 376, 246, 1.6); k(T.eye + 0.5, 440, 264, 2.7); k(T.rise, 440, 264, 2.7); k(T.rise + 1.0, 432, 250, 2.0); }
    if (this.go === 'food') { k(T.give + 1.2, 410, 262, 2.2); k(T.leave - 0.2, 414, 262, 2.2); k(T.leave + 1.6, 430, 256, 1.6); k(this.St('thanks') - 0.2, 440, 258, 1.8); k(this.St('thanks') + 0.8, 440, 264, 2.4); }
    if (this.go === 'back') { k(T.leave + 1.2, 410, 252, 1.7); k(T.snap + 0.2, 430, 254, 1.8); k(T.snap + 2.0, 440, 256, 1.9); k(T.run + 0.5, 450, 252, 1.6); }
    const F = { x: lead + 46, y: 252, z: 1.75 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return this.clock() < this.T.arrive || this.go === 'back' && this.clock() > this.T.run ? 'event' : null; },

  // the potion, standing in the road by his hand
  drawPot(q, t) {
    if (this.go !== 'food' || t < this.T.give + 1.95) return; const [x, y] = NBS.pot, R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x + a, y + b, w, h); };
    q.fillStyle = 'rgba(4,4,10,0.4)'; q.fillRect(x - 3, y, 8, 1); R(-3, -6, 7, 6, '#1a0c14'); R(-2, -5, 5, 4, '#b02a44'); R(-2, -5, 5, 1, '#f08a90'); R(-2, -4, 1, 2, '#ffd0c8'); R(-1, -8, 3, 2, '#1a0c14'); R(0, -8, 1, 2, '#c8d4e8'); R(-1, -9, 3, 1, '#8a5a34');
  },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.cue('cloth', T.rise + 0.3, 'nobCloth'); this.cue('land', T.rise + 0.7, 'nobLand'); this.cue('pot', T.give + 1.95, 'nePot'); this.cue('snap', T.snap, 'nobClick'); if (this.go) this.cue('fade', this.out, 'whoosh');
    { const w = [[0, 0.42], [0.46, 0.42], [0.92, 0.42], [1.38, 0.62], [2.3, 0.42], [2.76, 0.42]]; w.forEach((n, i) => this.cue('w' + i, T.arrive - 2.6 + n[0], 'nobNote' + i)); }          // (the tune his boot is going to: it stops when they do)
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus; c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z; Stage.use(nobField(Run.s));
    const g = Lens.begin(), sp = {}; Stage.draw(g); Light.build(App.wall, []); Light.apply(g); for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) { const L = Light.at(s.at.x); if (s.k === 'nobody' && t < T.rise) Lens.chunky(q => { q.fillStyle = 'rgba(4,4,10,0.4)'; q.fillRect(s.at.x - 19, s.at.y - 1, 40, 3); q.fillRect(s.at.x - 14, s.at.y + 2, 30, 1); }); else sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR, flip: s.k === 'nobody' }); if (s.k === 'nobody') Lens.chunky(q => this.drawPot(q, t)); }
    Stage.drawFront(g); Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.keysNow = null; this.drawUI(t); uiEnd(ctx);
  },
  end() { const s = Run.s; if (this.go === 'hands' && s) s.nobFrom = 2; Crossroads.end.call(this); },
}));
