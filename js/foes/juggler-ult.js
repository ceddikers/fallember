'use strict';
// THE JUGGLER's ultimate, EVERYTHING AT ONCE: the picture of it. Its rules and its timing: juggler-ult-moves.js.

const juW = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
// what her body does, on the clock of the plan
function juLead(U) {
  const K = [[0.35, 'uBow', 0.35], [1.0, 'uBow', 0], [JU.thr - 0.1, 'uThrow0', 0.22], [JU.thr, 'uThrow', 0.08, 'in'], [JU.thr + 0.3, 'uThrow', 0], [JU.thr + 0.62, 'uEmpty', 0.3], [JU.leap - 0.3, 'uEmpty', 0], [JU.leap - 0.08, 'juCr', 0.2], [JU.leap, 'juCr', 0], [JU.leap + 0.1, 'juRise', 0.1, 'out']], P = U.kicks;
  P.forEach((k, i) => {          // (kick, flip over once on the way to the next, wind it up, kick)
    const w = 'ju' + k.how, n = P[i + 1], d = i % 2 ? 'p' : 'm'; if (!i) K.push([k.r - 0.1, w + 'W', 0.18]); K.push([k.r, w, 0.08, 'in'], [k.r + 0.09, w, 0]);
    if (n) { const g = n.r - k.r - 0.09, m = k.r + 0.09 + g * 0.42, W = 'ju' + n.how + 'W'; K.push([m, 'juT' + k.how + n.how + d, g * 0.42], [n.r - 0.09, W + d, n.r - 0.09 - m], [n.r - 0.088, W, 0.002]); }
    else K.push([lerp(k.r, U.land, 0.5), 'juX' + k.how, 0.24], [U.land - 0.12, 'juFall', 0.18], [U.land, 'juLand', 0.1, 'in'], [U.land + 0.001, 'juLand0', 0.001]);
  });
  if (!P.length) K.push([U.land - 0.12, 'juFall', 0.3], [U.land, 'juLand', 0.1, 'in'], [U.land + 0.001, 'juLand0', 0.001]);
  K.push([U.D - 0.22, 'juLand0', 0], [U.D - 0.04, 'juSet', 0.16], [U.D + 0.08, 'juRun', 0.1]); const n = U.pops.length;
  U.pops.forEach((p, j) => { const w = n === 1 ? 0 : j % 3; if (w === 2 || (n === 2 && j === 1)) K.push([p.t - 0.2, 'juUp30', 0.1], [p.t, 'juUp31', 0.2, 'lin'], [p.t + 0.17, 'juUp32', 0.17, 'lin'], [p.t + 0.171, 'juUp33', 0.001], [p.t + 0.26, 'juRunL', 0.09]); else K.push([p.t - 0.1, w ? 'juUp20' : 'juUp10', 0.12], [p.t, w ? 'juUp21' : 'juUp11', 0.08, 'in'], [p.t + 0.08, w ? 'juUp21' : 'juUp11', 0], [p.t + 0.2, 'juRunL', 0.12]); });
  K.push([U.C + 0.06, 'juRs', 0.16]); const B = ['juR1', 'juR2', 'juR3', 'juR2', 'juR1', 'juR4']; let t = U.C + 0.26, i = 0; for (; t < (U.downs[0] ? U.downs[0].c : U.r0) - 0.3; t += 0.2) K.push([t, B[i++ % 6], 0.17]);
  // (she reaches out, takes them by the wrist, leans back and goes round with them, and lets go)
  U.downs.forEach((d, j) => { const e = U.downs[j + 1]; K.push([d.c, 'juSwR', 0.16], [d.c + 0.14, 'juSw', 0.14], [d.r - 0.09, 'juSw', 0], [d.r, 'juSwO', 0.09, 'in'], [d.r + 0.13, 'juSwO', 0], [d.r + 0.3, 'juR2', 0.17]); if (e) for (let x = d.r + 0.5; x < e.c - 0.3; x += 0.2) K.push([x, B[i++ % 6], 0.17]); });
  const J = U.J; K.push([J - 0.2, 'juRs', 0.2], [J, 'juSet', 0.12], [J + 0.08, 'juRun', 0.08], [J + 0.24, 'juRunL', 0.16], [J + 0.36, 'juLid', 0.12, 'in'], [J + 0.44, 'juLid', 0], [J + 0.52, 'juReach', 0.08, 'out'], [J + 0.7, 'juReach', 0], [J + 0.8, 'juPike', 0.1], [U.G, 'juTz', 0.12]);
  for (let x = U.G + 0.3, q = 0; x < U.X - 0.1; x += 0.36, q++) { const w = q % 2 ? 'juTb' : 'juTa'; K.push([x - 0.1, w + '0', 0.2], [x, w + '1', 0.09, 'in'], [x + 0.1, w + '1', 0]); }          // (juSwingKeys puts these on the throws themselves, once it's known what is left)
  K.push([U.X, 'juTz', 0.08], [U.X + 0.26, 'juSom', 0.26, 'lin'], [U.E - 0.16, 'juSom2', 0.2, 'lin'], [U.E - 0.09, 'juDrop', 0.07], [U.E - 0.088, 'juDrop0', 0.002], [U.E, 'juStomp', 0.07, 'in']); return K;
}
function juSwingKeys(a) {          // the arms, once each for everything there is to throw: the other arm each time
  const U = a.ju, L = [...new Set((U.fin || []).filter(q => q.r < U.X - 0.05).map(q => +q.r.toFixed(3)))].sort((p, q) => p - q), t = x => x; let was = -9; const K = a.move.lead.filter(k => k[0] < U.G + 0.05 || k[0] >= U.X - 0.001); L.forEach((r, i) => { const w = i % 2 ? 'juTb' : 'juTa'; if (r - was > 0.24) K.push([r - 0.07, w + '0', Math.min(0.2, r - was - 0.12)]); K.push([t(r), w + '1', 0.07, 'in'], [r + 0.1, w + '1', 0]); was = r; }); jgLead(a, K);
}

