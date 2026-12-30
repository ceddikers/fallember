'use strict';
// plan 41 step 6b, batch B: the picture cutscenes of the stranger and the rival played as scenes, the way the duelist's
// meeting is (js/scene-duelist.js). The user: "more animated cutscenes with characters interacting w/ each other ...
// make sure movements and actions are smoothly animated ... making scenes flow naturally with normal talk should take
// priority", then "go and do this for all the cutscenes!!"
//
//   stranger     after the Shell Beast, the Drowned Court at sunset: the kind man comes down the wet steps
//   rivalMeet    act 2, Mistpine Hollow's road: the show-off with the lightning blade wants a duel (before the event)
//   rivalWon     the same road after the duel, the hero still standing: the rival calls it, gives a prize, leaves
//   rivalLost    the same road, the hero down on one knee: the rival leaves a potion
//   bearerAfter  the Frozen Mere at night, the bearer frozen where it fell: the stranger takes its cold sword
//
// Each registers in ANIM_SCENES, so Cutscene.play(id) plays it in place of the pictures (js/cutscene.js), and what
// comes after (the event's choice, the reward, the map) is unchanged. Who is on the run is who is in the scene: a
// line of someone who isn't here goes to whoever else may say it (alt), or is dropped; need / without pick a line by
// who is here. tools/scene-stranger.html, scene-rival.html and scene-bearer.html play and film them.
//
// Built on the crossroads and the campfire (js/crossroads.js, js/campscene.js): their walking (smoothPath, the hero's
// planted stride, castWalk), line timing, the hero's rig; and the duelist's scene for key-pose tracks.

const SCB = { BAR: 22, CPS: 34 };

const SceneB = Object.assign(Object.create(Crossroads), {
  NAMES: castTags({ stranger: 'THE STRANGER', rival: 'THE RIVAL' }),
  RIGHT: { stranger: true, rival: true },          // (their faces on the right of the talk box, looking in)
  ORDER: ['hero', 'mage', 'duelist'], OTHERS: [], FIELD: 'yard', FOCUS: 450, TILT: 0.6,

  // ---------------------------------------------------------------- starting
  // s: the run (who is in the party); E: unused (these scenes hold no choice); then(): called at the end
  start(s, E, then) {
    const P = s ? [].concat((s.party || []).map(p => p.kind), (s.bench || []).map(p => p.kind || p)) : [];
    this.here = k => k === 'hero' || this.OTHERS.includes(k) || P.includes(k);
    this.kinds = this.ORDER.filter(k => this.here(k)).concat(this.OTHERS);
    this.then = then; this.cues = {}; this.seats = {}; this.P = {}; this.go = null; this.camFix = this.camFix || null;
    this.LINES = this.cast(this.SCRIPT);
    this.plan();
    this.phase = 'play'; this.tc = 0; this.w0 = App.wall;
    if (typeof Fx !== 'undefined') Fx.clear();
  },
  cast(L) {
    const h = k => this.here(k);
    return L.filter(l => (!l.need || [].concat(l.need).every(h)) && (!l.without || ![].concat(l.without).some(h)))
      .map(l => (h(l.who) ? l : (l.alt || []).some(h) ? Object.assign({}, l, { who: l.alt.find(h) }) : null)).filter(Boolean).map(nameLine);
  },
  clock() { return this.tc; },
  li(id) { return this.LINES.findIndex(l => l.id === id); },
  atId(id, word) { const i = this.li(id); return i < 0 ? Infinity : this.at(i, word); },
  S_(id) { const i = this.li(id); return i < 0 ? Infinity : this.S[i]; },
  E_(id) { const i = this.li(id); return i < 0 ? Infinity : this.E[i]; },
  // the first of these lines that is in this cast (when a moment waits on a line that may not be said)
  S1(...ids) { for (const id of ids) if (this.li(id) >= 0) return this.S_(id); return Infinity; },
  E1(...ids) { for (const id of ids) if (this.li(id) >= 0) return this.E_(id); return Infinity; },

  // when each letter of each line shows (as the duelist's scene: normal talk, a little quicker to read on)
  times(i0, t) {
    const S = this.S, E = this.E, C = this.C;
    for (let i = i0; i < this.LINES.length; i++) {
      const L = this.LINES[i];
      t += L.pre || 0;
      if (this.wait) t = Math.max(t, this.wait(i, t));
      S[i] = t;
      const cps = (L.cps || SCB.CPS) * textK(), at = []; let u = 0;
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

  // the scene clock: stopped while Options are open
  rate() { return typeof Options !== 'undefined' && Options.open ? 0 : 1; },
  tick() {
    const dt = clamp(App.wall - this.w0, 0, 0.1); this.w0 = App.wall;
    const step = dt * this.rate();
    // Only the closing fade follows out. Leave dialogue, prompts and
    // authored pauses alone, even when a scene has several parts.
    if (this.tc >= this.out && this.len > this.out && typeof Cutscene !== 'undefined' && Cutscene.anim === this) {
      const span = this.len - this.out, left = this.len - this.tc;
      this.tc += step * Math.max(1, span / (uiMotion() ? 0.42 : 0.1));
      // At low frame rates the entire reduced-motion fade can fit in one
      // tick. Paint its last frame before end() hands the canvas on.
      if (left > span * 0.08 && this.tc >= this.len) { this.tc = this.len; return; }
    } else this.tc += this.readStep(this.tc, step);
    if (this.phase && this.tc >= this.len) this.end();
  },

  // ---------------------------------------------------------------- tracks
  // key poses: [[time reached, pose, how long it takes to get there, ease]], each from the one before. (A key with no
  // blend time holds what came before until it is reached: a NaN here once hid the fencer.)
  keys(K, t) {
    let cur = K[0][1];
    for (let i = 1; i < K.length; i++) {
      const [tk, pk, d, e] = K[i];
      if (t >= tk) { cur = pk; continue; }
      if (!(d > 0)) return cur;
      const s = tk - d;
      if (t <= s) return cur;
      let u = (t - s) / d;
      u = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'lin' ? u : smooth(u);
      return poseMix(cur, pk, u);
    }
    return cur;
  },
  num(K, t) { return this.keys(K.map(k => [k[0], { v: k[1] }, k[2], k[3]]), t).v; },
  // a pose with some channels eased toward other values: o[c] = target, k how far
  toward(p, o, k) { if (k > 0.0005) for (const c in o) p[c] += (o[c] - p[c]) * k; return p; },
  breath(t, id) { return Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1; },

  // ---------------------------------------------------------------- the hero
  heroFlat(st, hR, hL, lean) { return gcFlat(GC.pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }); },
  SIDE_L: { f: 2, s: -8, u: 70 },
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
    S.p = h.p;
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
  // where the hero's near hand is on the field now (null before his first frame; he's drawn turned, so it's on the right side of him already)
  heroHand() { const H = this.P.hero, hh = this.seats.hero && this.seats.hero.hands; return H && hh ? { x: H.x + hh.R.x, y: H.y + hh.R.y } : null; },
  // is he turned to the left at t (worked out, so it's right before he is drawn as well as after)
  heroLeft(t) { return Math.cos(this.heroAt(t).ang) < -0.01; },

  // ---------------------------------------------------------------- the others' sprites
  sprite(kind, t) {
    if (kind === 'hero') return this.heroSprite(t);
    const A = ART[kind], C = this.P[kind];
    const S = this.seats[kind] = this.seats[kind] || { v: { x: 0, y: 0, lift: 0, art: Object.create(A) }, st: {}, m: {} };
    S.v.x = C.x; S.v.y = C.y;
    // (cloth trails the way the body really moves: a mirrored art's cloth is stepped mirrored only while it is shown so)
    if (A.mirror) S.v.art.mirror = C.dir < 0;
    const p = this.listeningPose(kind, t, this.pose(kind, t)), cloth = A.cloth ? View.clothOf(S.v, p, t) : null;
    S.p = p;
    const key = Object.values(p).map(n => (typeof n === 'number' ? Math.round(n * 4) : n)).join() + (cloth ? '|' + cloth.key : '');
    if (key !== S.key) { A.draw(p, S.st, { cloth, noBlade: (kind === 'rival' && !!this.stowRivalBlade) || (kind === 'duelist' && !!this.stowRapier) }); S.key = key; S.flip = null; }
    if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; }
    return S.st;
  },
  // every channel of every pose, at a time, checked for a number that isn't one (tools: &dump=1 reports it)
  nanReport() {
    const bad = [];
    for (let t = 0; t < Math.min(this.len, 200); t += 0.05) {
      for (const k of this.kinds) {
        let p;
        if (k === 'hero') { const h = this.heroAt(t); p = Object.assign({ x: h.x, y: h.y, ang: h.ang }, h.p); }
        else { const C = this.place(k, t); this.P[k] = C; p = Object.assign({ x: C.x, y: C.y, dir: C.dir }, this.pose(k, t)); }
        for (const c in p) if (typeof p[c] === 'number' && !isFinite(p[c])) { bad.push(k + '.' + c + '@' + t.toFixed(2)); break; }
      }
      if (this.extraCheck) this.extraCheck(t, bad);
      if (bad.length > 20) break;
    }
    return bad;
  },

  // ---------------------------------------------------------------- one frame
  draw(ctx) { this.tick(); if (this.phase) this.render(ctx, this.tc); },
  render(ctx, t) {
    this.t = t;
    this.sounds(t);
    const c = this.camFix || this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use(this.FIELD);
    Lens.focus = this.FOCUS;
    const g = Lens.begin();
    Stage.draw(g);
    const glow = this.glows ? this.glows(t) : [];
    Light.build(App.wall, glow);
    Light.apply(g);
    if (this.under) Lens.chunky(q => this.under(q, t));
    // everyone, back to front (the hero first: the others reach for where his hands are)
    const all = [];
    for (const k of this.kinds) {
      if (k !== 'hero') this.P[k] = this.place(k, t);
      const st = this.sprite(k, t), a = this.P[k].a == null ? 1 : this.P[k].a;
      if (st && st.w && a > 0.01) all.push({ k, at: this.P[k], st, a, yDraw: this.P[k].lift ? this.P[k].y - this.P[k].lift : null, after: this.afterOf ? this.afterOf(k) : null });
    }
    if (this.extras) for (const e of this.extras(t)) all.push(e);
    all.sort((a, b) => a.at.y - b.at.y);
    const beat = this.stageReaction(t, all);
    Lens.chunky(q => Fx.drawFloor(q, t));
    for (const s of all) if (s.st) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * s.a * (s.sh == null ? 1 : s.sh)); }
    for (const s of all) {
      if (s.st) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw == null ? s.at.y : s.yDraw, { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: s.a }); }
      if (s.after) Lens.chunky(q => s.after(q, t));
    }
    if (this.over) Lens.chunky(q => this.over(q, t));
    Lens.chunky(q => Fx.draw(q, t));
    if (glow.length) Light.glow(g, glow.filter(l => l.soft).map(l => ({ x: l.x, y: l.y, r: l.soft, col: l.col, a: l.a * 0.6 })));
    this.drawReaction(beat); Stage.drawFront(g);
    Lens.end(ctx, { tilt: this.TILT });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  sounds() {},
  cue(id, at, snd, fx) { const t = this.t; if (t >= at && t < at + 0.5 && !this.cues[id]) { this.cues[id] = true; if (snd) Sfx.play(snd); if (fx && typeof Fx !== 'undefined') fx(); } },
  // the camera along a track of [time, {x, y, z}], eased between
  camTrack(keys, t) {
    keys = keys.filter(k => isFinite(k[0])).sort((a, b) => a[0] - b[0]);
    this.easePans(keys);
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },

  // ---------------------------------------------------------------- the talk box
  drawUI(t) {
    const g = UI.g, BAR = SCB.BAR;
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      // (as at the campfire and the duelist's meeting: the box at the foot of the screen, the face on the side they stand on)
      const L = N.L, right = !!this.RIGHT[L.who], top = AH - BAR - 74, face = TalkFaces.has(L.who);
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
    r2Keys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, Math.max(6, Math.round(BAR / 2) + 4));
    // up out of black at the start, down into it at the end
    const dark = this.sceneShade(t);
    if (dark > 0.004) { g.save(); g.globalAlpha = dark; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  sceneShade(t) {
    const live = typeof Cutscene !== 'undefined' && Cutscene.anim === this;
    const opening = live ? (uiMotion() ? 1 - smooth(t / 0.65) : 0) : 1 - smooth((t - 0.2) / 1.4);
    return Math.max(opening, smooth((t - this.out) / (this.len - this.out)));
  },

  // ---------------------------------------------------------------- keys and the mouse
  key(code) {
    const t = this.tc;
    if (DODGE_KEYS.has(code)) {
      // skip: on to the fade at the end
      Sfx.play('uiBack');
      if (t < this.out) this.tc = this.out;
      return true;
    }
    if (!ACT_KEYS.has(code)) return true;
    return this.readAhead(t, this.out);
  },
  hover() {},
  click(x, y, button) { this.key(button === 2 ? 'ShiftLeft' : 'Space'); },
  end() {
    const then = this.then;
    this.phase = null; this.then = null;
    if (typeof Fx !== 'undefined') Fx.clear();
    if (then) then();
  },
});

