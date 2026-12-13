'use strict';
// THE LAST STAR (the Shrouded Man, once, at 20%; plan 48, "The Last Star"). Loaded after shroud2-fx.js.
//
// "Look up." The stars go out. The five pieces of his sword hang over the party, and three of them come down, one on each. Then he takes them back,
// one at a time, a different cut with each, and the sword is a piece longer every time: up out of the ground; low and rising; flat, the whole way
// round; straight down; and over backwards into the air. Each cut goes on past the one it hit, from edge to edge of the night, and stays there as
// a crack with morning behind it. One star is left in the sky. It is the end of his sword. He holds the blade up to it, and it is whole.
// The giant stands up behind him, and what he cuts in the air it cuts on the ground, through all of them: down, across, and up. He comes down to
// the floor, and the giant goes into his sword, all of it, and then the sword goes up to the top of the sky. He cuts once. He is past everyone with his back to them. The sword shuts, a
// piece at a time (as in Passes By), and on the last one the night comes apart along every line he drew.
//
// a.shrS (made by shrLastPlan, in shroud-moves.js with its keys): n how many of them; B the five blows; L when they land; pc which piece each one takes; up; rise, the giant; G its three cuts; ab, it goes into the sword; dive, land, N

const SHR_AN5 = [-62, 38, 4, 75, -45].map(d => d * D2R), SHR_APEX = { x: 416, y: 156 }, SHR_DOWN = { x: 92, y: 290 }, SHR_STAND = { x: 538, y: 276 }, SHR_LGK = [{ x: 420, y: 150, an: -52 * D2R }, { x: 320, y: 104, an: -6 * D2R }, { x: 430, y: 120, an: 28 * D2R }], SHR_HANG = [[118, 52], [206, 40], [304, 58], [262, 38], [404, 36]];
Object.assign(SHR_POSES, (() => {
  const M = (a, b) => Object.assign({}, a, b), B = { adv: 0, bk: 0, wc: 1, eye: 2.2 }, W = (id, o) => M(SHR_POSES[id], M(B, o)), P = {};
  // 1. down out of the dark with nothing in his hand but the steel fingers; the first piece comes up out of the ground in them, and through
  P.lq0G = W('loA', { el: 0, wf: 0, jy: 0, ln: 0, sp: 0, lHx: 27, lHy: -24, fa: 34, pa: 60, lean: 20, tip: -12, cl: 15 }); P.lq0T = M(P.lq0G, { lHx: 28, lHy: -13, ff: 16, fb: -20, ffy: 0, fby: 7, drop: 17 });
  P.lq0K = M(P.lq0T, { ln: 1, pa: 34, lHx: 29, lHy: -26, lean: 18 }); P.lq0F = W('shWuF', { ln: 1, el: 0, pa: -66, lHx: 18, lHy: -66, lean: 5, drop: 8 });
  // 2. along the ground and up, and off the top of it
  P.lq1G = W('shWuG', { ln: 1, drop: 15, lean: 19, cl: 12 }); P.lq1T = W('shWuT', { ln: 1, lean: 19 }); P.lq1K = W('shWuK', { ln: 2 }); P.lq1F = W('shWuF', { ln: 2, el: 0, pa: -74, lHx: 14, lHy: -72, lean: -4, tip: -14, drop: 2, ff: 4, fb: -12, ffy: 4, fby: 8, cl: 17 });
  // 3. flat, all the way round him
  P.lq2G = W('shWuG', { ln: 2, pa: 178, drop: 13, lean: 17, cl: 13 }); P.lq2T = W('shWuT', { ln: 2, pa: 96 }); P.lq2K = W('shWuK', { ln: 3, pa: 6 }); P.lq2F = W('shWuK', { ln: 3, pa: -128, lHx: -8, lHy: -44, lean: 10, tip: 8, cl: 17 });
  // 4. straight down, and he stays there
  P.lq3G = W('shWcG', { ln: 3, lean: -6, ff: 9, fb: -5, ffy: 13, fby: 9, drop: 5, cl: -14 }); P.lq3T = W('shWcT', { ln: 4, ff: 12, fb: -10, ffy: 7, fby: 4, cl: -10 }); P.lq3K = W('shWcK', { ln: 4, drop: 15 }); P.lq3F = W('shWcF', { ln: 4, drop: 20, cl: 9 });
  P.lq3E = W('shWcF', { ln: 4, drop: 19, lean: 18, tip: 16, cl: 1, eye: 1 });
  // 5. up off the ground and over backwards
  P.lq4G = W('shWuG', { ln: 4, drop: 20, lean: 17, pa: 166 }); P.lq4T = W('shWuT', { ln: 4, drop: 15 }); P.lq4K = W('shWuK', { ln: 4, drop: 8 }); P.lq4F = W('shWuF', { ln: 4, el: 0, pa: -50, lHx: 22, lHy: -64, lean: -6, tip: -12, drop: 2, ff: 8, fb: -6, ffy: 9, fby: 6, cl: 9 });
  P.lqS = M(P.lq4F, { pa: -30, lHx: 26, lHy: -52, ffy: 12, fby: 11, lean: 2, tip: 4 });
  // the blade held up to the last of them; and then both hands on it
  const up = { ff: 3, fb: -5, ffy: 2, fby: 4, drop: 0, jy: 0 }; P.lqC = W('lsG', M(up, { ln: 4, dk: 0, pa: -88, lHx: 13, lHy: -80, fa: 0, tip: -18, lean: -3, cl: -8, eye: 1.4 })); P.lqC5 = M(P.lqC, { ln: 5, lHy: -76, tip: -12, cl: 4, eye: 2.2 });
  P.lqR = W('lsR', M(up, { dk: 0, ln: 5, pa: -146, lHx: 2, lHy: -72, rHx: -3, rHy: -68, lean: -13, tip: 4, ff: 10, fb: -9, ffy: 10, fby: 9, cl: -6 })); P.lqRh = M(P.lqR, { pa: -164, lean: -17, lHx: -4, lHy: -70, tip: 8, cl: -10 });
  P.lqD = W('shWcT', { ln: 5, pa: -80, lean: 14, ff: 8, fb: -16, ffy: 10, fby: 14, cl: 18 }); P.lqL = W('shWcF', { ln: 5, drop: 21, lean: 22, pa: 40, tip: 16, cl: 16, eye: 1 });
  // three in the air, for the giant to do after him: down; flat; up out of the ground
  const hv = { ln: 5, ff: 4, fb: -6, ffy: 4, fby: 7, drop: 2 }, cs = (j, set, o) => { for (const k of 'GTKF') P['lg' + j + k] = W(set + k, M(hv, (o && o[k]) || {})); }; cs(0, 'shWc'); cs(1, 'shWu', { G: { pa: 178 }, T: { pa: 96 }, K: { pa: 6 }, F: { pa: -116, lHx: -4, lHy: -46 } }); cs(2, 'shWu', { G: { pa: 128, lHx: 2, lHy: -22, lean: 20 }, T: { pa: 84, lHx: 16, lHy: -18, lean: 20 }, K: { pa: -24, lHx: 30, lHy: -24, lean: 12 }, F: { pa: -84, lHx: 16, lHy: -72, lean: -8, tip: -14 } });
  // down to the floor; the sword up and the sky going into it; and back
  P.lgV = W('lsG', M(up, { ln: 5, dk: 0, pa: -60, lHx: 20, lHy: -44, fa: 0, tip: 6, lean: -4, cl: -12, eye: 1.2 })); P.lgS = W('lsR', { dk: 0, ln: 5, jy: 0, pa: -90, lHx: 15, lHy: -50, rHx: 12, rHy: -44, lean: -3, tip: 4, ff: 13, fb: -12, ffy: 0, fby: 2, drop: 9, cl: 4 }); P.lgSh = M(P.lgS, { pa: -116, lHx: 4, lHy: -62, rHx: 2, rHy: -56, lean: -14, drop: 14, ff: 18, fb: -15, tip: 10, cl: -8, eye: 2.6 });
  for (let i = 0; i <= 5; i++) P['lqk' + i] = W('shPs' + (i + 1) + 'k', { ln: 5, drop: [12, 10, 8, 6, 5, 4][i], tip: i === 5 ? 22 : 12, eye: i === 5 ? 1.8 : 0.3 });
  P.lqJ = M(P.lqk5, { drop: 12, lean: 9, wc: 0.5, wf: -0.4, cl: -4 }); P.lqW = M(SHR_POSES.idle, { wc: 0, wg: 1, wf: 1, jy: 0, ff: 3, fb: -7, ffy: 6, fby: 3, tip: 4, cl: -9, eye: 1.8, pa: 160 }); P.lqW2 = M(P.lqW, { wf: -0.7, cl: -5, tip: 8 }); return P;
})());

