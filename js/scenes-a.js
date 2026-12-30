'use strict';
// PLAN 41 STEP 6b, BATCH A (2026-12-11): three picture cutscenes played as animated scenes, the way js/scene-duelist.js
// played the duelist's meeting. The user: "I'd like more animated cutscenes with characters interacting w/ each other.
// Similar to the soup campfire one. But make sure movements and actions are smoothly animated to make it not give off
// a sense of cheap ... keeping character personality is important but making scenes flow naturally with normal talk
// should take priority." and "go and do this for all the cutscenes!!"
//
//   intro        (CUTSCENES.intro, from js/title.js on a new game) IntroScene: the Cliff Road at dusk, the hole in the
//                sky and the embers coming down from it while the sibling's voice talks; then the Yard at dawn, close
//                on the ember in his sword, the master behind him, and off to the golem (the first lesson follows).
//   shrineMeet   (EVENTS.shrine in js/run.js: scene: 'shrineMeet') ShrineScene: the Wayside Shrine at sunset, the mage
//                in its doorway holding off two Duskwings with her book; he walks up; the event's two choices come up
//                over the scene; a short beat after each, then the choice's own act (both start the fight, as before).
//   shrineAfter  (s.afterCut after that fight, as before) ShrineAfterScene: they meet properly and she comes along.
//   lessonsDone  (js/lessons.js, after the first course) LessonsDoneScene: the master in the Yard after the lessons.
//
// Built on js/scene-duelist.js (and through it js/crossroads.js and js/campscene.js): the walking (smoothPath, the
// hero's planted stride, castWalk), the line timing, key-pose tracks, the talk box and the choice inside the scene.
// What is new here: a talk box for the narrator's voice (no name, no face), the master drawn as a keeper (js/keepers.js)
// on poses of his own at 30 pictures a second, the hero's sword drawn or sheathed, the golem, the mage's frost, embers.
// Each has a viewer: tools/scene-intro.html, tools/scene-shrine.html, tools/scene-lessons.html (tools/scenes-a-view.js).

const SCA = { BAR: 22, SLOW: 0.1, V: 24 };

