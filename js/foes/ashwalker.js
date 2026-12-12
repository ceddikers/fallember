'use strict';
// THE ASHWALKER (area 2 act 1, plan 25; stand-in name): how it is drawn, how it moves, its effects and sounds. Its
// moves and kit are in js/foes/ashwalker-moves.js. Look A, "the Herder", the user's pick (2026-12-08: "a is good")
// from docs/look/foes/ashwalker-looks.png. One of the ash people.
//  - THE HAT: wide and flat, wider than the shoulders, its brim sagging at the ends, a cord with a clay bead hanging
//    off the back of it.
//  - THE MASK: fired clay, pale against everything else, cracked, with one slit across it. No face.
//  - THE COAT: long and burnt, a short mantle over the shoulders, a rope belt, the hem torn into tails.
//  - THE GLAIVE: a herding pole taller than they are. A broad cleaver of coal-iron with a hook on its back, rags
//    tied under it. Cold, its edge is a few dull red points. Lit (dragged along the ground), a body of fire hugs it.
// Dark all over with one accent: the blade's glow. Drawn the Bell Wardens' way (pixel-letter head and torso, the
// rest in code), mirrored to face the party: in a pose, x+ is toward them.
//
// Pose channels (over cast.js's):
//   pa    the pole's angle from the near hand (0 at the party, 90 down, -90 up); goes the short way round between keys
//   pk    the pole swung flat round him: 1 pointing at the party, 0 end on, -1 pointing away
//   gs    the grip slid along the pole: the pole drawn gs further out toward the blade (Ditch Leap: planted, he climbs it)
//   pz    1 the pole in front of his body, -1 behind it
//   bs    which way the edge faces: 1 the edge leads a downward cut, -1 turned over (the hook leads, or a rising cut)
//   l2    where the far hand holds the pole, from the near hand toward the blade (-99: the far hand is free)
//   lit   the fire on the blade, 0 to 1 (from the unit, awState)      puff  ash knocked off the blade (the idle)
//   hatk tail rag     the hat's cord, the coat's tails, the pole's rags: made from the body by awP, lagged
//   sx    the whole of him shifted along the floor (a shuffle step)    go gait run   the walk in

const AW_R = {
  coat: ['#0c0a0e', '#1a171d', '#2c272e', '#454046'],
  coatF: ['#08070a', '#131116', '#201c22', '#322d33'],
  hat: ['#0c0a0b', '#1f1a1b', '#38302e', '#5a4e46'],
  clay: ['#4a3428', '#8a6248', '#c09674', '#e6c8a4'],
  ember: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  coal: ['#07070a', '#15151a', '#26262e', '#42424e'],
  pole: ['#140e0a', '#2c1e14', '#4a3420', '#6c4e30'],
  rag: ['#2a2620', '#544c40', '#847a68', '#aca28c'],
  rope: ['#2a2018', '#5a4630', '#8a7050', '#b09670'],
  iron: ['#0e0e12', '#22222a', '#3c3c48', '#6a6a78'],
  boot: ['#0a0808', '#1a1412', '#2c221c', '#44362c'],
  hand: ['#1e1814', '#3c3024', '#5c4a38', '#7c6850'],
};
const AWK = { hip: 22, sh: 13, headUp: 30, thigh: 10.5, shin: 10.5, arm: [10.5, 10.5], ramps: AW_R,
  pal: { r: '#0c0a0e', R: '#1a171d', t: '#2c272e', T: '#454046', k: '#3c3024', b: '#5a4630', B: '#8a7050',
    c: '#08070a', C: '#1a171d', m: '#4a3428', M: '#8a6248', N: '#c09674', W: '#e6c8a4', x: '#6a4a36', e: '#050304', i: '#f47a1c' } };
AWK.head = [
  '................',
  '......cccc......',
  '.....cCCCCc.....',
  '....cCCCCCCc....',
  '....cCCCCCCc....',
  '...cCCCCCCCCc...',
  '...cCmMNNNNMm...',
  '...cCmNNNNWWNm..',
  '...cCmNNNNNWNM..',
  '...cCeeeeeeieM..',
  '...cCmNNNxNNNM..',
  '...cCmMNNxNNNm..',
  '...ccmMNNNxNMm..',
  '....ccmMMMMmm...',
  '...cCCccmmccCc..',
  '...cCCCCCCCCCCc.',
];
// (2026-12-13, plan 27 scene 4) the head once its mask has come off: the hood, and a smaller mask in the dark of it
AWK.head2 = [
  '................',
  '......cccc......',
  '.....cCCCCc.....',
  '....cCCCCCCc....',
  '....cCCCCCCCc...',
  '...cCCccccccCc..',
  '...cCceeeeeeCc..',
  '...cCeemNNNmec..',
  '...cCeNNWWNMec..',
  '...cCeNeNNeMec..',
  '...cCeMNNNNmec..',
  '...cceemMMmeec..',
  '...cccceeeeecc..',
  '....cccccccccc..',
  '...cCCccmmccCc..',
  '...cCCCCCCCCCCc.',
];
AWK.torso = [
  '.....tTTTTt.....',
  '...rtTTTTTTtr...',
  '..rRtTTTTTTTtRr.',
  '..rRRttTTTttRRr.',
  '..rrRRtttttRRrr.',
  '...rRtTTkTTtRr..',
  '...rRtTTTkTtRr..',
  '...rRttTTTktRr..',
  '...rRttTTTTkRr..',
  '...bBbBbBbBbBb..',
  '...rRttTTTTtRr..',
  '..rRRttTTTTtRRr.',
  '..rRRttTTTTtRRr.',
];
const AW_POLE = 27, AW_BUTT = 19, AW_TIP = 48;          // hand to the blade's base, hand to the butt, hand to the blade's tip

// ---------------------------------------------------------------- the body for a pose
function awRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: long unhurried steps
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 3 + 8 * s, go); q.fb = lerp(p.fb, -3 - 8 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 2.5; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 2.5;
    q.drop = p.drop + go * (1 - Math.abs(c)) * 1.2;
  }
  const G = castRig(AWK, q);
  G.p = q;
  // the pole: along u from the near hand; n is across it (the edge's side when bs is 1)
  const a = q.pa * D2R, pk = q.pk == null ? 1 : q.pk, u = { x: Math.cos(a) * pk, y: Math.sin(a) }, n = { x: -Math.sin(a), y: Math.cos(a) };
  const gs = q.gs || 0;
  G.at = (k, s = 0) => ({ x: G.hand.x + u.x * (k + gs) + n.x * s, y: G.hand.y + u.y * (k + gs) + n.y * s });
  if (q.l2 > -90) G.handL = { x: G.hand.x + u.x * q.l2, y: G.hand.y + u.y * q.l2 };
  if (q.sx) { const sh = o => { o.x += q.sx; }; for (const k of ['sR', 'sL', 'hand', 'handL']) sh(G[k]); for (const L of [G.front, G.back]) { sh(L.H); sh(L.K); sh(L.F); } G.headX += q.sx; G.shift = q.sx; const at0 = G.at; G.at = (k, s) => { const o = at0(k, s); o.x += q.sx; return o; }; }
  G.elR = bwElbow(G.sR, G.hand, AWK.arm[0], AWK.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, AWK.arm[0], AWK.arm[1]);
  return G;
}
// the glaive
function awGlaive(G, p, R, t) {
  const at = G.at, P = AW_POLE, b = (p.bs == null ? 1 : p.bs), lit = clamp(p.lit || 0, 0, 1);
  prPart(); prCap(at(-AW_BUTT), at(P + 3), 1.1, 1.0, R.pole);
  prPart(); prEll(at(-AW_BUTT), 1.6, 1.6, R.iron);
  const g0 = -(p.gs || 0); prPart(); prCap(at(g0 - 4), at(g0 + 5), 1.5, 1.5, R.rag);          // the grip's wrapping (at the hand, wherever it holds)
  // the rags tied under the blade: two strips that hang, and swing with the pole
  { const o = at(P - 5), k = clamp(p.rag || 0, -1.5, 1.5);
    for (const [dx, len, r] of [[-1, 7, 1.1], [1.5, 5, 0.9]]) { prPart(); prNoRim(); prCap(o, { x: o.x + dx - k * 2.5, y: o.y + len * 0.5 }, r, r, R.rag); prCap({ x: o.x + dx - k * 2.5, y: o.y + len * 0.5 }, { x: o.x + dx - k * 5, y: o.y + len }, r, 0.5, R.rag); } }
  prPart(); prCap(at(P - 7), at(P - 2), 1.6, 1.6, R.rag);
  prPart(); prCap(at(P - 1), at(P + 3), 1.9, 1.9, R.iron);
  if (Math.abs(b) < 0.25) { prPart(); prCap(at(P), at(P + 21), 1.2, 0.8, R.coal); return; }          // (turning over: seen edge on)
  // the hook on its back
  prPart(); prCap(at(P + 6, -2 * b), at(P + 10, -6.5 * b), 1.4, 1.1, R.coal); prCap(at(P + 10, -6.5 * b), at(P + 6, -9 * b), 1.1, 0.5, R.coal);
  // the blade: a broad cleaver with a clipped corner
  prPart(); prPoly([at(P, -1.6 * b), at(P + 17, -2.2 * b), at(P + 21, 1 * b), at(P + 18, 8 * b), at(P + 4, 7 * b), at(P + 1, 2.5 * b)], R.coal, 0.5);
  prLine(at(P + 3, 0.2 * b), at(P + 16, -0.6 * b), R.coal.h, true);          // (the spine's shine)
  prLine(at(P + 8, 2 * b), at(P + 12, 5 * b), R.coal.d, true);          // (a notch worn into it)
  const edge = [[at(P + 4, 7 * b), at(P + 18, 8 * b)], [at(P + 18, 8 * b), at(P + 21, 1 * b)]];
  for (const [e0, e1] of edge) {
    const n = Math.max(2, Math.round(Math.hypot(e1.x - e0.x, e1.y - e0.y)));
    for (let i = 0; i <= n; i++) {
      const q = { x: lerp(e0.x, e1.x, i / n), y: lerp(e0.y, e1.y, i / n) };
      if (lit > 0.3) prDot(q, i % 3 === 1 ? R.ember.h : R.ember.l);
      else if (i % 4 === 1) prDot(q, i % 8 === 1 ? R.ember.m : R.ember.d);
    }
  }
  // the fire: one body that hugs the edge and rises, tallest in the middle, leaning away from the way the blade is
  // going (drag), its top thinning to a few dark red pixels that are still joined to it
  if (lit > 0.05) {
    const e0 = at(P + 3, 7.5 * b), e1 = at(P + 20, 4 * b), n = Math.max(3, Math.round(Math.hypot(e1.x - e0.x, e1.y - e0.y))), f = Math.floor(t * 12);
    const lean = clamp(-(p.drag || 0) * 0.05, -1, 1);
    for (let i = 0; i <= n; i++) {
      const k = i / n, x0 = lerp(e0.x, e1.x, k), y0 = lerp(e0.y, e1.y, k);
      const h = Math.round(lit * (2 + 4.4 * Math.sin(k * Math.PI) + 1.8 * Math.sin(i * 0.9 - t * 9) + 1.2 * Math.sin(i * 0.37 + t * 5) + 0.8 * hash2(i, f, 3)));
      for (let j = 0; j <= h; j++) {
        const w = j / Math.max(1, h), c = w < 0.3 ? R.ember.h : w < 0.62 ? R.ember.l : w < 0.86 ? R.ember.m : R.ember.d;
        prDot({ x: x0 + lean * j * 0.6, y: y0 - j }, c);
      }
    }
  }
}