// ---------------------------------------------------------------- the road he takes: one stretch for each cut, off the stage between them
function shrLastWay(a) {
  const S = a.shrS, g = S.B.map(b => b.tgt), key = g.map(u => u.id + ',' + u.x + ',' + u.y).join(); if (S.key === key) return S.way;
  const u = a.actor, L = S.L, w = [], seg = (l, flip, P) => w.push({ t0: l + P[0][0], t1: l + P[P.length - 1][0], flip, P: P.map(p => ({ t: l + p[0], x: p[1], y: p[2], z: p[3] })) }); let x = g[0].x, y = g[0].y;
  seg(L[0], true, [[-0.28, x + 168, y - 4, 300], [-0.1, x + 88, y, 120], [0, x + 34, y + 3, 4], [0.1, x - 62, y + 8, 0], [0.3, -120, y + 14, 0]]); x = g[1].x; y = g[1].y;
  seg(L[1], true, [[-0.28, 740, y + 56, 0], [-0.1, x + 158, y + 24, 0], [0, x + 34, y + 4, 2], [0.12, x - 66, y, 100], [0.3, x - 170, y - 4, 360]]); x = g[2].x; y = g[2].y;
  seg(L[2], false, [[-0.28, -120, y + 6, 30], [-0.1, x - 124, y + 4, 8], [0, x - 34, y + 3, 0], [0.1, x + 84, y + 3, 0], [0.3, 750, y + 6, 22]]); x = g[3].x; y = g[3].y;
  const A = SHR_APEX, G = g[4], az = G.y - A.y; seg(L[3], false, [[-0.28, x - 130, y, 420], [-0.1, x - 68, y + 2, 170], [0, x - 36, y + 3, 2], [0.05, x - 31, y + 3, 0], [L[4] - L[3] - 0.16, x - 30, y + 3, 0]]);
  w[3].t1 = L[4] - 0.16; seg(L[4], false, [[-0.16, x - 30, y + 3, 0], [0, G.x - 32, G.y + 3, 2], [0.14, G.x + 56, G.y + 2, 100], [0.52, A.x, G.y, az], [S.G[2] - L[4] + 0.2, A.x + 8, G.y, az + 6], [S.G[2] - L[4] + 0.46, lerp(A.x, SHR_STAND.x, 0.55), lerp(G.y, SHR_STAND.y, 0.5), az * 0.6], [S.G[2] - L[4] + 0.78, SHR_STAND.x, SHR_STAND.y, 0], [S.dive - L[4], SHR_STAND.x, SHR_STAND.y, 0]]);
  seg(S.N, true, [[1.35, SHR_DOWN.x, SHR_DOWN.y, 0], [1.7, 176, SHR_DOWN.y - 6, 84], [2.15, 366, lerp(SHR_DOWN.y, u.y, 0.8), 66], [2.6, u.x, u.y, 0]]); S.key = key; return (S.way = w);
}
const shrSpl = (P, T) => {          // smooth through all of them; what turns round stops there
  const n = P.length; if (T <= P[0].t) return P[0]; if (T >= P[n - 1].t) return P[n - 1]; let i = 0; while (P[i + 1].t < T) i++;
  const A = P[i], B = P[i + 1], h = B.t - A.t, k = (T - A.t) / h, d = (j, c) => (P[j + 1][c] - P[j][c]) / (P[j + 1].t - P[j].t), m = (j, c) => { if (j <= 0) return d(0, c); if (j >= n - 1) return d(n - 2, c); const p = d(j - 1, c), q = d(j, c); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const k2 = k * k, k3 = k2 * k, H = c => (2 * k3 - 3 * k2 + 1) * A[c] + (k3 - 2 * k2 + k) * h * m(i, c) + (3 * k2 - 2 * k3) * B[c] + (k3 - k2) * h * m(i + 1, c); return { x: H('x'), y: H('y'), z: H('z') };
};
// where he is at T: { x, y the ground under him, z how far off it, flip facing left, roll (degrees, the way sprDraw turns him) }; null: at home
function shrLastAt(a, T) {
  const S = a.shrS; if (!S || T < a.t0 + 2.4 || T > S.N + 2.6) return null; if (T < S.L[0] - 0.28) return { x: -500, y: 260, z: 0, flip: true, roll: 0, off: true }; const w = shrLastWay(a), D = SHR_DOWN;
  if (T >= S.dive && T <= S.N + 1.35) { const k = Math.pow(clamp((T - S.dive) / (S.land - S.dive), 0, 1), 1.5), A = SHR_STAND, sk = 14 * easeOut(clamp((T - S.land) / 0.25, 0, 1)); return { x: lerp(A.x, D.x + 14, k) - sk, y: lerp(A.y, D.y, k), z: 9 * Math.sin(Math.PI * k), flip: true, roll: 0 }; }
  for (let j = 0; j < w.length; j++) if (T >= w[j].t0 && T <= w[j].t1) { const p = Object.assign({}, shrSpl(w[j].P, T)); p.flip = w[j].flip; p.roll = 0; if (j === 4) { const k = clamp((T - S.L[4] - 0.03) / 0.43, 0, 1); p.roll = -360 * (1 - Math.pow(1 - k, 1.5)); if (k >= 1) { p.roll = 0; p.flip = true; } } return p; }
  return { x: -500, y: 260, z: 0, flip: true, roll: 0, off: true };
}
const SHR_PIV = 36;
// the blade at T, as long as it is then, on the stage: the hand, and five points along it to its end
function shrLastEdge(a, T) {
  const P = shrPt(a, T, true), n = Math.max(0.4, Math.round(P.p.ln)), C = [P.G.grip, ...P.G.pc, P.G.tip], m = Math.min(6, n + 1), L = [];
  for (let i = 0; i <= 5; i++) { const f = i / 5 * m, j = Math.min(5, Math.floor(f)), k = f - j; L.push(P.w({ x: lerp(C[j].x, C[j + 1].x, k), y: lerp(C[j].y, C[j + 1].y, k) })); } return L;
}
FX_KINDS.shrArcL = (q, e, u, dt) => { const T = shrDT(e, dt), C = e.C || (e.C = []); for (let s = e.at1 == null ? e.t0 : e.at1 + 0.005; s <= Math.min(T, e.T1); s += 0.005) { C.push({ t: s, L: shrLastEdge(e.a, s) }); e.at1 = s; } shrSweep(q, C, T, e.tail || 0.22, { k: e.k || 1 }); };
// the night in his shape, edged in starlight (kept until his pose changes)
function shrShape(v) {
  const st = v.st, o = v.shShp || (v.shShp = { c: document.createElement('canvas'), m: document.createElement('canvas') }), w = st.w + 4, h = st.h + 4; if (o.key === v.key && o.w === w) return o; o.key = v.key; o.w = w; o.h = h; o.ox = st.ox - 2; o.oy = st.oy - 2; for (const c of [o.c, o.m]) { c.width = w; c.height = h; }
  const m = o.m.getContext('2d'), g = o.c.getContext('2d'), fill = k => { m.globalCompositeOperation = 'source-in'; m.fillStyle = k; m.fillRect(0, 0, w, h); }; m.drawImage(st.c, 0, 0, st.w, st.h, 2, 2, st.w, st.h); fill(SHX[4]); g.globalAlpha = 0.5; for (const [a, b] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(o.m, a, b); fill(SHX[3]); g.globalAlpha = 1; for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) g.drawImage(o.m, a, b); fill('#140b32'); g.drawImage(o.m, 0, 0); return o;
}
// him a moment ago, and a moment before that
FX_KINDS.shrAfter = (q, e, u, dt) => {
  const T = shrDT(e, dt), v = View.of(e.a.actor), now = shrLastAt(e.a, T); if (!v || !v.st || !v.st.w || !now || now.off || T > e.T1) return; const c = shrShape(v);
  for (let i = 5; i >= 1; i--) { const P = shrLastAt(e.a, T - i * 0.024); if (!P || P.off || Math.hypot(P.x - now.x, P.y - P.z - now.y + now.z) < 7 * i) continue; sprDraw(q, c, Math.round(P.x), Math.round(P.y - P.z), { flip: P.flip, alpha: [0, 0.75, 0.55, 0.38, 0.24, 0.13][i], roll: (P.roll || 0) * D2R, piv: SHR_PIV }); }
};
// in the dark the last of the light is on his edge (drawn right behind him, so it keeps to his shape)
{
  const A = ART.shroud, b0 = A.drawBack; A.drawBack = function (q, v, t) {
    if (b0) b0.call(this, q, v, t); const a = View.F && View.F.act, S = a && a.id === 'shrLast' && a.actor === v.u && a.shrS; if (!S || !v.st || !v.st.w) return; const k = clamp((t - S.L[0] + 0.3) / 0.2, 0, 1) * (1 - clamp((t - S.N - 0.7) / 0.5, 0, 1)); if (k > 0) sprDraw(q, shrShape(v), v.x, v.y + (v.lift || 0), { flip: v.flip, alpha: k, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: SHR_PIV });
  };
}
FX_FLOOR.add('shrAfter'); FX_FLOOR.add('shrLastSky');

// ---------------------------------------------------------------- the five pieces: out of the wing, over their heads; down; in the ground; and back into his hand
function shrStarAt(e, i, T) {
  const S = e.a.shrS, j = S.pc.indexOf(i), pk = j === 4 ? S.up + 0.18 : S.L[j] - 0.02, b = e.B[i], H = SHR_HANG[i], hx = b ? b.x : H[0], hy = b ? [52, 40, 60][i] : H[1], k = smooth(clamp((T - e.t0 - i * 0.07) / 0.75, 0, 1)), bob = 2 * Math.sin(T * 2 + i * 2); if (T >= pk) return null;
  let x = lerp(e.S.x, hx, k), y = lerp(e.S.y, hy, k) + bob * k - 20 * Math.sin(k * Math.PI), a = 90 + 360 * (1 - k) * (i % 2 ? 1 : -1), f = 0;
  if (b) { const u = clamp((T - b.L + 0.4) / 0.2, 0, 1); y -= 10 * smooth(u); f = clamp((T - b.L + 0.11) / 0.11, 0, 1); x = lerp(x, b.x - 4, f); y = lerp(y, b.y - 9, f * f); }
  const g = clamp((T - pk + (j === 4 ? 0.16 : 0.07)) / (j === 4 ? 0.16 : 0.07), 0, 1);
  if (g > 0) { const P = shrPt(e.a, pk + 0.03, true), c = P.G.pc[j], R = P.w(c); if (R.x > -200) { x = lerp(x, R.x, g * g); y = lerp(y, R.y, g * g); let d = shrWA(P.s, c.a) - a; d -= Math.round(d / 360) * 360; a += d * g; } } return { x, y, a, f, k, g, last: j === 4 };
}
FX_KINDS.shrFive5 = (q, e, u, dt, t) => {
  const T = View.dispTime(e.a, e.t0 + dt), S = e.a.shrS;
  for (let i = 0; i < 5; i++) {
    const p = shrStarAt(e, i, T); if (!p) continue; const o = shrStarAt(e, i, T - 0.035); if (o) shrTail(q, p, o, 90, 4); const L = p.last ? smooth(clamp((T - S.L[4] - 0.3) / 0.3, 0, 1)) : 0;
    if (p.k > 0.4 && p.f <= 0) shrStar(q, p.x, p.y + 11 * (1 - p.g), 7 + 2.5 * Math.sin(t * 5 + i * 1.7) + 17 * L, t, 0.6 - 0.6 * L); shrLoose(q, p.x, p.y, p.a, i === 4); if (p.f >= 1 && p.g <= 0) shrStar(q, p.x, p.y - 9, 5 + 2 * Math.sin(t * 8 + i), t, 0.8);
  }
};

// ---------------------------------------------------------------- the night, and what he does to it
// a crack from edge to edge, morning behind it. w half its width
function shrCrack(q, c, len, w, t, hot = 0) {
  const C = Math.cos(c.an), S = Math.sin(c.an), flat = Math.abs(C) >= Math.abs(S), m = flat ? Math.abs(C) : Math.abs(S), a0 = flat ? -90 : -70, a1 = flat ? 730 : 430, lit = k => shrHex(k);
  for (let A = a0; A < a1; A++) {
    const i = flat ? (A - c.x) / C : (A - c.y) / S; if (Math.abs(i) > len) continue; const B = flat ? c.y + S * i : c.x + C * i; if (B < (flat ? -90 : -110) || B > (flat ? 450 : 750)) continue;
    const u = Math.floor(i / 3), gl = hash2(u, Math.floor(t * 9), 7), h = w * Math.max(0.12, 1 - Math.pow(Math.abs(i) / len, 0.8)) * (0.82 + 0.36 * bzNoise(i / 24, c.an * 9, 4)) / m, n = Math.round(h * 2), b = Math.round(B - n / 2), put = (o, l, k) => { q.fillStyle = lit(k); if (flat) q.fillRect(A, b + o, 1, l); else q.fillRect(b + o, A, l, 1); };
    if (n < 1) { if (gl < 0.8) put(0, 1, 1.2 + gl * 2.4 - hot); continue; } put(-1, n + 2, 2.6 + gl - hot); put(0, n, Math.max(0, 0.9 * gl - hot));
  }
}
// what is left of a rectangle after every line: [{ P: corners, c: middle, g: which side of the last cut }]
function shrSlabs(lines) {
  let R = [{ P: [[-120, -100], [760, -100], [760, 460], [-120, 460]], g: 0 }];
  lines.forEach((l, n) => {
    const C = Math.cos(l.an), S = Math.sin(l.an), side = p => -(p[0] - l.x) * S + (p[1] - l.y) * C, N = [];
    for (const r of R) for (const g of [1, -1]) { const P = [], m = r.P.length; for (let i = 0; i < m; i++) { const a = r.P[i], b = r.P[(i + 1) % m], A = side(a) * g, B = side(b) * g; if (A >= 0) P.push(a); if ((A > 0 && B < 0) || (A < 0 && B > 0)) { const k = A / (A - B); P.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } } if (P.length > 2) N.push({ P, g: n ? r.g : g }); } R = N;
  });
  for (const r of R) { let A = 0, x = 0, y = 0; r.P.forEach((a, i) => { const b = r.P[(i + 1) % r.P.length], k = a[0] * b[1] - b[0] * a[1]; A += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }); r.A = Math.abs(A / 2); r.c = { x: x / (3 * A || 1), y: y / (3 * A || 1) }; } return R.filter(r => r.A > 40);
}
// and every one of those broken again, small where it was struck (m) and large at the edges. web: the new breaks, [[x0, y0, x1, y1, how far from m]]
function shrShatter(R, m) {
  const out = [], web = [], Q = []; let n = 0; const rd = () => hash2(n++, 17, 5), add = p => { const d = Math.hypot(p.c.x - m.x, p.c.y - m.y); p.big = p.A / (240 + 5200 * Math.pow(d / 360, 1.5) * (0.6 + 0.8 * rd())); (p.big < 1 ? out : Q).push(p); }; R.forEach(add);          // (big: how much too large it still is; the worst is broken first)
  while (Q.length) {
    let b0 = 0; Q.forEach((p, i) => { if (p.big > Q[b0].big) b0 = i; }); const p = Q.splice(b0, 1)[0]; if (out.length + Q.length > 220) { out.push(p); continue; }
    let L = 0, an = 0; p.P.forEach((a, i) => { const b = p.P[(i + 1) % p.P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; an = Math.atan2(b[1] - a[1], b[0] - a[0]); } });
    const ra = Math.atan2(p.c.y - m.y, p.c.x - m.x), od = Math.abs(Math.sin(an - ra)); an = od > 0.5 && rd() < 0.7 ? ra + (rd() - 0.5) * 0.5 : an + Math.PI / 2 + (rd() - 0.5) * 1.5;          // (out from where it was struck, or across)
    const x = p.c.x + (rd() - 0.5) * L * 0.22, y = p.c.y + (rd() - 0.5) * L * 0.22, C = Math.cos(an), S = Math.sin(an), side = a => -(a[0] - x) * S + (a[1] - y) * C, cut = [];
    for (const g of [1, -1]) { const P = []; p.P.forEach((a, i) => { const b = p.P[(i + 1) % p.P.length], A = side(a) * g, B = side(b) * g; if (A >= 0) P.push(a); if ((A > 0 && B < 0) || (A < 0 && B > 0)) { const k = A / (A - B), z = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; P.push(z); if (g > 0) cut.push(z); } }); if (P.length > 2) { const o = shrMiddle({ P }); if (o.A > 12) add(o); } }
    if (cut.length > 1) web.push([...cut[0], ...cut[1], Math.hypot(x - m.x, y - m.y)]);
  }
  return { out, web };
}
function shrMiddle(r) { let A = 0, x = 0, y = 0; r.P.forEach((a, i) => { const b = r.P[(i + 1) % r.P.length], k = a[0] * b[1] - b[0] * a[1]; A += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }); r.A = Math.abs(A / 2); r.c = { x: x / (3 * A || 1), y: y / (3 * A || 1) }; return r; }
// one piece of it in the air, u seconds after it came loose: v how fast (px a second), z how hard it comes at you, w how fast it turns over
function shrShard(q, r, u, snap, life) {
  const z = 1 - r.z * u; if (z < 0.16) return; const k = 1 / z * (1 - Math.pow(clamp((u - life + 0.2) / 0.2, 0, 1), 2)), X = 320 + (r.c.x + r.v.x * u - 320) / z, Y = 180 + (r.c.y + r.v.y * u + 300 * u * u - 180) / z, R = Math.sqrt(r.A) * k; if (k <= 0.02 || X < -60 - R || X > 700 + R || Y < -60 - R || Y > 420 + R) return;
  const th = r.w * u, f = Math.cos(th), sq = Math.abs(f) < 0.05 ? 0.05 : f, gl = Math.pow(Math.max(0, Math.cos(th * 2 - r.ph)), 14) * clamp(u / 0.06, 0, 1), path = (a, b) => { q.beginPath(); for (const p of r.P) q.lineTo(p[0] - r.c.x + a, p[1] - r.c.y + b); q.closePath(); };
  q.save(); q.translate(X, Y); q.rotate(r.rz * u); q.scale(k, k); q.rotate(r.ax); q.scale(sq, 1); q.rotate(-r.ax);
  const e = Math.min(5, 1 + Math.sqrt(r.A) * 0.05) * clamp(u / 0.1, 0, 1); if (e > 0.6) { path(e * Math.sin(r.ax + th), e); q.fillStyle = f > 0 ? SHX[3] : SHX[2]; q.fill(); }          // (how thick it is)
  path(0, 0); q.save(); q.clip(); { const B = r.bb || (r.bb = (() => { const X = r.P.map(p => p[0]), Y = r.P.map(p => p[1]), x = Math.max(0, Math.floor(Math.min(...X)) + 119), y = Math.max(0, Math.floor(Math.min(...Y)) + 99); return [x, y, Math.max(1, Math.min(880, Math.ceil(Math.max(...X)) + 121) - x), Math.max(1, Math.min(560, Math.ceil(Math.max(...Y)) + 101) - y)]; })()); q.drawImage(snap, B[0], B[1], B[2], B[3], B[0] - 120 - r.c.x, B[1] - 100 - r.c.y, B[2], B[3]); } if (f < 0) { q.fillStyle = '#f58aa0'; q.globalAlpha = 0.28; q.fillRect(-400, -400, 800, 800); } if (gl > 0.04) { q.fillStyle = SHX[1]; q.globalAlpha = Math.round(gl * 9) / 10; q.fillRect(-900, -900, 1800, 1800); } q.restore(); q.globalAlpha = 1;
  q.lineWidth = Math.max(0.5, (r.A > 900 ? 1.5 : 0.9) / Math.sqrt(k)); q.strokeStyle = SHX[gl > 0.3 ? 0 : 1]; q.stroke(); q.restore();
}
// the pieces that come right past you, in front of everyone
FX_KINDS.shrPast = (q, e, u, dt) => {
  const sk = e.sk; if (!sk || !sk.snap) return; if (!e.P) e.P = [...Array(13)].map((_, i) => { const h = j => hash2(i, j, 31), A = i / 13 * TAU + h(1) * 0.4, c = { x: e.x + Math.cos(A) * (30 + 60 * h(2)), y: e.y + Math.sin(A) * (20 + 40 * h(3)) }, R = 10 + 17 * h(4), n = 3 + Math.floor(h(5) * 3), P = [...Array(n)].map((_, j) => { const a = j / n * TAU + h(6 + j) * 0.9, l = R * (0.6 + 0.7 * h(12 + j)); return [c.x + Math.cos(a) * l, c.y + Math.sin(a) * l * 0.8]; }); const r = shrMiddle({ P }); r.v = { x: Math.cos(A) * (110 + 130 * h(20)), y: Math.sin(A) * (80 + 90 * h(21)) - 60 }; r.z = 1.15 + 0.75 * h(22); r.w = (h(23) < 0.5 ? -1 : 1) * (4 + 6 * h(24)); r.ax = h(25) * Math.PI; r.rz = (h(26) - 0.5) * 5; r.ph = h(27) * TAU; r.dl = 0.07 * h(28); return r; });
  for (const r of e.P) if (dt > r.dl) shrShard(q, r, dt - r.dl, sk.snap, e.life);
};
// and the dust of it, coming down slowly with the sun in it
FX_KINDS.shrGlitter = (q, e, u, dt, t) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, 41), A = h(1) * TAU, v = 60 + 520 * h(2) * h(2) + 120 * h(3), dr = (1 - Math.exp(-3.2 * dt)) / 3.2, x = e.x + Math.cos(A) * v * dr * 1.5 + 8 * Math.sin(t * 2 + i), y = e.y + Math.sin(A) * v * dr - 40 * dr + (16 + 30 * h(4)) * dt * dt, L = e.life * (0.45 + 0.55 * h(5)); if (dt > L || x < -60 || x > 700 || y > 400) continue;
    const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (9 + 9 * h(6)) + i * 2.4), 3), die = dt / L; if (tw < 0.05 + die * 0.3) { if (h(7) < 0.5) shrPx(q, x, y, SHX[4]); continue; } const c = SHX[tw > 0.75 ? 0 : tw > 0.45 ? 1 : 2]; shrPx(q, x, y, c, h(8) < 0.25 ? 2 : 1); if (tw > 0.8 && h(9) < 0.35) { const l = 2 + Math.round(3 * h(10)); shrPx(q, x - l, y, SHX[2], l * 2 + 1, 1); shrPx(q, x, y - l, SHX[2], 1, l * 2 + 1); }
  }
};
const SHR_GAPT = 0.12, SHR_FLY = 0.85;          // (from the last clack to the sky letting go)
FX_KINDS.shrLastSky = (q, e, u, dt, t) => {
  const T = e.t0 + dt, on = clamp(dt / 0.6, 0, 1), S = e.a.shrS, s = T - e.E, v = View.of(e.a.actor); if (on > 0.5 && T < e.end - 0.3) Stage.shrOff = true;
  const night = g => { shrStars(g, t); const d = clamp((T - e.n1) / (e.n2 - e.n1), 0, 1); if (d > 0) { g.globalAlpha = Math.round(d * 10) / 10; g.fillStyle = SHR_V[0]; g.fillRect(-120, -100, 900, 580); g.globalAlpha = 1; } const D = View.dispTime(e.a, T); if (D > S.rise && D < S.ab + 0.5) { const G = shrGiantP(e.a, Math.min(D, S.G[2] + 0.3)); shrGiant(g, G.p, G.x, G.y, t, easeOut(clamp((D - S.rise) / 0.65, 0, 1)), 1 - clamp((D - S.ab) / 0.5, 0, 1), true); } };
  const K = e.K.filter(k => T > k.t), shut = SHR_CLQ.reduce((n, d) => n + (s > d - 0.01 ? 1 : 0), 0);
  if (s < SHR_GAPT) {
    shrDawnC(2);
    q.save(); if (on < 1) { shrNightEdge(q, v ? v.x + 6 : 452, v ? v.y - 34 : 220, 640 * on * on * (3 - 2 * on) + 10, t); q.clip(); } night(q); q.restore();
    const br = s > 0 ? 1 - clamp(s / 0.3, 0, 1) : 0, last = shut ? SHR_CLQ.reduce((m, d) => (s > d - 0.01 ? Math.max(m, d) : m), -9) : -9, pu = Math.max(0, 1 - (s - last) / 0.12);
    for (const k of K) { const d = T - k.t, b = Math.max(0, 1 - d / 0.22); shrCrack(q, k, 900 * easeOut(clamp(d / 0.09, 0, 1)), 0.35 + 5 * b * b + 0.14 * shut + 1 * pu + 2.6 * br, t, Math.max(b, pu * 0.6, br)); }
    const webs = (c0, c1) => { if (!e.sh) { const K2 = e.K.length ? e.K : [SHR_CUT], z = K2.length; e.m = K2.reduce((p, k) => ({ x: p.x + k.x / z, y: p.y + k.y / z }), { x: 0, y: 0 }); e.sh = shrShatter(shrSlabs([SHR_CUT, ...e.K]), e.m); } const R = 760 * Math.pow(clamp(s / (SHR_GAPT * 0.8), 0, 1), 0.8); q.lineWidth = 1; for (const w of e.sh.web) { if (w[4] > R) continue; q.strokeStyle = w[4] > R - 90 ? c1 : c0; q.beginPath(); q.moveTo(w[0], w[1]); q.lineTo(w[2], w[3]); q.stroke(); } };
    // (for a moment it is all the other way round: the light outside, the dark in the lines)
    if (s > 0 && s < 0.05) { q.fillStyle = '#d98f8c'; q.fillRect(-120, -100, 900, 580); for (const k of [...K, SHR_CUT]) shrCrack(q, k, 1400, k === SHR_CUT ? 7 : 3, t, -9); webs('#4a1d48', '#241334'); return; }
    if (s > -0.02) shrCrack(q, SHR_CUT, 900 * clamp((s + 0.02) / 0.06, 0, 1), 1 + 9 * br * br, t, 1);
    if (s >= 0.05) webs(SHX[2], SHX[0]);
  } else {
    if (!e.snap) {
      const c = e.snap = document.createElement('canvas'); c.width = 880; c.height = 560; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(120, 100); g.fillStyle = SHR_V[0]; g.fillRect(-120, -100, 880, 560); shrStars(g, t); g.fillStyle = SHR_V[0]; g.globalAlpha = 0.3; g.fillRect(-120, -100, 880, 560); g.globalAlpha = 1;          // (the stars are back in it)
      if (!e.sh) { const K2 = e.K.length ? e.K : [SHR_CUT]; e.m = { x: K2[0].x, y: K2[0].y }; e.sh = shrShatter(shrSlabs([SHR_CUT, ...e.K]), e.m); }
      e.sh.out.forEach((r, i) => { const h = j => hash2(i, j, 23), dx = r.c.x - e.m.x, dy = r.c.y - e.m.y, d = Math.hypot(dx, dy) || 1, v = (330 + 420 * h(1)) * (1.25 - 0.45 * clamp(d / 400, 0, 1)), sm = clamp(1500 / r.A, 0.16, 1); r.d = d; r.v = { x: dx / d * v + (h(2) - 0.5) * 120, y: dy / d * v * 0.8 - 90 * h(3) }; r.z = -0.35 + 1.5 * h(4) * h(4) + (r.A > 2500 ? 0.35 : 0); r.w = (h(5) < 0.5 ? -1 : 1) * (2.5 + 11 * h(6)) * (0.35 + 0.65 * sm); r.ax = h(7) * Math.PI; r.rz = (h(8) - 0.5) * 7 * sm; r.ph = h(9) * TAU; }); e.sh.out.sort((a, b) => a.z - b.z);
    }
    const al = 1 - clamp((T - e.end + 0.6) / 0.6, 0, 1), k0 = s - SHR_GAPT; q.globalAlpha = al; q.imageSmoothingEnabled = false; q.drawImage(shrDawnC(), -60, -30); q.globalAlpha = 0.24 * al; q.fillStyle = '#1a0c30'; q.fillRect(-90, -70, 820, 500); q.globalAlpha = 1;
    { const R = clamp(k0 / 0.35, 0, 1), f = (1 - clamp((k0 - 0.35) / 1.1, 0, 1)) * al; if (f > 0) { q.fillStyle = SHX[1]; for (let i = 0; i < 16; i++) { const A = i / 16 * TAU + 0.1 + k0 * (i % 2 ? 0.16 : -0.1), w = (0.03 + 0.05 * hash2(i, 3, 1)) * (1 + R), l = 640 * easeOut(R) * (0.6 + 0.4 * hash2(i, 5, 2)); q.globalAlpha = f * (i % 2 ? 0.2 : 0.13); q.beginPath(); q.moveTo(270, 187); q.lineTo(270 + Math.cos(A - w) * l, 187 + Math.sin(A - w) * l); q.lineTo(270 + Math.cos(A + w) * l, 187 + Math.sin(A + w) * l); q.closePath(); q.fill(); } q.globalAlpha = 1; } }
    // (it goes from where it was struck, outwards)
    const still = e.sh.out.filter(r => k0 <= r.d / 2900); if (still.length) { q.save(); q.beginPath(); for (const r of still) { r.P.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1])); q.closePath(); } q.save(); q.clip(); q.drawImage(e.snap, -120, -100); q.restore(); q.lineWidth = 1; q.strokeStyle = SHX[1]; q.stroke(); q.restore(); }
    for (const r of e.sh.out) { const u2 = k0 - r.d / 2900; if (u2 > 0 && u2 < SHR_FLY) shrShard(q, r, u2, e.snap, SHR_FLY); }
  }
};

