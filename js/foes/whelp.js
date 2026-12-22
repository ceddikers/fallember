'use strict';
// Ember Whelp (area 2 act 3): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// The design: a young dragon of the dragon's brood, fed on embers. Not the Duskwing (js/wyvern.js), whose standard
// for a winged body it keeps (real, big, uneven wingbeats; strikes that land with the body), but its own animal:
//  - young and stocky: a barrel of a body on four short thick legs, a short thick neck, and a head too big for it,
//    round in the skull and blunt in the snout, with two stubby horns swept back and a frill of nubs at the cheek;
//  - wings too small for it yet (three fingers, a short span), folded on its back when it stands; when it flies
//    it heaves itself up on big clumsy beats;
//  - a dark hide of plates, charcoal going umber, with a row of blunt spines from the brow down the back to a
//    short heavy tail that ends in a spade;
//  - its one accent: the embers it is fed on glow through the gaps between its plates, a network of seams that
//    breathe with it, flare when it is angry and burn white when it means to hit hard; its eyes and its throat
//    are the same fire.
// Its own skeleton (build units from the feet, x forward, y down; drawn mirrored, facing left, EW_S times its
// build size):
//  - the body pitches about the hips (lean: nose down +); bx carries it over planted feet; rise lifts it off the
//    floor (in the air its legs reach and push); rear stands it up on its hind legs, the forepaws then raking on an
//    arc about the shoulders (clawN, clawF: -1 cocked high, 1 raked through);
//  - the forelegs and hind legs are solved by two-bone reach; the stride follows the distance covered (gait);
//  - a short neck, the head at its own angle to the world (head: nose up +), turning on its own (hyaw);
//  - the wings: an arm and a forearm from the top of the back, three fingers fanned from the wrist; wing sets the
//    arm (degrees from the back toward up), flap beats it (wingBeat: a fast downstroke, a slow folded upstroke),
//    fold lays it along the back, spread opens the hand;
//  - the tail: eight links that swing after the body (ewFollow) and lie on the floor, never through it.
// Pose channels: adv bx crouch lean rise reach push rear clawN clawF neck head hyaw jaw tail tailC gait gal run yaw
//   wing flap fold spread beat heat (0..1.2 the embers' glow) throat (0..1 its chest and throat filling) breath q tilt
//   bph  wingbeats added to its clock's (rising through a pose: it beats faster, hanging over him before Ember Fall)

const EW_S = 1.4, EW_BEAT = 1.5;          // drawn this many times its build size; wingbeats a second
const EW_KIT = {
  tilt: 0.5,
  pal: {
    hide: [['#050404', '#0e0a09', '#1a1310', '#291d17', '#3c2a20', '#54392a', '#74503a'], 'body', 3],
    belly: [['#0e0a08', '#1e1510', '#33241a', '#4a3624', '#664c32', '#866842'], 'body', 3],
    horn: [['#070504', '#14100c', '#241d16', '#3a3024', '#564a38', '#7c6e56'], 'bone', 6],
    claw: [['#030202', '#0a0807', '#16120f', '#26201b', '#3c342c'], 'iron'],
    veil: [['#0a0403', '#1c0906', '#30110a', '#48190d', '#652412', '#863419'], 'veil', 1],
    maw: [['#5a1408', '#a8381a', '#e8682a', '#ffa850', '#ffd890'], 'fire', 9],
  },
  light: { eye: '#ffc24a', glow: '#ff7420' },
};
const EW_EMBER = ['#3a0c06', '#7a1e0c', '#c8401a', '#ff7a2a', '#ffc060', '#fff0c0'].map(PK);
const EW_PLATE = ['#0a0605', '#1c120e', '#302018', '#462e21', '#624130', '#82583e', '#a07050'].map(PK);
const EW_TOOTH = PK('#e8d8c0');

const EW_BASE = { adv: 0, bx: 0, crouch: 0, lean: 0, rise: 0, reach: 0, push: 0, rear: 0, clawN: 0, clawF: 0, neck: 0, head: 0, hyaw: 0, jaw: 0,
  tail: 0, tailC: 0, gait: 0, gal: 0, run: 0, yaw: 0, wing: 40, flap: 0, fold: 1, spread: 0, beat: 0, heat: 0.3, throat: 0, breath: 0, q: 0, tilt: 0, bph: 0 };
