'use strict';
// The Quickscale's effects and sounds (plan 30 section 11): the glint that runs down its back, the silver smear of a
// dart, the grit its feet throw when they scrabble, its streak off the stage, the scales it sheds when it is caught,
// its hop aside from a blow it slips. Its look is js/foes/quickscale.js, its rules js/foes/quickscale-moves.js.

const QS_FX = { grit: ['#2a2622', '#4a423a', '#6e6458', '#948878'], silver: ['#ffffff', '#d2deec', '#a6b6cc', '#76869e', '#4a566e', '#2e3648'] };

// where it stands, mid-move: its home plus the pose's own place (ox forward, oz toward the viewer)
function qsAt(V, a, t) {
  const p = poseAt(actionKeys(a), QS_POSES, 'idle', V.dispTime ? V.dispTime(a, t) : t);
  return { x: a.actor.x - (p.ox || 0), y: a.actor.y + (p.oz || 0), p };
}

// a puff of grit off the floor where its feet push or stop: a few pixels thrown low along the floor, under it (a body
// this small would be lost in the stage's usual dust cloud)
const qsPuff = o => Fx.kind('qsPuff', Object.assign({ life: 0.42, n: 4, dir: 1 }, o));
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('qsPuff');
Object.assign(FX_KINDS, {
  qsPuff(q, e, u, dt) {
    const n = (e.n || 4) * 2;
    for (let i = 0; i < n; i++) {
      const k = easeOut(clamp(dt / (e.life * 0.7), 0, 1)), sp = 5 + hash2(i, e.seed, 1) * 12, X = Math.round(e.x + e.dir * sp * k + (hash2(i, e.seed, 2) - 0.5) * 6);
      const Y = Math.round(e.y - hash2(i, e.seed, 3) * 3 * Math.sin(Math.PI * k));
      if (bayer(X, Y + i) < u * 1.1) continue;
      fxPx(q, X, Y, QS_FX.grit[1 + (i % 3)]);
    }
  },
  // a glint off its back: a four-point star of light, a cross that grows and dies in a third of a second
  qsGlint(q, e, u, dt) {
    const k = 1 - u, L = Math.round(2 + 5 * Math.sin(Math.PI * Math.min(1, u * 1.6))), X = Math.round(e.x), Y = Math.round(e.y);
    if (k <= 0) return;
    for (let i = -L; i <= L; i++) {
      const a = Math.abs(i), c = a === 0 ? QS_FX.silver[0] : a < L * 0.4 ? QS_FX.silver[1] : QS_FX.silver[a < L * 0.75 ? 2 : 3];
      if (a > 1 && bayer(X + i, Y) > 0.85 - u * 0.6) continue;
      fxPx(q, X + i, Y, c); if (a <= L * 0.6) fxPx(q, X, Y + Math.round(i * 0.7), c);
    }
    if (u < 0.5) { fxPx(q, X - 1, Y - 1, QS_FX.silver[2]); fxPx(q, X + 1, Y + 1, QS_FX.silver[2]); fxPx(q, X + 1, Y - 1, QS_FX.silver[3]); fxPx(q, X - 1, Y + 1, QS_FX.silver[3]); }
  },
  // the smear a dart leaves: three thin silver lines from where it was to where it is, broken, thinning from the back
  qsTrail(q, e, u, dt) {
    const n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)), grow = clamp(dt / 0.08, 0, 1);
    for (let i = 0; i <= n * grow; i++) {
      const k = i / n, x = Math.round(lerp(e.x0, e.x1, k)), y = lerp(e.y0, e.y1, k);
      if (k < u * 1.4 - 0.2) continue;          // (it clears from the far end)
      for (let j = -1; j <= 1; j++) {
        if (hash2(i >> 1, j + 5, e.seed) < 0.3 + 0.4 * u) continue;
        const c = QS_FX.silver[clamp(Math.abs(j) * 2 + Math.round((1 - k) * 2) + Math.round(u * 2), 0, 5)];
        fxPx(q, x, Math.round(y + j * 2), c);
      }
    }
  },
  // grit kicked back off the floor as its feet scrabble: little stones in arcs behind it, bouncing, and a pale dust
  qsGrit(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const a = dt - hash2(i, e.seed, 1) * 0.12;
      if (a < 0 || a > e.life) continue;
      const vx = e.dir * (60 + hash2(i, e.seed, 2) * 110), vy = -30 - hash2(i, e.seed, 3) * 80;
      let x = e.x + vx * a, y = e.y + vy * a + 300 * a * a;
      if (y > e.floorY) y = e.floorY;
      if (a > e.life * 0.6 && hash2(i, Math.floor(a * 24), e.seed) < (a / e.life - 0.6) * 2.4) continue;
      const X = Math.round(x), Y = Math.round(y), c = QS_FX.grit[(i % 3) + (a < 0.1 ? 1 : 0)];
      fxPx(q, X, Y, c); if (i % 4 === 0) fxPx(q, X + 1, Y, QS_FX.grit[0]);
    }
  },
  // its flight: a long silver streak along the floor where it ran, bright at its head, breaking up from the tail
  qsStreak(q, e, u, dt) {
    const head = clamp(dt / e.run, 0, 1), x0 = e.x0, x1 = lerp(e.x0, e.x1, easeIn(head)), n = Math.round(Math.abs(x1 - x0)), dir = Math.sign(e.x1 - e.x0) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + dir * i), k = n ? i / n : 1, fade = (dt - e.run * 0.4) / (e.life - e.run * 0.4);
      if (fade > 0 && hash2(i >> 1, e.seed, 4) < fade * 1.3 + (1 - k) * 0.3) continue;
      const tone = k > 0.94 ? 0 : k > 0.75 ? 1 : k > 0.4 ? 2 : 3;
      fxPx(q, x, Math.round(e.y), QS_FX.silver[tone]);
      if (k > 0.6 && bayer(x, Math.round(e.y)) < 0.5) fxPx(q, x, Math.round(e.y - 2), QS_FX.silver[tone + 1]);
      if (k > 0.85) fxPx(q, x, Math.round(e.y + 1), QS_FX.silver[tone + 2]);
    }
  },
  // caught: scales knocked off its back, little silver flakes turning over as they fall, each flashing as it turns
  qsShed(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const a = dt - hash2(i, e.seed, 1) * 0.06;
      if (a < 0) continue;
      const vx = (hash2(i, e.seed, 2) - 0.35) * 120 * e.dir, vy = -50 - hash2(i, e.seed, 3) * 90;
      // (they flutter: drag slows them, they sway as they come down)
      const sl = 1 - Math.exp(-a * 3.2), x = e.x + vx * sl / 3.2 + Math.sin(a * 9 + i) * 3 * Math.min(1, a * 2), yy = e.y + vy * sl / 3.2 + 46 * a * a;
      const y = Math.min(e.floorY, yy), on = y >= e.floorY;
      if (a > e.life * 0.65 && hash2(i, Math.floor(a * 20), e.seed) < (a / e.life - 0.65) * 3) continue;
      const turn = Math.floor(a * 14 + i) % 4, X = Math.round(x), Y = Math.round(y);
      const c = on ? QS_FX.silver[4] : turn === 0 ? QS_FX.silver[0] : turn === 2 ? QS_FX.silver[4] : QS_FX.silver[2];
      fxPx(q, X, Y, c); if (turn !== 2 && !on) fxPx(q, X + 1, Y, QS_FX.silver[turn === 0 ? 1 : 3]);
    }
  },
});

