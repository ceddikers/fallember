'use strict';
// THE MINE CRAWLER: THE ORE TAIL, how it looks (plan 30; the rule is js/foes/crawler2-moves.js). Loaded after js/foes/crawler.js.
//  - while the ore is on, its tail end is the stone club it always was (crawler.js draws it);
//  - its stagger breaks: the club splits. A crack and a flash of stone at the tail end, a cloud of rock dust off it, and
//    the ore falls away in chunks: each a lump of rock lit from above, tumbling, striking the floor with a clack and a
//    puff of grit, bouncing once and lying there a while. The hit says ORE KNOCKED OFF;
//  - after it, the tail is drawn bare: the plates, two chips of ore left stuck in them (crawler.js, p.ore 0).

// the ore shows (p.ore) until the moment it was knocked off, so the break and the chunks come on the same frame
{
  const st0 = ART.crawler.state;
  ART.crawler.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a);
    const u = v.u;
    p.ore = u.ore !== false || (u.oreGoneT != null && t < u.oreGoneT) ? 1 : 0;
  };
}

// where a plate of its body is on the stage now (crawler.js builds it facing left; scr as in mcHeadPts)
function otPlateAt(v, j) {
  const J = mcJoints(v.p || MC_POSES.idle), c = J.segs[Math.min(MC_SEG - 1, j)].c;
  return { x: v.x - c.x, y: v.y - c.h + c.d * MC.tilt };
}

