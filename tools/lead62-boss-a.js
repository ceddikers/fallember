'use strict';
// (plan 62, step 8) the meter's leading point and hips for the area bosses: the Shell Beast, the Frozen Bearer, the Nest Mother, the Black Sun and the Master (see tools/lead62.js)
// The sculpted ones (Shell Beast, Bearer, Nest Mother) put a point {x, y toward us, u up} on the screen at (x, y * tilt - u),
// turned with the body's yaw first (js/monsters-gc.js scAt): lead62Sc does the same, so the point sits on what is drawn.
const lead62Sc = (x, y, u, tilt) => ({ x, y: y * tilt - u });
// a point of a flat skeleton T(q) out toward us by d, the body turned by yaw degrees (scAt), on the screen
const lead62Flat = (P, d, yaw, tilt) => { const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R); return lead62Sc(P.x * c + d * s, -P.x * s + d * c, -P.y + d * tilt, tilt); };
if (typeof LEAD62_ARTS !== 'undefined') Object.assign(LEAD62_ARTS, {
  // the Shell Beast: the point of its hooked beak (it bites, rams and slams head first); its hips are the haunches it rears on
  // (its edge() is two fixed points, so the meter read no travel at all)
  shellbeast: {
    what: 'beak',
    lead: (A, p) => {
      const R = sbRig(p), { body, rot, scr, Y } = R, W = (f, s, u) => scr(rot(body(f, s, u), Y));
      const hp = -(p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy);
      const nk = (p.neck || 0) * 14 - smooth(clamp(p.tuck || 0, 0, 1)) * 7, HS = 1.15;
      const hrot = (f, s, u) => { const f1 = f * hc + u * hn, u1 = -f * hn + u * hc; return [f1 * yc - s * ys, f1 * ys + s * yc, u1]; };
      const q = hrot(48 * HS + nk, 0, -7 * HS), w = W(33 + q[0], q[1], 27 + q[2] + Math.min(0, p.neck || 0) * 3);
      return lead62Sc(w.x, w.y, w.u, SB.tilt);
    },
    hips: p => { const b = sbRig(p).body(-36, 0, 22); return { x: -b[0], y: -b[2] }; },          // (not turned with yaw: turning round to walk home is not a sink)
  },
  // the Frozen Bearer (giant, then the man under the ice): his sword's point; his hips
  bearerFB: {
    what: 'sword point',
    lead: (A, p) => { const J = fbJoints(p), q = J.sword.tip; return lead62Flat(lead62FbT(p)(q), q.d || 0, p.yaw || 0, FB.tilt); },
    hips: p => lead62FbT(p)(fbJoints(p).hip),
  },
  // the Nest Mother: her own edge (the near front foot's talons: "whatever she strikes with"); her hips
  nestMother: {
    what: 'talons',
    lead: (A, p) => { const J = nmJ3(p), q = J.legN.ft; return lead62Flat(J.T(q), q.d || 0, p.yaw || 0, NM.tilt); },
    hips: p => { const J = nmJ3(p); return J.T(J.hip); },
  },
  // the Black Sun: his mouth (his own edge's far end); his body is his chest (a serpent has no hips: the chest is what rears and sinks)
  blackSun: {
    what: 'mouth',
    lead: (A, p) => blkAt(p, J => J.mouth),
    hips: p => blkAt(p, J => J.heart),
  },
  // the Master: the point of his sword (wooden or steel); his hips are drop below where he stands, less jy
  master: {
    what: 'sword point',
    lead: (A, p) => {
      if ((p.big || 0) >= 0.5) return null;
      const C = KEEP.SC, TILT = KEEP.TILT, drop = Math.round(p.drop || 0), lift = -Math.round(p.dip || 0) - drop + Math.round(p.jy || 0), sx = Math.round(p.slx || 0);
      const h = { x: sx + C * p.rHf - C * p.rHs, y: (C * p.rHf + C * p.rHs) * TILT - p.rHu - lift }, L = (p.pl || 21) + (Math.round(p.sw || 0) === 2 ? 4 : 0);
      return { x: h.x + Math.cos(p.pa) * L, y: h.y - Math.sin(p.pa) * L };
    },
    hips: p => ({ x: p.slx || 0, y: (p.drop || 0) - (p.jy || 0) }),
  },
});
// (fbDraw's own turn onto the screen: its size and its daze tilt)
function lead62FbT(p) { const S = FB.S * (p.gs || 1), tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl); return q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S }); }
if (typeof LEAD62_ARTS !== 'undefined') LEAD62_ARTS.bearer = LEAD62_ARTS.bearerGC = LEAD62_ARTS.bearerFB;
