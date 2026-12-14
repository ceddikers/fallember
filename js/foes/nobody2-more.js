'use strict';
// THE SECRET BOSS, FORM 2: KNOCK KNOCK, BORROW YOU, PULL THE RUG (plan 51, section 5). Rules and times: nobody2-moves.js (a.nb). Loads after nobody2-road.js.

// ---------------------------------------------------------------- poses
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, gl: 1, ey: 0 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o), B = { fl: 0, ba: 23 };
  // two knuckles, on a forehead. Then the same in the air, with his back to you. And round, and a snap of the fingers
  P.knW = A({ rHx: 11, rHy: -36, fk: 0.12, rt: 0, tip: 2, cl: 0.15 }); P.knT = A({ rHx: 19, rHy: -30, fk: 0.12, rt: 10, hx: 2, tip: -2, cl: 0.3 });
  P.knWl = A({ rHx: 9, rHy: -32, fk: 0.12, rt: 6, hx: 1, drop: 1, tip: -6, cl: 0.15 }); P.knTl = A({ rHx: 16, rHy: -24, fk: 0.12, rt: 16, hx: 2, drop: 2, tip: -10, cl: 0.3 });          // (Ash stands lower)
  P.knBk = A({ rHx: 8, rHy: -34, fk: 0.12, rt: -3, tip: -6, ff: 4, fb: -4, cl: 0.2 }); P.knAw = A(P.knBk, { rHx: 5, rHy: -41, rt: -6, tip: -8 }); P.knA = A(P.knBk, { rHx: 14, rHy: -35, rt: 4, tip: 2, ey: 1, cl: 0.5 });
  P.knSee = A(B, { rHx: -5, rHy: -23, rt: 2, tip: 10, ey: 2, cl: 0.3 }); P.knSnW = A(B, { rHx: 8, rHy: -41, fk: 0.5, rt: -5, tip: 6, ey: 2, cl: 0.3 }); P.knSn = A(B, { rHx: 14, rHy: -36, fk: 1, rt: 5, hx: 2, ff: 8, fb: -6, tip: 4, ey: 2, cl: 1.1 });
  // his boot behind your heel; down for your ankle; and then you are a club
  P.byHkW = A({ pk: 1, gl: 0, ff: 9, ffy: 9, fb: -3, rt: -5, tip: -8, cl: 0.2 }); P.byHk = A({ pk: 1, gl: 0, ff: 22, ffy: 5, fb: -3, rt: -14, drop: 2, tip: 4, cl: 0.8 }, W(110, 30, { wr: 22 }));
  P.byDn = A({ rHx: 16, rHy: -16, rt: 36, hx: 5, drop: 8, ff: 12, fb: -8, tip: -4, cl: 0.2 }); P.byUp = A({ rHx: 11, rHy: -47, rt: -8, hx: -2, ff: 8, fb: -7, tip: 8, cl: 0.5 }); P.byBk = A({ rHx: -11, rHy: -40, rt: -16, hx: -5, drop: 2, ff: 7, fb: -10, tip: 12, cl: 0.6 });
  P.byA = A({ rHx: 16, rHy: -34, rt: 16, hx: 7, drop: 4, ff: 15, fb: -10, tip: -6, cl: 1.3 }, W(-120, -4, { wr: 56, wx: 6 })); P.byBk2 = A({ rHx: -12, rHy: -32, rt: 8, hx: -2, drop: 3, ff: 9, fb: -10, tip: -4, cl: 0.6 }); P.byB = A({ rHx: 16, rHy: -38, rt: 0, hx: 7, drop: 1, ff: 14, fb: -9, tip: 4, cl: 1.3 }, W(120, 4, { wr: 56, wx: 6 })); P.byBf = A({ rHx: 10, rHy: -47, rt: -12, hx: 4, ff: 12, fb: -8, tip: 10, cl: 1.4 });
  P.byOv = A({ rHx: -7, rHy: -47, rt: -20, hx: -4, ff: 9, ffy: 3, fb: -8, tip: 18, ey: 2, cl: 0.8 }); P.byS = A({ rHx: 15, rHy: -22, rt: 36, hx: 6, drop: 8, ff: 15, fb: -10, tip: -14, ey: 2, cl: 1.5 }, W(-140, 4, { wr: 58, wx: 6 }));
  P.byW1 = A({ rHx: 4, rHy: -50, rt: -6, ff: 7, fb: -7, tip: 2, ey: 2, cl: 1 }); P.byW2 = A({ rHx: 8, rHy: -50, rt: 5, ff: 7, fb: -7, tip: 4, ey: 2, cl: 1.3 }); P.byGo = A({ rHx: 16, rHy: -41, rt: 16, hx: 7, drop: 2, ff: 15, fb: -10, fby: 2, tip: -4, ey: 2, cl: 1.5 }); P.byDust = A({ rHx: 9, rHy: -26, fk: 0.6, rt: 2, tip: 14, cl: 0.3 });
  // the edge of the road: fingers under it, up, and down with all of him; and the pull, right back on his heels. Then shaken out flat, and a boot on the corner
  P.rgDn = A({ rHx: 13, rHy: -15, rt: 42, hx: 4, drop: 11, ff: 12, fb: -7, tip: -8, cl: 0.1 }); P.rgLift = A({ rHx: 12, rHy: -22, rt: 18, hx: 2, drop: 5, ff: 10, fb: -7, tip: -2, cl: 0.2 });
  P.rgUp = A({ rHx: 9, rHy: -46, rt: -8, hx: 0, ff: 9, fb: -7, tip: 6, cl: 0.5 }); P.rgWh = A({ rHx: 14, rHy: -18, rt: 38, hx: 5, drop: 9, ff: 13, fb: -9, tip: -10, cl: 1.2 }, W(-60, 40, { wr: 24, wx: 6 })); P.rgUp2 = A({ rHx: 6, rHy: -48, rt: -18, hx: -2, air: 3, ff: 9, ffy: 5, fb: -8, tip: 14, cl: 0.8 }); P.rgWh2 = A({ rHx: 14, rHy: -19, rt: 46, hx: 7, drop: 11, ff: 16, fb: -11, tip: -14, cl: 1.6 }, W(-90, 46, { wr: 30, wx: 6 }));
  P.rgSee = A({ rHx: 12, rHy: -22, rt: 14, hx: 2, drop: 5, ff: 11, fb: -8, tip: 4, ey: 2, cl: 0.3 }); P.rgYw = A({ rHx: 16, rHy: -22, rt: 34, hx: 7, drop: 8, ff: 15, fb: -7, tip: -12, ey: 2, cl: 0.3 }); P.rgY = A({ rHx: -8, rHy: -30, rt: -32, hx: -8, drop: 7, ff: 13, fb: -12, tip: 18, ey: 2, cl: -0.3 }); P.rgYf = A({ rHx: -7, rHy: -36, rt: -20, hx: -5, drop: 3, ff: 11, fb: -9, tip: 16, cl: 0.3 });
  P.rgFlU = A({ rHx: 4, rHy: -49, rt: -10, ff: 8, fb: -7, tip: 6, cl: 0.5 }); P.rgFl = A({ rHx: 15, rHy: -18, rt: 34, hx: 5, drop: 8, ff: 13, fb: -8, tip: -8, cl: 1 }); P.rgPat = A({ pk: 1, gl: 0, ff: 14, ffy: 9, fb: -3, rt: -5, tip: 18, cl: 0.2 }); P.rgPatD = A({ pk: 1, gl: 0, ff: 14, fb: -3, rt: 4, tip: 24, cl: 0.2 });
}

