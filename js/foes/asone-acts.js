'use strict';
// THE TWO AS ONE (plan 50): the attacks of its first form, as they are drawn (when they land: asone-moves.js), and which side of it is turned
// to you. The second form's: asone-acts2.js. ASO_ACTS[id] = { fx(c) what is drawn and heard, cam, dark, at(v, T, a) where somebody is }.
//
// Their two colours all the way through: hers is the moon's (ivory, gold), his is the night's (white, rose, plum): asoHot(k, his).

const ASO_ACTS = {}, asoRun = a => a.done && a.bi < a.blows.length, asoLast = a => (a.lastL || a.t0) + (a.tailLate || 0);          // (asoRun: it stopped partway, there was nobody left to hit)
const asoHit = (b, up = 26) => { const v = b && b.tgt && View.of(b.tgt); return v ? { x: v.u.x, y: v.u.y - up, fy: v.u.y, v } : null; };

// ---------------------------------------------------------------- light and breakage
// a blow where it lands: a long thin tear along an (degrees), and splinters thrown the same way
FX_KINDS.asoTearHit = (q, e, u, dt) => {
  const a = e.an * D2R, c = Math.cos(a), s = Math.sin(a), L = e.R * (0.35 + 0.65 * easeOut(clamp(dt / 0.07, 0, 1))), W = e.R * 0.15 * (dt < 0.05 ? 0.4 + 12 * dt : Math.pow(1 - clamp((u - 0.08) / 0.7, 0, 1), 1.5)) + 0.5;
  for (let i = -L; i <= L; i++) { const f = Math.abs(i / L), w = W * (1 - f) * (1 - f); if (u > 0.55 && hash2(Math.round(i), e.seed, 3) < (u - 0.55) * 2.4) continue; for (let j = -w; j <= w; j++) saiPx(q, e.x + c * i - s * j, e.y + s * i + c * j, asoHot(f * 2.4 + Math.abs(j) / (w + 0.5) * 1.6 + u * 2.6, e.his), 1, 1); }
  for (let i = 0; i < (e.n || 26); i++) { const z = k => hash2(i, k, e.seed), l = e.life * (0.5 + 0.5 * z(1)); if (dt > l) continue; const k = dt / l, v = 80 + 260 * z(2), b = a + (z(3) - 0.5) * 0.9, g = (1 - Math.exp(-dt * 5)) / 5, x = e.x + Math.cos(b) * v * g + (z(4) - 0.5) * 8, y = e.y + Math.sin(b) * v * g + (z(5) - 0.5) * 12 + 130 * dt * dt, m = Math.max(1, Math.round((1 - k) * 5 * z(6))); if (saiOver(e, x, y)) continue; for (let j = 0; j < m; j++) saiPx(q, x - Math.cos(b) * j, y - Math.sin(b) * j, asoHot(k * 3.6 + j * 0.5, e.his), z(6) > 0.6 && !j ? 2 : 1); }
};
FX_FLOOR.add('asoTearHit');
// a line of light from A to B, gone quickly
FX_KINDS.asoStreak = (q, e, u) => { const X = e.B.x - e.A.x, Y = e.B.y - e.A.y, n = Math.ceil(Math.hypot(X, Y)); for (let i = 0; i < n; i++) { const f = i / n; if (f < u * 1.1 - 0.1 || hash2(i, 4, e.seed || 3) < u * 0.7) continue; const w = Math.max(1, Math.round((e.w || 3) * Math.sin(Math.PI * Math.pow(f, 1.6)) * (1 - u))); saiPx(q, e.A.x + X * f, e.A.y + Y * f - (w >> 1), asoHot((1 - f) * 3 + u * 2.4, e.his), 1, w); } }; FX_FLOOR.add('asoStreak');
// something breaking into flat pieces, hers on the one side and his on the other
FX_KINDS.asoShards = (q, e, u, dt, t) => {
  for (let i = 0; i < e.n; i++) { const z = k => hash2(i, k, e.seed), a = z(1) * TAU, r0 = e.R * Math.sqrt(z(2)), l = e.life * (0.55 + 0.45 * z(3)); if (dt > l) continue; const k = dt / l, his = Math.cos(a) * r0 > 0, v = (70 + 240 * z(4)) * (1 - Math.exp(-dt * 4)) / 4, x = e.x + Math.cos(a) * (r0 + v), y = e.y + Math.sin(a) * (r0 + v) + 190 * dt * dt * (0.4 + z(5)), w = (3 + 9 * z(6)) * (1 - k * 0.7), b = z(7) * 6 + dt * 13 * (z(8) - 0.5), f = Math.cos(dt * 11 * (0.4 + z(9)) + i); if (saiOver(e, x, y) && dt < 0.3) continue;
    q.beginPath(); for (let j = 0; j < 3; j++) { const g = b + j * 2.1, m = w * (j ? 1 : 1.7); q.lineTo(Math.round(x + Math.cos(g) * m), Math.round(y + Math.sin(g) * m * f)); } q.closePath(); q.fillStyle = f > 0.3 ? (his ? '#241a4a' : '#ffe9c8') : his ? '#100c24' : '#a8806a'; q.fill(); if (Math.abs(f) > 0.75 || his) { q.strokeStyle = his ? (f > 0.6 ? '#ffd6e0' : '#c04a78') : '#fffbea'; q.lineWidth = 1; q.stroke(); } }
};

// ---------------------------------------------------------------- a cut in the air, with the night behind it. e: x y its middle, h half its height, w how
// wide it opens, an which way it leans (90 straight up), op how long it takes to open, T1 when it starts to shut, hot(T) how brightly its edges burn
function asoSlitDraw(q, x, y, h, w, an, t, hot = 0) {
  if (h < 2) return; const a = an * D2R, c = Math.cos(a), s = Math.sin(a), P = (f, d) => ({ x: x + c * h * f - s * d, y: y + s * h * f + c * d }), W = f => w * Math.pow(Math.max(0, 1 - f * f), 0.8) * (1 + 0.1 * Math.sin(f * 9 + t * 3)), n = 22;
  if (w > 1) { q.save(); q.beginPath(); for (let i = -n; i <= n; i++) { const p = P(i / n, W(i / n)); q.lineTo(p.x, p.y); } for (let i = n; i >= -n; i--) { const p = P(i / n, -W(i / n)); q.lineTo(p.x, p.y); } q.closePath(); q.clip(); q.fillStyle = '#05040c'; q.fillRect(x - h - 20, y - h - 20, 2 * h + 40, 2 * h + 40); shrStars(q, t); q.restore(); }
  for (const d of [-1, 1]) for (let i = -h; i <= h; i++) { const f = i / h, p = P(f, d * Math.max(W(f), 0)), k = Math.abs(f); saiPx(q, p.x, p.y, asoHot(Math.max(0, k * 3.2 + (d < 0 ? 0.6 : 1.4) - hot * 2), true), hot > 0.4 && k < 0.8 ? 2 : 1, 1); if (hot > 0.1 && hash2(i, Math.floor(t * 20), 5) < hot * 0.4) { const g = 1 + 7 * hash2(i, Math.floor(t * 20), 6) * hot; const o = P(f, d * (W(f) + g)); saiPx(q, o.x, o.y, asoHot(2.5 + k * 2, true)); } }
}
const asoSlit = (q, e, u, dt, t) => { const T = saiDT(e, dt), o = easeOut(saiU(T, e.T0, e.T0 + (e.op || 0.16))), c = 1 - saiS(T, e.T1, e.T1 + 0.3), hot = Math.max(1 - saiU(T, e.T0, e.T0 + 0.4), e.hot ? e.hot(T) : 0); if (T < e.T0 || c <= 0) return; asoSlitDraw(q, e.x, e.y, e.h * Math.min(1, saiU(T, e.T0, e.T0 + 0.07)) * (0.6 + 0.4 * c), (e.w + 2 * hot) * o * c + (1 - c) * 0.4, e.an, t, hot); };
FX_KINDS.asoSlit = asoSlit; FX_KINDS.asoSlitB = asoSlit; FX_FLOOR.add('asoSlitB');

