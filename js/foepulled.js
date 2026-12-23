'use strict';
// Pulled in (polish, 2026-12-23). Two moves say they pull you, the Chain Warden's Yank and the Roped Man's Take In Slack, and nobody moved an
// inch. Now whoever lets a tug through is dragged towards the one on the other end, a little further each time, and hurries back to their
// place when it lets go. A good block gives half the ground; a clean one gives none.
const FOE_PULLED = { cwdYank: [12, 46], rmpSlack: [14, 18, 34] };
function foePulled(v, t) {
  const F = View.F, a = F && (F.act || F.lastAct), D = a && FOE_PULLED[a.id], u = v.u; if (!D || u.side !== 'hero' || u.down || a.actor.side !== 'enemy') return null;
  const dir = a.actor.x > u.x ? 1 : -1; let x = 0, up = 0, last = 0;
  for (const b of a.blows) {
    if ((b.tgt || a.target) !== u || !b.grade || b.grade === 'clean') continue; const T = Math.max(b.L, b.at || 0), s = t - T; if (s < 0) continue; const d = (D[b.i] || 0) * (b.grade === 'good' ? 0.5 : 1);
    x += d * easeOut(clamp(s / 0.16, 0, 1)); up = Math.max(up, Math.sin(clamp(s / 0.2, 0, 1) * Math.PI) * d * 0.22); last = Math.max(last, T);
  }
  if (!last) return null; const E = a.blows[a.blows.length - 1].L + 0.55, k = 1 - smooth(clamp((t - Math.max(E, last + 0.35)) / 0.36, 0, 1)); if (k <= 0) return null;
  return { x: Math.round(u.x + dir * Math.min(x, Math.max(0, Math.abs(a.actor.x - u.x) - 70)) * k), y: u.y, up: Math.round(up), flip: null, roll: 0 };
}
{
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), v = a && FOE_PULLED[a.id] && a.target && this.of(a.target), o = v && this.F && foePulled(v, this.F.t); return o && c ? Object.assign({}, c, { x: c.x + o.x - a.target.x }) : c; };          // (the hit where they have been dragged to)
  const hook = () => { const h0 = View.posHook; if (h0 && h0.pulled) return; const h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || foePulled(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.pulled = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}
