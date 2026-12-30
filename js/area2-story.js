'use strict';
// AREA 2'S STORY, THE SCENES THAT WERE MISSING (2026-12-13, docs/plan/done/27-area-2-the-rest.md section 3). All of them play
// once (Bank.story), by where the run is:
//   scene 1   gateFive   the Yard, setting out for area 2 the first time: the master counts them (Run.start)
//   scene 2   ashFirst   the steppe, before the first fight there: embers for snow, and the sword (Run.fight)
//   scene 4   ashMask    the steppe, after the first Ashwalker falls (Run.afterFight sets s.afterCut)
//   scene 8   CAMP_SCENES[4]  the camp between acts 1 and 2: what the rival didn't say (after his sixth bowl only)
//   scene 10  nestGround the top of the storm, before the Nest boss: her, seen by lightning (Run.fight)
//   scene 15  the last rest before the dragon: the camp in an old eggshell (Camp.render), and the talk there
//   scene 19  fiveBack   the Yard, home from the dragon: he counts five again; "What's holding it open?" (after 'hand')
// The animated ones are built on SceneC (js/scenes-c.js). Viewer: tools/scene-ash.html. The lines follow
// docs/plan/14-writing-style.md.

// ---------------------------------------------------------------- shared
const A2S = {
  cam(K, t) {
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  idle(k) {
    if (k === 'healer') return Object.assign({}, HEAL_POSES.idle);
    if (k === 'archer') return Object.assign({}, ARCH_POSES.idle);
    if (k === 'mage') return Object.assign({}, MAGE_POSES.idle);
    return castPose(Object.assign({}, DUEL_POSES.idle, { adv: 0 }));
  },
  // a pose of theirs walking, or breathing where they stand
  go(sc, k, p, C, t) {
    if (C.on > 0.01) { if (k === 'mage') { p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(C.gone / 3.3))); p.lean += C.on; } else sc.castWalk(p, C.gone, C.on); }
    else p.drop += sc.breath(t, k.length);
    return p;
  },
};

