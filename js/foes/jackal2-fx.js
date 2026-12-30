'use strict';
// THE ASH JACKAL, REMADE: how its five new moves look and sound, its arrival, its hurt and its fall (plan 25,
// docs/plan/done/25-area-2-enemies.md, "Act 1 > Ash Jackal" and section 11). The moves, its rule and its mind are
// js/foes/jackal2-moves.js; its body is js/foes/jackal.js.
//
//  - Cinder Trail: a full lap round one of them, the tail drawing a glowing line on the floor; the line shuts into a
//    low ring of fire (one body, the back half under them and the front half over their feet); a skid round behind
//    them, a coil, and a leap back through the middle that pulls the fire up into an arch behind it.
//  - Ash Double: a stamp, and a jackal of ash peels off its side (grey all through, dark eyes, no shadow), running
//    half a body ahead; it bursts on them into a soft puff of ash. The real one waits a beat with its eyes lit, its
//    paws leaving prints of sparks, and comes through the puff.
//  - Coal Kick: back turned, digging like a dog; three coals in high arcs, white-hot cooling to orange, each with a
//    smoke tail and a shadow on the floor that tightens as it comes down; each landing a small flare and a ring of sparks.
//  - Ash Devil: the howl, the ash on the floor spun up into a column taller than the hero (a hot core seen through
//    its gaps, a skirt of dust), herded along the row, wrapping each of them in turn.
//  - Fire Wheel: it bites its tail and becomes a hoop of fire with the dark shape of it curled inside, rolling through
//    them, wobbling round in a wide turn (the hoop seen edge-on as it turns), straightening, rolling back through;
//    two scorched tracks left on the floor crossing at the one it rolled through.
// The paths of the moves that leave the straight line (Trail, Devil, Wheel) are planned once from the move's own clock
// and set by View.posHook (chained, as js/foes/foepair-fx.js does).

const AJ_P = ART.jackal.poses;
Object.assign(AJ_P, {
  // ---- Cinder Trail: low and stretched with its tail dragging in the embers; the yip as the ring shuts; a skid
  // round behind them, the coil turned three-quarters to the camera, the leap, over, down, landing
  ajTrSet: ajP({ crouch: 4, lean: 3, bx: -3, neck: -14, head: 2, ear: 0.6, tail: -6, fire: 0.8, yaw: 8 }),
  ajTrRun: ajP({ gal: 1, run: 1, rise: 1, lean: 5, crouch: 1, neck: -14, head: 0, tail: -18, ear: 0.8, fire: 0.8 }),
  ajTrYip: ajP({ gal: 1, run: 1, rise: 1, lean: -2, neck: 14, head: 28, jaw: 1, tail: -10, ear: 0.6, fire: 1 }),
  ajTrSkid: ajP({ run: 1, lean: -9, crouch: 4, bx: -4, reach: 0.3, neck: -4, head: 8, tail: 12, ear: 0.4, fire: 1, yaw: 30 }),
  ajTrCoil: ajP({ crouch: 7, lean: -6, bx: -5, neck: -12, head: 6, tail: 22, ear: 1, fire: 1, yaw: 30 }),
  ajTrUp: ajP({ rise: 7, lean: -14, reach: 0.8, push: 1, neck: 6, head: 10, tail: 34, ear: 1, fire: 1, yaw: 6 }),
  ajTrOver: ajP({ rise: 9, lean: 6, reach: 1, push: 0.8, neck: -12, head: -2, jaw: 0.8, tail: 44, ear: 1, fire: 1 }),
  ajTrDown: ajP({ rise: 4, lean: 18, reach: 1, push: 0.4, neck: -20, head: -8, tail: 36, ear: 1, fire: 1 }),
  ajTrLand: ajP({ crouch: 5, lean: 6, bx: 2, neck: -14, head: 4, tail: 16, ear: 0.6, fire: 0.6 }),
  ajTrRunHome: ajP({ fl: 1, gal: 0.7, run: 1, rise: 0.5, lean: 3, neck: -8, tail: 22, ear: 0.4 }),
  // ---- Ash Double: up on its haunches and the forepaws slammed down (the copy peels off); the run with its eyes
  // lit; the brake and the wait while the copy goes in; the coil and the spring
  ajStampUp: ajP({ yaw: 14, rise: 3, lean: -16, crouch: 1, reach: 0.6, neck: 12, head: 12, tail: 24, ear: 0.6, fire: 1 }),
  ajStamp: ajP({ yaw: 10, crouch: 5, lean: 9, bx: 2, neck: -18, head: -2, tail: 30, ear: 1, fire: 1 }),
  ajStampHold: ajP({ yaw: 4, crouch: 3, lean: 4, neck: -12, head: 2, tail: 24, ear: 1, fire: 1 }),
  ajDbPeel: ajP({ yaw: 0, crouch: 3, lean: 6, neck: -14, head: 2, tail: 26, ear: 1, run: 1 }),
  ajDbLope1: ajP({ adv: 0.22, gal: 1, run: 1, rise: 1, lean: 3, neck: -12, head: 2, tail: 22, ear: 0.7, fire: 1 }),
  ajDbLope2: ajP({ adv: 0.48, gal: 1, run: 1, rise: 1, lean: 4, neck: -14, head: 2, tail: 26, ear: 0.8, fire: 1 }),
  ajDbBrake: ajP({ adv: 0.68, lean: -6, crouch: 3, bx: -3, neck: -6, head: 6, tail: 14, ear: 1, fire: 1 }),
  ajDbCoil: ajP({ adv: 0.7, crouch: 6, lean: 2, bx: -5, neck: -18, head: 2, tail: 20, ear: 1, fire: 1 }),
  ajDbSpring: ajP({ adv: 0.82, rise: 6, reach: 0.9, push: 1, lean: -2, neck: -22, head: 4, jaw: 0.5, ear: 1, tail: 24, fire: 1 }),
  // ---- Coal Kick: pulled up halfway, turned round (the head leads), its back to them, digging: the hind legs thrown
  // back in each kick, the head down and turned to watch under its belly; then a look back over its shoulder
  ajKkBrake: ajP({ adv: 0.45, lean: -5, crouch: 2, bx: -2, neck: 0, head: 6, tail: 12, ear: 0.4, fire: 0.6 }),
  ajKkTurnA: ajP({ adv: 0.45, yaw: 42, hyaw: 22, crouch: 1.5, lean: 1, neck: -4, head: 4, tail: 6, ear: 0.3, run: 1 }),
  ajKkTurnB: ajP({ adv: 0.45, yaw: 42, hyaw: -22, fl: 1, crouch: 1.5, lean: 1, neck: -4, head: 4, tail: 26, ear: 0.3, run: 1 }),
  ajKkSet: ajP({ adv: 0.45, fl: 1, yaw: 8, crouch: 3, lean: 10, neck: -22, head: -8, hyaw: -20, tail: 30, ear: 0.6, fire: 0.8 }),
  ajKkDig1: ajP({ adv: 0.45, fl: 1, yaw: 8, crouch: 3, lean: 12, pace: 1, neck: -26, head: -12, hyaw: -26, tail: 28, ear: 0.7, fire: 0.9, tuck: 0.3 }),
  ajKkDig2: ajP({ adv: 0.45, fl: 1, yaw: 8, crouch: 2, lean: 13, pace: 2, neck: -27, head: -12, hyaw: -28, tail: 34, ear: 0.7, fire: 0.9, tuck: 0.2 }),
  ajKkDig3: ajP({ adv: 0.45, fl: 1, yaw: 8, crouch: 3, lean: 12, pace: 3, neck: -26, head: -11, hyaw: -26, tail: 30, ear: 0.7, fire: 0.9, tuck: 0.3 }),
  ajKkKick: ajP({ adv: 0.45, fl: 1, yaw: 8, rise: 2.6, lean: 20, push: 1, crouch: 1, neck: -30, head: -14, hyaw: -34, tail: 52, ear: 1, fire: 1, jaw: 0.3 }),
  ajKkWatch: ajP({ adv: 0.45, fl: 1, yaw: 30, crouch: 1, lean: 2, neck: 8, head: 14, hyaw: -50, tail: 24, ear: 0.3, jaw: 0.4, fire: 0.7 }),
  ajKkLaugh: ajP({ adv: 0.45, fl: 1, yaw: 28, crouch: 1, lean: -2, neck: 16, head: 26, hyaw: -46, tail: 34, ear: 0.2, jaw: 1, fire: 1 }),
  ajKkRise: ajP({ adv: 0.45, fl: 1, yaw: 6, crouch: 1, neck: -4, head: 6, tail: 18, ear: 0.4 }),
  // ---- Ash Devil: braced, the head thrown right back in a long howl; then low behind its whirl, nipping at it
  ajHowlSet: ajP({ yaw: 16, crouch: 3, lean: 2, neck: -6, head: -4, tail: 10, ear: 0.6, fire: 0.6 }),
  ajHowl: ajP({ yaw: 14, crouch: 1, lean: -12, neck: 38, head: 56, jaw: 0.9, tail: 30, ear: 0.2, fire: 1 }),
  ajHowl2: ajP({ yaw: 12, lean: -15, neck: 42, head: 62, jaw: 1.05, tail: 36, ear: 0.1, fire: 1 }),
  ajHerd: ajP({ run: 1, gal: 0.6, lean: 5, crouch: 2, neck: -18, head: -2, tail: 20, ear: 1, fire: 0.8 }),
  ajHerd2: ajP({ run: 1, gal: 0.6, lean: 2, crouch: 4, bx: -3, neck: -14, head: 2, jaw: 0.6, tail: 26, ear: 1, fire: 1 }),
  ajHerdNip: ajP({ run: 1, gal: 0.6, lean: 12, crouch: 2, bx: 4, neck: -30, head: -6, jaw: 0.05, tail: 30, ear: 1, fire: 1 }),
  // ---- Fire Wheel: it curls round to its own tail and bites it (the tell); hidden while it is the wheel; out again
  ajWhSet: ajP({ yaw: 10, crouch: 4, lean: 4, neck: -10, head: 0, tail: 30, tailC: 1, ear: 0.8, fire: 0.8 }),
  ajWhCurl: ajP({ yaw: 6, crouch: 8, lean: 10, neck: -40, head: -30, hyaw: 30, tail: 70, tailC: 2, tuck: 0.6, ear: 1, fire: 1 }),
  ajWhBite: ajP({ yaw: 4, crouch: 10, lean: 16, neck: -52, head: -44, hyaw: 40, jaw: 0.2, tail: 92, tailC: 3, tuck: 1, ear: 1, fire: 1 }),
  ajWhHid: ajP({ yaw: 4, crouch: 10, lean: 16, neck: -52, head: -44, hyaw: 40, jaw: 0.2, tail: 92, tailC: 3, tuck: 1, ear: 1, fire: 1, hide: 1 }),
  ajWhOut: ajP({ yaw: 16, crouch: 6, lean: -4, neck: -8, head: 8, tail: 20, ear: 0.6, fire: 0.8 }),
  // (drawn inside the wheel by its effect, not by the view)
  ajWhBall: ajP({ crouch: 12, lean: 30, neck: -64, head: -66, hyaw: 10, tail: 120, tailC: 3, tuck: 1, jaw: 0.25, ear: 1, fire: 1 }),
  // ---- its fall: a yelp, curling up, a ball, then ash
  ajFallYelp: ajP({ yaw: 20, lean: -10, crouch: 2, neck: 24, head: 30, jaw: 1, ear: 1, tail: 30, fire: 0.6 }),
  ajFallCurl: ajP({ yaw: 24, crouch: 10, lean: 6, neck: -30, head: -20, tail: 60, tailC: 2, tuck: 0.6, ear: 1, jaw: 0.2 }),
  ajFallBall: ajP({ yaw: 26, crouch: 14, lean: 10, neck: -44, head: -34, tail: 84, tailC: 3, tuck: 1, ear: 1 }),
  // its arrival: pulling up out of the trot
  ajArrBrake: ajP({ lean: -5, crouch: 2, bx: -2, neck: 2, head: 6, tail: 10, ear: 0.2, yaw: 12 }),
});

// ---------------------------------------------------------------- the paths (planned from the move's own clock)
const ajS = (V, a, t) => V.dispTime(a, t) - a.t0;          // seconds into the move
const ajLt = (a, i) => a.blows[Math.min(i, a.blows.length - 1)].L - a.t0;
const ajHerm = (p0, p1, m0, m1, k) => { const k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p0 + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * p1 + (k3 - k2) * m1; };
// a path through timed points [[s, x, y], ...], speeds carried through each (zero at the ends)
function ajSpline(K, s) {
  const n = K.length;
  if (s <= K[0][0]) return { x: K[0][1], y: K[0][2] };
  if (s >= K[n - 1][0]) return { x: K[n - 1][1], y: K[n - 1][2] };
  let i = 0; while (i < n - 2 && s > K[i + 1][0]) i++;
  const vel = j => { if (j <= 0 || j >= n - 1) return [0, 0]; const a = K[j - 1], b = K[j + 1]; return [(b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0])]; };
  const A = K[i], B = K[i + 1], d = B[0] - A[0], k = (s - A[0]) / d, va = vel(i), vb = vel(i + 1);
  return { x: ajHerm(A[1], B[1], va[0] * d, vb[0] * d, k), y: ajHerm(A[2], B[2], va[1] * d, vb[1] * d, k) };
}

