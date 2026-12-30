'use strict';
// AREAS 1 TO 3, AGAIN: the Rival, round three, on the last bridge (docs/plan/90-areas-1-to-3-again.md). Loaded last.
//
// His sword leaves what it leaves in re-rival2.js: an edge of gold with the cut dark behind it. The other sword, his ember's, leaves the same edge in fire's own colors, so with one
// in each hand it's plain which of them cut. What's new is the place: the bridge's own boards. They're nailed at one end and torn loose at the other; they stand up
// behind whoever was hit, fresh wood where they broke, and slap down again.
//   reR3Boards   boards that stand up out of the deck     { x, y, B: [{ dx, dy, w, h, d: when, lean, up: how long it takes, hold, sd, hot, M: 1 for the ember's light, off: when it's blown away }], stick }
//   reR3Slot     the holes they left (floor)     reR3Plank   boards in the air     { P: [{ x, y, vx, vy, a, va, L, w, sd }] }
//   reR3Gaps     light run off along the gaps between the boards (floor)     { x, y, n, T, len }
//   reR3Bolt     one thick jagged streak of his lightning, a few short branches     { P: [[x, y]...], w, T, fork }
const RER3_W = ['#17121e', '#261f2d', '#392f3c', '#554954', '#71626b', '#8f7f8a', '#b4a8b4'], RER3_IN = ['#4a3020', '#7d5a3c', '#a88058', '#d0ac7c'], RER3_SKY = ['#101a34', '#2a4684', '#6c94e4', '#bcd2ff', '#f2f7ff', '#ffffff'];
// (what stands on the deck goes with it when ground is won or lost)
const reR3Slide = e => (e.stick === 0 || typeof BridgeSpan === 'undefined' ? 0 : Math.round(((e.sc == null ? (e.sc = BridgeSpan.scroll()) : e.sc) - BridgeSpan.scroll()) * BR.U * brScale(clamp(e.y, BR.TOP, BR.BOT))));
// one board: from the middle of its end at x, y, along ang, L long and w wide. o: { sd, T: whose light, hot: 0..1, near: 1 broken at both ends, side: which side its thickness shows on }
function reR3Board(q, x, y, ang, L, w, o) {
  if (L < 2) return; const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, h = w / 2, th = 2.4, sd = o.sd || 1, T = o.T || RERV, sg = o.side || 1, X = [], Y = [];
  for (const s of [0, L]) for (const v of [-h - th, h + th]) { X.push(x + ux * s + nx * v); Y.push(y + uy * s + ny * v); }
  const x0 = Math.floor(Math.min(...X)), x1 = Math.ceil(Math.max(...X)), y0 = Math.floor(Math.min(...Y)), y1 = Math.ceil(Math.max(...Y)), rag = c => (1 + 10 * Math.pow(hash2(c, sd, 3611), 2)) * Math.min(1, L / 26), tone = hash2(sd, 5, 3612) * 0.9 - 0.45, ck = (hash2(sd, 6, 3612) - 0.5) * w * 0.5;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const X_ = i - x, Y_ = j - y, s = X_ * ux + Y_ * uy, v0 = (X_ * nx + Y_ * ny) * sg; if (s < 0 || s > L || v0 < -h || v0 > h + th) continue;
    const edge = v0 > h, v = edge ? h - 0.5 : v0, c = Math.floor((v + h) / 2), end = L - rag(c), st = o.near ? rag(c + 40) * 0.7 : 0; if (s > end || s < st) continue;
    if (edge) { fxPx(q, i, j, s > end - 3 ? RER3_IN[0] : RER3_W[v0 > h + 1.4 ? 0 : 1]); continue; }
    const n = v + h, broke = Math.min(end - s, o.near ? s - st : 99);
    if (broke < 4.5) { fxPx(q, i, j, RER3_IN[broke < 1.2 ? 3 : (c + (s | 0)) % 3 ? 2 : 1]); continue; }
    if (o.hot > 0.05 && Math.abs(v - ck - 1.4 * Math.sin(s * 0.23 + sd)) < 0.4 + 0.9 * o.hot && hash2(s >> 1, sd, 3613) < 0.45 + 0.6 * o.hot) { fxPx(q, i, j, T[o.hot > 0.6 ? 5 : 4]); continue; }
    let k = 3.5 + tone + 0.55 * Math.sin(s * 0.11 + n * 1.35 + Math.sin(s * 0.05 + sd) * 2.2) + 0.9 * s / 70; if (n < 1) k = 6; else if (n < 2) k += 0.7; else if (n > w - 1.6) k -= 1.4;
    if (Math.abs(s - 7) < 0.8 && (Math.abs(n - 3) < 0.8 || Math.abs(n - w + 3) < 0.8)) k = 0;
    fxPx(q, i, j, RER3_W[clamp(Math.round(k), 0, 6)]);
  }
}
FX_KINDS.reR3Boards = (q, e, u, dt) => { const s = reR3Slide(e); reR3Up(q, Object.assign({}, e, { x: Math.round(e.x) + s }), u, dt); };
const reR3Up = EnPaint.wrap((q, e, u, dt) => {
  for (const b of e.B) {
    const s = dt - (b.d || 0); if (s <= 0 || b.off != null && dt >= b.off) continue; const up = b.up || 0.08, hold = b.hold == null ? 0.22 : b.hold, f = clamp((s - hold) / 0.17, 0, 1); if (f >= 1) continue;
    const r = clamp(s / up, 0, 1), over = r < 1 ? easeOut(r) : 1 + 0.07 * Math.sin((s - up) * 46) * Math.exp(-(s - up) * 13), k = over * (1 - f * f), a = -Math.PI / 2 + (b.lean || 0) * over + (b.sway ? b.sway * smooth(clamp((dt - b.swayT) / 0.34, 0, 1)) : 0), hot = b.hot == null ? 0 : b.hot < 0 ? -b.hot * (0.75 + 0.25 * Math.sin(dt * 21 + b.sd)) : b.hot * (1 - clamp(s / 0.5, 0, 1));
    const jig = b.jig && dt > b.jig && dt < b.jig + 0.3 ? 3 * Math.sin((dt - b.jig) * 70 + b.sd) * Math.exp(-(dt - b.jig) * 11) : 0;
    reR3Board(q, Math.round(e.x + b.dx + jig), Math.round(e.y + (b.dy || 0)), a, b.h * k, b.w, { sd: b.sd, T: b.M ? RERV_M : e.T, hot, side: b.dx < 0 ? 1 : -1 });
  }
});
FX_FLOOR.add('reR3Slot');
FX_KINDS.reR3Slot = (q, e, u, dt) => {
  const X = Math.round(e.x) + reR3Slide(e), g = bxFade(u, 0.75), px = (c, x, y, w) => { q.fillStyle = c; q.fillRect(x, y, w, 1); };
  for (const b of e.B) {
    const s = dt - (b.d || 0); if (s <= 0) continue; const shut = b.off == null && s > (b.hold == null ? 0.22 : b.hold) + 0.15, D = Math.round(b.h * 0.32), w = Math.round(b.w), y = Math.round(e.y + (b.dy || 0)), out = Math.round((hash2(b.sd, 8, 3621) - 0.5) * 3);
    // open: black, with the cloud's blue at its near lip. Shut again: only its two seams are wider than they were, a little crooked, and its end is raw
    for (let j = 0; j < D; j++) { if (hash2(j >> 1, b.sd, 3622) < g) continue; const x = Math.round(X + b.dx + (X + b.dx - BR.MID) * 0.0030 * -j - w / 2) + (shut ? Math.round(out * j / D) : 0), rag = Math.round(3 * hash2(Math.floor(j / 1), b.sd, 3621));
      if (!shut) { px(j < 2 ? '#2c3a5e' : '#0a0812', x + (j > D - 4 ? rag : 0), y - j, w - (j > D - 4 ? rag : 0)); px(RER3_W[5], x - 1, y - j, 1); continue; }
      if (j > D - 3) { if (rag < 3) { px(RER3_IN[(j + b.sd) % 2], x + rag, y - j, Math.max(2, w - rag * 3)); } continue; } if (hash2(j >> 1, b.sd, 3625) < 0.82) px('#0f0c16', x - 1, y - j, 1); if (hash2(j >> 1, b.sd, 3626) < 0.62) px('#0f0c16', x + w, y - j, 1); if (hash2(j >> 2, b.sd, 3627) < 0.45) px(RER3_W[4], x, y - j, 1); }
    if (!shut) px(RER3_W[6], Math.round(X + b.dx - w / 2), y + 1, w);
  }
};
FX_KINDS.reR3Plank = EnPaint.wrap((q, e, u, dt) => { for (const p of e.P) { const s = dt - (p.d || 0); if (s <= 0) continue; const x = p.x + p.vx * s, y = p.y + p.vy * s + 210 * s * s; if (u > 0.7 && hash2(p.sd, 3, 9) < (u - 0.7) * 3.4) continue; const a = p.a + p.va * s, z = Math.abs(Math.cos(s * 7 + p.sd)) * 0.55 + 0.45; reR3Board(q, Math.round(x - Math.cos(a) * p.L / 2), Math.round(y - Math.sin(a) * p.L / 2), a, p.L, Math.max(4, p.w * z), { sd: p.sd, near: 1, hot: (p.hot || 0) * (1 - u), T: p.M ? RERV_M : RERV }); } });
FX_FLOOR.add('reR3Gaps');
FX_KINDS.reR3Gaps = (q, e, u, dt) => {
  const T = e.T || RERV, n = e.n || 7, y = Math.round(e.y), len = e.len || 40, g = clamp((u - 0.35) / 0.65, 0, 1);
  for (let i = 0; i < n; i++) for (const d of [-1, 1]) {
    const gx = (i - (n - 1) / 2) * 13, ln = len * (d < 0 ? 0.8 : 1) * (0.6 + 0.5 * hash2(i, d + 2, 3631)) * (1 - 0.35 * Math.abs(gx) / (n * 7)), h = easeOut(clamp((dt - Math.abs(gx) * 0.0011) / 0.12, 0, 1)) * ln, tl = smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)) * ln;
    for (let j = Math.floor(tl); j < h; j++) { const Y = y + d * j; if (Y < BR.TOP || Y > BR.BOT) break; const s = 1 + (e.x + gx - BR.MID) * 0 + d * j * 0.0032, x = Math.round(BR.MID + (e.x + gx - BR.MID) * s); if (hash2(j >> 1, i, 3632) < g * 0.9) continue; const z = (h - j) / Math.max(4, h - tl); q.fillStyle = T[z < 0.16 ? 5 : z < 0.5 ? 4 : 3]; q.fillRect(x, Y, 1, 1); if (z < 0.6) { q.fillStyle = T[2]; q.fillRect(x + 1, Y, 1, 1); } }
  }
};
const reR3Jag = (A, B, sd, amp) => { let P = [A, B], n = 0; while (Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) > 9 && n < 6) { const N = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = (hash2(i, sd, 3640 + n) - 0.5) * l * amp; N.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) / l * o, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * o], b); } P = N; n++; } return P; };
const reR3Line = (q, P, w0, w1, T, h0, h1) => { let L = 0; const D = P.map((p, i) => (i ? L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0)); for (const pass of [0, 1, 2]) for (let i = 1; i < P.length; i++) { const l = D[i] - D[i - 1]; for (let s = 0; s < l; s += 0.8) { const f = (D[i - 1] + s) / L; if (f < h0 || f > h1) continue; const x = lerp(P[i - 1][0], P[i][0], s / l), y = lerp(P[i - 1][1], P[i][1], s / l), w = lerp(w0, w1, f), r = pass === 0 ? w + 1 : pass === 1 ? w : w * 0.42; if (pass === 2 && w < 1) continue; const k = Math.max(1, Math.round(r)); q.fillStyle = T[pass === 0 ? 2 : pass === 1 ? 4 : 5]; q.fillRect(Math.round(x - k / 2), Math.round(y - k / 2), k, k); } } };
FX_KINDS.reR3Bolt = (q, e, u, dt) => {
  const T = e.T || RERV, re = dt < 0.07 ? 0 : 1, h1 = clamp((dt + 0.02) / 0.05, 0, 1), h0 = smooth(clamp((dt - 0.12) / (e.life - 0.12), 0, 1)), w = (e.w || 3) * (1 - 0.65 * u);
  for (let i = 1; i < e.P.length; i++) { const Q = reR3Jag(e.P[i - 1], e.P[i], (e.seed || 1) + i * 7 + re * 3, 0.42); reR3Line(q, Q, w, w * 0.8, T, h0, h1); for (let j = 0; j < (e.fork == null ? 2 : e.fork); j++) { const p = Q[Math.floor(Q.length * (0.25 + 0.5 * hash2(j, i, e.seed || 1)))]; if (!p || u > 0.55) continue; const A = Math.atan2(e.P[i][1] - e.P[i - 1][1], e.P[i][0] - e.P[i - 1][0]) + (j % 2 ? 0.7 : -0.6), l = 16 + 16 * hash2(j, i, 3645); reR3Line(q, reR3Jag(p, [p[0] + Math.cos(A) * l, p[1] + Math.sin(A) * l], (e.seed || 1) + j + 31, 0.5), 1.4, 0.8, T, 0, 1); } }
};

