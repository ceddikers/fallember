'use strict';
// Ash Jackal (area 2 act 1): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// The design: a pack hunter of the burnt steppe that hides in its own ash. Lean and rangy, not a wolf:
//  - a narrow deep chest, a waist tucked right up, long thin legs (a jackal's, half a wolf's thickness);
//  - huge ears, wide at the base and tall, set high: its one clear feature, and they swivel on their own;
//  - a long narrow muzzle, a black nose, ember-orange eyes (its one accent colour);
//  - a sooty charcoal saddle over a rust coat, streaked with ash grey; pale ash at the throat and belly;
//  - a bushy tail carried low, ending in a black tip;
//  - smoke trails from its fur all the time (an effect, ajSmoke), and streams behind it when it runs.
//
// Its own skeleton (the sprite guide's rule: never the shared defaults). Points are build units from the feet
// (x forward, y down), drawn mirrored (it faces left) at AJ_S times their size:
//  - the body pitches about the hips (lean: nose down +); bx carries it forward over planted feet; rise lifts the
//    whole body off the floor (a leap), the legs then reaching (reach: forelegs out ahead, push: hind legs back);
//  - forelegs: the shoulder point, the humerus back to the elbow, the forearm down to the wrist, the pastern and paw.
//    Solved by IK with the elbow bending back;
//  - hind legs: the hip, the thigh forward to the stifle, the shin back to the hock, the long hock down to the paw.
//    IK with the stifle bending forward;
//  - the neck rises from the withers (neck: degrees added); the head keeps its own angle to the world (head: nose up),
//    so a lunge carries the head level, the way a hunting animal's does;
//  - the stride follows the distance covered (gait, from the view); gal 1 is a gallop (pairs together); pace turns the
//    feet over on the spot (the whirl).
// Pose channels: adv bx crouch lean rise reach push neck head hyaw jaw ear earN earF tail tailC gait gal run pace yaw
//   hide (0..1 dissolved into its ash) fire (its eyes burning) breath q tilt drag
//   tuck (0..1: the gathered half of a bound: the hind feet brought forward under the belly, the forefeet back)

const AJ_S = 1.25;
const AJ_KIT = {
  tilt: 0.5,
  pal: {
    coat: [['#07060a', '#110d10', '#1d1517', '#2b1e1c', '#3d2a22', '#55382a', '#734c36'], 'body', 1],
    saddle: [['#050507', '#0b0b0e', '#141417', '#1f1e22', '#2c2b2f', '#3e3d41', '#58565a'], 'body', 1],
    rust: [['#0c0606', '#1a0c09', '#2c160e', '#432213', '#5e301a', '#7c4424'], 'body', 1],
    pale: [['#141114', '#241f20', '#3a3332', '#544b47', '#71665f', '#93877d'], 'body', 1],
    dark: [['#030304', '#08070a', '#0f0d10', '#181519', '#241f24'], 'body', 1],
    nose: [['#020203', '#08070a', '#121014', '#1e1b20', '#2e2a30'], 'body', 5],
    ear: [['#140908', '#2c140d', '#4c2616', '#703c22', '#96593a'], 'body', 1],
    mouth: [['#090204', '#1a0507', '#2c0a0c', '#4a1414'], 'body', 9],
  },
  light: { eye: '#ffb050', glow: '#ff7418' },
};
// strands: the saddle's soot, the ash streaks, the rust, the throat's ash, the tail (rust to soot) and its black tip
const AJ_HAIR = {
  saddle: ['#040405', '#0a0a0c', '#121215', '#1c1c20', '#2a292e', '#3c3b40', '#56555a'].map(PK),
  ash: ['#1a1819', '#2e2b2c', '#48433f', '#666058', '#8a837a', '#aaa298'].map(PK),
  rust: ['#0c0707', '#1a0d0a', '#2c170f', '#402214', '#58301c', '#704226'].map(PK),
  throat: ['#1a1617', '#2c2627', '#463e3c', '#62574f', '#82766b', '#a09486'].map(PK),
  tail: ['#0a0809', '#171113', '#261b18', '#3a281e', '#523626', '#6e4a32'].map(PK),
  tip: ['#020203', '#060607', '#0c0b0e', '#141317', '#1e1d22'].map(PK),
};
const AJ_TOOTH = PK('#e2d6c8');
const AJ_EMBER = ['#5a1a08', '#c8501a', '#ff8a2e', '#ffc870', '#fff0c0'];

const AJ_BASE = { adv: 0, bx: 0, crouch: 0, lean: 0, rise: 0, reach: 0, push: 0, neck: 0, head: 0, hyaw: 0, jaw: 0, ear: 0, earN: 0, earF: 0,
  tail: 0, tailC: 0, gait: 0, gal: 0, run: 0, pace: 0, yaw: 0, hide: 0, fire: 0, breath: 0, q: 0, tilt: 0, tuck: 0, fl: 0, lame: 0 };
