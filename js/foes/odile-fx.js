'use strict';
// ODILE (area 5 act 2's secret boss, plan 82 section 3.3): the threads, the bar she sits on, a fighter being played, the first half's effects and sounds, how the two of them come on, how the puppet falls.
const ODL_T = ['#1c1430', '#6c5030', '#d0a458', '#ffe6a4', '#ffffff'], ODL_C = ['#121024', '#444c80', '#a4b4e8', '#e4ecff', '#ffffff'], ODL_RD = ['#24060f', '#701428', '#cc3040', '#ff8c78', '#fff0e0'], ODL_WD = ['#fff4dc', '#c8b8a4', '#7c6c70', '#38304a', '#16131f'];
Object.assign(SOUNDS, {
  // wood on wood: a joint stopping
  odlClk(S, t, o = {}) { const k = (o.k || 1) * (0.94 + 0.12 * Math.random()), g = o.g || 1; S.burst(t, { dur: 0.009, f: 2300 * k, q: 3.4, gain: 0.34 * g }); S.ring(t, { f: 640 * k, dur: 0.09, gain: 0.12 * g, parts: [1, 2.31, 3.9] }); S.thump(t, { f0: 260 * k, f1: 130, dur: 0.05, gain: 0.2 * g }); },
  // all of them at once, on the move
  odlRat(S, t, o = {}) { const n = o.n || 6, L = o.L || 0.16, g = o.g || 1; for (let i = 0; i < n; i++) { const d = t + L * i / n, k = 0.8 + 0.6 * Math.random(); S.burst(d, { dur: 0.007, f: 1900 * k, q: 4, gain: 0.2 * g }); S.ring(d, { f: 520 * k, dur: 0.05, gain: 0.05 * g, parts: [1, 2.7] }); } S.swish(t, { dur: L + 0.05, f0: 600, fp: 2600, f1: 900, q: 1.2, gain: 0.16 * g, peak: 0.6 }); },
  // a thread, pulled: k how short it is
  odlTwg(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.pluck(t, { f: 392 * k, gain: 0.15 * g, dur: 0.5 }); S.tone(t, 0.3, { type: 'triangle', f0: 1180 * k, f1: 1240 * k, gain: 0.03 * g, attack: 0.002 }); S.burst(t, { dur: 0.006, f: 5200, q: 2, gain: 0.12 * g }); },
  // and one that breaks
  odlSnp(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.012, f: 4200 * k, q: 1.6, gain: 0.36 * g }); S.pluck(t, { f: 620 * k, gain: 0.14 * g, dur: 0.18 }); S.tone(t + 0.01, 0.22, { type: 'sine', f0: 1500 * k, f1: 340 * k, gain: 0.07 * g, attack: 0.002 }); },
  // ten of them going tight
  odlTgt(S, t, o = {}) { const L = o.L || 0.5, g = o.g || 1; S.tone(t, L, { type: 'sawtooth', f0: 110, f1: 208, gain: 0.05 * g, attack: L * 0.7 }); S.tone(t, L, { type: 'triangle', f0: 440, f1: 880, gain: 0.05 * g, attack: L * 0.8 }); S.noise(t, L, { filter: 'bandpass', f0: 1800, f1: 4600, q: 6, gain: 0.08 * g, attack: L * 0.8 }); },
  odlSht(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.09, f0: 1400 * k, fp: 6200 * k, f1: 2400, q: 1.3, gain: 0.3 * g, peak: 0.7 }); S.burst(t + 0.05, { dur: 0.016, f: 1700 * k, q: 1.6, gain: 0.5 * g }); S.ring(t + 0.05, { f: 410 * k, dur: 0.16, gain: 0.14 * g, parts: [1, 2.2, 3.6] }); },
  // a heap of it
  odlHep(S, t, o = {}) { const g = o.g || 1; for (const [d, k] of [[0, 0.8], [0.05, 1.2], [0.08, 0.9], [0.14, 1.4], [0.19, 1.05], [0.27, 1.6]]) { S.burst(t + d, { dur: 0.012, f: 1400 * k, q: 2.4, gain: 0.3 * g * (1 - d * 2) }); S.ring(t + d, { f: 380 * k, dur: 0.12, gain: 0.1 * g, parts: [1, 2.3, 4.1] }); } S.thump(t, { f0: 130, f1: 48, dur: 0.2, gain: 0.44 * g }); },
  // a big painted board on its way down, and down
  odlFlt(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.3, { filter: 'lowpass', f0: 1500, f1: 300, q: 0.7, gain: 0.34 * g, attack: 0.2 }); S.tone(t, 0.26, { type: 'sine', f0: 210, f1: 90, gain: 0.1 * g, attack: 0.05 }); },
  odlSlm(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 120 * k, f1: 34, dur: 0.34, gain: 0.8 * g }); S.noise(t, 0.26, { filter: 'lowpass', f0: 2600, f1: 200, q: 0.8, gain: 0.5 * g, attack: 0.002 }); S.burst(t, { dur: 0.03, f: 900 * k, q: 0.9, gain: 0.5 * g }); S.ring(t + 0.01, { f: 180 * k, dur: 0.3, gain: 0.1 * g, parts: [1, 2.6, 4.3] }); },
  odlSea(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.7, { filter: 'bandpass', f0: 420, f1: 1900, q: 0.6, gain: 0.44 * g, attack: 0.3 }); S.noise(t + 0.3, 0.7, { filter: 'highpass', f0: 2400, f1: 1400, gain: 0.14 * g, attack: 0.08 }); S.tone(t, 0.5, { type: 'sine', f0: 74, f1: 128, gain: 0.16 * g, attack: 0.3 }); },
  odlWhl(S, t, o = {}) { const n = o.n || 5, g = o.g || 1; for (let i = 0; i < n; i++) { S.burst(t + i * 0.055, { dur: 0.008, f: 900 + 120 * (i & 1), q: 5, gain: 0.16 * g }); } S.noise(t, n * 0.055, { filter: 'bandpass', f0: 300, f1: 520, q: 3, gain: 0.1 * g, attack: 0.03 }); },
  odlStp(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 90, f1: 46, dur: 0.14, gain: 0.4 * g }); S.pluck(t, { f: 196, gain: 0.2 * g, dur: 0.9 }); S.pluck(t + 0.012, { f: 294, gain: 0.14 * g, dur: 0.8 }); S.burst(t, { dur: 0.012, f: 3000, q: 2, gain: 0.24 * g }); },
});
clbIcons(A => { A.odlTh = { pal: { a: '#fff6d0', b: '#e0b45c', c: '#8c6428', d: '#14121f', e: '#ece6de' }, rows: ['a..b..a', '.a.b.a.', '..aba..', '..eee..', '.deeed.', '..ded..', '..d.d..'] }; });