// ---------------------------------------------------------------- where she is
const JU_BAR = { x: 350, y: -52, len: 196 }, juTheta = (U, s) => JU.amp * Math.cos((s - U.G) / JU.per * TAU) * smooth(clamp((s - U.r0) / 2.2, 0.12, 1));
const juBar = (U, s) => { const th = juTheta(U, s) * D2R, dn = 1 - smooth(clamp((s - U.r0 + 0.2) / 1, 0, 1)), up = smooth(clamp((s - U.E - 0.5) / 0.9, 0, 1)), L = JU_BAR.len - 150 * Math.max(dn, up); return { x: JU_BAR.x + L * Math.sin(th), y: JU_BAR.y + L * Math.cos(th), th }; };
function juPts(v, a) {          // (the places she goes, worked out once)
  const U = a.ju; if (U.P) return U.P; const H = jgHome(v), hs = U.pops.map(p => p.h), L = Math.min(...hs.map(h => h.x)), n = U.kicks.length, x1 = L - 6, XL = Math.max(92, L - 60), F0 = hs.slice().sort((p, q) => q.x - p.x)[0], P = U.P = { XL, TX: H.x + 45, X1: F0.x + 38, G1: F0.y - H.y, K: U.kicks.map((k, i) => { const e = n > 1 ? i / (n - 1) : 0.5; return { x: lerp(424, x1, e), up: 60 + 84 * (1 - Math.pow(1 - e, 1.7)) + (i % 2 ? 8 : 0) }; }) };
  P.run = [{ t: U.D, x: XL, y: H.y }].concat(U.pops.map(p => ({ t: p.t, x: p.h.x - 9, y: p.h.y + 3 })), [{ t: U.C, x: JU_RING.x, y: H.y }]); return P;
}
function juWhere(v, a, s, w, p) {
  const U = a.ju, H = jgHome(v), P = juPts(v, a), K = P.K, hop = (k, x0, x1, h) => ({ x: lerp(x0, x1, k), up: 4 * h * k * (1 - k) }), n = K.length, at = i => U.kicks[i].r;
  if (w >= 0) {
    if (a.lastL - a.t0 < U.E - 0.05) { const Q = juWhere(v, a, a.lastL - a.t0, -1, p) || { x: H.x, up: 0, gy: 0 }, k = clamp(w / 0.7, 0, 1); return { x: lerp(Q.x, H.x, smooth(k)), up: Q.up * (1 - k * k), gy: Q.gy * (1 - k), fl: 1 }; }          // (everybody is down before the end of it: home)
    const T = JU_TAIL; if (w < T.ride) return { x: P.X1, up: 19, gy: P.G1, fl: 1 }; if (w < T.hop) { const k = clamp((w - T.ride) / (T.hop - T.ride), 0, 1), e = 1 - Math.pow(1 - k, 2.2); return { x: lerp(P.X1, P.TX, e), up: 19, gy: P.G1 * (1 - e), fl: 1 }; }
    const k = clamp((w - T.hop) / 0.32, 0, 1), q = hop(k, P.TX, H.x, 24); return { x: q.x, up: 19 * (1 - k) + q.up, gy: 0, fl: 1 };
  }
  if (s < JU.leap) return null;
  if (n && s < at(0)) { const k = (s - JU.leap) / (at(0) - JU.leap); return { x: lerp(H.x, K[0].x, k), up: K[0].up * (1 - Math.pow(1 - k, 1.8)) + 8 * Math.sin(Math.PI * k), gy: 0, fl: 1 }; }
  for (let i = 0; i < n; i++) {          // (stopped for a moment where she met it, thrown on up by it, over in an arc to the next)
    const c = 0.07, t0 = at(i) + c, t1 = i < n - 1 ? at(i + 1) : U.land, A = K[i]; if (s >= t1 && i < n - 1) continue; if (s < t0) return { x: A.x, up: A.up, gy: 0, fl: 1 }; const k = clamp((s - t0) / (t1 - t0), 0, 1);
    if (i < n - 1) { const B = K[i + 1]; return { x: lerp(A.x, B.x, k), up: lerp(A.up, B.up, k) + 4 * (8 + 34 * Math.pow(t1 - t0, 2)) * k * (1 - k), gy: 0, fl: 1 }; } if (s < U.land) return { x: lerp(A.x, P.XL, k), up: A.up * (1 - k * k) + 60 * k * (1 - k), gy: 0, fl: 1 };
  }
  if (s < U.D) { const k = clamp((s - U.land) / 0.3, 0, 1); return { x: P.XL - 10 * (1 - Math.pow(1 - k, 2)), up: 0, gy: 0, fl: 0 }; }
  if (s < U.C) { const q = jgPts(P.run, s), k = smooth(clamp((s - U.D) / 0.25, 0, 1)); return { x: q.x - 10 * (1 - k), up: 0, gy: q.y - H.y, fl: 0 }; }
  if (s < U.J) { let o = 0, fl = 1; for (const d of U.downs) { if (s > d.c - 0.2 && s < d.r) { const c = Math.cos(juPsi(d, Math.max(s, d.c))); fl = c > 0 ? 0 : 1; o = -5 * c * juW(s, d.c, d.r, 0.12, 0.05); } o -= 7 * juW(s, d.r - 0.02, d.r + 0.18, 0.05, 0.24); } return { x: JU_RING.x + o, up: 0, gy: 0, fl }; }
  const J = U.J, jp = J + 0.45; if (s < J + 0.36) { const k = (s - J) / 0.36, e = k * (0.5 + 0.5 * k), h = clamp((k - 0.5) / 0.5, 0, 1); return { x: lerp(JU_RING.x, P.TX, e), up: 19 * h + 4 * 16 * h * (1 - h), gy: 0, fl: 0 }; }
  if (s < jp) return { x: P.TX, up: 19 - 1.5 * Math.sin(Math.PI * (s - J - 0.36) / 0.09), gy: 0, fl: 0 };
  // (on the bar: her knees are where the bar is, and she hangs from it whichever way it's leaning)
  const hang = x => { const B = juBar(U, x), q = Object.assign({}, p || JG_POSES.juTz), th = juTheta(U, x); q.roll = 180 - th; const Z = jgWorld({ x: 0, y: 0 }, q, { x: 1, y: -13 }); return { x: B.x - Z.x, up: H.y - (B.y - Z.y), gy: 0, fl: 0, roll: q.roll }; };
  if (s < U.G) { const k = (s - jp) / (U.G - jp), Z = hang(U.G); return { x: lerp(P.TX, Z.x, smooth(k)), up: lerp(19, Z.up, 1 - Math.pow(1 - k, 1.9)), gy: 0, fl: 0, tilt: -juTheta(U, U.G) * smooth(clamp((s - U.G + 0.12) / 0.12, 0, 1)) }; } if (s < U.X) return hang(s);
  const Z = hang(U.X), k = clamp((s - U.X) / (U.E - U.X), 0, 1); return { x: lerp(Z.x, P.X1, k), up: lerp(Z.up, 19, Math.pow(k, 1.9)) + 4 * 34 * k * (1 - k), gy: P.G1 * k, fl: k > 0.6 ? 1 : 0, tilt: -juTheta(U, U.X) * (1 - smooth(clamp(k / 0.3, 0, 1))) };
}
const JU_TAIL = { ride: 0.95, hop: 1.52 };
{
  const lo = ART.juggler.liftOf; ART.juggler.liftOf = function (p, v, t, a) {
    if (!a || !juIs(a)) return lo.apply(this, arguments); const C = jgClock(v, a, t), W = juWhere(v, a, C.s, C.w, p); v.jgW = W; juTrack(v, a, C.s); if (!W) return null; if (W.gy) p.dz = (p.dz || 0) - W.gy; if (W.roll != null) p.roll = (p.roll || 0) + (W.roll - 180); if (W.tilt) p.roll = (p.roll || 0) + W.tilt; if (W.fl != null && !(p.fl < 0.7 && W.fl === 1 && C.s < a.ju.land)) p.fl = W.fl; return { x: W.x - v.u.x, y: -W.up };
  };
}
// where what she kicks is when she meets it
function juMeet(v, a, i) {
  const U = a.ju, k = U.kicks[i], P = juPts(v, a).K[i], p = Object.assign({}, JG_POSES['ju' + k.how]), G = castRig(JGB, p), q = k.how === 'Spk' ? G.hand : k.how === 'Bak' ? G.back.F : k.how === 'Two' ? jgMix(G.front.F, G.back.F, 0.5) : G.front.F, W = jgWorld({ x: P.x, y: jgHome(v).y - P.up }, p, q); return { x: W.x - (k.how === 'Bak' ? 3 : 4), y: W.y - 2 };
}