const ajP = o => Object.assign({}, AJ_BASE, o);
const AJ_POSES = {
  // standing turned toward the camera, like the game's other monsters; side-on to the hero when it attacks
  idle: ajP({ yaw: 26 }),
  home: ajP({ yaw: 26 }),
  // ---- crossing the floor: a long low gallop
  ajLope1: ajP({ adv: 0.2, gal: 1, run: 1, rise: 1, lean: 3, neck: -12, head: 2, tail: 22, ear: 0.5 }),
  ajLope2: ajP({ adv: 0.46, gal: 1, run: 1, rise: 1, lean: 4, neck: -14, head: 2, tail: 26, ear: 0.6 }),
  // turning round: its body is too thin to show end-on, so it swings its head and comes round toward us to a
  // three-quarter view, and goes on round from the mirrored three-quarter view (fl: drawn mirrored, which is the
  // same jackal turned the other way), never showing the thin end-on sliver. The head leads each turn.
  ajTrA: ajP({ adv: 0.9, yaw: 42, hyaw: 22, crouch: 1.5, lean: 1, neck: -4, head: 4, tail: 6, ear: 0.3, run: 1 }),
  ajTrB: ajP({ adv: 0.89, yaw: 42, hyaw: -22, fl: 1, crouch: 1.5, lean: 1, neck: -4, head: 4, tail: 26, ear: 0.3, run: 1 }),
  ajTurn: ajP({ adv: 0.82, yaw: 0, fl: 1, crouch: 1, tail: 20, ear: 0.3, run: 1 }),
  ajLopeHome: ajP({ adv: 0.12, yaw: 0, fl: 1, gal: 0.6, run: 1, lean: 3, neck: -6, tail: 24, ear: 0.4 }),
  ajHmA: ajP({ adv: 0.03, yaw: 42, hyaw: 22, fl: 1, crouch: 1.5, lean: 1, neck: -2, head: 4, tail: 6, ear: 0.3, run: 1 }),
  ajHmB: ajP({ adv: 0.02, yaw: 42, hyaw: -22, crouch: 1.5, lean: 1, neck: -2, head: 4, tail: 26, ear: 0.3, run: 1 }),
  // ---- Dart Nip: sunk back on its haunches, ears up, eyes lit; it springs, flies across stretched out, and snaps
  // with its forequarters landing on him; the bounce back throws its head up
  ajSet: ajP({ crouch: 4, lean: 4, bx: -5, neck: -16, head: 4, ear: 0.4, tail: 12, fire: 0.7, yaw: 8 }),
  // (two bounds of a flat-out gallop: off its haunches and stretched out in the air; down on its forefeet with the hind
  // feet swung in under its belly; stretched out again, jaws opening; and the snap as its forefeet come down by him)
  ajDart0: ajP({ adv: 0.07, rise: 5, reach: 0.8, push: 1, lean: -3, neck: -16, head: 4, ear: 1, tail: 30, fire: 0.9 }),
  ajDartG: ajP({ adv: 0.37, rise: 0, tuck: 1, crouch: 3, lean: 5, bx: 2, neck: -20, head: 6, ear: 1, tail: 44, fire: 1 }),
  ajDart1: ajP({ adv: 0.7, rise: 6, reach: 0.9, push: 1, lean: -2, neck: -22, head: 4, jaw: 0.5, ear: 1, tail: 24, fire: 1 }),
  ajDart2: ajP({ adv: 0.93, rise: 2.5, reach: 0.8, push: 0.5, lean: 7, neck: -26, head: 4, jaw: 1, ear: 1, tail: 30, fire: 1 }),
  ajNip: ajP({ adv: 1, bx: 3, rise: 0.5, reach: 0.4, lean: 10, neck: -30, head: 6, jaw: 0.05, ear: 1, tail: 34, crouch: 1, fire: 1 }),
  ajNipF: ajP({ adv: 0.95, bx: -3, lean: -2, neck: -6, head: 14, jaw: 0.35, crouch: 3, tail: 10, ear: 0.6, fire: 0.6 }),
  ajNipSet: ajP({ adv: 0.94, crouch: 1, neck: -4, head: 4, jaw: 0.2, tail: 4, ear: 0.4 }),
  // ---- Ash Ambush: it pulls up halfway, whirls on the spot with its feet churning (the ash it kicks up swallows it:
  // hide), creeps up inside the cloud, and strikes out of it: a lunge; a leap up inside the cloud and down out of its
  // top onto him; a low snap that flings ash in his face. Its eyes show in the cloud before each (fire)
  ajBrake: ajP({ adv: 0.55, lean: -4, crouch: 2, bx: -2, neck: 2, head: 6, tail: 10, ear: 0.2 }),
  ajWhirl1: ajP({ adv: 0.55, yaw: 110, pace: 1, crouch: 3, lean: 3, neck: -8, tail: 40, tailC: 1, ear: 1 }),
  ajWhirl2: ajP({ adv: 0.55, yaw: 230, pace: 2, crouch: 3, lean: 3, neck: -8, tail: 44, tailC: 1, ear: 1, hide: 0.15 }),
  ajWhirl3: ajP({ adv: 0.55, yaw: 350, pace: 3, crouch: 3, lean: 3, neck: -8, tail: 44, tailC: 1, ear: 1, hide: 0.55 }),
  ajWhirl4: ajP({ adv: 0.55, yaw: 430, pace: 4, crouch: 4, lean: 3, neck: -10, tail: 40, tailC: 1, ear: 1, hide: 1 }),
  ajHid: ajP({ adv: 0.55, yaw: 0, pace: 4, crouch: 4, lean: 4, neck: -16, ear: 1, hide: 1 }),
  // (the cloud rolls up to AJ_LAIR of the way and stops there; the jackal lies up inside it and comes out of its
  // front to strike, back in again, up out of its top, and out low)
  ajCreep: ajP({ adv: 0.84, run: 1, bx: -3, crouch: 5, lean: 6, neck: -20, head: 2, ear: 1, hide: 1, fire: 1 }),
  ajBurst: ajP({ adv: 0.94, run: 1, bx: 0, crouch: 2, lean: 8, rise: 1.5, reach: 0.5, neck: -24, head: 6, jaw: 1, ear: 1, tail: 20, hide: 0, fire: 1 }),
  ajAshBite: ajP({ adv: 1, run: 1, bx: 4, rise: 0.5, reach: 0.4, lean: 11, neck: -30, head: 6, jaw: 0.05, ear: 1, tail: 30, crouch: 1, hide: 0, fire: 1 }),
  ajAshBack: ajP({ adv: 0.84, run: 1, bx: -3, crouch: 4, lean: 2, neck: -14, head: 8, jaw: 0.3, ear: 1, tail: 10, hide: 1 }),
  ajHid2: ajP({ adv: 0.84, bx: -3, crouch: 6, lean: -4, neck: -10, ear: 1, hide: 1 }),
  ajAshUp: ajP({ adv: 0.88, bx: -2, rise: 21, lean: -16, reach: 0.6, push: 1, neck: 4, head: 12, ear: 1, tail: 30, hide: 0, fire: 1 }),
  ajAshDrop: ajP({ adv: 0.96, bx: 2, rise: 14, lean: 26, reach: 1, push: 0.5, neck: -18, head: -2, jaw: 1, ear: 1, tail: 40, hide: 0, fire: 1 }),
  ajPounce: ajP({ adv: 1, bx: 6, rise: 3, lean: 22, reach: 0.9, push: 0.3, neck: -26, head: 0, jaw: 0.05, ear: 1, tail: 36, hide: 0, fire: 1 }),
  ajPounceF: ajP({ adv: 0.95, bx: 0, rise: 0, lean: 2, crouch: 5, neck: -10, head: 8, jaw: 0.4, ear: 1, tail: 10 }),
  ajLowSet: ajP({ adv: 0.93, bx: -3, crouch: 7, lean: 6, neck: -26, head: -4, hyaw: 24, jaw: 0.8, ear: 1, fire: 1 }),
  ajLowSnap: ajP({ adv: 1, run: 1, bx: 5, crouch: 5, lean: 14, neck: -36, head: -8, hyaw: -12, jaw: 0.05, ear: 1, tail: 30, hide: 0, fire: 1 }),
  ajLowF: ajP({ adv: 0.95, run: 1, bx: -2, crouch: 4, lean: 4, neck: -14, head: 10, jaw: 0.4, ear: 0.6, tail: 12 }),
  ajAshOut: ajP({ adv: 0.93, crouch: 1, neck: -4, head: 4, ear: 0.3, tail: 10 }),
  // ---- Hamstring: slunk low, it darts in at his legs and out again, twisting from the near leg to the far one;
  // a feint (coiled right back, tail up), then two more, the last a bite it wrenches back with
  ajStalk: ajP({ adv: 0.9, run: 1, crouch: 4, lean: 7, bx: -2, neck: -22, head: -4, ear: 1, tail: -8 }),
  ajHamCoil: ajP({ adv: 0.88, run: 1, crouch: 6, lean: 5, bx: -5, neck: -24, head: -2, hyaw: 18, ear: 1, tail: 20, jaw: 0.4 }),
  ajHamGo: ajP({ adv: 0.96, run: 1, crouch: 5, lean: 10, bx: 1, neck: -30, head: -6, hyaw: 6, ear: 1, tail: 26, jaw: 1 }),
  ajHam1: ajP({ adv: 1, run: 1, crouch: 5, lean: 14, bx: 5, neck: -38, head: -12, hyaw: -10, ear: 1, tail: 30, jaw: 0.05, fire: 1 }),
  ajHam1F: ajP({ adv: 0.92, run: 1, crouch: 6, lean: 8, bx: 0, neck: -26, head: 0, hyaw: -22, ear: 1, tail: 16, jaw: 0.4 }),
  ajHamGo2: ajP({ adv: 0.97, run: 1, crouch: 5, lean: 10, bx: 2, neck: -30, head: -6, hyaw: 24, yaw: -8, ear: 1, tail: 24, jaw: 1 }),
  ajHam2: ajP({ adv: 1, run: 1, crouch: 5, lean: 15, bx: 6, neck: -38, head: -12, hyaw: 30, yaw: -10, ear: 1, tail: 30, jaw: 0.05, fire: 1 }),
  ajHam2F: ajP({ adv: 0.91, run: 1, crouch: 6, lean: 6, bx: -2, neck: -24, head: 2, hyaw: 12, yaw: -4, ear: 1, tail: 14, jaw: 0.4 }),
  ajHamFeint: ajP({ adv: 0.85, run: 1, crouch: 8, lean: 3, bx: -6, neck: -18, head: 4, hyaw: -6, ear: 1, tail: 34, jaw: 0.6, fire: 0.8 }),
  ajHam3F: ajP({ adv: 0.93, run: 1, crouch: 6, lean: 9, bx: 2, neck: -28, head: -4, hyaw: -16, ear: 1, tail: 20, jaw: 0.5 }),
  ajHam4: ajP({ adv: 1, run: 1, crouch: 5, lean: 16, bx: 7, neck: -40, head: -14, hyaw: 20, ear: 1, tail: 32, jaw: 0.05, fire: 1 }),
  ajRip: ajP({ adv: 0.9, run: 1, crouch: 6, lean: -2, bx: -6, neck: -20, head: 6, hyaw: -24, ear: 1, tail: 10, jaw: 0.05 }),
  ajRipF: ajP({ adv: 0.9, crouch: 2, bx: -3, neck: -6, head: 8, ear: 0.5, tail: 6, jaw: 0.3 }),
  // ---- Cackling Yip: braced, it throws its head up and yips, twice, then once more, long, cackling with its head
  // thrown right back and bobbing; its eyes and the smoke off its fur flare (its Haste)
  ajYipSet: ajP({ yaw: 18, crouch: 2, lean: -3, neck: 4, head: 6, tail: 20, jaw: 0.2 }),
  ajYip1: ajP({ yaw: 16, lean: -8, neck: 26, head: 34, jaw: 1, tail: 34, fire: 1 }),
  ajYipDn: ajP({ yaw: 18, crouch: 2, lean: -4, neck: 8, head: 10, jaw: 0.3, tail: 22, fire: 0.6 }),
  ajYip2: ajP({ yaw: 14, lean: -10, neck: 30, head: 40, jaw: 1, tail: 38, fire: 1 }),
  ajYipDn2: ajP({ yaw: 16, crouch: 3, lean: -2, neck: 4, head: 4, jaw: 0.2, tail: 20 }),
  ajYip3: ajP({ yaw: 12, crouch: -1, lean: -14, neck: 36, head: 52, jaw: 1.1, tail: 44, fire: 1 }),
  ajYip3b: ajP({ yaw: 12, crouch: 1, lean: -10, neck: 28, head: 40, jaw: 0.55, tail: 40, fire: 1 }),
  ajYip3c: ajP({ yaw: 12, lean: -13, neck: 34, head: 50, jaw: 1, tail: 44, fire: 1 }),
  // beaten: down on its side, legs folded, head on the floor
  // ---- Sky Pounce (more moves, Ash Jackal): a fox's mousing leap. It stalks in belly-low, ears pricked; stops dead and
  // cocks its head at him; wriggles its haunches; springs straight up, stretched tall; turns over at the top; and comes
  // down nose first, forefeet and jaws together, pinning him; then lifts off him
  plBrake: ajP({ adv: 0.4, lean: -4, crouch: 3, bx: -2, neck: -4, head: 6, ear: 0, tail: 10, fire: 0.5 }),
  plStalk1: ajP({ adv: 0.5, run: 1, crouch: 9, lean: 6, bx: -2, neck: -24, head: -4, ear: 0, earN: 0.1, tail: -10, fire: 0.6 }),
  plStalk2: ajP({ adv: 0.6, run: 1, crouch: 10, lean: 7, bx: -1, neck: -20, head: -2, ear: 0, earF: 0.1, tail: -6, fire: 0.7 }),
  plStalk3: ajP({ adv: 0.69, run: 1, crouch: 10, lean: 6, bx: -1, neck: -24, head: -4, ear: 0, tail: -10, fire: 0.8 }),
  plFreeze: ajP({ adv: 0.71, crouch: 8, lean: 3, bx: -2, neck: -4, head: 10, ear: 0, tail: 6, fire: 0.9 }),
  plCock: ajP({ adv: 0.71, crouch: 8, lean: 2, bx: -2, neck: 0, head: 22, hyaw: 40, ear: 0, earN: 0.3, tail: 14, fire: 1 }),
  plWig1: ajP({ adv: 0.71, crouch: 12, lean: -9, bx: -5, neck: -10, head: 8, hyaw: 6, ear: 0, tail: 40, fire: 1 }),
  plWig2: ajP({ adv: 0.71, crouch: 9, lean: -2, bx: -2, neck: -14, head: 4, hyaw: -4, ear: 0, tail: -10, fire: 1 }),
  plGather: ajP({ adv: 0.71, crouch: 13, lean: -12, bx: -6, neck: -4, head: 12, ear: 0.2, tail: 20, fire: 1 }),
  plUp: ajP({ adv: 0.8, rise: 26, lean: -30, reach: 0.5, push: 1, bx: -2, neck: 14, head: 24, ear: 0.6, tail: 30, fire: 1 }),
  plApex: ajP({ adv: 0.9, rise: 34, lean: 32, reach: 0.8, push: 0.6, tuck: 0.4, neck: -12, head: -14, ear: 1, tail: 44, fire: 1, jaw: 0.6 }),
  plDive: ajP({ adv: 0.97, rise: 16, lean: 52, reach: 1, push: 0.4, bx: 2, neck: -28, head: -32, ear: 1, tail: 50, fire: 1, jaw: 1 }),
  plStrike: ajP({ adv: 1, rise: 2, lean: 28, reach: 0.6, bx: 5, crouch: 2, neck: -32, head: -22, ear: 1, tail: 40, fire: 1, jaw: 0.05 }),
  plPin: ajP({ adv: 1, lean: 14, bx: 4, crouch: 6, neck: -30, head: -12, ear: 1, tail: 22, fire: 0.8, jaw: 0.05 }),
  plRise: ajP({ adv: 0.95, lean: 2, bx: -2, crouch: 2, neck: -8, head: 8, ear: 0.4, tail: 8, jaw: 0.3 }),
  down: ajP({ crouch: 15, lean: 3, neck: -40, head: -24, ear: 1, tail: -24, yaw: 22, jaw: 0.3 }),
};