const ewP = o => Object.assign({}, EW_BASE, o);
const EW_POSES = {
  // standing turned toward the camera, like the game's other monsters; side-on to the hero when it attacks
  idle: ewP({ yaw: 24 }),
  home: ewP({ yaw: 24 }),
  // ---- crossing the floor: a heavy, bounding trot, wings lifted a little off its back for balance
  ewSet: ewP({ crouch: 2.5, lean: 5, bx: -3, neck: -8, head: -4, jaw: 0.25, tail: 10, heat: 0.5, fold: 0.75, wing: 55, yaw: 8 }),
  ewRun1: ewP({ adv: 0.34, run: 1, gal: 1, lean: 4, neck: -6, head: 0, jaw: 0.3, tail: 16, fold: 0.55, wing: 75, heat: 0.5 }),
  ewRun2: ewP({ adv: 0.72, run: 1, gal: 1, lean: 6, neck: -8, head: -2, jaw: 0.4, tail: 20, fold: 0.5, wing: 70, heat: 0.55 }),
  ewTurn: ewP({ adv: 0.85, yaw: 180, run: 1, crouch: 1, tail: 14, fold: 0.9, wing: 50, heat: 0.4 }),
  ewTrotHome: ewP({ adv: 0.15, yaw: 180, run: 1, lean: 3, neck: -4, tail: 18, fold: 1, heat: 0.35 }),
  // ---- Ember Bite: the wings come down hard in one half beat and throw it into a hop; in the air they recover
  // and it stretches out, jaws wide; it lands jaws first on him, its weight on its forequarters, and wrenches its
  // head up and back with what it caught; a shake of the head
  ewHop: ewP({ adv: 0.6, rise: 4, reach: 0.6, push: 0.9, lean: -6, neck: 0, head: 6, jaw: 0.5, tail: 24, fold: 0, wing: -12, spread: 0.7, heat: 0.6 }),
  ewAir: ewP({ adv: 0.86, rise: 6, reach: 1, push: 1, lean: 6, neck: -8, head: 0, jaw: 1, tail: 28, fold: 0.1, wing: 70, spread: 0.4, heat: 0.7 }),
  ewLunge: ewP({ adv: 0.96, rise: 2.5, reach: 0.8, push: 0.6, lean: 8, neck: -10, head: 0, jaw: 1.1, tail: 26, fold: 0.2, wing: 95, spread: 0.5, heat: 0.85 }),
  ewBite: ewP({ adv: 1, bx: 6, rise: 0.3, reach: 0.2, lean: 8, crouch: 1, neck: -14, head: -4, jaw: 0.05, tail: 30, fold: 0.3, wing: 85, spread: 0.4, heat: 0.95 }),
  ewBiteF: ewP({ adv: 0.98, bx: -1, lean: -5, crouch: 3, neck: 10, head: 22, hyaw: -16, jaw: 0.35, tail: 14, fold: 0.5, wing: 60, heat: 0.6 }),
  ewShake: ewP({ adv: 0.95, crouch: 1, neck: 2, head: 6, hyaw: 22, jaw: 0.2, tail: 6, fold: 0.9, heat: 0.45 }),
  // ---- Scramble: reared on its hind legs, wings half open for balance; each rake pitches the whole body down into
  // it, the paw last; a beat of the wings heaves it higher, both paws cocked over its head; both rake down; and the
  // last carries all its weight down onto him
  ewRear: ewP({ adv: 1, rear: 0.75, lean: -26, crouch: 2, bx: -2, clawN: -0.6, clawF: -0.4, neck: 6, head: 8, jaw: 0.6, tail: -8, fold: 0.2, wing: 80, spread: 0.6, heat: 0.6 }),
  ewCockN: ewP({ adv: 1, rear: 1, lean: -38, crouch: 1, bx: -3, clawN: -1, clawF: -0.3, neck: 10, head: 12, jaw: 0.8, hyaw: 10, tail: -12, fold: 0, wing: 95, spread: 0.8, heat: 0.7 }),
  ewRakeNA: ewP({ adv: 1, rear: 1, lean: -26, crouch: 1, bx: 1, clawN: 0.1, clawF: -0.4, neck: 2, head: 2, jaw: 0.6, hyaw: 2, tail: -8, fold: 0, wing: 70, spread: 0.7, heat: 0.75 }),
  ewRakeN: ewP({ adv: 1, rear: 1, lean: -16, crouch: 2, bx: 4, clawN: 0.3, clawF: -0.6, neck: -6, head: -6, jaw: 0.3, hyaw: -8, tail: -4, fold: 0, wing: 50, spread: 0.7, heat: 0.8 }),
  ewRakeNF: ewP({ adv: 1, rear: 1, lean: -20, crouch: 2, bx: 2, clawN: 1.1, clawF: -0.8, neck: -2, head: 0, jaw: 0.4, hyaw: -10, tail: -6, fold: 0, wing: 70, spread: 0.7, heat: 0.75 }),
  ewCockF: ewP({ adv: 1, rear: 1, lean: -28, crouch: 1, bx: 0, clawN: 0.5, clawF: -1, neck: 6, head: 8, jaw: 0.7, hyaw: -12, tail: -10, fold: 0, wing: 92, spread: 0.8, heat: 0.75 }),
  ewRakeFA: ewP({ adv: 1, rear: 1, lean: -22, crouch: 1, bx: 2, clawN: 0.6, clawF: 0.1, neck: 2, head: 2, jaw: 0.6, hyaw: -4, tail: -8, fold: 0, wing: 72, spread: 0.7, heat: 0.8 }),
  ewRakeF: ewP({ adv: 1, rear: 1, lean: -14, crouch: 2, bx: 5, clawN: 0.2, clawF: 0.3, neck: -8, head: -6, jaw: 0.3, hyaw: 8, tail: -4, fold: 0, wing: 50, spread: 0.7, heat: 0.85 }),
  ewRakeFF: ewP({ adv: 1, rear: 1, lean: -20, crouch: 2, bx: 3, clawN: 0.1, clawF: 1.1, neck: -2, head: 2, jaw: 0.4, hyaw: 10, tail: -6, fold: 0, wing: 72, spread: 0.7, heat: 0.8 }),
  ewHeave: ewP({ adv: 1, rear: 1, lean: -42, crouch: -1, bx: -2, rise: 2.5, clawN: -0.6, clawF: -0.6, neck: 12, head: 16, jaw: 1, tail: -16, fold: 0, wing: -8, spread: 1, heat: 0.9 }),
  ewHigh: ewP({ adv: 1, rear: 1, lean: -48, crouch: -1, bx: -3, rise: 3, clawN: -1, clawF: -0.95, neck: 14, head: 18, jaw: 1, tail: -18, fold: 0, wing: 108, spread: 1, heat: 1 }),
  ewCockB: ewP({ adv: 1, rear: 1, lean: -44, crouch: -1, bx: -2, rise: 2.6, clawN: -1.1, clawF: -1.1, neck: 12, head: 16, jaw: 1.05, tail: -16, fold: 0, wing: 100, spread: 1, heat: 1 }),
  ewRakeBA: ewP({ adv: 1, rear: 1, lean: -26, rise: 1.2, bx: 2, clawN: 0, clawF: -0.1, neck: 4, head: 4, jaw: 0.8, tail: -8, fold: 0, wing: 60, spread: 0.9, heat: 1 }),
  ewRakeB: ewP({ adv: 1, rear: 1, lean: -12, rise: 0.4, crouch: 1, bx: 6, clawN: 0.3, clawF: 0.3, neck: -10, head: -8, jaw: 0.3, tail: -2, fold: 0, wing: 20, spread: 0.8, heat: 0.95 }),
  ewRakeBF: ewP({ adv: 1, rear: 1, lean: -22, rise: 1, crouch: 1, bx: 3, clawN: 0.1, clawF: 0, neck: 2, head: 6, jaw: 0.6, tail: -8, fold: 0, wing: 72, spread: 0.9, heat: 0.95 }),
  ewCock4: ewP({ adv: 1, rear: 1, lean: -34, rise: 1.8, bx: 0, clawN: -0.9, clawF: -0.7, neck: 10, head: 14, jaw: 1, tail: -14, fold: 0, wing: 100, spread: 1, heat: 1.05 }),
  ewRake4A: ewP({ adv: 1, rear: 1, lean: -18, rise: 1, bx: 4, clawN: -0.7, clawF: -0.6, neck: 0, head: 0, jaw: 0.8, tail: -4, fold: 0, wing: 60, spread: 1, heat: 1.05 }),
  ewRake4: ewP({ adv: 1, rear: 0.85, lean: 4, rise: 0, crouch: 3, bx: 6, clawN: -0.3, clawF: -0.3, neck: -16, head: -10, jaw: 0.6, tail: 10, fold: 0, wing: 0, spread: 0.8, heat: 1.1 }),
  ewRake4F: ewP({ adv: 1, rear: 0.3, lean: 8, crouch: 5, bx: 6, clawN: 0.9, clawF: 0.9, neck: -10, head: -2, jaw: 0.4, tail: 12, fold: 0.3, wing: 40, spread: 0.4, heat: 0.75 }),
  ewDropDown: ewP({ adv: 0.97, rear: 0, lean: 2, crouch: 2, bx: 0, neck: -2, head: 4, jaw: 0.2, tail: 8, fold: 0.8, wing: 50, heat: 0.5 }),
  // ---- Ember Breath: rearing back, chest swelling, the seams in its hide flaring; the head comes down and forward
  // and the fire pours out of it; it rocks into each pulse; the last after one more heave, the hardest
  ewBrSet: ewP({ yaw: 10, crouch: 1, lean: 2, neck: -4, head: -2, jaw: 0.2, heat: 0.5, fold: 0.7, wing: 50, tail: 6 }),
  ewBrDraw: ewP({ yaw: 8, crouch: -1, lean: -14, bx: -3, neck: 16, head: 20, jaw: 0.3, throat: 0.5, heat: 0.7, fold: 0.2, wing: 85, spread: 0.6, tail: -4 }),
  ewBrDraw2: ewP({ yaw: 7, crouch: -1, lean: -18, bx: -4, neck: 20, head: 26, jaw: 0.4, throat: 0.8, heat: 0.85, fold: 0.1, wing: 95, spread: 0.8, tail: -6 }),
  ewBrHigh: ewP({ yaw: 6, crouch: -2, lean: -22, bx: -5, neck: 24, head: 30, jaw: 0.5, throat: 1, heat: 1, fold: 0, wing: 105, spread: 1, tail: -8 }),
  ewBrPour: ewP({ yaw: 6, crouch: 0, lean: -2, bx: 0, neck: -2, head: -4, jaw: 1, throat: 0.75, heat: 1, fold: 0, wing: 62, spread: 0.9, tail: 2 }),
  ewBr1: ewP({ yaw: 6, crouch: 2, lean: 6, bx: 3, neck: -10, head: -12, jaw: 1.1, throat: 0.5, heat: 1, fold: 0, wing: 45, spread: 0.8, tail: 8 }),
  ewBr1F: ewP({ yaw: 6, crouch: 1, lean: 3, bx: 2, neck: -6, head: -8, jaw: 1, throat: 0.55, heat: 1, fold: 0, wing: 56, spread: 0.8, tail: 6 }),
  ewBrPour2: ewP({ yaw: 6, crouch: 1, lean: 0, bx: 1, neck: -4, head: -4, jaw: 1, throat: 0.6, heat: 1, fold: 0, wing: 64, spread: 0.8, tail: 4 }),
  ewBr2: ewP({ yaw: 6, crouch: 2, lean: 8, bx: 4, neck: -12, head: -14, jaw: 1.1, throat: 0.4, heat: 1, fold: 0, wing: 40, spread: 0.8, tail: 10 }),
  ewBr2F: ewP({ yaw: 6, crouch: 1, lean: 2, bx: 1, neck: -4, head: -2, jaw: 0.9, throat: 0.5, heat: 1, fold: 0, wing: 70, spread: 0.8, tail: 4 }),
  ewBrHeave: ewP({ yaw: 6, crouch: -1, lean: -10, bx: -2, neck: 10, head: 12, jaw: 0.8, throat: 0.9, heat: 1.05, fold: 0, wing: 100, spread: 1, tail: -4 }),
  ewBrPour3: ewP({ yaw: 6, crouch: 0, lean: -2, bx: 1, neck: -2, head: -4, jaw: 1.1, throat: 0.8, heat: 1.1, fold: 0, wing: 72, spread: 1, tail: 2 }),
  ewBr3: ewP({ yaw: 6, crouch: 3, lean: 12, bx: 6, neck: -16, head: -16, jaw: 1.2, throat: 0.4, heat: 1.1, fold: 0, wing: 28, spread: 1, tail: 14 }),
  ewBr3F: ewP({ yaw: 6, crouch: 2, lean: 6, bx: 3, neck: -10, head: -10, jaw: 0.8, throat: 0.2, heat: 0.75, fold: 0.1, wing: 50, spread: 0.6, tail: 10 }),
  ewBrDone: ewP({ yaw: 12, crouch: 1, lean: 0, neck: -2, head: 4, hyaw: 14, jaw: 0.3, heat: 0.45, fold: 0.7, wing: 50, tail: 6 }),
  // ---- Ember Fall: down on its haunches, wings up; it springs on a downstroke, heaves itself up on big uneven
  // beats and climbs over him; hangs beating hard, heating white; folds its wings and drops; lands on him with its
  // wings thrown open; presses down, and the fire under it bursts out as it rears and roars
  ewCrouch: ewP({ yaw: 8, crouch: 5, lean: 6, bx: -4, neck: -10, head: -2, jaw: 0.3, fold: 0.2, wing: 100, spread: 0.8, heat: 0.6, tail: -6 }),
  ewSpring: ewP({ adv: 0.08, rise: 5, crouch: 0, lean: -12, bx: 2, reach: 0.4, push: 1, neck: 4, head: 8, jaw: 0.6, fold: 0, wing: -16, spread: 1, heat: 0.6, tail: 20 }),
  ewClimb: ewP({ adv: 0.6, rise: 26, lean: -16, reach: 0.2, push: 0.4, neck: 6, head: 6, jaw: 0.4, fold: 0, flap: 1.2, wing: 45, spread: 0.3, heat: 0.7, tail: -10 }),
  ewOver: ewP({ adv: 0.97, rise: 36, lean: -8, neck: 0, head: -10, jaw: 0.5, fold: 0, flap: 1.2, wing: 45, spread: 0.3, heat: 0.8, tail: -6 }),
  ewHang: ewP({ adv: 1, bx: 12, rise: 38, lean: -10, neck: -6, head: -16, jaw: 0.8, fold: 0, flap: 1.1, wing: 50, spread: 0.4, heat: 0.95, throat: 0.4, tail: -10 }),
  ewHot: ewP({ adv: 1, bx: 14, rise: 41, lean: -18, neck: 4, head: -4, jaw: 1, fold: 0, flap: 1.3, wing: 50, spread: 1, heat: 1.2, throat: 0.8, tail: -20, bph: 1.5 }),
  ewFold: ewP({ adv: 1, bx: 13, rise: 30, lean: 14, neck: -16, head: -20, jaw: 1, flap: 0.3, fold: 0.6, wing: 46, heat: 1.2, reach: 0.7, push: 0.4, tail: 16, bph: 1.75 }),
  ewDrop: ewP({ adv: 1, bx: 10, rise: 10, lean: 22, neck: -18, head: -20, jaw: 1, flap: 0, fold: 0.85, wing: 40, reach: 1, push: 0.6, heat: 1.15, tail: 30, bph: 1.8 }),
  ewSlam: ewP({ adv: 1, rise: 0, crouch: 5, lean: 14, bx: 6, neck: -20, head: -18, jaw: 0.6, flap: 0, fold: 0, wing: 100, spread: 1, reach: 0.2, heat: 1.2, tail: 34 }),
  ewSlamF: ewP({ adv: 1, crouch: 7, lean: 10, bx: 5, neck: -14, head: -10, jaw: 0.4, fold: 0.1, wing: 60, spread: 0.7, heat: 1, tail: 20 }),
  ewPress: ewP({ adv: 1, crouch: 8, lean: 12, bx: 5, neck: -20, head: -20, jaw: 0.3, fold: 0.2, wing: 55, spread: 0.6, heat: 1.2, throat: 0.6, tail: 16 }),
  ewBurst: ewP({ adv: 1, crouch: 3, lean: -6, bx: 2, neck: 10, head: 20, jaw: 1.1, fold: 0, wing: 105, spread: 1, heat: 1.2, throat: 0.2, tail: 30 }),
  ewBurstF: ewP({ adv: 1, crouch: 2, lean: -4, bx: 1, neck: 8, head: 14, jaw: 0.8, fold: 0.1, wing: 90, spread: 0.8, heat: 0.8, tail: 24 }),
  ewHopOff: ewP({ adv: 0.88, rise: 4, lean: -8, neck: 4, head: 6, jaw: 0.3, fold: 0.2, wing: -10, spread: 0.6, push: 0.6, reach: 0.4, heat: 0.6, run: 1, tail: 16 }),
  // beaten: down on its belly, legs folded under it, head on the floor, the wings sprawled, its embers gone dull
  down: ewP({ crouch: 9, lean: 4, neck: -30, head: -22, jaw: 0.3, tail: -10, fold: 0.4, wing: -20, spread: 0.5, heat: 0.04, yaw: 20, hyaw: 10 }),
};