// ---------------------------------------------------------------- one thread, from one place to another. o: sag (how far it hangs), k (how much of it shows), hot (just been pulled), seed
function odlLine(q, a, b, t, o = {}) {
  const k = o.k == null ? 1 : o.k; if (k <= 0.02) return; const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.ceil(L)), sag = o.sag || 0, sd = o.seed || 0, hot = o.hot || 0, g0 = q.globalAlpha, tr = o.tr || 0, gl = ((t * (0.5 + 0.13 * (sd % 5)) + sd * 0.37) % 1) * 1.3 - 0.15; let lx = null, ly = null;
  for (let i = 0; i <= n; i++) { const u = i / n, w = 4 * u * (1 - u), x = Math.round(a.x + (b.x - a.x) * u + (tr ? tr * w * Math.sin(t * 70 + sd + u * 9) : 0) + sag * 0.25 * w), y = Math.round(a.y + (b.y - a.y) * u + sag * w); if (x === lx && y === ly) continue; lx = x; ly = y; const d = Math.abs(u - gl), hi = d < 0.05, h = hash2(x, y, 41 + sd); q.globalAlpha = g0 * k * (hi || hot > 0.4 ? 1 : 0.5 + 0.2 * h); q.fillStyle = hot > 0.4 || hi ? '#fffdf0' : h > 0.8 ? '#fff0bc' : o.c || '#d2b67c'; q.fillRect(x, y, 1, 1); if (hot > 0.7 && (i & 1)) { q.globalAlpha = g0 * k * 0.4; q.fillStyle = '#ffd890'; q.fillRect(x + 1, y, 1, 1); } }
  q.globalAlpha = g0;
}
// where things are on the stage, out of the pose they were drawn in
const odlG = v => { const p = v && v.odP; if (!p) return null; return v.u.kind === 'odile' ? odlRig(p) : odpRig(p); }, odlPt = (v, q) => jgWorld(v, v.odP || ODL_POSES.sit, q);
function odlFingers(v) { const p = v && v.odP; if (!p) return null; const G = odlRig(p); return { r: odlTips(G.hR, p.bld > 0.5 ? p.wa : p.gr, p.op).map(q => odlPt(v, q)), l: odlTips(G.hL, p.gl, p.op).map(q => odlPt(v, q)), hR: odlPt(v, G.hR), hL: odlPt(v, G.hL), G }; }
// the three places a fighter is tied by: a wrist, the other one, the top of the head
// how tall they stand is read off their sprite while they're only standing, since a crouch and a raised sword both move the top of it
// where the top of somebody's head is in the drawing that's up now (the one she's playing: they duck and lunge, and the threads go with them)
let odlRd = null; const odlHead = v => {
  const st = v.st; if (!st || !st.c || !st.w) return null; const H = v.odHd || (v.odHd = {}); if (H.n === st.drawn) return H.r; H.n = st.drawn; H.r = null;
  try {
    if (!odlRd) odlRd = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const w = st.w, h = Math.min(st.h, 40), c = odlRd.canvas; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
    odlRd.clearRect(0, 0, c.width, c.height); odlRd.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); const d = odlRd.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h && !H.r; y++) for (let x = 0, run = 0; x < w; x++) { run = d[(y * w + x) * 4 + 3] > 200 ? run + 1 : 0; if (run >= 6) { let e = x; while (e + 1 < w && d[(y * w + e + 1) * 4 + 3] > 200) e++; H.r = { x: st.ox + (x - 5 + e) / 2, y: st.oy + y }; break; } }
  } catch (e) { H.r = null; } return H.r;
};
const odlTies = (v, held) => { const at = held ? odlHead(v) : null; if (at) { const f = v.flip ? -1 : 1, x = v.x + at.x * f, y = v.y + (v.lift || 0) + at.y; return [{ x: x + 5 * f, y: y + 17 }, { x: x - 7 * f, y: y + 15 }, { x, y: y + 2 }]; }
  const f = v.flip ? -1 : 1, y = v.y + (v.lift || 0), F = View.F; if (v.st && v.st.oy && (v.odTall == null || !(F && F.act))) v.odTall = clamp(-v.st.oy, 28, 46); const h = v.odTall || 42, low = v.u.down ? 0.4 : 1; return [{ x: v.x + 7 * f, y: y - h * 0.44 * low }, { x: v.x - 6 * f, y: y - h * 0.5 * low }, { x: v.x, y: y - (h - 2) * low }]; };

