'use strict';
// THE CLIMBER, moving (plan 72, section 2): where they and the pack are in every move, the ember that catches them, the soft ground, their
// panel, how they're found and how they fall, and the sounds. The rules and the timing: climber-moves.js. The body: climber.js.

const CL_G = ['#ffffff', '#eaffd0', '#d0ff94', '#8cec4c', '#3c9c30', '#1c5c2c'], CL_SAND = ['#a4706c', '#744850', '#4c2e3a', '#2c1a26'];
const clVis = () => { const F = View.F, u = F && F.units && F.units.find(clIs); return u ? View.of(u) : null; };
const clEase = (s, t0, d) => smooth(clamp((s - t0) / d, 0, 1)), clIn = (s, t0, d, k = 2) => Math.pow(clamp((s - t0) / d, 0, 1), k), clOutE = (s, t0, d, k = 2) => 1 - Math.pow(1 - clamp((s - t0) / d, 0, 1), k);
const clHop = h => k => 4 * h * k * (1 - k);

// ---------------------------------------------------------------- where they are: { x, up off the floor, gy down the field, fl }, s seconds into the move, w seconds after its last hit
const CL_REACH = { clWalk: 38, clStrap: 60, clBack: 42 };
function clWhere(v, a, s, w) {
  const H = { x: v.u.x, y: v.u.y }, id = a.id, go = CL_GO[id], home = (X, GY) => { const k = smooth(clamp((w - go.at - 0.06) / (go.dur - 0.06), 0, 1)); return { x: lerp(X, H.x, k), up: 0, gy: GY * (1 - k), fl: w > go.at + 0.02 && w < go.at + go.dur - 0.02 ? 0 : 1 }; };
  if (id === 'clWalk') {
    const { B, g, N } = a.clW, X = g.x + CL_REACH.clWalk, GY = g.y - H.y + 2, far = X + 36, D = CL_WK.dash; if (w > go.at) return home(X, GY); if (w >= 0) return { x: X + 3 * clOutE(w, 0.08, 0.2), up: 0, gy: GY };
    if (s < CL_WK.stop) { const n = 3 * clamp((s - 0.04) / (CL_WK.stop - 0.04), 0, 1), k = n / 3, q = n % 1; return { x: lerp(H.x, far, k), up: n > 0 && n < 3 ? clHop(13)(q) : 0, gy: GY * k }; }          // (three easy bounds)
    let i = B.findIndex(T => s < T); if (i < 0) i = B.length - 1; const T = B[i], n = N[i], dash = clIn(s, T - D, D, 1.7); if (!i) return { x: lerp(far + 5 * clEase(s, CL_WK.stop, 0.2), X, dash), up: 0, gy: GY };
    const out = n.air ? 34 : n.dig ? 40 : 28, k = clOutE(s, n.a0 - 0.02, n.a1 - n.a0 + (n.dig ? 0.2 : 0), n.dig ? 2.4 : 1.7), J = clamp((s - n.a0) / ((n.air ? T : n.a1) - n.a0), 0, 1); return { x: lerp(X + out * k, X, dash), up: clHop(n.air ? 30 : 7)(J), gy: GY };
  }
  if (id === 'clStrap') {
    const C = a.clT, g = C.g, X = g.x + CL_REACH.clStrap, GY = g.y - H.y + 2, E = g.x + 34, n = clStrap2(a), g2 = C.g2; if (w > go.at) return n ? home(g2.x + 34, g2.y - H.y + 2) : home(E, GY); if (s < CL_ST.stop) { const k = smooth(clamp(s / CL_ST.stop, 0, 1)); return { x: lerp(H.x, X, k), up: 0, gy: GY * k }; }
    if (s < C.up) { const f = clSwing(C, s); return { x: X + (s > CL_ST.off ? -4 * Math.cos(f.phi) : 0), up: 0, gy: GY }; }          // (leaning away from it as it comes round)
    if (s < C.T) { const k = (s - C.up) / (C.T - C.up); return { x: lerp(X - 4, E - 2, Math.pow(k, 1.3)), up: 4 * 34 * k * (1 - k) + 13 * k, gy: GY }; } const tug = w > 0.44 && w < 0.7 ? 1.3 * Math.sin(w * 60) : 0; if (!n || s < C.T + 0.1) return { x: E + tug, up: 13 * (1 - clIn(s, C.T, 0.13)), gy: GY }; const k = clamp((s - C.T - 0.1) / (CL_ST.on - 0.1), 0, 1); return { x: lerp(E, g2.x + 34, k) + tug, up: clHop(46)(k) + 13 * k * (1 - clIn(s, C.T2, 0.13)), gy: lerp(GY, g2.y - H.y + 2, k) };          // (Long Straps: it takes them with it)
  }
  if (id === 'clBack') {
    const C = a.clK, g = C.g, X = g.x + CL_REACH.clBack, GY = g.y - H.y + 2, sit = g.x + 33; if (w > go.at) return home(sit + 9, GY); if (w > 0) return { x: lerp(X, sit, clEase(w, 0.04, 0.3)) + 9 * clEase(w, 0.66, 0.2), up: 5 * Math.sin(Math.PI * clamp(w / 0.2, 0, 1)), gy: GY, fl: w > 0.7 ? 1 : 0 };
    if (C.quick) { const k = clIn(s, C.T - 0.42, 0.42, 1.5); return { x: lerp(H.x, X, k), up: 20 * Math.sin(Math.PI * Math.min(1, k * 1.02)), gy: GY * k }; }
    const run = q => clEase(q, 0.12, C.trip ? 0.9 : C.T - 0.06); let k = Math.pow(clamp((s - 0.12) / (C.T - 0.12), 0, 1), 1.2); if (C.trip) { const a0 = C.trip + 0.06, m = 0.4; k = s < a0 ? m * Math.pow((s - 0.12) / (a0 - 0.12), 1.2) : s < a0 + 0.36 ? m + 0.12 * clOutE(s, a0, 0.36) : m + 0.12 + (0.88 - m) * clIn(s, a0 + 0.36, C.T - a0 - 0.36, 1.4); k = Math.max(0, k || 0); } void run; return { x: lerp(H.x, X, k), up: 0, gy: GY * k };
  }
  if (id === 'clLeap') {
    const C = a.clL, [T0, T1, T2] = C.B, [g0, g1, g2] = C.W, Y = g => g.y - H.y + 1, S0 = g0.x + 62, hd = { x: g0.x + 4, up: 36 }, kk = { x: g1.x + 27, up: 11 }, top = { x: g2.x + 26, up: 112 }, dn = { x: g2.x + 21, up: 25 }, fl = g2.x + 50;
    if (a.done && a.bi < 3 && w >= 0) { const g = C.W[Math.max(0, a.bi - 1)], A = clWhere(v, a, a.lastL - a.t0 - 1e-4, -1) || { x: H.x, up: 0, gy: 0 }, k = clamp(w / 0.42, 0, 1); return w > go.at ? home(g.x + 50, Y(g)) : { x: lerp(A.x, g.x + 50, smooth(k)), up: A.up * (1 - k) + clHop(24)(k), gy: lerp(A.gy, Y(g), k) }; }          // (it ended early: whoever it was for is down)
    if (w > go.at) return home(fl, Y(g2)); if (w > 0.12) { const k = clamp((w - 0.12) / 0.38, 0, 1); return { x: lerp(dn.x, fl, k), up: dn.up * (1 - k) + clHop(20)(k), gy: Y(g2) }; }
    if (s < CL_LP.run) return null; if (s < CL_LP.leap) { const k = Math.pow((s - CL_LP.run) / (CL_LP.leap - CL_LP.run), 1.25); return { x: lerp(H.x, S0, k), up: 0, gy: Y(g0) * k }; }
    if (s < T0) { const k = (s - CL_LP.leap) / (T0 - CL_LP.leap); return { x: lerp(S0, hd.x, k), up: hd.up * k + clHop(24)(k), gy: Y(g0) }; }
    if (s < T1) { const k = clamp((s - T0 - 0.05) / (T1 - T0 - 0.05), 0, 1), h = 12 + 120 * Math.pow(T1 - T0, 2); return { x: lerp(hd.x, kk.x, k) + (g0 === g1 ? 26 * Math.sin(Math.PI * k) * (T1 - T0) : 0), up: lerp(hd.up, kk.up, k) + clHop(h)(k), gy: lerp(Y(g0), Y(g1), smooth(k)) }; }
    if (s < C.grab) { const k = clOutE(s, T1 + 0.05, C.grab - T1 - 0.05, 1.7); return { x: lerp(kk.x, top.x, k), up: lerp(kk.up, top.up, k), gy: lerp(Y(g1), Y(g2), smooth(k)) }; }
    const F = T2 - 0.26; if (s < F) { const d = s - C.grab, D = F - C.grab; return { x: top.x + 1.5 * Math.sin(d * 9), up: top.up + 7 * Math.sin(Math.PI * clamp(d / D, 0, 1)), gy: Y(g2) }; } const k = clIn(s, F, 0.26, 1.8); return { x: lerp(top.x, dn.x, k), up: lerp(top.up, dn.up, k), gy: Y(g2) };
  }
  if (id === 'clCarry') {
    const C = a.clC, B = C.B, W = C.W, Y = g => g.y - H.y + 1, ON = 37, last = W[a.done ? clamp(a.bi - 1, 0, W.length - 1) : W.length - 1], fl = last.x + 40; if (w > go.at) return home(fl, Y(last)); if (w > 0.1) { const k = clamp((w - 0.1) / 0.3, 0, 1); return { x: lerp(last.x + 3, fl, k), up: ON * (1 - k) + clHop(14)(k), gy: Y(last) }; }
    if (s < 0.44) return { x: H.x + 8 * clIn(s, 0.12, 0.3), up: 0, gy: 0 };
    let i = B.findIndex(T => s < T); if (i < 0) return { x: last.x + 3, up: ON, gy: Y(last) }; const T = B[i], g = W[i], HI = i ? ON + clamp(115 * (T - B[i - 1]), 40, 91) : 128, t0 = i ? B[i - 1] + 0.09 : 0.56, A = i ? { x: W[i - 1].x + 3, up: ON, gy: Y(W[i - 1]) } : { x: H.x + 8, up: 9, gy: 0 }, L = T - CL_CM.let + CL_CM.gap;
    if (s < t0) return i ? A : { x: H.x + 8, up: 9 * clOutE(s, 0.44, 0.12), gy: 0 }; if (s < L) { const D = L - 0.02 - t0, k = clOutE(s, t0, Math.min(D, i ? 0.34 : 0.8), i ? 1.8 : 1.5), m = clEase(s, t0, D * 0.96); return { x: lerp(A.x, g.x + 3, m), up: lerp(A.up, HI, k) + 2.5 * Math.sin(s * 7), gy: lerp(A.gy, Y(g), m) }; }
    const k = clIn(s, L, T - L, 1.7); return { x: g.x + 3, up: lerp(HI + 2.5 * Math.sin(L * 7), ON, k), gy: Y(g) };
  }
  return typeof clWhere2 === 'function' ? clWhere2(v, a, s, w) : null;          // (climber2-fx.js)
}
// WALK-IN: how far round they are, in degrees. The pack comes past on the near side first: from behind it's all you see of them
function clTurn(a, s) { const N = a.clW.N, n = N.find(q => q && s > q.a0 && s < q.a1); if (!n) return null; const k = (s - n.a0) / (n.a1 - n.a0); return { phi: 360 * (0.35 * k + 0.65 * smooth(k)), k }; }
// STRAP: the pack going round over their head. phi 0 behind them; under half a turn it's the near side. up: the strap slipping
function clSwing(C, s) {
  const k = clamp((s - CL_ST.off) / (C.up - CL_ST.off), 0, 1), N = C.n * 360; let phi = N * Math.pow(k, 1.45), dip = 0; if (C.slip) { const a = C.slip, b = C.slip + 0.24; phi = s < a ? 190 * clamp((s - CL_ST.off) / (a - CL_ST.off), 0, 1) : s < b ? 190 : lerp(190, 360, clIn(s, b, C.up - b, 1.2)); dip = 17 * clOutE(s, a, 0.1) * (1 - clEase(s, b, 0.12)) + (s > a && s < b ? 2.5 * Math.sin((s - a) * 60) : 0); }
  return { phi: phi * D2R, dip };
}
// (where the pack is in the stage's own space, and whether it's in front of them. null: on their back)
const clStrap2 = a => !!(a.clT.g2 && !(a.done && a.bi < 2));
function clPackW(v, a, s, w) {
  const id = a.id, X = v.x, Y = v.y + (v.lift || 0);
  if (id === 'clStrap') {
    const C = a.clT, g = C.g, n2 = clStrap2(a), g2 = C.g2, E0 = { x: g.x + 3, y: g.y - 15 }, E = n2 && s >= C.T ? { x: g2.x + 3, y: g2.y - 15 } : E0, bk = { x: X + 15, y: Y - 24 }, sw = q => { const f = clSwing(C, q); return { x: X + 37 * Math.cos(f.phi), y: Y - 68 + 9 * Math.sin(f.phi) + f.dip, f: Math.sin(f.phi) > 0.05 ? 1 : 0 }; };
    if (s < CL_ST.stop + 0.04) return null; if (s < CL_ST.off) { const k = clEase(s, CL_ST.stop + 0.04, CL_ST.off - CL_ST.stop - 0.04), q = sw(CL_ST.off); return { x: lerp(bk.x, q.x, k) + 8 * Math.sin(Math.PI * k), y: lerp(bk.y, q.y, k), f: 0, k }; } if (s < C.up) return Object.assign(sw(s), { k: 1 });
    if (s < C.T) { const d = (s - C.up) / (C.T - C.up), u = d < 0.6 ? 0.52 * (1 - Math.pow(1 - d / 0.6, 2)) : 0.52 + 0.48 * Math.pow((d - 0.6) / 0.4, 1.7), A = { x: X + 37, y: Y - 68 }, M = { x: X + 2, y: Y - 150 }, m = 1 - u; return { x: m * m * A.x + 2 * m * u * M.x + u * u * E.x, y: m * m * A.y + 2 * m * u * M.y + u * u * E.y, f: u > 0.5 ? 1 : 0, k: 1 }; }
    if (n2 && s < C.T2) { const k = clamp((s - C.T - 0.04) / (CL_ST.on - 0.04), 0, 1), q = Math.pow(k, 1.12); return { x: lerp(E0.x, E.x, q), y: lerp(E0.y, E.y, q) - 4 * 76 * q * (1 - q), f: 1, k: 1 }; }
    if (w < 0.62) return { x: E.x + (w > 0.44 ? 5 * clEase(w, 0.44, 0.16) + 1.5 * Math.sin(w * 60) : 0), y: E.y + 2 - Math.max(0, 5 * Math.sin(Math.PI * clamp(w / 0.16, 0, 1))), f: 1, k: 1 }; if (w < 0.96) { const k = clEase(w, 0.62, 0.34); return { x: lerp(E.x + 5, bk.x, k), y: lerp(E.y, bk.y, k) - 58 * Math.sin(Math.PI * k), f: k < 0.4 ? 1 : 0, k: 1 - clEase(w, 0.84, 0.12) }; } return null;
  }
  if (id === 'clLeap') {
    const C = a.clL, T2 = C.B[2], g2 = C.W[2], hx = v.u.x; if (s < CL_LP.toss) return null;
    if (a.done && a.bi < 3 && w >= 0) { const g = C.W[Math.max(0, a.bi - 1)], A = clPackW(v, a, a.lastL - a.t0 - 1e-4, -1) || { x: hx, y: v.u.y - 70, a: 0 }, k = clIn(w, 0, 0.46, 1.8), b = { x: X + 15, y: Y - 24 }, m = clEase(w, 0.72, 0.22); if (w > 0.94) return null; return { x: lerp(lerp(A.x, g.x + 27, k), b.x, m), y: lerp(lerp(A.y, g.y - 20, k), b.y, m) - 34 * Math.sin(Math.PI * m), a: lerp(A.a, Math.round(A.a / 360) * 360, k), free: true }; } const E = { x: g2.x + 2, y: g2.y - 20 }, top = { x: g2.x + 20, y: g2.y - 112 - 66 }, spin = 540 / (C.grab - CL_LP.toss); let r;
    if (s < C.grab) { const k = (s - CL_LP.toss) / (C.grab - CL_LP.toss), A = { x: hx - 5, y: v.u.y - 70 }; r = { x: lerp(A.x, top.x, k), y: lerp(A.y, top.y, k) - 4 * 54 * k * (1 - k), a: -14 + spin * (s - CL_LP.toss) }; }
    else if (s < T2) { const F = T2 - 0.26, k = clIn(s, F - 0.06, 0.32, 1.7), wx = X - 6, wy = Y - 66; r = { x: lerp(wx, E.x, k), y: s < F - 0.06 ? wy : lerp(wy, E.y, k), a: 526 + 14 * clEase(s, C.grab, 0.1) + 180 * k }; } else if (w < 0.72) { const k = clEase(w, 0.1, 0.32), hp = -10 * Math.sin(Math.PI * clamp((w - 0.1) / 0.32, 0, 1)); r = { x: lerp(E.x, g2.x + 27, k), y: lerp(E.y, g2.y - 20, k) + hp, a: 720 }; }
    else if (w < 0.94) { const k = clEase(w, 0.72, 0.22), b = { x: X + 15, y: Y - 24 }; r = { x: lerp(g2.x + 27, b.x, k), y: lerp(g2.y - 20, b.y, k) - 34 * Math.sin(Math.PI * k), a: 720 }; } else return null; r.free = true; return r;
  }
  return null;
}
ART.climber.liftOf = function (p, v, t, a) {
  if (!a || a.actor !== v.u) { v.clAt = null; return null; } const C = jgClock(v, a, t), W = clWhere(v, a, C.s, C.w); v.clAt = W; if (!W) return null; if (W.gy) p.dz = (p.dz || 0) - W.gy; if (W.fl != null && a.done) p.fl = W.fl; return { x: W.x - v.u.x, y: -W.up };
};

