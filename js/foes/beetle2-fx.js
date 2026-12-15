'use strict';
// THE CINDER BEETLE, REMADE: how it looks (plan 27 step 1; the moves, the kit and its mind are js/foes/beetle2-moves.js;
// the plan is docs/plan/done/25-area-2-enemies.md section 1 and section 11). Loaded after js/foes/beetle.js.
// Its poses for the five moves, its arrival (it digs up out of the ground), its hurt (the shell rings; it rocks back
// on its hind legs) and its fall (the glow drains from horn to tail and it stops mid-step, a cold shell); every move's
// effects, in layers (gather, trail, impact, what it leaves behind); its sounds. All fire is one body (skBlaze).

// ---------------------------------------------------------------- poses
// (channels: js/foes/beetle.js. Times are the move's, in js/foes/beetle2-moves.js.)
const CB2_POSES = {
  // ---- Bellows: plants all six feet, plates up, a breath that swells it; drops flat and pours
  bwPlant: { lift: 8, pitch: -2, splay: 0.35, horn: -4, heat: 0.85 },
  bwPlant2: { lift: 7, pitch: -3, splay: 0.55, horn: -6, heat: 0.9, fwd: 1 },
  bwDraw1: { lift: 11, pitch: 6, splay: 0.45, horn: 8, open: 0.25, swell: 0.6, mand: 0.7, heat: 1, fwd: -1 },
  bwDraw2: { lift: 13, pitch: 10, splay: 0.4, horn: 13, open: 0.42, swell: 1, mand: 1, heat: 1, fwd: -3 },
  bwDrop: { lift: 4, pitch: -7, splay: 0.65, horn: -6, open: 0.25, swell: 0.85, mand: 1, heat: 1, fwd: 2 },
  bwPour1: { lift: 4, pitch: -6, splay: 0.65, horn: -5, open: 0.2, swell: 0.6, mand: 1, heat: 1, fwd: 1 },
  bwPour1F: { lift: 5, pitch: -5, splay: 0.6, horn: -4, open: 0.18, swell: 0.5, mand: 0.9, heat: 1, fwd: 0 },
  bwPump: { lift: 8, pitch: 2, splay: 0.55, horn: 4, open: 0.35, swell: 0.8, mand: 0.6, heat: 1, fwd: -2 },
  bwPour2: { lift: 3, pitch: -9, splay: 0.7, horn: -9, open: 0.15, swell: 0.25, mand: 1, heat: 1, fwd: 3 },
  bwPour2F: { lift: 4, pitch: -6, splay: 0.65, horn: -6, open: 0.1, swell: 0.12, mand: 0.8, heat: 0.95, fwd: 2 },
  bwSpent: { lift: 8, pitch: -1, splay: 0.25, horn: -8, swell: 0, mand: 0.4, heat: 0.85 },
  // ---- Slag Ball: turns its back on them, stands on its head, rolls the ball under its hind feet, kicks
  sbSet: { lift: 9, pitch: -2, fwd: 1, horn: -4 },
  sbTurn: { yaw: 180, step: 1, lift: 9, pitch: -3, horn: -6 },
  sbDig: { yaw: 180, step: 1, lift: 8, pitch: -14, pvx: 15, horn: -16, hl: 0.35, heat: 0.9 },
  sbHand: { yaw: 180, step: 1, lift: 8, pitch: -32, pvx: 15, horn: -22, hl: 1, hk: 0, mand: 0.5, heat: 1 },
  sbRoll1: { yaw: 180, step: 1, lift: 8, pitch: -30, pvx: 15, horn: -22, hl: 1, hk: 0.4, mand: 0.5, heat: 1 },
  sbRoll2: { yaw: 180, step: 1, lift: 8, pitch: -34, pvx: 15, horn: -24, hl: 1, hk: -0.2, mand: 0.6, heat: 1 },
  sbCoil: { yaw: 180, step: 1, lift: 7, pitch: -36, pvx: 15, horn: -26, hl: 1, hk: -0.55, mand: 0.8, heat: 1 },
  sbKick: { yaw: 180, step: 1, lift: 10, pitch: -27, pvx: 15, horn: -18, hl: 1, hk: 1.35, mand: 0.3, heat: 1 },
  sbKickF: { yaw: 180, step: 1, lift: 9, pitch: -29, pvx: 15, horn: -20, hl: 1, hk: 1.1, mand: 0.3, heat: 1 },
  sbWatch: { yaw: 180, step: 1, lift: 8, pitch: -31, pvx: 15, horn: -22, hl: 0.9, hk: 0.6, mand: 0.4, heat: 1 },
  sbDown1: { yaw: 180, step: 1, lift: 8, pitch: -6, pvx: 15, horn: -8, hl: 0, hk: 0, heat: 0.9 },
  sbBack: { yaw: 180, step: 1, lift: 10, pitch: 0, pvx: -14, horn: -2, heat: 0.85 },
  sbTurnBack: { yaw: 0, step: 0, lift: 9, pitch: -2, horn: -4, heat: 0.8 },
  // ---- Brand Toss: the horn heating a third at a time (a small toss of the head with each); low, white; the hook,
  // the lift over its back, the throw; it turns round to glare at them
  btHeat1: { adv: 1, hh: 1, horn: -9, pitch: -2, lift: 9, heat: 0.9, mand: 0.4 },
  btHeat1H: { adv: 1, hh: 1, horn: -6, pitch: -1, lift: 9.5, heat: 0.9 },
  btHeat2: { adv: 1, hh: 2, horn: -14, pitch: -4, lift: 8.5, mand: 0.6, heat: 0.95 },
  btHeat2H: { adv: 1, hh: 2, horn: -11, pitch: -3, lift: 9, heat: 0.95 },
  btHeat3: { adv: 1, hh: 3, horn: -19, pitch: -6, lift: 8, mand: 0.7, heat: 1 },
  btLow: { adv: 1, hh: 4, horn: -34, pitch: -12, lift: 6, fwd: -9, mand: 0.9, heat: 1, splay: 0.3 },
  btScoop: { adv: 1, hh: 4, horn: -32, pitch: -14, lift: 5, fwd: 1, heat: 1, splay: 0.3 },
  btHook: { adv: 1, hh: 4, horn: -34, pitch: -12, lift: 5, fwd: 10, heat: 1, mand: 0.5 },
  btLift: { adv: 1, hh: 4, horn: 22, pitch: 14, lift: 12, fwd: 8, heat: 1, mand: 0.3 },
  btOver: { adv: 1, hh: 4, horn: 64, pitch: 22, lift: 14, fwd: 4, heat: 1, mand: 0.6 },
  btThrow: { adv: 1, hh: 3.6, horn: 82, pitch: 16, lift: 13, fwd: 2, heat: 1, mand: 1 },
  btThrowF: { adv: 1, hh: 3.2, horn: 40, pitch: 6, lift: 11, fwd: 0, heat: 1, mand: 0.6 },
  btTurn: { adv: 1, yaw: 180, step: 1, hh: 2.6, horn: 0, pitch: 0, lift: 10, heat: 1 },
  btGlare: { adv: 1, yaw: 180, step: 1, hh: 2.3, horn: -15, pitch: -5, lift: 8, mand: 1, heat: 1 },
  btGlareH: { adv: 1, yaw: 180, step: 1, hh: 2, horn: -11, pitch: -3, lift: 9, mand: 0.6, heat: 1 },
  btBack: { adv: 0.08, yaw: 180, step: 1, hh: 1, lift: 10, pitch: 1, heat: 0.9 },
  btTurn2: { adv: 0, yaw: 0, step: 0, hh: 0.3, lift: 10, heat: 0.8 },
  // (blocked in time: the horn heaves up through nothing, and it backs off)
  btLiftE: { adv: 1, hh: 4, horn: 26, pitch: 12, lift: 12, fwd: 6, heat: 1, mand: 0.6 },
  btSettleE: { adv: 1, hh: 3, horn: 2, pitch: 2, lift: 10, fwd: 2, heat: 1 },
  // ---- Steam Whistle: rears, the holes open; each burst rocks it back
  swRear0: { lift: 12, pitch: 8, horn: 6, heat: 0.9 },
  swRear: { lift: 16, pitch: 20, horn: 14, vents: 0.3, fwd: -2, mand: 0.5, heat: 1 },
  swOpen: { lift: 16, pitch: 22, horn: 16, vents: 1, fwd: -2, mand: 0.7, heat: 1 },
  swOpenH: { lift: 16, pitch: 22.5, horn: 16.5, vents: 1, fwd: -2, mand: 0.7, heat: 1 },
  swPuff1: { lift: 17, pitch: 26, horn: 20, vents: 1, fwd: -7, mand: 1, heat: 1 },
  swPuff1F: { lift: 16.5, pitch: 25, horn: 18, vents: 1, fwd: -6, mand: 0.9, heat: 1 },
  swSet2: { lift: 16, pitch: 23, horn: 16, vents: 1, fwd: -3, mand: 0.7, heat: 1 },
  swPuff2: { lift: 17, pitch: 27, horn: 21, vents: 1, fwd: -9, mand: 1, heat: 1 },
  swPuff2F: { lift: 16.5, pitch: 26, horn: 19, vents: 1, fwd: -8, mand: 0.9, heat: 1 },
  swSet3: { lift: 16, pitch: 23, horn: 16, vents: 1, fwd: -4, mand: 0.7, heat: 1 },
  swPuff3: { lift: 18, pitch: 30, horn: 24, vents: 1, fwd: -12, mand: 1, heat: 1 },
  swPuff3F: { lift: 17, pitch: 28, horn: 22, vents: 0.9, fwd: -11, mand: 0.8, heat: 1 },
  swDown: { lift: 11, pitch: 3, horn: 2, vents: 0.25, fwd: -4, heat: 0.85 },
  // ---- Blowout: squats, the shell splits wide; each slam throws a ring out; it stands open, spent
  boSquat: { lift: 6, pitch: -4, splay: 0.4, horn: -8, heat: 1 },
  boSplit: { lift: 9, pitch: 3, splay: 0.35, horn: 2, open: 0.45, heat: 1, mand: 0.6 },
  boHeave: { lift: 13, pitch: 9, splay: 0.3, horn: 10, open: 1, swell: 0.45, heat: 1, mand: 1 },
  boSlam1: { lift: 4, pitch: -5, splay: 0.85, horn: -10, open: 1.15, heat: 1, mand: 1 },
  boVent1: { lift: 5, pitch: -4, splay: 0.8, horn: -8, open: 1.1, heat: 1, mand: 0.8 },
  boRise: { lift: 11, pitch: 7, splay: 0.4, horn: 8, open: 1, swell: 0.3, heat: 1, mand: 0.9 },
  boSlam2: { lift: 4, pitch: -6, splay: 0.85, horn: -11, open: 1.15, heat: 1, mand: 1 },
  boVent2: { lift: 5, pitch: -5, splay: 0.8, horn: -9, open: 1.1, heat: 0.95, mand: 0.8 },
  boRise2: { lift: 11, pitch: 8, splay: 0.4, horn: 9, open: 1, swell: 0.35, heat: 1, mand: 1 },
  boSlam3: { lift: 3, pitch: -7, splay: 0.95, horn: -13, open: 1.2, heat: 1, mand: 1 },
  boVent3: { lift: 4, pitch: -6, splay: 0.9, horn: -11, open: 1.15, heat: 0.7, mand: 0.8 },
  boSpent: { lift: 6, pitch: -3, splay: 0.6, horn: -12, open: 0.95, heat: 0.15, mand: 0.5 },
  boSpentH: { lift: 6.5, pitch: -2.5, splay: 0.55, horn: -11, open: 0.9, heat: 0.1, mand: 0.4 },
  boClose: { lift: 8, pitch: -1, splay: 0.2, horn: -6, open: 0, heat: 0.08 },
  // ---- its arrival: up out of the ground nose first, hauling itself out, shaking off the dirt
  arUnder: { sink: 40, pitch: 22, lift: 10, horn: 22, heat: 1, mand: 1 },
  arBreak: { sink: 22, pitch: 24, lift: 10, horn: 26, heat: 1, mand: 1, splay: 0.4 },
  arHaul: { sink: 8, pitch: 12, lift: 10, horn: 12, heat: 1, splay: 0.5, step: 0.5 },
  arOut: { sink: 0, pitch: -6, lift: 7, horn: -8, heat: 1, splay: 0.45, step: 0 },
  arShake: { sink: 0, pitch: -1, lift: 9, horn: 2, heat: 0.9, splay: 0.15, step: 0, mand: 0.7 },
  // ---- its fall: it stops mid-step as the cold runs from horn to tail
  flStep: { lift: 9.5, step: 0.27, pitch: -2, horn: -3, heat: 0.85, mand: 0.5 },
  flCold: { lift: 9, step: 0.27, pitch: -3, horn: -5, heat: 0.75, drain: 1, mand: 0.3 },
  flSag: { lift: 7.5, step: 0.27, pitch: -5, horn: -9, heat: 0.05, drain: 1, mand: 0.6 },
};
for (const k in CB2_POSES) CB_POSES[k] = cbPose(CB2_POSES[k]);

