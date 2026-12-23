'use strict';
// THE SECRET BOSS, FORM 4: THE LAST CUT: how it looks (2026-12-23). Blows and times: nobody4e-moves.js (N4_LAST). Loads after nobody4-road.js.
// The three swords go together into one (SH.n4last: the long one in front, the split one in the middle, the heavy one behind, each stopping short of the next). Every cut is a
// line right across the picture, through whoever it was (lsS works out where), and he goes along it. The picture behind everybody is really cut along them (lsStage): it comes
// apart a little while he stands there, breaks when he puts the point down, and comes back together.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 });
  P.lsSee = A({ pk: 1, rt: -3, tip: 6, ff: 5, fb: -5, ey: 1, cl: 0.3 }); P.lsUp = A({ rHx: 3, rHy: -55, rt: -8, hx: 0, ff: 8, fb: -7, drop: 1, tip: 14, ey: 1, cl: 0.7 });
  // on his shoulder, and he looks somewhere else
  P.lsRest = A({ rHx: 7, rHy: -40, rt: -5, hx: -1, ff: 6, fb: -4, tip: 26, ey: 1, cl: 0.25 });
  P.lsDraw = A({ pl: 0, rHx: -13, rHy: -24, lHx: 14, lHy: -30, rt: 26, hx: -3, ff: 15, fb: -14, drop: 11, tip: -8, ey: 2, cl: 0.5 }); P.lsGo = A({ pl: 0, rHx: 20, rHy: -30, lHx: -15, lHy: -30, rt: 30, hx: 7, ff: 19, fb: -19, fby: 5, drop: 8, tip: -14, ey: 2, cl: 2.2 });
  P.lsStand = A({ rHx: 7, rHy: -40, rt: -2, ff: 5, fb: -5, tip: 10, ey: 0, cl: 0.2 }); P.lsLift = A({ pl: 0, rHx: 2, rHy: -57, lHx: -3, lHy: -53, rt: -16, hx: -2, ff: 9, fb: -8, drop: -1, tip: 20, ey: 1, cl: 1 });
  P.lsSet = A({ pl: 0, rHx: 15, rHy: -36, lHx: 11, lHy: -39, rt: 24, hx: 3, ff: 14, fb: -13, drop: 10, tip: -14, ey: 0, cl: 2 }); P.lsUp2 = A({ rHx: 10, rHy: -42, rt: -2, ff: 7, fb: -6, tip: 8, ey: 1, cl: 0.4 });
}
const LS_LEN = 186, LS_GRIP = 11;
{
  // s along it from the end of the grip, w across it (below 0 the edge). n: how many of the three are on it yet
  const at = (s, w, n = 3) => {
    const a = Math.abs(w); if (s < 26) return s < 3 ? (a < 3.4 ? [3] : null) : a < 2.6 ? [((s + w * 0.9) % 5 + 5) % 5 < 1.2 ? 6 : w < -1 ? 9 : w > 1.4 ? 7 : 8] : null;
    const L = w < -5.6, C = w > 5.4, k = L ? 0 : C ? 2 : 1; if (k >= n && !(k === 1 && n > 0 && s < 34)) return null; const in0 = L ? lerp(-7, -15, clamp((s - 26) / 12, 0, 1)) : 0;
    if (L) { const tip = 185 - (w + 15) * 2.3; if (w < in0 || s > tip) return null; if (w < in0 + 1.5 || s > tip - 1.6) return [5]; if (w < in0 + 3) return [4]; return [w > -7 ? 0 : 2, Math.abs(w + 9.4 + 1.2 * Math.sin(s * 0.06)) < 1 && s > 44 && s < 160 ? [s * 0.026, 2] : null]; }
    if (C) { const o = lerp(6, 15.5, clamp((s - 30) / 9, 0, 1)), tip = 138 - (15.5 - w) * 1.1; if (w > o || s < 30 || s > tip) return null; if (s > tip - 1.6) return [4]; if (w > o - 1.6) return [3]; const c = 10 + 1.6 * Math.sin(s * 0.07), z = Math.abs(w - c); return [w < 6.6 ? 0 : 1, s > 46 && s < 124 && z < 2.6 ? [s * 0.03 + 2 + w * 0.04, z < 0.9 ? 2 : z < 1.8 ? 1 : 0] : null]; }
    const tip = 163 - a * 2.6; if (s > tip) return null; if (s > tip - 1.6) return [5]; if (s % 37 < 2.4 && a > 3 && s > 38) return [4]; if (a < 1.3 && s > 36 && s < 150) return hash2(Math.floor(s / 5), 2, 5) < 0.84 ? [5, a < 0.7 ? null : [s * 0.04, 2]] : [0]; return [a > 4.6 ? 0 : w < 0 ? 2 : 1];
  };
  NobMetal.SH.n4last = { L: LS_LEN, W: 18, at }; NobMetal.SH.n4lastB = { L: LS_LEN, W: 18, at: (s, w, n) => at(s, -w, n) };
}
// where each cut goes: from S through whoever it is at (c) to E, z: which way across, v: the line. P: where he stands afterwards
const LS_SL = [0, -32, 50, -7, -56];
function lsS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), C = [], K = [[0, H.x, H.y, 0], [N4_LAST.low, H.x, H.y, 0]], hm = { x: H.x, y: H.y - 26 };
  N.T.forEach((u, i) => {
    const z = i % 2 ? -d : d, c = { x: u.x, y: u.y - 26 }; let vx, vy; if (!i) { const l = Math.hypot(c.x - hm.x, c.y - hm.y); vx = (c.x - hm.x) / l; vy = (c.y - hm.y) / l; } else { const r = LS_SL[i] * D2R; vx = z * Math.cos(r); vy = Math.sin(r); }
    const lim = (g, R) => { while (R > 44) { const x = c.x + vx * g * R, y = c.y + vy * g * R; if (x > 52 && x < 588 && y > 44 && y < u.y - 18) break; R -= 4; } return { x: c.x + vx * g * R, y: Math.min(u.y - 25, c.y + vy * g * R) }; }, S = i ? lim(-1, 150) : hm, E = lim(1, 118), row = u.y + 1, up = q => Math.max(0, row - 26 - q.y), t = N.L[i];
    C.push({ u, c, z, vx, vy, S, E, row, an: Math.atan2(vy, vx) / D2R }); if (i) K.push([t - 0.15, S.x, row, up(S)]); K.push([t - 0.055, S.x - vx * 5, i ? row : H.y, i ? up(S) : 0], [t + 0.055, E.x, row, up(E)], [t + 0.14, E.x + vx * 7, row, up(E)]);
  });
  const Q = { x: clamp(H.x - d * 6, 90, 550), y: H.y + 2 }; K.push([N.e + 0.44, Q.x, Q.y, 0], [N.Z + 9, Q.x, Q.y, 0]); return (N.X = { d, H, C, Q, p: N4.path(K) });
}
// which way it points, the way he sees it (0 in front of him, 90 up), and whether the edge goes over the top (1) or comes up from under (-1)
function lsKeys(a) {
  const N = a.nb; if (N.K) return N.K; const G = N4_LAST, L = N.L, K = [[0, 90], [G.join[2] + 0.24, 90], [G.rest, 137, smooth], [G.low - 0.28, 137], [G.low, 196, smooth], [L[0] - 0.09, 203]];
  L.forEach((t, i) => { const un = i % 2, q = k => k * k; if (un) K.push([t, 358, q], [t + 0.11, 402, easeOut], [t + 0.111, 42]); else K.push([t, 2, q], [t + 0.11, -40, easeOut]); if (i < 4) K.push([L[i + 1] - 0.18, i % 2 ? 160 : 192, smooth], [L[i + 1] - 0.08, i % 2 ? 166 : 200]); });
  K.push([N.e + 0.42, 137, smooth], [N.Z - 0.42, 137], [N.Z - 0.24, 99, smooth], [N.Z - 0.08, 104], [N.Z, -66, k => k * k], [N.Z + 1.55, -66], [N.Z + 1.85, 60, smooth], [N.Z + 2.2, 84]); return (N.K = K);
}
const lsPart = (a, t) => { let n = 0; for (const j of N4_LAST.join) if (t >= j) n++; return n; };
const LS_ACT = e => { const a = e.a; if (View.F.act !== a) { e.life = 0; return null; } return N3.now(a); };
N4.WIDE.nobLast = (a, s) => 1;
// the wing: straight up while they go together, swept back while he goes, and open, right across, when it all breaks
N4.WING.nobLast = (a, s) => {
  const N = a.nb, G = N4_LAST, q = N3.how(a), cut = q === 'early' ? 1 - smooth(N4.U(s, a.lastL - a.t0, a.lastL - a.t0 + 0.4)) : 1, m = smooth(N4.U(s, 0.6, 1.1)) * (1 - smooth(N4.U(s, N.Z + 2.2, N.Z + 2.9))) * cut;
  const an = nobKeyed([[0, 236], [1.0, 284, smooth], [1.95, 288], [2.45, 192, smooth], [G.low - 0.2, 188], [G.low + 0.2, 226, smooth], [N.L[0] - 0.05, 220], [N.L[0], 188, easeOut], [N.e + 0.1, 190], [N.e + 0.6, 262, smooth], [N.Z - 0.3, 268], [N.Z - 0.06, 250, smooth], [N.Z + 0.12, 302, easeOut], [N.Z + 1.6, 292, smooth], [N.Z + 2.4, 236, smooth]], s);
  return { an, m, sc: nobKeyed([[0, 1], [1.2, 1.5, smooth], [G.low, 1.1, smooth], [N.e + 0.2, 1.1], [N.Z - 0.06, 1.2, smooth], [N.Z + 0.14, 2.5, easeOut], [N.Z + 1.5, 2.3], [N.Z + 2.4, 1, smooth]], s), sp: s > N.Z - 0.05 && s < N.Z + 1.6 ? 0.95 : 0.6, st: s > N.L[0] && s < N.e + 0.2 ? 0.4 : 1 };
};
N4.add('nobLast', {
  way(a, t) {
    const X = lsS(a), N = a.nb, H = a.actor, q = N3.how(a), E = q === 'end' ? N3.end(a, t) : -1, p = X.p(Math.min(t, N.Z + 1)), o = { x: p[0], y: p[1], up: Math.max(0, p[2]), face: 1, roll: 0 };
    for (let i = 0; i < 5; i++) { const c = X.C[i], L = N.L[i]; if (t < (i ? (N.L[i - 1] + L) / 2 : -1)) break; o.face = c.z === X.d ? 1 : -1; const k = castBump(t, L - 0.12, L + 0.3, 0.07, 0.16); o.roll = i ? (c.vx > 0 ? 1 : -1) * clamp(Math.asin(clamp(c.vy, -1, 1)) / D2R, -52, 52) * 0.75 * k : 0; }
    if (t > N.e + 0.3) o.face = -1; if (E > 2.4) { const h = smooth(N4.U(E, 2.5, 3.24)); o.x = lerp(o.x, H.x, h); o.y = lerp(o.y, H.y, h); o.up = 4 * 26 * h * (1 - h); if (E > 2.46) o.face = 1; } return o;
  },
  blades(a, t) {
    const X = lsS(a), N = a.nb, J = N4_LAST.join, q = N3.how(a), E = N3.end(a, t), off = q === 'early' ? 1 - N4.U(E, 0.1, 0.6) : q === 'end' ? 1 - N4.U(E, 2.3, 2.95) : 1, H = N4.hands(a, t), h = H.h[0], n = lsPart(a, t), an = N4.face(H, nobKeyed(lsKeys(a), t)), row = N4.at(a, t).y + (t > 2.2 && t < N4_LAST.low - 0.2 || t > N.e + 0.3 && t < N.Z - 0.3 ? -0.6 : 0.7);
    return [0, 1, 2].map(i => {
      if (off < 1) return off <= 0 ? null : { k: off, x: h.x, y: h.y - 30, a: an, sc: 2.2, row, arc: 16 };          // (they come apart again, each to its own place)
      const k = N4.U(t, J[i] - 0.42, J[i]); if (k <= 0) return null; if (k < 1) return { k: k * k * (3 - 2 * k) * 0.999, x: h.x + (i - 1) * 7 * (1 - k), y: h.y - 4 - 46 * (1 - k), a: an, sc: lerp(1, 2.9, k), row: row + 0.1 * i, arc: 34, spin: i === 1 ? -1 : 1 };
      return { k: 1, x: h.x, y: h.y, a: an, row, draw: i ? () => {} : (g, T) => { const fl = t > N.Z - 0.03 && t < N.Z + 1.7, fsh = J.some(z => t >= z && t < z + 0.05) || t >= N.Z && t < N.Z + 0.05, un = (() => { for (let j = 0; j < 5; j++) if (t < N.L[j] + 0.2) return j % 2; return 0; })(), side = (H.f > 0 ? 1 : -1) * (un && t > N.L[0] ? -1 : 1); NobMetal.draw(g, side > 0 ? 'n4lastB' : 'n4last', h.x, h.y, an, T, { s: LS_GRIP, cut: n, flash: fsh, floor: fl ? X.Q.y + 2 : undefined }); } };
    });
  },
  toss(a, T, u) {
    const X = lsS(a), N = a.nb, b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, dead = N4.out(a, u, T), i = N.R.indexOf(u);
    if (b.def.k === 'shut') { if (nobSafe(b)) return s < 0.9 ? { x: X.d * 9 * easeOut(N4.U(s, 0, 0.12)) * (1 - smooth(N4.U(s, 0.5, 0.9))) + 0.01, up: 0, roll: 0, pose: 'guard', w: 1 - smooth(N4.U(s, 0.55, 0.9)) } : null; return N4.fly(s, { D: 0.98, x: X.d * (16 + 9 * i), h: 74 + 14 * i, r: X.d * (i % 2 ? -2 : 2), lie: 0.6, dead }); }
    const c = X.C[b.ls], z = Math.sign(c.vx); if (nobSafe(b)) return N4.held(s); if (dead) return N4.fly(s, { D: 0.6, x: z * 26, h: 34, r: z, dead: true }); const w = castBump(s, 0, 0.5, 0.03, 0.4); return { x: z * 10 * w + 0.01, up: 9 * castBump(s, 0, 0.34, 0.06, 0.26), roll: z * 34 * w, pose: 'hurt', w };
  },
  cam(a, s, c) {
    const X = lsS(a), N = a.nb, H = a.actor, d = X.d, G = N4_LAST, e = a.done ? a.lastL - a.t0 : 1e9, Z = N.Z, K = [[0.2, 0.8, { x: H.x + d * 30, y: H.y - 104, z: 1.22 }], [G.join[2], G.join[2] + 0.1, { x: H.x + d * 24, y: H.y - 102, z: 1.27 }], [G.rest, G.rest + 0.45, { x: H.x - d * 26, y: H.y - 74, z: 1.62 }], [G.low - 0.2, G.low + 0.3, { x: lerp(H.x, AW / 2, 0.4), y: H.y - 46, z: 1.5 }], [G.low + 0.55, N.L[0] - 0.06, N3.WIDE], [N.e + 0.5, Z - 0.5, { x: lerp(X.Q.x, AW / 2, 0.45), y: X.Q.y - 58, z: 1.42 }], [Z - 0.02, Z + 0.12, N3.WIDE]];
    if (N3.how(a) === 'early') return K.filter(q => q[0] < e).concat([[e + 0.4, e + 1.1, c]]); if (a.done) K.push([Z + 2.2, Z + 3.0, c]); return K;
  },
  act(a, d, Sp) {
    const N = a.nb, G = N4_LAST; G.join.forEach((t, i) => { Sp('n4Leave', Math.max(0.02, t - 0.5)); Sp('lsJoin' + i, t); }); Sp('nobCloth', 2.2); Sp('nobYawn', 2.5); Sp('nobCloth', 3.1); Sp('lcHush', G.low + 0.2); N.L.forEach((t, i) => Sp(i % 2 ? 'hfSwish1' : 'hfSwish0', t - 0.1)); Sp('nobCloth', N.e + 0.3); Sp('lsLoose', N.e + 0.6); Sp('nobRise', N.Z - 0.44); Sp('hfSwish1', N.Z - 0.1); View.nmShake = G.join.map((t, i) => ({ t: a.t0 + t, amp: 4 + 3 * i }));
    Fx.kind('lsStage', { a, floor: true, t0: a.t0 + 0.5, life: 60 }); Fx.kind('lsArc', { a, t0: a.t0 + 3.6, life: 60 }); Fx.kind('lsJoin', { a, t0: a.t0 + 0.5, life: 3 });
  },
  land(a, u, k, hit, d, Sp, e) {
    const X = lsS(a), N = a.nb; if (k === 'cut') { const c = X.C[e.blow.ls]; Sp('n4Slice'); Sp('lsLine', 0.01); N3.shake(7, Math.sign(c.vx), 0.2); if (hit) Fx.kind('lsWound', { hitBehind: u, x: c.c.x, y: c.c.y, a: c.an, t0: e.t, life: 0.42, sd: e.blow.ls }); Fx.kind('lsFeathers', { x: c.S.x, y: c.S.y, vx: c.vx, vy: c.vy, t0: e.t, life: 1.5, sd: e.blow.ls }); return; }
    if (!N.f1) { N.f1 = 1; Sp('lsBreak'); Sp('n4Break'); N3.shake(20, 0, 0.6); Sp('lsBack', N4_LAST.back); View.nmShake = [{ t: e.t + N4_LAST.back + 0.2, amp: 11 }]; Fx.kind('n4Rocks', { x: X.Q.x - d * 26, y: X.Q.y, n: 14, v: 240, w: 50, sd: 33, big: 1, t0: e.t, life: 1.3 }); }
    // (every cut that went through them opens at once)
    if (hit) { X.C.forEach((c, i) => { if (c.u === u && !N.held[i]) Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 26, a: c.an, n: 3, L: 96, w: 5, gap: 9, sd: 21 + i, t0: e.t, life: 0.5 }); }); Sp('nobFlat', 0.98); N3.dust(u.x + X.d * 20, u.y, 8, 0.98); }
  },
});
Object.assign(FX_KINDS, {
  // the picture, cut. Behind everybody: what has been drawn of it so far is taken, divided along the lines there are, and each piece put back a little way from where it was
  lsStage(q, e) {
    const t = LS_ACT(e); if (t == null) return; const a = e.a, N = a.nb, X = lsS(a), U = N4.U, G = N4_LAST, how = N3.how(a), e0 = a.done ? a.lastL - a.t0 : 1e9, early = how === 'early', Z = N.Z, s = early ? -1 : t - Z, back = early ? U(t, e0 + 0.4, e0 + 0.6) : U(s, G.back, G.back + 0.2), on = X.C.map((c, i) => ({ c, i, s: t - N.L[i] })).filter(o => o.s >= 0 && !(early && N.L[o.i] > e0 + 0.01));
    // the light goes down as he does
    const dk = 0.42 * smooth(U(t, 0.7, 1.7)) * (1 - 0.35 * smooth(U(t, G.rest, G.rest + 0.4))) + 0.2 * smooth(U(t, G.low - 0.2, G.low + 0.4)), dark = dk * (1 - (early ? U(t, e0 + 0.5, e0 + 1) : smooth(U(s, G.back + 0.1, G.back + 0.9)))), veil = () => { if (dark > 0.01) { q.fillStyle = 'rgba(8,6,18,' + dark.toFixed(3) + ')'; q.fillRect(-60, -60, AW + 120, AH + 120); } };
    if (!on.length || back >= 1) { veil(); if (on.length) FX_KINDS.lsLines(q, on, t, 0, 1 - (early ? U(t, e0 + 0.6, e0 + 1.2) : U(s, G.back + 0.2, G.back + 0.9)), N, true); return; }
    const loose = smooth(U(t, N.e + 0.35, Z - 0.45)), brk = s >= 0, sep = i => (N.held[i] && !brk ? 0 : (1.2 + 1.6 * easeOut(U(t, N.L[i], N.L[i] + 0.1)) + 5 * loose) * (1 - back)), fl = brk ? 1 - (back > 0 ? 1 - (1 - back) ** 2 : 0) : 0, out = brk ? (26 * easeOut(U(s, 0, 0.1)) + 430 * Math.min(s, 0.95) ** 1.35) * fl : 0;
    const key = on.length; if (N.pk !== key) { N.pk = key; N.pc = lsCutUp(on); } const Sc = lcScene(N); if (!Sc) return; const G2 = Sc.g, T = new DOMMatrix([Sc.S, 0, 0, Sc.S, Sc.P, Sc.P]), Ti = T.inverse(), p = Sc.pad, W = Sc.W, H = Sc.H;
    // what is behind it: nothing, and a little of the shine
    G2.save(); G2.setTransform(T); G2.fillStyle = '#07060c'; G2.fillRect(-60, -60, AW + 120, AH + 120);
    if (brk) { const y0 = X.Q.y + 1, g = easeOut(U(s, 0, 0.16)) * fl; for (let i = 0; i < 34; i++) { const h = k => hash2(i, 91, k), x = X.Q.x + (h(1) - 0.5) * 2 * 620 * g, y = y0 + 3 + 46 * h(2), l = (20 + 90 * h(3)) * g; G2.fillStyle = h(4) > 0.55 ? N4.oil(i) : '#2c2844'; G2.fillRect(Math.round(x - l / 2), Math.round(y), Math.round(l), 1); } G2.fillStyle = '#ffffff'; G2.fillRect(Math.round(X.Q.x - 640 * g), Math.round(y0), Math.round(1280 * g), 1); G2.fillStyle = N4.oil(t * 8); G2.fillRect(Math.round(X.Q.x - 640 * g), Math.round(y0 + 1), Math.round(1280 * g), 1); }
    for (const [j, o] of N.pc.entries()) {
      let ox = 0, oy = 0; for (const [i, z] of o.side) { const c = X.C[i], m = sep(i); ox += -c.vy * z * m; oy += c.vx * z * m; } let r = 0; if (brk) { const h = k => hash2(j, 17, k), dx = o.x - AW / 2, dy = o.y - 190, l = Math.hypot(dx, dy) || 1; ox += dx / l * out * (0.7 + 0.7 * h(1)); oy += dy / l * out * (0.6 + 0.6 * h(2)) + 320 * Math.min(s, 0.95) ** 2 * fl * h(3); r = (h(4) - 0.5) * 1.5 * Math.min(s, 0.95) * fl; }
      if (o.x + ox < -260 || o.x + ox > AW + 260 || o.y + oy > AH + 260 || o.y + oy < -260) continue; const D = new DOMMatrix().translate(o.x + ox, o.y + oy).rotate(r / D2R).translate(-o.x, -o.y), M = T.multiply(D), path = g => { g.beginPath(); o.P.forEach((v, k) => (k ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); }; G2.save(); G2.setTransform(M); path(G2); G2.clip(); G2.setTransform(M.multiply(Ti)); const A = o.b, bx = clamp(Math.floor(A[0] * T.a + T.e) - 2, 0, W), by = clamp(Math.floor(A[1] * T.d + T.f) - 2, 0, H), bw = clamp(Math.ceil(A[2] * T.a + T.e) + 2, 0, W) - bx, bh = clamp(Math.ceil(A[3] * T.d + T.f) + 2, 0, H) - by; if (bw > 0 && bh > 0) G2.drawImage(p, bx, by, bw, bh, bx, by, bw, bh); G2.restore();
      if (brk) { q.save(); q.translate(o.x + ox, o.y + oy); q.rotate(r); q.translate(-o.x, -o.y); path(q); q.lineWidth = 1.6; q.strokeStyle = '#ffffff'; q.stroke(); q.lineWidth = 0.8; q.strokeStyle = N4.oil(j); q.stroke(); q.restore(); }
    }
    G2.restore(); veil(); if (!brk) FX_KINDS.lsLines(q, on, t, sep, 1, N);
  },
  // each line itself: black where the picture has gone from, one lip of it white, the other with the colours running along it. In runs of pixels, the way a line is drawn
  lsLines(q, on, t, sep, al, N, shut) {
    if (al <= 0) return; for (const { c, i, s } of on) {
      const g = easeOut(clamp(s / 0.055, 0, 1)), fat = shut ? 0 : 4.5 * Math.exp(-s * 11), w = shut ? 0.6 : Math.max(N.held[i] ? 0.5 : 0.9, (typeof sep === 'function' ? sep(i) : 0)) + fat, flat = Math.abs(c.vx) > Math.abs(c.vy), m = flat ? c.vy / c.vx : c.vx / c.vy, R = 780, n0 = flat ? c.c.x : c.c.y, k0 = flat ? c.c.y : c.c.x, lo = flat ? -30 : -30, hi = flat ? AW + 30 : AH + 30, dir = flat ? Math.sign(c.vx) : Math.sign(c.vy) || 1, th = w * Math.hypot(1, m), run = clamp(Math.floor(1 / Math.max(0.06, Math.abs(m))), 1, 12);
      const st = flat ? c.S.x : c.S.y, a0 = dir > 0 ? lo : hi, len = (hi - lo) * g; for (let z = 0; z < len; z += run) { const v = a0 + dir * z, u = k0 + (v - n0) * m; if (al < 1 && hash2(v >> 3, i, 7) > al || N.held[i] && !fat && ((v >> 3) & 3) === 0) continue; const b = (o, h, col) => { q.fillStyle = col; const V = Math.round(v), O = Math.round(u + o), Hh = Math.max(1, Math.round(h)); if (flat) q.fillRect(V, O, run + 1, Hh); else q.fillRect(O, V, Hh, run + 1); }; if (!shut) b(-th, th * 2, s < 0.05 ? '#ffffff' : '#07060c'); b(-th - 0.6, 1, '#ffffff'); if (s > 0.04 && !shut) b(th - 0.4, 1, N4.oil(v / 26 + t * 9 + i)); }
    }
  },
  // where the big one has just been
  lsArc(q, e) {
    const t = LS_ACT(e); if (t == null) return; const a = e.a, N = a.nb; if (N3.how(a) === 'early' && t > a.lastL - a.t0 + 0.1) return; const K = lsKeys(a), f = s => { const H = N4.hands(a, s); return { x: H.h[0].x, y: H.h[0].y, a: N4.face(H, nobKeyed(K, s)) }; };
    for (const L of N.L) if (t > L - 0.06 && t < L + 0.17) N4.smear(q, f, Math.min(t, L + 0.11), 70, LS_LEN - LS_GRIP - 2, 0.085 * (1 - smooth(N4.U(t, L + 0.08, L + 0.17))) + 0.004, { hue: L * 5 }); if (t > N.Z - 0.08 && t < N.Z + 0.12) N4.smear(q, f, Math.min(t, N.Z), 60, LS_LEN - LS_GRIP - 2, 0.075 * (1 - smooth(N4.U(t, N.Z + 0.01, N.Z + 0.12))) + 0.004, { hue: 1, floor: lsS(a).Q.y + 2 });
  },
  // the three going together: each time, light off both edges of it, all the way up, and what they shook off
  lsJoin(q, e) {
    const t = LS_ACT(e); if (t == null) return; const a = e.a, H = N4.hands(a, t), h = H.h[0]; N4_LAST.join.forEach((J, i) => { const s = t - J; if (s < 0 || s > 0.5) return; const u = s / 0.5, L = [178, 156, 136][i]; for (let k = 0; k < 26 + 8 * i; k++) { const r = z => hash2(k, i + 3, z), y = h.y - 14 - L * r(1), z = k % 2 ? 1 : -1, x = h.x + z * (8 + (50 + 90 * r(2)) * easeOut(u)), l = (12 + 30 * r(3)) * (1 - u); q.fillStyle = r(4) > 0.6 ? N4.oil(k + i) : '#ffffff'; q.fillRect(Math.round(z > 0 ? x : x - l), Math.round(y + 26 * u * u), Math.max(1, Math.round(l)), r(5) > 0.7 ? 2 : 1); } if (s < 0.09) { q.fillStyle = '#ffffff'; for (let y = 0; y < L; y += 2) { const w = 10 * (1 - y / L) * (1 - s / 0.09) + 1; q.fillRect(Math.round(h.x - w), Math.round(h.y - 14 - y), Math.round(w * 2), 2); } } });
  },
  // through whoever it was: one long thin leaf of black, open in the middle, and shut
  lsWound(q, e, u, dt) { const c = Math.cos(e.a * D2R), s = Math.sin(e.a * D2R), L = 92 * easeOut(clamp(dt / 0.05, 0, 1)), o = 10 * Math.sin(Math.min(1, 0.25 + dt / 0.4) * Math.PI); for (let l = -L; l <= L; l++) { const k = 1 - Math.abs(l) / 93, w = Math.max(0, o * k * k); if (w < 0.4) continue; for (let j = -w; j <= w; j += 0.8) { q.fillStyle = j < -w + 1.2 ? '#ffffff' : j > w - 1.8 ? N4.oil((l + 90) / 13 + dt * 14) : '#0a0914'; q.fillRect(Math.round(e.x + c * l - s * j), Math.round(e.y + s * l + c * j), 1, 1); } } },
  // what he leaves where he was: feathers, drawn along after him and then let go
  lsFeathers(q, e, u, dt) { for (let i = 0; i < 6; i++) { const h = k => hash2(i, e.sd + 5, k), g = (1 - Math.exp(-6 * dt)) / 6, v = 180 + 420 * h(1), x = e.x + e.vx * (v * g + 60 * h(2)) + 8 * Math.sin(dt * 5 + i), y = e.y + e.vy * (v * g + 60 * h(2)) + (h(3) - 0.5) * 24 + 34 * dt * dt, a = Math.sin(dt * 5 + i * 2) * 0.9 + (e.vx > 0 ? 0 : Math.PI), l = 7 + 5 * h(4); if (hash2(i, 3, e.sd) < (u - 0.6) * 2.5) continue; for (let k = 0; k < l; k++) { const X = x + Math.cos(a) * (k - l / 2), Y = y + Math.sin(a) * (k - l / 2), w = k < 2 || k > l - 2 ? 1 : 2; q.fillStyle = k < l * 0.4 ? '#aba8c8' : '#d2d0e6'; q.fillRect(Math.round(X), Math.round(Y), 1, w); } } },
});
FX_FLOOR.add('lsStage');
// the picture's own shape divided by each line in turn: pieces with their corners (P), middle (x, y), box (b), and which side of each line they are on
function lsCutUp(on) {
  let L = [{ P: [[-40, -40], [AW + 40, -40], [AW + 40, AH + 40], [-40, AH + 40]], side: [] }];
  for (const { c, i } of on) { const N = []; for (const o of L) { const D = o.P.map(([x, y]) => -(x - c.c.x) * c.vy + (y - c.c.y) * c.vx), A = [], B = []; for (let k = 0; k < o.P.length; k++) { const p = o.P[k], r = o.P[(k + 1) % o.P.length], d0 = D[k], d1 = D[(k + 1) % D.length]; (d0 >= 0 ? A : B).push(p); if (d0 >= 0 !== d1 >= 0) { const f = d0 / (d0 - d1), m = [lerp(p[0], r[0], f), lerp(p[1], r[1], f)]; A.push(m); B.push(m); } } if (A.length > 2) N.push({ P: A, side: [...o.side, [i, 1]] }); if (B.length > 2) N.push({ P: B, side: [...o.side, [i, -1]] }); } L = N; }
  for (const o of L) { o.x = o.P.reduce((m, p) => m + p[0], 0) / o.P.length; o.y = o.P.reduce((m, p) => m + p[1], 0) / o.P.length; const xs = o.P.map(p => p[0]), ys = o.P.map(p => p[1]); o.b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; } return L;
}
if (typeof View !== 'undefined') { const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'nobPiece') { Sfx.play('nmRing'); const u = e.by; Fx.kind('rwHeld', { hitBehind: u, x: u.x, y: u.y - 24, t0: this.F.t, life: 0.5 }); } return r; }; }
// (the song goes quiet for it, from the moment he crouches until it all breaks)
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = typeof View !== 'undefined' && View.F, k = d0.call(this), a = F && F.act; if (!a || a.id !== 'nobLast' || App.screen === 'run') return k; const t = N3.now(a); return t > N4_LAST.low && t < a.nb.L[0] - 0.05 ? k * 0.12 : t > a.nb.e + 0.25 && t < a.nb.Z - 0.02 ? k * 0.06 : k; }; }
Object.assign(SOUNDS, {
  ...Object.fromEntries([0, 1, 2].map(i => ['lsJoin' + i, (S, t) => { const f = [392, 587.3, 784][i]; S.burst(t, { dur: 0.04, f: 3200 - 500 * i, q: 2, gain: 0.4 }); S.thump(t, { f0: 150 - 20 * i, f1: 40, dur: 0.25 + 0.12 * i, gain: 0.5 + 0.2 * i }); S.tone(t, 1.3 + 0.5 * i, { type: 'triangle', f0: f, f1: f, gain: 0.08, attack: 0.002 }); S.tone(t, 1.6 + 0.5 * i, { type: 'sine', f0: f * 2.01, f1: f * 2, gain: 0.05, attack: 0.002 }); if (i === 2) { S.tone(t, 2.2, { type: 'sawtooth', f0: 98, f1: 97, gain: 0.05, attack: 0.02 }); S.swish(t, { dur: 0.8, f0: 5200, fp: 2400, f1: 900, q: 1, gain: 0.22, peak: 0.1 }); } }])),
  lsLine(S, t) { S.swish(t, { dur: 0.3, f0: 8200, fp: 5200, f1: 1200, q: 1.4, gain: 0.3, peak: 0.1, pan: 0.3 }); S.tone(t, 0.9, { type: 'sine', f0: 2349, f1: 2340, gain: 0.03, attack: 0.001 }); },
  // coming loose: small cracks, further and further apart, and a long low note under them
  lsLoose(S, t) { S.tone(t, 1.7, { type: 'sine', f0: 49, f1: 41, gain: 0.16, attack: 0.5 }); for (let i = 0; i < 9; i++) { const z = 0.1 + 1.4 * (i / 9) ** 1.3; S.burst(t + z, { dur: 0.03, f: 2400 + 700 * ((i * 5) % 4), q: 3, gain: 0.12 }); S.tone(t + z, 0.2, { type: 'sine', f0: 1800 + 260 * ((i * 3) % 5), f1: 1700, gain: 0.02, attack: 0.001 }); } },
  lsBreak(S, t) { S.burst(t, { dur: 0.35, f: 6800, f1: 2200, q: 0.5, gain: 0.7 }); S.thump(t, { f0: 120, f1: 20, dur: 1.4, gain: 1 }); for (let i = 0; i < 30; i++) S.tone(t + 0.02 + i * 0.03, 0.3, { type: 'sine', f0: 1700 + 370 * ((i * 7) % 11), f1: 1600 + 370 * ((i * 7) % 11), gain: 0.055 * (1 - i / 34), attack: 0.001 }); S.swish(t, { dur: 1.2, f0: 4200, fp: 1600, f1: 200, q: 0.5, gain: 0.5, peak: 0.08 }); },
  lsBack(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 3800, f1: 5200, q: 0.7, gain: 0.4, peak: 0.9 }); S.burst(t + 0.2, { dur: 0.05, f: 2600, f1: 900, q: 1.2, gain: 0.5 }); S.thump(t + 0.2, { f0: 130, f1: 34, dur: 0.5, gain: 0.8 }); },
});