// Two-bone reach: from a to b with bones L1 and L2; s = 1 bends the joint forward (+x), -1 back.
function ajIK(a, b, L1, L2, s) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(0.5, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05)), ang = Math.atan2(dy, dx);
  const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), k = ang - s * A;
  return { x: a.x + Math.cos(k) * L1, y: a.y + Math.sin(k) * L1 };
}

// Where its parts are for a pose, in build units.
function ajRig(p) {
  const S = AJ_S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const gl = p.gal || 0, run = p.run || 0, ph = ((p.gait || 0) * (1 - 0.45 * gl) + (p.pace || 0)) * Math.PI, rise = p.rise || 0, air = clamp(rise / 5, 0, 1);
  const bob = Math.round(Math.abs(Math.sin(ph * (1 + gl))) * (0.8 + 1.6 * gl) * run * (1 - air) * 2) / 2;
  const lean = (p.lean || 0) + Math.sin(ph * 2 * (1 + gl) + 0.6) * 4 * gl * run * (1 - air), rot = lean * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const piv = { x: -12, y: -26 }, cr = (p.crouch || 0) - Math.min(0, -(p.breath || 0) * 0.3), bx = p.bx || 0, lift = rise + bob;
  // a point of the body, pitched about the hips
  const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y; return { x: bx + piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c + cr - lift }; };
  // the neck from the withers, and the head at its own angle to the world
  const N0 = B(11.5, -28.5), na = (33 + (p.neck || 0) - lean) * D2R, N1 = { x: N0.x + Math.cos(na) * 10, y: N0.y - Math.sin(na) * 10 };
  const hw = ((p.head || 0) - 12 - lean * 0.6) * D2R, hc = Math.cos(hw), hs = Math.sin(hw);
  const H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  // the feet: diagonal pairs at a trot, the pairs together at a gallop; in the air they leave the floor and reach
  const A = 3.2 + 5 * gl, Hh = 2 + 3.6 * gl;
  const step = (o, base) => ({ x: base + A * Math.sin(ph * (1 + gl) + o) * (run || p.pace ? 1 : 0), y: -Math.max(0, Math.cos(ph * (1 + gl) + o)) * Hh * (run || p.pace ? 1 : 0) });
  const tk = p.tuck || 0;
  const g = { hind: step(0, -13 + 10 * tk), hindF: step(Math.PI * (1 - gl) + 0.5 * gl, -10 + 11 * tk), front: step(Math.PI, 11 - 6 * tk), frontF: step(Math.PI * gl + 0.5 * gl, 14 - 5 * tk) };
  const rc = p.reach || 0, pu = p.push || 0;
  const airF = { front: B(16 + 10 * rc, -17 + 3 * rc), frontF: B(18 + 10 * rc, -18 + 3 * rc), hind: B(-19 - 8 * pu, -17 + 3 * pu), hindF: B(-16 - 8 * pu, -18 + 3 * pu) };
  const feet = {};
  for (const k in g) feet[k] = { x: lerp(g[k].x, airF[k].x, air), y: lerp(g[k].y, airF[k].y, air) };
  // (plan 25) lame: the near forefoot held up off the floor, tucked back (hurt, it skips on three legs)
  if (p.lame) { const lm = clamp(p.lame, 0, 1); feet.front = { x: feet.front.x - 3 * lm, y: Math.min(feet.front.y, -7 * lm) }; }
  // a foreleg: the point of the shoulder, the elbow (bent back), the wrist above the paw (swung back as the paw lifts)
  const fore = (foot, sx) => {
    const sh = B(13 + sx, -21.5), up = Math.max(0, -foot.y - (air ? 99 : 0)), fl = air * 0.6;
    const wr = { x: foot.x - 0.8 - up * 0.45 - fl * 3, y: foot.y - 5.5 + up * 0.15 + fl * 1.5 }, el = ajIK(sh, wr, 7, 11, -1);
    return { sc: B(8 + sx, -28.5), sh, el, wr, toe: { x: foot.x + 1.6 + fl, y: foot.y - 0.8 + fl * 1.5 } };
  };
  // a hind leg: the hip, the stifle (bent forward), the hock behind the paw
  const hindL = (foot, sx) => {
    const hp = B(-13 + sx, -25.5), fl = air * 0.5, hk = { x: foot.x - 3.5 - fl * 2, y: foot.y - 7 + fl }, sf = ajIK(hp, hk, 9.5, 10.5, 1);
    return { hp, sf, hk, toe: { x: foot.x + 1.4, y: foot.y - 0.6 + fl } };
  };
  return { S, T, B, H, N0, N1, rot, hw, lean, feet,
    fN: fore(feet.front, 0), fF: fore(feet.frontF, 2), hN: hindL(feet.hind, 0), hF: hindL(feet.hindF, 2) };
}

