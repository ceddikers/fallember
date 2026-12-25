'use strict';
// THE STRANGER, FIGHT 2: HOW IT ENDS, as it is seen and heard (2026-12-22). The rules are js/foes/stranger3-stand-moves.js.
// Here: his entrance (his swords come down out of the dark one by one as he walks in); what he says at the half; Sing It
// Back; the thin sword; his last stand (his staff planted, the fire of all seven in his own blade, seven cuts through the
// party on his feet, in the air and from both sides); and how he stops. Worked from the fight clock and hashed noise.

const CW_END_X = 398;          // (where he ends up, on one knee, after his last stand)
const CW_GOLD = ['#ffffff', '#fff4c4', '#ffd45a', '#d8901c', '#7a4408'];

// ---------------------------------------------------------------- his poses without the staff (ns: it is planted in the floor), both hands on his sword
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = ks(hx, hy, sa, o); };
  KS_BASE.ns = 0; for (const k in P) if (P[k] && typeof P[k] === 'object' && P[k].rHx != null && P[k].ns == null) P[k].ns = 0;
  // beaten down to a knee, and up again on his staff; the staff lifted, and driven into the floor
  add('cwKnee', 12, -34, -84, { lean: 9, tip: 20, drop: 12, ff: 9, fb: -9, lHx: 7, lHy: -20, lg: 0.35, pw: 128 });
  add('cwPlantUp', 14, -50, -88, { lean: -3, tip: -4, drop: 0, lHx: 3, lHy: -34, lg: 0.8, pw: 116 });
  add('cwPlant', 19, -36, -90, { lean: 8, tip: 8, drop: 4, ff: 8, lHx: 2, lHy: -32, lg: 1, pw: 108 });
  const two = (n, x, y, pw, o = {}) => add(n, x - 6, y - 1, -88, Object.assign({ ns: 1, lg: 0, vgHide: 1, lHx: x, lHy: y, pw }, o));
  two('cwLHold', 19, -41, 226, { lean: 3, tip: 2, drop: 3, ff: 7, fb: -6 });
  add('cwLCall', 12, -40, -88, { ns: 1, lg: 0, vgHide: 1, lHx: 4, lHy: -76, pw: 268, lean: -5, tip: -12, ff: 5, fb: -7 });
  two('cwLLow', -7, -31, 22, { rHx: -1, rHy: -34, lean: 15, tip: 6, drop: 8, ff: 13, fb: -9 });          // (low, the blade trailing behind him)
  two('cwLRiseC', 26, -30, 172, { lean: 16, tip: 4, drop: 6, ff: 13, fb: -7 });
  two('cwLRise', 20, -62, 244, { rHx: 14, rHy: -56, lean: 7, tip: -8, drop: 1, ff: 9, fb: -6 });
  two('cwLSide', -11, -46, 342, { rHx: -3, rHy: -46, lean: -10, tip: -4, drop: 4, ff: 5, fb: -10 });          // (wound right round to the side)
  two('cwLSideC', 27, -31, 182, { lean: 17, tip: 8, drop: 6, ff: 14, fb: -6 });
  two('cwLSideF', 14, -25, 98, { lean: 13, tip: 10, drop: 7, ff: 14, fb: -5 });
  two('cwLOver', -6, -73, 318, { rHx: 6, rHy: -54, lean: -11, tip: -10, drop: 1, ff: 4, fb: -9 });
  two('cwLOverC', 27, -29, 174, { lean: 18, tip: 9, drop: 7, ff: 14, fb: -5 });
  two('cwLOverF', 19, -13, 126, { lean: 17, tip: 13, drop: 9, ff: 15, fb: -5 });
  two('cwLDrag', -10, -26, 32, { rHx: -3, rHy: -30, lean: 11, tip: 10, drop: 6, ff: 9, fb: -9 });          // (the point of it on the floor behind him)
  two('cwLAir', 6, -52, 296, { lean: 8, tip: 12, drop: -2, ff: 5, fb: -2 });
  two('cwLHang', 1, -76, 300, { rHx: 8, rHy: -56, lean: -14, tip: -16, drop: -3, ff: 6, fb: -11 });          // (at the top of his leap, the blade right back over his head)
  two('cwLSmash', 25, -24, 160, { lean: 21, tip: 12, drop: 9, ff: 16, fb: -7 });
  two('cwLLock', 21, -42, 208, { lean: 13, tip: 6, drop: 5, ff: 12, fb: -9 });          // (blade on blade, leaning in)
  two('cwLFlung', 15, -64, 250, { rHx: -4, rHy: -52, lean: -15, tip: -16, drop: 2, ff: 3, fb: -11 });
  two('cwLStag', 9, -30, 120, { rHx: 9, rHy: -40, lean: -6, tip: 6, drop: 5, ff: 6, fb: -8 });
  two('cwLKnee', 15, -22, 100, { rHx: 11, rHy: -28, lean: 9, tip: 18, drop: 12, ff: 10, fb: -9 });
  two('cwLUp', 14, -30, 100, { rHx: 9, rHy: -34, lean: 4, tip: 2, drop: 12, ff: 10, fb: -9 });          // (still on his knee, his head up)
  // the thin sword: down on a knee beside it; it lies across his hand; put back
  add('cwTKneel', 9, -34, -88, { lean: 8, tip: 20, drop: 12, ff: 9, fb: -8, lHx: 20, lHy: -14, lg: 0.6, pw: 90 });
  add('cwTLook', 9, -34, -88, { lean: 2, tip: 12, drop: 12, ff: 9, fb: -8, lHx: 17, lHy: -42, lg: 0.75, pw: 200 });
  add('cwTTurn', 9, -34, -88, { lean: 3, tip: 18, drop: 12, ff: 9, fb: -8, lHx: 15, lHy: -40, lg: 0.85, pw: 216 });
}
// poses on a clock of their own: [[t, pose, how long into it, ease]...]
function cwPoseSeq(p, K, T) {
  let cur = KS_POSES[K[0][1]], out = cur, u = 0;
  for (let i = 0; i < K.length; i++) {
    const [t, n, d, e] = K[i], N = KS_POSES[n]; if (T >= t) { cur = out = N; u = 0; continue; }
    const s = Math.max(t - (d || 0.2), i ? K[i - 1][0] : -1e9);
    if (T > s) { u = (T - s) / Math.max(1e-6, t - s); u = e === 'in' ? u * u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u); out = N; }
    break;
  }
  for (const c in out) if (typeof out[c] === 'number' && c !== 'fl' && c !== 'adv') p[c] = u ? lerp(cur[c] || 0, out[c], u) : out[c];
  p.adv = 0; p.hs = p.lean;
}