// ---------------------------------------------------------------- as each frame is drawn: the pack, running feet, turned round behind it, sitting on it, in up to the knees
const CL_SKIP = { fl: 1, hf: 1, roll: 1, piv: 1, ax: 1, cup: 1, fk: 1, pn: 1, pf: 1, ap: 1, s: 1 };
const clTo = (p, q, k) => { if (k <= 0) return; for (const c in q) if (typeof q[c] === 'number' && typeof p[c] === 'number') { if (CL_SKIP[c]) { if (k > 0.5) p[c] = q[c]; } else p[c] = lerp(p[c], q[c], k); } };
// (a face is one of five drawings: it changes with the pose, and never runs through the others on its way)
function clFace(a, s, w) { const L = a.move.lead || [], G = a.move.tail || [], P = n => (CL_POSES[n] ? CL_POSES[n].face : null); let n = L.length ? L[0][1] : null; for (const k of L) if (w >= 0 || s >= k[0] - k[2] / 2) n = k[1]; if (w >= 0) for (const k of G) if (w >= k[0] - k[2] / 2) n = k[1]; return n && P(n); }
function clState(v, p, t, a) {
  const u = v.u, F = View.F, d = clamp(t - (v.clT0 == null ? t : v.clT0), 0, 0.1), C = a ? jgClock(v, a, t) : null, ha = F.act, step = (k, on, sp) => clamp((v[k] || 0) + (on ? 1 : -1) * d * sp, 0, 1); v.clT0 = t; p.wt = Math.floor(t * 12) / 12; clProps(v, t); if (C) { const f = clFace(a, C.s, C.w); if (f != null) p.face = f; }
  // turned side-on, the pack toward them: when they're picked as a target, and for as long as an attack is on its way at it
  const aimed = !v.react && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === u.id) || v.dlAimTest), inc = ha && ha.actor.side === 'hero' && ha.target === u && ha.clSaw && !(ha.done && t > ha.lastL + 0.5);
  v.clG = step('clG', !a && !u.down && !u.broken && (inc || (aimed && clUp(u))), 6); if (v.clG > 0) { const q = CL_POSES.guard, k = smooth(v.clG), br = p.drop; clTo(p, q, k); p.drop += 0.4 * (br - 1); if (ha && ha.clPack && v.hurtT != null) { const h = Math.exp(-(t - v.hurtT) * 9); if (t >= v.hurtT) { p.pa -= 12 * h; p.lean += 5 * h; } } }
  // on the pack with a cup, until their next turn
  v.clSit = step('clSit', u.clTea && !u.down && !u.broken && !(a && a.id !== 'clTea'), 4.5); if (v.clSit > 0 && !(a && a.id === 'clTea')) { const q = (t * 1) % 5, S = q > 2.2 && q < 3.5 ? 'sip' : 'sit'; v.clSp = clamp((v.clSp || 0) + (S === 'sip' ? 1 : -1) * d * 4, 0, 1); const o = Object.assign({}, CL_POSES.sit); for (const c of ['tip', 'lean', 'rEx', 'rEy', 'rHx', 'rHy']) o[c] = lerp(o[c], CL_POSES.sip[c], smooth(v.clSp)); if (v.clSp > 0.5) o.face = 2; o.ffy += 2.5 + 2.5 * Math.sin(t * 2.6); o.fby += 2.5 - 2.5 * Math.sin(t * 2.6); clTo(p, o, smooth(v.clSit)); if (v.clSit < 1) p.air += 7 * Math.sin(Math.PI * v.clSit); }
  // in the ground: a step at a time, and out of it as soon as they go anywhere
  const at = v.clAt, gone = at ? Math.max(clamp(at.up / 7, 0, 1), clamp(Math.hypot(at.x - u.x, at.gy) / 14, 0, 1)) : 0, to = u.down || u.clTea ? 0 : [0, 2, 4, 9][u.clS || 0]; v.clSk = (v.clSk || 0) + clamp(to - (v.clSk || 0), -d * 30, d * 22); p.sk = Math.round(v.clSk * (1 - gone)); v.clGone = gone; if (p.sk) v.lift = (v.lift || 0) + p.sk;
  if (u.clStuck && !a && !u.down) { const q = t % 2.1, k = castBump(q, 0.2, 1.3, 0.2, 0.2); clTo(p, CL_POSES.mire, 1); clTo(p, CL_POSES.mire2, k); if (k > 0.9) { p.lHx += Math.sin(t * 70) * 0.7; p.lean += Math.sin(t * 70) * 0.6; } }
  if (v.clTh != null && t > v.clTh && t < v.clTh + 1.2 && !a) clTo(p, CL_POSES.bow, castBump(t - v.clTh, 0, 1.2, 0.22, 0.3));          // (all of it blocked clean: they mean it)
  // the pack, wherever it is just now
  v.clFree = null; const P = C && at ? clPackW(v, a, C.s, C.w) : null; if (P && P.free) { v.clFree = P; p.pn = 1; p.pk = 0; } else if (P) {
    const m = p.fl > 0.5 ? -1 : 1, B = clBackAt(p, castRig(CLB, p)), x = (P.x - v.x) * m, y = P.y - v.y - (v.lift || 0), k = P.k; p.pk = 1; p.px = Math.round(lerp(B.x, x, k)); p.py = Math.round(lerp(B.y, y, k)); p.pf = P.f; p.st = 1; const hx = (p.rHx + p.lHx) / 2 + p.lean, hy = (p.rHy + p.lHy) / 2 + p.drop, A = Math.atan2(hx - p.px, -(hy - p.py)) / D2R; p.pa = Math.round(p.pa * (1 - k) + ((A + 540) % 360 - 180) * k); if (C.w > 0.62) p.pa = Math.round(p.pa * k);
  } else p.st = 0;
  const wk = C && at && a.id === 'clWalk' ? a.clW : null, sp = wk && C.w < 0 ? clTurn(a, C.s) : null; v.clSpun = !!sp;
  if (sp) {          // (going round: the straps give, the pack swings wide with everything on it standing out)
    const c = Math.cos(sp.phi * D2R), n = Math.sin(sp.phi * D2R), wide = Math.sin(Math.PI * sp.k), B = clBackAt(p, castRig(CLB, p)); p.fl = c >= 0 ? 1 : 0; p.pk = 1; p.px = Math.round(lerp(B.x, -(16 + 9 * wide) * Math.abs(c) - 1, Math.min(1, wide * 3))); p.py = Math.round(B.y - 3 * wide + 3 * n); p.pf = n > 0.5 ? 1 : 0; p.nk = p.pf; p.hf = n > 0.2 && c < 0.5 ? 1 : 0;
    p.pa = Math.round(26 * wide * Math.abs(c) * (sp.k < 0.5 ? 1 : 0.8) / 3) * 3; p.dg = Math.round(-58 * wide / 6) * 6; p.fly = 1; const o = Math.abs(c); p.ff = lerp(1, p.ff, o); p.fb = lerp(-2, p.fb, o); p.rHx *= lerp(0.35, 1, o); p.rEx *= lerp(0.5, 1, o); p.lHx *= lerp(0.35, 1, o); p.lEx *= lerp(0.5, 1, o);
  } else if (wk && C.w < 0) {
    if (C.s < CL_WK.stop) {          // (a bound: one leg out in front, one left behind, and the other way about for the next)
      const b = 3 * clamp((C.s - 0.04) / (CL_WK.stop - 0.04), 0, 1), q = b % 1, i = Math.floor(b), mid = Math.sin(Math.PI * q), L = { x: lerp(-7, 5, q) + 10 * mid, up: 6 * mid }, R = { x: lerp(5, -7, q) - 8 * mid, up: 8 * mid }; if (b > 0 && b < 3) { const [f, r] = i % 2 ? [R, L] : [L, R]; p.ff = f.x; p.ffy = f.up; p.fb = r.x; p.fby = r.up; p.drop += 5 * Math.pow(1 - mid, 3); p.lean += 4 * mid; } }
    const T = wk.B.find(q => C.s < q), n = wk.N[wk.B.indexOf(T)], from = n ? (n.dig ? n.a1 : 9e9) : CL_WK.stop + 0.2; if (T != null && C.s > from && C.s < T - CL_WK.dash) { const k = clamp((C.s - from) / (T - CL_WK.dash - from), 0, 1); p.drop += 1.5 * k; p.lean += Math.round(Math.sin(C.s * 75)) * 0.8 * k; p.rHx -= 2 * k; }          // (held back, and it shows)
  }
  if (typeof clState2 === 'function') clState2(v, p, t, a, C);          // (climber2-fx.js)
  v.flip = p.fl > 0.5;          // (view.js looked at which way they face before any of this)
  // running: short legs, quick feet
  const D = v.clD || (v.clD = { x: v.x, y: v.y, d: 0 }), st = Math.hypot(v.x - D.x, v.y - D.y); D.d += st > 60 ? 0 : st; D.x = v.x; D.y = v.y;
  if (p.run > 0.02) { const cyc = 80, w = Math.min(1, p.run) * (st > 0.05 ? 1 : 0.4), f = ph => { const q = ((ph % 1) + 1) % 1; return q < 0.32 ? { x: lerp(12, -13, q / 0.32), up: 0 } : { x: lerp(-13, 12, smooth((q - 0.32) / 0.68)), up: 9 * Math.sin(Math.PI * Math.pow((q - 0.32) / 0.68, 0.8)) }; }, a1 = f(D.d / cyc), b1 = f(D.d / cyc + 0.5), n = Math.floor(D.d / (cyc / 2)), h = (D.d / (cyc / 2)) % 1, air = h > 0.64 ? Math.sin(Math.PI * (h - 0.64) / 0.36) : 0; p.ff = lerp(p.ff, a1.x, w); p.fb = lerp(p.fb, b1.x, w); p.ffy = lerp(p.ffy, a1.up + 4 * air, w); p.fby = lerp(p.fby, b1.up + 4 * air, w); p.drop += w * (1.5 - 5 * air); p.pa += w * 3 * Math.sin(D.d / cyc * Math.PI * 2); if (v.clFn != null && v.clFn !== n && st < 60) { Sfx.play(p.pn > 0.5 ? 'jgPat' : 'clStep', 0, { i: n % 2 }); Fx.dust({ x: v.x + (p.fl > 0.5 ? 6 : -6), y: v.y, dir: p.fl > 0.5 ? 1 : -1, n: p.pn > 0.5 ? 2 : 3, t0: t }); if (typeof clPrint === 'function') clPrint(v, t, v.x + (p.fl > 0.5 ? -5 : 5), v.y); } v.clFn = n; }
}

