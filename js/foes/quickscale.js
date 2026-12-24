'use strict';
// The Quickscale (area 1's rare runaway, plan 30 section 11): how it is drawn and how it moves. Its rules are in
// js/foes/quickscale-moves.js, its effects and sounds in js/foes/quickscale-fx.js.
//
// The design: a small skink, low and long, nervous. Near-black, its hide in tight small scales; a wedge of a head with
// a bead of an eye; four short legs splayed out to the sides, elbows up, long thin toes; a tail as long as its body.
// Its one accent: a band of quicksilver scales down its back from the neck to halfway along the tail. Still, they lie
// flat and go dull, near the black of the rest; when it darts they stand up and flash, a glint running down them.
// It moves like a lizard: still, still, then a dart so fast its legs blur, and a dead stop. Its head flicks round in
// little jerks; its tongue tastes the air; its tail curls and twitches at the tip.
//
// Its own skeleton (build units from the feet: x forward, y down, z toward the viewer; drawn facing left, QS_S times):
//  - the body pitches about the middle of its back (lean: nose up +), rolls about its spine (tumble: degrees, the fall
//    turns it belly up), bends side to side as it runs (the spine's wave), is lifted off the floor by rise and pressed to
//    it by crouch; bx slides it over its feet;
//  - each leg goes out sideways from the shoulder or hip to an elbow held up beside the body, then down to the foot,
//    four toes spread on the floor. Feet stay planted and step with gait (the distance it has run, js below); scr
//    churns them in place (scrabbling for a grip); loose takes them off the floor with the body (thrown, rolled);
//  - the head turns on its own: head (nose up +) and hyaw (degrees, toward the viewer +); tongue flicks out;
//  - the tail: twelve links from the hips, lying on the floor, swung side to side (tail, degrees), curled toward the
//    tip (curl), its end lifted (tailUp), swinging after the body on its own (a spring, in state);
//  - its back: flash (0 dull and flat, 1 up and shining), and a glint that runs down it as it moves.
// Pose channels: ox oz (its own place on the floor: art pixels forward toward the hero, and toward the viewer; applied
// in state, so its darts are its own and not the engine's strike point) bx rise crouch lean tumble head hyaw jaw tongue
// tail curl tailUp run scr loose kick flash yaw bend q

const QS_S = 1.9, QS_Y0 = -2.5;          // drawn this many times its build size; the height of its spine
const QS_KIT = {
  tilt: 0.5,
  pal: {
    hide: [['#030304', '#08080b', '#0f1014', '#17191f', '#22252d', '#30343f', '#424856'], 'body', 3],
    belly: [['#09090b', '#121217', '#1c1d23', '#292b33', '#383b46'], 'body', 3],
    back: [['#0c0e14', '#1a1e28', '#2c3240', '#465064', '#6c7a94', '#9eaec8'], 'iron', 3],
    claw: [['#020203', '#08080b', '#121318', '#1e2028', '#2e313b'], 'iron'],
  },
  light: { eye: '#e8f2ff', glow: '#bcd0ec' },
};
// the quicksilver: dull blue-grey to white
const QS_SILVER = ['#1c2230', '#2e3648', '#4a566e', '#76869e', '#a6b6cc', '#d2deec', '#ffffff'].map(PK);
const QS_SCALE = ['#050507', '#0c0d11', '#15171d', '#20232b', '#2e323d', '#3e4452'].map(PK);
const QS_TOE = PK('#1a1c22'), QS_TOE2 = PK('#2c2f38'), QS_TONGUE = PK('#4a2230'), QS_TONGUE2 = PK('#6e3446'), QS_NOSE = PK('#020203');

const QS_BASE = { ox: 0, oz: 0, bx: 0, rise: 0, crouch: 0, lean: 0, tumble: 0, head: 0, hyaw: 0, jaw: 0, tongue: 0, tail: 0, curl: 0, tailUp: 0,
  run: 0, scr: 0, loose: 0, kick: 0, flash: 0.25, yaw: 16, bend: 0, q: 0, gait: 0 };
