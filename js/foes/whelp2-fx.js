'use strict';
// THE EMBER WHELP: HICCUPS, how it looks (plan 30; the rule is js/foes/whelp2-moves.js). Loaded after js/foes/whelp.js.
//  - the tell: when its next move is fire, its throat glows (a slow, swelling pulse, the light on the floor under its
//    chin), a curl of smoke now and then from its nostrils, and its jaw keeps working as if it had swallowed a coal;
//  - a hiccup (a hit while it glows): a beat after the flinch its whole body jumps, its head jerks up, its jaw clacks
//    shut and a puff of smoke pops out of its mouth with one spark in it; the glow gutters and comes back. HIC!
//  - Backfire: it draws breath, cheeks full, holds it... a hiccup jerks its head, and fire comes out of its nose in two
//    jets; its eyes water (the wings fly up); "ah... CHOO": the sneeze throws its head down and the fire bursts round
//    its own face and onto any whelp beside it. It shakes its head, blinks, and puffs one small smoke ring.
// Fire is one body of heat (skBlaze), wispy at the top: never specks or separate tongues.

Object.assign(EW_POSES, {
  // holding the breath: jaw shut on it, the throat full, the head level, wings up
  whCheeks: ewP({ yaw: 6, crouch: -1, lean: -16, bx: -4, neck: 18, head: 16, jaw: 0, throat: 1, heat: 1.05, fold: 0, wing: 100, spread: 0.9, tail: -6 }),
  // the hiccup: the whole body jumps, the head jerks back
  whHicA: ewP({ yaw: 6, rise: 3, crouch: -2, lean: -26, bx: -6, neck: 28, head: 40, jaw: 0, throat: 0.9, heat: 1.1, fold: 0, wing: 112, spread: 1, tail: -14 }),
  // the fire out of its nose: the head comes forward, jaw clamped, wings flung up
  whNose: ewP({ yaw: 6, crouch: 0, lean: -8, bx: -1, neck: 8, head: 4, jaw: 0, throat: 0.6, heat: 1.15, fold: 0, wing: 118, spread: 1, tail: -10 }),
  // "ah...": up and back; "CHOO": thrown down and forward with its whole body; the recoil
  whSneezeA: ewP({ yaw: 6, crouch: -2, lean: -24, bx: -5, neck: 26, head: 36, jaw: 0.35, throat: 0.7, heat: 1, fold: 0, wing: 100, spread: 0.8, tail: -12 }),
  whSneeze: ewP({ yaw: 6, crouch: 4, lean: 14, bx: 6, neck: -22, head: -26, jaw: 0.2, throat: 0.2, heat: 1.2, fold: 0, wing: 30, spread: 0.6, tail: 24 }),
  whSneezeF: ewP({ yaw: 8, crouch: 3, lean: 6, bx: 3, neck: -10, head: -8, jaw: 0.1, throat: 0, heat: 0.8, fold: 0.3, wing: 60, spread: 0.4, tail: 14 }),
  // it shakes its head (one way, the other), blinks, and puffs a smoke ring with its chin up
  whShake: ewP({ yaw: 10, crouch: 2, lean: 2, neck: -4, head: 2, hyaw: 32, jaw: 0.1, heat: 0.6, fold: 0.6, wing: 50, tail: 8 }),
  whShake2: ewP({ yaw: 10, crouch: 2, lean: 2, neck: -4, head: 2, hyaw: -30, jaw: 0.1, heat: 0.55, fold: 0.7, wing: 50, tail: 4 }),
  whBlink: ewP({ yaw: 14, crouch: 1, lean: 0, neck: 0, head: 10, hyaw: 10, jaw: 0.05, heat: 0.45, fold: 0.85, wing: 45, tail: 6 }),
  whRing: ewP({ yaw: 16, crouch: 1, lean: -2, neck: 6, head: 16, hyaw: -6, jaw: 0.32, heat: 0.4, fold: 0.9, wing: 42, tail: 4 }),
});

