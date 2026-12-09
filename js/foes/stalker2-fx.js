'use strict';
// THE MIRE STALKER: STILL WATER, how it looks (plan 30; the rule is js/foes/stalker2-moves.js). Loaded after js/foes/stalker.js.
//  - in its mist it stands on one leg, the other drawn up under its belly, the neck drawn back in a loose S and the beak
//    held level: and nothing moves. No sway, no look round. Only the mist churns round its legs, and now and then one
//    slow ring spreads out across the water from its foot, and its eye catches the light;
//  - struck up close: the stillness breaks. A sharp ring snaps out across the water, the eye flashes, it croaks, the
//    crest flares, and the hit says STILL WATER;
//  - the counter (Spear Lunge at once): the foot comes down, one wingbeat hops it out of the mist in a burst of spray,
//    it lands sunk in its coil and the whole bird goes in behind the beak; ice bursts out where it goes in.

Object.assign(MS_POSES, {
  // still: on one leg, the near foot drawn up, the neck drawn back in a loose S, the beak level, wings folded, crest down
  msMist: msPose({ crouch: 2, lean: 1, bx: -2, neck: -0.55, head: 10, lift: 1, wo: 0.06, wu: -60, ws: 0, crest: 0.15, yaw: 14, gz: 1 }),
  // the counter's poses: the foot down, crest flared, the wings lifting to beat; one beat and it is off the water
  swWake: msPose({ crouch: 7, lean: 2, bx: -4, neck: -0.95, head: -4, lift: 0, crest: 1, wo: 0.75, wu: 62, ws: -8, mouth: 0.35, yaw: 10, gz: 1 }),
  swHop: msPose({ adv: 0.3, air: 10, lean: -5, bx: 0, neck: -0.95, head: -2, crest: 1, wo: 1, wu: -42, ws: -6, mouth: 0.2, yaw: 8, gz: 1 }),
  swLand: msPose({ adv: 0.5, gz: 1, crouch: 15, lean: 11, bx: -8, neck: -1.12, head: -4, crest: 1, wo: 0.6, wu: 28, ws: -4, yaw: 6 }),
});
// (the build of a sprite is cached by pose; a pose changed after load is picked up the next time it is drawn)
{
  const id0 = ART.stalker.idle;
  ART.stalker.idle = function (p, t, id, c) {
    // still: nothing moves at all (the original sways it here)
    if (c && c.stance === 'msMist') { p.breath = 0; return; }
    return id0.call(this, p, t, id, c);
  };
}
// the eye catching the light, and the slow ring off its foot, now and then while it stands still
{
  const fx0 = ART.stalker.idleFx;
  ART.stalker.idleFx = function (v, t) {
    fx0.call(this, v, t);
    if (v.u.stance !== 'msMist' || v.u.down || !v.p) return;
    const s = (v.u.id || 0) * 1.9, n = Math.floor((t + s) / 3.3), k = (t + s) % 3.3;
    if (k > 1.2 && v.swRing !== n) {
      v.swRing = n;
      Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 3, r1: 30, ry: 0.28, t0: t, life: 1.4, tones: ['#c4e4f4', '#7aa8c4', '#3a5a74'] });
    }
    if (k > 2.4 && v.swEye !== n && n % 2 === 0) {
      v.swEye = n;
      const e = msStage(v, v.p, J => J.H(0.6, -1.0));
      Fx.star({ x: Math.round(e.x), y: Math.round(e.y), t0: t, life: 0.18, size: 2 });
    }
  };
}

// ---------------------------------------------------------------- struck while still: the stillness breaks
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'swWake' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t + 0.04;
        Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 4, r1: 52, ry: 0.28, t0: T, life: 0.5, tones: MS_FXC.ring });
        Fx.ring({ x: v.x - 2, y: v.y + 1, r0: 2, r1: 30, ry: 0.28, t0: T + 0.12, life: 0.45, tones: MS_FXC.ring });
        const eye = v.p ? msStage(v, v.p, J => J.H(0.6, -1.0)) : { x: v.x - 16, y: v.y - 98 };
        Fx.star({ x: Math.round(eye.x), y: Math.round(eye.y), t0: T, life: 0.22, size: 5 });
        this.lights.push({ x: eye.x, y: eye.y, r: 26, col: [160, 230, 255], a: 0.45, t0: T, life: 0.25 });
        Sfx.play('msCroak', T - e.t);
        this.num(e.unit, null, 0, 'STILL WATER', 'slow', T + 0.05);
      }
    }
    return r;
  };
}

// ---------------------------------------------------------------- the counter's effects
{
  const ax0 = ART.stalker.actFx;
  ART.stalker.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'swLunge') return ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), tv = V.of(a.target);
    if (!av || !tv) return;
    const T0 = a.t0, b = a.blows[0], st = V.strikeAt(a), live = !(a.done && a.bi < 1);
    const splash = (key, at, x, n, s) => { if (due(key, at)) { Fx.kind('msSplash', { x, y: av.y + 1, t0: at, life: 0.6, n, s, seed: 5 + key.length * 7 }); Sfx.play('msStep', at - t); } };
    // the foot coming down, the wingbeat that hops it out of the mist (spray thrown back), the landing in the coil
    splash('foot', T0 + 0.1, a.actor.x - dir * 2, 6, 0.6);
    if (due('beat', T0 + 0.3)) { Sfx.play('msFlap', T0 + 0.3 - t); Fx.dust({ x: a.actor.x - dir * 4, y: av.y, dir: -dir, n: 4, t0: T0 + 0.3 }); }
    splash('up', T0 + 0.32, a.actor.x, 10, 1);
    if (!live) return;
    splash('down', b.L - 0.44, lerp(a.actor.x, st.x, 0.5), 9, 0.9);
    if (due('glint', b.L - 0.2)) {
      const q2 = msStage(av, ART.stalker.poses.lgCoil3, msBeakTip);
      Fx.star({ x: Math.round(q2.x), y: Math.round(q2.y), t0: b.L - 0.2, life: 0.14, size: 4 });
      Sfx.play('ting', b.L - 0.2 - t);
    }
    splash('leap', b.L - 0.08, lerp(a.actor.x, st.x, 0.5), 11, 1.1);
    if (due('hit', b.L)) {
      Fx.kind('msShards', { x: tv.x + dir * 2, y: tv.y - 20, dir, n: 12, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 29 + (a.actor.id || 0) });
      Fx.ring({ x: tv.x, y: tv.y - 20, r0: 3, r1: 20, ry: 0.9, t0: b.L, life: 0.24, tones: MS_FXC.ring });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 50, col: [160, 230, 255], a: 0.4, t0: b.L, life: 0.25 });
      V.shake = { t0: b.L, amp: 3 };
      Sfx.play('msStab', b.L - t);
    }
    splash('land', b.L + 1.42, a.actor.x, 9, 0.9);
  };
}