const qsP = o => Object.assign({}, QS_BASE, o);
const QS_POSES = {
  // standing by: low, turned a little toward the camera, head up; never quite still
  idle: qsP({}),
  home: qsP({}),
  // ---- Dart: a coil; out at an angle toward the viewer and forward, legs a blur, scales up and flashing; a dead stop
  // (it skids a pixel past); a head flick; it whips round toward the camera and darts back past home; stops; turns back
  dtSet: qsP({ crouch: 0.3, lean: -3, head: -2, tail: 14, curl: 0.3, flash: 0.45, yaw: 22 }),
  dtOut: qsP({ ox: 38, oz: 16, run: 1, lean: -2, head: -3, tail: -18, curl: 0.1, flash: 1, yaw: 38, bend: 1 }),
  dtOutS: qsP({ ox: 41, oz: 17, run: 0, crouch: 0.2, lean: 1, head: 2, tail: 22, curl: 0.5, flash: 0.8, yaw: 34 }),
  dtFrz: qsP({ ox: 41, oz: 17, crouch: 0.1, lean: 3, head: 6, hyaw: 26, tail: 12, curl: 0.4, flash: 0.35, yaw: 30 }),
  dtTurn: qsP({ ox: 40, oz: 16, crouch: 0.3, lean: 0, head: 0, hyaw: 10, tail: -36, curl: 0.2, flash: 0.9, yaw: 140, bend: -1 }),
  dtBack: qsP({ ox: -8, oz: -3, run: 1, lean: -2, head: -2, tail: 16, flash: 1, yaw: 196, bend: 1 }),
  dtBackS: qsP({ ox: -10, oz: -3, run: 0, crouch: 0.2, lean: 1, head: 2, tail: -20, curl: 0.5, flash: 0.7, yaw: 192 }),
  dtLook: qsP({ ox: -10, oz: -3, lean: 2, head: 6, hyaw: -24, tail: -10, curl: 0.4, flash: 0.4, yaw: 186 }),
  // ---- Look About: up on its front legs; the head flicks round in jerks (the viewer, the sky, the party); the tongue
  // tastes the air; down again
  lkRear: qsP({ lean: 13, bx: -0.6, rise: 0.4, head: 4, tail: 6, curl: 0.5, flash: 0.35, yaw: 20 }),
  lkL: qsP({ lean: 14, bx: -0.6, rise: 0.4, head: 6, hyaw: 44, tail: 10, curl: 0.6, flash: 0.4, yaw: 22 }),
  lkUp: qsP({ lean: 16, bx: -0.7, rise: 0.5, head: 26, hyaw: 6, tail: 4, curl: 0.6, flash: 0.45, yaw: 20 }),
  lkP: qsP({ lean: 14, bx: -0.6, rise: 0.4, head: 2, hyaw: -34, tail: -6, curl: 0.5, flash: 0.4, yaw: 12 }),
  lkTongue: qsP({ lean: 14, bx: -0.6, rise: 0.4, head: 0, hyaw: -30, jaw: 0.3, tongue: 1, tail: -8, curl: 0.5, flash: 0.4, yaw: 12 }),
  lkDown: qsP({ lean: 1, head: 0, hyaw: -8, tail: 8, curl: 0.3, flash: 0.3, yaw: 16 }),
  // ---- Freeze: pressed to the floor, legs splayed, head down, scales flat and dull; dead still; one twitch of the tail
  fzFlat: qsP({ crouch: 0.45, lean: -4, head: -6, hyaw: 0, tail: 2, curl: 0.1, flash: 0.05, yaw: 14 }),
  fzFlat2: qsP({ crouch: 0.5, lean: -5, head: -8, tail: 0, curl: 0.05, flash: 0, yaw: 14 }),
  fzTwitch: qsP({ crouch: 0.5, lean: -5, head: -8, hyaw: 10, tail: 8, curl: 1, tailUp: 2, flash: 0.15, yaw: 14 }),
  // ---- Bolt: its scales stand up and flare; it whips round to the right, away from the party; its feet scrabble on
  // the spot (no grip, the grit flies); they catch, and it is gone off the side of the stage in a streak
  blUp: qsP({ crouch: -0.2, lean: 7, rise: 0.3, head: 10, hyaw: -20, tail: 18, tailUp: 2.5, curl: 0.7, flash: 1.3, yaw: 18 }),
  blUp2: qsP({ crouch: -0.2, lean: 8, rise: 0.3, head: 12, hyaw: 30, tail: 22, tailUp: 3, curl: 0.8, flash: 1.2, yaw: 22 }),
  blTurn: qsP({ crouch: 0.2, lean: -2, head: -2, hyaw: 0, tail: -30, curl: 0.2, flash: 1.1, yaw: 150, bend: -1 }),
  blTurnS: qsP({ crouch: 0.3, lean: -4, head: -4, tail: 20, curl: 0.2, flash: 1.1, yaw: 172, bend: 0.6 }),
  blScrab: qsP({ ox: 1, crouch: 0.35, lean: -6, bx: 0.8, head: -6, tail: -12, scr: 1, flash: 1.1, yaw: 176, bend: 0.4 }),
  blScrab2: qsP({ ox: -3, crouch: 0.35, lean: -6, bx: 1, head: -6, tail: 14, scr: 1, flash: 1.15, yaw: 178, bend: -0.4 }),
  blGo: qsP({ ox: -34, crouch: 0.2, lean: -4, head: -4, tail: -6, run: 1, scr: 0.3, flash: 1.2, yaw: 180, bend: 1 }),
  blGone: qsP({ ox: -340, crouch: 0.2, lean: -3, head: -3, tail: 8, run: 1, flash: 1, yaw: 182, bend: 1 }),
  // ---- caught: thrown up and over onto its back, legs in the air, a kick or two, curled; its scales dull
  flHit: qsP({ rise: 1.2, lean: 10, head: 16, hyaw: -20, tail: 30, curl: 0.8, loose: 0.6, flash: 1.3, yaw: 20 }),
  flPop: qsP({ ox: -5, rise: 7, lean: 18, tumble: 100, head: 20, tail: 34, curl: 1, loose: 1, kick: 1, flash: 0.9, yaw: 24 }),
  flLand: qsP({ ox: -9, rise: 0.6, lean: 2, tumble: 180, head: 8, tail: 10, curl: 0.4, loose: 1, kick: 1, flash: 0.6, yaw: 22 }),
  flBounce: qsP({ ox: -10, rise: 1.6, lean: -3, tumble: 168, head: 4, tail: 18, curl: 0.6, loose: 1, kick: 0.8, flash: 0.5, yaw: 22 }),
  flLie: qsP({ ox: -11, rise: 0.6, lean: 0, tumble: 180, head: -4, hyaw: 10, tail: 6, curl: 0.5, loose: 1, kick: 0.4, flash: 0.3, yaw: 22 }),
  flCurl: qsP({ ox: -11, rise: 0.6, lean: 1, tumble: 182, head: -8, hyaw: 16, tail: 18, curl: 1.2, loose: 1, kick: 0, flash: 0.1, yaw: 22 }),
  down: qsP({ ox: -11, rise: 0.6, lean: 1, tumble: 182, head: -8, hyaw: 16, tail: 18, curl: 1.2, loose: 1, kick: 0, flash: 0.1, yaw: 22 }),
  // ---- on its way in (ARRIVE): from past the right of the stage in two darts, a stop between, a head flick each time
  arOff: qsP({ ox: -330, run: 1, lean: -2, flash: 1, yaw: 0, bend: 1 }),
  arDash: qsP({ ox: -70, oz: -6, run: 1, lean: -2, head: -2, tail: 10, flash: 1, yaw: 4, bend: -1 }),
  arStop: qsP({ ox: -66, oz: -6, run: 0, crouch: 0.2, lean: 2, head: 4, tail: -22, curl: 0.5, flash: 0.6, yaw: 6 }),
  arFlick: qsP({ ox: -66, oz: -6, lean: 4, head: 8, hyaw: 34, tail: -14, curl: 0.5, flash: 0.4, yaw: 8 }),
  arDash2: qsP({ ox: 3, oz: 1, run: 1, lean: -2, head: -2, tail: -16, flash: 1, yaw: 26, bend: 1 }),
  arStop2: qsP({ ox: 0, oz: 0, run: 0, crouch: 0.2, lean: 2, head: 4, hyaw: -10, tail: 20, curl: 0.5, flash: 0.6, yaw: 20 }),
};