// Cinder Trail: the ring round them (lap from the top, the back, the way round: left, front, right, top again)
const AJT = { R: 56, ry: 19, th0: Math.PI / 2, tA: 0.3, tB: 0.75, skid: 0.38 };
const ajEll = (T, th) => ({ x: T.x + AJT.R * Math.cos(th), y: T.y - AJT.ry * Math.sin(th) });
function ajTrailAt(a, s) {
  const T = a.target, H = a.actor, L1 = ajLt(a, 0), L2 = ajLt(a, 1), w = TAU / (L1 - AJT.tB);
  if (s < AJT.tA) return { x: H.x, y: H.y, flip: null };
  if (s < AJT.tB) {
    // the run in to the top of the ring, arriving at the lap's speed, along it
    const d = AJT.tB - AJT.tA, k = (s - AJT.tA) / d, P = ajEll(T, AJT.th0);
    return { x: ajHerm(H.x, P.x, 0, -AJT.R * w * d, k), y: ajHerm(H.y, P.y, 0, 0, k), flip: false, lap: 0 };
  }
  const skidEnd = L1 + AJT.skid, thEnd = AJT.th0 + TAU + w * AJT.skid / 2;
  if (s < L1) { const th = AJT.th0 + w * (s - AJT.tB); return Object.assign(ajEll(T, th), { th, lap: 1, flip: Math.sin(th) < 0 }); }
  if (s < skidEnd) { const u = (s - L1) / AJT.skid, th = AJT.th0 + TAU + w * AJT.skid * (u - u * u / 2); return Object.assign(ajEll(T, th), { th, skid: u, flip: Math.sin(th) < 0 }); }
  const Ps = ajEll(T, thEnd), dx = T.x - Ps.x, dy = T.y - Ps.y, l = Math.hypot(dx, dy) || 1, Ld = { x: T.x + dx / l * 50, y: T.y + dy / l * 50 };
  const lA = L2 - 0.14, lB = L2 + 0.16;
  if (s < lA) return { x: Ps.x, y: Ps.y, flip: true };
  if (s < lB) {
    const k = (s - lA) / (lB - lA), kT = 0.14 / 0.3;
    const P = k < kT ? { x: lerp(Ps.x, T.x, k / kT), y: lerp(Ps.y, T.y, k / kT) } : { x: lerp(T.x, Ld.x, (k - kT) / (1 - kT)), y: lerp(T.y, Ld.y, (k - kT) / (1 - kT)) };
    return { x: P.x, y: P.y, up: 22 * Math.sin(Math.PI * k), flip: true, leap: k };
  }
  const hA = lB, hB = L2 + 0.94;
  if (s < hB) { const k = smooth((s - hA) / (hB - hA)); return { x: lerp(Ld.x, H.x, k), y: lerp(Ld.y, H.y, k), flip: true }; }
  return { x: H.x, y: H.y, flip: null };
}
// Ash Devil: the whirl's place (it forms in front of the jackal, then goes to each of them in turn, lingering on each)
function ajDevilTg(a) { return a.blows.map(b => b.tgt || a.target); }
function ajWhirlAt(a, s) {
  const H = a.actor, W0 = { x: H.x - 46, y: H.y + 2 }, tg = ajDevilTg(a), L = [0.92, ajLt(a, 0), ajLt(a, 1), ajLt(a, 2)];
  const pts = [W0, ...tg.map(u => ({ x: u.x + 2, y: u.y + 1 }))];
  if (s <= L[0]) return W0;
  for (let i = 0; i < 3; i++) if (s <= L[i + 1]) {
    const A = pts[i], B = pts[i + 1], k = smooth((s - L[i]) / (L[i + 1] - L[i])), same = Math.hypot(B.x - A.x, B.y - A.y) < 8;
    const mx = (A.x + B.x) / 2 + (same ? 34 : 0), my = (A.y + B.y) / 2 + (same ? 14 : 6 * (i % 2 ? -1 : 1));
    return { x: (1 - k) * (1 - k) * A.x + 2 * k * (1 - k) * mx + k * k * B.x, y: (1 - k) * (1 - k) * A.y + 2 * k * (1 - k) * my + k * k * B.y };
  }
  // and on past the last of them, spending itself
  const A = pts[3], B = pts[2], dx = A.x - B.x || -1, l = Math.abs(dx) < 8 ? 1 : Math.abs(dx), k = easeOut(clamp((s - L[3]) / 0.6, 0, 1));
  return { x: A.x + (Math.abs(dx) < 8 ? -1 : dx / l) * 50 * k, y: A.y + 4 * k };
}
function ajDevilAt(a, s) {
  const H = a.actor, L2 = ajLt(a, 2);
  if (s < 0.92) return { x: H.x, y: H.y, flip: null };
  const W = ajWhirlAt(a, Math.max(0.92, s - 0.2)), back = { x: W.x + 44, y: W.y + 5 };
  if (s < L2 + 0.3) {
    const k = smooth((s - 0.92) / 0.3), x = lerp(H.x, back.x, k), y = lerp(H.y, back.y, k), Wn = ajWhirlAt(a, s);
    return { x, y, flip: Wn.x > x + 2 };
  }
  const J = { x: ajWhirlAt(a, L2 + 0.1).x + 44, y: ajWhirlAt(a, L2 + 0.1).y + 5 }, hB = L2 + 0.82;
  if (s < hB) { const k = smooth((s - L2 - 0.3) / (hB - L2 - 0.3)); return { x: lerp(J.x, H.x, k), y: lerp(J.y, H.y, k), flip: true }; }
  return { x: H.x, y: H.y, flip: null };
}
// Fire Wheel: through them, on, round in a wide turn toward the camera, and back along a second line crossing the first
const AJW = { R: 17, start: 0.8 };
function ajWheelKeys(a) {
  if (a.ajWK) return a.ajWK;
  const H = a.actor, T = a.target, L1 = ajLt(a, 0), L2 = ajLt(a, 1);
  let ux = T.x - H.x, uy = T.y - H.y; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
  let nx = -uy, ny = ux; if (ny < 0) { nx = -nx; ny = -ny; }
  const at = (f, g) => [T.x + ux * f + nx * g, T.y + uy * f + ny * g];
  // (the rim of it is on them as the blow lands, not the middle: AJW.R and a little)
  const P2 = at(74, 16), l2 = Math.hypot(P2[0] - T.x, P2[1] - T.y) || 1, on2 = [T.x + (P2[0] - T.x) / l2 * 18, T.y + (P2[1] - T.y) / l2 * 18], Q = [T.x - (P2[0] - T.x) * 0.95, T.y - (P2[1] - T.y) * 0.95];
  a.ajWK = [[AJW.start, H.x, H.y], [L1, ...at(-18, 0)], [L1 + 0.22, ...at(78, 0)], [L1 + 0.46, ...at(124, 22)], [L1 + 0.7, ...P2], [L2, ...on2], [L2 + 0.22, ...Q], [L2 + 0.7, H.x, H.y]];
  return a.ajWK;
}
// its place at s, with how far it has rolled (for the turn of it), from a table worked out once
function ajWheelAt(a, s) {
  const K = ajWheelKeys(a);
  if (!a.ajWT) {
    const pts = [], dt = 1 / 120; let d = 0, prev = null;
    for (let q = AJW.start; q <= K[K.length - 1][0] + 1e-6; q += dt) { const p = ajSpline(K, q); if (prev) d += Math.hypot(p.x - prev.x, p.y - prev.y); pts.push({ x: p.x, y: p.y, d }); prev = p; }
    a.ajWT = { dt, pts };
  }
  const T = a.ajWT, i = clamp(Math.round((s - AJW.start) / T.dt), 0, T.pts.length - 1), j = clamp(i - 3, 0, T.pts.length - 1), p = T.pts[i], q = T.pts[j];
  return { x: p.x, y: p.y, d: p.d, vx: (p.x - q.x) / (3 * T.dt), vy: (p.y - q.y) / (3 * T.dt) };
}
function ajWheelPos(a, s) {
  const K = ajWheelKeys(a);
  if (s < AJW.start || s >= K[K.length - 1][0]) return { x: a.actor.x, y: a.actor.y, flip: null };
  const w = ajWheelAt(a, s);
  return { x: w.x, y: w.y, flip: w.vx > 0 };
}
const AJ_PATH = { ajTrail: ajTrailAt, ajDevil: ajDevilAt, ajWheel: ajWheelPos };
function ajPosAt(V, v, t) {
  const F = V.F, a = F && F.act;
  if (!a || a.actor !== v.u || !AJ_PATH[a.id] || v.u.down) return null;
  const o = AJ_PATH[a.id](a, ajS(V, a, t));
  return o ? { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up || 0), flip: o.flip == null ? null : !!o.flip } : null;
}
function ajHook() {
  if (View.posHook && View.posHook.aj) return;
  const ph0 = View.posHook;
  const h = function (v, t) { const o = ph0 ? ph0.call(this, v, t) : null; return o || ajPosAt(View, v, t); };
  if (ph0) for (const k in ph0) h[k] = ph0[k];          // (the other hooks' marks kept, so none wraps twice)
  h.aj = true; View.posHook = h;
}
{
  const rs0 = View.reset;
  View.reset = function (F) { ajHook(); return rs0.call(this, F); };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', ajHook);
}

// ---------------------------------------------------------------- on its body each frame
// Along a path its stride follows the ground it has covered (not how far it is from home), it turns three-quarters
// to the camera where its lap runs toward us or away, and its feet leave prints of sparks in the Ash Double.
// Struck, it yelps and skips back on three legs.
{
  const st0 = ART.jackal.state;
  ART.jackal.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a);
    if (a && a.actor === v.u && (AJ_PATH[a.id] || a.id === 'ajDouble')) {
      const G = v.ajG;
      if (!G || G.a !== a || t < G.t - 1e-6 || t - G.t > 0.3) v.ajG = { a, t, x: v.x, y: v.y, d: 0, n: 0 };
      else { G.d += Math.hypot(v.x - G.x, (v.y - G.y) * 1.4); G.x = v.x; G.y = v.y; G.t = t; }
      if (AJ_PATH[a.id]) p.gait = Math.round(v.ajG.d / 15 * 8) / 8;
      if (a.id === 'ajTrail') {
        const s = ajS(View, a, t), o = ajTrailAt(a, s), q = ajTrailAt(a, s - 0.04);
        if (o.lap != null || o.skid != null) { const vx = o.x - q.x, vy = o.y - q.y, l = Math.hypot(vx, vy * 2.6) || 1; p.yaw = 40 * (vy * 2.6) / l; }
      }
      // the real one's paws: a print of sparks where each comes down
      if (a.id === 'ajDouble') {
        const s = ajS(View, a, t), n = Math.floor((p.gait || 0) * 2);
        if (s > 0.6 && s < 1.3 && (p.run || 0) > 0.5 && n !== v.ajG.n) { v.ajG.n = n; Fx.kind('ajPrint', { x: v.x + (n % 2 ? 4 : -6), y: v.y + (n % 2 ? 1 : -1), t0: t, life: 0.9, floor: true, sd: n }); }
      }
    }
    // hurt: a yelp and a skip back, the near forefoot held up
    const h = v.hit;
    if (h && !v.u.down && !(a && a.actor === v.u) && t >= h.t0 && t - h.t0 < 0.62) {
      const s = t - h.t0, hop = s < 0.42 ? Math.abs(Math.sin(Math.PI * s / 0.21)) * 3.2 : 0;
      p.rise = (p.rise || 0) + hop; p.lame = Math.max(p.lame || 0, s < 0.45 ? 1 : 1 - (s - 0.45) / 0.17);
      p.bx = (p.bx || 0) - 4 * Math.min(1, s / 0.3) * (1 - clamp((s - 0.4) / 0.22, 0, 1));
    }
  };
  const hf0 = ART.jackal.hitFx;
  ART.jackal.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); if (!v.u.down) Sfx.play('ajYelp', 0.03); };
}

// ---------------------------------------------------------------- the effects
FX_FLOOR.add('ajTrailLine'); FX_FLOOR.add('ajPrint'); FX_FLOOR.add('ajScorch'); FX_FLOOR.add('ajHeap'); FX_FLOOR.add('ajCoalShadow');
const AJ_E = AJ_EMBER;          // ['#5a1a08', '#c8501a', '#ff8a2e', '#ffc870', '#fff0c0']
const AJ_CHAR = ['#0a0607', '#1a0e0c', '#2a1712'];
const AJ_GREY = ['#18151a', '#262126', '#383135', '#514848', '#756b66', '#a59a90'];
const ajAge = g => (g < 0.05 ? AJ_E[4] : g < 0.16 ? AJ_E[3] : g < 0.4 ? AJ_E[2] : g < 0.8 ? AJ_E[1] : AJ_E[0]);