// ================================================================ THROUGH THE CUT
// where each of the cuts beside them is, and which way what comes out of it goes: in front of them, behind them, or over them
const ASO_WAYS = [{ x: 56, y: -10 }, { x: -56, y: -8 }, { x: 34, y: -52 }];
const asoCutAt = (a, i, d) => { const b = a.blows[i], c = asoHit(b); if (!c) return null; const W = ASO_WAYS[a.asoW[i]], L = { x: clamp(c.x + d * W.x, 14, 626), y: c.y + W.y }, an = Math.atan2(c.y - L.y, c.x - L.x) / D2R; return { x: L.x, y: L.y, an, B: c }; };
const asoMine = (a, d) => ({ x: a.actor.x + d * (a.actor.asoWide ? 84 : 70), y: a.actor.y - (a.actor.asoWide ? 72 : 52) });
// the sword coming out of the cut: its point k of the way to 96 from it
const asoOutAt = (P, T, L) => { const k = T < L ? Math.pow(saiU(T, L - 0.1, L), 1.4) * 0.8 : lerp(0.8, 1, easeOut(saiU(T, L, L + 0.07))), b = saiS(T, L + 0.16, L + 0.36); return k * (1 - b); };
FX_KINDS.asoSword = (q, e, u, dt, t) => {
  const T = saiDT(e, dt), P = e.P, k = asoOutAt(P, T, e.L), c = Math.cos(P.an * D2R), s = Math.sin(P.an * D2R), R = 104 * k; if (k <= 0.01 || T > e.L + 0.4) return; const pt = r => ({ x: P.x + c * r, y: P.y + s * r });
  if (T < e.L + 0.14) { const g = 1 - saiU(T, e.L, e.L + 0.14); for (let r = 0; r < R; r++) { const w = Math.round(4 * g * Math.sin(Math.PI * r / (R + 1))); if (w > 0) { const p = pt(r); saiPx(q, p.x - (Math.abs(s) > 0.6 ? w >> 1 : 0), p.y - (Math.abs(s) > 0.6 ? 0 : w >> 1), asoHot(3.4 - 2 * r / R, true), Math.abs(s) > 0.6 ? w : 1, Math.abs(s) > 0.6 ? 1 : w); } } }
  for (let i = 4; i >= 0; i--) { const r = R - 9 - i * 18; if (r > 4) { const p = pt(r); shrLoose(q, p.x, p.y, P.an, !i); } }
}; FX_FLOOR.add('asoSword');
// the moon, coming out of one cut and going home through them
function asoMoonOut(a, P, d, T, L) {
  const u = a.actor, w = u.asoWide, H = { x: u.x + d * (w ? 20 : 1), y: u.y - (w ? 80 : 62) }, k = saiU(T, L - 0.3, L), r = 34, B = P.B, o = { x: P.x - 8 * Math.sign(B.x - P.x), y: P.y }; let x, y, rr = r, op;
  if (T < L) { const f = k * k; x = lerp(o.x, B.x, f); y = lerp(o.y, B.y, f); rr = r * (0.3 + 0.7 * easeOut(Math.min(1, k * 1.6))); op = (B.x > P.x ? 180 : 0) + 540 * (1 - f) * d; } else { const b = saiU(T, L, L + 0.75), f = b < 0.35 ? 0.5 * (1 - Math.pow(1 - b / 0.35, 2)) * 0.5 : lerp(0.25, 1, Math.pow((b - 0.35) / 0.65, 2)); x = lerp(B.x + (B.x - P.x) * 0.9 * Math.sin(Math.min(1, b * 2.2) * Math.PI / 2) * (1 - f), H.x, f); y = lerp(B.y, H.y, f) - 44 * Math.sin(b * Math.PI); rr = lerp(r, w ? 20 : 62, f); op = (B.x > P.x ? 180 : 0) - 620 * b * d; }
  return { x, y, r: rr, open: op, mt: 0.26, mq: 0.95, sx: 1, sy: 1 };
}
ASO_ACTS.asoCut = {
  fx(c) {
    const { a, t, due, dir, play, live, light, shake, sd, B, at, u } = c, M = asoMine(a, dir), C0 = at(0.7), E = B[B.length - 1], w = u.asoWide;
    if (due('g', at(0.1))) play('shrRush', at(0.28));
    if (due('c', C0 - 0.03)) { Fx.kind('asoSlitB', { a, x: M.x, y: M.y, h: w ? 54 : 46, w: 9, an: 90 + dir * 6, t0: C0 - 0.03, T0: C0 - 0.03, T1: E.L + 0.1, hot: T => B.reduce((m, b) => Math.max(m, live(b.i) ? Math.exp(-Math.abs(T - b.L) * 9) : 0), 0), life: E.L + 1 - C0 }); play('shrCut', C0, { big: true }); shake(C0, 3, 0.2); light(M.x, M.y, 110, C0, 0.4, 0.6, true); }
    B.forEach((b, i) => {
      const L = b.L, P = live(i) && asoCutAt(a, i, dir); if (!P) return; const big = i === 3, o = i ? L - (i < 3 ? 0.56 : 0.95) : C0 + 0.14;
      // (the first opens as he cuts, and each of the others as the one before it shuts: there is never more than one to watch)
      if (due('o' + i, o)) { Fx.kind('asoSlitB', { a, x: P.x, y: P.y, h: big ? 46 : 30, w: big ? 11 : 6, an: P.an + 90, t0: o, T0: o, T1: L + 0.24, hot: T => (T < L ? 0.9 * saiS(T, L - 0.42, L - 0.2) : 1 - saiU(T, L, L + 0.3)), life: L + 1 - o }); play('shrCut', o, { soft: true }); light(P.x, P.y, 60, o, 0.3, 0.5, true); }
      if (!big) {
        if (due('s' + i, L - 0.1)) { Fx.kind('asoSword', { a, P, L, t0: L - 0.1, life: 0.9 }); play('shrRush', L - 0.16, { soft: true }); }
        if (due('h' + i, L)) { const g = P.an * D2R; Fx.kind('asoTearHit', { x: P.B.x, y: P.B.y, an: P.an, R: 46, his: true, n: 26, t0: L, life: 0.46, seed: sd(i) }); for (let j = 0; j < 2; j++) Fx.kind('asoTearHit', { x: P.B.x - Math.cos(g) * 30, y: P.B.y - Math.sin(g) * 30, an: P.an + 90, R: 20 - 6 * j, his: true, n: 0, t0: L + j * 0.03, life: 0.3, seed: sd(i + 9) }); light(P.B.x, P.B.y, 110, L, 0.24, 0.7, true); shake(L, 3 + i * 0.6, 0.18); play('shrCut', L, { i }); }
      } else {
        if (due('m', L - 0.32)) { Fx.kind('saiBlade', { a, at: T => asoMoonOut(a, P, dir, T, L), al: T => 1 - saiU(T, L + 0.66, L + 0.75), n: 6, t0: L - 0.3, T1: L + 0.75, life: 1.6 }); play('saiWhoom', L - 0.28, { i: 1 }); play('saiGust', L - 0.3); light(P.x, P.y, 120, L - 0.3, 0.3, 0.6); }
        if (due('h3', L)) { Fx.kind('saiCut', { x: P.B.x, y: P.B.y - 2, R: 62, w: 0.26, open: P.B.x > P.x ? 180 : 0, an: P.B.x > P.x ? -0.3 : Math.PI + 0.3, n: 44, t0: L, life: 0.6, seed: sd(5) }); Fx.kind('asoTearHit', { x: P.B.x, y: P.B.y, an: -64 * dir, R: 74, his: true, n: 20, t0: L + 0.03, life: 0.5, seed: sd(6) }); light(P.B.x, P.B.y, 180, L, 0.34, 0.6); shake(L, 7, 0.36); play('saiCutS', L, { big: true }); }
        if (due('hm', L + 0.74)) { play('saiBell', L + 0.74, { i: 2, soft: true }); Fx.kind('saiGlint', { x: u.x + dir * (w ? 34 : 20), y: u.y - (w ? 96 : 110), r: 12, t0: L + 0.74, life: 0.3 }); }
      }
    });
  },
  cam(s, f, c) { return f(c.win(s, 0.5, c.E + 0.4, 0.5, 0.6), 320, 186, 1.06); }, dark: (s, c) => 0.42 * c.win(s, 0.4, c.E + 0.2, 0.5, 0.5),
};

