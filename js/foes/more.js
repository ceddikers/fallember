'use strict';
// MORE MOVES: the poses, effects and sounds of the moves in js/foes/more-moves.js (the Tusker's Tusk Rip and Uproot,
// the Duskwing's Snap and Gale). Each keeps its own look and skeleton; this file only adds poses on its channels and
// chains its effects after the monster's own actFx. Loaded after js/foes/learn.js.

(function () {
  // a new pose gets every channel the monster's poses carry by now (other files add some, at 0)
  const fill = (P, add) => { for (const k in add) { for (const c in P.idle) if (add[k][c] === undefined) add[k][c] = 0; P[k] = add[k]; } };

  // ---------------------------------------------------------------- the Tusker
  if (ART.tusker) {
    const P = ART.tusker.poses, tp = typeof tuskPose === 'function' ? tuskPose : o => Object.assign({}, P.idle, o);
    fill(P, {
      // Tusk Rip: sunk back on its haunches at home, head low; the spring; one long low bound, the head turned to rip
      tqSet: tp({ lean: 8, crouch: 7, head: -26, hackle: 1, ear: 1, tail: -36, bx: -9, yaw: 10 }),
      tqSpring: tp({ adv: 0.05, lean: -4, crouch: 1, head: -16, hackle: 1, ear: 1, tail: 60, bx: 8, rear: 0.2, kick: 0.7, gal: 1 }),
      tqLunge: tp({ adv: 0.95, lean: 10, crouch: 3, head: -30, hyaw: 26, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 4 }),
      // the tusks ripped sideways and up across him, the front end lifting with them
      tqRip: tp({ adv: 1.05, lean: 4, crouch: 3, head: -4, hyaw: -24, rear: 0.08, kick: 0.3, tail: 50, hackle: 1, ear: 1, bx: 9, gal: 0.3 }),
      tqRipF: tp({ adv: 1.08, lean: -6, crouch: 1, head: 20, hyaw: -36, rear: 0.16, kick: 0.5, tail: 64, hackle: 1, bx: 8 }),
      // off the top of it, slashed back down the other way with its weight coming down on its front feet
      tqBack: tp({ adv: 1.08, lean: -8, crouch: 0, head: 30, hyaw: -30, rear: 0.2, kick: 0.6, tail: 70, hackle: 1, bx: 7 }),
      tqRip2: tp({ adv: 1.1, lean: 12, crouch: 5, head: -14, hyaw: 24, tail: 30, hackle: 1, ear: 1, bx: 11 }),
      tqRip2F: tp({ adv: 1.1, lean: 9, crouch: 6, head: -8, hyaw: 30, tail: 24, hackle: 0.8, bx: 6 }),
      // Uproot: nose to the floor; tusks driven in; heaving back and forth while the floor cracks; sunk as low as it
      // goes; the heave, and the toss of its whole front end that tears the floor up; down again on its front feet
      upLow: tp({ adv: 1, lean: 16, crouch: 4, head: -40, hackle: 1, ear: 1, tail: -20, bx: 0 }),
      upDig: tp({ adv: 1, lean: 20, crouch: 6, head: -54, hackle: 1, ear: 1, tail: 30, bx: 5, paw: 0.3 }),
      upStrainA: tp({ adv: 1, lean: 14, crouch: 10, head: -48, hackle: 1, ear: 1, tail: -50, bx: -10 }),
      upStrainB: tp({ adv: 1, lean: 24, crouch: 6, head: -58, hackle: 1, ear: 1, tail: 40, bx: 7 }),
      upSink: tp({ adv: 1, lean: 12, crouch: 11, head: -50, hackle: 1, ear: 1, tail: -60, bx: -10 }),
      upHeave: tp({ adv: 1.02, lean: 2, crouch: 4, head: -14, rear: 0.12, kick: 0.3, tail: 30, hackle: 1, ear: 1, bx: 6 }),
      upToss: tp({ adv: 1.04, lean: -14, crouch: 0, head: 50, rear: 0.4, kick: 0.9, tail: 70, hackle: 1, ear: 1, bx: 8 }),
      upTossF: tp({ adv: 1.04, lean: -18, crouch: -1, head: 60, rear: 0.5, kick: 1, tail: 66, hackle: 1, bx: 6 }),
      upLand: tp({ adv: 1.04, lean: 8, crouch: 6, head: -10, tail: 20, hackle: 0.6, bx: 2 }),
    });
  }

  // ---------------------------------------------------------------- the Duskwing (the wyvern: its look is unchanged)
  const WP = ART.duskwingGC && ART.duskwingGC.poses;
  if (WP) {
    const w = o => (typeof wyvPose === 'function' ? wyvPose(o) : Object.assign({}, WP.idle, o));
    fill(WP, {
      // Snap: dipped and sprung, wings up for the stroke; that one downstroke throws it low across the floor, jaws open
      dqDart: w({ adv: 0.08, hov: 12, lean: 26, wing: 96, flap: 0, spread: 0.6, neck: -0.6, mouth: 0.4, tailA: 0.5, talon: 0.1, trail: 0.6, yaw: 6 }),
      dqSkim: w({ adv: 0.86, hov: 18, lean: 28, wing: -24, flap: 0, spread: 0.7, neck: -0.3, mouth: 1, look: -6, tailA: -0.1, trail: 1 }),
      // Gale: risen where it hovers and reared up roaring; a first great beat that heaves it up and only stirs the dust
      gaLift: w({ hov: 30, lean: -18, wing: 60, flap: 1, neck: -0.3, tailA: 0.2, yaw: 14 }),
      gaRear: w({ hov: 40, lean: -40, wing: 118, flap: 0, spread: 1, mouth: 1, roar: 0.9, neck: -1.0, look: -18, tailA: 0.5, tailCurl: 0.3, talon: 0.2, bx: -4, yaw: 10 }),
      gaBeat0: w({ hov: 50, lean: -30, wing: -24, flap: 0, spread: 1, mouth: 0.6, roar: 0.3, neck: -0.7, look: -10, tailA: 0.7, talon: 0.3, bx: 2, yaw: 8 }),
      gaRise0: w({ hov: 42, lean: -38, wing: 116, flap: 0, spread: 0.8, mouth: 0.8, neck: -0.9, tailA: 0.4, talon: 0.3, bx: -3, yaw: 8 }),
      // the wings drawn right up, and two beats: each downstroke heaves the body up and forward, each upstroke sinks it
      gaCock: w({ hov: 40, lean: -46, wing: 126, flap: 0, spread: 1, mouth: 1, roar: 1, neck: -1.1, look: -22, tailA: 0.5, tailCurl: 0.3, talon: 0.3, bx: -6, yaw: 4 }),
      gaStroke: w({ hov: 50, lean: -24, wing: -30, flap: 0, spread: 1, mouth: 0.7, roar: 0.4, neck: -0.6, look: -10, tailA: 0.8, talon: 0.35, bx: 4, yaw: 2 }),
      gaRise1: w({ hov: 44, lean: -34, wing: 100, flap: 0, spread: 0.8, mouth: 0.8, neck: -0.8, tailA: 0.5, talon: 0.3, bx: 0, yaw: 2 }),
      gaStroke2: w({ hov: 52, lean: -20, wing: -34, flap: 0, spread: 1, mouth: 0.8, roar: 0.5, neck: -0.5, tailA: 0.85, talon: 0.35, bx: 6 }),
      gaFollow2: w({ hov: 50, lean: -26, wing: 20, flap: 0, spread: 0.7, mouth: 0.5, neck: -0.6, tailA: 0.6, talon: 0.3, bx: 4 }),
      // reared higher than before, both wings right up; brought down with the whole body thrown after them
      gaCock3: w({ hov: 46, lean: -52, wing: 132, flap: 0, spread: 1, mouth: 1, roar: 1, neck: -1.2, look: -26, tailA: 0.4, tailCurl: 0.4, talon: 0.4, bx: -8 }),
      gaStroke3: w({ hov: 56, lean: -10, wing: -44, flap: 0, spread: 1, mouth: 1, roar: 0.8, neck: -0.3, look: -6, tailA: 1.0, talon: 0.5, bx: 10 }),
      gaThrow3: w({ hov: 48, lean: 4, wing: -10, flap: 0, spread: 0.8, mouth: 0.7, neck: 0.1, tailA: 0.7, talon: 0.4, bx: 12 }),
      gaSettle: w({ hov: 30, lean: -12, wing: 50, flap: 1, neck: -0.2, tailA: 0.3, bx: 4 }),
    });
    // (the old flat Duskwing, for the 'old' enemy look: the same poses, which it draws with what it knows)
    const OP = ART.duskwing && ART.duskwing.poses;
    if (OP && OP !== WP) for (const k in WP) if (/^(dq|ga)[A-Z]/.test(k)) { OP[k] = Object.assign({}, WP[k]); for (const c in OP.idle) if (OP[k][c] === undefined) OP[k][c] = 0; }
  }
})();