// ---------------------------------------------------------------- the sword in his left hand is the ember's: in fire's colors, as it is when it flies by itself in the round before
if (ART.rivalGC && ART.rivalGC.farBlade && typeof RV3_LIGHT !== 'undefined') { const f0 = ART.rivalGC.farBlade; ART.rivalGC.farBlade = function (p, G, R) { if ((p.lsw || 0) >= 0.5 && !RV3_LIGHT.re) { const L = {}; ['d', 'm', 'l', 'h'].forEach((k, i) => { L[k] = PK(['#79230a', '#dc5c18', '#ffb466', '#ffe2b4'][i]); }); RV3_LIGHT.l = Object.assign({}, R, { steel: Object.assign({}, R.steel, L) }); RV3_LIGHT.re = true; } return f0.call(this, p, G, R); }; }
if (FX_KINDS.rv2Ember) { const e0 = FX_KINDS.rv2Ember; FX_KINDS.rv2Ember = function (q, e, u, dt, t) { if (e.gone) return; if (typeof rv3In === 'function' && View.F && rv3In(View.F) && e.k < 0 && !(View.F.act && View.F.act.move.stopped)) e = Object.assign({}, e, { a: e.a * (Math.floor(t * 11) % 7 ? 0.86 : 0.66) }); return e0.call(this, q, e, u, dt, t); }; }
// (it goes to whoever that move is meant for; it only ever knew Ash)
if (typeof rv2EmberAt === 'function' && typeof rv3Of === 'function') { const at1 = rv2EmberAt; rv2EmberAt = function (V, r, t) { const F = V.F, a = F.act && F.act.actor === r ? F.act : null; if (!rv3Of(r) || !a || !(a.move.late || a.move.stopped) || !a.target) return at1(V, r, t); const w = rv2Hero(F), m = a.target; if (m === w) return at1(V, r, t); const q = t - a.t0, k = smooth(clamp(q / 0.6, 0, 1)) * (a.move.stopped ? 1 : 1 - smooth(clamp((q - 4.9) / 0.6, 0, 1))); return at1(reRvAs(V, { x: lerp(w.x, m.x, k), y: lerp(w.y, m.y, k) }), r, t); }; Object.assign(rv2EmberAt, at1); }
FX_KINDS.rv3Spear = function (q, e, u, dt, t) {
  const s = clamp(dt / e.fly, 0, 1), A = Math.atan2(e.y1 - e.y0, e.x1 - e.x0) / D2R, d = dt - e.fly, ang = s < 1 ? A : 90 + (A - 90) * 0.35 + Math.sin(d * 60) * 9 * Math.exp(-d * 9), x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s);
  if (s < 1) reR3Line(q, [[e.x0, e.y0], [x, y]], 1, 2.4, RERV_M, 0.25, 1); reRvSword(q, Math.round(x), Math.round(y), ang, 1, -9);
};
// a left-hand cut, along where that blade really went: the ember's edge. calm: clean; else it's fighting him, and the line shakes
// (spaced by how far the blade went, not by when: a swing is slow, then very fast)
const reR3Way = P => { const n = P.length - 1, C = s => { const z = clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(z)), f = z - i, p = j => P[clamp(j, 0, n)], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); }, N = 72, D = [0], Q = [C(0)];
  for (let i = 1; i <= N; i++) { Q.push(C(i / N)); D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); }
  const L = D[N] || 1, f = s => { const w = clamp(s, 0, 1) * L; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= w) a = m; else b = m; } const z = (w - D[a]) / Math.max(0.001, D[b] - D[a]); return [lerp(Q[a][0], Q[b][0], z), lerp(Q[a][1], Q[b][1], z)]; }; f.L = L; return f; };
