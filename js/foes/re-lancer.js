'use strict';
// AREAS 1 TO 3, AGAIN: the Scaled Lancer (area 2, act 6; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// Two people in one man. On the ground a pikeman: exact, economical, the back foot set. In the air a falcon. He goes up over his own lance like a vaulter
// (planted, bent, feet first) and comes down as one line from heel to point. Everything he does ends with the point IN something, and then he has to pull it out.
// What he leaves is long, thin and straight: a splinter of the field standing on its end, a tear in the air, a tongue of fire, two blades of flame.
for (const k of ['lcJump', 'lcDouble', 'lcWheel', 'lcBreath', 'lcToss', 'lcPin', 'lcBurn', 'lcSky']) FOE_SHAPES[k] = () => {};
const RELC_D = ['#0e0908', '#1c1312', '#33231f', '#4c362e', '#67493c', '#86624e'];

// ---------------------------------------------------------------- the lance bends: p.bn, how far the middle of it stands out from the straight line (pixels)
{
  const rig0 = lcRig; lcRig = function (p) {
    const G = rig0(p), bn = p.bn || 0; if (Math.abs(bn) < 0.4) return G; const len = LC_L - p.sl, k = 1 / (1 + 2.67 * (bn / len) * (bn / len)), nx = -G.u.y, ny = G.u.x, H = G.hand;
    const at = (s, o = 0) => { const f = clamp(s / len, 0, 1), up = bn * 4 * f * (1 - f), sl = Math.atan2(bn * 4 * (1 - 2 * f) * (s < 0 ? 0.6 : 1), len), c = Math.cos(sl), n = Math.sin(sl), tx = G.u.x * c + nx * n, ty = G.u.y * c + ny * n, S = s * k; return { x: H.x + G.u.x * S + nx * up - ty * o, y: H.y + G.u.y * S + ny * up + tx * o }; };
    G.at = at; G.tip = at(len); G.butt = at(-p.sl); if (p.two > 0.5 && !(p.hv > 0.5)) { const q = at(p.gr), d = Math.hypot(q.x - G.sL.x, q.y - G.sL.y), m = 2 * LC_ARM - 0.6; G.handL = d > m ? { x: G.sL.x + (q.x - G.sL.x) * m / d, y: G.sL.y + (q.y - G.sL.y) * m / d } : q; G.elL = bwElbow(G.sL, G.handL, LC_ARM, LC_ARM); } return G;
  };
}

