'use strict';
// THE TUSKER'S DIRT BALL (v0.62.0): its poses, the ball, its sounds (the move: js/foes/tuskdirt-moves.js). Loaded after
// js/foes/more.js. Whole pixels and hashed noise, never random.

(function () {
  const P = ART.tusker && ART.tusker.poses;
  if (!P) return;
  const tp = o => Object.assign({}, P.idle, o);
  Object.assign(P, {
    // the third scrape: the hoof drawn high and back, then driven down and through, flicking the packed earth up
    dbPaw: tp({ paw: 1, head: -22, crouch: 3, lean: 6, hackle: 0.9, tail: 50, ear: 0.7, bx: -4 }),
    dbKick: tp({ paw: 0.2, head: -10, crouch: 4, lean: 5, hackle: 1, tail: -20, ear: 0.8, bx: 5, kick: 0.3 }),
    // head up, following the ball into the air, weight back on its haunches
    dbWatch: tp({ head: 30, crouch: 4, lean: -6, hackle: 0.6, tail: 30, ear: 0.2, bx: -3, hyaw: 6 }),
    // head dropped low and turned away, the tusks cocked like a club; swung up and across through the ball; the follow-through
    dbCock: tp({ head: -22, hyaw: 26, crouch: 4, lean: 2, hackle: 1, ear: 1, tail: -40, bx: -6 }),
    dbBat: tp({ head: 10, hyaw: -20, crouch: 3, lean: 2, rear: 0.08, kick: 0.2, hackle: 1, ear: 1, tail: 60, bx: 7 }),
    dbBatF: tp({ head: 40, hyaw: -34, crouch: 1, lean: -8, rear: 0.14, kick: 0.3, hackle: 0.8, ear: 0.6, tail: 70, bx: 6 }),
    // a snort, head high: pleased with itself
    dbProud: tp({ head: 22, crouch: 1, lean: -4, hackle: 0.4, tail: 40, ear: 0, bx: 0, breath: 1 }),
  });
  const OP = ART.tuskerGC && ART.tuskerGC.poses;
  if (OP && OP !== P) for (const k of ['dbPaw', 'dbKick', 'dbWatch', 'dbCock', 'dbBat', 'dbBatF', 'dbProud']) OP[k] = Object.assign({}, OP.idle, P[k]);
})();