// ================================================================ THE KIND STRANGER (after the Shell Beast)
// The Drowned Court at sunset, the fight just over. The hero and the mage stand among the broken shell plates; she is
// holding her arm. A lantern shows at the top of the steps on the right, and a tall man in grey comes down them,
// slowly, the water running over the treads round his robe. He thanks them, and tells them about the Abbey. He sees
// her arm, steps in, stoops and holds his hand over it, and a soft light goes into it. He takes a twist of paper from
// his sleeve and holds it out to the hero, who steps in and takes it: ash from the Abbey's lamps. He warns them about
// the fog, bows, turns, and goes back up the steps; the light goes with him. Nobody asked his name.
// (plan 12: he is the villain, and plays it warm: polite, long lines, questions, thank yous, nothing he says untrue.
// The pictures' last exchange, "He knew about your arm", is left out: the user asked that he never be hinted at.)
const SCBS = {
  hero: [282, 258], mage: [304, 288],
  top: [664, 110], foot: [470, 201], stand: [380, 276],
  heal: [344, 288], give: [362, 272], heroGive: [318, 256],
  stairs: { x: 478, w: 20, h: 11, n: 8, floor: 198 },
  // the shell plates the beast left on the court (x, y, size, turn)
  plates: [[436, 304, 9, 0.4], [452, 314, 6, 2.1], [214, 318, 8, 1.2], [470, 244, 7, 3.0], [404, 252, 5, 0.9], [246, 246, 6, 2.6]],
};
// the steps' tread under x (each step's tread level, dropping to the next over its last few pixels)
function scbStairY(x) {
  const S = SCBS.stairs, u = (x - S.x) / S.w;
  if (u <= 0) return S.floor + 3 * smooth(clamp(-u * 2, 0, 1));
  const i = Math.min(S.n - 1, Math.floor(u)), f = u - i;
  // Ease onto the first tread as well. The old first step was an
  // eleven-pixel vertical cut at the exact edge of the floor.
  if (i === 0) return S.floor - S.h * (smooth(f / 0.32) + smooth((f - 0.72) / 0.28));
  return S.floor - (i + 1) * S.h - (i < S.n - 1 ? S.h * smooth((f - 0.72) / 0.28) : 0);
}