// ---------------------------------------------------------------- his last stand: where he is at t
// One entry for each cut. side: which side of them he cuts from (1 their right, the way he came; -1 behind them). run: how
// far off he starts the stroke. thru: he goes on past them. leap: how high he goes on the way there, turning over.
const CW_STEPS = [
  { side: 1, run: 34, ld: 'cwLLow', ct: 'cwLRiseC', fo: 'cwLRise', ang: 62 },
  { side: 1, run: 34, thru: true, ld: 'cwLSide', ct: 'cwLSideC', fo: 'cwLSideF', ang: 178 },
  { side: 1, run: 14, leap: 58, ld: 'cwLOver', ct: 'cwLOverC', fo: 'cwLOverF', ang: 118 },
  { side: 1, run: 92, thru: true, drag: true, ld: 'cwLDrag', ct: 'cwLSideC', fo: 'cwLRise', ang: 200 },
  { side: -1, run: 16, spin: true, ld: 'cwLSide', ct: 'cwLSideC', fo: 'cwLSideF', ang: 2 },
  { side: 1, run: 14, leap: 66, ld: 'cwLOver', ct: 'cwLOverC', fo: 'cwLOverF', ang: 112 },
];
const CW_LAST_REACH = 42;          // (his feet to theirs as the blade is in them)
function cwLastPath(a) {
  if (a.cwLastP) return a.cwLastP;
  const T = a.cwLast, S = [], u = a.actor, bs = a.blows.filter(b => b.def.cwLastN != null); let at = { x: u.x, y: u.y }, free = T.lit + 0.25, face = 1;
  bs.slice(0, 6).forEach((b, i) => {
    const d = CW_STEPS[i], h = b.tgt, s = d.side, A = { x: h.x + s * CW_LAST_REACH, y: h.y + 1 }, R = { x: A.x + s * d.run, y: A.y }, snap = d.drag ? 0.2 : 0.16;
    // Hold the loaded pose in reach of the target. Leave room to travel
    // after the long pass-through, even on the shortest turnaround.
    const ready = Math.max(free + 0.12, b.L - (d.drag ? 0.5 : 0.36));
    S.push({ i, d, b, from: at, t0: free, ready, R, A, snap, L: b.L, face0: face, face: s, E: d.thru ? { x: h.x - s * 46, y: A.y } : { x: A.x - s * 5, y: A.y } });
    at = S[i].E; free = b.L + (d.thru ? 0.2 : 0.1); face = s;
  });
  return (a.cwLastP = { S, at, free, face, fin: bs[6] });
}
function cwLastAt(a, t) {
  const P = cwLastPath(a), T = a.cwLast, u = a.actor;
  let c = { x: u.x, y: u.y, up: 0, face: 1, roll: 0, go: 0, d: 0 };
  if (!P.S.length || t < P.S[0].t0) return c;
  for (const s of P.S) {
    if (t < s.t0) break;
    if (t < s.ready) {          // (over to them: on his feet, or over their heads turning over once)
      const k = clamp((t - s.t0) / Math.max(0.05, s.ready - s.t0), 0, 1), e = s.d.leap ? k : cwEio(k), dx = s.R.x - s.from.x, up = s.d.leap ? Math.sin(k * Math.PI) * s.d.leap : Math.abs(dx) > 60 && !s.d.drag ? Math.sin(k * Math.PI) * 9 : 0;
      const spin = s.d.spin ? (Math.floor(k * 4) % 2 ? -1 : 1) : 1, dir = Math.sign(dx) || 1;
      return { x: lerp(s.from.x, s.R.x, e), y: lerp(s.from.y, s.R.y, e), up, roll: s.d.leap ? dir * 360 * smooth(clamp((k - 0.08) / 0.8, 0, 1)) : 0, face: (k < 0.55 && !s.d.leap ? (Math.abs(dx) > 40 && !s.d.drag ? -dir : s.face0) : s.face) * spin, go: s.d.leap || s.d.drag ? 0 : 1, d: Math.abs(dx) * e };
    }
    if (t < s.L - s.snap) { const k = (t - s.ready) / Math.max(0.02, s.L - s.snap - s.ready); c = { x: s.R.x + s.face * 5 * (1 - (1 - k) ** 2) + (k > 0.4 ? Math.sin(t * 105) * 0.9 : 0), y: s.R.y, up: 0, roll: 0, face: s.face, go: 0, d: 0 }; return c; }          // (pulled back, shaking)
    if (t < s.L) { const k = 1 - (s.L - t) / s.snap; return { x: lerp(s.R.x + s.face * 5, s.A.x, k * k), y: s.A.y, up: 0, roll: 0, face: s.face, go: 0, d: 0 }; }
    const k = s.d.thru ? clamp((t - s.L - 0.03) / 0.15, 0, 1) : clamp((t - s.L) / 0.08, 0, 1); c = { x: lerp(s.A.x, s.E.x, s.d.thru ? k : 1 - (1 - k) ** 2), y: s.A.y, up: 0, roll: 0, face: s.face, go: 0, d: 0 };
  }
  if (!P.fin || t < P.free + 0.02) return c;
  // the last: he goes back to the middle of the floor, sinks, and leaps higher than any man in a robe should
  const h = P.fin.tgt, L = T.L, back = { x: Math.min(u.x - 34, h.x + 152), y: h.y + 1 }, A = { x: h.x + CW_LAST_REACH, y: h.y + 1 }, J = L - 1.45, top = { x: h.x + 78, up: 128 };
  if (t < J) { const k = clamp((t - P.free) / Math.max(0.1, T.up + 0.45 - P.free), 0, 1), e = cwEio(k); return { x: lerp(P.at.x, back.x, e), y: lerp(P.at.y, back.y, e), up: Math.sin(k * Math.PI) * 16, face: 1, roll: 0, go: 0, d: 0 }; }
  if (t < L - 0.17) { const k = (t - J) / 1.28, r = 1 - (1 - clamp(k / 0.52, 0, 1)) ** 2.4; return { x: lerp(back.x, top.x, smooth(clamp(k / 0.8, 0, 1))), y: A.y, up: top.up * r - 5 * clamp((k - 0.52) / 0.48, 0, 1), face: 1, roll: 360 * -smooth(clamp((k - 0.06) / 0.5, 0, 1)), go: 0, d: 0 }; }          // (up, turning over once, and he hangs)
  if (t < L) { const k = 1 - (L - t) / 0.17; return { x: lerp(top.x, A.x, k * k), y: A.y, up: (top.up - 5) * (1 - k * k * k), face: 1, roll: 0, go: 0, d: 0 }; }
  const how = T.how || 'spent', d = t - L, E = { x: CW_END_X, y: u.y };
  if (how === 'clash') {          // (they hold him; then he is thrown right back across the floor, two hops and a slide)
    if (d < 0.62) return { x: A.x + Math.sin(t * 90) * 0.8 * (d > 0.1 ? 1 : 0) - 2 * smooth(clamp(d / 0.6, 0, 1)), y: A.y, up: 0, face: 1, roll: 0, go: 0, d: 0 };
    const k = clamp((d - 0.62) / 0.85, 0, 1), e = 1 - (1 - k) ** 2; return { x: lerp(A.x, E.x, e), y: lerp(A.y, E.y, e), up: k < 0.5 ? Math.sin(k / 0.5 * Math.PI) * 24 : k < 0.78 ? Math.sin((k - 0.5) / 0.28 * Math.PI) * 7 : 0, face: 1, roll: 0, go: 0, d: 0 };
  }
  const k = clamp((d - 1.0) / 1.5, 0, 1); return { x: lerp(A.x, E.x, smooth(k)), y: lerp(A.y, E.y, smooth(k)), up: 0, face: 1, roll: 0, go: k > 0 && k < 1 ? 0.8 : 0, d: (E.x - A.x) * smooth(k) };
}
function cwLastKeys(a) {
  const T = a.cwLast; if (a.cwLastK && a.cwLastKh === T.how) return a.cwLastK;
  const P = cwLastPath(a), K = [[a.t0, 'cwBack'], [a.t0 + 0.35, 'cwKnee', 0.3, 'in'], [T.rise - 0.4, 'cwKnee'], [T.rise + 0.35, 'cwBack', 0.7], [T.plant - 0.12, 'cwPlantUp', 0.35, 'out'], [T.plant, 'cwPlant', 0.1, 'in'], [T.plant + 0.28, 'cwPlant'], [T.both, 'cwLHold', 0.35], [T.call - 0.05, 'cwLHold'], [T.call + 0.4, 'cwLCall', 0.4, 'out'], [T.lit, 'cwLCall'], [T.lit + 0.24, 'cwLHold', 0.24, 'in']];
  for (const s of P.S) {
    if (s.d.leap) K.push([s.t0 + (s.ready - s.t0) * 0.3, 'cwLAir', 0.12], [s.ready - 0.05, s.d.ld, 0.16, 'out']); else K.push([s.ready, s.d.ld, Math.min(0.24, s.ready - s.t0), 'out']);
    K.push([s.L - s.snap, s.d.ld], [s.L, s.d.ct, s.snap, 'in'], [s.L + 0.1, s.d.fo, 0.1, 'out']);
  }
  const L = T.L; K.push([T.up + 0.45, 'cwLDrag', 0.3], [L - 1.5, 'cwLDrag'], [L - 1.38, 'cwLOver', 0.1, 'out'], [L - 1.0, 'cwLAir', 0.2], [L - 0.66, 'cwLHang', 0.24, 'out'], [L - 0.17, 'cwLHang'], [L, 'cwLSmash', 0.12, 'in']);
  if (T.how === 'clash') K.push([L + 0.1, 'cwLLock', 0.09, 'out'], [L + 0.62, 'cwLLock'], [L + 0.72, 'cwLFlung', 0.09, 'in'], [L + 1.15, 'cwLFlung'], [L + 1.45, 'cwLStag', 0.25], [L + 1.95, 'cwLKnee', 0.35, 'in'], [L + 9, 'cwLKnee']);
  else K.push([L + 0.8, 'cwLSmash'], [L + 1.2, 'cwLStag', 0.4], [L + 2.6, 'cwLHold', 0.4], [L + 2.8, 'cwLOver', 0.18, 'out'], [L + 2.95, 'cwLKnee', 0.12, 'in'], [L + 9, 'cwLKnee']);
  a.cwLastKh = T.how; return (a.cwLastK = K);
}
// where his own sword goes once it has left his hands: { x, y, ang }, its middle; it sticks in the floor at `stick`
function cwLostAt(u, t) {
  const Z = u.cwLost; if (!Z) return null;
  const G = Z.how === 'clash' ? { x: CW_END_X - 62, y: u.y + 1 } : { x: CW_END_X - 24, y: u.y + 1 }, go = Z.t + (Z.how === 'clash' ? 0.62 : 2.95), stick = go + (Z.how === 'clash' ? 1.05 : 0), E = { x: G.x, y: G.y - 13 };
  if (t < go) return null;
  if (t < stick) { const S = Z.from || { x: E.x - 60, y: E.y - 40, ang: 230 }, k = (t - go) / (stick - go); return { x: lerp(S.x, E.x, k), y: lerp(S.y, E.y, k) - Math.sin(k * Math.PI) * 86, ang: S.ang + (90 + 1080 - S.ang) * k, stick, G }; }
  const d = t - stick; return { x: E.x, y: E.y, ang: 90 + 9 * Math.exp(-d * 5) * Math.sin(d * 44), stick, G, in: true };
}