// ================================================================ COME CLOSER: where whoever it took is
const asoPalm = (a, T) => { const v = View.of(a.actor), p = v && v.p; if (!p || p.lHx == null) return { x: a.actor.x, y: a.actor.y - 60 }; const G = asoRig(p), s = v.flip ? -1 : 1; return { x: v.x + s * (G.handL.x + 9), y: v.y + (v.lift || 0) + G.handL.y }; };
function asoPullAt(a, T) {
  const u = a.actor, w = a.target, d = View.dirOf(u), B = a.blows, t0 = a.t0 + 0.72, L = B.map(b => b.L), cut = asoRun(a), G = { x: u.x + d * 52, y: u.y + 2 }, L1 = L[0], L2 = L[1] || L1 + 0.8, L3 = L[2] || L2 + 1.15; if (T < t0) return null;
  const P = z => {
    if (z <= L1) { const k = Math.pow(saiU(z, t0, L1), 2.6); return { x: lerp(w.x, G.x, k), y: lerp(w.y, G.y, k), up: 0, k, r: -7 * Math.sin(Math.min(1, saiU(z, t0, L1) * 1.5) * Math.PI / 2) }; }
    if (z <= L2) { const s = z - L1, k = saiU(z, L1, L2), o = 62 * Math.sin(Math.PI * Math.pow(k, 0.62)); return { x: G.x + d * o, y: G.y, up: 46 * Math.sin(Math.PI * Math.pow(k, 0.7)), k: 1, r: 26 * Math.sin(Math.PI * k) * (s > 0 ? 1 : 0) }; }          // (thrown up off the sword, and drawn back before they can come down)
    if (z <= L3) { const k = saiU(z, L2, L2 + 0.16), h = saiS(z, L2 + 0.2, L3 - 0.4); return { x: G.x - d * 8 * easeOut(k) + d * 10 * h, y: G.y, up: 10 * h + 2 * Math.sin(z * 24) * h * saiS(z, L3 - 0.5, L3 - 0.1), k: 1, r: -10 * easeOut(k) * (1 - h) }; }
    return null;
  }, rel = cut ? asoLast(a) + 0.05 : L3; if (T <= rel) return P(T); const o = P(rel), k = saiU(T, rel, rel + 0.55), b = saiU(T, rel + 0.55, rel + 0.78); if (b >= 1) return null; return { x: lerp(o.x, w.x, easeOut(k)), y: lerp(o.y, w.y, k), up: o.up * (1 - k) + 40 * Math.sin(k * Math.PI) * (1 - k * 0.3) + 5 * Math.sin(b * Math.PI), k: 0, r: 34 * Math.sin(k * Math.PI), land: rel + 0.55 };
}
// the black moon in the hand, and everything going to it
FX_KINDS.asoWell = (q, e, u, dt, t) => {
  const T = saiDT(e, dt), P = asoPalm(e.a, T), k = saiS(T, e.t0, e.t0 + 0.4) * (1 - saiS(T, e.T1 - 0.16, e.T1)), r = (e.a.actor.asoWide ? 15 : 12) * k * (1 + 0.08 * Math.sin(t * 17)); if (k <= 0.02) return;
  for (let i = 0; i < 150; i++) { const z = j => hash2(i, j, 23), l = 0.5 + 0.5 * z(1), n = Math.floor((T - e.t0) / l + z(2)), f = ((T - e.t0) / l + z(2)) % 1, h = j => hash2(i, j + n * 7, 29); if (n < 1) continue; const a = h(1) * TAU, R = 70 + 250 * h(2), at = g => { const m = R * (1 - Math.pow(g, 2.2)), b = a + 1.5 * g * g; return { x: P.x + Math.cos(b) * m, y: P.y + Math.sin(b) * m * 0.62 }; }; for (let j = 0; j < 5; j++) { const p = at(Math.max(0, f - j * 0.014)); if (p.y < e.a.actor.y + 24) saiPx(q, p.x, p.y, asoHot(1 + j + (1 - f) * 2.4, true), j ? 1 : f > 0.6 ? 2 : 1, 1); } }
  asoCorona(q, P.x, P.y, r, 0.3 * k, t, { long: 0.6 }); q.fillStyle = '#040308'; q.beginPath(); q.arc(Math.round(P.x), Math.round(P.y), Math.max(1, r), 0, TAU); q.fill(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; saiPx(q, P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, asoHot(Math.cos(a) < 0 ? 0.2 : 1.6, true)); }
};
// the two lines their heels leave
FX_KINDS.asoGouge = (q, e, u, dt) => { const T = saiDT(e, dt), S = e.S || (e.S = []), P = T < e.L ? asoPullAt(e.a, T) : null; if (P && (!S.length || Math.abs(S[S.length - 1].x - P.x) > 1)) S.push({ x: P.x, y: P.y, t: T }); for (let i = 1; i < S.length; i++) { const A = S[i - 1], B = S[i], n = Math.max(1, Math.round(Math.abs(B.x - A.x))), k = (T - B.t) / 1.3; if (k > 1) continue; for (let j = 0; j < n; j++) { const x = Math.round(lerp(A.x, B.x, j / n)); for (const o of [-3, 2]) { if (hash2(x, o, 7) < k) continue; saiPx(q, x, lerp(A.y, B.y, j / n) + o, k < 0.12 ? '#f58aa0' : '#0a0814', 1, 1); saiPx(q, x, lerp(A.y, B.y, j / n) + o + 1, '#4a4470', 1, 1); } } } }; FX_FLOOR.add('asoGouge');
// the wing going over them: a fan of long black feathers, each with its edge lit, all at once from back to front
FX_KINDS.asoRake = (q, e, u, dt) => {
  const N = 9, d = e.d; for (let i = 0; i < N; i++) { const s = dt - i * 0.012, k = clamp(s / 0.16, 0, 1), o = clamp((s - 0.12) / 0.34, 0, 1); if (s < 0 || o >= 1) continue; const R = e.R * (0.62 + 0.46 * Math.sin((i + 0.6) / N * Math.PI)), a0 = -150 + i * 5, a1 = 44 - i * 11, n = 70;
    for (let j = 0; j < n; j++) { const f = j / n; if (f > k) break; if (f < o * 1.05 && hash2(i, j, e.seed) < 0.9) continue; const a = lerp(a0, a1, f) * D2R, x = e.x + d * Math.cos(a) * R, y = e.y + Math.sin(a) * R * 0.8, w = 1 + Math.round(9 * Math.sin(Math.PI * Math.pow(f, 0.8)) * (1 - o)); for (let m = 0; m < w; m++) saiPx(q, x - d * Math.cos(a) * m, y - Math.sin(a) * m, m === 0 ? asoHot(0.4 + o * 3 + (1 - f) * 2, true) : m < 3 ? '#3a1f5c' : '#0b0818', 2, 2); } }
}; FX_FLOOR.add('asoRake');
ASO_ACTS.asoPull = {
  fx(c) {
    const { a, t, due, dir, play, live, light, shake, sd, B, at, u, V } = c, b0 = B[0], L = B.map(b => b.L), w = a.target, g = { x: u.x + dir * 52, y: u.y - 24 };
    if (due('o', at(0.3))) { Fx.kind('asoWell', { a, t0: at(0.35), T1: live(1) ? L[0] - 0.14 : asoLast(a) + 0.1, life: L[0] - at(0.35) + 0.1 }); play('asoDown', at(0.35), { dur: 1.3 }); play('asoNear', at(0.5), { dur: L[0] - at(0.6) }); }
    if (due('gg', at(0.72))) { Fx.kind('asoGouge', { a, t0: at(0.72), L: L[0], life: L[0] + 1.4 - at(0.72) }); play('shrRush', at(1.2), { soft: true }); }
    for (let i = 0; i < 18; i++) { const T = at(0.8) + i * 0.09; if (T < L[0] - 0.05 && due('ds' + i, T)) { const P = asoPullAt(a, T); if (P) { Fx.dust({ x: P.x, y: P.y, dir: -dir, n: 1 + (i >> 2), t0: T }); if (i > 8) Fx.sparks({ x: P.x, y: P.y, dx: -dir, dy: -0.4, n: 2, speed: 80, t0: T, tones: SHX.slice(0, 5) }); } } }
    if (live(0) && due('h0', L[0])) { Fx.kind('asoTearHit', { x: g.x, y: g.y, an: -66 * dir, R: 78, his: true, n: 40, t0: L[0], life: 0.5, seed: sd(1) }); Fx.kind('asoTearHit', { x: g.x - dir * 6, y: g.y + 2, an: -52 * dir, R: 52, his: true, n: 0, t0: L[0] + 0.04, life: 0.4, seed: sd(2) }); light(g.x, g.y, 150, L[0], 0.3, 0.7, true); shake(L[0], 5, 0.26); play('shrCut', L[0], { big: true }); for (const d of [-1, 1]) Fx.dust({ x: g.x, y: u.y, dir: d, n: 4, t0: L[0] }); }
    if (live(1) && L[1] && due('w1', L[0] + 0.3)) { Fx.kind('asoWell', { a, t0: L[0] + 0.28, T1: L[1] + 0.05, life: 0.7 }); }
    // (her crescent, out past them in the dark, and back to where it belongs through whoever is in the way)
    if (live(1) && L[1] && due('m1', L[0] + 0.24)) { const A = { x: u.x + dir, y: u.y - 62 }, Z = { x: u.x + dir * 190, y: u.y - 70 }, T0 = L[0] + 0.24; Fx.kind('saiBlade', { a, at: T => { const o = easeOut(saiU(T, T0, L[1] - 0.32)), k = Math.pow(saiU(T, L[1] - 0.32, L[1]), 1.8), b = saiU(T, L[1], L[1] + 0.22); return { x: lerp(lerp(A.x, Z.x, o), lerp(g.x, A.x, easeOut(b)), k), y: lerp(lerp(A.y, Z.y, o) - 34 * Math.sin(o * Math.PI), lerp(g.y - 14, A.y, b), k), r: lerp(62, 40, Math.min(1, o * 3) * (1 - b)), open: saiWA(dir, 168) + dir * (640 * o + 300 * k + 148 * b), mt: 0.2, mq: 0.93, sx: 1, sy: 1 }; }, n: 7, t0: T0, T1: L[1] + 0.22, life: L[1] + 0.9 - T0 }); play('saiTurn', T0); play('saiWhoom', L[1] - 0.26, { i: 1 }); }
    if (live(1) && L[1] && due('h1', L[1])) { Fx.kind('saiCut', { x: g.x, y: g.y - 14, R: 58, w: 0.3, open: saiWA(dir, 180), an: dir < 0 ? 0.2 : Math.PI - 0.2, n: 32, t0: L[1], life: 0.5, seed: sd(3) }); light(g.x, g.y, 150, L[1], 0.3, 0.6); shake(L[1], 4.5, 0.24); play('saiCutS', L[1], { i: 1 }); }
    if (live(2) && L[2] && due('w2', L[2] - 0.5)) { play('saiHush', L[2] - 0.8, { dur: 0.6 }); play('shrBeat', L[2] - 0.12, { big: true }); Fx.kind('asoWell', { a, t0: L[1] + 0.3, T1: L[2] - 0.1, life: L[2] - L[1] }); }
    if (live(2) && L[2] && due('h2', L[2] - 0.05)) { const T = L[2]; Fx.kind('asoRake', { x: u.x, y: u.y - 66, d: dir, R: 118, seed: sd(4), t0: T - 0.07, life: 0.8 }); Fx.kind('asoTearHit', { x: g.x, y: g.y, an: dir < 0 ? 196 : -16, R: 92, his: true, n: 60, t0: T, life: 0.6, seed: sd(5) }); Fx.kind('asoGale', { x: u.x, y: u.y - 60, seed: sd(6), t0: T, life: 0.9 }); Fx.kind('shrShed', { x: g.x + dir * 60, y: u.y - 60, w: 160, h: 90, n: 16, spr: 0.4, up: 20, seed: sd(7), t0: T + 0.05, life: 2.4 }); light(g.x, g.y, 210, T, 0.4, 0.6, true); shake(T, 8, 0.44); play('shrCut', T, { big: true }); play('saiGust', T - 0.04); for (let i = 0; i < 6; i++) Fx.dust({ x: g.x + dir * i * 16, y: u.y, dir, n: 5, t0: T + i * 0.03 }); }
    if (live(2) && L[2] && due('ld', L[2] + 0.55)) { play('saiStep', L[2] + 0.55); for (const d of [-1, 1]) Fx.dust({ x: w.x, y: w.y, dir: d, n: 5, t0: L[2] + 0.55 }); }
  },
  at(v, T, a) { if (v.u !== a.target) return null; const P = asoPullAt(a, T); return P ? { x: Math.round(P.x), y: Math.round(P.y), up: Math.round(P.up), flip: null, roll: P.r } : null; },
  cam(s, f, c) { const u = c.a.actor, L = c.a.blows; return f(c.win(s, 0.2, c.E + 0.15, 0.9, 0.7), lerp(320, u.x + c.d * 34, saiS(s, 1, 2.2)), u.y - 60, lerp(1.1, 1.66, saiS(s, 1, 2.3)) + 0.12 * saiS(s, c.E - 0.6, c.E)); }, dark: (s, c) => 0.5 * c.win(s, 0.3, c.E, 0.6, 0.4),
};