const StrangerScene = Object.assign(Object.create(SceneB), {
  FIELD: 'tidecourt', ORDER: ['hero', 'mage'], OTHERS: ['stranger'], FOCUS: 470,
  SCRIPT: [
    { id: 'thanks', who: 'stranger', mood: 'thankful', text: 'Thank you. That creature\'s been turning pilgrims back since the spring. I was beginning to miss the noise.' },
    { id: 'pilgrims', who: 'mage', mood: 'surprised', text: 'Pilgrims? Where do they all go? Oh, sorry. Hi.' },
    { id: 'abbey', who: 'stranger', mood: 'smile', need: 'mage', text: 'To the Abbey, a little higher up. We leave a lamp burning in the window. You\'re welcome to stay.' },
    { id: 'abbey', who: 'stranger', mood: 'smile', without: 'mage', text: 'There\'s an Abbey a little higher up. We leave a lamp burning in the window. You\'re welcome to stay.' },
    { id: 'up', who: 'hero', mood: 'neutral', need: 'mage', friends: { mage: 'look' }, cueWord: "hole", text: 'We\'re going all the way up. I\'m going to close that hole.' },
    { id: 'up', who: 'hero', mood: 'neutral', without: 'mage', text: "Thanks. I'm going all the way up, though. I want to close that hole." },
    { id: 'arm', who: 'stranger', mood: 'concerned', need: 'mage', friends: { mage: 'duck' }, cueWord: "arm", text: 'Before you do, may I have a look at that arm? You haven\'t moved it since the shell came down.' },
    { id: 'fine', who: 'mage', mood: 'flustered', friends: { hero: 'lean' }, cueWord: 'Ow', text: 'Oh, it\'s fine. See? Ow. Okay, yes, please.' },
    { id: 'take', who: 'stranger', mood: 'smile', need: 'mage', text: 'There. Keep it warm tonight. And take some of this with you, would you?' },
    { id: 'take', who: 'stranger', mood: 'lantern', without: 'mage', text: 'Then would you take this, for the road?' },
    { id: 'what', who: 'hero', mood: 'half', text: 'What is it?' },
    { id: 'ash', who: 'stranger', mood: 'lantern', text: 'Ash from our lamps. If someone goes down, this\'ll get them back on their feet.' },
    { id: 'thx', who: 'hero', mood: 'neutral', text: "Thanks. I'll bring the rest back." },
    { id: 'fog', who: 'stranger', mood: 'concerned', need: 'mage', friends: { mage: 'soft' }, text: 'Oh, no, thank you. I\'d much rather you came back in one piece. Stay together in that fog.' },
    { id: 'fog', who: 'stranger', mood: 'concerned', without: 'mage', text: 'Oh, no, thank you. I\'d much rather you came back in one piece. Do be careful in that fog.' },
    { id: 'nice', who: 'mage', mood: 'happy', text: 'Look, I can move it again! He was really nice, right?' },
    { id: 'name', who: 'mage', mood: 'worried', friends: { hero: 'tilt' }, cueWord: "name", text: 'Oh no, I never asked his name.' },
    { id: 'nice', who: 'hero', mood: 'worried', without: 'mage', text: "Wait. I didn't get his name." },
  ],

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.light = 1.9;          // (his lantern shows at the top of the steps; he is walking on to the top step)
    // Measure the same paths we animate. Stair height comes from
    // scbStairY, so the travel on the stairs is horizontal.
    T.stairs = [SCBS.top, [SCBS.foot[0], SCBS.top[1]]];
    T.home = [SCBS.give, [420, 250], SCBS.foot];
    T.stairsD = this.walkLen(T.stairs, 30); T.floor = T.light + T.stairsD;
    T.standD = this.walkLen([SCBS.foot, [430, 262], SCBS.stand], 30); T.stand = T.floor + T.standD;
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'thanks') return Math.max(t, T.light + 2.4);
      if (id === 'pilgrims') return Math.max(t, T.floor - 0.6);
      if (id === 'abbey') return Math.max(t, T.stand - 2.2);
      if (id === 'arm') return Math.max(t, T.stand + 0.2);
      // the healing: once she says yes, he steps in, stoops, his hand over her arm; "There." once the light has gone in
      if (id === 'fine') { T.healStep = this.S1('fine') + 1.2; return t; }
      if (id === 'take') {
        if (this.li('fine') >= 0) { T.healStep = this.E_('fine') - 0.4; T.stoop = T.healStep + 0.9; T.glow = T.stoop + 0.45; T.glowEnd = T.glow + 1.8; t = Math.max(t, T.glowEnd - 0.2); }
        T.up = (T.glowEnd != null ? T.glowEnd + 0.3 : this.E_('up') + 0.2); T.back = T.up + 0.2;
        T.draw = Math.max(T.up + 0.9, t + (T.glowEnd != null ? 1.6 : 0.2)); T.offer = T.draw + 0.9;
        return Math.max(t, T.draw - (T.glowEnd != null ? 1.6 : 0.2));
      }
      if (id === 'what') { T.heroStep = this.at(i - 1, 'would') - 0.1; T.grip = T.heroStep + this.walkLen([SCBS.hero, SCBS.heroGive], 22) + 0.3; T.let = T.grip + 0.5; return Math.max(t, T.grip - 0.2); }
      if (id === 'nice') { const f = this.li('fog'); T.bow = this.at(f, 'thank') - 0.2; T.bowUp = T.bow + 1.5; }
      if (id === 'nice') { T.turn = this.E[i - 1] - 0.15; T.leave = T.turn + 0.75; return Math.max(t, T.leave + 1.2); }
      return t;
    };
    this.times(0, 0);
    if (T.let != null) T.heroBack = Math.max(T.let + 0.5, this.atId('ash', 'If') - 0.3);
    if (T.healStep == null) { T.healStep = T.stoop = T.glow = T.glowEnd = Infinity; }
    if (T.up == null) { T.up = T.back = T.draw = T.offer = Infinity; }
    if (T.heroStep == null) T.heroStep = T.grip = T.let = T.heroBack = T.look = Infinity;
    if (T.bow == null) T.bow = T.bowUp = this.E[this.LINES.length - 1] + 0.3;
    if (T.turn == null) { T.turn = T.bowUp + 1.2; T.leave = T.turn + 0.75; }
    T.homeD = this.walkLen(T.home, 24);
    T.leaveD = T.homeD + this.walkLen(T.stairs, 22);
    const last = this.E[this.LINES.length - 1];
    this.out = Math.max(last + 0.5, T.leave + 6.5); this.len = this.out + 1.4;
  },

  // ---------------------------------------------------------------- where they are
  place(k, t) {
    const T = this.T;
    if (k === 'mage') return { x: SCBS.mage[0], y: SCBS.mage[1], dir: 1, on: 0, gone: 0 };
    if (k !== 'stranger') return null;
    // down the steps (each tread under him in turn), across the court to them, in to her arm, back a step, and after
    // the bow, back the way he came
    let x, y, on = 0, gone = 0, dir = -1;
    if (t < T.floor) {
      const w = this.walk(t, T.light, T.stairs, 30);
      x = w.x; y = scbStairY(x); on = w.on; gone = w.gone;
    } else if (t < T.healStep || !isFinite(T.healStep) && t < T.back) {
      const w = this.walk(t, T.floor, [SCBS.foot, [430, 262], SCBS.stand], 30); x = w.x; y = w.y; on = w.on; gone = 182 + w.gone;
    } else if (t < T.back) {
      const w = this.walk(t, T.healStep, [SCBS.stand, SCBS.heal], 18); x = w.x; y = w.y; on = w.on; gone = 400 + w.gone;
    } else if (t < T.leave) {
      const w = this.walk(t, T.back, [isFinite(T.healStep) ? SCBS.heal : SCBS.stand, SCBS.give], 16); x = w.x; y = w.y; on = w.on; gone = 500 + w.gone;
    } else {
      // (the floor back to the steps, then up them)
      const D1 = T.homeD;
      if (t < T.leave + D1) { const w = this.walk(t, T.leave, T.home, 24); x = w.x; y = w.y; on = w.on; gone = 600 + w.gone; }
      else { const w = this.walk(t, T.leave + D1, [T.stairs[1], T.stairs[0]], 22); x = w.x; y = scbStairY(x); on = w.on; gone = 800 + w.gone; }
    }
    if (t >= T.turn) dir = 1;
    return { x, y, dir, on, gone };
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) { return k === 'stranger' ? this.strPose(t) : k === 'mage' ? this.magePose(t) : null; },

  strPose(t) {
    const T = this.T, ev = this.ev, up = this.up, C = this.P.stranger, at = (id, w) => this.atId(id, w);
    const p = Object.assign({}, KS_POSES.idle);
    // walking: slow long steps under the robe (one to each tread on the steps), the lantern swinging behind on its hook
    p.go = C.on; p.gait = C.gone / 20;
    p.sl = 90 + C.on * (10 + 8 * Math.sin(C.gone / 20 * Math.PI)); p.lean += 1.5 * C.on;
    // a slow breath, the lantern turning a little on its hook
    const q = Math.floor(t * 30) / 30; p.rHy += 0.6 * Math.sin(q * 1.4); p.sl += 4 * Math.sin(q * 0.7) * (1 - C.on); p.lg = 0.55 + 0.06 * Math.sin(q * 1.3);
    // "Thank you.": a bow of the head as he comes down; "since the spring": he looks over the court at the shells
    p.tip += 10 * ev(t, this.S_('thanks') - 0.1, at('thanks', 'That') + 0.1, 0.3, 0.4);
    p.tip += 6 * ev(t, at('thanks', 'creature') - 0.1, this.E_('thanks'), 0.4, 0.5);
    // "Up here?": his free hand up the mountain, behind him; "You would be welcome": the open hand to them
    const hi = ev(t, at('abbey', 'higher') - 0.2, at('abbey', 'We') + 0.1, 0.35, 0.4);
    this.toward(p, { lHx: -6, lHy: -62, lEx: -2, lEy: -52, tip: -8, open: 1 }, hi);
    const wel = ev(t, at('abbey', 'We') - 0.1, this.E_('abbey') + 0.2, 0.4, 0.45);
    this.toward(p, { lHx: 15, lHy: -44, lEx: 7, lEy: -45, open: 1, tip: 10, lean: 3 }, wel);
    // her arm: his head tipped kindly to her; stepping in, stooped, his open hand over her arm; the light goes in
    const look = ev(t, this.S_('arm') - 0.2, T.healStep + 0.2, 0.4, 0.4); p.tip += 14 * look; p.lean += 2 * look;
    const st = ev(t, T.healStep + 0.3, T.up + 0.2, 0.8, 0.8), hk = ev(t, T.stoop, T.up, 0.55, 0.6);
    this.toward(p, { lean: 8, tip: 20, drop: 7, sa: -80 }, st);
    if (hk > 0 && this.P.mage) { const M = this.P.mage; this.towardHand(p, C, M.x + 16, M.y - 22 - 2 * Math.sin(Math.max(0, t - T.glow) * 2.2) * ev(t, T.glow, T.glowEnd, 0.3, 0.3), hk); p.open = 1; }
    p.lg += 0.3 * ev(t, T.glow, T.glowEnd, 0.4, 0.6);
    // the ash: his free hand into his sleeve and out with it; held out to the hero; let go
    const sl = ev(t, T.draw - 0.5, T.draw + 0.15, 0.35, 0.3);
    this.toward(p, { lHx: 3, lHy: -48, lEx: 6, lEy: -44, tip: 6, open: 0 }, sl);
    const off = ev(t, T.draw + 0.1, T.let + 0.25, 0.6, 0.45);
    this.toward(p, { lHx: 22, lHy: -47, lEx: 10, lEy: -46, open: 0, tip: 8, lean: 4 }, off);
    // "Ash from our lamps": the lantern lifted a hand's width, his eyes on it
    const lamp = ev(t, at('ash', 'Ash') - 0.2, at('ash', 'If') + 0.1, 0.4, 0.5); p.rHy -= 8 * lamp; p.tip -= 10 * lamp; p.lg += 0.25 * lamp;
    // the bow, slow and low; straight again; turned round (his hands drawn in, at the bottom of the turn) to go
    const bow = ev(t, T.bow, T.bowUp + 0.2, 0.6, 0.7);
    this.toward(p, { lean: 5, tip: 22, drop: 2, lHx: 6, lHy: -40, lg: 0.4 }, bow);
    const tn = ev(t, T.turn - 0.4, T.turn + 0.45, 0.35, 0.4);
    this.toward(p, { lean: 3, tip: 14, drop: 2, lHx: 1, lHy: -36, rHx: 5, sa: -90 }, tn);
    return p;
  },
  // his far hand taken to a place on the field (he faces left: drawn mirrored)
  towardHand(p, C, wx, wy, k) { p.lHx += ((C.x - wx) * -C.dir - p.lHx) * k; p.lHy += (wy - C.y - p.lHy) * k; p.lEx += ((C.x - wx) * -C.dir * 0.45 - p.lEx) * k; p.lEy += (-46 - p.lEy) * k; },

  magePose(t) {
    const T = this.T, ev = this.ev, up = this.up, C = this.P.mage, at = (id, w) => this.atId(id, w);
    const p = Object.assign({}, MAGE_POSES.idle);
    p.drop += this.breath(t, 3);
    // holding her near arm (the book hugged in it), head down a little, until it's mended
    const hold = 1 - up(t, T.stoop - 0.2, 0.5);
    this.toward(p, { lEx: 3, lEy: -12, lHx: 5, lHy: -11, tip: 4, drop: 1 }, hold * (1 - 0.6 * ev(t, this.S_('pilgrims') - 0.1, this.E_('pilgrims'), 0.3, 0.4)));
    // held out to him, still while the light goes in; drawn back in once it's done
    const out = ev(t, T.stoop - 0.2, T.glowEnd + 0.1, 0.5, 0.45);
    this.toward(p, { lEx: 7, lEy: -17, lHx: 13, lHy: -18, lean: 0.5 }, out);
    // the light at the top of the steps: up on her toes, looking
    const see = ev(t, T.light + 0.6, this.E_('thanks') + 0.4, 0.5, 0.6); p.tip -= 7 * see; p.lean -= 0.5 * see;
    // "Pilgrims? Up here?": her free hand out, up the mountain; "Oh, sorry. Hi.": a small wave, both hands back to the book
    const pil = ev(t, this.S_('pilgrims') - 0.1, at('pilgrims', 'Oh') - 0.1, 0.3, 0.35);
    this.toward(p, { lEx: 7, lEy: -21, lHx: 12, lHy: -28, tip: -6, lean: -1 }, pil);
    const hi = ev(t, at('pilgrims', 'Hi') - 0.25, this.E_('pilgrims') - 0.1, 0.2, 0.3), wv = Math.sin((t - at('pilgrims', 'Hi')) * 14);
    this.toward(p, { lEx: 6, lEy: -24, lHx: 8 + 1.5 * wv, lHy: -31, tip: 4 }, hi);
    // "It's fine.": she pulls the arm in; "okay, it hurts a bit": her head down, sheepish
    const fine = ev(t, this.S_('fine') - 0.1, this.E_('fine') + 0.2, 0.3, 0.4); p.tip += 6 * fine; p.lean -= 1 * fine;
    // his hand over her arm: she holds still, watching it; the light going in
    const wt = ev(t, T.stoop, T.glowEnd, 0.4, 0.4); p.tip += 9 * wt; p.lean += 0.5 * wt;
    // mended: she turns the arm over, then hugs the book happily
    const fl = ev(t, T.glowEnd - 0.1, this.atId('take', 'And') + 0.3, 0.3, 0.4), fq = Math.max(0, t - T.glowEnd);
    this.toward(p, { rEx: 2, rEy: -16, rHx: 6 + 2 * Math.sin(fq * 5), rHy: -20, bx: 8, by: -19, br: 10 * Math.sin(fq * 5), tip: 6, lEx: 4, lEy: -14, lHx: 2, lHy: -15 }, fl);
    // the bow: she bows back, hastily; she watches him go up the steps
    const bw = ev(t, T.bow + 0.25, T.bowUp + 0.3, 0.3, 0.4); p.tip += 12 * bw; p.lean += 2 * bw; p.drop += bw > 0.5 ? 1 : 0;
    const go = ev(t, T.leave + 1, this.out + 2, 0.6, 0.5); p.tip -= 5 * go;
    // "He was really nice, right?": a little bounce; "I never asked his name.": both hands to her mouth
    const ni = ev(t, this.S_('nice') - 0.1, this.E_('nice'), 0.2, 0.3), nq = t - this.S_('nice'); p.drop -= ni * Math.max(0, Math.sin(nq * TAU * 1.6)) * (nq < 0.8 ? 1.4 : 0);
    const oh = ev(t, this.S_('name') - 0.1, this.len + 1, 0.25, 0.4);
    this.toward(p, { lEx: 2, lEy: -22, lHx: 1, lHy: -28, tip: -3, lean: -0.5 }, oh);
    return p;
  },

  // ---------------------------------------------------------------- the hero
  heroAt(t) {
    const T = this.T, H = this.HERO, ev = this.ev, up = this.up, at = (id, w) => this.atId(id, w);
    let w;
    if (t >= T.heroBack) w = this.walk(t, T.heroBack, [SCBS.heroGive, [SCBS.heroGive[0] - 10, SCBS.heroGive[1] - 1]], 18);
    else w = this.walk(t, T.heroStep, [SCBS.hero, SCBS.heroGive], 22);
    const S = this.heroStride(w.gone, w.on);
    let p = this.heroFlat(S.st, H.side, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * w.on * sw; p.hLf -= 2 * w.on * sw;
    // tired after the fight: a heavier breath at first; his hand to his sword as the light comes down the steps
    const br = Math.sin(t * TAU / (t < 6 ? 2.2 : 3.4)); p.stt += br * (t < 6 ? 0.6 : 0.3);
    const wary = ev(t, T.light + 0.9, this.E_('abbey') + 0.3, 0.5, 0.6);
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.06), wary);
    // a nod for "We're going up anyway."
    p.leanF += 0.1 * ev(t, at('up', 'going') - 0.1, at('up', 'up') + 0.15, 0.15, 0.2);
    // his hand out to take the ash, holding it, and down to his side with it
    const take = ev(t, T.heroStep + 0.3, T.heroBack + 0.6, 0.5, 0.6);
    if (take > 0) p = poseMix(p, this.heroFlat(S.st, { f: 24, s: 3, u: 96 }, this.SIDE_L, 0.06), take);
    const look = ev(t, T.heroBack + 0.3, this.S_('fog') + 0.3, 0.5, 0.5);
    if (look > 0) p = poseMix(p, this.heroFlat(S.st, { f: 14, s: 4, u: 92 }, this.SIDE_L, 0.12), look);
    // the bow: a short nod back
    p.leanF += 0.14 * ev(t, T.bow + 0.4, T.bowUp, 0.3, 0.3);
    return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.05, ladle: null, glance: false };
  },

  // ---------------------------------------------------------------- what else is drawn
  // the lantern's light on everything (and his light going into her arm)
  glows(t) {
    const T = this.T, C = this.P.stranger, S = this.seats.stranger, out = [];
    if (C && S && S.p) {
      const G = ksRig(S.p), lx = C.x + G.lamp.x * C.dir, ly = C.y + G.lamp.y, lg = clamp(S.p.lg, 0, 1), a = C.a == null ? 1 : C.a;
      out.push({ x: lx, y: ly, r: 40 + 30 * lg, col: KS_LIGHT, a: (0.16 + 0.2 * lg) * a, soft: 10 });
    }
    const hk = this.ev(t, T.glow, T.glowEnd, 0.4, 0.6), M = this.P.mage;
    if (hk > 0 && M) out.push({ x: M.x + 14, y: M.y - 19, r: 34, col: KS_LIGHT, a: 0.45 * hk, soft: 12 });
    return out;
  },
  // the shell plates on the stones
  under(q) {
    for (const [x, y, s, a] of SCBS.plates) {
      for (let j = -s; j <= s; j++) for (let i = -s * 1.6; i <= s * 1.6; i++) {
        const u = (i * Math.cos(a) + j * Math.sin(a)) / (s * 1.5), v = (-i * Math.sin(a) + j * Math.cos(a)) / s, d = u * u + v * v;
        if (d > 1 || v < -0.2 - 0.3 * hash2(Math.round(u * 4), 1, x)) continue;
        q.fillStyle = d > 0.75 ? '#3a3260' : v > 0.6 ? '#6a6096' : u < -0.3 ? '#e8e0f8' : (i + j) % 5 === 0 ? '#c8c0e8' : '#a8a0d0';
        q.fillRect(x + Math.round(i), y + Math.round(j * 0.55), 1, 1);
      }
      q.fillStyle = 'rgba(20,14,40,0.35)'; q.fillRect(x - s * 1.4, y + Math.round(s * 0.55), s * 2.8, 1);
    }
  },
  // the light going into her arm: motes drawn in to his palm and down into it
  over(q, t) {
    const T = this.T, M = this.P.mage, hk = this.ev(t, T.glow, T.glowEnd, 0.3, 0.5);
    if (hk > 0 && M) {
      const f = Math.floor(t * 30);
      for (let i = 0; i < 14; i++) {
        const h = j => hash2(i, j, 811), ph = (t * 0.9 + h(1)) % 1, an = h(2) * TAU, r = 12 * (1 - ph);
        const x = M.x + 14 + Math.cos(an) * r, y = M.y - 19 + Math.sin(an) * r * 0.7 - 3 * ph;
        q.globalAlpha = hk * (0.4 + 0.6 * Math.sin(Math.PI * ph)); q.fillStyle = (f + i) % 4 ? KS_GLOW[2] : KS_GLOW[0];
        q.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      q.globalAlpha = 1;
    }
    // the ash: a twist of grey paper tied with a red thread, in his hand, then in the hero's
    const C = this.P.stranger, S = this.seats.stranger;
    if (!(t > T.draw - 0.15) || !C || !S || !S.p) return;
    let at;
    if (t < T.let) { const G = ksRig(S.p); at = { x: C.x + G.handL.x * C.dir, y: C.y + G.handL.y - 1 }; }
    else at = this.heroHand();
    if (!at) return;
    const x = Math.round(at.x), y = Math.round(at.y);
    q.fillStyle = '#2a2430'; q.fillRect(x - 2, y - 2, 4, 5);
    q.fillStyle = '#c8c0b8'; q.fillRect(x - 1, y - 1, 2, 3); q.fillStyle = '#ece6dc'; q.fillRect(x - 1, y - 1, 1, 2);
    q.fillStyle = '#c84040'; q.fillRect(x - 1, y - 2, 2, 1);
    q.fillStyle = '#8a8078'; q.fillRect(x, y - 3, 1, 1);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 300, y: 250, z: 2.5 }],
      [T.light + 0.4, { x: 306, y: 246, z: 2.45 }],
      [T.light + 2.8, { x: 540, y: 112, z: 1.75 }],
      [T.light + 4.2, { x: 530, y: 116, z: 1.75 }],
      [T.floor + 0.4, { x: 420, y: 200, z: 1.9 }],
      [T.stand + 0.4, { x: 334, y: 248, z: 2.2 }],
      [T.healStep + 0.2, { x: 334, y: 248, z: 2.2 }],
      [T.stoop + 0.5, { x: 326, y: 254, z: 2.6 }],
      [T.glowEnd + 0.6, { x: 326, y: 254, z: 2.6 }],
      [T.offer + 0.2, { x: 336, y: 244, z: 2.35 }],
      [T.bowUp, { x: 338, y: 244, z: 2.3 }],
      // (wide enough for him on his steps, head and all, and the two he leaves below, clear of her face as she talks)
      [T.leave + 1.0, { x: 356, y: 240, z: 2.0 }],
      [T.leave + 5.0, { x: 390, y: 211, z: 1.29 }],
    ], t);
  },

  sounds(t) {
    const T = this.T, C = this.P.stranger;
    // his steps, one to each tread (and on the court, slower); the lantern's chime as he lifts it
    if (C && C.on > 0.4) { const n = Math.floor(C.gone / 20); if (this.stepN != null && n !== this.stepN) Sfx.play('sgStep'); this.stepN = n; }
    this.cue('light', T.light, 'sgLampSwing');
    this.cue('heal', T.glow, 'sgMend');
    this.cue('healed', T.glowEnd - 0.2, 'ting');
    this.cue('give', T.grip, 'pickup');
    this.cue('bow', T.bow + 0.2, 'sgHush');
  },
});
Object.assign(ANIM_SCENES, { stranger: StrangerScene });

