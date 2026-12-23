'use strict';
// LORD HARU, "Thank You for Coming", as you see it (plan 74, step 7): what lifts off the ground, the whole tree coming out behind his sword, the
// blossom crashing down, all of it going into the scabbard, the white cut, and the sky it opens. The timing: haru5-moves.js. The brush, hrBand: haru2-fx.js.

const hrLive5 = v => { const a = View.F && View.F.act; return a && a.hr && a.hr.thank && a.actor === v.u ? a : null; };
// how much of the blossom is off the tree: 0 all there, 1 bare. (In the move itself every leaf goes on its own: hrLeaves)
function hrDrain(F, u, t) { if (u.hrBare) return 1; if (F.hrGrowT != null && t >= F.hrGrowT && t < F.hrGrowT + 1.6 && !(F.act && F.act.hr && F.act.hr.thank)) return 1 - hrK(t, F.hrGrowT, 1.6); const a = F.act; return a && a.hr && a.hr.thank && a.actor === u && t - a.t0 > HR_PULL[1] ? 1 : 0; }
// one last time it's in full flower, however worn down he is
const hrFull = (F, u, t) => { const a = F.act; return a && a.hr && a.hr.thank && a.actor === u ? hrK(t - a.t0, 0.4, 0.7) : 0; };
// what he's holding: nothing, then the one from the tree, coming out as he pulls
function hrThankHold(v, p, C) { const F = View.F, S = HR_TREE.x - HR_TREE.w * 0.6, [p0, p1] = HR_PULL; if (!F.hrStuck) F.hrStuck = { x: S - 5, y: HR_TREE.y - 28 }; if (C.w < 0 && C.s < p0 - 0.02) p.ns = 1; else if (C.w < 0 && C.s < p1) { const h = jgWorld(v, p, castRig(HRB, p).hand); p.bl = clamp(S - h.x, 0, 38); } else p.bl = 38; }

