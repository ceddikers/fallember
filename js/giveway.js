'use strict';
// Making room (polish, 2026-12-23). The party stands in a wedge with Ash at its point, so an enemy that walks up to one of the others stands
// where he is: his head and sword stuck out of the Stranger's shoulder. Whoever an enemy is about to walk through, on its way to somebody
// else, hops back out of its way and comes back to their place when it has gone; never while a blow of their own is near.
const GIVE = { back: 62, dy: 6, out: 0.17, home: 0.26, near: 46 };
const GiveWay = {
  // is this enemy, now or a quarter of a second from now, where u stands?
  taken(V, a, v, t) {
    const u = v.u, av = V.of(a.actor); if (!av || av.alpha === 0) return false; const hw = clamp(+av.art.front || 26, 18, 40), up = -(av.lift || 0) - (av.p && av.p.by > 0 ? av.p.by : 0);
    if (Math.abs(av.x - av.u.x) < 24 || up > 70 || Math.abs(av.y - u.y) > GIVE.near) return false; const x1 = av.x + clamp(av._gvx || 0, -400, 400) * 0.22, lo = Math.min(av.x, x1) - hw, hi = Math.max(av.x, x1) + hw; return u.x + 14 > lo && u.x - 14 < hi;
  },
  // held where they are: in the Barber's chair, in the Chain Warden's lock, buried in ash, under the Tailor's pin or the Lancer's lance. They can't hop anywhere (the chair was left standing empty, 2026-12-24)
  held(F, u) { return !!(u.brbIn || u.amBury || u.tlrPin || u.lcPin || (typeof cwdBy === 'function' && cwdBy(F, u))); },
  step(V, t) {
    const F = V.F, a = F && F.act; for (const v of V.vis) { if (!v) continue; const dt = t - (v._gt == null ? t : v._gt); if (dt > 0) { v._gvx = (v.x - (v._gx == null ? v.x : v._gx)) / dt; v._gx = v.x; } if (dt !== 0 || v._gt == null) v._gt = t; }
    for (const v of V.vis) {
      if (!v || v.u.side !== 'hero') continue; const u = v.u, G = v.give || (v.give = { on: false, t0: -9, k0: 0, k: 0 }); let want = false;
      if (a && a.actor && a.actor.side === 'enemy' && a.blows && !u.down && v.fallT == null && Settings.motion !== 'reduced' && !a.move.scene && !this.held(F, u)) {
        // (their own blow: home by then, and not off again until it has been felt)
        const own = a.blows.some(b => (b.struckU || b.tgt || a.target) === u && (!isFinite(b.L) || (t > b.L - 0.62 && t < b.L + 0.5))); if (!own) { if (this.taken(V, a, v, t)) { G.seen = t; G.dy = V.of(a.actor).y > u.y + 12 ? -GIVE.dy : 0; } want = G.seen != null && t - G.seen >= 0 && t - G.seen < 0.55; }
      }
      if (want !== G.on) { G.on = want; G.k0 = G.k; G.t0 = t; if (want && G.k < 0.1) { const d = V.dirOf(u); Fx.dust({ x: u.x, y: u.y, dir: d, n: 3, t0: t }); } }
      const z = clamp((t - G.t0) / (want ? GIVE.out : GIVE.home), 0, 1); G.k = lerp(G.k0, want ? 1 : 0, want ? easeOut(z) : smooth(z)); G.up = Math.abs((want ? 1 : 0) - G.k0) > 0.5 && z < 1 ? Math.sin(z * Math.PI) * (want ? 7 : 4) : 0;
    }
  },
  at(v) { const G = v.give; return G && G.k > 0.004 && v.u.side === 'hero' && !v.u.down ? { x: Math.round(v.u.x - View.dirOf(v.u) * GIVE.back * G.k), y: v.u.y + Math.round((G.dy || 0) * G.k), up: Math.round(G.up || 0), flip: null, roll: 0 } : null; },
};
{
  const u0 = View.update; View.update = function (t) { try { GiveWay.step(this, t); } catch (e) { console.error(e); } return u0.apply(this, arguments); };
  const hook = () => { const h0 = View.posHook; if (h0 && h0.give) return; const h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || GiveWay.at(v); }; if (h0) for (const k in h0) h[k] = h0[k]; h.give = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); for (const v of this.vis || []) if (v) v.give = null; hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}
