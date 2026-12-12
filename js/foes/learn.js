'use strict';
// OLD MONSTERS LEARN (plan 16, monsters learn): the poses, effects and sounds of the moves in js/foes/learn-moves.js.
// Each monster keeps its own look and its own skeleton; this file only adds poses on its pose channels, and its
// effects for the new moves, chained after its own actFx. Loaded after every monster it touches.
//
//   Tusker    Feint (act 2), Trample (act 3)      Duskwing  Mist Dive (act 2)      Shellback  Bounce (act 2)
//   Rockjaw   Deep Burrow (act 3)                 Fogfang   Sleep Howl (act 3)
//
// A move that goes behind its target uses the view's bk and fl channels, and the Duskwing's Mist Dive a mist channel
// (0..1, gone into the mist: the stag's dissolve, js/foes/stag.js). Every pose of those monsters is given the new
// channels at 0, so nothing else they do changes.

(function () {
  // give every pose the channels it may be blended with (at 0, which is how they stand already)
  const chans = (P, add) => { if (P) for (const k in P) for (const c in add) if (P[k][c] === undefined) P[k][c] = add[c]; };
  const clone = (P, from, o) => Object.assign({}, P[from], o);

  // ---------------------------------------------------------------- the Tusker
  if (ART.tusker) {
    const P = ART.tusker.poses, tp = typeof tuskPose === 'function' ? tuskPose : o => Object.assign({}, P.idle, o);
    chans(P, { bk: 0 });
    Object.assign(P, {
      // Feint: Gore's drive, stopped short with a snort; rocked back on its haunches with a sideways look; a hoof up, ready
      tkFake: tp({ adv: 1.06, lean: 10, crouch: 2, head: -26, hackle: 1, ear: 1, tail: 36, bx: 7, bk: 0 }),
      tkPull: tp({ adv: 1, lean: -5, crouch: 6, head: 10, hyaw: -24, hackle: 0.6, ear: 0.3, tail: -24, bx: -9, bk: 0 }),
      tkSly: tp({ adv: 1, lean: 3, crouch: 5, head: -12, hyaw: 12, hackle: 1, ear: 1, tail: 34, bx: -6, paw: 0.5, bk: 0 }),
      tkGather2: tp({ adv: 1, lean: 1, crouch: 8, head: -30, hackle: 1, ear: 1, tail: -46, bx: -12, bk: 0 }),
      // the real hook carries on up, and off its recoil the tusks chop back down across him
      tkHookF: tp({ adv: 1.1, lean: -10, crouch: 0, head: 44, rear: 0.22, kick: 0.6, tail: 60, hackle: 1, bx: 10, bk: 0 }),
      tkChopUp: tp({ adv: 1.1, lean: -12, crouch: -1, head: 52, hyaw: 22, rear: 0.28, kick: 0.8, tail: 70, hackle: 1, bx: 9, bk: 0 }),
      tkChop: tp({ adv: 1.12, lean: 14, crouch: 5, head: -30, hyaw: -22, rear: 0, kick: 0, tail: 40, hackle: 1, ear: 1, bx: 11, bk: 0 }),
      tkChopF: tp({ adv: 1.1, lean: 10, crouch: 6, head: -20, hyaw: -10, tail: 30, hackle: 0.8, bx: 6, bk: 0 }),
      // Trample: a gallop, and each front hoof brought down on whoever is at the back as it runs over them (bk: on past)
      tkRun: tp({ adv: 0.92, lean: 9, crouch: 3, head: -26, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 3, bk: 0 }),
      tkStompA: tp({ adv: 1, lean: 12, crouch: 5, head: -18, hackle: 1, ear: 1, tail: 50, gal: 1, bx: 4, bk: 0 }),
      tkLiftB: tp({ adv: 1, lean: -2, crouch: 1, head: -4, rear: 0.24, kick: 0.9, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 4, bk: 0.12 }),
      tkStompB: tp({ adv: 1, lean: 12, crouch: 5, head: -20, hackle: 1, ear: 1, tail: 46, gal: 1, bx: 4, bk: 0.24 }),
      tkLiftC: tp({ adv: 1, lean: -3, crouch: 1, head: -2, rear: 0.26, kick: 0.9, hackle: 1, ear: 1, tail: 62, gal: 1, bx: 4, bk: 0.36 }),
      tkStompC: tp({ adv: 1, lean: 12, crouch: 5, head: -18, hackle: 1, ear: 1, tail: 50, gal: 1, bx: 4, bk: 0.48 }),
      tkLiftD: tp({ adv: 1, lean: -6, crouch: 0, head: 6, rear: 0.34, kick: 1, hackle: 1, ear: 1, tail: 66, gal: 1, bx: 3, bk: 0.6 }),
      tkStompD: tp({ adv: 1, lean: 15, crouch: 7, head: -22, hackle: 1, ear: 1, tail: 56, gal: 1, bx: 5, bk: 0.72 }),
      tkPast: tp({ adv: 1, lean: 4, crouch: 2, head: -6, hackle: 1, tail: 40, gal: 0.6, bx: 3, bk: 0.92 }),
      tkSkid: tp({ adv: 1, lean: -7, crouch: 6, head: 8, hackle: 0.6, tail: -30, bx: -7, bk: 1.02 }),
      tkWheel: tp({ adv: 1, yaw: 180, crouch: 2, lean: -3, head: 6, tail: 40, ear: 0.4, bk: 0.96 }),
    });
  }

  // ---------------------------------------------------------------- the Duskwing (the wyvern: its look is unchanged)
  const WP = ART.duskwingGC && ART.duskwingGC.poses;
  if (WP) {
    for (const P of [WP, ART.duskwing && ART.duskwing.poses]) chans(P, { mist: 0, bk: 0, fl: 0 });
    const w = (from, o) => clone(WP, from, Object.assign({ mist: 0, bk: 0, fl: 0 }, o));
    Object.assign(WP, {
      // up into the mist overhead: it hangs a beat lower than its Dive's stall, then climbs on hard beats and is gone
      dmStall: w('stall', { adv: 0.5, hov: 92 }),
      dmUp: w('climb', { adv: 0.82, hov: 134, lean: -30, wing: 70, mist: 1 }),
      dmHide: w('climb', { adv: 1, hov: 140, lean: -14, wing: 40, mist: 1 }),
      // tipped over and folded, it comes down out of the mist (the dissolve runs back off it from the feet up)
      dmFold: w('fold', { adv: 1, hov: 116, mist: 0.55 }),
      dmDrop: w('dropA', { adv: 1, hov: 26 }),
      dmGrabF: w('grabF', { hov: 18, lean: -8, wing: 40, mouth: 0.9, neck: -0.9, bx: -12 }),
      // after the bite it beats back up into the mist
      dmUp2: w('climb', { adv: 1, hov: 128, lean: -26, wing: 74, mist: 1 }),
      // behind him in the mist, low, rowing; out of it braking with its wings thrown wide; a kick from each foot
      dmBehind: w('glide', { adv: 1, bk: 1, fl: 1, hov: 74, mist: 1 }),
      dmSwoop: w('rakeBack', { adv: 1, bk: 1, fl: 1, hov: 34 }),
      dmKick1: w('rake1', { bk: 1, fl: 1 }),
      dmKick1F: w('rake1F', { bk: 1, fl: 1 }),
      dmKick2B: w('rakeBack2', { bk: 1, fl: 1 }),
      dmKick2: w('rake2', { bk: 1, fl: 1 }),
      dmKick2F: w('rake2F', { bk: 1, fl: 1 }),
      // and up into the mist again, across it, and down out of it at home
      dmUp3: w('climb', { adv: 1, bk: 1, fl: 1, hov: 130, lean: -26, wing: 70, mist: 1 }),
      dmHomeHi: w('climb', { adv: 0, hov: 132, lean: -20, wing: 60, mist: 1 }),
      dmDown: w('flyOut', { adv: 0, hov: 40, mist: 0.2 }),
    });
    // (the old flat Duskwing, for the 'old' enemy look: the same poses, which it draws with what it knows)
    if (ART.duskwing && ART.duskwing.poses !== WP) for (const k in WP) if (/^dm/.test(k)) ART.duskwing.poses[k] = WP[k];
    // gone into the mist: the drawing as it is, dissolved from the top down in the mist's colour (the stag's dissolve)
    const draw0 = ART.duskwingGC.draw;
    ART.duskwingGC.draw = function (p, st, o) {
      const k = clamp(p.mist || 0, 0, 1);
      if (k <= 0.02 || typeof sgDissolve !== 'function') return draw0.call(this, p, st, o);
      const keep = sprKeep;
      sprKeep = (s, line, tint, rim) => { sgDissolve(k, '#c4cce0', 57); for (const g of s.glow || []) g.a *= 1 - k; keep(s, false, tint, rim); };
      try { draw0.call(this, p, st, o); } finally { sprKeep = keep; }
    };
  }

  // ---------------------------------------------------------------- the Shellback
  if (ART.shellback && typeof shP === 'function') {
    const b = o => shP(Object.assign({ curl: 1, neck: -1, hot: 1 }, o));
    Object.assign(ART.shellback.poses, {
      // Bounce: a ball. It rocks back, bounds, comes down on him, bounces, down again, then a great bound up into the
      // mist; it hangs there turning and drops on him. (spin: the ball turning toward him as it flies)
      sbRock: b({ bx: -6, rollG: 1 }),
      sbHop1: b({ adv: 0.6, hop: 34, spin: 90 }),
      sbFall1: b({ adv: 0.95, hop: 10, spin: 160 }),
      sbHit1: b({ adv: 1, hop: 0, bx: 2, spin: 180 }),
      sbRb1: b({ adv: 1, hop: 12, bx: -4, spin: 220 }),
      sbFall2: b({ adv: 1, hop: 6, bx: 0, spin: 250 }),
      sbHit2: b({ adv: 1, hop: 0, bx: 3, spin: 270 }),
      sbRb2: b({ adv: 0.98, hop: 8, bx: -8, spin: 300 }),
      sbUp: b({ adv: 0.96, hop: 46, bx: -4, spin: 480 }),
      sbHang: b({ adv: 1, hop: 50, bx: 0, spin: 600 }),
      sbDrop: b({ adv: 1, hop: 12, bx: 2, spin: 700 }),
      sbCrash: b({ adv: 1, hop: 0, bx: 2, spin: 720, crouch: 0 }),
      sbCrashF: b({ adv: 1, hop: 5, bx: -6, spin: 730, hot: 0.7 }),
      sbLand: b({ adv: 1, hop: 0, bx: -18, spin: 720, hot: 0.4, rollG: 1 }),
    });
  }

  // ---------------------------------------------------------------- the Rockjaw
  if (ART.rockjaw && typeof rjP === 'function') {
    const P = ART.rockjaw.poses;
    chans(P, { bk: 0, fl: 0 });
    const B = (from, o) => clone(P, from, Object.assign({ bk: 1, fl: 1 }, o));
    Object.assign(P, {
      // Deep Burrow: up under the back row for one quick snap, and down again
      rdUp: rjP({ adv: 1, sink: 18, rear: 54, pv: 6, neck: 0.2, head: 4, jaw: 1.1, nfx: 3, nfy: -6, ffx: 2, ffy: -5, hot: 1, mound: 0.2, bk: 0, fl: 0 }),
      rdSnap: rjP({ adv: 1, sink: 12, rear: 50, pv: 6, neck: 0.9, head: -6, jaw: 0.05, nfx: 5, nfy: -8, ffx: 4, ffy: -7, hot: 0.9, mound: 0.3, bk: 0, fl: 0 }),
      rdSnapF: rjP({ adv: 1, sink: 17, rear: 44, pv: 6, neck: 0.5, head: -10, hyaw: -16, jaw: 0.3, nfx: 5, nfy: -5, ffx: 4, ffy: -4, hot: 0.6, mound: 0.4, bk: 0, fl: 0 }),
      rdDrop: rjP({ adv: 1, sink: 36, rear: 0, mound: 1, bk: 0, fl: 0 }),
      // round behind them under the floor, and up behind them, turned to face them
      rdUnder: rjP({ adv: 1, sink: 36, mound: 0.6, bk: 1, fl: 1 }),
      rdLurkB: rjP({ adv: 1, sink: 36, mound: 0, bk: 1, fl: 1 }),
      rdBur0B: B('bur0'), rdOpenB: B('burOpen'), rdBurstB: B('burst'), rdBurstFB: B('burstF'),
      rdHangB: B('hang'), rdDropB: B('drop'), rdDrop2B: B('drop2'),
    });
  }

  // ---------------------------------------------------------------- the Fogfang
  if (ART.fogfang && typeof ffPose === 'function') {
    Object.assign(ART.fogfang.poses, {
      // Sleep Howl: it settles low, draws a breath, and howls softly at the party with its head level; a deeper breath,
      // the head lifts (not to the sky: at them), and a longer howl
      llSit: ffPose({ yaw: 4, lean: -6, crouch: 7, sit: 0.7, bx: -3, neck: 14, head: -16, ear: 0.2, hackle: 0.3, tail: 6, mouth: 0.05 }),
      llDraw: ffPose({ yaw: 4, lean: -12, crouch: 6, sit: 0.9, bx: -5, neck: 22, head: -10, ear: 0.1, tail: 0, mouth: 0 }),
      llDraw2: ffPose({ yaw: 4, lean: -16, crouch: 6, sit: 0.9, bx: -6, neck: 26, head: -8, ear: 0.1, tail: -2, mouth: 0.15 }),
      llCroon: ffPose({ yaw: 2, lean: 2, crouch: 7, sit: 0.8, bx: -1, neck: 10, head: -2, ear: 0.3, tail: 4, mouth: 0.7 }),
      llCroonF: ffPose({ yaw: 2, lean: 4, crouch: 7, sit: 0.8, bx: 0, neck: 8, head: -4, ear: 0.3, tail: 2, mouth: 0.55 }),
      llBreath: ffPose({ yaw: 4, lean: -14, crouch: 6, sit: 1, bx: -5, neck: 30, head: 4, ear: 0.1, tail: -4, mouth: 0.1 }),
      llRise: ffPose({ yaw: 4, lean: -18, crouch: 7, sit: 1, bx: -5, neck: 44, head: 20, ear: 0.2, tail: -6, mouth: 0.4 }),
      llHowl: ffPose({ yaw: 2, lean: -10, crouch: 7, sit: 1, bx: -3, neck: 36, head: 16, ear: 0.4, tail: -4, mouth: 0.9 }),
      llHold: ffPose({ yaw: 2, lean: -8, crouch: 7, sit: 1, bx: -2, neck: 32, head: 10, hyaw: 10, ear: 0.4, tail: -2, mouth: 0.75 }),
      llDown: ffPose({ yaw: 4, lean: 0, crouch: 4, sit: 0.4, bx: -2, neck: 26, head: -10, ear: 0.6, hackle: 0.6, tail: 14, mouth: 0.2 }),
    });
  }
})();

