'use strict';
// The hero's skills and his ultimate, drawn the Gravecaller way (v0.5.0). The user asked to "use vfx
// ideas from gravecaller", so these are its effects (fx/fx.js) in his ember colours:
//   - flare: two crossed needles of light, the long one along the cut;
//   - tongues: flames standing on the floor, licking up and shrinking away;
//   - shards: bits thrown up that trail and fall back;
//   - crack: seams that run out across the floor, white-hot, then ember, then dark;
//   - pierce: rings thrown out along a thrust, one after another;
//   - pillar: a column of fire up from the floor;
//   - sigil: a ring of marks turning on the floor where a blow will fall;
// and, for the ultimate, the stage going dark round a banner with its name, cuts that hang in the air
// until the last blow sets them all off (scar), a line that splits the screen top to bottom (split),
// a white flash, and embers drifting up through the dark the whole time.
// Like Fx, every effect is a function of its age and hashed noise (no Math.random), so they never
// touch a fight and the same moment always looks the same.

// his colours, outline to white
const EMB = ['#2a0810', '#7a1620', '#d8402c', '#ff9a3a', '#ffe6a0', '#ffffff'];
// loose flames (Gravecaller's FLAME.ember): outline, body, edge, hot edge, tip
const FLAME_EMBER = ['#1a0405', '#4a0e08', '#a42a0c', '#ff8a2e', '#ffe08a'];

