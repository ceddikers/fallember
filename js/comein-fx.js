'use strict';
// Nobody sits out, on the screen (js/comein.js has the rules; plan 78 section 3.4, 2026-12-25): the way each of them comes in, one new shape for each hit, how
// the fallen get off the stage, and what the menu says.
//   Simon, Fashionably Late: skates in on a long curve, jumps, turns in the air and comes down cutting; glides on past it, and home backwards.
//   Tess, On the Run: runs in, drops into a long slide on one knee with the bow already drawn, lets go before she has stopped, hops back.
//   Sophie, Catch!: comes skipping in with a ball of light over her head that is much too big for her, and throws it.
//   Celestia, Coming Through: running flat out, goes right round with the lantern held out, and bounces off.
// The body's way over the stage is CiFx.path (View.posHook); the legs run by CiFx.legs. Loaded after boost.js and comein.js.
if (typeof document !== 'undefined' && typeof View !== 'undefined') (function comeInFx() {
  const OFF = -46, k01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1), mix = (a, b, k) => a + (b - a) * k, still = v => ({ x: v.u.x, y: v.u.y, up: 0, run: 0, flip: null });

  const PATH = {
    // T: seconds in. B: when the hit lands. h: home, e: the enemy, d: which way
    inDuelist(T, B, h, e, d) {
      const hit = e.x - d * e.far, far = hit - d * 72, past = e.x + d * 44, low = e.y + 17, y1 = e.y + 5;
      if (T < B - 0.34) { const k = k01(T, 0, B - 0.34); return { x: mix(OFF, far, Math.pow(k, 0.92)), y: mix(h.y, y1, smooth(k)) + 11 * Math.sin(k * TAU) * (1 - k * 0.3), up: 0, run: 0 }; }
      if (T < B) { const k = k01(T, B - 0.34, B), a = k01(T, B - 0.27, B); return { x: mix(far, hit, k), y: y1, up: 12 * Math.sin(Math.PI * Math.pow(a, 0.8)), run: 0 }; }
      if (T < B + 0.07) return { x: hit, y: y1, up: 0, run: 0 };          // (the blade stays in it a moment)
      if (T < B + 0.4) { const k = k01(T, B + 0.07, B + 0.4); return { x: mix(hit, past, easeOut(k)), y: mix(y1, low, smooth(k)), up: 0, run: 0 }; }
      const k = k01(T, B + 0.4, B + 0.92), s = k * k * (3 - 2 * k); return { x: mix(past, h.x, s), y: mix(low, h.y, s) + 7 * Math.sin(Math.PI * k), up: 0, run: 0 };
    },
    inArcher(T, B, h, e, d) {
      const down = h.x - d * 40, stop = h.x + d * 34;
      if (T < B - 0.5) return { x: mix(OFF, down, k01(T, 0, B - 0.5)), y: h.y, up: 0, run: 1 - k01(T, B - 0.56, B - 0.5) };
      if (T < B + 0.36) return { x: mix(down, stop, 1 - Math.pow(1 - k01(T, B - 0.5, B + 0.16), 2.2)), y: h.y, up: 0, run: 0 };
      const k = k01(T, B + 0.36, B + 0.64); return { x: mix(stop, h.x, smooth(k)), y: h.y, up: 15 * Math.sin(Math.PI * k), run: 0 };
    },
    inMage(T, B, h, e, d) {
      const on = h.x + d * 16, P = B - 0.4;          // P: her key, the throw
      if (T < P - 0.26) { const k = k01(T, 0, P - 0.26); return { x: mix(OFF, on, 1 - Math.pow(1 - k, 1.25)), y: h.y, up: 0, run: 1 - k01(k, 0.9, 1) }; }
      if (T < P) return { x: on - d * 5 * smooth(k01(T, P - 0.26, P - 0.02)), y: h.y, up: 0, run: 0 };
      if (T < B + 0.16) return { x: mix(on - d * 5, on + d * 9, easeOut(k01(T, P, P + 0.12))), y: h.y, up: 0, run: 0 };
      const k = k01(T, B + 0.16, B + 0.5); return { x: mix(on + d * 9, h.x, smooth(k)), y: h.y, up: 5 * Math.abs(Math.sin(Math.PI * 2 * k)), run: 0 };
    },
    inHealer(T, B, h, e, d) {
      const hit = e.x - d * e.far, turn = hit - d * 62, off = hit - d * 24, y1 = e.y + 5;
      if (T < B - 0.4) { const k = k01(T, 0, B - 0.4); return { x: mix(OFF, turn, k), y: mix(h.y, y1, smooth(k)), up: 0, run: 1 - k01(k, 0.92, 1) }; }
      if (T < B) { const k = k01(T, B - 0.4, B); return { x: mix(turn, hit, 0.55 * k + 0.45 * k * k * k), y: y1, up: 0, run: 0 }; }
      if (T < B + 0.06) return { x: hit, y: y1, up: 0, run: 0 };
      if (T < B + 0.36) { const k = k01(T, B + 0.06, B + 0.32); return { x: mix(hit, off, easeOut(k)), y: y1, up: 8 * Math.sin(Math.PI * k), run: 0 }; }          // (she bounces off it)
      const k = k01(T, B + 0.42, B + 0.96), s = smooth(k); return { x: mix(off, h.x, s), y: mix(y1, h.y, s), up: 0, run: Math.sin(Math.PI * k), flip: k > 0.02 && k < 0.93 };
    },
  };

  const CiFx = {
    // (far: how far off the middle of the enemy they strike from)
    at(a, T) { const e = a.target; return PATH[a.id](T, a.blows[a.blows.length - 1].L - a.t0, a.actor, { x: e.x, y: e.y, far: (a.move.reach || 0) + (View.artOf(e).front || 0) }, View.dirOf(a.actor)); },
    kit: a => (typeof PtK !== 'undefined' && PtK.has(a)) || (typeof So !== 'undefined' && So.has(a)),
    actOf(v) { const a = View.F && View.F.act; return a && a.comeIn && a.actor === v.u ? a : null; },
    // where somebody running in is (null: this is not about them)
    path(v, t) {
      const F = View.F; if (!F || !F.comeIn) return null;
      const a = this.actOf(v); if (!a) { if (v.ciWait) { if (F.ciQ.includes(v.u) || t < v.ciWait) return { x: OFF - 40, y: v.u.y, up: 0, run: 0, flip: null }; v.ciWait = 0; }
        const G = v.ciTag; if (G && t < G.t0 + 0.6 && F.act === G.a) { const k = easeOut(clamp((t - G.t0) / 0.55, 0, 1)); return { x: mix(OFF, v.u.x, k), y: v.u.y, up: 0, run: 1 - k01(k, 0.86, 1), flip: null }; }          // (called in for a pair move)
        return null; }
      v.ciWait = 0; if (this.kit(a)) return null;          // (2026-12-29: js/plus/tagout.js says where they are)
      return Object.assign({ flip: null }, this.at(a, View.dispTime(a, t) - a.t0));
    },
    kitRun(v, t) { const a = this.actOf(v), S = a && this.kit(a) && PtK.of(a); return S && S.K.run ? { run: S.K.run(PtK.T(S, t), S) } : null; },          // (and how much of them is running)
    // what a move of theirs sets off where they stand goes to where they are now instead, and goes along with them (a ring off her bell, a flash)
    bring(V, a, n, l, t) {
      const u = a.actor, home = q => typeof q.x === 'number' && Math.abs(q.x - u.x) < 40 && q.y > u.y - 90 && q.y < u.y + 16, v = V.of(u);
      for (let i = n; i < Fx.list.length; i++) { const q = Fx.list[i]; if (q.type === 'aDraw' || q.type === 'hSong' || q.type === 'hLantern' || ((q.type === 'pChime' || q.type === 'ring') && a.id === 'inHealer')) { Fx.list.splice(i--, 1); continue; } if (q.type === 'dSweep') { const P = this.at(a, a.lastL - a.t0); q.pts = q.pts.map(p => [p[0] + P.x - u.x, p[1] + P.y - u.y, p[2] + P.x - u.x, p[3] + P.y - u.y]); continue; } if (home(q)) { const P = this.at(a, q.t0 - a.t0); q.x += P.x - u.x; q.y += P.y - u.y; } }
      for (let i = l; i < V.lights.length; i++) if (home(V.lights[i])) { const P = this.at(a, V.lights[i].t0 - a.t0); V.lights[i].x += P.x - u.x; V.lights[i].y += P.y - u.y; }
      if (a.id === 'inHealer') for (let i = l; i < V.lights.length; i++) V.lights[i].a *= 0.35;          // (she is gone from there before it fades)
    },
    // the legs of somebody running: a stride, w of the way in (the mage skips)
    legs(v, p, t, w) {
      const base = Object.assign({}, p), ph = t * 25, s = Math.sin(ph), c = Math.cos(ph); 
      if ('ff' in base) {
        p.ff = mix(base.ff, 3 + 10 * s, w); p.fb = mix(base.fb, -1 - 10 * s, w); p.ffy = mix(base.ffy || 0, Math.max(0, 6 * c), w); p.fby = mix(base.fby || 0, Math.max(0, -6 * c), w);
        p.drop = (base.drop || 0) + w * (1 + 1.6 * Math.abs(c)); p.lean = (base.lean || 0) + w * 4; p.tip = (base.tip || 0) + w * 5;
      } else { const hs = Math.abs(Math.sin(t * 11)); p.air = (base.air || 0) + w * 6 * hs; p.drop = (base.drop || 0) + w * 1.6 * (1 - hs); p.lean = (base.lean || 0) + w * 2; }
      return p;
    },
    // what goes with them on the way: dust, the skate's hiss, her ball
    act(V, a, t, due, dir) {
      const u = a.actor, L = a.blows[a.blows.length - 1].L, B = L - a.t0, T = PartyFx.tones(u), at = (T, o) => { const q = this.at(a, T); return Object.assign({ x: q.x, y: q.y }, o); };
      if (due('ci-in', a.t0)) Sfx.play('dash', Math.max(0, a.t0 - t));
      // (dust and the like that the game puts down where they would be standing goes where they are)
      if (t < L + 0.4) for (const q of Fx.list) if (!q.ci && q.t0 >= a.t0 && typeof q.x === 'number' && q.type === 'dust' && Math.abs(q.x - u.x) < 14 && Math.abs(q.y - u.y) < 6) { const P = this.at(a, q.t0 - a.t0); q.x += P.x - u.x; q.y += P.y - u.y; q.ci = 1; }
      if (a.id === 'inDuelist') {
        if (due('ci-sk', a.t0 + 0.1)) { Sfx.play('skate', 0); Sfx.play('skate', 0.36); }
        if (due('ci-line', a.t0)) Fx.kind('ciScore', { P: T => this.at(a, T), a0: a.t0, off: B - 0.28, on: B, T: BX_VIO, t0: a.t0, life: B + 1.5, act: a, V });
        if (due('ci-up', L - 0.27)) { Sfx.play('whoosh', L - 0.27 - t); Fx.dust(Object.assign(at(B - 0.27), { dir, n: 5, t0: L - 0.27 })); }
        if (due('ci-stop', L + 0.86)) { Fx.dust({ x: u.x - dir * 4, y: u.y, dir: dir, n: 7, t0: L + 0.86 }); Sfx.play('skate', L + 0.86 - t); }
      } else if (a.id === 'inArcher') {
        for (let i = 0; i < 4; i++) if (due('ci-s' + i, a.t0 + 0.06 + i * 0.13)) { Sfx.play('step', a.t0 + 0.06 + i * 0.13 - t); Fx.dust(Object.assign(at(0.06 + i * 0.13), { dir: -dir, n: 2, t0: a.t0 + 0.06 + i * 0.13 })); }
        if (due('ci-dr', L - 0.5)) Fx.kind('ciNock', { a, V, dir, T, t0: L - 0.5, life: 0.46 });
        if (due('ci-kn', L - 0.5)) { Sfx.play('dash', L - 0.5 - t); Fx.kind('ciSkid', { P: T => this.at(a, T), a0: a.t0, from: B - 0.46, to: B + 0.12, dir, y: u.y, t0: L - 0.48, life: 1.15, seed: 5 }); }
      } else if (a.id === 'inMage') {
        for (let i = 0; i < 3; i++) if (due('ci-s' + i, a.t0 + 0.14 + i * 0.29)) Sfx.play('step', a.t0 + 0.14 + i * 0.29 - t);
        if (due('ci-ball', a.t0)) Fx.kind('ciBall', { a, V, dir, L, P: L - 0.36, t0: a.t0, life: B + 0.02, seed: 7 });
        if (due('ci-thr', L - 0.36)) Sfx.play('mgWispFly', L - 0.36 - t, 1);
      } else {
        for (let i = 0; i < 6; i++) if (due('ci-s' + i, a.t0 + 0.06 + i * 0.135)) { Sfx.play('step', a.t0 + 0.06 + i * 0.135 - t); Fx.dust(Object.assign(at(0.06 + i * 0.135), { dir: -dir, n: 3, t0: a.t0 + 0.06 + i * 0.135 })); }
        if (due('ci-tr', L - 0.42)) { Fx.kind('ciLamp', { a, V, dir, on: L, T: BX_AMB, t0: L - 0.42, life: 0.62 }); Sfx.play('whoosh', L - 0.2 - t); }
        for (const [k, T0] of [['c', a.call && a.call[0].t], ['p', a.blows[0].pressT]]) if (T0 && due('ci-b' + k, T0)) Fx.kind('ciRing', { a, V, T: BX_AMB, t0: Math.max(t, T0), life: 0.34, R: k === 'p' ? 15 : 11 });
        if (due('ci-of', L + 0.3)) Fx.dust(Object.assign(at(B + 0.32), { dir, n: 4, t0: L + 0.32 }));
      }
    },
  };
  window.CiFx = CiFx;

  // ---------------------------------------------------------------- shapes
  Object.assign(FX_KINDS, {
    // the line his skates leave on the floor, gone from the back
    ciScore(q, e, u, dt, t) {
      const now = Math.min(dt, e.off + 9), old = dt - 0.55;
      for (let s = Math.max(0, old); s < Math.min(dt, e.life - 0.55); s += 0.008) {
        if (s > e.off && s < e.on + 0.02) continue; const P = e.P(s), n = e.P(s + 0.008), age = clamp((dt - s) / 0.55, 0, 1), m = Math.max(1, Math.ceil(Math.hypot(n.x - P.x, n.y - P.y)));
        for (let j = 0; j < m; j++) { const x = Math.round(mix(P.x, n.x, j / m)), y = Math.round(mix(P.y, n.y, j / m)); if (hash2(x, y, 3) < age) continue; fxPx(q, x, y + 1, age < 0.3 ? e.T[4] : age < 0.65 ? e.T[3] : e.T[2]); if (age < 0.22) fxPx(q, x, y, e.T[3]); }
      }
    },
    // turf thrown up off her knee as she slides
    ciSkid(q, e, u, dt) {
      const T = ['#2a2418', '#5a4c30', '#8a7a4c', '#b8c878', '#e4f0b0'];
      for (let i = 0; i < 20; i++) {
        const s = 0.5 * Math.pow(i / 20, 1.5), a = dt - s; if (a < 0 || a > 0.5) continue; const P = e.P(e.from + s), k = a / 0.5, v = 26 + 40 * hash2(i, e.seed, 1), x = P.x - e.dir * (4 + v * k * 0.7), y = e.y + 1 - (34 + 26 * hash2(i, e.seed, 2)) * k + 62 * k * k; if (y > e.y + 2) continue;
        const r = hash2(i, e.seed, 3) < 0.4 ? 2 : 1; for (let j = 0; j < r; j++) for (let m = 0; m < r; m++) fxPx(q, Math.round(x + m), Math.round(y + j), i % 3 ? T[3 - (k > 0.6 ? 1 : 0)] : T[1]);
      }
      // the mark it leaves
      for (let s = 0; s < Math.min(dt, 0.58); s += 0.01) { const P = e.P(e.from + s), n = e.P(e.from + s + 0.01), f = clamp((dt - 0.6) / 0.5, 0, 1); for (let x = Math.round(Math.min(P.x, n.x)); x <= Math.max(P.x, n.x); x++) if (hash2(x, 1, 4) >= f) fxPx(q, x, e.y + 1, T[1]); }
    },
    // the ball of light: over her head till she throws it, then up and over to the enemy, turning. Her key makes it whole; without it, half goes out
    ciBall(q, e, u, dt, t) {
      const v = e.V.of(e.a.actor), key = e.a.blows[0], bad = key.grade && key.grade !== 'clean' && key.grade !== 'good', T = BX_SKY, fly = clamp((t - e.P) / (e.L - e.P), 0, 1), grow = easeOut(clamp(dt / 0.3, 0, 1));
      const R = (13 + 5 * grow + (key.grade === 'clean' ? 1.5 : 0)) * (bad ? 0.6 : 1), c = e.V.contactAt(e.a), wob = Math.sin(dt * 13) * 1.6 * (1 - fly);
      const h = { x: v.x + e.dir * 3 + wob, y: v.y + (v.lift || 0) - 37 - R - (v.p && v.p.air || 0) + (v.p && v.p.drop || 0) };
      if (fly <= 0) { e.h = h; e.hr = h; } else if (!e.hr) e.hr = h;
      const pull = clamp((t - e.P + 0.3) / 0.24, 0, 1), H = e.hr, X = fly > 0 ? mix(H.x, c.x, fly) : h.x - e.dir * 8 * smooth(pull), Y = fly > 0 ? mix(H.y, c.y, fly) - 26 * Math.sin(Math.PI * fly) : h.y + 2 * pull, sq = fly > 0 ? 1.12 : 1 + 0.07 * Math.sin(dt * 22);
      const spin = dt * (fly > 0 ? 12 : 3), Ri = Math.ceil(R * 1.15);
      for (let j = -Ri; j <= Ri; j++) for (let i = -Ri; i <= Ri; i++) {
        const d = Math.hypot(i / sq, j * sq) / R; if (d > 1) continue; const lit = (-i * 0.5 - j * 0.85) / R, band = Math.sin(Math.atan2(j, i) * 3 + d * 5 - spin);          // (three soft arms turning in it)
        fxPx(q, Math.round(X + i), Math.round(Y + j), d > 0.9 ? (lit > 0.1 ? T[4] : T[2]) : lit > 0.62 ? T[4] : band > 0.55 && d > 0.25 ? T[3] : lit < -0.45 ? T[1] : T[2]);
      }
      pfSpark(q, X - R * 0.36, Y - R * 0.42, 3, 3, T);
      for (let i = 0; i < 5; i++) { const s = (dt * 1.5 + i / 5) % 1, th = i * 2.4 + dt; if (fly > 0) { const f = Math.max(0, fly - 0.06 - 0.07 * i); pfSpark(q, mix(H.x, c.x, f), mix(H.y, c.y, f) - 26 * Math.sin(Math.PI * f), i < 2 ? 3 : 2, i < 2 ? 3 : 2, T); } else pfSpark(q, X + Math.cos(th) * R * (1.7 - 0.7 * s), Y + Math.sin(th) * R * (1.7 - 0.7 * s), s > 0.5 ? 2 : 1, s > 0.5 ? 2 : 1, T); }
    },
    // her bell rings: the lantern flares, four short rays off it, and it goes where the lantern goes
    ciRing(q, e, u, dt) { const b = e.V.bladeAt(e.V.of(e.a.actor)), r = e.R * easeOut(u), n = Math.round(5 * (1 - u)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.26, c = Math.cos(a), z = Math.sin(a); fxLine(q, Math.round(b.x + c * (4 + r)), Math.round(b.y + z * (4 + r)), Math.round(b.x + c * (4 + r + n)), Math.round(b.y + z * (4 + r + n)), u < 0.5 ? e.T[4] : e.T[3]); } if (u < 0.6) pfSpark(q, b.x, b.y, 5, 5, e.T); },
    // the point of her arrow, brighter as she draws
    ciNock(q, e, u, dt) { const b = e.V.bladeAt(e.V.of(e.a.actor)), s = Math.round(2 + 3 * u); pfSpark(q, b.x + e.dir * 9, b.y, s, s, e.T); for (let i = 0; i < 4; i++) { const k = (dt * 2.4 + i / 4) % 1, a = i * 1.9 + dt * 3, d = 20 * (1 - k); fxPx(q, Math.round(b.x + e.dir * 9 + Math.cos(a) * d), Math.round(b.y + Math.sin(a) * d), e.T[k > 0.5 ? 4 : 3]); } },
    // the light her lantern leaves round her as she goes right round, twice: thick on the near side, thin behind her
    ciLamp(q, e, u, dt, t) {
      const v = e.V.of(e.a.actor), end = e.on - e.t0, k = clamp(dt / end, 0, 1), out = clamp((dt - end) / 0.16, 0, 1); if (out >= 1) return;
      const head = Math.PI * 0.75 - e.dir * TAU * 1.75 * k * k * (1.5 - 0.5 * k), n = 26, len = 1.9 * Math.min(1, k * 3) * (1 - out), y = v.y + (v.lift || 0) - 21; let run = [];
      for (let i = 0; i <= n; i++) { const f = i / n, th = head + e.dir * len * (1 - f), near = Math.sin(th); run.push([v.x + Math.cos(th) * 31, y + near * 9, (0.5 + 3.6 * f) * (near > 0 ? 1 : 0.5)]); }
      const front = []; for (const p of run) { if (p[1] >= y - 1) front.push(p); else { if (front.length > 1) bxStroke(q, front.slice(), e.T, 0, 3); front.length = 0; if (Math.abs(p[0] - v.x) > 9) fxPx(q, Math.round(p[0]), Math.round(p[1]), e.T[3]), fxPx(q, Math.round(p[0]), Math.round(p[1]) + 1, e.T[2]); } } if (front.length > 1) bxStroke(q, front, e.T, 0, 3);
    },
    // Simon: the way he came in and the way he goes on, one long S cut through it
    ciEss(q, e, u, dt) {
      const go = easeOut(clamp(dt / 0.1, 0, 1)), fade = bxFade(u, 0.5), R = e.R, n = 34, pts = [];
      for (let i = 0; i <= n * go; i++) { const k = i / n, a = (k - 0.5) * 2, x = e.dir * (a * R * 1.18 + 0), y = -Math.sin(a * Math.PI * 0.98) * R * 0.62 - a * R * 0.5; pts.push([e.x + x + e.dir * 10 * Math.max(0, dt - 0.12) * a, e.y + y, 6.6 * Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * k)), 0.8) * (1 - 0.35 * u) * (R / 56)]); }
      if (pts.length > 1) bxStroke(q, pts, e.T, fade, e.seed);
      bxChips(q, e.x, e.y, e.dir > 0 ? -0.5 : Math.PI + 0.5, 1.1, 9, 14, R * 1.1, dt - 0.03, 0.42, e.T, e.seed);
    },
    // Tess: an open arrowhead goes on through it, its two blades swept back, opening as it goes
    ciHead(q, e, u, dt) {
      const g = bxPop(dt, 0.09), fade = bxFade(u, 0.5), R = e.R * g, tip = e.x + e.dir * (R * 0.95 + 30 * easeOut(clamp(dt / 0.35, 0, 1))), T = e.T;
      for (const s of [-1, 1]) {
        const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push([tip - e.dir * R * 1.35 * k, e.y + s * R * (0.8 * k + 0.2 * Math.sin(Math.PI * k)), 0.8 + 5.2 * Math.sin(Math.PI * Math.min(1, 0.08 + k * 0.86)) * (R / 50)]); }
        bxStroke(q, pts, T, fade, e.seed + s);
        for (let i = 0; i < 3; i++) { const k = 0.52 + i * 0.2, p = pts[Math.round(k * 16)]; bxLeaf(q, p[0], p[1], (e.dir > 0 ? Math.PI : 0) + s * e.dir * -0.5, R * (0.26 - 0.05 * i), R * 0.05, BX_LEAF, fade, e.seed + 5 + i, s * 0.4); }
      }
      bxChips(q, e.x, e.y, e.dir > 0 ? 0 : Math.PI, 0.7, 8, 10, R * 1.5, dt, 0.36, T, e.seed + 9);
    },
    // Sophie: the ball bursts open into one big star, empty in the middle, that turns a little as it goes; small ones fall out of it
    ciStar(q, e, u, dt) {
      const T = e.T, R = e.R * bxPop(dt, 0.1), fade = bxFade(u, 0.52), turn = e.dir * (0.16 + 0.5 * easeOut(clamp(dt / 0.5, 0, 1))), C = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + turn + i * TAU / 10, r = R * (i % 2 ? 0.52 : 1); C.push([e.x + Math.cos(a) * r, e.y + Math.sin(a) * r]); }
      const w = (e.R / 54) * (1 - 0.5 * u);
      for (let i = 0; i < 10; i++) { const p = C[i], n = C[(i + 1) % 10], out = i % 2 ? 1 : 0, lit = p[1] < e.y ? 1 : 0.7; bxStroke(q, [[p[0], p[1], (out ? 5.4 : 2.6) * w * lit], [n[0], n[1], (out ? 2.6 : 5.4) * w * lit]], T, fade, e.seed + i, lit); }
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (hash2(i, e.seed, 1) - 0.5) * 4.4, k = clamp(dt / (0.5 + 0.2 * hash2(i, e.seed, 2)), 0, 1); if (k >= 1) continue; const d = e.R * (0.6 + 0.9 * hash2(i, e.seed, 3)) * easeOut(k), z = k < 0.7 ? 4 : 2; pfSpark(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d + 50 * k * k, z - 1, z, i % 2 ? T : BX_ROSE); }
    },
    // Celestia: the light goes once all the way round it, thick in front and thin behind. back: the far half
    ciRound(q, e, u, dt) {
      const go = easeOut(clamp(dt / 0.2, 0, 1)), fade = bxFade(u, 0.52), R = e.R * (0.86 + 0.2 * easeOut(clamp(dt / 0.4, 0, 1))), n = 60, seg = [];
      for (let i = 0; i <= n * go; i++) {
        const th = Math.PI * 0.86 - (i / n) * TAU * 0.96, near = Math.sin(th), x = e.x + e.dir * Math.cos(th) * R, y = e.y + near * R * 0.3 - e.dir * Math.cos(th) * R * 0.12, back = near < 0;
        if (back === !!e.back) seg.push([x, y, (1.4 + 4.6 * smooth((near + 1) / 2)) * (e.R / 52), i]); else seg.push(null);
      }
      let run = []; for (const p of seg.concat([null])) { if (p) { run.push(p); continue; } if (run.length > 1) bxStroke(q, run, e.T, fade, e.seed); run = []; }
      if (!e.back) for (let i = 0; i < 7; i++) { const th = hash2(i, e.seed, 1) * Math.PI, k = clamp((dt - 0.08 - 0.03 * i) / 0.45, 0, 1); if (k <= 0 || k >= 1) continue; pfSpark(q, e.x + Math.cos(th) * R * 1.02, e.y + Math.sin(th) * R * 0.3 - 26 * k, 2, k < 0.5 ? 4 : 2, e.T); }
    },
  });
  if (typeof Boost !== 'undefined') Object.assign(Boost.MOVES, {
    inDuelist(V, e, o) { Boost.quiet(V, e, ['dCross']); o.put('ciEss', { x: o.x, y: o.y - 2, R: 54 * o.k, T: BX_VIO, life: 0.62 }); Boost.light(V, o.x, o.y, 64, [170, 110, 255], 0.2, o.t, 0.3); },
    inArcher(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('ciHead', { x: o.x, y: o.y, R: 47 * o.k, T: o.T, life: 0.6 }); Boost.light(V, o.x, o.y, 60, [150, 230, 110], 0.18, o.t, 0.3); },
    inMage(V, e, o) { Boost.quiet(V, e); o.put('ciStar', { x: o.x, y: o.y - 4, R: 60 * o.k, T: BX_SKY, life: 0.66 }); Boost.light(V, o.x, o.y, 64, [150, 210, 255], 0.2, o.t, 0.36); },
    inHealer(V, e, o) { Boost.quiet(V, e, ['hBloom', 'pChime']); for (const back of [true, false]) o.put('ciRound', { back, hitBehind: back ? o.u : null, x: o.u.x, y: o.y + 4, R: 52 * o.k, T: BX_AMB, life: 0.72 }); Boost.light(V, o.x, o.y, 66, [255, 205, 120], 0.2, o.t, 0.4); },
  });
  if (typeof SONG_LOOK !== 'undefined') SONG_LOOK.inHealer = ['lantern', 'ray'];
  if (typeof DUEL_LOOK !== 'undefined') DUEL_LOOK.inDuelist = { g: 'skate', cut: 'curl' };

  // ---------------------------------------------------------------- on the stage
  { const h0 = View.posHook, h = function (v, t) { return CiFx.path(v, t) || (h0 ? h0.call(this, v, t) : null); }; if (h0) for (const k in h0) h[k] = h0[k]; View.posHook = h; }
  const pa0 = PartyFx.act; PartyFx.act = function (V, a, t, due, dir) { if (!a.comeIn || !PATH[a.id] || CiFx.kit(a)) return pa0.apply(this, arguments); const n = Fx.list.length, l = V.lights.length, r = pa0.apply(this, arguments); CiFx.bring(V, a, n, l, t); CiFx.act(V, a, t, due, dir); return r; };
  const pb0 = PartyFx.beat; PartyFx.beat = function (V, e) { if (!e.act.comeIn || CiFx.kit(e.act)) return pb0.apply(this, arguments); const n = Fx.list.length, l = V.lights.length, r = pb0.apply(this, arguments); CiFx.bring(V, e.act, n, l, e.t); return r; };
  if (typeof MageFx !== 'undefined') { const ml0 = MageFx.land; MageFx.land = function (V, e) {
    if (e.act.id !== 'inMage' || !e.blow.def.beat) return ml0.apply(this, arguments);
    const g = e.grade, ok = g === 'clean' || g === 'good', v = V.of(e.act.actor), x = v.x + V.dirOf(e.act.actor) * 3, y = v.y - 54; Sfx.play(ok ? 'runeHit' : 'runeBad', 0, 1);
    if (ok) { Fx.star({ x, y, t0: e.t, size: g === 'clean' ? 9 : 6, life: 0.16 }); V.lights.push({ x, y, r: g === 'clean' ? 40 : 28, col: [150, 210, 255], a: 0.24, t0: e.t, life: 0.2 }); }
    V.readout.push({ i: e.blow.i, d: e.d, grade: g, what: 'key Q' }); if (V.readout.length > 3) V.readout.shift();
  }; const ma0 = MageFx.act; MageFx.act = function (V, a, t, due, dir) { const r = ma0.apply(this, arguments); if (a.comeIn && a.id === 'inMage' && !CiFx.kit(a)) CiFx.act(V, a, t, due, dir); return r; }; }

  const sr0 = View.swapRun; View.swapRun = function (e) {
    const F = this.F, old = this.vis[e.slot]; if (!F.comeIn) return sr0.apply(this, arguments);
    if (!e.fell) { const r = sr0.apply(this, arguments); if (F.act && F.act.comeIn && F.act.actor === e.inn) this.vis[e.slot].run = null; return r; }
    // one who has fallen stays where they lie until somebody runs in for them, then gets up on their own feet and goes, bent over
    old.runner = true; old.run = { t0: Infinity, dur: 1.5, from: 0, to: -(e.out.x + 70), away: true }; old.ciOut = { inn: e.inn, t: e.t, go: null, from: null }; this.vis.push(old);
    this.vis[e.slot] = Object.assign(this.mkVis(e.inn), { ciWait: e.t + 3 });
  };
  // somebody called in for a pair move: a place on the stage from the first key to the last bow, then off again the way they came
  const on0 = View.on; View.on = function (e) {
    const a = e.act;
    if (e.type === 'act' && a && a.tagIn && a.partner) this.vis.push(Object.assign(this.mkVis(a.partner), { runner: true, ciTag: { a, t0: e.t }, run: { t0: Infinity, dur: 0.9, from: 0, to: -(a.partner.x + 70), away: true } }));
    const r = on0.apply(this, arguments);
    if (e.type === 'actEnd' && a && a.tagIn) { const v = this.vis.find(q => q && q.ciTag && q.ciTag.a === a); if (v) { v.run.t0 = e.t + 0.1; v.run.to = -(a.partner.x + 70); v.ciTag = null; Sfx.play('dash', 0.1); } }
    if (e.type === 'ciRaised') this.num(this.F.units.find(u => u.side === 'hero' && !u.down) || e.unit, null, 0, e.unit.name.toUpperCase() + ' IS BACK UP', 'word', e.t + 0.4);
    return r;
  };
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    if (v.ciTag) { const R = v.run; v.run = null; try { const r = po0.apply(this, arguments), o = CiFx.path(v, t); if (o && o.run > 0) r.p = CiFx.legs(v, Object.assign({}, r.p), t, o.run); return r; } finally { v.run = R; } }
    const O = v.ciOut; if (O) {
      const a = this.F.act; if (O.go == null && ((a && a.comeIn && a.actor === O.inn) || t > O.t + 3)) { O.go = t; v.run.t0 = t + 0.4; }
      if (O.go == null) { const R = v.run; v.run = null; const r = po0.apply(this, arguments); v.run = R; O.from = Object.assign({}, r.p); return r; }
      const rp = this.runPose(v, t), k = smooth(clamp((t - O.go) / 0.42, 0, 1)), p = {}; if (rp) { if ('drop' in rp) rp.drop += 4; rp.lean = (rp.lean || 0) + 5; rp.tip = (rp.tip || 0) + 9; for (const c in rp) p[c] = typeof rp[c] === 'number' && O.from && typeof O.from[c] === 'number' && c !== 'fl' ? mix(O.from[c], rp[c], k) : rp[c]; p.fl = k > 0.5 ? 1 : 0; return { p, dx: 0, dy: 0, smear: null }; }
    }
    const r = po0.apply(this, arguments), o = r && r.p && CiFx.actOf(v) ? CiFx.path(v, t) || CiFx.kitRun(v, t) : null; if (o && o.run > 0) r.p = CiFx.legs(v, Object.assign({}, r.p), t, o.run); return r;
  };

  // ---------------------------------------------------------------- the menu
  const when = F => (ciLeft(F) === 1 ? 'next party turn' : 'in ' + ciLeft(F) + ' party turns');
  const pr0 = Menu.prompt; Menu.prompt = function () {
    const F = App.F;
    if (!F?.comeIn || !['more', 'swap', 'swapOut'].includes(this.mode)) return pr0.apply(this, arguments);
    const c = this.cur();
    if (c?.id === 'swap') return this.whyNot(c) || (ciReady(F)
      ? 'Swap once per turn. The incoming ally gets a free attack.'
      : 'You can still swap. Free attack ' + when(F) + '.');
    if (c?.id === 'in' && this.can(c)) {
      const m = MOVES[COMEIN.IDS[c.u.kind]];
      if (m) return ciReady(F) ? m.name + '  ·  ' + m.note : c.u.name + ' joins the fight. Free attack ' + when(F) + '.';
    }
    if (c?.id === 'out') {
      // The incoming ally attacks from the chosen fighter's spot.
      const target = ciReady(F) && swapTarget(F, c.u);
      const turn = c.u === F.turn ? this.swapIn.name + ' takes this turn.' : F.turn.name + ' keeps this turn.';
      return target ? this.swapIn.name + ' attacks ' + target.name + '. ' + turn : turn;
    }
    return pr0.apply(this, arguments);
  };
  // (a bottle that raises the fallen only reaches the stage: somebody took their place, so there may be nobody lying there)
  const wn0 = Menu.whyNot; Menu.whyNot = function (c) {
    const F = App.F, r = wn0.apply(this, arguments); return r === 'No one has fallen' && F && F.comeIn && F.bench.some(u => u.down) ? 'No one on the stage has fallen' : r;
  };
})();
