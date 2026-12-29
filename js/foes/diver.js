'use strict';
// THE DIVER, drawn: his suit, his hose, effects, sounds, entrance and fall (moves: diver-moves.js). The look picked 2026-12-19 (C, the Deep Ox:
// docs/look/foes/area3act2/3-diver.png).
//
// bt: how far the whole barrel of him is tipped forward, tip: his helmet over that, op: how far his claws are open, hot: how bright the windows burn.
// The hose is drawn on the stage (it goes up out of the picture): v.dvrBack is where it joins him.

const DVRK = { hip: 19, sh: 18, thigh: 8.6, shin: 9, headUp: 27, arm: 17, step: 11, lift: 6, pal: {}, ramps: Object.assign({}, EDG_R, { plate: ['#0a0c12', '#262c3a', '#4c566c', '#98a6c0'], plateF: ['#06070b', '#161a24', '#2c3342', '#566078'], iron: ['#0b0b10', '#24252f', '#4a4c5c', '#a4a8ba'] }) };
const DVR_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 13, fb: -12, lean: 2, tip: 0, rHx: -16, rHy: -15, lHx: 25, lHy: -17, bt: 0, op: 16, hot: 0 })), P = { idle: b({}) }; P.home = P.idle;
  P.dvWalk = b({ adv: 0.86, ff: 18, fb: -15, drop: 3, lean: 7, bt: 6, rHx: -8, rHy: -20, lHx: 28, lHy: -24 }); P.dvHome = b({ adv: 0.2, ff: -9, fb: 11, lean: -2, bt: -3 });
  // ---- boots
  P.dvLift = b({ adv: 1, ff: 18, ffy: 22, fb: -10, lean: -8, bt: -12, rHx: -22, rHy: -28, lHx: 22, lHy: -38, op: 30 }); P.dvStamp = b({ adv: 1, ff: 25, fb: -13, drop: 6, lean: 9, bt: 9, rHx: -14, rHy: -18, lHx: 32, lHy: -20, op: 22 }); P.dvStampF = b({ drop: 8, bt: 12 }, P.dvStamp);
  P.dvHopA = b({ adv: 1, drop: 10, lean: 4, bt: 10, rHx: -14, rHy: -14, lHx: 24, lHy: -14 }); P.dvHop = b({ adv: 1, jy: 34, ff: 12, fb: -8, ffy: 9, fby: 7, lean: 0, bt: -8, rHx: -26, rHy: -42, lHx: 30, lHy: -44, op: 34 }); P.dvLand = b({ adv: 1, ff: 22, fb: -18, drop: 11, lean: 6, bt: 14, rHx: -24, rHy: -12, lHx: 36, lHy: -12, op: 30 }); P.dvLandF = b({ drop: 13, bt: 17 }, P.dvLand);
  // ---- valves
  P.dvSwell = b({ drop: 4, lean: -4, bt: -9, tip: -8, rHx: -20, rHy: -20, lHx: 24, lHy: -24, hot: 0.4 }); P.dvBlow = b({ ff: 17, drop: 4, lean: 8, bt: 10, tip: 6, rHx: -20, rHy: -18, lHx: 28, lHy: -16, hot: 0.2 });
  P.dvValve = b({ ff: 16, fb: -14, drop: 8, lean: -2, bt: -5, rHx: -24, rHy: -28, lHx: 32, lHy: -30, op: 34, hot: 1 }); P.dvSteam = b({ ff: 19, fb: -15, drop: 8, lean: 9, bt: 13, tip: 4, rHx: -26, rHy: -34, lHx: 37, lHy: -34, op: 38, hot: 1 }); P.dvSteamB = b({ bt: 9, rHy: -30, lHy: -38 }, P.dvSteam);
  // ---- head down
  P.dvScrape = b({ ff: 10, fb: -18, drop: 6, lean: 8, bt: 22, tip: 10, rHx: -22, rHy: -26, lHx: 20, lHy: -16 }); P.dvScrapeB = b({ adv: -0.08, fb: -22, drop: 9, bt: 28, tip: 14, rHx: -27, rHy: -30, hot: 0.8 }, P.dvScrape);
  P.dvRunA = b({ adv: 0.35, ff: 20, fb: -16, ffy: 4, drop: 5, lean: 15, bt: 30, tip: 12, rHx: -24, rHy: -34, lHx: 18, lHy: -14, hot: 0.8 }); P.dvRunB = b({ adv: 0.7, ff: -12, fb: 17, fby: 5, lean: 17, bt: 32 }, P.dvRunA);
  P.dvButt = b({ adv: 1, ff: 24, fb: -20, drop: 8, lean: 22, bt: 36, tip: 16, rHx: -24, rHy: -32, lHx: 16, lHy: -10, hot: 1 }); P.dvButtF = b({ lean: 17, bt: 24, tip: -2, drop: 6 }, P.dvButt);
  // ---- off the ground
  P.dvHang = b({ ff: 9, ffy: 2, fb: -6, fby: 4, lean: 3, bt: 12, tip: 10, rHx: -18, rHy: -16, lHx: 24, lHy: -14 }); P.dvPull = b({ ff: -2, ffy: 8, fb: -16, fby: 13, lean: 4, bt: 26, tip: 4, rHx: -20, rHy: -30, lHx: 20, lHy: -18, hot: 0.6 });
  P.dvSwing = b({ ff: 26, ffy: 16, fb: 15, fby: 12, lean: -8, bt: -30, tip: -10, rHx: -24, rHy: -34, lHx: 30, lHy: -38, op: 34, hot: 1 }); P.dvSwingF = b({ bt: -44, ffy: 24, fby: 20 }, P.dvSwing); P.dvTurn = b({ bt: -10, ff: 12, ffy: 12, fb: -8, fby: 10, op: 30, hot: 0.8 }, P.dvSwing); P.dvSwingB = b({ ff: 4, ffy: 8, fb: -24, fby: 22, lean: 8, bt: 34, tip: 10, rHx: -28, rHy: -38, lHx: 28, lHy: -24, op: 34, hot: 1 });
  // ---- claws
  P.dvWide = b({ adv: 1, ff: 16, fb: -14, drop: 4, lean: -5, bt: -7, rHx: 10, rHy: -50, lHx: 34, lHy: -42, op: 40 }); P.dvShut = b({ adv: 1, ff: 20, fb: -16, drop: 6, lean: 10, bt: 9, rHx: 25, rHy: -22, lHx: 32, lHy: -17, op: 12 });
  P.dvEase = b({ op: 24, bt: 4, rHx: 24, lHx: 34, drop: 4, hot: 0.5 }, P.dvShut); P.dvCrush = b({ op: 4, bt: 12, drop: 8, rHx: 26, rHy: -21, lHx: 30, hot: 1 }, P.dvShut); P.dvCrushB = b({ op: 1, bt: 16, drop: 10, tip: 8, rHx: 27, rHy: -20, lHx: 29, hot: 1 }, P.dvShut);
  P.dvClawA = b({ adv: 1, ff: 13, fb: -14, drop: 4, lean: -6, bt: -10, rHx: -24, rHy: -42, lHx: 26, lHy: -24, op: 36 }); P.dvClawHit = b({ adv: 1, ff: 21, fb: -16, drop: 7, lean: 13, bt: 14, rHx: 34, rHy: -32, lHx: 8, lHy: -16, op: 22 }); P.dvClawHitF = b({ rHx: 31, rHy: -18, drop: 9, bt: 18 }, P.dvClawHit);
  P.dvClawB = b({ adv: 1, ff: 18, fb: -15, drop: 7, lean: 4, bt: 10, rHx: 12, rHy: -16, lHx: 14, lHy: -10, op: 34 }); P.dvClawBHit = b({ adv: 1, ff: 21, fb: -16, drop: 3, lean: 8, bt: -6, rHx: -14, rHy: -18, lHx: 39, lHy: -40, op: 22 }); P.dvClawBF = b({ lHx: 34, lHy: -52, bt: -13, drop: 1 }, P.dvClawBHit);
  // ---- the hose
  P.dvFeel = b({ lean: 2, bt: 6, tip: 12, rHx: -27, rHy: -32, lHx: 20, lHy: -20, op: 30 }); P.dvGrip = b({ drop: 4, lean: 5, bt: 10, tip: 4, rHx: -28, rHy: -46, lHx: 4, lHy: -52, op: 8, hot: 0.5 }); P.dvStrain = b({ ff: 18, fb: -18, drop: 10, lean: 9, bt: 22, tip: 12, rHx: -24, rHy: -50, lHx: 2, lHy: -54, op: 4, hot: 1 });
  P.dvRip = b({ ff: 22, fb: -18, drop: 8, lean: 14, bt: 26, rHx: 18, rHy: -44, lHx: 32, lHy: -42, op: 4, hot: 1 }); P.dvRipF = b({ ff: 20, fb: -18, drop: 6, lean: -3, bt: -10, tip: -14, rHx: -30, rHy: -36, lHx: 38, lHy: -40, op: 38, hot: 1 }); P.dvFree = b({ ff: 17, fb: -15, drop: 6, lean: 8, bt: 14, hot: 0.8, rHx: -18, rHy: -12, lHx: 30, lHy: -14, op: 28 });
  P.guard = b({ drop: 5, lean: -2, bt: 2, rHx: 14, rHy: -34, lHx: 29, lHy: -36, op: 10 }); P.daze = b({ drop: 8, lean: 7, bt: 20, tip: 14, rHx: -10, rHy: -8, lHx: 26, lHy: -8, op: 26, hot: -0.6 });
  P.arDrop = b({ ff: 9, fb: -8, ffy: 2, rHx: -24, rHy: -34, lHx: 30, lHy: -36, op: 30 }); P.flHit = b({ lean: -8, bt: -20, tip: -12, rHx: -28, rHy: -38, lHx: 30, lHy: -42, op: 36 }); P.flKnee = b({ ff: 18, fb: -17, drop: 12, lean: 6, bt: 24, tip: 14, rHx: -8, rHy: -6, lHx: 28, lHy: -6, hot: -0.5 }); P.flSit = b({ ff: 22, fb: 12, drop: 15, lean: -4, bt: -8, tip: 22, rHx: -20, rHy: -5, lHx: 26, lHy: -5, op: 30, hot: -1.4 });
  return P;
})();
const dvrLit = k => (k < -0.9 ? EDG_OUT : k < -0.2 ? EDG_OUT.slice(0, 2).concat(EDG_FIRE.slice(0, 2)) : k > 0.6 ? EDG_FIRE.slice(1).concat([PK('#ffffff')]) : EDG_FIRE);
edgArt('diver', DVR_POSES, p => {
  const R = castRampsOnly(DVRK), G = clbRig(DVRK, p), b = { x: 1 + G.lean * 0.6, y: G.hipY - 16 }, q0 = castAt({ x: b.x, y: b.y + 14 }, p.bt), q = (x, y) => q0(x, y - 14), hc = q(11 + G.lean * 0.4, -14), h0 = castAt(hc, p.bt * 0.7 + p.tip), h = (x, y) => h0(x, y), lit = dvrLit(p.hot || 0); prBegin(-74, -112, 86, 18);
  const arm = (s, t, W) => { const m = clbMix(s, t, 0.5), L = Math.hypot(t.x - s.x, t.y - s.y) || 1, B = Math.sqrt(Math.max(0, 16 * 16 - L * L / 4)), side = t.x > s.x ? 1 : -1; return { x: m.x - (t.y - s.y) / L * B * side * (W ? 1 : 1), y: m.y + (t.x - s.x) / L * B * side }; };
  const sL = q(8, -6), sR = q(-10, -8), fit = (s, t) => { const L = Math.hypot(t.x - s.x, t.y - s.y); return L > 31 ? clbMix(s, t, 31 / L) : t; }, hL = fit(sL, { x: p.lHx + G.lean, y: p.lHy + p.drop * 0.5 }), hR = fit(sR, { x: p.rHx + G.lean, y: p.rHy + p.drop * 0.5 }), eL = arm(sL, hL), eR = arm(sR, hR);
  // the end of the hose, or what's left of it
  const j = q(-14, -8); edgHose(p.dvrCut > 0.5 ? clbSmooth([j, clbOff(j, -7, 1), clbOff(j, -11 - p.sw * 0.4, 9)], 5) : clbSmooth([j, clbOff(j, -8, -2), clbOff(j, -12, -9)], 5), 4, R); prPart(); prCap(q(-13, -11), q(-16, -5), 3.4, 3.4, R.brass);
  prPart(); prCap(sL, eL, 5.6, 5, R.plateF); edgClaw(eL, hL, R, R.plateF, p.op);
  for (const [L, W] of [[G.back, R.plateF], [G.front, R.plate]]) { prPart(); prCap(L.H, L.K, 6, 6, W); prPart(); prCap(L.K, L.F, 6, 6.6, W); prPart(); prEll(L.K, 5, 4.6, R.brassF); prPart(); prPoly([clbOff(L.F, -8, -4), clbOff(L.F, 6, -5), clbOff(L.F, 12, 0), clbOff(L.F, 12, 2.6), clbOff(L.F, -9, 2.6)], R.lead, 0.95); prLine(clbOff(L.F, -8, 0.4), clbOff(L.F, 11, 0.4), R.lead.h, true); }
  prPart(); prPoly([q(-17, -10), q(-8, -18), q(10, -17), q(18, -8), q(17, 8), q(9, 19), q(-10, 19), q(-18, 8)], R.plate, 1); for (const y of [-3, 9]) { prLine(q(-18, y), q(18, y), R.plate.d, true); for (let x = -15; x < 17; x += 4) prDot(q(x, y + 2), R.plate.h); } prLine(q(2, -17), q(3, 18), R.plate.d, true); prPart(); prCap(q(-11, 18), q(10, 18), 2.6, 2.6, R.brassF); edgPort(q(-8, 3), 3, R, lit);
  prPart(); prPoly([h(-12, 9), h(-12, -4), h(-6, -11), h(6, -11), h(13, -4), h(13, 7), h(8, 10)], R.plate, 1); prPart(); prCap(h(-12, 9), h(10, 10), 2, 2, R.brass); for (const s of [-8, -3, 2, 7]) prDot(h(s, 8), R.brass.h); for (const [x, y, r] of [[7, -1, 4], [-3, -2, 3], [2, -8, 2]]) edgPort(h(x, y), r, R, lit);
  prPart(); prCap(sR, eR, 6, 5.4, R.plate); prPart(); prEll(clbOff(sR, -1, -1), 7, 6.4, R.brass); edgClaw(eR, hR, R, R.plate, p.op);
}, {
  hitY: 36, rim: '#ffd8a0', art: { tall: 80, wide: 64, hitY: 36, hitX: 8, front: 24, face: { x: 14, y: -48, size: 32 }, mass: 2, stepSfx: 'dvrStep' }, wants: v => pulUpNow(v.u), wantPose: () => 'dvHang',
  // He breathes, slowly, and the whole of him lifts with it and the windows get brighter. A claw opens and shuts. The helmet turns a little to look at you
  live(p, q, still) { const s = Math.sin(q * 1.1); p.drop += 1 - s; p.bt += 1.6 * s; p.hot += 0.3 * s; p.rHy += 1.6 * Math.sin(q * 1.1 - 0.6); p.lHy += 1.6 * Math.sin(q * 1.1 - 0.9); const c = q % 7, k = castBump(c, 2.2, 4, 0.2, 0.2) * still; p.op += 14 * k * Math.abs(Math.sin(q * 5)); p.lHy -= 5 * k; const n = castBump(c, 4.8, 6.6, 0.5, 0.5) * still; p.tip += 9 * n; },
  state(v, p, t, a, w) {
    p.dvrCut = v.u.pulNever && (v.dvrT == null || t > v.dvrT) ? 1 : 0; const G = clbRig(DVRK, p), q0 = castAt({ x: 1 + G.lean * 0.6, y: G.hipY - 2 }, p.bt), q = (x, y) => q0(x, y - 14); v.dvrBack = w(clbOff(q(-14, -8), -12, -9)); v.dvrHelm = w(q(22, -14)); v.dvrMid = w(q(0, 0)); if (pulUpNow(v.u) && !a) { p.bt += 5 * Math.sin(t * 1.5); p.ff += 2 * Math.sin(t * 2.2); p.fb += 2 * Math.sin(t * 2.2 - 0.6); }
    const L = { x: p.lHx + G.lean, y: p.lHy }, Rr = { x: p.rHx + G.lean, y: p.rHy }, two = a && a.id === 'dvrClaw' && a.bi === 1, hd = a && (a.id === 'dvrButt'), m = two ? L : Rr, by = two ? 1 : hd ? 2 : 0; if (v.dvrBy !== by) { v.dvrBy = by; if (v.clbTr) v.clbTr.length = 0; }
    if (hd) clbTrail(v, t, w(q(16, -26)), w(q(24, -8))); else clbTrail(v, t, w(clbOff(m, 4, -10)), w(clbOff(m, 14, 6)));
  },
});
// the skin of it without a person's letters
function castRampsOnly(K) { if (!K.R) { K.R = {}; for (const k in K.ramps) K.R[k] = clbRamp(K.ramps[k]); K.R.wood = K.R.wood || clbRamp(['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48']); } return K.R; }
NUM_STYLE.diver = { slant: 0, line: '#0a0c12', drop: '#262c3a', fill: ['#ffffff', '#fff6d0', '#ffc450', '#e06818', '#5c1c08'] };

