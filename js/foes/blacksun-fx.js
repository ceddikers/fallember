'use strict';
// THE BLACK SUN'S ATTACKS, DRAWN (moves: blacksun-moves.js; body: blacksun.js). DRAFTS, 2026-12-12.
//
// Two things are his alone. Fire that flows: the other fires in the game rise; his is driven, streaming along the way it was
// breathed, tearing at its edges and only curling up once it slows (blkStream). And the swords: seven, each one a thing in
// the world. They leave the ring, fly, stand burning in the ground where they struck, and come back when he calls them.

// ---------------------------------------------------------------- the poses
{
  const P = blkPose, G = { adv: 1, a: -4, b: -16, c: 26, look: 2, nS: 26, nE: 16, fS: 24, fE: 10 };
  const S = { a: -10, b: -20, c: 10, look: 4, rf: 1, ra: 32, rh: 1.6, rr: 1.3, ry: -8, heat: 1.15, nS: -16, nE: -14, nC: 1, fS: -20, fE: -8, fC: 1, tA: 8 };
  const HB = { a: 20, b: 34, c: 6, look: -10, jaw: 30, rk: 1, rh: 2, rr: 1.15, heat: 1.6, glow: 1, climb: 1, nS: 20, nE: 8, nC: 1, fS: 14, fC: 1, tA: 12 };
  Object.assign(BLK_POSES, {
    // gliding: the body runs in a wave behind the head
    blkGl0: P({ a: 4, b: -12, c: 22, look: 2, swim: 0.7, nS: 20, nE: 10 }), blkGl: P(Object.assign({ swim: 0.8, walked: 95 }, G)), blkGlB: P(Object.assign({ swim: 0.7 }, G, { adv: 0, walked: 0 })), blkUp: P({ adv: 1, walked: 95, a: 6, b: 10, c: 8 }),
    // Black Fangs: the coil, the strike, the hook back up, the fall
    blkF1w: P({ adv: 1, walked: 95, a: -32, b: -32, c: 44, look: 8, jaw: 8, nS: -62, nE: -36, nC: 1, fS: -44, fE: -20, fC: 1, tA: 14, rr: 1.08, rx: -6, heat: 1.2 }),
    blkF1o: P({ adv: 1, walked: 95, a: 40, b: 36, c: 2, look: -12, jaw: 40, nS: 4, nC: 1, fS: 4, fC: 1, tA: 20, tC: 8, x: 10, rx: -14, heat: 1.25 }),
    blkF1: P({ adv: 1, walked: 95, a: 44, b: 42, c: 4, look: -16, jaw: 2, nS: 8, nC: 0.6, fS: 8, fC: 0.6, tA: 22, tC: 10, x: 13, rx: -16, heat: 1.25 }),
    blkF1f: P({ adv: 1, walked: 95, a: 46, b: 50, c: 10, look: -8, jaw: 0, nS: 12, nE: 8, tA: 16, tC: 4, x: 13, rx: -8, heat: 1.2 }),
    blkF2w: P({ adv: 1, walked: 95, a: 44, b: 72, c: 34, look: 4, jaw: 4, nS: 18, nE: 14, nC: 0.4, fS: 14, tA: 10, x: 2, rx: 2, ry: 8, heat: 1.2 }),
    blkF2: P({ adv: 1, walked: 95, a: 42, b: 14, c: -24, look: -44, jaw: 30, nS: -18, nE: -18, nC: 1, fS: -24, fC: 1, tA: 24, tC: -8, x: 14, rx: -12, ry: 6, heat: 1.25 }),
    blkF2f: P({ adv: 1, walked: 95, a: 30, b: -16, c: -24, look: -52, jaw: 20, nS: -34, nE: -26, nC: 1, fS: -34, fE: -10, fC: 1, tA: 20, tC: -14, x: 10, ry: -4, heat: 1.2 }),
    blkF3w: P({ adv: 1, walked: 95, a: -10, b: 24, c: 14, look: -2, jaw: 10, nS: -70, nE: -44, nC: 1, fS: -60, fE: -30, fC: 1, tA: -4, y: 0, x: -4, rr: 1.2, rh: 1.5, ry: -10, heat: 1.4 }),
    blkF3h: P({ adv: 1, walked: 95, a: -16, b: 16, c: 6, look: -6, jaw: 22, nS: -84, nE: -52, nC: 1, fS: -74, fE: -38, fC: 1, tA: -6, x: -9, rr: 1.25, rh: 1.6, ry: -14, heat: 1.5 }),
    blkF3: P({ adv: 1, walked: 95, a: 56, b: 58, c: 14, look: -34, jaw: 12, nS: 10, nE: 4, nC: 1, fS: 12, fE: 2, fC: 1, tA: 34, tC: 22, x: 16, rx: -10, ry: 2, rh: 1.4, heat: 1.5 }),
    blkF3f: P({ adv: 1, walked: 95, a: 58, b: 60, c: 18, look: -30, jaw: 2, nS: 14, nE: 6, nC: 0.5, fS: 14, tA: 6, tC: 2, x: 16, rx: -2, ry: 12, heat: 1.2 }),
    // Cinder Breath: the glow climbs, then the jaw goes down almost to the floor
    blkB1: P({ a: -6, b: -8, c: 8, look: 8, glow: 0.8, climb: 0.05, heat: 1.1, nC: 0.3 }), blkB2: P({ a: -10, b: -14, c: 12, look: 8, glow: 0.95, climb: 0.36, heat: 1.1, nC: 0.5, tA: 4 }), blkB3: P({ a: -16, b: -20, c: 16, look: 10, glow: 1, climb: 0.68, heat: 1.15, nS: -16, nC: 0.8, fS: -12, tA: 8, rr: 1.08 }),
    blkB4: P({ a: -24, b: -26, c: 22, look: 10, glow: 1.1, climb: 1, heat: 1.2, jaw: 5, nS: -34, nE: -20, nC: 1, fS: -28, fC: 1, tA: 12, rr: 1.15, rh: 1.3 }),
    blkBl: P({ a: 38, b: 62, c: 14, look: -52, jaw: 30, glow: 1, climb: 1, heat: 1.3, nS: 12, nC: 1, fS: 12, fC: 1, tA: 18, x: 4, rx: -10, rh: 1.3 }), blkBlP: P({ a: 40, b: 64, c: 14, look: -53, jaw: 36, glow: 1.15, climb: 1, heat: 1.4, nS: 14, nC: 1, fS: 14, fC: 1, tA: 22, tC: 6, x: 9, rx: -13, rh: 1.45 }),
    blkBEnd: P({ a: 16, b: 30, c: 8, look: -8, jaw: 6, glow: 0.3, climb: 1, heat: 0.9, tA: 4 }),
    // Dead Men's Swords: he draws himself up, they all turn to point; a flick of the head for each one
    blkS1: P({ a: -6, b: -4, c: 14, look: 6, rr: 0.86, rh: 0.8, rs: -10, heat: 1.1 }), blkS2: P(Object.assign({}, S, { rf: 0.1, rs: 26 })), blkS3: P(S), blkSt: P(Object.assign({}, S, { a: 2, b: 2, c: 20, look: 10, jaw: 14, rx: 7, tA: 14, heat: 1.35 })),
    blkS4: P({ a: -18, b: -10, c: -22, look: -34, jaw: 8, rh: 1.4, rr: 1.15, ry: -10, nS: -66, nE: -50, nC: 1, fS: -56, fE: -36, fC: 1, tA: 4, heat: 1.3 }), blkS5: P({ a: 20, b: 26, c: 12, look: -6, jaw: 24, rh: 1.2, rr: 0.9, rx: 4, nS: 24, nE: 10, nC: 0.2, fS: 20, fE: 8, fC: 0.2, tA: 22, tC: 10, heat: 1.35 }),
    blkS6: P({ a: -8, b: -12, c: 8, look: 0, rh: 1.5, rr: 1.1, nS: -30, nE: -30, nC: 1, fS: -26, fE: -20, fC: 1, heat: 1 }),
    // Hundred-Year Flame: the breath in, the ring before his mouth, and through it
    blkH1: P({ a: -10, b: -12, c: 2, look: -8, jaw: 14, heat: 1.2, glow: 0.4, rr: 1.1, rh: 1.2, nS: -12, nC: 0.6, fC: 0.6 }), blkH2: P({ a: -22, b: -30, c: 12, look: -4, jaw: 22, heat: 1.6, glow: 1, climb: 0.8, rk: 1, rh: 1.6, rr: 1.2, nS: -40, nE: -24, nC: 1, fS: -34, fE: -14, fC: 1, tA: 14, tC: 6 }),
    blkHB: P(HB), blkHM: P(Object.assign({}, HB, { a: 23, b: 38, c: 8, look: -13, x: 2 })), blkHE: P(Object.assign({}, HB, { a: 26, b: 44, c: 10, look: -16, x: 4 })),
    blkHx: P({ a: 22, b: 40, c: 12, look: -6, jaw: 12, rk: 0.5, rh: 0.9, heat: 0.8, glow: 0.2, climb: 1, tA: 2 }), blkHx2: P({ a: 14, b: 34, c: 16, look: 2, jaw: 5, rh: 0.5, rr: 0.9, heat: 0.55, eye: 0.6 }),
  });
}
// (ART.blackSun.state, what moves him moment by moment, is in blacksun2.js)
// Each sword thrown, in the order they go: the blow it is for, when it leaves, lands, is pulled out and gets home. The broken
// ones are already missing from the front of the order; one blocked perfectly breaks where it lands and never comes home, and
// the ones that do come home fill the ring from its great sword down.
function blkWhen(a) {
  const B = a.blows, E = B[B.length - 1].L, W = [], b0 = a.blk0 == null ? (a.blk0 = (a.actor.mem.broke || 0) - B.reduce((n, b) => n + (b.snap || 0), 0)) : a.blk0;
  B.forEach((b, j) => { if (b.def.big) for (let k = 0; k < Math.min(4, 7 - b0 - j); k++) W.push({ b, k, big: true, out: b.L - 1.12 + k * 0.09, L: b.L - 0.09 + k * 0.03, snap: k < (b.snap || 0) }); else W.push({ b, k: j, out: b.L - 0.34, L: b.L, snap: !!b.snap }); });
  W.forEach((w, i) => { w.i = BLK_ORDER[b0 + i]; }); let z = 0, n = b0 + W.length;
  for (let i = W.length - 1; i >= 0; i--) { const w = W[i]; if (w.snap) { w.up = w.home = 1e9; continue; } w.up = E + 0.95 + z * 0.07; w.home = w.up + 0.52; w.hi = BLK_ORDER[--n]; z++; }
  W.b0 = b0; return W;
}