// ================================================================= THE MASK
// The steppe, the fight just over. The Ashwalker is on one knee behind its planted glaive, its free hand held out at
// the sword in his hand. He lifts the sword and the hand goes with it. Then its arm drops and its head goes down, and the
// hat falls off its head and the mask comes off with it: there is another under it, smaller. The wind gets into the coat,
// and all of it goes, from the top down, as ash. The hat is left. The girl walks over and picks it up.
const AMP = { aw: [410, 262], hero: [334, 266], heroBack: [326, 267], mage: [286, 280], duelist: [300, 248], archer: [258, 252], healer: [244, 274], hat: [440, 264], mageTo: [419, 266], mageBy: [[286, 280], [308, 292], [346, 292], [419, 266]] };          // (mageBy: she goes round in front of the hero, low enough that his face stays clear)
const AshMaskScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'knee', text: 'It goes down on one knee. The fire on its blade goes out.' },
    { id: 'hand', who: 'duelist', mood: 'neutral', text: 'Its hand\'s still up. Careful.', alt: ['healer', 'mage'] },
    { id: 'wants', who: 'archer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: "sword", text: 'It wants the sword.', alt: ['healer', 'duelist', 'mage', 'hero'] },
    { id: 'whole', who: 'mage', mood: 'worried', text: 'It kept watching your hand. Even when it swung at you.', alt: ['healer', 'duelist'] },
    { id: 'still', who: 'hero', mood: 'worried', text: "Look. Its hand's going up with it." },
    { id: 'drops', friends: { mage: 'look' }, text: 'Its arm comes down, and then its head. The hat falls off, and the mask comes off with it.' },
    { id: 'another', who: 'duelist', mood: 'surprised', friends: { mage: 'look' }, cueWord: "another", text: 'There\'s another one under it.', alt: ['mage', 'archer', 'healer', 'hero'] },
    { id: 'kid', who: 'healer', mood: 'worried', friends: { duelist: 'bow' }, text: 'That one would fit a child.', alt: ['mage', 'archer'] },
    { id: 'under', who: 'mage', mood: 'worried', text: 'So what\'s under that one?', alt: ['duelist', 'archer'] },
    { id: 'wind', text: 'Nobody gets to look. The wind gets into the coat, and the whole thing blows away as ash.' },
    { id: 'hat', who: 'healer', mood: 'neutral', text: 'You\'re taking the hat?', need: ['healer', 'mage'] },
    { id: 'some', who: 'mage', mood: 'sad', friends: { healer: 'bow' }, cueWord: "leave", text: "I don't want to leave it out here." },
    { id: 'inside', who: 'hero', need: 'mage', mood: 'worried', text: "Is there a name inside?" },
    { id: 'seam', who: 'mage', mood: 'sad', text: "No. Somebody's sewn up the brim, though. Look how small the stitches are.", friends: { hero: 'lean' }, cueWord: 'stitches' },
    { id: 'go', who: 'hero', mood: 'neutral', text: "Here. There's room in my pack.", need: 'mage' },
  ],
  prep2() {
    this.kinds = ['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k));
    if (!this.kinds.length) this.SCRIPT = this.SCRIPT.map(l => l.id === 'still' ?
      { ...l, text: "Even up here? You can still see it?" } : l);
  },
  field() { return 'steppe'; },
  timing() {
    const T = this.T;
    this.wait = (i, t) => {
      const id = this.SCRIPT[i].id;
      if (i === 0) return Math.max(t, 1.5);
      if (id === 'hand') return t + 0.7;
      if (id === 'still') return t + 1.3;
      if (id === 'drops') return t + 0.5;
      if (id === 'another') return t + 0.5;
      if (id === 'wind') return t + 0.9;
      if (id === 'hat') return t + 1.8;
      if (id === 'some' && !this.here('healer')) return t + 1.8;
      return t + 0.15;
    };
    this.times(0, 0);
    const S = id => this.S_(id), E = id => this.E_(id);
    T.reach = E('knee') + 0.1; T.lift = S('still') - 1.2; T.drop = S('drops') + 0.2; T.mask = T.drop + 1.0;
    T.ash = S('wind') + 0.9; T.gone = T.ash + 2.6;
    T.mWalk = T.ash + 1.9; T.mThere = T.mWalk + this.walkLen([AMP.mage, AMP.mageTo], 46); T.pick = T.mThere + 0.1;
    T.mPace = 46 * (this.walkLen(AMP.mageBy, 46) - 0.4) / (this.walkLen([AMP.mage, AMP.mageTo], 46) - 0.4);          // (the way round is a little longer; she's there at the same moment)
    T.end = this.E[this.E.length - 1]; this.out = Math.max(T.end, T.pick + 1) + 1.4; this.len = this.out + 1.1;
  },
  // ---- the Ashwalker
  handK(t) { return this.ev(t, this.T.reach, this.T.drop, 1.1, 0.7); },
  awPose(t) {
    const T = this.T, K = AW_POSES.kneel, r = this.handK(t), up = this.up(t, T.lift + 0.15, 0.9), dn = this.up(t, T.drop, 1.1), q = Math.floor(t * 15) / 15;
    const p = Object.assign({}, K, { l2: -99, lEx: 7, lEy: -28, lHx: 9, lHy: -24, sx: 0 });
    // the free hand, out toward the sword; higher when the sword goes up; shaking a little
    const sh = 0.7 * Math.sin(q * 23) * r;
    p.lEx = lerp(p.lEx, 13, r); p.lEy = lerp(p.lEy, lerp(-31, -36, up), r); p.lHx = lerp(p.lHx, 23, r); p.lHy = lerp(p.lHy, lerp(-33, -44, up), r) + sh;
    p.tip = lerp(K.tip, lerp(4, -6, up), r); p.lean = lerp(K.lean, 8, r);
    // sinking: the arm hangs, the head goes down on the chest
    p.lEx = lerp(p.lEx, 9, dn); p.lEy = lerp(p.lEy, -20, dn); p.lHx = lerp(p.lHx, 11, dn); p.lHy = lerp(p.lHy, -9, dn);
    p.drop += 3 * dn; p.lean += 3 * dn; p.tip = lerp(lerp(p.tip, 24, dn), 4, this.up(t, T.mask + 0.15, 0.7));          // (its head comes up a little with the weight off it)
    p.drop += (1 - dn) * (0.5 + 0.5 * Math.sin(q * 2.6));          // (hard breaths, till they stop)
    const w = this.up(t, this.S_('wind'), 1.2); p.tail = (p.tail || 0) + 5 * w + 2 * w * Math.sin(q * 7); p.hatk = (p.hatk || 0) + w; p.rag = 1.2 * w;
    p.lit = 1 - this.up(t, this.S_('knee') + 0.9, 1.1);
    p.mask2 = t >= T.mask ? 1 : 0; p.noHat = p.mask2;
    return p;
  },
  awSprite(t) {
    const T = this.T; if (t > T.gone + 0.1) return null;
    const S = this.mem.aw = this.mem.aw || { st: {}, m: {}, d: {} }, p = this.awPose(t);
    const key = Object.values(p).map(v => (typeof v === 'number' ? Math.round(v * 6) : v)).join() + (p.lit > 0.02 ? Math.floor(t * 24) : '');
    if (key !== S.key) { S.st.t = t; ART.ashwalker.draw(p, S.st, {}); S.key = key; S.flip = null; }
    let st = S.st;
    if (this.AW_FLIP) { if (!S.flip) { S.flip = true; sprFlip(S.st, S.m); } st = S.m; }
    const k = clamp((t - T.ash) / (T.gone - T.ash), 0, 1);
    if (k > 0) st = this.blown(S, st, k, t);
    return { k: 'aw', at: { x: AMP.aw[0], y: AMP.aw[1] }, st, a: 1, pose: p, shadow: 1 - k };
  },
  AW_FLIP: true,
  // the sprite with what the wind has taken left out: from the top (and the side the wind comes from) down, ragged
  blown(S, st, k, t) {
    const d = S.d, n = Math.floor(t * 30); if (d.n === n) return d.st;
    d.n = n; const c = d.c = d.c || document.createElement('canvas'); c.width = st.c.width; c.height = st.c.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(st.c, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), D = im.data, N = Math.floor(c.width / st.w);
    for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
      const v = 0.72 * y / st.h + 0.16 * x / st.w + 0.2 * hash2(x >> 2, y >> 1, 91) + 0.1 * hash2(x, y, 92);
      if (v < k * 1.22) for (let j = 0; j < N; j++) D[((y * c.width) + x + j * st.w) * 4 + 3] = 0;
    }
    g.putImageData(im, 0, 0);
    d.st = Object.assign({}, st, { c, drawn: 'ash' + n, cast: null, castKey: null });
    return d.st;
  },
  // ---- the five
  place(k, t) {
    const T = this.T;
    if (k === 'mage' && t > T.mWalk) { const w = this.walk(t, T.mWalk, AMP.mageBy, T.mPace); return this.at0([w.x, w.y], 1, w); }
    return this.at0(AMP[k], 1);
  },
  pose(k, t, C) {
    const T = this.T;
    let p = A2S.idle(k);
    if (k === 'mage') {
      const dn = this.ev(t, T.pick, T.pick + 0.75, 0.45, 0.6), hold = this.up(t, T.pick + 0.5, 0.6), far = Math.max(dn, hold);
      p.rEx = lerp(p.rEx, 1, far); p.rEy = lerp(lerp(p.rEy, -12, hold), -9, dn);
      p.rHx = lerp(p.rHx, 8, far); p.rHy = lerp(lerp(p.rHy, -13, hold), -5, dn);
      p.drop += 5 * dn; p.lean += 4 * dn; p.tip += 8 * Math.max(dn, 0.8 * this.ev(t, T.pick + 1, this.S_('some') + 0.6, 0.4, 0.5));
    }
    if (k === 'healer') p.tip += 3 * this.ev(t, this.S_('kid'), this.E_('wind'), 0.5, 0.6);
    if (k === 'duelist') { const g = this.ev(t, this.S_('hand') - 0.1, this.E_('wants'), 0.35, 0.5); p = poseMix(p, castPose(Object.assign({}, DUEL_POSES.guard, { adv: 0 })), 0.7 * g); }
    return A2S.go(this, k, Object.assign({}, p), C, t);
  },
  smearOf() { return null; },
  heroAt(t) {
    const T = this.T, w = t > T.lift + 1.1 ? this.walk(t, T.lift + 1.1, [AMP.hero, AMP.heroBack], 14) : this.at0(AMP.hero, 1);
    const S = this.heroStride(w.gone, 0);
    const EASE = this.flat(GC.stn(15, 0, 1, 0, [4, -3], [-3, 3]), { f: 10, s: 7, u: 60 }, this.SIDE_L, 0.04, { bYaw: 0.2, bPitch: -0.75 });
    const HIGH = this.flat(GC.stn(15, 0, 1, 0, [4, -3], [-4, 3]), { f: 13, s: 5, u: 70 }, this.SIDE_L, 0.02, { bYaw: 0.15, bPitch: 0.75 });
    const stand = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04);
    const HILT = this.flat(GC.stn(15, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    const sh = T.gone + 0.3;
    let p = this.keys([[0, EASE], [T.lift, EASE], [T.lift + 0.9, HIGH, 0.9], [T.drop + 0.5, HIGH], [T.drop + 1.5, EASE, 1.0], [sh - 0.5, EASE], [sh, HILT, 0.5], [sh + 0.45, stand, 0.45, 'out']], t);
    p = Object.assign({}, p);
    p.leanF += 0.04 * Math.max(0, Math.sin(t * 4.6)) * (1 - this.up(t, 2, 3)); p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    this.drawn = t < sh;
    return { x: w.x, y: w.y, ang: 0, p, sheathed: t >= sh };
  },
  actors(t) {
    const hs = this.heroSprite(t), A = [this.awSprite(t), { k: 'hero', at: this.P.hero, st: hs, a: 1 }];
    for (const k of this.kinds) A.push(this.castSprite(k, t));
    return A.filter(Boolean);
  },
  // ---- the mask, the hat, the ash on the wind
  hatDraw(q, x, y, tilt) {
    const H = AW_R.hat;
    for (let i = -16; i <= 16; i++) {
      const s = Math.abs(i), yy = Math.round(y + (s > 11 ? 1 : 0) + i * tilt), h = s > 14 ? 1 : 2;
      for (let j = 0; j < h; j++) { q.fillStyle = j === 0 ? (i < -2 ? H[3] : H[2]) : H[0]; q.fillRect(Math.round(x + i), yy + j, 1, 1); }
    }
    for (let j = 1; j <= 5; j++) for (let i = -6 + (j > 4 ? 1 : 0); i <= 6 - (j > 4 ? 1 : 0); i++) { q.fillStyle = j === 1 ? AW_R.clay[0] : i < -3 ? H[2] : i > 3 ? H[0] : H[1]; q.fillRect(Math.round(x + i), Math.round(y - j + i * tilt), 1, 1); }
  },
  maskDraw(q, x, y, turn, flat = 0) {          // the clay face on its way over the ground: its width comes and goes as it rolls
    const C = AW_R.clay, w = Math.max(1, Math.round(4 * Math.abs(Math.cos(turn)))), back = Math.cos(turn) < 0, n = Math.round(lerp(5, 3, flat));
    for (let j = -n; j <= n; j++) {
      const hw = Math.round(w * Math.sqrt(1 - Math.pow(j / (n + 0.8), 2)) * (j > 0 ? 1 - 0.25 * j / n : 1));          // (narrower at the chin)
      for (let i = -hw; i <= hw; i++) { q.fillStyle = back ? (i < 0 ? C[1] : C[0]) : (j === 0 && Math.abs(i) < hw) ? '#050304' : i === 1 && j > 0 ? C[0] : i < -hw * 0.3 ? C[3] : i > hw * 0.5 ? C[1] : C[2]; q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); }
    }
  },
  maskAt(t) {
    const T = this.T, u = t - T.mask; if (u < 0) return null;
    const x0 = AMP.aw[0] - 15, y0 = AMP.aw[1] - 31, f = 0.36, gy = AMP.aw[1] + 5;
    if (u < f) { const k = u / f; return { x: x0 - 3 * k, y: lerp(y0, gy - 4, k * k), r: k * 1.2, f: 0 }; }
    const v = u - f, k = easeOut(clamp(v / 1.5, 0, 1)), hop = v < 0.26 ? 6 * Math.sin(Math.PI * v / 0.26) : 0;
    return { x: x0 - 3 - 20 * k, y: gy - 4 - hop + 3 * k, r: 1.2 + (2 * Math.PI - 1.2) * k, f: smooth((k - 0.8) / 0.2), down: v > 0.3 };          // (it ends face up, looking at them)
  },
  hatAt(t) {
    const T = this.T, f0 = T.mask; if (t < f0) return null;
    const M = this.P.mage, take = T.pick + 0.42, [gx, gy] = AMP.hat;
    if (this.here('mage') && t > take && M && this.P.mageP) { const p = this.P.mageP; return { x: lerp(gx, M.x + p.rHx + p.lean * 0.6 - 1, this.up(t, take, 0.35)), y: lerp(gy, M.y + p.rHy + Math.round(p.drop) + 2, this.up(t, take, 0.35)), r: 0, held: true }; }
    // (off the back of its head, turning over once on the air, and down flat)
    const k = clamp((t - f0) / 0.9, 0, 1), y0 = AMP.aw[1] - 43;
    return { x: lerp(AMP.aw[0] - 11, gx, 1 - (1 - k) * (1 - k)), y: lerp(y0, gy, k * k) - 9 * Math.sin(Math.PI * k), r: 0.5 * Math.sin(Math.PI * k) * (1 - 0.3 * k), down: k >= 1 };
  },
  // (on the ground they lie under whoever walks past)
  drawFloor(q, t) {
    const m = this.maskAt(t), h = this.hatAt(t);
    if (m && m.down) { q.fillStyle = 'rgba(20,6,8,0.4)'; q.fillRect(Math.round(m.x - 4), Math.round(m.y + 3), 10, 2); this.maskDraw(q, m.x, m.y, m.r, m.f); }
    if (h && h.down) { q.fillStyle = 'rgba(20,6,8,0.4)'; q.fillRect(Math.round(h.x - 14), Math.round(h.y + 2), 31, 2); this.hatDraw(q, h.x, h.y, h.r); }
  },
  drawFx(q, t) {
    const T = this.T, m = this.maskAt(t); if (m && !m.down) this.maskDraw(q, m.x, m.y, m.r, m.f);
    const h = this.hatAt(t); if (h && !h.down) this.hatDraw(q, h.x, h.y, h.r);
    // the ash it turns into: flakes off the edge the wind is eating, carried away to the right, spreading and sinking
    const N = 260, dur = T.gone - T.ash;
    for (let i = 0; i < N; i++) {
      const v = hash2(i, 1, 95), b = T.ash + dur * (0.04 + 0.8 * v), life = 1.1 + 1.3 * hash2(i, 2, 95), u = (t - b) / life; if (u < 0 || u > 1) continue;
      const y0 = AMP.aw[1] - 50 * (1 - v) - 3, x0 = AMP.aw[0] + (hash2(i, 3, 95) - 0.5) * 20, sp = 60 + 90 * hash2(i, 4, 95);
      const x = x0 + sp * u * life * (0.4 + 0.6 * u), y = y0 - 14 * Math.sin(u * 2.2) * hash2(i, 5, 95) + 10 * u * u + 3 * Math.sin(t * 5 + i);
      if (u > 0.6 && hash2(i, Math.floor(t * 10), 96) < (u - 0.6) * 2) continue;
      const c = hash2(i, 6, 95); q.fillStyle = c < 0.12 && u < 0.35 ? '#f47a1c' : c < 0.45 ? '#847a68' : c < 0.8 ? '#4a4246' : '#aca28c';
      q.fillRect(Math.round(x), Math.round(y), c > 0.9 && u < 0.5 ? 2 : 1, 1);
    }
    // the sword's ember, brighter the nearer that hand is
    const g = this.emberAt(), k = this.handK(t); if (g && k > 0.05) saEmbers(q, t, g.x, g.y, Math.round(7 * k), 10, -16, 97, k);
  },
  emberAt() {
    const H = this.P.hero; if (!H || !this.drawn) return null;
    const e = ART.heroGC.edge(H.h.p); return e && e.length ? { x: H.x + e[0].x, y: H.y + e[0].y } : null;
  },
  glows(t) { const g = this.emberAt(), k = this.handK(t); return g ? [{ x: g.x, y: g.y, r: 9 + 8 * k, col: [255, 140, 60], a: 0.12 + 0.2 * k * (0.8 + 0.2 * Math.sin(t * 5)) }] : []; },
  lights(t) { const g = this.emberAt(), k = this.handK(t); return g && k > 0.02 ? [{ x: g.x, y: g.y, r: 46, col: [255, 140, 60], a: 0.3 * k }] : []; },
  focusAt() { return 520; },
  camera(t) {
    const T = this.T;
    return A2S.cam([[0, { x: 352, y: 214, z: 1.6 }], [T.reach, { x: 360, y: 222, z: 1.75 }], [T.reach + 1.4, { x: 374, y: 232, z: 2.5 }], [T.drop, { x: 376, y: 230, z: 2.6 }],
      [T.mask + 1.2, { x: 396, y: 238, z: 2.9 }], [this.S_('wind') - 0.2, { x: 396, y: 238, z: 2.9 }], [T.ash + 1.0, { x: 384, y: 239, z: 2.0 }], [T.mThere, { x: 386, y: 235, z: 2.3 }],
      [Math.max(T.end, T.mThere + 1), { x: 382, y: 233, z: 2.3 }], [this.len, { x: 352, y: 200, z: 1.7 }]], t);
  },
  sounds() {
    const T = this.T;
    this.cue('reach', T.reach + 0.2, 'awStep'); this.cue('lift', T.lift, 'ting'); this.cue('mask', T.mask + 0.36, 'awStep'); this.cue('roll', T.mask + 0.62, 'step'); this.cue('hat', T.mask + 0.9, 'step');
    this.cue('wind', T.ash - 0.3, 'whoosh'); this.cue('wind2', T.ash + 1.0, 'whoosh'); this.cue('walk', T.mWalk, 'step'); this.cue('sheath', T.gone + 0.35, 'ting');
  },
});

