'use strict';
// THE THUNDER RAM: HEAD TO HEAD, how it looks (plan 30; the rule is js/foes/ram2-moves.js). Loaded after js/foes/ram.js.
//  - the challenge: two stamps (dust, a thud), its head swung round to the one it means, the horns lowered at them
//    and a hard snort; then it waits, head low, its horns buzzing violet with an arc between their tips, pawing now and
//    then. Under the one it faces, a violet ring crackles on the floor.
//  - the lock: they run in and meet the horns; each press is a shove, blade on horn: a clash of sparks and static at
//    the point where they meet, and the ram shoved back and shoving again. Won: the heave throws its head aside in a
//    burst of violet. Lost: it throws them back with a toss of its horns, and comes straight after them.
// Violet is the ram's (the gold lightning belongs to the rival).

const RM_VIOLET = ['#f4eeff', '#c8b0ff', '#8a64ff', '#4a2aa0'];

Object.assign(ART.ram.poses, {
  rmAim: trP({ yaw: 8, crouch: 3, lean: 5, neck: -14, head: -12, chg: 0.55, tail: 12 }),
  rmHornsIn: trP({ yaw: 2, crouch: 5, lean: 10, bx: -6, neck: -31, head: -40, chg: 0.95, tail: 26 }),
  rmHorns: trP({ yaw: 2, crouch: 4, lean: 8, bx: -4, neck: -28, head: -36, chg: 0.75, tail: 20 }),
});

// ---------------------------------------------------------------- the party's poses for the lock (made from their own)
{
  const SRC = {
    hero: { rmIn: ['dash'], rmSet: ['bracing', 'braced'], rmShA: ['bracing', 'braced'], rmShB: ['guard'], rmCoil: ['coilC', 'gatherC'], rmHeave: ['cutC'], rmHeaveF: ['followC'], rmBack: ['ready', 'guard'], rmHome: ['home', 'idle'] },
    mage: { rmIn: ['guard'], rmSet: ['braced'], rmShA: ['braced'], rmShB: ['guard'], rmCoil: ['relDraw'], rmHeave: ['release'], rmHeaveF: ['releaseF'], rmBack: ['settle', 'guard'], rmHome: ['idle'] },
    duelist: { rmIn: ['dash', 'ready'], rmSet: ['braced'], rmShA: ['braced'], rmShB: ['guard'], rmCoil: ['coupG'], rmHeave: ['coup'], rmHeaveF: ['thHiF', 'coup'], rmBack: ['ready', 'guard'], rmHome: ['idle'] },
    archer: { rmIn: ['guard'], rmSet: ['braced'], rmShA: ['braced'], rmShB: ['guard'], rmDraw: ['draw'], rmFull: ['full'], rmCoil: ['draw'], rmHeave: ['loose'], rmHeaveF: ['looseF'], rmBack: ['settle', 'guard'], rmHome: ['idle'] },
    healer: { rmIn: ['guard'], rmSet: ['braced'], rmShA: ['braced'], rmShB: ['guard'], rmCoil: ['raiseUp', 'tollUp'], rmHeave: ['flareOut', 'toll'], rmHeaveF: ['flareOutF', 'tollF'], rmBack: ['settle', 'guard'], rmHome: ['idle'] },
  };
  // how far in: at the horns, shoved back a little, driving in a little
  const ADV = { rmIn: 0.7, rmSet: 1, rmShA: 0.93, rmShB: 1.05, rmDraw: 1, rmFull: 0.96, rmCoil: 0.9, rmHeave: 1.08, rmHeaveF: 1.06, rmBack: 0.45, rmHome: 0 };
  const make = A => {
    if (!A || !A.poses) return;
    const k = Object.keys(SRC).find(n => A === ART[n] || A === ART[n + 'GC']), S = SRC[k];
    for (const id in S) {
      if (A.poses[id]) continue;
      const src = S[id].map(n => A.poses[n]).find(Boolean) || A.poses.guard || A.poses.idle;
      if (src) A.poses[id] = Object.assign({}, src, { adv: ADV[id] });
    }
  };
  const all = () => { for (const k of Object.keys(SRC)) { make(ART[k]); make(ART[k + 'GC']); } };
  all();
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', all);
}

