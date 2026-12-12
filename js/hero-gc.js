'use strict';
// The hero, built the Gravecaller way (v0.4.0, 2026-12-04). The user asked to "just steal how
// gravecaller does it (my other game so its ok)" and then: "i dont want the hero to be an exact copy of
// gravecaller but i wanted that to be referenced". So the method is Gravecaller's and the man is ours.
//
// Gravecaller's own code, bundled in js/gc/hunter.js, moves and draws him:
//   - a 3D biped rig that chases pose targets (crouch, leans, chest twist, hand targets, blade yaw and
//     pitch, the sprite's stance), solves arms and legs by IK, and swings the scarf and hair as verlet
//     chains;
//   - hunterFrame, which lays hand-drawn head, torso and leg maps (five views) and draws the arms, cloth
//     and sword round them from the rig.
// What is his own: the maps below (his fluffy silver hair and bangs, a short black jacket with gold
// trim and buttons, the red scarf at his throat, a brown belt, boots with red cuffs), his colours, a
// long torn scarf for his cape in place of the hunter's coat tails, no pauldron, two bare hands, and his
// own straight blade with an ember core.
// (plan 42, B1, 2026-12-11) Brought toward the user's turnaround (docs/look/art-round2/turnarounds/hero.png) without
// changing his build or any pose: lavender-silver hair with a lock over his near eye (one grey eye shows, as in the
// portraits), a plum-black coat with old-gold trim, a brown strap across the chest with a buckle and a second belt
// on the coat skirt, two buckled straps on each boot (in place of the red cuffs, the run's legs too), and a slim
// single-edged dark blade with a red ember core.
//
// Our moves still name their key poses (gatherA, cutA, ...). Here each name is a pose of the rig (most
// begin as one of Gravecaller's attacks), flattened into plain numbers so the view can blend them like
// any other fighter's. The view gives the rig 60 steps a second (live) and it chases the blend, as
// Gravecaller's player does.

// His hand-drawn maps, in the hunter's format and letters (16 x 18 heads, 14 x 16 torsos with the belt on
// row 8). Views he never shows yet fall back to the hunter's.
//   1-5 hair   a s S skin   e i eye and iris   k K J red scarf   p q r t v jacket   g G gold trim
//   l L belt   y gold buckle and buttons     n N M o O Q near leg, boot   6 7 8 9 far leg, boot
const HERO_GC_MAPS = {
  head: {
    E: [
      '.....4...4......',
      '..4..434.44.....',
      '..3434554455....',
      '.344555545554...',
      '23455555455554..',
      '.2345554455554..',
      '12344555445544..',
      '123344443445543.',
      '.12333443345542.',
      '1.12333324544S..',
      '.11223322343SS..',
      '..1122221aS11S..',
      '...11221asSSeS..',
      '....1121asSSiSS.',
      '.....1.asSSSSS..',
      '.......aasSSSS..',
      '........aasSSa..',
      '.......aaas.....',
    ],
    SE: [
      '......4...4.....',
      '...4..434.454...',
      '..343.45544554..',
      '.3445555455554..',
      '234555554555554.',
      '.23455554455554.',
      '1234455544555443',
      '1233444434455432',
      '.12333444334542.',
      '1.1233333244431.',
      '.1122332aS3432S.',
      '..11222as3S11SS.',
      '...1121as3SSeS..',
      '....11.as2SSiS..',
      '.......asSSSSa..',
      '.......aasSSSa..',
      '........asSSa...',
      '........aas.....',
    ],
    S: [
      '.....4....4.....',
      '...4.344.443.4..',
      '..3434554455434.',
      '.34455554555544.',
      '2345555545555543',
      '.23455544455543.',
      '1234455444554432',
      '1233444343444321',
      '.12334433344321.',
      '1.122333233221.1',
      '.1122aS343Sa221.',
      '..112aS33S1a21..',
      '...11as3SSesa1..',
      '....1as2SSiSa...',
      '.....asSSSSa....',
      '......asSSa.....',
      '.......asSa.....',
      '.......aaa......',
    ],
  },
  torso: {
    SE: [
      '...kKJJJKk....',
      '..kKJJJJKKk...',
      '..qkKKJJKkGq..',
      '.qrLlvkKkgGq..',
      '.qrtvlrrrGyq..',
      '..qrtryrrgGq..',
      '..pqrtrlrGyq..',
      '...pqrrrlgGq..',
      '...lLLLLLyyL..',
      '..qrrtrrrrGq..',
      '.qrlLLyLLlGq..',
      '.qrtvrrrrrGtq.',
      'qrtvrrrg.gGrq.',
      '.gGGGgg...gGg.',
      '..............',
      '..............',
    ],
    E: [
      '....kKJJKk....',
      '...kKJJJJKk...',
      '...qkKKJKkG...',
      '...qrLvtrGy...',
      '..qrtvlrrgG...',
      '...qrtvyrGy...',
      '...pqrtrlgG...',
      '....pqrrrGy...',
      '....lLLLLy....',
      '...qrtrrrGq...',
      '..qlLLyLLgG...',
      '..qrtvrrrGq...',
      '..gGGgg.gGg...',
      '..............',
      '..............',
      '..............',
    ],
  },
};
// his boots: the hunter's legs with two brown straps round each boot, a gold buckle on the near ones
// (plan 42, B1: the turnaround's strapped boots in place of the red cuffs), the far boot's straps in shadow
HERO_GC_MAPS.legs = (() => {
  const L = {};
  const cuff = rows => {
    let near = -1, far = -1;
    return rows.map((r, j) => {
      let o = r;
      if (near < 0 && /[oOQ]/.test(r)) near = j;
      if (far < 0 && /[89]/.test(r)) far = j;
      if (j === near || j === near + 3) { let b = false; o = o.replace(/[oOQ]/g, c => c === 'Q' && !b ? (b = true, 'y') : c === 'o' ? 'l' : 'L'); }
      if (j === far || j === far + 3) o = o.replace(/[89]/g, 'l');
      return o;
    });
  };
  for (const st in GC.HUNTER_LEGS) {
    L[st] = {};
    for (const v in GC.HUNTER_LEGS[st]) {
      const m = GC.HUNTER_LEGS[st][v];
      L[st][v] = Array.isArray(m[0]) ? m.map(cuff) : cuff(m);
    }
  }
  return L;
})();
HERO_GC_MAPS.head = Object.assign({}, GC.HUNTER_HEAD, HERO_GC_MAPS.head, { tag: 'hero' });
HERO_GC_MAPS.torso = Object.assign({}, GC.HUNTER_TORSO, HERO_GC_MAPS.torso);