// ---------------------------------------------------------------- his sword in his hands, turned with him whichever way he faces
{
  const h0 = cwHeldAt;
  cwHeldAt = function (v, p, t) {
    const u = v.u, a = View.F && View.F.act, mine = a && a.actor === u ? a : null;
    if (u.cwLost && (t >= u.cwLost.t + (u.cwLost.how === 'clash' ? 0.62 : 2.95) || !mine)) return null;
    if (mine && a.cwThin && t >= a.cwThin.own && t < a.cwThin.mine) return null;
    if (!mine || !a.cwLast || !p) return h0(v, p, t);
    const G = ksRig(p), f = v.flip ? -1 : 1, len = CW_LEN.plain, ang0 = v.flip ? p.pw : 180 - p.pw; let x = v.x + f * G.handL.x, y = v.y + (v.lift || 0) + G.handL.y, ang = ang0;
    if (p.roll) { const cy = v.y + (v.lift || 0) - (p.piv || 0), q = ksRot({ x, y }, { x: v.x, y: cy }, p.roll); x = q.x; y = q.y; ang += p.roll; }
    const r = ang * D2R, c = { x: x + Math.cos(r) * (len / 2 - 5), y: y + Math.sin(r) * (len / 2 - 5) };
    const o = { x: c.x, y: c.y, ang, tip: { x: c.x + Math.cos(r) * len / 2, y: c.y + Math.sin(r) * len / 2 } }; if (u.cwLost) u.cwLost.from = { x: o.x, y: o.y, ang: ((ang % 360) + 360) % 360 }; return o;
  };
}
// the thin sword while he holds it, and his own while it stands in the floor beside him
function cwThinAt(V, a, t) {
  const T = a.cwThin, su = cwSwU(V.F, 'thin'), v = V.of(a.actor); if (!su || !v || !v.p || t < T.take || t >= T.put) return null;
  const S = cwStandAt(su), G = ksRig(v.p), f = v.flip ? -1 : 1, H = { x: v.x + f * G.handL.x, y: v.y + G.handL.y }, pw = v.flip ? v.p.pw : 180 - v.p.pw, r = pw * D2R, len = CW_LEN.thin, C = { x: H.x + Math.cos(r) * (len / 2 + 1), y: H.y + Math.sin(r) * (len / 2 + 1) };
  const k = smooth(clamp((t - T.take) / 0.55, 0, 1)) * (1 - smooth(clamp((t - T.back) / (T.put - T.back), 0, 1)));
  return { x: lerp(S.x, C.x, k), y: lerp(S.y, C.y, k), ang: cwAngTo(90, pw, k) };
}