// ================================================================ SHUT THE MOON: the two halves, where they are about the one between them
const ASO_TL = [0, 90, -38];
function asoShutM(a, T) {
  const w = a.target, L = a.blows.map(b => b.L), n = L.length, cut = asoRun(a), C = { x: w.x, y: w.y - 30 }, t0 = a.t0 + 0.64, u = a.actor, d = View.dirOf(u), i = Math.max(0, L.findIndex(l => T <= l + 0.3)), j = T > L[n - 1] + 0.3 ? n - 1 : i, l = L[j], R = 48; let far = 112, gap;
  const tl = j ? lerp(ASO_TL[j - 1], ASO_TL[j], saiS(T, L[j - 1] + 0.16, L[j - 1] + 0.5)) : ASO_TL[0] + 24 * (1 - saiS(T, t0, t0 + 0.6)), from = j ? L[j - 1] : null;
  if (T > l) gap = j < n - 1 ? 16 * Math.sin(Math.min(1, (T - l) / 0.2) * Math.PI / 2) : 0; else { const op = j ? lerp(16, far, easeOut(saiU(T, from + 0.2, from + 0.5))) : lerp(40, far, saiS(T, t0, t0 + 0.6));
    if (j === 2) { const f = l - 0.92, k = Math.pow(saiU(T, f - 0.14, f), 2); gap = T < f ? lerp(op, 26, k) : T < l - 0.12 ? 26 + 4 * Math.sin(T * 40) * saiU(T, f, f + 0.1) * (1 - 0.6 * saiU(T, f + 0.1, f + 0.4)) + 16 * saiS(T, l - 0.4, l - 0.12) : 42 * (1 - Math.pow(saiU(T, l - 0.12, l), 1.6)); } else gap = op * (1 - Math.pow(saiU(T, l - 0.2, l), 2.2)); }
  const al = saiS(T, t0, t0 + 0.3) * (cut ? 1 - saiS(T, asoLast(a) + 0.1, asoLast(a) + 0.5) : 1); return { x: C.x, y: C.y, r: R, gap, tilt: tl, al, j, on: T > l ? T - l : -1 };
}
FX_KINDS.asoClap = (q, e, u, dt, t) => {          // (behind whoever it is)
  const T = saiDT(e, dt), M = asoShutM(e.a, T); if (T >= e.T1 || M.al <= 0) return; q.save(); q.globalAlpha = M.al; const g = Math.max(0, 1 - M.gap / 112); if (M.on >= 0) asoCorona(q, M.x, M.y, M.r + M.gap * 0.5, 0.5 * Math.max(0, 1 - M.on / 0.35), t);
  const a = M.tilt * D2R, c = Math.cos(a), s = Math.sin(a); if (M.on < 0 && M.gap > 20) for (const z of [-1, 1]) for (let i = -M.r; i < M.r; i += 3) { const o = Math.sqrt(1 - (i / M.r) ** 2) * M.r, l = 5 + 16 * hash2(i, Math.floor(T * 12), 4); for (let k = 0; k < l; k++) saiPx(q, M.x + z * c * (M.gap + o + 3 + k) - s * i, M.y + z * s * (M.gap + o + 3 + k) + c * i, asoHot(2.4 + k / l * 3, z > 0)); }
  asoHalves(q, M.x, M.y, M.r, M.gap, M.tilt, t, { R: 108, sh: 0.9, dim: M.gap < 30 ? 0.35 : 0.1 }); q.restore();
}; FX_FLOOR.add('asoClap');
FX_KINDS.asoClapF = (q, e, u, dt, t) => {          // (and the near edge of each, in front of their feet)
  const T = saiDT(e, dt), M = asoShutM(e.a, T); if (T >= e.T1 || M.al <= 0.5 || M.gap > 46) return; const a = M.tilt * D2R; for (const z of [-1, 1]) for (let i = 0; i < 110; i++) { const b = a + z * Math.PI / 2 - Math.PI / 2 + (i / 110 - 0.5) * Math.PI, x = M.x + z * Math.cos(a) * M.gap + Math.cos(b) * M.r, y = M.y + z * Math.sin(a) * M.gap + Math.sin(b) * M.r; if (Math.sin(b) < 0.62) continue; saiPx(q, x, y, asoHot(0.4 + 2 * (1 - Math.sin(b)), z > 0), 1, 2); }
};
ASO_ACTS.asoShut = {
  fx(c) {
    const { a, due, dir, play, live, light, shake, sd, B, at, u, V } = c, h = asoHit({ tgt: a.target }), E = B[B.length - 1].L; if (!h) return; h.y = h.fy - 30;
    if (due('o', at(0.62))) { const T = at(0.62), y = u.y - 62; Fx.kind('asoBurst', { x: u.x, y, R: 90, t0: T, life: 0.4, seed: sd(1), thin: true }); play('saiTurn', T); play('shrRush', T + 0.04, { soft: true }); for (const s of [0, 1]) Fx.kind('asoStreak', { A: { x: u.x, y }, B: { x: h.x + (s ? 80 : -80), y: h.y }, his: !!s, w: 5, t0: T, life: 0.5, seed: sd(s) }); Fx.kind('asoClap', { a, t0: T, T1: E, life: 99 }); Fx.kind('asoClapF', { a, t0: T, T1: E, life: 99 }); play('asoNear', T, { dur: 1.4 }); }
    B.forEach((b, i) => {
      const L = b.L, big = i === 2; if (!live(i)) return; if (due('w' + i, L - 0.2)) play('saiWhoom', L - 0.2, { i }); if (big && due('fe', L - 0.94)) { play('saiClose', L - 1.1); play('shrBeat', L - 0.92, { soft: true }); shake(L - 0.92, 2, 0.16); }
      if (due('h' + i, L)) {
        const tl = ASO_TL[i]; for (const s of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: tl + 90, R: big ? 108 : 74, his: !!s, n: big ? 34 : 18, t0: L + s * 0.03, life: big ? 0.6 : 0.4, seed: sd(i * 3 + s) }); light(h.x, h.y, big ? 230 : 130, L, 0.3, 0.6); shake(L, big ? 9 : 4 + i, big ? 0.5 : 0.22); play('saiShutS', L); play('shrCut', L, { soft: !big, big });
        if (big) { Fx.kind('asoShards', { x: h.x, y: h.y, R: 48, n: 90, t0: L, life: 1.3, seed: sd(8) }); Fx.kind('asoSpill', { x: h.x, y: h.fy + 2, t0: L, life: 1 }); play('asoLand', L); for (let k = 0; k < 5; k++) play('saiBell', L + 0.06 + k * 0.07, { i: 4 - k, soft: true }); for (const d of [-1, 1]) for (let k = 0; k < 4; k++) Fx.dust({ x: h.x + d * k * 12, y: h.fy, dir: d, n: 4, t0: L + k * 0.03 }); }
      }
    });
    if (a.done && due('bk', asoLast(a) + 0.96)) { const T = asoLast(a) + 0.96; Fx.kind('asoBurst', { x: u.x, y: u.y - 62, R: 84, t0: T, life: 0.4, seed: sd(12), thin: true }); play('saiBell', T, { i: 2 }); }
  },
  cam(s, f, c) { const w = c.a.target; return f(c.win(s, 0.5, c.E + 0.2, 0.7, 0.6), lerp((w.x + c.a.actor.x) / 2, w.x - c.d * 50, saiS(s, c.E - 1.5, c.E - 0.9)), lerp(188, w.y - 46, saiS(s, c.E - 1.5, c.E - 0.9)), 1.06 + 0.4 * saiS(s, c.E - 1.5, c.E - 0.9) + 0.12 * saiS(s, c.E - 0.4, c.E)); }, dark: (s, c) => 0.6 * c.win(s, 0.5, c.E, 0.5, 0.3),
};

// ================================================================ DROP BY DROP: the rain, hung; and the way the light goes through it
const ASO_RN = 190, asoDropAt = i => { const z = j => hash2(i, j, 61); return { x: -20 + 680 * z(1), y: 34 + 262 * z(2), l: 5 + 6 * z(3), k: z(4) }; };
const asoTip = a => { const u = a.actor, d = View.dirOf(u); return u.asoWide ? { x: u.x + d * 34, y: u.y - 104 } : { x: u.x + d * 25, y: u.y - 74 }; };
// the drops it goes by, from her finger to the one it is for: not straight there. The last is in front of them. { P points, t when it is at each }
function asoChain(a, i) {
  const K = a.asoCh || (a.asoCh = {}), b = a.blows[i], c = asoHit(b); if (!c) return null; if (K[i] && K[i].u === b.tgt) return K[i]; const A = asoTip(a), n = 9, z = j => hash2(i * 13 + j, 5, Math.floor(a.t0 * 7) & 63), P = [A], t0 = i ? b.L - 1.0 : a.t0 + 1.4, dx = c.x - A.x, dy = c.y - A.y, up = [-76, 62, -118][i % 3];
  for (let j = 1; j < n; j++) { const f = j / n; P.push({ x: A.x + dx * f + (z(j) - 0.5) * 46 + (j === 4 ? -Math.sign(dx) * 34 : 0), y: clamp(A.y + dy * f + up * Math.sin(f * Math.PI) + (j % 2 ? 1 : -1) * (12 + 18 * z(j + 20)), 40, c.fy + 12) }); } P.push({ x: c.x, y: c.y }); return (K[i] = { u: b.tgt, P, c, t: P.map((_, j) => t0 + (b.L - t0) * Math.pow(j / n, 0.78)), L: b.L });
}
FX_KINDS.asoHung = (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), s = T - a.t0, N = a.saiN || e.N, cut = asoRun(a), rel = cut ? asoLast(a) + 0.15 : 1e9, stop = 1.25, nd = cut ? null : a.blows.filter(b => b.def.grp).map(b => asoHit(b)).filter(Boolean), g = cut ? 0 : saiS(T, N - 1, N - 0.45), fl = cut ? 0 : Math.pow(saiU(T, N - 0.16, N), 1.6), out = T - N; if (out > 0.5) return;
  for (let i = 0; i < ASO_RN; i++) {
    const D = asoDropAt(i); let x = D.x, y = D.y, l = D.l, al = 0.5 + 0.5 * D.k; if (s < stop) { const r = stop - s, v = 620 * Math.min(1, r / 0.3); y = ((D.y - (r > 0.3 ? 620 * (r - 0.3) + 93 : v * r * 0.5)) % 330 + 330) % 330; l += 26 * Math.min(1, r / 0.3); al *= saiU(s, 0.2, 0.6); } else { y += 1.6 * Math.sin(T * 1.7 + i); l += 0; }
    if (T > rel) { const f = T - rel; y += 60 * f + 800 * f * f; l += 40 * f; if (y > 330) continue; }
    if (g > 0 && nd && nd.length) { const c = nd[i % nd.length], X = c.x - x, Y = c.y - y, d = Math.hypot(X, Y) || 1, ux = X / d, uy = Y / d, pull = 12 * Math.sin(g * Math.PI / 2), m = lerp(-pull, d + (out > 0 ? 70 + 420 * out : 0), fl), L2 = out > 0 ? 3 : lerp(l, 15 + 26 * fl, g); if (out > 0.16 && hash2(i, 2, 8) < out * 3) continue; const px = out > 0 ? c.x + ux * (14 + 46 * easeOut(Math.min(1, out * 3)) * (0.3 + D.k)) : x + ux * m, py = out > 0 ? c.y + uy * (10 + 24 * easeOut(Math.min(1, out * 3)) * (0.3 + D.k)) + 260 * out * out : y + uy * m, vx = lerp(0, ux, g), vy = lerp(1, uy, g), w = Math.hypot(vx, vy) || 1; if (fl > 0.3 && saiOver({ x: c.x, y: c.y }, px, py)) continue;
      for (let j = 0; j < L2; j++) saiPx(q, px - vx / w * j, py - vy / w * j, j < 3 ? '#ffffff' : asoHot(0.8 + j / L2 * 4, i % 2 === 0), j < 2 && g > 0.5 ? 2 : 1, 1); continue; }
    q.globalAlpha = al; for (let j = 0; j < l; j++) saiPx(q, x, y + j, j > l - 3 ? '#ffffff' : j > l * 0.5 ? '#a8b4e8' : '#5a64a0'); q.globalAlpha = 1;
  }
};
FX_KINDS.asoHop = (q, e, u, dt, t) => {          // the light, one chain of it
  const T = saiDT(e, dt), C = e.C, n = C.P.length - 1; let j = 0; while (j < n && T >= C.t[j + 1]) j++;
  for (let i = 1; i <= Math.min(n, j + 1); i++) { const A = C.P[i - 1], B = C.P[i], k = saiU(T, C.t[i - 1], Math.min(C.t[i], C.t[i - 1] + 0.11)), age = T - C.t[i - 1]; if (age < 0 || age > 0.6) continue; const X = B.x - A.x, Y = B.y - A.y, d = Math.ceil(Math.hypot(X, Y)), die = saiU(age, 0.12, 0.6); for (let m = 0; m < d * k; m++) { if (hash2(m, i, 9) < die) continue; const f = m / d, o = 5 * Math.sin(f * Math.PI) * (i % 2 ? 1 : -1); saiPx(q, A.x + X * f, A.y + Y * f + o, asoHot(0.4 + die * 4 + (1 - f) * 0.8, false), die < 0.2 ? 2 : 1, die < 0.2 ? 2 : 1); } }
  for (let i = 0; i < n; i++) { const g = T - C.t[i], P = C.P[i]; if (g < 0 || g > 0.5) { if (g < 0) { for (let m = 0; m < 10; m++) saiPx(q, P.x, P.y - 10 + m, m > 7 ? '#ffffff' : '#a8b4e8'); } continue; } saiStar(q, P.x, P.y, 15 * (1 - g / 0.5), 0); for (let m = 0; m < 10; m++) { const b = m / 10 * TAU + i, r = 4 + 26 * easeOut(g / 0.5); saiPx(q, P.x + Math.cos(b) * r, P.y + Math.sin(b) * r * 0.7 + 30 * g * g, asoHot(1 + g * 8, false), g < 0.2 ? 2 : 1); } }
  if (j < n) { const k = saiU(T, C.t[j], C.t[j + 1]), A = C.P[j]; saiStar(q, A.x, A.y, 9 + 3 * Math.sin(t * 30), 0); }
};
ASO_ACTS.asoDrop = {
  fx(c) {
    const { a, due, dir, play, live, light, shake, sd, B, at, u } = c, N = a.saiN, one = B.filter(b => !b.def.grp), all = B.filter(b => b.def.grp);
    if (due('r', at(0.2))) { Fx.kind('asoHung', { a, N, t0: at(0.2), life: 99 }); play('saiWater' in SOUNDS ? 'saiWater' : 'saiStill', at(0.2), { dur: 1 }); } if (due('st', at(1.24))) { play('asoTouch', at(1.24)); play('saiStill', at(1.3), { dur: N - at(1.3) }); light(u.x + dir * 25, u.y - 74, 90, at(1.24), 0.5, 0.4); }
    one.forEach((b, i) => { const C = live(b.i) && asoChain(a, b.i); if (!C) return; const L = b.L; if (due('k' + i, C.t[0])) Fx.kind('asoHop', { a, C, t0: C.t[0], life: L + 0.7 - C.t[0] }); C.t.forEach((z, j) => { if (j < C.P.length - 1 && due('n' + i + '_' + j, z)) { play('saiBell', z, { i: j, soft: j < 5 }); light(C.P[j].x, C.P[j].y, 54, z, 0.2, 0.4); } });
      if (due('h' + i, L)) { const p = C.P[C.P.length - 2], an = Math.atan2(C.c.y - p.y, C.c.x - p.x) / D2R; Fx.kind('asoTearHit', { x: C.c.x, y: C.c.y, an, R: 54, n: 34, t0: L, life: 0.5, seed: sd(i) }); Fx.kind('asoTearHit', { x: C.c.x, y: C.c.y, an: an + 90, R: 30, n: 0, t0: L, life: 0.36, seed: sd(i + 4) }); light(C.c.x, C.c.y, 120, L, 0.26, 0.7); shake(L, 3 + i * 0.5, 0.18); play('saiCutS', L, { i }); } });
    if (all.length && live(all[0].i)) {
      if (due('go', N - 1)) { play('saiHush', N - 1, { dur: 0.8 }); play('asoRise', N - 0.9, { dur: 0.85, low: true }); }
      if (due('hN', N)) { all.forEach((b, i) => { const h = asoHit(b); if (!h) return; for (let j = 0; j < 2; j++) Fx.kind('asoTearHit', { x: h.x + j * 5, y: h.y, an: 98 + i * 9 + j * 10, R: j ? 52 : 92, his: j === 1, n: 34, t0: N + j * 0.03, life: 0.55, seed: sd(i * 5 + j) }); light(h.x, h.y, 140, N, 0.34, 0.6); for (const d of [-1, 1]) Fx.dust({ x: h.x, y: h.fy, dir: d, n: 4, t0: N }); }); shake(N, 8, 0.46); play('saiCutS', N, { big: true }); play('shrCut', N, { big: true }); play('saiDrop', N + 0.05, { low: true }); }
    }
  },
  cam(s, f, c) { return f(c.win(s, 0.4, c.E + 0.3, 0.7, 0.6), 320, 182, 1.03); }, dark: (s, c) => 0.56 * c.win(s, 0.3, c.E + 0.1, 0.7, 0.5),
};