// where a point of it is, from the pose it was last drawn in (standing by) or its move's pose (acting)
function whPt(V, v, pick, d = 0, t) {
  const a = V.F && V.F.act && V.F.act.actor === v.u ? V.F.act : null;
  if (a && t != null) return ewPointAt(V, a, t, pick, d);
  const p = v.p || EW_POSES.idle, R = ewRig(p), s = ewScreen(R.T, pick(R), d, p.yaw || 0), fl = v.flip ? -1 : 1;
  return { x: v.x + s.x * fl, y: v.y + s.y };
}
const WH_NOSE = R => R.H(10.6, 0.4), WH_MOUTH = R => R.H(9.2, 3.6), WH_THROAT = R => R.H(4.5, 5.2);

// ---------------------------------------------------------------- standing by: the glow, and the hiccup's jolt
{
  const id0 = ART.whelp.idle;
  ART.whelp.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c);
    const u = c && c.u, m = u && u.mem;
    if (!m || u.kind !== 'whelp') return;
    if (m.whGlow) {
      // the throat swells and glows on a slow pulse; the jaw works as if it had swallowed a coal
      const k = m.glowT != null ? smooth(clamp((t - m.glowT) / 0.5, 0, 1)) : 1, q = Math.floor(t * 30) / 30, pulse = 0.5 + 0.5 * Math.sin(q * 4.2 + id);
      p.throat = Math.max(p.throat || 0, k * (0.5 + 0.35 * pulse)); p.heat = Math.max(p.heat, k * (0.55 + 0.2 * pulse));
      p.jaw = Math.max(p.jaw, k * (0.08 + 0.1 * Math.max(0, Math.sin(q * 3.1)))); p.neck -= 3 * k; p.head -= 4 * k;
    }
    // the hiccup: a beat after the flinch the whole body jumps, the head jerks up, the jaw clacks shut
    const h = m.hicT != null ? t - m.hicT - 0.14 : 9;
    if (h >= 0 && h < 0.5) {
      const j = h < 0.06 ? easeOut(h / 0.06) : Math.exp(-(h - 0.06) * 9) * (1 - h / 0.5);
      p.rise = (p.rise || 0) + 3.2 * j; p.head += 26 * j; p.neck += 12 * j; p.lean -= 9 * j; p.jaw = p.jaw * (1 - j); p.wing += 30 * j; p.fold = Math.min(p.fold, 1 - j);
      p.throat = (p.throat || 0) * (1 - 0.7 * j); p.tail -= 12 * j;
    }
  };
}
{
  const ifx0 = ART.whelp.idleFx;
  ART.whelp.idleFx = function (v, t) {
    if (ifx0) ifx0.call(this, v, t);
    const m = v.u.mem;
    if (!m || !m.whGlow) return;
    // the light under its chin, swelling with the pulse, and a curl of smoke from its nostrils now and then
    if (v.whG !== m.glowT) { v.whG = m.glowT; Fx.kind('whThroat', { v, u: v.u, g: m.glowT, t0: t, life: 60 }); }
    const n = Math.floor(t / 0.22);
    if (v.whL !== n) {
      v.whL = n;
      const th = whPt(View, v, WH_THROAT, 2);
      View.lights.push({ x: th.x, y: th.y, r: 26, col: [255, 120, 40], a: 0.16 + 0.08 * Math.sin(t * 4.2), t0: t, life: 0.26 });
    }
    const s = (v.u.id || 0) * 0.7, w = Math.floor((t + s) / 1.5);
    if (v.whW !== w && (t + s) % 1.5 > 0.9) { v.whW = w; const no = whPt(View, v, WH_NOSE, 1); Fx.kind('whPuff', { x: no.x, y: no.y, dir: v.flip ? 1 : -1, n: 3, r: 2.2, rise: 14, life: 0.9, t0: t, wisp: true }); }
  };
}

