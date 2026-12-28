'use strict';
// THE THREE AT THE GATE (area 6 act 2's boss; docs/plan/83-area-6-again.md section 8; 2026-12-26): what you see and hear round them, first half. The bodies, the sword and her sleeves are in gatethree.js, the moves
// in gatethree-moves.js, the doors and everything after half in gatethree2-fx.js.
//
// Three things, and nothing else: the sword's own light (coral, torn on the inside), wet sand thrown up in tongues, and red silk.
const YGT_WET = ['#120c28', '#3a2a50', '#7c5870', '#c08c84', '#ffd8b4'], YGT_GR = ['#0e0a24', '#2c2048', '#a07488', '#ffd0ac'], YGT_SILK = ['#2a0814', '#7c1c2c', '#cc3c40', '#ff9c6c', '#fff0c8'], YGT_LT = [255, 160, 136];
Object.assign(SOUNDS, {
  // let go of: a long heavy thing, turning over
  ygtThrow(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.24, f0: 260, fp: 1500, f1: 420, q: 0.8, gain: 0.36 * g, peak: 0.4 }); S.thump(t, { f0: 130, f1: 60, dur: 0.12, gain: 0.26 * g }); },
  ygtWhir(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.5, n = Math.max(1, Math.round(o.n || L / 0.11)); for (let i = 0; i < n; i++) S.swish(t + L * i / n, { dur: 0.1, f0: 500, fp: 1700 + 240 * (i % 2), f1: 620, q: 1.6, gain: 0.15 * g, peak: 0.5 }); },
  // into somebody's palm
  ygtCatch(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.014, f: 900, q: 0.9, gain: 0.42 * g }); S.thump(t, { f0: 190, f1: 70, dur: 0.12, gain: 0.44 * g }); S.ring(t + 0.004, { f: 587, dur: 0.5, gain: 0.05 * g, parts: [1, 2.76, 5.4], attack: 0.002, air: 0.6, vary: 0 }); },
  ygtCut(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t - 0.0, { dur: 0.16, f0: 3400 * k, fp: 5200 * k, f1: 700, q: 0.9, gain: 0.3 * g, peak: 0.12 }); S.burst(t, { dur: 0.016, f: 2100 * k, q: 1.1, gain: 0.5 * g }); S.thump(t, { f0: 150 * k, f1: 42, dur: 0.26, gain: 0.72 * g }); S.noise(t + 0.01, 0.3, { filter: 'bandpass', f0: 3000 * k, f1: 500, q: 0.6, gain: 0.26 * g, attack: 0.002 }); },
  ygtSand(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.5; S.noise(t, L, { filter: 'bandpass', f0: 1900, f1: 520, q: 0.5, gain: 0.34 * g, attack: 0.012 }); S.noise(t + 0.08, L * 1.3, { filter: 'highpass', f0: 3600, f1: 2200, gain: 0.07 * g, attack: 0.1 }); },
  ygtSlam(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 96, f1: 26, dur: 0.5, gain: 1 * g }); S.noise(t, 0.34, { filter: 'lowpass', f0: 1200, f1: 110, q: 0.5, gain: 0.5 * g, attack: 0.003 }); S.debris(t + 0.12, 7, 0.5, 300, 1400, 0.1 * g); },
  // point first into wet sand, and it hums
  ygtStick(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 120, f1: 38, dur: 0.24, gain: 0.8 * g }); S.noise(t, 0.16, { filter: 'bandpass', f0: 1400, f1: 500, q: 0.7, gain: 0.4 * g, attack: 0.002 }); for (let i = 0; i < 7; i++) S.ring(t + 0.03 + i * 0.075, { f: 220 + 3 * (i % 2), dur: 0.16, gain: 0.07 * g * Math.pow(0.72, i), parts: [1, 2.76, 5.4], attack: 0.004, air: 0.4, vary: 0 }); },
  ygtPull(S, t, o = {}) { const g = o.g || 1; S.scrape(t, { dur: 0.22, f0: 1100, f1: 3000, gain: 0.12 * g, flutter: 60, peak: 0.7 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 1800, q: 0.7, gain: 0.24 * g, attack: 0.02 }); S.ring(t + 0.18, { f: 660, dur: 0.9, gain: 0.05 * g, parts: [1, 2.76, 5.4], attack: 0.01, air: 0.8, vary: 0 }); },
  // steel on steel, and it goes a long way up
  ygtClang(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.02, f: 3400, q: 1.2, gain: 0.7 * g }); S.ring(t, { f: 740, dur: 1.5, gain: 0.2 * g, parts: [1, 1.51, 2.76, 4.1, 5.4], attack: 0.001, air: 1, vary: 0 }); S.thump(t, { f0: 240, f1: 70, dur: 0.16, gain: 0.5 * g }); },
  // a long sleeve, let out, and pulled tight
  ygtSilk(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.2, f0: 700 * k, fp: 3000 * k, f1: 1200, q: 0.8, gain: 0.26 * g, peak: 0.7 }); },
  ygtSnap(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.01, f: 2400 * k, q: 1.6, gain: 0.55 * g }); S.noise(t, 0.09, { filter: 'bandpass', f0: 3400 * k, f1: 1300, q: 0.9, gain: 0.3 * g, attack: 0.001 }); S.thump(t, { f0: 210, f1: 90, dur: 0.07, gain: 0.3 * g }); },
  ygtKick(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.012, f: 620, q: 0.8, gain: 0.5 * g }); S.thump(t, { f0: 150, f1: 40, dur: 0.24, gain: 0.85 * g }); S.noise(t, 0.14, { filter: 'lowpass', f0: 2400, f1: 300, q: 0.6, gain: 0.3 * g, attack: 0.001 }); },
  // two fingers. You hear it in your teeth
  ygtPin(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.007, f: 1700 * k, q: 3, gain: 0.55 * g }); S.thump(t, { f0: 260 * k, f1: 140, dur: 0.05, gain: 0.34 * g }); S.pluck(t, { f: 330 * k, dur: 0.22, gain: 0.07 * g }); },
  ygtPins(S, t, o = {}) { const g = o.g || 1; [1, 1.19, 1.5, 0.75].forEach((k, i) => S.pluck(t + 0.018 * i, { f: 330 * k, dur: 0.6, gain: 0.1 * g })); S.burst(t, { dur: 0.012, f: 1500, q: 2, gain: 0.6 * g }); S.thump(t, { f0: 170, f1: 46, dur: 0.3, gain: 0.7 * g }); },
  ygtGrab(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.016, f: 500, q: 0.8, gain: 0.34 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1200, f1: 600, q: 0.7, gain: 0.24 * g, attack: 0.004 }); S.thump(t, { f0: 130, f1: 70, dur: 0.1, gain: 0.3 * g }); },
  ygtHup(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 110, f1: 50, dur: 0.16, gain: 0.5 * g }); S.swish(t + 0.02, { dur: 0.42, f0: 400, fp: 2200, f1: 900, q: 0.7, gain: 0.32 * g, peak: 0.35 }); },
  ygtFall(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.26, f0: 900, fp: 3000, f1: 2600, q: 1, gain: 0.3 * g, peak: 0.9 }); },
  ygtStep(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 84 * k, f1: 36, dur: 0.14, gain: 0.34 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1000 * k, f1: 420, q: 0.7, gain: 0.16 * g, attack: 0.01 }); },
  // the light going along it
  ygtRead(S, t, o = {}) { const g = o.g || 1; [440, 660, 880, 1320].forEach((f, i) => S.ring(t + 0.11 * i, { f, dur: 1.7 - 0.2 * i, gain: 0.05 * g, parts: [1, 2.01, 3.02], attack: 0.05, air: 0.9, vary: 0 })); S.swish(t, { dur: 0.6, f0: 2400, fp: 5200, f1: 3600, q: 1.4, gain: 0.07 * g, peak: 0.6 }); },
  // the bells on her wrists. Nobody's heard them before
  ygtBells(S, t, o = {}) { const g = o.g || 1; [2093, 2489, 2349, 2794, 2217].forEach((f, i) => S.ring(t + 0.045 * i + 0.012 * (i % 2), { f, dur: 0.5, gain: 0.055 * g, parts: [1, 2.4, 3.9], attack: 0.001, air: 0.8, vary: 0 })); },
  ygtDrag(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.6; S.noise(t, L, { filter: 'bandpass', f0: 1300, f1: 900, q: 1.1, gain: 0.13 * g, attack: L * 0.2 }); S.scrape(t, { dur: L, f0: 900, f1: 700, gain: 0.035 * g, flutter: 24, peak: 0.3 }); },
});
if (typeof A4_ARC !== 'undefined') for (const k of YGT_ALL) A4_ARC.add(k);