// A build point as it lands on the screen (art pixels from the feet), turned by yaw like the sculptor turns it
// (scAt): for effects that sit on the drawn body.
function ajScreen(T, q, d, yaw, tilt = AJ_KIT.tilt) {
  const s = T(q), c = Math.cos(yaw * D2R), n = Math.sin(yaw * D2R), rx = s.x * c + d * n, ry = -s.x * n + d * c;
  return { x: rx, y: ry * tilt + s.y - d * tilt };
}
const ajMouth = p => { const R = ajRig(p); return ajScreen(R.T, R.H(10, 2.4), 0, p.yaw || 0); };
const ajEyes = p => { const R = ajRig(p); return [ajScreen(R.T, R.H(2.6, -0.9), 3, p.yaw || 0), ajScreen(R.T, R.H(2.6, -0.9), -3, p.yaw || 0)]; };

ART.jackal = {
  rest: 'idle', facing: 'left', stepSfx: 'step', poses: AJ_POSES, mass: 0.8,
  hitY: 30, hitX: 14, front: 18, face: { x: -24, y: -42, size: 32 },
  shoulder: p => ({ x: -16, y: -36 + Math.round(p.crouch || 0) }),
  // struck: its head thrown up and back, jaws wide, ears flat, rocked back on its haunches; from above, driven down
  hurt: h => (h.down ? { lean: 14, crouch: 5, neck: -30, head: -8, ear: 1, tail: -10, jaw: 0.6 }
    : { lean: -12, crouch: 1, bx: -4, neck: 22, head: 30, hyaw: -24, jaw: 1, ear: 1, tail: 40, earN: 0.3 }),
  // Standing by: it pants, its big ears swivel each on its own, its tail sways low; now and then it tilts its head
  // the way a dog does, and every few seconds it snaps at a cinder drifting past. Aimed at, it drops low, ears flat.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 2.3, cyc = P => (q + 7) % P;
    p.q = q; p.breath = Math.sin(q * 5.2);
    p.jaw = 0.18 + 0.1 * Math.max(0, Math.sin(q * 5.2));
    p.yaw += Math.sin(q * 0.41) * 8; p.hyaw = Math.sin(q * 0.8) * 12;
    p.lean += Math.sin(q * 0.6) * 1.5; p.neck += Math.sin(q * 0.7 + 1) * 4;
    p.tail = -4 + Math.sin(q * 1.7) * 7;
    p.earN = bump(cyc(3.3), 0.4, 0.5) * 0.9; p.earF = bump(cyc(4.1), 2.1, 0.6) * 0.8;
    const tilt = bump(cyc(7.9), 4, 1.4); p.hyaw += tilt * 30; p.head += tilt * 10; p.ear -= tilt * 0.1;
    const snap = bump(cyc(6.7), 1.2, 0.36); p.neck += snap * 26; p.head += snap * 30; p.jaw = Math.max(p.jaw, snap > 0.7 ? 0.05 : snap * 1.2);
    if (snap > 0.6) p.jaw = 0.05;
    if (c.aimed) { p.crouch += 3; p.neck -= 16; p.head -= 6; p.ear = 1; p.tail -= 8; p.fire = 0.8; p.jaw = 0.5; p.hyaw = -p.yaw * 0.8; }
  },
  // its eyes burn while it is hasted (display only)
  state(v, p) { if (v.u.haste > 0 && !v.u.down) p.fire = Math.max(p.fire || 0, 0.7); },
  idleFx(v, t) { ajSmokeOn(v, t); },
  hitFx(v, t, dir, k, c) {
    Fx.kind('ajTuft', { x: c.x + dir * 3, y: c.y - 2, dir, n: Math.round(5 + 7 * k), floorY: v.y + 2, life: 1.0, t0: t });
  },

  draw(p, st, o = {}) {
    const R = ajRig(p), { S, T, B, H } = R, K = scStart(st, AJ_KIT, [-120, -120, 120, 16], Math.floor((p.q || 0) * 12), p.yaw || 0), M = scM();
    const P = scPoint(T, AJ_KIT.tilt), PH = scHead(T, AJ_KIT.tilt, R.N1, p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
    const br = 1 + 0.035 * (p.breath || 0);

    // ---- legs: thin, long, darker as they go down; the far pair first (all go into one depth buffer)
    const fore = (L, d) => {
      M.mass(P(L.sc, d), P(L.sh, d), 3.8 * S, 3.2 * S, 'coat');
      M.mass(P(L.sh, d), P(L.el, d), 2.7 * S, 1.9 * S, 'coat');
      M.mass(P(L.el, d), P(L.wr, d), 1.45 * S, 1.05 * S, 'rust');
      M.ball(P(L.wr, d), 1.15 * S, 'rust');
      M.mass(P(L.wr, d), P(L.toe, d), 0.95 * S, 1.15 * S, 'dark', 1.2);
    };
    const hind = (L, d) => {
      M.mass(P(L.hp, d), P(L.sf, d), 4.9 * S, 2.7 * S, 'coat');
      M.mass(P(L.sf, d), P(L.hk, d), 2.1 * S, 1.15 * S, 'rust');
      M.ball(P(L.hk, d), 1.15 * S, 'rust');
      M.mass(P(L.hk, d), P(L.toe, d), 0.95 * S, 1.1 * S, 'dark', 1.2);
    };
    hind(R.hF, -4.5); fore(R.fF, -4.2);
    hind(R.hN, 4.5); fore(R.fN, 4.2);

    // ---- the body: a deep narrow chest, the waist tucked right up, a light loin and the haunch
    M.ball(P(B(8, -23.5)), 7.2 * S * br, 'coat');
    M.mass(P(B(5, -24.5)), P(B(-5, -26)), 6.4 * S * br, 4.6 * S, 'coat');
    M.mass(P(B(-5, -26.5)), P(B(-13, -26.5)), 4.5 * S, 5.3 * S, 'coat');
    M.ball(P(B(-14, -25.5)), 5.8 * S, 'coat');
    M.mass(P(B(-3, -29.5), 0), P(B(10, -29.5), 0), 3.4 * S, 4.6 * S, 'saddle');          // the dark saddle over the back
    M.mass(P(B(-14, -28.5)), P(B(-3, -29.5)), 3.6 * S, 3.4 * S, 'saddle');
    M.mass(P(B(9, -18.5), 2.6), P(B(1, -20), 2), 3.6 * S, 2.6 * S, 'pale');            // the brisket and belly, pale ash
    // the tail: bushy, carried low and back, the last part black
    const tr = B(-19, -28), tL = [tr], ta0 = (128 + (p.tail || 0) + clamp((p.drag || 0) * 1.6, -20, 30)) * D2R;
    for (let i = 0; i < 7; i++) {
      const a = ta0 + (i * (6 + (p.tailC || 0) * 9) - i * i * 0.9) * D2R + Math.sin((p.q || 0) * 2.1 - i * 0.6) * 0.03 * i, q = tL[i];
      tL.push({ x: q.x + Math.cos(a) * 2.9, y: q.y + Math.sin(a) * 2.9 });
    }
    const tR = [1.6, 2.4, 3.0, 3.3, 3.3, 3.0, 2.3, 1.3];
    for (let i = 0; i < 7; i++) M.mass(P(tL[i], -1), P(tL[i + 1], -1), tR[i] * S, tR[i + 1] * S, i >= 5 ? 'dark' : 'coat');

    // ---- the neck and the head
    M.mass(P(R.N0), P(R.N1), 4.6 * S, 3.1 * S, 'coat');
    M.mass(P(B(13, -23), 1.5), P({ x: lerp(R.N0.x, R.N1.x, 0.7) + 1.6, y: lerp(R.N0.y, R.N1.y, 0.7) + 2 }, 1.5), 3.4 * S, 2.3 * S, 'pale');   // the throat
    M.ball(PH(H(0, 0)), 4 * S, 'coat');                                             // the skull
    M.mass(PH(H(0.6, 1.4)), PH(H(4.6, 2.4)), 3.2 * S, 2 * S, 'coat');                   // the cheek
    M.mass(PH(H(3.4, 0.4)), PH(H(11.4, 1.7)), 1.9 * S, 0.9 * S, 'coat');                  // the long narrow muzzle
    M.mass(PH(H(5, 2.1), 0.3), PH(H(9.8, 2.2), 0.3), 1.1 * S, 0.75 * S, 'pale');      // the lips
    M.ball(PH(H(11.9, 1.5)), 1.05 * S, 'nose');
    const jo = clamp(p.jaw || 0, 0, 1.2), ja = jo * 0.72, jaw = k => H(2.4 + Math.cos(ja) * 8.2 * k, 3 + Math.sin(ja) * 8.2 * k);
    M.mass(PH(jaw(0)), PH(jaw(1)), 1.5 * S, 0.8 * S, 'pale');
    if (jo > 0.2) M.poly([H(3, 2.6), H(9.6, 2.6), jaw(0.95), jaw(0.15)].map(q => PH(q, -0.4)), 'mouth', { self: true, b: [0.5, 0.3, 0.3, 0.5] });
    // the ears: big, wide at the base, tall; each swivels back on its own (earN, earF), flat back when it means it
    const ear = (d, e, inner) => {
      e = clamp(e, 0, 1.3);
      const b1 = H(1.6, -3), b2 = H(-4.4, -0.6), tip = H(-2.6 - e * 7.5, -13.6 + e * 7.5), mid = H(0.4 - e * 4.5, -8 + e * 4);
      M.poly([b1, mid, tip, b2].map(q => PH(q, d)), 'coat', { b: [0.04, 0.02, 0.06, -0.04], edge: 0.03 });
      if (inner) M.poly([H(-0.3, -3.2), { x: lerp(mid.x, tip.x, 0.2), y: lerp(mid.y, tip.y, 0.2) }, { x: lerp(b2.x, tip.x, 0.6), y: lerp(b2.y, tip.y, 0.6) }, H(-2.4, -2)].map(q => PH(q, d + 0.6)), 'ear', { b: 0.02 });
    };
    ear(-2.4, (p.ear || 0) + (p.earF || 0), false);
    ear(2.4, (p.ear || 0) + (p.earN || 0), true);
    M.flush();

    // ---- after the flush: the eyes, the teeth, the coat's strokes
    const fire = clamp(p.fire || 0, 0, 1);
    M.eye(PH(H(2.6, -0.9), 3.2), { x: -0.2, y: 1, u: 0.1 }, 2, 2.2 + fire, 0.3 + 0.5 * fire);
    M.eye(PH(H(2.6, -0.9), -2.6), { x: 0.2, y: -1, u: 0.1 }, 1, 1.6, 0.2 + 0.3 * fire);
    if (jo > 0.25) for (let i = 0; i < 4; i++) { M.dot(PH(H(4 + i * 1.6, 2.9), 2.4), AJ_TOOTH); if (i % 2 === 0) M.dot(PH(jaw(0.35 + i * 0.15), 2), AJ_TOOTH); }
    // the saddle: soot laid back along the spine, frosted with ash
    for (let i = 0; i < 70; i++) {
      const x = -17 + hash2(i, 1, 31) * 29, y = -33 + hash2(i, 2, 31) * 5;
      M.hair(P(B(x, y), 1 + hash2(i, 3, 31) * 4), { x: 0.92, y: 0.15, u: -0.25 - hash2(i, 6, 31) * 0.2 }, (2.2 + hash2(i, 4, 31) * 2.6) * S, AJ_HAIR.saddle, 0.3 + hash2(i, 5, 31) * 0.6, 1, 0.02, 2.5);
    }
    // the ash streaks: long pale strokes running back along the saddle's edge and down the flank
    for (let i = 0; i < 14; i++) {
      const x = -15 + hash2(i, 1, 32) * 25, y = -29.5 + hash2(i, 2, 32) * 6;
      M.hair(P(B(x, y), 4.5 + hash2(i, 3, 32) * 2), { x: 0.95, y: 0.1, u: -0.3 - hash2(i, 5, 32) * 0.3 }, (4 + hash2(i, 4, 32) * 4) * S, AJ_HAIR.ash, 0.45 + hash2(i, 6, 32) * 0.45, 1, 0.03, 2.5);
    }
    // the rust coat down the flank and haunch, short strokes laid back and down
    for (let i = 0; i < 46; i++) {
      const x = -18 + hash2(i, 1, 33) * 30, y = -26.5 + hash2(i, 2, 33) * 8;
      M.hair(P(B(x, y), 5 + hash2(i, 3, 33) * 3), { x: 0.85, y: 0.2, u: -0.55 }, (1.8 + hash2(i, 4, 33) * 2) * S, AJ_HAIR.rust, 0.3 + hash2(i, 5, 33) * 0.5, 1, 0.02, 2);
    }
    // the throat: pale ash hanging from under the jaw down the neck to the brisket, ragged
    for (let i = 0; i < 22; i++) {
      const k = i / 21, q = { x: lerp(R.N1.x + 2, R.N0.x + 3, k) + (hash2(i, 1, 34) - 0.5) * 2, y: lerp(R.N1.y + 3, R.N0.y + 7, k) + (hash2(i, 2, 34) - 0.5) * 2 };
      M.hair(P(q, 2 + hash2(i, 3, 34) * 3), { x: 0.1, y: 0.2, u: -1 }, (2 + hash2(i, 4, 34) * 2.5) * S, AJ_HAIR.throat, 0.3 + hash2(i, 5, 34) * 0.5, 1, 0.03, 2.5);
    }
    // the neck's ruff, laid back over the shoulders
    for (let i = 0; i < 18; i++) {
      const k = hash2(i, 1, 35), q = { x: lerp(R.N0.x, R.N1.x, k) - 1 + hash2(i, 2, 35) * 2, y: lerp(R.N0.y, R.N1.y, k) - 1.5 + hash2(i, 3, 35) * 3 };
      M.hair(P(q, 2 + hash2(i, 4, 35) * 3), { x: 0.7, y: 0.2, u: -0.6 }, (2.4 + hash2(i, 5, 35) * 2) * S, AJ_HAIR.saddle, 0.35 + hash2(i, 6, 35) * 0.5, 1, 0.03, 2.5);
    }
    // the tail's bush: strands out to both sides along it, black at the tip
    for (let i = 0; i < 56; i++) {
      const k = hash2(i, 1, 36), j = Math.min(6, Math.floor(k * 7)), a = tL[j], b = tL[j + 1], f = k * 7 - j, q = { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) };
      const along = M.norm({ x: -(b.x - a.x), y: 0, u: -(b.y - a.y) }), side = i % 2 ? 1 : -1, tipz = j >= 5;
      M.hair(P(q, -1 + (hash2(i, 2, 36) - 0.5) * 4), M.norm({ x: along.x * 0.7 + side * along.u * 0.6, y: 0.1, u: along.u * 0.7 - side * along.x * 0.6 }), (2.2 + tR[j] * 0.8 + hash2(i, 3, 36) * 1.5) * S, tipz ? AJ_HAIR.tip : AJ_HAIR.tail, 0.25 + hash2(i, 4, 36) * 0.55, 1, 0.04, 2.5);
    }
    // the ears' fur: a fringe of ash along the near ear's inner edge
    for (let i = 0; i < 5; i++) { const e = clamp((p.ear || 0) + (p.earN || 0), 0, 1.3); M.hair(PH(H(-0.6 - e * 2 - i * 0.3, -3.6 - i * 1.4 + e * i * 0.5), 3.2), { x: 0.3, y: 0.3, u: 0.8 }, 1.6 * S, AJ_HAIR.throat, 0.55, 1, 0, 2); }

    const tint = o.tint;
    sprKeep(st, true, tint, '#ffd0a0');
    // (hide) gone into its ash as one body: the whole of it greys to the cloud's ash and thins out evenly, in
    // twelve even steps (no dither, so it never breaks into a checker pattern); the eyes keep their light longest
    const hd = Math.round(clamp(p.hide || 0, 0, 1) * 12) / 12;
    if (hd > 0.01 && st.c && st.w > 1) {
      const w = st.w, h = st.h, img = st.g.getImageData(0, 0, w * 4, h), d = img.data, gk = Math.min(1, hd * 1.6), ak = 1 - hd;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const hot = d[i] > 200 && d[i + 1] > 90 && d[i + 2] < 120;          // its burning eyes
        if (hot) { d[i + 3] = Math.round(d[i + 3] * Math.min(1, ak * 2)); continue; }
        const L = (d[i] + d[i + 1] + d[i + 2]) / 3;
        d[i] = Math.round(lerp(d[i], 40 + L * 0.7, gk)); d[i + 1] = Math.round(lerp(d[i + 1], 37 + L * 0.68, gk)); d[i + 2] = Math.round(lerp(d[i + 2], 35 + L * 0.64, gk));
        d[i + 3] = Math.round(d[i + 3] * ak);
      }
      st.g.putImageData(img, 0, 0);
    }
  },
};