// Two-bone reach: from a to b with bones L1 and L2; s = 1 bends the joint forward (+x), -1 back.
function ewIK(a, b, L1, L2, s) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(0.5, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05)), ang = Math.atan2(dy, dx);
  const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), k = ang - s * A;
  return { x: a.x + Math.cos(k) * L1, y: a.y + Math.sin(k) * L1 };
}

// What follows the body, kept in the sprite's memory (p.beat is the clock): the tail swings after it on a spring,
// pulled by pitching, rising and being carried along.
function ewFollow(p, mem) {
  if (!mem) return { tail: 0 };
  let f = mem.ewf;
  const dt = f ? p.beat - f.t : -1;
  if (!f || dt < 0 || dt > 0.25) { mem.ewf = { t: p.beat, lean: p.lean, rise: p.rise, bx: p.bx, ta: 0, tv: 0 }; return { tail: 0 }; }
  if (dt > 0) {
    const vl = (p.lean - f.lean) / dt, vr = (p.rise - f.rise) / dt, vx = (p.bx - f.bx) / dt;
    const g = clamp(-vl * 0.005 - vr * 0.012 + vx * 0.008 + (p.drag || 0) * 0.012, -0.7, 0.7), n = Math.ceil(dt * 60), h = dt / n;
    for (let i = 0; i < n; i++) { f.tv += ((g - f.ta) * 55 - f.tv * 7) * h; f.ta += f.tv * h; }
    f.t = p.beat; f.lean = p.lean; f.rise = p.rise; f.bx = p.bx;
  }
  return { tail: f.ta };
}

