'use strict';
// THE DRAGON'S ATTACKS, DRAWN (moves: dragon-moves.js; body: dragon.js). DRAFTS, 2026-12-12.
//
// Its signature is fire that flows. The other fires in the game rise; its breath is driven: the flames stream along the
// way it was breathed, tear at their edges and only curl up once they slow down (drStream). Its claws leave the same
// fire in the ground, in the lines they were dragged; where it lands the ground breaks and shows fire underneath.

// ---------------------------------------------------------------- the poses
{
  const W = { fold: 0.5, wk: 0.84, wt: 0.84, nA: 14, nB: 10 }, P = o => drPose(o), claw = { arm: -8, spread: 0.5 };
  const C3 = { lean: 25, arch: 12, up: 1, nA: -2, nB: -4, look: 2, jaw: 14, arm: -18, spread: 1, wk: 1.04, wt: 1.02, heat: 1.15, tA: 2 };
  const low = { x: -14, y: 36, lean: -8, nA: 46, nB: 58, nC: 14, look: 12, glow: 1, climb: 1, heat: 1.2, spread: 0.8, arm: -4, tA: 14 };
  const sky = { gr: 0, fly: 0, wk: -0.7, wt: -0.8, spread: 1, arm: -8, lean: 20, nA: 2, nB: 4, look: 2, tA: -6 };
  const fl = { x: 12, y: 16, lean: 4, arch: 3, spread: 1, arm: -14, wk: 1.02, wt: 1.06, heat: 1.4, glow: 1, climb: 1, tA: 10 };
  Object.assign(DR_POSES, {
    drWalk0: P(W), drWalk: P(Object.assign({ adv: 1, run: 1 }, W)), drWalkB: P(Object.assign({ run: 1 }, W)), drUp: P({ adv: 1, nA: 4, nB: 4 }),
    // Ember Claws: near forefoot, far forefoot, then up and down with all of it
    drC1w: P(Object.assign({ adv: 1, x: 10, y: 4, lean: 9, arch: 4, nA: -10, nB: -10, look: 8, jaw: 6, fnx: 26, fny: -190, tA: 8 }, claw)),
    drC1: P(Object.assign({ adv: 1, x: -18, y: 14, lean: -6, nA: 16, nB: 12, look: 4, jaw: 18, fnx: -112, fny: -78, tA: 14 }, claw)),
    drC1f: P(Object.assign({ adv: 1, x: -20, y: 18, lean: -8, nA: 20, nB: 14, look: 2, jaw: 12, fnx: -44, fny: -4, tA: 16 }, claw)),
    drC2w: P(Object.assign({ adv: 1, x: 6, y: 4, lean: 9, arch: 4, nA: -8, nB: -8, look: 8, jaw: 6, ffx: 30, ffy: -190, tA: 4 }, claw)),
    drC2: P(Object.assign({ adv: 1, x: -22, y: 16, lean: -6, nA: 14, nB: 12, look: 4, jaw: 18, ffx: -90, ffy: -82, tA: 12 }, claw)),
    drC2f: P(Object.assign({ adv: 1, x: -24, y: 20, lean: -8, nA: 20, nB: 14, look: 2, jaw: 12, ffx: -20, ffy: -4, tA: 14 }, claw)),
    drC3w: P(Object.assign({ adv: 1, x: -6 }, C3)),
    drC3: P({ adv: 1, x: -44, y: 30, lean: -9, arch: -2, nA: 30, nB: 18, look: 0, jaw: 26, fnx: -118, fny: -14, ffx: -60, arm: 2, spread: 0.9, wk: 0.96, wt: 1.2, heat: 1.2, tA: 18 }),
    drC3f: P({ adv: 1, x: -46, y: 40, lean: -11, arch: -2, nA: 38, nB: 22, look: 2, jaw: 14, fnx: -96, fny: 0, ffx: -60, arm: 6, spread: 0.6, wk: 0.9, wt: 0.84, tA: 12 }),
    // Cinder Breath: the glow up the neck in three steps, then down
    drB1: P({ y: 8, nA: -8, nB: -8, nC: -8, look: 8, jaw: -6, glow: 0.8, climb: 0 }), drB2: P({ y: 10, nA: -11, nB: -10, nC: -10, look: 10, jaw: -6, glow: 0.95, climb: 0.33, spread: 0.2 }),
    drB3: P({ x: 6, y: 13, nA: -15, nB: -14, nC: -14, look: 12, jaw: -6, glow: 1, climb: 0.66, spread: 0.4, arm: -4 }), drB4: P({ x: 14, y: 16, lean: 4, nA: -24, nB: -20, nC: -18, look: 8, jaw: 0, glow: 1, climb: 1, spread: 0.8, arm: -10 }),
    drBlow: P(Object.assign({ jaw: 26 }, low)), drBlowP: P(Object.assign({}, low, { x: -22, y: 40, jaw: 34, heat: 1.5, nC: 10 })), drBEnd: P({ x: -4, y: 20, lean: -3, nA: 28, nB: 34, nC: 8, look: 8, jaw: 10, glow: 0.4, climb: 1, spread: 0.3 }),
    // Hammerfall: down, off, gone; over them, and down
    drHmC: P({ y: 54, lean: -8, nA: 24, nB: 18, look: 2, arm: -18, spread: 1, wk: 1.1, wt: 1.22, tA: 14, jaw: 4 }), drHmL: P({ gr: 0.4, y: 0, jy: 26, lean: 16, nA: -4, look: -4, arm: -8, spread: 1, wk: -0.3, wt: 0.5 }),
    drHmU: P(Object.assign({ jy: 150, adv: 0.05 }, sky)), drHmT: P(Object.assign({}, sky, { jy: 390, adv: 0.1, wk: 0.9, wt: 0.6 })),
    drHmO: P({ adv: 1, jy: 400, gr: 0, lean: -10, fold: 0.5, arm: -24, spread: 0, wk: 1.1, wt: 1.25, nA: 30, nB: 22, look: 10, jaw: 10, up: 0, fny: 40, ffy: 40, hny: 30, hfy: 30, tA: 30 }),
    drHmS: P({ adv: 1, jy: 34, gr: 0, lean: -4, fold: 0.35, arm: -26, spread: 0.3, wk: 1.12, wt: 1.3, nA: 22, nB: 18, look: 10, jaw: 22, tA: 34 }),
    drHmH: P({ adv: 1, jy: 0, gr: 1, y: 20, lean: -6, arm: -20, spread: 1, wk: 1.1, wt: 1.3, nA: 30, nB: 20, jaw: 20, fnx: -24, ffx: -34, hnx: 14, hfx: 20, tA: 26 }),
    drHmD: P({ adv: 1, jy: 0, y: 66, lean: -5, arm: 10, spread: 0.9, wk: 0.74, wt: 0.62, nA: 46, nB: 26, look: 6, jaw: 12, fnx: -30, ffx: -42, hnx: 18, hfx: 26, tA: 6 }),
    drHmR: P({ adv: 1, y: 8, lean: 3, nA: -4, nB: -2, look: 2, arm: -8, spread: 0.6, fnx: -20, ffx: -30, hnx: 12, hfx: 18 }), drHmC2: P({ adv: 1, y: 40, lean: 6, arm: -18, spread: 1, wk: 1.08, wt: 1.2, nA: 8 }),
    drHmB: P({ adv: 0.55, jy: 54, gr: 0.1, lean: 13, arm: -6, spread: 1, wk: -0.4, wt: -0.2, nA: 8, nB: 8, look: 10 }), drHmB2: P({ adv: 0, jy: 16, gr: 0.3, lean: 10, arm: -12, spread: 1, wk: 0.9, wt: 0.7, nA: 12, nB: 10, look: 8 }),
    drHmE: P({ y: 44, lean: -2, arm: -2, spread: 0.7, wk: 0.94, wt: 1.1, nA: 22, nB: 14 }),
    // Hundred-Year Flame: one breath in, one breath out
    drF1: P({ y: 10, nA: 12, nB: 18, look: 10, jaw: 26, spread: 0.6, arm: -6, heat: 1.1, glow: 0.3, climb: 0 }), drF2: P({ x: 22, y: 20, lean: 8, arch: 6, nA: -26, nB: -22, nC: -16, look: 14, jaw: 12, spread: 1, arm: -20, wk: 1.06, wt: 1.1, heat: 1.5, glow: 1, climb: 0.55, tA: 4 }),
    drFB: P(Object.assign({}, fl, { nA: 26, nB: 34, nC: 14, look: 14, jaw: 36 })), drFM: P(Object.assign({}, fl, { x: 4, y: 22, nA: 32, nB: 40, nC: 16, look: 16, jaw: 37 })), drFE: P(Object.assign({}, fl, { x: -4, y: 30, lean: 0, nA: 38, nB: 46, nC: 18, look: 18, jaw: 38 })),
    drFx: P({ y: 26, lean: -4, nA: 40, nB: 36, nC: 10, look: 4, jaw: 16, heat: 0.7, glow: 0.2, climb: 1, wk: 0.92, wt: 0.86 }), drFx2: P({ y: 14, nA: 22, nB: 18, jaw: 6, heat: 0.8 }),
  });
}

