'use strict';
// ONE LONG NIGHT (plan 50, section 5; 2026-12-13): how the two as one are met, under the full moon in the Ember Hills. Built on the Saint's
// scene (js/scene-lightsout.js). What each way through it gives, and when there is a moon at all: js/twonight.js.
//
//   - they walk up into the hills at night, and it's raining, where it never rains. The rain stops on its way down;
//   - the moon comes up from behind the hills, far too big, and there are two people standing against it, back to back. They never look round;
//   - the party asks what they want, and she tells them. Her first line goes by how each of them was left earlier in the run;
//   - STOP THEM: she starts a sentence and he says the last word of it. The fight opens on the same two people (ARRIVE.asone);
//   - WALK ON: past them, and they wait;
//   - met before: what's said goes by how it ended the last time.
const TWO_AT = { her: [429, 273], him: [485, 273], stop: { archer: [304, 285], duelist: [280, 297], hero: [256, 286], mage: [230, 298], healer: [206, 287] } };
const twoMod = (a, n) => ((a % n) + n) % n;

const TwoNight = Object.create(LightsOut, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ saint: 'THE SAINT', shroud: 'THE SHROUDED MAN' }),
  // (2026-12-13, the user: "the dialogue is a a little disjointed for the event can we remake that") One thread: who is it, what do you want, and why
  // us. The long night only starts once everyone is asleep at the same time, and the party are the last ones up. Every line answers the one before it.
  // ids the clock and the camera use: stop, both (the moon has shown them), met (her first line), know (the reply to it), ans (what he says).
  FIRST: [
    { id: 'rain', who: 'archer', or: 'duelist', mood: 'neutral', text: "Here comes the rain. Anybody want to share a cloak?" },
    { id: 'stop', who: 'mage', mood: 'surprised', text: 'No it isn\'t. Look, it stopped halfway down!' },
    { id: 'his', who: 'duelist', mood: 'neutral', friends: { mage: 'look' }, text: 'It did that when we met the man with the sword.' },
    { id: 'hers', who: 'healer', or: 'mage', mood: 'worried', friends: { hero: 'look' }, text: 'But the fires are going out too. That was the woman with the moon.' },
    { id: 'which', who: 'hero', mood: 'neutral', text: 'So which one is it?' },
    { id: 'both', who: 'mage', mood: 'surprised', friends: { archer: 'recoil', duelist: 'tilt' }, cueWord: "Both", text: 'Um. Both of them.' },
    { id: 'ask', who: 'healer', or: 'duelist', mood: 'stern', text: 'What are you two doing out here?' },
    { id: 'met' },
    { id: 'know', who: 'mage', mood: 'worried', text: 'Trying what together?' },
    { id: 'how', who: 'saint', friends: { hero: 'look' }, cueWord: "everyone", text: 'I can get everyone to sleep, but they always wake up in the morning. He can stop the morning.' },
    { id: 'when', who: 'healer', or: 'duelist', mood: 'worried', text: 'Then when do they wake up?' },
    { id: 'ans', who: 'shroud', friends: { healer: 'bow' }, text: "They don't." },
    { id: 'lie', who: 'saint', text: "It only works if everyone's asleep at the same time, and you're the last ones up. So please, lie down." },
  ],
  AGAIN: {
    won: [
      { id: 'rain', who: 'archer', or: 'duelist', mood: 'neutral', text: "It's raining again." },
      { id: 'stop', who: 'mage', mood: 'surprised', text: "Same as last time. Can you see them yet?" },
      { id: 'both', who: 'hero', mood: 'neutral', text: "Both of them. Just ahead." },
      { id: 'ask', who: 'healer', or: 'mage', mood: 'stern', text: 'You two finally got some sleep last time. Why are you back out here?' },
      { id: 'met', who: 'saint', text: 'Because it was lovely. Now we want everyone to have it.' },
      { id: 'know', who: 'duelist', or: 'mage', mood: 'worried', text: "I liked it too. I'd still like to wake up in the morning." },
      { id: 'ans', who: 'shroud', text: 'Why?' },
    ],
    lost: [
      { id: 'rain', who: 'archer', or: 'duelist', mood: 'worried', text: "It's raining again." },
      { id: 'stop', who: 'mage', mood: 'worried', text: "Look up. The drops are stuck again." },
      { id: 'both', who: 'hero', mood: 'determined', text: "I see them. They're both here." },
      { id: 'ask', who: 'duelist', mood: 'angry', text: "You put us to sleep for two days! I missed four meals!" },
      { id: 'met', who: 'saint', text: 'It was supposed to be longer. Then a dog barked, and somebody got up to see what it wanted.' },
      { id: 'know', who: 'healer', or: 'mage', mood: 'stern', text: 'And what if the dog barks again?' },
      { id: 'how', who: 'saint', text: "I put him to sleep first this time. There's only you left." },
      { id: 'ans', who: 'shroud', text: 'Lie down.' },
    ],
    past: [
      { id: 'rain', who: 'archer', or: 'duelist', mood: 'neutral', text: "It's raining again." },
      { id: 'stop', who: 'mage', mood: 'worried', text: "And it stopped again. So it's them, right?" },
      { id: 'both', who: 'hero', mood: 'neutral', text: "Yeah. They're still here." },
      { id: 'ask', who: 'healer', or: 'mage', mood: 'worried', text: 'Have you two been standing there this whole time?' },
      { id: 'met', who: 'saint', text: "Yes. Whenever you go to sleep, somebody else gets up. It's hard to get everyone at once." },
      { id: 'know', who: 'mage', mood: 'worried', text: 'Maybe that means you should give up?' },
      { id: 'ans', who: 'shroud', text: 'No.' },
      { id: 'lie', who: 'saint', text: "Everyone else is asleep right now. There's only you left. Please, lie down." },
    ],
  },
  // what she says to the first question, by how each of them was left earlier in this run
  MET: {
    won: "Waiting for you. You beat him, and then you beat me, so now we're trying it together.",
    lost: "Waiting for you. You lost to both of us and you still got up again. So now we're trying it together.",
    one: "Waiting for you. You got past him, and you got past me, so now we're trying it together.",
  },
  FIGHT: [
    { id: 'go', who: 'hero', mood: 'determined', text: "We've got people waiting for us. We're going through.", pre: 0.3 },
    { id: 'which', who: 'duelist', or: 'mage', mood: 'neutral', friends: { archer: 'look' }, text: "All right, I'm with you. Which one do we go for first?" },
    { id: 'be', who: 'saint', friends: { mage: 'recoil' }, text: "You won't have to pick. There's only going to be" },
    { id: 'one', who: 'shroud', text: 'one.' },
  ],
  BACK: [
    { id: 'go', who: 'hero', mood: 'neutral', text: "We're not lying down. Come on, let's go.", pre: 0.3 },
    { id: 'wait', who: 'saint', friends: { hero: 'look' }, text: 'Wait, where are you going? We practiced this all' },
    { id: 'week', who: 'shroud', text: 'week.' },
    { id: 'come', who: 'mage', mood: 'flustered', text: 'Sorry! It looked really good!' },
    { id: 'told', who: 'saint', friends: { duelist: 'tilt' }, text: 'They said it looked really good.' },
    { id: 'heard', who: 'shroud', text: 'I heard.' },
  ],
  get CHOICES() {
    return [
      { label: 'Stop them', sub: 'A very hard fight. The run goes on after a win or a loss', go: 'fight' },
      { label: 'Walk on', sub: 'Nothing gained, nothing lost', go: 'back' },
    ];
  },

  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = LO_ORDER.filter(k => here.includes(k)).concat('saint', 'shroud');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {}; this.seats = {}; this.P = {}; this.bowl = null; this.heroDrawn = false; this.strokes = []; this.game = null; this.fx = []; this.got = []; this.gotT = []; this.doneAt = 0; this.humAt = this.wetAt = -9; this.nap = null; this.folk = [];
    this.seed = s.seed || 1;
    const past = this.past = this.pastFix !== undefined ? this.pastFix : twoPast(), how = past && past.how, M = s.twoMet || {}, w = (M.him === 'won') + (M.her === 'won'), l = (M.him === 'lost') + (M.her === 'lost');
    const put = q => (q.id === 'met' && !q.text ? { id: 'met', who: 'saint', text: this.MET[w === 2 ? 'won' : l === 2 ? 'lost' : 'one'] } : q);
    this.LINES = this.cast((past ? this.AGAIN[how === 'won' || how === 'lost' ? how : 'past'] : this.FIRST).map(put));
    this.plan(); this.phase = 'intro'; this.t0 = App.wall;
    if (typeof saiMoonSoon === 'function') saiMoonSoon(ASO_SKY.r, 1, 1.1);
  },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}, I = id => this.li(id);
    T.walk = 0.6; T.arrive = T.walk + 150 / XR.V + 0.4; T.out = []; T.hush = T.arrive - 2.4; T.up = T.wane = T.rise = T.arm = T.sit = T.wake = T.gift = T.leave = T.b = Infinity; T.p = [];
    this.wait = (i, t) => {
      if (i === 0) t = 1.8;          // (whoever is there to say the first of them)
      if (['stop', 'his', 'hers', 'which'].some(id => i === I(id))) t = Math.max(t, T.hush + 1.5);          // (once the rain has stopped, whoever is the first to say something about it)
      if (T.up > 1e6 && (i === I('both') || i === I('ask') || i === I('met'))) { T.up = Math.max(t, T.hush + 1.5) + 0.2; T.wane = T.up + 1.6; return T.up + 6.0; }          // (nobody says anything while it comes up; without Sophie to say so, it comes up all the same)
      if (i === I('met')) return t + 0.4; if (i === I('ans')) return t + 0.5;
      return t;
    };
    this.times(0, 0);
    T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = Infinity; this.len = Infinity;
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length; this.go = go; T.b = t;
    this.LINES = this.LINES.concat(this.cast(go === 'fight' ? this.FIGHT : this.BACK)); const at = id => this.li(id);
    this.wait = (i, u) => { if (go === 'fight' && T.arm > 1e6 && (this.LINES[i].id === 'which' || i === at('be'))) { T.arm = u - (i === at('be') ? 1.2 : 0.2); return i === at('which') ? u + 0.4 : u; } if (go === 'back' && T.leave > 1e6 && (i === at('come') || i === at('told'))) { T.leave = this.E[i - 1] - 0.4; return u; } return u; };
    const end = this.times(i0, t), o = at('one'); if (go === 'fight' && o > 0) { T.rise = this.S[o] - 0.1; }
    if (go === 'fight') this.out = end + 0.9; else this.out = Math.max(end, T.leave + 6.4); this.len = this.out + 1.0; this.phase = 'branch';
  },

  // ---------------------------------------------------------------- the two of them: back to back, as the fight finds them
  twoPose(k, t) {
    const her = k === 'saint', q = Math.floor(t * 12) / 12, p = Object.assign({}, her ? ASO_SHE.st : ASO_HE.st), i = this.LINES.findIndex((l, n) => l.who === k && t > this.S[n] - 0.2 && t < this.E[n] + 0.1), s = i >= 0 ? this.ev(t, this.S[i] - 0.1, this.E[i] - 0.1, 0.5, 0.6) : 0, e = smooth(clamp((t - this.T.rise) / 1.0, 0, 1)), w = her ? 0 : 1.9;
    p.T = q; p.cl = (p.cl || 0) + 1.8 * Math.sin(t * 0.7 + w) + 9 * e; p.drop = (p.drop || 0) + 0.5 + 0.5 * Math.sin(q * 1.05 + w); p.tip += 1.5 * Math.sin(q * 0.5 + w);
    if (her) { p.tip += 5 * s; p.lHx += 3 * s; p.lHy -= 7 * s; p.la = lerp(p.la || 0, 10, s); } else { p.tip -= 5 * s; p.pa += 2 * Math.sin(t * 0.8); }
    return p;
  },
  pose(k, t) { return k === 'saint' || k === 'shroud' ? this.twoPose(k, t) : LightsOut.pose.call(this, k, t); },
  // (how much of them can be seen: nothing, then two dark shapes against the moon, then the two of them)
  seen(t) { const T = this.T; return { al: smooth(clamp((t - T.up - 1.5) / 1.6, 0, 1)), lit: smooth(clamp((t - T.up - 3.8) / 1.8, 0, 1)) }; },
  sprite(kind, t) {
    if ((kind === 'saint' || kind === 'shroud') && !this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART[kind], u: { id: kind === 'saint' ? 0 : 1 } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- where everyone is
  pathIn(k) { const [x, y] = TWO_AT.stop[k]; return [[x - 150, y + 3], [x - 70, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'saint') return { x: TWO_AT.her[0], y: TWO_AT.her[1], dir: -1, gone: 0, on: 0 }; if (k === 'shroud') return { x: TWO_AT.him[0], y: TWO_AT.him[1], dir: 1, gone: 0, on: 0 };
    const off = { archer: 0.25, duelist: 0.18, hero: 0.12, mage: 0.05, healer: 0 }[k] || 0, w = this.walk(t, T.walk - off, this.pathIn(k), XR.V), [x, y] = TWO_AT.stop[k]; if (!this.go || !w.done) return Object.assign(w, { dir: 1 });
    if (this.go === 'back') { const lag = { archer: 0, duelist: 0.4, hero: 0.8, mage: 1.2, healer: 1.8 }[k], low = y > 292 ? 305 : 298; return Object.assign(this.walk(t, T.leave + lag, [[x, y], [lerp(x, 400, 0.7), low], [500, low], [720, low - 8]], XR.V * 1.35), { dir: 1 }); }
    const go = { archer: [10, -13], duelist: [36, 7], hero: [20, 2], mage: [4, 4], healer: [0, 0] }[k]; return Object.assign(this.walk(t, T.arm - 0.2 + off, [[x, y], [x + go[0], y + go[1]]], XR.V * 1.1), { dir: 1 });
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.hero ? this.P.hero.x : 150, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([at, { x, y, z }]); }, W = [372, 157, 1.3];
    k(T.hush - 0.3, 0, 0, 0); k(T.hush + 1.6, 300, 236, 1.75); k(T.up - 0.3, 306, 236, 1.72); k(T.up + 2.6, 400, 150, 1.35); k(T.up + 5.2, 440, 190, 1.62); k(this.En('both'), 440, 191, 1.66); k(this.St('met') + 0.6, 448, 198, 1.8); k(this.En('met') + 0.1, 450, 197, 1.84); k(this.St('know') + 0.9, 376, 198, 1.4); k(this.St('ans') - 0.5, 380, 197, 1.42);
    // A one-word answer can end before the close-up even arrives.
    // Stay on both sides of the road and ease out to the choice instead.
    if (T.choice - this.St('ans') > 2.8) {
      k(this.St('ans') + 1.1, 452, 197, 1.8);
      k(T.choice - 0.95, 453, 197, 1.86);
    }
    k(T.choice + 0.3, ...W);
    if (this.go === 'fight') { k(T.b, ...W); k(T.arm + 0.8, 360, 206, 1.45); const b = this.St('be'); if (b < 1e6) { k(b - 0.3, 362, 206, 1.46); k(b + 1.8, 452, 196, 1.8); k(this.out + 0.8, 455, 196, 2.0); } }
    if (this.go === 'back') { k(T.b, ...W); k(T.leave + 0.8, 380, 226, 1.5); k(T.leave + 4.5, 452, 226, 1.6); k(T.leave + 8, 462, 210, 1.5); }
    const F = { x: lead + 46, y: 240, z: 1.7 }; if (t < K[0][0]) return F; K[0][1] = F; let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1));
    return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { return this.clock() < this.T.hush ? 'event' : null; },          // (nothing plays once the rain has stopped)

  // ---------------------------------------------------------------- the rain. Where it hangs is where the fight's is hanging (asoRain, js/foes/asone-fuse.js)
  rainAt(t) { const T = this.T, u = clamp((t - T.hush) / 1.1, 0, 1); return { rt: Math.min(0, t - T.hush) - 0.55 + 1.1 * (u - u * u / 2), sp: 1 - u }; },
  drawRain(q, t) {
    const { rt, sp } = this.rainAt(t), up = this.moonK(t);
    for (let i = 0; i < 230; i++) {
      const z = j => hash2(i, j, 41), x = -60 + 760 * z(1), y = -20 + twoMod(380 * z(2) + 620 * rt, 380), l = 3 + 5 * z(3) + 13 * sp, tw = sp < 0.05 && hash2(i, Math.floor(t * 5), 6) < 0.03 + 0.03 * up; q.globalAlpha = (0.35 + 0.45 * z(4)) * lerp(0.45 + 0.2 * sp, 1, up); q.fillStyle = tw ? '#ffffff' : '#8a90c8'; q.fillRect(Math.round(x), Math.round(y - 13 * sp), 1, Math.round(l)); if (sp < 0.5) { q.fillStyle = '#dfe6ff'; q.fillRect(Math.round(x), Math.round(y + l), 1, 1); }
      if (sp > 0.1 && i < 90) { const X = -40 + 720 * hash2(i, 7, 41), Y = 214 + 130 * hash2(i, 8, 41), p = twoMod(rt * 2.2 + hash2(i, 9, 41), 1); if (p < 0.3) { q.globalAlpha = 0.5 * sp * (1 - p / 0.3); const r = 1 + p * 12; q.fillRect(Math.round(X - r), Math.round(Y), 1, 1); q.fillRect(Math.round(X + r), Math.round(Y), 1, 1); q.fillRect(Math.round(X), Math.round(Y - 2 * p * 6), 1, 1); } }          // (where it lands)
    } q.globalAlpha = 1;
  },
  // the moon, coming up from behind the hills to where the fight's is
  moonK(t) { return smooth(clamp((t - this.T.up) / 5.4, 0, 1)); },
  drawMoon(q, t) {
    const k = this.moonK(t); if (k <= 0) return; const { x, r } = ASO_SKY, y = lerp(250, ASO_SKY.y, k), e = smooth(clamp((t - this.T.rise) / 1.4, 0, 1)); q.save(); q.beginPath(); q.moveTo(-130, -130); for (let i = -130; i <= 770; i += 2) q.lineTo(i, hnightCrest(i)); q.lineTo(770, -130); q.closePath(); q.clip();
    for (let i = 0; i < 420; i++) { const a = hash2(i, 1, 2951) * TAU, d = r + 2 + (26 + 20 * e) * Math.pow(hash2(i, 2, 2951), 2) * (0.8 + 0.2 * Math.sin(t * 1.1 + i)); q.globalAlpha = (0.5 + 0.3 * e) * (1 - hash2(i, 2, 2951)); faPx(q, x + Math.cos(a) * d, y + Math.sin(a) * d, hash2(i, 3, 2951) < 0.5 ? '#ffe4b4' : Math.cos(a) > 0 ? '#a43e66' : '#e0a860'); } q.globalAlpha = 1;
    q.drawImage(saiMoonImg(r, 1, 1.1), Math.round(x - r), Math.round(y - r)); q.restore();
  },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.sounds(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus, k = this.moonK(t), V = this.seen(t), e = smooth(clamp((t - T.rise) / 1.2, 0, 1));
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('hillsnight'); Light.amb = FIELDS.hillsnight.amb.map((a, i) => a * lerp([0.66, 0.7, 0.8][i], 1, k));
    const sp = {}; for (const q of this.kinds) { if (q !== 'hero') this.P[q] = this.place(q, t); sp[q] = this.sprite(q, t); }
    const g = Lens.begin(); Stage.draw(g); Lens.chunky(q => this.drawMoon(q, t));
    const lights = k > 0 ? [{ x: ASO_SKY.x, y: lerp(250, ASO_SKY.y, k), r: 190, col: [255, 236, 206], a: 0.4 * k }, { x: 458, y: 268, r: 130, col: [255, 226, 180], a: 0.34 * k + 0.2 * e }] : []; Light.build(App.wall, lights); Light.apply(g);
    const two = q => q === 'saint' || q === 'shroud', all = this.kinds.filter(q => !two(q) || V.al > 0.01).map(q => ({ k: q, at: this.P[q], st: sp[q] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * (two(s.k) ? V.al : 1)); }
    for (const s of all) { const L = Light.at(s.at.x), o = { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: two(s.k) ? V.lit : 1 }; if (two(s.k) && V.lit < 1) sprDraw(g, this.dark(s), s.at.x, s.at.y, { alpha: V.al }); sprDraw(g, s.st, s.at.x, s.at.y, o); }
    { const A = FIELD_ANIM.hillsnight; g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; A.glow(g, App.wall); g.restore(); Lens.chunky(q => this.drawRain(q, t)); g.imageSmoothingEnabled = false; g.drawImage(Stage.front, -Stage.M, -Stage.M); }
    if (this.go === 'fight' && t > this.out - 0.2) Lens.chunky(q => { q.globalAlpha = 0.5 * smooth(clamp((t - this.out + 0.2) / 0.8, 0, 1)); q.fillStyle = '#05040e'; q.fillRect(-100, -100, 860, 580); q.globalAlpha = 1; });
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); this.keysNow = null; Crossroads.drawUI.call(this, t); uiEnd(ctx);
  },
  // their shape, with nothing in it but the night
  dark(s) {
    const S = this.seats[s.k], c = S.dk || (S.dk = document.createElement('canvas')), st = s.st; if (c.width !== st.c.width || c.height !== st.c.height) { c.width = st.c.width; c.height = st.c.height; }
    const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.drawImage(st.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#07060f'; q.fillRect(0, 0, c.width, c.height); return Object.assign({}, st, { c });
  },
  sounds(t) {
    const T = this.T; if (t < T.hush && !(this.wetAt > t - 0.7 && this.wetAt <= t)) { this.wetAt = t; Sfx.play('cnRain', 0, { g: 1 }); }
    this.cue('hush', T.hush, 'cnStop'); this.cue('moon', T.up + 0.3, 'asoNear', { dur: 4.6 }); this.cue('moon2', T.up + 4.9, 'saiBell', { i: 0 });
    if (this.go === 'fight') { this.cue('arm', T.arm + 0.1, 'rvSwish'); this.cue('one', T.rise + 0.2, 'asoHeart'); } if (this.go) this.cue('fade', this.out, 'whoosh');
  },
  key(code) { return Crossroads.key.call(this, code); },
  end() { Light.amb = FIELDS[Stage.field].amb; this.nap = null; Crossroads.end.call(this); },
}));
