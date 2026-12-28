'use strict';
// PLAN 41 STEP 6b, BATCH D (2026-12-11): the second rival duel's picture cutscenes (js/rival2-story.js) played as
// animated scenes, the way js/scenes-b.js plays the first duel's. The user: "I'd like more animated cutscenes with
// characters interacting w/ each other ... make sure movements and actions are smoothly animated to make it not give
// off a sense of cheap", "keeping character personality is important but making scenes flow naturally with normal talk
// should take priority", "go and do this for all the cutscenes!!"
//
//   rivalScore     the first time ever (rv2ScoreScene): the Duelling Ground in late afternoon. He waits on a loose stone
//                  at the back of the ring, hops down and comes over, says he swept it, reads the score out his way and
//                  sends the others outside the stones. They sit and heckle; he squares up.
//   rivalScore     every later run (rv2AgainScene): he is practising alone in the ring, cut after cut, as they walk up;
//                  he finishes on a spin that turns him round to them, talks, and the others go and sit.
//   rivalTogether  (rv2TogetherScene) the others get up and step over the scraped line into the ring.
//   rivalBowl      after the first duel 2, won or lost (rv2BowlScene): night at the camp. He walks in out of the dark
//                  with his own bowl; the hero fills it from the pot; he talks too much, then stops, looks at the
//                  swords, asks his question. Morning: the bowl washed by the fire (and the whetstone in it).
//   rivalBowl      after a later duel 2 (rv2AfterScene): the ring at sunset, one line from him, won or lost.
//
// The variant comes from the same state the pictures were built from: rival2-story.js marks each panel with rv2 (which
// scene, won, caught, give), and the score and the party are read the way it reads them (rv2Score, rv2Has: the party
// on the run, the hero alone when he fought alone). What follows each scene is unchanged.
//
// Built on the rival's scenes (js/scenes-b.js RivalBase): his own sprite, poses, twirls and blade light; the clock,
// line timing and talk box; the hero's rig; for the camp, the campfire scene's ladle and pot (js/campscene.js) and the
// camp's painted clearing and firelight (js/camp.js). Viewer: tools/scene-rival2.html.

// ---------------------------------------------------------------- the base
const Rv2Base = Object.assign(Object.create(RivalBase), {
  FIELD: 'duelring', FOCUS: 430, OTHERS: ['rival'],
  MEMBERS: ['duelist', 'archer', 'mage', 'healer'],
  ID: null,
  // s: the run; then(): at the end
  start(s, E, then) {
    this.s = s || null;
    this.V = Object.assign({}, this.ID ? rv2dPanel(this.ID) : {}, this.variant(s));
    const party = s ? (s.party || []).map(p => p.kind) : [];
    // (who is here is who rv2Has finds: the party on the run; nobody else in the ring when he fought alone)
    this.here = k => k === 'hero' || this.OTHERS.includes(k) || (!this.V.alone && party.includes(k));
    this.kinds = ['hero'].concat(this.MEMBERS.filter(k => this.here(k)), this.OTHERS);
    this.then = then; this.cues = {}; this.seats = {}; this.P = {}; this.go = null; this.camFix = this.camFix || null;
    this.LINES = this.cast(this.script(s));
    if (this.post) this.LINES = this.post(this.LINES);
    this.plan();
    this.phase = 'play'; this.tc = 0; this.w0 = App.wall;
    if (typeof Fx !== 'undefined') Fx.clear();
  },
  variant() { return {}; },
  // a line is said by who it's for, or dropped if they're not here; a line with no who is the narrator's (kept).
  // others: only said if someone besides the hero is here
  cast(L) {
    const h = k => this.here(k), any = this.MEMBERS.some(h);
    return L.filter(l => (!l.need || [].concat(l.need).every(h)) && (!l.without || ![].concat(l.without).some(h)) && (!l.others || any))
      .filter(l => !l.who || h(l.who)).map(nameLine);
  },
  anyHere() { return this.MEMBERS.some(k => this.here(k)); },

  // ---------------------------------------------------------------- the party members
  // standing by, by their own art; walking (C.on); sitting (k, 0 .. 1) on the ground
  standPose(k) {
    if (k === 'mage') return Object.assign({}, MAGE_POSES.idle);
    if (k === 'duelist') { const p = castPose(DUEL_POSES.idle); p.wk = 0; p.lHx = -4; p.lHy = -14; return p; }
    if (k === 'archer') return castPose(ARCH_POSES.idle);
    return castPose(HEAL_POSES.idle);
  },
  sitPose(k) {
    if (k === 'duelist') return castPose({ drop: 11, ff: 9, fb: 4, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 });
    if (k === 'archer') return castPose({ drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 });
    if (k === 'healer') return Object.assign(castPose(HEAL_POSES.idle), { drop: 8, rHy: -24, rEy: -21, rEx: 4, lHy: -18, lEy: -22, lHx: 5, ff: 4, glow: 0.4, lean: 0, tip: 0 });
    // the mage: on a stone, her book on her knees
    return Object.assign({}, MAGE_POSES.idle, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15, bx: 6, by: -14, bo: 0, br: -30, bf: 0, drop: 0, lean: 1, tip: 2, look: 0 });
  },
  // a member now: k sitting (0 .. 1: down onto the ground, folding forward on the way), walking or breathing
  member(k, t, sit, extra) {
    const C = this.P[k], id = { mage: 3, duelist: 5, archer: 1, healer: 4 }[k];
    let p = this.standPose(k);
    if (sit > 0) {
      const S = this.sitPose(k);
      if (k === 'mage') {
        // (her legs go from standing to seated at one moment: under it she bobs down, so it reads as sitting)
        p = poseMix(p, S, sit); p.sit = sit > 0.5 ? 1 : 0; p.drop = sit > 0.5 ? S.drop : 2 * smooth(sit * 2);
      } else p = poseMix(p, S, sit);
      const fold = Math.sin(Math.PI * sit); p.lean += 2 * fold; p.tip += 6 * fold;
    }
    if (C.on > 0.01) {
      if (k === 'mage') { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      else this.castWalk(p, C.gone, C.on);
      if (k === 'healer') p.pull = 0.35 * Math.sin(C.gone / 3.3) * C.on;
    } else p.drop += this.breath(t, id) * (sit > 0.98 || sit < 0.02 ? 1 : 0);
    if (extra) extra(p);
    return p;
  },

  // ---------------------------------------------------------------- him
  // a key track of his poses (moments not in this cast taken out), then walking, his own flourishes
  rvTrack(K, t) {
    // (a key earlier than the one before it would snap: noted for the checks)
    const F = K.filter(k => isFinite(k[0]));
    for (let i = 1; i < F.length; i++) if (F[i][0] < F[i - 1][0] - 1e-6) { this.badKeys = (this.badKeys || 0) + 1; this.badAt = this.badAt || F[i][0].toFixed(2); }
    return Object.assign({}, this.keys(F, t));
  },
  // a pose's flourish (poseA the hair, poseB/C the twirl and glint, poseD the salute and wink) from a to b
  flourish(p, t, n, a, b) { const w = this.ev(t, a, b, 0.15, 0.3); return w > 0 ? this.rvIdle(p, t, w, { stance: n, since: a }) : p; },
  // his far hand taken to a place on the field (k: how far), the elbow following
  rvReach(p, C, wx, wy, k) {
    if (!(k > 0.001)) return p;
    const G = rvRig(p), hx = C.x + G.handL.x * C.dir, hy = C.y + G.handL.y, dx = (wx - hx) * C.dir, dy = wy - hy;
    p.lHx += dx * k; p.lHy += dy * k; p.lEx += dx * 0.5 * k; p.lEy += dy * 0.5 * k;
    return p;
  },

  // ---------------------------------------------------------------- the talk box (the narrator: no face, no name)
  drawUI(t) {
    const g = UI.g, BAR = SCB.BAR;
    uiBox(0, 0, AW, BAR, '#05040a'); uiBox(0, AH - BAR, AW, BAR, '#05040a');
    uiBox(0, BAR, AW, 1, '#2a1416'); uiBox(0, AH - BAR - 1, AW, 1, '#2a1416');
    const N = this.lineAt(t);
    if (N) {
      const L = N.L, right = !!this.RIGHT[L.who], top = AH - BAR - 74, face = L.who && TalkFaces.has(L.who);
      g.save(); g.globalAlpha = N.a;
      if (face) uiTalkBust(L.who, L.mood, right, top + 4);          // (2026-12-11: the cut-out stands on the box)
      r2Panel(g, 24, top + 4, AW - 48, 64, { lean: 12 });
      const x = 56, w = AW - 56 - 64;
      if (L.who) uiNameTag(L.tag || this.NAMES[L.who] || L.who.toUpperCase(), x, top + 12);
      const rows = uiWrapLines(L.text, w, { color: HY.cream }), y0 = L.who ? top + 32 : top + 26;
      let left = N.n;
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, y0 + i * 12, { color: L.who ? HY.cream : '#e8dcc4', edge: 'line' }); left -= r.length + 1; });
      g.restore();
    }
    r2Keys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 10, Math.max(6, Math.round(BAR / 2) + 4));
    const dark = Math.max(1 - smooth((t - 0.2) / 1.4), smooth((t - this.out) / (this.len - this.out)), this.darkAt ? this.darkAt(t) : 0);
    if (dark > 0.004) { g.save(); g.globalAlpha = Math.min(1, dark); uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
  },
  // every channel checked over the whole scene (and the camera)
  extraCheck(t, bad) {
    const c = this.camera(t);
    for (const k of ['x', 'y', 'z']) if (!isFinite(c[k])) { bad.push('cam.' + k + '@' + t.toFixed(2)); break; }
    if (this.badKeys && !this.badSaid) { this.badSaid = true; bad.push('keys out of order @' + this.badAt); }
  },
});
// the variant the pictures were built for (rival2-story.js marks the panel)
function rv2dPanel(id) { const P = typeof CUTSCENES !== 'undefined' && CUTSCENES[id]; return (P && P[0] && P[0].rv2) || {}; }
// a low slab of the ring's stone lying on the ash (x, base y, half width, height): violet grey, cut lines, the top and
// right edge rimmed gold by the low sun (drawn by hand, after the field's light)
function rv2dSlab(q, x, y, hw, h) {
  for (let j = 0; j < h; j++) for (let i = -hw; i <= hw; i++) {
    const u = i / hw, top = h - 1 - Math.round(1.2 * Math.pow(Math.abs(u), 4) + hash2(i >> 1, 3, 1451)); if (j > top) continue;
    const yy = y - 1 - j, rim = j === top, side = u > 0.82;
    q.fillStyle = rim ? (u > 0.1 ? '#e8b86a' : '#a07a6a') : side ? '#6a5a6e' : j < 2 ? '#1c1626' : hash2(i >> 2, j >> 1, 1453) < 0.3 ? '#3a3448' : '#2e2a3c';
    q.fillRect(x + i, yy, 1, 1);
  }
  q.fillStyle = '#e8b850'; q.fillRect(x - 4, y - h + 3, 3, 1); q.fillStyle = '#14101c'; q.fillRect(x - 4, y - h + 4, 3, 1);
  q.fillStyle = 'rgba(14,10,24,0.5)'; q.fillRect(x - hw - 3, y, hw * 2 + 4, 1);
}
const rvq = (n, o) => Object.assign({}, RV_POSES_ALL[n], { adv: 0, gls: 0, bk: 0 }, o || {});