// ---------------------------------------------------------------- effects
// Whole pixels and hashed noise, never random. A gust is air with the floor's dust in it: one body of overlapping puffs
// (the stag's mist, js/foes/stag.js, in a dust colour) that rolls low across the floor and breaks over him.
const MR_DUST = typeof blazePal === 'function' ? blazePal([[0.9, '#e8dcc8', 0.6], [0.66, '#b8a890', 0.46], [0.44, '#8a7a66', 0.34], [0.26, '#5a4e42', 0.22]]) : null;
const mrPuff = o => { if (FX_KINDS.sgMist) Fx.kind('sgMist', Object.assign({ pal: MR_DUST }, o)); };
// a gust: one body of dusty air (the stag's mist) that rolls from x0 to x1 in dur, swelling as it goes, then breaks up
FX_KINDS.mrGust = function (q, e, u, dt, t) {
  if (!FX_KINDS.sgMist) return;
  const k = clamp(dt / e.dur, 0, 1), m = k * k * (1.6 - 0.6 * k);
  FX_KINDS.sgMist(q, Object.assign({}, e, { x: lerp(e.x0, e.x1, m) + (dt > e.dur ? (e.x1 - e.x0) * 0.15 * (dt - e.dur) : 0), w: lerp(e.w0, e.w1, k), h: lerp(e.h0, e.h1, k), y: lerp(e.y, e.y1 != null ? e.y1 : e.y, m), ground: lerp(e.ground, e.y1 != null ? e.y1 + 1 : e.ground, m) }), u, dt, t);          // (2026-12-23: y1, the floor under whoever it is for: it blew along the enemy's own line, past them)
};
function mrChain(art, fn) {
  if (!art) return;
  const prev = art.actFx;
  art.actFx = function (V, a, t, due, dir) { if (prev) prev.call(this, V, a, t, due, dir); fn(V, a, t, due, dir); };
}

