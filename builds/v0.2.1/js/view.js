'use strict';
// The fight as the player sees it: turns the engine's state and the fight clock into poses, sprites,
// effects and sound. Nothing here feeds back into the engine.

const FREEZE = { clean: 0.09, good: 0.05, miss: 0, wrong: 0 };     // the hold on contact, by timing
const SWING = 0.045;                                                // the swing starts this long before the landing
const SMEAR_CLEAR = 0.12;                                           // a smear's old end clears this long after contact
const GHOST_GAP = 0.034, GHOST_ALPHA = [0, 0.5, 0.3, 0.16];         // afterimages: how far apart, and how strong

// How a hero answers an enemy's blow, from the moment of the press: a pose for each moment, and how
// far the body is carried (dx back or forward, dy up). life: seconds until it is over.
const REACT = {
  guard: { life: 0.5, keys: [[0, 'idle'], [0.06, 'guard'], [0.38, 'guard'], [0.5, 'idle']] },
  braced: { life: 0.42, keys: [[0, 'braced'], [0.14, 'braced'], [0.26, 'guard'], [0.42, 'idle']], dx: u => -4 * Math.sin(Math.PI * Math.min(1, u * 2.4)) },
  dodge: { life: 0.72, keys: [[0, 'idle'], [0.05, 'hop'], [0.34, 'hop'], [0.46, 'guard'], [0.72, 'idle']],
    dx: u => (u < 0.5 ? -24 * smooth(u / 0.5) : -24 * (1 - smooth((u - 0.5) / 0.5))), dy: u => (u < 0.5 ? -10 * Math.sin(Math.PI * u / 0.5) : 0) },
  hurt: { life: 0.48, keys: [[0, 'hurt'], [0.22, 'hurt'], [0.48, 'idle']], dx: u => -6 * Math.sin(Math.PI * Math.min(1, u * 1.6)) },
  counter: { life: 0.55, keys: [[0, 'guard'], [0.06, 'counter'], [0.28, 'counter'], [0.55, 'idle']], dx: u => 10 * Math.sin(Math.PI * Math.min(1, u * 1.5)) },
};