// ---------------------------------------------------------------- fire that flows
const BLK_FIRE = ['#6a1606', '#b8340a', '#f06a18', '#ffa83a', '#ffe08c', '#fffbe8'], BLK_WHITE = ['#8a2408', '#e85c12', '#ffa030', '#ffd468', '#fff2c0', '#ffffff'];
const blkHexes = C => C.map(h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }), BLK_FIRE32 = blkHexes(BLK_FIRE), BLK_WHITE32 = blkHexes(BLK_WHITE);
// One body of fire along a way: P is a list of [x, y, r, heat, s], close together, s the distance along it (art px). Its
// pattern runs along s, so it streams the way it was breathed. o: t, seed, v (art px a second), cut 0..1 (burning out), pal,
// floor (nothing under it), curl (art px it licks up where it is slow).
const BLKS = { n: 0, cv: null };
function blkStream(q, P, o) {
  if (P.length < 2) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const up = o.curl || 0;
  for (const [x, y, r] of P) { if (r <= 0) continue; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r - up); y1 = Math.max(y1, y + r); }
  x0 = Math.max(-40, Math.floor(x0) - 2) & ~1; x1 = Math.min(AW + 40, Math.ceil(x1) + 2); y0 = Math.max(-40, Math.floor(y0) - 2) & ~1; y1 = Math.min(o.floor == null ? AH + 10 : o.floor, Math.ceil(y1) + 2);
  const w = (x1 - x0 + 2) >> 1, h = (y1 - y0 + 2) >> 1; if (!(w > 1 && h > 1)) return;          // (worked out on cells of 2 x 2, drawn at every pixel)
  const n = w * h; if (BLKS.n < n) { BLKS.n = n; BLKS.F = new Float32Array(n); BLKS.A = new Float32Array(n); BLKS.D = new Float32Array(n); } const { F, A, D } = BLKS; F.fill(0, 0, n);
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
  const W = w * 2, H = h * 2; if (!BLKS.cv || BLKS.cv.width < W || BLKS.cv.height < H) { BLKS.cv = document.createElement('canvas'); BLKS.cv.width = Math.max(W, 420); BLKS.cv.height = Math.max(H, 220); BLKS.cx = BLKS.cv.getContext('2d'); }
  const im = BLKS.cx.createImageData(W, H), px = new Uint32Array(im.data.buffer), C = o.pal || BLK_FIRE32, T = o.t * (o.v || 260), sd = o.seed || 1, cut = (o.cut || 0) * 1.15;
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
  BLKS.cx.putImageData(im, 0, 0); q.globalAlpha = 1; q.drawImage(BLKS.cv, 0, 0, W, H, x0, y0, W, H);
}
// points along a bent way from M (setting out along m, a unit vector) to E, then on past it along the floor for `on` px
function blkWay(M, m, E, on) {
  const far = Math.hypot(E.x - M.x, E.y - M.y), k = far * 0.45, Q = { x: M.x + m.x * k, y: M.y + m.y * k }, n = Math.max(6, Math.ceil(far / 3.5)), P = []; let s = 0, l = null;
  for (let i = 0; i <= n; i++) { const f = i / n, g = 1 - f, x = g * g * M.x + 2 * f * g * Q.x + f * f * E.x, y = g * g * M.y + 2 * f * g * Q.y + f * f * E.y; if (l) s += Math.hypot(x - l.x, y - l.y); P.push({ x, y, s }); l = { x, y }; }
  const p = P[P.length - 2], L = Math.hypot(l.x - p.x, l.y - p.y) || 1, ux = (l.x - p.x) / L, uy = (l.y - p.y) / L;
  for (let i = 3.5; i < on; i += 3.5) P.push({ x: l.x + ux * i, y: l.y + uy * i * Math.max(0, 1 - i / 40), s: s + i });
  return P;
}
// where his breath leaves him on the stage, and which way it points: his mouth, or the ring when it stands before it
function blkMouthAt(v, pose) {
  const p = pose || v.p, J = blkJoints(p), dir = v.u.side === 'enemy' ? -1 : 1, k = clamp((p.rk || 0) * 2 - 1, 0, 1), y = v.y + (v.lift || 0);
  return { x: v.x + dir * lerp(J.mouth.x, J.ring.x, k), y: y + lerp(J.mouth.y, J.ring.y, k), m: { x: dir * Math.cos(J.md), y: Math.sin(J.md) } };
}

