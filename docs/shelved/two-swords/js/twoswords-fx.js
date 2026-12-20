'use strict';
// (plan 52 section 5) Flint and Steel, and Carry It Home: their poses, effects and sounds. The data is in
// js/twoswords-moves.js; his two-sword body in js/twoswords.js. Red is his own sword's fire, gold the rival's.
if (typeof document !== 'undefined' && typeof GCH !== 'undefined') (function twoSwordsFx() {
  const PI = Math.PI, add = TwoSwords.add;
  // [pelvis forward, height, lean], [lead foot, rear foot, lifts], right hand and blade, twist, then the left hand and blade
  const pose = (n, body, feet, R, tw, L, x) => add(n, ashPose(body, feet, [R[0], R[1], R[2]], [R[3], R[4]], tw), L, x);

  // ---- Flint and Steel
  // the gold one in, and held there; his own comes down onto it from over his shoulder and along it; then the gold one is
  // ripped up out of them as his own is swept back. One at a time, each wound up by the one before
  pose('fsG',     [-6, 6, 6], [6, -12],        [16, 8, 60, -0.2, 0.15], -1.0, [-17, -10, 60, -2.95, 0.02], { coil: 1 });
  pose('fsPin',   [8, 8, 9], [16, -6],         [3, 14, 76, -0.1, 1.5], 0.45, [33, -3, 64, 0, 0.02]);
  pose('fsHold',  [10, 7, 8], [17, -6, 0, 2],  [-9, 12, 92, -0.1, 2.45], 0.75, [34, -3, 63, 0, 0.0]);
  pose('fsUp',    [6, 12, 0], [17, -5],        [-8, 9, 110, 0, 2.75], 0.7, [32, -3, 64, 0, 0.0], { coil: 1 });
  pose('fsStrike', [8, 9, 6], [17, -5],        [15, 4, 84, 0, 0.6], 0.0, [32, -3, 63, 0, 0.0]);
  pose('fsGrind', [11, 7, 10], [18, -6, 0, 3], [34, 3, 70, 0, 0.06], -0.45, [28, -4, 60, 0, -0.04]);
  pose('fsGrindF', [12, 5, 12], [18, -5, 0, 3], [27, 6, 60, 0.15, -0.16], -0.75, [24, -5, 57, 0, -0.1]);
  pose('fsCross', [4, 5, 9], [16, -7],         [17, 11, 60, 0.4, -0.08], -0.95, [10, -8, 48, -0.15, -0.35], { coil: 1 });
  pose('fsOpen',  [9, 11, 4], [17, -6, 0, 3],  [3, 15, 70, 0.1, 1.45], 0.3, [32, -5, 76, -0.05, 0.42]);
  pose('fsOpenF', [8, 15, -4], [17, -4, 0, 5], [-12, 13, 88, -0.19, 2.5], 0.75, [12, -7, 110, 0, 1.75]);
  // its finishing hit: the gold one held out flat like a steel, his own struck down across it, once
  pose('fnFsG',   [1, 11, -2], [12, -9, 4],    [-4, 11, 100, -0.15, 2.0], 0.4, [22, -4, 64, -0.05, 0.15], { coil: 1 });
  pose('fnFsLoad', [-7, 7, -2], [8, -12],      [-17, 9, 108, -0.15, 3.0], 0.95, [20, -4, 62, -0.05, 0.12], { coil: 1 });
  pose('fnFsS',   [10, 8, 9], [18, -6, 0, 3],  [32, 4, 76, 0, 0.0], -0.45, [23, -5, 62, 0, 0.24]);
  pose('fnFsF',   [11, 5, 11], [19, -5, 0, 3], [25, 8, 60, 0.3, -0.14], -0.8, [21, -6, 64, -0.05, 0.45]);
  pose('fnFsE',   [7, 9, 4], [17, -5],         [0, 14, 60, 0.4, 1.3], 0.1, [19, -6, 62, -0.1, 0.3]);

  // ---- Carry It Home
  const A0 = { adv: 0 };
  pose('chCross', [-1, 7, 5], [9, -8],         [12, -6, 56, -0.3, -0.15], 0, [12, 6, 62, 0.3, 0.35], A0);
  pose('chDraw',  [0, 11, -1], [9, -8],        [8, 18, 78, 0.9, 0.55], 0.1, [6, -18, 80, -0.9, 0.7], A0);
  pose('chLand',  [2, 5, 9], [14, -10],        [20, 8, 58, 0.3, -0.04], -0.6, [-11, -13, 56, -2.8, 0.15], A0);
  pose('chOpen',  [-1, 15, -4], [8, -7],       [-5, 20, 88, 2.75, 0.75], 0, [10, -20, 92, -0.5, 0.75], A0);
  pose('chUp',    [-2, 14, -5], [8, -7, 3, 0], [-2, 14, 112, 2.9, 1.25], 0, [10, -14, 112, -0.3, 1.25], A0);
  pose('chBeat',  [1, 4, 9], [10, -10],        [-10, 15, 48, 2.7, -0.25], 0, [12, -14, 46, -0.4, -0.3], A0);
  pose('chRise',  [0, 14, 4], [5, -6, 2, 8],   [-8, 14, 54, 2.8, -0.5], 0, [8, -14, 52, -0.5, -0.6], A0);
  pose('chHang',  [0, 13, -3], [8, -7, 10, 5], [-6, 20, 92, 2.75, 0.5], 0, [12, -20, 94, -0.5, 0.5], A0);
  pose('chFold',  [-2, 9, 5], [8, -5, 12, 10], [-6, 8, 92, 2.9, 0.55], 0, [-3, -8, 94, -2.8, 0.75], { adv: 0, coil: 1 });
  // down through them: his own cuts as he goes in, the gold one as he comes out
  pose('chDive',  [2, 8, 14], [2, -14, 9, 9],  [-12, 11, 92, -0.15, 2.7], 0.7, [16, -8, 66, -0.15, 0.0], A0);
  pose('chPassR', [6, 8, 15], [4, -14, 6, 9],  [32, 5, 64, 0, -0.12], -0.75, [-12, -12, 62, -2.85, 0.12], A0);
  pose('chPassG', [6, 7, 13], [8, -14, 2, 6],  [-2, 14, 74, -0.1, 1.6], 0.6, [32, -4, 60, 0.05, 0.08], A0);
  pose('chSlide', [-3, 4, 4], [15, -9],        [-12, 13, 80, -0.19, 2.7], 0.8, [22, -8, 48, -0.2, -0.1], A0);
  pose('chStand', [0, 14, 0], [5, -5],         [4, 14, 52, 0.5, -0.6], 0, [4, -14, 50, -0.4, -0.6], A0);
  pose('chLift',  [0, 14, -2], [5, -5],        [8, 14, 84, 0.6, 0.9], 0, [8, -14, 84, -0.6, 1.0], A0);
  pose('chClink', [1, 12, 2], [6, -6],         [14, 3, 78, -0.1, 0.95], 0, [14, -3, 78, 0.1, 2.15], A0);
  pose('chRest',  [0, 13, 1], [6, -6],         [6, 13, 54, 0.4, -0.5], 0, [6, -13, 54, -0.3, -0.45], A0);

  // ================================================================ drawing
  const GOLD = blazePal([[0.9, '#fff4c0', 1], [0.76, '#ffe488', 1], [0.6, '#ffcc46', 1], [0.44, '#f2a824', 1], [0.3, '#cc7a18', 0.95], [0.18, '#a8681a', 0.8], [0.1, '#5a300c', 0.45]]);
  const RED = blazePal([[0.9, '#ffdcb0', 1], [0.76, '#ffa868', 1], [0.6, '#ff6e38', 1], [0.44, '#ec3c22', 1], [0.3, '#d02c1c', 0.95], [0.18, '#8e1418', 0.8], [0.1, '#420810', 0.45]]);
  TwoSwords.red = RED; TwoSwords.goldPal = GOLD;          // (his own sword's fire is redder while he holds two, so the two colours stay apart: HeroFx.act)
  const TG = ['#fff2c4', '#ffe080', '#ffc83c', '#d08a1c', '#6a3c0c'], TR = ['#ffe4c8', '#ffb078', '#ff7a3a', '#d8301c', '#6a0e14'];
  const dot = (q, x, y, c, s = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), s, s); };
  // heat kept on a grid of 2-pixel cells, for skBlaze to set alight: strokes are stamped into it
  function heat(x0, y0, W, H) {
    const w = (W >> 1) + 2, h = (H >> 1) + 2, G = new Float32Array(w * h);
    return {
      line(xa, ya, xb, yb, ra, rb, va, vb = va) {
        const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 2));
        for (let i = 0; i <= n; i++) {
          const k = i / n, x = (lerp(xa, xb, k) - x0) / 2, y = (lerp(ya, yb, k) - y0) / 2, r = lerp(ra, rb, k) / 2, v = lerp(va, vb, k), R = Math.ceil(r);
          for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
            const d = Math.hypot(a, b) / Math.max(0.5, r); if (d > 1) continue;
            const cx = Math.round(x + a), cy = Math.round(y + b); if (cx < 0 || cy < 0 || cx >= w || cy >= h) continue;
            const u = cy * w + cx, z = v * (1 - 0.45 * d * d); if (z > G[u]) G[u] = z;
          }
        }
      },
      at: (x, y) => { const cx = (x - x0) >> 1, cy = (y - y0) >> 1; return cx < 0 || cy < 0 || cx >= w || cy >= h ? 0 : G[cy * w + cx]; },
      burn(q, pal, len, t, seed, wind = 0, wisp = 0.7) { skBlaze(q, x0, y0, W, H, this.at, { len, t, seed, wind, wisp, pal }); },
    };
  }
  // One wing: from the shoulder (x, y), its leading edge out at `a` (degrees, 0 right, 90 up), the feathers fanning from it
  // by `fan` degrees (its sign: which way), `L` long, open 0..1. Each feather is [root x, y, mid x, y, tip x, y, width].
  function wing(x, y, a, fan, L, open) {
    const out = [], N = 11, k = Math.max(0.04, open), rad = d => d * PI / 180;
    const bone = L * 0.4, ex = x + Math.cos(rad(a)) * bone * k, ey = y - Math.sin(rad(a)) * bone * k;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), s = 1 - u * 0.95, rx = lerp(x, ex, s), ry = lerp(y, ey, s);
      const an = a + fan * u * k - Math.sign(fan) * 6 * (1 - u), len = L * (0.74 - 0.42 * Math.pow(u, 1.15)) * (0.3 + 0.7 * k) * (i % 2 ? 0.93 : 1);
      const mx = rx + Math.cos(rad(an)) * len * 0.55, my = ry - Math.sin(rad(an)) * len * 0.55, a2 = rad(an) + Math.sign(fan) * 0.16;          // (each curves a little toward the next)
      out.push([rx, ry, mx, my, mx + Math.cos(a2) * len * 0.45, my - Math.sin(a2) * len * 0.45, (3.4 - 1.3 * u) * (0.55 + 0.45 * k)]);
    }
    return { x, y, ex, ey, F: out };
  }
  function drawWing(q, W, pal, T, t, seed, a, len) {
    if (a <= 0.02) return;
    let x0 = Math.min(W.x, W.ex), x1 = Math.max(W.x, W.ex), y0 = Math.min(W.y, W.ey), y1 = Math.max(W.y, W.ey);
    for (const f of W.F) { x0 = Math.min(x0, f[2], f[4]); x1 = Math.max(x1, f[2], f[4]); y0 = Math.min(y0, f[3], f[5]); y1 = Math.max(y1, f[3], f[5]); }
    x0 = Math.floor(x0 - 14); x1 = Math.ceil(x1 + 14); y0 = Math.floor(y0 - len - 8); y1 = Math.ceil(y1 + 8);
    const G = heat(x0, y0, x1 - x0, y1 - y0);
    G.line(W.x, W.y, W.ex, W.ey, 3, 4.5, 0.4 * a, 0.92 * a);          // (dimmer at his shoulders, so it does not wash him out)
    for (const f of W.F) { G.line(f[0], f[1], f[2], f[3], f[6], f[6] * 1.1, 0.56 * a, 0.66 * a); G.line(f[2], f[3], f[4], f[5], f[6] * 1.1, 0.8, 0.62 * a, 0.36 * a); }
    G.burn(q, pal, len, t, seed, 0, 0.75);
    // the quills: a bright line down each feather, and the leading edge, so it is a wing and not just a fire
    q.globalAlpha = Math.min(1, a);
    const ln = (xa, ya, xb, yb, c0, c1, gap) => { const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya))); for (let i = 0; i <= n; i++) { if (gap && bayer(Math.round(lerp(xa, xb, i / n)), i) < gap * i / n) continue; dot(q, lerp(xa, xb, i / n), lerp(ya, yb, i / n), i < n * 0.5 ? c0 : c1); } };
    for (const f of W.F) { ln(lerp(f[0], f[2], 0.22), lerp(f[1], f[3], 0.22), f[2], f[3], T[0], T[1]); ln(f[2], f[3], f[4], f[5], T[1], T[2], 0.7); }
    ln(W.x, W.y, W.ex, W.ey, T[0], T[0]); ln(W.x, W.y - 1, W.ex, W.ey - 1, T[0], T[1]);
    q.globalAlpha = 1;
  }
  function embers(q, dt, n, x, y, T, sd, o = {}) {
    if (dt < 0) return;
    for (let i = 0; i < n; i++) {
      const L = (o.life || 0.6) * (0.5 + 0.8 * hash2(i, sd, 1)), k = dt / L; if (k >= 1) continue;
      const an = o.an == null ? hash2(i, sd, 2) * TAU : o.an + (hash2(i, sd, 2) - 0.5) * (o.fan || 1.2), v = (o.spd || 90) * (0.35 + hash2(i, sd, 3));
      dot(q, x + Math.cos(an) * v * dt * (1 - 0.4 * k), y + Math.sin(an) * v * dt * (1 - 0.4 * k) + (o.g == null ? 90 : o.g) * dt * dt, T[k < 0.2 ? 0 : k < 0.45 ? 1 : k < 0.75 ? 2 : 3]);
    }
  }
  // a tapered stroke of light along points [x, y, half-width]: worked out on a grid first, then laid down in runs of a colour
  function streak(q, pts, T, fade) {
    if (fade >= 1) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y, r] of pts) { const R = Math.ceil(r * 1.5) + 1; x0 = Math.min(x0, x - R); x1 = Math.max(x1, x + R); y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, G = new Uint8Array(w * h);
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1])));
      for (let s = 0; s < n; s++) {
        const r = lerp(A[2], B[2], s / n), cx = Math.round(lerp(A[0], B[0], s / n)) - x0, cy = Math.round(lerp(A[1], B[1], s / n)) - y0, R = Math.ceil(r * 1.5);
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const d = a * a + b * b, v = [0.32, 0.65, 1.05, 1.5].findIndex(k => r * k >= 0.3 && d <= r * r * k * k + 0.3); if (v < 0) continue;
          const u = (cy + b) * w + cx + a; if (4 - v > G[u]) G[u] = 4 - v;
        }
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w;) {
      const on = X => (G[y * w + X] && !(fade > 0 && bayer((X + x0) & 1023, (y + y0) & 1023) < fade) ? G[y * w + X] : 0), v = on(x);
      let e = x + 1; while (e < w && on(e) === v) e++;
      if (v) { q.fillStyle = T[4 - v]; q.fillRect(x + x0, y + y0, e - x, 1); }
      x = e;
    }
  }
  const arc = (cx, cy, r, a0, a1, w, ry = 0.9) => { const p = []; for (let i = 0; i <= 18; i++) { const k = i / 18, a = lerp(a0, a1, k) * PI / 180; p.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r * ry, w * Math.sin(PI * Math.min(1, k * 1.15 + 0.02)) + 0.3]); } return p; };
  // (where he is at t: the film's own path, since the effects on the floor are drawn before he is moved)
  const body = (v, t) => { const p = t != null && PairScene.posAt(v.u, t); return p ? { x: p.x, y: p.y - p.up } : { x: v.x, y: v.y - Math.abs(v.lift || 0) }; };

  // how the wings are held, s seconds into the film: r and g: [the leading edge's angle, the fan]; null: not out
  function wingsAt(s) {
    if (s < CARRY.open || s > CARRY.clink) return null;
    const br = Math.sin(s * 3.2) * 3, hold = { r: [58 + br, -104], g: [122 - br, 104], L: 112, open: 1, a: 1 };
    const mix = (A, B, k) => ({ r: [lerp(A.r[0], B.r[0], k), lerp(A.r[1], B.r[1], k)], g: [lerp(A.g[0], B.g[0], k), lerp(A.g[1], B.g[1], k)], L: lerp(A.L, B.L, k), open: lerp(A.open, B.open, k), a: lerp(A.a, B.a, k) });
    const shut = { r: [84, -20], g: [96, 20], L: 60, open: 0.05, a: 0.5 }, up = { r: [80, -86], g: [100, 86], L: 120, open: 1, a: 1 }, down = { r: [-16, -42], g: [196, 42], L: 124, open: 1, a: 1 };
    const fold = { r: [70, -26], g: [80, 22], L: 96, open: 0.45, a: 1 }, dive = { r: [30, -22], g: [34, 30], L: 118, open: 0.6, a: 1 }, trail = { r: [20, -26], g: [42, 34], L: 96, open: 0.65, a: 0.95 }, gone = { r: [74, -30], g: [98, 30], L: 70, open: 0.2, a: 0 };
    const bud = { r: [72, -50], g: [108, 50], L: 74, open: 0.4, a: 1 }, low = { r: [-10, -34], g: [190, 34], L: 84, open: 0.7, a: 1 }, shutUp = { r: [86, -24], g: [94, 24], L: 96, open: 0.3, a: 1 };
    const seq = [[CARRY.open, shut], [CARRY.beat - 0.16, bud], [CARRY.beat + 0.04, low], [CARRY.top, shutUp], [CARRY.wide, { r: [48, -112], g: [132, 112], L: 128, open: 1, a: 1 }], [CARRY.wide + 0.3, hold], [CARRY.fold, hold], [CARRY.dive, fold], [CARRY.dive + 0.12, dive], [CARRY.land, dive], [CARRY.land + 0.3, trail], [CARRY.still + 0.1, { r: [64, -60], g: [108, 60], L: 96, open: 0.8, a: 0.9 }], [CARRY.clink, gone]];
    for (let i = 1; i < seq.length; i++) if (s < seq[i][0]) { const k = (s - seq[i - 1][0]) / (seq[i][0] - seq[i - 1][0]); return mix(seq[i - 1][1], seq[i][1], i === 1 ? easeOut(k) : smooth(k)); }
    return gone;
  }

  // ---------------------------------------------------------------- the parts
  for (const n of ['chWings', 'chWeave', 'chGust', 'chGlow']) FX_FLOOR.add(n);
  Object.assign(FX_KINDS, {
    // the gold sword through them: a needle of light out the far side
    fsPin(q, e, u, dt) {
      const L = 34 * easeOut(Math.min(1, dt / 0.07)), f = smooth((u - 0.35) / 0.65);
      streak(q, [[e.x - e.dir * 10, e.y, 1.8], [e.x + e.dir * L * 0.6, e.y, 1.5], [e.x + e.dir * L, e.y, 0.3]], TG, f);
      embers(q, dt, 12, e.x + e.dir * 8, e.y, TG, e.seed, { an: e.dir > 0 ? 0 : PI, fan: 1.4, spd: 130, life: 0.4 });
    },
    // his own sword dragged along it: a white-hot point running from its guard to its tip, throwing a sheet of sparks up and
    // back that fall, bounce once on the floor and go out
    fsGrind(q, e, u, dt) {
      const run = e.run, k = clamp(dt / run, 0, 1), hx = lerp(e.x0, e.x1, k * k), hy = lerp(e.y0, e.y1, k * k);
      if (dt < run + 0.05) { skNeedle(q, hx, hy, 0, 11, 1.6, '#ffe9a0'); skNeedle(q, hx, hy, PI / 2, 9, 1.6, '#ffe9a0'); skNeedle(q, hx, hy, PI / 4, 6, 1.4, '#ffffff'); dot(q, hx - 1, hy - 1, '#ffffff', 3); }
      for (let i = 0; i < 64; i++) {
        const b = i / 64 * run, d = dt - b, L = 0.28 + 0.5 * hash2(i, e.seed, 1); if (d < 0 || d > L) continue;
        const s = (b / run) * (b / run), x0 = lerp(e.x0, e.x1, s), y0 = lerp(e.y0, e.y1, s), an = PI + (hash2(i, e.seed, 2) - 0.25) * 1.5, v = 90 + 190 * hash2(i, e.seed, 3);
        const vx = Math.cos(an) * v * e.dir * (i % 4 === 0 ? -0.7 : 1), vy = -Math.abs(Math.sin(an) * v) - 50 * hash2(i, e.seed, 4), g = 520;
        const P = dd => { let x = x0 + vx * dd, y = y0 + vy * dd + g * dd * dd / 2; if (y > e.fy) { const tb = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (e.fy - y0)))) / g, r = dd - tb, w = (vy + g * tb) * 0.35; x = x0 + vx * tb + vx * 0.5 * r; y = e.fy - Math.max(0, w * r - g * r * r / 2); } return [x, y]; };
        const c = (i % 3 ? TG : TR)[d < L * 0.3 ? 0 : d < L * 0.6 ? 1 : 2], p = P(d), p1 = P(Math.max(0, d - 0.022)), n = Math.max(1, Math.round(Math.hypot(p[0] - p1[0], p[1] - p1[1])));
        for (let j = 0; j <= n; j++) dot(q, lerp(p1[0], p[0], j / n), lerp(p1[1], p[1], j / n), c);
      }
    },
    // ripped out: a crescent thrown up (gold), or down (red, e.down), and the wound it leaves burning open
    fsOpen(q, e, u, dt, t) {
      const k = easeOut(Math.min(1, dt / 0.11)), f = smooth((u - 0.35) / 0.65), d = e.dir, m = a => d > 0 ? a : 180 - a;
      if (e.down) streak(q, arc(e.x - d * 26, e.y, 44 + 8 * u, m(96), m(lerp(96, -48, k)), 5), TR, f); else streak(q, arc(e.x - d * 26, e.y, 44 + 8 * u, m(-44), m(lerp(-44, 100, k)), 5), TG, f);
      const w = 15 * k * (1 - smooth((u - 0.4) / 0.6));
      if (w > 0.5) { const G = heat(Math.round(e.x - 30), Math.round(e.y - 62), 60, 84); G.line(e.x - d * 4, e.y - w, e.x + d * 3, e.y, 1, 3.6, 0.9); G.line(e.x + d * 3, e.y, e.x - d * 2, e.y + w * 0.8, 3.6, 1, 0.9); G.burn(q, e.down ? RED : GOLD, 26 * (1 - u), t, e.seed, 0, 0.8); }
      embers(q, dt, 18, e.x, e.y, TR, e.seed, { an: -PI / 2, fan: 1.6, spd: 170, life: 0.6 }); embers(q, dt, 12, e.x, e.y + 4, TG, e.seed + 9, { spd: 120, life: 0.5 });
    },
    // a match struck: one hard spark between the two blades, then a single tall flame standing there, gold inside red, that
    // leans, gutters and goes out with a thread of smoke
    finMatch(q, e, u, dt, t) {
      if (dt < 0.14) { const r = 26 * easeOut(dt / 0.05) * (1 - dt / 0.16); for (let i = 0; i < 4; i++) skNeedle(q, e.x, e.y - 8, i * PI / 4 + 0.2, Math.max(1, r * (i % 2 ? 0.6 : 1)), 1.8, i % 2 ? '#ffe9a0' : '#ffffff'); }
      const up = easeOut(clamp((dt - 0.05) / 0.16, 0, 1)), out = smooth((dt - e.life * 0.62) / (e.life * 0.2)), h = 66 * up * (1 - 0.8 * out) * (1 + 0.05 * Math.sin(t * 23)), lean = Math.sin(t * 5 + 1) * 4 * up;
      if (h > 3 && out < 1) {
        const tear = (G, w, hh, v) => { for (let i = 0; i < 16; i++) { const s = i / 15, r = w * Math.sin(PI * Math.pow(s, 0.62)) * (1 - 0.25 * s); G.line(e.x + lean * s * s, e.y + 8 - hh * s, e.x + lean * s * s, e.y + 6 - hh * s, Math.max(0.8, r), Math.max(0.8, r), v * (1 - 0.35 * s)); } };
        const G = heat(Math.round(e.x - 34), Math.round(e.y - 112), 68, 126); tear(G, 10, h, 0.66 * (1 - out)); G.burn(q, RED, 26, t, e.seed, 0, 0.65);
        const K = heat(Math.round(e.x - 20), Math.round(e.y - 70), 40, 84); tear(K, 5, h * 0.6, 0.95 * (1 - out)); K.burn(q, GOLD, 12, t, e.seed + 3, 0, 0.4);
      }
      embers(q, dt - 0.02, 26, e.x, e.y - 8, TG, e.seed, { spd: 190, life: 0.5, g: 200 });
      const sm = dt - e.life * 0.66;
      if (sm > 0) for (let i = 0; i < 46; i++) { const a = i / 46 * Math.min(1, sm * 2.4), y = e.y - 4 - a * 62; if (bayer(i, 3) < smooth((u - 0.82) / 0.18)) continue; q.globalAlpha = 0.55 * (1 - a); dot(q, e.x + Math.sin(a * 9 - t * 3) * 6 * a, y, '#9a8e96', a < 0.4 ? 1 : 2); }
      q.globalAlpha = 1;
    },

    // ---- Carry It Home
    // a cut through one of them: one flat stroke of fire in that sword's colour
    chCut(q, e, u, dt) {
      const L = (e.big ? 46 : 32) * easeOut(Math.min(1, dt / 0.07)), f = smooth((u - 0.3) / 0.7), s = hash2(e.seed, 2, 3) * 0.5 - 0.25 + (e.gold ? 0.3 : -0.2), T = e.gold ? TG : TR;
      streak(q, [[e.x - L, e.y + L * s, 0.4], [e.x, e.y, e.big ? 3.4 : 2.4], [e.x + L, e.y - L * s, 0.4]], T, f);
      embers(q, dt, e.big ? 18 : 10, e.x, e.y, T, e.seed, { spd: 150, life: 0.5 });
    },
    // the charge: a ring of low fire at his feet, red, then gold, as he draws them apart
    chGlow(q, e, u, dt, t) {
      const b = body(e.v, t), k = Math.sin(PI * u), G = heat(Math.round(b.x - 34), Math.round(b.y - 46), 68, 56);
      for (let a = 0; a < 18; a++) { const s = a / 18 * TAU, X = b.x + Math.cos(s) * 18 * (1 - 0.2 * u), Y = b.y + Math.sin(s) * 5; G.line(X, Y - 1, X, Y, 2, 2, 0.75 * k); }
      G.burn(q, e.gold ? GOLD : RED, 20 * k + 4, t, e.seed, 0, 0.9);
    },
    // his wings, the whole time they are out (wingsAt)
    chWings(q, e, u, dt, t) {
      const W = wingsAt(t - e.T0); if (!W) return;
      const b = body(e.v, t), y = b.y - 25;
      drawWing(q, wing(b.x + 2, y, W.r[0], W.r[1], W.L, W.open), RED, TR, t, 11, W.a, 14 + 8 * W.open);
      drawWing(q, wing(b.x - 2, y, W.g[0], W.g[1], W.L, W.open), GOLD, TG, t, 23, W.a, 14 + 8 * W.open);
    },
    // the beat: the wind off them rolls out along the floor in low curls, taking dust and embers with it
    chGust(q, e, u, dt) {
      const f = smooth((u - 0.5) / 0.5);
      for (let s = 0; s < 2; s++) for (let i = 0; i < 5; i++) {
        const d = s ? 1 : -1, r = (40 + 230 * easeOut(u)) * (0.45 + 0.14 * i), x = e.x + d * r, y = e.y - 2 + (i - 2) * 5, w = 22 + 14 * u, h = 13 * (1 - 0.6 * u) + 3, p = [];
        for (let j = 0; j <= 14; j++) { const a = j / 14 * 4.4; p.push([x + d * (Math.sin(a) * w * 0.4 * (1 - j / 26) - j * 1.3), y - (1 - Math.cos(a)) * h * 0.5 * (1 - j / 30), 1.1 * (1 - j / 15)]); }
        streak(q, p, i % 2 ? TG : TR, Math.max(f, 0.35));
      }
      embers(q, dt, 46, e.x, e.y - 4, TG, e.seed, { an: PI, fan: 0.9, spd: 330, life: 0.9, g: -10 }); embers(q, dt, 26, e.x, e.y - 4, TR, e.seed + 5, { an: 0, fan: 0.9, spd: 260, life: 0.9, g: -10 });
    },
    // the two fires he leaves behind him as he comes down through them: they wind round each other, and at the end run
    // together into the middle
    chWeave(q, e, u, dt, t) {
      const s = t - e.T0, b = body(e.v, t), x1 = e.x1, x0 = s < CARRY.land ? Math.min(x1, b.x + 8) : e.x0, pull = smooth(clamp((s - CARRY.meet) / (CARRY.bird - CARRY.meet + 0.1), 0, 1));
      const a = 1 - smooth((s - CARRY.bird + 0.02) / 0.15); if (a <= 0 || x1 - x0 < 4) return;
      const X = x => lerp(x, e.cx, pull), ph = t * 4.4, X0 = Math.round(X(x0) - 14), X1 = Math.round(X(x1) + 14);
      for (const [pal, o, sd] of [[RED, 0, 5], [GOLD, PI, 9]]) {
        const G = heat(X0, Math.round(e.y - 92), X1 - X0, 112); let p = null;
        for (let x = x0; x <= x1; x += 4) {
          const n = (x - x0) / Math.max(1, x1 - x0), rise = Math.max(0, (x - e.x1 + 70) / 70), amp = (9 + 3 * Math.sin(x * 0.03)) * (1 - 0.5 * pull) * Math.min(1, n * 5 + 0.1);
          const c = [X(x), e.y - 20 - rise * rise * 46 * (1 - pull) + Math.sin(x * 0.055 + ph + o) * amp, 1.6 + 1.5 * Math.sin(PI * clamp(n, 0.06, 0.94)) + 2.5 * pull];
          if (p) G.line(p[0], p[1], c[0], c[1], p[2], c[2], 0.8 * a); p = c;
        }
        G.burn(q, pal, 14 + 16 * pull, t, sd, 0, 0.85);
      }
    },
    // and they go up as one bird, red on one side and gold on the other: wings down as it lifts, one great beat, and it
    // comes apart into feathers
    chBird(q, e, u, dt, t) {
      const K = CARRY.blast - CARRY.bird, up = easeOut(clamp(dt / K, 0, 1)), after = Math.max(0, dt - K), k2 = clamp(after / 0.5, 0, 1), a = Math.min(1, dt / 0.1) * (1 - smooth(clamp((after - 0.26) / 0.34, 0, 1)));
      if (after > 0) { embers(q, after, 60, e.x, e.y - 98, TR, 71, { spd: 300, life: 0.9, g: 40 }); embers(q, after, 60, e.x, e.y - 98, TG, 72, { spd: 340, life: 0.9, g: 40 }); }
      if (a <= 0.02) return;
      const x = e.x, y = e.y - 24 - 74 * up - 46 * easeOut(k2), flap = dt < K ? lerp(-58, 66, smooth(dt / K)) : lerp(66, 8, easeOut(clamp(after / 0.16, 0, 1))), L = 128 * (0.45 + 0.55 * up), open = 0.35 + 0.65 * up;
      drawWing(q, wing(x - 4, y, 180 - flap, 92, L, open), RED, TR, t, 31, a, 26);
      drawWing(q, wing(x + 4, y, flap, -92, L, open), GOLD, TG, t, 37, a, 26);
      // the body, neck, head and beak, and three long tail feathers
      const G = heat(Math.round(x - 40), Math.round(y - 62), 80, 150), hx = x - 7, hy = y - 33;
      G.line(x, y + 13, x, y - 8, 3, 8, 0.9 * a); G.line(x, y - 8, hx + 4, hy + 6, 7, 4, 0.95 * a); G.line(hx + 4, hy + 6, hx, hy, 4, 4.5, a);
      G.line(hx, hy, hx - 12, hy + 3, 3, 0.6, 0.95 * a); for (let i = 0; i < 3; i++) G.line(hx + 3, hy - 2, hx + 8 + i * 5, hy - 13 + i * 5, 1.8, 0.6, 0.8 * a, 0.5 * a);
      for (const j of [-1, 0, 1]) { const sw = Math.sin(t * 6 + j) * 5; G.line(x + j * 3, y + 10, x + j * 13 + sw * 0.4, y + 40, 3, 2.4, 0.8 * a, 0.6 * a); G.line(x + j * 13 + sw * 0.4, y + 40, x + j * 18 + sw, y + (j ? 62 : 74), 2.4, 1, 0.6 * a, 0.4 * a); }
      G.burn(q, BLAZE_C01_RGBA, 16, t, 41, 0, 0.6);
      if (a > 0.4) { dot(q, hx - 3, hy - 2, '#3a0a08', 2); dot(q, hx - 3, hy - 2, '#ffffff'); }
    },
    // its feathers coming down, rocking from side to side, each lit along its edge; where one lands it glows and goes out
    chFeathers(q, e, u, dt) {
      for (let i = 0; i < 34; i++) {
        const d = dt - 0.1 * hash2(i, 3, e.seed), v = (26 + 26 * hash2(i, 4, e.seed)) * 1.6, x0 = e.x + (hash2(i, 5, e.seed) - 0.5) * 300, h = 90 + 90 * hash2(i, 6, e.seed), fy = e.y + (hash2(i, 7, e.seed) - 0.5) * 34; if (d < 0) continue;
        const go = easeOut(Math.min(1, d / 0.5)), w = d * 2.3 + i, y = Math.min(fy, lerp(e.y - 110, fy - h, go) + v * d), down = y >= fy, x = lerp(e.x, x0, go) + Math.sin(w) * 9, T = i % 2 ? TG : TR;
        const f = Math.max(smooth((u - 0.75) / 0.25), clamp((d - h / v) / 0.5, 0, 1)); if (f >= 1) continue;
        const an = down ? 0 : Math.cos(w) * 0.8, c = Math.cos(an), s = Math.sin(an);
        for (let j = -4; j <= 4; j++) { const X = x + c * j, Y = y + s * j; if (bayer(Math.round(X) & 1023, (Math.round(Y) + i) & 1023) < f) continue; dot(q, X, Y, j === -4 ? T[3] : T[1]); if (Math.abs(j) < 2) { dot(q, X - s, Y + c, T[2]); dot(q, X + s, Y - c, T[0]); } else dot(q, X - s, Y + c, T[3]); }
      }
    },
  });

  // ================================================================ when each plays
  const act0 = HeroFx.act, land0 = HeroFx.land;
  HeroFx.act = function (V, a, t, due, dir, strike) {
    act0.apply(this, arguments);
    if (a.actor.kind !== 'hero') return;
    if (a.id === 'carryHome') {
      const T = a.t0, v = V.of(a.actor), at = (k, s, f) => { if (t >= T + s && due('ch' + k, T + s)) f(T + s); }, on = i => !(a.done && i >= a.bi);
      at('r', 0.1, t0 => { Fx.kind('chGlow', { v, t0, life: 0.45, seed: 3 }); Sfx.play('ignite', 0.02); });
      at('g', 0.28, t0 => { Fx.kind('chGlow', { v, t0, life: 0.45, seed: 8, gold: true }); Sfx.play('chRing', 0.04); });
      at('o', CARRY.top - 0.02, () => Sfx.play('chOpen'));
      at('w', CARRY.open, t0 => { Fx.kind('chWings', { v, T0: T, t0, life: CARRY.clink - CARRY.open }); Sfx.play('ignite'); V.lights.push({ x: CARRY_POS.ux, y: CARRY_POS.my - 130, r: 130, col: [255, 170, 90], a: 0.4, t0: T + CARRY.top, life: CARRY.dive - CARRY.top }); });
      if (on(3)) at('d', CARRY.dive, () => Sfx.play('rvDash', 0.02));
      if (on(4)) at('v', CARRY.pass - 0.16, t0 => Fx.kind('chWeave', { v, T0: T, x0: CARRY_POS.hx + 34, x1: CARRY_POS.bx - 6, cx: CARRY_POS.mx, y: CARRY_POS.my, t0, life: CARRY.bird - CARRY.pass + 0.5 }));
      if (on(4)) at('s', CARRY.land, t0 => { Sfx.play('brSkid'); Fx.dust({ x: CARRY_POS.hx + 40, y: CARRY_POS.hy, dir: 1, n: 9, t0 }); });
      if (on(5)) at('c', CARRY.clink, t0 => { Sfx.play('chRing'); const b = body(v, t0); Fx.sparks({ x: b.x - 8, y: b.y - 32, dx: 0, dy: -1, n: 12, speed: 110, t0, tones: ['#ffffff', '#ffe9a0', '#ff9a3a'] }); Fx.kind('flare', { x: b.x - 8, y: b.y - 32, r: 13, ang: 30, life: 0.2, t0 }); });
      if (on(5)) at('b', CARRY.bird, t0 => { Fx.kind('chBird', { x: CARRY_POS.mx, y: CARRY_POS.my, t0, life: CARRY.blast - CARRY.bird + 0.95 }); Sfx.play('chCry'); V.lights.push({ x: CARRY_POS.mx, y: CARRY_POS.my - 70, r: 190, col: [255, 190, 110], a: 0.5, t0, life: 1.0 }); });
    }
    if (a.id === 'flintSteel') {
      const b = a.blows[1], run = 0.15;          // (it starts as the one blade lands on the other, and reaches the point as the blow lands)
      if (!(a.done && a.bi <= 1) && t >= b.L - 0.12 && due('fsGr', b.L - 0.12)) {
        const st = V.strikeAt(a), c = V.contactAt(a);
        Fx.kind('fsGrind', { x0: st.x + dir * 18, y0: st.y - 14, x1: c.x + dir * 4, y1: st.y - 14, fy: st.y + 1, dir, run, t0: b.L - 0.12, life: 0.95, seed: 17 });
        Sfx.play('fsScrape');
      }
    }
  };
  HeroFx.land = function (V, e) {
    const a = e.act, d = e.blow.def, g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, mine = a.actor.kind === 'hero';
    if (mine && a.id === 'carryHome') {
      const U = this.ult; if (U && U.a === a) U.dmg += e.dmg + (e.splash || []).reduce((n, s) => n + s.dmg, 0);
      const i = e.blow.i, foes = [a.target].concat((e.splash || []).map(s => s.unit));
      if (i < 2) foes.forEach((u, k) => Fx.kind('chCut', { x: u.x, y: u.y - 24, gold: i === 1, t0: T, life: 0.36, seed: 5 + k + i * 7 }));
      if (i === 2) foes.forEach((u, k) => Fx.kind('fsOpen', { x: u.x, y: u.y - 24, dir: 1, down: true, t0: T, life: 0.5, seed: 13 + k }));
      if (i === 3) { Fx.kind('chGust', { x: CARRY_POS.bx, y: CARRY_POS.by, t0: T, life: 0.75, seed: 6 }); V.shake = { t0: T, amp: 4 }; Fx.dust({ x: CARRY_POS.bx, y: CARRY_POS.by, dir: -1, n: 12, t0: T }); }
      if (i === 4) { foes.forEach((u, k) => { for (const g of [0, 1]) Fx.kind('chCut', { x: u.x, y: u.y - 22 - g * 5, gold: !!g, big: true, t0: T + g * 0.13, life: 0.46, seed: 31 + k + g * 9 }); }); V.shake = { t0: T, amp: 5, dir: -1, len: 0.3 }; }
      if (i === 5) { Fx.kind('chFeathers', { x: CARRY_POS.mx, y: CARRY_POS.my, t0: T + 0.16, life: 1.75, seed: 4 }); foes.forEach((u, k) => Fx.kind('finFlare', { x: u.x, y: u.y, h: 44, hitBehind: u, t0: T + 0.03 * k, life: 0.9, seed: 3 + k })); V.shake = { t0: T, amp: 7 }; Sfx.play('ultBoom'); }
      return;
    }
    land0.apply(this, arguments);
    if (!mine || a.id !== 'flintSteel') return;
    const c = V.contactAt(a), dir = V.dirOf(a.actor), st = V.strikeAt(a);
    if (e.blow.fin) { Fx.kind('finMatch', { x: c.x + dir * 3, y: st.y - 22, t0: T + 0.01, life: 1.35, seed: 7 }); Sfx.play('chRing'); return; }
    if (!hit) return;
    if (d.fs === 1) { Fx.kind('fsPin', { x: c.x, y: st.y - 13, dir, t0: T, life: 0.4, seed: 5 }); Sfx.play('rvGlint'); }
    if (d.fs === 2) V.lights.push({ x: c.x, y: st.y - 14, r: 46, col: [255, 190, 110], a: 0.2, t0: T - 0.02, life: 0.25 });
    if (d.fs === 3) { Fx.kind('fsOpen', { x: c.x, y: st.y - 18, dir, t0: T, life: 0.55, seed: 9 }); Sfx.play('ignite', 0.02); V.shake = { t0: T, amp: 3.5, dir, len: 0.25 }; }
  };

  // the mark on his presses: the two blades crossed, struck together
  if (typeof PRESS_ART !== 'undefined' && typeof HERO_ICON !== 'undefined') {
    PRESS_ART.hTwo = 'r.........y/.r.......y./..r.....y../...r.w.y.../....www..../...wwwww.../....www..../...y.w.r.../.oy.....ro./..o.....o../.o.o...o.o.';
    HERO_ICON.flintSteel = 'hTwo';
  }

  // ---- sounds
  Object.assign(SOUNDS, {
    // steel dragged down steel
    fsScrape(S, t) { S.scrape(t, { dur: 0.17, f0: 2600, f1: 6400, q: 3, gain: 0.2, flutter: 60, peak: 0.6 }); S.burst(t, { dur: 0.04, f: 5200, type: 'highpass', gain: 0.2 }); S.burst(t + 0.15, { dur: 0.22, f: 6000, type: 'highpass', gain: 0.07 }); },
    // the two blades touched together
    chRing(S, t) { for (const [f, g, d] of [[1760, 0.1, 0.9], [2637, 0.07, 0.7], [4186, 0.035, 0.4]]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 0.998, gain: g }); S.burst(t, { dur: 0.02, f: 5000, type: 'highpass', gain: 0.16 }); },
    // wings opening; one beat of them; the fall; the bird
    chOpen(S, t) { S.fire(t, { dur: 1.0, f0: 180, fp: 1900, f1: 600, gain: 0.28, attack: 0.4, peak: 0.55, lick: 6 }); S.swish(t, { dur: 0.9, f0: 160, fp: 900, f1: 420, q: 0.7, gain: 0.2, peak: 0.6 }); },
    chBeat(S, t) { S.swish(t, { dur: 0.42, f0: 90, fp: 620, f1: 130, q: 0.6, gain: 0.5, peak: 0.7 }); S.thump(t + 0.28, { f0: 90, f1: 34, dur: 0.4, gain: 0.5 }); },
    chDive(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 2600, f1: 700, q: 0.8, gain: 0.34, peak: 0.6 }); },
    chCry(S, t) { S.fire(t, { dur: 1.0, f0: 250, fp: 2600, f1: 500, gain: 0.3, attack: 0.3, peak: 0.45, lick: 7 }); for (const [f, d0] of [[880, 0.02], [1318, 0.08]]) S.tone(t + d0, 0.5, { type: 'triangle', f0: f, f1: f * 1.5, gain: 0.06, attack: 0.08 }); },
  });
})();