// ---------------------------------------------------------------- its moves' effects
Object.assign(ART.quickscale, {
  // a blow on it that it slipped: the dodge in js/foes/quickscale.js (state), and a glint
  hitFx(v, t, dir, k, c) {
    Fx.kind('qsShed', { x: c.x, y: c.y - 2, dir, n: Math.round(4 + 6 * k), floorY: v.y + 2, life: 1, t0: t, seed: 21 });
  },
  actFx(V, a, t, due, dir) {
    const m = a.move, t0 = a.t0, u = a.actor;
    const dash = (key, ta, tb, glintAt) => {
      if (due(key, t0 + ta)) {
        const A = qsAt(V, a, t0 + ta), B = qsAt(V, a, t0 + tb);
        Sfx.play('qsSkitter', t0 + ta - t);
        qsPuff({ x: A.x, y: A.y, dir: Math.sign(A.x - B.x) || 1, n: 3, t0: t0 + ta });
        Fx.kind('qsTrail', { x0: A.x, y0: A.y - 9, x1: B.x, y1: B.y - 9, t0: t0 + ta + 0.03, life: 0.42, seed: 7 + ta * 10 });
      }
      if (due(key + 's', t0 + tb)) {
        const B = qsAt(V, a, t0 + tb);
        Sfx.play('qsStop', t0 + tb - t);
        qsPuff({ x: B.x, y: B.y, dir: Math.sign(B.x - qsAt(V, a, t0 + ta).x) || 1, n: 2, t0: t0 + tb });
        if (glintAt) Fx.kind('qsGlint', { x: B.x + 2, y: B.y - 13, t0: t0 + tb + 0.02, life: 0.32, seed: 9 });
      }
    };
    if (m === MOVES.qsDart) { dash('o', 0.12, 0.34, true); dash('b', 0.9, 1.14, true); }
    if (m === MOVES.qsLook) {
      if (due('tg', t0 + 1.06)) Sfx.play('qsTaste', t0 + 1.06 - t);
      for (const [k, at] of [['f1', 0.17], ['f2', 0.56], ['f3', 0.92]]) if (due(k, t0 + at)) Sfx.play('qsFlick', t0 + at - t);
    }
    if (m === MOVES.qsFreeze) {
      if (due('fz', t0 + 0.06)) { Sfx.play('qsFlat', t0 + 0.06 - t); const A = qsAt(V, a, t0 + 0.1); qsPuff({ x: A.x - 6, y: A.y, dir: -1, n: 2, t0: t0 + 0.12 }); qsPuff({ x: A.x + 8, y: A.y, dir: 1, n: 2, t0: t0 + 0.14 }); }
      if (due('tw', t0 + 1.08)) Sfx.play('qsFlick', t0 + 1.08 - t);
    }
    if (m.qsBolt) {
      // the scales stand up and flare (a glint and a cold light); it whips round; the scrabble (grit off its feet in
      // bursts, a scratching); the feet catch and it is gone in a streak, the dust of its going rolling after it
      if (due('up', t0 + 0.08)) { const A = qsAt(V, a, t0 + 0.12); Sfx.play('qsFlare', t0 + 0.08 - t); Fx.kind('qsGlint', { x: A.x + 4, y: A.y - 14, t0: t0 + 0.12, life: 0.34, seed: 13 }); Fx.kind('qsGlint', { x: A.x - 7, y: A.y - 11, t0: t0 + 0.2, life: 0.3, seed: 14 }); V.lights.push({ x: A.x, y: A.y - 10, r: 30, col: [210, 226, 255], a: 0.24, t0: t0 + 0.1, life: 0.35 }); }
      if (due('turn', t0 + 0.34)) Sfx.play('whoosh', t0 + 0.34 - t);
      for (let i = 0; i < 4; i++) {
        const at = t0 + 0.5 + i * 0.13;
        if (due('sc' + i, at)) { const A = qsAt(V, a, at); Fx.kind('qsGrit', { x: A.x - 8, y: A.y - 1, dir: -1, n: 7, floorY: A.y + 2, t0: at, life: 0.5, seed: 30 + i }); if (i % 2 === 0) qsPuff({ x: A.x - 10, y: A.y, dir: -1, n: 3, t0: at }); Sfx.play('qsScrab', at - t); }
      }
      if (due('go', t0 + 0.98)) {
        V.of(u).qsGone = t0 + 1.1;          // (its name and health go with it, main.js)
        const A = qsAt(V, a, t0 + 0.98);
        Sfx.play('qsBolt', t0 + 0.98 - t);
        qsPuff({ x: A.x - 6, y: A.y, dir: -1, n: 6, t0: t0 + 0.98 }); Fx.kind('qsGrit', { x: A.x - 6, y: A.y - 1, dir: -1, n: 10, floorY: A.y + 2, t0: t0 + 0.98, life: 0.6, seed: 39 });
        Fx.kind('qsStreak', { x0: A.x, x1: A.x + 340, y: A.y - 8, run: 0.6, t0: t0 + 1.0, life: 1.0, seed: 41 });
        V.lights.push({ x: A.x, y: A.y - 8, r: 36, col: [210, 226, 255], a: 0.2, t0: t0 + 1.0, life: 0.3 });
      }
      if (due('away', t0 + 1.2)) V.num(u, u.x, u.y - 22, 'IT GOT AWAY!', 'word', t0 + 1.2, { by: u });
    }
  },
});