// ---------------------------------------------------------------- where things are at the Duelling Ground
// (js/fields-ring.js: the swept circle round (342, 284), 196 across and 50 deep; outside it, to the left, the others
// sit where they stopped)
const SDR = {
  rock: [520, 236], rockTop: 7,
  rival: [394, 285], hero0: [62, 288], hero: [228, 288],
  in: { duelist: [[-40, 262], [150, 262]], mage: [[-34, 304], [150, 305]], archer: [[-66, 277], [128, 279]], healer: [[-80, 292], [108, 293]] },
  go: { duelist: 0.35, mage: 0.55, archer: 0.85, healer: 1.05 },
  // in the ring with him, all together
  with: { duelist: [206, 266], archer: [184, 279], mage: [196, 304], healer: [168, 294] },
};

// ================================================================ SCORE (the first time ever)
// Late afternoon. He is up on a loose stone at the back of the ring, on one foot, twirling his blade, as they come up.
// "There you are!": he hops down and comes over, a hand swept over the floor he swept, a hand to his back for the
// morning it took. He reads the score out his way (the blade twirled, a glint), and waves the others off outside the
// stones. They sit and heckle; he touches his hair at "the hair", strikes a pose while the duelist counts his poses,
// sags at "I can hear all of you", then squares up: "Ready, Matchstick?" The hero steps in, his hand on his sword.
const Rv2Score = Object.assign(Object.create(Rv2Base), {
  ID: 'rivalScore',
  script() {
    return [
      { id: 'there', who: 'rival', mood: 'grin', friends: { mage: 'tilt' }, cueWord: "swept", text: 'There you are! I swept the whole ring for this. Took me all morning.' },
      { id: 'swept', who: 'hero', mood: 'deadpan', text: "All this? How'd you know we were coming?" },
      { id: 'early', who: 'rival', mood: 'grin', text: "I didn't. I've swept it three mornings running." },
      { id: 'wait', who: 'hero', mood: 'half', text: "How long have you been waiting for a rematch?" },
      { id: 'since', who: 'rival', mood: 'serious', text: "Since the walk home.", friends: { mage: 'soft' } },
      { id: 'score', who: 'rival', mood: 'posing', text: rv2ScoreLine() },
      { id: 'sit', who: 'rival', mood: 'generous', others: true, text: 'Rest of you, sit outside the stones. This one\'s just us.' },
      { id: 'heal', who: 'healer', mood: 'neutral', friends: { duelist: 'look' }, cueWord: "sit", text: 'You heard him. Everyone sit down.' },
      { id: 'hair', who: 'archer', mood: 'grin', friends: { duelist: 'soft' }, text: 'Aim for the hair!' },
      { id: 'nine', who: 'duelist', mood: 'smirk', friends: { hero: 'tilt' }, cueWord: "poses", text: 'He poses before every swing. I counted nine before he hit me.' },
      { id: 'here', who: 'mage', mood: 'happy', text: this.here('duelist') ? "Okay, that's one! Do we count the jump off the rock?" : "Okay, I'm sitting! You can hit him now!" },
      { id: 'hear', who: 'rival', mood: 'annoyed', react: 'sweat', friends: { mage: 'duck', duelist: 'soft' }, cueWord: "hear", text: this.here('duelist') && this.here('mage') ? "I can hear you counting." : "I can hear you." },
      { id: 'ready', who: 'rival', mood: 'serious', text: 'No going easy this time. Even fight. Ready, Matchstick?' },
    ];
  },
  // ("I can hear all of you" only after someone has heckled, as in the pictures)
  post(L) { return L.some(l => ['heal', 'hair', 'nine', 'here'].includes(l.id)) ? L : L.filter(l => l.id !== 'hear'); },
  // when they sit down: on the healer's word, or (without her) as he finishes telling them
  sitBase() {
    const h = this.li('heal'), s = this.li('sit');
    if (h >= 0 && this.C[h]) return this.at(h, 'Everyone') + 0.15;
    if (s >= 0 && this.E[s] != null) return this.E[s] - 0.5;
    return Infinity;
  },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.heroGo = 0.7; T.heroIn = T.heroGo + this.walkLen([SDR.hero0, SDR.hero], 30);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (i === 0) { t = Math.max(t, 2.4); T.see = t - 0.7; this.hopTimes(t); return t; }
      if (id === 'swept') return Math.max(t, T.heroIn - 0.3, T.arr - 0.4);
      if (id === 'heal') { T.sitHeal = t + 0.35; return t; }
      if (id === 'hair' || id === 'nine' || id === 'here') return Math.max(t, this.sitBase() + 1.0);
      return t;
    };
    this.times(0, 0);
    T.sitAll = this.sitBase();
    if (T.sitHeal == null) T.sitHeal = T.sitAll;
    const r = this.li('ready');
    T.step = this.atId('ready', 'Ready') - 0.3; T.square = this.atId('ready', 'No') + 0.2;
    this.out = this.E[r] + 1.0; this.len = this.out + 1.4;
  },
  hopTimes(s0) {
    const T = this.T;
    T.hop = s0 + 0.15; T.land = T.hop + 0.5; T.walk = T.land + 0.3;
    T.walkD = this.walkLen([[SDR.rock[0] - 14, SDR.rock[1] + 6], [460, 268], SDR.rival], 34); T.arr = T.walk + T.walkD;
  },
  sitAt(k) { const T = this.T, base = k === 'healer' ? T.sitHeal : T.sitAll; return base + { duelist: 0, archer: 0.25, mage: 0.45, healer: 0 }[k]; },

  // ---------------------------------------------------------------- where they are
  place(k, t) {
    const T = this.T;
    if (k === 'rival') {
      // up on the stone (on one foot); the hop down, an arc; the walk over
      if (t < T.hop) return { x: SDR.rock[0], y: SDR.rock[1], lift: SDR.rockTop, dir: -1, on: 0, gone: 0 };
      if (t < T.land) {
        const u = clamp((t - T.hop) / (T.land - T.hop), 0, 1);
        return { x: lerp(SDR.rock[0], SDR.rock[0] - 14, u), y: lerp(SDR.rock[1], SDR.rock[1] + 6, u), lift: SDR.rockTop * (1 - u) + 12 * 4 * u * (1 - u), dir: -1, on: 0, gone: 0, air: u };
      }
      const w = this.walk(t, T.walk, [[SDR.rock[0] - 14, SDR.rock[1] + 6], [460, 268], SDR.rival], 34);
      return { x: w.x, y: w.y, dir: -1, on: w.on, gone: w.gone };
    }
    const w = this.walk(t, SDR.go[k], SDR.in[k], 30);
    return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k !== 'rival') {
      const sit = smooth((t - this.sitAt(k)) / 0.8);
      return this.member(k, t, sit, p => {
        // all of them look at him as he hops down
        const lk = ev(t, T.hop, T.hop + 1.6, 0.3, 0.5); p.tip -= 5 * lk;
        if (k === 'healer') {
          // "You heard him.": her free hand at the others; "Everyone sit down.": the staff rapped on the ground
          const hd = ev(t, this.S_('heal') - 0.1, A('heal', 'Everyone'), 0.25, 0.3); this.toward(p, { lEx: 7, lEy: -21, lHx: 12, lHy: -24, tip: -4 }, hd);
          const rap = ev(t, A('heal', 'sit') - 0.3, A('heal', 'sit') + 0.05, 0.25, 0.1); p.rHy -= 3 * rap;
        }
        if (k === 'archer') {
          // "Aim for the hair!": a hand cupped to her mouth, leaning in
          const a = ev(t, this.S_('hair') - 0.15, this.E_('hair'), 0.2, 0.4); this.toward(p, { rEx: 4, rEy: -27, rHx: 7, rHy: -31, lean: 1, tip: -4 }, a);
        }
        if (k === 'duelist') {
          // counting on his free hand, his head back
          const c = ev(t, A('nine', 'I counted') - 0.2, this.E_('nine'), 0.3, 0.4), q = t - A('nine', 'nine');
          this.toward(p, { lEx: 6, lEy: -22, lHx: 11, lHy: -26, tip: -6 }, c);
          if (c > 0.5 && q < 0) p.lHy += Math.floor((t * 4) % 2);
        }
        if (k === 'mage') {
          const wv = ev(t, this.S_('here') - 0.1, A('here', '!') + 0.1, 0.2, 0.3), q = t - this.S_('here');
          this.toward(p, { lEx: 4, lEy: -26, lHx: 6 + 2 * Math.sin(q * 13), lHy: -34, rEx: -3, rEy: -24, rHx: -4 - 2 * Math.sin(q * 13 + 1), rHy: -31, tip: -6 }, wv);
          p.drop -= wv * Math.max(0, Math.sin(q * 11)) * 0.9;
          const hug = ev(t, A('here', '!') + 0.1, this.E_('here') + 0.3, 0.25, 0.4); p.tip += 6 * hug;
        }
        // "I can hear all of you.": they go quiet, heads down a little
        const sh = ev(t, this.S_('hear') + 0.2, this.E_('hear') + 0.4, 0.3, 0.5); p.tip += 5 * sh;
      });
    }
    return this.rivalPose(t);
  },
  rivalPose(t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w), C = this.P.rival;
    // on the stone: one foot up behind him, the blade twirling (his own standing-by). He sees them: the blade still, the
    // free hand up; the crouch to hop; in the air, tucked; the landing; walking over
    const PERCH = rvq('idle', { fby: 4, fb: -2, ff: 2 });
    const SEE = rvq('idle', { fby: 4, fb: -2, ff: 2, lEx: 9, lEy: -24, lHx: 14, lHy: -29, tip: -4, lean: 1 });
    const CROUCH = rvq('idle', { drop: 4, lean: 3, tip: 4, ff: 4, fb: -3, lEx: 7, lEy: -18, lHx: 10, lHy: -16 });
    const AIR = rvq('idle', { drop: 1, lean: 1, tip: -4, ff: 5, fb: -5, ffy: 4, fby: 3, lEx: 9, lEy: -24, lHx: 15, lHy: -27 });
    const LAND = rvq('idle', { drop: 5, lean: 3, tip: 6, ff: 6, fb: -4, lEx: 8, lEy: -16, lHx: 13, lHy: -13 });
    // "I swept the whole ring": the free hand swept low over the floor; "all morning": the hand to the small of his back
    const SWEEP = rvq('idle', { lean: 2, tip: 4, lEx: 9, lEy: -15, lHx: 15, lHy: -10 });
    const BACK = rvq('idle', { lean: -2, tip: -8, lEx: -2, lEy: -18, lHx: -5, lHy: -15 });
    const PROUD = rvq('idle', { tip: -11, lean: -1 });
    const SHOO = rvq('idle', { lEx: 8, lEy: -22, lHx: 13, lHy: -25, tip: -2 });
    const POINT = rvq('idle', { rEx: 6, rEy: -22, rHx: 13, rHy: -23, wa: -2, tip: -4, ff: 6 });
    const SAG = rvq('idle', { drop: 1, tip: 8, lean: 1, lEx: 7, lEy: -18, lHx: 3, lHy: -15 });
    const READY = rvq('ready', { fire: 1.1 });
    let p = this.rvTrack([
      [0, PERCH],
      [T.see + 0.3, SEE, 0.3],
      [T.hop - 0.02, CROUCH, 0.3],
      [T.hop + 0.15, AIR, 0.15, 'out'],
      [T.land - 0.05, AIR, 0.2],
      [T.land + 0.08, LAND, 0.13, 'in'],
      [T.walk + 0.2, rvq('idle'), 0.35],
      [Math.max(A('there', 'swept') + 0.1, T.walk + 0.7), SWEEP, 0.4],
      [A('there', 'Took') - 0.15, SWEEP, 0.3],
      [A('there', 'Took') + 0.3, BACK, 0.45],
      [this.E_('there') - 0.4, rvq('idle'), 0.5],
      [this.S_('swept') + 0.5, PROUD, 0.35],
      [A('early', 'three') + 0.2, SWEEP, 0.4],
      [this.E_('early') + 0.1, rvq('idle'), 0.45],
      [this.S_('since') + 0.3, rvq('idle', { tip: 6, lean: 3 }), 0.4],
      [this.S_('score') + 0.35, rvq('poseB', { fire: 0.9 }), 0.4, 'out'],
      [this.S1('sit') + 0.25, rvq('idle'), 0.4],
      [A('sit', 'Rest') + 0.35, SHOO, 0.3],
      [A('sit', 'stones') + 0.1, SHOO, 0.2],
      [A('sit', 'This') + 0.2, POINT, 0.4],
      [this.S1('heal', 'hair', 'nine', 'here', 'hear') - 0.2, rvq('idle'), 0.5],
      [this.S1('hair') - 0.05, rvq('idle'), 0.1],
      [this.S1('hair') + 0.35, rvq('poseA'), 0.35],
      [this.S1('nine', 'here', 'hear', 'ready') - 0.15, rvq('idle'), 0.4],
      [this.atId('nine', 'swing') - 0.2, rvq('idle'), 0.1],
      [this.atId('nine', 'swing') + 0.25, rvq('poseD'), 0.35],
      [this.S1('here', 'hear', 'ready') - 0.1, rvq('idle'), 0.45],
      [this.S1('hear') + 0.3, SAG, 0.4],
      [this.S_('ready') + 0.1, rvq('idle', { tip: -4 }), 0.45],
      [T.square + 0.5, READY, 0.4, 'out'],
    ], t);
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on);
    // on the stone, twirling (his own loop), a sway for his balance, until he sees them
    p = this.rvIdle(p, t, 1 - this.up(t, T.see, 0.3));
    if (t < T.hop) { const b = Math.sin(t * 2.3); p.lean += 0.8 * b; p.lEx += 1.5 * b; }
    p = this.flourish(p, t, 'poseB', this.S_('score') + 0.35, this.S1('sit', 'ready') + 0.1);
    p = this.flourish(p, t, 'poseA', this.S1('hair') + 0.35, this.S1('nine', 'here', 'hear', 'ready') - 0.2);
    p = this.flourish(p, t, 'poseD', this.atId('nine', 'swing') + 0.25, this.S1('here', 'hear', 'ready') - 0.15);
    // talking: a little bounce in him on the first line
    const tk = ev(t, T.arr, this.E_('there'), 0.3, 0.3); p.drop += tk * (Math.floor(t * 6) % 2 ? 0 : 0.6);
    // the light in the blade: up when he lands, at the glint, and as he squares up
    p.fire += 0.4 * ev(t, T.land, T.land + 0.6, 0.05, 0.4) + 0.7 * ev(t, T.square + 0.45, T.square + 1.2, 0.1, 0.6);
    p.breath = 0;
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev;
    const w = t < T.step ? this.walk(t, T.heroGo, [SDR.hero0, SDR.hero], 30) : this.walk(t, T.step, [SDR.hero, [SDR.hero[0] + 12, SDR.hero[1]]], 16);
    let { p, S } = this.heroStand(t, w);
    // "You swept.": his head on one side at him
    p.leanF += 0.06 * ev(t, this.S_('swept') - 0.1, this.E_('swept'), 0.3, 0.4);
    // a hand to his sword as the man drops off the stone (and off it again); on it, stepping up, at the end
    const wary = Math.max(ev(t, T.hop, T.arr - 0.6, 0.4, 0.6), this.up(t, T.step - 0.2, 0.45));
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
    return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.05, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 494, y: 216, z: 2.7 }],
      [T.see, { x: 492, y: 216, z: 2.7 }],
      [T.land + 0.3, { x: 470, y: 228, z: 2.5 }],
      [T.walk + T.walkD * 0.6, { x: 400, y: 236, z: 2.15 }],
      [T.arr + 0.4, { x: 306, y: 256, z: 1.52 }],
      [this.S_('score') + 0.2, { x: 309, y: 256, z: 1.54 }],
      [this.S_('score') + 1.2, { x: 372, y: 238, z: 2.6 }],
      [this.E_('score') - 0.2, { x: 374, y: 238, z: 2.6 }],
      [this.E_('score') + 0.95, { x: 307, y: 254, z: 1.46 }],
      // Pan to the seated hecklers before they start. The active
      // portrait covers the outside quarter of the screen.
      ...(this.anyHere() ? [
        [this.E_('sit') - 1.3, { x: 307, y: 254, z: 1.46 }],
        [this.E_('sit') + 0.25, { x: 175, y: 274, z: 1.62 }],
        [this.S_('hear') - 1.3, { x: 175, y: 274, z: 1.62 }],
        [this.S_('hear'), { x: 322, y: 254, z: 1.56 }],
      ] : []),
      [this.S_('ready') + 1.0, { x: 323, y: 256, z: 1.65 }],
      [this.len, { x: 327, y: 258, z: 1.7 }],
    ], t);
  },
  // the fallen stone he waits on: a low slab lying at the back of the ring, its top lit gold by the sun behind it
  under(q) { rv2dSlab(q, SDR.rock[0], SDR.rock[1], 13, SDR.rockTop); },
  cueList() {
    const T = this.T;
    return [['hop', T.hop, 'rvJump'], ['land', T.land, 'rvLand'], ['glint', this.S_('score') + 1.2, 'rvGlint'], ['zap', this.S_('score') + 0.4, 'rvZap'], ['ig', T.square + 0.5, 'rvIgnite']];
  },
});