// ---------------------------------------------------------------- effects
// the fire of the seven, drawn out of each sword and braided into his: a band of embers from each, crossing one another as they come together
FX_KINDS.cwBraidF = function (q, e, u, dt, t) {
  const B = e.to(t); if (!B) return;
  e.from.forEach((S, j) => {
    const s0 = j * 0.05, h = clamp((u - s0) / 0.62, 0, 1), tl = clamp((u - s0 - 0.3) / 0.62, 0, 1); if (h <= 0 || tl >= 1) return;
    const cx = lerp(S.x, B.x, 0.35) + (j - 3) * 9, cy = Math.min(S.y, B.y) - 34 - (j % 3) * 12, n = 64;
    for (let i = 0; i <= n; i++) {
      const k = lerp(tl, h, i / n), m = 1 - k, fr = 1 - clamp((k - 0.55) / 0.45, 0, 1), w = Math.sin(k * 15 + j * TAU / 7 + dt * 7) * (2 + 7 * Math.sin(k * Math.PI)) * (0.35 + 0.65 * fr);
      const x = m * m * S.x + 2 * m * k * cx + k * k * B.x + w * 0.8, y = m * m * S.y + 2 * m * k * cy + k * k * B.y + w, hd = i / n;
      cwPx(q, x, y, hd > 0.9 ? '#ffffff' : hd > 0.6 ? CW_EMB[1] : CW_EMB[2], 0.35 + 0.65 * hd); cwPx(q, x, y + 1, hd > 0.6 ? CW_EMB[2] : CW_EMB[3], 0.3 + 0.6 * hd);
      if (hash2(i, j, 7) > 0.78) cwPx(q, x + (hash2(i, j, 8) - 0.5) * 8, y + 3 + dt * 5 * hash2(i, j, 9), CW_EMB[3], 0.8 * hd);
    }
  });
};
// his blade burning: one body of flame along it, leaning back from the way it moves, and a wake of it behind the point
function cwBurnProp(V, v) {
  const F = V.F; v.cwBurnF = F; let last = null, W = [];
  (V.props || (V.props = [])).push({ F, t0: 0, t1: Infinity, y: () => v.y + 2.5, draw: (q, t) => {
    const u = v.u, T = u.cwBurn; if (!T || t < T) return;
    const P = cwHeldAt(v, v.p, t); if (!P) { W = []; last = null; return; }
    const r = P.ang * D2R, ux = Math.cos(r), uy = Math.sin(r), k0 = smooth(clamp((t - T) / 0.4, 0, 1)), L = CW_LEN.plain, tick = Math.floor(t * 14);
    const vx = last && t > last.t && t - last.t < 0.1 ? (P.tip.x - last.x) / (t - last.t) : 0, vy = last && t > last.t && t - last.t < 0.1 ? (P.tip.y - last.y) / (t - last.t) : 0, sp = Math.hypot(vx, vy);
    last = { t, x: P.tip.x, y: P.tip.y }; W = W.filter(w => t - w.t < 0.26 && w.t <= t);
    if (sp > 260) W.push({ t, x: P.tip.x, y: P.tip.y, mx: lerp(P.x, P.tip.x, 0.3), my: lerp(P.y, P.tip.y, 0.3) });
    for (let i = 1; i < W.length; i++) { const A = W[i - 1], B = W[i], n = Math.min(60, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y))); if (B.t - A.t > 0.1) continue; for (let j = 0; j < n; j++) { const k = j / n, age = (t - lerp(A.t, B.t, k)) / 0.26, x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), hh = 2 + 6 * (1 - age) * (0.4 + 0.6 * hash2(Math.floor(x / 3), tick, 5)); for (let m = 0; m < hh; m++) cwPx(q, x, y - m - age * 5, m / hh < 0.3 && age < 0.4 ? CW_EMB[1] : m / hh < 0.65 && age < 0.75 ? CW_EMB[2] : CW_EMB[3], (1 - age) * 0.8); } }
    // each step along the blade sends up a flame; neighbours share most of their height, so it is one body with a ragged top
    let dx = -vx * 0.012, dy = -1 - Math.max(0, vy) * 0.004; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
    for (let i = -L * 0.32; i <= L / 2 + 1; i += 0.8) {
      const s = i / (L / 2), N = 0.5 + 0.28 * Math.sin(i * 0.42 - t * 17) + 0.22 * Math.sin(i * 0.9 + t * 11), hh = k0 * (3 + 8 * N) * (s > 0.8 ? 1.25 : 1) * (1 + Math.min(0.7, sp / 900)), bx = P.x + ux * i, by = P.y + uy * i;
      for (let m = -1; m < hh; m++) { const c = m / hh, sw = Math.sin(i * 0.5 + m * 0.5 - t * 13) * c * 2; cwPx(q, bx + dx * m + sw, by + dy * m, c < 0.22 ? '#ffffff' : c < 0.45 ? CW_EMB[1] : c < 0.72 ? CW_EMB[2] : CW_EMB[3], c > 0.85 ? 0.6 : 0.95); }
    }
    for (let i = 0; i < 7; i++) { const life = (t * 1.5 + hash2(i, 1, 3)) % 1, s = (hash2(i, Math.floor(t * 1.5 + hash2(i, 1, 3)), 4) - 0.2) * L * 0.6; cwPx(q, P.x + ux * s + dx * 22 * life + Math.sin(life * 9 + i) * 2, P.y + uy * s + dy * 22 * life - 4, life < 0.4 ? CW_EMB[1] : CW_EMB[2], 1 - life); }
  } });
}
// a cut of his, left burning on the air where the blade went: white, then it catches and burns up from one end to the other
FX_KINDS.cwBrandF = function (q, e, u, dt) {
  const r = e.ang * D2R, ux = Math.cos(r), uy = Math.sin(r), n = e.len, run = clamp(u / 0.08, 0, 1), w0 = e.big ? 3.4 : 2.2;
  for (let i = 0; i < n * run; i++) {
    const s = i / n, b = Math.sin(s * Math.PI), x = e.x + ux * (i - n / 2), y = e.y + uy * (i - n / 2) - Math.sin(s * Math.PI) * 3, die = clamp((u - 0.25 - s * 0.35) / 0.3, 0, 1), w = w0 * b * (1 - die); if (die >= 1) continue;
    for (let m = -w; m <= w; m++) cwPx(q, x - uy * m, y + ux * m, u < 0.16 ? '#ffffff' : Math.abs(m) < w * 0.4 ? CW_EMB[1] : CW_EMB[2], 1 - die * 0.5);
    if (u > 0.1) { const hh = (e.big ? 13 : 8) * b * (1 - die) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(i * 0.55 - dt * 24) * Math.sin(i * 0.21 + dt * 9))); for (let m = 0; m < hh; m++) cwPx(q, x + Math.sin(m * 0.6 + dt * 12 + i * 0.3), y - w - m, m / hh < 0.35 ? CW_EMB[1] : m / hh < 0.7 ? CW_EMB[2] : CW_EMB[3], 0.85); }
  }
};
// blade on blade: sparks poured out of the one point both ways, for as long as they hold
FX_KINDS.cwGrindF = function (q, e, u, dt) {
  for (let i = 0; i < 70; i++) {
    const b = hash2(i, 1, 9) * e.hold, s = dt - b; if (s < 0 || s > 0.5) continue;
    const sd = i % 2 ? 1 : -1, v = 60 + 150 * hash2(i, 2, 9), a = (-0.2 - hash2(i, 3, 9) * 0.9) * v, x = e.x + sd * v * s * 0.8, y = Math.min(e.fy, e.y + a * s + 260 * s * s), k = s / 0.5, c = k < 0.3 ? '#ffffff' : k < 0.6 ? CW_EMB[1] : CW_EMB[2];
    cwLn(q, x, y, x - sd * v * 0.02, y - (a + 520 * s) * 0.02, c, 1 - k * 0.7);
  }
  if (dt < e.hold) { const f = 1 + (Math.floor(dt * 20) % 2); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < 3 + f * 2; i++) cwPx(q, e.x + x * i, e.y + y * i, i < 3 ? '#ffffff' : CW_EMB[1], 0.95); }
};
// Celestia's voice: the five lines of a stave, drawn out of her lantern and up through his swords, her notes riding on them
FX_KINDS.cwStaveF = function (q, e, u, dt) {
  const h = 1 - (1 - clamp(dt / 0.5, 0, 1)) ** 2, tl = smooth(clamp((dt - 0.9) / 0.9, 0, 1)), n = 150;
  const at = (k, l) => { const m = 1 - k, x = m * m * e.x + 2 * m * k * (e.x + 6) + k * k * e.x1, y = m * m * e.y + 2 * m * k * (e.y1 - 26) + k * k * e.y1, sp = 1.5 + 5.5 * Math.min(1, k * 2.2); return { x, y: y + (l - 2) * sp + Math.sin(k * 11 - dt * 7) * 5 * k }; };
  for (let l = 0; l < 5; l++) for (let i = 0; i <= n; i++) { const k = i / n; if (k > h || k < tl) continue; const p = at(k, l), hd = h - k; cwPx(q, p.x, p.y, hd < 0.05 && h < 1 ? '#ffffff' : l % 2 ? CW_GOLD[2] : CW_GOLD[1], 0.95); if (l === 2 && i % 2) cwPx(q, p.x, p.y + 1, CW_GOLD[3], 0.6); }
  for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9 * 0.96; if (k > h || k < tl) continue; const p = at(k, [3, 2, 1, 0, 2, 1, 3, 0, 1][i]), x = Math.round(p.x), y = Math.round(p.y - Math.sin(dt * 9 + i) * 1.5); for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, -1], [1, -1]]) cwPx(q, x + a, y + b, a === 1 ? '#ffffff' : CW_GOLD[1], 1); for (let m = 1; m < 8; m++) cwPx(q, x + 2, y - m, CW_GOLD[1], 1); cwPx(q, x + 3, y - 6, CW_GOLD[2], 1); cwPx(q, x + 4, y - 5, CW_GOLD[2], 1); }
};
// a sword on its way down out of the dark, and the line it leaves
FX_KINDS.cwInF = function (q, e, u) {
  const y = lerp(e.y - 330, e.y, u * u), y0 = lerp(e.y - 330, e.y, Math.max(0, u - 0.3) ** 2); for (let j = y0; j < y - 10; j++) { const k = (j - y0) / Math.max(1, y - y0); cwPx(q, e.x, j, k > 0.7 ? '#ffffff' : '#a8d4ec', k * 0.7); }
  cswDraw(q, e.id, e.x, y, 90, 'cold', 0);
};
// one sword anywhere, cold
FX_KINDS.cwColdF = function (q, e) { if (cwStale(e)) return; cswDraw(q, e.id, Math.round(e.x), Math.round(e.y), e.ang, e.st || 'cold', 0); };
// his staff, planted: the pole upright in the floor with its lantern lit and swinging
function cwStaffProp(V, x, y, T) {
  const F = V.F, st = {};
  (V.props || (V.props = [])).push({ F, t0: T, t1: Infinity, y: () => y - 2, draw: (q, t) => {
    const s = t - T, sw = 24 * Math.exp(-s * 0.9) * Math.sin(s * 5.2) + 3 * Math.sin(t * 1.3), A = Math.round(sw / 4) * 4, out = V.of(cwBoss(F)) && cwBoss(F).cwStaffOut;
    clbStamp(q, st, 'staff' + A + (out ? 'o' : ''), [-26, -96, 20, 6], () => {
      castRamps(KSB); const R = KSB.R, G = ksRig(KS_POSES.cwPlant), dx = -G.butt.x, H = Math.hypot(G.top.x - G.butt.x, G.top.y - G.butt.y), M = (k, w) => ({ x: -w, y: 4 - k }), hk = M(H + 1.5, 9), la = (90 + A) * D2R, lu = { x: Math.cos(la), y: Math.sin(la) }; void dx;
      prPart(); prCap(M(0, 0), M(H + 3.5, 0), 1.4, 1.3, R.pole); prLine(M(4, 1), M(H, 1), R.pole.l, true);
      prPart(); prCap(M(H + 1.8, -0.6), M(H + 1.8, 9.6), 1.2, 1.2, R.pole); prPart(); prCap(M(H + 0.8, 0), M(H + 2.8, 0), 1.7, 1.7, R.brass);
      ksLantern({ x: hk.x + lu.x * 10.5, y: hk.y + lu.y * 10.5 }, lu, R, out ? 0 : 0.8, 1.18, 'B');
    }, x, y, { rim: '#fff0c8' });
  } });
  V.lights.push({ x: x - 9, y: y - 74, r: 74, col: KS_LIGHT, a: 0.32, t0: T, life: 60 });
}

