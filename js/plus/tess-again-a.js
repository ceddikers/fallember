'use strict';
// TESS'S FIRST MOVES AGAIN (2026-12-29, docs/plan/91-every-move-again-tess.md): Loose, Study, Pinning Shot, Gale Shot. When she draws and how is as it was (js/party-moves.js); what she shoots, and what
// comes along with it, is new, and each has one more hit when it was done all Clean. The staging is js/plus/party-kit.js, the arrows, leaves and roots js/plus/tess-kit.js.
if (typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && typeof View !== 'undefined' && !TeM.OLD) {
  const s01 = TeL.s01, out = TeL.out;
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

  // ---------------------------------------------------------------- LOOSE: the second arrow splits the first
  // The first one stands in them. The second goes in at its tail and opens it down the middle, like a banana.
  // One more: she spins on her heel and puts a third where the second was. It all goes out through the back.
  {
    TeM.fin('bowShot', 0.86, { str: 0.8, wt: 8, wind: -0.1, keys: [[-0.5, 'qdSpA', 0.14], [-0.38, 'qdSpB', 0.1], [-0.27, 'qdSpC', 0.1], [-0.25, 'qdSpSet', 0.02], [-0.03, 'qdFull5', 0.2], [0, 'qdLoose5', 0.035, 'in'], [0.16, 'qdLooseF5', 0.14, 'out']] }, { tail: [[0.52, 'settle', 0.2], [0.8, 'idle', 0.24]], end: 0.82 });
    const AT = (S, f) => [f.cx + S.d * 3, TeM.y(f)];
    PtK.add('bowShot', {
      after: 0.7, quiet: ['x'], stops: { 0: 0.05, 1: 0.12, x: 0.13 }, tick(S, T) { TeM.tick(S, T); },
      cam: S => [[0.3], ...TeM.cam(S, S.at[1], { t0: 1.3, z: 1.22, hold: S.x ? 0.3 : 0.42 }), ...(S.x ? [...TeM.cam(S, S.x, { t0: S.x - 0.54, z: 1.3, hold: 0.44 }).slice(1), ...TeM.back(S, S.x + 0.44)] : TeM.back(S, S.at[1] + 0.42))],
      dark: S => (S.x ? [[S.x - 0.4, 0], [S.x - 0.1, 0.3], [S.x + 0.3, 0.3], [S.x + 0.7, 0]] : null),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('teSplit', 1); S.snd('teFlutter', 1, 0.12); S.shake(4, 0.34, S.d); S.light(f.cx, f.cy, 70, [255, 220, 150], 0.26, 0.28); S.rim(f.cx, 100, 0.8, 0.32); return; } if (i === 1 && S.g[0] > 0) { S.snd('teSplit', 0.4); S.snd('teFlutter', 0.3, 0.16); S.shake(2.6, 0.24, S.d); } else { S.snd('teThunk', 0.4); S.shake(1.4, 0.16, S.d); } S.rim(f.cx, 80, 0.5, 0.24); },
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), P = AT(S, f), d0 = S.since(0, T), d1 = S.since(1, T), x = S.since('x', T), m0 = TeM.shot(S, 0) || TeM.shot(S, 1), a = m0 ? ang(m0.from, P) : S.d > 0 ? 0 : Math.PI, dx = P[0] - f.x, dy = P[1] - f.y + (f.up || 0), end = S.outAt == null ? 0 : clamp((T - S.outAt - 0.35) / 0.3, 0, 1);
        TeL.sheet(q, B => {
          TeM.wide(B, S, 0, T); TeM.wide(B, S, 1, T);
          const nock = [P[0] - Math.cos(a) * 25, P[1] - Math.sin(a) * 25], split = S.g[0] > 0;
          if (d0 < 0 || S.g[0] === undefined) TeM.fly(B, S, 0, T, P, {}); if (d1 < 0) TeM.fly(B, S, 1, T, split ? nock : P, { R: TeL.R }); if (S.x && x < 0) TeM.fly(B, S, 'x', T, nock, { R: TeL.K, wake: { n: 5, w: 1.6 } });
          if (end >= 1) return; const fade = end > 0 && Math.floor(T * 30) % 2;
          // the first, till it's split: then its two halves peel off from the back and drop
          if (d0 >= 0 && d1 < 0 && !fade) { TeM.stuck(B, S, f, dx, dy, a, d0); B.chips(P[0] - S.d * 4, P[1], d0, 5, { a: S.d > 0 ? 180 : 0, fan: 130, v: 110, s: 1.8, life: 0.35 }); }
          if (d1 >= 0 && split) { const e = out(d1 / 0.16), g = Math.max(0, d1 - 0.2); for (const h of [1, -1]) if (d1 < 0.8 && !(d1 > 0.6 && Math.floor(d1 * 30) % 2)) { const w = h * (S.d > 0 ? 1 : -1); B.arrow(P[0] - S.d * (6 * e + 26 * g), P[1] + h * 1.5 + (h < 0 ? -26 * g + 300 * g * g : 60 * g + 380 * g * g), a + w * (0.16 * e + 4.4 * g), { half: w, bend: w * 15 * e, noHead: true }); } B.chips(P[0] - S.d * 12, P[1], d1, 12, { a: S.d > 0 ? 180 : 0, fan: 190, v: 190, s: 3, life: 0.5, R: TeL.K }); B.fling(P[0] - S.d * 20, P[1], d1, 5, { a: S.d > 0 ? 200 : -20, fan: 120, v: 120, s: 3, life: 0.9, seed: 4 }); }
          if (d1 >= 0 && x < 0 && !fade) TeM.stuck(B, S, f, dx, dy, a, d1, { R: TeL.R });
          // the third: a flower of split wood opens round where it went in, and the arrow's out of the back and away
          if (x >= 0) {
            const e = out(x / 0.1), g = Math.max(0, x - 0.12), al = x / 0.62; if (al < 1) for (let i = 0; i < 11; i++) { const h = hash2(i, 3, 41), b = a + Math.PI + (i / 10 - 0.5) * 3.7, l = (26 + 22 * h) * k * e, o = [P[0] + Math.cos(b) * (4 + 130 * g * (0.6 + h)), P[1] + Math.sin(b) * (4 + 130 * g * (0.6 + h)) + 240 * g * g], c = (i - 5) * 0.13 * (0.4 + 0.6 * e), t = b + 7 * g * (h - 0.5); B.branch(SiL.curve([[o[0], o[1]], [o[0] + Math.cos(t) * l * 0.55, o[1] + Math.sin(t) * l * 0.55], [o[0] + Math.cos(t + c) * l, o[1] + Math.sin(t + c) * l]], 12), 2.6, 0.7, { R: i % 3 === 1 ? TeL.R : i % 3 ? TeL.W : TeL.K, seed: i, eat: clamp((al - 0.5) * 2, 0, 1) }); }
            const E = [f.cx + S.d * (14 + 760 * x), P[1] + Math.sin(a) * S.d * 300 * x]; B.wake(P[0], P[1], Math.min(AW + 20, Math.max(-20, E[0])), E[1], x * 0.7, { n: 5, w: 2.2, life: 0.4 }); if (E[0] < AW + 40 && E[0] > -40) B.arrow(E[0], E[1], a, { R: TeL.K, sc: 1.2 }); B.fling(f.cx + S.d * 10, P[1], x, 14, { a: S.d > 0 ? 0 : 180, fan: 90, v: 270, s: 4.4, seed: 8, R2: TeL.R, life: 1.1 }); B.chips(f.cx + S.d * 12, P[1], x, 16, { a: S.d > 0 ? 0 : 180, fan: 70, v: 320, s: 3.6, life: 0.6, seed: 6 });
          }
        });
      },
    });
  }

  // ---------------------------------------------------------------- STUDY: it has a good look at them
  // The arrow opens its wings as it gets there: a small green bird. It knocks into them, goes all the way round, and comes back to tell her.
  // One more: she points, and it drops on their head.
  {
    TeM.P({ teWh: { from: 'idle', ff: 5, fb: -4, lean: 0, tip: -6, rEx: -3, rEy: -20, rHx: 3, rHy: -29 }, tePt: { from: 'idle', ff: 7, fb: -5, drop: 2, lean: 2, tip: 0, rEx: 4, rEy: -22, rHx: 13, rHy: -24 }, teGt: { from: 'idle', ff: 5, fb: -4, tip: -10, rEx: 2, rEy: -26, rHx: 7, rHy: -35 } });
    MOVES.study.tail = [[0.3, 'settle', 0.16], [0.6, 'teGt', 0.2]]; MOVES.study.end = 0.86;
    TeM.fin('study', 0.86, { str: 0.5, wt: 6, wind: -0.1, keys: [[-0.54, 'teWh', 0.2], [-0.2, 'teWh', 0.1], [-0.06, 'tePt', 0.1, 'in'], [0.2, 'tePt', 0.2]] }, { tail: [[0.5, 'teGt', 0.2], [0.94, 'idle', 0.24]], end: 0.96 });
    const top = f => [f.x, f.y - (f.up || 0) - f.h * 0.96 - 3];
    // where the bird is, d seconds after it knocked into them: { x, y, z: in front or behind, a, dir, up }
    const BIRD = (S, f, d, T) => {
      const k = TeM.k(f), D = S.d, y = TeM.y(f), me = [S.v.x + D * 9, S.v.y - 40], flap = Math.sin(T * 38), tp = top(f); const orb = s => { const a = (-90 + 470 * s) * D2R * D; return [f.x + Math.sin(a) * 42 * k, lerp(y, tp[1] - 8, s) + Math.cos(a) * 12, Math.cos(a)]; };
      const O = 0.62, w = S.x ? S.x - S.t[0] : 0; let p, r; const f1 = t => {          // (as places, so that which way it points is where it's going)
        if (t < 0.1) { const u = out(t / 0.1), o = orb(0); return [lerp(f.x - D * 4, o[0], u), lerp(y, o[1], u) - 8 * Math.sin(Math.PI * u), 1]; } if (t < O) return orb((t - 0.1) / (O - 0.1)); const o = orb(1);
        if (w) { if (t < w - 0.12) { const u = s01((t - O) / Math.max(0.05, w - 0.12 - O)); return [lerp(o[0], tp[0] + D * 6, u), lerp(o[1], tp[1] - 58, u), 1]; } if (t < w) { const u = (t - w + 0.12) / 0.12; return [lerp(tp[0] + D * 6, tp[0], u * u), lerp(tp[1] - 58, tp[1] - 4, u * u), 1]; } const e = t - w; if (e < 0.2) return [tp[0] - D * 26 * out(e / 0.2), tp[1] - 4 - 30 * out(e / 0.2), 1]; const u = s01((e - 0.2) / 0.5); return [lerp(tp[0] - D * 26, me[0], u), lerp(tp[1] - 34, me[1], u) - 18 * Math.sin(Math.PI * u), 1]; }
        const u = s01((t - O) / 0.5); return [lerp(o[0], me[0], u), lerp(o[1], me[1], u) - 26 * Math.sin(Math.PI * u), 1];
      }; p = f1(d); r = f1(d - 0.03); const vx = p[0] - r[0], vy = p[1] - r[1], dir = Math.abs(vx) < 0.4 ? D : Math.sign(vx), a = clamp(Math.atan2(vy, Math.abs(vx) + 1.5), -1.1, 1.3); return { x: p[0], y: p[1], z: p[2], a: a * dir, dir, up: w && d > w - 0.12 && d < w ? 0.9 : flap, f1, gone: d > (w ? w + 0.78 : O + 0.58) };
    };
    const body = (S, q, T, side) => { const d = S.since(0, T); if (d < 0) return; const f = S.foe(), b = BIRD(S, f, d, T); if (b.gone) return; TeL.sheet(q, B => { const C = Duo.ramp(TeL.L); for (let i = 1; i < 34; i++) { const t = d - i * 0.013; if (t < 0.02) break; const p = b.f1(t); if (p[2] * side >= 0 && i % 3) B.dot(p[0], p[1], 0.75 * (1 - i / 34), C); } if (b.z * side >= 0) B.bird(b.x, b.y, 1.15, b.a, b.dir, b.up); }); };
    PtK.add('study', {
      after: 0.7, quiet: ['x'], stops: { 0: 0.06, x: 0.1 }, tick(S, T) { TeM.tick(S, T, { noX: true }); }, ev: S => [[S.at[0] + 0.12, s => { if (s.g[0]) s.snd('teBird', 0); }], [S.at[0] + 0.3, s => { if (s.g[0]) s.snd('teWingS', 5); }]].concat(S.x ? [[S.x - 0.36, s => s.snd('teBird', 1)], [S.x + 0.3, s => s.snd('teBird', 2)]] : []),
      cam: S => [...TeM.cam(S, S.at[0], { z: 1.22, hold: S.x ? 0.5 : 0.62, y: S.foe().cy - 14 }), ...(S.x ? [TeM.both(S, S.x - 0.2, { y: 222 }), [S.x - 0.06, S.tgt.x - S.d * 24, S.foe().cy - 22, 2.15, 'io'], [S.x + 0.34, S.tgt.x - S.d * 28, S.foe().cy - 20, 2.1], [S.x + 0.8]] : TeM.back(S, S.at[0] + 0.62))],
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('tePeck'); S.snd('teFlutter', 0.6, 0.05); S.shake(2.6, 0.22); S.light(f.cx, top(f)[1], 44, [200, 255, 140], 0.26, 0.24); S.rim(f.cx, 80, 0.7, 0.3); } else { S.snd('teThunk', 0.2); S.rim(f.cx, 70, 0.5, 0.24); } },
      mid: S => [{ y: S.by(-1), draw: (q, T) => { const d = S.since(0, T), f = S.foe(); if (d > 0.1 && d < 0.8 && S.a.blows[0].grade === 'clean') { const k = Math.sin(Math.PI * clamp((d - 0.1) / 0.6, 0, 1)), c = TeL.L[4]; for (const [x, y] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) Duo.shape(q, f.v, c, { dx: x, dy: y, alpha: Math.min(1, k * 1.4) }); } body(S, q, T, -1); } }, { y: S.by(1), draw: (q, T) => body(S, q, T, 1) }],
      front(q, T, S) {
        const f = S.foe(), d = S.since(0, T), x = S.since('x', T), P = [f.cx - S.d * 4, TeM.y(f)]; TeL.sheet(q, B => { TeM.wide(B, S, 0, T); if (d < 0) TeM.fly(B, S, 0, T, P, {}); else { if (d < 0.6) B.fling(P[0], P[1], d, 5, { a: S.d > 0 ? 200 : -20, fan: 160, v: 90, s: 2.6, life: 0.6 }); }
          if (x >= 0) { const t = top(f); for (let i = 0; i < 9; i++) { const u = x / 0.24; if (u < 1) { const b = (-172 + 164 * i / 8) * D2R, r0 = 8 + 20 * out(u), r1 = r0 + 13 * (1 - u); B.needle(t[0] + Math.cos(b) * r0, t[1] + Math.sin(b) * r0, t[0] + Math.cos(b) * r1, t[1] + Math.sin(b) * r1, 1.8 * (1 - u), TeL.B, { peak: 0.3 }); } } B.fling(t[0], t[1], x, 12, { a: -90, fan: 200, v: 150, s: 3.6, life: 1.2, seed: 5 }); } });
      },
    });
  }

  // ---------------------------------------------------------------- PINNING SHOT: roots
  // It goes through their foot and on into the floor, and what it touched down there comes up: roots, round their legs, pulled tight.
  // One more: she stamps. The roots stand up with them in their hold, and put them down again.
  {
    TeM.P({ tePiU: { from: 'idle', ff: 9, ffy: 12, fb: -4, lean: -3, tip: -4, lHx: 9, lHy: -20, wa: -20, rEx: -7, rEy: -24, rHx: -8, rHy: -33 }, tePiU2: { from: 'idle', ff: 9, ffy: 14, fb: -4, lean: -4, tip: -8, lHx: 9, lHy: -21, wa: -26, rEx: -7, rEy: -25, rHx: -7, rHy: -35 }, tePiD: { from: 'idle', ff: 9, fb: -7, drop: 7, lean: 5, tip: 10, lHx: 9, lHy: -15, wa: 30, rEx: 5, rEy: -14, rHx: 11, rHy: -7 } });
    TeM.fin('pinShot', 0.94, { str: 0.9, wt: 11, wind: -0.1, keys: [[-0.56, 'tePiU', 0.2], [-0.12, 'tePiU2', 0.34], [0, 'tePiD', 0.075, 'in'], [0.3, 'tePiD', 0.2]] }, { tail: [[0.56, 'settle', 0.2], [0.8, 'idle', 0.24]], end: 0.84 });
    const N = 7, ROOT = (S, f, i, T, at = S.t[0] + 0.03) => {          // one root: out of the floor beside them, up, over to the other side and round
      const k = Math.max(0.9, TeM.k(f)), h = j => hash2(i, j, 131), s = i % 2 ? 1 : -1, d = T - at - 0.035 * (i % 4), x = S.since('x', T), tight = 1 - 0.18 * s01((d - 0.24) / 0.1), up = f.up || 0, H = f.h * (0.18 + 0.44 * h(1)) + up, r = (15 + 6 * h(2)) * k * tight, ox = f.x + s * (20 + 16 * h(3)) * k, z0 = h(4) > 0.45 ? 1 : -1, y = f.y, wob = up > 4 ? Math.sin(T * 9 + i) * 2 : 0;
      const P = SiL.curve([[ox, y + z0 * 5, z0], [ox + s * 7 * h(5) + wob, y - H * 0.55, z0], [f.x + s * r * 0.75, y - H * 0.92, z0], [f.x - s * r * 0.6, y - H - 4 + z0 * 5, z0], [f.x - s * r * 1.02, y - H - 9, 0.02 * z0], [f.x - s * r * 0.3, y - H - 15 - z0 * 3, -z0], [f.x + s * r * 0.7, y - H - 13, -z0]], 46);
      const go = S.x ? (x < 0 ? -1 : x - 0.3) : S.outAt == null ? -1 : T - S.outAt - 0.3; return { P, k: out(d / 0.2), w: (3.8 + 1.8 * h(6)) * Math.sqrt(k) * (S.x ? 1.12 : 1), eat: go > 0 ? clamp(go / 0.4, 0, 1) : 0 };
    };
    const roots = (S, q, T, side) => { if (!(S.g[0] > 0) || T < S.t[0]) return; const f = S.foe(); TeL.sheet(q, B => { for (let i = 0; i < N; i++) { const r = ROOT(S, f, i, T); if (r.k > 0 && r.eat < 1) B.branch(r.P, r.w, 1.2, { k: r.k, side, seed: i + 2, thorn: 3.4, space: 15, eat: r.eat, leaf: i % 3 === 0 ? 3.4 : 0, each: 17, t: T }); } }); };
    // SPREADING ROOTS (her boon, 2026-12-31, js/sigboons.js): after a Clean shot they don't stop there. They run on along the floor and come up round everybody else (S.mem.rt.to);
    // with nobody else there they come up round the same one again, and more of them.
    const there = (S, o, i) => S.mem.rt.T + 0.1 + 0.03 * i + clamp(Math.hypot(o.x - S.tgt.x, (o.y - S.tgt.y) * 1.6) / 620, 0.12, 0.34);          // when they've reached o
    const letGo = (S, T) => { const x = S.since('x', T), go = S.x ? (x < 0 ? -1 : x - 0.3) : S.outAt == null ? -1 : T - S.outAt - 0.3; return go > 0 ? clamp(go / 0.4, 0, 1) : 0; };
    const run = (S, q, T) => { const rt = S.mem.rt, eat = letGo(S, T); if (!rt.to.length || eat >= 1) return; TeL.sheet(q, B => { rt.to.forEach((o, i) => {
      const t0 = rt.T + 0.03 * i, t1 = there(S, o, i), k = clamp((T - t0) / (t1 - t0), 0, 1); if (k <= 0) return; const a = [S.tgt.x, S.tgt.y + 1], dx = o.x - a[0], dy = o.y + 1 - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(3, Math.round(L / 26));
      for (let j = 0; j < 3; j++) { const P = []; for (let s = 0; s <= n; s++) { const u = s / n, w = Math.sin(u * Math.PI * (n * 0.62) + j * 2.1 + i) * (6 + 3 * hash2(j, i, 41)) * Math.min(1, u * 4, (1 - u) * 4 + 0.35); P.push([a[0] + dx * u + nx * w, a[1] + dy * u + ny * w * 0.55 + (j - 1) * 2, 1]); } B.branch(SiL.curve(P, 14 + n * 9), [4.4, 3, 2.4][j], [2.6, 1.6, 1.2][j], { k: k * [1, 0.94, 0.86][j] + (k >= 1 ? [0, 0.06, 0.14][j] : 0), seed: 31 + j * 5 + i, thorn: 3, space: 16, eat, leaf: j ? 3.2 : 0, each: 21, t: T }); }
      const u = (T - t1) / 0.7; if (k < 1) B.chips(a[0] + dx * k, a[1] + dy * k - 1, 0.06 + 0.05 * hash2(Math.floor(T * 30), i, 3), 4, { a: -90, fan: 120, v: 120, s: 2.2, seed: Math.floor(T * 24) + i }); else if (u < 1) B.chips(o.x, o.y - 1, T - t1, 10, { a: -90, fan: 150, v: 170, s: 2.8, w: 22, floor: o.y + 5, life: 0.7, seed: 11 + i });
    }); }); };
    const round = (S, o, i, q, T, side) => { const at = there(S, o, i); if (T < at) return; const f = S.foe(o); TeL.sheet(q, B => { for (let j = 0; j < 6; j++) { const r = ROOT(S, f, j + 3 + i * 5, T, at); if (r.k > 0 && r.eat < 1) B.branch(r.P, r.w * 0.94, 1.1, { k: r.k, side, seed: j + 13 + i, thorn: 3.2, space: 15, eat: r.eat, leaf: j % 3 === 0 ? 3.2 : 0, each: 17, t: T }); } }); };
    const again = (S, q, T, side) => { const at = S.mem.rt.T + 0.12, f = S.foe(); if (T < at) return; TeL.sheet(q, B => { for (let j = 0; j < 7; j++) { const r = ROOT(S, f, j + 20, T, at); if (r.k > 0 && r.eat < 1) B.branch(r.P, r.w * 1.16, 1.3, { k: r.k, side, seed: j + 23, thorn: 3.8, space: 14, eat: r.eat, leaf: j % 2 ? 0 : 3.8, each: 16, t: T }); } }); };
    const wideShot = S => { const X = [S.tgt, ...S.mem.rt.to], a = Math.min(...X.map(u => u.x)), b = Math.max(...X.map(u => u.x)), y = (Math.min(...X.map(u => u.y)) + Math.max(...X.map(u => u.y))) / 2 - 26; return [(a + b) / 2, y, clamp(AW / (b - a + 190), 1.15, 1.9)]; };
    PtK.add('pinShot', {
      reach(S, to) { S.mem.rt = { T: PtK.T(S, View.F.t), to }; S.ver++; if (S.J) { for (const L of S.J.L) L.seg.length = 1; this.foes(S, S.J); } },          // (js/sigfx.js, 'roots')
      after: 0.8, quiet: ['x'], stops: { 0: 0.09, x: 0.15 }, tick(S, T) { TeM.tick(S, T, { noX: true }); },
      foes(S, J) { const i = TeM.me(S, J); if (!TeM.in(S, 0)) return; TeM.knock(S, J, i, S.at[0], 5, 0.2); const rt = S.mem.rt; if (rt) { rt.to.forEach((o, n) => { const j = J.L.findIndex(L => L.u === o), t = j < 0 ? 0 : there(S, o, n); if (j < 0) return; J.go(j, t + 0.2, { x: J.of(j).x + (Math.sign(S.tgt.x - o.x) || 1) * 6, t: 0.07, hit: true, then: 'rest' }); J.home(j, t + 0.62, 0.4); }); if (!rt.to.length) { J.go(i, rt.T + 0.36, { x: J.of(i).x - S.d * 5, t: 0.06, hit: true, then: 'rest' }); if (!S.x) J.home(i, rt.T + 0.8, 0.4); } } if (S.x) { J.go(i, S.x - 0.5, { up: 50, t: 0.34, ease: 'io', then: 'hang', hit: true, spin: -14 }); J.go(i, S.x - 0.07, { up: 0, t: 0.07, ease: 'in', then: 'bounce', spin: 14 }); J.home(i, S.x + 0.56, 0.4); } },
      ev: S => [[S.at[0] + 0.03, s => { if (s.g[0]) { s.snd('teRoot', 0.5); s.snd('teTight', null, 0.18); } }]].concat(S.x ? [[S.x - 0.5, s => s.snd('teRoot', 1)]] : []).concat(S.mem.rt ? (S.mem.rt.to.length ? [[S.mem.rt.T, s => s.snd('teRoot', 0.8)], ...S.mem.rt.to.map((o, i) => [there(S, o, i) + 0.12, s => { s.snd('teTight', null, 0.03 * i); s.rim(o.x, 60, 0.4, 0.24); }])] : [[S.mem.rt.T + 0.1, s => s.snd('teRoot', 1)], [S.mem.rt.T + 0.3, s => { s.snd('teTight'); s.shake(2.6, 0.2); }]]) : []),
      cam: S => { const f = S.foe(), W = S.mem.rt && S.mem.rt.to.length ? wideShot(S) : null; return [...TeM.cam(S, S.at[0], { t0: 0.24, z: 1.26, hold: W ? 0.16 : S.x ? 0.3 : 0.5 }), ...(W ? [[S.at[0] + 0.42, ...W, 'io']] : []), ...(S.x ? [W ? [S.x - 0.16, W[0], W[1], W[2] * 0.985, 'lin'] : TeM.both(S, S.x - 0.3, { y: 226 }), [W ? S.x - 0.05 : S.x - 0.1, lerp(S.x0, S.tgt.x, 0.52), 224, 1.9, 'lin'], [S.x + 0.02, S.tgt.x - S.d * 44, S.tgt.y - 28, 2.3, 'in'], [S.x + 0.5, S.tgt.x - S.d * 44, S.tgt.y - 30, 2.24], [S.x + 0.9]] : TeM.back(S, S.at[0] + (W ? 0.95 : 0.5)))]; },
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('teSlam', 0.8); S.shake(6, 0.44); S.rim(f.cx, 90, 0.5, 0.3); Fx.dust({ x: f.x, y: f.y, dir: 1, n: 12, t0: View.F.t }); Fx.dust({ x: f.x, y: f.y, dir: -1, n: 12, t0: View.F.t }); } else { S.snd('teThunk', 0.6); S.shake(2, 0.2); Fx.dust({ x: f.x, y: f.y, dir: S.d, n: 5, t0: View.F.t }); } },
      floor(q, T, S) {          // the ground broken open where they came up
        if (!(S.g[0] > 0) || T < S.t[0]) return; if (S.mem.rt) run(S, q, T); const f = S.foe(), k = TeM.k(f), d = T - S.t[0], x = S.since('x', T), fade = S.outAt == null ? 1 : 1 - s01((T - S.outAt - 0.5) / 0.4), e = out(d / 0.16) + (x >= 0 ? 0.7 * out(x / 0.12) : 0); if (fade <= 0) return; q.globalAlpha = fade; for (let i = 0; i < 9; i++) { const h = hash2(i, 3, 77), h2 = hash2(i, 4, 77), a = (i + h * 0.7) / 9 * TAU, L = (20 + 26 * h2) * k * e; let X = f.x + Math.cos(a) * 9 * k, Y = f.y + 1 + Math.sin(a) * 3; for (let s = 0; s < L; s += 1) { X += Math.cos(a + 0.7 * Math.sin(s * 0.22 + i)) ; Y += Math.sin(a + 0.7 * Math.sin(s * 0.22 + i)) * 0.32; const w = s < L * 0.5 ? 2 : 1; q.fillStyle = '#120b08'; q.fillRect(Math.round(X), Math.round(Y), w, 1); q.fillStyle = '#7a6248'; q.fillRect(Math.round(X), Math.round(Y) + 1, w, 1); } }
      },
      mid: S => { const rt = S.mem.rt, L = [{ y: S.by(-1), draw: (q, T) => { roots(S, q, T, -1); if (rt && !rt.to.length) again(S, q, T, -1); } }, { y: S.by(1), draw: (q, T) => { roots(S, q, T, 1); if (rt && !rt.to.length) again(S, q, T, 1); } }]; if (rt) rt.to.forEach((o, i) => { for (const s of [-1, 1]) L.push({ y: () => o.y + s * 0.6, draw: (q, T) => round(S, o, i, q, T, s) }); }); return L; },
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), P = [f.x + S.d * 9, f.y - 1], d = S.since(0, T), x = S.since('x', T); TeL.sheet(q, B => { TeM.wide(B, S, 0, T); if (d < 0) TeM.fly(B, S, 0, T, P, {}); else { const m = TeM.shot(S, 0), a = m ? ang(m.from, P) + S.d * 0.34 : 0.4, e = S.x && T > S.x - 0.4 ? T - S.x + 0.4 : -1; if (m && e < 0.4 && !(S.outAt != null && T > S.outAt + 0.4)) B.arrow(P[0] - S.d * 4, P[1], a, { bend: Math.sin(d * 70) * 3 * Math.max(0, 1 - d / 0.35) }); B.chips(P[0], P[1], d, 9, { a: -90, fan: 130, v: 150, s: 2.4, R: TeL.W, floor: f.y + 6, life: 0.7 }); }
          if (x >= 0) { B.chips(f.x, f.y - 3, x, 26, { a: -90, fan: 170, v: 260, s: 4, w: 40 * k, floor: f.y + 8, life: 0.9, seed: 3 }); B.fling(f.x, f.y - 10, x, 12, { a: -90, fan: 190, v: 210, s: 4, w: 30, floor: f.y + 6, life: 1.2, seed: 6 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- GALE SHOT: a tunnel of wind
  // Wind winds itself round the arrow as she draws. It goes with it, through them, and shoves them back; and then it comes round over the top, home, and stays about her feet: that's the Haste.
  // One more: she calls it, and it turns round and hits them in the back.
  {
    TeM.P({ teGaR: { from: 'idle', ff: 7, fb: -7, drop: 2, lean: -3, tip: -8, lHx: 10, lHy: -26, wa: -30, lEy: -23, rEx: -6, rEy: -26, rHx: -2, rHy: -34 }, teGaY: { from: 'idle', ff: 4, fb: -10, drop: 7, lean: -5, tip: -4, lHx: 8, lHy: -17, wa: 26, rEx: -9, rEy: -17, rHx: -15, rHy: -14 } });
    TeM.fin('galeShot', 1.0, { str: 1.0, mag: 0.7, wt: 11, wind: -0.1, keys: [[-0.52, 'teGaR', 0.24], [-0.14, 'teGaR', 0.2], [0, 'teGaY', 0.09, 'in'], [0.34, 'teGaY', 0.2]] }, { tail: [[0.62, 'settle', 0.22], [0.9, 'idle', 0.24]], end: 0.94 });
    const TUN = (S, q, T, side) => { const d = S.since(0, T), m = TeM.shot(S, 0); if (d < 0 || d > 0.6 || !m) return; const f = S.foe(), k = TeM.k(f), y = TeM.y(f), X1 = clamp(f.x + S.d * 190, -20, AW + 20), al = 1 - s01((d - 0.28) / 0.32), rear = s01((d - 0.1) / 0.45); TeL.sheet(q, B => { for (let i = 0; i < 4; i++) { const P = TeL.helix(m.from[0], m.from[1], X1, y, 3, (17 + 10 * i) * k * (0.75 + 0.5 * out(d / 0.3)), 4.4 - 0.5 * i, i * 1.7 - T * 26 * S.d, 110); B.band(P, (3.4 + i) * (0.4 + 0.6 * al), TeL.A, { side, from: rear * 0.8, to: clamp(0.5 + d * 9, 0, 1), sheer: 0.3 + 0.4 * (1 - al), k: al, peak: 0.6, edge: i % 2 ? 1 : -1, seed: i * 7 }); } }); };
    // called back: a big hook of it out of the right, down, and into their back (side 0: what goes past behind them, 1: in front, thinner)
    const HOOK = (S, q, T, side) => { const x = T - S.x; if (!S.x || x < -0.34 || x > 0.56) return; const f = S.foe(), D = S.d, y = S.tgt.y - 30, X = S.tgt.x + D * 14, u = (x + 0.34) / 0.34, C = SiL.curve([[X - D * 20, y - 96], [X + D * 60, y - 122], [X + D * 136, y - 84], [X + D * 124, y - 14], [X + D * 40, y + 6], [X - D * 50, y - 20], [X - D * 130, y - 74], [X - D * 170, y - 130]], 90), to = x < 0 ? 0.62 * u * u : lerp(0.62, 1, out(x / 0.24)), fr = x < 0 ? Math.max(0, to - 0.46) : lerp(0.16, 0.98, s01(x / 0.46)), k = x < 0.16 ? 1 : 1 - s01((x - 0.16) / 0.4);
      TeL.sheet(q, B => { TeL.gust(B, C, fr, to, side ? { n: 3, gap: 17, W: 3, taper: true, t: T, k, seed: 5, sheer: 0.4 } : { n: 6, gap: 9, W: 6.4, taper: true, t: T, k, seed: 2, sheer: 0.22 }); if (side) for (let i = 0; i < 9; i++) { const s = clamp(to - 0.045 * i, 0, 1), p = C[Math.round(s * 90)]; if (s > fr) B.leaf(p[0], p[1] + (hash2(i, 7, 2) - 0.5) * 40, 4.6, T * 9 + i, Math.cos(T * 8 + i * 2), i % 3 ? TeL.L : TeL.R); } }); };
    PtK.add('galeShot', {
      after: 0.8, quiet: ['x'], stops: { 0: 0.1, x: 0.14 }, tick(S, T) { TeM.tick(S, T, { noX: true, snd: 'teHeavy' }); },
      foes(S, J) { const i = TeM.me(S, J), L = J.of(i); if (!TeM.in(S, 0)) return; J.go(i, S.at[0], { x: L.x + S.d * 34, t: 0.24, ease: 'out', then: 'rest' }); if (S.x) { J.up(i, S.x, { h: 62, t: 0.34, dx: -S.d * 46, spin: -S.d * 330 }); J.home(i, S.x + 0.98, 0.42); } else J.home(i, S.at[0] + 0.44, 0.4); },
      ev: S => [[S.at[0] - 0.7, s => s.snd('teGust', 0.2, 0, -1)], [S.at[0] + 0.24, s => { if (s.g[0]) s.snd('teGust', 0.4, 0.05); }]].concat(S.x ? [[S.x - 0.3, s => s.snd('teGust', 0.8, 0, 1)]] : []),
      cam: S => { const f = S.foe(); return [...TeM.cam(S, S.at[0], { t0: 0.4, z: 1.12, hold: 0.2, x: S.tgt.x - S.d * 20 }), TeM.both(S, S.at[0] + 0.52, { y: 214, pad: 190 }), ...(S.x ? [TeM.both(S, S.x - 0.12, { y: 216, pad: 170, at: 0.54 }), [S.x + 0.1, S.tgt.x - S.d * 50, S.tgt.y - 62, 1.95, 'out'], [S.x + 0.55, S.tgt.x - S.d * 60, S.tgt.y - 60, 1.9], [S.x + 0.95]] : TeM.back(S, S.at[0] + 1.0))]; },
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('teGale'); S.snd('teFlutter', 1, 0.2); S.shake(5, 0.4, -S.d); S.rim(f.cx + S.d * 40, 120, 0.8, 0.34); } else { S.snd('teThunk', 0.7); S.snd('teGust', 0.7, 0, 1); S.shake(3, 0.3, S.d); S.rim(f.cx, 90, 0.5, 0.3); } },
      mid: S => [{ y: S.by(-1), draw: (q, T) => { TUN(S, q, T, -1); HOOK(S, q, T, 0); } }],
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), D = S.d, y = TeM.y(f), P = [f.cx - D * 3, y], d = S.since(0, T), x = S.since('x', T), v = S.v, L = S.at[0]; TUN(S, q, T, 1); HOOK(S, q, T, 1); TeL.sheet(q, B => {
          TeM.wide(B, S, 0, T);
          // it winds round the arrow while she draws
          if (!TeM.shot(S, 0) && T > L - 0.8 && !(S.mem.sh && S.mem.sh[0] && S.mem.sh[0].gone)) { const u = s01((T - L + 0.8) / 0.7), t = TeM.tip(S); for (let i = 0; i < 3; i++) { const H = TeL.helix(t[0] - D * 22, t[1], t[0] + D * (4 + 12 * u), t[1], (5 + 9 * u) * (1 + 0.24 * i), 2, 2.1, i * 2.1 - T * (12 + 12 * u) * D, 40); B.band(H, 1.6 + 1.7 * u, TeL.A, { k: 0.4 + 0.6 * u, sheer: 0.24, flat: true }); } for (let i = 0; i < 4; i++) { const h = hash2(i, 5, 3), a = T * (7 + 3 * h) + i * 1.6, r = 26 - 10 * u; if (u > 0.15 + 0.15 * i) B.leaf(t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r * 0.6, 3.2, a + 1.5, Math.cos(T * 9 + i), i % 3 ? TeL.L : TeL.R); } }
          if (d < 0) TeM.fly(B, S, 0, T, P, { sc: 1.2, wake: { n: 5, w: 2 } }); else if (d < 0.5) { const X = P[0] + D * 620 * d; if (X < AW + 40 && X > -40) B.arrow(X, y, D > 0 ? 0 : Math.PI, { sc: 1.2 }); B.fling(P[0], y, d, 16, { a: D > 0 ? 0 : 180, fan: 60, v: 330, s: 4.4, g: 60, life: 1, seed: 2, R2: TeL.R, h: 30 }); }
          // round over the top, back to her (or, called again, no further than half way)
          if (d > 0.18 && !(S.x && x > -0.32)) { const u = (d - 0.18) / 0.5, me = [v.x, v.y - 12], C = SiL.curve([[f.x + D * 120, y - 4], [f.x + D * 128, y - 74], [f.x + D * 40, y - 112], [lerp(f.x, me[0], 0.5), y - 104], [me[0] + D * 26, me[1] - 40], [me[0] - D * 8, me[1] + 6]], 60); if (u < 1.5) { TeL.gust(B, C, clamp(u * 1.25 - 0.62, 0, 1), clamp(u * 1.15, 0, 1), { n: 4, gap: 7, W: 3.2, taper: true, t: T, k: 1 - s01((u - 1) / 0.5) }); for (let i = 0; i < 5; i++) { const s = clamp(u * 1.12 - 0.07 * i, 0, 1), p = C[Math.round(s * 60)]; if (s > 0.02 && s < 0.98) B.leaf(p[0], p[1] + 8 * Math.sin(T * 9 + i * 2), 3.6, T * 7 + i, Math.cos(T * 8 + i), i % 3 ? TeL.L : TeL.R); } }
            const h = d - 0.62; if (h > 0 && h < 0.75) for (let i = 0; i < 3; i++) B.band(SiL.round(v.x, v.y - 5 - 11 * i, 13 + 4 * i, 5, T * 700 * D + i * 120, T * 700 * D + i * 120 + 220, {}), 2.4, TeL.A, { k: Math.min(1, h * 6) * (1 - s01((h - 0.4) / 0.35)), sheer: 0.3 }); }
          if (x >= 0) { B.fling(f.cx, f.cy, x, 18, { a: D > 0 ? 200 : -20, fan: 120, v: 280, s: 4.6, life: 1.2, seed: 9, R2: TeL.R, floor: f.y + 6 }); }
        });
      },
    });
  }
}
