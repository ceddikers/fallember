'use strict';
// THE QUARRY OX: HIS ROUTINE, how it looks (plan 30; the rule is js/foes/quarryox2-moves.js). Loaded after js/foes/quarryox.js.
// When he gets up from a break he has lost his place: the maul's head set down on the floor, he leans on its pole,
// scratches the top of his head with his free hand and looks down at the maul, then back up. A "?" floats over him.
ART.quarryox.poses.qxScratch = qxT(12, -32, 84, { ff: 7, fb: -7, lean: -1, tip: 8, mz: 1, st: 0, lf: 1, lHx: -9, lHy: -57 });
{
  const id0 = ART.quarryox.idle;
  ART.quarryox.idle = function (p, t, id, c) {
    if (id0) id0.call(this, p, t, id, c);
    const u = c && c.u;
    if (!u || u.stance !== 'qxScratch') return;
    const q = Math.floor(t * 30) / 30 + id * 1.3, look = bump(q % 3.6, 1.9, 0.9);
    p.lHx += Math.round(Math.sin(q * 26) * 1.5) * (1 - look); p.lHy += (Math.sin(q * 13) > 0 ? 1 : 0) * (1 - look);
    p.tip += 10 * look; p.lean += 1.5 * look;
  };
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); c.u = v.u; return c; };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'qxLost' && e.unit) { this.num(e.unit, null, 0, 'LOST HIS PLACE', 'slow', e.t + 0.4); Sfx.play('qxStamp', 0.2); }
    return r;
  };
}
// the "?" over his head while he has lost his place
{
  const d0 = Fx.draw;
  Fx.draw = function (q, t) {
    const r = d0.call(this, q, t), V = typeof View !== 'undefined' ? View : null;
    if (V && V.F) for (const u of V.F.units) {
      if (typeof REQX_R !== 'undefined' || u.kind !== 'quarryox' || u.stance !== 'qxScratch' || u.down) continue;          // (js/foes/re-quarryox.js: he shows it himself)
      const v = V.of(u); if (!v || v.alpha <= 0) continue;
      const Q = ['.aaa.', 'a...a', '...a.', '..a..', '.....', '..a..'], bob = Math.round(Math.sin(t * 3) * 1.5);
      for (let rr = 0; rr < Q.length; rr++) for (let cc = 0; cc < 5; cc++) if (Q[rr][cc] === 'a') {
        const x = v.x - 4 + cc * 2, y = v.y - 92 + rr * 2 + bob;
        q.fillStyle = '#1a1412'; q.fillRect(x - 1, y - 1, 4, 4);
      }
      for (let rr = 0; rr < Q.length; rr++) for (let cc = 0; cc < 5; cc++) if (Q[rr][cc] === 'a') { q.fillStyle = '#ffe8c8'; q.fillRect(v.x - 4 + cc * 2, v.y - 92 + rr * 2 + bob, 2, 2); }
    }
    return r;
  };
}