// ---------------------------------------------------------------- small drawing helpers
const CB2_EMBER = ['#fff6d8', '#ffde8a', '#ffaa3a', '#f06a14', '#b8300a', '#6a1406'];
const CB2_STEAM = ['#ffffff', '#e8eef2', '#c4ced6', '#8c98a4'];
const CB2_SLAG = ['#0c0605', '#1c0e0a', '#2e170f', '#4a2214', '#c4401a', '#ff8a2a', '#ffd070', '#fff2c0'];
function cb2Px(q, x, y, c, a = 1) { if (a <= 0.02) return; q.globalAlpha = Math.min(1, a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
function cb2Ln(q, x0, y0, x1, y1, c, a = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  q.globalAlpha = Math.min(1, a); q.fillStyle = c;
  for (let i = 0; i <= n; i++) q.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 1, 1);
  q.globalAlpha = 1;
}
const cb2EIn = k => k * k, cb2EOut = k => 1 - (1 - k) * (1 - k);
// where the beetle is at fight time T in a move, and in what pose (the keys of the move, as the view plays them)
function cb2At(V, a, T) {
  const A = ART.beetle, K0 = actionKeys(a), K = A.keysOf ? A.keysOf(a, K0) : K0, P = poseAt(K, CB_POSES, "idle", T), s = V.strikeAt(a);
  return { P, pts: cbPts(P), x: Math.round(lerp(a.actor.x, s.x, P.adv || 0)), y: Math.round(lerp(a.actor.y, s.y, P.adv || 0)) };
}
// streaked sparks (never dots): each a short line along its flight, falling, fading
FX_KINDS.cb2Sparks = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = k => hash2(i, e.seed, k), an = (e.ang || -Math.PI / 2) + (h(1) - 0.5) * (e.spread || 2.4), sp = (e.speed || 120) * (0.5 + h(2)), life = e.life * (0.5 + 0.5 * h(3));
    if (dt > life) continue;
    const vx = Math.cos(an) * sp, vy = Math.sin(an) * sp, x = e.x + vx * dt, y = e.y + vy * dt + 180 * dt * dt, k = dt / life, L = 3 + 3 * (1 - k);
    const ux = vx, uy = vy + 360 * dt, l = Math.hypot(ux, uy) || 1;
    if (e.floorY != null && y > e.floorY) continue;
    cb2Ln(q, x - ux / l * L, y - uy / l * L, x, y, k < 0.3 ? CB2_EMBER[0] : k < 0.6 ? CB2_EMBER[2] : CB2_EMBER[4], 1 - k * 0.5);
  }
};
// the cue: a ring of embers on the floor round whoever is struck next, closing over 0.9 s, still in its last quarter second
const CB2_CUE = 0.9;
FX_KINDS.cb2CueF = (q, e) => {
  const k = clamp(e.k / 0.72, 0, 1), r = lerp(22, 10, smooth(k)), n = Math.round(r * 6), a = 0.35 + 0.6 * e.k;
  for (let i = 0; i < n; i++) {
    const an = i / n * TAU, x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.36;
    cb2Px(q, x, y + 1, '#1a0604', a * 0.6); cb2Px(q, x, y, e.k > 0.85 ? CB2_EMBER[0] : i % 3 ? CB2_EMBER[2] : CB2_EMBER[1], a);
  }
};
function cb2Cue(a, t) {
  for (const b of a.blows) {
    const tg = b.tgt || a.target;
    if (b.grade || !tg || tg.down || t < b.L - CB2_CUE || t >= b.L + 0.02) continue;
    Fx.kind('cb2CueF', { x: Math.round(tg.x), y: Math.round(tg.y), k: clamp((t - (b.L - CB2_CUE)) / CB2_CUE, 0, 1), floor: true, t0: t, life: 1 / 30 });
  }
}
// one body of fire bursting against them (on the floor layer): flattened, rising, tearing into wisps
FX_KINDS.cb2Bloom = (q, e, u, dt, t) => {
  const rise = Math.min(1, dt / 0.06), fade = clamp((dt - 0.08) / (e.life - 0.08), 0, 1);
  if (fade >= 1) return;
  const s = e.size || 1, cx = e.x, cy = e.y, W = (8 + 5 * rise) * s * (1 - 0.3 * fade), H = (6 + 4 * rise) * s;
  skBlaze(q, Math.round(cx - 30 * s), Math.round(cy - 70 * s), Math.round(60 * s), Math.round(84 * s), (px, py) => {
    const d = Math.hypot((px - cx) / W, (py - cy - 2 + 12 * fade) / H);
    return d < 1 ? (1 - fade * fade) * Math.min(1, 1.8 * (1 - d)) : 0;
  }, { len: (16 + 14 * rise) * s, wind: 0.2 * (e.dir || 1), seed: e.seed, t });
};

// ---------------------------------------------------------------- Bellows
// the breath in: embers off the ground drawn in toward its mouth along the floor, streaking faster as they near it
FX_KINDS.cb2Inhale = (q, e, u, dt) => {
  const v = e.v, P = v.p && cbPts(v.p);
  if (!P) return;
  const mx = v.x + P.mouth.x, my = v.y + P.mouth.y;
  for (let i = 0; i < 26; i++) {
    const h = k => hash2(i, e.seed, k), st = h(1) * 0.45, dur = 0.42 + 0.2 * h(2), s = (dt - st) / dur;
    if (s < 0 || s > 1) continue;
    const x0 = mx - 24 - h(3) * 110, y0 = e.floorY - 1 + (h(4) - 0.5) * 34, k = cb2EIn(s), x = lerp(x0, mx, k), y = lerp(y0, my, k) - Math.sin(s * Math.PI) * 4 * h(5);
    const s2 = Math.max(0, s - 0.06), kb = cb2EIn(s2), bx = lerp(x0, mx, kb), by = lerp(y0, my, kb) - Math.sin(s2 * Math.PI) * 4 * h(5);
    cb2Ln(q, bx, by, x, y, s > 0.7 ? CB2_EMBER[1] : CB2_EMBER[3], 0.5 + 0.5 * s);
    cb2Px(q, x, y, CB2_EMBER[0], 0.9);
  }
  for (let i = 0; i < 5; i++) {
    const ph = (dt * 2.2 + i / 5) % 1, an = Math.PI + (i - 2) * 0.22, r0 = 70 * (1 - ph) + 8, r1 = r0 - 14;
    cb2Ln(q, mx + Math.cos(an) * r0, my + Math.sin(an) * r0 * 0.5, mx + Math.cos(an) * r1, my + Math.sin(an) * r1 * 0.5, '#ffe8c8', 0.18 + 0.2 * ph);
  }
};
// The jet: one body of fire from its mouth (x0, y0) to them (x1, y1). Its head reaches them at tR (fight clock); it
// pours, swelling where the second pulse runs down it (tP2 to tL2); it leaves the mouth at tOff and the last of it
// flies on into them. Drawn on the floor layer, so it burns behind whoever it hits.
FX_KINDS.cb2Jet = (q, e, u, dt, t) => {
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L2 = dx * dx + dy * dy || 1;
  const kr = clamp((t - e.tA) / (e.tR - e.tA), 0, 1), head = 0.9 * cb2EIn(kr) + 0.1 * kr;
  const tail = t < e.tOff ? 0 : cb2EIn(clamp((t - e.tOff) / 0.26, 0, 1));
  if (tail >= 1) return;
  const kb = t >= e.tP2 && t < e.tL2 + 0.1 ? (t - e.tP2) / (e.tL2 - e.tP2) : -9;
  const fl1 = t >= e.tR ? Math.max(0, 1 - (t - e.tR) / 0.25) : 0, fl2 = t >= e.tL2 ? Math.max(0, 1 - (t - e.tL2) / 0.3) : 0;
  const xa = Math.min(e.x0, e.x1) - 18, xb = Math.max(e.x0, e.x1) + 18, ya = Math.min(e.y0, e.y1) - 46, yb = Math.max(e.y0, e.y1) + 16;
  skBlaze(q, Math.round(xa), Math.round(ya), Math.round(xb - xa), Math.round(yb - ya), (x, y) => {
    const k = ((x - e.x0) * dx + (y - e.y0) * dy) / L2;
    if (k < tail - 0.02 || k > head + 0.02) return 0;
    const d = Math.hypot(x - e.x0 - dx * k, y - e.y0 - dy * k);
    const w = 3 + 5 * k + 5 * Math.exp(-(((k - kb) / 0.09) ** 2)) + (k > 0.86 ? (k - 0.86) * (40 + 60 * (fl1 + fl2)) : 0);
    return d < w ? (0.8 + 0.2 * k) * Math.min(1, 1.6 * (1 - d / w)) : 0;
  }, { len: 12 + 10 * Math.max(fl1, fl2), wind: -0.12 * e.dir, seed: e.seed, t });
};