// ---------------------------------------------------------------- effects
// Whole pixels, see-through only in quarter steps, hashed, never random (the others' way).
const lnQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
// Clods of earth and turf kicked up by hooves: thrown back and up, turning, landing and lying a moment
const LN_EARTH = ['#0c0806', '#1e140c', '#3a2818', '#5a3e26', '#7a5a3a'];
FX_KINDS.lnClod = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), vx = e.dir * (20 + 80 * h(1)), vy = -(50 + (e.up || 80) * h(2)), g = 400, fy = e.floorY + Math.round((h(5) - 0.4) * 10);
    const Tl = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, fy - e.y))) / g, T = Math.min(dt, Tl), landed = dt > Tl;
    if (landed && dt - Tl > 0.3) continue;
    const x = Math.round(e.x + (h(3) - 0.5) * 8 + vx * T), sz = 3 + Math.floor(h(4) * 2), y = Math.round(e.y + vy * T + 0.5 * g * T * T) - (landed ? sz - 1 : 0), turn = landed ? 0 : Math.floor(dt * 12 + i) % 4;
    lnQ(q, landed && dt - Tl > 0.15 ? 0.5 : 1);
    if (typeof rjChunk === 'function') rjChunk(q, x, y, sz + 1, sz, LN_EARTH, i % 3 === 0 ? LN_EARTH[4] : null, turn, i + e.seed);
    else { q.fillStyle = LN_EARTH[2]; q.fillRect(x, y, sz, sz - 1); }
  }
  lnQ(q, 1);
};
// The floor heaved up round a burst: a ring of broken flagstones tipped up on edge, lifted, and dropped back, the far
// ones lit, the near ones dark on their faces; then they settle and fade
const LN_SLAB = ['#07060a', '#1e1a1c', '#3a3430', '#5e554c', '#8a7e70', '#b8ac98'];
FX_KINDS.lnHeave = (q, e, u, dt) => {
  const up = e.up, k = dt < up ? easeOut(dt / up) : Math.max(0, 1 - (dt - up) / (e.life - up) * 1.4), fade = clamp((dt - e.life * 0.7) / (e.life * 0.3), 0, 1);
  lnQ(q, 1 - fade);
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), a = (i / e.n) * Math.PI * 2 + (h(1) - 0.5) * 0.5, r = e.r * (0.8 + 0.4 * h(2));
    const cx = Math.round(e.x + Math.cos(a) * r), cy = Math.round(e.y + Math.sin(a) * r * 0.36), w = 4 + Math.round(h(3) * 4), lift = Math.round(k * (4 + 6 * h(4)));
    const far = Math.sin(a) < 0, tip = Math.round(Math.cos(a) * k * 3);
    // the slab on edge: its face (lit if it faces the light, far side), its top edge, its shadow in the hole under it
    q.fillStyle = '#050404'; q.fillRect(cx - (w >> 1), cy, w, 2);
    for (let y = 0; y <= lift; y++) {
      const sx = Math.round(tip * y / Math.max(1, lift));
      q.fillStyle = y === lift ? LN_SLAB[5] : y === 0 ? LN_SLAB[0] : far ? LN_SLAB[3 + (y > lift * 0.6 ? 1 : 0)] : LN_SLAB[1 + (y > lift * 0.6 ? 1 : 0)];
      q.fillRect(cx - (w >> 1) + sx, cy - y, w, 1);
    }
    q.fillStyle = LN_SLAB[0]; q.fillRect(cx - (w >> 1) - 1 + tip, cy - lift, 1, lift + 1); q.fillRect(cx + (w >> 1) + tip, cy - lift, 1, lift + 1);
  }
  lnQ(q, 1);
};
// The Fogfang's sleep fog: its mist (js/foes/fogfang.js), in a paler, greener body
const LN_SLEEP = typeof blazePal === 'function' ? blazePal([[0.92, '#e6f6ee', 0.55], [0.68, '#b6dccb', 0.44], [0.46, '#86b4a2', 0.32], [0.28, '#5a887a', 0.2]]) : null;
const lnMist = (o) => { if (FX_KINDS.ffMist) Fx.kind('ffMist', o); else if (FX_KINDS.sgMist) Fx.kind('sgMist', o); };