// ================================================================ HIM AGAIN? (every later run)
// He is alone in the middle of the ring practising, his back half to them: a falling cut, a rising backhand, back on
// guard, a skim in and a flat cut, a heavy overhead, back on guard. One of them sees him first. He comes out of it on
// a spin that turns him round to them (side-on, arms in, as it turns), and talks. "Unless you want help.": his free
// hand waved at the others, who go and sit outside the stones.
const RV2_KATA = [
  // [pose, its changes, time to reach it, held for, x (from where he starts), a cut (a swish and the blade's light)]
  ['ready', { fire: 0.7 }, 0.01, 0.55, 0],
  ['fcG', {}, 0.42, 0.14, -3],
  ['fc', {}, 0.08, 0, 9, 1],
  ['fcF', {}, 0.2, 0.22, 11],
  ['rbG', {}, 0.32, 0.06, 12],
  ['rb', {}, 0.08, 0, 19, 1],
  ['rbF', {}, 0.2, 0.32, 20],
  ['ready', { fire: 0.8 }, 0.5, 0.4, 14],
  ['dash', {}, 0.3, 0.04, 26],
  ['swG', {}, 0.2, 0.08, 31],
  ['sw', {}, 0.08, 0, 38, 1],
  ['swF', {}, 0.22, 0.4, 39],
  ['ohG', {}, 0.48, 0.2, 36],
  ['oh', {}, 0.1, 0, 42, 1],
  ['ohF', {}, 0.25, 0.55, 43],
  ['ready', { fire: 0.8 }, 0.6, 0.5, 36],
];
const Rv2Again = Object.assign(Object.create(Rv2Base), {
  ID: 'rivalScore',
  variant() { return { last: typeof Bank !== 'undefined' && Bank.story ? Bank.story.rival2 : 'won' }; },
  X0: 352,
  script() {
    return [
      // (the first of them who sees him says it: the duelist, the archer, or the mage)
      { id: 'again', who: 'duelist', mood: 'cold', text: 'Him again?' },
      { id: 'again', who: 'archer', mood: 'grin', without: 'duelist', text: 'Him again?' },
      { id: 'again', who: 'mage', mood: 'surprised', without: ['duelist', 'archer'], text: 'Is that him again?' },
      this.V.last === 'won'
        ? { id: 'hi', who: 'rival', mood: 'grin', text: 'Matchstick! Back for more? Last time went great. For me.' }
        : { id: 'hi', who: 'rival', mood: 'serious', text: 'There you are. I\'ve been practicing every day since. Ask anyone.' },
        { id: 'rematch', who: 'hero', mood: 'half', text: this.V.last === 'won' ? "You'd think I'd forgotten. What's the score now?" : "I saw that last swing. That's new." },
        ...(this.V.last === 'won' ? [] : [{ id: 'new', who: 'rival', mood: 'grin', text: "You like it? Wait till you see the rest." }]),
      { id: 'score', who: 'rival', mood: 'posing', text: rv2ScoreLine() },
      { id: 'rules', who: 'rival', mood: 'grin', text: 'Same rules. Just us. Unless you want help.' },
    ];
  },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    // the practice, laid out from 0.3 s
    let u = 0.3; this.KK = []; this.KX = []; this.KC = [];
    for (const [n, o, d, h, x, cut] of RV2_KATA) { u += d; this.KK.push([u, rvq(n, Object.assign({ fire: cut ? 1.4 : 1 }, o)), d, cut ? 'in' : null]); this.KX.push([u, this.X0 + x, d, cut ? 'out' : null]); if (cut) this.KC.push(u - 0.04); u += h; this.KK.push([u, rvq(n, Object.assign({ fire: cut ? 1.1 : 1 }, o)), h || 0.01]); this.KX.push([u, this.X0 + x, h || 0.01]); }
    T.kataEnd = u;
    T.heroGo = 2.2; T.heroIn = T.heroGo + this.walkLen([SDR.hero0, SDR.hero], 30);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'again') return Math.max(t, 5.6);
      if (id === 'hi') { T.turn = Math.max(T.kataEnd + 0.3, t + 0.2); T.spin = T.turn + 0.9; return Math.max(t, T.spin + 0.4); }
      return t;
    };
    this.times(0, 0);
    T.sit = this.atId('rules', 'Unless') + 0.6; T.wave = this.atId('rules', 'Unless') - 0.1;
    this.out = Math.max(this.E[this.LINES.length - 1] + 0.6, T.sit + 2.4); this.len = this.out + 1.4;
  },
  sitAt(k) { return this.T.sit + { duelist: 0, archer: 0.2, mage: 0.4, healer: 0.1 }[k]; },
  place(k, t) {
    const T = this.T;
    if (k === 'rival') {
      // (facing the sun while he practises; turned to them on the spin: the mirror flip falls side-on with his arms in)
      const x = t < T.turn + 0.1 ? this.num(this.KX, t) : lerp(this.num(this.KX, t), this.num(this.KX, t) - 6, smooth((t - T.turn - 0.1) / 0.5)) + 4 * smooth((t - T.spin) / 0.4);
      return { x, y: SDR.rival[1], dir: t < T.turn ? 1 : -1, on: 0, gone: 0 };
    }
    const w = this.walk(t, SDR.go[k] + 1.4, SDR.in[k], 30);
    return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k !== 'rival') {
      const sit = smooth((t - this.sitAt(k)) / 0.8);
      return this.member(k, t, sit, p => {
        // whoever says it: a step's lean toward him, the chin up at him
        const L = this.LINES[this.li('again')];
        if (L && L.who === k) { const a = ev(t, this.S_('again') - 0.2, this.E_('again') + 0.3, 0.3, 0.4); p.tip -= 6 * a; p.lean += 1 * a; if (k === 'mage') this.toward(p, { lEx: 7, lEy: -21, lHx: 12, lHy: -26 }, a); }
        // watching his cuts: the duelist's arms folded
        if (k === 'duelist') this.toward(p, { lEx: 4, lEy: -19, lHx: 7, lHy: -18, rEx: 2, rEy: -18, rHx: 6, rHy: -17, wa: 130 }, ev(t, this.E_('again') + 0.2, T.sit - 0.3, 0.5, 0.4));
      });
    }
    const C = this.P.rival;
    // the practice; the spin round to them: side-on with his arms in where he turns (spB), sunk low (spC), the flat cut
    // (sp, spF) the way he now faces, and up into his standing-by with the blade back on his shoulder
    let p;
    if (t < T.turn - 0.45) p = this.keys(this.KK, t);
    else {
      const K = [[T.turn - 0.45, this.keys(this.KK, T.turn - 0.45)], [T.turn, rvq('spB', { fire: 1.1 }), 0.45], [T.turn + 0.3, rvq('spC', { fire: 1.2 }), 0.3], [T.turn + 0.42, rvq('sp', { fire: 1.4 }), 0.12, 'in'], [T.turn + 0.7, rvq('spF', { fire: 1.1 }), 0.28],
        [T.spin + 0.3, rvq('idle'), 0.6],
        [this.S_('score') + 0.35, rvq('poseB', { fire: 0.9 }), 0.4, 'out'],
        [this.S_('rules') + 0.2, rvq('idle'), 0.45],
        [A('rules', 'Just') + 0.1, rvq('idle', { rEx: 6, rEy: -22, rHx: 13, rHy: -23, wa: -2, tip: -4, ff: 6 }), 0.35],
        [T.wave + 0.35, rvq('idle', { lEx: 8, lEy: -22, lHx: 13, lHy: -27, tip: -4 }), 0.35],
        [this.E_('rules') + 0.2, rvq('idle'), 0.5]];
      p = this.keys(K, t);
    }
    p = Object.assign({}, p);
    if (this.V.last !== 'won') {
      // "I've been practicing every day since.": the blade turned once in his fingers, proud of it
      p = this.flourish(p, t, 'poseC', this.atId('hi', 'practicing') - 0.1, this.atId('hi', 'Ask') + 0.4);
    } else {
      // "Last time went great.": the finger wagged, a wink
      p = this.flourish(p, t, 'poseD', this.atId('hi', 'Last') - 0.2, this.E_('hi') + 0.2);
    }
    p = this.flourish(p, t, 'poseB', this.S_('score') + 0.35, this.S_('rules') + 0.1);
    // a wave of the free hand at the others: come in if you like
    const wv = ev(t, T.wave + 0.35, this.E_('rules'), 0.2, 0.3); p.lHx += 2 * wv * Math.sin((t - T.wave) * 9);
    p.breath = 0;
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, w = this.walk(t, T.heroGo, [SDR.hero0, SDR.hero], 30);
    let { p, S } = this.heroStand(t, w);
    const wary = Math.max(ev(t, T.turn + 0.2, this.S_('score'), 0.3, 0.5), this.up(t, this.atId('rules', 'Just') - 0.1, 0.45));
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
    return { x: w.x, y: w.y, ang: 0, p, walking: w.on > 0.05, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 388, y: 232, z: 2.7 }],
      [T.kataEnd - 2.6, { x: 384, y: 234, z: 2.5 }],
      [this.S1('again', 'hi') + 0.8, { x: 266, y: 244, z: 1.75 }],
      [T.turn - 0.4, { x: 290, y: 242, z: 1.8 }],
      [T.spin + 0.4, { x: 312, y: 254, z: 1.55 }],
      [this.S_('rematch') + 0.5, { x: 298, y: 255, z: 1.56 }],
      [this.S_('score') + 1.0, { x: 372, y: 238, z: 2.6 }],
      [this.E_('score') - 0.2, { x: 372, y: 238, z: 2.6 }],
      [this.S_('rules') + 1.2, { x: 319, y: 255, z: 1.56 }],
      [this.len, { x: 319, y: 255, z: 1.58 }],
    ], t);
  },
  cueList() {
    const T = this.T, L = this.KC.map((u, i) => ['cut' + i, u, 'rvSwish']);
    return L.concat([['turn', T.turn - 0.1, 'rvSwish'], ['spin', T.turn + 0.38, 'rvSwish'], ['zap', this.S_('score') + 0.4, 'rvZap'], ['glint', this.S_('score') + 1.2, 'rvGlint']]);
  },
});