// ================================================================ THE RIVAL (act 2, the mountain road)
// Three short scenes round his duel, on the road through Mistpine Hollow. He is a show-off with a blade full of
// lightning, and he moves like it: twirls, poses, a finger wagged, a wink. His real fight sprite and poses
// (js/foes/rival.js), the blade's light drawn on him as in a fight.
const rvP = (n, o) => Object.assign({}, RV_POSES_ALL[n], { adv: 0, gls: 0 }, o || {});
const RivalBase = Object.assign(Object.create(SceneB), {
  FIELD: 'mistpine', OTHERS: ['rival'], FOCUS: 420,
  // key tracks with the moments that aren't in this cast taken out
  keysF(K, t) { return this.keys(K.filter(k => isFinite(k[0])), t); },
  // the blade's light along its edge, every frame, over his sprite
  afterOf(k) {
    if (k !== 'rival') return null;
    return q => {
      const S = this.seats.rival, C = this.P.rival; if (!S || !S.p) return;
      const E = ART.rival.edge(S.p);
      // (2026-12-11) drawn where his sprite is drawn: raised with him (on the stone, a hop), faded with him; the
      // user: "make sure rival's sword lightning doesnt become separated from it"
      const v = { x: C.x, y: C.y, lift: -(C.lift || 0), flip: C.dir < 0, rvBlade: { a: E[0], b: E[1], k: clamp(S.p.fire || 0, 0, 2.4) } };
      const a = C.a == null ? 1 : C.a; if (a <= 0.02) return;
      q.save(); q.globalAlpha *= a;
      FX_KINDS.rvBlade(q, { v, t0: this.t, life: 1 / 30 }, 0, 1 / 30, this.t);
      q.restore();
    };
  },
  // a gesture from his own standing-by (the twirl, the point, the hair; or a pose's flourish), weighted in
  rvIdle(p, t, w, c) { if (w <= 0.001) return p; const q = Object.assign({}, p); ART.rival.idle(q, t, 0.59, c || {}); return poseMix(p, q, Math.min(1, w)); },
  // a thing thrown from one hand to another along an arc
  arc(t, t0, d, a, b, hgt) { const u = clamp((t - t0) / d, 0, 1); return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - hgt * 4 * u * (1 - u), u }; },
  rvHandL() { const S = this.seats.rival, C = this.P.rival; if (!S || !S.p) return null; const G = rvRig(S.p); return { x: C.x + G.handL.x * C.dir, y: C.y + G.handL.y }; },
  // the party members standing by: breathing; walking in; a hand out when they talk
  memberPose(k, t, extra) {
    const C = this.P[k], p = Object.assign({}, k === 'mage' ? MAGE_POSES.idle : castPose(DUEL_POSES.idle, { wk: 0 }));
    if (k === 'duelist') { p.lHx = -4; p.lHy = -14; }
    if (C.on > 0.01) { if (k === 'mage') { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; } else this.castWalk(p, C.gone, C.on); }
    else p.drop += this.breath(t, k === 'mage' ? 3 : 5);
    if (extra) extra(p);
    return p;
  },
  heroStand(t, w, o) {
    const S = this.heroStride(w.gone, w.on), H = this.HERO;
    let p = this.heroFlat(S.st, H.side, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * w.on * sw; p.hLf -= 2 * w.on * sw;
    p.stt += Math.sin(t * TAU / 3.2) * 0.3;
    return { p, S };
  },
  sounds(t) {
    const C = this.P.rival;
    if (C && C.on > 0.4) { const n = Math.floor(C.gone / 14); if (this.rvN != null && n !== this.rvN) Sfx.play('rvStep'); this.rvN = n; }
    if (this.cueList) for (const [id, at, snd] of this.cueList()) this.cue(id, at, snd);
  },
});