// the breath. e.v his picture; e.to(T) where it is aimed; e.P when the pulses land; e.T1 when he shuts his mouth; R0, R1 how
// thick at his teeth and at the end; on: how far past; big: the Hundred-Year Flame. near: only what is in front of them
FX_KINDS.blkJet = (q, e, u, dt, t) => {
  const T = e.t0 + dt, E = e.to(T); if (!E) return;
  const M = blkMouthAt(e.v, T < e.T1 && e.pose ? e.pose(T) : null), out = clamp((T - e.T1) / e.die, 0, 1), P = blkWay(M, M.m, E, e.on), tot = P[P.length - 1].s, head = e.sp * dt, tail = T > e.T1 ? (T - e.T1) * e.sp * 1.1 : 0, S = [];
  let pl = 0; for (const L of e.P) pl = Math.max(pl, T < L ? 1 - clamp((L - T) / 0.1, 0, 1) : 1 - clamp((T - L) / 0.24, 0, 1));
  for (const p of P) {
    if (p.s > head || p.s < tail) continue; const f = p.s / tot, tip = clamp((head - p.s) / 26, 0, 1), far = clamp((p.s - tot + e.on) / e.on, 0, 1), wob = Math.sin(p.s / 17 - T * 15) * 2.4 * f;
    let sw = 0; for (const L of e.P) { const z = (p.s - (tot - e.on) - (T - L) * e.sp * 0.8) / 34; sw += Math.exp(-z * z); }          // (a swell runs down it with each pulse)
    const r = lerp(e.R0, e.R1, Math.pow(f, 0.75)) * (0.62 + 0.38 * tip) * (1 + 0.28 * Math.min(1, sw) + 0.06 * Math.sin(p.s / 9 - T * 22)) * (1 - far * 0.45);
    S.push([p.x, p.y + wob + (e.near ? r * 0.55 : 0) - far * e.lift, e.near ? r * 0.6 : r, ((e.big ? 0.9 : 1.08) - 0.14 * f - far * 0.34 + 0.14 * pl) * (e.near ? 0.86 : 1), p.s]);
  }
  blkStream(q, e.near ? S.filter(s => s[4] > tot - e.on - 46) : S, { t, seed: e.seed, v: e.sp * 0.75, cut: out * 0.9 + (e.near ? 0.12 : 0), pal: e.big ? BLK_WHITE32 : BLK_FIRE32, floor: Math.round(Math.max(E.fy + (e.near ? 11 : 8), M.y + 19)), curl: e.curl || 8 });
};
FX_KINDS.blkJetB = FX_KINDS.blkJet;
// a line of it left burning on the ground: from (x0, y0) to (x1, y1), caught from one end to the other, dying the same way
FX_KINDS.blkLine = (q, e, u, dt, t) => {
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
FX_KINDS.blkRake = (q, e, u, dt, t) => {
  const T = e.t0 + dt, C = e.C || (e.C = [[], [], []]), end = Math.min(T, e.T1); if (e.lt == null) e.lt = e.t0 - 0.001;
  while (e.lt < end) { e.lt = Math.min(e.lt + 0.008, end); for (let i = 0; i < 3; i++) { const p = e.at(e.lt, i), l = C[i][C[i].length - 1]; if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 1.2) C[i].push({ x: p.x, y: p.y, t: e.lt }); } }
  for (let i = 0; i < 3; i++) {
    const S = C[i], n = S.length, Q = []; if (n < 3) continue; let s = 0;
    for (let j = 1; j < n; j++) {
      const a = S[j - 1], b = S[j], l = Math.hypot(b.x - a.x, b.y - a.y), m = Math.ceil(l / 1.5);
      for (let k = 0; k < m; k++) { const f = k / m, g = (j - 1 + f) / (n - 1), age = clamp((T - lerp(a.t, b.t, f)) / e.tail, 0, 1); s += l / m; if (age < 1) Q.push([lerp(a.x, b.x, f), lerp(a.y, b.y, f), (e.w || 5) * Math.pow(Math.sin(Math.PI * clamp(g * 0.85 + 0.12, 0, 1)), 0.7) * (1 - age * 0.75) * (i === 1 ? 1.15 : 0.9), 1.02 - age * 0.75, s]); }
    }
    blkStream(q, Q, { t, seed: e.seed + i * 3, v: 60, cut: 0.06 + clamp((T - e.T1) / e.tail, 0, 1) * 0.5, pal: BLK_FIRE32 });
  }
};
// the ground where it comes down: broken in a ring, the plates thrown up and fallen back, fire in the gaps
FX_KINDS.blkCrater = (q, e, u, dt, t) => {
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
FX_KINDS.blkWave = (q, e, u, dt, t) => {
  const R = e.R * (0.5 + 0.6 * easeOut(u)), n = Math.max(30, Math.ceil(R * TAU / 7)), B = [], F = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * TAU, y = Math.sin(a) * R * 0.34, h = (8 + e.R * 0.05 + 15 * bzNoise(i / 2.6, 4, e.seed) * bzNoise(i / 7, 9, e.seed)) * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.16)); if (e.back ? y > 0 : y <= 0) continue;
    const X = e.x + Math.cos(a) * R, Y = e.y + y; B.push([X, Y - h * 0.45, h], [X - Math.cos(a) * h * 0.8, Y - h * 0.9, h * 0.8]); if (u < 0.5) F.push([X - Math.cos(a) * 5, Y - 2, h * 0.75 * (1 - u * 1.4), 1 - u * 1.3]);
  }
  pgSmoke(q, B, { t, seed: e.seed, cut: clamp(u * 1.3 - 0.3, 0, 1) * 0.95, T: ['#b08a72', '#7e5e4e', '#553c33', '#382621', '#241815', '#150f0e'] });
  if (F.length) bzBlaze(q, F, { t, seed: e.seed, lick: 7, cut: u * 0.8 });
};
FX_KINDS.blkWaveB = FX_KINDS.blkWave;
// the air drawn into its throat: long bent threads of ash and light off the whole field, faster as they near
FX_KINDS.blkInhale = (q, e, u, dt) => {
  const M = blkMouthAt(e.v), on = Math.min(1, dt / 0.3) * clamp((e.life - dt) / 0.2, 0, 1);
  for (let i = 0; i < 34; i++) {
    const z = j => hash2(i, j, e.seed), ph = dt / (0.55 + 0.5 * z(1)) + z(2), k = ph % 1, c = Math.floor(ph), r0 = 90 + 170 * hash2(i, c, 7), a = Math.PI + (hash2(i, c, 8) - 0.5) * 2.5, tw = (hash2(i, c, 9) - 0.5) * 1.5;
    if (hash2(i, c, 3) > on) continue; const hot = z(5) < 0.45, n = 5 + 12 * k;
    for (let j = 0; j < n; j++) { const f = k - j * 0.012; if (f < 0.02) break; const g = f * f, an = a + tw * (1 - g), r = r0 * (1 - g); q.fillStyle = hot ? (f > 0.8 ? '#fff2c0' : f > 0.5 ? '#ffb040' : '#c8501a') : f > 0.6 ? '#b89a88' : '#6e5a52'; q.fillRect(Math.round(M.x + Math.cos(an) * r), Math.round(M.y + Math.sin(an) * r * 0.62), f > 0.75 && hot ? 2 : 1, 1); }
  }
};
// the ground it breathed over, still alight from the back of the field to the front. e.L: [x, y, when it caught, r]
FX_KINDS.blkField = (q, e, u, dt, t) => {
  const S = [], T = e.t0 + dt;
  for (let i = 0; i < e.L.length; i++) { const [x, y, at, r] = e.L[i], k = clamp((T - at) / 0.2, 0, 1) * (1 - clamp((T - e.T1 - hash2(i, 1, e.seed) * 0.5) / 0.7, 0, 1)); if (k > 0.05) S.push([x, y - 2, r * k * (0.75 + 0.4 * bzNoise(i / 2, t * 2.4, e.seed)), 0.98 * k]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 12 });
};
for (const k of ['blkJetB', 'blkLine', 'blkCrater', 'blkWaveB', 'blkField']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the swords
const BLK_STEEL = ['#15161d', '#2c2f3a', '#50566a', '#8a92a6', '#cdd4e0'], BLK_HOTS = ['#8a2408', '#e85c12', '#ffa030', '#ffe08c', '#ffffff'];
// one of them loose in the world: its hilt end at (x, y), pointing along an (radians). hot 0..1 how far it glows from its
// point up; floor: nothing of it below that line (it is in the ground)
function blkBlade(q, x, y, an, len, w, hot = 0, floor = 1e9) {
  const c = Math.cos(an), s = Math.sin(an), g = 8, ex = x + c * len, ey = y + s * len, X0 = Math.floor(Math.min(x, ex) - 8), X1 = Math.ceil(Math.max(x, ex) + 8), Y0 = Math.floor(Math.min(y, ey) - 8), Y1 = Math.min(floor, Math.ceil(Math.max(y, ey) + 8));
  const at = (X, Y) => {
    const u = (X + 0.5 - x) * c + (Y + 0.5 - y) * s, v = -(X + 0.5 - x) * s + (Y + 0.5 - y) * c, av = Math.abs(v); if (u < -1 || u > len) return null;
    if (u < g - 1) return av < 1 ? (u < 0.5 ? '#a88a68' : '#2c2830') : null; if (u < g + 1) return av < w + 3.2 ? (v < 0 ? '#a88a68' : '#6e5440') : null;
    const ww = u > len - w * 2.4 ? (len - u) / 2.4 : w; if (av > ww) return null; const h = hot * 1.5 - (len - u) / len; const C = h > 0 ? BLK_HOTS : BLK_STEEL;
    return av < 0.6 && w > 2.2 ? C[1] : v < 0 ? C[4] : C[2];
  };
  for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { let k = at(X, Y); if (!k) { if (Y < floor && (at(X - 1, Y) || at(X + 1, Y) || at(X, Y - 1) || at(X, Y + 1))) k = '#080507'; else continue; } q.fillStyle = k; q.fillRect(X, Y, 1, 1); }
}
const blkTurn = (a, b, k) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };
// where sword w is at time T (hilt end, angle, heat), and whether it stands in the ground
function blkFly(e, T) {
  const { w, dir } = e, S = BLK_SW[w.i], out = e.from(w.out), hit = e.to(), l = S.l; if (!hit) return null;
  const tip = (x, y, an) => ({ x: x - Math.cos(an) * l, y: y - Math.sin(an) * l, an }), gx = hit.x + dir * (w.big ? [-30, 27, -16, 13][w.k] : 24), gy = hit.fy + (w.big ? [1, 2, -6, -7][w.k] : -2), sa = Math.PI / 2 + (w.big ? [0.2, -0.24, 0.1, 0][w.k] * dir : -0.52 * dir), G = tip(gx, gy + l * 0.3, sa);
  if (T < w.L) {
    if (!w.big) {          // (back along itself a little, as if drawn, then straight at them)
      const aim = Math.atan2(hit.y - out.y, hit.x - out.x), dt = T - w.out, pull = smooth(clamp(dt / 0.1, 0, 1)), k = Math.pow(clamp((dt - 0.1) / (w.L - w.out - 0.1), 0, 1), 1.35), an = blkTurn(out.a, aim, pull), E = tip(hit.x, hit.y, aim), bx = out.x - Math.cos(aim) * 11 * pull, by = out.y - Math.sin(aim) * 11 * pull; return { x: lerp(bx, E.x, k), y: lerp(by, E.y, k), an, hot: 0.25 + 0.75 * k, sp: k };
    }
    // (up over them, swinging round until the point hangs down; then all four drop)
    const D = w.L - 0.2, k = smooth(clamp((T - w.out) / (D - 0.22 - w.out), 0, 1)), hx = hit.x + dir * [-30, 26, -11, 8][w.k], hy = hit.fy - 104 - [0, 5, 12, 16][w.k], an = blkTurn(out.a, sa, smooth(clamp((T - w.out - 0.1) / 0.5, 0, 1))), H = tip(hx, hy + l, an), lift = Math.sin(Math.PI * k) * 30;
    if (T < D) return { x: lerp(out.x, H.x, k), y: lerp(out.y, H.y, k) - lift - 7 * clamp((T - D + 0.16) / 0.16, 0, 1), an, hot: 0.3 + 0.5 * k, sp: 0 };
    const f = Math.pow((T - D) / 0.2, 2); return { x: lerp(H.x, G.x, f), y: lerp(H.y - 7, G.y, f), an: sa, hot: 1, sp: f };
  }
  const sink = clamp((T - w.L) / 0.05, 0, 1), E = w.big ? G : tip(hit.x, hit.y, Math.atan2(hit.y - out.y, hit.x - out.x)), shk = Math.sin((T - w.L) * 62) * 0.13 * Math.exp(-(T - w.L) * 7);
  if (T < w.up) { const ang = blkTurn(w.big ? sa : E.an, sa, sink) + shk, z = tip(gx, gy + l * 0.3, ang); return { x: lerp(E.x, z.x, sink), y: lerp(E.y, z.y, sink), an: ang, hot: 0.75 * Math.exp(-(T - w.L) * 0.9) + 0.45 * clamp((T - w.up + 0.35) / 0.35, 0, 1) * (1 + 0.3 * Math.sin(T * 50)), stuck: gy }; }
  // (called home: wrenched straight up out of the ground, then round and back into its place)
  const k = clamp((T - w.up) / (w.home - w.up), 0, 1), r = easeOut(clamp(k / 0.3, 0, 1)), f = smooth(clamp((k - 0.22) / 0.78, 0, 1)), Z = (e.home || e.from)(T), ux = G.x - Math.cos(sa) * 26 * r, uy = G.y - Math.sin(sa) * 26 * r, an = blkTurn(sa, Z.a, f);
  return { x: lerp(ux, Z.x, f), y: lerp(uy, Z.y, f) - Math.sin(Math.PI * f) * 34, an, hot: 0.5 + 0.3 * (1 - f), sp: 0.5 * Math.sin(Math.PI * f), stuck: k < 0.12 ? gy : null };
}
FX_KINDS.blkFlySword = (q, e, u, dt, t) => {
  const T = e.t0 + dt, w = blkWhen(e.a)[e.j], S = BLK_SW[w.i]; e.w = w; if (T < w.out || T >= w.home || (w.snap && T > w.L + 0.03)) return; const b = blkFly(e, T); if (!b) return;
  // (the fire it trails: the way it has just come)
  const P = []; let s = 0, l = null; for (let j = 0; j < 14; j++) { const z = T - j * 0.011; if (z < w.out + 0.06) break; const c = blkFly(e, z); if (!c || (c.sp || 0) < 0.04) break; const x = c.x + Math.cos(c.an) * S.l * 0.62, y = c.y + Math.sin(c.an) * S.l * 0.62; if (l) { const d = Math.hypot(x - l.x, y - l.y), n = Math.ceil(d / 3); for (let i = 1; i <= n; i++) { s += d / n; P.push([lerp(l.x, x, i / n), lerp(l.y, y, i / n), (w.big ? 7 : 6) * (1 - (j - 1 + i / n) / 14), 1.15 - (j - 1 + i / n) / 14 * 0.7, -s]); } } l = { x, y }; }
  if (P.length > 2) blkStream(q, P, { t, seed: e.seed, v: -90, curl: 4, pal: BLK_FIRE32 });
  const fl = b.stuck != null ? Math.round(b.stuck) : 1e9; blkBlade(q, b.x, b.y, b.an, S.l, S.w, b.hot, fl);
  if (b.stuck != null) { const k = clamp((T - w.L) / 0.12, 0, 1) * clamp((w.up + 0.1 - T) / 0.4, 0, 1), gx = b.x + Math.cos(b.an) * S.l * 0.7, B = []; for (let i = -3; i <= 3; i++) B.push([gx + i * 3.4, b.stuck - 1, (w.big ? 4.6 : 4) * (1 - Math.abs(i) * 0.2) * k, 1 * k]); if (k > 0.1) bzBlaze(q, B, { t, seed: e.seed, lick: 6 }); }
};
// the place in the ground where the four come down: a star of cuts with fire in them
FX_KINDS.blkStar = (q, e, u, dt, t) => {
  const go = easeOut(clamp(dt / 0.12, 0, 1)), die = clamp((dt - e.life + 0.7) / 0.7, 0, 1), S = [];
  for (let i = 0; i < 9; i++) { const a = (i + 0.35 * hash2(i, 1, e.seed)) / 9 * TAU, L = e.R * (0.55 + 0.6 * hash2(i, 2, e.seed)) * go, J = pgJag(e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L * 0.36, 3, e.seed + i); J.forEach((p, j) => { const f = j / J.length; q.fillStyle = '#140907'; q.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 1); S.push([p.x, p.y - 1, (4.5 - 3 * f) * (1 - die), 1.1 * (1 - die) - f * 0.3]); }); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 7, cut: die * 0.7 });
};
FX_FLOOR.add('blkStar');