// ---------------------------------------------------------------- the moves' own moments
CW_FX.cwSing = function (V, a, t, due, dir) {
  const S = a.cwSing, F = V.F; if (!S) return;
  if (due('sg0', a.t0)) { Chimes.want(); cwSay(V, a.actor, 'You knew this one before you could read.', a.t0 + 0.3, 2.2); }
  // (his ring of it: each note brings one of them up; the second time each one rings where it hangs)
  const nt = (i, T, p, bad) => { Chimes.ring(S.notes[i] - (bad ? 1 : 0), T - t); if (bad) Sfx.play('cwSour', T - t); if (p) { Fx.kind('cwNoteF', { x: p.x + 6, y: p.y - 22, sour: bad, t0: T, life: 0.9, seed: i }); V.lights.push({ x: p.x, y: p.y, r: 36, col: bad ? [150, 90, 200] : [255, 236, 170], a: 0.4, t0: T, life: 0.5 }); } };
  const fl = a.cwFell || a.cwFl;
  for (let i = 0; i < S.n; i++) {
    const su = cwSwU(F, S.sw[i]); if (due('s1' + i, S.c0 + S.pat[i]) && su) nt(i, S.c0 + S.pat[i], cwHover(su), i === S.n - 1);
    if (i < S.n - 1 && due('s2' + i, S.r0 + S.pat[i])) { const P = fl[i] && cwFlAt(V, a, fl[i], S.r0 + S.pat[i]); nt(i, S.r0 + S.pat[i], P && P[0], false); }
  }
  const hv = S.her && V.of(S.her);
  if (hv && due('her', S.L - 0.9)) V.lights.push({ follow: hv, r: 46, col: [255, 232, 160], a: 0.4, t0: S.L - 0.9, life: 1.6 });          // (the light finds her: it's hers to answer)
  // (his swords only: her press is not a cut, so nothing lands on her)
  const bs = a.blows; a.blows = bs.filter(b => !b.def.cwHer); try { cwMoveFx(V, a, t, due, dir); } finally { a.blows = bs; }
  if (!a.cwFell || a.cwSungT == null) return;
  a.cwFell.forEach((f, i) => {
    const su = cwSwU(F, f.sw), T0 = a.cwSungT + 0.3 + i * 0.07, T1 = T0 + 0.75, P0 = cwFlAt(V, a, f, Math.min(a.cwSungT, f.L - 0.31)); if (!su || !P0) return; f.land = T1;
    if (t < T0) { const sh = Math.sin(t * 95 + i) * 1.6; cwOnce('cwSwF', 'fell' + i, { id: f.sw, x: Math.round(P0[0].x + sh), y: Math.round(P0[0].y), ang: 90 + sh * 3, prev: null, pang: 90, t0: t, life: 1 / 20 }); }
    else if (t < T1) { const k = (t - T0) / 0.75, x = lerp(P0[0].x, su.x, k), y = lerp(P0[0].y, su.y - 3, k) - Math.sin(k * Math.PI) * 30; cwOnce('cwColdF', 'fell' + i, { id: f.sw, x, y, ang: 90 + (646 + 180 * (i % 2)) * k, t0: t, life: 1 / 20 }); }
    if (due('blow' + i, T0)) { Sfx.play('cwGlint', T0 - t); Fx.sparks({ x: P0[0].x, y: P0[0].y, dx: 0.6, dy: -0.6, n: 14, speed: 140, t0: T0, tones: CW_GOLD.slice(0, 3) }); Fx.kind('cwSmokeF', { x: P0[0].x, y: P0[0].y, n: 14, h: 12, t0: T0, life: 0.6 }); }
    if (due('land' + i, T1)) { Sfx.play('cwKnock', T1 - t); cwKnock(V, su.x, su.y, T1, false); V.shake = { t0: T1, amp: 2, down: true, len: 0.14 }; }
  });
};
CW_FX.cwThin = function (V, a, t, due) {
  const T = a.cwThin, su = cwSwU(V.F, 'thin'), v = V.of(a.actor); if (!su || !v) return;
  if (t >= T.own && t < T.mine) { const G = { x: a.actor.x - 26, y: a.actor.y + 2 }; if (due('own', T.own)) { Sfx.play('cwStick', T.own - t); cwKnock(V, G.x, G.y, T.own, false); } cwOnce('cwColdF', 'ownst', { id: 'plain', x: G.x, y: G.y - 14, ang: 90, t0: t, life: 1 / 20 }); }
  if (due('take', T.take)) Sfx.play('cwLift', T.take - t);
  if (due('wipe', T.turn)) { Sfx.play('cwGlint', T.turn - t + 0.3); const P = cwThinAt(V, a, T.turn - 0.01) || { x: v.x, y: v.y - 40 }; Fx.kind('cwRimeF', { x: P.x, y: P.y, fy: a.actor.y, t0: T.turn, life: 1.3 }); }          // (his thumb along it: the frost comes off)
  if (due('put', T.put)) { Sfx.play('cwLaySoft', T.put - t); V.lights.push({ x: su.x, y: su.y - 8, r: 30, col: CW_LIGHT_E, a: 0.2, t0: T.put, life: 1 }); }
  if (due('mine', T.mine)) Sfx.play('cwLift', T.mine - t);
  const P = cwThinAt(V, a, t); if (P) cwOnce('cwColdF', 'thin', { id: 'thin', x: P.x, y: P.y, ang: P.ang, t0: t, life: 1 / 20 });
};
FX_KINDS.cwRimeF = function (q, e, u, dt) { for (let i = 0; i < 16; i++) { const s = dt - hash2(i, 1, 2) * 0.5; if (s < 0) continue; cwPx(q, e.x + (hash2(i, 2, 2) - 0.5) * 14 + Math.sin(s * 5 + i) * 1.5, Math.min(e.fy, e.y + 40 * s), i % 3 ? '#e4f6ff' : '#ffffff', 1 - u); } };
// a blow blocked clean sends rings out along the floor (js/view.js). Not in this one: seven of them at once hid the swords
{
  const last = () => { const a = typeof View !== 'undefined' && View.F && View.F.act; return a && a.cwLast; }, rg0 = Fx.ring, sp0 = Fx.spray, sk0 = Fx.sparks;
  Fx.ring = function (o) { return last() ? null : rg0.call(this, o); };
  if (sp0) Fx.spray = function (o) { return sp0.call(this, last() ? Object.assign({}, o, { n: Math.round((o.n || 20) * 0.4) }) : o); };
  Fx.sparks = function (o) { return sk0.call(this, last() && Math.abs((o.t0 || 0) - last().L) < 0.05 ? Object.assign({}, o, { n: Math.round((o.n || 12) * 0.45) }) : o); };
}
CW_FX.cwLast = function (V, a, t, due) {
  const T = a.cwLast, u = a.actor, v = V.of(u), F = V.F; if (!T || !v) return;
  { const o = cwLastAt(a, t); v.x = Math.round(o.x); v.y = Math.round(o.y); v.lift = -Math.round(o.up); }          // (the effects run before he is posed, with him still at his own place: put him where he is first)
  const P = cwLastPath(a), swords = CW_ALL.filter(id => id !== 'plain').map(id => cwSwU(F, id)).filter(Boolean);
  const held = () => { const p = Object.assign({}, v.p); cwPoseSeq(p, cwLastKeys(a), t); return cwHeldAt(v, p, t); };          // (and his sword as it is in the pose of now)
  if (t >= T.L && t < T.L + 0.2) for (const l of V.lights) if (!l.cwDim && l.t0 != null && Math.abs(l.t0 - T.L) < 0.06) { l.cwDim = true; l.a *= 0.35; }          // (the two of them have to be seen in it, not a white spot)
  if (due('kn', a.t0 + 0.35)) { Sfx.play('cwStick', a.t0 + 0.35 - t); Fx.dust({ x: v.x - 8, y: v.y, dir: -1, n: 5, t0: a.t0 + 0.35 }); }
  if (due('ln', a.t0 + 0.7)) cwSay(V, u, 'No. Not yet.', a.t0 + 0.7, 1.4);
  if (due('pl', T.plant)) {
    const x = Math.round(u.x - 20), y = u.y + 1; u.cwStaff = { x, y, t: T.plant }; cwStaffProp(V, x, y, T.plant); cwKnock(V, x, y, T.plant, true); Sfx.play('cwPlantS', T.plant - t); V.shake = { t0: T.plant, amp: 4, down: true, len: 0.3 };
  }
  if (due('call', T.call)) { Sfx.play('cwBraidS', T.call - t); Fx.kind('cwBraidF', { from: swords.map(s => ({ x: s.x, y: s.y - 24 })), to: q => { const H = cwHeldAt(v, v.p, q); return H && H.tip; }, t0: T.call + 0.2, life: T.lit - T.call }); for (const s of swords) V.lights.push({ x: s.x, y: s.y - 18, r: 40, col: CW_LIGHT_E, a: 0.45, t0: T.call, life: 0.9 }); }
  if (t >= T.call + 0.9 && !u.cwBurn) { u.cwBurn = T.call + 0.9; cwBurnProp(V, v); }
  if (due('lit', T.lit)) { const H = held() || { tip: { x: v.x, y: v.y - 90 } }; Sfx.play('cwIgnite', T.lit - t); Fx.sparks({ x: H.tip.x, y: H.tip.y, dx: 0, dy: -0.6, n: 34, speed: 210, t0: T.lit, tones: ['#ffffff', CW_EMB[1], CW_EMB[2]] }); V.lights.push({ x: v.x, y: v.y - 70, r: 130, col: CW_LIGHT_E, a: 0.42, t0: T.lit, life: 0.7 }); V.shake = { t0: T.lit, amp: 3, len: 0.3 }; }
  if (t >= T.lit && t < T.L + 0.6 && !v.cwLk) { v.cwLk = true; V.lights.push({ follow: v, r: 62, col: CW_LIGHT_E, a: 0.3, t0: T.lit, life: T.L + 0.6 - T.lit }); }
  for (const s of P.S) {
    if (due('go' + s.i, s.t0)) { Fx.dust({ x: s.from.x, y: s.from.y, dir: Math.sign(s.from.x - s.R.x) || 1, n: s.d.leap ? 8 : 5, t0: s.t0 }); Sfx.play('cwWhoosh', s.t0 - t); }
    if (s.d.leap && due('ld' + s.i, s.ready)) { Fx.dust({ x: s.R.x, y: s.R.y, dir: 1, n: 5, t0: s.ready }); Fx.dust({ x: s.R.x, y: s.R.y, dir: -1, n: 5, t0: s.ready }); }
    if (s.d.drag && t > s.t0 + 0.2 && t < s.L - 0.04) { const H = held(); if (H) Fx.sparks({ x: H.tip.x, y: v.y, dx: s.face, dy: -0.7, n: 2, speed: 120, t0: t, tones: ['#ffffff', CW_EMB[1], CW_EMB[2]] }); if (due('dg' + s.i, s.t0 + 0.2)) Sfx.play('cwDragS', 0); }          // (its point cuts a line of sparks along the floor)
    if (due('sw' + s.i, s.ready)) Sfx.play('cwWhoosh', Math.max(0, s.ready - t));
  }
  const J = T.L - 1.45;
  if (due('jump', J)) { Fx.dust({ x: v.x, y: v.y, dir: 1, n: 10, t0: J }); Fx.dust({ x: v.x, y: v.y, dir: -1, n: 10, t0: J }); cwKnock(V, v.x, v.y, J, true); Sfx.play('cwWhoosh', 0); V.shake = { t0: J, amp: 4, down: true, len: 0.25 }; }
  if (due('hang', T.L - 0.66)) { const H = held(); if (H) Fx.star({ x: H.tip.x, y: H.tip.y, t0: T.L - 0.6, size: 12, life: 0.3 }); Sfx.play('cwIgnite', 0); }
  if (due('fall', T.L - 0.17)) Sfx.play('cwWhoosh', 0);
  for (const b of a.blows) {
    if (b.def.cwLastN == null || !b.tgt || !due('b' + b.i, b.L)) continue;
    const n = b.def.cwLastN, m = cwHeroAt(V, a, b.tgt, b.L).mid, big = n === 3 || n === 6, d = CW_STEPS[n], ang = n === 6 ? 106 : d.ang, s = n === 6 ? 1 : d.side;
    Fx.kind('cwBrandF', { x: m.x, y: m.y, ang, len: big ? 96 : 66, big, t0: b.L, life: big ? 0.95 : 0.7 });
    Fx.sparks({ x: m.x, y: m.y, dx: -s, dy: -0.5, n: big ? 30 : 18, speed: big ? 290 : 220, t0: b.L, tones: ['#ffffff', CW_EMB[1], CW_EMB[2]] });
    V.lights.push({ x: m.x, y: m.y, r: big ? 58 : 42, col: CW_LIGHT_E, a: 0.22, t0: b.L, life: 0.3 });
    V.shake = { t0: b.L, amp: n === 6 ? 9 : big ? 6 : 4, dir: big ? undefined : -s, down: big, len: big ? 0.4 : 0.2 }; V.punch = { t0: b.L, x: m.x, y: m.y, amp: n === 6 ? 0.1 : big ? 0.07 : 0.045 };
    if (n === 6) cwKnock(V, m.x + 10, b.tgt.y, b.L, true);
  }
  // after it: held, and thrown off; or it is over, and he puts the sword down himself
  if (T.how === 'clash' && t >= T.L) {
    const h = cwHeroAt(V, a, T.who, T.L).mid;
    if (due('gr', T.L)) { Fx.kind('cwGrindF', { x: h.x + 14, y: h.y - 10, fy: T.who.y, hold: 0.56, t0: T.L, life: 1.1 }); Sfx.play('cwClashS', 0); }
    if (due('off', T.L + 0.62)) { const X = h.x + 16; Sfx.play('cwClashS', 0); Sfx.play('cwSlam', 0.02); Fx.star({ x: X, y: h.y - 12, t0: T.L + 0.62, size: 15, life: 0.3 }); Fx.sparks({ x: X, y: h.y - 12, dx: 0.8, dy: -0.7, n: 44, speed: 330, t0: T.L + 0.62, tones: ['#ffffff', CW_EMB[1], CW_EMB[2]] }); V.shake = { t0: T.L + 0.62, amp: 9, dir: 1, len: 0.4 }; V.punch = { t0: T.L + 0.62, x: X, y: h.y - 10, amp: 0.1 }; const hv = V.of(T.who); if (hv && !T.who.down) hv.react = { kind: 'cwThrowOff', t0: T.L + 0.62 }; }
    for (const [i, d] of [1.05, 1.28].entries()) if (due('sk' + i, T.L + d)) Fx.dust({ x: v.x, y: v.y, dir: -1, n: 6, t0: T.L + d });
  }
  const Z = u.cwLost && cwLostAt(u, t);
  if (Z && due('lost', Z.stick - 1.1)) { u.cwBurn = null; cwLostProp(V, u); const H = u.cwLost.from; if (H) Fx.kind('cwScatterF', { x: H.x, y: H.y, to: swords.map(s => ({ x: s.x, y: s.y - 20 })), t0: t, life: 2.4 }); }
  if (Z && due('stk', Z.stick)) { Sfx.play('cwStick', Z.stick - t); Sfx.play('cwKnock', Z.stick - t); cwKnock(V, Z.G.x, Z.G.y, Z.stick, true); V.shake = { t0: Z.stick, amp: 3, down: true, len: 0.2 }; }
};
REACT.cwThrowOff = { life: 1.3, keys: [[0, 'guard'], [0.07, 'counter', 0.07, 'in'], [0.7, 'counter'], [1.3, 'idle']] };
REACT.cwSings = { life: 2.6, keys: [[0, 'guard'], [0.12, 'raise'], [0.45, 'dkO'], [1.9, 'dkO'], [2.6, 'idle']] };
// the fire leaves his blade and goes home, one flame to each of the seven
FX_KINDS.cwScatterF = function (q, e, u, dt) {
  e.to.forEach((B, j) => { const k = smooth(clamp((dt - 0.1 * j) / 1.5, 0, 1)); if (k >= 1) return; for (let i = 0; i < 9; i++) { const c = Math.max(0, k - i * 0.018), m = 1 - c, x = m * m * e.x + 2 * m * c * (lerp(e.x, B.x, 0.5) + (j - 3) * 14) + c * c * B.x, y = m * m * e.y + 2 * m * c * (e.y - 96 - j * 6) + c * c * B.y; cwPx(q, x, y, i < 2 ? '#ffffff' : i < 5 ? CW_EMB[1] : CW_EMB[3], 1 - i / 10); if (i < 3) { cwPx(q, x + 1, y, CW_EMB[1], 0.9); cwPx(q, x, y - 1, CW_EMB[2], 0.9); } } });
};
function cwLostProp(V, u) {
  const F = V.F; (V.props || (V.props = [])).push({ F, t0: 0, t1: Infinity, y: () => u.y + 1, draw: (q, t) => { const Z = cwLostAt(u, t); if (Z) cswDraw(q, 'plain', Math.round(Z.x), Math.round(Z.y), Z.ang, 'cold', 0); } });
}

