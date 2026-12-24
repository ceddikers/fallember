'use strict';
// (2026-12-24, plan 79) A body that holds a pose is still alive. In 171 of the enemies' moves whoever was attacking stood like a cut-out for half a second to four seconds
// while everything round them moved (the Saint with the moon in her hand, the Stranger while his lantern swings). Now a held pose breathes: above the waist the body sinks a
// pixel (two for the big ones), and comes back up; quicker when their blow is near. It starts only once a pose has been held for a blink, so nothing that moves is touched.
// View.draw asks for it as it draws each fighter; sprDraw (js/pix.js) draws the two halves. ?breath=old in the address shows it as it was.
const Breath = {
  off: typeof location !== 'undefined' && /[?&]breath=old\b/.test(location.search),
  none: { puppet: 1, emptyboat: 1, handR: 1, handL: 1, blackSun: 1, swarm: 1, figurehead: 1 },          // things, and what is not one body
  of(V, v, t) {
    if (this.off || !v.p || !v.st || this.none[v.u.kind] || Settings.motion === 'reduced') return 0; const p = v.p, B = v.brh || (v.brh = { t, q: null, held: 0, ph: 0, H: 0 }), dt = t - B.t; B.t = t;
    if (dt < 0 || dt > 0.2) { B.held = 0; B.ph = 0; } let mv = 0; if (B.q) { mv = Math.abs(v.x - B.x) + Math.abs(v.y + (v.lift || 0) - B.y); for (const k in p) if (k !== 'beat' && k !== 'sway' && typeof p[k] === 'number') mv += Math.abs(p[k] - (B.q[k] || 0)) * 0.5; } if (dt > 0) { B.q = Object.assign({}, p); B.x = v.x; B.y = v.y + (v.lift || 0); }
    if (!B.H || !V.actOf(v, t) && !v.react) B.H = clamp(-(v.st.oy || -50), 24, 150);          // (how tall it stands, from its own stance: a sword held up isn't height)
    if (v.u.down || v.fallT != null || mv > 0.4) { B.held = 0; B.ph = 0; return 0; } if (dt > 0) B.held += dt; if (B.held < 0.18) return 0;
    const a = V.actOf(v, t), nx = a && a.blows ? a.blows.reduce((m, b) => isFinite(b.L) && b.L > t ? Math.min(m, b.L - t) : m, 9) : 9; if (dt > 0) B.ph += dt / (nx < 0.9 ? 0.95 : a ? 1.35 : 1.9);
    const s = 0.5 - 0.5 * Math.cos(B.ph * 2 * Math.PI), big = B.H > 96 ? 2 : 1; B.cut = Math.round(B.H * 0.42); return big === 2 ? (s > 0.7 ? 2 : s > 0.25 ? 1 : 0) : s > 0.5 ? 1 : 0;
  },
};