// the ball: packed earth, round but lumpy, a tuft of dry grass on it, lit from above; it turns as it goes
const TKD_PAL = ['#1a100a', '#3e2818', '#6a4628', '#946a40', '#c09868'];
FX_KINDS.tkBall = function (q, e, u, dt, t) {
  const T = e.t0 + dt, r = 6;
  let x, y, spin;
  if (T < e.bat) {
    // up off the hoof in a high arc, coming down onto the tusks
    const k = (T - e.t0) / (e.bat - e.t0);
    x = lerp(e.x0, e.x1, k); y = lerp(e.y0, e.y1, k) - 4 * e.h * k * (1 - k); spin = T * 9;
  } else if (T < e.L) {
    // knocked straight at them, fast, a trail of crumbs behind
    const k = (T - e.bat) / (e.L - e.bat);
    x = lerp(e.x1, e.x2, k); y = lerp(e.y1, e.y2, k); spin = T * 30;
    for (let i = 1; i <= 6; i++) {
      const kk = Math.max(0, k - i * 0.06), cx = Math.round(lerp(e.x1, e.x2, kk) + (hash2(i, 3, e.seed) - 0.5) * 3), cy = Math.round(lerp(e.y1, e.y2, kk) + (hash2(i, 4, e.seed) - 0.5) * 3);
      q.fillStyle = TKD_PAL[i < 3 ? 3 : 2]; q.globalAlpha = 1 - i * 0.14; q.fillRect(cx, cy, 1, 1);
    }
    q.globalAlpha = 1;
  } else return;
  x = Math.round(x); y = Math.round(y);
  // its shadow on the floor under it, smaller the higher it is, so its arc reads
  if (e.floor) {
    const hgt = Math.max(0, e.floor - y), w = Math.max(2, Math.round(7 - hgt / 18));
    q.globalAlpha = Math.max(0.15, 0.45 - hgt / 300); q.fillStyle = '#140a0a';
    q.fillRect(x - w, Math.round(e.floor) - 1, w * 2 + 1, 2); q.fillRect(x - w + 2, Math.round(e.floor) - 2, w * 2 - 3, 1);
    q.globalAlpha = 1;
  }
  // a pale dusty rim of light round it, so it reads against the floor
  q.globalAlpha = 0.5; q.fillStyle = '#f0d8a8';
  for (let k = 0; k < 24; k++) { const ang = k / 24 * TAU; if (Math.sin(ang) > 0.3) continue; q.fillRect(Math.round(x + Math.cos(ang) * (r + 1)), Math.round(y + Math.sin(ang) * (r + 1)), 1, 1); }
  q.globalAlpha = 1;
  // crumbs falling off it as it rises and falls
  if (T < e.bat) for (let i = 0; i < 3; i++) {
    const ph = ((T * 3 + hash2(i, 7, e.seed)) % 1), cx = Math.round(x + (hash2(i, 8, e.seed) - 0.5) * 6), cy = Math.round(y + ph * 14);
    q.fillStyle = TKD_PAL[2]; q.fillRect(cx, cy, 1, 1);
  }
  const lx = Math.cos(spin), ly = Math.sin(spin);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const lump = hash2(Math.round(i * lx - j * ly) + 9, Math.round(i * ly + j * lx) + 9, e.seed) < 0.25 ? 3 : 0, d = i * i + j * j + lump;
    if (d > r * r + 1) continue;
    const lit = -i * 0.35 - j * 0.95;
    q.fillStyle = d > r * r - 2 ? TKD_PAL[0] : lit > 2 ? TKD_PAL[4] : lit > 0.6 ? TKD_PAL[3] : lit > -1.4 ? TKD_PAL[2] : TKD_PAL[1];
    q.fillRect(x + i, y + j, 1, 1);
  }
  // the grass tuft, turning with it
  q.fillStyle = '#8a9a48';
  for (let s = 0; s < 3; s++) q.fillRect(Math.round(x + lx * (r + s * 0.6) - s * 0.3), Math.round(y - ly * (r + s * 0.6) - s), 1, 1);
  q.fillStyle = '#c8c070'; q.fillRect(Math.round(x + lx * (r + 1.8)), Math.round(y - ly * (r + 1.8) - 2), 1, 1);
};