// ---------------------------------------------------------------- the ember: a hand held flat, as if there were a tray on it. The wrist runs off into flame. open 0: holding on, 1: it's let go
function clHand(q, x, y, open, al, t, seed = 0, near = 0) {
  if (al <= 0.02) return; const f = Math.floor(t * 12), o = open, sw = 3 * Math.sin(t * 3), L = [], X = Math.round(x), Y = Math.round(y), fing = (i, r) => { const b = 7 + i * 4, l = [0, 5, 4, -2][i]; return [[-2, b + 2, -20 - l, b + lerp(0, 5, o), r + 1, r], [-20 - l, b + lerp(0, 5, o), -32 - l, b + lerp(-9, 17, o), r, r - 1.2]]; };
  if (!near) { L.push({ c: [[9, 20, 21 + sw * 0.4, 35, 11, 8], [21 + sw * 0.4, 35, 29 + sw, 66, 8, 0.8]], fl: 1 }, { c: fing(0, 4.6) }, { c: fing(1, 4.8) }, { c: [[-6, 15, 15, 15, 9, 11]] }); } else L.push({ c: fing(2, 4.8) }, { c: fing(3, 4.4) }, { c: [[17, 16, 25, 7, 6.4, 5], [25, 7, lerp(20, 31, o), lerp(-5, 0, o), 5, 4]] });
  for (const S of L) {
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const [ax, ay, cx, cy, r0, r1] of S.c) { const R = Math.max(r0, r1) + 2; x0 = Math.min(x0, ax - R, cx - R); x1 = Math.max(x1, ax + R, cx + R); y0 = Math.min(y0, ay - R, cy - R); y1 = Math.max(y1, ay + R, cy + R); }
    for (let j = Math.floor(y0); j <= y1; j++) for (let i = Math.floor(x0); i <= x1; i++) {
      let m = 9, up = 0; for (const [ax, ay, cx, cy, r0, r1] of S.c) { const dx = cx - ax, dy = cy - ay, k = clamp(((i - ax) * dx + (j - ay) * dy) / (dx * dx + dy * dy), 0, 1), R = lerp(r0, r1, k) * (S.fl ? 1 + 0.16 * clamp((j - 26) / 24, 0, 1) * Math.sin(j * 0.4 - t * 13 + i * 0.3) : 1), d = Math.hypot(i - ax - dx * k, j - ay - dy * k) / R; if (d < m) { m = d; up = (j - ay - dy * k) / R; } } if (m > 1) continue;
      if (S.fl && j > 34 && m > 0.6 && hash2(i + seed, j + f, 5) < 0.4 || hash2(i, j, seed + 9) > al * 1.05) continue; jgPx(q, X + i, Y + j, m > 0.8 ? '#184c26' : up < -0.42 ? '#a4e884' : up < 0.05 ? '#5cbc48' : '#34903a', 1);
    }
  }
  if (!near) for (let i = 0; i < 8; i++) { const h = jgH(i, seed, 3), k = (t * (0.8 + h) + h * 7) % 1; jgPx(q, X + 14 + (jgH(i, seed, 4) - 0.5) * 34, Y + 26 + 42 * k, CL_G[k < 0.4 ? 2 : k < 0.75 ? 3 : 4], (1 - k) * al, k < 0.4 ? 2 : 1); } q.globalAlpha = 1;
}
// how much of it there is, and how tightly it's holding, at each moment of Carry Me
function clHandAt(a, s, w) {
  const B = a.clC.B; if (s < 0.3) return null; if (w > 0.1) return null; let i = B.findIndex(T => s < T); if (i < 0) return null; const T = B[i], L = T - CL_CM.let, from = i ? B[i - 1] + 0.12 : 0.34, al = clEase(s, from, 0.12), op = clEase(s, L, 0.09), off = clEase(s, L + 0.06, 0.2); return al <= 0 ? null : { al: al * (1 - off), open: Math.max(op, 1 - clEase(s, from, 0.16)), hold: s < L, i, L };
}
function clEmberDraw(q, v, t, near) {
  const a = View.F.act; if (a && a.actor === v.u && a.id === 'clCarry') { const C = jgClock(v, a, t), H = clHandAt(a, C.s, C.w); if (H) { const K = v.clPk || { x: v.x + 14, y: v.y + (v.lift || 0) - 20 }; let x = lerp(v.x, K.x, 0.62), y = K.y + 20; if (H.hold) v.clHeld = { x, y }; else if (v.clHeld) { x = v.clHeld.x; y = v.clHeld.y + 30 * (C.s - H.L); } clHand(q, x, y, H.open, H.al, t, H.i, near); } }
  if (v.clTake != null && t > v.clTake && t < v.clTake + 2.7) { const s = t - v.clTake, K = v.clPk || { x: v.x, y: v.y - 30 }; clHand(q, K.x, K.y + 18, 1 - clEase(s, 0.3, 0.2), clEase(s, 0, 0.3), t, 3, near); }
}
// the last of the way something came, as speed lines: at(d) is where it was d seconds ago
FX_KINDS.clWay = function (q, e, u, dt) {
  const t = e.t0 + dt, n = Math.round(e.len * 90); if (e.end && t > e.end + e.len) return; for (const [off, c0, wd, gap] of e.lines) { let P = null; for (let i = 0; i <= n; i++) { const T = t - i / 90; if (T < e.t0 || (e.end && T > e.end)) { P = null; continue; } const A = e.at(T); if (!A) { P = null; continue; } const z = i / n; if (P) { const dx = A.x - P.x, dy = A.y - P.y, d = Math.hypot(dx, dy); if (d > 0.3 && d < 70) for (let j = 0; j < d; j++) { const x = P.x + dx * j / d - dy / d * off * (1 - z * 0.5), y = P.y + dy * j / d + dx / d * off * (1 - z * 0.5); if (gap && jgH(Math.floor((x + y) / 7), off, 3) < gap + z * 0.4) continue; jgPx(q, x, y, CL_G[Math.min(4, c0 + Math.floor(z * 3))], 1 - z * 0.8, z < 0.5 ? wd : 1); } } P = A; } } q.globalAlpha = 1;
};
// one flat cut: thin where it starts, thickest at the end that hits, a white edge
FX_KINDS.clCut = function (q, e, u) {
  const g = 1 - Math.pow(1 - clamp(u / 0.38, 0, 1), 2), from = clamp((u - 0.32) / 0.68, 0, 1), n = Math.ceil(Math.max(e.rx, e.ry) * 3.4), c = Math.cos(e.tilt || 0), s = Math.sin(e.tilt || 0); for (let i = 0; i < n; i++) { const k = i / n; if (k > g || k < from) continue; const A = lerp(e.a0, e.a1, k), w = 1 + 4 * Math.pow(k, 1.5) * (1 - u * 0.5); for (let j = 0; j < w; j++) { const r = 1 - j / Math.max(e.rx, e.ry), x = Math.cos(A) * e.rx * r, y = Math.sin(A) * e.ry * r; jgPx(q, e.x + x * c - y * s, e.y + x * s + y * c, CL_G[Math.min(4, Math.floor(j * 0.9) + (k < 0.4 ? 2 : 0))], (1 - u * 0.4) * (0.35 + 0.65 * k)); } } q.globalAlpha = 1;
};
// what bounces out of the pack when it lands: a cup, a charm, a spoon, an apple. It all comes back in as they pass
FX_KINDS.clSpill = function (q, e, u, dt) {
  const v = e.v; for (let i = 0; i < (e.n || 5); i++) { const h = k => jgH(i, e.seed, k), vx = (h(1) - 0.35) * 90, vy = -90 - 70 * h(2), T = 2 * -vy / 420, b = dt < T ? { x: vx * dt, y: vy * dt + 210 * dt * dt } : dt < T * 1.5 ? { x: vx * (T + (dt - T) * 0.5), y: -46 * (dt - T) + 210 * (dt - T) * (dt - T) } : { x: vx * T * 1.25, y: 0 }; let x = e.x + b.x, y = Math.min(e.fy, e.fy - 3 + b.y) + 3 * h(3); const k = e.back != null ? smooth(clamp((dt - e.back - i * 0.05) / 0.22, 0, 1)) : 0; if (k >= 1) continue; if (k > 0 && v.clPk) { x = lerp(x, v.clPk.x, k); y = lerp(y, v.clPk.y, k) - 18 * Math.sin(Math.PI * k); }
    const C = [['#ffa89c', '#e85060', '#a02838'], ['#ffeca8', '#f0c048', '#b88828'], ['#d0ecff', '#68b0f0', '#2c68b0'], ['#ffffff', '#ccd6ea', '#7c88a8'], ['#d0ff94', '#8cec4c', '#3c9c30']][i % 5]; jgPx(q, x - 1, y - 3, C[1], 1, 3); jgPx(q, x - 1, y - 3, C[0], 1); jgPx(q, x + 1, y - 1, C[2], 1); } q.globalAlpha = 1;
};
FX_KINDS.clHurtBits = FX_KINDS.jgKnock;