// ================================================================ HALF MOON: the two of them, apart
// each one's road: [time, x, y, how it gets there]. He goes round the back of everybody to the far side; she keeps to this one; and they change over with every cut
function asoRoads(a) { const R = asoRoads0(a); if (!asoRun(a)) return R; if (a.asoRdC) return a.asoRdC;          // (nobody left to cut: both of them turn round and come home)
  const u = a.actor, l = asoLast(a), C = l + 0.16, Z = l + 0.9, f = (K, s) => { const P = asoRoadAt(K, C); return K.filter(q => q[0] < C).concat([[C, P.x, P.y, 'lin'], [Z, u.x + R.d * s, u.y, 'io']]); }; return (a.asoRdC = { him: f(R.him, 3), her: f(R.her, -3), N: 0, end: Z, T0: R.T0, d: R.d, Z: null });
}
function asoRoads0(a) {
  if (a.asoRd) return a.asoRd; const u = a.actor, B = a.blows, d = View.dirOf(u), T0 = a.t0 + 0.84, far = 320 + d * 296, near = u.x, L = B.map(b => b.L), H = B.map(b => asoHit(b)), R = [[], []], cl = x => clamp(x, 16, 622), P = [[T0, u.x + d * 14, u.y], [T0, u.x - d * 14, u.y]];
  const him = [P[0], [T0 + 0.28, u.x + d * 34, u.y, 'in']], her = [P[1], [T0 + 0.5, u.x + d * 10, u.y, 'io']]; let hs = -1, ss = 1;          // (which side each is on: -1 the far one)
  const pass = (K, b, i, side) => { const w = b.tgt, e = d * -side, gx = w.x + d * -side * 76, from = cl(w.x - e * 118), to = cl(w.x + e * 96); K.push([L[i] - 0.36, from, w.y, 'out'], [L[i] - 0.24, from, w.y, 'lin'], [L[i], w.x - e * 24, w.y, 'in'], [L[i] + 0.14, to, w.y, 'out']); return -side; };
  if (B[0]) { const w = B[0].tgt; him.push([L[0] - 0.62, cl(w.x + d * 60), w.y - 34, 'lin']); hs = pass(him, B[0], 0, -1); } if (B[1]) ss = pass(her, B[1], 1, 1); if (B[2]) hs = pass(him, B[2], 2, hs); if (B[3]) ss = pass(her, B[3], 3, ss);
  const N = L[4], Z = B[4] && B[4].tgt; if (Z) { const o = cl(Z.x + d * 150), i = cl(Z.x - d * 150); him.push([N - 1.25, o, Z.y, 'io'], [N - 0.2, o + d * 6, Z.y, 'lin'], [N, Z.x + d * 20, Z.y, 'in'], [N + 0.13, cl(Z.x - d * 92), Z.y, 'out'], [N + 0.45, cl(Z.x - d * 104), Z.y, 'lin']); her.push([N - 1.1, i, Z.y, 'io'], [N - 0.2, i - d * 6, Z.y, 'lin'], [N, Z.x - d * 20, Z.y, 'in'], [N + 0.13, cl(Z.x + d * 92), Z.y, 'out'], [N + 0.45, cl(Z.x + d * 104), Z.y, 'lin']); }
  const end = (N || L[L.length - 1]) + 1.0; him.push([end, u.x + d * 3, u.y, 'io']); her.push([end, u.x - d * 3, u.y, 'io']); const f = K => K.filter(Boolean).sort((p, q) => p[0] - q[0]); return (a.asoRd = { him: f(him), her: f(her), N, end, T0, d, Z });
}
const asoRoadAt = (K, T) => { if (T <= K[0][0]) return { x: K[0][1], y: K[0][2] }; let i = 1; while (i < K.length - 1 && T > K[i][0]) i++; const A = K[i - 1], B = K[i], k = saiU(T, A[0], B[0]), e = B[3] === 'in' ? Math.pow(k, 2) : B[3] === 'out' ? easeOut(k) : B[3] === 'io' ? smooth(k) : k; return { x: lerp(A[1], B[1], e), y: lerp(A[2], B[2], e) }; };
const ASO_HIM = { run: Object.assign({}, SHR_POSES.loA, { drop: 8 }), g: SHR_POSES.twDG, k: SHR_POSES.twDK, f: SHR_POSES.twDF, e: SHR_POSES.twDE, st: Object.assign({}, SHR_POSES.twO) };
const ASO_HER = (() => { const A = o => Object.assign({}, SAI_POSES.idle, o); return { run: A({ lean: 14, tip: -8, drop: 7, ff: 15, fb: -20, fby: 8, cl: 15, rHx: -22, rHy: -42, ra: 170, lHx: -8, lHy: -52, la: 160, mx: -20, my: -44, mo: 190 }), g: A({ lean: -8, tip: -8, drop: 8, ff: 14, fb: -13, cl: -5, lHx: -14, lHy: -68, la: -130, rHx: -16, rHy: -44, mx: -20, my: -66, mo: 230 }), k: A({ lean: 15, tip: 4, drop: 10, ff: 20, fb: -19, cl: 10, lHx: 26, lHy: -50, la: 10, rHx: -20, rHy: -50, ra: 200, mx: 26, my: -46, mo: 60 }), f: A({ lean: 18, tip: 12, drop: 13, ff: 21, fb: -20, cl: 16, lHx: 18, lHy: -32, la: 50, rHx: -22, rHy: -56, ra: 210, mx: 18, my: -26, mo: -40 }), st: A({ lean: 2, tip: -6, drop: 4, cl: 8, lHx: 10, lHy: -70, la: -70, mx: 4, my: -84, mo: 270 }) }; })();
const asoPairDraw = which => (q, e, u, dt, t) => {
  const a = e.a, T = saiDT(e, dt), R = asoRoads(a), his = which === 'him', K = R[which], S = his ? ASO_HIM : ASO_HER, N = R.N; if (T > R.end + 0.02) return; const P = asoRoadAt(K, T), O = asoRoadAt(K, T - 0.03), vx = (P.x - O.x) / 0.03, B = a.blows.filter((b, i) => (i === 4 || (i % 2 === 0) === his) && !(asoRun(a) && i >= a.bi)).map(b => b.L), l = B.find(L => T < L + 0.5), s = l == null ? 9 : T - l;
  let p; const mix = (A, Z, k) => asoMixP(A, Z, clamp(k, 0, 1)); if (s > -0.42 && s < 0.5) p = s < -0.2 ? mix(S.run, S.g, (s + 0.42) / 0.2) : s < -0.06 ? S.g : s < 0.03 ? mix(S.g, S.k, (s + 0.06) / 0.05) : s < 0.16 ? mix(S.k, S.f, (s - 0.03) / 0.08) : mix(S.f, S.run, (s - 0.2) / 0.24); else p = mix(S.st, S.run, Math.abs(vx) / 130); p = Object.assign({}, p, { adv: 0, bk: 0 });
  if (N && T > N - 1.1 && T < N - 0.24) p = mix(S.st, S.g, saiS(T, N - 0.5, N - 0.24)); if (T > R.end - 0.4) p = Object.assign({}, mix(p, his ? ASO_HE.st : ASO_SHE.st, saiS(T, R.end - 0.4, R.end))); const Z = l != null && a.blows.find(b => b.L === l), tx = Z && Z.tgt ? Z.tgt.x : a.actor.x, left = Math.abs(vx) > 40 ? vx < 0 : s < 0 ? tx < P.x : e.left; e.left = left;
  // (what it leaves in the air behind it: threads of it, and its own shape going out)
  if (Math.abs(vx) > 160) for (let i = 0; i < 9; i++) { const h = 8 + i * 7.5, w = Math.min(120, Math.abs(vx) * 0.13) * (0.5 + 0.5 * hash2(i, Math.floor(T * 24), his ? 1 : 2)); for (let j = 4; j < w; j += 1) { if (hash2(i, j, 3) < j / w * 0.6) continue; saiPx(q, P.x - Math.sign(vx) * j, P.y - h + 2 * Math.sin(j * 0.1 + i), asoHot(1 + j / w * 4, his), 1, i % 4 === 1 && j < w * 0.4 ? 2 : 1); } }
  const E = e.E; if (Math.abs(vx) > 260) for (const m of [2, 1]) { const G = asoRoadAt(K, T - m * 0.045); sprDrawGhost(q, E, his ? 'shroud' : 'saint', G, left, 0.2 * (3 - m), his); } asoPup(q, E, his ? 'shroud' : 'saint', p, Math.round(P.x), Math.round(P.y), left, t, {});
};
// (the last drawing of it, again, a little further back)
function sprDrawGhost(q, E, kind, G, flip, al, his) { const v = E[kind]; if (v && v.st && v.st.w) sprDraw(q, v.st, Math.round(G.x), Math.round(G.y), { flip, alpha: al }); }
FX_KINDS.asoHim = asoPairDraw('him'); FX_KINDS.asoHer = asoPairDraw('her'); FX_FLOOR.add('asoHer'); FX_FLOOR.add('asoHim');          // (both behind whoever they cut)
// the sky behind the last of it: half a moon to each of them, shutting as they come
FX_KINDS.asoTwin = (q, e, u, dt, t) => {
  if (asoRun(e.a)) return; const T = saiDT(e, dt), N = e.N, k = saiS(T, N - 1.3, N - 0.8), g = T < N ? lerp(230, 96, saiS(T, N - 1.3, N - 0.2)) * (1 - Math.pow(saiU(T, N - 0.2, N), 2)) : 0, al = k * (1 - saiS(T, N + 0.35, N + 0.8)); if (al <= 0) return; if (!e.x) { const h = asoHit(e.a.blows[4]); if (!h) return; e.x = clamp(h.x, 120, 520); e.y = h.fy - 64; } q.save(); q.globalAlpha = al; const b = T > N ? Math.max(0, 1 - (T - N) / 0.5) : 0; if (b) asoCorona(q, e.x, e.y, 108, 1.3 * b, t); asoHalves(q, e.x, e.y, 108, g, e.d < 0 ? 180 : 0, t, { R: 108, sh: 0.8, dim: 0.3 }); q.restore();
}; FX_FLOOR.add('asoTwin');
ASO_ACTS.asoHalf = {
  fx(c) {
    const { a, due, dir, play, live, light, shake, sd, B, at, u } = c, R = asoRoads(a), T0 = R.T0, N = R.N;
    if (due('in', at(0.1))) { play('asoHeart', at(0.2)); play('asoNear', at(0.1), { dur: 0.7 }); }
    if (due('go', T0 - 0.02)) { const T = T0 - 0.02; a.asoE = {}; if (N) Fx.kind('asoTwin', { a, d: dir, N, t0: T, life: N + 1 - T }); for (const k of ['asoHer', 'asoHim']) Fx.kind(k, { a, E: a.asoE, t0: T, life: R.end + 0.4 - T, left: dir < 0 === (k === 'asoHim') }); Fx.kind('asoBurst', { x: u.x, y: u.y - 60, R: 130, t0: T, life: 0.5, seed: sd(1), thin: true }); Fx.kind('asoTearHit', { x: u.x, y: u.y - 54, an: 90, R: 110, n: 30, t0: T, life: 0.5, seed: sd(2) }); Fx.kind('asoSpill', { x: u.x, y: u.y + 2, t0: T, life: 1 }); light(u.x, u.y - 50, 170, T, 0.5, 0.5); shake(T, 5, 0.3); play('shrCut', T, { big: true }); play('asoTouch', T); }
    B.forEach((b, i) => {
      const L = b.L, h = asoHit(b); if (!live(i) || !h) return; const his = i % 2 === 0; if (i < 4) {
        const K = his ? R.him : R.her, v = Math.sign(asoRoadAt(K, L + 0.05).x - asoRoadAt(K, L - 0.05).x) || 1; if (due('w' + i, L - 0.22)) play(his ? 'shrRush' : 'saiWhoom', L - 0.22, { i });
        if (due('h' + i, L)) { if (his) { Fx.kind('asoTearHit', { x: h.x, y: h.y, an: v > 0 ? 28 : 152, R: 64, his: true, n: 30, t0: L, life: 0.48, seed: sd(i) }); play('shrCut', L, { i }); } else { Fx.kind('saiCut', { x: h.x - v * 8, y: h.y - 2, R: 50, w: 0.3, open: v > 0 ? 170 : 10, an: v > 0 ? 0.1 : Math.PI - 0.1, n: 28, t0: L, life: 0.48, seed: sd(i) }); play('saiCutS', L, { i: i >> 1 }); } light(h.x, h.y, 120, L, 0.26, 0.6, his); shake(L, 3.4 + i * 0.4, 0.2); for (let j = 0; j < 4; j++) Fx.dust({ x: h.x + v * j * 18, y: h.fy, dir: -v, n: 3, t0: L + j * 0.02 }); }
      } else {
        if (due('tw', L - 1.3)) { play('asoRise', L - 1.2, { dur: 1 }); play('saiHush', L - 0.5, { dur: 0.3 }); }
        if (due('h4', L)) { for (const s of [0, 1]) Fx.kind('asoTearHit', { x: h.x, y: h.y, an: s ? 32 : 148, R: 120, his: !!s, n: 34, t0: L + s * 0.02, life: 0.7, seed: sd(20 + s) }); Fx.kind('saiCut', { x: h.x, y: h.y, R: 66, w: 0.22, open: 180, n: 20, t0: L + 0.03, life: 0.6, seed: sd(24) }); Fx.kind('asoBurst', { x: h.x, y: h.y, R: 210, t0: L + 0.05, life: 0.7, seed: sd(25), thin: true }); Fx.kind('asoSpill', { x: h.x, y: h.fy + 2, t0: L, life: 1.2 }); light(h.x, h.y, 200, L, 0.4, 0.28); shake(L, 10, 0.6); play('asoSlam', L); play('shrCut', L, { big: true }); play('saiCutS', L, { big: true }); for (const d of [-1, 1]) for (let j = 0; j < 6; j++) Fx.dust({ x: h.x + d * j * 16, y: h.fy, dir: d, n: 5, t0: L + j * 0.03 }); }
      }
    });
    const Z = a.done ? (asoRun(a) ? asoLast(a) + 0.9 : R.end) : 1e9; if (due('cl', Z)) { Fx.kind('asoBurst', { x: u.x + dir, y: u.y - 62, R: 120, t0: Z, life: 0.5, seed: sd(30), thin: true }); light(u.x, u.y - 60, 160, Z, 0.4, 0.5); play('saiShutS', Z); play('shrBeat', Z, { soft: true }); shake(Z, 4, 0.3); }
  },
  cam(s, f, c) { const Z = c.a.blows[4] && c.a.blows[4].tgt, z = saiS(s, c.E - 1.2, c.E - 0.2) * (1 - saiS(s, c.E + 0.3, c.E + 0.9)); return f(c.win(s, 0.2, c.E + 0.8, 0.6, 0.7), lerp(320, Z ? Z.x : 320, z * 0.7), lerp(184, Z ? Z.y - 56 : 184, z * 0.8), 1 + 0.42 * z); }, dark: (s, c) => 0.26 * c.win(s, 0.3, c.E + 0.3, 0.5, 0.5),
};

