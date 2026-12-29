'use strict';
// LONG SHOT (Tess, level 43; 2026-12-29, docs/plan/91-every-move-again-tess.md): SHE LEAVES. NOTHING HAPPENS. THEN IT HITS, AND THE SOUND COMES AFTER.
// She goes off into the distance in three jumps, until she's a speck with a glint in it. While she draws, the leaves in the air slow down, stop, and line up one by one between her and them: that's the way it
// will go. She lets go, and there's no sound at all. A line across everything, every leaf cut in two, and them pushed back round it. All Clean: what it sounded like gets there, as a wall of air, and that hits them too.
if (typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && typeof View !== 'undefined') {
  const s01 = TeL.s01, out = TeL.out, A5 = ['#0e2428', '#1c434a', '#357680', '#5fa3a4', '#93cdc4', '#cdeee0', '#f6fff8'];
  TeM.P({
    teLgC: { from: 'idle', ff: 6, fb: -7, drop: 10, lean: 6, tip: 10, lHx: 5, lHy: -9, wa: 70, rEx: -6, rEy: -14, rHx: -9, rHy: -8 },
    teLgJ: { from: 'idle', ff: 2, fb: -9, drop: -1, lean: 12, tip: -4, lHx: 9, lHy: -20, wa: 60, rEx: -7, rEy: -19, rHx: -12, rHy: -14 },
    teLgF: { from: 'idle', ff: 7, fb: -4, drop: 1, lean: -4, tip: 8, lHx: 8, lHy: -13, wa: 58, rEx: -6, rEy: -24, rHx: -8, rHy: -31 },
    teLgL: { from: 'idle', ff: 9, fb: -10, drop: 13, lean: 9, tip: 2, lHx: 7, lHy: -10, wa: 62, rEx: -5, rEy: -18, rHx: -12, rHy: -17 },
  });
  TeM.fin('longShot', 1.12, { str: 4.6, wt: 22, wind: -0.1, keys: [[-0.5, 'ready', 0.2], [0, 'ready', 0.1]] }, { note: 'Make the shot Clean for one more hit.', tail: [[1.5, 'teLgL', 0.02], [1.74, 'settle', 0.2], [2.0, 'idle', 0.24]], end: 1.9 });

  // where she is when she's far away; and the way from there to them, on the floor and through the air
  const G = S => S.mem.G || (S.mem.G = [clamp(S.x0 - S.d * 132, 58, AW - 58), 199]), BOW = S => { const g = G(S); return [g[0] + S.d * 4, g[1] - 8]; };
  const AIM = S => { const f = S.foe(), m = S.mem.aim; if (m) return m; const g = S.g[0] === 0 || S.g[1] === 0; return [S.tgt.x, TeM.y(f) - (g ? f.h * 0.62 + 18 : 0)]; };
  const GO = 0.46, HOPS = [[0, 1], [0.34, 0.62], [0.62, 0.4], [0.86, 0.3]];
  const spot = (S, i) => { const g = G(S), k = [0, 0.44, 0.78, 1][i]; return [lerp(S.x0, g[0], k), lerp(S.y0, g[1], 1 - (1 - k) ** 1.5), HOPS[i][1]]; };
  const BACK = S => (S.x || S.at[1]) + 0.62, HERE = S => BACK(S) + 0.88;
  // her in the air, or a speck: { x, y, up, sc, pose, flip, away: 0 .. 1 }, or null when she's just standing in her place
  const her = (S, T) => {
    if (T < GO || T > HERE(S)) return null; const go = T - GO, bk = T - BACK(S), D = S.d;
    const hop = (i, j, u) => { const a = spot(S, i), b = spot(S, j), e = u, sc = lerp(a[2], b[2], e); return { x: lerp(a[0], b[0], e), y: lerp(a[1], b[1], e), up: 4 * u * (1 - u) * 54 * Math.max(sc, 0.34), sc, pose: u < 0.62 ? 'teLgJ' : 'teLgF', flip: i < j ? D > 0 : D < 0 }; };
    if (go < 0.86) { for (let i = 0; i < 3; i++) if (go < HOPS[i + 1][0]) return hop(i, i + 1, clamp((go - HOPS[i][0]) / (HOPS[i + 1][0] - HOPS[i][0]), 0, 1)); }
    if (bk > 0) { const t = 0.88 - bk; for (let i = 0; i < 3; i++) if (t < HOPS[i + 1][0] + 0.02 || i === 2) return hop(i + 1, i, clamp((HOPS[i + 1][0] + 0.02 - t) / (HOPS[i + 1][0] - HOPS[i][0]), 0, 1)); }
    const p = spot(S, 3), L = S.at[0]; return { x: p[0], y: p[1], up: 0, sc: p[2], far: 1, pose: T < 1.55 ? 'ready' : T < L ? 'knLoose' in ARCH_POSES ? 'knLoose' : 'ready' : 'looseF', flip: D < 0 };
  };
  // the leaves: where one is while it's only falling, and where it stands when they've lined up
  const N = 30, leafAt = (S, i, T) => {
    const h = n => hash2(i, n, 91 + S.seed), b = BOW(S), D = S.d, tau = 1.7 * (1 - Math.exp(-Math.max(0, T - 0.5) / 1.5)), u = ((i + 0.7) / N) ** 1.45, aim = AIM(S), p = clamp((T - (S.at[0] - 2.6)) / 2.5, 0, 1), a0 = 0.2 + 0.56 * ((i * 11) % N) / N, k = s01((p - a0) / 0.24), in0 = 1 - out(clamp((T - 0.5 - 0.35 * h(1)) / 0.9, 0, 1));
    const fx = lerp(b[0] + D * 26, aim[0] + D * 70, h(2)) - D * 190 * in0, fy = lerp(128, 236, h(3)) + (16 + 26 * h(4)) * tau * 1.4 - 24 * in0, w = tau * (3 + 3 * h(5)) + 6 * h(6), x0 = fx + Math.sin(w) * 9, y0 = fy + Math.cos(w * 1.3) * 3, lx = lerp(b[0] + D * 5, aim[0] - D * 14, u), ly = lerp(b[1], aim[1], u), an = Math.atan2(aim[1] - b[1], aim[0] - b[0]);
    return { x: lerp(x0, lx, k), y: lerp(y0, ly, k) - Math.sin(k * Math.PI) * 10, k, u, a: lerp(w * 1.1, an + (D > 0 ? 0 : 0), k), f: lerp(Math.cos(w * 1.7), 0.3, k), s: lerp(2.6 + 2.2 * h(7), 1.2 + 4.2 * u, k), in0, h: h(8), h2: h(9), R: i % 5 === 2 ? TeL.R : i % 7 === 3 ? TeL.B : TeL.L, an };
  };
  // how far the wall of air has got: 0 where she is, 1 at them
  const wallU = z => (z < 0 ? clamp((z + 0.56) / 0.56, 0, 1) ** 2.1 : 1 + 2.9 * z);
  const front = (S, z) => { const u = wallU(z), g = G(S); return { u, gx: lerp(g[0], S.tgt.x - S.d * 10, u), gy: lerp(g[1], S.tgt.y + 4, Math.min(u, 1.25)), r: 7 + 112 * u }; };
  const WALL = (B, S, z) => {
    const D = S.d, { u, gx, gy, r } = front(S, z), C = Duo.ramp(A5), fade = z > 0.2 ? 1 - s01((z - 0.2) / 0.34) : 1; if (fade <= 0 || u <= 0.01) return;
    const E0 = -1.62, E1 = 0.14; for (let j = 2; j >= 0; j--) { const rj = r * [1, 0.76, 0.54][j], dim = [1, 0.62, 0.4][j], sj = 1 / Math.max(8, rj);          // one front, and two more behind it
      for (let a = E0; a <= E1; a += sj * 0.8) { const ca = Math.cos(a), sa = Math.sin(a), s = (a - E0) / (E1 - E0), w = Math.sin(Math.PI * Math.min(1, 0.06 + s * 0.98)) ** 0.6, rag = 0.05 * (Duo.nz(a * 6 + z * 9 + j * 5, z * 14) - 0.5), T1 = (j ? 0.16 : 0.34) * w; for (let q = 0; q <= T1; q += sj) { const e = q / T1, n = Duo.nz(sa * r * 0.16 + j * 9, ca * rj * 0.05 - q * r * 0.045 - z * 16), v = (e < 0.1 ? 0.92 : 0.66 * (1 - e) * (0.45 + 0.95 * n)) * fade * dim; if (v < 0.13 || (e > 0.16 && ((n < 0.36 + 0.3 * e) || bayer(Math.round(gx + ca * rj), Math.round(gy + sa * rj)) > v * 2.3))) continue; const R = rj * (1 + rag - q), Y = gy + sa * R; if (Y > gy + 4) continue; B.dot(gx + D * ca * R * 0.56, Y, v, C); } } }
    // the dust it has along at its foot
    for (let i = 0; i < 40; i++) { const h = hash2(i, 3, 44), h2 = hash2(i, 4, 44), e = (z * 2.6 + h * 3 + 9) % 1, X = gx + D * (r * 0.56 - e * r * 1.1), Y = gy + 3 * u - e * 34 * u * h2, s = (1.6 + 5.4 * u) * (0.5 + 0.6 * h) * (1 - 0.6 * e) * fade; B.dia(X, Y, s, s * 0.7, h * 6 + z * 5, TeL.K, 0.24 + 0.34 * (1 - e) * h2); }
  };

  const EDGE = [[1, 0, '#8aa858'], [-1, 0, '#33501e'], [0, -1, '#a8c46c'], [0, 1, '#141e0e']];
  const HER = (q, S, h) => { const st = Duo.poseSt(S.v, h.pose), x = Math.round(h.x), y = Math.round(h.y - h.up), o = { sc: h.sc, flip: h.flip }; for (const [a, b, c] of EDGE) Duo.blit(q, st, x + a, y + b, Object.assign({ col: c }, o)); Duo.blit(q, st, x, y, o); };
  // the air she goes through: along each jump, thinner the farther off
  const TRAIL = (B, S, T) => { const D = S.d; for (const way of [0, 1]) for (let i = 0; i < 3; i++) { const t0 = way ? BACK(S) + 0.88 - HOPS[i + 1][0] : GO + HOPS[i][0], len = HOPS[i + 1][0] - HOPS[i][0], e = (T - t0) / len; if (e < 0 || e > 1.9) continue; const a = spot(S, i), b = spot(S, i + 1), P = []; for (let k = 0; k <= 16; k++) { const u = way ? 1 - k / 16 : k / 16, sc = lerp(a[2], b[2], u); P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * u * (1 - u) * 54 * Math.max(sc, 0.34) - 20 * sc, 1]); }
    const to = clamp(e, 0.02, 1), from = clamp((e - 0.35) / 1.5, 0, 1), sc = (a[2] + b[2]) / 2; if (to - from > 0.04) TeL.gust(B, P, from, to, { n: 3, gap: 7 * sc, W: 2.6 * sc, R: A5, k: 0.8 * (1 - 0.45 * Math.max(0, e - 0.5)), seed: i + 3, t: T });
    for (let k = 0; k < 9; k++) { const s = hash2(k, i + way * 5, 23); if (s > to) continue; const g = e - s; if (g > 0.9) continue; const p = P[Math.min(16, Math.round(s * 16))]; B.leaf(p[0] + (hash2(k, i, 24) - 0.5) * 16 * sc, p[1] + (hash2(k, i, 25) - 0.4) * 22 * sc + 26 * g * g, 5 * sc * (1 - 0.6 * g), k + g * 7, Math.cos(g * 8 + k), k % 4 ? TeL.L : TeL.R, 0.5); } } };
  // her light gathers on the arrowhead (js/view.js): hers is a long way off just now
  { const at0 = View.bladeAt; if (at0) View.bladeAt = function (v) { const r = at0.apply(this, arguments); if (v && v.u) for (const S of PtK.L) if (S.K.id === 'longShot' && S.me === v.u && S.F === this.F) { const h = her(S, PtK.T(S, S.F.t)); if (h) { const b = BOW(S); return Object.assign({}, r, h.far ? { x: b[0], y: b[1] } : { x: h.x, y: h.y - h.up - 20 * h.sc }); } } return r; }; }

  PtK.add('longShot', {
    fresh: true, after: 0.5, hold: 9, quiet: [0, 1, 'x'], stops: { 1: 0.16, x: 0.2 }, tint: '#06131a',
    tick(S, T) { TeM.tick(S, T, { noX: true, mute: [0, 1], fly: 0.02 }); if (T >= S.at[1] - 0.05 && !S.mem.aim) S.mem.aim = AIM(S); },
    hide: (v, T, S) => (v.u === S.me && her(S, T) ? 1 : 0),
    foes(S, J) {
      const i = TeM.me(S, J), L = J.of(i), D = S.d, H = S.at[1]; if (S.g[1] === 0 || !TeM.in(S, 0)) return; J.go(i, H, { x: L.x + D * 24 * L.w, t: 0.06, spin: D * 15, then: 'rest', hit: 1 }); J.go(i, H + 0.06, { x: L.x + D * 34 * L.w, t: 0.7, ease: 'out', spin: D * 11, then: 'rest', hit: 1 });
      if (S.x) { J.up(i, S.x, { h: 72, t: 0.34, dx: D * 12, spin: D * 250 }); J.home(i, S.x + 1.24, 0.44); } else J.home(i, H + 1.0, 0.46);
    },
    ev: S => { const L = S.at[0], E = [[GO - 0.02, s => { s.snd('lsHop', 1); Fx.dust({ x: s.x0, y: s.y0 + 2, dir: s.d, n: 9, t0: View.F.t }); }], [GO + 0.34, s => s.snd('lsHop', 0.5)], [GO + 0.62, s => s.snd('lsHop', 0.24)], [L - 2.55, s => s.snd('lsHush')], [L - 1.1, s => s.snd('teTight')], [L - 0.12, s => { if (s.a.blows[0].holdT != null) s.snd('lsGlint'); }]]; const b = BACK(S); E.push([b + 0.26, s => s.snd('lsHop', 0.4)], [b + 0.86, s => { s.snd('lsHop', 1); s.snd('teFlop'); Fx.dust({ x: s.x0, y: s.y0 + 2, dir: -s.d, n: 10, t0: View.F.t }); }]); if (S.x) E.push([S.x - 0.5, s => s.snd('lsCome')]); return E; },
    dark: S => { const L = S.at[0], H = S.at[1], X = S.x; return [[0.5, 0], [L - 2.2, 0.32], [L - 0.2, 0.7], [H + 0.2, 0.76], ...(X ? [[X - 0.12, 0.6], [X + 0.14, 0.24], [X + 0.8, 0]] : [[H + 0.9, 0]])]; },
    lit(T, x, S) { const L = S.at[0], e = (S.x || S.at[1] + 0.3) - 0.1, k = s01((T - 0.8) / 1.6) * (1 - s01((T - e) / 0.3)); return k > 0.01 ? { shade: 0.36 * k } : null; },
    slow: S => [[S.at[1] - 0.05, S.at[1] + 0.26, 0.36]].concat(S.x ? [[S.x - 0.05, S.x + 0.24, 0.38]] : []),
    cam: S => {
      const g = G(S), D = S.d, X = S.tgt.x, L = S.at[0], H = S.at[1], f = S.foe(), wide = clamp(AW / (Math.abs(X - g[0]) + 190), 1.05, 1.5), m = (g[0] + X) / 2 + D * 14, c = k => [m + (X - m) * k * 0.2, 214 + 4 * k, wide * (1 + 0.1 * k)];
      return [[0.3], [0.5, lerp(S.x0, m, 0.4), 222, 1.6, 'io'], [1.34, ...c(0), 'io'], [L - 0.05, ...c(1), 'io'], [H - 0.04, ...c(1), 'lin'], [H + 0.03, X - D * 26, f.cy + 4, 1.9, 'out'], [H + 0.32, X - D * 10, f.cy + 4, 1.86, 'lin'], ...(S.x ? [[S.x - 0.34, ...c(0.5), 'io'], [S.x - 0.04, ...c(0.9), 'in'], [S.x + 0.05, X - D * 34, f.cy - 22, 1.6, 'out'], [S.x + 0.6, X - D * 50, f.cy - 16, 1.42, 'io'], [S.x + 1.3]] : [[H + 0.9, ...c(0.3), 'io'], [H + 1.5]])];
    },
    hit(S, i, g) {
      if (i === 0) return; const f = S.foe(), D = S.d; if (i === 1) { S.snd('lsTick'); if (!g) return; S.shake(3, 0.3, D); S.rim(f.cx, 90, 0.7, 0.5); return; }
      S.snd('lsBoom'); S.shake(11, 0.8); S.light(f.cx, f.cy, 150, [170, 226, 216], 0.24, 0.4); for (const s of [0, 1, 2]) Fx.dust({ x: f.x - D * 20 + D * 26 * s, y: FIGHT_Y + 2 * s, dir: D, n: 12, t0: View.F.t });
    },
    floor(q, T, S) {          // the furrow it has drawn, from where she is to where they are and on
      const d = T - S.at[1]; if (d < -0.03 || !(S.g[1] > 0)) return; const g = G(S), D = S.d, end = 1 - s01((d - (S.x ? 1.7 : 0.9)) / 0.5); if (end <= 0) return; const x1 = S.tgt.x + D * 120, m = (S.tgt.y + 3 - g[1]) / (S.tgt.x - g[0]), n = Math.abs(x1 - g[0]) * clamp((d + 0.03) / 0.05, 0, 1);
      TeL.sheet(q, B => { const W = Duo.ramp(TeL.W); for (let i = 6; i < n; i += 0.6) { const u = i / Math.abs(S.tgt.x - g[0]), X = g[0] + D * i, Y = g[1] + m * D * i, w = end * (0.4 + 4.4 * u) * (0.7 + 0.5 * Duo.nz(i * 0.09, 2)) * (u > 1 ? Math.max(0, 1 - (u - 1) / 0.3) : 1); if (w < 0.3) continue; for (let v = -w; v <= w; v += 0.6) { const e = v / Math.max(0.5, w), r = Duo.nz(i * 0.21, v * 0.5 + 7); B.put(X, Y + v * 0.6, W[Math.abs(e) > 0.72 ? (e < 0 ? 2 : 1) : r > 0.62 ? 1 : 0], 0.2); } } });
    },
    mid: S => [{ y: (T, S) => { const h = her(S, T); return h && !h.far ? h.y : -99; }, draw(q, T, S) { const h = her(S, T); if (!h || h.far) return; HER(q, S, h); } },
      { y: S.by(-1), draw(q, T, S) {          // what's behind them: the line going on, and the air it took along
        const d = T - S.at[1]; if (d < 0 || d > 0.9) return; const b = BOW(S), c = AIM(S), D = S.d, an = Math.atan2(c[1] - b[1], c[0] - b[0]); TeL.sheet(q, B => {
          LINE(B, S, d, 1); if (S.g[1] > 0) for (let i = 0; i < 13; i++) { const h = hash2(i, 2, 15), a = an + (i / 12 - 0.5) * 0.62, r0 = 10 + 190 * d * (0.5 + h), r1 = r0 + (70 + 110 * h) * out(d / 0.08) * (1 - s01((d - 0.1) / 0.7)); TeL.thorn(B, c[0], c[1], a, r0, r1, (6.4 - 5 * d) * (0.5 + h), Duo.ramp(A5), s01((d - 0.1) / 0.45), 4); }
        });
      } }],
    back(q, T, S) {          // her, very far away, and what glints there
      const h = her(S, T); if (!h || !h.far) return; const D = S.d, b = BOW(S), L = S.at[0], p = clamp((T - (L - 2.6)) / 2.6, 0, 1), held = S.a.blows[0].holdT != null && S.a.blows[0].pressT == null; HER(q, S, h);
      TeL.sheet(q, B => {
        const on = T < L - 2.6 ? 0.5 + 0.5 * Math.sin((T - 1.3) * 9) : 1, k = T > 1.36 && (T < L + 0.02 || held) ? 1 : Math.max(0, 1 - (T - L) / 0.1) * (T > 1.36 ? 1 : 0); if (k <= 0) return; const e = p ** 1.6, near = s01((p - 0.86) / 0.14), tw = 0.85 + 0.15 * Math.sin(T * 26);
        const lw = lerp(104, 9, e) * k * tw * (0.3 + 0.7 * on), lh = lerp(46, 6, e) * k * tw * (0.3 + 0.7 * on); B.needle(b[0] - lw, b[1], b[0] + lw, b[1], 0.9 + 1.1 * e, A5, { v: (0.42 + 0.5 * e) * k }); B.needle(b[0], b[1] - lh, b[0], b[1] + lh * 0.7, 0.8 + 0.8 * e, A5, { v: (0.38 + 0.5 * e) * k }); if (near > 0) B.star(b[0], b[1], 17 * near * (0.8 + 0.2 * Math.sin(T * 40)), 1, TeL.B, { a: 0 }); B.dia(b[0], b[1], 1.6 + 1.4 * e, 1.6 + 1.4 * e, 0, TeL.K, 1);
      });
    },
    front(q, T, S) {
      const L = S.at[0], H = S.at[1], d = T - H, z = S.x ? T - S.x : -9, D = S.d, c = AIM(S), hit = S.g[1] > 0; TeL.sheet(q, B => {
        if (d >= -0.05) LINE(B, S, d, 0);
        if (z > -0.56 && z < 0.56) WALL(B, S, z);
        TRAIL(B, S, T); if (T > 0.5) for (let i = 0; i < N; i++) {
          const o = leafAt(S, i, Math.min(T, H)), cut = H - 0.05 + 0.05 * o.u, gone = S.x ? S.x - 0.56 + 0.56 * o.u ** (1 / 2.1) : H + 0.5 + 0.7 * o.h; if (o.in0 >= 1) continue;
          if (T < cut) { B.leaf(o.x, o.y, o.s * (1 - 0.4 * o.in0), o.a, o.f, o.R, 0.5); continue; } const e = T - cut, w = T - gone; if (S.x ? z > 0.5 : w > 0.5) continue; const nx = -Math.sin(o.an), ny = Math.cos(o.an), on = o.k > 0.6;
          for (const s of on ? [1, -1] : [0]) { const p = (s * (3 + 9 * o.h) * out(e / 0.2)) * (0.3 + o.u), v = (260 + 380 * o.h2) * Math.max(0, w), fr = S.x && w > 0 ? front(S, z) : null, up = fr ? fr.r * (0.15 + 0.75 * (s > 0 ? o.h : o.h2)) * s01(w / 0.16) : 0, X = fr ? fr.gx + D * (fr.r * 0.56 * Math.sqrt(Math.max(0, 1 - (up / fr.r) ** 2)) - fr.r * 0.3 * hash2(i, s + 2, 71)) : o.x + nx * p + D * (26 * o.u * out(e / 0.3) + v), Y = (o.y + ny * p + 20 * e * e * (0.4 + o.u)) * (fr ? 1 - s01(w / 0.16) : 1) + (fr ? (fr.gy - 6 - up) * s01(w / 0.16) : 0); B.leaf(X, Y, o.s * (on ? 0.72 : 1), o.a + s * e * (3 + 5 * o.h) + Math.max(0, w) * 16, Math.cos(e * (5 + 4 * o.h2) + 1.2), o.R, 0.5); }
        }
        if (hit && d >= 0 && !(S.outAt != null && !S.x && T > S.outAt + 0.5)) TeM.stuck(B, S, S.foe(), D * 3, TeM.y(S.foe()) - S.foe().y + (S.foe().up || 0), Math.atan2(c[1] - BOW(S)[1], c[0] - BOW(S)[0]), d, { R: TeL.L, sc: 1.5 });
        if (hit && d >= 0 && d < 0.34) B.star(c[0] + D * 4, c[1], 34 * TeM.k(S.foe()) * (1 - 0.3 * d / 0.34), 1 - s01(d / 0.34), TeL.B, { a: 12, tall: 0.7 });
        if (hit && d >= 0) B.chips(c[0] + D * 6, c[1], d, 12, { a: D > 0 ? 4 : 184, fan: 50, v: 260, s: 2.6, R: TeL.K, seed: 6, life: 0.6 });
        if (z >= 0) { const f = S.foe(); B.chips(S.tgt.x, FIGHT_Y, z, 34, { a: D > 0 ? -50 : 230, fan: 90, v: 330, s: 4, w: 60, floor: FIGHT_Y + 14, life: 1.0, seed: 5 }); B.fling(S.tgt.x - D * 10, FIGHT_Y - 30, z, 22, { a: D > 0 ? -14 : 194, fan: 50, v: 520, g: 60, s: 5, w: 40, h: 60, life: 0.9, seed: 8 }); }
      });
    },
  });
  // THE LINE: thin where she is, widest where it hits them, and on out of the picture. part 0: what's in front of them, 1: what's behind them
  function LINE(B, S, d, part) {
    const b = BOW(S), c = AIM(S), hit = S.g[1] > 0, l = Math.hypot(c[0] - b[0], c[1] - b[1]), a = Math.atan2(c[1] - b[1], c[0] - b[0]), E = l + 330, e = [b[0] + Math.cos(a) * E, b[1] + Math.sin(a) * E], pk = l / E, go = clamp((d + 0.05) / 0.05, 0.02, 1), w = lerp(4.4, 0.4, s01((d - 0.02) / 0.5)) * (hit ? 1 : 0.6) * (1 - s01((d - 0.4) / 0.3)); if (w <= 0.12) return;
    const R = A5, cut = part ? { from: pk, to: Math.min(1, pk + (go >= 1 ? 1 : 0)) } : { from: 0, to: hit ? pk * go : go }; if (part && go < 1) return; B.needle(b[0], b[1], e[0], e[1], w, R, Object.assign({ peak: pk, ex: 0.9, v: 1 - 0.45 * s01(d / 0.5) }, cut));
    if (!part && d > 0.02) B.wake(b[0], b[1], hit ? c[0] : e[0], hit ? c[1] : e[1], d * 0.62, { n: 7, w: 2.1, life: 0.62, R: A5, seed: 3 });
  }
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // her feet and a lot of leaves, near (1) or far off
  lsHop(S, t, k = 1) { S.noise(t, 0.16 + 0.1 * k, { filter: 'bandpass', f0: 2600, f1: 900, q: 0.8, gain: 0.05 + 0.16 * k, attack: 0.01 }); for (let i = 0; i < 4; i++) S.burst(t + 0.02 + i * 0.022, { dur: 0.012, f: 2400 + 500 * ((i * 3) % 4), q: 1.4, gain: 0.03 + 0.08 * k }); if (k > 0.45) S.thump(t, { f0: 150, f1: 70, dur: 0.12, gain: 0.26 * k }); },
  // the wind goes down until there isn't any
  lsHush(S, t) { S.noise(t, 2.3, { filter: 'bandpass', f0: 900, f1: 180, q: 0.7, gain: 0.15, attack: 0.3 }); S.tone(t + 0.5, 2.0, { type: 'sine', f0: 58, f1: 87, gain: 0.05, attack: 1.3 }); },
  lsGlint(S, t) { S.ring(t, { f: 3136, dur: 0.7, gain: 0.05, parts: [1, 2.76, 5.4], air: 0.7 }); },
  // it hits, and that's all there is to hear of it
  lsTick(S, t) { S.burst(t, { dur: 0.008, f: 3400, q: 2, gain: 0.2 }); },
  // what it sounded like, on its way
  lsCome(S, t) { S.noise(t, 0.52, { filter: 'bandpass', f0: 160, f1: 1900, q: 0.8, gain: 0.32, attack: 0.44 }); S.tone(t, 0.52, { type: 'sine', f0: 42, f1: 118, gain: 0.12, attack: 0.44 }); },
  lsBoom(S, t) { S.burst(t, { dur: 0.05, f: 2600, q: 0.35, gain: 0.6 }); S.burst(t + 0.03, { dur: 0.09, f: 900, q: 0.4, gain: 0.5 }); S.thump(t, { f0: 130, f1: 24, dur: 0.95, gain: 0.95 }); S.thump(t + 0.09, { f0: 84, f1: 28, dur: 0.7, gain: 0.5 }); S.noise(t + 0.02, 1.9, { filter: 'lowpass', f0: 2800, f1: 90, gain: 0.42, attack: 0.004 }); for (let i = 0; i < 5; i++) S.thump(t + 0.32 + 0.19 * i, { f0: 66 - 5 * i, f1: 26, dur: 0.32, gain: 0.3 - 0.05 * i }); },
});