// ---------------------------------------------------------------- effects timed to the new moves
// (chained after each monster's own actFx, which carries on as before for its own moves)
function lnChain(art, fn) {
  if (!art) return;
  const prev = art.actFx;
  art.actFx = function (V, a, t, due, dir) { if (prev) prev.call(this, V, a, t, due, dir); fn(V, a, t, due, dir); };
}

// the Tusker
lnChain(ART.tusker, (V, a, t, due, dir) => {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0;
  const clods = (key, at, x, n, d, up) => { if (due(key, at)) Fx.kind('lnClod', { x, y: a.target.y - 2, dir: d, n, up, floorY: a.target.y + 2, t0: at, life: 1, seed: (key.length * 17 + Math.round(at * 31)) | 0 }); };
  if (a.id === 'tkFeint') {
    const [b1, b2] = a.blows;
    // the fake: it drives at him on Gore's beat and digs its hooves in; a snort of steam; its weight thrown back
    if (due('fake', t0 + 1.2)) { Sfx.play('tSnort', t0 + 1.2 - t); Sfx.play('hoof', t0 + 1.26 - t); }
    clods('fk', t0 + 1.28, av.x + dir * 12, 3, -dir, 50);
    if (due('st', t0 + 1.3) && FX_KINDS.steam) Fx.kind('steam', { x: av.x + dir * 40, y: av.y - 20, dir, n: 6, life: 0.7, t0: t0 + 1.3, seed: 5 });
    if (due('pull', t0 + 1.42)) Fx.dust({ x: av.x - dir * 10, y: av.y, dir: -dir, n: 4, t0: t0 + 1.42 });
    if (b1 && due('h1', b1.L)) { Fx.dust({ x: av.x - dir * 12, y: av.y, dir: -dir, n: 4, t0: b1.L }); V.shake = { t0: b1.L, amp: 2 }; }
    if (b2 && due('h2', b2.L)) { Sfx.play('lnStomp', b2.L - t); V.shake = { t0: b2.L, amp: 3, dir: -1 }; clods('c2', b2.L, tv.x + dir * 2, 4, -dir, 70); Fx.dust({ x: tv.x, y: tv.y, dir: -dir, n: 5, t0: b2.L }); }
  }
  if (a.id === 'tkTrample') {
    // the stamp and the spring at home, the dust of the gallop, then each hoof coming down on the one at the back
    if (due('paw', t0 + 0.4)) { Sfx.play('hoof', t0 + 0.4 - t); Fx.dust({ x: av.x + dir * 16, y: av.y, dir, n: 3, t0: t0 + 0.4 }); }
    const b1 = a.blows[0];
    if (b1 && due('spring', b1.L - 0.5)) { Sfx.play('lnStomp', b1.L - 0.5 - t); Fx.dust({ x: a.actor.x - dir * 10, y: a.actor.y, dir: -dir, n: 7, t0: b1.L - 0.5 }); clods('sp', b1.L - 0.5, a.actor.x - dir * 6, 4, -dir, 60); }
    for (let k = 0; k < 4; k++) { const T = b1 ? b1.L - 0.4 + k * 0.1 : 0; if (b1 && due('run' + k, T)) { Sfx.play('hoof', T - t); Fx.dust({ x: lerp(a.actor.x, V.strikeAt(a).x, (k + 1) / 5), y: a.actor.y + (a.target.y - a.actor.y) * (k + 1) / 5, dir: -dir, n: 3, t0: T }); } }
    a.blows.forEach((b, i) => {
      if (!due('st' + i, b.L)) return;
      Sfx.play('lnStomp', b.L - t, i);
      V.shake = { t0: b.L, amp: i === 3 ? 3.5 : 2 };
      clods('cl' + i, b.L, tv.x + dir * (4 - i * 3), 3 + (i >> 1), -dir, 60 + i * 10);
      Fx.dust({ x: tv.x - dir * (2 + i * 4), y: tv.y, dir: -dir, n: 4, t0: b.L });
    });
    const bl = a.blows[a.blows.length - 1];
    if (bl && due('skid', bl.L + 0.3)) { Sfx.play('hoof', bl.L + 0.3 - t); Fx.dust({ x: av.x + dir * 10, y: av.y, dir, n: 7, t0: bl.L + 0.3 }); clods('sk', bl.L + 0.3, av.x + dir * 8, 4, dir, 40); }
  }
});