// ================================================================ NOT YET: the one still standing gives the other its hand
FX_KINDS.asoGive = (q, e, u, dt, t) => { const v = View.of(e.a.actor); if (!v) return; const T = saiDT(e, dt), k = saiS(T, e.t0, e.L), his = e.s === 0, w = v.u.asoWide, A = { x: v.x, y: v.u.y - (w ? 80 : 54) }, d = View.dirOf(v.u) * (his ? -1 : 1); for (let i = 0; i < 90; i++) { const z = j => hash2(i, j, 31), f = saiU(T, e.t0 + z(1) * (e.L - e.t0 - 0.4), e.t0 + z(1) * (e.L - e.t0 - 0.4) + 0.5); if (f <= 0 || f >= 1) continue; const a = z(2) * TAU, r = 70 * (1 - f) * (0.6 + z(3)), x = A.x + d * 26 * k + Math.cos(a + f * 2) * r, y = A.y + Math.sin(a + f * 2) * r; for (let j = 0; j < 4; j++) saiPx(q, x + Math.cos(a + f * 2) * j * 2, y + Math.sin(a + f * 2) * j * 2, asoHot((1 - f) * 3.4 + j * 0.6, his), j ? 1 : 2); } };
ASO_ACTS.asoBack = {
  fx(c) { const { a, due, dir, play, light, shake, sd, at, u } = c, s = u.aso ? u.aso.dn : 1, w = u.asoWide, y = u.y - (w ? 84 : 58), L = at(2.28); if (due('g', at(0.5))) { a.asoS = s; Fx.kind('asoGive', { a, s, L, t0: at(0.5), life: 2.2 }); play('asoHeart', at(0.5)); play('asoRise', at(0.9), { dur: 1.3, low: true }); play('asoHeart', at(1.4), { big: true, i: 1 }); } if (due('b', L)) { Fx.kind('asoBurst', { x: u.x, y, R: 180, t0: L, life: 0.7, seed: sd(1), thin: true }); Fx.kind('asoSpill', { x: u.x, y: u.y + 2, t0: L, life: 1.2 }); light(u.x, y, 200, L, 0.6, 0.5, a.asoS === 0); shake(L, 6, 0.4); play('asoTouch', L); play(a.asoS ? 'saiMoonUp' : 'shrOpenW', L); } },
  cam(s, f, c) { const u = c.a.actor; return f(c.win(s, 0.2, 2.7, 0.8, 0.7), u.x + c.d * 10, u.y - 62, 1.6); }, dark: (s, c) => 0.55 * c.win(s, 0.3, 2.3, 0.6, 0.5),
};