// ================================================================ TOGETHER
// After "Fight him together": the others get up from outside the stones and step over the scraped line into the
// ring; the hero looks back at them over his shoulder as they come. He throws his arms out at it ("All of you?"), then
// at the floor he swept. The mage hops onto the swept part (or the duelist tells the others to count his poses); he
// twirls the blade and squares up to all of them.
const Rv2Together = Object.assign(Object.create(Rv2Base), {
  ID: 'rivalTogether',
  script() {
    return [
      { id: 'all', who: 'rival', mood: 'annoyed', react: 'alert', text: 'All of you? I swept this for two people!' },
      { id: 'bits', who: 'mage', mood: 'happy', friends: { archer: 'soft' }, text: 'We\'ll stand on the swept bits!' },
      { id: 'bits', who: 'duelist', mood: 'smirk', without: 'mage', text: 'You missed a bit over here.' },
      { id: 'help', who: 'hero', mood: 'half', text: "We'll help you sweep up afterwards." },
      { id: 'deal', who: 'rival', mood: 'posing', text: "You heard him. I'm holding you to that.", friends: { duelist: 'laugh' } },
      { id: 'fine', who: 'rival', mood: 'grin', text: 'Fine. More room on that side. Come on!' },
    ];
  },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.look = 1.1; T.up = { duelist: 1.5, archer: 1.7, mage: 1.9, healer: 1.6 };
    T.walk = {}; T.there = 0;
    for (const k of this.MEMBERS) { T.walk[k] = T.up[k] + 0.75; T.there = Math.max(T.there, this.here(k) ? T.walk[k] + this.walkLen(this.pathIn(k), 28) : 0); }
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'all') return Math.max(t, this.anyHere() ? T.walk.duelist + 0.9 : 2.0);
      if (id === 'fine') return Math.max(t, T.there - 0.6);
      return t;
    };
    this.times(0, 0);
    T.square = this.atId('fine', 'More') + 0.1;
    this.out = this.E[this.LINES.length - 1] + 1.0; this.len = this.out + 1.4;
  },
  // from where they sat, over the line, to beside him (the mage to the swept ground in front)
  pathIn(k) { const a = SDR.in[k][1], b = SDR.with[k]; return [a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + (k === 'mage' ? -2 : 1)], b]; },
  place(k, t) {
    const T = this.T;
    if (k === 'rival') return { x: SDR.rival[0], y: SDR.rival[1], dir: -1, on: 0, gone: 0 };
    const w = this.walk(t, T.walk[k], this.pathIn(k), 28);
    return { x: w.x, y: w.y, dir: 1, on: w.on, gone: w.gone };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k !== 'rival') {
      const sit = 1 - smooth((t - T.up[k]) / 0.7);
      return this.member(k, t, sit, p => {
        if (k === 'mage') {
          // "We'll stand on the swept bits!": a hop, both hands up
          const b = ev(t, this.S_('bits') - 0.05, this.E_('bits'), 0.2, 0.4), q = t - this.S_('bits');
          this.toward(p, { lEx: 6, lEy: -24, lHx: 10, lHy: -31, tip: -6 }, b);
          p.drop -= b * 3 * Math.max(0, Math.sin(Math.min(q, 0.6) / 0.6 * Math.PI));
        }
        if (k === 'duelist') {
          const b = ev(t, this.S_('bits') - 0.1, this.E_('bits') + 0.3, 0.3, 0.4); this.toward(p, { lEx: 7, lEy: -20, lHx: 12, lHy: -19, tip: 4 }, b);
        }
        // squaring up with him at the end
        const r = this.up(t, T.square + 0.3, 0.5); p.tip -= 3 * r;
      });
    }
    // waiting, the blade on his shoulder; "All of you?": arms thrown out; "I swept this": a hand down at the floor;
    // "Fine.": the blade twirled (and the glint); squared up to all of them
    const OUT = rvq('idle', { lEx: 7, lEy: -23, lHx: 14, lHy: -25, rEx: 6, rEy: -22, rHx: 10, rHy: -27, wa: -60, tip: -6, lean: -1 });
    const DOWN = rvq('idle', { lEx: 8, lEy: -17, lHx: 14, lHy: -11, tip: 8, lean: 2 });
    let p = this.rvTrack([
      [0, rvq('idle')],
      [this.S_('all') + 0.3, OUT, 0.3, 'out'],
      [A('all', 'I swept') + 0.1, OUT, 0.2],
      [A('all', 'swept') + 0.2, DOWN, 0.4],
      [this.E_('all') + 0.2, rvq('idle'), 0.5],
      [this.S_('fine') + 0.3, rvq('poseC'), 0.35],
      [T.square + 0.5, rvq('ready', { fire: 1.1 }), 0.4, 'out'],
    ], t);
    p = this.rvIdle(p, t, 1 - this.up(t, this.S_('all') - 0.3, 0.3));
    p = this.flourish(p, t, 'poseC', this.S_('fine') + 0.3, T.square + 0.1);
    p.fire += 0.7 * this.ev(t, T.square + 0.45, T.square + 1.2, 0.1, 0.6);
    p.breath = 0;
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, w = { x: SDR.hero[0], y: SDR.hero[1], on: 0, gone: 0 };
    let { p, S } = this.heroStand(t, w);
    // a look back at them over his shoulder (turned through the camera), and round again
    const ang = this.anyHere() ? 2.2 * ev(t, T.look, T.walk.duelist + 1.0, 0.7, 0.8) : 0;
    const wary = this.up(t, T.square + 0.2, 0.45);
    if (wary > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.08), wary);
    return { x: w.x, y: w.y, ang, p, walking: false, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T;
    return this.camTrack([
      [0, { x: 250, y: 246, z: 2.0 }],
      [T.walk.duelist + 1.6, { x: 280, y: 244, z: 1.85 }],
      [this.S_('all') + 0.6, { x: 310, y: 260, z: 1.45 }],
      [this.S_('help'), { x: 272, y: 260, z: 1.36 }],
      [this.S_('deal'), { x: 310, y: 260, z: 1.42 }],
      [this.S_('fine') + 0.4, { x: 315, y: 259, z: 1.52 }],
      [this.len, { x: 320, y: 259, z: 1.6 }],
    ], t);
  },
  cueList() { const T = this.T; return [['zap', this.S_('fine') + 0.4, 'rvZap'], ['glint', this.S_('fine') + 1.2, 'rvGlint'], ['ig', T.square + 0.5, 'rvIgnite']]; },
});

