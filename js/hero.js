'use strict';
// Drawing helpers the fighters share: a colour ramp, a ribbon of cloth, the colours of Ash's swing, and blending two poses.
// Ash himself is drawn in js/hero-gc.js (ART.heroGC), and nowhere else. (His first drawing, the flat one with its own poses,
// was here until 2026-12-19. The user asked for it to be deleted.)

const heroRamp = (d, m, l, h, sep = d) => ({ d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(sep), rgb: hexRGB(m) });

// A ribbon of cloth along the points pts (a chain from the cloth simulation): half-width w0 at the root
// growing to w1, folds along its length, lit on the side toward him, and a torn, forked end.
function prRibbon(pts, w0, w1, R, o = {}) {
  // (2026-12-30) the same dots as before, found faster: it is painted for every cape, coat and head of hair, thirty times a second.
  // (A dot just as far from two pieces: measured the old way, or it can go to the other one.)
  const n = pts.length, ph = o.phase || 0, N = n - 1, W = Math.max(w0, w1), W2 = W * W * 1.000001;
  if (RIB.length < N * 9) RIB = new Float64Array(N * 9 + 90); if (RIBN.length < N) RIBN = new Int32Array(N);
  const Q = RIB; let tot = 0, mx0 = Infinity, my0 = Infinity, mx1 = -Infinity, my1 = -Infinity;
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6, q = i * 9; Q[q] = a.x; Q[q + 1] = a.y; Q[q + 2] = b.x - a.x; Q[q + 3] = b.y - a.y; Q[q + 4] = L * L; Q[q + 5] = L; Q[q + 6] = tot; Q[q + 7] = Math.min(a.y, b.y) - W; Q[q + 8] = Math.max(a.y, b.y) + W; tot += L; }
  const m = w1 + 2;
  for (const q of pts) { if (q.x < mx0) mx0 = q.x; if (q.x > mx1) mx1 = q.x; if (q.y < my0) my0 = q.y; if (q.y > my1) my1 = q.y; }
  const [x0, y0, x1, y1] = prBox(mx0 - m, my0 - m, mx1 + m, my1 + m), near = RIBN;
  for (let y = y0; y <= y1; y++) {
    const py = y + 0.5 + PR.oy; let c = 0;
    for (let i = 0; i < N; i++) if (py >= Q[i * 9 + 7] && py <= Q[i * 9 + 8]) near[c++] = i * 9;          // (the pieces that reach this row)
    if (!c) continue;
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 + PR.ox;
      let d2 = Infinity, bq = 0, bt = 0, bx = 0, by = 0;
      for (let i = 0; i < c; i++) {
        const q = near[i], dx = Q[q + 2], dy = Q[q + 3]; let t = ((px - Q[q]) * dx + (py - Q[q + 1]) * dy) / Q[q + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - (Q[q] + dx * t), ey = py - (Q[q + 1] + dy * t), e = ex * ex + ey * ey;
        if (e < d2 * 0.999999999 || e <= d2 * 1.000000001 && Math.hypot(ex, ey) < Math.hypot(bx, by) || d2 === Infinity) { d2 = e; bq = q; bt = t; bx = ex; by = ey; }
      }
      if (d2 > W2) continue;
      const k = (Q[bq + 6] + bt * Q[bq + 5]) / tot, hw = w0 + (w1 - w0) * Math.pow(k, 0.7);
      if (Math.hypot(bx, by) > hw) continue;
      const v = -((bx * -Q[bq + 3] + by * Q[bq + 2]) / Q[bq + 5]) / hw;                  // + toward the side facing him, as the old drawn cape was lit
      if (k > 0.72 + 0.28 * (0.5 + 0.5 * Math.cos(v * Math.PI * 2.3 + 0.7 + ph))) continue;      // the torn end
      const s = v + 0.18 * Math.sin(k * 7 + ph);
      const b = s > 0.62 ? 2 : s > 0.18 ? 1 : s > -0.08 ? 0 : s > -0.46 ? 1 : s > -0.66 ? 2 : s > -0.88 ? 1 : 0;
      prPut(y * PR.SW + x, R, v > 0.72 && k > 0.1 && k < 0.6 ? 3 : b);
    }
  }
}
let RIB = new Float64Array(270), RIBN = new Int32Array(64);

// the path his blade swept: white-hot at the front, ember, then crimson
const HERO_SMEAR = ['#fff4e2', '#ffac6a', '#dc4a36', '#6e1424'];

// two poses mixed channel by channel (as poses blend in a move)
// (v0.57.4) turn: a whole-body turn in degrees (the rival's flips), blended the short way round, so a flip can end at 360
// and the next pose at 0 without it spinning back. Every other channel straight.
const turnD = d => ((d % 360) + 540) % 360 - 180;
// (a pole's angle, pa, goes the short way round too, as in poseAt: a lance planted at -86 and at 274 is the same lance)
function poseMix(a, b, s) { const o = {}; for (const c in b) o[c] = a[c] === undefined ? b[c] : c === 'turn' || c === 'pa' ? a[c] + turnD(b[c] - a[c]) * s : a[c] + (b[c] - a[c]) * s; return o; }