// ---------------------------------------------------------------- fire that flows
const DR_FIRE = ['#6a1606', '#b8340a', '#f06a18', '#ffa83a', '#ffe08c', '#fffbe8'], DR_WHITE = ['#8a2408', '#e85c12', '#ffa030', '#ffd468', '#fff2c0', '#ffffff'];
const drHexes = C => C.map(h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }), DR_FIRE32 = drHexes(DR_FIRE), DR_WHITE32 = drHexes(DR_WHITE);
// One body of fire along a way: P is a list of [x, y, r, heat, s], close together, s the distance along it (art px). Its
// pattern runs along s, so it streams the way it was breathed. o: t, seed, v (art px a second), cut 0..1 (burning out), pal,
// floor (nothing under it), curl (art px it licks up where it is slow).
const DRS = { n: 0, cv: null };
function drStream(q, P, o) {
  if (P.length < 2) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const up = o.curl || 0;
  for (const [x, y, r] of P) { if (r <= 0) continue; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r - up); y1 = Math.max(y1, y + r); }
  x0 = Math.max(-40, Math.floor(x0) - 2) & ~1; x1 = Math.min(AW + 40, Math.ceil(x1) + 2); y0 = Math.max(-40, Math.floor(y0) - 2) & ~1; y1 = Math.min(o.floor == null ? AH + 10 : o.floor, Math.ceil(y1) + 2);
  const w = (x1 - x0 + 2) >> 1, h = (y1 - y0 + 2) >> 1; if (!(w > 1 && h > 1)) return;          // (worked out on cells of 2 x 2, drawn at every pixel)
  const n = w * h; if (DRS.n < n) { DRS.n = n; DRS.F = new Float32Array(n); DRS.A = new Float32Array(n); DRS.D = new Float32Array(n); } const { F, A, D } = DRS; F.fill(0, 0, n);
  for (let i = 0; i < P.length; i++) {
    const [cx, cy, r, ht, s] = P[i]; if (r < 1 || ht <= 0) continue;
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, X = (cx - x0) / 2, Y = (cy - y0) / 2, R = r / 2;
    for (let y = Math.max(0, Math.ceil(Y - R)); y <= Math.min(h - 1, Y + R); y++) for (let x = Math.max(0, Math.ceil(X - R)); x <= Math.min(w - 1, X + R); x++) {
      const dx = (x - X) * 2, dy = (y - Y) * 2, d = (dx * dx + dy * dy) / (r * r); if (d >= 1) continue;
      const v = ht * (1.2 - d * 1.05), k = y * w + x; if (v > F[k]) { F[k] = v; A[k] = s + dx * ux + dy * uy; D[k] = dy * ux - dx * uy; }
    }
  }
  if (up) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {          // (what licks up off it)
    const k = y * w + x;
    for (let j = 1; j <= 3; j++) {
      const l = Math.round(up * j / 6), yy = y + l; if (yy >= h) break;
      const xx = clamp(x + Math.round(Math.sin(o.t * 6 + (y * 2 + y0) * 0.16 + o.seed) * j * 0.5), 0, w - 1), m = yy * w + xx, v = F[m] * (0.86 - 0.22 * j); if (v > F[k]) { F[k] = v; A[k] = A[m]; D[k] = D[m] - l; }
    }
  }
  const W = w * 2, H = h * 2; if (!DRS.cv || DRS.cv.width < W || DRS.cv.height < H) { DRS.cv = document.createElement('canvas'); DRS.cv.width = Math.max(W, 420); DRS.cv.height = Math.max(H, 220); DRS.cx = DRS.cv.getContext('2d'); }
  const im = DRS.cx.createImageData(W, H), px = new Uint32Array(im.data.buffer), C = o.pal || DR_FIRE32, T = o.t * (o.v || 260), sd = o.seed || 1, cut = (o.cut || 0) * 1.15;
  for (let y = 0; y < H; y++) {
    if (y + y0 > y1) break; const fy = Math.max(0, y * 0.5 - 0.25), j0 = fy | 0, j1 = Math.min(h - 1, j0 + 1), ty = fy - j0;
    for (let x = 0; x < W; x++) {
      const fx = Math.max(0, x * 0.5 - 0.25), i0 = fx | 0, i1 = Math.min(w - 1, i0 + 1), tx = fx - i0, a = j0 * w + i0, b = j0 * w + i1, c = j1 * w + i0, d = j1 * w + i1;
      let v = (F[a] + (F[b] - F[a]) * tx) * (1 - ty) + (F[c] + (F[d] - F[c]) * tx) * ty; if (v < 0.1) continue;
      const z = F[a] > 0 ? a : F[b] > 0 ? b : F[c] > 0 ? c : d, s = A[z] + (x & 1), g = D[z] + (y & 1), bend = Math.sin((s - T * 0.8) / 23 + sd) * 4;
      v += (bzNoise((s - T) / 19, (g + bend) / 5.2, sd) - 0.5) * 0.72 + (bzNoise((s - T * 1.25) / 8, (g + bend) / 2.6, sd + 5) - 0.5) * 0.34 - cut;
      if (o.floor != null) v -= clamp((y + y0 - y1 + 9) / 9, 0, 1) * (0.25 + 0.75 * bzNoise((x + x0) / 6, T / 60, sd + 9));
      if (v > 0.24) px[y * W + x] = C[v > 1.06 ? 5 : v > 0.88 ? 4 : v > 0.7 ? 3 : v > 0.52 ? 2 : v > 0.36 ? 1 : 0];
    }
  }
  DRS.cx.putImageData(im, 0, 0); q.globalAlpha = 1; q.drawImage(DRS.cv, 0, 0, W, H, x0, y0, W, H);
}
// points along a bent way from M (setting out along m, a unit vector) to E, then on past it along the floor for `on` px
function drWay(M, m, E, on) {
  const far = Math.hypot(E.x - M.x, E.y - M.y), k = far * 0.45, Q = { x: M.x + m.x * k, y: M.y + m.y * k }, n = Math.max(6, Math.ceil(far / 3.5)), P = []; let s = 0, l = null;
  for (let i = 0; i <= n; i++) { const f = i / n, g = 1 - f, x = g * g * M.x + 2 * f * g * Q.x + f * f * E.x, y = g * g * M.y + 2 * f * g * Q.y + f * f * E.y; if (l) s += Math.hypot(x - l.x, y - l.y); P.push({ x, y, s }); l = { x, y }; }
  const p = P[P.length - 2], L = Math.hypot(l.x - p.x, l.y - p.y) || 1, ux = (l.x - p.x) / L, uy = (l.y - p.y) / L;
  for (let i = 3.5; i < on; i += 3.5) P.push({ x: l.x + ux * i, y: l.y + uy * i * Math.max(0, 1 - i / 40), s: s + i });
  return P;
}
// where his mouth is on the stage, and which way it points
function drMouthAt(v, pose) {
  const p = pose ? Object.assign({}, v.p, pose) : v.p, M = drAt(p, J => drOn(J.head, 40, 102)), T = drAt(p, J => drOn(J.head, 78, 102)), j = (p.jaw || 0) * D2R * 0.45, ax = M.x - T.x, ay = M.y - T.y, L = Math.hypot(ax, ay) || 1, c = Math.cos(-j), s = Math.sin(-j), y = v.y + (v.lift || 0);
  return { x: v.x + lerp(M.x, T.x, 0.35), y: y + lerp(M.y, T.y, 0.35) + 2, m: { x: (ax * c - ay * s) / L, y: (ax * s + ay * c) / L } };
}

