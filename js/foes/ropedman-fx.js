'use strict';
// THE ROPED MAN'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: ropedman-moves.js; body: ropedman.js).
//
// What is his: rope that behaves like rope (it hangs, drags, goes tight and hums, and frays when it's cut), ice that cracks off wherever a pick goes
// in, and lumps of the stair above with the ice still on them.

const RMPF_I = ['#ffffff', '#c4e8f8', '#84b8d8', '#3c6c90'], RMPF_R = ['#ffe4a0', '#cc9c4c', '#8c6028', '#3c240c'], RMPF_S = ['#a8d0e4', '#6c9cb8', '#44708c', '#24405a'], RMPF_K = ['#a498a8', '#6e6274', '#463e50', '#241e2c'];
// where the rope between you is: from his belt (or his hands, hauling) to their waist
function rmpLine(v, t, a) {
  const u = v.u, p = v.rmpP; if (!p || u.down || !v.rmpBelt) return null; const dir = View.dirOf(u), hands = p.na < 0.5 && p.up < 0.5, A = hands ? v.rmpHand : v.rmpBelt; let E = null, fy = u.y, sag = p.sl, loop = 0;
  if (a && a.id === 'rmpTie') {          // the loop: round over his head, then out
    const b = a.blows[0], S = b.L - 0.2, h = b.tgt || a.target;
    if (t < S && t > a.t0 + 0.3) { const g = (t - a.t0 - 0.3) * 11.5, k = smooth(clamp((t - a.t0 - 0.3) / 0.25, 0, 1)), H = v.rmpHand; return { P: [H, { x: H.x + Math.cos(g) * 12 * k, y: H.y - 9 * k + Math.sin(g) * 4 * k }], E: { x: H.x + Math.cos(g) * 26 * k, y: H.y - 13 * k + Math.sin(g) * 8 * k }, loop: 1, rx: 9 * k + 2, ry: 4 * k + 1 }; }
    if (t >= S && (!b.grade || t < b.L)) { const k = clamp((t - S) / (b.L - S), 0, 1), H = v.rmpHand; return { P: clbHang(H, { x: lerp(H.x, h.x, k), y: lerp(H.y, h.y - 34, k) - 22 * 4 * k * (1 - k) }, 4 - 10 * k, 14), E: { x: lerp(H.x, h.x, k), y: lerp(H.y, h.y - 34, k) - 22 * 4 * k * (1 - k) }, loop: 1, rx: 12, ry: 6 }; }
  }
  const h = u.rmpOn; if (!h) return null; const hv = View.of(h); if (!hv) return null; const s = v.rmpTieT != null ? clamp((t - v.rmpTieT) / 0.24, 0, 1) : 1; E = { x: hv.x || h.x, y: (hv.y || h.y) + (hv.lift || 0) - lerp(34, 19, easeIn(s)) }; fy = h.y;
  const n = 26, P = [], D = Math.hypot(E.x - A.x, E.y - A.y), S2 = sag * 60 + Math.max(0, 150 - D) * 0.16, tight = v.rmpTug != null && t < v.rmpTug + 0.5 ? 1 - (t - v.rmpTug) / 0.5 : 0, peg = u.rmpPin ? { x: u.x + dir * 22, y: u.y - 3 } : null;
  const line = (p0, p1, s0, y0, y1, m) => { for (let i = 0; i <= m; i++) { const k = i / m, w = tight > 0 ? Math.sin(k * 20 + t * 110) * 2.2 * tight * Math.sin(Math.PI * k) : 0; P.push({ x: lerp(p0.x, p1.x, k), y: Math.min(lerp(p0.y, p1.y, k) + s0 * (1 - tight) * 4 * k * (1 - k) + w, lerp(y0, y1, k) + 1) }); } };
  if (peg) { line(A, peg, 0, u.y, u.y, 6); line(peg, E, 8, u.y, fy, 18); } else line(A, E, S2, u.y, fy, n);
  return { P, E, loop: 0, peg, tie: 1, on: hv, sq: s };
}
// behind him: the rope that goes up out of sight. In his hand, or hanging free where he left it
ART.ropedman.drawBack = function (q, v, t) {
  if (!v.rmpHandL || !(v.alpha > 0)) return; const p = v.rmpP, a = View.actOf(v, t), u = v.u, cut = v.rmpCutT != null && t >= v.rmpCutT; let ax = u.x; if (a && (a.id === 'rmpSwing' || a.id === 'rmpDrop')) ax = (u.x * 0.5 + (a.target ? a.target.x : u.x) * 0.5); const A = v.rmpA || (v.rmpA = { x: ax, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.x += (ax - A.x) * Math.min(1, dt * 4);
  if (cut) { const s = t - v.rmpCutT, y = v.rmpCutAt.y - 26 - s * s * 420 - s * 60; if (y > -90) clbLine(q, v.rmpS3 || (v.rmpS3 = {}), [{ x: A.x, y: -80 }, { x: v.rmpCutAt.x + 8 * Math.sin(s * 12), y }], P => clbRope(P, 1.3, CLB_ROPE), '#e0f0ff'); return; }
  const top = { x: A.x, y: Math.min(-80, v.y - 300) }, G = v.rmpFree || (v.rmpFree = { k: 0, t }); const held = p.up > 0.5; G.k = clamp(G.k + (held ? -dt : dt) / 0.25, 0, 1); const H = v.rmpHandL, k = smooth(G.k), E = { x: lerp(H.x, A.x + 5 * Math.sin(t * 1.7), k), y: lerp(H.y + 3, u.y - 34, k) };
  const c = clamp((-80 - top.y) / (E.y - top.y || 1), 0, 1), T = clbMix(top, E, c), bow = held ? 0 : 6 * Math.sin(t * 1.7 - 0.8); clbLine(q, v.rmpS3 || (v.rmpS3 = {}), [T, { x: (T.x + E.x) / 2 + bow, y: (T.y + E.y) / 2 }, E], P => clbRope(clbSmooth(P, 4), 1.3, CLB_ROPE), '#e0f0ff');
  if (held) { const D = { x: H.x + 3 + 3 * Math.sin(t * 2), y: Math.min(u.y - 2, H.y + 46) }; clbLine(q, v.rmpS4 || (v.rmpS4 = {}), clbHang(H, D, 0, 4).map((z, i) => ({ x: z.x + Math.sin(t * 2 + i) * i * 0.6, y: z.y })), P => clbRope(P, 1.1, CLB_ROPE), '#e0f0ff'); }
};
ART.ropedman.drawOver = function (q, v, t) {
  if (!(v.alpha > 0)) return; const a = View.actOf(v, t), C = v.rmpC = rmpLine(v, t, a && a.actor === v.u ? a : null); if (!C) return; clbLine(q, v.rmpS || (v.rmpS = {}), C.P, P => clbRope(P, 1.15, CLB_ROPE), '#ffe4a0');
  if (C.peg) clbStamp(q, v.rmpS5 || (v.rmpS5 = {}), 'peg', [-8, -12, 8, 8], () => { prPart(); prPoly([{ x: -2, y: -6 }, { x: 2, y: -6 }, { x: 1, y: 3 }, { x: -1, y: 3 }], CLB_CHAIN, 0.8); prPart(); prEll({ x: 0, y: -7 }, 2.6, 2.2, CLB_CHAIN); }, C.peg.x, C.peg.y + 2);
  if (C.loop) { const L = Array.from({ length: 15 }, (_, i) => ({ x: C.E.x + Math.cos(i / 14 * TAU) * C.rx, y: C.E.y + Math.sin(i / 14 * TAU) * C.ry })); clbLine(q, v.rmpS2 || (v.rmpS2 = {}), L, P => clbRope(P, 1.1, CLB_ROPE), '#ffe4a0'); }
  else if (C.tie) { const w = lerp(13, 6, C.sq), y = C.E.y; for (const d of [-1.6, 1.2]) clbLine(q, v['rmpK' + d] || (v['rmpK' + d] = {}), clbHang({ x: C.E.x - w, y: y + d }, { x: C.E.x + w, y: y + d + 0.6 }, 2, 6), P => clbRope(P, 1, CLB_ROPE), '#ffe4a0'); }
};
// ice and stone chips off a pick going in, and the crack it leaves in the air: three short white lines that split
FX_KINDS.rmpChip = (q, e, u, dt) => {
  if (u < 0.4) { const k = easeOut(u / 0.4); for (let i = 0; i < (e.big ? 7 : 4); i++) { const a = e.ang + (i - (e.big ? 3 : 1.5)) * 0.5 + (hash2(i, 1, e.seed) - 0.5) * 0.3; let x = e.x, y = e.y; for (let s = 0; s < 3; s++) { const b = a + (hash2(i, s, e.seed + 4) - 0.5) * 1.1, l = (e.big ? 10 : 6) * (1 - s * 0.2) * k, X = x + Math.cos(b) * l, Y = y + Math.sin(b) * l; A1FX.ln(q, x, y, X, Y, RMPF_I[u < 0.16 ? 0 : 1 + (s > 1 ? 1 : 0)], 1 - u, s ? 1 : 2); x = X; y = Y; } } }
  for (let i = 0; i < (e.big ? 20 : 10); i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, Math.cos(e.ang) * 60 + (H(1) - 0.5) * 230, 60 + 130 * H(2), 460, dt, e.fy); if (H(3) < u * 1.4 - 0.4) continue; const r = 1 + 2.4 * H(4), g = dt * 14 * (H(5) - 0.5) + i; A1FX.poly ? A1FX.poly(q, [[f.x + Math.cos(g) * r, f.y + Math.sin(g) * r], [f.x + Math.cos(g + 2.2) * r, f.y + Math.sin(g + 2.2) * r], [f.x + Math.cos(g + 4) * r * 0.8, f.y + Math.sin(g + 4) * r * 0.8]], RMPF_I[1 + (i % 2)]) : 0; A1FX.px(q, f.x, f.y, RMPF_I[i % 3]); }
};
// light running along the rope as it goes tight
FX_KINDS.rmpTaut = (q, e, u) => { const C = e.v.rmpC; if (!C || !C.tie) return; const P = C.P, k = u * 1.3; for (let i = 1; i < P.length; i++) { const z = i / P.length, d = k - (e.back ? 1 - z : z); if (d < 0 || d > 0.3) continue; A1FX.ln(q, P[i - 1].x, P[i - 1].y, P[i].x, P[i].y, d < 0.1 ? '#ffffff' : '#ffe4a0', 1 - d * 2.6, 2); if (i % 2) { A1FX.px(q, P[i].x + (hash2(i, 1, 2) - 0.5) * 9, P[i].y + 4 + 14 * d, RMPF_R[i % 3]); } } };
// the knot pulling shut: turns of rope that close in from outside and stop dead
FX_KINDS.rmpKnot = (q, e, u) => { const k = easeIn(clamp(u / 0.4, 0, 1)), o = clamp((u - 0.45) / 0.55, 0, 1); for (let s = 0; s < 3; s++) { const r = lerp(40 - s * 5, 11, k), y = e.y + (s - 1) * lerp(16, 4, k); for (let i = 0; i < 30; i++) { if (hash2(i, s, 4) < o * 1.2) continue; const a = i / 30 * TAU + k * 3 * (s % 2 ? -1 : 1), b = a + 0.2; A1FX.ln(q, e.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.32, e.x + Math.cos(b) * r, y + Math.sin(b) * r * 0.32, k >= 1 && o < 0.2 ? '#ffffff' : RMPF_R[i % 3], 1, 2); } } };
// cut through: both ends fly apart, strands opening out of them
FX_KINDS.rmpCut = (q, e, u, dt) => {
  const P = e.P, m = Math.floor(P.length / 2); for (const s of [-1, 1]) { const L = s < 0 ? P.slice(0, m + 1).reverse() : P.slice(m), n = L.length; let pr = null; for (let i = 0; i < n; i++) { const k = 1 - i / n, x = L[i].x - s * -1 * 30 * easeOut(u) * k + Math.sin(dt * 22 + i * 0.8) * 5 * k * (1 - u), y = Math.min(L[i].y - 26 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * k + 60 * u * u * k, e.fy + 1); if (pr && hash2(i, s + 2, 5) > u * 1.3 - 0.45) A1FX.ln(q, pr.x, pr.y, x, y, RMPF_R[i % 2 ? 1 : 2], 1, 2); if (i === 0 && u < 0.8) for (let f = -3; f <= 3; f++) A1FX.ln(q, x, y, x - s * (5 + 3 * hash2(f, 1, 3)), y + f * 2.2 * Math.min(1, u * 4), RMPF_R[Math.abs(f) % 2], 1 - u); pr = { x, y }; } }
  const c = P[m]; if (u < 0.3) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, r = 4 + 26 * easeOut(u / 0.3); A1FX.ln(q, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.x + Math.cos(a) * (r + 7), c.y + Math.sin(a) * (r + 7), i % 2 ? '#ffffff' : RMPF_R[0], 1, 2); }
};
// a peg on its way
FX_KINDS.rmpPeg = (q, e, u) => { const k = clamp(u, 0, 1), x = lerp(e.A.x, e.B.x, k), y = lerp(e.A.y, e.B.y, k), d = Math.sign(e.B.x - e.A.x), an = Math.atan2(e.B.y - e.A.y, e.B.x - e.A.x), c = Math.cos(an), s = Math.sin(an); for (let i = 1; i < 8; i++) A1FX.ln(q, x - c * (8 + i * 6), y - s * (8 + i * 6), x - c * (13 + i * 6), y - s * (13 + i * 6), RMPF_I[i < 3 ? 1 : 2], 0.8 - i * 0.1); A1FX.ln(q, x - c * 8, y - s * 8, x + c * 7, y + s * 7, '#d8dcec', 1, 2); A1FX.ln(q, x - c * 4, y - s * 4 + 1, x + c * 3, y + s * 3 + 1, '#3a3c4a', 1, 1); A1FX.px(q, x + c * 8, y + s * 8, '#ffffff'); };
// a lump of the stair above, ice on it, its shadow getting smaller and darker under it; then in pieces
const RMPF_T = { k: clbRamp(['#1c1826', '#463e54', '#746a80', '#b0a4b8']), i: clbRamp(['#3c6c90', '#84b8d8', '#c4e8f8', '#ffffff']) };
function rmpLump(q, st, x, y, r, an, s) { const A = Math.round(an / 30) * 30, pts = Array.from({ length: 9 }, (_, i) => { const a = (i / 9 * 360 + A) * D2R, d = r * (0.78 + 0.34 * hash2(i, s, 5)); return { x: Math.cos(a) * d, y: Math.sin(a) * d }; }); clbStamp(q, st, A + '|' + r + '|' + s, [-r - 4, -r - 12, r + 4, r + 8], () => { prPart(); prPoly(pts, RMPF_T.k, 0.9); for (let i = 0; i < 3; i++) prLine(clbOff(pts[i * 3], 0, 1), { x: (hash2(i, s, 8) - 0.5) * r, y: (hash2(i, s, 9) - 0.5) * r }, RMPF_T.k.d, true); prPart(); prPoly([pts[0], pts[1], pts[2], { x: pts[2].x * 0.5, y: pts[2].y * 0.5 }, { x: pts[0].x * 0.55, y: pts[0].y * 0.55 }], RMPF_T.i, 0.85); }, x, y, { rim: '#c4e8f8' }); }
FX_KINDS.rmpRock = (q, e, u, dt) => { const k = dt / e.fall; if (k < 1) { const z = k * k, y = lerp(e.top, e.y - 24, z), w = 18 * (0.4 + 0.6 * z); for (let j = -2; j <= 2; j++) { const c = w * Math.sqrt(1 - j * j / 6); A1FX.ln(q, e.x - c, e.y + j, e.x + c, e.y + j, '#140c1c', 0.2 + 0.35 * z, 1); } for (let i = 0; i < 6; i++) { const X = e.x + (hash2(i, 1, e.seed) - 0.5) * 22; A1FX.ln(q, X, y - 14 - i * 5, X, y - 26 - i * 8, RMPF_I[2], 0.5 * z); } rmpLump(q, e.st || (e.st = {}), e.x, y, 13, dt * 260 * (e.seed % 2 ? 1 : -1), e.seed); return; }
  const o = (dt - e.fall) / (e.life - e.fall); krCloud(q, e.x, e.y - 6 - 8 * o, 14 + 12 * easeOut(o), smooth(o) * 0.98, RMPF_K, e.seed, dt); const S = e.ss || (e.ss = [{}, {}, {}, {}, {}]); for (let i = 0; i < 5; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y - 22, (i - 2) * 44 + (H(1) - 0.5) * 40, 60 + 70 * H(2), 440, dt - e.fall, e.y + (i - 2) * 2); if (o < 0.6 + 0.4 * H(3)) rmpLump(q, S[i], f.x, f.y - 3, 4 + (i % 3), f.landed ? i * 70 : (dt - e.fall) * 500 + i * 70, i + 2); } };