// Each kind draws itself: (q, e, u: 0..1 through its life, dt: its age in seconds, t: the clock)
const FX_KINDS = {
  // two crossed needles of light (Gravecaller's flare): r is the long one's half-length, ang its angle
  flare(q, e, u) {
    const S = e.r * (0.6 + 0.6 * easeOut(Math.min(1, u * 2.5))), w = 2.6 * (1 - u), a0 = (e.ang || 0) * Math.PI / 180;
    for (const [m, col] of [[1.9, EMB[2]], [1.2, EMB[4]], [0.6, EMB[5]]]) for (const [a, f] of [[a0, 1], [a0 + Math.PI / 2, 0.45]]) {
      const l = S * f * (0.8 + m * 0.1), h = Math.max(0.5, w * m);
      skNeedle(q, e.x, e.y, a, l, h, col);
    }
  },
  // Fire on the floor round (x, y): n sources across w (ry deep) that flare up and die down, each a little
  // after the last (spread); h: how tall the flames lick. One body of fire (skBlaze), not separate flames.
  tongues(q, e, u, dt, t) {
    if (e.follow) { e.x = e.follow.x; e.y = e.follow.y + 1; }
    const H = Math.round((e.h || 18) * (e.c01 && FIRE_C01 ? 3.6 : 2.2)), W = Math.round(e.w * 2 + 24 + (e.c01 && FIRE_C01 ? H * 1.2 : 0)), x0 = Math.round(e.x - W / 2), y1 = Math.round(e.y + (e.ry || 4) + 3);
    const src = [];
    for (let i = 0; i < e.n; i++) {
      const late = hash2(i, e.seed, 3) * (e.spread || 0.15) * e.life, L = (e.life - late) * (0.6 + 0.4 * hash2(i, e.seed, 5)), a = dt - late;
      if (a <= 0 || a >= L) continue;
      const k = a / L, I = Math.min(1, a / 0.06) * (1 - k * k);
      src.push([e.x + (hash2(i, e.seed, 1) - 0.5) * 2 * e.w, e.y + (hash2(i, e.seed, 2) - 0.5) * 2 * (e.ry || 4), (3 + (e.h || 18) * 0.16) * (0.7 + 0.5 * hash2(i, e.seed, 4)), I]);
    }
    if (!src.length) return;
    const k = clamp(dt / e.life, 0, 1), c01 = e.c01 && FIRE_C01;
    // (sheet C01, row 4) as it dies down it leaves a smoulder: dark red wisps, embers rising, a glow on the floor
    if (c01 && !e.afterSet && k > 0.6) { e.afterSet = 1; Fx.kind('fireAfter', { x: e.x, y: e.y, w: e.w, ry: e.ry, n: e.n, h: e.h, dir: e.dir, seed: (e.seed || 1) + 3, t0: t, life: 1.5 }); }
    skBlaze(q, x0, y1 - H - 8, W, H + 8, (x, y) => {
      let h = 0;
      for (const [sx, sy, r, I] of src) { const d = Math.hypot((x - sx) / r, (y - sy) / (r * 0.45)); if (d < 1) h = Math.max(h, I * (1 - d * d) * 1.25); }
      return h;
    }, { len: (e.h || 18) * 1.45 * (1 - 0.4 * k) * (c01 ? 1.75 : 1), seed: e.seed, t, c01, wisp: c01 ? 0.75 : 1, wind: c01 && e.dir ? -e.dir * 0.12 : 0 });
  },
  // (v0.89.1, sheet C01 row 4) what a fire of his leaves: low dark-red flames curling up and thinning, embers
  // rising and going out, and a glow along the floor cooling in steps
  fireAfter(q, e, u, dt, t) {
    const fade = 1 - u, hh = e.h || 18, ry = e.ry || 4, H = Math.round(hh * 3.4), W = Math.round(e.w * 2 + 28 + H), x0 = Math.round(e.x - W / 2), y1 = Math.round(e.y + ry + 3);
    skBlaze(q, x0, y1 - H - 8, W, H + 8, (x, y) => {
      let h = 0;
      for (let i = 0; i < e.n; i++) {
        const sx = e.x + (hash2(i, e.seed, 1) - 0.5) * 2 * e.w, sy = e.y + (hash2(i, e.seed, 2) - 0.5) * 2 * ry, r = (2 + hh * 0.1) * (0.6 + 0.5 * hash2(i, e.seed, 4)) * (1 - 0.5 * u);
        const d = Math.hypot((x - sx) / r, (y - sy) / (r * 0.45));
        if (d < 1) h = Math.max(h, (1 - d * d) * 0.62 * Math.pow(fade, 1.4));
      }
      return h;
    }, { len: hh * 2.4 * (1 - 0.3 * u), seed: e.seed + 5, t, wisp: 1, pal: EMBER_RGBA, c01: 1, wind: e.dir ? -e.dir * 0.15 : 0 });
    for (let i = 0; i < 12; i++) {
      const st = hash2(i, e.seed, 8) * 0.35, a = dt - st, k = a / (e.life - st);
      if (a < 0 || k >= 1 || hash2(i, e.seed, 9) < u * 0.7) continue;
      const x = Math.round(e.x + (hash2(i, e.seed, 3) - 0.5) * 2 * e.w + Math.sin(a * 5 + i) * 3), y = Math.round(e.y - 6 - a * (26 + 30 * hash2(i, e.seed, 6)));
      fxPx(q, x, y, k < 0.35 ? '#ffd27a' : k < 0.7 ? '#ff7a1a' : '#a01c14');
    }
    for (let x = -e.w - 6; x <= e.w + 6; x++) {
      const d = Math.abs(x) / (e.w + 6);
      if (bayer(Math.round(e.x + x), Math.round(e.y)) > (1 - d) * fade) continue;
      fxPx(q, Math.round(e.x + x), Math.round(e.y + 1), d < 0.4 && u < 0.4 ? '#ff8a2e' : '#9a2018');
    }
  },
  // A burning wall along a slash (v0.5.6). The user: "its back to those weird pips of ember where i want a
  // coherent flame, think yamamoto from bleach" (whose sword leaves a solid wall of fire in the shape of
  // the cut, flames licking up off it). The crescent stays (Fx.slash). Behind it the cut itself catches:
  // as the blade's leading end passes each point of the crescent (x, y, r, a0 .. a1, dir, ry), a band of
  // fire as thick as the cut lights there, and flames lick up off the whole band as one body (skBlaze),
  // blown a little back the way the blade came. As it dies the flames shorten and the band thins away.
  // A trail of the sword (v0.5.8, the user: "make it more a trail of the sword"): the fire is drawn along
  // the cut as the blade goes (s 0 where the swing starts, 1 where the sword ends), and is shaped like
  // the streak it leaves: thin, faint and quick to burn out where the swing began, thick, white-hot and
  // tallest at the sword, so as it dies the trail shrinks back along the cut toward the blade.
  // h: how tall the flames lick (art pixels); w: the band's thickness; sweep: how long the blade takes to
  // draw the whole cut (seconds).
  flameArc(q, e, u, dt, t) {
    const span = e.a1 - e.a0, R = e.r - (e.w || 8) * 0.45, T = ((e.w || 8) * 0.75 + 2) * 0.8, ry = e.ry || 0.92, life = e.life * 0.75;
    const H = Math.round(e.h || 30), pad = Math.round(H * 1.8) + T + 6, Hx = FIRE_C01 ? Math.round(H * 0.8) : 0, x0 = Math.round(e.x - e.r - T - 8 - Hx), y0 = Math.round(e.y - e.r * ry - pad * (FIRE_C01 ? 1.4 : 1)), W = Math.round(e.r * 2 + T * 2 + 16 + Hx * 2), Hh = Math.round(e.r * ry * 2 + pad * (FIRE_C01 ? 1.4 : 1) + T + 6);
    const sweep = e.sweep || 0.07, kAll = clamp(dt / life, 0, 1), tick = Math.floor(t * 12);
    if (kAll >= 1) return;
    skBlaze(q, x0, y0, W, Hh, (x, y) => {
      const dx = (x + 0.5 - e.x) * e.dir, dy = -(y + 0.5 - e.y) / ry, rad = Math.hypot(dx, dy), off = Math.abs(rad - R);
      if (off > T) return 0;
      let rel = Math.atan2(dy, dx) * 180 / Math.PI - e.a0;
      if (span < 0) { while (rel > 0) rel -= 360; while (rel <= -360) rel += 360; } else { while (rel < 0) rel += 360; while (rel >= 360) rel -= 360; }
      const s = rel / span;
      if (s < 0 || s > 1) return 0;
      // lit as the blade passes; the tail (where the swing began) burns out first, the head at the sword last
      const born = s * sweep, a = dt - born, L = life * (0.3 + 0.7 * Math.pow(s, 0.8));
      if (a <= 0 || a >= L) return 0;
      const head = 0.2 + 0.8 * Math.pow(s, 0.9), I = Math.min(1, a / 0.03) * Math.pow(1 - a / L, 0.7);
      const band = 1 - off / (T * head * (1 - 0.5 * a / L));
      // hotter toward the sword: more heat there rises into taller flames
      if (band <= 0) return 0;
      const v = Math.min(1, band * 1.2) * I * (0.45 + 0.75 * s) * (0.9 + 0.2 * hash2(x >> 1, y >> 1, tick));
      // (sheet C01 row 2) a white-hot rim along the outside of the crescent, red feathering in behind it
      return FIRE_C01 ? v + 0.65 * Math.exp(-Math.pow(((rad - R) / T - 0.3) / 0.4, 2)) * I * (0.4 + 0.6 * s) : v;
    }, { len: H * (1 - 0.55 * kAll) * (FIRE_C01 ? 1.25 : 1), wind: -e.dir * (FIRE_C01 ? 0.22 : 0.5), seed: e.seed, t, c01: FIRE_C01 });
  },
  // Fire in the exact shape the blade sweeps (v0.15.0, the user: "actual flame curved with the sword and
  // not a weird line", with three pictures of a sword trailing fire). What those pictures do:
  //   - the whole area the blade sweeps burns, as one sheet, from near the hilt to past the tip;
  //   - it is white-hot right behind the blade and cools through gold, orange and red the further behind
  //     the blade it falls (by when the blade passed, not by where);
  //   - it is streaked along the swing, and its outer edge is ragged flame licking off the tip, blown back;
  //   - the old end chars and breaks up as it dies.
  // pts: the blade at each step of the swing, [near-hilt x, y, past-the-tip x, y], from the wind-up to the
  // follow-through; k: the step the blow lands on (0..1); t1, t2: how long the blade takes to reach the
  // landing and then the follow-through (seconds from t0).
  flamePath(q, e, u, dt, t) {
    const P = e.pts, N = P.length - 1, life = e.life, tick = Math.floor(t * 15), K = e.k || 0.7, T1 = e.t1 || 0.045, T2 = e.t2 || 0.11;
    if (N < 1 || dt > T1 + T2 + life) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of P) { x0 = Math.min(x0, p[0], p[2]); x1 = Math.max(x1, p[0], p[2]); y0 = Math.min(y0, p[1], p[3]); y1 = Math.max(y1, p[1], p[3]); }
    const H = Math.round(e.h || 10), pad = H * (FIRE_C01 ? 3.2 : 2) + 10;
    x0 = Math.floor(x0 - pad); x1 = Math.ceil(x1 + pad); y0 = Math.floor(y0 - pad - H); y1 = Math.ceil(y1 + pad * 0.5);
    const tri = (x, y, ax, ay, bx, by, cx, cy) => {
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(d) < 1e-6) return null;
      const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d, l3 = 1 - l1 - l2;
      return l1 >= -0.03 && l2 >= -0.03 && l3 >= -0.03 ? [l1, l2, l3] : null;
    };
    // where (x, y) is in the sweep: [s along it 0..1, v across it, 0 at the hilt end .. 1 past the tip]
    const where = (x, y) => {
      for (let i = 0; i < N; i++) {
        const A = P[i], B = P[i + 1];
        let w = tri(x, y, A[0], A[1], A[2], A[3], B[2], B[3]);
        if (w) return [(i + w[2]) / N, w[1] + w[2]];
        w = tri(x, y, A[0], A[1], B[2], B[3], B[0], B[1]);
        if (w) return [(i + w[1] + w[2]) / N, w[1]];
      }
      return null;
    };
    // when the blade passed step s (the wind-up to the landing takes T1, the follow-through T2)
    const born = s => s < K ? (e.accelerate ? Math.sqrt(s / K) : s / K) * T1 : T1 + (s - K) / (1 - K) * T2;
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
      const r = where(x, y);
      if (!r) return 0;
      const [s, v] = r, a = dt - born(s);
      if (a <= 0) return 0;
      // the start of the swing burns out first, the end at the sword last
      const L = life * (0.35 + 0.65 * s), k = a / L;
      if (k >= 1) return 0;
      // the ragged rim: flames lick out past the tip, longer toward the sword, changing as they burn
      const band = Math.floor(s * 22), lick = 0.72 + 0.28 * hash2(band, tick >> 1, e.seed) * (0.4 + 0.6 * s);
      if (v > lick || v < 0.04) return 0;
      // streaks along the swing: bands across the blade, each a little hotter or cooler
      const streak = 0.78 + 0.32 * hash2(Math.floor(v * 14), band >> 2, e.seed + 3);
      // white-hot just behind the blade, cooling as it falls behind; fading in at the hilt and the rim
      const fresh = Math.exp(-a / 0.05), edge = Math.min(1, (v - 0.04) / 0.12) * Math.min(1, (lick - v) / 0.08 + 0.3);
      let h = (0.55 * Math.pow(1 - k, 0.9) + 0.5 * fresh) * streak * edge;
      // the old end chars: holes open in it as it dies
      // (sheet C01 row 2) the crescent: a cream-white band along the leading edge that holds as it cools
      if (FIRE_C01) h += 0.6 * Math.exp(-Math.pow((v - 0.66) / 0.15, 2)) * Math.pow(1 - k, 0.6) * edge;
      if (k > 0.5 && hash2(x >> 1, y >> 1, e.seed + (tick >> 2)) < (k - 0.5) * 1.6) h *= 0.25;
      return Math.min(1.05, h);
    }, { len: H * (1 - 0.5 * clamp(dt / (T1 + T2 + life), 0, 1)) * (FIRE_C01 ? 1.25 : 1), wind: -e.dir * (FIRE_C01 ? 0.35 : 0.7), wisp: 0.7, seed: e.seed, t, c01: FIRE_C01, pal: e.pal });
  },
  // bits thrown up from (x, y) that trail and fall back
  shards(q, e, u, dt) {
    const go = s => (1 - Math.exp(-4 * s)) / 4;
    for (let i = 0; i < e.n; i++) {
      if (hash2(i, e.seed, 9) < (u - 0.5) * 1.6) continue;
      const a = (e.ang || -90) * Math.PI / 180 + (hash2(i, e.seed, 1) - 0.5) * 2 * (e.spread || 1.2);
      const v = (e.speed || 220) * (0.35 + 0.65 * hash2(i, e.seed, 2));
      const at = s => [Math.round(e.x + Math.cos(a) * v * go(s)), Math.round(e.y + Math.sin(a) * v * go(s) + 260 * s * s)];
      const [x, y] = at(dt), [bx, by] = at(Math.max(0, dt - 0.035)), cols = e.cols || EMB;
      if (e.floorY !== undefined && y > e.floorY) continue;          // (gone once it falls to the floor)
      const col = u < 0.3 ? cols[5] || cols[cols.length - 1] : u < 0.6 ? cols[4] : cols[3];
      skLine(q, bx, by, x, y, cols[1]);
      fxPx(q, x, y, col); if (u < 0.5 && i % 3 === 0) { fxPx(q, x + 1, y, col); fxPx(q, x, y + 1, cols[2]); }
    }
  },
  // seams that run out over the floor from (x, y), flattened by the floor's tilt
  crack(q, e, u, dt) {
    const grow = easeOut(Math.min(1, dt / 0.16));
    for (let i = 0; i < e.n; i++) {
      const a = (i + hash2(i, e.seed, 1) * 0.7) / e.n * TAU, L = e.r * (0.5 + 0.5 * hash2(i, e.seed, 2)) * grow;
      skBranch(q, e, e.x, e.y, a, L, i, dt, u, 0);
    }
  },
  // (plan 59, the kit's lesson of separate clocks) a wave of fire the thrust drives on past the target, on its own
  // clock: it leaves the blade's point at x0 (height y, the floor at fy) and rolls out dist art pixels, fast at
  // first and easing into its end (front = 1 - (1 - p)^1.55), while he holds the thrust. It is one heat field
  // (skBlaze), so it stays one body of fire: a thin hot jet from the point, a mass that thickens toward the front,
  // a few rolling knots in the mass that turn as it travels, and flames along the floor under it. Every part
  // dies on its own time: the jet first, then the knots from the back forward, the floor flames last.
  rollWave(q, e, u, dt, t) {
    const dir = e.dir, D = e.dist, TR = e.travel || 0.3, H = e.h || 22, life = e.life, tick = Math.floor(t * 15);
    if (dt < 0 || dt > life) return;
    const p = clamp(dt / TR, 0, 1), front = D * (1 - Math.pow(1 - p, 1.55)), y = e.y, fy = e.fy;
    // the knots: spaced unevenly along the path, each its own size, turn and end
    const K = [];
    for (let i = 0; i < 5; i++) {
      const s = 0.42 + 0.58 * Math.pow((i + 0.35 * hash2(i, e.seed, 1)) / 4.35, 0.8);
      K.push({ s, r: H * (0.5 + 0.38 * s) * (0.8 + 0.4 * hash2(i, e.seed, 2)), ph: hash2(i, e.seed, 3) * TAU, spin: 9 + 5 * hash2(i, e.seed, 4), end: life * (0.5 + 0.38 * s + 0.08 * hash2(i, e.seed, 5)) });
    }
    const jetEnd = life * 0.42, floorEnd = life * 0.8;
    const lo = Math.min(e.x0, e.x0 + dir * (D + H)), hi = Math.max(e.x0, e.x0 + dir * (D + H));
    const x0 = Math.floor(lo - 6), x1 = Math.ceil(hi + 6), y0 = Math.floor(Math.min(y, fy) - H * 2.6), y1 = Math.ceil(fy + 4);
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, yy) => {
      const along = (x - e.x0) * dir;
      if (along < -2 || along > front + H * 0.6) return 0;
      let v = 0;
      // the jet: from the point to the front, thin and white-hot, the band widening as it goes
      if (dt < jetEnd) {
        const k = dt / jetEnd, half = 1.5 + 4 * clamp(along / Math.max(1, D), 0, 1), off = Math.abs(yy - y);
        if (along <= front && off < half) v = Math.max(v, (1 - off / half) * (1.05 - 0.75 * k));
      }
      // the knots, carried along behind the front: each a turning ring of heat with a hot middle
      for (const n of K) {
        if (dt > n.end) continue;
        const cx = Math.min(front, D * n.s) - n.r * 0.3 * (1 - p), cy = fy - n.r * 0.85, dx = along - cx, dy = yy - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > n.r || cx < 0) continue;
        const age = dt / n.end, a = Math.atan2(dy, dx * dir) + n.ph + n.spin * dt, arms = 0.82 + 0.18 * Math.cos(a * 2 - d * 0.22);
        const k = Math.pow(1 - d / n.r, 0.6) * arms * (1 - Math.pow(age, 2.2)) * Math.min(1, dt / 0.05);
        if (k > 0) v = Math.max(v, k * (0.85 + 0.3 * (1 - age)) * (0.5 + 0.5 * clamp(0.5 + dy / n.r, 0, 1)));          // (cooler at the top, so it breaks into tongues there)
      }
      // the floor: a low sheet along the ground behind the front, hottest just behind it
      if (dt < floorEnd && Math.abs(yy - fy) < 3 && along <= front && hash2(x >> 3, e.seed, 7) > 0.3) {
        const k = dt / floorEnd, near = 1 - clamp((front - along) / Math.max(1, D), 0, 1);
        v = Math.max(v, (0.35 + 0.5 * near) * (1 - k) * (0.8 + 0.4 * hash2(x >> 2, tick >> 1, e.seed)));
      }
      return Math.min(1.05, v);
    }, { len: H * (1.5 - 0.6 * u), wind: -dir * 0.3, wisp: 1, seed: e.seed, t, c01: FIRE_C01 });
  },
  // rings thrown out one after another along a thrust from x0 to x1 at height y
  pierce(q, e, u, dt) {
    for (let i = 0; i < 3; i++) {
      const t = dt - i * 0.03, m = clamp(t / (e.life - 0.08), 0, 1), x = lerp(e.x0, e.x1, 0.35 + i * 0.25), R = (8 + i * 4) * (0.4 + easeOut(m));
      if (t < 0 || m >= 1) continue;
      for (let j = 0; j < 48; j++) {
        if (hash2(j >> 1, i, e.seed) < m * 1.1 - 0.2) continue;
        const a = j / 48 * TAU, px = Math.round(x + Math.cos(a) * R * 0.32), py = Math.round(e.y + Math.sin(a) * R);
        const col = m < 0.3 ? EMB[5] : m < 0.65 ? EMB[4] : EMB[3];
        fxPx(q, px, py, col); if (m < 0.5) fxPx(q, px + Math.sign(e.x1 - e.x0), py, EMB[2]);
      }
    }
  },
  // a column of fire up from the floor at x: up fast, ragged at the edges, thinning out as it goes
  pillar(q, e, u, dt) {
    const up = easeOut(Math.min(1, dt / 0.09)), H = Math.round(e.h * up), tick = Math.floor(dt * 24);
    const W = e.w * (u < 0.3 ? 1 : 1 - (u - 0.3) / 0.7 * 0.8);
    for (let j = 0; j < H; j++) {
      const k = j / Math.max(1, e.h), y = Math.round(e.y - j), wob = (hash2(j >> 2, tick, e.seed) - 0.5) * 2;
      const hw = Math.max(0.5, W * (1 - k * 0.55) + wob), x0 = Math.round(e.x - hw), x1 = Math.round(e.x + hw);
      if (u > 0.55 && hash2(j, tick, e.seed + 5) < (u - 0.55) * 2) continue;
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const d = Math.abs(x - e.x) / Math.max(1, hw);
        const c = x < x0 || x > x1 ? EMB[1] : d < 0.35 ? (u < 0.25 ? EMB[5] : EMB[4]) : d < 0.75 ? EMB[3] : EMB[2];
        if ((x < x0 || x > x1) && hash2(x, j, tick) < 0.5) continue;
        fxPx(q, x, y, c);
      }
    }
    // sparks peeling off the top
    for (let i = 0; i < 10; i++) {
      const ph = (dt * 1.8 + hash2(i, e.seed, 7)) % 1, x = Math.round(e.x + (hash2(i, e.seed, 8) - 0.5) * e.w * 4 * ph), y = Math.round(e.y - H * (0.4 + 0.6 * hash2(i, e.seed, 9)) - ph * 18);
      if (u < 0.9) fxPx(q, x, y, ph < 0.5 ? EMB[4] : EMB[3]);
    }
  },
  // a ring of marks turning on the floor round (x, y), filling in until the blow falls (life)
  sigil(q, e, u, dt, t) {
    const R = e.r, ry = 0.34, rot = dt * 1.6, pulse = Math.floor(t * 12) % 2, fill = smooth(u / 0.9);
    const n = Math.ceil(R * 7);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      if (hash2(Math.floor(a * 6), e.seed, 2) > 0.3 + fill) continue;
      fxPx(q, Math.round(e.x + Math.cos(a) * R), Math.round(e.y + Math.sin(a) * R * ry), u > 0.85 && pulse ? EMB[5] : EMB[3]);
      if (i % 2 === 0) fxPx(q, Math.round(e.x + Math.cos(a) * (R - 5)), Math.round(e.y + Math.sin(a) * (R - 5) * ry), EMB[2]);
    }
    // eight marks, turning
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + rot;
      for (let s = 0; s < 4; s++) {
        const r = R - 4 + s * 2.5;
        fxPx(q, Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * ry), s === 3 ? EMB[5] : EMB[4]);
      }
    }
    // the middle fills toward the moment
    for (let y = -Math.ceil(R * ry); y <= Math.ceil(R * ry); y++) for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x / R, y / (R * ry));
      if (d > 0.7) continue;
      if (bayer(e.x + x, e.y + y) < fill * 0.45 * (1 - d)) fxPx(q, Math.round(e.x + x), Math.round(e.y + y), fill > 0.8 ? EMB[3] : EMB[2]);
    }
  },
  // a cut left hanging in the air through the target: a thin line that flickers until the last blow
  // sets it off (det), when it flares white, thickens and is gone
  scar(q, e, u, dt, t) {
    const a = e.ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), boom = e.det !== undefined && t >= e.det;
    const k = boom ? (t - e.det) / 0.14 : 0;
    if (boom && k >= 1) return;
    const n = Math.round(e.len * (dt < 0.06 ? dt / 0.06 : 1) * (boom ? 1 + k * 0.6 : 1)), flick = Math.floor(t * 20) % 3 === 0;
    for (let i = -n; i <= n; i++) {
      const x = Math.round(e.x + c * i * e.dir), y = Math.round(e.y - s * i);
      if (boom) {
        const col = k < 0.5 ? EMB[5] : EMB[4];
        fxPx(q, x, y, col); fxPx(q, x, y - 1, col); fxPx(q, x, y + 1, k < 0.5 ? EMB[4] : EMB[3]);
      } else {
        if (Math.abs(i) > n - 3 && hash2(i, e.seed, 4) < 0.5) continue;
        fxPx(q, x, y + 1, EMB[1]);
        fxPx(q, x, y, dt < 0.1 ? EMB[5] : flick && Math.abs(i) < n * 0.5 ? EMB[4] : EMB[3]);
      }
    }
  },
  // the line that splits the screen top to bottom at x, a little slanted, then breaks apart
  split(q, e, u, dt) {
    const grow = easeOut(Math.min(1, dt / 0.05)), top = -LPAD, bot = AH + LPAD, slope = Math.tan((e.ang || 8) * Math.PI / 180);
    const w = dt < 0.04 ? 0 : Math.round(3 * (1 - u)), mid = (e.y || AH / 2);
    for (let y = top; y <= bot; y++) {
      if (Math.abs(y - mid) > (bot - top) / 2 * grow) continue;
      if (u > 0.45 && hash2(y >> 2, e.seed, 3) < (u - 0.45) * 2.2) continue;
      const x = Math.round(e.x + (y - mid) * slope);
      for (let d = -w - 2; d <= w + 2; d++) {
        const ad = Math.abs(d), c = ad <= w ? (u < 0.4 ? EMB[5] : EMB[4]) : ad === w + 1 ? EMB[3] : EMB[2];
        if (ad > w + 1 && hash2(y, d, e.seed) < 0.5) continue;
        fxPx(q, x + d, y, c);
      }
    }
  },
  // embers drifting up through an area (x .. x + w along the floor at y), for as long as it lasts
  embers(q, e, u, dt) {
    const fade = Math.min(1, (e.life - dt) / 0.6);
    for (let i = 0; i < e.n; i++) {
      const sp = 0.25 + 0.4 * hash2(i, e.seed, 1), ph = (dt * sp + hash2(i, e.seed, 2)) % 1;
      if (hash2(i, e.seed, 6) > fade) continue;
      const x = Math.round(e.x + hash2(i, e.seed, 3) * e.w + Math.sin(dt * 2 + i) * 4), y = Math.round(e.y - ph * (e.h || 160) + hash2(i, e.seed, 4) * 10);
      const c = ph < 0.2 ? EMB[4] : ph < 0.7 ? EMB[3] : EMB[2];
      fxPx(q, x, y, c);
      if (hash2(i, e.seed, 5) < 0.2 && ph < 0.5) fxPx(q, x, y - 1, EMB[2]);
    }
  },
};
// drawn before the fighters (fx.js drawFloor): marks on the floor, and the fire blown off a slash, which
// flows behind the bodies the way the fire does in the user's reference picture
const FX_FLOOR = new Set(['crack', 'sigil', 'flameArc']);
Fx.kind = function (type, o) { return this.add(Object.assign({ type, floor: FX_FLOOR.has(type) }, o)); };