// ---------------------------------------------------------------- how he moves
{
  const P = LC_POSES, set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^(F|Sag|In)?(6[23]|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); }, S = LC_BASE;
  rePoses(['lancer', 'lancerGC'], S, {
    // over the lance: a run-up of two steps, the point planted, bent under his weight, then carried up feet first
    reLcRun: { adv: 0.1, drop: 10, lean: 9, tip: 6, ff: 17, fb: -16, fby: 6, rHx: -1, rHy: -50, sl: 16, gr: 20, pa: 16, cl: 7 },
    reLcPl: { adv: 0.17, drop: 15, lean: 14, tip: 8, ff: 20, fb: -13, rHx: 6, rHy: -54, sl: 14, gr: 20, pa: 44, bn: -5, cl: 9 },
    reLcBd: { adv: 0.22, jy: 9, drop: 10, lean: 4, tip: -8, ff: 25, fb: 9, ffy: 12, fby: 7, rHx: 9, rHy: -62, sl: 14, gr: 20, pa: 66, bn: -21, cl: -6, lf: 0.2 },
    reLcVa: { adv: 0.3, jy: 62, drop: 3, lean: -17, tip: -24, ff: 22, fb: 13, ffy: 42, fby: 34, rHx: 5, rHy: -56, sl: 16, gr: 18, pa: 86, bn: -9, cl: -13, lf: 0.7 },
    // round the shaft he's just come down on, and off it again
    reLcSw: { adv: 1, jy: 30, drop: 5, lean: -19, tip: -20, ff: 27, fb: 18, ffy: 20, fby: 12, rHx: 7, rHy: -57, sl: 40, gr: -16, pa: 84, bn: 10, cl: -14, lf: 0.6 }, reLcVb: { adv: 0.9, jy: 96, drop: 0, lean: 7, tip: -16, ff: 3, fb: -9, ffy: 3, fby: 8, rHx: 5, rHy: -66, sl: 40, gr: -16, pa: 82, bn: -4, cl: 12, lf: -0.4 },
    // Pin: a skip, and thrown from the hip
    reLcPnS: { adv: 0.05, jy: 11, two: 0, rHx: -8, rHy: -38, pa: 28, lean: -4, tip: 0, drop: 3, ff: 13, fb: -15, ffy: 8, fby: 3, lHx: -14, lHy: -60, sp: 1, cl: -7 },
    // struck: the butt of the lance catches him
    reLcHt: { drop: 13, lean: -14, tip: -20, ff: 17, fb: -19, rHx: -6, rHy: -40, sl: 24, pa: 22, cl: -12 },
  });
  // Jump
  const UP = [[0.24, 'lcJpW', 0.22], [0.44, 'reLcRun', 0.18], [0.58, 'reLcPl', 0.14, 'in'], [0.72, 'reLcBd', 0.14, 'out'], [0.86, 'reLcVa', 0.14, 'in'], [1.12, 'lcUp', 0.26, 'in'], [1.5, 'lcDv', 0.34, 'lin']], sh = (K, d, a) => K.map(k => [k[0] + d, ...k.slice(1)]).slice(a || 0);
  MOVES.lcJump.lead = UP; MOVES.lcDouble.lead = [...sh(UP, -0.08).slice(0, 6), [1.35, 'lcDv', 0.3, 'lin']]; MOVES.lcBurn.lead = [[0.32, 'lcVi', 0.28], [0.5, 'lcDk', 0.16], [0.6, 'lcDk', 0], [0.76, 'reLcRun', 0.16], [0.88, 'reLcPl', 0.12, 'in'], [1.01, 'reLcBd', 0.13, 'out'], [1.14, 'reLcVa', 0.13, 'in'], [1.38, 'lcUp', 0.24, 'in'], [1.7, 'lcDv', 0.3, 'lin']];
  const D1 = MOVES.lcDouble.blows[1]; D1.keys = [[-1.02, 'reLcSw', 0.18, 'out'], [-0.9, 'reLcVb', 0.12, 'in'], [-0.68, 'lcUp', 0.22, 'out'], ...D1.keys.filter(k => k[0] >= -0.5)];
  // Lance Wheel: turned right away from them, the lance out behind his back; then the hips go first
  set('lcWhW', { lean: -11, tip: -8, drop: 9, ff: 17, fb: -10, rHx: -9, rHy: -52, sl: 46, pa: 232, lHx: 13, lHy: -48, cl: -7 }); set('lcWh', { lean: 7, drop: 9, ff: 19, fb: -14, rHx: 15, lHx: -17, lHy: -44 }); set('lcWhB', { lean: 11, drop: 12, ff: 12, fb: -20, rHx: 17, lHx: -14, lHy: -40 });
  // Skewer Toss: right down in his knees with the lance flat on the ground, then it's all legs and back
  set('lcTsW', { drop: 21, lean: 4, tip: 14, ff: 17, fb: -16, rHx: -8, rHy: -30, sl: 30, gr: 20, pa: 8, cl: -5 }); set('lcTs', { drop: 19, lean: 13, tip: 8, ff: 23, fb: -16, rHx: 8, rHy: -34, pa: 2 }); set('lcTsL', { drop: 11, lean: 2, tip: -8, ff: 20, fb: -14, bn: 13 }); set('lcTsU', { drop: 0, lean: -5, tip: -22, bn: 8 }); set('lcTsD', { drop: 8, lean: -15, tip: -14, bn: -7 });
  // Pin
  const pn = { adv: 0.07 }; set('lcPnW', Object.assign({ lean: -12, drop: 9, lHx: -17, lHy: -50 }, pn)); set('lcPn', Object.assign({ lean: 15, drop: 12, lHx: 29, lHy: -48 }, pn)); set('lcPnF', Object.assign({ lean: 13, drop: 12 }, pn));
  const PL = MOVES.lcPin.lead; if (PL.length > 1) MOVES.lcPin.lead = [[0.34, 'lcPnR', 0.3], [0.54, 'reLcPnS', 0.18, 'out'], [0.72, PL[PL.length - 1][1], 0.18, 'in'], [0.88, PL[PL.length - 1][1], 0]];
  // Breath Lance: he leans into it a little more with each
  set('lcBlW', { lean: -10, drop: 7, tip: -8 }); set('lcBl', { lean: 6, drop: 10, ff: 18, fb: -15 }); set('lcBl2', { lean: 10, drop: 13, ff: 19, fb: -16 });
  for (const [k, h] of [['lcWheel', 134], ['lcToss', 160], ['lcPin', 126], ['lcBreath', 126], ['lcFill', 120]]) if (MOVES[k]) MOVES[k].camTall = h;
}