// ---------------------------------------------------------------- where he is, and which way he faces
{
  const st0 = ART.stranger.state;
  ART.stranger.state = function (v, p, t, a) {
    const u = v.u; if (u.kind !== 'strangerII') return st0.call(this, v, p, t, a);
    if (p.ns == null) p.ns = 0;
    if (u.yielded) { u.yielded = false; try { st0.call(this, v, p, t, a); } finally { u.yielded = true; } vgYield(View, v, p, t); return; }          // (his first fight's bow and thanks are not how this one ends)
    st0.call(this, v, p, t, a);
    const mine = a && a.actor === u ? a : null;
    if (mine && mine.cwThin) {
      const T = mine.cwThin, right = t > T.own + 0.15 && t < T.mine - 0.3;
      cwPoseSeq(p, [[mine.t0, 'cwBack'], [T.own - 0.15, 'cwHigh', 0.3, 'out'], [T.own, 'cwReach', 0.13, 'in'], [T.own + 0.2, 'cwReach'], [T.kneel + 0.5, 'cwTKneel', 0.6], [T.take + 0.1, 'cwTKneel'], [T.look, 'cwTLook', 0.6], [T.turn, 'cwTLook'], [T.turn + 0.7, 'cwTTurn', 0.6], [T.back, 'cwTTurn'], [T.put, 'cwTKneel', 0.65], [T.put + 0.35, 'cwTKneel'], [T.mine, 'cwReach', 0.5], [T.end, 'cwBack', 0.6]], t);
      p.fl = right ? 0 : 1; v.flip = p.fl > 0.5;
      return;
    }
    if (mine && mine.cwLast) {
      const o = cwLastAt(mine, t); cwPoseSeq(p, cwLastKeys(mine), t);
      v.x = Math.round(o.x); v.y = Math.round(o.y); v.lift = -Math.round(o.up); p.fl = o.face > 0 ? 1 : 0; v.flip = p.fl > 0.5; p.roll = o.roll % 360; p.piv = o.roll ? 38 : 0; p.go = o.go; p.gait = o.d / 12;
      if (o.up > 20 && !o.roll) p.ff += 2;
      return;
    }
    if (u.cwLost || u.cwStaff) { cwPoseSeq(p, [[0, 'cwLKnee']], t); v.x = CW_END_X; v.y = u.y; p.fl = 1; v.flip = true; }
  };
  const y0 = vgYield;
  vgYield = function (V, v, p, t) {
    const u = v.u; if (u.kind !== 'strangerII') return y0(V, v, p, t);
    v.fallT = null; v.alpha = 1;
    if (v.cwYT == null) {
      v.cwYT = t; const H = V.F.living('hero').find(h => h.kind === 'hero');
      const told = typeof Bank !== 'undefined' && Bank.story && Bank.story['cut.area3Truth'];          // (he only has it to tell once)
      cwSay(V, u, 'All right.', t + 0.5, 1.2); cwSay(V, u, told ? 'You still can. Help me up, would you?' : 'I told you I\'d meet you up here and tell you everything.', t + 1.9, 2.6);
      if (H) cwSay(V, H, told ? 'Hold on, I\'ve got you.' : 'So tell me.', t + 4.6, 1.4, '#ffffff');
      Sfx.play('vgHum', 1.6);
    }
    const k = t - v.cwYT; cwPoseSeq(p, [[0, 'cwLKnee'], [1.5, 'cwLKnee'], [2.1, 'cwLUp', 0.6], [9, 'cwLUp']], k); if (k > 0.4) { const b = Math.sin(k * 2.2); p.lean += b * 0.8; p.tip += b; }
    v.x = CW_END_X; v.y = u.y; v.lift = 0; p.fl = 1; v.flip = true;
  };
}
// a sword's stand is empty while it has not landed yet, while it is being hurled back, and while he holds it
{
  const h0 = cwHidden;
  cwHidden = function (su, t) {
    const F = typeof View !== 'undefined' && View.F, B = F && cwBoss(F), a = F && F.act, id = su.kind.slice(3);
    if (B && F.arrive && F.arrive[B.id] != null) { const L = CW_IN.find(q => q[1] === id); if (L && t < F.arrive[B.id] + L[0]) return true; }
    if (B && id === 'plain' && B.cwLost) return true;
    if (a && a.cwFell && a.cwSungT != null) { const f = a.cwFell.find(q => q.sw === id); if (f && t < (f.land == null ? a.cwSungT + 1.05 + a.cwFell.indexOf(f) * 0.07 : f.land)) return true; }
    if (a && a.cwThin && id === 'thin' && t >= a.cwThin.take && t < a.cwThin.put) return true;
    return h0(su, t);
  };
}