const GCH = {
  // the hero's colours on the hunter's parts
  pal: Object.assign({}, GC.HUNTER_PAL.A, {
    // (plan 42, B1) the turnaround's colours: lavender-silver hair, grey eyes, a plum-black coat with old-gold trim,
    // crimson scarf, brown leather straps, dark plum trousers and boots; a dark steel blade with a red ember core
    hair: ['#2e2638', '#4e4462', '#7e7298', '#b6aecc', '#eee8f6'], streak: ['#d8d2e4', '#ffffff'],
    skin: ['#9a5c48', '#d89c78', '#f8d2a8'], eye: '#1c1824', iris: '#6c6890',
    coat: ['#060408', '#140e18', '#221a28', '#3a2c40', '#6a5672'], lining: ['#5a0e1a', '#b4202a'],
    trim: ['#8e6226', '#e0b256'], shirt: ['#2a2228', '#5c4a50'], leather: ['#3e2418', '#86522e'], belt: '#2a1810', buckle: '#f0c862',
    legs: ['#0a0810', '#1a1622', '#302a3a'], boots: ['#080608', '#1a1216', '#40323a'],
    scarf: ['#560c1a', '#a81c2c', '#dc3c3c'], steel: ['#0a080e', '#26222e', '#6a6276', '#cfc6d8'], grip: '#4e2622',
    guard: ['#24222c', '#5e5e70', '#b4b6c6'], plate: ['#121218', '#2e2e3a', '#6e6e84', '#d8d8e8'],
    soul: ['#901a16', '#e0322a', '#ff9a72'], edgeGlow: '#ff5236', ghost: '#ff5a3a',
    // what is his own (see the switches in tools/gcbundle.py)
    maps: HERO_GC_MAPS, noPad: true, noSkirt: true, bareHands: true, noChain: true,
    scarfEnds: [[1.7, 1.0, 1.15], [-1.1, 1.4, 1.55]],
    // (plan 42) slim and single-edged: a straight back, the edge sweeping up to the point
    blade: { half: [[0, 0.9, 0.9], [0.05, 1.5, 1.3], [0.7, 1.5, 1.1], [0.9, 1.1, 0.5], [1, 0.1, -0.3]], core: [0.1, 0.84] },
  }),
  // the channels of a flattened pose
  ch: ['crouch', 'leanF', 'leanS', 'twist', 'spin', 'headYaw', 'hRf', 'hRs', 'hRu', 'hLf', 'hLs', 'hLu', 'bYaw', 'bPitch', 'k',
    'stOn', 'sth', 'stf', 'stt', 'std', 'sLf', 'sLs', 'sLu', 'sRf', 'sRs', 'sRu'],
};