// ---------------------------------------------------------------- where the swing takes him
const DVR_TOP = { y: -60 };
function dvrPath(a, u, t) {
  const B = a.blows; if (a.id !== 'dvrPend' || B.length < 2) return null; if (!a.dvrK) {
    const dir = u.x > (a.target || u).x ? -1 : 1, h = b => { const g = b.tgt || a.target; return { x: g.x - dir * 14, y: (g.pulY || g.y) + 2 }; }, H = { x: u.x, y: u.pulY - PUL_BY }, K = [[a.t0 + 0.3, H], [a.t0 + 0.95, { x: u.x - dir * 64, y: H.y - 34 }]], f = h(B[0]); K.push([B[0].L - 0.2, { x: lerp(u.x, f.x, 0.5), y: Math.max(f.y, u.pulY) - 2 }]);
    // (2026-12-20) over and back, over and back: through somebody at the bottom of each, and up the far side before he comes again
    B.forEach((b, i) => { const p = h(b), n = B[i + 1]; K.push([b.L, p]); if (n) { const g = h(n), d = n.L - b.L; K.push([b.L + d * 0.5, i % 2 ? { x: Math.min(dir * p.x, dir * g.x) * dir - dir * 104, y: Math.min(p.y, g.y) - 70 } : { x: Math.max(dir * p.x, dir * g.x) * dir + dir * 92, y: Math.min(p.y, g.y) - 76 }]); } });
    const last = B[B.length - 1].L; K.push([last + 0.22, { x: lerp(h(B[B.length - 1]).x, u.x, 0.55), y: u.pulY - 8 }]); K.push([last + 0.6, { x: u.x - dir * 34, y: H.y - 18 }]); K.push([last + 1.05, H]); a.dvrK = K;
  }
  const K = a.dvrK; if (t <= K[0][0] || t >= K[K.length - 1][0]) return null; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const g = j => K[clamp(j, 0, K.length - 1)], A = g(i), C = g(i + 1), Z = g(i - 1), D = g(i + 2), k = (t - A[0]) / (C[0] - A[0]), d = C[0] - A[0];
  const hm = c => { const m0 = (C[1][c] - Z[1][c]) / Math.max(0.01, C[0] - Z[0]) * d, m1 = (D[1][c] - A[1][c]) / Math.max(0.01, D[0] - A[0]) * d, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * A[1][c] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * C[1][c] + (k3 - k2) * m1; }; return { x: hm('x'), y: hm('y') };
}
{ const po0 = View.poseOf; View.poseOf = function (v, t) { const r = po0.call(this, v, t), a = this.F && this.F.act; if (v.u.kind !== 'diver') return r; const P = a && a.actor === v.u && pulUpNow(v.u) ? dvrPath(a, v.u, t) : null; if (P) { r.dx = (r.dx || 0) + Math.round(P.x - v.u.x); r.dy = (r.dy || 0) + Math.round(P.y - v.u.y); } return r; }; }