// Fire as one coherent body (v0.5.6): a heat field, the classic way solid pixel fire is drawn. src(x, y)
// gives the heat a source puts at each pixel of the box (x0, y0, W, H) (0 cold .. 1 white-hot). The heat
// then rises a row at a time from the bottom: each pixel takes the heat below it (a step to one side or
// the other, flickering 12 times a second, leaning with the wind), cooled a little; cooling faster or
// slower column by column, it rises into licking tongues that narrow to points. What is drawn is the
// heat in bands: white, gold, orange, red, and a dark red rim round the outside.
// o: len (how far flames lick above their source, art pixels), wind (lean per row, -1 .. 1), seed, t.
// The heat is worked out on a grid of 2x2 art-pixel cells (the flicker and the cooling already change in
// steps of 2 and 4 pixels, so nothing is lost) and blended back up to every art pixel when drawn, so the
// edges stay one pixel fine. A full-size field cost about 4 ms for each burning cut; this is a quarter.
// heat, colour, opacity: the two outer bands are see-through, so the tips of the wisps fade, not stop
const BLAZE = [[0.9, '#fff4cc', 1], [0.72, '#ffc050', 1], [0.52, '#ff8a2e', 1], [0.34, '#e0481c', 0.95], [0.2, '#9a2018', 0.78], [0.11, '#4a0c10', 0.5]];
function skBlaze(q, x0, y0, W, H, src, o) {
  const w = (W + 1) >> 1, h = (H + 1) >> 1, tick = Math.floor(o.t * 12), len = Math.max(2, o.len), wind = o.wind || 0, seed = o.seed || 1;
  // The sword and the fire on the field share this scratch canvas. Every
  // active heat cell is overwritten from the bottom up before it is read.
  const S = skBlaze.scratch || (skBlaze.scratch = { cv: document.createElement('canvas'), w: 0, h: 0 });
  if (S.w < W || S.h < H) {
    S.cv.width = S.w = Math.max(S.w, W); S.cv.height = S.h = Math.max(S.h, H);
    S.cx = S.cv.getContext('2d');
    S.img = S.cx.createImageData(S.w, S.h); S.px = new Uint32Array(S.img.data.buffer);
    const cols = (S.w + 1) >> 1;
    S.field = new Float32Array(cols * ((S.h + 1) >> 1));
    S.c2 = new Float32Array(cols); S.sC = new Float32Array(cols); S.cC = new Float32Array(cols);
  }
  const F = w < 3 ? new Float32Array(w * h) : S.field;
  // each column cools at its own rate, changing slowly, so the flames are of different heights: a broad
  // rate per 8 art columns (c2) and a finer one per 4 that slides with the wind as it rises (cA). Both
  // are worked out once per frame here rather than per cell.
  // Wispy (v0.5.7, the user: "more wispy"): the flames are thin tendrils that curl and break away rather
  // than broad tongues. Three things make that:
  //  - the cooling changes every 4 art pixels across, with strong contrast: most columns die quickly,
  //    a few cool slowly and stream up as long thin wisps;
  //  - the heat blurs little from side to side as it rises, so the wisps stay thin;
  //  - each wisp sways from side to side as it rises, the sway travelling up it (a curl), and cold
  //    pinches ride up through the fire, so wisps break off and float away before they burn out.
  // o.wisp (0 .. 1, default 1) sets how strongly.
  const wisp = o.wisp == null ? 1 : o.wisp;
  // o.minCool (default 0, no limit): the least any column cools, so streamers taper off instead of running to the
  // box's top. A calm fire with little wind needs it (the camp, v0.24.1): nothing bends its streamers away.
  const minCool = o.minCool || 0;
  const inv = 2 / len, c2 = S.c2, sh = Math.round(Math.abs(wind) * H) + 2, kMin = (x0 - sh) >> 2, count = ((x0 + W + sh) >> 2) - kMin + 2;
  if (!S.cA || S.cA.length < count) S.cA = new Float32Array(count);
  const cA = S.cA;
  for (let i = 0; i < w; i++) c2[i] = 0.2 + hash2((x0 + 2 * i) >> 3, tick >> 2, seed + 11) * 0.45;
  // the columns: about one in three is a streamer that cools slowly and runs on long and thin; the rest
  // die fast into a lower body. Each column changes at its own moment (about 4 times a second, staggered),
  // so the streamers never all jump at once.
  for (let k = 0; k < count; k++) {
    const kk = k + kMin, tb = Math.floor(o.t * 4 + hash2(kk, 5, seed)), r = hash2(kk, tb, seed + 7);
    cA[k] = (1 - wisp) * 0.9 * r + wisp * (r < 0.3 ? r * 0.8 - 0.12 : 1.1 + r * 1.2);
  }
  const lean = wind * (0.8 + 0.6 * wisp), fs = Math.imul(seed + tick, 0x27d4eb2d), side = 1 - 0.6 * wisp, mid = 2 + 2 * wisp, kn = 1 / (side * 2 + mid);
  // the sway, sin(row phase + column phase), split so no sine is taken per cell
  const curl = 1.5 * wisp, ph = o.t * 6 + seed, sC = S.sC, cC = S.cC;
  for (let i = 0; i < w; i++) { sC[i] = Math.sin(i * 0.13) * curl; cC[i] = Math.cos(i * 0.13) * curl; }
  for (let j = h - 1; j >= 0; j--) {
    const hk = o.c01 ? 1 + 0.7 * (1 - j / h) : 1, top = j === h - 1, ay = y0 + 2 * j, wy = Math.round(wind * (H - 2 * j)), ny = Math.imul((ay + tick * 3) >> 1, 0x165667b1), pj = j * 0.3 + ph, sj = Math.sin(pj), cj = Math.cos(pj);
    for (let i = 0; i < w; i++) {
      const ax = x0 + 2 * i;
      let v = src(ax + 1, ay + 1);
      if (!top) {
        // the heat from below, a step to one side or the other: it flickers, sways, and leans with the wind
        let n = Math.imul(Math.imul(ax >> 1, 0x9e3779b1) ^ ny ^ fs, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
        const r = (n >>> 0) / 4294967296, sway = (sj * cC[i] + cj * sC[i]) * hk;
        const sx = clamp(i + Math.round((r - 0.5) * 1.5 + lean + sway), 1, w - 2), b = (j + 1) * w + sx;
        const below = (F[b - 1] * side + F[b] * mid + F[b + 1] * side) * kn;
        if (below > 0) v = Math.max(v, below - inv * Math.max(minCool, c2[i] + cA[((ax + wy) >> 2) - kMin]));
      }
      F[j * w + i] = v;
    }
  }
  // cold gaps rising through the fire, cut only from what is drawn (the heat above still carries on), so a
  // wisp above a gap breaks off and floats free. Faint heat (the tendrils) is cut through; the hot body is
  // only dimmed, so the base of the fire stays whole.
  if (wisp) {
    const gs = Math.imul(seed, 0x2c1b3c6d);
    for (let j = 0; j < h; j++) {
      const gy = Math.imul(((j + tick * 2) >> 1) * 0x27d4eb2d ^ gs, 1);
      for (let i = 0; i < w; i++) {
        const k = j * w + i, f = F[k];
        if (f <= 0 || f > 0.8) continue;
        let g = Math.imul(Math.imul((i + (j >> 2)) >> 1, 0x9e3779b1) ^ gy, 0x85ebca6b); g ^= g >>> 15;
        if ((g & 7) === 0) F[k] = f * (1 - 0.55 * wisp * (1 - f / 0.8));
      }
    }
  }
  // drawn as one image: each art pixel blends the four cells round it and takes the colour band its
  // heat falls in; the pixels go into a scratch canvas and down in a single call
  const PAL = o.pal || (o.c01 ? BLAZE_C01_RGBA : BLAZE_RGBA);          // (v0.52.1: o.pal, fire in other colours: blazePal)
  const px = S.px, lo = PAL[PAL.length - 1][0];
  for (let y = 0; y < H; y++) {
    const row = y * S.w;
    px.fill(0, row, row + W);
    const fy = Math.max(0, (y - 0.5) * 0.5), j0 = Math.min(h - 1, fy | 0), j1 = Math.min(h - 1, j0 + 1), ty = fy - j0;
    for (let x = 0; x < W; x++) {
      const fx = Math.max(0, (x - 0.5) * 0.5), i0 = Math.min(w - 1, fx | 0), i1 = Math.min(w - 1, i0 + 1), tx = fx - i0;
      const a = F[j0 * w + i0], b = F[j0 * w + i1], c = F[j1 * w + i0], d = F[j1 * w + i1];
      if (a < lo && b < lo && c < lo && d < lo) continue;
      const v = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
      if (v < lo) continue;
      for (let i = 0; i < PAL.length; i++) if (v >= PAL[i][0]) { px[row + x] = PAL[i][1]; break; }
    }
  }
  S.cx.putImageData(S.img, 0, 0, 0, 0, W, H);
  q.drawImage(S.cv, 0, 0, W, H, x0, y0, W, H);
}
// the BLAZE colours as packed pixels (little-endian: alpha, blue, green, red from the top byte down)
function blazePal(B) { return B.map(([lim, col, op]) => { const n = parseInt(col.slice(1), 16); return [lim, ((Math.round(op * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0]; }); }
const BLAZE_RGBA = blazePal(BLAZE);
// (v0.89.1, plan 42 B3) The hero's fire after the user's sheet C01: a creamier core, deeper crimson rim, and tips that
// hook over as they rise (o.c01 in skBlaze). ?fire=old in the address shows his fire as it was, to compare.
const FIRE_C01 = !(typeof location !== 'undefined' && /[?&]fire=old\b/.test(location.search));
const BLAZE_C01_RGBA = blazePal([[0.9, '#fffbe8', 1], [0.76, '#ffe27a', 1], [0.6, '#ffb52e', 1], [0.44, '#ff7a1a', 1], [0.3, '#e8401a', 0.95], [0.18, '#b01c14', 0.82], [0.1, '#5a0a0c', 0.5]]);
const EMBER_RGBA = blazePal([[0.5, '#e0501c', 0.9], [0.32, '#9a2018', 0.75], [0.18, '#4a0c10', 0.5]]);
// a needle of light: a long thin diamond along angle a through (x, y)
function skNeedle(q, x, y, a, l, h, col) {
  const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(l) + 1;
  q.fillStyle = col;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const along = i * c + j * s, across = -i * s + j * c;
    if (Math.abs(along) / l + Math.abs(across) / h <= 1) q.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
  }
}
function skLine(q, x0, y0, x1, y1, col) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) fxPx(q, Math.round(lerp(x0, x1, n ? i / n : 0)), Math.round(lerp(y0, y1, n ? i / n : 0)), col);
}
// one seam of a crack, with a fork or two; the heat runs out along it and cools behind
function skBranch(q, e, x, y, a, L, i, dt, u, depth) {
  let px = x, py = y, d = 0;
  for (let sg = 0; d < L; sg++) {
    a += (hash2(i * 13 + sg, e.seed + depth * 7, 3) - 0.5) * 0.6;
    const len = Math.min(5, L - d), nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len * 0.4;
    const n = Math.max(1, Math.round(Math.max(Math.abs(nx - px), Math.abs(ny - py))));
    for (let k = 0; k < n; k++) {
      const xx = Math.round(lerp(px, nx, k / n)), yy = Math.round(lerp(py, ny, k / n)), age = dt - (d + k / n * len) / 260;
      if (age < 0) continue;
      // (v0.8.6: the seams cool in steps and are gone in about a second; they used to turn black, with a
      // black line under them, and lie there like a scribble into the next turn)
      if (u > 0.5 && bayer(xx, yy) < (u - 0.5) / 0.5) continue;
      const C = e.cols || EMB;          // (e.cols: a crack in other colours, like the mage's storm)
      const c = age < 0.07 ? C[5] : age < 0.2 ? C[4] : age < 0.38 ? C[3] : age < 0.58 ? C[2] : age < 0.8 ? C[1] : e.cols ? C[0] : '#3c2228';
      if (age < 0.38) fxPx(q, xx, yy + 1, C[1]);
      fxPx(q, xx, yy, c);
    }
    if (depth === 0 && (sg === 1 || sg === 3) && hash2(i, sg, e.seed + 9) < 0.45) skBranch(q, e, nx, ny, a + (hash2(i, sg, e.seed) < 0.5 ? -0.7 : 0.7), (L - d) * 0.5, i * 7 + sg, dt, u, 1);
    px = nx; py = ny; d += len;
  }
}

// ---------------------------------------------------------------- when they go off

// ---------------------------------------------------------------- key prompts (v0.15.3)
// The keys of a spell or an ultimate, drawn in the UI by the one pressing them (the user: "buttons near him,
// i don't want the row", and "i want each abilities qte to feel unique"). P: the blows that take a key, in
// order. A move's qte = { groups, style, lead } says how they come:
//   groups  which keys come up together ([[0, 1], [2]]: the first two at once, then the third); by default
//           one at a time. A group comes up once the group before it is done (pressed or missed) and a
//           moment after (QTE_STEP), its keys popping in one after another (POP for its style); it clears
//           just before the next group comes. The key due next has a frame closing on it.
//   style   how a group looks: 'row' (side by side), 'ripple' (welling up, staggered up and down), 'flick'
//           (both at once), 'burst' (side by side, fast), 'arc' (round the caster), 'stamp' (one big key).
//   lead    how long before its key's moment a group can come up (0.55 s).
// Every key waiting has its own frame, closing at the same rate from lead before its moment, so its size
// always says how long is left (v0.15.5-6). (v0.15.7) No key waits beside the ones being pressed: once a
// set is done the next comes up about a second later, alone (the user: "the next one should appear a
// second or so later so the player can prepare ... instead of like queuing up next to it"). The moves
// are timed for it: a set's first key is due at least QTE_REST + lead after the last key of the set before.
// at: the point over the caster's head, in UI pixels.. pips: how many
// keys are left, as pips under the keys.
const QTE_STEP = 0.1, QTE_REST = 1.0, QTE_POP = { row: 0.08, ripple: 0.12, flick: 0, burst: 0.06, arc: 0.07, stamp: 0 };
// (plan 17) QTE_POS[style](j, n, o, B, a, S): more styles from outside (js/plus/*.js), where key j of a group of n stands
// (UI pixels; o.at is the point over the caster's head, B the group's blows). A style's pop time goes in QTE_POP.
const QTE_POS = {};
const ULT_SIGIL = 0.4;          // (v0.56.1) how long before Last Ember's fifth cut the sigil opens under the enemy (with his leap)
const qteDone = q => (q.pressT !== null ? q.pressT : q.grade && q.at !== null ? q.at : null);   // (pressed, or missed)
const qteWord = g => (g === 'clean' ? 'CLEAN' : g === 'good' ? 'GOOD' : g === 'wrong' ? 'WRONG' : 'MISS');
// (2026-12-15, the user: the party's plates "get in the way of qtes sometimes") where the keys stood on screen this frame,
// so the plates can fade out from over them (ui2-fight.js drawParty)
const QTE_SEEN = [];
function qteDraw(t, a, P, o0) {
  // (2026-12-13) o0.hop: the mage's keys, in one level, wider row, with one ball of light hopping along them (cueHop)
  const RS = o0.hop, Q = a.move.qte || {}, style = RS && Q.style !== 'stamp' ? 'row' : Q.style || 'row', groups = Q.groups || P.map((_, i) => [i]), lead = Q.lead || 0.6;
  const S = style === 'stamp' ? 24 : 19, POP = QTE_POP[style] === undefined ? 0.08 : QTE_POP[style];
  const cur = a.done ? null : P.find(q => qteDone(q) === null);
  let prevDone = a.t0, word = null, right = -1e9;
  for (let gi = 0; gi < groups.length; gi++) {
    const B = groups[gi].map(i => P[i]).filter(Boolean), n = B.length;
    if (!n) continue;
    if (prevDone === null) break;                                        // (the set before is still up)
    // (v0.56.4) o.atFor(B): a group's own anchor (an ultimate's cut keys wait where he will strike, not on him as he runs)
    const o = o0.atFor ? Object.assign({}, o0, { at: o0.atFor(B) || o0.at }) : o0;
    // (2026-12-13) b.read: this row's keys come up when they always did, and what goes along them sets out that much later
    const rd = B[0].read || 0, show = Math.max(gi ? prevDone + QTE_STEP : a.t0, B[0].L - rd - lead - POP * (n - 1)), deck = false, ox = 0;
    if (t < show) break;
    const ld = Math.min(lead, B[0].L - show);           // (2026-12-13: a first key due sooner than that: what comes to it sets out from the same height, and falls faster)
    const ds = B.map(qteDone), gDone = ds.every(d => d !== null) ? Math.max(...ds) : null, last = gi === groups.length - 1;
    // (a set done stays up a moment to show how it went, rising and flickering out, well before the next)
    // (o0.hop: gone before the next set's first key comes up, never under it)
    const nx = RS && gDone !== null && groups[gi + 1] && P[groups[gi + 1][0]];
    const hideAt = gDone === null ? Infinity : Math.min(gDone + 0.3, nx ? Math.max(gDone + QTE_STEP, nx.L - (nx.read || 0) - lead - POP * (groups[gi + 1].length - 1)) : Infinity);
    if (gDone === null && a.done) break;
    prevDone = gDone;
    // where each key of the group stands
    const pos = j => QTE_POS[style] ? QTE_POS[style](j, n, o, B, a, S) : style === 'arc' ? (() => { const an = Math.PI * (1.08 + 0.84 * (n > 1 ? j / (n - 1) : 0.5)); return { x: o.at.x + ox + Math.cos(an) * 34, y: o.at.y + 20 + Math.sin(an) * 26 }; })()
      : style === 'ripple' ? { x: o.at.x + ox + (j - (n - 1) / 2) * (S + 3), y: o.at.y + (j % 2 ? 5 : -3) }
      : { x: o.at.x + ox + (j - (n - 1) / 2) * (S + (RS ? 11 : 5)), y: o.at.y };
    const keysOver = [];                                                 // (the keys, drawn over all the frames)
    if (n > 1 && gDone === null && typeof cueBox === 'function') { const Y = B.map((_, j) => pos(j)); cueBox(Math.min(...Y.map(p => p.x)) - S / 2 - 3, Math.max(...Y.map(p => p.x)) + S / 2 + 3, Math.min(...Y.map(p => p.y)) - S / 2 - (RS ? 14 : 3), Math.max(...Y.map(p => p.y)) + S / 2 + 3); }          // (2026-12-23: numbers and names keep off them)
    B.forEach((b, j) => {
      const appear = show + j * POP, p = pos(j), judged = b.pressT != null ? b.pressT : b.at, graded = b.grade && judged != null, ok = b.grade === 'clean' || b.grade === 'good';
      if (t >= appear) right = Math.max(right, p.x + (deck ? 8 : 0));
      if (graded && t - judged < CUE_WORD && (!word || judged > word.at)) word = { b, at: judged, y: p.y, x: RS ? pos(n - 1).x : null, lx: RS && n > 1 && a.move.ult && a.actor.side === 'hero' ? pos(0).x - S / 2 : null };          // (2026-12-23: lx, on the left of the row in an ultimate: the numbers go up on the right of it) (2026-12-13: said as the key is pressed; an early one used to wait for its moment)
      if (t < appear || t >= hideAt) return;
      if (graded && gDone !== null && Math.floor((t - gDone) * 30) % 2 && t - gDone > 0.18) return;          // (goes out in a flicker)
      const x = Math.round(p.x), y = Math.round(p.y - (graded && gDone !== null ? (t - gDone) * 20 : 0)), now = b === cur;
      QTE_SEEN.push({ x, y, t });
      // it pops in: a pixel high for the first moment
      const pop = t - appear < 0.05 ? -2 : 0;
      const face = graded ? (b.grade === 'clean' ? '#ffd27a' : b.grade === 'good' ? HY.cream : '#4a4652') : b.pressT !== null || now ? '#f4ecdc' : deck ? '#7c7688' : '#a8a2b4';
      // (v0.85.1) the user: "there should be some sort of feedback when you press": the key is pushed down and
      // flashes white, a frame bursts off it in the grade's colour, and a clean press throws sparks
      const pd = b.pressT !== null && b.pressT !== undefined ? t - b.pressT : 9, col = b.grade === 'clean' ? '#ffe08c' : ok ? '#f4ecdc' : '#e0504a';
      keysOver.push(() => {
      const dip = pd < 0.05 ? 2 : pd < 0.11 ? 1 : 0, pop2 = pop + dip;
      // a wrong key, or one out of time: the square shakes side to side
      const shk = graded && !ok && pd < 0.2 ? (Math.floor(pd * 40) % 2 ? 2 : -2) * (pd < 0.1 ? 1 : 0.5) : 0, G1 = UI.g;
      G1.save(); G1.translate(Math.round(shk), 0);
      { const bd = graded ? t - judged : 9; if (bd < 0.4) cueBurst(x, y, S, bd, b.grade); }
      // (plan 40) the key is a tilted coal slab with its letter large; cream in the judge's clean window; gold, cream or
      // grey once judged, with a white cut across it
      cueKey(x, y + pop2, S, { letter: graded ? (b.key && SPELL_KEYS.includes(b.key) ? b.key : '') : b.input, grade: graded ? b.grade : null, now: RS ? !graded && t + CUE_AHEAD >= b.L : cueNow(a, b, t), next: now, pd: graded ? t - judged : pd, deck });          // (2026-12-13, hop: it lights as the shape lands on it, not before: the two used to disagree by 70-100 ms)
      G1.restore();
      });
      if (!graded && b.pressT === null) {
        // every key waiting has its own frame closing on it as its moment comes, all at the same rate, so
        // their sizes say how long each has left (v0.15.6, the user: "both keys should show the square for
        // timing but just have a different amount of time to get to the perfect position"). The key due
        // next is bright, white in the last moment; the others softer, and dimmer still on deck. Smaller
        // in a group, so it keeps off the keys beside it.
        // (v0.56.2, the user: "it should be press it when the telegraph reaches the letter, no?") the frame closes ON the
        // key at the landing: S + 1 lands on the key's own dark outline (its rows and columns exactly), drawn over it, so the frame meets the key and is gone
        // on the moment to press. It used to stop at S + 6, two pixels outside the outline, and never touched: players waited for a
        // touch that never came and pressed late. (Its starting size is the same as before.)
        // (plan 40) two ember blades close in from the sides at the frame's old rate (linear in the time left) and touch
        // the key's edges at its moment, exactly as the frame did
        if (RS) return;          // (its moment is the ball's landing, below)
        const k = clamp((b.L - t) / lead, 0, 1);
        cueBlades(x, y, S, Math.ceil((style === 'arc' ? 10 : n > 1 ? 10 : 38) * k - 1e-9), { now: cueNow(a, b, t), next: now, deck });
      }
    });
    keysOver.forEach(d => d());
    if (RS && a.actor.kind !== 'mage') { if (t < hideAt) (a.actor.kind === 'hero' ? cueEmber : cueGlide)(t, B.map(b => b.L), B.map((b, j) => pos(j)), S, ld, a, B); }          // (2026-12-13: Last Curtain, Daybreak)
    else if (RS && !a.done && t < hideAt) { const c = B.find(b => b.L > t - 0.1) || B[n - 1]; const el = c.def.el || a.move.el || a.move.echo, id = a.id in HOP_LOOK ? a.id : Object.keys(HOP_LOOK).find(k => MOVES[k] === a.move); cueHop(t, B.map(b => b.L), B.map((b, j) => pos(j)), S, ld, el, HOP_LOOK[id] || HOP_EL[el] || 'wisp', B); }
    // (2026-12-13) every press of the move clean: the whole row does one last thing together
    if (RS && last && gDone !== null && P.every(q => q.grade === 'clean')) {
      const one = n === 1, X = one ? [-24, 0, 24].map(dx => pos(0).x + dx) : B.map((b, j) => pos(j).x), y0 = pos(0).y, d = t - gDone - 0.04;
      if (a.actor.kind === 'mage') { const id = a.id in HOP_LOOK ? a.id : Object.keys(HOP_LOOK).find(k => MOVES[k] === a.move); hopEnd(X.map((x, j) => { const el = B[one ? 0 : j].def.el, L = HOP_LOOK[id] || HOP_EL[el] || 'wisp', E = el || a.move.el || a.move.echo; return { x, y: y0 - Math.round(S / 2) - 1, look: L, T: E === 'fire' ? HOP_FIRE : L === 'wisp' ? MFX.wisp : mfxTones(E) }; }), d, t); }
      else if (a.actor.kind === 'duelist') duelEnd('petals', X, y0, d);
      else if (a.actor.kind === 'hero') {}          // (his are kept plain: js/heropress.js)
      else if (d > 0 && d < SONG_END) songEnd('flare', X.map(x => ({ x, y: y0 + S / 2 + 11 })), d);
    }
    if (o.pips && t < hideAt && cur && B.includes(cur)) {
      const m = P.length, i0 = P.indexOf(cur), py = Math.round(o.at.y + S / 2 + (style === 'arc' ? 26 : 5));
      for (let j = 0; j < m; j++) uiBox(Math.round(o.at.x - m * 3 + j * 6 + 1), py, 4, 2, j < i0 ? HY.hot[2] : j === i0 ? '#ffffff' : '#4a4048');
    }
  }
  if (word && word.x === null) word.x = right;
  // how the last key was judged, out to the side, clear of the closing frame
  if (word) { const W = word.b.wordAt = word.b.wordAt || { t0: word.at }; W.grade = word.b.grade; const p = { x: Math.round(word.lx != null ? word.lx - 14 - bigText(qteWord(W.grade), W.grade === 'good' ? 1 : 2, CREAM, {}).tw : word.x + 22), y: Math.round(word.y - 5) }, q = typeof PressFeel !== 'undefined' && PressFeel.clearOf ? PressFeel.clearOf(W, p, t) : p; cueWord(qteWord(word.b.grade), q.x, q.y, word.b.grade, t - word.at); }
}

// what an ultimate has done so far. (2026-12-23: HITS counted the keys pressed: "2 HITS 0 DMG" while he was still charging, 7 for five cuts,
// 2 for five arrows. It's the blows that hurt somebody, whoever pressed for them)
function ultTally(e) {
  const n = (e.dmg || 0) + (e.splash || []).reduce((s, q) => s + (q.dmg || 0), 0); this.dmg += n; if (n > 0 && e.act.actor.side !== e.act.target.side) this.hits++;
  if (e.blow.input !== 'auto') this.said.push({ t: e.t, g: e.grade });
}
// the cutscene's colours for the later party members' ultimates (v0.26.0)
const ULT_OWN = {
  duelist: { line: '#6a3ac8', rim: '#8a50f0', deep: '#1c0a34', band: '#0a0614', name: '#f0e4ff', tag: '#b890ff', floor: '#2a1450' },
  archer: { line: '#3a8a24', rim: '#5ab038', deep: '#0e2408', band: '#060c06', name: '#f0ffd8', tag: '#9ae06a', floor: '#163a10' },
  healer: { line: '#b8801c', rim: '#e0a030', deep: '#2a1a06', band: '#0c0804', name: '#fff4c8', tag: '#ffc860', floor: '#4a3008' },
};

const HeroFx = {
  ult: null,          // the ultimate being played: { a, t0 }
  flashes: [],        // whole-screen flashes: { t0, life, col, a }

  clear() { this.ult = null; this.flashes = []; this.heatSeen = {}; },
  heatSeen: {},

  // Each frame while a hero acts (View.update): the effects timed from the move's start.
  act(V, a, t, due, dir, strike) {
    const m = a.move, hv = V.of(a.actor), floorY = a.actor.y;
    // (v0.26.0) the later party members have their own effects (js/partyfx.js): none of his fire
    const own = typeof PartyFx !== 'undefined' && PartyFx.of(a.actor);
    if (own) PartyFx.act(V, a, t, due, dir, strike);
    // any charge: flames gather at his feet and a ring closes in round him while the key is held
    a.blows.forEach((b, i) => {
      if (own || b.input !== 'hold' || a.done && i >= a.bi) return;
      const T = b.L + b.def.wind;
      if (due('h-gather' + i, T)) {
        // (where he is by now: up at the enemy for a blow, not back where he started; the user, v0.15.0)
        const at = strike || { x: hv.x, y: floorY };
        Fx.kind('tongues', { c01: 1, x: at.x, y: at.y + 1, w: 12, n: 6, h: 12, life: -b.def.wind + 0.1, t0: T, spread: 0.5, follow: hv });
        Fx.ring({ x: at.x, y: at.y, t0: T + 0.2, r0: 34, r1: 6, life: -b.def.wind - 0.2, tones: [EMB[4], EMB[3], EMB[1]] });
      }
    });
    // (v0.15.0) every cut of his burns: a sheet of fire laid along the arc the blade really sweeps, lit
    // as the blade passes, thickest and tallest where the sword is, and blown back (flameArc, the slash
    // fire the user approved). Heavier blows burn taller. The ultimate's cuts burn as they land instead.
    if (!own && !V.artOf(a.actor).caster && !m.ranged) a.blows.forEach((b, i) => {
      const d = b.def;
      if (d.ult || !d.slash || (a.done && i >= a.bi)) return;
      const hit = d.keys.find(k => k[0] === 0);
      const swing = a.actor.kind === 'hero' && hit ? hit[2] : 0.05;
      if (!due('fire' + i, b.L - swing)) return;          // (2026-12-15: not a cut the string never threw: the enemy fell first)
      const path = V.bladePath(a, d);
      if (!path) return;
      const wt = d.wt || 5;
      const k1 = d.keys.find(k => k[0] > 0);
      // (from the wind-up key to the landing, then on to the follow-through key; the swing proper begins
      // SWING before the landing)
      // Keep Ash and the leading edge readable against the bright part of the trail.
      const behind = a.actor.kind === 'hero' && ART[artOf('hero')].stroke && !a.move.ult && !a.move.pair;
      Fx.kind('flamePath', { hitBehind: behind ? a.actor : undefined, pts: path.pts, dir: path.dir, k: path.k, t1: swing, accelerate: a.actor.kind === 'hero' && hit && hit[3] === 'in', t2: k1 ? Math.max(0.06, k1[0]) : 0.08, h: (12 + wt * 1.0) * (1 + 0.05 * a.actor.heat), t0: b.L - swing, life: 0.5 + wt * 0.03, seed: 31 + i * 7, pal: a.actor.kind === 'hero' && typeof rsFire === 'function' ? rsFire() : undefined });   // (taller with his Heat, v0.16.1)
      if (a.actor.kind === 'hero' && typeof rsWorn === 'function' && rsWorn()) Fx.kind('rsLace', { accelerate: !!hit && hit[3] === 'in', pts: path.pts, k: path.k, t1: swing, t2: k1 ? Math.max(0.06, k1[0]) : 0.08, t0: b.L - swing, life: swing + 0.5, big: wt >= 8, seed: 31 + i * 7 });          // (lightning through the fire)
    });
    if (m.ult || m.pair) {          // (plan 24: a pair move plays as a cutscene too)
      if (!this.ult || this.ult.a !== a) this.ult = { a, t0: a.t0, hits: 0, dmg: 0, said: [], tally: ultTally, mage: !!V.artOf(a.actor).caster, own };
      // (a caster's ultimate shares the cutscene, bars and keys; its effects are her own: MageFx)
      if (this.ult.mage || own) return;
      const fall = a.blows.find(b => b.def.ult === 'fall');
      // the call: the blade raised and caught alight, fire up out of the floor round him, embers rising everywhere
      if (due('u-call', a.t0 + 0.14)) {
        const T = a.t0 + 0.14, b = V.bladeAt(hv);
        Sfx.play('ignite', T - t);
        Fx.kind('tongues', { c01: 1, x: a.actor.x, y: floorY + 1, w: 16, n: 9, h: 16, life: 1.0, t0: T, spread: 0.4 });
        Fx.kind('flare', { x: b.x, y: b.y - 14, r: 18, ang: 90, life: 0.26, t0: T + 0.02 });
        Fx.kind('embers', { x: -LPAD, y: floorY + 10, w: AW + LPAD * 2, h: 200, n: 70, life: (fall ? fall.L - T : 2) + 1.4, t0: T });
        V.lights.push({ follow: hv, r: 60, col: [255, 120, 60], a: 0.25, t0: T, life: this.fullAt(a) - T, grow: true });
      }
      // the charge peaks: fire up out of the floor round him, a ring thrown out, the blade flares
      // (v0.56.1) as the raise after the second charge key reaches full charge (the user: "the timing for last ember felt
      // weird/off"). It was fixed at 1.06 s, the old second key's time plus its raise; v0.56.0 moved the keys to 0.95 and
      // 1.30 s, which left this burst, its shake and its flare going off between them, just before the second key.
      if (due('u-full', this.fullAt(a))) {
        const T = this.fullAt(a), b = V.bladeAt(hv), H = this.heat(a);
        Sfx.play('flare', T - t);
        Fx.kind('pillar', { x: a.actor.x, y: floorY, h: 40 + 70 * H, w: H > 0.5 ? 6 : 3, life: 0.3 + 0.2 * H, t0: T });
        Fx.kind('flare', { x: b.x, y: b.y - 14, r: 12 + 18 * H, ang: 90, life: 0.3, t0: T });
        Fx.ring({ x: a.actor.x, y: floorY, t0: T, r0: 6, r1: 22 + 28 * H, life: 0.5, tones: H > 0.5 ? [EMB[5], EMB[3], EMB[1]] : [EMB[3], EMB[2], EMB[1]] });
        if (H < 0.5) Fx.sparks({ x: b.x, y: b.y - 10, dx: 0, dy: -1, n: 5, speed: 40, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
        V.lights.push({ follow: hv, r: 40 + 40 * H, col: [255, 200, 140], a: 0.2 + 0.3 * H, t0: T, life: 0.25 });
        V.shake = { t0: T, amp: 1 + H };
      }
      // (v0.56.1: its own lead, the leap's 0.4 s; the fifth cut's wind now times only its sound, a long swell)
      if (fall && due('u-sigil', fall.L - ULT_SIGIL)) Fx.kind('sigil', { x: a.target.x, y: a.target.y + 1, r: 26, life: ULT_SIGIL + 0.05, t0: fall.L - ULT_SIGIL });
    }
  },

  // (v0.56.1) When his ultimate reaches full charge: as the raise that goes with its last charge key ends (its pose key after
  // the landing). Worked out from the move's data, so moving the charge keys moves the burst with them.
  fullAt(a) {
    const ch = a.blows.filter(q => q.def.beat && q.def.ult === 'charge'), last = ch[ch.length - 1];
    if (!last) return a.t0 + 1.06;
    const after = last.def.keys.filter(k => k[0] > 0).map(k => k[0]);
    return last.L + (after.length ? Math.max(...after) + 0.01 : 0.26);
  },
  // (v0.56.3) When the name banner and the cut-in leave: at 1.06 s as they always did, unless a charge key is still to
  // come then; then just after the last charge key lands. They were timed for Last Ember's old keys (0.56 and 0.80 s);
  // with its keys at 0.95 and 1.30 they swept off the screen just as the second key's square closed (the user: "not sure
  // about the timing on the second press"). A big thing moving away right before a press pulls the eye off the key.
  exitAt(a) {
    const ch = a.blows.filter(q => q.def.beat && q.def.ult === 'charge'), last = ch[ch.length - 1];
    return Math.max(a.t0 + 1.06, last ? last.L + 0.12 : 0);
  },
  // (v0.56.4) When an ultimate's camera starts across from the one using it to the fight, from the start of the move: no
  // earlier than its charge keys are done (exitAt), and with the 0.3 s pan finished 0.35 s before the next key to press.
  panAt(a) {
    const base = this.ult && this.ult.mage ? 1.25 : (a.move.dashAt ? a.move.dashAt + (a.dashMore || 0) : 1.3) - 0.05, after = this.exitAt(a) - a.t0;
    // the keys' moments: no key from 0.12 s before the pan (its late window) to 0.35 s after it ends
    const keys = a.blows.filter(b => b.input !== 'auto').map(b => b.L - a.t0), ok = s => !keys.some(k => k >= s - 0.12 && k <= s + 0.65);
    const want = Math.max(base, after);
    if (ok(want)) return want;
    for (let s = want; s >= after; s -= 0.01) if (ok(s)) return s;          // a little sooner (Last Ember: before his first cut)
    for (let s = want; s < want + 4; s += 0.01) if (ok(s)) return s;          // or later (Falling Star: after her first release)
    return want;
  },
  // The charge, drawn with the effects (View.drawFx): embers drawn in onto the blade from all round
  // him, faster as it builds, and the blade heating along its length.
  drawCharge(q, t, V) {
    const U = this.ult;
    if (!U || U.a.done || U.own) return;
    const k = (t - U.t0 - 0.14) / (this.fullAt(U.a) - U.t0 - 0.14);          // (v0.56.1: filling until full charge, after the second key)
    if (k < 0 || k > 1.05) return;
    const v = V.of(U.a.actor);
    if (!v.p || !v.art.edge || (V.bladeOff && V.bladeOff(U.a.actor, t))) return;          // (v0.70.8) no sword in his hands to charge
    const [e0, e1] = v.art.edge(v.p), H = this.heat(U.a), K = clamp(k, 0, 1) * (0.35 + 0.65 * H);
    for (let i = 0, N = Math.round(14 + 26 * H); i < N; i++) {
      const ph = (t * (1.2 + K * 2) + hash2(i, 3, 9)) % 1, r = (1 - ph) * (30 + hash2(i, 4, 9) * 26), a0 = hash2(i, 6, 9) * TAU + ph * 3;
      const s = hash2(i, 7, 9), px = v.x + lerp(e0.x, e1.x, s), py = v.y + v.lift + lerp(e0.y, e1.y, s), big = K > 0.5 && ph < 0.6 && i % 3 === 0;
      q.fillStyle = ph > 0.75 ? EMB[5] : ph > 0.4 ? EMB[4] : EMB[3];
      q.fillRect(Math.round(px + Math.cos(a0) * r), Math.round(py + Math.sin(a0) * r * 0.7), big ? 2 : 1, big ? 2 : 1);
    }
    const n = Math.round(K * 12);
    for (let i = 0; i < n; i++) {
      const s = 0.12 + i / 12 * 0.86;
      q.fillStyle = i > n - 3 ? EMB[5] : EMB[4];
      q.fillRect(Math.round(v.x + lerp(e0.x, e1.x, s)), Math.round(v.y + v.lift + lerp(e0.y, e1.y, s)), 1, 1);
    }
  },

  // (v0.16.1) His Heat, on the blade: fire along it as one body (skBlaze), from the hilt outward, more of
  // the blade alight and the flames taller the more Heat he has. A point gained flares on the blade; a blow
  // that knocks Heat off puts out a puff of grey; a move that spends it all throws the fire down round him.
  // The Heat to show (v0.16.4: never spent, so simply his Heat).
  heatOf(V, u) { return u.heat; },
  drawHeat(q, t, V) {
    for (const u of V.F.units) {
      if (!u.heatMax) continue;
      const n = this.heatOf(V, u), v = V.of(u), s = this.heatSeen[u.id] || (this.heatSeen[u.id] = { n, shown: n, t: t, spent: null });
      if (n !== s.n && v) { this.heatChange(V, u, v, n - s.n, t); s.n = n; }
      s.shown += (n - s.shown) * clamp((t - s.t) * 8, 0, 1); s.t = t;
      const k = Math.max(s.shown / u.heatMax, u.kind === 'hero' && typeof rsWorn === 'function' && rsWorn() ? 0.3 : 0);          // (the rival's sword always has some of his fire on it: js/rivalsword.js)
      if (u.down || k < 0.04 || !v || !v.p || !v.art.edge || (V.bladeOff && V.bladeOff(u, t))) continue;          // (v0.70.8) no fire where his sword isn't
      const [e0, e1] = v.art.edge(v.p), ox = v.x, oy = v.y + v.lift;
      const ax = ox + e0.x, ay = oy + e0.y, bx = ox + e1.x, by = oy + e1.y, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const len = 3 + 10 * k, reach = 0.3 + 0.7 * k, r = 1.6 + 1.2 * k;
      const x0 = Math.floor(Math.min(ax, bx) - 8), x1 = Math.ceil(Math.max(ax, bx) + 8), y0 = Math.floor(Math.min(ay, by) - len * 2 - 6), y1 = Math.ceil(Math.max(ay, by) + 4);
      skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
        const p = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
        if (p < 0.12 || p > reach) return 0;
        const ex = x - (ax + dx * p), ey = y - (ay + dy * p);
        if (ex <= -r || ex >= r || ey <= -r || ey >= r) return 0;
        const d = Math.hypot(ex, ey);
        return d < r ? (1 - d / r) * (0.6 + 0.5 * k) * (FIRE_C01 ? 1.12 : 1) * Math.min(1, (reach - p) * 8) : 0;
      }, { len: FIRE_C01 ? len * 1.4 : len, seed: 40 + u.id, t, wisp: 0.8, c01: FIRE_C01, wind: FIRE_C01 ? -V.dirOf(u) * 0.3 : 0, pal: u.kind === 'hero' && typeof rsFire === 'function' ? rsFire() : undefined });
    }
  },
  heatChange(V, u, v, n, t) {
    const b = V.bladeAt(v);
    if (n > 0) Fx.kind('flare', { x: b.x, y: b.y - 6, r: 8 + u.heat, ang: 90, life: 0.14, t0: t });
    else Fx.sparks({ x: b.x, y: b.y - 6, dx: 0, dy: -1, n: 4, speed: 40, t0: t, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
  },

  // (v0.15.4) How hot Last Ember burns, from its two charge keys: 1 both clean (a key not judged yet
  // counts as clean, so the charge looks full until a key is missed), 0.6 a good key, 0 missed. Everything
  // after the charge burns by it: with both keys missed the cuts still catch fire, but thin and short.
  heat(a) {
    const ch = a.blows.filter(q => q.def.beat && q.def.ult === 'charge');
    if (!ch.length) return 1;
    return ch.reduce((n, q) => n + (!q.grade || q.grade === 'clean' ? 1 : q.grade === 'good' ? 0.6 : 0), 0) / ch.length;
  },

  // (v0.15.3) A charge key of his ultimate is answered: in time, the blade flares and fire lifts round his
  // feet, bigger for a clean key; missed, a dull grey puff. It counts in the tally like a cut.
  chargeKey(V, e) {
    const a = e.act, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, U = this.ult;
    const hv = V.of(a.actor), d = e.blow.def;
    if (U && U.a === a) U.said.push({ t: T, g });
    // (v0.70.8) a pair move: the partner's keys answer on the partner (m.pair.land draws them), so nothing here but
    // the sound; and with his sword out of his hands, nothing on him either
    // (v0.71.1) a pair move with beatLand: every key of either of them answers through m.pair.land (none of his fire)
    if (a.move.pair && a.move.pair.beatLand && typeof PairFx !== 'undefined') { Sfx.play(hit ? (g === 'clean' ? 'hitClean' : 'hitGood') : 'hitMiss'); PairFx.land(V, e); return; }
    if (a.move.pair && (d.pairRune != null || d.pairFinal || (V.bladeOff && V.bladeOff(a.actor, T)))) { Sfx.play(hit ? (g === 'clean' ? 'hitClean' : 'hitGood') : 'hitMiss'); return; }
    const at = { x: hv.x, y: hv.y };          // (v0.70.8) where he is drawn (a pair scene moves him), not where he stands in the fight
    if (typeof PartyFx !== 'undefined' && PartyFx.of(a.actor)) { PartyFx.beat(V, e); return; }
    const b = V.bladeAt(hv);
    if (hit) {
      Sfx.play(g === 'clean' ? 'hitClean' : 'hitGood');
      Fx.kind('flare', { x: b.x, y: b.y - 10, r: g === 'clean' ? 22 : 15, ang: 90, life: 0.22, t0: T });
      Fx.kind('tongues', { c01: 1, x: at.x, y: at.y + 1, w: 12, n: g === 'clean' ? 7 : 4, h: g === 'clean' ? 16 : 10, life: 0.45, t0: T, spread: 0.3, follow: hv });
      Fx.ring({ x: at.x, y: at.y, t0: T, r0: 4, r1: g === 'clean' ? 36 : 24, life: 0.3, tones: [EMB[5], EMB[4], EMB[2]] });
      V.lights.push({ follow: hv, r: g === 'clean' ? 60 : 40, col: [255, 170, 100], a: g === 'clean' ? 0.4 : 0.25, t0: T, life: 0.2 });
    } else {
      Sfx.play('hitMiss');
      Fx.sparks({ x: b.x, y: b.y - 8, dx: 0, dy: -1, n: 3, speed: 50, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
    }
  },

  // A hero's blow has landed (View.heroLands, after its own effects).
  land(V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', dir = V.dirOf(a.actor), c = V.contactAt(a), T = e.t;
    const fy = a.target.y;
    if (typeof PartyFx !== 'undefined' && PartyFx.of(a.actor)) {
      // (theirs: js/partyfx.js; an ultimate's blows still count in the cutscene's tally)
      const U = this.ult;
      if ((a.move.ult || a.move.pair) && U && U.a === a) U.tally(e);
      PartyFx.land(V, e);
      return;
    }
    if (a.id === 'risingEmber') {
      if (e.blow.i === 0 && hit) {
        Fx.kind('pillar', { x: a.target.x - dir * 4, y: fy, h: 62, w: 3, life: 0.36, t0: T });
        Fx.kind('flare', { x: c.x, y: c.y - 6, r: 14, ang: 70, life: 0.2, t0: T });
      }
      if (d.burst) {
        Fx.kind('crack', { x: a.target.x - dir * 20, y: fy, r: hit ? 48 : 22, n: hit ? 6 : 4, life: 1.1, t0: T });
        if (hit) {
          Fx.kind('tongues', { c01: 1, x: a.target.x - dir * 20, y: fy + 1, w: 14, n: 7, h: 18, life: 0.8, t0: T, spread: 0.3 });
          Fx.kind('shards', { x: a.target.x - dir * 20, y: fy - 2, n: 14, life: 0.6, t0: T });
          Sfx.play('crack');
        }
      }
    }
    if (a.id === 'heartfire' && d.pierce) {
      // (v0.16.2) along his blade as it thrusts, not at a fixed height on the enemy (the user: "the ability
      // isnt lined up with where he attacks"): the line runs from the blade's root out past its point and on
      // through them, the flare at the point. The Heat it took burns in the thrust: the line runs further,
      // the flare is bigger, and fire streams along the path the blade drove through.
      const hp = Math.floor(a.actor.heat / 2), path = V.bladePath(a, d), P = path && path.pts[14], hk = 1 + 0.18 * hp;
      const root = P ? { x: P[0], y: P[1] } : { x: a.target.x - dir * 30, y: c.y + 2 }, tip = P ? { x: P[2], y: P[3] } : { x: a.target.x + dir * 20, y: c.y + 2 };
      const y = Math.round((root.y + tip.y) / 2);
      Fx.kind('pierce', { x0: root.x, x1: tip.x + dir * (40 + 10 * hp), y, life: (hit ? 0.42 : 0.25) * (1 + 0.1 * hp), t0: T - 0.01 });
      if (hit) Fx.kind('flare', { x: tip.x, y, r: 26 * hk, ang: 0, life: 0.24, t0: T });
      // (a jet along the blade's line, from its root out through them: not the swept path, which runs back
      // to where the blade was drawn and left the fire trailing behind him)
      if (hit && hp && P) {
        const ex = tip.x + dir * (30 + 8 * hp), pts = [];
        for (let i = 0; i <= 20; i++) { const s = i / 20, x = lerp(root.x, ex, s), yy = lerp(root.y, tip.y, s); pts.push([x, yy - 3, x, yy + 3]); }
        Fx.kind('flamePath', { pts, dir, k: 0.7, t1: 0.04, t2: 0.1, h: 8 + 4 * hp, t0: T - 0.03, life: 0.4 + 0.07 * hp, seed: 57 });
      }
      // (plan 59) the thrust drives a wave of fire on past them while he holds it; more Heat, a longer, taller wave
      if (ANIM59 && hit) {
        Fx.kind('rollWave', { x0: tip.x, y, fy: fy, dir, dist: 70 + 14 * hp, travel: 0.26 + 0.02 * hp, h: 14 + 3 * hp, life: 0.78 + 0.05 * hp, t0: T + 0.01, seed: 61 });
        V.lights.push({ x: tip.x + dir * (40 + 7 * hp), y: fy, r: 70 + 10 * hp, col: [255, 140, 70], a: 0.3, t0: T + 0.04, life: 0.5 });
        Fx.ring({ x: tip.x + dir * (70 + 14 * hp), y: fy, t0: T + 0.22, r0: 6, r1: 30 + 4 * hp, life: 0.32, tones: [EMB[5], EMB[4], EMB[2]] });
      }
    }
    if (a.id === KITS[a.actor.kind].basic && g === 'clean' && d.wt >= 7) Fx.kind('flare', { x: c.x, y: c.y, r: 16, ang: -35, life: 0.18, t0: T });
    if (d.wheel) this.wheel(V, e, hit, dir);
    if (!a.move.ult && !a.move.pair) return;

    // ---- the ultimate: every cut lands; a press in time makes it hit harder and look it
    const U = this.ult;
    if (U && U.a === a) U.tally(e);
    if (U && U.mage) return;
    // (v0.15.4) everything after the charge burns as hot as the charge keys made it (heat: 1 .. 0)
    const H = this.heat(a), w = 0.3 + 0.7 * H, tonesU = H > 0.5 ? [EMB[5], EMB[4], EMB[2]] : [EMB[4], EMB[3], EMB[1]];
    if (d.ult === 'cut') {
      const s = d.slash, ang = s ? (s.a1 > s.a0 ? 40 : -40) + (e.blow.i % 2 ? 18 : -10) : 30;
      if (hit) {
        // a cut in time: a crescent of fire, a flare, and the cut left hanging in the air through the
        // target until the fifth blow sets it off
        const fall = a.blows.find(b => b.def.ult === 'fall');
        const sc = Fx.kind('scar', { x: c.x + (hash2(e.blow.i, 3, 7) - 0.5) * 10, y: c.y + (hash2(e.blow.i, 4, 7) - 0.5) * 12, ang, len: 15 + e.blow.i * 2, dir, t0: T, life: fall ? fall.L - T + 0.6 : 0.6 });
        (this.scars = this.scars || []).push(sc);
        if (s) {
          const strike = V.strikeAt(a), sh = V.artOf(a.actor).shoulder(V.artOf(a.actor).poses[d.keys.find(k => k[0] === 0)[1]]);
          const arc = Object.assign({ x: strike.x + dir * sh.x, y: strike.y + sh.y, dir, t0: T - 0.03 }, s, { r: s.r + 6, w: Math.max(3, Math.round((s.w + 3) * w)), life: 0.26, tones: tonesU });
          Fx.slash(arc);
          // a sheet of fire pours off the path of the blade as it passes, and is blown away (fuller when
          // clean; thin and quickly gone after a fumbled charge)
          Fx.kind('flameArc', { x: arc.x, y: arc.y, r: arc.r, w: arc.w, a0: arc.a0, a1: arc.a1, dir, ry: 0.92, sweep: 0.07, h: (g === 'clean' ? 50 : 32) * w, t0: arc.t0, life: (g === 'clean' ? 0.95 : 0.7) * (0.55 + 0.45 * H) });
        }
        Fx.kind('flare', { x: c.x, y: c.y, r: (g === 'clean' ? 18 : 12) * w, ang, life: 0.16, t0: T });
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: Math.round((g === 'clean' ? 16 : 10) * w), speed: 170, t0: T, tones: [EMB[5], EMB[4], EMB[3]] });
        V.lights.push({ x: c.x, y: c.y, r: 50, col: [255, 150, 80], a: 0.35 * w, t0: T, life: 0.16 });
      } else {
        // missed: the blade still goes through, but cold: a dull grey line and a few dull sparks
        Fx.cut({ x: c.x, y: c.y, dir, t0: T, ang: ang, len: 12 });
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 3, speed: 60, t0: T, tones: ['#b8b0b8', '#7c7480', '#4a4450'] });
      }
    }
    if (d.ult === 'fall' && a.move.pair && hit) {          // (plan 43: a pair move draws its own ending; only the jolt of the blow is his)
      this.flashes.push({ t0: T, life: 0.05, col: '#ffe2b8', a: 0.2 * w });
      const tv = V.of(a.target); if (tv.hit) tv.hit.amp = 8;
      this.scars = [];
    } else if (d.ult === 'fall') {
      const x = a.target.x - dir * 10;
      Fx.kind('crack', { x, y: fy, r: hit ? 40 + 44 * H : 26, n: hit ? 5 + Math.round(3 * H) : 4, life: 1.4, t0: T });
      if (hit) {
        // everything at once: the line through the screen, the hanging cuts set off, fire along the seams
        Sfx.play('ultBoom');
        Fx.kind('split', { x: a.target.x, y: c.y, ang: 8 * dir, life: 0.6, t0: T });
        for (const sc of this.scars || []) if (sc.t0 >= a.t0) {
          sc.det = T + 0.04;
          Fx.kind('flare', { x: sc.x, y: sc.y, r: 20, ang: sc.ang * sc.dir, life: 0.22, t0: T + 0.04 });
          Fx.sparks({ x: sc.x, y: sc.y, dx: dir, dy: -0.6, n: 8, speed: 150, t0: T + 0.04, tones: [EMB[5], EMB[4], EMB[3]] });
        }
        Fx.kind('flare', { x: a.target.x, y: c.y, r: 46 * w, ang: 90 - 8 * dir, life: 0.32, t0: T });
        // fire where the blade went in, then catching along the seams as they open, out on both sides
        // (after a fumbled charge: low flames that barely spread)
        Fx.kind('tongues', { c01: 1, dir, x, y: fy + 1, w: 12, n: Math.round(5 + 6 * H), h: 30 * w, life: 1.2 * (0.6 + 0.4 * H), t0: T + 0.03, spread: 0.25, ry: 3, rise: 18 * w });
        for (const sd of [-1, 1]) Fx.kind('tongues', { c01: 1, dir, x: x + sd * 38 * w, y: fy + 1 + sd * 3, w: 14, n: Math.round(2 + 3 * H), h: 19 * w, life: 0.85, t0: T + 0.12, spread: 0.4, ry: 3, rise: 12 * w });
        Fx.kind('shards', { x, y: fy - 2, n: Math.round(28 * w), life: 0.8, t0: T, speed: 260, spread: 1.4 });
        Fx.ring({ x, y: fy, t0: T, r0: 10, r1: 90 * w, life: 0.55, tones: [EMB[5], EMB[3], EMB[1]] });
        Fx.ring({ x, y: fy, t0: T + 0.08, r0: 6, r1: 56 * w, life: 0.45, tones: [EMB[4], EMB[2], EMB[1]] });
        this.flashes.push({ t0: T, life: 0.06, col: '#ffe2b8', a: 0.32 * w }, { t0: T + 0.06, life: 0.3, col: '#ff6a2a', a: 0.22 * w });
        V.shake = { t0: T, amp: 3 + 4 * H };
        V.lights.push({ x, y: fy - 20, r: 50 + 70 * H, col: [255, 140, 70], a: 0.45 * w, t0: T + 0.03, life: 0.6 });
        if (V.warp) V.warp.hold = Math.max(V.warp.hold, 0.22);
        const tv = V.of(a.target); if (tv.hit) tv.hit.amp = 8;
      } else {
        // missed: the hanging cuts gutter out, and only dust goes up
        for (const sc of this.scars || []) if (sc.t0 >= a.t0) sc.life = Math.min(sc.life, T - sc.t0 + 0.12);
        Fx.dust({ x, y: fy, dir, n: 8, t0: T }); Fx.dust({ x, y: fy, dir: -dir, n: 6, t0: T });
        V.shake = { t0: T, amp: 2 };
      }
      this.scars = [];
    }
  },

  // Cinder Wheel (v0.14.0): fire thrown out along the floor from where he cuts, reaching each enemy in
  // turn (the nearest first). The sweep sends a low wave of flame through them; the rising cut throws a
  // column of fire up under each. Missed: a little dust and smoke, no fire.
  wheel(V, e, hit, dir) {
    const a = e.act, d = e.blow.def, T = e.t, from = a.actor.x + dir * 16;
    const all = [a.target].concat((e.splash || []).map(s => s.unit)).sort((p, q) => Math.abs(p.x - from) - Math.abs(q.x - from));
    if (hit) {
      Sfx.play(d.wheel === 1 ? 'ignite' : 'flare', 0.02);
      // the run along the floor: a streak of fire from his blade out past the furthest
      const far = all[all.length - 1];
      Fx.kind('pierce', { x0: from, x1: far.x + dir * 24, y: lerp(a.actor.y, far.y, 0.5) - 2, life: 0.34, t0: T });
    }
    all.forEach((u, i) => {
      const t0 = T + Math.abs(u.x - from) / 520, y = u.y + 1;
      if (!hit) { Fx.dust({ x: u.x, y: u.y, dir, n: 3, t0 }); return; }
      if (d.wheel === 1) {
        Fx.kind('tongues', { c01: 1, x: u.x, y, w: 16, n: 7, h: e.grade === 'clean' ? 18 : 12, life: 0.7, t0, spread: 0.45, ry: 3, rise: 8 });
        Fx.ring({ x: u.x, y: u.y, t0, r0: 6, r1: 26, life: 0.3, tones: [EMB[5], EMB[3], EMB[1]] });
      } else {
        Fx.kind('pillar', { x: u.x, y: u.y, h: e.grade === 'clean' ? 74 : 50, w: 4, life: 0.45, t0 });
        Fx.kind('tongues', { c01: 1, x: u.x, y, w: 10, n: 5, h: 14, life: 0.6, t0: t0 + 0.04, spread: 0.3, ry: 3, rise: 12 });
        Fx.sparks({ x: u.x, y: u.y - 10, dx: 0, dy: -1, n: e.grade === 'clean' ? 12 : 6, speed: 160, t0, tones: [EMB[5], EMB[4], EMB[3]] });
      }
      V.lights.push({ x: u.x, y: u.y - 14, r: 40, col: [255, 140, 70], a: e.grade === 'clean' ? 0.3 : 0.18, t0, life: 0.24 });
    });
    if (hit && d.wheel === 2) V.shake = { t0: T, amp: e.grade === 'clean' ? 4.5 : 3, dir, len: 0.28 };
  },

  // ---------------------------------------------------------------- the cutscene
  // How far into the cutscene the screen is (0 none .. 1 all of it): the bars and the camera follow it.
  cut(t) {
    const U = this.ult;
    if (!U) return 0;
    const a = U.a, inn = smooth((t - U.t0) / 0.3);
    if (!a.done) return inn;
    const out = smooth((t - a.lastL - 0.55) / 0.5);
    return inn * (1 - out);
  },
  // The camera (View.update adds it to the shake): pushed in on him while he charges, then on the two
  // of them through the cuts, in closer as he leaps, and thrown back out by the fifth blow.
  camera(t, V, base = { x: AW / 2, y: AH / 2, z: 1 }) {
    const U = this.ult, w0 = this.cut(t);
    if (!U || w0 <= 0) return null;
    const a = U.a, hv = V.of(a.actor), tv = V.of(a.target), q = t - U.t0;
    // (v0.56.4) the push in at the start is quicker when the first key comes early (Falling Star's at 0.56 s): it settles
    // 0.35 s before that key, never more than 0.3 s long as before (the bars and the dark keep their own 0.3 s)
    const k1 = a.blows.find(b => b.input !== 'auto'), inT = clamp(k1 ? k1.L - U.t0 - 0.37 : 0.3, 0.12, 0.3);
    const w = a.done ? w0 : smooth(clamp(q / inT, 0, 1));
    const fall = a.blows.find(b => b.def.ult === 'fall'), L = fall ? fall.L : a.t0 + 3;
    // (hers: in on her and the book over her head, then out over the whole field and the sky above it)
    const es = V.F.units.filter(u => u.side === 'enemy' && !u.down), ex = es.length ? es.reduce((n, u) => n + u.x, 0) / es.length : tv.x;
    const onHim = U.mage ? { x: hv.x + 10, y: hv.y - 40, z: 1.9 } : { x: hv.x + 8, y: hv.y - 26, z: 1.95 };
    // (v0.67.1, a pair move: the whole field, him, her and every enemy, until her lightning has run its chain to him)
    if (a.partner) { const xs = [hv.x, V.of(a.partner).x, ...es.map(u => u.x)], x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30; Object.assign(onHim, { x: (x0 + x1) / 2, y: tv.y - 50, z: clamp(AW / (x1 - x0), 1, 1.5) }); }
    // (an ultimate on one enemy frames the two of them, closer)
    const onBoth = U.mage || a.move.ranged ? (a.move.all ? { x: (hv.x + ex) / 2 + 10, y: tv.y - 50, z: 1.2 } : { x: (hv.x + tv.x) / 2, y: tv.y - 36, z: 1.45 }) : { x: (V.strikeAt(a).x + tv.x) / 2, y: tv.y - 32, z: 1.65 };
    let f = onHim;
    // (across to the two of them as he dashes: his ultimate's dashAt, v0.15.7)
    // (v0.56.4) the pan waits until the charge keys are done (it used to start at 1.25 s, in the middle of the mage's and
    // the healer's charge keys) and is over 0.35 s before the next key lands (with his dash it ran into his first cut)
    const m = smooth((q - this.panAt(a)) / 0.3);
    if (m > 0) f = { x: lerp(onHim.x, onBoth.x, m), y: lerp(onHim.y, onBoth.y, m), z: lerp(onHim.z, onBoth.z, m) };
    // (v0.56.3, the user: "dont move the camera on that final slash") no push in and up with his leap any more: the camera
    // holds still until the last blow is judged (pressed, or its time run out), then the blow throws it back out
    // (others, with no leaping last blow: pushed in and up through the last 0.4 s, as before)
    let z, y;
    if (fall) {
      const judged = fall.grade ? Math.max(L, fall.pressT !== null ? fall.pressT : fall.at !== null ? fall.at : L) : Infinity;
      const back = t > judged ? easeOut((t - judged) / 0.2) : 0;
      z = f.z - 0.25 * back; y = f.y;
    } else {
      const up = smooth((t - L + 0.4) / 0.35), back = t > L ? easeOut((t - L) / 0.2) : 0;
      z = f.z + 0.2 * up * (1 - back) - 0.25 * back; y = f.y - 20 * up * (1 - back);
    }
    // (from wherever the fight's own camera stands: View.camera keeps the result on the stage)
    return { z: lerp(base.z, Math.max(1, z), w), x: lerp(base.x, f.x, w), y: lerp(base.y, y, w) };
  },
  // How dark the stage is behind the fighters while the ultimate plays.
  dark(t) {
    const k = this.cut(t);
    if (this.ult && this.ult.a.done && t > this.ult.a.lastL + 1.2) this.ult = null;
    return 0.68 * k;
  },
  // Over the stage, under the fighters: the dark, deepest at the top, with a red glow along the floor.
  drawBack(g, t) {
    const k = this.dark(t);
    if (k <= 0) return;
    g.save();
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = k * (1 - i * 0.08);
      g.fillStyle = '#07030c';
      g.fillRect(-LPAD, -LPAD + i * (AH + LPAD * 2) / 6, AW + LPAD * 2, (AH + LPAD * 2) / 6 + 1);
    }
    // (hers: a night sky, rose light along the floor)
    g.globalAlpha = k * 0.5; g.fillStyle = this.ult && this.ult.own ? ULT_OWN[this.ult.own].floor : this.ult && this.ult.mage ? '#4a1a40' : '#5a1018'; g.fillRect(-LPAD, FIGHT_Y + 2, AW + LPAD * 2, 3);
    g.globalAlpha = k * 0.3; g.fillRect(-LPAD, FIGHT_Y - 6, AW + LPAD * 2, 8);
    g.restore();
  },
  // Over everything: the flashes.
  drawFlash(g, t) {
    this.flashes = this.flashes.filter(f => t < f.t0 + f.life);
    for (const f of this.flashes) {
      if (t < f.t0) continue;
      g.save(); g.globalAlpha = f.a * (1 - (t - f.t0) / f.life); g.fillStyle = f.col;
      g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore();
    }
  },
  // Over the HUD, in the UI (crisp): the bars, the banner with its name, and the big prompts.
  drawUI(t) {
    const U = this.ult, w = this.cut(t);
    if (!U || w <= 0) return;
    // the bars: black, closing in from top and bottom, a crimson line on their inner edges
    const H = Math.round(42 * w), line = U.own ? ULT_OWN[U.own].line : U.mage ? '#c8608e' : '#8a1a22';
    uiBox(0, 0, AW, H, '#030206'); uiBox(0, H - 1, AW, 1, line);
    uiBox(0, AH - H, AW, H, '#030206'); uiBox(0, AH - H, AW, 1, line);
    this.drawBanner(t);
    this.drawPrompts(t, H);
  },
  // the name: a dark band slides in across the stage, the name in gold, red lines above and below; it
  // holds through the charge, then slides off the other way
  drawBanner(t) {
    const U = this.ult;
    const q = t - U.t0 - 0.12, inn = 0.14, hold = Math.max(0.8, this.exitAt(U.a) - U.t0 - 0.12 - inn), out = 0.14;          // (v0.56.3: exitAt)
    if (q < 0 || q > inn + hold + out) return;
    const k = q < inn ? easeOut(q / inn) : q < inn + hold ? 1 : 1 + easeIn((q - inn - hold) / out);
    const dx = Math.round((k - 1) * AW), y = 66, h = 26, name = U.a.move.name.toUpperCase();
    const M = U.mage, O = U.own ? ULT_OWN[U.own] : null, rim = O ? O.rim : M ? '#d0507e' : '#b8202a', deep = O ? O.deep : M ? '#2a0a24' : '#2a0810', band = O ? O.band : M ? '#0e0614' : '#0c0610';
    for (let j = 0; j < h; j++) uiBox(dx + j * 0.6 - 20, y + j, AW + 40, 1, j < 2 || j >= h - 2 ? rim : j === 2 || j === h - 3 ? deep : band);
    uiBox(dx - 20, y + 5, AW + 40, 1, O ? O.deep : M ? '#3a1030' : '#3a1018');
    uiText(name, AW / 2 + dx, y + 19, { font: 'M', n: 2, color: O ? O.name : M ? '#fff0b8' : '#ffd27a', edge: 'line', align: 'center', track: 2 });
    uiText(U.a.move.pair ? 'PAIR MOVE' : 'ULTIMATE', AW / 2 + dx - 2, y - 3, { color: O ? O.tag : M ? '#f582ac' : '#ff9a6a', edge: 'line', align: 'center', track: 2 });
    // (2026-12-05) with the name, the user's cut-in of the one casting it (cutin.WHO, js/portraits.js). It
    // was a slide; the user: "just sliding in is a bit.. weird no? can it like flash across or do something
    // cooler?" Now it is cut open like the sword cuts: a white-hot line shoots across, the strip splits open
    // from it (one white frame, one ember frame), a glint runs across the eyes while it holds, then it snaps
    // shut to a line that shoots off the other side. Low on the stage, just above the bottom bar: the key
    // prompts come up by the hero's head.
    // (plan 24) a pair move: both cut-ins, the partner's opening a moment after, just above
    // (plan 42) the user's pair strip, both of them in one picture, opens in place of the two
    const pairPic = U.a.partner ? 'pair.' + U.a.move.name.toLowerCase().replace(/ /g, '-') : null;
    const pics = pairPic && PicArt.has(pairPic) ? [pairPic] : ['cutin.' + U.a.actor.kind].concat(U.a.partner ? ['cutin.' + U.a.partner.kind] : []);
    pics.forEach((pic, pi) => {
    if (!PicArt.has(pic)) return;
    const S = PicArt.size(pic), c = t - U.t0 - 0.1 - pi * 0.12, cy = AH - 42 - S.h - 6 - pi * (S.h + 8), mid = cy + Math.floor(S.h / 2);
    const SHOOT = 0.07, OPEN = 0.07, HOLD = Math.max(0.78, this.exitAt(U.a) - U.t0 - 0.14 - SHOOT - OPEN), SHUT = 0.06, END = SHOOT + OPEN + HOLD + SHUT;          // (v0.56.3: shuts with the banner, exitAt)
    if (c < 0 || c > END + 0.08) return;
    const hotC = O ? O.name : M ? '#ffd0e2' : '#fff2cc', hot2 = O ? O.tag : M ? '#f582ac' : HY.hot[1];
    if (c < SHOOT) {
      // the line shoots across from the left, its head white-hot
      const x = Math.round(easeOut(c / SHOOT) * (AW + 40));
      uiBox(0, mid - 1, x, 2, hot2); uiBox(Math.max(0, x - 60), mid - 1, 60, 2, hotC); uiBox(Math.max(0, x - 18), mid - 2, 18, 4, '#ffffff');
      return;
    }
    if (c > END) {
      // shut: the line shoots off to the right, leaving embers
      const k = (c - END) / 0.08, x0 = Math.round(easeIn(k) * AW);
      uiBox(x0, mid - 1, AW - x0, 2, hot2); uiBox(x0, mid - 1, 40, 2, '#ffffff');
      for (let e = 0; e < 8; e++) uiPx(Math.round(hash2(e, 5, 9) * AW), mid - 3 - Math.round(k * 8 * hash2(e, 6, 9)), hot2);
      return;
    }
    const q2 = c - SHOOT, open2 = q2 < OPEN ? easeOut(q2 / OPEN) : q2 > OPEN + HOLD ? 1 - easeIn((q2 - OPEN - HOLD) / SHUT) : 1;
    const hh = Math.max(2, Math.round(S.h * open2)), top = mid - Math.floor(hh / 2), sy = Math.floor((S.h - hh) / 2);
    uiBox(0, top - 2, AW, hh + 4, '#030206');
    uiPic(pic, 0, top, { clip: [0, sy, S.w, hh] });
    // the first frames of the opening burn white, then ember, over the picture
    const g = UI.g;
    if (q2 < OPEN * 0.5) { g.save(); g.globalAlpha = 0.85; uiBox(0, top, AW, hh, '#ffffff'); g.restore(); }
    else if (q2 < OPEN * 1.3) { g.save(); g.globalAlpha = 0.35; uiBox(0, top, AW, hh, hot2); g.restore(); }
    // a glint: a slanted band of light crosses once while it holds
    const gq = (q2 - OPEN - 0.12) / 0.32;
    if (gq > 0 && gq < 1) {
      g.save(); g.globalAlpha = 0.22;
      const gx = Math.round(-60 + gq * (AW + 120));
      for (let r = 0; r < hh; r++) uiBox(gx + Math.round((hh - r) * 0.6), top + r, 14, 1, '#ffffff');
      g.globalAlpha = 0.35;
      for (let r = 0; r < hh; r++) uiBox(gx + 16 + Math.round((hh - r) * 0.6), top + r, 3, 1, '#ffffff');
      g.restore();
    }
    // its edges: the move's colour, a white-hot line along them while it opens
    const edge = q2 < OPEN * 1.3 ? hotC : rim;
    uiBox(0, top - 1, AW, 1, edge); uiBox(0, top + hh, AW, 1, edge);
    });
  },
  // the hits so far, and what they did: it runs up with each one, and jumps as it does
  drawTally(U, t, y) {
    if (!U.hits) return;
    if (U.seen !== U.dmg) { U.from = U.shown || 0; U.seen = U.dmg; U.upT = t; }
    const q = t - U.upT, k = uiMotion() ? easeOut(q / 0.22) : 1; U.shown = Math.round(lerp(U.from, U.dmg, k));
    uiText(`${U.hits} HIT${U.hits === 1 ? '' : 'S'}`, AW - 14, y - 1, { color: '#ffd27a', edge: 'line', align: 'right', track: 1 });
    uiText(U.shown.toLocaleString('en-US'), AW - 14, y + 17 - (uiMotion() && q < 0.07 ? 2 : 0), { font: 'M', n: 1, color: q < 0.07 ? '#ffffff' : '#ffb060', edge: 'line', align: 'right', track: 1 });
  },
  // the prompts (v0.5.9, the user: pressing "QWER buttons in a certain order that appears on screen"; v0.15.3:
  // "buttons near him, i don't want the row"): the keys come up by the one pressing them (qteDraw), as the
  // move's qte says. The bar keeps a short label of what is being pressed and the hits so far.
  drawPrompts(t, H) {
    const U = this.ult, a = U.a, y = AH - H + 12;
    if (H >= 30) this.drawTally(U, t, y);          // (2026-12-23: before the line below: a move with its keys all pressed first, Furnace Heart and the pair moves, had lost its running total)
    if (a.pc || (a.move.pair && !a.blows.some(b => b.input !== 'auto'))) return;          // (v0.74.0: a pair move's keys were all pressed before it began)
    const P = a.blows.filter(b => b.input !== 'auto'), cur = !a.done ? a.blows[a.bi] : null;
    const v = View.of(a.actor);
    // (plan 17, the archer's charge to perfect) a hold with a notch has her tension bar instead of a key square
    // (v0.56.3, the user: "the buttons for pressing at the enemy should not move during that last jump, cause then its hard
    // to see the timing") from the moment the last blow is the one to press, its key stays where it stood: pinned on the
    // stage where he stood after the cut before (not carried up and forward with his leap), and the camera holds still too
    if (cur && cur.def.ult === 'fall' && v && !U.pin) U.pin = { x: v.x, y: v.y - (v.art.tall || 40) - 16 };
    // (v0.56.4) a dashing ultimate's cut keys wait where he will strike from (they used to ride along with his dash, and
    // slid about 130 px while the first cut's square closed); the charge keys stay on him where he stands
    const dash = a.move.dashAt && !a.move.ranged, st = dash ? View.strikeAt(a) : null;
    const pv = a.partner && View.of(a.partner);          // (plan 24) a pair move: her keys come up over her
    const atFor = dash || pv ? B => (pv && B.some(b => b.def.pairRune != null) ? View.toUI(pv.x, pv.y + (pv.lift || 0) - (pv.art.tall || 40) - 16) : !dash || B.some(b => b.def.beat) ? null : View.toUI(st.x, a.actor.y - (v.art.tall || 40) - 16)) : null;
    // (v0.86.1) every key square stands at the one press place now (it used to ride on him, and pinning it took two fixes)
    if (v && v.p) qteDraw(t, a, P.filter(b => b.def.notch == null), (['mage', 'duelist', 'healer'].includes(a.actor.kind) || (a.actor.kind === 'hero' && typeof cueEmber === 'function')) && !a.move.pair ? { at: { x: View.cueSpot().x, y: 132 }, hop: true } : { at: View.cueSpot() });
    if (H < 30) return;          // (2026-12-13: the keys are up before the bar is; the duelist's first had 0.42 s)
    if (cur && !a.move.team) {
      // (v0.70.2) a pair move's own cuts between the keys (the arrow hops, the flurry in the wave) keep the count of keys so far
      const cuts = P.filter(q => !q.def.beat), label = cur.input === 'auto' && a.partner ? `${U.a.move.ultWord || 'CUT'} ${Math.max(1, P.filter(q => q.L <= cur.L).length)} / ${P.length}`
        : cur.input === 'auto' ? (cur.def.word || (cur.def.ult === 'fall' ? 'THE KNOT' : 'RELEASE'))
        : U.mage ? `${cur.def.bind ? 'BIND' : (cur.def.el || '').toUpperCase()} ${P.indexOf(cur) + 1} / ${P.length}`
        : cur.def.toll ? `TOLL ${P.indexOf(cur) + 1} / ${P.length}` : cur.def.beat ? 'CHARGE' : `${U.a.move.ultWord || 'CUT'} ${cuts.indexOf(cur) + 1} / ${cuts.length}`;
      uiText(label, AW / 2, y + 10, { color: '#b9c0dc', align: 'center', track: 1 });
    }
  },
};