// where its horns are now (the front tip), on the stage
function rmHorn(V, v) {
  const p = v.p || ART.ram.poses.idle, hf = trHornFront(p), fl = v.flip ? -1 : 1;
  return { x: v.x + hf.x * fl, y: v.y + (v.lift || 0) + hf.y };
}

// ---------------------------------------------------------------- waiting, head down; held in the lock
{
  const id0 = ART.ram.idle;
  ART.ram.idle = function (p, t, id, c) {
    if (id0) id0.call(this, p, t, id, c);
    const u = c && c.u;
    if (!u || u.kind !== 'ram' || u.stance !== 'rmHorns') return;
    const q = Math.floor(t * 30) / 30, F = View.F, a = F && F.act && F.act.move.rmLock && F.act.target === u ? F.act : null;
    // head held low at them: the idle's looking about stops; a slow heave of breath, a paw now and then
    p.yaw = 2 + Math.sin(q * 0.5) * 2; p.hyaw = (p.hyaw || 0) * 0.2; p.neck = -28 + Math.sin(q * 1.7) * 1.5; p.head = -36 + Math.sin(q * 1.7 + 0.5) * 2;
    p.chg = Math.max(p.chg || 0, 0.7 + 0.15 * Math.sin(q * 6.3));
    const pw = (q + id) % 2.6;
    if (!a && pw > 2.0) p.paw = Math.sin((pw - 2.0) / 0.6 * Math.PI * 2);
    if (!a) return;
    // in the lock: shoved back on each press, shoving again; braced on its haunches, everything behind the horns
    p.crouch = 5; p.lean = 10; p.chg = 1;
    let push = 0;
    for (const b of a.blows) {
      if (!b.def.rmShove && !b.def.rmHeave) continue;
      const s = t - b.L;
      if (s >= 0 && s < 0.4) push -= (s < 0.05 ? s / 0.05 : Math.exp(-(s - 0.05) * 8)) * (b.grade === 'clean' ? 6 : b.grade === 'good' ? 4 : 1.5);
    }
    const met = t - (a.t0 + 0.48);
    p.bx = -5 + (met > 0 ? 2.5 * Math.sin(met * 9) * Math.exp(-met * 0.6) + 2 : 0) + push;
    p.rise = 0;
  };
}
{
  const ifx0 = ART.ram.idleFx;
  ART.ram.idleFx = function (v, t) {
    if (ifx0) ifx0.call(this, v, t);
    const u = v.u;
    if (u.stance !== 'rmHorns') return;
    // the ring under the one it faces, and the arc between its horn tips, kept up while it waits
    if (v.rmK !== u.mem.rmT) { v.rmK = u.mem.rmT; Fx.kind('rmRing', { u, k: u.mem.rmT, t0: t, life: 90, floor: true }); }
    const n = Math.floor(t / 0.35);
    if (v.rmA !== n && hash2(n, u.id, 7) < 0.55) {
      v.rmA = n;
      const p = v.p || ART.ram.poses.rmHorns, fl = v.flip ? -1 : 1, hf = trHornFront(p), ht = trHornTop(p);
      Fx.kind('trBolt', { bolts: [[v.x + hf.x * fl, v.y + hf.y, v.x + ht.x * fl, v.y + ht.y]], seed: 200 + n % 50, t0: t, life: 0.14, sp: 2, max: 1, forks: 0.1, thin: true });
    }
  };
}