// ---------------------------------------------------------------- 1. the meeting
// The party come up the road; he's already standing in it, twirling his blade. He sees the hero's sword and stops
// them, points at it, throws his own up over his head, wags a finger, and points at the hero: last as long as you can.
const RMP = { rival: [440, 284], rivalIn: [410, 284], hero0: [128, 280], hero: [262, 280], duel0: [96, 262], duel: [226, 262], mage0: [104, 300], mage: [234, 300] };
const RivalMeet = Object.assign(Object.create(RivalBase), {
  SCRIPT: [
    { id: 'hold', who: 'rival', mood: 'shout', text: 'Hold it! Is that an ember blade? You\'ve got one too?' },
    { id: 'move', who: 'hero', mood: 'deadpan', text: 'Yeah. Can you move?' },
    { id: 'best', who: 'rival', mood: 'posing', friends: { mage: 'tilt' }, text: 'What, and miss this? Best sword on the mountain, right here.' },
    { id: 'deal', who: 'rival', mood: 'grin', friends: { duelist: 'look' }, text: 'Come on, Matchstick. You and me! Let\'s see how long you last.' },
    { id: 'careful', who: 'duelist', mood: 'cold', friends: { hero: 'lean' }, cueWord: 'feet', text: 'Careful. Look at his feet. He can get to you from there.' },
    { id: 'have', who: 'mage', mood: 'worried', friends: { duelist: 'tilt' }, cueWord: 'around', text: "We could just walk around him, couldn't we?" },
    { id: 'kind', who: 'hero', mood: 'half', need: 'mage', friends: { mage: 'duck', duelist: 'soft' }, cueWord: 'fast', text: 'We could. I want to see how fast he is.' },
    { id: 'kind', who: 'hero', mood: 'half', need: 'duelist', without: 'mage', friends: { duelist: 'soft' }, text: 'From there? I want to see that.' },
    { id: 'kind', who: 'hero', mood: 'half', without: ['mage', 'duelist'], text: 'Fine.' },
  ],
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.walkD = this.walkLen([RMP.hero0, RMP.hero], 30);
    this.wait = (i, t) => (i === 0 ? Math.max(t, 2.2) : t);
    this.times(0, 0);
    T.ready = this.atId('kind', this.LINES[this.li('kind')].text.split(' ')[0]) + 0.3;
    T.heroStep = T.ready - 0.1;
    this.out = this.E[this.LINES.length - 1] + 1.6; this.len = this.out + 1.4;
  },
  place(k, t) {
    const T = this.T, A = (id, w) => this.atId(id, w);
    if (k === 'rival') {
      const w = this.walk(t, A('hold', 'Is') - 0.1, [RMP.rival, RMP.rivalIn], 34);
      // light on his feet: little hops from side to side while the duelist talks
      const hop = this.ev(t, this.S_('careful') + 0.1, this.E_('careful') + 0.2, 0.3, 0.4), q = t - this.S_('careful');
      return { x: w.x + (hop > 0 ? hop * 4 * Math.sin(q * TAU * 0.9) : 0), y: w.y, dir: -1, on: w.on, gone: w.gone };
    }
    const from = k === 'mage' ? RMP.mage0 : RMP.duel0, to = k === 'mage' ? RMP.mage : RMP.duel;
    const w = this.walk(t, k === 'mage' ? 0.45 : 0.15, [from, to], 30);
    return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k === 'mage') return this.memberPose(k, t, p => {
      const st = ev(t, this.S_('hold') - 0.05, this.S_('hold') + 0.7, 0.1, 0.4); p.lean -= 1.5 * st; p.tip -= 6 * st;
      // A way round him? Hands together at her chin, her head on one side at the hero
      const hv = ev(t, this.S_('have') - 0.1, this.E_('kind') + 0.3, 0.3, 0.5); this.toward(p, { lEx: 2, lEy: -22, lHx: 1, lHy: -27, tip: 6 }, hv);
      const sad = ev(t, this.S_('kind') + 0.2, this.len, 0.3, 0.3); p.tip += 6 * sad;
    });
    if (k === 'duelist') return this.memberPose(k, t, p => {
      // arms folded, watching him; his free hand out at the man's feet on "Look how light"
      const cr = ev(t, this.E_('move'), this.len, 0.5, 0.5); this.toward(p, { lEx: 4, lEy: -19, lHx: 7, lHy: -18, rEx: 2, rEy: -18, rHx: 6, rHy: -17, wa: 130 }, cr * (1 - ev(t, A('careful', 'Look') - 0.2, this.E_('careful'), 0.3, 0.4)));
      const lk = ev(t, A('careful', 'Look') - 0.2, this.E_('careful'), 0.3, 0.4); this.toward(p, { lEx: 7, lEy: -20, lHx: 13, lHy: -18, tip: 4 }, lk);
    });
    // the rival
    const IDLE = rvP('idle'), STOP = rvP('idle', { lEx: 9, lEy: -24, lHx: 14, lHy: -29, tip: -2, lean: 1, face: 0 });
    const PEER = rvP('idle', { lean: 3, tip: 10, ff: 6, lEx: 7, lEy: -20, lHx: 5, lHy: -16 });
    const READY = rvP('ready', { fire: 1.1 });
    let p = this.keysF([
      [0, IDLE],
      [this.S_('hold') + 0.25, STOP, 0.25, 'out'],
      [A('hold', 'Is') + 0.3, PEER, 0.4],
      [A('hold', 'You') + 0.3, rvP('poseC'), 0.35],
      [this.S_('move') + 0.5, rvP('idle', { tip: -9 }), 0.5],
      [this.S_('best') + 0.35, rvP('poseB', { fire: 0.9 }), 0.35, 'out'],
      [this.S_('deal') + 0.3, rvP('poseD'), 0.4],
      [A('deal', 'You') + 0.3, rvP('poseC'), 0.35],
      [this.S1('careful', 'have', 'kind') + 0.4, rvP('ready', { fire: 0.6, face: 0 }), 0.45],
      [this.S1('have', 'kind') + 0.4, rvP('poseA'), 0.45],
      [T.ready + 0.3, READY, 0.3, 'out'],
    ], t);
    p = Object.assign({}, p);
    // walking in a few steps on "Is that an ember blade?"
    const C = this.P.rival; if (C.on > 0.01) this.castWalk(p, C.gone, C.on);
    // the twirl he's doing as they come up the road (his own standing-by loop), until he sees them
    p = this.rvIdle(p, t, 1 - this.up(t, this.S_('hold') - 0.1, 0.25));
    // the poses' own flourishes (the blade twirled before the glint; the finger; the hair)
    const st = (n, a, b) => { const w = ev(t, a, b, 0.15, 0.3); if (w > 0) p = this.rvIdle(p, t, w, { stance: n, since: a }); };
    st('poseB', this.S_('best') + 0.35, this.S_('deal') + 0.2);
    st('poseD', this.S_('deal') + 0.3, A('deal', 'You') + 0.1);
    st('poseC', A('deal', 'You') + 0.3, this.S1('careful', 'have', 'kind') + 0.2);
    st('poseA', this.S1('have', 'kind') + 0.4, T.ready);
    // on his toes while the duelist talks: bouncing
    const hop = ev(t, this.S_('careful') + 0.1, this.E_('careful') + 0.2, 0.3, 0.4), q = t - this.S_('careful');
    if (hop > 0) { p.drop += hop * (1 - 2.4 * Math.abs(Math.sin(q * TAU * 0.9))); p.ff += hop * 2 * Math.sin(q * TAU * 0.9); }
    // the light in the blade jumps when he throws it up, and when he squares up
    p.fire += 0.8 * ev(t, this.S_('best') + 0.4, this.S_('best') + 1.2, 0.1, 0.6) + 0.6 * ev(t, T.ready + 0.2, T.ready + 0.9, 0.1, 0.5);
    p.breath = 0;
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev;
    const w = t < T.heroStep ? this.walk(t, 0.3, [RMP.hero0, RMP.hero], 30) : this.walk(t, T.heroStep, [RMP.hero, [RMP.hero[0] + 12, RMP.hero[1]]], 16);
    let { p, S } = this.heroStand(t, w);
    // his hand to his sword as the man shouts; off again; on it, stepping up, at the end
    const wary = Math.max(ev(t, this.S_('hold') + 0.1, this.S_('move') + 0.2, 0.3, 0.5), this.up(t, T.heroStep - 0.2, 0.4));
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
    return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.05, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 250, y: 252, z: 2.2 }],
      // (wide enough that all three stand clear of the face on the left while one of them talks)
      // (and further over for his own first line: his face is on the right)
      [this.S_('hold') + 0.6, { x: 350, y: 245, z: 1.62 }],
      [this.E_('hold') - 0.6, { x: 342, y: 245, z: 1.68 }],
      [this.S_('move') + 0.6, { x: 313, y: 246, z: 1.75 }],
      [this.S_('best') + 0.1, { x: 313, y: 246, z: 1.75 }],
      [this.S_('best') + 1.3, { x: 403, y: 250, z: 2.6 }],
      [this.E_('deal') - 0.5, { x: 403, y: 250, z: 2.6 }],
      [this.E_('deal') + 0.7, { x: 313, y: 246, z: 1.75 }],
      [this.E_('kind'), { x: 314, y: 247, z: 1.78 }],
      [this.len, { x: 330, y: 252, z: 2.0 }],
    ], t);
  },
  cueList() { const T = this.T; return [['b', this.S_('best') + 0.45, 'rvZap'], ['g', this.atId('deal', 'You') + 1.0, 'rvGlint'], ['r', T.ready + 0.25, 'rvIgnite']]; },
});