// what he leaves in the air when he comes down the rope: smoke off his glove
FX_KINDS.rmpBurn = (q, e, u, dt) => { for (let i = 0; i < 5; i++) krCloud(q, e.x + 3 * Math.sin(i), e.y - i * 13 - 6 * u, 4 + 3 * u, smooth(u) + i * 0.04, RMPF_K, i + 2, dt); };

ART.ropedman.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, TB = av.rmpTrB && av.rmpTrB.v;
  const streak = (T, L, b) => Fx.kind('clbStreak', { v: b && TB ? TB : av, T: RMPF_S, t0: T, life: L, wide: 0.8, hold: 0.14 });
  const chip = (b, i, x, y, v, big, ang) => { Fx.kind('rmpChip', { x, y, fy: v.u.y, ang: ang == null ? (dir > 0 ? 0.3 : Math.PI - 0.3) : ang, seed: X.sd(i), big, t0: b.L, life: big ? 0.85 : 0.6 }); };
  if (id === 'rmpAxes' || id === 'rmpHook') X.run(5, 0.16);
  if (id === 'rmpTie') { at('wh', T0 + 0.4, T => play('rmpWhirl', T)); at('wh2', T0 + 0.86, T => play('rmpWhirl', T)); X.pre(0, 0.22, 's', (b, T) => play('rmpThrow', T)); X.hit(0, (b, x, y, o) => { if (!o) { play('rmpSlap', b.L); shake(b.L, 2, 0.14); Fx.sparks({ x, y: y - 6, dx: dir, dy: -0.4, n: 7, speed: 130, t0: b.L, tones: RMPF_R }); } }); }
  if (id === 'rmpSlack') B.forEach((b, i) => { X.pre(i, 0.05, 's', (q, T) => { play('rmpCreak', T, { k: 1 + i * 0.12 }); Fx.kind('rmpTaut', { v: av, t0: T, life: 0.3, back: 1 }); }); X.hit(i, (q, x, y, o, v) => { av.rmpTug = b.L; play('rmpTight', b.L, { k: i === 2 ? 1.3 : 1 }); for (const s of [0, 1]) Fx.dust({ x: v.u.x - dir * s * 10, y: v.u.y, dir: -dir, n: i === 2 ? 7 : 4, t0: b.L + s * 0.06 }); Fx.spray({ x: v.u.x, y: v.u.y - 19, ang: dir > 0 ? 180 : 0, n: 6, speed: 130, t0: b.L, tones: RMPF_R }); shake(b.L, i === 2 ? 3.6 : 1.8); }); });
  if (id === 'rmpAxes') {
    X.pre(0, 0.18, 's', (b, T) => { streak(T, 0.3); play('rmpSwish', T); }); X.pre(1, 0.15, 's', (b, T) => { streak(T, 0.3, 1); play('rmpSwish', T, { k: 1.12 }); }); X.pre(2, 0.17, 's', (b, T) => { streak(T, 0.32); streak(T, 0.32, 1); play('rmpSwish', T, { k: 0.85 }); play('rmpSwish', T + 0.03); });
    B.forEach((b, i) => X.hit(i, (q, x, y, o, v) => { if (o) return; chip(b, i, x, v.u.y - (i === 2 ? 26 : 30), v, i === 2); if (i === 2) chip(b, 5, x + dir * 8, v.u.y - 12, v, false); play(i === 2 ? 'rmpBite2' : 'rmpBite', b.L); shake(b.L, i === 2 ? 4.4 : 2); if (i === 2) for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 5, t0: b.L }); }));
  }
  if (id === 'rmpPeg') { at('cl', T0 + 0.22, T => play('rmpClink', T)); at('gl', T0 + 0.5, T => { const h = av.rmpHand; if (h) Fx.star({ x: h.x + dir * 6, y: h.y - 6, t0: T, size: 6 }); play('rmpClink', T, { k: 1.5 }); }); X.pre(0, 0.15, 'f', (b, T, v) => { const h = av.rmpHand; play('rmpThrow', T, { k: 1.4 }); if (h && v) Fx.kind('rmpPeg', { A: { x: h.x, y: h.y }, B: { x: v.u.x - dir * 4, y: v.u.y - 26 }, t0: T, life: 0.15 }); }); X.hit(0, (b, x, y, o, v) => { if (o) return; chip(b, 1, x, y - 4, v, false); play('rmpBite', b.L); shake(b.L, 2.2); }); }
  if (id === 'rmpHook') { X.pre(0, 0.18, 's', (b, T) => { streak(T, 0.3); play('rmpSwish', T, { k: 0.8 }); }); X.hit(0, (b, x, y, o, v) => { if (o) return; chip(b, 0, x, v.u.y - 5, v, false); play('rmpBite', b.L); shake(b.L, 1.8); }); X.pre(1, 0.19, 's', (b, T) => { streak(T, 0.34); play('rmpSwish', T, { k: 1.2 }); }); X.hit(1, (b, x, y, o, v) => { if (o) return; Fx.star({ x, y: v.u.y - 24, t0: b.L, size: 11 }); chip(b, 3, x, v.u.y - 18, v, true, -Math.PI / 2); play('rmpBite2', b.L); shake(b.L, 4, 0.2); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 7, y: v.u.y, dir: s, n: 5, t0: b.L }); }); }
  if (id === 'rmpSwing') { at('cr', T0 + 0.5, T => play('rmpCreak', T)); at('of', T0 + 0.8, T => { play('rmpStep', T); Fx.dust({ x: u.x, y: u.y, dir: -dir, n: 6, t0: T }); }); B.forEach((b, i) => { X.pre(i, 0.3, 'w', (q, T) => play('rmpWind', T)); X.hit(i, (q, x, y, o, v) => { if (o) return; Fx.star({ x, y: v.u.y - 30, t0: b.L, size: 10 }); Fx.spray({ x, y: v.u.y - 30, ang: dir > 0 ? 180 : 0, n: 11, speed: 190, t0: b.L, tones: RMPF_I }); play('rmpBoots', b.L); shake(b.L, 3.6, 0.2); }); }); at('ld', B[B.length - 1].L + 0.84, T => { play('rmpLand', T); for (const s of [1, -1]) Fx.dust({ x: u.x + s * 7, y: u.y, dir: s, n: 5, t0: T }); }); }
  if (id === 'rmpBelay') { for (const s of [0.6, 0.94]) at('tk' + s, T0 + s, T => { play('rmpPegIn', T, { k: s > 0.7 ? 1.12 : 1 }); Fx.sparks({ x: u.x + dir * 22, y: u.y - 5, dx: 0, dy: -1, n: 8, speed: 120, t0: T, tones: RMPF_I }); shake(T, 1.2); }); X.hit(0, (b, x, y, o, v) => { av.rmpTug = b.L; play('rmpTight', b.L, { k: 1.3 }); Fx.kind('rmpTaut', { v: av, t0: b.L, life: 0.35, back: 1 }); for (let i = 0; i < 3; i++) Fx.dust({ x: v.u.x - dir * i * 9, y: v.u.y, dir: -dir, n: 5, t0: b.L + i * 0.05 }); shake(b.L, 3.8, 0.2); }); }
  if (id === 'rmpDrop' || id === 'rmpRock') for (const s of [0.36, 0.64, 0.92]) at('cl' + s, T0 + s, T => play('rmpCreak', T, { k: 1.1 }));
  if (id === 'rmpDrop') { X.pre(0, 0.26, 's', (b, T) => { streak(T, 0.4); streak(T, 0.4, 1); play('rmpWind', T, { k: 1.3 }); }); X.hit(0, (b, x, y, o, v) => { Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y, r: 26, t0: b.L, life: 0.4, floor: true, seed: 2 }); play('rmpLand', b.L); shake(b.L, 5.5, 0.3); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 10, y: v.u.y, dir: s, n: 8, t0: b.L }); if (!o) { chip(b, 2, x, v.u.y - 22, v, true); chip(b, 4, x + dir * 10, v.u.y - 8, v, true, -Math.PI / 2); play('rmpBite2', b.L); } }); }
  if (id === 'rmpRock') {
    B.forEach((b, i) => { const F0 = 0.42, v = X.tv(b); at('hk' + i, b.L - F0 - 0.02, T => { if (!X.live(i)) return; play('rmpPegIn', T, { k: 0.8 }); const p = av.rmpPick; if (p) Fx.kind('rmpChip', { x: p.x, y: p.y, fy: u.y, ang: -Math.PI / 2, seed: i + 3, t0: T, life: 0.6 }); shake(T, 1.4); }); at('rk' + i, b.L - F0, T => { if (X.live(i) && v) { Fx.kind('rmpRock', { x: v.u.x, y: v.u.y, top: v.u.y - 260, fall: F0, t0: T, life: F0 + 0.8, seed: i + 4 }); play('rmpFalling', T); } }); X.hit(i, (q, x, y, o) => { play('rmpRockHit', b.L); shake(b.L, 5, 0.28); if (!o) Fx.star({ x, y: y - 16, t0: b.L, size: 11 }); }); });
    const e = B[B.length - 1].L; at('sl', e + 0.12, T => { play('rmpSlide', T); }); at('bn', e + 0.4, T => Fx.kind('rmpBurn', { x: av.x, y: u.y - 58, t0: T, life: 0.9 })); at('ld', e + 0.62, T => { play('rmpLand', T); for (const s of [1, -1]) Fx.dust({ x: u.x + s * 7, y: u.y, dir: s, n: 6, t0: T }); shake(T, 2); });
  }
  if (a.rmpOff != null) at('off', a.rmpOff + 0.3, T => { play('rmpFallen', T); shake(T, 3.2, 0.2); for (const s of [1, -1]) Fx.dust({ x: av.x + dir * 14 + s * 10, y: av.y, dir: s, n: 7, t0: T }); });
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this, v = e.unit && V.of(e.unit);
    if (e.type === 'rmpTied' && v) { v.rmpTieT = e.t; Fx.kind('rmpKnot', { x: e.hero.x, y: e.hero.y - 20, t0: e.t, life: 0.6 }); Sfx.play('rmpKnot'); v.rmpTug = e.t + 0.24; }
    if (e.type === 'rmpPass' && v) { v.rmpTieT = e.t + 0.25; Sfx.play('rmpKnot', 0.25); }
    if (e.type === 'rmpOff' && v) { v.rmpTug = e.t; Fx.kind('rmpTaut', { v, t0: e.t, life: 0.3 }); Sfx.play('rmpTight', 0, { k: 1.4 }); }
    if (e.type === 'rmpDrag') { const o = rmpIs(e.unit) ? v : V.of(e.by); if (o) { o.rmpTug = e.t; Fx.kind('rmpTaut', { v: o, t0: e.t, life: 0.3, back: !rmpIs(e.unit) }); Sfx.play('rmpTight', 0, { k: 0.8 }); } }
    if (e.type === 'rmpLoose' && v && v.rmpC && v.rmpC.tie) { Fx.kind('rmpCut', { P: v.rmpC.P, fy: e.hero.y, t0: e.t, life: 0.95 }); Sfx.play(e.why === 'cut' ? 'rmpSnap' : 'rmpSlap'); if (e.why === 'cut') V.shake = { t0: e.t, amp: 2.4, dir: 0, len: 0.16 }; }
    return r;
  };
}
// ---------------------------------------------------------------- down the rope out of the sky, one-handed, and an axe off his belt. And his fall: hanging by one hand, he looks up, and chops the rope himself
ARRIVE.ropedman = {
  len: 2.7, keys: [[0, 'arDown', 0], [1.14, 'arDown', 0], [1.28, 'arLand', 0.13, 'out'], [1.5, 'arLand', 0], [1.9, 'arAxe', 0.36], [2.2, 'arAxe', 0], [2.66, 'idle', 0.4]],
  at(v, s) { const k = clamp(s / 1.16, 0, 1); return { dx: 0, dy: -Math.round(250 * (1 - k) * (1 - 0.35 * k)) }; },
  cues: [[0.05, () => Sfx.play('rmpSlide')], [1.16, (V, v, t) => { Sfx.play('rmpLand'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 7, y: v.u.y, dir: s, n: 7, t0: t }); Fx.kind('rmpBurn', { x: v.x, y: v.u.y - 58, t0: t, life: 0.9 }); V.shake = { t0: t, amp: 2, dir: 0, len: 0.14 }; }], [1.84, (V, v, t) => { Sfx.play('rmpClink', 0, { k: 1.3 }); if (v.rmpPick) Fx.star({ x: v.rmpPick.x, y: v.rmpPick.y, t0: t, size: 6 }); }]],
};
FALL.ropedman = {
  len: 3.3, lie: 0.35, keys: [[0, 'flHit', 0.1, 'out'], [0.22, 'flHit', 0], [0.6, 'flHang', 0.36], [1.05, 'flHang', 0], [1.4, 'flLook', 0.32], [1.66, 'flLook', 0], [1.78, 'flChop', 0.11, 'in'], [1.86, 'flChop', 0], [2.1, 'flKnee', 0.22, 'in'], [2.5, 'flKnee', 0], [2.9, 'flDown', 0.36, 'in'], [3.3, 'flDown', 0]],
  cues: [[0.5, () => Sfx.play('rmpCreak')], [1.77, (V, v, t) => { v.rmpCutT = t; v.rmpCutAt = { x: v.rmpHandL.x, y: v.rmpHandL.y - 6 }; Sfx.play('rmpSnap'); Fx.kind('rmpChip', { x: v.rmpCutAt.x, y: v.rmpCutAt.y - 8, fy: v.u.y, ang: -Math.PI / 2, seed: 3, big: true, t0: t, life: 0.7 }); }], [2.08, (V, v, t) => { Sfx.play('rmpLand'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 6, t0: t }); }], [2.88, (V, v, t) => { Sfx.play('rmpFallen', 0, { k: 0.8 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 14, y: v.u.y, dir: s, n: 6, t0: t }); }]],
};
Object.assign(SOUNDS, {
  rmpStep(S, t) { S.burst(t, { dur: 0.016, f: 1500, q: 1.4, gain: 0.1 }); S.thump(t, { f0: 180, f1: 90, dur: 0.05, gain: 0.1 }); },
  rmpWhirl(S, t) { S.swish(t, { dur: 0.4, f0: 300, fp: 900, f1: 340, q: 1.2, gain: 0.14, peak: 0.5 }); },
  rmpThrow(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.22, f0: 500 * k, fp: 1600 * k, f1: 800 * k, q: 1, gain: 0.2, peak: 0.5 }); },
  rmpSlap(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 1400, f1: 700, q: 0.9, gain: 0.34, attack: 0.002 }); S.thump(t, { f0: 190, f1: 80, dur: 0.08, gain: 0.24 }); },
  rmpKnot(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.07, 0.07, { filter: 'bandpass', f0: 900 + i * 260, f1: 1300 + i * 260, q: 4, gain: 0.16, attack: 0.01 }); S.thump(t + 0.24, { f0: 210, f1: 80, dur: 0.1, gain: 0.32 }); },
  rmpCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 7; i++) S.burst(t + i * 0.03 * (1 + 0.1 * i), { dur: 0.014, f: (420 + i * 34) * k, q: 7, gain: 0.13 }); },
  rmpTight(S, t, o = {}) { const k = o.k || 1; S.pluck ? S.pluck(t, { f: 92 * k, dur: 0.5, gain: 0.26 }) : 0; S.thump(t, { f0: 230 * k, f1: 70, dur: 0.12, gain: 0.34 }); S.noise(t, 0.07, { filter: 'bandpass', f0: 1200, f1: 600, q: 1.4, gain: 0.2, attack: 0.002 }); },
  rmpSnap(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 0.8, gain: 0.46 }); S.thump(t, { f0: 300, f1: 90, dur: 0.1, gain: 0.3 }); S.swish(t + 0.02, { dur: 0.35, f0: 1200, fp: 2000, f1: 500, q: 1, gain: 0.16, peak: 0.2 }); },
  rmpSwish(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.17, f0: 600 * k, fp: 2000 * k, f1: 900 * k, q: 1, gain: 0.2, peak: 0.7 }); },
  rmpBite(S, t) { S.burst(t, { dur: 0.018, f: 2600, q: 1.2, gain: 0.34 }); S.ring(t, { f: 1500, dur: 0.16, gain: 0.06, parts: [1, 2.76] }); S.thump(t, { f0: 240, f1: 80, dur: 0.09, gain: 0.3 }); for (let i = 0; i < 4; i++) S.burst(t + 0.03 + i * 0.025, { dur: 0.01, f: 3000 + 1600 * Math.random(), q: 4, gain: 0.06 }); },
  rmpBite2(S, t) { S.burst(t, { dur: 0.026, f: 2000, q: 0.9, gain: 0.46 }); S.ring(t, { f: 1100, dur: 0.3, gain: 0.09, parts: [1, 2.76, 4.2] }); S.thump(t, { f0: 200, f1: 46, dur: 0.2, gain: 0.46 }); for (let i = 0; i < 8; i++) S.burst(t + 0.03 + i * 0.03, { dur: 0.01, f: 2600 + 2400 * Math.random(), q: 4, gain: 0.07 }); },
  rmpClink(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 1900 * k, dur: 0.3, gain: 0.07, parts: [1, 2.5] }); S.ring(t + 0.05, { f: 2300 * k, dur: 0.25, gain: 0.05, parts: [1, 2.5] }); },
  rmpWind(S, t, o = {}) { S.swish(t, { dur: 0.42, f0: 220, fp: 900 * (o.k || 1), f1: 260, q: 0.7, gain: 0.24, peak: 0.65 }); },
  rmpBoots(S, t) { for (const s of [0, 0.035]) S.thump(t + s, { f0: 190, f1: 50, dur: 0.16, gain: 0.4 }); S.burst(t, { dur: 0.03, f: 900, q: 0.8, gain: 0.3 }); },
  rmpLand(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.2, gain: 0.42 }); S.burst(t, { dur: 0.02, f: 1700, q: 1.2, gain: 0.14 }); },
  rmpFallen(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 110, f1: 34, dur: 0.26, gain: 0.5 * k }); S.noise(t, 0.14, { filter: 'lowpass', f0: 1600, f1: 400, q: 0.6, gain: 0.24 * k, attack: 0.003 }); S.ring(t + 0.05, { f: 1500, dur: 0.3, gain: 0.05, parts: [1, 2.5] }); },
  rmpPegIn(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.016, f: 2400 * k, q: 1.6, gain: 0.34 }); S.ring(t, { f: 1250 * k, dur: 0.34, gain: 0.13, parts: [1, 2.76, 5.2] }); S.thump(t, { f0: 260, f1: 120, dur: 0.06, gain: 0.2 }); },
  rmpFalling(S, t) { S.swish(t, { dur: 0.42, f0: 900, fp: 520, f1: 200, q: 0.9, gain: 0.2, peak: 0.85 }); },
  rmpRockHit(S, t) { S.thump(t, { f0: 120, f1: 30, dur: 0.34, gain: 0.6 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2600, f1: 300, q: 0.6, gain: 0.36, attack: 0.003 }); for (let i = 0; i < 8; i++) S.burst(t + 0.08 + i * 0.05 + 0.03 * Math.random(), { dur: 0.016, f: 700 + 900 * Math.random(), q: 2, gain: 0.1 }); },
  rmpSlide(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 900, f1: 2200, q: 2.2, gain: 0.13, attack: 0.08 }); },
});
clbIcons(A => {
  A.rmpRope = { pal: { a: '#ffe4a0', b: '#cc9c4c', c: '#8c6028' }, rows: ['..abb..', '.a...b.', 'b...bb.', '.b.a.c.', '..bbc..', '.b..c..', 'ab...cc'] };
  A.rmpTied = A.rmpRope;          // (over whoever of yours is on it)
  A.rmpPin = { pal: { a: '#ffffff', b: '#a4a8ba', c: '#4a4c5c', d: '#cc9c4c' }, rows: ['..abb..', '..b.b..', '.ddddd.', 'd..bc.d', '...bc..', '...b...', '...c...'] };
});