// the Duskwing (the view runs the actFx of ART.duskwing, the kit's art)
lnChain(ART.duskwing, (V, a, t, due, dir) => {
  if (a.id !== 'dwMist') return;
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, strike = V.strikeAt(a), behindX = strike.x + 2 * (a.target.x - strike.x);
  const [b1, b2, b3, b4] = a.blows, top = a.target.y - 92;
  const mist = (key, at, o) => { if (due(key, at)) lnMist(Object.assign({ t0: at, seed: (key.length * 13 + Math.round(at * 41)) | 0, ground: a.target.y + 1 }, o)); };
  // the mist gathers overhead as it climbs, and it goes up into it with a screech
  if (due('scr', t0 + 0.62)) Sfx.play('dScreech', t0 + 0.62 - t);
  mist('top0', t0 + 0.7, { x: lerp(a.actor.x, a.target.x, 0.6), y: top, w: 60, h: 26, n: 9, life: 3.6, grow: 0.6, hold: 0.7, rise: 0, drift: -3, dens: 0.95 });
  mist('top1', t0 + 0.9, { x: a.target.x + 10, y: top - 6, w: 46, h: 22, n: 8, life: 3.4, grow: 0.6, hold: 0.7, rise: 0, drift: -2, dens: 0.9 });
  if (due('in', t0 + 0.98)) { Sfx.play('dFlap', t0 + 0.98 - t); Sfx.play('lnWhoosh', t0 + 1.0 - t); }
  // out of the mist: a burst of it round the folded body, the drop, and its wings thrown open over him (a downdraft)
  if (b1) {
    mist('o1', b1.L - 0.5, { x: a.target.x, y: top + 8, w: 22, h: 14, n: 5, life: 1, grow: 0.15, hold: 0.3, rise: -10, drift: 0, dens: 1 });
    if (due('o1s', b1.L - 0.5)) Sfx.play('lnWhoosh', b1.L - 0.5 - t);
    if (due('h1', b1.L)) {
      V.shake = { t0: b1.L, amp: 3 }; V.lights.push({ x: tv.x, y: tv.y - 20, r: 40, col: [255, 120, 80], a: 0.2, t0: b1.L, life: 0.14 });
      Fx.dust({ x: tv.x - 12, y: tv.y, dir: -1, n: 6, t0: b1.L }); Fx.dust({ x: tv.x + 12, y: tv.y, dir: 1, n: 6, t0: b1.L });
      mist('dd', b1.L, { x: tv.x, y: tv.y + 1, w: 30, h: 6, n: 6, life: 1.1, grow: 0.12, hold: 0.25, rise: 2, drift: 0, dens: 0.7 });
    }
  }
  if (b2) {
    if (due('up2', b2.L + 0.2)) { Sfx.play('dFlap', b2.L + 0.2 - t); Sfx.play('lnWhoosh', b2.L + 0.3 - t); }
    mist('top2', b2.L + 0.1, { x: a.target.x, y: top, w: 50, h: 22, n: 8, life: 2.6, grow: 0.4, hold: 0.7, rise: 0, drift: 3, dens: 0.9 });
  }
  // behind him, low: the mist it comes out of, the brake, the kicks
  if (b3) {
    mist('b3m', b3.L - 0.62, { x: behindX + 6, y: a.target.y - 26, ground: a.target.y + 1, w: 26, h: 18, n: 7, life: 1.3, grow: 0.25, hold: 0.45, rise: 2, drift: -6, dens: 1 });
    if (due('b3s', b3.L - 0.4)) Sfx.play('lnWhoosh', b3.L - 0.4 - t);
    mist('b3t', b3.L - 0.06, { x: behindX + 12, y: a.target.y - 30, ground: a.target.y + 1, w: 16, h: 12, n: 5, life: 0.9, grow: 0.12, hold: 0.3, rise: 4, drift: 10, dens: 0.8 });
    if (due('h3', b3.L)) Fx.dust({ x: tv.x + 8, y: tv.y, dir: -1, n: 4, t0: b3.L });
  }
  if (b4 && due('h4', b4.L)) { Fx.dust({ x: tv.x + 6, y: tv.y, dir: -1, n: 5, t0: b4.L }); V.shake = { t0: b4.L, amp: 2, dir: -1 }; }
  const bl = a.blows[a.blows.length - 1];
  if (bl) {
    mist('up3', bl.L + 0.3, { x: behindX, y: top, w: 40, h: 20, n: 7, life: 2, grow: 0.4, hold: 0.6, rise: 0, drift: 6, dens: 0.85 });
    mist('hm', bl.L + 0.7, { x: a.actor.x, y: top - 4, w: 34, h: 18, n: 7, life: 1.8, grow: 0.4, hold: 0.5, rise: 0, drift: 2, dens: 0.85 });
    if (due('dn', bl.L + 0.9)) Sfx.play('dFlap', bl.L + 0.9 - t);
  }
});

