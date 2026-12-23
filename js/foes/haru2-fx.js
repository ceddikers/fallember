'use strict';
// LORD HARU's petals (plan 74, step 4): the blade coming away, the river, the cloud, the wave, the spikes and the big sword, whoever he throws
// up in the air, his hat, and the sounds. The timing: haru2-moves.js.
//
// All of it is one brush, hrBand: a body of petals along a line of points { x, y, w }, dark rose inside, streaming along its own length, with
// thin pale broken edges. It is drawn behind the fighters, so nothing covers the one being hit; a few loose petals go by in front.

const HR_K = ['#4a1030', '#6a1840', '#94285a', '#b83c70', '#ec7ca4', '#ffd4e0'];
// (2026-12-23, "make visuals look better for this fight": every petal used to be a pink of its own, so a big shape was confetti.) The body is lit now, from above and
// the right, where the tree is: pale along its top, deep plum along its belly, long strands running down it, loose petals only off its edges. dk: how far back it is.
// Each body is painted into one small picture and laid down in one go (thousands of little squares were too slow for a wave, which is ten of these).
// One picture for each size, so that a small shape never pays for a big one.
const HR_BUF = {};
function hrBuf(W, H) { const up = n => { let p = 64; while (p < n) p *= 2; return p; }, w = up(W), h = up(H), id = w * 4096 + h; if (HR_BUF[id]) return HR_BUF[id]; const c = document.createElement('canvas'); c.width = w; c.height = h; const I = new ImageData(w, h); return HR_BUF[id] = { c, g: c.getContext('2d'), w, I, D: new Uint32Array(I.data.buffer) }; }
let HR_INK = null;
function hrBand(q, P, flow, al = 1, seed = 1, dk = 0) {
  if (P.length < 2 || al <= 0.02) return; const N = P.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p.w < 1.3) continue; const m = p.w + 9; if (p.x - m < x0) x0 = p.x - m; if (p.x + m > x1) x1 = p.x + m; if (p.y - m < y0) y0 = p.y - m; if (p.y + m > y1) y1 = p.y + m; }
  x0 = Math.floor(Math.max(x0, -80)); y0 = Math.floor(Math.max(y0, -80)); const W = Math.ceil(Math.min(x1, 720)) - x0, H = Math.ceil(Math.min(y1, 440)) - y0; if (!(W > 0 && H > 0)) return;
  const U = hrBuf(W, H), { D, w: SW } = U, K = HR_INK || (HR_INK = HR_K.map(PK)); for (let y = 0; y < H; y++) D.fill(0, y * SW, y * SW + W); const box = (x, y, w, h, c) => { x -= x0; y -= y0; if (x < 0 || y < 0 || x + w > W || y + h > H) return; for (let b = 0; b < h; b++) for (let a = 0, k = (y + b) * SW + x; a < w; a++) D[k + a] = c; };
  const G = []; let d = 0; for (let i = 0; i < N; i++) { const p = P[i], A = P[Math.max(0, i - 1)], B = P[Math.min(N - 1, i + 1)], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1; if (i) d += Math.hypot(p.x - A.x, p.y - A.y); G.push([p, -dy / L, dx / L, dx / L, dy / L, d]); }
  for (const [p, nx, ny] of G) { if (p.w < 4) continue; const m = p.w * 0.72; for (let k = -m; k <= m; k += 3) box(Math.round(p.x + nx * k) - 1, Math.round(p.y + ny * k) - 1, 4, 4, K[0]); }          // (its inside, so nothing shows through)
  for (let i = 0; i < N; i++) {
    const [p, nx, ny, tx, ty, d0] = G[i]; if (p.w < 1.3) continue; const n = Math.max(1, Math.round(p.w / 1.6)), side = nx * 0.42 - ny * 0.9;
    for (let j = -n; j <= n; j++) {
      const o = j / n, e = Math.abs(o), run = d0 - flow * (1 + 0.25 * hash2(j >> 1, 3, seed)), h = hash2(j + 40, Math.floor(run / 6), seed); if (e > 0.85 ? h < 0.55 : e > 0.7 && h < 0.2) continue;
      const h2 = hash2(j, i, seed + 3); if (h2 > 0.88 && e > 0.3) continue; const st = hash2((j + 40) >> 1, Math.floor(run / 26), seed + 1), lit = o * side;
      const v = clamp(Math.round(2.15 + 1.9 * lit + (st - 0.5) * 1.9 + (h2 * 5 % 1 - 0.5) + (e > 0.8 && lit > 0.15 ? 1.1 : 0) - dk), 0, 5), k = p.w * o + (h - 0.5) * 2 + (h2 * 7 % 1 - 0.5) * 2.6, z = (h2 * 13 % 1 - 0.5) * 8, x = Math.round(p.x + nx * k + tx * z), y = Math.round(p.y + ny * k + ty * z), big = h2 > 0.42;
      box(x, y, big ? 3 : 2, 2, K[v]); if (big && v > 2 && h > 0.5) box(x, y, 2, 1, K[Math.min(5, v + 1)]); else if (big && v > 0 && e > 0.75 && lit < 0) box(x, y + 1, 3, 1, K[v - 1]);
    }
  }
  U.g.putImageData(U.I, 0, 0, 0, 0, W, H); q.globalAlpha = al; q.imageSmoothingEnabled = false; q.drawImage(U.c, 0, 0, W, H, x0, y0, W, H); q.globalAlpha = 1;
}
// the same points, evenly spaced
const hrEven = (f, n, step = 3) => { const P = []; let was = null; for (let i = 0; i <= n; i++) { const p = f(i / n); if (!was || Math.hypot(p.x - was.x, p.y - was.y) >= step || i === n) { P.push(p); was = p; } } return P; };
const hrSpin = (x, y, rx, ry, w, a0, a1) => hrEven(k => { const a = lerp(a0, a1, k); return { x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry, w: w * Math.pow(Math.sin(Math.PI * clamp(k, 0.03, 0.97)), 0.5) }; }, 90);
const hrK = (s, a, d) => smooth(clamp((s - a) / d, 0, 1));