// ================================================================ AFTER A LATER DUEL 2 (no bowl: one line from him)
// The ring at sunset, the duel just over. Won: he is down on one knee, his blade stuck in the ash, out of breath; he
// laughs, pushes himself up, points at the hero ("Don't get used to it"), and walks off with the blade on his
// shoulder. Lost: the hero is down on one knee; he comes over out of breath, holds out his free hand, and pulls him up;
// "Same ring, next time.": the blade's point at the ground; "I'll sweep.": a grin, and off he goes.
const Rv2After = Object.assign(Object.create(Rv2Base), {
  ID: 'rivalBowl',
  variant(s) { return { alone: !!(s && s.rv2Solo) }; },
  script() {
    return [this.V.won
      ? { id: 'line', who: 'rival', mood: 'laughing', text: 'Fine! That one counts. Don\'t get used to it, Matchstick.' }
      : { id: 'line', who: 'rival', mood: 'generous', text: 'Get up, Matchstick. Same ring, next time. I\'ll sweep.' }];
  },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}, won = this.V.won;
    T.rx = won ? 372 : 340; T.hx = won ? 262 : 268;
    this.wait = (i, t) => {
      if (won) { T.laugh = 1.4; T.rise = 2.0; return Math.max(t, 2.4); }
      T.come = 1.3; T.there = T.come + this.walkLen([[T.rx, 286], [T.hx + 34, 287]], 24); return Math.max(t, T.there - 0.2);
    };
    this.times(0, 0);
    const A = w => this.atId('line', w);
    if (won) { T.point = A('Don') - 0.1; T.turn = this.E[0] - 0.1; T.leave = T.turn + 0.5; }
    else { T.hand = A('Get') + 0.1; T.grip = A('Matchstick') + 0.1; T.pull = T.grip + 0.35; T.upD = 0.9; T.let = T.pull + T.upD + 0.1; T.ground = Math.max(A('Same') + 0.05, T.let + 0.15); T.grin = Math.max(A('sweep') - 0.3, T.ground + 0.8); T.turn = Math.max(this.E[0] + 0.1, T.grin + 0.9); T.leave = T.turn + 0.5; }
    this.out = T.leave + 3.6; this.len = this.out + 1.4;
  },
  place(k, t) {
    const T = this.T, won = this.V.won;
    if (k === 'rival') {
      let w;
      if (t >= T.leave) w = this.walk(t, T.leave, [won ? [T.rx, 286] : [T.hx + 34, 287], [520, 280], [700, 276]], 40);
      else if (won) w = { x: T.rx, y: 286, on: 0, gone: 0 };
      else w = this.walk(t, T.come, [[T.rx, 286], [T.hx + 34, 287]], 24);
      return { x: w.x, y: w.y, dir: t < T.turn ? -1 : 1, on: w.on, gone: w.gone };
    }
    const a = SDR.with[k];
    return { x: a[0] + 20, y: a[1], dir: 1, on: 0, gone: 0 };
  },
  pose(k, t) {
    const T = this.T, ev = this.ev, won = this.V.won;
    if (k !== 'rival') return this.member(k, t, 0, p => {
      // tired from the fight; won: up on their toes as he gives it; lost: heads down, then up as the hero gets up
      if (won) { const c = ev(t, this.S_('line') + 0.2, this.E_('line'), 0.3, 0.5); p.tip -= 6 * c; p.drop -= c > 0.5 && k === 'mage' ? 1 : 0; }
      else { const d = 1 - this.up(t, T.pull + 0.4, 0.8); p.tip += 7 * d; p.drop += d > 0.5 ? 1 : 0; }
    });
    const C = this.P.rival, A = w => this.atId('line', w);
    const SIDE = rvq('spB', { fl: 1, fire: 0.5, wa: -150, rEx: 4, rEy: -18, rHx: 5, rHy: -23 });
    let p;
    if (won) {
      // on one knee, the blade's point in the ash and both hands on it, breathing hard; laughing; up off the knee
      const KN = rvq('kneel', { face: 0, tip: 8, lean: 3, drop: 7, fire: 0.3, rEx: 5, rEy: -16, rHx: 9, rHy: -13, wa: 88, lEx: 6, lEy: -16, lHx: 9, lHy: -15, plant: 1 });
      p = this.rvTrack([
        [0, KN],
        [T.rise, Object.assign({}, KN, { tip: -2, lean: 1 }), 0.4],
        [T.rise + 0.7, rvq('idle', { tip: -6 }), 0.7],
        [T.point + 0.3, rvq('poseD'), 0.35],
        [T.turn - 0.05, rvq('idle'), 0.35],
        [T.turn + 0.2, SIDE, 0.25],
        [T.leave + 0.25, rvq('idle', { fire: 0.4 }), 0.35],
      ], t);
      const br = 1 - this.up(t, T.rise, 0.6); p.drop += br * (Math.sin(t * TAU / 0.9) > 0 ? 1 : 0);
      const lg = ev(t, T.laugh, A('That') + 0.2, 0.2, 0.3); p.drop += lg * (Math.floor(t * 8) % 2); p.tip -= 4 * lg;
      p = this.flourish(p, t, 'poseD', T.point + 0.3, T.turn - 0.1);
    } else {
      // out of breath, the blade on his shoulder; over to him; the free hand held down; pulling him up, leaning back;
      // the point at the ground; a grin; off
      const DOWNH = rvq('idle', { lean: 3, tip: 10, drop: 2, lEx: 8, lEy: -16, lHx: 13, lHy: -12 });
      const PULL = rvq('idle', { lean: -2, tip: 2, drop: 1, ff: 2, fb: -6, lEx: 8, lEy: -19, lHx: 13, lHy: -18 });
      const GROUND = rvq('idle', { rEx: 4, rEy: -17, rHx: 8, rHy: -14, wa: 96, tip: 8, plant: 1 });
      p = this.rvTrack([
        [0, rvq('idle', { tip: 6, lean: 1 })],
        [T.hand + 0.35, DOWNH, 0.4],
        [T.grip + 0.1, DOWNH, 0.2],
        [T.let, PULL, T.upD],
        [T.ground + 0.25, GROUND, 0.4],
        [T.grin + 0.2, rvq('poseA'), 0.4],
        [T.turn + 0.1, rvq('idle'), 0.25],
        [T.turn + 0.35, SIDE, 0.25],
        [T.leave + 0.35, rvq('idle', { fire: 0.4 }), 0.35],
      ], t);
      p = this.flourish(p, t, 'poseA', T.grin + 0.2, T.turn);
      const br = 1 - this.up(t, T.hand, 0.8); p.drop += br * (Math.sin(t * TAU / 1.0) > 0 ? 1 : 0);
      // (his hand where the hero's is, while they hold on)
      const hold = ev(t, T.grip - 0.15, T.let + 0.05, 0.2, 0.25), H = this.heroHand();
      if (H && hold > 0) this.rvReach(p, C, H.x, H.y, hold);
    }
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on);
    p.breath = 0;
    return p;
  },
  heroAt(t) {
    const T = this.T, ev = this.ev, { stn } = GC, won = this.V.won, H = this.HERO, w = { x: T.hx, y: 288, on: 0, gone: 0 };
    if (won) {
      let { p, S } = this.heroStand(t, w);
      // still on guard, breathing hard; his hand comes off the sword as he laughs
      const g = 1 - this.up(t, T.rise + 0.4, 0.8);
      if (g > 0) p = poseMix(p, this.heroFlat(S.st, { f: 6, s: -5, u: 74 }, this.SIDE_L, 0.12), g);
      p.stt += Math.sin(t * TAU / 1.3) * 0.6 * (0.4 + 0.6 * g);
      return { x: w.x, y: w.y, ang: 0, p, walking: false, ladle: null, glance: false };
    }
    // down on one knee, breathing hard; a hand up to his; pulled up onto his feet
    const KNEE = { f: 9, s: 6, u: 58 }, low = 1 - smooth((t - T.pull) / T.upD);
    const SS = this.heroStride(0, 0).st;
    let p = this.heroStand(t, w).p;
    p = poseMix(p, this.heroFlat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), KNEE, this.SIDE_L, 0.3), low);
    p.stt += Math.sin(t * TAU / 1.3) * 0.7 * low;
    const reach = ev(t, T.hand + 0.2, T.let + 0.3, 0.35, 0.4);
    if (reach > 0) p = poseMix(p, poseMix(this.heroFlat(stn(7, 0, 1, 0, [5, -3], [-4, 3]), { f: 20, s: 4, u: 84 }, this.SIDE_L, 0.24), this.heroFlat(SS, { f: 18, s: 4, u: 92 }, this.SIDE_L, 0.1), 1 - low), reach);
    return { x: w.x, y: w.y, ang: 0, p, walking: false, ladle: null, glance: false };
  },
  camera(t) {
    const T = this.T, won = this.V.won;
    return this.camTrack([
      [0, { x: won ? 318 : 302, y: 244, z: 2.3 }],
      [this.S_('line') + 0.5, { x: won ? 322 : 300, y: 244, z: 2.45 }],
      [T.leave + 0.4, { x: 330, y: 242, z: 2.3 }],
      [T.leave + 3.2, { x: 360, y: 240, z: 2.1 }],
      [this.len, { x: 360, y: 240, z: 2.1 }],
    ], t);
  },
  cueList() { const T = this.T; return this.V.won ? [['up', T.rise + 0.3, 'rvStep'], ['turn', T.turn + 0.1, 'rvSwish']] : [['grip', T.grip, 'pickup'], ['turn', T.turn + 0.2, 'rvSwish']]; },
});