// ================================================================ all of it plugged in
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), A = ART.asone, fx0 = A.actFx, cam0 = A.cineCam, ctx = (a, V) => ({ a, win, d: V.dirOf(a.actor), E: a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 2 });
  A.actFx = function (V, a, t, due, dir) {
    const X = ASO_ACTS[a.id]; if (!X) return fx0.apply(this, arguments); const v = V.of(a.actor); if (!v || !v.p) return;
    X.fx({ V, a, t, due, dir, u: a.actor, v, B: a.blows, at: s => a.t0 + s, live: i => !(a.done && i >= a.bi), play: (n, T, o) => Sfx.play(n, T - t, o), sd: k => Math.floor(a.t0 * 31 + k * 13) & 127, shake(t0, amp, len = 0.2) { V.shake = { t0, amp, dir, len }; }, light(x, y, r, t0, life, al = 0.5, his) { V.lights.push({ x, y, r: r * 0.62, col: his ? SHR_LT : SAI_LT, a: al * 0.42, t0, life }); } });
  };
  A.cineCam = function (V, a, t, c) { const X = ASO_ACTS[a.id]; if (!X) return cam0.apply(this, arguments); if (!X.cam || Settings.motion === 'reduced') return null; const f = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }); return X.cam(V.dispTime(a, t) - a.t0, f, ctx(a, V)); };
  A.cineDark = function (V, a, t) { const X = ASO_ACTS[a.id]; return X && X.dark ? X.dark(V.dispTime(a, t) - a.t0, ctx(a, V)) : 0; };
  // (where somebody is who has been moved by it)
  const act = () => { const a = View.F && View.F.act; return a && asoIs(a.actor) && ASO_ACTS[a.id] && ASO_ACTS[a.id].at ? a : null; }, moved = (v, t) => { const a = act(); return a ? ASO_ACTS[a.id].at(v, View.dispTime(a, t), a) : null; };
  const hook = () => { if (View.posHook && View.posHook.aso) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || moved(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.aso = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  const g0 = View.tagOf; View.tagOf = function (v, t) { if (v.u.aso) { const x = v.x; v.x = x + this.dirOf(v.u) * 26; const r = g0.apply(this, arguments); v.x = x; return r; } const m = v.p && act() && v.u.side === 'hero' ? moved(v, t) : null; if (m && m.roll) { v.p.roll = m.roll * this.dirOf(v.u) * -1; v.p.piv = 18; } return g0.apply(this, arguments); };
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.target, v = u && act() === a ? this.of(u) : null, l = act() === a && a.bi ? a.blows[a.bi - 1] : null, T = this.dispTime(a, this.F.t), o = v && ASO_ACTS[a.id].at(v, l && T - l.L < 0.4 ? Math.min(T, l.L) : T, a); return o ? { x: c.x + o.x - u.x, y: c.y - o.up + o.y - u.y } : c; };
}

// ---------------------------------------------------------------- which side of it is turned to you: how it stands, and what lights it
// v.asoK 0 his .. 1 hers, and v.asoL what is left of each of them (1, or 0 when down): they get there over a moment
function asoFaceOf(v, t) {
  const u = v.u, A = u.aso; if (!A) return { k: 0.5, L: [1, 1] }; const s = asoNow(u), S = v.asoF || (v.asoF = { k: s, L: [A.dn === 0 ? 0 : 1, A.dn === 1 ? 0 : 1], t }), dt = clamp(t - S.t, 0, 0.1); S.t = t; const go = (x, z, r) => (Math.abs(z - x) < r * dt ? z : x + Math.sign(z - x) * r * dt); S.k = go(S.k, s, 2.2); for (const i of [0, 1]) S.L[i] = go(S.L[i], A.dn === i ? 0 : 1, 1.6); return S;
}
function asoState(v, p, t, a) {
  if (p.bo < 0.5 && p.mn < 0.5 && p.wg < -0.5) return; const S = asoFaceOf(v, t), idle = !a, k = smooth(S.k), h = idle ? 1 : 0.35; if (v.fallT != null && t >= v.fallT) return; if (View.F && View.F.arrive && View.F.arrive[v.u.id] != null && t < View.F.arrive[v.u.id] + ASF.end) return;
  if (p.fm < 0.5) {          // his: the wing open, the sword up, her moon a thin line behind. Hers: the moon full round and bright, the sword's point down, the wing shut
    const his = (1 - k) * h; if (idle) { p.wg += 0.62 * his; p.wf += 0.12 * his; p.pa -= 22 * his; p.lHy -= 5 * his; p.sp += 0.1 * his; p.lean += 2 * his; p.mt -= 0.09 * his; p.mq += 0.045 * his; p.mr -= 4 * his; const her = k * h; p.mt += 0.06 * her; p.mq -= 0.01 * her; p.pa += 24 * her; p.lHy += 3 * her; p.lean -= 2 * her; p.tip -= 4 * her; }
  } else if (idle) { const his = 1 - k; p.wg += 0.5 * his; p.bg += 0.5 * k; p.wf += 0.1 * his; p.bf += 0.12 * k; p.lean += 2 * his - 2 * k; p.hr += 3 * his; }
  // (one of them is down: that half of it hangs)
  const dh = 1 - S.L[0], dm = 1 - S.L[1]; if (dh > 0) { p.wg = lerp(p.wg, p.fm > 0.5 ? 0.12 : 0, dh); p.wf -= 0.7 * dh; p.wlo = Math.max(p.wlo, 0.55 * dh); if (p.fm > 0.5) { p.hr *= 1 - 0.3 * dh; p.ht += 60 * dh; } else p.ln = Math.max(0, Math.round(p.ln - 3 * dh)); }
  if (dm > 0) { p.bg = lerp(p.bg, 0, dm); p.bf -= 0.6 * dm; p.bt = Math.max(p.bt, 0.75 * dm); if (p.fm < 0.5) { p.mt = lerp(p.mt, 0.04, dm); p.mq = lerp(p.mq, 0.995, dm); p.mo += 60 * dm; } }
}
{
  const A = ART.asone, g0 = A.glowOf, s0 = A.state; A.glowOf = function (v, t, out) { const n = out.length; g0.apply(this, arguments); if (out.length > n && v.u.aso) { const S = asoFaceOf(v, t); out[n].col = [255, Math.round(lerp(150, 226, S.k)), Math.round(lerp(176, 180, S.k))]; out[n].a *= 0.9 + 0.7 * (asoNow(v.u) ? S.L[1] : S.L[0]); } };
  A.state = function (v, p, t, a) { const r = s0.apply(this, arguments); if (p.bo < 0.5) v.shK = 0; return r; };
  // (a break takes a unit's stance away, and it would have stood there closed again)
  const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.asoWide && c.stance === v.art.rest) c.stance = 'two'; return c; };
  // it turns round; one of them falls; one of them gets up
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e); if (e.type !== 'asoSide' || !this.F) return r; const t = this.F.t, v = this.of(e.unit); if (!v) return r; const u = v.u, d = this.dirOf(u), w = u.asoWide, his = e.side === 0, y = u.y - (w ? 84 : 60);
    if (e.how === 'turn' || e.how === 'back') { Sfx.play(his ? 'shrOpenW' : 'saiTurn', 0.1); Sfx.play(his ? 'shrClack' : 'saiBell', 0.34, { i: 2 }); Fx.kind(his ? 'shrGlint' : 'saiGlint', { x: u.x + d * (his ? 34 : 14), y: y - (his ? -4 : 46), r: 15, t0: t + 0.34, life: 0.34 }); asoLt(this, u.x, y, 110, t + 0.1, 0.5, 0.2, his); }
    if (e.how === 'out') { const x = u.x + (his ? 1 : -1) * d * 20; Sfx.play(his ? 'saiBreakS' in SOUNDS ? 'saiBreakS' : 'saiShutS' : 'shrFall', 0, { i: 0 }); Sfx.play('asoLand', 0.05); this.shake = { t0: t, amp: 7, dir: d, len: 0.5 }; Fx.kind('asoShards', { x: u.x, y, R: 40, n: 46, t0: t, life: 1.3, seed: 44 }); Fx.kind('asoBurst', { x: u.x, y, R: 120, t0: t, life: 0.6, seed: 45, thin: true }); Fx.kind(his ? 'saiMotes' : 'shrMotes', { x, y, w: 90, h: 110, n: 80, sp: 80, up: -30, t0: t, life: 1.6, seed: 46 }); } return r;
  };
  // ---- its two bars, one for each of them (js/main.js draws a boss's bar: it asks this when there are two)
  // (an icon is seven by seven; main.js, where they're kept, loads after this file)
  const pal = { a: '#fffbea', b: '#ffe4b4', c: '#e0a860', r: '#ffd6e0', s: '#f58aa0', u: '#a43e66', n: '#3a1f5c', g: '#8a7480' }, add = () => {
    if (typeof STATUS_ART === 'undefined' || STATUS_ART.asoHim) return;
    STATUS_ART.asoHim = { pal, rows: ['......r', '.....rs', 'u...rs.', 'u..rs..', '.urs...', '.su....', 's..uu..'] }; STATUS_ART.asoHer = { pal, rows: ['..abb..', '.ab....', 'ab.....', 'ab.....', 'abb...b', '.abbbb.', '..bbc..'] };
    STATUS_ART.asoNoHim = { pal, rows: ['g.....r', '.g...rs', '..g.rs.', '...gs..', '..rsg..', '.rs..g.', 'rs....g'] }; STATUS_ART.asoNoHer = { pal, rows: ['g.abb.g', '.gb..g.', 'ab.gg..', 'ab.g...', 'abg.g.b', '.gbbbg.', 'g.bbc.g'] };
  };
  add(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', add);
}
function asoBars(bx, by, BW, u, v, t) {
  const A = u.aso, g = 6, W = (BW - g) / 2, now = asoNow(u), both = u.broken, L = v.asoBar || (v.asoBar = A.hp.slice()), dt = clamp(t - (v.asoBT || t), 0, 0.1); v.asoBT = t;
  for (const s of [0, 1]) {
    const x = bx + s * (W + g), on = both || now === s, dead = A.dn === s; if (L[s] < A.hp[s]) L[s] = A.hp[s]; else if (t > v.lagT) L[s] = Math.max(A.hp[s], L[s] - dt * A.max * 0.4); const col = s ? '#e8b468' : '#e0648a';
    uiBar(x, by, W, 5, A.hp[s] / A.max, on ? col : s ? '#7a5c3c' : '#74384e', L[s] / A.max); if (on && !dead) { const b = Math.floor(t * 3) % 2; uiBox(x - 1, by - 2, W + 1, 1, b ? '#fff6dc' : col); }          // (the one you can hurt: lit, with a line over it)
    if (dead) for (let i = 0; i < ASM.left; i++) { const on2 = i < A.left; uiBox(x + W / 2 - 12 + i * 9, by + 1, 6, 3, on2 ? '#fff6dc' : '#3a3038'); }          // (down: how many turns till it is back)
  }
}