// the Shellback
lnChain(ART.shellback, (V, a, t, due, dir) => {
  if (a.id !== 'shBounce') return;
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, [b1, b2, b3] = a.blows;
  if (due('tuck', t0 + 0.42)) Sfx.play('shClack', t0 + 0.42 - t);
  // each bound: dust where it leaves the floor; each landing on him: a knock, dust, flakes off its own shell
  const off = (key, at, x) => { if (due(key, at)) { Sfx.play('shStep', at - t); Fx.kind('shDust', { x, y: a.actor.y, dir: -dir, w: 8, n: 3, t0: at, life: 0.6, seed: key.length * 7 }); } };
  const land = (key, at, k) => {
    if (!due(key, at)) return;
    Sfx.play('lnBonk', at - t, k);
    Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir, n: 3 + k * 2, t0: at }); Fx.dust({ x: tv.x - dir * 12, y: tv.y, dir: -dir, n: 3 + k * 2, t0: at });
    Fx.kind('shFlake', { x: tv.x - dir * 10, y: tv.y - 14, dir: -dir, n: 3 + k * 3, floorY: tv.y + 2, t0: at, life: 0.8, seed: 70 + k });
    V.shake = { t0: at, amp: 1.5 + k * 1.5 };
  };
  off('o1', t0 + 0.82, a.actor.x);
  if (b1) land('l1', b1.L, 0);
  if (b2) { land('l2', b2.L, 0); off('o3', b2.L + 0.2, V.strikeAt(a).x); }
  if (b2) {
    // up into the mist: it bursts through a low bank of it and hangs there, a dark ball turning in the grey
    const ax = V.strikeAt(a).x, top = a.target.y - 74;          // (the ball's top: its sprite's box ends not far above)
    if (due('up', b2.L + 0.3)) { Sfx.play('shHiss', b2.L + 0.3 - t); Sfx.play('lnWhoosh', b2.L + 0.36 - t); }
    if (due('m', b2.L + 0.5)) lnMist({ x: ax, y: top, ground: top + 26, w: 34, h: 20, n: 9, life: 1.6, grow: 0.35, hold: 0.6, rise: 0, drift: -2, dens: 0.9, t0: b2.L + 0.5, seed: 81 });
  }
  if (b3) {
    // its seams flare as it falls; the crash: the floor jolts, a ring of dust, chips of floor, its light flashing teal
    if (due('fall', b3.L - 0.4)) { Sfx.play('lnWhoosh', b3.L - 0.4 - t); V.lights.push({ follow: av, r: 26, col: [62, 224, 184], a: 0.25, t0: b3.L - 0.4, life: 0.4, grow: true }); }
    if (due('crash', b3.L)) {
      Sfx.play('lnBonk', b3.L - t, 2); Sfx.play('lnStomp', b3.L - t, 3);
      V.shake = { t0: b3.L, amp: 5 };
      Fx.ring({ x: tv.x, y: tv.y + 1, t0: b3.L, life: 0.5, r0: 6, r1: 40, ry: 0.32, tones: ['#d8cfc4', '#a89e8c', '#5e564c'] });
      Fx.kind('shDust', { x: tv.x, y: tv.y, dir: -dir, w: 20, n: 6, t0: b3.L, life: 0.9, seed: 91 });
      Fx.kind('shDust', { x: tv.x, y: tv.y, dir, w: 20, n: 6, t0: b3.L, life: 0.9, seed: 93 });
      Fx.kind('shFlake', { x: tv.x, y: tv.y - 8, dir: -dir, n: 9, floorY: tv.y + 2, t0: b3.L, life: 0.9, seed: 95 });
      V.lights.push({ x: tv.x, y: tv.y - 10, r: 44, col: [62, 224, 184], a: 0.3, t0: b3.L, life: 0.18 });
    }
    if (due('home', b3.L + 1.1)) Fx.kind('shDust', { x: av.x, y: av.y, dir, w: 10, n: 3, t0: b3.L + 1.1, life: 0.6, seed: 97 });
  }
});