// ================================================================ THE BOWL (after the first duel 2, won or lost)
// Night at the camp, everyone at their places round the fire, the hero on his log stirring the pot. Someone sees a
// shape at the edge of the light (the healer, or the mage): it's him, walking in out of the dark with a bowl in his
// hand. He holds it up. Told to sit, he goes round to the pot (the mage stops him crouching down too near the fire),
// crouches, and holds the bowl out; the hero fills it from his log. He sits back on his heels across the fire, eats,
// and talks: the score, the catch or the cut, the bird. Then he stops. He sets the bowl down, looks at the hero's
// sword leaning on the log, and lifts his own up level in front of his eyes. "run my hand": his hand along
// its flat, the light in it rising, and stopping. "Never mind.": the blade back on his shoulder, up on his feet, the
// bowl held out for more. Black. Morning: the camp grey and cold, his place empty, the bowl by the ashes.
const RV2B = {
  in: [[580, 266], [510, 264], [452, 262]], edge: [452, 262],
  hot: [336, 268], sit: [388, 266],
  toHim: [[287, 249], [298, 259], [330, 270], [364, 270]],
  bowlDown: [398, 266], morning: [338, 250],
};
const Rv2Bowl = Object.assign(Object.create(Rv2Base), {
  ID: 'rivalBowl',
  // the soup's own hero (the ladle), seated the whole time
  heroSprite: CampScene.heroSprite,
    script() {
    const V = this.V, won = V.won, score = rv2Score();
    // A standalone replay can start without a previous duel on the board.
    const him = score.him || (!score.you && !won ? 1 : 0), you = score.you || (!score.him && won ? 1 : 0);
    const L = [
      { id: 'host1', react: 'notice', who: 'healer', mood: 'surprised', text: 'There\'s someone out there. Oh, it\'s just him.' },
      { id: 'host1', react: 'notice', who: 'mage', mood: 'surprised', without: 'healer', text: 'Someone\'s out there. Oh! Okay, it\'s just him.' },
      { id: 'hide', who: 'duelist', mood: 'smirk', text: 'Quick. Hide the pot.', friends: { mage: 'duck' }, cueWord: 'Hide' },
      { id: 'bowl', who: 'rival', mood: 'generous', friends: { healer: 'look' }, text: this.here('duelist') ? "I can see the pot, Simon. Is there any left? I brought my own bowl." : "Is there any left? I brought my own bowl." },
      { id: 'welcome', who: 'hero', mood: 'half', text: "I was wondering when you'd smell it." },
      { id: 'host2', who: 'healer', mood: 'smile', text: 'There\'s plenty. Go ahead and sit.' },
      { id: 'host2', who: 'mage', mood: 'happy', without: 'healer', text: 'There\'s lots! Sit anywhere. Not there, that\'s hot.' },
    ];
    if (won) {
      L.push({ id: 'score', who: 'rival', mood: 'grin', text: `So it's ${rv2Num(Math.max(him, you))} to ${rv2Num(Math.min(him, you))}. ${you > him ? 'You. ' : you === him ? 'Even. ' : ''}Which is fine. Scores go up and down. Mine mostly goes up.` });
      L.push({ id: 'steal', who: 'rival', mood: 'laughing', friends: { duelist: 'look' }, cueWord: "stealing", text: V.caught ? 'That catch, though. You threw my own bolt back at me. I\'m stealing that.' : 'That last cut, though. Where did you learn that? I\'m stealing it.' });
    } else L.push({ id: 'score', who: 'rival', mood: 'serious', text: `That was close. Closer than ${rv2Num(him)} to ${rv2Num(you)} makes it sound.` });
    L.push(
      // (his long line in two breaths, as he'd say it)
      { id: 'trail', who: 'hero', mood: 'neutral', text: won ? "I'll show you tomorrow. I'm heading up the ridge early." : "Next time I'll get you. Then I'm going up the ridge." },
      { id: 'up', who: 'rival', mood: 'grin', text: 'Are you going all the way up? Past the nest?' },
      { id: 'whyNest', who: 'hero', mood: 'neutral', text: 'Yeah. Why?' },
      { id: 'bird', who: 'rival', mood: 'grin', friends: { mage: 'notice', duelist: 'tilt' }, cueWord: 'house', text: 'There\'s a bird up there the size of a house. I came down so fast I passed a rock I\'d kicked loose. And before you ask, I wasn\'t running. It was downhill.' },
      { id: 'safe', who: 'hero', mood: 'worried', text: "Were you up there on your own?" },
      { id: 'company', who: 'rival', mood: 'quiet', text: "Yeah. Most days I am." },
      { id: 'quiet', text: 'For a while the only sound is his spoon scraping the bowl.', pre: 1.2 },
      { id: 'look', text: 'He glances at {hero}\'s sword, then down at his own. This time {hero} notices.', pre: 0.4 },
      { id: 'yours', who: 'rival', mood: 'quiet', friends: { hero: 'bow' }, text: 'Does yours ever say anything?', pre: 0.5 },
      { id: 'no', who: 'hero', mood: 'neutral', text: 'Why? Does yours?', pre: 0.3 },
      { id: 'mine', who: 'rival', mood: 'serious', friends: { healer: 'soft' }, cueWord: "warm", text: 'Sometimes I run my hand along here and it gets warm. Do you think the embers can hear us?' },
      { id: 'answer', who: 'hero', mood: 'neutral', text: "I don't know. What do you say to it?", friends: { healer: 'look' } },
      { id: 'never', who: 'rival', mood: 'quiet', friends: { duelist: 'tilt' }, cueWord: "soup", text: 'What I did that day. Who I ran into. Is there any more soup?', pre: 0.6 },
      { id: 'more', who: 'hero', mood: 'half', text: "Yeah. Bring your bowl over." },
      { id: 'invite', who: 'hero', mood: 'neutral', text: this.anyHere() ? "You can just come and sit with us, you know. Even if we've eaten." : "If you see my fire, come and sit with me. Even if I've eaten.", friends: { mage: 'soft' } },
      { id: 'accept', who: 'rival', mood: 'quiet', text: "...I might do that." },
      { id: 'morn', text: won && V.give ? 'He eats two more bowls. In the morning he\'s gone. The bowl is washed and left by the fire, with a whetstone in it.'
        : 'In the morning he\'s gone. The bowl is washed and left by the fire.' });
    return L;
  },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    const host = this.here('healer') ? 'healer' : this.here('mage') ? 'mage' : null; this.host = host;
    T.in = 1.0; T.edge = T.in + this.walkLen(RV2B.in, 28);
    this.wait = (i, t) => {
      const id = this.LINES[i].id;
      if (id === 'host1' || id === 'hide') return Math.max(t, T.in + 1.6);
      if (id === 'bowl') { t = Math.max(t, T.edge + 0.3); T.lift = t + 0.1; return t; }
      if (id === 'host2') {
        if (host === 'mage') { T.go = this.E[i - 1] + 0.1; T.hotArr = T.go + this.walkLen([RV2B.edge, RV2B.hot], 26); return Math.max(t, T.hotArr - 1.2); }
        return t;
      }
      if (id === 'score') {
        // over to the pot, the bowl filled, and back to sit on his heels: then he talks
        const h = this.li('host2');
        if (host === 'mage') { T.down = this.at(h, 'Not') - 0.55; T.hop = this.at(h, 'hot') - 0.05; T.go2 = T.hop + 0.55; T.sitArr = T.go2 + this.walkLen([RV2B.hot, RV2B.sit], 24); }
        else { T.go = h >= 0 ? this.at(h, 'Go') + 0.2 : this.E[i - 1] + 0.2; T.sitArr = T.go + this.walkLen([RV2B.edge, [420, 268], RV2B.sit], 26); }
        T.sit = T.sitArr + 0.05;
        // the hero up off his log with the pot, round the front of the fire to him, the bowl filled, and back
        T.hUp = T.sit + 0.4; T.hWalk = T.hUp + 1.0; T.walkD = this.walkLen(RV2B.toHim, CS.V); T.hArr = T.hWalk + T.walkD;
        T.hold = T.hArr - 0.7; T.full = T.hArr + 1.5; T.hBack = T.hArr + 1.9; T.hBackArr = T.hBack + 0.35 + T.walkD; T.hSit = T.hBackArr + 0.35;
        return Math.max(t, T.full + 0.5);
      }
      if (id === 'look') { T.set = t + 0.6; T.lookSw = t + 1.3; T.lookMine = this.atLater = t + 2.8; return t; }
      if (id === 'yours') return Math.max(t, T.lookMine + 0.9);
      if (id === 'never') { T.dark = 0; return t; }
      if (id === 'morn') { T.dark = this.E[i - 1] + 0.7; T.morn = T.dark + 1.8; return Math.max(t, T.morn + 1.6); }
      return t;
    };
    this.times(0, 0);
    if (T.go == null) T.go = Infinity;
    const A = (id, w) => this.atId(id, w);
    T.run = A('mine', 'run') - 0.2; T.stopRun = A('mine', 'embers') + 0.6;
    T.mind = this.S_('never') + 0.15; T.rStand = Math.max(A('never', 'Is') - 0.3, T.mind + 1.0); T.more = Math.max(A('never', 'more') - 0.1, T.rStand + 1.0);
    this.out = this.E[this.LINES.length - 1] + 0.8; this.len = this.out + 1.6;
    this.darkAt = t => this.up(t, T.dark, 1.2) * (1 - this.up(t, T.morn, 1.4));
  },

  // ---------------------------------------------------------------- where they are
  place(k, t) {
    const T = this.T;
    if (k !== 'rival') { const S = Camp.SEATS[k]; return { x: S.x, y: S.y, dir: S.dir, on: 0, gone: 0 }; }
    // in out of the dark; (with the mage) to the hot spot, down, up again; to the pot; to his place across the fire;
    // a step toward the pot for more
    let w;
    if (t < T.go) w = this.walk(t, T.in, RV2B.in, 28);
    else if (this.host === 'mage' && t < T.go2) w = this.walk(t, T.go, [RV2B.edge, RV2B.hot], 26);
    else if (t < T.rStand + 0.3) w = this.host === 'mage' ? this.walk(t, T.go2, [RV2B.hot, RV2B.sit], 24) : this.walk(t, T.go, [RV2B.edge, [420, 268], RV2B.sit], 26);
    else w = this.walk(t, T.rStand + 0.35, [RV2B.sit, [370, 266]], 18);
    // (the hop up off the hot ground: back a step)
    let x = w.x;
    if (this.host === 'mage' && t > T.hop && t < T.go2 + 0.2) x += 5 * Math.sin(Math.PI * clamp((t - T.hop) / 0.45, 0, 1)) * 0.6;
    const hopY = this.host === 'mage' ? 6 * Math.sin(Math.PI * clamp((t - T.hop) / 0.4, 0, 1)) : 0;
    // (he faces left the whole time: into the camp, at the pot, at the hero)
    return { x, y: w.y, dir: -1, on: w.on, gone: w.gone, lift: hopY };
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w);
    if (k === 'rival') return this.rivalPose(t);
    // round the fire as always; they look up at him when he comes, and down when it goes quiet
    const p = Object.assign({}, Camp.pose(k, t));
    const look = Math.max(ev(t, T.in + 1.2, this.S_('quiet') + 0.4, 0.6, 0.8), ev(t, this.S_('yours') - 0.1, T.dark, 0.5, 0.5));
    const hush = ev(t, this.S_('quiet') + 0.2, this.S_('yours'), 0.5, 0.4);
    if (k === 'duelist') {
      const warn = ev(t, this.S_('hide'), this.E_('hide') - 0.1, 0.25, 0.45);
      this.toward(p, { lHx: 7, lHy: -25, lean: 4, tip: 4 }, warn);
      p.tip += 9 * ev(t, A('bowl', 'Simon'), A('bowl', 'left'), 0.25, 0.45);
    }
    if (k === 'mage') { p.tip = lerp(p.tip, -1, look); p.look = look > 0.5 ? 1 : p.look; p.tip += 4 * hush; }
    else { p.tip = (p.tip || 0) - 3 * look + 3 * hush; }
    if (k === this.host) {
      // "There's someone out there.": up straight, leaning to see; then easy again
      const see = ev(t, this.S_('host1') - 0.2, A('host1', 'Oh') + 0.1, 0.25, 0.4); p.lean = (p.lean || 0) - 1.2 * see; p.tip -= 3 * see;
      if (k === 'healer') {
        // "Go ahead and sit.": a hand out, palm up, at the place by the pot
        const sit = ev(t, A('host2', 'Go') - 0.2, this.E_('host2'), 0.3, 0.4); this.toward(p, { lEx: 7, lEy: -18, lHx: 12, lHy: -17, tip: -2 }, sit);
      } else {
        // "Sit anywhere.": the pen waved at the clearing; "Not there, that's hot!": both hands up
        const any = ev(t, A('host2', 'Sit') - 0.1, A('host2', 'Not') - 0.1, 0.25, 0.2); p.rHx += 4 * any; p.rHy -= 6 * any;
        const no = ev(t, A('host2', 'Not') - 0.2, this.E_('host2') - 0.2, 0.15, 0.4), q = t - A('host2', 'Not');
        if (no > 0) { this.toward(p, { lEx: 5, lEy: -24, lHx: 8 + 1.5 * Math.sin(q * 16), lHy: -31, rEx: -2, rEy: -23, rHx: -2, rHy: -30 }, no); p.drop += no > 0.5 && Math.sin(q * 12) > 0 ? -1 : 0; }
      }
    }
    return p;
  },
  rivalPose(t) {
    const T = this.T, ev = this.ev, A = (id, w) => this.atId(id, w), C = this.P.rival, won = this.V.won;
    const pointAt = A('steal', this.V.caught ? 'You' : 'Where');
    // standing with the bowl in his free hand (the blade on his shoulder, its light low: the sword "quiet")
    const STAND = rvq('idle', { lEx: 6, lEy: -18, lHx: 8, lHy: -19, fire: 0.25 });
    const SHOW = rvq('idle', { lEx: 8, lEy: -23, lHx: 12, lHy: -28, tip: -9, fire: 0.25 });
    const LOW = rvq('kneel', { face: 0, tip: 4, lean: 3, drop: 6, lEx: 8, lEy: -16, lHx: 13, lHy: -17, fire: 0.2, rEx: 3, rEy: -15, rHx: 3, rHy: -19, wa: -150 });
    // on his heels across the fire: the bowl in his lap, the blade back over his shoulder
    const HEELS = rvq('kneel', { face: 0, tip: 2, lean: 1, drop: 7, ff: 5, fb: -5, lEx: 6, lEy: -14, lHx: 9, lHy: -13, rEx: 3, rEy: -15, rHx: 3, rHy: -19, wa: -150, fire: 0.25 });
    const EAT = Object.assign({}, HEELS, { lEx: 7, lEy: -19, lHx: 6, lHy: -26, tip: 6 });
    const LIFT = Object.assign({}, HEELS, { lEx: 8, lEy: -21, lHx: 12, lHy: -27, tip: -6 });
    const POINT = Object.assign({}, HEELS, { rEx: 6, rEy: -19, rHx: 12, rHy: -21, wa: -4, tip: -4, fire: 0.4 });
    const WIDE = Object.assign({}, HEELS, { lEx: 8, lEy: -24, lHx: 13, lHy: -30, rEx: 2, rEy: -22, rHx: 4, rHy: -29, wa: -92, tip: -8, fire: 0.3 });
    const DOWN = Object.assign({}, HEELS, { tip: 8, lean: 2 });
    const SET = Object.assign({}, HEELS, { tip: 10, lean: 3, lEx: 8, lEy: -12, lHx: 12, lHy: -7 });
    const LEVEL = rvq('wlSet', { face: 0, drop: 7, ff: 5, fb: -5, tip: 6, lean: 1, rHy: -19, rEy: -15, lHy: -19, lEy: -16, fire: 0.35 });
    const RUN = rvq('wlRun', { face: 0, drop: 7, ff: 5, fb: -5, tip: 6, lean: 1, rHy: -19, rEy: -15, lHy: -20, lEy: -17, fire: 1.5 });
    const MORE = rvq('idle', { lEx: 9, lEy: -21, lHx: 15, lHy: -22, tip: -2, lean: 1, fire: 0.25 });
    const K = [
      [0, STAND],
      [T.lift + 0.35, SHOW, 0.35],
      [A('bowl', 'bowl') + 0.1, SHOW, 0.2],
      [this.E_('bowl') + 0.25, STAND, 0.45],
    ];
    if (this.host === 'mage') K.push([T.down + 0.5, LOW, 0.5], [T.hop + 0.02, LOW, 0.05], [T.hop + 0.2, rvq('idle', { drop: -1, tip: -8, lean: -2, lEx: 8, lEy: -22, lHx: 11, lHy: -26, fire: 0.25 }), 0.18, 'out'], [T.go2 + 0.2, STAND, 0.35]);
    K.push(
      [T.sit + 0.5, HEELS, 0.55],
      [T.hold + 0.4, Object.assign({}, HEELS, { lEx: 8, lEy: -18, lHx: 12, lHy: -20, tip: -3 }), 0.4],
      [T.full + 0.1, Object.assign({}, HEELS, { lEx: 8, lEy: -18, lHx: 12, lHy: -20, tip: -3 }), 0.1],
      [T.full + 0.6, HEELS, 0.45],
    );
    if (won) K.push(
      [A('score', 'Which') - 0.1, HEELS, 0.1], [A('score', 'Mine') + 0.2, LIFT, 0.35], [this.E_('score') - 0.1, HEELS, 0.4],
      [pointAt - 0.2, HEELS, 0.1], [pointAt + 0.15, POINT, 0.35], [A('steal', 'stealing') - 0.3, POINT, 0.2], [A('steal', 'stealing') + 0.15, HEELS, 0.4],
    );
    else K.push([this.S_('score') + 0.3, DOWN, 0.5], [this.E_('score') - 0.1, HEELS, 0.5]);
    K.push(
      [A('up', 'up') - 0.05, HEELS, 0.1], [A('up', 'up') + 0.25, LIFT, 0.3], [A('up', 'nest') + 0.2, HEELS, 0.4],
      [A('bird', 'bird') - 0.1, HEELS, 0.1], [A('bird', 'size') + 0.1, WIDE, 0.4], [A('bird', 'house') + 0.3, WIDE, 0.2], [A('bird', 'came') + 0.2, HEELS, 0.4],
      [A('bird', 'before') - 0.05, HEELS, 0.05], [A('bird', 'before') + 0.25, LIFT, 0.3], [A('bird', 'running') + 0.2, HEELS, 0.4],
      [this.S_('quiet') + 0.7, DOWN, 0.9],
      [T.set + 0.55, SET, 0.55],
      [T.lookSw - 0.05, Object.assign({}, HEELS, { tip: 4, lHx: 6, lHy: -12, lEy: -13 }), 0.5],
      [T.lookMine + 0.6, LEVEL, 0.7],
      [T.run - 0.05, LEVEL, 0.1],
      [T.run + 0.9, RUN, 0.95, 'lin'],
      [T.stopRun, RUN, 0.2],
      [T.stopRun + 0.6, Object.assign({}, LEVEL, { fire: 0.5 }), 0.6],
      [T.mind + 0.6, Object.assign({}, HEELS, { lEx: 8, lEy: -12, lHx: 12, lHy: -7 }), 0.6],
      [T.rStand - 0.05, Object.assign({}, HEELS, { lEx: 8, lEy: -12, lHx: 12, lHy: -7 }), 0.2],
      [T.rStand + 0.5, STAND, 0.5],
      [T.more + 0.3, MORE, 0.4],
    );
    let p = this.rvTrack(K, t);
    // eating, while he sits and talks, between the moves: the bowl up to his mouth now and then
    if (t > T.full + 0.8 && t < this.S_('quiet') + 0.5) {
      const u = (t - T.full - 0.8) % 4.6, e = ev(u, 0.2, 1.3, 0.3, 0.35);
      const busy = Math.max(ev(t, A('score', 'Mine') - 0.1, this.E_('score'), 0.1, 0.2), won ? ev(t, pointAt - 0.3, A('steal', 'stealing') + 0.5, 0.1, 0.2) : 0,
        ev(t, A('up', 'up') - 0.2, A('up', 'nest') + 0.5, 0.1, 0.2), ev(t, A('bird', 'size') - 0.3, A('bird', 'running') + 0.5, 0.1, 0.2));
      p = poseMix(p, EAT, e * (1 - busy));
    }
    // the bowl held under the ladle while the hero fills it
    if (this.bowl) { const hold = ev(t, T.hold, T.full, 0.3, 0.3); if (hold > 0) this.rvReach(p, C, this.bowl.x - 1, this.bowl.y + 4, hold); }
    if (C.on > 0.01) this.castWalk(p, C.gone, C.on);
    // laughing at his own story (the bird); a breath now and then
    const lg = ev(t, A('bird', 'downhill') - 0.1, this.E_('bird'), 0.2, 0.3); p.drop += lg * (Math.floor(t * 7) % 2);
    p.breath = 0;
    return p;
  },
  // where his bowl is now (and if it's full): in his free hand, set down beside him, or (the morning) by the ashes
  bowlAt(t) {
    const T = this.T;
    if (t >= T.morn) return { x: RV2B.morning[0], y: RV2B.morning[1], full: false, ground: true };
    const H = this.rvHandL(); if (!H) return null;
    const down = t > T.set + 0.5 && t < T.rStand + 0.1;
    if (down) return { x: RV2B.bowlDown[0], y: RV2B.bowlDown[1] - 1, full: t < T.full + 30, ground: true };
    return { x: H.x - 1, y: H.y + 1, full: t > T.full && t < T.more + 3 ? t < this.S_('never') : false };
  },

  // ---------------------------------------------------------------- the hero on his log
  heroAt(t) {
    const T = this.T, ev = this.ev, up = this.up, H = this.HERO, { pz, stn } = GC, lost = !this.V.won;
    const SEAT = stn(7, -1, 0.8, 0, [7, -3], [8, 3]), STAND = stn(12, 0, 1, 0, [2, -3], [-2, 3]);
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 0 });
    // (lost: his far hand held against his ribs, where it hurts, while he sits)
    const hL = lost ? { f: 5, s: -2, u: 80 } : H.knee;
    const o = { walking: false, x: CNP.heroSeat[0], y: CNP.heroSeat[1], ang: Math.PI / 4, lad: 44, pot: 0, ladle: t < T.morn ? 'hero' : null, glance: false, pour: 0 };
    if (t >= T.morn) { o.p = flat(SEAT, { f: 11, s: 2, u: 63 }, { f: 11, s: -2, u: 62 }, 0.26); o.p.stt += Math.sin(t * TAU / 3.4) * 0.3; return o; }
    // on his log, stirring (slower when it hurts); still while it goes quiet, and while he answers
    const seatPose = () => {
      const still = ev(t, this.S_('quiet') + 0.4, T.dark, 0.8, 0.5), stir = 1 - still, w = t * TAU / (lost ? 2.4 : 1.9);
      const p = flat(SEAT, H.stir, hL, 0.26);
      p.hRs += 5 * stir * Math.sin(w); p.hRu += 3.5 * stir * Math.cos(w); p.leanF += 0.02 * stir * Math.cos(w); p.twist += 0.05 * stir * Math.sin(w);
      p.stt += Math.sin(t * TAU / 3.4) * 0.3;
      o.lad = 44 + 13 * stir * Math.sin(w);
      // "No.": he looks up from the fire to answer
      p.leanF -= 0.12 * ev(t, this.S_('no') - 0.3, this.E_('no') + 0.2, 0.3, 0.6);
      // "Is there more of this?": a breath out through his nose
      p.stt += 0.6 * ev(t, T.more + 0.2, T.more + 0.6, 0.1, 0.3);
      return p;
    };
    if (t < T.hUp) { o.p = seatPose(); return o; }
    // up off the log with the pot, turning to him (as on the first night)
    if (t < T.hWalk) {
      const k = smooth((t - T.hUp) / 0.85);
      const p = poseMix(flat(SEAT, H.up, H.knee, 0.2), flat(STAND, H.carry, H.potL, 0.06), k);
      p.leanF += 0.3 * Math.sin(Math.PI * k);
      o.x = lerp(CNP.heroSeat[0], CNP.heroUp[0], k); o.y = lerp(CNP.heroSeat[1], CNP.heroUp[1], k);
      o.pot = smooth((k - 0.45) / 0.5); o.ang = lerp(Math.PI / 4, 0, up(t, T.hUp + 0.6, 0.4)); o.lad = lerp(-60, 70, k);
      o.p = p; return o;
    }
    // round the front of the fire to him; the ladle into the pot and over into his bowl
    if (t < T.hBack) {
      o.pot = 1; o.lad = 70;
      const w = this.walk(t, T.hWalk, RV2B.toHim, CS.V);
      o.x = w.x; o.y = w.y; o.walking = w.spd > 1; o.ang = 0;
      let p = this.heroWalkPose(w, flat);
      const a = T.hArr, dip = ev(t, a + 0.1, a + 0.6, 0.3, 0.25), pour = ev(t, a + 0.6, a + 1.55, 0.35, 0.4);
      if (!o.walking) { p = poseMix(p, flat(STAND, H.dip, H.potL, 0.1), dip); p = poseMix(p, flat(STAND, { f: 30, s: 4, u: 100 }, H.potL, 0.12), pour); }
      o.lad += 25 * dip - 30 * pour + 45 * ev(t, a + 1.0, a + 1.45, 0.15, 0.2);
      o.pour = ev(t, a + 1.05, a + 1.45, 0.08, 0.1);
      o.p = p; return o;
    }
    // back round the fire, and down onto the log with the pot back on its coals
    if (t < T.hSit) {
      o.pot = 1; o.lad = 70;
      const w = this.walk(t, T.hBack + 0.35, RV2B.toHim.slice().reverse(), CS.V);
      o.x = w.x; o.y = w.y; o.walking = w.spd > 1; o.ang = lerp(0, Math.PI, up(t, T.hBack, 0.3));
      o.p = this.heroWalkPose(w, flat);
      if (w.done) o.ang = lerp(Math.PI, Math.PI / 4, up(t, T.hBackArr, 0.3));
      return o;
    }
    const k = smooth((t - T.hSit) / 0.85);
    o.x = lerp(CNP.heroUp[0], CNP.heroSeat[0], k); o.y = lerp(CNP.heroUp[1], CNP.heroSeat[1], k);
    o.pot = 1 - smooth((k - 0.2) / 0.6);
    const sp = seatPose(), lad = o.lad;
    const p = poseMix(flat(STAND, H.carry, H.potL, 0.06), sp, k); p.leanF += 0.3 * Math.sin(Math.PI * k);
    o.lad = lerp(70, lad, k);
    o.p = p; return o;
  },
  seated(t) { const T = this.T; return t < T.hUp + 0.4 || t > T.hSit + 0.5; },

  // ---------------------------------------------------------------- the camera (slow drifts, no cuts but the night's)
  camera(t) {
    const T = this.T;
    if (t >= T.morn - 0.05) return { x: 330 + 4 * this.up(t, T.morn, 6), y: 238, z: 3.0 - 0.15 * this.up(t, T.morn, 6) };
    return this.camTrack([
      [0, { x: 326, y: 230, z: 2.5 }],
      [T.in + 0.6, { x: 330, y: 232, z: 2.45 }],
      [T.edge, { x: 391, y: 238, z: 1.98 }],
      [this.S_('welcome'), { x: 367, y: 239, z: 1.68 }],
      [T.sit, { x: 365, y: 240, z: 2.1 }],
      [T.hArr + 0.2, { x: 344, y: 242, z: 2.6 }],
      [T.full + 0.4, { x: 344, y: 242, z: 2.6 }],
      [T.hSit + 0.8, { x: 338, y: 240, z: 2.02 }],
      [this.S_('quiet') + 0.4, { x: 338, y: 240, z: 2.04 }],
      [T.lookMine, { x: 349, y: 240, z: 2.22 }],
      [this.E_('mine'), { x: 342, y: 240, z: 2.18 }],
      [T.rStand + 0.2, { x: 335, y: 240, z: 2.02 }],
      [T.dark + 1.3, { x: 332, y: 239, z: 2.12 }],
    ], t);
  },

  // ---------------------------------------------------------------- one frame: the camp at night (or morning)
  render(ctx, t) {
    this.t = t;
    this.sounds(t);
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Lens.focus = 470;
    const g = Lens.begin();
    if (!Camp.bg) Camp.build();
    const morn = t >= this.T.morn, F = CAMP.fire, I = morn ? 0 : Camp.flick(t), L = CAMP.lantern;
    g.drawImage(Camp.bg, -CAMP.M, -CAMP.M);
    if (morn) this.dawnLight(g, t); else Camp.light(g, t, I);
    const all = [];
    for (const k of this.kinds) {
      if (k === 'rival' && morn) continue;
      if (k !== 'hero') this.P[k] = this.place(k, t);
      const st = this.sprite(k, t);
      if (st && st.w) all.push({ k, at: this.P[k], st });
    }
    all.sort((a, b) => a.at.y - b.at.y);
    for (const s of all) {
      const dx = s.at.x - F.x, sway = 1 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      sprShadow(g, s.st, s.at.x, s.at.y, morn ? 0.3 : Math.sign(dx || 1) * 0.95 * sway, morn ? 0.12 : 0.16, morn ? 0.3 : 0.5);
    }
    const beat = morn ? null : this.stageReaction(t, all);
    const B = this.bowlAt(t);
    Lens.chunky(q => {
      if (!morn) { Camp.drawStars(q, t); Camp.drawLantern(q, t); Camp.drawCandle(q, t); }
      this.drawPot(q, t, I, morn);
      if (morn) this.drawAshes(q, t); else Camp.drawFire(q, t, I);
      if (B && B.ground) rv2dBowl(q, B.x, B.y, B.full, t, morn && this.V.won && this.V.give);
    });
    for (const s of all) {
      const nearL = s.k === 'hero' && this.seats.hero && this.seats.hero.hands && this.seats.hero.hands.nearL;
      if (s.k === 'hero' && !morn && !nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      campSprite(g, s.st, s.at.x, (s.yDraw ?? s.at.y) - (s.at.lift || 0), morn ? 0.6 : s.k === 'mage' ? 0.78 * I : I);
      if (s.k === 'hero' && !morn && nearL) Lens.chunky(q => this.drawCarried(q, t, I));
      if (s.k === 'rival') { const fn = this.afterOf('rival'); if (fn) Lens.chunky(fn); if (B && !B.ground) Lens.chunky(q => rv2dBowl(q, B.x, B.y, B.full, t, false)); }
    }
    if (!morn) Lens.chunky(q => this.drawPour(q, t));
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); };
    if (!morn) {
      blob(F.x, F.y - 12, 35, [255, 140, 60], 0.23 * I); blob(F.x, F.y - 6, 14, [255, 210, 140], 0.32 * I);
      blob(L.x, L.y + 2, 12, [255, 200, 120], 0.35); blob(CAMP.candle.x, CAMP.candle.y - 3, 6, [255, 200, 120], 0.3);
      if (this.here('mage')) blob(Camp.SEATS.mage.x - 6, Camp.SEATS.mage.y - 10, 8, [160, 200, 255], 0.07 + 0.03 * Math.sin(t * 1.7));
      blob(408, 128, 20, [150, 160, 220], 0.12);
    } else blob(F.x, F.y - 2, 8, [255, 120, 60], 0.12 + 0.04 * Math.sin(t * 2.1));
    g.restore();
    Lens.chunky(q => {
      for (let k = 0; k < 110; k++) {
        const x = Math.round(150 + hash2(k, 1, 31) * 340), base = 300, h = 8 + Math.round(hash2(k, 2, 31) * 14), lean = (hash2(k, 3, 31) - 0.5) * 0.8 + 0.12 * Math.sin(t * 0.8 + k);
        q.fillStyle = morn ? (hash2(k, 4, 31) < 0.5 ? '#1c2228' : '#242c30') : hash2(k, 4, 31) < 0.5 ? '#0a0e10' : '#10161a';
        for (let j = 0; j < h; j++) q.fillRect(Math.round(x + lean * j), base - j, j < h - 3 ? 2 : 1, 1);
      }
    });
    this.drawReaction(beat);
    Lens.end(ctx, { tilt: 0.5 });
    Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  // the pot on its coals (cold in the morning: no steam, no glow)
  drawPot(q, t, I, morn) {
    const [x, y] = CNP.pot, H = this.P.hero && this.P.hero.h;
    if (!morn) {
      const fk = Math.floor(t * 4);
      for (let i = -7; i <= 7; i++) for (let j = 0; j <= 1; j++) {
        if (Math.abs(i) > 7 - j * 2) continue;
        const h = hash2(i, j + fk * 3, 63);
        q.fillStyle = h < 0.14 ? '#ffb040' : h < 0.45 ? '#d8401c' : h < 0.8 ? '#8a1c16' : '#3a0c10'; q.fillRect(x + i, y + j, 1, 1);
      }
      if (!(H && H.pot > 0)) csPot(q, x, y, t, I);
    }
  },
  // the pot hanging from his far hand while he carries it (the first night's)
  drawCarried(q, t, I) {
    const S = this.seats.hero, H = this.P.hero && this.P.hero.h; if (!S || !S.hands || !H || !(H.pot > 0)) return;
    const hx = H.x + S.hands.L.x, hy = H.y + S.hands.L.y, k = H.pot;
    const x = Math.round(lerp(CNP.pot[0], hx, k)), y = Math.round(lerp(CNP.pot[1], hy + 9, k));
    csPot(q, x, y, t, I, true);
    if (k > 0.3) { q.fillStyle = '#2a2428'; for (let i = 1; i < 6; i++) { q.fillRect(Math.round(lerp(x - 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); q.fillRect(Math.round(lerp(x + 4, hx, i / 6)), Math.round(lerp(y - 7, hy, i / 6)), 1, 1); } }
  },
  // the fire burnt down: a grey heap, a last red coal, a thread of smoke going straight up in the still air
  drawAshes(q, t) {
    const F = CAMP.fire;
    for (let i = -9; i <= 9; i++) for (let j = 0; j < 4; j++) {
      if (Math.abs(i) > 9 - j * 2) continue;
      const h = hash2(i, j, 811);
      q.fillStyle = j === 0 ? '#2a2a30' : h < 0.2 ? '#6a6670' : h < 0.6 ? '#4a4850' : '#3a3840'; q.fillRect(F.x + i, F.y + 1 - j, 1, 1);
    }
    for (const [i, j] of [[-6, 1], [-2, 2], [3, 1], [6, 0]]) { q.fillStyle = '#2a1a14'; q.fillRect(F.x + i - 2, F.y + j - 1, 5, 1); }
    q.fillStyle = Math.sin(t * 2.1) > 0 ? '#c84a20' : '#8a2a16'; q.fillRect(F.x + 1, F.y - 2, 1, 1);
    for (let k = 0; k < 16; k++) {
      const ph = (t * 0.12 + k / 16) % 1, sx = F.x + 1 + Math.sin(ph * 6 + t * 0.4) * (1 + ph * 4), sy = F.y - 4 - ph * 46;
      if (bayer(Math.round(sx), Math.round(sy)) < (1 - ph) * 0.6) { q.fillStyle = ph < 0.4 ? '#b8bcc8' : '#8a8e9c'; q.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
    }
  },
  // the morning's light: grey-blue and even, a little warmer low in the sky
  dawnLight(g, t) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply';
    const yk = y => clamp((y * APX + LPAD) / Lens.H, 0, 1), gr = g.createLinearGradient(0, 0, 0, Lens.H);
    gr.addColorStop(0, '#c8c4dc'); gr.addColorStop(yk(180), '#e0c4c0'); gr.addColorStop(yk(214), '#8088a4'); gr.addColorStop(1, '#646a88');
    g.fillStyle = gr; g.fillRect(0, 0, Lens.W, Lens.H);
    g.restore();
  },
  cueList() {
    const T = this.T, L = [['lift', T.lift + 0.2, 'pickup'], ['stand', T.hUp + 0.3, 'step'], ['fill', T.hArr + 1.1, 'pickup'], ['run', T.run + 0.1, 'rvGlint'], ['more', T.more, 'pickup']];
    if (this.host === 'mage') L.push(['hot', T.hop, 'rvJump']);
    return L;
  },
});
// a small wooden bowl (x, y: the middle of its rim): full (soup in it, a little steam), stone (a whetstone in it)
function rv2dBowl(q, x, y, full, t, stone) {
  x = Math.round(x); y = Math.round(y);
  const R = ['abbbbba', '.accca.', '..aaa..'], pal = { a: '#3a2214', b: full ? '#b8803a' : '#5a3a24', c: '#8a5a32' };
  R.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]]) { q.fillStyle = pal[r[i]]; q.fillRect(x - 3 + i, y + j, 1, 1); } });
  q.fillStyle = '#c89050'; q.fillRect(x + 2, y + 1, 1, 1);
  if (stone) { q.fillStyle = '#6a7080'; q.fillRect(x - 2, y - 1, 4, 1); q.fillStyle = '#9aa0b0'; q.fillRect(x - 1, y - 1, 2, 1); }
  if (full) for (let k = 0; k < 3; k++) {
    const ph = (t * 0.5 + k / 3) % 1, sx = x + Math.sin(ph * 5 + k * 2) * 1.6, sy = y - 2 - ph * 8;
    if (bayer(Math.round(sx), Math.round(sy)) < (1 - ph) * 0.6) { q.fillStyle = '#a8a4b0'; q.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
  }
}

// ================================================================ registering
// (the same ids carry different scenes run to run: the one the pictures were built as is played, and is put in
// Cutscene.anim in place of this stand-in, so keys and drawing go straight to it)
const rv2dPick = which => ({ start(s, E, then) { const A = which(); if (typeof Cutscene !== 'undefined' && Cutscene.anim === this) Cutscene.anim = A; A.start(s, E, then); } });
Object.assign(ANIM_SCENES, {
  rivalScore: rv2dPick(() => (rv2dPanel('rivalScore').scene === 'again' ? Rv2Again : Rv2Score)),
  rivalTogether: Rv2Together,
  rivalBowl: rv2dPick(() => (rv2dPanel('rivalBowl').scene === 'after' ? Rv2After : Rv2Bowl)),
});
