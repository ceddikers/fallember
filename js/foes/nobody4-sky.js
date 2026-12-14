'use strict';
// THE SECRET BOSS, FORM 4: THE ROAD GOES UP (plan 51, section 7). Loads after nobody3-yours.js, which plays it as the end of the third heal.
//
// He beats his wing once, the feathers go across the whole picture, and when they have gone by the piece of road everybody is standing on is over the clouds
// (nobody4-turn.js). Then it starts to fall, and it falls for the rest of the fight. The lower his health, the nearer the ground.
//
// View.F.nobSky: { a: when it starts up, b: when it is there, f: when it starts to fall }. One tall painting (tall) with the field's own picture at the foot of it; the
// window on it goes up (w) and comes down again with his health. The road is a cut-out of the field's own floor (isle) with rock hanging under it.
const NobSky = (function () {
  const WT = 1090, X0 = -340, W = 1320, TOP = -1330, OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], SUN = { x: 446, y: 112 - WT, r: 44 }, HOR = 172 - WT;
  const TIP = { x: 320, y: 290 };          // (S.tip: how far the road is tipped over, in degrees, about here. nobody4-slab.js)
  // (S.off: [x, y], how far off the road is from where it belongs, when the fight has gone over the side of it. nobody4-edge.js)
  const on = F => (F && F.nobSky ? F.nobSky : null), cur = () => (typeof View !== 'undefined' && App.screen === 'fight' ? on(View.F) : null), U = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
  // how high it is (w), how far it has gone (d, for everything that rushes past), and how hard the air goes by (v: below 0 falling)
  const sped = q => (q <= 0 ? 0 : q < 1.2 ? q * q / 2.4 : q - 0.6), rise = u => u * u * (0.35 + 0.65 * u * (3 - 2 * u));
  function at(F) {
    const S = on(F), q = F.t - S.f, B = nobOf(F), hp = B ? Math.max(0, B.hp) / B.hpMax : 0; if (S.k == null) S.k = 1;
    const dt = clamp(F.t - (S.ft == null ? F.t : S.ft), 0, 0.1); S.ft = F.t; S.k += ((q < 0 ? 1 : hp) - S.k) * Math.min(1, dt * 0.9);
    const land = S.land != null ? clamp((F.t - S.land) / 0.5, 0, 1) : 0, uu = U(F.t, S.a, S.b), c = S.up ? smooth(uu) : rise(uu), w = (lerp(150, WT, S.k) * c - 26 * Math.min(1, sped(q))) * (1 - land * land);
    if (S.fly) return { w: S.fly[0], c, q: 99, u: 1, d: S.fly[2], v: S.fly[1], land: 0 };          // (The Whole Road: a long way down and all the way back. nobody4-road.js)
    return { w, c, q, u: uu, d: c * WT * (S.up ? 2.6 : 0.6) - 900 * sped(q), v: S.up && uu < 1 ? 1.3 * Math.sin(uu * Math.PI) : -smooth(U(q, 0, 2.2)) * (1 - land), land };
  }
  const wind = () => { const S = cur(); return S ? at(View.F).v : 0; };

  // ------------------------------------------------ the painting
  const STOPS = [[0, null], [90, '#2c1c48'], [300, '#3a2a68'], [520, '#5e4590'], [680, '#8f5f9e'], [800, '#a86088'], [880, '#d07a70'], [918, '#ea9a66'], [960, '#d47a6c'], [1030, '#a05a8c'], [1120, '#62489c'], [1230, '#3a3284'], [1330, '#1c1a52']];
  const DECK = ['#1a1238', '#2c1f52', '#453072', '#664790', '#9268a6', '#c890b0'], GOLD = ['#382a68', '#5c3f86', '#8f5688', '#c27678', '#eaa876', '#ffd99c'];
  const PKC = { s1: PK('#ffe9a8'), s2: PK('#fffdf0'), h1: PK('#e08a68'), h2: PK('#f0a468'), h3: PK('#fabc74') };
  // noise out of a table, so millions of pixels of sky can be had between two frames and the next
  const PR = c => (c[0] === '#' ? PK(c) : packRGB(...c.match(/[\d.]+/g).slice(0, 3).map(v => Math.round(+v))));          // (the road's own tones come as rgb())
  let NT = null; const nz = (x, y, k) => { if (!NT) { NT = new Float32Array(65536); for (let i = 0; i < 65536; i++) NT[i] = hash2(i & 255, i >> 8, 77); } x += k * 37.3 + 4096; y += k * 11.7 + 4096; const X = x | 0, Y = y | 0; let u = x - X, v = y - Y; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = (Y & 255) << 8, b = (Y + 1 & 255) << 8, i = X & 255, j = X + 1 & 255, p = NT[a + i], q = NT[b + i]; return (p + (NT[a + j] - p) * u) * (1 - v) + (q + (NT[b + j] - q) * u) * v; };
  const fbm = (x, y, k) => 0.55 * nz(x, y, k) + 0.3 * nz(x * 2.1, y * 2.1, k + 1) + 0.15 * nz(x * 4.3, y * 4.3, k + 2);
  let tall = null, isle = null, rocks = null, puffs = null, job = null, jobF = null;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // the outline of the piece that comes off: for a column of the stage, from where to where. Torn, not cut
  const tear = (v, k) => 13 * (nz(v / 17, k * 7.3, 90) - 0.5) + 5 * (hash2(v >> 3, k, 90) - 0.5) + 2 * (hash2(v >> 1, k, 91) - 0.5);
  const SPUR = [[52, 34, 40], [104, 44, 78], [158, 40, 58], [214, 58, 128], [270, 44, 92], [330, 66, 172], [392, 46, 112], [446, 56, 138], [500, 40, 70], [548, 42, 88], [592, 30, 44]];
  const SP = []; const span = x => (SP[x] === undefined ? SP[x] = span0(x) : SP[x]);
  function span0(x) {
    const l = x < 320 ? x : 640 - x; if (l < 12 + tear(x, x < 320 ? 1 : 2)) return null;
    const k = clamp((l - 10) / 46, 0, 1), y0 = FLOOR_TOP + 3 + 34 * (1 - k) ** 2 + tear(x, 3) * (0.25 + 0.75 * (1 - k)), y1 = 342 + 8 * Math.sin(clamp(l / 200, 0, 1) * Math.PI / 2) + tear(x, 4) - 30 * (1 - clamp((l - 10) / 26, 0, 1)) ** 2;
    return y1 - y0 < 4 ? null : [Math.round(y0), Math.round(y1)];
  }

  function* paintTall() {
    const H = AH + 190 - TOP, c = cv(W, H), g = c.getContext('2d'), M = Stage.M, B = Stage.bg, top = B.getContext('2d').getImageData(0, 0, B.width, 1).data, a = [0, 0, 0];
    for (let i = 0; i < B.width; i++) for (let j = 0; j < 3; j++) a[j] += top[i * 4 + j] / B.width;
    const ST = STOPS.map(([h, q]) => [h, q ? hexRGB(q) : a]), D = DECK.map(PK), G = GOLD.map(PK), decks = [[-50, 96, D, 11], [-330, 120, D, 23], [-600, 130, D, 37]].map(([dy, th, P, sd]) => { const a0 = new Float32Array(W), a1 = new Float32Array(W); for (let i = 0; i < W; i++) { const x = i + X0; a0[i] = dy - th * 0.5 - 54 * fbm(x / 74, sd, sd); a1[i] = dy + th * 0.5 + 22 * fbm(x / 50, sd + 7, sd); } return [dy, th, P, sd, a0, a1]; });
    const LUT = ST.map(([, A], k) => k ? [...Array(11)].map((_, q) => { const C = mixRGB(ST[k - 1][1], A, q / 10); return packRGB(C[0] | 0, C[1] | 0, C[2] | 0); }) : null)
    yield;
    for (let y = 0; y < H; y += 4) {
      const n = Math.min(4, H - y), im = g.createImageData(W, n), px = new Uint32Array(im.data.buffer);
      for (let j = 0; j < n; j++) {
        const wy = y + j + TOP, h = Math.max(0, -wy); if (wy > -M + 30) continue;
        for (let i = 0; i < W; i++) {
          const x = i + X0, b = bayer(i, y + j), hh = Math.min(1329, Math.max(0, h + (b - 0.5) * 22)); let k = 1; while (k < ST.length - 1 && hh > ST[k][0]) k++;
          let col = LUT[k][Math.round(clamp((hh - ST[k - 1][0]) / (ST[k][0] - ST[k - 1][0]), 0, 1) * 10)];
          // the sun, and what it does to the air round it
          const r = Math.sqrt((x - SUN.x) ** 2 + (wy - SUN.y) ** 2); if (r < SUN.r) col = r > SUN.r - 2 ? PKC.s1 : PKC.s2; else if (r < 190 && wy < HOR) { const m = (1 - (r - SUN.r) / (190 - SUN.r)) ** 1.6 * 5 + b - 0.5; if (m > 3.4) col = PKC.h3; else if (m > 2.1) col = PKC.h2; else if (m > 1 && b > 0.4) col = PKC.h1; }
          // the top of the weather, going off to a far bent edge
          const e = wy - HOR - 0.00009 * (x - 320) ** 2;
          if (e >= 0 && e < 300) { const z = 1.6 + e * 0.085, nx = (x - 360) / (z * 5.5) + 40, v = fbm(nx, 217 / z + 9, 61), v2 = fbm(nx, 217 / (z + 0.35) + 9, 61), t = 2.5 + (v - v2) * 16 + (v - 0.5) * 2.4 + Math.max(0, 1 - Math.abs(x - SUN.x) / (46 + e * 0.8)) * 1.9 - e * 0.008 + (b - 0.5) * 0.9; if (1 - U(e, 190, 300) > b) col = G[clamp(Math.round(t), 0, 5)]; }
          // and the sheets of it below
          for (const [dy, th, P, sd, a0, a1] of decks) { if (wy < dy - th * 0.5 - 56 || wy > dy + th * 0.5 + 24) continue; const t0 = a0[i], t1 = a1[i]; if (wy < t0 || wy > t1) continue; const l = 3.4 * (1 - (wy - t0) / (t1 - t0)) + (fbm(x / 46, wy / 24, sd) - 0.5) * 4.6 + (b - 0.5) * 0.9; col = P[clamp(Math.round(l + 0.6), 0, 5)]; }
          px[j * W + i] = col;
        }
      }
      g.putImageData(im, 0, y); yield;
    }
    // the field's own picture at the foot of it, turned over at each side to go on; its top edge is broken into the sky above
    const bx = -M - X0, by = -M - TOP, bw = B.width, sky = cv(W, 30); sky.getContext('2d').drawImage(c, 0, -by);
    for (const i of [-1, 1]) { g.save(); g.translate(i < 0 ? bx : bx + bw * 2, by); g.scale(-1, 1); g.drawImage(B, 0, 0); g.restore(); } g.drawImage(B, bx, by);
    yield; for (let i = 0; i < W; i += 2) { for (let j = 0; j < 28; j += 2) if (hash2(i >> 1, j >> 1, 5) > j / 28) g.drawImage(sky, i, j, 2, 2, i, by + j, 2, 2);
      if (i % 120 === 118) yield; }
    // where the road was: a hole
    for (let x = 0; x < AW; x++) { const e = span(x), X = x - X0, Y = -TOP; if (!e) continue; g.fillStyle = DRP.T[0]; g.fillRect(X, Y + e[0], 1, e[1] - e[0]); g.fillStyle = DRP.T[1]; g.fillRect(X, Y + e[0], 1, 10 + 14 * hash2(x >> 3, 2, 8)); g.fillStyle = DRP.T[2]; g.fillRect(X, Y + e[0], 1, 3 + 3 * hash2(x >> 2, 3, 8)); }
    g.fillStyle = DRP.T[0]; g.fillRect(0, AH + M - TOP, W, 190); return c;
  }
  function* paintIsle() {
    const c = cv(AW, AH + 190), g = c.getContext('2d'), M = Stage.M, t = DRP.T, C = t.map(PR);
    for (let x = 0; x < AW; x++) {
      if (x % 16 === 15) yield;
      const e = span(x); if (!e) continue;
      let hang = 12 + 10 * fbm(x / 20, 3, 12); for (const [cx, hw, l] of SPUR) { const d = Math.abs(x - cx - 5 * Math.sin(x * 0.11)) / hw; if (d < 1) hang = Math.max(hang, l * (1 - d) ** 0.85 + 7 * (hash2(x >> 2, 4, 12) - 0.5) + 6); }
      const y0 = e[1], y1 = Math.min(AH + 188, y0 + Math.max(5, hang)), rk = (X, Y) => fbm(X / 13 + Math.sin(Y * 0.03) * 0.5, Y / 46, 30);
      const hh = Math.ceil(y1 - y0), im = g.createImageData(1, hh), px = new Uint32Array(im.data.buffer);
      for (let y = y0; y < y0 + hh; y++) {
        const q = (y - y0) / 150, n = rk(x, y), lit = y - y0 < 3 ? 4.4 : 2.5 + (n - rk(x - 4, y - 5)) * 13 - 2.2 * q + (bayer(x, y) - 0.5) * 0.7;
        px[y - y0] = C[clamp(Math.round(lit), 0, 5)];
      }
      g.putImageData(im, x, y0);
      g.drawImage(Stage.bg, M + x, M + e[0], 1, e[1] - e[0], x, e[0], 1, e[1] - e[0]); g.fillStyle = t[5]; g.fillRect(x, e[0], 1, 1); g.fillStyle = t[0]; g.fillRect(x, e[0] - 1, 1, 1);
    }
    g.globalCompositeOperation = 'source-atop'; const r = g.createRadialGradient(320, 280, 130, 320, 280, 360); r.addColorStop(0, 'rgba(12,6,30,0)'); r.addColorStop(1, 'rgba(12,6,30,0.6)'); g.fillStyle = r; g.fillRect(0, 0, AW, AH + 190); return c;          // (darker toward the ends of it)
  }
  // loose pieces of it, each in eight turns
  function* paintRocks() {
    const C = DRP.T.map(PR), out = [];
    for (let k = 0; k < 5; k++) {
      const R = 5 + k * 3.2, P = [...Array(8)].map((_, i) => R * (0.72 + 0.4 * hash2(i, k, 44))), L = []; out.push(L);
      for (let n = 0; n < 8; n++) {
        const c = cv(44, 44), g = c.getContext('2d'), im = g.createImageData(44, 44), px = new Uint32Array(im.data.buffer); L.push(c);
        for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const dx = x - 22, dy = y - 22, r = Math.sqrt(dx * dx + dy * dy); if (r > R * 1.2 + 1) continue; const a = ((Math.atan2(dy, dx) - n / 8 * TAU) % TAU + TAU) % TAU / TAU * 8, i = Math.floor(a) % 8, e = lerp(P[i], P[(i + 1) % 8], a % 1); if (r > e + 1) continue; px[y * 44 + x] = r > e ? C[0] : C[clamp(Math.round(2.4 - dy / R * 1.7 - dx / R * 0.6 + (hash2(i, k, 9) - 0.5) * 1.2), 1, 5)]; }
        g.putImageData(im, 0, 0); yield;
      }
    }
    return out;
  }
  function* paintPuffs() {
    const out = [];
    for (const [pi, P] of [DECK, GOLD].entries()) {
      const L = [], C = P.map(PK); out.push(L);
      for (let k = 0; k < 3; k++) {
        const w = 250 + 70 * k, h = 104 + 16 * k, c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), px = new Uint32Array(im.data.buffer); L.push(c);
        const O = [...Array(17)].map((_, i) => { const u = (i + 0.5) / 17, r = (13 + 22 * Math.sin(u * Math.PI)) * (0.75 + 0.5 * hash2(i, k, 70 + pi)); return [26 + (w - 52) * u, h * 0.62 - r * 0.45 + 12 * (hash2(i, k, 71) - 0.5), r]; });
        for (let y = 0; y < h; y++) { if (y % 12 === 11) yield; for (let x = 0; x < w; x++) { let b = 0, l = 0; for (let n = 0; n < 17; n++) { const o = O[n], dx = (x - o[0]) / o[2]; if (dx > 1 || dx < -1) continue; const dy = (y - o[1]) / (y > o[1] ? o[2] * 0.55 : o[2]), q = 1 - dx * dx - dy * dy; if (q > b) { b = q; l = -dy * 0.75 - dx * 0.25 + Math.sqrt(q) * 0.5; } } const z = bayer(x, y); if (b <= 0.02 + z * 0.1) continue; px[y * w + x] = C[clamp(Math.round(1.7 + l * 2.6 + (z - 0.5) * 0.8), 0, 5)]; } }
        g.putImageData(im, 0, 0); yield;
      }
    }
    return out;
  }
  // all of it, a little at a time while he is down on his knee. whole: now
  function* paintAll() { DRP.cliff(); yield; isle = yield* paintIsle(); rocks = yield* paintRocks(); puffs = yield* paintPuffs(); return yield* paintTall(); }
  function ready(whole) {
    if (jobF !== Stage.field) { tall = isle = rocks = puffs = job = null; jobF = Stage.field; } if (tall) return true; if (!job) job = paintAll();
    do { const r = job.next(); if (r.done) { tall = r.value; return true; } } while (whole); return false;
  }

  // ------------------------------------------------ drawn each frame, where the field would be
  function lines(q, A, n, sd, sides) {
    const v = Math.abs(A.v); if (v < 0.06) return;
    for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd), x = sides ? (h(1) < 0.5 ? -330 + 350 * h(2) : 620 + 350 * h(2)) : -330 + 1300 * h(2), y = ((h(5) * 900 + A.d * (1.1 + 1.5 * h(4))) % 900 + 900) % 900 - 270; q.fillStyle = h(6) > 0.86 ? OIL[i % 3] : h(6) > 0.5 ? '#ffffff' : '#e8c8e0'; q.globalAlpha = (0.2 + 0.4 * h(7)) * v; q.fillRect(Math.round(x), Math.round(y), h(8) > 0.75 ? 2 : 1, Math.round((34 + 90 * h(3)) * v)); }
    q.globalAlpha = 1;
  }
  // clouds it goes by: the dark ones low down, the gold ones up there
  function drift(q, A, n, sd, par, al) {
    const v = Math.abs(A.v), hi = U(A.w, 560, 800);
    for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd), c = puffs[h(1) < hi ? 1 : 0][i % 3], y = ((h(2) * 1000 + A.d * par * (0.8 + 0.4 * h(3))) % 1000 + 1000) % 1000 - 320; q.globalAlpha = al * Math.min(1, v * 1.6); if (q.globalAlpha > 0.02) q.drawImage(c, Math.round(-420 + 1300 * h(4)), Math.round(y)); }
    q.globalAlpha = 1;
  }
  function back(g) {
    const F = View.F, S = on(F), A = at(F), t = F.t, wy = Math.round(A.w); ready(true); g.imageSmoothingEnabled = false; g.fillStyle = '#1c1a52'; g.fillRect(-400, -300, 1500, 960); g.drawImage(tall, X0, TOP + wy);
    Lens.chunky(q => {
      // three bands of the shine standing round the sun, broken where the weather is
      const sy = SUN.y + wy; if (sy > -260 && sy < 420) { for (let k = 0; k < 3; k++) { const r = 76 + 6 * k + 2 * Math.sin(t * 1.3 + k); for (let a = 0; a < 300; a++) { const an = a / 300 * TAU, y = sy + Math.sin(an) * r; if (y > HOR + wy - 2 || hash2(a >> 2, k, 3) > 0.82) continue; q.fillStyle = OIL[(k + Math.floor(t * 2)) % 3]; q.globalAlpha = 0.7; q.fillRect(Math.round(SUN.x + Math.cos(an) * r), Math.round(y), 2, 2); } } q.globalAlpha = 1; }
      drift(q, A, 7, 301, 0.5, 0.75); lines(q, A, 46, 311, false); drift(q, A, 4, 331, 1.1, 0.95);
      // the pieces that came off with it
      const z = smooth(U(A.c, 0.5, 1)) * (1 - A.land); if (z > 0) for (let i = 0; i < 15; i++) { const h = k => hash2(i, k, 55), left = i % 2, x = (left ? 8 - 150 * h(1) : 632 + 150 * h(1)) + 6 * Math.sin(t * 0.8 + i), y = 235 + 190 * h(3) + 60 * A.v * h(2) + 5 * Math.sin(t * (0.7 + h(4)) + i * 2) + 340 * (1 - z) * (1 - z), n = Math.floor(t * (1.2 + 2 * h(5)) * (left ? 1 : -1) + i); q.drawImage(rocks[i % 5][((n % 8) + 8) % 8], Math.round(x) - 22, Math.round(y) - 22); }
    });
    // the road itself
    const tp = S.tip || 0; g.save(); if (S.off) g.translate(Math.round(S.off[0]), Math.round(S.off[1])); if (tp) { g.translate(TIP.x, TIP.y); g.rotate(tp * D2R); g.translate(-TIP.x, -TIP.y); } g.imageSmoothingEnabled = false; g.drawImage(isle, 0, 0);
    // sunlight along the back edge of it, up there
    const hi = U(A.w, 620, 980); if (hi > 0) { g.globalAlpha = hi; for (let x = 12; x < 628; x++) { const e = span(x), k = 1 - Math.abs(x - SUN.x) / 300; if (!e || k < 0.1 || k < bayer(x, 3)) continue; g.fillStyle = '#ffe2a6'; g.fillRect(x, e[0], 1, 1); if (k > 0.5) { g.fillStyle = '#f4ad80'; g.fillRect(x, e[0] + 1, 1, 1); } } g.globalAlpha = 1; } g.restore();
    if (A.land >= 1 && !S.down) { S.down = true; View.shake = { t0: t, amp: 16, down: true, len: 0.6 }; Sfx.play('nobQuake'); for (let i = 0; i < 12; i++) Fx.dust({ x: 20 + i * 54, y: 345 - 60 * hash2(i, 3, 3), dir: i % 2 ? 1 : -1, n: 7, t0: t }); }
  }
  // in front of everybody: the air at the sides and, going up, whole clouds in the face
  function front(g) {
    const A = at(View.F);
    Lens.chunky(q => {
      lines(q, A, 14, 377, true);
      // (on the way up it goes through the middle of the weather)
      if (on(View.F).up && A.u > 0.28 && A.u < 0.82) { const z0 = U(A.u, 0.28, 0.82); for (let i = 0; i < 13; i++) { const h = k => hash2(i, k, 67), z = z0 * 2.1 - 1.1 * h(1); if (z <= 0 || z >= 1) continue; q.globalAlpha = 0.95 * Math.min(1, 4 * Math.sin(z * Math.PI)); q.drawImage(puffs[z0 > 0.55 ? 1 : 0][i % 3], Math.round(-330 + 900 * h(2)), Math.round(-430 + 1000 * z)); } q.globalAlpha = 1; }
      if (A.q > 0.9 && A.q < 2.4) { const u = U(A.q, 0.9, 2.4); for (let i = 0; i < 6; i++) { const z = (u * 2.4 + hash2(i, 1, 66)) % 1; q.globalAlpha = 0.8 * Math.sin(u * Math.PI); q.drawImage(puffs[1][i % 3], Math.round(i % 2 ? 560 + 60 * i : -420 + 60 * i), Math.round(620 - 1200 * z)); } q.globalAlpha = 1; }
    });
  }

  if (typeof View !== 'undefined') {
    // form 4 on its own (a test, or a film): already falling. And once he is beaten, it comes down
    const fu = fightUpdate; fightUpdate = function (F) {
      const r = fu(F), B = nobOf(F); if (View.F !== F) return r; if (F.nobKneel || F.nobFake && F.nobFake.three || B && KITS[B.kind].form === 3 && !KITS[B.kind].four && B.hp < B.hpMax * 0.5 && !F.over) ready(false);          // (painted a few rows at a time from half of his health on, so it is there when it is wanted)
     
      if (B && KITS[B.kind].four) { if (!F.nobSky) { F.nobSky = { a: F.t - 12, b: F.t - 11, f: F.t - 10 }; F.nobBare = true; NobWing.open(B, F.t - 30); ready(true); } if (F.over === 'won' && F.nobSky.land == null) F.nobSky.land = F.t + 0.9; } return r;
    };
    const up = () => { const S = cur(); return S && View.F.t >= S.a && !(S.land != null && View.F.t > S.land + 0.55) ? S : null; };
    const d0 = Stage.draw; Stage.draw = function (g) { if (!up()) return d0.call(this, g); back(g); this.shrOff = true; };
    const f0 = Stage.drawFront; Stage.drawFront = function (g) { if (!up()) return f0.call(this, g); this.shrOff = false; front(g); };
    const a0 = Light.apply; Light.apply = function () { if (!up()) return a0.apply(this, arguments); };
  }
  Object.assign(SOUNDS, {
    skFall(S, t) { S.swish(t, { dur: 1.6, f0: 2400, fp: 240, f1: 3400, q: 0.5, gain: 0.5, peak: 0.45 }); S.tone(t, 1.55, { type: 'sawtooth', f0: 330, f1: 36, gain: 0.08, attack: 0.05 }); },
  });
  return { wind, TIP, rocks: () => rocks, puffs: () => puffs, ready, at, on, SUN: { x: SUN.x, y: SUN.y + WT }, go(F, a, b, f, up) { F.nobSky = { a, b, f, up }; } };
})();