// ---------------------------------------------------------------- the base: a scene of lines, actors and a camera
const SceneA = Object.create(DuelistScene);
Object.assign(SceneA, {
  NAMES: castTags({ master: 'THE SPARRING MASTER' }),
  RIGHT: { master: true },          // whose face sits on the right of the talk box (the master's face looks left)
  FIELD: 'yard', SONG: null,

  // s: the run (may be null); E: an event whose choices the scene offers (or null); then(i): at the end, the choice taken
  start(s, E, then) {
    this.s = s; this.event = E || null; this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {};
    this.seats = {}; this.P = {}; this.dw = {}; this.mem = {};
    this.CHOICES = E && E.choices ? E.choices : null;
    if (this.prep) this.prep(s, E);
    this.LINES = this.SCRIPT.map(nameLine);
    this.plan();
    this.phase = 'intro'; this.tc = 0; this.w0 = App.wall; this.chooseT = 0; this.pickW = 0;
    if (typeof Fx !== 'undefined') Fx.clear();
  },
  // (a scene with no choice: its lines, timed, then out)
  plan() {
    this.S = []; this.E = []; this.C = []; this.T = {}; this.out = undefined;
    if (this.timing) this.timing(); else { this.wait = (i, t) => (i === 0 ? Math.max(t, 2.2) : t); this.times(0, 0); }
    if (this.out === undefined) { this.out = this.E[this.E.length - 1] + 1; this.len = this.out + 1.0; }
  },
  li(id) { return this.LINES.findIndex(l => l.id === id); },

  // ---------------------------------------------------------------- the clock
  rate() {
    if (typeof Options !== 'undefined' && Options.open) return 0;
    if (!this.CHOICES) return 1;
    if (this.phase === 'intro') return lerp(1, SCA.SLOW, smooth((this.tc - this.T.slow) / 0.22));
    if (this.phase === 'choose') return SCA.SLOW;
    if (this.phase === 'branch') return lerp(SCA.SLOW, 1, smooth((App.wall - this.pickW) / 0.3));
    return 1;
  },
  tick() {
    const dt = clamp(App.wall - this.w0, 0, 0.1); this.w0 = App.wall;
    this.tc += this.readStep(this.tc, dt * this.rate());
    if (this.phase === 'intro' && this.CHOICES && this.tc >= this.T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if ((this.phase === 'branch' || (this.phase === 'intro' && !this.CHOICES)) && this.tc >= this.len) this.end();
  },
  // after the choice: its lines on the end of the script, timed from now (each scene's own branchPlan sets the rest)
  branch(go) {
    const t = this.tc, T = this.T, i0 = this.LINES.length;
    this.LINES = this.LINES.concat(this.BRANCH[go] || []); this.go = go; T.b = t;
    this.wait = (i, u) => (i === i0 ? Math.max(u, t + (this.LINES[i].pre0 || 0.4)) : u);
    const end = this.times(i0, t + 0.05);
    this.branchPlan(go, t, end);
    this.phase = 'branch';
  },
  pick(i) {
    if (App.wall - this.chooseT < 0.35) return;
    Sfx.play('ui');
    this.picked = i; this.pickW = App.wall;
    this.branch(i);
  },
  end() {
    const i = this.picked, then = this.then;
    this.phase = null; this.then = null;
    if (typeof Fx !== 'undefined') Fx.clear();
    if (then) then(i);
  },

  // ---------------------------------------------------------------- keys
  key(code) {
    const t = this.tc;
    if (this.phase === 'choose') {
      const n = this.CHOICES.length;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + n - 1) % n; Sfx.play('uiMove'); }
      else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % n; Sfx.play('uiMove'); }
      else if (ACT_KEYS.has(code)) this.pick(this.sel);
      return true;
    }
    if (!this.phase) return true;
    // Shift: on to just before the choice (so it still has its moment), or to the end
    const gate = this.phase === 'intro' && this.CHOICES ? this.T.skip : this.out;
    if (DODGE_KEYS.has(code)) {
      Sfx.play('uiBack'); if (typeof Fx !== 'undefined') Fx.clear();
      this.tc = Math.max(t, gate);
      return true;
    }
    if (!ACT_KEYS.has(code)) return true;
    return this.readAhead(t, this.phase === 'intro' && this.CHOICES ? this.T.dangerAt : Infinity, gate);
  },

  // ---------------------------------------------------------------- the hero
  // flat: his pose in the rig's measure from a stance and two hands; SIDE_L: the far hand hanging at his side
  flat(st, hR, hL, lean, more) { return gcFlat(GC.pz(Object.assign({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }, more || {})), { face: 1, lunge: 1 }); },
  SIDE: { f: 2, s: 8, u: 70 }, SIDE_L: { f: 2, s: -8, u: 70 },
  // his sprite on a rig of his own stepped 60 times a second (feet planted as he walks); h.sheathed, h.rest
  heroSprite(t) {
    const S = this.seats.hero = this.seats.hero || { st: {}, mem: {} };
    let r = S.rig;
    const toRig = h => ({ x: h.x / GC.ART_S, y: h.y / (GC.ART_S * GC.TILT) });
    if (!r || t < S.t - 1e-6 || t - S.t > 0.5) {
      const h = this.heroAt(t), q = toRig(h);
      r = S.rig = new GC.Biped(q.x, q.y, h.ang); r.snap = true; r.t = gcPose(h.p); r.thU = r.thL = h.ang; r.update(1 / 60); r.snap = false;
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
      f.sheathed = h.sheathed === undefined ? true : h.sheathed;
      if (r.gaitOn) { f.stance = 'run'; f.gait = Math.floor(r.phase * 8) % 8; }
      S.f = f; S.J = r.J;
    }
    const key = [S.tick, S.f.dB, S.f.dH, S.f.sheathed, S.f.rest, Looks.key('hero')].join();
    if (key !== S.key) { S.key = key; GC.hunterFrame(S.st, S.J, heroSwordPal(), S.f, { rim: '#ffd6a8', post: (st, hands) => { if (hands) S.hands = hands; } }); }
    return S.st;
  },

  // ---------------------------------------------------------------- the master (a keeper, js/keepers.js)
  // his poses, in his chest's frame ([forward, right, up]) as the keepers' are; prop: the practice sword's angle and length
  MASTER: {
    lean: KEEPER_MASTER.poses.lean,
    shoulder: KEEPER_MASTER.poses.shoulder,
    stroke: KEEPER_MASTER.poses.stroke,
    // the practice sword held out at something ahead of him, the other hand on his hip
    point: { R: [[4.0, 5.6, 17.2], [8.4, 4.2, 18.8]], L: [[-1.4, -6.4, 15.8], [1.6, -5.2, 13.6]], look: 'SE', dip: 0, prop: { ang: -0.12, len: 19 } },
    // and up at the sky
    sky: { R: [[2.6, 6.0, 19.8], [5.2, 5.0, 24.6]], L: [[-1.4, -6.4, 15.8], [1.6, -5.2, 13.6]], look: 'SE', dip: -1, prop: { ang: 0.95, len: 19 } },
    // a shrug, the sword on his shoulder, his free hand open
    open: { R: [[1.4, 6.2, 15.6], [3.6, 5.0, 19.6]], L: [[2.6, -6.2, 16.4], [6.4, -6.6, 17.8]], look: 'SE', dip: 0, prop: { ang: 2.3, len: 19 } },
  },
  // a track of his poses: [[time reached, pose name, blend time]]; looked up the way keys() looks up the hero's
  masterPose(track, t) {
    const M = this.MASTER, mix = (A, B, k) => ({
      R: [keepLerp(A.R[0], B.R[0], k), keepLerp(A.R[1], B.R[1], k)], L: [keepLerp(A.L[0], B.L[0], k), keepLerp(A.L[1], B.L[1], k)],
      look: k < 0.5 ? A.look : B.look, dip: lerp(A.dip, B.dip, k), prop: { ang: lerp(A.prop.ang, B.prop.ang, k), len: lerp(A.prop.len, B.prop.len, k) },
    });
    let cur = M[track[0][1]];
    for (let i = 1; i < track.length; i++) {
      const [tk, name, d] = track[i], P = M[name];
      if (t >= tk) { cur = P; continue; }
      if (!(d > 0) || t <= tk - d) return cur;
      return mix(cur, P, smooth((t - (tk - d)) / d));
    }
    return cur;
  },
  // one frame of him (keeperFrame's drawing, at 30 a second and on a pose given, not a loop): K a copy of the keeper
  masterSprite(P, t, look, face = 1) {
    const K = this.mem.master = this.mem.master || Object.assign({}, KEEPER_MASTER, { st: null, face });
    const ch = keeperChars(K), R = K.R, breath = Math.floor(t * 10) % 32 < 16 ? 0 : 1;
    const Pv = { R: P.R, L: P.L, look: look || P.look, dip: Math.round(P.dip), prop: P.prop };
    const r = v => Math.round(v * 2) / 2, key = [Pv.look, Pv.dip, breath, K.face, ...Pv.R.flat().map(r), ...Pv.L.flat().map(r), Math.round(Pv.prop.ang * 20)].join();
    const st = K.st = K.st || {};
    if (st.key === key) return st;
    st.key = key;
    const H = KEEP.hip, C = KEEP.SC, TILT = KEEP.TILT, lift = -Pv.dip - breath;
    const Q = ([fw, sd, u]) => ({ x: C * fw - C * sd, y: (C * fw + C * sd) * TILT - u - lift });
    prBegin(-48, -72, 48, 24);
    const arm = pts => {
      const s0 = [0, pts === Pv.R ? K.sh : -K.sh, H + 5.6], [el, ha] = pts, A = Q(s0), E = Q(el), Hd = Q(ha);
      const [w0, w1, w2, w3] = K.armW || [2, 1.7, 1.7, 1.45];
      prPart(); prCap(A, E, w0, w1, R.sleeve); prEll({ x: A.x, y: A.y - 0.4 }, w0 + 0.4, w0, R.sleeve);
      prPart(); prCap(E, Hd, w2, w3, R.fore);
      prPart(); prEll(Hd, 1.35, 1.25, R.hand);
    };
    arm(Pv.L);
    prPart();
    const legs = K.legs.SE;
    prArt(legs, ch, -legs[0].length / 2, -15);
    K.torso.SE.forEach((row, j) => { prPart(); prArt([row], ch, -row.length / 2, -(H + KEEP.chest) + j - (j < 8 ? lift : j < 9 ? Math.min(0, -lift) : 0)); });
    prPart();
    const hv = K.head[Pv.look] || K.head.SE;
    prArt(hv, ch, -8 + (Pv.look === 'E' ? 1 : Pv.look === 'S' ? -1 : 0), -(H + 24) - lift);
    arm(Pv.R); K.draw.front(K, Pv, Q);
    if (K.face < 0) keeperMirror();
    return sprKeep(st, true, null, '#ffd6a8');
  },

  // ---------------------------------------------------------------- the golem
  golemSprite(p, t) {
    const A = ART[artOf('golem')], S = this.mem.golem = this.mem.golem || { st: {} };
    const q = Object.assign({}, p);
    const key = Object.values(q).map(n => (typeof n === 'number' ? Math.round(n * 4) : n)).join();
    if (key !== S.key) { A.draw(q, S.st, {}); S.key = key; }
    return S.st;
  },

  // ---------------------------------------------------------------- a Duskwing from a state { x, floor, dy, p, idle, a, flip }
  dwDraw(id, D, t) {
    if (!D) return null;
    const A = ART[artOf('duskwing')], S = this.dw[id] = this.dw[id] || { st: {}, m: {} };
    const p = Object.assign({}, D.p), n = { A: 1, B: 2, C: 3 }[id] || 1;
    if (D.idle > 0 && A.idle) { const q = Object.assign({}, p); A.idle(q, t, n, { aimed: false }); for (const c in q) if (typeof q[c] === 'number') p[c] = lerp(p[c], q[c], D.idle); }
    if ('beat' in p) p.beat = Math.floor(t * 24) / 24 + n * 0.37;
    const key = Object.values(p).map(v => (typeof v === 'number' ? Math.round(v * 8) : v)).join();
    if (key !== S.key) { A.draw(p, S.st, {}); S.key = key; S.flip = null; }
    let st = S.st;
    if (D.flip) { if (!S.flip) { S.flip = true; sprFlip(S.st, S.m); } st = S.m; }
    return { k: 'dw' + id, at: { x: D.x, y: D.floor }, yDraw: D.floor + (D.dy || 0), st, a: D.a === undefined ? 1 : D.a, shadow: 0.6 * (1 - clamp(-(D.dy || 0) / 140, 0, 0.9)) };
  },
  dwPose(n) { const P = ART[artOf('duskwing')].poses; return Object.assign({}, P[n] || P.idle); },

  // ---------------------------------------------------------------- one frame
  draw(ctx) { this.tick(); if (this.phase) this.render(ctx, this.tc); },
  render(ctx, t) {
    this.t = t;
    this.sounds(t);
    const c = Object.assign({}, this.camFix || this.camera(t)), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use(this.field(t));
    Lens.focus = this.focusAt ? this.focusAt(t) : 450;
    const g = Lens.begin();
    Stage.draw(g);
    Light.build(App.wall, this.lights ? this.lights(t) : []);
    Light.apply(g);
    const all = this.actors(t).filter(s => s && s.st && s.st.w && s.a > 0.01);
    const beat = this.stageReaction(t, all);
    all.sort((a, b) => a.at.y - b.at.y);
    Lens.chunky(q => { if (this.drawFloor) this.drawFloor(q, t); Fx.drawFloor(q, t); });
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh * s.a * (s.shadow == null ? 1 : s.shadow)); }
    for (const s of all) {
      if (this.drawBehind) Lens.chunky(q => this.drawBehind(q, t, s));
      const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.yDraw == null ? s.at.y : s.yDraw, { shade: L.shade, rimL: L.rimL, rimR: L.rimR, alpha: s.a });
    }
    Lens.chunky(q => { if (this.drawFx) this.drawFx(q, t); Fx.draw(q, t); });
    if (this.glows) Light.glow(g, this.glows(t));
    this.drawReaction(beat); Stage.drawFront(g);
    Lens.end(ctx, { tilt: 0.6 });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t, this.slowK(t)); uiEnd(ctx);
  },
  slowK(t) {
    if (!this.CHOICES) return 0;
    return this.phase === 'intro' ? smooth((t - this.T.slow) / 0.25) : this.phase === 'choose' ? 1 : this.phase === 'branch' ? 1 - smooth((App.wall - this.pickW) / 0.3) : 0;
  },
  // how dark the screen is: up out of black at the start, down into it at the end, and any dip between shots
  dark(t) { return Math.max(1 - smooth((t - 0.2) / 1.4), smooth((t - this.out) / Math.max(0.1, this.len - this.out - 0.1)), this.dip ? this.dip(t) : 0); },
  cue(id, at, snd, fx) { const t = this.t, k = id + '@' + (this.go == null ? '' : this.go); if (t >= at && t < at + 0.5 && !this.cues[k]) { this.cues[k] = true; if (snd) Sfx.play(snd); if (fx && typeof Fx !== 'undefined') fx(); } },

  // the bars, the line (a narrator's line has no name and no face), the choice, the keys, the dark
  drawUI(t, slow = 0) {
    const g = UI.g, BAR = SCA.BAR;
    if (slow > 0.01) { g.save(); g.globalAlpha = 0.22 * slow; uiBox(0, 0, AW, AH, '#0a0612'); g.restore(); }
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      const L = N.L, top = AH - BAR - 74, face = L.who && TalkFaces.has(L.who), right = !!this.RIGHT[L.who];
      g.save(); g.globalAlpha = N.a;
      if (face) uiTalkBust(L.who, L.mood, right, top + 4, { n: N.n, text: L.text });          // (2026-12-11: the cut-out stands on the box)
      r2Panel(g, 24, top + 4, AW - 48, 64, { lean: 12 });
      const x = 56, w = AW - 56 - 64;
      if (L.who) uiNameTag(L.tag || this.NAMES[L.who] || L.who.toUpperCase(), x, top + 12);
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      let left = N.n;
      const y0 = L.who ? top + 32 : top + 22 + (rows.length < 3 ? 6 : 0);
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, y0 + i * 12, { color: L.who ? HY.cream : '#e8dcc4', edge: 'line' }); left -= r.length + 1; });
      g.restore();
    }
    if (this.phase === 'choose') this.drawChoice();
    r2Keys(this.phase === 'choose' ? [['ARROWS', 'choose'], ['SPACE', 'pick']] : [['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, Math.max(6, Math.round(BAR / 2) + 4));
    const dark = this.dark(t);
    if (dark > 0.004) { g.save(); g.globalAlpha = Math.min(1, dark); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  rowsXY() { return this.CHOICES.map((c, i) => ({ x: 28, y: SCA.BAR + 22 + i * 40, w: 340, h: 34 })); },
  // a field alone, for looking (tools/scene-*.html &peek=FIELD&cam=x,y,z)
  peek(ctx, field, cam, w) {
    const [x, y, z] = cam, SX = 640, SY = 324;
    Cam.zoom = z; Cam.ox = SX - VW / 2 - (x * APX - VW / 2) * z; Cam.oy = SY - VH / 2 - (y * APX - VH / 2) * z;
    Stage.use(field);
    const g = Lens.begin(); Stage.draw(g); Light.build(w, []); Light.apply(g); Stage.drawFront(g); Lens.end(ctx, { tilt: 0.6 });
  },

  // every number of every pose and place now, checked (tools/scene-*.html &scan=1): what is NaN
  audit(t) {
    const bad = [], chk = (who, o) => { if (!o) return; for (const k in o) { const v = o[k]; if (typeof v === 'number' && !isFinite(v)) bad.push(who + '.' + k); else if (v && typeof v === 'object' && !Array.isArray(v) && who.split('.').length < 3) chk(who + '.' + k, v); else if (Array.isArray(v)) v.flat(3).forEach((n, i) => { if (typeof n === 'number' && !isFinite(n)) bad.push(who + '.' + k + '[' + i + ']'); }); } };
    for (const a of this.actors(t)) if (a) { chk((a.k || '?') + '.at', a.at); if (a.pose) chk((a.k || '?') + '.p', a.pose); if (a.yDraw != null && !isFinite(a.yDraw)) bad.push(a.k + '.yDraw'); }
    const h = this.heroAt ? this.heroAt(t) : null; if (h) { chk('hero', { x: h.x, y: h.y, ang: h.ang }); chk('hero.p', h.p); }
    chk('cam', this.camera(t));
    return bad;
  },
});

// ---------------------------------------------------------------- embers coming down out of the wound
// n flecks, each on a loop of its own: out of the tear, drifting down and sideways on the air, fading
function saEmbers(q, t, wx, wy, n, spread, fall, seed, a = 1) {
  for (let i = 0; i < n; i++) {
    const per = 6 + 5 * hash2(i, 1, seed), u = ((t / per + hash2(i, 2, seed)) % 1 + 1) % 1;
    const x = wx + (hash2(i, 3, seed) - 0.5) * 18 + (hash2(i, 4, seed) - 0.4) * spread * u + Math.sin(t * (0.8 + hash2(i, 5, seed)) + i) * 4 * u;
    const y = wy + fall * u + 4 * Math.sin(t * 1.7 + i) * u;
    const k = (u < 0.1 ? u / 0.1 : 1) * (1 - Math.max(0, (u - 0.6) / 0.4)) * a;
    if (k < 0.15 || (k < 0.5 && Math.floor(t * 12 + i) % 3 === 0)) continue;
    q.globalAlpha = 1;
    const hot = hash2(i, 6, seed) < 0.3;
    q.fillStyle = k > 0.6 ? (hot ? '#fff0b0' : '#ffb04a') : k > 0.35 ? '#ff7a2a' : '#a8301a';
    q.fillRect(Math.round(x), Math.round(y), 1, 1);
    if (hot && k > 0.6) { q.fillStyle = '#c8501a'; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
  }
}

// ================================================================= THE OPENING
// Two places. The Cliff Road at dusk: the camera starts up on the hole in the sky, embers coming down out of it, and
// moves down to him standing at the fence on the ledge, looking up at it; a Duskwing comes down off the peaks and over
// his head; the camera closes in on him and he turns away. The sibling's voice (no name, no face) over it.
// Down to black, and up on the Yard at dawn: close on his sword held up in front of him, the ember in its guard, while
// the voice says what the ember does. He answers it. The camera pulls back: the master is behind him, and the golem is
// sitting at the far end of the court. The master's line about holding the sword; he looks at his grip and turns it the
// right way. The master points the practice sword at the golem; the golem gets up; he walks over to it. Down to black,
// and the first lesson starts there (js/title.js: Tutorial.start).
const INP = {
  cliff: [306, 212],
  yardHero: [290, 252], heroToGolem: [[290, 252], [330, 254], [372, 252]], master: [196, 240], golem: [452, 250],
};
const IntroScene = Object.assign(Object.create(SceneA), {
  SCRIPT: [
    { id: 'n1', text: 'We used to sit up on the roof and watch the embers fall out of that hole in the sky. I had to hang on to the back of his shirt.' },
    { id: 'n2', text: 'He\'d lean way out to see where they landed. As soon as we heard the monsters coming down the mountain, we\'d run inside.' },
    { id: 'n3', text: 'Every year somebody went up there to try and close it. I never saw any of them come home.' },
    { id: 'n4', text: 'The first time he tried, the old man went after him. This time he gave him a sword with a live ember. If he fell, it\'d bring him home.' },
    { id: 'again', who: 'hero', mood: 'determined', text: 'Wait. Then I can just go back up. As many times as it takes.' },
    { id: 'barely', who: 'master', mood: 'sigh', friends: { hero: 'bow' }, text: 'Could you hold it the right way round first?' },
    { id: 'golem', who: 'master', mood: 'lesson', text: 'Go on. The golem\'s been bored all week.' },
    { id: 'yes', who: 'hero', mood: 'half', text: 'Yes, master.' },
  ],
  field(t) { return t < this.T.cut ? 'cliff' : 'yard'; },
  timing() {
    const T = this.T;
    // (the narrator's lines: slower to read, and room after each; the cut to the Yard after the third; the master's
    // first line once the camera has pulled back off the sword; the second once he has turned his grip over)
    this.wait = (i, t) => {
      const id = this.LINES[i].id, E = this.E;
      if (i === 0) return Math.max(t, 2.4);
      if (id === 'n2') return t + 0.2;
      if (id === 'n3') return t + 0.2;
      if (id === 'n4') { T.cut = E[i - 1] + 0.6; return Math.max(t, T.cut + 2.2); }
      if (id === 'again') return t + 0.4;
      if (id === 'barely') { T.pull = E[i - 1] - 0.2; return Math.max(t, T.pull + 1.6); }
      if (id === 'golem') { T.grip = E[i - 1] - 0.3; return Math.max(t, T.grip + 2.0); }
      if (id === 'yes') { T.pan = this.S[i - 1] - 0.3; T.wake = this.at(i - 1, 'bored') + 0.2; return Math.max(t, T.wake + 1.4); }
      return t;
    };
    this.LINES = this.LINES.map(l => (l.who ? l : Object.assign({ cps: 32, hold: -0.08 * l.text.split(' ').length }, l)));
    this.times(0, 0);
    T.dw = this.S[this.li('n2')] - 0.4;          // the Duskwing comes over
    T.turnAway = this.E[this.li('n3')] - 0.9;
    T.walk = this.E[this.li('yes')] - 0.3;
    this.out = T.walk + 2.2; this.len = this.out + 1.1;
  },
  // the dip to black between the two places
  dip(t) { const T = this.T; return smooth((t - (T.cut - 0.85)) / 0.8) * (1 - smooth((t - (T.cut + 0.15)) / 1.0)); },

  // ---- him
  heroAt(t) {
    const T = this.T, H = this.HERO, ev = this.ev, up = this.up, at = (id, w) => this.atId(id, w);
    if (t < T.cut) {
      // at the fence, side on to us, facing the hole in the sky; his head going with the Duskwing over him; turning
      // away from it (through the camera) and a step off along the road
      const [x, y] = INP.cliff, S = this.heroStride(0, 0);
      let p = this.flat(S.st, this.SIDE, this.SIDE_L, -0.05);
      const look = ev(t, T.dw + 1.2, T.dw + 3.4, 0.6, 0.8); p.headYaw += 0.5 * look; p.twist += 0.1 * look;
      p.stt += Math.sin(t * TAU / 3.6) * 0.3;
      const ta = up(t, T.turnAway, 0.9), ang = lerp(0, Math.PI * 0.75, ta);
      return { x, y, ang, p, sheathed: true };
    }
    // the Yard: the sword held up in front of his face in both hands, the point straight up, looking at the ember
    const u = t - T.cut, [x0, y0] = INP.yardHero;
    const UP = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 21, s: 3, u: 70 }, { f: 19, s: 0, u: 68 }, 0.04, { bYaw: 0, bPitch: 1.15 });
    // his grip turned over: the sword brought down and in to look at his hands, the hands shifted, up again
    const LOOK = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 14, s: 1, u: 64 }, { f: 13, s: -2, u: 62 }, 0.14, { bYaw: 0.35, bPitch: 0.5 });
    // at ease: the sword down by his side, the point low ahead of him
    const EASE = this.flat(GC.stn(12, 0, 1, 0, [2, -3], [-2, 3]), { f: 8, s: 8, u: 60 }, this.SIDE_L, 0.04, { bYaw: 0.2, bPitch: -0.9 });
    let p = this.keys([
      [0, UP],
      [T.grip - 0.1, UP],
      [T.grip + 0.5, LOOK, 0.6],
      [T.grip + 1.3, LOOK, 0.8],
      [T.grip + 1.9, UP, 0.6],
      [T.wake - 0.3, UP],
      [T.wake + 0.4, EASE, 0.7],
    ], t);
    p = Object.assign({}, p);
    // the turn of the grip: both hands open a little and the blade rolls in them
    const roll = ev(t, T.grip + 0.6, T.grip + 1.4, 0.2, 0.3); p.bYaw += 0.9 * roll * Math.sin((t - T.grip - 0.6) * TAU * 0.6); p.hLs -= 2 * roll;
    // "So I'll just go again.": a small nod down at it
    p.leanF += 0.08 * ev(t, this.S_('again') + 0.2, this.E_('again'), 0.3, 0.4);
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    // off to the golem
    let x = x0, y = y0, w = null;
    if (t > T.walk) { w = this.walk(t, T.walk, INP.heroToGolem, SCA.V); x = w.x; y = w.y; const S = this.heroStride(w.gone, w.on); p.sth = lerp(p.sth, S.st.h, w.on); p = poseMix(p, Object.assign({}, p, this.flat(S.st, { f: 8, s: 8, u: 60 }, this.SIDE_L, 0.08, { bYaw: 0.2, bPitch: -0.9 })), Math.min(1, w.on * 1.5)); }
    void u;
    // (turned a little toward us over the sword; round to the master behind him when he speaks; back to the golem)
    const ang = lerp(lerp(0, 2.45, this.up(t, T.pull + 0.5, 0.9)), 0, this.up(t, T.walk - 0.7, 0.7));
    return { x, y, ang, p, sheathed: false };
  },

  // ---- the master and the golem
  masterTrack() {
    const T = this.T;
    return [[0, 'lean'], [this.S_('barely') + 0.6, 'open', 0.5], [this.E_('barely') - 0.2, 'open'], [T.grip + 1.0, 'lean', 0.6], [T.pan, 'lean'], [T.pan + 0.55, 'point', 0.5], [T.walk + 0.4, 'point'], [T.walk + 1.2, 'lean', 0.7]];
  },
  golemPose(t) {
    const T = this.T, G = GOLEM_POSES;
    // sat down (bored), then up onto its feet with a heave, and on guard as he comes
    const p = this.keys([[0, G.down], [T.wake + 0.1, G.down], [T.wake + 0.6, G.brace, 0.5, 'in'], [T.wake + 1.3, G.rise, 0.7], [T.wake + 2.0, G.idle, 0.7]], t);
    const q = Object.assign({}, p);
    q.breath = 0.5 + 0.5 * Math.sin(t * 1.3);
    // (sitting, it sags a little further every few seconds, bored)
    q.crouch += 1 * (1 - this.up(t, T.wake, 0.4)) * (0.5 + 0.5 * Math.sin(t * 0.9));
    return q;
  },
  actors(t) {
    const T = this.T, A = [];
    const hs = this.heroSprite(t); A.push({ k: 'hero', at: this.P.hero, st: hs, a: 1 });
    if (t < T.cut) {
      // the Duskwing: down off the peaks on the right, over him and away along the ridge to the left, wings working
      const s = t - T.dw;
      if (s > 0 && s < 7) {
        const k = s / 7, x = lerp(660, -60, k), floor = 206 + 16 * Math.sin(Math.PI * k), dy = -lerp(66, 36, k) - 8 * Math.sin(Math.PI * k);
        const p = poseMix(this.dwPose('flyIn'), this.dwPose('glide'), smooth((k - 0.3) / 0.35)); p.beat = 0;
        A.push(Object.assign(this.dwDraw('A', { x, floor, dy, p, idle: 0, flip: false }, t), { shadow: 0.25 }));
      }
      return A;
    }
    const mp = this.masterPose(this.masterTrack(), t), look = t > this.S_('barely') - 0.3 && t < this.E_('golem') ? 'E' : 'SE';
    A.push({ k: 'master', at: { x: INP.master[0], y: INP.master[1] }, st: this.masterSprite(mp, t, look), a: 1, pose: { dip: mp.dip, ang: mp.prop.ang } });
    const gp = this.golemPose(t);
    A.push({ k: 'golem', at: { x: INP.golem[0], y: INP.golem[1] }, st: this.golemSprite(gp, t), a: 1, pose: gp });
    return A;
  },

  // ---- the ember in the sword: a hot point at the guard, breathing, and fire running up the steel
  emberAt(t) {
    const H = this.P.hero; if (!H || t < this.T.cut) return null;
    const e = ART.heroGC.edge(H.h.p); if (!e || !e.length) return null;
    return { g: { x: H.x + e[0].x, y: H.y + e[0].y }, tip: { x: H.x + e[e.length - 1].x, y: H.y + e[e.length - 1].y } };
  },
  drawFx(q, t) {
    const T = this.T;
    if (t < T.cut) { saEmbers(q, t, 486, 46, 26, 70, 190, 71); saEmbers(q, t + 3, 470, 46, 10, -90, 170, 73, 0.8); return; }
    const E = this.emberAt(t); if (!E) return;
    const close = 1 - this.up(t, T.pull, 1.2), br = 0.5 + 0.5 * Math.sin(t * 3.1);
    // licks of fire up the blade from the guard, each rising and going out
    for (let i = 0; i < 9; i++) {
      const per = 0.7 + 0.4 * hash2(i, 1, 91), u = ((t / per + hash2(i, 2, 91)) % 1), f = 0.08 + 0.7 * u * (0.4 + 0.6 * hash2(i, 3, 91));
      const x = lerp(E.g.x, E.tip.x, f) + (hash2(i, 4, 91) - 0.5) * 2 + Math.sin(t * 7 + i) * 0.6, y = lerp(E.g.y, E.tip.y, f);
      const k = (1 - u) * (0.5 + 0.5 * close);
      if (k < 0.2) continue;
      q.fillStyle = k > 0.7 ? '#ffd890' : k > 0.45 ? '#ff8a2e' : '#c8401a'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (k > 0.6) { q.fillStyle = '#ff6a2a'; q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1); }
    }
    // the ember itself
    q.fillStyle = '#ff6a2a'; q.fillRect(Math.round(E.g.x) - 1, Math.round(E.g.y) - 1, 3, 3);
    q.fillStyle = br > 0.5 ? '#fff0c0' : '#ffd08a'; q.fillRect(Math.round(E.g.x), Math.round(E.g.y), 1, 1);
  },
  glows(t) {
    const E = this.emberAt(t); if (!E) return [];
    const br = 0.5 + 0.5 * Math.sin(t * 3.1), close = 1 - this.up(t, this.T.pull, 1.2);
    return [{ x: E.g.x, y: E.g.y, r: 10 + 3 * br, col: [255, 150, 70], a: 0.35 + 0.2 * close }, { x: lerp(E.g.x, E.tip.x, 0.4), y: lerp(E.g.y, E.tip.y, 0.4), r: 16, col: [255, 110, 50], a: 0.12 + 0.12 * close }];
  },
  lights(t) { const E = this.emberAt(t); return E ? [{ x: E.g.x, y: E.g.y, r: 40, col: [255, 140, 70], a: 0.4 }] : []; },
  focusAt(t) { return t < this.T.cut ? 430 : 500; },

  // ---- the camera: up on the hole in the sky, down to him; close on him; (cut) close on the ember; back to see the
  // master and the golem; along to the golem as he walks to it
  camera(t) {
    const T = this.T, H = INP.cliff, Y = INP.yardHero;
    const K = t < T.cut ? [
      [0, { x: 474, y: 74, z: 2.3 }],
      [1.6, { x: 474, y: 74, z: 2.3 }],
      [this.E_('n1') - 0.6, { x: 380, y: 190, z: 1.15 }],
      [T.dw + 3.5, { x: 372, y: 186, z: 1.2 }],
      [T.cut, { x: H[0] + 10, y: H[1] - 22, z: 2.6 }],
    ] : [
      [T.cut, { x: Y[0] + 10, y: Y[1] - 30, z: 3.8 }],
      [T.pull, { x: Y[0] + 10, y: Y[1] - 29, z: 3.5 }],
      [T.pull + 1.4, { x: 286, y: 226, z: 2.5 }],
      [T.pan, { x: 292, y: 226, z: 2.4 }],
      [T.wake + 0.2, { x: 340, y: 222, z: 2.2 }],
      [T.walk + 2.4, { x: 372, y: 222, z: 2.3 }],
    ];
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  sounds(t) {
    const T = this.T;
    this.cue('dwScreech', T.dw + 2.4, 'dScreech');
    this.cue('dwFlap', T.dw + 3.0, 'dFlap');
    this.cue('ember', T.cut + 0.6, 'ignite');
    this.cue('grip', T.grip + 0.9, 'ting');
    this.cue('wake', T.wake + 0.5, 'gmGrind');
    this.cue('stand', T.wake + 1.2, 'gmThud');
  },
});

