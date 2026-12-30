'use strict';
// AREAS 1 TO 3, AGAIN: the Giant's Hands (docs/plan/90-areas-1-to-3-again.md). Loaded last. Rules: hands-moves.js; bodies: hands.js; the rest: hands-fx.js, hands-fx2.js.
//
// Their bodies, the way they move, Written Stone, both Covers, the Fist's picture, their coming and their going stay as they are.
// What was missing is that the ground feels it. To this hand the ground is what a tablecloth is to ours, so everything it does to it is a print: deep and dark, with a lip that leans away and catches the light of the wound.
// The other hand writes, and what it's written turns into the thing: strokes that come down as water, a line that lets the ground go, chains in a pattern like a children's string game.

for (const id of ['hndDrum', 'hndFlick', 'hndHammer', 'hndSweep', 'hndPinch', 'hndWalk', 'hndPoint', 'hndRain', 'hndCradle', 'hndFist', 'hndSq1', 'hndSq2', 'hndSq3', 'hndClap']) FOE_SHAPES[id] = () => {};
const REHD = { e: ['#0b0710', '#20151f', '#3b2830', '#604440', '#8e6a54'], lit: '#cc7c4c', v: ['#0f0a26', '#2a2058', '#4b4694', '#878ad0', '#ced2f8'], i: ['#07070b', '#1b1d28', '#343847', '#5c6274', '#98a0ae'], ru: ['#0c0707', '#2d1914', '#54301f', '#86512f', '#b88454'] };

// Hammer hangs in the picture, in front of the wound, with its knuckles turning down; and it falls from there
for (const k in HND_P.R) { if (/^hdHighB/.test(k)) hndPose('R', k, HND_FIST(322, 66, { lit: 1, w: [430, 2], rot: 30, ay: -190, eye: 1.7 })); else if (/^hdHigh/.test(k)) hndPose('R', k, HND_FIST(336, 92, { lit: 0.7, w: [448, 36], rot: 14, ay: -170 })); else if (/^hdPiHigh/.test(k)) hndPose('R', k, HND_PIN(250, 194, 9, { lit: 0.9, eye: 1.7, rot: 8, ay: -60 })); }
{
  const L = HND_LIVE, h0 = L.hndHammer, s0 = L.hndSweep, c0 = L.hndCradle;
  // whoever is under it stands in front of it: you see who it was
  L.hndHammer = function (v, p, T, a, t) { h0.apply(this, arguments); const b = a.blows[0], c = b && hndAim(v, b, a); if (c && T > b.L - 0.2 && T < b.L + 1) v.ord = { t, y: c.y - 6 }; if (b && T > a.t0 + 1.2 && T < b.L - 0.2) { const k = hndK(T, a.t0 + 1.2, b.L - 0.2), z = Math.sin(T * 50) * 1.3 * k; p.mx += z; p.y0 += z * 0.7; p.x1 += z * 0.6; } };
  L.hndSweep = function (v, p, T, a, t) { s0.apply(this, arguments); v.ord = { t, y: 160 }; };
  // the last of the chains: they're held up in the middle of all of it for a beat
  L.hndCradle = function (v, p, T, a, t) { if (c0) c0.apply(this, arguments); const B = a.blows, b = B.length > 1 && B[B.length - 1], tv = b && View.of(b.tgt || a.target), s = b ? t - b.L : -1; if (tv && s > 0 && s < 0.5 && !(b.key === 'dodge' && b.grade && b.grade !== 'miss')) tv.lift = (tv.lift || 0) - Math.round(22 * Math.min(1, s / 0.05) * (1 - Math.pow(clamp((s - 0.22) / 0.26, 0, 1), 2))); };
  // after each clap they spring open a hand's breadth, so there's somebody to see
  const g0 = hndClapAt; hndClapAt = function (a, T, v) { const r = g0(a, T, v); for (const b of a.blows) { const s = T - b.L; if (s > 0.03 && s < 0.6) r.gap = Math.max(r.gap, 0.36 * smooth(hndK(s, 0.03, 0.12))); } return r; };
}
// (nothing goes on in there but the crack in the palm, at each blow of Crush)
ART.handR.cineDark = (V, a, t) => { if (!a || a.id !== 'hndSq3') return 0; let k = 0; for (const b of a.blows) { const s = t - b.L; if (s > 0 && s < 0.6) k = Math.max(k, 0.34 * (1 - s / 0.6)); } return k; };

// ================================================================ prints
// The first drumbeat needs both the stage palette and the large paint
// buffer. Use the chosen field, before the intro clock starts. These direct
// draws have no fight events, audio, camera shake or queued particles.
function hdPrepare() {
  if (typeof document === 'undefined' || !Stage.bg) return;
  const T = RE_G();
  // Hammer always leaves the same large pit. Build its noise pattern
  // once for this floor, without drawing it or deciding where it lands.
  hdPrint(null, { R: 92, seed: 3 }, 0, true);
  if (hdPrepare.ready) return;
  const canvas = document.createElement('canvas');
  canvas.width = 160; canvas.height = 128;
  const q = canvas.getContext('2d'), base = { x: 80, y: 92, dir: -1, seed: 3 };
  const sample = (draw, options) => draw(q, { ...base, ...options }, 0.15, 0.12, 0.12);
  sample(FX_KINDS.reHdHole, { r: 19 });
  sample(FX_KINDS.reHdLip, { r: 19, H: 30 });
  sample(FX_KINDS.reHdRim, { R: 38, H: 24, n: 3, a0: 1.04, a1: 1.96 });
  sample(FX_KINDS.reLoose, { T, w: 19, h: 46, n: 7, r: 3 });
  sample(FX_KINDS.gaSkirt, { T, R: 25 });
  sample(FX_KINDS.reBreak, { T, R: 20 });
  hdPrepare.ready = true;
}