// ================================================================ WET SAND. Tongues of it, never two the same height, up quick and down slow
// L: { x, w: half as wide, h, lean, at: when, life }. y: the floor line. dep: how near it's drawn
const ygtJets = (L, y, t0, dep, o = {}) => sfkStand(t0, Math.max(...L.map(j => (j.at || 0) + (j.life || 0.7))), dep, (q, s) => { const P = []; for (const j of L) { const k = (s - (j.at || 0)) / (j.life || 0.7); if (k <= 0 || k >= 1) continue; P.push([j.x + (j.vx || 0) * (s - (j.at || 0)), j.w * (0.55 + 0.45 * Math.min(1, k * 4)), j.h * (k < 0.24 ? easeOut(k / 0.24) : 1 - Math.pow((k - 0.24) / 0.76, 1.7)), (j.lean || 0) * (0.5 + 0.7 * k), clamp((k - 0.4) / 0.6, 0, 1)]); } if (P.length) hrSpray(q, P, y, o.T || YGT_WET, { seed: o.seed || 3 }); });
// all round a place something heavy came down on. (With somebody in the middle of it: y a bit less than theirs, so the tall ones are behind them, and o.fr so the ones in front stay low)
function ygtCrown(x, y, t0, s = 1, o = {}) { const sd = o.seed || 1, h = (i, k) => hash2(i, k, 4100 + sd), back = [], front = []; for (let i = 0; i < 5; i++) { const a = (i - 2) / 2; back.push({ x: x + a * 30 * s, w: (9 + 7 * h(i, 1)) * s, h: (44 - 17 * Math.abs(a) + 20 * h(i, 2)) * s, lean: a * 26 * s + 5, at: 0.012 * h(i, 3), life: 0.6 + 0.24 * h(i, 4) }); } for (let i = 0; i < 4; i++) { const a = (i - 1.5) / 1.5; front.push({ x: x + a * 38 * s, w: (8 + 8 * h(i, 5)) * s, h: (15 + 13 * h(i, 6)) * s * (o.fr || 1), lean: a * 22 * s, at: 0.02, life: 0.5 + 0.2 * h(i, 7) }); } ygtJets(back, y - 1, t0, y - 0.5, { seed: sd + 2, T: o.T }); ygtJets(front, y + 5, t0, y + 8, { seed: sd + 5, T: o.T }); a6Toss(x, y - 4, t0, Math.round(16 * s), o.T || YGT_WET, { a: -90, fan: 150, sp: 210 * s, g: 560, life: 0.8, w: 16, seed: sd, floor: y + 4, y: y + 9 }); }
// the ground opening along a line, a wall of sand either side of it
function ygtFurrow(x0, x1, y, t0, s = 1, o = {}) {
  const L = Math.abs(x1 - x0), d = Math.sign(x1 - x0), n = Math.max(4, Math.round(L / 17)), sd = o.seed || 7, h = (i, k) => hash2(i, k, 4200 + sd), B = [], G = [], run = k => 0.3 * Math.pow(k, 1.35); for (let i = 0; i < n; i++) { const k = (i + 0.4) / n, f = 1 - 0.55 * k; B.push({ x: x0 + d * L * k, w: 13 + 8 * h(i, 1), h: (30 + 26 * h(i, 2)) * f * s, lean: d * (9 + 12 * h(i, 3)), at: run(k), life: 0.56 + 0.2 * h(i, 4) }); G.push({ x: x0 + d * L * k + 5, w: 11 + 7 * h(i, 5), h: (12 + 15 * h(i, 6)) * f * s * (o.fr || 1), lean: d * (8 + 10 * h(i, 7)), at: run(k) + 0.02, life: 0.44 + 0.16 * h(i, 8) }); }
  ygtJets(B, y - 3, t0, y - 0.6, { seed: sd }); ygtJets(G, y + 6, t0, y + 9, { seed: sd + 3 }); ygtGroove(x0, x1, y, t0, o.stay || 2.6, 3.4 * s);
}
// what's left of it on the ground, with a bit of the sky in it
const ygtGroove = (x0, x1, y, t0, life, w = 3, run = 0.3) => { const F = View.F, d = Math.sign(x1 - x0); sfkStand(t0, life, -6e4, (q, s) => { if (View.F !== F) return; const L = Math.abs(x1 - x0) * Math.min(1, run ? Math.pow(s / run, 0.74) : 1), T = Math.abs(x1 - x0); q.globalAlpha *= clamp((life - s) / 0.8, 0, 1); for (let i = 0; i < L; i++) { const k = i / T, X = Math.round(x0 + d * i), W = w * (1 - 0.8 * k) * (0.7 + 0.5 * hash2(i >> 3, 2, 91)), Y = Math.round(y + 1.4 * Math.sin(i * 0.05)); q.fillStyle = YGT_GR[0]; q.fillRect(X, Y - Math.round(W / 2), 1, Math.max(1, Math.round(W))); if (hash2(i >> 1, 3, 92) > 0.25) { q.fillStyle = YGT_GR[2]; q.fillRect(X, Y - Math.round(W / 2) - 1, 1, 1); } if (hash2(i >> 2, 4, 93) > 0.5) { q.fillStyle = YGT_GR[3]; q.fillRect(X, Y + Math.ceil(W / 2), 1, 1); } } }); };

// ================================================================ WHERE IT WENT THROUGH YOU
// one long open cut, bright along the edge and torn behind. a: which way it was going, R: half as long, b: how bent
// (a block can still come a tenth of a second after it's touched them. Then the mark goes again: YGT_HIT, e.of)
let YGT_HIT = null; const ygtOff = e => !!(e.of && rfeOut(e.of));
FX_KINDS.ygtGash = (q, e, u, dt) => { if (ygtOff(e)) return; const a = e.a, ca = Math.cos(a), sa = Math.sin(a), g = Math.min(1, dt / 0.05), n = 26, P = []; for (let i = 0; i <= n; i++) { const k = i / n; if (k > g) break; const l = (k * 2 - 0.86) * e.R + 34 * dt, b = -(e.b == null ? 0.16 : e.b) * e.R * (1 - Math.pow(k * 2 - 1, 2)); P.push([e.x + ca * l - sa * b, e.y + sa * l + ca * b, (e.w || 9) * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * k)), 0.8) * (1 - 0.45 * u)]); } if (P.length > 2) hrBlade(q, P, e.T || YGT_T, clamp((u - 0.24) / 0.76, 0, 1), e.seed || 3, { side: e.side || 1, bits: 9 }); };
const ygtGash = (x, y, a, R, t0, o = {}) => Fx.kind('ygtGash', Object.assign({ x, y, a: a * D2R, R, t0, life: 0.44, of: YGT_HIT, seed: Math.round(x) & 31 }, o));
// lines thrown out one way by something hard: a kick, a palm
FX_KINDS.ygtBurst = (q, e, u, dt) => { if (ygtOff(e)) return; const p = bxPop(dt, 0.04), n = e.n || 8; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 951 + (e.seed || 0)), A = e.a + ((i - (n - 1) / 2) * (e.fan || 150) / n + 12 * (h(1) - 0.5)) * D2R, L = e.R * (0.42 + 0.9 * h(2)) * p, r0 = e.R * (0.1 + 0.62 * u * (1 - 0.4 * u)); hrStroke(q, [[e.x + Math.cos(A) * r0, e.y + Math.sin(A) * r0, 0.5], [e.x + Math.cos(A) * (r0 + L * 0.4), e.y + Math.sin(A) * (r0 + L * 0.4), 2.5 * (1 - 0.6 * u)], [e.x + Math.cos(A) * (r0 + L), e.y + Math.sin(A) * (r0 + L), 0.4]], e.T || YGT_T, clamp((u - 0.2) / 0.8, 0, 1), i + 5); } };
const ygtBurst = (x, y, a, R, t0, o = {}) => Fx.kind('ygtBurst', Object.assign({ x, y, a: a * D2R, R, t0, life: 0.34, of: YGT_HIT, seed: Math.round(x + y) & 31 }, o));