// ================================================================= A SHRINE ON THE ROAD
// The Wayside Shrine at sunset (the field the user's picture is of: the stone shrine on the cliff road). The mage is in
// its doorway with her book open, and two Duskwings are taking turns diving at the door. The first comes down at her and
// she throws a shard of frost into it, and it reels back up. She shouts at them. The second comes down from the other
// side; she turns, and her frost goes into the pillar instead, and she has to duck its claws. He has come up the road
// from the left while this goes on; she sees him and asks if he's going to help. "Hang on." He draws his sword. Both
// Duskwings go up high together and turn to dive. Time slows, and the event's choices come up over the scene:
//   0 "Step in beside her": he runs to the foot of the steps, she comes down beside him, and the fight starts;
//   1 "Draw them off her": he cracks his blade on the stone lantern and shouts; they turn on him, and he backs off down
//     the road with them coming after him; she leans out of the door after him. The fight starts.
// Then the choice's own act, unchanged: the same fight, the same joining. After the fight, s.afterCut plays
// ShrineAfterScene (below).
const SHP = {
  mage: [322, 162], heroIn: [[-24, 262], [96, 250], [206, 238], [238, 236]],
  heroBeside: [[238, 236], [270, 214], [292, 192]], mageBeside: [[322, 162], [330, 172], [338, 190]],
  heroOff: [[238, 236], [196, 222], [170, 214]], heroAway: [[170, 214], [120, 226], [40, 238]],
  dwA: [408, 196], dwB: [226, 192], pillar: [297, 126], lantern: [160, 156],
};
const ShrineScene = Object.assign(Object.create(SceneA), {
  FIELD: 'shrine',
  SCRIPT: [
    { id: 'stay', who: 'mage', mood: 'determined', text: "One at a time! I can't aim at both of you!" },
    { id: 'wall', who: 'mage', mood: 'flustered', friends: { hero: 'duck' }, cueWord: "aiming", text: "Oh, come on! I was aiming right at you!" },
    { id: 'hi', who: 'mage', mood: 'surprised', friends: { hero: 'look' }, text: "Hey! Can you get one of these off me?" },
    { id: 'hang', who: 'hero', mood: 'determined', text: 'Hang on.' },
  ],
  BRANCH: [
    [{ id: 'big', who: 'mage', mood: 'determined', text: "Thanks! You take the big one!", pre0: 1.2 }],
    [{ id: 'hey', who: 'hero', mood: 'shout', text: 'Hey! Over here!', pre0: 0.3 }, { id: 'where', react: 'notice', who: 'mage', mood: 'surprised', text: 'Wait, where are you going?', pre: 0.5 }],
  ],
  field() { return 'shrine'; },
  timing() {
    const T = this.T;
    T.a = 2.0;                                       // the first Duskwing dives
    T.aHit = T.a + 0.62;                             // her frost into it
    this.wait = (i, t) => {
      const id = this.LINES[i].id, E = this.E;
      if (id === 'stay') return Math.max(t, T.aHit + 0.9);
      if (id === 'wall') { T.bd = E[i - 1] + 0.3; T.bMiss = T.bd + 0.62; T.bRake = T.bd + 0.95; return Math.max(t, T.bRake + 0.7); }
      if (id === 'hi') return Math.max(t, T.arrive - 0.3);
      if (id === 'hang') return t + 0.15;
      return t;
    };
    // he sets off up the road as the first one dives, and walks until he's near
    T.walk = T.a + 2.8; T.arrive = T.walk + this.walkLen(SHP.heroIn, SCA.V);
    this.times(0, 0);
    T.draw = this.S_('hang') + 0.35;                 // his sword out
    T.rise = this.E_('hang') + 0.1;                  // both of them up high
    T.turn = T.rise + 1.3;                           // and turning to dive
    T.slow = T.turn + 0.15; T.choice = T.turn + 0.35; T.skip = T.rise - 0.4; T.dangerAt = T.rise;
    this.out = Infinity; this.len = Infinity;
  },
  branchPlan(go, t, end) {
    const T = this.T;
    if (go === 0) { T.run = t + 0.25; T.mStep = t + 0.5; this.out = Math.max(end + 0.2, t + 3.2); }
    else { T.off = t + 0.15; T.clang = T.off + this.walkLen(SHP.heroOff, 70) + 0.15; T.back = T.clang + 0.9; this.out = Math.max(end + 0.3, T.back + 1.6); }
    this.len = this.out + 0.8;
  },

  // ---- him: up the road; the sword drawn; (0) running to the steps; (1) to the lantern, and away down the road
  heroAt(t) {
    const T = this.T, ev = this.ev, up = this.up;
    let w = this.walk(t, T.walk, SHP.heroIn, SCA.V), ang = 0;
    if (this.go === 0 && t > T.run) w = this.walk(t, T.run, SHP.heroBeside, 80);
    if (this.go === 1 && t > T.off) {
      w = t < T.back ? this.walk(t, T.off, SHP.heroOff, 70) : this.walk(t, T.back, SHP.heroAway, 46);
      // (round to the lantern on his left; and backing off, facing them)
      ang = lerp(0, Math.PI, up(t, T.off, 0.35)) - lerp(0, Math.PI, up(t, T.clang + 0.35, 0.4));
    }
    const S = this.heroStride(w.gone, w.on), draw = T.draw;
    const walkP = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); walkP.hRf += 2 * w.on * sw; walkP.hLf -= 2 * w.on * sw;
    // drawing it: his hand across to the hilt at his left hip, out along the scabbard (pointing back and down), and
    // round in front of him onto guard
    const HILT = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    const GUARD = GCH.poses.idle;
    let p = this.keys([[0, walkP], [draw - 0.35, walkP], [draw, HILT, 0.35], [draw + 0.42, Object.assign({}, GUARD), 0.42, 'out']], t);
    p = Object.assign({}, p);
    if (t > draw + 0.42) {
      // on guard: his stride when he moves, the point weaving a little
      const g = Object.assign({}, GUARD), Sg = this.heroStride(w.gone, w.on);
      if (w.on > 0.01) { const r = this.flat(Sg.st, GUARD.hRf !== undefined ? { f: GUARD.hRf, s: GUARD.hRs, u: GUARD.hRu } : this.SIDE, { f: GUARD.hLf, s: GUARD.hLs, u: GUARD.hLu }, 0.14, { bYaw: GUARD.bYaw, bPitch: GUARD.bPitch, twist: GUARD.twist, crouch: 4 }); p = poseMix(g, r, w.on); }
      p.hRu += 1.2 * Math.sin(t * 3.1); p.bPitch += 0.06 * Math.sin(t * 2.3);
    }
    // (1) the blade cracked down on the stone lantern: up and down onto it, and his free arm out at them
    if (this.go === 1) {
      const c = T.clang;
      const UPC = Object.assign({}, GCH.poses.gatherA), DN = Object.assign({}, GCH.poses.cutA);
      p = poseMix(p, UPC, ev(t, c - 0.45, c - 0.05, 0.3, 0.06));
      p = poseMix(p, DN, ev(t, c - 0.05, c + 0.45, 0.06, 0.35));
    }
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    return { x: w.x, y: w.y, ang, p, sheathed: t < draw };
  },

  // ---- her: in the doorway, the book open; the frost at the first; turned round to the second, the miss, ducking
  // its claws; turned round to him; (0) down the steps beside him
  mageDir(t) {
    const T = this.T;
    let d = 1;
    if (t > T.bd + 0.18) d = -1;                       // round to the one coming from the left; (he is on that side too)
    if (this.go === 0 && t > T.mStep + 0.3) d = 1;
    return d;
  },
  magePlace(t) {
    const T = this.T, [x, y] = SHP.mage;
    if (this.go === 0 && t > T.mStep) { const w = this.walk(t, T.mStep, SHP.mageBeside, 40); return Object.assign(w, { dir: this.mageDir(t) }); }
    return { x, y, dir: this.mageDir(t), gone: 0, on: 0 };
  },
  magePose(t) {
    const T = this.T, M = MAGE_POSES, ev = this.ev, up = this.up, C = this.P.mage;
    const READY = M.ready, CAST = M.quick, CASTF = M.quickF;
    let p = this.keys([
      [0, READY],
      [T.a + 0.25, READY],
      [T.a + 0.45, M.gather, 0.2],
      [T.a + 0.5, CAST, 0.05, 'in'],
      [T.a + 0.85, CASTF, 0.3],
      [T.a + 1.4, READY, 0.5],
      [T.bd + 0.3, READY],
      [T.bd + 0.46, M.gather, 0.16],
      [T.bd + 0.5, CAST, 0.04, 'in'],
      [T.bd + 0.78, CASTF, 0.2],
      [T.bRake - 0.05, M.hop, 0.2, 'out'],
      [T.bRake + 0.4, M.hop, 0.3],
      [T.bRake + 1.0, READY, 0.6],
    ], t);
    p = Object.assign({}, p);
    // the turn: a dip as she comes round
    p.drop += 1.5 * ev(t, T.bd + 0.08, T.bd + 0.3, 0.1, 0.15);
    // "Probably!": a wobble of the book; "That's fine!": the book hugged to her
    const wob = ev(t, this.atId('stay', 'both') - 0.1, this.E_('stay'), 0.15, 0.3); p.br += 10 * wob * Math.sin(t * 14); p.tip += 3 * wob;
    const fine = ev(t, this.atId('wall', 'aiming') - 0.1, this.E_('wall') + 0.2, 0.3, 0.4);
    p = poseMix(p, Object.assign({}, M.idle, { fear: 0.6, tip: 4, drop: 1 }), fine * 0.8);
    // "Oh! Hi!": up on her toes, her free hand up; "help": the book held out at the Duskwings
    const hi = ev(t, this.S_('hi') - 0.1, this.atId('hi', 'Can') + 0.1, 0.2, 0.3); p.lHy -= 9 * hi; p.lEy -= 5 * hi; p.lHx += 3 * hi; p.tip -= 4 * hi; p.drop -= hi > 0.5 ? 1 : 0;
    // ready again as they go up; (0) on guard beside him
    const rd = up(t, T.rise - 0.2, 0.4); p = poseMix(p, M.ready, rd * 0.8);
    if (this.go === 0) p = poseMix(p, Object.assign({}, M.guard), up(t, T.mStep + 0.8, 0.4));
    if (this.go === 1) { const lean = up(t, this.S_('where') - 0.3, 0.4); p.lean += 3 * lean; p.tip -= 4 * lean; p.lHx += 6 * lean; p.lHy -= 6 * lean; }
    if (C && C.on > 0.01) this.castWalkMage(p, C);
    p.drop += this.breath(t, 3);
    return p;
  },
  castWalkMage(p, C) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; },
  mageSprite(t) {
    const C = this.P.mage = this.magePlace(t);
    const S = this.seats.mage = this.seats.mage || { v: { x: 0, y: 0, lift: 0, art: ART.mage }, st: {}, m: {} };
    S.v.x = C.x; S.v.y = C.y;
    const p = this.friendPose(this.magePose(t), this.listenersAt(t).find(b => b.who === 'mage'));
    const cloth = View.clothOf(S.v, p, t);
    S.p = p;
    const key = Object.values(p).map(n => Math.round(n * 4)).join() + (cloth ? '|' + cloth.key : '');
    if (key !== S.key) { ART.mage.draw(p, S.st, { cloth }); S.key = key; S.flip = null; }
    if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return { st: S.m, p }; }
    return { st: S.st, p };
  },
  // where her frost comes from (the palm over the open book)
  palm(t) { const C = this.magePlace(t), p = this.P.mageP || MAGE_POSES.quick; return { x: C.x + C.dir * (p.lHx + 2), y: C.y + p.lHy - 1 }; },

  // ---- the Duskwings. A: on the right; dives at her, takes her frost and reels back up. B: on the left; dives, her
  // frost misses, it rakes at the door and goes back up. Both: up high together, turning to dive (the choice).
  dwState(id, t) {
    const T = this.T, Q = n => this.dwPose(n), [hx, hy] = id === 'A' ? SHP.dwA : SHP.dwB, ph = id === 'A' ? 0 : 2.1, side = id === 'A' ? 1 : -1;
    const [mx, my] = SHP.mage;
    // hovering: a slow drift, wings working
    const hover = u => ({ x: hx + 10 * Math.sin(u * 0.7 + ph), floor: hy + 4 * Math.sin(u * 0.5 + ph), dy: -46 + 6 * Math.sin(u * 1.3 + ph) });
    let H = hover(t), p = Q('idle'), idle = 1, x = H.x, floor = H.floor, dy = H.dy;
    const d0 = id === 'A' ? T.a : T.bd;
    // the dive at the door: drawn up and back, over the top, and down at her; then (A) thrown back by the frost, or
    // (B) the rake, and back up
    const s = t - d0;
    if (s > -0.2 && s < 2.6) {
      const strike = { x: mx + side * 30, floor: my + 6, dy: -14 }, H0 = hover(d0), H1 = hover(d0 + 2.6);
      const keysA = [[d0 - 0.2, Q('idle')], [d0 + 0.25, Q('rakeBack'), 0.4], [d0 + 0.5, Q('rakeTop'), 0.25], [d0 + 0.62, Q('flare'), 0.12, 'out'], [d0 + 1.2, Q('flyOut'), 0.5], [d0 + 2.6, Q('idle'), 1.2]];
      const keysB = [[d0 - 0.2, Q('idle')], [d0 + 0.3, Q('rakeBack'), 0.45], [d0 + 0.78, Q('rakeTop'), 0.4], [d0 + 0.95, Q('rake1'), 0.15, 'in'], [d0 + 1.2, Q('rake1F'), 0.25, 'out'], [d0 + 1.6, Q('flyOut'), 0.4], [d0 + 2.6, Q('idle'), 1.0]];
      p = this.keys(id === 'A' ? keysA : keysB, t);
      // in to the strike, and back out to the hover: eased, along a curve that rises over the top first
      const inT = id === 'A' ? 0.6 : 0.95, k1 = smooth(clamp((s + 0.2) / (inT + 0.2), 0, 1)), k2 = smooth(clamp((s - inT - 0.1) / (2.5 - inT), 0, 1));
      const hop = Math.sin(Math.PI * k1) * 16 * (1 - k2);
      x = lerp(lerp(H0.x, strike.x, k1), H1.x, k2); floor = lerp(lerp(H0.floor, strike.floor, k1), H1.floor, k2); dy = lerp(lerp(H0.dy, strike.dy, k1), H1.dy, k2) - hop;
      if (id === 'A' && s > 0.6) { const kb = Math.sin(Math.PI * clamp((s - 0.6) / 0.9, 0, 1)); x += side * 14 * kb; dy -= 6 * kb; }
      idle = 1 - smooth(clamp((s + 0.2) / 0.3, 0, 1)) * (1 - smooth(clamp((s - 1.8) / 0.8, 0, 1)));
    }
    // up high together (screeching), then turning down to dive: (0) at the two of them; (1) round at him
    const r = this.up(t, T.rise, 0.9);
    if (r > 0) {
      const top = { x: hx + side * 14, floor: hy - 4, dy: -54 };
      x = lerp(x, top.x, r); floor = lerp(floor, top.floor, r); dy = lerp(dy, top.dy, r);
      p = poseMix(p, Q('lfRear'), r * (1 - this.up(t, T.turn, 0.5)));
      idle = lerp(idle, 0.4, r);
      const dv = this.up(t, T.turn, 0.5); p = poseMix(p, Q('lfDart'), dv * 0.9);
      if (this.go != null) {
        // (after the choice) on down at them
        // (they pull up short of them, still in the air: the fight takes it from there)
        const H = this.P.hero || { x: 150, y: 222 }, tgt = this.go === 0 ? { x: 315 + side * 70, floor: 190 } : { x: H.x + 62 + 26 * side, floor: H.y - 4 + 8 * side };
        const k = clamp((t - T.b) / 1.6, 0, 1), kk = smooth(k);
        x = lerp(x, tgt.x, kk); floor = lerp(floor, tgt.floor, kk); dy = lerp(dy, -40, kk);
      }
    }
    const faceRight = this.go === 1 && t > T.b ? false : side < 0;
    return { x, floor, dy, p, idle, flip: faceRight };
  },

  actors(t) {
    const A = [];
    A.push({ k: 'hero', at: null, st: this.heroSprite(t), a: 1 }); A[0].at = this.P.hero;
    const m = this.mageSprite(t); this.P.mageP = m.p;
    A.push({ k: 'mage', at: { x: this.P.mage.x, y: this.P.mage.y }, st: m.st, a: 1, pose: m.p });
    for (const id of ['A', 'B']) { const D = this.dwState(id, t), d = this.dwDraw(id, D, t); if (d) { d.pose = D.p; A.push(d); } }
    return A;
  },

  // ---- the frost: a shard thrown from her palm (A: into it; B: past it, into the pillar), and the ice left on the pillar
  bolts(t) {
    const T = this.T, out = [];
    const shot = (t0, dur, to, seed) => { const u = (t - t0) / dur; if (u < 0 || u > 1) return; const P0 = this.palm(t0); out.push({ x: lerp(P0.x, to.x, u), y: lerp(P0.y, to.y, u), ang: Math.atan2(to.y - P0.y, to.x - P0.x), seed }); };
    const A = SHP.mage;
    shot(T.a + 0.48, 0.14, { x: A[0] + 30, y: A[1] - 40 }, 3);
    shot(T.bd + 0.48, 0.16, { x: SHP.pillar[0], y: SHP.pillar[1] }, 5);
    return out;
  },
  drawFx(q, t) {
    for (const b of this.bolts(t)) mfxCrystal(q, b.x - Math.cos(b.ang) * 12, b.y - Math.sin(b.ang) * 12, b.ang, 14, 5, b.seed);
    // the ice left on the pillar where the miss went in: it grows out over a quarter of a second and stays
    const T = this.T, g = clamp((t - T.bMiss) / 0.25, 0, 1);
    if (g > 0) { const [x, y] = SHP.pillar; [[-2.4, 7, 2], [-1.6, 5, 4], [-3.0, 6, 6], [-0.9, 4, 8], [-2.0, 4, 10]].forEach(([a, L, s]) => mfxCrystal(q, x, y + (s - 6) * 0.8, a, L * g, 3, s)); }
  },
  glows(t) {
    const out = []; for (const b of this.bolts(t)) out.push({ x: b.x, y: b.y, r: 12, col: [150, 240, 240], a: 0.35 });
    const m = this.P.mageP; if (m && m.glow > 0.5) { const P = this.palm(t); out.push({ x: P.x, y: P.y, r: 10, col: [150, 230, 255], a: 0.25 * m.glow }); }
    return out;
  },

  camera(t) {
    const T = this.T, K = [
      [0, { x: 330, y: 150, z: 1.6 }],
      [T.a + 1.4, { x: 326, y: 152, z: 1.6 }],
      [T.walk + 2.5, { x: 300, y: 172, z: 1.5 }],
      [T.arrive - 0.4, { x: 286, y: 190, z: 1.9 }],
      [T.rise, { x: 290, y: 188, z: 1.9 }],
      [T.turn, { x: 304, y: 156, z: 1.45 }],
    ];
    if (this.go === 0) K.push([T.b + 0.3, { x: 304, y: 156, z: 1.45 }], [T.b + 2.2, { x: 312, y: 184, z: 2.0 }]);
    if (this.go === 1) K.push([T.b + 0.3, { x: 304, y: 156, z: 1.45 }], [T.clang + 0.3, { x: 230, y: 196, z: 1.8 }], [T.back + 1.6, { x: 200, y: 204, z: 1.7 }]);
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  sounds(t) {
    const T = this.T, A = SHP.mage, side = x => x;
    void side;
    this.cue('aScr', T.a + 0.1, 'dScreech');
    this.cue('aCast', T.a + 0.48, 'lance');
    this.cue('aHit', T.aHit, 'frost', () => { Fx.sparks({ x: A[0] + 30, y: A[1] - 40, t0: T.aHit, n: 9, dx: 1, tones: ['#ffffff', '#a8f4ee', '#3cb8c0'] }); Fx.ring({ x: A[0] + 30, y: A[1] - 40, t0: T.aHit, r0: 3, r1: 18, ry: 0.8, tones: ['#ffffff', '#a8f4ee', '#3cb8c0'] }); });
    this.cue('aFlap', T.a + 1.1, 'dFlap');
    this.cue('bScr', T.bd + 0.1, 'dScreech');
    this.cue('bCast', T.bd + 0.48, 'lance');
    this.cue('bMiss', T.bMiss, 'frost', () => Fx.sparks({ x: SHP.pillar[0], y: SHP.pillar[1], t0: T.bMiss, n: 7, dx: -1, tones: ['#ffffff', '#a8f4ee', '#3cb8c0'] }));
    this.cue('bRake', T.bRake, 'whoosh');
    this.cue('bFlap', T.bd + 1.5, 'dFlap');
    this.cue('draw', T.draw, 'ting');
    this.cue('drawW', T.draw + 0.1, 'whoosh');
    this.cue('rise', T.rise + 0.1, 'dFlap');
    this.cue('roar', T.rise + 0.7, 'dScreech');
    this.cue('dive', T.turn, 'dDive');
    if (this.go === 0) { this.cue('run', T.run, 'dash'); }
    if (this.go === 1) { const L = SHP.lantern; this.cue('clang', T.clang, 'guardClean', () => Fx.sparks({ x: L[0] + 4, y: L[1] + 4, t0: T.clang, n: 8, dx: 1, tones: ['#fff6dc', '#ffd27a', '#e8823c'] })); this.cue('turnB', T.clang + 0.4, 'dScreech'); }
    if (this.go != null) this.cue('fade', this.out, 'whoosh');
  },
  song() { return 'event'; },
});