// Where its parts are for a pose, in build units. mem: the sprite's memory (for the follow-through); without it, none.
function ewRig(p, mem) {
  const S = EW_S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const run = p.run || 0, gl = p.gal || 0, ph = (p.gait || 0) * Math.PI * (1 - 0.4 * gl), rise = p.rise || 0, air = clamp(rise / 4, 0, 1);
  const fold = clamp(p.fold || 0, 0, 1), amt = clamp(p.flap || 0, 0, 1.5) * (1 - fold), wph = (p.beat || 0) * EW_BEAT + (p.bph || 0), bt = wingBeat(wph);
  // (in the air each downstroke heaves it up and it sinks through the upstroke; on the floor its trot bobs it)
  const lift = rise + Math.abs(Math.sin(ph * (1 + gl))) * (0.7 + 1.2 * gl) * run * (1 - air) + bt.bob * 1.8 * amt * air;
  const lean = (p.lean || 0) + Math.sin(ph * 2 * (1 + gl) + 0.6) * 3 * gl * run * (1 - air) - bt.bob * 3 * amt * air, rot = lean * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const piv = { x: -9, y: -15 }, cr = p.crouch || 0, bx = p.bx || 0;
  // a point of the body, pitched about the hips; a direction in the body's frame
  const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y; return { x: bx + piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c + cr - lift }; };
  const V = (x, y) => ({ x: x * c - y * s, y: x * s + y * c });
  const add = (o, v, L) => ({ x: o.x + v.x * L, y: o.y + v.y * L });
  // the neck: short and thick, from the withers; the head at its own angle to the world (nose up +)
  const N0 = B(11.5, -21.5), na = (58 + (p.neck || 0) - lean) * D2R, N1 = { x: N0.x + Math.cos(na) * 7, y: N0.y - Math.sin(na) * 7 };
  const hw = ((p.head || 0) - 8 - lean * 0.5) * D2R, hc = Math.cos(hw), hs = Math.sin(hw);
  const H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  // the feet: diagonal pairs at a trot, the pairs together at a bound; in the air they leave the floor, the forefeet
  // reaching ahead (reach) and the hind feet pushed back (push)
  const A = 2.8 + 4 * gl, Hh = 1.8 + 3 * gl, mv = run ? 1 : 0;
  const step = (o, base) => ({ x: base + A * Math.sin(ph * (1 + gl) + o) * mv, y: -Math.max(0, Math.cos(ph * (1 + gl) + o)) * Hh * mv });
  const g = { hind: step(0, -9), hindF: step(Math.PI * (1 - gl) + 0.5 * gl, -7), front: step(Math.PI, 11), frontF: step(Math.PI * gl + 0.5 * gl, 13) };
  const rc = p.reach || 0, pu = p.push || 0;
  const airF = { front: B(15 + 5 * rc, -8 + 2 * rc), frontF: B(16 + 5 * rc, -9 + 2 * rc), hind: B(-11 - 6 * pu, -8 + 2 * pu), hindF: B(-9 - 6 * pu, -9 + 2 * pu) };
  const feet = {};
  for (const k in g) feet[k] = { x: lerp(g[k].x, airF[k].x, air), y: lerp(g[k].y, airF[k].y, air) };
  // reared: the forepaws rake on an arc about the shoulders (-1 cocked up over its head, 1 raked down through)
  const up = clamp(p.rear || 0, 0, 1);
  const fore = (foot, sx, cv) => {
    const sh = B(10 + sx, -14), sc = B(7 + sx, -20);
    let wr = { x: foot.x - 0.6, y: foot.y - 2.8 }, toe = { x: foot.x + 1.8, y: foot.y - 0.6 };
    if (up > 0) {
      const f = (15 + 70 * cv) * D2R, d = V(Math.cos(f), Math.sin(f)), paw = add(sh, d, 12.5);
      wr = { x: lerp(wr.x, paw.x - d.x * 2.4, up), y: lerp(wr.y, paw.y - d.y * 2.4, up) };
      toe = { x: lerp(toe.x, paw.x + d.x * 1.2, up), y: lerp(toe.y, paw.y + d.y * 1.2, up) };
    }
    return { sc, sh, el: ewIK(sh, wr, 6, 6.6, -1), wr, toe };
  };
  const hind = (foot, sx) => {
    const hp = B(-9 + sx, -14), hk = { x: foot.x - 2.6, y: foot.y - 4 };
    return { hp, sf: ewIK(hp, hk, 7, 6.2, 1), hk, toe: { x: foot.x + 1.6, y: foot.y - 0.5 } };
  };
  // the tail: eight links from the rump, drooping to the floor, swinging after the body
  const fo = ewFollow(p, mem), tail = [B(-14, -17)], tA = (p.tail || 0) * D2R, tq = p.q || p.beat || 0;
  for (let i = 0; i < 8; i++) {
    const a = Math.PI - 0.32 + rot * (1 - i * 0.09) + tA * (0.35 + i * 0.09) + (p.tailC || 0) * i * 0.12 + fo.tail * (i / 7) + Math.sin(tq * 2.2 - i * 0.6) * 0.025 * i;
    const q = tail[i], n = { x: q.x + Math.cos(a) * 3.1, y: q.y + Math.sin(a) * 3.1 };
    if (n.y > -1.2) n.y = -1.2;
    tail.push(n);
  }
  // a wing: the arm and forearm from the top of the back, three fingers fanned from the wrist. Angles in degrees
  // from the back toward up, in the body's frame. Folded, it lies back along the spine.
  const dv = deg => V(-Math.cos(deg * D2R), -Math.sin(deg * D2R)), sp0 = 1 + 0.3 * (p.spread || 0);
  const wing = far => {
    const b = far ? wingBeat(wph - 0.06) : bt, flex = clamp(b.flex * amt, 0, 1), lag = b.lag * amt;
    const a = lerp((p.wing || 0) + (far ? 8 : 0) + 62 * b.a * amt, 22, fold);
    const S0 = B(far ? 2 : 3, -24.2), E = add(S0, dv(a), 8.4 * (1 - fold * 0.3));
    const fa = a + lerp(-18 + 30 * lag - 70 * flex, -30, fold), W = add(E, dv(fa), 9.8 * (1 - fold * 0.4) * (1 - 0.12 * flex));
    const spread = lerp((1 + 0.25 * Math.max(0, lag) - 0.5 * flex) * sp0, 0.15, fold);
    const f = [[6, 19.5], [52, 17], [100, 13]].map(([d, L]) => add(W, dv(fa - d * spread), L * (1 - fold * 0.52)));
    return { S: S0, E, W, f, root: B(-9, -21), flank: B(-2, -20) };
  };
  return { S, T, B, H, N0, N1, rot, lean, feet, tail, up,
    fN: fore(feet.front, 0, p.clawN || 0), fF: fore(feet.frontF, 2, p.clawF || 0), hN: hind(feet.hind, 0), hF: hind(feet.hindF, 2),
    wN: wing(false), wF: wing(true) };
}

// A build point as it lands on the screen (art pixels from the feet), turned by yaw like the sculptor turns it.
function ewScreen(T, q, d, yaw, tilt = EW_KIT.tilt) {
  const s = T(q), c = Math.cos(yaw * D2R), n = Math.sin(yaw * D2R), rx = s.x * c + d * n, ry = -s.x * n + d * c;
  return { x: rx, y: ry * tilt + s.y - d * tilt };
}
// the ember seams: cracks between its plates, laid out once (body-frame points, and how far out the hide is there)
const EW_SEAMS = (() => {
  const out = [];
  // the flank and back: the lower edges of its plates, row on row, staggered (a gap glows where one plate overlaps
  // the next); now and then a crack runs down from one row to the next
  for (let r = 0; r < 4; r++) for (let x = -15 + (r % 2) * 2.2; x < 12; x += 4.4) {
    const i = out.length, y = -22.4 + r * 3.1 + (hash2(i, 8, 71) - 0.5) * 0.9, hw = 1.5 + hash2(i, 9, 71) * 0.9, dx = (hash2(i, 10, 71) - 0.5) * 1.2;
    out.push({ pts: [[x + dx - hw, y - 0.3], [x + dx - hw * 0.4, y + 0.7], [x + dx + hw * 0.4, y + 0.7], [x + dx + hw, y - 0.3]], w: hash2(i, 5, 71) });
    if (hash2(i, 6, 71) < 0.3 && r < 3) out.push({ pts: [[x + 0.4, y + 0.7], [x + 0.9, y + 2], [x + 0.2, y + 3.2]], w: hash2(i, 7, 71) * 0.8 + 0.2 });
  }
  return out;
})();
// how far out toward the viewer the hide is at a body point (the barrel's cross-section)
const ewHide = (x, y) => { const r = x > 4 ? 7.2 : x < -9 ? 6.2 : 6.6, dy = y + 17.3; return Math.sqrt(Math.max(0, r * r - dy * dy)); };