// a Gravecaller pose as plain numbers, plus this game's own channels (adv, air) and the sprite's:
// rest (0..1, the sword up on his shoulder), lunge (on guard rather than at ease), coil (a heavy
// wind-up: the chest may turn a step toward the viewer), face (0 side-on, toward the enemy .. 1 turned a
// step toward the camera, the way Octopath's fighters stand: he stands like that, and turns side-on to strike)
function gcFlat(q, extra = {}) {
  const s = q.st || GC.ST_READY;
  return Object.assign({
    crouch: q.crouch, leanF: q.leanF, leanS: q.leanS, twist: q.twist, spin: q.spin || 0, headYaw: q.headYaw || 0,
    hRf: q.hR.f, hRs: q.hR.s, hRu: q.hR.u, hLf: q.hL.f, hLs: q.hL.s, hLu: q.hL.u, bYaw: q.bYaw, bPitch: q.bPitch, k: q.k || 1,
    stOn: q.st ? 1 : 0, sth: s.h, stf: s.f, stt: s.t, std: s.d, sLf: s.L.f, sLs: s.L.s, sLu: s.L.u || 0, sRf: s.R.f, sRs: s.R.s, sRu: s.R.u || 0,
    adv: 0, air: 0, rest: 0, lunge: 1, coil: 0, face: 0,
  }, extra);
}
// and back into the rig's form
function gcPose(p) {
  const q = GC.basePose();
  for (const n of ['crouch', 'leanF', 'leanS', 'twist', 'spin', 'headYaw', 'bYaw', 'bPitch']) q[n] = p[n];
  q.hR = { f: p.hRf, s: p.hRs, u: p.hRu }; q.hL = { f: p.hLf, s: p.hLs, u: p.hLu }; q.k = Math.max(1, p.k);
  q.st = p.stOn > 0.5 ? { h: p.sth, f: p.stf, t: p.stt, d: p.std, L: { f: p.sLf, s: p.sLs, u: Math.max(0, p.sLu) }, R: { f: p.sRf, s: p.sRs, u: Math.max(0, p.sRu) } } : null;
  return q;
}
// a Gravecaller pose changed a little: deeper, or with the hands or blade moved
function gcMore(q, o) {
  const r = GC.clonePose(q);
  for (const k in o) {
    if (k === 'hR' || k === 'hL') Object.assign(r[k], o[k]);
    else if (k === 'st') r.st = Object.assign({}, r.st, o.st, { L: Object.assign({}, r.st.L, o.st.L), R: Object.assign({}, r.st.R, o.st.R) });
    else r[k] = o[k];
  }
  return r;
}