// ================================================================= AFTER THE FIGHT AT THE SHRINE
// The same plaza, the sun lower. He is standing in the middle of it with his sword away; she comes down the steps and
// hurries over to him with her book. She thanks him and asks where he's going; "up the road, to the top"; she looks up
// at the hole in the sky (on the left, over the peaks) and points at it; "Yeah." She hugs the book, thinks about it, and
// asks to go with him. She has to get him unstuck first.
const SAP = { hero: [254, 236], mage: [[330, 180], [322, 198], [298, 226], [288, 238]], heroGo: [[254, 236], [330, 246], [470, 252], [600, 256]], mageGo: [[288, 238], [318, 226], [460, 234], [590, 240]] };
const ShrineAfterScene = Object.assign(Object.create(SceneA), {
  FIELD: 'shrine',
  SCRIPT: [
    // (2026-12-14) the Hunter's scar (the nest, area 2): "At the shrine. I was there." Nobody had said it at the shrine
    { id: 'eye', who: 'mage', tag: 'THE GIRL', mood: 'surprised', friends: { hero: 'look' }, cueWord: "eye", text: 'Did you see the huge one? You got her right across the eye, and she just flew off!' },
    { id: 'saw', who: 'hero', mood: 'half', friends: { mage: 'duck' }, text: '...I saw.' },
    { id: 'thanks', who: 'mage', tag: 'THE GIRL', react: 'notice', mood: 'flustered', text: 'Oh. Right. Thanks for helping me! Where are you headed?' },
    { id: 'up', who: 'hero', mood: 'neutral', text: 'Up the road. All the way to the top.' },
    { id: 'top', who: 'mage', tag: 'THE GIRL', mood: 'surprised', text: "You mean up to the hole?" },
    { id: 'yeah', who: 'hero', mood: 'neutral', text: 'Yeah.' },
    { id: 'page', who: 'mage', tag: 'THE GIRL', mood: 'happy', text: "Can I come? I've been trying to draw it for weeks. The clouds keep getting in the way.", friends: { hero: 'tilt' }, cueWord: 'draw' },
    { id: 'alone', who: 'hero', mood: 'surprised', text: "You came all this way on your own?" },
    { id: 'magic', who: 'mage', tag: 'THE GIRL', mood: 'neutral', friends: { hero: 'lean' }, cueWord: "magic", text: "Well, I can do magic. Usually I hit what I'm aiming at." },
    { id: 'wall', who: 'hero', mood: 'deadpan', friends: { mage: 'duck' }, cueWord: "wall", text: 'You got the wall.' },
    { id: 'way', who: 'mage', tag: 'THE GIRL', mood: 'flustered', friends: { hero: 'soft' }, text: 'There was one on it!' },
    { id: 'behind', who: 'hero', mood: 'half', text: "And on the steps?", friends: { mage: 'recoil' }, cueWord: 'steps' },
    { id: 'hit', who: 'mage', tag: 'THE GIRL', mood: 'worried', text: "Oh no. Did you fall?" },
    { id: 'boot', who: 'hero', mood: 'half', text: "No. My boot's stuck.", friends: { mage: 'bow' }, cueWord: 'boot' },
    { id: 'free', who: 'mage', tag: 'THE GIRL', mood: 'determined', text: "Don't pull! Here, let me.", friends: { hero: 'look' }, cueWord: 'Here' },
    { id: 'name', who: 'mage', mood: 'happy', text: "There. I'm Sophie, by the way.", pre: 0.35 },
    { id: 'come', who: 'hero', mood: 'half', text: "{hero}. Come on, I'll show you a good spot." },
    { id: 'wait', who: 'mage', mood: 'happy', friends: { hero: 'look' }, cueWord: "Wait", text: "For drawing? Wait up!" },
  ],
  field() { return 'shrine'; },
  timing() {
    const T = this.T;
    T.mWalk = 1.0;
    T.mArrive = T.mWalk + this.walkLen(SAP.mage, 30);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (i === 0) return Math.max(t, T.mArrive - 1.2);
      if (id === 'page') return t + 0.45;
      if (id === 'come') return t + 0.3;
      if (id === 'wait') { T.go = this.S[i - 1] + 0.9; return Math.max(t, T.go + 0.9); }
      return t;
    };
    this.times(0, 0);
    T.thaw = this.atId('free', 'let') + 0.38;
    T.mGo = this.at(this.li('wait'), 'Wait up') - 0.2;
    this.out = Math.max(this.E[this.E.length - 1] + 0.2, T.go + 4.2); this.len = this.out + 1.1;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, at = (id, w) => this.atId(id, w);
    const w = t > T.go ? this.walk(t, T.go, SAP.heroGo, SCA.V) : { x: SAP.hero[0], y: SAP.hero[1], gone: 0, on: 0 };
    const S = this.heroStride(w.gone, w.on);
    let p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * w.on * sw; p.hLf -= 2 * w.on * sw;
    // "Up the road.": his near hand up the road (to the right), and back
    const pt = ev(t, this.S_('up') - 0.1, at('up', 'All') + 0.6, 0.35, 0.4);
    if (pt > 0) p = poseMix(p, this.flat(S.st, { f: 26, s: 6, u: 96 }, this.SIDE_L, 0.02), pt);
    // "I saw.", "Yeah.": a nod
    p.leanF += 0.1 * ev(t, this.S_('saw') - 0.05, this.S_('saw') + 0.4, 0.12, 0.2);
    p.leanF += 0.1 * ev(t, this.S_('yeah') - 0.05, this.S_('yeah') + 0.4, 0.12, 0.2);
    const pull = ev(t, at('boot', 'boot'), at('free', 'Here'), 0.36, 0.27);
    p.leanF -= 0.14 * pull;
    p.hRf += 10 * pull; p.hRu += 7 * pull;
    p.leanF += 0.14 * ev(t, at('free', 'Here'), T.thaw + 0.48, 0.42, 0.55);
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    // (facing her as she comes over: a little round toward her and us; back to the road as he goes)
    const ang = lerp(0, 0.5, this.up(t, T.mWalk + 1.0, 0.8)) * (1 - this.up(t, T.go - 0.4, 0.5));
    return { x: w.x, y: w.y, ang, p, sheathed: true };
  },
  magePlace(t) {
    const T = this.T;
    if (t > T.mGo) { const w = this.walk(t, T.mGo, SAP.mageGo, SCA.V * 1.25); return Object.assign(w, { dir: 1 }); }
    const w = this.walk(t, T.mWalk, SAP.mage, 30);
    return Object.assign(w, { dir: -1 });
  },
  magePose(t) {
    const T = this.T, M = MAGE_POSES, ev = this.ev, at = (id, w) => this.atId(id, w), C = this.P.mage;
    let p = Object.assign({}, M.idle);
    if (C && C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += 1.5 * C.on; p.tip += 2 * C.on; }
    else p.drop += this.breath(t, 3);
    // "right across the eye": her free hand up at the side of her face, and out after the bird as it goes
    const eye = ev(t, at('eye', 'right') - 0.15, at('eye', 'and') + 0.1, 0.25, 0.3), off = ev(t, at('eye', 'and') - 0.05, this.S_('saw') + 0.3, 0.3, 0.4);
    p.lHx += 2 * eye + 8 * off; p.lHy -= 18 * eye + 20 * off; p.lEx += 4 * eye + 4 * off; p.lEy -= 8 * eye + 11 * off; p.tip -= 3 * eye + 6 * off;
    // "thank you!": a little bow, the book to her chest
    const bow = ev(t, at('thanks', 'Thanks') - 0.15, at('thanks', 'Where') - 0.1, 0.25, 0.3); p.tip += 9 * bow; p.lean += 2 * bow; p.drop += 1 * bow;
    // "Where are you going?": her head on one side
    p.tip += 4 * ev(t, at('thanks', 'Where') - 0.1, this.E_('thanks'), 0.25, 0.3);
    // "where the hole is?": her free hand up at it (up and behind her, over the peaks on the left), looking up at it
    const hole = ev(t, at('top', 'up') - 0.2, this.S_('yeah') + 0.5, 0.3, 0.4);
    p.lEx += 4 * hole; p.lEy -= 12 * hole; p.lHx += 7 * hole; p.lHy -= 22 * hole; p.tip -= 8 * hole; p.look = hole > 0.5 ? 1 : p.look;
    // She shows him the page, then holds the book close at the question.
    const page = ev(t, at('page', 'draw') - 0.3, this.E_('page'), 0.4, 0.38);
    p.bx += 4 * page; p.br -= 12 * page; p.tip += 5 * page;
    const hug = ev(t, at('alone', 'own') - 0.2, at('magic', 'I can') - 0.1, 0.3, 0.3);
    p.fear = 0.7 * hug; p.bx -= 3 * hug; p.by -= 2 * hug; p.br += 14 * hug; p.tip += 3 * hug;
    const show = ev(t, at('magic', 'magic') - 0.4, this.E_('magic') + 0.3, 0.35, 0.4);
    p = poseMix(p, Object.assign({}, M.ready), show * 0.9);
    // She points back at the wall as she protests.
    const way = ev(t, this.S_('way') - 0.05, this.E_('way'), 0.15, 0.3);
    p.drop += way > 0.5 && t - this.S_('way') < 0.25 ? 1 : 0; p.lHx += 9 * way; p.lHy += 2 * way; p.lEx += 4 * way; p.tip -= 3 * way; p.lean -= 1 * way;
    // Follow his glance down. Hold the palm steady until the last of the ice clears.
    const check = ev(t, this.S_('hit'), T.thaw + 0.32, 0.38, 0.5);
    p.tip += 12 * check; p.lean += 3 * check; p.drop += 2 * check;
    const thaw = ev(t, at('free', 'Here') - 0.22, T.thaw + 0.4, 0.38, 0.42);
    p.lHx = lerp(p.lHx, 17, thaw); p.lHy = lerp(p.lHy, -12, thaw);
    p.lEx = lerp(p.lEx, 9, thaw); p.lEy = lerp(p.lEy, -16, thaw);
    p.drop += 2 * thaw;
    // "Wait, really?": up on her toes, both hands to the book
    const yay = ev(t, this.S_('wait') - 0.05, at('wait', 'Wait up') - 0.1, 0.2, 0.25); p.drop -= yay > 0.5 ? 1 : 0; p.tip -= 4 * yay; p.lHy -= 6 * yay; p.lHx += 2 * yay;
    return p;
  },
  mageSprite: ShrineScene.mageSprite,
  castWalkMage() {},
  actors(t) {
    const A = [];
    A.push({ k: 'hero', at: null, st: this.heroSprite(t), a: 1 }); A[0].at = this.P.hero;
    const m = this.mageSprite(t);
    A.push({ k: 'mage', at: { x: this.P.mage.x, y: this.P.mage.y }, st: m.st, a: 1, pose: m.p });
    return A;
  },
  camera(t) {
    const T = this.T, K = [
      [0, { x: 300, y: 196, z: 1.8 }],
      [T.mArrive, { x: 276, y: 208, z: 2.4 }],
      [this.S_('top') - 0.2, { x: 276, y: 208, z: 2.4 }],
      [this.S_('top') + 0.8, { x: 240, y: 170, z: 1.7 }],
      [this.S_('yeah') + 0.6, { x: 240, y: 170, z: 1.7 }],
      [this.S_('page') + 0.4, { x: 274, y: 210, z: 2.5 }],
      [this.S_('hit'), { x: 274, y: 210, z: 2.5 }],
      [this.S_('boot') + 0.4, { x: 270, y: 219, z: 2.85 }],
      [T.thaw + 0.54, { x: 270, y: 219, z: 2.85 }],
      [this.S_('name') + 0.55, { x: 274, y: 210, z: 2.4 }],
      [T.go, { x: 274, y: 210, z: 2.4 }],
      [T.go + 4, { x: 380, y: 214, z: 2.0 }],
    ];
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  drawFx(q, t) {
    const age = t - this.T.thaw;
    if (age > 0.65) return;
    const [x, y] = SAP.hero, water = this.up(age, -0.28, 0.55);
    q.save();
    q.globalAlpha = 0.75 * (1 - this.up(age, 0.23, 0.38));
    q.fillStyle = '#74b6dd'; q.fillRect(x - 5, y + 1, 14, 2);
    for (let i = 0; i < 5; i++) {
      const h = Math.round((1 - water) * [2, 4, 3, 6, 2][i]);
      q.fillStyle = '#a5e4fe'; q.fillRect(x - 4 + i * 3, y + 1 - h, 3, h + 1);
      q.fillStyle = '#f2fffe'; q.fillRect(x - 4 + i * 3, y - h, 2, 1);
    }
    // Pale motes travel back to her palm as the frost leaves his boot.
    const hand = this.seats.mage.p, palm = { x: this.P.mage.x - hand.lHx, y: this.P.mage.y + hand.lHy };
    for (let i = 0; i < 7; i++) {
      const u = (age + 0.5 - i * 0.07) / 0.58;
      if (u < 0 || u > 1) continue;
      q.fillRect(Math.round(lerp(x - 3 + i * 2, palm.x, u)), Math.round(lerp(y, palm.y, u) - (i % 3 + 1) * Math.sin(Math.PI * u)), 2, 2);
    }
    q.restore();
  },
  sounds(t) { this.cue('steps', this.T.mWalk + 0.2, 'step'); this.cue('thaw', this.T.thaw, 'ting'); this.cue('go', this.T.go, 'step'); },
});