// ---------------------------------------------------------------- Slag Ball
// The ball's flight, planned once as the move starts (thrown-path rule): kicked from under its hind feet, down onto the
// first of them as that blow lands; off each one it drops to the floor (a glowing dent), bounces up and comes down onto
// the next as theirs lands; after the last it drops, bounces once and rolls to a stop, cooling.
function cb2BallPlan(V, a) {
  const M = a.move.cbBall, kick = a.t0 + M.kick, K = cb2At(V, a, kick), P0 = { x: K.x + K.pts.ball.x, y: K.y + K.pts.ball.y };
  const segs = [], hits = [], dents = [];
  let prev = P0, tp = kick, size = 1;
  const C = b => { const g = b.tgt || a.target; return { x: g.x + 6, y: g.y - 13 }; };
  a.blows.forEach((b, i) => {
    const c = C(b), g = b.tgt || a.target;
    if (i === 0) segs.push({ tA: tp, tB: b.L, A: prev, B: c, h: 30, size });
    else {
      const same = Math.abs(prev.x - c.x) < 8 && Math.abs(prev.y - c.y) < 8, tD = tp + 0.3 * (b.L - tp);
      const D = { x: lerp(prev.x, c.x, 0.3) + (same ? 18 : 0), y: lerp(prev.y + 13, g.y, 0.3) - 6 * size };
      segs.push({ tA: tp, tB: tD, A: prev, B: D, h: 5, size }); dents.push({ t: tD, x: D.x, y: D.y + 6 * size, size });
      segs.push({ tA: tD, tB: b.L, A: D, B: c, h: 20, size: size * 0.93 });
    }
    hits.push({ t: b.L, x: c.x, y: c.y, size, i });
    prev = c; tp = b.L; size *= 0.86;
  });
  const last = a.blows[a.blows.length - 1], g = last.tgt || a.target, D1 = { x: prev.x + 14, y: g.y - 6 * size }, D2 = { x: prev.x + 30, y: g.y - 6 * size };
  segs.push({ tA: tp, tB: tp + 0.22, A: prev, B: D1, h: 4, size }); dents.push({ t: tp + 0.22, x: D1.x, y: g.y, size });
  segs.push({ tA: tp + 0.22, tB: tp + 0.44, A: D1, B: D2, h: 7, size }); dents.push({ t: tp + 0.44, x: D2.x, y: g.y, size: size * 0.7 });
  segs.push({ tA: tp + 0.44, tB: tp + 1.1, A: D2, B: { x: D2.x + 22, y: D2.y }, h: 0, size, roll: true });
  return { kick, P0, segs, hits, dents, end: tp + 1.6 };
}
function cb2BallAt(pl, t) {
  const lastS = pl.segs[pl.segs.length - 1], s = pl.segs.find(q => t >= q.tA && t < q.tB) || (t >= lastS.tB ? lastS : null);
  if (!s) return null;
  const k = clamp((t - s.tA) / (s.tB - s.tA), 0, 1), kk = s.roll ? cb2EOut(k) : k;
  return { x: lerp(s.A.x, s.B.x, kk), y: lerp(s.A.y, s.B.y, kk) - s.h * 4 * k * (1 - k), size: s.size, rolled: s.roll ? k : 0 };
}
// the ball itself: a dark crust with glowing cracks, turning as it rolls
function cb2DrawBall(q, x, y, R, ang, glow, cool = 0) {
  const X = Math.round(x), Y = Math.round(y), r = Math.ceil(R) + 1, c = Math.cos(ang), s = Math.sin(ang);
  const cracks = [[-0.9, -0.2, 0.3, -0.7], [0.1, -0.9, 0.5, 0.6], [-0.6, 0.6, 0.9, 0.1], [-0.2, 0.1, -0.5, 0.9]];
  for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
    const d = Math.hypot(i, j) / R;
    if (d > 1) { if (d < 1.35 && glow > 0 && hash2(i + X, j + Y, 3) < 0.5) cb2Px(q, X + i, Y + j, CB2_EMBER[3], 0.22 * glow * (1.35 - d) / 0.35); continue; }
    const uu = (i * c + j * s) / R, w = (-i * s + j * c) / R;
    let cr = 9;
    for (const L of cracks) { const ex = L[2] - L[0], ey = L[3] - L[1], k = clamp(((uu - L[0]) * ex + (w - L[1]) * ey) / (ex * ex + ey * ey), 0, 1); cr = Math.min(cr, Math.hypot(uu - L[0] - ex * k, w - L[1] - ey * k)); }
    const lit = -0.55 * i - 0.75 * j > 0;
    let col = d > 0.82 ? CB2_SLAG[0] : lit ? CB2_SLAG[3] : d > 0.55 ? CB2_SLAG[1] : CB2_SLAG[2];
    if (cr * R < 0.75 && d < 0.92) col = CB2_SLAG[cool > 0.66 ? 3 : cool > 0.33 ? 4 : d < 0.5 ? 7 : 6];
    else if (cr * R < 1.4 && d < 0.88 && cool < 0.5) col = CB2_SLAG[5 - Math.round(cool * 2)];
    cb2Px(q, X + i, Y + j, col, 1);
  }
}
FX_KINDS.cb2Ball = (q, e, u, dt, t) => {
  const pl = e.pl, a = e.a;
  let x, y, size, ang, cool = 0, glow = 1;
  if (t < pl.kick) {
    // under its hind feet, welling up out of the floor and rolled back and forth
    const v = e.v;
    if (!v || !v.p) return;
    const P = cbPts(v.p), grow = smooth(clamp((t - (a.t0 + 0.56)) / 0.3, 0, 1));
    if (grow <= 0) return;
    size = 0.35 + 0.65 * grow; x = v.x + P.ball.x; y = v.y + P.ball.y + 7 * (1 - size);
    ang = (v.p.hk || 0) * 2.2;
  } else {
    const b = cb2BallAt(pl, t);
    if (!b) return;
    x = b.x; y = b.y; size = b.size; ang = (x - pl.P0.x) / (6 * size); cool = b.rolled; glow = 1 - 0.7 * b.rolled;
    if (b.rolled > 0.6 && t > pl.end - 0.5) { const f = (t - (pl.end - 0.5)) / 0.5; if (hash2(Math.floor(t * 20), 1, e.seed) < f) return; }
    // the heat behind it in flight: one tapering body along the last stretch of its path
    if (!b.rolled) {
      const pts = []; for (let i = 0; i <= 6; i++) { const p = cb2BallAt(pl, t - 0.1 + i * 0.1 / 6); if (p && t - 0.1 + i * 0.1 / 6 >= pl.kick) pts.push([p.x, p.y]); }
      if (pts.length > 2) {
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), bx0 = Math.round(Math.min(...xs) - 8), by0 = Math.round(Math.min(...ys) - 22);
        skBlaze(q, bx0, by0, Math.round(Math.max(...xs) - bx0 + 8), Math.round(Math.max(...ys) - by0 + 8), (px, py) => {
          let best = 0;
          for (let i = 0; i < pts.length - 1; i++) {
            const [ax, ay] = pts[i], [cx, cy] = pts[i + 1], ddx = cx - ax, ddy = cy - ay, kk = clamp(((px - ax) * ddx + (py - ay) * ddy) / (ddx * ddx + ddy * ddy || 1), 0, 1);
            const d = Math.hypot(px - ax - ddx * kk, py - ay - ddy * kk), s = (i + kk) / (pts.length - 1), w = (1.2 + 3.4 * s) * size;
            if (d < w) best = Math.max(best, Math.min(1, 1.5 * (1 - d / w)) * (0.3 + 0.6 * s));
          }
          return best;
        }, { len: 7, wind: 0.15, seed: e.seed, t });
      }
    }
  }
  cb2DrawBall(q, x, y, 6 * size, ang, glow, cool);
};
// the dent a bounce leaves: a glowing crater in the floor, cooling to a dark scar
FX_KINDS.cb2Dent = (q, e, u, dt) => {
  const R = 7 * (e.size || 1), k = clamp(dt / 2.2, 0, 1), cx = Math.round(e.x), cy = Math.round(e.y), out = 1 - Math.max(0, (dt - 2.4) / 0.6);
  for (let j = -4; j <= 4; j++) for (let i = -Math.ceil(R) - 3; i <= R + 3; i++) {
    const d = Math.hypot(i / (R + 1), j / ((R + 1) * 0.36));
    if (d > 1.3) continue;
    if (d > 1) { if (hash2(i, j, e.seed) < 0.5) cb2Px(q, cx + i, cy + j, '#2a1a14', 0.8 * (1 - k * 0.6) * out); continue; }
    const hot = (1 - k) * (1 - d * 0.6), c = hot > 0.7 ? CB2_EMBER[1] : hot > 0.5 ? CB2_EMBER[2] : hot > 0.3 ? CB2_EMBER[3] : hot > 0.15 ? CB2_EMBER[4] : '#1a0c08';
    cb2Px(q, cx + i, cy + j, j < 0 && d > 0.7 ? '#0c0604' : c, 0.95 * out);
  }
};

// ---------------------------------------------------------------- Brand Toss
// the one it hooked, through the throw: { dx, dy, roll } from where they stand (null: not carried)
const CB2_REL = 0.48, CB2_LAND = 0.7, CB2_UP = 1.05, CB2_GO = 1.3, CB2_HOME = 1.75;
function cb2Blocked(b) { return !!b && (b.grade === 'clean' || b.grade === 'good' || b.grade === 'perfect' || !!b.sidestep); }
function cb2Toss(V, a, u, t) {
  const b = a.blows[0];
  if (!b || !b.grade || t < b.L || t > b.L + CB2_HOME || cb2Blocked(b) || a.target !== u) return null;
  const L = b.L, s = V.strikeAt(a), tip = T => { const K = cb2At(V, a, T); return { x: K.x + K.pts.horn.x, y: K.y + K.pts.horn.y }; };
  const R = tip(L + CB2_REL), G = { x: s.x + 54, y: u.y }, lieDy = 16;
  let x, y, roll = 0, lie = 0;
  if (t < L + CB2_REL) {
    const p = tip(t), k = smooth((t - L) / 0.06);
    x = lerp(u.x, p.x - 2, k); y = lerp(u.y, p.y + 22, k); roll = lerp(0, 150, cb2EIn((t - L) / CB2_REL));
  } else if (t < L + CB2_LAND) {
    const k = (t - L - CB2_REL) / (CB2_LAND - CB2_REL);
    x = lerp(R.x - 2, G.x, k); y = lerp(R.y + 22, G.y, k) - 22 * 4 * k * (1 - k); roll = lerp(150, 270, k); lie = smooth((k - 0.6) / 0.4);
  } else if (t < L + CB2_UP) {
    const k = (t - L - CB2_LAND) / (CB2_UP - CB2_LAND);
    x = G.x; y = G.y - (k < 0.25 ? 3 * Math.sin(k / 0.25 * Math.PI) : 0); roll = 270; lie = 1;
  } else if (t < L + CB2_GO) {
    const k = smooth((t - L - CB2_UP) / (CB2_GO - CB2_UP - 0.05));
    x = G.x; y = G.y - 4 * Math.sin(k * Math.PI); roll = lerp(270, 360, k); lie = 1 - k;
  } else {
    const k = smooth((t - L - CB2_GO) / (CB2_HOME - CB2_GO));
    x = lerp(G.x, u.x, k); y = lerp(G.y, u.y, k) - 50 * 4 * k * (1 - k); roll = 360 + 360 * k;
  }
  return { dx: x - u.x, dy: y - u.y, roll: ((roll % 360) + 360) % 360, lie };
}
ART.beetle.carryOf = function (v, t, a) {
  if (a.id !== 'cbBrand') return null;
  const c = cb2Toss(View, a, v.u, t);
  return c ? { x: c.dx, y: c.dy } : null;
};
// (the turn as they fly: the whole sprite rolled about their middle)
{
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), a = this.F && this.F.act;
    if (a && a.id === 'cbBrand' && a.target === v.u && v.u.side === 'hero') {
      const c = cb2Toss(this, a, v.u, t);
      if (c && c.roll) r.p = Object.assign({}, r.p, { roll: -c.roll, piv: 20 });
    }
    return r;
  };
}
// blocked in time: the horn heaves up through nothing, and it backs off home without turning round
{
  const ko0 = ART.beetle.keysOf;
  ART.beetle.keysOf = function (a, K) {
    if (ko0) K = ko0.call(this, a, K);
    if (a.id !== 'cbBrand' || !cb2Blocked(a.blows[0])) return K;
    const L = a.blows[0].L, out = K.filter(k => k.t <= L + 1e-6);
    if (a.done) out.push({ t: L + 0.2, pose: 'btLiftE', in: 0.2, ease: 'out' }, { t: L + 0.55, pose: 'btSettleE', in: 0.3 }, { t: L + 1.2, pose: 'bwSpent', in: 0.55, ease: 'lin' }, { t: L + 1.5, pose: 'idle', in: 0.28, ease: 'out' });
    out.move = K.move;
    return out;
  };
}
// the white arc that follows the throw: the horn tip's path, white-hot just behind it, cooling to gold and red
FX_KINDS.cb2Arc = (q, e, u, dt, t) => {
  const a = e.a, V = View, T1 = Math.min(t, e.tEnd), n = 14, P = [];
  for (let i = 0; i <= n; i++) { const T = T1 - 0.16 * (1 - i / n); if (T < e.tStart) continue; const K = cb2At(V, a, T); P.push([K.x + K.pts.horn.x, K.y + K.pts.horn.y, i / n]); }
  const fade = 1 - clamp((t - e.tEnd) / 0.2, 0, 1);
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0, k] = P[i], [x1, y1] = P[i + 1], c = k > 0.8 ? '#ffffff' : k > 0.55 ? CB2_EMBER[0] : k > 0.3 ? CB2_EMBER[1] : CB2_EMBER[3];
    cb2Ln(q, x0, y0, x1, y1, c, fade * (0.4 + 0.6 * k)); cb2Ln(q, x0, y0 + 1, x1, y1 + 1, CB2_EMBER[2], fade * 0.6 * k);
    if (k > 0.5) cb2Ln(q, x0 + 1, y0 - 1, x1 + 1, y1 - 1, CB2_EMBER[1], fade * 0.5 * k);
  }
};
// the brand: a horn-shaped burn on the floor where they were thrown down, white then red, cooling, smoking
FX_KINDS.cb2Brand = (q, e, u, dt) => {
  const k = clamp(dt / 3.4, 0, 1), cx = e.x, cy = e.y + 1, out = 1 - Math.max(0, (dt - 3.8) / 0.7);
  for (let i = 0; i <= 30; i++) {
    const s = i / 30, x = cx - 16 + 32 * s, y = cy + 1.5 - 3.2 * Math.sin(s * Math.PI * 0.9), w = 1 + 1.6 * Math.sin(Math.PI * Math.min(1, s * 1.1));
    for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) {
      const hot = (1 - k) * (1 - Math.abs(j) / (w + 1)) * (0.7 + 0.3 * s), c = hot > 0.75 ? '#ffffff' : hot > 0.55 ? CB2_EMBER[1] : hot > 0.35 ? CB2_EMBER[3] : hot > 0.18 ? CB2_EMBER[4] : '#1a0a06';
      cb2Px(q, x, y + j * 0.5, c, out);
    }
  }
  const tq = Math.floor(dt * 20) / 20;
  for (let sN = 0; sN < 3; sN++) {
    const sx = cx - 10 + sN * 10;
    for (let j = 0; j < 22; j++) {
      const a2 = j / 22, x = sx + a2 * 6 + Math.sin(tq * 3 + j * 0.4 + sN * 2) * a2 * 4, y = cy - 2 - a2 * 26;
      if (hash2(Math.floor(tq * 4 + j * 0.2), sN, 37) < 0.25) continue;
      cb2Px(q, x, y, a2 < 0.3 ? '#6a625c' : a2 < 0.6 ? '#48403e' : '#2c2628', (1 - a2) * 0.6 * (1 - k * 0.5) * out);
    }
  }
};