// ---------------------------------------------------------------- where everything else is
// (the ones going round are told where they are here, so the fighters among them know it too)
function juTrack(v, a, s) {
  const U = a.ju; if (!U.slot || s < U.D) return; for (const p of U.pops) if (p.o && !p.h.down) { const r = jgRec(v, p.o); if (p.gone) continue; const S = juSlot(U.slot.get('h' + p.h.id), U.n, s - U.D, U); r.x = S.x; r.y = S.y; r.fly = r.go = r.away = null; }
}
// ONE OF THEM, all the way: knocked up off their feet, round in the ring with their feet flung out, caught by the wrist, round her at arm's length, let go, turning
// over in an arc back to where they stood. One path from the first to the last, so nobody is ever anywhere they didn't just come from
const JU_ARM = { rx: 45, ry: 15, up: 32, a0: 20 * D2R, a1: 146 * D2R }, juPsi = (d, s) => { const k = clamp((s - d.c) / (d.r - d.c), 0, 1); return lerp(JU_ARM.a0, JU_ARM.a1 + TAU * d.n, 0.42 * k + 0.58 * k * k); };
function juHeld(H, d, s) { const q = juPsi(d, s), k = clamp((s - d.c) / (d.r - d.c), 0, 1); return { x: JU_RING.x + JU_ARM.rx * Math.cos(q), y: H.y - JU_ARM.up + JU_ARM.ry * Math.sin(q) - 6 * k * k, roll: q / D2R - 90, z: H.y + (Math.sin(q) > 0 ? 3 : -3) }; }
function juRound(U, i, s) { const S = juSlot(i, U.n, s - U.D, U); return { x: S.x, y: S.y, roll: S.f / D2R - 180 }; }
const juNear = (a, b) => a + Math.round((b - a) / 360) * 360;          // (the same angle as a, as near to b as it comes)
function juFlier(v, a, h, s) {          // { x, y (the middle of them), roll, z (the floor under them), pose } or nothing: on their own feet
  const U = a.ju, p = U.pops.find(q => q.h === h.u), H = jgHome(v); if (!p || !p.o || !U.slot || h.u.down || s < p.t) return null; const i = U.slot.get('h' + p.h.id), d = U.downs.find(q => q.p === p), home = { x: h.u.x, y: h.u.y - 24 };
  if (d && s >= d.r) {          // let go
    if (s >= d.L) return null; const k = (s - d.r) / (d.L - d.r), R = juHeld(H, d, d.r), end = juNear(0, R.roll) + (d.n > 1 ? 720 : 360), up = 46 + 0.16 * Math.abs(R.x - home.x); return { x: lerp(R.x, home.x, k + 0.32 * k * (1 - k)), y: lerp(R.y, home.y, k) - 4 * up * k * (1 - k), roll: lerp(R.roll, end, 1 - Math.pow(1 - clamp(k / 0.86, 0, 1), 1.5)), z: lerp(R.z, h.u.y, smooth(k)), pose: k < 0.1 ? 'fling' : k < 0.72 ? 'tuck' : 'open', k };
  }
  const g = clamp((s - p.t) / 0.6, 0, 1), e = 1 - Math.pow(1 - g, 2.1), R = juRound(U, i, s), z = lerp(h.u.y, H.y - 4, smooth(g)), r0 = juNear(R.roll, 0); let o = { x: lerp(home.x, R.x, smooth(g)), y: lerp(home.y, R.y, e) - 26 * Math.sin(Math.PI * g) * (1 - g), roll: lerp(0, r0, smooth(g)) + (R.roll - r0), z, pose: g < 0.4 ? 'fling' : 'ring', k: g };
  if (g < 1) o.roll = lerp(0, r0, smooth(g)); else { p.turns = p.turns || 0; o.roll = R.roll; }
  if (d && s >= d.c) { const M = juHeld(H, d, s), q = smooth(clamp((s - d.c) / 0.16, 0, 1)), A = juRound(U, i, d.c); o = { x: M.x + (A.x - juHeld(H, d, d.c).x) * (1 - q), y: M.y + (A.y - juHeld(H, d, d.c).y) * (1 - q), roll: M.roll + (juNear(A.roll, M.roll) - juHeld(H, d, d.c).roll) * (1 - q), z: M.z, pose: 'held', k: (s - d.c) / (d.r - d.c) }; }
  return o;
}
// how they look as they go: knees up in the ring, stretched out at the end of her arm, tucked in to turn over, legs down again for the floor
const JU_LOOK = { fling: ['hurt', 0.8], ring: ['hop62t', 0.75], held: ['hurt', 0.9], tuck: ['hop62t', 1], open: ['hop', 0.9] };
function juFlyPose(v, a, h, R, t) {
  const s = View.dispTime(a, t) - a.t0, U = a.ju, P = h.art.poses, d = U.downs.find(q => q.p && q.p.h === h.u), W = juFlier(v, a, h, s);
  const mix = (n, k) => { if (!P[n] || k <= 0) return; const keep = R.p; R.p = poseMix(keep, P[n], k); for (const c in keep) if (!(c in R.p)) R.p[c] = keep[c]; };
  if (!W) { if (d && s >= d.L && s < d.L + 0.42 && !h.u.down && !(h.react && h.react.kind !== 'block' && t < h.react.t0 + 0.8)) { const w = s - d.L; mix('land62lo', 1 - smooth(clamp((w - 0.12) / 0.28, 0, 1))); R.dx = (R.dx || 0) - 9 * (1 - Math.pow(1 - clamp(w / 0.14, 0, 1), 2)) * (1 - smooth(clamp((w - 0.18) / 0.24, 0, 1))); } h.juW = null; return false; }
  const n = h.juLk || (h.juLk = { p: W.pose, was: null, t }); if (n.p !== W.pose) { n.was = n.p; n.p = W.pose; n.t = t; } const k = smooth(clamp((t - n.t) / 0.12, 0, 1)), L = JU_LOOK[W.pose]; if (n.was && k < 1) { mix(JU_LOOK[n.was][0], JU_LOOK[n.was][1] * (1 - k)); } mix(L[0], L[1] * (n.was ? k : 1));
  const p = R.p; p.fl = 0; p.piv = 24; p.roll = Math.round(W.roll / 5) * 5; R.dx = W.x - h.u.x; R.dz = h.u.y - W.z; R.dy = W.y + 24 - W.z; h.juW = W; return true;
}
function juObj(v, a, o, s) {          // { x, y, ang } or nothing (out of sight, or on its way to somebody)
  const U = a.ju, i = U.kicks.findIndex(k => k.o === o), k = U.kicks[i], fall = 0.62; if (s < JU.thr || a.done && s > U.E) return null;
  if (k && s < k.r) { const M = juMeet(v, a, i), q = 1 - (k.r - s) / fall; if (q < 0) return null; return { x: M.x + (1 - q) * (i % 2 ? 26 : -18), y: lerp(-70, M.y, Math.pow(q, 1.5)), ang: 520 * (1 - q) * (i % 2 ? 1 : -1) }; }
  if (s < U.D + 0.25 || !U.slot || !U.slot.has(o.n)) return null; const f = U.fin && U.fin.find(q => q.o === o); if (f && s >= f.r) return null;
  const S = juSlot(U.slot.get(o.n), U.n, s - U.D, U), in0 = smooth(clamp((s - U.D - 0.25 - 0.05 * (U.slot.get(o.n) % 5)) / 0.7, 0, 1)); let x = S.x, y = lerp(-80, S.y, in0), ang = S.f / D2R * 2 + o.n * 40;
  if (o.ju != null) { const k = clamp((s - o.ju) / 0.6, 0, 1), T = jgTrunkAt(v), w = smooth(k); x = lerp(T.x, S.x, w); y = lerp(T.y - 8, S.y, w) - 4 * 34 * k * (1 - k); }          // (one of the new ones, out of the trunk)
  // (when she jumps for the bar they go with her: the same ring, drawn in round her)
  const g = smooth(clamp((s - U.J - 0.1) / 0.8, 0, 1)); if (g > 0) { const c = { x: v.x, y: v.y + (v.lift || 0) - 30 }, f2 = S.f + Math.max(0, s - U.J) * 1.2, X = c.x + 40 * Math.sin(f2), Y = c.y - 36 * Math.cos(f2); x = lerp(x, X, g); y = lerp(y, Y, g); } return { x, y, ang };
}
FX_KINDS.juObjs = function (q, e, u0, dt) {
  const v = e.v, a = e.a, F = View.F; if (!F || F.act !== a) return; const s = View.dispTime(a, e.t0 + dt) - a.t0, U = a.ju; if (s > U.E) return;
  // a trail of light the way each of them has just been round
  if (U.slot && s > U.D + 0.5 && s < U.J + 0.3) for (const [k, i] of U.slot) { if (typeof k === 'string' && k[0] === 'm') continue; const h = typeof k === 'string', p = h && U.pops.find(z => 'h' + z.h.id === k); if (h && (!p || !p.o || p.gone || U.downs.some(d => d.p === p && s > d.c) || p.h.down || s < p.t + 0.5) || !h && !v.u.jgAir.some(o => o.n === k)) continue; const m = h ? 16 : 10, C = h ? ['#fff4d8', '#ffd890', '#f0a048'] : ['#ffd8cc', '#f45c70', '#b02848']; for (let j = 2; j < m; j++) { const S = juSlot(i, U.n, s - U.D - j * 0.022, U); if (S.y < 0) continue; const z = j / m; if (jgH(Math.round(S.x), Math.round(S.y), 5) < z * 0.7) continue; jgPx(q, S.x, S.y, C[Math.min(2, Math.floor(z * 3))], 0.85 - z * 0.7, z < 0.4 ? 2 : 1); } }
  for (const o of v.u.jgAir) { if (o.k === 'hero') continue; const P = juObj(v, a, o, s), r = jgRec(v, o); if (!P) continue; r.x = P.x; r.y = P.y; r.ang = P.ang; if (o.k === 'torch') for (let j = 0; j < 5; j++) jgPx(q, P.x + Math.cos(P.ang * D2R) * 9 + (jgH(j, Math.floor(s * 20), 1) - 0.5) * 5, P.y + Math.sin(P.ang * D2R) * 9 - j * 2.6, ['#ffd860', '#ff8a28', '#c03818'][Math.floor(j / 2)], 0.8 - j * 0.12); jgShow(q, o.k, P.x, P.y, P.ang, { f: o.k === 'torch' ? Math.floor(s * 14 + o.n) % 2 : o.k === 'brolly' ? 1 : 0 }); }
};

