'use strict';
// PLAN 41 STEP 6b, BATCH C (2026-12-11): three more cutscenes played as animated scenes, the way js/scene-duelist.js
// and js/scenes-a.js play theirs. The user: "I'd like more animated cutscenes with characters interacting w/ each
// other ... make sure movements and actions are smoothly animated to make it not give off a sense of cheap" and
// "keeping character personality is important but making scenes flow naturally with normal talk should take priority."
//
//   pairMeet  (EVENTS.pairMeet in js/acts.js: scene: 'pairMeet') MineDoorScene: Hollowdeep, at the mine's mouth under its
//             lamp. The archer and the healer back to back against the rock, three Tuskers taking turns at them: the
//             archer shoots, the healer rings the bells on her staff and flashes her lantern. The party comes up out of
//             the dark while it goes on; a fourth Tusker's eyes show in the tunnel, and the event's two choices come up
//             over the scene. A short beat after each, then the choice's own act, unchanged.
//   ember     (CUTSCENES.ember, js/ember.js) EmberScene: the ember's voice. After a fall: he is down on his knees on
//             the field where he lost, the ember wakes in his sword and says its line, and the fire takes him up into
//             the sky (what js/homefall.js shows coming down in town). At a run's start: on the road, the ember glows
//             at his hip, says its line; he looks at the sword, and walks on.
//   nestEggs  (s.afterCut after the nest is won, js/nest-story.js) NestScene: the crag in thin rain. She drags herself
//             to the nest and lays her head down; the healer lifts the edge of her wing: eggs on a bed of embers. They
//             talk, she tucks the wing back down, and they climb down as the storm thins over the wound.
//
// Built on SceneA (js/scenes-a.js): its clock, line timing, talk box, choice, the hero's rig. What is new here: the
// archer, healer, mage and duelist drawn on one helper (castSprite), the Tuskers on key tracks with their stride from
// the ground they cover, arrows and bell rings drawn from the scene's own clock (so Space and Shift never lose them),
// the ember's voice (no slab, no name, warm words), the nest mother on her own skeleton (ART.nestMother).
// Viewers: tools/scene-pair.html, tools/scene-ember.html, tools/scene-nest.html (tools/scenes-c-view.js).

const SCC = { V: 26 };
const SCC_ARROW = ['#3a2a1a', '#8a6a44', '#d8c8a0', '#f4ecd4', '#ffffff'];
const SCC_GOLD = ['#5a3a10', '#b07a1c', '#f0c050', '#ffe8a0', '#fff8e0'];

// ---------------------------------------------------------------- the base
const SceneC = Object.create(SceneA);
Object.assign(SceneC, {
  NAMES: castTags(),
  RIGHT: {},
  // who is here: the hero always; the others if they are on the run (in the party or on the bench); extra: the
  // scene's own people who join in it (the archer and the healer at the mine)
  prep(s, E) {
    const here = new Set(['hero'].concat(this.EXTRA || [], (s && s.party || []).map(p => p.kind), (s && s.bench || []).map(p => p.kind || p)));
    this.here = k => here.has(k);
    this.SCRIPT = this.cast(this.LINES0);
    this.BRANCH = this.BRANCH0 ? this.BRANCH0.map(B => this.cast(B)) : null;
    if (this.prep2) this.prep2(s, E);
  },
  // a line is said by who it's for; if they're not here, by the first of alt who is; else it's dropped. need: said
  // only if all of those are here. (A line with no who is the narrator's: always kept.)
  cast(L) {
    return L.filter(l => !l.need || [].concat(l.need).every(k => this.here(k)))
      .map(l => (!l.who || this.here(l.who) ? l : (l.alt || []).filter(k => this.here(k)).map(k => Object.assign({}, l, { who: k }))[0] || null)).filter(Boolean).map(nameLine);
  },

  // ---------------------------------------------------------------- the later members, and the mage
  // C: where they are ({ x, y, dir, gone, on, a }); p: their pose; drawn by their own art with their cloth
  castSprite(kind, t) {
    const C = this.P[kind] = this.place(kind, t); if (!C) return null;
    const A = ART[kind], S = this.seats[kind] = this.seats[kind] || { v: { x: 0, y: 0, lift: 0, art: A }, st: {}, m: {} };
    S.v.x = C.x; S.v.y = C.y;
    const p = this.listeningPose(kind, t, this.pose(kind, t, C)), cloth = View.clothOf(S.v, p, t), sm = this.smearOf ? this.smearOf(kind, t) : null;
    this.P[kind + 'P'] = p;
    const key = Object.values(p).map(n => Math.round(n * 4)).join() + (cloth ? '|' + cloth.key : '') + (sm ? '|' + Math.round(sm.tail * 20) + '|' + Math.round(t * 60) : '');
    if (key !== S.key) { A.draw(p, S.st, sm ? { cloth, smear: sm } : { cloth }); S.key = key; S.flip = null; }
    let st = S.st;
    if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); st = S.m; }
    return { k: kind, at: { x: C.x, y: C.y }, st, a: C.a === undefined ? 1 : C.a, pose: p };
  },
  // a place on a path, or standing
  at0(xy, dir, w) { return Object.assign({ x: xy[0], y: xy[1], dir, gone: 0, on: 0 }, w || {}); },
  // a point of a member's pose on the stage (local x toward where they face)
  onStage(C, q) { return { x: C.x + C.dir * q.x, y: C.y + q.y }; },

  // ---------------------------------------------------------------- a Tusker from a state { x, y, p, idle, flip, a, gait }
  tuskDraw(id, D, t) {
    if (!D) return null;
    const A = ART[artOf('tusker')], S = this.mem['tk' + id] = this.mem['tk' + id] || { st: {}, m: {} };
    const p = Object.assign({}, D.p), n = { A: 1, B: 2, C: 3, D: 4 }[id] || 1;
    if (D.idle > 0 && A.idle) { const q = Object.assign({}, p); A.idle(q, t, n, { aimed: false }); for (const c in q) if (typeof q[c] === 'number' && typeof p[c] === 'number') p[c] = lerp(p[c], q[c], D.idle); }
    p.gait = D.gait || 0; p.ripple = Math.floor(t * 12) / 12;
    const key = Object.values(p).map(v => (typeof v === 'number' ? Math.round(v * 6) : v)).join();
    if (key !== S.key) { A.draw(p, S.st, {}); S.key = key; S.flip = null; }
    let st = S.st;
    if (D.flip) { if (!S.flip) { S.flip = true; sprFlip(S.st, S.m); } st = S.m; }
    return { k: 'tk' + id, at: { x: D.x, y: D.y }, st, a: D.a === undefined ? 1 : D.a, pose: p };
  },
  tk(n) { const P = TUSK_POSES; return Object.assign({}, P[n] || P.idle); },
  tkHurt() { return tuskPose(ART.tusker.hurt({})); },

  // ---------------------------------------------------------------- drawn from the scene's clock
  // an arrow from a to b, loosed at t0, in the air for fly seconds: the shaft, a streak behind it
  arrowDraw(q, a, b, t0, fly, t) {
    const k = (t - t0) / fly; if (k < 0 || k > 1) return;
    const D = Math.hypot(b.x - a.x, b.y - a.y) || 1, cx = (b.x - a.x) / D, cy = (b.y - a.y) / D, s1 = D * k, L = Math.min(s1, 30);
    for (let s = 0; s < L; s++) {
      if (s > 9 && hash2(s, Math.round(t0 * 10), 5) < (s - 9) / (L - 8)) continue;
      q.fillStyle = s < 2 ? SCC_ARROW[4] : s < 9 ? SCC_ARROW[3] : SCC_ARROW[2];
      q.fillRect(Math.round(a.x + cx * (s1 - s)), Math.round(a.y + cy * (s1 - s)), 1, 1);
    }
  },
  // an arrow stood in the floor where it struck, from t0 on (a dark shaft, a pale fletching)
  arrowStuck(q, x, y, t0, t, lean = 1) {
    if (t < t0) return;
    const w = t - t0 < 0.25 ? Math.round(Math.sin((t - t0) * 60) * 1.2) : 0;
    for (let j = 0; j < 7; j++) { q.fillStyle = j > 4 ? '#e8e0c8' : '#5a4028'; q.fillRect(Math.round(x - lean * j * 0.6 + (j > 2 ? w : 0)), Math.round(y - j), 1, 1); }
  },
  // the bells under the healer's crook rung: a ring of gold going out flat over the floor and one up round her lantern
  bellDraw(q, x, y, fy, t0, t, big = 1) {
    const u = (t - t0) / 0.7; if (u < 0 || u > 1) return;
    const r = (8 + 70 * big) * easeOut(u), n = Math.round(r * 3.5), a = 1 - u;
    for (let i = 0; i < n; i++) {
      const an = i / n * TAU; if (hash2(i, Math.round(t0 * 10), 7) < u * 0.6) continue;
      q.fillStyle = a > 0.6 ? SCC_GOLD[4] : a > 0.3 ? SCC_GOLD[3] : SCC_GOLD[2];
      if (r < 26) q.fillRect(Math.round(x + Math.cos(an) * r * 0.5), Math.round(y + Math.sin(an) * r * 0.5), 1, 1);
      if (i % 2 === 0) { q.fillStyle = a > 0.5 ? SCC_GOLD[3] : SCC_GOLD[1]; q.fillRect(Math.round(x + Math.cos(an) * r), Math.round(fy + Math.sin(an) * r * 0.28), 1, 1); }
    }
  },
});