// ---------------------------------------------------------------- where everybody is
const nmNow = a => View.dispTime(a, View.F.t) - a.t0, nmMix = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: 0 }), nmLin = k => k;
// his hand and elbow on the stage at t, when he stands at o
function nmHand(a, t, o) { const p = poseAt(actionKeys(a), ART.nobody.poses, ART.nobody.rest, a.t0 + t), G = nobRig(p), f = View.dirOf(a.actor) * (p.fl > 0.5 ? 1 : -1), q = h => ({ x: o.x + f * h.x, y: o.y + h.y }); return Object.assign(q(G.hand), { el: q(G.elR) }); }
// a walk through places: [leaves at, gets there at, place, how]
const nmWalk = (H, L, t) => { let p = H; for (const [s, e, q, f] of L) { if (t < s) return p; if (t < e) return nmMix(p, q, (f || smooth)((t - s) / (e - s))); p = q; } return p; };
NOB_WAY.nobKnock = function (a, T) {
  const N = a.nb, d = View.dirOf(a.actor), at = u => ({ x: u.x - d * 19, y: u.y + 2, up: 0 }), L = [];
  if (!N.way) { const of = u => N.K.filter(k => k[1] === u).map(k => k[0]); N.R.forEach((u, i) => { const M = of(u); L.push([i ? Math.max(...of(N.R[i - 1])) + 0.2 : 0.15, M[0] - (i ? 0.2 : 0.24), at(u), i ? null : nmLin]); }); const z = N.R[N.R.length - 1]; L.push([N.e + 0.22, N.e + 1.1, { x: Math.max(60, z.x + d * 58), y: z.y + 3, up: 0 }]); N.way = L; }
  return nmWalk({ x: a.actor.x, y: a.actor.y, up: 0 }, N.way, T - a.t0);
};
NOB_WAY.nobBat = function (a, T) {
  const N = a.nb, d = View.dirOf(a.actor), by = (u, o) => ({ x: u.x - d * o, y: u.y + 1, up: 0 }), f = N.R[0], C = { x: f.x - d * 74, y: N.R.reduce((m, u) => m + u.y, 0) / N.R.length + 1, up: 0 };
  return nmWalk({ x: a.actor.x, y: a.actor.y, up: 0 }, [[0.15, 1.8, by(N.you, 20), nmLin], [2.72, 3.36, N.alone ? C : by(N.A[0], 57)], [3.8, 4.32, N.alone ? C : by(N.A[1], 57)], [4.74, 5.36, C]], T - a.t0);
};
NOB_WAY.nobRug = function (a, T) { const N = a.nb, d = View.dirOf(a.actor), f = N.R[0]; return nmWalk({ x: a.actor.x, y: a.actor.y, up: 0 }, [[0.15, 1.52, { x: f.x - d * 80, y: N.R.reduce((m, u) => m + u.y, 0) / N.R.length + 2, up: 0 }, nmLin]], T - a.t0); };
const nmLast = (a, u, T) => { let b = null; for (const q of a.blows) if ((q.tgt === u || q.tgt === undefined && a.nb && a.nb.own && u === a.nb.you) && q.nobT != null && T >= q.nobT) b = q; return b; };          // (the last blow that got to them)