// ---------------------------------------------------------------- its effects
const WH_SMOKE = ['#d8d0c6', '#a49a90', '#706860', '#46403c'], WH_SOOT = ['#7a706a', '#544c48', '#3a3432', '#262220'];
Object.assign(FX_KINDS, {
  // The hot throat: a coal-bright patch under its jaw and down its neck, on a slow pulse, with a white-hot core; it
  // stands as long as the throat glows (and not while it acts: its moves glow it themselves)
  whThroat(q, e, u, dt) {
    const U = e.u, m = U.mem, F = View.F;
    if (!m || !m.whGlow || m.glowT !== e.g || U.down || (F && F.act && F.act.actor === U)) return;
    const v = e.v, T = e.t0 + dt, k = smooth(clamp((T - m.glowT) / 0.5, 0, 1)), pul = 0.5 + 0.5 * Math.sin(Math.floor(T * 15) / 15 * 4.2 + U.id);
    const c = whPt(View, v, WH_THROAT, 2), n2 = whPt(View, v, R => R.H(2.5, 5.5), 2);
    const rx = 4.2 + 1.2 * pul, ry = 2.8 + 0.8 * pul;
    for (let s = 0; s <= 1; s += 0.5) {
      const cx = c.x + (n2.x - c.x) * s, cy = c.y + (n2.y - c.y) * s, sc = 1 - 0.3 * s;
      for (let yy = -Math.ceil(ry); yy <= Math.ceil(ry); yy++) for (let xx = -Math.ceil(rx); xx <= Math.ceil(rx); xx++) {
        const d = Math.hypot(xx / (rx * sc), yy / (ry * sc)), X = Math.round(cx + xx), Y = Math.round(cy + yy);
        const e2 = d / Math.max(0.2, k);
        if (e2 > 1 || (e2 > 0.75 && bayer(X, Y) < (e2 - 0.75) * 4)) continue;
        fxPx(q, X, Y, e2 < 0.28 && pul > 0.4 && s === 0 ? '#fff0b0' : e2 < 0.5 ? '#ffa040' : e2 < 0.75 ? '#e0601e' : '#9a2a10');
      }
    }
  },
  // A puff of smoke: a few round puffs of grey thrown out (dir) and rising, growing, thinning out in a dither. e.spark:
  // one ember in it. e.wisp: thin and slow (the curl off its nostrils)
  whPuff(q, e, u, dt) {
    const T = e.soot ? WH_SOOT : WH_SMOKE, n = e.n || 4;
    for (let i = 0; i < n; i++) {
      const a = dt - hash2(i, e.seed, 1) * 0.06;
      if (a < 0) continue;
      const k = a / e.life;
      if (k >= 1) continue;
      const go = 1 - Math.exp(-a * (e.wisp ? 2 : 6)), x = e.x + e.dir * (e.wisp ? 3 : 10 + hash2(i, e.seed, 2) * 14) * go + Math.sin(a * 5 + i) * 1.5;
      const y = e.y - (e.rise || 10) * k - (hash2(i, e.seed, 3) - 0.5) * 5 * go, r = (e.r || 2.6) * (0.6 + k * 1.4) * (0.7 + hash2(i, e.seed, 4) * 0.6);
      const R = Math.ceil(r);
      for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
        const d = Math.hypot(xx, yy) / r, X = Math.round(x + xx), Y = Math.round(y + yy);
        if (d > 1 || (d > 0.55 && bayer(X, Y) < (d - 0.55) * 2.2) || bayer(X, Y) < k * k * 1.3 - 0.25) continue;
        fxPx(q, X, Y, T[Math.min(3, (yy < -r * 0.3 ? 0 : d < 0.6 ? 1 : 2) + (k > 0.6 ? 1 : 0))]);
      }
    }
    if (e.spark && dt < 0.35) { const k = dt / 0.35, X = Math.round(e.x + e.dir * 8 * k), Y = Math.round(e.y - 10 * k + 14 * k * k); fxPx(q, X, Y, k < 0.4 ? '#fff0b0' : '#ff8a2e'); if (k < 0.5) fxPx(q, X - e.dir, Y + 1, '#c8401a'); }
  },
  // Fire out of its nose: two jets of one body, from the nostrils out along the snout, short and fierce, following its
  // head (e.V, e.a: the action) until it sneezes. Heat rises off them in wisps.
  whNoseFire(q, e, u, dt) {
    const T = e.t0 + dt, a = e.a;
    if (!a || !e.V) return;
    const no = ewPointAt(e.V, a, Math.min(T, e.tEnd), WH_NOSE), dx = e.dir, grow = clamp(dt / 0.08, 0, 1), cut = clamp((T - e.tEnd) / 0.12, 0, 1);
    if (cut >= 1) return;
    const L = 22 * grow * (1 - cut * 0.5), I = 1.05 * (1 - cut);
    skBlaze(q, Math.round(no.x - 40), Math.round(no.y - 40), 80, 50, (x, y) => {
      let best = 0;
      for (const sd of [-2, 2]) {
        const ox = no.x, oy = no.y + sd * 0.6, k = (x - ox) * dx;
        if (k < -1 || k > L) continue;
        const w = 1.4 + k * 0.22, d = Math.abs(y - oy - k * 0.18 - sd * k * 0.06);
        if (d < w) best = Math.max(best, I * (1 - d / w) * (1 - 0.4 * k / Math.max(1, L)));
      }
      return best;
    }, { len: 12, wind: 0.3 * dx, seed: e.seed, t: T });
  },
  // The sneeze: the fire bursts round its own head in one body, rolls up, and leaves a cloud of soot hanging
  whSneezeFire(q, e, u, dt) {
    // a short wide gout thrown down and forward out of its nose, and the rest of it rolling back up round its own face
    const k = clamp(dt / e.life, 0, 1), I = (dt < 0.05 ? dt / 0.05 : 1) * (1 - k * k) * 0.95, d = e.dir, L = 10 + 18 * easeOut(clamp(dt / 0.12, 0, 1));
    if (I > 0.03) skBlaze(q, Math.round(e.x - 50), Math.round(e.y - 74), 100, 86, (x, y) => {
      const f = (x - e.x) * d;
      let best = 0;
      if (f > -2 && f < L) { const w = 2.5 + f * 0.45, dd = Math.abs(y - e.y - f * 0.25); if (dd < w) best = I * Math.pow(1 - dd / w, 0.5) * (1 - 0.35 * f / L); }
      const r = Math.hypot((x - e.x + d * 3) / (9 + 6 * k), (y - e.y + 6 + 6 * k) / (6 + 3 * k));
      if (r < 1) best = Math.max(best, I * 0.8 * Math.pow(1 - r, 0.6));
      return best;
    }, { len: 30, wind: -0.15 * d, seed: e.seed, t: e.t0 + dt });
  },
  // A smoke ring: a little loop of smoke rising off its lips, widening, turning a little, thinning out
  whSmokeRing(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1), x = e.x + e.dir * 6 * easeOut(k), y = e.y - 22 * easeOut(k), r = 2.5 + 5 * easeOut(k), ry = r * (0.55 + 0.15 * Math.sin(dt * 3));
    const n = Math.round(10 + r * 5);
    for (let i = 0; i < n; i++) {
      const ang = i / n * TAU, X = Math.round(x + Math.cos(ang) * r), Y = Math.round(y + Math.sin(ang) * ry);
      if (bayer(X, Y) < k * 1.15 - 0.2) continue;
      fxPx(q, X, Y, WH_SMOKE[Math.sin(ang) < -0.2 ? 0 : k > 0.55 ? 2 : 1]);
      if (r > 4 && Math.sin(ang) > 0.3 && bayer(X, Y + 1) > k) fxPx(q, X, Y + 1, WH_SMOKE[2]);
    }
  },
});

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // the hiccup: a squeaky chirp up through its nose, and the clack of its jaw shutting on it
  whHic(S, t) {
    S.tone(t, 0.09, { type: 'triangle', f0: 640, f1: 1250, gain: 0.08, attack: 0.005 });
    S.tone(t + 0.01, 0.07, { type: 'square', f0: 320, f1: 610, gain: 0.025, attack: 0.005 });
    S.burst(t + 0.06, { dur: 0.02, f: 1800, q: 2, gain: 0.12 });
    S.noise(t + 0.04, 0.14, { filter: 'bandpass', f0: 900, f1: 500, q: 2, gain: 0.05, attack: 0.01 });
  },
  // a breath drawn in and held, swelling
  whHold(S, t) { S.tone(t, 0.32, { type: 'sine', f0: 140, f1: 175, gain: 0.05, attack: 0.1 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 700, f1: 900, q: 3, gain: 0.03, attack: 0.15 }); },
  // fire out of its nose: a snort that roars
  whSnortFire(S, t) {
    S.burst(t, { dur: 0.04, f: 1200, q: 1, gain: 0.14 });
    S.noise(t, 0.2, { filter: 'bandpass', f0: 1100, f1: 500, q: 1.6, gain: 0.12, attack: 0.005 });
    S.fire(t, { dur: 0.3, f0: 600, fp: 2200, f1: 600, gain: 0.12, attack: 0.02, peak: 0.2, lick: 7 });
  },
  // "ah...": a rising squeak, the breath going in
  whAh(S, t) { S.tone(t, 0.2, { type: 'triangle', f0: 420, f1: 900, gain: 0.05, attack: 0.06 }); S.swish(t, { dur: 0.22, f0: 400, fp: 1400, f1: 1400, q: 1, gain: 0.06, peak: 0.9 }); },
  // "CHOO": a sharp burst through the nose, the fire going off round its head
  whChoo(S, t) {
    S.burst(t, { dur: 0.05, f: 2400, type: 'highpass', gain: 0.24 });
    S.noise(t, 0.16, { filter: 'bandpass', f0: 2600, f1: 900, q: 1.2, gain: 0.2, attack: 0.003 });
    S.tone(t, 0.08, { type: 'square', f0: 900, f1: 300, gain: 0.04, attack: 0.002 });
    S.thump(t + 0.01, { f0: 120, f1: 50, dur: 0.22, gain: 0.22 });
    S.fire(t + 0.02, { dur: 0.6, f0: 500, fp: 2600, f1: 400, gain: 0.2, attack: 0.02, peak: 0.12, lick: 6 });
  },
  // a sheepish puff
  whPuffS(S, t) { S.noise(t, 0.22, { filter: 'lowpass', f0: 900, f1: 400, gain: 0.06, attack: 0.03 }); S.tone(t, 0.12, { type: 'sine', f0: 260, f1: 200, gain: 0.03, attack: 0.02 }); },
  // its throat catching light: a gulp, and the fire settling in it
  whGulp(S, t) { S.thump(t, { f0: 160, f1: 90, dur: 0.1, gain: 0.08 }); S.fire(t + 0.03, { dur: 0.35, f0: 200, fp: 700, f1: 400, gain: 0.04, attack: 0.1, peak: 0.6, lick: 5 }); },
});