// ---------------------------------------------------------------- the smoke off its fur
// Thin wisps rising off its back all the time, each a line through where the fur was over the last second (a ring of
// the source's past places, kept on the effect), so a running jackal streams smoke behind it and a still one sends it
// straight up, curling and drifting back on the steppe wind. Broken by cold gaps, dithered thinner as it rises.
// While it is hasted the roots glow ember.
const AJ_SMOKE = ['#121012', '#262224', '#3c3638', '#575052', '#76706e'];
function ajSmokeOn(v, t) {
  if (v.ajSm && Fx.list.includes(v.ajSm)) return;
  v.ajSm = Fx.kind('ajSmoke', { v, t0: t, life: 1e9, hist: [] });
}
FX_KINDS.ajSmoke = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.p || v.u.down || v.alpha <= 0) return;
  const p = v.p, hd = clamp(p.hide || 0, 0, 1), R = ajRig(p), yaw = p.yaw || 0, fl = v.flip ? -1 : 1;
  // the sources: three points along the back, where they are now on the stage
  const src = [B3 => B3(-10, -31), B3 => B3(-2, -31.5), B3 => B3(7, -31.5)].map(f => { const s = ajScreen(R.T, f(R.B), 0, yaw); return { x: v.x + s.x * fl, y: v.y + v.lift + s.y }; });
  const H = e.hist, tq = Math.floor(t * 30) / 30;
  if (!H.length || H[H.length - 1].t < tq - 1e-6) H.push({ t: tq, src, hd }); else if (H[H.length - 1].t > tq + 1e-6) H.length = 0;
  while (H.length > 32) H.shift();
  const hot = v.u.haste > 0;
  for (let s = 0; s < 3; s++) {
    let prev = null, run = 0;
    for (let j = H.length - 1; j >= 0; j--) {
      const h = H[j], a = tq - h.t;
      // a wisp is only drawn off fur that has stayed nearly where it is: a jackal on the move sheds none (strung out
      // along a running back, the wisps read as a row of beads, not as smoke)
      if (j < H.length - 1) run += Math.abs(H[j + 1].src[s].x - h.src[s].x) + Math.abs(H[j + 1].src[s].y - h.src[s].y);
      if (a > 1.0 || run > 4) break;
      const seed = s * 7 + 3, gap = hash2(Math.floor((h.t + s * 0.13) * 9), seed, 51) < 0.22;
      const wob = Math.sin(a * 7 + s * 2 + h.t * 3) * a * 3, x = Math.round(h.src[s].x + a * 9 + wob), y = Math.round(h.src[s].y - a * 18 - a * a * 6);
      if (prev && !gap && h.hd < 0.6) {
        const lvl = a < 0.25 ? 4 : a < 0.5 ? 3 : a < 0.75 ? 2 : 1;
        q.globalAlpha = lvl / 4 * 0.75;
        q.fillStyle = a < 0.1 && hot ? AJ_EMBER[2] : AJ_SMOKE[a < 0.15 ? 1 : a < 0.45 ? 2 : a < 0.75 ? 3 : 4];
        const n = Math.max(Math.abs(x - prev.x), Math.abs(y - prev.y));
        for (let k = 0; k <= n; k++) { const xx = Math.round(lerp(prev.x, x, n ? k / n : 0)), yy = Math.round(lerp(prev.y, y, n ? k / n : 0)); q.fillRect(xx, yy, a < 0.3 ? 2 : 1, 1); }
      }
      prev = { x, y };
    }
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the ash cloud (Ash Ambush)
// One billowing body of ash, worked out as a field of overlapping puffs on 2x2 cells and drawn in bands: near-black
// in its folds, charcoal, ash grey, and pale only on the tops the light reaches (from the upper left). It boils up
// from the jackal's feet as it whirls (x0), rolls up to the hero (to x1, between tA and tB on the fight clock: its
// leading puffs first, the rest strung out behind and catching up), stands there churning while the jackal strikes
// out of it, and tears apart into rags where it stands once the jackal has gone.
// e: x0, x1, y, tA, tB, t0, life, grow (seconds to full), fade (seconds to clear), seed, v (the jackal, for its eyes).
const AJ_LAIR = 0.84;          // how far over the cloud stops (the adv of the poses that lie up in it)
const AJ_ASH = [[0.66, '#a59a90', 1], [0.52, '#756b66', 1], [0.38, '#514848', 1], [0.25, '#383135', 1], [0.12, '#262126', 1], [0.0, '#18151a', 1]];
const AJ_ASH_RGBA = AJ_ASH.map(([lim, col, op]) => { const n = parseInt(col.slice(1), 16); return [lim, ((Math.round(op * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0]; });
// smooth value noise 0..1 from hashed lattice points (never Math.random)
function ajNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function ajCloudField(e, dt, t) {
  const W = 176, Hh = 104, mid = lerp(e.x0, e.x1, smooth((t - e.tA - 0.06) / (e.tB - e.tA))), fy = e.y + 3;
  const x0 = Math.round(mid - W / 2), y0 = Math.round(fy - Hh + 6), w = W >> 1, h = Hh >> 1, F = new Float32Array(w * h);
  const grow = e.grow || 0.5, fadeK = clamp((dt - (e.life - (e.fade || 0.7))) / (e.fade || 0.7), 0, 1), n = 46;
  const P = [];
  for (let i = 0; i < n; i++) {
    const hh = j => hash2(i, j, e.seed), late = hh(1) * grow * 0.7, a = dt - late;
    if (a <= 0) continue;
    const k = easeOut(clamp(a / (grow * 0.6), 0, 1)), ang = hh(2) * TAU;
    // its place in the cloud: a low wide heap, a few big billows and many small ones round them
    const big = hh(9) * hh(11), tx = (hh(3) - 0.5) * (78 - big * 30), ty = -7 - hh(4) * 54 * (1 - 0.5 * Math.abs(tx) / 39);
    // rolling over: the puffs at its front go first, the ones behind lag and catch up
    const lag = (0.5 + tx / 78) * 0.16 + hh(12) * 0.1, cx = lerp(e.x0, e.x1, smooth((t - e.tA - lag) / (e.tB - e.tA)));
    // churning: each turns about its own place, the upper ones wider; kicked up from round its feet as it forms
    const ch = a * (1.6 + hh(5) * 1.8), cr = 2.5 + 4.5 * hh(13) * (-ty / 60);
    let x = lerp((hh(6) - 0.5) * 20, tx, k) + Math.sin(ch + ang) * cr, y = lerp(-2, ty, k) + Math.cos(ch * 0.8 + ang) * cr * 0.6 - fadeK * (8 + hh(7) * 18);
    x += fadeK * (8 + hh(8) * 16);
    const r = (5 + big * 13 + hh(9) * 4) * (0.35 + 0.65 * k) * (1 + fadeK * 0.3);
    P.push([cx + x, fy + y, r, 1 - fadeK * (0.5 + 0.5 * hh(10))]);
  }
  // (2026-12-06, refilmed) The puffs used to be lit one by one as balls, which read as a heap of grey boulders. Now
  // they only make a density; churning smoke noise eats into it (rising, so its edges tear into wisps that climb
  // and curl), and the light comes from the density itself: lit where it thins toward the upper left, in shadow
  // under its folds. One body of smoke, never separate balls.
  const sq = Math.floor(dt * 12) / 12;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = x0 + 2 * i + 1, py = y0 + 2 * j + 1;
    let d = 0;
    for (const [bx, by, r, I] of P) {
      const dx = (px - bx) / r, dy = (py - by) / (r * 0.82), q2 = dx * dx + dy * dy;
      if (q2 < 1) d += (1 - q2) * (1 - q2) * I;
    }
    // the smoke's churn: two octaves of noise drifting up and back, stretched upward so the tears are wisps
    const n = ajNoise((px - mid) * 0.07 + sq * 0.5, (py - fy) * 0.05 + sq * 1.4, e.seed) * 0.65
      + ajNoise((px - mid) * 0.16 - sq * 0.8, (py - fy) * 0.12 + sq * 2.6, e.seed + 9) * 0.35;
    d *= 0.3 + 1.4 * n;
    // the floor flattens its foot; tatters as it clears
    if (py > fy + 2) d *= 0.4;
    if (fadeK > 0) d -= fadeK * 0.8 * (0.3 + n);
    F[j * w + i] = 1 - Math.exp(-Math.max(0, d) * 1.8);
  }
  const Lt = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = F[j * w + i], ul = F[Math.max(0, j - 2) * w + Math.max(0, i - 2)], dn = F[Math.min(h - 1, j + 2) * w + i];
    Lt[j * w + i] = clamp((c - ul) * 2.4, -0.6, 0.8) - clamp((c - dn) * 1.2, 0, 0.4) * 0.5;
  }
  return { F, Lt, w, h, x0, y0, W, Hh };
}
FX_KINDS.ajCloud = (q, e, u, dt, t) => {
  // (2026-12-22) in front of it only while it hides in there: when it comes out to bite it is drawn over the ash, all of it (only its nose showed)
  e.hitBehind = e.v && e.v.p && (e.v.p.hide || 0) < 0.5 && dt > 0.3 ? e.v.u : null;
  const { F, Lt, w, h, x0, y0, W, Hh } = ajCloudField(e, dt, t);
  const S = ajCloudScratch(W, Hh), img = S.cx.createImageData(W, Hh), px = new Uint32Array(img.data.buffer), last = AJ_ASH_RGBA.length - 1;
  for (let y = 0; y < Hh; y++) {
    const j = Math.min(h - 1, y >> 1);
    for (let x = 0; x < W; x++) {
      const i = Math.min(w - 1, x >> 1), d = F[j * w + i];
      // its edge thins out: see-through in fixed steps, then a dither (soft, never a hard outline)
      if (d < 0.1 || (d < 0.3 && bayer(x + x0, y + y0) < (0.3 - d) / 0.2)) continue;
      // lit where it thins toward the upper left; dark in its folds and underneath
      const v2 = 0.27 + Lt[j * w + i] * 0.75 + d * 0.06 - (y / Hh) * 0.18 + (bayer(x + x0, y + y0) - 0.5) * 0.08;
      let c = AJ_ASH_RGBA[last][1];
      for (const [lim, col] of AJ_ASH_RGBA) if (v2 >= lim) { c = col; break; }
      const op = d < 0.4 ? 0x80 : d < 0.6 ? 0xc0 : 0xff;
      px[y * W + x] = ((c & 0x00ffffff) | (op << 24)) >>> 0;
    }
  }
  S.cx.putImageData(img, 0, 0);
  q.drawImage(S.cv, 0, 0, W, Hh, x0, y0, W, Hh);
  // its eyes in the ash before it strikes: two ember points where its head really is
  const v = e.v;
  if (v && v.p && (v.p.hide || 0) > 0.45 && (v.p.fire || 0) > 0.5) {
    const fl = v.flip ? -1 : 1, E = ajEyes(v.p), blink = Math.floor(t * 12) % 9 === 0;
    if (!blink) E.forEach((s, k) => { const x = Math.round(v.x + s.x * fl), y = Math.round(v.y + v.lift + s.y); q.fillStyle = AJ_EMBER[k ? 2 : 4]; q.fillRect(x, y, k ? 1 : 2, 1); if (!k) { q.fillStyle = AJ_EMBER[1]; q.fillRect(x - 1, y + 1, 4, 1); } });
  }
};
function ajCloudScratch(W, H) {
  const S = ajCloudScratch.s || (ajCloudScratch.s = { cv: document.createElement('canvas'), w: 0, h: 0 });
  if (S.w < W || S.h < H) { S.w = Math.max(S.w, W); S.h = Math.max(S.h, H); S.cv.width = S.w; S.cv.height = S.h; S.cx = S.cv.getContext('2d'); }
  return S;
}
// a puff of ash flung from its jaws into his face (the low snap: Blind): a small knot of the same ash, thrown,
// spreading and tearing apart
FX_KINDS.ajFling = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.18, 0, 1)), cx = lerp(e.x0, e.x1, k), cy = lerp(e.y0, e.y1, k) - dt * 6;
  const sm = e.small || 1;
  for (let i = 0; i < 7; i++) {
    const hh = j => hash2(i, j, e.seed), r = (3 + hh(1) * 4) * (0.5 + dt * 2.2) * sm, x = cx + (hh(2) - 0.5) * 18 * (0.4 + dt * 2) * sm, y = cy + (hh(3) - 0.5) * 12 * (0.4 + dt * 2) * sm;
    for (let yy = -Math.ceil(r); yy <= Math.ceil(r); yy++) for (let xx = -Math.ceil(r); xx <= Math.ceil(r); xx++) {
      const d = Math.hypot(xx, yy * 1.2) / r, hx = Math.round(x + xx), hy = Math.round(y + yy);
      if (d > 1 || hash2(hx, hy, e.seed + i) < u * 1.25 - 0.15 + d * 0.3) continue;
      fxPx(q, hx, hy, AJ_ASH[yy < -r * 0.3 ? 0 : d > 0.7 ? 3 : 1][1]);
    }
  }
};