// ---------------------------------------------------------------- Steam Whistle
// A burst of steam from the holes down its side to them: hard-edged near the holes, soft and torn at the far end, the
// air rippling in it; it reaches them as the blow lands, then breaks from the holes and blows apart.
FX_KINDS.cb2Steam = (q, e, u, dt) => {
  const head = clamp(dt / e.reach, 0, 1), tail = clamp((dt - e.reach) / 0.3, 0, 1), fade = 1 - clamp((dt - e.reach - 0.08) / 0.3, 0, 1);
  if (fade <= 0) return;
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux, n = Math.ceil(len * head);
  for (let i = Math.floor(len * tail * 0.8); i < n; i++) {
    const k = i / len, w = 1.5 + 13 * Math.pow(k, 0.9) * (1 + 0.6 * tail) * (0.85 + 0.3 * Math.sin(k * 9 + e.seed)), hard = k < 0.25;
    const rip = Math.sin(k * 40 - dt * 30) * 1.2 * k;
    for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) {
      const r = Math.abs(j) / w;
      if (r > 1) continue;
      const soft = hard ? 0 : (k - 0.35) / 0.65, keep = 0.8 - soft * 0.5 - (r > 0.55 ? (r - 0.55) * 2 * (0.5 + soft) : 0) - tail * 0.6;
      if (hash2(i + Math.floor(dt * 24) * 3, j, e.seed) > keep) continue;
      const x = e.x0 + ux * i + nx * (j + rip), y = e.y0 + uy * i + ny * (j + rip);
      const c = r < 0.3 && k < 0.4 ? CB2_STEAM[0] : r < 0.6 ? CB2_STEAM[1] : r < 0.85 ? CB2_STEAM[2] : CB2_STEAM[3];
      cb2Px(q, x, y, c, fade * (hard ? 0.8 : 0.62 - 0.32 * soft));
    }
  }
  for (let r = 0; r < 4; r++) {
    const k = ((dt * 3 + r / 4) % 1) * head, i = k * len, w = 2 + 15 * Math.pow(k, 0.8) + 3;
    for (let j = -Math.round(w); j <= Math.round(w); j += 2) cb2Px(q, e.x0 + ux * i + nx * j + ux * Math.abs(j) * 0.3, e.y0 + uy * i + ny * j, CB2_STEAM[3], 0.35 * fade);
  }
};
// wet marks on the floor round them: dark, glossy, drying
FX_KINDS.cb2Wet = (q, e, u, dt) => {
  const dry = clamp((dt - 1.6) / 1.6, 0, 1);
  for (let s = 0; s < 5; s++) {
    const h = k => hash2(s, e.seed, k), cx = e.x - 14 + h(1) * 28, cy = e.y - 3 + h(2) * 7, rx = 3 + h(3) * 5 * (1 - dry * 0.5);
    for (let j = -2; j <= 2; j++) for (let i = -Math.ceil(rx); i <= Math.ceil(rx); i++) {
      if (i * i / (rx * rx) + j * j / 3.2 > 1) continue;
      const gl = j === -1 && i === -1;
      cb2Px(q, cx + i, cy + j, gl ? '#8a98a4' : '#14100e', (gl ? 0.7 : 0.45) * (1 - dry));
    }
  }
};

// ---------------------------------------------------------------- Blowout
// A ring of fire running out along the floor from under it, low and fast; it reaches the one it is for as that blow
// lands, and there it rears up round them; it runs on past and dies down. (One for each blow: each slam throws one.)
FX_KINDS.cb2RingFire = (q, e, u, dt, t) => {
  const ry = 0.36, D = Math.hypot(e.tx - e.cx, (e.ty - e.cy) / ry), sp = D / (e.tL - e.tA), r = sp * (t - e.tA);
  if (r <= 2) return;
  const die = 1 - clamp((t - e.tL) / 0.4, 0, 1);
  const x0 = Math.max(-LPAD, Math.round(e.cx - r - 14)), x1 = Math.min(AW + LPAD, Math.round(e.cx + r + 14)), y0 = Math.round(e.cy - r * ry - 44), y1 = Math.round(e.cy + r * ry + 6);
  if (x1 <= x0) return;
  const ta = Math.atan2((e.ty - e.cy) / ry, e.tx - e.cx), at = clamp(1 - Math.abs(t - e.tL) / 0.16, 0, 1);
  skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
    const ex = x - e.cx, ey = (y - e.cy) / ry, d = Math.hypot(ex, ey), behind = r - d, back = clamp((e.cy - 30 - y) / 14, 0, 1);
    if (behind < -2 || behind > 30 || back >= 1) return 0;
    const band = behind < 0 ? 1 + behind / 2 : 1 - Math.pow(behind / 30, 1.5);
    const an = Math.atan2(ey, ex), da = Math.abs(((an - ta + Math.PI) % TAU + TAU) % TAU - Math.PI), near = clamp(1 - da * D / 26, 0, 1);
    return Math.min(1, band * (0.85 + 0.6 * near * at) * die) * (1 - back);
  }, { len: 16 + 20 * at, wind: 0.05, seed: e.seed, t });
};
// steam off its open, spent shell: soft white threads rising and drifting back
FX_KINDS.cb2VentSteam = (q, e, u, dt) => {
  const v = e.v;
  if (!v || !v.p) return;
  const P = cbPts(v.p), fade = 1 - clamp((dt - e.life + 0.6) / 0.6, 0, 1), tq = Math.floor(dt * 20) / 20;
  for (let s = 0; s < 5; s++) {
    const src = P.ridge[s] || P.ridge[0], sx = v.x + src.x, sy = v.y + (v.lift || 0) + src.y;
    for (let j = 0; j < 30; j++) {
      const a2 = j / 30, x = sx + a2 * 12 + Math.sin(tq * 2.6 + j * 0.35 + s * 1.7) * a2 * 5, y = sy - 2 - a2 * 40;
      if (hash2(Math.floor(tq * 5 + j * 0.25), s, 61) < 0.3) continue;
      cb2Px(q, x, y, a2 < 0.25 ? CB2_STEAM[1] : a2 < 0.6 ? CB2_STEAM[2] : CB2_STEAM[3], (1 - a2) * 0.55 * fade);
    }
  }
};

// ---------------------------------------------------------------- standing by: heat shimmer over its back
FX_KINDS.cb2Shimmer = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.p || v.u.down || v.u.shellCool || (v.p.heat || 0) < 0.5 || (v.p.sink || 0) > 4) return;
  const P = cbPts(v.p), tq = Math.floor(t * 15) / 15;
  for (let r = 0; r < 4; r++) {
    const src = P.ridge[1 + r] || P.ridge[1], ph = (tq * 0.7 + r * 0.29) % 1, y = v.y + (v.lift || 0) + src.y - 14 - ph * 26;
    for (let i = -6; i <= 6; i++) {
      const x = v.x + src.x + i + Math.sin(i * 0.7 + tq * 5 + r) * 1.5, yy = y + Math.sin(i * 0.9 + tq * 7) * 1.2;
      if (hash2(i, Math.floor(tq * 15) + r, 71) < 0.45) continue;
      cb2Px(q, x, yy, '#ffe0b0', 0.12 * (1 - ph) * (1 - Math.abs(i) / 7));
    }
  }
};
{
  const ifx0 = ART.beetle.idleFx;
  ART.beetle.idleFx = function (v, t) {
    if (ifx0) ifx0.call(this, v, t);
    if (!(v.cbS && Fx.list.includes(v.cbS))) v.cbS = Fx.kind('cb2Shimmer', { v, t0: t, life: 1e9 });
    // a cooled shell ticks as it cools
    if (v.u.shellCool && !v.u.down) { const n = Math.floor(t / 0.9); if (v.cbTk == null) v.cbTk = n; else if (n > v.cbTk) { v.cbTk = n; Sfx.play('cbTick'); } }
    else v.cbTk = null;
  };
}