// the river: where its front has been for the last while is its body
const hrRivAt = (R, s) => jgPts(R.rivK || (R.rivK = R.riv.map(p => ({ t: p[0], x: p[1], y: p[2] }))), s);
function hrRiver(q, R, s, w, long, al, now = s) { const t1 = Math.min(s, R.rivEnd), t0 = Math.max(R.riv[0][0], s - long); if (t1 <= t0) return; const A = View.F.act; hrBand(q, hrEven(k => { const z = lerp(t1, t0, k), p = hrRivAt(R, z), M = A ? hrShift(A, z, b => b.def.hr === 'riv') : { x: 0, y: 0 }; return { x: p.x + M.x, y: p.y + M.y, w: w * Math.min(1, Math.pow(k * 7, 0.7) + 0.12) * Math.pow(1 - k, 0.45) }; }, 170), now * 60, al, 2); }

// the wave: a curl as high as the stage, folded inside itself. f is where its front is
function hrWaveAt(q, f, y, H, s, al, dn = 0, dp = 0, by = 1) {          // (dn: how far the curl has come down on them, dp: how deep it is, from the back row to the front)
  for (let r = 4; r >= 0; r -= by) { const z = 1 - r * 0.13, X = f + 60 + r * 13, C = [[128, 0], [92, -0.4], [46, -0.8], [-14, -1], [-66, -0.84], [-80 - 14 * dn, lerp(-0.55, -0.42, dn)], [-56 - 40 * dn, lerp(-0.42, -0.14, dn)], [-42 - 40 * dn, lerp(-0.56, 0, dn)]], n = C.length - 1; hrBand(q, hrEven(k => { const u = k * n, i = Math.min(n - 1, Math.floor(u)), m = u - i, g = c => { const p0 = C[Math.max(0, i - 1)][c], p1 = C[i][c], p2 = C[i + 1][c], p3 = C[Math.min(n, i + 2)][c]; return 0.5 * (2 * p1 + (p2 - p0) * m + (2 * p0 - 5 * p1 + 4 * p2 - p3) * m * m + (3 * p1 - p0 - 3 * p2 + p3) * m * m * m); }; return { x: X + g(0) * z, y: y + dp * (0.5 - r / 4) + g(1) * H * z, w: (r ? 19 : 15) * (1 - 0.72 * k * k) * (r ? 1 - 0.75 * (1 - dn) * hrK(k, 0.62, 0.3) : 1) }; }, 130), -s * 150 - r * 20, al, r + 5, r * 0.32); }
}
// the big sword, point down and leaning. len and w grow as the petals come in
function hrBig(q, x, y, a, len, w, s, al) { const c = Math.cos(a), n = Math.sin(a), at = (k, o) => ({ x: x - c * k - n * o, y: y - n * k + c * o }); hrBand(q, hrEven(k => Object.assign(at(len * k, 0), { w: w * Math.min(1, k * 3.2) }), 110), s * 120, al, 9); if (len > 60) { hrBand(q, hrEven(k => Object.assign(at(len + 2, lerp(-w * 2.6, w * 2.6, k)), { w: 4 }), 40), s * 40, al, 11); hrBand(q, hrEven(k => Object.assign(at(len + 6 + 30 * k, 0), { w: 4 }), 20), s * 40, al, 12); } for (let k = 3; k < len; k += 1) { const e = at(k, -w * Math.min(1, k / len * 3.2) * 0.92); if (hash2(k, 4, Math.floor(s * 12)) > 0.25) jgPx(q, e.x, e.y, HR_C[k % 5 ? 1 : 0], al); } q.globalAlpha = 1; }

