'use strict';
// ASH AGAIN, the three older ultimates (2026-12-28, docs/plan/91-every-move-again-ash.md). ?ash=old shows them as they were. js/ash-again-a.js and -b.js have the rest
//   Last Ember     one sword of light. It grows out of his own as he charges, four clean cuts with it, then he hangs over them, holds his breath, and it goes down through them and into the floor
//   Twin Embers    an Ash made of fire stands up out of the floor beside him, leaps to their far side and does everything he does, mirrored. Last: they change sides over its head, run through each other, and the fire one blows away
//   Furnace Heart  the film as it was (js/plus/hero2.js), with a volcano that has sides, swords, drill and blast you can see the shape of, and a blast that starts at them and not behind them
// Timing, damage, Focus and statuses are as they were. Colours turn redder with the rival's sword in his hand (js/rivalsword.js).
if (!(typeof location !== 'undefined' && /[?&]ash=old\b/.test(location.search))) (function ashAgainUlt() {
  if (typeof document === 'undefined' || typeof View === 'undefined' || typeof Boost === 'undefined' || typeof Duo === 'undefined' || typeof GCH === 'undefined' || typeof HeroFx === 'undefined') return;
  const PI = Math.PI, P = GCH.poses, M = MOVES, MINE = new Set(['lastEmber', 'twinEmbers']), film = a => !!(a && a.id === 'furnace' && a.actor && a.actor.kind === 'hero');
  const calm = () => Settings.motion === 'reduced', worn = () => typeof rsWorn === 'function' && rsWorn(), hitOf = g => g === 'clean' || g === 'good', his = a => !!(a && a.actor && a.actor.kind === 'hero' && MINE.has(a.id));

  // ---------------------------------------------------------------- colours: dark to light. Most of any shape stays in the first four, or the glow burns it out
  const GOLD = ['#1e0712', '#4e1018', '#8e2216', '#cc4a16', '#f48a24', '#ffc050', '#fff0ba'], RED = ['#1a040a', '#470a16', '#8a1218', '#bc241c', '#ec4426', '#ff9444', '#ffe6a0'], ORG = ['#1a060c', '#45101a', '#84191a', '#b83418', '#ec661c', '#ffa844', '#ffe6b4'];
  const TWN = ['#22060e', '#4c0e16', '#86181a', '#ba3018', '#e65a1c', '#ff9234', '#ffc85e'], ROCK = ['#0c070a', '#1c1216', '#33221f', '#523529', '#7e5238', '#a87448'], DULL = ['#17121a', '#2a222c', '#423642', '#5e4e5a', '#7e6c76', '#a08e92', '#c4b4b0'];
  const light = () => (worn() ? RED : GOLD), fire = () => (worn() ? RED : ORG);
  const BLZ = blazePal([[0.95, '#ffd68a', 1], [0.8, '#ff9e3a', 1], [0.62, '#e4581c', 1], [0.44, '#a82c18', 1], [0.27, '#6c1416', 0.95], [0.14, '#360a10', 0.7]]), GLZ = blazePal([[0.95, '#ffdc92', 1], [0.8, '#ffb040', 1], [0.62, '#dc7420', 1], [0.44, '#a04416', 1], [0.27, '#5e2010', 0.95], [0.14, '#2e0e0c', 0.7]]);
  const blz = gold => (worn() ? rsRed() : gold ? GLZ : BLZ);
  const smooth01 = x => smooth(clamp(x, 0, 1)), out3 = x => 1 - (1 - clamp(x, 0, 1)) ** 3, in2 = x => clamp(x, 0, 1) ** 2, back1 = x => { x = clamp(x, 0, 1); const y = x - 1; return 1 + 2.4 * y * y * y + 1.4 * y * y; };

  // ---------------------------------------------------------------- the tools
  const SC = {}, scr = (k, w, h) => { const e = SC[k] = SC[k] || { c: document.createElement('canvas') }; if (e.c.width < w || e.c.height < h) { e.c.width = Math.max(e.c.width, w + 20); e.c.height = Math.max(e.c.height, h + 20); } e.g = e.c.getContext('2d', { willReadFrequently: true }); e.g.setTransform(1, 0, 0, 1, 0, 0); e.g.globalCompositeOperation = 'source-over'; e.g.clearRect(0, 0, e.c.width, e.c.height); return e; };
  // paint(dot): dot(x, y, colour as 32 bits), all of it put down at once
  function ink(q, x0, y0, x1, y1, paint) {
    x0 = Math.max(-40, Math.floor(x0)); y0 = Math.max(-140, Math.floor(y0)); const w = Math.min(AW + 40, Math.ceil(x1)) - x0 + 1, h = Math.min(AH + 40, Math.ceil(y1)) - y0 + 1; if (!(w > 0 && h > 0)) return;
    const S = scr('ink', w, h), im = S.g.createImageData(w, h), D = new Uint32Array(im.data.buffer); paint((x, y, c) => { x -= x0; y -= y0; if (x >= 0 && y >= 0 && x < w && y < h) D[y * w + x] = c; }, x0, y0, x0 + w - 1, y0 + h - 1); S.g.putImageData(im, 0, 0); q.drawImage(S.c, 0, 0, w, h, x0, y0, w, h);
  }
  // fire standing up off a line of points: [x, y] each, r how thick, I how hot
  const burn = (q, pts, r, I, len, t, seed, o = {}) => {
    if (I < 0.08 || pts.length < 2) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = []; for (let i = 0; i < pts.length; i++) { const p = pts[i]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); const rr = k => r * (o.thin ? Math.max(0.12, Math.min(1, k * o.thin, (1 - k) * 6)) : 1), n = pts.length - 1; if (i) S.push([pts[i - 1][0], pts[i - 1][1], rr((i - 1) / n), p[0], p[1], rr(i / n), I * (o.thin ? 0.55 + 0.45 * Math.min(1, i / n * 2) : 1)]); }
    const wd = Math.abs(o.wind || 0) * (y1 - y0 + len * 2) + Math.max(14, r * 1.3 + len * 0.3); bxBlaze(q, S, x0 - wd, y0 - r - len * 2.1, x1 - x0 + wd * 2, y1 - y0 + len * 2.1 + r * 2 + 2, len, t, seed, Object.assign({ pal: blz(), wisp: 0.75, c01: 0 }, o));
  };
  // a cut: a long leaf along pts, pointed at both ends, fattest at o.peak of the way along. Dark inside, one edge lit (side: 1 or -1). T: [outline, inside, body, by the edge, the edge]
  function cut(q, pts, W, T, o = {}) {
    const from = o.from || 0, to = o.to == null ? 1 : o.to, sd = o.side || 1, n = pts.length - 1; if (to - from < 0.02 || n < 1 || W < 0.4) return;
    const len = []; let L = 0; for (let i = 0; i < n; i++) { len.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); L += len[i]; } if (L < 2) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const C = T.map(c => Duo.hex(c)), N = Math.ceil(L * 2.2), NN = pts.map((p, i) => { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(n, i + 1)], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [-(B[1] - A[1]) / d, (B[0] - A[0]) / d]; }), tail = o.tail || 1.15, peak = o.peak || 0.66; ink(q, x0 - W - 2, y0 - W - 2, x1 + W + 2, y1 + W + 2, dot => {
      let i = 0, d0 = 0; for (let s = 0; s <= N; s++) {
        const u = s / N, d = u * L; if (u < from || u > to) continue; while (i < n - 1 && d > d0 + len[i]) { d0 += len[i]; i++; }
        const k = len[i] ? (d - d0) / len[i] : 0, A = pts[i], B = pts[i + 1], x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k), nx = lerp(NN[i][0], NN[i + 1][0], k), ny = lerp(NN[i][1], NN[i + 1][1], k);
        const f = (u - from) / (to - from), w = W * (f < peak ? (f / peak) ** tail : 1 - ((f - peak) / (1 - peak)) ** 1.7), m = Math.ceil(w * 2);
        if (w < 0.55) { dot(Math.round(x), Math.round(y), w < 0.25 ? C[3] : C[4]); continue; }
        for (let j = -m; j <= m; j++) {
          const v = j / 2 * sd, a = v / w; if (Math.abs(a) > 1) continue;
          dot(Math.round(x + nx * j / 2), Math.round(y + ny * j / 2), w - v < 1.05 ? C[4] : w - v < 2.2 && w > 2.2 ? C[3] : v + w < 1.05 ? C[0] : a > 0.2 ? C[2] : C[1]);
        }
      }
    });
  }
  // ---------------------------------------------------------------- fire with somebody in it (second pass, 2026-12-28). The user: "some moves don't cover the enemy when they
  // should", "i dont like it looking like a sticker". js/ash-fire.js (AF) has the rings, the blasts and the light; these are the pieces only these three need
  const put32 = (() => { let c = null, im = null; return (g, w, h, fn) => { if (!im || im.width < w || im.height < h) im = new ImageData(Math.max(w, im ? im.width : 0), Math.max(h, im ? im.height : 0)); const D = new Uint32Array(im.data.buffer), W = im.width; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) D[y * W + x] = fn(y * w + x, x, y); g.putImageData(im, 0, 0, 0, 0, w, h); }; })();
  // one picture in two halves: what's behind them and what's in front. Worked out once for each drawing (hz a second), then each half is put where it belongs.
  // fill(D, w, h, x0, y0, T) lays packed colours in D; near(x, y) says which half a pixel is in
  const HV = new Map();
  function halves(q, name, T, hz, x0, y0, W, H, side, fill, near) {
    const E = Duo.seen(), X1 = Math.min(E[2], Math.ceil(x0 + W)), Y1 = Math.min(E[3], Math.ceil(y0 + H)); x0 = Math.max(E[0], Math.floor(x0)); y0 = Math.max(E[1], Math.floor(y0)); const w = X1 - x0, h = Y1 - y0; if (w < 2 || h < 2) return; const k = Math.floor(T * hz + 1e-6) + hz * 1e5; let e = HV.get(name);
    if (!e) { const mk = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d') }; }; e = { k: -1, b: mk(), f: mk(), D: new Uint32Array(0) }; HV.set(name, e); }
    if (e.k !== k || e.x !== x0 || e.y !== y0 || e.w !== w || e.h !== h) {
      if (e.D.length < w * h) e.D = new Uint32Array(w * h + 6000); const D = e.D; D.fill(0, 0, w * h); fill(D, w, h, x0, y0, Math.floor(T * hz + 1e-6) / hz); for (const s of [e.b, e.f]) if (s.c.width < w || s.c.height < h) { s.c.width = Math.max(s.c.width, w + 30); s.c.height = Math.max(s.c.height, h + 30); }
      put32(e.f.g, w, h, (i, x, y) => { const c = D[i]; if (!c || !near(x + x0, y + y0)) return 0; D[i] = 0; return c; }); put32(e.b.g, w, h, i => D[i]); Object.assign(e, { k, x: x0, y: y0, w, h });
    }
    q.drawImage(side > 0 ? e.f.c : e.b.c, 0, 0, w, h, x0, y0, w, h);
  }
  // how hot each pixel is, and the fire that goes up off it: every pixel over something burning looks down for it
  let HH = new Float32Array(0), HE = new Uint8Array(0); const heatmap = n => { if (HH.length < n) { HH = new Float32Array(n + 8000); HE = new Uint8Array(n + 8000); } HH.fill(-9, 0, n); HE.fill(0, 0, n); return HH; };
  const licks = (w, h, x0, y0, len, T, sd) => { const up = Math.round(len * 1.7); if (up < 2) return; for (let x = 0; x < w; x++) { let src = -1, sv = 0; for (let y = h - 1; y >= 0; y--) { const p = y * w + x; if (HE[p]) { src = y; sv = HH[p]; continue; } if (src < 0) continue; const r = src - y; if (r > up) { src = -1; continue; } const X = x + x0, Y = y + y0, l = len * (0.22 + 1.5 * Duo.nz(X * 0.11 + sd, Y * 0.055 + T * 5.2)), f = r / Math.max(1, l), z = Math.min(0.8, sv) * 0.86 - 0.08 - f * 0.72 + (Duo.nz(X * 0.24 + 5, Y * 0.1 + T * 8) - 0.5) * 0.5; if (f < 1.2 && z > 0.05) HH[p] = z; } } };
  const tones = (D, w, h, x0, y0, C, eat, sd) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, z = HH[i]; if (z < 0.03 || (eat > 0.12 && Duo.nz((x + x0) * 0.11 + sd, (y + y0) * 0.11 + 7) < (eat - 0.12) * 1.12)) continue; D[i] = AF.tone(C, z, x + x0, y + y0); } };
  // THE AIR A BLADE WENT THROUGH, ON FIRE: E: [inner x, y, point x, y] all along the swing, cl: how far along the point is at each. Hottest where the blade is now and
  // along the way its point went; behind that it comes apart in strands that follow the swing. o: from, to, eat, deep (how much of the blade's length burns), licks, seed, R
  function sweep(q, name, T, side, near, E, cl, len, o) {
    const from = o.from || 0, to = o.to == null ? 1 : o.to, eat = o.eat || 0, sd = o.seed || 0, lt = clamp((o.late || 0) / 0.1, 0, 1), lick = o.licks == null ? 10 : o.licks; if (to - from < 0.03 || eat >= 1) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of E) { x0 = Math.min(x0, p[0], p[2]); x1 = Math.max(x1, p[0], p[2]); y0 = Math.min(y0, p[1], p[3]); y1 = Math.max(y1, p[1], p[3]); } y1 = Math.min(y1, o.floor == null ? 999 : o.floor);
    halves(q, name, T, o.hz || 24, x0 - 3, y0 - lick * 1.7 - 3, x1 - x0 + 6, y1 - y0 + lick * 1.7 + 6, side, (D, w, h, X0, Y0, t) => {
      const H = heatmap(w * h), n = E.length - 1, N = Math.ceil(len * 1.5); let i = 0; for (let s = 0; s <= N; s++) {
        const u = s / N; if (u < from || u > to) continue; while (i < n - 1 && u > cl[i + 1]) i++; const m = clamp((u - cl[i]) / Math.max(1e-6, cl[i + 1] - cl[i]), 0, 1), A = E[i], B = E[i + 1], ix = lerp(A[0], B[0], m), iy = lerp(A[1], B[1], m), ox = lerp(A[2], B[2], m), oy = lerp(A[3], B[3], m), bl = Math.hypot(ox - ix, oy - iy) || 1, b = (u - from) / (to - from), wf = bl * (o.deep || 0.6) * Math.pow(b, 0.8) * (0.8 + 0.4 * Duo.nz(u * len * 0.05 + sd, 2)) * (1 - 0.55 * eat), M = Math.ceil(wf * 1.45), a = u * len;
        for (let j = 0; j <= M; j++) { const d = j / 1.45, e = M ? j / M : 0, r = 1 - d / bl; if (r < 0) break; const X = Math.round(lerp(ix, ox, r)) - X0, Y = Math.round(lerp(iy, oy, r)) - Y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const st = Duo.nz(d * 0.3 + sd, a * 0.024 - t * 3.4), s2 = Duo.nz(d * 0.85 + 7, a * 0.05 - t * 5.5); if (e > 0.42 + st * 0.85) continue; const z = 0.24 + 0.46 * b * b + 0.36 * Math.max(0, 1 - e * 4.5) * (0.5 + 0.5 * b) + (st - 0.5) * 1.05 + (s2 - 0.5) * 0.42 - e * 0.26 - eat * 0.55 + (b > 0.93 ? 0.16 * (1 - lt) : 0) - lt * 1.7 * Math.max(0, b - 0.66) * (0.6 + s2) * 2, k = Y * w + X; if (z > H[k]) { H[k] = z; HE[k] = z > 0.12 ? 1 : 0; } }
      }
      licks(w, h, X0, Y0, lick, t, sd); if (o.dull) { const C = Duo.ramp(DULL); for (let i = 0; i < w * h; i++) if (H[i] > 0.4) D[i] = C[H[i] > 0.8 ? 4 : H[i] > 0.6 ? 3 : 2]; } else tones(D, w, h, X0, Y0, Duo.ramp(o.R || AF.pal()), eat, sd);
    }, near);
  }
  // several bands of fire at once, each its own colour, each going round somebody: L: [{ P: [x, y, z], W, R, hot, seed, from, to }], z over 0 in front of them. All worked out in one go,
  // however tightly a band turns (AF.swipe's strokes come apart like a comb there). o: age, life, licks, peak, hz
  let HS = new Uint8Array(0);
  function bands(q, name, T, side, L, o) {
    const eat = clamp((o.age || 0) / (o.life || 0.45), 0, 1), lick = (o.licks == null ? 10 : o.licks) * (0.45 + 0.85 * smooth01((o.age || 0) / 0.16)), pk = o.peak || 0.7; if (eat >= 1) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, mw = 0; for (const b of L) { mw = Math.max(mw, b.W); for (const p of b.P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } } let WW = 0, X_ = 0, Y_ = 0;
    halves(q, name, T, o.hz || 24, x0 - mw - 3, y0 - mw - lick * 1.7 - 3, x1 - x0 + mw * 2 + 6, y1 - y0 + mw * 2 + lick * 1.7 + 6, side, (D, w, h, X0, Y0, t) => {
      const H = heatmap(w * h); if (HS.length < w * h) HS = new Uint8Array(w * h + 8000); WW = w; X_ = X0; Y_ = Y0; const thin = 1 - 0.7 * eat;
      L.forEach((b, bi) => {
        const P = b.P, n = P.length - 1, sd = b.seed || 0, from = b.from || 0, to = b.to == null ? 1 : b.to; if (to - from < 0.02) return; const N = [], len = [0]; for (let i = 0; i < n; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], d = Math.hypot(dx, dy); len.push(len[i] + d); N.push(d > 0.01 ? Math.atan2(dy, dx) : i ? N[i - 1] : 0); } const Lg = len[n] || 1;
        for (let i = 0; i < n; i++) { const a0 = i ? N[i - 1] : N[i]; let da = N[i] - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); const m = Math.max(1, Math.ceil(Math.max((len[i + 1] - len[i]) * 1.5, Math.abs(da) * b.W * 1.6)));
          for (let s = 0; s < m; s++) { const u = s / m, d = lerp(len[i], len[i + 1], u), k = d / Lg; if (k < from || k > to) continue; const f = (k - from) / (to - from), sh = f < pk ? (f / pk) ** 0.9 : Math.pow(1 - (f - pk) / (1 - pk), 0.6), hw = Math.max(0.6, b.W * sh * thin * (0.84 + 0.32 * Duo.nz(d * 0.06 + sd, t * 3))), an = a0 + da * u, nx = -Math.sin(an), ny = Math.cos(an), x = lerp(P[i][0], P[i + 1][0], u), y = lerp(P[i][1], P[i + 1][1], u), fr = lerp(P[i][2] || 0, P[i + 1][2] || 0, u) >= 0 ? 1 : 0, M = Math.ceil(hw * 1.7);
            for (let j = -M; j <= M; j++) { const v = j / 1.7, a = v / hw; if (a < -1 || a > 1) continue; const X = Math.round(x + nx * v) - X0, Y = Math.round(y + ny * v) - Y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const p = Y * w + X, st = Duo.nz(d * 0.05 + sd - t * 5, v * 0.42 + 9), s2 = Duo.nz(d * 0.13 + sd - t * 8, v * 0.8 + 3), z = 0.6 + 0.4 * a * (b.hot || 1) + (st - 0.5) * 0.85 + (s2 - 0.5) * 0.34 + (f > 0.86 ? 0.14 : 0) - (1 - f) * 0.26 - eat * 0.55 + (hw < 1.6 ? 0.26 : 0) - (fr ? 0 : 0.08), o0 = HE[p] ? HS[p] & 1 : -1; if (fr > o0 || (fr === o0 && z > H[p])) { H[p] = z; HE[p] = 1; HS[p] = bi * 2 + fr; } } } }
      });
      const up = Math.round(lick * 1.7); if (up > 1) for (let x = 0; x < w; x++) { let src = -1, sv = 0, ss = 0; for (let y = h - 1; y >= 0; y--) { const p = y * w + x; if (HE[p]) { src = y; sv = H[p]; ss = HS[p]; continue; } if (src < 0) continue; const r = src - y; if (r > up) { src = -1; continue; } const X = x + X0, Y = y + Y0, l = lick * (0.2 + 1.6 * Duo.nz(X * 0.11 + ss * 3, Y * 0.055 + t * 5.2)), f = r / Math.max(1, l), z = Math.min(0.8, sv) * 0.86 - 0.08 - f * 0.72 + (Duo.nz(X * 0.24 + 5, Y * 0.1 + t * 8) - 0.5) * 0.5; if (f < 1.2 && z > 0.05) { H[p] = z; HS[p] = ss; } } }
      const C = L.map(b => Duo.ramp(b.R)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, z = H[i]; if (z < 0.03 || (eat > 0.15 && Duo.nz((x + X0) * 0.12 + 3, (y + Y0) * 0.12 + 7) < (eat - 0.15) * 1.15)) continue; D[i] = AF.tone(C[HS[i] >> 1], z, x + X0, y + Y0); }
    }, (x, y) => HS[(y - Y_) * WW + x - X_] & 1);
  }
  // fire standing along a line on the floor: at(x) says how high it is there. side: -1 all of it, behind them, 1 the near part, low, round their feet. o: x0, x1, y, at, k (how alive), near, gaps, seed
  function hedge(q, name, T, side, o) {
    const k = o.k == null ? 1 : o.k; if (k < 0.03) return; const C = Duo.ramp(o.R || AF.pal()), nr = side > 0, x0 = Math.min(o.x0, o.x1) - 6, x1 = Math.max(o.x0, o.x1) + 6, sd = o.seed || 0, dp = o.deep == null ? 5 : o.deep, mul = nr ? (o.near == null ? 0.42 : o.near) : 1, gap = nr ? 0.18 + (o.gaps || 0) : 0.05; let top = 0; const cx = Math.floor(x0) - 10, cn = Math.ceil(x1 - x0) + 22, A = new Float32Array(cn); for (let i = 0; i < cn; i++) { const x = cx + i, a = o.at(x) * mul; top = Math.max(top, a); A[i] = a < 2 ? 0 : a * (0.42 + 0.95 * Duo.nz(x * 0.055 + sd, T * 1.6 + 3)); } top *= 1.36;
    Duo.cel(q, name + side, T, o.hz || 24, x0, o.y - top - dp, x1 - x0, top + dp * 2 + 3, (x, y, t) => {
      const mid = 1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2, v = o.y + (nr ? dp : -dp) * Math.sqrt(Math.max(0, mid)) + (Duo.nz(x * 0.16 + sd, t * 3 + 5) - 0.5) * 5 - y; if (v < 0) return 0; const X = x + (Duo.nz(v * 0.045 + sd, t * 2.4) - 0.5) * Math.min(16, v * 0.3), hh = A[clamp(Math.round(X) - cx, 0, cn - 1)]; if (hh < 2) return 0; const f = v / hh; if (f > 1.3) return 0;
      const n1 = Duo.nz(X * 0.085 + sd, v * 0.032 - t * 3.6), n2 = Duo.nz(X * 0.2 + sd + 9, v * 0.08 - t * 6.4), z = 0.94 - 0.98 * Math.pow(f, 1.1) + (n1 - 0.5) * 1.3 + (n2 - 0.5) * 0.62 - (1 - k) * 0.8 - (v < 4 ? 0.3 * (1 - v / 4) : 0); return z < gap ? 0 : AF.tone(C, z * (nr ? 0.98 : 0.86), x, y);
    }, { ph: nr ? 0 : 0.5 });
  }
  // the cut in the floor itself: black, its sides broken, light down in it that cools
  function split(q, x0, x1, hx, y, W, dt, life, sd, R, cold) {
    const C = Duo.ramp(R || AF.pal()), op = out3(dt / 0.12), cool = cold == null ? clamp((dt - 0.3) / 1.0, 0, 1) : cold, end = smooth01((dt / life - 0.76) / 0.24), a = Math.min(x0, x1), b = Math.max(x0, x1), K = [Duo.hex('#0b0609'), Duo.hex('#1a0e12', 190)]; if (end >= 1) return;
    Duo.cel(q, 'auSpl' + Math.round(sd) % 3, dt, dt < 0.2 ? 60 : 24, a - 2, y - W * 2 - 5, b - a + 4, W * 4 + 10, (X, Y) => { const s = Math.abs(X - hx) / Math.max(4, X < hx ? hx - a : b - hx); if (s > op) return 0; const c = y + (Duo.nz(X * 0.07 + sd, 3) - 0.5) * 9 * s - 2.4 * (X - hx) / (b - a), w = W * Math.pow(1 - s, 0.55) * (0.5 + 0.9 * Duo.nz(X * 0.16 + sd, 9)) + 0.3, d = Math.abs(Y - c) * 1.25; if (d > w + 1.6 || bayer(X, Y) < end) return 0; if (d > w) return K[1]; const z = (1 - d / w) * 1.1 + (Duo.nz(X * 0.13 + sd, Y * 0.3 + dt * 2) - 0.5) * 0.5 - cool * 0.95; return z < 0.22 ? K[0] : C[clamp(1 + z * 5.6 | 0, 1, 6)]; });
  }
  // how big somebody is, from the picture of them: the middle of it (x), how tall, half how wide
  const sizes = (V, u) => { const v = V.of(u), st = v && v.st, k = st && st.sc || 1, A = V.artOf(u); if (!st || !st.w) return { x: u.x, h: A.tall || 50, w: A.front || 24 }; const s = v.flip ? -1 : 1; return { x: v.x + s * clamp(st.ox + st.w * k / 2, -40, 40), h: clamp(-st.oy - 4, 34, 160), w: clamp(st.w * k * 0.4, 18, 100) }; };
  // lines of light in somebody's own body where a blade went through: L: [{ x, y (on the stage), a, t0, w }], all at once. up(t) lights them all again
  const lines = (q, u, L, t, up = 0, cool = 2.2) => { const v = View.of(u); if (!v || !L.length || (u.down && v.alpha === 0)) return; const f = v.flip ? -1 : 1, C = Duo.ramp(AF.pal()), G = L.map(l => ({ x: (l.x - u.x) * f, y: l.y - u.y, c: Math.cos(l.a) * f, s: Math.sin(l.a), k: Math.max(up, 0.3 * (1 - clamp((t - l.t0 - 0.2) / cool, 0, 1)) + 0.75 * Math.exp(-(t - l.t0) * 6)), w: l.w || 7 })).filter(g => g.k > 0.04); if (!G.length) return; AF.onBody(q, v, (X, Y) => { let z = 0; const n = (Duo.nz(X * 0.2, Y * 0.2) - 0.5) * 2.6; for (const g of G) { const d = Math.abs(-(X - g.x) * g.s + (Y - g.y) * g.c) + n, W = g.w * (0.12 + 0.88 * g.k) + 0.6; if (d < W) z = Math.max(z, (1 - d / W) * (0.3 + 0.82 * g.k)); } return z < 0.2 ? 0 : z < 0.3 && bayer(X, Y) > z * 3 ? 0 : C[Math.min(6, 1.6 + z * 5 | 0)]; }); };
  // a light that goes where something goes: at(t): [x, how much]. Everyone near has it on the side it's on
  const lamp = (t0, life, r, at) => { const o = { x: 0, r, t0, t1: t0 + life }; o.a = T => { const [x, k] = at(T + t0); o.x = x; return k; }; AF.L.push(o); return o; };
  const glow = (V, x, y, r, col, a, t, life) => Boost.light(V, x, y, r, col, a, t, life), shake = (V, t, amp, dir, len, down) => { V.shake = { t0: t, amp: amp * (calm() ? 0.5 : 1), dir, len, down: !!down }; };
  // where his blade is in the picture just drawn: [guard x, y, point x, y]
  const bladeOf = v => { const st = v && v.st, p = v && v.p; if (!p) return null; let E = st && st.edge, up = E ? Math.round((p.air || 0) * 0.8) : 0; if (!E) { if (!v.art.edge) return null; E = v.art.edge(p); } const s = v.flip ? -1 : 1, a = E[0], b = E[E.length - 1], y = v.y + (v.lift || 0) - up; return [v.x + a.x * s, y + a.y, v.x + b.x * s, y + b.y]; };

  // ---------------------------------------------------------------- sounds: recordings the game has, laid over each other; the part after is for a page without them
  const snd = (n, layers, f) => { SOUNDS[n] = (S, t, arg) => {
    const B = typeof CombatAccents !== 'undefined' && CombatAccents.buffers, L = layers && B && layers.map(([id, ...r]) => [B.get(Array.isArray(id) ? id[Math.floor(Math.random() * id.length)] : id), ...r]); if (!L || L.some(q => !q[0])) return f(S, t, arg);
    for (const [buf, g, rate = 1, late = 0] of L) { const v = S.ac.createBufferSource(), a = S.ac.createGain(); v.buffer = buf; v.playbackRate.value = rate; a.gain.value = g; v.connect(a); a.connect(S.out); v.start(t + late * (S.k || 1)); }
  }; };
  snd('auGrow', [['ting', 0.26, 0.62], ['fire', 0.42, 1.3]], (S, t) => { S.fire(t, { dur: 0.4, f0: 400, fp: 2000, f1: 600, gain: 0.18 }); });
  snd('auFull', [['blast', 0.4, 0.74], ['ting', 0.3, 0.42], ['fire', 0.5, 0.8, 0.02]], (S, t) => { S.thump(t, { f0: 120, f1: 50, dur: 0.4, gain: 0.4 }); S.fire(t, { dur: 0.6, f0: 260, fp: 1500, f1: 300, gain: 0.2 }); });
  snd('auCut', [[['slash', 'slice'], 0.6, 0.86], ['sweep', 0.3, 1.3]], (S, t) => { S.swish(t, { dur: 0.18, f0: 1300, fp: 3600, f1: 1200, gain: 0.2 }); });
  snd('auSlam', [['chop', 0.8, 0.54], ['impact', 0.8, 0.52], ['blast', 0.7, 0.6, 0.01], ['stone', 0.5, 0.66, 0.05]], (S, t) => { S.thump(t, { f0: 96, f1: 26, dur: 0.5, gain: 0.7 }); });
  snd('auOut', [['hiss', 0.3, 0.7], ['embers', 0.4, 0.86, 0.05]], (S, t) => { S.noise(t, 0.5, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.1 }); });
  snd('auStand', [['fire', 0.7, 0.62], ['gravel', 0.34, 0.7], ['blast', 0.3, 0.62]], (S, t) => { S.fire(t, { dur: 0.8, f0: 180, fp: 1200, f1: 400, gain: 0.24 }); });
  snd('auLeap', [['wind', 0.6, 1.1], ['fire', 0.5, 1.1]], (S, t) => { S.swish(t, { dur: 0.4, f0: 500, fp: 2000, f1: 700, gain: 0.18 }); });
  snd('auPair', [['slash', 0.56, 0.9], ['slice', 0.5, 0.78, 0.035], ['fire', 0.44, 1.05, 0.02]], (S, t) => { for (const d of [0, 0.035]) S.swish(t + d, { dur: 0.18, f0: 1400, fp: 3600, f1: 1200, gain: 0.18 }); });
  snd('auWhorl', [['chop', 0.76, 0.6], ['slice', 0.6, 0.6, 0.03], ['blast', 0.8, 0.54], ['fire', 0.8, 0.58, 0.03], ['body', 0.7, 0.46]], (S, t) => { S.thump(t, { f0: 92, f1: 24, dur: 0.6, gain: 0.7 }); S.fire(t, { dur: 1, f0: 220, fp: 1600, f1: 240, gain: 0.24 }); });
  snd('auGone', [['wind', 0.6, 0.72], ['embers', 0.5, 0.8, 0.05], ['hiss', 0.2, 0.6, 0.1]], (S, t) => { S.noise(t, 0.9, { filter: 'bandpass', f0: 900, f1: 260, gain: 0.2 }); });

  // ---------------------------------------------------------------- his poses. bk: how far past the place he strikes from (0.5 is inside them, 1 as far behind), jy: a leap, roll: head over heels
  for (const n in P) for (const [c, z] of [['jy', 0], ['roll', 0], ['piv', 24]]) if (P[n][c] === undefined) P[n][c] = z;
  const add = (n, q, x) => { P[n] = gcFlat(q, Object.assign({ adv: 1, air: 0, bk: 0, dz: 0, jy: 0, roll: 0, piv: 24 }, x)); }, as = (n, from, x) => { P[n] = Object.assign({}, P[from], x); };
  // Last Ember: down from the shoulder, back up, straight down from over his head, and up off the floor. Each ends where the next begins
  add('auG1', ashPose([-6, 11, -3], [5, -11, 6], [-9, 7, 94], [-1.0, 1.84], 0.95), { coil: 1, bk: -0.03 });
  add('auC1', ashPose([8, 9, 8], [16, -7], [31, 4, 74], [-0.1, -0.06], -0.5), { bk: 0.03 });
  add('auF1', ashPose([-5, 6, 5], [11, -10], [-6, -5, 53], [-2.54, -0.24], -1.04), { bk: 0.02 });
  add('auC2', ashPose([8, 11, 5], [16, -6], [31, 7, 66], [-0.12, 0.2], 0.05), { bk: 0.05 });
  add('auF2', ashPose([-4, 14, -4], [7, -7, 9], [-2, 4, 110], [0, 2.36], 0.42), { coil: 1, bk: 0.03 });
  add('auC3', ashPose([9, 8, 9], [17, -6, 0, 2], [33, 3, 78], [0, -0.18], -0.3), { bk: 0.06 });
  add('auF3', ashPose([-8, 5, 7], [6, -12], [-12, 5, 39], [-2.86, -0.24], 0.74), { coil: 1, bk: 0.03 });
  add('auC4', ashPose([7, 13, 4], [14, -6, 6], [31, 5, 60], [-0.06, 0.24], -0.56), { air: 8, bk: 0.05 });
  add('auF4', ashPose([3, 14, -5], [12, -9, 12, 3], [10, 6, 106], [0, 1.86], -0.2), { air: 30, bk: 0.03 });
  add('auHang', ashPose([-3, 15, -6], [9, -5, 17, 11], [-4, 4, 112], [0, 2.3], 0.4), { air: 52, bk: 0.0, coil: 1 });
  add('auCoil', ashPose([-6, 14, -10], [10, -4, 19, 13], [-13, 4, 108], [0, 2.8], 0.6), { air: 60, bk: -0.06, coil: 1 });
  add('auSlam', ashPose([9, 8, 10], [18, -6, 0, 3], [31, 3, 78], [0, -0.52], -0.4), { bk: 0.14 });
  add('auSlamF', ashPose([10, 5, 13], [19, -6, 0, 4], [29, 3, 66], [0, -0.52], -0.5), { bk: 0.14 });
  // Twin Embers: a high cut, a spin into a level one, over their head to the other side, and flat out through them
  add('auT1G', ashPose([-7, 12, -5], [6, -10, 8], [-12, 4, 105], [0, 2.86], 0.56), { coil: 1, air: 6, bk: -0.04 });
  add('auT1', ashPose([9, 7, 10], [17, -6, 0, 2], [33, 3, 74], [0, -0.16], -0.28), { bk: 0.04 });
  add('auT1F', ashPose([9, 5, 11], [17, -5, 0, 2], [26, -6, 56], [-0.7, -0.4], -0.6), { bk: 0.04 });
  const lvl = ashPose([-6, 7, 2], [7, -11], [-15, 10, 66], [-2.89, 0.12], 1.04, [12, -8, 71]), lvC = ashPose([8, 8, 7], [15, -7], [33, 6, 62], [-0.1, 0.04], -0.5, [-5, -16, 87]);
  add('auT2A', gcMore(lvl, { spin: PI }), { bk: -0.05, coil: 1 }); add('auT2G', gcMore(lvl, { spin: PI * 2 }), { bk: -0.02, coil: 1 });
  add('auT2', gcMore(lvC, { spin: PI * 2 }), { bk: 0.07 }); add('auT2F', gcMore(ashPose([7, 6, 6], [15, -7], [6, -13, 56], [-2.3, -0.2], -1.1, [6, 12, 74]), { spin: PI * 2 }), { bk: 0.06 }); as('auT2Z', 'auT2F', { spin: 0 });
  add('auV0', ashPose([-3, 4, 7], [9, -9], [-14, 6, 48], [-2.9, 0.1], 0.5, [12, -9, 44]), { bk: 0.02 });
  as('auV1', 'ulHang', { adv: 1, air: 0, bk: 0.5, jy: 64, roll: 190, piv: 30, dz: 0 });
  const low = ashPose([-7, 5, 9], [7, -11], [-14, 9, 55], [-2.97, 0.08], 0.89, [14, -9, 58]);
  add('auV2', gcMore(low, { spin: PI }), { bk: 1.02, roll: 360, piv: 30, dz: 0 }); add('auV2Z', gcMore(low, { spin: PI }), { bk: 1.02 });
  add('auV3', gcMore(ashPose([-10, 4, 10], [6, -14], [-17, 9, 52], [-2.97, 0.04], 1.05, [13, -9, 56]), { spin: PI }), { bk: 1.09, coil: 1 });
  add('auX', gcMore(ashPose([7, 6, 12], [13, -10, 5, 4], [34, 6, 60], [-0.06, 0.1], -0.7, [-4, -15, 78]), { spin: PI }), { bk: 0.6, dz: -4 });
  add('auXS', gcMore(ashPose([-4, 5, -3], [12, -12], [8, -8, 66], [-2.4, 0.3], -1.11, [-17, 9, 52]), { spin: PI }), { bk: -0.14, dz: -2 });
  add('auXR', gcMore(ashPose([-2, 8, 0], [10, -11], [2, -8, 60], [-2.3, -0.1], -0.9, [-10, 9, 54]), { spin: PI }), { bk: -0.18 });

  // only when each pose is reached changes, never when a blow lands
  const keys = (id, L) => L.forEach((k, i) => { if (k) M[id].blows[i].keys = k; });
  keys('lastEmber', [null, null,
    [[-0.48, 'ready', 0.1], [-0.27, 'dash', 0.15, 'out'], [-0.14, 'auG1', 0.11], [0, 'auC1', 0.12, 'in'], [0.12, 'auF1', 0.1, 'out']],
    [[0, 'auC2', 0.12, 'in'], [0.12, 'auF2', 0.11, 'out']],
    [[0, 'auC3', 0.12, 'in'], [0.12, 'auF3', 0.11, 'out']],
    [[0, 'auC4', 0.12, 'in'], [0.13, 'auF4', 0.12, 'out']],
    [[-0.3, 'auHang', 0.2, 'out'], [-0.12, 'auCoil', 0.14, 'out'], [0, 'auSlam', 0.12, 'in'], [0.16, 'auSlamF', 0.12, 'out']]]);
  keys('twinEmbers', [null, null,
    [[-0.48, 'ready', 0.1], [-0.27, 'dash', 0.15, 'out'], [-0.14, 'auT1G', 0.12], [0, 'auT1', 0.13, 'in'], [0.1, 'auT1F', 0.08, 'out']],
    [[-0.24, 'auT2A', 0.13], [-0.13, 'auT2G', 0.11, 'lin'], [0, 'auT2', 0.12, 'in'], [0.1, 'auT2F', 0.09, 'out'], [0.101, 'auT2Z', 0.001]],
    [[-0.52, 'auV0', 0.05], [-0.37, 'auV1', 0.15, 'out'], [-0.23, 'auV2', 0.14, 'in'], [-0.229, 'auV2Z', 0.001], [-0.12, 'auV3', 0.1, 'out'], [0, 'auX', 0.12, 'in'], [0.17, 'auXS', 0.16, 'out'], [0.42, 'auXR', 0.2]]]);
  // (these two were kept out of the rework of how he moves, by name: feet first, hands last, and drawn sixty times a second)
  const ALIAS = {}; for (const id of MINE) ALIAS[id] = Object.create(M[id], { name: { value: 'ash' } });
  const ak0 = actionKeys; actionKeys = function (a) { const K = ak0.apply(this, arguments); if (his(a)) K.move = ALIAS[a.id]; return K; };
  const so0 = View.strokeOn; View.strokeOn = function (a) { return his(a) || so0.apply(this, arguments); };
  const dt0 = View.dispTime; View.dispTime = function (a) { if (!his(a)) return dt0.apply(this, arguments); const m = a.move, n = m.name; m.name = 'ash'; try { return dt0.apply(this, arguments); } finally { m.name = n; } };
  const live0 = ART.heroGC.live, AS = { move: { who: 'hero' } }; ART.heroGC.live = function (v, p, t, act, action) { return live0.call(this, v, p, t, act, his(action) ? AS : action); };

  // ---------------------------------------------------------------- what the old ones showed, taken off
  const ACT = {}, BEAT = {}, LAND = {}, quiet = f => { const L = new Set(Fx.list), sh = View.shake, n = View.lights.length, fl = HeroFx.flashes.length, r = f(); Fx.list = Fx.list.filter(q => L.has(q)); View.shake = sh; View.lights.length = Math.min(View.lights.length, n); HeroFx.flashes.length = Math.min(HeroFx.flashes.length, fl); return r; };
  const act0 = HeroFx.act; HeroFx.act = function (V, a, t, due, dir) { if (!his(a)) return act0.apply(this, arguments); const r = quiet(() => act0.apply(this, arguments)); ACT[a.id](V, a, t, due, dir); return r; };
  const land0 = HeroFx.land; HeroFx.land = function (V, e) { const a = e.act; if (!his(a)) return land0.apply(this, arguments); const r = quiet(() => land0.apply(this, arguments)); LAND[a.id](V, e, a, hitOf(e.grade)); return r; };
  const key0 = HeroFx.chargeKey; HeroFx.chargeKey = function (V, e) { const a = e.act; if (!his(a)) return key0.apply(this, arguments); const r = quiet(() => key0.apply(this, arguments)); BEAT[a.id](V, e, a, hitOf(e.grade)); return r; };
  const heat0 = HeroFx.heatChange; HeroFx.heatChange = function (V, u, v, n) { const a = V.F && V.F.act; if (n > 0 && his(a) && a.actor === u) return; return heat0.apply(this, arguments); };
  const chg0 = HeroFx.drawCharge; HeroFx.drawCharge = function () { if (this.ult && (his(this.ult.a) || film(this.ult.a))) return; return chg0.apply(this, arguments); };          // (no loose embers drawn in)
  const smear0 = View.smearAt; View.smearAt = function (a) { return his(a) || film(a) ? null : smear0.apply(this, arguments); };          // (the fire off his blade is the trail of it: the flat crescent the sprite has would lie on top)
  // the two of them stand either side of it: the picture is on it, not between him and it
  const cam0 = HeroFx.camera; HeroFx.camera = function (t, V) { const r = cam0.apply(this, arguments), U = this.ult; if (!r || !U || U.a.id !== 'twinEmbers' || !his(U.a)) return r; const m = smooth01((t - U.t0 - this.panAt(U.a)) / 0.3), tv = V.of(U.a.target), k = this.cut(t); if (tv && !U.a.done) r.x += (tv.x - V.strikeAt(U.a).x) / 2 * m * k; else if (tv) r.x += (tv.x - V.strikeAt(U.a).x) / 2 * m * k * (1 - smooth01((t - U.a.lastL - 0.9) / 0.4)); r.z = Math.max(1, r.z - 0.06 * m * k); const f = fallOf(U.a); if (f && !U.a.done) r.y -= 14 * smooth01((t - f.L + 0.62) / 0.2) * (1 - smooth01((t - f.L + 0.24) / 0.14)); return r; };
  // a blow lands: how long it all holds still, and nothing white
  const HOLD = { lastEmber: [0, 0, 0.05, 0.05, 0.055, 0.07, 0.3], twinEmbers: [0, 0, 0.12, 0.13, 0.32] }, DROP = new Set(['burst', 'star', 'cut', 'ring', 'streak', 'slash', 'sparks', 'finCrescent', 'finFlare']);
  const told = new Set(), tempo0 = View.tempo; View.tempo = function () { const L = new Set(Fx.list), r = tempo0.apply(this, arguments); told.clear(); for (const q of Fx.list) if (!L.has(q) && !(q.type === 'ring' && q.tones && q.tones[0] === '#c8b8d8')) told.add(q); return r; };
  const hl0 = View.heroLands; View.heroLands = function (e) {
    const a = e.act; if (film(a) && !e.evaded) { const L = new Set(Fx.list), n0 = this.lights.length, r = hl0.call(this, e); for (let i = n0; i < this.lights.length; i++) this.lights[i].a *= 0.45; Fx.list = Fx.list.filter(q => L.has(q) || told.has(q) || !DROP.has(q.type)); return r; }
    if (!his(a) || e.blow.def.beat || e.evaded) return hl0.call(this, e); const L = new Set(Fx.list), n0 = this.lights.length, r = hl0.call(this, e), g = e.grade, hit = hitOf(g), fall = e.blow.def.ult === 'fall';
    for (let i = n0; i < this.lights.length; i++) this.lights[i].a *= 0.55; if (e.finale) { const f = HeroFx.flashes[HeroFx.flashes.length - 1]; if (f && f.t0 === e.t) Object.assign(f, { a: 0.16, col: '#ffc48a' }); }
    Fx.list = Fx.list.filter(q => L.has(q) || told.has(q) || !DROP.has(q.type));
    if (this.warp && this.warp.act === a) { const H = HOLD[a.id][e.blow.i] || 0.05, v = this.of(a.target); if (hit && !e.finale) this.warp.hold = H * (g === 'clean' ? 1 : 0.75) + (e.crit ? 0.03 : 0); if (v && v.hit) v.hit.hold = this.warp.hold; if (typeof H63 !== 'undefined' && !e.finale) H63.soften(this.warp, a, e.blow); const Q = a.auS; if (Q && fall && hit) { Q.T = e.t; Q.hold = this.warp.hold; } }
    return r;
  };
  const fallOf = a => a.blows.find(b => b.def.ult === 'fall'), kOf = V => clamp((V || 50) / 54, 0.9, 1.3), Q_ = g => (g === 'clean' ? 1 : g === 'good' ? 0.7 : 0.2);

  // ================================================================ LAST EMBER
  // the sword of light: it stands on his own blade, whichever way that points. S: { v, a, steps: [{ t, n, w }], out }
  const lenOf = (S, t) => { let L = 20 * smooth01((t - S.t0) / 0.5), W = 2 * smooth01((t - S.t0) / 0.5); for (const s of S.steps) if (t >= s.t) { const k = back1((t - s.t) / 0.24); L += s.n * k; W += s.w * k; } return [L, W]; };
  // which half of it is behind them: whatever is past the middle of them, with a torn edge between the two
  const past = (x, d) => (X, Y) => (X - x) * d < (Duo.nz(Y * 0.14 + 3, X * 0.02 + 1) - 0.5) * 11;
  // where it is just now: [grip x, y, one step along it x, y, how long, how wide], or null
  const lightAt = (S, t) => { const B = bladeOf(S.v); if (!B) return null; let [L, W] = lenOf(S, t); const go = S.out != null && t > S.out ? clamp((t - S.out) / 0.3, 0, 1) : 0, d = Math.hypot(B[2] - B[0], B[3] - B[1]) || 1, ux = (B[2] - B[0]) / d, uy = (B[3] - B[1]) / d, f = clamp(d / 20.5, 0.45, 1.05), jit = S.coil && t > S.coil && t < S.coil + 0.2 ? (Math.floor(t * 40) % 2 ? 0.9 : -0.9) : 0; return { x: B[0] - uy * jit, y: B[1] + ux * jit, ux, uy, L: L * f * (1 - in2(go)), W: W * (1 - 0.6 * go), go }; };
  // White down its middle, light running out along it to the point; its cutting edge is clean, and off its back and its point it burns. What's in them is behind them: only its
  // near half is in front
  FX_KINDS.auLight = function (q, e, u, dt, t) {
    const S = e.S, a = S.a, G = lightAt(S, t); if (!G) return; if (G.go >= 1) { e.life = dt; return; } const { x: gx, y: gy, ux, uy, L, W } = G; if (L < 3) return; const last = S.steps.length ? S.steps[S.steps.length - 1].t : S.t0, flare = Math.exp(-Math.max(0, t - last) * 5), ground = S.T != null && t >= S.T - 0.02 ? a.target.y + 3 : 1e9, sd = e.dir, burnW = W * (1.1 + 1.7 * flare) + 2.5, tip = W * (1.6 + 1.6 * flare), out = L + tip, xs = [gx - ux * 3, gx + ux * out], ys = [gy - uy * 3, gy + uy * out], P = burnW + W + 2, C = Duo.ramp(light()), side = e.back ? -1 : 1; if (e.back) e.hitBehind = a.target;
    halves(q, 'auLight', t, 60, Math.min(...xs) - P, Math.min(...ys) - P, Math.abs(xs[1] - xs[0]) + P * 2, Math.min(ground - Math.min(...ys) + P, Math.abs(ys[1] - ys[0]) + P * 2), side, (D, w, h, x0, y0) => {
      const tk = Math.floor(t * 30) / 30; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = x + x0 + 0.5 - gx, dy = y + y0 + 0.5 - gy, s = dx * ux + dy * uy; if (s < -2 || s > out || y + y0 > ground) continue; const v = (-dx * uy + dy * ux) * sd; if (Math.abs(v) > P) continue;
        const k = s / L, wd = k > 1 ? 0 : W * (k < 0.1 ? 0.5 + 0.5 * k / 0.1 : k < 0.68 ? 1 - 0.12 * (k - 0.1) / 0.58 : 0.88 * (1 - ((k - 0.68) / 0.32) ** 1.7)), av = Math.abs(v), cut1 = v > 0;
        if (av <= wd || (k <= 1 && av < 0.7)) {          // the blade: a white heart, light running along it, one clean edge
          const n = Duo.nz(s * 0.045 - tk * 8, v * 0.42 + 30), m = Duo.nz(s * 0.13 - tk * 15, v * 0.8 + 9), e0 = wd > 0.8 ? av / wd : 0; if (cut1 && wd - av < 1.1 && wd > 1.6) { D[y * w + x] = C[6]; continue; }
          const z = 0.98 - e0 * (cut1 ? 0.42 : 0.6) + (n - 0.5) * 0.62 + (m - 0.5) * 0.26 - G.go * 0.4 - (k > 0.7 ? 0 : 0.04); D[y * w + x] = AF.tone(C, clamp(z, 0.3, 0.97), x, y); continue;
        }
        // the fire off it
        const ox = Math.max(0, av - wd), tp = k > 1 ? (s - L) / tip : 0, len = (cut1 ? 0.5 : 1) * burnW * (0.35 + 0.75 * Math.min(1, Math.max(0, k))) * (1 - 0.5 * tp), f = ox / Math.max(1, len) + tp * 0.9; if (f > 1.2) continue; const n = Duo.nz((s - tk * 170) * 0.05 + f, ox * 0.12 + (cut1 ? 20 : 70)) * 0.66 + Duo.nz((s - tk * 230) * 0.13, ox * 0.26 + (cut1 ? 5 : 45)) * 0.34, z = n * 1.5 - 0.3 - f * 0.86 - G.go * 0.5; if (z < 0.05) continue; D[y * w + x] = AF.tone(C, Math.min(0.84, z + 0.16), x, y);
      }
    }, past(a.target.x, V_dir(a)));
  };
  const V_dir = a => View.dirOf(a.actor);
  const round = p => { const o = [], m = p[0].length, at = i => p[clamp(i, 0, p.length - 1)]; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 2; j++) { const u = j / 2, A = at(i - 1), B = at(i), C = at(i + 1), D = at(i + 2), f = n => 0.5 * (2 * B[n] + (C[n] - A[n]) * u + (2 * A[n] - 5 * B[n] + 4 * C[n] - D[n]) * u * u + (3 * B[n] - A[n] - 3 * C[n] + D[n]) * u * u * u); o.push(Array.from({ length: m }, (_, n) => f(n))); } o.push(at(p.length - 1)); return o.map((q, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)]; return i && i < o.length - 1 ? q.map((v, n) => (a[n] + 2 * v + b[n]) / 4) : q; }); };
  // a swing: where the blade really went, grip and point, with `reach` more on the point (or a blade `L` long). It runs on the swing's own clock, so it stands still while the blow does
  const swing = (V, a, b, reach, sw, L) => { const B = V.bladePath(a, b.def); if (!B) return null; const E = round(B.pts.slice(0, 15).map(p => { const dx = p[2] - p[0], dy = p[3] - p[1], d = Math.hypot(dx, dy) || 1, f = clamp(d / 22.5, 0.5, 1.05), r = L ? L * f : d + reach * f; return [p[0], p[1], p[0] + dx / d * r, p[1] + dy / d * r]; })), cl = [0]; let s = 0; for (let i = 1; i < E.length; i++) cl.push(cl[i - 1] + Math.hypot(E[i][2] - E[i - 1][2], E[i][3] - E[i - 1][3])); for (let i = 1; i < E.length - 1; i++) s += (E[i][2] - E[i - 1][2]) * (E[i + 1][3] - E[i][3]) - (E[i][3] - E[i - 1][3]) * (E[i + 1][2] - E[i][2]); const len = cl[cl.length - 1] || 1; return { a, L: b.L, sw, E, cl: cl.map(x => x / len), len, turn: s > 0 ? 1 : -1, sd: 7 + b.i * 5, k: 0 }; };
  // how far a swing is, and how long since it landed (past what it holds for)
  const swingAt = (C, t) => { const s = View.dispTime(C.a, t) - C.L; return { to: s < 0 ? C.at ? C.at(t) : in2((s + C.sw) / C.sw) : 1, late: Math.max(0, t - C.L - (C.stay || 0)) }; };

  ACT.lastEmber = (V, a, t, due, dir) => {
    const v = V.of(a.actor), fall = fallOf(a), u = a.target; let S = a.auS;
    if (!S) {
      S = a.auS = { a, v, t0: a.t0 + 0.24, steps: [], out: null, marks: [] }; Fx.kind('auPool', { v, y: a.actor.y + 1, t0: S.t0, life: 9, k: s => { const [L] = lenOf(S, s); return clamp(L / 80, 0, 1) * (1 - smooth01((s - a.t0 - 2.4) / 0.25)); }, done: s => s > a.t0 + 2.7 });
      Fx.kind('auLight', { S, dir, back: true, hitBehind: u, t0: S.t0, life: 12 }); Fx.kind('auLight', { S, dir, t0: S.t0, life: 12 }); lamp(S.t0, 12, 70, s => { const G = lightAt(S, s); return G ? [G.x + G.ux * G.L * 0.4, clamp(G.L / 74, 0, 1) * 0.85 * (1 - G.go)] : [0, 0]; });
    }
    if (due('au-full', HeroFx.fullAt(a))) { const T = HeroFx.fullAt(a), H = HeroFx.heat(a); S.steps.push({ t: T, n: 24 * H, w: 1.7 * H }); if (H > 0.3) { Sfx.play('auFull', T - t); shake(V, T, 2.2 * H, 0, 0.26, true); glow(V, v.x, a.actor.y - 60, 80, worn() ? [255, 100, 70] : [255, 170, 90], 0.22 * H, T, 0.4); } }
    a.blows.forEach((b, i) => {
      if (b.def.beat || b.fin || (a.done && i >= a.bi)) return; const big = b === fall, sw = 0.12; if (!due('au-arc' + i, b.L - sw)) return; const [L] = lenOf(S, b.L), C = swing(V, a, b, 0, sw, L); if (!C) return; C.stay = big ? 0.06 : 0; S['arc' + i] = C;
      C.at = s => { const G = lightAt(S, s), n = C.E.length - 1; if (!G) return C.far || 0; const X = G.x + G.ux * G.L, Y = G.y + G.uy * G.L; let bd = 1e9, bu = 0; for (let j = 0; j < n; j++) { const A = C.E[j], B = C.E[j + 1], dx = B[2] - A[2], dy = B[3] - A[3], m = clamp(((X - A[2]) * dx + (Y - A[3]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(A[2] + dx * m - X, A[3] + dy * m - Y); if (d < bd) { bd = d; bu = lerp(C.cl[j], C.cl[j + 1], m); } } return C.far = Math.max(C.far || 0, bu); }; const D = sizes(V, u), near = past(u.x, dir), hz = 60, fade = big ? 0.4 : 0.3;
      // (what's lit in them: every line so far, glowing on; they all light again when the last one lands)
      if (!S.lit) S.lit = AF.put(V, { t0: b.L - sw, life: 6, u, front: q => { const t = V.F.t; lines(q, u, S.marks, t, S.T == null ? 0 : 0.9 * Math.exp(-(t - S.T) * 2.6), S.T == null ? 2.2 : 0.7); } });
      const draw = side => (q, T) => { const t = V.F.t, { to, late } = swingAt(C, t); if (late > fade + 0.1) return; sweep(q, 'auSw' + (i % 2), T, side, near, C.E, C.cl, C.len, { to, from: 0.7 * smooth01(late / fade), eat: late / (fade + 0.08), late, deep: C.dull ? 0.2 : big ? 0.72 : 0.6, licks: C.dull ? 0 : big ? 15 : 9, seed: C.sd, hz: late < 0.06 ? hz : 24, R: light(), dull: C.dull, floor: u.y + 4 }); };
      AF.put(V, { t0: b.L - sw, life: sw + fade + (big ? 0.5 : 0.24), u, back: draw(-1), front: draw(1), heat: T => 0.9 * C.k * AF.life(T - sw, 0.03, big ? 0.3 : 0.06, big ? 0.95 : 0.42), light: { x: u.x - dir * 10, y: u.y - D.h * 0.5, r: big ? 130 : 95, a: T => C.k * AF.life(T - sw, 0.03, big ? 0.25 : 0.05, big ? 0.9 : 0.4) }, floor: (q, T) => { if (!big && C.k) AF.pool(q, u.x, u.y + 2, D.w + 34, 0.6 * C.k * AF.life(T - sw, 0.03, 0.05, 0.4)); } });
    });
    if (fall && !a.done && due('au-coil', fall.L - 0.3)) { S.coil = fall.L - 0.3; shake(V, fall.L - 0.28, 1, 0, 0.17); }
    if (a.done && S.out == null && S.T == null) S.out = a.lastL + 0.12;
  };
  BEAT.lastEmber = (V, e, a, hit) => { const S = a.auS; if (!S) return; const n = e.blow.i, k = Q_(e.grade); S.steps.push({ t: e.t, n: [22, 16][n] * k, w: [1.5, 1.1][n] * k }); if (hit) { Sfx.play('auGrow', 0, 1); shake(V, e.t, 1.2, 0, 0.16, true); glow(V, S.v.x, S.v.y - 58, 54 + 14 * n, worn() ? [255, 100, 70] : [255, 170, 90], 0.2, e.t, 0.26); } };
  LAND.lastEmber = (V, e, a, hit) => {
    const S = a.auS, C = S && S['arc' + e.blow.i], dir = V.dirOf(a.actor), fall = e.blow.def.ult === 'fall', u = a.target; if (!hit) { if (C) C.dull = true; if (fall && S) S.out = e.t + 0.05; return; }
    if (C) {          // it's in them: a line of light along the blade, and what it drove through them goes out the far side the way the point is going
      C.k = Q_(e.grade); const P = C.E[C.E.length - 1], D = sizes(V, u), an = Math.atan2(P[3] - P[1], P[2] - P[0]), y = clamp(P[1] + (D.x - P[0]) * Math.tan(an), u.y - D.h * 0.86, u.y - 9); S.marks.push({ x: D.x + dir * [0, -3, 3, -2, 0][S.marks.length % 5], y: u.y - D.h * [0.5, 0.42, 0.56, 0.48, 0.5][S.marks.length % 5], a: dir * (fall ? 1.52 : [1.0, -0.72, 0.5, -1.15][S.marks.length % 4]), t0: e.t, w: fall ? 10 : 6 });
      if (!fall) { const B = C.E[C.E.length - 5], go = Math.atan2(P[3] - B[3], P[2] - B[2]), a0 = Math.atan2(Math.sin(an) + 0.55 * Math.sin(go), Math.cos(an) + 0.55 * Math.cos(go)); AF.put(V, { t0: e.t, life: 0.4, u, back: (q, T) => AF.blast(q, 'auOut', T, -1, { x: D.x + dir * D.w * 0.3, y, r: (34 + D.h * 0.26) * (0.75 + 0.25 * C.k), dt: T, a: a0, wide: 0.5, life: 0.4, fast: 0.04, seed: C.sd, R: light() }) }); }
    }
    if (!fall) { Sfx.play('auCut'); shake(V, e.t, 2.4, dir, 0.16, e.blow.i === 4); }
  };
  // the last: it's through them and in the floor. The floor opens from there both ways, back to his feet and out past them, and burns along it: they stand in the middle of it
  Boost.MOVES.lastEmber = (V, e, o) => {
    if (o.d.ult !== 'fall') return; const S = o.a.auS, H = HeroFx.heat(o.a), w = 0.45 + 0.55 * H, u = o.u, D = sizes(V, u), hx = u.x + o.dir * 4, x0 = hx - o.dir * (D.w + 26 + 26 * w), x1 = hx + o.dir * (D.w + 34 + 60 * w), y = o.fy + 2, sd = o.t * 7 % 50; Boost.quiet(V, e); Sfx.play('auSlam'); Sfx.play('auOut', 0.55);
    const front = T => 190 * out3(T / 0.16), at = T => x => { const d = Math.abs(x - hx), end = (x - hx) * o.dir > 0 ? Math.abs(x1 - hx) : Math.abs(x0 - hx); return (19 + 12 * w + D.h * (0.72 + 0.34 * w) * Math.exp(-((d / (D.w * 0.95 + 7)) ** 2))) * clamp((front(T) - d) / 14, 0, 1) * Math.pow(clamp(1 - d / end, 0, 1), 0.4) * (0.7 + 0.6 * Math.exp(-T * 9)); }, K = T => AF.life(T, 0.04, 0.22, 0.86);
    AF.put(V, { t0: o.t, life: 1.75, u, back: (q, T) => hedge(q, 'auHdg', T, -1, { x0, x1, y, at: at(T), k: K(T), seed: sd, R: light() }), front: (q, T) => hedge(q, 'auHdg', T, 1, { x0, x1, y, at: at(T), k: K(T), seed: sd, near: 0.46, R: light() }),
      floor: (q, T) => { AF.pool(q, hx, y, D.w + 70 + 20 * w, 0.9 * AF.life(T, 0.04, 0.2, 1)); split(q, x0, x1, hx, y + 1, 1.8 + 2 * w, T, 1.75, sd, light()); }, light: { x: hx, y: y - 24, r: 130, a: T => w * AF.life(T, 0.03, 0.25, 1) } });
    o.put('auStones', { x: hx + o.dir * 6, y: o.fy + 2, n: 7 + Math.round(5 * w), spread: 44 + 40 * w, h: 30 + 26 * w, size: 4.5, hitBehind: null, life: 1.6 });
    shake(V, o.t, 3.5 + 3 * w, o.dir, 0.42, true); glow(V, hx, o.fy - 10, 90, worn() ? [255, 90, 60] : [255, 150, 70], 0.26 * w, o.t, 0.7); V.punch = { t0: o.t, amp: 0.05 + 0.04 * w, x: u.x, y: o.fy - 24 };
    if (S) S.out = o.t + 0.44;
  };
  // the floor split, for whoever asks for it by name (his extra hit in Furnace Heart does): the cut, and a low fire along it
  FX_KINDS.auRift = function (q, e, u, dt) { const m = Math.abs(e.x1 - e.x0), sd = e.seed || 1, k = AF.life(dt, 0.08, 0.3, 1.1); split(q, e.x0, e.x1, e.hx, e.y, e.W, dt, e.life, sd); hedge(q, 'auRft', dt, 1, { x0: e.x0, x1: e.x1, y: e.y, near: 1, deep: 1, k, seed: sd, at: x => 17 * clamp((m * out3(dt / 0.14) - Math.abs(x - e.hx)) / 12, 0, 1) * Math.pow(clamp(1 - Math.abs(x - e.hx) / m, 0, 1), 0.3) }); };
  FX_KINDS.auStones = (q, e, u, dt) => Duo.debris(q, e.x, e.y, dt, ROCK, { n: e.n, spread: e.spread, h: e.h, size: e.size, seed: e.seed, stay: 0.4 });
  FX_KINDS.auPool = function (q, e, u, dt, t) { const k = e.k(t); if (k < 0.03) { if (e.done && e.done(t)) e.life = dt; return; } AF.pool(q, e.v.x + (e.dx || 0), e.y, 24 + 30 * k, 0.52 * k); };
  FX_FLOOR.add('auRift'); FX_FLOOR.add('auPool');

  // ================================================================ TWIN EMBERS
  // Two fires, and you can always tell whose is whose: his is gold, the other one's is red (with the rival's sword his is the red one, and they change)
  const MINE_ = () => (worn() ? AF.RED : GOLD), HIS_ = () => (worn() ? AF.ORG : AF.RED);
  // the Ash made of fire. Where he is and how he stands: beside him while he charges, then over them in one leap, then the mirror of him about the one they hit
  const TWT = { leap: 2.14, over: 2.62, set: 2.78 }, FLY = [[0, 'auV0', 0], [0.2, 'auV1', 0.16, 'out'], [0.44, 'auV0', 0.22, 'in'], [0.64, 'auT1G', 0.16]];
  const riseOf = (S, t) => { let r = 0; for (const s of S.up) if (t >= s.t) r += s.n * back1((t - s.t) / s.d); return clamp(r, 0, 1.03); };
  const twinAt = (V, S, t) => {
    const a = S.a, v = S.v, u = a.target, hx = a.actor.x, d = S.dir, K = actionKeys(a), over = S.gone != null && t > S.gone; let td = V.dispTime(a, t); if (S.stop != null) td = Math.min(td, S.stop); const s = td - a.t0, A = v.art, ex = u.x, sx = V.strikeAt(a).x, room = clamp((630 - ex) * d / Math.max(20, (ex - sx) * d), 0.62, 1);
    if (s < TWT.leap) return { p: poseAt(K, A.poses, A.rest, td - 0.05), x: hx - d * 40, y: a.actor.y - 6, up: 0, flip: d < 0, roll: 0, rise: riseOf(S, t), v: 0 };
    const far = ex + (ex - sx) * room;
    if (s < TWT.set) { const k = clamp((s - TWT.leap - 0.05) / (TWT.over - TWT.leap - 0.05), 0, 1), e = lerp(k, smooth(k), 0.4), p = Object.assign({}, poseAt(FLY.map(q => ({ t: a.t0 + TWT.leap + q[0], pose: q[1], in: q[2], ease: q[3] })), A.poses, A.rest, td)); const turned = k > 0.5; return { p, x: lerp(hx - d * 40, far, e), y: lerp(a.actor.y - 6, u.y, e), up: 4 * 112 * k * (1 - k), flip: turned !== d < 0, roll: (turned ? -1 : 1) * TAU * smooth(k), rise: 1, v: k > 0 && k < 1 ? d : 0 }; }
    const p = poseAt(K, A.poses, A.rest, td), F = fallOf(a); let bk = p.bk || 0; if (F && td > F.L - 0.12 && bk > -0.18 && bk < 1.09) bk = bk > 0.6 ? lerp(0.84, 1.09, (bk - 0.6) / 0.49) : lerp(-0.18, 0.84, (bk + 0.18) / 0.78); const x = ex + (ex - sx - (ex - sx) * 2 * bk) * (bk > 0.5 ? 1 : room); return { p, x, y: u.y + (p.dz || 0), up: p.jy || 0, flip: !(d < 0), roll: (p.roll || 0) * D2R, rise: 1, v: 0 };
  };
  // how light each pixel of his sprite is: his hair and his blade the hottest, his scarf next, the rest ember
  const soft = () => { const c = document.createElement('canvas'); c.width = 400; c.height = 160; return { c, g: c.getContext('2d', { willReadFrequently: true }) }; };          // (his picture is read back for each new drawing: a canvas of its own that is quick to read)
  function burnt(S, st) { if (S.D && S.D.k === S.key) return S.D; const w = st.w, h = st.h, I = st.g.getImageData(0, 0, w, h).data, L = new Uint8Array(w * h); for (let i = 0; i < L.length; i++) if (I[i * 4 + 3] > 90) { const r = I[i * 4], g = I[i * 4 + 1], b = I[i * 4 + 2], v = r * 0.42 + g * 0.42 + b * 0.16, sat = Math.max(r, g, b) - Math.min(r, g, b); L[i] = 1 + (r > 90 && r > g * 1.8 && r > b * 1.4 ? 74 + r * 0.24 : sat < 80 && v > 120 ? Math.min(254, 184 + (v - 120) * 0.7) : v * 0.9) | 0; } return S.D = { k: S.key, L, w, h, sc: st.sc || 1, ox: st.ox, oy: st.oy }; }
  const probe = (D, o) => { const c = Math.cos(o.roll || 0), n = Math.sin(o.roll || 0), pv = o.roll ? o.piv || 24 : 0, f = o.flip ? -1 : 1; return (X, Y) => { const a = (X - o.x) * f, b = Y - o.y + pv, u = a * c + b * n, v = -a * n + b * c, i = Math.floor((u - D.ox) / D.sc), j = Math.floor((v - pv - D.oy) / D.sc); return i < 0 || j < 0 || i >= D.w || j >= D.h ? 0 : D.L[j * D.w + i]; }; };
  // (turned and flipped once for each new drawing of him, then only looked up: he's asked for some 60,000 times a frame)
  const shape = (S, D, x, y, flip, roll, piv, r, up, dn) => {
    const k = [D.k, flip, roll, piv, r, up].join('|'), w = r * 2 + 1, h = up + dn + 1; let M = S.M; if (!M || M.k !== k) { const at = probe(D, { x: 0, y: 0, flip, roll, piv }), L = M && M.L.length >= w * h ? M.L : new Uint8Array(w * h + 4000); for (let j = 0, i = 0; j < h; j++) for (let X = -r; X <= r; X++) L[i++] = at(X, j - up); const c0 = new Int16Array(w).fill(9999), c1 = new Int16Array(w).fill(-9999); for (let j = 0, i = 0; j < h; j++) for (let X = 0; X < w; X++) if (L[i++]) { if (c0[X] > j) c0[X] = j; c1[X] = j; } M = S.M = { k, L, c0, c1 }; }
    const L = M.L, x0 = x - r, y0 = y - up, at = (X, Y) => { X = Math.floor(X) - x0; Y = Math.floor(Y) - y0; return X < 0 || Y < 0 || X >= w || Y >= h ? 0 : L[Y * w + X]; };
    at.span = (X, l, m) => { let a = 9999, b = -9999; for (let i = Math.max(0, X - x0 - l), e = Math.min(w - 1, X - x0 + m); i <= e; i++) { if (M.c0[i] < a) a = M.c0[i]; if (M.c1[i] > b) b = M.c1[i]; } return [a + y0, b + y0]; }; return at;          // (span: from where to where there's any of him in the columns round X, so the empty air needn't be worked out)
  };
  FX_KINDS.auTwin = function (q, e, u, dt, t) {
    const S = e.S, a = S.a, V = View, T = twinAt(V, S, t); S.now = T; const g = S.gone == null ? 0 : clamp((t - S.gone) / 0.8, 0, 1); if (g >= 1) { e.life = dt; return; } const H = S.H == null ? 1 : S.H, p = Object.assign({}, T.p), R = HIS_(), born = clamp((t - S.t0) / 0.4, 0, 1) * (1 - smooth01((t - a.t0 - TWT.leap + 0.1) / 0.3)), floor = T.y + 2, up = Math.min(1, T.rise * 3);
    // where he stands up out of the floor: a ring of fire with him in the middle of it, as high as his chest while he comes, low once he is on his feet
    const hoop = (side, n) => { if (born > 0.04) AF.ring(q, 'auBorn', t - S.t0, side, { x: S.px, y: floor, rx: 9 + (11 + 5 * up) * born, ry: 5 + 2 * up, h: 9 + 46 * n * Math.sin(PI * clamp(T.rise * 0.86 + 0.07, 0, 1)) + 5 * T.rise, k: born * (0.62 + 0.38 * up), near: 0.7, taper: 0.24, spin: 0.5, seed: 6, R }); }; hoop(-1, 1);
    if (T.rise > 0) {
    const v = S.v, tv = S.tv || (S.tv = { u: a.actor, art: v.art, x: 0, y: 0, lift: 0 }); if (S.tf !== T.flip) { S.tf = T.flip; tv.gc = null; } tv.x = T.flip ? -T.x : T.x; const live = v.art.live ? v.art.live(tv, p, t, true, a) : null, key = live ? live.key + '|' + Math.round((p.air || 0) * 0.8) + S.tf : Object.values(p).map(n => Math.round(n * 6)).join(); if (key !== S.key) { S.key = key; const keep = { x: v.x, y: v.y, lift: v.lift }; v.art.draw(p, S.st, { live }); Object.assign(v, keep); } const st = S.st; if (!st.w) return;
    const D = burnt(S, st), C = Duo.ramp(R), y = Math.round(T.y - T.up + (1 - T.rise) * 58), x = Math.round(T.x), low = T.rise < 0.995 ? floor : 1e9, r = T.roll ? 62 : 46, top = y - (T.roll ? 80 : 96) - Math.round(p.air || 0), piv = (p.piv || 24) + (p.air || 0) * 0.8, at = shape(S, D, x, y, T.flip, T.roll, piv, r + 3, y - top + 5, 38), f = T.flip ? -1 : 1, dr = T.v ? -T.v * 5 : g ? S.dir * 7 * g : f * -1.6;          // (dr: which way the fire off him leans)
    // the tail of fire behind him while he flies
    const P = S.path; if (!P.length || t - P[P.length - 1][2] > 0.012) P.push([x, y - 22, t]); while (P.length && t - P[0][2] > 0.13) P.shift(); const far = P.length > 2 ? Math.hypot(P[0][0] - x, P[0][1] - y + 22) : 0; if (far > 14 && !g) AF.swipe(q, 'auTail', t, P.map(c => [c[0], c[1]]), 11, { peak: 0.9, licks: 12, hot: 1, seed: 11, R });
    // him: his own drawing, looked up for each pixel through the wobble of a flame, so he has no edge but a fire's. What's over him looks down for him, and is the fire that goes up off him
    const fq = Math.floor(t * 24) / 24, gone = g * 1.3 - 0.14, sh = -dr * 21 / 14, sx = x - r - 14, sp = g ? null : Array.from({ length: r * 2 + 30 }, (_, i) => { const c = at.span(sx + i, 3 + Math.ceil(Math.max(0, -sh)), 3 + Math.ceil(Math.max(0, sh))); return [c[0] - 22, c[1] + 2]; }); Duo.cel(q, 'auTwn', t, T.v || T.roll || g || born > 0.04 ? 60 : 24, x - r - 10, top, r * 2 + 20, Math.min(low, y + 34) - top, (X, Y) => {
      if (sp) { const c = sp[X - sx]; if (c && (Y < c[0] || Y > c[1])) return 0; }
      const n1 = Duo.nz(X * 0.07 + 3, Y * 0.06 + fq * 3.2), n2 = Duo.nz(X * 0.19 + 40, Y * 0.13 + fq * 6), hi = clamp((y - Y) / 60, 0, 1), gx = g ? S.dir * -26 * g * g * (0.4 + n1) : 0, wx = X + (n1 - 0.5) * (0.6 + 1.6 * hi) + gx, wy = Y + (n2 - 0.5) * 1.2 + g * 12 * n1, l = at(wx, wy);
      if (g && n1 * 0.5 + 0.5 * clamp((S.dir > 0 ? X - x + 26 : x + 26 - X) / 60, 0, 1) < gone) return 0;
      if (l) { const lit = !at(wx, wy - 2), rim = !at(wx + f * 2, wy), z = 0.02 + 0.08 * H + 0.84 * (l / 255) + (n1 - 0.5) * 0.24 + (n2 - 0.5) * 0.16 + (lit ? 0.16 : 0) + (rim ? 0.08 : 0) + g * 0.2; return AF.tone(C, clamp(z, 0.03, 0.97), X, Y); }
      const len = (1 + 17 * Duo.nz(X * 0.13 + 9, fq * 2.6 + Y * 0.015) ** 1.6) * (0.7 + 0.4 * H + g * 0.8); for (let k = 1; k < len; k += 2) { const b = at(wx - dr * k / 14, wy + k); if (b) { const z = (b > 150 ? 0.7 : 0.46) - k / len * 0.5 + (n2 - 0.5) * 0.5; return z < 0.1 ? 0 : AF.tone(C, z * 0.92, X, Y); } } return 0;
    });
    }
    hoop(1, 0.22);
  };
  // THE TWO FLAMES OF THE LAST ONE. Each comes in the way one of them ran, one round the front of them and one round the back, always across from each other. They go round,
  // wind up tighter and climb, one gold and one red, and shut over their head; then both go out upward. i: 0 his, 1 the other's. A: how far round its head is, in degrees
  const helix = (W, i, t) => {
    const S = W.S, s = View.dispTime(S.a, t) - W.L, h = S.T == null ? 1e9 : S.T + S.hold, rel = t - h, go = rel > 0 ? 1 - (1 - clamp(rel / 0.62, 0, 1)) ** 2 : 0, A = (s < 0 ? lerp(-150, -24, in2((s + 0.12) / 0.12)) : -24 + 12 * out3(s / 0.2)) + 560 * go, len = lerp(118, 330, smooth01(rel / 0.4)), climb = smooth01((rel - 0.02) / 0.56), n = 90, P = [], base = i ? 180 : 0, dir = W.dir;
    for (let j = 0; j <= n; j++) { const k = j / n, a = A - len * (1 - k), up = climb * Math.pow(clamp((a + 60) / 610, 0, 1), 0.9), r = W.R * (1 - 0.66 * up * up) * (1 + 0.1 * (1 - k) * (1 - climb)), z = Math.cos((a + base) * D2R), run = Math.max(0, -90 - a) / 90; P.push([W.x + dir * Math.sin(Math.max(a, -90) * D2R + base * D2R) * r - (i ? -1 : 1) * dir * run * W.reach, W.y + W.low * (1 - climb) * 0 + z * r * 0.3 - up * W.H, (run ? 0.02 : z) * (i && run ? -1 : 1) || 1e-6]); } return P;
  };
  const twist = (V, u, L, S, dir) => {
    const D = sizes(V, u), W = { S, L, dir, x: D.x, y: u.y - clamp(D.h * 0.3, 14, 34), R: clamp(D.w + 20, 40, 92), H: D.h * 0.86 + 34, low: 0, reach: Math.min(110, Math.abs(u.x - V.strikeAt(S.a).x) + 20), w: 1 }, rel = t => (S.T == null ? -9 : t - S.T - S.hold), no = t => (S.T == null ? clamp((t - L - (W.dull ? 0 : 0.2)) / 0.26, 0, 1) : 0);
    const draw = side => q => {
      const t = V.F.t, r = rel(t), end = smooth01((r - 0.56) / 0.5), gone = no(t); if (end >= 1 || gone >= 1) return; const big = 11.5 * W.w * (1 + 0.2 * smooth01(r / 0.4));
      bands(q, 'auHlx', t, side, [0, 1].map(i => ({ P: helix(W, i, t), W: big * (W.dull ? 0.35 : 1), R: W.dull ? DULL : i ? HIS_() : MINE_(), hot: dir, seed: 5 + i * 9, from: 0.75 * end })), { hz: r > 0.7 ? 24 : 60, peak: 0.84, licks: W.dull ? 0 : 13 + 14 * smooth01((r - 0.2) / 0.4), age: end * 0.5 + gone * 0.3, life: 0.52 });
    };
    AF.put(V, { t0: L - 0.12, life: 2.4, u, back: draw(-1), front: q => { const t = V.F.t; if (S.marks) lines(q, u, S.marks, t, S.T == null ? 0 : Math.exp(-Math.max(0, rel(t)) * 2.4), 1); draw(1)(q); }, heat: () => { const r = rel(V.F.t); return S.T == null ? 0 : 1.05 * W.w * (1 - smooth01((r - 0.5) / 0.6)); }, light: { x: D.x, y: u.y - D.h * 0.5, r: 135, a: () => (S.T == null ? 0 : W.w * (1 - smooth01((rel(V.F.t) - 0.5) / 0.55))) } });
    return W;
  };
  // what they leave on the floor: the same two flames, burnt into it, round each other, the last of the fire glowing in the cracks
  FX_KINDS.auBrand = function (q, e, u, dt) {
    const life = e.life, R = e.R, C = Duo.ramp(AF.pal()), out = out3(dt / 0.3), hot = Math.max(0, 1 - dt / (life * 0.7)), end = smooth01((dt / life - 0.7) / 0.3), K = [Duo.hex('#140a10', 205), Duo.hex('#1c0e14', 150)], sq = 0.3; AF.pool(q, e.x, e.y, R + 46, 0.85 * AF.life(dt, 0.06, 0.4, 1.15)); if (end >= 1) return;
    Duo.raster(q, e.x - R, e.y - R * sq, R * 2, R * 2 * sq, (X, Y) => { const dx = X + 0.5 - e.x, dy = (Y + 0.5 - e.y) / sq, d = Math.hypot(dx, dy) / R; if (d > 1 || d < 0.08) return 0; let ph = (Math.atan2(dy, dx * e.dir) + d * 3.1) / PI; ph -= Math.floor(ph); const n = Duo.nz(X * 0.12 + 3, Y * 0.3) - 0.5, m = Math.abs(ph - 0.5) * 2, w = 0.62 * Math.sin(PI * Math.pow(clamp((d - 0.08) / 0.92, 0, 1), 1.5)) ** 0.7 * (d < out ? 1 : 0) + n * 0.5 - 0.02; if (m > w || bayer(X, Y) < end) return 0; const c = Math.abs(Duo.nz(X * 0.1 + 9, Y * 0.24 + 5) - 0.5) * 2, g = 0.2 * hot + 0.02; if (c < g && hot > 0.05) return C[clamp(2 + (1 - c / g) * 4.4 * hot | 0, 1, 6)]; return m > w - 0.14 ? K[1] : K[0]; });
  };
  FX_FLOOR.add('auBrand');

  ACT.twinEmbers = (V, a, t, due, dir) => {
    const v = V.of(a.actor), fall = fallOf(a), u = a.target; let S = a.auS;
    if (!S) { S = a.auS = { a, v, dir, t0: a.t0 + 0.3, px: a.actor.x - dir * 40, up: [], st: soft(), path: [], gone: null, marks: [] }; S.fx = Fx.kind('auTwin', { S, hitBehind: a.actor, t0: S.t0, life: 14 }); Fx.kind('auPool', { v: a.actor, dx: -dir * 40, y: a.actor.y - 5, t0: S.t0, life: 9, k: s => 0.85 * riseOf(S, s) * (1 - smooth01((s - a.t0 - TWT.leap) / 0.25)), done: s => s > a.t0 + TWT.set }); lamp(S.t0, 9, 58, s => { const N = S.now; return N && s < (S.gone == null ? 1e9 : S.gone + 0.4) ? [N.x, 0.7 * Math.min(1, N.rise * 1.5) * (S.H == null ? 1 : S.H)] : [0, 0]; }); Sfx.play('auGrow', 0.1); }
    if (due('au-up', HeroFx.fullAt(a))) { const T = HeroFx.fullAt(a); S.H = 0.3 + 0.7 * HeroFx.heat(a); S.up.push({ t: T, n: 0.12, d: 0.2 }); shake(V, T, 1.6, 0, 0.2, true); }
    const s = t - a.t0; S.fx.hitBehind = s < TWT.leap || (a.done && S.gone == null) ? a.actor : s < TWT.over ? null : u;          // (behind him, over everybody, behind the one they hit)
    if (!a.done && due('au-leap', a.t0 + TWT.leap)) { const T = a.t0 + TWT.leap; Sfx.play('auLeap', T - t); glow(V, S.px, a.actor.y - 20, 50, worn() ? [255, 90, 60] : [255, 130, 60], 0.2, T, 0.3); }
    if (!a.done && due('au-down', a.t0 + TWT.over)) { const T = a.t0 + TWT.over; Fx.dust({ x: 2 * u.x - V.strikeAt(a).x, y: u.y, dir, n: 5, t0: T }); shake(V, T, 1.4, 0, 0.14, true); Sfx.play('step', T - t); }
    a.blows.forEach((b, i) => {
      if (b.def.beat || b.fin || (a.done && i >= a.bi)) return; const sw = 0.12;
      if (b === fall) {
        if (due('au-swap', b.L - 0.5)) Sfx.play('auLeap', b.L - 0.5 - t); if (due('au-hold', b.L - 0.24)) { shake(V, b.L - 0.22, 1.2, 0, 0.1); Fx.dust({ x: 2 * u.x - V.strikeAt(a).x, y: u.y + 1, dir, n: 5, t0: b.L - 0.24 }); }
        if (due('au-whorl', b.L - sw)) S.wh = [twist(V, u, b.L, S, dir)];
        return;
      }
      // the two cuts, each from its own side: in front of them on the way in, out behind them on the far side, so the two are linked with them in the middle.
      // The first comes down over their shoulders from both sides. The second goes round their waist, each half of it one of theirs
      if (!due('au-arc' + i, b.L - sw)) return; const C = swing(V, a, b, 40, sw); if (!C) return; S['arc' + i] = [C]; const D = sizes(V, u), hoop = i === 3, y = u.y - D.h * 0.42, rx = D.w + 24, fade = 0.42, cut0 = C.E.map(p => [p[2], p[3]]), wd = hoop ? 9.5 : 12;
      const pts = [0, 1].map(m => (hoop ? AF.round(D.x, y, dir * rx, rx * 0.3, m ? 58 : -122, m ? 282 : 102, (m ? 1 : -1) * dir * 0.2, 60) : cut0.map(p => { const x = m ? 2 * u.x - p[0] : p[0]; return [x, p[1], ((u.x - x) * (m ? -1 : 1) * dir + 5) / 40 || 1e-6]; }))), hot = m => (hoop ? dir : C.turn * (m ? -1 : 1));
      const draw = side => (q, T) => { const t = V.F.t, { to, late } = swingAt(C, t); if (late > fade) return; const n = C.cl.length - 1; let go = to; if (!hoop && to < 1) { const x = to * n, j = Math.min(n - 1, x | 0); go = lerp(C.cl[j], C.cl[j + 1], x - j); } bands(q, 'auPr', t, side, [0, 1].map(m => ({ P: pts[m], W: wd * (C.dull ? 0.35 : 1), R: C.dull ? DULL : m ? HIS_() : MINE_(), hot: hot(m), seed: C.sd + m * 4, to: Math.max(0.04, go), from: 0.72 * smooth01((late - 0.03) / fade) })), { hz: late < 0.06 ? 60 : 24, age: late, life: fade, licks: C.dull ? 0 : 12, peak: 0.74 }); };
      AF.put(V, { t0: b.L - sw, life: sw + fade + 0.2, u, back: draw(-1), front: q => { const f = V.F.t; if (S.T == null) lines(q, u, S.marks, f); draw(1)(q, f - b.L + sw); }, heat: T => 0.95 * C.k * AF.life(T - sw, 0.03, 0.1, 0.55), light: { x: u.x, y: u.y - D.h * 0.5, r: 105, a: T => C.k * AF.life(T - sw, 0.03, 0.08, 0.5) }, floor: (q, T) => { if (C.k) AF.pool(q, u.x, u.y + 2, D.w + 46, 0.75 * C.k * AF.life(T - sw, 0.03, 0.08, 0.5)); } });
      C.mark = hoop ? [[y, 0.2 * -dir], [y, 0.2 * dir]] : [[u.y - D.h * 0.56, 0.95], [u.y - D.h * 0.56, -0.95]];
    });
    if (a.done && S.gone == null) { if (S.T != null) { S.gone = S.T + S.hold + 0.26; S.stop = a.lastL + 0.42; } else { S.gone = a.lastL + 0.12; S.stop = Math.min(a.lastL + 0.1, V.dispTime(a, t)); } Sfx.play('auGone', Math.max(0, S.gone - t)); }
  };
  BEAT.twinEmbers = (V, e, a, hit) => { const S = a.auS; if (!S) return; const n = e.blow.i; S.up.push(n ? { t: e.t, n: 0.36, d: 0.34 } : { t: e.t, n: 0.52, d: 0.36 }); if (!hit) S.H = (S.H == null ? 1 : S.H) - 0.3; Sfx.play('auStand', 0, 1); shake(V, e.t, hit ? 1.8 : 0.9, 0, 0.22, true); glow(V, S.px, a.actor.y - 14, 54, worn() ? [255, 90, 60] : [255, 130, 60], hit ? 0.24 : 0.12, e.t, 0.35); Fx.kind('auStones', { x: S.px, y: a.actor.y - 5, n: 5, spread: 30, h: 18, size: 3, seed: 5 + n, t0: e.t, life: 1, hitBehind: a.actor }); };
  LAND.twinEmbers = (V, e, a, hit) => { const S = a.auS, q = S && S['arc' + e.blow.i], dir = V.dirOf(a.actor), fall = e.blow.def.ult === 'fall'; if (!hit) { for (const c of q || (fall && S && S.wh) || []) c.dull = true; return; } if (q) { q[0].k = Q_(e.grade); const D = sizes(V, a.target); for (const [y, an] of q[0].mark || []) S.marks.push({ x: D.x, y, a: an, t0: e.t, w: 6 }); } if (!fall) { Sfx.play('auPair'); shake(V, e.t, 3.4, dir, 0.22, e.blow.i === 2); } };
  Boost.MOVES.twinEmbers = (V, e, o) => {
    if (o.d.ult !== 'fall') return; const w = 0.5 + 0.5 * HeroFx.heat(o.a), W = o.a.auS && o.a.auS.wh; Boost.quiet(V, e); Sfx.play('auWhorl'); if (W) for (const q of W) q.w = 0.6 + 0.4 * w;
    o.put('auBrand', { x: o.u.x, y: o.fy + 2, R: W ? W[0].R * 1.2 : 50, dir: o.dir, t0: o.t + 0.1, life: 1.8, hitBehind: null });
    shake(V, o.t, 4.5 + 2.5 * w, -o.dir, 0.5); glow(V, o.u.x, o.fy - 24, 100, worn() ? [255, 90, 60] : [255, 130, 60], 0.26 * w, o.t, 0.8); V.punch = { t0: o.t, amp: 0.06 + 0.05 * w, x: o.u.x, y: o.fy - 24 };
  };

  // ================================================================ FURNACE HEART
  // The film stays as it is (js/plus/hero2.js): its shots, its times and its blows. What it's made of changes: the volcano is a mountain and not a wall of bricks, the
  // fire keeps its dark sides, the swords and the drill are solid, the beam goes through them all, and the end is one eruption all along the split the beam cut
  if (typeof FH_SCENE !== 'undefined' && typeof AnimGen !== 'undefined' && AnimGen.moves.furnace) {
    const G = AnimGen.moves.furnace.recipe, LOOSE = new Set(['vgRing', 'vgStar', 'vgBits', 'vgWisp', 'tongues']), beat = {}; for (const c of G.cues) if (c.part === 'vgStar') beat[c.t.toFixed(2)] = c.b;
    G.cues = G.cues.filter(c => !LOOSE.has(c.part) && !(c.part === 'vgBlaze' && c.o.shape === 'column') && !(c.part === 'vgCrack' && Math.abs(c.t - FH.strike) < 0.05)); for (const f of G.flashes) { f.a *= 0.3; f.col = '#ff9a50'; } for (const l of G.lights) l.a *= 0.55; for (const c of G.cues) if (c.part === 'vgBlaze') { if (c.o.shape === 'blade') c.part = 'auTorch'; else c.o.a *= 0.74; }
    [[-0.5, 1], [0.35, -1], [-1.25, 1]].forEach(([ang, side], i) => { const T = FH.cuts[i], b = beat[T.toFixed(2)]; if (b != null) G.cues.push({ t: T, part: 'auGash', b, o: { on: 'all', dx: 0, dy: 0, life: 0.5, ang, side, seed: 3 + i } }); });
    { const b = beat[(FH.strike + 0.01).toFixed(2)]; if (b != null) G.cues.push({ t: FH.strike, part: 'auErupt', b, o: { on: 'target', dx: 0, dy: 0, life: 1.1, half: 34, H: 76, seed: 9 } }); }
    // (the frame of white and black is left out; its kick of the camera stays)
    if (typeof PairScene !== 'undefined') { const df0 = PairScene.drawFrame; PairScene.drawFrame = function (t, V, f) { if (f[1] === 'impact' && FH_SCENE.frames.includes(f)) return; return df0.apply(this, arguments); }; }
    const rear = () => { const L = App.F && App.F.living ? App.F.living('enemy') : []; return L.length ? L.reduce((a, b) => (b.y < a.y ? b : a)) : null; };
    const SMOKE = ['#1a1018', '#22161e', '#2c1c25', '#38242c', '#4a2c2e', '#6a3a2e'], DUST = ['#1c1216', '#33242a', '#4c383a', '#6c5250'];
    const dust = (q, x, y, k, seed, n = 6, sp = 40) => { if (k <= 0 || k >= 1) return; const B = []; for (let i = 0; i < n; i++) B.push([x + (hash2(i, seed, 1) - 0.5) * sp * (0.5 + 0.6 * out3(k)), y - k * (4 + 16 * hash2(i, seed, 2)), (3 + 5 * hash2(i, seed, 3)) * (0.6 + 0.7 * k)]); Duo.billow(q, B, DUST, { eat: k, seed, line: null, rough: 0.4 }); };

    const foes = () => (App.F && App.F.living ? App.F.living('enemy') : []), front_ = () => { const L = foes(); return L.length ? L.reduce((a, b) => (b.y > a.y ? b : a)) : null; }, HOT = () => AF.pal(), nz = (x, y) => Duo.nz(x, y);
    // a small burst of fire on somebody: out, up, and gone in holes
    const puff = (q, x, y, R, dt, life, sd) => { const u0 = dt / life; if (u0 < 0 || u0 >= 1) return; const C = Duo.ramp(HOT()), r = R * (0.45 + 0.55 * out3(u0 * 3)), up = 16 * u0 * u0; Duo.raster(q, x - r * 1.2, y - r * 1.4 - up, r * 2.4, r * 2.5 + up, (X, Y) => { const dx = X + 0.5 - x, dy = (Y + 0.5 - y + up * 0.7) * (dyUp(Y, y) ? 0.72 : 1.1), d = Math.hypot(dx, dy) / r; if (d > 1.2) return 0; const n = nz(X * 0.13 + sd, Y * 0.1 + dt * 9), m = nz(X * 0.32 + sd, Y * 0.24 + dt * 15), z = 1.1 - d * 0.9 + (n - 0.5) * 1.15 + (m - 0.5) * 0.4 - u0 * 0.95; return z < 0.12 || n < u0 * 0.9 - 0.18 ? 0 : AF.tone(C, z, X, Y); }); }, dyUp = (Y, y) => Y < y;
    // a column of fire: white down its middle, wider as it goes up, torn at the sides and at the top. top: where it comes out, H how tall, w0 how thick there
    const column = (q, name, t, cx, top, H, w0, open, I, o = {}) => { if (I < 0.04 || H < 6) return; const C = Duo.ramp(HOT()), sd = o.seed || 7, W = w0 * (1 + open) * 1.5 + 8, foot = o.foot || 5; Duo.cel(q, name, t, 24, cx - W, top - H * 1.2, W * 2, H * 1.2 + foot, (x, y, T) => {
      const up = (top - y) / H, u = Math.max(0, up), bend = (nz(y * 0.016 + sd, T * 1.7) - 0.5) * 26 * u, c = x + 0.5 - cx - bend, w = w0 * (1 + open * Math.pow(u, 1.25)) * (0.62 + 0.72 * nz((c > 0 ? 30 : 4) + sd, y * 0.045 + T * 5)); const d = Math.abs(c) / w; if (d > 1.25) return 0; const Y = y + T * 190, k = 1 / (1 + open * u * 0.7), n1 = nz(c * 0.1 * k + sd, Y * 0.024), n2 = nz(c * 0.24 * k + sd + 9, Y * 0.06 + T * 2), n3 = nz(c * 0.5 * k, Y * 0.13), z = 0.94 - 0.8 * d ** 1.4 - 0.42 * u ** 1.4 - 1.3 * Math.max(0, u - 0.6) + (n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.7 + (n3 - 0.5) * 0.26 - (1 - I) * 1.05; return z < 0.1 ? 0 : AF.tone(C, z, x, y); }); };
    // how lit up they are, all through it (qq: seconds into the scene): the mountain's light, the fire they stand in while the swords fall, his landing, the beam, the end
    const warm = qq => Math.max(0.42 * smooth01((qq - FH.erupt) / 0.1) * (1 - smooth01((qq - FH.erupt - 0.5) / 0.6)), 0.95 * AF.life(qq - FH.strike, 0.04, 0.15, 0.8), qq > FH.stream[0] ? (0.3 + 0.4 * clamp((qq - FH.stream[0]) / 2.6, 0, 1) + 0.12 * Math.sin(qq * 17)) * (1 - smooth01((qq - FH.gather) / 0.5)) : 0, (0.9 + 0.12 * Math.sin(qq * 31)) * smooth01((qq - FH.release - 0.12) / 0.1) * (1 - 0.6 * smooth01((qq - FH.release - 1.0) / 0.3)) * (qq < FH.blast ? 1 : 0), 1.1 * AF.life(qq - FH.blast, 0.03, 0.5, 1.5));

    // his own sword, burning, wherever he has it: the steel shows through, the fire runs up it and off its point
    FX_KINDS.auTorch = function (q, e, u, dt, t) {
      const V = View, a = V.F && V.F.act, v = film(a) ? V.of(a.actor) : null, B = v && v.alpha !== 0 && bladeOf(v), k = smooth01(dt / 0.3) * (1 - smooth01((dt - e.life + 0.2) / 0.2)); if (!B || k < 0.05) return; const dx = B[2] - B[0], dy = B[3] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, P = e.B && t - e.bt < 0.05 && t > e.bt ? [(B[2] - e.B[2]) / (t - e.bt), (B[3] - e.B[3]) / (t - e.bt)] : [0, 0]; e.B = B; e.bt = t; const lag = e.lag = e.lag || [0, 0]; lag[0] = lerp(lag[0], clamp(P[0] * 0.02, -5, 5), 0.4); lag[1] = lerp(lag[1], clamp(P[1] * 0.02, -5, 5), 0.4);
      const x0 = Math.min(B[0], B[2]) - 20, y0 = Math.min(B[1], B[3]) - 30, tip = 7; halves(q, 'auTrc', t, 60, x0, y0, Math.abs(dx) + 40, Math.abs(dy) + 48, 1, (D, w, h, X0, Y0) => {
        const H = heatmap(w * h), C = Duo.ramp(HOT()), tk = Math.floor(t * 24) / 24; for (let s = 0; s < (L + tip) * 1.5; s++) { const d = s / 1.5, k1 = d / L, hw = (d < L ? 1.7 + 1.2 * Math.sin(PI * Math.min(1, k1 * 0.8 + 0.1)) : 2.4 * (1 - (d - L) / tip)) * k, M = Math.ceil(hw * 1.6), lg = Math.max(0, k1) * 0.0; for (let j = -M; j <= M; j++) { const v0 = j / 1.6, a0 = Math.abs(v0) / (hw + 0.01); if (a0 > 1) continue; const X = Math.round(B[0] + ux * d - uy * v0 + lag[0] * lg) - X0, Y = Math.round(B[1] + uy * d + ux * v0 + lag[1] * lg) - Y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const n = nz(d * 0.13 - tk * 9, v0 * 0.5 + 9), z = 1.02 - 0.5 * a0 + (n - 0.5) * 0.7 - (d > L ? (d - L) / tip * 0.5 : 0) - (1 - k) * 0.4, p = Y * w + X; if (z > H[p]) { H[p] = z; HE[p] = 1; } } }
        for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const p = y * w + x; if (HE[p]) { D[p] = AF.tone(C, H[p], x + X0, y + Y0); continue; } const X = x + X0, Y = y + Y0, ln = (4 + 15 * nz(X * 0.15 + 3, Y * 0.05 + tk * 5)) * k; let z = 0; for (let r = 1; r < ln; r += 1.5) { const f = r / ln, sx = Math.round(x - lag[0] * f), sy = Math.round(y - lag[1] * f + r); if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; if (HE[sy * w + sx]) { z = 0.8 - f * 0.68 + (nz(X * 0.27, Y * 0.13 + tk * 9) - 0.5) * 0.55; break; } } if (z > 0.1) D[p] = AF.tone(C, z, X, Y); }
      }, () => true);
    };

    // the keys: fire stands up in a ring out of the floor round him, higher with every one, and he is in the middle of it
    const aura0 = FX_KINDS.pcAura, pulse0 = FX_KINDS.pcPulse, mineNow = () => { const a = App.F && App.F.act; return !!(a && a.id === 'furnace' && a.actor.kind === 'hero'); };
    if (typeof PairCharge !== 'undefined') { const tick0 = PairCharge.tick; PairCharge.tick = function (V) { if (!film(V.F && V.F.act)) return tick0.apply(this, arguments); const L = new Set(Fx.list), r = tick0.apply(this, arguments); Fx.list = Fx.list.filter(q => L.has(q) || (q.type !== 'ring' && q.type !== 'sparks')); return r; }; }
    FX_KINDS.pcPulse = function () { if (!mineNow()) return pulse0.apply(this, arguments); };
    FX_KINDS.pcAura = function (q, e, u, dt) {
      const a = e.a, S = a && a.pc; if (!S || a.id !== 'furnace') return aura0.apply(this, arguments); if (e.did) return; e.did = true; const c0 = e.t0, at = t => { let k = 0.12; for (const h of S.at) { const c = typeof h === 'number' ? h : h.t; if (t > c) k += 0.88 / S.keys.length * back1((t - c) / 0.25); } const last = S.at.length ? S.at[S.at.length - 1] : -9; return { k, bump: Math.exp(-Math.max(0, t - (typeof last === 'number' ? last : last.t)) * 6), I: smooth01((t - c0) / 0.3) * (1 - smooth01((t - a.t0) / 0.4)) * (S.done && S.i < S.keys.length ? 0.6 : 1) }; };
      const ring = side => (qq, T) => { const t = T + c0, { k, bump, I } = at(t); if (I < 0.03) return; AF.ring(qq, 'auKey', t, side, { x: e.u.x, y: e.u.y + 1, rx: 17 + 19 * k, ry: 5 + 4 * k, h: 12 + 50 * k + 16 * bump, k: I * (0.7 + 0.3 * k), near: 0.4 - 0.06 * k, gaps: 0.05, taper: 0.22 - 0.3 * bump, spin: 0.3 + 0.5 * k, twist: 0.02, seed: 4, R: HOT() }); };
      AF.put(View, { t0: c0, life: 14, u: a.actor, y: a.actor.y, back: ring(-1), front: ring(1), heat: T => { const { k, I } = at(T + c0); return 0.42 * k * I; }, heatH: 20, floor: (qq, T) => { const { k, bump, I } = at(T + c0); if (I < 0.03) return; AF.pool(qq, e.u.x, e.u.y + 1, 30 + 38 * k, 0.8 * I); split(qq, e.u.x - 16 - 26 * k, e.u.x + 16 + 26 * k, e.u.x, e.u.y + 1, (1.6 + 1.8 * k) * I, T, 99, 4, HOT(), 0.35 - 0.3 * bump); }, light: { x: e.u.x, y: e.u.y - 22, r: 90, a: T => { const { k, I, bump } = at(T + c0); return I * (0.3 + 0.5 * k + 0.2 * bump); } } });
    };

    // ---- the mountain: worked out once for where it stands. Ridges run down it, lit from the left, boulders in rows, bigger at the foot; the seams are only hot in the gullies
    const RK = ['#0c070b', '#1a0f15', '#2b1a1f', '#43292a', '#5f3f38', '#835a49', '#a67b60']; let CM = null;
    const prof = u => { if (u < 0.13) return 0.96 + 0.03 * u / 0.13; const k = 1 - (u - 0.13) / 0.87; return 0.99 * (0.66 * k ** 1.75 + 0.34 * k); };
    const mountain = bx => {
      if (CM && CM.bx === bx) return CM; const W = VF.W, H = VF.H, w = W * 2 + 1, h = H + 8, top = new Float32Array(w), hw = new Float32Array(h), sh = new Uint8Array(w * h), se = new Uint8Array(w * h);
      for (let x = 0; x < w; x++) { const u = Math.abs(x - W) / W, m = Math.min(1, (1 - u) * 4); top[x] = Math.max(0, H * prof(u) + (Duo.nz(x * 0.1 + 5, 3) - 0.5) * 15 * m + (hash2(Math.floor(x / 5), 3, 51) - 0.5) * 4 * m); }
      for (let y = 0, u = 1; y < h; y++) { while (u > 0.02 && prof(u) * H < y) u -= 0.004; hw[y] = Math.max(8, u * W); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (y > top[x]) continue; const a = clamp((x - W) / (hw[y] + 4), -0.99, 0.99), th = Math.asin(a), rx = th * 2.5 + 9, ry = y * 0.012 + 2, rg = Duo.fbm(rx, ry), dr = Duo.fbm(rx + 0.17, ry) - Duo.fbm(rx - 0.17, ry), k = y / H, CW = 19 - 6 * k, CH = 13 - 4 * k, X = th * 74, gi = Math.floor(X / 16), gj = Math.floor(y / 11);
        let d1 = 1e9, d2 = 1e9, id = 0, dx = 0, dy = 0; for (let j = gj - 1; j <= gj + 1; j++) for (let i = gi - 1; i <= gi + 1; i++) { const px = (i + 0.15 + 0.7 * hash2(i, j, 58)) * 16, py = (j + 0.15 + 0.7 * hash2(i, j, 59)) * 11, d = Math.hypot((X - px) * 0.85, (y - py) * 1.2); if (d < d1) { d2 = d1; d1 = d; id = i * 131 + j; dx = X - px; dy = y - py; } else if (d < d2) d2 = d; }
        const gap = d2 - d1, gully = clamp((0.53 - rg) * 5.5, 0, 1), hot = gully * (0.45 + 0.75 * Math.abs(k - 0.4)) * (0.7 + 0.5 * hash2(id, 4, 54)), i = y * w + x; let l = 0.45 - 0.34 * a + dr * 2.1 + (rg - 0.5) * 0.5 + (hash2(id, 1, 54) - 0.5) * 0.2 + clamp((dy * 0.8 - dx * 0.5) / 7, -1, 1) * 0.17;
        if (gap < 1.2) { sh[i] = l > 0.6 ? 1 : 0; se[i] = 1 + Math.min(1, hot) * 200; } else { if (gap < 2.5 && dy > 0) l += 0.1; sh[i] = clamp(l * 7 | 0, 0, 6); se[i] = 0; if (gap < 3 && hot > 0.42) se[i] = 230 + (dy < 0 ? 1 : 0); }
      }
      return CM = { bx, W, H, w, h, top, hw, sh, se };
    };
    vfH = (dt, x) => { const k = vfK(dt), M = mountain(FH_POS.bx), i = Math.round(x - M.bx + M.W); return k <= 0 || i < 0 || i >= M.w ? 0 : M.top[i] * k; };
    // the eruption: a column of fire out of its mouth, white in the middle, wider and darker as it goes up
    vfFountain = (q, cx, top, f, t) => { const I = f < 0 ? 0 : f < 0.06 ? 0.6 + 0.4 * f / 0.06 : f < 1 ? 1 : 1 - smooth01((f - 1) / 0.8), H = 225 * (f < 0.15 ? out3(f / 0.15) : f < 1 ? 1 : 1 - 0.5 * smooth01((f - 1) / 0.9)); column(q, 'auVent', t, cx, top + 3, H, 16, 1.9, I); };
    // everyone's light for the whole of it, set out once as the mountain comes up. T0: when the scene began
    const lit = T0 => {
      const V = View; V.props = V.props || []; for (const u of foes()) V.props.push({ F: V.F, af: true, t0: T0 + FH.form, t1: T0 + FH.finish + 1.4, y: () => (V.of(u) || u).y + 0.6, draw: (q, t) => { const v = V.of(u), k = u.down || !v ? 0 : warm(t - T0); if (k > 0.03) AF.heat(q, v, k); } });          // (each of them right after they're drawn themselves)
      lamp(T0 + FH.form, FH.finish - FH.form, 260, s => { const qq = s - T0; return qq < FH.strike + 0.4 ? [FH_POS.bx, 0.3 * smooth01((qq - FH.form - 0.8) / 2) + 0.75 * AF.life(qq - FH.erupt, 0.05, 0.9, 1.9)] : [0, 0]; });
      const sea = side => (q, T) => { const qq = T + FH.stream[0], L = foes(); if (!L.length) return; const ys = L.map(u => u.y), lo = Math.min(...ys), hi = Math.max(...ys), xs = L.map(u => u.x), S = L.map(u => [u.x, sizes(View, u)]), k = Math.min(1, 0.25 + T / 1.8) * (1 - smooth01((qq - FH.gather - 0.05) / 0.55)); hedge(q, 'auSea', T, side, { x0: Math.min(...xs) - 62 * Math.min(1, 0.4 + T / 1.5), x1: Math.max(...xs) + 62 * Math.min(1, 0.4 + T / 1.5), y: (lo + hi) / 2 + 2, deep: (hi - lo) / 2 + 6, k, near: 0.36, gaps: 0.04, seed: 31, R: HOT(), at: x => { let h = 17; for (const [X, D] of S) h = Math.max(h, D.h * 0.8 * Math.min(1, 0.2 + T / 2.6) * Math.exp(-(((x - X) / (D.w + 16)) ** 2))); return h; } }); };
      const u0 = rear(), u1 = front_(); if (!u0) return; AF.put(View, { t0: T0 + FH.stream[0], life: FH.gather - FH.stream[0] + 0.8, u: u0, back: sea(-1) }); AF.put(View, { t0: T0 + FH.stream[0], life: FH.gather - FH.stream[0] + 0.8, u: u1, y: u1.y, front: sea(1), floor: (q, T) => AF.pool(q, FH_POS.fx, u1.y, 150, 0.85 * Math.min(1, T / 1.2) * (1 - smooth01((T + FH.stream[0] - FH.gather) / 0.5))), light: { x: FH_POS.fx, y: u1.y - 26, r: 170, a: T => 0.8 * Math.min(1, T / 1.2) * (1 - smooth01((T + FH.stream[0] - FH.gather) / 0.5)) } });
    };
    FX_KINDS.hhForge = function (q, e, u, dt, t) {
      if (dt + FH.form >= FH.sky && dt + FH.form < FH.dive) return; const M = mountain(FH_POS.bx), { bx, W, H } = M, by = FH_POS.by, er = dt - VF.erupt; if (!e.lit) { e.lit = true; lit(e.t0 - FH.form); } AF.pool(q, bx, by + 8, W * 1.25, (0.35 * clamp((dt - 0.6) / 2.2, 0, 1) + 0.6 * AF.life(er, 0.05, 0.9, 1.9)) * (1 - smooth01((dt - VF.crumble) / 0.5)), 0.24); const k = vfK(dt), heat = clamp((dt - 0.6) / 2.2, 0, 1), C = Duo.ramp(fire()), R = Duo.ramp(RK), hc = fire(), rock = (x, y, r, a, i) => Duo.rock(q, x, y, r, a, RK.slice(0, 6), i);
      // (the ground splitting round where it will stand)
      if (dt < VF.form + 0.3) for (let i = 0; i < 6; i++) { const an = (i + 0.5) / 6 * PI * 2 + 0.3, L = [], n = 9, r = 70 * out3(dt / 0.5) * (0.7 + 0.5 * hash2(i, 2, 52)); let a2 = an; let x = bx, y = by + 2; for (let j = 0; j <= n; j++) { L.push([x, y]); a2 += (hash2(i, j, 52) - 0.5) * 0.8; x += Math.cos(a2) * r / n * 1.6; y += Math.sin(a2) * r / n * 0.5; } cut(q, L, 2.4, ['#0b0609', hc[1], hc[2], hc[4], hc[2]], { side: 1, peak: 0.3 }); }
      if (dt > VF.form * 0.75 && er > -0.9 && er < 2.6 && dt < VF.gone) {          // smoke out of it, lit from under; behind the fire
        const top = by - vfH(dt, bx) - 4, hard = er > 0, B = []; for (let i = 0; i < 14; i++) { const age = hard ? er - i * 0.11 : ((dt * 0.6 + i / 14) % 1), rise = hard ? 70 * age + 16 * age * age : age * 46; if (age < 0 || rise > 250) continue; const r = hard ? 8 + age * 13 + 5 * hash2(i, 1, 61) : 5 + age * 9; B.push([bx + (hard ? 26 + age * 34 : age * 10) + Math.sin(age * 2 + i * 2) * 7, top - rise + (hard ? 26 : 0), r, -i]); }
        const fade = clamp((dt - VF.crumble) / 0.7, 0, 1); if (B.length) Duo.cel(q, 'auPlume', t, 15, bx - 70, by - 340, 240, 340, null, { paint: g => Duo.billow(g, B, SMOKE, { light: [-0.55, 0.7, 0.35], line: null, rough: 0.4, t: t * 0.4, eat: fade, lift: hard ? 0.05 : -0.12 }) });
      }
      if (k > 0) ink(q, bx - W, by - H - 12, bx + W, by, (dot, x0, y0, x1) => {
        const lit = er > 0 ? 1.35 : 1, near = er > 0 && er < 2 ? 1 : 0; for (let x = Math.max(x0, bx - W); x <= Math.min(x1, bx + W); x++) {
          const i = x - bx + W, hh = M.top[i] * k; if (hh < 1) continue; const mouth = Math.abs(x - bx) < W * 0.115;
          for (let y = 0; y <= hh; y++) { const j = y * M.w + i, s = M.se[j], hy = y / H, puls = 0.8 + 0.2 * Math.sin(t * 5 + x * 0.05 + y * 0.09); let c; if (s && s < 230) { const g = (s - 1) / 200 * heat * lit * puls; c = g > 0.74 ? C[5] : g > 0.54 ? C[4] : g > 0.34 ? C[3] : g > 0.18 ? C[2] : R[M.sh[j]]; } else { let v = M.sh[j] + (hh - y < 1.5 ? 1 : 0); if (near && hh - y < 16 && !mouth) v += 1; c = s && heat * lit > 0.7 ? C[Math.min(3, 1 + (v > 3 ? 1 : 0) + (s === 231 ? 1 : 0))] : R[clamp(v, 0, 6)]; } dot(x, by - y, c); }
          if (mouth && dt > VF.form * 0.8) { const m = 3 + 2 * Math.sin(x * 0.7 + t * 8); for (let y = 0; y < 5 + m; y++) dot(x, Math.round(by - hh + y - 1), C[y < 1 ? 5 : y < 3 + m * 0.4 ? 4 : y < 4 + m ? 3 : 2]); }
        }
        // lava down the gullies, a skin on it that breaks as it runs
        if (er > 0) { const L = out3(er / 0.9), dead = clamp((dt - VF.crumble + 0.3) / 0.5, 0, 1); [-1.05, -0.55, -0.08, 0.42, 0.95].forEach((th, n) => { const y1 = H * k * (1 - L * (0.75 + 0.25 * hash2(n, 1, 43))); for (let y = Math.round(H * k * 0.96); y > y1; y--) { const f = 1 - y / (H * k), cx = bx + (M.hw[clamp(Math.round(y / k), 0, M.h - 1)]) * Math.sin(th + 0.13 * Math.sin(y * 0.09 + n * 2)), w = 1.4 + 2.6 * f + (y - y1 < 5 ? 1 : 0); for (let j = -Math.ceil(w); j <= w; j++) { const X = Math.round(cx + j); if (y > vfH(dt, X)) continue; const z = 1.02 - 0.42 * Math.abs(j) / (w + 0.5) - 0.24 * f + (nz(X * 0.22 + n * 9, (y + t * 58) * 0.11) - 0.5) * 1.1 - dead * 0.8; dot(X, by - y, AF.tone(C, clamp(z, 0.05, 0.98), X, y)); } } }); }
      });
      // rock lying round its foot, and the rock that builds it, torn up and thrown in
      for (let i = 0; i < 14; i++) { if (k < i / 14) continue; const s = i % 2 ? 1 : -1; rock(bx + s * W * (0.62 + 0.5 * hash2(i, 1, 62)), by + 1 + hash2(i, 2, 62) * 9, 3 + 4 * hash2(i, 3, 62) ** 2, i, i); }
      if (dt < VF.form + 0.1) for (let i = 0; i < 40; i++) {
        const st = 0.05 + i / 40 * (VF.form - 0.45), fl = 0.42, p = (dt - st) / fl; if (p < -0.15 || p >= 1.5) continue; const side = i % 2 ? 1 : -1, sx = bx + side * (90 + hash2(i, 1, 55) * 130), sy = by + 4 + (hash2(i, 2, 55) - 0.3) * 30; if (p < 0.8) dust(q, sx, sy, (p + 0.15) / 0.95, i, 4, 22);
        const tx = bx + (hash2(i, 3, 55) - 0.5) * W * 1.1 * (1 - st / VF.form), ty = by - vfH(st + fl, tx) + 2; if (p >= 1) { dust(q, tx, ty + 3, (p - 1) / 0.5, i + 40, 4, 26); continue; } if (p < 0) continue; rock(lerp(sx, tx, p * p), lerp(sy, ty, p) - 4 * (40 + hash2(i, 4, 55) * 40) * p * (1 - p), 4 + 5 * hash2(i, 5, 55), dt * 9 * side + i, i);
      }
      if (er < 0) return; vfFountain(q, bx, by - vfH(dt, bx), er, t);
      for (let i = 0; i < 13; i++) { const f = er - i * 0.02, p = f / (0.9 + hash2(i, 1, 56) * 0.5); if (p < 0 || p > 1) continue; const vx = (i % 2 ? 1 : -1) * (50 + hash2(i, 2, 56) * 130), y = by - H - (270 * f - 330 * f * f); if (y < by + 10) rock(bx + vx * f, y, 3 + 6 * hash2(i, 3, 56) ** 2, er * 9 + i, i); }
      if (dt > VF.crumble) dust(q, bx, by - 4, (dt - VF.crumble) / 0.95, 9, 16, W * 1.5);
    };
    // in the sky: what's still coming up past him is the same fire, not bars of light
    const sky0 = FX_KINDS.hhSkyset; FX_KINDS.hhSkyset = function (q, e, u, dt, t) {
      sky0.call(this, q, e, u, Math.max(dt, 0.71), t);
      { const vx = 400, B = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) B.push([vx + s * (58 + i * 9 + 5 * Math.sin(t * 0.5 + i)), 300 - 3 * i + 9 * hash2(i, s + 2, 74), 11 + 8 * hash2(i, s + 2, 75), -i]); if (dt > 0.9) Duo.cel(q, 'auClouds', t, 8, 280, 250, 250, 80, null, { paint: g => Duo.billow(g, B, ['#2c1826', '#3e2230', '#523036', '#6e3a36', '#8a4632'], { light: [0.2, 0.75, 0.4], line: null, rough: 0.35, t: t * 0.2 }) }); q.fillStyle = '#35191f'; for (let x = -20; x < AW + 20; x += 2) { const xx = x + 26 * t, h = (11 + 6 * Math.sin(xx * 0.024 + 4) + 4 * Math.sin(xx * 0.063)) * smooth01((Math.abs(x - vx) - 40) / 60); if (h < 1) continue; q.fillStyle = '#35191f'; q.fillRect(x, Math.round(312 - h), 2, 70); q.fillStyle = '#7a3a2c'; q.fillRect(x, Math.round(312 - h), 2, 1); } }
      if (dt > 0.75) return; const k = 1 - smooth01(dt / 0.75), y = lerp(AH + 60, FH_SKY.feet + 30, k);
      column(q, 'auUp', t, FH_SKY.x, AH + 20, AH + 20 - y + 20, 13 + 12 * k, 0.5, 0.35 + 0.65 * k, { seed: 21 }); for (let i = 0; i < 6; i++) Duo.rock(q, FH_SKY.x + (i % 2 ? 1 : -1) * (26 + 60 * hash2(i, 4, 73)), AH + 10 - dt * (420 + i * 60) + 190 * dt * dt, 3 + 3 * hash2(i, 5, 73), t * 7 + i, RK.slice(0, 6), i);
    };

    // ---- the swords: dark steel full of fire with one bright edge. Each drawn once for its turn and kept
    Object.assign(FHS_COLD, { rim: '#6a5a68', fuller: '#1e161c', lit: '#4a3c4a', shade: '#2e2430', edge: '#241a22', tip: '#6a5a68' });
    const hotSword = () => { const F = fire(); return { rim: F[6], lit: F[4], fuller: F[1], shade: F[3], edge: F[2], guard: F[5], guardD: F[2], grip: F[0], wrap: F[2], gem: F[4], line: F[0], F }; }, STEPS = 48;
    fhSword = (q, x, y, ang, L, a, lit, t, seed) => {
      if (a <= 0.02) return; const hot = lit > 0.5, n = ((Math.round(ang / TAU * STEPS) % STEPS) + STEPS) % STEPS, LL = Math.max(12, Math.round(L / 4) * 4), fl = hot ? (Math.floor(t * 12 + seed) % 3 + 3) % 3 : 0, Z = LL * 2 + 24, o = Z / 2;
      const c0 = Duo.still('auSword' + (worn() ? 'r' : '') + LL + '_' + n + '_' + (hot ? fl + 1 : 0), Z, Z, put => {
        const A = n / STEPS * TAU, c = Math.cos(A), s = Math.sin(A), f = c < -0.01 ? -1 : 1, H = hot ? hotSword() : Object.assign({ line: '#0a0608' }, FHS_COLD), at = (X, Y) => { const u = X * c + Y * s, v = (-X * s + Y * c) * f, m = fhShape(u, v, LL); return m === 'edge' && v < 0 ? 'rim' : m; }, D = c => Duo.hex(c);
        if (hot) for (let k = 1; k < LL * 0.66; k += 1) { const h = 2 + 7 * hash2(k >> 2, fl * 7 + n, 63) * Math.sin(PI * Math.min(1, k / (LL * 0.66) + 0.15)); for (let j = 0; j < h; j++) { const u = j / h; put(Math.round(o + c * k + Math.sin(j * 0.6 + fl * 2 + k * 0.2) * u), Math.round(o + s * k - 1 - j), D(H.F[u < 0.4 ? 4 : u < 0.72 ? 3 : 2])); } }
        for (let Y = -o + 1; Y < o - 1; Y++) for (let X = -o + 1; X < o - 1; X++) { const u = X * c + Y * s, w = Y * c - X * s; if (w > 10 || w < -10 || u > LL * 0.7 + 2 || u < -LL * 0.3 - 3) continue; const m = at(X, Y); if (m) put(X + o, Y + o, D(H[m])); else if (at(X + 1, Y) || at(X - 1, Y) || at(X, Y + 1) || at(X, Y - 1)) put(X + o, Y + o, D(H.line)); }
      });
      q.globalAlpha = a; q.drawImage(c0, Math.round(x - o), Math.round(y - o)); q.globalAlpha = 1;
    };
    // the swords pouring out of the holes over them. Those that hit burn away at once, so they never pile up over whoever they hit
    fhStream = (q, e, qq, t) => {
      const [s0, s1] = FH.stream, C = Duo.ramp(HOT()), ST = [], SW = []; e.hits = e.hits || 0;
      // the holes: the edge of each is fire going round, and it's black right in
      for (let p = 0; p < FH_NP; p++) { const P = fhPortal(p), op = out3((qq - P.o) / 0.3) * (1 - in2((qq - s1 - 0.15) / 0.3)); if (op <= 0.05) continue; const rx = 21 * op, ry = 7.5 * op, tk = Math.floor(qq * 24) / 24; Duo.raster(q, P.x - rx * 1.35, P.y - ry * 1.35 - 15 * op, rx * 2.7, ry * 2.7 + 17 * op, (X, Y) => {
        const dx = (X + 0.5 - P.x) / rx, dy = (Y + 0.5 - P.y) / ry, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx), n = nz(Math.cos(an - tk * 5) * 2.2 + p * 7, Math.sin(an - tk * 5) * 2.2 + d * 1.4), m = nz(X * 0.24 + p, Y * 0.2 + tk * 8); let z = 1.05 - Math.abs(d - 0.92) * 2.7 + (n - 0.5) * 1.15 + (m - 0.5) * 0.4; if (d < 0.8) return z > 0.3 ? AF.tone(C, z, X, Y) : C[0]; if (dy < 0) { const up = (P.y - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry - Y) / (13 * op); if (up > 0 && Math.abs(dx) < 1) z = Math.max(z, 0.78 - up * 0.8 + (m - 0.5) * 1.1); } return z < 0.14 ? 0 : AF.tone(C, z, X, Y); }); }
      for (let k = 0; k < FH_NS; k++) {
        const Lt = s0 + (k / FH_NS) * (s1 - s0) + (hash2(k, 1, 81) - 0.5) * 0.05, fl = 0.16 + hash2(k, 2, 81) * 0.05, p = (qq - Lt) / fl; if (p < -0.12) continue;
        const ground = hash2(k, 4, 81) < 0.26, since = qq - (Lt + fl); if (!ground && since > 0.4) continue; const P = fhPortal((k * 4 + Math.floor(hash2(k, 3, 81) * 3)) % FH_NP), tg = e.T[k % e.T.length], T = ground ? { x: FH_POS.fx + (hash2(k, 5, 81) - 0.5) * 300, y: FIGHT_Y - 12 + hash2(k, 6, 81) * 44 } : { x: tg.x + (hash2(k, 5, 81) - 0.5) * 34, y: tg.y - 8 - hash2(k, 6, 81) * 28 }, aim = Math.atan2(T.y - P.y, T.x - P.x), L = 30 + Math.floor(hash2(k, 7, 81) * 10), ca = Math.cos(aim), sa = Math.sin(aim);
        if (p < 0) { const b = L * 0.3 * (1 + p / 0.12); SW.push([P.x - ca * b, P.y - sa * b, aim, L, 1 + p / 0.12, 1, k]); continue; }
        if (p < 1) { const g = r => Math.max(0, r) ** 2, a0 = g(p - 0.42), a1 = g(p), A = z => [lerp(P.x, T.x, z), lerp(P.y, T.y, z), 1], E = A(a1); ST.push({ P: [A(a0), A(lerp(a0, a1, 0.5)), [E[0] + ca * L * 0.5, E[1] + sa * L * 0.5, 1]], W: 5, R: HOT(), hot: ca < 0 ? 1 : -1, seed: k * 3 }); SW.push([E[0], E[1], aim, L, 1, 1, k]); continue; }
        const b = L * (ground ? 0.35 : 0.42), sx = T.x - ca * b, sy = T.y - sa * b; puff(q, T.x, T.y - 2, ground ? 11 : 15, since, 0.3, k * 7);
        if (!ground) { const f = clamp((since - 0.12) / 0.26, 0, 1); if (f < 1) SW.push([sx, sy, aim, L, 1 - f, 1, k]); }
        else if (qq < FH.gather) SW.push([sx, sy, aim, L, 1, since < 0.6 ? 1 : 0.35, k]);
        else { const f = clamp((qq - FH.gather - hash2(k, 8, 81) * 0.35) / 0.32, 0, 1), B = fhHand(); if (f >= 1) continue; const at = f => [lerp(sx, B.x - 4, f * f), lerp(sy, B.y - 40, f * f) - Math.sin(f * PI) * 30, 1], E = at(f); if (f > 0.1) ST.push({ P: [at(Math.max(0, f - 0.3)), at(Math.max(0, f - 0.15)), E], W: 4, R: HOT(), hot: 1, seed: k * 3 }); SW.push([E[0], E[1], f < 0.1 ? aim : Math.atan2(B.y - 40 - E[1], B.x - 4 - E[0]), L * (1 - 0.5 * f), 1, 1, k]); }
      }
      if (ST.length) bands(q, 'auFall', qq, 1, ST, { hz: 60, licks: 5, peak: 0.86 }); for (const w of SW) fhSword(q, w[0], w[1], w[2], w[3], w[4], w[5], qq, w[6]);
    };

    // ---- the drill: three steps of fire, each turning against the last, white where it winds round, its sides coming apart as it turns
    fhDrill = (q, x, y, ang, L, R, t, k) => {
      if (k <= 0) return; const c = Math.cos(ang), s = Math.sin(ang), LL = L * k, C = Duo.ramp(HOT()), f = c < -0.01 ? -1 : 1, ex = x + c * LL, ey = y + s * LL, B = R + 9, tk = Math.floor(t * 30) / 30, rad = u => { const w = clamp(u / LL * 3, 0, 2.999), g = w | 0, z = w - g; return R * (g === 0 ? 1.14 - 0.36 * z : g === 1 ? 0.88 - 0.32 * z : 0.64 * (1 - z) ** 0.75) + 0.6; };
      Duo.raster(q, Math.min(x, ex) - B, Math.min(y, ey) - B, Math.abs(ex - x) + B * 2, Math.abs(ey - y) + B * 2, (X, Y) => {
        const dx = X + 0.5 - x, dy = Y + 0.5 - y, u = dx * c + dy * s, v = (-dx * s + dy * c) * f; if (u < -5 || u > LL + 1) return 0; const uu = Math.max(0, u), r = rad(uu), g = Math.min(2, uu / LL * 3 | 0), d = g === 1 ? -1 : 1, n = v / r, tear = 0.9 + 0.62 * (nz(uu * 0.13 + tk * 13, (v > 0 ? 9 : 40)) - 0.4) * (g === 2 ? 0.6 : 1); if (Math.abs(n) > Math.max(1, tear + 0.5)) return 0; const an = Duo.asin(clamp(n, -1, 1)), ph = uu * 0.075 + d * an * 0.42 + t * [2.4, -3.4, 4.6][g], fr = ph - Math.floor(ph), st = nz(fr * 5 + 3, uu * 0.05 + tk * 3 + g * 7), out = Math.max(0, Math.abs(n) - 0.82) * 1.6;
        const z = 0.58 + 0.42 * Math.exp(-(((fr - 0.14) / 0.12) ** 2)) - 0.2 * n * n + (st - 0.5) * 0.75 + 0.3 * Math.exp(-n * n * 7) - out - (u < 0 ? -u * 0.12 : 0); return z < 0.12 ? 0 : AF.tone(C, z, X, Y); });
    };
    // ---- the beam: a round thing with the fire winding down it. It starts at his hand and goes through every one of them: most of it is behind them, and what winds round
    // to our side, and its underside, goes by in front
    const beamAt = qq => { const H = fhHand(), rel = qq - FH.release - 0.08, on = out3(rel / 0.1), off = 1 - in2((rel - 1.0) / 0.32), x0 = H.x + 6; return { rel, on: rel > 0 ? on * off : 0, x0, y: H.y - 9, front: x0 + (AW + 60 - x0) * out3(rel / 0.16), R: 47 * on * (0.25 + 0.75 * off), off }; };
    const beam = (q, qq, t, side) => {
      const B = beamAt(qq); if (B.on <= 0.03) return; const R = B.R, e1 = Math.min(AW + 20, B.front), rel = B.rel, half = R * 1.32 + 5; halves(q, 'auBeam', qq, 40, B.x0 - 4, B.y - half, e1 - B.x0 + 8, half * 2, side, (D, w, h, X0, Y0, tq) => {
        const C = Duo.ramp(HOT()), dim = (1 - B.off) * 0.9; for (let x = 0; x < w; x++) {
          const X = x + X0, from = X - B.x0, nose = B.front - X, open = Math.min(1, 0.2 + 0.8 * smooth01(from / 58)), r0 = R * open * (nose < R ? Math.sqrt(Math.max(0, 1 - (1 - nose / R) ** 2)) : 1) * (0.94 + 0.12 * nz(X * 0.03 - rel * 16, 3)); if (r0 < 1) continue; const tu = 0.78 + 0.62 * nz(X * 0.045 - rel * 21, 11), td = 0.78 + 0.62 * nz(X * 0.045 - rel * 21, 44), p0 = X * 0.0115 - rel * 5.2 + (nz(X * 0.03 - rel * 12, 3) - 0.5) * 0.14;          // (its edge, torn, above and below)
          for (let y = 0; y < h; y++) { const v = (y + Y0 + 0.5 - B.y) / r0, a = Math.abs(v), tr = v < 0 ? tu : td; if (a > tr) continue; const p = p0 + Duo.asin(clamp(v, -1, 1)) * 0.3, pf = p - Math.floor(p), st = Math.exp(-((Math.min(pf, 1 - pf) / 0.1) ** 2)), n1 = nz(X * 0.022 - rel * 17, v * 3.4 + 20), n2 = nz(X * 0.06 - rel * 34, v * 8 + 50), z = 0.64 - 0.42 * a * a + 0.46 * Math.exp(-v * v * 60) + 0.26 * st + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.5 - 0.5 * Math.max(0, a / tr - 0.7) - dim + (from < 26 ? 0.3 * (1 - from / 26) : 0); if (z > 0.1) D[y * w + x] = AF.tone(C, z, X, y + Y0); }
        }
      }, (x, y) => { const v = (y + 0.5 - B.y) / (R || 1), wv = (nz(x * 0.05 - rel * 20, 7) - 0.5) * 0.3; return v > 0.46 + wv || nz(x * 0.026 - rel * 15, v * 2.6 + 9) > 0.7 + 0.1 * (nz(x * 0.12 - rel * 30, y * 0.2) - 0.5); });
    };
    FX_KINDS.auBeam = function (q, e, u, dt, t) { const qq = FH.gather + (t - e.g0), B = beamAt(qq); e.hitBehind = rear(); if (B.on > 0) { q.globalAlpha = 0.5 * B.on; q.fillStyle = '#05030a'; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = 1; } beam(q, qq, t, -1); };
    // the floor under it, split from him to the edge of the field; what comes up out of it at the end
    FX_KINDS.auTrench = function (q, e, u, dt) { const w = dt - e.blow; AF.pool(q, (e.x0 + Math.min(AW, e.x1)) / 2, e.y, 190, (0.5 * Math.min(1, dt / 0.15) + 0.5 * AF.life(w, 0.05, 0.6, 1.5)) * (1 - smooth01((u - 0.8) / 0.2)), 0.2); split(q, e.x0 - 14, e.x1 + 60, e.x0 + 6, e.y, 6, dt, e.life, 13, HOT(), w < 0 ? 0.34 * (1 - smooth01((w + 0.4) / 0.3)) : clamp((w - 0.5) / 1.1, 0, 1)); };
    // the end: a wall of fire up out of the whole of the split. All its height is behind them, and in front of them it comes up to their knees. e.H: how tall it is over the middle
    FX_KINDS.auWall = (q, e, u, dt) => { if (!e.low) e.hitBehind = rear(); const g = dt < 0.12 ? 0.25 + 0.9 * out3(dt / 0.12) : 1.15 - 0.15 * smooth01((dt - 0.12) / 0.3), k = AF.life(dt, 0.05, 0.62, 1.5), sp = (Math.min(AW, e.x1) - e.x0) * 0.3; hedge(q, 'auWal', dt, e.low ? 1 : -1, { x0: e.x0, x1: e.x1 + 30, y: e.y - 2, deep: 11, k, near: 0.27, gaps: 0.02, seed: 23, R: HOT(), at: x => e.H * g * (0.3 + 0.7 * Math.exp(-(((x - e.cx) / sp) ** 2))) * Math.min(1, (x - e.x0 + 8) / 22) * (0.75 + 0.5 * nz(x * 0.03 + 5, dt * 1.4)) }); };
    // he comes down among them with it: fire out along the floor both ways, behind them and round in front, and what it leaves
    FX_KINDS.auErupt = (q, e, u, dt, t) => { if (!e.did) { e.did = true; const L = foes(), w = L.length ? L.reduce((a, b) => (Math.abs(b.x - e.x) + Math.abs(b.y - e.y) < Math.abs(a.x - e.x) + Math.abs(a.y - e.y) ? b : a)) : null, D = w ? sizes(View, w) : { h: 50, w: 24, x: e.x }, r = 66 + D.h * 0.55, y = w ? w.y : e.y, x = D.x; AF.put(View, { t0: e.t0, life: 1.9, u: w, y, back: (g, T) => AF.blast(g, 'auDive', T, -1, { x, y: y - 6, r, dt: T, life: 0.95, floor: y + 3, seed: 9, R: HOT() }), front: (g, T) => AF.blast(g, 'auDive', T, 1, { x, y: y - 2, r: r * 0.92, dt: T, life: 0.8, floor: y + 9, low: 5, seed: 13, R: HOT() }), floor: (g, T) => { AF.pool(g, x, y + 2, r * 1.5, AF.life(T, 0.04, 0.3, 1.1)); AF.scorch(g, x, y + 2, r * 0.8, T, 1.9, 5); }, light: { x, y: y - 24, r: 150, a: T => AF.life(T, 0.03, 0.25, 0.95) } }); } Duo.debris(q, e.x, e.y, dt, ROCK, { n: 9, spread: 90, h: 60, size: 5, seed: e.seed, stay: 0.2 }); };
    // his three cuts through all of them: each comes in on our side of them, goes through and is out behind them, and the line of it stays lit in them
    FX_KINDS.auGash = function (q, e) {
      if (e.did) return; e.did = true; const L = foes(), w = L.length ? L.reduce((a, b) => (Math.abs(b.x - e.x) + Math.abs(b.y - e.y) < Math.abs(a.x - e.x) + Math.abs(a.y - e.y) ? b : a)) : null; if (!w) return; const D = sizes(View, w), i = L.indexOf(w), dir = e.dir || 1, y = w.y - D.h * 0.46, ca = Math.cos(e.ang) * dir, sa = Math.sin(e.ang), R = 24 + Math.max(D.w * Math.abs(ca), D.h * 0.5 * Math.abs(sa)), bow = (10 + D.w * 0.2) * e.side, P = [], C = [{ x: D.x, y, a: Math.atan2(sa, ca), t0: e.t0, w: 6 }];
      for (let j = 0; j <= 30; j++) { const k = j / 15 - 1, h = 1 - k * k; P.push([D.x + ca * k * R - sa * h * bow * dir, y + sa * k * R + Math.abs(ca) * h * bow, 0.42 - k || 1e-6]); }
      const draw = side => (g, T) => bands(g, 'auG' + i + e.seed, T, side, [{ P, W: 8, R: HOT(), hot: -e.side * dir, seed: e.seed * 5 + i, to: Math.max(0.05, out3(T / 0.06)), from: 0.8 * smooth01((T - 0.08) / 0.3) }], { hz: T < 0.08 ? 60 : 24, age: Math.max(0, T - 0.05), life: 0.4, licks: 11, peak: 0.66 });
      AF.put(View, { t0: e.t0, life: 0.8, u: w, back: draw(-1), front: (g, T) => { lines(g, w, C, View.F.t, 0, 0.5); draw(1)(g, T); }, heat: T => 0.85 * AF.life(T, 0.03, 0.08, 0.5), light: i ? null : { x: FH_POS.fx || D.x, y: y, r: 140, a: T => 0.85 * AF.life(T, 0.03, 0.06, 0.4) }, floor: (g, T) => AF.pool(g, D.x, w.y + 2, D.w + 34, 0.6 * AF.life(T, 0.03, 0.06, 0.45)) });
    };
    ['auTrench'].forEach(n => FX_FLOOR.add(n));

    FX_KINDS.hhEnuma = function (q, e, u, dt, t) {
      const qq = FH.gather + dt, H0 = fhHand(), rel0 = qq - FH.release, V = View, a = V.F && V.F.act, v = film(a) ? V.of(a.actor) : null, bl = v && bladeOf(v), near = bl && Math.hypot(bl[0] - H0.x, bl[1] - H0.y) < 46, sw = in2(rel0 / 0.09), pull = (rel0 < 0 ? out3((rel0 + 0.42) / 0.26) : 1);          // (it is his sword: it's where his hands are, and goes back with them before the thrust)
      const ang = lerp(-PI / 2 - 0.85 * pull, -0.05, sw), hold = near ? 1 - sw : 0, H = { x: lerp(H0.x, near ? bl[0] : 0, hold), y: lerp(H0.y, near ? Math.min(bl[1], H0.y + 3) : 0, hold) };
      if (!e.set) {          // (everything after the release hangs on this one)
        e.set = true; const g0 = e.t0, Tr = g0 + FH.release + 0.08 - FH.gather, Tb = g0 + FH.blast - FH.gather, x0 = H0.x + 22, y = FH_POS.sy + 5; Fx.kind('auBeam', { g0, t0: Tr, life: 1.4, hitBehind: rear() }); Fx.kind('auTrench', { x0, x1: AW + 20, y, t0: Tr, blow: Tb - Tr, life: FH.finish - FH.release + 0.6 });
        const W = { x0, x1: AW + 14, cx: FH_POS.fx + 6, y, H: 172, long: 1.05, t0: Tb, life: 1.6 }; Fx.kind('auWall', Object.assign({ hitBehind: rear() }, W)); Fx.kind('auWall', Object.assign({ low: true }, W)); for (let i = 0; i < 3; i++) Fx.kind('auStones', { x: FH_POS.fx + (i - 1) * 66, y: y + 2 + i * 3, n: 8, spread: 120, h: 120, size: 7, seed: 5 + i * 3, t0: Tb, life: 1.9 });
        glow(V, FH_POS.fx, y - 50, 190, worn() ? [255, 80, 50] : [255, 130, 60], 0.3, Tb, 0.9); Sfx.play('auSlam', Tb - t); Sfx.play('auOut', Tb - t + 0.6);
      }
      if (!e.hit && qq >= FH.blast) { e.hit = true; shake(V, t, 8, 0, 0.7, true); V.punch = { t0: t, amp: 0.1, x: FH_POS.fx, y: FH_POS.fy - 40 }; }
      if (!e.ring && v) { e.ring = true; const g0 = e.t0 + FH.charge - FH.gather, ck_ = T => clamp(T / (FH.release - FH.charge), 0, 1), on = T => smooth01(T / 0.25) * (1 - smooth01((T - FH.release + FH.charge) / 0.35)), rg = side => (g, T) => AF.ring(g, 'auPull', T, side, { x: v.x, y: FH_POS.sy + 1, rx: 40 - 16 * ck_(T), ry: 10 - 3 * ck_(T), h: 12 + 26 * ck_(T), k: on(T), near: 0.5, taper: 0.4, spin: 0.5 + 1.1 * ck_(T), twist: 0.03, seed: 15, R: HOT() }); AF.put(V, { t0: g0, life: FH.release - FH.charge + 0.5, u: a.actor, y: FH_POS.sy, back: rg(-1), front: rg(1), heat: T => 0.6 * ck_(T) * on(T), heatH: 24, floor: (g, T) => AF.pool(g, v.x, FH_POS.sy + 2, 44 + 40 * ck_(T), 0.8 * on(T)), light: { x: FH_POS.sx, y: FH_POS.sy - 40, r: 130, a: T => (0.3 + 0.7 * ck_(T)) * on(T) } }); lamp(e.t0 + FH.release - FH.gather, FH.finish - FH.release, 320, s => { const z = s - e.t0 + FH.gather; return [FH_POS.fx, 0.9 * AF.life(z - FH.release - 0.08, 0.06, 0.9, 1.25) + 0.9 * AF.life(z - FH.blast, 0.04, 0.6, 1.5)]; }); }
      const grow = back1((qq - FH.gather - 0.15) / 0.6), rel = rel0 - 0.08, gone = in2((rel - 0.95) / 0.35), ck = qq >= FH.charge && rel0 < 0 ? clamp((qq - FH.charge) / (FH.release - FH.charge), 0, 1) : 0, jit = ck > 0.72 ? (Math.floor(t * 40) % 2 ? 1 : -1) * 0.8 : 0;
      // the heat pulled in: arcs of fire winding up round it, tighter and faster as it charges
      const wind = side => { const N = [0, 1].map(i => { const ph = (qq * (0.9 + 0.9 * ck) + i / 2) % 1, P = []; for (let j = 0; j <= 26; j++) { const f = j / 26, h = clamp(ph + (f - 1) * 0.42, 0, 1), an = (h * 2.3 + i / 2) * TAU + qq * 3, r = (30 - 21 * h) * (0.8 + 0.35 * ck); P.push([H.x + Math.sin(an) * r, H.y - 78 * (0.02 + 0.95 * h) + Math.cos(an) * r * 0.24, Math.cos(an) || 1e-6]); } return { P, W: (2 + 3.4 * ck) * (1 - pull) * Math.sin(PI * clamp(ph + 0.08, 0, 1)), R: HOT(), hot: 1, seed: 3 + i * 8 }; }); if (N[0].W > 0.5 || N[1].W > 0.5) bands(q, 'auWind', qq, side, N, { hz: 40, licks: 6 + 5 * ck, peak: 0.8 }); };
      if (ck > 0) wind(-1);
      if (gone < 1) fhDrill(q, H.x + jit, H.y, ang, 78, (10 + (qq > FH.charge ? 2.5 * Math.min(1, (qq - FH.charge) / 1.2) : 0)) * (1 - 0.5 * gone), qq, grow * (1 - gone));
      if (ck > 0) { wind(1); if (typeof vxGlow !== 'undefined') vxGlow(q, Math.round(H.x + Math.cos(ang) * 72), Math.round(H.y + Math.sin(ang) * 72), 8 + 12 * ck, '#ff9a3a', 0.2 + 0.25 * ck); }
      if (rel >= 0) beam(q, qq, t, 1);
    };
  }
})();
