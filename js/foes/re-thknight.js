'use strict';
// AREAS 1 TO 3, AGAIN: the Thunder Knight (docs/plan/90-areas-1-to-3-again.md). Every step costs him something and he takes it anyway; the sword goes up, the sky flashes, and then he waits, and so do you. That was there already
// and it stays. New: what the point of that sword does to a road when it's dragged through it and heaved up, the current walking down his arm a plate at a time, and iron that rings and sheds rust when it's struck. Loaded last.
const RETN_E = ['#0a0c12', '#1d222c', '#363f4e', '#566275', '#8a99ad'], RETN_H = ['#1c0c08', '#4a1c0e', '#8c3c16', '#dc7a24', '#ffc860', '#fff4d4'], RETN_R = ['#1a0e0a', '#3e2214', '#6a3c20', '#97602f', '#c99254'];
for (const k of ['tnSweep', 'tnGrip', 'tnRust']) FOE_SHAPES[k] = () => {};
for (const k of ['tnCleave', 'tnTwice']) if (MOVES[k]) MOVES[k].camTall = 222;          // (all of the sword in the picture when it's up)
// the road turned over by a plough: one thick slice of it, rolled up along the way the point went, the cut side still hot. Then it breaks where it's cracked, and falls
// { x, y, dir: the way he's cutting, R, w, t0, life }
FX_KINDS.reTnTurn = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir || -1, R = e.R || 34, W = e.w || 13, sd = (e.seed || 1) + 5, N = 7, cx = e.x - D * 8, cy = e.y - R, run = 1 - Math.pow(1 - clamp(dt / 0.06, 0, 1), 1.6), A0 = 118, A1 = -46;
  for (let k = 0; k < N; k++) {
    const h = j => hash2(k, j, sd), f0 = k / N, f1 = (k + 1) / N; if (f0 > run) continue; const tb = 0.1 + 0.035 * (N - k) + 0.05 * h(1), s = Math.max(0, dt - tb), am = lerp(A0, A1, (f0 + f1) / 2) * D2R, mx = cx + D * Math.cos(am) * R, my = cy + Math.sin(am) * R;
    const vx = D * (26 + 60 * f0 * (0.5 + h(2))), vy = -40 * f0 - 20 * h(3), g = 520, fl = e.y + 3 + 5 * h(4), Tf = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, fl - my - 3)))) / g, ss = Math.min(s, Tf), ox = vx * ss, oy = vy * ss + g * ss * ss / 2, rot = (h(5) - 0.4) * 5 * ss * D, cr = Math.cos(rot), sr = Math.sin(rot), gone = clamp((u - 0.75) / 0.25, 0, 1), heat = clamp(1 - (dt - f0 * 0.05) / 0.42, 0, 1);
    if (gone >= 1) continue; const wd = W * (0.5 + 0.7 * Math.sin(Math.PI * clamp(0.16 + 0.72 * (f0 + f1) / 2, 0, 1))) * (1 - gone), arc = R * (A0 - A1) / N * D2R, gap = Math.min(2.4, s * 30);
    for (let a = -arc / 2 + gap / 2; a <= arc / 2 - gap / 2; a += 0.7) {
      const f = lerp(f0, f1, a / arc + 0.5); if (f > run) break; const an = lerp(A0, A1, f) * D2R, out = wd * (0.78 + 0.5 * A2FX.vn(f * 21, 3, sd)), inn = -wd * 0.16 - 1.5 * A2FX.vn(f * 13, 6, sd);
      for (let b = inn; b <= out; b += 0.75) {
        let X = cx + D * Math.cos(an) * (R + b) - mx, Y = cy + Math.sin(an) * (R + b) - my; const x = mx + ox + X * cr - Y * sr, y = my + oy + X * sr + Y * cr; if (y > fl + 1) continue;
        const z = (b - inn) / (out - inn), n = A2FX.vn(f * 60, b * 0.3, sd + 2), st = A2FX.vn(f * 24 + 7, b * 0.19, sd + 4); let c;
        if (z < 0.24) { const H = heat * 1.15 - z * 1.1 + (n - 0.5) * 0.3; c = H > 0.72 ? RETN_H[5] : H > 0.5 ? RETN_H[4] : H > 0.3 ? RETN_H[3] : H > 0.12 ? RETN_H[2] : z < 0.1 ? RETN_E[3] : RETN_H[1]; }
        else if (Math.abs(a) > arc / 2 - gap / 2 - 1.2 && s > 0) c = RETN_E[0]; else c = z > 0.9 ? RETN_E[Y + X * D * 0.4 < 0 ? 4 : 1] : RETN_E[clamp((st > 0.66 ? 3 : st > 0.42 ? 2 : 1) + (n > 0.7 ? 1 : 0) - (z > 0.7 && Y > 0 ? 1 : 0), 0, 3)];
        fxPx(q, Math.round(x), Math.round(y), c);
      }
    }
  }
});
// rust: flakes of it, thin, that turn over as they come down and stay a moment on the ground      { x, y, fy, dir, v, n, up, t0, life }
FX_KINDS.reTnFlakes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, (e.seed || 1) + 15), t = dt - 0.05 * h(1); if (t <= 0 || u > 0.7 + 0.3 * h(2)) continue; const k = 1 - Math.exp(-t * 3), x = e.x + (h(3) - 0.5) * 14 + (e.dir || 0) * (e.v || 40) * (0.3 + h(4)) * k + Math.sin(t * (4 + 4 * h(5)) + i) * 3, y = Math.min(e.fy + 5 * (h(6) - 0.4), e.y + (h(7) - 0.5) * 24 - (e.up || 20) * k * h(8) + 46 * t * t + 16 * t), lie = y > e.fy - 3, f = lie ? 0.4 : Math.abs(Math.cos(t * (7 + 8 * h(9)) + i)), w = h(10) > 0.75 ? 3 : h(10) > 0.35 ? 2 : 1, H = Math.max(1, Math.round(Math.min(2, w) * f)); q.fillStyle = f > 0.8 && w < 3 ? RETN_R[3] : f > 0.4 ? RETN_R[2] : RETN_R[1]; q.fillRect(Math.round(x), Math.round(y - H), w, H); } };
// the current on its way down his arm: seam by seam, white where it is now, blue where it's just been      { a, t0, life }
const reTnArm = v => { const G = tnRig(v.p), s = v.flip ? -1 : 1, P = k => ({ x: v.x + s * k.x, y: v.y + k.y }); return [P({ x: G.lean - 3, y: G.sR.y + 9 }), P(G.elL), P(G.handL)]; };
FX_KINDS.reTnRun = (q, e, u, dt, t) => {
  const v = View.of(e.a.actor); if (!v || !v.p) return; const [A, B, C] = reTnArm(v), l1 = Math.hypot(B.x - A.x, B.y - A.y), l2 = Math.hypot(C.x - B.x, C.y - B.y), L = l1 + l2, n = Math.round(L / 5), hold = e.life - 0.12;
  for (let i = 0; i <= n; i++) { const s = i / n * L, two = s > l1, a = two ? B : A, b = two ? C : B, k = two ? (s - l1) / l2 : s / l1, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), an = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 + 0.3; let g = 0; for (let w = 0; w < 4; w++) { const d = dt - w * 0.17 - s / L * 0.12; if (d > -0.005 && dt < hold) g = Math.max(g, 1 - Math.max(0, d) / 0.16); } if (g <= 0.05) continue; const r = 3.4 + 1.6 * (1 - Math.abs(k - 0.5)); A1FX.ln(q, x - Math.cos(an) * r, y - Math.sin(an) * r, x + Math.cos(an) * r, y + Math.sin(an) * r, g > 0.75 ? '#ffffff' : g > 0.45 ? '#8ad2ff' : '#2450a4', 1, g > 0.6 ? 2 : 1); }
};
// and through whoever he's holding, straight down into the road: in at the hand, out at the feet      { a, tgt, t0, life }
FX_KINDS.reTnThrough = (q, e, u, dt, t) => { const v = View.of(e.a.actor), w = View.of(e.tgt); if (!v || !v.p || !w) return; const h = reTnArm(v)[2], F = { x: w.u.x - (e.dir || -1) * 2, y: w.u.y + 1 }; for (let i = 0; i < 4; i++) { const d = dt - i * 0.17 - 0.1; if (d < 0 || d > 0.11) continue; const m = { x: w.x, y: w.y + (w.lift || 0) - 15 }; ceBolt(q, h, m, t, { w: d < 0.05 ? 3 : 2, j: 5, seed: 3 + i, forks: 0, dim: d * 5 }); ceBolt(q, m, F, t, { w: d < 0.05 ? 3 : 1, j: 6, seed: 9 + i, forks: 0, dim: d * 5 }); } };
// a veil of rust at their feet, lower than their knees      (reBillow in his colours, behind them; this is what passes in front)
{
  const A = ART.thknight, act0 = A.actFx;
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, k0 = Fx.kind, own = id === 'tnSweep' || id === 'tnGrip' || id === 'tnRust';
    if (own) Fx.kind = function (kind, o) { if (id === 'tnGrip' && (kind === 'tnHeld' || kind === 'ceForks')) return; if (id === 'tnRust' && kind === 'tnCloud') { const b = a.blows.find(q => Math.abs(q.L - 0.19 - o.t0) < 0.02), h = b && (b.tgt || a.target); return k0.call(Fx, kind, Object.assign({}, o, h ? { hitBehind: h } : {})); } if (id === 'tnSweep' && kind === 'pgRocks') return; return k0.call(Fx, kind, o); };
    try { act0.call(this, V, a, t, due, dir); } finally { Fx.kind = k0; } if (!own) return; const K = reDo(V, a, t, due, dir);
    if (id === 'tnSweep') a.blows.forEach((b0, i) => {
      if (i !== 1) K.pre(i, 0.2, 'fu', (b, T, v) => { if (!v) return; K.furrow('fu' + i, T, [[T, v.u.x - dir * 60, v.u.y + 5, 1.5], [T + 0.09, v.u.x - dir * 34, v.u.y + 4, 3], [T + 0.19, v.u.x + dir * 4, v.u.y + 2, 4.6]], { life: 3.4 }); });
      K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, big = i === 2;
        if (i !== 1) { Fx.kind('reTnTurn', { x: X, y: Y + 2, dir, R: big ? 41 : 33, w: big ? 18 : 13, seed: i * 5 + 2, hitBehind: v.u, t0: b.L - 0.02, life: big ? 1.1 : 0.9 }); K.spray('tu' + i, b.L, X + dir * 8, Y, { w: 12, h: big ? 52 : 40, lean: 24, n: big ? 26 : 16, T: RETN_E }); }
        else { K.brk('sp', b.L, X, Y + 2, 44, { life: 2.2 }); for (const s of [-1, 1]) K.spray('sp' + s, b.L, X + s * 15, Y + 1, { w: 9, h: 40, dir: s, lean: 26, n: 18, T: RETN_E }); Fx.kind('reTnFlakes', { x: X, y: Y - 40, fy: Y, dir: 0, n: 14, up: 10, seed: 8, t0: b.L, life: 0.9 }); }
        Fx.kind('reTnFlakes', { x: X, y: Y - 28, fy: Y, dir, v: big ? 80 : 56, n: big ? 30 : 18, up: 34, seed: i * 3 + 1, t0: b.L, life: 1 }); }); });
    if (id === 'tnGrip') { const b = a.blows[0]; if (b && due('reRun', b.L)) Fx.kind('reTnRun', { a, t0: b.L, life: 0.72 }); K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; Fx.kind('reTnThrough', { a, tgt: v.u, dir, t0: b.L, life: 0.75 }); Fx.kind('tnScar', { x: X, y: Y + 2, R: 58, n: 5, w: 5, a0: dir < 0 ? 122 : -58, a1: dir < 0 ? 238 : 58, t0: b.L + 0.1, life: 2.6, seed: 12 }); Fx.kind('tnScar', { x: X, y: Y + 2, R: 26, n: 2, w: 3, a0: dir < 0 ? -30 : 150, a1: dir < 0 ? 40 : 220, t0: b.L + 0.16, life: 2.2, seed: 5 }); }); }
    if (id === 'tnRust') a.blows.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; Fx.kind('reTnFlakes', { x: X, y: Y - 26, fy: Y, dir, v: 62, n: 20, up: 18, seed: i * 4 + 2, t0: b.L, life: 0.9 }); }));
  };
  // struck: it rings. The whole of him goes back on his heels a little, the head snaps, the banner jerks, and rust comes off
  A.hurt = (h, p) => ({ lean: p.lean - 9, tip: p.tip - 20, drop: p.drop + 3, pa: p.pa + 7, cl: p.cl - 14, ff: p.ff + 2, fb: p.fb - 3 });
  const hf0 = A.hitFx; A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); if (v.reTn && t - v.reTn < 0.09) return; v.reTn = t; const n = Math.round(9 + 9 * Math.min(1, k)); Fx.kind('reTnFlakes', { x: c.x, y: c.y, fy: v.y, dir, v: 34, n, up: 22, seed: Math.round(t * 53) % 50, t0: t, life: 1 }); Fx.kind('reBillow', { x: c.x + dir * 8, fy: c.y + 8, T: RETN_R, L: [[-7, -4, 6, 0, dir * 12, 5], [4, -6, 7, 0.02, dir * 16, 3], [12, -3, 5, 0.03, dir * 20, 8]], t0: t, life: 0.45, thin: 0.15, seed: 4 }); };
}
