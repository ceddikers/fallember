'use strict';
// SOPHIE'S SPELLS, ONE BY ONE: the ones she starts with (2026-12-28, docs/plan/100-every-move-again-sophie.md). How a spell is put together: js/plus/sophie-kit.js.
// What it's drawn with: js/plus/sophie-art.js. The rules (keys, damage, Focus) are where they were: js/moves.js.

// Every spell done all Clean has one more of its own (js/engine.js finHas). at: seconds after its last hit; m: what it is
So.fin = function (id, gap, def, o = {}) { if (this.OLD || typeof HERO_FIN === 'undefined') return; HERO_FIN[id] = Object.assign({ who: 'mage', gap, end: 0.8, def: Object.assign({ input: 'auto', wt: 8, keys: [[0, 'release', 0.05, 'in']], fin: id }, def) }, o); const m = MOVES[id]; if (m && !/every key clean/i.test(m.note || '')) m.note = (m.note ? m.note + ' ' : '') + (o.note || 'Hit every key Clean for one more hit.'); };

// ---------------------------------------------------------------- how she stands, for all of them
Object.assign(So.P, {
  st: {},
  book: { bo: 1, bx: 3, by: -17, rHx: 1, rHy: -16, lHx: 5, lHy: -18, tip: 4, lean: 1, glow: 0.6, legs: 1, fRx: -4, fLx: 3 },
  // down a little, one hand low over the pages, ready to draw something out of them
  dip: { bo: 1, bx: 3, by: -15, rHx: 1, rHy: -14, lEx: 9, lEy: -12, lHx: 7, lHy: -12, tip: 8, lean: 2, drop: 3, glow: 0.7, legs: 1, fRx: -7, fLx: 5 },
  // up on her toes, the far arm drawn right up
  up: { bo: 1, bx: 0, by: -18, rHx: -2, rHy: -17, lEx: 7, lEy: -25, lHx: 6, lHy: -34, tip: -8, lean: -1, drop: -2, glow: 0.9, palm: 1, legs: 1, fRx: -3, fRa: 50, fLx: 3, fLa: 60, flr: 0.2 },
  // the same the other way, a foot kicked up behind
  upB: { nob: 1, rEx: -7, rEy: -25, rHx: -4, rHy: -34, lEx: 9, lEy: -19, lHx: 13, lHy: -21, tip: -6, lean: -1, drop: -2, glow: 0.9, palm: 1, legs: 1, fRx: -1, fRa: 65, fLx: -7, fLy: -8, fLa: 115, flr: 0.3 },
  crouch: { nob: 1, rEx: -8, rEy: -12, rHx: -11, rHy: -7, lEx: 7, lEy: -11, lHx: 1, lHy: -7, drop: 7, lean: 4, tip: 8, legs: 1, fRx: -6, fLx: 5, fRa: 25, flr: 0.15 },
  spin: { nob: 1, rEx: -7, rEy: -26, rHx: -4, rHy: -33, lEx: 8, lEy: -27, lHx: 5, lHy: -35, fRx: -1, fRy: 0, fRa: 80, fLx: 2, fLy: -6, fLa: 70, drop: -2, flr: 0.7, legs: 1 },
  tuck: { nob: 1, fRx: -2, fRy: -8, fRa: 80, fLx: 3, fLy: -7, fLa: 70, rHx: 3, rHy: -9, lHx: 6, lHy: -10, drop: 2, legs: 1 },
  // in the air with something long held back over her shoulder: aim
  cock: { nob: 1, rEx: -9, rEy: -23, rHx: -14, rHy: -25, lEx: 10, lEy: -21, lHx: 16, lHy: -23, lean: -5, tip: -4, look: 1, fRx: -10, fRy: -6, fRa: 75, fLx: 8, fLy: -8, fLa: 10, legs: 1, flr: 0.45 },
  // and it's gone: everything after it
  hurl: { nob: 1, rEx: 7, rEy: -22, rHx: 15, rHy: -21, lEx: 2, lEy: -14, lHx: -6, lHy: -13, lean: 8, tip: 6, look: 1, fRx: -13, fRy: -9, fRa: 110, fLx: 3, fLy: -2, fLa: 50, legs: 1, flr: 0.5 },
  land: { nob: 1, rEx: -8, rEy: -15, rHx: -13, rHy: -13, lEx: 9, lEy: -14, lHx: 13, lHy: -11, drop: 7, lean: 3, tip: 7, fRx: -8, fRa: 30, fLx: 7, legs: 1, flr: 0.4 },
  // one arm out at them, the snap of her fingers
  aim: { nob: 1, rEx: -7, rEy: -14, rHx: -8, rHy: -9, lEx: 9, lEy: -20, lHx: 16, lHy: -23, tip: -5, lean: -2, legs: 1, fRx: -6, fLx: 5 },
  snap: { nob: 1, rEx: -8, rEy: -15, rHx: -11, rHy: -11, lEx: 9, lEy: -21, lHx: 17, lHy: -20, tip: 7, lean: 3, legs: 1, fRx: -7, fRa: 30, fLx: 6, flr: 0.2, eye: 1 },
  sweet: { rHx: -3, rHy: -15, lHx: 8, lHy: -9, lEx: 7, lEy: -13, tip: 9, lean: 1, legs: 1, fRx: -3, fRa: 40, fLx: 3, flr: 0.15, eye: 1 },
  bow: { fRx: -4, fLx: 4, flr: 0.3, rHx: -9, rHy: -9, lHx: 10, lHy: -10, drop: 2, tip: 12, eye: 1, legs: 1, nob: 1 },
});