// ---------------------------------------------------------------- the yip, and its Haste
// Each yip coughs a knot of ash out of its jaws (ajFling, thrown up and ahead). The last cackle sets its fur alight
// for a moment: one low sheet of fire along its spine from its shoulders to the root of its tail (skBlaze, a single
// body, its top torn into wisps and blown back), which sinks back into the fur and leaves the smoke off it glowing.
// e: v (the jackal), t0, life, seed.
FX_KINDS.ajFlare = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.p || v.u.down) return;
  const R = ajRig(v.p), yaw = v.p.yaw || 0, fl = v.flip ? -1 : 1;
  const at = (x, y) => { const s = ajScreen(R.T, R.B(x, y), 0, yaw); return [v.x + s.x * fl, v.y + v.lift + s.y]; };
  const L = [at(10, -32), at(2, -32.5), at(-7, -32), at(-16, -30.5)];
  // it runs back along the spine from the shoulders as it catches, burns, and dies from the shoulders back
  const head = clamp(dt / 0.16, 0, 1), tail = clamp((dt - (e.life - 0.34)) / 0.3, 0, 1), I = Math.min(1, dt / 0.08) * (1 - 0.5 * tail);
  const xs = L.map(p => p[0]), ys = L.map(p => p[1]), x0 = Math.round(Math.min(...xs) - 10), x1 = Math.round(Math.max(...xs) + 22), y1 = Math.round(Math.max(...ys) + 3), y0 = y1 - 40;
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    let best = 0;
    for (let i = 0; i < 3; i++) {
      const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), s = (i + k) / 3;
      if (s > head || s < tail) continue;
      const d = Math.hypot(x - a[0] - dx * k, (y - a[1] - dy * k) * 1.3);
      if (d < 2.6) best = Math.max(best, I * (1 - d / 2.6) * (0.85 + 0.3 * Math.sin(s * 9 + 1)));
    }
    return best;
  }, { len: 15 * (1 - 0.5 * tail), wind: 0.22 * (e.dir || 1), seed: e.seed, t });
};