// a piece of the floor stood up on end. a, b: its foot, c, d: its top (c over b)
const hdSlab = (q, a, b, c, d, t, sd, lit) => {
  const E = REHD.e, G = RE_G(), W = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const H = Math.max(6, (Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2);
  const n = Math.ceil(Math.max(W, Math.hypot(c[0] - d[0], c[1] - d[1])) * 1.5), m = Math.ceil(H * 1.4);
  const S = Math.min(0.6, 15 / H), gm = 3.2 / H, z0 = 1 - S - gm, L = b[0] < a[0] ? 1 : 0;
  // Keep the original row order where samples overlap. The two edges and
  // the broken rim depend on the column alone, even as the slab rises.
  const offset = hash2(sd, 3, 1) * 14, cols = [];
  for (let x = 0; x <= n; x++) {
    const u = x / n;
    cols.push({ u, w: Math.abs(u - L), edge: Math.min(u, 1 - u) * W,
      lip: 1 - gm * (0.7 + 1.1 * hash2(Math.floor(u * W / 2), 1, sd)),
      ax: lerp(a[0], b[0], u), ay: lerp(a[1], b[1], u), bx: lerp(d[0], c[0], u), by: lerp(d[1], c[1], u) });
  }
  for (let y = 0; y <= m; y++) {
    const v = y / m;
    const left = v > z0 ? 0 : (9 - 4 * v) * Math.max(0, A2FX.vn(v * H * 0.16 + 5, 3, sd + 2) - 0.12);
    const right = v > z0 ? 0 : (9 - 4 * v) * Math.max(0, A2FX.vn(v * H * 0.16 + 5, 7, sd + 2) - 0.12);
    for (const col of cols) {
      const { u, w } = col, e = col.edge - (u < 0.5 ? left : right);
      if (e < 0) continue;
      let c0 = E[0];
      if (e >= 0.9) {
        const k = A2FX.vn(u * W * 0.13 + 9, v * H * 0.15 + 9, sd);
        if (v > col.lip) c0 = v > 1 - 1.4 / H ? G[3] : k > 0.55 ? G[2] : G[1];
        else if (v > z0 + 0.05 * (k - 0.5)) {
          const b0 = u * W + offset + (v - z0) * H * 0.25;
          const seam = ((b0 % 17) + 17) % 17 < 1.3 || Math.abs((v - z0) * H - S * H * 0.52) < 0.7;
          c0 = seam ? E[0] : G[clamp(Math.round(1.1 + (w < 0.3 ? 1 : w > 0.72 ? -0.8 : 0) + (k - 0.5) * 1.3), 0, 3)];
        } else if (v >= 0.1) {
          const grain = A2FX.vn(u * W * 0.03 + 9, v * H * 0.24 + u * 2.5 + 9, sd + 5);
          c0 = E[clamp(Math.round(t - 0.25 + 0.7 * (0.5 - w) * 2 + 2.1 * (grain - 0.5) + (hash2(Math.floor(u * W * 0.5), Math.floor(v * H * 0.6), sd) - 0.5) * 0.5), 0, 4)];
        }
      }
      fxPx(q, Math.round(lerp(col.ax, col.bx, v)), Math.round(lerp(col.ay, col.by, v)), c0);
    }
  }
  for (let i = 0; i <= n; i++) {
    const col = cols[i], x = Math.round(lerp(col.ax, col.bx, 1)), y = Math.round(lerp(col.ay, col.by, 1));
    fxPx(q, x, y - 1, E[0]);
    if (lit && i % 7 < 5) fxPx(q, x, y, REHD.lit);
  }
};
// it comes up in a jolt, and goes down again in pieces: how much of it there is
const hdUp = (dt, u, i = 0) => easeOut(clamp((dt + 0.03 - 0.014 * i) / 0.07, 0, 1)) * (1 + 0.1 * Math.sin(clamp((dt - 0.014 * i) / 0.2, 0, 1) * Math.PI)) * (1 - Math.pow(clamp((u - 0.5 - 0.02 * i) / 0.4, 0, 1), 2));
// the print of a fingertip: a deep narrow hole, and the far lip of it pushed up in one thick piece      { x, y, dir, r, H, seed, life }
// Once every slab has finished its rise and before the first one sinks,
// hdUp is constant. Keep just that drawing for the rest of the hold. The
// camera and the layers in front of and behind the slab still move normally.
function hdSettled(draw) {
  const paint = EnPaint.wrap(draw), saved = new WeakMap();
  return function (q, e, u, dt, t) {
    if (!(dt >= 0.23 && u <= 0.5) || !q.canvas || q.globalCompositeOperation !== 'source-over') {
      return paint(q, e, u, dt, t);
    }
    const tones = RE_G();
    let s = saved.get(e);
    if (!s || s.x !== e.x || s.y !== e.y || s.tones !== tones || s.dir !== e.dir || s.seed !== e.seed ||
        s.r !== e.r || s.R !== e.R || s.H !== e.H || s.n !== e.n || s.a0 !== e.a0 || s.a1 !== e.a1) {
      // Match EnPaint's integer origin. The largest rim reaches 1.3 times
      // its radius, with the near slabs leaning out further at the top.
      const c = document.createElement('canvas'), radius = e.R || e.r;
      const wide = Math.ceil(1.35 * radius + 0.6 * e.H) + 8, floor = Math.ceil(0.55 * radius) + 8;
      const high = floor + Math.ceil(1.5 * e.H);
      c.width = wide * 2; c.height = high + floor;
      const x0 = Math.round(e.x) - wide, y0 = Math.round(e.y) - high, g = c.getContext('2d');
      g.translate(-x0, -y0);
      paint(g, e, u, dt, t);
      s = { c, x0, y0, tones, x: e.x, y: e.y, dir: e.dir, seed: e.seed, r: e.r, R: e.R, H: e.H, n: e.n, a0: e.a0, a1: e.a1 };
      saved.set(e, s);
    }
    const smooth = q.imageSmoothingEnabled;
    q.imageSmoothingEnabled = false;
    q.drawImage(s.c, s.x0, s.y0);
    q.imageSmoothingEnabled = smooth;
  };
}
FX_KINDS.reHdLip = hdSettled((q, e, u, dt) => { const n = 3; for (const m of [0, 2, 1]) { const k = hdUp(dt, u, Math.abs(m - 1)), a0 = Math.PI * (1.02 + 0.96 * m / n), a1 = Math.PI * (1.02 + 0.96 * (m + 1.1) / n), h = e.H * k * [0.66, 1, 0.58][m] * (0.86 + 0.28 * hash2(m, 1, e.seed)), p = (a, o) => [e.x + Math.cos(a) * e.r * o, e.y + Math.sin(a) * e.r * 0.42 * o], A = p(a0, 1), B = p(a1, 1), C = p(a1, 1.34), D = p(a0, 1.34), j = 9 * (hash2(m, 2, e.seed) - 0.5) * k; if (h < 2) continue; hdSlab(q, A, B, [C[0] + e.dir * h * 0.16, B[1] - h + j], [D[0] + e.dir * h * 0.16, A[1] - h - j], m > 1 ? 1 : 2, e.seed + m, true); } });
// The prints stay in place for several seconds. Keep adjacent pixels of
// one colour together, then split those runs as the original dither fades.
// Repeated blows use identical prints at different world coordinates.
// Keep only a small number of patterns across attacks and rematches.
const hdPrints = new Map();
function hdPrint(q, e, fade, pit) {
  const r = pit ? e.R : e.r, h = r * (pit ? 0.34 : 0.42), rim = RE_G()[3];
  const key = [pit, r, e.seed, rim].join('|');
  let runs = hdPrints.get(key);
  if (!runs) {
    const V = REHD.v;
    runs = [];
    for (let j = -Math.ceil(h); j <= h; j++) {
      const f = j / h;
      const w = pit
        ? r * Math.pow(Math.max(0, 1 - (j / (h + 1)) ** 2), 0.5) + 3 * (hash2(j, 1, e.seed) - 0.5)
        : r * Math.sqrt(Math.max(0, 1 - (j / (h + 0.5)) ** 2)) * (0.92 + 0.12 * hash2(j, 3, e.seed));
      let row;
      for (let i = -Math.round(w); i <= w; i++) {
        let col;
        if (pit) {
          const n = A2FX.vn(i * 0.07 + 20, j * 0.22 + 20, e.seed);
          col = f > 0.84 ? rim : Math.abs(n - 0.5) < 0.035 ? V[1] : f < -0.5 ? '#07040a' : n > 0.6 ? '#1b121c' : '#100a14';
        } else {
          const ed = w - Math.abs(i), cr = Math.abs(((i * 0.8 + j * 1.9 + 60) % 13) - 6) < 0.9 && f > -0.5;
          col = f > 0.72 || (ed < 2 && f > 0.1) ? rim : f < -0.55 ? '#050308' : cr && ed > 3 ? V[f > 0.2 ? 2 : 1] : '#0b0711';
        }
        if (row && row.col === col) row.end++;
        else runs.push(row = { x: i, y: j, end: i + 1, col });
      }
    }
    if (hdPrints.size >= 16) hdPrints.delete(hdPrints.keys().next().value);
    hdPrints.set(key, runs);
  }
  if (!q) return;
  for (const a of runs) {
    const y = Math.round(e.y + a.y);
    let start = a.x;
    if (fade > 0) for (let x = a.x; x < a.end; x++) {
      if (hash2(x, a.y, 5) >= fade) continue;
      if (x > start) { q.fillStyle = a.col; q.fillRect(Math.round(e.x + start), y, x - start, 1); }
      start = x + 1;
    }
    if (a.end > start) { q.fillStyle = a.col; q.fillRect(Math.round(e.x + start), y, a.end - start, 1); }
  }
}
FX_FLOOR.add('reHdHole');
FX_KINDS.reHdHole = (q, e, u) => hdPrint(q, e, clamp((u - 0.75) / 0.25, 0, 1), false);
// from hole to hole the cracks join up      { x0, y0, x1, y1, seed, life, floor: true }
FX_FLOOR.add('reHdJoin'); FX_KINDS.reHdJoin = (q, e, u, dt) => { const D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), g = clamp(dt / 0.12, 0, 1), o = clamp((u - 0.75) / 0.25, 0, 1), nx = -(e.y1 - e.y0) / D, ny = (e.x1 - e.x0) / D; for (let i = 0; i < D * g; i++) { const z = i / D, b = Math.sin(Math.PI * z), w = 7 * b * (Math.abs(((i / 13 + 9) % 2) - 1) * 2 - 1) * (0.6 + 0.6 * hash2(i / 13 | 0, 1, e.seed)), X = Math.round(lerp(e.x0, e.x1, z) + nx * w), Y = Math.round(lerp(e.y0, e.y1, z) + ny * w), t = hash2(i >> 2, 2, e.seed) > 0.4 ? 3 : 2; if (hash2(i, 3, 4) < o) continue; q.fillStyle = '#08050d'; q.fillRect(X - 1, Y, t, 2); q.fillStyle = RE_G()[3]; q.fillRect(X - 1, Y + 2, t, 1); if (dt < 1.2 && hash2(i, 4, 1) > 0.3 + dt * 0.5) { q.fillStyle = REHD.v[3]; q.fillRect(X, Y, 1, 1); } } };
// pieces stood up one after the other along a line, each by its own numbers      { x, y, dir, L: [[along, wide, high]…], lean, step: how long till the next, lit, seed, life }
FX_KINDS.reHdRow = EnPaint.wrap((q, e, u, dt) => { e.L.forEach(([x, w, h], i) => { const s = dt - (e.step || 0) * i, k = hdUp(s, u, 0), H = h * k, l = (e.lean == null ? 0.35 : e.lean) * H * e.dir, j = 0.16 * w * (hash2(i, 1, e.seed) - 0.3) * k; if (s < -0.03 || H < 2) return; const X = e.x + e.dir * x, Y = e.y + (i % 2 ? 1.5 : 0); hdSlab(q, [X, Y], [X + e.dir * w, Y], [X + e.dir * (w - 1) + l, Y - H + j], [X + e.dir * 2 + l * 0.94, Y - H * 0.9 - j], i % 2 ? 1 : 2, e.seed + i, e.lit !== false); }); });
// the ground all round a fist, stood up and leaning away from it      { x, y, R, H, a0, a1: from where to where (half turns), n, dir, seed, life }
FX_KINDS.reHdRim = hdSettled((q, e, u, dt) => { const n = e.n, I = Array.from({ length: n }, (_, m) => m).sort((a, b) => Math.sin((e.a0 + (e.a1 - e.a0) * a / n) * Math.PI) - Math.sin((e.a0 + (e.a1 - e.a0) * b / n) * Math.PI)); for (const m of I) { const z = m / n, w = 1 + 0.35 * hash2(m, 4, e.seed), a = (e.a0 + (e.a1 - e.a0) * z) * Math.PI, b = (e.a0 + (e.a1 - e.a0) * Math.min(1.04, z + w / n)) * Math.PI, side = 0.72 + 0.42 * e.dir * Math.cos((a + b) / 2), h = e.H * side * (0.62 + 0.62 * hash2(m, 1, e.seed)) * hdUp(dt, u, m % 3), p = (A, o) => [e.x + Math.cos(A) * e.R * o, e.y + Math.sin(A) * e.R * 0.34 * o], A = p(a, 1), B = p(b, 1), C = p(b, 1.3), D = p(a, 1.3), sg = B[0] >= A[0] ? 1 : -1, sh = Math.max(0, h * 0.8 - Math.abs(B[0] - A[0])) / 2 * sg, j = 8 * (hash2(m, 2, e.seed) - 0.5) * hdUp(dt, u, 0); if (h < 2) continue; for (const P of [A, D]) P[0] -= sh; for (const P of [B, C]) P[0] += sh; hdSlab(q, A, B, [C[0], C[1] - h + j], [D[0], D[1] - h - j], Math.cos((a + b) / 2) * e.dir > 0.3 ? 2 : 1, e.seed + m, m % 3 !== 1); } });
FX_FLOOR.add('reHdPit');
FX_KINDS.reHdPit = (q, e, u) => hdPrint(q, e, clamp((u - 0.8) / 0.2, 0, 1), true);
// what's left of the hammer blow till the end: four knuckles      { x, y, life: 90, floor: true }
FX_FLOOR.add('reHdKnuckles'); FX_KINDS.reHdKnuckles = (q, e) => { const G = RE_G(); [[-33, 5, 13], [-11, 1, 15], [12, 0, 15], [34, 4, 12]].forEach(([x, y, r], m) => { for (let j = -5; j <= 5; j++) { const w = Math.round(r * Math.sqrt(1 - (j / 5.6) ** 2)); q.fillStyle = j > 3 ? G[3] : j < -2 ? '#070409' : '#130c17'; q.fillRect(Math.round(e.x + x - w), Math.round(e.y + y + j), 2 * w + 1, 1); if (m && j > -4 && j < 3) { q.fillStyle = G[1]; q.fillRect(Math.round(e.x + x - w), Math.round(e.y + y + j), 2, 1); } } }); };
// the floor pushed along in front of a hand: one wave of earth, steep and hollow on the side it's going to, moss over the top of it      { x, y, dir, W, H, seed, life }
const HD_WAVE = [[-0.62, 0], [-0.36, 0.26], [-0.14, 0.58], [0.08, 0.85], [0.28, 1], [0.48, 0.97], [0.6, 0.8], [0.57, 0.66], [0.42, 0.62], [0.33, 0.42], [0.37, 0.16], [0.5, 0]];
FX_KINDS.reHdCurl = EnPaint.wrap((q, e, u, dt) => { const E = REHD.e, G = RE_G(), k = hdUp(dt, u), H = e.H * k, W = e.W * (0.86 + 0.14 * k), o = clamp((u - 0.66) / 0.34, 0, 1); if (H < 3) return; for (let j = 0; j <= H * 1.02; j++) { const z = j / H, X = []; for (let i = 1; i <= HD_WAVE.length; i++) { const A = HD_WAVE[i - 1], B = HD_WAVE[i % HD_WAVE.length]; if ((A[1] <= z) !== (B[1] <= z)) X.push(lerp(A[0], B[0], (z - A[1]) / (B[1] - A[1]))); } X.sort((a, b) => a - b); for (let m = 0; m + 1 < X.length; m += 2) { const st = 3 * Math.floor(j / 5), l = X[m] * W + 3.4 * (hash2(st, 1, e.seed) - 0.5), r = X[m + 1] * W + 2.6 * (hash2(st, 2, e.seed) - 0.5); for (let i = Math.round(l); i <= r; i++) { const top = HD_WAVE.slice(0, 7), f = i / W; let h = 0; for (let n = 1; n < 7; n++) if (f >= top[n - 1][0] && f <= top[n][0]) h = lerp(top[n - 1][1], top[n][1], (f - top[n - 1][0]) / (top[n][0] - top[n - 1][0])); const dp = (h - z) * H, n = A2FX.vn(i * 0.11 + 30, j * 0.13 + 30, e.seed), P = Math.round(e.x + e.dir * i), Y = Math.round(e.y - j), ms = 3 + 3 * A2FX.vn(i * 0.3, 2, e.seed); if (o > 0 && hash2(P >> 1, Y >> 1, 6) < o * 1.1) continue; const lay = ((dp - 6 + i * 0.22 + 60) % 13), pv = dp > ms && dp < ms + 9 && ((i + 200) % 15) < 12.4, c = dp < 1.2 ? (z > 0.72 ? REHD.lit : G[3]) : dp < ms ? G[dp < 2.6 ? 3 : n > 0.5 ? 2 : 1] : pv ? G[dp < ms + 1.4 ? 2 : n > 0.62 ? 1 : 0] : dp < ms + 9 ? E[0] : lay < 1.4 && n > 0.36 ? E[0] : r - i < 3 && z < 0.7 ? E[0] : n > 0.78 && lay > 5 && lay < 9 ? G[1] : E[clamp(Math.round(2.3 - dp * 0.035 + (n - 0.5) * 1.5 - (i > 0.2 * W ? 0.5 : 0)), 0, 3)]; fxPx(q, P, Y, c); } } } for (let i = 0; i < 5; i++) { const f = 0.42 + 0.034 * i, L = (5 + 9 * hash2(i, 5, e.seed)) * k; for (let j = 0; j < L && !o; j++) fxPx(q, Math.round(e.x + e.dir * (f * W + Math.sin(j * 0.5 + i))), Math.round(e.y - H * 0.63 + j), E[j < L * 0.5 ? 3 : 2]); } });
// stones it had hold of, coming down after them      { x, y, n, h, w, seed, life }
FX_KINDS.reHdRain = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), s = dt - 0.35 * h(1), r = 2 + 3.4 * h(2) * h(2), y0 = e.y - e.h * (0.6 + 0.5 * h(3)), y1 = e.y - 4 + 12 * h(4), v = 60 * s + 360 * s * s; if (s < 0) continue; let y = y0 + v; const f = (Math.sqrt(3600 + 1440 * (y1 - y0)) - 60) / 720; if (s > f) { const b = s - f; y = y1 - Math.max(0, 70 * b - 300 * b * b); if (h(5) < u * 1.5 - 0.6) continue; } enRock(q, e.x + (h(6) - 0.5) * e.w + (s > f ? (h(7) - 0.5) * 40 * Math.min(0.25, s - f) : 0), y, r, s < f ? s * 6 + i : f * 6 + i, RE_G().slice(0, 4), 0, 40 + i); } };
// one flag of the floor lets go and goes up with them, a corner first      { v, x, y, dir, seed, life }
FX_KINDS.reHdFlag = (q, e, u, dt, t) => { const v = e.v, up = Math.min(1, dt / 0.09) * 13 + (v.hndL || 0) * 0.62 + 2 * Math.sin(t * 2.1), o = clamp((u - 0.8) / 0.2, 0, 1), ti = (0.24 + 0.05 * Math.sin(t * 1.7)) * Math.min(1, dt / 0.12) * e.dir, X = v.x + e.dir * 4, Y = e.y - up, G = RE_G(), E = REHD.e; for (let i = -31; i <= 31; i++) { const f = i / 31, h = 6 * Math.pow(Math.max(0, 1 - f * f), 0.35), th = 8 + 7 * (1 - Math.abs(f)) * (0.6 + 0.8 * hash2(i >> 1, 1, e.seed)), y0 = Y - i * ti; for (let j = -h; j < h + th; j++) { if (hash2(i >> 1, Math.round(j) >> 1, 3) < o) continue; const b = j - h, n = hash2(i, Math.round(j), e.seed); q.fillStyle = j < -h + 1 ? REHD.lit : b < 0 ? (n > 0.7 ? G[3] : n > 0.3 ? G[2] : G[1]) : b < 2 ? G[0] : b > th - 2 ? E[0] : ((i + 40) % 15 < 1) ? E[0] : n > 0.86 ? E[4] : E[b < th * 0.5 ? 3 : 2]; q.fillRect(Math.round(X + i), Math.round(y0 + j), 1, 1); } if (i % 11 === 3) for (let j = 0; j < 7 + 5 * hash2(i, 3, 2); j++) { q.fillStyle = E[2]; q.fillRect(Math.round(X + i + Math.sin(j * 0.5 + t * 2) * 1.2), Math.round(y0 + h + th + j - 1), 1, 1); } } };
FX_FLOOR.add('reHdLine'); FX_KINDS.reHdLine = (q, e, u, dt) => { const g = clamp(dt / 0.1, 0, 1), o = clamp((u - 0.55) / 0.45, 0, 1), V = REHD.v; for (let i = 0; i < e.L * g; i++) { const z = i / e.L, X = Math.round(e.x + e.dir * (i - e.L * 0.5)), Y = Math.round(e.y + (i - e.L * 0.5) * 0.09), w = Math.sin(Math.PI * z) * 2.4; if (hash2(i, 1, 9) < o) continue; q.fillStyle = V[0]; q.fillRect(X, Math.round(Y - w) - 1, 1, Math.round(2 * w) + 3); q.fillStyle = V[dt < 0.5 ? 3 : 2]; q.fillRect(X, Math.round(Y - w * 0.5), 1, Math.max(1, Math.round(w))); } };
// round it the rain goes the wrong way      { x, y, R, seed, life }
FX_KINDS.reHdUpRain = (q, e, u, dt) => { for (let i = 0; i < 40; i++) { const h = j => hash2(i, j, e.seed), s = dt * (1 + h(1)) - 0.4 * h(2), y = e.y + 8 * h(3) - 190 * s * s - 40 * s; if (s < 0 || h(4) < u * 1.2 - 0.2) continue; const L = 3 + Math.round(4 * h(5)), X = Math.round(e.x + (h(6) - 0.5) * 2 * e.R), Y = Math.round(y); q.fillStyle = REHD.v[2]; q.fillRect(X, Y, 1, L); q.fillStyle = REHD.v[4]; q.fillRect(X, Y, 1, 2); } };
// iron plates of the palm, bent up round a blade that's gone in      { x, y, dir, n, H, seed, life }
FX_KINDS.reHdPlates = EnPaint.wrap((q, e, u, dt) => { const n = e.n; for (let m = 0; m < n; m++) { const z = (m + 0.5) / n, a = Math.PI * (1.04 + 0.92 * z), k = hdUp(dt, u, m % 3), R = e.H * 0.62, X = e.x + Math.cos(a) * R, Y = e.y + Math.sin(a) * R * 0.32, h = e.H * k * (0.5 + 0.6 * hash2(m, 1, e.seed)) * (1 + 0.3 * e.dir * Math.cos(a)), w = e.H * 0.36 * (0.8 + 0.5 * hash2(m, 2, e.seed)), l = Math.cos(a) * h * 0.62, S = hash2(m, 3, e.seed) > 0.66 ? REHD.ru : REHD.i, j = 6 * (hash2(m, 4, e.seed) - 0.5), P = [[X - w, Y + 2], [X + w, Y + 2], [X + w * 0.9 + l, Y - h * 0.86 + j], [X - w * 0.7 + l, Y - h - j]], at = (f, v) => [lerp(lerp(P[0][0], P[1][0], f), lerp(P[3][0], P[2][0], f), v), lerp(lerp(P[0][1], P[1][1], f), lerp(P[3][1], P[2][1], f), v)]; if (h < 3) continue; rePoly(q, [[P[0][0] - 1, P[0][1] + 1], [P[1][0] + 1, P[1][1] + 1], [P[2][0] + 1, P[2][1] - 1], [P[3][0] - 1, P[3][1] - 1]], S[0]); rePoly(q, P, S[2]); rePoly(q, [at(0.6, 0), at(1, 0), at(1, 1), at(0.5, 1)], S[1]); rePoly(q, [at(0, 0.62), at(0.55, 0.7), at(0.5, 1), at(0, 1)], S[3]); for (let i = 0; i <= 14; i++) { const p = at(i / 14, 1); fxPx(q, Math.round(p[0]), Math.round(p[1]), S[4]); fxPx(q, Math.round(p[0]) + 1, Math.round(p[1]), S[4]); } for (const f of [0.16, 0.5, 0.84]) for (const v of [0.2, 0.84]) { const p = at(f, v); fxPx(q, Math.round(p[0]), Math.round(p[1]), S[4]); fxPx(q, Math.round(p[0]), Math.round(p[1]) + 1, S[0]); } } });
// what's pressed out between two palms: one tall thin sheet of dust and moss, that breaks over at the top      { x, y, dir, H, seed, stones, life }
FX_KINDS.reHdPress = EnPaint.wrap((q, e, u, dt) => { const G = RE_G(), g = easeOut(clamp((dt + 0.03) / 0.12, 0, 1)), o = clamp((u - 0.3) / 0.7, 0, 1), H = e.H * g; for (let j = 0; j < H; j++) { const z = j / e.H, c = Math.pow(clamp((z - 0.6) / 0.4, 0, 1), 1.7), w = (4 + 7 * z + 9 * c) * (1 + 0.9 * o * z) * (0.8 + 0.4 * A2FX.vn(j * 0.09, 1, e.seed)), cx = e.x + e.dir * (30 * c + 6 * z * o) + 2.5 * Math.sin(j * 0.09 + e.seed) * z, Y = Math.round(e.y - j + 26 * c * c + 26 * o * o * z); for (let i = -Math.round(w); i <= w; i++) { const f = i / w * e.dir, n = A2FX.vn(i * 0.28, j * 0.07 + dt * 9, e.seed), n2 = hash2(i, j, e.seed); if (n * 0.75 + n2 * 0.25 < Math.pow(Math.abs(f), 3) * 0.4 + o * 1.05 - 0.05 + z * 0.12) continue; fxPx(q, Math.round(cx + i), Y, f < -0.62 ? REHD.lit : f < -0.2 ? G[n > 0.45 ? 3 : 2] : f < 0.4 ? G[n > 0.6 ? 2 : 1] : G[0]); } } for (let m = 0; m < (e.stones || 0); m++) { const h = i => hash2(m, i, e.seed + 9), s = dt - 0.03 * h(1), X = e.x + (h(2) - 0.4) * 90 * e.dir * s + e.dir * 6, Y = e.y - e.H * (0.4 + 0.6 * h(3)) * Math.min(1, s * 7) - 60 * h(4) * s + 260 * s * s; if (s < 0 || Y > e.y + 4 || h(5) < u * 1.4 - 0.4) continue; enRock(q, X, Y, 2 + 3 * h(6), s * 7 + m, G.slice(0, 4), 0, 60 + m); } });
// its nail: one thin line in the air where it went by, and gone
FX_KINDS.reHdNail = (q, e, u) => { for (let i = 0; i < 118; i++) { const z = i / 118; if (z < u * 1.2 - 0.1) continue; const X = Math.round(e.x + e.dir * (i - 40)), Y = Math.round(e.y - 34 * z * z - 2 * z), w = z > 0.3 && z < 0.8 ? 2 : 1; q.fillStyle = z > 0.25 && z < 0.85 ? '#f0a048' : '#a8501c'; q.fillRect(X, Y, 1, w); } };

