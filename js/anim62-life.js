'use strict';
// (plan 62, step 10: docs/plan/62-the-wait-and-the-finish.md) Everything that isn't an attack, part one: the foes that had
// no entrance or no fall of their own (ARRIVE, FALL: js/core.js; played by js/view.js and main.js arriveStart) get one,
// in the same way as the sixty that do. The Sparring Golem, the Storm Kite, the Ashwalkers (cold and lit) and the Rod
// Bearer; the Ember Smith's two filming fights use the Smith's own. Behind ANIM62; ?kit=61 shows them as they were (stood
// there from the start, and a plain slump to the down pose).
// Loaded after js/anim63.js. New poses only (named golemIn0, awFl2 and so on, added to each art's own pose table); no pose
// that is there already is changed, and an entrance or fall that is there already is never replaced.
// Write-up: docs/anim-pass/plan62-life.md (what each one does, and the foes left as they are with the reason).
//
// The rules they keep: the whole body moves, never a pose swapped in; nothing is held still (a held key is a slow creep,
// the art's own smoothing holds); an entrance ends exactly in the rest pose, so the fight starts with no pop; a fall
// reaches the floor, gives a little and settles, and is left in a pose that reads as down. Heavy things catch their own
// weight; the flier drifts, overshoots and settles, and nothing plants in the air.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const fightT = (v, s) => (View.F && View.F.arrive && View.F.arrive[v.u.id] != null ? View.F.arrive[v.u.id] : 0) + s;
  const light = (V, o) => { if (V.lights) V.lights.push(o); };
  // a walk in from off to the right: d0 pixels away at the start (never past the stage's edge), an even pace, the last
  // `brake` seconds slowing to a stop on its own mark at `end`
  const walkIn = (v, s, d0, end, brake) => {
    const D = Math.min(LIFE.edge(v, 60), d0), even = end - brake, sp = D / (even + brake / 2);
    if (s <= 0) return D;
    if (s < even) return D - sp * s;
    const u = clamp((s - even) / brake, 0, 1);
    return sp * brake / 2 * (1 - u) * (1 - u);
  };

  // ================================================================ the Sparring Golem (heavy, stone)
  // On: it is there from the start, dormant, a lump of stone sunk over its own knees with its arms hanging to the floor,
  // grit running off it. The stone grinds; its shoulders shrug; the rune hums awake and lights; it heaves itself up to its
  // full height, arms swung up and out, and looks at the party; lifts one foot and stamps it down (the floor shakes, grit
  // falls off its shoulders); the stamp pushes it up a little and it settles into its stance.
  // Down: knocked back on its heels, it stands there a moment rocking; the rune goes out; its weight comes forward and it
  // tips over like a felled statue, slow and then fast, and lands on its face. The stone rocks back once, settles, and the
  // grit it shed comes down after.
  if (ART.golem && typeof golemPose === 'function' && !ARRIVE.golem && !FALL.golem) {
    Object.assign(ART.golem.poses, {
      golemIn0: golemPose({ crouch: 9, pitch: 30, lean: 3, aN: -112, bN: -118, aF: -116, bF: -122, yaw: 18 }),
      golemIn1: golemPose({ crouch: 8, pitch: 24, lean: 1, aN: -98, bN: -106, aF: -104, bF: -112, yaw: 20, hyaw: -8 }),
      golemIn2: golemPose({ crouch: -3, pitch: -12, lean: -4, aN: -38, bN: -18, aF: -54, bF: -32, yaw: 28, hyaw: -26 }),
      golemIn2b: golemPose({ crouch: -2, pitch: -7, lean: -2, aN: -60, bN: -48, aF: -70, bF: -58, yaw: 29, hyaw: -24, step: 1 }),
      golemIn3: golemPose({ crouch: 6, pitch: 10, lean: 3, aN: -94, bN: -106, aF: -88, bF: -98, yaw: 30, hyaw: -14, step: 0 }),
      golemIn4: golemPose({ crouch: 1, pitch: 1, lean: 0, aN: -86, bN: -98, aF: -94, bF: -100, yaw: 30, hyaw: -6 }),
      golemFl0: golemPose({ crouch: 3, pitch: -16, lean: -11, aN: -24, bN: 26, aF: -44, bF: 16, yaw: 26, hyaw: -30, step: -1 }),
      golemFl1: golemPose({ crouch: 5, pitch: -10, lean: -8, aN: -50, bN: -20, aF: -64, bF: -30, yaw: 25, hyaw: -20, step: -0.6 }),
      golemFl2: golemPose({ crouch: 3, pitch: 12, lean: 2, aN: -100, bN: -112, aF: -96, bF: -106, yaw: 22, hyaw: 0, step: 0 }),
      golemFl3: golemPose({ crouch: 2, pitch: 18, lean: 3, aN: -150, bN: -170, aF: -140, bF: -160, yaw: 20, hyaw: 10, step: 0 }),
      golemFl4: golemPose({ crouch: 2, pitch: 18, lean: 3, aN: -136, bN: -158, aF: -128, bF: -150, yaw: 20, hyaw: 14, step: 0 }),
    });
    const grit = (v, t, n, dy = 62, w = 22) => Fx.kind('grit', { x: v.x + 2, y: v.u.y - dy, n, w, floor0: v.u.y, life: 0.9, t0: t });
    ARRIVE.golem = {
      len: 2.3, there: true,
      keys: [[0, 'golemIn0', 0], [0.2, 'golemIn0', 0], [0.75, 'golemIn1', 0.55], [1.25, 'golemIn2', 0.5], [1.45, 'golemIn2b', 0.2], [1.62, 'golemIn3', 0.17, 'in'],
        [1.85, 'golemIn4', 0.23, 'out'], [2.3, 'idle', 0.45]],
      at(v, s, p) {
        // the stone shivers as it grinds awake (a pixel, side to side, the arms a little after)
        const sh = LIFE.bump(s, 0.2, 0.65) * Math.sin(s * 70);
        p.lean += sh * 0.8; p.aN += sh * 3; p.aF -= sh * 3;
      },
      cues: [[0.02, (V, v, t) => grit(v, t, 4, 44, 26)],
        [0.2, () => Sfx.play('gmGrind')], [0.3, (V, v, t) => { grit(v, t, 6, 46, 26); LIFE.shake(V, t, 0.8, 0.4); }],
        [0.55, (V, v, t) => { Sfx.play('gmHum'); light(V, { x: v.x - 6, y: v.u.y - 30, r: 26, col: [255, 160, 70], a: 0.22, t0: t, life: 0.9 }); }],
        [1.2, (V, v, t) => grit(v, t, 7, 66, 24)],
        [1.62, (V, v, t) => { Sfx.play('gmThud'); LIFE.shake(V, t, 2.5, 0.22); Fx.dust({ x: v.x - 10, y: v.u.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.x + 8, y: v.u.y, dir: 1, n: 5, t0: t }); grit(v, t + 0.04, 9, 64, 26); }]],
    };
    // tipping over about its feet: the drawing's own tilt (degrees, + forward) with a rock back as it lands
    const TIP = 0.66, FALLS = 0.44, LAND = TIP + FALLS;
    FALL.golem = {
      len: 2.0, lie: 0.7,
      keys: [[0, 'golemFl0', 0.1, 'out'], [0.3, 'golemFl1', 0.3], [0.62, 'golemFl2', 0.32], [LAND, 'golemFl3', FALLS, 'in'], [1.35, 'golemFl4', 0.25, 'out'], [2.0, 'golemFl4', 0]],
      at(v, s, p) {
        const k = LIFE.ei(s, TIP, FALLS), back = s < TIP ? -4 * LIFE.sm(s, 0.15, 0.4) * (1 - LIFE.sm(s, 0.45, TIP - 0.45)) : 0;
        const rock = 7 * LIFE.bump(s, LAND, 0.22) + 2 * LIFE.bump(s, LAND + 0.22, 0.18);
        p.tilt = back + 78 * k - rock;
        return { dx: 0, dy: Math.round(-3 * k) };
      },
      cues: [[0.0, () => Sfx.play('gmGrind')], [0.04, (V, v, t) => grit(v, t, 6)],
        [0.5, (V, v, t) => { Fx.sparks({ x: v.x - 6, y: v.u.y - 32, dx: -0.3, dy: -1, n: 6, speed: 40, life: 0.5, t0: t, tones: ['#ffe6a0', '#ffa63a', '#a0501c'] }); light(V, { x: v.x - 6, y: v.u.y - 32, r: 26, col: [255, 160, 70], a: 0.25, t0: t, life: 0.35 }); }],
        [LAND, (V, v, t) => { Sfx.play('gmThud'); Sfx.play('gmThud', 0.05); LIFE.shake(V, t, 4, 0.32); for (const [x, d] of [[-62, -1], [-30, 1], [-30, -1], [4, 1]]) Fx.dust({ x: v.x + x, y: v.u.y, dir: d, n: 6, t0: t }); Fx.kind('grit', { x: v.x - 34, y: v.u.y - 18, n: 12, w: 50, floor0: v.u.y, life: 0.9, t0: t }); }],
        [LAND + 0.24, (V, v, t) => { Sfx.play('thud', 0, { soft: 1 }); Fx.dust({ x: v.x - 50, y: v.u.y, dir: -1, n: 3, t0: t }); }],
        [1.5, (V, v, t) => Fx.kind('grit', { x: v.x - 30, y: v.u.y - 24, n: 5, w: 40, floor0: v.u.y, life: 0.8, t0: t })]],
    };
  }

  // ================================================================ the Storm Kite (a flier: it drifts, overshoots and settles)
  // On: it comes down out of the sky from high off the right, banked over on one fin and gliding in a long falling curve;
  // over its place it throws its nose up and cups its fins to catch the air (a crackle runs along their edges), sinks a
  // little below where it will hang, gives one deep beat that blows the dust off the floor, rises past its height, and
  // drifts back down into its hover.
  // Down: struck, it is thrown nose up with its fins flung up and the static going everywhere; the crackle sputters out,
  // it loses the air and slides down sideways with one weak flap, hits the floor, its fins flop up once and lie flat, and
  // the tail comes down last.
  if (ART.kite && typeof ktPose === 'function' && !ARRIVE.kite && !FALL.kite) {
    Object.assign(ART.kite.poses, {
      ktIn0: ktPose({ hov: 66, lean: 16, roll: 34, fin: -0.15, cup: -0.1, flap: 0.35, tailA: 0.15, yaw: 2 }),
      ktIn1: ktPose({ hov: 44, lean: 20, roll: 22, fin: -0.3, flap: 0.2, tailA: 0.25, yaw: 4 }),
      ktIn2: ktPose({ hov: 32, lean: -26, roll: -8, fin: 0.5, cup: 0.9, flap: 0.15, tailA: -0.3, yaw: 14, charge: 0.6 }),
      ktIn3: ktPose({ hov: 21, lean: 8, roll: 16, fin: -0.35, cup: 0.2, flap: 1.3, tailA: 0.2, yaw: 10, charge: 0.15 }),
      ktIn4: ktPose({ hov: 28, lean: -4, roll: 6, fin: 0.1, flap: 1.0, tailA: 0, yaw: 12 }),
      ktFl0: ktPose({ hov: 31, lean: -32, roll: -18, fin: 0.95, cup: 0.45, flap: 0, tailA: 0.9, tailC: 0.5, yaw: 14, charge: 0.9 }),
      ktFl1: ktPose({ hov: 26, lean: -14, roll: 26, fin: 0.5, cup: 0.1, flap: 0.7, tailA: 0.4, tailC: 0.2, yaw: 20, charge: 0.25 }),
      ktFl2: ktPose({ hov: 3, lean: 6, roll: 14, fin: -0.45, cup: -0.7, flap: 0, tailA: 0.3, tailC: 0.3, yaw: 26 }),
      ktFl3: ktPose({ hov: 3, lean: 4, roll: 10, fin: 0.3, cup: -0.2, flap: 0, tailA: 0.05, tailC: 0.3, yaw: 26 }),
    });
    const snap = (v, t, n, s, dy) => Fx.kind('ktSnapFx', { x: v.x - 4, y: v.u.y - dy, n, s, t0: t, life: 0.22, seed: 60 + n });
    ARRIVE.kite = {
      len: 2.5,
      keys: [[0, 'ktIn0', 0], [0.7, 'ktIn1', 0.7], [1.15, 'ktIn2', 0.45], [1.5, 'ktIn3', 0.35, 'in'], [1.9, 'ktIn4', 0.4, 'out'], [2.5, 'idle', 0.6]],
      // in along a falling curve, fast and then braking, past its mark by a few pixels, and drifting back onto it
      at(v, s) {
        const E = LIFE.edge(v, 80), over = -7;
        return { dx: s < 1.2 ? lerp(E, over, LIFE.eo(s, 0, 1.2)) : over * (1 - LIFE.sm(s, 1.2, 1.1)) };
      },
      cues: [[0.05, () => Sfx.play('ktWhoosh')], [1.1, (V, v, t) => { Sfx.play('ktSnap'); Sfx.play('ktFlap', 0.05); snap(v, t + 0.05, 5, 0.9, 46); light(V, { x: v.x, y: v.u.y - 46, r: 40, col: [140, 190, 255], a: 0.22, t0: t + 0.05, life: 0.3 }); }],
        [1.45, (V, v, t) => { Sfx.play('ktFlap'); Fx.dust({ x: v.x - 14, y: v.u.y, dir: -1, n: 5, t0: t }); Fx.dust({ x: v.x + 14, y: v.u.y, dir: 1, n: 5, t0: t }); }],
        [1.85, () => Sfx.play('ktFlap', 0, { soft: 1 })]],
    };
    // it loses the air: a fall that speeds up, a small bounce on the floor (in the art's own height units)
    const DROP = 0.48;
    FALL.kite = {
      len: 2.1, lie: 0.6,
      keys: [[0, 'ktFl0', 0.1, 'out'], [0.26, 'ktFl0', 0], [DROP, 'ktFl1', 0.22], [DROP + 0.5, 'ktFl2', 0.5, 'in'], [1.16, 'ktFl3', 0.18, 'out'], [1.5, 'down', 0.34], [2.1, 'down', 0]],
      at(v, s, p) {
        // (the pose it falls from was kept after the art's state had moved its roll into bank: put it back, or the
        // fall's first frames would snap it level)
        const ff = v.fallFrom; if (ff && ff.bank != null && ff.roll !== ff.bank) ff.roll = ff.bank;
        if (s > DROP) p.hov = 3 + LIFE.drop(s, DROP, 0.5, 23, 1, 0.12);
        // the crackle sputters on and off as it dies
        if (s < 0.9) p.charge *= 0.6 + 0.4 * Math.sin(s * 47);
        return { dx: Math.round(8 * LIFE.eo(s, DROP, 0.6)) };
      },
      cues: [[0.02, (V, v, t) => { Sfx.play('ktKeen'); snap(v, t, 7, 1.2, 48); }], [0.4, (V, v, t) => snap(v, t, 3, 0.7, 40)],
        [0.6, () => Sfx.play('ktFlap', 0, { soft: 1 })],
        [DROP + 0.5, (V, v, t) => { Sfx.play('thud'); LIFE.shake(V, t, 1.4, 0.16); Fx.dust({ x: v.x - 26, y: v.u.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.x + 24, y: v.u.y, dir: 1, n: 6, t0: t }); }],
        [1.2, (V, v, t) => Fx.dust({ x: v.x - 30, y: v.u.y, dir: -1, n: 3, t0: t })],
        [1.55, (V, v, t) => { snap(v, t, 2, 0.5, 6); Sfx.play('ktSnap', 0, { soft: 1 }); }]],
    };
  }

  // ================================================================ the Ashwalkers (people; the Herder with the glaive)
  // On: it walks in out of the drifting ash, long steps, the glaive on its shoulder; stops with its weight on the front
  // foot; brings the glaive down off the shoulder and knocks the butt on the ground (ash puffs up round it); puts a hand
  // to its hat's brim and looks the party over; and puts the glaive back on its shoulder. The lit one's blade burns all
  // the way in.
  // Down: struck, the hat is knocked forward and it gives a step back; the glaive comes down and it jams the butt into the
  // ground to hold itself up; it slides down the pole onto one knee (a puff of ash), sags a little further, and bows its
  // head. A lit blade gutters out after it is down, with a few last embers.
  if (ART.ashwalker && typeof awP === 'function') {
    Object.assign(ART.ashwalker.poses, {
      awIn0: awP({ go: 1, run: 1, lean: 3 }),
      awIn1: awP({ lean: -1, drop: 2, ff: 9, fb: -7 }),
      awIn2: awP({ rHx: 9, rHy: -21, pa: -87, lean: 2, drop: 2, tip: 4, ff: 9, fb: -7 }),
      awIn3: awP({ rHx: 9, rHy: -22, pa: -88, lHx: 6, lHy: -45, lean: -1, drop: 1, tip: -10, ff: 9, fb: -7 }),
      awFl0: awP({ rHx: 3, rHy: -35, pa: -106, lHx: -7, lHy: -26, lean: -9, tip: 18, drop: 1, hatk: 1.5, ff: 5, fb: -11 }),
      awFl0b: awP({ rHx: 5, rHy: -31, pa: -100, lHx: -4, lHy: -22, lean: -4, tip: 12, drop: 3, hatk: 1.1, ff: 6, fb: -11 }),
      awFl1: awP({ rHx: 11, rHy: -24, pa: -89, lHx: 11, lHy: -18, lean: 5, tip: 10, drop: 4, ff: 9, fb: -9 }),
      awFl2: awP({ rHx: 10, rHy: -30, pa: -88, lHx: 10, lHy: -24, lean: 6, tip: 16, drop: 11, ff: 9, fb: -10 }),
      awFl3: awP({ rHx: 10, rHy: -30, pa: -88, lHx: 10, lHy: -24, lean: 6, tip: 13, drop: 9, ff: 9, fb: -10 }),
      awFl4: awP({ rHx: 10, rHy: -30, pa: -88, lHx: 10, lHy: -24, lean: 7, tip: 26, drop: 10, ff: 9, fb: -10 }),
    });
    // (the far hand is put on the pole by where it is, not by l2: l2 -99 means a free hand, and a blend from it slides
    // the grip far down the pole for a moment, drawing the pole through the floor)
    const WALK = 1.5;
    const ash = (v, t, n, dir, seed) => Fx.kind('awAsh', { x: v.x + 4, y: v.u.y, dir, n, speed: 40, up: 0.6, w: 6, t0: t, life: 0.6, seed });
    const AW_ARRIVE = {
      len: 2.65,
      keys: [[0, 'awIn0', 0], [WALK - 0.2, 'awIn0', 0], [WALK + 0.1, 'awIn1', 0.3, 'out'], [1.85, 'awIn2', 0.3, 'in'], [2.2, 'awIn3', 0.35], [2.65, 'idle', 0.45]],
      at(v, s) { return { dx: walkIn(v, s, 120, WALK, 0.35), alpha: LIFE.sm(s, 0, 0.6) }; },
      cues: [[WALK, (V, v, t) => Fx.dust({ x: v.x - 6, y: v.u.y, dir: -1, n: 3, t0: t })],
        [1.85, (V, v, t) => { Sfx.play('awPlant'); ash(v, t, 9, -1, 81); ash(v, t, 7, 1, 82); if (v.p && v.p.lit > 0.5) Fx.sparks({ x: v.x - 2, y: v.u.y - 66, dx: 0, dy: -1, n: 6, speed: 30, life: 0.6, t0: t, tones: ['#ffd070', '#f47a1c', '#b83208'] }); }],
        [2.3, () => Sfx.play('awSwish', 0, { lit: 0 })]],
    };
    const AW_FALL = {
      len: 2.2, lie: 0.6,
      keys: [[0, 'awFl0', 0.1, 'out'], [0.3, 'awFl0b', 0.2], [0.62, 'awFl1', 0.32], [0.95, 'awFl2', 0.33, 'in'], [1.12, 'awFl3', 0.17, 'out'], [1.55, 'awFl4', 0.43], [2.2, 'awFl4', 0]],
      cues: [[0.03, (V, v, t) => Fx.dust({ x: v.x + 8, y: v.u.y, dir: 1, n: 3, t0: t })],
        [0.62, (V, v, t) => { Sfx.play('awPlant'); ash(v, t, 6, -1, 83); }],
        [0.95, (V, v, t) => { Sfx.play('thud', 0, { soft: 1 }); LIFE.shake(V, t, 1.2, 0.14); ash(v, t, 10, 1, 84); ash(v, t, 8, -1, 85); }],
        [1.3, (V, v, t) => { if (v.awOut62 != null) { Sfx.play('awQuench'); Fx.sparks({ x: v.x - 2, y: v.u.y - 64, dx: 0, dy: -1, n: 8, speed: 26, life: 0.9, t0: t, tones: ['#ffd070', '#f47a1c', '#b83208', '#4a1004'] }); } }]],
    };
    for (const k of ['ashwalker', 'ashwalkerLit']) {
      if (!KITS[k]) continue;
      if (!ARRIVE[k]) ARRIVE[k] = AW_ARRIVE;
      if (!FALL[k]) FALL[k] = AW_FALL;
    }
    // a lit blade goes out once it is down (over half a second, from 1.3 s into the fall)
    const st0 = ART.ashwalker.state;
    ART.ashwalker.state = function (v, p, t, a) {
      st0.call(this, v, p, t, a);
      if (!v.u.down || v.fallT == null || FALL[v.u.kind] !== AW_FALL) { v.awOut62 = null; return; }
      // (timed from when the fall is first shown, as its poses are: felled mid-move, the move plays out first)
      if (!(p.lit > 0) || v.fallFromT !== v.fallT || v.fallShownT == null) return;
      v.awOut62 = 1;
      const fs = t - Math.max(v.fallT, v.fallShownT);
      p.lit *= 1 - clamp((fs - 1.3) / 0.5, 0, 1);
    };
  }

  // ================================================================ the Rod Bearer (a person: the lightning catcher)
  // On: it walks in out of the rain with the fork rod in hand like a staff, the crown of rods on its back swaying with
  // each step; stops, and knocks the rod's foot down on the ground; licks a finger and holds it up into the wind with its
  // head tipped back; the crown's wire hums and the fork crackles; it lowers the hand and stands.
  // Down: a jolt goes through it and the charge in the crown spits out in sparks; it jams the fork down to hold itself up,
  // drops onto one knee, sags, and its head goes down. The last of the charge runs down the rod into the ground.
  if (ART.rodbearer && typeof rbP === 'function' && !ARRIVE.rodbearer && !FALL.rodbearer) {
    Object.assign(ART.rodbearer.poses, {
      rbIn0: rbP({ lean: 3, rHy: -38 }),
      rbIn1: rbP({ lean: -2, drop: 2, ff: 8, fb: -8 }),
      rbIn2: rbP({ lHx: 6, lHy: -50, tip: -6, ff: 8, fb: -8 }),
      rbIn3: rbP({ lHx: 12, lHy: -72, tip: -12, lean: -2, ff: 8, fb: -8, call: 0.15 }),
      rbFl0: rbP({ rHx: 8, rHy: -40, ra: -78, lHx: -11, lHy: -30, lean: -6, tip: -12, drop: 2, ff: 6, fb: -10, call: 0.7 }),
      rbFl1: rbP({ rHx: 14, rHy: -25, ra: -92, rb: 19, rt: 30, lHx: 12, lHy: -27, lean: 6, tip: 10, drop: 5, ff: 10, fb: -9 }),
      rbFl2: rbP({ rHx: 14, rHy: -22, ra: -92, rb: 10, rt: 34, lHx: 12, lHy: -20, lean: 8, tip: 16, drop: 12, ff: 11, fb: -11 }),
      rbFl3: rbP({ rHx: 14, rHy: -22, ra: -92, rb: 10, rt: 34, lHx: 12, lHy: -21, lean: 8, tip: 13, drop: 10, ff: 11, fb: -11 }),
      rbFl4: rbP({ rHx: 14, rHy: -22, ra: -92, rb: 10, rt: 34, lHx: 8, lHy: -12, lean: 9, tip: 26, drop: 11, ff: 11, fb: -11 }),
    });
    const WALK = 1.5, STRIDE = 20;
    // its feet on the way in, from how far it has come (so a planted foot stays put), as the Ashwalker's walk does
    const feet = (p, d, w) => {
      const ph = d / STRIDE * Math.PI, sn = Math.sin(ph), cs = Math.cos(ph);
      p.ff = lerp(p.ff, 3 + 9 * sn, w); p.fb = lerp(p.fb, -3 - 9 * sn, w);
      p.ffy += w * Math.max(0, cs) * 3; p.fby += w * Math.max(0, -cs) * 3; p.drop += w * (1 - Math.abs(cs)) * 1.2;
      p.rHy -= w * 2 * Math.max(0, -sn);          // (the rod's foot lifts off the ground between its own steps)
    };
    ARRIVE.rodbearer = {
      len: 2.9,
      keys: [[0, 'rbIn0', 0], [WALK - 0.2, 'rbIn0', 0], [WALK + 0.1, 'rbIn1', 0.3, 'out'], [1.85, 'rbIn2', 0.3], [2.15, 'rbIn3', 0.3], [2.45, 'rbIn3', 0], [2.9, 'idle', 0.45]],
      at(v, s, p) {
        const D = walkIn(v, 0, 130, WALK, 0.35), d = walkIn(v, s, 130, WALK, 0.35), w = 1 - LIFE.sm(s, WALK - 0.3, 0.4);
        if (w > 0) feet(p, D - d, w);
        // footfalls (sound and dust) as each foot comes down: when the walk's phase passes a half turn
        const n = Math.floor((D - d) / STRIDE + 0.5);
        if (w > 0.4 && v.rb62S != null && s > v.rb62S && n !== v.rb62N && s > 0.1) { const t = fightT(v, s); Sfx.play('rbStep'); Fx.dust({ x: v.x + 6, y: v.u.y, dir: 1, n: 3, t0: t }); }
        v.rb62S = s; v.rb62N = n;
        return { dx: d, alpha: LIFE.sm(s, 0, 0.6) };
      },
      cues: [[WALK + 0.05, (V, v, t) => { Sfx.play('rbStick'); Fx.dust({ x: v.x - 10, y: v.u.y, dir: -1, n: 4, t0: t }); }],
        [2.3, (V, v, t) => { Sfx.play('rbCrackle'); Sfx.play('rbHum', 0.05); const dir = V.dirOf(v.u); Fx.sparks({ x: v.x + dir * 11, y: v.u.y - 68, dx: 0, dy: -1, n: 6, speed: 40, life: 0.35, t0: t, tones: ['#ffffff', '#c8e4ff', '#7ab4f0'] }); light(V, { x: v.x + dir * 11, y: v.u.y - 66, r: 34, col: [200, 225, 255], a: 0.3, t0: t, life: 0.3 }); }]],
    };
    FALL.rodbearer = {
      len: 2.3, lie: 0.6,
      keys: [[0, 'rbFl0', 0.1, 'out'], [0.25, 'rbFl0', 0], [0.6, 'rbFl1', 0.35], [0.92, 'rbFl2', 0.32, 'in'], [1.08, 'rbFl3', 0.16, 'out'], [1.6, 'rbFl4', 0.52], [2.3, 'rbFl4', 0]],
      at(v, s, p) { if (s < 0.5) p.call *= 0.5 + 0.5 * Math.sin(s * 51); },
      cues: [[0.02, (V, v, t) => { Sfx.play('rbCrackle'); const dir = V.dirOf(v.u); Fx.sparks({ x: v.x - dir * 10, y: v.u.y - 66, dx: -dir * 0.4, dy: -1, n: 10, speed: 70, life: 0.45, t0: t, tones: ['#ffffff', '#c8e4ff', '#7ab4f0'] }); light(V, { x: v.x, y: v.u.y - 50, r: 60, col: [200, 225, 255], a: 0.35, t0: t, life: 0.25 }); }],
        [0.6, (V, v, t) => Sfx.play('rbStep')],
        [0.92, (V, v, t) => { Sfx.play('thud', 0, { soft: 1 }); LIFE.shake(V, t, 1.2, 0.14); Fx.dust({ x: v.x - 6, y: v.u.y, dir: -1, n: 5, t0: t }); Fx.dust({ x: v.x + 8, y: v.u.y, dir: 1, n: 4, t0: t }); }],
        [1.7, (V, v, t) => { Sfx.play('rbFell'); const dir = V.dirOf(v.u); Fx.sparks({ x: v.x + dir * 14, y: v.u.y - 2, dx: 0, dy: -1, n: 5, speed: 24, life: 0.4, t0: t, tones: ['#ffffff', '#a8c8ff', '#4a6a88'] }); }]],
    };
  }

  // ================================================================ the Ember Smith's filming fights
  // smithWhite and smithHalf are the Smith himself, started with his iron already white or already past half (for
  // filming, never met in a run): they come on and fall as he does.
  if (KITS.smith) for (const k of ['smithWhite', 'smithHalf']) {
    if (!KITS[k]) continue;
    if (!ARRIVE[k] && ARRIVE.smith) ARRIVE[k] = ARRIVE.smith;
    if (!FALL[k] && FALL.smith) FALL[k] = FALL.smith;
  }
})();
