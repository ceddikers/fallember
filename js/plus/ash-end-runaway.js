'use strict';
// RUNAWAY BLADE (level 33, docs/plan/91-every-move-again-ash.md). He throws his sword away and spends the rest of it getting it back.
// It spins so fast it's a disc of fire, and it bites into the enemy and stays there, sawing. He's already running, with nothing in his hands, and puts his
// boot in it: out through the enemy's back it goes, and up. Up after it, off the enemy's chest. He catches it upside down, hangs there for as long as a breath,
// and comes down over and over with it, a wheel with him in the middle. It goes through the enemy and into the floor.
// Every press clean, and there's one more: he tears it up out of the floor and lets it go again, straight up through them, turns his back, and holds a hand
// out. It comes back to him by itself.
const AE_RUN = { wind: 0.26, throw: 0.62, bite: 0.84, run: 0.78, leap: 1.42, kick: 1.66, off: 1.88, catch: 2.56, turn: 2.86, land: 3.6, out: 4.06, home: 4.16, back: 4.6, finish: 4.9, hits: [0.84, 1.12, 1.38], grip: 4.2, rip: 4.5, hit: 4.56, top: 5.1, own: 5.72, off2: 6.1, back2: 6.52 };
{
  const L = AE_RUN, SAW = ['#1c060c', '#4c0c16', '#9c1e18', '#dc4a1c', '#ff9a34', '#fff0c4'], CUT = ['#12040c', '#3c0a16', '#8c1a1c', '#ff8c30', '#fff0c8'], LOW = ['#3c0a14', '#8c1c18', '#e0501e', '#ffb04c'], SPIT = ['#6a1418', '#c83418', '#ff7c2a', '#ffc860', '#fff6d8'], FLOOR = ['#2a0810', '#7a1a18', '#d8481c', '#ffa040'];
  const m_ = S => S.mem.rb, pos = (S, T) => {          // where the sword is while he hasn't got it: [x, y, how big a disc, angle, how hot]
    const m = m_(S); if (T < L.throw || T >= L.catch) return null; const spin = -(T - L.throw) * 58;
    if (T < L.bite) { const k = (T - L.throw) / (L.bite - L.throw); return [lerp(m.from[0], m.in0, k), lerp(m.from[1], m.cy, k) - 7 * Math.sin(Math.PI * k), lerp(9, 22, Math.min(1, k * 1.5)), spin, 1]; }
    if (T < L.kick) { const k = (T - L.bite) / (L.kick - L.bite), f = Math.floor(T * 60); return [lerp(m.in0, m.in1, k) + (f % 2 ? 1 : -1), m.cy + (f % 3 ? 0 : 1), 22 + (f % 4 < 2 ? 1 : 0), spin, 1]; }
    const k = (T - L.kick) / (L.catch - L.kick), e = 1 - (1 - k) ** 2.1, x = m.ex + 26 + 34 * Math.sin(Math.PI * Math.min(1, k * 1.04)) * (1 - 0.35 * k) - 20 * k * k, y = lerp(m.cy, m.top - 30, e), t = T - L.kick;
    return [x, y, 22 * clamp(1 - (k - 0.12) / 0.4, 0, 1), -(58 * (L.kick - L.throw)) - 11 * (1 - Math.exp(-t * 5)) - 7.5 * t, clamp(1.1 - k, 0.25, 1)];
  };
  // (the extra hit) the sword let go of again: straight up through them and out of the picture, and down behind his back into his hand
  const up2 = (S, T) => {
    const m = m_(S); if (T < L.rip || T >= L.own) return null; const t = T - L.rip; if (T < L.top) { const k = t / (L.top - L.rip), e = 1 - (1 - k) ** 1.7; return [m.ex - 9 + 8 * e, m.y - 10 - 330 * e, lerp(15, 25, Math.min(1, k * 3)), -t * 46, 1]; }
    const k = (T - L.top) / (L.own - L.top), b = Duo.blade(S, 'actor', L.own - 0.02), h = b ? b[0] : [m.ex - 40, m.y - 44]; return [lerp(m.ex - 20, h[0], k), lerp(m.y - 330, h[1] - 6, k * k * 0.6 + k * 0.4), 22 * clamp(1 - (k - 0.45) / 0.3, 0, 1), -(L.top - L.rip) * 46 - 26 * (1 - (1 - k) ** 1.6), lerp(0.8, 0.2, k)];
  };
  const rise = (q, T, S, side) => {
    const m = m_(S), d = T - L.rip; if (d < 0 || d > 1.2) return; const tall = m.foe.tall, W = clamp((View.artOf(S.foes[m.i]).front || 24) * 1.25, 32, 84), H = Math.max(150, tall + 90), k = AF.life(d, 0.1, 0.28, 0.95), v = View.of(S.foes[m.i]);
    if (side > 0 && v && d > 0.03) { AF.heat(q, v, 0.95 * k); if (d < 0.5) AF.wound(q, v, -5, -tall * 0.5, -1.5, Math.exp(-Math.max(0, d - 0.06) * 7), 8); }
    AF.ring(q, 'rnR', T, side, { x: m.ex + 7, y: m.y + 1, rx: W * (0.75 + 0.35 * AF.out(d / 0.3)), ry: W * 0.26, h: H * (0.25 + 0.75 * AF.out(d / 0.2)), k, spin: 1.6, taper: 0.55, near: 0.46, twist: 0.02, gaps: 0.06, seed: 3 });
    if (side > 0) AF.swipe(q, 'rnS', T, AF.line([m.ex - 8, m.y + 5], [m.ex + 10, m.y - H - 70], 7, 18, 0), 15, { to: clamp((d + 0.03) / 0.13, 0.1, 1), from: 0.8 * AF.s01((d - 0.16) / 0.3), age: Math.max(0, d - 0.12), life: 0.42, hot: -1, licks: 16, seed: 4, peak: 0.7 });
  };
  AE.film('runawayBlade', {
    // where to press: on him as he draws it back, on the sword stuck in them, on the sword up there, and on him, in the middle of the wheel
    cues: { 0: (S, T) => { const b = Duo.blade(S, 'actor', T), o = Duo.at(S, 'actor', T); return b ? [lerp(b[0][0], b[1][0], 0.35), lerp(b[0][1], b[1][1], 0.35)] : [o.x, o.y - 30]; }, 4: S => { const m = m_(S); return [m.in1 - 4, m.cy]; }, 5: { lead: 0.86, at: (S, T) => { const p = pos(S, Math.min(T, L.catch - 0.01)) || [m_(S).ex + 6, m_(S).top - 30]; return [p[0], p[1]]; } }, 6: (S, T) => { const o = Duo.at(S, 'actor', T); return [o.x, o.y - o.up - 18]; } },
    times: [L.throw, ...L.hits, L.kick, L.catch, L.land], finish: L.finish, bladeOff: [[L.throw, L.catch]], slow: [[L.catch + 0.02, 0.14, 0.45]],
    shots: [
      [0, A => [Duo.at(PairScene.S, 'actor', 0.2).x + 22, FIGHT_Y - 34], 1.75, 0],
      [L.throw - 0.03, () => { const m = m_(PairScene.S); return [lerp(m.hx, m.ex, 0.56), FIGHT_Y - 44]; }, 1.45, 0.2],
      [L.bite + 0.12, 'actor', 1.8, 0.3, 0.02, { dx: 46, dy: -4 }],
      [L.leap - 0.04, () => { const m = m_(PairScene.S); return [m.ex - 14, m.cy + 4]; }, 2.0, 0.22, 0.05],
      [L.kick + 0.12, (A, T) => { const S = PairScene.S, o = Duo.at(S, 'actor', T), p = pos(S, T); return [p ? (o.x + p[0]) / 2 : o.x, o.y - o.up - 34]; }, 1.62, 0.26],
      [L.catch - 0.04, (A, T) => { const o = Duo.at(PairScene.S, 'actor', T); return [o.x - 8, o.y - o.up - 46]; }, 2.2, 0.1, 0.05],
      [L.turn + 0.04, () => { const m = m_(PairScene.S); return [m.ex - 8, FIGHT_Y - 84]; }, 1.5, 0.2],
      [L.land + 0.02, () => { const m = m_(PairScene.S); return [m.ex - 8, FIGHT_Y - 40]; }, 1.72, 0.16, 0.03],
      [L.out, () => { const m = m_(PairScene.S); return [m.ex - 60, FIGHT_Y - 46]; }, 1.35, 0.4],
    ],
    encore: {
      from: 3.98, hit: L.hit, more: 1.9, bladeOff: [[L.rip, L.own]], slow: [[L.hit + 0.03, 0.2, 0.4]],
      shots: [[3.98, () => { const m = m_(PairScene.S); return [m.ex - 14, FIGHT_Y - 36]; }, 1.9, 0.22, 0.12], [L.rip - 0.02, () => { const m = m_(PairScene.S); return [m.ex - 10, FIGHT_Y - 84]; }, 1.45, 0.14], [L.top - 0.12, () => { const m = m_(PairScene.S); return [m.ex - 16, FIGHT_Y - 52]; }, 1.85, 0.34, 0.03], [L.off2, () => { const m = m_(PairScene.S); return [m.ex - 60, FIGHT_Y - 46]; }, 1.35, 0.4]],
      go(S, api, J) {
        const m = m_(S), i = m.i, x = m.ex - 27; J.pop(i, L.hit, { h: 62, t: 0.4, dx: 4, spin: 0 }); J.stand(i, L.off2 - 0.1, 0.42, true); DuoFoe.act(S, i, L.hit, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.off2 - 0.1, 'free', { blend: 0.24 });
        return { actor: [[L.rip + 0.3, x, m.y], [L.rip + 0.34, x, m.y, 'lin', 0, true], [L.off2, x, m.y, 'lin', 0, true], [L.off2 + 0.02, x, m.y, 'lin', 0, null], [L.back2, m.hx, m.hy, 'arc52']],
          poses: [[L.grip, 'rbGrip', 0.18, 'out'], [L.rip - 0.05, 'rbGrip', 0.05], [L.rip + 0.03, 'rbRip', 0.08, 'in'], [L.rip + 0.22, 'rbRip', 0.05], [L.rip + 0.44, 'rbAway', 0.2, 'io'], [L.own - 0.4, 'rbAway', 0.05], [L.own - 0.18, 'rbOpen', 0.2, 'io'], [L.own - 0.02, 'rbOpen', 0.05], [L.own + 0.07, 'rbTaken', 0.08, 'out'], [L.off2, 'rbTaken', 0.1], [L.off2 + 0.12, 'hop', 0.1], [L.back2 - 0.02, 'hop', 0.1], [L.back2 + 0.1, 'home', 0.12]] };
      },
      floor(q, T, S) { const m = m_(S), d = T - L.rip; if (d < 0) return; AF.scorch(q, m.ex - 4, m.y + 1, 58, d, 1.7, 4); AF.pool(q, m.ex, m.y + 2, 96, Math.exp(-d * 2.4)); },
      // up through them: a wall of its fire as tall as it flies, cut in half by the thing that made it. Behind them, then in front
      mid: [{ y: (T, S) => S.foes[m_(S).i].y - 1, draw: (q, T, S) => rise(q, T, S, -1) }, { y: (T, S) => S.foes[m_(S).i].y + 0.6, draw: (q, T, S) => rise(q, T, S, 1) }],
      front(q, T, S) {
        const m = m_(S), v = View.of(S.a.actor), p = up2(S, T); if (!p || !v) return; const [x, y, r0, a, hot] = p, F = t => { const s = up2(S, Math.max(L.rip, t)); return s ? [s[0], s[1]] : null; };
        AE.wake(q, F, T, T < L.top ? 0.16 : 0.1, r0 * (T < L.top ? 1.3 : 0.7) + 5, hot > 0.6 ? LOW : LOW.slice(0, 3)); if (r0 > 4) AE.disc(q, x, y, r0, a, SAW, { dir: -1, k: hot, seed: 6 }); if (r0 < 15) AE.blade(q, v, x, y, a, { about: 0.42 });
      },
      glow(T, S) { const m = m_(S), p = up2(S, T), d = T - L.hit, G = []; if (p) G.push([p[0], p[1], 56, [255, 110, 50], 0.12 * p[4]]); if (d > -0.05 && d < 0.9) G.push([m.ex, m.y - 60, 120, [255, 110, 50], 0.2 * Math.exp(-Math.max(0, d) * 3.4)]); return G; },
      stops: [[L.hit + 0.01, 0.14]], shakes: [[L.rip, 3, 0.2], [L.hit, 5, 0.4], [L.own, 1, 0.12]], punch: [[L.hit, 0.1, 0.3]],
      snd: [[L.grip - 0.12, 'rnDraw'], [L.rip - 0.02, 'rnThrow'], [L.hit, 'rnUp'], [L.top - 0.06, 'rnRise'], [L.own - 0.42, 'rnFall'], [L.own, 'rnCatch'], [L.off2, 'hop'], [L.back2, 'step']],
    },
    kit: {
      setup(S, api, J) {
        const i = AE.main(S), [ex, ey] = api.foe(i), [hx, hy] = api.home.actor, F = J.of(i), H = clamp(F.tall * 0.46, 22, 58), y = hy + (ey - hy) * 0.9 + 1, K = ex - 33, up = Math.max(4, H - 23), U = clamp(H + 104, 126, 168);
        S.mem.rb = { i, ex, ey, hx, hy, y, H, cy: ey - H, in0: ex - 27, in1: ex - 18, K, up, U, top: y - U, from: [hx + 36, hy - 27], foe: F };
        J.to(i, L.bite, { x: ex + 7, t: L.kick - L.bite, ease: 'lin', then: 'rest' }); J.to(i, L.kick + 0.02, { x: ex + 17, t: 0.16, ease: 'out', then: 'rest' }); J.to(i, L.land - 0.4, { x: ex + 5, t: 0.36, ease: 'io', hit: false, then: 'rest' }); J.pop(i, L.land + 0.03, { h: 24, t: 0.17, dx: 13, spin: 0 }); J.to(i, L.land + 0.36, { x: ex + 15, t: 0.05, hit: false, then: 'rest' }); J.stand(i, L.out + 0.1, 0.42, true);
        DuoFoe.act(S, i, L.bite, 'hurt', { k: 0.8, shake: 1.6 }); DuoFoe.act(S, i, L.kick, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.land, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.land + 1.0, 'free', { blend: 0.24 });
        return { actor: [[0, hx, hy], [L.throw - 0.05, hx - 5, hy, 'io'], [L.throw + 0.04, hx + 12, hy, 'out'], [L.run, hx + 14, hy], [L.leap, K - 40, y, 'lin'], [L.kick, K, y, 'lin', up], [L.off - 0.04, K + 5, y, 'out', up], [L.catch, ex + 4, y, 'out', U], [L.turn, ex + 1, y, 'lin', U + 5], [L.land, ex - 27, y, 'in', 0], [L.home, ex - 27, y], [L.back, hx, hy, 'arc52']] };
      },
      poses: { actor: S => {
        const m = m_(S), K = [[0, 'home', 0.01], [L.wind, 'rbWind', 0.18, 'out'], [L.throw - 0.07, 'rbWind2', 0.18], [L.throw - 0.02, 'rbWhip', 0.05, 'in'], [L.throw + 0.03, 'rbThrow', 0.05, 'lin'], [L.run - 0.02, 'rbThrow', 0.05]], n = Math.max(3, Math.round((m.K - 40 - m.hx - 14) / 30)), dt = (L.leap - L.run) / n, R = ['rbRunA', 'rbRunA2', 'rbRunB', 'rbRunB2'];
        for (let i = 0; i < n * 2; i++) K.push([L.run + dt * (i + 1) / 2, R[(i + 1) % 4], dt / 2, 'lin']); K.pop();
        K.push([L.leap + 0.08, 'rbTuck', 0.09, 'out'], [L.kick - 0.045, 'rbTuck', 0.05], [L.kick, 'rbKick', 0.045, 'in'], [L.kick + 0.1, 'rbKick', 0.05], [L.off - 0.02, 'rbStep', 0.1], [L.off + 0.12, 'rbUp', 0.12, 'out'], [L.catch - 0.16, 'rbUp', 0.05], [L.catch, 'rbCatch', 0.15, 'in'], [L.turn - 0.02, 'rbHang', 0.18, 'out'], [L.turn + 0.06, 'rbCoil', 0.08, 'in'], [L.land - 0.03, 'rbSpun', L.land - L.turn - 0.09, 'lin'], [L.land - 0.02, 'rbLand', 0.001], [L.out - 0.1, 'rbHeld', 0.2], [L.home - 0.02, 'rbPull', 0.12], [L.home + 0.1, 'hop', 0.1], [L.back - 0.02, 'hop', 0.1], [L.back + 0.1, 'home', 0.12]); return K; } },
      lit(T, x) { const k = T > L.catch - 0.05 && T < L.land ? 0.45 * clamp((T - L.catch + 0.05) / 0.12, 0, 1) * clamp((L.land - T) / 0.1, 0, 1) : 0; const o = Duo.at(Duo.live(), 'actor', T); return k ? { shade: o && Math.abs(o.x - x) < 3 ? 0.05 : k, rimL: o && Math.abs(o.x - x) < 3 ? 1.2 * k : 0, rimR: 0 } : null; },
      back(q, T, S) { const k = clamp((T - L.catch + 0.05) / 0.1, 0, 1) * clamp((L.land + 0.05 - T) / 0.12, 0, 1); AE.dark(q, 0.78 * k, '12,4,16'); },
      floor(q, T, S) {
        const m = m_(S), d = T - L.land; if (d < 0 || d > 0.95) return; const k = clamp(d / 0.09, 0, 1), f = 1 - clamp((d - 0.3) / 0.6, 0, 1); if (typeof Duo.rupture === 'function') Duo.rupture(q, m.ex - 6, m.y + 1, 46 * k, clamp(d / 0.1, 0, 1), f > 0.55 ? ['#12060c', '#c8401c', '#ffb04c'] : ['#12060c', '#4c121a', '#8c2418'], 7);
        const g = AE.went(S, 6), s = clamp(d / 0.12, 0, 1), h = (g === 1 ? 40 : 22) * s * (1 - clamp((d - 0.18) / 0.6, 0, 1)); AE.seam(q, m.ex - 8 - 84 * s, m.y + 1, m.ex - 6 + 96 * s, m.y + 1, h, T, FLOOR, { seed: 9 });
      },
      front(q, T, S) {
        const m = m_(S), v = View.of(S.a.actor), p = pos(S, T);
        if (p) {
          const [x, y, r, a, hot] = p, F = t => { const s = pos(S, Math.max(L.throw, t)); return s ? [s[0], s[1]] : null; };
          if (T < L.bite) AE.wake(q, F, T, 0.1, r * 1.1, LOW.slice(0, 3)); if (T > L.kick + 0.05) AE.wake(q, F, Math.max(T, L.kick), Math.min(0.26, T - L.kick), 15 * hot + 4, hot > 0.6 ? LOW : LOW.slice(0, 3));
          if (r > 3) AE.disc(q, x, y, r, a, SAW, { dir: -1, k: hot, open: T > L.kick ? 0.5 * clamp(1 - r / 22, 0, 1) : 0 });
          if (r < 14 || T < L.throw + 0.04) { for (const [b, c] of [[0.75, '#5a1218'], [0.4, '#c8381c']]) AE.blade(q, v, x, y, a + b, { about: 0.42, col: c }); AE.blade(q, v, x, y, a, { about: 0.42 }); }
          if (T >= L.bite && T < L.kick) { const e = T - L.bite, g = Math.min(1, e / 0.08), hit = L.hits.some(h => T >= h && T < h + 0.07) ? 1.25 : 1; AE.spray(q, m.in0 + 15, y - 4, -2.42 + 0.12 * Math.sin(T * 31), 78 * g * hit, 0.42, T, SPIT, { g: 0.25, seed: 3 }); q.fillStyle = '#fffbe8'; const X = Math.round(x + r * 0.62); for (let i = -9; i <= 9; i++) q.fillRect(X + Math.round(6 - i * i * 0.075), Math.round(y) + i, 3, 1); }
        }
        // his boot goes in, and it goes out through the back
        const e = T - L.kick; if (e >= 0 && e < 0.3) { const g = AE.went(S, 4), w = (g === 1 ? 30 : 20) * Math.exp(-e * 8); AE.cut(q, m.ex - 34, m.cy + 5, m.ex + 118, m.cy - 9, w, CUT, { peak: 0.52, eat: clamp((e - 0.07) / 0.22, 0, 1), seed: 2 }); AE.spray(q, m.ex + 16, m.cy - 2, -0.22, 104 * Math.min(1, e / 0.06), 0.36, T, SPIT.slice(0, Math.max(2, 5 - Math.floor(e * 14))), { g: 0.3, seed: 8 }); }
        const o = Duo.at(S, 'actor', T), c = T - L.catch;
        // got it: the light runs down the blade, and the blade burns
        if (c >= 0 && T < L.turn + 0.05) { const b = Duo.blade(S, 'actor', T); if (b) { const A = Math.atan2(b[1][1] - b[0][1], b[1][0] - b[0][0]), g = AE.went(S, 5), n = (g === 1 ? 62 : g > 0.5 ? 44 : 20) * clamp(c / 0.07, 0.2, 1), z = Math.exp(-c * 7); AE.cut(q, b[0][0], b[0][1], b[0][0] + Math.cos(A) * n, b[0][1] + Math.sin(A) * n, 5 + 5 * z, CUT, { peak: 0.4, seed: Math.floor(T * 20), up: false }); if (c < 0.09) { q.fillStyle = '#fff8e0'; const X = Math.round(b[0][0]), Y = Math.round(b[0][1]), s = c < 0.045 ? 15 : 8; q.fillRect(X - s, Y, s * 2 + 1, 1); q.fillRect(X, Y - s, 1, s * 2 + 1); q.fillRect(X - (s >> 1), Y - 1, s, 3); q.fillRect(X - 1, Y - (s >> 1), 3, s); } } }
        if (T >= L.turn + 0.04 && T < L.land) { const k = (T - L.turn - 0.04) / (L.land - L.turn - 0.04), r = lerp(26, 44, Math.min(1, k * 1.6)), cy = o.y - o.up - 18, f = t => { const s = Duo.at(S, 'actor', Math.max(L.turn, t)); return [s.x, s.y - s.up - 18]; }; if (k > 0.35) AE.wake(q, t => { const p = f(t); return [p[0], p[1] - r * 0.86]; }, T, 0.14, r * 1.25, LOW.slice(0, 3)); AE.disc(q, o.x, cy, r, (T - L.turn) * 27, SAW, { dir: 1, hole: 0.62, seed: 4 }); }
        // through it and into the floor
        const d = T - L.land; if (d >= 0 && d < 0.75) {
          const g = AE.went(S, 6), w = (g === 1 ? 34 : g > 0.5 ? 26 : 16) * Math.exp(-Math.max(0, d - 0.05) * 5); if (d < 0.32) AE.cut(q, m.ex + 34, m.y - m.H - 150, m.ex - 14, m.y + 6, w, CUT, { peak: 0.6, eat: clamp((d - 0.1) / 0.24, 0, 1), seed: 5 });
        }
      },
      over(q, T, S) { const b = T > L.land && T < L.out ? Duo.blade(S, 'actor', T) : null; if (!b) return; const c = clamp((T - L.land) / 0.4, 0, 1); fxLine(q, Math.round(b[0][0] + 3), Math.round(b[0][1]), Math.round(b[1][0]), Math.round(b[1][1]), c < 0.3 ? '#fff0c4' : c < 0.65 ? '#ffa03a' : '#c8381c'); },
      stops: [[L.bite, 0.05], [L.kick + 0.01, 0.11], [L.catch + 0.01, 0.05], [L.land + 0.01, 0.13]],
      shakes: [[L.bite, 1.4, L.kick - L.bite], [L.kick, 2.6, 0.22], [L.land, 4, 0.4]], punch: [[L.kick, 0.08, 0.2], [L.land, 0.1, 0.3]],
      glow(T, S) { const m = m_(S), p = pos(S, T); if (p) return [[p[0], p[1], 46, [255, 110, 50], 0.1 * p[4]]]; const o = Duo.at(S, 'actor', T); if (T < L.catch || T > L.land + 0.6) return null; return T < L.land ? [[o.x, o.y - o.up - 22, 64, [255, 110, 50], T < L.turn ? 0.05 : 0.12]] : [[m.ex - 8, m.y - 30, 90, [255, 100, 50], 0.14 * Math.exp(-(T - L.land) * 4)]]; },
      snd: [[0.1, 'rnDraw'], [L.throw - 0.03, 'rnThrow'], [L.bite, 'rnSaw'], [L.run + 0.05, 'step'], [L.run + 0.2, 'step'], [L.run + 0.35, 'step'], [L.leap, 'hop'], [L.kick, 'rnKick'], [L.kick + 0.1, 'rnRise'], [L.off, 'hop'], [L.catch, 'rnCatch'], [L.turn + 0.02, 'rnFall'], [L.land, 'rnLand'], [L.home, 'hop'], [L.back, 'step']],
    },
  });
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  rnDraw(S, t) { S.swish(t, { dur: 0.28, f0: 380, fp: 1500, f1: 900, q: 1.2, gain: 0.09, peak: 0.7, pan: -0.3 }); S.noise(t + 0.12, 0.34, { filter: 'bandpass', f0: 300, f1: 900, q: 0.8, gain: 0.09, attack: 0.2 }); },
  // off it goes: a crack of the arm, then the first turns of it going away
  rnThrow(S, t) { S.swish(t, { dur: 0.16, f0: 700, fp: 4600, f1: 1500, q: 1.1, gain: 0.26, peak: 0.25, pan: 0.6 }); S.burst(t + 0.02, { dur: 0.05, f: 2400, q: 0.9, gain: 0.18 }); for (let i = 0; i < 4; i++) S.swish(t + 0.05 + i * 0.045, { dur: 0.05, f0: 900, fp: 2600, f1: 1000, q: 2, gain: 0.13, peak: 0.5, pan: 0.2 * i }); S.noise(t + 0.02, 0.24, { filter: 'bandpass', f0: 420, f1: 1300, q: 0.7, gain: 0.14, attack: 0.03 }); },
  // a saw going into something hard
  rnSaw(S, t) {
    S.burst(t, { dur: 0.05, f: 2800, q: 0.8, gain: 0.3 }); S.thump(t, { f0: 160, f1: 60, dur: 0.12, gain: 0.3 }); S.scrape(t, { dur: 0.72, f0: 2100, f1: 3400, q: 2.2, gain: 0.17, flutter: 58, peak: 0.6 }); S.scrape(t + 0.02, { dur: 0.7, f0: 640, f1: 900, q: 1.5, gain: 0.12, flutter: 29, peak: 0.5 });
    S.tone(t, 0.7, { type: 'sawtooth', f0: 92, f1: 124, gain: 0.05, attack: 0.02 }); for (const k of [0.26, 0.5]) S.burst(t + k, { dur: 0.06, f: 3300, q: 1, gain: 0.17 });
  },
  rnKick(S, t) { S.thump(t, { f0: 210, f1: 48, dur: 0.24, gain: 0.52 }); S.burst(t, { dur: 0.04, f: 1500, q: 0.7, gain: 0.34 }); S.ring(t, { f: 740, dur: 0.5, gain: 0.08, parts: [1, 2.76, 5.4] }); S.swish(t + 0.03, { dur: 0.2, f0: 1500, fp: 6000, f1: 2200, q: 1, gain: 0.22, peak: 0.3, pan: 0.7 }); S.burst(t + 0.03, { dur: 0.3, f: 900, f1: 160, type: 'lowpass', gain: 0.24 }); },
  // round and round, further apart each time
  rnRise(S, t) { let u = 0; for (let i = 0; i < 8; i++) { S.swish(t + u, { dur: 0.09 + 0.014 * i, f0: 1300 + 90 * i, fp: 3000 + 160 * i, f1: 1200, q: 2.4, gain: 0.1 - 0.008 * i, peak: 0.5, pan: 0.3 }); u += 0.062 + 0.016 * i; } },
  rnCatch(S, t) { S.burst(t, { dur: 0.03, f: 1900, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 240, f1: 110, dur: 0.07, gain: 0.26 }); S.ring(t + 0.01, { f: 1568, dur: 0.7, gain: 0.05, parts: [1, 2.76, 5.4] }); S.noise(t + 0.03, 0.34, { filter: 'bandpass', f0: 500, f1: 1500, q: 0.7, gain: 0.13, attack: 0.05 }); },
  rnFall(S, t) { let u = 0; for (let i = 0; i < 7; i++) { S.swish(t + u, { dur: 0.1, f0: 700 + 100 * i, fp: 2200 + 360 * i, f1: 800, q: 1.6, gain: 0.11 + 0.017 * i, peak: 0.5, pan: i % 2 ? 0.2 : -0.2 }); u += 0.118 - 0.005 * i; } S.noise(t, 0.7, { filter: 'bandpass', f0: 380, f1: 1700, q: 0.6, gain: 0.18, attack: 0.6 }); },
  // up through them: the floor lets go, then one long tear
  rnUp(S, t) { S.thump(t, { f0: 180, f1: 34, dur: 0.5, gain: 0.58 }); S.burst(t, { dur: 0.05, f: 2600, q: 0.7, gain: 0.32 }); S.scrape(t, { dur: 0.42, f0: 900, f1: 3800, q: 1.8, gain: 0.2, flutter: 46, peak: 0.4 }); S.burst(t + 0.02, { dur: 0.7, f: 500, f1: 1500, type: 'lowpass', gain: 0.4 }); S.noise(t + 0.03, 0.9, { filter: 'bandpass', f0: 420, f1: 1400, q: 0.5, gain: 0.22, attack: 0.06 }); },
  rnLand(S, t) { S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.34 }); S.thump(t, { f0: 150, f1: 30, dur: 0.6, gain: 0.6 }); S.burst(t, { dur: 0.42, f: 1200, f1: 110, type: 'lowpass', gain: 0.42 }); S.ring(t, { f: 494, dur: 0.9, gain: 0.06, parts: [1, 2.76, 5.4] }); S.debris(t + 0.05, 6, 0.4, 900, 3200, 0.08); S.noise(t + 0.04, 0.6, { filter: 'bandpass', f0: 900, f1: 300, q: 0.6, gain: 0.16, attack: 0.03 }); },
});