// ================================================================= TWO AT THE MINE DOOR
// Hollowdeep, the mine's mouth (FIELDS.mine: the tunnel going back into the dark under its timber frame, the oil lamp
// hung over it). The archer and the healer stand back to back against the rock by the mouth, three Tuskers on them:
// A and B on the right (at the archer), C on the left (at the healer). What happens:
//   - A paws and charges at the archer; she draws and shoots it in the shoulder as it comes, and it skids off.
//   - C drops its head and drives at the healer; she lifts her staff and brings it down: the bells ring, a ring of
//     gold goes out across the floor, and C is thrown back shaking its head.
//   - B trots round and charges; the archer hops back into the healer's back, and her snap shot into the floor in
//     front of it turns it.
//   - the party comes up out of the dark on the left while this goes on. C goes at the healer again and gets her
//     lantern thrown open in its face. The archer calls to them; the hero draws his sword.
//   - two amber eyes in the tunnel, and a fourth one's snort; A and B drop their heads to charge together. Time
//     slows, and the event's choices come up:
//   0 "Charge in": he runs at C and cuts it, the duelist glides in at A, the mage's frost, the archer's arrow, the
//     bells; into the fight (as before).
//   1 "Hold the path behind them": he runs to the tunnel mouth; D comes out of the dark at him, he takes it on the
//     guard and is shoved back (the blows the choice talks of), then cuts it, and it goes back in. The bells; the
//     other three run. On to the map (as before).
const MDP = {
  healer: [402, 223], archer: [417, 228],
  tA: [500, 232], tB: [544, 214], tC: [316, 244], tD: [326, 200],
  heroIn: [[-34, 262], [80, 258], [170, 254], [214, 252]], mageIn: [[-58, 272], [40, 270], [110, 268], [142, 266]], duelIn: [[-66, 244], [50, 240], [140, 236], [178, 233]],
  heroCharge: [[214, 252], [252, 250], [282, 248]], duelCharge: [[178, 233], [270, 218], [390, 220], [452, 238]],
  heroDoor: [[214, 252], [244, 232], [270, 216], [284, 212]], heroShove: [[284, 212], [268, 216]],
  duelCover: [[178, 233], [262, 238], [352, 236]],
};
const MineDoorScene = Object.assign(Object.create(SceneC), {
  FIELD: 'mine', EXTRA: ['archer', 'healer'],
  LINES0: [
    { id: 'back', who: 'healer', mood: 'stern', tag: 'THE HEALER', text: "Back to back, Tess. Don't let them get between us." },
    { id: 'moving', who: 'archer', mood: 'aiming', tag: 'TESS', text: "I'm here, Celestia. How many behind you?" },
    { id: 'tunnel', who: 'healer', tag: 'CELESTIA', mood: 'worried', text: "One. I can hear more down the tunnel." },
    { id: 'left', who: 'archer', tag: 'TESS', mood: 'neutral', friends: { healer: 'look' }, text: 'Five arrows left.' },
    { id: 'see', who: 'mage', mood: 'surprised', friends: { hero: 'look' }, cueWord: "people", text: "I can see two people! And... oh no, Tuskers." },
    { id: 'three', who: 'hero', mood: 'neutral', text: 'Three of them.' },
    { id: 'good', who: 'duelist', mood: 'worried', text: "Wait, you're in her way!", need: 'duelist', friends: { hero: 'look' }, cueWord: 'way' },
    { id: 'help', who: 'archer', tag: 'TESS', mood: 'determined', friends: { hero: 'nod' }, text: 'You with the sword. Help us or move.' },
    { id: 'more', who: 'healer', tag: 'CELESTIA', mood: 'worried', friends: { mage: 'recoil' }, cueWord: "out", text: "They're coming out of the tunnel!" },
  ],
  BRANCH0: [
    [{ id: 'gotL', who: 'hero', mood: 'determined', text: 'I\'ve got the left one.', pre0: 0.2 }, { id: 'now', who: 'healer', tag: 'CELESTIA', mood: 'stern', text: 'Good. Now hit it!', pre: 0.1 }],
    [{ id: 'door', who: 'hero', mood: 'determined', text: 'I\'ve got the tunnel.', pre0: 0.2 }, { id: 'hold', who: 'healer', tag: 'CELESTIA', mood: 'stern', text: 'Then hold it there!', pre: 0.4 }, { id: 'run', who: 'archer', tag: 'TESS', mood: 'grin', text: 'They\'re running.', pre: 0.3 }],
  ],
  field() { return 'mine'; },
  song() { return 'event'; },
  prep2() { this.kinds = ['mage', 'duelist'].filter(k => this.here(k)); },

  // ---------------------------------------------------------------- the clock
  timing() {
    const T = this.T;
    const b = T.b0 = 1.4;                        // the first charge starts
    // the bout's beats (A's charge, C's drive and the bells, B's charge and the snap shot)
    T.aHit = b + 1.55; T.cRing = b + 3.15; T.bShot = b + 5.35;
    T.enter = b + 4.2;                         // the party starts up out of the dark
    T.arrive = T.enter + this.walkLen(MDP.heroIn, SCC.V);
    this.wait = (i, t) => {
      const id = this.LINES[i].id, E = this.E;
      if (i === 0) return Math.max(t, 1.9);
      if (id === 'moving') return Math.max(t, T.aHit + 0.6);
      if (id === 'tunnel') return Math.max(t, T.cRing + 0.9);
      if (id === 'left') return Math.max(t, T.bShot + 0.5);
      if (id === 'see') return Math.max(t, T.arrive - 2.4);
      if (id === 'three') return Math.max(t + 0.1, T.arrive - 1.0);
      if (id === 'help') { T.c2 = E[i - 1] - 1.2; return Math.max(t, T.c2 + 1.6); }
      if (id === 'more') { T.draw = E[i - 1] - 0.9; T.eyes = E[i - 1] - 0.2; return Math.max(t, T.eyes + 0.7); }
      return t;
    };
    this.times(0, 0);
    if (T.c2 == null) T.c2 = T.arrive + 2;
    T.aR = this.S_('three') + 0.9;          // A rears and comes down at the archer; she hops clear and shoots it
    T.bPaw = this.S_('help') + 0.1;          // B paws and snorts
    if (T.draw == null) T.draw = T.arrive + 3;
    // A and B drop their heads to come together; time slows; the choice
    T.set = this.E_('more') - 0.4;
    T.slow = T.set + 0.55; T.choice = T.set + 0.75; T.skip = T.arrive - 0.5; T.dangerAt = T.set;
    this.out = Infinity; this.len = Infinity;
  },
  branchPlan(go, t, end) {
    const T = this.T;
    if (go === 0) {
      T.run = t + 0.3; T.cut = T.run + this.walkLen(MDP.heroCharge, 90) - 0.05;
      T.dRun = t + 0.45; T.fx = t + 0.7; T.shot2 = t + 0.9; T.ring2 = t + 1.25;
      this.out = Math.max(end + 0.1, T.cut + 1.2); this.len = this.out + 0.7;
    } else {
      T.run = t + 0.3; T.plant = T.run + this.walkLen(MDP.heroDoor, 80);
      T.dOut = T.plant - 0.5; T.ram = T.plant + 0.65; T.cut = T.ram + 0.85; T.dBack = T.cut + 0.3;
      T.shot2 = t + 0.9; T.ring2 = T.ram + 0.5; T.flee = T.ring2 + 0.25; T.dCover = t + 0.4; T.cFlee = t + 0.5;          // (C turns tail as the duelist comes at it)
      this.out = Math.max(end + 0.2, T.dBack + 2.2); this.len = this.out + 1.0;
    }
  },

  // ---------------------------------------------------------------- where everyone is
  place(k, t) {
    const T = this.T;
    if (k === 'healer') {
      // pushed back a step when the archer hops into her
      const dx = this.num([[0, 0], [T.bShot - 0.1, 0], [T.bShot + 0.05, -4, 0.15, 'out'], [T.bShot + 0.9, 0, 0.7]], t);
      return this.at0([MDP.healer[0] + dx, MDP.healer[1]], -1);
    }
    if (k === 'archer') {
      const r = T.aR + 0.95, dx = this.num([[0, 0], [T.bShot - 0.15, 0], [T.bShot, -6, 0.2, 'out'], [T.bShot + 1.0, 0, 0.8], [r - 0.3, 0], [r - 0.05, -7, 0.25, 'out'], [r + 1.2, 0, 0.8]], t);
      return this.at0([MDP.archer[0] + dx, MDP.archer[1]], 1);
    }
    if (k === 'mage') {
      const w = this.walk(t, T.enter + 0.5, MDP.mageIn, SCC.V);
      return this.at0([w.x, w.y], 1, w);
    }
    if (k === 'duelist') {
      if (this.go === 0 && t > T.dRun) { const w = this.walk(t, T.dRun, MDP.duelCharge, 95); return this.at0([w.x, w.y], 1, w); }
      if (this.go === 1 && t > T.dCover) { const w = this.walk(t, T.dCover, MDP.duelCover, 70); return this.at0([w.x, w.y], 1, w); }
      const w = this.walk(t, T.enter + 0.25, MDP.duelIn, SCC.V);
      return this.at0([w.x, w.y], 1, w);
    }
    return null;
  },

  // ---------------------------------------------------------------- the archer
  pose(k, t, C) {
    if (k === 'archer') return this.archPose(t, C);
    if (k === 'healer') return this.healPose(t, C);
    if (k === 'mage') return this.magePose(t, C);
    if (k === 'duelist') return this.duelPose(t, C);
    return null;
  },
  archPose(t, C) {
    const T = this.T, A = ARCH_POSES, ev = this.ev;
    const READY = Object.assign({}, A.ready), a = T.aHit - 0.1, s = T.bShot;
    const K = [
      [0, READY],
      // A: an arrow from the quiver, drawn, full, loosed as it comes
      [a - 1.2, READY], [a - 0.95, A.nock, 0.25], [a - 0.6, A.draw, 0.3], [a - 0.25, A.full, 0.3], [a, A.loose, 0.05, 'out'], [a + 0.35, A.looseF, 0.3], [a + 1.0, READY, 0.5],
      // B: a hop back from it, and the snap shot down at its feet from where she lands
      [s - 0.55, READY], [s - 0.15, A.hop, 0.25, 'out'], [s + 0.05, A.drawLo, 0.18], [s + 0.17, A.fullLo, 0.1, 'in'], [s + 0.22, A.looseLo, 0.04, 'out'], [s + 0.6, A.looseLoF, 0.35], [s + 1.2, READY, 0.5],
    ];
    // A's rear: she watches it go up, hops back from the stamp, and puts one into it from low
    { const r = T.aR + 0.95; K.push([r - 0.5, READY], [r - 0.05, A.hop, 0.25, 'out'], [r + 0.25, A.drawLo, 0.25], [r + 0.42, A.fullLo, 0.15, 'in'], [r + 0.47, A.looseLo, 0.04, 'out'], [r + 0.85, A.looseLoF, 0.35], [r + 1.5, READY, 0.5]); }
    // (each choice) one more at A
    if (this.go != null) { const c = T.shot2; K.push([c - 0.55, READY], [c - 0.3, A.draw, 0.22], [c - 0.1, A.full, 0.18], [c, A.loose, 0.05, 'out'], [c + 0.35, A.looseF, 0.3], [c + 0.9, READY, 0.5]); }
    let p = Object.assign({}, this.keys(K, t));
    // "Five arrows left.": a glance down at the quiver
    p.tip += 8 * ev(t, this.S_('left') - 0.1, this.E_('left') - 0.2, 0.25, 0.35);
    // bumped into the healer: thrown off balance for a moment
    const bump = ev(t, s - 0.05, s + 0.2, 0.06, 0.25); p.lean -= 2 * bump; p.tip -= 6 * bump;
    // "You with the sword.": her head round to them over her shoulder (she keeps her aim)
    p.tip -= 4 * ev(t, this.S_('help') - 0.1, this.E_('help'), 0.25, 0.4);
    // the half draw held, the point weaving a little
    p.wa += 2 * Math.sin(t * 2.3); p.drop += this.breath(t, 4);
    return p;
  },
  // where her arrow leaves from (the bow's arrowhead on the stage)
  bowHead(t) { const C = this.place('archer', t), p = this.P.archerP || ARCH_POSES.ready, G = archRig(Object.assign({}, p, { pull: 0.6, wk: 1 })); return this.onStage(C, G.bow.head); },

  // ---------------------------------------------------------------- the healer
  healPose(t, C) {
    const T = this.T, H = HEAL_POSES, ev = this.ev, c = T.cRing;
    const READY = Object.assign({}, H.ready);
    const K = [
      [0, READY],
      // C: the staff lifted and brought down, the bells ringing out
      [c - 0.7, READY], [c - 0.2, H.tollUp, 0.4], [c, H.toll, 0.12, 'in'], [c + 0.45, H.tollF, 0.4], [c + 1.1, READY, 0.6],
      // C again: the lantern thrown open in its face
      [T.c2 + 0.3, READY], [T.c2 + 0.65, H.flareOut, 0.22, 'out'], [T.c2 + 1.2, H.flareOutF, 0.45], [T.c2 + 1.8, READY, 0.55],
    ];
    if (this.go != null) { const r = T.ring2; K.push([r - 0.6, READY], [r - 0.15, H.tollUp, 0.4], [r, H.toll, 0.12, 'in'], [r + 0.45, H.tollF, 0.4], [r + 1.1, READY, 0.6]); }
    let p = Object.assign({}, this.keys(K, t));
    // bumped from behind by the archer
    const bump = ev(t, T.bShot - 0.05, T.bShot + 0.25, 0.06, 0.3); p.lean += 2 * bump; p.tip += 5 * bump; p.pull += 0.8 * bump;
    // "Back to back.": her free hand back toward the archer; "I can hear them.": her head turned to the tunnel
    const bk = ev(t, this.S_('back') - 0.1, this.atId('back', 'Don\'t'), 0.3, 0.35); p.lHx -= 6 * bk; p.lHy += 2 * bk; p.lEx -= 3 * bk;
    p.tip -= 6 * ev(t, this.atId('tunnel', 'I can') - 0.2, this.E_('tunnel'), 0.35, 0.4);
    // the lantern swinging a little on its chain as she breathes
    p.pull += 0.25 * Math.sin(t * 2.1); p.drop += this.breath(t, 5);
    return p;
  },
  lampAt(t) { const C = this.P.healer, p = this.P.healerP; if (!C || !p) return null; return this.onStage(C, healRig(p).lamp); },

  // ---------------------------------------------------------------- the mage and the duelist (coming up behind him)
  magePose(t, C) {
    const T = this.T, M = MAGE_POSES, ev = this.ev, up = this.up;
    let p = Object.assign({}, M.idle);
    if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += 1.5 * C.on; p.tip += 2 * C.on; }
    else p.drop += this.breath(t, 3);
    // "Okay, so, there's people down there": her free hand out at them; "oh no": the book hugged tight
    const pt = ev(t, this.S_('see') + 0.1, this.atId('see', 'oh no') - 0.1, 0.35, 0.25);
    p.lEx += 4 * pt; p.lEy -= 4 * pt; p.lHx += 9 * pt; p.lHy -= 7 * pt; p.tip -= 3 * pt;
    const oh = ev(t, this.atId('see', 'oh no') - 0.1, T.set + 0.4, 0.2, 0.4);
    p.fear = 0.8 * oh; p.bx -= 3 * oh; p.by -= 2 * oh; p.br += 12 * oh; p.tip -= 4 * oh;
    // ready when he draws: the book open, the free hand up with light in it
    const rd = up(t, T.draw + 0.2, 0.45); p = poseMix(p, Object.assign({}, M.ready, { fear: 0 }), rd);
    // (0) a frost shard thrown at B
    if (this.go === 0) {
      const f = T.fx;
      p = this.keys([[0, p], [f - 0.3, M.gather, 0.25], [f, M.quick, 0.06, 'in'], [f + 0.35, M.quickF, 0.3], [f + 1.0, M.ready, 0.5]], t);
    }
    return p;
  },
  duelPose(t, C) {
    const T = this.T, D = DUEL_POSES, ev = this.ev, up = this.up, wk0 = o => Object.assign(castPose(o), { wk: 0 });
    const STAND = wk0(D.idle); STAND.lHx = -4; STAND.lHy = -14;
    let p = Object.assign({}, STAND);
    // the blade comes out as he sees them, and he is on guard
    const rd = up(t, this.S_('see') + 0.8, 0.5);
    p = poseMix(p, castPose(Object.assign({}, D.ready, { adv: 0 })), rd);
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on * (1 - rd * 0.5));
    // "She hasn't missed once.": his free hand out at the archer
    const pt = ev(t, this.S_('good') + 0.05, this.atId('good', 'on her own') - 0.05, 0.3, 0.3); p.lHx += 8 * pt; p.lHy -= 5 * pt; p.lEx += 3 * pt; p.tip -= 3 * pt;
    p.tip -= 5 * ev(t, this.atId('good', 'on her own') - 0.1, this.E_('good'), 0.2, 0.3);
    // (0) a glide in at A, low, and a thrust as he gets there
    if (this.go === 0) {
      const d0 = T.dRun, d1 = d0 + this.walkLen(MDP.duelCharge, 95);
      p = this.keys([[0, p], [d0 + 0.2, castPose(Object.assign({}, D.dash, { adv: 0 })), 0.25], [d1 - 0.25, castPose(Object.assign({}, D.thG, { adv: 0 })), 0.25], [d1 - 0.05, castPose(Object.assign({}, D.th, { adv: 0 })), 0.12, 'in'], [d1 + 0.3, castPose(Object.assign({}, D.thF, { adv: 0 })), 0.3]], t);
    }
    if (this.go === 1) p = poseMix(p, castPose(Object.assign({}, D.ready, { adv: 0 })), up(t, T.dCover + 0.5, 0.4));
    p.drop += C.on > 0.1 ? 0 : this.breath(t, 2);
    return p;
  },
  smearOf(k, t) {
    if (k !== 'duelist' || this.go !== 0) return null;
    const T = this.T, d1 = T.dRun + this.walkLen(MDP.duelCharge, 95), a = d1 - 0.12, L = d1 - 0.05;
    return t >= a && t < L + 0.12 ? { from: castPose(DUEL_POSES.thG), tail: easeOut(clamp((t - L) / 0.12, 0, 1)), seed: 7, tones: DUEL_SMEAR } : null;
  },

  // ---------------------------------------------------------------- the hero
  heroAt(t) {
    const T = this.T, ev = this.ev, up = this.up;
    let w = this.walk(t, T.enter, MDP.heroIn, SCC.V), ang = 0;
    if (this.go === 0 && t > T.run) w = this.walk(t, T.run, MDP.heroCharge, 90);
    if (this.go === 1 && t > T.run) w = t < T.ram ? this.walk(t, T.run, MDP.heroDoor, 80) : this.walk(t, T.ram, MDP.heroShove, 40);
    const S = this.heroStride(w.gone, w.on), draw = T.draw;
    const walkP = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); walkP.hRf += 2 * w.on * sw; walkP.hLf -= 2 * w.on * sw;
    // "Three of them.": his near hand up at them, counting
    const pt = ev(t, this.S_('three') - 0.15, this.E_('three') - 0.1, 0.35, 0.4);
    if (pt > 0) Object.assign(walkP, poseMix(walkP, this.flat(S.st, { f: 26, s: 4, u: 100 }, this.SIDE_L, 0.02), pt));
    // the sword drawn: across to the hilt at his hip, out along the scabbard, round onto guard
    const HILT = this.flat(GC.stn(12, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    const GUARD = GCH.poses.idle;
    let p = this.keys([[0, walkP], [draw - 0.35, walkP], [draw, HILT, 0.35], [draw + 0.42, Object.assign({}, GUARD), 0.42, 'out']], t);
    p = Object.assign({}, p);
    if (t > draw + 0.42) {
      const g = Object.assign({}, GUARD);
      if (w.on > 0.01) { const r = this.flat(S.st, { f: GUARD.hRf, s: GUARD.hRs, u: GUARD.hRu }, { f: GUARD.hLf, s: GUARD.hLs, u: GUARD.hLu }, 0.16, { bYaw: GUARD.bYaw, bPitch: GUARD.bPitch, twist: GUARD.twist, crouch: 4 }); p = poseMix(g, r, w.on); }
      p.hRu += 1.2 * Math.sin(t * 3.1); p.bPitch += 0.06 * Math.sin(t * 2.3);
    }
    // (0) the cut into C as he gets to it
    if (this.go === 0) {
      const c = T.cut;
      p = poseMix(p, Object.assign({}, GCH.poses.gatherA), ev(t, c - 0.4, c - 0.04, 0.3, 0.05));
      p = poseMix(p, Object.assign({}, GCH.poses.cutA), ev(t, c - 0.04, c + 0.4, 0.05, 0.3));
      p = poseMix(p, Object.assign({}, GCH.poses.followA), ev(t, c + 0.35, c + 1.2, 0.2, 0.5) * 0.7);
    }
    // (1) the guard as D comes, shoved back on it, and the cut that sends it back in
    if (this.go === 1) {
      const r = T.ram, c = T.cut;
      p = poseMix(p, Object.assign({}, GCH.poses.guard), ev(t, r - 0.45, c - 0.4, 0.3, 0.2));
      p = poseMix(p, Object.assign({}, GCH.poses.hurt), ev(t, r, r + 0.35, 0.05, 0.3) * 0.7);
      p = poseMix(p, Object.assign({}, GCH.poses.gatherA), ev(t, c - 0.4, c - 0.04, 0.2, 0.05));
      p = poseMix(p, Object.assign({}, GCH.poses.cutA), ev(t, c - 0.04, c + 0.4, 0.05, 0.3));
      p = poseMix(p, Object.assign({}, GCH.poses.followA), ev(t, c + 0.35, c + 1.5, 0.2, 0.6) * 0.7);
      // (round to face D as it comes out of the tunnel on his right)
    }
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    return { x: w.x, y: w.y, ang, p, sheathed: t < draw };
  },

  // ---------------------------------------------------------------- the Tuskers
  tuskState(id, t) {
    const T = this.T, Q = n => this.tk(n), H = this.tkHurt(), ev = this.ev, up = this.up;
    const pace = (x0, ph) => x0 + 5 * Math.sin(t * 0.55 + ph);          // (shifting about, never quite still)
    if (id === 'A') {
      const a = T.aHit, [hx, y] = MDP.tA;
      const K = [[0, Q('idle')], [a - 1.45, Q('idle')], [a - 1.2, Q('paw'), 0.3], [a - 0.95, Q('pawDown'), 0.25], [a - 0.6, Q('set'), 0.35], [a - 0.42, Q('spring'), 0.18, 'out'], [a - 0.25, Q('charge0'), 0.17], [a - 0.05, Q('charge1'), 0.2], [a + 0.05, H, 0.08, 'out'], [a + 0.45, Q('skid'), 0.35], [a + 1.4, Q('idle'), 0.8]];
      const X = [[0, hx], [a - 0.42, hx], [a, 454, 0.42, 'in'], [a + 0.3, 470, 0.3, 'out'], [a + 1.6, hx, 1.2]];
      // the rear: sunk back, up on its hind legs with the blue flash, pawing, and down with its whole weight at her
      { const r = T.aR; K.push([r - 0.1, Q('idle')], [r + 0.25, Q('rearSink'), 0.3], [r + 0.55, Q('rearUp'), 0.3, 'out'], [r + 0.7, Q('rearFlash'), 0.15], [r + 0.8, Q('rearHigh'), 0.12], [r + 0.95, Q('stamp'), 0.12, 'in'], [r + 1.25, Q('stampF'), 0.25], [r + 1.42, H, 0.08, 'out'], [r + 1.9, Q('back1'), 0.4], [r + 2.8, Q('idle'), 0.8]);
        X.push([r + 0.55, hx], [r + 0.95, 470, 0.35, 'in'], [r + 1.42, 470], [r + 1.7, 480, 0.28, 'out'], [r + 3.0, hx, 1.3]); }
      let idle = (1 - ev(t, a - 1.5, a + 1.3, 0.2, 0.6)) * (1 - ev(t, T.aR - 0.15, T.aR + 2.9, 0.2, 0.6));
      // the set: head down with B, about to come (the danger)
      K.push([T.set - 0.5, Q('idle')], [T.set, Q('set'), 0.45]);
      idle *= 1 - up(t, T.set - 0.5, 0.4);
      if (this.go === 0) K.push([T.shot2 + 0.12, H, 0.08, 'out'], [T.shot2 + 0.5, Q('skid'), 0.35]);
      if (this.go === 1) { K.push([T.shot2 + 0.12, H, 0.08, 'out'], [T.flee, Q('turn'), 0.4], [T.flee + 0.45, Q('trotHome'), 0.3]); X.push([T.flee + 0.3, hx + 4, 0.3], [T.flee + 2.6, 720, 2.3, 'in']); }
      const x = this.num(X, t);
      return { x: pace(x, 0) * idle + x * (1 - idle), y, p: this.keys(K, t), idle, gait: (hx - x) / 15 };
    }
    if (id === 'B') {
      const s = T.bShot, [hx, hy] = MDP.tB;
      const K = [[0, Q('idle')], [s - 1.6, Q('idle')], [s - 1.2, Q('trot1'), 0.4], [s - 0.75, Q('set'), 0.4], [s - 0.55, Q('spring'), 0.18, 'out'], [s - 0.35, Q('charge0'), 0.2], [s + 0.1, Q('charge1'), 0.4], [s + 0.3, Q('skid'), 0.15, 'out'], [s + 0.7, Q('skid'), 0.3], [s + 1.6, Q('idle'), 0.8]];
      const X = [[0, hx], [s - 1.6, hx], [s - 0.75, 524, 0.85], [s - 0.55, 524], [s + 0.22, 462, 0.77, 'in'], [s + 0.55, 452, 0.33, 'out'], [s + 2.2, 516, 1.5]];
      const Y = [[0, hy], [s - 1.6, hy], [s - 0.75, 226, 0.85], [s + 2.2, 224, 0.6]];
      { const w = T.bPaw; K.push([w, Q('idle')], [w + 0.3, Q('paw'), 0.3], [w + 0.6, Q('pawDown'), 0.25], [w + 0.9, Q('paw'), 0.25], [w + 1.2, Q('pawDown'), 0.25], [w + 2.0, Q('idle'), 0.6]); }
      let idle = (1 - ev(t, s - 1.7, s + 1.5, 0.2, 0.6)) * (1 - ev(t, T.bPaw, T.bPaw + 2.0, 0.2, 0.5));
      K.push([T.set - 0.4, Q('idle')], [T.set + 0.1, Q('set'), 0.45]);
      idle *= 1 - up(t, T.set - 0.4, 0.4);
      if (this.go === 1) { K.push([T.flee + 0.1, Q('turn'), 0.4], [T.flee + 0.55, Q('trotHome'), 0.3]); X.push([T.flee + 0.4, 520, 0.3], [T.flee + 2.7, 720, 2.3, 'in']); }
      if (this.go === 0) K.push([T.fx + 0.2, H, 0.08, 'out'], [T.fx + 0.6, Q('skid'), 0.35]);
      const x = this.num(X, t), y = this.num(Y, t);
      return { x: pace(x, 2) * idle + x * (1 - idle), y, p: this.keys(K, t), idle, gait: (hx - x) / 15 + Math.abs(y - hy) / 30 };
    }
    if (id === 'C') {
      // faces right (at the healer): drawn mirrored
      const c = T.cRing, c2 = T.c2, [hx, y0] = MDP.tC; let y = y0, Yc = null;
      const K = [[0, Q('idle')], [c - 1.0, Q('idle')], [c - 0.75, Q('lower'), 0.3], [c - 0.45, Q('scrape'), 0.3], [c - 0.2, Q('gather'), 0.25], [c, Q('drive'), 0.2, 'in'], [c + 0.1, H, 0.1, 'out'], [c + 0.5, Q('back1'), 0.4], [c + 1.6, Q('idle'), 0.8],
        [c2 + 0.1, Q('idle')], [c2 + 0.35, Q('gather'), 0.3], [c2 + 0.62, Q('drive'), 0.22, 'in'], [c2 + 0.72, H, 0.1, 'out'], [c2 + 1.2, Q('back1'), 0.45], [c2 + 2.2, Q('idle'), 0.8]];
      const X = [[0, hx], [c - 0.2, hx - 4], [c, 368, 0.2, 'in'], [c + 0.3, 350, 0.3, 'out'], [c + 1.8, hx, 1.3], [c2 + 0.35, hx - 4, 0.3], [c2 + 0.62, 366, 0.27, 'in'], [c2 + 0.95, 344, 0.33, 'out'], [c2 + 2.4, hx, 1.3]];
      let idle = (1 - ev(t, c - 1.05, c + 1.6, 0.2, 0.6)) * (1 - ev(t, c2 + 0.05, c2 + 2.2, 0.2, 0.6));
      // (shaking its head after the bells)
      const shake = ev(t, c + 0.5, c + 1.4, 0.15, 0.3) * Math.sin((t - c) * 22);
      if (this.go === 0) { K.push([T.cut - 0.3, Q('lower'), 0.3], [T.cut + 0.06, H, 0.08, 'out'], [T.cut + 0.5, Q('back1'), 0.4]); X.push([T.cut, hx, 0.3], [T.cut + 0.4, hx + 14, 0.4, 'out']); }
      if (this.go === 1) { const f = T.cFlee; K.push([f, Q('turn'), 0.4], [f + 0.45, Q('trotHome'), 0.3]); X.push([f + 0.3, hx - 4, 0.3], [f + 2.6, -100, 2.3, 'in']); Yc = [[0, y], [f + 0.4, y], [f + 2.6, 296, 2.2, 'in']]; }
      const x = this.num(X, t), p = Object.assign({}, this.keys(K, t)); p.hyaw = (p.hyaw || 0) + 24 * shake;
      if (Yc) y = this.num(Yc, t);
      return { x: pace(x, 4) * idle + x * (1 - idle), y, p, idle, flip: true, gait: (x - hx) / 15 };
    }
    if (id === 'D') {
      // the fourth, in the tunnel: only its eyes (drawn in drawFx) until (1) it comes out at him
      if (this.go !== 1 || t < T.dOut) return null;
      const [x0, y0] = MDP.tD, r = T.ram, c = T.cut;
      const X = [[0, x0], [T.dOut, x0], [r, 310, r - T.dOut, 'in'], [r + 0.3, 302, 0.3, 'out'], [c + 0.06, 300], [c + 0.4, 318, 0.34, 'out'], [c + 2.2, 344, 1.6, 'in']];
      const Y = [[0, y0], [T.dOut, y0], [r, 212, r - T.dOut, 'in'], [c + 0.4, 210], [c + 2.2, 194, 1.6, 'in']];
      const K = [[0, Q('charge1')], [r - 0.05, Q('charge1')], [r + 0.05, Q('ram'), 0.1, 'in'], [r + 0.35, Q('ramF'), 0.3, 'out'], [c - 0.2, Q('lower'), 0.3], [c + 0.06, H, 0.08, 'out'], [c + 0.5, Q('back1'), 0.4]];
      const x = this.num(X, t), y = this.num(Y, t);
      // (out of the dark: lit up as it comes; back into it the same way)
      const a = smooth((t - T.dOut) / 0.35) * (1 - smooth((t - c - 1.0) / 1.0));
      return { x, y, p: this.keys(K, t), idle: 0, a, gait: (x0 - x) / 15 + (y - y0) / 15 };
    }
    return null;
  },

  actors(t) {
    const A = [];
    A.push({ k: 'hero', at: null, st: this.heroSprite(t), a: 1 }); A[0].at = this.P.hero;
    for (const k of ['healer', 'archer'].concat(this.kinds)) A.push(this.castSprite(k, t));
    for (const id of ['A', 'B', 'C', 'D']) A.push(this.tuskDraw(id, this.tuskState(id, t), t));
    return A;
  },

  // ---------------------------------------------------------------- arrows, bells, frost, the eyes in the tunnel
  shots() {
    const T = this.T, A = MDP.tA, out = [];
    out.push({ t0: T.aHit - 0.12, fly: 0.12, to: { x: 452 - 18, y: A[1] - 26 } });
    out.push({ t0: T.bShot + 0.22, fly: 0.08, to: { x: 446, y: 230 }, floor: true });
    out.push({ t0: T.aR + 0.95 + 0.47, fly: 0.07, to: { x: 470 - 20, y: A[1] - 18 } });
    if (this.go != null) out.push({ t0: T.shot2, fly: 0.12, to: { x: (this.go === 0 ? 470 : 492) - 18, y: A[1] - 26 } });
    return out;
  },
  rings() { const T = this.T, r = [T.cRing]; if (this.go != null) r.push(T.ring2); return r; },
  drawFx(q, t) {
    for (const s of this.shots()) { const P0 = this.bowAtShot(s); this.arrowDraw(q, P0, s.to, s.t0, s.fly, t); if (s.floor) this.arrowStuck(q, s.to.x, s.to.y, s.t0 + s.fly, t, -1); }
    const H = this.P.healer;
    if (H) for (const r of this.rings()) { const L = this.lampAt(r) || { x: H.x - 12, y: H.y - 30 }; this.bellDraw(q, L.x, L.y, H.y + 1, r, t, 1); }
    // the eyes in the tunnel: two amber points low in the dark, a blink, coming closer
    const T = this.T, e = this.up(t, T.eyes, 0.4) * (this.go === 1 ? 1 - this.up(t, T.dOut, 0.2) : 1);
    if (e > 0.05) {
      const bl = Math.floor((t - T.eyes) * 10) % 23 === 0, k = this.go === 0 ? this.up(t, T.b, 1) : 0, x = 324 - 4 * k, y = 182 + 6 * k;
      const eye = (ex, ey, a) => { q.globalAlpha = a; q.fillStyle = '#5a1c10'; q.fillRect(ex - 1, ey, 4, 1); q.fillRect(ex + 5, ey, 4, 1); q.fillStyle = '#ffa83a'; q.fillRect(ex, ey, 2, 1); q.fillRect(ex + 6, ey, 2, 1); q.fillStyle = '#ffe8a0'; q.fillRect(ex, ey, 1, 1); q.fillRect(ex + 6, ey, 1, 1); };
      if (!bl) eye(x, y, e);
      eye(338, 170, e * 0.6 * this.up(t, T.eyes + 0.5, 0.5));          // (and another further back)
      q.globalAlpha = 1;
    }
    // (0) the mage's frost shard at B
    if (this.go === 0 && this.P.mage) {
      const u = (t - T.fx) / 0.16;
      if (u >= 0 && u <= 1) { const C = this.P.mage, P0 = { x: C.x + 14, y: C.y - 22 }, P1 = { x: 470, y: 200 }, x = lerp(P0.x, P1.x, u), y = lerp(P0.y, P1.y, u), an = Math.atan2(P1.y - P0.y, P1.x - P0.x); mfxCrystal(q, x - Math.cos(an) * 12, y - Math.sin(an) * 12, an, 14, 5, 3); }
    }
  },
  bowAtShot(s) { const k = 'bow' + s.t0; if (!this.mem[k]) { const C = this.place('archer', s.t0); this.mem[k] = { x: C.x + 13, y: C.y - 21 }; } return this.mem[k]; },
  glows(t) {
    const out = [], H = this.P.healer, p = this.P.healerP, L = this.lampAt(t);
    if (L && p) out.push({ x: L.x, y: L.y, r: 12 + 10 * p.glow, col: [255, 200, 110], a: 0.3 + 0.35 * p.glow });
    { const T = this.T, e = this.up(t, T.eyes, 0.4) * (this.go === 1 ? 1 - this.up(t, T.dOut, 0.2) : 1); if (e > 0.05) out.push({ x: 328, y: 182, r: 14, col: [255, 140, 50], a: 0.3 * e }); }
    for (const r of this.rings()) { const u = (t - r) / 0.7; if (u >= 0 && u < 1 && H) out.push({ x: H.x - 8, y: H.y - 20, r: 30 + 60 * u, col: [255, 210, 120], a: 0.4 * (1 - u) }); }
    return out;
  },
  lights(t) {
    const L = this.lampAt(t), p = this.P.healerP, out = [];
    if (L && p) out.push({ x: L.x, y: L.y, r: 70 + 40 * p.glow, col: [255, 190, 110], a: 0.35 + 0.3 * p.glow });
    return out;
  },
  focusAt() { return 460; },

  camera(t) {
    const T = this.T, K = [
      [0, { x: 420, y: 206, z: 2.5 }],
      [T.cRing - 0.6, { x: 412, y: 208, z: 2.4 }],
      [T.enter + 1.0, { x: 400, y: 212, z: 2.2 }],
      // (from here on wide enough that Sophie and Simon stand clear of the face on the left)
      [T.arrive - 2.0, { x: 270, y: 202, z: 1.24 }],
      [this.S_('help') - 0.3, { x: 266, y: 202, z: 1.25 }],
      [T.eyes + 0.6, { x: 268, y: 200, z: 1.27 }],
    ].filter(k => isFinite(k[0])).sort((a, b) => a[0] - b[0]);
    if (this.go === 0) K.push([T.b + 0.3, { x: 268, y: 200, z: 1.27 }], [T.cut + 0.2, { x: 296, y: 205, z: 1.45 }]);
    if (this.go === 1) K.push([T.b + 0.3, { x: 268, y: 200, z: 1.27 }], [T.ram, { x: 290, y: 204, z: 1.75 }], [T.dBack + 1.5, { x: 330, y: 210, z: 1.7 }]);
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },

  sounds(t) {
    const T = this.T, A = MDP.tA, a = T.aHit, s = T.bShot, c = T.cRing, sp = (x, y, t0, n, tones) => Fx.sparks({ x, y, t0, n, tones: tones || ['#ffffff', '#ffd8a0', '#c8803a'] });
    const H = () => this.P.healer || { x: MDP.healer[0], y: MDP.healer[1] };
    this.cue('aHoof1', a - 1.1, 'hoof'); this.cue('aHoof2', a - 0.85, 'hoof', () => Fx.dust({ x: A[0] - 10, y: A[1], dir: 1, n: 4, t0: a - 0.85 }));
    this.cue('aSpring', a - 0.42, 'tkScrape', () => Fx.dust({ x: A[0] + 14, y: A[1], dir: 1, n: 6, t0: a - 0.42 }));
    this.cue('aNock', a - 0.95, 'uiMove');
    this.cue('aLoose', a - 0.12, 'twang');
    this.cue('aHit', a, 'hitGood', () => sp(454 - 18, A[1] - 26, a, 7));
    this.cue('aSnort', a + 0.5, 'tSnort');
    this.cue('cScrape', c - 0.45, 'tkScrape', () => Fx.dust({ x: MDP.tC[0] - 8, y: MDP.tC[1], dir: -1, n: 5, t0: c - 0.45 }));
    this.cue('cBell', c, 'bell', () => { Sfx.play('bellHit', 0.05, 2); Fx.dust({ x: H().x - 10, y: H().y, dir: -1, n: 4, t0: c }); });
    this.cue('cHit', c + 0.1, 'thud', () => sp(372, MDP.tC[1] - 24, c + 0.1, 6, SCC_GOLD.slice(2)));
    this.cue('bTrot', s - 1.2, 'hoof'); this.cue('bSpring', s - 0.55, 'tkScrape', () => Fx.dust({ x: 524 + 14, y: 226, dir: 1, n: 6, t0: s - 0.55 }));
    this.cue('bHop', s - 0.15, 'step');
    this.cue('bShot', s + 0.22, 'twang');
    this.cue('bFloor', s + 0.3, 'ting', () => Fx.dust({ x: 446, y: 230, dir: 1, n: 5, t0: s + 0.3 }));
    this.cue('bSkid', s + 0.3, 'tkScrape', () => Fx.dust({ x: 462, y: 226, dir: 1, n: 7, t0: s + 0.3 }));
    this.cue('steps', T.enter + 0.2, 'step');
    { const r = T.aR; this.cue('rSnort', r + 0.2, 'tSnort'); this.cue('rFlash', r + 0.7, 'flare'); this.cue('rStamp', r + 0.95, 'thud', () => { Fx.dust({ x: 450, y: A[1], dir: -1, n: 8, t0: r + 0.95 }); Fx.dust({ x: 476, y: A[1], dir: 1, n: 6, t0: r + 0.95 }); });
      this.cue('rHop', r + 0.9, 'step'); this.cue('rShot', r + 1.42, 'twang'); this.cue('rHit', r + 1.49, 'hitGood', () => sp(450, A[1] - 18, r + 1.49, 6)); }
    this.cue('bPaw1', T.bPaw + 0.6, 'hoof'); this.cue('bPaw2', T.bPaw + 1.2, 'hoof'); this.cue('bSn', T.bPaw + 1.4, 'tSnort');
    this.cue('c2Snort', T.c2 + 0.1, 'tSnort');
    this.cue('c2Flash', T.c2 + 0.62, 'flare', () => sp(372, MDP.tC[1] - 24, T.c2 + 0.62, 6, SCC_GOLD.slice(2)));
    this.cue('draw', T.draw, 'ting'); this.cue('drawW', T.draw + 0.1, 'whoosh');
    this.cue('eyes', T.eyes + 0.1, 'tSnort');
    this.cue('set', T.set, 'tkScrape', () => { Fx.dust({ x: A[0] + 12, y: A[1], dir: 1, n: 5, t0: T.set }); });
    if (this.go === 0) {
      this.cue('run', T.run, 'dash');
      this.cue('frost', T.fx + 0.16, 'frost', () => sp(470, 200, T.fx + 0.16, 7, ['#ffffff', '#a8f4ee', '#3cb8c0']));
      this.cue('shot2', T.shot2, 'twang'); this.cue('hit2', T.shot2 + 0.12, 'hitGood', () => sp(470 - 18, A[1] - 26, T.shot2 + 0.12, 6));
      this.cue('ring2', T.ring2, 'bell');
      this.cue('cut', T.cut, 'hitClean', () => { Fx.slash({ x: 300, y: MDP.tC[1] - 22, t0: T.cut, dir: 1, tones: ['#ffffff', '#ffd27a', '#ff7a2e'] }); sp(304, MDP.tC[1] - 22, T.cut, 8, ['#ffffff', '#ffd27a', '#ff7a2e']); });
      const d1 = T.dRun + this.walkLen(MDP.duelCharge, 95); this.cue('thrust', d1 - 0.05, 'ting', () => sp(470, A[1] - 24, d1 - 0.05, 5, DUEL_SMEAR.slice(0, 3)));
    }
    if (this.go === 1) {
      this.cue('run', T.run, 'dash');
      this.cue('dOut', T.dOut, 'tSnort'); this.cue('dHoof', T.dOut + 0.2, 'hoof');
      this.cue('ram', T.ram, 'guardClean', () => { sp(296, 192, T.ram, 8); Fx.dust({ x: 280, y: 214, dir: -1, n: 7, t0: T.ram }); });
      this.cue('ramHurt', T.ram + 0.05, 'hurt');
      this.cue('cut', T.cut, 'hitClean', () => { Fx.slash({ x: 302, y: 190, t0: T.cut, dir: 1, tones: ['#ffffff', '#ffd27a', '#ff7a2e'] }); sp(304, 190, T.cut, 8, ['#ffffff', '#ffd27a', '#ff7a2e']); });
      this.cue('shot2', T.shot2, 'twang'); this.cue('hit2', T.shot2 + 0.12, 'hitGood', () => sp(492 - 18, A[1] - 26, T.shot2 + 0.12, 6));
      this.cue('ring2', T.ring2, 'bell');
      this.cue('cFlee', T.cFlee + 0.2, 'tSnort'); this.cue('flee', T.flee + 0.3, 'hoof'); this.cue('flee2', T.flee + 0.6, 'hoof');
    }
    if (this.go != null) this.cue('fade', this.out, 'whoosh');
  },
});