// ================================================================= THE YARD, GOING AND COMING BACK
// The master at his place by the rail. Going: the five are lined up in front of him; he points the practice sword down
// the row, counting; they go off to the right, and he watches the way they went. Coming back: they walk in from the
// right one behind the other and he counts them in; the four go past him to their beds; the hero stays and asks; the
// master looks up at the hole, and tells him to rest; he goes, and the master stays there looking at it.
const YDP = { master: [196, 240],
  row: { hero: [262, 252], mage: [296, 262], duelist: [328, 250], archer: [360, 262], healer: [392, 252] },
  off: { hero: [[262, 252], [300, 276], [420, 278], [690, 280]], mage: [[296, 262], [420, 270], [690, 274]], duelist: [[328, 250], [430, 258], [690, 266]], archer: [[360, 262], [450, 270], [690, 278]], healer: [[392, 252], [470, 262], [690, 270]] } };
const YARD_ORDER = ['hero', 'mage', 'duelist', 'archer', 'healer'];
const YardScene = Object.assign(Object.create(SceneC), {
  NAMES: castTags({ master: 'THE SPARRING MASTER' }), RIGHT: { master: true }, EXTRA: ['master'],
  prep2() { this.kinds = YARD_ORDER.filter(k => k !== 'hero' && this.here(k)); },
  field() { return 'yard'; },
  master(t) {
    const p = this.masterPose(this.track(), t);
    return { k: 'master', at: { x: YDP.master[0], y: YDP.master[1] }, st: this.masterSprite(p, t, this.look(t)), a: 1, pose: { dip: p.dip, ang: p.prop.ang } };
  },
  // someone's place now: along whichever of their paths they have set out on
  along(k, t) {
    let C = null;
    for (const [t0, pts, v, end] of this.PATHS[k]) if (t >= t0 || !C) { const w = this.walk(t, t0, pts, v); C = this.at0([w.x, w.y], w.on > 0.05 ? (w.dx < 0 ? -1 : 1) : w.gone > 1 ? end : end, w); }
    return C;
  },
  place(k, t) { return this.along(k, t); },
  pose(k, t, C) { return A2S.go(this, k, A2S.idle(k), C, t); },
  smearOf() { return null; },
  heroWalking(t, ang) {
    const C = this.along('hero', t), S = this.heroStride(C.gone, C.on);
    const p = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * C.on), sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw; p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    return { x: C.x, y: C.y, ang, p, sheathed: true };
  },
  actors(t) {
    const hs = this.heroSprite(t), A = [{ k: 'hero', at: this.P.hero, st: hs, a: 1 }, this.master(t)];
    for (const k of this.kinds) A.push(this.castSprite(k, t));
    return A.filter(Boolean);
  },
  focusAt() { return 500; },
});

const GateFiveScene = Object.assign(Object.create(YardScene), {
  LINES0: [
    { id: 'hold', who: 'master', mood: 'neutral', text: 'Hold on. Stand still a second, all of you.' },
    { id: 'count', who: 'master', mood: 'lesson', friends: { mage: 'tilt' }, cueWord: 'Five', text: 'One. Two. Three. Four. Five.', hold: 0.2 },
    { id: 'forget', who: 'mage', mood: 'surprised', text: 'Did we forget something?' },
    { id: 'bag', who: 'duelist', mood: 'neutral', need: 'mage', text: "If it's your book, I've got it.", friends: { mage: 'look' }, cueWord: 'book' },
    { id: 'pocket', who: 'mage', mood: 'surprised', need: 'duelist', text: "You have? I was just about to go back for it." },
    { id: 'no', who: 'master', mood: 'neutral', text: "You're all here. Go on, you're losing the morning." },
    { id: 'always', who: 'archer', mood: 'neutral', friends: { mage: 'look' }, text: 'Does he always count?' },
    { id: 'first', who: 'hero', mood: 'half', text: 'It used to just be me.' },
  ],
  timing() {
    const T = this.T;
    this.wait = (i, t) => (i === 0 ? Math.max(t, 1.7) : this.SCRIPT[i].id === 'always' ? t + 0.9 : t + 0.2);
    this.times(0, 0);
    T.go = this.E_('no') + 0.15; const last = this.E[this.E.length - 1];
    this.PATHS = {}; YARD_ORDER.forEach((k, i) => { this.PATHS[k] = [[T.go + [1.5, 0.9, 0.6, 0.3, 0][i], YDP.off[k], [40, 38, 38, 38, 38][i], -1]]; });
    T.alone = Math.max(last + 0.2, T.go + 5.6); this.out = T.alone + 2.2; this.len = this.out + 1.2;
  },
  cnt(i) { const L = this.li('count'), tx = this.LINES[L].text, w = ['One', 'Two', 'Three', 'Four', 'Five'][i]; return this.S[L] + this.C[L][tx.indexOf(w)]; },
  heroAt(t) { const g = this.T.go + 1.5; return this.heroWalking(t, Math.PI * (1 - this.up(t, g - 0.5, 0.6)) * 0.98); },
  track() {
    const T = this.T; return [[0, 'lean'], [this.S_('hold') + 0.1, 'shoulder', 0.5], [this.cnt(0) - 0.45, 'shoulder'], [this.cnt(0), 'point', 0.4], [this.cnt(4) + 0.7, 'point'], [this.cnt(4) + 1.4, 'shoulder', 0.7],
      [T.alone - 1.6, 'shoulder'], [T.alone - 0.6, 'lean', 0.9]];
  },
  look() { return 'E'; },
  // each looks up as their number is said
  pose(k, t, C) { const p = A2S.idle(k), i = YARD_ORDER.indexOf(k), n = this.ev(t, this.cnt(i) - 0.05, this.cnt(i) + 0.35, 0.12, 0.3); p.tip -= 5 * n; p.drop -= n; return A2S.go(this, k, p, C, t); },
  camera(t) {
    // (along with the hero till he has said it, and then back to the old man on his own)
    const T = this.T, c0 = this.cnt(0), c4 = this.cnt(4), say = this.li('first') >= 0, f0 = Math.max(T.go + 2.4, say ? this.S_('first') - 0.2 : 0), f1 = Math.max(f0 + 0.3, say ? this.E_('first') - 0.5 : T.alone - 0.7);
    return A2S.cam([[0, { x: 296, y: 216, z: 1.75 }], [c0 - 0.5, { x: 246, y: 224, z: 2.3 }], [c4 + 0.3, { x: 330, y: 224, z: 2.3 }], [this.S_('no') - 0.2, { x: 270, y: 222, z: 2.1 }],
      [T.go + 0.8, { x: 300, y: 222, z: 2.0 }], [f0, { x: 346, y: 228, z: 1.75 }], [f1, { x: 354, y: 228, z: 1.75 }], [T.alone + 1.3, { x: 236, y: 200, z: 2.0 }], [this.len, { x: 250, y: 190, z: 1.9 }]], t);
  },
  sounds() { this.cue('tap', this.S_('hold') - 0.2, 'ting'); this.cue('go', this.T.go, 'step'); this.cue('go2', this.T.go + 1.5, 'step'); },
});

