'use strict';
// ROCKJAW: THE SOFT BACK, how it looks (plan 30; the rule is js/foes/rockjaw2-moves.js). Loaded after js/foes/rockjaw.js.
//  - after Lunge Bite it runs home and pulls up with its back to you, nose down, sniffing; after Burrow it comes up out
//    of the floor facing away and shakes the dirt off its fur;
//  - while its back is turned, dust hangs on its fur and its tail flicks; now and then it looks back over its shoulder;
//  - a blow that lands on its back: the dust bursts off its fur in a cloud, and the hit says SOFT BACK.

Object.assign(ART.rockjaw.poses, {
  rjBackA: rjP({ adv: 0.04, yaw: 160, hyaw: -10, run: 0.4, pad: 1, crouch: 1.4, lean: 3, neck: 0.3, head: -10, tail: 18 }),
  rjBack: rjP({ adv: 0, yaw: 164, hyaw: -6, crouch: 0.8, lean: 3, neck: 0.25, head: -12, tail: 12, tailUp: 0.3 }),
  rjRiseA: rjP({ adv: 0, sink: 14, lean: -14, neck: 0.4, head: 14, jaw: 0.4, mound: 0.8, yaw: 170 }),
  rjRiseB: rjP({ adv: 0, sink: 0, lean: 0, neck: 0.2, head: 2, mound: 0.3, yaw: 166, hyaw: 10 }),
});
{
  // turned away: sniffing the floor, the tail flicking, a glance back over its shoulder every few seconds
  const id0 = ART.rockjaw.idle;
  ART.rockjaw.idle = function (p, t, id, c) {
    if (id0) id0.call(this, p, t, id, c);
    const u = c && c.u;
    if (!u || !u.softBack) return;
    const q = Math.floor(t * 30) / 30 + id * 1.7, look = bump(q % 4.2, 2.6, 0.7);
    p.head += -6 * Math.sin(q * 9) * (1 - look); p.hyaw += -50 * look; p.head += 8 * look;
    p.tail += Math.sin(q * 11) * 14; p.crouch += Math.sin(q * 3) > 0.6 ? 0.4 : 0;
  };
  if (!View.idleCtx.tkWrapped) {          // (the grudge's wrap gives idle its unit too; this one is kept for when it isn't loaded)
    const ic0 = View.idleCtx;
    View.idleCtx = function (v) { const c = ic0.call(this, v); c.u = v.u; return c; };
  }
}
// the dust that hangs on its fur while its back is turned
{
  const df0 = ART.rockjaw.idleFx;
  ART.rockjaw.idleFx = function (v, t) {
    if (df0) df0.call(this, v, t);
    const u = v.u; if (!u.softBack || u.down) return;
    const n = Math.floor(t * 6);
    if (v.rjDust !== n && n % 3 === 0) { v.rjDust = n; Fx.dust({ x: v.x + 8 + (n % 5) * 3, y: v.y - 24 - (n % 3) * 2, dir: 1, n: 1, t0: t }); }
  };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'rjBack' && e.unit) {
      const v = this.of(e.unit); if (v) { Sfx.play('rjHiss', 0.5); for (const d of [-1, 1]) Fx.dust({ x: v.x + 10, y: v.y - 18, dir: d, n: 5, t0: e.t + 0.6 }); }
    }
    if (e.type === 'land' && e.act && e.act.target && e.act.target.softBack && e.crit && e.dmg > 0) {
      const u = e.act.target, v = this.of(u);
      if (v) {
        Sfx.play('rjRumble', 0); this.shake = { t0: e.t, amp: 3 };
        for (const d of [-1, 1, -1, 1]) Fx.dust({ x: v.x + 6 + d * 8, y: v.y - 26, dir: d, n: 9, t0: e.t });
        Fx.sparks({ x: v.x + 6, y: v.y - 30, t0: e.t, n: 10, dx: 0.5, dy: -1, tones: ['#fff0c8', '#e0a060', '#8a5a32'] });
        this.num(u, null, 0, 'SOFT BACK', 'slow', e.t + 0.05);
      }
    }
    return r;
  };
}