// ---------------------------------------------------------------- the poses
const AW_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -6, rHx: 5, rHy: -29, lHx: -3, lHy: -21, pa: -118, pk: 1, pz: 1, bs: 1, l2: -99,
  lit: 0, gs: 0, puff: 0, hatk: 0, tail: 0, rag: 0, sx: 0, go: 0, gait: 0, run: 0, yaw: 0 });
function awP(o) {
  const p = Object.assign({}, AW_BASE, o);
  if (!('hatk' in o)) p.hatk = clamp(-p.lean * 0.1 - p.tip * 0.03, -1.5, 1.5);
  if (!('tail' in o)) p.tail = clamp(p.lean * 0.5 + (p.adv > 0 && p.go ? 3 : 0), -8, 8);
  if (!('rag' in o)) p.rag = clamp(Math.cos(p.pa * D2R) * 0.6, -1.5, 1.5);
  return p;
}
const AW_POSES = (function () {
  const P = {};
  // at rest: the glaive over the shoulder, blade up and back, the free hand at the belt
  P.idle = awP({});
  P.home = P.idle;
  P.walk1 = awP({ adv: 0.45, go: 1, run: 1, lean: 3 });
  P.walk2 = awP({ adv: 0.9, go: 1, run: 1, lean: 3 });
  P.back1 = awP({ adv: 0.45, go: 1, run: 1, lean: 1 });
  // (after a move, where it struck: the glaive rolled back onto the shoulder)
  P.shoulder = awP({ adv: 1, lean: 1 });

  // ---- Strike the Match: the glaive let down off the shoulder and trailed behind, its edge on the ground, as it walks
  // in; the last steps wind the body round; the hands come up as the blade passes under, and it rises through them
  P.smDown = awP({ rHx: -6, rHy: -22, pa: 158, bs: -1, lHx: 6, lHy: -26, lean: 3 });
  P.smDrag1 = awP({ adv: 0.5, go: 1, run: 1, rHx: -6, rHy: -22, pa: 158, bs: -1, lHx: 7, lHy: -27, lean: 5 });
  P.smDrag2 = awP({ adv: 1, go: 1, run: 1, rHx: -7, rHy: -22, pa: 159, bs: -1, lHx: 7, lHy: -27, lean: 5 });
  P.smCoil = awP({ adv: 1, rHx: -10, rHy: -25, pa: 163, bs: -1, l2: -9, lean: -3, tip: 4, drop: 5, ff: 10, fb: -9 });
  P.smUnder = awP({ adv: 1, rHx: 2, rHy: -46, pa: 100, bs: -1, l2: -9, lean: 2, tip: 6, drop: 3, ff: 11, fb: -9 });
  P.smHit = awP({ adv: 1, rHx: 9, rHy: -38, pa: 18, bs: -1, l2: -9, lean: 7, tip: 2, drop: 3, ff: 12, fb: -9 });
  P.smHitF = awP({ adv: 1, rHx: 6, rHy: -50, pa: -62, bs: -1, l2: -9, lean: -2, tip: -10, drop: 1, ff: 12, fb: -8 });
  P.smHold = awP({ adv: 1, rHx: 5, rHy: -51, pa: -70, bs: -1, l2: -9, lean: -3, tip: -12, drop: 1, ff: 12, fb: -8 });

  // ---- Windmill: the glaive up in both hands and wheeled twice in front of it, faster the second time; a step in;
  // the first cut falls out of the wheel at their shoulder, the pole goes on round, and the second comes in low
  const wm = (o) => awP(Object.assign({ adv: 1, l2: -9, rHx: 0, rHy: -54 }, o));
  P.wmLift = awP({ adv: 0.7, go: 1, run: 1, rHx: 2, rHy: -44, pa: -104, l2: -9, lean: 2 });
  P.wmUp = wm({ adv: 0.7, pa: -90, lean: -1, tip: -6, ff: 8, fb: -8 });
  P.wmS1 = wm({ adv: 0.7, pa: 0, lean: 1, tip: -4, ff: 8, fb: -8 });
  P.wmS2 = wm({ adv: 0.7, pa: 90, lean: 0, tip: -4, ff: 8, fb: -8, drop: 1 });
  P.wmS3 = wm({ adv: 0.7, pa: 180, lean: -1, tip: -4, ff: 8, fb: -8 });
  P.wmS4 = wm({ adv: 0.7, pa: -90, lean: 0, tip: -4, ff: 8, fb: -8 });
  P.wmStep = wm({ rHx: -4, rHy: -52, pa: -124, lean: -3, tip: -8, drop: 1, ff: 11, fb: -8 });
  P.wmCut1 = wm({ rHx: 10, rHy: -34, pa: 12, lean: 7, tip: 6, drop: 3, ff: 12, fb: -9 });
  P.wmCut1F = wm({ rHx: 11, rHy: -30, pa: 38, lean: 8, tip: 8, drop: 4, ff: 12, fb: -9 });
  P.wmBack = wm({ rHx: 2, rHy: -36, pa: 160, lean: 2, tip: 0, drop: 3, ff: 12, fb: -9 });
  P.wmTop = wm({ rHx: 0, rHy: -50, pa: -95, lean: -2, tip: -8, drop: 2, ff: 13, fb: -9 });
  P.wmCut2 = wm({ rHx: 13, rHy: -22, pa: 8, lean: 9, tip: 10, drop: 7, ff: 15, fb: -10 });
  P.wmCut2F = wm({ rHx: 12, rHy: -26, pa: 30, lean: 9, tip: 10, drop: 7, ff: 15, fb: -10 });
  P.wmRest = awP({ adv: 1, rHx: 9, rHy: -30, pa: -86, l2: -99, lean: 1, drop: 1, ff: 9, fb: -7 });

  // ---- Ditch Leap: two steps in and the blade planted in the ground at their feet; up on the pole, knees tucked,
  // then both boots out into their chest as it swings past the pole; down in a crouch; then it leans back on the pole,
  // twists the blade free (seen edge on), and rips it up through them. (The pole's foot stays where it was planted:
  // gs lets the grip ride along it as he climbs.)
  const dv = (o) => awP(Object.assign({ adv: 1, l2: -9 }, o));
  P.dvPlant = dv({ sx: -6, rHx: 10, rHy: -40, pa: 60, gs: -3, lean: 6, tip: 6, drop: 3, ff: 11, fb: -8 });
  P.dvRise = dv({ sx: -2, air: 12, rHx: 8, rHy: -36, pa: 63, gs: 8, lean: -3, tip: -2, ff: 8, ffy: 6, fb: -2, fby: 10 });
  P.dvTuck = dv({ sx: 2, air: 22, rHx: 6, rHy: -30, pa: 65, gs: 12, lean: -6, tip: -4, ff: 10, ffy: 6, fb: 6, fby: 4 });
  P.dvKick = dv({ sx: 14, air: 26, rHx: 6, rHy: -28, pa: 75, gs: 10, lean: -9, tip: -6, ff: 22, ffy: 2, fb: 20, fby: 0 });
  P.dvKickF = dv({ sx: 12, air: 16, rHx: 6, rHy: -32, pa: 73, gs: 4, lean: -5, tip: -3, ff: 16, ffy: 2, fb: 10, fby: 0 });
  P.dvLand = dv({ sx: 6, rHx: 8, rHy: -46, pa: 71, gs: -5, lean: 3, tip: 4, drop: 7, ff: 12, fb: -6 });
  P.dvTug = dv({ sx: 0, rHx: 2, rHy: -38, pa: 45, gs: -3, lean: -7, tip: -2, drop: 8, ff: 12, fb: -9 });
  P.dvTwist = dv({ sx: 0, rHx: 2, rHy: -38, pa: 44, gs: -2, bs: 0, lean: -8, tip: -3, drop: 8, ff: 12, fb: -9 });
  P.dvRip = dv({ sx: 8, rHx: 12, rHy: -44, pa: -20, bs: -1, lean: 7, tip: -2, drop: 3, ff: 14, fb: -8 });
  P.dvRipF = dv({ sx: 8, rHx: 10, rHy: -52, pa: -62, bs: -1, lean: 1, tip: -8, drop: 1, ff: 14, fb: -8 });

  // ---- Ash Curtain: halfway there it drives the blade into the ground and kicks a sheet of ash up off it; behind the
  // sheet it pulls the glaive free and winds up; its shape shows dark in the ash, and it comes through turning, with
  // a backhand cut over the top
  P.acWalk = awP({ adv: 0.5, go: 1, run: 1, lean: 3 });
  P.acStab = awP({ adv: 0.55, rHx: 9, rHy: -44, pa: 92, l2: -9, lean: 5, tip: 8, drop: 2, ff: 9, fb: -8 });
  P.acKick = awP({ adv: 0.55, rHx: 7, rHy: -45, pa: 94, l2: -9, lean: -4, tip: -2, drop: 1, ff: 15, ffy: 7, fb: -8 });
  P.acKickF = awP({ adv: 0.55, rHx: 7, rHy: -45, pa: 94, l2: -9, lean: -5, tip: -4, drop: 1, ff: 13, ffy: 3, fb: -8 });
  P.acPull = awP({ adv: 0.6, rHx: -2, rHy: -40, pa: 150, l2: -9, lean: -2, drop: 3, ff: 9, fb: -9 });
  P.acShade = awP({ adv: 0.72, rHx: -8, rHy: -34, pa: 172, l2: -9, lean: -4, tip: 4, drop: 5, ff: 10, fb: -10 });
  P.acBurst = awP({ adv: 0.95, rHx: 0, rHy: -50, pa: -108, l2: -9, lean: 3, tip: -4, drop: 2, ff: 13, fb: -9 });
  P.acCut = awP({ adv: 1, rHx: 10, rHy: -36, pa: 14, l2: -9, lean: 8, tip: 6, drop: 4, ff: 13, fb: -10 });
  P.acCutF = awP({ adv: 1, rHx: 12, rHy: -30, pa: 38, l2: -9, lean: 9, tip: 8, drop: 5, ff: 13, fb: -10 });

  // ---- Herder's Hook: the blade turned over and held low, hook first; a reach past their ankle and a hard pull back;
  // then the pole goes up and over in both hands and the blade comes down
  const hk = (o) => awP(Object.assign({ adv: 1, l2: -9 }, o));
  P.hkSet = hk({ rHx: -6, rHy: -22, pa: 13, bs: -1, lean: -2, tip: 8, drop: 5, ff: 10, fb: -9 });
  P.hkReach = hk({ rHx: 10, rHy: -18, pa: 11, bs: -1, lean: 9, tip: 12, drop: 6, ff: 13, fb: -9 });
  P.hkPull = hk({ rHx: -3, rHy: -22, pa: 9, bs: -1, lean: -4, tip: 4, drop: 5, ff: 12, fb: -10 });
  P.hkPullF = hk({ rHx: -8, rHy: -26, pa: 6, bs: -1, lean: -6, tip: 0, drop: 4, ff: 12, fb: -10 });
  P.hkLift = hk({ rHx: 0, rHy: -48, pa: -82, bs: 1, lean: -3, tip: -8, drop: 1, ff: 12, fb: -9 });
  P.hkHigh = hk({ rHx: -4, rHy: -53, pa: -142, bs: 1, lean: -6, tip: -12, drop: 0, ff: 13, ffy: 2, fb: -9 });
  P.hkChop = hk({ rHx: 11, rHy: -34, pa: 14, bs: 1, lean: 9, tip: 10, drop: 6, ff: 14, fb: -10 });
  P.hkChopF = hk({ rHx: 12, rHy: -28, pa: 33, bs: 1, lean: 10, tip: 12, drop: 7, ff: 14, fb: -10 });

  // down: on one knee behind the planted glaive, the head bowed
  P.kneel = awP({ rHx: 10, rHy: -30, pa: -88, l2: -6, drop: 10, lean: 6, tip: 22, ff: 9, fb: -10 });
  return P;
})();