// ---------------------------------------------------------------- his entrance: he walks in out of the dark, and each of them comes down round him
const CW_IN = [[1.0, 'frost'], [1.55, 'long'], [2.0, 'pair'], [2.3, 'heavy'], [2.75, 'hook'], [3.7, 'thin'], [5.0, 'plain']];
ARRIVE.strangerII = {
  len: 6.4, star: true, cam: { dx: -34, dy: -84, z: 0.82 },
  keys: [[0, 'cwBack'], [3.3, 'cwBack'], [3.7, 'cwLay', 0.4], [4.3, 'cwLay'], [4.75, 'cwCall', 0.35, 'out'], [5.0, 'cwDrop', 0.1, 'in'], [5.5, 'cwDrop'], [6.2, 'cwBack', 0.6]],
  get there() { return typeof s3Shown !== 'undefined' && !!s3Shown; },          // (met just before, js/stranger3-story.js: he is standing there already, and only the swords come down)
  at(v, s, p) {
    if (this.there) return { dx: 0, alpha: 1 };
    const k = clamp((s - 0.1) / 3.1, 0, 1), e = k < 0.85 ? k / 0.925 : 1 - (1 - k) ** 2 / (0.15 * 1.85), d = 96 * (1 - clamp(e, 0, 1));
    if (s > 0.1 && s < 3.2) { p.go = Math.min(1, (3.2 - s) / 0.3); p.gait = (96 - d) / 12; }
    return { dx: Math.round(d), alpha: clamp((s - 0.1) / 0.6, 0, 1) };
  },
  cues: CW_IN.flatMap(([L, id]) => {
    const soft = id === 'thin', T = soft ? 0.55 : 0.28;
    return [[L - T, (V, v, t) => { const su = cwSwU(V.F, id); if (!su) return; const S = cwStandAt(su); Fx.kind('cwInF', { id, x: S.x, y: S.y, t0: t, life: T }); if (!soft) Sfx.play('cwFallIn', 0); }],
      [L, (V, v, t) => { const su = cwSwU(V.F, id); if (!su) return; Sfx.play(soft ? 'cwLaySoft' : 'cwStick', 0); if (!soft) Sfx.play(id === 'heavy' || id === 'plain' ? 'cwSlam' : 'cwKnock', 0); cwKnock(V, su.x, su.y, t, id === 'heavy' || id === 'plain'); if (!soft) V.shake = { t0: t, amp: id === 'plain' ? 6 : id === 'heavy' ? 5 : 2.5, down: true, len: 0.25 }; V.lights.push({ x: su.x, y: su.y - 20, r: 44, col: CW_LIGHT_I, a: soft ? 0.15 : 0.3, t0: t, life: 0.4 }); }]];
  }).sort((p, q) => p[0] - q[0]),
};