// ---------------------------------------------------------------- the skeleton
// Where its parts are for a pose: 3D points in build units (x forward, y down, z toward the viewer).
function qsRig(p) {
  const rise = p.rise || 0, cr = p.crouch || 0, bx = p.bx || 0, lean = (p.lean || 0) * D2R, cl = Math.cos(lean), sl = Math.sin(lean);
  const rl = (p.tumble || 0) * D2R, cro = Math.cos(rl), sro = Math.sin(rl), loose = clamp(p.loose || 0, 0, 1);
  const run = clamp(p.run || 0, 0, 1), scr = clamp(p.scr || 0, 0, 1), q = p.q || 0;
  const ph = (p.gait || 0) * TAU + scr * q * TAU * 11;          // (scrabbling: churning fast on the spot)
  const bend = (p.bend || 0) * run, wave = x => Math.sin(ph + x * 0.32) * 0.9 * Math.max(run, scr * 0.6) + bend * 0.04 * x * x * 0.1;
  const Y0 = QS_Y0, PV = { x: -1, y: Y0 };
  // a point of the body: rolled about its spine, bent side to side, pitched about the middle of its back, lifted
  const W = (x, y, z) => {
    const yy = Y0 + (y - Y0) * cro - z * sro, zz = (y - Y0) * sro + z * cro + wave(x);
    const dx = x - PV.x, dy = yy - PV.y;
    return { x: PV.x + dx * cl + dy * sl + bx, y: PV.y - dx * sl + dy * cl + cr - rise, z: zz };
  };
  // the head: from the neck, pitched (head: nose up +, plus some of the body's lean) and turned (hyaw) on its own
  const N = W(10.0, Y0 - 0.3, 0), ha = ((p.head || 0) + (p.lean || 0) * 0.5) * D2R, hy = (p.hyaw || 0) * D2R;
  const H = (x, y, z) => {
    const x1 = x * Math.cos(ha) + y * Math.sin(ha), y1 = -x * Math.sin(ha) + y * Math.cos(ha);
    const yy = y1 * cro - z * sro, zz = y1 * sro + z * cro;
    return { x: N.x + x1 * Math.cos(hy) - zz * Math.sin(hy), y: N.y + yy, z: N.z + x1 * Math.sin(hy) + zz * Math.cos(hy) };
  };
  // legs: shoulder or hip, the elbow out to the side held up, the foot on the floor (or with the body, loose)
  const A = 2.1 * Math.max(run, scr), Lh = 1.3 * Math.max(run, scr);
  const leg = (x0, side, o, front) => {
    const top = W(x0, Y0 + 0.3, side * 1.5), sx = A * Math.sin(ph + o) - scr * 1.1 * ((ph + o) / TAU % 1), lift = Math.max(0, Math.cos(ph + o)) * Lh;
    const planted = { x: x0 + (front ? 1.2 : -0.8) + sx + bx * 0.4, y: -lift, z: side * (4.2 + (p.crouch || 0) * 1.4) };
    const kk = (p.kick || 0) * Math.sin(q * 19 + o * 2 + side), fl = W(x0 + (front ? 1.8 : -1.4) + kk * 0.8, Y0 + 2.6 + kk * 0.6, side * 3.8);
    const foot = { x: lerp(planted.x, fl.x, loose), y: lerp(planted.y, fl.y, loose), z: lerp(planted.z, fl.z, loose) };
    const elb = { x: lerp(top.x, foot.x, 0.5), y: Math.min(top.y + 0.7, foot.y - 0.6) + 0.3 * (p.crouch || 0), z: lerp(top.z, foot.z, 0.75) };
    if (loose > 0) { const e2 = W(x0 + (front ? 0.9 : -0.6), Y0 + 1, side * 3.2); elb.x = lerp(elb.x, e2.x, loose); elb.y = lerp(elb.y, e2.y, loose); elb.z = lerp(elb.z, e2.z, loose); }
    // four toes, spread forward and out (the hind feet's longer, pointing out and back)
    const toes = [-1.1, -0.35, 0.35, 1.1].map((k, i) => {
      const a = (front ? 0.25 : -0.55) * side + k * 0.55, L = front ? 1.3 + (i === 2 ? 0.4 : 0) : 1.6 + (i === 2 ? 0.6 : 0);
      const dx = Math.cos(a) * L * (front ? 1 : -0.4 + (i > 1 ? 1.1 : 0.6)), dz = Math.sin(a) * L;
      return loose > 0.5 ? { x: foot.x + dx * 0.7, y: foot.y - 0.6, z: foot.z + dz * 0.6 } : { x: foot.x + dx, y: Math.min(0, foot.y), z: foot.z + dz };
    });
    return { top, elb, foot, toes };
  };
  const legs = { fN: leg(5.6, 1, 0, true), fF: leg(5.6, -1, Math.PI, true), hN: leg(-5.2, 1, Math.PI, false), hF: leg(-5.2, -1, 0, false) };
  // the tail: twelve links from the hips, down to the floor and along it, swung side to side, curling at the end
  const tail = [W(-7.4, Y0 + 0.1, 0)], tA = (p.tail || 0) * D2R, cu = p.curl || 0, tu = p.tailUp || 0;
  let ang = Math.PI + 0.35, side = 0;
  for (let i = 0; i < 12; i++) {
    const k = i / 11, last = tail[i];
    ang = Math.PI + Math.max(-0.04, 0.36 - i * 0.12) - (tu * 0.05 * k * k * 6) * (i > 6 ? 1 : 0.2);
    side = tA * (0.25 + k * 0.6) + cu * k * k * 1.4 + Math.sin(ph + 1.5 - i * 0.55) * 0.18 * Math.max(run, scr) * k;
    const L = 1.95, hx = Math.cos(ang) * L, hy = -Math.sin(ang) * L;
    const n = { x: last.x + hx * Math.cos(side), y: last.y + hy, z: last.z + hx * -Math.sin(side) * -1 };
    if (loose < 0.5 && n.y > -0.55) n.y = -0.55;
    tail.push(n);
  }
  return { W, H, N, legs, tail, loose };
}