// the Tusker
mrChain(ART.tusker, (V, a, t, due, dir) => {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0;
  const clods = (key, at, x, y, n, d, up) => { if (due(key, at) && FX_KINDS.lnClod) Fx.kind('lnClod', { x, y: y - 2, dir: d, n, up, floorY: y + 2, t0: at, life: 1, seed: (key.length * 19 + Math.round(at * 37)) | 0 }); };
  if (a.id === 'tkRip') {
    const [b1, b2] = a.blows;
    // the spring off its haunches throws the floor back; dust where it lands each rip
    if (b1 && due('spr', b1.L - 0.36)) { Sfx.play('hoof', b1.L - 0.36 - t); Fx.dust({ x: a.actor.x - dir * 8, y: a.actor.y, dir: -dir, n: 7, t0: b1.L - 0.36 }); clods('sp', b1.L - 0.36, a.actor.x - dir * 4, a.actor.y, 4, -dir, 60); }
    if (b1 && due('h1', b1.L)) { V.shake = { t0: b1.L, amp: 2 }; Fx.dust({ x: av.x + dir * 20, y: av.y, dir, n: 4, t0: b1.L }); }
    if (b2 && due('h2', b2.L)) { Sfx.play('hoof', b2.L - t); V.shake = { t0: b2.L, amp: 2.5, dir: -1 }; Fx.dust({ x: tv.x, y: tv.y, dir: -dir, n: 5, t0: b2.L }); }
  }
  if (a.id === 'tkUproot') {
    const b = a.blows[0], cx = tv.x - dir * 30, cy = a.target.y + 1;          // where the tusks go in, in front of him
    // tusks in: a crack starts round them and grows with every heave; clods thrown back off each heave
    if (due('dig', t0 + 1.04)) {
      Sfx.play('tkTear', t0 + 1.04 - t); V.shake = { t0: t0 + 1.04, amp: 1.5 };
      if (FX_KINDS.rjCrack) Fx.kind('rjCrack', { x: cx, y: cy, n: 7, r: 34, ry: 0.36, hole: 8, grow: 1.4, t0: t0 + 1.04, life: 2.4, seed: 301, floor: true });
      clods('d0', t0 + 1.04, cx, cy, 4, dir, 50);
    }
    [1.34, 1.62, 1.88].forEach((T, k) => {
      if (!due('st' + k, t0 + T)) return;
      Sfx.play('tkHeave', t0 + T - t, k); V.shake = { t0: t0 + T, amp: 1 + k * 0.5 };
      clods('s' + k, t0 + T, cx + dir * 4, cy, 3 + k, k % 2 ? -dir : dir, 40 + k * 10);
      Fx.dust({ x: cx, y: cy, dir: k % 2 ? dir : -dir, n: 3, t0: t0 + T });
    });
    if (b && due('lift', b.L - 0.14) && FX_KINDS.lnHeave) Fx.kind('lnHeave', { x: tv.x, y: cy, n: 9, r: 18, up: 0.14, life: 1.1, t0: b.L - 0.14, seed: 311 });
    if (b && due('toss', b.L)) {
      // the floor torn up under him: slabs and clods thrown up, a ring of dust, the floor jolting
      Sfx.play('tkTear', b.L - t, 1); Sfx.play('lnStomp', b.L - t, 3); V.shake = { t0: b.L, amp: 5 };
      clods('tA', b.L, tv.x - dir * 6, cy, 6, -dir, 130); clods('tB', b.L, tv.x + dir * 4, cy, 5, dir, 110);
      Fx.ring({ x: tv.x, y: cy, t0: b.L, life: 0.5, r0: 6, r1: 38, ry: 0.32, tones: ['#d8cfc4', '#a08a70', '#5a4636'] });
      Fx.dust({ x: tv.x - 14, y: cy, dir: -1, n: 6, t0: b.L }); Fx.dust({ x: tv.x + 14, y: cy, dir: 1, n: 6, t0: b.L });
    }
    if (b && due('land', b.L + 0.5)) { Sfx.play('lnStomp', b.L + 0.5 - t, 2); V.shake = { t0: b.L + 0.5, amp: 2 }; Fx.dust({ x: av.x + dir * 18, y: av.y, dir, n: 5, t0: b.L + 0.5 }); }
  }
});