// Cinder Trail: the line its tail draws, glowing where it is fresh and cooling behind; it chars once the ring is up
FX_KINDS.ajTrailLine = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = ajS(V, a, t), L1 = ajLt(a, 0), w = TAU / (L1 - AJT.tB), T = a.target;
  const thNow = AJT.th0 + w * clamp(s - AJT.tB, 0, L1 - AJT.tB), after = s - L1;
  let last = null;
  for (let th = AJT.th0; th <= thNow + 1e-6; th += 0.012) {
    const P = ajEll(T, th), x = Math.round(P.x), y = Math.round(P.y + 1);
    if (last && last.x === x && last.y === y) continue;
    last = { x, y };
    const g = s - (AJT.tB + (th - AJT.th0) / w);
    if (after > 0) { if (hash2(x, y, 3) < after * 2.2) continue; q.fillStyle = after < 0.1 ? AJ_E[1] : AJ_CHAR[1]; q.fillRect(x, y, 1, 1); continue; }
    q.fillStyle = ajAge(g); q.fillRect(x, y, 1, 1);
    if (g < 0.4) { q.fillStyle = g < 0.16 ? AJ_E[2] : AJ_E[0]; q.fillRect(x, y + 1, 1, 1); }
  }
  // the hot end where the tail drags
  if (after <= 0 && s > AJT.tB) { const P = ajEll(T, thNow); q.fillStyle = AJ_E[4]; q.fillRect(Math.round(P.x) - 1, Math.round(P.y), 2, 2); }
};
// the ring of fire: one low body round the ellipse, lit from where it shut both ways round; e.half 'b' (behind them,
// drawn on the floor layer) or 'f' (in front, over their feet)
FX_KINDS.ajRing = (q, e, u, dt, t) => {
  const R = AJT.R, ry = AJT.ry, cx = e.x, cy = e.y, len = 15, chase = clamp(dt / 0.14, 0, 1) * Math.PI;
  const I = Math.min(1, dt / 0.06) * (1 - smooth((dt - 0.5) / (e.life - 0.5)));
  if (I <= 0) return;
  const x0 = Math.round(cx - R - 8), y0 = Math.round(cy - ry - len - 6), W = 2 * R + 16, H = 2 * ry + len + 12, back = e.half === 'b';
  skBlaze(q, x0, y0, W, H, (x, y) => {
    if (back ? y > cy + 0.5 : y <= cy + 0.5) return 0;
    const dx = (x - cx) / R, dy = (cy - y) / ry, r = Math.hypot(dx, dy), d = Math.abs(r - 1) * R;
    if (d > 2.6) return 0;
    const th = Math.atan2(dy, dx), dd = ((th - AJT.th0) % TAU + TAU) % TAU, g = Math.min(dd, TAU - dd);          // how far round from where it shut
    if (g > chase) return 0;
    return I * (1 - d / 2.6) * (0.78 + 0.3 * ajNoise(th * 3, dt * 3, 7) + (g > chase - 0.4 ? 0.3 : 0));
  }, { len, wind: 0.04, seed: 23 + e.sd, t, wisp: 1 });
};
// the leap's arch: the fire pulled up along the path it flew, behind it
FX_KINDS.ajArch = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = ajS(V, a, t), lA = ajLt(a, 1) - 0.14, lB = ajLt(a, 1) + 0.16;
  const pts = [];
  for (let i = 0; i <= 14; i++) { const ss = lA + (lB - lA) * i / 14; if (ss > s) break; const o = ajTrailAt(a, ss); pts.push([o.x, o.y - (o.up || 0) - 10, ss]); }
  if (pts.length < 2) return;
  const fade = 1 - smooth((dt - 0.35) / (e.life - 0.35)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.round(Math.min(...xs) - 10), x1 = Math.round(Math.max(...xs) + 10), y1 = Math.round(Math.max(...ys) + 12), y0 = Math.round(Math.min(...ys) - 26);
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    let best = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], k = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(x - A[0] - dx * k, y - A[1] - dy * k), age = s - lerp(A[2], B[2], k);
      if (d < 3) best = Math.max(best, (1 - d / 3) * fade * (1 - clamp(age / 0.6, 0, 0.7)));
    }
    return best;
  }, { len: 20, wind: -0.12, seed: 31 + e.sd, t });
};

// Ash Double: the copy, drawn from the jackal's own art, all ash (grey through, its eyes dark), with no shadow
const AJC_K = [[0.3, 'ajStampHold', 0], [0.55, 'ajDbPeel', 0.2], [0.68, 'ajDbLope1', 0.13, 'in'], [0.9, 'ajDbLope2', 0.22, 'lin'], [1.02, 'ajDbSpring', 0.12, 'lin'], [1.1, 'ajNip', 0.08, 'lin']];
const AJC_ADV = [[0.55, 0], [0.86, 0.63], [1.0, 0.9], [1.1, 1.0]];
function ajAshen(st, k) {
  if (!st.c || st.w <= 1) return;
  const w = st.w, h = st.h, img = st.g.getImageData(0, 0, w * 4, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const hot = d[i] > 200 && d[i + 1] > 90 && d[i + 2] < 120, L = (d[i] + d[i + 1] + d[i + 2]) / 3;
    if (hot) { d[i] = 26; d[i + 1] = 24; d[i + 2] = 26; continue; }
    if (k === 'wheel') { d[i] = Math.round(22 + L * 0.28); d[i + 1] = Math.round(9 + L * 0.1); d[i + 2] = Math.round(8 + L * 0.08); continue; }
    d[i] = Math.round(62 + L * 0.82); d[i + 1] = Math.round(58 + L * 0.78); d[i + 2] = Math.round(56 + L * 0.74);
  }
  st.g.putImageData(img, 0, 0);
}
function ajLin(K, s) { if (s <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (s <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (s - K[i][0]) / (K[i + 1][0] - K[i][0])); return K[K.length - 1][1]; }
FX_KINDS.ajCopy = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = ajS(V, a, t), fake = ajLt(a, 0) - AJ_FAKE;
  if (s < 0.3 || s >= fake) return;
  const H = a.actor, S = V.strikeAt(a), dir = V.dirOf(a.actor), peel = smooth((s - 0.3) / 0.3), adv = ajLin(AJC_ADV, s);
  const x = Math.round(lerp(H.x, S.x, adv) + dir * 6 * peel), y = Math.round(lerp(H.y, S.y, adv) + 9 * peel);
  const K = e.K || (e.K = AJC_K.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })));
  const p = Object.assign({}, poseAt(K, AJ_P, 'idle', s));
  p.gait = Math.round(Math.abs(x - H.x) / 15 * 8) / 8; p.fire = 0; p.hide = 0; p.q = Math.floor(s * 30) / 30;
  const key = Object.values(p).map(n => Math.round(n * 4)).join();
  e.st = e.st || {};
  if (e.key !== key) { e.key = key; ART.jackal.draw(p, e.st, {}); ajAshen(e.st); }
  // it comes out of the real one's side, thin at first; ash smokes off it as it runs
  const al = (0.35 + 0.55 * peel) * (s > fake - 0.05 ? 0.8 : 1);
  sprDraw(q, e.st, x, y, { alpha: al, flip: dir > 0 });
  for (let i = 0; i < 5; i++) {
    const g = (s * 3 + i * 0.2) % 1, hx = x - dir * (8 + g * 20) + (hash2(i, Math.floor(s * 3 + i * 0.2), 5) - 0.5) * 14, hy = y - 30 + g * -10 + hash2(i, 9, 5) * 10;
    if (g > 0.75) continue;
    q.fillStyle = AJ_GREY[g < 0.3 ? 4 : 3]; q.globalAlpha = 0.6 * (1 - g); q.fillRect(Math.round(hx), Math.round(hy), 2, 1);
  }
  q.globalAlpha = 1;
};
// a soft puff of ash (the copy bursting): one body of ash on 2x2 cells, swelling, rising and thinning away
const AJ_PUFF = { F: new Float32Array(0) };          // (kept from one puff to the next)
FX_KINDS.ajAshPuff = (q, e, u, dt) => {
  const R = e.r || 20, k = easeOut(clamp(dt / 0.28, 0, 1)), fade = clamp((dt - 0.18) / (e.life - 0.18), 0, 1), sd = e.sd || 3;
  const W = Math.round(R * 3.6), H = Math.round(R * 3.2), x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - H * 0.64), P = [];
  for (let i = 0; i < 11; i++) {
    const h = j => hash2(i, j, sd), ang = h(1) * TAU, rr = R * (0.15 + 0.75 * h(2)) * k;
    const r = (4 + h(4) * 7) * (0.45 + 0.75 * k) * R / 20; P.push(e.x + Math.cos(ang) * rr * 1.25, e.y + Math.sin(ang) * rr * 0.75 - dt * (10 + h(5) * 16) - h(3) * 5 * k, r, r * 0.85);
  }
  const F = AJ_PUFF.F.length < W * H ? (AJ_PUFF.F = new Float32Array(W * H)) : AJ_PUFF.F.fill(0, 0, W * H), nP = P.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x0 + x, py = y0 + y;
    let d = 0;
    for (let i = 0; i < nP; i += 4) { const dy = (py - P[i + 1]) / P[i + 3]; if (dy >= 1 || dy <= -1) continue; const dx = (px - P[i]) / P[i + 2], q2 = dx * dx + dy * dy; if (q2 < 1) d += (1 - q2) * (1 - q2); }
    if (!d) continue;          // (2026-12-30: outside every ball of it there is no ash, whatever the grain says)
    const n = ajNoise((px - e.x) * 0.16, (py - e.y) * 0.12 + dt * 2.5, sd + 4) * 0.7 + ajNoise((px - e.x) * 0.35, (py - e.y) * 0.3 + dt * 4, sd + 9) * 0.3;
    d *= 0.35 + 1.3 * n;
    d -= fade * (0.7 + 0.6 * n);
    F[y * W + x] = 1 - Math.exp(-Math.max(0, d) * 2);
  }
  const last = AJ_ASH.length - 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = F[y * W + x];
    if (c < 0.1 || (c < 0.3 && bayer(x0 + x, y0 + y) < (0.3 - c) / 0.2)) continue;
    const ul = F[Math.max(0, y - 2) * W + Math.max(0, x - 2)], dn = F[Math.min(H - 1, y + 2) * W + x];
    const v2 = 0.3 + clamp((c - ul) * 2.4, -0.6, 0.8) * 0.75 - clamp((c - dn) * 1.2, 0, 0.4) * 0.4 + (bayer(x0 + x, y0 + y) - 0.5) * 0.08;
    let col = AJ_ASH[last][1];
    for (const [lim, cc] of AJ_ASH) if (v2 >= lim) { col = cc; break; }
    q.globalAlpha = c < 0.4 ? 0.55 : c < 0.6 ? 0.8 : 1; q.fillStyle = col; q.fillRect(x0 + x, y0 + y, 1, 1);
  }
  q.globalAlpha = 1;
};
// a paw print of sparks on the floor, cooling
FX_KINDS.ajPrint = (q, e, u, dt) => {
  const c = u < 0.15 ? AJ_E[4] : u < 0.35 ? AJ_E[3] : u < 0.6 ? AJ_E[2] : u < 0.85 ? AJ_E[1] : AJ_E[0], x = Math.round(e.x), y = Math.round(e.y);
  q.fillStyle = c; q.fillRect(x, y, 2, 1);
  if (u < 0.6) { q.fillRect(x - 1, y - 1, 1, 1); q.fillRect(x + 2, y - 1, 1, 1); }
  if (u < 0.4) { q.fillStyle = AJ_E[3]; q.fillRect(x + (e.sd % 2), Math.round(y - 2 - dt * 20), 1, 1); }
};

// Coal Kick: a live coal in its high arc, its smoke tail behind it, and its shadow on the floor
function ajCoalAt(e, tt) {
  const k = clamp((tt - e.tA) / (e.tB - e.tA), 0, 1), gy = lerp(e.y0, e.y1, k), h = lerp(e.h0, e.h1, k) + e.apex * 4 * k * (1 - k);
  return { x: lerp(e.x0, e.x1, k), gy, h, k };
}
FX_KINDS.ajCoal = (q, e, u, dt, t) => {
  const c = ajCoalAt(e, t);
  // the smoke tail: a thin grey trail along where it has been, broken and thinning
  for (let j = 1; j <= 12; j++) {
    const p = ajCoalAt(e, t - j * 0.022);
    if (p.k <= 0) break;
    if (hash2(j + Math.floor(t * 20), 7, e.sd) < 0.25) continue;
    q.globalAlpha = 0.7 * (1 - j / 13); q.fillStyle = AJ_GREY[j < 4 ? 2 : j < 8 ? 3 : 4];
    q.fillRect(Math.round(p.x + j * 0.4), Math.round(p.gy - p.h - j * 0.5), j < 5 ? 2 : 1, 1);
  }
  q.globalAlpha = 1;
  const x = Math.round(c.x), y = Math.round(c.gy - c.h), core = c.k < 0.3 ? AJ_E[4] : c.k < 0.65 ? AJ_E[3] : AJ_E[2], rim = c.k < 0.5 ? AJ_E[2] : AJ_E[1], f = Math.floor(t * 15) % 4;
  q.globalAlpha = 0.35; q.fillStyle = AJ_E[2]; q.fillRect(x - 3, y - 2, 6, 4); q.fillRect(x - 2, y - 3, 4, 6); q.globalAlpha = 1;          // its glow
  q.fillStyle = rim; q.fillRect(x - 2, y - 1, 4, 2); q.fillRect(x - 1, y - 2, 2, 4);
  q.fillStyle = AJ_E[0]; q.fillRect(x - 2 + (f % 2) * 3, y - 1 + (f >> 1), 1, 1);
  q.fillStyle = core; q.fillRect(x - 1, y - 1, 2, 2); if (c.k < 0.5) { q.fillStyle = AJ_E[4]; q.fillRect(x - 1 + (f % 2), y - 1, 1, 1); }
};
FX_KINDS.ajCoalShadow = (q, e, u, dt, t) => {
  const c = ajCoalAt(e, t), r = Math.round(1 + c.h * 0.05), x = Math.round(c.x), y = Math.round(c.gy);
  q.globalAlpha = clamp(0.75 - c.h / 160, 0.2, 0.7); q.fillStyle = '#060406';
  q.fillRect(x - r, y, 2 * r + 1, 1); if (r > 1) q.fillRect(x - r + 1, y - 1, 2 * r - 1, 1);
  q.globalAlpha = 1;
};
// where a coal comes down: a small flare, one body of fire, pulling in as it dies
FX_KINDS.ajPop = (q, e, u, dt, t) => {
  const r0 = (e.r || 6) * (1 - easeIn(clamp(dt / (e.life * 0.8), 0, 1))) + 0.5, I = Math.min(1, dt / 0.04);
  skBlaze(q, Math.round(e.x - 14), Math.round(e.y - 26), 28, 34, (x, y) => { const d = Math.hypot(x - e.x, (y - e.y) * 1.3); return d < r0 ? I * (1 - d / r0 * 0.6) : 0; }, { len: 14, wind: 0.05, seed: 41 + e.sd, t });
};
// a coal that fell off them, smouldering on the floor
FX_KINDS.ajEmber = (q, e, u, dt) => {
  const k = clamp(dt / 0.18, 0, 1), x = Math.round(e.x + e.dx * easeOut(k)), y = Math.round(lerp(e.y0, e.y1, k * k) - (k < 1 ? 0 : 0));
  q.fillStyle = u < 0.3 ? AJ_E[3] : u < 0.6 ? AJ_E[2] : u < 0.85 ? AJ_E[1] : AJ_E[0]; q.fillRect(x, y - 1, 2, 2);
  if (u > 0.2 && u < 0.9 && Math.floor(dt * 8) % 3 === 0) { q.fillStyle = AJ_GREY[3]; q.fillRect(x + 1, Math.round(y - 3 - (dt * 10) % 4), 1, 1); }
};