// how high the one he threw up is being held
const hrAirAt = (a, s) => { const A = a.hr.air; if (!A || s < A.t0) return 0; const down = A.t1 - HR_GO, up = HR_AIR * (1 - Math.pow(1 - clamp((s - A.t0) / 0.36, 0, 1), 3)) + 2.5 * Math.sin((s - A.t0) * 3.4) * hrK(s, A.t0 + 0.4, 0.3), k = clamp((s - down) / HR_GO, 0, 1); return Math.max(0, up * (1 - k * k)); };
hrUpOf = (g, t) => { const F = View.F, a = F && F.act; if (!a || !a.hr || !a.hr.air || a.hr.g !== g) return 0; const s = t - a.t0, end = a.done ? a.lastL - a.t0 : 1e9; if (s <= end) return hrAirAt(a, s); const k = clamp((s - end) / 0.4, 0, 1); return hrAirAt(a, end) * (1 - k * k); };

// ---------------------------------------------------------------- drawn every frame, behind everybody
function hrPetals(q, v, t) {
  const a = View.F.act; if (!a || !a.hr || a.actor !== v.u || a.id === 'hrUp' && !a.hr.air) return; const R = a.hr, s = jgClock(v, a, t).s, u = v.u, cut = v.hrSl && v.hrSl.a === a ? 1 - clamp((t - v.hrSl.t1) / 0.25, 0, 1) : 1, H = v.hrHand || { x: u.x - 14, y: u.y - 32 };
  const pour = (from, t0, d) => { const k = clamp((s - t0) / d, 0, 1); if (k <= 0 || k >= 1) return; const e = { x: v.x + 8, y: v.y - 22 }; hrBand(q, hrEven(z => { const m = clamp(k * 1.7 - z * 0.7, 0, 1), i = 1 - m; return { x: i * i * from.x + 2 * i * m * (e.x - 40) + m * m * e.x, y: i * i * from.y + 2 * i * m * (e.y - 90) + m * m * e.y, w: 9 * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) * (1 - 0.6 * k) }; }, 90), s * 90, cut, 4); };
  if (a.id === 'hrFall') {
    // the column behind him, winding up out of the handle
    const g = hrK(s, 1.15, 1.5), go = hrK(s, R.wave - 0.62, 0.4), al = (1 - go) * cut; if (g > 0 && al > 0) for (let i = 0; i < 3; i++) hrBand(q, hrEven(k => { const an = k * 7.5 - s * 5 + i * TAU / 3; return { x: u.x + 6 + Math.cos(an) * (16 + 40 * k * g), y: u.y - 8 - 168 * k * g + Math.sin(an) * 9, w: 10 * g * Math.sin(Math.PI * clamp(k, 0.06, 0.94)) }; }, 130), s * 80, al, i + 3);
  }
  if (R.riv) { const out = a.id === 'hrRain' ? 1 - hrK(s, 1.0, 0.25) : 1 - hrK(s, R.rivEnd + 0.05, 0.3); const h = R.hold, rs = !h || s < h[0] ? s : s < h[0] + h[1] ? h[0] : s - h[1]; if (out > 0) hrRiver(q, R, rs, a.id === 'hrRain' ? 11 : 15, a.id === 'hrRain' ? 0.45 : 0.62, out * cut, s); }
  if (R.wave != null) { const T = R.wave, C = R.C, k = clamp((s - T + 0.62) / 0.62, 0, 1); if (k > 0 && s < T + 0.5) { const thru = clamp(Math.max(s - T, a.done ? t - a.lastL : 0) / 0.34, 0, 1), up = hrK(s, T - 0.62, 0.32), m = Math.pow(k, 2.5), f = lerp(u.x + 18, C.x - 4, m) - 190 * thru; hrWaveAt(q, f, C.y + 14, lerp(20, 176, up) * (1 - 0.55 * thru), s, (1 - thru) * cut, Math.pow(clamp((s - T + 0.13) / 0.13, 0, 1), 2), 84); } if (a.done) pour({ x: C.x - 30, y: C.y - 120 }, T + 0.42, 0.44); }
  if (R.rain) {
    const { x, y, up } = R.rain, g = hrK(s, 0.85, 0.4), D = s - R.cut, sp = D > 0 ? 1 - Math.pow(1 - clamp(D / 0.5, 0, 1), 3) : 0, al = cut * (1 - hrK(s, R.cut + 0.25, 0.5)), thin = 1 - 0.45 * hrK(s, R.tick - 0.1, 0.5);
    if (g > 0 && al > 0) for (const [rx, ry, w, sd] of [[60, 11, 12, 1], [40, 15, 10, 2], [22, 7, 8, 3]]) for (const h of [0, 1]) { const a0 = s * (2.6 + sd * 0.5) + h * Math.PI; hrBand(q, hrSpin(x + (h ? 1 : -1) * sp * 74, y - up - sp * 12, rx * g, ry * g, w * g * thin, D > 0 ? h * Math.PI + 1.57 : a0, (D > 0 ? h * Math.PI + 1.57 : a0) + Math.PI * 1.04), s * 70, al, sd + h * 7); }
    for (let i = 0; i < 4; i++) { const T = R.B[i], k = clamp((s - T + 0.15) / 0.15, 0, 1), o = clamp((s - T) / 0.24, 0, 1); if (k <= 0 || o >= 1) continue; const X = x + [-9, 8, -4, 5][i], top = y - up + 8, y0 = lerp(top, y - 6, Math.pow(o, 1.4)), y1 = lerp(top, y + 2, Math.pow(k, 1.6)); hrBand(q, hrEven(z => ({ x: X + (1 - z) * 10, y: lerp(y0, y1, z), w: 21 * (0.55 + 0.45 * z) * (1 - 0.6 * o) }), 60), -s * 260, cut, i + 20); }
    if (s > R.tick - 0.3 && s < R.tick + 0.7) pour({ x: x + 40, y: y - up }, R.tick - 0.26, 0.6);
  }
  if (R.air) {
    const g = R.g, L = hrUpOf(g, t), T = R.air.t0, k = hrK(s, T - 0.05, 0.16), o = hrK(s, T + 0.3, 0.35), low = hrK(s, 0.5, 0.35) * (1 - hrK(s, T, 0.1)); if (low > 0) for (const h of [0, 1]) hrBand(q, hrSpin(g.x, g.y + 1, 34, 9, 6 * low, s * 7 + h * Math.PI, s * 7 + h * Math.PI + 2.7), s * 90, cut, h + 2);
    if (k > 0 && o < 1) hrBand(q, hrEven(z => ({ x: g.x + 7 * Math.sin(z * 9 - s * 16), y: g.y + 4 - (HR_AIR + 24) * z * k, w: 17 * (1 - 0.55 * z) * (1 - o) }), 90), s * 300, cut, 6);
    const hold = hrK(s, T + 0.3, 0.3) * (1 - hrK(s, R.cut - HR_GO, 0.16)) * (a.done ? 1 - hrK(s, a.lastL - a.t0, 0.2) : 1); if (hold > 0) for (const h of [0, 1]) hrBand(q, hrSpin(g.x, g.y - L + 3, 30, 8, 6.5 * hold, s * 5 + h * Math.PI, s * 5 + h * Math.PI + 2.8), s * 80, cut, h + 14);
  }
  if (R.D) {
    // hanging round them until they're called for; then in, thin and straight
    const g = R.g, c = { x: g.x, y: g.y - 25 }; R.D.forEach((an, i) => { const T = R.B[i], k = clamp((s - T + 0.16) / 0.16, 0, 1), o = clamp((s - T) / 0.2, 0, 1), born = hrK(s, 0.25 + i * 0.05, 0.4); if (born <= 0 || o >= 1) return; const rd = lerp(92 + 4 * Math.sin(s * 3 + i) + 12 * hrK(s, T - HR_FLICK, 0.18), 5, Math.pow(k, 2.2)), C = Math.cos(an), S = Math.sin(an) * 0.86, L = (62 + 26 * k) * born * (1 - o); hrBand(q, hrEven(z => ({ x: c.x + C * (rd + L * z), y: Math.min(g.y + 3, c.y + S * (rd + L * z)), w: (k > 0 ? 8 : 9.5) * Math.sin(Math.PI * Math.pow(clamp(z, 0.02, 0.98), 0.75)) }), 50), -s * (60 + 200 * k), cut, i + 30); });
    const T = R.giant, b = hrK(s, T - 1.05, 0.5), k = clamp((s - T + 0.13) / 0.13, 0, 1), o = clamp((s - T - 0.12) / 0.3, 0, 1); if (b > 0 && o < 1) { const lift = lerp(40 + 14 * hrK(s, T - 0.36, 0.2), -6, k * k); hrBig(q, c.x + 0.42 * lift, c.y + 4 - lift, 1.98, lerp(30, 98, b) * (1 - 0.5 * o), lerp(2, 12, b), s, (1 - o) * cut); }
  }
}
// thrown together: a thin dark over the stage while the petals are out, so they're what you see
function hrDusk(q, v, t) { const a = View.F.act, on = a && a.hr && a.actor === v.u && (a.hr.riv || a.hr.D || a.hr.air || a.hr.wave != null || a.hr.waves || a.hr.fly || a.hr.two || a.hr.wood || a.hr.dusk) && !a.done ? 1 : 0, d = clamp(t - (v.hrDkT == null ? t : v.hrDkT), 0, 0.1); v.hrDkT = t; v.hrDk = clamp((v.hrDk || 0) + (on ? d / 0.5 : -d / 0.7), 0, 1); if (v.hrDk <= 0) return; q.globalAlpha = (v.u.hrBloom || a && a.hr && a.hr.waves ? 0.12 : 0.42) * smooth(v.hrDk); q.fillStyle = Stage.field === 'uppergate' ? '#050a20' : '#12061c'; q.fillRect(-500, -500, 2000, 1500); q.globalAlpha = 1; }
{
  const s0 = ART.haru.state; ART.haru.state = function (v, p, t, a) {
    const F = View.F; if (!F.hrPropped2) { F.hrPropped2 = true; const P = View.props = View.props || []; P.push({ F, t0: -1, t1: 1e7, y: () => -1e7, draw: (q, t) => hrDusk(q, v, t) }, { F, t0: -1, t1: 1e7, y: () => -1e5, draw: (q, t) => hrPetals(q, v, t) }); }
    const C = a && a.hr ? jgClock(v, a, t) : null, R = a && a.hr; if (C && R.off) { const k = clamp((C.s - R.off[0]) / (R.off[1] - R.off[0]), 0, 1), b = R.on ? clamp((C.s - R.on[0]) / (R.on[1] - R.on[0]), 0, 1) : R.tick != null ? clamp((C.s - R.tick + 0.2) / 0.1, 0, 1) : 0; p.bl = 38 * Math.max(1 - k, b); }
    if (C && R.roll && !a.done) for (const [x, y] of R.roll) if (C.s > x && C.s < y) p.roll = Math.round(360 * smooth((C.s - x) / (y - x)) / 15) * 15;
    p.nh = v.u.hrFell || v.u.hrBare || (C && a.id === 'hrFall' && C.s >= R.hat) ? 1 : 0; return s0.call(this, v, p, t, a);
  };
}
{
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), F = this.F, a = F && F.act; if (!F || !F.hrOn || !R || !R.p || !a || !a.hr || !a.hr.air || v.u !== a.hr.g) return R; const L = hrUpOf(v.u, t); if (L <= 0) return R;
    R.dy = (R.dy || 0) - Math.round(L); const s = t - a.t0 - a.hr.air.t0; if (s < 0.5 && !v.u.down) { R.p.roll = Math.round(-360 * smooth(clamp(s / 0.46, 0, 1)) / 15) * 15; R.p.piv = 24; } return R;
  };
  const ca0 = View.contactAt; View.contactAt = function (a) { const c = ca0.call(this, a); if (a && a.hr && a.hr.air && hrIs(a.actor)) c.y -= hrUpOf(a.target, this.F.t); return c; };
  // what a block does to the petals: clean, they go round you like water round a rock
  const el0 = View.enemyLands; View.enemyLands = function (e) {
    const r = el0.call(this, e), a = e.act, b = e.blow, k = b && b.def.hr; if (!a || !a.hr || !hrIs(a.actor) || !HR_MARK[k]) return r; const g = a.target, t = e.t, c = { x: g.x, y: g.y - 25 - hrUpOf(g, t) }, ok = e.grade === 'clean', d = -(b.def.hrS || 1), big = b.def.big, n = (big ? 26 : 12) * (ok ? 1 : 0.6);
    for (const w of [-1, 1]) Fx.kind('hrFly', { x: c.x, y: c.y + w * 6, ang: k === 'rain' || k === 'giant' ? (w > 0 ? 0.25 : Math.PI - 0.25) : k === 'gey' ? -Math.PI / 2 + w * 0.5 : (d > 0 ? 0 : Math.PI) + w * d * (ok ? 0.75 : 0.3), wide: ok ? 0.7 : 0.5, sp: (big ? 420 : 260) * (ok ? 1 : 0.8), n: Math.round(n), seed: b.i * 2 + w + 9, fy: g.y + 6, t0: t, life: big ? 1.1 : 0.7 });
    if (big) { this.shake = { t0: t, amp: k === 'wave' ? 7 : 6, len: 0.35 }; Fx.dust({ x: g.x, y: g.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: g.x, y: g.y, dir: -1, n: 5, t0: t }); } return r;
  };
}
const HR_MARK = { wave: 1, riv: 1, rain: 1, gey: 1, spk: 1, giant: 1 };
// his hat, cut in two: each half turns over and comes down
FX_KINDS.hrHatHalf = function (q, e, u, dt) {
  const f = Math.min(dt, e.land), x = e.x + e.s * (10 + 34 * f), y = Math.min(e.fy - 3, e.y - 58 * f + 105 * f * f), an = e.s * (0.3 + 2.4 * Math.min(1, f / e.land)), c = Math.cos(an), n = Math.sin(an), al = clamp((1 - u) * 4, 0, 1), P = ['#4a3018', '#8c6430', '#c89c54', '#f0d490'];
  for (let i = 0; i < 18; i++) { const h = i < 2 ? 12 : Math.round(12 - (i - 1) * 0.68); for (let j = 0; j < h; j++) { const X = e.s * i, Y = -j; jgPx(q, x + X * c - Y * n, y + X * n + Y * c, i === 0 ? P[3] : j === 0 || j === h - 1 ? P[0] : (i + j) % 4 ? P[2] : P[1], al, 2); } } q.globalAlpha = 1;
};