// ---------------------------------------------------------------- the field, split along the line he came down: a tall splinter of it, on its end; or (W wide) the one great slab
// { x, y, dir: away from him, H, W, a: how far it leans (rad), life, keep: how much of its life it stands }
FX_KINDS.reLcSpl = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 231, up = easeOut(clamp((dt + 0.012) / 0.07, 0, 1)), fall = easeIn(clamp((u - (e.keep || 0.6)) / (1 - (e.keep || 0.6)), 0, 1)), th = (e.a || 0.2) + 0.06 * Math.sin(dt * 40) * Math.exp(-dt * 9) + fall * (1.5 - (e.a || 0.2)), H = e.H * (0.3 + 0.7 * up) * (1 - 0.12 * fall), W = e.W, sx = Math.sin(th) * e.dir, cy = Math.cos(th), h = W / 2, R = Math.ceil(H + W); if (fall >= 1) return;
  // (it broke the way dry ground breaks: into three or five upright pieces side by side, each snapped off at its own height, with the layers of the ground across them)
  const N = W > 26 ? 5 : 3, TP = [0.72, 1, 0.84, 0.58, 0.76, 0.66, 0.9], o0 = Math.floor(hash2(3, 1, sd) * 3), F = [T[2], T[1], RELC_D[2], RELC_D[1], RELC_D[1]], U = [T[3], T[2], T[1], RELC_D[3], RELC_D[2]], L = [T[1], RELC_D[2], RELC_D[1], RELC_D[0], RELC_D[0]];
  for (let py = -R; py <= 4; py++) for (let px = -R; px <= R; px++) {
    const s = px * sx - py * cy, g = (px * cy + py * sx) * e.dir; if (s < -2 || s > H || g < -h - 3 || g > h + 3) continue; const f = s / H, wd = h * (1.06 - 0.3 * f), z = (g / wd + 1) / 2 * N, i = Math.floor(z); if (i < 0 || i >= N) continue; const v = z - i, m = (i * 2 + o0) % 7, top = H * TP[m] * (i ? 1 : 0.95) - (m & 1 ? v : 1 - v) * W * 0.42 / N * 1.7 - 2 * hash2(Math.floor(v * 4), i, sd), un = top - s; if (un < 0) continue;
    const w1 = 2 * wd / N, d = v * w1, lay = (s + 5 * hash2(i, 7, sd) + g * 0.24) % 13, n = A2FX.vn(g * 0.5 + i * 9, s * 0.09, sd + 1); let c = n > 0.62 ? U[i] : n < 0.3 ? L[i] : F[i]; if (lay < 1.1) c = L[i]; else if (lay < 2.1) c = U[i]; if (un < 1.6 || (d < 1.1 && n > 0.34)) c = i < 2 ? (T[4] && !i ? T[4] : T[3]) : U[i]; if (w1 - d < 1.1 && w1 > 3) c = RELC_D[0]; if (s < 2.4) c = RELC_D[0]; fxPx(q, Math.round(e.x + px), Math.round(e.y + py), c);
  }
});
// the air he brings down with him: a slanting curtain of ash behind him, torn, that runs out along the ground when he's in      { P0, P1: from where to where, L: when he lands, s0, dir, life }
FX_KINDS.reLcDraft = EnPaint.wrap((q, e, u, dt) => {
  const T = e.t0 + dt, k = clamp((T - e.s0) / (e.L - e.s0), 0, 1), s = T - e.L, sd = (e.seed || 1) + 241, hx = lerp(e.P0.x, e.P1.x, k), hy = lerp(e.P0.y, e.P1.y, k), dx = e.P0.x - e.P1.x, dy = e.P0.y - e.P1.y, l = Math.hypot(dx, dy) || 1, ax = dx / l, ay = dy / l, gone = s > 0 ? clamp(s / 0.42, 0, 1) : 0, LEN = Math.min(l * k, 150) * (1 - 0.35 * gone); if (LEN < 6) return;
  for (let i = 2; i < LEN; i++) { const f = i / LEN, w = (3 + 17 * Math.pow(f, 0.7)) * (1 + 0.5 * gone), x = hx + ax * i + e.dir * 9 * gone * (1 - f), y = hy + ay * i + 26 * gone * f; if (y < -10) break; for (let c = -w; c <= w * 0.7; c++) { const v = c / w, n = A2FX.vn(c * 0.24, (i + dt * 340) * 0.028, sd), a = n - 0.3 - 0.34 * v * v - 0.42 * Math.max(0, f - 0.45) - 0.85 * gone; if (a < 0) continue; fxPx(q, Math.round(x + c), Math.round(y), RELC_D[clamp(Math.round(1 + a * 6 + (v < -0.3 ? 1 : 0)), 1, 4)]); } }
});
// a tear in the air as long as the blade went: straight, dark inside, one thread of light along the top of it      { x, y, an, L, W, life }
FX_KINDS.reLcTear = EnPaint.wrap((q, e, u, dt) => {
  const g = clamp((dt + 0.012) / 0.05, 0, 1), sh = clamp((u - 0.3) / 0.7, 0, 1), c = Math.cos(e.an), n = Math.sin(e.an), a0 = -e.L / 2 + e.L * sh * sh * 0.8, a1 = -e.L / 2 + e.L * g, sd = (e.seed || 1) + 251;
  for (let i = Math.floor(a0); i < a1; i++) { const f = (i + e.L / 2) / e.L, w = e.W * Math.pow(Math.sin(Math.PI * clamp(f, 0, 1)), 0.6) * (1 - 0.65 * sh) * (0.8 + 0.4 * A2FX.vn(i * 0.12, 1, sd)); for (let j = -Math.ceil(w / 2); j <= w / 2; j++) fxPx(q, Math.round(e.x + c * i - n * j), Math.round(e.y + n * i + c * j), j <= -w / 2 + 1 ? (f > 0.25 && f < 0.9 ? '#e8d6b8' : '#a3886e') : j <= -w / 2 + 2 ? '#6c4a3a' : j > w / 2 - 1 ? '#3a211c' : '#0c0707'); }
});
// scales of his own coat, struck off: they turn over as they fly and lie where they land      { x, y, fy, dir, n, life }
FX_KINDS.reLcSc = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), vx = e.dir * (30 + 90 * z(1)) * (e.wide ? (i % 2 ? 1 : -0.8) : 1), vy = -(50 + 110 * z(2)), t1 = (-vy + Math.sqrt(vy * vy + 2 * 420 * Math.max(4, e.fy - e.y + 6 * z(3)))) / 420, s = Math.min(dt, t1), x = e.x + vx * s, y = e.y + vy * s + 210 * s * s, on = dt >= t1, w = on ? 1 : Math.abs(Math.cos(dt * (9 + 9 * z(4)) + i)); if (u > 0.8 && z(5) < (u - 0.8) * 5) continue; const X = Math.round(x), Y = Math.round(y);
    if (on) { q.fillStyle = '#1a0b0a'; q.fillRect(X - 2, Y, 5, 2); q.fillStyle = '#9c5034'; q.fillRect(X - 2, Y - 1, 4, 1); continue; } const h = Math.max(1, Math.round(5 * w)); q.fillStyle = '#1a0b0a'; q.fillRect(X - 2, Y - (h >> 1) - 1, 5, h + 2); q.fillStyle = w > 0.6 ? '#6c2f22' : '#481d18'; q.fillRect(X - 1, Y - (h >> 1), 3, h); q.fillStyle = '#dc9a66'; q.fillRect(X - 1, Y - (h >> 1), 3, 1); }
};
// his shadow while he's up there: small and sharp, it looks along them all and stops under the one he's chosen      { x0, y0, x, y, W: [[x, y]...] on the way, hot, t0, life }
FX_KINDS.reLcSh = (q, e, u, dt, t) => {
  const go = smooth(clamp(dt / (e.life * 0.5), 0, 1)), C = [[e.x0, e.y0], ...(e.W || []), [e.x, e.y]], j = Math.min(C.length - 2, Math.floor(go * (C.length - 1))), g = go * (C.length - 1) - j, x = lerp(C[j][0], C[j + 1][0], smooth(g)), y = lerp(C[j][1], C[j + 1][1], smooth(g)), r = 14 * clamp(dt / 0.12, 0, 1);
  q.fillStyle = '#0a0606'; q.globalAlpha = 0.72; for (let i = -4; i <= 4; i++) { const h = r * Math.sqrt(Math.max(0, 1 - (i / 4.6) * (i / 4.6))); q.fillRect(Math.round(x - h), Math.round(y + i), Math.round(2 * h), 1); } q.globalAlpha = 1; q.fillStyle = e.hot ? '#c04a14' : '#6a3a28'; for (let i = -r; i < r; i++) if (hash2(Math.round(i), Math.floor(t * 10), 3) > 0.35) q.fillRect(Math.round(x + i), Math.round(y + 4.6 * Math.sqrt(Math.max(0, 1 - (i / r) * (i / r)))), 1, 1);
};
FX_FLOOR.add('reLcSh');
// burning: the fire can't keep up with him. A long thin stream of it up along the way he came, and it runs down into the ground after him      { P0, P1, s0, L, D: how long after him it's in, life }
FX_KINDS.reLcTail = (q, e, u, dt, t) => {
  const T = e.t0 + dt, k = clamp((T - e.s0) / (e.L - e.s0), 0, 1), z = clamp((T - e.L) / e.D, 0, 1), dx = e.P0.x - e.P1.x, dy = e.P0.y - e.P1.y, l = Math.hypot(dx, dy) || 1, LEN = Math.min(l * k + 6, 230) * (1 - easeIn(z)); if (LEN < 8 || z >= 1) return; const ax = dx / l, ay = dy / l, hx = lerp(e.P0.x, e.P1.x, k), hy = lerp(e.P0.y, e.P1.y, k) + 16 * z, D = [];
  for (let i = 0; i <= 40; i++) { const f = i / 40, w = (bzNoise(f * 6 - t * 7, 2, 3) - 0.5) * 15 * f, d = f * LEN; D.push({ x: hx + ax * d - ay * w, y: hy + ay * d + ax * w, r: (f < 0.08 ? 3 + f * 70 : 8.6 * (1 - (f - 0.08) * 0.9)), s: d }); } const X = D.map(p => p.x), Y = D.map(p => p.y); lcPaint(q, Math.min(...X) - 12, Math.max(-52, Math.min(...Y) - 12), Math.max(...X) + 12, Math.max(...Y) + 12, () => lcFlame(D, t, { L: LEN * 1.1, fl: 26, hot: 5.1, cool: 2.2, rag: 1.5 }));
};
// and it stands up again: two long blades of it, one taller than the other, out of the line he cut      { x, y, dir, H, life }
FX_KINDS.reLcBl = (q, e, u, dt, t) => {
  for (const [ox, a, h, d, w] of [[2, 0.1, 1, 0, 6.4], [17, 0.3, 0.58, 0.07, 5]]) { const s = dt - d, g = easeOut(clamp(s / 0.11, 0, 1)), off = clamp((s - 0.26) / 0.34, 0, 1); if (s < 0 || off >= 1) continue; const L = e.H * h * g, an = -Math.PI / 2 + e.dir * (a + 0.03 * Math.sin(t * 13 + ox)), x = e.x + e.dir * ox; lcFireLance(q, x + Math.cos(an) * L, e.y + Math.sin(an) * L, an, L, w * (1 - 0.4 * off), t, { seed: e.seed + ox, off: off * 0.9, fl: -12, hot: 4.9, cool: 0.9, rag: 0.4 }); }
};
// the fire out of the lance: as thin when it gets there as when it left; on them it splits in two      (reLcJet over everything, reLcFork behind whoever it hits)
FX_KINDS.reLcJet = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor); if (!v || !v.p) return; const z = lcLive(v), A = z.w(z.G.at(LC_L - v.p.sl - 3)), dx = e.B.x - A.x, dy = e.B.y - A.y, d = Math.max(20, Math.hypot(dx, dy) - 3), ux = dx / d, uy = dy / d, on = clamp((T - e.t0) / (e.L[0] - e.t0), 0, 1) * 1.05, end = e.L[e.L.length - 1], off = clamp((T - end - 0.1) / 0.26, 0, 1), D = [];
  for (let i = 0; i <= 44; i++) { const k = i / 44; if (k > on || k < off * 1.05) continue; const w = e.L.reduce((m, L) => Math.max(m, 1 - Math.abs((T - L) / 0.15 + (1 - k) * 0.9)), 0), wv = (bzNoise(k * 5 - t * 6, 1, 7) - 0.5) * 7 * k; D.push({ x: A.x + ux * k * d - uy * wv, y: A.y + uy * k * d + ux * wv, r: 2.3 + 2.2 * k + 3.4 * clamp(w, 0, 1) * (0.5 + 0.5 * k), s: k * d }); }
  if (D.length < 2) return; const X = D.map(p => p.x), Y = D.map(p => p.y); lcPaint(q, Math.min(...X) - 12, Math.min(...Y) - 12, Math.max(...X) + 12, Math.max(...Y) + 12, () => lcFlame(D, t, { L: d * 1.6, fl: 24, hot: 5.2, cool: 1, rag: 0.4 }));
};
FX_KINDS.reLcFork = (q, e, u, dt, t) => {
  const T = e.t0 + dt; let w = 0, n = 0; e.L.forEach((L, i) => { const s = T - L; if (s > -0.03 && s < 0.34) { const k = clamp((s + 0.03) / 0.05, 0, 1) * (1 - smooth(clamp((s - 0.12) / 0.22, 0, 1))); if (k > w) { w = k; n = i; } } }); if (w < 0.05) return; const big = 1 + 0.22 * n;
  for (const [len, rise, r, dy, sd] of [[66, 30, 6.4, -4, 3], [40, -13, 4.6, 6, 8]]) { const D = [], G = len * big * (0.45 + 0.55 * w); for (let i = 0; i <= 26; i++) { const k = i / 26, wv = (bzNoise(k * 4 - t * 8, sd, 5) - 0.5) * 9 * k; D.push({ x: e.x + e.dir * (3 + G * k), y: e.y + dy - rise * Math.pow(k, 1.5) + wv, r: r * big * (k < 0.15 ? 0.6 + 2.6 * k : 1 - 0.72 * (k - 0.15) / 0.85) * (0.6 + 0.4 * w), s: k * G }); } const X = D.map(p => p.x), Y = D.map(p => p.y); lcPaint(q, Math.min(...X) - 12, Math.min(...Y) - 12, Math.max(...X) + 12, Math.max(...Y) + 12, () => lcFlame(D, t, { L: G, seed: sd, off: (1 - w) * 0.55, fl: 22, hot: 4.7, cool: 1.7, rag: 1.1 })); }
};
// the fire he's drunk looks out of the skull: two tongues of it out of the eyes, drawn back along the horns
FX_KINDS.reLcEye = (q, e, u, dt, t) => { const v = View.of(e.a.actor); if (!v || !v.p) return; const z = lcLive(v), E = z.w(z.G.eye), k = Math.sin(Math.PI * Math.min(1, u * 1.02)), D = []; if (k < 0.08) return; for (let i = 0; i <= 18; i++) { const f = i / 18; D.push({ x: E.x + z.s * (5 - 34 * f) * k, y: E.y - 1 - 15 * f * f * k + (bzNoise(f * 4 - t * 8, 2, 4) - 0.5) * 5 * f, r: 3 * (1 - f * 0.85) * k + 0.4, s: f * 34 }); } const X = D.map(p => p.x), Y = D.map(p => p.y); lcPaint(q, Math.min(...X) - 8, Math.min(...Y) - 8, Math.max(...X) + 8, Math.max(...Y) + 8, () => lcFlame(D, t, { L: 40, fl: 14, hot: 5.2, cool: 1.8, rag: 1.2 })); };