ART.ashwalker = {
  rest: 'idle', facing: 'left', poses: AW_POSES, mass: 1.3, stride: 20, stepSfx: 'awStep', hitY: 30, hitX: 6, front: 4, tall: 60, face: { x: 3, y: -43 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  // hit: the hat tips forward and it gives a step
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip + 16, drop: p.drop + 1, hatk: 1.4 }),
  // Standing by, the glaive on its shoulder. Now and then it lets the blade down and knocks the ash off it against
  // its boot, twice; and once in a while it puts a hand to the hat's brim and looks up at the sky. Aimed at, it turns
  // its mask on them and takes the glaive off its shoulder.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 3.1) % 13;
    if (T > 2 && T < 5.2) {
      const k = castBump(T, 2, 5.2, 0.5, 0.6), tap = (a) => castBump(T, a, a + 0.24, 0.08, 0.14);
      const kn = Math.max(tap(3.0), tap(3.5));
      p.rHx += (8 - 5) * k; p.rHy += (-26 + 29) * k + kn * 2; p.pa += (62 + 118) * k + kn * 5; p.tip += 10 * k; p.lean += 2 * k;
      p.ffy += kn * 2; p.puff = Math.max(castBump(T, 3.06, 3.5, 0.02, 0.3), castBump(T, 3.56, 4.1, 0.02, 0.4));
    } else if (T > 8 && T < 10.6) {
      const k = castBump(T, 8, 10.6, 0.45, 0.5);
      p.lHx += 9 * k; p.lHy -= 26 * k; p.tip -= 14 * k; p.lean -= 2 * k;
    }
    if (ctx && ctx.aimed) { p.tip += 4; p.pa += 14; p.rHy -= 2; }
  },
  // the blade: lit from the flare of Strike the Match on (the unit's own state), and out again when it is put out
  state(v, p, t, a) {
    let lit = (v.u.lit === true || (KITS[v.u.kind].startLit && v.u.lit !== false)) ? 1 : 0;
    if (a && a.actor === v.u && a.id === 'awMatch' && !lit) lit = clamp((t - (a.t0 + AW_FLARE)) / 0.12, 0, 1);
    p.lit = lit;
  },
  // (Herder's Hook) the one it hooks is pulled a step toward it by the ankle, and finds their feet again
  carryOf(v, t, a) {
    if (a.id === 'awVault' && a.blows.length) {          // (Ditch Leap) the one it kicks is knocked back a step
      const s = t - a.blows[0].L; if (s < 0 || s > 0.6) return null;
      const k = s < 0.08 ? smooth(s / 0.08) : 1 - smooth((s - 0.08) / 0.5);
      return { x: View.dirOf(a.actor) * 10 * k, y: 0 };
    }
    if (a.id !== 'awHook' || !a.blows.length) return null;
    const L = a.blows[0].L, s = t - L;
    if (s < 0 || s > 0.7) return null;
    const dir = View.dirOf(a.actor), k = s < 0.1 ? smooth(s / 0.1) : 1 - smooth((s - 0.1) / 0.6);
    return { x: -dir * 7 * k, y: 0 };
  },
  hitFx(v, t, dir, k, c) {
    Fx.dust({ x: c.x, y: v.y, dir, n: 3, t0: t });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 5, speed: 60, t0: t, tones: ['#847a68', '#454046', '#1a171d'] });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(AWK), R = AWK.R, G = awRig(p), t = st.t || 0;
    prBegin(-110, -140, 120, 16);
    const pn = ((p.pa % 360) + 540) % 360 - 180;
    const behind = p.pz < 0 || (p.l2 <= -90 && (pn < -60 || pn > 120));
    const tail = clamp((p.tail || 0) + clamp((p.drag || 0) * 0.3, -4, 4), -8, 8), sx = p.sx || 0, hx = G.lean + sx;
    castArm(G.sL, G.elL, G.handL, R.coatF, R.hand, 2.1);
    if (behind) awGlaive(G, p, R, t);
    for (const L of [G.back, G.front]) castLeg(L, R.coatF, R.boot, { r: 2.1 });
    // the coat below the belt: the back tail swept behind, torn; the front flap, open over the near leg
    prPart(); prPoly([{ x: hx - 5, y: G.hipY - 1 }, { x: hx + 2, y: G.hipY - 1 }, { x: sx + 1 - tail * 0.3, y: -8 }, { x: sx - 3 - tail * 0.6, y: -5 }, { x: sx - 6 - tail * 0.7, y: -9 }, { x: sx - 9 - tail, y: -4 }, { x: sx - 12 - tail, y: -8 }, { x: hx - 9, y: G.hipY + 5 }], R.coatF, 0.5);
    prPart(); prPoly([{ x: hx - 4, y: G.hipY - 1 }, { x: hx + 5, y: G.hipY - 1 }, { x: sx + 7 - tail * 0.2, y: -11 }, { x: sx + 4 - tail * 0.3, y: -7 }, { x: sx + 1 - tail * 0.3, y: -11 }, { x: sx - 2 - tail * 0.4, y: -8 }, { x: hx - 6, y: G.hipY + 6 }], R.coat, 0.5);
    for (const [x, y] of [[4, -7], [-3, -5], [-9, -4]]) prDot({ x: sx + x - tail * (x < 0 ? 0.7 : 0.3), y }, R.ember.d);          // (the hem, singed)
    if (sx) { G.lean += sx; castTorso(AWK, G, AWK.torso, ch); G.lean -= sx; } else castTorso(AWK, G, AWK.torso, ch);
    // a pouch and a string of clay tokens on the rope belt
    prPart(); prEll({ x: hx - 4, y: G.hipY + 1 }, 2, 2.2, R.rope);
    for (const k of [2, 4]) prDot({ x: hx + k, y: G.hipY + 1 + (k >> 1) }, R.clay.m);
    castHead(AWK, G, p.mask2 ? AWK.head2 : AWK.head, ch, p.tip);          // (mask2, noHat: the scene in js/area2-story.js)
    // the hat: a low flat crown and a brim wider than the shoulders, sagging at its ends, tipping with the head
    if (!p.noHat) { const k = Math.round(p.tip / 8), cx = G.headX + 8 + k, by = G.headY + 3 + Math.abs(k), H = R.hat;
      prPart(); prPoly([{ x: cx - 6, y: by }, { x: cx - 5, y: by - 5 }, { x: cx + 5, y: by - 5 }, { x: cx + 6, y: by }], H, 0.6);
      prLine({ x: cx - 5, y: by - 1 }, { x: cx + 5, y: by - 1 }, R.clay.d, true);          // (the band)
      prPart(); prPoly([{ x: cx - 17, y: by + 3 + k }, { x: cx - 13, y: by + 0.5 + k * 0.6 }, { x: cx - 6, y: by - 0.6 }, { x: cx + 6, y: by - 0.6 }, { x: cx + 13, y: by + 0.5 - k * 0.6 }, { x: cx + 17, y: by + 3 - k },
        { x: cx + 12, y: by + 3.4 - k * 0.6 }, { x: cx + 5, y: by + 2.6 }, { x: cx - 5, y: by + 2.6 }, { x: cx - 12, y: by + 3.4 + k * 0.6 }], H, 0.45);
      prLine({ x: cx - 12, y: by + 0.5 + k * 0.6 }, { x: cx + 11, y: by + 0.5 - k * 0.6 }, H.h, true);          // (light along the brim's top)
      prDot({ x: cx - 9, y: by + 3 + k * 0.5 }, PK('#000000'));          // (a nick out of the brim)
      // the cord off the back of the brim, a clay bead on its end
      const hk = clamp((p.hatk || 0) + clamp((p.drag || 0) * 0.06, -1, 1), -1.8, 1.8), c0 = { x: cx - 13, y: by + 3 + k * 0.6 }, c1 = { x: c0.x - 1 - hk * 3, y: c0.y + 7 };
      prPart(); prNoRim(); prCap(c0, c1, 0.6, 0.6, R.rope); prPart(); prEll({ x: c1.x, y: c1.y + 1 }, 1.2, 1.4, R.clay);
    }
    if (p.l2 <= -90 && G.handL.y < G.headY + 14) castArm(G.sL, G.elL, G.handL, R.coatF, R.hand, 2.1);          // (the free hand up at the brim: in front of the hat)
    if (!behind) awGlaive(G, p, R, t);
    castArm(G.sR, G.elR, G.hand, R.coat, R.rag, 2.3);
    if (p.l2 > -90 && !behind) { prPart(); prEll(G.handL, 1.4, 1.3, R.rag); }
    // (the idle) ash knocked off the blade: a small soft cloud dropping from it
    if (p.puff > 0.02) { const o = G.at(AW_POLE + 12, 6), u = 1 - p.puff;
      for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, 21); if (h(1) < u * 0.8) continue; prDot({ x: o.x + (h(2) - 0.5) * (6 + 10 * u), y: Math.min(-1, o.y + 2 + u * (5 + 6 * h(3))) }, i % 3 ? R.rag.m : R.rag.l); } }
    sprKeep(st, true, o.tint, '#ffd0a0');
  },
};
const AW_FLARE = 1.14;          // Strike the Match: when the blade catches, from the move's start
smoothArt(ART.ashwalker, { lag: { hatk: 0.16, tail: 0.14, rag: 0.12 }, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ashwalker = { slant: 0, line: '#0c0a0e', drop: '#2c272e', fill: ['#ffffff', '#ece6da', '#aca28c', '#544c40', '#1a171d'] };

// ---------------------------------------------------------------- effects
// Pixel effects in the sprite library's way: whole pixels, short hand-picked ramps, see-through only in quarter steps,
// hashed noise. Where they come from is always drawn: trails follow the drawn blade, sparks fly from where it scrapes
// the ground, the fire is the game's one body of fire (skBlaze) fed by where the blade has just been.
const awPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const awQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const AW_HOT = ['#ffffff', '#ffd070', '#f47a1c'], AW_ASH = ['#ece6da', '#aca28c', '#6a6258', '#2c272e'], AW_GREY = ['#f2eee6', '#c4bcae', '#847a68', '#3a3438'];
const awLit = u => !!(u.lit === true || (KITS[u.kind].startLit && u.lit !== false));
// a point on the glaive (k along it from the near hand, s across) on the stage, at time T of its action, as it is drawn
function awAt(a, T, k, s, raw) {
  const v = View.of(a.actor), dir = View.dirOf(a.actor), td = raw || !View.dispTime ? T : View.dispTime(a, T);
  const p = awRig(poseAt(actionKeys(a), AW_POSES, 'idle', td)).at(k, s || 0);
  return { x: v.x + dir * p.x, y: v.y + p.y };
}
// The cold blade's trail: a smear between the blade's base and its tip over the last `w` seconds of the drawn swing;
// bright at the leading edge, ragged on the inside, in ash greys
FX_KINDS.awSmear = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  const tones = e.tones || AW_GREY, N = 36, now = Math.min(View.dispTime ? View.dispTime(a, T) : T, e.t1 == null ? 1e9 : e.t1);
  let prev = null;
  for (let j = N; j >= 0; j--) {
    const tj = now - e.w * j / N, age = j / N;
    if (tj < e.t0 - e.w) continue;
    const h = awAt(a, tj, AW_TIP + 1, 2, true), m = awAt(a, tj, AW_POLE + 4, 2, true);
    if (prev) {
      const steps = Math.max(1, Math.ceil(Math.max(Math.hypot(h.x - prev.h.x, h.y - prev.h.y), Math.hypot(m.x - prev.m.x, m.y - prev.m.y))));
      for (let si = 0; si < steps; si++) {
        const f = si / steps, hx = lerp(prev.h.x, h.x, f), hy = lerp(prev.h.y, h.y, f), mx = lerp(prev.m.x, m.x, f), my = lerp(prev.m.y, m.y, f);
        const L = Math.ceil(Math.hypot(hx - mx, hy - my)), rag = 0.15 + 0.75 * age + 0.2 * hash2(j, si, e.seed);
        for (let r = 0; r <= L; r++) {
          const w = r / Math.max(1, L);
          if (w < rag) continue;
          const edge = w > 0.84, c = age < 0.12 && edge ? tones[0] : age < 0.4 ? (edge ? tones[0] : tones[1]) : age < 0.7 ? (edge ? tones[1] : tones[2]) : tones[3];
          awQ(q, (age < 0.4 ? 0.75 : age < 0.7 ? 0.5 : 0.25) * (1 - clamp((u - 0.6) / 0.4, 0, 1)));
          awPx(q, lerp(mx, hx, w), lerp(my, hy, w), c);
        }
      }
    }
    prev = { h, m };
  }
  awQ(q, 1);
};
// The lit blade's trail: where the edge has been over the last `w` seconds burns as one body of fire and licks upward,
// hottest at the blade, dying toward the tail. After t1 (the swing's end) it stops following and burns out.
FX_KINDS.awFire = (q, e, u, dt, t) => {
  const a = e.act;
  if (!a || !View.of(a.actor)) return;
  const T = e.t0 + dt, now0 = View.dispTime ? View.dispTime(a, T) : T, end = e.t1 == null ? 1e9 : e.t1, now = Math.min(now0, end), N = e.n || 22, S = [];
  const fade = now0 > end ? clamp(1 - (now0 - end) / (e.fade || 0.3), 0, 1) : 1, r = e.r || 4.5;
  if (fade <= 0) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let j = 0; j < N; j++) {
    const tj = now - e.w * j / (N - 1);
    if (tj < e.t0 - 0.02) break;
    const p0 = awAt(a, tj, AW_POLE + 3, 4, true), p1 = awAt(a, tj, AW_TIP, 3, true);
    S.push([p0.x, p0.y, p1.x - p0.x, p1.y - p0.y, Math.pow(1 - j / N, 1.4) * fade * 1.05]);
    x0 = Math.min(x0, p0.x, p1.x); x1 = Math.max(x1, p0.x, p1.x); y0 = Math.min(y0, p0.y, p1.y); y1 = Math.max(y1, p0.y, p1.y);
  }
  if (!S.length) return;
  const len = e.len || 14, bx = Math.round(x0 - r - 6), by = Math.round(y0 - r - len * 1.6), W = Math.round(x1 - x0 + 2 * r + 12), H = Math.round(y1 - y0 + 2 * r + len * 1.6 + 2);
  // the heat: the blade itself (a capsule round the newest place), and the whole sheet it has swept since, filled
  // between each place and the one before it, cooler the older it is. One body: no gaps between the places.
  const tri = (x, y, x1, y1, x2, y2, x3, y3) => { const d1 = (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2), d2 = (x - x3) * (y2 - y3) - (x2 - x3) * (y - y3), d3 = (x - x1) * (y3 - y1) - (x3 - x1) * (y - y1); return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))); };
  skBlaze(q, bx, by, W, H, (x, y) => {
    let h = 0;
    { const [ax, ay, dx, dy, I] = S[0], L2 = dx * dx + dy * dy || 1;
      let k = ((x - ax) * dx + (y - ay) * dy) / L2; k = k < 0 ? 0 : k > 1 ? 1 : k;
      const ex = x - ax - dx * k, ey = y - ay - dy * k, d2 = (ex * ex + ey * ey) / (r * r);
      if (d2 < 1) h = I * (1 - d2 * 0.6) * 1.25; }
    for (let i = 0; i < S.length - 1 && h < 1; i++) {
      const A = S[i], B = S[i + 1];
      if (A[4] <= h) break;
      if (tri(x, y, A[0], A[1], A[0] + A[2], A[1] + A[3], B[0] + B[2], B[1] + B[3]) || tri(x, y, A[0], A[1], B[0] + B[2], B[1] + B[3], B[0], B[1])) h = Math.max(h, (A[4] + B[4]) * 0.5);
    }
    return h;
  }, { len: len * (0.6 + 0.4 * fade), seed: e.seed || 3, t, wind: e.wind || 0 });
};
// The scrape left on the ground behind the dragged edge: a thin line that glows white, then orange, then dull red,
// and goes dark from its old end
FX_KINDS.awScorch = (q, e, u, dt) => {
  const n = Math.max(1, Math.round(Math.abs(e.x1 - e.x0)));
  for (let i = 0; i <= n; i++) {
    const x = lerp(e.x0, e.x1, i / n), age = dt + (1 - i / n) * (e.lay || 0.1), k = age / e.life;
    if (k > 1) continue;
    const c = age < 0.1 ? '#fff4cc' : k < 0.25 ? '#ffc050' : k < 0.5 ? '#f47a1c' : k < 0.75 ? '#b83208' : '#4a1004';
    awQ(q, k < 0.75 ? 1 : 0.5);
    awPx(q, x, e.y, c);
    if (k < 0.3 && hash2(i, Math.floor(dt * 14), e.seed) < 0.35) awPx(q, x, e.y - 1, '#ffd070');
  }
  awQ(q, 1);
};
FX_FLOOR.add('awScorch');
// Ash thrown off the floor: soft clots on low arcs, the way the pole went, settling; glow: their leading ones lit
FX_KINDS.awAsh = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), life = e.life * (0.5 + 0.5 * h(3));
    if (dt > life) continue;
    const sp = (e.speed || 60) * (0.4 + 0.8 * h(1)), ang = (e.up || 0.35) * (0.4 + 1.2 * h(2)), s = dt, k = dt / life;
    const x = e.x + (e.dir || 1) * (Math.cos(ang) * sp * s * (1 - 0.4 * k) + h(4) * (e.w || 10)), y = Math.min(e.y, e.y - Math.sin(ang) * sp * s + (e.g || 120) * s * s);
    const c = e.glow && h(5) < 0.3 && k < 0.5 ? (k < 0.2 ? '#ffd070' : '#f47a1c') : k < 0.3 ? AW_ASH[0] : k < 0.65 ? AW_ASH[1] : AW_ASH[2];
    awQ(q, k < 0.6 ? 0.75 : k < 0.85 ? 0.5 : 0.25);
    awPx(q, x, y, c);
    if (h(6) < 0.5) { awPx(q, x + 1, y, c); awPx(q, x, y - 1, c); if (h(7) < 0.5) awPx(q, x + 1, y - 1, AW_ASH[1]); }
  }
  awQ(q, 1);
};
// The Ash Curtain: a sheet of ash kicked up between it and the party. It rises fast, hangs, and thins from the top
// down. From e.ts the Ashwalker's shape shows in it as a darker patch (the hat's brim is what gives it away); at e.tc
// it comes through and the sheet is torn open round it.
FX_KINDS.awCurtain = (q, e, u, dt, t) => {
  const rise = easeOut(clamp(dt / 0.2, 0, 1)), T = e.t0 + dt, thin = clamp((T - e.tc + 0.15) / (e.t0 + e.life - e.tc + 0.15), 0, 1);
  const xa = Math.min(e.x0, e.x1), xb = Math.max(e.x0, e.x1), scroll = Math.floor(dt * 10), tear = T > e.tc ? (T - e.tc) / 0.3 : 0;
  for (let x = xa; x <= xb; x += 1) {
    const kx = (x - xa) / (xb - xa), edge = Math.min(1, Math.min(kx, 1 - kx) * 5), col = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.21 + e.seed) * Math.cos(x * 0.063 + dt * 1.3));
    const H = e.h * rise * col * (0.55 + 0.45 * edge);
    for (let j = 0; j < H; j++) {
      const y = e.y - j, ky = j / e.h;
      // thinner toward the top always; after the cut it thins from the top down
      const dens = (1 - ky * 0.55) * (1 - clamp((ky - (1 - thin * 1.25)) * 3, 0, 1)) * Math.sqrt(edge) * Math.min(1, 0.45 + j * 0.14);
      if (hash2(x, j + scroll, e.seed) > dens * 1.3) continue;
      if (tear > 0) { const ex = (x - e.cx) / (10 + 26 * Math.min(1, tear)), ey = (y - (e.y - 28)) / (18 + 30 * Math.min(1, tear)); if (ex * ex + ey * ey < 1) continue; }
      // billows: slow soft folds drifting up through it, in ash browns and greys (lighter where a fold faces the light)
      const g = 0.5 + 0.27 * Math.sin(x * 0.17 + j * 0.11 + dt * 2.2) + 0.23 * Math.sin(x * 0.07 - j * 0.19 - dt * 1.5) + (hash2(x, j, e.seed + 9) - 0.5) * 0.3;
      const c = g > 0.86 ? '#aca28c' : g > 0.6 ? '#847a68' : g > 0.36 ? '#6a6258' : g > 0.06 ? '#4c4640' : '#343034';
      awQ(q, ky > 0.75 || dens < 0.45 ? 0.75 : 1);
      awPx(q, x, y, c);
    }
  }
  // its shape in the ash: the hat's brim and crown over a narrow body, dark, firmer as the moment comes
  if (T >= e.ts && T < e.tc && e.act) {
    const v = View.of(e.act.actor);
    if (v) {
      const k = clamp((T - e.ts) / 0.12, 0, 1), cx = Math.round(v.x), fy = Math.round(v.y);
      const put = (x, y) => { if (hash2(x, y, 5) < 0.35 + 0.55 * k) awPx(q, x, y, hash2(x >> 1, y >> 1, 7) < 0.6 ? '#1a171d' : '#2c272e'); };
      awQ(q, 0.75);
      for (let y = -50; y <= -2; y++) { const w = y < -40 ? 5 : y < -22 ? 6 + (y + 40) * 0.1 : 8 + (y + 22) * 0.12; for (let x = -Math.round(w); x <= Math.round(w); x++) put(cx + x, fy + y); }
      for (let x = -16; x <= 16; x++) for (let y = -48; y <= -46 + (Math.abs(x) > 12 ? 1 : 0); y++) put(cx + x, fy + y);
      for (let x = -6; x <= 6; x++) for (let y = -54; y <= -49; y++) put(cx + x, fy + y);
    }
  }
  awQ(q, 1);
};