// A chunk of ore knocked off the tail: a lump of rock thrown out, tumbling, that lands on the floor, bounces once and
// lies there, fading out at the end. Lit from above (its top pale, its underside dark, one glint), outlined dark.
// e: x y (where it leaves the tail), vx vy (px/s, + down), r (its size), floorY, seed, life.
const OT_G = 620, OT_ROCK = ['#1a1612', '#342b22', '#6e5e48', '#b09c7c', '#d4c4a0', '#f4e8b4'];
function otChunkPath(e) {
  const dy = e.floorY - e.y, t1 = (e.vy + Math.sqrt(e.vy * e.vy + 2 * OT_G * Math.max(0, dy))) / OT_G;
  const vy1 = e.vy + OT_G * t1, by = -vy1 * 0.32, bx = e.vx * 0.45, t2 = 2 * Math.abs(by) / OT_G;
  return { t1, t2, x1: e.x + e.vx * t1, bx, by, xr: e.x + e.vx * t1 + bx * t2 + bx * 0.06 };
}
FX_KINDS.otChunk = (q, e, u, dt) => {
  const P = e.path || (e.path = otChunkPath(e));
  let x, y, spin;
  if (dt < P.t1) { x = e.x + e.vx * dt; y = e.y + e.vy * dt + 0.5 * OT_G * dt * dt; spin = dt * e.spin; }
  else if (dt < P.t1 + P.t2) { const s = dt - P.t1; x = P.x1 + P.bx * s; y = e.floorY + P.by * s + 0.5 * OT_G * s * s; spin = P.t1 * e.spin + s * e.spin * 0.4; }
  else { const s = Math.min(0.12, dt - P.t1 - P.t2); x = P.x1 + P.bx * P.t2 + P.bx * s * (1 - s / 0.24); y = e.floorY; spin = P.t1 * e.spin + P.t2 * e.spin * 0.4; }
  y = Math.min(y, e.floorY);
  const fade = clamp((dt - (e.life - 0.7)) / 0.7, 0, 1), r = e.r, cx = Math.round(x), cy = Math.round(y - r * 0.7);
  // the lump: an uneven round, turned by spin; shaded by height (lit from above) and side
  for (let yy = -r - 1; yy <= r + 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
    const ang = Math.atan2(yy, xx) - spin, rr = r * (0.78 + 0.32 * hash2(Math.floor((ang + 7) * 1.4) % 9, 1, e.seed));
    const d = Math.hypot(xx, yy * 1.15);
    if (d > rr + 0.6) continue;
    if (fade > 0 && bayer(cx + xx, cy + yy) < fade) continue;
    const edge = d > rr - 0.7, lit = -yy / (r + 1) * 0.8 - xx / (r + 1) * 0.3 + (hash2(xx + 9, yy + 9, e.seed) - 0.5) * 0.3;
    fxPx(q, cx + xx, cy + yy, edge ? OT_ROCK[0] : lit > 0.45 ? OT_ROCK[4] : lit > 0.05 ? OT_ROCK[3] : lit > -0.4 ? OT_ROCK[2] : OT_ROCK[1]);
  }
  if (fade < 0.5 && r >= 2) fxPx(q, cx - 1, cy - r + 1, OT_ROCK[5]);
};
// stone dust hanging round the tail where the ore split off: one low cloud, thinning and drifting down
FX_KINDS.otDust = (q, e, u, dt) => {
  const k = clamp(dt / 0.25, 0, 1), C = ['#8a755c', '#64543f', '#463a2e'];
  for (let i = 0; i < 26; i++) {
    const h = j => hash2(i, j, e.seed), a = h(1) * TAU, R = (4 + h(2) * 16) * easeOut(k);
    const x = Math.round(e.x + Math.cos(a) * R * 1.3), y = Math.round(e.y + Math.sin(a) * R * 0.6 + dt * 10 * h(3));
    if (u > 0.35 && h(4) < (u - 0.35) * 1.6) continue;
    const s = h(5) < 0.4 ? 2 : 1;
    q.fillStyle = C[Math.min(2, Math.floor(h(6) * 3 + u * 1.5))];
    q.fillRect(x, y, s, s);
  }
};

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'otCrack' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t, tip = otPlateAt(v, MC_SEG - 1), mid = otPlateAt(v, MC_SEG - 3), fy = v.y + 1;
        // the crack: a flash of stone, chips thrown, a cloud of rock dust, the stage jolting
        Fx.star({ x: Math.round(mid.x), y: Math.round(mid.y), t0: T, life: 0.14, size: 6 });
        Fx.sparks({ x: tip.x, y: tip.y, dx: 0.6, dy: -0.8, n: 12, speed: 120, t0: T, life: 0.45, tones: ['#f4e8b4', '#b09c7c', '#64543f'] });
        Fx.kind('otDust', { x: mid.x, y: mid.y, t0: T, life: 1.1, seed: 7 + (e.unit.id || 0) });
        this.lights.push({ x: mid.x, y: mid.y, r: 40, col: [230, 200, 140], a: 0.35, t0: T, life: 0.2 });
        this.shake = { t0: T, amp: 3, dir: 0, down: true, len: 0.24 };
        Sfx.play('mcCrack', 0); Sfx.play('otSplit', 0.04);
        // the chunks: thrown off the club, mostly up and back (away from the party), the biggest falling nearest
        const N = 8;
        for (let i = 0; i < N; i++) {
          const h = j => hash2(i, j, 31 + (e.unit.id || 0)), from = otPlateAt(v, MC_SEG - 1 - (i % 4));
          const o = { x: from.x + (h(1) - 0.5) * 6, y: from.y - 2, vx: (h(2) - 0.3) * 120, vy: -60 - h(3) * 120, r: i < 2 ? 5 : i < 4 ? 4 : 3, spin: (h(4) - 0.5) * 16, floorY: fy + Math.round((h(5) - 0.5) * 6), t0: T, life: 4.5, seed: 50 + i * 13 };
          Fx.kind('otChunk', o);
          const P = otChunkPath(o), land = T + P.t1, lx = o.x + o.vx * P.t1;
          Fx.dust({ x: lx, y: o.floorY, dir: o.vx >= 0 ? 1 : -1, n: o.r > 2 ? 3 : 1, t0: land });
          if (i < 4) Sfx.play('otClatter', land - T, o.r);
        }
        this.num(e.unit, null, 0, 'ORE KNOCKED OFF', 'slow', T + 0.1);
      }
    }
    return r;
  };
}

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the club splitting: a deep crack through stone, and rock breaking away
  otSplit(S, t) {
    S.thump(t, { f0: 150, f1: 50, dur: 0.22, gain: 0.3 });
    S.burst(t, { dur: 0.18, f: 1600, f1: 300, type: 'lowpass', gain: 0.18 });
    S.debris(t + 0.03, 6, 0.22, 900, 2600, 0.04);
  },
  // a lump of ore striking the floor (k: how big)
  otClatter(S, t, k = 3) {
    S.burst(t, { dur: 0.03, f: 1400 + (4 - k) * 400, q: 2.5, gain: 0.1 + k * 0.02 });
    S.thump(t, { f0: 200 - k * 20, f1: 80, dur: 0.06, gain: 0.08 + k * 0.03 });
    S.debris(t + 0.01, 2, 0.06, 1500, 3200, 0.025);
  },
});