// ================================================================ the left hand's: what's written turns into the thing
// the line, and all of it at once: violet, dark round the edges
FX_KINDS.hndLine = (q, e, u, dt, t) => { const c = e.to(), o = e.from(); if (!c || !o) return; const s = t - e.L, dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, g = clamp(dt / 0.35, 0, 1), big = s >= 0 ? Math.exp(-s * 8) : 0, n = Math.ceil(d * g), C = ['#150c34', '#4a3aa0', '#8d7ce0', '#d9d0ff']; for (let i = 0; i < n; i++) { const f = i / d, wb = Math.sin(i * 0.11 - t * 30) * (s < 0 ? 0.8 : 2.4 * big), w = s < 0 ? 0.6 + 1.1 * clamp((s + 0.5) / 0.5, 0, 1) : 9 * big * (0.35 + 0.65 * f); if (s < 0 && hash2(i >> 2, Math.floor(t * 20), 3) < 0.25) continue; if (s > 0 && w < 0.6) continue; for (let v = -w - 2; v <= w + 2; v += 0.9) { const m = Math.abs(v) / (w || 1), st = hash2(Math.round(v * 0.7) + 40, Math.floor((i - t * 700) / 26), 5); q.fillStyle = Math.abs(v) > w ? C[0] : m < 0.3 || (st > 0.8 && m < 0.7) ? C[3] : m < 0.66 ? C[2] : C[1]; q.fillRect(Math.round(o.x + dx * f + nx * (v + wb)), Math.round(o.y + dy * f + ny * (v + wb)), 1, 1); } } };
// a stroke of the letter comes down: one long heavy rope of dark water, three strands of it winding round each other, torn along both sides
FX_KINDS.hndSheet = (q, e, u, dt, t) => { const D = e.L - e.t0, s = t - e.L, V = REHD.v, k = (e.seed % 3) - 1, X0 = e.x + 128 + 34 * k, Y0 = -34, X1 = e.x, Y1 = e.y + 2, d = Math.hypot(X1 - X0, Y1 - Y0), c = (X1 - X0) / d, n = (Y1 - Y0) / d, head = d * Math.pow(clamp(dt / D, 0, 1), 2), tail = s < 0.05 ? 0 : d * Math.pow(clamp((s - 0.05) / 0.32, 0, 1), 1.3), run = t * 900; for (let i = Math.floor(tail); i < head; i++) { const w0 = 9.5 * Math.min(1, (head - i) / 16 + 0.3) * Math.min(1, (i - tail) / 34 + 0.12), wv = 5 * Math.sin(i * 0.021 + e.seed + t * 3) * Math.min(1, (d - i) / 60), tw = (i - run * 0.35) * 0.075; for (let m = 0; m < 3; m++) { const p = tw + m * 2.094, z = Math.cos(p), off = Math.sin(p) * w0 * 0.62, w = w0 * (0.42 + 0.1 * z) * (0.75 + 0.5 * A2FX.vn((i - run) * 0.05, m * 7, e.seed)); if (z < -0.75) continue; for (let v = -w; v <= w; v += 0.9) { const f = v / (w || 1), h = hash2((i - Math.floor(run)) >> 2, Math.round(v) + m * 20, 3); if (Math.abs(f) > 0.66 && h < 0.42) continue; q.fillStyle = f < -0.72 && z > 0 ? V[4] : f < -0.4 ? V[3] : f > 0.6 ? V[0] : z < -0.2 ? V[0] : h > 0.9 ? V[3] : V[f < 0.05 ? 2 : 1]; q.fillRect(Math.round(X0 + c * i - n * (off + v + wv)), Math.round(Y0 + n * i + c * (off + v + wv)), 2, 2); } } if (hash2(i, 5, e.seed) > 0.86) { const o = (hash2(i, 6, e.seed) - 0.5) * 34; q.fillStyle = o < 0 ? V[3] : V[1]; q.fillRect(Math.round(X0 + c * i - n * (o + wv)), Math.round(Y0 + n * i + c * (o + wv)), 1, 2 + Math.round(3 * hash2(i, 7, 1))); } } };
// chains you can see are chains: links turned flat and on edge by turns. run: how far along the glow has got, hot: how much of it glows, at: [where, how far round it] it glows most
function reHdChain(q, P, o = {}) { let acc = 0, k = 0, len = 0, far = 0; const seed = o.seed || 1, hot = o.hot || 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0) || 1, c = (x1 - x0) / d, s = (y1 - y0) / d; while (acc <= d) { const x = x0 + c * acc, y = y0 + s * acc, flat = k++ % 2, z = (far + acc) / len, near = o.at ? clamp(1 - Math.hypot(x - o.at[0], y - o.at[1]) / o.at[2], 0, 1) : 0, h = hash2(k, 4, seed) < hot || (o.run != null && z < o.run && z > o.run - 0.34) || near * (o.nk || 0) > 0.35, C = h ? ['#3a1208', '#a83a0c', '#f07c24', '#ffd880'] : ['#07070b', '#2b2e3c', '#5a6072', '#a3abb8'], dot = (u, v, w) => { q.fillStyle = w; q.fillRect(Math.round(x + c * u - s * v), Math.round(y + s * u + c * v), 1, 1); }; if (flat) { for (let u = -5.4; u <= 5.4; u += 0.7) for (let v = -3.4; v <= 3.4; v += 0.7) { const r = Math.pow(Math.abs(u / 5.4), 2.4) + Math.pow(Math.abs(v / 3.4), 2.4), n = Math.pow(Math.abs(u / 3), 2.4) + Math.pow(Math.abs(v / 1.1), 2.4); if (r > 1 || n < 0.8) continue; dot(u, v, r > 0.78 ? C[0] : v < -0.7 ? C[3] : v < 1 ? C[2] : C[1]); } } else for (let u = -5; u <= 5; u += 0.7) for (let v = -1.5; v <= 1.5; v += 0.7) dot(u, v, Math.abs(v) > 1.2 ? C[0] : v < 0 ? C[3] : C[2]); acc += 7.4; } acc -= d; far += d; } }
hndChain = (q, P, hot, seed) => reHdChain(q, P, { hot, seed });
FX_KINDS.hndLoop = (q, e, u, dt, t) => { const A = e.a(), B = e.b(), c = e.c(); if (!A || !B || !c) return; const n = 34, inn = easeOut(clamp(dt / 0.6, 0, 1)), s = t - e.L, k = s < 0 ? Math.pow(clamp((s + 0.16) / 0.16, 0, 1), 2) : 1, hold = e.i > 2 ? 0.24 : 0.16, o = s > hold ? smooth(clamp((s - hold) / 0.3, 0, 1)) : 0, tr = s < 0 && s > -0.5 ? Math.sin(t * 70 + e.i) * 1.6 : 0; if (o >= 1) return; const bx = lerp(c.x - 46, c.x - 3, k) + 240 * o, by = lerp(c.y + 7, c.y - 20, k) - 80 * o - (e.i > 2 && s > 0 ? 18 * Math.min(1, s / 0.05) * (1 - o) : 0), sag = (1 - k) * 46, P = [], leg = (P0, P1, sg, rev) => { for (let i = 0; i <= n; i++) { const f = rev ? 1 - i / n : i / n; P.push([lerp(P0.x, P1.x, f), lerp(P0.y, P1.y, f) + Math.sin(Math.PI * f) * sg + tr * Math.sin(f * 16)]); } }; leg(A, { x: bx, y: by }, sag * 0.5, false); leg(B, { x: bx, y: by + 4 }, sag * 0.12, true); e.P = P; reHdChain(q, P.slice(0, Math.ceil(P.length * inn)), { seed: e.i, run: s < 0 && s > -0.52 ? (s + 0.52) / 0.36 * 1.34 : null, at: [bx, by, 40], nk: s >= 0 ? Math.exp(-s * 6) : 0 }); };
// the pattern lies across the whole floor as shadow, all the while      { e: whose, floor: true }
FX_FLOOR.add('reHdStrings'); FX_KINDS.reHdStrings = (q, e) => { const P = e.e.P, c = e.e.c(); if (!P || !c) return; q.fillStyle = 'rgba(6,3,14,0.5)'; for (let i = 1; i < P.length; i++) { const f = i / P.length, z = Math.abs(f - 0.5) * 2, x0 = P[i - 1][0], x1 = P[i][0], y = c.y + 9 + (f < 0.5 ? -34 : 26) * z, y0 = c.y + 9 + (f < 0.5 ? -34 : 26) * Math.abs((i - 1) / P.length - 0.5) * 2, n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 3)); for (let j = 0; j < n; j++) q.fillRect(Math.round(lerp(x0, x1, j / n)), Math.round(lerp(y0, y, j / n)), 4, 2); } };

