'use strict';
// (v0.53 plan 17) The hero's three new moves: their data (MOVES, ARTS, LEARN), then their poses and effects (page only).
// The user, 2026-12-06: "create 3 new moves for every character for now and make the animations super cool and fun,
// and give the QTEs". The design is in docs/plan/done/17-new-moves.md.
//
// His way of pressing (v0.54, the user: "hero is press per slash/few slashes"): a press as each cut lands.
//   - Blazing Rush: three presses as he blinks through the enemy and back, then flicks the blade;
//   - Phoenix Spiral: five presses as he cuts on each pass round the enemy, climbing, then one for the giant cut down;
//   - Sunbreaker: a press as he plants the sword, and one as he tears it up and the wall of fire goes out.

Object.assign(MOVES, {
  // Blazing Rush (press): from where he stands he blinks through the enemy, cutting as he passes, and skids to a stop
  // behind it; turns, blinks back through the other way and skids again. The two cuts hang in the air as a burning X.
  // With his back to it he flicks the blood off his blade, and the X bursts. A clean flick sets it burning.
  // (noCut: he can't stop half way through; a missed press still lands, weak and cold, and the rush goes on)
  blazingRush: {
    name: 'Blazing Rush', who: 'hero', reach: 58, cost: 2, delay: 1, kind: 'press', el: 'fire', noCut: true,
    hint: 'He blinks through the targeted enemy, back again, then flicks his blade. Press as each lands.',
    note: 'A clean press sets the target on fire (Burn).',
    dashAt: 0.36,
    lead: [[0.14, 'brCoil', 0.12]],
    blows: [
      { at: 0.5, input: 'press', wt: 6, str: 0.86, mag: 0.29, wind: -0.16, sfx: 'brBlink',
        keys: [[-0.06, 'brDart', 0.1, 'in'], [0, 'brPassA', 0.04, 'lin'], [0.16, 'brSkidA', 0.12, 'out'], [0.42, 'brTurnA', 0.22]] },
      { at: 1.16, input: 'press', wt: 6, str: 0.86, mag: 0.29, wind: -0.12, sfx: 'brBlink',
        keys: [[-0.06, 'brDartB', 0.08, 'in'], [0, 'brPassB', 0.04, 'lin'], [0.16, 'brSkidB', 0.12, 'out']] },
      { at: 1.74, input: 'press', wt: 10, str: 1.61, mag: 0.57, wind: -0.06, sfx: 'windA', body: true, inflict: { id: 'burn' }, cleanOnly: true,
        keys: [[-0.2, 'brFlickG', 0.16], [0, 'brFlick', 0.05, 'in'], [0.2, 'brFlickF', 0.14, 'out']] },
    ],
    tail: [[0.34, 'brStand', 0.16], [0.78, 'home', 0.4]], end: 0.82,
    cutTail: [[0.34, 'brStand', 0.16], [0.78, 'home', 0.4]], cutEnd: 0.82,
  },
  // Phoenix Spiral (v0.54 redo; the user: "going around quickly around and hero ends with a giant slice downwards once
  // he makes it to the top. Each slice should be a press as usual"). He circles the enemy fast, climbing as he goes,
  // inside a rising fire tornado: a cut from its near side, round behind it, a cut from its far side, round in front,
  // and so on, five cuts in an uneven rhythm (the fourth wound up longer). Then he rises over it, hangs a beat, and
  // brings the blade down through it to the floor in one giant cut, and the fire bursts out along the floor. A press
  // for every cut. (noCut: a missed cut lands weak and the spiral goes on.) A clean slam pushes its next turn back.
  phoenixSpiral: {
    name: 'Phoenix Spiral', who: 'hero', reach: 46, cost: 3, delay: 1.4, kind: 'press', el: 'fire', noCut: true,
    power: 1.05,          // (v0.80.0) closer to Heartfire's damage over time; it stays a little under, since it staggers far more
    hint: 'He circles the targeted enemy, climbing inside a fire tornado, then cuts down from the top. Press as each cut lands.',
    note: "A clean last cut makes the target's next turn come later.",
    lead: [[0.1, 'ready', 0.08], [0.3, 'dash', 0.17, 'out']],
    blows: [
      { at: 0.6, input: 'press', wt: 4, str: 0.52, mag: 0.2, wind: -0.22, sfx: 'windB',
        keys: [[-0.16, 'ps1G', 0.1], [0, 'ps1C', 0.045, 'in'], [0.1, 'ps1F', 0.07, 'out'], [0.22, 'ps1X', 0.12, 'lin']] },
      { at: 0.98, input: 'press', wt: 4, str: 0.52, mag: 0.2, wind: -0.16, sfx: 'windA',
        keys: [[-0.06, 'ps2G', 0.08, 'out'], [0, 'ps2C', 0.045, 'in'], [0.1, 'ps2F', 0.07, 'out'], [0.22, 'ps2X', 0.12, 'lin']] },
      { at: 1.34, input: 'press', wt: 4, str: 0.52, mag: 0.2, wind: -0.16, sfx: 'windB',
        keys: [[-0.06, 'ps3G', 0.08, 'out'], [0, 'ps3C', 0.045, 'in'], [0.1, 'ps3F', 0.07, 'out'], [0.22, 'ps3X', 0.12, 'lin']] },
      { at: 1.86, input: 'press', wt: 5, str: 0.52, mag: 0.2, wind: -0.24, sfx: 'windC',
        keys: [[-0.1, 'ps4G', 0.2, 'out'], [0, 'ps4C', 0.05, 'in'], [0.1, 'ps4F', 0.07, 'out'], [0.22, 'ps4X', 0.12, 'lin']] },
      { at: 2.22, input: 'press', wt: 4, str: 0.52, mag: 0.2, wind: -0.16, sfx: 'windB',
        keys: [[-0.06, 'ps5G', 0.08, 'out'], [0, 'ps5C', 0.045, 'in'], [0.16, 'ps5F', 0.14, 'out']] },
      { at: 2.98, input: 'press', wt: 14, str: 2.21, mag: 0.91, push: { clean: 1 }, wind: -0.12, sfx: 'windC', body: true,          // (v0.87.3: was 0.5)
        keys: [[-0.594, 'ps5F0', 0.004, 'lin'], [-0.48, 'psHang', 0.11, 'out'], [-0.16, 'psCoil', 0.18], [0, 'psSlam', 0.1, 'in'], [0.24, 'psSlamF', 0.16, 'out']] },
    ],
    tail: [[0.44, 'settle', 0.2], [0.74, 'home', 0.26]], end: 0.78,
    cutTail: [[0.44, 'settle', 0.2], [0.74, 'home', 0.26]], cutEnd: 0.78,
  },
  // Sunbreaker (v0.54: no hold, two presses): from where he stands he drives the sword into the floor (press) and kneels
  // on it while a ring of fire climbs round him; then he tears the blade up out of the floor (press) and a wall of fire
  // rolls out across it, through every enemy, striking each as it reaches it. How clean the plant was sets how hard the
  // wall hits (charged: the plant is a charge beat, like Last Ember's charge keys).
  sunbreaker: {
    name: 'Sunbreaker', who: 'hero', ranged: true, cost: 4, delay: 1.6, kind: 'press', el: 'fire', all: true, noCut: true, charged: true,
    hint: 'Press as he drives the sword into the floor, then as he tears it up and the fire rolls out.',
    note: 'Hits every enemy.',
    lead: [[0.14, 'ready', 0.1], [0.44, 'sbLift', 0.26]],
    blows: [
      { at: 0.66, input: 'press', beat: true, ult: 'charge', wt: 0, wind: -0.02, sfx: 'sbPlant',
        keys: [[0, 'sbPlant', 0.08, 'in'], [0.16, 'sbPlantF', 0.12, 'out'], [0.62, 'sbHold', 0.4]] },
      { at: 1.56, input: 'press', wt: 14, str: 3.08, mag: 1.4, wind: -0.12, sfx: 'windC', body: true,
        keys: [[-0.1, 'sbCoil', 0.18], [0, 'sbTear', 0.05, 'in'], [0.22, 'sbTearF', 0.16, 'out'], [0.62, 'sbWatch', 0.3]] },
    ],
    tail: [[0.98, 'sbRest', 0.26], [1.3, 'home', 0.3]], end: 1.34,
    cutTail: [[0.98, 'sbRest', 0.26], [1.3, 'home', 0.3]], cutEnd: 1.34,
  },
});
ARTS.hero.skills.push('blazingRush', 'phoenixSpiral', 'sunbreaker');
LEARN.hero.blazingRush = { lv: 10 };
LEARN.hero.phoenixSpiral = { lv: 12 };
LEARN.hero.sunbreaker = { lv: 15 };