// ================================================================ FROST LANCE
// The first key freezes the shaft in the air over her, the second its head, rough as river ice. On the third she springs, and it cracks out of its rough skin
// clear, with faces to it and a light inside. She spins up, catches it, and throws it through a ring of frost that sends it on. All Clean: the ice in them bursts
// on out the way it was going.
(() => {
  const A = SoArt, R = A.ICE, UP = 60, CUT = Duo.ramp(['#071430', '#0d2854', '#1a4f88', '#2f7cb4', '#5caad4', '#9cd4ec', '#e4f8ff']);
  // the lance: gripped at (x, y), pointing along a. rough 1 .. 0: how much of its skin is left. shaft, head 0 .. 1. from, to: which part of it, along its length
  const lance = (q, x, y, a, o) => {
    const c = Math.cos(a), s = Math.sin(a), sq = o.sq == null ? 1 : o.sq, P = (u, v) => [x + c * u - s * v * sq, y + s * u + c * v * sq], sh = o.shaft, hd = o.head, rough = o.rough, lit = s * 0.5 - c * -0.85 > 0 ? -1 : 1, ro = o.ro || 0;
    if (rough > 0.5) {          // lumps of it frozen on to each other, cloudy, no two alike
      const n = Math.round(9 * sh); for (let i = 0; i < n; i++) { const u = 17 - i * 6.4, h = hash2(i, 5, 301), p = P(u, (h - 0.5) * 3); A.shard(q, p[0], p[1], 9 + 5 * h, 2.4 + 1.6 * h, a + (hash2(i, 5, 302) - 0.5) * 0.9, R, i + 40); }
      const m = Math.round(8 * hd); for (let i = 0; i < m; i++) { const h = hash2(i, 6, 303), p = P(12 + i * 4.2, (hash2(i, 6, 304) - 0.5) * 7 * (1 - i / 11)); A.shard(q, p[0], p[1], 15 + 8 * h - i * 0.4, 4.2 - i * 0.2, a + (i % 2 ? 0.42 : -0.42) * (1 - i / 9) * (0.6 + h), R, i + 60); } return;
    }
    const L = 26 + 48 * hd, w = 5.5 + 7 * hd, b = -22 - 24 * sh, r = Math.sin(ro) * 0.3, S0 = 13, S1 = S0 + L, sw = ((ro * 9) % 120 + 120) % 120 - 50;
    // collar: blades swept back off the head's foot, like the leaves under a flower; and a point at the other end
    for (const [v, l, k] of [[-1, 25, 0.46], [1, 25, 0.46], [-1, 16, 0.95], [1, 16, 0.95]]) { const p = P(17, v * 2); A.shard(q, p[0], p[1], l * (0.4 + 0.6 * hd), 3.6, a + Math.PI - v * k * sq, R, 80 + l + v); } { const p = P(b + 2, 0); A.shard(q, p[0], p[1], 16, 3.4, a + Math.PI, R, 71); }
    // cut pixel by pixel: two strands of ice wound into a shaft, then the head, its faces, the flaws in it and the light that runs along it
    const e0 = P(b, 0), e1 = P(S1 + 3, 0), x0 = Math.min(e0[0], e1[0]) - w - 3, y0 = Math.min(e0[1], e1[1]) - w - 3; Duo.raster(q, x0, y0, Math.abs(e1[0] - e0[0]) + w * 2 + 6, Math.abs(e1[1] - e0[1]) + w * 2 + 6, (X, Y) => {
      const dx = X + 0.5 - x, dy = Y + 0.5 - y, u = dx * c + dy * s, v = (dy * c - dx * s) / sq; if (u < b || u > S1) return 0; let t;
      if (u < S0) { const h = 3.1 - 0.9 * Math.max(0, (b + 12 - u) / 12); if (Math.abs(v) > h) return 0; const z = Math.sin(u * 0.62 + v * 0.55 - ro * 2); t = Math.abs(v) > h - 0.9 ? (v * lit > 0 ? 3.6 : 0.3) : Math.abs(z) < 0.26 ? 0.6 : z > 0 ? 4.1 + v * lit * 0.4 : 2.3 + v * lit * 0.4; if (u > S0 - 4) t = u > S0 - 1.6 ? 0.4 : 5; }
      else { const k = (u - S0) / L, W = k < 0.27 ? w * (0.3 + 0.7 * Math.sin(k / 0.27 * Math.PI / 2)) : w * (1 - (k - 0.27) / 0.73) ** 0.86; if (Math.abs(v) > W + 0.4) return 0; const f = v * lit / (W + 0.01), g = f - r * (1 - k), n = Duo.nz(u * 0.16 + 40, v * 0.42 + u * 0.1), n2 = Duo.nz(u * 0.5 + 9, v * 0.9); t = Math.abs(v) > W - 0.9 ? (f > 0 ? 6.4 : 0.2) : Math.abs(g) < 0.09 + 0.05 * (1 - k) ? 5.6 : g > 0 ? (f > 0.66 ? 4.9 : 3.5) : f < -0.62 ? 2.3 : 1.2; t += (n - 0.5) * 1.9 + (n2 > 0.74 ? 1.1 : 0) - (k < 0.1 ? 1.2 : 0); const q2 = u - sw + v * 0.7; if (q2 > 0 && q2 < 7) t += q2 < 2.5 ? 1.7 : 0.8; }
      return CUT[clamp(Math.floor(t + (bayer(X, Y) - 0.5) * 0.5), 0, 6)];
    });
    if (rough > 0) for (let i = 0; i < 6; i++) if (hash2(i, 9, 305) < rough * 2) { const p = P(-26 + i * 15, (hash2(i, 9, 306) - 0.5) * 7); A.shard(q, p[0], p[1], 8, 3, a + (hash2(i, 9, 307) - 0.5) * 2, R, i + 90); }
  };
  // the ring she throws it through, seen from its side: k 0 .. 1 opened, half 0 the far side of it, 1 the near side
  const ring = (q, x, y, a, k, T, half, sc = 1) => {
    if (k <= 0) return; const r = 29 * k * sc, c = Math.cos(a), s = Math.sin(a), P = (b, m) => { const u = Math.cos(b) * m * r * 0.34, v = Math.sin(b) * m * r; return [x + c * u - s * v, y + s * u + c * v]; }, near = b => (Math.cos(b) < 0 ? 1 : 0) === half, w = T * 3.2;
    for (let i = 0; i < 40; i++) { const b = i / 40 * TAU, d = (i + 1) / 40 * TAU; if (!near(b)) continue; const p = P(b, 1), n = P(d, 1), p2 = P(b, 0.88), n2 = P(d, 0.88), g = ((i + Math.floor(w * 6)) % 8) < 6; if (g) { Duo.poly(q, [p, n, n2, p2], R[half ? 3 : 2]); A.line(q, p[0], p[1], n[0], n[1], R[half ? 5 : 3]); } }
    for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + w; if (!near(b)) continue; const o = P(b, 0.24), e = P(b, 0.86), l = P(b, 1.3 + 0.12 * Math.sin(T * 9 + i * 2)); A.line(q, o[0], o[1], e[0], e[1], R[4]); for (const m of [0.46, 0.66]) for (const d of [-1, 1]) { const t0 = P(b, m), t1 = P(b + d * 0.32, m + 0.17); A.line(q, t0[0], t0[1], t1[0], t1[1], R[3]); } const an = Math.atan2(l[1] - e[1], l[0] - e[0]), ln = Math.hypot(l[0] - e[0], l[1] - e[1]); A.shard(q, e[0], e[1], ln + 3, 2.6, an, R, i + 20); }
  };
  // where the lance is and which way it points
  const pose = (S, T) => {
    const m = S.m, w = So.where(S, T), hx = S.x0 + S.dir * 4, hy = S.y0 - 62; if (T < m.t0) { const b = Math.sin(T * 5) * 1.5, u = T < 1.54 ? 0 : A.k(T, 1.54, m.grab), a = m.a0 - S.dir * (0.1 + 0.05 * Math.sin(T * 3.1)); if (!u) return { x: hx, y: hy + b, a }; const h = So.at(S, m.grab, 'hand'), e = smooth(u); return { x: lerp(hx, h[0], e), y: lerp(hy, h[1], e) - 18 * Math.sin(u * Math.PI), a: a + S.dir * (TAU * 1.0 * A.E.out(u)) * 1 + (m.a - a) * e, tw: true }; }
    if (T < m.go) { const h = So.at(S, T, 'hand'); return { x: h[0], y: h[1], a: m.a }; }
    const h = So.at(S, m.go, 'hand'); if (T < m.fire) { const u = A.k(T, m.go, m.fire); return { x: lerp(h[0], m.cx - Math.cos(m.a) * 22, A.E.out(u)), y: lerp(h[1], m.cy - Math.sin(m.a) * 22, A.E.out(u)), a: m.a }; }
    const u = A.k(T, m.fire, m.hit), X = m.cx - Math.cos(m.a) * 22, Y = m.cy - Math.sin(m.a) * 22, q = T - m.hit, sh = q > 0 ? Math.sin(q * 70) * 3 * Math.exp(-q * 12) : 0; const V = S.J.at(m.ti, T), dx = q > 0 ? V.x - m.ex0 : 0, dy = q > 0 ? -(V.up) + (V.y - S.tgt.y) : 0; return { x: lerp(X, m.ex, u * u) + dx, y: lerp(Y, m.ey, u * u) + dy, a: m.a + sh * 0.02, stuck: q > 0, sq: 1 };
  };
  const draw = (q, T, S, side) => {
    const m = S.m; if (T < S.kt[0] - 0.02 || S.n === 0 && T < m.go - 0.3) return; if (T > m.gone) return; const p = pose(S, T), sh = S.k(0) ? A.E.back(A.k(S.on(0, T), 0, 0.22)) : T > 1.6 ? 0.25 : 0, hd = S.k(1) ? A.E.back(A.k(S.on(1, T), 0, 0.22)) : T > 1.6 ? 0.18 : 0, f = S.on(2, T), rough = f > 0.03 ? Math.max(0, 0.5 - f * 5) : 1; if (!sh && !hd) return; const o = { shaft: sh, head: hd, rough, ro: T * 7 };
    if (side != null) { q.save(); q.beginPath(); const V = S.J.at(m.ti, T), X = Math.round(V.x + S.dir * 2); if ((side === 0) === (S.dir > 0)) q.rect(X, -20, AW + 40, AH + 40); else q.rect(X - AW - 40, -20, AW + 40, AH + 40); q.clip(); } lance(q, p.x, p.y, p.a, o); if (side != null) q.restore();
  };
  So.add('frostLance', {
    after: 1.6, tint: '#081430', keys: [214, 60],
    start(S) { const g = 1.8, e = S.fx(), m = S.m = { grab: g, t0: g, go: 2.0, fire: S.last - 0.075, hit: S.last, ti: Math.max(0, S.J.L.findIndex(L => L.u === S.tgt)) }; const h = [S.x0 + S.dir * 6, S.y0 - UP - 24]; m.ex0 = e.x; m.ex = e.x - S.dir * 16; m.ey = e.y - e.h - 2; m.a = Math.atan2(m.ey - h[1], (m.ex - h[0])); m.a0 = S.dir > 0 ? -0.1 : Math.PI + 0.1; m.ex = e.x - Math.cos(m.a) * 30; m.ey = e.y - e.h - Math.sin(m.a) * 30; m.cx = h[0] + Math.cos(m.a) * 58; m.cy = h[1] + Math.sin(m.a) * 58; m.gone = 99; },
    act: S => [[0.2, 'book', 0.2], [0.6, 'dip', 0.24], [0.74, 'up', 0.1, 'back'], [1.02, 'dip', 0.18], [1.14, 'upB', 0.1, 'back'], [1.44, 'crouch', 0.16], [1.6, 'spin', 0.1, 'out'], [1.78, 'spin', 0.1], [1.88, 'cock', 0.1, 'out'], [1.97, { ...So.P.cock, lean: -7, rHx: -16 }, 0.09], [2.02, 'hurl', 0.05, 'in'], [2.3, 'tuck', 0.16], [2.42, 'land', 0.08, 'out'], ...(S.x ? [[S.x - 0.14, 'aim', 0.14], [S.x, 'snap', 0.05, 'in'], [S.x + 0.4, 'snap', 0.1], [S.x + 0.74, 'st', 0.26]] : [[2.62, 'land', 0.1], [2.86, 'st', 0.22]])],
    spin: () => [[1.0, 0], [1.14, 0], [1.5, 0], [1.8, 720, 'out2'], [9, 720]],
    path: S => [[1.5, S.x0, S.y0, 'lin', 0], [1.8, S.x0 + S.dir * 6, S.y0, 'rise', UP], [2.02, S.x0 + S.dir * 6, S.y0, 'lin', UP + 2], [2.38, S.x0 - S.dir * 6, S.y0, 'fall', 0], [2.8, S.x0 - S.dir * 6, S.y0, 'lin', 0], [3.05, S.x0, S.y0, 'io', 0]],
    cam: S => { const e = S.fx(), mx = (S.x0 + e.x) / 2, y = S.y0; return [[0], [0.6, lerp(S.x0, e.x, 0.3), y - 52, 1.22], [1.45, lerp(S.x0, e.x, 0.28), y - 56, 1.28], [1.8, lerp(S.x0, e.x, 0.26), y - 78, 1.42], [1.98, lerp(S.x0, e.x, 0.3), y - 76, 1.46], [S.last, lerp(S.x0, e.x, 0.6), y - 48, 1.3, 'in2'], [S.last + 0.3, lerp(S.x0, e.x, 0.6), y - 46, 1.26], ...(S.x ? [[S.x, lerp(S.x0, e.x, 0.66), y - 48, 1.32], [S.x + 0.5, lerp(S.x0, e.x, 0.66), y - 48, 1.28], [S.x + 0.9]] : [[S.last + 0.8]])]; },
    dark: S => [[0.1, 0], [0.7, 0.3], [1.5, 0.42], [2.0, 0.55], [S.last + 0.06, 0.5], [(S.x || S.last) + 0.5, 0]],
    lit: (T, x, S) => (S.n && T < S.last + 1 ? { shade: 0.1 + 0.25 * So.darkAt(S, T), rimL: 0.4, rimR: 0.4 } : null),
    foes(S, J) { const i = Math.max(0, J.L.findIndex(L => L.u === S.tgt)); J.go(i, S.last, { x: S.tgt.x + S.dir * (10 + 14), t: 0.1, ease: 'out', then: 'rest' }); J.home(i, S.last + 0.7, 0.4); },
    tick(S, T) { if (S.x && !S.m.x) { S.m.x = S.x; S.m.gone = S.x; const J = S.J, i = S.m.ti; J.go(i, S.x, { x: S.tgt.x + S.dir * 46, up: 16, t: 0.16, spin: 0, then: 'fall' }); J.home(i, S.x + 0.75, 0.4); } else if (!S.x && T > S.last + 0.62 && S.m.gone > 50 && S.endT < Infinity) S.m.gone = T; },
    ev: S => [[0.12, S => Sfx.span('mgFrostCharge', 0, 1.4)], [1.56, S => S.n && S.snd('soTwirl')], [1.8, S => S.n && S.snd('soCatch')], [1.86, S => S.n && S.snd('soRing')], [2.0, S => S.n && S.snd('mgLanceThrow', S.pow)], [2.4, S => S.snd('soLand')]],
    key(S, i, k, T) { if (!k) return; Sfx.play('mgFrostKey', 0, i); const x = S.x0 + S.dir * 4, y = S.y0 - 62; S.light(x, y, 90, 'frost', 0.3, 0.35); if (i === 2) { S.light(x, y, 150, 'frost', 0.5, 0.5); S.stop(0.05); } },
    hit(S, j, g, T) {
      if (j === 'x') { S.snd('soIceBurst'); S.stop(0.12); S.shake(7, 0.4); S.light(S.tgt.x + S.dir * 20, S.tgt.y - 40, 220, 'frost', 0.3, 0.45); return; }
      S.snd('mgLanceHit', S.pow); S.m.good = g; S.stop(0.06 + 0.05 * S.pow); S.shake(3 + 4 * S.pow, 0.3, S.dir); S.light(S.tgt.x, S.tgt.y - 30, 170, 'frost', 0.26, 0.4);
    },
    floor(q, T, S) {
      const e = S.fx(), d = T - S.last, k = S.on(0, T); if (k > 0) A.rime(q, S.x0, S.y0 + 1, 34 * S.pow + 10, A.k(k, 0, 0.7), R, S.seed, A.k(T, S.last + 0.2, S.last + 1.1)); if (d > 0) A.rime(q, e.x + S.dir * 14, e.y + 1, (S.x ? 74 : 54) * S.pow, A.k(d, 0, 0.3), R, S.seed + 3, A.k(T, (S.x || S.last) + 0.8, (S.x || S.last) + 1.8));
    },
    mid: S => [
      { y: S => 0, draw() {} },
      { y: (T, S) => S.tgt.y - 2, draw(q, T, S) {
        const d = T - S.last, e = S.fx(), P = S.pow, m = S.m; if (d < 0) return; const V = S.J.at(m.ti, T);
        A.stand(q, e.x + S.dir * 34, e.y - 3, d, R, S.seed, { n: Math.round(3 + 5 * P), h: 26 + 34 * P, w: 26 + 34 * P, lean: S.dir * 0.5, life: S.x ? S.x - S.last + 0.02 : 0.62 }); if (T < m.gone) draw(q, T, S, 0);
        if (S.x && T >= S.x) burst(q, T, S, V, 0);
      } },
      { y: (T, S) => S.tgt.y + 2, draw(q, T, S) { const d = T - S.last; if (d >= 0 && T < S.m.gone) draw(q, T, S, 1); if (S.x && T >= S.x) burst(q, T, S, S.J.at(S.m.ti, T), 1); } },
      { y: (T, S) => S.y0 - 1, draw(q, T, S) { const m = S.m; if (T > 1.84 && T < m.fire + 0.02 && S.n > 0) ring(q, m.cx, m.cy, m.a, A.E.back(A.k(T, 1.84, 1.96)) * (0.6 + 0.4 * S.pow) * (1 - 0.35 * A.k(T, m.go + 0.03, m.fire)), T * (1 + 3 * A.k(T, 1.96, m.fire)), 0); if (T < S.last) draw(q, T, S); } },
    ],
    front(q, T, S) {
      const m = S.m, e = S.fx(), x = S.x0 + S.dir * 4, y = S.y0 - 62;
      // cold drawn in out of the air before each piece, the bits that fall off it as it comes
      for (let i = 0; i < 3; i++) { const t = S.kt[i], d = T - t; if (d > -0.3 && d < 0) for (let j = 0; j < 12; j++) { const a = hash2(j, i, 311) * TAU, u = A.k(d, -0.3 + 0.1 * hash2(j, i, 312), 0), r = (1 - u) * (30 + 26 * hash2(j, i, 313)); if (u > 0 && u < 1) A.dot(q, x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r, R[j % 3 ? 3 : 4], j % 4 ? 1 : 2); } if (S.on(i, T) >= 0) { const b = S.on(i, T); if (i < 2) A.chips(q, x + S.dir * (i ? 34 : -12), y, b, R, i + 5, { n: 9, sp: 70, life: 0.5, size: 2.2 }); else A.chips(q, x + S.dir * 14, y - 6, b, R, 9, { n: 34, sp: 190, life: 0.7, size: 4 }); } }
      if (T > 1.84 && T < m.fire + 0.02 && S.n > 0) ring(q, m.cx, m.cy, m.a, A.E.back(A.k(T, 1.84, 1.96)) * (0.6 + 0.4 * S.pow) * (1 - 0.35 * A.k(T, m.go + 0.03, m.fire)), T * (1 + 3 * A.k(T, 1.96, m.fire)), 1);
      const f = T - m.fire; if (f >= 0 && S.n > 0) { A.chips(q, m.cx, m.cy, f, R, 21, { n: 22, sp: 330, dir: m.a, wide: 0.9, life: 0.4, size: 3.4, g: 80 }); const p = pose(S, Math.min(T, S.last)); A.wake(q, m.cx, m.cy, p.x, p.y, f, R, S.seed, { w: 11 * S.pow, life: 0.42, n: 11 }); }
      const d = T - S.last; if (d < 0) return; const P = S.pow; if (d < 0.07) A.flash(q, S, S.tgt, d < 0.035 ? R[0] : R[1]); A.chips(q, e.x + S.dir * 10, e.y - e.h, d, R, S.seed, { n: 10 + 18 * P, sp: 150 + 130 * P, dir: S.dir > 0 ? -0.35 : Math.PI + 0.35, wide: 1.5, life: 0.75, size: 3.4, floor: e.y + 4 }); A.mist(q, e.x + S.dir * 16, e.y + 2, d - 0.05, R, S.seed, { w: 40 + 30 * P, r: 7, dir: S.dir * 0.4, n: 6 });
      if (T >= m.gone && !S.x) { const p = pose(S, m.gone), g = T - m.gone; for (let i = 0; i < 4; i++) A.chips(q, p.x + Math.cos(m.a) * (i * 24 - 30), p.y + Math.sin(m.a) * (i * 24 - 30), g, R, 31 + i, { n: 9, sp: 60, life: 0.8, size: 3.6, floor: e.y + 3 }); A.chips(q, e.x + S.dir * 34, e.y - 14, g, R, 39, { n: 14, sp: 90, life: 0.8, size: 4, floor: e.y + 3 }); }
      if (S.x && T >= S.x) { const g = T - S.x, V = S.J.at(m.ti, T); if (g < 0.07) A.flash(q, S, S.tgt, g < 0.035 ? R[0] : R[1]); A.chips(q, e.x + S.dir * 30, e.y - e.h - 6, g, R, S.seed + 8, { n: 40, sp: 330, dir: S.dir > 0 ? -0.5 : Math.PI + 0.5, wide: 1.7, life: 1.0, size: 5, floor: e.y + 5 }); A.mist(q, e.x + S.dir * 30, e.y + 3, g - 0.04, R, S.seed + 2, { w: 90, r: 10, dir: S.dir * 0.4, n: 9, life: 1.3 }); A.chips(q, e.x + S.dir * 44, e.y - 30, g - 0.56, R, S.seed + 9, { n: 46, sp: 130, life: 1.0, size: 5, floor: e.y + 6 }); }
    },
  });
  // out of the middle of them: long clear shards, most of them on the way the lance was going
  function burst(q, T, S, V, side) {
    const g = T - S.x, x = S.fx().x + S.dir * 6, y = S.tgt.y - S.fx().h - 2, n = 15, L = []; for (let i = 0; i < n; i++) { const h = j => hash2(i, S.seed, 321 + j), u = (i + 0.5) / n * 2 - 1, a = u * 2.0 + (h(0) - 0.5) * 0.24 - 0.16, f = i % 4 === 1 ? 1 : 0, len = (108 - 68 * Math.abs(u) ** 0.9) * (0.72 + 0.44 * h(1)) * (f ? 0.5 : 1); L.push([a, len, 0.015 + 0.07 * Math.abs(u) + 0.03 * h(2), f, i]); }
    for (const [a, len, d, f, i] of L) { if (f !== side) continue; const e = g - d; if (e <= 0) continue; const end = A.k(g, 0.5 + 0.1 * hash2(i, 3, 330), 0.62 + 0.1 * hash2(i, 3, 330)); if (end >= 1) continue; const k = A.E.back(A.k(e, 0, 0.12)) * (1 - end * 0.4), b = S.dir > 0 ? a : Math.PI - a; A.shard(q, x + Math.cos(b) * 5, y + Math.sin(b) * 5, len * k, (4 + len * 0.075) * (1 - end * 0.4), b, R, S.seed * 11 + i); }
  }
  So.fin('frostLance', 0.62, { mag: 1.3, wt: 10 });
})();