// a blow it slipped: it hops aside (toward the viewer or away, whichever is clear), a glint off its back
function qsDodge(V, u, t, dir) {
  const v = V.of(u);
  if (!v || u.down) return;
  const sd = hash2(Math.floor(t * 10), u.id, 97) < 0.5 ? 1 : -1;
  v.qsDodge = { t0: t, dz: sd * 9, dx: -dir * 7, yaw: sd * 26 };
  Fx.kind('qsGlint', { x: u.x + dir * 2, y: u.y - 14, t0: t + 0.04, life: 0.3, seed: 17 });
  qsPuff({ x: u.x, y: u.y, dir: -dir, n: 2, t0: t });
  Sfx.play('qsSkitter');
}
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'land' && e.evaded && e.act && e.act.target && e.act.target.kind === 'quickscale' && e.act.actor.side === 'hero') qsDodge(this, e.act.target, e.t, this.dirOf(e.act.actor));
    return r;
  };
  // one a sweeping blow reached that it slipped: MISS, and the dodge, instead of a 0
  const sl0 = View.splashLands;
  View.splashLands = function (e) {
    const ev = (e.splash || []).filter(s => s.evaded);
    if (!ev.length) return sl0.call(this, e);
    const all = e.splash;
    e.splash = all.filter(s => !s.evaded);
    const r = sl0.call(this, e);
    e.splash = all;
    for (const s of ev) { this.num(s.unit, null, 0, 'MISS', 'word', e.t + 0.03); qsDodge(this, s.unit, e.t + 0.02, this.dirOf(e.act.actor)); }
    return r;
  };
}

