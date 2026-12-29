'use strict';
// SPLIT SECOND (level 43, docs/plan/91-every-move-again-ash.md). The user's own idea: "he walks, a little quickly, in a cool way, up to the enemy, and
// there's a single slash but he liek afterimages? through the enemy after preparing a slash and then goes through and its just a giant SLASH liek cutting
// the enemy in half sort of animation".
// He goes low and walks: five steps, long ones, his point dragging a line on the floor. Each step covers more ground than it should, leaves one of him standing
// where it was, burning out, and takes some of the light with it. The enemy winds up. He stops in front of it, sinks, and there's nothing to hear. One press.
// He's on the other side, and five of him are standing in a row through it. They go out one by one. The light comes back; nothing happened. Then a thin line
// runs right across the picture, and the picture comes apart along it, with whatever was standing there. He flicks the blade, and it shuts.
// If the press was clean, that was one cut. There were five of him. The other four land now, all together.
const AE_SPLIT = {
  walk: 0.24, st: 0.44, set: 2.44, coil: 2.74, glint: 2.94, press: 3.3, gone: [3.86, 3.94, 4.02, 4.1], up: 3.96, day: 4.12, line: 4.44, open: 4.8, shut: 5.66, home: 5.94, land: 6.36, finish: 6.44, back: 6.1, hit: 6.62,
  ang: -0.3, R: ['#12040c', '#4a0c1c', '#b02420', '#ffa03c', '#fff4d0'],
};
{
  const L = AE_SPLIT, HOT = ['#1a0610', '#5a0f1e', '#a81c2c', '#e8622a', '#ffc45c'], LINE = ['#5a0f1e', '#c8321e', '#ff8a3a', '#ffe0a0'];
  // the five of him: [how far through (0 in front, 1 behind), pose, what he's made of]
  const FIVE = [[0, 'spCoil', ['#0c0208', '#1c050d', '#330b15', '#4c1019', '#66161c'], '#a02a2c'], [0.25, 'spGo1', ['#0f030a', '#260812', '#450f18', '#6a171c', '#8c221e'], '#d8482a'], [0.5, 'spGo2', ['#12040a', '#300a14', '#5a141a', '#861f1c', '#aa301e'], '#ff7a34'], [0.75, 'spGo3', ['#160509', '#3c0e14', '#6e1a1a', '#a02c1c', '#c44422'], '#ffb45c']];
  const at = S => S.mem.at, STEP5 = [0, 1, 2, 3, 4].map(k => L.walk + L.st * (k + 1)), dusk = T => { const S = Duo.live(); return S && S.enc ? AE.key([[L.back - 0.2, 0], [L.back, 0.9, 'out'], [L.hit - 0.01, 0.94], [L.hit, 0.62], [L.hit + 0.75, 0, 'io']], T) : 0; }, day = T => 1 - Math.max(dusk(T), AE.key([[0.3, 0], ...STEP5.slice(0, 4).flatMap((t, k) => [[t - 0.03, 0.17 * k], [t + 0.1, 0.17 * (k + 1), 'out']]), [L.set - 0.03, 0.68], [L.set + 0.14, 0.84, 'out'], [L.coil, 0.93, 'out'], [L.gone[2], 0.93], [L.day + 0.16, 0, 'io']], T));          // (each step takes some of the light)
  const apart = (T, S) => {          // the picture: how far apart, and the gap
    if (T < L.open || T >= L.shut + 0.02) return [0, 0]; const w = AE.went(S, 0), D = (w === 1 ? 40 : w > 0.5 ? 26 : 12) * (Duo.calm() ? 0.35 : 1), e = T - L.open, k = 0.72 * (1 - Math.exp(-e * 16)) + 0.28 * Math.min(1, e / 0.8), c = T > L.shut - 0.09 ? 1 - ((T - L.shut + 0.09) / 0.11) ** 2 : 1; return [D * k * c, (7 + 8 * Math.exp(-e * 7)) * (D / 40) * Math.min(1, c * 1.4)];
  };
  // when what was cut is cut: as it shuts, or with the extra hit
  const fell = S => (S.enc ? L.hit : L.shut);
  // (the extra hit) the others: [where he stands, from them: across, up], pose, turned round, rolled, the way his cut goes (degrees), when he's there
  const REST = [[-52, 0, 'spGo2', false, 0, 6, 0], [44, 62, 'evOver', true, -28, 58, 1], [56, 0, 'spGo3', true, 0, -14, 2], [-40, 66, 'evOver', false, 28, -52, 3]];
  const four = (q, T, S, side) => {
    const m = at(S), v = View.of(S.a.actor), f = View.of(S.foes[m.i]), d = T - L.hit, tall = clamp(m.foe.tall, 40, 130), wide = clamp((View.artOf(S.foes[m.i]).front || 24) / 24, 1, 2.2), cy = m.y - tall * 0.48, hi = Math.max(1, tall / 74), LN = REST.map((R, i) => { const a = R[5] * D2R, r = (92 + 16 * (i % 2)) * Math.max(wide * 0.8, hi), s = R[3] ? -1 : 1; return [m.x - Math.cos(a) * r * s, cy - Math.sin(a) * r * s, m.x + Math.cos(a) * r * s, cy + Math.sin(a) * r * s]; });
    if (d < 0.1) REST.forEach((R, i) => {          // one after another they're there, each with his line through it
      const t = T - L.back - 0.075 * R[6]; if (t < 0 || (side < 0) !== (i % 2 === 1)) return; const x = m.x + R[0] * wide, y = m.y - R[1] * hi, C = FIVE[i], o = { flip: R[3], roll: R[4] * D2R, piv: 26, rim: t < 0.07 || d > -0.03 ? '#fff0d0' : C[3] }, Q = LN[i]; if (d >= 0) o.alpha = 1 - d / 0.1; AE.copy(q, v, R[2], x, y, t < 0.05 ? HOT : C[2], o);
      if (d < 0) { const k = clamp(t / 0.07, 0, 1), X = lerp(Q[0], Q[2], k), Y = lerp(Q[1], Q[3], k); fxLine(q, Math.round(Q[0]), Math.round(Q[1]), Math.round(X), Math.round(Y), t < 0.09 ? '#fff0d0' : d > -0.09 ? '#ffc060' : LINE[1]); }
    });
    if (d < 0 || d > 1) return; const k = AF.life(d, 0.04, 0.16, 0.8), R = clamp(tall * 0.95, 62, 120); if (side > 0 && f) { AF.heat(q, f, k); REST.forEach((r, i) => AF.wound(q, f, 0, -tall * 0.48, r[5] * D2R, d > 0.55 ? 0 : Math.exp(-d * 7), 6)); }
    AF.blast(q, 'spX', T, side, { x: m.x, y: cy, r: R, dt: d, life: 0.72, floor: m.y + 4, low: tall * 0.2, seed: 6 });
    LN.forEach((Q, i) => { if ((side < 0) !== (i % 2 === 1)) return; if (d > 0.42) return; AF.swipe(q, 'spW' + i, T, AF.line([Q[0], Q[1]], [Q[2], Q[3]], i % 2 ? 7 : -7, 14), 19, { hot: i % 2 ? 1 : -1, age: Math.max(0, d - 0.05), life: 0.4, licks: 12, seed: 3 + i * 7, peak: 0.55 }); });
  };
  // one of him as a step leaves him: his own shape, dark, with fire inside it
  const left = (v, k) => { const P = k % 2 ? 'spWalkB' : 'spWalkA', L = v._spl || (v._spl = {}), id = P + (typeof Looks !== 'undefined' ? Looks.key('hero') : ''); return L[id] || (L[id] = DuoFoe.made(Duo.poseSt(v, P), ['#14050a', '#360b14', '#64161a', '#92261c', '#b83a20'])); };
  AE.film('splitSecond', {
    times: [L.press, L.open], finish: L.finish,
    encore: {
      from: 5.9, hit: L.hit, more: 1.42, then: true,
      shots: [[5.9, () => { const m = PairScene.S.mem.at; return [m.x + 6, FIGHT_Y - 46]; }, 1.75, 0.3, 0.05], [L.hit, () => { const m = PairScene.S.mem.at; return [m.x - 4, FIGHT_Y - 54]; }, 1.42, 0.14, 0.01]],
      go(S, api, J) { const i = at(S).i; DuoFoe.act(S, i, L.back - 0.1, 'hold'); DuoFoe.act(S, i, L.hit, 'hurt', { k: 1.2 }); J.pop(i, L.hit + 0.01, { h: 34, t: 0.26, dx: 0, spin: 0 }); J.stand(i, L.hit + 0.66, 0.4, true); return { poses: [[L.back - 0.14, 'spFlick', 0.1], [L.back + 0.12, 'spDone', 0.24], [L.hit + 0.6, 'spDone', 0.1]] }; },
      lit(T, x) { const S = Duo.live(); if (!S || T < L.hit || T > L.hit + 0.6) return null; const o = Duo.at(S, 'actor', T), me = o && Math.abs(o.x - x) < 3, e = Math.exp(-(T - L.hit) * 3.4); return { shade: 0.45 * e, rimL: me ? 1.1 * e : 0.9 * e, rimR: me ? 0 : 0.9 * e }; },
      glow(T, S) { const m = at(S), d = T - L.hit; return d >= 0 && d < 0.9 ? [[m.x, S.mem.cy, 170, [255, 116, 52], 0.26 * Math.exp(-d * 3)]] : []; },
      stops: [[L.hit + 0.01, 0.15]], shakes: [[L.hit, 5.5, 0.5]], punch: [[L.hit, 0.12, 0.35]],
      snd: [[L.back - 0.16, 'spHush'], ...REST.map((r, i) => [L.back + 0.075 * r[6], 'spTick', { i }]), [L.hit - 0.03, 'spFour']],
    },
    cues: { 0: { lead: 0.86, at: (S, T) => { const b = Duo.blade(S, 'actor', clamp(T, L.coil, L.press - 0.1)); return b ? [lerp(b[0][0], b[1][0], 0.12), lerp(b[0][1], b[1][1], 0.12)] : [at(S).X, at(S).fy - 26]; } } },          // (on his hand, on the sword)
    shots: [
      [0, () => [Duo.at(PairScene.S, 'actor', 0.2).x + 26, FIGHT_Y - 34], 1.7, 0],
      [L.walk, (A, T) => { const S = PairScene.S; let x = 0; for (let k = -3; k <= 3; k++) x += Duo.at(S, 'actor', T + k * 0.09).x; return [x / 7 + 20, FIGHT_Y - 32]; }, 2.05, 0.6, 0.03],
      [L.set - 0.16, () => { const m = PairScene.S.mem.at; return [m.x - 24, FIGHT_Y - 32]; }, 2.2, 0.4, 0.03],
      [L.coil - 0.06, () => { const m = PairScene.S.mem.at; return [m.x - 22, FIGHT_Y - 30]; }, 2.45, 0.5, 0.06],
      [L.press - 0.02, () => { const m = PairScene.S.mem.at; return [m.x + 6, FIGHT_Y - 34]; }, 2.0, 0.14, -0.015],
      [L.up, () => { const m = PairScene.S.mem.at; return [m.x + 12, FIGHT_Y - 50]; }, 1.32, 0.7],
      [L.shut - 0.02, () => { const m = PairScene.S.mem.at; return [m.x - 20, FIGHT_Y - 48]; }, 1.3, 0.5],
    ],
    kit: {
      setup(S, api, J) {
        const i = AE.main(S), [ex, ey] = api.foe(i), [hx, hy] = api.home.actor, st0 = J.of(i).v.st || {}, half = clamp((st0.w || 0) * (st0.sc || 1) * 0.42, 0, 120), X = Math.max(hx + 54, ex - Math.max(54, half + 22)), B = Math.min(AW - 30, ex + Math.max(60, half + 26))          // (past the whole of it, however wide it is)
          , y = hy + (ey - hy) * 0.9 + 1, n = 5, st = L.st, sx = STEP5.map((_, k) => lerp(hx, X, (k + 1) / n)), sy = STEP5.map((_, k) => lerp(hy, y, (k + 1) / n));
        S.mem.at = { i, x: ex, y: ey, X, B, fy: y, hy, hx, n, st, sx, sy, foe: J.of(i) }; S.mem.step = STEP5; S.mem.cy = ey - clamp(J.of(i).tall * 0.4, 18, 56);
        DuoFoe.act(S, i, 1.75, 'wind', { t: 0.8 }); DuoFoe.act(S, i, L.press - 0.03, 'hold'); DuoFoe.act(S, i, L.shut, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.shut + 0.55, 'free', { blend: 0.3 });
        const t = L.press;
        // a step: he's nearly still on the foot that's down, and then he's most of the way to the next one
        const A = [[0, hx, hy], [L.walk, hx, hy]]; STEP5.forEach((T, k) => { const x0 = k ? sx[k - 1] : hx, y0 = k ? sy[k - 1] : hy, f = (u, w) => A.push([T - st + st * u, lerp(x0, sx[k], w), lerp(y0, sy[k], w), 'lin']); f(0.3, 0.09); f(0.46, 0.3); f(0.62, 0.66); f(0.78, 0.89); f(1, 1); });
        return { actor: [...A, [t - 0.045, X, y], [t + 0.03, B, y, 'io'], [L.home, B, y], [L.land, hx, hy, 'arc58']] };
      },
      poses: { actor: S => {
        const K = [[0, 'home', 0.01], [0.2, 'spStand', 0.2]]; STEP5.forEach((T, k) => { const w = k % 2 ? 'B' : 'A', f = k % 2 ? 'A2' : 'B2'; K.push([T - L.st * 0.7, k ? 'spWalk' + (k % 2 ? 'A' : 'B') : 'spStand', 0.05], [T - L.st * 0.38, 'spWalk' + f, L.st * 0.3, 'lin'], [T - 0.03, k < 4 ? 'spWalk' + w : 'spSet', L.st * 0.32, 'out']); });
        K.push([L.set + 0.06, 'spSet', 0.1, 'out'], [L.coil, 'spCoil', 0.2], [L.press - 0.05, 'spCoil', 0.1], [L.press - 0.01, 'spGo1', 0.04, 'in'], [L.press + 0.02, 'spGo2', 0.03, 'lin'], [L.press + 0.1, 'spEnd', 0.08, 'out'], [L.up, 'spEnd', 0.1], [L.up + 0.3, 'spRise', 0.28], [L.line - 0.04, 'spDone', 0.2],
          [L.shut - 0.12, 'spDone', 0.1], [L.shut, 'spFlick', 0.09, 'in'], [L.home - 0.06, 'spFlick', 0.1], [L.home + 0.08, 'hop', 0.12], [L.land - 0.02, 'hop', 0.1], [L.land + 0.1, 'home', 0.12]); return K; } },
      hides: (w, T) => { const S = PairScene.S; return w === S.mem.at.i && S.a.blows[1].at != null && S.a.target.down && T > fell(S); },
      lit(T, x) { const S = Duo.live(); if (!S) return null; const d = 1 - day(T); if (d < 0.02) return null; const o = Duo.at(S, 'actor', T), me = o && Math.abs(o.x - x) < 3; return { shade: (me ? (T > L.press ? 0.1 : 0.3) : 0.86) * d, rimL: me ? 0.55 * d : (T > L.press ? 0.1 : 0.55) * d, rimR: (me ? 0.75 : T > L.press ? 0.5 : 0) * d }; },
      back(q, T, S) { AE.dark(q, 1 - day(T), '7,4,16'); },
      mid: [
        // one of him left behind by every step: he stands there, lit from inside, and burns out
        { y: (T, S) => (T < L.press ? Duo.at(S, 'actor', T).y - 0.5 : -99), draw(q, T, S) { const m = at(S), v = View.of(S.a.actor); if (T < L.press) STEP5.slice(0, 4).forEach((s, k) => { const d = T - s - L.st * 0.3; if (d < 0 || d > 0.95) return; const st = left(v, k); Duo.blit(q, st, m.sx[k] + 1, m.sy[k], { col: '#ff8a3c', alpha: d < 0.14 ? 1 : 0 }); AE.ash(q, st, m.sx[k], m.sy[k], d < 0.12 ? 0.02 : clamp((d - 0.12) / 0.76, 0.02, 1), { wx: -34, wy: -34 }); }); } },
        { y: (T, S) => (S.enc ? at(S).y - 1 : -99), draw: (q, T, S) => four(q, T, S, -1) }, { y: (T, S) => (S.enc ? at(S).y + 0.6 : -99), draw: (q, T, S) => four(q, T, S, 1) },
      ],
      floor(q, T, S) {
        const m = at(S), o = Duo.at(S, 'actor', T); if (S.enc && T > L.hit) { AF.scorch(q, m.x, m.y + 1, 62, T - L.hit, 1.3, 5); AF.pool(q, m.x, m.y + 2, 110, Math.exp(-(T - L.hit) * 2.6)); } if (T > L.day + 0.2) return; const gone = clamp((T - L.day + 0.25) / 0.4, 0, 1);
        // the line his point leaves on the floor, cooling behind it
        const b = T < L.set + 0.1 ? Duo.blade(S, 'actor', T) : null, x1 = Math.min(b ? b[1][0] : 1e9, m.X - 26), x0 = m.hx - 30; if (x1 > x0 && T > L.walk) for (let x = Math.round(x0 + (x1 - x0) * gone); x < x1; x++) { const y = Math.round(lerp(m.hy, m.fy, clamp((x + 28 - m.hx) / (m.X - m.hx), 0, 1))) + 1, d = x1 - x; q.fillStyle = d < 8 ? LINE[3] : d < 34 ? LINE[2] : d < 100 ? LINE[1] : LINE[0]; q.fillRect(x, y, 1, 1); if (d < 60) q.fillRect(x, y + 1, 1, 1); }
        // the light of each step, where his foot came down
        STEP5.forEach((s, k) => { const d = T - s; if (d < 0 || d > 0.7) return; AF.pool(q, m.sx[k] + 12, m.sy[k] + 1, 16 + 26 * AF.out(d / 0.2), 0.8 * Math.exp(-d * 5)); });
      },
      front(q, T, S) {
        const m = at(S), v = View.of(S.a.actor);
        // the light runs up the blade: now
        if (T >= L.glint && T < L.press - 0.03) { const b = Duo.blade(S, 'actor', T); if (b) { const k = clamp((T - L.glint) / (L.press - L.glint - 0.1), 0, 1), x = Math.round(lerp(b[0][0], b[1][0], k)), y = Math.round(lerp(b[0][1], b[1][1], k)), r = Math.round(3 + 5 * k); fxLine(q, Math.round(b[0][0]), Math.round(b[0][1]), x, y, LINE[2]); q.fillStyle = LINE[2]; q.fillRect(x - r, y, r * 2 + 1, 1); q.fillRect(x, y - r, 1, r * 2 + 1); q.fillStyle = '#fff8e8'; q.fillRect(x - 1, y - 1, 3, 3); q.fillRect(x - (r >> 1), y, r, 1); q.fillRect(x, y - (r >> 1), 1, r); } }
        // five of him, one cut: each goes out into the next
        if (T >= L.press - 0.01 && T < L.gone[3]) {
          const e = T - L.press, y = m.fy, ty = y - 15, far = lerp(m.X, m.B, clamp((e + 0.02) / 0.045, 0, 1)), left = FIVE.findIndex((f, k) => T < L.gone[k]), a = lerp(m.X, m.B, FIVE[left][0]) - 10;
          for (const [w, c] of [[2, HOT[1]], [1, HOT[3]]]) Duo.poly(q, [[a, ty], [far + 26, ty - 1 - w], [far + 26, ty - 1 + w]], c); if (e < 0.12) Duo.poly(q, [[a, ty], [far + 26, ty - 2], [far + 26, ty + 1]], '#fff0d0');
          FIVE.forEach((f, k) => { const x = lerp(m.X, m.B, f[0]); if (x > far || T >= L.gone[k]) return; const last = L.gone[k] - T < 0.05; AE.copy(q, v, f[1], last ? x + 6 : x, y, last ? HOT : f[2], { rim: last ? '#fff0d0' : f[3] }); });
        }
      },
      over(q, T, S) {
        const m = at(S), cx = m.x, cy = S.mem.cy, ca = Math.cos(L.ang), sa = Math.sin(L.ang), P = d => [cx + ca * d, cy + sa * d], R = 420, [d, gap] = apart(T, S);
        if (T >= L.line && T < L.open) {          // the line, right across
          const k = clamp((T - L.line) / 0.09, 0, 1), a = P(-R), b = P(-R + 2 * R * k), hot = T - L.line < 0.16; fxLine(q, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), hot ? '#ffffff' : '#ffe6b8'); if (hot) fxLine(q, Math.round(a[0]), Math.round(a[1]) + 1, Math.round(b[0]), Math.round(b[1]) + 1, LINE[1]);
        }
        if (T >= L.open && (d > 0.3 || gap > 0.5)) AE.part(cx, cy, L.ang, d, gap, '#12040c');
        const e = T - L.open;
        if (e >= 0 && T < L.shut) {
          const g = AE.went(S, 0), a = P(-R), b = P(R), w = (g === 1 ? 46 : g > 0.5 ? 30 : 14), k = Math.exp(-Math.max(0, e - 0.05) * 9), W = w * k; AE.seam(q, a[0], a[1] + 1, b[0], b[1] + 1, (g === 1 ? 11 : 7) * clamp(e / 0.12, 0, 1) * clamp((L.shut - T) / 0.2, 0, 1), T, L.R.slice(0, 4), { seed: 4 });
          if (W > 3) AE.cut(q, a[0], a[1], b[0], b[1], W, L.R, { peak: 0.42, seed: 3 }); else fxLine(q, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), L.R[3]);
        }
        const c = T - fell(S), c1 = T - L.shut; if (c1 >= 0 && c1 < 0.6 && !S.a.target.down) { const c = c1, n = Math.round(34 * (1 - c / 0.6)), a = P(-n), b = P(n); Duo.poly(q, [a, P(0).map((u, i) => u + (i ? -2 : 0)), b, P(0).map((u, i) => u + (i ? 2 : 0))], c < 0.12 ? '#fff0d0' : c < 0.3 ? LINE[2] : LINE[1]); }
        if (S.a.target.down && T > fell(S)) {          // cut in two, for good: the top slides off it, and both burn away from the cut
          const v = View.of(S.a.target); if (!v || !v.st) return; const st = S.mem.last || (S.mem.last = DuoFoe.snap(v)), H = DuoFoe.halves(st, 0, cy - m.y, L.ang, { edge: '#ff8a3a', w: 2 }), f = clamp(c / 0.75, 0, 1); if (f >= 1) return; const o = S.J.at(m.i, T); q.save(); q.globalAlpha *= 1 - f ** 3; Duo.blit(q, H.dn, o.x, o.y); Duo.blit(q, H.up, o.x - ca * 30 * f, o.y - sa * 30 * f + 46 * f * f, { roll: -0.5 * f }); q.restore();
        }
      },
      stops: [[L.press + 0.03, 0.09], [L.open + 0.03, 0.13], [L.shut, 0.07]],
      shakes: [[L.open, 3, 0.4], [L.shut, 2.4, 0.25]], punch: [[L.press, 0.1, 0.25], [L.open, 0.09, 0.4]],
      glow(T, S) { const m = at(S); if (T > L.press && T < L.gone[3]) return [[lerp(m.X, m.B, 0.6), m.fy - 24, 70, [255, 110, 50], 0.1]]; if (T > L.open && T < L.shut) return [[m.x, S.mem.cy, 120, [255, 100, 50], 0.12 * Math.exp(-(T - L.open) * 2.5)]]; return null; },
      snd: [[L.set + 0.02, 'spSet'], [L.coil, 'spHush'], [L.glint, 'spGlint'], [L.press - 0.03, 'spCut'], ...L.gone.map((t, i) => [t, 'spTick', { i }]), [L.line, 'spLine'], [L.open, 'spOpen'], [L.shut - 0.1, 'spFlick'], [L.shut, 'spShut'], [L.home, 'hop'], [L.land, 'step']],
      tick(S, T) { S.mem.step.forEach((s, k) => { const id = 'st' + k; if (T >= s - 0.012 && !S.done.has(id)) { S.done.add(id); Sfx.play('spStep', 0, { k }); } }); },
    },
  });
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a heel on the floor in a place that's getting quieter: each one a little closer
  spStep(S, t, a) { const k = (a && a.k) || 0, g = 0.75 + 0.07 * k; S.burst(t, { dur: 0.03, f: 1700 + 90 * k, q: 1.4, gain: 0.16 * g }); S.thump(t, { f0: 150, f1: 62, dur: 0.09, gain: 0.24 * g }); S.burst(t + 0.018, { dur: 0.05, f: 620, f1: 240, type: 'lowpass', gain: 0.14 * g }); },
  spSet(S, t) { S.scrape(t, { dur: 0.2, f0: 1500, f1: 500, gain: 0.1, flutter: 40, peak: 0.1 }); S.thump(t, { f0: 110, f1: 45, dur: 0.16, gain: 0.26 }); },
  // everything drawn out of the air
  spHush(S, t) { S.noise(t, 0.42, { filter: 'lowpass', f0: 1500, f1: 120, gain: 0.1, attack: 0.02 }); S.tone(t, 0.42, { type: 'sine', f0: 96, f1: 46, gain: 0.2, attack: 0.05 }); },
  spGlint(S, t) { S.ring(t, { f: 2093, dur: 0.34, gain: 0.03, parts: [1, 2.76, 5.4] }); S.swish(t, { dur: 0.26, f0: 2600, fp: 8200, f1: 7800, q: 5, gain: 0.03, peak: 0.9, pan: 0.4 }); },
  // the cut itself: dry, thin and over at once
  spCut(S, t) { S.burst(t, { dur: 0.014, f: 7200, type: 'highpass', gain: 0.32, air: 0 }); S.swish(t, { dur: 0.09, f0: 5200, fp: 9000, f1: 2400, q: 1.2, gain: 0.2, peak: 0.2, pan: 0.8 }); S.ring(t + 0.02, { f: 1760, dur: 1.1, gain: 0.035, parts: [1, 2.76, 5.4, 8.93] }); },
  spTick(S, t, a) { const i = (a && a.i) || 0; S.ring(t, { f: [1175, 1319, 1568, 2093][i], dur: 0.2, gain: 0.04, parts: [1, 3.01] }); S.burst(t, { dur: 0.012, f: 4200, q: 2, gain: 0.07, air: 0 }); },
  spLine(S, t) { S.swish(t, { dur: 0.13, f0: 6500, fp: 9500, f1: 8000, q: 6, gain: 0.08, peak: 0.7, pan: 0.9 }); S.ring(t + 0.05, { f: 3136, dur: 0.5, gain: 0.03, parts: [1, 1.5, 2.76] }); },
  // the picture coming apart: a crack, the bottom dropping out, a long tear and the fire in it
  spOpen(S, t) {
    S.burst(t, { dur: 0.03, f: 3400, type: 'highpass', gain: 0.36 }); S.thump(t, { f0: 118, f1: 26, dur: 0.8, gain: 0.5 }); S.burst(t, { dur: 0.5, f: 900, f1: 90, type: 'lowpass', gain: 0.4 });
    S.scrape(t + 0.01, { dur: 0.6, f0: 2600, f1: 420, q: 1.6, gain: 0.14, flutter: 34, peak: 0.1 }); S.noise(t + 0.03, 0.8, { filter: 'bandpass', f0: 700, f1: 260, q: 0.7, gain: 0.16, attack: 0.04 }); S.ring(t, { f: 392, dur: 1.2, gain: 0.05, parts: [1, 2.76, 5.4] });
  },
  // four cuts at once, and the fire in all of them
  spFour(S, t) { for (let i = 0; i < 4; i++) S.swish(t + i * 0.012, { dur: 0.13, f0: 1500 + 500 * i, fp: 6200 + 700 * i, f1: 1900, q: 1.2, gain: 0.14, peak: 0.25, pan: i % 2 ? 0.7 : -0.7 }); S.burst(t + 0.03, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.34 }); S.thump(t + 0.03, { f0: 160, f1: 26, dur: 0.8, gain: 0.62 }); S.burst(t + 0.04, { dur: 0.6, f: 1700, f1: 120, type: 'lowpass', gain: 0.44 }); S.noise(t + 0.06, 0.9, { filter: 'bandpass', f0: 1000, f1: 260, q: 0.5, gain: 0.26, attack: 0.03 }); S.ring(t + 0.03, { f: 440, dur: 1.2, gain: 0.05, parts: [1, 1.5, 2.76, 5.4] }); },
  spFlick(S, t) { S.swish(t, { dur: 0.12, f0: 900, fp: 5200, f1: 3000, q: 1.8, gain: 0.12, peak: 0.6, pan: 0.4 }); },
  spShut(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 88, f1: 30, dur: 0.4, gain: 0.42 }); S.burst(t, { dur: 0.2, f: 600, f1: 120, type: 'lowpass', gain: 0.3 }); S.ring(t, { f: 523, dur: 0.6, gain: 0.03, parts: [1, 2.76] }); },
});