// ---------------------------------------------------------------- the ground: soft. A heap round whoever has sunk, the hole it leaves, a dent where the pack came down
function clMound(q, x, y, n, k, side = 0) {          // (a rim behind the legs is drawn by the body itself: this is the near side of it. side: which way the pack is, as it sinks too)
  const w = [0, 8, 10, 13][n] * k, h = [0, 2, 3, 5][n] * k, far = side ? 30 * k : 0; if (w < 2) return; const a = side < 0 ? -w - far : -w, b = side > 0 ? w + far : w;
  for (let i = Math.round(a); i <= b; i++) { const e = Math.min(i - a, b - i) / 7, z = clamp(e, 0, 1), top = Math.max(0, Math.round((h * (Math.abs(i) < w ? 1 : 0.55) * Math.sqrt(z)) * (0.7 + 0.5 * jgH(Math.floor(i / 2), n, 2)))), low = Math.round(2 * Math.sqrt(z)); for (let j = -top; j <= low; j++) jgPx(q, x + i, y + j, CL_SAND[j === -top ? (jgH(i, n, 6) < 0.55 ? 0 : 1) : j < 1 ? (jgH(i, j, 4) < 0.35 ? 2 : 1) : jgH(i, j, 4) < 0.5 ? 3 : 2], 1); } q.globalAlpha = 1;
}
FX_KINDS.clDent = function (q, e, u) { const a = u > 0.8 ? (1 - u) / 0.2 : 1; for (let i = -e.r; i <= e.r; i++) { const z = Math.sqrt(1 - (i / e.r) * (i / e.r)); jgPx(q, e.x + i, e.y + Math.round(z * 3), CL_SAND[0], a * 0.7); for (let j = -Math.round(z * 2); j < z * 3; j++) jgPx(q, e.x + i, e.y + j, CL_SAND[3], a * 0.75); if (Math.abs(i) > e.r * 0.5) jgPx(q, e.x + i * 1.2, e.y - 1 - Math.round(2 * jgH(i, 1, 1)), CL_SAND[1], a); } q.globalAlpha = 1; };
function clProps(v, t) {
  const F = View.F; if (F.clPropped) return; F.clPropped = true; const P = View.props = View.props || [], far = 1e7; void t;
  P.push({ F, t0: -1, t1: far, y: () => v.y - 1, draw: (q, T) => clEmberDraw(q, v, T, 0) }, { F, t0: -1, t1: far, y: () => v.y + 1, draw: (q, T) => clEmberDraw(q, v, T, 1) },
    { F, t0: -1, t1: far, y: () => -1e6, draw: q => { const P = v.clFree, a = View.F.act; if (!P || !a || !a.clL) return; const g = a.clL.W[2], h = g.y - P.y, k = clamp(1 - h / 260, 0.2, 1), rx = Math.round(24 * k) + 4; q.fillStyle = '#120a18'; for (let j = -5; j <= 5; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / 5.5) * (j / 5.5))); q.globalAlpha = 0.25 + 0.3 * k; q.fillRect(Math.round(P.x) - w, Math.round(g.y + j), w * 2, 1); } q.globalAlpha = 1; } },
    { F, t0: -1, t1: far, y: () => v.y + 1, draw: (q, T) => { if (!v.u.down && v.clSk > 0.5 && !(v.clGone > 0.4)) clMound(q, v.x, v.y, Math.max(1, v.u.clS || 1), Math.min(1, v.clSk / 2), v.flip ? 1 : -1); } },
    { F, t0: -1, t1: far, y: () => (v.clFree && v.clFree.y < v.y - 60 ? 1e6 : v.y + 1), draw: q => { if (v.clFree) clPackShow(q, v.clFree.x, v.clFree.y, v.clFree.a, v.p ? v.p.dg : 0, 1); } });
  for (const w of View.vis) if (w && w.u.side === 'hero') P.push({ F, t0: -1, t1: far, y: () => w.y + 1, draw: (q, T) => { const n = w.u.clS || 0; w.clK = clamp((w.clK || 0) + (n && !w.u.down ? 1 : -1) * 0.08, 0, 1); if (n) w.clN = n; if (w.clK > 0 && Math.abs(w.x - w.u.x) < 14 && (w.lift || 0) > -4) clMound(q, w.x, w.y + 1, w.clN || 1, w.clK); } });
}
{ const po0 = View.poseOf; View.poseOf = function (v, t) { const R = po0.apply(this, arguments), F = this.F; if (F && F.clOn && R && v.u.side === 'hero' && v.u.clS && !v.u.down && !(F.act && F.act.actor === v.u)) R.dy = (R.dy || 0) + v.u.clS; return R; }; }