// KNOCK KNOCK: a head going back; the last one takes the rest of you with it
NOB_TOSS.nobKnock = function (a, T, u) {
  const d = View.dirOf(a.actor), t = T - a.t0, N = a.nb, b = nmLast(a, u, T);
  if (!b) { let w = 0; for (const [k, h] of N.K) if (h === u) w = Math.max(w, castBump(t - k, 0, 0.22, 0.04, 0.16)); return w > 0.02 && !u.down ? { x: d * 2 * w, up: 0, roll: d * 4 * w, pose: null } : null; }
  if (nobSafe(b) || u.down && b.def.k !== 'who') return null; const s = T - b.nobT; if (b.def.k === 'knock') { const w = castBump(s, 0, 0.44, 0.04, 0.34); return w > 0.02 ? { x: d * 9 * w, up: 3 * w, roll: d * 17 * w, pose: 'hurt', w } : null; }
  const D = 0.62, k = s / D; if (k < 1) return { x: d * 26 * smooth(k), up: nobArc(s, D, 0, 0, 620), roll: d * 360 * smooth(k), pose: 'hurt' }; if (u.down) return null; const z = 1 - smooth(clamp((s - D - 0.3) / 0.4, 0, 1)); return z > 0.01 ? { x: d * 26 * z, up: 0, roll: 0, pose: 'kneel', w: z } : null;
};

// BORROW YOU. How far over you are (0 on your feet, -90 your head toward the party), for a fight whose party stands on the left
const BY_R = [[NBY.trip, 0], [2.44, -90, k => k * k], [NBY.grab, -90], [2.95, -165, smooth], [3.32, -262, smooth], [3.42, -268], [3.6, -445, k => k * k], [3.74, -462], [4.04, -536, smooth], [4.26, -590, smooth], [4.32, -590], [4.5, -444, k => k * k], [4.66, -402, easeOut], [5.12, -304, smooth], [5.44, -296], [5.6, -450, k => k * k], [6.02, -450], [NBY.go, -1150, k => Math.pow(k, 1.7)]];
const nmEarly = a => a.done && !a.nobBrk && !a.blows.some(b => b.def.crash && b.nobT != null);          // (it ended before its last blow: everybody was down)
function nmBody(a, t) {
  const N = a.nb, u = N.you, d = View.dirOf(a.actor), o = NOB_WAY.nobBat(a, a.t0 + t), r = nobKeyed(BY_R, t), R = r * D2R, g = smooth(clamp((t - NBY.grab + 0.06) / 0.16, 0, 1)), h = g > 0 ? nmHand(a, t, o) : { x: 0, y: 0 }, G = { x: u.x, y: u.y - 6 * clamp(-r / 90, 0, 1) }, F = { x: lerp(G.x, h.x, g), y: lerp(G.y, h.y, g) }, y = lerp(u.y, o.y + 1, g);
  return { X: F.x + (d < 0 ? 1 : -1) * Math.sin(R) * 20, y, up: Math.max(-15, y - F.y + Math.cos(R) * 20 - 20), r, h };
}
function nmYou(a, T) {
  const N = a.nb, u = N.you, t = T - a.t0, K = a.nobBrk, s1 = -View.dirOf(a.actor); if (t < NBY.trip) return null; const out = o => ({ x: o.X - u.x, y: o.y, up: o.up, roll: s1 * o.r, pose: 'hurt' });
  if (K && K.def.k === 'slab') { const s = T - K.nobT, o = nmBody(a, K.L - a.t0), D = 0.5, k = s / D; if (s < 0) return out(nmBody(a, t)); return k >= 1 ? null : { x: (o.X - u.x) * (1 - k), y: lerp(o.y, u.y, k), up: Math.max(0, nobArc(s, D, o.up, 0, 520)), roll: s1 * lerp(o.r, -720, smooth(k)), pose: k < 0.4 ? 'hurt' : null }; }
  // (nobody left to throw you at: he lets go of you there)
  const L = a.lastL - a.t0; if (nmEarly(a) && t > L) { const s = t - L, o = nmBody(a, L), D = 0.5, k = s / D; return k >= 1 ? null : { x: (o.X - u.x) * (1 - k), y: lerp(o.y, u.y, k), up: Math.max(0, nobArc(s, D, o.up, 0, 520)), roll: s1 * lerp(o.r, 360 * Math.round(o.r / 360), smooth(k)), pose: 'hurt' }; }
  if (t < NBY.go) return out(nmBody(a, t));
  // let go: into the lot of them, and off them, on to your own spot
  const o = N.off || (N.off = nmBody(a, NBY.go - 0.001)), E = NBY.b[3], M = N.alone ? { x: u.x, y: u.y } : { x: (N.A[0].x + N.A[1].x) / 2, y: (N.A[0].y + N.A[1].y) / 2 }, y = u.y;
  if (t < E) { const k = (t - NBY.go) / (E - NBY.go); return { x: lerp(o.X, M.x, k) - u.x, y: lerp(o.y, M.y, k), up: lerp(o.up, N.alone ? -14 : 16, k) + 10 * Math.sin(k * Math.PI), roll: s1 * lerp(o.r, N.alone ? -1530 : -1260, k), pose: 'hurt' }; }
  const s = t - E, D = 0.62; if (N.alone) { const k = clamp((s - 0.5) / 0.4, 0, 1); return s > 0.9 ? null : { x: 0, y, up: -14 * (1 - k) + 14 * Math.sin(k * Math.PI), roll: s1 * lerp(-1530, -1440, smooth(k)), pose: k < 0.5 ? 'hurt' : null }; }
  if (s < D) { const k = s / D; return { x: (M.x - u.x) * (1 - k), y: lerp(M.y, y, k), up: nobArc(s, D, 16, 0, 460), roll: s1 * lerp(-1260, -1440, smooth(k)), pose: 'hurt' }; } const z = 1 - smooth(clamp((s - D - 0.35) / 0.4, 0, 1)); return z > 0.01 && !u.down ? { x: 0, up: 0, roll: 0, pose: 'kneel', w: z } : null;
}
NOB_TOSS.nobBat = function (a, T0, u) {
  const d = View.dirOf(a.actor); if (a.nb.you === u) return nmYou(a, View.dispTime(a, T0)); const b = nmLast(a, u, T0); if (!b) return null; const s = T0 - b.nobT, k = b.def.k;
  if (nobSafe(b)) { const w = castBump(s, 0, 0.4, 0.05, 0.3); return w > 0.02 ? { x: d * 8 * w, up: 0, roll: 0, pose: null } : null; }
  const D = k === 'heap' ? 0.72 : k === 'bat2' ? 0.56 : 0.46, X = k === 'heap' ? 24 + 10 * a.nb.R.indexOf(u) : 20, q = s / D; if (q < 1) return { x: d * X * smooth(q), up: nobArc(s, D, 0, 0, k === 'heap' ? 560 : k === 'bat2' ? 520 : 130), roll: d * (k === 'bat' ? 22 * Math.sin(q * Math.PI) : 360 * smooth(q)), pose: 'hurt' }; if (u.down) return null;
  const z = 1 - smooth(clamp((s - D - 0.12) / 0.36, 0, 1)); return z > 0.01 ? { x: d * X * z, up: 0, roll: 0, pose: 'kneel', w: z } : null;
};