// THE SLING: a ribbon off their feet all the way round her and away over the top, in their own colours, turning over as it goes
const JU_THEIRS = { hero: ['#fff0c8', '#ff9a48', '#d8482c', '#7c1c24'], mage: ['#ffffff', '#ffb8c4', '#e0708c', '#7c3050'], duelist: ['#f0e4ff', '#a884f0', '#6448b8', '#30205c'], archer: ['#f4ffe0', '#a8e060', '#4c9848', '#1c4830'], healer: ['#fffbe0', '#ffe080', '#d8a040', '#7c5020'] };
FX_KINDS.juSling = function (q, e, u, dt) {
  const v = e.v, a = e.a, F = View.F, h = e.h, d = e.d; if (!F || F.act !== a) return; const s = View.dispTime(a, e.t0 + dt) - a.t0, U = a.ju, C = JU_THEIRS[h.u.kind] || JU_THEIRS.hero, N = 40, g = 0.0105; let was = null;
  for (let i = 0; i < N; i++) {
    const x = Math.min(s, d.L - 0.12) - i * g - Math.max(0, s - d.L + 0.12) * 1.6; if (x < d.c - 0.2 || x > s) break; const W = juFlier(v, a, h, x); if (!W) break; const th = (W.roll + 90) * D2R, z = i / N, Q = { x: W.x + 19 * Math.cos(th), y: W.y + 19 * Math.sin(th) }, tw = Math.sin(x * 17 + e.seed), b = Math.max(1, (1.6 + 4.4 * Math.abs(tw)) * (1 - z * 0.8)), c = tw > 0 ? (z < 0.18 ? C[0] : z < 0.5 ? C[1] : C[2]) : z < 0.4 ? C[2] : C[3];
    if (was) { const L = Math.max(1, Math.hypot(Q.x - was.x, Q.y - was.y)); if (L < 46) for (let j = 0; j < L; j++) { const X = lerp(was.x, Q.x, j / L), Y = lerp(was.y, Q.y, j / L); if (z > 0.6 && jgH(Math.round(X), Math.round(Y), 4) < (z - 0.6) * 2.4) continue; q.globalAlpha = 1; q.fillStyle = c; q.fillRect(Math.round(X), Math.round(Y - b / 2), 2, Math.ceil(b)); } } was = Q;
  } q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the ribbon she leaves in the air: coral on one side, cream on the other, turning over as it goes
FX_KINDS.juRibbon = function (q, e, u, dt) {
  const v = e.v, a = e.a, F = View.F; if (!F || F.act !== a) return; const s = View.dispTime(a, e.t0 + dt) - a.t0, U = a.ju, H = jgHome(v), W = juPts(v, a), N = 46, d = 0.013; if (a.done && s > U.E + 0.45) return; let was = null;
  for (let i = 0; i < N; i++) {
    const x = s - i * d; if (x < JU.leap + 0.05 || x > U.C - 0.1 && x < U.J + 0.4) { was = null; continue; } const P = juWhere(v, a, Math.min(x, U.E - 0.001), -1, null); if (!P) { was = null; continue; } const z = i / N, wv = 6 * z * Math.sin(x * 15), y0 = P.up > 2 ? 24 : 15, Q = { x: P.x + wv * 0.5, y: H.y + P.gy - P.up - y0 + wv + 9 * z * z }, tw = Math.sin(x * 11), h = Math.max(1, Math.abs(tw) * 5 * (1 - z * 0.75)), C = tw > 0 ? (z < 0.3 ? '#ff8c98' : z < 0.65 ? '#f45c70' : '#a02848') : z < 0.3 ? '#ffffff' : z < 0.65 ? '#fbf2e4' : '#cfa8a0';
    if (was) { const L = Math.max(1, Math.hypot(Q.x - was.x, Q.y - was.y)); if (L < 40) for (let j = 0; j < L; j++) { const X = lerp(was.x, Q.x, j / L), Y = lerp(was.y, Q.y, j / L); if (z > 0.55 && jgH(Math.round(X), Math.round(Y), 2) < (z - 0.55) * 2) continue; q.globalAlpha = 1; q.fillStyle = C; q.fillRect(Math.round(X), Math.round(Y - h / 2), 2, Math.ceil(h)); } } was = Q;
  } q.globalAlpha = 1;
};
// what a kick leaves: a short bright fan of straight strokes the way it went, and the edge of the foot's own arc
FX_KINDS.juKick = function (q, e, u, dt) {
  const n = 7, g = easeOut(clamp(dt / 0.07, 0, 1)), a = 1 - smooth(clamp((u - 0.4) / 0.6, 0, 1)); for (let i = 0; i < n; i++) { const an = e.ang + (i - 3) * 0.2, L = (i % 2 ? 13 : 22) * g, r0 = 6 + 20 * smooth(u); for (let j = 0; j < L * (1 - u * 0.6); j++) jgPx(q, e.x + Math.cos(an) * (r0 + j), e.y + Math.sin(an) * (r0 + j), j < 3 ? '#ffffff' : i % 2 ? '#ffb4ac' : '#ffeca8', a, j < L * 0.4 ? 2 : 1); }
  for (let i = -9; i <= 9; i++) { const an = e.ang + i * 0.11, r = 11 + 9 * g, w = 3 - Math.abs(i) / 4; for (let j = 0; j < w; j++) jgPx(q, e.x + Math.cos(an) * (r - j), e.y + Math.sin(an) * (r - j), j ? '#f45c70' : '#ffffff', a, 1); }
};
// THE FLOOR OF THE RING: a sunburst of coral and cream under all of them as it lands, thrown out from her feet
FX_KINDS.juFloor = function (q, e, u, dt) {
  const g = easeOut(clamp(dt / 0.16, 0, 1)), R = e.R * g, fade = smooth(clamp((u - 0.45) / 0.55, 0, 1)), r0 = 14 + (R - 14) * smooth(clamp((dt - 0.1) / 0.55, 0, 1)) * 0.8, n = 14; for (let y = -Math.ceil(R * 0.3); y <= R * 0.3; y++) for (let x = -Math.ceil(R); x <= R; x++) {
    const Y = y / 0.3, r = Math.hypot(x, Y); if (r > R || r < r0) continue; const k = (Math.atan2(Y, x) / TAU + 1) * n, w = Math.floor(k) % 2, f = k - Math.floor(k); if (w && f > 0.08 && f < 0.92) { if (r < R - 3) continue; } const X = Math.round(e.x + x), Z = Math.round(e.y + y); if (jgH(X, Z, 9) < fade) continue; const rim = r > R - 3; q.globalAlpha = rim ? 1 : 0.8; q.fillStyle = rim ? '#ffe4dc' : w ? '#ffb4ac' : r > R * 0.72 ? '#c02c50' : (x + Z) % 2 ? '#8c1c38' : '#6a1430'; q.fillRect(X, Z, 1, 1);
  } q.globalAlpha = 1;
};
// ribbons out of the trunk under her feet, up and over and down
FX_KINDS.juRibs = function (q, e, u, dt) {
  const n = 9; for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (i - (n - 1) / 2) * 0.27, sp = 190 + 60 * jgH(i, e.seed, 2), C = [['#ff8c98', '#f45c70', '#a02848'], ['#ffffff', '#fbf2e4', '#cfa8a0'], ['#ffeca8', '#f0c048', '#a87830']][i % 3], a = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)); for (let j = 0; j < 40; j++) { const d = dt - j * 0.009; if (d <= 0) break; const S = (1 - Math.exp(-d * 3.4)) / 3.4, x = e.x + Math.cos(an) * sp * S, y = e.y + Math.sin(an) * sp * S + 62 * d * d + 2 * Math.sin(j * 0.4 + dt * 8 + i), tw = Math.sin(j * 0.34 + dt * 6 + i), h = Math.max(1, Math.round(Math.abs(tw) * 3.4)); if (y > e.fy + 3) continue; q.globalAlpha = a; q.fillStyle = tw > 0 ? C[j < 14 ? 0 : 1] : C[2]; q.fillRect(Math.round(x), Math.round(y), 2, h); } } q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the tent: nothing but lamps on strings, from one place high over the road