for (const art of ['handR', 'handL']) reAct(art, /^hnd(Drum|Flick|Hammer|Sweep|Pinch|Walk|Point|Rain|Cradle|Fist|Sq\d|Clap)$/, { T: null, lamp: 0.24, own: (k, e, a) => { if (k === 'hndWave' || k === 'hndGust' || k === 'hndScrape' || k === 'hndBits') return null; if (k === 'hndBreak') { e.up = 0; e.life = 3.4; e.r *= 0.8; if (a.move.hndSq || a.move.hndShuts) return null; } if (k === 'hndLoop') { const b = a.blows.find(b => Math.abs(b.L - e.L) < 0.01), v = b && View.of(b.tgt || a.target); if (v) e.hitBehind = v.u; Fx.kind('reHdStrings', { e, t0: e.t0, life: e.life, floor: true }); } return undefined; } }, (K, X) => {
  const { id, a, B, u, dir, fx } = X, G0 = RE_G(), LT = [REHD.e[0], REHD.e[2], G0[1], G0[2]], loose = (T, v, x, y, o) => X.loose(T, v, x, y, Object.assign({ T: LT }, o)), FY = v => v.u.y + hndHi(v), last = i => i === B.length - 1 && B.length > 1;
  if (id === 'hndDrum') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = FY(v), X0 = v.u.x + (out ? 20 : 0) + dir * 5, r = [19, 22, 25, 34][Math.min(i, last(i) ? 3 : 2)], q = a.reHdP; fx('reHdLip', T, v, { x: X0, y: Y + 3, r, H: [30, 36, 42, 60][last(i) ? 3 : Math.min(i, 2)], seed: 3 + i * 5, life: last(i) ? 1 : 0.8 }); Fx.kind('reHdHole', { x: X0, y: Y + 5, r, seed: 3 + i, t0: T, life: 7, floor: true }); if (q && Math.hypot(q.x - X0, q.y - Y) > 20) Fx.kind('reHdJoin', { x0: q.x, y0: q.y + 6, x1: X0, y1: Y + 6, seed: 4 + i, t0: T + 0.03, life: 6, floor: true }); a.reHdP = { x: X0, y: Y }; loose(T, v, X0, Y - 2, { w: r, h: 46 + (last(i) ? 34 : 6 * i), n: last(i) ? 16 : 7, r: last(i) ? 4 : 3, seed: 4 + i }); K.dust('d' + i, T, X0, Y + 5, r * 1.3, { life: 0.6 }); K.jolt('j' + i, T, last(i) ? 8 : 3.8 + 0.5 * i, { down: true, len: last(i) ? 0.36 : 0.2 }); }));
  if (id === 'hndFlick') K.hit(0, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, X0 = v.u.x; Fx.kind('reHdNail', { x: X0, y: Y - 22, dir, t0: T, life: 0.2 }); if (out) return; fx('reHdRow', T, v, { x: X0 - dir * 4, y: Y + 4, L: [[0, 15, 9], [12, 18, 17], [28, 22, 28], [48, 26, 42], [72, 29, 58], [98, 24, 40]], lean: 0.5, step: 0.016, seed: 5, life: 1.15 }); K.furrow('fu', T, [[T, X0 - dir * 6, Y + 6, 1], [T + 0.03, X0 + dir * 30, Y + 6, 4], [T + 0.06, X0 + dir * 70, Y + 6, 8], [T + 0.1, X0 + dir * 126, Y + 6, 11]], { life: 5 }); loose(T, v, X0 + dir * 50, Y - 4, { w: 52, h: 74, n: 20, r: 3.8, lean: 40, seed: 6 }); K.dust('d', T, X0 + dir * 60, Y + 5, 52, { life: 0.8 }); K.jolt('j', T, 9, { dir, len: 0.36 }); });
  if (id === 'hndHammer') K.hit(0, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, X0 = v.u.x + (out ? 20 : 0) - dir * 46; Fx.kind('reHdPit', { x: X0, y: Y + 4, R: 92, seed: 3, t0: T, life: 9, floor: true }); Fx.kind('reHdRim', { x: X0, y: Y + 2, R: 90, H: 52, a0: 1.04, a1: 1.96, n: 6, dir, seed: 7, t0: T, life: 1.7, hitBehind: u }); fx('reHdRim', T, v, { x: X0, y: Y + 2, R: 94, H: 72, a0: dir < 0 ? 0.96 : 1.7, a1: dir < 0 ? 1.3 : 2.04, n: 2, seed: 12, life: 1.6 }); Fx.kind('reHdKnuckles', { x: X0 + dir * 10, y: Y + 7, t0: T + 0.6, life: 120, floor: true }); K.brk('b', T, X0, Y + 8, 128, { life: 8 }); for (const s of [-1, 1]) K.dust('d' + s, T, X0 + s * 84, Y + 8, 58, { life: 1 }); loose(T, v, X0, Y - 6, { w: 96, h: 116, n: 34, r: 5.4, seed: 8 }); K.jolt('j', T, 15, { down: true, len: 0.6 }); K.jolt('j2', T + 0.16, 5, { down: true, len: 0.3 }); });
  if (id === 'hndSweep') { if (B.length && K.live(0)) K.once('tr', B[0].L - 0.3, T => { const V = K.tv(B[0]), Z = K.tv(B[B.length - 1]), E = B[B.length - 1].L + 0.1; if (!V || !Z) return; const x0 = V.u.x - dir * 196, x1 = Z.u.x + dir * 58, y = (V.u.y + Z.u.y) / 2; [[-12, 4, 0], [5, 7, 30], [21, 5, 12]].forEach(([dy, w, o], m) => K.furrow('tr' + m, T, reTrack(T, E, x0 + dir * o, x1 - dir * m * 9, y + dy, w, 12), { life: 5.5 })); }); B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, k = Math.min(i, 2); fx('reHdCurl', T, v, { x: v.u.x + dir * (out ? 30 : 12), y: Y + 4, W: [52, 68, 92][k], H: [38, 52, 72][k], seed: 3 + i, life: 0.95 }); K.dust('d' + i, T, v.u.x + dir * 16, Y + 6, 30 + 8 * k, { life: 0.7 }); loose(T, v, v.u.x + dir * 14, Y - 3, { w: 26 + 8 * k, h: 44 + 14 * k, n: 9 + 4 * k, r: 3 + 0.5 * k, seed: 5 + i }); K.jolt('j' + i, T, 4.6 + 1.7 * k, { dir, len: 0.2 + 0.05 * k }); })); }
  if (id === 'hndPinch') { K.hit(0, (b, x, y, out, v) => { const T = b.L, Y = v.u.y; for (const s of [-1, 1]) Fx.kind('reHdHole', { x: v.u.x + s * 21, y: Y + 4, r: 9, seed: 4 + s, t0: T, life: 5, floor: true }); fx('reHdRow', T, v, { x: v.u.x - dir * 26, y: Y + 2, L: [[0, 11, 17], [41, 11, 21]], lean: 0.1, seed: 9, life: 0.55 }); K.jolt('j0', T, 3.4, { down: true, len: 0.15 }); }); if (B[1]) K.hit(1, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, X0 = v.u.x; for (const s of [-1, 1]) Fx.kind('reHdHole', { x: X0 + s * 27, y: Y + 6, r: 25, seed: 6 + s, t0: T, life: 7, floor: true }); fx('reHdRow', T, v, { x: X0 - dir * 13, y: Y + 1, L: [[-4, 17, 44], [9, 19, 66], [22, 14, 38]], lean: 0.12, seed: 11, life: 1.1 }); for (const s of [-1, 1]) fx('reHdLip', T, v, { x: X0 + s * 34, y: Y + 4, r: 27, H: 30, seed: 14 + s, life: 0.95 }); Fx.kind('reHdRain', { x: X0, y: Y + 4, n: 15, h: 190, w: 110, seed: 5, t0: T + 0.1, life: 1.5 }); K.brk('b', T, X0, Y + 7, 66, { life: 5 }); K.dust('d', T, X0, Y + 6, 58, { life: 0.9 }); K.jolt('j', T, 10.5, { down: true, len: 0.42 }); }); }
  if (id === 'hndWalk') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, z = last(i), X0 = v.u.x + (out ? 20 : 0), k = Math.min(i, 2); for (const s of z ? [0, 26] : [0]) Fx.kind('reHdHole', { x: X0 + s - dir * 2, y: Y + 5 + s * 0.2, r: z ? 21 : 15 + 2 * k, seed: 5 + i + s, t0: T, life: 9, floor: true }); fx('reHdRow', T, v, { x: X0 - dir * 6, y: Y + 3, dir: -dir, L: z ? [[-22, 17, 30], [-8, 19, 52], [8, 21, 70], [27, 18, 46], [42, 14, 24]] : [[-10, 12, 16 + 4 * k], [0, 14, 30 + 6 * k], [12, 13, 20 + 5 * k]], lean: 0.62, step: 0.012, seed: 7 + i * 3, life: z ? 1.05 : 0.75 }); loose(T, v, X0 - dir * 12, Y - 3, { w: z ? 40 : 20, h: z ? 84 : 46, n: z ? 18 : 8, r: z ? 4.2 : 3, lean: -18, seed: 3 + i }); K.dust('d' + i, T, X0, Y + 5, z ? 46 : 24, { life: 0.65 }); K.jolt('j' + i, T, z ? 9 : 4 + 0.6 * i, { down: true, len: z ? 0.38 : 0.2 }); }));
  if (id === 'hndPoint') K.hit(0, (b, x, y, out, v) => { const T = b.L, Y = FY(v); Fx.kind('reHdLine', { x: v.u.x, y: Y + 5, dir, L: 128, t0: T, life: 1.3, floor: true }); if (out) return; Fx.kind('reHdFlag', { v, dir, y: Y + 1, seed: 4, t0: T, life: 2.6, hitBehind: v.u }); Fx.kind('reHdHole', { x: v.u.x + dir * 4, y: Y + 5, r: 30, seed: 8, t0: T, life: 6, floor: true }); loose(T, v, v.u.x, Y - 3, { w: 34, h: 96, n: 16, r: 3.6, hang: 0.4, seed: 6 }); K.jolt('j', T, 5.6, { down: true, len: 0.28 }); });
  if (id === 'hndRain') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = FY(v), k = Math.min(i, 2), W = { T: REHD.v, l: ['#4a3aa0', '#8d7ce0'], lamp: 0.7 }; fx('reSfSheet', T, v, Object.assign({ x: v.u.x + dir * 2, y: v.u.y + 3, dir, L: [66, 84, 112][k], H: [28, 34, 48][k], seed: 3 + i, life: 0.8 }, W)); fx('reSfSheet', T, v, Object.assign({ x: v.u.x - dir * 4, y: v.u.y + 3, dir: -dir, L: [34, 40, 52][k], H: [18, 22, 30][k], seed: 8 + i, life: 0.65 }, W)); Fx.kind('reLtPool', { x: v.u.x + dir * 8, y: Y + 6, R: 32 + 8 * k, T: ['#0c0920', '#241d4c', '#46418a', '#9a9cd8'], seed: 3 + i, t0: T, life: 3.4, floor: true }); Fx.kind('reHdUpRain', { x: v.u.x, y: Y, R: 78, seed: 4 + i, t0: T, life: 1 }); K.jolt('j' + i, T, 4 + 1.3 * k, { down: true, len: 0.22 + 0.04 * k }); }));
  if (id === 'hndCradle') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = FY(v); K.jolt('j' + i, T, last(i) ? 8.6 : 3.8 + 0.5 * i, { dir: -dir, len: last(i) ? 0.38 : 0.18 }); loose(T, v, v.u.x, Y - 3, { w: last(i) ? 44 : 22, h: last(i) ? 86 : 40, n: last(i) ? 18 : 6, r: last(i) ? 4 : 2.8, seed: 4 + i }); if (last(i)) { K.brk('b', T, v.u.x, Y + 6, 46, { life: 4 }); K.dust('d', T, v.u.x, Y + 5, 40, { life: 0.8 }); } }));
  if (/^hnd(Fist|Sq)/.test(id)) B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, n = a.move.hndSq || 0, k = n === 3 ? 1.5 : 1 + 0.16 * n, Y = v.u.y; fx('reHdPlates', T, v, { x: v.u.x + (out ? 20 : 0) + dir * 3, y: Y + 4, n: n === 3 ? 7 : 5, H: 44 * k, seed: 4 + i * 3 + n * 7, life: n === 3 ? 1.1 : 0.85 }); Fx.kind('reHdHole', { x: v.u.x + (out ? 20 : 0), y: Y + 5, r: 17 * k, seed: 5 + i, t0: T, life: 5, floor: true }); K.jolt('j' + i, T, 4 + 2 * n, { down: true, len: 0.22 + 0.06 * n }); }));
  if (id === 'hndClap') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, Y = v.u.y, z = last(i); fx('reHdPress', T, v, { x: v.u.x, y: Y + 3, dir: i % 2 ? -dir : dir, H: z ? 206 : 116 + 24 * i, stones: z ? 16 : 3, seed: 3 + i * 2, life: z ? 1.15 : 0.7 }); K.dust('d' + i, T, v.u.x, Y + 5, z ? 62 : 32, { life: 0.8 }); if (z) { K.brk('b', T, v.u.x, Y + 6, 84, { life: 6 }); loose(T, v, v.u.x, Y - 4, { w: 60, h: 120, n: 22, r: 4.4, seed: 7 }); } K.jolt('j' + i, T, z ? 13 : 6 + i, { dir: 0, len: z ? 0.6 : 0.26 }); }));
});