// ---------------------------------------------------------------- a fighter, played
// their own attack, as a list of poses on its own clock
const ODL_KEYS = {};
function odlKeys(id) {
  if (ODL_KEYS[id]) return ODL_KEYS[id]; const M = MOVES[id]; if (!M) return null; const B = (M.blows || []).map((b, i) => ({ def: Object.assign({}, b, { keys: b.keys || [] }), L: b.at || 0, i })), fake = { move: M, t0: 0, blows: B, bi: B.length, done: true, lastL: B.length ? B[B.length - 1].L : 0 }; let K = null; try { K = actionKeys(fake); } catch (e) { K = null; } return (ODL_KEYS[id] = K && K.length ? K.slice().sort((p, q) => p.t - q.t) : null);
}
const odlNow = (F, h, m) => { const a = F && F.act, S = a && a.sf, D = S && S.od; return D && D.m === m && (h == null || D.h === h.id) ? { a, S, D, s: 0 } : null; };
// seconds into the move: held at its end once it's over
function odlLineAt(v, t) {
  const F = View.F, J = odlNow(F, v.u, 'line'); if (!J || v.u.down) return null; const { a, D } = J, s = t - a.t0, g = F.units.find(q => q.id === D.g); if (!g || s < 0) return null; const x0 = v.u.x, y0 = v.u.y, far = D.r > 100, X = far ? clamp(Math.max(g.x + D.r, x0), 60, 424) : g.x + D.r, Y = g.y + 2, go = D.go - 0.5, end = D.end + 0.42, e2 = end + 0.44;
  if (s < 0.42) return null; if (s < go) { const j = Math.max(0, Math.sin((s - 0.42) * 15)) * clamp((s - 0.42) / 0.3, 0, 1); return { x: x0 + 2 * j, y: y0, up: 5 * j, flip: s > go - 0.16 }; }
  if (s < D.go) { const k = smooth((s - go) / (D.go - go)); return { x: lerp(x0, X, k), y: lerp(y0, Y, k), up: 26 * Math.sin(Math.PI * k), flip: true }; }
  if (s < end) { let dx = 0; if (!far) for (const T of D.T) { const d = s - T; if (d > -0.16 && d < 0.24) dx = Math.min(dx, d < 0 ? 9 * (1 - Math.abs(d + 0.08) / 0.08) : -7 * Math.exp(-d * 9)); } return { x: X + dx, y: Y, up: 0, flip: true }; }
  if (s < e2) { const k = (s - end) / (e2 - end); return { x: lerp(X, x0, smooth(k)), y: lerp(Y, y0, k), up: 30 * Math.sin(Math.PI * k), flip: true }; } return s < e2 + 0.06 ? { x: x0, y: y0, up: 0, flip: true } : null;
}
function odlLinePose(v, t) {
  const F = View.F, J = odlNow(F, v.u, 'line'); if (!J || v.u.down) return null; const { a, D } = J, s = t - a.t0, A = v.art, K = D.id && odlKeys(D.id), P = A.poses; if (s < 0.42) return null; const hang = P.hurt || P.guard || P[A.rest]; if (s < D.go - 0.06) return Object.assign({}, poseAt([{ t: 0.42, pose: A.rest, in: 0 }, { t: 0.56, pose: P.hurt ? 'hurt' : A.rest, in: 0.12 }, { t: D.go - 0.5, pose: P.ready ? 'ready' : A.rest, in: 0.2 }], P, A.rest, s)); void hang;
  if (s > D.end + 0.42) return null; if (!K) { const n = D.T.findIndex(T => s < T + 0.2), T = D.T[n < 0 ? D.T.length - 1 : n], q = s - T, L = ['cutA', 'atk', 'swing', 'slash', 'strike'].find(k => P[k]) || (P.ready ? 'ready' : A.rest); return Object.assign({}, poseAt([{ t: -0.3, pose: P.ready ? 'ready' : A.rest, in: 0.1 }, { t: 0, pose: L, in: 0.07, ease: 'in' }], P, A.rest, q)); }
  return Object.assign({}, poseAt(K, P, A.rest, clamp(s - D.T[0] + D.t0, 0, 99)));
}
{
  const p0 = View.poseOf; View.poseOf = function (v, t) { const r = p0.apply(this, arguments); if (!r || !r.p || v.u.side !== 'hero' || !this.F || !this.F.act || !this.F.act.sf || !this.F.act.sf.od) return r; const p = odlLinePose(v, t); if (p) { r.p = Object.assign(p, { fl: 0 }); r.dx = r.dx && 0; r.smear = null; } return r; };
  const pos = (v, t) => {
    const F = View.F; if (!F || F.odlOff) return null; if (v.u.side === 'hero') return F.act && F.act.sf && F.act.sf.od ? odlLineAt(v, t) : null; if (v.u.kind !== 'odile' || odlArmed(v) || v.u.down) return null;
    // the bar goes along with the puppet, some of the way and a little late
    const w = odlVis('odlpup'), to = w && !w.u.down ? clamp((w.x - w.u.x) * 0.52, -190, 30) : 0, G = v.odBar || (v.odBar = { x: 0, t }), dt = clamp(t - G.t, 0, 0.1); G.t = t; G.x += (to - G.x) * Math.min(1, dt * 5.5); return Math.abs(G.x) < 0.5 ? null : { x: v.u.x + G.x, y: v.u.y, up: 0 };
  };
  const hook = () => { const h0 = View.posHook; if (h0 && h0.odl) return; const h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || pos(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.odl = true; View.posHook = h; };
  hook(); if (typeof addEventListener === 'function') addEventListener('load', hook);
}

// ---------------------------------------------------------------- what's on the stage all the time: the bar, the threads, the pieces
// trails, off the ends of things that go fast: H is where each one has been
function odlTrail(v, key, q, pt, t, o) { const M = v.odTr || (v.odTr = {}), H = M[key] || (M[key] = []); if (H.length && (t < H[H.length - 1].t || t - H[H.length - 1].t > 0.12)) H.length = 0; if (!H.length || t > H[H.length - 1].t) H.push({ t, x: pt.x, y: pt.y }); while (H.length && t - H[0].t > (o.len || 0.13)) H.shift(); let d = 0; for (let i = 1; i < H.length; i++) d += Math.hypot(H[i].x - H[i - 1].x, H[i].y - H[i - 1].y); if (H.length > 2 && d / Math.max(0.03, H[H.length - 1].t - H[0].t) > (o.min || 330)) a5Wake(q, H, t, o); }
function odlHold(F, h, t) { const v = View.of(h); return v; }
function odlSetUp(v) {
  const F = View.F, up = () => v.u.y - 0.6;
  // the bar, and its two ropes up into nothing
  sfkProp(v, '!odlB', up, (q, t) => {
    if (View.F !== F || !v.odP) return; const on = !(odlHalfOf(v) && (v.u.mem.cut || (F.act && F.act.id === 'odlCut' && t - F.act.t0 > ODL_CT.step))), B = v.odBr || (v.odBr = { x: v.x, y: v.u.y - ODL_UP - 38, a: 0 }); if (F.def && F.def.odlUp && !on) return; const al = v.fallT == null && on ? v.alpha : 1; if (on) { B.x = v.x; B.y = v.y + (v.lift || 0) - v.odP.up - 38; B.off = null; } else if (B.off == null) B.off = t; const s = B.off == null ? 0 : t - B.off, sw = B.off == null ? 0 : 13 * Math.exp(-s * 0.7) * Math.sin(s * 3.1), top = -70, L = B.y - top; if (al <= 0) return; q.globalAlpha = al;
    for (const e of [-15, 15]) for (let y = top; y < B.y; y++) { const k = (y - top) / L, x = Math.round(B.x + e + sw * k * k); q.fillStyle = (y + (e > 0 ? 2 : 0)) % 5 < 2 ? '#5c4c40' : '#a08a68'; q.fillRect(x, Math.round(y), 1, 1); q.fillStyle = '#1c1624'; q.fillRect(x + 1, Math.round(y), 1, 1); } const X = Math.round(B.x + sw), Y = Math.round(B.y); q.fillStyle = '#14101c'; q.fillRect(X - 19, Y - 1, 39, 5); q.fillStyle = '#8a5c38'; q.fillRect(X - 18, Y, 37, 3); q.fillStyle = '#d8a468'; q.fillRect(X - 18, Y, 37, 1); for (const e of [-15, 15]) { q.fillStyle = '#e8c060'; q.fillRect(X + e - 1, Y - 2, 3, 5); q.fillStyle = '#8c6428'; q.fillRect(X + e - 1, Y + 2, 3, 1); } q.globalAlpha = 1;
  });
  // ten threads, a finger each
  sfkProp(v, '!odlP', () => { const w = odlVis('odlpup'); return w ? w.y - 0.4 : 0; }, (q, t) => {
    const w = odlVis('odlpup'); if (View.F !== F || !w || !w.odP || !v.odP || w.alpha <= 0.02 || v.alpha <= 0.02 || w.u.down) return; const f = odlFingers(v), G = odlG(w), P = z => odlPt(w, z), A = G.A, L = G.L, thr = w.odP.thr == null ? 1 : w.odP.thr, to = [G.N(-3, -2), A[1].e, A[1].h, L[1].e, A[3].h, G.hd, A[0].e, A[0].h, L[0].e, A[2].h].map((z, i) => P(i === 5 ? clbFrame(G.hd, w.odP.cl + w.odP.tip)(-1.6, -13) : z)); if (to[5].y < -6) return; q.save(); q.globalAlpha = Math.min(v.alpha, w.alpha);
    const a = F.act, S = a && a.sf && a.actor === w.u ? a.sf : null, s = a ? t - a.t0 : 0; let hot = 0; if (S) for (const b of a.blows) { const d = t - b.L; if (d > -0.1 && d < 0.12) hot = 1; } const slack = 1 - thr; for (let i = 0; i < 10; i++) { const e = i < 5 ? f.l[i] : f.r[i - 5]; if (slack > 0.6) { const fall = clamp(slack, 0, 1), dn = { x: e.x + 5 * Math.sin(t * 3 + i * 2) + (i - 4.5) * 1.6, y: e.y + lerp(34, 70, hash2(i, 3, 5)) }; odlLine(q, e, dn, t, { k: 0.8 * fall, sag: 0, seed: i }); continue; } odlLine(q, e, to[i], t, { k: 0.86, sag: 18 * slack, seed: i, hot, tr: hot ? 0.8 : 0 }); } void s; q.restore();
  });
  // each fighter's, up to her hand. The nearer the third one gets, the brighter they are
  sfkProp(v, '!odlT', () => 5e5 - 2, (q, t) => {
    if (View.F !== F || !v.odP || v.alpha <= 0.02) return; let f = null; const J = F.act && F.act.sf && F.act.sf.od, m = J && (J.m === 'line' || J.m === 'yank') ? J : null;
    View.vis.forEach((w, wi) => { if (!w || w.u.side !== 'hero' || w.u.down || w.alpha <= 0) return; const n = m && m.h === w.u.id && t - F.act.t0 < (m.end || m.T || 0) + 0.7 ? 3 : w.u.odlTh || 0; if (!n) return; f = f || odlFingers(v); const hold = m && m.h === w.u.id, T = odlTies(w, hold), s = hold ? t - F.act.t0 : 0, born = w.odBorn || 0, E = wi & 1 ? f.l : f.r; for (let i = 0; i < n; i++) { const e = E[(i * 2) % 5], nw = i === n - 1 ? clamp((t - born) / 0.16, 0, 1) : 1, c = T[i], b = { x: lerp(e.x, c.x, nw), y: lerp(e.y, c.y, nw) }, hot = hold ? (s < 0.9 || m.T.length && m.T.some && m.T.some(z => Math.abs(s - z) < 0.1) ? 1 : 0.5) : t - born < 0.3 && i === n - 1 ? 1 : n > 2 ? 0.5 + 0.3 * Math.sin(t * 9) : 0; odlLine(q, e, b, t, { k: n > 2 || hold ? 1 : 0.92, sag: hold ? 0 : 15 * (1 - (n - 1) * 0.35), seed: wi * 3 + i + 11, hot, tr: hold ? 1 : n > 2 ? 0.8 : 0, c: '#f0d48c' }); if (nw >= 1) { const x = Math.round(c.x), y = Math.round(c.y); q.fillStyle = '#6c5030'; q.fillRect(x - 1, y - 1, 3, 3); q.fillStyle = '#fff4cc'; q.fillRect(x, y - 1, 1, 3); q.fillRect(x - 1, y, 3, 1); } } });
  });
  // where it broke. Once she's down on the boards she has it dragged off to the side, and that's where it stays
  sfkProp(v, '!odlH', () => (v.odHp ? v.odHp.y : 0), (q, t) => {
    if (View.F !== F || !F.odlHalf) return; const w = odlVis('odlpup'); if (w && (w.fallT == null || t < Math.max(w.fallT, w.fallShownT || 0) + FALL.odlpup.len)) return; const H = v.odHp || (v.odHp = { x: w ? w.x : v.u.x - 62, y: (w ? w.y : v.u.y) - 6, st: {} }); if (H.x0 == null) { H.x0 = H.x; H.y0 = H.y; } { const a = F.act, s = a && a.id === 'odlCut' ? t - a.t0 : odlArmed(v) ? 99 : 0, k = clamp((s - ODL_CT.stop - 0.2) / 0.34, 0, 1), e = 1 - Math.pow(1 - k, 2.4), X = 402, Y = v.u.y - 54; H.x = lerp(H.x0, X, e); H.y = lerp(H.y0, Y, e); if (k > 0 && k < 1) { const f = v.odP && odlFingers(v); if (f) for (let i = 0; i < 3; i++) odlLine(q, f.r[i], { x: H.x - 26 + 26 * i, y: H.y - 14 - 6 * (i & 1) }, t, { hot: 1, seed: i + 40, tr: 0.6 }); if (!H.dr) { H.dr = true; if (typeof Sfx !== 'undefined' && Sfx.play) { Sfx.play('odlRat', 0, { n: 12, L: 0.3, g: 1.2 }); } Fx.dust({ x: H.x0 + 20, y: H.y0 + 4, dir: 1, n: 9, t0: t }); } } }
    if (!H.dn) { H.dn = true; ART.odlpup.draw(Object.assign({}, ODP_POSES.down), H.st, {}); } q.globalAlpha = 1; sprDraw(q, H.st, H.x, H.y, { flip: true });
  });
}
{
  // the ends of it leave a line behind them
  const b1 = ART.odlpup.drawOver; ART.odlpup.drawOver = function (q, v, t) { if (b1) b1.apply(this, arguments); const p = v.odP; if (!p || v.alpha < 0.5) return; const G = odpRig(p); G.A.forEach((A, i) => { const u = castAt(A.h, [p.g1, p.g2, p.j1, p.j2][i])(12); odlTrail(v, 'h' + i, q, odlPt(v, u), t, { w: i < 2 ? 3.4 : 2.6, T: ODL_C, len: 0.12, seed: 5 + i, min: 420 }); }); if (p.bl > 0.3) G.L.forEach((L, i) => { const f = clbFrame(L.h, i ? p.ba : p.fa); odlTrail(v, 'f' + i, q, odlPt(v, f(-4 - 15 * p.bl, 2.6)), t, { w: 5, T: ODL_C, len: 0.16, seed: 9 + i, min: 420, hot: 1 }); }); };
}

// ---------------------------------------------------------------- the painted flats: a mountain, a sea, a moon. Each is a picture, painted once
const ODL_PIC = {};
function odlPic(k) {
  if (ODL_PIC[k]) return ODL_PIC[k]; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); return { c, q, w, h, px: (x, y, col, ww = 1, hh = 1) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), ww, hh); } }; }; let S;
  if (k === 'mount') {
    S = mk(132, 142); const top = x => { const u = x - 62; return 6 + Math.min(Math.abs(u) * 1.42 + 5 * Math.abs(((x * 0.13) % 1) - 0.5), 58 + Math.abs(x - 104) * 1.1, 74 + Math.abs(x - 20) * 1.2); };
    for (let x = 0; x < 132; x++) { const y0 = top(x); for (let y = Math.floor(y0); y < 126; y++) { const j = y - y0, sn = y0 < 62 && j < 17 + 7 * Math.sin(x * 0.7) + 5 * Math.sin(x * 0.31), lit = (x + y * 0.42) % 132 > 78 + 9 * Math.sin(y * 0.2), n = flbNoise((x + y * 0.8) / 11, y / 3, 7201); S.px(x, y, j < 1.6 ? '#f4e4b8' : j < 3 ? '#9c8658' : sn ? (lit ? '#b8c4e0' : n > 0.6 ? '#ffffff' : '#ecf0fa') : lit ? (n > 0.6 ? '#2c2c50' : '#24223f') : n > 0.62 ? '#5c6494' : n > 0.4 ? '#4a4e7c' : '#3c3c66'); } }
    for (let x = 0; x < 132; x++) for (let y = 124; y < 136; y++) S.px(x, y, y < 126 ? '#e8c088' : y > 133 ? '#2c1c20' : (x % 33 < 1) ? '#2c1c20' : flbNoise(x / 9, y, 7203) > 0.5 ? '#9c6c44' : '#845638'); for (let i = 0; i < 4; i++) { S.px(14 + i * 34, 128, '#1c1418', 4, 4); S.px(15 + i * 34, 128, '#b0b4c4', 2, 2); }
  } else if (k === 'sea') {
    S = mk(196, 66); for (let r = 0; r < 2; r++) for (let x = 0; x < 196; x++) { const W = r ? 49 : 39, u = (((x + r * 17) % W) + W) % W / W, H = r ? 42 : 30, cr = u < 0.8 ? Math.pow(u / 0.8, 1.9) : 1 - 0.9 * Math.pow((u - 0.8) / 0.2, 0.6), y0 = (r ? 60 : 46) - H * cr; for (let y = Math.floor(y0); y < 62; y++) { const j = y - y0, s = Math.abs(((x - j * 0.9 + r * 17) % W + W) % W - W * 0.62); S.px(x, y, j < 2 ? '#fffcec' : j < 3.4 ? '#d0a860' : s < 1.4 && j < 26 ? '#8cdce4' : j < 9 + 4 * Math.sin(x * 0.5) ? (r ? '#3c9cc0' : '#246c98') : flbNoise(x / 8, y / 3, 7205 + r) > 0.6 ? (r ? '#2870a0' : '#1a4c78') : r ? '#1c5484' : '#123860'); } } for (let x = 0; x < 196; x++) for (let y = 60; y < 66; y++) S.px(x, y, y < 61 ? '#e8c088' : y > 64 ? '#2c1c20' : '#7c5438');
  } else {
    S = mk(92, 92); const R = 42; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y), d2 = Math.hypot(x - 17, y + 6); if (d > R || d2 < 33) continue; const n = flbNoise(x / 6, y / 6, 7207), e = Math.min(R - d, d2 - 33); S.px(46 + x, 46 + y, e < 1.5 ? '#fffbe8' : e < 2.8 ? '#a87c34' : n > 0.66 ? '#d8a848' : n > 0.44 ? '#f0cc70' : '#ffe49c'); } for (const [x, y] of [[-26, -8], [-22, 12], [-30, 4]]) for (let a = 0; a < TAU; a += 0.3) S.px(46 + x + 3 * Math.cos(a), 46 + y + 3 * Math.sin(a), '#b88a3c');
  }
  return (ODL_PIC[k] = S);
}
// what: which one it is. T when it gets there, g who for
function odlFlat(what, T0, T, g, t) {
  const S = odlPic(what), x = g.x, y = g.y, F = View.F, rope = (q, X, y0, y1) => { for (let j = y0; j < y1; j++) { q.fillStyle = j % 5 < 2 ? '#5c4c40' : '#b49a70'; q.fillRect(X, j, 1, 1); } };
  if (what === 'mount') { const go = T - 0.8, dn = T + 0.62, up = 104; sfkStand(T0 + go, 0.82, -60, (q, s) => { if (View.F !== F) return; const k = clamp(s / 0.8, 0, 1), w = Math.round(lerp(16, 58, k * k)); for (let j = -Math.round(w * 0.17); j <= Math.round(w * 0.17); j++) { const r = Math.sqrt(1 - Math.pow(j / (w * 0.17 + 0.5), 2)) * w; q.globalAlpha = 0.25 + 0.4 * k; q.fillStyle = '#05050e'; q.fillRect(Math.round(x - r), Math.round(y + 2 + j), Math.round(r * 2), 1); } q.globalAlpha = 1; });
    sfkStand(T0 + go, dn - go + 0.55, y - 0.7, (q, s) => { if (View.F !== F) return; const z = s + go; let b; if (z < T - 0.17) b = up + (2 + 3 * clamp((z - go) / 0.6, 0, 1)) * Math.sin(z * 26) - 110 * Math.pow(1 - clamp((z - go) / 0.3, 0, 1), 2) - 14 * smooth(clamp((z - T + 0.34) / 0.17, 0, 1)); else if (z < T) b = lerp(up - 14, y - 60, Math.pow((z - T + 0.17) / 0.17, 2)); else if (z < T + 0.06) b = lerp(y - 60, y + 1, (z - T) / 0.06); else if (z < dn) b = y + 1 - 5 * Math.exp(-(z - T - 0.06) * 12) * Math.abs(Math.sin((z - T) * 28)); else b = lerp(y + 1, -40, Math.pow((z - dn) / 0.5, 1.7)); const X = Math.round(x - 60), Y = Math.round(b - 136); for (const e of [20, 104]) rope(q, X + e, -40, Y + 36); q.drawImage(S.c, X, Y); }); return; }
  if (what === 'sea') { const go = T - 0.42, L = 1.0, x1 = x + 330; sfkStand(T0 + go, L, y + 1.6, (q, s) => { if (View.F !== F) return; const u = s / 0.42, X = x1 - 330 * u - 40, Yb = y + 8 - 4 * Math.abs(Math.sin(s * 19)); q.drawImage(S.c, Math.round(X - 20), Math.round(Yb - 60)); for (let i = 0; i < 40; i++) { const h = j => hash2(i, j, 311), a = (s * 1.9 + h(1)) % 1, sx = X - 16 + 190 * h(2) + 30 * a, sy = Yb - 34 - 40 * h(3) * Math.sin(Math.PI * a); q.globalAlpha = 0.9 * (1 - a); q.fillStyle = i % 3 ? '#c8f0f8' : '#ffffff'; q.fillRect(Math.round(sx), Math.round(sy), 1 + (i % 4 === 0), 1); } q.globalAlpha = 1; }); return; }
  // the moon, on one long thread, all the way across
  const go = T - 0.5, L = 1.2, px = x + 16, py = y - 312, R = 268; sfkStand(T0 + go, L, y + 1.6, (q, s) => { if (View.F !== F) return; const u = (s - 0.5) / 0.5, A = (u < 0 ? 74 * Math.pow(-u, 1.35) : -66 * Math.pow(Math.min(1.3, u), 0.8)) * D2R, X = px + Math.sin(A) * R, Y = py + Math.cos(A) * R; q.save(); const n = Math.ceil(R); for (let i = 0; i < n; i++) { const k = i / n; q.fillStyle = i % 6 < 2 ? '#fff4cc' : '#c8a864'; q.fillRect(Math.round(px + Math.sin(A) * R * k), Math.round(py + Math.cos(A) * R * k), 1, 1); } q.imageSmoothingEnabled = false; q.translate(Math.round(X), Math.round(Y)); q.rotate(Math.round((-A * 1.0 + (s - 0.5) * -1.6 + 2.2) / (6 * D2R)) * 6 * D2R); q.drawImage(S.c, -46, -46); q.restore(); });
}