ART.whelp = {
  rest: 'idle', facing: 'left', poses: EW_POSES, stepSfx: 'ewStep', stride: 18, mass: 1.4,
  hitY: 26, hitX: 14, front: 22, wide: 60, face: { x: -22, y: -38, size: 30 },
  shoulder: p => ({ x: -14, y: -30 + Math.round(p.crouch || 0) - Math.round((p.rise || 0) * EW_S) }),
  // struck: its big head thrown up and back, jaws wide, wings flung open, the embers flaring; from above, driven down
  hurt: h => (h.down ? { lean: 14, crouch: 5, neck: -22, head: -18, jaw: 0.7, fold: 0.1, wing: 95, spread: 0.6, tail: 30, heat: 0.9 }
    : { lean: -16, bx: -4, crouch: 1, neck: 20, head: 30, hyaw: -20, jaw: 1, fold: 0.05, wing: 100, spread: 1, tail: 40, heat: 0.95 }),
  // Standing by: it breathes, and the embers in its seams breathe with it; its head is never still, looking about;
  // the tail sways and curls at the tip. Its quirk, every few seconds: a huge yawn (the embers flare, the throat
  // lights), then a stretch of its too-small wings, and it folds them back with a shake of its whole head.
  // Aimed at, it drops low, mantles its wings, jaws open, embers up.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.7, cyc = P => (q + 3) % P;
    p.q = q; p.breath = Math.sin(q * 2.1);
    p.heat = 0.28 + 0.12 * Math.max(0, p.breath) + 0.05 * Math.sin(q * 7.3) * Math.sin(q * 3.1);
    p.crouch += 0.4 * p.breath;
    p.yaw += Math.sin(q * 0.37) * 7; p.hyaw = Math.sin(q * 0.71) * 16; p.head += Math.sin(q * 0.9) * 4; p.neck += Math.sin(q * 0.55 + 1) * 3;
    p.tail = 4 + Math.sin(q * 1.2) * 9; p.tailC = 0.25 + 0.2 * Math.sin(q * 0.8 + 2);
    p.jaw = 0.1 + 0.08 * Math.max(0, p.breath);
    const r = cyc(9.3);
    const yawn = smooth(clamp(r / 0.5, 0, 1)) * (1 - smooth(clamp((r - 1.1) / 0.35, 0, 1)));
    p.jaw = Math.max(p.jaw, 1.15 * yawn); p.neck += 14 * yawn; p.head += 26 * yawn; p.lean -= 6 * yawn; p.heat += 0.45 * yawn; p.throat = 0.6 * yawn; p.hyaw *= 1 - yawn;
    const str = bump(r, 1.0, 1.4);
    p.fold = Math.min(p.fold, 1 - str); p.wing = lerp(p.wing, 112, str); p.spread = str; p.crouch -= str;
    const shake = bump(r, 2.3, 0.6); p.hyaw += Math.sin(r * TAU * 3) * 24 * shake; p.tail += Math.sin(r * TAU * 2.5) * 14 * shake;
    if (c.aimed) { p.crouch += 3; p.lean += 4; p.neck -= 12; p.head -= 8; p.jaw = Math.max(p.jaw, 0.55); p.heat = Math.max(p.heat, 0.75); p.fold = Math.min(p.fold, 0.4); p.wing = 75; p.spread = 0.6; p.hyaw = -p.yaw * 0.7; p.tail += 10; }
  },

  draw(p, st, o = {}) {
    const R = ewRig(p, st), { S, T, B, H } = R;
    const K = scStart(st, EW_KIT, [-150, -240, 150, 18], Math.floor((p.beat || 0) * 12), p.yaw || 0), M = scM();
    const P = scPoint(T, EW_KIT.tilt), PH = scHead(T, EW_KIT.tilt, R.N1, p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
    const br = 1 + 0.035 * (p.breath || 0) + 0.07 * (p.throat || 0), heat = clamp(p.heat || 0, 0, 1.25);
    const claws = (L, d, n) => {
      const a = P(L.wr || L.hk, d), b = P(L.toe, d), f = dir(a, b);
      for (let i = 0; i < n; i++) GC.M.horn(M.add(P(L.toe, d + (i - (n - 1) / 2) * 1.3), f, -0.3), f, M.norm({ x: f.x, y: f.y, u: f.u - 0.8 }), 2.6 * S, 0.6 * S, 'claw', 2, 1.4);
    };
    // ---- legs: short and thick; the far pair first (all go into one depth buffer)
    const fore = (L, d) => {
      M.mass(P(L.sc, d), P(L.sh, d), 5 * S, 4.2 * S, 'hide');
      M.mass(P(L.sh, d), P(L.el, d), 4 * S, 3.1 * S, 'hide');
      M.mass(P(L.el, d), P(L.wr, d), 3 * S, 2.4 * S, 'hide');
      M.ball(P(L.wr, d), 2.4 * S, 'hide');
      M.mass(P(L.wr, d), P(L.toe, d), 2.3 * S, 1.8 * S, 'hide');
      claws(L, d, 3);
    };
    const hind = (L, d) => {
      M.mass(P(L.hp, d), P(L.sf, d), 6.2 * S, 4 * S, 'hide');
      M.mass(P(L.sf, d), P(L.hk, d), 3.3 * S, 2.4 * S, 'hide');
      M.ball(P(L.hk, d), 2.3 * S, 'hide');
      M.mass(P(L.hk, d), P(L.toe, d), 2.2 * S, 1.8 * S, 'hide');
      claws(L, d, 3);
    };
    hind(R.hF, -5); fore(R.fF, -5.5);
    hind(R.hN, 5); fore(R.fN, 5.5);

    // ---- the body: a barrel, deepest at the chest, the withers a hump, plated belly under it
    M.ball(P(B(6, -17)), 7.2 * S * br, 'hide');
    M.mass(P(B(4, -17.5)), P(B(-4, -17.5)), 6.6 * S * br, 6.2 * S, 'hide');
    M.mass(P(B(-4, -17.5)), P(B(-10, -16.5)), 6.2 * S, 6 * S, 'hide');
    M.ball(P(B(-10.5, -16)), 6.2 * S, 'hide');
    M.mass(P(B(9, -21)), P(B(1, -22.5)), 4.4 * S, 4 * S, 'hide');
    M.mass(P(B(8, -12), 3), P(B(-7, -12), 3), 4 * S * br, 3.6 * S, 'belly');
    // ---- the tail, thick at the root, its spade
    const tl = R.tail, tR = [4.4, 3.9, 3.4, 2.9, 2.4, 1.9, 1.5, 1.2, 1.0];
    for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], -0.5), P(tl[i + 1], -0.5), tR[i] * S, tR[i + 1] * S, 'hide');
    const te = P(tl[8], -0.5), tf = dir(P(tl[7], -0.5), te);
    for (const sd of [-1, 1]) GC.M.horn(te, M.norm({ x: tf.x * 0.5, y: sd * 0.7, u: tf.u * 0.5 + 0.3 }), tf, 3.2 * S, 1.3 * S, 'horn', 2, 1.3);
    // ---- the neck, and the plated throat
    M.mass(P(R.N0), P(R.N1), 4.8 * S, 4.4 * S, 'hide');
    M.mass(P(B(14, -15), 2.5), P({ x: lerp(R.N0.x, R.N1.x, 0.8) + 1.6, y: lerp(R.N0.y, R.N1.y, 0.8) + 2.6 }, 2.5), 3.9 * S * br, 3 * S, 'belly');
    // ---- the head: a big round skull, a short blunt snout, a heavy brow, the jaw dropping on the fire in its throat
    M.ball(PH(H(0.6, -1)), 7.2 * S, 'hide');
    M.mass(PH(H(3.4, 0.8)), PH(H(9, 1.7)), 5 * S, 3.5 * S, 'hide');
    M.ball(PH(H(9.4, 1.4)), 3.1 * S, 'hide');
    for (const sd of [-1, 1]) M.mass(PH(H(-0.5, -5.4), sd * 2.6), PH(H(5.8, -3.6), sd * 1.8), 2.3 * S, 1.3 * S, 'horn');
    const jo = clamp(p.jaw || 0, 0, 1.25), ja = jo * 0.72, jaw = k => H(1.4 + Math.cos(ja) * 8.6 * k, 4.4 + Math.sin(ja) * 8.6 * k);
    M.mass(PH(jaw(0)), PH(jaw(0.55)), 2.9 * S, 2.1 * S, 'hide');
    M.mass(PH(jaw(0.55)), PH(jaw(1)), 2.1 * S, 1.5 * S, 'hide');
    if (jo > 0.18) M.poly([H(3, 3.6), H(9.6, 3.8), jaw(0.95), jaw(0.15)].map(q => PH(q, -0.6)), 'maw', { self: true, b: [0.9, 0.5, 0.5, 0.9] });
    // horns: two stubby, swept back, and a frill of nubs at the cheek
    const tips = [];
    for (const sd of [-1, 1]) {
      const a = PH(H(-3, -5), sd * 3.2), b = PH(H(-8.5, -9), sd * 4), c = PH(H(-10.5, -3.5), sd * 4);
      tips.push(GC.M.horn(a, dir(a, b), dir(a, c), 10 * S, 2.1 * S, 'horn', 4, 1.4));
      for (let i = 0; i < 3; i++) {
        const r0 = PH(H(-1.8 - i * 0.6, 1.4 + i * 1.4), sd * 4.4), r1 = PH(H(-5.6 - i * 0.6, 2 + i * 1.7), sd * 5);
        GC.M.horn(r0, dir(r0, r1), dir(r0, r1), (3 - i * 0.5) * S, 0.8 * S, 'horn', 2, 1.3);
      }
    }
    // ---- blunt spines from the crown down the neck and back to the tail (a young one's: short and thick)
    const upB = (x, y) => dir(P(B(x, y)), P(B(x, y - 1))), bk = (x, y) => dir(P(B(x, y)), P(B(x - 1, y)));
    for (let i = 0; i < 2; i++) { const q0 = { x: lerp(R.N0.x, R.N1.x, 0.3 + i * 0.4), y: lerp(R.N0.y, R.N1.y, 0.3 + i * 0.4) - 4.4 }; GC.M.horn(P(q0), M.norm({ x: 0.5, y: 0, u: 0.9 }), M.norm({ x: 1, y: 0, u: 0 }), 2.6 * S, 1.1 * S, 'horn', 2, 1.3); }
    for (let i = 0; i < 6; i++) { const x = 8 - i * 3.5, y = (x > 4 ? -24.6 : -23.8) + Math.abs(x + 2) * 0.04; GC.M.horn(P(B(x, y)), M.norm(M.add(upB(x, y), bk(x, y), 0.6)), bk(x, y), (2.8 - i * 0.2) * S, 1.1 * S, 'horn', 2, 1.3); }
    for (let i = 1; i < 7; i++) { const a = P(tl[i], -0.5), d = dir(a, P(tl[i + 1], -0.5)); GC.M.horn(M.add(a, { x: 0, y: 0, u: 1 }, tR[i] * S * 0.8), M.norm(M.add({ x: 0, y: 0, u: 1 }, d, 0.6)), d, (2.2 - i * 0.22) * S, 0.8 * S, 'horn', 2, 1.3); }

    // ---- the wings: membrane panel by panel (wrist, fingertip, torn edge, next fingertip), then the bones over them
    const wing = (W, side) => {
      const fo = clamp(p.fold || 0, 0, 1), d = side * lerp(12, 7.5, fo), dR = side * 5.5, mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
      const torn = (a, b, n, sd) => { const out = []; for (let k = 1; k < n; k++) { const t = k / n; out.push(mid(mid(a, b, t), W.W, Math.sin(Math.PI * t) * 0.2 + (hash2(k, sd, 3) < 0.35 ? 0.1 : 0))); } return out; };
      [[W.f[0], W.f[1]], [W.f[1], W.f[2]]].forEach(([a, b], i) => {
        const rim = torn(a, b, 4, side * 7 + i);
        M.poly([W.W, a, ...rim, b].map((q, k) => P(q, d + (k ? -0.6 : 0.6))), 'veil', { b: [0.08, -0.03, ...rim.map((_, k) => (k % 2 ? 0.02 : -0.05)), -0.03], edge: 0.02 });
      });
      const rim = torn(W.f[2], W.root, 4, side * 7 + 5);
      M.poly([W.S, W.E, W.W, W.f[2], ...rim, W.root, W.flank].map((q, k) => P(q, k < 3 ? lerp(dR, d, k / 2) : k > 3 + rim.length ? dR : d - side * 1.2)), 'veil', { b: [0.06, 0.08, 0.05, -0.04, ...rim.map((_, k) => (k % 2 ? 0 : -0.06)), -0.02, 0.02], edge: 0.02 });
      M.mass(P(W.S, dR), P(W.E, lerp(dR, d, 0.5) + side), 2.3 * S, 1.8 * S, 'hide'); M.mass(P(W.E, lerp(dR, d, 0.5) + side), P(W.W, d + side), 1.8 * S, 1.3 * S, 'hide');
      W.f.forEach(q => M.mass(P(W.W, d + side), P(q, d), 0.95 * S, 0.45 * S, 'horn'));
      tips.push(GC.M.horn(P(W.W, d + side * 1.4), M.norm({ x: 0.3, y: 0, u: 0.9 }), M.norm({ x: 1, y: 0, u: 0 }), 2.6 * S, 0.8 * S, 'claw', 2, 1.4));
    };
    wing(R.wF, -1);
    wing(R.wN, 1);
    M.flush();

    // ---- after the flush: the plates' strokes, the ember seams, the eyes, the teeth, the glow in its throat
    // the plates: short dark strokes laid back along the body, lit along the top, so the hide reads as overlapping scutes
    for (let i = 0; i < 60; i++) {
      const x = -16 + hash2(i, 1, 81) * 30, y = -25 + hash2(i, 2, 81) * 13, d = ewHide(x, y);
      if (d < 1) continue;
      const hi = clamp((-y - 15) / 10, 0, 1);
      M.hair(P(B(x, y), d * S * 0.92), { x: 0.9, y: 0.1, u: -0.35 - (1 - hi) * 0.4 }, (1.6 + hash2(i, 4, 81) * 1.6) * S, EW_PLATE, 0.2 + hi * 0.6 + (hash2(i, 5, 81) - 0.5) * 0.2, 1, 0.02, 2.5);
    }
    // the seams: embers glowing between the plates, breathing with it, white-hot when it means to hit hard
    const tick = Math.floor((p.beat || 0) * 8);
    EW_SEAMS.forEach((sm, i) => {
      if (sm.w > 0.25 + heat * 0.45) return;          // (cool, only the main seams show; hot, all of them)
      const v = 1.1 + heat * 2.6 + (hash2(i, tick, 83) - 0.5) * 0.9 - sm.w * 0.8, col = EW_EMBER[clamp(Math.round(v), 0, 5)];
      for (let k = 0; k < sm.pts.length - 1; k++) {
        const [x0, y0] = sm.pts[k], [x1, y1] = sm.pts[k + 1], d0 = ewHide(x0, y0), d1 = ewHide(x1, y1);
        if (d0 < 1 || d1 < 1) continue;
        M.line(P(B(x0, y0), d0 * S * 0.98), P(B(x1, y1), d1 * S * 0.98), col, 3, true);
      }
      if (heat > 0.6 && i % 3 === 0) { const [x, y] = sm.pts[1]; M.glow(P(B(x, y), ewHide(x, y) * S), 3 + 4 * heat, 0.08 + 0.12 * (heat - 0.6), '#ff7a2a'); }
    });
    // seams on the neck and across the skull, and between the belly plates
    for (const [a, b] of [[[-2, -5.4], [0.4, -3]], [[-4, -1.4], [-2.4, 1.6]]]) {
      const v = 1 + heat * 3.2 + (hash2(a[0] * 7, tick, 85) - 0.5) * 0.9 - 0.6;
      M.line(PH(H(a[0], a[1]), 6.2 * S), PH(H(b[0], b[1]), 6.2 * S), EW_EMBER[clamp(Math.round(v), 0, 5)], 3, true);
    }
    if (heat > 0.5) for (let i = 0; i < 5; i++) { const x = 7 - i * 3.4, v = (heat - 0.5) * 5 + (hash2(i, tick, 86) - 0.5) * 0.8; M.line(P(B(x, -9), 6.4 * S), P(B(x - 0.6, -13.5), 6.8 * S), EW_EMBER[clamp(Math.round(v), 0, 5)], 3, true); }
    // the eyes: the same fire
    M.eye(PH(H(4.2, -1.8), 6), { x: -0.2, y: 1, u: 0.1 }, 1, 2.6 + heat, 0.3 + 0.4 * heat);
    M.eye(PH(H(4.2, -1.8), -5.4), { x: 0.2, y: -1, u: 0.1 }, 1, 1.6, 0.2 + 0.2 * heat);
    if (jo > 0.25) for (let i = 0; i < 4; i++) { M.dot(PH(H(3.8 + i * 1.5, 3.7), 3), EW_TOOTH); if (i % 2 === 0) M.dot(PH(jaw(0.4 + i * 0.14), 2), EW_TOOTH); }
    const th = clamp(p.throat || 0, 0, 1);
    if (jo > 0.18 || th > 0.1) M.glow(PH(H(6, 3.4), 1), 6 + 8 * th + 3 * heat, 0.12 + 0.2 * th + 0.1 * jo, '#ff8a3a');
    if (th > 0.1) M.glow(P(B(13, -13), 3), 6 + 6 * th, 0.12 * th, '#ff6a20');

    sprKeep(st, true, o.tint, '#ffc890');
  },
};