// PULL THE RUG: how high the road is at x, and how far in its end has been pulled
const nmRugX = a => NOB_WAY.nobRug(a, a.t0 + 1.6).x;
function nmWave(a, j, t) { const w = a.nb.w[j], hx = nmRugX(a), d = View.dirOf(a.actor), P = [[w.t0, hx + d * 12]].concat(w.at.map((q, i) => [q, a.nb.R[i].x])); if (t < w.t0) return null; for (let i = 0; i < P.length - 1; i++) if (t < P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (t - P[i][0]) / (P[i + 1][0] - P[i][0])); const z = P[P.length - 1]; return z[1] + d * 210 * (t - z[0]); }
function nmRise(a, x, t) { const N = a.nb; let h = 0; for (let j = 0; j < 2; j++) { const X = nmWave(a, j, t); if (X == null || X < -120) continue; const A = (j ? 30 : 19) * smooth(clamp((t - N.w[j].t0) / 0.2, 0, 1)), q = (x - X) / (j ? 27 : 22), p = (x - X - 52) / 20; h += A * Math.exp(-q * q) + 0.28 * A * Math.exp(-p * p); } return h; }
// the end of the road, on its way in and out again: -60 is off the side of the stage
function nmEdge(a, t) { const N = a.nb, hx = nmRugX(a) - 40, y = N.y, z = a.done ? t - (a.lastL - a.t0) + (a.nobBrk ? 0.35 : 0) : -1; if (t < y - 0.03 || nmEarly(a)) return -60; const i = lerp(-60, hx, easeOut(clamp((t - y + 0.03) / 0.2, 0, 1))); return z > 0.58 ? lerp(i, -60, smooth(clamp((z - 0.58) / 0.42, 0, 1))) : i; }
NOB_TOSS.nobRug = function (a, T, u) {
  const N = a.nb, d = View.dirOf(a.actor), t = T - a.t0, b = nmLast(a, u, T), k = b && b.def.k, s = b ? T - b.nobT : 0;
  if (k === 'rug') {
    if (nobSafe(b)) return null; const j = 7 * Math.max(0, Math.sin(Math.min(1, s / 0.22) * Math.PI)); if (u.down) { const q = smooth(clamp((s - 0.35) / 0.35, 0, 1)); return s < 0.7 ? { x: 0, up: -14 * (1 - q) + j, roll: d * lerp(90, 0, q), pose: 'hurt' } : null; }
    // (the road comes back under you, and it stands you up)
    const fl = smooth(clamp((s - 0.72) / 0.42, 0, 1)); return fl >= 1 ? null : { x: 0, up: -14 * (1 - fl) + j + 22 * Math.sin(fl * Math.PI), roll: d * lerp(90, 360, fl), pose: fl < 0.6 ? 'hurt' : null };
  }
  // nothing under you. For a moment you stay where you are
  if (t > N.y + 0.02 && !a.nobBrk && !u.down) { const q = t - N.y, L = N.L - N.y, g = clamp((q - L + 0.2) / 0.2, 0, 1), up = 22 * easeOut(clamp(q / 0.16, 0, 1)) * (1 - g * g) + (g ? 0 : 1.5 * Math.sin(q * 16)), m = N.R.indexOf(u); return { x: -d * 10 * easeOut(clamp(q / 0.2, 0, 1)) * (1 - g), up: g >= 1 ? 0 : up, roll: -d * (10 + 8 * m) * smooth(clamp(q / 0.4, 0, 1)) + d * 70 * g * g, pose: 'hurt' }; }
  const h = nmRise(a, u.x, t), ride = h > 0.6 ? { x: 0, up: h, roll: 0, pose: null } : null; if (!b || nobSafe(b)) return ride;
  const big = k === 'wave2', D = big ? 0.66 : 0.5, q = s / D; if (q < 1) return { x: d * 12 * Math.sin(q * Math.PI * 0.5), up: Math.max(h, nobArc(s, D, big ? 26 : 17, 0, big ? 560 : 420)), roll: d * (big ? 360 * smooth(q) : 24 * Math.sin(q * Math.PI)), pose: 'hurt' }; if (u.down) return ride;
  const z = 1 - smooth(clamp((s - D - 0.1) / 0.34, 0, 1)); return z > 0.01 ? { x: d * 12 * z, up: h, roll: 0, pose: 'kneel', w: z } : ride;
};
// the road itself, column by column over the painted one; and what there is under a road
const NMR = {
  bare() {
    const id = Stage.field; if (this.c && this.id === id) return this.c; this.id = id; DRP.cliff(); const T = DRP.T, H = AH - FLOOR_TOP + 40, c = document.createElement('canvas'); c.width = AW + 80; c.height = H; const g = c.getContext('2d'); g.fillStyle = T[1]; g.fillRect(0, 0, c.width, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < c.width; x += 4) { const n = hash2(x >> 3, y >> 1, 21) * 0.6 + hash2(x >> 5, y >> 3, 22) * 0.6; if (n > 0.8) { g.fillStyle = T[2]; g.fillRect(x + Math.floor(hash2(x, y, 3) * 4), y, 3, 1); } else if (n < 0.26) { g.fillStyle = T[0]; g.fillRect(x, y, 4, 1); } }
    for (let i = 0; i < 70; i++) { const x = Math.round(hash2(i, 1, 23) * c.width), y = Math.round(4 + hash2(i, 2, 23) * (H - 8)), w = 2 + Math.round(5 * hash2(i, 3, 23) * (0.5 + y / H)); g.fillStyle = T[0]; g.fillRect(x, y + 1, w + 1, Math.max(1, w >> 1) + 1); g.fillStyle = T[3]; g.fillRect(x, y, w, Math.max(1, w >> 1)); g.fillStyle = T[4]; g.fillRect(x, y, Math.max(1, w - 2), 1); } return (this.c = c);
  },
  draw(g, a) {
    const t = nmNow(a), M = Stage.M, B = Stage.bg, E = nmEdge(a, t), H = AH + M - FLOOR_TOP, hx = nmRugX(a), moving = E > -59, wide = AW + 40; g.imageSmoothingEnabled = false; if (moving) { const w = Math.round(hx + 70); g.drawImage(this.bare(), 0, 0, w, H, -40, FLOOR_TOP, w, H); }          // (the road behind him stays where it is)
    // folded up against him when it is in, with the fold running ahead of it when it goes out
    const z = clamp((E + 60) / (hx + 20), 0, 1), ht = x => { let h = nmRise(a, x, t); if (moving && x >= E && x < hx + 30) { const q = (x - E) / Math.max(40, hx + 30 - E); h += 15 * z * Math.pow(Math.abs(Math.sin(q * Math.PI * 3 + 0.5)), 0.8) * (1 - q * 0.5) + 9 * (1 - z) * Math.exp(-Math.pow((x - E - 16) / 14, 2)); } return h; };
    for (let x = moving ? Math.max(-40, Math.floor(E / 2) * 2) : -40; x < wide; x += 2) {
      const h = ht(x); if (h < 0.5 && (!moving || x > hx + 30)) continue; const hh = Math.round(h), y = FLOOR_TOP - hh; g.drawImage(B, M + x, M + FLOOR_TOP, 2, H, x, y, 2, H + hh); const sl = ht(x + 3) - ht(x - 3);
      if (Math.abs(sl) > 0.6) { g.fillStyle = sl > 0 ? `rgba(255,236,255,${Math.min(0.3, sl * 0.035).toFixed(2)})` : `rgba(10,4,24,${Math.min(0.55, -sl * 0.06).toFixed(2)})`; g.fillRect(x, y, 2, H + hh); } if (h > 2) { g.fillStyle = 'rgba(14,9,24,0.8)'; g.fillRect(x, y - 1, 2, 1); }
    }
    if (moving) { const T = DRP.T; for (let y = 0; y < H; y += 2) { const r = Math.round(5 * hash2(y >> 3, 4, 25) + 2 * hash2(y >> 1, 5, 25)), X = Math.round(E) - r; g.fillStyle = T[0]; g.fillRect(X - 5, FLOOR_TOP + y - 2, 6, 3); g.fillStyle = T[4]; g.fillRect(X - 1, FLOOR_TOP + y - 4, 3 + r, 2); g.fillStyle = T[2]; g.fillRect(X - 3, FLOOR_TOP + y - 2, 3 + r, 2); } }
  },
  // the edge he has hold of: the road comes up off the ground into his fist
  edge(g, a) {
    const t = nmNow(a), E = a.done ? t - (a.lastL - a.t0) : -1, z = a.nobBrk ? 0.12 : 1.02; if (E > z) return; const o = NOB_WAY.nobRug(a, a.t0 + t), d = View.dirOf(a.actor), M = Stage.M, k = smooth(clamp((t - 2) / 0.16, 0, 1)) * (1 - smooth(clamp((E - z + 0.12) / 0.12, 0, 1))), h0 = nmHand(a, t, o), y0 = Math.round(o.y + 2), h = { x: h0.x, y: lerp(y0, h0.y, k) };
    const x0 = Math.min(h.x - 8, o.x + d * 50), x1 = Math.max(h.x + 6, o.x + 8), top = x => { const u = clamp(x < h.x ? (h.x - x) / (h.x - x0) : (x - h.x) / (x1 - h.x), 0, 1); return lerp(h.y, y0, x < h.x ? Math.pow(u, 0.62) : u * u * 0.6 + u * 0.4); };
    for (let x = Math.round(x0); x <= x1; x++) { const y = Math.round(top(x)), n = y0 + 5 - y; if (n < 7) continue; g.drawImage(Stage.bg, M + x, M + y0 - 25, 1, 30, x, y, 1, n); const f = Math.sin((x - h.x) * 0.3 + 0.9) * 0.3 * clamp(n / 20, 0, 1) + (x < h.x ? -0.12 : 0.6); g.fillStyle = f > 0 ? `rgba(10,4,24,${(0.6 * f).toFixed(2)})` : `rgba(255,236,255,${(-0.35 * f).toFixed(2)})`; g.fillRect(x, y, 1, n); g.fillStyle = 'rgba(14,9,24,0.85)'; g.fillRect(x, y - 1, 1, 1); g.fillStyle = 'rgba(255,236,255,0.3)'; g.fillRect(x, y, 1, 1); }
  },
};