// ---------------------------------------------------------------- the big open shapes, one to a hit (js/foes/odile-hooks.js says which)
// two jaws that shut on you, one from over and one from under. a: which way they lie
FX_KINDS.odlJaw = (q, e, u, dt) => { const k = bxPop(dt, 0.07), f = bxFade(u, 0.34), R = e.R * (0.7 + 0.3 * k), a = e.a || 0, shut = clamp(dt / 0.07, 0, 1), T = e.T || ODL_C; for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 18; i++) { const z = i / 18 * 2 - 1, w = 5.6 * Math.pow(1 - z * z, 0.7) * k, x = z * R * 1.12, y = s * (lerp(0.86, 0.34, shut) * R * (1 - z * z) + 3 + 7 * f); P.push([e.x + x * Math.cos(a) - y * Math.sin(a), e.y + x * Math.sin(a) + y * Math.cos(a), w]); } hrStroke(q, P, T, f, e.seed || 3); } for (let i = 0; i < 6; i++) { const z = (i - 2.5) / 3 * R * 0.8, L = R * 0.3 * k * (1 - Math.abs(i - 2.5) / 5); for (const s of [-1, 1]) sfkNeedle(q, e.x + z * Math.cos(a) - s * R * 0.12 * Math.sin(a), e.y + z * Math.sin(a) + s * R * 0.12 * Math.cos(a), a - s * Math.PI / 2, L, 1.6 * (1 - f), [T[4], T[3], T[2]]); } };
// a heel, straight over and down: one long crescent, thick at the bottom
FX_KINDS.odlHeel = (q, e, u, dt) => { const k = bxPop(dt, 0.07), f = bxFade(u, 0.3), R = e.R, d = e.dir || -1, P = [], T = e.T || ODL_C; for (let i = 0; i <= 26; i++) { const z = i / 26, a = lerp(-118, 34, z * k) * D2R; P.push([e.x - d * Math.cos(a) * R * 0.62 * -1 - d * 8, e.y - R * 0.1 + Math.sin(a) * R, 7.5 * Math.pow(z, 1.3) * (1 - 0.7 * Math.pow(z, 9))]); } hrStroke(q, P, T, f, e.seed || 4); bxChips(q, e.x, e.y + R * 0.4, Math.PI / 2, 2.4, 9, 6, R * 0.8, dt, 0.4, T, e.seed || 4); };
// four long hands straight up out of the floor
FX_KINDS.odlRise = (q, e, u, dt) => { const k = bxPop(dt, 0.08), f = bxFade(u, 0.34), R = e.R, T = e.T || ODL_C; for (let j = 0; j < 4; j++) { const o = (j - 1.5) * R * 0.24, H = R * (j === 1 ? 2.15 : j === 2 ? 1.95 : 1.55) * k, P = []; for (let i = 0; i <= 14; i++) { const z = i / 14; P.push([e.x + o * (1 - 0.5 * z) + 3 * Math.sin(z * 3 + j), e.y - H * z, 4.6 * Math.sin(Math.PI * Math.min(1, 0.08 + z * 0.94)) * (1 - 0.4 * z)]); } hrStroke(q, P, T, f, 5 + j); } };