ART.ashwalker.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const U = a.actor, live = i => !(a.done && i >= a.bi), id = a.id, light = o => { if (V.lights) V.lights.push(o); }, fy = U.y;
  const lit = awLit(U), fireCol = [255, 150, 70];
  // Strike the Match: the edge scraping along the ground behind it, sparks and a glowing line; then it catches
  if (id === 'awMatch') {
    let px = null;
    for (let i = 0; i < 9; i++) {
      const T = 0.34 + i * 0.09;
      if (!due('dr' + i, a.t0 + T)) continue;
      const p = awAt(a, a.t0 + T, AW_TIP - 2, -6), q0 = awAt(a, a.t0 + T - 0.09, AW_TIP - 2, -6);
      Sfx.play('awScrape', a.t0 + T - t, { k: i / 8 });
      Fx.sparks({ x: p.x, y: fy - 1, dx: -dir, dy: -0.8, n: 3 + (i >> 1), speed: 70 + 8 * i, life: 0.3, t0: a.t0 + T, tones: AW_HOT });
      Fx.kind('awScorch', { x0: q0.x, x1: p.x, y: fy, t0: a.t0 + T, life: 1.3, lay: 0.09, seed: 20 + i });
      light({ x: p.x, y: fy - 2, r: 12 + i, col: fireCol, a: 0.12 + 0.02 * i, t0: a.t0 + T, life: 0.12 });
      px = p;
    }
    if (due('flare', a.t0 + AW_FLARE)) {
      const p = awAt(a, a.t0 + AW_FLARE, AW_POLE + 12, -5);
      Sfx.play('awFlare', a.t0 + AW_FLARE - t);
      Fx.kind('flare', { x: p.x, y: p.y, r: 20, ang: 10, life: 0.16, t0: a.t0 + AW_FLARE });
      Fx.star({ x: p.x, y: p.y, t0: a.t0 + AW_FLARE, size: 6 });
      Fx.sparks({ x: p.x, y: p.y, dx: -dir * 0.4, dy: -1, n: 14, speed: 120, life: 0.45, t0: a.t0 + AW_FLARE, tones: AW_HOT });
      Fx.ring({ x: p.x, y: fy + 1, r0: 3, r1: 22, ry: 0.3, t0: a.t0 + AW_FLARE, life: 0.3, tones: ['#fff4cc', '#f47a1c', '#4a1004'] });
      light({ x: p.x, y: p.y, r: 46, col: [255, 190, 110], a: 0.4, t0: a.t0 + AW_FLARE, life: 0.22 });
    }
    if (due('litOn', a.t0 + AW_FLARE + 0.12)) U.lit = true;
  }
  // Windmill: the wheel in front of it, a grey blur or a ring of fire, humming higher as it goes
  if (id === 'awMill') {
    if (due('wheel', a.t0 + 0.6)) Fx.kind(lit ? 'awFire' : 'awSmear', { act: a, t0: a.t0 + 0.6, w: lit ? 0.2 : 0.11, t1: a.t0 + 1.34, fade: 0.2, life: 1.0, len: 9, r: 4, n: 30, seed: 31 });
    for (let i = 0; i < 8; i++) { const T = i < 4 ? 0.6 + i * 0.1 : 1.0 + (i - 4) * 0.075; if (due('hum' + i, a.t0 + T)) { Sfx.play('awHum', a.t0 + T - t, { k: i / 7, lit }); if (lit) light({ follow: av, r: 44, col: fireCol, a: 0.14, t0: a.t0 + T, life: 0.1 }); } }
  }
  // Ditch Leap: the blade planted (the thunk), it burning in the ground if lit, and the jump off the floor
  if (id === 'awVault') {
    if (due('plant', a.t0 + 0.95)) {
      const T = a.t0 + 0.95, p = awAt(a, T, AW_TIP - 1, 0);
      a.vaultAt = { x: p.x, y: fy };
      Sfx.play('awPlant', T - t);
      Fx.kind('awAsh', { x: p.x, y: fy, dir, n: 12, speed: 60, up: 1.0, w: 6, t0: T, life: 0.5, seed: 75, glow: lit });
      Fx.dust({ x: p.x, y: fy, dir: -dir, n: 4, t0: T });
      Fx.ring({ x: p.x, y: fy + 1, r0: 2, r1: 16, ry: 0.3, t0: T, life: 0.25, tones: lit ? ['#fff4cc', '#f47a1c', '#4a1004'] : ['#f2eee6', '#aca28c', '#3a3438'] });
      if (lit) { Fx.kind('tongues', { x: p.x, y: fy, w: 5, ry: 1.5, n: 3, h: 9, t0: T, life: 1.15, seed: 76 }); light({ x: p.x, y: fy - 6, r: 22, col: fireCol, a: 0.25, t0: T, life: 1.1 }); }
    }
    if (due('jump', a.t0 + 1.08)) { Fx.dust({ x: av.x, y: fy, dir: -dir, n: 4, t0: a.t0 + 1.08 }); Sfx.play('awStep', a.t0 + 1.08 - t); }
  }
  // Ash Curtain: the kick, and the sheet of ash it throws up
  if (id === 'awCurtain' && a.blows[0] && due('kick', a.t0 + 1.06)) {
    const b = a.blows[0], T = a.t0 + 1.06, x0 = av.x - dir * 22, x1 = av.x + dir * 64;
    Sfx.play('awKick', T - t);
    Fx.kind('awCurtain', { act: a, x0, x1, y: fy + 2, h: 74, t0: T, ts: b.L - 0.35, tc: b.L - 0.06, cx: lerp(av.x, V.strikeAt(a).x, 0.9), life: b.L - T + 0.7, seed: 41 });
    Fx.kind('awAsh', { x: av.x + dir * 10, y: fy, dir, n: 16, speed: 80, up: 1.1, w: 30, t0: T, life: 0.7, seed: 42 });
    Fx.dust({ x: av.x + dir * 12, y: fy, dir, n: 5, t0: T });
  }
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L, d = b.def;
    if (!tv) return;
    const trail = (lead, w, o = {}) => { if (due('tr' + i, L - lead)) { Fx.kind(lit || o.fire ? 'awFire' : 'awSmear', Object.assign({ act: a, t0: L - lead, w: lit || o.fire ? w * 1.5 : w, t1: L + (o.after || 0.1), fade: 0.3, life: lead + 0.6, len: 13, seed: 50 + i }, o)); Sfx.play('awSwish', L - 0.1 - t, { lit: lit || o.fire }); } };
    const hit = (y, size, o = {}) => {
      const c = { x: tv.x, y: tv.y - y };
      Fx.star({ x: c.x, y: c.y, t0: L, size });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: o.dy == null ? -0.3 : o.dy, n: 4 + size, speed: 90 + 8 * size, t0: L, tones: lit || o.fire ? AW_HOT : ['#ffffff', '#c4bcae', '#6a6258'] });
      V.shake = { t0: L, amp: 1 + size * 0.5, dir: o.down ? 0 : dir, down: !!o.down, len: 0.1 + size * 0.02 };
      if (lit || o.fire) light({ x: c.x, y: c.y, r: 18 + 4 * size, col: fireCol, a: 0.3, t0: L, life: 0.14 });
      Sfx.play(o.sfx || 'awHit', L - t, { big: size > 6 });
    };
    if (d.match) {
      // the rising cut: the fire it has just caught drawn up through them in one arc
      trail(0.09, 0.13, { fire: true, after: 0.16, len: 16, r: 5 });
      if (due('mt' + i, L)) {
        hit(24, 7, { fire: true, dy: -0.9 });
        Fx.ring({ x: tv.x, y: tv.y - 22, r0: 4, r1: 22, ry: 0.8, t0: L, life: 0.26, tones: ['#fff4cc', '#f47a1c', '#4a1004'] });
        Fx.kind('awAsh', { x: tv.x, y: fy, dir, n: 8, speed: 60, up: 1.2, t0: L, life: 0.5, seed: 61, glow: true });
      }
    }
    if (d.mill) {
      trail(0.1, 0.1, { after: 0.08, len: 11 });
      if (due('ml' + i, L)) {
        hit(d.mill === 1 ? 28 : 13, 5, { dy: d.mill === 1 ? 0.5 : -0.2 });
        if (d.mill === 2) Fx.dust({ x: tv.x, y: fy, dir, n: 4, t0: L });
        if (lit) Fx.kind('tongues', { x: tv.x, y: fy, w: 7, ry: 2, n: 3, h: 9, t0: L, life: 0.45, seed: 62 + i });
      }
    }
    if (d.vault === 1) {
      if (due('vk' + i, L)) {
        hit(30, 6, { dy: -0.2 });
        Fx.kind('awAsh', { x: tv.x, y: tv.y - 28, dir, n: 14, speed: 90, up: 0.3, w: 6, g: 90, t0: L, life: 0.5, seed: 70 });
        Fx.ring({ x: tv.x, y: tv.y - 28, r0: 3, r1: 18, ry: 1, t0: L, life: 0.22, tones: ['#ffffff', '#c4bcae', '#3a3438'] });
      }
      if (due('vl' + i, L + 0.3)) { Fx.dust({ x: av.x + dir * 6, y: fy, dir: -dir, n: 5, t0: L + 0.3 }); Fx.kind('awAsh', { x: av.x + dir * 6, y: fy, dir: -dir, n: 8, speed: 50, up: 0.5, w: 8, t0: L + 0.3, life: 0.45, seed: 71 }); Sfx.play('awStep', L + 0.3 - t); }
    }
    if (d.vault === 2) {
      trail(0.06, 0.05, { after: 0.1, len: 10, r: 4 });
      if (due('vr' + i, L - 0.04)) {
        // the blade torn out of the ground: a burst of earth and ash where it was, fire if it was lit
        const g = a.vaultAt || { x: tv.x - dir * 6, y: fy }, T = L - 0.04;
        Sfx.play('awBurst', T - t);
        Fx.kind('awAsh', { x: g.x, y: fy, dir, n: 26, speed: 120, up: 1.35, w: 10, g: 150, t0: T, life: 0.7, seed: 72, glow: lit });
        Fx.kind('awAsh', { x: g.x, y: fy, dir: -dir, n: 10, speed: 70, up: 1.1, w: 6, t0: T, life: 0.55, seed: 73, glow: lit });
        for (const dd of [-1, 1]) Fx.dust({ x: g.x + dd * 4, y: fy, dir: dd, n: 4, t0: T });
        Fx.sparks({ x: g.x, y: fy - 2, dx: dir * 0.3, dy: -1, n: 10, speed: 110, life: 0.4, t0: T, tones: lit ? AW_HOT : ['#ffffff', '#c4bcae', '#6a6258'] });
        if (lit) { Fx.kind('tongues', { x: g.x, y: fy, w: 10, ry: 2.5, n: 5, h: 18, t0: T, life: 0.7, seed: 74 }); light({ x: g.x, y: fy - 12, r: 40, col: fireCol, a: 0.4, t0: T, life: 0.3 }); }
      }
      if (due('vh' + i, L)) hit(26, 8, { dy: -0.9 });
    }
    if (d.curtain) {
      trail(0.1, 0.11, { after: 0.14 });
      if (due('cb' + i, L - 0.08)) { const x = lerp(av.x, tv.x, 0.4); Fx.kind('awAsh', { x, y: fy - 24, dir, n: 22, speed: 130, up: 0.25, w: 6, g: 60, t0: L - 0.08, life: 0.6, seed: 80 }); Sfx.play('awBurst', L - 0.08 - t); }
      if (due('ct' + i, L)) { hit(24, 7); Fx.ring({ x: tv.x, y: tv.y - 24, r0: 4, r1: 24, ry: 0.85, t0: L, life: 0.26, tones: lit ? ['#fff4cc', '#f47a1c', '#4a1004'] : ['#ffffff', '#c4bcae', '#3a3438'] }); }
    }
    if (d.hook === 1 && due('hk' + i, L)) {
      // the hook biting behind the ankle and dragged back along the ground
      Fx.dust({ x: tv.x, y: fy, dir: -dir, n: 5, t0: L });
      Fx.sparks({ x: tv.x - dir * 4, y: fy - 3, dx: -dir, dy: -0.5, n: 5, speed: 80, life: 0.25, t0: L, tones: ['#ffffff', '#c4bcae', '#6a6258'] });
      Fx.kind('awAsh', { x: tv.x, y: fy, dir: -dir, n: 9, speed: 60, up: 0.5, w: 10, t0: L, life: 0.45, seed: 90 });
      V.shake = { t0: L, amp: 2, dir: -dir, len: 0.12 };
      Sfx.play('awHookSnag', L - t);
    }
    if (d.hook === 2) {
      trail(0.11, 0.12, { after: 0.14, len: 15 });
      if (due('hc' + i, L)) {
        hit(22, 8, { down: true, dy: -0.7 });
        const gx = tv.x - dir * 2;
        Fx.ring({ x: gx, y: fy + 1, r0: 4, r1: 34, ry: 0.26, t0: L + 0.03, life: 0.34, tones: lit ? ['#fff4cc', '#f47a1c', '#4a1004'] : ['#f2eee6', '#aca28c', '#3a3438'] });
        Fx.wave({ x0: gx, x1: gx - dir * 34, y: fy, t0: L + 0.03, dur: 0.28 });
        for (const dd of [-1, 1]) { Fx.dust({ x: gx + dd * 8, y: fy, dir: dd, n: 5, t0: L + 0.03 }); Fx.kind('awAsh', { x: gx, y: fy, dir: dd, n: 9, speed: 80, up: 0.6, w: 4, t0: L + 0.03, life: 0.55, seed: 92 + dd, glow: lit }); }
        if (lit) Fx.kind('tongues', { x: gx, y: fy, w: 15, ry: 3, n: 6, h: 15, t0: L + 0.03, life: 0.7, seed: 95 });
      }
    }
  });
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  awStep(S, t) { S.thump(t, { f0: 130, f1: 70, dur: 0.07, gain: 0.07 }); S.burst(t, { dur: 0.04, f: 900, q: 0.8, gain: 0.03 }); },
  // iron on stone, higher as the drag goes on
  awScrape(S, t, o = {}) { const k = o.k || 0; S.scrape(t, { dur: 0.12, f0: 1500 + 1500 * k, f1: 1900 + 1700 * k, q: 3, gain: 0.04 + 0.02 * k, flutter: 60, peak: 0.5 }); },
  // the blade catching: a match head, then a soft whoomp
  awFlare(S, t) { S.noise(t, 0.09, { filter: 'highpass', f0: 3500, f1: 6000, gain: 0.12, attack: 0.004 }); S.noise(t + 0.05, 0.5, { filter: 'lowpass', f0: 900, f1: 220, gain: 0.16, attack: 0.03 }); S.thump(t + 0.05, { f0: 120, f1: 60, dur: 0.22, gain: 0.14 }); },
  awHum(S, t, o = {}) { const k = o.k || 0; S.swish(t, { dur: 0.16, f0: 140 + 160 * k, fp: 320 + 320 * k, f1: 200 + 200 * k, q: 1.6, gain: 0.05 + 0.03 * k, peak: 0.5 }); if (o.lit) S.noise(t, 0.14, { filter: 'lowpass', f0: 700, f1: 400, gain: 0.04, attack: 0.03 }); },
  awSwish(S, t, o = {}) { S.swish(t, { dur: 0.26, f0: 260, fp: 900, f1: 380, q: 1, gain: 0.1, peak: 0.45 }); if (o.lit) S.noise(t, 0.3, { filter: 'lowpass', f0: 1100, f1: 300, gain: 0.09, attack: 0.04 }); },
  awPlant(S, t) { S.thump(t, { f0: 110, f1: 50, dur: 0.16, gain: 0.2 }); S.burst(t, { dur: 0.05, f: 1800, q: 2.5, gain: 0.1 }); S.noise(t + 0.02, 0.25, { filter: 'lowpass', f0: 1400, f1: 400, gain: 0.06, attack: 0.01 }); },
  awKick(S, t) { S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.16 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 2400, f1: 700, q: 0.6, gain: 0.08, attack: 0.03 }); },
  awBurst(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 900, f1: 2600, q: 0.7, gain: 0.1, attack: 0.02 }); },
  awHit(S, t, o = {}) { S.thump(t, { f0: 170, f1: 70, dur: o.big ? 0.22 : 0.12, gain: o.big ? 0.3 : 0.2 }); S.burst(t, { dur: 0.05, f: 2200, q: 2, gain: o.big ? 0.16 : 0.1 }); },
  awHookSnag(S, t) { S.burst(t, { dur: 0.04, f: 2600, q: 3, gain: 0.1 }); S.scrape(t + 0.02, { dur: 0.14, f0: 1200, f1: 700, q: 2.5, gain: 0.06, flutter: 40, peak: 0.3 }); },
});