// ---------------------------------------------------------------- (v0.85.1) a clean block's guard pane
// The user: "maybe a small animation on successfully blocking with a clean?". A pane of light in the blocker's own
// colours snaps open between them and the blow (a curved sliver, bowed toward the attacker), holds a moment with a
// sheen running down it, then breaks into shards that fly back off the blow and fall. e: x y (the contact) side
// (+1: the attacker is to the right) tones [white, light, mid, deep].
const GUARD_TONES = {
  hero: ['#ffffff', '#ffe6a0', '#ffb040', '#a04818'], mage: ['#ffffff', '#d8f0ff', '#7ac0ff', '#2a4c9a'],
  duelist: ['#ffffff', '#e2ccff', '#a060ff', '#4a2090'], archer: ['#ffffff', '#d8f8c0', '#7ac84a', '#2e6a1c'],
  healer: ['#ffffff', '#ffe9a8', '#f0a830', '#a8701c'],
};
const GUARD_OPEN = 0.05, GUARD_HOLD = 0.16;
FX_KINDS.guardPane = (q, e, u, dt) => {
  const T = e.tones || GUARD_TONES.hero, H = 13, sd = e.side || 1, bow = 4;
  const at = k => ({ x: e.x + sd * bow * (1 - k * k), y: e.y + k * H });          // k from -1 (top) to 1 (bottom)
  const px = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  if (dt < GUARD_HOLD) {
    const open = clamp(dt / GUARD_OPEN, 0, 1), half = Math.max(0.15, easeOut(open)), sheen = (dt - GUARD_OPEN) / (GUARD_HOLD - GUARD_OPEN) * 2.4 - 1.2;
    q.globalAlpha = 0.5; q.fillStyle = T[2];
    for (let k = -half; k <= half; k += 1 / H) { const p = at(k); q.fillRect(Math.round(p.x - sd), Math.round(p.y), 1, 1); }          // a soft inner edge
    q.globalAlpha = 1;
    for (let k = -half; k <= half; k += 1 / H) {
      const p = at(k), c = dt < GUARD_OPEN * 1.2 ? T[0] : Math.abs(k - sheen) < 0.18 ? T[0] : Math.abs(k) > half - 0.12 ? T[2] : T[1];
      px(p.x, p.y, c); px(p.x + sd, p.y, Math.abs(k - sheen) < 0.18 ? T[1] : T[3]);
    }
    return;
  }
  // the shards: eight bits of the pane, thrown back off the blow, tumbling and falling, dimming
  const s = dt - GUARD_HOLD, L = e.life - GUARD_HOLD, f = clamp(s / L, 0, 1);
  q.globalAlpha = f > 0.6 ? 0.5 : 1;
  for (let i = 0; i < 8; i++) {
    const k = -1 + (i + 0.5) / 4, p = at(k), h = hash2(i, 3, e.seed || 0);
    const vx = sd * (30 + 50 * h), vy = -20 + k * 34 - 16 * hash2(i, 7, e.seed || 0);
    const x = p.x + vx * s, y = p.y + vy * s + 160 * s * s, c = f < 0.3 ? T[0] : f < 0.6 ? T[1] : T[2];
    const len = f < 0.5 ? 2 : 1, vert = (i + Math.floor(s * 30)) % 2;
    q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), vert ? 1 : len, vert ? len : 1);
  }
  q.globalAlpha = 1;
};
// (v0.85.1) a clean dodge: two thin lines where they were, drawn out along the way they went, fading
FX_KINDS.dodgeLines = (q, e, u) => {
  q.globalAlpha = u < 0.5 ? 0.75 : 0.35; q.fillStyle = u < 0.3 ? '#ffffff' : '#c8d0e0';
  for (let i = 0; i < 3; i++) {
    const y = Math.round(e.y - 10 - i * 9), x0 = Math.round(e.x - 7 + i * 3), len = Math.round((10 + i * 3) * (1 - u));
    q.fillRect(x0 - len, y, len * 2, 1);
  }
  q.globalAlpha = 1;
};