// ---------------------------------------------------------------- set off as its moves play
{
  const afx0 = ART.beetle.actFx;
  ART.beetle.actFx = function (V, a, t, due, dir) {
    afx0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), m = a.move, floorY = a.actor.y, t0 = a.t0;
    if (!av) return;
    // ---- Bellows
    if (m.cbJet) {
      const J = m.cbJet, b0 = a.blows[0], b1 = a.blows[1];
      if (due('cbplates', t0 + 0.42)) Sfx.play('cbClack', t0 + 0.42 - t);
      if (due('cbinhale', t0 + 0.4)) { Fx.kind('cb2Inhale', { v: av, floorY, t0: t0 + 0.4, life: 0.82, seed: 17 }); Sfx.play('cbInhale', t0 + 0.4 - t); }
      if (due('cbglowIn', t0 + 0.7)) V.lights.push({ follow: av, x: av.x, y: av.y - 20, r: 50, col: [255, 140, 60], a: 0.22, t0: t0 + 0.7, life: 0.5 });
      if (b0 && due('cbjet', t0 + J.t0)) {
        const K = cb2At(V, a, t0 + J.t0 + 0.05), x0 = K.x + K.pts.mouth.x, y0 = K.y + K.pts.mouth.y, g = a.target;
        Fx.kind('cb2Jet', { x0, y0, x1: g.x + 4, y1: g.y - 20, tA: t0 + J.t0, tR: b0.L, tP2: t0 + J.pulse2, tL2: b1 ? b1.L : b0.L + 0.45, tOff: t0 + J.off, dir, floor: true, t0: t0 + J.t0, life: J.off - J.t0 + 0.3, seed: 23 });
        V.lights.push({ x: (x0 + g.x) / 2, y: g.y - 20, r: 90, col: [255, 140, 60], a: 0.3, t0: t0 + J.t0 + 0.1, life: J.off - J.t0 });
        Sfx.play('cbJet', t0 + J.t0 - t);
      }
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;
        if (due('cbbloom' + i, b.L)) {
          Fx.kind('cb2Bloom', { x: a.target.x + 4, y: a.target.y - 16, size: i ? 1.2 : 1, dir, floor: true, t0: b.L - 0.02, life: 0.5, seed: 41 + i });
          V.lights.push({ x: a.target.x, y: a.target.y - 20, r: 44 + 14 * i, col: [255, 150, 70], a: 0.4, t0: b.L, life: 0.25 });
          V.shake = { t0: b.L, amp: 1.5 + i, dir, len: 0.22 };
          Sfx.play('cbWhump', b.L - t);
        }
      });
    }
    // ---- Slag Ball
    if (m.cbBall) {
      if (!a.cbPl) { a.cbPl = cb2BallPlan(V, a); Fx.kind('cb2Ball', { pl: a.cbPl, a, v: av, t0: t0 + 0.5, life: a.cbPl.end - t0, seed: 51 }); }
      const pl = a.cbPl;
      cb2Cue(a, t);
      if (due('cbturn', t0 + 0.2)) { Sfx.play('cbStep', t0 + 0.2 - t); Sfx.play('cbStep', t0 + 0.38 - t); }
      if (due('cbwell', t0 + 0.58)) { Sfx.play('cbWell', t0 + 0.58 - t); Fx.dust({ x: av.x + cbPts(CB_POSES.sbHand).ball.x, y: floorY, dir: 1, n: 3, t0: t0 + 0.6 }); }
      if (due('cbroll1', t0 + 0.95)) Sfx.play('cbRoll', t0 + 0.95 - t);
      if (due('cbkick', pl.kick)) { Sfx.play('cbKick', pl.kick - t); Fx.dust({ x: pl.P0.x, y: floorY, dir: -1, n: 5, t0: pl.kick }); V.lights.push({ x: pl.P0.x, y: pl.P0.y, r: 30, col: [255, 150, 70], a: 0.3, t0: pl.kick, life: 0.2 }); }
      pl.hits.forEach((h, i) => {
        const b = a.blows[i];
        if (!b || (a.done && i >= a.bi)) return;
        if (due('cbhit' + i, h.t)) {
          Fx.kind('cb2Sparks', { x: h.x, y: h.y, n: 12, ang: -Math.PI / 2 - 0.5, spread: 2.8, speed: 140, floorY: (b.tgt || a.target).y, t0: h.t, life: 0.45, seed: 60 + i });
          Fx.kind('cb2Bloom', { x: h.x - 2, y: h.y + 2, size: 0.6 * h.size, dir: -1, floor: true, t0: h.t, life: 0.35, seed: 63 + i });
          V.lights.push({ x: h.x, y: h.y, r: 40, col: [255, 150, 70], a: 0.4, t0: h.t, life: 0.2 });
          V.shake = { t0: h.t, amp: 2 + (i === a.blows.length - 1 ? 1 : 0), dir: -1, len: 0.2 };
          Sfx.play('cbSlagHit', h.t - t);
        }
      });
      pl.dents.forEach((d, i) => {
        if (due('cbdent' + i, d.t)) {
          Fx.kind('cb2Dent', { x: d.x, y: d.y, size: d.size, floor: true, t0: d.t, life: 3, seed: 70 + i });
          Fx.kind('cb2Sparks', { x: d.x, y: d.y - 2, n: 7, ang: -Math.PI / 2, spread: 2.2, speed: 90, floorY: d.y, t0: d.t, life: 0.35, seed: 80 + i });
          Fx.dust({ x: d.x, y: d.y, dir: -1, n: 3, t0: d.t });
          Sfx.play('cbSlagBounce', d.t - t);
        }
      });
    }
    // ---- Brand Toss
    if (m.cbBrand) {
      const b = a.blows[0], L = b ? b.L : t0 + 2.4, ok = b && b.grade && !cb2Blocked(b);
      [[1.05, 1], [1.4, 2], [1.75, 3]].forEach(([s, n]) => {
        if (due('cbheat' + n, t0 + s)) { Sfx.play('cbHeat', t0 + s - t, n); const K = cb2At(V, a, t0 + s); V.lights.push({ x: K.x + K.pts.horn.x, y: K.y + K.pts.horn.y, r: 18 + 6 * n, col: [255, 130, 50], a: 0.2 + 0.05 * n, t0: t0 + s, life: 0.3 }); }
      });
      if (due('cbwhite', t0 + 2.0)) {
        Sfx.play('cbWhite', t0 + 2.0 - t);
        const K = cb2At(V, a, t0 + 2.05);
        V.lights.push({ x: K.x + K.pts.horn.x, y: K.y + K.pts.horn.y, r: 34, col: [255, 236, 200], a: 0.35, t0: t0 + 2.0, life: 0.45 });
        Fx.dust({ x: K.x + K.pts.horn.x + 4, y: floorY, dir: 1, n: 4, t0: t0 + 2.02 });
      }
      if (due('cbdrive', L - 0.1)) Fx.dust({ x: V.strikeAt(a).x - 10, y: floorY, dir: 1, n: 5, t0: L - 0.1 });
      if (b && due('cbhook', L)) {
        V.lights.push({ x: a.target.x, y: a.target.y - 18, r: 46, col: [255, 220, 170], a: 0.4, t0: L, life: 0.25 });
        Fx.kind('cb2Sparks', { x: a.target.x + 4, y: a.target.y - 16, n: 9, ang: -Math.PI / 2 + 0.6, spread: 2, speed: 120, t0: L, life: 0.35, seed: 91 });
        V.shake = { t0: L, amp: 3, dir, len: 0.25 };
        Sfx.play('cbHook', L - t);
      }
      if (ok && due('cbarc', L + 0.04)) Fx.kind('cb2Arc', { a, tStart: L - 0.04, tEnd: L + CB2_REL + 0.04, t0: L + 0.04, life: CB2_REL + 0.24 });
      if (b && b.grade && due('cbthrow', L + CB2_REL)) Sfx.play(ok ? 'cbWhoosh' : 'cbScrape', L + CB2_REL - t);
      if (ok && due('cbland', L + CB2_LAND)) {
        const G = { x: V.strikeAt(a).x + 54, y: a.target.y };
        Fx.kind('cb2Brand', { x: G.x, y: G.y, floor: true, t0: L + CB2_LAND, life: 4.5, seed: 97 });
        for (const dd of [-1, 1]) Fx.dust({ x: G.x + dd * 8, y: G.y, dir: dd, n: 5, t0: L + CB2_LAND });
        V.lights.push({ x: G.x, y: G.y - 4, r: 36, col: [255, 160, 80], a: 0.35, t0: L + CB2_LAND, life: 0.4 });
        V.shake = { t0: L + CB2_LAND, amp: 4, dir: 0, down: true, len: 0.3 };
        Sfx.play('thud', L + CB2_LAND - t); Sfx.play('cbSizzle', L + CB2_LAND + 0.02 - t);
      }
      if (ok && due('cbglare', L + 1.12)) Sfx.play('cbSnort', L + 1.12 - t);
      if (ok && due('cbleap', L + CB2_GO)) { Sfx.play('cbWhoosh', L + CB2_GO + 0.1 - t); Fx.dust({ x: V.strikeAt(a).x + 54, y: a.target.y, dir: -1, n: 4, t0: L + CB2_GO }); }
    }
    // ---- Steam Whistle
    if (m.cbSteam) {
      if (due('cbwhistle', t0 + 0.45)) Sfx.play('cbWhistle', t0 + 0.45 - t);
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;
        const T = b.L - m.cbSteam.lead;
        if (due('cbsteam' + i, T)) {
          const K = cb2At(V, a, T), g = a.target;
          K.pts.vents.forEach((vp, j) => Fx.kind('cb2Steam', { x0: K.x + vp.x, y0: K.y + vp.y, x1: g.x + 8 - j * 2, y1: g.y - 18 + (j - 1) * 3, reach: m.cbSteam.lead, t0: T, life: m.cbSteam.lead + 0.6, seed: 101 + i * 3 + j }));
          Sfx.play('cbSteam', T - t, i);
        }
        if (due('cbwet' + i, b.L)) {
          Fx.kind('cb2Wet', { x: a.target.x + 4, y: a.target.y, floor: true, t0: b.L, life: 3.4, seed: 111 + i });
          V.lights.push({ x: a.target.x, y: a.target.y - 18, r: 30, col: [220, 235, 255], a: 0.2, t0: b.L, life: 0.15 });
          V.shake = { t0: b.L, amp: i === 2 ? 2.5 : 1, dir, len: 0.18 };
        }
      });
    }
    // ---- Blowout
    if (m.cbRing) {
      cb2Cue(a, t);
      if (due('cbsplit', t0 + 0.32)) {
        Sfx.play('cbCrack', t0 + 0.32 - t);
        const P = cbPts(CB_POSES.boSplit);
        Fx.kind('cb2Sparks', { x: av.x + P.back.x, y: av.y + P.back.y - 8, n: 10, ang: -Math.PI / 2, spread: 1.6, speed: 110, t0: t0 + 0.34, life: 0.5, seed: 121 });
      }
      const last = a.blows[a.blows.length - 1], lastL = last ? last.L : t0 + 2.8;
      if (due('cbcol', t0 + 0.65)) {
        Fx.kind('cbColumn', { v: av, t0: t0 + 0.65, life: lastL - t0 - 0.45, seed: 9 });
        Sfx.play('cbRoar', t0 + 0.65 - t);
        V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 80, col: [255, 130, 50], a: 0.35, t0: t0 + 0.7, life: lastL - t0 - 0.7 });
      }
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;
        const T = b.L - m.cbRing.lead, g = b.tgt || a.target;
        if (due('cbring' + i, T)) {
          Fx.kind('cb2RingFire', { cx: av.x - 4, cy: floorY, tx: g.x, ty: g.y, tA: T, tL: b.L, floor: true, t0: T, life: m.cbRing.lead + 0.45, seed: 131 + i });
          for (const dd of [-1, 1]) Fx.dust({ x: av.x + dd * 22, y: floorY, dir: dd, n: 5, t0: T });
          V.shake = { t0: T, amp: 3 + i, dir: 0, down: true, len: 0.26 };
          Sfx.play('cbBlast', T - t, i);
        }
        if (due('cbflare' + i, b.L)) { V.lights.push({ x: g.x, y: g.y - 16, r: 50, col: [255, 150, 70], a: 0.45, t0: b.L, life: 0.25 }); Sfx.play('cbFlareUp', b.L - t); }
      });
      if (last && due('cbspent', lastL + 0.3)) { Fx.kind('cb2VentSteam', { v: av, t0: lastL + 0.3, life: 2.2 }); Sfx.play('cbHiss', lastL + 0.3 - t); }
      if (last) [0.8, 1.15, 1.5].forEach((s, i) => { if (due('cbtick' + i, lastL + s)) Sfx.play('cbTick', lastL + s - t); });
    }
  };
}

// ---------------------------------------------------------------- struck: the shell rings, and it rocks back on its hind legs
ART.beetle.hurt = h => (h.down ? { pitch: -9, lift: 4, horn: -14, splay: 0.6 } : { pitch: 17, lift: 13, fwd: -6, horn: 16, splay: 0.35, mand: 1 });
FX_KINDS.cb2ShellRing = (q, e, u, dt) => {
  const v = e.v;
  if (!v || !v.p) return;
  const P = cbPts(v.p), s = P.ridge[3] || P.ridge[0], cx = v.x + s.x, cy = v.y + (v.lift || 0) + s.y - 2;
  for (let r = 0; r < 3; r++) {
    const k = (dt - r * 0.07) / 0.3;
    if (k < 0 || k > 1) continue;
    const R = 8 + 22 * cb2EOut(k), n = Math.round(R * 2.4);
    for (let i = 0; i < n; i++) {
      const an = Math.PI + (i / n) * Math.PI;
      if (hash2(i, r, 141) < k * 0.6) continue;
      cb2Px(q, cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.55, i % 3 ? '#e8c8a8' : '#fff4e0', 0.7 * (1 - k));
    }
  }
};
{
  const hfx0 = ART.beetle.hitFx;
  ART.beetle.hitFx = function (tv, t, dir, k, c) {
    hfx0.call(this, tv, t, dir, k, c);
    Fx.kind('cb2ShellRing', { v: tv, t0: t, life: 0.5 });
    Sfx.play('cbRing', Math.max(0, t - View.F.t));
  };
}