const JU_TENT = [-60, 48, 158, 258, 442, 542, 652, 760], JU_COL = ['#ffe8b0', '#ff8c98', '#ffc860'], JU_COD = ['#b88828', '#a02848', '#b86820'];
let JU_LAMPS = null;
function juLamps() {
  if (JU_LAMPS) return JU_LAMPS; const A = { x: 350, y: -6 }, L = [], S = (x, u) => ({ x: lerp(A.x, x, u), y: lerp(A.y, 190, u) + 4 * 15 * u * (1 - u) }); JU_TENT.forEach((x, i) => { const n = 26; for (let j = 1; j <= n; j++) { const p = S(x, j / n); L.push({ x: p.x, y: p.y, u: j / n, s: i, c: (i + j) % 3, o: Math.abs(i - 3.5) }); } });
  for (const u of [0.5, 0.86]) for (let i = 0; i < JU_TENT.length - 1; i++) { const a = S(JU_TENT[i], u), b = S(JU_TENT[i + 1], u), n = Math.round(Math.abs(b.x - a.x) / 9); for (let j = 1; j < n; j++) L.push({ x: lerp(a.x, b.x, j / n), y: lerp(a.y, b.y, j / n) + 4 * (u > 0.6 ? 12 : 8) * (j / n) * (1 - j / n), u, s: i, c: j % 3, o: Math.abs(i - 3) + 1, sw: true }); }
  L.forEach((p, i) => { p.h = jgH(i, 3, 1); p.g = jgH(i, 7, 2); p.fy = 200 + 34 * p.g; }); return (JU_LAMPS = L);
}
function juTentDraw(q, v, t) {
  const T = v.juTn; if (!T || T.F !== View.F || t > T.end) return; const s = t - T.t0, f = T.fall == null ? -1 : t - T.fall, spin = T.spin == null ? 2.2 : 2.2 + 3.4 * smooth(clamp((t - T.spin) / 1.5, 0, 1)); q.globalAlpha = 1;
  // (every string swings when something heavy happens under it, the wave of it running down from the top; and leans with her when she's on the bar)
  const W = (T.wave || []).filter(w => t >= w.t && t < w.t + 1.6), lean = T.a && View.F.act === T.a ? (() => { const S = View.dispTime(T.a, t) - T.a.t0, U = T.a.ju; return S > U.r0 && S < U.E ? juTheta(U, S) * 0.16 * smooth(clamp((S - U.J - 0.3) / 0.6, 0, 1)) : 0; })() : 0;
  for (const p of juLamps()) {
    const on = s - 0.12 - p.o * 0.17 - p.u * 0.42; if (on < -0.25) continue; let x = p.x, y = p.y, a = 1; for (const q0 of W) { const z = t - q0.t - p.u * 0.16; if (z > 0) { const m = q0.k * Math.exp(-z * 3) * Math.sin(z * 13) * (0.3 + p.u * (p.sw ? 1.2 : 0.8)); y += m; x += m * 0.5 * (p.s < 4 ? -1 : 1); } } x += lean * p.u * 6 * (0.6 + p.g * 0.4); const w = f < 0 ? 0 : f - 0.05 - (1 - p.u) * 0.28 - p.h * 0.18;
    if (w > 0) { const y0 = p.y, g = 430, d = Math.sqrt(2 * Math.max(1, p.fy - y0) / g); x += (p.g - 0.5) * 46 * Math.min(w, d + 0.3); if (w < d) y = y0 + g / 2 * w * w; else { const b = w - d, T2 = 0.3; y = b < T2 ? p.fy - 4 * 9 * (b / T2) * (1 - b / T2) : p.fy; a = 1 - smooth(clamp((b - 0.25) / 0.6, 0, 1)); } if (a <= 0) continue; }
    const lit = on > 0, tw = lit ? 0.5 + 0.5 * Math.sin((p.u * 13 - t * spin * 2 + p.s) * 1.0) : 0, fl = lit ? Math.max(0, 1 - on / 0.18) : 0, X = Math.round(x), Y = Math.round(y);
    if (f < 0.05 + (1 - p.u) * 0.28) { q.globalAlpha = 0.5; q.fillStyle = '#3a2438'; q.fillRect(X - 3, Y - 1, 7, 1); } if (!lit) { q.globalAlpha = 0.7; q.fillStyle = '#4a3044'; q.fillRect(X, Y, 2, 2); continue; }
    q.globalAlpha = a * (0.16 + 0.2 * tw + 0.4 * fl); q.fillStyle = JU_COL[p.c]; q.fillRect(X - 2, Y, 6, 2); q.fillRect(X, Y - 2, 2, 6); q.globalAlpha = a; q.fillStyle = tw > 0.42 || fl > 0.2 || w > 0 ? JU_COL[p.c] : JU_COD[p.c]; q.fillRect(X, Y, 2, 2); if (tw > 0.86 || fl > 0.4) { q.fillStyle = '#ffffff'; q.fillRect(X, Y, 1, 1); }
    if (w > 0 && w < 0.5) for (let j = 1; j < 5; j++) jgPx(q, X, Y - j * 3, JU_COL[p.c], a * (0.5 - j * 0.1));
  } q.globalAlpha = 1;
}
// one lamp that goes where she goes: a beam from high up, and the light of it on the ground
function juBeamDraw(q, v, t) {
  const T = v.juTn; if (!T || T.F !== View.F || t > T.end) return; const a = T.a, s = t - T.t0, k = smooth(clamp((s - 0.15) / 0.4, 0, 1)) * (T.fall == null ? 1 : 1 - smooth(clamp((t - T.fall - 1.2) / 0.8, 0, 1))); if (k <= 0) return; const U = a.ju, live = View.F.act === a, S = live ? View.dispTime(a, t) - a.t0 : 99, ring = juW(S, U.C - 0.2, U.J, 0.6, 0.5), G = T.sp || (T.sp = { x: v.x, w: 26, t });
  const d = clamp(t - G.t, 0, 0.1), e = 1 - Math.exp(-d * 9); G.t = t; G.x += (lerp(v.x, JU_RING.x, ring) - G.x) * e; G.w += (lerp((v.lift || 0) < -30 ? 34 : 25, 74, ring) - G.w) * e; const x1 = G.x, y1 = v.y + 2, x0 = lerp(x1, 350, 0.55), y0 = -30; q.fillStyle = '#ffe8c0';
  for (let y = y0; y < y1; y += 2) { const u = (y - y0) / (y1 - y0), x = lerp(x0, x1, u), w = lerp(5, G.w, u); q.globalAlpha = k * 0.05; q.fillRect(Math.round(x - w), y, Math.round(w * 2), 2); q.globalAlpha = k * 0.05; q.fillRect(Math.round(x - w * 0.62), y, Math.round(w * 1.24), 2); }
  for (let y = -Math.ceil(G.w * 0.24); y <= G.w * 0.24; y++) { const w = G.w * Math.sqrt(Math.max(0, 1 - Math.pow(y / (G.w * 0.24), 2))); q.globalAlpha = k * 0.16; q.fillRect(Math.round(x1 - w), Math.round(y1 + y), Math.round(w * 2), 1); q.globalAlpha = k * 0.1; q.fillRect(Math.round(x1 - w * 0.6), Math.round(y1 + y), Math.round(w * 1.2), 1); } q.globalAlpha = 1;
}
// the trapeze: two ropes and a bar, let down out of the dark
function juBarDraw(q, v, t) {
  const T = v.juTn; if (!T || T.F !== View.F || View.F.act !== T.a) return; const a = T.a, U = a.ju, s = View.dispTime(a, t) - a.t0; if (s < U.r0 - 0.25 || s > U.E + 1.4) return; const B = juBar(U, s), c = Math.cos(B.th), n = Math.sin(B.th), W = 11;
  for (const d of [-1, 1]) { const x0 = JU_BAR.x + d * W * 0.7, x1 = B.x + d * W * c, y1 = B.y - d * W * n * 0.5, L = Math.ceil(Math.hypot(x1 - x0, y1 - JU_BAR.y)); for (let i = 0; i < L; i++) { const x = lerp(x0, x1, i / L), y = lerp(JU_BAR.y, y1, i / L); jgPx(q, x, y, i % 5 < 3 ? '#fbf2e4' : '#b89888'); } }
  for (let i = -W - 2; i <= W + 2; i++) { const x = B.x + i * c, y = B.y - i * n * 0.5; jgPx(q, x, y, Math.abs(i) > W - 2 ? '#f0c048' : '#f45c70', 1, 2); jgPx(q, x, y + 2, '#6a1430', 1, 1); }
}