// ---------------------------------------------------------------- each move's sounds and lines
ART.climber.actFx = function (V, a, t, due) {
  const v = V.of(a.actor); if (!v) return; const T0 = a.t0, id = a.id, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi), go = CL_GO[id], pt = (T, up = 24) => { const W = clWhere(v, a, T - T0, a.done ? T - a.lastL : -1); return W && { x: W.x, y: v.u.y + W.gy - W.up - up }; };
  if (go && a.done && due('hm', a.lastL + go.at)) play('clRattle', a.lastL + go.at + 0.04, { n: 3 });
  if (id === 'clWalk') {
    const g = a.clW.g, B = a.clW.B, CUT = [{ x: g.x + 14, y: g.y - 8, rx: 36, ry: 7, a0: 0.1, a1: 3.3 }, { x: g.x + 14, y: g.y - 27, rx: 37, ry: 8, a0: -0.2, a1: 3.35, tilt: -0.14 }, { x: g.x + 14, y: g.y - 18, rx: 39, ry: 10, a0: -0.1, a1: 3.4, tilt: 0.16 }];
    for (let i = 1; i <= 3; i++) { const at = T0 + 0.04 + (CL_WK.stop - 0.04) * i / 3; if (due('st' + i, at)) { play('clStep', at, { i: i % 2 }); play('clRattle', at, { n: i > 2 ? 4 : 2 }); const W = pt(at, 0); if (W) Fx.dust({ x: W.x + 16, y: W.y + 1, dir: 1, n: i > 2 ? 5 : 3, t0: at }); } }
    B.forEach((T, i) => { if (!live(i)) return; const n = a.clW.N[i], go1 = T0 + T - CL_WK.dash;
      if (n && due('sp' + i, T0 + n.a0)) { play('clWhoom', T0 + n.a0, { i: n.air ? 2 : 1 }); play('clRattle', T0 + n.a0 + 0.04, { n: 5 }); }
      if (n && n.dig && due('dg' + i, T0 + n.a1 - 0.06)) { play('clCreak', T0 + n.a1); for (let d = 0; d < 3; d++) Fx.dust({ x: g.x + CL_REACH.clWalk + 10 + d * 6, y: g.y + 3, dir: -1, n: 4, t0: T0 + n.a1 - 0.06 + d * 0.05 }); }
      if (due('sw' + i, go1)) { play('jgSwish', go1); play('clSwing', T0 + T - 0.1, { i }); const W = pt(go1, 0); if (W) Fx.dust({ x: W.x + 18, y: g.y + 1, dir: 1, n: 6, t0: go1 }); Fx.kind('clCut', Object.assign({ t0: T0 + T - 0.06, life: 0.26 }, CUT[i])); } });
  }
  if (id === 'clStrap') {
    const C = a.clT, N = C.n + (C.slip ? 0 : 0); if (due('of', T0 + CL_ST.stop)) { play('clBuckle', T0 + CL_ST.stop + 0.04); play('clRattle', T0 + CL_ST.stop + 0.1, { n: 5 }); } for (let i = 0; i < N; i++) { const k = Math.pow((i + 0.5) / N, 1 / 1.45), at = T0 + CL_ST.off + (C.up - CL_ST.off) * k; if (due('w' + i, at)) { play('clWhoom', at, { i }); play('clRattle', at, { n: 4 }); } } if (C.slip && due('sl', T0 + C.slip)) { play('clWhoa', T0 + C.slip); play('clBuckle', T0 + C.slip + 0.2); }
    if (live(0) && due('wy', T0 + CL_ST.off)) Fx.kind('clWay', { at: T => { const W = clWhere(v, a, T - T0, -1); return W && clPackW({ u: v.u, x: W.x, y: v.u.y + W.gy, lift: -W.up }, a, T - T0, -1); }, end: T0 + C.T, len: 0.2, lines: [[-19, 0, 2, 0], [-8, 2, 1, 0.4], [4, 2, 1, 0.45], [15, 3, 1, 0.3]], t0: T0 + CL_ST.off, life: C.T - CL_ST.off + 0.25 });
    if (live(0) && due('dn', T0 + C.T - 0.2)) play('clWhoom', T0 + C.T - 0.22, { i: 2 }); if (a.done && due('tg', a.lastL + 0.46)) { play('clCreak', a.lastL + 0.46); play('clPopS', a.lastL + 0.66); play('clRattle', a.lastL + 0.92, { n: 6 }); }
  }
  if (id === 'clBack') { const C = a.clK; if (C.trip && due('tr', T0 + C.trip)) { play('clWhoa', T0 + C.trip); play('clRattle', T0 + C.trip + 0.06, { n: 6 }); } if (due('tn', T0 + C.T - 0.2)) { play('jgSwish', T0 + C.T - 0.2); play('clRattle', T0 + C.T - 0.18, { n: 3 }); } if (C.quick && due('jm', T0 + C.T - 0.42)) { play('jgStomp', T0 + C.T - 0.42); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 7, t0: T0 + C.T - 0.42 }); }
    if (live(0) && due('wy', T0 + C.T - 0.34)) Fx.kind('clWay', { at: T => pt(T, 26), end: T0 + C.T, len: 0.14, lines: [[-17, 1, 2, 0.15], [-6, 2, 1, 0.35], [6, 2, 1, 0.35], [17, 1, 2, 0.15]], t0: T0 + C.T - 0.34, life: 0.52 }); if (a.done && due('st', a.lastL + 0.3)) play('clPuffS', a.lastL + 0.3); }
  if (id === 'clLeap') {
    const C = a.clL; if (due('ts', T0 + CL_LP.toss - 0.06)) { play('clWhoom', T0 + CL_LP.toss - 0.08, { i: 1 }); play('clRattle', T0 + CL_LP.toss, { n: 5 }); } if (due('lp', T0 + CL_LP.leap)) { play('jgSwish', T0 + CL_LP.leap); Fx.dust({ x: C.W[0].x + 60, y: C.W[0].y, dir: 1, n: 6, t0: T0 + CL_LP.leap }); }
    if (live(1) && due('kk', T0 + C.B[1] - 0.09)) { const g = C.W[1]; play('clSwing', T0 + C.B[1] - 0.1, { i: 1 }); Fx.kind('clCut', { x: g.x + 30, y: g.y - 20, rx: 24, ry: 25, a0: 1.5, a1: 3.6, t0: T0 + C.B[1] - 0.07, life: 0.26 }); } if (due('gb', T0 + C.grab)) { play('clGrab', T0 + C.grab); play('clRattle', T0 + C.grab, { n: 4 }); }
    if (live(2) && due('wy', T0 + C.B[2] - 0.32)) { play('clFall', T0 + C.B[2] - 0.32); Fx.kind('clWay', { at: T => { const W = clWhere(v, a, T - T0, -1); return W && clPackW({ u: v.u, x: W.x, y: v.u.y + W.gy, lift: -W.up }, a, T - T0, -1); }, end: T0 + C.B[2], len: 0.15, lines: [[-20, 0, 2, 0], [-9, 2, 1, 0.4], [3, 2, 1, 0.4], [14, 1, 2, 0.1]], t0: T0 + C.B[2] - 0.3, life: 0.5 }); } if (a.done && due('up', a.lastL + 0.74)) { play('clCreak', a.lastL + 0.66); play('clRattle', a.lastL + 0.9, { n: 6 }); }
  }
  if (id === 'clCarry') {
    const C = a.clC; if (due('ov', T0 + 0.14)) play('clAhh', T0 + 0.14); if (due('ct', T0 + 0.42)) { play('clEmber', T0 + 0.42, { up: 1 }); play('clRattle', T0 + 0.46, { n: 5 }); }
    C.B.forEach((T, i) => { if (!live(i)) return; const L = T0 + T - CL_CM.let; if (due('lt' + i, L)) { play('clLetGo', L); } if (due('dr' + i, L + CL_CM.gap)) { play('clFall', L + CL_CM.gap); Fx.kind('clWay', { at: q => pt(q, 2), end: T0 + T, len: 0.17, lines: [[-9, 1, 2, 0], [-3, 2, 1, 0.3], [4, 2, 1, 0.3], [10, 1, 2, 0]], t0: L + CL_CM.gap, life: 0.48 }); } if (i < C.B.length - 1 && due('ca' + i, T0 + T + 0.12)) play('clEmber', T0 + T + 0.12, { up: 0.6 }); });
  }
  if (id === 'clTea') { if (due('a', T0 + 0.1)) play('clBuckle', T0 + 0.1); if (due('b', T0 + 0.3)) { play('clPuffS', T0 + 0.3); play('clRattle', T0 + 0.32, { n: 5 }); Fx.dust({ x: v.x + 8, y: v.y, dir: 1, n: 5, t0: T0 + 0.3 }); } if (due('p', T0 + 1.05)) play('clPour', T0 + 1.05); if (due('s', T0 + 1.95)) play('clSip', T0 + 1.95); if (due('st', T0 + 1.0)) v.clSteam = Fx.kind('clSteam', { v, t0: T0 + 1.0, life: 1e6 }); }
};
FX_KINDS.clSteam = function (q, e, u, dt) { const v = e.v; if (View.F !== (e.F || (e.F = View.F)) || !v.u.clTea && dt > 1) { e.life = 0.01; return; } if (!v.clR) return; for (let i = 0; i < 6; i++) { const k = (dt * 0.6 + i / 6) % 1; jgPx(q, v.clR.x - 3 + 2.4 * Math.sin(k * 7 + i), v.clR.y - 6 - 15 * k, '#f4f2ec', 0.6 * Math.sin(Math.PI * k), k < 0.5 ? 2 : 1); } q.globalAlpha = 1; };