// ---- (plan 27 step 1) the blade put out by water or frost: the flame dies in a gout of steam with a hiss, and the iron
// glows dull red for a moment. Its own steam: one soft body that billows up and thins from the bottom, not specks.
FX_KINDS.awSteam = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1);
  for (let i = 0; i < 9; i++) {
    const h = j => hash2(i, j, e.seed), rise = (10 + h(1) * 26) * easeOut(k), sp = (h(2) - 0.5) * 18 * easeOut(k);
    const r = (3 + h(3) * 4) * (0.6 + k * 1.4), x = e.x + sp + (h(4) - 0.5) * 6, y = e.y - rise;
    awQ(q, (1 - k) * (0.75 - h(5) * 0.3)); q.fillStyle = k < 0.25 ? '#ffffff' : h(6) < 0.5 ? '#e6e2da' : '#b8b2a8';
    q.beginPath(); q.ellipse(Math.round(x), Math.round(y), r, r * 0.8, 0, 0, TAU); q.fill();
  }
  q.globalAlpha = 1;
};
if (typeof SOUNDS !== 'undefined') SOUNDS.awQuench = (S, t) => { S.noise(t, 0.7, { filter: 'highpass', f0: 2600, f1: 1400, gain: 0.15, attack: 0.01 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 700, f1: 300, q: 1.4, gain: 0.07, attack: 0.03 }); };
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'awOut' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t, dir = View.dirOf(e.unit), x = v.x + dir * 6, y = e.unit.y - 46;
        Fx.kind('awSteam', { x, y, t0: T, life: 1.2, seed: 40 + (e.unit.id || 0) });
        Fx.kind('awSteam', { x: x - dir * 8, y: y + 10, t0: T + 0.08, life: 1.0, seed: 41 + (e.unit.id || 0) });
        this.lights.push({ x, y, r: 26, col: [220, 230, 240], a: 0.25, t0: T, life: 0.3 });
        Sfx.play('awQuench', 0);
        this.num(e.unit, null, 0, 'BLADE PUT OUT', 'slow', T + 0.1);
      }
    }
    return r;
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE ASHWALKER'S RENEWAL
// Its signature: the glaive drags ash after it in a solid crescent, cream at the edge and soot within; lit, the same
// crescent burns. Its ash hangs in real billows. Uses A2FX (js/foes/jackal2-fx.js).
if (A1FX.on) {
  const FLAKE = ['#f6efe0', '#d6cab6', '#a2958a', '#625761', '#2e2830'];
  const blast = o => Fx.kind('a2Blast', Object.assign({ floor: true, life: 0.85, seed: 1, T: FLAKE, hot: 0 }, o)), flakes = (x, y, t0, n, fy, o) => Fx.kind('a2Flakes', Object.assign({ x, y, w: 24, h: 30, n, t0, life: 1.9, fy, T: FLAKE, seed: Math.floor(t0 * 43) & 255 }, o));
  // the crescent of ash behind the blade: widest just behind it, drawn in to the tip's path as it ages, its tail torn
  FX_KINDS.awSmear = (q, e, u, dt) => {
    const a = e.act, T = e.t0 + dt; if (!a || !View.of(a.actor)) return;
    const now = Math.min(View.dispTime(a, T), e.t1 == null ? 1e9 : e.t1), done = clamp((View.dispTime(a, T) - now) / 0.14, 0, 1), N = 30, W = e.w * 1.25; if (done >= 1) return;
    let pr = null;
    for (let j = 0; j <= N; j++) {
      const age = j / N, tj = now - W * age; if (tj < e.t0 - 0.02) break;
      const h = awAt(a, tj, AW_TIP + 1, 2, true), m = awAt(a, tj, AW_POLE + 1, 2, true);
      if (pr) {
        const st = Math.max(1, Math.ceil(Math.hypot(h.x - pr.h.x, h.y - pr.h.y) * 1.15));
        for (let s = 0; s < st; s++) {
          const f = s / st, g = (j - 1 + f) / N, hx = lerp(pr.h.x, h.x, f), hy = lerp(pr.h.y, h.y, f), mx = lerp(pr.m.x, m.x, f), my = lerp(pr.m.y, m.y, f), L = Math.max(1, Math.hypot(hx - mx, hy - my)), w0 = 0.05 + 0.92 * Math.pow(g, 0.8);
          for (let r = Math.floor(L * w0); r <= L; r++) {
            const w = r / L, z = (w - w0) / (1 - w0 + 0.01), n = A2FX.vn(g * 13 + e.seed, w * 5, e.seed); if (n < g * 0.75 - 0.16 + done * 1.1 - z * 0.15) continue;
            q.fillStyle = w > 0.93 && g < 0.75 ? FLAKE[0] : w > 0.8 ? FLAKE[g < 0.4 ? 1 : 2] : z > 0.4 ? FLAKE[n > 0.62 ? 2 : 3] : FLAKE[n > 0.7 ? 3 : 4]; q.fillRect(Math.round(lerp(mx, hx, w)), Math.round(lerp(my, hy, w)), 1, 1);
          }
        }
      }
      pr = { h, m };
    }
  };
  // The Ash Curtain, drawn again: a wall of billows boiling up out of the kick, its foot and top uneven. It hangs and
  // rolls; the cut blows it open from the middle and it drifts apart. The frames are kept, 12 a second.
  FX_KINDS.awCurtain = (q, e, u, dt) => {
    const f = Math.floor(dt * 12), W = Math.abs(e.x1 - e.x0) / 2, d = Math.sign(e.x1 - e.x0), mx = Math.round((e.x0 + e.x1) / 2), tc = e.tc - e.t0, ox = Math.round(e.cx - mx), x0 = Math.round(-W - 30), y0 = -Math.round(e.h + 26), w = Math.round(W * 2 + 60), h = -y0 + 8;
    const c = A2FX.keep(['aw', Math.round(W), d, ox, tc.toFixed(2), f].join(), x0, y0, w, h, put => {
      const s = (f + 0.5) / 12, go = clamp((s - tc) / (e.life - tc), 0, 1), L = [];
      for (let i = 0; i < 130; i++) {
        const z = j => hash2(i, j, 41), col = (i % 13 + 0.5 + (z(1) - 0.5) * 1.6) / 13 * 2 - 1, top = e.h * (0.72 + 0.28 * Math.cos(col * 1.5)) * (0.8 + 0.3 * A2FX.vn(col * 3 + 8, 2, 4)), near = clamp(s * 5 - Math.abs(col * W - d * -W * 0.4) / W * 0.8, 0, 1); if (near <= 0) continue;
        const ph = ((Math.floor(i / 13) + z(3)) / 10 + s * 0.1) % 1, y = -top * ph * easeOut(near), r = (6 + 8 * z(4) * z(4)) * (0.45 + 0.55 * easeOut(near)) * (1 - 0.35 * ph); let X = col * W * (0.75 + 0.25 * near) + Math.sin(s * 2.4 + i) * 2, Y = y - r * 0.2;
        if (go > 0) { const ex = X - ox, ey = Y + 28, l = Math.hypot(ex, ey) || 1, p = easeOut(go) * (34 / (1 + l * 0.04)); X += ex / l * p * 1.5; Y += ey / l * p * 0.8 - go * 8; }
        L.push([X, Y, r * (1 - go * 0.25)]);
      }
      L.sort((a, b) => a[1] - b[1]); if (L.length) A2FX.paintCloud(put, x0, y0, w, h, L, ['#b5a999', '#8f8378', '#6e6366', '#51474f', '#352d37'], clamp(go * 1.25, 0, 1), null, 44, { melt: 0.28, grain: 0.95, rise: s * 34, rag: (x, y) => clamp((-y / e.h - 0.5) / 0.5, 0, 1) * 0.72 + clamp(Math.abs(x) / W - 0.82, 0, 1) * 1.2 });
    });
    q.globalAlpha = 1; q.drawImage(c.cv, mx + x0, Math.round(e.y) + y0);
    // its shape in the ash: the hat's brim gives it away, darker as it comes
    const T = e.t0 + dt; if (T < e.ts || T >= e.tc || !e.act) return; const v = View.of(e.act.actor); if (!v) return;
    const k = clamp((T - e.ts) / 0.14, 0, 1), X = Math.round(v.x), Y = Math.round(v.y); q.globalAlpha = 0.25 + 0.55 * k; q.fillStyle = '#17131a';
    for (let y = -58; y <= -4; y++) { const hw = y < -52 ? 4 : y < -49 ? 6 : y < -46 ? 15 : y < -40 ? 5 : y < -22 ? 7 + (y + 40) * 0.1 : 9 + (y + 22) * 0.2, sh = Math.round((A2FX.vn(y * 0.4, T * 6, 3) - 0.5) * 3); q.fillRect(X - Math.round(hw) + sh, Y + y + 4, Math.round(hw) * 2, 1); }
    q.globalAlpha = 1;
  };
  // ash pushed along the floor by the pole: a low tongue of it running out ahead, with a torn front
  FX_KINDS.awPush = (q, e, u, dt) => {
    const k = easeOut(u), n = 34 * k; for (let i = 0; i < n; i++) { const f = i / 34, h = (2 + 5 * f) * (1 - u * 0.7) * (0.5 + A2FX.vn(i * 0.3, u * 3, e.seed)), x = Math.round(e.x + e.dir * i); if (A2FX.vn(i * 0.25, 4 + u, e.seed) < u * 1.2 - 0.35) continue; q.fillStyle = FLAKE[2]; q.fillRect(x, Math.round(e.y - h), 1, Math.round(h)); q.fillStyle = FLAKE[0]; q.fillRect(x, Math.round(e.y - h), 1, 1 + (i & 1)); q.fillStyle = FLAKE[4]; q.fillRect(x, Math.round(e.y), 1, 1); }
  };
  FX_FLOOR.add('awPush');
  const ax43 = ART.ashwalker.actFx;
  ART.ashwalker.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id, T0 = a.t0, U = a.actor, hot = awLit(U) ? 1 : 0; if (!av) return;
    const tip = (T, k = AW_TIP) => awAt(a, T, k, 0);
    if (id === 'awMatch' && due('43set', T0 + AW_FLARE)) { const p = tip(T0 + AW_FLARE, AW_POLE + 12); blast({ x: p.x, y: U.y, R: 24, sq: 0.7, hot: 0.9, t0: T0 + AW_FLARE, seed: 2, T: A2FX.ASH }); }
    if (id === 'awMill') for (const [i, s] of [[0, 0.62], [1, 1.0]]) if (due('43wh' + i, T0 + s)) Fx.kind('a2Bank', { x: av.x, y: U.y + 1, w: 26, r: 5, T: FLAKE, t0: T0 + s, life: 0.8, seed: 2 + i });
    if (id === 'awVault' && due('43pl', T0 + 0.95)) { const p = tip(T0 + 0.95); blast({ x: p.x, y: U.y, R: 19, sq: 0.7, t0: T0 + 0.95, hot: hot * 0.8, life: 0.6, seed: 3 }); Fx.kind('awCrack', { x: p.x, y: U.y + 1, r: 16, n: 5, hot, t0: T0 + 0.95, life: 1.5 }); }
    if (id === 'awVault' && due('43ju', T0 + 1.08)) blast({ x: av.x, y: U.y, R: 15, sq: 0.6, a0: dir < 0 ? -80 : -175, a1: dir < 0 ? -5 : -100, n: 5, t0: T0 + 1.08, life: 0.55 });
    if (id === 'awCurtain') { if (due('43scr', T0 + 0.8)) blast({ x: av.x + dir * 20, y: U.y, R: 12, sq: 0.6, n: 6, t0: T0 + 0.8, life: 0.5 }); if (due('43kk', T0 + 1.06)) for (let i = 0; i < 2; i++) blast({ x: av.x + dir * (12 + 16 * i), y: U.y, R: 24 + i * 6, a0: dir < 0 ? -175 : -80, a1: dir < 0 ? -100 : -5, n: 6, t0: T0 + 1.06 + i * 0.05, life: 0.65, seed: 1 + i }); }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const d = b.def, L = b.L, c = A1FX.hit(V, a, b, dir, 22, 2); if (!c) return;
      const on = (R, o = {}) => { if (due('43hit' + i, L)) { blast(Object.assign({ x: c.x, y: c.y, R, a0: -205, a1: 25, n: 11, t0: L, hot: hot * 1.1, seed: 1 + i % 3 }, o)); flakes(c.fx, c.fy - 26, L + 0.12, 9, c.fy); if (hot || o.hot) Fx.kind('a2Burn', { x: c.fx, y: c.fy + 1, r: 11, t0: L + 0.06, life: 2, seed: 9 + i }); } };
      if (d.match) on(31, { hot: 1.2, T: A2FX.ASH });
      if (d.mill) on(d.mill === 1 ? 25 : 28, d.mill === 1 ? {} : { y: c.y + 8 });
      if (d.vault === 1) { on(27, { y: c.y - 8, a0: dir < 0 ? -240 : -60, a1: dir < 0 ? -120 : 60 }); if (due('43vl', L + 0.3)) blast({ x: V.of(U).x, y: U.y, R: 20, sq: 0.55, t0: L + 0.3, n: 9, life: 0.6 }); }
      if (d.vault === 2) { const g = a.vaultAt || { x: c.fx - dir * 6, y: U.y }; if (due('43rip', L - 0.04)) { blast({ x: g.x, y: g.y, R: 42, a0: dir < 0 ? -165 : -100, a1: dir < 0 ? -80 : -15, n: 10, t0: L - 0.04, hot: hot * 1.1, seed: 3, life: 1 }); Fx.kind('awCrack', { x: g.x, y: g.y + 1, r: 28, n: 8, hot, t0: L - 0.04, life: 2 }); Fx.kind('awDirt', { x: g.x, y: g.y - 2, fy: g.y, dir, t0: L - 0.04, life: 1.1 }); } on(26); }
      if (d.curtain) on(33, { a0: dir < 0 ? -230 : -70, a1: dir < 0 ? -110 : 50, n: 12 });
      if (d.hook === 1) { if (due('43drag', L)) { Fx.kind('awPush', { x: c.fx, y: c.fy + 1, dir: -dir, seed: 4, t0: L, life: 0.55 }); blast({ x: c.fx, y: c.fy, R: 21, sq: 0.6, a0: dir < 0 ? -80 : -175, a1: dir < 0 ? -3 : -100, n: 7, t0: L, life: 0.6, seed: 2 }); } const tr = 0.08; if (due('43ht', L - tr)) Fx.kind('awSmear', { act: a, t0: L - tr, w: 0.1, t1: L + 0.08, life: 0.4, seed: 66 }); }
      if (d.hook === 2) { on(30, { y: c.y + 6 }); if (due('43slam', L + 0.03)) { blast({ x: c.fx, y: c.fy, R: 44, sq: 0.55, n: 13, t0: L + 0.03, hot: hot * 0.9, seed: 2, life: 1 }); Fx.kind('awCrack', { x: c.fx, y: c.fy + 1, r: 34, n: 9, hot, t0: L + 0.03, life: 2.2 }); Fx.kind('awDirt', { x: c.fx, y: c.fy - 2, fy: c.fy, dir: 0, t0: L + 0.03, life: 1.1 }); } }
    });
  };
  FX_KINDS.awCrack = (q, e, u, dt) => A1FX.cracks(q, { x: e.x, y: e.y, n: e.n, r: e.r, a0: 10, grow: 0.1, hot: 1, seed: 7 }, u, dt, e.hot ? ['#ffd878', '#ff9a34', '#8c2410'] : ['#8d8087', '#5d5159', '#3c333c']);
  FX_KINDS.awDirt = (q, e, u, dt) => A1FX.debris(q, { x: e.x, y: e.y, fy: e.fy, n: 9, sp: 120, up: 150, dir: e.dir, size: 4, w: 14, lie: 0.45, seed: 12 }, dt, ['#120e15', '#3c333c', '#6e6068', '#a2958a']);
  FX_FLOOR.add('awCrack');
}
