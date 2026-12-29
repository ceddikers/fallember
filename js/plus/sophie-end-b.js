'use strict';
// SOPHIE AT THE END OF THE ROAD, 2: CLOUD NINE (level 38) (2026-12-28, docs/plan/100-every-move-again-sophie.md). She blows a cloud no bigger than a cushion and hops
// on. With each key she lands on it, and it's bigger, darker and higher, till it's the whole sky. She sits on the edge of it and has a look down. Then one last bounce,
// and one bolt as wide as a house comes out of the bottom. All clean: the cloud comes down after it, her on top; and it's a cushion again, and takes her home.
(() => {
  const A = SoArt, E = A.E, K = [0.95, 1.35, 1.75, 2.15, 2.55], HIT = 4.02, H = { nob: 1, legs: 1 };
  So.learn('cloudNine', 38, {
    name: 'Cloud Nine', cost: 5, delay: 1.5, power: 0.75, el: 'storm', echo: 'storm', uses: 'water', seq: 'SEDRF', qte: { groups: [[0, 1, 2, 3, 4]], style: 'burst' },
    hint: 'Hit an enemy once for enormous damage.',
    blows: [...K.map((t, i) => So.keyAt(t, 'sedrf'[i])), { at: HIT, input: 'auto', wt: 16, mag: 9.6, body: true, twist: { water: { inflict: { id: 'stun', n: 1 } } }, keys: [[0, 'release', 0.06, 'in']] }],
    end: 2.0,
  }, 'Stuns the target for 1 turn if no key is missed');
  So.fin('cloudNine', 1.12, { mag: 5.2, wt: 17, el: 'storm' }, { end: 2.4 });

  Object.assign(So.P, {
    clPuff: { ...H, rEx: 2, rEy: -20, rHx: 9, rHy: -26, lEx: 9, lEy: -20, lHx: 13, lHy: -26, lean: 7, tip: 3, fRx: -8, fRy: -4, fRa: 95, fLx: 4, palm: 1, flr: 0.3, eye: 1 },
    clLand: { ...H, rEx: -9, rEy: -18, rHx: -16, rHy: -21, lEx: 10, lEy: -18, lHx: 17, lHy: -22, drop: 8, lean: 1, tip: 6, fRx: -6, fRa: 10, fLx: 7, flr: 0.75 },
    clStar: { ...H, rEx: -9, rEy: -23, rHx: -17, rHy: -30, lEx: 10, lEy: -23, lHx: 18, lHy: -31, lean: -1, tip: -9, fRx: -11, fRy: 3, fRa: 45, fLx: 11, fLy: 4, fLa: 40, flr: 0.6, drop: -2, eye: 1 },
    clTuck: { ...H, rEx: -7, rEy: -17, rHx: -3, rHy: -12, lEx: 8, lEy: -17, lHx: 7, lHy: -12, lean: 3, tip: 5, fRx: -2, fRy: 11, fRa: 60, fLx: 5, fLy: 12, fLa: 55, flr: 0.5, eye: 1 },
    clBum: { ...H, rEx: -9, rEy: -18, rHx: -16, rHy: -24, lEx: 9, lEy: -18, lHx: 16, lHy: -25, drop: 9, lean: -5, tip: -4, fRx: 11, fRy: 6, fRa: -10, fLx: 15, fLy: 8, fLa: -20, flr: 0.55, eye: 1 },
    clSit: { ...H, rEx: -8, rEy: -15, rHx: -10, rHy: -8, lEx: 8, lEy: -15, lHx: 10, lHy: -8, lean: 0, tip: 1, fRx: 7, fRy: 3, fRa: 15, fLx: 12, fLy: 4, fLa: 10 },
    clKick: { ...H, rEx: -8, rEy: -15, rHx: -10, rHy: -8, lEx: 8, lEy: -15, lHx: 10, lHy: -8, lean: 5, tip: 13, fRx: 10, fRy: 5, fRa: -5, fLx: 10, fLy: 1, fLa: 30 },
    clWave: { ...H, rEx: -8, rEy: -15, rHx: -9, rHy: -8, lEx: 11, lEy: -21, lHx: 16, lHy: -30, lean: 6, tip: 13, fRx: 7, fRy: 2, fRa: 25, fLx: 12, fLy: 5, fLa: 0, palm: 1, eye: 1 },
    clWave2: { ...H, rEx: -8, rEy: -15, rHx: -9, rHy: -8, lEx: 11, lEy: -21, lHx: 20, lHy: -28, lean: 6, tip: 13, fRx: 10, fRy: 4, fRa: 5, fLx: 10, fLy: 2, fLa: 20, palm: 1, eye: 1 },
    clHigh: { ...H, rEx: -6, rEy: -24, rHx: -4, rHy: -34, lEx: 7, lEy: -24, lHx: 6, lHy: -35, lean: 0, tip: -10, fRx: -3, fRy: -2, fRa: 80, fLx: 2, fLy: 1, fLa: 80, flr: 0.35, drop: -2 },
    clDrop: { ...H, rEx: -7, rEy: -22, rHx: -9, rHy: -32, lEx: 8, lEy: -22, lHx: 11, lHy: -32, lean: 2, tip: 9, fRx: -3, fRy: 9, fRa: 20, fLx: 5, fLy: 10, fLa: 15, flr: 0.9 },
    clLook: { ...H, rEx: -8, rEy: -14, rHx: -6, rHy: -9, lEx: 9, lEy: -20, lHx: 11, lHy: -27, lean: 10, tip: 15, drop: 3, fRx: -7, fRy: -2, fRa: 60, fLx: 5, flr: 0.3 },
    clWhee: { ...H, rEx: -9, rEy: -23, rHx: -15, rHy: -32, lEx: 10, lEy: -23, lHx: 16, lHy: -32, lean: -3, tip: -6, drop: 7, fRx: 6, fRy: 5, fRa: 0, fLx: 12, fLy: 7, fLa: -10, flr: 1, eye: 1 },
  });
  // white, then not so white, then the colour of ink: one step for each key that built
  const RS = [['#6e68b0', '#aaa6de', '#d6d2f8', '#eeecff', '#ffffff'], ['#544c94', '#8a82c6', '#b6b0e8', '#d8d4f8', '#f2f0ff'], ['#3c3472', '#625aa2', '#8c84ca', '#b4aee4', '#d8d4f8'], ['#28204e', '#40367a', '#6258a4', '#8a80c8', '#b2aae4'], ['#171233', '#292150', '#463c7c', '#7168ae', '#aaa2d8'], ['#0c0920', '#191337', '#2c2456', '#544a8a', '#9088c4']];
  const LITV = ['#241c58', '#3c3084', '#5c4cae', '#8272d4', '#aa9cee'], LITM = ['#5c4cb4', '#7c6cd2', '#a090ea', '#c4b0ec', '#ecd4b0'], LITG = ['#aa9cee', '#cdb4dc', '#f4d890', '#ffeab0'], BR = ['#1c1450', '#5a3cc0', '#a07cec', '#ffd968', '#ffeeb4'], BANK = ['#080617', '#0e0a26', '#161036', '#201848', '#2e2460'];
  const SIZE = [[14, 8], [24, 13], [42, 19], [72, 27], [122, 33], [350, 36]];
  const built = (S, T) => { let n = 0; for (let i = 0; i < 5; i++) if (S.on(i, T) >= 0) n++; return n; }, gy = S => S.tgt.y, homeX = S => S.x0;
  // where the top of it is, for each landing
  const TOP = (S, i) => lerp(S.y0 - 24, 76, [0, 0.2, 0.44, 0.7, 1][clamp(i, 0, 4)]), CX = (S, i) => lerp(S.x0 + 30, S.m.hx, [0, 0.14, 0.4, 0.72, 1][clamp(i, 0, 4)]);
  // the cloud: x, top, half as wide as it is, how deep, how dark (0 .. 5), at T
  const cloud = (S, T) => {
    const c = S.m.c || (S.m.c = {}), key = Math.round(T * 240); if (c.k === key && c.v === S.ver) return c.o; let i = -1; while (i < 4 && T >= K[i + 1]) i++; const n = built(S, T), last = S.last; let x, top, w, h, sq = 0, dk = n;
    if (T < K[0]) { const a = E.back(A.k(T, 0.36, 0.6)); x = lerp(S.x0 + 16, CX(S, 0), E.out(A.k(T, 0.36, 0.66))); top = lerp(S.y0 - 26, TOP(S, 0), A.k(T, 0.36, 0.7)) + Math.sin(T * 6) * 1.2; [w, h] = SIZE[0]; w *= a; h *= a; }
    else {
      const t = T - K[i], up = i < 4 ? smooth(A.k(t, 0.08, K[i + 1] - K[i])) : 1; x = lerp(CX(S, i), CX(S, i + 1), i < 4 ? up : 1); top = lerp(TOP(S, i), TOP(S, i + 1), i < 4 ? up : 1); const n0 = n - (S.on(i, T) >= 0 ? 1 : 0), g = E.back(A.k(t, 0, 0.24)); w = lerp(SIZE[n0][0], SIZE[n][0], g); h = lerp(SIZE[n0][1], SIZE[n][1], g); sq = Math.exp(-7 * t) * Math.cos(t * 24); top += (4 + h * 0.13) * sq;
    }
    if (T > 3.46) { const p = A.k(T, 3.5, 3.58) * (1 - A.k(T, 3.58, 3.7)); top += p * 5; if (T > HIT - 0.04) { const t = T - HIT + 0.04; sq = Math.exp(-5 * t) * Math.cos(t * 20); top += (S.pow > 0.3 ? 13 : 4) * sq; } }
    const small = SIZE[0]; const back = t0 => { const s = smooth(A.k(T, t0, t0 + 0.34)); w = lerp(w, small[0] * 1.15, s); h = lerp(h, small[1], s); dk = lerp(dk, 0, A.k(T, t0 + 0.05, t0 + 0.4)); };
    if (S.x) {
      const X = S.x, a = smooth(A.k(T, X - 0.62, X - 0.16)), f = E.in(A.k(T, X - 0.15, X)), W = S.m.w, HH = S.m.h, gt = gy(S) - HH * 1.5 + 6; if (T > X - 0.62) { x = lerp(x, S.tgt.x, a); w = lerp(w, W * 0.9, a); h = lerp(h, HH * 1.05, a); top = lerp(lerp(top, 40, a), gt, f); }
      if (T >= X) { const t = T - X, s = Math.exp(-5.5 * t) * Math.cos(t * 17); w *= 1 + 0.42 * s; h *= 1 - 0.36 * s; top = gy(S) + 6 - h * 1.5; const o = X + 0.98; back(o); const s2 = smooth(A.k(T, o, o + 0.34)); top = lerp(top, S.y0 - 26, s2); x = lerp(x, S.tgt.x - S.m.w * 0.9 - 10, s2); if (T > o + 0.3) x = lerp(x, homeX(S) + 4, smooth(A.k(T, o + 0.3, o + 0.92))); }
    } else if (T > last + 0.62) { const o = last + 0.62; back(o); top = lerp(top, S.y0 - 26, smooth(A.k(T, o, o + 0.62))); x = lerp(x, homeX(S) + 4, smooth(A.k(T, o + 0.12, o + 0.92))); }
    S.m.c = { k: key, v: S.ver, o: { x, top, w, h, sq, dk, n } }; return S.m.c.o;
  };
  const gone = S => (S.x ? S.x + 2.0 : S.last + 1.62);          // when it's done, and she hops off
  // its lumps. part 0: the back and the top of it. 1: the belly
  const lumps = (S, o, part, T) => {
    const wide = o.w > 200, n = (wide ? 19 : o.w > 90 ? 12 : o.w > 40 ? 8 : 5) - (part ? (wide ? 5 : 1) : 0), L = [];
    for (let i = 0; i < n; i++) {
      const j = k => hash2(i + part * 31, n, 781 + k), u = clamp((i + 0.5) / n * 2 - 1 + (j(0) - 0.5) * 1.2 / n, -1, 1), d = Math.sqrt(1 - u * u * 0.94), br = 1 + 0.05 * Math.sin(T * 2.2 + i * 1.9 + part), x = o.x + u * o.w * 0.9;
      if (!part) { const r = o.h * (0.3 + 0.38 * d) * (0.72 + 0.5 * j(1)) * br, y = o.top + (1 - d) * o.h * 0.75 + r + j(2) * o.h * 0.1; L.push([x, y, r, j(3) * 6]); if (o.w > 40) L.push([x + (j(4) - 0.5) * r * 1.8, y - r * (0.35 + 0.2 * j(5)), r * (0.42 + 0.2 * j(6)), 5 + j(3) * 6], [x + (j(7) - 0.5) * r * 2.2, y + r * 0.7, r * 0.8, 2]); }
      else { const r = o.h * (0.26 + 0.42 * d) * (0.7 + 0.55 * j(1)) * br, b = o.bulge ? o.bulge * Math.exp(-(((x - o.bx) / 44) ** 2)) : 0; L.push([x, o.top + o.h * (0.95 + 0.4 * d) + (j(2) - 0.5) * o.h * 0.3 + b, r + b * 0.32, 4 + j(3) * 8]); }
    } return L; };
  const ramp = (d, up = 0) => { const a = clamp(d - up, 0, 5), i = Math.min(4, Math.floor(a)), f = a - i; return f < 0.01 ? RS[i] : RS[i].map((c, k) => SoArt.mixHex(c, RS[i + 1][k], Math.round(f * 4) / 4)); };
  if (!A.mixHex) A.mixHex = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), m = s => Math.round(lerp((p >> s) & 255, (q >> s) & 255, k)); return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1); };
  const flick = (S, T, o) => { if (T > HIT - 0.42 && T < HIT) return 1; if (S.x && T > S.x && T < S.x + 0.9) return hash2(Math.floor(T * 13), S.seed, 791) > 0.3 ? 1 : 0; if (o.n < 2 || T > gone(S) - 0.8) return 0; let k = 0; for (let i = 1; i < 5; i++) { const d = S.on(i, T); if (d >= 0 && d < 0.26) k = 1; } return k || (hash2(Math.floor(T * 11), S.seed, 792) > 0.72 ? 0.6 : 0); };
  const paint = (q, S, T, o) => {
    if (o.w < 2) return; const lit = T >= HIT && T < HIT + 0.3 ? 1.6 : 0, R = ramp(o.dk, lit), f = flick(S, T, o), seed = S.seed; Duo.billow(q, lumps(S, o, 0, T), R, { light: [-0.35, -0.85, 0.4], rough: 0.12, seed, t: T * 0.3, lift: 0.06 });
    const B = lumps(S, o, 1, T), dkR = ramp(Math.min(5, o.dk + 1), lit); Duo.billow(q, B, dkR.map((c, i) => (i && o.dk > 1.5 ? dkR[i - 1] : c)), { light: [-0.3, -0.85, 0.4], rough: 0.12, seed: seed + 5, t: T * 0.3 });
    if (!f) return;
    // it flashes inside: a ragged patch of the same lumps in the colours of the light, hotter in the middle. Before the bolt it gathers over the enemy
    const fr = Math.floor(T * 13), near = T > HIT - 0.42 && T < HIT + 0.05, k = A.k(T, HIT - 0.42, HIT), cy = o.top + o.h * (near ? 1.35 : 1.05) + (near ? (o.bulge || 0) * 0.7 : 0), h = j => hash2(fr, S.seed + j, 793), SP = near ? [[clamp(S.tgt.x, o.x - o.w * 0.78, o.x + o.w * 0.78), cy, 24 + 46 * k, o.h * (0.7 + 0.3 * k)]] : [[o.x + (h(0) - 0.5) * o.w * 1.3, cy + (h(1) - 0.5) * o.h * 0.4, o.w * (o.w > 200 ? 0.14 : 0.3) * (0.7 + 0.6 * h(2)) + 5, o.h * (0.5 + 0.25 * h(3))]]; if (!near && o.w > 200) SP.push([o.x + (h(4) - 0.5) * 420, cy, 34 + 26 * h(5), o.h * 0.6]);
    for (const [cx, y0, rx, ry] of SP) [[1, o.n > 2 ? LITV : [R[1], R[2], R[2], R[3], R[4]]], [0.52, o.n > 2 ? (near ? LITG : LITM) : null]].forEach(([m, C], z) => {
      if (!C) return; const G = B.filter(b => Math.abs(b[0] - cx) < rx * m * 1.4 + b[2]); if (!G.length) return; q.save(); q.beginPath();
      for (let y = Math.round(y0 - ry * m); y <= y0 + ry * m; y++) { const v = (y - y0) / (ry * m), w = Math.sqrt(Math.max(0, 1 - v * v)) * rx * m, a = w * (0.55 + 0.9 * Duo.nz(y * 0.1 + 7 * z, fr * 3.1)), b = w * (0.55 + 0.9 * Duo.nz(y * 0.1 + 40 + 7 * z, fr * 3.1)); if (a + b > 1) q.rect(Math.round(cx - a), y, Math.round(a + b), 1); }
      q.clip(); Duo.billow(q, G, C, { light: near ? [0.1, 0.9, 0.5] : [-0.2, -0.7, 0.6], rough: 0.12, seed: seed + 5, t: T * 0.3 }); q.restore();
    });
  };
  const draw = (q, T, S) => {
    if (T < 0.36 || T > gone(S) + 0.02) return; const o = Object.assign({}, cloud(S, T)); if (T > 3.42 && T < HIT + 0.4) { o.bulge = (T < HIT ? 30 * smooth(A.k(T, 3.42, HIT - 0.05)) : 30 * (1 - A.k(T, HIT + 0.1, HIT + 0.4))) * S.pow; o.bx = clamp(S.tgt.x, o.x - o.w * 0.78, o.x + o.w * 0.78); }
    if (o.w > 150) Duo.cel(q, 'soCloud', T, 15, o.x - o.w - 60, o.top - 14, o.w * 2 + 120, o.h * 2.4 + 60, null, { paint: (g, t) => paint(g, S, T, o) }); else paint(q, S, T, o);
  };
  // one bolt: ragged down both sides, with every shape of it a new one
  const trunk = (q, x, y0, y1, w, sd, k, xt = x) => {          // (xt: where it leaves the cloud, which can be too small to be over them)
    const N = 10, C = [], h = (i, j) => hash2(i, sd, 801 + j); for (let i = 0; i <= N; i++) { const u = i / N; C.push([lerp(xt, x, u) + (i && i < N ? (h(i, 0) - 0.5) * w * 0.44 : 0), lerp(y0, y1, u + (i && i < N ? (h(i, 1) - 0.5) * 0.07 : 0)), 0.78 + 0.34 * h(i, 2) + 0.5 * (1 - u) ** 6 + 0.42 * u ** 9]); }
    [[1.0, 6, BR[0]], [0.92, 1, BR[1]], [0.74, 0, BR[2]], [0.6, 0, '#e8a838'], [0.5, 0, BR[3]], [0.26, 0, BR[4]]].forEach(([m, a, c], l) => { const L = [], R = []; C.forEach((p, i) => { const v = w / 2 * m * p[2] * k; L.push([p[0] - v * (0.8 + 0.5 * h(i, 3 + (l >> 1))) - a, p[1]]); R.push([p[0] + v * (0.8 + 0.5 * h(i, 7 + (l >> 1))) + a, p[1]]); }); Duo.poly(q, [...L, ...R.reverse()], c); });
    return C;
  };
  const LEN = 0.44;

  So.add('cloudNine', {
    fresh: true, keys: [142, 60], tint: '#0a0720', after: 0.5,
    foes(S, J) {
      if (!S.m) { const u = S.tgt, L = J.L.find(l => l.u === u) || {}; S.m = { hx: clamp(u.x - 62, 300, 400), w: clamp((L.wd || 50) * 0.8 + 66, 92, 170), h: clamp((L.tall || 60) * 0.56 + 22, 48, 92) }; }
      J.each((i, L) => { if (L.own || L.u !== S.tgt) return; const s = S.last, w = S.pow; J.carry(i, s, T => { const a = T - s; return { x: L.x + (a < LEN ? Math.sin(a * 95) * 2 : 0), y: L.y, up: a < LEN ? 5 * w : 0, roll: a < LEN ? -5 : 12 * A.k(a, LEN, LEN + 0.12), hurt: 1, air: a < LEN }; }); if (S.x) { J.carry(i, S.x, T => { const b = T - S.x; return { x: L.x + 4 * Math.sin(b * 60) * Math.exp(-3 * b), y: L.y, up: -4 * Math.exp(-6 * b), roll: 16, hurt: 1 }; }); J.home(i, S.x + 1.34, 0.4); } else J.home(i, s + 1.0, 0.34); });
    },
    // she's on it: her place comes from its place
    path: S => {
      const L = [], e = gone(S), P = T => {
        const o = cloud(S, T), y = lerp(S.y0, S.tgt.y + 2, smooth(A.k(T, 1.2, 2.6)) * (1 - smooth(A.k(T, S.x ? S.x + 1.2 : S.last + 0.9, e)))), on = (dx = 0, dn = 0) => [o.x + dx, y, y - o.top - dn], arc = (a, b, t0, t1, h) => { const u = A.k(T, t0, t1); return [lerp(a[0], b[0], u), y, lerp(a[2], b[2], u) + 4 * h * u * (1 - u)]; }, was = (t, dx = 0, dn = 0) => { const c = cloud(S, t); return [c.x + dx, y, y - c.top - dn]; };
        if (T < 0.66) return [S.x0, S.y0, 0]; if (T < K[0]) return arc([S.x0, S.y0, 0], was(K[0]), 0.66, K[0], 20);
        for (let i = 0; i < 4; i++) if (T < K[i + 1]) return T < K[i] + 0.11 ? on() : arc(was(K[i] + 0.11), was(K[i + 1]), K[i] + 0.11, K[i + 1], 15 + i * 5);
        if (T < 2.76) return on(); if (T < 2.92) return arc(was(2.76), was(2.92, 10, 9), 2.76, 2.92, 7); if (T < 3.44) return on(10, 9); if (T < 3.52) return arc(was(3.44, 10, 9), was(3.52, 0), 3.44, 3.52, 4); if (T < 3.58) return on(); if (T < HIT - 0.04) return arc(was(3.58), was(HIT - 0.04), 3.58, HIT - 0.04, 40);
        const tl = S.x ? S.x - 0.6 : S.last + 0.66; if (T < tl) return on(0, 1); if (S.x) { const X = S.x; if (T < X - 0.16) return arc(was(tl, 0, 1), was(X - 0.16), tl, X - 0.16, 16); if (T < X + 0.1) return on(0, T > X ? 3 : 0); if (T < X + 0.58) return arc(was(X + 0.1, 0, 3), was(X + 0.58, 0, 6), X + 0.1, X + 0.58, 34); if (T < e) return on(0, 6); } else if (T < e) return on(0, lerp(1, 6, A.k(T, tl, tl + 0.2)));
        const a = [S.x0 + 4, S.y0, 20], u = A.k(T, e, e + 0.2); return [lerp(a[0], S.x0, u), S.y0, lerp(a[2], 0, u) + 36 * u * (1 - u)];
      }; for (let T = 0; T <= e + 0.26; T += 1 / 60) { const p = P(T); L.push([T, p[0], p[1], 'lin', p[2]]); } return L;
    },
    act: S => {
      const L = [[0.14, 'blowB', 0.14], [0.32, 'clPuff', 0.1, 'out'], [0.52, 'clPuff', 0.1], [0.64, 'crouch', 0.1], [0.74, 'clStar', 0.08, 'out'], [K[0] - 0.05, 'clTuck', 0.09], [K[0], 'clLand', 0.05, 'in']], UP = ['clStar', 'clTuck', 'clStar', 'clHigh'], DN = ['clLand', 'clBum', 'clLand', 'clBum'];
      for (let i = 0; i < 4; i++) L.push([K[i] + 0.1, DN[i], 0.04], [K[i] + 0.2, UP[i], 0.09, 'out'], [K[i + 1] - 0.05, i % 2 ? 'clDrop' : 'clTuck', 0.09], [K[i + 1], i === 3 ? 'clLand' : DN[i + 1], 0.05, 'in']);
      L.push([2.74, 'clLand', 0.1], [2.82, 'clStar', 0.07], [2.93, 'clSit', 0.09], [3.04, 'clKick', 0.1], [3.15, 'clWave', 0.09], [3.24, 'clWave2', 0.07], [3.33, 'clWave', 0.07], [3.4, 'clWave2', 0.06], [3.5, 'st', 0.08], [3.58, 'crouch', 0.07], [3.68, 'clHigh', 0.08, 'out'], [3.86, 'clHigh', 0.1], [3.95, 'clDrop', 0.08], [HIT - 0.03, 'clLand', 0.04, 'in'], [HIT + 0.3, 'clLand', 0.1], [HIT + 0.46, 'clLook', 0.14]);
      const e = gone(S); if (S.x) { const X = S.x; L.push([X - 0.64, 'clLook', 0.1], [X - 0.6, 'crouch', 0.06], [X - 0.46, 'clHigh', 0.09, 'out'], [X - 0.2, 'clTuck', 0.12], [X - 0.1, 'clWhee', 0.06], [X, 'clBum', 0.05, 'in'], [X + 0.12, 'clBum', 0.06], [X + 0.24, 'clStar', 0.09, 'out'], [X + 0.56, 'clWhee', 0.14], [X + 0.66, 'clSit', 0.09], [X + 1.0, 'clSit', 0.1], [X + 1.2, 'clKick', 0.16], [X + 1.42, 'clSit', 0.16], [X + 1.64, 'clKick', 0.16], [X + 1.86, 'clSit', 0.16]); } else { const s = S.last; L.push([s + 0.7, 'clLook', 0.1], [s + 0.9, 'clSit', 0.14], [s + 1.14, 'clKick', 0.16], [s + 1.4, 'clSit', 0.16]); }
      L.push([e + 0.06, 'clStar', 0.07, 'out'], [e + 0.21, 'crouch', 0.07, 'in'], [e + 0.38, 'st', 0.14]); return L;
    },
    spin: S => [[K[2] + 0.12, 0], [K[3] - 0.05, 360, 'out2'], [3.6, 360], [3.94, 1080, 'out2'], ...(S.x ? [[S.x + 0.12, 1080], [S.x + 0.52, 1440, 'out2']] : [])],
    cam: S => { const t = S.tgt, hx = S.m.hx, y0 = S.y0, w = 0.5 + 0.5 * S.pow, L = [[0], [0.4, S.x0 + 46, y0 - 40, 1.42], [K[0], S.x0 + 60, y0 - 52, 1.36], [K[1], S.x0 + 84, y0 - 72, 1.28], [K[2], S.x0 + 110, y0 - 92, 1.2], [K[3], 316, 176, 1.1], [2.72, 322, 178, 1.0], [3.0, hx + 26, 90, 1.7], [3.42, hx + 30, 92, 1.78], [3.62, hx + 40, 116, 1.36], [HIT - 0.08, 340, 172, 1.02], [HIT, 340, 176, 1.0, 'in'], [HIT + LEN, lerp(340, t.x - 40, 0.4), 182, 1.08]]; if (S.x) { const X = S.x; L.push([X - 0.5, t.x - 40, 172, 1.08], [X - 0.16, t.x - 40, 168, 1.06], [X, t.x - 44, 214, 1.22, 'in'], [X + 0.8, t.x - 54, 218, 1.3], [X + 1.5, lerp(S.x0, t.x, 0.4), 214, 1.16], [X + 2.1]); } else L.push([S.last + 0.62, t.x - 50, 190, 1.1], [S.last + 1.3, lerp(S.x0, t.x, 0.4), 206, 1.1], [S.last + 1.8]); void w; return L; },
    dark: S => { const L = [[0.3, 0]]; let d = 0; K.forEach((t, i) => { L.push([t, d]); d += S.k(i) ? [0.04, 0.1, 0.16, 0.22, 0.26][i] : 0; L.push([t + 0.2, d]); }); L.push([HIT - 0.3, d], [HIT - 0.03, d * 1.06], [HIT + 0.02, d * 0.42], [HIT + 0.16, d * 0.62], [HIT + LEN, d * 0.95]); if (S.x) L.push([S.x - 0.02, d * 0.8], [S.x + 0.4, d * 0.62], [S.x + 1.0, d * 0.5], [S.x + 1.5, 0]); else L.push([S.last + 0.7, d * 0.8], [S.last + 1.2, 0]); return L; },
    lit: (T, x, S) => { const d = So.darkAt(S, T); if (d < 0.05) return null; const b = T >= HIT && T < HIT + LEN; return { shade: b ? 0.1 : 0.62 * d, rimL: b ? 1 : 0.25, rimR: b ? 1 : 0.25 }; },
    ev: S => [[0.16, () => Sfx.span('mgStormCharge', 0, 1.7)], [0.32, S => S.snd('soCloudPuff')], [0.66, S => S.snd('hop')], ...K.map((t, i) => [t - 0.005, S => S.snd('soBoing', i), 'b' + i]), [2.94, S => S.snd('soCloudSit')], [3.6, S => S.snd('soBoing', 5)], [HIT - 0.42, S => S.n && Sfx.span('soSkyHold', 0, 0.42)], ...(S.x ? [[S.x - 0.6, S => S.snd('soBoing', 4)], [S.x - 0.36, S => S.snd('soCloudFall')], [S.x + 0.98, S => S.snd('soCloudShrink')]] : [[S.last + 0.64, S => S.snd('soCloudShrink')]]), [gone(S), S => S.snd('soCloudPop')]],
    key(S, i, k, T) { if (!k) return; Sfx.play('mgStormKey', 0, i); const n = built(S, T); S.snd('soRumble', n); const o = cloud(S, T); S.light(o.x, o.top + o.h, 60 + 30 * n, 'storm', 0.3, 0.24); if (n > 2) S.shake(n - 1, 0.25); },
    hit(S, j, g, T) {
      if (S.mem['h' + j]) return; S.mem['h' + j] = 1; const u = S.tgt, p = S.pow;
      if (j === 0) { if (!S.n) { S.snd('zap'); return; } S.snd('soSkyBolt', p); S.stop(0.07 + 0.09 * p); S.shake(6 + 10 * p, 0.7); S.light(u.x, u.y - 30, 280, [190, 150, 255], 0.42 * p, 0.45); S.light(u.x, 110, 300, 'storm', 0.3 * p, 0.5); }
      else { S.snd('soCloudFlop'); S.stop(0.1); S.shake(13, 0.6); S.light(u.x, u.y - 40, 240, 'storm', 0.5, 0.5); }
    },
    back(q, T, S) {
      const e = (S.x ? S.x + 0.5 : S.last + 0.7), a = (S.on(3, T) >= 0 ? 0.5 * A.k(S.on(3, T), 0, 0.3) : 0) + (S.on(4, T) >= 0 ? 0.5 * A.k(S.on(4, T), 0, 0.3) : 0), al = Math.ceil(a * (1 - A.k(T, e, e + 0.7)) * 4) / 4; if (al <= 0) return; q.globalAlpha *= al;
      Duo.cel(q, 'soBank', T, 7, -40, -40, AW + 80, 230, null, { paint: (g, t) => { const L = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const h = k => hash2(i, r, 861 + k); L.push([-30 + (i + 0.5 + (h(0) - 0.5) * 0.8) * 78 + t * (5 + 4 * r), -14 + r * 44 + 22 * h(1), (30 + 22 * h(2)) * (1 - r * 0.14), -r * 14]); } const lit = T >= HIT && T < HIT + 0.34; Duo.billow(g, L, lit ? BANK.map((c, i) => A.mixHex(c, '#5a48a8', 0.1 + i * 0.1)) : BANK, { light: [0.1, -0.5, 0.7], rough: 0.14, seed: S.seed, t: t * 0.2 }); } });
    },
    floor(q, T, S) {
      const o = T > 0.36 && T < gone(S) ? cloud(S, T) : null; if (o && o.w > 6 && o.w < 170) { const y = lerp(S.y0, gy(S), smooth(A.k(T, 1.2, 2.6)) * (S.x && T > S.x + 1.2 ? 1 - A.k(T, S.x + 1.2, S.x + 1.9) : 1)), r = o.w * 0.86, a = Math.round(120 * (1 - A.k(o.w, 110, 170))), C = Duo.hex('#0a0720', a); Duo.raster(q, o.x - r, y - r * 0.24, r * 2, r * 0.48, (X, Y) => (((X - o.x) / r) ** 2 + ((Y - y) / (r * 0.24)) ** 2 < 0.72 + 0.4 * (bayer(X, Y) - 0.5) ? C : 0)); }
      const d = T - HIT; if (d < 0 || !S.n) return; const e = (S.x ? S.x + 1.7 : S.last + 1.4), out = A.k(T, e - 0.4, e); if (out >= 1) return; const x = S.tgt.x, y = gy(S) + 1, w = 34 + 60 * S.pow;
      // what it burned into the floor, and what's still running about in it
      Duo.pool(q, x, y, w * 1.25, ['#120a2c', '#120a2c', '#0a0618'], 1.5 * (1 - out)); const gl = 1 - A.k(d, 0.2, 1.1); if (gl > 0) Duo.pool(q, x, y, w * (0.5 + 0.5 * gl), ['#5a3cc0', '#c08a3c', '#ffe27c', '#fff6cc'], 1.1 * gl);
      const N = Math.round(3 + 6 * S.pow); for (let i = 0; i < N; i++) { const h = j => hash2(i, S.seed, 811 + j), a = i / N * TAU + h(0) * 0.5, len = (60 + 90 * h(1)) * (0.4 + 0.6 * S.pow), g = E.out(A.k(d, 0.01 * i, 0.14 + 0.01 * i)), gn = A.k(d, 0.3 + 0.3 * h(2), 0.75 + 0.3 * h(2)); if (gn >= 1) continue; const ex = x + Math.cos(a) * len * g, ey = y + Math.sin(a) * len * 0.3 * g; if (ey < FLOOR_TOP + 4) continue; Duo.bolt(q, Duo.jag(x + Math.cos(a) * 14, y + Math.sin(a) * 4, ex, ey, S.seed + i * 5 + Math.floor(d * 12), 0.2), { w: 3.6, R: BR, forks: 0.5, seed: S.seed + i, gone: gn }); }
    },
    mid: S => [
      { y: (T, S) => So.where(S, T).y - 1.5, draw },
      { y: (T, S) => gy(S) - 1, draw(q, T, S) { const d = T - HIT; if (d < 0 || d > LEN + 0.2) return; const o = cloud(S, T), y0 = o.top + o.h * (S.n > 3 ? 1.2 : 1), w = S.n ? 26 + 92 * S.pow : 4, m = Math.max(o.w * 0.3, o.w * 0.78 - w * 0.4), k = d < 0.04 ? 0.7 : d < LEN ? 1 - 0.1 * Math.floor(d * 14) / 6 : (1 - A.k(d, LEN, LEN + 0.2)) ** 1.4; trunk(q, d > LEN ? lerp(S.tgt.x, S.tgt.x, 1) : S.tgt.x, y0, gy(S) + 2, w, S.seed + Math.floor(d * 14), Math.max(0.05, k), clamp(S.tgt.x, o.x - m, o.x + m)); } },
    ],
    front(q, T, S) {
      const w = So.where(S, T), o = T > 0.36 && T < gone(S) ? cloud(S, T) : null, u = S.tgt;
      // breath
      if (T > 0.28 && T < 0.62) { const h = [S.x0 + 14, S.y0 - 26]; for (let i = 0; i < 7; i++) { const g = T - 0.28 - i * 0.03; if (g < 0 || g > 0.2) continue; A.dot(q, h[0] + g * 90 + i, h[1] + (hash2(i, 1, 821) - 0.5) * 12 * (g * 5), '#eeecff', g < 0.1 ? 2 : 1); } }
      // her feet sink into it
      if (o && o.w > 5 && T > K[0] - 0.02 && !(T > 2.8 && T < 3.46) && w.up < w.y - o.top + 3 && !(S.x && T > S.x + 0.6) && !(!S.x && T > S.last + 0.9)) { const R = ramp(o.dk), r = clamp(o.h * 0.3, 3.5, 9), L = []; for (let i = -1; i <= 1; i++) L.push([w.x + i * r * 1.3, o.top + r * 0.85 + Math.abs(i) * 1.2, r * (1 - 0.12 * Math.abs(i)), i ? 0 : 2]); Duo.billow(q, L, R, { light: [-0.35, -0.85, 0.4], rough: 0.18, seed: S.seed + 9, line: 1 }); }
      // each landing: puffs thrown out of it, and lightning over it once it's a storm
      K.forEach((t, i) => { const d = T - t; if (d < 0 || d > 0.5) return; const c = cloud(S, t), n = built(S, t + 0.001), R = ramp(n); for (let j = 0; j < 8; j++) { const s = j % 2 ? 1 : -1, h = k => hash2(j, i, 831 + k), g = E.out(d / 0.5), r = (2 + 1.1 * n) * (0.6 + 0.6 * h(0)) * (1 - d / 0.5); if (r < 1) continue; const X = c.x + s * (Math.min(c.w, 60) * 0.7 + (16 + 26 * h(1)) * g), Y = c.top + 3 - (8 + 14 * h(2)) * g + 26 * d * d; q.fillStyle = R[3]; for (let k = -Math.round(r); k <= r; k++) { const m = Math.sqrt(Math.max(0, r * r - k * k)); if (k > r * 0.2) q.fillStyle = R[2]; q.fillRect(Math.round(X - m), Math.round(Y + k), Math.round(m * 2) + 1, 1); } } if (S.k(i) && n > 1 && d < 0.3 && o) Duo.crackle(q, T, o.x, o.top + o.h * 0.9, Math.min(o.w, 240) * 0.92, o.h * 0.9, 1 + n, { w: 1.6 + n * 0.35, R: BR, seed: S.seed + i }); });
      // the bolt: them black in the middle of it, and arms of it in front
      const d = T - HIT; if (d >= 0 && d < LEN && S.n) { if (S.pow > 0.3) A.flash(q, S, u, '#150c34', 1); const f = Math.floor(d * 14), o2 = cloud(S, T), y0 = o2.top + o2.h * 1.5; for (let i = 0; i < Math.round(2 + 4 * S.pow); i++) { const h = k => hash2(i, f + S.seed, 841 + k), s = i % 2 ? 1 : -1, y = lerp(y0, gy(S), 0.1 + 0.62 * h(0)), x = u.x + s * (12 + 34 * S.pow), l = (40 + 70 * h(1)) * (0.4 + 0.6 * S.pow); Duo.bolt(q, Duo.jag(x, y, x + s * l, y + l * (0.35 + 0.5 * h(2)), f * 7 + i, 0.2), { w: 4.4, R: BR, forks: 0.6, seed: f + i * 3 }); } }
      if (d >= 0 && d < 1.1 && S.n) { A.chips(q, u.x, gy(S) - 2, d, ['#0c0820', '#1e1642', '#3a2e6c', '#6458a4', '#ffe27c'], S.seed, { n: Math.round(16 + 26 * S.pow), sp: 340, wide: 2.6, life: 0.9, size: 3.6, g: 800, floor: gy(S) + 10 }); A.mist(q, u.x, gy(S) + 4, d - 0.05, ['#120c2c', '#2a2258', '#4a4086'], S.seed, { w: 70 + 90 * S.pow, n: 10, r: 9, life: 1.1 }); }
      if (d > LEN - 0.04 && d < LEN + 0.7 && S.n) Duo.crackle(q, T, u.x, u.y - (u.h || 34), 26, 30, 3, { w: 2, R: BR, seed: 5 });
      if (S.x) { const e = T - S.x; if (e >= 0 && e < 1) { const c = cloud(S, T), R = ramp(5); if (e < 0.85) Duo.crackle(q, T, c.x, c.top + c.h * 0.9, c.w * 0.96, c.h * 0.8, 5, { w: 3, R: BR, seed: S.seed + 40 }); A.mist(q, S.tgt.x, gy(S) + 6, e, [R[1], R[2], R[3]], S.seed + 4, { w: 210, n: 13, r: 13, life: 0.95 }); A.chips(q, S.tgt.x, gy(S) - 2, e, R, S.seed + 8, { n: 18, sp: 260, wide: 3, life: 0.7, size: 3, g: 700, floor: gy(S) + 12 }); } }
      { const e = T - gone(S); if (e >= 0 && e < 0.3) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 6 + 40 * E.out(e / 0.3) * (0.6 + 0.5 * hash2(i, 2, 851)); A.dot(q, S.x0 + 4 + Math.cos(a) * r, S.y0 - 18 + Math.sin(a) * r * 0.6, RS[0][e < 0.14 ? 4 : 2], e < 0.16 ? 3 : 1); } }
    },
  });
})();
