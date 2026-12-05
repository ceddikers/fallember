'use strict';
// Milestone 0's test shapes: a plain stand-in fighter and a training post. They exist to prove the
// timing engine, the stage and the checking pages before any real character is drawn.
//
// Each kind of fighter has an entry in ART: its poses (every channel a number, so poses blend), the
// pose it rests in, and draw(pose, store, o), which rasterises one frame facing right from its feet.

const ART = {};
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- cloth and hair
// Things that trail behind a body (a cape, a scarf's tail, a lock of hair) are chains of points
// stepped 60 times a second in stage space, so they lag behind every move the body makes and swing on
// after it stops. Adapted from Gravecaller's rig (sprite-library/reference/rig/biped.js) and the
// Rimewarden test game: each point is pulled toward where it would rest (at angle dir from the one
// before it, screen degrees: 0 ahead, 90 straight down, 180 straight back), keeps its own speed with
// damping, never stretches, stays off the floor and behind the body.
// An art with cloth has cloth(p, t): { name: { at, dir, n, seg, K, Z, droop, wave, wf } }, at being the
// chain's root from the feet. K is how hard it is pulled toward rest and Z how quickly it settles;
// droop bends the far end toward the ground; wave ripples it along its length.

function clothRest(spec) {
  const out = {};
  for (const k in spec) {
    const s = spec[k], pts = [{ x: s.at.x, y: s.at.y }];
    for (let i = 1; i < s.n; i++) {
      const a = (s.dir + (90 - s.dir) * (s.droop || 0) * i / (s.n - 1)) * D2R, q = pts[i - 1];
      pts.push({ x: q.x + Math.cos(a) * s.seg, y: q.y + Math.sin(a) * s.seg });
    }
    out[k] = pts;
  }
  return out;
}

function clothStep(ch, A, s, dt, t, floorY, maxX) {
  const P = ch, kr = 1 - Math.exp(-s.K * dt), dm = Math.max(0, 1 - 2 * s.Z * Math.sqrt(kr));
  P[0].x = P[0].px = A.x; P[0].y = P[0].py = A.y;
  for (let i = 1; i < P.length; i++) {
    const n = P[i], par = P[i - 1], k = i / (P.length - 1);
    const a = (s.dir + (90 - s.dir) * (s.droop || 0) * k + (s.wave || 0) * Math.sin(t * (s.wf || 5) - i * 0.9)) * D2R;
    const vx = (n.x - n.px) * dm, vy = (n.y - n.py) * dm;
    n.px = n.x; n.py = n.y;
    n.x += vx + (par.x + Math.cos(a) * s.seg - n.x) * kr;
    n.y += vy + (par.y + Math.sin(a) * s.seg - n.y) * kr;
    // cloth doesn't fold back on itself: each link turns at most bend degrees from the one before it
    // (the first from where the chain rests), and is never shorter than 0.7 of its length
    const prev = i > 1 ? Math.atan2(par.y - P[i - 2].y, par.x - P[i - 2].x) : s.dir * D2R, mb = (s.bend || 50) * D2R * (i === 1 ? 1.6 : 1);
    let ang = Math.atan2(n.y - par.y, n.x - par.x), d = ang - prev;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > mb) ang = prev + Math.sign(d) * mb;
    const L = clamp(Math.hypot(n.x - par.x, n.y - par.y), s.seg * 0.7, s.seg);
    n.x = par.x + Math.cos(ang) * L; n.y = par.y + Math.sin(ang) * L;
    if (n.y > floorY) n.y = floorY;
    if (n.x > maxX + (s.front || 0)) n.x = maxX + (s.front || 0);
  }
}