FX_KINDS.rv3Bent = (q, e, u, dt, t) => reR3Bent(q, Object.assign({}, e, { W0: e.W0 || (e.W0 = reR3Way(e.P)), x: Math.round(e.P[0][0]), y: Math.round(e.P[0][1]) }), u, dt, t);
const reR3Bent = EnPaint.wrap((q, e, u, dt, t) => {
  if (e.P.length < 3) return; let L = 0, c = 0; for (let i = 1; i < e.P.length; i++) { L += Math.hypot(e.P[i][0] - e.P[i - 1][0], e.P[i][1] - e.P[i - 1][1]); if (i > 1) c += (e.P[i - 1][0] - e.P[i - 2][0]) * (e.P[i][1] - e.P[i - 1][1]) - (e.P[i - 1][1] - e.P[i - 2][1]) * (e.P[i][0] - e.P[i - 1][0]); } if (L < 8) return;
  const W0 = e.W0 || reR3Way(e.P), tq = Math.floor(t * 24), jit = e.calm ? 0 : 1.7, P = s => { const p = W0(s); return jit ? [p[0] + (hash2(Math.round(s * 24), tq, 3651) - 0.5) * jit * 2, p[1] + (hash2(Math.round(s * 24), tq, 3652) - 0.5) * jit * 2] : p; }, h1 = clamp((dt + 0.01) / 0.09, 0, 1), h0 = 0.7 * smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)), g = clamp((u - 0.4) / 0.6, 0, 1);
  reRvCut(q, P, { L: W0.L * (h1 - h0), h0, h1, w: (e.w || 5) * 1.15 * (1 - 0.8 * g), side: c > 0 ? 1 : -1, T: RERV_M, hot: u < 0.3 ? 1 : 0.5 * (1 - g), gone: g, sd: Math.round(L) % 31 + 1, pk: 0.66 });
});