// ---------------------------------------------------------------- as each thing happens
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F; if (!F || !F.clOn) return r; const v = clVis(); if (!v) return r; const t = e.t, u = v.u;
    if (e.type === 'land' && e.act && e.act.actor === u && e.blow) {
      const b = e.blow, g = b.struckU || e.act.target, k = b.def.cl, dodged = b.key === 'dodge' && b.grade !== 'miss', heavy = k === 'strap' || k === 'pack', c = jgCont(g);
      if (!dodged) { Sfx.play({ low: 'jgCut', high: 'jgCut', round: 'jgCut', strap: 'clThud', back: 'clThump', hand: 'jgStomp', kick: 'jgKickHit', pack: 'clThud', boots: 'jgStomp' }[k] || 'jgBonk', 0); if (k !== 'low' && k !== 'high' && k !== 'round') Fx.kind('clHurtBits', { x: c.x, y: k === 'hand' || k === 'boots' ? g.y - 46 : c.y, ang: -Math.PI / 2, wide: heavy ? 3 : 2.4, big: heavy, seed: b.i + 4, cols: ['#ffffff', '#d0ff94', '#8cec4c'], t0: t, life: heavy ? 0.36 : 0.26 }); }
      if (heavy || k === 'back') { this.shake = { t0: t, amp: heavy ? 5 : 3, len: heavy ? 0.32 : 0.2 }; for (const d of [1, -1]) Fx.dust({ x: g.x + 4, y: g.y, dir: d, n: heavy ? 9 : 6, t0: t }); } if (heavy) { Fx.kind('clDent', { x: g.x + 4, y: g.y + 3, r: 19, t0: t, life: 2.4 }); Fx.kind('clSpill', { v, x: g.x + 8, fy: g.y + 4, n: 5, seed: b.i + 3, back: k === 'strap' ? 0.98 : 0.8, t0: t, life: 2 }); Sfx.play('clRattle', 0.03, { n: 8 }); this.punch = { t0: t, amp: 0.06, x: c.x, y: c.y }; }
      if (k === 'boots') { this.shake = { t0: t, amp: 2.6, len: 0.16 }; for (const d of [1, -1]) Fx.dust({ x: g.x, y: g.y, dir: d, n: 5, t0: t }); }
    }
    if (e.type === 'land' && e.act && e.act.actor.side === 'hero' && e.act.target === u && e.act.clPack && e.dmg > 0) { if (!e.act.clSaid) { e.act.clSaid = true; this.num(u, null, 0, 'INTO THE PACK', 'word', t + 0.1); } Sfx.play('clPackHit', 0); Sfx.play('clRattle', 0.02, { n: 4 }); }
    if (e.type === 'clFocus' && e.d > 0) { v.clFoT = t; Sfx.play('clFocus', 0, { n: e.n }); }
    if (e.type === 'clSunk') { const w = this.of(e.unit); Sfx.play('clSquelch', 0, { n: e.n }); if (w) for (const d of [1, -1]) Fx.dust({ x: e.unit.x, y: e.unit.y, dir: d, n: 4, t0: t }); }
    if (e.type === 'clStuck') { this.num(u, null, 0, 'STUCK', 'word', t + 0.2); Sfx.play('clWhoa', 0.1); }
    if (e.type === 'clOut') { const w = this.of(e.unit); Sfx.play('clPopS', 0); if (w && e.unit === u) for (const d of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: d, n: 6, t0: t }); }
    if (e.type === 'clShoved') this.num(e.unit, null, 0, 'PUSHED BACK', 'slow', t + 0.25);
    if (e.type === 'clThanks') { v.clTh = t + 0.05; }
    if (e.type === 'clStand') Sfx.play('clRattle', 0, { n: 6 });
    return r;
  };
}
ART.climber.cineCam = function (V, a, t, c) {
  if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const s = t - a.t0, B = (x0, x1, i = 0.5, o = 0.5) => smooth(clamp((s - x0) / i, 0, 1)) * (1 - smooth(clamp((s - x1) / o, 0, 1))); let k = 0, x = a.actor.x, y = a.actor.y - 34, z = 1.3;
  if (a.id === 'clLeap' || a.id === 'clCarry') { const C = a.clL || a.clC, n = C.B.length - 1, g = C.W[n], L = C.B[n]; k = B(0.05, L + 0.05, 0.5, 0.45); const low = Math.max(...V.F.units.filter(q => q.side === 'hero').map(q => q.y)) + 16; return k <= 0 ? null : { z: lerp(c.z, 1.24, k), x: lerp(c.x, g.x + 84, k), y: lerp(c.y, Math.max(g.y - 100, low - AH / 2 / 1.24), k) }; }          // (up after them, but never so far that anyone in the party is off the bottom)
  if (a.id === 'clTea') { k = B(0.3, 2.0, 0.5, 0.5); z = 1.35; } if (a.id === 'clStrap') { const C = a.clT; k = B(CL_ST.off - 0.1, C.up + 0.1, 0.4, 0.3); z = 1.22; x = C.g.x + 40; y = C.g.y - 46; } if (k <= 0) return null; return { z: lerp(c.z, Math.max(c.z, z), k), x: lerp(c.x, x, k), y: lerp(c.y, y, k) };
};