// ---------------------------------------------------------------- its effects
Object.assign(FX_KINDS, {
  // The ring under the one it faces: a flat violet ring on the floor that crackles, two short static marks pointing
  // at it from its side, standing as long as its horns are lowered at them (it follows the place, not the person)
  rmRing(q, e, u, dt) {
    const R = e.u, F = View.F;
    if (!F || R.stance !== 'rmHorns' || R.mem.rmT !== e.k || R.down) return;
    const f = F.units.find(h => h.side === 'hero' && h.id === R.mem.rmFoe);
    if (!f) return;
    const v = View.of(f), x = v ? v.x : f.x, y = f.y + 1, T = e.t0 + dt, grow = smooth(clamp(dt / 0.35, 0, 1));
    const rx = 15 * grow + 1, ry = 4.6 * grow + 0.5, tick = Math.floor(T * 15), dir = Math.sign(R.x - f.x) || 1;
    const n = Math.round(rx * 4);
    for (let i = 0; i < n; i++) {
      const ang = i / n * TAU, j = hash2(i, tick, 17), X = Math.round(x + Math.cos(ang) * (rx + (j - 0.5) * 1.4)), Y = Math.round(y + Math.sin(ang) * ry);
      if (hash2(i >> 1, tick >> 1, 19) < 0.18) continue;
      fxPx(q, X, Y, j < 0.12 ? RM_VIOLET[0] : Math.sin(ang) > 0 ? RM_VIOLET[2] : RM_VIOLET[3]);
    }
    // the two marks on its side of the ring: chevrons pointing in at them, the way the charge will come
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const X = Math.round(x + dir * (rx + 4 + k) ), Y = Math.round(y + s * (ry * 0.4 + k * 0.6));
      if (hash2(k, tick, 23 + s) < 0.15) continue;
      fxPx(q, X, Y, k === 0 ? RM_VIOLET[1] : RM_VIOLET[2]);
    }
  },
  // The clash where blade meets horn: a cross of white-violet light, sparks thrown both ways along the floor
  rmClash(q, e, u, dt) {
    const k = dt / e.life;
    if (k >= 1) return;
    const L = Math.round((e.big ? 11 : 7) * (1 - k * 0.6)), c = k < 0.3 ? RM_VIOLET[0] : RM_VIOLET[1];
    for (let i = -L; i <= L; i++) {
      const a = Math.abs(i) / L;
      if (a > 0.6 && bayer(e.x + i, e.y) < k * 1.6) continue;
      fxPx(q, Math.round(e.x + i), Math.round(e.y), a < 0.4 ? c : RM_VIOLET[2]);
      if (Math.abs(i) <= L * 0.6) fxPx(q, Math.round(e.x), Math.round(e.y + i * 0.8), a < 0.35 ? c : RM_VIOLET[2]);
    }
    for (let i = 0; i < (e.big ? 14 : 8); i++) {
      const s = hash2(i, e.seed, 1) < 0.5 ? -1 : 1, sp = 40 + hash2(i, e.seed, 2) * 70, a = dt * (0.8 + hash2(i, e.seed, 3) * 0.4);
      const X = Math.round(e.x + s * sp * a), Y = Math.round(e.y - (30 + hash2(i, e.seed, 4) * 40) * a + 120 * a * a);
      if (a > e.life * 0.9) continue;
      fxPx(q, X, Y, hash2(i, e.seed, 5) < 0.4 ? '#fff6dc' : RM_VIOLET[1]);
      if (a < 0.12) fxPx(q, X - s, Y + 1, RM_VIOLET[2]);
    }
  },
});

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // blade on horn: a hard clack with a ring in it, and a snap of static
  rmClash(S, t) {
    S.burst(t, { dur: 0.03, f: 2600, q: 2, gain: 0.2 });
    S.tone(t, 0.32, { type: 'triangle', f0: 1480, f1: 1420, gain: 0.05, attack: 0.002 });
    S.tone(t, 0.22, { type: 'square', f0: 340, f1: 300, gain: 0.025, attack: 0.002 });
    S.noise(t + 0.01, 0.08, { filter: 'highpass', f0: 4000, f1: 2500, gain: 0.08 });
    S.thump(t, { f0: 120, f1: 60, dur: 0.12, gain: 0.16 });
  },
  // the lock held: the scrape and grind of horn on steel, and hooves dug in
  rmGrind(S, t) {
    S.scrape(t, { dur: 0.5, f0: 900, f1: 600, q: 4, gain: 0.05, flutter: 30, peak: 0.4 });
    S.noise(t, 0.4, { filter: 'lowpass', f0: 500, f1: 300, gain: 0.05, attack: 0.05 });
  },
});