(function buildPoses() {
  const { AP, PP, pz, stn } = GC, H = n => HERO_POSES[n] || {};
  const at = (n, q, x = {}) => gcFlat(q, Object.assign({ adv: H(n).adv || 0, air: H(n).air || 0 }, x));
  const guard = PP.guard;
  const stance = pz({ crouch: 5, leanF: 0.1, twist: 0.24, hR: { f: 14, s: 9, u: 54 }, hL: { f: 6, s: -11, u: 52 }, bYaw: -0.62, bPitch: 0.3 });
  // blocking: the blade held up across his body in both hands, point high, braced back on his heel
  const block = pz({ st: stn(10, -3, -3, 0, [7, -4], [-8, 4]), crouch: 7, leanF: -0.1, twist: 0.35,
    hR: { f: 16, s: 8, u: 74 }, hL: { f: 14, s: -1, u: 66 }, bYaw: -0.9, bPitch: 1.05 });
  // dodging: a hop back off both feet, arms thrown out
  const hop = pz({ st: stn(12, -5, -5, -2, [3, -4, 6], [-10, 4, 9]), crouch: 4, leanF: -0.32, twist: 0.3,
    hR: { f: 4, s: 22, u: 64 }, hL: { f: 12, s: -20, u: 70 }, bYaw: 1.6, bPitch: -0.2, k: 2 });
  // (v0.15.0 draft) Key poses redrawn from the user's reference sheets (docs/look/ref-moves/): one pose
  // per panel, the rest are the in-betweens round them. Only how he looks changed; every move's timing,
  // reach and damage are as before.
  const R = {
    // standing by: knees deep and wide, both hands together low in front, the blade long and pointing
    // forward and down at the enemy
    idle: pz({ st: stn(9, 0, 3, 1, [8, -6], [-9, 6]), crouch: 8, leanF: 0.14, twist: 0.2, hR: { f: 13, s: 3, u: 54 }, hL: { f: 10, s: -2, u: 56 }, bYaw: -0.62, bPitch: -0.02 }),
    // the dash: flat out, hands up at his chest, the blade trailed back behind him
    dash: gcMore(PP.dash, { leanF: 0.7, hR: { f: 6, s: 10, u: 58 }, hL: { f: 4, s: -6, u: 60 }, bYaw: 2.95, bPitch: -0.2 }),
    // (v0.15.0, the user: "make the slices natural too, like, the pathing makes sense and wouldnt go anywhere
    // a sword wouldnt normally go when slicing towards the enemy", and then "rule of cool here applies ...
    // just make it NOT unnatural") Every cut comes at the enemy in the upright plane through them (the blade
    // turned back by the chest's twist, bYaw = -twist, swinging on its pitch), over the top or up the front,
    // never round behind his back or out at the camera on its way in, and never starting under the floor.
    // Wind-ups are wound right back and follow-throughs carry on past them, down and across him or up and
    // over his head, so the swings stay big.
    // cut 1, the falling cut: both hands high, the blade up and back over his head, then over the top and
    // down through them, finishing low in front
    gA: pz({ st: stn(14.5, -3, -4, -2, [7, -4, 2], [-8, 4]), crouch: 1, leanF: -0.18, twist: 0.4, hR: { f: -4, s: 6, u: 108 }, hL: { f: 0, s: 2, u: 105 }, bYaw: -0.4, bPitch: 2.75 }),
    cA: pz({ st: stn(7, 6, 7, 2, [15, -5], [-11, 5]), crouch: 15, leanF: 0.36, twist: -0.2, hR: { f: 24, s: 3, u: 56 }, hL: { f: 21, s: -3, u: 58 }, bYaw: 0.2, bPitch: -0.3 }),
    fA: pz({ st: stn(6.5, 6, 8, 2, [15, -5], [-11, 5]), crouch: 18, leanF: 0.44, twist: -0.6, hR: { f: 18, s: -6, u: 50 }, hL: { f: 15, s: -10, u: 52 }, bYaw: -1.1, bPitch: -0.15 }),
    // cut 2, the rising backhand: wound low with the point down in front of him, then up the front and
    // over, one hand, his back half to us and the sword arm reaching high
    gB: pz({ st: stn(6.5, 0, 7, 3, [9, -4], [-7, 5]), crouch: 18, leanF: 0.3, twist: -0.6, hR: { f: 12, s: -4, u: 56 }, hL: { f: 9, s: -8, u: 57 }, bYaw: 0.6, bPitch: -0.25 }),
    cB: pz({ st: stn(11, 6, 3, -1, [-8, -4, 1], [14, 4]), crouch: 5, leanF: 0.2, twist: 0.5, hR: { f: 24, s: 8, u: 90 }, hL: { f: -8, s: -20, u: 60 }, bYaw: -0.5, bPitch: 0.9 }),
    fB: pz({ st: stn(13.5, 5, -2, -2, [-8, -4], [13, 4]), crouch: 2, leanF: 0.02, twist: 0.8, hR: { f: 10, s: 12, u: 110 }, hL: { f: -8, s: -24, u: 60 }, bYaw: -0.9, bPitch: 2.3 }),
    // cut 3, the heavy two-handed cut: the blade raised high, then down on his back knee with it over his
    // head and back, then over the top and the whole body thrown into one long low cut in front
    gC: pz({ st: stn(14.5, -3, -5, -2, [6, -4, 2], [-7, 4]), crouch: 6, leanF: -0.16, twist: 0.4, hR: { f: -4, s: 6, u: 106 }, hL: { f: -2, s: 1, u: 104 }, bYaw: -0.4, bPitch: 2.6 }),
    kC: pz({ st: stn(6.5, -3, 3, 2, [10, -5], [-10, 5]), crouch: 21, leanF: 0.08, twist: 0.4, hR: { f: -6, s: 6, u: 98 }, hL: { f: -4, s: 1, u: 96 }, bYaw: -0.4, bPitch: 2.95 }),
    cC: pz({ st: stn(4.6, 10, 11, 4, [21, -4], [-13, 5]), crouch: 27, leanF: 0.56, twist: -0.3, hR: { f: 34, s: -1, u: 40 }, hL: { f: 31, s: -5, u: 42 }, bYaw: 0.3, bPitch: 0 }),
    fC: pz({ st: stn(4.4, 10, 12, 4, [21, -4], [-13, 5]), crouch: 28, leanF: 0.6, twist: -0.7, hR: { f: 28, s: -8, u: 38 }, hL: { f: 25, s: -11, u: 40 }, bYaw: -1.0, bPitch: -0.05 }),
    // Quick Slash: one hand, the blade cocked up by his shoulder, then one short fast cut down through them
    // as he lunges, the arm straight out and the free hand flung back
    qsG: pz({ st: stn(10, -2, 2, 1, [9, -5], [-10, 5]), crouch: 9, leanF: 0.1, twist: 0.4, hR: { f: 0, s: 10, u: 90 }, hL: { f: 16, s: -8, u: 62 }, bYaw: -0.4, bPitch: 2.1 }),
    qsC: pz({ st: stn(7, 7, 7, 2, [16, -3], [-11, 4]), crouch: 14, leanF: 0.42, twist: -0.3, hR: { f: 30, s: 8, u: 60 }, hL: { f: -14, s: -16, u: 58 }, bYaw: 0.3, bPitch: -0.1 }),
    qsF: pz({ st: stn(7, 7, 6, 2, [17, -3], [-11, 4]), crouch: 14, leanF: 0.4, twist: -0.7, hR: { f: 26, s: -2, u: 58 }, hL: { f: -18, s: -16, u: 64 }, bYaw: -1.3, bPitch: -0.1 }),
    // Rising Ember's uppercut: low with the point down in front of his feet, then straight up the front
    reLow: pz({ st: stn(6, -1, 8, 4, [8, -5], [-9, 5]), crouch: 20, leanF: 0.34, twist: 0.3, hR: { f: 10, s: 6, u: 50 }, hL: { f: 14, s: -8, u: 54 }, bYaw: -0.3, bPitch: -0.08 }),
    reRise: gcMore(AP.RISING.S, { bYaw: 0.5 }),
    reUp: gcMore(AP.RISING.F, { bYaw: 0.65, bPitch: 2.3 }),
    // up in the air with the blade over his head and back (Rising Ember's apex)
    reApex: gcMore(AP.GRAVE.A, { twist: 0.3, bYaw: -0.3, bPitch: 2.8 }),
    // Cinder Wheel: the blade held flat and low behind him, then swept round the near side along the
    // floor to skim out in front, at knee height the whole way
    cwLow: pz({ st: stn(6.5, -4, 7, 3, [9, -5], [-11, 5]), crouch: 20, leanF: 0.36, twist: 0.6, hR: { f: -8, s: 16, u: 36 }, hL: { f: 20, s: -4, u: 50 }, bYaw: 2.7, bPitch: -0.12 }),
    // Rising Ember: the slam ends down on one knee, the blade driven straight down into the floor
    reSlam: pz({ st: stn(5, 3, 9, 5, [11, -5], [-8, 4, 1]), crouch: 26, leanF: 0.55, twist: 0, hR: { f: 21, s: 2, u: 50 }, hL: { f: 20, s: -3, u: 54 }, bYaw: 0, bPitch: -1.52 }),
    // Heartfire: sunk into a wide crouch, the blade drawn right back to his hip with its point on them, the
    // free hand open toward them; then the longest lunge he has, arm and blade in one straight line
    hfDraw: pz({ st: stn(7, -3, 5, 2, [11, -6], [-12, 6]), crouch: 16, leanF: 0.22, twist: 0.6, hR: { f: -6, s: 11, u: 54 }, hL: { f: 18, s: -6, u: 58 }, bYaw: -0.6, bPitch: 0.04 }),
    hfCoil: pz({ st: stn(6, -4, 6, 3, [12, -6], [-13, 6]), crouch: 19, leanF: 0.24, twist: 0.7, hR: { f: -12, s: 12, u: 53 }, hL: { f: 20, s: -6, u: 57 }, bYaw: -0.7, bPitch: 0.04 }),
    hfThrust: gcMore(AP.VITAL.S, { crouch: 18, st: { h: 5.5, L: { f: 20 } }, hR: { f: 40, u: 58 } }),
    hfThrustF: gcMore(AP.VITAL.F, { crouch: 19, st: { h: 5.2, L: { f: 20 } }, hR: { f: 40, u: 57 } }),
    // Cinder Wheel: the first cut skims the floor out in front of him, almost sitting on his heels, the
    // free arm flung up behind
    cwCut: pz({ st: stn(5, 4, 9, 3, [15, -5], [-12, 5]), crouch: 24, leanF: 0.5, twist: -0.3, hR: { f: 26, s: 4, u: 34 }, hL: { f: -8, s: -20, u: 66 }, bYaw: 0.1, bPitch: -0.1 }),
    cwCutF: pz({ st: stn(5, 4, 9, 3, [15, -5], [-12, 5]), crouch: 24, leanF: 0.46, twist: -0.4, hR: { f: 22, s: -4, u: 34 }, hL: { f: -8, s: -20, u: 70 }, bYaw: -0.4, bPitch: -0.08 }),
    // answers: the guard leans right back behind the blade held up in front of him, his free hand down
    // behind him; the brace plants the blade upright in the floor with both hands on the pommel
    guard: pz({ st: stn(9, -4, -4, 0, [8, -4], [-10, 5]), crouch: 11, leanF: -0.3, twist: 0.35, hR: { f: 16, s: 6, u: 68 }, hL: { f: -12, s: -14, u: 34 }, bYaw: -0.8, bPitch: 1.2 }),
    bracing: pz({ st: stn(10, 0, 2, 2, [6, -8], [-6, 8]), crouch: 12, leanF: 0.15, twist: 0, hR: { f: 14, s: 1, u: 68 }, hL: { f: 14, s: -2, u: 72 }, bYaw: 0, bPitch: -1.52 }),
    counter: gcMore(AP.L1.S, { hR: { f: 33, s: 6, u: 60 }, leanF: 0.4, bYaw: -0.4, bPitch: 0.05 }),
    hurt: gcMore(PP.hurt, { leanF: -0.7, hR: { f: 8, s: 20, u: 50 }, hL: { f: 18, s: -18, u: 80 }, bPitch: 0.05 }),
    kneel: gcMore(PP.kneel, { hR: { f: 20, s: 8, u: 64 }, hL: { f: 16, s: -6, u: 8 }, bYaw: 0.3, bPitch: -1.5 }),
  };
  const P = {
    idle: at('idle', R.idle, { face: 1 }), home: at('home', R.idle, { face: 1 }),
    ready: at('ready', gcMore(R.idle, { hR: { u: 58 }, hL: { u: 60 }, bPitch: 0.1 }), { face: 1 }),
    dash: at('dash', R.dash),
    gatherA: at('gatherA', R.gA, { coil: 1 }), cutA: at('cutA', R.cA), followA: at('followA', R.fA),
    gatherB: at('gatherB', R.gB, { coil: 1 }), cutB: at('cutB', R.cB), followB: at('followB', R.fB),
    gatherC: at('gatherC', R.gC, { coil: 1 }), coilC: at('coilC', R.kC, { coil: 1 }),
    cutC: at('cutC', R.cC), followC: at('followC', R.fC),
    qsG: at('qsG', R.qsG, { adv: 1, coil: 1 }), qsCut: at('qsCut', R.qsC, { adv: 1 }), qsF: at('qsF', R.qsF, { adv: 1 }),
    settle: at('settle', AP.HEAVY.E), slip: at('slip', AP.L1.F),
    guard: at('guard', R.guard, { face: 1 }), braced: at('braced', gcMore(R.guard, { crouch: 14, st: { h: 8 } }), { face: 1 }), hop: at('hop', hop, { face: 1 }),
    hurt: at('hurt', R.hurt, { face: 1 }), counter: at('counter', R.counter), kneel: at('kneel', R.kneel, { face: 1 }),
    bracing: at('bracing', R.bracing, { face: 1 }),
    // (v0.48.0) Item: his near hand (the sword hand, so it shows) swings back, then flicks the bottle up and forward
    tossW: at('tossW', gcMore(R.idle, { hR: { f: -8, s: 12, u: 52 }, bYaw: 0.6, bPitch: -0.5, leanF: -0.12 }), { face: 1 }),
    toss: at('toss', gcMore(R.idle, { hR: { f: 24, s: 8, u: 100 }, bYaw: 0, bPitch: 1.1, leanF: 0.18 }), { face: 1 }),
    tossF: at('tossF', gcMore(R.idle, { hR: { f: 24, s: 8, u: 84 }, bYaw: 0, bPitch: 0.7, leanF: 0.1 }), { face: 1 }),
    reLow: at('reLow', R.reLow, { coil: 1 }), reRise: at('reRise', R.reRise), reUp: at('reUp', R.reUp),
    reApex: at('reApex', R.reApex), reSlam: at('reSlam', R.reSlam), reSlamF: at('reSlamF', gcMore(R.reSlam, { crouch: 25, leanF: 0.5 })),
    hfDraw: at('hfDraw', R.hfDraw, { coil: 1 }), hfCoil: at('hfCoil', R.hfCoil, { coil: 1 }),
    hfThrust: at('hfThrust', R.hfThrust), hfThrustF: at('hfThrustF', R.hfThrustF),
    // Last Ember is kept as it was in v0.14.3 (the user preferred it: "it feels chonkier")
    flG: at('flG', AP.IAI.G), fl1: at('fl1', AP.L1.S), fl2: at('fl2', AP.L2.S), fl3: at('fl3', AP.L5.S), fl4: at('fl4', AP.L3.S),
    fl5G: at('fl5G', AP.HEAVY.G, { coil: 1 }), fl5C: at('fl5C', gcMore(AP.HEAVY.G, { crouch: 7, st: { h: 13.5 } }), { coil: 1 }), fl5: at('fl5', AP.HEAVY.S),
    ulCall: at('ulCall', AP.LWATCH.G, { face: 1 }), ulCall2: at('ulCall2', gcMore(AP.LWATCH.G, { crouch: 9, leanF: 0.12, hR: { u: 108 }, hL: { u: 100 }, st: { h: 12 } }), { face: 1 }),
    ulLow: at('ulLow', AP.RISING.G, { coil: 1 }),
    ulUp: at('ulUp', AP.RISING.F), ulHang: at('ulHang', AP.GRAVE.A, { coil: 1 }),
    ulCoil: at('ulCoil', gcMore(AP.GRAVE.A, { leanF: -0.32, hR: { u: 114 }, hL: { u: 110 }, bPitch: 1.2 }), { coil: 1 }),
    ulSlam: at('ulSlam', AP.GTOLL.S), ulSlamF: at('ulSlamF', AP.GTOLL.F),
    cwLow: at('cwLow', R.cwLow, { coil: 1 }), cwCut: at('cwCut', R.cwCut), cwCutF: at('cwCutF', R.cwCutF),
    fl1h: at('fl1h', AP.L1.F), fl2h: at('fl2h', AP.L2.F), fl3h: at('fl3h', AP.L5.F), fl4h: at('fl4h', AP.L3.F), fl5h: at('fl5h', AP.HEAVY.F),
  };
  for (const n in HERO_POSES) if (!P[n]) console.warn('hero-gc: no Gravecaller pose for', n);
  GCH.poses = P;
})();