// ---------------------------------------------------------------- the moves
(() => {
  const A = ART.rivalGC; if (!A || typeof rv3Of !== 'function') return; const fx0 = A.actFx, st0 = rv3Stage;
  // while the ring of boards stands, the deck doesn't slide: the ground they've lost is taken once it's over
  rv3Stage = function (V, t) { const a = V.F && V.F.act, S = BridgeSpan, hold = a && a.id === 'rv3Sundown' && rv3Of(a.actor) && !(a.done && t > a.lastL + 0.5); if (!hold) return st0.call(this, V, t); if (a.reR3to == null) a.reR3to = S.to; st0.call(this, V, t); S.to = a.reR3to; };
  const S = s => new Set(s.split(' ')), OUT = {
    rv3Row: S('trBolt rvScar'), rv3Run: S('rvBurst rvScar'), rv3Star: S('rv3Hair'), rv3Shrike: S('rvArc rv3Drop rvScar'), rv3Catch: S('rvArc'), rv3Down: S('rvArc rvBurst rvScar rv3Drop'), rv3Thunder: S('trBolt:720 trBolt:721 rvArc'), rv3Twin: S('rvArc rv3Bent rv2Line'),
    rv3Stop: S('rv2StarEdge rvX rvBurst rvScar trBolt:85 trBolt:88 trBolt:91'), rv3Both: S('rvX rvScar'), rv3Grain: S(''), rv3Sundown: S('rv3Ring rv3Drop rvBurst rvX rvScar') };
  A.actFx = function (V, a, t, due, dir) {
    const out = OUT[a.id]; if (!out || !V.of(a.actor)) return fx0.call(this, V, a, t, due, dir);
    const tg = a.target, id = a.id, F0 = { kind: Fx.kind, star: Fx.star, ring: Fx.ring, sparks: Fx.sparks, slash: Fx.slash }; Fx.star = Fx.ring = () => ({}); if (id === 'rv3Down') Fx.slash = () => ({});
    Fx.sparks = o => F0.sparks.call(Fx, Object.assign({}, o, { n: Math.ceil((o.n || 8) * 0.55) })); Fx.kind = (k, o) => (out.has(k) || out.has(k + ':' + o.seed) ? { t0: o.t0 } : (k === 'rv3Bent' || k === 'rv3White' ? (o.hitBehind = tg) : 0, F0.kind.call(Fx, k, o)));
    try { fx0.call(this, V, a, t, due, dir); } finally { Object.assign(Fx, F0); }
    const K = reDo(V, a, t, due, dir), B = a.blows, x = tg.x, y = tg.y, hit = K.hit, at = (dx, dy) => [x + dir * dx, y + dy];
    const cut = (T, P, w, o) => Fx.kind('reRvEdge', Object.assign({ P, w, t0: T, life: 0.5, side: dir, seed: Math.round(T * 37) % 53 + 1, hitBehind: tg }, o));
    const boards = (T, L, o = {}) => { const e = Object.assign({ x, y: y + 2, B: L.map((b, i) => Object.assign({ w: 12, sd: i * 7 + Math.round(T * 13) % 11 + 2 }, b)), t0: T, life: 1.2, seed: 1 }, o); Fx.kind('reR3Slot', Object.assign({}, e, { life: 4.5, hitBehind: undefined })); return Fx.kind('reR3Boards', Object.assign({ hitBehind: tg }, e)); };
    const slap = (T, amp = 2) => { K.jolt('sl' + T.toFixed(2), T, amp, { down: true, len: 0.16 }); K.once('ss' + T.toFixed(2), T, () => K.play('rvStamp', T)); };
    // 1. Lantern Row: one thick bolt from a lantern, through them, on into the next; the last goes into the deck and runs off along the gaps
    if (id === 'rv3Row') { const P = rv3RowPosts(a); B.forEach((b, i) => hit(i, () => { const A0 = BridgeSpan.lanternAt(P[i].i), N = BridgeSpan.lanternAt(P[(i + 1) % 4].i), last = i === 3; Fx.kind('reR3Bolt', { P: [[A0.x, A0.y], [x + (A0.x > x ? 5 : -5), y - 30], last ? [x - dir * 3, y] : [N.x, N.y]], w: last ? 5 : 3.6, seed: 5 + i * 11, t0: b.L, life: last ? 0.42 : 0.3, hitBehind: tg }); if (last) Fx.kind('reR3Gaps', { x, y: y + 1, n: 9, len: 52, t0: b.L, life: 0.55 }); })); }
    // 2. Long Way Down: he plants his foot and the deck behind them jumps, one board after another, away from him
    if (id === 'rv3Run') hit(3, b => { cut(b.L, [at(-34, -58), at(0, -32), at(34, -2)], 8, { run: 0.045, hold: 0.15, life: 0.6 }); boards(b.L, [[12, 34], [27, 52], [43, 44], [59, 31], [74, 18]].map(([dx, h], i) => ({ dx: dir * dx, dy: -2 - i % 2 * 3, h, d: i * 0.035, lean: dir * (0.1 + 0.05 * i), hold: 0.2, hot: i < 3 ? 0.8 : 0 })), { stick: 0 }); K.jolt('rn', b.L, 6, { dir, len: 0.3 }); });
    // 3. Evening Star: the sword is home already. Three cuts that were there all along, opening one after the other
    if (id === 'rv3Star') [[[-46, -12], [-2, -26], [44, -46]], [[44, -10], [2, -28], [-44, -40]], [[-14, 4], [2, -32], [17, -72]]].forEach((P, i) => hit(i, b => { const end = B[2].L ? B[2].L + 0.3 : b.L + 1; Fx.kind('reRvEdge', { P: P.map(p => [x + p[0], y + p[1]]), w: 5 + i, t0: b.L - 0.02, run: 0.04, hold: 0.15, keep: Math.max(b.L + 0.3, end), life: 1.6, side: i % 2 ? 1 : -1, seed: 9 + i * 4, hitBehind: tg }); }));
    // 4. Shrike: the scabbard's hook, a short edge upward; then point first onto the end of a loose board, and its other end comes up behind them
    if (id === 'rv3Shrike') { hit(0, b => cut(b.L, [at(-20, -14), at(6, -30), at(12, -56)], 3.4, { run: 0.04, hold: 0.08, life: 0.32, side: -dir })); hit(1, b => { const T = b.L; cut(T - 0.02, [at(-10, -128), at(-8, -62), at(-7, -1)], 5.5, { run: 0.035, hold: 0.12, life: 0.42, side: -dir, pk: 0.8 }); boards(T, [{ dx: dir * 13, dy: -1, w: 19, h: 68, lean: dir * 0.16, up: 0.06, hold: 0.34, hot: 0.9, sd: 6 }], { life: 0.9 }); Fx.kind('reR3Gaps', { x: x - dir * 8, y: y + 1, n: 5, len: 30, t0: T, life: 0.4 }); K.once('nl', T, () => Fx.kind('reR3Plank', { x, y, t0: T, life: 0.6, P: [{ x: x + dir * 6, y: y - 6, vx: dir * 74, vy: -128, a: 0.6, va: 9, L: 17, w: 6, sd: 3 }, { x: x - dir * 10, y: y - 4, vx: -dir * 60, vy: -96, a: 2, va: -11, L: 12, w: 5, sd: 5 }] })); }); K.pre(1, -0.36, 'sb', (b, T) => slap(T)); }
    // 5. Not Today: no room for more than one short level edge
    if (id === 'rv3Catch') { hit(0, b => K.jolt('pm', b.L, 3, { dir, len: 0.16 })); hit(1, b => cut(b.L, [at(-22, -15), at(4, -26), at(30, -24)], 5.5, { run: 0.03, hold: 0.1, life: 0.38 })); }
    // 6. Bring It Down: in the air his gold and Ash's fire cross at another slant each time; and when the chains catch, the whole deck jumps on its nails, from them outward
    if (id === 'rv3Down') {
      [[[-34, -46], [-2, -30], [30, -8]], [[-32, -8], [0, -26], [34, -44]], [[-38, -30], [0, -34], [40, -22]]].forEach((P, i) => hit(4 + i, b => { const up = -36; cut(b.L, P.map(p => at(p[0], p[1] + up)), 7, { run: 0.045, hold: 0.13, life: 0.5, side: i % 2 ? -dir : dir }); if (tg.kind === 'hero') { const Q = P.map(p => at(-p[0] * 0.8, p[1] + up + [2, 1, -3][i])); cut(b.L + 0.01, [Q[0], Q[1], Q[2]], 4.5, { M: 1, run: 0.05, hold: 0.1, life: 0.42, side: i % 2 ? dir : -dir }); } }, 60));
      hit(7, b => { const T = b.L; cut(T - 0.02, [at(-26, -138), at(-4, -66), at(6, 0)], 9, { run: 0.045, hold: 0.16, life: 0.6, side: -dir, pk: 0.8 }); const L = []; for (let i = 0; i < 11; i++) { const s = i % 2 ? 1 : -1, n = Math.ceil(i / 2), dx = s * (9 + n * 25) - 4; L.push({ dx, dy: -3 - 9 * hash2(i, 2, 77), w: 11 + (i % 3) * 2, h: 62 - n * 8.5 + 8 * hash2(i, 3, 77), d: n * 0.034, lean: s * (0.04 + 0.03 * n), up: 0.08, hold: 0.24, hot: i < 4 ? 0.8 : 0, sd: i * 5 + 3 }); } L.sort((p, r) => p.dy - r.dy); boards(T, L, { life: 1.1 }); Fx.kind('reR3Gaps', { x, y: y + 1, n: 15, len: 66, t0: T, life: 0.6 }); slap(T + 0.46, 4); });
    }
    // 7. Borrowed Thunder: the storm's own light goes through them, into the wet deck, and off along the gaps
    if (id === 'rv3Thunder') [0, 1].forEach(i => hit(i, b => { Fx.kind('reR3Bolt', { P: [[x - dir * 20, y - 58 + 12 * i], [x + dir * 2, y - 26], [x + dir * 6, y]], w: 3.4 + i, T: RER3_SKY, seed: 21 + i * 5, t0: b.L, life: 0.32, fork: 1, hitBehind: tg }); Fx.kind('reR3Gaps', { x, y: y + 1, n: 9 + 4 * i, len: 50 + 16 * i, T: RER3_SKY, t0: b.L + 0.02, life: 0.5 }); }));
    // 8. Twin Suns, out of step: his edges in gold, the ember's thin and late, and the last one alone
    if (id === 'rv3Twin') { [0, 2].forEach(i => hit(i, b => cut(b.L, i ? [at(-26, -10), at(4, -24), at(26, -46)] : [at(-26, -46), at(2, -32), at(24, -8)], 4.8, { hold: 0.1, life: 0.42, side: i ? -dir : dir }))); [1, 3].forEach(i => hit(i, b => cut(b.L - 0.02, [at(46, -24), at(0, -21), at(-44, -26)], 2.6, { M: 1, run: 0.08, hold: 0.06, life: 0.4, side: -dir }))); hit(4, b => { cut(b.L, [at(-42, 2), at(2, -26), at(46, -62)], 8, { run: 0.05, hold: 0.17, life: 0.62, side: -dir }); }); }
    // 9. Heaven's Applause: the cuts stay hanging round them as they did the last time; the bolt finds the ember's blade, and the blade takes them all in with it
    if (id === 'rv3Stop') {
      const L6 = B[5].L, bx = x - dir * 20, C = [[24, 10, 40], [-34, -13, 46], [74, 17, 48], [6, -19, 56], [-62, 15, 56], [42, -17, 64]], end = L6 ? L6 + 1.3 : t + 9;
      B.forEach((b, i) => hit(i, b2 => { const [an, off, len] = C[i], A2 = an * D2R, s = i % 2 ? -1 : 1, cx = x - Math.sin(A2) * off, cy = y - 29 + Math.cos(A2) * off * 0.8, dx = Math.cos(A2) * len / 2 * s, dy = Math.sin(A2) * len / 2 * s, bow = off * 0.35; cut(b2.L, [[cx - dx, cy - dy], [cx - Math.sin(A2) * bow, cy + Math.cos(A2) * bow], [cx + dx, cy + dy]], 4, { run: 0.045, hold: 0.09, keep: b2.L + (5 - i) * 0.3 + 1.6, to: [bx, y - 26], life: 4.2, side: off * s > 0 ? -1 : 1, hitBehind: off > 0 && i % 2 ? undefined : tg, reR3: 1 }); }));
      if (a.done) { for (const e of Fx.list) if (e.reR3 && !e.reR3at && e.t0 > a.t0) { e.keep = L6 + 1.28; e.reR3at = 1; }
        K.once('sv', L6 + 1.3, T => { Fx.kind('reR3Bolt', { P: [[bx + 22, y - 300], [bx + 3, y - 150], [bx, y - 42]], w: 7, seed: 61, t0: T, life: 0.5, fork: 2 }); Fx.kind('reR3Gaps', { x: bx, y: y + 2, n: 15, len: 70, t0: T + 0.03, life: 0.7 }); boards(T + 0.03, [{ dx: -13, dy: -3, h: 34, lean: -0.2, hold: 0.26, hot: 1, sd: 4 }, { dx: 14, dy: -4, h: 27, lean: 0.24, d: 0.03, hold: 0.24, hot: 1, sd: 9 }], { x: bx, stick: 0, hitBehind: undefined }); }); }
    }
    // 10. Left and Right: both blades down together, side by side, and the board between the two cuts has nothing left to hold it
    if (id === 'rv3Both') hit(4, b => { const T = b.L; cut(T, [at(-36, -72), at(10, -40), at(34, 0)], 6.5, { run: 0.045, hold: 0.14, life: 0.55 }); cut(T + 0.01, [at(-54, -62), at(-10, -30), at(14, 3)], 6.5, { M: 1, run: 0.045, hold: 0.14, life: 0.55 }); for (const [k, M] of [[7, 0], [27, 1]]) Fx.kind('reFurrow', { P: [[T, x + dir * (k - 6), y + 4, 1], [T + 0.03, x + dir * k, y - 2, 2], [T + 0.08, x + dir * (k + 9), y - 26, 0.6]], t0: T, life: 5, seed: 4 + M }); boards(T + 0.02, [{ dx: dir * 20, dy: -2, w: 17, h: 60, lean: dir * 0.12, up: 0.07, hold: 0.3, hot: 1, sd: 5 }], { life: 1 }); Fx.kind('reR3Gaps', { x: x + dir * 14, y: y + 1, n: 7, len: 40, t0: T, life: 0.45 }); });
    // 11. Against the Grain: where the blade pulled back it dragged its point through the deck
    if (id === 'rv3Grain') { K.once('dg', a.t0 + 1.46, T => { const w = rv3At(V, a, T); if (w.ltip) { Fx.kind('reFurrow', { P: [[T, w.ltip.x - 8, y + 2, 0.8], [T + 0.1, w.ltip.x + 10, y + 3, 1.8], [T + 0.3, w.ltip.x + 26, y + 2, 0.6]], t0: T, life: 4, seed: 6 }); Fx.kind('reR3Plank', { x: w.ltip.x, y, t0: T, life: 0.6, P: [0, 1, 2].map(i => ({ x: w.ltip.x + i * 5, y: y - 2, vx: 40 + 34 * i, vy: -88 - 26 * i, a: i, va: 8 - 6 * i, L: 13 - 2 * i, w: 5, sd: i + 2 })) }); } }); hit(1, b => { boards(b.L, [{ dx: dir * 16, dy: -2, h: 40, w: 13, lean: dir * 0.22, hold: 0.22, hot: 0.9, M: 1, sd: 3 }, { dx: dir * 31, dy: -5, h: 27, w: 11, d: 0.03, lean: dir * 0.3, hold: 0.2, hot: 0.6, M: 1, sd: 8 }], { life: 0.9 }); }); }
    // 12. Sundown: the ember's blade goes into the deck and the deck stands up round them; he comes down into the middle of it; and when he pulls the blade out it's all blown away
    if (id === 'rv3Sundown') {
      const cx = x - dir * 8, [L0, L1, L2] = [B[0].L, B[1].L, B[2].L], R = [[-38, -3, 50, 0.05], [-26, -10, 62, 0.02], [-10, -14, 68, 0], [8, -14, 66, 0.01], [25, -10, 60, 0.03], [38, -3, 48, 0.06]], F = [[-30, 9, 17, 0.07], [-13, 13, 13, 0.09], [6, 13, 15, 0.08], [26, 9, 18, 0.07]];
      const mk = (P, hot) => P.map(([dx, dy, h, d], i) => ({ dx, dy, h, d, w: 12 + i % 2 * 2, lean: dx * 0.0052, up: 0.1, hold: 9, hot: -hot, M: 1, sd: i * 5 + 4, off: L2 ? L2 - L0 : 9, jig: L1 ? L1 - L0 : null, sway: -dx * 0.0085, swayT: L2 ? L2 - L0 - 0.36 : 9 }));
      hit(0, b => { const o = { x: cx, stick: 0, life: 3, t0: b.L }; a.reR3ring = [boards(b.L, mk(R, 0.85), o), Fx.kind('reR3Boards', Object.assign({ y: y + 2, B: mk(F, 0.7) }, o))]; });
      if (a.reR3ring && (L1 || L2)) for (const e of a.reR3ring) for (const s of e.B) { if (L1) s.jig = L1 - L0; if (L2) { s.off = L2 - L0; s.swayT = L2 - L0 - 0.36; } }
      hit(1, b => { cut(b.L - 0.02, [at(-34, -112), at(-4, -56), at(10, 0)], 8.5, { run: 0.045, hold: 0.15, life: 0.55, side: -dir, pk: 0.78 }); Fx.kind('reR3Gaps', { x: cx, y: y + 2, n: 9, len: 46, t0: b.L, life: 0.5 }); });
      hit(2, b => { const T = b.L, P = R.concat(F.map(f => [f[0], f[1], f[2] + 6])).map(([dx, dy, h], i) => ({ x: cx + dx, y: y + 2 + dy - h / 2, vx: dx * (4.6 + 2 * hash2(i, 1, 5)), vy: -60 - 120 * hash2(i, 2, 5) - (i < 6 ? 40 : 0), a: -1.57 + dx * 0.008, va: Math.sign(dx) * (4 + 7 * hash2(i, 3, 5)), L: h * 0.86, w: 12, sd: i * 5 + 4, hot: 0.8, M: 1 })); Fx.kind('reR3Plank', { x: cx, y: y - 30, P: P.slice(0, 6), t0: T, life: 0.85, hitBehind: tg }); Fx.kind('reR3Plank', { x: cx, y: y - 30, P: P.slice(6), t0: T, life: 0.8 }); Fx.kind('reR3Gaps', { x: cx, y: y + 2, n: 15, len: 70, T: RERV_M, t0: T, life: 0.6 }); K.dust('sd', T, cx, y + 3, 40, { T: ['#17121e', '#2b2433', '#453b48', '#63565f', '#8a7c86'] }); });
    }
  };
  A.actFx.rv2 = true; A.actFx.rv3 = true;
})();