// ---------------------------------------------------------------- where it is, for effects
function ewPoseAt(V, a, t) { return Object.assign({}, poseAt(actionKeys(a), EW_POSES, 'idle', V.dispTime ? V.dispTime(a, t) : t), { beat: t }); }
function ewPointAt(V, a, t, pick, d = 0) {
  const p = ewPoseAt(V, a, t), R = ewRig(p), st = V.strikeAt(a), x = lerp(a.actor.x, st.x, p.adv || 0), y = lerp(a.actor.y, st.y, p.adv || 0);
  const s = ewScreen(R.T, pick(R), d, p.yaw || 0);
  return { x: x + s.x, y: y + s.y };
}

// ---------------------------------------------------------------- its effects
// Fire is one body of heat (skBlaze), wispy at the top: never specks, pips or separate tongues.
const EW_FX = { dust: ['#2a2220', '#4a3e38', '#72645a'] };

Object.assign(FX_KINDS, {
  // Ember Breath: one gout of fire from its jaws down to the floor in front of him and along it under his feet. It
  // reaches him in a tenth of a second, swells with each pulse (e.pulses: the landings), and is cut off from the
  // jaws back once it stops. It follows its head as it rocks. e: V, a (the action), x1 y1 (his feet), tEnd.
  ewJet(q, e, u, dt) {
    const T = e.t0 + dt, a = e.a;
    if (!a || !e.V) return;
    const m = ewPointAt(e.V, a, Math.min(T, e.tEnd), R => R.H(10, 3.4)), x1 = e.x1, y1 = e.y1, dx = Math.sign(x1 - m.x) || -1;
    const md = { x: lerp(m.x, x1, 0.5), y: lerp(m.y, y1, 0.85) - 3 }, segs = [[m, md], [md, { x: x1, y: y1 - 2 }]];
    const head = clamp(dt / 0.12, 0, 1), tail = clamp((T - e.tEnd) / 0.22, 0, 1);
    if (tail >= 1) return;
    let I = 0.72;
    for (const L of e.pulses) I += 0.38 * Math.exp(-Math.pow((T - L) / 0.09, 2));
    const pool = clamp((dt - 0.1) / 0.12, 0, 1) * (1 - tail);
    const X0 = Math.round(Math.min(m.x, x1) - 40), X1 = Math.round(Math.max(m.x, x1) + 40), Y0 = Math.round(Math.min(m.y, y1) - 64), Y1 = Math.round(y1 + 9);
    skBlaze(q, X0, Y0, X1 - X0, Y1 - Y0, (x, y) => {
      let best = 0;
      for (let i = 0; i < 2; i++) {
        const [A, Bq] = segs[i], ux = Bq.x - A.x, uy = Bq.y - A.y, k = clamp(((x - A.x) * ux + (y - A.y) * uy) / (ux * ux + uy * uy || 1), 0, 1), s = (i + k) / 2;
        if (s > head || s < tail) continue;
        const w = lerp(4, 13, s), d = Math.hypot(x - A.x - ux * k, (y - A.y - uy * k) * 1.3);
        if (d < w) best = Math.max(best, I * Math.pow(1 - d / w, 0.5) * (0.85 + 0.2 * s));
      }
      if (pool > 0) { const r = Math.hypot((x - x1) / 30, (y - y1 + 1) / 7); if (r < 1) best = Math.max(best, 1.05 * I * pool * Math.sqrt(1 - r)); }
      return best;
    }, { len: 34, wind: 0.22 * dx, seed: e.seed, t: T });
  },
  // Ember Bite: a lick of fire out of its jaws as they shut on him, one small body, gone in a third of a second
  ewLick(q, e, u, dt) {
    const k = 1 - dt / e.life;
    if (k <= 0) return;
    skBlaze(q, Math.round(e.x - 20), Math.round(e.y - 34), 40, 42, (x, y) => { const r = Math.hypot((x - e.x) / (5 + 5 * (1 - k)), (y - e.y) / 4); return r < 1 ? (0.6 + 0.5 * k) * (1 - r) : 0; },
      { len: 12 + 8 * k, wind: 0.2 * (e.dir || 1), seed: e.seed, t: e.t0 + dt });
  },
  // Ember Fall: the ring of fire thrown out across the floor where it lands, a band of flame running outward and
  // dying as it goes, and the heat left burning under it
  ewRing(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1), r = 8 + 58 * easeOut(clamp(dt / 0.42, 0, 1)), I = 1.05 * Math.pow(1 - k, 0.6), core = Math.max(0, 1 - dt / 0.5);
    if (I <= 0.02) return;
    skBlaze(q, Math.round(e.x - 80), Math.round(e.y - 60), 160, 72, (x, y) => {
      const d = Math.hypot(x - e.x, (y - e.y) / 0.3), band = 1 - Math.abs(d - r) / (6 + 4 * k);
      const c = core > 0 ? core * (1 - d / 24) : 0;
      return Math.max(band > 0 ? I * band : 0, c);
    }, { len: 16 + 10 * (1 - k), wind: 0, seed: e.seed, t: e.t0 + dt, minCool: 0.15 });
  },
  // Ember Fall, the second blow: the fire packed under it bursts up round them both as one body, tall, then sinks
  ewBurst(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1), I = (dt < 0.08 ? dt / 0.08 : 1) * (1.15 - k);
    if (I <= 0.02) return;
    skBlaze(q, Math.round(e.x - 50), Math.round(e.y - 96), 100, 104, (x, y) => { const r = Math.hypot((x - e.x) / (26 + 12 * k), (y - e.y + 2) / 8); return r < 1 ? I * (1 - r * r) : 0; },
      { len: 54 * (1 - 0.6 * k), wind: 0, seed: e.seed, t: e.t0 + dt });
  },
  // struck: chips of its plates knocked loose, dark shards lit along one edge, a few still glowing, falling to the floor
  ewChips(q, e, u, dt) {
    const C = ['#0a0605', '#2a1a12', '#583a27', '#8a6248'];
    for (let i = 0; i < e.n; i++) {
      const a = dt - hash2(i, e.seed, 1) * 0.05;
      if (a < 0) continue;
      const vx = e.dir * (40 + hash2(i, e.seed, 2) * 70), vy = -40 - hash2(i, e.seed, 3) * 70;
      let x = e.x + vx * a, y = e.y + vy * a + 260 * a * a;
      if (y > e.floorY) { y = e.floorY; x = e.x + vx * Math.sqrt(Math.max(0, (e.floorY - e.y) / 260)) * 1.2; }
      if (a > e.life * 0.7 && hash2(i, Math.floor(a * 20), e.seed) < (a / e.life - 0.7) * 3) continue;
      const spin = Math.floor((a * 14 + i) % 4), X = Math.round(x), Y = Math.round(y), hot = i % 4 === 3 && a < 0.35;
      fxPx(q, X, Y, hot ? '#7a1e0c' : C[1]); fxPx(q, X + (spin % 2 ? 1 : 0), Y + (spin % 2 ? 0 : 1), hot ? (a < 0.15 ? '#ffc060' : '#ff7a2a') : C[spin === 0 ? 3 : 2]);
      if (i % 3 === 0) fxPx(q, X - 1, Y, C[0]);
    }
  },
});

