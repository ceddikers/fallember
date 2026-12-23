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
  // (polish, 2026-12-23) one shove against its horns: feet digging in, the weight meeting it (it asked for a sound that was never made)
  rmShoveS(S, t) { S.thump(t, { f0: 130, f1: 58, dur: 0.18, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 720, q: 1.4, gain: 0.2 }); S.scrape(t + 0.03, { dur: 0.16, f0: 420, f1: 260, q: 3, gain: 0.05, flutter: 18, peak: 0.3 }); },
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

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE THUNDER RAM'S RENEWAL
// Its signature: every blow of the horns bursts in two curls, the shape of the horns themselves, and the thunder
// walks on the floor after it. Its dust is storm cloud.
if (A1FX.on) {
  const EL = TR_EL, CLOUD = ['#9d8ec2', '#6e5f99', '#4b3f74', '#30284f', '#161026'], SOIL = ['#140c22', '#3a3048', '#6a5c74', '#a294a8'];
  const blast = o => Fx.kind('a2Blast', Object.assign({ floor: true, life: 0.8, seed: 1, T: CLOUD, hot: 0 }, o)), bank = o => Fx.kind('a2Bank', Object.assign({ w: 22, r: 7, T: CLOUD, life: 0.9, seed: 2 }, o));
  const soil = (x, y, fy, dir, t0, n = 8) => Fx.kind('trSoil', { x, y, fy, dir, n, t0, life: 1.1, seed: Math.floor(t0 * 31) & 255 });
  FX_KINDS.trSoil = (q, e, u, dt) => A1FX.debris(q, { x: e.x, y: e.y, fy: e.fy, n: e.n, sp: 130, up: 150, dir: e.dir, size: 4.5, w: 12, lie: 0.45, seed: e.seed }, dt, SOIL);
  // the two curls: each unwinds outward from the blow, thick at the root, its ridges cut across it like a horn's
  FX_KINDS.trCurls = (q, e, u, dt) => {
    const go = easeOut(clamp(dt / 0.13, 0, 1)), old = clamp((dt - 0.14) / (e.life - 0.14), 0, 1), S = e.s || 1; if (old >= 1) return;
    for (const m of [-1, 1]) {
      const cx = e.x + e.dir * 12 * S, cy = e.y + m * 15 * S, R0 = Math.hypot(12, 15) * S, p0 = Math.atan2(e.y - cy, e.x - cx), P = [], N = 30, sw = -m * e.dir;
      for (let i = 0; i <= N; i++) { const k = i / N * go, r = lerp(R0, 2.5 * S, Math.pow(k, 0.85)) * (1 + old * 0.25), th = p0 + sw * k * 8.4; P.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r * 0.92]); }
      const n = Math.max(4, Math.ceil(N * (1 - old * 0.75))), A = P.slice(N - n + 1), W = A.map((p, i) => { const k = (i + N - n) / N; return S * 8 * Math.min(1, 0.25 + k * 6) * Math.pow(1 - k, 0.6) * (1 - old * 0.7) / 2 + 0.4; });
      const nrm = A.map((p, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
      for (const [f, c] of [[1.4, EL[0]], [1.05, EL[1]], [0.8, EL[2]], [0.5, EL[3]], [0.2, EL[4]]]) A1FX.poly(q, A.map((p, i) => [p[0] + nrm[i][0] * W[i] * f, p[1] + nrm[i][1] * W[i] * f]).concat(A.map((p, i) => [p[0] - nrm[i][0] * W[i] * f, p[1] - nrm[i][1] * W[i] * f]).reverse()), c);
      for (let i = 2; i < A.length - 6; i += 3) if (W[i] > 1.4) A1FX.ln(q, A[i][0] - nrm[i][0] * W[i], A[i][1] - nrm[i][1] * W[i], A[i][0] + nrm[i][0] * W[i] * 0.6, A[i][1] + nrm[i][1] * W[i] * 0.6, EL[1], 1, 1);
    }
  };
  // thunder walking: thin bolts strike down one after another along the way to them, each in two flickers
  FX_KINDS.trWalk = (q, e, u, dt) => {
    const n = e.n || 6;
    for (let i = 0; i < n; i++) {
      const k = (i + 0.6) / n, s = dt - k * e.dur; if (s < 0 || s > 0.13 || (s > 0.05 && s < 0.07)) continue; const x = lerp(e.x0, e.x1, k), Y = lerp(e.y, e.y1 != null ? e.y1 : e.y, k), H = (e.big ? 74 : 46) * (0.8 + 0.4 * hash2(i, 1, e.seed)), fr = s < 0.06 ? 0 : 1, z = j => hash2(i * 11 + j, fr, e.seed), P = [[x + (z(40) - 0.5) * 16, Y - H]], m = e.big ? 7 : 5;
      for (let j = 1; j < m; j++) P.push([lerp(P[0][0], x, j / m) + (j % 2 ? 1 : -1) * (3 + 4.5 * z(j)), Y - H * (1 - (j + (z(j + 9) - 0.5) * 0.7) / m)]); P.push([x, Y]);
      for (const [w, c] of [[fr ? 2.6 : 4, EL[1]], [fr ? 1.6 : 2.6, EL[2]], [1, EL[4]]]) for (let j = 0; j < P.length - 1; j++) A1FX.ln(q, P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], c, 1, w);
      const f = P[2]; A1FX.ln(q, f[0], f[1], f[0] + (z(20) < 0.5 ? -9 : 9), f[1] + 10, EL[2], 1, 1.4);
      if (!fr) { A1FX.ln(q, x - 4, Y, x + 4, Y, EL[3], 1, 2); A1FX.ln(q, x - 9, Y - 3, x - 3, Y, EL[2], 1, 1); A1FX.ln(q, x + 9, Y - 3, x + 3, Y, EL[2], 1, 1); }
    }
  };
  FX_KINDS.trCracks = (q, e, u, dt) => A1FX.cracks(q, { x: e.x, y: e.y, n: e.n || 7, r: e.r || 24, a0: 15, grow: 0.1, hot: 1, seed: e.seed || 3 }, u, dt, [EL[4], EL[3], EL[2], EL[1]]);
  FX_FLOOR.add('trCracks');
  // the storm it gathers round its horns: arcs from one to the other, wider and oftener as the charge fills
  FX_KINDS.trCrown = (q, e, u, dt) => {
    const v = e.v, p = v.p; if (!p) return; const fl = v.flip ? -1 : 1, A = trHornFront(p), C = trHornTop(p), fr = Math.floor(dt / 0.06), n = 1 + Math.floor(u * 3.2), ax = v.x + A.x * fl, ay = v.y + (v.lift || 0) + A.y, cx = v.x + C.x * fl, cy = v.y + (v.lift || 0) + C.y;
    for (let i = 0; i < n; i++) { if (hash2(i, fr, 4) > 0.35 + u * 0.5) continue; const z = j => hash2(i, fr, j), R = 7 + 11 * u; let x = lerp(ax, cx, z(5)) , y = lerp(ay, cy, z(5)), an = z(6) * TAU; for (let j = 0; j < 4; j++) { const nx = x + Math.cos(an) * R * 0.45, ny = y + Math.sin(an) * R * 0.45; A1FX.ln(q, x, y, nx, ny, EL[1], 1, 3 - j * 0.4); A1FX.ln(q, x, y, nx, ny, j < 2 ? EL[4] : EL[3], 1, 1); an += (z(7 + j) - 0.5) * 2.4; x = nx; y = ny; } }
  };
  // what its gallop throws up behind it: storm cloud, low, in one rolling body
  FX_KINDS.trWake = (q, e, u, dt, t) => {
    const P = [], T = e.t0 + dt, H = e.H, v = e.v; if (H[H.length - 1] == null || T - H[H.length - 1][2] > 0.02) H.push([v.x - e.dir * 14, v.y - 8, T]);
    for (let i = H.length - 1; i >= 0 && T - H[i][2] < 0.26; i--) P.push([H[i][0], H[i][1] - (T - H[i][2]) * 26 + (A2FX.vn(H[i][0] / 9, 2, 5) - 0.5) * 12]); if (P.length > 2 && T < e.tEnd + 0.22) A2FX.stream(q, P, { w: 12 * clamp(1 - (T - e.tEnd) / 0.22, 0, 1), T: CLOUD, hot: 0, t, seed: 3 });
  };
  const ax43 = ART.ram.actFx;
  ART.ram.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), T0 = a.t0, U = a.actor, id = a.id; if (!av) return;
    const curls = (c, s, t0, life = 0.36) => Fx.kind('trCurls', { x: c.x, y: c.y, dir, s, t0, life, floor: true });
    if (id === 'trButt') { const b = a.blows[0]; if (due('43rear', b.L - 0.2)) bank({ x: av.x - dir * 6, y: U.y, w: 16, r: 5, t0: b.L - 0.2, life: 0.6 }); if (due('43hit', b.L)) { const c = A1FX.hit(V, a, b, dir, 24, 0); if (c) { curls(c, 1.25, b.L - 0.01, 0.42); blast({ x: c.x + dir * 4, y: c.y + 4, R: 29, a0: dir < 0 ? -240 : -70, a1: dir < 0 ? -110 : 60, n: 10, t0: b.L, seed: 2 }); soil(c.fx, c.fy - 3, c.fy, dir, b.L, 6); V.lights.push({ x: c.x, y: c.y, r: 40, col: [150, 110, 255], a: 0.3, t0: b.L, life: 0.2 }); } } }
    if (id === 'trHooks') a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const big = i === 4; if (big && due('43hs', b.L - 0.14)) bank({ x: av.x, y: U.y, w: 18, r: 6, t0: b.L - 0.14, life: 0.7 });
      if (due('43hk' + i, b.L)) { const c = A1FX.hit(V, a, b, dir, i === 1 || i === 3 ? 27 : 18, 2); if (!c) return; curls(c, big ? 1.35 : 0.66, b.L, big ? 0.42 : 0.24); blast({ x: c.x, y: c.y + 2, R: big ? 33 : 16, n: big ? 12 : 7, a0: -205, a1: 25, t0: b.L, seed: 1 + i % 3, life: big ? 0.85 : 0.5 }); if (big) { soil(c.fx, c.fy - 4, c.fy, dir, b.L, 8); Fx.kind('trCracks', { x: c.fx, y: c.fy + 1, r: 24, t0: b.L, life: 1.6 }); } }
    });
    if (id === 'trStamp') a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const big = i === 2, tr = big ? 0.16 : 0.14, T = b.L - tr, st = V.strikeAt(a), fx = trFore(ART.ram.poses[a.move.blows[i].keys.find(k => k[0] < 0 && k[0] > -0.2)[1]]).x * (av.flip ? -1 : 1), x0 = av.x + fx;
      if (big && due('43up', b.L - 0.5)) { Fx.kind('trCrown', { v: av, t0: b.L - 0.5, life: 0.36 }); bank({ x: av.x - dir * 12, y: U.y, w: 26, r: 8, t0: b.L - 0.5, life: 1 }); }
      if (due('43st' + i, T)) { blast({ x: x0, y: U.y, R: big ? 36 : 22, sq: 0.7, n: big ? 12 : 8, t0: T, seed: 1 + i, life: big ? 0.95 : 0.6 }); Fx.kind('trCracks', { x: x0, y: U.y + 1, r: big ? 36 : 20, n: big ? 9 : 6, t0: T, life: big ? 2 : 1.3, seed: 3 + i }); soil(x0, U.y - 2, U.y, 0, T, big ? 10 : 5); Fx.kind('trWalk', { x0: x0 + dir * 8, x1: (b.tgt || a.target).x - dir * 6, y: U.y + 1, y1: (b.tgt || a.target).y + 1, dur: tr, n: big ? 8 : 6, big, t0: T, life: tr + 0.2, seed: 4 + i * 5 }); }
      if (due('43sh' + i, b.L)) { const c = A1FX.hit(V, a, b, dir, 8, 0); if (c) { blast({ x: c.x, y: c.fy, R: big ? 36 : 23, n: big ? 12 : 9, t0: b.L, seed: 2 + i % 2, life: big ? 0.95 : 0.65 }); if (big) { curls({ x: c.x, y: c.fy - 24 }, 1.2, b.L, 0.4); Fx.kind('trCracks', { x: c.fx, y: c.fy + 1, r: 26, t0: b.L, life: 1.8, seed: 9 }); } } }
    });
    const run = id === 'trCharge' || id === 'rmCharge' ? 0.5 : id === 'rmPoint' ? 0.34 : 0;
    if (run && a.blows[0]) {
      const b = a.blows[0], L = b.L, g0 = L - run;
      if (id !== 'rmPoint') { [0.38, 0.78, 1.18].forEach((w, i) => { if (due('43pw' + i, T0 + w)) { blast({ x: av.x + dir * 12, y: U.y, R: 14 + i * 4, sq: 0.7, a0: dir < 0 ? -75 : -178, a1: dir < 0 ? -2 : -105, n: 6, t0: T0 + w, seed: 1 + i, life: 0.6 }); bank({ x: av.x - dir * (4 + i * 5), y: U.y + 1, w: 16 + i * 7, r: 5 + i * 1.5, t0: T0 + w, life: 1.1, seed: 1 + i, dir: -dir * 0.5 }); Fx.kind('trCracks', { x: av.x + dir * 10, y: U.y + 1, r: 10 + i * 5, n: 4 + i, t0: T0 + w, life: 1.2, seed: 5 + i }); } }); }
      if (due('43cr', id === 'rmPoint' ? T0 + 0.02 : T0 + 0.5)) Fx.kind('trCrown', { v: av, t0: id === 'rmPoint' ? T0 + 0.02 : T0 + 0.5, life: L - T0 - (id === 'rmPoint' ? 0.02 : 0.5) });
      if (due('43go', g0)) { Fx.kind('trWake', { v: av, dir, H: [], tEnd: L + 0.25, floor: true, t0: g0, life: run + 0.5 }); blast({ x: av.x - dir * 8, y: U.y, R: 30, sq: 0.7, a0: dir < 0 ? -80 : -178, a1: dir < 0 ? -2 : -100, n: 8, t0: g0, seed: 3 }); soil(av.x, U.y - 2, U.y, -dir, g0, 7); Fx.kind('trCracks', { x: av.x, y: U.y + 1, r: 22, t0: g0, life: 1.6, seed: 12 }); }
      if (due('43ch', L)) { const c = A1FX.hit(V, a, b, dir, 24, 0); if (c) { curls(c, 1.75, L - 0.01, 0.5); blast({ x: c.x, y: c.y + 8, R: 44, a0: -200, a1: 20, n: 13, t0: L, seed: 2, life: 1 }); soil(c.fx, c.fy - 4, c.fy, dir, L, 12); Fx.kind('trCracks', { x: c.fx, y: c.fy + 1, r: 38, n: 9, t0: L, life: 2.2, seed: 14 }); bank({ x: c.fx + dir * 10, y: c.fy + 1, w: 34, r: 8, t0: L + 0.45, life: 1.3, dir, seed: 4 }); } }
    }
    if (id === 'rmChallenge') { [0.36, 0.8].forEach((w, i) => { if (due('43rc' + i, T0 + w)) { blast({ x: av.x + dir * 10, y: U.y, R: 19 + i * 6, sq: 0.7, n: 8, t0: T0 + w, seed: 1 + i, life: 0.7 }); Fx.kind('trCracks', { x: av.x + dir * 10, y: U.y + 1, r: 18 + i * 8, t0: T0 + w, life: 1.6, seed: 7 + i }); } }); if (due('43rk', T0 + 0.9)) Fx.kind('trCrown', { v: av, t0: T0 + 0.9, life: 0.9 }); }
  };
}