// ================================================================ FOUR PLACES. A pin of light where each finger went, and they stay
const YGT_PIN = [[4, -34], [8, -25], [10, -16], [2, -41]], YGT_PC = ['#6c0c24', '#e02c48', '#ff9c88', '#fff4e4', '#ffffff'];
// The last one sets off all of the ones that got in: a line snaps through them, and out of the far side of each comes a needle of light. If the last one's blocked they go out
const YGT_ND = [[-0.17, 74], [0.07, 96], [0.36, 66], [-0.3, 104]], YGT_PD = ['#3c0618', '#6c0c24', '#a01430', '#e02c48', '#ff9c88'];
function ygtPins(F, a, g, d, t0) {
  sfkStand(t0, 9, () => { const v = View.of(g); return v ? v.y + 0.5 : 1e5; }, (q, s, t) => {
    const v = View.of(g), B = a.blows; if (!v || View.F !== F || !a.ygPin) return; const L = a.ygPin.filter(p => !rfeOut(B[p.i])), end = a.ygPin.end != null ? t - a.ygPin.end : -1, out = rfeOut(B[3]), go = end >= 0 && !out, f = end < 0 ? 0 : clamp(out ? end / 0.24 : (end - 0.2) / 0.5, 0, 1); if (f >= 1) return;
    const X = Math.round(v.x), Y = Math.round(v.y + (v.lift || 0)), at = p => [X + p.d * YGT_PIN[p.i][0], Y + YGT_PIN[p.i][1]], px = (x, y, c) => { q.fillStyle = YGT_PC[c]; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
    if (go) {
      const S = [3, 0, 1, 2].map(i => L.find(p => p.i === i)).filter(Boolean), Z = S.map(at), z = []; Z.forEach((A, i) => { const B = Z[i + 1]; z.push([A[0], A[1]]); if (B) z.push([(A[0] + B[0]) / 2 + 7 * S[i].d * (i % 2 ? -1 : 1), (A[1] + B[1]) / 2]); }); const n = Math.max(1, Math.round(z.length * clamp(end / 0.05, 0, 1))), Q = z.slice(0, n);
      S.forEach((p, i) => { const [x, y] = at(p), [r, l] = YGT_ND[p.i], w = bxPop(Math.max(0, end - 0.012 * i), 0.055), x1 = l * w * (1 + 0.3 * f), x0 = l * 0.72 * f * w, H = k => [x - p.d * lerp(x0, x1, k), y + r * lerp(x0, x1, k)]; const W = 3.8 * (1 - 0.75 * f), N = [0, 0.22, 0.6, 1].map((k, j) => H(k).concat([0.8, W, W * 0.6, 0.4][j])); hrStroke(q, N.map(e => [e[0], e[1] + 0.6, e[2] + 1.8 * (1 - f)]), YGT_PD, f, 11 + p.i, 1); hrStroke(q, N, YGT_PC, f, 3 + p.i, 1); });
      if (Q.length > 1) { hrStroke(q, Q.map(([x, y]) => [x, y, 4.2 * (1 - f)]), YGT_PD, f, 5, 1); hrStroke(q, Q.map(([x, y]) => [x, y, 2 * (1 - 0.7 * f)]), YGT_PC, f, 7, 1); }
    }
    for (const p of L) { const [x, y] = at(p), w = t - p.t; if (w < 0) continue; const pop = w < 0.14 ? 1 - w / 0.14 : 0, r = Math.round((go ? 7 * (1 - f) : 3 * (1 - f)) + 8 * pop); for (let j = 1; j <= r; j++) { const c = j < r * 0.4 ? 4 : j < r * 0.72 ? 2 : 1; if (hash2(j >> 1, p.i, 33) < 0.16 + 0.5 * f) continue; px(x + j, y, c); px(x - j, y, c); px(x, y + j * 0.7, c); px(x, y - j * 0.7, c); } for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) px(x + dx, y + dy, f > 0.5 ? 2 : 4); }
  });
}

// ================================================================ HER SLEEVES, WHEN THEY'RE GOING SOMEWHERE
// round an arm: straight there, and then round it. s: seconds in
function ygtSlvTo(v, a, s) {
  const Z = v.ygSl, J = a && a.sf && a.sf.kd; if (!Z || !Z.S) return; const [N, W] = Z.S; if (!J || J.m !== 'slv' || a.done && s > J.T[2] + 0.1) { for (const S of Z.S) if (S.to) { S.to = null; S.gap = null; S.w1 = null; } return; }
  const g = View.of(J.g), T = J.T, d = ygtDirOf(v); if (!g) return; const hit = i => a.blows[i] && a.blows[i].grade && rfeOut(a.blows[i]);
  if (s > T[0] - 0.13 && s < T[2] - 0.055 && !hit(0)) {
    const gr = clamp((s - T[0] + 0.13) / 0.13, 0.12, 1), wr = clamp((s - T[0] + 0.03) / 0.16, 0, 1), sag = s < T[0] ? 0 : 13 * (1 - smooth(clamp((s - T[2] + 0.34) / 0.16, 0, 1))) * (0.5 + 0.5 * Math.cos((s - T[0]) * 5)) * smooth(clamp((s - T[0] - 0.05) / 0.2, 0, 1)), C = () => [Math.round(g.x) - d * 1, g.y + (g.lift || 0) - 27], R = 9.4, RL = 7.2, turns = 1.75;
    const at = u => { const H = N.n[0], c = C(), ex = c[0] - d * R, ey = c[1], L1 = Math.hypot(ex - H.x, ey - H.y), L2 = turns * TAU * RL * wr, D = u * (L1 * gr + L2); if (D <= L1 * gr) { const k = D / Math.max(1, L1); return { x: lerp(H.x, ex, k), y: lerp(H.y, ey, k) + sag * Math.sin(Math.PI * k) - 5 * (1 - gr) * Math.sin(Math.PI * k) }; } const w = (D - L1 * gr) / RL, A = Math.PI + w; return { x: c[0] - d * -R * Math.cos(A), y: c[1] + 3.8 * Math.sin(w) + 2.1 * w, w }; };
    N.to = { k: 1, at }; N.w1 = 5; N.gap = u => { const e = at(u); return e.w != null && Math.sin(e.w) < -0.25; };
  } else if (N.to) { N.to = null; N.gap = null; N.w1 = null; N.n.forEach((p, j) => { const k = j / (YGT_SN - 1); p.px = p.x + d * 4.2 * k; p.py = p.y + 3.4 * k; }); }          // (let go of, and flung back past her)
  if (s > T[1] - 0.24 && s < T[1] + 0.13) {
    const hh = W.n[0], aim = -Math.atan2(g.y + (g.lift || 0) - 25 - hh.y, Math.max(12, Math.abs(g.x - hh.x))) / D2R, th = q => { const k = (q - T[1] + 0.21) / 0.21; return lerp(168, aim, k < 0 ? 0 : k > 1 ? 1 + (k - 1) * 0.3 : Math.pow(k, 1.5)) * D2R; }, sg = 7.6; W.to = { k: smooth(clamp((s - T[1] + 0.24) / 0.08, 0, 1)) * (1 - smooth(clamp((s - T[1] - 0.05) / 0.08, 0, 1))) || 0.001, at: u => { const H = W.n[0], m = Math.round(u * (YGT_SN - 1)); let x = H.x, y = H.y; for (let j = 1; j <= m; j++) { const A = th(s + 0.085 * (1 - j / (YGT_SN - 1))); x += d * Math.cos(A) * sg; y -= Math.sin(A) * sg; } return { x, y }; } };
  } else if (W.to) W.to = null;
}
function ygtEach(v, p, t, a, s) { if (v.u.kind === 'gaterowan') ygtSlvTo(v, a, s); if (typeof ygt2Each === 'function') ygt2Each(v, p, t, a, s); }