// a rig point as it lands on the screen (art pixels from the feet), turned by yaw as the sculptor turns it
function qsScreen(q, yaw, tilt = QS_KIT.tilt) {
  const sx = -q.x * QS_S, sy = q.y * QS_S, d = q.z * QS_S, c = Math.cos(yaw * D2R), n = Math.sin(yaw * D2R), rx = sx * c + d * n, ry = -sx * n + d * c;
  return { x: rx, y: ry * tilt + sy - d * tilt };
}

ART.quickscale = {
  rest: 'idle', hz: 60, facing: 'left', poses: QS_POSES, mass: 0.35, ownFall: true, tagDown: -10,          // (its name and icons a little higher over so low a body)
 
  hitY: 7, hitX: 10, front: 16, wide: 40, tall: 18, face: { x: -20, y: -10 },
  shoulder: () => ({ x: -8, y: -8 }),
  // struck (a blow it slipped, or the one that catches it): flung up and sideways, head thrown back, tail lashing
  hurt: h => ({ rise: 1.4, lean: 12, head: 18, hyaw: -24, tail: 32, curl: 0.9, flash: 1.3, loose: 0.3 }),
  // Standing by: low and still, but never quite: the throat pulses; the head jerks to a new look every second or so
  // (a fast flick, then held); the tongue flicks out now and then; the tail tip twitches. Every few seconds it scoots
  // a step and stops. Aimed at: it presses flat, scales dull, dead still but for its eye.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 2.3;
    p.q = q;
    const n = Math.floor(q / 0.9), f = clamp((q % 0.9) / 0.07, 0, 1), look = i => (hash2(i, 3, 91) - 0.5) * 60, up = i => (hash2(i, 4, 91) - 0.4) * 14;
    p.hyaw += lerp(look(n - 1), look(n), f); p.head += lerp(up(n - 1), up(n), f);
    p.crouch += 0.06 * Math.sin(q * 9);          // (the throat's quick pulse shows as a breath in the body)
    const tk = (q + 1.3) % 3.7; p.tongue = Math.max(p.tongue, LIFE.bump(tk, 0, 0.22)); p.jaw = Math.max(p.jaw, 0.25 * p.tongue);
    const tw = (q + 0.4) % 2.3; p.curl += 0.5 * LIFE.bump(tw, 0, 0.16); p.tail += Math.sin(q * 0.6) * 6;
    const sc = (q + 2) % 5.1, s = LIFE.k(sc, 0, 0.14) * (1 - LIFE.k(sc, 0.9, 0.2));
    p.ox += 4 * s; p.run = Math.max(p.run, (sc < 0.14 || (sc > 0.9 && sc < 1.1)) ? 1 : 0); p.flash += 0.6 * LIFE.bump(sc, 0, 0.3);
    if (c.aimed) { p.crouch = 0.45; p.lean -= 4; p.head = -6; p.hyaw *= 0.2; p.flash = 0.03; p.tongue = 0; p.curl = 0.1; p.run = 0; p.ox *= 0.3; }
  },

  // its own place on the floor (ox, oz), its legs' stride from how far it has run, the tail's swing after it, and
  // gone once it has got away
  state(v, p, t, a) {
    v.x -= p.ox || 0; v.y += p.oz || 0;
    const m = v.qsM;
    if (!m || t < m.t || t - m.t > 0.3) v.qsM = { t, ox: p.ox || 0, oz: p.oz || 0, g: 0, sw: 0, sv: 0 };
    else if (t > m.t) {
      const dt = t - m.t, d = Math.hypot((p.ox || 0) - m.ox, (p.oz || 0) - m.oz), vel = ((p.ox || 0) - m.ox) / dt;
      m.g += Math.min(d / 7, dt * 13);
      // the tail swings after the body (a spring)
      const n = Math.ceil(dt * 60), h = dt / n, goal = clamp(-vel * 0.12, -40, 40);
      for (let i = 0; i < n; i++) { m.sv += ((goal - m.sw) * 70 - m.sv * 9) * h; m.sw += m.sv * h; }
      m.t = t; m.ox = p.ox || 0; m.oz = p.oz || 0;
    }
    p.gait = v.qsM.g; p.tail += v.qsM.sw;
    if (!p.q) p.q = Math.floor(t * 30) / 30;
    // (a slipped blow, js/foes/quickscale-fx.js: a hop aside, scales flaring)
    const dg = v.qsDodge;
    if (dg && t >= dg.t0 && t < dg.t0 + 0.42) { const k = (t - dg.t0) / 0.42, s = Math.sin(Math.PI * Math.min(1, k * 1.6)); v.y += dg.dz * s; v.x += dg.dx * s; p.rise += 2.4 * Math.sin(Math.PI * Math.min(1, k * 2.2)); p.flash = Math.max(p.flash, 1.2 * (1 - k)); p.yaw += dg.yaw * s; p.curl += 0.6 * s; }
    if (v.u.fled && !(a && a.actor === v.u)) v.alpha = 0;
    // (its own fall: a blow that fells it starts it; anything else that fells it, a moment later; one that got away has none)
    if (v.u.down && !v.u.fled && v.fallT === null) { if (v.qsDownT == null) v.qsDownT = t; else if (t - v.qsDownT > 0.5) { v.fallT = t; Sfx.play('down'); } }
  },

  draw(p, st, o = {}) {
    const R = qsRig(p), S = QS_S, T = q => ({ x: -q.x * S, y: q.y * S });
    scStart(st, QS_KIT, [-100, -80, 100, 20], Math.floor((p.q || 0) * 12), p.yaw || 0);
    const M = scM(), P0 = scPoint(T, QS_KIT.tilt), P = q => P0(q, q.z * S), dir = (a, b) => M.norm(M.sub(b, a));
    const fl = clamp(p.flash || 0, 0, 1.4), belly = (p.tumble || 0) > 90;
    // ---- legs, the far pair first: a thin upper limb out to the raised elbow, the forearm down to the foot
    const leg = L => {
      M.mass(P(L.top), P(L.elb), 1.0 * S, 0.75 * S, 'hide');
      M.mass(P(L.elb), P(L.foot), 0.7 * S, 0.5 * S, 'hide');
      M.ball(P(L.foot), 0.55 * S, 'claw');
    };
    leg(R.legs.hF); leg(R.legs.fF);
    // ---- the body: long and low, a little wider than it is deep (two chains side by side), the belly under it
    const Y0 = QS_Y0, sp = [[9.2, 1.45], [7.2, 1.8], [4.5, 2.0], [1, 2.15], [-2.5, 2.1], [-5.2, 1.9], [-7.4, 1.55]];
    for (const dz of [-0.6, 0.6]) for (let i = 0; i < sp.length - 1; i++) M.mass(P(R.W(sp[i][0], Y0, dz)), P(R.W(sp[i + 1][0], Y0, dz)), sp[i][1] * S, sp[i + 1][1] * S, 'hide');
    M.mass(P(R.W(6.5, Y0 + 1.15, 0)), P(R.W(-5, Y0 + 1.15, 0)), 1.25 * S, 1.2 * S, 'belly');
    // ---- the quicksilver band down its back: raised off the hide when it flashes
    const bup = 0.1 + 0.3 * Math.min(1, fl);
    for (let i = 1; i < sp.length - 1; i++) M.mass(P(R.W(sp[i][0], Y0 - sp[i][1] + 0.8 + bup, 0)), P(R.W(sp[i + 1][0], Y0 - sp[i + 1][1] + 0.8 + bup, 0)), 1.05 * S, 1.05 * S, 'back', 1.3);
    // ---- the tail, thick at the root, to a fine point
    const tl = R.tail, tR = i => Math.max(0.3, 1.55 - i * 0.11);
    for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i]), P(tl[i + 1]), tR(i) * S, tR(i + 1) * S, 'hide');
    for (let i = 0; i < 6; i++) M.mass(P({ x: tl[i].x, y: tl[i].y - tR(i) * 0.55, z: tl[i].z }), P({ x: tl[i + 1].x, y: tl[i + 1].y - tR(i + 1) * 0.55, z: tl[i + 1].z }), tR(i) * 0.55 * S, tR(i + 1) * 0.55 * S, 'back', 1.3);
    // ---- the neck and the head: a wedge, the skull rounded and broad at the cheeks, the snout narrowing to a blunt point
    M.mass(P(R.W(8.4, Y0 - 0.2, 0)), P(R.H(0.4, 0, 0)), 1.55 * S, 1.4 * S, 'hide');
    for (const dz of [-0.45, 0.45]) M.ball(P(R.H(1.2, 0, dz)), 1.45 * S, 'hide');
    M.mass(P(R.H(1.8, -0.05, 0)), P(R.H(4.9, 0.35, 0)), 1.25 * S, 0.55 * S, 'hide');
    M.mass(P(R.H(1.2, 0.75, 0)), P(R.H(4.3, 0.75 + 0.6 * (p.jaw || 0), 0)), 0.85 * S, 0.4 * S, 'belly');
    M.mass(P(R.H(0.2, -0.8, 0)), P(R.H(3.2, -0.45, 0)), 0.7 * S, 0.45 * S, 'back', 1.3);          // (the band starts on its crown)
    leg(R.legs.hN); leg(R.legs.fN);
    M.flush();

    // ---- after the flush. The hide's scales: short dense strokes laid back along the flank, lit along the top
    const S2 = (x, y, z) => P(R.W(x, y, z));
    for (let i = 0; i < 70; i++) {
      const x = -7 + hash2(i, 1, 93) * 16, a = hash2(i, 2, 93) * Math.PI - Math.PI * 0.5, r = 2.0, y = QS_Y0 - Math.sin(a) * r * 0.75, z = Math.cos(a) * r * 1.1 * (hash2(i, 6, 93) < 0.5 ? 1 : -1);
      const hi = clamp(Math.sin(a) * 0.6 + 0.4, 0, 1), b = S2(x, y, z), e = S2(x - 1, y, z), d = dir(b, e);
      M.hair(b, d, (1.2 + hash2(i, 4, 93) * 1.4) * S, QS_SCALE, 0.15 + hi * 0.65 + (hash2(i, 5, 93) - 0.5) * 0.25, 1, 0, 1.8);
    }
    // the quicksilver: a dot for each scale of the band, dull and flat at rest; up, they catch the light, and a glint
    // runs down them from the neck to the tail as it moves
    const glint = ((p.q || 0) * 2.6 + (p.gait || 0) * 0.5) % 1.6 - 0.3, tick = Math.floor((p.q || 0) * 10);
    const scale = (b, k, i, j) => {
      const g = Math.exp(-Math.pow((k - glint) / 0.1, 2)) * Math.min(1, fl), fk = hash2(i, j * 7 + tick, 95);
      if (fk < 0.25 - 0.15 * fl) return;          // (gaps: the band reads as scales, not a stripe)
      const v = 1.3 + fl * 3 + (j === 0 ? 0.7 : j === 2 ? -0.6 : 0) + g * 2.6 + (fk - 0.5) * 1.2 - (belly ? 2 : 0);
      M.dot(b, QS_SILVER[clamp(Math.round(g > 0.5 ? v : Math.min(v, 4.6)), 0, 6)], 1.6);
      if (g > 0.6 && j === 0 && i % 2 === 0) M.ember(b, '#ffffff', 0.9);
    };
    const ns = 26, rAt = x => (x > 7 ? 1.6 : x > 4 ? 1.9 : x > -5 ? 2.1 : 1.8);
    for (let i = 0; i < ns; i++) {
      const k = i / (ns - 1), x = lerp(8.8, -7.2, k), rr = rAt(x);
      for (let j = -2; j <= 2; j++) scale(S2(x, QS_Y0 - rr - 0.15 - bup + Math.abs(j) * 0.3, j * 0.55), k * 0.7, i, Math.abs(j));
    }
    if (fl > 0.6) { const at = Math.round(clamp(glint, 0, 0.99) * (ns - 1)), x = lerp(9.6, -7.2, at / (ns - 1)); M.glow(S2(x, QS_Y0 - 2.4, 0), 5 + 4 * fl, 0.1 + 0.1 * (fl - 0.6), '#d8e6ff'); }
    // the toes: long and thin, splayed on the floor
    for (const k of ['hF', 'fF', 'hN', 'fN']) { const L = R.legs[k]; L.toes.forEach((tq, i) => M.line(P(L.foot), P(tq), i % 2 ? QS_TOE2 : QS_TOE, 1.4)); }
    // the eye: a black bead with a cold catch of light; the nostril; the mouth's line
    const eo = R.H(2.3, -0.65, 1.3), eF = R.H(2.3, -0.65, -1.3), ed = (h, z) => { const a = R.H(2.3, -0.65, 0), b = R.H(2.3, -0.65, z); return { x: -(b.x - a.x), y: b.z - a.z, u: -(b.y - a.y) }; };
    M.eye(P(eo), M.norm(ed(eo, 1)), 1, 1.6, 0.25);
    M.eye(P(eF), M.norm(ed(eF, -1)), 1, 1.2, 0.15);
    M.dot(P(R.H(4.7, 0, 0.45)), QS_NOSE); M.dot(P(R.H(4.7, 0, -0.45)), QS_NOSE);
    M.line(P(R.H(1.0, 0.6, 1.1)), P(R.H(4.6, 0.55 + 0.5 * (p.jaw || 0), 0.5)), QS_SCALE[0], 1.2);
    // the tongue: out and back in a flick, forked at the end
    const tg = clamp(p.tongue || 0, 0, 1);
    if (tg > 0.05) {
      const t0 = R.H(4.8, 0.5, 0), t1 = R.H(4.8 + 3 * tg, 0.7 + 0.4 * tg, 0);
      M.line(P(t0), P(t1), QS_TONGUE, 2.4);
      if (tg > 0.5) for (const sd of [-1, 1]) M.line(P(t1), P(R.H(5.5 + 3.2 * tg, 0.4 + 0.6 * tg + sd * 0.45, sd * 0.4)), QS_TONGUE2, 2.4);
    }
    sprKeep(st, true, o.tint, '#9eb0cc');
  },
};