// ---------------------------------------------------------------- 2. after the duel: he calls it
// The duel's last clash; he skips back out of it, laughing, and calls it. Leaning on his blade he claims the win
// anyway; then he tosses the hero a small pouch, points at him, and goes off up the road with the blade on his
// shoulder.
const RWP = { hero: [292, 282], rival: [372, 284], rivalBack: [392, 284], off: [720, 276], mage: [252, 300], duel: [248, 262] };
const RivalWon = Object.assign(Object.create(RivalBase), {
  SCRIPT: [
    { id: 'call', who: 'rival', mood: 'laughing', text: 'Ha! Okay! That\'s enough. I\'m calling it.' },
    { id: 'claim', who: 'rival', mood: 'grin', friends: { duelist: 'tilt' }, cueWord: "me", text: "That's one to nothing, me." },
    { id: 'object', who: 'hero', mood: 'surprised', text: "You just gave up." },
    { id: 'score', who: 'rival', mood: 'grin', text: "Don't be ridiculous. I went easy on you. Mostly.", friends: { mage: 'shake' }, cueWord: 'Mostly' },
    { id: 'take', who: 'rival', mood: 'generous', friends: { mage: 'look', duelist: 'soft' }, cueWord: "rival", text: 'Here, take this. I haven\'t had that much fun in years. You\'re my rival now, Matchstick.' },
    { id: 'ask', who: 'hero', mood: 'deadpan', friends: { duelist: 'laugh' }, cueWord: "ask", text: 'I didn\'t ask for a rival.' },
    { id: 'bye', who: 'rival', mood: 'laughing', friends: { duelist: 'shake' }, text: 'You didn\'t have to! See you up the road!' },
    { id: 'always', who: 'mage', react: 'notice', mood: 'surprised', friends: { hero: 'tilt' }, cueWord: "always", text: 'Is he always like that?' },
    { id: 'yes', who: 'duelist', mood: 'bored', need: 'mage', text: 'Every time I\'ve run into him, yeah.' },
    { id: 'yes', who: 'hero', mood: 'half', need: 'mage', without: 'duelist', text: 'Probably.' },
  ],
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    this.wait = (i, t) => (i === 0 ? Math.max(t, 1.4) : t);
    this.times(0, 0);
    const A = (id, w) => this.atId(id, w);
    T.toss = A('take', 'take') + 0.1; T.catch = T.toss + 0.7;
    T.turn = A('bye', 'See') - 0.2; T.leave = T.turn + 0.55;
    T.offD = this.walkLen([RWP.rivalBack, RWP.off], 44);
    this.out = Math.max(this.E[this.LINES.length - 1] + 0.8, T.leave + 3.2); this.len = this.out + 1.4;
  },
  place(k, t) {
    const T = this.T;
    if (k === 'rival') {
      // (a skip back out of the clash, at the start)
      if (t < T.leave) { const k2 = smooth(clamp((t - 0.5) / 0.45, 0, 1)); return { x: lerp(RWP.rival[0], RWP.rivalBack[0], k2), y: RWP.rival[1], dir: t < T.turn ? -1 : 1, on: 0, gone: 0, hopK: k2 }; }
      const w = this.walk(t, T.leave, [RWP.rivalBack, [500, 280], RWP.off], 44);
      return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
    }
    return { x: (k === 'mage' ? RWP.mage : RWP.duel)[0], y: (k === 'mage' ? RWP.mage : RWP.duel)[1], dir: 1, on: 0, gone: 0 };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k === 'mage') return this.memberPose(k, t, p => {
      // the pouch: up on her toes to see; watching him go; "Is he always like that?": her hand out after him
      const lk = ev(t, T.catch, T.catch + 1.6, 0.3, 0.5); p.tip -= 4 * lk;
      const al = ev(t, this.S_('always') - 0.1, this.E_('always') + 0.2, 0.3, 0.4); this.toward(p, { lEx: 7, lEy: -21, lHx: 12, lHy: -26, tip: -5 }, al);
    });
    if (k === 'duelist') return this.memberPose(k, t, p => {
      // arms folded from the start; a shrug on his answer
      this.toward(p, { lEx: 4, lEy: -19, lHx: 7, lHy: -18, rEx: 2, rEy: -18, rHx: 6, rHy: -17, wa: 130 }, 1);
      const sh = ev(t, this.S_('yes') - 0.1, this.E_('yes'), 0.3, 0.4); p.drop -= sh > 0.5 ? 1 : 0; p.tip += 6 * sh;
    });
    const C = this.P.rival;
    // out of the parry, a skip back, the blade lowered; leaning on it, chin up; the finger wagged ("Don't be ridiculous");
    // the free hand into his coat and the toss; the point at the hero; a two-finger salute; side-on as he turns; gone
    const TOSSW = rvP('poseA', { lEx: 5, lEy: -21, lHx: 2, lHy: -22, lean: -1, tip: -4 });
    const TOSS = rvP('poseA', { lEx: 10, lEy: -23, lHx: 16, lHy: -27, lean: 2, tip: -4 });
    const SAL = rvP('snapG', { face: 0 });
    const SIDE = rvP('spB', { fl: 0, fire: 0.5, wa: -150, rEx: 4, rEy: -18, rHx: 5, rHy: -23 });
    let p = this.keysF([
      [0, rvP('parry', { fire: 1.2 })],
      [0.5, rvP('parry', { fire: 1.2 })],
      [0.95, rvP('hurt', { face: 0, tip: -12, fire: 0.6 }), 0.45, 'out'],
      [A('call', 'That') + 0.2, rvP('poseA'), 0.5],
      // (the finger wagged with his free hand, still leaning on the blade: a full poseD swung the blade from front to back in a frame)
      [A('score', 'Don') + 0.25, rvP('poseD', { rEx: 4, rEy: -16, rHx: 7, rHy: -14, wa: 74 }), 0.35],
      [A('score', 'Mostly') + 0.1, rvP('poseA', { face: 1, tip: -12 }), 0.4],
      [T.toss - 0.35, TOSSW, 0.45],
      [T.toss + 0.08, TOSS, 0.15, 'out'],
      [A('take', 'You') + 0.35, rvP('poseC'), 0.4],
      [A('bye', 'You') + 0.3, rvP('poseA', { face: 0 }), 0.35],
      [T.turn - 0.05, SAL, 0.3],
      [T.turn + 0.2, SIDE, 0.25],
      [T.leave + 0.25, rvP('idle', { fire: 0.4 }), 0.35],
    ], t);
    p = Object.assign({}, p);
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on * 1.2);
    // laughing: his shoulders going
    const lg = ev(t, this.S_('call'), A('call', 'That') + 0.2, 0.2, 0.4); p.drop += lg * (Math.floor(t * 8) % 2); p.tip -= 4 * lg;
    const lg2 = ev(t, this.S_('bye'), A('bye', 'See'), 0.2, 0.3); p.drop += lg2 * (Math.floor(t * 8) % 2);
    // the hop back: up off the floor a little in the middle of it
    if (C.hopK != null) p.air = 5 * Math.sin(Math.PI * C.hopK);
    const st = (n, a, b) => { const w = ev(t, a, b, 0.15, 0.3); if (w > 0) p = this.rvIdle(p, t, w, { stance: n, since: a }); };
    st('poseA', A('call', 'That') + 0.2, A('score', 'Don') - 0.1);
    st('poseD', A('score', 'Don') + 0.25, A('score', 'Mostly'));
    st('poseC', A('take', 'You') + 0.35, this.S_('ask') + 1.5);
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, w = { x: RWP.hero[0], y: RWP.hero[1], on: 0, gone: 0 };
    let { p, S } = this.heroStand(t, w);
    // still on guard at first, breathing hard; the pouch caught, looked at; hand down
    const g = 1 - this.up(t, this.S_('claim') + 0.4, 0.8);
    if (g > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.12), g);
    p.stt += Math.sin(t * TAU / 1.4) * 0.6 * g;
    const objection = ev(t, this.S_('object') - 0.1, this.S_('score') + 0.25, 0.35, 0.55);
    if (objection > 0) p = poseMix(p, this.heroFlat(S.st, { f: 15, s: -1, u: 76 }, this.SIDE_L, 0.15), objection);
    const c = ev(t, T.catch - 0.35, this.S_('ask') + 0.6, 0.3, 0.6);
    if (c > 0) p = poseMix(p, this.heroFlat(S.st, { f: 22, s: 3, u: 94 }, this.SIDE_L, 0.06), c);
    const h = ev(t, this.S_('ask') + 0.4, this.len, 0.5, 0.5);
    if (h > 0) p = poseMix(p, this.heroFlat(S.st, { f: 12, s: 4, u: 84 }, this.SIDE_L, 0.08), h);
    return { x: w.x, y: w.y, ang: 0, p, walking: false, ladle: null, glance: false };
  },
  // the pouch: small, brown, a gold cord; in his hand, in the air, in the hero's (behind the hero while he's turned to his friends:
  // that hand is on the far side of him then)
  under(q, t) { if (this.heroLeft(t)) this.pouch(q, t); },
  over(q, t) { if (!this.heroLeft(t)) this.pouch(q, t); },
  pouch(q, t) {
    const T = this.T; if (!(t > T.toss - 0.3)) return;
    let at;
    if (t < T.toss) at = this.rvHandL();
    else if (t < T.catch) { const a = this.rvHandL0 || this.rvHandL(), b = this.heroHand(); if (!a || !b) return; at = this.arc(t, T.toss, T.catch - T.toss, a, b, 18); }
    else at = this.heroHand();
    if (t < T.toss) this.rvHandL0 = at;
    if (!at) return;
    const x = Math.round(at.x), y = Math.round(at.y);
    q.fillStyle = '#1a0e08'; q.fillRect(x - 2, y - 2, 5, 5);
    q.fillStyle = '#6a4024'; q.fillRect(x - 1, y - 1, 3, 3); q.fillStyle = '#94603a'; q.fillRect(x - 1, y - 1, 1, 2);
    q.fillStyle = '#e8b848'; q.fillRect(x - 1, y - 2, 3, 1);
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 334, y: 254, z: 2.6 }],
      // (Sophie and Simon clear of the hero's face as he talks)
      [1.8, { x: 326, y: 254, z: 2.15 }],
      [T.toss - 0.3, { x: 326, y: 256, z: 2.15 }],
      [T.catch + 0.6, { x: 324, y: 256, z: 2.15 }],
      [T.leave + 0.4, { x: 326, y: 254, z: 2.1 }],
      // wide enough to see him go, then over to the three he leaves standing there
      [T.leave + 2.4, { x: 328, y: 250, z: 1.85 }],
      [Math.max(T.leave + 5.1, this.E_('always')), { x: 274, y: 254, z: 2.15 }],
      [this.len, { x: 270, y: 256, z: 2.25 }],
    ], t);
  },
  cueList() { const T = this.T; return [['hop', 0.55, 'rvJump'], ['land', 0.95, 'rvLand'], ['toss', T.toss, 'itemToss'], ['catch', T.catch, 'pickup'], ['turn', T.turn + 0.1, 'rvSwish']]; },
});