// ---------------------------------------------------------------- the cameras
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  const mine = a => a && a.actor && a.actor.kind === 'strangerII' && (a.cwLast || a.cwThin || a.cwSing);
  const cc0 = ART.stranger.cineCam, cd0 = ART.stranger.cineDark, r0 = View.rate0;
  ART.stranger.cineCam = function (V, a, t, c) {
    if (!mine(a)) return cc0 ? cc0.call(this, V, a, t, c) : null;
    if (Settings.motion === 'reduced') return null;
    const z0 = c.z, u = a.actor, v = V.of(u) || u, go = (k, x, y, z, wide) => { if (k > 0) c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, wide ? z : Math.max(z, z0 * z / 1.2), k) }; };
    const R = cwRow(V.F), px = R.length ? R.reduce((s, h) => s + h.x, 0) / R.length : 230;
    if (a.cwThin) { const T = a.cwThin; go(win(t, a.t0 + 0.4, T.put + 0.6, 1.0, 0.8), u.x + 12, u.y - 34, 1.75); go(win(t, T.take + 0.2, T.back, 1.6, 0.6), u.x + 14, u.y - 36, 2.1); return c; }
    if (a.cwSing) {
      const S = a.cwSing, h = S.her && V.of(S.her), up = S.c0 + S.pat[S.n - 1] + 0.4, end = Math.max(...a.blows.map(b => b.L), a.cwSungT != null ? S.L + 2.4 : 0) + 0.5;
      go(win(t, a.t0 + 0.3, up, 0.5, 0.5), u.x - 30, u.y - 62, 1.45);
      const k = win(t, up, end, 0.6, 0.6); go(k, a.cwSungT != null ? lerp(px + 20, 330, smooth(clamp((t - S.L - 0.5) / 0.6, 0, 1))) : px + 20, FIGHT_Y - 70, 1.2, true);
      if (h) go(win(t, S.L - 0.55, S.L + (a.cwSungT != null ? 0.35 : 0.1), 0.4, 0.4), h.x + 8, h.y - 44, 1.6);
      return c;
    }
    const T = a.cwLast, P = cwLastPath(a);
    go(win(t, a.t0 + 0.1, T.plant - 0.3, 0.4, 0.5), u.x - 14, u.y - 38, 1.75);
    go(win(t, T.plant - 0.3, T.lit + 0.2, 0.5, 0.35), u.x - 6, u.y - 62, 1.42);
    if (P.S.length) {          // (the cuts: with him, both of them in the frame; no cutting about)
      const k = win(t, P.S[0].t0, T.L - 1.5, 0.3, 0.3); if (k > 0) { let s = P.S[0]; for (const q of P.S) if (t > q.t0 - 0.05) s = q; const hx = s.b.tgt.x; a.cwCx = a.cwCx == null ? hx + 40 : a.cwCx + (lerp(v.x, hx, 0.55) - a.cwCx) * Math.min(1, Math.max(0, t - (a.cwCt || t)) * 9); a.cwCt = t; go(k, a.cwCx, s.b.tgt.y - 38, 1.35, true); }
    }
    const h = P.fin && P.fin.tgt; if (h) {
      go(win(t, T.L - 1.5, T.L - 0.12, 0.35, 0.1), h.x + 58, h.y - 92, 1.3, true);          // (up after him)
      go(win(t, T.L - 0.12, T.L + 0.85, 0.1, 0.4), h.x + 26, h.y - 30, 1.85);
      go(win(t, T.L + 0.75, T.end - 0.2, 0.4, 0.6), 352, h.y - 44, 1.35, true);
    }
    return c;
  };
  ART.stranger.cineDark = function (V, a, t) {
    if (!mine(a)) return cd0 ? cd0.call(this, V, a, t) || 0 : 0;
    if (a.cwThin) return 0.3 * win(t, a.t0 + 0.5, a.cwThin.put + 0.4, 1.0, 0.8);
    if (a.cwSing) return Math.max(0.22 * win(t, a.t0 + 0.3, a.cwSing.L, 0.5, 0.2), 0.3 * win(t, a.cwSing.L - 0.5, a.cwSing.L + 0.05, 0.4, 0.15));
    const T = a.cwLast; return Math.max(0.42 * win(t, T.call, T.lit + 0.1, 0.5, 0.4), 0.18 * win(t, T.lit, T.L + 1, 0.4, 0.6), 0.45 * win(t, T.L - 0.75, T.L - 0.02, 0.15, 0.12));
  };
  // (less of the lens's blur up high while he, or his swords, are up there)
  const bk0 = ART.stranger.blurK;
  ART.stranger.blurK = function (v, t) {
    const b = bk0 ? bk0.call(this, v, t) : 1; if (v.u.kind !== 'strangerII') return b;
    const F = View.F, a = F && F.act, A = F && F.arrive && F.arrive[v.u.id];
    if (A != null && t < A + 7.4) return Math.min(b, 0.25 + 0.75 * smooth(clamp((t - A - 6.4) / 1, 0, 1)));
    if (v.cwYT != null) return 0.5;
    if (!mine(a) || a.actor !== v.u) return b;
    return Math.min(b, 1 - 0.8 * smooth(clamp((t - a.t0) / 0.6, 0, 1)) * (1 - smooth(clamp((t - (a.endT || Infinity) + 0.6) / 0.6, 0, 1))));
  };
  View.rate0 = function (t) {
    const a = this.F && this.F.act; if (!mine(a)) return r0.call(this, t);
    a.cwBigL = -9; const r = r0.call(this, t); if (Settings.motion === 'reduced' || !a.cwLast) return r;
    const T = a.cwLast; return r * (1 - 0.66 * win(t, T.L - 0.72, T.L - 0.3, 0.08, 0.08)) * (1 - (T.how === 'clash' ? 0.6 : 0.45) * win(t, T.L + 0.03, T.L + 0.4, 0.05, 0.12));          // (he hangs there; full speed down; and slow again on the blades)
  };
}

// ---------------------------------------------------------------- the half: what he says as he draws it. She may not be there to hear it
{
  const f0 = CW_FX.cwAll;
  CW_FX.cwAll = function (V, a, t, due, dir) {
    if (due('hs', a.t0)) {
      const F = V.F, on = cwHealer(F), near = on || F.units.concat(F.bench || []).find(q => q.kind === 'healer');
      const L = on ? ['Celestia. You used to fall asleep under my chair, and I\'d carry you up to bed.', 'I can\'t carry you out of this.'] : near ? ['Celestia used to fall asleep under my chair, and I\'d carry her up to bed.', 'I can\'t carry anyone out of this.'] : ['Nobody who carried one of these got home again.', 'I\'d like you to.'];
      cwSay(V, a.actor, L[0], a.t0 + 0.2, 2.7); cwSay(V, a.actor, L[1], a.t0 + 2.95, 1.9);
    }
    return f0(V, a, t, due, dir);
  };
}
{
  const on0 = View.on;
  View.on = function (e) {
    on0.call(this, e); if (!this.F || !cwOn(this.F)) return;
    const V = this, t = e.t != null ? e.t : V.F.t, u = e.unit, v = u && V.of(u), a = e.act;
    if (e.type === 'cwRanIn') cwSay(V, u, 'Let me in. I know what he\'s about to play.', t + 0.4, 2.2, '#ffffff');
    if (e.type === 'cwNotSung' && a) { Chimes.ring(a.cwSing.notes[a.cwSing.n - 1] - 1, 0); Sfx.play('cwSour', 0); if (v) Fx.kind('cwNoteF', { x: v.x + 6, y: v.y - 60, sour: true, t0: t, life: 1, seed: 3 }); }
    if (e.type === 'cwSang' && v && a) {
      const m = a.cwSing.notes[a.cwSing.n - 1], B = V.of(a.actor) || a.actor; v.react = { kind: 'cwSings', t0: t };
      Chimes.ring(m, 0, true); Chimes.ring(m + 12, 0.12, true); Sfx.play('cwSungS', 0);
      Fx.kind('cwStaveF', { x: v.x + 8, y: v.y - 48, x1: B.x - 6, y1: FIGHT_Y - 104, t0: t, life: 1.9 });
      V.lights.push({ x: v.x + 8, y: v.y - 44, r: 90, col: [255, 226, 140], a: 0.4, t0: t, life: 1.2 });
      cwSay(V, u, 'It goes up at the end. You taught me that.', t + 1.0, 2.2, '#ffffff'); cwSay(V, a.actor, 'So I did.', t + 3.5, 1.5);
    }
  };
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  cwLastHit(S, t) { S.thump(t, { f0: 170, f1: 48, dur: 0.24, gain: 0.34 }); S.burst(t, { dur: 0.03, f: 3400, type: 'highpass', gain: 0.18 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 1600, f1: 500, q: 0.9, gain: 0.13, attack: 0.006 }); S.ring(t, { f: 1180, dur: 0.5, gain: 0.045, parts: [1, 2.76], vary: 0.004 }); },
  cwPlantS(S, t) { S.thump(t, { f0: 120, f1: 44, dur: 0.32, gain: 0.34 }); S.burst(t, { dur: 0.03, f: 1800, type: 'bandpass', gain: 0.14 }); S.ring(t + 0.03, { f: 392, dur: 1.8, gain: 0.05, parts: [1, 2.32, 3.9], vary: 0.003 }); },
  cwBraidS(S, t) { S.noise(t, 1.7, { filter: 'bandpass', f0: 300, f1: 2600, q: 0.9, gain: 0.11, attack: 1.2 }); for (let i = 0; i < 6; i++) S.ring(t + 0.1 + i * 0.2, { f: 392 * 2 ** ([0, 3, 5, 7, 10, 12][i] / 12), dur: 1.4, gain: 0.035, parts: [1, 2.4], vary: 0.003 }); },
  cwIgnite(S, t) { S.thump(t, { f0: 130, f1: 50, dur: 0.3, gain: 0.2 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 700, f1: 1900, q: 0.7, gain: 0.14, attack: 0.02 }); S.ring(t, { f: 1568, dur: 0.9, gain: 0.035, parts: [1, 2.76], vary: 0.004 }); },
  cwDragS(S, t) { S.noise(t, 0.5, { filter: 'highpass', f0: 2400, f1: 4600, q: 1.2, gain: 0.05, attack: 0.05 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 900, q: 2, gain: 0.07, attack: 0.05 }); },
  cwClashS(S, t) { S.burst(t, { dur: 0.03, f: 4200, type: 'highpass', gain: 0.24 }); for (const [f, g] of [[930, 0.11], [1470, 0.07], [2210, 0.05]]) S.ring(t, { f, dur: 1.1, gain: g, parts: [1, 1.51, 2.76], vary: 0.004 }); S.thump(t, { f0: 150, f1: 55, dur: 0.2, gain: 0.24 }); },
  cwSungS(S, t) { for (const [i, f] of [587.33, 739.99, 880, 1174.66].entries()) { S.tone(t + i * 0.03, 1.7, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.08 }); S.ring(t + 0.25 + i * 0.05, { f: f * 2, dur: 1.2, gain: 0.018, parts: [1, 2.01], vary: 0.002 }); } },
  cwFallIn(S, t) { S.swish(t, { dur: 0.28, f0: 2600, fp: 1500, f1: 500, q: 1.6, gain: 0.09, peak: 0.8, pan: 0.3 }); },
});