// ---------------------------------------------------------------- the sky over them: a point of light for every lance that's coming      { P: [[x, y, from, till, size]...] }
FX_KINDS.reLcSky = (q, e, u, dt, t) => { const T = e.t0 + dt; for (const [x, y, a, b, r] of e.P) { if (T < a || T > b) continue; const g = clamp((T - a) / 0.25, 0, 1), n = Math.max(0, 1 - (b - T) / 0.2), fl = 0.75 + 0.25 * Math.sin(t * 17 + x), R = r * g * (1 + 0.7 * n), Y = y + 5 * Math.sin(t * 1.3 + x) * 0.3 + 16 * n * n; q.fillStyle = '#8f2c0a'; q.fillRect(Math.round(x - R - 1), Math.round(Y - R * 2.6 * fl), Math.round(2 * R + 2), Math.round(R * 3.4)); q.fillStyle = '#dc5210'; q.fillRect(Math.round(x - R), Math.round(Y - R * 1.9 * fl), Math.round(2 * R), Math.round(R * 2.9)); q.fillStyle = '#ff9028'; q.fillRect(Math.round(x - R * 0.6), Math.round(Y - R), Math.round(R * 1.2), Math.round(R * 1.9)); q.fillStyle = '#ffd266'; q.fillRect(Math.round(x - R * 0.3), Math.round(Y - R * 0.2), Math.max(1, Math.round(R * 0.6)), Math.max(1, Math.round(R * 0.9))); } };
// one of his lances: down, stands and burns; and when he comes down among them it's thrown over outward, its flame laid flat, and goes out where it lies      (as lcRainL; X: where he lands)
FX_KINDS.reLcRain = (q, e, u, dt, t) => {
  const T = e.t0 + dt, z = T - e.Z; if (z < 0) return FX_KINDS.lcRainL(q, Object.assign({}, e, { Z: e.Z + 9 }), u, dt, t); const d = Math.sign(e.x - e.X) || (e.seed % 2 ? 1 : -1), k = easeIn(clamp(z / 0.2, 0, 1)), an0 = Math.PI - LC_STK, an1 = d > 0 ? Math.PI : 0, off = clamp((z - 0.24 - 0.07 * (e.seed % 7)) / 0.3, 0, 1); if (off >= 1) return;
  let a0 = an0, a1 = d > 0 ? Math.PI : 0; const an = lerp(a0, a1, k), x = e.x + d * 10 * k; lcFireLance(q, x, e.y + 2, an, 76 * (1 - 0.3 * off), 4.2 * (1 - 0.5 * off), t, { seed: e.seed, off: off * 0.9, fl: 9 + 20 * k, hot: 5.6 - 1.2 * off });
};