// Their first rest is optional. Even if the player misses it, the two
// women agree to guide them through the mine. The climb comes up at camp.
const MineAfter = Object.assign(Object.create(SceneC), {
  EXTRA: ['archer', 'healer'],
  field() { return 'mine'; },
  song() { return 'event'; },
  prep2() { this.kinds = ['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k)); },
  timing() {
    const T = this.T;
    this.wait = (i, t) => i ? t : 1.85;
    this.times(0, 0);
    T.step = this.S_('move') - 0.3;
    T.pick = T.step + 1.22;
    T.turn = this.S_('heard') - 0.48;
    T.lead = this.atId('lead', 'through') + 0.3;
    T.call = this.S_('call');
    T.wait = this.S_('answer') + 0.32;
    this.out = this.E_('answer') + 1.35;
    this.len = this.out + 1;
  },
  place(k, t) {
    const T = this.T;
    if (k === 'duelist') return this.at0([239, 228], 1);
    if (k === 'mage') return this.at0([208, 254], 1);
    if (k === 'healer') {
      const w = t < T.wait ? this.walk(t, 0.32, [[392, 228], [356, 235]], 25) :
        this.walk(t, T.wait, [[356, 235], [375, 242]], 19);
      return this.at0([w.x, w.y], t < T.lead + 1.28 ? -1 : 1, w);
    }
    const w = t < T.lead ? this.walk(t, 0.06, [[370, 250], [321, 250]], 29) :
      this.walk(t, T.lead, [[321, 250], [356, 264], [399, 255]], 32);
    return this.at0([w.x, w.y], t < T.turn || t > T.call + 0.25 ? -1 : 1, w);
  },
  pose(k, t, C) {
    const T = this.T, ev = this.ev;
    const p = { ...ART[k].poses.idle };
    p.drop += this.breath(t, k.length);
    if (k === 'duelist') { p.wk = 0; p.wa = 83; p.rHy -= 5; }
    if (k === 'mage') p.tip += 7 * ev(t, this.S_('without'), this.E_('sorry'), 0.48, 0.63);
    else this.castWalk(p, C.gone, C.on);
    if (k === 'archer') {
      if (!this.held) {
        const dip = ev(t, T.pick - 0.65, T.pick + 0.05, 0.55, 0.6);
        p.tip += 18 * dip; p.drop += 9 * dip; p.lean += 5 * dip; p.wa -= 32 * dip;
        this.reach(p, 'r', dip, C, 306, 252);
      }
      p.tip += 12 * ev(t, this.S_('without') + 0.24, this.E_('sorry'), 0.56, 0.65);
      p.drop += 1.7 * ev(t, T.call + 0.05, T.call + 0.25, 0.19, 0.32);
    }
    if (k === 'healer') {
      const check = ev(t, this.S_('why') - 0.26, this.E_('without'), 0.48, 0.64);
      p.lean += 3 * check; p.tip -= 6 * check;
      p.pull += 0.26 * Math.sin(2 * t);
      p.tip += 5 * ev(t, T.wait, T.wait + 0.36, 0.26, 0.34);
    }
    return p;
  },
  heroAt(t) {
    const w = this.held ? this.at0([280, 249], 1) : this.walk(t, this.T.step, [[295, 249], [280, 249]], 18);
    const S = this.heroStride(w.gone, w.on);
    const p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.05);
    p.stt += 0.3 * Math.sin(1.9 * t);
    if (this.held) {
      const ache = this.ev(t, this.S_('move') - 0.35, this.E_('move') + 0.28, 0.24, 0.9);
      p.hLs += 13 * ache; p.hLu += 17 * ache; p.leanF += 0.26 * ache;
      p.stt -= 1.4 * ache;
    } else p.leanF += 0.15 * this.ev(t, this.S_('arrow'), this.T.pick + 0.42, 0.36, 0.5);
    return { x: w.x, y: w.y, ang: 0, p, sheathed: true };
  },
  actors(t) {
    const st = this.heroSprite(t);
    return [{ k: 'hero', at: this.P.hero, st, a: 1 }, ...this.kinds.map(k => this.castSprite(k, t))];
  },
  // her arrow: on the ground till her hand is on it (its tail under his boot, its point out in front of her), then in her hand
  drawFloor(q, t) { if (t < this.T.pick) this.arrow(q, t); },
  drawFx(q, t) { if (t >= this.T.pick) this.arrow(q, t); },
  arrow(q, t) {
    const age = t - this.T.pick;
    if (this.held || age > 0.72) return;
    const hand = age < 0 ? { x: 306, y: 252 } : this.onStage(this.P.archer, archRig(this.P.archerP).hand);
    q.save(); q.translate(Math.round(hand.x), Math.round(hand.y));
    q.rotate(lerp(0.32, 1.26, this.up(age, 0.02, 0.58)));
    q.globalAlpha = 1 - this.up(age, 0.47, 0.24);
    q.fillStyle = '#ba8152'; q.fillRect(-10, 0, 18, 1);
    q.fillStyle = '#d2e0f5'; q.fillRect(-11, -1, 3, 2); q.fillRect(5, -1, 4, 2);
    q.restore();
  },
  camera(t) {
    return SceneB.camTrack.call(this, [
      [0, { x: 302, y: 219, z: 1.83 }],
      [this.S_('move'), { x: 316, y: 225, z: 2.48 }],
      [this.S_('name'), { x: 306, y: 215, z: 2.14 }],
      [this.S_('heard'), { x: 323, y: 216, z: 2.42 }],
      [this.E_('sorry'), { x: 334, y: 216, z: 2.56 }],
      [this.S_('abbey') + 0.24, { x: 280, y: 217, z: 1.82 }],
      [this.T.lead, { x: 285, y: 217, z: 1.86 }],
      [this.T.call, { x: 345, y: 225, z: 2.16 }],
      [this.out, { x: 368, y: 225, z: 2.3 }],
    ], t);
  },
  sounds() {
    this.cue('near', 0.4, 'step'); this.cue('lead', this.T.lead, 'step'); this.cue('join', this.T.wait, 'step');
  },
});
for (const held of [false, true]) {
  const id = held ? 'pairHeld' : 'pairClear';
  const lines = (held ? [
    { id: 'hit', who: 'healer', mood: 'worried', text: 'That was a nasty hit. Can you take a deep breath?' },
    { id: 'try', who: 'hero', mood: 'neutral', text: 'Yeah.' },
    { id: 'deep', who: 'healer', mood: 'stern', text: 'All the way in.' },
    { id: 'move', who: 'hero', mood: 'hurt', text: '...Ow.', friends: { healer: 'lean', archer: 'look' } },
    { id: 'saved', who: 'archer', mood: 'worried', text: 'That one was coming straight for my back.' },
  ] : [
    { id: 'stop', who: 'archer', mood: 'worried', text: 'Wait! Mind your feet.', friends: { hero: 'look' } },
    { id: 'more', who: 'hero', mood: 'worried', text: 'What is it?' },
    { id: 'arrow', who: 'archer', mood: 'neutral', text: "My arrow. You're standing on it.", friends: { hero: 'bow' }, cueWord: 'arrow' },
    { id: 'move', who: 'hero', mood: 'embarrassed', text: 'Oh. Sorry.' },
  ]).concat([
    { id: 'name', who: 'archer', mood: 'neutral', text: "Hey, what's your name?", pre: 0.36 },
    { id: 'mine', who: 'hero', mood: 'neutral', text: '{hero}.' },
    { id: 'thanks', who: 'archer', mood: 'grin', text: 'Thanks for coming down here, {hero}.', friends: { hero: 'nod' } },
    { id: 'us', who: 'healer', mood: 'smile', text: "I'm Celestia, and this is..." },
    { id: 'tess', who: 'hero', mood: 'half', text: 'Tess, right? I could hear you calling her halfway up the path.' },
    { id: 'far', who: 'healer', mood: 'surprised', text: 'From that far away?' },
    { id: 'heard', who: 'archer', mood: 'neutral', text: 'I heard you too.', pre: 0.54, friends: { healer: 'look' } },
    { id: 'why', who: 'healer', mood: 'worried', text: "Then why didn't you answer?" },
    { id: 'home', who: 'archer', mood: 'worried', text: "I thought if you couldn't find me you'd go home." },
    { id: 'without', who: 'healer', mood: 'sad', text: 'Without you?', hold: 0.65 },
    { id: 'sorry', who: 'archer', mood: 'sad', text: '...Sorry.' },
    { id: 'abbey', who: 'mage', alt: ['hero'], mood: 'neutral', text: "We're going up to the Abbey. Do you two want to come?", pre: 0.76 },
    { id: 'lead', who: 'archer', mood: 'neutral', text: "Yeah. I'll show you the way through." },
    { id: 'call', who: 'healer', mood: 'worried', text: 'Tess?', pre: 0.92 },
    { id: 'answer', who: 'archer', mood: 'neutral', text: 'Right here.', friends: { healer: 'soft' }, hold: 0.42 },
  ]);
  ANIM_SCENES[id] = Object.assign(Object.create(MineAfter), { held, LINES0: lines });
  if (typeof CUTSCENES !== 'undefined') {
    CUTSCENES[id] = [{ pic: 'mine-door', field: 'mine', lines }];
    CUTSCENES[id].partyOnly = true;
  }
  if (typeof Music !== 'undefined' && Music.SCENES) Music.SCENES[id] = 'event';
}

// ================================================================= THE EMBER'S VOICE
// js/ember.js picks the line (and whether he answers) and plays CUTSCENES.ember; this plays in its place.
//   after a fall (Ember.kind 'fall'): the field where he lost, gone dark. He is down on his knees, holding himself up on
//     the sword, breathing hard. The ember in its guard wakes: brighter, fire running up the blade. The voice says its
//     line (no name, no face: warm words under the blade); if he answers, his head comes up for it. Then fire stands up
//     from the ground round him, he is lost in it, and it draws together into a ball and goes up into the sky with a
//     long tail: what js/homefall.js shows coming down onto the street at home. The glow on the ground goes out.
//   at a run's start (Ember.kind 'start'): the act's road. He stands with the sword at his hip; its light flickers
//     through the scabbard and the voice says its line. He looks down at it, his hand goes to the hilt and rests there a
//     moment; then he lets go and walks on up the road.
const EMP = { fall: [306, 246], start: [252, 250], go: [[252, 250], [360, 254], [520, 258], [700, 262]] };
const EmberScene = Object.assign(Object.create(SceneC), {
  prep(s) {
    this.kind = (typeof Ember !== 'undefined' && Ember.kind) || 'fall';
    const P = (typeof CUTSCENES !== 'undefined' && CUTSCENES.ember && CUTSCENES.ember[0]) || { lines: [{ voice: 'ember', text: 'Up.' }] };
    this.SCRIPT = P.lines.map((l, i) => (l.voice ? Object.assign({ id: 'voice', cps: 18, hold: 0.6 }, l) : Object.assign({ id: 'reply' }, l)));
    this.fid = this.kind === 'fall' ? (typeof Stage !== 'undefined' && Stage.field) || 'cliff' : (typeof actField === 'function' && s ? actField(s, 'fight') : 'cliff');
    this.BRANCH = null;
  },
  field() { return this.fid; },
  song() { return null; },
  timing() {
    const T = this.T;
    if (this.kind === 'fall') {
      T.wake = 1.3;
      this.wait = (i, t) => (i === 0 ? Math.max(t, 2.6) : t + 0.35);
      this.times(0, 0);
      T.lift = this.S_('reply') - 0.5;
      T.rise = this.E[this.E.length - 1] + 0.2;          // the fire stands up round him
      T.up = T.rise + 1.25;                               // and goes up into the sky
      this.out = T.up + 1.7; this.len = this.out + 1.1;
    } else {
      T.wake = 1.0;
      this.wait = (i, t) => (i === 0 ? Math.max(t, 2.2) : t + 0.3);
      this.times(0, 0);
      T.look = this.S_('voice') + 0.4; T.hilt = T.look + 0.5; T.go = this.E[this.E.length - 1] + 0.3;
      this.out = T.go + 3.0; this.len = this.out + 1.0;
    }
  },
  // ---- him
  heroAt(t) {
    const T = this.T, ev = this.ev, up = this.up;
    if (this.kind === 'fall') {
      const [x, y] = EMP.fall;
      let p = Object.assign({}, GCH.poses.kneel);
      // breathing hard, head hung; the breaths slow as the ember wakes; his head comes up to answer it
      const hard = 1 - 0.6 * up(t, T.wake, 2);
      p.leanF += 0.08 + 0.05 * hard * Math.sin(t * TAU / (1.1 + 0.8 * (1 - hard)));
      p.leanF -= 0.14 * ev(t, T.lift, T.rise + 0.4, 0.45, 0.5);
      // as the fire takes him he straightens, the sword's point lifting off the ground
      const st = up(t, T.rise + 0.1, 0.8); p.leanF -= 0.1 * st; p.crouch = (p.crouch || 0) - 4 * st;
      return { x, y, ang: 0, p, sheathed: false };
    }
    const w = t > T.go ? this.walk(t, T.go, EMP.go, SCA.V) : { x: EMP.start[0], y: EMP.start[1], gone: 0, on: 0 };
    const S = this.heroStride(w.gone, w.on);
    let p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * w.on * sw; p.hLf -= 2 * w.on * sw;
    // he looks down at his hip; his near hand goes across to the hilt and rests on it; lets go
    const look = ev(t, T.look, T.go - 0.1, 0.5, 0.5); p.leanF += 0.12 * look;
    const hilt = ev(t, T.hilt, T.go - 0.2, 0.45, 0.45);
    if (hilt > 0) p = poseMix(p, this.flat(S.st, { f: 4, s: -4, u: 60 }, this.SIDE_L, 0.1), hilt);
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    const ang = lerp(0, 0.45, ev(t, T.look - 0.2, T.go - 0.3, 0.6, 0.5));
    return { x: w.x, y: w.y, ang, p, sheathed: true };
  },
  // how awake the ember is (0 a dull coal .. 1 burning)
  burn(t) { const T = this.T; return this.kind === 'fall' ? 0.2 + 0.8 * this.up(t, T.wake, 0.9) * (1 - this.up(t, T.up, 0.3)) : 0.25 + 0.75 * this.ev(t, T.wake, T.go + 0.4, 0.6, 0.8); },
  // where it is: in his hand at the guard (after a fall); at his hip (the start)
  emberAt(t) {
    const H = this.P.hero; if (!H) return null;
    if (this.kind === 'fall') { const e = ART.heroGC.edge(H.h.p); if (!e || !e.length) return null; return { g: { x: H.x + e[0].x, y: H.y + e[0].y }, tip: { x: H.x + e[e.length - 1].x, y: H.y + e[e.length - 1].y } }; }
    return { g: { x: H.x - 4, y: H.y - 21 }, tip: null };
  },
  actors(t) {
    const T = this.T, hs = this.heroSprite(t);
    // (lost in the fire: he is gone by the time it pulls together)
    const a = this.kind === 'fall' ? 1 - smooth((t - T.rise - 0.55) / 0.5) : 1;
    return [{ k: 'hero', at: this.P.hero, st: hs, a }];
  },
  // where the ball of fire is on its way up: from him, up and off to the left, faster and faster (homefall brings it down)
  path(f) { const [x, y] = EMP.fall, e = f * f; return { x: x - 40 * e - 10 * Math.sin(e * Math.PI), y: lerp(y - 22, -120, e) }; },
  drawFx(q, t) {
    const T = this.T, E = this.emberAt(t), b = this.burn(t);
    // the dark round him (after a fall the field is night; the ember's light is all there is)
    if (this.kind === 'fall') {
      const [x, y] = EMP.fall, lit = Math.max(b, this.up(t, T.rise, 0.5) * (1 - this.up(t, T.up + 0.3, 1.2)));
      const G = q.createRadialGradient(x, y - 20, 6 + 16 * lit, x, y - 20, 46 + 60 * lit);
      G.addColorStop(0, 'rgba(6,4,12,0)'); G.addColorStop(1, 'rgba(6,4,12,0.82)');
      q.fillStyle = G; q.fillRect(-40, -80, AW + 80, AH + 160);
      q.fillStyle = 'rgba(6,4,12,' + (0.2 + 0.3 * (1 - lit)).toFixed(3) + ')'; q.fillRect(-40, -80, AW + 80, AH + 160);
    }
    if (E && b > 0.05) {
      // licks of fire up the blade from the guard (after a fall), each rising and going out
      if (E.tip) for (let i = 0; i < 12; i++) {
        const per = 0.6 + 0.4 * hash2(i, 1, 91), u = ((t / per + hash2(i, 2, 91)) % 1), f = 0.06 + 0.8 * u * (0.4 + 0.6 * hash2(i, 3, 91)) * b;
        const x = lerp(E.g.x, E.tip.x, f) + (hash2(i, 4, 91) - 0.5) * 2 + Math.sin(t * 7 + i) * 0.6, y = lerp(E.g.y, E.tip.y, f) - 2 * u;
        const k = (1 - u) * b; if (k < 0.2) continue;
        q.fillStyle = k > 0.7 ? '#ffd890' : k > 0.45 ? '#ff8a2e' : '#c8401a'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      } else for (let i = 0; i < 5; i++) {
        // (at his hip: sparks out of the scabbard's mouth, drifting up)
        const per = 0.9 + 0.5 * hash2(i, 1, 93), u = ((t / per + hash2(i, 2, 93)) % 1), k = (1 - u) * b; if (k < 0.3) continue;
        q.fillStyle = k > 0.6 ? '#ffd890' : '#ff8a2e'; q.fillRect(Math.round(E.g.x + (hash2(i, 3, 93) - 0.5) * 4 + Math.sin(t * 5 + i)), Math.round(E.g.y - 10 * u), 1, 1);
      }
      const br = 0.5 + 0.5 * Math.sin(t * 3.1);
      q.fillStyle = b > 0.5 ? '#ff6a2a' : '#a8301a'; q.fillRect(Math.round(E.g.x) - 1, Math.round(E.g.y) - 1, 3, 3);
      q.fillStyle = b > 0.6 ? (br > 0.5 ? '#fff0c0' : '#ffd08a') : '#ff8a4a'; q.fillRect(Math.round(E.g.x), Math.round(E.g.y), 1, 1);
    }
    if (this.kind !== 'fall') return;
    // the fire standing up round him: from the ground, up and up, until he is lost in it; then pulled in and up
    const [x, y] = EMP.fall, r = t - T.rise;
    if (r > 0 && t < T.up + 0.15) {
      const tall = smooth(r / 0.8) * (1 - smooth((t - T.up + 0.35) / 0.45)), wide = 16 * (0.6 + 0.4 * smooth(r / 0.4)) * (1 - 0.6 * smooth((t - T.up + 0.5) / 0.5));
      skBlaze(q, x - 36, y - 130, 72, 134, (px, py) => {
        const dy = y + 1 - py; if (dy < 0 || dy > 5) return 0;
        const dx = (px - x) / wide; return Math.abs(dx) < 1 ? (1 - dx * dx) * (0.85 + 0.15 * hash2(px >> 1, Math.floor(t * 6), 61)) : 0;
      }, { len: 10 + 230 * tall, wind: 0.02 * Math.sin(t * 3), seed: 5, t, wisp: 0.5 });
    }
    // the ball, and its tail: up out of the top of the screen
    const u = (t - T.up + 0.2) / 0.95;
    if (u > 0 && u < 1.3) {
      const f = clamp(u, 0, 1), p = this.path(f);
      for (let i = 70; i >= 0; i--) {
        const s = i / 70, qq = this.path(Math.max(0, f - s * 0.45)), w = Math.round((1 - s) * 6 + 1);
        if (u > 1 && s < (u - 1) * 3) continue;
        q.fillStyle = HF_TONE[Math.min(5, Math.floor(s * 6.2))]; q.fillRect(Math.round(qq.x - w / 2), Math.round(qq.y - w / 2), w, w);
      }
      if (u < 1) {
        skBlaze(q, Math.round(p.x - 22), Math.round(p.y - 8), 44, 60, (px, py) => { const d = Math.hypot(px - p.x, (py - p.y) * 1.1); return d < 9 ? 1 - d / 11 : 0; }, { len: 30, wind: 0.1, seed: 3, t, wisp: 0.7 });
        hfDisc(q, p.x, p.y, 5, '#fff6dc');
      }
    }
    // the glow left on the ground where he was, going out
    const gl = this.up(t, T.rise, 0.4) * (1 - this.up(t, T.up + 0.2, 1.4));
    if (gl > 0.05) { q.save(); q.globalAlpha = Math.round(gl * 0.7 * 4) / 4; q.fillStyle = '#ff9a3a'; for (let j = -3; j <= 3; j++) { const w = Math.round(20 * Math.sqrt(1 - (j / 3.5) ** 2)); q.fillRect(x - w, y + j, w * 2, 1); } q.restore(); }
  },
  glows(t) {
    const E = this.emberAt(t), b = this.burn(t), out = [];
    if (E) out.push(this.kind === 'fall' ? { x: E.g.x, y: E.g.y, r: 8 + 10 * b, col: [255, 150, 70], a: 0.2 + 0.4 * b } : { x: E.g.x, y: E.g.y, r: 4 + 4 * b, col: [255, 150, 70], a: 0.12 + 0.2 * b });
    if (this.kind === 'fall') {
      const T = this.T, [x, y] = EMP.fall, c = this.up(t, T.rise, 0.5) * (1 - this.up(t, T.up, 0.4));
      if (c > 0.01) out.push({ x, y: y - 40, r: 70, col: [255, 140, 60], a: 0.5 * c });
      const u = (t - T.up + 0.2) / 0.95; if (u > 0 && u < 1) { const p = this.path(u); out.push({ x: p.x, y: p.y, r: 40, col: [255, 160, 80], a: 0.6 }); }
    }
    return out;
  },
  lights(t) { const E = this.emberAt(t), b = this.burn(t), k = this.kind === 'fall' ? 1 : 0.45; return E ? [{ x: E.g.x, y: E.g.y, r: (30 + 50 * b) * k, col: [255, 140, 70], a: (0.25 + 0.35 * b) * k }] : []; },
  focusAt() { return 470; },
  camera(t) {
    const T = this.T;
    const K = this.kind === 'fall' ? [
      [0, { x: 312, y: 214, z: 3.0 }],
      [T.rise, { x: 310, y: 216, z: 3.2 }],
      [T.up, { x: 306, y: 196, z: 2.6 }],
      [T.up + 1.2, { x: 296, y: 150, z: 1.8 }],
    ] : [
      [0, { x: 262, y: 220, z: 2.8 }],
      [T.look, { x: 258, y: 222, z: 3.0 }],
      [T.go, { x: 262, y: 222, z: 2.9 }],
      [T.go + 3.2, { x: 380, y: 224, z: 2.3 }],
    ];
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  sounds(t) {
    const T = this.T;
    if (this.kind === 'fall') { this.cue('wake', T.wake, 'ignite'); this.cue('rise', T.rise, 'hfKindle'); this.cue('roar', T.rise + 0.2, 'flare'); this.cue('up', T.up - 0.1, 'hfFall'); }
    else { this.cue('wake', T.wake + 0.2, 'hfKindle'); this.cue('go', T.go, 'step'); }
  },
  // the ember's voice: no slab and no name, the words alone in warm light (as js/cutscene.js shows it)
  drawUI(t, slow) {
    const N = this.lineAt(t);
    if (N && N.L.voice === 'ember') {
      const g = UI.g, BAR = SCA.BAR, L = N.L;
      uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
      uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
      g.save(); g.globalAlpha = 0.35 * N.a; uiBox(0, AH - BAR - 40, AW, 30, '#05040a'); g.restore();
      g.save(); g.globalAlpha = N.a; uiText(L.text.slice(0, N.n), AW / 2, AH - BAR - 29, { font: 'M', track: 1, color: '#ffc890', edge: 'line', align: 'center' }); g.restore();
      r2Keys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, Math.max(6, Math.round(BAR / 2) + 4));
      const dark = this.dark(t);
      if (dark > 0.004) { g.save(); g.globalAlpha = Math.min(1, dark); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
      return;
    }
    SceneA.drawUI.call(this, t, slow);
  },
});


// ================================================================= THE EGGS (after the nest is won)
// The crag in thin rain. She sinks the last of the way down in front of the nest with one wing laid back over it and
// her head on the rock. The party stands off to the left, weapons still out. One of them (the healer, else the first
// of the archer, the girl, the duelist who is here; else him) goes round behind her and lifts the edge of the wing:
// four dark speckled eggs on a bed of glowing embers, the light coming up between them. The talk; the wing let back
// down and the edge tucked in; and the five of them go off down the rocks to the left while the storm thins.
const NSP = { mom: [532, 240], hero: [300, 262], mage: [256, 272], duelist: [334, 246], archer: [276, 240], healer: [226, 252],
  cup: [560, 166], stand: [628, 228] };
const NestScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'down', text: 'She comes down beside the nest. She folds one wing over it and lays her head on the rock.' },
    { id: 'off', who: 'archer', mood: 'neutral', text: 'She\'s not getting up.', alt: ['duelist', 'mage', 'hero'] },
    { id: 'wing', who: 'healer', mood: 'worried', text: 'Wait. Something\'s under her wing.', alt: ['archer', 'mage', 'duelist'] },
    { id: 'eggs', friends: { mage: 'lean' }, text: 'There are eggs under the wing. Light from a bed of embers shines between the shells.' },
    { id: 'four', who: 'hero', mood: 'neutral', text: 'Four.' },
    { id: 'why', who: 'mage', mood: 'surprised', friends: { healer: 'soft' }, cueWord: "warm", text: "Oh. That's what she wanted the embers for. To keep them warm." },
    { id: 'pay', who: 'duelist', mood: 'worried', friends: { archer: 'look' }, cueWord: "little", text: "That little one's right on the edge. Will the wing reach?" },
    { id: 'no', who: 'healer', mood: 'worried', text: "I think so. Wait.", need: ['healer', 'duelist'] },
    { id: 'tuck', friends: { duelist: 'soft' }, cueWord: "tucks", text: 'Celestia pulls the wing back down over the nest and tucks the edge in.' },
    { id: 'leave', who: 'healer', mood: 'neutral', text: 'Can you still see it?', need: 'duelist' },
    { id: 'only', who: 'duelist', mood: 'neutral', friends: { hero: 'bow' }, cueWord: "little", text: "No. You've got the little one too.", need: ['duelist', 'healer'] },
    { id: 'none', text: 'They leave the embers where she put them. The storm eases on the way down.' },
    { id: 'wound', text: 'Through the gap, the wound is still there. It looks closer from up here.' },
  ],
  prep2() {
    this.kinds = ['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k));
    this.lifter = ['healer', 'archer', 'mage', 'duelist'].find(k => this.here(k)) || 'hero';
    if (this.lifter !== 'healer') {
      const who = { archer: 'Tess lets', mage: 'Sophie lets', duelist: 'Simon lets', hero: 'He lets' }[this.lifter];
      this.SCRIPT = this.SCRIPT.map(l => (l.id === 'tuck' ? Object.assign({}, l, { text: who + ' the wing back down over the nest and tucks the edge in.' }) : l));
    }
    if (this.lifter === 'hero') this.SCRIPT = this.SCRIPT.map(l => l.id === 'none' ?
      { ...l, text: 'He leaves the embers where she put them. The storm eases on the way down.' } : l);
  },
  field() { return 'nest'; },
  timing() {
    const T = this.T;
    T.sink = 0.2;
    this.wait = (i, t) => {
      const id = this.SCRIPT[i].id;
      if (i === 0) return Math.max(t, 1.4);
      if (id === 'eggs') return Math.max(t, T.lift + 1.0);
      // Without the two lines about the little egg, the rest of the
      // party used to leave while the lifter was halfway round the nest.
      if (id === 'none') return Math.max(t + 0.2, this.E[this.li('tuck')] + 0.35 + this.walkLen(this.backPath(), 75));
      return t + 0.15;
    };
    // where the lifter is walking: from the "Wait." line; they get there; the wing goes up
    this.times(0, 0);
    T.walk = (isFinite(this.S_('wing')) ? this.S_('wing') : this.E[1] || 4) + 0.3;
    T.there = T.walk + this.walkLen(this.liftPath(), 75);
    T.lift = T.there + 0.3;
    this.times(0, 0);
    T.tuck = this.S_('tuck') + 0.4;
    T.back = this.E_('tuck') + 0.3;
    T.go = this.S_('none') + 0.4;
    this.out = this.E[this.E.length - 1] + 1.2; this.len = this.out + 1.0;
  },
  liftPath() { const a = NSP[this.lifter]; return [a, [a[0] + 140, 282], [600, 286], [640, 254], NSP.stand]; },
  backPath() { const a = NSP[this.lifter]; return [NSP.stand, [640, 254], [600, 286], [a[0] + 140, 282], [a[0] + 10, a[1] - 2]]; },
  // off to the left, down the rocks
  goPath(k) { const a = NSP[k]; return [k === this.lifter && this.T.back < this.T.go ? [a[0] + 10, a[1] - 2] : a, [a[0] - 140, a[1] + 6], [-80, a[1] + 14]]; },
  wingUp(t) { const T = this.T; return this.ev(t, T.lift, T.tuck + 0.1, 0.8, 0.9); },
  // the lifter's place: standing; round behind her; back; and off with the others
  spot(k, t) {
    const T = this.T, slow = k === 'hero' ? 0.15 : 0.35 * this.kinds.indexOf(k);
    if (t > T.go + slow) { const w = this.walk(t, T.go + slow, this.goPath(k), SCC.V); return this.at0([w.x, w.y], -1, w); }
    if (k === this.lifter) {
      if (t > T.back) { const w = this.walk(t, T.back, this.backPath(), 75); return this.at0([w.x, w.y], w.done ? 1 : -1, w); }
      if (t > T.walk) { const w = this.walk(t, T.walk, this.liftPath(), 75); return this.at0([w.x, w.y], t > T.there ? -1 : 1, w); }
    }
    return this.at0(NSP[k], 1);
  },
  place(k, t) { return this.spot(k, t); },
  pose(k, t, C) {
    const lift = k === this.lifter ? this.ev(t, T_(this).there - 0.1, T_(this).tuck + 0.5, 0.5, 0.5) : 0;
    let p;
    if (k === 'healer') { p = Object.assign({}, HEAL_POSES.idle); p = poseMix(p, HEAL_POSES.raise, lift); }
    else if (k === 'archer') { p = Object.assign({}, ARCH_POSES.idle); p = poseMix(p, ARCH_POSES.guard, lift); }
    else if (k === 'mage') { p = Object.assign({}, MAGE_POSES.idle); p = poseMix(p, MAGE_POSES.gather || MAGE_POSES.ready, lift); }
    else { p = castPose(Object.assign({}, DUEL_POSES.idle, { adv: 0 })); p = poseMix(p, castPose(Object.assign({}, DUEL_POSES.salute, { adv: 0 })), lift); }
    if (C.on > 0.01) { if (k === 'mage') { p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(C.gone / 3.3))); p.lean += C.on; } else this.castWalk(p, C.gone, C.on); }
    else if (typeof p.drop === 'number') p.drop += this.breath(t, k.length);
    return p;
  },
  smearOf() { return null; },
  heroAt(t) {
    const C = this.spot('hero', t), S = this.heroStride(C.gone, C.on);
    let p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * C.on);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw;
    // "Four.": his near hand up, counting them
    const pt = this.ev(t, this.S_('four') - 0.2, this.E_('four'), 0.35, 0.4);
    if (pt > 0) p = poseMix(p, this.flat(S.st, { f: 24, s: 4, u: 96 }, this.SIDE_L, 0.02), pt);
    const g = this.lifter === 'hero' ? this.T.there + 0.15 : this.T.go + 0.15;
    const ang = Math.PI * smooth(clamp((t - g + 0.45) / 0.45, 0, 1));
    if (this.lifter === 'hero') {
      const lift = this.ev(t, this.T.there + 0.1, this.T.tuck + 0.5, 0.5, 0.5);
      if (lift > 0) p = poseMix(p, this.flat(S.st, { f: 29, s: 4, u: 100 }, { f: 23, s: -3, u: 93 }, 0.18), lift);
    }
    return { x: C.x, y: C.y, ang, p, sheathed: true };
  },
  momDraw(t) {
    const A = ART.nestMother, S = this.mem.mom = this.mem.mom || { st: {} };
    const P = NM_POSES, k = this.up(t, this.T.sink, 2.2);
    const from = P.ndSag || P.idle;
    let p = Object.assign({}, poseMix(Object.assign({}, from), Object.assign({}, P.down), k));
    // breathing slow and shallow; the gold eye still open
    const q = Math.floor(t * 15) / 15;
    p.breath = 0.5 + 0.5 * Math.sin(q * 0.9); p.crouch += 0.03 * Math.sin(q * 0.9);
    // the wing lifted off the nest by its edge, and laid back down
    const w = this.wingUp(t); p.wing += 30 * w; p.spread = Math.max(p.spread || 0, 0.2 * w); p.fold = (p.fold || 0) * (1 - 0.6 * w);
    p.look += 6 * this.ev(t, this.T.tuck + 0.65, this.T.go, 0.8, 1.0);          // (her head turns a little toward them)
    p.beat = 0; p.fly = 0;
    const key = Object.values(p).map(v => (typeof v === 'number' ? Math.round(v * 8) : v)).join();
    if (key !== S.key) { A.draw(p, S.st, {}); S.key = key; }
    const x = NSP.mom[0] - 22 * (1 - smooth(k)), y = NSP.mom[1];
    return { k: 'mom', at: { x, y }, st: S.st, a: 1, pose: p };
  },
  actors(t) {
    const A = [this.momDraw(t)];
    A.push({ k: 'hero', at: null, st: this.heroSprite(t), a: 1 }); A[1].at = this.P.hero;
    for (const k of this.kinds) A.push(this.castSprite(k, t));
    return A.filter(Boolean);
  },
  // the eggs: four, dark and speckled, on embers glowing up between the shells (seen as the wing comes up)
  drawFx(q, t) {
    const w = this.wingUp(t); if (w < 0.02) return;
    const [cx, cy] = NSP.cup;
    q.save(); q.globalAlpha = Math.min(1, w * 1.4);
    for (let i = -12; i <= 12; i++) for (let j = -2; j <= 3; j++) {
      const h = hash2(i, j + Math.floor(t * 4) % 3, 77), x = cx + i, y = cy + j + 4;
      if (Math.abs(i) > 12 - Math.abs(j) * 1.5) continue;
      q.fillStyle = h > 0.8 ? '#ffd07a' : h > 0.45 ? '#ff7a2a' : '#8a2a14'; q.fillRect(x, y, 1, 1);
    }
    const EGG = [[-8, 1], [-2, -1], [4, 1], [9, -1]];
    for (let e = 0; e < 4; e++) {
      const [ex, ey] = EGG[e], x = cx + ex, y = cy + ey;
      for (let yy = -5; yy <= 4; yy++) {
        const half = Math.round(3.2 * Math.sqrt(1 - ((yy + 0.5) / 5.2) ** 2) + (yy > 0 ? 0.3 : 0));
        for (let xx = -half; xx <= half; xx++) {
          const sp = hash2(e * 17 + xx, yy, 79) > 0.82, lit = yy >= 2 ? 1 : xx === -half + 1 && yy < 0 ? 2 : 0;
          q.fillStyle = sp ? '#0c0a12' : lit === 1 ? '#6a3a2a' : lit === 2 ? '#5a5670' : '#2a2834'; q.fillRect(x + xx, y + yy, 1, 1);
        }
      }
    }
    q.restore();
  },
  glows(t) {
    const w = this.wingUp(t), [cx, cy] = NSP.cup, out = [];
    if (w > 0.02) out.push({ x: cx, y: cy + 3, r: 14, col: [255, 140, 60], a: 0.22 * w });
    return out;
  },
  lights(t) { const w = this.wingUp(t), [cx, cy] = NSP.cup; return w > 0.02 ? [{ x: cx, y: cy, r: 70, col: [255, 140, 60], a: 0.4 * w }] : []; },
  focusAt() { return 520; },
  camera(t) {
    const T = this.T;
    const K = [[0, { x: 400, y: 212, z: 1.5 }], [T.walk, { x: 420, y: 208, z: 1.5 }], [T.lift, { x: 568, y: 192, z: 2.6 }], [T.tuck + 0.6, { x: 556, y: 200, z: 2.3 }],
      [T.go, { x: 400, y: 200, z: 1.5 }], [T.go + 4, { x: 320, y: 150, z: 1.1 }]];
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  sounds() {
    const T = this.T;
    this.cue('settle', T.sink + 1.6, 'thud', () => Fx.dust({ x: NSP.mom[0], y: NSP.mom[1], dir: 1, n: 6, t0: T.sink + 1.6 }));
    this.cue('lift', T.lift + 0.1, 'whoosh'); this.cue('glow', T.lift + 0.5, 'ignite'); this.cue('tuck', T.tuck + 0.3, 'whoosh'); this.cue('go', T.go, 'step');
  },
  // the storm thins as they go: the nest field reads the fight's state, so the scene says she's down from then on
  render(ctx, t) {
    const F0 = App.F, clear = t > this.T.go;
    if (clear) App.F = { nest: { u: { down: true }, stage: 2 } };
    try { return SceneA.render.call(this, ctx, t); } finally { App.F = F0; }
  },
});
const T_ = sc => sc.T;

Object.assign(ANIM_SCENES, { pairMeet: MineDoorScene, ember: EmberScene, nestEggs: NestScene });
if (typeof Music !== 'undefined' && Music.SCENES) Music.SCENES.pairMeet = 'event';