const View = {
  F: null, vis: [], warp: null, nums: [], lights: [], readout: [], shake: { t0: -9, amp: 0 },

  reset(F) {
    this.F = F;
    this.vis = F.units.map(u => ({ u, art: ART[KITS[u.kind].art], st: {}, key: '', x: u.x, y: u.y, lift: 0, hit: null, flashT: -9, fallT: null, hpLag: u.hp, lagT: 0, react: null }));
    this.warp = null; this.nums = []; this.lights = []; this.readout = []; this.shake = { t0: -9, amp: 0 };
  },
  of(u) { return this.vis[u.id]; },
  dirOf(u) { return u.side === 'hero' ? 1 : -1; },
  artOf(u) { return ART[KITS[u.kind].art]; },

  // Where an attacker stands to strike (or where it stands, for an attack from afar), and the point
  // on the target where the blow meets it.
  strikeAt(a) { return a.move.ranged ? { x: a.actor.x, y: a.actor.y } : { x: a.target.x - this.dirOf(a.actor) * a.move.reach, y: a.target.y }; },
  contactAt(a) { const A = this.artOf(a.target); return { x: a.target.x - this.dirOf(a.actor) * (A.hitX || 5), y: a.target.y - (A.hitY || 25) }; },

  // A press from the player, as it happens. During an enemy's attack the hero answers at once, so the
  // press is seen even before the blow decides whether it was in time.
  press(key, t) {
    const a = this.F.act;
    if (!a || a.actor.side === 'hero' || a.done) return;
    const v = this.of(a.target), r = v.react;
    if (r && t - r.t0 < (r.kind === 'dodge' ? 0.4 : 0.2)) return;
    v.react = { kind: key === 'dodge' ? 'dodge' : 'guard', t0: t };
    Sfx.play(key === 'dodge' ? 'hop' : 'uiMove');
  },

  // Called every frame with the fight clock's exact time, after the engine has stepped.
  update(t) {
    const F = this.F;
    for (const e of F.events) this.on(e);
    F.events.length = 0;
    const a = F.act;
    if (a) {
      // sounds and effects are set off a little ahead and scheduled for their exact moment
      a.fired = a.fired || new Set();
      const due = (key, at) => { if (t + 0.06 < at || a.fired.has(key)) return false; a.fired.add(key); return true; };
      const dir = this.dirOf(a.actor), strike = this.strikeAt(a), P = this.artOf(a.actor), hero = a.actor.side === 'hero';
      if (hero && due('dash', a.t0 + 0.13)) {
        // the push off, then the skid as he brakes in front of the target
        Sfx.play('dash', a.t0 + 0.13 - t);
        Fx.dust({ x: a.actor.x - dir * 4, y: a.actor.y, dir, n: 6, t0: a.t0 + 0.13 });
      }
      if (hero && due('skid', a.t0 + 0.27)) Fx.dust({ x: strike.x + dir * 8, y: strike.y, dir: -dir, n: 4, t0: a.t0 + 0.27 });
      if (!hero && !a.move.ranged) {
        // the golem's heavy steps on the way over
        (a.move.lead || []).forEach((k, i) => {
          if (due('step' + i, a.t0 + k[0])) { Sfx.play('step', a.t0 + k[0] - t); Fx.dust({ x: lerp(a.actor.x, strike.x, P.poses[k[1]].adv) + dir * 6, y: a.actor.y, dir: -dir, n: 3, t0: a.t0 + k[0] }); }
        });
      }
      a.blows.forEach((b, i) => {
        if (a.done && i >= a.bi) return;          // the chain ended before this blow
        const d = b.def;
        if (d.sfx && due(i + 'w', b.L + d.wind)) Sfx.play(d.sfx, b.L + d.wind - t);
        if (d.flashAt !== undefined && due(i + 'f', b.L + d.flashAt)) {
          const c = { x: a.actor.x + dir * 6, y: a.actor.y - 44 };
          this.lights.push({ x: lerp(a.actor.x, strike.x, 1) + dir * 4, y: c.y, r: 60, col: [110, 190, 255], a: 0.5, t0: b.L + d.flashAt - 0.04, life: 0.3 });
        }
        if (b.input === 'dodge' && due(i + 'm', b.L + d.wind)) {
          Fx.mark({ x: a.target.x, y: a.target.y + 1, t0: b.L + d.wind, life: -d.wind + 0.12 });
          this.lights.push({ x: a.target.x, y: a.target.y - 2, r: 34, col: [255, 70, 50], a: 0.22, t0: b.L + d.wind, life: -d.wind + 0.12 });
        }
        if (d.poundAt !== undefined && due(i + 'p', b.L + d.poundAt)) {
          const x0 = a.actor.x + dir * 30;
          Sfx.play('gPound', b.L + d.poundAt - t);
          Fx.dust({ x: x0, y: a.actor.y, dir, n: 6, t0: b.L + d.poundAt });
          Fx.wave({ x0, x1: a.target.x + dir * 14, y: a.actor.y, t0: b.L + d.poundAt, dur: -d.poundAt });
          this.shake = { t0: b.L + d.poundAt, amp: 2 };
        }
        if (due(i + 's', b.L - SWING)) {
          if (b.input === 'dodge') return;
          Sfx.play(hero ? 'whoosh' : 'gWhoosh', b.L - SWING - t - (hero ? 0 : 0.06));
          if (d.slash && !P.edge) {          // fighters with a smear drawn in the sprite get the arc only on a clean press
            const hitPose = P.poses[d.keys.find(k => k[0] === 0)[1]], sh = P.shoulder(hitPose);
            Fx.slash(Object.assign({ x: strike.x + dir * sh.x, y: strike.y + sh.y, dir, t0: b.L - SWING }, d.slash));
          }
          Fx.dust({ x: strike.x + dir * 6, y: strike.y, dir, n: 3, t0: b.L - SWING });
        }
      });
    }
    for (const v of this.vis) {
      if (v.u.hp < v.hpLag && t > v.lagT) v.hpLag = Math.max(v.u.hp, v.hpLag - (t - v.lagAt || 0) * 40);
      v.lagAt = t;
      if (v.react && t > v.react.t0 + REACT[v.react.kind].life) v.react = null;
    }
    this.nums = this.nums.filter(n => t < n.t0 + 0.8);
    this.lights = this.lights.filter(l => t < l.t0 + l.life);
    // camera shake: a few whole pixels, changing 30 times a second, dying away quickly
    const s = this.shake, k = clamp(1 - (t - s.t0) / 0.22, 0, 1), f = Math.floor(t * 30);
    Cam.ox = t < s.t0 ? 0 : Math.round((hash2(f, 1, 7) - 0.5) * 2 * s.amp * k) * APX;
    Cam.oy = t < s.t0 ? 0 : Math.round((hash2(f, 2, 7) - 0.5) * 2 * s.amp * k * 0.6) * APX;
    Cam.zoom = 1 + (t < s.t0 ? 0 : 0.012 * s.amp / 3 * k * k);
  },

  num(u, x, y, text, kind, t) {
    for (const n of this.nums) n.y -= 13;            // earlier numbers make room
    this.nums.push({ x, y, text: String(text), grade: kind, t0: t });
  },

  on(e) {
    if (e.type === 'land') { if (e.act.actor.side === 'hero') this.heroLands(e); else this.enemyLands(e); }
    else if (e.type === 'act') this.readout = [];
    else if (e.type === 'over') Sfx.play(e.result === 'won' ? 'win' : 'lose', 0.5);
  },

  // A hero's blow lands on an enemy.
  heroLands(e) {
    const a = e.act, g = e.grade, dir = this.dirOf(a.actor), c = this.contactAt(a), tv = this.of(a.target);
    this.warp = { act: a, at: e.blow.L, t0: e.t, hold: FREEZE[g], catch: 0.08 };
    Sfx.play(g === 'clean' ? 'hitClean' : g === 'good' ? 'hitGood' : 'hitMiss');
    tv.hit = { t0: e.t, amp: g === 'clean' ? 4 : g === 'good' ? 2.5 : 1, dir };
    tv.flashT = g === 'miss' || g === 'wrong' ? -9 : e.t;
    tv.lagT = e.t + 0.45;
    const heavy = e.blow.def.dmg >= 7;
    if (g === 'clean') {
      // a clean press: a bigger slash over the first, a cut line, a star and a shake
      const s = e.blow.def.slash, P = this.artOf(a.actor), strike = this.strikeAt(a);
      if (s) { const sh = P.shoulder(P.poses[e.blow.def.keys.find(k => k[0] === 0)[1]]); Fx.slash(Object.assign({ x: strike.x + dir * sh.x, y: strike.y + sh.y, dir, t0: e.t - 0.03 }, s, { r: s.r + 2, w: s.w + 1, life: 0.24, tones: ['#ffffff', '#ffd0a0', '#e0503a'] })); }
      Fx.cut({ x: c.x, y: c.y, dir, t0: e.t, ang: s && s.a1 > s.a0 ? 40 : -40, len: heavy ? 30 : 22 });
      Fx.star({ x: c.x, y: c.y, t0: e.t, size: heavy ? 7 : 5 });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: heavy ? 14 : 10, t0: e.t });
      this.shake = { t0: e.t, amp: heavy ? 4 : 2.5 };
      this.lights.push({ x: c.x, y: c.y, r: heavy ? 46 : 36, col: [255, 200, 140], a: 0.26, t0: e.t, life: 0.14 });
    } else if (g === 'good') {
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 6, speed: 100, t0: e.t });
      this.shake = { t0: e.t, amp: heavy ? 2 : 1 };
      this.lights.push({ x: c.x, y: c.y, r: 26, col: [255, 200, 140], a: 0.14, t0: e.t, life: 0.1 });
    } else Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 2, speed: 60, t0: e.t, tones: ['#d8cfc4', '#a89e9c', '#6f6878'] });
    this.num(a.target, a.target.x + dir * 22, c.y - 6, e.dmg, g, e.t);
    this.readout.push({ i: e.blow.i, d: e.d, grade: g, what: 'cut' });
    if (this.readout.length > 3) this.readout.shift();
    if (a.target.down) { tv.fallT = e.t; Sfx.play('down', 0.05); }
  },

  // An enemy's blow lands on a hero: guarded, dodged, countered or taken.
  enemyLands(e) {
    const a = e.act, b = e.blow, g = e.grade, dir = this.dirOf(a.actor), hv = this.of(a.target), av = this.of(a.actor), c = this.contactAt(a);
    const dodge = b.input === 'dodge', ok = g === 'clean' || g === 'good';
    this.warp = { act: a, at: b.L, t0: e.t, hold: ok && !dodge ? FREEZE[g] : 0.04, catch: 0.08 };
    if (ok && !dodge) {
      // a guard: the blade meets the fist
      hv.react = { kind: 'braced', t0: e.t };
      Sfx.play(g === 'clean' ? 'guardClean' : 'guardGood');
      Fx.sparks({ x: c.x + 6, y: c.y - 2, dx: -dir, dy: -0.6, n: g === 'clean' ? 12 : 6, t0: e.t, tones: ['#ffffff', '#fff0b0', '#ffc860'] });
      if (g === 'clean') Fx.star({ x: c.x + 6, y: c.y - 2, t0: e.t, size: 5 });
      this.lights.push({ x: c.x, y: c.y, r: 30, col: [255, 236, 190], a: g === 'clean' ? 0.24 : 0.12, t0: e.t, life: 0.12 });
      this.shake = { t0: e.t, amp: g === 'clean' ? 1.5 : 2.5 };
      if (e.dmg) this.num(a.target, a.target.x - 8, c.y - 14, e.dmg, 'taken', e.t);
    } else if (ok) {
      // a dodge: the wave passes under him
    } else {
      hv.react = { kind: 'hurt', t0: e.t };
      hv.flashT = e.t; hv.lagT = e.t + 0.45;
      Sfx.play('hurt');
      Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.5, n: 8, speed: 110, t0: e.t, tones: ['#ffe0d0', '#ff7a5a', '#b8283a'] });
      this.shake = { t0: e.t, amp: 3.5 };
      this.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 120, 100], a: 0.18, t0: e.t, life: 0.14 });
      this.num(a.target, a.target.x - 8, c.y - 14, e.dmg, 'taken', e.t);
    }
    if (e.counter) {
      // a clean guard of a blue-flash strike: a free cut back
      const t1 = e.t + 0.08;
      hv.react = { kind: 'counter', t0: e.t + 0.02 };
      Sfx.play('counter', 0.08);
      const sh = this.artOf(a.target).shoulder(HERO_POSES.counter);
      Fx.slash({ x: a.target.x + 8 + sh.x, y: a.target.y + sh.y, dir: -dir, t0: t1 - SWING, a0: 120, a1: -50, r: 44, w: 8, life: 0.22, tones: ['#e8f6ff', '#9fd4ff', '#3f7ee8'] });
      const cc = { x: av.x + dir * 14, y: av.y - 40 };
      Fx.cut({ x: cc.x, y: cc.y, dir: -dir, t0: t1, ang: -40, len: 30 });
      Fx.sparks({ x: cc.x, y: cc.y, dx: dir, dy: -0.4, n: 14, t0: t1, tones: ['#ffffff', '#bfe6ff', '#5fa8ff'] });
      av.hit = { t0: t1, amp: 5, dir: -dir }; av.flashT = t1; av.lagT = t1 + 0.45;
      this.shake = { t0: t1, amp: 4 };
      this.lights.push({ x: cc.x, y: cc.y, r: 50, col: [150, 210, 255], a: 0.3, t0: t1, life: 0.16 });
      this.num(a.actor, av.x + 20, cc.y - 12, e.counter, 'counter', t1);
      if (a.actor.down) av.fallT = t1;
    }
    this.readout.push({ i: 0, d: e.d, grade: g, what: dodge ? 'dodge' : 'guard' });
    if (this.readout.length > 3) this.readout.shift();
    if (a.target.down) { hv.fallT = e.t; Sfx.play('down', 0.05); }
  },

  // The time an acting fighter's pose is taken from: the fight clock, held on contact while a late
  // press may still come and for the freeze after a hit, then catching up.
  dispTime(a, t) {
    let td = t;
    const b = a.blows[a.bi], w = this.warp;
    if (!a.done && b && t > b.L) td = b.L;
    if (w && w.act === a) {
      if (t < w.t0 + w.hold) td = Math.min(td, w.at);
      else if (t < w.t0 + w.hold + w.catch) td = Math.min(td, lerp(w.at, t, smooth((t - w.t0 - w.hold) / w.catch)));
    }
    // attacks are drawn 30 times a second, counted from the nearest landing so contact is never late
    let L = a.t0, best = 1e9;
    for (const q of a.blows) if (Math.abs(td - q.L) < best) { best = Math.abs(td - q.L); L = q.L; }
    return L + Math.floor((td - L) * 30 + 1e-6) / 30;
  },

  // A reaction's pose and how far it carries the body, at time t.
  reactAt(v, t) {
    const r = v.react, R = REACT[r.kind], u = clamp((t - r.t0) / R.life, 0, 1), q = Math.floor((t - r.t0) * 30) / 30, P = v.art.poses;
    let p = P[R.keys[0][1]];
    for (let i = 1; i < R.keys.length; i++) {
      const [t0, a] = R.keys[i - 1], [t1, b] = R.keys[i];
      if (q >= t1) { p = P[b]; continue; }
      const k = smooth((q - t0) / (t1 - t0)), A = P[a], B = P[b];
      p = {}; for (const c in A) p[c] = A[c] + (B[c] - A[c]) * k;
      break;
    }
    return { p: Object.assign({}, p), dx: R.dx ? Math.round(R.dx(u)) : 0, dy: R.dy ? Math.round(R.dy(u)) : 0 };
  },

  // A swing's smear at display time td: from the pose the swing began in to the pose now. It is whole
  // through the swing and the freeze on contact, then its old end clears over SMEAR_CLEAR seconds.
  smearAt(a, K, td) {
    const A = this.artOf(a.actor);
    if (!A.edge) return null;
    const n = a.done ? a.bi : a.blows.length;
    for (let i = 0; i < n; i++) {
      const b = a.blows[i], k0 = b.def.keys.find(k => k[0] === 0);
      if (b.input === 'dodge' || !k0) continue;
      const s0 = b.L - k0[2];
      if (td < s0 + 1e-6 || td >= b.L + SMEAR_CLEAR) continue;
      return { from: poseAt(K, A.poses, A.rest, s0), tail: easeOut(clamp((td - b.L) / SMEAR_CLEAR, 0, 1)), seed: i * 7 + 3 };
    }
    return null;
  },

  poseOf(v, t) {
    const F = this.F, A = v.art, a = F.act && F.act.actor === v.u ? F.act : null;
    let p, dx = 0, dy = 0, smear = null;
    if (a) {
      const K = actionKeys(a), td = this.dispTime(a, t);
      p = Object.assign({}, poseAt(K, A.poses, A.rest, td));
      smear = this.smearAt(a, K, td);
    }
    else if (v.fallT !== null && t >= v.fallT) {
      const k = smooth((t - v.fallT) / 0.4), D = A.poses[A.poses.kneel ? 'kneel' : 'down'] || A.poses[A.rest], R0 = A.poses[A.rest];
      p = {}; for (const c in R0) p[c] = R0[c] + (D[c] - R0[c]) * k;
    } else if (v.react && t >= v.react.t0) {
      ({ p, dx, dy } = this.reactAt(v, t));
      // the counter cut smears in the counter's blue
      const q = Math.floor((t - v.react.t0) * 30) / 30;
      if (v.react.kind === 'counter' && A.edge && q > 0.02 && q < 0.06 + SMEAR_CLEAR)
        smear = { from: A.poses.guard, tail: easeOut(clamp((q - 0.06) / SMEAR_CLEAR, 0, 1)), seed: 11, tones: ['#ffffff', '#bfe6ff', '#4f9cff', '#1c2c6e'] };
    } else p = Object.assign({}, A.poses[A.rest]);
    if (!a && !v.react && v.fallT === null && 'crouch' in p) p.crouch += Math.floor(t * 10 + v.u.id * 3) % 24 < 12 ? 0 : 1;      // breathing
    if ('sway' in p) p.sway = Math.floor(t * 6) % 12;
    if ('tilt' in p) {
      if (v.fallT !== null && t >= v.fallT) p.tilt = -6 * easeOut((t - v.fallT) / 0.4);
      else if (v.hit && t >= v.hit.t0) { const q = t - v.hit.t0; p.tilt = -v.hit.amp * Math.exp(-q * 6) * Math.cos(q * 24); }
    }
    return { p, dx, dy, smear };
  },

  // Afterimages behind a fighter crossing the stage fast: the poses it had a moment ago, where it was,
  // washed crimson and fading in steps. Only for fighters whose art asks for them.
  ghostsOf(v, t) {
    const a = this.F.act && this.F.act.actor === v.u ? this.F.act : null;
    if (!a || !v.art.ghosts) return [];
    const K = actionKeys(a), strike = this.strikeAt(a), out = [];
    const now = poseAt(K, v.art.poses, v.art.rest, this.dispTime(a, t)).adv || 0;
    for (let k = 1; k <= 3; k++) {
      const tg = t - k * GHOST_GAP;
      if (tg < a.t0) break;
      const p = Object.assign({}, poseAt(K, v.art.poses, v.art.rest, this.dispTime(a, tg))), adv = p.adv || 0;
      const x = Math.round(lerp(v.u.x, strike.x, adv)), y = Math.round(lerp(v.u.y, strike.y, adv));
      if (Math.abs(adv - now) * Math.abs(strike.x - v.u.x) < 5) continue;
      p.sway = Math.floor(tg * 6) % 12;
      out.push({ k, p, x, y });
    }
    return out;
  },

  draw(g, t) {
    const F = this.F, order = this.vis.slice().sort((a, b) => a.y - b.y);
    for (const v of this.vis) {
      const { p, dx, dy, smear } = this.poseOf(v, t), a = F.act && F.act.actor === v.u ? F.act : null;
      const strike = a ? this.strikeAt(a) : v.u, adv = p.adv || 0;
      v.x = Math.round(lerp(v.u.x, strike.x, adv)) + dx; v.y = Math.round(lerp(v.u.y, strike.y, adv)); v.lift = dy;
      // a hit target shudders by a pixel for as long as the freeze lasts
      const w = this.warp;
      if (v.hit && w && (w.act.target === v.u || w.act.actor === v.u) && t >= v.hit.t0 && t < v.hit.t0 + 0.09) v.x += Math.floor(t * 30) % 2 ? 1 : -1;
      const flash = t - v.flashT < 0.05 && t >= v.flashT ? (v.u.side === 'enemy' ? 0.2 : 0.4) : 0;
      const sk = smear ? `|${Math.round(smear.tail * 20)},${smear.seed},` + Object.values(smear.from).map(n => Math.round(n * 4)).join() : '';
      const key = Object.values(p).map(n => Math.round(n * 4)).join() + '|' + flash + sk;
      if (key !== v.key) { v.key = key; v.art.draw(p, v.st, { tint: flash ? { color: '#ffffff', a: flash } : null, smear }); }
      v.lit = Light.at(v.x);
      // afterimages, each kept like a sprite until its pose changes
      v.ghosts = this.ghostsOf(v, t);
      v.gst = v.gst || [];
      for (const gh of v.ghosts) {
        const s = v.gst[gh.k] = v.gst[gh.k] || {}, gk = Object.values(gh.p).map(n => Math.round(n * 4)).join();
        if (s.key !== gk) { s.key = gk; v.art.draw(gh.p, s, { tint: { color: '#9c1a2e', a: 0.62 } }); }
        gh.st = s;
      }
    }
    for (const v of order) for (const gh of v.ghosts.slice().reverse()) sprDraw(g, gh.st, gh.x, gh.y, { alpha: GHOST_ALPHA[gh.k] });
    for (const v of order) sprShadow(g, v.st, v.x, v.y, v.lit.sx, v.lit.sy, v.lit.sh * (1 + v.lift / 30));
    for (const v of order) sprDraw(g, v.st, v.x, v.y + v.lift, { shade: v.lit.shade, rimL: v.lit.rimL, rimR: v.lit.rimR });
  },

  glows(t) { return this.lights.filter(l => t >= l.t0).map(l => ({ x: l.x, y: l.y, r: l.r, col: l.col, a: l.a * (1 - (t - l.t0) / l.life) })); },
};