// ---------------------------------------------------------------- its sounds (the same form as js/sfx.js)
Object.assign(SOUNDS, {
  // a young growl: low, with a breath of fire under it like a fire settling
  ewGrowl(S, t) {
    S.tone(t, 0.3, { type: 'sawtooth', f0: 110, f1: 85, gain: 0.05, attack: 0.05 });
    S.noise(t, 0.3, { filter: 'bandpass', f0: 420, f1: 260, q: 3, gain: 0.1, attack: 0.04 });
    S.scrape(t, { dur: 0.3, f0: 500, f1: 350, q: 4, gain: 0.04, flutter: 32, peak: 0.35 });
    S.fire(t + 0.04, { dur: 0.3, f0: 300, fp: 1200, f1: 500, gain: 0.04, attack: 0.06, lick: 7 });
  },
  // the jaws clapping shut
  ewSnap(S, t) {
    S.burst(t, { dur: 0.02, f: 2200, type: 'highpass', gain: 0.24 });
    S.burst(t, { dur: 0.03, f: 1400, q: 3, gain: 0.1 });
    S.thump(t, { f0: 180, f1: 70, dur: 0.09, gain: 0.24 });
  },
  // its roar: not yet a dragon's, cracking at the top, with fire behind it
  ewRoar(S, t) {
    S.thump(t, { f0: 140, f1: 60, dur: 0.2, gain: 0.14 });
    S.tone(t, 0.5, { type: 'sawtooth', f0: 300, f1: 140, gain: 0.065, attack: 0.03 });
    S.tone(t + 0.02, 0.45, { type: 'square', f0: 610, f1: 290, gain: 0.022, attack: 0.03 });
    S.noise(t, 0.55, { filter: 'bandpass', f0: 900, f1: 400, q: 1.2, gain: 0.11, attack: 0.04 });
    S.fire(t + 0.05, { dur: 0.5, f0: 300, fp: 1600, f1: 400, gain: 0.09, attack: 0.05, peak: 0.3, lick: 6 });
  },
  // a heave of its wings
  ewFlap(S, t) {
    S.swish(t, { dur: 0.22, f0: 200, fp: 800, f1: 200, q: 0.7, gain: 0.2, peak: 0.35, pan: 0.2, air: 0.2 });
    S.thump(t + 0.05, { f0: 90, f1: 50, dur: 0.12, gain: 0.1 });
  },
  // drawing breath: air sucked in, and the fire in its chest rising
  ewInhale(S, t) {
    S.swish(t, { dur: 0.5, f0: 300, fp: 1400, f1: 1300, q: 1.1, gain: 0.1, peak: 0.88, pan: 0 });
    S.tone(t + 0.2, 0.4, { type: 'sine', f0: 60, f1: 110, gain: 0.11, attack: 0.2 });
    S.fire(t + 0.1, { dur: 0.45, f0: 150, fp: 700, f1: 700, gain: 0.06, attack: 0.3, peak: 0.9, hold: 0.8, lick: 5 });
  },
  // the gout of fire: a roaring rush
  ewFire(S, t) {
    S.burst(t, { dur: 0.05, f: 900, q: 0.8, gain: 0.14 });
    S.thump(t, { f0: 110, f1: 50, dur: 0.25, gain: 0.16 });
    S.fire(t, { dur: 0.95, f0: 500, fp: 2400, f1: 500, gain: 0.22, attack: 0.04, peak: 0.25, hold: 0.5, lick: 6 });
  },
  // landing with its whole weight
  ewSlam(S, t) {
    S.burst(t, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.22 });
    S.thump(t, { f0: 110, f1: 30, dur: 0.4, gain: 0.46 });
    S.burst(t, { dur: 0.3, f: 900, f1: 120, type: 'lowpass', gain: 0.38 });
    S.debris(t + 0.03, 5, 0.25, 900, 2400, 0.04);
  },
  // the fire bursting out from under it
  ewBurst(S, t) {
    S.burst(t, { dur: 0.05, f: 1200, q: 0.7, gain: 0.24 });
    S.thump(t, { f0: 90, f1: 34, dur: 0.4, gain: 0.38 });
    S.fire(t, { dur: 0.65, f0: 500, fp: 3000, f1: 300, gain: 0.24, attack: 0.02, peak: 0.12, lick: 6 });
  },
  // claws scraping
  ewRake(S, t) {
    S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.12 });
    S.scrape(t, { dur: 0.1, f0: 2600, f1: 1400, q: 2, gain: 0.1, flutter: 80, peak: 0.1 });
  },
  // a heavy foot coming down
  ewStep(S, t) {
    S.burst(t, { dur: 0.1, f: 300, f1: 90, type: 'lowpass', gain: 0.2, air: 0.1 });
    S.thump(t, { f0: 90, f1: 45, dur: 0.1, gain: 0.2 });
  },
});

