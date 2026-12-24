'use strict';
// Making room (polish, 2026-12-23). The party stands in a wedge with Ash at its point, so an enemy that walks up to one of the others stands
// where he is: his head and sword stuck out of the Stranger's shoulder. Whoever an enemy is about to walk through, on its way to somebody
// else, hops back out of its way and comes back to their place when it has gone; never while a blow of their own is near.
// (2026-12-24) The hop used to slide off at full speed in a standing pose, 17 px in its first picture. Now the knees bend, they jump, and they land on bent knees.
const GIVE = { back: 62, dy: 6, out: 0.24, home: 0.3, near: 46, up: 13, upHome: 8 };
// off the floor for the middle of it only: the first and last bit are the knees
const giveAir = z => clamp((z - 0.14) / 0.72, 0, 1), giveEase = z => { const q = giveAir(z); return lerp(q, smooth(q), 0.6); };
const GiveWay = {
  // is this enemy, now or a quarter of a second from now, where u stands?
  taken(V, a, v, t) {
    const u = v.u, av = V.of(a.actor); if (!av || av.alpha === 0) return false; const hw = clamp(+av.art.front || 26, 18, 40), up = -(av.lift || 0) - (av.p && av.p.by > 0 ? av.p.by : 0);
    if (Math.abs(av.x - av.u.x) < 24 || up > 70 || Math.abs(av.y - u.y) > GIVE.near) return false; const x1 = av.x + clamp(av._gvx || 0, -400, 400) * 0.22, lo = Math.min(av.x, x1) - hw, hi = Math.max(av.x, x1) + hw; return u.x + 14 > lo && u.x - 14 < hi;
  },
  // held where they are: in the Barber's chair, in the Chain Warden's lock, buried in ash, under the Tailor's pin or the Lancer's lance, up in the Juggler's pattern. They can't hop anywhere (the chair was left standing empty, 2026-12-24)
  held(F, u) { return !!(u.brbIn || u.amBury || u.tlrPin || u.lcPin || u.jgUp || (typeof cwdBy === 'function' && cwdBy(F, u))); },
  step(V, t) {
    const F = V.F, a = F && F.act; for (const v of V.vis) { if (!v) continue; const dt = t - (v._gt == null ? t : v._gt); if (dt > 0) { v._gvx = (v.x - (v._gx == null ? v.x : v._gx)) / dt; v._gx = v.x; } if (dt !== 0 || v._gt == null) v._gt = t; }
    for (const v of V.vis) {
      if (!v || v.u.side !== 'hero') continue; const u = v.u, G = v.give || (v.give = { on: false, t0: -9, k0: 0, k: 0 }); let want = false;
      if (a && a.actor && a.actor.side === 'enemy' && a.blows && !u.down && v.fallT == null && Settings.motion !== 'reduced' && !a.move.scene && !this.held(F, u) && !(a.move.noHop && a.move.noHop(F, a, u))) {          // (move.stay(F, a, u): this move wants them where they are)
        // (their own blow: home by then, and not off again until it has been felt)
        const own = a.blows.some(b => (b.struckU || b.tgt || a.target) === u && (!isFinite(b.L) || (t > b.L - 0.62 && t < b.L + 0.5))); if (!own) { if (this.taken(V, a, v, t)) { G.seen = t; G.dy = V.of(a.actor).y > u.y + 12 ? -GIVE.dy : 0; } want = G.seen != null && t - G.seen >= 0 && t - G.seen < 0.55; }
      }
      if (want !== G.on) { G.on = want; G.k0 = G.k; G.t0 = t; G.lit = false; if (want && G.k < 0.1) { const d = V.dirOf(u); Fx.dust({ x: u.x, y: u.y, dir: d, n: 3, t0: t }); } }
      const z = clamp((t - G.t0) / (want ? GIVE.out : GIVE.home), 0, 1), far = Math.abs((want ? 1 : 0) - G.k0); G.z = z; G.t = t; G.far = far; const kWas = G.k; G.k = lerp(G.k0, want ? 1 : 0, giveEase(z)); if (kWas <= 0.004 && G.k > 0.004) { G.ox = v.x - u.x; G.oy = v.y - u.y; G.oT = t; }          // (from where they really are: still sliding back from a blow, perhaps)
      G.up = far > 0.3 && z < 1 ? far * 4 * giveAir(z) * (1 - giveAir(z)) * (want ? GIVE.up : GIVE.upHome) : 0; if (z >= 1 && !G.lit && G.t0 > 0) { G.lit = true; if (far > 0.5) Fx.dust({ x: u.x - (want ? V.dirOf(u) * GIVE.back : 0), y: u.y, dir: want ? -V.dirOf(u) : V.dirOf(u), n: 3, t0: t }); }
    }
  },
  at(v) { const G = v.give; if (v.u.jgUp) return null; const o = G && G.oT != null ? 1 - smooth(clamp((G.t - G.oT) / 0.2, 0, 1)) : 0; return G && G.k > 0.004 && v.u.side === 'hero' && !v.u.down ? { x: Math.round(v.u.x - View.dirOf(v.u) * GIVE.back * G.k + (G.ox || 0) * o), y: v.u.y + Math.round((G.dy || 0) * G.k + (G.oy || 0) * o), up: Math.round(G.up || 0), flip: null, roll: 0 } : null; },
};
{
  const u0 = View.update; View.update = function (t) { try { GiveWay.step(this, t); } catch (e) { console.error(e); } return u0.apply(this, arguments); };
  // the body does it: down, off the floor with the knees up, down again. Not while they are busy with something of their own
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), G = v && v.give; if (!R || !G || v.u.side !== 'hero' || G.z == null || !(G.far > 0.3) || v.u.down || v.react && t >= v.react.t0 || this.actOf(v, t)) return R; const s = t - G.t0, D = G.on ? GIVE.out : GIVE.home; if (s < 0 || s > D + 0.16) return R;
    const z = clamp(s / D, 0, 1), P = v.art.poses, air = Math.sin(Math.PI * giveAir(z)) * G.far, dip = Math.max(Math.sin(Math.PI * clamp(z / 0.3, 0, 1)), s > D * 0.8 ? Math.sin(Math.PI * clamp((s - D * 0.8) / (D * 0.2 + 0.16), 0, 1)) : 0) * G.far;
    if (P.hop && air > 0.02) { const keep = R.p; R.p = poseMix(keep, P.hop, 0.85 * smooth(clamp(air * 1.3, 0, 1))); for (const c in keep) if (!(c in R.p)) R.p[c] = keep[c]; }
    if ('sth' in R.p) { R.p.sth -= 3 * dip; R.p.crouch = (R.p.crouch || 0) + 5 * dip; } else if ('drop' in R.p) R.p.drop += 4 * dip; return R;
  };
  const hook = () => { const h0 = View.posHook; if (h0 && h0.give) return; const h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || GiveWay.at(v); }; if (h0) for (const k in h0) h[k] = h0[k]; h.give = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); for (const v of this.vis || []) if (v) v.give = null; hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}