// ---------------------------------------------------------------- the lock, as it plays
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    const a = e.act;
    if (e.type === 'act' && a && a.move.rmLock) {
      // they meet the horns: the first clash
      const T = a.t0 + 0.48;
      this.rmLockT = T;
      Sfx.play('rmClash', T - e.t); Sfx.play('rmGrind', T + 0.08 - e.t);
      a.rmMet = T;
    }
    if (e.type === 'land' && a && a.move.rmLock && e.blow.def.rmShove) {
      const rv = this.of(a.target), hv = this.of(a.actor);
      if (rv && hv) {
        const h = rmHorn(this, rv), g = e.grade, big = g === 'clean';
        Fx.kind('rmClash', { x: Math.round(h.x), y: Math.round(h.y - 2), t0: e.t, life: big ? 0.3 : 0.22, big, seed: 300 + a.bi });
        if (g !== 'miss') Fx.kind('trBolt', { bolts: [[h.x, h.y, h.x + (hv.x - rv.x > 0 ? 10 : -10), h.y - 10]], seed: 310 + a.bi, t0: e.t, life: 0.16, sp: 2, max: 1, forks: 0.3, thin: true });
        this.lights.push({ x: h.x, y: h.y, r: big ? 44 : 30, col: [170, 130, 255], a: big ? 0.4 : 0.26, t0: e.t, life: 0.18 });
        Sfx.play('rmClash', 0);
        this.shake = { t0: e.t, amp: big ? 1.6 : 0.8, len: 0.1 };
      }
    }
    if (e.type === 'rmLockEnd') {
      const rv = this.of(e.unit), hv = this.of(e.by), T = e.t;
      if (rv && hv) {
        const h = rmHorn(this, rv), dir = rv.x > hv.x ? 1 : -1;
        if (e.win) {
          // the heave: its head thrown aside in a burst of violet
          Fx.kind('rmClash', { x: Math.round(h.x), y: Math.round(h.y - 4), t0: T, life: 0.36, big: true, seed: 333 });
          Fx.kind('trBolt', { bolts: [[h.x, h.y, h.x + dir * 22, h.y - 26], [h.x, h.y, h.x + dir * 30, rv.y - 4]], seed: 337, t0: T, life: 0.3, sp: 1.2, max: 2, forks: 0.5 });
          Fx.ring({ x: rv.x, y: rv.y, t0: T, r0: 6, r1: 36, life: 0.4, tones: RM_VIOLET.slice(0, 3) });
          this.lights.push({ x: h.x, y: h.y, r: 70, col: [170, 130, 255], a: 0.5, t0: T, life: 0.32 });
          this.shake = { t0: T, amp: 3, len: 0.2 };
          Sfx.play('trCrack', 0); Sfx.play('rmClash', 0.02);
          this.num(e.by, null, 0, 'THROWN ASIDE', 'haste', T + 0.1);
        } else {
          // lost: a toss of its horns throws them back
          Fx.kind('rmClash', { x: Math.round(h.x), y: Math.round(h.y - 2), t0: T, life: 0.26, big: false, seed: 341 });
          Fx.dust({ x: hv.x, y: hv.y, dir: -dir, n: 7, t0: T + 0.05 });
          hv.hit = { t0: T, amp: 6, dir: -dir, fl: 0, hold: 0.05 };
          this.shake = { t0: T, amp: 2, len: 0.14 };
          Sfx.play('trSnort', 0); Sfx.play('trGrunt', 0.04);
          this.num(e.by, null, 0, 'OVERPOWERED', 'slow', T + 0.08);
        }
      }
    }
    return r;
  };
}
{
  const ax0 = ART.ram.actFx;
  const SKIP = new Set(['paw0', 'paw1', 'paw2', 'hum', 'hum2', 'snort', 'lit', 'go']);
  ART.ram.actFx = function (V, a, t, due, dir) {
    const av = V.of(a.actor);
    if (a.id === 'rmCharge') {
      // its usual Thunder Charge's effects, and a bellow at the start: it has waited for this
      if (due('rm-bellow', a.t0 + 0.12)) { Sfx.play('trBellow', a.t0 + 0.12 - t); V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 48, col: [150, 110, 255], a: 0.3, t0: a.t0 + 0.12, life: 0.5 }); }
      return ax0.call(this, V, Object.create(a, { id: { value: 'trCharge' } }), t, due, dir);
    }
    if (a.id === 'rmPoint') {
      if (due('rm-snort', a.t0 + 0.1)) { Sfx.play('trSnort', a.t0 + 0.1 - t); Fx.dust({ x: av.x + dir * 16, y: av.y, dir, n: 3, t0: a.t0 + 0.1 }); V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 40, col: [150, 110, 255], a: 0.3, t0: a.t0 + 0.1, life: 0.5 }); }
      if (due('rm-go', a.blows[0].L - 0.34)) { Fx.dust({ x: av.x - dir * 10, y: av.y, dir: -dir, n: 7, t0: a.blows[0].L - 0.34 }); Sfx.play('dash', a.blows[0].L - 0.34 - t); }
      return ax0.call(this, V, Object.create(a, { id: { value: 'trCharge' } }), t, (k, T) => !SKIP.has(k) && due(k, T), dir);
    }
    if (a.id === 'rmChallenge') {
      const T0 = a.t0;
      [[0.36, 0], [0.8, 1]].forEach(([w, i]) => {
        if (due('st' + i, T0 + w)) { Fx.dust({ x: av.x + dir * 8, y: av.y, dir: -dir, n: 5, t0: T0 + w }); Fx.dust({ x: av.x + dir * 8, y: av.y, dir, n: 3, t0: T0 + w }); Sfx.play('trThud', T0 + w - t); V.shake = { t0: T0 + w, amp: 1.2, len: 0.08 }; }
      });
      if (due('lit', T0 + 1.1)) { Sfx.play('trHum', T0 + 1.1 - t); V.lights.push({ follow: av, x: av.x, y: av.y - 36, r: 40, col: [150, 110, 255], a: 0.28, t0: T0 + 1.1, life: 0.6, grow: true }); }
      if (due('snort', T0 + 1.36)) { Sfx.play('trSnort', T0 + 1.36 - t); Fx.dust({ x: av.x + dir * 18, y: av.y, dir, n: 4, t0: T0 + 1.36 }); }
      if (due('arc', T0 + 1.36)) {
        const P = ART.ram.poses.rmHornsIn, fl = av.flip ? -1 : 1, hf = trHornFront(P), ht = trHornTop(P);
        Fx.kind('trBolt', { bolts: [[av.x + hf.x * fl, av.y + hf.y, av.x + ht.x * fl, av.y + ht.y], [av.x + hf.x * fl, av.y + hf.y, av.x + hf.x * fl + dir * 10, av.y + 1]], seed: 351, t0: T0 + 1.36, life: 0.24, sp: 1.6, max: 2, forks: 0.3, floorY: av.y + 1 });
        Sfx.play('trZap', T0 + 1.36 - t);
      }
      return;
    }
    return ax0.call(this, V, a, t, due, dir);
  };
}