// ---------------------------------------------------------------- the first half's moves
const odlPlay = (V, X, a, t) => { const D = a.sf.od, S = X.T0; return { D, S }; };
ART.odlpup.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id, F = V.F; if (!av || !S || !S.od) return; const D = S.od, big = (x, y, amp = 0.05) => { V.punch = { t0: t, amp, x, y }; }, clk = (k, s, o) => at('ck' + k, T0 + s, q => play('odlClk', q, o)), rat = (k, s, o) => at('rt' + k, T0 + s, q => play('odlRat', q, o)), lamp = (T, x, y) => light(x, y, 90, T, 0.4, 0.24, [210, 224, 255]); void odlPlay;
  if (id === 'odlPlaces') {
    rat('a', 0.14, { n: 5 }); clk('a', 0.2); clk('b', 0.5, { k: 0.8 }); D.T.forEach((T, i) => { const b = B[i]; if (!b || !X.live(i)) return; const was = i ? D.T[i - 1] : 0.62, s = Math.max(was + 0.16, T - 0.42), e = Math.min(s + 0.13, T - 0.13); rat('m' + i, s, { n: 7, L: 0.13 }); at('d' + i, T0 + s + 0.02, q => Fx.dust({ x: av.x + 10, y: u.y, dir: 1, n: 5, t0: q })); clk('s' + i, e, { k: 1.2, g: 1.3 }); at('w' + i, T0 + T - 0.07, q => play('odlSht', q, { k: 1.1 - 0.1 * i })); });
    B.forEach((b, i) => X.hit(i, (c, x, y, o) => { shake(t, i === 3 ? 9 : 6, i === 3 ? 0.26 : 0.16); if (i === 3) big(x, y); if (!o) lamp(t, x, y); }));
  } else if (id === 'odlBack') {
    clk('a', 0.17, { k: 0.8 }); at('tg', T0 + 0.24, q => play('odlTgt', q, { L: 0.24, g: 0.8 })); clk('b', 0.47); at('b2', T0 + 0.68, q => { play('odlHep', q, { g: 0.6 }); shake(q, 4, 0.14); Fx.dust({ x: av.x - 34, y: u.y, dir: -1, n: 6, t0: q }); }); const go = [[0.82, 1.06], [D.T[0] - 0.66, D.T[0] - 0.4]]; go.forEach(([s, e], i) => { rat('s' + i, s, { n: 10, L: e - s, g: 1.2 }); clk('e' + i, e, { k: 0.8, g: 1.2 }); });
    D.T.forEach((T, i) => { if (!X.live(i)) return; at('u' + i, T0 + T - 0.24, q => { play('odlSht', q, { k: 1.7, g: 0.5 }); }); at('w' + i, T0 + T - 0.08, q => play('odlSht', q, { k: 0.7 })); }); B.forEach((b, i) => X.hit(i, (c, x, y, o) => { shake(t, i ? 11 : 8, 0.26); big(x, y, 0.06); if (!o) lamp(t, x, y); sfkThud(b.tgt ? b.tgt.x + 12 : x, (b.tgt || a.target).y + 2, t, 0.5, { T: ODL_WD, seed: 4 + i }); }));
  } else if (id === 'odlDrop') {
    rat('a', 0.14, { n: 7, L: 0.2 }); clk('a', 0.4, { k: 0.9, g: 1.2 }); const L = D.let, g = (B[0] && B[0].tgt) || a.target; at('let', T0 + L, q => { play('odlTwg', q, { k: 0.5, g: 1.2 }); sfkHush(F, q, T0 + D.T - 0.06, 0.12); }); at('hp', T0 + L + 0.1, q => { play('odlHep', q + 0.05, { g: 1.1 }); shake(q + 0.06, 5, 0.16); Fx.dust({ x: av.x, y: u.y + (g.y - u.y), dir: 0, n: 9, t0: q + 0.06 }); }); D.tk.forEach((s, i) => clk('t' + i, s, { k: 1.5 + 0.2 * (i & 1), g: 0.8 })); if (X.live(0)) { at('tg', T0 + D.T - 0.24, q => play('odlTgt', q, { L: 0.22, g: 1.3 })); at('up', T0 + D.T - 0.07, q => { play('odlRat', q, { n: 9, L: 0.1, g: 1.4 }); play('odlSht', q, { k: 0.6, g: 1.2 }); }); }
    X.hit(0, (b, x, y, o) => { shake(t, 14, 0.34); big(x, y - 10, 0.08); if (!o) light(x, y - 20, 130, t, 0.5, 0.3, [224, 232, 255]); sfkThud(x + 8, g.y + 3, t, 0.8, { T: ODL_WD, seed: 7 }); play('odlSlm', t, { k: 1.3, g: 0.5 }); }); clk('ld', D.T + 0.62, { k: 0.7, g: 1.4 });
  } else if (id === 'odlScene') {
    rat('a', 0.12, { n: 5 }); clk('a', 0.18); at('fl', T0 + 0.5, q => play('odlTwg', q, { k: 1.4 })); D.T.forEach((T, i) => { const b = B[i]; if (!b || !X.live(i)) return; const w = D.what[i], g = b.tgt || a.target; at('g' + i, T0 + T - (w === 'mount' ? 0.8 : w === 'sea' ? 0.42 : 0.5) - 0.01, q => { odlFlat(w, T0, T, { x: g.x, y: g.y }, t); if (w === 'mount') { play('odlWhl', q, { n: 9 }); play('odlFlt', T0 + T - 0.26, {}); } else if (w === 'sea') play('odlSea', q); else { play('odlWhl', q, { n: 3 }); play('odlSht', T0 + T - 0.16, { k: 0.5, g: 1.3 }); } }); clk('c' + i, T - 0.16, { k: 1.3 }); });
    B.forEach((b, i) => X.hit(i, (c, x, y, o) => { const w = c.def.odlC, g = c.tgt || a.target; if (w === 'mount') { shake(t, 12, 0.32); big(x, y, 0.06); play('odlSlm', t, { g: 1 }); sfkThud(g.x, g.y + 3, t + 0.05, 1, { T: ODL_WD, seed: 3 }); } else if (w === 'sea') { shake(t, 6, 0.2); Fx.kind('a4Splash', { x: g.x, y: g.y, w: 70, h: 74, n: 34, dir: -1, seed: 9, t0: t - 0.05, life: 0.8 }); if (typeof FLT_WAT !== 'undefined') Fx.kind('a4Ripple', { x: g.x, y: g.y + 2, r: 44, seed: 5, floor: true, t0: t, life: 1 }); } else { shake(t, 8, 0.22); big(x, y); if (!o) light(x, y, 110, t, 0.45, 0.28, [255, 226, 140]); } }));
  } else if (id === 'odlLine') odlLineFx(V, a, t, due, dir, X);
};
// Your Line, whichever of them is on: the threads go tight, they're lifted round, and what they do is their own
function odlLineFx(V, a, t, due, dir, X) {
  const { T0, play, shake, light, at } = X, D = a.sf.od, B = a.blows, F = V.F, h = F.units.find(q => q.id === D.h), hv = h && V.of(h); if (!hv) return; at('tg', T0 + 0.16, q => { play('odlTgt', q, { L: 0.4 }); for (let i = 0; i < 3; i++) play('odlTwg', q + 0.14 * i, { k: 1 + 0.25 * i }); }); at('dk', T0 + 0.1, q => sfkDark(q, (D.end || D.T) - 0.1 + 0.6, 0.3, { in: 0.4, out: 0.5, c: '#06050f' }));
  if (D.m === 'yank') { at('yk', T0 + D.T - 0.42, q => { play('odlRat', q, { n: 8, L: 0.36 }); play('odlTwg', q, { k: 0.6, g: 1.4 }); }); at('w', T0 + D.T - 0.07, q => play('odlSht', q, { k: 0.8 })); X.hit(0, (b, x, y, o) => { x += D.dx; shake(t, 10, 0.26); V.punch = { t0: t, amp: 0.05, x, y }; if (!o) light(x, y, 90, t, 0.4, 0.24, [255, 226, 150]); }); return; }
  at('up', T0 + D.go - 0.5, q => { play('odlTwg', q, { k: 0.7, g: 1.2 }); play('odlRat', q, { n: 6, L: 0.4, g: 0.6 }); }); const g = F.units.find(q => q.id === D.g), far = D.r > 100;
  D.T.forEach((T, i) => { if (!X.live(i) || !g) return; at('p' + i, T0 + T - 0.1, q => { play('odlTwg', q, { k: 1 + 0.2 * i, g: 0.8 }); play(far ? 'sfkSnap' : 'odlSht', q + 0.02, { k: 1.2, g: far ? 0.8 : 0.7 }); }); if (far) at('m' + i, T0 + T - (D.kind === 'healer' ? 0.42 : 0.2), q => odlSend(D.kind, hv, g, q, T0 + T, i)); });
  B.forEach((b, i) => X.hit(i, (c, x, y, o) => { const l = i === B.length - 1; shake(t, l ? 7 : 4, 0.16); if (l) V.punch = { t0: t, amp: 0.04, x, y }; if (!o) light(x, y, 80, t, 0.36, 0.22, [255, 226, 150]); }));
}
// what flies when it's somebody who doesn't come close: a ball of light, an arrow, a ring off a bell. In thread colors, so you can see whose it is
function odlSend(kind, hv, g, t0, T, i) {
  const F = View.F, x0 = hv.x - 16, y0 = hv.y - 44, x1 = g.x + 6, y1 = g.y - 28, L = T - t0; sfkStand(t0, L + 0.02, 5e5 - 1, (q, s) => { if (View.F !== F) return; const u = clamp(s / L, 0, 1), k = kind === 'archer' ? u : u * u * 0.6 + u * 0.4, x = lerp(x0, x1, k), y = lerp(y0, y1, k) - (kind === 'mage' ? 22 * Math.sin(Math.PI * k) * (i ? 1 : -0.6) : 0);
    if (kind === 'archer') { for (let j = 0; j < 26; j++) { q.fillStyle = j < 3 ? '#ffffff' : j < 20 ? '#ffe6a4' : '#ff8c78'; q.fillRect(Math.round(x + j), Math.round(y - j * (y1 - y0) / (x0 - x1) * -1 * -1 * 0), 1, j > 20 ? 3 : 1); } sfkNeedle(q, x + 14, y, 0, 70 * (1 - 0.3 * u), 2, ['#fffbe8', '#ffe6a4', '#d0a458']); } else if (kind === 'healer') { const R = 10 + 26 * k; for (let a = 0; a < 40; a++) { const z = (90 + (a / 39 - 0.5) * 150) * D2R + Math.PI / 2; q.fillStyle = a % 4 ? '#ffe6a4' : '#ffffff'; q.fillRect(Math.round(x + Math.cos(z) * R * 0.5), Math.round(y + Math.sin(z) * R), 2, 1); } } else { for (let j = 5; j >= 0; j--) { const w = clamp(k - j * 0.05, 0, 1), X = lerp(x0, x1, w), Y = lerp(y0, y1, w) - 22 * Math.sin(Math.PI * w) * (i ? 1 : -0.6), r = 6 - j; for (let v = -r; v <= r; v++) { const m = Math.floor(Math.sqrt(r * r - v * v)); q.fillStyle = j > 3 ? '#6c5030' : j > 1 ? '#d0a458' : j ? '#ffe6a4' : Math.abs(v) < 3 ? '#ffffff' : '#ffe6a4'; q.fillRect(Math.round(X - m), Math.round(Y + v), m * 2 + 1, 1); } } } });
}
const odlCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
// somebody she's reeled in is hit where they are, not where they stood
{ const c0 = View.contactAt; View.contactAt = function (a) { const r = c0.apply(this, arguments), D = a && a.sf && a.sf.od; if (D && D.m === 'yank' && a.target && a.target.id === D.h) r.x += D.dx; return r; }; }
ART.odlpup.cineCam = function (V, a, t, c) {
  const D = a.sf && a.sf.od; if (!D || odlCalm()) return null; const F = V.F, R = sfkRow(F), v = V.of(a.actor), s = t - a.t0, w = V.of(odlHer(F) || a.actor), g = a.target; if (D.m === 'drop') { const near = s > ODL_LET - 0.1 && s < D.T - 0.42; return near ? sfkFrame(V, a, t, c, g.x - 86, g.x + 128, { z: 2, up: 44, y: g.y, ease: 4.6 }) : sfkFrame(V, a, t, c, Math.min(R.x0, g.x) - 60, Math.max(w ? w.x + 60 : 0, 470), { z: 1.34, up: 104, y: 292, ease: 8 }); }
  if (D.m === 'line' || D.m === 'yank') return sfkFrame(V, a, t, c, R.x0 - 50, Math.max(w ? w.x + 50 : 0, R.x1 + 190), { z: 1.3, up: 100, y: 292, ease: 5 }); if (D.m === 'back') return sfkFrame(V, a, t, c, Math.min(g.x, R.x0) - 60, Math.max(v.x + 70, g.x + 250), { z: 1.42, up: 84, y: 292, ease: 4 });
  return sfkFrame(V, a, t, c, R.x0 - 64, Math.max(v.x, w ? w.x : 0) + 60, { z: 1.3, up: 104, y: 294, ease: 4 });
};