// the Duskwing (the view runs the actFx of ART.duskwing, the kit's art)
mrChain(ART.duskwing, (V, a, t, due, dir) => {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0;
  if (a.id === 'dwSnap') {
    const b = a.blows[0];
    // the one downstroke that throws it across: dust blown off the floor under it, and the snap of the jaws
    if (b && due('st', b.L - 0.4)) { Sfx.play('dFlap', b.L - 0.4 - t); Sfx.play('lnWhoosh', b.L - 0.36 - t); Fx.dust({ x: a.actor.x - 10, y: a.actor.y, dir: -1, n: 4, t0: b.L - 0.4 }); Fx.dust({ x: a.actor.x + 10, y: a.actor.y, dir: 1, n: 4, t0: b.L - 0.4 }); }
    if (b && due('h', b.L)) { V.shake = { t0: b.L, amp: 2 }; Fx.dust({ x: tv.x + dir * 6, y: tv.y, dir, n: 3, t0: b.L }); }
  }
  if (a.id === 'dwGale') {
    const ground = a.actor.y + 1, [b1, b2, b3] = a.blows;
    // a downstroke's dust under it (the first great beat only stirs it)
    const beat = (key, at, n) => { if (!due(key, at)) return; Sfx.play('dFlap', at - t); Fx.dust({ x: av.x - 12, y: ground, dir: -1, n, t0: at }); Fx.dust({ x: av.x + 12, y: ground, dir: 1, n, t0: at }); };
    beat('b0', t0 + 0.92, 4);
    if (due('roar', t0 + 0.5)) Sfx.play('dScreech', t0 + 0.5 - t);
    // a gust: released by the downstroke at `from`, it rolls low across the floor and breaks over him as the blow lands
    const gust = (key, from, L, big) => {
      if (due(key + 's', from)) { Sfx.play('dwGust', from - t, big ? 1 : 0); beat(key + 'b', from, big ? 7 : 4); }
      if (due(key + 'g', from)) Fx.kind('mrGust', { x0: av.x + dir * 10, x1: tv.x + dir * 4, y: ground - 1, y1: tv.u.y, ground, dur: L - from, w0: big ? 16 : 12, w1: big ? 44 : 28, h0: big ? 14 : 10, h1: big ? 38 : 24, n: big ? 9 : 7, life: L - from + (big ? 0.7 : 0.45), grow: 0.1, hold: (L - from) / (L - from + (big ? 0.7 : 0.45)), rise: 3, drift: dir * 12, dens: big ? 1.25 : 1.05, pal: MR_DUST, t0: from, seed: 330 + key.length * 7 + (big ? 40 : 0) });
      if (due(key + 'h', L)) {
        mrPuff({ x: tv.x, y: tv.y - (big ? 6 : 4), ground: tv.y + 1, w: big ? 22 : 14, h: big ? 24 : 14, n: 7, life: big ? 1.3 : 0.8, grow: 0.14, hold: 0.4, rise: big ? 10 : 6, drift: dir * 10, dens: 1, t0: L, seed: 390 + key.length });
        Fx.dust({ x: tv.x - dir * 12, y: tv.y, dir: -dir, n: big ? 7 : 4, t0: L });
        V.shake = { t0: L, amp: big ? 4 : 1.5, dir: big ? 1 : 0 };
      }
    };
    if (b1) gust('g1', b1.L - 0.3, b1.L, false);
    if (b2) gust('g2', b2.L - 0.32, b2.L, false);
    if (b3) gust('g3', b3.L - 0.3, b3.L, true);
  }
});