// ---------------------------------------------------------------- what each move leaves
{
  const A = ART.lancer, act0 = A.actFx, st0 = A.state, id0 = A.idle, hf0 = A.hitFx, cam0 = A.cineCam, dk0 = A.cineDark, DROP = new Set(['lcLand', 'lcBurst', 'lcShadow', 'lcDrop', 'lcGout', 'lcCrown', 'lcStarUp', 'pgRocks', 'pgCrack']);
  A.actFx = function (V, a, t, due, dir) {
    const av = V.of(a.actor), id = a.id, B = a.blows || [], M = MOVES[id]; if (!av || !av.p) return;
    reOld(act0, this, arguments, V, (k, o) => { if (DROP.has(k)) return null; if (k === 'lcSip' && id === 'lcSky') return null; if (k === 'lcRainL') return Fx.kind('reLcRain', Object.assign({}, o, { X: (V.of(B[B.length - 1].tgt || a.target) || av).u.x, life: a.lcZ + 1.2 - o.t0 })); if (k === 'lcEmber') { o.n = 34; o.w = 110; return undefined; } if (k === 'pgTrail') { if (id === 'lcToss') return null; o.tail = Math.min(o.tail || 0.1, 0.07); } return undefined; }, { lamp: id === 'lcSky' && a.lcZ && t > a.lcZ - 0.05 ? 0.12 : 0.34, sparks: true });
    const K = reDo(V, a, t, due, dir), T0 = a.t0, E = B[B.length - 1], y0 = av.u.y;
    // up: his weight goes into the lance and out of it again
    if (M.jump) { const at = { lcJump: 0.58, lcDouble: 0.5, lcBurn: 0.88 }[id]; K.once('pl', T0 + at, T => { const p = lcPt(a, T), w = p.w(p.G.tip); K.brk('pk', T, w.x, y0 + 2, 13, { life: 2.4 }); K.dust('pd', T, av.x - dir * 14, y0, 14, { dir: -dir }); K.play('lcThunk', T); }); K.once('pv', T0 + at + 0.28, T => { K.spray('ps', T, av.u.x + dir * 34, y0 + 2, { dir, w: 9, h: 16, lean: 10, n: 9 }); K.play('lcHeave', T - 0.12); }); }
    if (M.jump || id === 'lcSky') B.forEach((b, i) => {
      if (!b.def.body) return; const v = K.tv(b); if (!v) return; const L = b.L, big = !!b.def.sky, hot = !!b.def.burning || big, second = i > 0 && !big, X = v.u.x, Y = v.u.y, s0 = L - 0.42;
      K.once('sh' + i, L - (big ? 1.3 : second ? 0.72 : 1.08), T => { const row = V.F.living('hero').filter(h => h !== v.u).sort((p, q) => p.y - q.y).map(h => [h.x, h.y + 2]); const f = second ? K.tv(B[0]) : null; Fx.kind('reLcSh', { x0: f ? f.u.x : lerp(av.u.x, X, 0.4), y0: f ? f.u.y + 1 : lerp(y0, Y, 0.4) + 1, W: second ? [] : row.slice(0, 2), x: X, y: Y + 1, hot, t0: T, life: L - T }); });
      K.once('dr' + i, s0, T => { const st = View.strikeAt(a) || { x: X - dir * 34, y: Y }, P0 = { x: lerp(av.u.x, st.x, big ? 0.4 : 0.5), y: Y - (big ? 300 : 440) - 34 }, P1 = { x: X - dir * 12, y: Y - 46 }; if (!big) Fx.kind('reLcDraft', { P0, P1, s0: T, L, dir, t0: T, life: 0.42 + 0.44, seed: i + 3, hitBehind: v.u }); if (hot && !big) Fx.kind('reLcTail', { P0, P1: { x: P1.x, y: P1.y + 6 }, s0: T, L, D: 0.24, t0: T, life: 0.7 }); });
      if (!K.live(i) && !(t < L + 0.05)) return;
      K.once('ld' + i, L, T => {
        const x = X + dir * 13, H = big ? 112 : hot ? 58 : second ? 84 : 72, W = big ? 46 : 17; K.brk('lb' + i, T, X + dir * 6, Y + 3, big ? 60 : 27, { life: big ? 5 : 3.4 }); K.jolt('lj' + i, T, big ? 7.5 : 4.4, { down: true, len: big ? 0.5 : 0.28 });
        Fx.kind('reLcSpl', { x, y: Y + 2, dir, H, W, a: big ? 0.42 : second ? 0.52 : 0.2, t0: T - 0.01, life: big ? 1.25 : 1.05, keep: big ? 0.66 : 0.56, seed: i * 3 + (big ? 11 : 2), hitBehind: v.u }); if (second) Fx.kind('reLcSpl', { x: X - dir * 1, y: Y + 1, dir: -dir, H: 60, W: 15, a: 0.34, t0: T, life: 0.95, keep: 0.5, seed: 8, hitBehind: v.u }); if (big) Fx.kind('reLcSpl', { x: X - dir * 12, y: Y, dir: -dir, H: 54, W: 22, a: 0.5, t0: T + 0.03, life: 0.95, keep: 0.5, seed: 17, hitBehind: v.u });
        K.spray('ls' + i, T, X + dir * 10, Y + 3, { w: big ? 40 : 16, h: big ? 50 : 26, lean: big ? 50 : 28, n: big ? 40 : 18 }); K.spray('lt' + i, T, X - dir * 6, Y + 4, { dir: -dir, w: 12, h: 14, lean: 22, n: 10 }); if (big) for (const s of [1, -1]) K.dust('lw' + s, T + 0.02, X + s * 34, Y + 3, 34, { dir: s });
        Fx.kind('reLcSc', { x: X - dir * 14, y: Y - 40, fy: Y + 4, dir: -dir, n: big ? 11 : 6, wide: big, t0: T, life: 1.5, seed: i * 5 + 4 });
      });
      if (hot && !big) K.once('bl' + i, L + 0.22, T => { Fx.kind('reLcBl', { x: X + dir * 8, y: Y + 3, dir, H: 98, t0: T, life: 0.75, seed: 4, hitBehind: v.u }); Fx.kind('reDkCrack', { P: [[T, X - dir * 26, Y + 2], [T + 0.08, X + dir * 12, Y + 3], [T + 0.16, X + dir * 62, Y + 6]], t0: T, life: 4, seed: 5 }); K.light(X + dir * 8, Y - 34, 130, T, 0.3, 0.5, LC_HOT); K.play('lcWhump', T, { i: 1 }); K.jolt('lk', T, 2.6, { up: true, len: 0.2 }); });
    });
    if (id === 'lcWheel') B.forEach((b0, i) => { K.once('st' + i, b0.L - 0.12, T => { K.dust('wd' + i, T, av.x - dir * 10, av.y, 12, { dir: -dir }); K.play('lcStep', T); }); K.hit(i, (b, x, y, out, v) => { const an = Math.atan2(0.62, -0.78 * dir), X = v.u.x + dir * 6, Y = v.u.y - 26; Fx.kind('reLcTear', { x: X, y: Y, an, L: [80, 90, 104][i] || 90, W: [7, 7.5, 9][i] || 8, t0: b.L - 0.012, life: 0.36, seed: i + 2, hitBehind: v.u }); Fx.kind('reLcSc', { x: X, y: Y - 8, fy: v.u.y + 5, dir, n: 4 + i, t0: b.L, life: 1.3, seed: i * 4 + 1 }); K.jolt('wj' + i, b.L, 2 + 0.7 * i, { down: true, len: 0.16 }); if (i === 2) K.furrow('wf', b.L, [[b.L - 0.02, v.u.x + dir * 14, v.u.y + 3, 1.5], [b.L + 0.05, v.u.x - dir * 34, v.u.y + 6, 2.5]], { life: 4 }); }); });
    if (id === 'lcBreath' && B[0]) { const v = K.tv(B[0]), s = B[0].L - 0.12, Ls = B.map(b => b.L); if (v) K.once('jt', s, T => { Fx.kind('reLcJet', { a, B: { x: v.u.x - dir * 5, y: v.u.y - 26 }, L: Ls, t0: T, life: E.L - T + 0.4 }); Fx.kind('reLcFork', { x: v.u.x + dir * 4, y: v.u.y - 26, dir, L: Ls, t0: T, life: E.L - T + 0.42, hitBehind: v.u }); }); B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { K.jolt('bj' + i, b.L, 1.6 + 0.5 * i, { dir, len: 0.14 }); if (i === 2) Fx.kind('reDkCrack', { P: [[b.L, v.u.x + dir * 12, v.u.y + 2], [b.L + 0.1, v.u.x + dir * 52, v.u.y + 6]], t0: b.L, life: 3, seed: 6 }); })); }
    if (id === 'lcToss' && B[0]) { K.hit(0, (b, x, y, out, v) => { Fx.kind('reLcSc', { x, y: y - 6, fy: v.u.y + 4, dir: -dir, n: 5, t0: b.L, life: 1.2, seed: 7 }); K.furrow('tf', b.L - 0.03, [[b.L - 0.1, v.u.x - dir * 34, v.u.y + 4, 1.5], [b.L, v.u.x, v.u.y + 4, 2.5]], { life: 4 }); }); if (K.live(0) && B[0].grade !== 'clean') K.once('td', E.L + 0.76, T => { const p = lcPt(a, E.L + 0.5, true), x = p.w(p.G.tip).x - dir * 26, y = (K.tv(B[0]) || av).u.y; for (const [w, h, l, n] of [[54, 15, 74, 34], [26, 24, 34, 18]]) K.spray('t' + w, T, x - dir * w * 0.3, y + 4, { dir: -dir, w, h, lean: l, n, life: 0.7 }); K.brk('tb', T, x, y + 3, 26, { life: 4 }); K.jolt('tj', T, 4.4, { down: true, len: 0.24 }); }); }
    if (id === 'lcPin') K.hit(0, (b, x, y, out, v) => { if (out) return; Fx.kind('reLcSpl', { x: v.u.x - 28, y: v.u.y + 2, dir: -1, H: 25, W: 13, a: 0.55, t0: b.L, life: 1.3, keep: 0.74, seed: 5, hitBehind: v.u }); K.brk('pb', b.L, v.u.x - 22, v.u.y + 3, 14, { life: 4 }); K.spray('pq', b.L, v.u.x - 24, v.u.y + 3, { dir: -1, w: 7, h: 13, lean: 12, n: 8 }); });
    if (id === 'lcFill') { const P = lcPotAt(av); K.once('fl', T0 + 0.95, T => { for (const j of [0, 1, 2, 3]) K.light(av.x + 6, y0 - 34, 52, T + j * 0.28, 0.5, 0.42, LC_HOT); }); void P; }
    if (id === 'lcSky' && a.lcZ) {
      const Z = a.lcZ; K.once('ey', T0 + 0.8, T => Fx.kind('reLcEye', { a, t0: T, life: 1.1 })); K.once('gu', T0 + 2.04, T => { K.brk('gb', T, av.u.x, y0 + 2, 40, { life: 5 }); for (const s of [1, -1]) K.spray('g' + s, T, av.u.x + s * 8, y0 + 3, { dir: s, w: 26, h: 26, lean: 36, n: 20 }); });
      K.once('ky', T0 + 2.75, T => { const P = []; B.forEach((b, i) => { const v = K.tv(b); if (!v || b.def.rain == null) return; const r = b.def.rain % 2; P.push([v.u.x - dir * (r ? 40 : 66) + (r ? 9 : -7), 30 + 11 * hash2(i, 3, 5) + (r ? 12 : 0), T + 0.12 * i, b.L - 0.28, 3]); }); const w = K.tv(E) || av; P.push([lerp(av.u.x, w.u.x, 0.5), 20, T, Z - 0.44, 4.6]); Fx.kind('reLcSky', { P, t0: T, life: Z - T }); });
    }
  };
  // round and round: the body goes with it, down and forward as the head comes over, up and back as it goes behind
  A.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a); const me = a && a.actor === v.u; if (me && a.id === 'lcWheel' && a.blows.length) { const T = View.dispTime ? View.dispTime(a, t) : t, w = smooth(clamp((T - a.t0 - 0.78) / 0.3, 0, 1)) * (1 - smooth(clamp((T - a.blows[a.blows.length - 1].L - 0.1) / 0.4, 0, 1))); if (w > 0) { const f = lcTurn(a, T) * D2R; p.lean += 6 * Math.cos(f) * w; p.tip += 5 * Math.cos(f + 0.4) * w; p.drop += (3.5 * Math.cos(f - 0.5) + 1) * w; p.rHx += 5 * Math.cos(f + 0.8) * w; p.rHy += 4 * Math.sin(f + 0.8) * w; p.cl += 7 * Math.sin(f) * w; } }
    const h = v.reLc, s = h ? t - h.t : 9; if (s >= 0 && s < 0.75 && !me && !v.u.down && !(p.kn > 0.5)) { const o = LC_POSES.reLcHt, k = castBump(s, 0, 0.42, 0.05, 0.34) * h.k, b = castBump(s, 0.4, 0.75, 0.14, 0.18) * h.k; for (const c of ['drop', 'lean', 'tip', 'ff', 'fb', 'rHx', 'rHy', 'sl', 'pa', 'cl']) p[c] = lerp(p[c], o[c], k * 0.85); p.lean += 4 * b; p.drop += 2 * b; }
  };
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reLc = { t, k: clamp(0.55 + 0.5 * (k || 0), 0.5, 1.1) }; Fx.kind('reLcSc', { x: v.x, y: v.y - 46, fy: v.u.y + 4, dir, n: 3 + Math.round(3 * clamp(k || 0, 0, 1)), t0: t, life: 1.2, seed: Math.floor(t * 17) & 63 }); };
  // he looks up now and then: it's where he'd rather be
  A.idle = function (p, t, id, ctx) { id0.call(this, p, t, id, ctx); if (p.kn > 0.5 || p.vi < 1) return; const T = (t + (id || 0) * 3.1) % 12, k = castBump(T, 5.7, 7.6, 0.45, 0.5); if (k > 0) { p.tip -= 19 * k; p.lean -= 3 * k; p.pa -= 6 * k; p.drop -= 1.5 * k; } };
  // up and out of the picture with him, and back in before he lands; close to him at the pot
  A.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; const s = t - a.t0, B = a.blows || [], v = V.of(a.actor); if (a.id === 'lcFill' && v) { const k = smooth(clamp((s - 0.5) / 0.6, 0, 1)) * (1 - smooth(clamp((s - 1.75) / 0.35, 0, 1))); return k <= 0 ? null : { x: lerp(c.x, v.x - V.dirOf(v.u) * 34, k), y: lerp(c.y, v.u.y - 42, k), z: lerp(c.z, 1.55, k) }; }
    if (!MOVES[a.id].jump || !B.length) return cam0 ? cam0.call(this, V, a, t, c) : null; const L = B[B.length - 1].L - a.t0, up = smooth(clamp((s - (a.id === 'lcBurn' ? 0.9 : 0.55)) / 0.35, 0, 1)), dn = smooth(clamp((s - L + 0.34) / 0.3, 0, 1)), k = 0.9 * up * (1 - dn); return k <= 0 ? null : { x: lerp(c.x, 320, k), y: lerp(c.y, 176, k), z: lerp(c.z, 1, k) };
  };
  A.cineDark = function (V, a, t) { const r = dk0 ? dk0.call(this, V, a, t) : 0; if (a.id !== 'lcSky' || !a.lcZ) return r; const s = t - a.t0; return Math.max(r, 0.6 * smooth(clamp((s - 2.5) / 0.5, 0, 1)) * (1 - smooth(clamp((t - a.lcZ + 0.05) / 0.3, 0, 1)))); };
}