// ---------------------------------------------------------------- the stage, the camera, and what comes off it
{
  const nb = id => { const a = View.F && View.F.act; return a && a.nb && a.actor.side === 'enemy' && (!id || a.nb.id === id) ? a : null; };
  const sd = Stage.draw; Stage.draw = function (g) { const r = sd.call(this, g), a = nb('rug'); if (a && this.bg) { const t = nmNow(a); if (t > 2 && (!a.done || t < a.lastL - a.t0 + 1.4)) { NMR.draw(g, a); NMR.edge(g, a); } } return r; };
  const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); if (!(a && a.nb && a.actor === v.u)) return; const N = a.nb, s = View.dispTime(a, t) - a.t0; if (N.id !== 'bat') return;
    const uv = View.of(N.you), y = NOB_WAY.nobBat(a, a.t0 + s).y; if (s < 2.1) v.ord = { t, y: N.you.y - 1 }; else if (s < NBY.b[3] && uv && !(a.done && (a.nobBrk || nmEarly(a)))) { v.ord = { t, y: y + 0.5 }; uv.ord = { t, y: y + 1 }; }
  };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) {
    if (!a.nb) return cam0.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const N = a.nb, s = V.dispTime(a, t) - a.t0, E = a.done ? a.lastL - a.t0 : 1e9, out = 1 - smooth(clamp((s - E - 0.7) / 0.8, 0, 1)), m = N.R.reduce((q, u) => ({ x: q.x + u.x / N.R.length, y: q.y + u.y / N.R.length }), { x: 0, y: 0 }), o = NOB_WAY[a.id](a, a.t0 + Math.min(s, E)), k = smooth(clamp((s - 1.2) / 0.7, 0, 1)) * out; if (k < 0.001) return null;
    const q = N.id === 'knock' ? { x: lerp(o.x, m.x, 0.55), y: m.y - 24, z: 1.34 } : N.id === 'bat' ? { x: lerp(o.x, m.x, 0.5), y: lerp(o.y, m.y, 0.5) - 30, z: 1.32 } : { x: lerp(o.x, m.x, 0.5), y: m.y - 20, z: 1.2 }; return { x: lerp(c.x, q.x, k), y: lerp(c.y, q.y, k), z: lerp(c.z, q.z, k) };
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act; if (!a || !a.nb || a.actor.side !== 'enemy') return r; const N = a.nb, u = a.target, d = this.dirOf(a.actor), Sp = (id, at) => Sfx.play(id, at), dust = (x, y, n, at = 0) => { for (const q of [1, -1]) Fx.dust({ x, y, dir: q, n, t0: e.t + at }); };
    if (e.type === 'act') {
      if (N.id === 'knock') { for (const [k, h] of N.K) Sp('knTok' + N.R.indexOf(h), k); N.K.forEach((k, i) => Fx.kind('nmPrint', { a, b: a.blows[N.K.length - 1 - i], u: k[1], n: N.K.slice(0, i).filter(q => q[1] === k[1]).length, t0: a.t0 + k[0], life: 30 })); a.blows.forEach(b => { if (!b.def.end) Sp('knAir', b.L - a.t0); }); }
      if (N.id === 'bat') { Sp('nobKick', NBY.trip); Sp('nobFlat', 2.44); dust(N.you.x + d * 20, N.you.y, 5, 2.44); Sp('nobCatch', NBY.grab); for (const t of [3.5, 4.4, 5.5, 6.3, 6.62, 6.85]) Sp('nmSwing', t); Sp('drSling', NBY.go); Fx.kind('nmSweep', { a, t0: a.t0 + 2.9, life: 5.2 }); Fx.kind('nmGrip', { a, t0: a.t0 + NBY.grab, life: 5 }); }
      if (N.id === 'rug') { Sp('nmStone', 1.8); Sp('nmRoad', N.w[0].t0); Sp('nmRoad2', N.w[1].t0); Sp('nmPull', N.y); Fx.kind('nmCrest', { a, t0: a.t0 + N.w[0].t0, life: 14 }); } return r;
    }
    if (e.type === 'nobStop' && N.id === 'rug') { Sp('nmLay', 0.25); return r; } if (e.type !== 'land') return r;
    const k = e.blow.def.k, hit = !nobSafe(e.blow), c = { x: u.x + d * 4, y: u.y - 36 };
    if (k === 'knock' || k === 'who') { Sp('knHit' + Math.max(0, N.R.indexOf(u))); Fx.kind('nobBurst', { x: c.x, y: c.y, d, t0: e.t, life: 0.34, r: k === 'who' ? 46 : 30, seed: e.blow.i + 3 }); this.shake = { t0: e.t, amp: k === 'who' ? 7 : 3, dir: d, len: 0.2 }; if (k === 'who') { Sp('nmSnap'); Fx.kind('nobBlast', { x: u.x, y: u.y, d, road: 0, thin: !hit, hang: 0, t0: e.t, life: 0.6 }); if (hit) dust(u.x + d * 26, u.y, 7, 0.62); } }
    if (k === 'bat' || k === 'bat2') { Sp('nobKick'); Sp('nobFlat'); Fx.kind('nobBurst', { x: u.x, y: u.y - 26, d, an: k === 'bat2' ? -100 : null, t0: e.t, life: 0.36, r: 40, seed: e.blow.i + 1 }); this.shake = { t0: e.t, amp: 6, dir: d, len: 0.25 }; if (hit) dust(u.x + d * 10, u.y, 6, k === 'bat2' ? 0.5 : 0.1); }
    if (k === 'slab') { const o = NOB_WAY.nobBat(a, e.blow.L), x = o.x + d * 42; if (hit) { Fx.kind('nobCrack', { x, y: o.y + 1, r: 84, n: 7, seed: 12, t0: e.t, life: 2 }); for (const q of [-24, 22]) Fx.kind('nobShards', { x: x + q, y: o.y - 2, floorY: o.y + 4, d: q > 0 ? 1 : -1, n: 5, seed: q + 60, t0: e.t, life: 1 }); for (let j = 0; j < 3; j++) dust(x + 8 * j, o.y, 7, 0.03 * j); Sp('nobQuake'); } this.shake = { t0: e.t, amp: hit ? 10 : 5, down: true, len: 0.4 }; }
    if (k === 'heap' && !N.hit) { N.hit = 1; Sp('nobKick'); Sp('nobQuake'); Fx.kind('nobBurst', { x: u.x, y: u.y - 24, d, t0: e.t, life: 0.45, r: 60, seed: 4 }); this.shake = { t0: e.t, amp: 10, dir: d, len: 0.4 }; } if (k === 'heap' && hit) { dust(u.x + d * 24, u.y, 7, 0.72); if (N.hit !== 2) { N.hit = 2; Sp('nobFlat', 0.72); this.nobThud = { t: e.t + 0.72 }; } }
    if (k === 'wave' || k === 'wave2') { Sp('nobLift'); Sp('nobStep'); if (hit) { Fx.kind('nobLift', { x: u.x, y: u.y, t0: e.t, life: 0.45, h: k === 'wave2' ? 66 : 40, seed: e.blow.i }); dust(u.x, u.y, 5); } this.shake = { t0: e.t, amp: k === 'wave2' ? 4 : 2, down: true, len: 0.16 }; }
    if (k === 'rug') { if (hit) { dust(u.x, u.y, 8); Fx.kind('nobCrack', { x: u.x, y: u.y + 1, r: 40, n: 5, seed: 7 + N.R.indexOf(u), t0: e.t, life: 0.9 }); } if (!N.hit) { N.hit = 1; if (hit) { Sp('nobFlat'); Sp('nobQuake'); this.shake = { t0: e.t, amp: 11, down: true, len: 0.45 }; } if (!a.nobBrk) { Sp('nmLay', 0.62); Sp('nobStep', 1.34); } } }
    return r;
  };
}
const nmFist = (q, h, E) => {
  const n = Math.max(1, Math.ceil(Math.hypot(h.x - E.x, h.y - E.y))), C = { o: '#2a1820', d: '#5a3a38', m: '#a8786a', l: '#dcae94' }; for (const [w, c] of [[2, '#08080d'], [1, '#272836']]) for (let i = Math.round(n * 0.3); i <= n - 2; i++) { q.fillStyle = c; q.fillRect(Math.round(lerp(E.x, h.x, i / n)) - w, Math.round(lerp(E.y, h.y, i / n)) - w, w * 2 + 1, w * 2 + 1); }
  ['.ooo.', 'ollmo', 'omdmo', '.ooo.'].forEach((w, j) => { for (let i = 0; i < 5; i++) if (w[i] !== '.') { q.fillStyle = C[w[i]]; q.fillRect(Math.round(h.x) - 2 + i, Math.round(h.y) - 2 + j, 1, 1); } });
};
Object.assign(FX_KINDS, {
  // (Knock Knock) what his knuckles leave over you: two black marks side by side for each, until that one comes back
  nmPrint(q, e, u, dt) {
    const a = e.a, b = e.b; if (View.F.act !== a || a.done && b.nobT == null || b.nobT != null || e.u.down) { e.life = 0; return; } const v = View.of(e.u); if (!v) return; const s = View.F.t, near = clamp((s - b.L + 0.5) / 0.5, 0, 1), x = Math.round(v.x + 4 - e.n * 6), y = Math.round(v.y + (v.lift || 0) - (e.u.kind === 'hero' ? 36 : 47) - (dt < 0.12 ? 3 * (1 - dt / 0.12) : 0));
    for (const i of [0, 1]) { q.fillStyle = '#07060c'; q.fillRect(x + i * 2 - 1, y - 1, 3, 5); q.fillStyle = nobOilC(Math.floor(s * (3 + 12 * near)) + i + e.n); q.fillRect(x + i * 2, y, 1, 3); } if (dt < 0.1) { q.fillStyle = '#ffffff'; q.fillRect(x - 3, y + 1, 8, 1); }
  },
  // (Borrow You) the arc you were swung through
  nmSweep(q, e) {
    const a = e.a; if (View.F.act !== a || a.nobBrk && a.nobBrk.def.k === 'slab' || nmEarly(a)) { e.life = 0; return; } const t = nmNow(a); if (t > NBY.b[3] + 0.1) return; const C = ['#f4f2f6', '#a8a4b8', '#5e5a72'], f = -View.dirOf(a.actor), P = []; for (let i = 0; i < 15; i++) { const z = t - i * 0.009; P.push(z < 2.9 || z > NBY.go ? null : nmBody(a, z)); }
    for (let i = 0; i < 14; i++) { const A = P[i], B = P[i + 1]; if (!A || !B || Math.abs(A.r - B.r) < 4) continue; const R = r => [f * Math.sin(r * D2R), -Math.cos(r * D2R)], [ax, ay] = R(A.r), [bx, by] = R(B.r); for (const [l, w] of [[24, 2], [17, 1], [9, 1], [27, 1]]) { const x0 = A.X + ax * l, y0 = A.y - A.up - 22 + ay * l, x1 = B.X + bx * l, y1 = B.y - B.up - 22 + by * l, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k < n; k++) { if (hash2(i * 3 + (k >> 3), l, 9) < 0.15 + i / 22) continue; q.fillStyle = l === 27 ? nobOilC(i >> 2) : C[Math.min(2, Math.floor(i / 5))]; q.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), w, w); } } }
  },
  nmGrip(q, e) { const a = e.a; if (View.F.act !== a || a.nobBrk && a.nobBrk.def.k === 'slab' || nmEarly(a)) { e.life = 0; return; } const t = nmNow(a); if (t < NBY.grab || t > NBY.go) return; const h = nmBody(a, t).h; nmFist(q, h, h.el); },
  // (Pull the Rug) grit off the top of the wave, and the wind of the pull
  nmCrest(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = nmNow(a), N = a.nb; for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const z = t - i * 0.03, X = nmWave(a, j, z); if (X == null || X < -30) continue; for (let m = 0; m < 4; m++) { const n = Math.floor(z * 33), r = hash2(n, m, 13 + j), y = FLOOR_TOP + 6 + (AH - FLOOR_TOP - 30) * hash2(n, m, 14), s = t - z, up = (j ? 30 : 19) + (30 + 50 * r) * s - 200 * s * s; if (r < 0.45 || up < 0) continue; q.fillStyle = r > 0.8 ? '#d8d0e0' : '#8a7ca4'; q.fillRect(Math.round(X - View.dirOf(a.actor) * 20 * s * r), Math.round(y - up), r > 0.7 ? 2 : 1, r > 0.7 ? 2 : 1); } }
    const s = t - N.y; if (s > -0.02 && s < 0.4 && !a.nobBrk && !nmEarly(a)) { const hx = nmRugX(a), k = clamp(s / 0.4, 0, 1), C = ['#f4f2f6', '#a8a4b8', '#5e5a72']; for (let i = 0; i < 26; i++) { const r = hash2(i, 6, 15), y = FLOOR_TOP + 4 + (AH - FLOOR_TOP - 20) * hash2(i, 7, 15), x1 = lerp(-60, hx, Math.min(1, k * 2.4 + 0.2 * r)), x0 = lerp(-60, hx, clamp(k * 1.7 - 0.3 - 0.3 * r, 0, 1)); for (let x = x0; x < x1; x += 4) { if (hash2(Math.floor(x / 14), i, 3) < 0.35 + 0.5 * k) continue; q.fillStyle = i % 8 === 3 ? nobOilC(i) : C[Math.min(2, Math.floor(k * 3))]; q.fillRect(Math.round(x), Math.round(y), 4, 1); } } }
  },
});
FX_FLOOR.add('nmCrest');
{
  const tok = n => (S, t) => { const f = [392, 523, 659][n]; S.burst(t, { dur: 0.03, f: f * 3, q: 4, gain: 0.2 }); S.tone(t, 0.16, { type: 'triangle', f0: f, f1: f * 0.97, gain: 0.12, attack: 0.002 }); }, hit = n => (S, t) => { const f = [392, 523, 659][n]; S.thump(t, { f0: 180, f1: 40, dur: 0.3, gain: 0.5 }); S.burst(t, { dur: 0.06, f: 1400, f1: 500, type: 'lowpass', gain: 0.35 }); S.tone(t, 0.34, { type: 'triangle', f0: f, f1: f * 0.94, gain: 0.14, attack: 0.002 }); };
  for (const n of [0, 1, 2]) { SOUNDS['knTok' + n] = tok(n); SOUNDS['knHit' + n] = hit(n); }
}
Object.assign(SOUNDS, {
  knAir(S, t) { S.burst(t, { dur: 0.025, f: 1800, q: 3, gain: 0.06 }); }, nmSnap(S, t) { S.burst(t, { dur: 0.018, f: 3200, q: 2, gain: 0.35 }); S.burst(t + 0.012, { dur: 0.04, f: 1500, q: 4, gain: 0.25 }); },
  nmSwing(S, t) { S.swish(t - 0.04, { dur: 0.22, f0: 300, fp: 1500, f1: 400, q: 0.8, gain: 0.2, peak: 0.6 }); }, nmStone(S, t) { S.burst(t, { dur: 0.35, f: 240, f1: 130, type: 'lowpass', gain: 0.28 }); },
  nmRoad(S, t) { S.thump(t, { f0: 90, f1: 34, dur: 0.5, gain: 0.45 }); S.swish(t, { dur: 1.3, f0: 260, fp: 900, f1: 200, q: 0.5, gain: 0.16, peak: 0.2, pan: -0.5 }); }, nmRoad2(S, t) { S.thump(t, { f0: 110, f1: 28, dur: 0.7, gain: 0.6 }); S.swish(t, { dur: 1.4, f0: 300, fp: 1300, f1: 180, q: 0.5, gain: 0.24, peak: 0.2, pan: -0.5 }); },
  nmPull(S, t) { S.swish(t - 0.04, { dur: 0.36, f0: 400, fp: 3600, f1: 2200, q: 0.7, gain: 0.32, peak: 0.6, pan: 0.4 }); S.thump(t + 0.12, { f0: 160, f1: 40, dur: 0.2, gain: 0.4 }); }, nmLay(S, t) { S.swish(t, { dur: 0.4, f0: 1200, fp: 700, f1: 200, q: 0.6, gain: 0.18, peak: 0.3, pan: -0.4 }); S.thump(t + 0.34, { f0: 100, f1: 36, dur: 0.35, gain: 0.4 }); },
});