// the Rockjaw
lnChain(ART.rockjaw, (V, a, t, due, dir) => {
  if (a.id !== 'rjDeep') return;
  const av = V.of(a.actor), tv = V.of(a.target), T0 = a.t0, strike = V.strikeAt(a), behindX = strike.x + 2 * (a.target.x - strike.x), [b1, b2] = a.blows;
  // digging in, quicker than its Burrow
  for (let k = 0; k < 4; k++) {
    const T = T0 + 0.3 + k * 0.15;
    if (due('dg' + k, T)) { Sfx.play('rjDig', T - t); Fx.kind('rjRubble', { x: av.x + dir * 14, y: av.y - 2, dir: -dir, spread: 60, up: 110, n: 5, floorY: av.y + 2, t0: T, life: 1.0, seed: 131 + k }); }
  }
  if (due('gone', T0 + 0.96)) { Sfx.play('rjRumble', T0 + 0.96 - t); V.shake = { t0: T0 + 0.96, amp: 1.5 }; }
  // the ridge runs past the front of the party to the one at the back
  for (let k = 0; k < 6; k++) {
    const T = T0 + 1.0 + k * 0.1, f = (k + 1) / 6;
    if (due('tn' + k, T)) { Fx.dust({ x: lerp(a.actor.x, strike.x, f), y: lerp(a.actor.y, a.target.y, f), dir: -dir, n: 3, t0: T }); if (k % 2 === 0) Sfx.play('rjDig', T - t); }
  }
  // the snap: almost no warning, a small quick crack and up
  if (b1) {
    const Tc = b1.L - 0.3, cx = tv.x - dir * 32;
    if (due('c1', Tc)) { Fx.kind('rjCrack', { x: cx, y: a.target.y + 1, n: 5, r: 18, ry: 0.36, hole: 8, grow: 0.24, t0: Tc, life: 1.4, seed: 141, floor: true }); Sfx.play('rjCrackle', Tc - t); }
    if (due('u1', b1.L - 0.08)) { Sfx.play('rjBurst', b1.L - 0.08 - t); V.shake = { t0: b1.L - 0.08, amp: 2.5 }; Fx.kind('rjRubble', { x: cx, y: a.target.y, dir: 1, spread: 50, up: 90, n: 4, floorY: a.target.y + 2, t0: b1.L - 0.08, life: 1.0, seed: 143 }); }
    if (due('j1', b1.L)) Sfx.play('rjCrunch', b1.L - t);
    if (due('d1', b1.L + 0.3)) { Sfx.play('rjDig', b1.L + 0.3 - t); Fx.dust({ x: cx, y: a.target.y, dir: -1, n: 4, t0: b1.L + 0.3 }); }
    // round behind them under the floor: a ridge of dust that curls behind their heels
    for (let k = 0; k < 5; k++) {
      const T = b1.L + 0.5 + k * 0.1, f = (k + 1) / 5;
      if (due('rb' + k, T)) { Fx.dust({ x: lerp(cx, behindX - dir * 6, f), y: a.target.y + 2 - Math.round(Math.sin(f * Math.PI) * 6), dir, n: 3, t0: T }); if (k % 2) Sfx.play('rjDig', T - t); }
    }
  }
  // the big one behind them: the floor heaves up in a ring of slabs before it breaks, amber light, then the burst
  if (b2) {
    const bx = behindX - dir * 6, Tc = b2.L - 0.6;
    if (due('c2', Tc)) {
      Fx.kind('rjCrack', { x: bx, y: a.target.y + 1, n: 9, r: 40, ry: 0.36, hole: 13, grow: 0.6, t0: Tc, life: 2.2, seed: 151, floor: true });
      Fx.kind('lnHeave', { x: bx, y: a.target.y + 1, n: 9, r: 22, up: 0.6, life: 1.6, t0: Tc, seed: 153 });
      Sfx.play('rjCrackle', Tc - t); Sfx.play('rjRumble', Tc - t); V.shake = { t0: Tc, amp: 1.5 };
    }
    if (due('c2l', b2.L - 0.3)) V.lights.push({ x: bx, y: a.target.y, r: 40, col: [255, 140, 40], a: 0.32, t0: b2.L - 0.3, life: 0.34, grow: true });
    if (due('u2', b2.L - 0.1)) {
      Sfx.play('rjBurst', b2.L - 0.1 - t); V.shake = { t0: b2.L - 0.1, amp: 5.5 };
      Fx.kind('rjRubble', { x: bx, y: a.target.y, dir: -dir, spread: 80, up: 130, n: 8, floorY: a.target.y + 2, t0: b2.L - 0.1, life: 1.3, seed: 155, amber: 1 });
      Fx.dust({ x: bx - 16, y: a.target.y, dir: -1, n: 6, t0: b2.L - 0.08 }); Fx.dust({ x: bx + 16, y: a.target.y, dir: 1, n: 6, t0: b2.L - 0.08 });
      V.lights.push({ x: bx, y: a.target.y - 10, r: 50, col: [255, 170, 80], a: 0.34, t0: b2.L - 0.1, life: 0.22 });
    }
    if (due('j2', b2.L)) Sfx.play('rjCrunch', b2.L - t);
    if (due('d2', b2.L + 0.6)) { Sfx.play('rjThud', b2.L + 0.6 - t); V.shake = { t0: b2.L + 0.6, amp: 2 }; Fx.dust({ x: bx, y: a.target.y, dir: -dir, n: 5, t0: b2.L + 0.6 }); }
    for (let k = 0; k < 5; k++) { const T = b2.L + 0.86 + k * 0.1; if (due('th' + k, T)) { Fx.dust({ x: lerp(bx, a.actor.x, (k + 1) / 6), y: lerp(a.target.y, a.actor.y, (k + 1) / 6), dir, n: 2, t0: T }); if (k % 2 === 0) Sfx.play('rjDig', T - t); } }
    if (due('up', b2.L + 1.4)) { Sfx.play('rjBurst', b2.L + 1.4 - t); Fx.kind('rjRubble', { x: av.x + dir * 8, y: av.y - 2, dir: 1, spread: 60, up: 110, n: 6, floorY: av.y + 2, t0: b2.L + 1.4, life: 1.0, seed: 161 }); }
  }
});

