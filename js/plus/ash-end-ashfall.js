'use strict';
// ASHFALL (level 38, docs/plan/91-every-move-again-ash.md). There's nobody there. Then there's nothing but him.
// He shuts his eyes and lets go: from his boots up he turns to ash, and it doesn't blow away, it goes where he's looking. A river of it goes round and
// through all of them, black, with something moving in it that cuts them from inside, twice, and each time the whole cloud is lit from the middle. Then it's
// drawn up to one point, high up, and it's him. He comes straight down. And where he lands, the ash he left on everything catches light at once.
// What's left of it falls like snow, and he goes back the way he came.
// Every press clean, and it isn't over: he turns the blade in the floor, and the ash coming down stops where it is, lights up, and goes in.
const AE_FALL = { stand: 0.34, go: 0.44, gone: 1.07, river: 0.74, let: 0.82, cut: [1.66, 2.24], up: 2.44, form: 2.88, him: 3.2, drop: 3.86, land: 4.04, still: 4.7, off: 5.16, back: 5.42, home: 5.76, finish: 5.8, turn: 4.84, rush: 5.12, hit: 5.44 };
{
  const L = AE_FALL, ASH = ['#08060a', '#141017', '#241f28', '#3c343e', '#6a5e66'], GLOW = ['#180609', '#480c12', '#96201a', '#e8601e', '#ffc870'], DIM = ['#0c070b', '#240c12', '#4a1418', '#8a2c1e', '#c8682e'], CUT = ['#12040c', '#5a0f18', '#c0341c', '#ffa844', '#fff6dc'], FIRE = ['#2a0810', '#6e1418', '#c03a1a', '#f0802a', '#ffc860'], BACKF = ['#1c060e', '#4a0e16', '#8c2418', '#d0521e', '#f8963a'];
  const M = S => S.mem.af, line = (m, i) => { const x0 = m.cx - m.rx - 38, x1 = m.cx + m.rx + 44, y = m.cy - 30; return i ? [x1, y + 26, x0, y - 30] : [x0, y + 26, x1, y - 30]; };
  // the river of it: along the floor to them, then round and round them, a low wide whirl of it. side: the near half of the whirl (1) or the far half (0).
  // As it's drawn up it gets narrow and tall and leaves the floor. Along a fresh cut it's lit from inside
  const river = (q, S, T, side) => {
    if (T < L.river || T > L.him + 0.04) return; const m = M(S), C = Duo.ramp(ASH), H = Duo.ramp(GLOW), up = clamp((T - L.up) / (L.him - 0.06 - L.up), 0, 1), e = smooth(up), g = clamp((T - L.river - 0.3) / 0.4, 0, 1), W = lerp(m.rx + 8, 7, 1 - (1 - e) ** 1.6), Ht = lerp(92, m.cy - m.top + 34, smooth(Math.min(1, up * 1.4))), lo = Ht * clamp((up - 0.3) / 0.7, 0, 1) ** 1.5;
    const ci = L.cut.findIndex(t => T >= t - 0.01 && T < t + 0.3), Q = ci < 0 ? null : line(m, ci), ck = ci < 0 ? 0 : Math.pow(1 - (T - L.cut[ci]) / 0.31, 1.3), cl = Q ? Math.hypot(Q[2] - Q[0], Q[3] - Q[1]) : 1, xe = m.cx - m.rx * 0.7, xh = m.hx + (xe + 40 - m.hx) * (T - L.river) / 0.42, xt = m.hx + (xe + 40 - m.hx) * (T - L.gone) / 0.42, y0 = m.cy + 16 - Ht - 24, x0 = side && T < L.gone + 0.5 ? m.hx - 10 : m.cx - W - 22;
    Duo.cel(q, side ? 'afF' : 'afB', T, 30, x0, y0, m.cx + W + 24 - x0, m.cy + 18 - y0, (x, y, t) => {
      let d = -1, v = 0.5; const ax = lerp(m.cx, m.lx + 6, e) + (3 + 7 * e) * Math.sin(y * 0.035 + t * 7), dx = (x - ax) / W;
      if (g > 0 && dx > -1 && dx < 1) {
        const cs = Math.sqrt(1 - dx * dx), a = Duo.asin(dx), h = m.cy + (side ? 9 : -7) * cs * (1 - 0.7 * e) - y; if (h > -2 && h < Ht * 1.1) {
          const an = side ? a : Math.PI - a, s = an * (0.9 + 0.5 * W / 60) - t * 6.4, sl = h - an * 13, n = Duo.nz(s * 1.25, sl * 0.075), n2 = Duo.nz(s * 3.4 + 9, sl * 0.2), n3 = Duo.nz(x * 0.9 + t * 40, y * 0.9);
          d = n * 0.78 + n2 * 0.3 + n3 * 0.14 - lerp(side ? 0.66 : 0.5, 0.42, e) - 0.7 * smooth(clamp((h - Ht * 0.55) / (Ht * 0.5), 0, 1)) - (1 - g) * 0.5 - (h < lo ? (lo - h) * 0.035 : 0) - 1.5 * Math.max(0, Math.abs(dx) - 0.74 - 0.2 * Duo.nz(y * 0.11 + t * 5, side * 7)) * (1 - 0.6 * e) / 0.26; v = 0.16 + n2 * 0.5 + (n - 0.5) * 0.7 + 0.18 * cs * (side ? 1 : -0.6) + 0.1 * h / Ht;
        }
      }
      if (side && x < xe + 34 && x > xt - 20 && x < xh) {
        const k = (x - m.hx) / (xe - m.hx), yc = lerp(m.hy - 20, m.cy - 34, k) - 15 * Math.sin(Math.PI * clamp(k, 0, 1)) + 5 * Math.sin(k * 8 - t * 11), hw = 5 + 27 * clamp(k, 0, 1), dn = (y - yc) / hw; if (dn > -1.3 && dn < 1.3) {
          const s = x * 0.018 - t * 6, n = Duo.nz(s * 1.2, dn * 1.5 + 3), n2 = Duo.nz(s * 3.6, dn * 4 + 7), D = n * 0.85 + n2 * 0.35 - 0.36 - 0.55 * dn * dn - Math.max(0, x - xh + 26) * 0.03 - Math.max(0, xt - x) * 0.05 - (k > 0.9 ? (k - 0.9) * 2.2 : 0); if (D > d) { d = D; v = 0.24 + n2 * 0.55 - dn * 0.3 + (n - 0.5) * 0.4; }
        }
      }
      if (d < -0.09) return 0; if (d < 0 && bayer(x, y) > (d + 0.09) * 8) return 0;          // (its edge is grains of it)
      if (Q) { const px = x - Q[0], py = y - Q[1], ld = Math.abs(px * (Q[3] - Q[1]) - py * (Q[2] - Q[0])) / cl, k = ck * (1.25 * Math.exp(-ld / 15) + 0.34) + (v - 0.5) * 0.5; if (k > 0.2) return H[clamp(Math.floor(k * 5 + (bayer(x, y) - 0.5) * 0.7), 0, 4)]; }
      return C[clamp(Math.floor(v * 5 + (bayer(x, y) - 0.5) * 0.7), 0, 4)];
    });
  };
  // what's left of it, falling like snow. (The extra hit) he turns the blade: every flake stops, lights up from the nearest out, and goes into whoever is nearest
  const flake = (m, i, T) => { const vy = 26 + 26 * hash2(i, 2, 77), t = T + hash2(i, 3, 77) * 9; return [m.cx - 210 + 420 * hash2(i, 5, 77) + 9 * Math.sin(t * 1.7 + i), (t * vy + 200 * hash2(i, 4, 77)) % 210 + FIGHT_Y - 190]; }, GREY = ['#5e545c', '#867a80', '#aaa0a4', '#3e3640'];
  const snow = (q, T, S) => {
    const m = M(S), E = S.enc, out = L.home + AE.late(S); if (T < L.land + 0.3 || T > out) return; const f = clamp((T - L.land - 0.3) / 0.3, 0, 1) * (1 - clamp((T - out + 0.3) / 0.3, 0, 1)), n = E ? 96 : 54, e = E ? T - L.turn : -1;
    for (let i = 0; i < n; i++) {
      if (hash2(i, 1, 77) > f) continue; const sz = hash2(i, 6, 77) > 0.7 ? 2 : 1, lo = m.cy + 26 * hash2(i, 8, 77);
      if (e < 0 || e > L.hit - L.turn + 0.25) { const [x, y] = flake(m, i, T); if (y > lo) continue; q.fillStyle = GREY[i % 4]; q.fillRect(Math.round(x), Math.round(y), sz, 1); continue; }
      const [x, y] = flake(m, i, L.turn); if (y > lo || e > L.hit - L.turn) continue; const k0 = m.X.reduce((b, X, k) => (Math.abs(X - x) < Math.abs(m.X[b] - x) ? k : b), 0), tx = m.X[k0] + (hash2(i, 9, 77) - 0.5) * 16, ty = m.Y[k0] - m.tall[k0] * (0.2 + 0.6 * hash2(i, 10, 77)), far = Math.hypot(tx - x, ty - y), lit = clamp((e - far * 0.0009) / 0.12, 0, 1), go = L.rush + 0.1 * hash2(i, 11, 77), w = clamp((T - go) / (L.hit - go), 0, 1);
      if (w <= 0) { const j = lit > 0 && lit < 1 ? 1 : 0; q.fillStyle = lit <= 0 ? GREY[i % 4] : lit < 0.5 ? '#c03a1a' : lit < 1 ? '#fff0bc' : '#ff8426'; q.fillRect(Math.round(x) - j, Math.round(y), sz + j * 2, 1); if (lit > 0) q.fillRect(Math.round(x), Math.round(y) - j, sz, 1 + j * 2); continue; }
      const P = u => { const b = 26 * Math.sin(Math.PI * u) * (i % 2 ? 1 : -1); return [lerp(x, tx, u), lerp(y, ty, u) + b * 0.5]; }, a = P(w ** 2.6), b = P(Math.max(0, w - 0.16) ** 2.6); fxLine(q, Math.round(b[0]), Math.round(b[1]), Math.round(a[0]), Math.round(a[1]), i % 3 ? '#d8461a' : '#94201a'); const c = P(Math.max(0, w - 0.06) ** 2.6); fxLine(q, Math.round(c[0]), Math.round(c[1]), Math.round(a[0]), Math.round(a[1]), '#ffc058'); q.fillStyle = '#fff0bc'; q.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2);
    }
  };
  // each of them going off, one body of it round them, and burning down
  const off = (q, T, S, i, side) => {
    const m = M(S), d = T - L.hit; if (i >= S.foes.length || d < 0 || d > 0.95) return; const X = m.X[i], Y = m.Y[i], H = m.tall[i], n = S.foes.length, r = clamp(H * 0.86, 46, 96) * (n > 2 ? 0.85 : 1), v = View.of(S.foes[i]), k = AF.life(d, 0.05, 0.2, 0.92); if (side > 0 && v) AF.heat(q, v, k);
    AF.ring(q, 'afR' + i, T, side, { x: X, y: Y + 1, rx: r * 0.62 * (0.8 + 0.3 * AF.out(d / 0.3)), h: (H + 72) * (0.5 + 0.5 * AF.out(d / 0.16)), k, taper: 0.45, spin: 0.5, near: 0.62, gaps: 0.08, seed: 3 + i * 4 }); AF.blast(q, 'afX' + i, T, side, { x: X, y: Y - H * 0.62, r, dt: d, life: 0.66, floor: Y + 4, low: H * 0.42, seed: 2 + i * 5 });
  };
  AE.film('ashfall', {
    times: [L.let, ...L.cut, L.drop, L.land], finish: L.finish,
    // where to press: on him as he goes; in the middle of it, twice; and on the sword, while he hangs up there
    cues: { 0: S => [M(S).hx + 1, M(S).hy - 27], 1: S => [M(S).cx, M(S).cy - 34], 2: S => [M(S).cx, M(S).cy - 34], 3: { lead: 0.8, at: (S, T) => { const b = Duo.blade(S, 'actor', Math.max(T, L.him)), o = Duo.at(S, 'actor', T); return b ? [lerp(b[0][0], b[1][0], 0.55), lerp(b[0][1], b[1][1], 0.55)] : [o.x, o.y - o.up - 40]; } } },
    encore: {
      from: L.still - 0.12, hit: L.hit, more: 1.25,
      shots: [[L.still - 0.12, () => { const m = M(PairScene.S); return [m.lx + 6, FIGHT_Y - 36]; }, 2.0, 0.24, 0.06], [L.rush - 0.06, () => { const m = M(PairScene.S); return [m.cx - 4, FIGHT_Y - 60]; }, 1.45, 0.24], [L.hit + 0.5, () => { const m = M(PairScene.S); return [lerp(m.lx, m.cx, 0.4), FIGHT_Y - 46]; }, 1.6, 0.6, 0.02], [L.off + 1.25, () => { const m = M(PairScene.S); return [m.cx - 90, FIGHT_Y - 48]; }, 1.25, 0.5]],
      go(S, api, J) {
        const m = M(S); J.each((i, F) => { DuoFoe.act(S, i, L.rush + 0.02, 'hold'); DuoFoe.act(S, i, L.hit, 'hurt', { k: 1 }); J.pop(i, L.hit + 0.01, { h: 46, t: 0.3, dx: 8, spin: 0 }); J.stand(i, L.hit + 0.72, 0.4, true); DuoFoe.act(S, i, L.hit + 0.95, 'free', { blend: 0.3 }); });
        return { actor: [[L.back + 1.24, m.lx, m.ly], [L.back + 1.25, m.hx, m.hy, 'cut']], poses: [[L.turn - 0.08, 'afTurn', 0.18, 'io'], [L.turn + 0.02, 'afTurn2', 0.09, 'in'], [L.hit + 0.42, 'afTurn2', 0.1], [L.hit + 0.76, 'afUp', 0.3], [L.back + 1.24, 'afUp', 0.1], [L.back + 1.25, 'home', 0.005]] };
      },
      mid: [0, 1, 2, 3].flatMap(i => [-1, 1].map(side => ({ y: (T, S) => (S.foes[i] ? S.foes[i].y + (side < 0 ? -1 : 0.6) : -99), draw: (q, T, S) => off(q, T, S, i, side) }))),
      floor(q, T, S) { const m = M(S), e = T - L.turn, d = T - L.hit; if (e >= 0 && d < 0) { const k = clamp(e / 0.3, 0, 1); Duo.pool(q, m.lx + 9, m.ly + 1, 20 + 90 * k, ['#4c0c14', '#94201a', '#d8461a', '#ff8426'], 0.5 + 0.4 * k, 0.24); } if (d >= 0) m.X.forEach((X, i) => { AF.scorch(q, X, m.Y[i] + 1, 44, d, 1.2, 3 + i); AF.pool(q, X, m.Y[i] + 2, 78, Math.exp(-d * 2.6)); }); },
      lit(T, x) { const S = Duo.live(); if (!S || T < L.turn || T > L.hit + 0.7) return null; const o = Duo.at(S, 'actor', T), me = o && Math.abs(o.x - x) < 3, k = clamp((T - L.turn) / 0.3, 0, 1); if (T < L.hit) return { shade: (me ? 0.25 : 0.6) * k, rimL: 0.7 * k, rimR: 0.7 * k }; const e = Math.exp(-(T - L.hit) * 3); return { shade: 0.1, rimL: e, rimR: e }; },
      glow(T, S) { const m = M(S), d = T - L.hit; return d >= 0 && d < 0.9 ? m.X.map((X, i) => [X, m.Y[i] - 34, 110, [255, 120, 54], 0.24 * Math.exp(-d * 3.2) / Math.sqrt(m.X.length)]) : T > L.turn && d < 0 ? [[m.lx + 8, m.ly - 6, 50, [255, 110, 50], 0.12]] : []; },
      stops: [[L.turn + 0.03, 0.07], [L.hit + 0.01, 0.13]], shakes: [[L.turn, 1.2, 0.14], [L.hit, 5, 0.5]], punch: [[L.hit, 0.1, 0.35]],
      snd: [[L.turn - 0.02, 'afTurn'], [L.rush, 'afRush'], [L.hit, 'afBurst'], [L.off + 1.25, 'afBack']],
    },
    shots: [
      [0, A => [Duo.at(PairScene.S, 'actor', 0.2).x + 18, FIGHT_Y - 34], 1.9, 0],
      [L.go + 0.1, () => { const m = M(PairScene.S); return [m.hx + 30, FIGHT_Y - 34]; }, 2.1, 0.3, 0.04],
      [L.river + 0.2, () => { const m = M(PairScene.S); return [m.cx - 16, FIGHT_Y - 40]; }, 1.6, 0.46, 0.02],
      [L.up + 0.06, () => { const m = M(PairScene.S); return [m.cx, m.top + 6]; }, 1.55, 0.5],
      [L.him - 0.2, () => { const m = M(PairScene.S); return [m.lx, m.top - 32]; }, 2.5, 0.3, 0.08],
      [L.drop + 0.03, () => { const m = M(PairScene.S); return [m.cx - 6, FIGHT_Y - 54]; }, 1.42, 0.16],
      [L.still, () => { const m = M(PairScene.S); return [lerp(m.lx, m.cx, 0.4), FIGHT_Y - 44]; }, 1.7, 0.6, 0.02],
      [L.off, () => { const m = M(PairScene.S); return [m.cx - 90, FIGHT_Y - 48]; }, 1.25, 0.5],
    ],
    kit: {
      setup(S, api, J) {
        const [hx, hy] = api.home.actor, X = [], Y = []; J.each((i, F) => { const e = api.foe(i); X.push(e[0]); Y.push(e[1]); }); const a = Math.min(...X), b = Math.max(...X), k = AE.main(S), cx = (a + b) / 2, cy = Math.max(...Y), rx = clamp((b - a) / 2 + 52, 60, 130), lx = J.n === 1 ? X[0] - 30 : clamp(cx - 12, a - 34, b), ly = Math.max(...Y) + 3;
        S.mem.af = { hx, hy, a, b, cx, cy, rx, lx, ly, top: FIGHT_Y - 178, k, X, Y, tall: Array.from({ length: J.n }, (_, i) => clamp(J.of(i).tall, 34, 130)) };
        J.each((i, F) => { DuoFoe.act(S, i, L.river + 0.4, 'hold'); for (const t of L.cut) { DuoFoe.act(S, i, t, 'hurt', { k: 1 }); J.to(i, t + 0.02, { x: X[i] + (t === L.cut[0] ? 5 : -4), t: 0.1, then: 'rest' }); } DuoFoe.act(S, i, L.land, 'hurt', { k: 1 }); const d = X[i] < lx ? -1 : 1; J.pop(i, L.land + 0.02 + 0.03 * Math.abs(X[i] - lx) / 40, { h: 30, t: 0.2, dx: 12 * d, spin: 0 }); J.stand(i, L.land + 0.56, 0.4, true); DuoFoe.act(S, i, L.land + 1.0, 'free', { blend: 0.3 }); });
        return { actor: [[0, hx, hy], [L.gone + 0.2, hx, hy], [L.gone + 0.21, lx, ly, 'cut', FIGHT_Y - 178 > 0 ? ly - (FIGHT_Y - 178) : 120], [L.drop, lx, ly, 'lin', ly - (FIGHT_Y - 178) + 3], [L.land, lx, ly, 'in', 0], [L.back - 0.01, lx, ly], [L.back, hx, hy, 'cut']] };
      },
      poses: { actor: [[0, 'home', 0.01], [L.stand, 'afStand', 0.22], [L.go + 0.22, 'afLet', 0.2], [L.gone + 0.2, 'afLet', 0.1], [L.gone + 0.22, 'afTop', 0.01], [L.him + 0.06, 'afTop', 0.1], [L.drop - 0.16, 'afTop2', 0.4, 'io'], [L.drop - 0.04, 'afTop2', 0.05], [L.drop + 0.05, 'afDrop', 0.09, 'in'], [L.land - 0.03, 'afDrop', 0.05], [L.land, 'afLand', 0.04, 'in'], [L.still - 0.1, 'afLand', 0.1], [L.still + 0.26, 'afUp', 0.3], [L.back - 0.01, 'afUp', 0.1], [L.back, 'home', 0.005]] },
      hides: (w, T) => w === 'actor' && ((T > L.go && T < L.him) || (T > L.off + AE.late(Duo.live()) && T < L.home + AE.late(Duo.live()))),
      lit(T, x) { const S = Duo.live(); if (!S) return null; const m = M(S), o = Duo.at(S, 'actor', T), me = o && Math.abs(o.x - x) < 2; if (me && T > L.him && T < L.drop + 0.1) return { shade: 0.1, rimL: 0.55, rimR: 0.75 }; const d = AE.key([[L.river, 0], [L.river + 0.4, 0.45], [L.up, 0.5], [L.him, 0.55], [L.land - 0.02, 0.6], [L.land + 0.02, 0.82], [L.land + 0.22, 0.75], [L.land + 0.6, 0]], T), f = T >= L.land && T < L.land + 0.5; const c = L.cut.some(t => T >= t && T < t + 0.09); return d < 0.02 ? null : me ? { shade: 0.2 * d, rimL: f ? 0.8 : 0.4 * d, rimR: f ? 0.8 : 0.3 * d } : { shade: c ? 0.2 : d, rimL: f || c ? 1 : 0.2 * d, rimR: f || c ? 1 : 0.2 * d }; },
      back(q, T, S) {
        const m = M(S); AE.dark(q, AE.key([[L.go, 0], [L.river + 0.5, 0.5], [L.up, 0.56], [L.him, 0.8], [L.land - 0.01, 0.8], [L.land, 0.45], [L.land + 0.7, 0.3], ...(S.enc ? [[L.turn, 0.3], [L.rush, 0.72], [L.hit - 0.01, 0.76], [L.hit, 0.4]] : []), [L.off + AE.late(S), 0]], T), '9,5,12'); river(q, S, T, 0);
        const d = T - L.land; if (d >= 0 && d < 1) { const g = AE.went(S, 3), s = clamp(d / 0.1, 0.25, 1), h = (g === 1 ? 128 : g > 0.5 ? 92 : 44) * Math.min(1, d / 0.09 + 0.3) * Math.pow(1 - clamp((d - 0.12) / 0.75, 0, 1), 1.4), w = m.rx + 34; AE.seam(q, m.lx - (m.lx - m.cx + w) * s, m.cy - 9, m.lx + (m.cx + w - m.lx) * s, m.cy - 9, h, T, BACKF, { seed: 2 }); }
      },
      mid: [{ y: (T, S) => M(S).cy + 1.5, draw(q, T, S) { const m = M(S), d = T - L.land; if (d < 0 || d > 0.62) return; const g = AE.went(S, 3); { const s = clamp(d / 0.1, 0.2, 1), h = (g === 1 ? 46 : g > 0.5 ? 34 : 18) * Math.pow(1 - d / 0.62, 1.1), w = m.rx + 18; AE.seam(q, m.lx - (m.lx - m.cx + w) * s, m.cy + 7, m.lx + (m.cx + w - m.lx) * s, m.cy + 7, h, T + 5, FIRE, { seed: 6 }); } } }],
      floor(q, T, S) {          // what it leaves on the floor: black, then lit from the middle out, then grey
        const m = M(S); if (T < L.river + 0.5) return; const k = clamp((T - L.river - 0.5) / 0.7, 0, 1), d = T - L.land, f = 1 - clamp((T - L.off - AE.late(S)) / 0.5, 0, 1), w = (m.rx + 26) * k; if (f <= 0) return; const C = Duo.ramp(['#0c090d', '#1a141a', '#2c242a']), H = Duo.ramp(['#4a0e12', '#c03a1a', '#ffa03c']);
        Duo.raster(q, m.cx - w, m.cy - 20, w * 2, 38, (x, y) => { const dx = (x - m.cx) / w, dy = (y - m.cy + 1) / 17, r = dx * dx + dy * dy, n = Duo.nz(x * 0.09, y * 0.2); if (r + (n - 0.5) * 0.7 > 0.86 * f) return 0; if (d > 0 && d < 0.8) { const a = Math.abs(x - m.lx) / (m.rx * 2), v = 1.1 - a * 0.4 - d * 1.25 + (Duo.nz(x * 0.16, y * 0.3 + T * 2) - 0.5) * 0.8; if (a + (Duo.nz(x * 0.2, y * 0.35) - 0.5) * 0.5 < d * 9 - 0.1 && v > 0.12) return H[clamp(Math.floor(v * 3), 0, 2)]; } return bayer(x, y) > f ? 0 : C[clamp(Math.floor(n * 3), 0, 2)]; });
      },
      front(q, T, S) {
        const m = M(S), v = View.of(S.a.actor);
        if (T > L.go && T < L.gone + 0.2) AE.ash(q, Duo.poseSt(v, T < L.go + 0.18 ? 'afStand' : 'afLet'), m.hx, m.hy, AE.key([[L.go, 0.02], [0.7, 0.42], [L.gone + 0.2, 1]], T), { wx: 92, wy: -20 });
        river(q, S, T, 1);
        L.cut.forEach((t, i) => { const d = T - t; if (d < -0.01 || d > 0.26) return; const g = AE.went(S, i + 1), w = (g === 1 ? 30 : g > 0.5 ? 22 : 12) * Math.exp(-Math.max(0, d) * 11), Q = line(m, i); AE.cut(q, Q[0], Q[1], Q[2], Q[3], Math.max(3, w), CUT, { peak: 0.45, seed: 3 + i, eat: clamp((d - 0.1) / 0.16, 0, 1), up: !i }); });
        // up there, coming together out of it
        if (T >= L.form && T < L.him) { const o = Duo.at(S, 'actor', T), k = 1 - (T - L.form) / (L.him - L.form); AE.ash(q, Duo.poseSt(v, 'afTop'), o.x, o.y - o.up, k, { wx: -26, wy: 74 }); }
        if (T >= L.him + 0.1 && T < L.drop) { const b = Duo.blade(S, 'actor', T), k = clamp((T - L.him - 0.1) / (L.drop - L.him - 0.12), 0, 1); if (b) { fxLine(q, Math.round(b[0][0]), Math.round(b[0][1]), Math.round(b[1][0]), Math.round(b[1][1]), k > 0.8 ? '#fff0bc' : k > 0.4 ? '#ff8426' : '#d8461a'); if (k > 0.55) AF.swipe(q, 'afH', T, AF.line(b[1], b[0], 0, 6), 3 + 3 * k, { hot: -1, licks: 9 * k, seed: 8, peak: 0.6 }); } }          // (the sword heating up, as the ring on it closes)
        if (T >= L.drop && T < L.land + 0.16) { const o = Duo.at(S, 'actor', Math.min(T, L.land)), y1 = o.y - o.up - 4, bx = o.x + 6, y0 = Math.max(m.top - 60, y1 - 190 * clamp((T - L.drop) / 0.12, 0, 1)); if (y1 - y0 > 8) AF.swipe(q, 'afD', T, AF.line([bx + 3, y0], [bx, y1], 0, 14), 13, { hot: 1, licks: 12, seed: 5, peak: 0.9, from: 0.75 * clamp((T - L.land) / 0.16, 0, 1), age: Math.max(0, T - L.land), life: 0.3 }); }
        const d = T - L.land; if (d >= 0) {
          snow(q, T, S);
        }
        const t = T - AE.late(S); if (t > L.off && t < L.back) AE.ash(q, Duo.poseSt(v, 'afUp'), m.lx, m.ly, (t - L.off) / (L.back - L.off), { wx: -96, wy: -22 }); if (t >= L.back && t < L.home) AE.ash(q, Duo.poseSt(v, 'home'), m.hx, m.hy, 1 - (t - L.back) / (L.home - L.back), { wx: 70, wy: -16 });
      },
      stops: [[L.cut[0] + 0.01, 0.08], [L.cut[1] + 0.01, 0.08], [L.land + 0.01, 0.14]],
      shakes: [[L.cut[0], 1.6, 0.16], [L.cut[1], 1.6, 0.16], [L.land, 4.4, 0.5]], punch: [[L.cut[0], 0.05, 0.16], [L.cut[1], 0.05, 0.16], [L.land, 0.09, 0.4]],
      glow(T, S) { const m = M(S); for (const t of L.cut) if (T >= t && T < t + 0.25) return [[m.cx, m.cy - 30, 130, [255, 110, 50], 0.16 * (1 - (T - t) / 0.25)]]; return T >= L.land && T < L.land + 0.8 ? [[m.cx, m.cy - 40, 170, [255, 110, 50], 0.2 * (1 - (T - L.land) / 0.8)]] : null; },
      snd: [[L.go, 'afGo'], [L.river, 'afRiver'], [L.cut[0] - 0.02, 'afCut', { n: 0 }], [L.cut[1] - 0.02, 'afCut', { n: 1 }], [L.up, 'afUp'], [L.him - 0.02, 'afHim'], [L.drop, 'afDrop'], [L.land, 'afLand'], [L.off, 'afBack']],
    },
  });
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // paper burning away to nothing
  afGo(S, t) { S.noise(t, 0.8, { filter: 'highpass', f0: 5200, f1: 2600, q: 0.5, gain: 0.05, attack: 0.25 }); for (let i = 0; i < 9; i++) S.burst(t + 0.06 * i + 0.03 * Math.random(), { dur: 0.02, f: 2600 + 2400 * Math.random(), q: 1.4, gain: 0.05, air: 0 }); S.noise(t + 0.1, 0.7, { filter: 'bandpass', f0: 260, f1: 700, q: 0.7, gain: 0.1, attack: 0.4 }); },
  afRiver(S, t) { S.noise(t, 1.6, { filter: 'bandpass', f0: 220, f1: 640, q: 0.6, gain: 0.2, attack: 0.5 }); S.noise(t + 0.2, 1.5, { filter: 'bandpass', f0: 1300, f1: 2400, q: 0.8, gain: 0.06, attack: 0.5 }); S.tone(t, 1.5, { type: 'triangle', f0: 58, f1: 78, gain: 0.12, attack: 0.5 }); },
  afCut(S, t, a) { const k = a && a.n ? 1.12 : 1; S.swish(t, { dur: 0.13, f0: 1400 * k, fp: 6400 * k, f1: 2000, q: 1.2, gain: 0.24, peak: 0.25, pan: a && a.n ? -0.6 : 0.6 }); S.burst(t + 0.02, { dur: 0.04, f: 2700, q: 0.8, gain: 0.26 }); S.thump(t + 0.02, { f0: 170, f1: 52, dur: 0.2, gain: 0.36 }); S.noise(t + 0.03, 0.3, { filter: 'bandpass', f0: 900, f1: 300, q: 0.7, gain: 0.2, attack: 0.01 }); },
  // all of it drawn up to one place
  afUp(S, t) { S.noise(t, 0.74, { filter: 'bandpass', f0: 320, f1: 2600, q: 0.8, gain: 0.2, attack: 0.66 }); S.tone(t, 0.74, { type: 'sine', f0: 70, f1: 220, gain: 0.12, attack: 0.6 }); },
  afHim(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 0.9, gain: 0.16 }); S.ring(t, { f: 1175, dur: 0.6, gain: 0.04, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 90, f1: 50, dur: 0.16, gain: 0.24 }); },
  afDrop(S, t) { S.swish(t, { dur: 0.2, f0: 2600, fp: 1800, f1: 500, q: 0.9, gain: 0.24, peak: 0.6, pan: 0 }); },
  afLand(S, t) { S.burst(t, { dur: 0.035, f: 3200, type: 'highpass', gain: 0.3 }); S.thump(t, { f0: 140, f1: 27, dur: 0.75, gain: 0.6 }); S.burst(t + 0.02, { dur: 0.5, f: 1300, f1: 120, type: 'lowpass', gain: 0.4 }); S.noise(t + 0.03, 1.1, { filter: 'bandpass', f0: 1100, f1: 260, q: 0.5, gain: 0.3, attack: 0.05 }); S.ring(t, { f: 392, dur: 0.8, gain: 0.045, parts: [1, 2.76, 5.4] }); },
  // the blade turned in the floor, like a key; everything in the air going to them at once; and all of them going off
  afTurn(S, t) { S.scrape(t, { dur: 0.16, f0: 700, f1: 1500, q: 2, gain: 0.2, flutter: 30, peak: 0.7 }); S.burst(t + 0.12, { dur: 0.03, f: 1900, q: 1.2, gain: 0.22 }); S.thump(t + 0.12, { f0: 120, f1: 60, dur: 0.14, gain: 0.3 }); S.ring(t + 0.12, { f: 784, dur: 0.7, gain: 0.035, parts: [1, 2.76, 5.4] }); },
  afRush(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 500, f1: 4200, q: 0.8, gain: 0.24, attack: 0.3 }); S.tone(t, 0.33, { type: 'sine', f0: 90, f1: 330, gain: 0.12, attack: 0.28 }); for (let i = 0; i < 7; i++) S.burst(t + 0.04 * i, { dur: 0.015, f: 3000 + 500 * i, q: 2, gain: 0.05, air: 0 }); },
  afBurst(S, t) { S.burst(t, { dur: 0.04, f: 2800, type: 'highpass', gain: 0.3 }); S.thump(t, { f0: 150, f1: 28, dur: 0.7, gain: 0.6 }); S.burst(t + 0.01, { dur: 0.6, f: 1700, f1: 140, type: 'lowpass', gain: 0.42 }); S.noise(t + 0.04, 0.9, { filter: 'bandpass', f0: 900, f1: 300, q: 0.5, gain: 0.26, attack: 0.03 }); },
  afBack(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 1800, f1: 500, q: 0.6, gain: 0.09, attack: 0.15 }); S.noise(t, 0.5, { filter: 'highpass', f0: 4800, f1: 3000, q: 0.5, gain: 0.03, attack: 0.1 }); },
});