const FiveBackScene = Object.assign(Object.create(YardScene), {
  prep2() {
    YardScene.prep2.call(this);
    const n = this.kinds.length + 1;
    if (n === 5) return;
    // Keep the last arrival separate. Only the outward trip requires all five.
    const numbers = ['One.', 'Two.', 'Three.', 'Four.'];
    const solo = {
      walk: 'It takes four days to walk home. The old man is waiting by the gate.',
      count: "There you are.",
      five: "I was starting to worry.",
      bed: "Have you been out here all night?",
      lingers: "Most of it. Come on, let's get you to bed.",
    };
    const words = n === 1 ? solo : { count: numbers.slice(0, n - 1).join(' '), five: numbers[n - 1] };
    this.SCRIPT = this.SCRIPT.map(l => words[l.id] ? { ...l, text: words[l.id] } : l);
  },
  LINES0: [
    { id: 'walk', text: 'It takes four days to walk home. Nobody has said much since yesterday.' },
    { id: 'count', who: 'master', mood: 'lesson', text: 'One. Two. Three. Four.', hold: 0.5 },
    { id: 'five', who: 'master', mood: 'impressed', friends: { hero: 'breath' }, text: 'Five.' },
    { id: 'dragon', who: 'mage', mood: 'worried', friends: { duelist: 'bow' }, cueWord: "dragon", text: "I wrote down what happened to the dragon. Do you want to hear it?" },
    { id: 'instead', who: 'duelist', mood: 'worried', need: 'mage', text: "Sophie, you fell asleep twice trying to read it to me." },
    { id: 'awake', who: 'mage', need: 'duelist', mood: 'flustered', text: "I was looking for my place.", friends: { hero: 'soft' }, cueWord: 'place' },
    { id: 'read', who: 'master', mood: 'neutral', need: 'mage', text: "I do. Come and read it to me at breakfast." },
    { id: 'bed', who: 'healer', mood: 'tired', text: "I'm going to bed. I could fall asleep standing here.", alt: ['archer','duelist','mage','hero'] },
    { id: 'lingers', who: 'master', mood: 'neutral', text: "You too, {hero}." },
    { id: 'alone', who: 'hero', mood: 'worried', text: "Just a minute. I wanted to ask you something." },
    { id: 'hand', who: 'hero', mood: 'neutral', cueWord: "hand", text: 'Did anybody ever tell you about the hand?' },
    { id: 'where', who: 'master', mood: 'neutral', text: 'What hand?' },
    { id: 'there', who: 'hero', mood: 'neutral', text: 'The one up in the sky. It had hold of the wound. It was pulling it open.' },
    { id: 'what', who: 'hero', mood: 'worried', text: 'Have you seen it?' },
    { id: 'rest', who: 'master', mood: 'sigh', text: 'How close did you get?' },
    { id: 'know', who: 'hero', mood: 'worried', text: 'I asked you first.' },
    { id: 'go', who: 'master', mood: 'neutral', text: 'I heard you. Sit down, will you? You\'re swaying.' },
  ],
  timing() {
    const T = this.T, IN = { hero: 0, mage: 0.7, duelist: 1.5, archer: 2.3, healer: 3.0 }, V = 62;
    const inP = k => [[700, YDP.row[k][1] + 8], [520, YDP.row[k][1] + 4], YDP.row[k]];
    // they come in with the hero first; the last number waits for the last of them to stop
    T.in = -2.2; const at = k => T.in + IN[k] + this.walkLen(inP(k), V);
    this.wait = (i, t) => {
      const id = this.SCRIPT[i].id;
      if (i === 0) return Math.max(t, 1.5);
      if (id === 'count') return Math.max(t, at('hero') - 0.6);
      if (id === 'five') return Math.max(t + 0.3, at(this.kinds.at(-1) || 'hero') + 0.1);
      if (id === 'dragon') return t + 0.4;
      if (id === 'lingers') return t + 1.4;
      if (id === 'hand') return t + 0.5;
      if (id === 'where') return t + 0.4;
      if (id === 'what') return t + 0.9;
      if (id === 'rest') return t + 2.0;
      if (id === 'go') return t + 0.5;
      return t + 0.2;
    };
    this.times(0, 0);
    T.off = this.E_('bed') + 0.1; T.sky = this.S_('there') + 0.1; T.msky = this.S_('what') + 0.5; T.mback = this.S_('rest') - 0.35; T.go = this.E_('go') + 0.2;
    // (past the two of them, in front, and out to the left)
    const out = k => { const [x, y] = YDP.row[k]; return [[x, y], [x - 50, y + 16], [180, 272], [60, 274], [-60, 276]]; };
    this.PATHS = {}; YARD_ORDER.forEach((k, i) => { this.PATHS[k] = [[T.in + IN[k], inP(k), V, -1], [k === 'hero' ? T.go : T.off + [0, 0, 0.5, 0.9, 1.5][i], out(k), k === 'hero' ? 34 : 46, -1]]; });
    T.alone = T.go + 4.6; this.out = T.alone + 2.6; this.len = this.out + 1.3;
  },
  heroAt(t) {
    const T = this.T, up = this.ev(t, T.sky - 0.3, this.S_('rest') + 0.2, 0.7, 0.7);
    const h = this.heroWalking(t, lerp(Math.PI * 0.98, Math.PI * 0.4, up));
    // (his arm up at the hole as he says where)
    const pt = this.ev(t, T.sky, this.E_('there') + 0.1, 0.45, 0.5);
    if (pt > 0) h.p = Object.assign({}, poseMix(h.p, this.flat(this.heroStride(0, 0).st, { f: 17, s: 9, u: 104 }, this.SIDE_L, 0), pt));
    h.p.leanF += 0.03 * (1 - up);
    return h;
  },
  track() {
    const T = this.T; return [[0, 'lean'], [this.S_('count') - 0.1, 'shoulder', 0.5], [this.E_('five'), 'shoulder'], [this.E_('five') + 0.7, 'lean', 0.7], [T.msky, 'lean'], [T.msky + 0.5, 'shoulder', 0.5], [T.mback, 'shoulder'], [T.mback + 0.6, 'lean', 0.6],
      [this.S_('go') - 0.1, 'lean'], [this.S_('go') + 0.4, 'open', 0.5], [this.E_('go') - 0.2, 'open'], [this.E_('go') + 0.6, 'lean', 0.7]];
  },
  look(t) { const T = this.T; return (t > T.msky + 0.2 && t < T.mback) || t > T.alone - 1.0 ? 'SE' : 'E'; },
  pose(k, t, C) {
    const p = A2S.idle(k); p.tip += 4; p.lean += 1;          // (worn out: heads low)
    const say = { mage: 'dragon', healer: 'bed' }[k]; if (say) p.tip -= 7 * this.ev(t, this.S_(say), this.E_(say), 0.2, 0.4);
    return A2S.go(this, k, p, C, t);
  },
  camera(t) {
    const T = this.T, W = { x: 372, y: 118, z: 1.35 };
    return A2S.cam([[0, { x: 470, y: 214, z: 1.6 }], [this.S_('count') - 0.2, { x: 268, y: 222, z: 2.0 }], [this.S_('five'), { x: 318, y: 222, z: 2.0 }], [this.E_('five'), { x: 290, y: 222, z: 2.0 }], [T.off + 0.5, { x: 282, y: 222, z: 2.0 }],
      [this.S_('hand') - 0.3, { x: 234, y: 220, z: 2.6 }], [T.sky - 0.1, { x: 234, y: 220, z: 2.6 }], [T.sky + 1.5, W], [this.S_('what') - 0.3, W], [this.S_('what') + 0.9, { x: 232, y: 218, z: 2.5 }], [T.go, { x: 230, y: 220, z: 2.5 }],
      [T.alone - 1.2, { x: 224, y: 214, z: 2.2 }], [this.len, { x: 340, y: 128, z: 1.4 }]], t);
  },
  sounds() { const T = this.T; this.cue('in', 0.8, 'step'); this.cue('in2', 2.2, 'step'); this.cue('off', T.off, 'step'); this.cue('go', T.go, 'step'); },
});