// ---------------------------------------------------------------- the leaves themselves. Every one drawn on the tree is let go, flies, and gets somewhere:
// the ones by the trunk go after his sword, the middle branches into the ball, and the far end is shaken down on you while he swings from it
const hrLimbSplit = (() => { let S = null; return () => { if (S) return S; const o = hrLimbPic(), c = hrCv(220, 80), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(o, 0, 0); const D = g.getImageData(0, 0, 220, 80), d = D.data, L = []; for (let y = 0; y < 80; y++) for (let x = 0; x < 220; x++) { const i = (y * 220 + x) * 4; if (!d[i + 3] || d[i] - d[i + 1] <= 45) continue; if (x % 2 === 0 && y % 2 === 0) L.push({ x, y, c: d[i] > 240 ? 5 : d[i] > 210 ? 4 : d[i] > 165 ? 3 : d[i] > 125 ? 2 : d[i] > 90 ? 1 : 0 }); d[i + 3] = 0; } g.putImageData(D, 0, 0); return S = { c, L }; }; })();
const hrLimbBare = q => q.drawImage(hrLimbSplit().c, HR_JX - 200, HR_JY - 44);
function hrLeaves(a) {
  const R = a.hr; if (R.leaves) return R.leaves; const p1 = HR_PULL[1], B = R.ball, w = R.sw, out = [], add = (x, y, sz, c, lay, mid) => {
    const i = out.length, h = k => jgH(i, 71, k), X = x + 110 * (hash2(Math.floor(x / 26), Math.floor(y / 20), 12) - 0.5), z = mid || X >= 225 && X < 405 ? 1 : X >= 405 ? 0 : 2, far = Math.hypot(x - HR_TREE.x + 10, (y - 120) * 1.3); let t0, d;
    if (z === 0) { t0 = p1 + 0.02 + 1.1 * Math.min(1, Math.max(0, far - 20) / 230) + 0.1 * h(1); d = 0.36 + 0.16 * h(2); } else if (z === 1) { t0 = B.t0 - 0.2 + 0.52 * clamp((420 - x) / 300, 0, 1) + 0.08 * h(1); d = 0.34 + 0.12 * h(2); } else { t0 = w.g0 + 0.05 + 0.95 * Math.abs(x - w.x) / 260 + 0.35 * h(1); d = 1.3 + 1.1 * h(2); }
    out.push({ x, y, w: sz, h: sz > 3 ? 3 : 2, c, lay, col: Math.floor((x + HR_OX) / 40), z, t0, d, a: h(3), b: h(4), e: h(5) }); };
  const T = hrTreeOf().leaf; for (let l = 0; l < 3; l++) for (const q of T) if (q.lay === l) add(q.x, q.y, q.w, q.c, l, false); for (const q of hrLimbSplit().L) add(q.x + HR_JX - 200, q.y + HR_JY - 44, 2, q.c, 3, true);
  return R.leaves = out;
}
const hrSway = (L, t) => (L.lay > 2 ? 0 : Math.round(1.2 * Math.sin(t * 1.2 + L.col * 0.7 + L.lay * 1.4)));
function hrLeafOn(q, a, s, t) { let last = -1; q.globalAlpha = 1; for (const L of hrLeaves(a)) { if (s >= L.t0) continue; if (L.c !== last) { q.fillStyle = HR_K[L.c]; last = L.c; } const j = L.t0 - s < 0.22 ? Math.round(Math.sin(s * 60 + L.a * 9)) : 0; q.fillRect(Math.round(L.x) + j, Math.round(L.y) + hrSway(L, t), L.w, L.h); } }
function hrLeafFly(q, a, u, s, t, cut) {
  let last = -1; q.globalAlpha = cut; for (const L of hrLeaves(a)) {
    const k = (s - L.t0) / L.d; if (k < 0 || k >= 1) continue; let x, y; const y0 = L.y + hrSway(L, t);
    if (L.z === 2) { x = L.x + 26 * Math.sin(k * 5 + L.a * 6) * k + 30 * (L.b - 0.5) * k; y = lerp(y0, FIGHT_Y - 46 + 90 * L.e, Math.pow(k, 1.25)); }
    else { const E = L.z ? hrBallAt(a, u, Math.min(s, a.hr.ball.h1)) : hrTrainAt(a, u, s - 0.08 - 0.5 * L.a), m = Math.pow(k, 1.4), o = 1 - k; x = lerp(L.x, E.x, m) + (34 * (L.b - 0.5)) * Math.sin(Math.PI * k) + 3 * Math.sin(k * 14 + L.a * 9) * o; y = lerp(y0, E.y, m) + (44 * L.e - 8) * Math.sin(Math.PI * Math.sqrt(k)) * o; }
    const c = Math.min(5, L.c + (L.b > 0.35 ? 1 : 0)), n = L.w > 2 ? 4 : 3; if (c !== last) { q.fillStyle = HR_K[c]; last = c; } const f = Math.floor(s * 11 + L.a * 7) % 2; q.fillRect(Math.round(x), Math.round(y), f ? n : 2, f ? 2 : n);
  } q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the same blossom from start to end: a body behind his sword, a rope, a ball
function hrTrainAt(a, u, z) { const p1 = HR_PULL[1]; if (z >= p1) { const p = hrPt(a.hr.P, z); return { x: p.x + 8, y: u.y + p.gy - (p.z || 0) - 10 }; } const m = clamp((p1 - z) / 0.9, 0, 1); return { x: HR_TREE.x - 34 - 40 * m, y: HR_TREE.y - 40 - 100 * m }; }
function hrTrain(q, v, a, s, cut) {
  const R = a.hr, w = R.sw, p1 = HR_PULL[1], u = v.u, on = hrK(s, p1 + 0.05, 0.9) * (1 - hrK(s, R.ball.h1 - 0.5, 0.25)); if (on <= 0) return; const long = Math.min(1, 0.3 + 0.6 * (s - p1)), m1 = hrK(s, R.B[0] + 0.12, w.g0 - R.B[0] - 0.1), m2 = hrK(s, w.off, 0.42), H = hrPt(R.P, Math.min(s, w.off)), hd = { x: H.x + 7, y: u.y + H.gy - (H.z || 0) - 57 }, sag = 10 * Math.sin((s - w.g0) * 5);
  for (let r = 0; r < 3; r++) hrBand(q, hrEven(k => {
    const z = s - 0.05 - k * long; let p = { x: 0, y: 0 }, wd = 0, ox = 0, oy = 0;
    if (m1 < 1) { p = hrTrainAt(a, u, z); const n = hrTrainAt(a, u, z + 0.03), an = Math.atan2(p.y - n.y, p.x - n.x), o = Math.sin(k * 9 - s * 7 + r * TAU / 3) * (3 + 17 * Math.sqrt(k)); ox = -Math.sin(an) * o; oy = Math.cos(an) * o; wd = 21 * Math.pow(Math.min(1, k * 7 + 0.1), 0.7) * Math.pow(1 - k, 0.35) * (1 - 0.12 * r) + 0.7; }
    if (m1 > 0) { const kk = -0.08 + 1.08 * k, V = { x: lerp(hd.x, w.x, kk) + sag * Math.sin(Math.PI * clamp(kk, 0, 1)) + 5 * Math.sin(kk * 16 + r * TAU / 3 - s * 3), y: lerp(hd.y, w.y, kk) }; p = { x: lerp(p.x + ox, V.x, m1), y: lerp(p.y + oy, V.y, m1) }; ox = oy = 0; wd = lerp(wd, 6.5 + 4 * (1 - clamp(kk * 5, 0, 1)), m1); }
    if (m2 > 0) { const E = hrBallAt(a, u, s), an = k * 7 + r * 2.1 + s * 9, rr = (1 - m2) * 60 + 14 + 26 * k; p = { x: lerp(p.x, E.x + Math.cos(an) * rr, m2), y: lerp(p.y, E.y + Math.sin(an) * rr * 0.6, m2) }; wd = 7 * Math.sin(Math.PI * clamp(k, 0.05, 0.95)); }
    return { x: p.x + ox, y: Math.min(u.y + 26, p.y + oy), w: wd * lerp(0.35, 1, on) };
  }, 300, 2.6), s * 210, Math.min(1, on * 1.6) * cut, r + 101);
}
// where the ball is
function hrBallAt(a, u, s) {
  const B = a.hr.ball, G = i => { const g = a.blows[i].tgt || a.hr.W[i]; return { x: g.x + 17, y: g.y - 30 }; }, g = u.y + B.gy, S = { x: B.X - 38, y: g - 34 };
  if (s < B.h1) { const k = Math.pow(clamp((s - B.h1 + 0.28) / 0.28, 0, 1), 1.8), e = 5 * Math.sin(s * 5) * (1 - k); return { x: lerp(B.X - 12, S.x, k), y: lerp(g - 122 + e, S.y, k) }; }
  if (s < B.b2) { const k = (s - B.h1) / (B.b2 - B.h1), E = G(2); return { x: lerp(S.x, E.x, k), y: lerp(S.y, E.y, k) - 60 * k * (1 - k) }; }
  if (s < B.h2) { const k = (s - B.b2) / (B.h2 - B.b2), A = G(2); return { x: lerp(A.x, B.M.x, k), y: lerp(A.y, B.M.y, 1 - (1 - k) * (1 - k)) }; }
  const k = Math.min(1, (s - B.h2) / (B.b3 - B.h2)), E = G(3); return { x: lerp(B.M.x, E.x, k), y: lerp(B.M.y, E.y - 4, Math.pow(k, 1.15)) };
}
function hrBall(q, v, a, s, cut) {
  const B = a.hr.ball, u = v.u; if (s < B.t0 || s >= B.b3 || cut <= 0) return; const P = hrBallAt(a, u, s), g = hrK(s, B.t0 + 0.1, 0.65), hit = [B.h1, B.b2, B.h2].reduce((m, T) => Math.max(m, s >= T - 0.02 ? Math.exp(-(s - T) * 16) : 0), 0), r = 25 * g * (1 + 0.05 * Math.sin(s * 9)), rx = r * (1 - 0.32 * hit), ry = r * (1 + 0.22 * hit);
  if (s > B.h1) hrBand(q, hrEven(k => { const z = Math.max(B.h1, s - 0.16 * k), p = hrBallAt(a, u, z); return { x: p.x, y: p.y, w: 19 * (1 - k) }; }, 60, 2.6), s * 200, 0.75 * cut, 161);
  // (a wound ball: bands of petals round it that turn as it does, lit from above)
  const sp = s < B.h1 ? s * 3 : s * 13, c = Math.cos(sp), n = Math.sin(sp); q.globalAlpha = cut; for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) { const X = x / rx, Y = y / ry, d = X * X + Y * Y; if (d > 1.02) continue; const e = Math.sqrt(Math.max(0, 1 - d)), U = X * c + Y * n, V = Y * c - X * n, h = hash2(Math.round((U + 2) * 9), Math.round((V + 2) * 9), 31), h2 = hash2(Math.round((U + 2) * 14), Math.round((V + 2) * 5), 32); if (d > 0.82 && h < 0.35) continue; const lit = -0.45 * X - 0.65 * Y + 0.55 * e, band = Math.abs(U) < 0.13 || Math.abs(V) < 0.13 || Math.abs(Math.abs(U + V) - 0.75) < 0.1; q.fillStyle = HR_K[clamp(Math.round(0.9 + 2.1 * lit + (h - 0.5) * 1.1 + (h2 - 0.5) * 1.3 + (band ? 1.3 : 0)), 0, 5)]; q.fillRect(Math.round(P.x + x), Math.round(P.y + y), 2, 2); } q.globalAlpha = 1;
}
// ---------------------------------------------------------------- what's on the ground: some off the far branch, most of it the ball, burst
const HR_CARPET = 1050;
function hrCarpet(q, v, a, s, cut) {
  const R = a.hr, B = R.ball, f = R.fin, u = v.u; if (s < R.sw.g0 + 0.8) return; const g = a.blows[3].tgt || R.W[3], O = { x: g.x + 12, y: g.y - 30 }, E = { x: v.x + 9, y: v.y + (v.lift || 0) - 21 }, N = s > f.t0 && s < f.b4 ? hrPt(R.P, s) : null; q.globalAlpha = cut;
  for (let i = 0; i < HR_CARPET; i++) {
    const h = k => jgH(i, 83, k), own = i % 5 < 2, an = TAU * h(1), rr = Math.sqrt(h(2)), X = (own ? 200 : 320) + Math.cos(an) * rr * (own ? 170 : 250), Y = FIGHT_Y + 2 + Math.sin(an) * rr * 50; let x = X, y = Y, big = h(3) > 0.45;
    if (own) { if (s < R.sw.g0 + 1 + 1.7 * h(4)) continue; } else { const k = clamp((s - B.b3) / (0.45 + 0.35 * h(4)), 0, 1); if (s < B.b3) continue; const m = 1 - Math.pow(1 - k, 2); x = lerp(O.x, X, m); y = lerp(O.y, Y, m) - (30 + 90 * h(5)) * 4 * m * (1 - m); }
    if (N) { const dx = x - N.x, dy = (y - u.y - N.gy) * 2, d = Math.hypot(dx, dy); if (d < 44) { const p = 1 - d / 44; x += dx * 0.6 * p; y -= 12 * p; } }
    if (s > R.land - 0.1) { const k = clamp((s - R.land + 0.1 - 0.45 * h(6)) / 0.6, 0, 1); if (k >= 1) continue; const m = k * k; x = lerp(x, E.x, m); y = lerp(y, E.y, m) - 40 * m * (1 - m); }
    q.fillStyle = HR_K[1 + Math.floor(h(7) * 3.8)]; const w = big ? 4 : 2; q.fillRect(Math.round(x), Math.round(y), w, big ? 2 : 1); if (big && h(8) > 0.6) { q.fillStyle = HR_K[4]; q.fillRect(Math.round(x), Math.round(y) - 1, 2, 1); }
  } q.globalAlpha = 1;
  // the ball going to pieces on you: out along the ground every way at once
  const d = s - B.b3; if (d > 0 && d < 0.75) { const e = 1 - Math.pow(1 - clamp(d / 0.45, 0, 1), 2.4), o = clamp((d - 0.15) / 0.6, 0, 1); for (let r = 0; r < 8; r++) { const an = TAU * (r + 0.5) / 8 + 0.2, L = 130 + 40 * (r % 3); hrBand(q, hrEven(k => { const z = e * (0.25 + 0.75 * k); return { x: O.x + Math.cos(an) * L * z, y: O.y + 30 * z + Math.sin(an) * L * 0.42 * z - 46 * Math.sin(Math.PI * z) * (1 - o), w: 15 * Math.pow(Math.sin(Math.PI * clamp(k, 0.04, 0.97)), 0.6) * (1 - o) }; }, 80, 2.6), d * 220, cut * (1 - o * o), r + 181); } }
}
// him under it: a ridge, and the point of the sword sticking out of it
function hrFin(q, v, a, s, cut) {
  const R = a.hr, f = R.fin, u = v.u; if (s < f.t0 || s > f.b4 + 0.45) return; const at = z => { const p = hrPt(R.P, clamp(z, f.t0, f.t1)); return { x: p.x, y: u.y + p.gy }; };
  if (s < f.b4) {
    const up = hrK(s, f.t0, 0.12), P = at(s), N = at(s + 0.04), dir = N.x < P.x ? -1 : 1, dn = hrK(s, f.b4 - 0.3, 0.16), long = Math.min(0.42, s - f.t0);
    for (let r = 0; r < 2; r++) hrBand(q, hrEven(k => { const p = at(s + 0.03 - k * long); return { x: p.x, y: p.y - 4 * (1 - k) + (r ? 4 + 9 * k : -3 - 9 * k), w: 15 * up * Math.pow(Math.min(1, k * 5 + 0.35), 0.7) * Math.pow(1 - k, 0.5) }; }, 90, 2.4), s * 240, cut, r + 171);
    const H = 34 * up * (1 - dn); for (let i = 0; i < H; i++) { const w = Math.max(1, Math.round(9 * Math.pow(1 - i / 34, 0.8))), x = Math.round(P.x - dir * i * 0.5 - 3), y = Math.round(P.y - 7 - i); q.globalAlpha = cut; q.fillStyle = '#2a2844'; q.fillRect(x - 1, y, w + 2, 1); q.fillStyle = '#d4def2'; q.fillRect(x, y, w, 1); q.fillStyle = '#ffffff'; q.fillRect(dir > 0 ? x + Math.floor(w / 2) : x, y, Math.max(1, Math.ceil(w / 2)), 1); }
    for (let i = 0; i < 26; i++) { const h = k => jgH(i, 91, k), T = 0.36, k = (s / T + h(1)) % 1, p = at(s - k * T); if (s - k * T < f.t0) continue; hrPet(q, p.x + (h(2) - 0.5) * 34 * k, p.y - 6 - (18 + 14 * h(3)) * 4 * k * (1 - k), s * 12 + i, cut); }
    // under the one it's for: the ground swells
    if (dn > 0) hrBand(q, hrSpin(P.x - 16, P.y + 2, 30 * dn, 9 * dn, 6 * dn, s * 7, s * 7 + 5.8), s * 160, cut, 173);
  }
  // and all of it up with him
  const d = s - f.b4; if (d > -0.1) { const k = clamp((d + 0.1) / 0.55, 0, 1), o = Math.pow(k, 2), H = 150 * (1 - Math.pow(1 - k, 2.4)), g = at(f.t1); for (const c of [-1, 0, 1]) hrBand(q, hrEven(z => ({ x: g.x - 6 + c * (12 + 46 * z * k) + 6 * Math.sin(z * 8 + c + s * 8), y: g.y + 3 - H * z * (c ? 0.72 : 1) + 40 * o * z, w: (c ? 16 : 22) * Math.pow(Math.sin(Math.PI * clamp(z, 0.06, 0.96)), 0.5) * (1 - o) }), 90, 2.6), s * 300, cut * (1 - o), c + 176); }
}
// every petal there is, off the ground all round him, into the mouth of the scabbard
const HR_ALL = [[90, 292, 40], [250, 338, 50], [150, 240, 70], [430, 338, -30], [580, 296, -40], [600, 236, -60], [330, 214, 60], [500, 216, -50]];
function hrPourIn(q, v, a, s, cut) {
  const R = a.hr, t0 = R.land - 0.22, t1 = R.tick + 0.12; if (s < t0 || s > t1) return; const E = { x: v.x + 9, y: v.y + (v.lift || 0) - 21 }, n = HR_ALL.length;
  HR_ALL.forEach(([x, y, bow], i) => { const d = (t1 - t0) * 0.62, k = clamp((s - t0 - (t1 - t0 - d) * i * 0.37 % (t1 - t0 - d)) / d, 0, 1); if (k <= 0 || k >= 1) return; const m = Math.pow(k, 1.5), M = { x: (x + E.x) / 2 + bow, y: (y + E.y) / 2 - Math.abs(bow) }; hrBand(q, hrEven(h => { const z = clamp(m * 1.6 - h * 0.6, 0, 1), j = 1 - z; return { x: j * j * x + 2 * j * z * M.x + z * z * E.x, y: j * j * y + 2 * j * z * M.y + z * z * E.y + 9 * Math.sin(z * 11 + i - s * 8) * j, w: (5 + 17 * j) * Math.pow(Math.sin(Math.PI * clamp(h, 0.03, 0.97)), 0.6) }; }, 220, 2.6), s * 280, cut, i + 121); });
  const g = clamp((s - t0) / (t1 - t0), 0, 1); for (let r = 0; r < 3; r++) { const an = -s * 9 - r * TAU / 3; hrBand(q, hrEven(k => { const rr = (1 - k) * (30 + 74 * (1 - g * 0.6)), z = an + k * 4.6; return { x: E.x + Math.cos(z) * rr, y: E.y + Math.sin(z) * rr * 0.6, w: 9 * Math.min(1, g * 5) * (0.2 + 0.8 * Math.sin(Math.PI * clamp(k, 0.04, 0.96))) }; }, 70), s * 260, cut, r + 131); } void n;
}
// the cut: a thin white edge as tall as the three of you with the blossom it's made of behind it, right through and on across the stage
function hrLastCut(q, v, a, t, s, cut) {
  const R = a.hr, D = s - R.cut; if (D < -0.085 || D > 0.5 || (a.done && a.bi < a.blows.length)) return; const C = R.C, k = clamp(D / 0.42, 0, 1), e = 1 - Math.pow(1 - k, 2), ok = a.blows[a.blows.length - 1].grade === 'clean' || a.blows.filter(b => b.def.hr === 'last').some(b => b.grade === 'clean'), X = D < 0 ? C.x - 26 - 1150 * D : C.x - 26 - 400 * e, Y = C.y - 24, r0 = lerp(72, 124, e) * (D < 0 ? 1 + D / 0.085 * 0.55 : 1), al = cut * (1 - k * k), gap = D > 0 && ok ? 8 + 30 * e : 0;
  for (const [o, w, sd] of [[18, 17, 141], [46, 12, 142], [72, 7, 143]]) hrCres(q, X + o * (0.4 + 0.6 * e) + 8, Y, Math.PI, r0 * (1 - o * 0.002), w * (1 - 0.6 * k), t * 240, al, sd, gap);
  for (let i = 0; i <= 200; i++) { const an = lerp(-1.3, 1.3, i / 200); if (gap && Math.abs(an) < 0.1 + 0.2 * e) continue; const w = 5 * Math.pow(Math.cos(an / 1.32 * Math.PI / 2), 0.7) * (1 - 0.7 * k), x = X - (Math.cos(an) - 1) * r0 * 0.95, y = Y + Math.sin(an) * r0; for (let j = 0; j < w + 2; j++) jgPx(q, x - 3 + j, y, j < w ? HR_C[0] : HR_C[1], al * (j < w ? 1 : 0.6), 2); }
  q.globalAlpha = 1;
}
// and what's behind you: the sky comes open along it, with morning on the other side, and shuts again
const HR_DAWN = ['#5a1c40', '#8c3048', '#b84c4c', '#d8784c', '#e8a060'];
function hrSky(q, v, t) {
  const F = View.F, c = F.hrCutT; if (c == null || t < c || t > c + 3.4) return; const d = t - c, op = 1 - Math.pow(1 - clamp(d / 0.09, 0, 1), 2), wide = hrK(d, 0.05, 0.4) * (1 - hrK(d, 1.5, 1.7)), al = 1 - hrK(d, 2.8, 0.6), x1 = 720, x0 = lerp(720, -80, op); q.globalAlpha = al;
  for (let x = Math.floor(x0 / 2) * 2; x < x1; x += 2) { const m = Math.sin(Math.PI * clamp((x + 80) / 800, 0.01, 0.99)), y = 74 + 0.05 * (x - 320), h = 1 + 17 * wide * Math.pow(m, 0.8) + 1.5 * (hash2(x >> 3, 5, 2) - 0.5) * wide; for (let j = 0; j < 5; j++) { const z = h * (1 - j * 0.2); q.fillStyle = HR_DAWN[j]; q.fillRect(x, Math.round(y - z), 2, Math.max(1, Math.round(z * 2))); } q.fillStyle = d < 0.5 ? HR_C[0] : HR_C[1]; q.fillRect(x, Math.round(y - h) - 1, 2, d < 0.25 ? 2 : 1); q.fillRect(x, Math.round(y + h), 2, 1); }
  q.globalAlpha = 1;
}
// off the ground as he bows, round and up to the tree; and after the cut, all of it in the air at once, coming down
function hrLift(q, v, a, s) { if (s > 2.6) return; for (let i = 0; i < 130; i++) { const h = k => jgH(i, 41, k), x = 60 + 540 * h(1), y = FIGHT_Y - 52 + 92 * h(2), z = clamp((s - 0.35 - 0.5 * h(5)) / 1.5, 0, 1); if (z <= 0) { jgPx(q, x, y, HR_K[2 + Math.floor(h(3) * 2.6)], 0.75, h(4) > 0.5 ? 2 : 1); continue; } if (z >= 1) continue; const e = z * z; hrPet(q, lerp(x, HR_TREE.x - 60 - 200 * h(6), e) + 16 * Math.sin(z * 7 + i), lerp(y, 60 + 60 * h(3), smooth(z)), s * 9 + i, Math.min(1, (1 - z) * 5)); } q.globalAlpha = 1; }
// all of it knocked out of him as your counter lands (or let go by the cut, if you didn't have one): out over the whole stage, and slowly down
function hrStorm(q, v, t) {
  const F = View.F, S = v.hrSl; if (F.hrCutT == null) return; if (!F.hrSt || t < F.hrSt.c || F.hrSt.c < F.hrCutT - 0.01) { const own = S && S.F === F && S.a.hr && S.a.hr.thank && S.t0 > F.hrCutT - 0.1; if (own && t < S.t1 || t < F.hrCutT || !own && t < F.hrCutT + 0.3) return; F.hrSt = { c: own ? S.t1 : F.hrCutT + 0.3, x: own ? v.x - 6 : 300, y: v.y - 26 }; Sfx.play('hrBurst', 0); }
  const d = t - F.hrSt.c; if (d > 11) return;
  // first in great plumes, blown out of him every way and up
  if (d < 1.5) for (let r = 0; r < 9; r++) { const h = k => jgH(r, 61, k), an = -Math.PI * (0.02 + 0.96 * (r + 0.5) / 9) + 0.2 * (h(1) - 0.5), L = 210 + 150 * h(2), e = 1 - Math.pow(1 - clamp(d / 0.9, 0, 1), 3), o = clamp((d - 0.35) / 1.15, 0, 1); hrBand(q, hrEven(k => { const z = e * (1 - 0.75 * k * (1 - 0.6 * o)), b = 26 * Math.sin(z * 6 + r) * z; return { x: F.hrSt.x + Math.cos(an) * L * z * 1.25 - Math.sin(an) * b, y: Math.min(F.hrSt.y + 24, F.hrSt.y + Math.sin(an) * L * z * 0.72 + Math.cos(an) * b + 50 * o * o * z), w: 20 * Math.pow(Math.sin(Math.PI * clamp(k, 0.04, 0.97)), 0.6) * (1 - o) }; }, 160, 2.6), d * 160, 1 - o * o, r + 151); }
  const big = (x, y, i, al) => { q.globalAlpha = al; const c = HR_K[2 + i % 3]; q.fillStyle = c; x = Math.round(x); y = Math.round(y); const f = Math.floor(i / 3 + d * 6) % 3; q.fillRect(x, y, f === 1 ? 2 : 4, f === 1 ? 4 : 2); q.fillStyle = HR_K[5]; q.fillRect(x + (f === 1 ? 0 : 1), y + (f === 1 ? 1 : -1), 2, 1); };
  for (let i = 0; i < 420; i++) { const h = k => jgH(i, 57, k), an = TAU * h(1), sp = 90 + 460 * h(2), o = (1 - Math.exp(-d * 2.6)) / 2.6, gy = FIGHT_Y - 48 + 90 * h(6), fall = 20 + 26 * h(5), x = F.hrSt.x + Math.cos(an) * sp * o * 1.7 - 26 * h(3) * d, y = Math.min(gy, F.hrSt.y + Math.sin(an) * sp * o * 0.9 - 60 * o + fall * Math.pow(Math.max(0, d - 0.35), 1.15)), down = y >= gy; if (x < -30 || x > 680) continue; const al = clamp((11 - d - 2 * h(4)) / 1.5, 0, 1); if (i % 3 === 0 && !down) big(x + 9 * Math.sin(d * 2 + i), y, i, al); else hrPet(q, x + (down ? 0 : 7 * Math.sin(d * 2.2 + i)), y, down ? i : d * 7 + i, al); }
  q.globalAlpha = 1;
}
function hrThankFx(q, v, t) {
  hrStorm(q, v, t); const a = hrLive5(v); if (!a) return; const s = jgClock(v, a, t).s, cut = v.hrSl && v.hrSl.a === a ? 1 - clamp((t - v.hrSl.t1) / 0.25, 0, 1) : a.done && a.bi < a.blows.length ? 1 - clamp((t - a.lastL) / 0.4, 0, 1) : 1;
  hrLift(q, v, a, s); if (s < a.hr.ball.b3) hrLeafFly(q, a, v.u, s, t, cut); hrTrain(q, v, a, s, cut); hrCarpet(q, v, a, s, cut); hrFin(q, v, a, s, cut); hrPourIn(q, v, a, s, cut); hrLastCut(q, v, a, t, s, cut);
}
function hrNight(q, v, t) { const a = hrLive5(v); if (a) { const R = a.hr, s = jgClock(v, a, t).s, k = hrK(s, R.land - 0.1, 0.6) * (s < R.cut ? 1 : 1 - clamp((s - R.cut) / 0.12, 0, 1)); if (k > 0) { q.globalAlpha = 0.5 * k; q.fillStyle = Stage.field === 'uppergate' ? '#030818' : '#0a0416'; q.fillRect(-500, -500, 2000, 1500); q.globalAlpha = 1; } } hrSky(q, v, t); }
{
  const s0 = ART.haru.state; ART.haru.state = function (v, p, t, a) { const F = View.F; if (!F.hrPropped5) { F.hrPropped5 = true; const P = View.props = View.props || [], add = (y, draw) => P.push({ F, t0: -1, t1: 1e7, y: () => y, draw }); add(-6e6, (q, t) => hrNight(q, v, t)); add(-8e4, (q, t) => hrThankFx(q, v, t)); add(1e5, (q, t) => { const a = hrLive5(v); if (a) hrBall(q, v, a, jgClock(v, a, t).s, a.done && a.bi < a.blows.length ? 0 : 1); }); } const r = s0.call(this, v, p, t, a);
    // head first into it, and nothing of him to see until he comes up
    if (a && a.actor === v.u && a.hr && a.hr.thank && !a.done) { const f = a.hr.fin, s = jgClock(v, a, t).s, k = hrK(s, a.hr.ball.h2 + 0.12, 0.36); if (k > 0 && s < f.t0) p.roll = -Math.round(140 * k / 10) * 10; if (s >= f.t0 && s < f.b4 - 0.09) { v.alpha = 0; if (v.hrTr) v.hrTr.length = 0; } }
    return r; };
}
HR_LOOSE.ball = HR_LOOSE.last = 1; HR_MARK.ball = HR_MARK.last = 1;