// Ash Devil: the whirl. Rings of ash streaks stacked up a funnel (narrow at the floor, wide at the top), each turning;
// the half of each ring behind them goes on the floor layer (e.half 'b', with the hot core), the half in front over
// them (e.half 'f'). Its top sways; a skirt of dust drags round its foot.
function ajWhirlShape(a, s) {
  const L2 = ajLt(a, 2), grow = smooth((s - 0.45) / 0.5), die = smooth((s - L2 - 0.1) / 0.55);
  return { H: 96 * grow * (1 - 0.35 * die), k: grow * (1 - die), die };
}
FX_KINDS.ajWhirl = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = ajS(V, a, t), W = ajWhirlAt(a, s), S = ajWhirlShape(a, s), back = e.half === 'b';
  if (S.k <= 0.02) return;
  const Hc = Math.round(S.H), by = Math.round(W.y), spin = s * 7, sq = Math.floor(s * 15) / 15;
  const rad = f => (9 + 22 * Math.pow(f, 1.1)) * (0.55 + 0.45 * S.k) + Math.sin(s * 5 + f * 9) * 1.2;
  const cxOf = f => W.x + Math.sin(s * 3 + f * 4) * 5 * f + Math.sin(s * 11 + f * 13) * 1.2;
  if (back) {
    // the hot core: a thin column of fire up its middle, seen through the gaps in the ash in front of it
    const hc = Math.round(Hc * 0.72);
    skBlaze(q, Math.round(W.x - 12), by - hc - 10, 24, hc + 10, (x, y) => {
      const f = (by - y) / Math.max(1, Hc), dx = Math.abs(x - cxOf(f));
      if (dx > 3 || y > by - 3 || f > 0.72) return 0;
      const n = ajNoise(y * 0.12 - s * 7, 2, 11);
      return n < 0.42 ? 0 : (1 - dx / 3) * S.k * (0.45 + 0.6 * (n - 0.42));
    }, { len: 8, wind: 0, seed: 51 + e.sd, t, wisp: 0.4 });
  }
  // the ash wall, turning: streaks wound round the funnel (the near half over them, the far half behind), lit from the
  // upper left, the edges dense where the wall is seen side-on, the top fraying away
  const last = AJ_ASH.length - 1;
  for (let y = by - Hc; y < by + 4; y++) {
    const f = clamp((by - y) / Math.max(1, Hc), 0, 1), r = rad(f) + (f < 0.08 ? (0.08 - f) * 120 : 0), cx = cxOf(f), ry = by - y < 6 ? 0.5 : 1;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = (x + 0.5 - cx) / r;
      if (Math.abs(dx) > 1) continue;
      const ph = Math.asin(dx), uu = (back ? Math.PI - ph : ph) + spin * (1.15 - 0.4 * f);
      const n = ajNoise(uu * 1.9 + f * 3, f * 7 - sq * 1.6, 13 + (back ? 5 : 0)) * 0.75 + ajNoise(uu * 4.5, f * 16 - sq * 3, 19) * 0.25;
      let d = n * 1.8 - 0.82 + 0.3 * dx * dx;
      d *= S.k * (1 - smooth((f - 0.78) / 0.22) * (0.6 + 0.6 * (1 - n))) * ry;
      if (back) d *= 0.7;
      if (d < 0.12 || (d < 0.3 && bayer(x, y) < (0.3 - d) / 0.18)) continue;
      const v2 = (back ? 0.14 : 0.32) + (-dx) * 0.24 + (n - 0.5) * 0.8 - (1 - f) * 0.06 + (bayer(x, y) - 0.5) * 0.06;
      let col = AJ_ASH[last][1];
      for (const [lim, cc] of AJ_ASH) if (v2 >= lim) { col = cc; break; }
      q.globalAlpha = d < 0.45 ? 0.7 : 1; q.fillStyle = col; q.fillRect(x, y, 1, 1);
    }
  }
  q.globalAlpha = 1;
};

// Fire Wheel: the hoop (one body of fire round the dark shape of it curled up inside, turning as it rolls), seen
// edge-on as it turns toward the camera and wobbling there, and the scorched tracks it leaves
FX_KINDS.ajWheel = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = ajS(V, a, t), K = ajWheelKeys(a), end = K[K.length - 1][0];
  const on = smooth((s - 0.7) / 0.1) * (1 - smooth((s - end) / 0.12));
  if (on <= 0) return;
  const w = s < AJW.start ? { x: a.actor.x, y: a.actor.y, d: 0, vx: -1, vy: 0 } : ajWheelAt(a, Math.min(s, end - 1e-3));
  const R = AJW.R, L1 = ajLt(a, 0), turn = bump(s, L1 + 0.2, 0.52), wob = Math.sin((s - L1 - 0.2) * 26) * 5 * turn;
  const sq = clamp(Math.abs(w.vx) / (Math.hypot(w.vx, w.vy * 2.6) || 1), 0.28, 1), cx = w.x, cy = w.y - R - 1, dirx = w.vx >= 0 ? 1 : -1;
  // the jackal curled inside, dark against the fire, turning
  e.st = e.st || {};
  if (!e.drawn) { e.drawn = true; const p = Object.assign({}, AJ_P.ajWhBall); ART.jackal.draw(p, e.st, {}); ajAshen(e.st, 'wheel'); }
  const roll = -dirx * w.d / R;
  if (sq > 0.45) sprDraw(q, e.st, Math.round(cx), Math.round(cy + R - 2 + 14), { alpha: on * clamp((sq - 0.45) / 0.3, 0, 1), flip: dirx > 0, roll, piv: 14 });
  // Brighten the leading edge as each pass bears down on the party.
  const next = a.blows.find(b => b.L > t);
  const charge = next ? clamp(1 - (next.L - t) / 0.34, 0, 1) : 0;
  const rx = R * sq, len = 12, x0 = Math.round(cx - R - 14), y0 = Math.round(cy - R - len - 8), Wb = 2 * R + 28, Hb = 2 * R + len + 14;
  skBlaze(q, x0, y0, Wb, Hb, (x, y) => {
    const ly = (cy - y) / R, dx = (x - cx - wob * ly) / Math.max(2, rx), r = Math.hypot(dx, ly), d = Math.abs(r - 1) * Math.min(R, rx * 1.2 + 4);
    if (d > 3) return 0;
    const ang = Math.atan2(ly, dx), trail = 0.75 + 0.35 * Math.cos(ang - (dirx > 0 ? Math.PI : 0)) * 0.5 + 0.25 * ajNoise(ang * 2 + w.d * 0.1, s * 4, 3);
    return on * (1 - d / 3) * (trail + charge * Math.max(0, dirx * dx));
  }, { len, wind: -dirx * 0.28, seed: 61 + e.sd, t });
};
FX_KINDS.ajScorch = (q, e, u, dt, t) => {
  const a = e.a, V = e.V, s = Math.min(ajS(V, a, t), e.sEnd), K = ajWheelKeys(a), fadeOut = clamp((dt - (e.life - 0.8)) / 0.8, 0, 1);
  if (s < AJW.start) return;
  const n = Math.floor((s - AJW.start) * 60);
  let last = null;
  for (let i = 0; i <= n; i++) {
    const ss = AJW.start + i / 60;
    if (ss > K[K.length - 1][0] - 0.2) break;
    const w = ajWheelAt(a, ss), x = Math.round(w.x), y = Math.round(w.y + 1), g = ajS(V, a, t) - ss;
    if (last && last.x === x && last.y === y) continue;
    last = { x, y };
    if (fadeOut > 0 && hash2(x, y, 9) < fadeOut) continue;
    q.fillStyle = g < 0.12 ? AJ_E[3] : g < 0.35 ? AJ_E[2] : g < 0.8 ? AJ_E[1] : AJ_CHAR[2];
    q.fillRect(x - 1, y, 3, 1);
    q.fillStyle = g < 0.5 ? AJ_E[0] : AJ_CHAR[0]; q.fillRect(x, y + 1, 1, 1);
  }
};

// its fall: a small heap of ash, ember points going out in it
FX_KINDS.ajHeap = (q, e, u, dt) => {
  const k = smooth(dt / 0.7), fade = clamp((dt - (e.life - 0.8)) / 0.8, 0, 1), w = 13 * k, h = 6 * k;
  if (w < 1) return;
  for (let yy = 0; yy <= Math.ceil(h); yy++) {
    const half = w * Math.sqrt(Math.max(0, 1 - yy / (h + 0.5)));
    for (let xx = -Math.round(half); xx <= Math.round(half); xx++) {
      const X = Math.round(e.x + xx), Y = Math.round(e.y - yy);
      if (fade > 0 && hash2(X, Y, 21) < fade) continue;
      const lit = (xx < 0 ? 1 : 0) + (yy > h * 0.5 ? 1 : 0) + (hash2(X, Y, 22) > 0.7 ? 1 : 0);
      q.fillStyle = AJ_GREY[clamp(1 + lit, 0, 5)]; q.fillRect(X, Y, 1, 1);
    }
  }
  for (let i = 0; i < 4; i++) {
    const on = dt < 0.6 + i * 0.5 && Math.floor(dt * 6 + i) % 4 !== 0;
    if (!on) continue;
    q.fillStyle = dt < 0.5 + i * 0.3 ? AJ_E[2] : AJ_E[1];
    q.fillRect(Math.round(e.x - 7 + hash2(i, 1, 23) * 14), Math.round(e.y - hash2(i, 2, 23) * h), 1, 1);
  }
};
// the coal it was playing with, rolling away and going dark
FX_KINDS.ajRollCoal = (q, e, u, dt) => {
  const k = 1 - Math.exp(-dt * 2.4), x = Math.round(e.x + 34 * k), y = Math.round(e.y), f = Math.floor(34 * k / 2) % 2;
  q.fillStyle = u < 0.3 ? AJ_E[3] : u < 0.6 ? AJ_E[2] : u < 0.85 ? AJ_E[1] : AJ_E[0]; q.fillRect(x, y - 2, 2, 2);
  q.fillStyle = AJ_E[0]; q.fillRect(x + f, y - 2 + f, 1, 1);
};