// the Fogfang
lnChain(ART.fogfang, (V, a, t, due, dir) => {
  if (a.id !== 'ffLull') return;
  const av = V.of(a.actor), t0 = a.t0, P = ART.fogfang.poses;
  const mouth = pose => { const e = typeof ffPoints === 'function' ? ffPoints(P[pose]) : { nose: { x: -30, y: -30 } }, fl = av.flip ? -1 : 1; return { x: a.actor.x + e.nose.x * fl, y: a.actor.y + e.nose.y }; };
  if (due('gr', t0 + 0.2)) Sfx.play('ffGrowl', t0 + 0.2 - t);
  a.blows.forEach((b, i) => {
    const tg = b.tgt || a.target, m = mouth(i ? 'llHowl' : 'llCroon'), T = b.L - 0.62, big = i === 1;
    // the howl leaves the jaws as a soft body of pale green fog that rolls low over the floor and swells as it goes,
    // breaking over the one it falls on as the blow lands
    // (v0.89.1, plan 43: the puffs that reach them, and the burst on them, clear quickly, so nobody is lost in it)
    // (one body: each puff overlaps the last and lives on until the wave has broken, so it never reads as dots)
    for (let k = 0; k < 9; k++) {
      const f = k / 8, at = T + f * 0.56;
      if (due('w' + i + k, at)) lnMist({ x: lerp(m.x - 4, tg.x + 6, f), y: lerp(m.y + 6, tg.y - 8, f), ground: lerp(a.actor.y, tg.y, f) + 1, w: 14 + f * (big ? 18 : 12), h: 10 + f * (big ? 12 : 8), n: 6, life: f > 0.7 ? 0.7 : 1.5 - f * 0.3 + (big ? 0.4 : 0), grow: 0.3, hold: 0.5, rise: 2, drift: -18 + f * 10, dens: 0.8 + (big ? 0.15 : 0), pal: LN_SLEEP, t0: at, seed: 170 + i * 10 + k });
    }
    if (due('l' + i, b.L)) {
      const tv = V.of(tg);
      lnMist({ x: tv.x, y: tv.y - 12, ground: tv.y + 1, w: big ? 22 : 14, h: big ? 20 : 14, n: 6, life: big ? 0.6 : 0.45, grow: 0.2, hold: 0.2, rise: 5, drift: 2, dens: 0.85, pal: LN_SLEEP, t0: b.L, seed: 190 + i });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: big ? 44 : 30, col: [150, 230, 200], a: big ? 0.24 : 0.16, t0: b.L, life: big ? 0.5 : 0.25 });
    }
  });
  if (due('lt', t0 + 1.2)) V.lights.push({ x: a.actor.x, y: a.actor.y - 22, r: 40, col: [150, 230, 200], a: 0.14, t0: t0 + 1.2, life: 1.6, grow: true });
});