// the breath. e.v his picture; e.to(T) where it is aimed; e.P when the pulses land; e.T1 when he shuts his mouth; R0, R1 how
// thick at his teeth and at the end; on: how far past; big: the Hundred-Year Flame. near: only what is in front of them
FX_KINDS.drJet = (q, e, u, dt, t) => {
  const T = e.t0 + dt, E = e.to(T); if (!E) return;
  const M = drMouthAt(e.v, T < e.T1 && e.pose ? e.pose(T) : null), out = clamp((T - e.T1) / e.die, 0, 1), P = drWay(M, M.m, E, e.on), tot = P[P.length - 1].s, head = e.sp * dt, tail = T > e.T1 ? (T - e.T1) * e.sp * 1.1 : 0, S = [];
  let pl = 0; for (const L of e.P) pl = Math.max(pl, T < L ? 1 - clamp((L - T) / 0.1, 0, 1) : 1 - clamp((T - L) / 0.24, 0, 1));
  for (const p of P) {
    if (p.s > head || p.s < tail) continue; const f = p.s / tot, tip = clamp((head - p.s) / 26, 0, 1), far = clamp((p.s - tot + e.on) / e.on, 0, 1), wob = Math.sin(p.s / 17 - T * 15) * 2.4 * f;
    let sw = 0; for (const L of e.P) { const z = (p.s - (tot - e.on) - (T - L) * e.sp * 0.8) / 34; sw += Math.exp(-z * z); }          // (a swell runs down it with each pulse)
    const r = lerp(e.R0, e.R1, Math.pow(f, 0.75)) * (0.62 + 0.38 * tip) * (1 + 0.28 * Math.min(1, sw) + 0.06 * Math.sin(p.s / 9 - T * 22)) * (1 - far * 0.45);
    S.push([p.x, p.y + wob + (e.near ? r * 0.55 : 0) - far * e.lift, e.near ? r * 0.6 : r, ((e.big ? 0.9 : 1.08) - 0.14 * f - far * 0.34 + 0.14 * pl) * (e.near ? 0.86 : 1), p.s]);
  }
  drStream(q, e.near ? S.filter(s => s[4] > tot - e.on - 46) : S, { t, seed: e.seed, v: e.sp * 0.75, cut: out * 0.9 + (e.near ? 0.12 : 0), pal: e.big ? DR_WHITE32 : DR_FIRE32, floor: Math.round(Math.max(E.fy + (e.near ? 11 : 8), M.y + 19)), curl: e.curl || 8 });
};
FX_KINDS.drJetB = FX_KINDS.drJet;
// a line of it left burning on the ground: from (x0, y0) to (x1, y1), caught from one end to the other, dying the same way
FX_KINDS.drLine = (q, e, u, dt, t) => {
  const J = e.J || (e.J = pgJag(e.x0, e.y0, e.x1, e.y1, e.amp == null ? 5 : e.amp, e.seed)), S = []; let L = 0; for (let i = 1; i < J.length; i++) L += Math.hypot(J[i].x - J[i - 1].x, J[i].y - J[i - 1].y);
  let g = 0;
  for (let i = 1; i < J.length; i++) {
    const a = J[i - 1], b = J[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    for (let k = 0; k < l; k += 2) {
      const f = (g + k) / L, on = clamp((dt - f * e.D) / 0.1, 0, 1), off = clamp((dt - e.life + 0.9 - hash2(i, 5, e.seed) * 0.4) / 0.5, 0, 1), m = on * (1 - off), x = lerp(a.x, b.x, k / l), y = lerp(a.y, b.y, k / l); if (m <= 0) continue;
      q.fillStyle = '#140907'; q.fillRect(Math.round(x), Math.round(y), 2, 2);          // (the score in the ground under it)
      const n = bzNoise((g + k) / 7, t * 1.8, e.seed), R = e.r * m * (1.15 - 0.75 * f) * (0.25 + 1.3 * n); if (R > 0.9) S.push([x, y - R * 0.4, R, (0.82 + 0.3 * n) * m]);
    }
    g += l;
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: e.lick || 6 });
};
// three claws through the air: e.at(T, i) is where claw i is. The way they went hangs there, hot and torn, then burns back
FX_KINDS.drRake = (q, e, u, dt, t) => {
  const T = e.t0 + dt, C = e.C || (e.C = [[], [], []]), end = Math.min(T, e.T1); if (e.lt == null) e.lt = e.t0 - 0.001;
  while (e.lt < end) { e.lt = Math.min(e.lt + 0.008, end); for (let i = 0; i < 3; i++) { const p = e.at(e.lt, i), l = C[i][C[i].length - 1]; if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 1.2) C[i].push({ x: p.x, y: p.y, t: e.lt }); } }
  for (let i = 0; i < 3; i++) {
    const S = C[i], n = S.length, Q = []; if (n < 3) continue; let s = 0;
    for (let j = 1; j < n; j++) {
      const a = S[j - 1], b = S[j], l = Math.hypot(b.x - a.x, b.y - a.y), m = Math.ceil(l / 1.5);
      for (let k = 0; k < m; k++) { const f = k / m, g = (j - 1 + f) / (n - 1), age = clamp((T - lerp(a.t, b.t, f)) / e.tail, 0, 1); s += l / m; if (age < 1) Q.push([lerp(a.x, b.x, f), lerp(a.y, b.y, f), (e.w || 5) * Math.pow(Math.sin(Math.PI * clamp(g * 0.85 + 0.12, 0, 1)), 0.7) * (1 - age * 0.75) * (i === 1 ? 1.15 : 0.9), 1.3 - age * 0.8, s]); }
    }
    drStream(q, Q, { t, seed: e.seed + i * 3, v: 60, cut: clamp((T - e.T1) / e.tail, 0, 1) * 0.5, pal: DR_WHITE32 });
  }
};
// the ground where it comes down: broken in a ring, the plates thrown up and fallen back, fire in the gaps
FX_KINDS.drCrater = (q, e, u, dt, t) => {
  const go = easeOut(clamp(dt / 0.16, 0, 1)), die = clamp((dt - e.life + 0.8) / 0.8, 0, 1), heat = clamp(1.1 - dt / (e.life * 0.75), 0, 1), R = e.R * go * 1.1, S = 0.36;
  for (let y = -Math.ceil(R * S); y <= R * S; y++) for (let x = -Math.ceil(R); x <= R; x++) {
    const d = Math.hypot(x, y / S) / e.R, a = Math.atan2(y / S, x), X = Math.round(e.x + x), Y = Math.round(e.y + y), edge = 0.8 + 0.3 * (bzNoise(Math.abs(a) * 2.6 + 9, y < 0 ? 3 : 8, e.seed) - 0.3); if (d > edge * go || hash2(X, Y, e.seed) < die) continue;
    // plates: cells of a bent grid round the middle; the gap between two of them is a crack
    const wob = (bzNoise(X / 9, Y / 4, e.seed) - 0.5) * 0.6, ra = d * 3 + wob, sec = Math.floor(ra), an = (a / TAU + 0.5) * (5 + sec * 3) + wob * 1.4 + sec * 0.37, gap = Math.min(Math.abs(ra - Math.round(ra)), Math.abs(an - Math.round(an)) * (d + 0.15) * 1.2), w = 0.13 * (1 - d * 0.5);
    let c;
    if (gap < w) { const k = heat * (1.2 - d * 0.75) + (bzNoise(X / 8, Y / 4 + t * 1.5, e.seed) - 0.5) * 0.35; c = gap > w * 0.6 && k > 0.35 ? '#6a1606' : k > 0.75 ? '#fff0b0' : k > 0.55 ? '#ffb040' : k > 0.35 ? '#f06a18' : k > 0.18 ? '#8a2408' : '#0c0706'; }
    else { const sh = hash2(sec, Math.floor(an), e.seed); if (d > edge * go - 0.07 || sh < 0.14) continue; c = an - Math.floor(an) < 0.3 || ra - sec < 0.25 ? '#6e4432' : sh < 0.5 ? '#2e1a15' : '#40261d'; }
    q.fillStyle = c; q.fillRect(X, Y, 1, 1);
  }
};
// a wall of dust and fire going out along the floor from where it landed
FX_KINDS.drWave = (q, e, u, dt, t) => {
  const R = e.R * (0.5 + 0.6 * easeOut(u)), n = Math.max(30, Math.ceil(R * TAU / 7)), B = [], F = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * TAU, y = Math.sin(a) * R * 0.34, h = (8 + e.R * 0.05 + 15 * bzNoise(i / 2.6, 4, e.seed) * bzNoise(i / 7, 9, e.seed)) * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.16)); if (e.back ? y > 0 : y <= 0) continue;
    const X = e.x + Math.cos(a) * R, Y = e.y + y; B.push([X, Y - h * 0.45, h], [X - Math.cos(a) * h * 0.8, Y - h * 0.9, h * 0.8]); if (u < 0.5) F.push([X - Math.cos(a) * 5, Y - 2, h * 0.75 * (1 - u * 1.4), 1 - u * 1.3]);
  }
  pgSmoke(q, B, { t, seed: e.seed, cut: clamp(u * 1.3 - 0.3, 0, 1) * 0.95, T: ['#b08a72', '#7e5e4e', '#553c33', '#382621', '#241815', '#150f0e'] });
  if (F.length) bzBlaze(q, F, { t, seed: e.seed, lick: 7, cut: u * 0.8 });
};
FX_KINDS.drWaveB = FX_KINDS.drWave;
// its shadow on them while it is up there: wide and faint from high, tight and dark from low
FX_KINDS.drShade = (q, e, u, dt) => {
  const v = e.v, h = clamp(-(v.lift || 0) / 400, 0, 1), T = e.t0 + dt, on = clamp(dt / 0.25, 0, 1) * clamp((e.T1 - T) / 0.02, 0, 1), rx = lerp(62, 104, h), ry = rx * 0.24, a = lerp(0.85, 0.34, h) * on, x0 = v.x + 16, B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]; if (a <= 0.02) return;
  q.fillStyle = '#0a0508';
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const g = Math.abs(x) / rx, d = g * g + (y / ry) * (y / ry) * (1 + g * 2.2); if (d > 1) continue; const X = Math.round(x0 + x), Y = Math.round(v.y + y); if (a * Math.min(1, (1 - d) * 2.4) * 16 > B[Y & 3][X & 3]) q.fillRect(X, Y, 1, 1); }
};
// the air drawn into its throat: long bent threads of ash and light off the whole field, faster as they near
FX_KINDS.drInhale = (q, e, u, dt) => {
  const M = drMouthAt(e.v), on = Math.min(1, dt / 0.3) * clamp((e.life - dt) / 0.2, 0, 1);
  for (let i = 0; i < 34; i++) {
    const z = j => hash2(i, j, e.seed), ph = dt / (0.55 + 0.5 * z(1)) + z(2), k = ph % 1, c = Math.floor(ph), r0 = 90 + 170 * hash2(i, c, 7), a = Math.PI + (hash2(i, c, 8) - 0.5) * 2.5, tw = (hash2(i, c, 9) - 0.5) * 1.5;
    if (hash2(i, c, 3) > on) continue; const hot = z(5) < 0.45, n = 5 + 12 * k;
    for (let j = 0; j < n; j++) { const f = k - j * 0.012; if (f < 0.02) break; const g = f * f, an = a + tw * (1 - g), r = r0 * (1 - g); q.fillStyle = hot ? (f > 0.8 ? '#fff2c0' : f > 0.5 ? '#ffb040' : '#c8501a') : f > 0.6 ? '#b89a88' : '#6e5a52'; q.fillRect(Math.round(M.x + Math.cos(an) * r), Math.round(M.y + Math.sin(an) * r * 0.62), f > 0.75 && hot ? 2 : 1, 1); }
  }
};
// the ground it breathed over, still alight from the back of the field to the front. e.L: [x, y, when it caught, r]
FX_KINDS.drField = (q, e, u, dt, t) => {
  const S = [], T = e.t0 + dt;
  for (let i = 0; i < e.L.length; i++) { const [x, y, at, r] = e.L[i], k = clamp((T - at) / 0.2, 0, 1) * (1 - clamp((T - e.T1 - hash2(i, 1, e.seed) * 0.5) / 0.7, 0, 1)); if (k > 0.05) S.push([x, y - 2, r * k * (0.75 + 0.4 * bzNoise(i / 2, t * 2.4, e.seed)), 0.98 * k]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 12 });
};
for (const k of ['drJetB', 'drLine', 'drCrater', 'drWaveB', 'drShade', 'drField']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the moves
ART.dragon.camTall = 215;          // (the camera stays out far enough for its head and wings)
ART.dragon.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p || !a.blows.length) return;
  const pose = T => poseAt(actionKeys(a), DR_POSES, 'idle', V.dispTime ? V.dispTime(a, T) : T);          // (his own pose at that moment: the floor's effects are drawn before he is)
  const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, T - t, o), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; };
  const light = (x, y, r, t0, life, al = 0.45) => V.lights.push({ x, y, r, col: [255, 128, 48], a: al * 0.36, t0, life }), hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const sparks = (x, y, L, n, sp, dy) => Fx.sparks({ x, y, dx: dir, dy, n, speed: sp, t0: L, tones: ['#fff6d8', '#ffb040', '#e0500e'] });
  const wave = (x, y, R, t0, life, seed) => { for (const back of [true, false]) Fx.kind(back ? 'drWaveB' : 'drWave', { x, y, R, back, t0, life, seed }); };
  if (id === 'drClaws') {
    // (where claw i of a forefoot is at time T: from his own pose then)
    const S = V.strikeAt(a), claw = (leg, T, i) => { const p = poseAt(actionKeys(a), DR_POSES, 'idle', V.dispTime ? V.dispTime(a, T) : T), q = drAt(p, J => drOn(J.legs[leg][3], (leg === 'foreN' ? 44 : 6) + i * 13, 632 - (i === 1 ? 4 : 0))), k = p.adv || 0; return { x: lerp(a.actor.x, S.x, k) + q.x, y: lerp(a.actor.y, S.y, k) + q.y - (i - 1) * 7 }; };
    B.forEach((b, i) => {
      const L = b.L, c = hit(b), leg = i === 1 ? 'foreF' : 'foreN', big = i === 2;
      if (due('sw' + i, L - 0.14)) { play('drRake', L - 0.12, { i }); 
        // (the three of them side by side, swung round in a bow: a claw on the end of a leg never moves in a straight line)
        const t1 = L + (big ? 0.05 : 0.1), A = claw(leg, L - 0.13, 1), Z = claw(leg, t1, 1), l = Math.hypot(Z.x - A.x, Z.y - A.y) || 1, nx = (Z.y - A.y) / l, ny = -(Z.x - A.x) / l, sg = nx * dir + ny * -0.4 > 0 ? 1 : -1, bow = big ? 20 : 16, at = (T, j) => { const c0 = claw(leg, T, 1), k = clamp(((c0.x - A.x) * (Z.x - A.x) + (c0.y - A.y) * (Z.y - A.y)) / (l * l), 0, 1), o = sg * bow * Math.sin(Math.PI * k) + (j - 1) * (big ? 11 : 9) * (0.55 + 0.45 * k); return { x: c0.x + nx * o + (j - 1) * dir * 2 * k, y: c0.y + ny * o }; };
        Fx.kind('drRake', { at, t0: L - 0.13, T1: t1, tail: big ? 0.42 : 0.3, w: big ? 5.5 : 4.2, life: 0.75, seed: sd(i) });
      }
      if (c && due('gr' + i, L + 0.02)) for (let j = 0; j < 3; j++) { const y = c.fy - 8 + j * 8, sl = [6, -6, 1][i]; Fx.kind('drLine', { x0: c.x - dir * (big ? 18 : 10), y0: y - sl, x1: c.x + dir * (big ? 52 : 30), y1: y + sl, r: big ? 4 : 2.8, amp: 3, D: 0.12, lick: big ? 7 : 5, t0: L + 0.02 + j * 0.02, life: E.L - L + 1.5, seed: sd(i * 3 + j) }); }
      if (c && live(i) && due('h' + i, L)) { play('drHit', L, { i }); sparks(c.x, c.y, L, big ? 20 : 11, big ? 230 : 170, big ? -0.9 : -0.5); light(c.x, c.y, big ? 130 : 80, L, 0.3, 0.5); if (!big) shake(L, 2.2); }
      if (big && due('sl', L)) { const p = claw('foreN', L, 1); play('drSlam', L); shake(L, 4.6, 0.34); Fx.kind('drCrater', { x: p.x - dir * 4, y: S.y + 2, R: 46, t0: L, life: 2.4, seed: sd(9) }); Fx.kind('pgRocks', { x: p.x, y: S.y + 2, n: 13, sp: 100, dir: 0, t0: L, life: 1.4, seed: sd(10) }); wave(p.x, S.y + 2, 62, L, 0.6, sd(12)); }
    });
  }
  if (id === 'drBreath') {
    [0.1, 0.5, 0.84].forEach((s, i) => { if (due('g' + i, T0 + s)) play('drGlow', T0 + s, { i }); });
    const c = hit(B[0]), G0 = B[0].L - 0.24;
    if (c && due('jet', G0)) {
      const o = { v: av, pose, to: () => { const z = hit(B[0]); return z && { x: z.x + 4, y: z.fy - 13, fy: z.fy }; }, P: B.map(b => b.L), T1: E.L + 0.2, die: 0.5, sp: 760, R0: 8, R1: 20, on: 62, lift: 14, curl: 13, t0: G0, life: E.L + 0.75 - G0, seed: sd(1) };
      Fx.kind('drJetB', o); Fx.kind('drJet', Object.assign({}, o, { near: true, seed: sd(2) })); play('drBreath', G0, { dur: E.L - G0 + 0.3 });
    }
    for (let i = 0, T = G0; T < E.L + 0.2; i++, T += 0.09) if (due('l' + i, T)) { const m = drMouthAt(av); light(lerp(m.x, c ? c.x : m.x, 0.35), c ? c.fy - 12 : m.y, 110, T, 0.2, 0.28); if (c) light(c.x, c.fy - 14, 90, T, 0.2, 0.3); }
    B.forEach((b, i) => { const z = hit(b); if (z && live(i) && due('h' + i, b.L)) { play('drLick', b.L, { i }); sparks(z.x, z.y + 4, b.L, 7, 150, -1.1); shake(b.L, 1.3 + i * 0.3); } });
    if (c && due('ln', E.L)) Fx.kind('drLine', { x0: drMouthAt(av).x - 4, y0: c.fy + (av.u.y - c.fy) * 0.3 + 3, x1: c.x - 22, y1: c.fy + 3, r: 3.4, amp: 5, D: 0.1, lick: 6, t0: E.L, life: 1.7, seed: sd(5) });
  }
  if (id === 'drHammer') {
    const L = E.L, up = T0 + 0.6, c = hit(E), S = V.strikeAt(a);
    if (due('up', up)) { play('drWing', up); shake(up, 2.6, 0.24); wave(av.x + 14, av.u.y + 2, 92, up, 0.7, sd(1)); Fx.kind('a2Flakes', { x: av.x, y: av.u.y - 30, w: 120, h: 50, n: 30, fy: av.u.y, t0: up, life: 1.4, seed: 3 }); }
    if (due('sd', T0 + 1.1)) { play('drGone', T0 + 1.1); Fx.kind('drShade', { v: av, T1: L, t0: T0 + 1.1, life: L - T0 - 1.08 }); }
    if (due('dv', L - 0.44)) play('drDive', L - 0.44);
    if (due('in', L)) {
      const x = S.x - 22; play('drSlam', L, { big: true }); shake(L, 7, 0.6); light(x, S.y - 10, 220, L, 0.5, 0.7); Fx.kind('drCrater', { x, y: S.y + 3, R: 92, t0: L, life: 3, seed: sd(2) }); Fx.kind('pgRocks', { x, y: S.y + 2, n: 26, sp: 165, r: 5, dir: 0, t0: L, life: 1.8, seed: sd(3) }); wave(x, S.y + 2, 175, L, 0.95, sd(4));
      for (let i = 0; i < 7; i++) { const an = (i + 0.3) / 7 * TAU; Fx.kind('drLine', { x0: x + Math.cos(an) * 44, y0: S.y + 3 + Math.sin(an) * 15, x1: x + Math.cos(an) * (88 + 40 * hash2(i, 1, 4)), y1: S.y + 3 + Math.sin(an) * 36, r: 5, amp: 9, D: 0.16, lick: 8, t0: L + 0.04, life: 1.6 + 0.5 * hash2(i, 2, 4), seed: sd(i + 6) }); }
    }
    if (c && live(0) && due('h', L)) { play('drHit', L, { i: 2 }); sparks(c.x, c.y, L, 26, 260, -1); }
    if (due('bk', L + 1.2)) { play('drWing', L + 1.2, { soft: true }); wave(S.x + 12, S.y + 2, 70, L + 1.22, 0.6, sd(11)); }
    if (due('ld', L + 1.9)) { play('drSlam', L + 1.9, { soft: true }); shake(L + 1.9, 2.4, 0.2); for (const d of [-1, 1]) Fx.dust({ x: a.actor.x + d * 20, y: a.actor.y, dir: d, n: 6, t0: L + 1.9 }); }
  }
  if (id === 'drFlame') {
    const G0 = B[0].L - 0.36, slots = []; B.forEach(b => { const s = b.def.slot; (slots[s] = slots[s] || { b, L0: b.L, L1: b.L }).L1 = b.L; });
    if (due('in', T0 + 0.35)) { play('drInhale', T0 + 0.35); Fx.kind('drInhale', { v: av, t0: T0 + 0.35, life: 1.55, seed: sd(1) }); }
    for (let i = 0; i < 3; i++) if (due('hb' + i, T0 + 0.6 + i * 0.4)) { light(av.x - 30, av.u.y - 70, 90 + 40 * i, T0 + 0.6 + i * 0.4, 0.5, 0.25 + 0.1 * i); play('drGlow', T0 + 0.6 + i * 0.4, { i }); }
    // (where it is aimed: on each of them while their three pulses land, and slowly across from one to the next)
    const pos = s => { const z = hit(s.b); return z ? { x: z.x, y: z.fy - 18, fy: z.fy } : null; };
    const aim = T => { let i = 0; while (i < slots.length - 1 && T > slots[i].L1 + 0.06) i++; const A = pos(slots[i]), P = i ? pos(slots[i - 1]) : A; if (!A || !P) return A || P; const k = i ? smooth(clamp((T - slots[i - 1].L1 - 0.06) / (slots[i].L0 - 0.14 - slots[i - 1].L1), 0, 1)) : 1; return { x: lerp(P.x, A.x, k), y: lerp(P.y, A.y, k), fy: lerp(P.fy, A.fy, k) }; };
    if (due('jet', G0)) {
      const o = { v: av, pose, to: aim, P: B.map(b => b.L), T1: E.L + 0.3, die: 0.6, sp: 820, R0: 8, R1: 40, on: 150, lift: 26, curl: 16, big: true, t0: G0, life: E.L + 1 - G0, seed: sd(2) }, F = [];
      slots.forEach((sl, k) => { const z = pos(sl); if (z) for (let x = -120; x <= 74; x += 4) { const n = bzNoise(x / 15, k * 7, sd(3)); F.push([z.x + x, z.fy + 1 + (bzNoise(x / 24, k * 5 + 2, sd(3)) - 0.5) * 12, sl.L0 + 0.1 + (74 - x) / 420, (3 + 8 * n) * Math.min(1, (x + 126) / 40, (80 - x) / 30)]); } });
      Fx.kind('drField', { L: F, T1: E.L + 0.5, t0: G0, life: E.L - G0 + 1.8, seed: sd(3) }); Fx.kind('drJetB', o); Fx.kind('drJet', Object.assign({}, o, { near: true, seed: sd(4) })); play('drBreath', G0, { dur: E.L - G0 + 0.5, big: true }); shake(G0, 3, 0.3);
    }
    for (let i = 0, T = G0; T < E.L + 0.3; i++, T += 0.08) if (due('l' + i, T)) { const z = aim(T), m = drMouthAt(av); light(m.x - 16, m.y, 120, T, 0.18, 0.3); if (z) light(z.x, z.y, 190, T, 0.18, 0.34); }
    B.forEach((b, i) => { const z = hit(b); if (z && live(i) && due('h' + i, b.L)) { play('drLick', b.L, { i: i % 3, big: true }); sparks(z.x, z.y, b.L, 9, 210, -0.8); shake(b.L, 2 + (i % 3) * 0.4, 0.16); } });
  }
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  drRake(S, t) { S.swish(t, { dur: 0.26, f0: 180, fp: 1200, f1: 260, q: 0.8, gain: 0.24, peak: 0.55 }); S.fire(t, { dur: 0.4, f0: 300, fp: 1900, f1: 300, gain: 0.12, attack: 0.04 }); },
  drHit(S, t, o = {}) { S.thump(t, { f0: 160, f1: 44, dur: 0.22, gain: 0.36 + 0.06 * (o.i || 0) }); S.burst(t, { dur: 0.04, f: 1500, q: 1, gain: 0.22 }); },
  drSlam(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.thump(t, { f0: 110, f1: 22, dur: o.big ? 0.9 : 0.5, gain: 0.6 * g }); S.burst(t, { dur: 0.07, f: 700, q: 0.8, gain: 0.3 * g }); S.debris(t + 0.04, o.big ? 44 : 22, o.big ? 1.1 : 0.6, 400, 2000, 0.07 * g); if (o.big) S.fire(t + 0.03, { dur: 1.1, f0: 200, fp: 1700, f1: 160, gain: 0.24, attack: 0.02 }); },
  drGlow(S, t, o = {}) { S.tone(t, 0.4, { type: 'triangle', f0: 70 + 22 * (o.i || 0), f1: 92 + 26 * (o.i || 0), gain: 0.13, attack: 0.12 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.07, attack: 0.15 }); },
  drBreath(S, t, o = {}) { const d = o.dur || 1.4, g = o.big ? 1.3 : 1; S.fire(t, { dur: d + 0.3, f0: 280, fp: 2600, f1: 220, gain: 0.3 * g, attack: 0.06, peak: 0.2, lick: 9 }); S.noise(t, d + 0.2, { filter: 'lowpass', f0: 520, f1: 260, gain: 0.26 * g, attack: 0.08 }); S.tone(t, d, { type: 'sawtooth', f0: 48, f1: 40, gain: 0.06 * g, attack: 0.1 }); },
  drLick(S, t, o = {}) { S.fire(t, { dur: 0.35, f0: 320, fp: 2800, f1: 300, gain: 0.18, attack: 0.01 }); S.thump(t, { f0: 130, f1: 50, dur: 0.16, gain: o.big ? 0.3 : 0.2 }); },
  drWing(S, t, o = {}) { const g = o.soft ? 0.6 : 1; S.noise(t, 0.5, { filter: 'lowpass', f0: 240, f1: 900, gain: 0.34 * g, attack: 0.07 }); S.thump(t + 0.05, { f0: 80, f1: 30, dur: 0.36, gain: 0.36 * g }); },
  drGone(S, t) { S.noise(t, 1, { filter: 'bandpass', f0: 420, f1: 160, gain: 0.07, attack: 0.3 }); },
  drDive(S, t) { S.swell(t, 0.44, { f0: 200, f1: 1500, gain: 0.2 }); S.noise(t, 0.44, { filter: 'bandpass', f0: 300, f1: 1800, gain: 0.2, attack: 0.38 }); },
  drInhale(S, t) { S.noise(t, 1.5, { filter: 'bandpass', f0: 260, f1: 2400, gain: 0.2, attack: 1.1 }); S.tone(t, 1.5, { type: 'triangle', f0: 44, f1: 110, gain: 0.1, attack: 0.9 }); },
});
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.dragon = NUM_STYLE.pilgrim;