// its numbers: fat and leaning forward, ember-coloured with a char line
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.whelp = { slant: 0.15, line: '#1a0604', drop: '#5a1408', fill: ['#fff4cc', '#ffd070', '#ff9a3a', '#e8501e', '#9a2010'] };

// ---------------------------------------------------------------- struck, and its moves' effects
Object.assign(ART.whelp, {
  hitFx(v, t, dir, k, c) {
    Fx.kind('ewChips', { x: c.x + dir * 4, y: c.y - 4, dir, n: Math.round(6 + 8 * k), floorY: v.y + 2, life: 1.1, t0: t });
  },
  actFx(V, a, t, due, dir) {
    const av = V.of(a.actor);
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const d = b.def, tgt = b.tgt || a.target, tv = V.of(tgt), L = b.L, st = V.strikeAt(a);
      // Ember Bite: grit off its hind feet as it hops, a lick of fire from its jaws as they shut, grit as it lands
      if (d.bite) {
        if (due(i + 'hop', L - 0.3)) { Fx.dust({ x: lerp(a.actor.x, st.x, 0.6) - dir * 10, y: av.y, dir: -dir, n: 6, t0: L - 0.3 }); Sfx.play('ewFlap', L - 0.3 - t); }
        if (due(i + 'bt', L)) {
          const m = ewPointAt(V, a, L, R => R.H(9.4, 3.6));
          Fx.kind('ewLick', { x: m.x, y: m.y, dir: -dir, t0: L, life: 0.32, seed: 7 + i });
          Fx.dust({ x: st.x - dir * 6, y: st.y, dir, n: 5, t0: L });
          V.lights.push({ x: m.x, y: m.y, r: 36, col: [255, 140, 60], a: 0.3, t0: L, life: 0.25 });
          Sfx.play('ewSnap', L - t);
        }
      }
      // Scramble: a beat of its wings throws grit off the floor as it heaves up; each rake scrapes; the last one comes
      // down with its whole weight and shakes the stage
      if (d.claw) {
        if (due(i + 'cl', L)) {
          Sfx.play('ewRake', L - t);
          if (d.claw === 4) { V.shake = { t0: L, amp: 3, dir, len: 0.22 }; Fx.dust({ x: st.x + dir * 4, y: st.y, dir, n: 7, t0: L }); Fx.dust({ x: st.x - dir * 16, y: st.y, dir: -dir, n: 5, t0: L + 0.02 }); Sfx.play('ewSlam', L - t); }
        }
        if (d.claw === 3 && due(i + 'hv', L - 0.36)) { Fx.dust({ x: st.x - dir * 18, y: st.y, dir: -dir, n: 6, t0: L - 0.36 }); Fx.dust({ x: st.x + dir * 6, y: st.y, dir, n: 4, t0: L - 0.34 }); }
      }
      // Ember Breath: the embers in its hide flare as it draws breath (its light growing), then one gout of fire
      // from the first pulse to the last, scorching the floor round him
      if (d.breath === 1) {
        if (due('glow', L - 0.62)) V.lights.push({ follow: av, x: av.x, y: av.y - 30, r: 50, col: [255, 120, 40], a: 0.28, t0: L - 0.62, life: 0.6, grow: true });
        if (due('jet', L - 0.06)) {
          const last = a.blows[a.blows.length - 1];
          Fx.kind('ewJet', { V, a, x1: tv.x + dir * 2, y1: tv.y, pulses: a.blows.map(q => q.L), tEnd: last.L + 0.16, t0: L - 0.06, life: last.L + 0.42 - (L - 0.06), floor: true, seed: 31 });
          V.lights.push({ x: lerp(av.x, tv.x, 0.6), y: tv.y - 20, r: 110, col: [255, 130, 50], a: 0.32, t0: L + 0.05, life: last.L - L + 0.3 });
          Sfx.play('ewFire', L - 0.06 - t);
        }
      }
      if (d.breath && due(i + 'br', L)) { V.shake = { t0: L, amp: d.breath === 3 ? 2.5 : 1.2, len: 0.16 }; if (d.breath === 3) Fx.kind('crack', { x: tv.x, y: tv.y, r: 26, n: 5, life: 1, t0: L, cols: ['#140604', '#3a0c06', '#7a1e0c', '#c8401a', '#ff7a2a', '#ffc060'] }); }
      // Ember Fall: grit as it springs; its light growing as it heats over him; the landing (the ring of fire, the
      // cracked floor, the dust, the boom); then the fire bursting up round them
      if (d.fall === 1) {
        if (due('spring', a.t0 + 0.4)) { Fx.dust({ x: av.x - 12, y: av.y, dir: -1, n: 7, t0: a.t0 + 0.4 }); Fx.dust({ x: av.x + 12, y: av.y, dir: 1, n: 7, t0: a.t0 + 0.42 }); Sfx.play('ewFlap', a.t0 + 0.4 - t); }
        if (due('hot', L - 0.9)) { const at = ewPointAt(V, a, L - 0.5, R => R.B(0, -18)); V.lights.push({ x: at.x, y: at.y, r: 60, col: [255, 150, 60], a: 0.35, t0: L - 0.9, life: 0.85, grow: true }); }
        if (due('slam', L)) {
          Fx.kind('ewRing', { x: tv.x, y: tv.y, t0: L, life: 0.75, floor: true, seed: 41 });
          Fx.kind('crack', { x: tv.x, y: tv.y, r: 46, n: 7, life: 1.3, t0: L, cols: ['#140604', '#3a0c06', '#7a1e0c', '#c8401a', '#ff7a2a', '#ffc060'] });
          Fx.dust({ x: tv.x - 20, y: tv.y, dir: -1, n: 8, t0: L }); Fx.dust({ x: tv.x + 20, y: tv.y, dir: 1, n: 8, t0: L + 0.02 });
          V.lights.push({ x: tv.x, y: tv.y - 20, r: 100, col: [255, 160, 70], a: 0.42, t0: L, life: 0.35 });
          V.shake = { t0: L, amp: 5, down: true, len: 0.35 };
          Sfx.play('ewSlam', L - t);
        }
      }
      if (d.fall === 2 && due('burst', L - 0.03)) {
        Fx.kind('ewBurst', { x: tv.x - dir * 6, y: tv.y, t0: L - 0.03, life: 0.62, seed: 47 });
        V.lights.push({ x: tv.x, y: tv.y - 30, r: 90, col: [255, 140, 50], a: 0.38, t0: L - 0.03, life: 0.5 });
        V.shake = { t0: L, amp: 2.5, len: 0.2 };
      }
    });
  },
});

// (smoothing pass, 2026-12-06) keys run on, holds settle (its tail follows on its own spring, ewFollow)
smoothArt(ART.whelp, { lag: { tailC: 0.07 }, hold: { crouch: 1, head: 3, lean: 1 } });