// ================================================================= AFTER THE FIRST LESSONS
// The Yard, the same morning. The golem drops its guard and slumps where it stands with a grind and a thud; he lowers his sword and
// puts it away, and walks back over to the master. The master gives his verdict, and says there's more to learn here.
// He looks up past him at the hole in the sky (top right), and the boy follows his look. He starts to turn away.
// The master remembers one more thing he needs him back for.
const LDP = { hero: [384, 252], heroTo: [[384, 252], [330, 250], [272, 248]], heroOut: [[272, 248], [360, 266], [520, 274], [690, 280]] };
const LessonsDoneScene = Object.assign(Object.create(SceneA), {
  SCRIPT: [
    { id: 'notbad', who: 'master', mood: 'impressed', friends: { hero: 'look' }, text: "Good. Off you go." },
    { id: 'take', who: 'hero', mood: 'half', text: "You're letting me go?" },
    { id: 'more', who: 'master', mood: 'lesson', text: "I saw your bag by the gate." },
    { id: 'sky', who: 'master', mood: 'neutral', text: "If it gets dark before you reach the shrine, turn round." },
    { id: 'fall', who: 'hero', mood: 'worried', text: "You won't come after me this time?" },
    { id: 'ember', who: 'master', mood: 'lesson', friends: { hero: 'nod' }, text: 'No. If you fall, the ember will bring you home.' },
    { id: 'backhand', who: 'master', mood: 'neutral', text: "Come back to the Yard tomorrow, would you? We still have to fix that backhand.", pre: 0.9 },
    { id: 'today', who: 'hero', mood: 'half', text: 'I\'ll be here.' },
  ],
  field() { return 'yard'; },
  timing() {
    const T = this.T;
    T.lower = 0.9; T.sh = 2.0; T.walk = 2.7; T.arrive = T.walk + this.walkLen(LDP.heroTo, SCA.V);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'notbad') return Math.max(t, T.walk + 0.5);
      if (id === 'take') return Math.max(t, T.arrive + 0.3);
      if (id === 'more') return t + 0.3;
      if (id === 'sky') return t + 0.6;
      if (id === 'fall') return t + 0.5;
      if (id === 'today') return t + 0.4;
      return t;
    };
    this.times(0, 0);
    T.sky = this.S_('sky') - 0.5; T.back = this.E_('sky') + 0.1;
    T.go = this.E_('today') + 0.1;
    this.out = Math.max(this.E_('today') + 0.3, T.go + 3.4); this.len = this.out + 1.1;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, up = this.up;
    let w = { x: LDP.hero[0], y: LDP.hero[1], gone: 0, on: 0 };
    if (t > T.walk) w = this.walk(t, T.walk, LDP.heroTo, SCA.V);
    if (t > T.go) w = this.walk(t, T.go, LDP.heroOut, SCA.V);
    const S = this.heroStride(w.gone, w.on);
    const stand = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); stand.hRf += 2 * w.on * sw; stand.hLf -= 2 * w.on * sw;
    const GUARD = GCH.poses.idle;
    const EASE = this.flat(GC.stn(12, 0, 1, 0, [2, -3], [-2, 3]), { f: 8, s: 8, u: 60 }, this.SIDE_L, 0.04, { bYaw: 0.2, bPitch: -0.9 });
    const HILT = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    // on guard; the sword lowered as the golem sits; back along the scabbard and in; then standing (and walking)
    let p = this.keys([[0, Object.assign({}, GUARD)], [T.lower, Object.assign({}, GUARD)], [T.lower + 0.6, EASE, 0.6], [T.sh - 0.45, EASE], [T.sh, HILT, 0.45], [T.sh + 0.45, stand, 0.45, 'out']], t);
    p = Object.assign({}, p);
    if (t > T.sh + 0.45) p = Object.assign({}, stand);
    if (t < T.lower + 0.6) { p.hRu += 1.2 * Math.sin(t * 3.1); }
    // (breathing hard after the lesson, settling)
    p.leanF += 0.04 * Math.max(0, Math.sin(t * 5)) * (1 - up(t, T.sh, 2));
    // He checks whether he really heard that.
    p.hRu += 3 * ev(t, this.S_('take'), this.E_('take'), 0.15, 0.3);
    // He'd rather the old man came too.
    p.leanF += 0.07 * ev(t, this.S_('fall'), this.E_('fall') + 0.4, 0.3, 0.4);
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    // facing: the golem (east); round to the master (west) to walk over; toward us and up at the hole with him; back
    // to the master; and off east out of the Yard
    let ang = lerp(0, Math.PI * 0.98, up(t, T.walk - 0.5, 0.7));
    ang = lerp(ang, Math.PI * 0.35, ev(t, T.sky + 0.5, T.back + 0.6, 1.0, 0.8));
    const turn = ev(t, this.E_('ember') - 0.3, this.S_('backhand') + 0.14, 0.84, 0.68);
    ang = lerp(ang, 0.64, turn);
    p.headYaw -= 0.34 * turn;
    p.leanF += 0.09 * ev(t, this.S_('today'), this.S_('today') + 0.34, 0.2, 0.32);
    ang = lerp(ang, 0, up(t, T.go - 0.5, 0.7));
    return { x: w.x, y: w.y, ang, p, sheathed: t >= T.sh };
  },
  masterTrack() {
    const T = this.T;
    return [[0, 'lean'], [this.atId('notbad', 'Good') - 0.2, 'shoulder', 0.5], [this.E_('take') + 0.1, 'lean', 0.6],
      [this.atId('more', 'bag') + 0.3, 'open', 0.5], [this.E_('more') - 0.3, 'open'], [T.sky, 'sky', 0.7], [T.back, 'sky'], [T.back + 0.8, 'lean', 0.7],
      [this.atId('ember', 'ember') + 0.2, 'point', 0.5], [this.E_('ember'), 'point'], [this.E_('ember') + 0.8, 'lean', 0.6],
      [this.S_('backhand') + 0.2, 'open', 0.56], [this.atId('backhand', 'fix') + 0.4, 'shoulder', 0.63], [T.go + 0.6, 'lean', 0.85]];
  },
  golemPose(t) {
    const T = this.T, G = GOLEM_POSES;
    const p = this.keys([[0, G.idle], [0.4, G.idle], [0.9, G.brace, 0.5], [1.7, G.down, 0.8, 'out']], t);
    const q = Object.assign({}, p);
    q.breath = 0.5 + 0.5 * Math.sin(t * 1.3);
    // (slumped further than a beaten golem: its arms hanging, its head down, bored again)
    const sl = this.up(t, 0.9, 1.0); q.crouch += 4 * sl + 0.8 * this.up(t, 1.7, 0.5) * (0.5 + 0.5 * Math.sin(t * 0.9)); q.pitch = (q.pitch || 0) + 10 * sl;
    return q;
  },
  actors(t) {
    const A = [];
    const hs = this.heroSprite(t); A.push({ k: 'hero', at: this.P.hero, st: hs, a: 1 });
    const mp = this.masterPose(this.masterTrack(), t);
    A.push({ k: 'master', at: { x: INP.master[0], y: INP.master[1] }, st: this.masterSprite(mp, t, 'E'), a: 1, pose: { dip: mp.dip, ang: mp.prop.ang } });
    const gp = this.golemPose(t);
    A.push({ k: 'golem', at: { x: INP.golem[0], y: INP.golem[1] }, st: this.golemSprite(gp, t), a: 1, pose: gp });
    return A;
  },
  focusAt() { return 500; },
  camera(t) {
    const T = this.T, K = [
      [0, { x: 412, y: 222, z: 2.4 }],
      [T.walk, { x: 404, y: 222, z: 2.4 }],
      [T.arrive + 0.2, { x: 248, y: 224, z: 2.5 }],
      [T.sky, { x: 250, y: 222, z: 2.4 }],
      [T.sky + 1.4, { x: 360, y: 150, z: 1.4 }],
      [T.back, { x: 364, y: 150, z: 1.4 }],
      [T.back + 1.2, { x: 246, y: 224, z: 2.5 }],
      [T.go, { x: 250, y: 224, z: 2.4 }],
      [T.go + 3.4, { x: 420, y: 228, z: 2.0 }],
    ];
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  sounds() {
    const T = this.T;
    this.cue('grind', 0.9, 'gmGrind'); this.cue('thud', 1.75, 'gmThud');
    this.cue('sheath', T.sh + 0.05, 'ting'); this.cue('steps', T.walk, 'step'); this.cue('go', T.go, 'step');
  },
});

Object.assign(ANIM_SCENES, { intro: IntroScene, shrineMeet: ShrineScene, shrineAfter: ShrineAfterScene, lessonsDone: LessonsDoneScene });
// (the music under a cutscene goes by its id, js/music.js: the shrine keeps the event's)
if (typeof Music !== 'undefined' && Music.SCENES) Music.SCENES.shrineMeet = 'event';