// ---------------------------------------------------------------- as each thing happens
{
  const f0 = ART.haru.actFx; ART.haru.actFx = function (V, a, t, due) {
    f0.call(this, V, a, t, due); const v = V.of(a.actor), R = a.hr; if (!v || !R || !R.off && !R.D && !R.riv) return; const T0 = a.t0, u = a.actor, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi);
    if (R.off) { const long = a.id === 'hrFall'; if (due('of', T0 + R.off[0])) play('hrShed', T0 + R.off[0], { d: R.off[1] - R.off[0] + 0.2 }); const n = long ? 9 : 3; for (let i = 0; i < n; i++) { const z = (i + 0.5) / n, T = T0 + lerp(R.off[0], R.off[1], z); if (due('sd' + i, T)) { const h = v.hrHand || { x: u.x - 14, y: u.y - 32 }; Fx.kind('hrFly', { x: h.x - (4 + 34 * (long ? z : 0.6)), y: h.y - 2, ang: -1.9, wide: 1.6, sp: 90, n: long ? 6 : 8, seed: i + 3, t0: T, life: 1.1 }); } } }
    if (a.id === 'hrFall') {
      if (due('fh', T0 + 2.08)) Object.assign(HR_HUSH, { F: V.F, t0: T0 + 2.08, t1: T0 + R.wave - 0.5 }); if (due('fu', T0 + 2.36)) play('hrRise', T0 + 2.36, { d: R.wave - 2.9 });
      if (due('ht', T0 + R.hat)) { play('hrThru', T0 + R.hat); for (const s of [-1, 1]) Fx.kind('hrHatHalf', { x: u.x, y: u.y - 62, s, fy: u.y + 4, land: 1.15, t0: T0 + R.hat, life: 2.6 }); Fx.kind('hrLine', { x0: u.x + 34, x1: u.x - 34, y: u.y - 58, sl: 0.1, w: 2, t0: T0 + R.hat, life: 0.25 }); }
    }
    if (R.wave != null && live(a.blows.findIndex(b => b.def.crash))) { if (due('wv', T0 + R.wave - 0.62)) play('hrWaveS', T0 + R.wave - 0.62); if (due('wh', T0 + R.wave)) play('hrCrash', T0 + R.wave); }
    a.blows.forEach((b, i) => { if (!live(i)) return; const k = b.def.hr, T = b.L; if (k === 'riv' && due('rv' + i, T - 0.24)) play('hrRush', T - 0.24, { i }); if (k === 'rain' && due('ra' + i, T - 0.13)) play('hrPour', T - 0.13, { i }); if (k === 'gey' && due('gy', T - 0.1)) play('hrRush', T - 0.1, { i: 3 }); if (k === 'spk') { if (due('fk' + i, T - HR_FLICK)) play('hrFlick', T - HR_FLICK, { i }); if (due('sk' + i, T - 0.12)) play('hrDart', T - 0.12, { i }); } if (k === 'giant') { if (due('gb', T - 1)) play('hrRise', T - 1, { d: 0.7 }); if (due('gd', T - 0.13)) play('hrDart', T - 0.13, { i: -3 }); if (due('gh', T)) play('hrCrash', T); } });
    if (R.rain && live(4) && due('cl', T0 + R.cut)) { const { x, y, up } = R.rain; Fx.kind('hrLine', { x0: x + 170, x1: x - 170, y: y - up, sl: 0.05, w: 4, t0: T0 + R.cut, life: 0.45 }); play('hrBurst', T0 + R.cut); for (const s of [0, Math.PI]) Fx.kind('hrFly', { x, y: y - up, ang: s, wide: 1.4, sp: 330, n: 26, seed: 31 + s, t0: T0 + R.cut, life: 1.4 }); }
    if (R.air && live(a.blows.length - 1) && due('ld', T0 + R.air.t1)) { for (const d of [-1, 1]) Fx.dust({ x: R.g.x, y: R.g.y, dir: d, n: 5, t0: T0 + R.air.t1 }); }
  };
  const c0 = ART.haru.cineCam; ART.haru.cineCam = function (V, a, t, c) {
    if (!a.hr || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return null; const s = t - a.t0, R = a.hr, B = (x0, x1, i, o) => hrK(s, x0, i) * (1 - hrK(s, x1, o)); let r = c;
    const mix = (k, x, y, z) => { if (k > 0) r = { x: lerp(r.x, x, k), y: lerp(r.y, y, k), z: lerp(r.z, z, k) }; };
    if (a.id === 'hrFall') { mix(B(0.4, 2.3, 0.5, 0.45), a.actor.x - 20, a.actor.y - 40, 1.65); mix(B(2.3, R.wave + 0.35, 0.5, 0.5), AW / 2, a.actor.y - 72, 1.04); } if (a.id === 'hrClean') mix(B(0.4, R.wave + 0.35, 0.5, 0.5), AW / 2 - 24, a.actor.y - 66, 1.08);
    if (R.rain) mix(B(0.7, R.cut + 0.35, 0.4, 0.4), R.rain.x + 40, R.rain.y - 74, 1.3); if (R.air) mix(B(R.air.t0 - 0.05, R.tick - 0.05, 0.3, 0.5), R.g.x + 16, R.g.y - 82, 1.34); if (R.D) mix(B(0.3, R.giant + 0.3, 0.5, 0.5), R.g.x + 58, R.g.y - 78, 1.14);
    const q = R.rain ? null : c0.call(this, V, a, t, r); return q || (r === c ? null : r);
  };
}
Object.assign(SOUNDS, {
  hrShed(S, t, o = {}) { const d = o.d || 0.3; S.noise(t, d + 0.2, { filter: 'bandpass', f0: 5200, f1: 2600, q: 2.4, gain: 0.09, attack: d * 0.4 }); for (let i = 0; i < 6; i++) S.ring(t + d * i / 6, { f: 3520 * Math.pow(0.89, i), dur: 0.35, gain: 0.012, parts: [1, 2.7] }); },
  hrRise(S, t, o = {}) { const d = o.d || 1; S.noise(t, d + 0.3, { filter: 'bandpass', f0: 260, f1: 1900, q: 0.8, gain: 0.24, attack: d * 0.8 }); S.tone(t, d + 0.2, { type: 'sine', f0: 49, f1: 98, gain: 0.16, attack: d * 0.7 }); },
  hrWaveS(S, t) { S.noise(t, 0.75, { filter: 'bandpass', f0: 380, f1: 2700, q: 0.6, gain: 0.32, attack: 0.5 }); },
  hrCrash(S, t) { S.thump(t, { f0: 110, f1: 30, dur: 0.55, gain: 0.5 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 5200, f1: 500, q: 0.5, gain: 0.3, attack: 0.004 }); [0, 0.06, 0.13].forEach((d, i) => S.ring(t + d, { f: 1760 * [1, 1.335, 1.5][i], dur: 0.8, gain: 0.016, parts: [1, 2.4] })); },
  hrRush(S, t, o = {}) { const k = 1 + 0.12 * ((o.i || 0) % 4); S.swish(t, { dur: 0.42, f0: 420 * k, fp: 2100 * k, f1: 600, q: 0.7, gain: 0.26, peak: 0.58 }); },
  hrPour(S, t, o = {}) { S.noise(t, 0.3, { filter: 'bandpass', f0: 3600 - 300 * (o.i || 0), f1: 900, q: 0.8, gain: 0.26, attack: 0.1 }); S.thump(t + 0.13, { f0: 170 + 14 * (o.i || 0), f1: 60, dur: 0.12, gain: 0.26 }); },
  hrFlick(S, t, o = {}) { S.burst(t, { dur: 0.014, f: 2300 + 190 * (o.i || 0), q: 4, gain: 0.26 }); S.ring(t, { f: 1568 * Math.pow(1.122, o.i || 0), dur: 0.3, gain: 0.016, parts: [1, 2.8] }); },
  hrDart(S, t, o = {}) { const k = 1 + 0.07 * (o.i || 0); S.swish(t, { dur: 0.16, f0: 1500 * k, fp: 5200 * k, f1: 1900 * k, q: 1.8, gain: 0.2, peak: 0.7 }); },
});