// ================================================================ THE FIRST HALF, AS IT'S PLAYED
function ygtPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, F = V.F, J = S && S.kd, B = a.blows; if (!J) return; const cl = b => b.grade === 'clean', hx = b => V.of(b.tgt) || b.tgt, ds = ygtT(a, t), seen = (n, s, f) => { const K = a.ygSeen || (a.ygSeen = {}); if (ds >= s && !K[n]) { K[n] = 1; f(t); } };
  const h0 = X.hit; Object.assign(X, { seen, hx, hit: (i, f) => { if (B[i] && t < B[i].L - 0.002) return; h0(i, (b, ...r) => { YGT_HIT = b; try { f(b, ...r); } finally { YGT_HIT = null; } }); } });          // (hit: the kit's own lets a blow that's been blocked early start 0.06 s ahead. Nothing here shows before the blade's there)
  if (typeof ygt2Play === 'function' && ygt2Play(V, a, t, due, dir, X)) return;
  // out of the sand, or stood in it
  if (J.out != null) at('out', T0 + J.out, T => { play('ygtPull', T); const f = F.ygtAt || { x: 340, y: FIGHT_Y + 4 }; ygtCrown(f.x, f.y, T, 0.5, { seed: 5 }); });
  for (const e of S.sw || []) if (e[1] === 'd' && e[0] > 0.1 && !(S.kd.knock != null)) seen('pl' + e[0], e[0], T => { play('ygtStick', T, { g: 0.8 }); ygtCrown(e[2], e[3], T, 0.45, { seed: 3 }); });
  for (const e of S.sw || []) if (e[1] === 'h' && e[0] > 0.6 && !['pass', 'alone', 'up', 'three'].includes(J.m)) seen('pk' + e[0], e[0], T => play('ygtPull', T, { g: 0.8 }));
  // knocked out of the air
  if (J.knock != null) {
    at('kn', T0 + J.knock, T => { const b = B[B.length - 1], y = b.tgt.y - 30; play('ygtClang', T); play('ygtWhir', T + 0.05, { L: 0.6, n: 5 }); shake(T, 8, 0.3); light(b.tgt.x + 8, y, 120, T, 0.7, 0.3, YGT_LT); ygtBurst(b.tgt.x + 10, y, -60, 54, T, { n: 11, fan: 210 }); V.punch = { t0: T, amp: 0.07, x: b.tgt.x + 10, y }; });
    seen('kd', J.knock + 0.72, T => { play('ygtStick', T, { g: 1.2 }); shake(T, 7, 0.24); ygtCrown(J.kx, J.ky, T, 0.95, { seed: 9 }); light(J.kx, J.ky - 30, 70, T, 0.4, 0.4, YGT_LT); });
  }
  if (J.m === 'yew') {
    const n = Math.max(2, Math.round((J.W1 - J.W0) / 0.24)); at('go', T0 + J.W0, T => { play('ygtDrag', T, { L: J.W1 - J.W0 }); for (let i = 0; i < n; i++) play('ygtStep', T + (J.W1 - J.W0) * (i + 0.8) / n, { g: 1.1 }); });
    at('dg', T0 + J.W0 + 0.02, T => { const x0 = u.x + 60, L = J.W1 - J.W0; sfkStand(T, 2.8, -6e4, (q, s) => { if (V.F !== F) return; const x1 = lerp(x0, J.X + 74, clamp(s / L, 0, 1)), y0 = u.y + 3, y1 = u.y + J.gy + 3; q.globalAlpha *= clamp((2.8 - s) / 0.7, 0, 1); for (let x = Math.round(x1); x < x0; x++) { const k = (x0 - x) / Math.max(1, x0 - J.X - 74), y = Math.round(lerp(y0, y1, k) + 1.2 * Math.sin(x * 0.09)); q.fillStyle = YGT_GR[0]; q.fillRect(x, y, 1, 2); if (hash2(x >> 1, 6, 94) > 0.4) { q.fillStyle = YGT_GR[hash2(x >> 2, 7, 94) > 0.6 ? 3 : 2]; q.fillRect(x, y - 1, 1, 1); } } }); });
    X.pre(0, 0.3, 'lift', (b, T) => { play('ygtThrow', T + 0.16, { g: 0.7 }); });
    X.hit(0, (b, x, y, out) => { play('ygtCut', t, { g: 1.2, k: 0.8 }); play('ygtSlam', t); play('ygtSand', t, { g: 1.2, L: 0.6 }); shake(t, 13, 0.36); const gx = b.tgt.x, gy = b.tgt.y; ygtFurrow(gx + 60, gx - 104, gy - 0.5, t - 0.02, 1.35, { seed: 4, fr: 0.5 }); light(gx + 4, y, 130, t, 0.5, 0.34, YGT_LT); if (!out) { ygtGash(x + 6, y - 6, 112, 46, t - 0.01, { w: 13, b: 0.2, side: -1 }); V.punch = { t0: t, amp: cl(b) ? 0.03 : 0.06, x, y }; } });
    X.hit(1, (b, x, y, out) => { play('ygtCut', t, { g: 1 }); play('ygtSand', t, { g: 1 }); shake(t, 8, 0.24); ygtJets([0, 1, 2, 3].map(i => ({ x: b.tgt.x + 34 - i * 17, w: 11 + 3 * (i % 2), h: 34 + 17 * i, lean: -16 - 9 * i, at: 0.012 * i, life: 0.6 + 0.06 * i })), b.tgt.y + 3, t - 0.02, b.tgt.y - 0.6, { seed: 6 }); light(x, y, 90, t, 0.4, 0.3, YGT_LT); if (!out) ygtGash(x + 4, y - 4, -116, 48, t - 0.01, { w: 11, b: 0.24, side: 1 }); });
  } else if (J.m === 'row') {
    at('go', T0 + J.W0, T => { for (let i = 0; i < 3; i++) play('ygtStep', T + (J.W1 - J.W0) * (i + 0.7) / 3, { g: 0.4, k: 1.7 }); play('ygtSilk', T + 0.05, { g: 0.6 }); });
    const skirt = (T, dirn) => { play('ygtWhir', T - 0.24, { L: 0.24, n: 2, g: 1.6 }); const L = []; for (let i = 0; i < 9; i++) { const A = (200 + i * 44) * D2R, c = Math.cos(A), s = Math.sin(A); if (s < -0.2) continue; L.push({ x: J.X + 8 + c * 66, w: 11, h: 9 + 9 * hash2(i, 2, 71), lean: -c * 6 + dirn * 9, at: 0.03 * i, life: 0.44 }); } ygtJets(L, u.y + J.gy + 6, T - 0.24, u.y + J.gy + 5, { seed: 8 }); };
    X.pre(0, 0.3, 'sp', b => skirt(b.L, -1)); if (B[1]) X.pre(1, 0.26, 'sq', b => skirt(b.L, 1));
    for (let i = 0; i < B.length; i++) X.hit(i, (b, x, y, out) => {
      if (b.def.ygKick) { play('ygtKick', t); shake(t, 9, 0.26); light(x, y, 80, t, 0.4, 0.26, YGT_LT); if (!out) ygtBurst(x - 2, y - 4, 180, 46, t, { T: YGT_SILK, fan: 130, n: 9 }); ygtGroove(b.tgt.x + 4, b.tgt.x - 24, b.tgt.y + 1, t, 1.6, 2, 0.16); return; }
      play('ygtCut', t, { k: 1.15 }); play('ygtSnap', t + 0.03, { g: 0.6 }); shake(t, 9, 0.26); light(x, y, 100, t, 0.46, 0.3, YGT_LT); if (!out) { ygtGash(x + 6, y, b.def.ygBk ? 8 : 172, 62, t - 0.012, { w: 10, b: b.def.ygBk ? 0.12 : -0.12, side: b.def.ygBk ? 1 : -1 }); V.punch = { t0: t, amp: 0.045, x, y }; } });
  } else if (J.m === 'tho') {
    X.pre(0, 0.62, 'hd', (b, T) => { play('ygtStep', T, { g: 0.5, k: 1.5 }); play('ygtStep', T + 0.08, { g: 0.7 }); }); X.pre(0, 0.26, 'go', (b, T) => { play('ygtThrow', T, { g: 1 }); play('ygtDrag', T + 0.04, { L: 0.2, g: 2 }); const x0 = J.X + 112; ygtJets([0, 1, 2, 3, 4].map(i => ({ x: x0 - i * 20, w: 9 + 3 * (i % 2), h: 10 + 6 * hash2(i, 3, 77), lean: 12, at: 0.08 + 0.024 * i, life: 0.4 })), u.y + J.gy + 4, T, u.y + J.gy + 6, { seed: 12 }); });
    for (let i = 0; i < B.length; i++) X.hit(i, (b, x, y, out) => {
      play('ygtCut', t, { k: 1.3, g: 0.95 }); shake(t, i ? 8 : 9, 0.24); light(x, y, 90, t, 0.44, 0.28, YGT_LT); if (i === 0) { play('ygtSand', t, { g: 0.9, L: 0.4 }); ygtJets([0, 1, 2, 3].map(j => ({ x: b.tgt.x + 40 - j * 15, w: 9 + 2 * (j % 2), h: 24 + 19 * j, lean: -10 - 8 * j, at: 0.01 * j, life: 0.5 + 0.07 * j })), b.tgt.y + 3, t - 0.03, b.tgt.y + 7, { seed: 14 }); }
      if (out) return; if (b.def.ygTh) { ygtGash(x + 14, y, 180, 74, t - 0.01, { w: 8, b: 0.05 }); ygtBurst(x - 8, y, 180, 40, t, { fan: 90, n: 7 }); } else ygtGash(x + 4, y - 4, i ? 118 : -106, 44, t - 0.01, { w: 9, b: 0.22, side: i ? -1 : 1 }); V.punch = { t0: t, amp: 0.04, x, y }; });
  } else if (J.m === 'pass' || J.m === 'alone') {
    at('rn', T0 + 0.2, T => { for (let i = 0; i < 4; i++) play('ygtStep', T + i * 0.15, { g: 0.6, k: ygtN(J.to) === 'yew' ? 1 : 1.6 }); }); at('th', T0 + J.tr, T => { play('ygtThrow', T, { g: 1.2 }); play('ygtWhir', T, { L: J.tc - J.tr, n: Math.max(2, Math.round((J.tc - J.tr) / 0.13)), g: 1.4 }); }); if (J.knock == null) seen('ct', J.tc, T => { play('ygtCatch', T); const w = V.of(J.to); if (w) light(w.x, w.y - 60, 50, T, 0.4, 0.2, YGT_LT); });
    B.forEach((b, i) => X.hit(i, (q, x, y, out) => { const w = V.of(b.tgt), fly = q.def.ygAir, dr = fly ? (J.m === 'alone' && i ? 1 : J.mB === false ? 1 : -1) : q.def.back ? 1 : -1; if (fly && cl(q) && J.m !== 'x') return; play('ygtCut', t, fly ? { k: 1.2, g: 0.9 } : { g: 1.15, k: ygtN(J.to) === 'yew' ? 0.8 : 1.1 }); shake(t, fly ? 7 : 11, 0.26); light(w.x, y, 96, t, 0.46, 0.3, YGT_LT); if (out) return; ygtGash(w.x, y - 1, dr > 0 ? 6 : 174, fly ? 62 : 56, t - 0.012, { w: fly ? 8 : 12, b: dr > 0 ? -0.12 : 0.12, side: dr > 0 ? -1 : 1 }); if (!fly && ygtN(J.to) === 'yew') { play('ygtSlam', t, { g: 0.8 }); ygtCrown(w.u.x, w.u.y - 1, t, 0.75, { seed: 8, fr: 0.55 }); } V.punch = { t0: t, amp: fly ? 0.03 : 0.055, x, y }; }));
  } else if (J.m === 'up') {
    at('go', T0 + 0.2, T => { for (let i = 0; i < 3; i++) play('ygtStep', T + i * 0.17); }); if (J.ta != null) at('ta', T0 + J.ta, T => { play('ygtThrow', T, { g: 1.2 }); play('ygtWhir', T, { L: 0.5, n: 4 }); }); at('st', T0 + J.st, T => play('ygtGrab', T, { g: 0.8 })); at('hp', T0 + J.th, T => { play('ygtHup', T); shake(T, 5, 0.2); ygtCrown(J.X + 2, u.y + J.gy, T, 0.42, { seed: 4 }); const x = J.HX - 6, y0 = u.y + J.gy - 90; sfkStand(T + 0.03, 0.44, 6e4, (q, s) => { const f = s / 0.44; for (let i = 0; i < 5; i++) hrStroke(q, [[x + (i - 2) * 6, y0 + 40 - 60 * f, 0.4], [x + (i - 2) * 5 - 2, y0 - 60 - 60 * f, 1.8 * (1 - f)], [x + (i - 2) * 4 - 4, y0 - 190, 0.5]], YGT_SILK, f, i + 2, 1); }); });
    X.pre(0, 0.26, 'dn', (b, T) => play('ygtFall', T)); X.hit(0, (b, x, y, out) => { const g = b.tgt; play('ygtCut', t, { g: 1, k: 0.9 }); play('ygtStick', t, { g: 1.1 }); play('ygtSlam', t, { g: 1 }); play('ygtSand', t, { L: 0.6 }); shake(t, 13, 0.36); ygtCrown(g.x + 9, g.y - 1, t - 0.02, 1.35, { seed: 11, fr: 0.55 }); light(g.x + 8, g.y - 20, 110, t, 0.3, 0.3, YGT_LT); if (!out) { ygtGash(g.x + 11, g.y - 40, 92, 58, t - 0.02, { w: 9, b: 0.05 }); V.punch = { t0: t, amp: 0.06, x, y }; } });
    seen('off', J.T + 0.42, T => { play('ygtPull', T, { g: 0.8 }); play('ygtSilk', T + 0.05); });
  } else if (J.m === 'slv') {
    at('go', T0 + 0.2, T => { play('ygtSilk', T, { g: 0.7 }); for (let i = 0; i < 3; i++) play('ygtStep', T + i * 0.14, { g: 0.4, k: 1.7 }); }); X.pre(0, 0.14, 'ou', (b, T) => play('ygtSilk', T, { k: 1.3 })); X.pre(1, 0.24, 'wh', (b, T) => play('ygtSilk', T, { k: 1.1, g: 1.2 })); X.pre(2, 0.3, 'yk', (b, T) => { play('ygtSnap', T + 0.02, { k: 0.8, g: 0.8 }); play('ygtSilk', T, { g: 0.8 }); });
    X.hit(0, (b, x, y, out) => { play('ygtSnap', t, { g: 0.9 }); shake(t, 4, 0.14); if (!out) ygtBurst(x + 6, y - 6, 200, 20, t, { T: YGT_SILK, n: 5, fan: 160 }); }); X.hit(1, (b, x, y, out) => { play('ygtSnap', t, { g: 1.2, k: 1.2 }); shake(t, 6, 0.18); light(x, y, 60, t, 0.3, 0.2, [255, 120, 96]); if (!out) ygtGash(x - 6, y - 6, 100, 46, t - 0.02, { T: YGT_SILK, w: 11, b: -0.3, side: -1 }); });
    X.hit(2, (b, x, y, out) => { play('ygtKick', t); shake(t, 11, 0.3); light(x, y, 90, t, 0.44, 0.28, YGT_LT); const w = hx(b); if (!out) { ygtBurst(w.x + 4, y - 4, 180, 56, t, { T: YGT_SILK, fan: 120, n: 10 }); V.punch = { t0: t, amp: 0.055, x: w.x, y }; } ygtGroove(b.tgt.x + 44, b.tgt.x - 6, b.tgt.y + 1, t, 1.8, 2.4, 0.2); a6Toss(w.x, b.tgt.y, t, 12, YGT_WET, { a: -150, fan: 60, sp: 150, g: 420, life: 0.6, floor: b.tgt.y + 4 }); });
  } else if (J.m === 'four') {
    at('go', T0 + 0.12, T => { for (let i = 0; i < 3; i++) play('ygtStep', T + i * 0.1, { g: 0.3, k: 2 }); }); at('pins', T0 + 0.02, T => { a.ygPin = []; ygtPins(F, a, J.g, dir, T); }); X.pre(J.j, 0.3, 'ov', (b, T) => play('ygtSilk', T, { k: 0.7, g: 0.7 }));
    for (let i = 0; i < 4; i++) X.hit(i, (b, x, y, out) => { const L = a.ygPin || (a.ygPin = []); if (i === 3) L.end = t; if (out) return; L.push({ i, t, d: -dir * (i >= J.j ? -1 : 1) }); if (i < 3) { play('ygtPin', t, { k: [1, 1.12, 1.26][i] }); shake(t, 3, 0.1); } else { play('ygtPins', t); shake(t, 10, 0.3); light(x, y, 54, t, 0.26, 0.24, [255, 90, 90]); V.punch = { t0: t, amp: 0.05, x, y }; } });
  } else if (J.m === 'sit') {
    const n = 3; at('go', T0 + 0.2, T => { for (let i = 0; i < n; i++) play('ygtStep', T + i * 0.2); }); at('gr', T0 + J.tg, T => play('ygtGrab', T, { g: 1.2 })); at('up', T0 + J.tg + 0.06, T => play('ygtHup', T, { g: 0.5 })); at('wk', T0 + J.tg + 0.4, T => { play('ygtStep', T); play('ygtStep', T + 0.22); });
    X.hit(0, (b, x, y, out) => { const w = hx(b); const gy = b.tgt.y; play('ygtSlam', t, { g: 1.3 }); play('ygtSand', t, { g: 1.2, L: 0.6 }); shake(t, 14, 0.4); light(w.x, y, 80, t, 0.3, 0.26, [255, 200, 160]); ygtCrown(w.x, gy - 1, t - 0.04, 1.25, { seed: 21, fr: 0.5 }); ygtFurrow(w.x - 12, w.x - 112, gy - 0.5, t - 0.02, 0.85, { seed: 5, fr: 0.5 }); ygtFurrow(w.x + 14, w.x + 104, gy - 0.5, t - 0.02, 0.75, { seed: 9, fr: 0.5 }); V.punch = { t0: t, amp: out ? 0.03 : 0.065, x: w.x, y }; });
  }
}

