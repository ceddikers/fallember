'use strict';
// THE LANTERN MOTH: THE LURE, how it looks (plan 30; the rule is js/foes/moth2-moves.js). Loaded after js/foes/moth.js.
//  - as its lantern swells over them in Lantern Drop's build, each fighter asleep shuffles one step toward it, still
//    asleep: three small dragging steps, the body bobbing a pixel with each, lit amber by the lantern as they come.
//    The word SLEEPWALKING rises over them;
//  - the Drop comes down where they now stand;
//  - when the move is over they shuffle back to their place the same way.

const LR_STEP = 20, LR_WALK = 0.8;
// how far along the shuffle is (0..1) t seconds after it began: three steps, each eased, with the lift of each step
function lrWalk(t) {
  const k = clamp(t / LR_WALK, 0, 1), n = Math.min(2, Math.floor(k * 3)), s = clamp(k * 3 - n, 0, 1);
  return { k: (n + smooth(s)) / 3, up: k > 0 && k < 1 ? Math.round(Math.sin(Math.PI * s)) : 0 };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'lrLure') for (const h of e.walkers || []) {
      const v = this.of(h); if (!v) continue;
      // the walk starts as the lantern begins to swell (Lantern Drop's dpGlow, 1.6 s before it lands)
      const b = this.F && this.F.act && this.F.act.blows[0], T = b ? b.L - 1.55 : e.t + 0.95;
      v.lrA = T; v.lrB = null; v.lrDir = Math.sign(e.unit.x - h.x) || 1;
      this.num(h, null, 0, 'SLEEPWALKING', 'slow', T + 0.1);
      Sfx.play('lrShuffle', T - e.t); Sfx.play('lrShuffle', T + 0.27 - e.t); Sfx.play('lrShuffle', T + 0.54 - e.t);
    }
    if (e.type === 'lrLureEnd') for (const h of e.walkers || []) {
      const v = this.of(h); if (!v || v.lrA == null) continue;
      v.lrB = Math.max(e.t, v.lrA + LR_WALK);
      if (!h.down) { Sfx.play('lrShuffle', v.lrB - e.t); Sfx.play('lrShuffle', v.lrB + 0.27 - e.t); Sfx.play('lrShuffle', v.lrB + 0.54 - e.t); }
    }
    return r;
  };
}
// where a sleepwalker is drawn: out toward the moth by the shuffle, back again after
function lrOff(v, t) {
  if (v.lrA == null || t < v.lrA) return null;
  const o = lrWalk(t - v.lrA);
  let k = o.k, up = o.up;
  if (v.lrB != null && t >= v.lrB) {
    const b = lrWalk(t - v.lrB); k *= 1 - b.k; up = b.up;
    if (b.k >= 1) { v.lrA = v.lrB = null; return null; }
  }
  return { dx: Math.round(v.lrDir * LR_STEP * k), dy: -up, k };
}
{
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), o = v.u.side === 'hero' ? lrOff(v, t) : null;
    if (o) {
      r.dx += o.dx; r.dy += o.dy;
      // lit by the lantern as they come under it
      if (o.k > 0.05 && !v.u.down && (v.lrLT === undefined || t >= v.lrLT || t < v.lrLT - 1)) { v.lrLT = t + 0.12; this.lights.push({ x: v.x, y: v.y - 22, r: 30, col: [255, 168, 70], a: 0.16 * o.k, t0: t, life: 0.16 }); }
    }
    return r;
  };
}
// the Drop comes down where the sleepwalker now stands (a whole step nearer)
{
  const sa0 = View.strikeAt;
  View.strikeAt = function (a) {
    const s = sa0.call(this, a);
    if (a.lrWalkers && a.target && a.target.lrWalk != null && !a.move.ranged) return { x: s.x + (Math.sign(a.actor.x - a.target.x) || 1) * LR_STEP, y: s.y };
    return s;
  };
  const ca0 = View.contactAt;
  View.contactAt = function (a) {
    const s = ca0.call(this, a);
    if (a.lrWalkers && a.target && a.target.lrWalk != null) return { x: s.x + (Math.sign(a.actor.x - a.target.x) || 1) * LR_STEP, y: s.y };
    return s;
  };
}

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a sleepy foot dragged over grit
  lrShuffle(S, t) {
    S.noise(t, 0.16, { filter: 'bandpass', f0: 900, f1: 600, q: 1.2, gain: 0.035, attack: 0.05 });
    S.thump(t + 0.1, { f0: 90, f1: 60, dur: 0.05, gain: 0.03 });
  },
});
