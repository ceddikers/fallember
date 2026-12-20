'use strict';
// Drawing helpers the fighters share: a colour ramp, a ribbon of cloth, the colours of Ash's swing, and blending two poses.
// Ash himself is drawn in js/hero-gc.js (ART.heroGC), and nowhere else. (His first drawing, the flat one with its own poses,
// was here until 2026-12-19. The user asked for it to be deleted.)

const heroRamp = (d, m, l, h, sep = d) => ({ d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(sep), rgb: hexRGB(m) });

// A ribbon of cloth along the points pts (a chain from the cloth simulation): half-width w0 at the root
// growing to w1, folds along its length, lit on the side toward him, and a torn, forked end.
function prRibbon(pts, w0, w1, R, o = {}) {
  const n = pts.length, ph = o.phase || 0, segs = [];
  let tot = 0;
  for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6; segs.push({ a, b, L, t0: tot }); tot += L; }
  const m = w1 + 2;
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  const [x0, y0, x1, y1] = prBox(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy;
      let best = null;
      for (const s of segs) {
        const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = clamp(((px - s.a.x) * dx + (py - s.a.y) * dy) / (s.L * s.L), 0, 1);
        const ex = px - (s.a.x + dx * t), ey = py - (s.a.y + dy * t), d = Math.hypot(ex, ey);
        if (!best || d < best.d) best = { d, k: (s.t0 + t * s.L) / tot, v: (ex * -dy + ey * dx) / s.L };
      }
      const hw = w0 + (w1 - w0) * Math.pow(best.k, 0.7);
      if (best.d > hw) continue;
      const v = -best.v / hw;                  // + toward the side facing him, as the old drawn cape was lit
      if (best.k > 0.72 + 0.28 * (0.5 + 0.5 * Math.cos(v * Math.PI * 2.3 + 0.7 + ph))) continue;      // the torn end
      const s = v + 0.18 * Math.sin(best.k * 7 + ph);
      const b = s > 0.62 ? 2 : s > 0.18 ? 1 : s > -0.08 ? 0 : s > -0.46 ? 1 : s > -0.66 ? 2 : s > -0.88 ? 1 : 0;
      prPut(y * PR.SW + x, R, v > 0.72 && best.k > 0.1 && best.k < 0.6 ? 3 : b);
    }
  }
}

// the path his blade swept: white-hot at the front, ember, then crimson
const HERO_SMEAR = ['#fff4e2', '#ffac6a', '#dc4a36', '#6e1424'];

// two poses mixed channel by channel (as poses blend in a move)
// (v0.57.4) turn: a whole-body turn in degrees (the rival's flips), blended the short way round, so a flip can end at 360
// and the next pose at 0 without it spinning back. Every other channel straight.
const turnD = d => ((d % 360) + 540) % 360 - 180;
// (a pole's angle, pa, goes the short way round too, as in poseAt: a lance planted at -86 and at 274 is the same lance)
function poseMix(a, b, s) { const o = {}; for (const c in b) o[c] = a[c] === undefined ? b[c] : c === 'turn' || c === 'pa' ? a[c] + turnD(b[c] - a[c]) * s : a[c] + (b[c] - a[c]) * s; return o; }