// ---------------------------------------------------------------- the trunk: at home until she jumps off it, then up, and down in front of them
{
  const td0 = jgTrunkDraw; jgTrunkDraw = function (q, v, t) {
    const T = v.juTn, a = T && T.F === View.F && View.F.act === T.a ? T.a : null; if (!a) return td0(q, v, t); const U = a.ju, C = jgClock(v, a, t), P = juPts(v, a), H = jgHome(v), up = U.J + 0.45; if (C.s < up || a.done && a.lastL - a.t0 < U.E - 0.05) return td0(q, v, t);
    if (C.w >= 0 || C.s >= U.E) { const w = Math.max(0, C.w), W = juWhere(v, a, C.s, Math.min(w, JU_TAIL.hop - 0.001), null), f = w < 0.1 ? 0 : w < 0.5 ? 1 : 0, sq = w < 0.07 ? 2 : 0; for (let i = -13; i <= 13; i++) jgPx(q, W.x + i, H.y + W.gy, '#05040a', 0.35); jgShow(q, 'trunk', W.x, H.y + W.gy - 11 + sq, 0, { f: w < JU_TAIL.ride ? f : 0 }); }
  };
}

// ---------------------------------------------------------------- the camera, the dark and the slow moments
function juShot(a, v, s) {
  const U = a.ju, P = juPts(v, a), H = jgHome(v), w = [320, 180, 1], L = [[0, null], [0.8, [H.x - 14, H.y - 40, 1.75]], [JU.thr - 0.05, [H.x - 14, H.y - 42, 1.8]], [JU.thr + 0.5, [H.x - 44, 196, 1.12]], [JU.leap - 0.35, [H.x - 24, H.y - 56, 1.5]], [JU.leap - 0.05, [H.x - 24, H.y - 56, 1.52]], [JU.k0 + 0.1, [344, 186, 1.12]], [U.land - 0.15, [296, 188, 1.12]], [U.land + 0.28, [P.XL + 46, H.y - 34, 1.75]], [U.D - 0.05, [P.XL + 48, H.y - 34, 1.8]], [U.D + 0.5, [300, 184, 1.06]], [U.C + 0.1, [330, 176, 1.03]], [U.C + 0.6, [346, 172, 1.15]], ...U.downs.flatMap((d, j) => [[d.c, [j ? 326 : 348, 176, j ? 1.09 : 1.17]], [d.r - 0.04, [336, 182, 1.12]], [d.r + 0.13, [312, 177, 1.05]]]), [U.J - 0.1, [312, 180, 1.04]], [U.J + 0.1, w], [U.G - 0.1, [358, 177, 1.1]], [U.G + JU.per / 2, [294, 176, 1.12]], [U.X - 0.05, [356, 175, 1.11]], [U.X + 0.14, [326, 176, 1.03]], [U.X + 0.3, w], [U.E + 0.2, w], [U.E + 0.62, [P.X1 + 26, H.y + P.G1 - 44, 1.5]], [U.E + 0.95, [P.X1 + 30, H.y + P.G1 - 44, 1.52]], [U.E + 1.6, [H.x - 34, H.y - 46, 1.4]], [U.E + JU.volley - 0.1, [H.x - 30, H.y - 44, 1.5]], [U.E + JU.volley + 0.3, [338, H.y - 60, 1.16]], [99, [338, H.y - 60, 1.16]]];
  let i = 0; while (i < L.length - 2 && s > L[i + 1][0]) i++; const A = L[i][1], B = L[i + 1][1], k = smooth(clamp((s - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1)); return A ? { x: lerp(A[0], B[0], k), y: lerp(A[1], B[1], k), z: lerp(A[2], B[2], k), k: 1 } : { x: B[0], y: B[1], z: B[2], k };
}
{
  const c0 = ART.juggler.cineCam, d0 = ART.juggler.cineDark, r0 = View.rate0, red = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
  ART.juggler.cineCam = function (V, a, t, c) {
    if (!juIs(a)) return c0.apply(this, arguments); const v = V.of(a.actor), s = V.dispTime(a, t) - a.t0; if (a.done && a.lastL - a.t0 < a.ju.E - 0.05) return null; const end = a.done && isFinite(a.endT) ? smooth(clamp((a.endT - 0.05 - t) / 0.5, 0, 1)) : 1; if (red()) { const k = juW(s, 0.2, a.ju.E + 0.6, 0.6, 0.6); return { x: lerp(c.x, 320, k), y: lerp(c.y, 180, k), z: lerp(c.z, 1, k) }; } const S = juShot(a, v, s), k = S.k * end; return { x: lerp(c.x, S.x, k), y: lerp(c.y, S.y, k), z: lerp(c.z, S.z, k) };
  };
  ART.juggler.cineDark = function (V, a, t) { if (!juIs(a)) return d0 ? d0.apply(this, arguments) || 0 : 0; const s = V.dispTime(a, t) - a.t0, U = a.ju; return 0.5 * juW(s, 0.1, U.E + 0.4, 0.7, 0.9) + 0.14 * juW(s, U.J, U.E - 0.03, 0.8, 0.05); };
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act; if (!juIs(a) || red()) return r; const s = t - a.t0, U = a.ju, w = a.done ? t - a.lastL : -1; let k = lerp(1, 0.62, juW(s, U.C + 0.75, U.r0 - 0.5, 0.2, 0.2)); if (w >= 0 && s > U.E - 0.1) k = Math.min(k, lerp(1, 0.3, juW(w, 0.01, 0.12, 0.02, 0.16))); if (U.vt) k = Math.min(k, lerp(1, 0.34, juW(t, U.vt - JU.vhit + 0.03, U.vt - 0.3, 0.05, 0.1)), lerp(1, 0.3, juW(t, U.vt + 0.01, U.vt + 0.1, 0.02, 0.16))); return r * k;
  };
}