// its effects, after the Tusker's own (and more.js's)
(function () {
  const art = ART.tusker;
  if (!art) return;
  const prev = art.actFx;
  art.actFx = function (V, a, t, due, dir) {
    if (prev) prev.call(this, V, a, t, due, dir);
    if (a.id !== 'tkDirt') return;
    const b = a.blows[0], t0 = a.t0, av = V.of(a.actor);
    if (!b) return;
    const floor = a.actor.y, hoofX = a.actor.x + dir * 26;
    // the two scrapes: dust kicked back, a rasp
    [0.44, 0.86].forEach((T, i) => { if (due('sc' + i, t0 + T)) { Sfx.play('hoof', t0 + T - t); Sfx.play('tkScrape', t0 + T - t); Fx.dust({ x: hoofX, y: floor, dir: -dir, n: 4, t0: t0 + T }); } });
    // the kick: a thud, a fan of loose dirt, and the ball goes up
    const kick = t0 + TKD_KICK, bat = b.L - TKD_FLY, tv = V.of(a.target);
    if (due('kick', kick)) {
      Sfx.play('tkKickUp', kick - t);
      Fx.dust({ x: hoofX, y: floor, dir, n: 6, t0: kick });
      if (FX_KINDS.lnClod) Fx.kind('lnClod', { x: hoofX, y: floor - 2, dir, n: 6, up: 90, floorY: floor + 2, t0: kick, life: 1, seed: 401 });
      Fx.kind('tkBall', { t0: kick, life: b.L - kick + 0.02, bat, L: b.L, h: 96, seed: 419, floor,
        x0: hoofX, y0: floor - 5, x1: a.actor.x + dir * 40, y1: floor - 22, x2: tv.x - dir * 4, y2: tv.y + Math.min(0, tv.lift || 0) - 20 });
    }
    // the swing: a crack of tusk on packed earth, a puff of it off the ball, a jolt
    if (due('bat', bat)) {
      const p = { x: a.actor.x + dir * 40, y: floor - 22 };
      Sfx.play('tkBat', bat - t);
      Fx.star({ x: p.x, y: p.y, t0: bat, size: 7 });
      Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.4, n: 8, speed: 120, t0: bat, life: 0.35, tones: TKD_PAL.slice(2).reverse() });
      Fx.slash({ x: p.x - dir * 6, y: p.y + 4, dir, t0: bat - 0.04, a0: -70, a1: 70, r: 22, w: 5, life: 0.16, tones: ['#fff4dc', '#e2d8bc', '#8a7a60'] });
      V.shake = { t0: bat, amp: 2 };
    }
    // it bursts on them: dirt everywhere, clods thrown back
    if (due('burst', b.L)) {
      const p = { x: tv.x - dir * 4, y: tv.y - 20 };
      Sfx.play('tkSplat', b.L - t);
      Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.6, n: 14, speed: 150, t0: b.L, life: 0.45, tones: TKD_PAL.slice(1).reverse() });
      if (FX_KINDS.lnClod) Fx.kind('lnClod', { x: p.x, y: p.y, dir, n: 7, up: 70, floorY: tv.y + 2, t0: b.L, life: 1.1, seed: 431 });
      Fx.dust({ x: tv.x, y: tv.y, dir, n: 6, t0: b.L + 0.02 });
    }
  };
})();

Object.assign(SOUNDS, {
  // a hoof raking packed earth
  tkScrape(S, t) { S.scrape(t, { dur: 0.16, f0: 500, f1: 900, q: 2, gain: 0.08, flutter: 40, peak: 0.3 }); },
  // the earth kicked up: a deep thud and loose dirt
  tkKickUp(S, t) {
    S.thump(t, { f0: 140, f1: 50, dur: 0.18, gain: 0.3 });
    S.burst(t, { dur: 0.12, f: 900, f1: 300, type: 'lowpass', gain: 0.2 });
    S.debris(t + 0.04, 4, 0.3, 700, 1800, 0.03);
    S.swish(t + 0.02, { dur: 0.3, f0: 400, fp: 900, f1: 300, q: 1, gain: 0.06, peak: 0.3, pan: 0.2 });
  },
  // tusk on packed earth: a hard woody crack
  tkBat(S, t) {
    S.burst(t, { dur: 0.02, f: 2800, type: 'highpass', gain: 0.22 });
    S.burst(t, { dur: 0.06, f: 1100, q: 2, gain: 0.22 });
    S.thump(t, { f0: 260, f1: 90, dur: 0.1, gain: 0.3 });
    S.swish(t + 0.02, { dur: 0.26, f0: 500, fp: 1800, f1: 700, q: 1.2, gain: 0.12, peak: 0.25, pan: 0.7 });
  },
  // the ball bursting: a dull crump and falling dirt
  tkSplat(S, t) {
    S.thump(t, { f0: 120, f1: 45, dur: 0.22, gain: 0.32 });
    S.burst(t, { dur: 0.2, f: 1200, f1: 200, type: 'lowpass', gain: 0.26 });
    S.debris(t + 0.05, 6, 0.5, 600, 2000, 0.03);
  },
});