// ---------------------------------------------------------------- the page only: poses, effects, sounds
if (typeof document !== 'undefined') (function heroPlus() {
  const { AP, pz, stn } = GC, PI = Math.PI;
  const P = GCH.poses, H = HERO_POSES;
  // every pose carries bk (how far past the enemy he stands, view.js pastOf), so poses blend without a gap
  // (and dz, how far he is set back up the screen, view.js: Phoenix Spiral passing behind the enemy)
  for (const n in P) { if (P[n].bk === undefined) P[n].bk = 0; if (P[n].dz === undefined) P[n].dz = 0; }
  for (const n in H) { if (H[n].bk === undefined) H[n].bk = 0; if (H[n].dz === undefined) H[n].dz = 0; }
  // a new pose: the Gravecaller pose for the sprite, and a stand-in for the old art (copied from one like it)
  const add = (n, q, x, like) => {
    P[n] = gcFlat(q, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0 }, x));
    H[n] = Object.assign({}, H[like] || H.settle, { adv: P[n].adv, air: P[n].air, bk: P[n].bk, dz: P[n].dz });
  };
  const more = gcMore;

  // ---- Blazing Rush. bk: 1 is as far behind the enemy as the strike point is before it.
  // low and coiled where he stands, the blade held level and low behind him
  const lowBack = more(AP.SEVER.G, { crouch: 22 });
  add('brCoil', lowBack, { adv: 0, coil: 1 }, 'ready');
  // flat out, the blade still trailed low behind
  const dart = more(GC.PP.dash, { hR: { f: -14, s: 14, u: 46 }, bYaw: 2.9, bPitch: -0.1 });
  add('brDart', dart, { adv: 1, bk: 0.22 }, 'dash');
  // the cut as he passes: the blade swept from behind him out level across the front, through it
  const pass = more(GC.PP.rush, { twist: -0.4, hR: { f: 26, s: -6, u: 56 }, bYaw: -1.0, bPitch: 0.05 });
  add('brPassA', pass, { bk: 0.78 }, 'dash');
  // the skid: weight thrown back, the lead foot braced, sliding, the blade out behind
  const skid = more(GC.PP.skid, { crouch: 18 });
  add('brSkidA', skid, { bk: 1.12 }, 'slip');
  // turned round to face it, coiled again for the way back
  add('brTurnA', more(lowBack, { spin: PI }), { bk: 1.04, coil: 1 }, 'slip');
  add('brDartB', more(dart, { spin: PI }), { bk: 0.82 }, 'dash');
  add('brPassB', more(pass, { spin: PI }), { bk: -0.1 }, 'dash');
  add('brSkidB', more(skid, { spin: PI }), { bk: -0.36 }, 'slip');
  // the flick, his back to it: he straightens, the blade comes up by his shoulder, then is snapped down and out to
  // his side, point low, and held there
  add('brFlickG', pz({ st: stn(12, -1, 0, 0, [8, -5], [-9, 5]), crouch: 7, leanF: 0, twist: 0.4, hR: { f: 2, s: 10, u: 90 }, hL: { f: 10, s: -10, u: 58 }, bYaw: -0.4, bPitch: 2.0, spin: PI }), { bk: -0.34 }, 'settle');
  add('brFlick', pz({ st: stn(10, 1, 2, 1, [9, -5], [-9, 5]), crouch: 11, leanF: 0.1, twist: -0.3, hR: { f: 16, s: 16, u: 50 }, hL: { f: 8, s: -12, u: 56 }, bYaw: 1.3, bPitch: -0.5, spin: PI }), { bk: -0.34 }, 'settle');
  add('brFlickF', pz({ st: stn(11, 1, 1, 0, [9, -5], [-9, 5]), crouch: 9, leanF: 0.04, twist: -0.25, hR: { f: 14, s: 17, u: 51 }, hL: { f: 8, s: -12, u: 56 }, bYaw: 1.35, bPitch: -0.45, spin: PI }), { bk: -0.34 }, 'settle');
  // (he straightens with the blade kept low at his side, before turning for home)
  add('brStand', pz({ st: stn(13, 0, -1, 0, [8, -5], [-8, 5]), crouch: 5, leanF: -0.04, twist: -0.15, hR: { f: 12, s: 16, u: 54 }, hL: { f: 6, s: -12, u: 54 }, bYaw: 1.2, bPitch: -0.4, spin: PI }), { bk: -0.3 }, 'settle');

  // ---- Phoenix Spiral. He goes round the enemy: its near side (bk 0, facing it), round behind it (bk 0.5, dz: set
  // back up the screen, so he is drawn behind it), its far side (bk 1, turned to face it), round in front of it (dz
  // below 0) and back. On each side he cuts at it in the plane toward it; between, he flies flat out the way he goes,
  // legs trailed. spin is cumulative (a half turn more each side), so he keeps turning the one way. air climbs all the
  // way round. The cuts take turns rising and falling.
  const airy = (q, l = 8, r = 5) => q.st ? more(q, { st: { L: { u: l }, R: { u: r } } }) : q;
  const fly = airy(more(GC.PP.dash, { leanF: 0.55, hR: { f: -12, s: 14, u: 50 }, hL: { f: 8, s: -8, u: 58 }, bYaw: 2.9, bPitch: -0.05 }), 10, 4);
  const S1 = (n, q, spin, x) => add(n, more(q, { spin }), x, x.air > 30 ? 'reApex' : 'reUp');
  // 1: from the floor, a rising cut that takes him up
  S1('ps1G', AP.RISING.G, 0, { coil: 1 });
  S1('ps1C', airy(AP.RISING.S, 4, 2), 0, { air: 6 });
  S1('ps1F', airy(AP.RISING.F, 8, 4), 0, { air: 12, bk: 0.04 });
  S1('ps1X', fly, 0, { air: 16, bk: 0.5, dz: 14 });
  // 2: from the far side, falling across from over his shoulder
  S1('ps2G', airy(AP.L5.G, 9, 6), PI, { air: 18, bk: 1 });
  S1('ps2C', airy(AP.L5.S, 8, 6), PI, { air: 20, bk: 1 });
  S1('ps2F', airy(AP.L5.F, 9, 6), PI, { air: 22, bk: 0.96 });
  S1('ps2X', fly, PI, { air: 26, bk: 0.5, dz: -10 });
  // 3: the near side, rising again
  S1('ps3G', airy(AP.L3.G, 9, 6), 2 * PI, { air: 28 });
  S1('ps3C', airy(AP.L3.S, 7, 9), 2 * PI, { air: 32 });
  S1('ps3F', airy(AP.L3.F, 7, 9), 2 * PI, { air: 34, bk: 0.04 });
  S1('ps3X', fly, 2 * PI, { air: 38, bk: 0.5, dz: 14 });
  // 4: the far side, wound up longer: both hands high, then the heavy cut down
  S1('ps4G', airy(AP.HEAVY.G, 10, 7), 3 * PI, { air: 42, bk: 1.04, coil: 1 });
  S1('ps4C', airy(AP.HEAVY.S, 8, 6), 3 * PI, { air: 38, bk: 1 });
  S1('ps4F', airy(AP.HEAVY.F, 8, 6), 3 * PI, { air: 40, bk: 0.98 });
  S1('ps4X', fly, 3 * PI, { air: 44, bk: 0.5, dz: -10 });
  // 5: the near side, the biggest rising cut, which carries him on up over it
  S1('ps5G', airy(AP.RISING.G, 10, 8), 4 * PI, { air: 44, coil: 1 });
  S1('ps5C', airy(AP.RISING.S, 8, 4), 4 * PI, { air: 52 });
  S1('ps5F', airy(AP.RISING.F, 10, 6), 4 * PI, { air: 60, bk: 0.06 });
  // (the same pose turned back to 0, keyed between two 30-a-second frames so it is never drawn: he comes home without
  // unwinding two whole turns)
  S1('ps5F0', airy(AP.RISING.F, 10, 6), 0, { air: 60, bk: 0.06 });
  // the top: hung over it, the blade straight up in both hands, legs drawn up; then drawn back over his head
  add('psHang', more(AP.KNELL.G, { st: { L: { u: 12 }, R: { u: 7 } }, leanF: -0.2 }), { air: 76, bk: 0.18, coil: 1 }, 'ulHang');
  add('psCoil', more(AP.GTOLL.G, { st: { L: { u: 10 }, R: { u: 6 } } }), { air: 80, bk: 0.16, coil: 1 }, 'ulCoil');
  // and the giant cut, down through it to the floor
  add('psSlam', more(AP.GTOLL.S, { hR: { u: 40 }, hL: { u: 46 }, bPitch: -1.0 }), { bk: 0.08 }, 'ulSlam');
  add('psSlamF', more(AP.GTOLL.F, { hR: { u: 41 }, hL: { u: 47 }, bPitch: -1.05 }), { bk: 0.08 }, 'ulSlamF');

  // ---- Sunbreaker, where he stands (the move is ranged). Turned a step toward us for the plant and the kneel.
  add('sbLift', pz({ st: stn(14, 0, -2, -1, [6, -8], [-6, 8]), crouch: 2, leanF: -0.12, twist: 0, hR: { f: 12, s: 1, u: 102 }, hL: { f: 12, s: -2, u: 106 }, bYaw: 0, bPitch: -1.52 }), { adv: 0, face: 0.6 }, 'ready');
  // driven in: down on one knee, both hands on the hilt, the point sunk into the floor in front of him
  const plant = pz({ st: stn(10, 0, 2, 2, [6, -8], [-6, 8]), crouch: 14, leanF: 0.2, twist: 0, hR: { f: 14, s: 1, u: 66 }, hL: { f: 14, s: -2, u: 70 }, bYaw: 0, bPitch: -1.52 });
  add('sbPlant', plant, { adv: 0, face: 0.6 }, 'reSlam');
  add('sbPlantF', more(plant, { crouch: 15, leanF: 0.22 }), { adv: 0, face: 0.6 }, 'reSlam');
  // the hold: sunk lower over it, head down, weight on the hilt
  add('sbHold', more(plant, { crouch: 17, leanF: 0.3, hR: { u: 65 }, hL: { u: 69 } }), { adv: 0, face: 0.6, coil: 1 }, 'reSlam');
  // the last of it: lowest over the hilt, turning side-on to them, the weight gathered to rip it up
  add('sbCoil', more(plant, { crouch: 19, leanF: 0.36, twist: 0.25, hR: { u: 63 }, hL: { u: 67 } }), { adv: 0, face: 0.3, coil: 1 }, 'reSlam');
  // torn up out of the floor: up onto his toes, the blade ripped up the front and high
  add('sbTear', AP.RISING.S, { adv: 0 }, 'reUp');
  add('sbTearF', AP.RISING.F, { adv: 0 }, 'reUp');
  // held up while the wall runs out, then lowered
  add('sbWatch', more(AP.LWATCH.G, { crouch: 6 }), { adv: 0 }, 'reApex');
  add('sbRest', AP.LWATCH.E, { adv: 0 }, 'settle');

  // ---------------------------------------------------------------- sounds
  // (v0.56.0) these sounds are in js/sfx.js now, with the rest of the party's (heard in tools/sfx-lab.html)

  // ---------------------------------------------------------------- effects (all one body of fire: skBlaze)
  const segD = (x, y, ax, ay, bx, by) => {          // distance from (x, y) to the segment, and how far along it
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, p = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
    return [Math.hypot(x - ax - dx * p, y - ay - dy * p), p];
  };
  Object.assign(FX_KINDS, {
    // Blazing Rush's X: each cut he makes passing through hangs in the air as a band of fire (strokes: { t0, s: the way
    // he was going, g: its grade }), drawn out as the blade passes and burning on. The flick (burst: { t0, g }) sets
    // it off: in time the bands flare and the X blows out into a ball of fire; missed, it gutters and goes out.
    brX(q, e, u, dt, t) {
      const B = e.burst, bt = B ? t - B.t0 : -1, hit = B && (B.g === 'clean' || B.g === 'good');
      if (B && bt > (hit ? 0.5 : 0.3)) return;
      const tick = Math.floor(t * 12), S = e.strokes.map(s => {
        const a = t - s.t0, s0 = s.s;
        if (a < 0) return null;
        const draw = Math.min(1, a / 0.06), I0 = (a < 0.25 ? 1.1 - a * 1.9 : 0.62) * (s.g === 'miss' || s.g === 'wrong' ? 0.5 : 1);
        let I = I0, w = 2.3;
        if (B && bt >= 0) { if (hit) { I = bt < 0.08 ? 1.2 : 0; w *= 1 + Math.min(1, bt / 0.08) * 1.1; } else I *= Math.max(0, 1 - bt / 0.25); }
        // (a rising cut each way: from low on the side he came from to high on the side he went)
        return { ax: e.x - s0 * 18, ay: e.y + 13, bx: e.x + s0 * 18, by: e.y - 15, draw, I, w };
      }).filter(Boolean);
      const blast = hit && bt >= 0.05 ? clamp((bt - 0.05) / 0.42, 0, 1) : -1, R = blast >= 0 ? 6 + 34 * easeOut(blast) : 0;
      const pad = 64;
      skBlaze(q, Math.round(e.x - pad), Math.round(e.y - pad - 34), pad * 2, pad + 34 + 34, (x, y) => {
        let h = 0;
        for (const s of S) {
          if (s.I <= 0) continue;
          const [d, p] = segD(x, y, s.ax, s.ay, s.bx, s.by);
          if (p > s.draw) continue;
          const w = s.w * (0.45 + 0.55 * Math.sin(PI * Math.min(1, p * 1.05)));
          if (d < w) h = Math.max(h, (1 - d / w) * s.I * (0.88 + 0.24 * hash2(x >> 1, y >> 1, tick)));
        }
        if (blast >= 0) {
          // (the ring thins and cools as it spreads, then breaks up into the rising flames, never a lone outline)
          const d = Math.hypot(x - e.x, (y - e.y) * 1.15), th = 9 * (1 - 0.5 * blast), f = Math.pow(1 - blast, 1.6);
          if (Math.abs(d - R) < th) h = Math.max(h, (1 - Math.abs(d - R) / th) * f * (blast > 0.4 ? 0.6 + 0.5 * hash2(Math.floor(Math.atan2(y - e.y, x - e.x) * 5), tick >> 1, e.seed) : 1));
          if (bt < 0.16 && d < R) h = Math.max(h, (1 - d / Math.max(1, R)) * 0.8 * (1 - bt / 0.16));
        }
        return h;
      }, { len: blast >= 0 ? 10 + 26 * (1 - blast) : 13, wind: 0, seed: e.seed, t, wisp: 0.8 });
    },
    // Phoenix Spiral's tornado (the user: "please make tornado an actual tornado"): a fire whirl standing on the enemy
    // (x, y: its feet), drawn in two halves round the enemy (front: the near face, over the fighters). Shaped like a tornado funnel: a narrow foot on the floor, widening
    // steadily up to a broad top, the whole funnel leaning and snaking as it turns. It is worked out as a spinning
    // surface: at each point across it there is a near side and a far side, and bands of fire wrap round both, so the
    // bands on the near face sweep one way and the ones on the far face (seen dimmer through it) the other. Between the
    // bands are dark smoky gaps you can see through. At its foot a ring of fire is whipped round on the floor, and wisps
    // tear off its edges and top (skBlaze's flames). Round him it dims, so he stays clear on every pass. lvl (the cuts
    // so far) feeds it; from tTop it roars up at the top; from tEnd (he dives) it thins away in a moment.
    psTor(q, e, u, dt, t) {
      const v = e.hv, air = v && v.p ? v.p.air || 0 : 0, cx = e.x, fy = e.y;
      const fade = t < e.tEnd ? 1 : 1 - clamp((t - e.tEnd) / 0.1, 0, 1);
      if (fade <= 0) return;
      const rise = easeOut(Math.min(1, dt / 0.22)), top = t < e.tTop ? 0 : smooth(clamp((t - e.tTop) / 0.3, 0, 1));
      const Ht = (96 + air * 0.8 + 22 * top) * rise, lv = (0.8 + 0.04 * Math.min(5, e.lvl || 0) + 0.15 * top) * fade, thin = 0.35 + 0.65 * fade;
      if (Ht < 6) return;
      const spin = t * 7, k = 1 / Math.max(1, Ht);
      // the funnel: its middle at each height (a lean, and a snake travelling up it) and how wide it is
      const mid = z => cx + z * 0.07 + 9 * z * k * Math.sin(z * 0.035 - t * 4.2) + 3 * Math.sin(t * 2.3);
      const rw = z => (6 + 0.46 * z + 4 * Math.sin(z * 0.09 - t * 9)) * thin;
      const hx = v ? v.x : -999, hy = v ? v.y - air * 0.8 - 22 : -999, tick = Math.floor(t * 12);
      const W = 110, x0 = Math.round(cx - W + 10), y0 = Math.round(fy - Ht - 28);
      // a band round the surface at angle a (0 faces us), height z: hot or a smoky gap
      const band = (a, z) => { const s0 = Math.sin(a * 2 + z * 0.13 - spin); return s0 > 0 ? Math.pow(s0, 0.6) : 0; };
      skBlaze(q, x0, y0, W * 2, Math.round(fy + 6 - y0), (x, y) => {
        const z = fy - y;
        let h = 0;
        // the ring whipped round its foot, on the floor (an ellipse: its far half behind them, its near half in front)
        if (z > -5 && z < 10 && (e.front ? y >= fy - 1 : y < fy - 1)) {
          const d = Math.hypot((x - cx) / 30, (y - fy + 1) / 6), ang = Math.atan2(y - fy + 1, x - cx);
          if (Math.abs(d - 1) < 0.3) h = (1 - Math.abs(d - 1) / 0.3) * (0.3 + 0.4 * Math.max(0, Math.sin(ang * 3 + spin * 1.6))) * rise;
        }
        if (z >= 0 && z <= Ht) {
          const r = rw(z), u0 = (x - mid(z)) / r, au = Math.abs(u0);
          if (au < 1.3) {
            const as = Math.asin(clamp(u0, -1, 1)), near = band(as, z), far = band(PI - as, z);
            const out = au > 1 ? (1.3 - au) / 0.3 : 1, fz = z > Ht * 0.72 ? 1 - (z - Ht * 0.72) / (Ht * 0.28) : 1;
            // (the edges: where you look along the surface, the most fire, and torn into wisps past it)
            const rim = au > 0.75 ? (au - 0.75) * 1.6 : 0, torn = au > 1 ? (hash2(Math.floor(z / 6), Math.floor(t * 8 + x * 0.02), e.seed) > 0.5 ? 1 : 0.2) : 1;
            // (the back half: a smoky body, the far bands and the rims. The front half: only the near bands, crossing
            // over the enemy with dark gaps between them, so it is seen inside the whirl)
            const body = e.front ? (near > 0.25 ? 0.62 * near : 0) : 0.13 + 0.42 * far + 0.25 * rim;
            h = Math.max(h, body * out * torn * (0.88 + 0.24 * hash2(x >> 2, y >> 2, tick)) * (0.3 + 0.7 * fz));
          }
        }
        // (dimmed round him, so he is never lost against it)
        const d = Math.hypot((x - hx) / 13, (y - hy) / 22);
        if (d < 1.4) h *= 0.3 + 0.7 * smooth(clamp((d - 0.6) / 0.8, 0, 1));
        return h * lv;
      }, { len: 12 + 12 * top, wind: 0.04, seed: e.seed, t, wisp: 0.9 });
    },
    // the slam: fire thrown out both ways along the floor from where he lands, tall at its two fronts, low behind
    psBurst(q, e, u, dt, t) {
      const hit = e.g === 'clean' || e.g === 'good', k = clamp(dt / 0.7, 0, 1);
      if (k >= 1) return;
      const r = 6 + (hit ? 70 : 36) * easeOut(Math.min(1, dt / 0.42)), I = (hit ? (e.g === 'clean' ? 1.1 : 0.9) : 0.45) * Math.pow(1 - k, 0.7);
      const x0 = Math.round(e.x - 112), W = 224, y0 = Math.round(e.y - 96);
      skBlaze(q, x0, y0, W, 102, (x, y) => {
        if (y < e.y - 4 && !(dt < 0.16 && Math.abs(x - e.x) < 9 && y > e.y - 26)) return 0;
        if (y > e.y + 3) return 0;
        const ax = Math.abs(x - e.x), front = 1 - Math.abs(ax - r) / 16;
        let h = 0;
        if (front > 0) h = front * I;
        if (ax < r) h = Math.max(h, I * (0.5 + 0.45 * ax / r) * Math.max(0, 1 - dt / 0.6));
        if (dt < 0.16 && ax < 9) h = Math.max(h, (1 - ax / 9) * 1.15 * (1 - dt / 0.16));
        return h < 0.26 ? 0 : h;
      }, { len: (hit ? 34 : 16) * (1 - 0.5 * k), wind: 0, seed: e.seed, t, wisp: 0.9 });
    },
    // Sunbreaker's ring: fire climbing round him on the floor (rx by ry) from the plant (t0) to the tear (tF). The
    // back half stands behind him and climbs tall; the front half stays low over his feet (front: true). At the tear
    // (e.g, its grade) it leaps up and spreads in time, or sinks away missed.
    sbRing(q, e, u, dt, t) {
      const k = smooth(clamp((t - e.t0) / (e.tF - e.t0), 0, 1)), af = t - e.tF, hit = e.g === 'clean' || e.g === 'good';
      // (pg: the plant's grade; a missed plant climbs weaker)
      let I = (0.66 + 0.34 * k) * (e.pg === 'miss' || e.pg === 'wrong' ? 0.62 : 1), rx = e.rx, len = e.front ? 4 + 8 * k : 8 + 32 * k;
      if (af > 0) {
        if (!e.g) I *= Math.max(0, 1 - af / 0.3);
        else if (hit) { const f = clamp(af / 0.34, 0, 1); I = (e.g === 'clean' ? 1.25 : 1.05) * (1 - f * f); rx *= 1 + 0.9 * easeOut(f); len *= 1.5 - 0.6 * f; }
        else I *= Math.max(0, 1 - af / 0.22) * 0.6;
      }
      if (I <= 0.02) return;
      const tick = Math.floor(t * 12), x0 = Math.round(e.x - rx - 10), y0 = Math.round(e.y - len * 2 - 14);
      skBlaze(q, x0, y0, Math.round(rx * 2 + 20), Math.round(e.y + e.ry + 4 - y0), (x, y) => {
        if (e.front ? y < e.y : y >= e.y) return 0;
        const d = Math.hypot((x - e.x) / rx, (y - e.y) / e.ry), off = Math.abs(d - 1) * rx;
        return off < 3 ? (1 - off / 3) * I * (0.85 + 0.3 * hash2(x >> 2, tick, e.seed)) : 0;
      }, { len, wind: 0, seed: e.seed, t, wisp: 0.85 });
    },
    // Sunbreaker's wall: fire rolling along the floor from x0 at v pixels a second (dir: the way it goes), tallest at its
    // front, burning down behind it. weak: the hold was missed. gutter: the press was missed (it sinks from then).
    sbWall(q, e, u, dt, t) {
      const front = e.x0 + e.dir * e.v * dt, past = (front - e.xEnd) * e.dir, end = past > 0 ? clamp(past / (e.v * 0.3), 0, 1) : 0;
      let I = (e.weak ? 0.62 : 1) * (1 - end) * Math.min(1, dt / 0.08);
      if (e.gutter !== undefined && t > e.gutter) I *= Math.max(0, 1 - (t - e.gutter) / 0.3) * 0.8 + 0.2 * Math.max(0, 1 - (t - e.gutter) / 0.6);
      if (I <= 0.02) return;
      // (flames stand on the floor every 7 pixels; each lights as the front reaches it, leaps up, and burns down behind,
      // so the front is the tallest and the fire rolls on as one body)
      const D = 90, tick = Math.floor(t * 10), src = [], xa = Math.min(front, front - e.dir * D), xb = Math.max(front, front - e.dir * D);
      for (let gx = Math.floor(xa / 7) * 7; gx <= xb; gx += 7) {
        const a = (front - gx) * e.dir / e.v;
        if (a < 0 || a > 0.6) continue;
        const k = Math.min(1, a / 0.06) * Math.exp(-a / 0.2), r = hash2(gx, 3, e.seed), fl = 0.85 + 0.3 * hash2(gx, tick, e.seed);
        src.push([gx + (r - 0.5) * 4, 6 + 3 * r, I * k * fl * (0.8 + 0.4 * r)]);
      }
      if (!src.length) return;
      const x0 = Math.round(xa - 30), y0 = Math.round(e.y - 140);
      skBlaze(q, x0, y0, Math.round(xb - xa + 60), Math.round(e.y + 5 - y0), (x, y) => {
        let h = 0;
        for (const [sx, rr, I0] of src) { const d = Math.hypot((x - sx) / rr, (y - e.y) / (rr * 0.45)); if (d < 1) h = Math.max(h, I0 * (1 - d * d) * 1.3); }
        return h;
      }, { len: 46 + 20 * I, wind: -e.dir * 0.18, seed: e.seed, t, wisp: 0.8 });
    },
  });
  FX_FLOOR.add('psTor'); FX_FLOOR.add('psBurst'); FX_FLOOR.add('sbWall');

  // ---------------------------------------------------------------- when they go off
  const HSLOW = { rate: 0.32, inT: 0.06, prep: 0.2, hit: 0.26, stop: 0.08, stopT: 0.04, outT: 0.4, zoom: 1.75, punch: 2.0, dark: 0.36 };
  const hitOf = g => g === 'clean' || g === 'good';
  const hy = (V, u) => u.y - (V.of(u).art.hitY || 25);
  const slow = (V, a, L, x, y, ex) => { V.slowmo = { t0: L - HSLOW.hit, P: HSLOW, x, y, ex }; Sfx.play('slowmo', Math.max(0, L - HSLOW.hit - V.F.t)); };
  // where the wall reaches each enemy, and when (nearest first): it leaves him as he tears the blade up (L1) and runs
  // at SB_V art pixels a second
  const SB_V = 560;
  const wallOf = (V, a) => {
    if (a.wall) return a.wall;
    const dir = V.dirOf(a.actor), x0 = a.actor.x + dir * 18, L1 = a.blows[1].L, v = SB_V;
    const es = V.F.units.filter(u => u.side === 'enemy' && !u.down).sort((p, q) => Math.abs(p.x - x0) - Math.abs(q.x - x0));
    if (!es.length) es.push(a.target);
    const reach = u => u.x - dir * 12;
    return a.wall = { dir, x0, v, L1, at: u => L1 + Math.abs(reach(u) - x0) / v, xEnd: es[es.length - 1].x + dir * 30, es };
  };

  const MY = {
    blazingRush: {
      act(V, a, t, due, dir) {
        const hv = V.of(a.actor), b = a.blows, T0 = b[0].L - 0.16;
        // the push off: dust thrown back from where he stood
        if (due('br-go', T0)) Fx.dust({ x: a.actor.x - dir * 4, y: a.actor.y, dir: -dir, n: 7, t0: T0 });
        // each pass: the X takes a stroke; then the skid, dust and grit dragged out ahead of his heels
        for (let i = 0; i < 2; i++) {
          if (a.done && i >= a.bi) break;
          const L = b[i].L, s = i ? -dir : dir, sx = V.strikeAt(a).x, x = sx + (a.target.x - sx) * 2 * (i ? -0.2 : 1.0);
          if (due('br-x' + i, L - 0.03)) {
            if (!a.brX) a.brX = Fx.kind('brX', { x: a.target.x, y: hy(V, a.target) - 2, strokes: [], t0: L - 0.03, life: b[2].L - L + 1.2 });
            a.brX.strokes.push({ t0: L - 0.03, s, g: null, i });
          }
          if (due('br-skid' + i, L + 0.06)) {
            Sfx.play('brSkid', L + 0.06 - t);
            Fx.dust({ x, y: a.actor.y, dir: s, n: 8, t0: L + 0.06 });
            Fx.dust({ x: x + s * 10, y: a.actor.y, dir: s, n: 5, t0: L + 0.14 });
            V.lights.push({ x: a.target.x, y: hy(V, a.target), r: 40, col: [255, 150, 80], a: 0.22, t0: L, life: 0.16 });
          }
        }
        // the flick: the slow-down comes in on the X as he flicks
        // (framed on the two of them: he stands with his back to it, a little way off)
        if (!a.done && due('br-slow', b[2].L - HSLOW.hit - 0.02)) slow(V, a, b[2].L, (hv.x + a.target.x) / 2, hy(V, a.target) - 4, a.target.x);
      },
      land(V, e) {
        if (e.blow.def.fin) return;          // (plan 57: the finishing hit has its own effects, js/herofin.js)
        const a = e.act, i = e.blow.i, g = e.grade, hit = hitOf(g), dir = V.dirOf(a.actor), T = e.t, X = a.brX;
        if (i < 2) {
          if (X) { const s = X.strokes.find(q => q.i === i); if (s) s.g = g; }
          if (hit) Fx.kind('flare', { x: a.target.x, y: hy(V, a.target) - 1, r: g === 'clean' ? 16 : 11, ang: i ? 140 : 40, life: 0.16, t0: T });
          return;
        }
        // the X bursts (or gutters out)
        if (X) X.burst = { t0: T, g };
        const x = a.target.x, y = hy(V, a.target) - 2;
        if (hit) {
          Sfx.play('brBurst', 0.01);
          Fx.kind('flare', { x, y, r: g === 'clean' ? 22 : 15, ang: 45, life: 0.24, t0: T });
          Fx.kind('flare', { x, y, r: g === 'clean' ? 22 : 15, ang: 135, life: 0.24, t0: T });
          Fx.ring({ x, y: a.target.y, t0: T + 0.04, r0: 8, r1: g === 'clean' ? 60 : 40, life: 0.4, tones: [EMB[5], EMB[3], EMB[1]] });
          Fx.sparks({ x, y, dx: 0, dy: -1, n: g === 'clean' ? 18 : 10, speed: 170, t0: T + 0.03, tones: [EMB[5], EMB[4], EMB[3]] });
          HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffe2b8', a: 0.14 }, { t0: T + 0.05, life: 0.24, col: '#ff6a2a', a: 0.16 });
          V.lights.push({ x, y, r: 80, col: [255, 140, 70], a: 0.3, t0: T, life: 0.4 });
          V.shake = { t0: T, amp: g === 'clean' ? 5 : 3.5, len: 0.34 };
          if (V.warp) V.warp.hold = Math.max(V.warp.hold, 0.12);
        } else {
          Sfx.play('hitMiss', 0.01);
          Fx.sparks({ x, y, dx: 0, dy: -1, n: 5, speed: 50, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
        }
      },
    },
    phoenixSpiral: {
      act(V, a, t, due, dir, strike) {
        const hv = V.of(a.actor), b = a.blows, N = b.length - 1, R = Math.abs(a.target.x - strike.x);
        // the push up off the floor, and the tornado rising round it with him
        if (due('ps-up', b[0].L)) { Fx.dust({ x: strike.x, y: a.actor.y, dir: -dir, n: 6, t0: b[0].L }); Fx.dust({ x: strike.x, y: a.actor.y, dir, n: 4, t0: b[0].L }); Sfx.play('ignite', b[0].L - t); }
        // (two halves, so it stands round the enemy: its far face under the fighters, its near face over them)
        if (due('ps-tor', b[0].L - 0.02)) {
          const o = { x: a.target.x, y: a.target.y + 1, R, hv, lvl: 0, tTop: b[N].L - 0.62, tEnd: b[N].L - 0.1, t0: b[0].L - 0.02, life: b[N].L - b[0].L + 0.6 };
          a.psTor = Fx.kind('psTor', o); a.psTorF = Fx.kind('psTor', Object.assign({}, o, { front: true, floor: false }));
        }
        // dust whipped round its foot, going round the way it turns
        for (let k = 0; k < 22; k++) {
          const tk = b[0].L + k * 0.11;
          if (tk > b[N].L - 0.1) break;
          if (due('ps-d' + k, tk)) { const ang = k * 2.1, s = Math.cos(ang) > 0 ? 1 : -1; Fx.dust({ x: a.target.x + Math.cos(ang) * 30, y: a.target.y + Math.sin(ang) * 5, dir: Math.sin(ang) > 0 ? -s : s, n: 3, t0: tk }); }
        }
        // a rush of air as he goes round behind it or in front of it
        for (let i = 0; i < N - 1; i++) if (due('ps-w' + i, b[i].L + 0.14)) Sfx.play('whoosh', b[i].L + 0.14 - t);
        // at the top the fire roars up round him, and he hangs a beat
        if (due('ps-top', b[N].L - 0.62)) {
          Sfx.play('psHum', b[N].L - 0.62 - t);
          V.lights.push({ follow: hv, r: 70, col: [255, 140, 70], a: 0.28, t0: b[N].L - 0.62, life: 0.6 });
        }
        if (due('ps-slow', b[N].L - HSLOW.hit - 0.02)) slow(V, a, b[N].L, strike.x + dir * 22, a.actor.y - 62, a.target.x);
      },
      land(V, e) {
        if (e.blow.def.fin) return;          // (plan 57: the finishing hit has its own effects, js/herofin.js; the slam stays on the move's own last blow)
        const a = e.act, i = e.blow.i, N = a.blows.length - 1 - (a.fin ? 1 : 0), g = e.grade, hit = hitOf(g), dir = V.dirOf(a.actor), T = e.t, strike = V.strikeAt(a), hv = V.of(a.actor);
        for (const p of [a.psTor, a.psTorF]) if (p) p.lvl = (p.lvl || 0) + (hit ? 1 : 0.4);
        if (i < N) {
          // the cut, burning along the arc the blade swings, from where he is (near side or far side of it)
          const face = i % 2 ? -dir : dir, air = hv.p ? hv.p.air || 0 : 0, up = i % 2 === 0, big = i === N - 1;
          Fx.kind('flameArc', { x: hv.x + face * 2, y: hv.y - air * 0.8 - 24, r: big ? 30 : 26, w: big ? 9 : 7, a0: up ? -100 : 120, a1: up ? 78 : -58, dir: face, ry: 0.92, sweep: 0.07,
            h: (g === 'clean' ? 30 : hit ? 22 : 10) * (big ? 1.3 : 1), t0: T - 0.04, life: hit ? 0.6 : 0.34 });
          if (hit) {
            const bl = V.bladeAt(hv), top = a.target.y - (V.of(a.target).art.hitY || 25) * 1.6;
            Fx.kind('flare', { x: clamp(bl.x, a.target.x - 12, a.target.x + 12), y: clamp(bl.y, top, a.target.y - 10), r: g === 'clean' ? 15 : 10, ang: up ? 70 : 110, life: 0.18, t0: T });
          }
          return;
        }
        // the giant cut down to the floor: the tornado comes down with him and bursts out along the floor
        for (const p of [a.psTor, a.psTorF]) if (p) p.tEnd = Math.min(p.tEnd, T);
        const x = strike.x + dir * 20, fy = a.actor.y;
        // the giant cut itself: fire along the whole arc the blade fell through, from over his head to the floor
        Fx.kind('flameArc', { x: hv.x + dir * 2, y: fy - 22, r: 40, w: 12, a0: 100, a1: -62, dir, ry: 0.92, sweep: 0.05, h: hit ? 44 : 16, t0: T - 0.05, life: hit ? 0.8 : 0.4 });
        Fx.kind('psBurst', { x, y: fy + 1, g, t0: T, life: 0.72 });
        Fx.kind('crack', { x, y: fy, r: hit ? 50 : 22, n: hit ? 7 : 4, life: 1.1, t0: T });
        if (hit) {
          Sfx.play('crack'); Sfx.play('ultBoom', 0.02);
          Fx.kind('shards', { x, y: fy - 2, n: g === 'clean' ? 18 : 10, life: 0.6, t0: T, speed: 240 });
          Fx.ring({ x, y: fy, t0: T, r0: 8, r1: 80, life: 0.45, tones: [EMB[5], EMB[3], EMB[1]] });
          HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffe2b8', a: 0.12 }, { t0: T + 0.05, life: 0.26, col: '#ff6a2a', a: 0.12 });
          V.lights.push({ x, y: fy - 16, r: 90, col: [255, 140, 70], a: 0.28, t0: T, life: 0.45 });
          V.shake = { t0: T, amp: g === 'clean' ? 6 : 4, dir, down: true, len: 0.36 };
        } else {
          Fx.dust({ x, y: fy, dir, n: 8, t0: T }); Fx.dust({ x, y: fy, dir: -dir, n: 6, t0: T });
          V.shake = { t0: T, amp: 2.5, down: true, len: 0.2 };
        }
      },
    },
    sunbreaker: {
      act(V, a, t, due, dir) {
        const hv = V.of(a.actor), b = a.blows, fy = a.actor.y, tP = b[0].L, tip = a.actor.x + dir * 13;
        // the plant: the floor cracks under the point, grit thrown up, a jolt, and the ring starts to climb round him
        // (the back half behind him, the front half low over his feet) until he tears the blade up
        if (due('sb-plant', tP)) {
          Fx.kind('crack', { x: tip, y: fy, r: 34, n: 6, life: 1.6, t0: tP });
          Fx.dust({ x: tip, y: fy, dir: 1, n: 6, t0: tP }); Fx.dust({ x: tip, y: fy, dir: -1, n: 6, t0: tP });
          V.shake = { t0: tP, amp: 4, down: true, len: 0.26 };
          V.lights.push({ x: tip, y: fy - 4, r: 40, col: [255, 140, 70], a: 0.3, t0: tP, life: 0.2 });
          const R = { x: a.actor.x + dir * 2, y: fy + 1, rx: 26, ry: 7, t0: tP + 0.06, tF: b[1].L, life: b[1].L - tP + 0.5 };
          a.sbRing = [Fx.kind('sbRing', Object.assign({ front: false, floor: true }, R)), Fx.kind('sbRing', Object.assign({ front: true }, R))];
        }
        // the wall sets off as he tears the blade up, and runs at them
        if (due('sb-wall', b[1].L)) {
          const W = wallOf(V, a), b0 = b[0];
          a.sbWall = Fx.kind('sbWall', { x0: W.x0, y: fy + 1, v: W.v, dir: W.dir, xEnd: W.xEnd, weak: !!b0.grade && !hitOf(b0.grade), t0: b[1].L, life: (Math.abs(W.xEnd - W.x0) / W.v) + 0.7 });
          Fx.dust({ x: W.x0, y: fy, dir, n: 8, t0: b[1].L });
          Sfx.play('sbWall', b[1].L - t);
        }
        if (!a.done && due('sb-slow', b[1].L - HSLOW.hit - 0.02)) {
          const W = wallOf(V, a);
          slow(V, a, b[1].L, (W.x0 + W.es[0].x) / 2, fy - 32, W.es[0].x);
        }
      },
      // the plant (a charge beat): the blade flares where it is sunk in (or puffs grey), and the ring climbs weaker if missed
      beat(V, e) {
        const a = e.act, g = e.grade, hit = hitOf(g), T = e.t, dir = V.dirOf(a.actor), x = a.actor.x + dir * 13, y = a.actor.y - 4;
        for (const r of a.sbRing || []) r.pg = g || 'miss';
        if (hit) {
          Sfx.play(g === 'clean' ? 'hitClean' : 'hitGood'); Sfx.play('ignite', 0.01);
          Fx.kind('flare', { x, y, r: g === 'clean' ? 18 : 12, ang: 90, life: 0.22, t0: T });
          V.lights.push({ x: a.actor.x, y: a.actor.y - 12, r: 60, col: [255, 150, 80], a: g === 'clean' ? 0.24 : 0.16, t0: T, life: 0.26 });
        } else {
          Sfx.play('hitMiss');
          Fx.sparks({ x, y, dx: 0, dy: -1, n: 4, speed: 50, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
        }
      },
      // the tear: the ring leaps (or sinks), the wall goes out; each enemy shows its hit as the wall gets there
      land(V, e) {
        if (e.blow.def.fin) return;          // (plan 57: the finishing hit has its own effects, js/herofin.js)
        const a = e.act, g = e.grade, hit = hitOf(g), W = wallOf(V, a), T = e.t, dir = V.dirOf(a.actor), hv = V.of(a.actor);
        for (const r of a.sbRing || []) r.g = g || 'miss';
        if (!hit && a.sbWall) a.sbWall.gutter = T;
        // (the one the move was aimed at: its number, flash and recoil wait for the wall too)
        const t1 = Math.max(T, W.at(a.target)) - 0.03, tv = V.of(a.target);
        if (t1 > T) {
          for (const n of V.nums) if (n.u === a.target && n.t0 === T) n.t0 = t1;
          if (tv.hit && tv.hit.t0 === T) tv.hit.t0 = t1;
          if (tv.flashT === T) tv.flashT = t1;
          tv.lagT = t1 + 0.45;
          // (and the cut, star, sparks and light the hit put on it)
          const c = V.contactAt(a);
          for (const f of Fx.list) if (f.t0 === T && Math.abs(f.x - c.x) < 2 && Math.abs(f.y - c.y) < 2) f.t0 = t1;
          for (const l of V.lights) if (l.t0 === T && l.x === c.x && l.y === c.y) l.t0 = t1;
          if (V.punch && V.punch.t0 === T) V.punch.t0 = t1;
        }
        const bl = V.bladeAt(hv);
        if (hit) {
          Fx.kind('flare', { x: bl.x, y: bl.y - 6, r: g === 'clean' ? 18 : 12, ang: 80, life: 0.22, t0: T });
          Fx.dust({ x: a.actor.x + dir * 13, y: a.actor.y, dir, n: 6, t0: T });
        } else Fx.sparks({ x: bl.x, y: bl.y - 8, dx: 0, dy: -1, n: 4, speed: 50, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
        const struck = [a.target].concat((e.splash || []).map(s => s.unit));
        for (const u of struck) {
          const tu = Math.max(T, W.at(u)), yy = u.y + 1;
          if (hit) {
            Fx.kind('tongues', { c01: 1, x: u.x, y: yy, w: 14, n: 7, h: g === 'clean' ? 22 : 15, life: 0.7, t0: tu, spread: 0.35, ry: 3 });
            Fx.sparks({ x: u.x, y: hy(V, u), dx: W.dir, dy: -0.8, n: g === 'clean' ? 12 : 7, speed: 150, t0: tu, tones: [EMB[5], EMB[4], EMB[3]] });
            V.lights.push({ x: u.x, y: u.y - 18, r: 54, col: [255, 140, 70], a: 0.35, t0: tu, life: 0.3 });
            if (tu > T + 0.01) Sfx.play('hitClean', tu - T);
          } else Fx.dust({ x: u.x, y: u.y, dir: W.dir, n: 4, t0: tu });
        }
        const t0 = Math.max(T, W.at(W.es[0]));
        if (hit) {
          HeroFx.flashes.push({ t0, life: 0.05, col: '#ffe2b8', a: 0.22 }, { t0: t0 + 0.05, life: 0.3, col: '#ff6a2a', a: 0.14 });
          V.shake = { t0, amp: g === 'clean' ? 6.5 : 4.5, dir: W.dir, len: 0.5 };
          Sfx.play('ultBoom', t0 - T + 0.01);
        } else V.shake = { t0, amp: 2, len: 0.2 };
      },
      // each enemy the wall strikes shows it as the wall gets there, not all at once
      splash(V, e, orig) {
        const W = wallOf(V, e.act);
        for (const s of e.splash || []) orig.call(V, Object.assign({}, e, { splash: [s], t: Math.max(e.t, W.at(s.unit)) - 0.03 }));
        if (e.heals && e.heals.length) orig.call(V, Object.assign({}, e, { splash: [] }));
      },
    },
  };

  // his own moves go to MY; every other move goes on as before
  const mine = a => a && a.actor && a.actor.kind === 'hero' && MY[a.id];
  const act0 = HeroFx.act, land0 = HeroFx.land, key0 = HeroFx.chargeKey;
  HeroFx.act = function (V, a, t, due, dir, strike) {
    const M = mine(a);
    if (!M) return act0.apply(this, arguments);
    // (once: the View's splash, so the wall's hits land as it reaches each enemy)
    if (!V.splashLands.plus17) {
      const s0 = V.splashLands;
      V.splashLands = function (e) { const N = mine(e.act); return N && N.splash ? N.splash(this, e, s0) : s0.call(this, e); };
      V.splashLands.plus17 = true;
    }
    M.act(V, a, t, due, dir, strike);
  };
  HeroFx.land = function (V, e) { const M = mine(e.act); if (!M) return land0.apply(this, arguments); M.land(V, e); };
  HeroFx.chargeKey = function (V, e) { const M = mine(e.act); if (!M || !M.beat) return key0.apply(this, arguments); M.beat(V, e); };
})();