// ---------------------------------------------------------------- as each thing happens
{
  const f0 = ART.haru.actFx; ART.haru.actFx = function (V, a, t, due) {
    f0.call(this, V, a, t, due); const v = V.of(a.actor), R = a.hr; if (!v || !R || !R.thank) return; const T0 = a.t0, u = a.actor, [p0, p1] = HR_PULL, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi), fly = (key, T, o) => { if (due(key, T)) Fx.kind('hrFly', Object.assign({ wide: 5, sp: 260, n: 30, seed: key.length + 3, fy: u.y + 8, t0: T, life: 1.2 }, o)); };
    if (due('lf', T0 + 0.35)) play('hrRise', T0 + 0.35, { d: 1.2 }); if (due('gt', T0 + 1.06)) play('hrDash', T0 + 1.06, { i: 1 }); if (due('gr', T0 + p0)) play('hrPush', T0 + p0);
    if (due('rp', T0 + p1)) { play('hrRipS', T0 + p1); V.shake = { t0: T0 + p1, amp: 7, len: 0.7 }; Fx.dust({ x: HR_TREE.x - 20, y: HR_TREE.y, dir: -1, n: 7, t0: T0 + p1 }); } fly('rq', T0 + p1, { x: HR_TREE.x - 14, y: HR_TREE.y - 30, ang: Math.PI, wide: 2.2, sp: 420, n: 44 });
    if (live(0) && due('up', T0 + p1 + 0.2)) play('hrWaveS', T0 + p1 + 0.2);
    a.blows.forEach((b, i) => { if (live(i) && /^p[01]$/.test(b.def.hr) && due('dv' + i, b.L - 0.3)) play('hrRush', b.L - 0.3, { i }); });
    const B = R.ball, f = R.fin, crash = (key, T, x, y, n) => { if (due(key, T)) { play('hrCrash', T); V.shake = { t0: T, amp: 7, len: 0.4 }; for (const d of [-1, 1]) Fx.dust({ x, y, dir: d, n, t0: T }); } };
    if (live(1)) { if (due('gb', T0 + R.sw.g0)) play('hrPush', T0 + R.sw.g0); if (due('sh2', T0 + R.sw.g0 + 0.2)) play('hrShed', T0 + R.sw.g0 + 0.2); }
    if (live(2)) { if (due('gt2', T0 + B.t0)) play('hrRise', T0 + B.t0, { d: 0.8 }); if (due('bt', T0 + B.h1)) { play('hrBat', T0 + B.h1); V.shake = { t0: T0 + B.h1, amp: 4, len: 0.2 }; } fly('bq', T0 + B.h1, { x: B.X - 40, y: u.y + B.gy - 34, ang: 0, wide: 2, n: 18 }); if (due('b2', T0 + B.b2)) play('hrBat', T0 + B.b2, { i: 1 }); }
    if (live(3)) { if (due('sm', T0 + B.h2)) { play('hrBat', T0 + B.h2, { i: 2 }); V.shake = { t0: T0 + B.h2, amp: 5, len: 0.25 }; } const g = a.blows[3].tgt; crash('bb', T0 + B.b3, g.x + 10, g.y + 2, 7); }
    if (live(4)) { if (due('in', T0 + f.t0)) { play('hrPour', T0 + f.t0 - 0.12, { i: 1 }); Fx.kind('hrFly', { x: f.x, y: u.y + R.C.y - u.y, ang: -Math.PI / 2, wide: 2.2, sp: 260, n: 40, seed: 9, fy: u.y + 30, t0: T0 + f.t0, life: 0.9 }); } for (let i = 0; i < 4; i++) { const T = T0 + lerp(f.t0 + 0.1, f.t1 - 0.2, i / 3.6); if (due('fn' + i, T)) play('hrRush', T, { i }); } const g = a.blows[4].tgt; crash('up4', T0 + f.b4 - 0.04, g.x + 14, g.y + 3, 6); }
    const z = a.blows.length - 1; if (!live(z)) return; if (due('vl', T0 + R.land - 0.5)) play('hrDash', T0 + R.land - 0.5, { i: 0 }); if (due('ln', T0 + R.land)) { play('hrStop', T0 + R.land); play('hrSkid', T0 + R.land); play('hrAllIn', T0 + R.land - 0.15, { d: R.tick - R.land + 0.15 }); for (let i = 0; i < 4; i++) Fx.dust({ x: R.C.x + 122 + i * 9, y: u.y + hrPt(R.P, R.land).gy, dir: -1, n: 4, t0: T0 + R.land + i * 0.08 }); }
    if (due('lc', T0 + R.cut - 0.075)) play('hrLastS', T0 + R.cut - 0.075); if (due('lh', T0 + R.cut)) { V.F.hrCutT = T0 + R.cut; V.shake = { t0: T0 + R.cut, amp: 9, len: 0.5 }; play('hrCrash', T0 + R.cut); play('hrBurst', T0 + R.cut + 0.05); }
  };
  const c0 = ART.haru.cineCam; ART.haru.cineCam = function (V, a, t, c) {
    if (!a.hr || !a.hr.thank) return c0.call(this, V, a, t, c); if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const s = t - a.t0, R = a.hr, u = a.actor, [p0, p1] = HR_PULL; let r = null; const mix = (x0, x1, i, o, x, y, z) => { const k = hrK(s, x0, i) * (1 - hrK(s, x1, o)), q = r || c; if (k > 0) r = { x: lerp(q.x, x, k), y: lerp(q.y, y, k), z: lerp(q.z, z, k) }; };
    mix(0.05, 1.02, 0.4, 0.3, u.x - 24, u.y - 40, 1.75); mix(1.02, p1 + 0.06, 0.3, 0.4, HR_TREE.x - 52, u.y - 56, 1.95); mix(p1 + 0.06, R.land - 0.1, 0.4, 0.5, AW / 2, u.y - 108, 1);
    mix(R.fin.t0 - 0.1, R.fin.b4 + 0.05, 0.4, 0.3, R.C.x + 10, R.C.y - 40, 1.45); mix(R.land - 0.1, R.cut - 0.62, 0.45, 0.35, R.C.x + 96, R.C.y - 44, 1.5); mix(R.cut - 0.62, R.cut + 0.1, 0.35, 0.3, R.C.x + 70, R.C.y - 50, 1.3); mix(R.cut - 0.02, R.cut + 1.7, 0.16, 0.6, AW / 2, u.y - 108, 1); return r;
  };
}
Object.assign(SOUNDS, {
  hrBat(S, t, o = {}) { const k = [1, 0.8, 1.2][o.i || 0]; S.thump(t, { f0: 260 * k, f1: 90 * k, dur: 0.14, gain: 0.42 }); S.burst(t, { dur: 0.03, f: 1500 * k, q: 2, gain: 0.3 }); S.noise(t + 0.01, 0.22, { filter: 'bandpass', f0: 3200, f1: 1200, q: 0.8, gain: 0.12, attack: 0.005 }); },
  hrRipS(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 1800, f1: 6400, q: 3, gain: 0.2, attack: 0.02 }); S.ring(t + 0.03, { f: 1976, dur: 1.4, gain: 0.05, parts: [1, 1.5, 2.76, 4.1] }); S.thump(t, { f0: 130, f1: 34, dur: 0.6, gain: 0.5 }); S.noise(t + 0.05, 1.5, { filter: 'bandpass', f0: 420, f1: 2600, q: 0.6, gain: 0.3, attack: 0.3 }); },
  hrAllIn(S, t, o = {}) { const d = o.d || 1; S.noise(t, d + 0.04, { filter: 'bandpass', f0: 500, f1: 5200, q: 0.9, gain: 0.34, attack: d * 0.85 }); S.tone(t, d, { type: 'sine', f0: 65, f1: 196, gain: 0.18, attack: d * 0.7 }); for (let i = 0; i < 9; i++) S.ring(t + d * Math.pow(i / 9, 0.7), { f: 784 * Math.pow(1.122, i), dur: 0.3, gain: 0.014, parts: [1, 2.4] }); },
  hrLastS(S, t) { S.swish(t, { dur: 0.24, f0: 2600, fp: 9000, f1: 2200, q: 1.6, gain: 0.34, peak: 0.35 }); [1047, 1568, 2093, 3136].forEach((f, i) => S.ring(t + 0.08 + i * 0.012, { f, dur: 2.2, gain: 0.034, parts: [1, 1.5, 2.76] })); },
});