// ---------------------------------------------------------------- its arrival: it digs up out of the ground
// The floor cracks and glows from under it; the dirt heaves and breaks; it comes up nose first, hauls itself out with
// its front legs and shakes the dirt off its shell.
FX_KINDS.cb2Under = (q, e, u, dt) => {
  const k = clamp(dt / 0.9, 0, 1), gone = clamp((dt - 1.1) / 0.6, 0, 1);
  if (gone >= 1) return;
  for (let c = 0; c < 9; c++) {
    const h = j => hash2(c, e.seed, j), an = h(1) * TAU, len = (8 + h(2) * 26) * smooth(clamp(k * 1.4 - h(3) * 0.4, 0, 1));
    let x = e.x, y = e.y, a2 = an;
    for (let s = 0; s < len; s++) {
      a2 += (hash2(c, s, e.seed + 3) - 0.5) * 0.5; x += Math.cos(a2); y += Math.sin(a2) * 0.36;
      const hot = (1 - s / (len + 4)) * (0.5 + 0.5 * k) * (1 - gone);
      cb2Px(q, x, y, hot > 0.7 ? CB2_EMBER[1] : hot > 0.45 ? CB2_EMBER[3] : hot > 0.2 ? CB2_EMBER[4] : '#2a0a06', 0.95);
    }
  }
};
FX_KINDS.cb2Mound = (q, e, u, dt) => {
  // the heap of broken earth round it as it comes up; it falls away as it hauls itself out
  const up = clamp((dt - 0.5) / 0.4, 0, 1), away = clamp((dt - 1.0) / 0.7, 0, 1), H = 14 * up * (1 - away), W = 34 + 10 * away;
  if (H < 0.5) return;
  for (let i = -W; i <= W; i++) {
    const s = Math.abs(i) / W, h = H * (1 - s * s) * (0.75 + 0.5 * hash2(i >> 1, 1, e.seed));
    for (let j = 0; j < h; j++) {
      const lit = j > h - 2, glow = hash2(i, j, e.seed + 1) < 0.07 * (1 - away);
      cb2Px(q, e.x + i, e.y + 2 - j, glow ? CB2_EMBER[3] : lit ? '#5a4436' : j > h * 0.5 ? '#3a2a22' : '#22160f', 1);
    }
  }
};
FX_KINDS.cb2Clods = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = k => hash2(i, e.seed, k), vx = (h(1) - 0.5) * 160, vy = -60 - h(2) * 110, x = e.x + vx * dt, y = e.y + vy * dt + 300 * dt * dt;
    if (y > e.y + 6) continue;
    const r = 1 + Math.round(h(3) * 1.4);
    for (let j = -r; j <= r; j++) for (let k2 = -r; k2 <= r; k2++) if (j * j + k2 * k2 <= r * r) cb2Px(q, x + k2, y + j, j < 0 ? '#4a3628' : h(4) < 0.25 ? CB2_EMBER[3] : '#24170f', 1);
  }
};
ARRIVE.beetle = {
  len: 2.2,
  keys: [[0, 'arUnder', 0], [0.5, 'arUnder', 0], [0.95, 'arBreak', 0.45, 'out'], [1.3, 'arHaul', 0.35], [1.55, 'arOut', 0.25, 'in'], [1.9, 'arShake', 0.3], [2.2, 'idle', 0.3, 'out']],
  at(v, s, p) {
    // it heaves as it comes; at the end it shakes the dirt off its shell
    const k = LIFE.bump(s, 0.5, 1.0), w = Math.sin(s * 34);
    if (k > 0) { p.pitch += 2.5 * w * k; p.fwd += 1.5 * w * k; }
    const sh = LIFE.bump(s, 1.75, 0.4);
    if (sh > 0) { p.open = Math.max(p.open || 0, 0.2 * sh); p.pitch += 2 * Math.sin(s * 48) * sh; p.horn += 6 * Math.sin(s * 40) * sh; }
  },
  cues: [[0.02, (V, v, t) => { Sfx.play('cbRumble'); Fx.kind('cb2Under', { x: v.u.x, y: v.u.y + 1, floor: true, t0: t, life: 1.8, seed: 151 }); LIFE.shake(V, t, 1, 0.5); V.lights.push({ x: v.u.x, y: v.u.y - 2, r: 40, col: [255, 120, 40], a: 0.25, t0: t + 0.2, life: 0.9 }); }],
    [0.5, (V, v, t) => { Fx.kind('cb2Mound', { x: v.u.x - 2, y: v.u.y, t0: t - 0.5, life: 1.8, seed: 153 }); }],
    [0.62, (V, v, t) => { Sfx.play('cbBreak'); LIFE.shake(V, t, 3, 0.35); Fx.kind('cb2Clods', { x: v.u.x - 6, y: v.u.y - 4, n: 14, t0: t, life: 1, seed: 155 }); Fx.dust({ x: v.u.x - 22, y: v.u.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.u.x + 18, y: v.u.y, dir: 1, n: 5, t0: t }); V.lights.push({ x: v.u.x, y: v.u.y - 12, r: 50, col: [255, 150, 70], a: 0.35, t0: t, life: 0.25 }); }],
    [1.55, (V, v, t) => { Sfx.play('cbStep'); Fx.dust({ x: v.u.x - 26, y: v.u.y, dir: -1, n: 4, t0: t }); }],
    [1.75, (V, v, t) => { Sfx.play('cbShake'); Fx.kind('cb2Clods', { x: v.u.x, y: v.u.y - 26, n: 8, t0: t, life: 0.8, seed: 157 }); }]],
};

// ---------------------------------------------------------------- its fall: the glow drains from horn to tail; it stops mid-step
FALL.beetle = {
  len: 1.7, lie: 0.9,
  keys: [[0, 'flStep', 0], [0.2, 'flStep', 0.2], [1.3, 'flCold', 1.05, 'lin'], [1.7, 'flSag', 0.4, 'out']],
  cues: [[0.05, () => Sfx.play('cbDie')], [0.55, () => Sfx.play('cbTick')], [0.95, () => Sfx.play('cbTick')], [1.3, () => Sfx.play('cbTick')],
    [1.65, (V, v, t) => { Sfx.play('cbHiss'); Fx.kind('cb2VentSteam', { v, t0: t, life: 1.6 }); }]],
};

// ---------------------------------------------------------------- its numbers: blocky, dull red
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.beetle = { slant: 0, line: '#140404', drop: '#3a0c08', fill: ['#f4cbb8', '#d8806a', '#aa4430', '#701e16', '#300a06'] };