ART.puppet = {
  rest: 'idle',
  // adv: 0 at home, 1 in front of the target. lean: chest forward. crouch: hips lower. arm and blade:
  // degrees, 0 forward, 90 up. reach: how far the arm is out. step: front foot forward.
  poses: {
    idle: { adv: 0, lean: 0, crouch: 0, arm: -60, blade: 35, reach: 0.3, step: 0 },
    home: { adv: 0, lean: 0, crouch: 0, arm: -60, blade: 35, reach: 0.3, step: 0 },
    ready: { adv: 0, lean: 2, crouch: 2, arm: -30, blade: 50, reach: 0.5, step: 3 },
    dash: { adv: 1, lean: 6, crouch: 3, arm: -150, blade: 200, reach: 0.6, step: 7 },
    gatherA: { adv: 1, lean: -2, crouch: 1, arm: 120, blade: 140, reach: 0.7, step: 2 },
    cutA: { adv: 1, lean: 5, crouch: 2, arm: 10, blade: 5, reach: 1, step: 7 },
    followA: { adv: 1, lean: 6, crouch: 3, arm: -50, blade: -60, reach: 0.9, step: 8 },
    gatherB: { adv: 1, lean: 1, crouch: 5, arm: -120, blade: -150, reach: 0.7, step: 5 },
    cutB: { adv: 1, lean: 5, crouch: 1, arm: 20, blade: 30, reach: 1, step: 8 },
    followB: { adv: 1, lean: 3, crouch: -1, arm: 80, blade: 100, reach: 0.9, step: 7 },
    gatherC: { adv: 1, lean: -4, crouch: -2, arm: 95, blade: 104, reach: 1, step: 2 },
    cutC: { adv: 1, lean: 8, crouch: 5, arm: -15, blade: -20, reach: 1, step: 11 },
    followC: { adv: 1, lean: 9, crouch: 7, arm: -55, blade: -72, reach: 0.8, step: 11 },
    settle: { adv: 1, lean: 2, crouch: 1, arm: -60, blade: 20, reach: 0.4, step: 4 },
    slip: { adv: 1, lean: 10, crouch: 6, arm: -85, blade: -105, reach: 0.6, step: 10 },
  },
  shoulder: p => ({ x: Math.round(p.lean), y: -27 + Math.round(p.crouch) }),
  draw(p, st, o = {}) {
    const body = ramp('#7f93c2'), far = ramp('#56689a'), steel = ramp('#d5deee');
    const lean = Math.round(p.lean), cr = Math.round(p.crouch), step = Math.round(p.step);
    prBegin(-52, -72, 60, 8);
    const hip = { x: Math.round(lean * 0.3), y: -15 + cr }, chest = { x: lean, y: -27 + cr }, head = { x: Math.round(lean * 1.25) + 1, y: -35 + cr };
    prPart(); prCap(hip, { x: -4 - Math.round(step * 0.35), y: -2 }, 2.6, 2, far);
    prPart(); prCap(hip, { x: 4 + step, y: -2 }, 2.8, 2.2, body);
    prPart(); prCap(hip, chest, 4.2, 4.8, body);
    prPart(); prEll(head, 4.6, 4.8, body);
    const aa = p.arm * D2R, ba = p.blade * D2R, L = 6 + 7 * p.reach;
    const hand = { x: chest.x + Math.cos(aa) * L, y: chest.y - Math.sin(aa) * L };
    const tip = { x: hand.x + Math.cos(ba) * 22, y: hand.y - Math.sin(ba) * 22 };
    prPart(); prCap(hand, tip, 1.2, 0.7, steel, 0);
    prPart(); prCap(chest, hand, 2.2, 1.8, body);
    sprKeep(st, true, o.tint, '#ffd6a8');
  },
};

ART.post = {
  rest: 'idle',
  poses: { idle: { tilt: 0 } },
  draw(p, st, o = {}) {
    const wood = ramp('#8a6a4c'), straw = ramp('#c9a862'), rope = ramp('#6a4a3a');
    const k = Math.round(p.tilt);
    prBegin(-30, -60, 30, 8);
    prPart(); prCap({ x: 0, y: -1 }, { x: Math.round(k * 0.5), y: -30 }, 2.6, 2.2, wood);
    prPart(); prCap({ x: -11 + Math.round(k * 0.7), y: -27 }, { x: 11 + Math.round(k * 0.7), y: -27 }, 1.8, 1.8, wood);
    prPart(); prEll({ x: Math.round(k * 0.7), y: -22 }, 7, 10, straw);
    for (const y of [-27, -17]) { prPart(); prCap({ x: -6 + Math.round(k * 0.7), y }, { x: 6 + Math.round(k * 0.7), y }, 1, 1, rope, 0); }
    prPart(); prEll({ x: k, y: -39 }, 5.2, 5.4, straw);
    prPart(); prCap({ x: -5, y: -1 }, { x: 5, y: -1 }, 1.6, 1.6, wood);
    sprKeep(st, true, o.tint, '#ffd6a8');
  },
};