// ---------------------------------------------------------------- on its way in, and caught (js/view.js plays these)
ARRIVE.quickscale = {
  len: 1.95,
  keys: [[0, 'arOff', 0], [0.36, 'arDash', 0.36, 'out'], [0.42, 'arStop', 0.06, 'out'], [0.72, 'arStop', 0], [0.77, 'arFlick', 0.05, 'out'], [1.06, 'arFlick', 0],
    [1.32, 'arDash2', 0.26, 'out'], [1.38, 'arStop2', 0.06, 'out'], [1.7, 'arStop2', 0], [1.95, 'idle', 0.25]],
  cues: [[0.0, (V, v, t) => { Sfx.play('qsSkitter'); }],
    [0.4, (V, v, t) => { Sfx.play('qsStop'); qsPuff({ x: v.u.x + 64, y: v.u.y - 6, dir: -1, n: 3, t0: t }); Fx.kind('qsGlint', { x: v.u.x + 66, y: v.u.y - 18, t0: t, life: 0.3, seed: 3 }); }],
    [1.06, (V, v, t) => { Sfx.play('qsSkitter'); Fx.kind('qsTrail', { x0: v.u.x + 66, y0: v.u.y - 12, x1: v.u.x, y1: v.u.y - 9, t0: t, life: 0.4, seed: 5 }); }],
    [1.36, (V, v, t) => { Sfx.play('qsStop'); qsPuff({ x: v.u.x - 4, y: v.u.y, dir: -1, n: 3, t0: t }); Fx.kind('qsGlint', { x: v.u.x - 2, y: v.u.y - 16, t0: t, life: 0.3, seed: 6 }); }]],
};
FALL.quickscale = {
  len: 1.55, lie: 0.7,
  keys: [[0, 'flHit', 0.04, 'out'], [0.18, 'flPop', 0.16, 'out'], [0.38, 'flLand', 0.2, 'in'], [0.5, 'flBounce', 0.12, 'out'], [0.64, 'flLie', 0.14, 'in'], [1.1, 'flLie', 0], [1.55, 'flCurl', 0.45]],
  cues: [[0.0, (V, v, t) => { Sfx.play('qsCaught'); Fx.kind('qsShed', { x: v.x, y: v.u.y - 10, dir: 1, n: 14, floorY: v.u.y + 2, t0: t, life: 1.4, seed: 11 }); V.lights.push({ x: v.x, y: v.u.y - 10, r: 34, col: [214, 228, 255], a: 0.28, t0: t, life: 0.2 }); }],
    [0.38, (V, v, t) => { Sfx.play('qsThud'); qsPuff({ x: v.x - 6, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [0.5, (V, v, t) => { if (typeof View !== 'undefined') View.num(v.u, null, 0, 'CAUGHT!', 'word', t, { by: v.u }); }]],
};

// its numbers: thin, fast, leaning hard, quicksilver with a black line
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.quickscale = { slant: 0.3, line: '#06070a', drop: '#26304a', fill: ['#ffffff', '#e2eaf6', '#b4c4dc', '#8294b4', '#56668a'] };

// (smoothing pass) only the tail runs on; its darts and stops stay sharp
smoothArt(ART.quickscale, { lag: { tail: 0.05, curl: 0.06 }, hold: {} });
