'use strict';
// (2026-12-24, plan 79) Nobody in the party snaps from one place to another. The user, on being thrown about: "like they arent smoothly moving ... instead like
// teleporting". Where a fighter stands during an enemy's move is decided by whichever has hold of them just then: their own reaction to a blow, the hop out of the way,
// a rope, a hook, a chair. When it passes from one to the next the places seldom match, and they jumped the difference in one picture (229 of the enemies' moves).
// Now they go there: what is left of the difference dies away over a blink, with a hop if it is far. View.draw asks as it puts each of them down.
//   - Their own moves, counters, and anything over 200 px (taken off the stage, or to another place altogether) are left alone.
// ?snap=old in the address shows it as it was. tools/movecheck.js lists every jump that is left (moves.json, m.snap).
const NoSnap = {
  off: typeof location !== 'undefined' && /[?&]snap=old\b/.test(location.search), least: 15, most: 200,
  mine(V, v, t) {          // is it somebody else's doing?
    const F = V.F, a = F && (F.act || V.shownLast(t)); if (!a || F.over || !a.actor || a.actor.side !== 'enemy' || a.partner === v.u || a.move.scene || v.run || v.u.off || V.slowmo && t < V.slowmo.t0 + 1.6 && t >= V.slowmo.t0) return false;
    return !(v.react && t >= v.react.t0 && ['riposte', 'counter', 'pc'].includes(v.react.kind));
  },
  step(V, v, t, p) {
    if (this.off || v.u.side !== 'hero') return; const L = v.lift || 0, S = v.ns; if (!S || S.F !== V.F || t < S.t || t - S.t > 0.12) { v.ns = { F: V.F, t, x: v.x, y: v.y, l: L, vx: 0, vy: 0, sx: v.x, sy: v.y, sl: L, o: null }; return; }
    if (t > S.t) {
      const dx = v.x - S.x, dy = v.y + L - S.y - S.l, d = Math.hypot(dx, dy), j = Math.hypot(dx - S.vx, dy - S.vy);
      if (d >= this.least && j >= this.least && d <= this.most && this.mine(V, v, t)) { const o = { x: S.sx - v.x, y: S.sy - v.y, l: S.sl - L, t0: S.t }, far = Math.hypot(o.x, o.y + o.l); o.D = clamp(far / 330, 0.09, far > 110 ? 0.42 : 0.26); o.hop = far > 26 && Math.abs(o.l) < 12 && L > -12 ? Math.min(far > 110 ? 26 : 12, far * 0.17) : 0; S.o = o; if (o.hop) Fx.dust({ x: S.sx, y: S.sy, dir: Math.sign(-o.x) || 1, n: 3, t0: t }); }
      S.vx = dx; S.vy = dy; S.t = t; S.x = v.x; S.y = v.y; S.l = L;
    }
    const o = S.o; if (o) {
      const k = clamp((t - o.t0) / o.D, 0, 1), e = 1 - (o.hop ? lerp(k, smooth(k), 0.6) : easeOut(k)), air = Math.sin(Math.PI * k); v.x += Math.round(o.x * e); v.y += Math.round(o.y * e); v.lift = L + Math.round(o.l * e) - Math.round(o.hop * air);
      if (o.hop && p && v.art.poses.hop) { const H = v.art.poses.hop, m = 0.75 * smooth(clamp(air * 1.4, 0, 1)); for (const c in H) if (typeof H[c] === 'number' && typeof p[c] === 'number' && c !== 'adv' && c !== 'fl') p[c] = lerp(p[c], H[c], m); }
      if (k >= 1) S.o = null;
    }
    S.sx = v.x; S.sy = v.y; S.sl = v.lift || 0;
  },
};
