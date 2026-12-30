'use strict';
// SOPHIE AT THE END OF THE ROAD, 1: THIN ICE (level 33) (2026-12-28, docs/plan/100-every-move-again-sophie.md). The floor freezes from her feet till all of it is a
// black mirror. She skates: with each key one stroke, straight through the middle of them, and each stroke cuts a line of a snowflake as wide as the picture. Then she
// lands on it, very quietly, and taps it once with her toe.
So.learn = function (id, lv, m, twist) { MOVES[id] = Object.assign({ who: 'mage', kind: 'cast', ranged: true, noCut: true, lead: [[0.14, 'gather', 0.13], [0.44, 'hold', 0.28]], tail: [[0.43, 'settle', 0.24], [0.75, 'idle', 0.29]] }, m); (m.ult ? ARTS.mage.ults : ARTS.mage.skills).push(id); LEARN.mage[id] = { lv }; if (twist && typeof ECHO_TWIST !== 'undefined') ECHO_TWIST[id] = twist; };
So.keyAt = (at, input, o) => Object.assign({ at, input, beat: true, wt: 0, wind: -0.1, sfx: 'rune', keys: [[0, 'hold', 0.08]] }, o);
(() => {
  const A = SoArt, E = A.E, R = A.MINT, GL = ['#04191a', '#092c2c', '#0e4240', '#1a625c'], TR = ['#03181a', '#0a3c3c', '#177068', '#45ac94', '#aeeed4', '#ffffff'], K = [0.95, 1.45, 1.95, 2.45], TAP = 3.78;
  So.learn('thinIce', 33, {
    name: 'Thin Ice', cost: 4, delay: 1.4, all: true, el: 'frost', echo: 'frost', uses: 'water', seq: 'QWES', qte: { groups: [[0, 1, 2, 3]], style: 'burst' },
    hint: 'Hit all enemies twice for massive damage.',
    blows: [So.keyAt(K[0], 'q'), So.keyAt(K[1], 'w'), So.keyAt(K[2], 'e'), So.keyAt(K[3], 's'),
      { at: 3.94, input: 'auto', wt: 9, mag: 1.45, body: true, keys: [[0, 'release', 0.06, 'in']] }, { at: 4.44, input: 'auto', wt: 12, mag: 1.75, body: true, twist: { water: { slows: 2 } }, keys: [[0, 'release', 0.06, 'in']] }],
    end: 1.0,
  }, 'Slows all enemies for 2 turns (1 on bosses) if no key is missed');
  So.fin('thinIce', 0.92, { mag: 1.7, wt: 15, all: true, el: 'frost' }, { end: 1.95 });

  Object.assign(So.P, {
    skPush: { nob: 1, rEx: -9, rEy: -17, rHx: -16, rHy: -18, lEx: 8, lEy: -15, lHx: 14, lHy: -13, drop: 5, lean: 7, tip: 6, legs: 1, fRx: -15, fRy: -3, fRa: 60, fLx: 6, flr: 0.2 },
    skGlide: { nob: 1, rEx: -9, rEy: -21, rHx: -18, rHy: -23, lEx: 10, lEy: -20, lHx: 18, lHy: -20, drop: 1, lean: 6, tip: -3, legs: 1, fRx: -17, fRy: -12, fRa: 75, fLx: 3, flr: 0.35, eye: 1 },
    skBack: { nob: 1, rEx: -9, rEy: -22, rHx: -17, rHy: -28, lEx: 10, lEy: -21, lHx: 17, lHy: -27, drop: 3, lean: -5, tip: -8, legs: 1, fRx: -3, fLx: 15, fLy: -9, fLa: -20, flr: 0.35 },
    skArab: { nob: 1, rEx: -8, rEy: -17, rHx: -17, rHy: -17, lEx: 11, lEy: -20, lHx: 20, lHy: -25, drop: 1, lean: 11, tip: -9, legs: 1, fRx: -20, fRy: -20, fRa: 80, fLx: 3, flr: 0.45, eye: 1 },
    skLean: { nob: 1, rEx: -9, rEy: -20, rHx: -16, rHy: -26, lEx: 9, lEy: -14, lHx: 15, lHy: -7, drop: 6, lean: 9, tip: 2, legs: 1, fRx: -12, fRy: -1, fRa: 20, fLx: 6, flr: 0.3 },
    skCross: { nob: 1, rEx: -7, rEy: -17, rHx: 3, rHy: -20, lEx: 8, lEy: -17, lHx: -2, lHy: -21, drop: -1, lean: 0, tip: -4, legs: 1, fRx: -1, fRa: 85, fLx: 2, fLa: 80, fLy: -2, flr: 0.7, eye: 1 },
    skLand: { nob: 1, rEx: -9, rEy: -21, rHx: -18, rHy: -25, lEx: 10, lEy: -20, lHx: 19, lHy: -23, drop: 4, lean: 3, tip: 3, legs: 1, fRx: -15, fRy: -9, fRa: 70, fLx: 2, flr: 0.5 },
    skStand: { nob: 1, rEx: -7, rEy: -16, rHx: -9, rHy: -9, lEx: 7, lEy: -16, lHx: 9, lHy: -9, lean: 0, tip: 7, legs: 1, fRx: -3, fLx: 3 },
    toeUp: { nob: 1, rEx: -8, rEy: -17, rHx: -12, rHy: -10, lEx: 8, lEy: -17, lHx: 12, lHy: -11, lean: -2, tip: 8, legs: 1, fRx: -2, fLx: 8, fLy: -8, fLa: 60, drop: -1, flr: 0.1 },
    toeTap: { nob: 1, rEx: -8, rEy: -17, rHx: -13, rHy: -11, lEx: 8, lEy: -17, lHx: 13, lHy: -12, lean: -1, tip: 11, legs: 1, fRx: -2, fLx: 9, fLy: 0, fLa: 80, drop: 1, flr: 0.15, eye: 1 },
    skOver: { nob: 1, rEx: -7, rEy: -15, rHx: -4, rHy: -9, lEx: 7, lEy: -15, lHx: 3, lHy: -9, lean: -1, tip: -5, legs: 1, fRx: -3, fLx: 1, fLy: -1, fLa: 50 },
    skSnap: { nob: 1, rEx: -7, rEy: -15, rHx: -6, rHy: -9, lEx: 9, lEy: -22, lHx: 11, lHy: -31, lean: -2, tip: -8, legs: 1, fRx: -4, fLx: 3, fLa: 0, eye: 1 },
  });
  // ---------------------------------------------------------------- the snowflake, in the floor's own plane: u, v from -1 to 1
  const P = (S, u, v) => [S.m.x + u * S.m.rx, S.m.y + v * S.m.ry], at = (r, d) => [Math.cos(d * D2R) * r, Math.sin(d * D2R) * r];
  // each: which key cuts it, from, to, and when it's cut (seconds after the key). An arm grows its side branches once she's past
  const LINES = (() => {
    const L = [], arm = (k, d, f) => { for (const [r, l, s] of [[0.34, 0.2, 1], [0.34, 0.2, -1], [0.58, 0.26, 1], [0.58, 0.26, -1], [0.8, 0.16, 1], [0.8, 0.16, -1]]) { const a = at(r, d), b = at(l, d + s * 60); L.push({ k, a, b: [a[0] + b[0], a[1] + b[1]], t: 0.1 + 0.2 * f(r), n: 0.12, w: 0 }); } };
    [[0, 180, 0], [1, 300, 120], [2, 240, 60]].forEach(([k, d0, d1]) => { L.push({ k, a: at(1, d0), b: at(1, d1), t: 0, n: 0.3, w: 1 }); arm(k, d0, r => (1 - r) / 2); arm(k, d1, r => 0.5 + r / 2); });
    // the fourth: round the rim, and all six ends open into leaves (need: not on the ends of a line that was never cut)
    for (let i = 0; i < 6; i++) { const d = 60 + i * 60, a = at(0.7, d), b = at(0.7, d + 60), m = at(0.5, d + 30); L.push({ k: 3, a, b: m, t: 0.05 + 0.045 * i, n: 0.08, w: 1 }, { k: 3, a: m, b, t: 0.09 + 0.045 * i, n: 0.08, w: 1 }); for (const s of [-1, 1]) { const e = at(0.93, d), f = at(0.15, d + s * 34); L.push({ k: 3, need: [2, 1, 0][i % 3], a: e, b: [e[0] + f[0], e[1] + f[1]], t: 0.12 + 0.045 * i, n: 0.08, w: 0 }); } L.push({ k: 3, a: m, b: at(0.82, d + 30), t: 0.16 + 0.045 * i, n: 0.1, w: 0 }); }
    for (const l of L) l.d = Math.hypot((l.a[0] + l.b[0]) / 2 + 0.84, (l.a[1] + l.b[1]) / 2 + 0.56) / 2; return L;
  })();
  const LANDS = [-0.84, -0.56];          // where she comes down
  // where the black mirror reaches: ragged, and quick
  const spread = (S, T) => { const k = E.out(A.k(T, 0.2, 1.0)); return k * 560; };
  const mirror = () => Duo.still('soMirror', 760, 176, put => { const C = Duo.ramp(['#010607', '#03100f', '#071e1e', '#0d3230', '#1c524c', '#3c8a7c']); for (let y = 0; y < 176; y++) for (let x = 0; x < 760; x++) { const n = Duo.nz(x * 0.012, y * 0.05), m = Duo.nz(x * 0.05 + 40, y * 0.2 + 9), far = 1 - y / 176; let l = 0.5 + 2.1 * far * far + 1.5 * (n - 0.5) + (Math.abs(m - 0.5) < 0.014 ? 1.1 : 0) + (m > 0.74 ? 0.5 : 0); put(x, y, C[clamp(Math.floor(l + (bayer(x, y) - 0.5) * 0.9), 0, 5)]); } });
  const edge = (S, r) => { const L = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, h = 0.82 + 0.3 * hash2(i, S.seed, 701) + (i % 2 ? 0.07 : -0.05); L.push([S.x0 + 6 + Math.cos(a) * r * h, S.y0 + 2 + Math.sin(a) * r * h * 0.34]); } return L; };
  // everybody, upside down in it
  const reflect = (q, S, al, T) => { const w = So.where(S, T); for (const u of S.F.units) { const v = S.V.of(u); if (!v || !v.st || !v.st.c || v.alpha === 0 || u.off) continue; const s = v.st, k = s.sc || 1, her = v === S.v, X = her ? w.x : v.x, Y = her ? w.y : v.y, up = her ? w.up || 0 : v.lift || 0; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= al * (v.alpha == null ? 1 : v.alpha); q.transform(v.flip ? -1 : 1, 0, 0, -0.86, Math.round(X), Math.round(Y + 1 + (her ? 1 : -1) * up * 0.86)); q.drawImage(s.c, 0, 0, s.w, s.h, s.ox, s.oy, s.w * k, s.h * k); q.restore(); } };
  // the black water under it, once it's broken: where, and how open (0 .. 1)
  const hole = (S, T) => (T < S.ht[0] ? 0 : T < S.ht[1] - 0.09 ? E.out(A.k(T, S.ht[0], S.ht[0] + 0.14)) : 1 - A.k(T, S.ht[1] - 0.09, S.ht[1]));
  // the pieces of it: six wedges, each an inner and an outer one. When it goes, their outer ends kick up and their inner ends go under
  const SLABS = (() => { const L = []; for (let i = 0; i < 6; i++) for (const [r0, r1] of [[0.1, 0.55], [0.57, 1.02]]) { const d = i * 60, j = k => hash2(i * 2 + (r0 > 0.3 ? 1 : 0), k, 711); L.push({ i, o: r0 > 0.3, p: [at(r0, d + 2), at(r1 * (0.94 + 0.1 * j(1)), d + 2), at(r1 * (1 + 0.08 * j(2)), d + 30), at(r1 * (0.94 + 0.1 * j(3)), d + 58), at(r0, d + 58)], dl: 0.05 * j(4) + (r0 > 0.3 ? 0.05 : 0), h: 0.7 + 0.6 * j(5) }); } return L.sort((a, b) => a.p[2][1] - b.p[2][1]); })();
  const slab = (q, S, T, s) => {
    const t = T - S.ht[0] - s.dl; if (t < 0 || !S.n) return; const shut = S.ht[1] - 0.09, dn = A.k(T, shut - 0.05 * s.h, shut + 0.07), wob = Math.exp(-3 * t) * Math.sin(16 * t), k = (E.back(A.k(t, 0, 0.16)) + 0.08 * wob) * (1 - dn * dn); if (dn >= 1) return; const near = s.p[2][1] > 0.1, H = (s.o ? (near ? 13 : 58) : near ? 7 : 26) * s.h * (0.5 + 0.5 * S.pow) * k, sink = (s.o ? 5 : 14) * k, r0 = Math.hypot(s.p[0][0], s.p[0][1]), r1 = Math.hypot(s.p[2][0], s.p[2][1]);
    const Q = s.p.map(([u, v]) => { const r = Math.hypot(u, v), f = clamp((r - r0) / (r1 - r0), 0, 1), o = P(S, u * (1 + 0.05 * k), v * (1 + 0.05 * k)); return [o[0], o[1] - H * f + sink * (1 - f)]; }), th = 5 + 3 * k, lit = s.p[2][0] < 0;
    // black glass: a thick pale edge all along what broke, a dark top that something shines in, and the cuts along its sides
    const lo = ([x, y]) => [x, y + th + H * 0.1]; Duo.poly(q, [...Q.slice(1, 4), ...Q.slice(1, 4).reverse().map(lo)], R[2]); Duo.poly(q, [Q[1], Q[2], [Q[2][0], Q[2][1] + th * 0.5], [Q[1][0], Q[1][1] + th * 0.5]], R[3]); Duo.poly(q, [Q[0], Q[1], lo(Q[1]), lo(Q[0])], R[1]); Duo.poly(q, [Q[4], Q[3], lo(Q[3]), lo(Q[4])], R[1]);
    Duo.poly(q, Q, GL[1]); const pt = (f, g) => { const a = [lerp(Q[0][0], Q[4][0], g), lerp(Q[0][1], Q[4][1], g)], b = g < 0.5 ? [lerp(Q[1][0], Q[2][0], g * 2), lerp(Q[1][1], Q[2][1], g * 2)] : [lerp(Q[2][0], Q[3][0], g * 2 - 1), lerp(Q[2][1], Q[3][1], g * 2 - 1)]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }, g0 = 0.16 + 0.2 * s.h * 0.6;
    Duo.poly(q, [pt(0, 0.5), pt(1, 0.5), pt(1, 1), pt(0, 1)], GL[lit ? 0 : 2]); Duo.poly(q, [pt(0.3, g0), pt(1, g0), pt(1, g0 + 0.2), pt(0.3, g0 + 0.14)], GL[3]); if (s.o) Duo.poly(q, [pt(0.62, g0 + 0.03), pt(1, g0 + 0.05), pt(1, g0 + 0.12), pt(0.62, g0 + 0.09)], R[2]); for (let i = 0; i < 3; i++) { const u = 0.3 + 0.5 * hash2(s.i, i, 713), a = pt(u, 0.1 + 0.7 * hash2(s.i, i, 714)), b = pt(u + 0.18, 0.2 + 0.6 * hash2(s.i, i, 715)); A.line(q, a[0], a[1], b[0], b[1], R[2]); }
    for (let i = 1; i < 3; i++) A.line(q, Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1], R[5]); A.line(q, Q[0][0], Q[0][1], Q[1][0], Q[1][1], R[4]); A.line(q, Q[4][0], Q[4][1], Q[3][0], Q[3][1], R[3]);
  };
  // the tower it comes up as. half 0: what's behind them. 1: the clear front of it, with them inside
  const TW = [[-0.1, 0, 1, 25, -0.03], [0.42, 0, 0.84, 20, 0.08], [-0.5, 0, 0.72, 19, -0.1], [0.72, 0, 0.55, 16, 0.2], [-0.86, 0, 0.46, 14, -0.24], [-0.3, 1, 0.34, 13, -0.16], [0.2, 1, 0.26, 12, 0.1], [0.62, 1, 0.3, 12, 0.28], [-0.72, 1, 0.22, 10, -0.36], [1.0, 1, 0.2, 9, 0.46], [-1.08, 1, 0.18, 9, -0.52]];
  const tower = (q, S, T, half) => {
    const t = T - S.x; if (!S.x || t < -0.02) return; const G = S.m.fall, H = S.m.tall, W = S.m.half; TW.forEach(([u, f, h, w, a], i) => { if (f !== half) return; const e = t + 0.02 - 0.03 * Math.abs(u) - (f ? 0.03 : 0); if (e <= 0) return; const k = e < 0.05 ? 0.3 * e / 0.05 : 0.3 + 0.7 * E.back(A.k(e, 0.05, 0.17)), go = T - G - 0.04 * (1 - h) - 0.05 * hash2(i, 3, 721); if (go > 0.14) return; const x = S.m.x + u * W, y = S.m.y + (f ? 13 : -7) + Math.abs(u) * 3; A.shard(q, x, y, H * h * k * (go > 0 ? 1 - go * 1.5 : 1), w * (W / 62), -Math.PI / 2 + a, TR, i * 7 + 3); });
    if (half && t > 0.04 && T < G + 0.06) { // the front face: you look through it. A quarter of it is there, and its edges are
      const k = E.back(A.k(t, 0.05, 0.17)), top = S.m.y - H * 0.7 * k, x0 = S.m.x - W * 0.62, x1 = S.m.x + W * 0.56, C = [Duo.hex(R[3], 255), Duo.hex(R[4], 255)], X = [[x0 + 5, S.m.y + 8], [x0, lerp(S.m.y, top, 0.8)], [x0 + W * 0.42, top], [x1 - W * 0.2, top + H * 0.09], [x1, lerp(S.m.y, top, 0.7)], [x1 - 4, S.m.y + 8]]; q.save(); q.globalAlpha *= 0.25; Duo.poly(q, X, TR[2]); Duo.poly(q, [[x0 + W * 0.14, S.m.y], [x0 + W * 0.1, lerp(S.m.y, top, 0.78)], [x0 + W * 0.24, lerp(S.m.y, top, 0.86)], [x0 + W * 0.3, S.m.y]], R[4]); q.restore(); void C;
      for (let i = 0; i < X.length - 1; i++) A.line(q, X[i][0], X[i][1], X[i + 1][0], X[i + 1][1], i < 2 ? R[5] : R[4]); A.line(q, X[2][0], X[2][1], X[2][0] + 4, S.m.y + 8, R[4]); A.line(q, X[3][0], X[3][1], X[3][0] - 3, S.m.y + 8, R[3]);
      const cr = A.k(T, G - 0.34, G - 0.02); if (cr > 0) for (let i = 0; i < 9; i++) { let x = S.m.x + (hash2(i, 5, 731) - 0.5) * W * 0.7, y = S.m.y - H * (0.1 + 0.55 * hash2(i, 6, 731)), a = hash2(i, 7, 731) * TAU; for (let j = 0; j < 7 * cr; j++) { a += (hash2(i, j, 732) - 0.5) * 1.6; const X2 = x + Math.cos(a) * 8, Y2 = y + Math.sin(a) * 10; A.line(q, x, y, X2, Y2, R[5]); x = X2; y = Y2; } }
    }
  };

  So.add('thinIce', {
    empty: 1, fresh: true, keys: [214, 60], tint: '#02100f', after: 0.4,
    start(S) { },
    where0(S) { const L = S.foes, n = L.length || 1, mx = L.reduce((s, u) => s + u.x, 0) / n, my = L.reduce((s, u) => s + u.y, 0) / n, xs = S.J.L.map(l => l.x), sp = Math.max(...xs) - Math.min(...xs); S.m = { x: clamp(mx, 390, 480), y: clamp(my + 1, 258, 296), rx: 214, ry: 62, tall: 236, half: clamp(50 + sp * 0.1, 56, 78), fall: 0 }; },
    act: S => { const L = [[0.2, 'skStand', 0.14], [0.42, 'skPush', 0.18], [0.62, 'skGlide', 0.12]], G = ['skGlide', 'skBack', 'skArab', 'skLean']; K.forEach((t, k) => { L.push([t - 0.02, 'skPush', 0.13], [t + 0.12, G[k], 0.11, 'out'], [t + 0.34, G[k], 0.1]); }); L.push([2.9, 'crouch', 0.12], [3.0, 'skCross', 0.1, 'out'], [3.28, 'skCross', 0.1], [3.36, 'skLand', 0.07, 'in'], [3.52, 'skStand', 0.14], [3.68, 'toeUp', 0.12], [TAP - 0.06, 'toeUp', 0.05], [TAP, 'toeTap', 0.05, 'in'], [4.1, 'toeTap', 0.1], [4.3, 'skStand', 0.16]); if (S.x) L.push([S.x - 0.4, 'skOver', 0.14], [S.m.fall - 0.16, 'skOver', 0.1], [S.m.fall - 0.02, 'skSnap', 0.09, 'out'], [S.m.fall + 0.34, 'skSnap', 0.1]); const e = (S.x ? S.m.fall + 0.46 : S.last + 0.3); L.push([e, 'skPush', 0.12], [e + 0.14, 'skGlide', 0.1], [e + 0.42, 'skGlide', 0.1], [e + 0.58, 'st', 0.14]); return L; },
    path: S => {
      const p = (r, d) => P(S, ...at(r, d)), a = p(1, 180), z = P(S, ...LANDS), L = [[0.4, S.x0, S.y0, 'lin'], [0.62, lerp(S.x0, a[0], 0.45), lerp(S.y0, a[1], 0.7) + 5, 'in2'], [0.93, a[0], a[1], 'out']], go = (t, d0, d1, k) => { const o = p(1.02, d1); L.push([t, ...p(1, d0), 'lin'], [t + 0.31, ...o, 'out2']); }, arc = (t0, t1, d0, d1, r = 1.06) => { const n = 5; for (let i = 1; i <= n; i++) L.push([lerp(t0, t1, i / n), ...p(i === n ? 1 : r, lerp(d0, d1, i / n)), 'lin']); };
      go(K[0], 180, 0); arc(K[0] + 0.31, K[1], 0, -60); go(K[1], 300, 120); arc(K[1] + 0.31, K[2], 120, 240, 1.1); go(K[2], 240, 60); arc(K[2] + 0.31, K[3], 60, 44); arc(K[3], K[3] + 0.44, 44, 214, 1.02); L.push([2.9, z[0] - 8, z[1], 'out'], [3.13, z[0] - 3, z[1], 'rise', 66], [3.35, z[0], z[1], 'fall', 0]); const e = S.x ? S.m.fall + 0.46 : S.last + 0.3; L.push([e, z[0], z[1], 'lin'], [e + 0.5, S.x0, S.y0, 'io']); return L;
    },
    // forward, then backward, then round again, then up: three times round
    spin: S => { const e = S.x ? S.m.fall + 0.46 : S.last + 0.3, L = [[0.3, 0], [K[0] + 0.3, 0], [K[1] - 0.06, 0], [K[1] + 0.3, 0], [K[2] - 0.1, 360, 'io'], [K[2] + 0.32, 360], [K[3], 540, 'io'], [2.86, 540], [2.94, 560], [3.33, 1800, 'out2'], [3.36, 1800]]; if (S.x) L.push([S.x - 0.56, 1800], [S.x - 0.34, 1980, 'io'], [S.m.fall + 0.3, 1980], [e - 0.02, 1980]); else L.push([e - 0.16, 1800], [e, 1980, 'io']); L.push([e + 0.4, 1980], [e + 0.56, 2160, 'io']); return L; },
    cam: S => { const x = S.m.x, y = S.m.y, a = P(S, ...LANDS); return [[0], [0.4, S.x0 + 40, S.y0 - 30, 1.35], [0.95, x - 74, y - 58, 1.06], [2.5, x - 70, y - 54, 1.04], [2.86, a[0] + 60, a[1] - 60, 1.22], [3.4, a[0] + 46, a[1] - 34, 1.6], [TAP, a[0] + 44, a[1] - 30, 1.78], [TAP + 0.05, a[0] + 46, a[1] - 30, 1.78], [S.ht[0], x - 62, y - 50, 1.16, 'in2'], [S.ht[1] - 0.05, x - 50, y - 48, 1.2], [S.ht[1] + 0.05, x - 52, y - 46, 1.26], ...(S.x ? [[S.x - 0.3, x - 60, y - 54, 1.14], [S.x + 0.09, x - 66, y - 92, 1.0, 'out'], [S.m.fall, x - 70, y - 94, 1.03], [S.m.fall + 0.3, x - 74, y - 66, 1.06], [S.m.fall + 0.95]] : [[S.last + 0.35, x - 54, y - 52, 1.14], [S.last + 0.9]])]; },
    dark: S => [[0.1, 0], [0.8, 0.5], [2.5, 0.6], [3.4, 0.8], [TAP, 0.82], [S.ht[0], 0.55], [S.ht[1], 0.6], [(S.x ? S.m.fall : S.last) + 0.2, 0.5], [(S.x ? S.m.fall : S.last) + 0.9, 0]],
    lit: (T, x, S) => { const e = (S.x ? S.m.fall : S.last) + 0.6; return T > 0.4 && T < e ? { shade: 0.34 * A.k(T, 0.4, 1) * (1 - A.k(T, e - 0.4, e)), rimL: 0.4, rimR: 0.4 } : null; },
    foes(S, J) {
      if (!S.m) this.where0(S); if (S.x) S.m.fall = S.x + 0.98; const n = J.n; J.each((i, L) => {
        if (L.own) return; const c = i - (n - 1) / 2, h = Math.min(L.tall || 60, 120), dip = Math.min(h * 0.36, 26) * (S.pow || 0.6), sd = i % 2 ? 1 : -1, X = lerp(L.x, S.m.x + c * 46, 0.35);
        J.carry(i, S.ht[0] + 0.015 * i, T => { const a = T - S.ht[0], b = E.out(A.k(a, 0, 0.13)), hold = A.k(T, S.ht[1] - 0.04, S.ht[1]), end = (S.x || S.last + 0.62) - 0.1, up = S.x ? 0 : E.back(A.k(T, S.last + 0.3, S.last + 0.62)); void end; return { x: lerp(L.x, X, b), y: L.y, up: (-dip * b + 4 * Math.sin(a * 13 + i) * (1 - hold) * b) * (1 - up), roll: sd * 9 * b * (1 - hold * 0.4) * (1 - up) + (1 - hold) * 7 * Math.sin(a * 17 + i * 2) * b, hurt: 1 - up, air: true }; });
        if (S.x) { const up = n === 1 ? 62 : [26, 92, 62][i % 3]; J.carry(i, S.x, T => { const g = T - S.m.fall, f = Math.max(0, g - 0.02 * i), w = L.w < 0.7 ? L.w : 1, k = E.out(A.k(T, S.x, S.x + 0.12)); return { x: lerp(X, lerp(L.x, S.m.x + c * 20, w), k) + (g < 0 && g > -0.3 ? Math.sin(T * 90) : 0), y: L.y, up: k < 1 ? lerp(-dip, up * w, k) : Math.max(0, up * w - 420 * f * f), roll: sd * lerp(5, 24, k), hurt: 1, air: true }; });          // (from under the ice, up into the tower)
         J.home(i, S.m.fall + 0.62, 0.32); } else J.home(i, S.last + 0.64, 0.2);
      });
    },
    ev: S => [[0.2, S => S.snd('soFreezeOver')], ...K.map((t, i) => [t - 0.02, S => S.snd('soSkate', i), 's' + i]), [2.94, S => S.snd('soSpinUp')], [3.36, S => S.snd('soSkateLand')], [TAP, S => { S.snd('soToe'); if (S.n) S.snd('soIceRun'); }], ...(S.x ? [[S.x - 0.5, S => S.snd('soIceDeep')], [S.m.fall - 0.02, S => { S.snd('soSnap'); S.snd('soTowerFall'); S.shake(7, 0.5); S.light(S.m.x, S.m.y - 90, 220, [150, 255, 220], 0.4, 0.4); }]] : [])],
    key(S, i, k, T) { if (!k) return; Sfx.play('mgFrostKey', 0, i); const w = So.where(S, T); S.light(w.x, w.y - 10, 90, [150, 255, 220], 0.34, 0.3); },
    hit(S, j, g, T) {
      if (S.mem['h' + j]) return; S.mem['h' + j] = 1; const x = S.m.x, y = S.m.y;
      if (j === 0) { if (!S.n) return; S.snd('soIceBreak', S.pow); S.stop(0.07); S.shake(4 + 6 * S.pow, 0.45); S.light(x, y, 220, [150, 255, 220], 0.5, 0.35); }
      else if (j === 1) { if (!S.n) return; S.snd('soFreezeShut', S.pow); S.stop(0.06 + 0.05 * S.pow); S.shake(4 + 5 * S.pow, 0.36); S.light(x, y - 20, 200, [190, 255, 235], 0.5, 0.35); }
      else if (j === 'x') { S.snd('soTower'); S.stop(0.13); S.shake(12, 0.6); S.light(x, y - 90, 280, [120, 230, 200], 0.34, 0.4); }
    },
    tick(S, T) { const e = S.x ? S.x : S.last + 0.6; if (S.n && T > S.ht[0] && T < e) for (const L of S.J.L) if (!L.own) { const v = S.V.of(L.u); if (v) v.clipY = Math.round(L.y + 1); } },
    floor(q, T, S) {
      const end = S.x ? S.m.fall + 0.5 : S.last + 0.5, out = A.k(T, end, end + 0.5), r = spread(S, T); if (r < 4 || out >= 1) return;
      // the mirror, as far as it's got; when it's over it melts from its edge
      const Q = edge(S, r * (1 - 0.9 * out * out)); q.save(); q.beginPath(); Q.forEach(([x, y], i) => (i ? q.lineTo(x, Math.max(FLOOR_TOP + 2, y)) : q.moveTo(x, Math.max(FLOOR_TOP + 2, y)))); q.closePath(); q.clip(); q.globalAlpha = 1; q.drawImage(mirror(), -60, FLOOR_TOP); reflect(q, S, 0.34 * (1 - out), T); q.restore();
      if (r < 520 || out > 0) Q.forEach(([x, y], i) => { const n = Q[(i + 1) % Q.length]; if (y > FLOOR_TOP + 3 && n[1] > FLOOR_TOP + 3) { A.line(q, x, y, n[0], n[1], R[4]); A.line(q, x, y + 1, n[0], n[1] + 1, R[2]); if (i % 3 === 0) A.line(q, x, y, x + (x - S.x0) * 0.06, y + (y - S.y0) * 0.06, R[5]); } });
      // the water where it's broken
      const o = hole(S, T); if (o > 0 && S.n) { const W = S.m.rx * 0.84 * (0.5 + 0.5 * S.pow) * o, H = S.m.ry * 0.84 * (0.5 + 0.5 * S.pow) * o, C = Duo.ramp(['#000304', '#02100f', '#06302e', '#16706a', '#94ecca']); Duo.raster(q, S.m.x - W, S.m.y - H, W * 2, H * 2, (X, Y) => { const u = (X - S.m.x) / W, v = (Y - S.m.y) / H, d = Math.hypot(u, v) + 0.12 * (Duo.nz(X * 0.07, Y * 0.2) - 0.5); if (d > 1) return 0; const w = Math.sin(d * 24 - T * 11 + 3 * Duo.nz(X * 0.05, Y * 0.1)); return C[d > 0.95 ? 3 : w > 0.9 ? 3 : w > 0.6 ? 2 : v < -0.5 ? 0 : 1]; }); }
      // the cuts
      const gone = S.last + 0.05, whole = T < S.ht[0] ? 1 : 0, run = T > TAP ? (T - TAP) / (S.ht[0] - TAP - 0.02) * 1.12 : -1;
      if (T < S.ht[0] + 0.02 || T > gone) for (const l of LINES) { const d = S.on(l.k, T); if (d < l.t || (l.need != null && !S.k(l.need))) continue; const g = E.out(A.k(d, l.t, l.t + l.n)), a = P(S, ...l.a), b = P(S, lerp(l.a[0], l.b[0], g), lerp(l.a[1], l.b[1], g)), hot = run > l.d, fresh = d < l.t + l.n + 0.12, late = T > gone ? A.k(T, gone, gone + 0.12) * (1 - out) : 1; if (late <= 0.2) continue;
        if (l.w || hot) A.line(q, a[0], a[1] + 1, b[0], b[1] + 1, hot ? R[3] : R[1]); if (hot && whole) { A.line(q, a[0], a[1] - 1, b[0], b[1] - 1, R[4]); if (l.w) A.line(q, a[0], a[1] + 2, b[0], b[1] + 2, R[2]); } A.line(q, a[0], a[1], b[0], b[1], hot && whole ? R[5] : fresh ? R[5] : T > gone ? R[2] : l.w ? R[4] : R[3]); }
    },
    mid: S => [
      ...SLABS.map(s => { const y = P(S, ...s.p[2])[1]; return { y: () => (s.p[2][1] < 0.1 ? Math.min(y, S.m.y + LANDS[1] * S.m.ry - 4) : Math.max(y, S.m.y + 16)), draw: (q, T, S) => slab(q, S, T, s) }; }),
      { y: () => S.m.y - 14, draw: (q, T, S) => tower(q, S, T, 0) }, { y: () => Math.max(S.m.y, ...S.J.L.map(l => l.y)) + 4, draw: (q, T, S) => tower(q, S, T, 1) },
      // shut over them: ice up to their middles
      ...S.J.L.flatMap((L, i) => [0, 1].map(f => ({ y: () => L.y + (f ? 3 : -3), draw(q, T, S) { const d = T - S.ht[1] - 0.02 * i, x = S.J.at(i, Math.min(T, S.x ? S.x - 0.01 : T)).x; if (d < 0 || !S.n || (S.x && T > S.x)) return; const w = clamp((L.wd || 46) * 1.3, 46, 104), h = Math.min(L.tall || 60, 110) * (0.34 + 0.34 * S.pow); A.stand(q, x, L.y, d, R, S.seed + i * 3, { n: 5 + Math.round(4 * S.pow), h: f ? h * 0.8 : h * 1.25, w, front: f, life: S.x ? 9 : 0.5, rise: 0.09 }); } }))),
    ],
    front(q, T, S) {
      const w = So.where(S, T), m = S.m;
      // shavings off her skate, and what she leaves in the air
      K.forEach((t, k) => { const d = T - t; if (d < 0 || d > 0.8 || !S.k(k)) return; for (let i = 0; i < 22; i++) { const h = j => hash2(i, k * 7 + 3, 741 + j), s = h(1) * 0.32, g = d - s; if (g < 0 || g > 0.42) continue; const o = So.where(S, t + s), n = So.where(S, t + s + 0.02), dx = n.x - o.x, dl = Math.hypot(dx, n.y - o.y) || 1, X = o.x - dx / dl * 26 * g * 2 * h(2) + (h(3) - 0.5) * 10, Y = o.y - (50 + 60 * h(4)) * g + 260 * g * g; A.dot(q, X, Math.min(Y, o.y + 2), R[g < 0.12 ? 5 : g < 0.26 ? 4 : 3], h(5) > 0.6 && g < 0.2 ? 2 : 1); } });
      if (T > 2.94 && T < 3.4) for (let i = 0; i < 3; i++) { const a0 = T * 22 + i * 2.1, L = []; for (let j = 0; j < 7; j++) { const a = a0 - j * 0.3; L.push([w.x + Math.cos(a) * (15 + i * 2), w.y - w.up - 12 - i * 9 + Math.sin(a) * 4, 1.4 * (1 - j / 7)]); } A.band(q, L, R, { d: 2, m: 3, l: 4, edge: false }); }
      if (T > 3.35 && T < 3.8) A.rime(q, w.x, w.y + 1, 22, A.k(T, 3.35, 3.5), R, S.seed);
      { const d = T - TAP; if (d >= 0 && d < 0.14) A.glint(q, w.x + 9 * S.dir, w.y, 9 * (1 - d / 0.14), R); }
      const d = T - S.ht[0]; if (d >= 0 && d < 1.2 && S.n) { A.chips(q, m.x, m.y - 4, d, R, S.seed, { n: Math.round(20 + 34 * S.pow), sp: 330, wide: 2.6, life: 1, size: 4.4, g: 560, floor: m.y + 26 }); for (let i = 0; i < 7; i++) { const h = j => hash2(i, j, 751), g = d - 0.03 * h(1); if (g < 0 || g > 0.7) continue; const X = m.x + (h(2) - 0.5) * m.rx * 1.2 * S.pow, Y = m.y + (h(3) - 0.5) * m.ry - (150 + 90 * h(4)) * g + 420 * g * g; if (Y < m.y + 20) A.drop(q, X + (X - m.x) * g * 0.5, Y, 2.6 * (1 - g), Math.atan2(420 * g * 2 - 200, X - m.x) + 0, R); } }
      const e = T - S.ht[1]; if (e >= 0 && e < 1.4 && S.n) { A.chips(q, m.x, m.y - 14, e, R, S.seed + 3, { n: Math.round(14 + 20 * S.pow), sp: 260, wide: 3, life: 0.8, size: 3.4, g: 420, floor: m.y + 24 }); A.mist(q, m.x, m.y + 14, e, ['#0a2a2c', '#1c5c58', '#4a9c8c'], S.seed, { w: 150, n: 9, r: 9, life: 1.2 }); }
      if (S.x) { const g = T - S.x; if (g >= 0 && g < 1) { A.chips(q, m.x, m.y - 10, g, R, S.seed + 5, { n: 46, sp: 420, wide: 2.8, life: 1, size: 5, g: 520, floor: m.y + 30 }); A.mist(q, m.x, m.y + 16, g, ['#0a2a2c', '#1c5c58', '#4a9c8c'], S.seed + 2, { w: 190, n: 11, r: 11, life: 1.2 }); } const z = T - m.fall; if (z >= 0 && z < 1.4) { for (let k = 0; k < 5; k++) A.chips(q, m.x + (hash2(k, 1, 761) - 0.5) * m.half, m.y - m.tall * (0.12 + 0.16 * k), z, R, S.seed + 11 + k, { n: 22, sp: 190, life: 1.1, size: 6, g: 620, floor: m.y + 22 }); for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 771), y = m.y - m.tall * h(1) + 60 * z * (0.5 + h(2)), a = z * (3 + 4 * h(3)) + i; if (z > 0.3 && z < 0.8 + 0.6 * h(4) && Math.sin(a * 5) > 0.3 && y < m.y) A.dot(q, m.x + (h(5) - 0.5) * 210 + 12 * Math.sin(a), y, R[h(6) > 0.5 ? 5 : 4]); } } }
    },
  });
})();
