'use strict';
// THE SECRET BOSS, FORMS 1 TO 3: WHAT HIS BLOWS LEAVE (2026-12-23). Loads after js/foeboost-boss.js and js/foeboost-things.js, which say how these work (FOE_SHAPES: what opens behind
// whoever is hit, by move; FX_KINDS: how each is drawn). Until now most of what he does by hand and foot landed with the plain white flash and the red star every enemy has.
// All of it black glass with his three colours in it (EN_GLASS):
//   enKick   where his boot went: thin where it started, heavy where it stopped, the shine running up the back of it. a: which way
//   enEye    his eye, the one that counts how interested he is. It opens behind you when he has got you himself, further in each form (open)
//   enDoor   Knock Knock: a door, and it comes in
//   enPages  Read It to Me: pages
{
  const OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], oil = i => OIL[((Math.floor(i) % 3) + 3) % 3];
  Object.assign(EN_LIFE, { enKick: 0.52, enEye: 0.74, enDoor: 0.78, enPages: 0.8 });
  Object.assign(FX_KINDS, {
    enKick(q, e, u, dt) {
      const T = e.T, g = easeOut(clamp(dt / 0.075, 0, 1)), fade = bxFade(u, 0.42), a = (e.a || 0), dx = Math.cos(a) * e.dir, dy = Math.sin(a), f = e.flip ? -1 : 1, nx = -dy * f, ny = dx * f, L = e.R * 1.35, bend = e.R * (e.bend == null ? 0.55 : e.bend), W = e.R * 0.3, go = Math.max(0, dt - 0.12), out = e.R * 0.5 * (1 - Math.exp(-go * 5)), n = Math.ceil(L * 2.4);
      for (let i = 0; i <= n; i++) {
        const k = i / n; if (k > g) break; const c = (k * 1.9 - 0.95) * L + out * k, arc = -bend * (1 - (k * 1.6 - 0.8) ** 2) + bend * 0.4, w = W * Math.pow(k, 1.5) * (k > 0.9 ? Math.sqrt(Math.max(0, (1 - k) / 0.1)) : 1) + 0.6, M = Math.ceil(w * 1.4);
        for (let j = 0; j <= M; j++) {
          const v = M ? j / M : 0, d = arc + v * w, X = Math.round(e.x + dx * c + nx * d), Y = Math.round(e.y + dy * c + ny * d); if (!bxKeep(X, Y, fade + 0.5 * Math.max(0, 0.35 - k) * clamp(go * 6, 0, 1), e.seed)) continue;
          const br = hash2(Math.floor(k * 13 + v * 2), Math.floor(v * 5), e.seed); if (v > 0.66 && k < 0.8 && br < 0.42) continue;
          fxPx(q, X, Y, v < 0.12 ? T[4] : v < 0.3 && k > 0.25 ? oil(k * 4.5 + dt * 9 + e.seed) : v > 0.86 && k > 0.6 ? T[2] : br < 0.3 ? T[1] : T[0]);
        }
      }
      bxChips(q, e.x + dx * L * 0.5, e.y + dy * L * 0.5, Math.atan2(dy, dx), 0.8, 11, 3, e.R * 1.2, dt - 0.06, 0.34, T, e.seed + 5);
    },
    // (the lids are drawn, and what shows between them; the white of it is only lines, so whoever it is behind is easy to see)
    enEye(q, e, u, dt, t) {
      const T = e.T, R = e.R * bxPop(dt, 0.09), op = (e.open || 0.6) * (dt < 0.05 ? 0.12 : lerp(0.12, 1.08, easeOut(clamp((dt - 0.05) / 0.12, 0, 1))) - 0.08 * smooth(clamp((dt - 0.17) / 0.1, 0, 1))) * (1 - smooth(clamp((u - 0.62) / 0.2, 0, 1))), fade = bxFade(u, 0.74), A = R * 1.55, tilt = -0.1 * e.dir; if (R < 4) return;
      const top = x => R * 0.86 * op * Math.pow(Math.max(0, 1 - (x / A) ** 2), 0.62), bot = x => R * 0.62 * op * Math.pow(Math.max(0, 1 - (x / A) ** 2), 0.9), ir = R * 0.46, lx = e.dir * R * 0.1;
      enFill(q, e.x, e.y, A + 4, R * 1.1, tilt, (x, y, X, Y) => {
        if (Math.abs(x) > A || !bxKeep(X, Y, fade, e.seed)) return null; const a = -top(x), b = bot(x), k = Math.abs(x) / A, th = 1.5 + 5.5 * (1 - k * k), lo = 1 + 2 * (1 - k * k);
        if (y < a - th || y > b + lo) return null; if (y < a) return y < a - th + 1.3 ? T[4] : y > a - 1.4 ? T[2] : T[0]; if (y > b) return y > b + lo - 1 ? oil(x / 15 + t * 5) : T[0];
        const r = Math.hypot(x - lx, y + R * 0.04); if (r < ir) { const s = Math.abs(x - lx), sl = ir * 0.2 * Math.sqrt(Math.max(0, 1 - (y / (ir * 0.95)) ** 2)); if (s < sl) return T[4]; if (r > ir - 1.6) return T[4]; if (r > ir - 5) return oil(Math.atan2(y, x - lx) * 1.6 + t * 6); return hash2(Math.round(Math.atan2(y, x - lx) * 9), 3, e.seed) < 0.3 ? T[2] : T[0]; }
        return y < a + 3 ? T[0] : null;
      });
      // (lashes, all the way it opened)
      for (let i = -3; i <= 3; i++) { const x = i / 3.6 * A, y = -top(x) - 4, l = R * (0.16 + 0.08 * (1 - Math.abs(i) / 4)) * op, a = -Math.PI / 2 + i * 0.24 + tilt, X = e.x + x * Math.cos(tilt) - y * Math.sin(tilt), Y = e.y + x * Math.sin(tilt) + y * Math.cos(tilt); for (let s = 0; s < l; s++) { const px = Math.round(X + Math.cos(a) * s), py = Math.round(Y + Math.sin(a) * s); if (bxKeep(px, py, fade, e.seed)) { fxPx(q, px, py, s > l - 2 ? T[4] : T[0]); if (s < l * 0.6) fxPx(q, px + 1, py, T[1]); } } }
    },
    // (a frame, standing; the door in it goes the way he hit it, in four boards)
    enDoor(q, e, u, dt) {
      const T = e.T, g = bxPop(dt, 0.07), W = e.R * 0.62, H = e.R * 1.42 * g, fade = bxFade(u, 0.5), y1 = e.fy, x0 = Math.round(e.x), go = Math.max(0, dt - 0.09), P = (x, y, c) => { const X = Math.round(x), Y = Math.round(y); if (bxKeep(X, Y, fade, e.seed)) fxPx(q, X, Y, c); };
      for (let y = 0; y <= H; y++) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P(x0 + s * (W + i), y1 - y, i === 3 ? (s < 0 ? T[4] : T[2]) : i === 0 ? oil(y / 14 + s) : T[0]); for (let x = -W - 5; x <= W + 5; x++) for (let i = 0; i < 4; i++) P(x0 + x, y1 - H - i, i === 3 ? T[4] : i === 0 ? oil(x / 14) : T[0]);
      for (let b = 0; b < 4; b++) { const h = k => hash2(b, e.seed, k), bw = W / 2 - 0.5, cx = -W + bw / 2 + 0.5 + b * (W / 2), sp = go * (150 + 90 * h(1)), X = x0 + cx + e.dir * sp, Y = y1 - H * 0.5 - 30 * go + 190 * go * go * (0.6 + h(2)), rt = e.dir * go * (2.4 + 3 * h(3)) * (b % 2 ? 1 : -0.7), hh = H * (0.46 - 0.06 * h(4)); enFill(q, X, Y, bw / 2, hh, rt, (x, y, px, py) => (Math.abs(x) > bw / 2 || Math.abs(y) > hh || !bxKeep(px, py, Math.max(fade, clamp((go - 0.22) / 0.3, 0, 1)), e.seed) ? null : x < -bw / 2 + 1.3 ? T[4] : Math.abs(Math.abs(y) - hh * 0.55) < 1 ? T[2] : Math.abs(x - bw * 0.2) < 0.6 ? T[1] : T[0])); }
      bxChips(q, x0, y1 - H * 0.5, e.dir > 0 ? 0 : Math.PI, 1.1, 14, 6, e.R * 1.7, go, 0.4, T, e.seed + 6, 60);
    },
    // (sheets, flat on to you and edge on to you by turns, thrown along the way he hit)
    enPages(q, e, u, dt) {
      const T = ['#1c1a34', '#4c4464', '#6e6484', '#94889c', '#e8dcd8'], N = e.n || 5, fade = bxFade(u, 0.55); for (let i = 0; i < N; i++) {
        const h = k => hash2(i, e.seed, k), a = (e.a || 0) + (h(1) - 0.5) * 1.9, sp = e.R * (1.1 + 1.5 * h(2)) * (1 - Math.exp(-dt * 6)), X = e.x + Math.cos(a) * e.dir * sp + 5 * Math.sin(dt * 7 + i), Y = e.y + Math.sin(a) * sp - 8 * h(3) + 46 * dt * dt, w = e.R * 0.2 * Math.max(0.16, Math.abs(Math.cos(dt * (5 + 5 * h(4)) + i))), H = e.R * 0.27, rt = (h(5) - 0.5) * 1.6 + dt * 2.6 * (h(6) - 0.5);
        enFill(q, X, Y, w, H, rt, (x, y, px, py) => (Math.abs(x) > w || Math.abs(y) > H || !bxKeep(px, py, fade, e.seed) ? null : x < -w + 1.2 || y < -H + 1.2 ? T[4] : x > w - 1.2 || y > H - 1.2 ? T[0] : Math.abs(y) < H * 0.75 && Math.round(y + H) % 4 === 0 && w > 4 ? T[1] : i % 3 === 0 ? T[2] : T[3]));
      }
    },
  });
  // m: by the kind of blow, what to draw ([kind, options]); m._: anything else. A fighter who is in the air just then has it behind them up there
  // (a blow that gets all of them at once has a smaller one each, so nobody is lost behind somebody else's)
  const by = m => (V, o) => {
    const s = m[o.b.def.k] || (o.last ? m.end : null) || m._; if (!s) return; const z = nobSpot(o); if (z) { o.x = z.x; o.fy = z.y + 1; o.y = z.y - z.up - 26; } const n = o.b.def.crash && o.a.blows.filter(q => q.def === o.b.def || q.def.k === o.b.def.k).length > 1 ? 0.72 : 1; o.k *= n; o.put(s[0], Object.assign({ T: EN_GLASS }, s[1]));
  };
  function nobSpot(o) { try { const p = nobAnyToss && nobAnyToss(o.a, o.t, o.u); return p ? { x: o.u.x + (p.x || 0), y: p.y == null ? o.u.y : p.y, up: Math.max(0, p.up || 0) } : null; } catch (x) { return null; } }
  const K = (R, a, o) => ['enKick', Object.assign({ R: R * 1.3, a }, o)], S = R => ['enSlab', { R, own: true, T: ['#06060c', '#141226', '#2a2648', '#4c4478', '#b4ecdc'] }], I = (R, a) => ['enPierce', { R, a }], C = (R, n) => ['enCrack', { R, n }], E = (R, open) => ['enEye', { R, open, dy: -4 }];
  const UP = -1.35, DN = 1.25;
  Object.assign(FOE_SHAPES, {
    // form 1: his eye hardly opens
    nobStroll: by({ bump: K(34, 0.1), hook: K(40, 0.35), knee: K(46, UP), tap1: K(34, UP, { bend: 0.3 }), tap2: K(34, UP, { bend: 0.3, flip: true }), side: K(50, -0.12), heel: E(42, 0.45) }),
    nobStones: by({ step: C(40, 6), stomp: S(44) }), nobPebble: by({ stone: ['enPierce', { R: 46 }], break: C(52, 9) }),
    nobLeg1: by({ quake: S(42), air: K(42, -0.3), last: K(40, DN) }),
    // form 2: half way
    nobHandful: by({ end: E(44, 0.7), _: K(42, -0.35) }), nobBorrow: by({ bw1: K(34, 0.2), bw2: K(34, -0.4, { flip: true }), bwE: E(44, 0.7) }), nobKnock: by({ knock: C(38, 5), who: ['enDoor', { R: 50 }] }),
    nobBat: by({ bat: K(50, 0.05, { bend: 0.35 }), slab: S(46), heap: S(46) }), nobRug: by({ rug: S(48) }), nobRoad: by({ end: S(50), _: K(42, -0.2) }),
    // form 3: wide open
    nobBig: by({ fell: S(48), boot: K(44, -0.2), plank: S(50), swung: ['enCut', { R: 56, a: -0.15, w: 0.4 }] }), nobBook: by({ page: ['enPages', { R: 40, n: 3 }], big: ['enPages', { R: 46, n: 6 }], shut: ['enPages', { R: 56, n: 5, a: -0.4 }] }),
    nobMay: by({ thrust: I(44), twirl: K(52, -0.5, { bend: 0.9 }), dip: K(44, UP), jab: I(44, -0.9), held: E(46, 1) }), nobUp: by({ post: I(46, -1.45), far: I(54, -1.45), ride: K(42, 0), lift: I(48, -1.45), drop: S(56) }),
    nobHang: by({ pole: K(44, -0.1), hang: K(48, UP), rattle: C(38, 6), spin: K(52, 0, { bend: 0.9 }), lamp: C(60, 12) }),
  });
}