// ================================================================ HOW THEY COME
// They're there already, heads down, and it's standing in the sand between them. Rowan pulls it out and holds it flat, for you to read. Then she gets a better grip on it, and it goes round, and none of them looks
const YGT_IN = { out: 1.16, flat: 1.6, read: 2.05, grip: 3.2, a: 3.66, b: 4.14, c: 4.5, d: 5.0, end: 5.5 };
// where the sword is meanwhile (js/main.js brings each of them on 0.24 s after the one before, Thorn first; every time here counts from Thorn's)
function ygtInSet(F) {
  F.ygIn = null; const [T, R, Y] = ['thorn', 'rowan', 'yew'].map(n => F.units.find(u => u.kind === 'gate' + n)), t0 = T && F.arrive[T.id], q = YGT_IN, W = F.ygt && F.ygt.who; if (t0 == null || !R || !Y || R.down || Y.down || T.down || !W) return;
  const L = [[0, 'd', R.x - 32, R.y, 96], [q.out, 'h', R]]; if (W !== R) L.push([q.a, 'f', { to: q.b, P: [[q.a, null], [(q.a + q.b) / 2, (R.x + Y.x) / 2 + 6, R.y - 158, 1e5], [q.b, null]], u: Y, n: 1 }], [q.b, 'h', Y]); if (W === T) L.push([q.c, 'f', { to: q.d, P: [[q.c, null], [(q.c + q.d) / 2, (Y.x + T.x) / 2, R.y - 146, 1e5], [q.d, null]], u: T, n: -1 }], [q.d, 'h', T]); F.ygIn = { t0, t1: t0 + q.end, L };
}
{
  const q = YGT_IN, on = n => { const F = View.F, W = F.ygIn && F.ygt.who; return !!W && (n === 'yew' ? W.kind !== 'gaterowan' : W.kind === 'gatethorn'); }, cw = () => { const F = View.F, I = F && F.ygIn; return I ? smooth(clamp((F.t - I.t0 - q.grip) / 0.9, 0, 1)) : 0; }, cam = { get z() { return lerp(0.88, 0.71, cw()); }, get dx() { return lerp(2, -42, cw()); }, get dy() { return lerp(-76, -112, cw()); } }, at0 = () => ({ dx: 0, dy: 0 }), late = (K, d) => K.map(k => [Math.max(0, k[0] - d), ...k.slice(1)]);
  // the poses for those who don't get it after all are the ones they'd stand in anyway
  const K = {
    rowan: [[0, 'inA', 0], [0.55, 'inA', 0], [0.92, 'oA', 0.32], [1.02, 'oA', 0], [q.out + 0.04, 'oB', 0.14, 'in'], [1.32, 'oB', 0], [q.flat, 'inR', 0.26, 'out'], [q.grip - 0.16, 'inR', 0], [q.grip + 0.04, 'inG', 0.18], [q.a - 0.24, 'inG', 0], [q.a, 'pA2', 0.2, 'in'], [q.a + 0.1, 'pA2', 0], [q.a + 0.5, 'idle', 0.38], [q.end, 'idle', 0]],
    yew: [[0, 'inA', 0], [0.4, 'inA', 0], [0.95, 'inB', 0.5], [q.b - 0.38, 'inB', 0], [q.b - 0.1, 'cA', 0.26], [q.b, 'cB', 0.07, 'out'], [q.b + 0.08, 'cB', 0], [q.c - 0.08, 'pA2', 0.2, 'out'], [q.c, 'pB', 0.07, 'in'], [q.c + 0.16, 'pB', 0], [q.c + 0.6, 'idle', 0.4], [q.end, 'idle', 0]],
    thorn: [[0, 'inA', 0], [1.0, 'inA', 0], [1.3, 'idle', 0.26], [q.d - 0.36, 'idle', 0], [q.d - 0.1, 'cA', 0.24], [q.d, 'cB', 0.06, 'out'], [q.d + 0.1, 'cB', 0], [q.end - 0.05, 'idS', 0.32], [q.end, 'idS', 0]],
  };
  const hold = (v, s, p) => { const n = ygtN(v.u), P = YGT_POS[v.u.kind], t0 = n === 'rowan' ? q.grip + 0.1 : n === 'yew' ? q.b - 0.38 : q.d - 0.36, k = smooth(clamp((s - t0) / 0.4, 0, 1)); if (k > 0 && (n === 'rowan' ? View.F.ygt.who === v.u : !on(n) || (n === 'yew' && View.F.ygt.who === v.u && s > q.b + 0.1))) { const G = View.F.ygt.who === v.u ? P.idS : P.idle; for (const c in G) if (typeof G[c] === 'number' && typeof p[c] === 'number' && !YGT_NO.has(c)) p[c] = lerp(p[c], G[c], n === 'yew' && View.F.ygt.who === v.u ? smooth(clamp((s - q.b - 0.1) / 0.35, 0, 1)) : k); } return { dx: 0, dy: 0 }; };
  const read = (V, t) => { const F = V.F; Sfx.play('ygtRead', 0); a6Pic(t, 0.62, 'all', (C, s) => { const S = F.ygWas; if (V.F !== F || !S) return; const g = C.g, k = smooth(clamp(s / 0.56, 0, 1)), r = lerp(14, YGT_REACH + 4, k); g.save(); g.translate(Math.round(S.x), Math.round(S.y)); g.rotate(S.a * D2R); g.globalCompositeOperation = 'screen'; for (let y = -6; y <= 6; y++) { g.globalAlpha = Math.min(1, 4 * k * (1 - k) + 0.1) * (1 - Math.abs(y) / 9); g.fillStyle = '#ffc89c'; g.fillRect(r - y * 0.7 - 5, y, 10, 1); g.fillStyle = '#fff0d0'; g.fillRect(r - y * 0.7 - 2, y, 4, 1); } g.restore(); }); };
  ARRIVE.gatethorn = { len: q.end, there: true, star: true, cam, keys: K.thorn, at: (v, s, p) => hold(v, s, p), cues: [[q.d, (V, v, t) => { if (on('thorn')) { Sfx.play('ygtCatch', 0); V.shake = { t0: t, amp: 2, dir: 0, len: 0.12 }; } }]] };
  ARRIVE.gaterowan = { len: q.end - 0.24, there: true, cam, keys: late(K.rowan, 0.24), at: (v, s, p) => hold(v, s + 0.24, p), cues: [[q.out - 0.24, (V, v, t) => { if (!V.F.ygIn) return; Sfx.play('ygtPull', 0); V.shake = { t0: t, amp: 3, dir: 0, len: 0.18 }; ygtCrown(v.u.x - 32, v.u.y, t, 0.55, { seed: 5 }); }], [q.flat - 0.4, () => Sfx.play('ygtSilk', 0, { g: 0.6 })], [q.read - 0.24, (V, v, t) => { if (V.F.ygIn) read(V, t); }], [q.grip - 0.28, () => Sfx.play('ygtGrab', 0, { g: 0.5 })], [q.a - 0.24, V => { if (on('yew')) { Sfx.play('ygtThrow', 0); Sfx.play('ygtWhir', 0, { L: q.b - q.a, n: 3 }); } }]] };
  ARRIVE.gateyew = { len: q.end - 0.48, there: true, cam, keys: late(K.yew, 0.48), at: (v, s, p) => hold(v, s + 0.48, p), cues: [[q.b - 0.48, (V, v, t) => { if (on('yew')) { Sfx.play('ygtCatch', 0, { g: 1.1 }); V.shake = { t0: t, amp: 2, dir: 0, len: 0.12 }; } }], [q.c - 0.48, V => { if (on('thorn')) { Sfx.play('ygtThrow', 0); Sfx.play('ygtWhir', 0, { L: q.d - q.c, n: 3 }); } }]] };
}

