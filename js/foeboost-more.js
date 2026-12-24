'use strict';
// (2026-12-24, plan 79) What hit you, for the moves that landed with nothing. Every enemy move was photographed at the moment it lands; most open a shape
// (js/foeboost.js says how all of this works), but some of the Stranger's, the Tusker's and the Duskwing's left only a red fighter. (sg...: the Stranger's shelved first version, KITS.strangerOld.)
//   enLamp    his lantern: its panes stand round them, lit, and go out one by one
//   enWayOut    a doorway of light opens behind them, and shuts (he calls one of you out)
//   enSong   five lines and their notes go through them; sour: the lines snap
//   enDouse   a fire closed in from both sides until it's smoke
//   enQuill   feathers driven into them, quills out, quivering, then they come loose and drift down
// Same rules as the others: whole pixels, five tones, small, open, behind whoever it hit.
Object.assign(EN_LIFE, { enLamp: 0.85, enWayOut: 0.8, enSong: 0.85, enDouse: 0.95, enQuill: 0.7 });
const enDim = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const EN_PLUME = ['#0e0a18', '#2a1e40', '#48346c', '#7058a0', '#b8a4dc'];
const EN_LANTERN = ['#2a1a0c', '#6a4418', '#b07c2c', '#f0c868', '#fff6d8'], EN_SMOKE = ['#14121a', '#2e2a38', '#56505e', '#8c8490', '#cfc8cc'];
const enMore = {
  enLamp(q, e, u, dt) {
    const T = e.T, n = e.n || 6, g = bxPop(dt, 0.1), H = e.R * 1.12 * Math.min(1, g), rot = 0.5 + 0.5 * dt * e.dir, P = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + rot, out = Math.max(0, dt - 0.22 - i * 0.055), k = clamp(out / 0.34, 0, 1); if (k < 1) P.push({ a, k, out, i, z: Math.sin(a) }); }
    P.sort((a, b) => a.z - b.z);
    for (const p of P) {
      const r = e.R * (0.8 + 0.5 * easeOut(p.k)) * Math.min(1, g), cx = e.x + Math.cos(p.a) * r, cy = e.y + p.z * r * 0.34 + 60 * p.out * p.out, turn = p.a + p.k * 1.5, w = e.R * 0.4, tx = -Math.sin(turn) * w, ty = Math.cos(turn) * w * 0.34, h = H * (1 - 0.25 * p.k) / 2, lit = 1 - smooth(clamp((dt - 0.12 - p.i * 0.055) / 0.12, 0, 1)), m = Math.max(2, Math.ceil(Math.abs(tx) + Math.abs(ty))), f = p.k > 0.35 ? (p.k - 0.35) / 0.65 : 0;
      for (let s = 0; s <= m; s++) {          // one pane: a frame round the light, a bar across, the light thinning upward
        const c = s / m - 0.5, X = Math.round(cx + tx * c), Y0 = cy + ty * c, side = s === 0 || s === m, top = Math.round(Y0 - h - (0.5 - Math.abs(c)) * h * 0.22), bot = Math.round(Y0 + h);
        for (let y = top; y <= bot; y++) { if (!bxKeep(X, y, f, e.seed)) continue; const v = (bot - y) / Math.max(1, bot - top), edge = side || y - top < 2 || bot - y < 2, bar = Math.abs(v - 0.62) < 0.02; if (edge || bar) fxPx(q, X, y, lit > 0.5 ? (y - top < 2 ? T[4] : T[3]) : T[2]); else if (lit > 0.05 && hash2(X, y, e.seed + p.i) < lit * (0.5 - 0.4 * v)) fxPx(q, X, y, v < 0.2 ? T[3] : T[2]); }
      }
    }
    bxChips(q, e.x, e.y, 0, 6.28, 12, e.R * 0.5, e.R * 0.9, dt - 0.04, 0.42, T, e.seed + 4, -30);
  },
  enWayOut(q, e, u, dt) {
    const T = e.T, open = easeOut(clamp(dt / 0.14, 0, 1)) * (1 - smooth(clamp((u - 0.55) / 0.35, 0, 1))), f = bxFade(u, 0.86), W = Math.max(1, e.R * 0.52 * open), H = e.R * 1.55 * easeOut(clamp(dt / 0.09, 0, 1)), y0 = Math.round(e.y + e.R * 0.52), top = y0 - H, arch = W * 0.9;
    for (let x = -Math.ceil(W); x <= Math.ceil(W); x++) {
      const k = Math.abs(x) / W; if (k > 1) continue; const ty = top + arch * (1 - Math.sqrt(1 - k * k)), X = Math.round(e.x + x);
      for (let y = Math.round(ty); y <= y0; y++) { if (!bxKeep(X, y, f, e.seed)) continue; const v = (y0 - y) / H, d = Math.min((1 - k) * W, y - ty); if (d < 1.4) fxPx(q, X, y, T[4]); else if (d < 3) fxPx(q, X, y, T[3]); else if (hash2(X, y >> 1, e.seed + Math.floor(dt * 12)) < 0.1 + 0.3 * v) fxPx(q, X, y, T[2]); }
    }
    for (const s of [-1, 1]) {          // its two leaves, swung out toward you, and the light it lets fall across the floor
      const w = e.R * 0.5 * open, sk = e.R * 0.13 * open, n = Math.ceil(w); for (let i = 0; i <= n; i++) { const c = i / Math.max(1, n), X = Math.round(e.x + s * (W + 1 + i)), a = Math.round(top + arch * 0.9 - sk * c), b = Math.round(y0 + sk * c); for (let y = a; y <= b; y++) { if (!bxKeep(X, y, f, e.seed)) continue; const v = (y - a) / Math.max(1, b - a), rim = i < 1 || i > n - 2 || y - a < 2 || b - y < 2, pan = Math.abs(v - 0.5) < 0.012; if (rim || pan) fxPx(q, X, y, i < 1 ? T[4] : T[2]); else if ((X + y) % 3 === 0) fxPx(q, X, y, T[1]); } }
    }
    for (let j = 0; j < 9 * open; j++) { const w = W * (1 + j * 0.09); for (let x = -w; x <= w; x++) { const X = Math.round(e.x + x), Y = y0 + 1 + j; if (hash2(X, Y, e.seed) < (0.7 - j * 0.07) * (1 - f)) fxPx(q, X, Y, j < 3 ? T[3] : T[2]); } }
  },
  enSong(q, e, u, dt) {
    const T = e.T, R = e.R, g = easeOut(clamp(dt / 0.13, 0, 1)), L = R * 1.45, f = bxFade(u, 0.55), sour = e.sour, br = sour ? Math.max(0, dt - 0.12) : 0, at = (l, x) => e.y + l * R * 0.19 + Math.sin(x * 0.085 * e.dir - dt * 11 + l * 0.16) * R * 0.16 * (1 + 0.5 * Math.abs(x) / L) - 26 * dt * dt + (sour ? br * br * 190 * (0.5 + hash2(l + 3, e.seed, 1)) * (Math.abs(x) / L) : 0);
    for (let l = -2; l <= 2; l++) for (let x = -L; x <= L; x++) { if ((x * e.dir + L) / (2 * L) < 1 - g) continue; const X = Math.round(e.x + x), Y = Math.round(at(l, x)), thin = Math.abs(x) / L; if (sour && br > 0 && Math.abs(x) < br * 90 * (0.6 + 0.6 * hash2(l + 3, e.seed, 2))) continue; if (!bxKeep(X, Y, Math.max(f, thin > 0.7 ? (thin - 0.7) / 0.32 : 0), e.seed)) continue; fxPx(q, X, Y, T[3]); if (thin < 0.62) fxPx(q, X, Y + 1, T[2]); }
    const N = e.n || 5; for (let i = 0; i < N; i++) {          // the notes, sitting on the lines, coming in one after another
      const d = dt - 0.03 * i; if (d < 0) continue; const x = lerp(-L * 0.74, L * 0.74, N > 1 ? i / (N - 1) : 0.5) * -e.dir, l = [1, -1, 0, -2, 1, -1][i % 6] * 0.5, p = bxPop(d, 0.07), away = Math.max(0, dt - 0.28), X = e.x + x + (sour ? (hash2(i, e.seed, 5) - 0.5) * 60 * away : -e.dir * -20 * away), Y = at(l, x) - 34 * away + (sour ? 200 * away * away : 0), r = 3.6 * p, up = i % 3 !== 1 ? -1 : 1, tilt = sour ? away * 9 * (i % 2 ? 1 : -1) : 0, sx = Math.sin(tilt), sy = Math.cos(tilt);
      for (let j = -3; j <= 3; j++) for (let k = -5; k <= 5; k++) { const a = k * 0.94 + j * 0.34, b = j * 0.94 - k * 0.34, z = Math.hypot(a / (r * 1.3), b / (r * 0.86)); if (z > 1) continue; const px = Math.round(X + k), py = Math.round(Y + j); if (bxKeep(px, py, f, e.seed)) fxPx(q, px, py, z > 0.72 ? T[2] : b < -0.4 ? T[4] : T[3]); }
      for (let s = 0; s < 14 * p; s++) { const px = Math.round(X - up * 3.6 * sy + sx * s * up), py = Math.round(Y + up * s * sy); if (bxKeep(px, py, f, e.seed)) { fxPx(q, px, py, T[3]); if (s > 10 * p) { fxPx(q, px + 1 + Math.round(14 * p - s), py, T[3]); fxPx(q, px + 2 + Math.round(14 * p - s), py, T[2]); } } }
    }
  },
  enQuill(q, e, u, dt) {
    const n = e.n || 3, off = Math.max(0, dt - 0.3);
    for (let i = 0; i < n; i++) {          // each one a beat behind the last, fanned round the way they came
      const d = dt - 0.022 * i; if (d <= 0) continue;
      const a0 = (e.dir < 0 ? 0 : Math.PI) + (n > 1 ? (i / (n - 1) - 0.5) * 1.9 : 0) + (hash2(i, e.seed, 1) - 0.5) * 0.24, L = e.R * (0.74 + 0.3 * hash2(i, e.seed, 2)), come = Math.max(0, 1 - d / 0.05), quiver = Math.sin(d * 58 + i) * 0.13 * Math.exp(-d * 9), sway = Math.sin(off * 7 + i * 2);
      const a = a0 + quiver + off * 0.9 * sway, r = 5 + come * 26 + off * 34, x = e.x + Math.cos(a0) * r + sway * off * 16, y = e.y + Math.sin(a0) * r * 0.8 + 96 * off * off;
      bxFeather(q, x, y, a, L, e.R * 0.27, e.T, 0.36 * (i % 2 ? 1 : -1), bxFade(u, 0.6), e.seed + i);
    }
    bxChips(q, e.x, e.y, e.dir < 0 ? 0 : Math.PI, 2.6, 7, 6, e.R * 0.9, dt, 0.4, e.T, e.seed + 9, 60);
  },
  enDouse(q, e, u, dt, t) {
    const T = e.T, k = clamp(dt / 0.26, 0, 1), F = 1 - smooth(k), R = e.R, by = e.y + R * 0.42;
    if (F > 0.04) { const h = R * (0.5 + 0.8 * F), w = R * 0.34 * F, segs = []; for (const [x, m] of [[-0.5, 0.62], [0, 1], [0.52, 0.7]]) segs.push([e.x + x * w * 1.5, by, w * 0.62 + 1, e.x + x * w, by - h * m, 1.6, 0.6 + 0.4 * F]); bxBlaze(q, segs, e.x - R, by - R * 1.7, R * 2, R * 1.9, 7, t, e.seed, { wisp: 0.6 }); }
    for (const s of [-1, 1]) {          // what closes on it: two cupped sides, a hand's width apart, then shut
      const c = easeOut(clamp(dt / 0.2, 0, 1)), d = R * (1.05 - 0.86 * c), f = bxFade(clamp((dt - 0.2) / 0.22, 0, 1), 0.1); if (f < 1) { const P = []; for (let i = 0; i <= 10; i++) { const a = -1.25 + 2.5 * i / 10; P.push([e.x + s * (d + Math.cos(a) * R * 0.36 - R * 0.18), by - R * 0.42 + Math.sin(a) * R * 0.66, 0.6 + 3.4 * Math.sin(Math.PI * i / 10)]); } bxStroke(q, P, T, f, e.seed, 0.5); }
    }
    const S = dt - 0.18; if (S > 0) for (let w = 0; w < 3; w++) {          // the smoke
      const up = R * (0.35 + 0.35 * w * 0.5) + S * (72 + 26 * w), P = [], f = bxFade(clamp(S / 0.74, 0, 1), 0.3), x0 = e.x + (w - 1) * R * 0.13; for (let i = 0; i <= 14; i++) { const v = i / 14, a = Math.max(0, up - R * 1.1 * Math.min(1, S * 3) * (1 - v)); P.push([x0 + Math.sin(a * 0.075 + w * 2 - S * 5) * (2 + a * 0.13), by - R * 0.2 - a, 0.6 + 2.6 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.06))]); } bxStroke(q, P, EN_SMOKE, f, e.seed + w, 0.3);
    }
    bxChips(q, e.x, by - R * 0.3, -Math.PI / 2, 2.4, 9, 6, R * 0.8, dt - 0.2, 0.5, EN.coal, e.seed + 6, -20);
  },
};
for (const k in enMore) FX_KINDS[k] = EnPaint.wrap(enMore[k]);
Object.assign(FOE_TONES, { stranger: EN_LANTERN, strangerII: EN_LANTERN });
if (!(typeof location !== 'undefined' && /[?&]land=old\b/.test(location.search))) Object.assign(FOE_SHAPES, {          // (?land=old shows them as they were)
  sgArc: ['enLamp', { R: 40 }], sgWalk: ['enLamp', { R: 44 }], sgBell: ['enToll', { R: 46 }], sgAsk: ['enToll', { R: 54, n: 5, flat: 0.34, y: 'floor' }], sgBank: ['enDouse', { R: 44 }], sgCall: ['enWayOut', { R: 44 }],
  sgSong: (V, o) => o.put('enSong', { R: 44, sour: o.last }), tkTrample: ['enSlab', { R: 48, T: EN.earth }], dwMist: (V, o) => o.put(o.last ? 'enClaw' : 'enCloud', o.last ? { R: 48, n: 3, T: EN.dusk } : { R: 46, T: EN.mist }), ctrCarry: ['enToll', { R: 42, T: EN.lamp }], tkUproot: ['enSlab', { R: 50, T: EN.earth }], tkDirt: ['enCloud', { R: 40, T: EN.earth }], tkRampage: ['enGore', { R: 40, T: EN.bone }], dwGale: ['enGust', { R: 48, T: EN.dusk }], dwFeathers: ['enQuill', { R: 40, n: 3, T: EN_PLUME }], dwStorm: ['enQuill', { R: 46, n: 5, T: EN_PLUME }], sbEbb: ['enSplash', { R: 46, T: EN.brine }], fpTickbird: ['enSlab', { R: 48, T: EN.earth, half: true }],
  blkDevour: (V, o) => { const K = typeof KINDLE !== 'undefined' && KINDLE[o.u.kind], T = K && K.tones; o.put('enFire', { R: 44, n: 6, T: T ? [EN.sun[0], enDim(T[2], 0.55), T[2], T[1], T[0]] : EN.sun }); },          // (their own fire, torn out of them)
  cwSong: (V, o) => o.put('enSong', { R: 44, sour: o.last }), cwSing: (V, o) => o.put('enSong', { R: 44, sour: o.last }), cwSleep: ['enDouse', { R: 44 }], cwSwap: ['enWayOut', { R: 44 }],
});