// ================================================================ WISP BOLTS
// Her attack. Three will-o'-wisps live in the book. A key plucks one out and it circles her; she throws the first, sends the second off the back of her hand as she
// turns, and kicks the third. All Clean: they come round behind and back through them as one.
(() => {
  const A = SoArt, R = A.MINT;
  Object.assign(So.P, {
    plA: { bo: 1, bx: 3, by: -17, rHx: 1, rHy: -16, lEx: 9, lEy: -17, lHx: 12, lHy: -24, tip: -3, lean: 1, glow: 0.9, palm: 1, legs: 1, fRx: -4, fRa: 40, fLx: 4, look: 1 },
    plB: { bo: 1, bx: 2, by: -17, rHx: 0, rHy: -16, lEx: 6, lEy: -24, lHx: 3, lHy: -32, tip: -7, lean: -1, drop: -1, glow: 0.9, palm: 1, legs: 1, fRx: -3, fRa: 50, fLx: 3, fLa: 50 },
    plC: { bo: 1, bx: 1, by: -17, rHx: -1, rHy: -16, lEx: 9, lEy: -21, lHx: 15, lHy: -27, tip: -5, lean: 2, drop: -1, glow: 1, palm: 1, legs: 1, fRx: -6, fRy: -5, fRa: 110, fLx: 3, fLa: 40 },
    tossB: { nob: 1, rEx: -8, rEy: -17, rHx: -10, rHy: -12, lEx: 3, lEy: -26, lHx: -5, lHy: -31, lean: -4, tip: -4, legs: 1, fRx: -8, fRa: 0, fLx: 7, fLy: -4, fLa: 0 },
    toss: { nob: 1, rEx: -8, rEy: -14, rHx: -13, rHy: -13, lEx: 9, lEy: -20, lHx: 17, lHy: -18, lean: 5, tip: 6, legs: 1, fRx: -10, fRa: 60, fLx: 7 },
    back: { nob: 1, rEx: 7, rEy: -21, rHx: 15, rHy: -22, lEx: -4, lEy: -17, lHx: -11, lHy: -21, lean: 1, tip: -2, legs: 1, fRx: 4, fRy: -4, fRa: 60, fLx: -3, fLa: 60, flr: 0.5 },
    kickB: { nob: 1, rEx: -8, rEy: -19, rHx: -14, rHy: -18, lEx: 8, lEy: -20, lHx: 14, lHy: -22, lean: 3, tip: 4, legs: 1, fRx: -13, fRy: -6, fRa: 100, fLx: 0, drop: 2 },
    kick: { nob: 1, rEx: -9, rEy: -18, rHx: -15, rHy: -22, lEx: -1, lEy: -19, lHx: -8, lHy: -24, lean: -5, tip: -5, legs: 1, fRx: 15, fRy: -17, fRa: -20, fLx: -2, fLa: 45, drop: -1, flr: 0.4 },
  });
  const back = [0.2, 0.2, 0.2], orb = (S, i, T) => { const w = So.where(S, T), b = T * 4.4 + i * TAU / 3; return [w.x + Math.cos(b) * 29, w.y - w.up - 20 + Math.sin(b) * 9 + 2 * Math.sin(T * 6 + i * 2), Math.sin(b)]; };
  // where one of them is at T: [x, y, depth (behind her under 0)], or null
  const at = (S, i, T) => {
    const t0 = S.kt[i], h = S.ht[i], g = h - back[i], e = S.fx(), D = S.dir, V = S.J.at(0, T), n = [-14, 6, -4][i]; if (T < t0) return null; const o = orb(S, i, T); if (T < t0 + 0.24) { const b = So.at(S, t0, 'handL'), u = A.E.out(A.k(T, t0, t0 + 0.24)); return [lerp(b[0], o[0], u), lerp(b[1], o[1], u) - 10 * Math.sin(u * Math.PI), 1]; }
    if (T < g - 0.07) return o; const from = i === 2 ? [S.x0 + D * 17, S.y0 - 18] : i === 1 ? [S.x0 + D * 14, S.y0 - 23] : [S.x0 + D * 14, S.y0 - 24]; if (T < g) { const u = A.k(T, g - 0.07, g); return [lerp(o[0], from[0], u), lerp(o[1], from[1], u), 1]; }
    const tx = e.x, ty = e.y - e.h + n; if (T < h) { const u = A.k(T, g, h), k = u * (0.6 + 0.4 * u); return [lerp(from[0], tx, k), lerp(from[1], ty, k) - [34, -14, 20][i] * Math.sin(u * Math.PI), 1]; }
    if (!S.clean && !S.x) return T < h + 0.03 ? [tx, ty, 1] : null;
    // through them and round behind, to gather
    const X = S.x || S.last + 0.5, G = [e.x + D * 62, e.y - e.h - 44], u = A.k(T, h, X - 0.2), k = smooth(u); if (T < X - 0.2) return [lerp(tx, G[0], k) + D * 46 * Math.sin(u * Math.PI) * [1, 0.6, 0.3][i], lerp(ty, G[1], k) + [30, -40, 10][i] * Math.sin(u * Math.PI), -1]; return null;
  };
  const big = (S, T) => { const X = S.x, e = S.fx(), D = S.dir, G = [e.x + D * 62, e.y - e.h - 44]; if (!X || T < X - 0.2) return null; const V = S.J.at(0, T), B = [e.x + D * 84, e.y - e.h - 56]; if (T < X - 0.08) { const u = A.E.out(A.k(T, X - 0.2, X - 0.08)); return [lerp(G[0], B[0], u), lerp(G[1], B[1], u), -1, 0.6 + 0.4 * u]; } const h = So.at(S, S.kt[0], 'book'), P = [e.x, e.y - e.h]; if (T < X) { const u = A.k(T, X - 0.08, X); return [lerp(B[0], P[0], u * u), lerp(B[1], P[1], u * u), -1, 1]; } const u = A.k(T, X, X + 0.42), k = 1 - (1 - u) ** 2; return u >= 1 ? null : [lerp(P[0], h[0], k), lerp(P[1], h[1], k) - 30 * Math.sin(k * Math.PI), 1, 1 - 0.75 * u]; };
  // one of them: a round light with two eyes and its flame blown back behind it
  const wisp = (q, S, f, T, r, i) => {
    const P = []; for (let j = 0; j < 13; j++) { const p = f(T - j * 0.017); if (!p) break; P.push(p); } if (!P.length) return; const c = P[0], n = P.length, L = P.map((p, j) => { const u = j / 12, w = r * (1 - u) ** 0.8 * (1 - 0.18 * Math.sin(T * 31 + j * 1.9 + i * 2)); return [p[0] + Math.sin(T * 17 - j * 1.1 + i) * u * 3, p[1] + Math.cos(T * 15 - j * 0.9 + i) * u * 3 - (n < 4 ? j : 0), Math.max(0.4, w)]; });
    if (n > 1) { A.band(q, L.map(p => [p[0], p[1], p[2] + 1.2]), R, { d: 0, m: 0, l: 0, edge: false }); A.band(q, L, R, { d: 1, m: 2, l: 3 }); A.band(q, L.slice(0, Math.ceil(n * 0.6)).map(p => [p[0], p[1], p[2] * 0.5]), R, { d: 3, m: 4, l: 4, edge: false }); }
    const x = Math.round(c[0]), y = Math.round(c[1]); for (const [k, t] of [[r + 1.4, 1], [r + 0.4, 3], [r * 0.78, 4], [r * 0.45, 5]]) { q.fillStyle = R[t]; for (let j = -Math.floor(k); j <= k; j++) { const w = Math.round(Math.sqrt(Math.max(0, k * k - j * j))); q.fillRect(x - w + (t > 3 ? -Math.round(r * 0.1) : 0), y + j, w * 2 + 1, 1); } }
    const s = Math.max(1, Math.round(r / 5)), d = n > 1 && P[1][0] > c[0] ? -1 : 1; q.fillStyle = R[0]; if (Math.sin(T * 5 + i * 3) < 0.96) { q.fillRect(x + d * s - Math.round(s * 1.4), y - s, s, s * 2); q.fillRect(x + d * s + Math.round(s * 1.0), y - s, s, s * 2); }
  };
  const pop = (q, x, y, d, seed, k = 1) => { if (d < 0 || d > 0.5) return; const n = 7; for (let i = 0; i < n; i++) { const h = hash2(i, seed, 341), a = i / n * TAU + h * 0.7, u = A.E.out(A.k(d, 0, 0.3)), r0 = 5 + 24 * k * u * (0.6 + 0.6 * h), l = 13 * k * (1 - A.k(d, 0.05, 0.42)); if (l < 1) continue; A.band(q, [[x + Math.cos(a) * (r0 - l), y + Math.sin(a) * (r0 - l), 0.6], [x + Math.cos(a) * r0, y + Math.sin(a) * r0 - 2, 3 * k * (1 - d * 1.6)], [x + Math.cos(a) * (r0 + l * 0.6), y + Math.sin(a) * (r0 + l * 0.6) - 5, 0.5]], R, { d: 1, m: 2, l: 4 }); } A.chips(q, x, y, d, R, seed, { n: Math.round(9 * k), sp: 110 * k, life: 0.45, size: 1.6, g: -40 }); };
  So.add('wispBolts', {
    after: 0.8, keys: [214, 60],
    act: () => [[0.16, 'book', 0.16], [0.56, 'dip', 0.2], [0.66, 'plA', 0.08, 'back'], [0.92, 'dip', 0.16], [1.02, 'plB', 0.08, 'back'], [1.28, 'dip', 0.16], [1.38, 'plC', 0.08, 'back'], [1.43, 'tossB', 0.05], [1.47, 'toss', 0.035, 'in'], [1.56, 'toss', 0.05], [1.61, 'back', 0.04, 'in'], [1.7, 'kickB', 0.07], [1.79, 'kick', 0.045, 'in'], [1.94, 'kick', 0.1], [2.1, 'sweet', 0.14, 'out'], [2.32, 'sweet', 0.1], [2.6, 'st', 0.22]],
    spin: () => [[1.49, 0], [1.72, 360, 'io'], [9, 360]],
    path: S => [[0.6, S.x0, S.y0, 'lin', 0], [0.74, S.x0, S.y0, 'arc4', 0], [0.98, S.x0, S.y0, 'lin', 0], [1.12, S.x0, S.y0, 'arc6', 0], [1.34, S.x0, S.y0, 'lin', 0], [1.48, S.x0, S.y0, 'arc8', 0], [1.72, S.x0 + S.dir * 8, S.y0, 'arc5', 0], [1.86, S.x0 + S.dir * 9, S.y0, 'arc7', 0], [2.3, S.x0, S.y0, 'arc5', 0]],
    cam: S => { const e = S.fx(), y = S.y0; return [[0], [0.6, lerp(S.x0, e.x, 0.34), y - 46, 1.16], [1.5, lerp(S.x0, e.x, 0.36), y - 44, 1.2], [1.98, lerp(S.x0, e.x, 0.5), y - 42, 1.2], ...(S.x ? [[S.x, lerp(S.x0, e.x, 0.52), y - 44, 1.22], [S.x + 0.55]] : [[2.4]])]; },
    foes(S, J) { J.L = J.L.filter(L => L.u === S.tgt).concat(J.L.filter(L => L.u !== S.tgt)); [0, 1, 2].forEach(i => { if (true) J.go(0, S.ht[i], { x: S.tgt.x + S.dir * (4 + i * 3), t: 0.06, then: 'rest' }); }); J.home(0, S.last + 0.3, 0.3); },
    tick(S) { if (S.x && !S.mem.x) { S.mem.x = 1; S.J.go(0, S.x, { x: S.tgt.x - S.dir * 26, up: 10, t: 0.14, then: 'fall' }); S.J.home(0, S.x + 0.42, 0.3); } },
    ev: S => [[0.1, () => Sfx.span('mgFrostCharge', 0, 1.2)], [1.44, S => S.k(0) && S.snd('mgWispFly', 0)], [1.58, S => S.k(1) && S.snd('mgWispFly', 0)], [1.78, S => S.k(2) && S.snd('mgWispFly', 1)], ...(S.x ? [[S.x - 0.2, S => S.snd('soWispCall')]] : [])],
    key(S, i, k, T) { if (!k) return; S.snd('soPluck', i); const b = So.at(S, T, 'handL'); S.light(b[0], b[1], 60, [150, 255, 210], 0.3, 0.25); },
    hit(S, j, g, T) { const e = S.fx(); if (j === 'x') { S.snd('mgWispHit', 1); S.snd('soWispBig'); S.stop(0.09); S.shake(4, 0.25, -S.dir); S.light(e.x, e.y - e.h, 150, [150, 255, 210], 0.5, 0.4); return; } if (!S.k(j)) return; S.snd('mgWispHit', j === 2 ? 1 : 0); S.stop(j === 2 ? 0.06 : 0.03); if (j === 2) S.shake(2.5, 0.2, S.dir); S.light(e.x, e.y - e.h, 70 + 40 * (j === 2), [150, 255, 210], 0.35, 0.25); },
    mid: S => [
      { y: (T, S) => S.y0 - 2, draw(q, T, S) { for (let i = 0; i < 3; i++) if (S.k(i)) { const p = at(S, i, T); if (p && p[2] < 0 && T < S.ht[i]) wisp(q, S, t => at(S, i, t), T, i === 2 ? 5.5 : 4.5, i); } } },
      { y: (T, S) => S.tgt.y - 2, draw(q, T, S) { for (let i = 0; i < 3; i++) if (S.k(i) && T > S.ht[i]) { const p = at(S, i, T); if (p && p[2] < 0) wisp(q, S, t => at(S, i, t), T, 5, i); } const b = big(S, T); if (b && b[2] < 0) wisp(q, S, t => big(S, t), T, 14 * b[3], 7); } },
    ],
    front(q, T, S) {
      for (let i = 0; i < 3; i++) if (S.k(i)) { const p = at(S, i, T); if (p && p[2] >= 0) wisp(q, S, t => at(S, i, t), T, i === 2 ? 5.5 : 4.5, i); const d = T - S.ht[i], e = S.fx(); if (d >= 0) { if (d < 0.034) A.flash(q, S, S.tgt, R[3]); pop(q, e.x, e.y - e.h + [-14, 6, -4][i], d, i + 3, (i === 2 ? 1.5 : 0.9) * S.k(i)); } }
      const b = big(S, T); if (b && b[2] >= 0) wisp(q, S, t => big(S, t), T, 14 * b[3], 7); if (S.x && T >= S.x) { const e = S.fx(), d = T - S.x; if (d < 0.05) A.flash(q, S, S.tgt, R[3]); pop(q, e.x, e.y - e.h, d, 11, 2.3); }
    },
  });
  So.fin('wispBolts', 0.52, { mag: 0.5, wt: 6 }, { end: 0.6 });
})();