// Which way he faces: side-on to the right, or a step round toward the camera (south-east).
const gcFaceAng = p => clamp(p.face || 0, 0, 1) * Math.PI / 4;

// A rig solved straight to a pose (no easing): for the pose sheet, afterimages and the smear.
function gcSolve(p) {
  const r = GCH.still = GCH.still || new GC.Biped(0, 0, 0);
  r.snap = true; r.t = gcPose(p); r.x = r.y = 0; r.thU = r.thL = gcFaceAng(p);
  r.update(1 / 60); r.update(1 / 60);
  return r.J;
}

// What hunterFrame needs besides the rig (Gravecaller's pixBiped works these out the same way).
function gcFrameInfo(p, J, t, act, mem) {
  const swg = act && p.stOn > 0.5, sx = swg ? J.grip.x - J.chest.x : 0, su = swg ? J.grip.u - J.chest.u : 0;
  const dS = mem.dS = GC.dir8(J.aS, mem.dS), open = k => Math.sin((dS + k) * GC.DIR_ANG) > Math.sin(dS * GC.DIR_ANG) + 0.01;
  // a heavy wind-up turns his chest one step toward the viewer
  const tw = p.coil > 0.5 && Math.abs(J.tw) > 0.3 && open(Math.sign(J.tw)) ? Math.sign(J.tw) : 0, dB = (dS + tw + 8) % 8;
  // swinging, his head goes with the blade, one step a frame
  if (!swg || tw) mem.hk = 0;
  else if (!mem.hk && Math.abs(sx) > GC.SWING_HEAD.turn) mem.hk = [-1, 1].find(k => Math.sign(Math.cos((dB + k) * GC.DIR_ANG) - Math.cos(dB * GC.DIR_ANG)) === Math.sign(sx) && open(k)) || 0;
  else if (mem.hk && Math.abs(sx) < GC.SWING_HEAD.back) mem.hk = 0;
  const raw = sx * GC.SWING_HEAD.roll, step = GC.NOD.step;
  if (!swg) mem.swWant = 0; else if (Math.abs(raw - (mem.swWant || 0)) > step * 0.85) mem.swWant = clamp(Math.round(raw / step) * step, -GC.NOD.max, GC.NOD.max);
  const ft = Math.floor(t * 30);
  if (mem.swTick !== ft) { mem.swTick = ft; mem.swr = (mem.swr || 0) + clamp((mem.swWant || 0) - (mem.swr || 0), -step, step); }
  const swing = [mem.swr || 0, swg ? (su > GC.SWING_HEAD.high ? -1 : su < GC.SWING_HEAD.low ? 1 : 0) : 0];
  const rest = clamp(p.rest, 0, 1), beat = Math.floor(t * 10), idle = rest >= 1 && !act;
  const look = idle && beat % 90 > 68 ? 1 : 0;
  return {
    dS, dB, dH: (dB + look + (mem.hk || 0) + 8) % 8, swing, dL: dS, look,
    stance: J.st ? 'pose' : p.lunge > 0.5 ? 'lunge' : 'stand', gait: 0, back: false,
    rest: Math.round(rest * 12) / 12, tap: idle ? [0.14, 0.26, 0.12][beat % 47] || 0 : 0,
    hot: act, tick: beat, blink: !act && t % 4.3 < 0.12, dead: false,
  };
}