// ---------------------------------------------------------------- struck: tufts of sooty fur and a puff of its smoke
FX_KINDS.ajTuft = (q, e, u, dt) => {
  const C = ['#0c0b0d', '#2a2526', '#5a4e48', '#8a7e74'];
  for (let i = 0; i < e.n; i++) {
    const a = dt - hash2(i, e.seed, 1) * 0.05;
    if (a < 0) continue;
    const vx = e.dir * (30 + hash2(i, e.seed, 2) * 60), vy = -30 - hash2(i, e.seed, 3) * 50;
    // fur floats: it slows fast and drifts down, swinging
    const k = (1 - Math.exp(-a * 5)) / 5, x = e.x + vx * k + Math.sin(a * 8 + i) * 2, y = Math.min(e.floorY, e.y + vy * k + 30 * a * a);
    if (a > e.life * 0.6 && hash2(i, Math.floor(a * 16), e.seed) < (a / e.life - 0.6) * 2.5) continue;
    const X = Math.round(x), Y = Math.round(y), f = Math.floor(a * 10 + i) % 3;
    fxPx(q, X, Y, C[1]); fxPx(q, X + (f === 0 ? 1 : 0), Y + (f === 1 ? 1 : 0), C[i % 2 ? 2 : 3]);
    if (f === 2) fxPx(q, X - 1, Y + 1, C[0]);
  }
};