// ---------------------------------------------------------------- their panel, under the name: Focus as the party's is shown, and the two times the pack is still between you and them
KITS.climber.bar2 = function (bx, by, BW, u, v, t) {
  if (u.down) return; const x0 = bx + Math.round(BW * 0.5) + 6, y = by + 8, k = v.clFoT != null ? clamp(1 - (t - v.clFoT) / 0.5, 0, 1) : 0; for (let i = 0; i < CL_FMAX; i++) { const on = i < u.clF, x = x0 + i * 7; uiBox(x, y, 5, 5, 'rgba(10,6,7,0.8)'); uiBox(x + 1, y + 1, 3, 3, on ? (i === u.clF - 1 && k > 0 ? '#ffffff' : '#8cec4c') : '#2c3a28'); if (on) uiBox(x + 1, y + 1, 2, 1, '#d0ff94'); }
  Tips.add(x0 - 1, y - 1, CL_FMAX * 7, 7, 'Focus: ' + u.clF, 'What the Climber can spend. Carry Me costs 3, Strap and Leapfrog 2, Shoulder Check 1. They get 1 from Walk-In, and 1 for each hit not blocked CLEAN or dodged.', 'clTea');
  const sx = x0 + CL_FMAX * 7 + 5, B = clBlocksOf(u); for (let i = 0; i < B; i++) { const on = i < u.clB && !u.clTea && !u.clStuck && !u.broken && !u.clArm, x = sx + i * 9; uiBox(x, y - 2, 7, 8, 'rgba(10,6,7,0.8)'); uiBox(x + 1, y - 1, 5, 2, on ? '#c8505a' : '#3a2a28'); uiBox(x + 1, y + 1, 5, 4, on ? '#a87242' : '#2e2420'); if (on) uiBox(x + 2, y + 2, 3, 1, '#d8a468'); }
  if (B) Tips.add(sx - 1, y - 3, B * 9, 9, 'Pack: ' + (u.clTea || u.clStuck || u.broken || u.clArm ? 0 : u.clB) + ' left', 'The next attack hits the pack for half damage. An attack with every press CLEAN goes round it. They get ' + (B > 2 ? 'three' : 'two') + ' each turn.', 'clGuard');
  // what's in their pouch. The one in their hand is lit
  if (u.clBag) { let x = sx + (B ? B * 9 + 3 : 0); const P = [['potion', '#e85060', '#ffa89c', 'Potion', 'Heals them for 12% of their max HP. They have to get it out of the pack first.'], ['bomb', '#3c9c30', '#8cec4c', 'Bottle Bomb', 'Blows up on one fighter. They have to get it out of the pack first, and a heavy hit makes them drop it.'], ['feather', '#f0c048', '#ffeca8', 'Rise Feather', 'Gets them back up once.']]; for (const [id, c, h, name, text] of P) { const n = u.clBag[id] || 0; for (let i = 0; i < n; i++) { const lit = u.clArm === id && i === 0, w = 5; uiBox(x, y - 2, w + 2, 8, lit ? '#ffffff' : 'rgba(10,6,7,0.8)'); if (id === 'feather') { uiBox(x + 3, y - 1, 2, 4, c); uiBox(x + 2, y + 1, 2, 3, h); uiBox(x + 2, y + 4, 1, 1, '#ffffff'); } else { uiBox(x + 2, y - 1, 3, 2, '#b0d4dc'); uiBox(x + 1, y + 1, 5, 4, c); uiBox(x + 2, y + 2, 2, 1, h); } Tips.add(x - 1, y - 3, w + 3, 9, name, text, null); x += w + 3; } } }
};