// ---------------------------------------------------------------- the lock: no rings and stars. The deck shows who's winning: behind whoever is being shoved the boards buckle, higher each time, and at the end they burst up
(() => {
  if (typeof View === 'undefined' || typeof rv3Cross !== 'function' || !View.on || View.on.reR3) return; const on0 = View.on, MINE = new Set(['rv3lock', 'rv3lockPress', 'rv3lockEnd', 'rv3trap', 'rv3save']);
  View.on = function (e) {
    if (!MINE.has(e.type)) return on0.call(this, e);
    const F0 = { star: Fx.star, ring: Fx.ring, slash: Fx.slash }; Fx.star = Fx.ring = Fx.slash = () => ({}); try { on0.call(this, e); } finally { Object.assign(Fx, F0); }
    if (e.type !== 'rv3lockPress' && e.type !== 'rv3lockEnd') return;
    const r = this.F.units.find(q => rv3Of(q)), h = e.act && e.act.target; if (!r || !h) return; const end = e.type === 'rv3lockEnd', ok = end ? e.won : e.clean, dir = this.dirOf(r), d = ok ? -dir : dir, w = this.of(ok ? r : h), y = h.y, t = e.t, k = end ? 3 : clamp(+e.k || 0, 0, 2), c = rv3Cross(this, e.act);
    const B = []; for (let i = 0; i < (end ? 5 : 2); i++) B.push({ dx: d * (15 + i * 15), dy: -2 - (i % 2) * 4, w: 12, h: (end ? 54 : 15 + k * 8) * (1 - i * (end ? 0.16 : 0.3)), d: i * 0.035, lean: d * (0.12 + 0.05 * i), up: 0.07, hold: end ? 0.24 : 0.1, hot: end && i < 3 ? 0.9 : 0, M: ok ? 1 : 0, sd: 3 + i * 7 + k });
    const o = { x: w.x, y: y + 2, B, t0: t, life: 1.1, seed: 1 }; Fx.kind('reR3Slot', Object.assign({}, o, { life: 4 })); Fx.kind('reR3Boards', Object.assign({ hitBehind: ok ? r : h }, o));
    if (end) { const T = ok ? RERV_M : RERV; Fx.kind('reRvEdge', { P: [[c.x - d * 34, c.y + 26], [c.x + d * 2, c.y + 2], [c.x + d * 38, c.y - 34]], w: 8, M: ok ? 1 : 0, t0: t, life: 0.55, run: 0.045, hold: 0.15, side: d, seed: 17, hitBehind: ok ? r : h }); Fx.kind('reR3Gaps', { x: w.x, y: y + 1, n: 9, len: 50, T, t0: t, life: 0.5 }); }
  };
  for (const k in on0) View.on[k] = on0[k]; View.on.reR3 = true;
})();