// ---------------------------------------------------------------- the voices of the new moves
Object.assign(SOUNDS, {
  // Tusk Rip: a short angry squeal as it springs, and a swish and click of tusk on the slash back
  tkSqueal(S, t) {
    S.burst(t, { dur: 0.03, f: 1200, q: 1.5, gain: 0.08 });
    S.tone(t, 0.2, { type: 'sawtooth', f0: 700, f1: 1100, gain: 0.05, attack: 0.02 });
    S.noise(t, 0.18, { filter: 'bandpass', f0: 1400, f1: 900, q: 3, gain: 0.12, attack: 0.01 });
    S.scrape(t, { dur: 0.18, f0: 1300, f1: 900, q: 3, gain: 0.05, flutter: 60, peak: 0.2 });
  },
  tkSlash(S, t) {
    S.swish(t, { dur: 0.14, f0: 900, fp: 2400, f1: 1300, q: 1.2, gain: 0.16, peak: 0.7, pan: 0.4 });
    S.burst(t + 0.1, { dur: 0.02, f: 3500, type: 'highpass', gain: 0.1 });
    S.ring(t + 0.1, { f: 1800, dur: 0.08, gain: 0.04, parts: [1, 2.41] });
  },
  // Uproot: a straining grunt on each heave (lower as it goes on), and the floor tearing: a crackle and a low groan
  tkHeave(S, t, k = 0) {
    S.noise(t, 0.26, { filter: 'bandpass', f0: 360 - k * 40, f1: 200, q: 4, gain: 0.26, attack: 0.04 });
    S.tone(t, 0.24, { type: 'sawtooth', f0: 110 - k * 10, f1: 80, gain: 0.05, attack: 0.02 });
    S.scrape(t, { dur: 0.26, f0: 300, f1: 500, q: 3, gain: 0.06 + k * 0.01, flutter: 20, peak: 0.6 });
  },
  tkTear(S, t, k = 0) {
    S.burst(t, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.18 + k * 0.04 });
    S.burst(t, { dur: 0.3 + k * 0.2, f: 1600, f1: 160, type: 'lowpass', gain: 0.3 + k * 0.08 });
    S.thump(t, { f0: 75, f1: 32, dur: 0.3 + k * 0.2, gain: 0.32 + k * 0.08 });
    S.scrape(t, { dur: 0.3 + k * 0.2, f0: 600, f1: 250, q: 2, gain: 0.08, flutter: 26, peak: 0.1 });
    S.debris(t + 0.03, 4 + k * 3, 0.3 + k * 0.2, 900, 2600, 0.04);
  },
  // Snap: the jaws shutting hard; Gale: a gust of wind, a great one for k 1
  dwSnapS(S, t) {
    S.swish(t, { dur: 0.22, f0: 1400, fp: 2400, f1: 2200, q: 2.5, gain: 0.06, peak: 0.85, pan: 0.2 });
    S.burst(t + 0.3, { dur: 0.025, f: 1800, type: 'highpass', gain: 0.2 });
    S.burst(t + 0.3, { dur: 0.04, f: 1500, q: 3, gain: 0.12 });
    S.thump(t + 0.3, { f0: 400, f1: 180, dur: 0.05, gain: 0.14 });
    S.thump(t + 0.3, { f0: 150, f1: 60, dur: 0.12, gain: 0.2 });
  },
  dwGust(S, t, k = 0) {
    S.swish(t, { dur: 0.4 + k * 0.3, f0: 300, fp: 1100 - k * 300, f1: 400, q: 0.8, gain: 0.15 + k * 0.06, peak: 0.3, pan: 0.6 });
    if (k) { S.noise(t, 0.6, { filter: 'lowpass', f0: 400, f1: 120, gain: 0.18, attack: 0.1 }); S.thump(t + 0.05, { f0: 90, f1: 40, dur: 0.4, gain: 0.2 }); }
  },
});