// ---------------------------------------------------------------- 3. after the duel: he wins
// The hero is down on one knee. The rival comes over, crouches, and holds out a small bottle; the hero takes it.
// He stands, winks, and goes off up the road. A friend comes over to the hero, and he gets up.
const RLP = { hero: [290, 284], rival: [384, 284], crouch: [330, 286], off: [720, 276], mage: [246, 300], duel: [240, 262], mageTo: [270, 302], duelTo: [264, 266] };
const RivalLost = Object.assign(Object.create(RivalBase), {
  SCRIPT: [
    { id: 'notbad', who: 'rival', mood: 'laughing', text: 'Ha! Not bad! You held on longer than most.' },
    { id: 'breath', who: 'hero', mood: 'hurt', text: 'You\'re not even out of breath.' },
    { id: 'nope', who: 'rival', mood: 'grin', text: "Nope! Just... give me a second.", friends: { mage: 'tilt' }, cueWord: 'second' },
    { id: 'drink', who: 'rival', mood: 'generous', friends: { mage: 'lean' }, cueWord: "drink", text: 'Here, drink that. You look awful, and people are gonna think I was mean about it.' },
    { id: 'score', who: 'rival', mood: 'posing', friends: { mage: 'bow' }, text: 'One to nothing! Get some rest, Matchstick. I want a rematch.' },
    { id: 'dots', who: 'hero', mood: 'sad', text: '...' },
    { id: 'helps', who: 'duelist', mood: 'neutral', friends: { hero: 'breath' }, text: 'If it helps, he beat me too. I didn\'t last as long as you did.' },
    { id: 'helps', who: 'mage', mood: 'worried', without: 'duelist', text: 'Are you okay? Here, let me help you up.' },
    { id: 'ask', who: 'hero', mood: 'hurt', need: 'duelist', text: "How long did you last?" },
    { id: 'admit', who: 'duelist', mood: 'neutral', text: "He was still telling me the rules.", friends: { hero: 'soft' }, cueWord: 'rules' },
    { id: 'go', who: 'hero', mood: 'half', need: 'duelist', text: "Thanks, Simon.", pre: 0.5 },
    { id: 'go', who: 'hero', mood: 'hurt', need: 'mage', without: 'duelist', text: "Yeah. Give me your hand, would you?" },
    { id: 'go', who: 'hero', mood: 'hurt', without: ['mage', 'duelist'], text: "How did he get behind me?" },
  ],
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (i === 0) return Math.max(t, 1.4);
      if (id === 'drink') { T.walk = this.E_('nope') - 0.4; T.there = T.walk + this.walkLen([RLP.rival, RLP.crouch], 30); return Math.max(t, T.there - 0.3); }
      if (id === 'score') { T.give = this.at(i - 1, 'drink') + 0.4; T.got = T.give + 0.6; T.rise = this.E[i - 1] - 0.3; return t; }
      if (id === 'dots') { T.turn = this.E[i - 1] - 0.4; T.leave = T.turn + 0.5; return Math.max(t, T.leave + 0.6); }
      if (id === 'helps') { T.friend = this.S[i - 1] + 0.3; }
      if (id === 'go') return Math.max(t, (T.friend || 0) + 2.2);
      return t;
    };
    this.times(0, 0);
    if (T.friend == null) T.friend = Infinity;
    T.up = this.S_('go') - 0.2;
    this.out = Math.max(this.E[this.LINES.length - 1] + 1.6, T.up + 1.8, T.leave + 3.2); this.len = this.out + 1.4;
  },
  place(k, t) {
    const T = this.T;
    if (k === 'rival') {
      if (t < T.leave) { const w = this.walk(t, T.walk, [RLP.rival, RLP.crouch], 30); return { x: w.x, y: w.y, dir: t < T.turn ? -1 : 1, on: w.on, gone: w.gone }; }
      const w = this.walk(t, T.leave, [RLP.crouch, [460, 282], RLP.off], 42); return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
    }
    const a = k === 'mage' ? RLP.mage : RLP.duel, b = k === 'mage' ? RLP.mageTo : RLP.duelTo;
    // (whoever talks to him comes over first)
    const goes = this.li('helps') >= 0 && k === this.LINES[this.li('helps')].who;
    const w = goes ? this.walk(t, T.friend, [a, b], 26) : { x: a[0], y: a[1], on: 0, gone: 0 };
    return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k === 'mage') return this.memberPose(k, t, p => {
      const w = ev(t, 0, this.S_('helps') - 0.2, 0.1, 0.4); this.toward(p, { lEx: 2, lEy: -22, lHx: 1, lHy: -27, tip: 6 }, w);
      const hl = ev(t, this.S_('helps') + 0.6, this.len, 0.4, 0.4); this.toward(p, { lEx: 7, lEy: -18, lHx: 12, lHy: -18, tip: 10, lean: 2 }, hl * (this.li('helps') >= 0 && this.LINES[this.li('helps')].who === 'mage' ? 1 : 0));
    });
    if (k === 'duelist') return this.memberPose(k, t, p => {
      const hl = ev(t, A('helps', 'he') - 0.2, this.len, 0.4, 0.4); this.toward(p, { lEx: 7, lEy: -18, lHx: 12, lHy: -18, tip: 8, lean: 2 }, hl);
    });
    const C = this.P.rival;
    // pleased, at ease; walking over; down on his heels before the hero, the bottle held out in his free hand; up,
    // a wink and a wag; side-on as he turns; gone, the blade on his shoulder
    const CR = rvP('kneel', { face: 0, tip: 4, lean: 3, drop: 6, lEx: 8, lEy: -16, lHx: 13, lHy: -17, fire: 0.3, rEx: -3, rEy: -15, rHx: -6, rHy: -12, wa: 162 });
    const CRG = Object.assign({}, CR, { lHx: 17, lHy: -18 });
    const SIDE = rvP('spB', { fl: 0, fire: 0.5, wa: -150, rEx: 4, rEy: -18, rHx: 5, rHy: -23 });
    let p = this.keysF([
      [0, rvP('poseA')],
      [T.walk + 0.2, rvP('idle'), 0.4],
      [T.there - 0.1, rvP('idle', { lean: 2 }), 0.3],
      [T.there + 0.45, CR, 0.55],
      [T.give, CRG, 0.3],
      [T.rise + 0.5, rvP('poseD'), 0.55],
      [T.turn + 0.2, SIDE, 0.3],
      [T.leave + 0.25, rvP('idle', { fire: 0.4 }), 0.35],
    ], t);
    p = Object.assign({}, p);
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on);
    const lg = ev(t, this.S_('notbad'), A('notbad', 'You'), 0.2, 0.3); p.drop += lg * (Math.floor(t * 8) % 2);
    const st = (n, a, b) => { const w = ev(t, a, b, 0.15, 0.3); if (w > 0) p = this.rvIdle(p, t, w, { stance: n, since: a }); };
    st('poseA', 0.6, T.walk);
    // His grin lasts only as long as it takes to run out of air.
    const winded = ev(t, A('nope', 'Just'), T.walk - 0.24, 0.4, 0.35);
    this.toward(p, { tip: 13, lean: 5, drop: 3 + Math.sin(t * TAU / 0.8), lEx: 5, lEy: -13, lHx: 7, lHy: -8 }, winded);
    st('poseD', T.rise + 0.5, T.turn);
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, { stn } = GC;
    const w = { x: RLP.hero[0], y: RLP.hero[1], on: 0, gone: 0 };
    const KNEE = { f: 9, s: 6, u: 58 }, low = 1 - this.up(t, T.up, 0.9);
    const H = this.HERO;
    let p = this.heroFlat(GC.stn(12, 0, 1, 0, [2, -3], [-2, 3]), H.side, this.SIDE_L, 0.06);
    const k = this.heroFlat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), KNEE, this.SIDE_L, 0.3);
    p = poseMix(p, k, low);
    // breathing hard, down there
    p.stt += Math.sin(t * TAU / 1.3) * 0.7 * low;
    // his hand out for the bottle, and holding it; looking at it
    const c = ev(t, T.give - 0.2, T.up + 0.2, 0.35, 0.5);
    if (c > 0) p = poseMix(p, this.heroFlat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), { f: 18, s: 4, u: 78 }, this.SIDE_L, 0.26), c * low);
    return { x: w.x, y: w.y, ang: 0, p, walking: false, ladle: null, glance: false };
  },
  // the bottle: small, red, corked (behind the hero once he's turned to his friends, as the pouch)
  under(q, t) { if (this.heroLeft(t)) this.bottle(q, t); },
  over(q, t) { if (!this.heroLeft(t)) this.bottle(q, t); },
  bottle(q, t) {
    const T = this.T; if (!(t > T.there)) return;
    const at = t < T.got ? this.rvHandL() : this.heroHand(); if (!at) return;
    if (t > T.up + 0.6) return;
    const x = Math.round(at.x), y = Math.round(at.y) - 1;
    q.fillStyle = '#1a0808'; q.fillRect(x - 2, y - 3, 4, 6);
    q.fillStyle = '#b02a30'; q.fillRect(x - 1, y - 1, 2, 3); q.fillStyle = '#ff7a70'; q.fillRect(x - 1, y - 1, 1, 1);
    q.fillStyle = '#a07040'; q.fillRect(x - 1, y - 3, 2, 1);
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 336, y: 256, z: 2.4 }],
      [T.there, { x: 310, y: 260, z: 2.6 }],
      [T.got + 0.5, { x: 306, y: 262, z: 2.8 }],
      [T.leave, { x: 330, y: 256, z: 2.5 }],
      [T.leave + 2.5, { x: 300, y: 260, z: 2.5 }],
      [this.len, { x: 292, y: 260, z: 2.6 }],
    ], t);
  },
  cueList() { const T = this.T; return [['give', T.got, 'pickup'], ['turn', T.turn + 0.1, 'rvSwish']]; },
});
Object.assign(ANIM_SCENES, { rivalMeet: RivalMeet, rivalWon: RivalWon, rivalLost: RivalLost });