// ---------------------------------------------------------------- set off as its moves play
const AJ_FX = {
  ajTrail(V, a, t, due) {
    const T0 = a.t0, L1 = a.blows[0].L, L2 = a.blows[1].L, H = a.actor, tg = a.target, P = s => ajTrailAt(a, s - T0);
    if (due('go', T0 + AJT.tA)) { Fx.dust({ x: H.x + 8, y: H.y, dir: 1, n: 5, t0: T0 + AJT.tA }); Sfx.play('dash', T0 + AJT.tA - t); }
    if (due('line', T0 + AJT.tB - 0.05)) { Fx.kind('ajTrailLine', { a, V, floor: true, t0: T0 + AJT.tB - 0.05, life: L1 - T0 - AJT.tB + 0.6 }); Sfx.play('ajCoals', T0 + AJT.tB - t); }
    if (due('yip', L1 - 0.06)) Sfx.play('ajYip', L1 - 0.06 - t);
    if (due('ring', L1)) {
      for (const half of ['b', 'f']) Fx.kind('ajRing', { x: tg.x, y: tg.y, half, floor: half === 'b', t0: L1, life: 1.1, sd: half === 'b' ? 0 : 5 });
      V.lights.push({ x: tg.x, y: tg.y - 6, r: 70, col: [255, 130, 50], a: 0.32, t0: L1, life: 1.0 });
      const c = ajEll(tg, AJT.th0);
      Fx.sparks({ x: c.x, y: c.y - 2, dx: 0, dy: -1, n: 12, speed: 110, t0: L1, tones: ['#fff6dc', '#ffc870', '#ff8a2e'] });
    }
    for (let i = 0; i < 5; i++) { const T = L1 + 0.03 + i * 0.07; if (due('sk' + i, T)) { const o = P(T); Fx.dust({ x: o.x, y: o.y, dir: 1, n: 3, t0: T }); } }
    if (due('skid', L1 + 0.02)) Sfx.play('ajSkid', L1 + 0.02 - t);
    if (due('leap', L2 - 0.14)) {
      const o = P(L2 - 0.14);
      Fx.dust({ x: o.x - 4, y: o.y, dir: -1, n: 6, t0: L2 - 0.14 });
      Fx.kind('ajArch', { a, V, t0: L2 - 0.14, life: 0.95, sd: 3 });
      Sfx.play('ajLeapUp', L2 - 0.14 - t);
    }
    if (due('land', L2 + 0.16)) { const o = P(L2 + 0.16); for (const d of [-1, 1]) Fx.dust({ x: o.x + d * 6, y: o.y, dir: d, n: 4, t0: L2 + 0.16 }); Sfx.play('step', L2 + 0.16 - t); }
  },
  ajDouble(V, a, t, due) {
    const T0 = a.t0, b = a.blows[0], fake = b.L - AJ_FAKE, H = a.actor, dir = V.dirOf(H);
    if (due('stamp', T0 + 0.24)) {
      for (const d of [-1, 1]) Fx.dust({ x: H.x + d * 10, y: H.y, dir: d, n: 5, t0: T0 + 0.24 });
      Fx.kind('ajAshPuff', { x: H.x + 4, y: H.y - 6, r: 12, t0: T0 + 0.26, life: 0.6, sd: 2 });
      V.shake = { t0: T0 + 0.24, amp: 1.5, len: 0.14, down: true };
      Sfx.play('ajStamp', T0 + 0.24 - t);
    }
    if (due('copy', T0 + 0.3)) { Fx.kind('ajCopy', { a, V, t0: T0 + 0.3, life: fake - T0 - 0.3 + 0.02 }); Sfx.play('ajPeel', T0 + 0.34 - t); }
    if (due('burst', fake)) {
      const S = V.strikeAt(a);
      Fx.kind('ajAshPuff', { x: S.x + dir * 6, y: S.y - 18, r: 20, t0: fake, life: 0.85, sd: 7 });
      Fx.kind('ajTuft', { x: S.x + dir * 4, y: S.y - 20, dir, n: 8, floorY: S.y + 2, life: 0.9, t0: fake });
      Sfx.play('ajCopyBurst', fake - t);
    }
    if (due('eyes', fake - 0.06)) V.lights.push({ follow: V.of(H), x: H.x, y: H.y - 32, r: 22, col: [255, 140, 50], a: 0.25, t0: fake - 0.06, life: 0.5 });
    if (due('spring', b.L - 0.28)) { const S = V.strikeAt(a), x = lerp(H.x, S.x, 0.7); Fx.dust({ x: x + 10, y: H.y, dir: 1, n: 6, t0: b.L - 0.28 }); Sfx.play('dash', b.L - 0.28 - t); }
  },
  ajKick(V, a, t, due) {
    const H = a.actor, S = V.strikeAt(a), jx = lerp(H.x, S.x, 0.45), hx = jx - 20, c = V.contactAt(a);
    a.blows.forEach((b, i) => {
      const k0 = a.t0 + b.def.kickAt;
      if (due('kick' + i, k0)) {
        const o = { x0: hx, y0: H.y, h0: 6, x1: c.x + 2, y1: a.target.y, h1: a.target.y - c.y - 2, apex: [40, 54, 70][i], tA: k0, tB: b.L, t0: k0, life: b.L - k0 + 0.01, sd: i };
        Fx.kind('ajCoal', o); Fx.kind('ajCoalShadow', Object.assign({}, o, { floor: true }));
        Fx.dust({ x: hx, y: H.y, dir: -1, n: 6, t0: k0 });
        Fx.kind('ajTuft', { x: hx, y: H.y - 4, dir: -1, n: 5, floorY: H.y + 2, life: 0.7, t0: k0 });
        Sfx.play('ajDig', k0 - 0.06 - t); Sfx.play('ajCoalUp', k0 - t);
      }
      if (!(a.done && i >= a.bi) && due('pop' + i, b.L)) {
        const x = c.x + 2, y = c.y + 2;
        Fx.kind('ajPop', { x, y, r: 6 + i, t0: b.L, life: 0.42, sd: i });
        Fx.ring({ x, y: y + 4, t0: b.L, r0: 3, r1: 18 + i * 3, life: 0.3, tones: ['#fff0c0', '#ffc870', '#c8501a'] });
        for (const d of [-1, 1]) Fx.sparks({ x, y, dx: d, dy: -0.8, n: 6, speed: 120, t0: b.L, tones: ['#fff6dc', '#ffc870', '#ff8a2e'] });
        V.lights.push({ x, y, r: 34, col: [255, 140, 60], a: 0.3, t0: b.L, life: 0.25 });
        Fx.kind('ajEmber', { x, y0: y, y1: a.target.y, dx: 6 + i * 3, t0: b.L + 0.12, life: 1.1 });
      }
    });
    for (let i = 0; i < 8; i++) { const T = a.t0 + 0.66 + i * 0.1; if (T < a.t0 + 1.4 && due('dig' + i, T)) Fx.dust({ x: hx, y: H.y, dir: -1, n: 2, t0: T }); }
  },
  ajDevil(V, a, t, due) {
    const T0 = a.t0, L2 = a.blows[2].L, H = a.actor;
    if (due('howl', T0 + 0.42)) { Sfx.play('ajHowl', T0 + 0.42 - t); V.lights.push({ follow: V.of(H), x: H.x, y: H.y - 34, r: 30, col: [255, 140, 60], a: 0.22, t0: T0 + 0.5, life: 0.5 }); }
    if (due('whirl', T0 + 0.42)) {
      for (const half of ['b', 'f']) Fx.kind('ajWhirl', { a, V, half, floor: half === 'b', t0: T0 + 0.42, life: L2 - T0 - 0.42 + 0.8, sd: half === 'b' ? 0 : 1 });
      Sfx.play('ajDevilWind', T0 + 0.5 - t, L2 - T0 + 0.3);
    }
    for (let i = 0; i < 20; i++) { const T = T0 + 0.6 + i * 0.12; if (T > L2 + 0.3) break; if (due('skirt' + i, T)) { const W = ajWhirlAt(a, T - T0); Fx.dust({ x: W.x + (i % 2 ? 14 : -14), y: W.y, dir: i % 2 ? 1 : -1, n: 2, t0: T }); } }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      if (due('wrap' + i, b.L)) { const u = b.tgt || a.target; Fx.ring({ x: u.x, y: u.y, t0: b.L, r0: 10, r1: 30, life: 0.36, tones: ['#a59a90', '#756b66', '#383135'] }); V.lights.push({ x: u.x, y: u.y - 26, r: 26, col: [255, 120, 50], a: 0.16, t0: b.L, life: 0.2 }); }
    });
  },
  ajWheel(V, a, t, due) {
    const T0 = a.t0, H = a.actor, K = ajWheelKeys(a), end = T0 + K[K.length - 1][0], L1 = a.blows[0].L;
    if (due('bite', T0 + 0.64)) Sfx.play('ajSnap', T0 + 0.64 - t);
    if (due('lit', T0 + 0.72)) {
      Fx.kind('ajWheel', { a, V, t0: T0 + 0.66, life: end - T0 - 0.66 + 0.2, sd: 0 });
      Fx.kind('ajScorch', { a, V, floor: true, t0: T0 + AJW.start, life: end - T0 - AJW.start + 2.6, sEnd: 99 });
      V.lights.push({ x: H.x, y: H.y - 18, r: 50, col: [255, 150, 60], a: 0.34, t0: T0 + 0.72, life: 0.22 });
      Fx.sparks({ x: H.x, y: H.y - 18, dx: 0, dy: -1, n: 10, speed: 90, t0: T0 + 0.72, tones: ['#fff6dc', '#ffc870', '#ff8a2e'] });
      Sfx.play('ajIgnite', T0 + 0.72 - t); Sfx.play('ajRoll', T0 + AJW.start - t, end - T0 - AJW.start);
    }
    if (due('wob', L1 + 0.24)) Sfx.play('ajWobble', L1 + 0.24 - t);
    for (let i = 0; i < 40; i++) {
      const T = T0 + AJW.start + i * 0.06; if (T > end - 0.05) break;
      if (due('rl' + i, T)) { const w = ajWheelAt(a, T - T0); if (i % 3 === 0) Fx.dust({ x: w.x, y: w.y, dir: w.vx > 0 ? -1 : 1, n: 2, t0: T }); V.lights.push({ x: w.x, y: w.y - AJW.R, r: 40, col: [255, 130, 50], a: 0.14, t0: T, life: 0.08 }); }
    }
    if (due('home', end)) { for (const d of [-1, 1]) Fx.dust({ x: H.x + d * 8, y: H.y, dir: d, n: 4, t0: end }); Fx.kind('ajTuft', { x: H.x, y: H.y - 16, dir: 1, n: 6, floorY: H.y + 2, life: 0.8, t0: end }); }
  },
};
{
  const af0 = ART.jackal.actFx;
  ART.jackal.actFx = function (V, a, t, due, dir) {
    if (!AJ_FX[a.id]) return af0.call(this, V, a, t, due, dir);
    ajSmokeOn(V.of(a.actor), t);
    AJ_FX[a.id](V, a, t, due, dir);
  };
}
// the copy fooled them; the pack hasted by the howl
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'ajFooled') { this.num(e.unit, null, 0, 'TOO SOON', 'slow', e.t + 0.02); Sfx.play('ajFooled'); }
    if (e.type === 'ajPackHaste') for (const u of e.units) {
      const v = this.of(u); if (!v) continue;
      this.num(u, null, 0, 'HASTE', 'haste', e.at);
      Fx.kind('ajFlare', { v, dir: 1, t0: e.at, life: 0.7 });
      this.lights.push({ follow: v, x: u.x, y: u.y - 30, r: 36, col: [255, 130, 50], a: 0.22, t0: e.at, life: 0.5 });
    }
    return r;
  };
}

// ---------------------------------------------------------------- its arrival and its fall
// It trots out of a drifting cloud of ash, the cloud thinning off it as it comes, pulls up, and shakes itself.
ARRIVE.jackal = {
  len: 1.7,
  keys: [[0, 'ajLope1', 0], [0.7, 'ajLope2', 0.7, 'lin'], [0.92, 'ajArrBrake', 0.22, 'out'], [1.06, 'idle', 0.14], [1.7, 'idle', 0.5]],
  at(v, s, p) {
    p.hide = Math.max(p.hide || 0, 1 - smooth((s - 0.1) / 0.6));
    const sh = bump(s, 1.06, 0.5), w = s * 46;
    p.hyaw += 34 * Math.sin(w) * sh; p.yaw += 10 * Math.sin(w + 1.2) * sh; p.tilt += 4 * Math.sin(w + 2) * sh; p.ear += 0.5 * sh; p.tail += 22 * Math.sin(w + 0.5) * sh;
    return { dx: Math.round(64 * (1 - easeOut(clamp(s / 0.92, 0, 1)))) };
  },
  cues: [[0, (V, v, t) => { Fx.kind('ajCloud', { x0: v.u.x + 74, x1: v.u.x + 50, y: v.u.y, tA: t, tB: t + 1.6, v, t0: t, life: 2.2, grow: 0.35, fade: 0.9, seed: 71 + (v.u.id || 0) }); Sfx.play('ajPuff'); }],
    [0.92, (V, v, t) => Fx.dust({ x: v.u.x + 8, y: v.u.y, dir: 1, n: 4, t0: t })],
    [1.1, (V, v, t) => { Sfx.play('ajShake'); for (const d of [-1, 1]) Fx.kind('ajTuft', { x: v.u.x, y: v.u.y - 26, dir: d, n: 9, floorY: v.u.y + 2, life: 1.0, t0: t }); }]],
};
// It yelps, curls up, and crumbles into a small heap of ash; the coal it was playing with rolls away.
FALL.jackal = {
  len: 1.8, lie: 0.3,
  keys: [[0, 'ajFallYelp', 0], [0.22, 'ajFallYelp', 0.22], [0.62, 'ajFallCurl', 0.4, 'in'], [0.92, 'ajFallBall', 0.3, 'out'], [1.8, 'ajFallBall', 0]],
  at(v, s, p) { p.hide = Math.max(p.hide || 0, smooth((s - 0.95) / 0.7)); p.fire = Math.max(0, (p.fire || 0) * (1 - s)); },
  cues: [[0.04, () => Sfx.play('ajWhimper')], [0.95, (V, v, t) => { Fx.kind('ajHeap', { x: v.u.x - 2, y: v.u.y + 1, floor: true, t0: t, life: 5 }); Sfx.play('ajCrumble'); }],
    [1.05, (V, v, t) => Fx.kind('ajRollCoal', { x: v.u.x + 6, y: v.u.y + 1, t0: t, life: 2.6 })], [1.2, (V, v, t) => Fx.kind('ajTuft', { x: v.u.x, y: v.u.y - 10, dir: 1, n: 6, floorY: v.u.y + 2, life: 1.0, t0: t })]],
};

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // the hiss of coals as its tail drags through them round the lap
  ajCoals(S, t) { S.noise(t, 0.95, { filter: 'highpass', f0: 3800, f1: 2600, q: 0.7, gain: 0.04, attack: 0.08 }); S.scrape(t, { dur: 0.9, f0: 2400, f1: 1600, q: 2, gain: 0.025, flutter: 70, peak: 0.6 }); },
  // the ring going up: one roar, quick and low
  ajRingUp(S, t) { S.fire(t, { dur: 0.75, f0: 260, fp: 2200, f1: 380, gain: 0.26, attack: 0.03, peak: 0.15, hold: 0.3, lick: 7 }); S.thump(t, { f0: 140, f1: 55, dur: 0.18, gain: 0.2 }); },
  ajArch(S, t) { S.fire(t, { dur: 0.55, f0: 400, fp: 2800, f1: 500, gain: 0.2, attack: 0.02, peak: 0.3, lick: 9 }); S.swish(t, { dur: 0.3, f0: 600, fp: 2200, f1: 900, gain: 0.08 }); },
  ajSkid(S, t) { S.scrape(t, { dur: 0.32, f0: 1400, f1: 700, q: 3, gain: 0.07, flutter: 45, peak: 0.2 }); },
  ajStamp(S, t) { S.thump(t, { f0: 150, f1: 50, dur: 0.16, gain: 0.32 }); S.burst(t, { dur: 0.12, f: 900, f1: 260, type: 'lowpass', gain: 0.12 }); },
  // the copy peeling off: a dry hiss of ash
  ajPeel(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 1200, f1: 3000, q: 1.2, gain: 0.05, attack: 0.08 }); },
  // the copy bursting: a soft thump and a sigh of ash
  ajCopyBurst(S, t) { S.thump(t, { f0: 110, f1: 50, dur: 0.14, gain: 0.18 }); S.burst(t, { dur: 0.34, f: 900, f1: 200, type: 'lowpass', gain: 0.14 }); },
  ajFooled(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 520, f1: 300, gain: 0.05 }); },
  ajDig(S, t) { S.burst(t, { dur: 0.08, f: 1400, f1: 500, q: 1.4, gain: 0.08 }); S.debris(t + 0.02, 3, 0.08, 1500, 3200, 0.025); },
  ajCoalUp(S, t) { S.swish(t, { dur: 0.36, f0: 900, fp: 2400, f1: 1200, q: 1.4, gain: 0.05, peak: 0.3 }); S.noise(t, 0.3, { filter: 'highpass', f0: 4000, gain: 0.02, attack: 0.02 }); },
  // a coal landing: a pop and a hiss
  ajCoalPop(S, t) { S.burst(t, { dur: 0.025, f: 2600, type: 'highpass', gain: 0.16 }); S.fire(t, { dur: 0.36, f0: 500, fp: 2600, f1: 700, gain: 0.14, attack: 0.01, peak: 0.1, lick: 10 }); S.noise(t + 0.05, 0.4, { filter: 'highpass', f0: 4200, f1: 3000, gain: 0.03, attack: 0.02 }); },
  // the howl: long, climbing, wavering, then falling away
  ajHowl(S, t) {
    for (let i = 0; i < 6; i++) S.tone(t + i * 0.09, 0.14, { type: 'triangle', f0: 620 + i * 60 + (i % 2) * 40, f1: 660 + i * 60, gain: 0.07, attack: 0.02, air: 0.5 });
    S.tone(t + 0.54, 0.42, { type: 'triangle', f0: 980, f1: 520, gain: 0.07, attack: 0.02, air: 0.5 });
    S.noise(t, 0.9, { filter: 'bandpass', f0: 1500, f1: 1100, q: 6, gain: 0.02, attack: 0.1, air: 0.5 });
  },
  // the whirl: wind swelling and turning, as long as it lasts (arg: seconds)
  ajDevilWind(S, t, len) {
    const d = len || 2.4;
    S.noise(t, d, { filter: 'bandpass', f0: 300, f1: 900, q: 0.9, gain: 0.1, attack: 0.4 });
    for (let i = 0; i < Math.floor(d / 0.4); i++) S.swish(t + i * 0.4, { dur: 0.5, f0: 300, fp: 1300, f1: 500, q: 0.9, gain: 0.05, peak: 0.5, pan: 0.7 });
  },
  ajDevilHit(S, t) { S.burst(t, { dur: 0.22, f: 1400, f1: 400, type: 'lowpass', gain: 0.12 }); S.swish(t - 0.04, { dur: 0.2, f0: 800, fp: 2600, f1: 900, gain: 0.07 }); },
  ajIgnite(S, t) { S.fire(t, { dur: 0.45, f0: 200, fp: 2600, f1: 600, gain: 0.24, attack: 0.02, peak: 0.2, lick: 8 }); },
  // the wheel rolling: a roar that runs as long as it rolls (arg: seconds)
  ajRoll(S, t, len) { const d = len || 2.2; S.fire(t, { dur: d, f0: 320, fp: 1400, f1: 400, gain: 0.14, attack: 0.1, peak: 0.4, hold: 0.8, lick: 11 }); S.noise(t, d, { filter: 'lowpass', f0: 160, f1: 120, gain: 0.06, attack: 0.1 }); },
  ajWobble(S, t) { S.scrape(t, { dur: 0.45, f0: 700, f1: 400, q: 2.5, gain: 0.06, flutter: 18, peak: 0.4 }); },
  ajWheelHit(S, t) { S.fire(t, { dur: 0.4, f0: 600, fp: 3000, f1: 600, gain: 0.2, attack: 0.01, peak: 0.1 }); S.thump(t, { f0: 130, f1: 50, dur: 0.18, gain: 0.26 }); },
  ajYelp(S, t) { S.tone(t, 0.07, { type: 'triangle', f0: 1300, f1: 1900, gain: 0.09, attack: 0.003, air: 0.4 }); S.tone(t + 0.06, 0.1, { type: 'triangle', f0: 1700, f1: 900, gain: 0.07, air: 0.4 }); },
  ajWhimper(S, t) { for (let i = 0; i < 3; i++) S.tone(t + i * 0.16, 0.14, { type: 'triangle', f0: 1100 - i * 120, f1: 760 - i * 100, gain: 0.07 - i * 0.015, attack: 0.01, air: 0.5 }); },
  ajCrumble(S, t) { S.burst(t, { dur: 0.5, f: 1200, f1: 300, type: 'lowpass', gain: 0.1 }); S.debris(t + 0.05, 6, 0.4, 1200, 2600, 0.02); },
  ajShake(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.06, { dur: 0.04, f: 900 + (i % 2) * 400, q: 1.2, gain: 0.07 - i * 0.008 }); },
});