// ---------------------------------------------------------------- its voice
Object.assign(SOUNDS, {
  cbClack(S, t) { for (const d of [0, 0.07]) { S.burst(t + d, { dur: 0.03, f: 900, q: 2, gain: 0.14 }); S.thump(t + d, { f0: 180, f1: 90, dur: 0.06, gain: 0.12 }); } },
  cbInhale(S, t) { S.swell(t, 0.78, { f0: 180, f1: 1600, gain: 0.16, q: 1.4 }); S.noise(t, 0.8, { filter: 'bandpass', f0: 300, f1: 900, q: 2, gain: 0.06, attack: 0.5 }); S.tone(t + 0.1, 0.7, { type: 'sawtooth', f0: 60, f1: 85, gain: 0.03, attack: 0.4 }); },
  cbJet(S, t) { S.fire(t, { dur: 1.1, f0: 300, fp: 2200, f1: 500, gain: 0.24, attack: 0.04, peak: 0.25, hold: 0.7, lick: 4 }); },
  cbWhump(S, t) { S.thump(t, { f0: 120, f1: 50, dur: 0.18, gain: 0.3 }); S.fire(t, { dur: 0.35, f0: 600, fp: 2600, f1: 500, gain: 0.14, attack: 0.01, peak: 0.1, lick: 8 }); },
  cbWell(S, t) { S.noise(t, 0.4, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.09, attack: 0.15 }); S.fire(t, { dur: 0.4, f0: 200, fp: 900, f1: 300, gain: 0.07, lick: 3 }); },
  cbRoll(S, t) { S.scrape(t, { dur: 0.35, f0: 260, f1: 420, q: 3, gain: 0.1, flutter: 22, peak: 0.5 }); },
  cbKick(S, t) { S.thump(t, { f0: 140, f1: 60, dur: 0.12, gain: 0.28 }); S.burst(t, { dur: 0.04, f: 700, q: 1.5, gain: 0.2 }); S.swish(t + 0.02, { dur: 0.3, f0: 300, fp: 1100, f1: 400, gain: 0.1 }); },
  cbSlagHit(S, t) { S.thump(t, { f0: 150, f1: 55, dur: 0.14, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 1300, q: 1, gain: 0.22 }); S.fire(t, { dur: 0.3, f0: 700, fp: 2400, f1: 500, gain: 0.1, attack: 0.01, peak: 0.1, lick: 9 }); S.debris(t + 0.02, 4, 0.15, 1500, 3200, 0.03); },
  cbSlagBounce(S, t) { S.thump(t, { f0: 110, f1: 50, dur: 0.1, gain: 0.22 }); S.burst(t, { dur: 0.03, f: 900, q: 1.5, gain: 0.12 }); S.debris(t, 3, 0.1, 1200, 2600, 0.025); },
  cbHeat(S, t, n = 1) { S.burst(t, { dur: 0.02, f: 2400, q: 3, gain: 0.08 }); S.noise(t, 0.3, { filter: 'highpass', f0: 2000 + n * 800, f1: 4000 + n * 600, gain: 0.03 + 0.01 * n, attack: 0.02 }); S.tone(t, 0.25, { type: 'triangle', f0: 300 + 120 * n, f1: 340 + 140 * n, gain: 0.03 }); },
  cbWhite(S, t) { S.ring(t, { f: 1900, dur: 0.6, gain: 0.05, parts: [1, 2.4, 4.1] }); S.noise(t, 0.4, { filter: 'highpass', f0: 5000, f1: 3000, gain: 0.05, attack: 0.02 }); },
  cbHook(S, t) { S.thump(t, { f0: 170, f1: 60, dur: 0.16, gain: 0.34 }); S.burst(t, { dur: 0.05, f: 1600, q: 1, gain: 0.2 }); S.scrape(t, { dur: 0.3, f0: 600, f1: 1200, q: 2, gain: 0.1, flutter: 40, peak: 0.2 }); },
  cbSizzle(S, t) { S.noise(t, 1.1, { filter: 'highpass', f0: 3600, f1: 2200, gain: 0.07, attack: 0.01 }); S.scrape(t, { dur: 1.0, f0: 4200, f1: 2600, q: 1.5, gain: 0.03, flutter: 120, peak: 0.05 }); },
  cbSnort(S, t) { S.noise(t, 0.25, { filter: 'bandpass', f0: 500, f1: 260, q: 1.5, gain: 0.16, attack: 0.01 }); S.tone(t, 0.2, { type: 'sawtooth', f0: 95, f1: 70, gain: 0.05 }); },
  cbWhistle(S, t) { S.tone(t, 0.82, { type: 'sine', f0: 900, f1: 2600, gain: 0.05, attack: 0.3 }); S.tone(t, 0.82, { type: 'triangle', f0: 1800, f1: 5200, gain: 0.015, attack: 0.4 }); S.noise(t, 0.82, { filter: 'bandpass', f0: 1200, f1: 3400, q: 6, gain: 0.04, attack: 0.3 }); },
  cbSteam(S, t, i = 0) { S.burst(t, { dur: 0.03, f: 3000, q: 1, gain: 0.12 }); S.noise(t, i === 2 ? 0.42 : 0.32, { filter: 'highpass', f0: 2600 + i * 300, f1: 1500, gain: 0.16, attack: 0.005 }); S.tone(t, 0.2, { type: 'sine', f0: 2400 + i * 200, f1: 2000, gain: 0.03 }); },
  cbCrack(S, t) { S.burst(t, { dur: 0.05, f: 1100, q: 1.2, gain: 0.22 }); S.scrape(t + 0.03, { dur: 0.35, f0: 500, f1: 260, q: 2, gain: 0.12, flutter: 30, peak: 0.1 }); S.thump(t, { f0: 120, f1: 60, dur: 0.12, gain: 0.2 }); },
  cbBlast(S, t, i = 0) { S.thump(t, { f0: 110 - i * 8, f1: 40, dur: 0.22, gain: 0.34 }); S.fire(t, { dur: 0.5, f0: 400, fp: 2600, f1: 500, gain: 0.2, attack: 0.01, peak: 0.15, lick: 7 }); },
  cbFlareUp(S, t) { S.fire(t, { dur: 0.3, f0: 800, fp: 3000, f1: 700, gain: 0.1, attack: 0.01, peak: 0.1, lick: 10 }); },
  cbTick(S, t) { S.burst(t, { dur: 0.012, f: 3200, q: 5, gain: 0.05 }); S.tone(t, 0.06, { type: 'triangle', f0: 2100, f1: 1900, gain: 0.015 }); },
  cbRing(S, t) { S.ring(t, { f: 620, dur: 0.5, gain: 0.05, parts: [1, 2.32, 4.25, 6.8] }); },
  cbRumble(S, t) { S.noise(t, 0.9, { filter: 'lowpass', f0: 120, f1: 260, gain: 0.14, attack: 0.3 }); S.tone(t, 0.9, { type: 'sawtooth', f0: 45, f1: 60, gain: 0.05, attack: 0.3 }); },
  cbBreak(S, t) { S.thump(t, { f0: 130, f1: 45, dur: 0.24, gain: 0.34 }); S.burst(t, { dur: 0.12, f: 700, q: 0.8, gain: 0.2 }); S.debris(t + 0.05, 8, 0.4, 600, 2000, 0.04); },
  cbShake(S, t) { S.debris(t, 7, 0.35, 800, 2400, 0.03); S.scrape(t, { dur: 0.35, f0: 700, f1: 500, q: 2, gain: 0.05, flutter: 26, peak: 0.3 }); },
  cbDie(S, t) { S.noise(t, 1.5, { filter: 'highpass', f0: 3200, f1: 900, gain: 0.07, attack: 0.05 }); S.tone(t, 1.3, { type: 'sawtooth', f0: 90, f1: 45, gain: 0.05, attack: 0.1 }); S.fire(t, { dur: 0.9, f0: 900, fp: 1200, f1: 150, gain: 0.08, attack: 0.02, peak: 0.05, lick: 3 }); },
});

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE BEETLE'S RENEWAL
// Its signature: molten slag under a black crust, coal smoke, and steam that billows. Uses A2FX (jackal2-fx.js).
if (A1FX.on) {
  const H5 = A2FX.HOT, COAL = ['#c4aa98', '#86706a', '#54434a', '#30242c', '#150e13'], sd = t => Math.floor(t * 41) & 255;
  const blast = o => Fx.kind('a2Blast', Object.assign({ floor: true, life: 0.8, seed: 1, T: COAL }, o)), burn = (x, y, r, t0, o) => Fx.kind('a2Burn', Object.assign({ x, y: y + 1, r, t0, life: 2.6, hot: 1.2, seed: sd(t0) }, o));

  // whoever is struck next: one steady ring of embers under them. It used to close in as the blow came, and a mark
  // says who, never when.
  FX_KINDS.cb2CueF = (q, e) => { for (let i = 0; i < 26; i++) { if (i % 13 > 9) continue; const an = i / 26 * TAU, x = e.x + Math.cos(an) * 16, y = e.y + Math.sin(an) * 5.6; A1FX.px(q, x, y + 1, '#1a0604', 0.6); A1FX.ln(q, x, y, x + 1, y, i % 3 ? H5[2] : H5[1], 0.8, 1); } };

  // ---- Slag Ball: a gob of slag half as big again. Plates of black crust ride on it, and the melt shows between them.

  const CELL = [[-0.5, -0.55], [0.35, -0.75], [0.75, 0.05], [0.1, -0.05], [-0.75, 0.2], [-0.2, 0.75], [0.55, 0.65]];
  cb2DrawBall = function (q, x, y, R, ang, glow, cool = 0) {
    R *= 1.55; y -= R * 0.34; const X = Math.round(x), Y = Math.round(y), r = Math.ceil(R * 1.2), c = Math.cos(ang), s = Math.sin(ang), SL = CB2_SLAG;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const a = (i * c + j * s) / R, b = (-i * s + j * c) / R, d = Math.hypot(a, b), edge = 0.95 + 0.09 * Math.sin(Math.atan2(b, a) * 2 + 1) + 0.04 * Math.sin(Math.atan2(b, a) * 5); if (d > edge) continue;
      let n1 = 9, n2 = 9, id = 0; for (let k = 0; k < CELL.length; k++) { const z = Math.hypot(a - CELL[k][0], b - CELL[k][1]); if (z < n1) { n2 = n1; n1 = z; id = k; } else if (z < n2) n2 = z; }
      const seam = n2 - n1 + (A2FX.vn(a * 2.2 + 5, b * 2.2 + 5, 4) < 0.42 ? 0.13 : 0), lit = (-i * 0.5 - j * 0.8) / R, w = 0.15 - 0.07 * cool;
      q.fillStyle = d > edge - 0.1 ? SL[0] : seam < w * 0.45 ? SL[cool > 0.6 ? 4 : cool > 0.3 ? 5 : 7] : seam < w ? SL[cool > 0.6 ? 3 : 5] : seam < w * 1.5 ? SL[4 - (cool > 0.5 ? 2 : 0)] : lit > 0.42 ? '#6a4636' : lit > 0.05 ? SL[3] : hash2(id, 3, 1) < 0.4 ? SL[1] : SL[2]; q.fillRect(X + i, Y + j, 1, 1);
    }
  };
  // the coal smoke and fire it drags behind it
  FX_KINDS.cbSlagTail = (q, e, u, dt, t) => {
    const P = []; for (let i = 0; i <= 12; i++) { const T = t - i * 0.018; if (T < e.pl.kick) break; const b = cb2BallAt(e.pl, T); if (!b || b.rolled) break; P.push([b.x, b.y - 2 * b.size]); }
    if (P.length > 3) A2FX.stream(q, P, { w: 9 * (cb2BallAt(e.pl, t) || { size: 1 }).size, t, seed: 7, T: COAL, hot: 0.6 });
  };
  // gobs of slag thrown off: they fall, splash flat and go out
  FX_KINDS.cbGobs = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const h = k => hash2(i, k, e.seed), vx = (h(1) - 0.5) * (e.sp || 130) + (e.dir || 0) * 30, vy = -60 - h(2) * 90, f = e.fy - 2 + h(3) * 6, tl = (-vy + Math.sqrt(vy * vy + 2 * 420 * Math.max(0, f - e.y))) / 420, s = 2 + h(4) * 1.8;
      if (dt < tl) { const x = e.x + vx * dt, y = e.y + vy * dt + 210 * dt * dt, b = Math.max(0, dt - 0.04), x1 = e.x + vx * b, y1 = e.y + vy * b + 210 * b * b; A1FX.ln(q, x1, y1, x, y, H5[3], 1, 2); A1FX.chunk(q, x, y, s, i, [SLG[0], H5[3], H5[2], H5[0]]); }
      else { const g = dt - tl, out = clamp((g - 0.5) / 0.5, 0, 1), x = Math.round(e.x + vx * tl), w = Math.round(s * 0.75 * (1 - out)), Y = Math.round(f); if (w < 1) continue; q.fillStyle = SLG[0]; q.fillRect(x - w - 1, Y, w * 2 + 2, 1); q.fillRect(x - w, Y - 1, w * 2, 3); q.fillStyle = H5[g < 0.1 ? 1 : g < 0.22 ? 2 : g < 0.45 ? 3 : 4]; q.fillRect(x - w, Y, w * 2 - 1, 1); }
    }
  };
  const SLG = CB2_SLAG;
  FX_FLOOR.add('cbSlagTail');

  // ---- Bellows: the jet with swells running down it, its heart sagging a little as it pours
  FX_KINDS.cb2Jet = (q, e, u, dt, t) => {
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L2 = dx * dx + dy * dy || 1, kr = clamp((t - e.tA) / (e.tR - e.tA), 0, 1), head = 0.9 * cb2EIn(kr) + 0.1 * kr, tail = t < e.tOff ? 0 : cb2EIn(clamp((t - e.tOff) / 0.26, 0, 1)); if (tail >= 1) return;
    const kb = t >= e.tP2 && t < e.tL2 + 0.1 ? (t - e.tP2) / (e.tL2 - e.tP2) : -9, fl = Math.max(t >= e.tR ? Math.max(0, 1 - (t - e.tR) / 0.25) : 0, t >= e.tL2 ? Math.max(0, 1 - (t - e.tL2) / 0.3) : 0);
    const xa = Math.round(Math.min(e.x0, e.x1) - 22), xb = Math.max(e.x0, e.x1) + 20, ya = Math.round(Math.min(e.y0, e.y1) - 50), yb = Math.max(e.y0, e.y1) + 22;
    skBlaze(q, xa, ya, Math.round(xb - xa), Math.round(yb - ya), (x, y) => {
      const k = ((x - e.x0) * dx + (y - e.y0) * dy) / L2; if (k < tail - 0.02 || k > head + 0.03) return 0;
      const sag = Math.sin(k * 11 - t * 24) * 3 * k * (1 - k * 0.5) + Math.sin(k * 4.5 - t * 9) * 3 * k, d = Math.abs(y - e.y0 - dy * k - sag), puff = 0.5 + 0.5 * Math.sin(k * 15 - t * 30);
      const w = 2.5 + 6 * k + 3.4 * puff * Math.sqrt(k) + 7 * Math.exp(-(((k - kb) / 0.1) ** 2)) + (k > 0.84 ? (k - 0.84) * (40 + 70 * fl) : 0); return d < w ? (0.78 + 0.25 * k) * Math.min(1, 1.7 * (1 - d / w)) : 0;
    }, { len: 13 + 12 * fl, wind: -0.14 * e.dir, seed: e.seed, t, wisp: 0.6 });
  };
  // the floor under the jet, scorched in a long ragged lick
  FX_KINDS.cbLick = (q, e, u, dt) => {
    const L = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0), out = clamp((u - 0.6) / 0.4, 0, 1), far = clamp(dt / 0.3, 0, 1) * L;
    for (let i = 0; i < far; i++) {
      const k = i / L, w = (1 + 5 * Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.62)) * (0.4 + 1.1 * A2FX.vn(i * 0.16, 1, 3)), heat = clamp(1 - (dt - k * 0.3 - 0.75) / 0.8, 0, 1), y0 = lerp(e.y0, e.y1, k) + (A2FX.vn(i * 0.08, 6, 3) - 0.5) * 4;
      for (let j = -Math.ceil(w * 0.6); j <= w * 0.6; j++) { const n = A2FX.vn(i * 0.13, j * 0.55 + 30, 8), v = Math.abs(j) / (w * 0.6 + 0.1); if (n < 0.1 + out * 0.95 + v * 0.22) continue; const ht = heat * 1.15 - v * 0.5 - (1 - n) * 0.55; q.globalAlpha = 0.78; q.fillStyle = ht > 0.12 ? H5[ht > 0.6 ? 2 : ht > 0.36 ? 3 : 4] : '#150d10'; q.fillRect(Math.round(e.x0 + d * i), Math.round(y0 + j), 1, 1); }
    }
    q.globalAlpha = 1;
  };
  FX_FLOOR.add('cbLick');

  // ---- Steam Whistle: three needles out of the holes in its side, running together into one cloud that rolls over them
  FX_KINDS.cb2Steam = (q, e, u, dt) => {
    if (dt > e.reach + 0.12) return; const h = clamp(dt / (e.reach * 0.7), 0, 1), b = clamp((dt - e.reach) / 0.12, 0, 1), dx = e.x1 - e.x0, dy = e.y1 - e.y0, a = 0.34 * b, z = 0.42 * h; if (z <= a) return;
    A1FX.poly(q, [[e.x0 + dx * a, e.y0 + dy * a], [e.x0 + dx * z, e.y0 + dy * z - 3.2 * h], [e.x0 + dx * z, e.y0 + dy * z + 3.2 * h]], '#b4c8d4', 0.9); A1FX.ln(q, e.x0 + dx * a, e.y0 + dy * a, e.x0 + dx * z * 0.8, e.y0 + dy * z * 0.8, '#ffffff', 1, 1.6);
  };
  FX_KINDS.cbSteamRoll = (q, e, u, dt) => {
    const N = 13, f = Math.min(N - 1, Math.floor(u * N)), dx = Math.round(e.x1 - e.x0), dy = Math.round(e.y1 - e.y0), x0 = Math.min(0, dx) - 34, y0 = Math.min(0, dy) - 46, w = Math.abs(dx) + 68, h = Math.abs(dy) + 72;
    const c = A2FX.keep(['st', dx, dy, e.sd, f].join(), x0, y0, w, h, put => {
      const s = (f + 0.6) / N * e.life, head = clamp(s / e.reach, 0, 1), go = clamp((s - e.reach) / (e.life - e.reach), 0, 1), L = [];
      for (let i = 0; i < 64; i++) { const r = j => hash2(i, j, e.sd * 7), k = (i + r(6)) / 64; if (k > head || k < go * 1.05 - 0.12) continue; const W = 3 + 15 * Math.pow(k, 0.8) * (1 + 0.5 * go), o = (r(3) - 0.5) * 2, R = W * (0.3 + 0.5 * r(1) * (1 - Math.abs(o) * 0.5)) + 1; L.push([dx * k - (dx < 0 ? 1 : -1) * go * 14 * r(5), dy * k + o * W * 0.75 + Math.sin(k * 9 + e.sd) * 3 * k - go * 20 * r(4) * (0.4 + k), R]); }
      if (head >= 1) for (let i = 0; i < 7; i++) { const an = (i / 7 * 260 - 220) * D2R, g = easeOut(clamp(go * 2.4, 0, 1)); L.push([dx + Math.cos(an) * 15 * g, dy + Math.sin(an) * 14 * g - go * 10, (5 + 4.5 * hash2(i, 9, e.sd)) * (0.5 + 0.5 * g)]); }
      if (L.length) A2FX.paintCloud(put, x0, y0, w, h, L, A2FX.STEAM, clamp((go - 0.35) / 0.65, 0, 1), null, e.sd + 60);
    });
    q.globalAlpha = u > 0.8 ? 0.55 : 0.92; q.drawImage(c.cv, Math.round(e.x0) + x0, Math.round(e.y0) + y0); q.globalAlpha = 1;
  };
  FX_FLOOR.add('cbSteamRoll');

  // ---- Brand Toss: the horn drips as it heats, and the burst where it hooks them
  FX_KINDS.cbHornDrip = (q, e, u, dt, t) => {
    const a = e.a, T = Math.min(t, e.tEnd), n = Math.floor((T - e.t0) / 0.075);
    for (let i = Math.max(0, n - 9); i <= n; i++) { const tb = e.t0 + i * 0.075, g = t - tb; if (g < 0 || g > 0.6 || hash2(i, 4, 8) > (tb - a.t0) * 0.24) continue; const K = cb2At(View, a, tb), x = K.x + K.pts.horn.x + (hash2(i, 1, 8) - 0.3) * 10, y0 = K.y + K.pts.horn.y, y = y0 + 190 * g * g, fy = a.actor.y + 3; if (y < fy) { A1FX.ln(q, x, y - 1 - g * 5, x, y, H5[3], 1, 1); q.fillStyle = H5[g < 0.2 ? 0 : 1]; q.fillRect(Math.round(x), Math.round(y), 2, 2); } else A1FX.ln(q, x - 2, fy, x + 2, fy, H5[g < 0.4 ? 2 : 4], 1, 1); }
  };

  // ---- its body: in Slag Ball it only stood on its head. Now it heaves the ball back and forth with its whole
  // weight, sinks onto it, and the kick lifts it off its front feet.
  const P = { sbRoll1: { pitch: -25, lift: 10, fwd: 2, horn: -16, hk: 0.45 }, sbRoll2: { pitch: -38, lift: 6, fwd: -3, horn: -28, hk: -0.3 }, sbCoil: { pitch: -43, lift: 4, fwd: -4, horn: -32, hk: -0.7 }, sbKick: { pitch: -15, lift: 15, fwd: 6, horn: -4, hk: 1.45 }, sbKickF: { pitch: -24, lift: 8, fwd: 3, horn: -20, hk: 1.1 }, sbWatch: { pitch: -30, lift: 9, fwd: 0, horn: -14, hk: 0.5 } };
  for (const k in P) CB_POSES[k] = cbPose(Object.assign({}, CB2_POSES[k], P[k]));

  const ax43 = ART.beetle.actFx;
  ART.beetle.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const id = a.id, T0 = a.t0, tg = a.target, H = a.actor, av = V.of(H), live = i => !(a.done && i >= a.bi); if (!av) return;
    if (id === 'cbBellows') {
      const K0 = a.move.cbJet;
      if (due('43lick', T0 + K0.t0 + 0.06)) Fx.kind('cbLick', { x0: H.x + dir * 34, y0: H.y + 1, x1: tg.x - dir * 4, y1: tg.y + 2, t0: T0 + K0.t0 + 0.06, life: 3.4 });
      if (due('43drop', T0 + 1.2)) { for (const z of [-1, 1]) Fx.kind('a2Bank', { x: H.x + z * 20, y: H.y + 2, w: 14, r: 5, dir: z, T: COAL, t0: T0 + 1.2, life: 0.8, seed: 2 + z }); }
      a.blows.forEach((b, i) => { if (!live(i)) return; if (due('43jh' + i, b.L)) { const c = A1FX.hit(V, a, b, dir, 18, -6); if (!c) return; blast({ x: c.x, y: c.y, R: 27 + 8 * i, a0: -215, a1: 35, n: 12, t0: b.L, seed: 2 + i, hot: 1.25 }); Fx.kind('cbGobs', { x: c.x, y: c.y, fy: c.fy, n: 7 + i * 3, dir, seed: 14 + i, t0: b.L, life: 1.5 }); burn(c.fx, c.fy, 15 + i * 4, b.L + 0.06); } });
      const l = a.blows[1]; if (l && due('43js', T0 + K0.off + 0.15)) { const m = cb2At(V, a, T0 + K0.off + 0.2); blast({ x: m.x + m.pts.mouth.x, y: m.y + m.pts.mouth.y, R: 13, a0: dir < 0 ? -200 : -50, a1: dir < 0 ? -130 : 20, n: 5, hot: 0.4, t0: T0 + K0.off + 0.15, life: 0.8, seed: 2 }); }
    }
    if (id === 'cbSlag' && a.cbPl) {
      const pl = a.cbPl;
      if (due('43well', T0 + 0.6)) { burn(pl.P0.x, H.y, 13, T0 + 0.6, { life: 3.4, hot: 2 }); Fx.kind('cbGobs', { x: pl.P0.x, y: H.y - 6, fy: H.y, n: 6, sp: 70, seed: 3, t0: T0 + 0.64, life: 1.5 }); }
      if (due('43kick', pl.kick)) { Fx.kind('cbSlagTail', { pl, t0: pl.kick, life: pl.end - pl.kick }); blast({ x: pl.P0.x, y: H.y, R: 26, a0: -165, a1: -15, n: 9, t0: pl.kick, seed: 3, hot: 0.9 }); Fx.kind('cbGobs', { x: pl.P0.x, y: H.y - 8, fy: H.y, n: 8, dir: -dir, seed: 8, t0: pl.kick, life: 1.5 }); }
      pl.hits.forEach((h, i) => { const b = a.blows[i]; if (!b || !live(i)) return; if (due('43sh' + i, h.t)) { blast({ x: h.x, y: h.y, R: 29 - i * 3, a0: -210, a1: 30, n: 11, t0: h.t, seed: 1 + i, hot: 1.2 }); Fx.kind('cbGobs', { x: h.x, y: h.y, fy: (b.tgt || tg).y, n: 9, dir, seed: 30 + i, t0: h.t, life: 1.5 }); } });
      pl.dents.forEach((d, i) => { if (due('43sd' + i, d.t)) { burn(d.x, d.y, 12 * d.size, d.t, { life: 3, hot: 1.5 }); blast({ x: d.x, y: d.y, R: 15 * d.size, sq: 0.75, n: 7, t0: d.t, seed: 2, hot: 0.8, life: 0.6 }); } });
    }
    if (id === 'cbBrand') {
      const b = a.blows[0], L = b ? b.L : T0 + 2.4, ok = b && b.grade && !cb2Blocked(b);
      if (due('43drip', T0 + 1.05)) Fx.kind('cbHornDrip', { a, tEnd: L, t0: T0 + 1.05, life: L - T0 - 0.5 });
      if (b && live(0) && due('43hook', L)) { const c = A1FX.hit(V, a, b, dir, 14, 4); if (c) { blast({ x: c.x, y: c.y, R: 34, a0: -200, a1: 20, n: 12, t0: L, seed: 3, hot: 1.3 }); Fx.kind('cbGobs', { x: c.x, y: c.y, fy: c.fy, n: 10, dir: -dir, seed: 44, t0: L, life: 1.5 }); burn(c.fx, c.fy, 13, L + 0.05); } }
      if (ok && due('43down', L + CB2_LAND)) { const x = V.strikeAt(a).x + 54; blast({ x, y: tg.y, R: 34, sq: 0.6, n: 13, t0: L + CB2_LAND, seed: 2, hot: 0.8 }); Fx.kind('cbMelt', { x, y: tg.y + 1, t0: L + CB2_LAND, life: 2 }); }
    }
    if (id === 'cbWhistle') a.blows.forEach((b, i) => {
      if (!live(i)) return; const T = b.L - a.move.cbSteam.lead;
      if (due('43st' + i, T)) { const K = cb2At(V, a, T), v = K.pts.vents[1] || K.pts.vents[0]; Fx.kind('cbSteamRoll', { x0: K.x + v.x, y0: K.y + v.y, x1: tg.x + 4, y1: tg.y - 17, reach: a.move.cbSteam.lead, sd: i + 1, t0: T, life: i === 2 ? 1 : 0.75 }); }
      if (i === 2 && due('43sb', b.L + 0.3)) Fx.kind('a2Bank', { x: tg.x + 4, y: tg.y + 1, w: 30, r: 7, T: A2FX.STEAM, dir, t0: b.L + 0.3, life: 1.4, seed: 4 });
    });
    if (id === 'cbBlowout') a.blows.forEach((b, i) => {
      if (!live(i)) return; const T = b.L - a.move.cbRing.lead, g = b.tgt || tg;
      if (due('43slam' + i, T)) { Fx.kind('cbMelt', { x: H.x - 4, y: H.y + 1, s: 1.2 + i * 0.25, t0: T, life: 1.6 }); for (const z of [-1, 1]) blast({ x: H.x + z * 24, y: H.y, R: 18 + i * 3, a0: z < 0 ? -175 : -75, a1: z < 0 ? -105 : -5, n: 5, t0: T, seed: 2 + z, hot: 0.7, life: 0.65 }); Fx.kind('cbGobs', { x: H.x, y: H.y - 26, fy: H.y + 2, n: 8, sp: 200, seed: 61 + i, t0: T, life: 1.5 }); }
      if (due('43bh' + i, b.L)) { const c = A1FX.hit(V, a, b, dir, 12, 0); if (c) { blast({ x: c.x, y: c.y + 4, R: 28 + i * 2, n: 11, a0: -205, a1: 25, t0: b.L, seed: 1 + i, hot: 1.3 }); burn(c.fx, c.fy, 16, b.L + 0.05); } }
    });
  };
  // cracks split out of a blow, with the melt showing in them
  FX_KINDS.cbMelt = (q, e, u, dt) => A1FX.cracks(q, { x: e.x, y: e.y, n: 8, r: 30 * (e.s || 1), a0: 20, grow: 0.12, hot: 0.9, seed: 5 }, u, dt, [H5[1], H5[2], H5[4]]);
  FX_FLOOR.add('cbMelt');
}