// ================================================================ THE STRANGER AT THE FROZEN MERE (after the Bearer)
// Night on the Mere; the ice cracked open round where the old bearer fell, and he kneels there frozen again, his
// hands on his sword's grip, its point in the ice. A light comes across the ice from the right: the man with the
// lantern. He thanks them, lifts the lantern to look at the bearer's face, kneels by the sword and lays his hand on
// it. He asks to take it somewhere safe; then he works it out of the ice (the ice cracks, chips fly), lays it on his
// shoulder, stands, thanks them, bows, and goes back the way he came, the light with him.
// (plan 12: warm, polite, nothing he says untrue. The old line "sometimes the ember goes out" read as a stated
// lesson: it is said plainly now.)
const SCBB = { bearer: [430, 280], hero: [292, 284], mage: [266, 302], duel: [262, 264], in0: [650, 288], near: [478, 288], kneel: [420, 294], off: [700, 290] };
const BearerScene = Object.assign(Object.create(RivalBase), {
  FIELD: 'mere', OTHERS: ['bearerFB', 'stranger'], FOCUS: 430,
  SCRIPT: [
        { id: 'him', who: 'mage', react: 'notice', mood: 'surprised', text: "Wait, it's him! The guy with the lantern!" },
        { id: 'found', who: 'stranger', mood: 'thankful', text: "I heard the ice break. So this is where he was. Thank you for finding him." },
        { id: 'cold', who: 'hero', mood: 'worried', text: "His sword's cold." },
        { id: 'is', who: 'stranger', mood: 'sad', friends: { hero: 'bow' }, text: "It is. The ember in it went out years ago. That can happen when a bearer doesn't come home." },
        { who: 'hero', mood: 'worried', friends: { duelist: 'bow' }, cueWord: "out", text: "...They can go out?" },
        { id: 'safe', who: 'stranger', mood: 'asking', friends: { duelist: 'look' }, text: "They can. May I take it somewhere safe?" },
        { id: 'where', who: 'duelist', mood: 'cold', alt: ['mage', 'hero'], text: "Safe where?" },
        { id: 'abbey', who: 'stranger', mood: 'smile', friends: { mage: 'look' }, cueWord: "Abbey", text: "The Abbey. We look after them there. Someone ought to." },
        { who: 'hero', mood: 'neutral', text: "Okay." },
        { id: 'see', who: 'stranger', mood: 'lantern', text: "Would you like to come and see them one day?" },
        { id: 'maybe', who: 'hero', mood: 'half', friends: { mage: 'bow' }, cueWord: "Maybe", text: "...Maybe." },
        { id: 'sleep', who: 'stranger', mood: 'smile', text: "Thank you. Mind the cracks on your way back, and do get some sleep." },
  ],
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.inD = this.walkLen([SCBB.in0, SCBB.near], 30);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'found') return Math.max(t, T.inD - 1.2);
      if (i === 0) return Math.max(t, 2.0);
      if (id === 'is') { T.kneelGo = this.E[i - 1] - 0.2; T.atSword = T.kneelGo + this.walkLen([SCBB.near, SCBB.kneel], 20); T.down = T.atSword + 0.2; return Math.max(t, T.down + 0.6); }
      if (id === 'see') { T.pull = this.E[i - 1] + 0.2; T.shatter = T.pull + 0.6; T.free = T.pull + 1.6; T.shoulder = T.free + 0.3; T.stand = T.shoulder + 0.7; return Math.max(t, T.stand + 0.4); }
      return t;
    };
    this.times(0, 0);
    const f = this.li('sleep'); T.bow = this.at(f, 'Thank') - 0.1; T.bowUp = T.bow + 1.5;
    T.turn = this.E[f] - 0.1; T.leave = T.turn + 0.7;
    this.out = Math.max(this.E[f] + 0.6, T.leave + 5.0); this.len = this.out + 1.4;
  },
  place(k, t) {
    const T = this.T;
    if (k === 'bearerFB') return { x: SCBB.bearer[0], y: SCBB.bearer[1], dir: 1, on: 0, gone: 0 };
    if (k === 'stranger') {
      let w, base = 0;
      if (t < T.kneelGo) w = this.walk(t, 0, [SCBB.in0, SCBB.near], 30);
      else if (t < T.leave) { w = this.walk(t, T.kneelGo, [SCBB.near, SCBB.kneel], 20); base = 300; }
      else { w = this.walk(t, T.leave, [SCBB.kneel, [480, 292], SCBB.off], 24); base = 400; }
      return { x: w.x, y: w.y, dir: t >= T.turn ? 1 : -1, on: w.on, gone: base + w.gone };
    }
    const at = k === 'mage' ? SCBB.mage : SCBB.duel;
    return { x: at[0], y: at[1], dir: 1, on: 0, gone: 0 };
  },
  // the old bearer, kneeling frozen, the sword drawn by the scene (p.bare)
  fbPose(t) {
    if (!this.fbP) this.fbP = Object.assign({}, FB_POSES.lfBow, { gs: FB2.gs, giant: 1, pl: 3, cold: 1, ember: 0, lit: 0, bare: 0, breath: 0, crown: 0 });
    // (the ice round the sword breaks off it as he works it loose: from then on it is drawn by the scene)
    return Object.assign({}, this.fbP, { bare: t > this.T.shatter ? 1 : 0 });
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k === 'bearerFB') return this.fbPose(t);
    if (k === 'mage') return this.memberPose(k, t, p => {
      const lk = ev(t, 1.4, this.E_('him') + 0.3, 0.4, 0.5); this.toward(p, { lEx: 7, lEy: -21, lHx: 12, lHy: -26, tip: -5 }, lk);
      const cr = ev(t, T.pull, T.free + 0.3, 0.2, 0.4); p.fear = 0.5 * cr; p.tip -= 4 * cr;
      const bw = ev(t, T.bow + 0.3, T.bowUp + 0.3, 0.3, 0.4); p.tip += 12 * bw; p.lean += 2 * bw;
    });
    if (k === 'duelist') return this.memberPose(k, t, p => {
      this.toward(p, { lEx: 4, lEy: -19, lHx: 7, lHy: -18, rEx: 2, rEy: -18, rHx: 6, rHy: -17, wa: 130 }, ev(t, 0, this.S1('where', 'abbey') - 0.1, 0.1, 0.4));
      const wh = ev(t, this.S_('where') - 0.1, this.E_('abbey'), 0.3, 0.5); p.tip -= 4 * wh; p.lean -= 1 * wh;
    });
    return this.strPoseB(t);
  },
  strPoseB(t) {
    const T = this.T, ev = this.ev, C = this.P.stranger, A = (id, w) => this.atId(id, w);
    const p = Object.assign({}, KS_POSES.idle);
    p.go = C.on; p.gait = C.gone / 20; p.lean += 1.5 * C.on;
    p.sl = 90 + C.on * (10 + 8 * Math.sin(C.gone / 20 * Math.PI));
    const q = Math.floor(t * 30) / 30; p.rHy += 0.6 * Math.sin(q * 1.4); p.lg = 0.6 + 0.06 * Math.sin(q * 1.3);
    // "You found him.": the bow of the head; the lantern lifted to look at the old bearer's face
    p.tip += 10 * ev(t, this.S_('found') - 0.1, A('found', 'Thank') + 0.2, 0.3, 0.4);
    const lift = ev(t, A('found', 'Thank') - 0.3, this.E_('found') + 0.1, 0.5, 0.5);
    this.toward(p, { rHx: 12, rHy: -52, sa: -30, lean: 3, tip: -10, lg: 0.85, sl: 90 }, lift);
    // down by the sword: on one knee, his hand on the frozen grip
    const dn = ev(t, T.down - 0.3, T.stand, 0.7, 0.7), G = this.swordAt ? this.swordAt(t) : null;
    this.toward(p, { drop: 11, lean: 9, tip: 16, sa: -70 }, dn);
    if (G && dn > 0.01) this.towardHand(p, C, G.gx, G.gy, Math.min(1, dn * 1.2));
    // the pull: leaning back on it
    const pl = ev(t, T.pull, T.free, 0.3, 0.3); p.lean -= 6 * pl; p.tip -= 8 * pl;
    // "Safe where?": his head on one side, kind
    p.tip += 8 * ev(t, this.S_('where'), this.E_('where') + 0.3, 0.3, 0.4);
    // the bow; the turn, his hands drawn in
    const bow = ev(t, T.bow, T.bowUp + 0.2, 0.6, 0.7); this.toward(p, { lean: 5, tip: 22, drop: 2, lg: 0.45 }, bow);
    const tn = ev(t, T.turn - 0.4, T.turn + 0.45, 0.35, 0.4); this.toward(p, { lean: 3, tip: 14, drop: 2, rHx: 5, sa: -90 }, tn);
    return p;
  },
  towardHand: StrangerScene.towardHand,
  // the sword: where its grip is and which way it points, on the field. Planted in the ice before his knees; worked
  // up out of it; laid back over the stranger's shoulder; carried off
  swordAt(t) {
    const T = this.T, B = SCBB.bearer, pl = { gx: B[0] - 30, gy: B[1] - 61, ang: Math.PI / 2 + 0.035 };
    if (!(t > T.pull)) return pl;
    const rise = smooth(clamp((t - T.shatter) / (T.free - T.shatter), 0, 1));
    const P0 = { gx: pl.gx, gy: pl.gy - 12 * rise, ang: pl.ang };
    if (!(t > T.free)) return P0;
    // (in his hand from here: the grip where his hand is, the blade swung back up over his shoulder)
    const C = this.P.stranger, S = this.seats.stranger;
    if (!C) return P0;
    const H = S && S.p ? (() => { const G = ksRig(S.p); return { x: C.x + G.handL.x * C.dir, y: C.y + G.handL.y }; })() : { x: P0.gx, y: P0.gy };
    const k = smooth(clamp((t - T.free) / 0.9, 0, 1));
    // (stood up straight as he turns round, so it doesn't jump from one shoulder to the other)
    const a = C.dir < 0 ? lerp(lerp(P0.ang, -0.9, k), -Math.PI / 2, this.up(t, T.turn - 0.45, 0.4)) : lerp(-Math.PI / 2, -Math.PI + 0.9, this.up(t, T.turn + 0.05, 0.45));
    return { gx: lerp(P0.gx, H.x, Math.min(1, (t - T.free) / 0.3)), gy: lerp(P0.gy, H.y, Math.min(1, (t - T.free) / 0.3)), ang: a };
  },
  drawSword(q, t) {
    const S = this.swordAt(t), L = 68, floor = t > this.T.free ? 1e9 : SCBB.bearer[1] + 1, ux = Math.cos(S.ang), uy = Math.sin(S.ang), nx = -uy, ny = ux, cold = 1;
    const px = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    // the blade: broad and black, a frost-blue line down the middle, rime on the edges
    for (let k = 5; k < L; k += 0.5) {
      const w = k > L - 6 ? (L - k) * 0.6 : 3.4 - 0.8 * (k / L);
      if (S.gy + uy * k > floor) break;
      for (let s = -w; s <= w; s += 0.5) px(S.gx + ux * k + nx * s, S.gy + uy * k + ny * s, Math.abs(s) > w - 0.6 ? '#0a0a12' : '#26262f');
      px(S.gx + ux * k, S.gy + uy * k, hash2(Math.floor(k), 3, 51) < 0.3 ? '#a8dcff' : '#5a9ad8');
      if (hash2(Math.floor(k * 2), 5, 51) < 0.18) px(S.gx + ux * k + nx * (w - 0.5), S.gy + uy * k + ny * (w - 0.5), '#e6f6ff');
    }
    // the guard and the grip, the pommel
    for (let s = -6; s <= 6; s += 0.5) { px(S.gx + ux * 4 + nx * s, S.gy + uy * 4 + ny * s, '#0a0a12'); px(S.gx + ux * 4.8 + nx * s, S.gy + uy * 4.8 + ny * s, '#3a3a4a'); }
    for (let k = -4; k < 4; k += 0.5) { px(S.gx + ux * k, S.gy + uy * k, '#3a2418'); px(S.gx + ux * k + nx, S.gy + uy * k + ny, '#5a3a24'); }
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(S.gx - ux * 5 + dx - 0.5, S.gy - uy * 5 + dy - 0.5, '#0a0a12');
  },
  // the cracked ice round him, and where the sword was
  under(q, t) {
    const B = SCBB.bearer;
    for (let i = 0; i < 9; i++) {
      let x = B[0] - 10 + 20 * hash2(i, 1, 61), y = B[1] + 2 - 6 * hash2(i, 2, 61), a = TAU * hash2(i, 3, 61);
      for (let s = 0; s < 34; s++) { a += (hash2(i, s, 62) - 0.5) * 0.9; x += Math.cos(a) * 1.3; y += Math.sin(a) * 0.55; q.fillStyle = s % 5 ? 'rgba(200,232,255,0.55)' : 'rgba(255,255,255,0.8)'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    // the hole the point leaves
    if (t > this.T.free) { q.fillStyle = '#0a1420'; const S0 = SCBB.bearer; q.fillRect(S0[0] - 33, S0[1], 6, 2); q.fillStyle = '#a8d0ee'; q.fillRect(S0[0] - 34, S0[1] - 1, 8, 1); }
  },
  // the sword (in front of the bearer, behind the stranger once he has it: drawn with the one it's nearest), and the
  // ice chips thrown off as it comes out
  afterOf(k) {
    if (k === 'bearerFB') return q => { if (this.t > this.T.shatter && !(this.t > this.T.free)) this.drawSword(q, this.t); };
    if (k === 'stranger') return q => { if (this.t > this.T.free) this.drawSword(q, this.t); };
    return null;
  },
  over(q, t) {
    // the ice sheath breaking off the blade: a few chips first as it cracks, then all of it, thrown out and falling
    const T = this.T, B = SCBB.bearer, u = t - T.pull;
    if (!(u > 0 && u < 2.6)) return;
    for (let i = 0; i < 60; i++) {
      const h = j => hash2(i, j, 71), t0 = i < 8 ? h(1) * 0.5 : T.shatter - T.pull + h(1) * 0.12, s = u - t0; if (s < 0 || s > 1.1) continue;
      const vx = (h(2) - 0.5) * (i < 8 ? 20 : 70), vy = -10 - 30 * h(3), x = B[0] - 30 + vx * s, y = B[1] - 58 + h(6) * 58 + vy * s + 80 * s * s;
      if (y > B[1] + 4 + h(7) * 10) continue;
      q.globalAlpha = Math.min(1, 1.6 - 1.4 * s); q.fillStyle = h(4) < 0.35 ? '#ffffff' : h(4) < 0.7 ? '#a8dcff' : '#5e88b0'; q.fillRect(Math.round(x), Math.round(y), h(5) < 0.3 ? 2 : 1, h(5) < 0.15 ? 2 : 1);
    }
    q.globalAlpha = 1;
    // a flash of cold light up the blade as the sheath goes
    const fl = this.ev(t, T.shatter - 0.05, T.shatter + 0.1, 0.05, 0.35);
    if (fl > 0) { q.globalAlpha = 0.6 * fl; q.fillStyle = '#e6f6ff'; for (let k = 0; k < 60; k++) q.fillRect(B[0] - 31 + Math.round(Math.sin(k) * 0.6), B[1] - 60 + k, 3, 1); q.globalAlpha = 1; }
  },
  glows(t) {
    const C = this.P.stranger, S = this.seats.stranger, out = [];
    if (C && S && S.p) { const G = ksRig(S.p), lg = clamp(S.p.lg, 0, 1); out.push({ x: C.x + G.lamp.x * C.dir, y: C.y + G.lamp.y, r: 46 + 34 * lg, col: KS_LIGHT, a: 0.22 + 0.22 * lg, soft: 10 }); }
    const W = this.swordAt(t); out.push({ x: W.gx + Math.cos(W.ang) * 22, y: W.gy + Math.sin(W.ang) * 22, r: 26, col: [90, 180, 255], a: 0.16 });
    return out;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, w = { x: SCBB.hero[0], y: SCBB.hero[1], on: 0, gone: 0 };
    let { p, S } = this.heroStand(t, w);
    // his hand to his sword as the light comes across the ice; off it; a nod for the bow
    const wary = ev(t, 1.0, this.S_('found') + 0.6, 0.5, 0.6);
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
    p.leanF += 0.14 * ev(t, T.bow + 0.4, T.bowUp, 0.3, 0.3);
    return { x: w.x, y: w.y, ang: 0, p, walking: false, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 380, y: 250, z: 2.0 }],
      [this.S1('found') + 0.5, { x: 386, y: 250, z: 2.2 }],
      // (close on the sword as it comes free, with all three still in the picture to see it)
      [T.down, { x: 376, y: 254, z: 2.35 }],
      [T.pull - 0.3, { x: 376, y: 254, z: 2.42 }],
      [T.free + 0.2, { x: 372, y: 249, z: 2.6 }],
      [T.stand + 0.4, { x: 372, y: 250, z: 2.4 }],
      [T.leave + 0.5, { x: 372, y: 250, z: 2.3 }],
      [this.len, { x: 410, y: 246, z: 2.0 }],
    ], t);
  },
  sounds(t) {
    const T = this.T, C = this.P.stranger;
    if (C && C.on > 0.4) { const n = Math.floor(C.gone / 20); if (this.stepN != null && n !== this.stepN) Sfx.play('sgStep'); this.stepN = n; }
    this.cue('crack', T.pull + 0.1, 'fgCrack');
    this.cue('shard', T.pull + 0.6, 'fgShard');
    this.cue('free', T.shatter, 'fgShatter');
    this.cue('bow', T.bow + 0.2, 'sgHush');
  },
});
Object.assign(ANIM_SCENES, { bearerAfter: BearerScene });