// its numbers: small and quick, ash grey with an orange edge
NUM_STYLE.jackal = { slant: -0.22, line: '#b84a14', drop: '#1e100c', fill: ['#f4f0ec', '#d4ccc4', '#a8a098', '#7a706a', '#3a3432'] };

// ================================================================ AREA 2's RENEWAL: THE ASH PENS
// (v0.89.1, plan 43) What area 2's common foes share, beside A1FX (js/foes/shellback.js): clouds that billow, streams
// with a hot heart, burnt floor. They follow the user's ash and ember sheet (docs/look/art-round2/effects, C13). Each
// foe keeps its own colours and its own shapes, in a block at the end of its own last file. Here because this file
// loads before the others'. Nothing in it touches a blow.
const A2FX = {
  // [lit, light, mid, shade, rim]
  ASH: ['#f4eadb', '#cdbcab', '#988680', '#5e4f56', '#2a222c'], SOOT: ['#8d8087', '#5d5159', '#3c333c', '#251f28', '#120e15'],
  STEAM: ['#e9f2f5', '#bfd0da', '#93a9b8', '#677d8f', '#435363'], STORM: ['#a79ad8', '#6c60a8', '#453c78', '#2a2450', '#15112c'],
  HOT: ['#fff8dc', '#ffd878', '#ff9a34', '#e0541a', '#8c2410'],
  // noise that runs smoothly, 0..1
  vn(x, y, s) {
    const X = Math.floor(x), Y = Math.floor(y), u = smooth(x - X), v = smooth(y - Y);
    return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v);
  },
  // a picture painted once and kept: each frame of a cloud is worked out the first time it is needed
  kept: new Map(),
  keep(key, x0, y0, w, h, paint) {
    let c = A2FX.kept.get(key); if (c) return c;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    paint((x, y, col, a) => { const i = ((y - y0) * w + x - x0) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a == null ? 255 : a; });
    g.putImageData(im, 0, 0); c = { cv, x0, y0 };
    if (A2FX.kept.size > 400) A2FX.kept.delete(A2FX.kept.keys().next().value);
    A2FX.kept.set(key, c); return c;
  },
  rgb: {}, RGB(c) { return A2FX.rgb[c] || (A2FX.rgb[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))); },
  // A cloud of billows that run into one another: every lobe [x, y, r] is a dome, the domes melt together where they
  // overlap, and the whole is lit from the upper left, dark in its folds and along its lower edge. cut 0..1 how far it
  // has torn open; hot: [x, y, r] the ember heart; T the ramp. o: melt (lower melts the domes together more), rise (the
  // tears drift up by this), rag (x, y) => how torn it is there.
  paintCloud(put, x0, y0, w, h, L, T, cut, hot, seed, o = {}) {
    const C = T.map(A2FX.RGB), H = A2FX.HOT.map(A2FX.RGB), F = new Float32Array(w * h), K = o.melt || 0.9, rise = o.rise || 0;
    for (const [lx, ly, r] of L) for (let y = Math.max(y0, Math.floor(ly - r)); y <= Math.min(y0 + h - 1, ly + r); y++) for (let x = Math.max(x0, Math.floor(lx - r)); x <= Math.min(x0 + w - 1, lx + r); x++) {
      const d = r * r - (x - lx) * (x - lx) - (y - ly) * (y - ly); if (d > 0) F[(y - y0) * w + x - x0] += Math.exp(K * Math.min(24, Math.sqrt(d))) - 1;
    }
    for (let i = 0; i < F.length; i++) F[i] = F[i] > 0 ? Math.log(1 + F[i]) / K : 0;
    let top = 1e9, bot = -1e9; for (const l of L) { top = Math.min(top, l[1] - l[2]); bot = Math.max(bot, l[1] + l[2]); }
    const mid = lerp(top, bot, 0.45), span = Math.max(6, bot - top) * 0.5, low = 0.42;
    const at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? 0 : F[j * w + i];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const f = F[j * w + i]; if (f <= 0.6) continue;
      const x = i + x0, y = j + y0, n = A2FX.vn(x * 0.17, (y + rise) * 0.17, seed + 3) * 0.6 + A2FX.vn(x * 0.42, (y + rise) * 0.42, seed + 5) * 0.4;
      if (cut > 0 && n < cut * 1.2 - 0.14) continue;
      if (o.rag && n < o.rag(x, y)) continue;
      if (f < 2.4 && A2FX.vn(x * 0.5, y * 0.5, seed) > f * 0.5) continue;
      if (hot) { const hd = Math.hypot(x - hot[0], (y - hot[1]) * 1.15) / hot[2] + (n - 0.5) * 0.8; if (hd < 1) { put(x, y, H[clamp(Math.floor(hd * 5), 0, 4)]); continue; } }
      const gx = at(i + 1, j) - at(i - 1, j), gy = at(i, j + 1) - at(i, j - 1), m = Math.sqrt(gx * gx + gy * gy + 1.6), fold = (at(i + 2, j) + at(i - 2, j) + at(i, j + 2) + at(i, j - 2)) / 4 - f;
      const s = (gx * 0.5 + gy * 0.85) / m + (n - 0.5) * (o.grain || 0.34) - clamp(fold, 0, 1.2) * 0.9 - low * clamp((y - mid) / span, -0.6, 1);
      put(x, y, C[s > 0.7 ? 0 : s > 0.3 ? 1 : s > -0.12 ? 2 : s > -0.58 ? 3 : 4]);
    }
  },
  // A blast, as on the sheet: jets shoot out of one point, their ends curl over into billows, the heart cools from
  // white to ash, then it tears open and lifts away. e: x, y, R (its reach), a0 and a1 (the fan, degrees; -90 up), n
  // jets, T, seed (1 to 3 is plenty: the frames are kept), hot (0 none), rise, sq (flattened), t0, life. 15 a second.
  blast(q, e, u) {
    const N = 11, f = Math.min(N - 1, Math.floor(u * N)), R = e.R, a0 = e.a0 == null ? -175 : e.a0, a1 = e.a1 == null ? -5 : e.a1, n = e.n || 9, sd = e.seed || 1, T = e.T || A2FX.ASH, hot = e.hot == null ? 1 : e.hot, sq = e.sq || 1, rise = e.rise == null ? 1 : e.rise;
    const m = Math.ceil(R * 1.55) + 4, x0 = -m, y0 = -m - Math.ceil(R * 0.4 * rise), w = m * 2, h = -y0 + Math.ceil(a1 > 8 || a0 < -188 ? m : R * 0.35) + 3;
    const c = A2FX.keep(['b', R, a0, a1, n, sd, T[0], T[2], hot, sq, rise, f].join(), x0, y0, w, h, put => {
      const k = (f + 0.6) / N, go = easeOut(clamp(k / 0.42, 0, 1)), old = clamp((k - 0.3) / 0.7, 0, 1), L = [], J = [];
      for (let i = 0; i < n; i++) {
        const r = j => hash2(i, j, sd * 13), an = (n > 1 ? lerp(a0, a1, (i + 0.15 + 0.7 * r(1)) / n) : (a0 + a1) / 2) * D2R, len = R * (0.62 + 0.5 * r(2)) * (0.3 + 0.7 * go), cv = (r(3) < 0.5 ? -1 : 1) * old * 1.1;
        J.push([an, len, cv, r(4)]);
      }
      for (let s = 11; s >= 0; s--) for (const [an, len, cv, h4] of J) {
        const p = s / 11, aa = an + cv * p * p * 0.7, head = lerp(0.04, 0.22 + 0.13 * h4, clamp(old * 2.2, 0, 1)), rr = R * (lerp(0.24, 0.07, p) * (1 - old * 0.4) + (head - 0.07) * smooth((p - 0.55) / 0.45));
        const hx = Math.cos(aa) * len * p * (1 + old * 0.12), hy = Math.sin(aa) * len * p * sq - R * 0.34 * rise * old * (0.35 + p); L.push([hx, hy, Math.max(1.4, rr)]);
        // (the curled heads are knobbed, and the gaps between the jets fill with smoke)
        if (old > 0.06 && s > 5) { const z = hash2(s, Math.floor(h4 * 99), sd), z2 = hash2(s, Math.floor(h4 * 99), sd + 7), g = clamp(old * 4, 0, 1); L.push([hx + (z - 0.5) * R * 0.42, hy + (z2 - 0.6) * R * 0.34, R * (0.07 + 0.11 * z2) * g * (1 - old * 0.3)]); }
      }
      // (as it opens, the heart of it swells up between the jets, so it is a cloud and not a hand)
      const fill = clamp((k - 0.2) / 0.25, 0, 1); if (fill > 0) for (let i = 0; i < 7; i++) { const z = j => hash2(i, j, sd * 5 + 2), an = lerp(a0, a1, (i + 0.5) / 7) * D2R, l = R * (0.42 + 0.2 * z(1)) * go; L.push([Math.cos(an) * l, Math.sin(an) * l * sq - R * 0.34 * rise * old * 0.8, R * (0.17 + 0.12 * z(2)) * fill * (1 - old * 0.2)]); }
      A2FX.paintCloud(put, x0, y0, w, h, L.filter(l => l[1] - l[2] > y0 && l[1] + l[2] < y0 + h + 8), T, clamp((k - 0.5) / 0.5, 0, 1) * 0.95, hot && k < 0.46 ? [0, -R * 0.06, R * (0.62 * go + 0.1) * (1 - k / 0.5) * hot + 1] : null, sd + 20);
    });
    q.globalAlpha = u > 0.85 ? 0.5 : 1; q.drawImage(c.cv, Math.round(e.x) + x0, Math.round(e.y) + y0); q.globalAlpha = 1;
  },
  // A low bank of cloud left on the ground, thinning as it drifts: e: x, y, w (half its width), r, T, seed, dir
  bank(q, e, u) {
    const N = 10, f = Math.min(N - 1, Math.floor(u * N)), W = e.w, r = e.r || 6, sd = e.seed || 1, T = e.T || A2FX.ASH, m = Math.ceil(W * 1.3 + r * 2), x0 = -m, y0 = -Math.ceil(r * 4), w = m * 2, h = -y0 + 4;
    const c = A2FX.keep(['k', W, r, sd, T[0], T[2], e.dir || 0, f].join(), x0, y0, w, h, put => {
      const k = (f + 0.5) / N, L = [];
      const M = Math.ceil(W / r * 2.4) + 3; for (let i = 0; i < M; i++) { const z = j => hash2(i, j, sd * 17), g = easeOut(k) * 0.5 + 0.5, f = (i + z(3)) / M * 2 - 1, x = f * W * g + (e.dir || 0) * k * r * 2, rr = r * (0.4 + 0.75 * z(1) * z(1) + 0.3 * (1 - f * f)) * (0.75 + 0.4 * easeOut(k)); L.push([x, -rr * 0.35 - r * 0.7 * z(2) * (1 - Math.abs(f)) - k * r * 0.8 * z(2), rr]); }
      L.sort((p, q2) => p[1] - q2[1]); A2FX.paintCloud(put, x0, y0, w, h, L, T, clamp((k - 0.2) / 0.8, 0, 1), null, sd + 40);
    });
    q.globalAlpha = u > 0.8 ? 0.5 : 1; q.drawImage(c.cv, Math.round(e.x) + x0, Math.round(e.y) + y0); q.globalAlpha = 1;
  },
  // A stream running off something that flies (the sheet's comet): P its path, the head first. Widest just behind the
  // head, waving and splitting toward the end, a hot heart in its front part. o: w, T, hot (0..1 of its length), t, seed
  stream(q, P, o) {
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const len = S[S.length - 1]; if (len < 3) return;
    const T = o.T || A2FX.ASH, H = A2FX.HOT, n = Math.ceil(len * 1.3), hot = o.hot == null ? 0.5 : o.hot; let j = 0;
    for (let i = n; i >= 0; i--) {
      const s = i / n * len; j = 0; while (j < S.length - 2 && S[j + 1] < s) j++;
      const d = S[j + 1] - S[j] || 1, f = (s - S[j]) / d, A = P[j], B = P[j + 1], nx = -(B[1] - A[1]) / d, ny = (B[0] - A[0]) / d, k = i / n;
      const W = o.w * Math.min(1, 0.45 + k * 5) * Math.pow(1 - k, 0.62) + 0.5, wave = Math.sin(k * 8 - o.t * 16 + o.seed) * o.w * 0.45 * k, cx = lerp(A[0], B[0], f) + nx * wave, cy = lerp(A[1], B[1], f) + ny * wave, up = ny > 0 ? -1 : 1;
      for (let z = -W; z <= W; z += 0.8) {
        const v = z / (W + 0.01), m = A2FX.vn(k * len * 0.16 + o.t * 14, v * 2.2 + 9, o.seed); if (m < k * 0.85 - 0.12 + Math.abs(v) * 0.16 * k * 2) continue;
        const l = v * up, hh = k / Math.max(0.01, hot) + Math.abs(v) * 0.9 + (m - 0.5) * 0.5;
        q.fillStyle = hot > 0 && hh < 1 ? H[clamp(Math.floor(hh * 5), 0, 4)] : l > 0.55 ? T[0] : l > 0.1 ? T[1] : l > -0.5 ? T[2] : T[3];
        q.fillRect(Math.round(cx + nx * z), Math.round(cy + ny * z), 1, 1);
      }
    }
  },
  // Flakes coming down after: they rock as they fall, dark ones with a pale edge, a few still glowing. e: x, y, w, h, n, fy
  flakes(q, e, u, dt, T) {
    for (let i = 0; i < e.n; i++) {
      const z = j => hash2(i, j, e.seed), st = z(1) * 0.25, a = dt - st, life = (e.life - 0.3) * (0.6 + 0.4 * z(2)); if (a < 0 || a > life) continue;
      const y = e.y - z(3) * e.h + a * (14 + 16 * z(4)) - 14 * (1 - Math.exp(-a * 4)), x = e.x + (z(5) - 0.5) * 2 * e.w + Math.sin(a * 4 + i * 2) * 4 + (e.dir || 0) * a * 10, X = Math.round(x), Y = Math.round(Math.min(y, e.fy || 1e9)), r = Math.floor(a * 6 + i) % 4, hot = i % 4 === 0 && a < life * 0.6;
      if (a > life * 0.8 && i & 1) continue;
      q.fillStyle = hot ? A2FX.HOT[a < 0.25 ? 1 : a < 0.5 ? 2 : 3] : T[i % 3 ? 2 : 1]; q.fillRect(X, Y, r === 1 ? 1 : 2, r === 3 ? 2 : 1); q.fillStyle = hot ? A2FX.HOT[3] : T[3]; q.fillRect(X + (r === 2 ? -1 : 1), Y + 1, 1, 1);
    }
  },
  // Burnt floor: ragged, black, its rim still glowing, then cold, then worn away. e: x, y, r, ry, seed, hot (seconds)
  burn(q, e, u, dt, H = A2FX.HOT) {
    const R = e.r, K = e.ry || 0.32, Y = Math.ceil(R * K * 1.3), X = Math.ceil(R * 1.3), g = easeOut(clamp(dt / 0.08, 0, 1)), heat = clamp(1 - dt / (e.hot || 0.8), 0, 1), out = clamp((u - 0.6) / 0.4, 0, 1), cx = Math.round(e.x), cy = Math.round(e.y);
    for (let y = -Y; y <= Y; y++) for (let x = -X; x <= X; x++) {
      const d = Math.hypot(x, y / K) / (R * g) + (A2FX.vn(x * 0.3 + 9, y * 0.8, e.seed) - 0.5) * 0.6 + (A2FX.vn(x * 0.11, y * 0.3 + 5, e.seed) - 0.5) * 0.5; if (d > 1) continue;
      if (out > 0 && A2FX.vn(x * 0.3, y * 0.6, e.seed + 2) < out * 1.1) continue;
      const v = Math.abs(A2FX.vn(x * 0.22 + 40, y * 0.5, e.seed + 4) - 0.5), lit = heat - (1 - d) * 0.9; q.fillStyle = d > 0.72 && lit > 0.12 ? H[lit > 0.75 ? 1 : lit > 0.5 ? 2 : lit > 0.28 ? 3 : 4] : v < 0.035 && heat > 0.3 ? H[3] : d > 0.8 ? '#241a1c' : '#120c10';
      q.globalAlpha = d > 0.86 && lit <= 0.12 ? 0.5 : 0.75 + 0.25 * heat; q.fillRect(cx + x, cy + y, 1, 1);
    }
    q.globalAlpha = 1;
  },
};
FX_KINDS.a2Blast = (q, e, u) => A2FX.blast(q, e, u);
FX_KINDS.a2Bank = (q, e, u) => A2FX.bank(q, e, u);
FX_KINDS.a2Flakes = (q, e, u, dt) => A2FX.flakes(q, e, u, dt, e.T || A2FX.ASH);
FX_KINDS.a2Burn = (q, e, u, dt) => A2FX.burn(q, e, u, dt, e.H);
FX_FLOOR.add('a2Burn'); FX_FLOOR.add('a2Bank');

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE JACKAL'S RENEWAL
// Its signature: pale ash with a live coal in the heart of it, and a bite of ember fangs.
if (A1FX.on) {
  const H5 = A2FX.HOT;
  // a jaw of ember fangs snapping shut on them: long ones at the corners, short ones between, the lower set between the
  // upper; they bite through one another and are gone
  FX_KINDS.ajFangs = (q, e, u, dt) => {
    const k = clamp(dt / 0.05, 0, 1), s = e.s || 1, gap = lerp(13, -2, easeIn(k)) * s, old = clamp((dt - 0.1) / 0.1, 0, 1), T = [H5[4], H5[3], H5[1], H5[0]]; if (old >= 1) return;
    [[-11, 15, 6], [-3.5, 8, 4.6], [3.5, 8, 4.6], [11, 15, 6]].forEach(([ox, L, w], i) => {
      const x = e.x + ox * s, arc = -Math.abs(ox) * 0.16 * s; L *= s * (1 - old * 0.6);
      A1FX.tooth(q, x, e.y - gap - L * 0.5 - arc - 3 * s, 1, L, w * s, T, 1 - old * 0.7, -ox * 0.16); A1FX.tooth(q, x * 1 + (i < 2 ? 3.6 : -3.6) * s, e.y + gap + L * 0.4 + arc + 3 * s, -1, L * 0.8, w * 0.9 * s, T, 1 - old * 0.7, -ox * 0.12);
    });
  };
  const blast = o => Fx.kind('a2Blast', Object.assign({ floor: true, life: 0.75, seed: 1 }, o)), flakes = (x, y, t0, n = 12, o) => Fx.kind('a2Flakes', Object.assign({ x, y, w: 22, h: 26, n, t0, life: 1.5, seed: Math.floor(t0 * 37) & 255 }, o)), burn = (x, y, r, t0, o) => Fx.kind('a2Burn', Object.assign({ x, y: y + 1, r, t0, life: 2.2, seed: Math.floor(t0 * 53) & 255 }, o));

  // Cinder Trail: the ash its tail throws up as it laps them, the far half behind them, the near half in front
  FX_KINDS.ajLapAsh = (q, e, u, dt, t) => {
    const a = e.a, s = ajS(e.V, a, t), L1 = ajLt(a, 0), P = [], now = Math.min(s, L1 + AJT.skid * 0.8);
    if (s > now + 0.12) return;
    for (let i = 0; i <= 12; i++) { const ss = now - i * 0.024; if (ss < AJT.tB - 0.1) break; const o = ajTrailAt(a, ss); P.push([o.x, o.y - 5 - i * 0.5, o.y]); }
    const cut = P.filter(p => (p[2] > a.target.y) === (e.half === 'f')); if (cut.length > 2) A2FX.stream(q, cut, { w: 6.5, t, seed: 4, hot: 0.4 });
  };
  // the ring going up: taller, one unbroken body of fire, then it sinks to a smoking burnt ring
  FX_KINDS.ajRing = (q, e, u, dt, t) => {
    const R = AJT.R, ry = AJT.ry, cx = e.x, cy = e.y, chase = clamp(dt / 0.14, 0, 1) * Math.PI, len = 30 - 12 * clamp(dt / 0.8, 0, 1), I = Math.min(1, dt / 0.05) * (1 - smooth((dt - 0.45) / (e.life - 0.45))); if (I <= 0) return;
    const x0 = Math.round(cx - R - 12), y0 = Math.round(cy - ry - len - 14), back = e.half === 'b';
    skBlaze(q, x0, y0, 2 * R + 24, 2 * ry + len + 24, (x, y) => {
      if (back ? y > cy + 0.5 : y <= cy + 0.5) return 0;
      const dx = (x - cx) / R, dy = (cy - y) / ry, r = Math.hypot(dx, dy), d = Math.abs(r - 1) * R * (0.5 + 0.5 * Math.abs(dx)); if (d > 4.6) return 0;
      const th = Math.atan2(dy, dx), dd = ((th - AJT.th0) % TAU + TAU) % TAU, g = Math.min(dd, TAU - dd); if (g > chase) return 0;
      return I * (1 - d / 4.6) * (1.05 + 0.2 * ajNoise(th * 3, dt * 3, 7) + (g > chase - 0.5 ? 0.3 : 0));
    }, { len, wind: 0.04, seed: 23 + e.sd, t, wisp: 0.75 });
  };
  FX_KINDS.ajRingBurn = (q, e, u, dt) => {
    const heat = clamp(1 - dt / 1.3, 0, 1), out = clamp((u - 0.55) / 0.45, 0, 1);
    for (let i = 0; i < 340; i++) {
      const th = i / 340 * TAU, w = 1 + 2.4 * A2FX.vn(th * 5, 2, 8), j = (hash2(i, 1, 8) - 0.5) * 2; if (out > 0 && A2FX.vn(th * 6, 5, 9) < out * 1.1) continue;
      const x = Math.round(e.x + Math.cos(th) * (AJT.R + j)), y = Math.round(e.y - Math.sin(th) * AJT.ry + 1), n = A2FX.vn(th * 9, dt * 2, 6); q.fillStyle = '#130c10'; q.fillRect(x - 1, y - Math.round(w / 2), 3, Math.round(w)); if (n < heat) { q.fillStyle = H5[n < heat - 0.55 ? 1 : n < heat - 0.3 ? 2 : n < heat - 0.12 ? 3 : 4]; q.fillRect(x, y, 2, 1); }
    }
  };
  FX_FLOOR.add('ajRingBurn');
  // the leap's arch: a wide sheet of it, dragged up off the ring and over them
  FX_KINDS.ajArch = (q, e, u, dt, t) => {
    const a = e.a, s = ajS(e.V, a, t), lA = ajLt(a, 1) - 0.14, lB = ajLt(a, 1) + 0.16, pts = [];
    for (let i = 0; i <= 12; i++) { const ss = lA + (lB - lA) * i / 12; if (ss > s) break; const o = ajTrailAt(a, ss); pts.push([o.x, o.y - (o.up || 0) - 12, ss]); } if (pts.length < 2) return;
    const fade = 1 - smooth((dt - 0.22) / (e.life - 0.4)), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.round(Math.min(...xs) - 12), x1 = Math.round(Math.max(...xs) + 12), y1 = Math.round(Math.max(...ys) + 14), y0 = Math.round(Math.min(...ys) - 34); if (fade <= 0.02) return;
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
      let best = 0;
      for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], k = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - A[0] - dx * k, y - A[1] - dy * k), age = s - lerp(A[2], B[2], k); if (d < 5) best = Math.max(best, (1.1 - d / 5) * fade * (1 - clamp(age / 0.45, 0, 0.75))); }
      return best;
    }, { len: 24, wind: -0.12, seed: 31 + e.sd, t, wisp: 0.8 });
  };
  // Ash Double: the ash the copy is made of, streaming off it as it runs
  FX_KINDS.ajCopyAsh = (q, e, u, dt, t) => {
    const a = e.a, s = ajS(e.V, a, t), fake = ajLt(a, 0) - AJ_FAKE, H = a.actor, S = e.V.strikeAt(a), dir = e.V.dirOf(H), P = []; if (s > fake + 0.1) return;
    for (let i = 0; i <= 10; i++) { const ss = Math.min(s, fake) - i * 0.02; if (ss < 0.42) break; const ad = ajLin(AJC_ADV, ss); P.push([lerp(H.x, S.x, ad) + dir * 2, lerp(H.y, S.y, ad) - 11 - i * 0.6]); }
    if (P.length > 3) A2FX.stream(q, P, { w: 8, t, seed: 9, hot: 0 });
  };
  // Coal Kick: the coal itself, bigger, with the sheet's comet tail; and the earth dug out with it
  FX_KINDS.ajCoal = (q, e, u, dt, t) => {
    const P = []; for (let j = 0; j <= 12; j++) { const tt = t - j * 0.018; if (tt < e.tA) break; const c = ajCoalAt(e, tt); P.push([c.x, c.gy - c.h]); }
    if (P.length > 2) A2FX.stream(q, P, { w: 5.5 + e.sd * 0.7, t, seed: 5 + e.sd, hot: 0.45 });
    const c = ajCoalAt(e, t), x = c.x, y = c.gy - c.h, f = Math.floor(t * 14); A1FX.chunk(q, x, y, 6.5 + e.sd, f, [H5[4], H5[3], H5[2], H5[0]]); A1FX.px(q, x - 1, y - 1, H5[0]); A1FX.px(q, x + (f % 3) - 1, y + 1, '#3a1210');
  };
  // Ash Devil: the wall of it closing round the one it has reached, three turns of ash, the far side behind them
  FX_KINDS.ajWrap = (q, e, u, dt) => {
    const back = e.half === 'b', g = 1 - easeOut(clamp(dt / 0.16, 0, 1)), eat = clamp((u - 0.45) / 0.55, 0, 1);
    for (let i = 0; i < 4; i++) { const f = i / 3, R = 14 + 7 * f + 14 * g, rot = (dt * 900 + i * 115) % 360, y = e.y - 3 - f * 34 - u * 8; for (const z of [0, 170]) { const a0 = rot + z, mid = ((a0 + 65) % 360 + 360) % 360, front = mid < 180; if (front === back) continue; A1FX.band(q, e.x, y, R, 7, a0, a0 + 130, 0.34, 1, back ? ['#988680', '#5e4f56', '#3a3038'] : ['#f4eadb', '#cdbcab', '#7d6c6c'], eat, i + 3); } }
  };
  // Fire Wheel: the jackal curled up in the middle of its hoop (it used to hang below it), the hoop thicker, and a
  // ragged burnt track under it
  FX_KINDS.ajWheel = (q, e, u, dt, t) => {
    const a = e.a, V = e.V, s = ajS(V, a, t), K = ajWheelKeys(a), end = K[K.length - 1][0], on = smooth((s - 0.7) / 0.1) * (1 - smooth((s - end) / 0.12)); if (on <= 0) return;
    const w = s < AJW.start ? { x: a.actor.x, y: a.actor.y, d: 0, vx: -1, vy: 0 } : ajWheelAt(a, Math.min(s, end - 1e-3)), R = AJW.R + 2, L1 = ajLt(a, 0), turn = bump(s, L1 + 0.2, 0.52), wob = Math.sin((s - L1 - 0.2) * 26) * 5 * turn;
    const sq = clamp(Math.abs(w.vx) / (Math.hypot(w.vx, w.vy * 2.6) || 1), 0.28, 1), cx = w.x, cy = w.y - R - 1, dirx = w.vx >= 0 ? 1 : -1, roll = -dirx * w.d / R;
    // what it leaves in the air behind it
    if (s > AJW.start + 0.06 && s < end) { const P = []; for (let i = 0; i <= 10; i++) { const ss = s - i * 0.022; if (ss < AJW.start) break; const o = ajWheelAt(a, ss); P.push([o.x, o.y - 6 - i * 0.7]); } if (P.length > 3) A2FX.stream(q, P, { w: 8, t, seed: 6, hot: 0.55 }); }
    e.st = e.st || {};
    if (!e.drawn) {
      e.drawn = true; ART.jackal.draw(Object.assign({}, AJ_P.ajWhBall), e.st, {}); ajAshen(e.st, 'wheel');
      // (the middle of what is drawn, so it turns about itself)
      const im = e.st.g.getImageData(0, 0, e.st.w, e.st.h).data; let lo = 1e9, hi = -1, l = 1e9, r = -1; for (let i = 3; i < im.length; i += 4) if (im[i]) { const x = (i >> 2) % e.st.w, y = Math.floor((i >> 2) / e.st.w); lo = Math.min(lo, y); hi = Math.max(hi, y); l = Math.min(l, x); r = Math.max(r, x); }
      e.mid = [(l + r) / 2 + e.st.ox, (lo + hi) / 2 + e.st.oy]; e.fit = Math.min(1, (R - 1) * 2 / Math.max(r - l, hi - lo));
    }
    if (sq > 0.3) { const c = Math.cos(roll), z = Math.sin(roll); q.save(); q.translate(Math.round(cx), Math.round(cy)); q.scale((dirx > 0 ? -1 : 1) * sq * e.fit, e.fit); q.rotate((dirx > 0 ? -1 : 1) * roll); q.globalAlpha = on * clamp((sq - 0.3) / 0.2, 0, 1); q.drawImage(e.st.c, 0, 0, e.st.w, e.st.h, Math.round(e.st.ox - e.mid[0]), Math.round(e.st.oy - e.mid[1]), e.st.w, e.st.h); q.restore(); }
    const rx = R * sq, len = 18, x0 = Math.round(cx - R - 16), y0 = Math.round(cy - R - len - 10);
    skBlaze(q, x0, y0, 2 * R + 32, 2 * R + len + 18, (x, y) => {
      const ly = (cy - y) / R, dx = (x - cx - wob * ly) / Math.max(2, rx), r = Math.hypot(dx, ly), d = Math.abs(r - 1) * Math.min(R, rx * 1.2 + 4); if (d > 4.6) return 0;
      const ang = Math.atan2(ly, dx); return on * (1.15 - d / 4.6) * (0.85 + 0.2 * Math.cos(ang - (dirx > 0 ? Math.PI : 0)) + 0.25 * ajNoise(ang * 2 + w.d * 0.1, s * 4, 3));
    }, { len, wind: -dirx * 0.28, seed: 61 + e.sd, t, wisp: 0.8 });
  };
  FX_KINDS.ajScorch = (q, e, u, dt, t) => {
    const a = e.a, now = ajS(e.V, a, t), s = Math.min(now, e.sEnd), K = ajWheelKeys(a), out = clamp((dt - (e.life - 1)) / 1, 0, 1); if (s < AJW.start) return;
    const n = Math.floor((s - AJW.start) * 90); let d0 = -9;
    for (let i = 0; i <= n; i++) {
      const ss = AJW.start + i / 90; if (ss > K[K.length - 1][0] - 0.2) break;
      const w = ajWheelAt(a, ss); if (w.d - d0 < 1) continue; const step = Math.ceil(w.d - Math.max(d0, w.d - 9)) + 1; d0 = w.d;
      const b = A2FX.vn(w.d * 0.13, 1, 11), g = now - ss, wd = Math.round(2 + 3.6 * b); if ((out > 0 && A2FX.vn(w.d * 0.1, 7, 12) < out * 1.1)) continue;
      const x = Math.round(w.x), y = Math.round(w.y + 1 + (A2FX.vn(w.d * 0.2, 4, 13) - 0.5) * 3); q.fillStyle = '#140d11'; q.fillRect(x - 1, y - (wd >> 1), step + 1, wd); if (g < 0.9 * b + 0.15) { q.fillStyle = H5[g < 0.06 ? 0 : g < 0.16 ? 1 : g < 0.34 ? 2 : g < 0.6 ? 3 : 4]; q.fillRect(x, y, step, g < 0.2 ? 2 : 1); }
    }
  };
  const ax43 = ART.jackal.actFx;
  ART.jackal.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const id = a.id, T0 = a.t0, tg = a.target, H = a.actor;
    if (id === 'ajTrail') {
      const L1 = a.blows[0].L, L2 = a.blows[1].L;
      if (due('43lap', T0 + AJT.tB)) for (const half of ['b', 'f']) Fx.kind('ajLapAsh', { a, V, half, floor: half === 'b', t0: T0 + AJT.tB, life: L1 - T0 - AJT.tB + 0.5 });
      if (due('43ring', L1)) { Fx.kind('ajRingBurn', { x: tg.x, y: tg.y, t0: L1 + 0.05, life: 3 }); flakes(tg.x, tg.y - 30, L1 + 0.3, 14, { w: 50, fy: tg.y }); }
      if (due('43over', L2)) { Fx.kind('ajFangs', { x: tg.x - dir * 3, y: tg.y - 24, dir, t0: L2 - 0.02, life: 0.24 }); blast({ x: tg.x - dir * 4, y: tg.y - 14, R: 24, t0: L2, a0: -200, a1: 20, n: 11, seed: 2 }); }
      if (due('43land', L2 + 0.16)) { const o = ajTrailAt(a, L2 + 0.16 - T0); blast({ x: o.x, y: o.y, R: 17, sq: 0.6, t0: L2 + 0.16, hot: 0.6, life: 0.6 }); }
    }
    if (id === 'ajDouble') {
      const L = a.blows[0].L, fake = L - AJ_FAKE, S = V.strikeAt(a), hd = !(a.done && a.bi === 0);
      if (due('43stamp', T0 + 0.24)) { blast({ x: H.x + dir * 6, y: H.y, R: 25, sq: 0.7, t0: T0 + 0.24, seed: 3, hot: 0.8 }); burn(H.x + dir * 6, H.y, 11, T0 + 0.24); }
      if (due('43ash', T0 + 0.44)) Fx.kind('ajCopyAsh', { a, V, floor: true, t0: T0 + 0.44, life: fake - T0 - 0.3 });
      if (due('43burst', fake)) { blast({ x: S.x + dir * 10, y: S.y - 15, R: 33, a0: -200, a1: 20, n: 13, t0: fake, seed: 1, floor: false, life: 0.5, hot: 0.55 }); Fx.kind('a2Bank', { x: S.x + dir * 4, y: S.y, w: 24, r: 7, t0: fake + 0.22, life: 1.1, seed: 2 }); flakes(S.x + dir * 8, S.y - 22, fake + 0.1, 14, { fy: S.y }); }
      if (hd && due('43bite', L)) { const c = A1FX.hit(V, a, a.blows[0], dir, 21, 2); if (c) { Fx.kind('ajFangs', { x: c.x, y: c.y, dir, s: 1.25, t0: L - 0.03, life: 0.26 }); blast({ x: c.x + dir * 4, y: c.y + 2, R: 27, a0: -215, a1: 35, n: 12, t0: L, seed: 2 }); V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 150, 60], a: 0.35, t0: L, life: 0.22 }); flakes(c.fx, c.fy - 26, L + 0.15, 9, { fy: c.fy }); } }
    }
    if (id === 'ajKick') {
      const S = V.strikeAt(a), hx = lerp(H.x, S.x, 0.45) - 20, c = V.contactAt(a);
      a.blows.forEach((b, i) => {
        const k0 = T0 + b.def.kickAt;
        if (due('43dig' + i, k0)) { blast({ x: hx + 8, y: H.y, R: 20 + i * 4, a0: dir < 0 ? -172 : -70, a1: dir < 0 ? -110 : -8, n: 6, t0: k0, seed: 1 + i, hot: 0.5, life: 0.55 }); if (!i) burn(hx + 10, H.y, 10, k0, { life: 2.8, hot: 1.6 }); }
        if (a.done && i >= a.bi) return;
        if (due('43pop' + i, b.L)) { blast({ x: c.x + 3, y: c.y + 4, R: 21 + i * 5, a0: -205, a1: 25, n: 10 + i, t0: b.L, seed: 1 + i, hot: 1.1 }); burn(tg.x - dir * 7 + i * 4, tg.y, 8 + i * 2, b.L + 0.08, { life: 1.9 }); if (i === 2) flakes(c.x, c.y - 10, b.L + 0.1, 12, { fy: tg.y }); }
      });
    }
    if (id === 'ajDevil') a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const w = b.tgt || tg;
      if (due('43wrap' + i, b.L - 0.06)) for (const half of ['b', 'f']) Fx.kind('ajWrap', { x: w.x, y: w.y, half, floor: half === 'b', t0: b.L - 0.06, life: 0.36 });
      if (due('43dv' + i, b.L)) { blast({ x: w.x, y: w.y - 4, R: 26, t0: b.L, n: 9, seed: 1 + i, hot: 0.7 }); if (b === a.blows[a.blows.length - 1]) { flakes(w.x, w.y - 40, b.L + 0.25, 18, { w: 34, h: 40, life: 2, fy: w.y }); Fx.kind('a2Bank', { x: w.x, y: w.y, w: 30, r: 8, t0: b.L + 0.5, life: 1.2, seed: 3, dir }); } }
    });
    if (id === 'ajWheel') {
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;
        if (due('43roll' + i, b.L)) { const c = A1FX.hit(V, a, b, dir, 18, i ? -4 : 4); if (c) { blast({ x: c.x, y: c.y + 6, R: 25 + i * 8, a0: -210, a1: 30, n: 12, t0: b.L, seed: 2 + i, hot: 1.2 }); burn(c.fx, c.fy, 13 + i * 4, b.L + 0.04); flakes(c.fx, c.fy - 24, b.L + 0.15, 9, { fy: c.fy }); } }
      });
      if (due('43lit', T0 + 0.72)) blast({ x: H.x, y: H.y, R: 26, sq: 0.6, t0: T0 + 0.72, seed: 1, hot: 1.1 });
    }
  };
}