// ================================================================ poses: the first form
Object.assign(ASO_POSES, (() => {
  const A = (...o) => Object.assign({}, ASO_BASE, ...o), P = {};
  // Through the Cut: the sword taken back over the shoulder, and down through nothing at all; drawn in, level; into the cut to the wrist. Then her moon pushed in after it
  P.ctG = A({ lean: -7, tip: -8, drop: 4, ff: 11, fb: -10, lHx: -4, lHy: -70, fa: -120, pa: -152, sp: -0.2, cl: -5, rHx: -14, rHy: -46, wg: 0.5, wf: 0.5 }); P.ctC = A({ lean: 11, tip: 10, drop: 9, ff: 17, fb: -15, lHx: 22, lHy: -38, fa: 50, pa: 66, sp: -0.2, cl: 9, rHx: -20, rHy: -44, ra: 150, wg: 0.7, wf: -0.5 });
  P.ctR = A({ lean: -8, tip: 4, drop: 7, ff: 12, fb: -14, lHx: -9, lHy: -50, fa: 0, pa: 2, sp: -0.36, cl: -4, rHx: 15, rHy: -54, ra: 0, rf: 0, wg: 0.5, wf: 0.3, gw: 1.6 }); P.ctT = A({ lean: 15, tip: 2, drop: 9, ff: 21, fb: -20, lHx: 34, lHy: -52, fa: 0, pa: 0, sp: -0.1, ln: 2, cl: 12, rHx: -22, rHy: -46, ra: 170, wg: 0.8, wf: -0.4, gw: 2 });
  P.ctM = A({ lean: -3, tip: 12, drop: 3, ff: 9, fb: -9, lHx: 2, lHy: -40, pa: 150, fa: 100, cl: -2, rHx: 10, rHy: -60, ra: -30, rf: 0, mx: 14, my: -62, mr: 46, mo: 190, gw: 1.6 }); P.ctP = A({ lean: 12, tip: 4, drop: 7, ff: 19, fb: -16, lHx: -6, lHy: -38, pa: 160, fa: 110, cl: 11, rHx: 27, rHy: -58, ra: 0, rf: 0, mn: 0, gw: 2 });
  // Come Closer: the steel hand held out, open; shut, and drawn in with his whole weight; the sword into it, up and through; the moon called back; the wing
  P.plO = A({ lean: 5, tip: 2, drop: 2, ff: 11, fb: -8, lHx: 28, lHy: -62, fa: -8, fg: 0, ln: 0, cl: 5, rHx: -14, rHy: -42, wg: 0.45, wf: 0.2, gw: 1.6 }); P.plF = A({ lean: -8, tip: 8, drop: 9, ff: 16, fb: -15, lHx: 12, lHy: -56, fa: -10, fg: 4.4, ln: 0, cl: -8, rHx: -20, rHy: -48, ra: 160, wg: 0.6, wf: 0.5, gw: 2 });
  P.plG = A({ lean: 4, tip: 8, drop: 13, ff: 15, fb: -15, lHx: -7, lHy: -34, fa: 100, pa: 128, sp: -0.3, cl: -5, rHx: 10, rHy: -48, ra: 20, wg: 0.6, wf: 0.6, gw: 2 }); P.plT = A({ lean: 8, tip: 4, drop: 10, ff: 17, fb: -16, lHx: 18, lHy: -32, fa: 50, pa: 58, sp: -0.3, cl: 2, wg: 0.6, wf: 0.1, gw: 2 }); P.plK = A({ lean: 8, tip: -4, drop: 6, ff: 18, fb: -16, lHx: 31, lHy: -52, fa: -20, pa: -24, sp: -0.3, cl: 8, rHx: -18, rHy: -44, wg: 0.6, wf: -0.3, gw: 2 }); P.plU = A({ lean: -2, tip: -14, drop: 1, ff: 16, fb: -12, lHx: 16, lHy: -82, fa: -80, pa: -80, sp: 0.1, cl: 12, rHx: -18, rHy: -42, wg: 0.6, wf: -0.4, mn: 0, gw: 2 });
  P.plH = A({ lean: 4, tip: 0, drop: 4, ff: 12, fb: -10, lHx: -2, lHy: -44, pa: 150, fa: 90, cl: 3, rHx: 25, rHy: -64, ra: -10, rf: 0.1, mn: 0, wg: 0.5, gw: 1.6 }); P.plC = A({ lean: -5, tip: 10, drop: 6, ff: 12, fb: -12, lHx: 0, lHy: -42, pa: 150, fa: 90, cl: -7, rHx: 2, rHy: -52, ra: 190, rf: 0.8, rs: -1, mn: 0, wg: 0.5, gw: 1.6 });
  P.plV = A({ lean: -10, tip: -6, drop: 9, ff: 13, fb: -15, lHx: 16, lHy: -60, fa: -20, fg: 2, ln: 0, cl: -8, rHx: -22, rHy: -56, ra: 190, wg: 1, wf: 1.25, wx: -4, gw: 2 }); P.plW = A({ lean: 15, tip: 6, drop: 11, ff: 21, fb: -19, lHx: 29, lHy: -50, fa: 10, fg: 0, ln: 0, cl: 12, rHx: -16, rHy: -40, wg: 1, wf: -1.1, wx: 8, gw: 2 }); P.plX = A({ lean: 18, tip: 12, drop: 13, ff: 22, fb: -20, lHx: 24, lHy: -36, fa: 40, fg: 1, ln: 0, cl: 17, rHx: -18, rHy: -42, wg: 0.9, wf: -1.5, wx: 10, gw: 1.4 });
  // Shut the Moon: both hands on it; pulled apart; and clapped to, three ways
  P.smU = A({ lean: -1, tip: 10, drop: 2, rHx: 4, rHy: -60, ra: -30, lHx: 13, lHy: -60, fa: -30, fg: 1, ln: 0, cl: 0, gw: 1.6 }); const of = { mn: 0, ln: 0, wlo: 0.85, fg: 0.6, gw: 2 }; P.smO = A(of, { rHx: -4, rHy: -62, ra: -100, lHx: 18, lHy: -62, fa: -60, cl: 6, tip: 0 }); P.smB = A(P.smU, { mr: 62 });
  P.smW = A(of, { lean: -3, tip: 2, drop: 3, ff: 10, fb: -9, rHx: -25, rHy: -62, ra: 190, rs: -1, lHx: 29, lHy: -64, fa: -20, cl: 3 }); P.smW2 = A(P.smW, { lean: -6, drop: 5, rHx: -28, lHx: 30, cl: -2 }); P.smC = A(of, { lean: 6, tip: 12, drop: 6, ff: 13, fb: -11, rHx: 10, rHy: -56, ra: 0, lHx: 17, lHy: -56, fa: 0, cl: 9 });
  P.smV = A(of, { lean: -2, tip: -8, drop: 4, ff: 10, fb: -10, rHx: -4, rHy: -88, ra: -90, lHx: 16, lHy: -36, fa: 70, cl: 2 }); P.smD = A(of, { lean: 7, tip: 14, drop: 9, ff: 14, fb: -12, rHx: 12, rHy: -60, ra: 60, lHx: 16, lHy: -52, fa: -30, cl: 9 });
  P.smX = A(of, { lean: -9, tip: -8, drop: 5, ff: 12, fb: -13, rHx: -24, rHy: -80, ra: 220, rs: -1, lHx: 27, lHy: -78, fa: -50, cl: -4 }); P.smN = A(of, { lean: 4, tip: 4, drop: 6, ff: 13, fb: -12, rHx: 2, rHy: -60, ra: 0, lHx: 23, lHy: -60, fa: 0, fg: 2, cl: 5 }); P.smE = A(of, { lean: 12, tip: 16, drop: 11, ff: 17, fb: -15, rHx: 14, rHy: -54, ra: 10, rf: 1, lHx: 20, lHy: -52, fa: 10, fg: 5, cl: 15 });
  // Drop by Drop: one finger, up; and it touches something
  P.drU = A({ lean: -1, tip: -6, drop: 0, rHx: 7, rHy: -82, ra: -84, rf: 0.8, lHx: 10, lHy: -38, pa: 100, fa: 80, cl: 1, gw: 1.6, mt: 0.26 }); P.drF = A({ lean: 4, tip: 2, drop: 2, ff: 11, fb: -8, rHx: 20, rHy: -74, ra: -8, rf: 0.8, lHx: 8, lHy: -38, pa: 104, fa: 80, cl: 4, gw: 1.8, mt: 0.26 });
  P.drH = A({ lean: -5, tip: -4, drop: 3, ff: 10, fb: -10, rHx: -10, rHy: -82, ra: -100, rf: 0, rs: -1, lHx: 8, lHy: -40, pa: 110, fa: 80, cl: -3, gw: 2, mt: 0.28 }); P.drC = A({ lean: 9, tip: 12, drop: 7, ff: 15, fb: -13, rHx: 24, rHy: -56, ra: 20, rf: 1, lHx: 2, lHy: -38, pa: 130, fa: 90, cl: 10, gw: 2, mt: 0.28 });
  // Half Moon: it folds over on itself, straightens, and there is nobody there; and shut again, with them in it
  P.hfA = A({ lean: 5, tip: 22, drop: 6, rHx: 8, rHy: -54, ra: 10, rf: 0.7, lHx: 15, lHy: -42, pa: 60, cl: -4, gw: 0.4 }); P.hfB = A({ lean: -4, tip: -10, drop: 0, rHx: -22, rHy: -64, ra: 190, rs: -1, lHx: 28, lHy: -66, fa: -20, pa: -40, cl: 8, gw: 2, mr: 74, wg: 0.6, wf: 0.6 }); P.hfO = A({ bo: 0, mn: 0, wg: -1, ln: 0 }); P.hfJ = A({ drop: 10, lean: 6, tip: 18, ff: 13, fb: -11, cl: -6, mr: 80, mo: 330, gw: 0.4, pa: 40, wg: 0.5, wf: 0.6 }); P.hfK = A({ drop: 8, lean: 4, tip: 14, ff: 12, fb: -10, cl: 5, pa: 30, gw: 2 });
  // Not Yet
  P.bkA = A({ lean: 6, tip: 22, drop: 10, ff: 12, fb: -12, rHx: 8, rHy: -46, ra: 20, rf: 0.6, lHx: 16, lHy: -44, fa: 160, fg: 3, ln: 0, cl: -3, gw: 0.4 }); P.bkB = A({ lean: 3, tip: 16, drop: 5, rHx: 12, rHy: -56, ra: 10, rf: 0.1, lHx: 19, lHy: -56, fa: 170, fg: 0.6, ln: 0, cl: 0, gw: 1 }); P.bkC = A({ lean: -5, tip: -10, drop: 0, rHx: -22, rHy: -64, ra: 190, rs: -1, lHx: 28, lHy: -66, fa: -20, fg: 0, pa: -30, cl: 10, gw: 2, wg: 0.7, wf: 0.5 }); return P;
})());