// ---------------------------------------------------------------- things that happen to the threads
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), V = this, t = e.t, u = e.unit; if (!/^odl/.test(e.type)) return r; const her = odlVis('odile'), v = u && V.of(u);
    if (e.type === 'odlTh' && v) { if (e.n > e.was) { v.odBorn = t + 0.1; Sfx.play('odlTwg', 0.1, { k: 0.9 + 0.22 * e.n }); if (e.n >= 3) { Sfx.play('odlTgt', 0.12, { L: 0.3, g: 0.8 }); V.num(u, null, 0, '3 THREADS', 'bad', t + 0.3); } } else if (!e.swap) { Sfx.play('odlSnp', 0.03, { k: 1.1 }); odlBreak(v, her, t, 1, e.was); } else { v.odBorn = t; Sfx.play('odlTwg', 0, { k: 1.2 }); } }
    if (e.type === 'odlSnap') { e.list.forEach((q, i) => { const w = V.of(V.F.units.find(z => z.id === q.id)); if (w) odlBreak(w, her, t + 0.03 * i, q.n, q.n); Sfx.play('odlSnp', 0.03 * i, { k: 1 + 0.12 * i, g: 1.1 }); }); V.shake = { t0: t, amp: 5, dir: 0, len: 0.16 }; if (her) V.num(her.u, null, 0, 'THREADS CUT', 'haste', t + 0.12); }
    if (e.type === 'odlLet' && v) { v.fallT = t; v.fallFromT = undefined; } return r;
  };
}
// n threads of w's gone: what's left curls up both ways
function odlBreak(w, her, t0, n, was) {
  const F = View.F, T = odlTies(w), f = her ? odlFingers(her) : null; if (!f) return; const wi = View.vis.indexOf(w), E = wi & 1 ? f.l : f.r; for (let i = was - n; i < was; i++) { const a = E[(Math.max(0, i) * 2) % 5], b = T[Math.max(0, i) % 3]; sfkStand(t0, 0.7, 5e5 - 1, (q, s) => { if (View.F !== F) return; const u = s / 0.7, m = 0.55; q.globalAlpha = 1 - u * u; const up = (k0, k1, dir) => { const L = Math.hypot(b.x - a.x, b.y - a.y); for (let j = 0; j < L * Math.abs(k1 - k0); j++) { const k = lerp(k0, k1, j / (L * Math.abs(k1 - k0))), c = Math.abs(k - k0) < 0.001 ? 0 : 1, z = Math.abs(k - m) * 3, w2 = 9 * u * Math.sin(j * 0.25 + s * 20) * (1 - Math.min(1, z)); q.fillStyle = s < 0.07 ? '#ffffff' : j % 5 < 2 ? '#fff0bc' : '#d0a458'; q.fillRect(Math.round(lerp(a.x, b.x, k) + w2), Math.round(lerp(a.y, b.y, k) + (dir > 0 ? 90 * u * u : -40 * u) * (1 - Math.min(1, z * 0.5)) * c), 1, 1); } }; up(0, m * (1 - 0.7 * u), -1); up(lerp(m, 1, 0.7 * u), 1, 1); if (s < 0.12) { const x = lerp(a.x, b.x, m), y = lerp(a.y, b.y, m); for (let k = 0; k < 8; k++) sfkNeedle(q, x, y, k * Math.PI / 4 + 0.3, 13 * (1 - s / 0.14), 1.2, ['#ffffff', '#ffe6a4', '#d0a458']); } q.globalAlpha = 1; }); }
}