// ---------------------------------------------------------------- effects
const DVR_STM = ['#dde3ee', '#b9c3d6', '#949fb8', '#646f8c'];
FX_KINDS.dvrSteam = (q, e, u, dt) => { for (let i = 0; i < (e.n || 26); i++) { const z = j => hash2(i, j, e.seed || 3), s = clamp(u * 1.5 - z(1) * 0.5, 0, 1); if (s <= 0 || s >= 1) continue; const a = ((e.ang || 0) + (z(2) - 0.5) * (e.sp || 50)) * D2R, L = (e.len || 70) * easeOut(s) * (0.5 + 0.7 * z(3)), r = Math.round((2 + 7 * s) * (1 - s * 0.35) * (e.s || 1)), x = e.x + Math.cos(a) * L, y = e.y + Math.sin(a) * L - 16 * s * s; if (z(4) < s - 0.35) continue; for (let Y = -r; Y <= r; Y++) { const w = Math.round(Math.sqrt(r * r - Y * Y) * (0.86 + 0.28 * hash2(i, Y, 5))); if (w < 1) continue; q.fillStyle = DVR_STM[Y > r * 0.45 ? 3 : s < 0.3 ? 0 : s < 0.6 ? 1 : 2]; q.fillRect(Math.round(x - w), Math.round(y + Y * 0.8), w * 2, 1); } } };
function dvrBub(q, x, y, r, t) { const w = 1 + 0.06 * Math.sin(t * 9), h = 1 / w; for (let a = 0; a < 360; a += 4) { const A = a * D2R, X = x + Math.cos(A) * r * w, Y = y + Math.sin(A) * r * h; q.fillStyle = a > 180 && a < 300 ? EDG_WATER[4] : a > 150 ? EDG_WATER[3] : EDG_WATER[1]; q.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2); } q.globalAlpha = 0.32; for (let Y = -r; Y <= r; Y++) { const W = Math.sqrt(r * r - Y * Y) * w; q.fillStyle = EDG_WATER[Y < -r * 0.2 ? 2 : 1]; q.fillRect(Math.round(x - W), Math.round(y + Y * h), Math.round(W * 2), 1); } q.globalAlpha = 1; for (let a = 205; a < 250; a += 4) { const A = a * D2R; q.fillStyle = '#ffffff'; q.fillRect(Math.round(x + Math.cos(A) * r * 0.7), Math.round(y + Math.sin(A) * r * 0.7), 2, 2); } q.fillStyle = '#ffffff'; q.fillRect(Math.round(x + r * 0.4), Math.round(y + r * 0.45), 2, 2); }
ART.diver.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows, WET = EDG_WATER.slice().reverse(), lump = n => (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x - dir * 6, y: v.u.pulY || v.u.y, n, w: 34, sp: 200, t0: b.L, life: 0.95, seed: b.i + 4 }); if (o) { play('edgHeavy', b.L); shake(b.L, 4); } }, valve = (T, ang, o) => { const p = av.dvrMid; if (p) Fx.kind('dvrSteam', Object.assign({ x: p.x, y: p.y - 10, ang, t0: T, life: 0.6, n: 16, len: 40, seed: Math.floor(T * 9) & 31 }, o)); };
  if (['dvrBoots', 'dvrPress', 'dvrClaw'].includes(id)) for (const s of [0.18, 0.4]) at('s' + s, T0 + s, T => { play('dvrStep', T); Fx.dust({ x: av.x, y: u.y, dir: -dir, n: 4, t0: T }); });
  if (id === 'dvrBoots') { at('c', T0 + 0.7, T => play('dvrHiss', T, { k: 1.2 })); edgLand(X, 0, { snd: 'edgHeavy', amp: 4, any: lump(9), up: -14 }); at('h', B[0].L + 0.46, T => { play('edgWind', T, { dur: 0.3 }); valve(T, 90, { n: 22 }); }); edgLand(X, 1, { snd: 'dvrSlam', amp: 8, any: lump(20) }); }
  if (id === 'dvrBubble') B.forEach((b0, i) => { const T1 = b0.L - 0.94; at('b' + i, T1, T => { play('dvrBlub', T, { k: 1 + i * 0.08 }); const h = b0.tgt || a.target; edgDo(T, 0.94, (q, uu, dt, tt) => { const H = av.dvrHelm || { x: u.x + dir * 30, y: u.y - 46 }; if (!b0.dvrA) b0.dvrA = { x: H.x, y: H.y }; const A = b0.dvrA, k = clamp((tt - T) / (b0.L - T), 0, 1), r = Math.round(lerp(4, 17, easeOut(clamp(k * 2.4, 0, 1)))), e = k < 0.75 ? k / 0.75 * 0.7 : 0.7 + 0.3 * ((k - 0.75) / 0.25) ** 2, x = lerp(A.x, h.x - dir * 8, e), y = lerp(A.y, h.y - 26, e) - 22 * Math.sin(k * Math.PI) + 4 * Math.sin(tt * 4 + i); if (b0.grade && tt >= b0.L) return; dvrBub(q, x, y, r, tt + i); }); }); X.hit(i, (b, x, y, o) => { play('dvrPop', b.L); shake(b.L, o ? 1.4 : 3); Fx.kind('edgSplash', { x: x - dir * 4, y: y - 4, fy: (b.tgt || a.target).y, s: 1.1, t0: b.L, life: 0.6, seed: i + 5 }); Fx.kind('krFloorRing', { x, y: (b.tgt || a.target).y, r: 22, t0: b.L, life: 0.36, floor: true, seed: 3 }); if (!o) Fx.star({ x, y, t0: b.L, size: 9 }); }); });
  if (id === 'dvrButt') { at('s', T0 + 0.5, T => { play('dvrHiss', T); valve(T, dir > 0 ? 200 : -20, { n: 24, len: 60 }); }); for (const s of [0.36, 0.7]) at('k' + s, T0 + s, T => { play('dvrScrape', T); Fx.dust({ x: u.x - dir * 16, y: u.y, dir: -dir, n: 8, t0: T }); }); for (const s of [1.1, 1.3]) at('r' + s, T0 + s, T => { play('dvrStep', T); shake(T, 1.6); Fx.dust({ x: av.x - dir * 8, y: u.y, dir: -dir, n: 8, t0: T }); }); edgStreak(X, 0, 0.22, 0.36, ['#ffffff', '#ffc450', '#e06818', '#5c1c08'], { wide: 1 }); edgLand(X, 0, { snd: 'dvrBell', amp: 8, spray: ['#ffffff', '#ffc450', '#e06818'], any: lump(12) }); }
  if (id === 'dvrBends') {
    for (const s of [0.5, 0.74, 0.94]) at('v' + s, T0 + s, T => { play('dvrHiss', T, { k: 0.7 + s * 0.5 }); valve(T, dir > 0 ? -120 : -60, { n: 12 }); valve(T, 90, { n: 10 }); });
    // one valve at a time: it spits first, and then it's a jet at one of you
    B.forEach((b, i) => { const V0 = () => ({ x: u.x + dir * [34, 6, 30, 14][i % 4], y: u.y - [44, 66, 22, 54][i % 4] }); X.pre(i, 0.4, 'v', (q, T) => { const M = V0(); play('dvrHiss', T, { k: 1 + i * 0.12 }); Fx.kind('dvrSteam', { x: M.x, y: M.y, ang: dir > 0 ? -50 : -130, n: 12, len: 26, t0: T, life: 0.3, seed: i + 9 }); });
      X.pre(i, 0.18, 's', (b, T, v) => { if (!v) return; play(i === B.length - 1 || !i ? 'dvrRoar' : 'dvrHiss', T, { k: 0.8 }); const M = V0(), A = { x: v.u.x, y: v.u.y - 26 }, ang = Math.atan2(A.y - M.y, A.x - M.x) / D2R, len = Math.hypot(A.x - M.x, A.y - M.y) * 1.1; for (let s = 0, n = 0; s < 0.3; s += 0.03, n++) Fx.kind('dvrSteam', { x: M.x, y: M.y, ang, sp: 12, len, n: 13, s: 1.5, t0: T + s, life: 0.46, seed: n + 2 + i * 11 }); }); });
    B.forEach((b, i) => edgLand(X, i, { snd: 'dvrPuff', amp: 2.4, spray: DVR_STM }));
  }
  if (id === 'dvrPend') {
    at('c', T0 + 0.5, T => play('skfCreak', T, { k: 0.7 })); at('d', T0 + 0.9, T => play('skfCreak', T, { k: 0.55 })); const tr = k => (b, T) => { play('edgWind', T, { dur: 0.5, k: 1.6 }); if (k) play('skfCreak', T - 0.04, { k: 0.5 + k * 0.06 }); const S = []; edgDo(T, 0.7, (q, uu, dt, tt) => { const m = av.dvrMid; if (m && (!S.length || S[S.length - 1].t < tt)) S.push({ t: tt, x: m.x, y: m.y }); for (let i = 1; i < S.length; i++) { for (let j = -4; j <= 4; j++) { const g = 1 - (tt - S[i].t) / (0.07 + 0.17 * hash2(j, 3, 5)); if (g <= 0) continue; A1FX.ln(q, S[i - 1].x, S[i - 1].y + j * 6 * g, S[i].x, S[i].y + j * 6 * g, j % 2 ? EDG_FIRE_H[g > 0.6 ? 0 : 1] : DVR_STM[g > 0.6 ? 0 : 2], g, j % 2 ? 1 : 2); } } }); };
    B.forEach((b, i) => { X.pre(i, 0.26, 'a', tr(i)); edgLand(X, i, { snd: i === B.length - 1 ? 'dvrBell' : 'edgIron', snO: { k: 0.7 }, amp: 4.6, spray: DVR_STM, any: (b, x, y, o, v) => Fx.dust({ x: v.u.x, y: v.u.y, dir: i % 2 ? -dir : dir, n: 6, t0: b.L }) }); });
  }
  if (id === 'dvrPress') { at('o', T0 + 0.8, T => play('dvrHiss', T, { k: 1.3 })); X.hit(0, (b, x, y, o) => { play('edgIron', b.L, { k: o ? 1.3 : 1 }); shake(b.L, 2.4); if (!o) Fx.star({ x, y, t0: b.L, size: 8 }); }); for (const i of [1, 2]) { X.pre(i, 0.2, 'h', (b, T) => { play('dvrHiss', T, { k: 0.8 }); valve(T, -90, { n: 12 }); }); edgLand(X, i, { snd: i === 2 ? 'dvrSlam' : 'edgIron', snO: { k: 0.7 }, amp: 3 + i * 1.4, any: (b, x, y, o, v) => { if (o) return; edgDo(b.L, 0.3, (q, uu) => { for (let s = 0; s < 2; s++) { const R = lerp(34 + s * 8, 10, easeOut(uu)); for (let g = 0; g < 360; g += 12) { const A = g * D2R; A1FX.ln(q, x + Math.cos(A) * R, y + Math.sin(A) * R, x + Math.cos(A) * (R - 6), y + Math.sin(A) * (R - 6), DVR_STM[s * 2], 1 - uu, 1); } } }); } }); } }
  if (id === 'dvrClaw') B.forEach((b, i) => { X.pre(i, 0.18, 'w', (q, T) => play('edgSwish', T, { k: 0.8 + i * 0.15 })); edgStreak(X, i, 0.18, 0.34, ['#ffffff', '#ffe49c', '#cc8c30', '#8c5418'], { wide: 1 }); edgLand(X, i, { snd: 'edgIron', snO: { k: 0.8 + i * 0.2 }, amp: 3.6 + i, spray: ['#ffffff', '#ffe49c', '#cc8c30'] }); });
  if (id === 'dvrCut') {
    at('g', T0 + 0.9, T => play('edgIron', T, { k: 0.8 })); for (const s of [1.1, 1.4, 1.6]) at('c' + s, T0 + s, T => { play('skfCreak', T, { k: 1.4 - s * 0.4 }); shake(T, 1.4); valve(T, dir > 0 ? -140 : -40, { n: 10 }); });
    // the torn end thrashes about up there: a great spout of it, at one of you, and then it flings round and there's another
    B.forEach((b0, i) => X.pre(i, 0.24, 'r', (b, T, v) => { if (!v) return; if (!i) play('dvrTear', T); play('skfWave', T, { k: 1 + i * 0.1 }); shake(T, i ? 3 : 6, 0.26); const n = B[i + 1], Z = n ? Math.min(b.L + 0.2, n.L - 0.26) : b.L + 0.34, p = { x: v.u.x, y: v.u.y - 14 };
      edgDo(T, Z - T + 0.24, (q, uu, dt, tt) => { const M = av.dvrHosE || { x: u.x + dir * 6, y: u.y - 110 }, g = easeOut(clamp((tt - T) / (b.L - T), 0, 1)), o = 1 - clamp((tt - Z) / 0.24, 0, 1); edgStream(q, k => ({ x: lerp(M.x, p.x, k) + 3 * Math.sin(k * 14 - tt * 30), y: lerp(M.y, p.y, k * k * 0.7 + k * 0.3) }), k => 5 + 13 * k, g, tt, o, { n: 9, run: 10, fat: 1.4, seed: 4 + i }); }, { hitBehind: v.u }); }));
    B.forEach((b, i) => edgLand(X, i, { snd: 'edgWater', amp: 6, spray: WET, any: (b, x, y, o, v) => Fx.kind('edgSplash', { x: v.u.x, y: v.u.y - 10, fy: v.u.y, s: 1.7, dx: dir * 60, t0: b.L, life: 0.8, seed: i + 4 }) }));
  }
};
const EDG_FIRE_H = ['#ffc450', '#e06818'];
// the hose, up out of the picture. Torn off, it whips about up there spilling water until it's gone
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, F = V.F, v = e.unit && V.of(e.unit);
    if (F && F.units.some(dvrIs) && F.dvrV !== V) { F.dvrV = V; const st = {}; (V.props = V.props || []).push({ F, t0: -1, t1: 1e9, y: () => { const d = V.vis.find(w => dvrIs(w.u)); return d ? d.y - 2 : -900; }, draw: (q, t) => {
      const d = V.vis.find(w => dvrIs(w.u)); if (!d || !d.dvrBack || !(d.alpha > 0)) return; const u = d.u, B = d.dvrBack, dir = View.dirOf(u), cut = u.pulNever && d.dvrT != null ? t - d.dvrT : -1; if (u.pulNever && cut > 1.6) return; const up = pulUpNow(u), far = Math.abs(d.x - u.x) > 4, top = { x: u.x - dir * (far ? -60 : 18), y: -70 }, k = d.dvrTaut = clamp((d.dvrTaut || 0) + (up ? 0.06 : -0.06), 0, 1); let L;
      if (cut >= 0) { const E = { x: B.x + dir * (20 + 50 * Math.sin(cut * 9) * (1 - cut / 1.8)), y: B.y - 54 - cut * cut * 130 + 20 * Math.sin(cut * 13) }; d.dvrHosE = E; L = clbSmooth([E, { x: lerp(E.x, top.x, 0.3) + 22 * Math.sin(cut * 11 + 1), y: lerp(E.y, top.y, 0.3) }, { x: lerp(E.x, top.x, 0.65) - 16 * Math.sin(cut * 10), y: lerp(E.y, top.y, 0.65) }, top], 8); skfPour(q, E, { x: E.x + dir * 26, y: u.y }, 8, 1, t, clamp(1.5 - cut, 0, 1)); }
      else { const sway = Math.sin(t * 1.1) * 4; L = clbSmooth([B, { x: lerp(B.x - dir * 12, lerp(B.x, top.x, 0.2), k) + sway * 0.3, y: B.y - 24 }, { x: lerp(B.x - dir * 4 + sway, lerp(B.x, top.x, 0.55), k), y: lerp(B.y, top.y, 0.5) }, top], 8); }
      L = L.filter(p => p.y > -74); if (L.length > 1) clbLine(q, st, L, P => edgHose(P, 4, EDG_RAMP), '#98a6c0');
    } }); }
    if (e.type === 'dvrTear' && v) v.dvrT = e.quiet ? -9 : e.t + 1.72;
    return r;
  };
}
ARRIVE.diver = { len: 2.9, keys: [[0, 'arDrop', 0], [1.2, 'arDrop', 0], [1.32, 'dvLandF', 0.1, 'out'], [1.8, 'dvLandF', 0], [2.2, 'dvSwell', 0.36], [2.86, 'idle', 0.5]], at(v, s) { const k = clamp(s / 1.24, 0, 1); return { dx: Math.round(8 * Math.sin(s * 4) * (1 - k)), dy: -Math.round(s < 1.0 ? 260 * (1 - s / 1.0 * 0.82) : 47 * (1 - ((s - 1.0) / 0.24) ** 2) * (s < 1.24 ? 1 : 0)) }; }, cues: [[0.1, () => Sfx.play('skfCreak', 0, { k: 0.6 })], [0.6, () => Sfx.play('skfCreak', 0, { k: 0.7 })], [1.24, (V, v, t) => { Sfx.play('dvrSlam'); V.shake = { t0: t, amp: 8, dir: 0, len: 0.36 }; Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 20, w: 56, sp: 240, t0: t, life: 1, seed: 3 }); Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y, r: 42, t0: t, life: 0.5, floor: true, seed: 2 }); }], [2.1, (V, v, t) => { Sfx.play('dvrHiss'); Fx.kind('dvrSteam', { x: v.u.x, y: v.u.y - 40, ang: -90, sp: 200, t0: t, life: 0.8, n: 26, len: 44 }); }]] };
// the windows go out, one by one, and he sits down
FALL.diver = { len: 3.4, lie: 0.1, keys: [[0, 'flHit', 0.12, 'out'], [0.5, 'flHit', 0], [1.0, 'flKnee', 0.44, 'in'], [1.7, 'flKnee', 0], [2.3, 'flSit', 0.5, 'in'], [3.4, 'flSit', 0]], cues: [[0.3, (V, v, t) => { Sfx.play('dvrHiss', 0, { k: 0.8 }); Fx.kind('dvrSteam', { x: v.u.x, y: v.u.y - 36, ang: -90, sp: 300, t0: t, life: 1, n: 30, len: 60 }); }], [0.98, (V, v, t) => { Sfx.play('edgHeavy', 0, { k: 0.8 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 10, y: v.u.y, dir: s, n: 7, t0: t }); }], [1.5, () => Sfx.play('dvrHiss', 0, { k: 0.5 })], [2.26, (V, v, t) => { Sfx.play('dvrSlam'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 12, y: v.u.y, dir: s, n: 10, t0: t }); }]] };
Object.assign(SOUNDS, {
  dvrStep(S, t) { S.thump(t, { f0: 110, f1: 38, dur: 0.16, gain: 0.34 }); S.ring(t, { f: 240, dur: 0.16, gain: 0.05, parts: [1, 2.76] }); },
  dvrHiss(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.36, { filter: 'highpass', f0: 2600 * k, f1: 4200 * k, q: 0.7, gain: 0.13, attack: 0.03 }); },
  dvrRoar(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 2600, f1: 1300, q: 0.5, gain: 0.34, attack: 0.04 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 500, f1: 200, q: 0.6, gain: 0.2, attack: 0.04 }); },
  dvrPuff(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 2200, f1: 900, q: 0.7, gain: 0.24, attack: 0.006 }); S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.3 }); },
  dvrBlub(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 3; i++) S.swish(t + i * 0.07, { dur: 0.12, f0: (180 + i * 50) * k, fp: (420 + i * 80) * k, f1: (520 + i * 80) * k, q: 7, gain: 0.16, peak: 0.6 }); },
  dvrPop(S, t) { S.burst(t, { dur: 0.016, f: 900, q: 2, gain: 0.34 }); S.thump(t, { f0: 260, f1: 70, dur: 0.16, gain: 0.5 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.7, gain: 0.22, attack: 0.005 }); },
  dvrScrape(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 900, f1: 2100, q: 3, gain: 0.16, attack: 0.03 }); S.ring(t + 0.04, { f: 510, dur: 0.2, gain: 0.04, parts: [1, 2.76] }); },
  dvrBell(S, t) { S.ring(t, { f: 165, dur: 1.6, gain: 0.26, parts: [1, 2.0, 2.76, 5.4] }); S.thump(t, { f0: 140, f1: 32, dur: 0.34, gain: 0.66 }); S.burst(t, { dur: 0.02, f: 1500, q: 1, gain: 0.34 }); },
  dvrSlam(S, t) { S.thump(t, { f0: 110, f1: 26, dur: 0.46, gain: 0.74 }); S.ring(t, { f: 130, dur: 0.9, gain: 0.14, parts: [1, 2.76, 5.4] }); S.noise(t, 0.34, { filter: 'lowpass', f0: 1800, f1: 200, q: 0.6, gain: 0.36, attack: 0.003 }); },
  dvrTear(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 700, f1: 3400, q: 1.2, gain: 0.4, attack: 0.01 }); S.ring(t + 0.05, { f: 340, dur: 0.6, gain: 0.16, parts: [1, 1.5, 2.76] }); S.thump(t, { f0: 170, f1: 40, dur: 0.3, gain: 0.6 }); S.noise(t + 0.1, 1, { filter: 'highpass', f0: 1800, f1: 3000, q: 0.5, gain: 0.18, attack: 0.05 }); },
});
clbIcons(A => {
  A.dvrHose = { pal: { a: '#9aa2b8', b: '#50566a', c: '#cc8c30', d: '#ffc450' }, rows: ['..ab...', '...ba..', '..ab...', '.ccccc.', 'ccdcdcc', 'cdddddc', '.ccccc.'] };
  A.dvrFree = { pal: { a: '#9aa2b8', b: '#50566a', c: '#cc8c30', d: '#5aa4dc', e: '#ffffff' }, rows: ['a......', '.b..e..', '.ab.d.d', '..abede', '...cdd.', '..ccded', '...d..d'] };
});