// ================================================================ HOW THEY GO
// Whoever's beaten walks off and sits down by the gate, and stays there. The last one stands the sword up in the sand first, and lets go of it. Then the doors open
const YGT_GO = { walk: 0.95, sat: 2.0, len: 2.7, last: 5.8, plant: 1.62, open: 2.3 };
const YGT_FK = [[0, 'hurt', 0.05, 'out'], [0.34, 'hurt', 0], [0.62, 'daze', 0.24], [2.0, 'daze', 0], [2.16, 'd1', 0.15], [2.22, 'd1', 0], [2.46, 'sit', 0.22, 'in'], [3.8, 'sit', 0], [4.6, 'sit2', 0.7]];
const YGT_FL = [[0, 'hurt', 0.05, 'out'], [0.42, 'hurt', 0], [0.78, 'daze', 0.3], [1.12, 'daze', 0], [1.46, 'oB', 0.3], [YGT_GO.plant, 'oA', 0.1, 'in'], [2.5, 'oA', 0], [3.0, 'd1', 0.44], [3.4, 'd1', 0], [3.72, 'sit', 0.28, 'in'], [4.4, 'sit', 0]], YGT_FN = YGT_FL.filter(k => k[1] !== 'oA' && k[1] !== 'oB');
// which of the two it is, found out once. The last one's whoever had the sword, if they all went down together
function ygtGone(v) {
  const F = View.F, Z = v.ygFa; if (Z && Z.F === F && Z.t === v.fallT) return Z; const S = F.ygt, all = !ygtUp(F).length, last = all && (F.ygEnd || (F.ygEnd = S && S.st === 'held' && S.who ? S.who : v.u)) === v.u, has = last && S.st === 'held' && S.who === v.u, N = (v.ygFa = { F, t: v.fallT, last, has, x: v.u.x + 10 - 32, y: v.u.y, k: null });
  if (last) { const mk = K => K.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })); N.k = mk(has ? YGT_FL : YGT_FN); if (has) F.ygIn = { t0: Math.max(v.fallT, v.fallShownT ?? v.fallT), t1: 1e9, L: [[0, 'h', v.u], [YGT_GO.plant, 'd', N.x, N.y, 96]] }; } return N;
}
function ygtGoAt(v, s0, p) {
  const F = View.F, Z = ygtGone(v), s = v.u.ygSat ? s0 + 20 : s0, n = ygtN(v.u), kb = 10 * easeOut(clamp(s / 0.24, 0, 1)); let r;
  if (Z.last) { const A = v.art; Object.assign(p, poseAt(Z.k, A.poses, A.rest, Math.max(0, s))); r = { dx: kb, dy: 0 }; }
  else { if (v.u.ygSat) Object.assign(p, v.art.poses.sit2); const [X, Y] = YGT_SIT[n], q = clamp((s - YGT_GO.walk) / (YGT_GO.sat - YGT_GO.walk), 0, 1), m = n === 'yew' ? 3 : 4, k = (Math.floor(q * m) + lerp((q * m) % 1, smooth((q * m) % 1), 0.55)) / m; p.fl = q > 0 && q < 1 ? 0 : 1; p.dz = -Math.round((Y - v.u.y) * k); r = { dx: lerp(kb, X - v.u.x, k), dy: 0 }; }
  // they look up when the light comes in
  if (F.ygOpenT != null && p.sit > 0.5) { const k = smooth(clamp((F.t - F.ygOpenT - 0.5 - 0.35 * YGT_ALL.indexOf(v.u.kind)) / 0.7, 0, 1)); p.tip = lerp(p.tip, -6, k); p.cl = lerp(p.cl, p.cl - 5, k); p.cx -= 1.5 * k; } return r;
}
const ygtSitDown = (V, v, t) => { if (v.u.ygSat) return; const y = ygtN(v.u) === 'yew'; Sfx.play('ygtStep', 0, { g: y ? 1.6 : 1, k: y ? 0.8 : 1.2 }); if (y) V.shake = { t0: t, amp: 4, dir: 0, len: 0.2 }; if (ygtN(v.u) === 'rowan') Sfx.play('ygtBells', 0.02, { g: 0.4 }); for (const s of [1, -1]) Fx.dust({ x: v.x + s * (y ? 20 : 11), y: v.y, dir: s, n: y ? 7 : 4, t0: t }); };
for (const k of YGT_ALL) FALL[k] = { get len() { const F = View.F; return F && F.ygtOn && !ygtUp(F).length ? YGT_GO.last : YGT_GO.len; }, lie: 1e6, keys: YGT_FK, at: ygtGoAt, cues: [
  [0.02, (V, v, t) => { if (v.u.ygSat) return; if (ygtN(v.u) === 'rowan') Sfx.play('ygtBells', 0); Sfx.play('ygtHup', 0, { g: 0.5 }); for (let i = 0; i < 3; i++) Sfx.play('ygtStep', 0.95 + 0.27 * i, { g: 0.5, k: ygtN(v.u) === 'yew' ? 0.9 : 1.4 }); }],
  [YGT_GO.plant, (V, v, t) => { const Z = ygtGone(v); if (!Z.last || !Z.has) return; Sfx.play('ygtStick', 0, { g: 1.2 }); V.shake = { t0: t, amp: 7, dir: 0, len: 0.26 }; ygtCrown(Z.x, Z.y, t, 0.85, { seed: 9 }); }],
  [YGT_GO.open, (V, v, t) => { const F = V.F; if (!ygtGone(v).last || !F.ygtHalf || F.ygOpenT != null) return; F.ygOpenT = t; Sfx.play('ygtGrind', 0, { L: 3.2, g: 0.9, k: 0.8 }); Sfx.play('ygtPour', 0.1, { L: 3.2, g: 0.7 }); Sfx.play('ygtBoom', 3.3, { g: 0.5 }); }],
  [2.44, (V, v, t) => { if (!ygtGone(v).last) ygtSitDown(V, v, t); }], [3.7, (V, v, t) => { if (ygtGone(v).last) ygtSitDown(V, v, t); }]] };