// ---------------------------------------------------------------- how they're found: on the pack, having something to eat. Then the pack comes up with them, and rattles for a while
ARRIVE.climber = {
  len: 4.7, there: true, star: true, keys: [[0, 'eat', 0], [0.5, 'eat', 0], [0.7, 'eat2', 0.18], [1.2, 'eat2', 0], [1.34, 'see', 0.12, 'out'], [1.9, 'see', 0], [2.06, 'eat', 0.14], [2.3, 'eat', 0], [2.5, 'teB', 0.18, 'out'], [2.7, 'stLd', 0.18, 'in'], [2.95, 'stTg', 0.2], [3.2, 'stTg', 0], [3.4, 'stOn', 0.18, 'out'], [3.56, 'stBk', 0.14, 'in'], [3.9, 'stBk', 0], [4.7, 'idle', 0.4]],
  cues: [[0.2, () => Sfx.play('clBite', 0)], [1.3, () => Sfx.play('clWhoa', 0)], [2.05, () => Sfx.play('clBite', 0)], [2.66, () => Sfx.play('clStep', 0)], [2.95, () => Sfx.play('clCreak', 0)], [3.5, (V, v, t) => { Sfx.play('clPackHit', 0); Sfx.play('clRattle', 0.02, { n: 14 }); V.shake = { t0: t, amp: 2, len: 0.2 }; for (const d of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 6, t0: t }); }]],
};
// HOW THEY FALL: they sit down, look at the sky, shrug. Then the ember comes out, has them by the straps, and they're off, waving
const CL_TAKE = 2.1;
FALL.climber = { len: 4.6, lie: 0.3, keys: [[0, 'hurt', 0.1, 'out'], [0.4, 'dazed', 0.3], [0.8, 'down', 0.3, 'in'], [1.4, 'down', 0], [1.6, 'well', 0.2], [1.9, 'well', 0], [2.1, 'down', 0.2], [CL_TAKE + 0.5, 'down', 0], [CL_TAKE + 0.7, 'gbA', 0.2], [4.6, 'gbA', 0]],
  cues: [[0.76, (V, v, t) => { Sfx.play('clThump', 0); Sfx.play('clRattle', 0.03, { n: 9 }); V.shake = { t0: t, amp: 3, len: 0.24 }; for (const d of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 7, t0: t }); }], [1.62, () => Sfx.play('clAhh', 0)], [CL_TAKE, (V, v, t) => { v.clTake = t; Sfx.play('clEmber', 0, { up: 1 }); }], [CL_TAKE + 0.6, () => Sfx.play('clRattle', 0, { n: 10 })]],
};
{ const st0 = ART.climber.state; ART.climber.state = function (v, p, t, a) {          // (up by the straps, a jerk first and then away over the back of the stage)
  if (v.clTake != null && v.u.down) { const s = t - v.clTake - 0.55; p.pn = 0; if (s > 0) { const k = clamp(s / 2.2, 0, 1); v.lift = (v.lift || 0) - 14 * clOutE(s, 0, 0.2) - 300 * k * k; v.x += Math.round(110 * k * k * k); p.ff = 4 + 3 * Math.sin(t * 9); p.fb = -4 - 3 * Math.sin(t * 9); p.ffy = 2; p.fby = 3; p.face = 2; const wv = Math.sin(t * 11); p.rEx = 10; p.rEy = -30; p.rHx = 14 + 3 * wv; p.rHy = -39; p.lEx = 5; p.lEy = -20; p.lHx = 8; p.lHy = -24; p.tip = 8; } } else if (!v.u.down) v.clTake = null;
  return st0.call(this, v, p, t, a);
}; }

Object.assign(SOUNDS, {
  clStep(S, t, o = {}) { S.thump(t, { f0: 150, f1: 70, dur: 0.08, gain: 0.26 }); S.burst(t, { dur: 0.016, f: 700, q: 1.4, gain: 0.08 }); S.burst(t + 0.03, { dur: 0.012, f: o.i ? 2300 : 1900, q: 5, gain: 0.05 }); },
  clRattle(S, t, o = {}) { const n = o.n || 5; for (let i = 0; i < n; i++) { const h = (i * 0.618) % 1, at = t + 0.03 * i + 0.02 * h, g = 0.075 * (1 - 0.7 * i / n); if (i % 3 === 0) S.tone(at, 0.09, { type: 'triangle', f0: 1500 + 900 * h, f1: 1460 + 900 * h, gain: g * 0.7, attack: 0.001 }); else if (i % 3 === 1) S.burst(at, { dur: 0.014, f: 900 + 900 * h, q: 4, gain: g * 1.5 }); else S.tone(at, 0.05, { type: 'sine', f0: 3000 + 500 * h, f1: 2900, gain: g * 0.4, attack: 0.001 }); } },
  clBuckle(S, t) { S.burst(t, { dur: 0.012, f: 2600, q: 4, gain: 0.2 }); S.burst(t + 0.05, { dur: 0.016, f: 1500, q: 3, gain: 0.16 }); },
  clWhoom(S, t, o = {}) { const i = o.i || 0; S.noise(t - 0, 0.34, { filter: 'bandpass', f0: 240 + 60 * i, f1: 620 + 160 * i, q: 1.2, gain: 0.3, attack: 0.15 }); S.tone(t, 0.3, { type: 'sine', f0: 90 + 14 * i, f1: 130 + 20 * i, gain: 0.08, attack: 0.12 }); },
  clSwing(S, t, o = {}) { S.noise(t, 0.2, { filter: 'bandpass', f0: 900 + 200 * (o.i || 0), f1: 2800, q: 1.4, gain: 0.2, attack: 0.09 }); },
  clThud(S, t) { S.burst(t, { dur: 0.03, f: 900, q: 1, gain: 0.36 }); S.thump(t, { f0: 140, f1: 34, dur: 0.4, gain: 0.95 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1100, f1: 160, gain: 0.32, attack: 0.003 }); },
  clThump(S, t) { S.thump(t, { f0: 190, f1: 52, dur: 0.24, gain: 0.75 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 900, f1: 260, gain: 0.26, attack: 0.003 }); },
  clPackHit(S, t) { S.thump(t, { f0: 170, f1: 80, dur: 0.12, gain: 0.42 }); S.noise(t, 0.1, { filter: 'lowpass', f0: 1300, f1: 400, gain: 0.26, attack: 0.002 }); },
  clGrab(S, t) { S.burst(t, { dur: 0.02, f: 1000, q: 1.3, gain: 0.3 }); S.thump(t, { f0: 220, f1: 120, dur: 0.08, gain: 0.3 }); }, clPuffS(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 800, f1: 260, gain: 0.24, attack: 0.012 }); S.thump(t, { f0: 130, f1: 70, dur: 0.12, gain: 0.3 }); },
  clFall(S, t) { S.tone(t, 0.26, { type: 'sine', f0: 900, f1: 360, gain: 0.07, attack: 0.03 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 700, f1: 2200, q: 1.2, gain: 0.16, attack: 0.18 }); },
  clWhoa(S, t) { S.tone(t, 0.1, { type: 'triangle', f0: 420, f1: 620, gain: 0.07, attack: 0.01 }); S.tone(t + 0.11, 0.18, { type: 'triangle', f0: 640, f1: 430, gain: 0.07, attack: 0.01 }); }, clAhh(S, t) { S.tone(t, 0.34, { type: 'triangle', f0: 560, f1: 330, gain: 0.05, attack: 0.05 }); },
  clEmber(S, t, o = {}) { const k = o.up || 1; S.noise(t, 0.6 * k, { filter: 'bandpass', f0: 420, f1: 1500, q: 0.8, gain: 0.2, attack: 0.1 }); for (const [i, f] of [392, 523, 659].entries()) S.tone(t + i * 0.05, 0.5 * k, { type: 'sine', f0: f, f1: f * 1.01, gain: 0.045, attack: 0.04 }); }, clLetGo(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 660, f1: 990, gain: 0.07, attack: 0.005 }); S.noise(t, 0.14, { filter: 'highpass', f0: 2600, f1: 4200, gain: 0.05, attack: 0.02 }); },
  clFocus(S, t, o = {}) { const f = 523 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14][o.n || 0] / 12); S.tone(t, 0.2, { type: 'triangle', f0: f, f1: f, gain: 0.05, attack: 0.003 }); }, clSquelch(S, t, o = {}) { const n = o.n || 1; S.noise(t, 0.2, { filter: 'bandpass', f0: 520 - 70 * n, f1: 240, q: 2.6, gain: 0.3, attack: 0.03 }); S.tone(t + 0.06, 0.12, { type: 'sine', f0: 210, f1: 110 - 10 * n, gain: 0.13, attack: 0.02 }); },
  clPopS(S, t) { S.tone(t, 0.09, { type: 'sine', f0: 180, f1: 620, gain: 0.16, attack: 0.004 }); S.burst(t + 0.05, { dur: 0.02, f: 900, q: 1.4, gain: 0.16 }); }, clCreak(S, t) { for (let i = 0; i < 7; i++) S.tone(t + i * 0.032, 0.05, { type: 'sawtooth', f0: 130 + 13 * i, f1: 118 + 13 * i, gain: 0.03, attack: 0.01 }); },
  clPour(S, t) { for (let i = 0; i < 12; i++) S.tone(t + i * 0.045, 0.06, { type: 'sine', f0: 520 + 46 * i + 60 * ((i * 5) % 3), f1: 640 + 46 * i, gain: 0.035, attack: 0.01 }); }, clSip(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 1500, f1: 2900, q: 3, gain: 0.08, attack: 0.1 }); }, clBite(S, t) { S.burst(t, { dur: 0.03, f: 1900, q: 1.1, gain: 0.24 }); S.burst(t + 0.05, { dur: 0.024, f: 1300, q: 1.3, gain: 0.14 }); },
});