// ---------------------------------------------------------------- its sounds (the same form as js/sfx.js)
Object.assign(SOUNDS, {
  // little claws on stone, very fast
  qsSkitter(S, t) {
    for (let i = 0; i < 6; i++) S.burst(t + i * 0.028, { dur: 0.012, f: 3200 + (i % 3) * 700, q: 3, gain: 0.06 - i * 0.006 });
    S.scrape(t, { dur: 0.16, f0: 4200, f1: 2600, q: 3, gain: 0.03, flutter: 120, peak: 0.2 });
  },
  // a dead stop: one scuff
  qsStop(S, t) { S.burst(t, { dur: 0.04, f: 1800, f1: 700, q: 1.5, gain: 0.07 }); },
  // the head's flick: a tiny tick
  qsFlick(S, t) { S.burst(t, { dur: 0.008, f: 5200, q: 4, gain: 0.04 }); },
  // its tongue tasting the air: a faint, quick hiss
  qsTaste(S, t) { S.noise(t, 0.12, { filter: 'highpass', f0: 5000, f1: 6500, q: 1, gain: 0.025, attack: 0.02 }); },
  // pressed flat: a soft brush on the floor
  qsFlat(S, t) { S.swish(t, { dur: 0.14, f0: 900, fp: 1600, f1: 700, q: 0.8, gain: 0.05, peak: 0.3 }); },
  // its scales standing up: a bright shiver, like a chain of tiny bells
  qsFlare(S, t) {
    for (let i = 0; i < 5; i++) S.tone(t + i * 0.035, 0.18, { type: 'sine', f0: 2400 + i * 330, f1: 2300 + i * 330, gain: 0.018, attack: 0.004 });
    S.noise(t, 0.2, { filter: 'highpass', f0: 6000, f1: 7000, q: 1, gain: 0.03, attack: 0.01 });
  },
  // scrabbling for a grip
  qsScrab(S, t) {
    for (let i = 0; i < 4; i++) S.burst(t + i * 0.022, { dur: 0.015, f: 2600 + (i % 2) * 900, q: 2, gain: 0.07 });
    S.scrape(t, { dur: 0.1, f0: 3000, f1: 1600, q: 2, gain: 0.05, flutter: 160, peak: 0.1 });
  },
  // gone: a whip of air and a skitter fading off to the right
  qsBolt(S, t) {
    S.swish(t, { dur: 0.3, f0: 600, fp: 3200, f1: 1800, q: 0.9, gain: 0.14, peak: 0.15, pan: 0.6, air: 0.3 });
    for (let i = 0; i < 8; i++) S.burst(t + 0.02 + i * 0.03, { dur: 0.01, f: 3600 + (i % 3) * 500, q: 3, gain: 0.05 * (1 - i / 9), pan: 0.4 + i * 0.07 });
    S.tone(t + 0.05, 0.25, { type: 'sine', f0: 3400, f1: 4200, gain: 0.015, attack: 0.01 });
  },
  // caught: a squeak, a ring of silver
  qsCaught(S, t) {
    S.tone(t, 0.09, { type: 'square', f0: 1900, f1: 2500, gain: 0.03, attack: 0.005 });
    for (let i = 0; i < 4; i++) S.tone(t + 0.04 + i * 0.05, 0.3, { type: 'sine', f0: 3000 - i * 260, f1: 2950 - i * 260, gain: 0.02, attack: 0.004 });
  },
  // its little body landing on its back
  qsThud(S, t) { S.thump(t, { f0: 220, f1: 110, dur: 0.06, gain: 0.12 }); S.burst(t, { dur: 0.03, f: 1200, q: 1, gain: 0.05 }); },
});