// ================================================================ THE CAMERA: whoever's doing it, whoever it's being done to, and the rest of you
function ygtCam(V, a, t, c) {
  if (typeof ygt2Cam === 'function') { const r = ygt2Cam(V, a, t, c); if (r !== undefined) return r; } const J = a.sf && a.sf.kd, H = V.F.living('hero'); if (!J || !H.length) return null; const x0 = Math.min(...H.map(h => h.x)) - 56, s = t - a.t0, y1 = Math.max(...H.map(h => h.y)) + 20, fr = (x1, z, l = 0, o) => { const zz = clamp(AW / (x1 - x0 + l), 1, z); return sfkFrame(V, a, t, c, x0 - l, x1, Object.assign({ z, y: y1, up: 180 / zz, ease: 4 }, o)); };          // (l: how much more of the left; the floor under all of you is always in it)
  const top = h => 298 / Math.max(80, y1 - ((J.g || a.target || H[0]).y + 2 - h)), YH = 139, RH = 112;          // (as near as it can go with a head that tall still under the bars: whoever's furthest up the beach pushes them up the picture)
  if (J.knock != null && s > J.knock) return fr(500, 1.3); const m = J.m; if (m === 'yew') return fr(J.X + 96, Math.min(1.36, top(YH)), 34, { from: J.W0 }); if (m === 'row') return fr(J.X + 130, Math.min(1.5, top(RH)), 0, { from: J.W0 }); if (m === 'tho') return s < J.T - 0.34 ? null : fr(J.X + 150, 1.5, 0, { from: J.T - 0.34 }); if (m === 'slv') return fr(J.X + 80, Math.min(1.66, top(RH)), 0, { from: 0.3 }); if (m === 'four') return fr(J.g.x + 130, 1.6, 0, { from: 0.24 }); if (m === 'sit') return fr(J.X + 90, Math.min(1.55, top(YH)), 0, { from: J.tg - 0.42 }); if (m === 'up') return s < J.T - 0.3 ? fr(560, 1.05) : fr(J.X + 96, 1.36, 20); if (m === 'pass' || m === 'alone') return fr(470, 1.34, 34, { from: 0.2 }); return null;
}
for (const k of YGT_ALL) { ART[k].actFx = ygtPlay; ART[k].cineCam = ygtCam; ART[k].carryOf = function (v, t, a) {
  // in his hand: wherever that's been drawn. Then let go, and they slide back to where they were
  const H = a && a.sf && a.sf.hold; if (H && v.u === H.g) { const s = ygtT(a, t), w = View.of(a.actor), D = w && w.st && w.st.ygD; if (s < H.t0 || !D) return null; if (s < H.t1) { const p = ygtPt(w, D.rx, D.ry), q = smooth(clamp((s - H.t0) / 0.1, 0, 1)), dn = smooth(clamp((s - H.t1 + 0.09) / 0.09, 0, 1)); H.x = (p.x - 3 - v.u.x) * q; H.up = Math.max(0, v.u.y - p.y - 41) * q * (1 - dn); return { x: H.x, y: -H.up }; } const z = clamp((s - H.t1 - 0.42) / 0.5, 0, 1); return z >= 1 ? null : { x: (H.x || 0) * (1 - smooth(z)), y: -8 * Math.sin(Math.PI * z) }; }
  const c = a && a.sf && a.sf.carry; if (!c || v.u.side !== 'hero') return null; const r = c(v.u, ygtT(a, t), a.lastL != null ? t - a.lastL : -1, a); return r ? { x: r.dx, y: -r.up } : null; }; }

// ================================================================ BETWEEN TURNS
{
  const o0 = View.on; View.on = function (e) {
    const r = o0.apply(this, arguments); if (!e.type || !e.type.startsWith('ygt')) return r; const V = this, F = V.F, t = e.t != null ? e.t : F.t, Y = F.ygtFly;
    if (e.type === 'ygtPass' && Y && e.how !== 'set') { Y.e = null; if (e.how !== 'fell') Sfx.play('ygtThrow', Math.max(0, Y.tr - F.t)); Sfx.play('ygtWhir', Math.max(0, Y.tr - F.t), { L: Y.tc - Y.tr, n: 3 }); Sfx.play('ygtCatch', Math.max(0, Y.tc - F.t)); }
    if (e.type === 'ygtDrop') F.ygtAt = { x: e.x, y: e.y };
    if (e.type === 'ygtLate' && e.unit) V.num(e.unit, null, 0, 'LATER', 'bad', t + 0.3); if (typeof ygt2On === 'function') ygt2On(V, F, e, t); return r;
  }; for (const k in o0) View.on[k] = o0[k];
}