// ---------------------------------------------------------------- set off as its moves play (view.js asks every enemy's art)
ART.jackal.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target);
  ajSmokeOn(av, t);
  const P = ART.jackal.poses;
  // Ash Ambush: the whirl kicks the cloud up, it rolls up to him and stops, and tears apart there once the jackal has gone
  if (a.id === 'ajAsh') {
    const b0 = a.blows[0], T0 = b0.L - 1.22, last = a.blows[a.blows.length - 1], st = V.strikeAt(a);
    if (due('cloud', T0)) {
      const xw = lerp(a.actor.x, st.x, P.ajWhirl1.adv), xl = lerp(a.actor.x, st.x, AJ_LAIR) + dir * 12;
      Fx.kind('ajCloud', { x0: xw, x1: xl, y: lerp(a.actor.y, st.y, 0.7), tA: b0.L - 0.5, tB: b0.L - 0.14, v: av, t0: T0, life: (last.L - T0) + 1.0, grow: 0.55, fade: 0.75, seed: 17 + (a.actor.id || 0) });
      Sfx.play('ajWhirl', T0 - t);
      for (const dd of [-1, 1]) Fx.dust({ x: xw + dd * 10, y: av.y, dir: dd, n: 6, t0: T0 + 0.05 });
    }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      if (due('aj' + i, b.L)) { Fx.dust({ x: tv.x + 18, y: tv.y, dir: 1, n: 4, t0: b.L }); }
      if (i === 2 && due('fling', b.L - 0.02)) {
        const m = ajMouth(P.ajLowSnap);
        Fx.kind('ajFling', { x0: st.x + m.x * (av.flip ? -1 : 1), y0: st.y + m.y, x1: tv.x + 2, y1: tv.y - 30, t0: b.L - 0.02, life: 0.7, seed: 41 });
        Sfx.play('ajPuff', b.L - t);
      }
    });
  }
  // Dart Nip: dust off its haunches as it springs, and where it lands
  if (a.id === 'ajNip') {
    const b = a.blows[0];
    if (due('spring', b.L - 0.3)) { Fx.dust({ x: av.x + 14, y: av.y, dir: 1, n: 6, t0: b.L - 0.3 }); Sfx.play('dash', b.L - 0.3 - t); }
    if (due('land', b.L)) Fx.dust({ x: tv.x + 26, y: tv.y, dir: 1, n: 5, t0: b.L });
  }
  // Sky Pounce (more moves, Ash Jackal): grit off its feet as it springs; and as it lands nose first on him, ash
  // thrown out both ways off the floor and a jolt
  if (a.id === 'ajLeap') {
    const b = a.blows[0], st = V.strikeAt(a), xs = lerp(a.actor.x, st.x, P.plGather.adv);
    if (due('spring', b.L - 0.34)) { for (const dd of [-1, 1]) Fx.dust({ x: xs + dd * 6, y: av.y, dir: dd, n: 5, t0: b.L - 0.34 }); }
    if (due('dive', b.L - 0.14)) Sfx.play('ajDiveYelp', b.L - 0.14 - t);
    if (!(a.done && a.bi < 1) && due('land', b.L)) {
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 12, y: tv.y, dir: dd, n: 7, t0: b.L });
      V.shake = { t0: b.L, amp: 3.5, dir: 0, down: true, len: 0.28 };
      V.lights.push({ x: tv.x, y: tv.y - 24, r: 34, col: [255, 140, 60], a: 0.2, t0: b.L, life: 0.18 });
      Sfx.play('ajSlam', b.L - t);
    }
  }
  // Hamstring: grit kicked up under it each time it darts in
  if (a.id === 'ajHam') a.blows.forEach((b, i) => { if (!(a.done && i >= a.bi) && due('h' + i, b.L - 0.03)) Fx.dust({ x: tv.x + 30, y: tv.y, dir: 1, n: 3, t0: b.L - 0.03 }); });
  // Cackling Yip: each yip coughs ash from its jaws; at the cackle its fur catches (its Haste)
  if (a.id === 'ajYip') {
    [[0.36, 'ajYip1'], [0.6, 'ajYip2'], [0.98, 'ajYip3']].forEach(([at, pose], i) => {
      const T = a.t0 + at;
      if (!due('yip' + i, T)) return;
      // (refilmed 2026-12-06: the little knots of ash it coughed read as specks in the air, so the yips are sound
      // and body only; the cackle's flare is the effect)
      Sfx.play(i === 2 ? 'ajCackle' : 'ajYip', T - t);
    });
    const TH = a.t0 + 1.04;
    if (due('haste', TH)) {
      Fx.kind('ajFlare', { v: av, dir: -dir, t0: TH, life: 0.8, seed: 9 + (a.actor.id || 0) });
      V.lights.push({ follow: av, x: av.x, y: av.y - 30, r: 44, col: [255, 130, 50], a: 0.3, t0: TH, life: 0.7 });
      Sfx.play('ajHaste', TH - t);
    }
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a low snarl through the teeth before it goes
  ajSnarl(S, t) {
    S.noise(t, 0.24, { filter: 'bandpass', f0: 520, f1: 260, q: 3.5, gain: 0.12, attack: 0.03 });
    S.tone(t, 0.22, { type: 'sawtooth', f0: 150, f1: 120, gain: 0.035, attack: 0.03 });
    S.scrape(t, { dur: 0.24, f0: 900, f1: 500, q: 3, gain: 0.05, flutter: 40, peak: 0.3 });
  },
  // the jaws clapping shut
  ajSnap(S, t) {
    S.burst(t, { dur: 0.02, f: 2600, type: 'highpass', gain: 0.26 });
    S.burst(t, { dur: 0.03, f: 1600, q: 3, gain: 0.12 });
    S.tone(t, 0.05, { type: 'square', f0: 820, f1: 260, gain: 0.045, attack: 0.002 });
    S.thump(t, { f0: 160, f1: 70, dur: 0.09, gain: 0.22 });
  },
  ajYip(S, t) {
    S.burst(t, { dur: 0.02, f: 1800, q: 2, gain: 0.04, air: 0 });
    S.tone(t, 0.05, { type: 'triangle', f0: 880, f1: 1560, gain: 0.12, attack: 0.002, air: 0.4 });
    S.tone(t + 0.05, 0.08, { type: 'triangle', f0: 1560, f1: 760, gain: 0.1, air: 0.4 });
  },
  // the cackle: a run of yips falling away
  ajCackle(S, t) { for (let i = 0; i < 5; i++) { const f = 1500 - i * 140; S.tone(t + i * 0.065, 0.05, { type: 'triangle', f0: f * 0.7, f1: f, gain: 0.1 - i * 0.012, attack: 0.002, air: 0.4 }); S.burst(t + i * 0.065, { dur: 0.015, f: 2000, q: 2, gain: 0.03 - i * 0.004, air: 0 }); } },
  // ash kicked up in a whirl, swelling
  ajWhirl(S, t) {
    S.swish(t, { dur: 0.6, f0: 260, fp: 1400, f1: 700, q: 0.8, gain: 0.11, peak: 0.7, pan: 0.6 });
    S.noise(t, 0.6, { filter: 'lowpass', f0: 260, f1: 1000, gain: 0.1, attack: 0.25 });
  },
  // (more moves, Ash Jackal) Sky Pounce: a quick rush of air as it springs; a sharp high yelp as it dives; its weight
  // landing on him with a snap of jaws
  ajLeapUp(S, t) {
    S.burst(t, { dur: 0.08, f: 600, f1: 200, type: 'lowpass', gain: 0.12, air: 0.1 });
    S.thump(t, { f0: 110, f1: 60, dur: 0.06, gain: 0.1 });
    S.swish(t + 0.06, { dur: 0.32, f0: 600, fp: 1800, f1: 1500, q: 1.2, gain: 0.08, peak: 0.8, pan: 0.4 });
  },
  ajDiveYelp(S, t) {
    S.tone(t, 0.12, { type: 'triangle', f0: 1200, f1: 1900, gain: 0.1, air: 0.4 });
    S.tone(t + 0.1, 0.06, { type: 'triangle', f0: 1900, f1: 900, gain: 0.08, air: 0.4 });
    S.swish(t, { dur: 0.2, f0: 2400, fp: 1800, f1: 700, q: 1.4, gain: 0.07, peak: 0.25, pan: 0.5 });
  },
  ajSlam(S, t) {
    S.burst(t, { dur: 0.02, f: 2600, type: 'highpass', gain: 0.2 });
    S.burst(t, { dur: 0.16, f: 900, f1: 200, type: 'lowpass', gain: 0.2 });
    S.thump(t, { f0: 110, f1: 45, dur: 0.18, gain: 0.3 });
    S.debris(t + 0.02, 3, 0.1, 1200, 2400, 0.03);
  },
  ajPuff(S, t) {
    S.burst(t, { dur: 0.3, f: 1200, f1: 240, type: 'lowpass', gain: 0.14 });
    S.noise(t, 0.35, { filter: 'bandpass', f0: 2000, f1: 900, q: 0.8, gain: 0.03, attack: 0.02 });
  },
  ajHaste(S, t) {
    S.tone(t, 0.32, { type: 'sine', f0: 420, f1: 1700, gain: 0.05, attack: 0.05 });
    S.swish(t, { dur: 0.32, f0: 1800, fp: 5500, f1: 6000, q: 1, gain: 0.05, peak: 0.85, pan: 0.4 });
  },
});

// its numbers: ember on ash, leaning back like its ears
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.jackal = {
  slant: -0.28, line: '#140806', drop: '#3a1810',
  fill: ['#fff2e0', '#ffd8a0', '#ffa04a', '#c85e1e', '#4e2414'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, ears and tail drag
smoothArt(ART.jackal, { lag: { ear: 0.05, earN: 0.05, earF: 0.06, tail: 0.07, tailC: 0.08 }, hold: { crouch: 1, head: 3, lean: 1 } });