// ---------------------------------------------------------------- the throat lighting, the hiccups, the sneeze
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    const v = e.unit && this.of(e.unit);
    if (!v) return r;
    if (e.type === 'whGlow') {
      const T = e.t + 0.3, th = whPt(this, v, WH_THROAT, 2);
      this.lights.push({ x: th.x, y: th.y, r: 40, col: [255, 140, 50], a: 0.3, t0: T, life: 0.45, grow: true });
      Sfx.play('whGulp', T - e.t);
    }
    if (e.type === 'whHic') {
      const T = e.t + 0.14, mo = whPt(this, v, WH_MOUTH, 1), dir = v.flip ? 1 : -1;
      Fx.kind('whPuff', { x: mo.x + dir * 2, y: mo.y, dir, n: 5, r: 3, rise: 12, life: 0.75, t0: T, spark: true });
      Fx.star({ x: Math.round(mo.x), y: Math.round(mo.y), t0: T, life: 0.08, size: 3 });
      Sfx.play('whHic', T - e.t);
      this.num(e.unit, null, 0, 'HIC! ' + e.n + '/' + WH_HIC, e.n >= WH_HIC ? 'slow' : 'word', T + 0.02);
    }
    if (e.type === 'whSneeze') {
      const dir = v.flip ? 1 : -1;
      this.num(e.unit, null, 0, 'BACKFIRE', 'slow', e.t + 0.04);
      for (const h of e.hits) {
        const hv = this.of(h.unit);
        if (!hv) continue;
        this.num(h.unit, null, 0, h.dmg, 'tick', e.t + 0.1 + (h.unit === e.unit ? 0 : 0.12), { by: e.unit });
        if (h.unit !== e.unit) {
          const T = e.t + 0.1;
          Fx.kind('ewLick', { x: hv.x + 8, y: hv.y - 22, dir, t0: T, life: 0.45, seed: 61 + h.unit.id });
          Fx.kind('whPuff', { x: hv.x, y: hv.y - 34, dir, n: 4, r: 3, rise: 24, life: 0.9, t0: T + 0.25, soot: true });
          Fx.kind('ewChips', { x: hv.x, y: hv.y - 20, dir, n: 6, floorY: hv.y + 2, life: 1, t0: T });
          this.lights.push({ x: hv.x, y: hv.y - 24, r: 44, col: [255, 140, 50], a: 0.3, t0: T, life: 0.3 });
          hv.hit = { t0: T, amp: 3, dir, fl: 0.7, hold: 0.04 }; hv.flashT = T;
        }
      }
    }
    return r;
  };
}
{
  const ax0 = ART.whelp.actFx;
  ART.whelp.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'ewBackfire') return ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), T0 = a.t0;
    // the breath drawn in: its light growing; held, cheeks full
    if (due('in', T0 + 0.5)) { Sfx.play('ewInhale', T0 + 0.5 - t); V.lights.push({ follow: av, x: av.x, y: av.y - 30, r: 46, col: [255, 120, 40], a: 0.26, t0: T0 + 0.5, life: 0.75, grow: true }); }
    if (due('hold', T0 + 1.04)) Sfx.play('whHold', T0 + 1.04 - t);
    // the hiccup that sets it off
    if (due('hic', T0 + 1.3)) {
      const mo = ewPointAt(V, a, T0 + 1.3, WH_MOUTH, 1);
      Fx.kind('whPuff', { x: mo.x, y: mo.y, dir, n: 4, r: 2.6, rise: 12, life: 0.6, t0: T0 + 1.3 });
      Sfx.play('whHic', T0 + 1.3 - t);
    }
    // fire out of its nose, until the sneeze
    if (due('nose', T0 + 1.36)) {
      Fx.kind('whNoseFire', { V, a, dir, tEnd: T0 + 1.6, t0: T0 + 1.36, life: 0.4, seed: 71 });
      V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 40, col: [255, 150, 60], a: 0.32, t0: T0 + 1.36, life: 0.3 });
      Sfx.play('whSnortFire', T0 + 1.36 - t);
    }
    if (due('ah', T0 + 1.44)) Sfx.play('whAh', T0 + 1.44 - t);
    // CHOO: the fire bursts round its own head; soot hangs after
    if (due('choo', T0 + WH_SNEEZE)) {
      const h = ewPointAt(V, a, T0 + WH_SNEEZE + 0.04, R => R.H(5, 1), 0), T = T0 + WH_SNEEZE;
      Fx.kind('whSneezeFire', { x: h.x, y: h.y + 4, dir, t0: T, life: 0.6, seed: 73 });
      Fx.kind('whPuff', { x: h.x - dir * 4, y: h.y - 10, dir: -dir, n: 6, r: 3.6, rise: 30, life: 1.3, t0: T + 0.3, soot: true });
      Fx.kind('ewChips', { x: h.x, y: h.y, dir: -dir, n: 7, floorY: av.y + 2, life: 1.1, t0: T });
      V.lights.push({ x: h.x, y: h.y, r: 80, col: [255, 160, 70], a: 0.42, t0: T, life: 0.35 });
      V.shake = { t0: T, amp: 2.5, len: 0.2 };
      av.hit = { t0: T + 0.02, amp: 2.5, dir: -dir, fl: 0.35, hold: 0.03 };
      Sfx.play('whChoo', T - t);
    }
    // the sheepish smoke ring
    if (due('ring', T0 + 2.95)) {
      const mo = ewPointAt(V, a, T0 + 3.0, WH_MOUTH, 1);
      Fx.kind('whSmokeRing', { x: mo.x, y: mo.y - 2, dir, t0: T0 + 2.95, life: 1.5 });
      Sfx.play('whPuffS', T0 + 2.95 - t);
    }
  };
}