ART.heroGC = {
  rest: 'idle',
  poses: GCH.poses,
  ghosts: true,
  face: { x: 0, y: -31 },
  hitY: 21,
  // the view gives him a rig of his own and steps it 60 times a second, toward the blended pose
  live(v, p, t, act) {
    let L = v.gc;
    if (!L || t < L.t - 1e-6 || t - L.t > 0.5) {
      L = v.gc = { t, x: v.x, mem: {}, rig: new GC.Biped(v.x / GC.ART_S, 0, 0) };
      L.rig.snap = true; L.rig.t = gcPose(p); L.rig.thU = L.rig.thL = gcFaceAng(p); L.rig.update(1 / 60); L.rig.snap = false;
    }
    const steps = Math.min(30, Math.floor((t - L.t) * 60 + 1e-6)), x0 = L.x;
    L.rig.t = gcPose(p); L.rig.thU = L.rig.thL = gcFaceAng(p);
    for (let i = 1; i <= steps; i++) { L.rig.x = lerp(x0, v.x, i / steps) / GC.ART_S; L.rig.update(1 / 60); }
    L.t += steps / 60; L.x = v.x;
    // a new frame 30 times a second in a fight, 20 standing by
    const rate = act || p.stOn > 0.5 ? 30 : 20, tick = Math.floor(t * rate);
    if (L.tick !== tick || !L.out) { L.tick = tick; L.out = { J: L.rig.J, f: gcFrameInfo(p, L.rig.J, t, act, L.mem), key: rate + ':' + tick }; }
    return L.out;
  },
  // Standing by, he never stops: the rig chases these targets, so they arrive as one body.
  //   - breathing: knees and shoulders sink and rise together, about every 2.6 s;
  //   - his weight rocks from foot to foot, slowly, the chest turning a little with it;
  //   - the blade's point weaves in small circles at the enemy, the free hand opening and closing;
  //   - every 6 s or so he resets his grip: the point dips, comes up and settles, the knees bouncing once.
  // On his turn (ready) he is tighter: faster breathing, the point bobbing. Braced, he only breathes.
  idle(p, t, id, c) {
    const q = t + id * 3.1, br = Math.sin(q * TAU / 2.6);
    p.crouch += 0.9 + br * 0.9; p.hRu -= br * 0.9; p.hLu -= br * 0.9;
    if (c.braced) return;
    if (c.ready) { p.crouch += Math.sin(q * TAU / 1.3) * 0.5; p.bPitch += Math.sin(q * 3.1) * 0.08; p.hRu += Math.sin(q * 3.1) * 1.2; return; }
    const w = Math.sin(q * TAU / 5.3);
    p.leanS += w * 0.07; p.twist += w * 0.08; p.leanF += Math.sin(q * TAU / 3.7) * 0.03;
    p.bPitch += Math.sin(q * 1.7) * 0.09; p.bYaw += Math.cos(q * 1.7) * 0.1;
    p.hRs += Math.cos(q * 1.7) * 1.2; p.hRf += Math.sin(q * 1.1) * 1.2;
    p.hLf += Math.sin(q * 2.2) * 1.5; p.hLs += Math.sin(q * 1.3) * 1;
    p.headYaw += Math.sin(q * 0.7) * 0.12;
    // the grip reset
    const T = (t + id * 2.3) % 6.2;
    if (T < 0.9) {
      const k = T / 0.9, dip = Math.sin(Math.PI * Math.min(1, k * 1.8)), up = k > 0.4 ? Math.sin(Math.PI * (k - 0.4) / 0.6) : 0;
      p.bPitch += -0.5 * dip + 0.35 * up; p.hRu += 4 * up - 3 * dip; p.hRf += 3 * dip; p.crouch += 1.5 * dip;
    }
  },
  draw(p, st, o = {}) {
    // a fast swing: the path the blade swept, white-hot at the front, ember, then crimson and torn. Its
    // edges are worked out first (working one out draws a frame of its own), then looked up between.
    let path = null;
    if (o.smear && !o.noBlade) {          // (v0.70.8) no sword in his hands, no swing trail
      const n = 24, E = [];
      for (let i = 0; i <= n; i++) E.push(ART.heroGC.edge(poseMix(o.smear.from, p, i / n)));
      path = s => { const u = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i; return E[i].map((q, j) => ({ x: lerp(q.x, E[i + 1][j].x, k), y: lerp(q.y, E[i + 1][j].y, k) })); };
    }
    const J = o.live ? o.live.J : gcSolve(p), f0 = o.live ? o.live.f : gcFrameInfo(p, J, 0, p.stOn > 0.5, {});
    const f = o.noBlade ? Object.assign({}, f0, { sheathed: 'down' }) : f0;          // (v0.69.0) his sword in someone else's hands (a pair move)
    GC.hunterFrame(st, J, heroSwordPal(), f, {          // (v0.41.0) the sword he wears (js/weapons.js)
      tint: o.tint, rim: '#ffd6a8',
      post: () => { if (path) prSweep(path, o.smear.tail, o.smear.tones || HERO_SMEAR, o.smear.seed); },
    });
    if (p.air) st.oy -= Math.round(p.air * 0.8);
  },
  // the blade's edge from guard to tip, and the sword shoulder, worked out as the frame would draw them
  geom(p) {
    const key = GCH.ch.map(c => Math.round((p[c] || 0) * 20)).join() + '|' + Math.round(p.rest * 12) + Math.round(p.air || 0) + '|' + Math.round((p.face || 0) * 8);
    const C = GCH.gk = GCH.gk || new Map();
    if (!C.has(key)) {
      if (C.size > 400) C.clear();
      const J = gcSolve(p), st = {};
      GC.hunterFrame(st, J, GCH.pal, gcFrameInfo(p, J, 0, p.stOn > 0.5, {}), { geom: true });
      const up = Math.round((p.air || 0) * 0.8), lift = q => ({ x: q.x, y: q.y - up });
      C.set(key, { edge: st.edge.map(lift), sh: lift(st.shoulder) });
    }
    return C.get(key);
  },
  edge(p) { return ART.heroGC.geom(p).edge; },
  shoulder: p => ART.heroGC.geom(p).sh,
};