// ---------------------------------------------------------------- how they come on: the clock behind her, and the thing itself, let down out of the dark
if (typeof HRS_AT !== 'undefined') HRS_AT.odile = [-34, -152, 116];
const ODP_IN = { drop: 2.24, stop: 2.62, open: 2.84, head: 3.0 };
ARRIVE.odlpup = { len: 4.1, there: false, star: true, cam: { z: 0.7, dx: -40, dy: -112 }, keys: [[0, 'inA', 0], [ODP_IN.stop, 'inA', 0], [ODP_IN.stop + 0.05, 'slk', 0.05, 'in'], [ODP_IN.open - 0.04, 'slk', 0], [ODP_IN.open, 'inB', 0.05, 'in'], [3.6, 'inB', 0], [3.66, 'idle', 0.06, 'in'], [4.1, 'idle', 0]],
  at: (v, s) => { const q = ODP_IN, k = clamp((s - q.drop) / (q.stop - q.drop), 0, 1), b = s - q.stop; return { dx: 0, dy: k < 1 ? -320 + 316 * k * k : -7 * Math.exp(-b * 6) * Math.abs(Math.sin(b * 16)) }; },
  cues: [[ODP_IN.drop, (V, v) => { Sfx.play('odlRat', 0, { n: 14, L: 0.36, g: 1.3 }); Sfx.play('odlTgt', 0.1, { L: 0.28 }); void v; }], [ODP_IN.stop, (V, v, t) => { Sfx.play('odlStp', 0, { g: 1.2 }); Sfx.play('odlClk', 0.03, { k: 0.7, g: 1.4 }); V.shake = { t0: t, amp: 7, dir: 0, len: 0.24 }; Fx.dust({ x: v.u.x, y: v.u.y, dir: 0, n: 10, t0: t }); }], [ODP_IN.open, (V, v, t) => { Sfx.play('odlClk', 0, { k: 0.9, g: 1.4 }); Sfx.play('odlClk', 0.02, { k: 1.2, g: 1.2 }); Sfx.play('odlTwg', 0, { k: 0.7 }); V.shake = { t0: t, amp: 4, dir: 0, len: 0.12 }; }], [3.6, () => Sfx.play('odlClk', 0.04, { k: 0.8 })]] };
FALL.odlpup = { len: 1.5, lie: 0.1, keys: [[0, 'fbA', 0.06, 'out'], [0.34, 'fbA', 0], [0.5, 'hpA', 0.14, 'in'], [0.62, 'down0', 0.1, 'in'], [0.72, 'down', 0.08], [1.5, 'down', 0]], at: (v, s) => ({ dx: 0, dy: s < 0.34 ? -16 * Math.sin(Math.PI * clamp(s / 0.44, 0, 1)) : 0 }),
  cues: [[0.02, () => { for (let i = 0; i < 6; i++) Sfx.play('odlSnp', 0.045 * i, { k: 0.8 + 0.14 * i, g: 0.9 }); }], [0.56, (V, v, t) => { Sfx.play('odlHep', 0, { g: 1.5 }); Sfx.play('odlSlm', 0.02, { g: 0.6 }); V.shake = { t0: t, amp: 10, dir: 0, len: 0.34 }; sfkThud(v.x, v.y + 2, t, 1, { T: ODL_WD, seed: 5 }); }]] };