// ================================================================= ASH (the first stop of area 2)
// They come over the hill and see the steppe. Embers come down on it like snow. The archer gets down and looks at the
// ground. The hero takes his sword out, and the embers near it stop falling and go to it.
const FSP = { hero: [306, 262], mage: [266, 276], duelist: [334, 246], archer: [384, 258], healer: [226, 262] };
const FirstAshScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'over', text: 'Four days out, the road comes over a hill, and that\'s the end of the grass.' },
    { id: 'snow', who: 'mage', mood: 'surprised', text: 'Is that snow?' },
    { id: 'hoods', who: 'healer', mood: 'worried', friends: { mage: 'recoil' }, text: "Embers. Don't let them get in your hair.", alt: ['archer', 'hero'] },
    { id: 'far', who: 'duelist', mood: 'neutral', text: 'Everything\'s burnt. How far does it go?' },
    { id: 'map', who: 'mage', mood: 'worried', friends: { hero: 'tilt' }, cueWord: "sheep", text: "The map says it's all fields from here. There's little sheep drawn on it." },
    { id: 'old', who: 'duelist', mood: 'neutral', text: 'How old is that map?', need: ['duelist', 'mage'] },
    { id: 'really', who: 'mage', mood: 'flustered', friends: { healer: 'soft' }, cueWord: "old", text: '...Really old.', need: ['duelist', 'mage'] },
    { id: 'quiet', who: 'healer', mood: 'worried', text: 'Tess? What are you looking for down there?', need: ['healer', 'archer'] },
    { id: 'tracks', who: 'archer', mood: 'neutral', friends: { healer: 'bow' }, text: "I can't find a single track in all this ash. Not even a bird's." },
    { id: 'marks', who: 'mage', mood: 'worried', need: 'archer', text: "Wait. Where are ours?" },
    { id: 'ours', who: 'archer', mood: 'worried', need: 'mage', text: "Just behind you. See how fast they're filling in?", friends: { mage: 'look', duelist: 'look' }, cueWord: 'behind' },
    { id: 'doing', who: 'mage', mood: 'worried', friends: { healer: 'lean' }, text: "{hero}, is your hand all right? You keep changing your grip.", alt: ['duelist', 'healer', 'archer', 'hero'] },
    { id: 'hot', who: 'hero', mood: 'worried', friends: { archer: 'look' }, cueWord: "hot", text: "It's the sword. It's getting hot." },
    { id: 'going', who: 'mage', mood: 'surprised', friends: { duelist: 'look' }, cueWord: 'embers', text: "Look at the embers! They're all going straight for it.", alt: ['healer', 'duelist', 'archer'] },
    { id: 'never', who: 'hero', mood: 'worried', text: 'It\'s never done that.' },
    { id: 'away', who: 'duelist', mood: 'neutral', text: 'So maybe put it away?', alt: ['healer'] },
    { id: 'dont', who: 'archer', mood: 'determined', friends: { hero: 'recoil' }, cueWord: "coming", text: "Don't. Something's coming.", alt: ['mage', 'hero'] },
  ],
  prep2() {
    this.kinds = ['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k));
    const solo = !this.kinds.length, away = this.SCRIPT.some(l => l.id === 'away');
    this.SCRIPT = this.SCRIPT.map(l => {
      if (l.id === 'dont') return { ...l, text: away ? l.text : "Something's coming.", friends: l.who === 'hero' ? {} : l.friends };
      if (!solo) return l;
      if (l.id === 'hoods') return { id: 'hoods', text: 'Embers fall like snow on the road ahead.' };
      if (l.id === 'doing') return { id: 'doing', text: 'He shifts his grip twice in as many steps.' };
      if (l.id === 'never') return { ...l, text: "Why are they all coming straight for my sword?" };
      return l;
    });
  },
  field() { return 'steppe'; },
  inPath(k) { const [x, y] = FSP[k]; return [[-40 - (306 - x) * 0.5, y + 4], [x * 0.5, y + 3], [x, y]]; },
  timing() {
    const T = this.T, V = 58; T.in = 0.5;
    T.late = { archer: 0, duelist: 0.5, hero: 0.8, mage: 1.3, healer: 1.8 };
    T.there = Math.max(...['hero'].concat(this.kinds).map(k => T.in + T.late[k] + this.walkLen(this.inPath(k), V)));
    this.wait = (i, t) => {
      const id = this.SCRIPT[i].id;
      if (i === 0) return Math.max(t, 1.9);
      if (i === 1) return Math.max(t + 0.3, T.there - 1.2);
      if (id === 'quiet') return t + 1.0;
      if (id === 'doing') return t + 2.2;
      if (id === 'going') return t + 0.5;
      if (id === 'dont') return t + 0.35;
      return t + 0.2;
    };
    this.times(0, 0); this.V = V;
    // Give Sophie time to follow Tess's gaze before Ash draws the sword.
    T.prints = this.here('mage') && this.here('archer') ? this.S_('ours') : Infinity;
    const q = this.here('archer') && isFinite(this.S_('quiet')) ? this.S_('quiet') : this.S_('tracks');
    T.kneel = isFinite(q) ? q - 1.1 : 1e9; T.draw = this.S_('doing') - 1.5; T.rise = this.S_('dont') - 0.35;
    const e = this.E[this.E.length - 1]; this.out = e + 0.9; this.len = this.out + 1.0;
  },
  place(k, t) {
    const w = this.walk(t, this.T.in + this.T.late[k], this.inPath(k), this.V);
    const lookBack = k === 'mage' && t >= this.T.prints + 0.42 && t < this.T.draw - 0.15;
    return this.at0([w.x, w.y], lookBack ? -1 : 1, w);
  },
  pose(k, t, C) {
    const T = this.T, p = A2S.idle(k);
    if (k === 'archer') {          // (down on one knee with her hand near the ground; up again, bow ready, at the end)
      const dn = this.ev(t, T.kneel, T.rise, 0.8, 0.35), r = this.up(t, T.rise + 0.1, 0.4);
      p.drop += 8 * dn; p.lean += 9 * dn; p.tip += 10 * dn;
      return A2S.go(this, k, r > 0 ? Object.assign({}, poseMix(p, Object.assign({}, ARCH_POSES.ready), r)) : p, C, t);
    }
    if (k === 'mage') p.tip -= 8 * this.ev(t, this.S_('snow') - 0.5, this.E_('snow') + 0.4, 0.4, 0.5);
    if (k === 'mage' && Number.isFinite(T.prints)) {
      const down = this.ev(t, T.prints + 0.52, T.draw - 0.56, 0.42, 0.34);
      p.tip += 11 * down; p.lean += 7 * down;
    }
    if (k === 'duelist') { const g = this.up(t, T.rise + 0.35, 0.35); if (g > 0) return A2S.go(this, k, Object.assign({}, poseMix(p, castPose(Object.assign({}, DUEL_POSES.guard, { adv: 0 })), 0.8 * g)), C, t); }
    return A2S.go(this, k, p, C, t);
  },
  smearOf() { return null; },
  heroAt(t) {
    const T = this.T, w = this.walk(t, T.in + T.late.hero, this.inPath('hero'), this.V), S = this.heroStride(w.gone, w.on);
    const stand = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on), sw = Math.sin(TAU * S.ph); stand.hRf += 2 * w.on * sw; stand.hLf -= 2 * w.on * sw;
    const ST = GC.stn(15, 0, 1, 0, [4, -3], [-4, 3]);
    const HILT = this.flat(GC.stn(15, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.08, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    const HIGH = this.flat(ST, { f: 13, s: 5, u: 72 }, this.SIDE_L, 0.02, { bYaw: 0.15, bPitch: 0.95 });
    const EASE = this.flat(ST, { f: 11, s: 7, u: 62 }, this.SIDE_L, 0.1, { bYaw: 0.1, bPitch: 0.25 });
    const p = Object.assign({}, this.keys([[0, stand], [T.draw - 0.4, stand], [T.draw, HILT, 0.4], [T.draw + 0.65, HIGH, 0.65], [T.rise + 0.2, HIGH], [T.rise + 0.6, EASE, 0.4]], t));
    p.stt += Math.sin(t * TAU / 3.4) * 0.3;
    // He adjusts his grip twice before anyone asks about his hand.
    const hot = this.ev(t, T.draw + 0.56, T.draw + 0.78, 0.13, 0.22)
      + 0.72 * this.ev(t, T.draw + 1.08, T.draw + 1.27, 0.12, 0.25);
    p.hRu -= 5 * hot; p.hRf -= 3 * hot; p.bPitch -= 0.18 * hot;
    this.drawn = t >= T.draw;
    return { x: w.x, y: w.y, ang: 0, p, sheathed: !this.drawn };
  },
  actors(t) { const A = [{ k: 'hero', at: null, st: this.heroSprite(t), a: 1 }]; A[0].at = this.P.hero; for (const k of this.kinds) A.push(this.castSprite(k, t)); return A.filter(Boolean); },
  emberAt() { return AshMaskScene.emberAt.call(this); },
  pull(t) { return this.up(t, this.T.draw + 0.9, 2.2); },
  // the embers coming down: slow, swaying, each with its own fall. Where they land they glow a moment and go out
  drawFloor(q, t) {
    if (Number.isFinite(this.T.prints) && t > this.T.there) {
      // Shallow boot marks behind Sophie. The oldest fill first.
      q.save();
      q.fillStyle = '#572120';
      const [x, y] = FSP.mage;
      for (let i = 0; i < 5; i++) {
        const left = x - 17 - 13 * i, top = y + (i % 2 ? -3 : 1);
        q.globalAlpha = 0.67 * (1 - this.up(t, this.T.prints + 2 - i * 0.65, 3.2));
        q.fillRect(left, top, 3, 2); q.fillRect(left + 4, top, 5, 2);
      }
      q.restore();
    }
    for (let i = 0; i < 70; i++) {
      const per = 5 + 5 * hash2(i, 1, 411), u = ((t / per + hash2(i, 2, 411)) % 1 + 1) % 1, n = Math.floor(t / per + hash2(i, 2, 411));
      if (u > 0.5) continue;
      q.fillStyle = u < 0.12 ? '#ffb04a' : u < 0.3 ? '#c8501a' : '#5a1c14'; q.fillRect(Math.round(AW * hash2(i, n, 412)), Math.round(206 + 130 * hash2(i, n, 413)), 1, 1);
    }
  },
  drawFx(q, t) {
    const g = this.drawn ? this.emberAt() : null, pk = g ? this.pull(t) : 0;
    for (let i = 0; i < 150; i++) {
      const z = hash2(i, 3, 415), per = lerp(17, 8, z), u = ((t / per + hash2(i, 2, 415)) % 1 + 1) % 1, n = Math.floor(t / per + hash2(i, 2, 415));
      let x = AW * hash2(i, n, 416) + 14 * Math.sin(t * (0.5 + 0.5 * z) + i) + 20 * u, y = -10 + lerp(230, 350, z) * u;
      if ((z < 0.4 && y > 190) || Math.floor(t * 8 + i) % 11 === 0) continue;
      q.fillStyle = z > 0.75 ? (hash2(i, 7, 415) < 0.4 ? '#ffe0a0' : '#ffb04a') : z > 0.4 ? '#f47a1c' : '#a8401c';
      q.fillRect(Math.round(x), Math.round(y), 1, 1); if (z > 0.85) { q.fillStyle = '#c8501a'; q.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
    }
    if (pk <= 0) return;
    // the ones near the sword: drifting in from all round, faster the closer they get, and into the blade
    for (let i = 0; i < 46; i++) {
      const per = 2.2 + 1.6 * hash2(i, 1, 417), b = t / per + hash2(i, 2, 417), u = b - Math.floor(b), n = Math.floor(b); if (hash2(i, 5, 417) > pk) continue;
      const a = TAU * hash2(i, n, 418), r = (34 + 70 * hash2(i, n, 419)) * (1 - u * u), x = g.x + Math.cos(a + 1.3 * u) * r, y = g.y - 6 + Math.sin(a + 1.3 * u) * r * 0.75;
      if (u < 0.1 && i % 2) continue;
      q.fillStyle = u > 0.85 ? '#fff0b0' : u > 0.5 ? '#ffb04a' : '#f47a1c'; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (u > 0.4) { const u2 = u - 0.03, r2 = (34 + 70 * hash2(i, n, 419)) * (1 - u2 * u2); q.fillStyle = '#c8501a'; q.fillRect(Math.round(g.x + Math.cos(a + 1.3 * u2) * r2), Math.round(g.y - 6 + Math.sin(a + 1.3 * u2) * r2 * 0.75), 1, 1); }
    }
  },
  glows(t) { const g = this.drawn && this.emberAt(), k = g ? this.pull(t) : 0; return g ? [{ x: g.x, y: g.y, r: 8 + 14 * k, col: [255, 140, 60], a: 0.1 + 0.3 * k * (0.85 + 0.15 * Math.sin(t * 5)) }] : []; },
  lights(t) { const g = this.drawn && this.emberAt(), k = g ? this.pull(t) : 0; return k > 0.02 ? [{ x: g.x, y: g.y, r: 60, col: [255, 140, 60], a: 0.4 * k }] : []; },
  focusAt() { return 520; },
  camera(t) {
    const T = this.T, q = Math.min(T.kneel, T.draw - 1.5);
    const K = [[0, { x: 380, y: 96, z: 1.5 }], [1.2, { x: 372, y: 100, z: 1.5 }], [T.there - 0.6, { x: 318, y: 196, z: 1.45 }], [q - 0.2, { x: 318, y: 204, z: 1.55 }]];
    if (T.kneel < 1e8) K.push([T.kneel + 0.9, { x: 358, y: 228, z: 2.2 }], [this.E_('tracks') + 0.1, { x: 358, y: 228, z: 2.2 }]);
    if (Number.isFinite(T.prints)) {
      const both = { x: 295, y: 248, z: 2 };
      K.push([this.S_('marks') + 0.95, both], [T.draw - 0.8, both]);
    }
    K.push([T.draw + 0.7, { x: 310, y: 222, z: 2.5 }], [T.rise, { x: 312, y: 221, z: 2.6 }], [T.rise + 0.9, { x: 352, y: 206, z: 1.6 }], [this.len, { x: 372, y: 204, z: 1.5 }]);
    return A2S.cam(K, t);
  },
  sounds() { const T = this.T; this.cue('in', T.in + 1.2, 'step'); this.cue('in2', T.in + 2.4, 'step'); this.cue('draw', T.draw, 'ting'); this.cue('lit', T.draw + 1.2, 'ignite'); this.cue('up', T.rise, 'step'); },
});

// ================================================================= HER GROUND (before the nest)
// The top of the storm. The nest, and nobody in it. She goes over them in the cloud: they only see her when the
// lightning is behind her. The archer reads the cut on her face; it was his.
const HGP = { hero: [300, 262], mage: [256, 272], duelist: [334, 246], archer: [276, 240], healer: [226, 252] };
const NestGroundScene = Object.assign(Object.create(SceneC), {
  LINES0: [
    { id: 'top', text: 'The path stops at the top of the storm. Something dragged whole trees up here and made a nest out of them.' },
    { id: 'swords', who: 'duelist', mood: 'surprised', friends: { mage: 'lean' }, cueWord: "swords", text: 'There are swords in it. And shields. A lot of them.', alt: ['mage', 'archer', 'healer', 'hero'] },
    { id: 'eleven', who: 'hero', mood: 'neutral', friends: { healer: 'bow' }, text: 'Eleven.' },
    { id: 'count', who: 'healer', mood: 'worried', text: 'You can stop counting, {hero}.' },
    { id: 'stopped', who: 'hero', mood: 'worried', need: 'healer', text: 'I did. There are more over there.', friends: { healer: 'bow' }, cueWord: 'more' },
    { id: 'where', who: 'mage', mood: 'worried', text: "If this is her nest, where's...", alt: ['hero'] },
    { id: 'up', who: 'archer', mood: 'neutral', friends: { mage: 'recoil' }, text: "She's right above us. She's been there since the last ledge.", alt: ['duelist', 'healer', 'hero'] },
    { id: 'eye', who: 'archer', mood: 'neutral', text: 'She keeps her left side turned away. Somebody cut her across the eye.' },
    { id: 'me', who: 'hero', mood: 'neutral', friends: { archer: 'look' }, cueWord: "me", text: 'That was me.', need: ['archer'] },
    { id: 'shrine', who: 'mage', mood: 'worried', friends: { hero: 'look' }, cueWord: "shrine", text: "That's the one from the shrine? I thought she was all right.", need: ['mage', 'archer'] },
    { id: 'regret', who: 'hero', mood: 'worried', need: ['mage','archer'], text: "So did I. She flew off so fast.", friends: { mage: 'bow' }, cueWord: 'flew' },
    { id: 'lower', who: 'mage', mood: 'worried', need: 'archer', text: "Could we go round? She might let us past if we stay away from the nest." },
    { id: 'knows', who: 'archer', mood: 'worried', text: "She's watching the path behind us, too. That's the way we'd have to go." },
    { id: 'house', who: 'duelist', mood: 'worried', text: "She's watching me. I move, she moves." },
    { id: 'healer', who: 'healer', mood: 'stern', text: "Back up slowly. Stay where I can see you.", alt: ['archer', 'mage', 'hero'] },
    { id: 'here', who: 'archer', mood: 'surprised', text: 'She\'s turning!', alt: ['mage', 'duelist', 'healer', 'hero'] },
  ],
  prep2() {
    this.kinds = ['mage', 'duelist', 'archer', 'healer'].filter(k => this.here(k));
    if (!this.kinds.length) this.SCRIPT = this.SCRIPT.map(l => {
      if (l.id === 'up') return { id: 'up', text: 'A shadow passes over the nest. She circles back, right over his head.' };
      if (l.id === 'healer') return { ...l, text: "Easy. I'm going back the way I came." };
      return l;
    });
  },
  field() { return 'nest'; },
  inPath(k) { const [x, y] = HGP[k]; return [[-40 - (334 - x) * 0.5, y + 10], [x * 0.5, y + 6], [x, y]]; },
  timing() {
    const T = this.T, V = 52; this.V = V; T.in = 0.2; T.late = { duelist: 0, hero: 0.4, archer: 0.9, mage: 1.2, healer: 1.8 };
    T.there = Math.max(...['hero'].concat(this.kinds).map(k => T.in + T.late[k] + this.walkLen(this.inPath(k), V)));
    this.wait = (i, t) => {
      const id = this.SCRIPT[i].id;
      if (i === 0) return Math.max(t, 2.0);
      if (id === 'swords') return Math.max(t + 0.3, T.there - 0.8);
      if (id === 'up') return t + 1.9;
      if (id === 'eye') return t + 0.2;
      if (id === 'me') return t + 0.9;
      if (id === 'here') return t + 1.3;
      return t + 0.2;
    };
    this.times(0, 0);
    T.f1 = this.S_('up') - 1.5; T.f2 = isFinite(this.S_('eye')) ? this.S_('eye') + 0.9 : T.f1 + 4; T.f3 = this.S_('here') - 0.9;
    T.retreat = this.S_('healer') + 0.3;
    T.draw = this.S_('here') - 0.2; T.f4 = this.E_('here') + 0.15;
    this.out = T.f4 + 0.9; this.len = this.out + 0.8;
  },
  approach(k, t) {
    const T = this.T, back = T.retreat + T.late[k] * 0.22;
    if (t <= back) return this.walk(t, T.in + T.late[k], this.inPath(k), this.V);
    const [x, y] = HGP[k], w = this.walk(t, back, [[x, y], [x - 13, y + 1]], 14);
    // Keep looking up at her while taking one step back.
    return { ...w, gone: -w.gone };
  },
  place(k, t) { const w = this.approach(k, t); return this.at0([w.x, w.y], 1, w); },
  pose(k, t, C) {
    const T = this.T, p = A2S.idle(k), look = Math.max(this.ev(t, T.f1 + 0.15, T.f2 + 2.2, 0.35, 0.6), this.up(t, T.f3 + 0.1, 0.3)), r = this.up(t, T.draw + 0.1 * k.length / 4, 0.4);
    p.tip -= 12 * look; p.lean -= 2 * look;          // (all of them looking up)
    if (r <= 0) return A2S.go(this, k, p, C, t);
    const G = k === 'archer' ? ARCH_POSES.ready : k === 'healer' ? HEAL_POSES.raise : k === 'mage' ? (MAGE_POSES.gather || MAGE_POSES.ready) : castPose(Object.assign({}, DUEL_POSES.guard, { adv: 0 }));
    return A2S.go(this, k, Object.assign({}, poseMix(p, Object.assign({}, G), r)), C, t);
  },
  smearOf() { return null; },
  heroAt(t) {
    const T = this.T, w = this.approach('hero', t), S = this.heroStride(w.gone, w.on);
    const stand = this.flat(S.st, this.SIDE, this.SIDE_L, 0.04 + 0.06 * w.on), sw = Math.sin(TAU * S.ph); stand.hRf += 2 * w.on * sw; stand.hLf -= 2 * w.on * sw;
    const HILT = this.flat(GC.stn(15, 0, 1, 0, [3, -4], [-3, 4]), { f: 5, s: -5, u: 58 }, this.SIDE_L, 0.1, { bYaw: 3.0, bPitch: -0.6, twist: 0.25 });
    const EASE = this.flat(GC.stn(15, 0, 1, 0, [4, -3], [-4, 3]), { f: 12, s: 6, u: 62 }, this.SIDE_L, 0.12, { bYaw: 0.1, bPitch: 0.35 });
    const p = Object.assign({}, this.keys([[0, stand], [T.draw - 0.35, stand], [T.draw, HILT, 0.35], [T.draw + 0.45, EASE, 0.45]], t));
    p.stt += Math.sin(t * TAU / 3.4) * 0.3; this.drawn = t >= T.draw;
    return { x: w.x, y: w.y, ang: 0, p, sheathed: !this.drawn };
  },
  actors(t) { return FirstAshScene.actors.call(this, t); },
  // ---- her, up in the cloud. Each pass: when the lightning goes, where she is then and how big, which way she flies
  passes() {
    const T = this.T;
    return [{ t: T.f1, x: 250, y: 96, s: 0.55, v: 60, dir: 1, yv: -4 }, { t: T.f2, x: 420, y: 92, s: 0.9, v: -34, dir: -1, yv: 4 }, { t: T.f3, x: 190, y: 118, s: 0.5, v: 80, dir: 1, yv: -6 }, { t: T.f4, x: 372, y: 92, s: 1.1, v: -60, dir: -1, yv: 30, grow: 0.7 }];
  },
  flash(u) { return u < 0 || u > 1.15 ? 0 : u < 0.05 ? u / 0.05 : u < 0.14 ? 1 : u < 0.2 ? 0.35 : u < 0.5 ? 0.95 : Math.pow(1 - (u - 0.5) / 0.65, 1.5); },
  motherSt(t) {
    const S = this.mem.mom = this.mem.mom || { st: {}, m: {}, c: document.createElement('canvas') }, n = Math.floor(t * 30);
    if (S.n === n) return S;
    S.n = n;
    // a wingbeat: a hard stroke down, a slower one up, her body riding up on the stroke
    const u = (n / 30 / 1.05) % 1, dn = u < 0.36 ? smooth(u / 0.36) : 1 - smooth((u - 0.36) / 0.64);
    const p = nmPose({ yaw: 18, hov: 40 + 12 * dn, gr: 0, lean: -4 - 5 * dn, wing: lerp(78, 226, dn), wingF: lerp(10, -22, dn), spread: lerp(0.7, 1, dn), neck: 0.3, look: 12, mouth: 0.2, tailA: 0.15 + 0.25 * dn, crest: 0.8, kb: 1 });
    ART.nestMother.draw(p, S.st, {});
    S.f = false; return S;
  },
  drawFx(q, t) {
    for (const P of this.passes()) {
      const u = t - P.t, k = this.flash(u); if (k < 0.03) continue;
      const x = P.x + P.v * u, y = P.y + P.yv * u, s = P.s * (1 + (P.grow || 0) * Math.max(0, u)), R = 95 + 90 * P.s;
      // the cloud lit up from behind her
      q.save(); q.beginPath(); q.rect(0, 0, AW, 178); q.clip();
      const G = q.createRadialGradient(x, y, 4, x, y, R); G.addColorStop(0, `rgba(214,212,255,${0.95 * k})`); G.addColorStop(0.3, `rgba(140,134,236,${0.7 * k})`); G.addColorStop(0.65, `rgba(70,64,150,${0.35 * k})`); G.addColorStop(1, 'rgba(40,36,96,0)');
      q.fillStyle = G; q.fillRect(0, 0, AW, 178); q.restore(); q.save();          // (only the cloud stops at the hills: she is this side of them)
      // her, black against it, a little of her own colour left in
      const S = this.motherSt(t), st = S.st, c = S.c, w = Math.ceil(st.w * s), h = Math.ceil(st.h * s);
      if (!S.f) { S.f = true; c.width = st.w; c.height = st.h; const g = c.getContext('2d'); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(5,4,16,0.74)'; g.fillRect(0, 0, st.w, st.h); }
      q.globalAlpha = Math.min(1, k * 1.5); q.imageSmoothingEnabled = false;
      q.translate(Math.round(x), Math.round(y)); if (P.dir > 0) q.scale(-1, 1); q.drawImage(c, -w / 2, -h / 2, w, h);
      q.restore();
      // a fork of lightning off to one side of her, gone in a blink
      if (u > 0.03 && u < 0.3 && !(u > 0.14 && u < 0.2)) {
        let bx = x + (P.dir > 0 ? 60 : -70) * P.s, by = 0; const sd = Math.round(P.t * 10);
        while (by < 176) { const nx = bx + (hash2(by, sd, 421) - 0.5) * 16, ny = by + 9; for (let j = 0; j <= 9; j++) { const xx = Math.round(lerp(bx, nx, j / 9)); q.fillStyle = '#a89cff'; q.fillRect(xx - 1, Math.round(by + j), 3, 1); q.fillStyle = '#ffffff'; q.fillRect(xx, Math.round(by + j), 1, 1); } bx = nx; by = ny; }
      }
    }
  },
  lights(t) { const out = []; for (const P of this.passes()) { const k = this.flash(t - P.t); if (k > 0.03) out.push({ x: P.x, y: 240, r: 420, col: [170, 168, 255], a: 0.75 * k }); } return out; },
  focusAt() { return 520; },
  camera(t) {
    const T = this.T, c = A2S.cam([[0, { x: 470, y: 150, z: 1.6 }], [1.6, { x: 462, y: 152, z: 1.6 }], [T.there - 0.4, { x: 400, y: 200, z: 1.3 }], [this.S_('where') - 0.2, { x: 392, y: 200, z: 1.35 }], [T.f1 - 0.1, { x: 312, y: 150, z: 1.4 }], [T.f2 + 1.2, { x: 330, y: 146, z: 1.45 }],
      [T.f2 + 2.4, { x: 292, y: 222, z: 2.0 }], [this.S_('here') - 1.4, { x: 292, y: 222, z: 2.0 }], [T.f3 + 0.2, { x: 300, y: 168, z: 1.5 }], [T.f4 + 0.4, { x: 320, y: 150, z: 1.3 }], [this.len, { x: 330, y: 150, z: 1.25 }]], t);
    for (const P of this.passes()) { const u = t - P.t - 0.35; if (u > 0 && u < 0.7) { const a = 2.2 * P.s * (1 - u / 0.7); c.x += a * Math.sin(u * 60); c.y += a * Math.cos(u * 47); } }          // (the thunder)
    return c;
  },
  sounds() { const T = this.T; this.cue('in', T.in + 1.2, 'step'); this.cue('in2', T.in + 2.6, 'step'); ['f1', 'f2', 'f3', 'f4'].forEach(f => this.cue(f, T[f] + 0.3, 'huThunder')); this.cue('cry', T.f4 - 0.1, 'huCry'); this.cue('cry1', T.f1 + 0.9, 'huCry'); this.cue('draw', T.draw, 'ting'); },
});

Object.assign(ANIM_SCENES, { ashFirst: FirstAshScene, nestGround: NestGroundScene, ashMask: AshMaskScene, gateFive: GateFiveScene, fiveBack: FiveBackScene });
if (typeof Music !== 'undefined' && Music.SCENES) Object.assign(Music.SCENES, { ashMask: 'ember', fiveBack: 'lantern' });

// ================================================================= WHAT HE DIDN'T SAY (the camp after act 1)
// Only once he has sat at their fire (js/rival2-story.js: the sixth bowl).
if (typeof CAMP_SCENES !== 'undefined') {
  const NOT_SAID = { needs: ['mage', 'duelist', 'archer', 'healer'], lines: [
    { who: 'archer', mood: 'neutral', text: 'How much soup did you make the night he came over?' },
    { who: 'healer', mood: 'amused', text: "I thought there'd be enough for breakfast." },
    { who: 'duelist', mood: 'neutral', text: "Make a bit more tomorrow. In case he comes back." },
    { who: 'archer', mood: 'neutral', text: 'You wanted to hide the pot.' },
    { who: 'duelist', mood: 'worried', text: "Well, I didn't know he ate by himself every night." },
    { who: 'mage', mood: 'worried', text: "I keep thinking about what he asked you, {hero}. Does your sword ever say anything?" },
    { who: 'hero', mood: 'neutral', text: 'Why?' },
    { who: 'duelist', mood: 'smirk', text: "See? That's what he did to him, too." },
    { who: 'hero', mood: 'half', get text() { return Object.keys(Bank.story.emberSaid || {}).length
      ? "Sorry. I've heard things. I don't know if it's the sword."
      : "Sorry. No. Sometimes it gets warm, though."; } },
    { who: 'archer', mood: 'neutral', text: 'Do you talk to yours?' },
    { who: 'hero', mood: 'neutral', text: "I've said thank you a few times." },
    { who: 'mage', mood: 'determined', text: "Wait, when he said his got warm, was that when he talked to it?" },
    { who: 'hero', mood: 'neutral', text: 'When he ran his hand along it. What are you writing?' },
    { who: 'mage', mood: 'flustered', text: "It's not finished! I might have the whole thing wrong." },
    { who: 'hero', mood: 'half', text: "All right. Tell me when it's finished." },
    { who: 'archer', mood: 'neutral', text: "Here, Sophie. You can borrow my lamp." },
  ] };
  Object.defineProperty(CAMP_SCENES, 4, { configurable: true, enumerable: true, get: () => (Bank.story.rival2Bowl ? NOT_SAID : undefined) });
}

// ================================================================= THE NIGHT BEFORE (the last rest before the dragon)
// The camp is set in an old eggshell, half sunk in the ground with the grass grown into it, its top broken away to the
// sky. Each of them does what they do when they're nervous: the healer cooks, the girl reads her notes, the archer
// counts, the duelist talks, the hero goes quiet.
const NIGHT_BEFORE = [
  { who: 'healer', mood: 'surprised', text: 'My spoon just rattled right out of the pot.' },
  { who: 'hero', mood: 'worried', text: "The whole shell's shaking." },
  { who: 'mage', mood: 'worried', text: "I think that's the dragon breathing." },
  { who: 'duelist', mood: 'flustered', text: "Please tell me there's something in that book about how to kill one." },
  { who: 'mage', mood: 'neutral', text: '"I got quite close before it opened one eye."' },
  { who: 'duelist', mood: 'neutral', text: 'Then what?' },
  { who: 'mage', mood: 'worried', text: "I don't know. That's where he stopped writing.", friends: { duelist: 'bow' }, cueWord: 'stopped' },
  { who: 'archer', mood: 'neutral', text: 'Thirty-one arrows.' },
  { who: 'duelist', mood: 'neutral', text: 'Tess, you had thirty-one an hour ago.' },
  { who: 'archer', mood: 'sulking', text: 'I know. I\'m going to count them again.' },
  { who: 'healer', mood: 'worried', text: "{hero}? Your soup's going cold." },
  { who: 'hero', mood: 'neutral', text: "Hang on. I'm listening for it." },
  { who: 'mage', mood: 'worried', text: 'Can you hear it?' },
  { who: 'hero', mood: 'half', text: "Yeah. It's snoring." },
  { who: 'mage', mood: 'neutral', text: 'Is anyone actually going to sleep tonight?' },
  { who: 'archer', mood: 'neutral', text: "No. Want to help me count?" },
  { who: 'mage', mood: 'neutral', text: "Yeah. Start again, I missed the first few." },
];
// is this rest the last one before the dragon (the stop under his, in area 2's third act)
function nightBeforeStop(s) {
  if (!s || s.act !== 6 || s.actCamp || !s.at || !s.map || !s.map.nodes) return false;
  const n = s.map.nodes[s.at]; return !!(n && n.type === 'rest' && n.row === s.map.rows - 2);
}
if (typeof CampTalk !== 'undefined' && !CampTalk.arrive.night) {
  const ar0 = CampTalk.arrive;
  CampTalk.arrive = function (s) {
    ar0.call(this, s);
    if (!this.on && nightBeforeStop(s) && !Bank.story.campActNight && this.ORDER.every(k => this.here(s, k))) this.say(NIGHT_BEFORE.map(L => Object.assign({}, L)), 'Night');
  };
  CampTalk.arrive.night = true;
}

// ---- the shell, painted over the camp's own picture: we are inside it, looking at its back wall
const SHELL_RAMP = ['#0c0a16', '#1c1524', '#362a34', '#5e4c4a', '#927c66', '#c6ae8c', '#f0dcb4'];
const shellRim = (() => {
  const J = [];
  return x => {
    if (!J.length) { let q = 150; for (let i = 0; q < 500; i++) { J.push([q, (i % 2 ? 1 : -1) * (3 + 6 * hash2(i, 1, 3301))]); q += 8 + 13 * hash2(i, 2, 3301); } }
    let i = 0; while (i < J.length - 2 && x > J[i + 1][0]) i++;
    const [a, ya] = J[i], [b, yb] = J[i + 1], d = x - 336;
    return 170 + lerp(ya, yb, clamp((x - a) / (b - a), 0, 1)) - 0.0052 * d * d;
  };
})();
const shellFoot = x => 211 + 0.00135 * (x - 332) * (x - 332);
function shellCamp() {
  const M = CAMP.M, src = Camp.bg, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), P = new Uint32Array(im.data.buffer), W = c.width, H = c.height, F = CAMP.fire;
  const put = (x, y, col) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = PK(col); };
  const R = SHELL_RAMP, N = R.length - 1;
  const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi), h = (a, b) => hash2(a, b, s); return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); };
  // (the tent's door flap, under the wall's foot: grass from in front of it put there)
  for (let y = 215; y <= 229; y++) for (let x = 240; x <= 274; x++) P[(y + M) * W + x + M] = P[(y + 16 + M) * W + x - 30 + M];
  // the cracks down from the rim
  const CR = new Set();
  for (const [x0, n, s] of [[300, 26, 1], [352, 34, 2], [386, 24, 3], [246, 44, 4], [428, 46, 5]]) {
    let x = x0, y = Math.round(shellRim(x0));
    for (let i = 0; i < n; i++) { CR.add(Math.round(x) + ',' + y); y++; if (hash2(i >> 2, s, 3307) < 0.5) x += hash2(i >> 2, s, 3308) < 0.5 ? -0.8 : 0.8; }
  }
  for (let x = -M; x < AW + M; x++) {
    const rim = shellRim(x), foot = shellFoot(x) + 1.6 * (noise(x / 5, 1, 3303) - 0.5);
    // outside, over the rim: bare black hills against the night, where the camp's pines stood
    const ridge = 160 + 4 * Math.sin(x / 17) + 3 * noise(x / 7, 2, 3302);
    for (let y = Math.round(ridge); y < rim; y++) put(x, y, y - ridge < 1 ? '#3a1c22' : '#120a16');
    for (let y = Math.round(rim); y <= foot; y++) {
      const dx = (x - F.x) / 150, dy = (y - F.y + 6) / 92, warm = Math.pow(clamp(1 - Math.hypot(dx, dy), 0, 1), 1.15), d = (x - 332) / 118;
      // the bowl of it: the far sides turned to the fire, faint rings where it grew, a little mottling
      const ring = 0.05 * Math.sin((y - 0.0022 * (x - 332) * (x - 332)) / 3.1) + 0.12 * (noise(x / 9, y / 6, 3304) - 0.5);
      const own = 0.8 + ring - 0.1 * Math.abs(d), night = 0.14 + 0.06 * (1 - Math.abs(d)) + 0.62 * warm + ring * 0.6;
      // (the camp's light map darkens what is below y 176..212 by itself: above it the dark is painted in)
      let v = lerp(night, own, smooth((y - 176) / 34));
      const top = y - rim; let col = null;
      if (top < 1) col = '#c4c8e0'; else if (top < 3.5) v += 0.2; else if (top < 4.5) v -= 0.16;          // (the broken edge: its thickness, the moon along it)
      if (CR.has(x + ',' + y)) v -= 0.3; else if (CR.has((x - 1) + ',' + y)) v += 0.1;
      if (foot - y < 5) v -= 0.07 * (5 - (foot - y));
      put(x, y, col || R[clamp(Math.floor(clamp(v, 0, 0.999) * N + bayer(x, y) * 0.9), 0, N)]);
    }
    // grass grown up against its foot
    const h = Math.round(1 + 4 * hash2(x, 3, 3305) * hash2(x >> 2, 4, 3305)); for (let j = 0; j < h; j++) put(x, foot - j, j === h - 1 ? '#6a7a4c' : '#3e5034');
  }
  // the lantern's pole put in again (the shell's wall covered it)
  for (let y = 198; y <= 231; y++) { put(277, y, '#8a6a48'); put(278, y, '#3a2a20'); }
  for (let x = 277; x <= 284; x++) put(x, 199, '#8a6a48');
  // pieces of the shell lying in the grass
  for (const [sx, sy, w, h] of [[236, 238, 11, 5], [432, 246, 13, 6], [304, 217, 7, 3], [390, 219, 8, 4], [214, 252, 8, 4]]) for (let j = 0; j < h; j++) {
    const a = Math.round(w * 0.5 * Math.sqrt(1 - Math.pow(1 - j / h, 2)) + hash2(j, sx, 3306));
    for (let i = -a; i <= a; i++) put(sx + i, sy - h + j, j === 0 || i === -a ? R[6] : i > a * 0.4 ? R[3] : R[5]);
  }
  g.putImageData(im, 0, 0);
  return c;
}
if (typeof Camp !== 'undefined' && !Camp.render.shell) {
  const r0 = Camp.render, s0 = Camp.drawStars;
  Camp.render = function (g, t) {
    if (!nightBeforeStop(typeof Run !== 'undefined' && Run.s) && typeof SHELL_FORCE === 'undefined') return r0.call(this, g, t);
    if (!this.bg) this.build();
    const bg = this.bg; this.shellBg = this.shellBg || shellCamp();
    this.bg = this.shellBg; this.inShell = true;
    try { return r0.call(this, g, t); } finally { this.bg = bg; this.inShell = false; }
  };
  Camp.render.shell = true;
  // (the stars only where there is sky)
  Camp.drawStars = function (q, t) {
    if (!this.inShell) return s0.call(this, q, t);
    q.save(); q.beginPath(); q.moveTo(160, 90); for (let x = 160; x <= 490; x += 3) q.lineTo(x, Math.min(156, shellRim(x) - 2)); q.lineTo(490, 90); q.closePath(); q.clip(); s0.call(this, q, t); q.restore();
  };
}