// ---------------------------------------------------------------- the moves
ART.blackSun.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; if (blkFx2(V, a, t, due, dir, av)) return; if (!a.blows.length) return;
  const pose = T => { const p = Object.assign({}, poseAt(actionKeys(a), BLK_POSES, 'idle', V.dispTime ? V.dispTime(a, T) : T)); p.beat = T; blkLive(a.actor, p, T, a); return p; };          // (his own pose at that moment: the floor's effects are drawn before he is)
  const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, T - t, o), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; };
  const light = (x, y, r, t0, life, al = 0.45) => V.lights.push({ x, y, r, col: [255, 128, 48], a: al * 0.36, t0, life }), hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const sparks = (x, y, L, n, sp, dy) => Fx.sparks({ x, y, dx: dir, dy, n, speed: sp, t0: L, tones: ['#fff6d8', '#ffb040', '#e0500e'] });
  const wave = (x, y, R, t0, life, seed) => { for (const back of [true, false]) Fx.kind(back ? 'blkWaveB' : 'blkWave', { x, y, R, back, t0, life, seed }); };
  if (id === 'blkFangs') {
    // (his jaws at time T: their two tips and the middle of them, on the stage)
    const S = V.strikeAt(a), jaws = (T, i) => { const p = pose(T), J = blkJoints(p), up = dgOn(J.H, J.ha, 36, 6), lo = dgOn(J.H, J.ha + J.jaw * D2R, 34, 10), q = i === 0 ? up : i === 2 ? lo : dgPt((up.x + lo.x) / 2, (up.y + lo.y) / 2), k = p.adv || 0; return { x: lerp(a.actor.x, S.x, k) + dir * q.x, y: lerp(a.actor.y, S.y, k) + q.y }; };
    if (due('gl', T0 + 0.15)) { play('blkGlide', T0 + 0.15); for (let i = 0; i < 5; i++) Fx.dust({ x: lerp(a.actor.x, S.x, i / 5) - dir * 30, y: a.actor.y, dir: -dir, n: 4, t0: T0 + 0.25 + i * 0.15 }); }
    B.forEach((b, i) => {
      const L = b.L, c = hit(b), big = i === 2;
      if (due('hs' + i, L - [0.5, 0.3, 0.8][i])) play('blkHiss', L - [0.5, 0.3, 0.8][i], { i });
      if (due('sw' + i, L - 0.14)) { play('blkRake', L - 0.12, { i }); Fx.kind('blkRake', { at: jaws, t0: L - (big ? 0.2 : 0.12), T1: L + (i === 1 ? 0.12 : 0.04), tail: big ? 0.44 : 0.3, w: big ? 5.5 : 4, life: 0.8, seed: sd(i) }); }
      if (c && live(i) && due('h' + i, L)) { play('blkHit', L, { i }); if (i === 0) play('blkSnap', L); sparks(c.x, c.y, L, big ? 22 : 13, big ? 240 : 180, i === 1 ? -1.4 : -0.5); light(c.x, c.y, big ? 140 : 85, L, 0.3, 0.5); if (!big) shake(L, 2.4); }
      if (big && due('sl', L)) {
        const p = jaws(L, 1), x = p.x - dir * 14, y = S.y + 3; play('blkSlam', L); shake(L, 5.4, 0.4); Fx.kind('blkCrater', { x, y, R: 58, t0: L, life: 2.6, seed: sd(9) }); Fx.kind('pgRocks', { x, y, n: 17, sp: 120, dir: 0, t0: L, life: 1.5, seed: sd(10) }); wave(x, y, 84, L, 0.7, sd(12));
        for (let j = 0; j < 5; j++) { const an = (j + 0.3) / 5 * TAU; Fx.kind('blkLine', { x0: x + Math.cos(an) * 30, y0: y + Math.sin(an) * 11, x1: x + Math.cos(an) * (64 + 30 * hash2(j, 1, 4)), y1: y + Math.sin(an) * 25, r: 4, amp: 7, D: 0.14, lick: 7, t0: L + 0.04, life: 1.5 + 0.4 * hash2(j, 2, 4), seed: sd(j + 6) }); }
      }
    });
  }
  if (id === 'blkBreath') {
    [0.1, 0.5, 0.84].forEach((s, i) => { if (due('g' + i, T0 + s)) play('blkGlow', T0 + s, { i }); });
    const c = hit(B[0]), G0 = B[0].L - 0.24;
    if (c && due('jet', G0)) {
      const o = { v: av, pose, to: () => { const z = hit(B[0]); return z && { x: z.x - dir * 4, y: z.fy - 13, fy: z.fy }; }, P: B.map(b => b.L), T1: E.L + 0.2, die: 0.5, sp: 760, R0: 7, R1: 20, on: 62, lift: 14, curl: 13, t0: G0, life: E.L + 0.75 - G0, seed: sd(1) };
      Fx.kind('blkJetB', o); Fx.kind('blkJet', Object.assign({}, o, { near: true, seed: sd(2) })); play('blkBreath', G0, { dur: E.L - G0 + 0.3 });
    }
    for (let i = 0, T = G0; T < E.L + 0.2; i++, T += 0.09) if (due('l' + i, T)) { const m = blkMouthAt(av); light(lerp(m.x, c ? c.x : m.x, 0.35), c ? c.fy - 12 : m.y, 110, T, 0.2, 0.28); if (c) light(c.x, c.fy - 14, 90, T, 0.2, 0.3); }
    B.forEach((b, i) => { const z = hit(b); if (z && live(i) && due('h' + i, b.L)) { play('blkLick', b.L, { i }); sparks(z.x, z.y + 4, b.L, 7, 150, -1.1); shake(b.L, 1.3 + i * 0.3); } });
    if (c && !(av.p.y < -20) && due('ln', E.L)) Fx.kind('blkLine', { x0: blkMouthAt(av).x + dir * 4, y0: c.fy + (av.u.y - c.fy) * 0.3 + 3, x1: c.x - dir * 22, y1: c.fy + 3, r: 3.4, amp: 5, D: 0.1, lick: 6, t0: E.L, life: 1.7, seed: sd(5) });
  }
  if (id === 'blkSwords') {
    const W = blkWhen(a), from = i => T => { const p = pose(T), z = blkSword(blkJoints(p), p, i); return { x: av.u.x + dir * z.x, y: av.u.y + z.y, a: Math.atan2(Math.sin(z.a), Math.cos(z.a) * dir) }; };
    if (due('sp', T0 + 0.4)) play('blkRing', T0 + 0.4); if (due('tn', T0 + 1.2)) { play('blkPoint', T0 + 1.2); light(av.x, av.u.y - 110, 170, T0 + 1.2, 0.5, 0.4); }
    W.forEach((w, k) => {
      if (due('f' + k, w.out)) { const memo = {}, o = T => { const i = blkWhen(a)[k].i, z = Math.round(T * 120); return memo[z] || (memo[z] = from(i)(T)); }, h = T => from(blkWhen(a)[k].hi)(T); Fx.kind('blkFlySword', { w, a, j: k, dir, from: o, home: h, to: () => hit(w.b), t0: w.out, life: E.L + 2.2 - w.out, seed: sd(k + 20) }); play(w.big ? 'blkRise' : 'blkLoose', w.out, { i: w.k }); if (!w.big) light(av.x + dir * 20, av.u.y - 120, 90, w.out, 0.2, 0.35); }
      if (due('u' + k, w.up)) { const c = hit(w.b); play('blkPull', w.up, { i: k }); if (c) Fx.dust({ x: c.x + dir * 8, y: c.fy + 2, dir: k % 2 ? 1 : -1, n: 4, t0: w.up }); }
      if (due('b' + k, w.home)) play('blkHome', w.home, { i: 6 - k });
    });
    B.forEach((b, i) => {
      const c = hit(b), L = b.L; if (!c) return; if (b.def.big && due('dp', L - 0.28)) play('blkDive', L - 0.28);
      if (live(i) && due('h' + i, L)) { play('blkHit', L, { i: b.def.big ? 2 : 0 }); play('blkClang', L, { i }); sparks(c.x, c.y, L, b.def.big ? 26 : 13, b.def.big ? 260 : 190, -0.9); light(c.x, c.y, b.def.big ? 170 : 85, L, 0.35, 0.5); shake(L, b.def.big ? 5.5 : 2.2, b.def.big ? 0.4 : 0.14); }
      if (b.def.big && due('st', L)) { Fx.kind('blkStar', { x: c.x, y: c.fy + 3, R: 62, t0: L, life: 2, seed: sd(3) }); Fx.kind('pgRocks', { x: c.x, y: c.fy + 2, n: 14, sp: 130, dir: 0, t0: L, life: 1.4, seed: sd(4) }); wave(c.x, c.fy + 2, 74, L, 0.65, sd(5)); play('blkSlam', L); }
    });
  }
  if (id === 'blkFlame') {
    const G0 = B[0].L - 0.36, slots = []; B.forEach(b => { const s = b.def.slot; (slots[s] = slots[s] || { b, L0: b.L, L1: b.L }).L1 = b.L; });
    if (due('in', T0 + 0.35)) { play('blkInhale', T0 + 0.35); Fx.kind('blkInhale', { v: av, dir, t0: T0 + 0.35, life: 1.6, seed: sd(1) }); }
    if (due('rg', T0 + 0.9)) play('blkRing', T0 + 0.9);
    for (let i = 0; i < 3; i++) if (due('hb' + i, T0 + 0.6 + i * 0.4)) { light(av.x + dir * 20, av.u.y - 80, 90 + 40 * i, T0 + 0.6 + i * 0.4, 0.5, 0.25 + 0.1 * i); play('blkGlow', T0 + 0.6 + i * 0.4, { i }); }
    // (where it is aimed: on each of them while their three pulses land, and slowly across from one to the next)
    const pos = s => { const z = hit(s.b); return z ? { x: z.x, y: z.fy - 18, fy: z.fy } : null; };
    const aim = T => { let i = 0; while (i < slots.length - 1 && T > slots[i].L1 + 0.06) i++; const A = pos(slots[i]), P = i ? pos(slots[i - 1]) : A; if (!A || !P) return A || P; const k = i ? smooth(clamp((T - slots[i - 1].L1 - 0.06) / (slots[i].L0 - 0.14 - slots[i - 1].L1), 0, 1)) : 1; return { x: lerp(P.x, A.x, k), y: lerp(P.y, A.y, k), fy: lerp(P.fy, A.fy, k) }; };
    if (due('jet', G0)) {
      const o = { v: av, pose, to: aim, P: B.map(b => b.L), T1: E.L + 0.3, die: 0.6, sp: 820, R0: 15, R1: 42, on: 150, lift: 26, curl: 16, big: true, t0: G0, life: E.L + 1 - G0, seed: sd(2) }, F = [];
      slots.forEach((sl, k) => { const z = pos(sl); if (z) for (let x = -120; x <= 74; x += 4) { const n = bzNoise(x / 15, k * 7, sd(3)); F.push([z.x + x, z.fy + 1 + (bzNoise(x / 24, k * 5 + 2, sd(3)) - 0.5) * 12, sl.L0 + 0.1 + (74 - x) / 420, (3 + 8 * n) * Math.min(1, (x + 126) / 40, (80 - x) / 30)]); } });
      Fx.kind('blkField', { L: F, T1: E.L + 0.5, t0: G0, life: E.L - G0 + 1.8, seed: sd(3) }); Fx.kind('blkJetB', o); Fx.kind('blkJet', Object.assign({}, o, { near: true, seed: sd(4) })); play('blkBreath', G0, { dur: E.L - G0 + 0.5, big: true }); shake(G0, 3, 0.3);
    }
    for (let i = 0, T = G0; T < E.L + 0.3; i++, T += 0.08) if (due('l' + i, T)) { const z = aim(T), m = blkMouthAt(av); light(m.x + dir * 16, m.y, 120, T, 0.18, 0.3); if (z) light(z.x, z.y, 190, T, 0.18, 0.34); }
    B.forEach((b, i) => { const z = hit(b); if (z && live(i) && due('h' + i, b.L)) { play('blkLick', b.L, { i: i % 3, big: true }); sparks(z.x, z.y, b.L, 9, 210, -0.8); shake(b.L, 2 + (i % 3) * 0.4, 0.16); } });
  }
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  blkRake(S, t) { S.swish(t, { dur: 0.26, f0: 180, fp: 1200, f1: 260, q: 0.8, gain: 0.24, peak: 0.55 }); S.fire(t, { dur: 0.4, f0: 300, fp: 1900, f1: 300, gain: 0.12, attack: 0.04 }); },
  blkHit(S, t, o = {}) { S.thump(t, { f0: 160, f1: 44, dur: 0.22, gain: 0.36 + 0.06 * (o.i || 0) }); S.burst(t, { dur: 0.04, f: 1500, q: 1, gain: 0.22 }); },
  blkSlam(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.thump(t, { f0: 110, f1: 22, dur: o.big ? 0.9 : 0.5, gain: 0.6 * g }); S.burst(t, { dur: 0.07, f: 700, q: 0.8, gain: 0.3 * g }); S.debris(t + 0.04, o.big ? 44 : 22, o.big ? 1.1 : 0.6, 400, 2000, 0.07 * g); if (o.big) S.fire(t + 0.03, { dur: 1.1, f0: 200, fp: 1700, f1: 160, gain: 0.24, attack: 0.02 }); },
  blkGlow(S, t, o = {}) { S.tone(t, 0.4, { type: 'triangle', f0: 70 + 22 * (o.i || 0), f1: 92 + 26 * (o.i || 0), gain: 0.13, attack: 0.12 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.07, attack: 0.15 }); },
  blkBreath(S, t, o = {}) { const d = o.dur || 1.4, g = o.big ? 1.3 : 1; S.fire(t, { dur: d + 0.3, f0: 280, fp: 2600, f1: 220, gain: 0.3 * g, attack: 0.06, peak: 0.2, lick: 9 }); S.noise(t, d + 0.2, { filter: 'lowpass', f0: 520, f1: 260, gain: 0.26 * g, attack: 0.08 }); S.tone(t, d, { type: 'sawtooth', f0: 48, f1: 40, gain: 0.06 * g, attack: 0.1 }); },
  blkLick(S, t, o = {}) { S.fire(t, { dur: 0.35, f0: 320, fp: 2800, f1: 300, gain: 0.18, attack: 0.01 }); S.thump(t, { f0: 130, f1: 50, dur: 0.16, gain: o.big ? 0.3 : 0.2 }); },
  blkWing(S, t, o = {}) { const g = o.soft ? 0.6 : 1; S.noise(t, 0.5, { filter: 'lowpass', f0: 240, f1: 900, gain: 0.34 * g, attack: 0.07 }); S.thump(t + 0.05, { f0: 80, f1: 30, dur: 0.36, gain: 0.36 * g }); },
  blkGone(S, t) { S.noise(t, 1, { filter: 'bandpass', f0: 420, f1: 160, gain: 0.07, attack: 0.3 }); },
  blkDive(S, t) { S.swell(t, 0.44, { f0: 200, f1: 1500, gain: 0.2 }); S.noise(t, 0.44, { filter: 'bandpass', f0: 300, f1: 1800, gain: 0.2, attack: 0.38 }); },
  blkInhale(S, t) { S.noise(t, 1.5, { filter: 'bandpass', f0: 260, f1: 2400, gain: 0.2, attack: 1.1 }); S.tone(t, 1.5, { type: 'triangle', f0: 44, f1: 110, gain: 0.1, attack: 0.9 }); },
  blkGlide(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 380, f1: 900, gain: 0.1, attack: 0.25 }); S.debris(t + 0.1, 16, 0.8, 900, 3200, 0.03); },
  blkHiss(S, t, o = {}) { S.noise(t, o.i === 2 ? 0.6 : 0.34, { filter: 'bandpass', f0: 2600, f1: 4200, gain: 0.09 + 0.03 * (o.i || 0), attack: 0.1 }); S.tone(t, 0.4, { type: 'sawtooth', f0: 60, f1: 84, gain: 0.05, attack: 0.1 }); },
  blkSnap(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 1.4, gain: 0.3 }); S.burst(t + 0.018, { dur: 0.03, f: 1200, q: 1.2, gain: 0.24 }); },
  blkRing(S, t) { S.tone(t, 1.1, { type: 'sine', f0: 196, f1: 294, gain: 0.1, attack: 0.5 }); S.tone(t, 1.1, { type: 'triangle', f0: 98, f1: 147, gain: 0.1, attack: 0.5 }); S.fire(t, { dur: 1, f0: 300, fp: 1600, f1: 500, gain: 0.08, attack: 0.4 }); },
  blkPoint(S, t) { for (let i = 0; i < 7; i++) S.tone(t + i * 0.028, 0.5, { type: 'triangle', f0: 1480 + i * 130, f1: 1440 + i * 130, gain: 0.035, attack: 0.002 }); },
  blkLoose(S, t) { S.swish(t + 0.08, { dur: 0.24, f0: 500, fp: 2600, f1: 700, q: 1, gain: 0.24, peak: 0.6 }); S.tone(t, 0.3, { type: 'triangle', f0: 1900, f1: 1500, gain: 0.05, attack: 0.002 }); },
  blkRise(S, t, o = {}) { S.swish(t, { dur: 0.4, f0: 260, fp: 1100, f1: 900, q: 0.9, gain: 0.12, peak: 0.7 }); S.tone(t, 0.5, { type: 'triangle', f0: 880 + 110 * (o.i || 0), f1: 1180 + 110 * (o.i || 0), gain: 0.035, attack: 0.06 }); },
  blkClang(S, t, o = {}) { for (const [f, g] of [[1, 0.09], [2.76, 0.05], [5.4, 0.025]]) S.tone(t, 0.6, { type: 'triangle', f0: 640 * f, f1: 630 * f, gain: g * (o.i === 3 ? 1.5 : 1), attack: 0.001 }); },
  blkPull(S, t, o = {}) { S.burst(t, { dur: 0.05, f: 900, q: 0.8, gain: 0.12 }); S.swish(t + 0.12, { dur: 0.36, f0: 600, fp: 1700, f1: 500, q: 1, gain: 0.08, peak: 0.5 }); },
  blkHome(S, t, o = {}) { S.tone(t, 0.45, { type: 'triangle', f0: 1180 + 120 * (o.i || 0), f1: 1170 + 120 * (o.i || 0), gain: 0.05, attack: 0.001 }); },
});
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.blackSun = NUM_STYLE.pilgrim;