// the giant going into his sword: out of its edge, along it, and up the blade
FX_KINDS.shrPour = (q, e, u, dt, t) => {
  const T = shrDT(e, dt), E = shrLastEdge(e.a, T), n = 170; for (let i = 0; i < n; i++) {
    const s0 = e.t0 + hash2(i, 1, 3) * 0.42, k = (T - s0) / 0.34; if (k <= 0 || k >= 1) continue; const y0 = 40 + 270 * hash2(i, 2, 3), w = 40 + (y0 - 40) * 0.32, x0 = 480 + (hash2(i, 3, 3) < 0.5 ? -1 : 1) * w * (0.7 + 0.5 * hash2(i, 4, 3)), B = E[1 + i % 5], tw = (hash2(i, 5, 3) - 0.5) * 150;
    const at = z => { const j = z * z; return { x: lerp(x0, B.x, j) + tw * Math.sin(Math.PI * z) * (1 - z), y: lerp(y0, B.y, j) - 30 * Math.sin(Math.PI * z) }; }, m = 7; for (let j = 0; j < m; j++) { const P = at(Math.max(0, k - j * 0.02)); shrPx(q, P.x, P.y, shrHex(j * 0.6 + (1 - k) * 1.5), j < 3 ? 2 : 1); }
  }
};
// the sword with all of it in: as long as the sky is high
const shrLongAt = (a, T) => { const E = shrLastEdge(a, T), dx = E[5].x - E[0].x, dy = E[5].y - E[0].y, l = Math.hypot(dx, dy) || 1; return { x: E[0].x, y: E[0].y, an: Math.atan2(dy, dx), l }; };
FX_KINDS.shrLong = (q, e, u, dt, t) => {
  const T = shrDT(e, dt), P = shrLongAt(e.a, T), g = easeOut(clamp((T - e.t0) / 0.16, 0, 1)), o = clamp((T - e.out) / 0.16, 0, 1), len = lerp(P.l, 700, g); if (o >= 1) return; const C = Math.cos(P.an), S = Math.sin(P.an), b = 1 + 0.9 * (1 - clamp((T - e.t0) / 0.3, 0, 1)), wv = 0.86 + 0.14 * Math.sin(t * 34);
  const bar = (w, r0, col, al) => { w *= b * wv * (1 - o); q.globalAlpha = al; q.fillStyle = col; q.beginPath(); for (const [r, h] of [[r0, w * 0.5], [r0 + 26, w], [len * 0.7, w], [len, 0], [len * 0.7, -w], [r0 + 26, -w], [r0, -w * 0.5]]) q.lineTo(P.x + C * r - S * h, P.y + S * r + C * h); q.closePath(); q.fill(); };
  bar(17, 10, SHX[4], 0.3); bar(10, 12, SHX[3], 0.6); bar(6, 14, SHX[2], 1); bar(3.4, 16, SHX[0], 1); q.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const r = 20 + ((hash2(i, 1, 9) + t * (0.8 + hash2(i, 2, 9))) % 1) * 520, h = (hash2(i, 3, 9) - 0.5) * 44 * (0.5 + 0.5 * Math.sin(t * 9 + i)); shrPx(q, P.x + C * r - S * h, P.y + S * r + C * h, shrHex(hash2(i, 4, 9) * 3), hash2(i, 5, 9) < 0.3 ? 2 : 1); }          // (stars going up it)
};
// and the one cut it makes: the stars are back in everything it went through
FX_KINDS.shrSkyCut = (q, e, u, dt, t) => {
  const T = shrDT(e, dt), C = e.C || (e.C = []); for (let s = e.at1 == null ? e.t0 : e.at1 + 0.008; s <= Math.min(T, e.T1); s += 0.008) { const P = shrLongAt(e.a, s); if (C.length) { let d = P.an - C[C.length - 1].an; d -= Math.round(d / TAU) * TAU; P.an = C[C.length - 1].an + d; } P.t = s; C.push(P); e.at1 = s; }
  const K = C.filter(c => T - c.t < e.tail), n = K.length; if (n < 2) return; const end = clamp((T - e.T1) / (e.tail * 0.8), 0, 1), pt = (c, r) => [c.x + Math.cos(c.an) * r, c.y + Math.sin(c.an) * r], inn = c => 26 + 560 * Math.pow(1 - clamp(1 - (T - c.t) / e.tail, 0, 1), 1.4), path = (I, f0, f1) => { q.beginPath(); I.forEach(c => q.lineTo(...pt(c, f0(c)))); I.slice().reverse().forEach(c => q.lineTo(...pt(c, f1(c)))); q.closePath(); };
  q.save(); path(K, c => inn(c), () => 900); q.clip(); shrStars(q, t); q.globalCompositeOperation = 'lighter'; q.fillStyle = '#1c1046'; q.fillRect(-120, -100, 900, 580); q.restore();
  path(K, inn, c => inn(c) + 5); q.fillStyle = SHX[3]; q.fill(); const N = K.filter(c => T - c.t < 0.028); if (N.length > 1 && end <= 0) { path(N, inn, () => 900); q.fillStyle = SHX[3]; q.globalAlpha = 0.6; q.fill(); q.globalAlpha = 1; const M = N.slice(-2); path(M, inn, () => 900); q.fillStyle = SHX[1]; q.fill(); }
  const a0 = K[n - 1]; if (end < 1) { const w = 5 * (1 - end); q.fillStyle = SHX[1]; q.beginPath(); const [x0, y0] = pt(a0, 30 + 400 * end), [x1, y1] = pt(a0, 900), s = Math.sin(a0.an) * w, c = Math.cos(a0.an) * w; q.moveTo(x0, y0); q.lineTo(x1 - s, y1 + c); q.lineTo(x1 + s, y1 - c); q.closePath(); q.fill(); }
};
// the break going out over the water
FX_KINDS.shrBreakRing = (q, e, u) => { for (const [d, w, k] of [[0, 9, 1], [0.12, 4, 3]]) { const v = clamp((u - d) / (1 - d), 0, 1); if (v <= 0 || v >= 1) continue; const R = 30 + 620 * easeOut(v); q.strokeStyle = SHX[k]; q.lineWidth = Math.max(0.6, w * (1 - v)); q.globalAlpha = 1 - v * v; q.beginPath(); q.ellipse(e.x, e.y, R, R * 0.42, 0, 0, TAU); q.stroke(); } q.globalAlpha = 1; };
for (const k of ['shrLong', 'shrSkyCut', 'shrBreakRing']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- all of it, in order (called from shrLast in ART.shroud.actFx2)
function shrLastFx(V, a, t, due, dir, X) {
  const { light, shake, hit, play, live, sd, B, T0, y0, av } = X, S0 = a.shrS; if (!S0) return; const { n, L, N, up, dive, land } = S0, S = B.slice(0, n), P = S0.B;
  if (due('up', T0 + 0.56)) { play('shrBeat', T0 + 0.56, { big: true }); for (const d of [-1, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 6, t0: T0 + 0.56 }); } if (due('say', T0 + 0.7) && typeof rv2Say === 'function') rv2Say(V, a.actor, 'Look up.', T0 + 0.7, 1.5, { color: '#ffe6cc' });
  const end = N + 2.3; if (due('sk', T0 + 0.95)) { a.shrK = []; a.shrSk = Fx.kind('shrLastSky', { a, E: N, n1: T0 + 1.7, n2: T0 + 2.5, end, K: a.shrK, t0: T0 + 0.95, life: end - T0 - 0.95 }); play('shrNightS', T0 + 0.95); } if (due('gone', T0 + 1.7)) play('shrOut', T0 + 1.7);
  if (due('fv', T0 + 1.3)) { Fx.kind('shrFive5', { a, S: shrRootOf(av), B: S.map(b => { const c = hit(b); return { L: b.L, x: c.x, y: c.fy }; }), t0: T0 + 1.3, life: up + 0.3 - T0 - 1.3 }); play('shrLet', T0 + 1.3); }
  S.forEach((b, i) => { const l = b.L, c = hit(b); if (due('cm' + i, l - 0.36)) play('shrComing', l - 0.36); if (c && live(i) && due('h' + i, l)) { Fx.kind('shrPillar', { x: c.x - 4, y: c.fy, t0: l, life: 0.7, seed: sd(i) }); Fx.kind('shrWash', { x: c.x, y: c.fy, R: 84, t0: l, life: 0.45 }); light(c.x, c.y, 190, l, 0.36, 0.8); shake(l, 4.4, 0.24); play('shrPillarS', l, { i }); } });
  // the five cuts
  P.forEach((b, j) => {
    const l = L[j], c = hit(b), k = B.indexOf(b), big = j >= 3; X.eye(l - 0.24, l + (j === 4 ? 0.5 : 0.28)); if (due('rs' + j, l - 0.26)) play('shrRush', l - 0.26); if (due('af' + j, l - 0.26)) Fx.kind('shrAfter', { a, t0: l - 0.26, T1: l + (j === 4 ? 0.5 : 0.3), life: 1.1 });
    if (due('ar' + j, l - 0.06)) { Fx.kind('shrArcL', { a, t0: l - (j ? 0.1 : 0.01), T1: l + (j === 4 ? 0.44 : 0.12), tail: j === 4 ? 0.3 : 0.2, life: 1.2 }); play('shrFive', l - 0.06, { thin: j < 2 }); } if (j < 4 && due('pk' + j, l - 0.02)) play('shrClack', l - 0.02, { i: j });
    if (c && due('h5' + j, l)) {
      if (a.shrK) a.shrK.push({ t: l, x: c.x, y: c.y, an: SHR_AN5[j] }); if (live(k)) { const an = [Math.PI - 62 * D2R, Math.PI + 38 * D2R, 4 * D2R, 75 * D2R, -45 * D2R][j]; X.gash(c, l, { an, L: 52 + 9 * j, w: 5 + 0.8 * j, n: 22 + 5 * j, big: true }); }
      light(c.x, c.y, 130 + 12 * j, l, 0.28, 0.75); shake(l, 4 + 0.8 * j, 0.24); play('shrCut', l, { i: j, big }); play('shrRend', l, { i: j });
      if (j === 3) { Fx.kind('shrWash', { x: c.x, y: c.fy + 3, R: 130, t0: l, life: 0.55 }); Fx.kind('shrMotes', { x: c.x - 20, y: c.fy, w: 90, h: 6, n: 46, up: 80, sp: 170, t0: l, life: 0.9, seed: 4 }); play('shrQuake', l); }
    }
  });
  // the last star
  const C5 = up + 0.18; if (due('tw', L[4] + 0.34)) play('shrTwinkle', L[4] + 0.34);
  if (due('c5', C5)) { const E = shrLastEdge(a, C5 + 0.03)[5]; Fx.kind('shrGlint', { x: E.x, y: E.y + 6, r: 46, t0: C5, life: 0.4 }); Fx.kind('shrMotes', { x: E.x, y: E.y, w: 10, h: 10, n: 40, up: 10, sp: 190, t0: C5, life: 0.8, seed: 6 }); light(E.x, E.y, 220, C5, 0.5, 0.8); play('shrClack', C5, { i: 4 }); play('shrCatch', C5); shake(C5, 2.4, 0.16); }
  const { rise, G, ab } = S0; if (due('gi', rise)) play('shrTower', rise); if (due('ge', rise + 0.6)) play('shrSee', rise + 0.6);
  // its three
  G.forEach((l, j) => {
    if (due('ga' + j, l - 0.08)) { Fx.kind('shrArcL', { a, t0: l - 0.1, T1: l + 0.1, tail: 0.18, life: 0.8 }); Fx.kind('shrArcG', { a, d: 0, t0: l - 0.08, T1: l + 0.08, tail: 0.26, life: 0.9, cres: true, stop: l + 0.06 }); play('shrHuge', l - 0.06); }
    if (due('gh' + j, l)) {
      if (a.shrK) a.shrK.push(Object.assign({ t: l }, SHR_LGK[j])); shake(l, 7 + j, 0.34); play('shrRend', l, { i: 5 + j }); play('shrCut', l, { i: j, big: true }); if (j !== 1) play('shrQuake', l);
      const H = B.filter(b => b.def.grp === j + 1), k = B.indexOf(H[0]); if (k >= 0 && live(k)) H.forEach((b, i) => { const c = hit(b), o = l + i * 0.03; if (!c) return; X.gash(c, o, { an: [Math.PI - 52 * D2R, Math.PI - 6 * D2R, Math.PI + 28 * D2R][j], L: 84, w: 8, n: 30, big: true }); light(c.x, c.y, 150, o, 0.26, 0.6); });
      if (j !== 1) Fx.kind('shrRift', { x: 214, y: j ? 270 : 262, L: j ? 250 : 210, sl: j ? 0.12 : -0.04, t0: l, life: 0.8 }); else Fx.kind('shrMotes', { x: 230, y: 250, w: 320, h: 60, n: 60, up: 60, sp: 200, t0: l, life: 0.9, seed: 20 + j });
    }
  });
  // all of it, into the sword
  if (due('gb', ab)) { Fx.kind('shrPour', { a, t0: ab, t1: ab + 0.6, life: 0.9 }); play('shrPourS', ab); } if (due('gl', ab + 0.5)) { Fx.kind('shrLong', { a, t0: ab + 0.5, out: land + 0.06, life: land + 0.5 - ab }); play('shrLongS', ab + 0.5); shake(ab + 0.5, 6, 0.5); light(SHR_STAND.x, SHR_STAND.y - 90, 260, ab + 0.5, 0.9, 0.7); Fx.kind('shrWash', { x: SHR_STAND.x, y: SHR_STAND.y, R: 110, t0: ab + 0.5, life: 0.6 }); }
  if (due('dv', dive)) { play('shrHuge', dive + 0.02); Fx.kind('shrAfter', { a, t0: dive, T1: land + 0.12, life: 0.6 }); Fx.kind('shrSkyCut', { a, t0: dive - 0.01, T1: land + 0.02, tail: 0.34, life: 0.9 }); shake(dive + 0.08, 8, 0.4); }
  X.eye(dive - 0.1, land + 0.1); if (due('ln', land)) { play('shrStep', land); Fx.kind('shrWash', { x: SHR_DOWN.x, y: SHR_DOWN.y, R: 56, t0: land, life: 0.4 }); }
  SHR_CLQ.forEach((d, i) => { if (due('ck' + i, N + d)) { play('shrClack', N + d, { i }); const E = shrLastEdge(a, N + d)[Math.min(5, i + 1)]; Fx.sparks({ x: E.x, y: E.y, dx: 1, dy: -0.6, n: 4, speed: 70, t0: N + d, tones: SHX.slice(0, 4) }); } });
  // and it all comes apart
  if (due('ct', N)) { light(320, 180, 420, N, 0.2, 0.5); play('shrSky', N, { gap: SHR_GAPT }); shake(N + SHR_GAPT, 14, 0.8); { const K = a.shrK && a.shrK.length ? a.shrK : [SHR_CUT], z = K.length, x = K.reduce((p, k) => p + k.x / z, 0), y = K.reduce((p, k) => p + k.y / z, 0), t1 = N + SHR_GAPT; Fx.kind('shrPast', { sk: a.shrSk, x, y, t0: t1 + 0.01, life: 0.8 }); Fx.kind('shrGlitter', { x, y, n: 460, t0: t1, life: 2.4 }); play('shrGlass', t1); } Fx.kind('shrBreakRing', { x: 270, y: 214, t0: N + SHR_GAPT, life: 0.7 }); light(270, 187, 480, N + SHR_GAPT, 0.4, 0.2); Fx.kind('shrMotes', { x: 320, y: 190, w: 640, h: 260, n: 140, up: 60, sp: 160, t0: N + SHR_GAPT, life: 2.2, seed: 9 }); } if (due('dw', N + 0.2)) play('shrDawn', N + 0.2);
  const i0 = B.findIndex(b => b.def.grp === 4); if (i0 >= 0 && live(i0) && due('hh', N)) for (let i = i0; i < B.length; i++) { const c = hit(B[i]); if (!c) continue; const o = N + (i - i0) * 0.03; X.gash(c, o, { an: SHR_CUT.an, L: 104, w: 11, n: 46, big: true, life: 0.8 }); Fx.kind('shrGlint', { x: c.x, y: c.y, r: 30, t0: o, life: 0.26 }); }
  if (due('wo', N + 1.44)) { play('shrBeat', N + 1.44, { big: true }); play('shrOpenW', N + 1.44); const R = shrRootOf(av); light(R.x, R.y, 200, N + 1.44, 0.5, 0.6); Fx.kind('shrShed', { x: 240, y: 150, w: 360, h: 120, n: 26, spr: 1.2, up: 30, t0: N + 1.5, life: 2.6, seed: 8 }); } if (due('hm', N + 2.5)) play('shrBeat', N + 2.5, { soft: true });
}
function shrLastCam(V, a, s, c, f, win) {
  const S = a.shrS; if (!S) return null; const r = k => S[k] - a.t0, L = S.L.map(l => l - a.t0), g = S.B.map(b => b.tgt), mx = g.reduce((p, u) => p + u.x, 0) / 5, my = g.reduce((p, u) => p + u.y, 0) / 5, E = (b, k, x, y, z) => ({ x: lerp(b.x, x, k), y: lerp(b.y, y, k), z: lerp(b.z, z, k) }), q = (p, d) => smooth(clamp((s - p) / d, 0, 1)); let b = f(win(s, 0.2, r('N') + 2.2, 0.6, 0.6), 320, 180, 1);
  b = E(b, q(L[0] - 0.7, 0.5), mx + 40, my - 46, 1.28); for (let j = 0; j < 4; j++) { const p = win(s, L[j] - 0.04, L[j] + 0.12, 0.04, 0.24); b = E(b, p * 0.5, g[j].x + 10, g[j].y - 38, 1.5); }
  b = E(b, q(L[4] + 0.06, 0.42), 388, 118, 1.4); b = E(b, q(r('rise'), 0.8), 330, 178, 1.02); S.G.forEach((g, j) => { const p = win(s, g - a.t0, g - a.t0 + 0.06, 0.04, 0.3); b = E(b, p, 300, 190, 1.09 + 0.02 * j); }); b = E(b, q(r('ab') - 0.5, 0.7), 492, 214, 1.42); b = E(b, q(r('ab') + 0.48, 0.2), 320, 180, 1); b = E(b, q(r('land') + 0.02, 0.5), SHR_DOWN.x + 56, SHR_DOWN.y - 56, 1.62); return E(b, q(r('N') - 0.01, 0.09), 320, 180, 1);
}
const shrLastRate = (a, s, win) => { const S = a.shrS; if (!S) return 1; const N = S.N - a.t0; let k = lerp(1, 0.3, win(s, N, N + 0.05, 0.02, 0.04)); S.G.forEach(l => { l -= a.t0; k = Math.min(k, lerp(1, 0.42, win(s, l - 0.01, l + 0.05, 0.02, 0.06))); }); k = Math.min(k, lerp(1, 0.28, win(s, S.dive - a.t0 + 0.03, S.land - a.t0 - 0.01, 0.03, 0.06))); S.L.forEach((l, j) => { l -= a.t0; k = Math.min(k, lerp(1, j === 4 ? 0.45 : 0.6, win(s, l + 0.02, l + (j === 4 ? 0.12 : 0.05), 0.02, 0.06))); }); return k; };
// the night giving way: a tear that rings, a note higher every time
Object.assign(SOUNDS, { shrRend(S, t, o = {}) { const f = [587.3, 698.5, 880, 1046.5, 1174.7, 1318.5, 1396.9, 1568][o.i || 0]; S.noise(t + 0.02, 0.42, { filter: 'bandpass', f0: 5200, f1: 1500, q: 1.4, gain: 0.13, attack: 0.004 }); for (const [k, g] of [[1, 0.05], [2, 0.028], [3.01, 0.012]]) S.tone(t + 0.02, 1.7, { type: 'triangle', f0: f * k, f1: f * k, gain: g, attack: 0.003 }); S.thump(t, { f0: 150, f1: 36, dur: 0.3, gain: 0.26 }); },
  shrGlass(S, t) { S.burst(t, { dur: 0.05, f: 5200, q: 0.5, gain: 0.42 }); S.noise(t, 0.5, { filter: 'highpass', f0: 3800, f1: 6800, gain: 0.2, attack: 0.002 }); for (let i = 0; i < 26; i++) { const z = t + 0.02 + 1.5 * Math.pow(i / 26, 1.7) + 0.02 * (i * 7 % 5), f = 2100 + (i * 1373) % 5200; S.tone(z, 0.22, { type: 'sine', f0: f, f1: f * 0.985, gain: 0.034 * (1 - i / 34), attack: 0.001 }); if (i % 3 === 0) S.burst(z, { dur: 0.012, f: f * 1.3, q: 1.2, gain: 0.1 * (1 - i / 30) }); } },
  shrPourS(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 300, f1: 4200, q: 1.1, gain: 0.2, attack: 0.5 }); for (const [k, g] of [[1, 0.07], [1.5, 0.05], [2, 0.04]]) S.tone(t, 0.6, { type: 'triangle', f0: 110 * k, f1: 440 * k, gain: g, attack: 0.45 }); },
  shrLongS(S, t) { S.burst(t, { dur: 0.05, f: 3600, q: 0.8, gain: 0.3 }); S.thump(t, { f0: 120, f1: 24, dur: 0.8, gain: 0.5 }); for (const f of [146.8, 220, 293.7, 440, 587.3]) S.tone(t, 1.1, { type: 'sawtooth', f0: f, f1: f, gain: 0.022, attack: 0.02 }); S.noise(t, 1, { filter: 'highpass', f0: 5200, f1: 7200, gain: 0.05, attack: 0.02 }); } });