// ---------------------------------------------------------------- what is seen and heard as it goes
{
  const fx0 = ART.juggler.actFx; ART.juggler.actFx = function (V, a, t, due, dir) {
    if (!juIs(a)) return fx0.apply(this, arguments); const v = V.of(a.actor); if (!v || !v.jgR) return; const U = a.ju, T0 = a.t0, P = juPts(v, a), H = jgHome(v), F = V.F, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), early = a.done && a.lastL - a.t0 < U.E - 0.05, on = (k, s) => !early && due(k, T0 + s), clap = (s, n) => { if (F.jgSeats) { v.jgClap = T0 + s; play('jgClaps', T0 + s, { n: n || 5, short: true }); } };
    const wave = (at, k) => { if (v.juTn && v.juTn.a === a) { (v.juTn.wave = (v.juTn.wave || []).filter(w => w.t > t - 2)).push({ t: T0 + at, k }); } };
    // the bow, the lamps, and everything up
    if (on('b', 0.1)) { v.juTn = { F, a, t0: T0 + 0.1, end: T0 + U.E + 9 }; if (!F.juProps) { F.juProps = true; const far = 1e7; V.props.push({ F, t0: -1, t1: far, y: () => -20, draw: (q, T) => { juTentDraw(q, v, T); juBeamDraw(q, v, T); } }, { F, t0: -1, t1: far, y: () => v.u.y - 70, draw: (q, T) => juBarDraw(q, v, T) }); } play('jgBells', T0 + 0.3); play('juDrum', T0 + 0.5, { d: JU.thr - 0.5 }); for (let i = 0; i < 8; i++) play('juLamp', T0 + 0.22 + i * 0.13, { i }); }
    if (on('th', JU.thr)) { play('jgBurst', T0 + JU.thr); play('juCym', T0 + JU.thr); v.jgWait = a.endT === Infinity ? 1e9 : a.endT; for (const o of v.u.jgAir) { const r = jgRec(v, o); if (o.k === 'hero' || r.x == null) continue; Fx.kind('jgHigh', { k: o.k, x0: r.x, y0: r.y, x1: r.x + (jgH(o.n, 1, 1) - 0.5) * 60, y1: -110, up: 0, t0: T0 + JU.thr, life: 0.5 }); r.x = null; } Fx.kind('jgHands', { x: v.x, y: v.y - 60, t0: T0 + JU.thr, life: 0.3 }); V.shake = { t0: T0 + JU.thr, amp: 3, len: 0.2, down: true }; Fx.kind('juObjs', { v, a, t0: T0 + JU.thr, life: U.E - JU.thr }); }
    // the stairs
    if (on('lp', JU.leap)) { play('jgSwish', T0 + JU.leap); play('jgHop', T0 + JU.leap, { d: 0.9 }); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 7, t0: T0 + JU.leap }); Fx.dust({ x: v.x, y: v.y, dir: -1, n: 7, t0: T0 + JU.leap }); Fx.kind('juRibbon', { v, a, floor: true, t0: T0 + JU.leap, life: U.E - JU.leap + 0.6 }); }
    U.kicks.forEach((k, i) => { if (!on('k' + i, k.r)) return; const M = juMeet(v, a, i), g = k.g, c = jgCont(g), b = a.blows.find(q => q.jgO === k.o && Math.abs(q.jgR - T0 - k.r) < 0.01 && !q.jgHalf) || {}, last = k.o.k === 'chair' ? a.blows.find(q => q.jgO === k.o && q.jgHalf) || b : b, fly = (last.L || T0 + k.r + 1) - T0 - k.r, r = jgRec(v, k.o), e = Fx.kind('jgFly', { jgF: true, b: last, g, k: k.o.k, x0: M.x, y0: M.y, x1: c.x + 5, y1: c.y + (k.o.k === 'ball' ? -3 : 0), fly, t0: T0 + k.r, life: fly + 0.12 }); b.jgE = last.jgE = e; r.fly = { end: T0 + k.r + fly + 0.13, e }; r.go = null; Fx.kind('juKick', { x: M.x, y: M.y, ang: Math.atan2(c.y - M.y, c.x - M.x), t0: T0 + k.r, life: 0.26 }); wave(k.r, 1.6); play('jgKick', T0 + k.r); play('juUp', T0 + k.r, { i }); play('jgSwish', T0 + k.r - 0.12); V.shake = { t0: T0 + k.r, amp: 1.6, dir: -1, len: 0.1 };
      const s = { ball: 'jgLob', knife: 'jgZip', plate: 'jgWhirr', chair: 'jgTumble' }[k.o.k]; if (s) play(s, T0 + k.r, { d: fly }); if (k.o.k === 'torch') for (let x = 0; x < fly - 0.1; x += 0.25) play('jgFwoom', T0 + k.r + x); if (k.o.k === 'iron') play('jgWhistle', T0 + k.r + 0.35, { d: fly - 0.35 }); if (k.o.k === 'brolly') { play('jgFwump', T0 + k.r + 0.4); play('jgSnap', T0 + k.r + fly - JG_SNAP); } if (k.o.k === 'plate') play('jgWhirr', T0 + k.r + fly - 0.5, { d: 0.5, near: true }); });
    if (on('ld', U.land)) { wave(U.land, 4); play('jgStomp', T0 + U.land); play('jgSkid', T0 + U.land + 0.02); for (const d of [1, -1]) Fx.dust({ x: P.XL, y: H.y, dir: d, n: 9, t0: T0 + U.land }); V.shake = { t0: T0 + U.land, amp: 3, len: 0.2, down: true }; clap(U.land + 0.1, 4); }
    // back through them
    if (on('rn', U.D)) { play('jgSwish', T0 + U.D); play('jgBells', T0 + U.D + 0.05); Fx.dust({ x: P.XL, y: H.y, dir: -1, n: 9, t0: T0 + U.D }); if (v.juTn) v.juTn.spin = T0 + U.D; }
    U.pops.forEach((p, i) => { if (!on('p' + i, p.t) || p.h.down) return; wave(p.t, 3.2); play('juUp', T0 + p.t, { i: 5 + i }); play('jgFwump', T0 + p.t); play('jgSwish', T0 + p.t - 0.05); Fx.kind('juKick', { x: p.h.x, y: p.h.y - 16, ang: -Math.PI / 2, t0: T0 + p.t, life: 0.3 }); for (const d of [1, -1]) Fx.dust({ x: p.h.x, y: p.h.y, dir: d, n: 6, t0: T0 + p.t }); V.shake = { t0: T0 + p.t, amp: 2.4, len: 0.14, down: true }; });
    if (on('cn', U.C)) { play('jgSkid', T0 + U.C - 0.05); Fx.dust({ x: JU_RING.x, y: H.y, dir: 1, n: 8, t0: T0 + U.C }); play('juTurnS', T0 + U.C, { d: U.J - U.C }); clap(U.C + 0.3, 8); if (F.jgSeats) play('jgGasp', T0 + U.C + 0.2); }
    // down with them
    U.downs.forEach((d, i) => { if (on('c' + i, d.c) && d.p && !d.p.h.down) { const h = V.of(d.p.h); play('jgPat', T0 + d.c); for (let x = 0; x < d.n + 0.3; x++) play('jgSwish', T0 + lerp(d.c, d.r, Math.sqrt((x + 0.4) / (d.n + 0.5)))); if (h) Fx.kind('juSling', { v, a, h, d, seed: i * 2, t0: T0 + d.c, life: d.L - d.c + 0.3 }); } if (!on('d' + i, d.r)) return; wave(d.r, 3 + i); play('juThrow', T0 + d.r); play('jgWhistle', T0 + d.r + 0.12, { d: JU.fly - 0.14, low: true }); V.shake = { t0: T0 + d.r, amp: 2.2, dir: -1, len: 0.12 }; Fx.kind('jgHands', { x: v.x - 12, y: v.y - 40, t0: T0 + d.r, life: 0.24 }); });
    // off the trunk to the bar
    if (on('jp', U.J)) { play('jgSwish', T0 + U.J); play('jgPat', T0 + U.J + 0.2); play('juDrum', T0 + U.J + 0.4, { d: U.E - U.J - 0.45 }); }
    if (on('ju', U.J + 0.45)) { const t1 = T0 + U.J + 0.45; play('jgWood', t1); play('jgBoing', t1, { i: 3 }); Fx.kind('jgHigh', { k: 'trunk', x0: P.TX, y0: H.y - 11, x1: P.TX + 26, y1: -120, up: 0, t0: t1, life: 0.7 }); for (const d of [1, -1]) Fx.dust({ x: P.TX, y: H.y, dir: d, n: 8, t0: t1 }); }
    if (on('gr', U.G)) { play('juSwing', T0 + U.G, { d: JU.per / 2 }); play('juSwing', T0 + U.G + JU.per / 2, { d: JU.per / 2 }); wave(U.G, 5); play('jgRung', T0 + U.G, { i: 5 }); if (F.jgSeats) play('jgGasp', T0 + U.G); juSwingKeys(a); }
    (U.fin || []).forEach((q, i) => { if (!on('f' + i, q.r)) return; const g = q.b.tgt || a.target, c = jgCont(g), h = i % 2 ? v.jgL : v.jgR, r = jgRec(v, q.o), T = T0 + q.r, e = q.e = Fx.kind('jgFly', { jgF: true, b: q.b, g, k: q.o.k, x0: h.x, y0: h.y, x1: c.x + 5, y1: c.y - (i % 3) * 4, fly: q.fly, t0: T, life: q.fly + 0.02, o0: r.x != null ? { x: r.x - h.x, y: r.y - h.y } : null }); r.fly = { end: T + q.fly + 0.1, e }; play('juThrow', T, { i }); play('jgFlick', T); const s = { ball: 'jgLob', knife: 'jgZip', plate: 'jgWhirr', chair: 'jgTumble' }[q.o.k]; if (s) play(s, T, { d: q.fly }); if (q.o.k === 'iron') play('jgWhistle', T + 0.35, { d: q.fly - 0.35 }); if (q.o.k === 'brolly') play('jgSnap', T + q.fly - JG_SNAP); });
    if (on('tk', U.E - 1.5)) { Fx.kind('jgFly', { jgF: true, k: 'trunk', x0: P.X1 + 60, y0: -90, x1: P.X1, y1: H.y + P.G1 - 5, fly: 1.5, way: 'sky', t0: T0 + U.E - 1.5, life: 1.5 }); play('jgWhistle', T0 + U.E - 1.4, { d: 1.35, low: true }); }
    if (on('of', U.X)) { play('jgSwish', T0 + U.X); play('jgHop', T0 + U.X, { d: 1.2 }); }
    if (a.done && !early) {
      const E = a.lastL; if (due('td', E + 0.3)) { play('jgTada', E + 0.3); v.jgClap = E + 0.3; play('jgClaps', E + 0.35, { n: 12 }); } if (due('rd', E + JU_TAIL.ride)) { play('jgScrape', E + JU_TAIL.ride); Fx.dust({ x: P.X1, y: H.y + P.G1, dir: -1, n: 7, t0: E + JU_TAIL.ride }); } if (due('hm', E + JU_TAIL.hop + 0.3)) play('jgPat', E + JU_TAIL.hop + 0.3); if (due('bw', E + JU.volley - 0.3)) play('jgBells', E + JU.volley - 0.3);
    }
  };
  const on0 = View.on; View.on = function (e) {
    const F = this.F, a = F && F.act, J = F && F.jgOn && juIs(a) ? jgVis() : null, t = e.t;
    if (J && e.type === 'jgFall') for (const o of e.list || []) { const r = jgRec(J, o); r.x = J.x + (jgH(o.n, 1, 1) - 0.5) * 90; r.y = -40 - 50 * jgH(o.n, 2, 1); r.gone = false; }
    if (J && e.type === 'jgVolley') {          // (all of them at once: each in their own way, and what they had goes with it)
      const T = t + 0.2, L = new Set(e.list.map(q => q.h)); for (const h of L) { const w = this.of(h); if (w) w.react = { kind: 'pc', t0: t - 0.1, dist: 0, up: -14, z: 0 }; } this.lights.push({ x: J.x, y: J.y - 30, r: 40, col: [255, 220, 170], a: 0.3, t0: t, life: 0.5, grow: true });
      e.list.forEach((q, i) => { const w = this.of(q.h); if (!w) return; const K = jgKeep(w), k = q.o.k; Fx.kind('jgToss', { k, x0: w.x + K.x, y0: w.y + K.y - 8, x1: J.u.x - 2, y1: J.u.y - 27 - jgLineNow(), up: 12 + (i % 3) * 12, t0: T, life: JU.vhit - 0.2 }); Sfx.play('jgThrow', T - t); q.o.got = null; }); return on0.call(this, { type: 'none', t });
    }
    if (J && e.type === 'juHit') { this.shake = { t0: t, amp: 4 + Math.min(5, e.n * 1.5), dir: 1, len: 0.3 }; Fx.kind('jgConfetti', { x: J.u.x, y: J.u.y - 44, fy: J.u.y + 4, seed: 9, n: 18 + 6 * e.n, wide: 2.4, t0: t, life: 1.5 }); if (F.jgSeats) Sfx.play('jgGasp', 0.05); }
    const nL = J ? this.lights.length : 0, r = on0.call(this, e); if (!J) return r;
    if (e.type === 'land' && e.act === a && e.blow && e.blow.def.jg === 'all') {
      const b = e.blow, U = a.ju, g = b.struckU || a.target, P = juPts(J, a), H = jgHome(J), c = jgCont(g); for (const q of U.fin || []) if (q.b === b) { if (q.e) q.e.gone = Math.max(0, t - q.e.t0); if (q.how !== 'caught') Fx.kind('jgHigh', { k: q.o.k, x0: c.x + 4, y0: c.y, x1: c.x + (jgH(q.o.n, 2, 2) - 0.35) * 190, y1: -100, up: 0, t0: t + 0.02, life: 0.75 }); }
      if (U.boom) this.lights.length = Math.min(this.lights.length, nL);          // (all blocked at once: one flash of light between them)
      if (!U.boom) { U.boom = true; const X = P.X1, Y = H.y + P.G1, hs = U.pops.map(q => q.h), mx = (X + hs.reduce((s, h) => s + h.x, 0) / Math.max(1, hs.length)) / 2; Fx.kind('juFloor', { x: mx + 6, y: Y + 1, R: 112, floor: true, t0: t, life: 0.75 }); Fx.kind('juRibs', { x: X, y: Y - 20, fy: Y + 6, seed: 4, floor: true, t0: t + 0.02, life: 1.5 }); if (J.juTn) J.juTn.fall = t + 0.06; this.shake = { t0: t, amp: 9, down: true, len: 0.5 }; this.punch = { t0: t, amp: 0.1, x: mx, y: Y - 30 }; for (const d of [1, -1]) for (let i = 0; i < 2; i++) Fx.dust({ x: X + d * 10 * i, y: Y, dir: d, n: 10, t0: t + i * 0.03 }); Sfx.play('jgBoom', 0); Sfx.play('jgCrash', 0.02); Sfx.play('juCym', 0, { big: true }); Sfx.play('juGlass', 0.2); }
    }
    if (e.type === 'actEnd' && e.act === a && J.juTn) J.juTn.end = t + 4;
    return r;
  };
  // the ones she's behind look round, and the ones in the ring go round in it
  const po0 = View.poseOf; View.poseOf = function (v, t) { const R = po0.apply(this, arguments), F = this.F, a = F && F.act; if (!R || !juIs(a) || v.u.side !== 'hero' || v.u.down) return R; const s = t - a.t0, U = a.ju, p = U.pops.find(q => q.h === v.u); if (p && s > U.land - 0.1 && s < p.t + 0.05) R.p.fl = 1; return R; };
  // (who each kick is for, one by one; nobody while they're up in the ring, where whoever is coming down is plain to see; then all of them)
  const am0 = View.aimOf; View.aimOf = function (F) {
    const a = F && F.act; if (!juIs(a) || a.done || F.over || F.t - a.t0 > a.ju.J - 0.2) return am0.apply(this, arguments); if (F.t - a.t0 > a.ju.D) return null;
    const L = a.blows.slice(a.bi).filter(b => b.jgWay === 'kick' && b.L > F.t - 0.02 && b.tgt && !b.tgt.down), order = [...new Set(L.map(b => b.tgt))]; return order.length ? { units: order, now: L[0].tgt, whole: false, order, nextL: L[0].L } : null;
  };
  const nt0 = jgNightDraw; jgNightDraw = function (q, v, t) { const T = v.juTn, lit = T && T.F === View.F ? smooth(clamp((t - T.t0) / 0.8, 0, 1)) * (T.fall == null ? 1 : 1 - smooth(clamp((t - T.fall - 0.5) / 1, 0, 1))) : 0, k = v.jgNt; if (lit > 0.98) return; if (lit > 0) { q.save(); nt0(q, v, t); q.restore(); return; } void k; nt0(q, v, t); };
}
Object.assign(SOUNDS, {
  juLamp(S, t, o = {}) { const f = 880 * Math.pow(2, [0, 4, 7, 12, 14, 16, 19, 24][o.i || 0] / 12); S.tone(t, 0.22, { type: 'sine', f0: f, f1: f, gain: 0.035, attack: 0.003 }); S.burst(t, { dur: 0.012, f: 2400, q: 3, gain: 0.07 }); },
  juDrum(S, t, o = {}) { const d = o.d || 1, n = Math.floor(d * 22); for (let i = 0; i < n; i++) { const k = i / n; S.burst(t + i / 22 + (i % 2) * 0.006, { dur: 0.03, f: 1500 + 200 * (i % 3), q: 0.8, gain: 0.04 + 0.13 * k * k }); if (i % 2 === 0) S.thump(t + i / 22, { f0: 180, f1: 130, dur: 0.05, gain: 0.05 + 0.1 * k * k }); } },
  juCym(S, t, o = {}) { const g = o.big ? 1.5 : 0.8, d = o.big ? 1.8 : 0.9; S.noise(t, d, { filter: 'highpass', f0: 5200, f1: 3600, gain: 0.12 * g, attack: 0.002 }); S.noise(t, d * 0.5, { filter: 'bandpass', f0: 7800, f1: 6400, q: 2, gain: 0.09 * g, attack: 0.002 }); },
  juUp(S, t, o = {}) { const f = 330 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, o.i || 0)] / 12); S.tone(t, 0.18, { type: 'triangle', f0: f, f1: f * 1.02, gain: 0.08, attack: 0.003 }); S.tone(t, 0.12, { type: 'sine', f0: f * 2, f1: f * 2, gain: 0.03, attack: 0.003 }); },
  juThrow(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 2100, q: 1, gain: 0.2, attack: 0.015 }); S.thump(t, { f0: 210, f1: 100, dur: 0.09, gain: 0.22 }); },
  juTurnS(S, t, o = {}) { const d = o.d || 3, n = Math.floor(d * 5); for (let i = 0; i < n; i++) S.tone(t + i / 5, 0.16, { type: 'triangle', f0: [392, 494, 587, 784, 587, 494][i % 6], f1: [392, 494, 587, 784, 587, 494][i % 6], gain: 0.03, attack: 0.01 }); },
  juSwing(S, t, o = {}) { const d = o.d || 1; S.noise(t, d, { filter: 'bandpass', f0: 240, f1: 760, q: 0.9, gain: 0.16, attack: d * 0.5 }); S.tone(t + 0.04, 0.16, { type: 'sawtooth', f0: 172, f1: 148, gain: 0.018, attack: 0.03 }); },
  juGlass(S, t) { for (let i = 0; i < 26; i++) S.tone(t + i * 0.035 + 0.02 * ((i * 7) % 3), 0.12, { type: 'sine', f0: 2200 + 260 * ((i * 5) % 9), f1: 2000 + 260 * ((i * 5) % 9), gain: 0.022 * (1 - i / 34), attack: 0.002 }); },
});