// ================================================================= WHEN THEY PLAY
if (typeof Run !== 'undefined' && !Run.afterFight.ashStory) {
  const af0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s;
    // the mask: the first time an Ashwalker is beaten, before the spoils
    if (s && F && F.over === 'won' && kind !== 'boss' && !s.afterCut && !Bank.story.ashMask && F.units.some(u => u.kind === 'ashwalker')) { Bank.story.ashMask = true; s.afterCut = 'ashMask'; Bank.save(); }
    return af0.call(this, F, kind);
  };
  Run.afterFight.ashStory = true;
  // setting out for area 2 the first time, with all of them
  const st0 = Run.start;
  Run.start = function (...a) {
    if (typeof Ember === 'undefined' || typeof App === 'undefined' || App.area !== 2 || Bank.story.gateFive) return st0.apply(this, a);
    const es0 = Ember.start;
    Ember.start = function (then) {
      Ember.start = es0;
      const s = Run.s, all = s && s.act === 4 && ['mage', 'duelist', 'archer', 'healer'].every(k => (s.party || []).some(p => p.kind === k));
      if (!all) return es0.call(this, then);
      Bank.story.gateFive = true; Bank.save();
      Cutscene.play('gateFive', () => then());
    };
    try { return st0.apply(this, a); } finally { Ember.start = es0; }
  };
  // the first fight of area 2, and the nest, each behind its scene the first time
  const f0 = Run.fight;
  Run.fight = function (enc, kind) {
    const s = this.s, B = Bank.story, K = (enc && enc.kinds) || [];
    const id = !s || s.duel ? null : s.act === 4 && kind === 'fight' && !B.ashFirst && (s.path || []).length <= 1 ? 'ashFirst' : kind === 'boss' && K.includes('hunterNest') && !B.nestGround ? 'nestGround' : null;
    if (!id) return f0.call(this, enc, kind);
    B[id] = true; Bank.save();
    Cutscene.play(id, () => { App.screen = 'run'; f0.call(this, enc, kind); });
  };
  // home from the dragon: straight after the hand
  const pl0 = Cutscene.play;
  Cutscene.play = function (id, then) {
    if (id !== 'hand' || Bank.story.fiveBack || !Run.s || Run.s.result !== 'won') return pl0.call(this, id, then);
    return pl0.call(this, id, () => { Bank.story.fiveBack = true; Bank.save(); pl0.call(this, 'fiveBack', then); });
  };
}