// ---------------------------------------------------------------- the voices of the new moves
Object.assign(SOUNDS, {
  // a heavy hoof on the floor, deeper for the last of a string (k 3)
  lnStomp(S, t, k = 0) {
    S.burst(t, { dur: 0.09, f: 1100, f1: 220, type: 'lowpass', gain: 0.22, air: 0.1 });
    S.thump(t, { f0: k >= 3 ? 110 : 150, f1: 48, dur: k >= 3 ? 0.2 : 0.14, gain: k >= 3 ? 0.34 : 0.26 });
    S.debris(t + 0.01, k >= 3 ? 3 : 1, 0.08, 1200, 2400, 0.025);
  },
  // a body of air rushing past: wings, or a ball falling
  lnWhoosh(S, t) { S.swish(t, { dur: 0.36, f0: 380, fp: 1300, f1: 600, q: 0.9, gain: 0.12, peak: 0.6, pan: 0.5 }); },
  // a shell ball landing: a hollow stone knock, heavier with k
  lnBonk(S, t, k = 0) {
    S.burst(t, { dur: 0.04, f: 1500 - k * 300, q: 2.5, gain: 0.16 + k * 0.02 });
    S.tone(t, 0.12 + k * 0.06, { type: 'triangle', f0: 260 - k * 50, f1: 90, gain: 0.12 + k * 0.03, attack: 0.002 });
    S.thump(t, { f0: 160 - k * 25, f1: 50, dur: 0.12 + k * 0.06, gain: 0.18 + k * 0.06 });
    if (k) S.debris(t + 0.02, k * 2, 0.12, 1000, 2400, 0.03);
  },
  // the Sleep Howl: low and soft, wavering down, a lullaby more than a call
  llCroon(S, t) {
    S.tone(t, 0.7, { type: 'sine', f0: 300, f1: 250, gain: 0.07, attack: 0.18, air: 0.6 });
    S.tone(t, 0.7, { type: 'triangle', f0: 450, f1: 380, gain: 0.025, attack: 0.2, air: 0.6 });
    S.noise(t, 0.7, { filter: 'bandpass', f0: 520, f1: 420, q: 6, gain: 0.03, attack: 0.2, air: 0.5 });
  },
  llHowl(S, t) {
    S.tone(t, 0.5, { type: 'sine', f0: 280, f1: 380, gain: 0.07, attack: 0.15, air: 0.6 });
    S.tone(t + 0.45, 0.9, { type: 'sine', f0: 380, f1: 240, gain: 0.08, attack: 0.06, air: 0.6 });
    S.tone(t + 0.45, 0.9, { type: 'triangle', f0: 570, f1: 360, gain: 0.025, attack: 0.1, air: 0.6 });
    S.noise(t, 1.3, { filter: 'bandpass', f0: 480, f1: 380, q: 6, gain: 0.03, attack: 0.25, air: 0.5 });
  },
});
