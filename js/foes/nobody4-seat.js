'use strict';
// THE SECRET BOSS, FORM 4: TAKE A N4_SEAT (plan 51, section 7). All three swords, put together into a chair. He sits down in it, one leg over the other, his chin in his hand, and
// does everything from there: boots, then round and round with the blades out. Then he gets up and hits you with the chair. Blows: nobody4b-moves.js (N4_SEAT).
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), B = (...o) => A({ pk: 0, pl: 0 }, ...o), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  P.tksLook = A({ rt: -4, tip: 8, cl: 0.2 }); P.tksHop = B({ rHx: -12, rHy: -26, lHx: 10, lHy: -26, ff: 12, ffy: 12, fb: 6, fby: 8, rt: -10, tip: -6, cl: 1 });
  // sitting: the chin on the near hand, one boot across the other knee
  const C = { pk: 0, pl: 1, rHx: 8, rHy: -33, rt: -10, ff: 15, ffy: 13, fb: 11, fby: 2, drop: 5, tip: 2, cl: 0.3 }; P.tksSit = A(C); P.tksSit2 = A(C, { tip: 14, ey: 1, ffy: 15 }); P.tksSitE = A(C, { tip: -2, ey: 2, ffy: 10, ff: 13 });
  // a boot under the chin; the sole of it flat in the chest; the heel of it from over their head
  P.tksToeW = A(C, { ff: 9, ffy: 3, rt: -6 }); P.tksToe = A(C, { ff: 24, ffy: 30, rt: -24, tip: 6, cl: 1 }, W(70, -36, { wr: 27 })); P.tksSoleW = A(C, { ff: 5, ffy: 17, rt: -4 }); P.tksSole = A(C, { ff: 27, ffy: 15, rt: -26, tip: 8, cl: 1 }, W(12, -10, { wr: 25, wd: 0.6 }));
  P.tksHeelW = A(C, { ff: 10, ffy: 46, rt: -30, tip: 10, ey: 2, cl: 0.6 }); P.tksHeel = A(C, { ff: 25, ffy: 12, rt: 2, tip: -10, ey: 2, cl: 1.2 }, W(-100, 4, { wr: 28 }));
  // arms behind his head, and off it goes
  P.tksLean = B({ rHx: -8, rHy: -42, lHx: -2, lHy: -43, rt: -20, ff: 17, ffy: 18, fb: 13, fby: 11, drop: 5, tip: 12, ey: 1, cl: 0.4 }); P.tksSpin = B({ rHx: -9, rHy: -41, lHx: -1, lHy: -43, rt: -14, ff: 18, ffy: 15, fb: 15, fby: 9, drop: 5, tip: 4, ey: 1, cl: 1.6 });
  P.tksUp = A({ ff: 6, fb: -5, rt: 6, tip: 12, cl: 0.5 }); P.tksGrab = B({ rHx: -13, rHy: -30, lHx: -8, lHy: -28, rt: -12, hx: -2, ff: 8, fb: -8, drop: 4, tip: 16, cl: 0.3 });
  P.tksHigh = B({ rHx: -3, rHy: -54, lHx: 3, lHy: -55, rt: -22, hx: -3, ff: 8, fb: -10, drop: 1, tip: 20, ey: 2, cl: 0.9 }); P.tksOver = B({ rHx: 12, rHy: -49, lHx: 16, lHy: -48, rt: 4, hx: 2, ff: 15, fb: -11, drop: 4, tip: 2, ey: 2, cl: 1.4 }); P.tksDown = B({ rHx: 20, rHy: -18, lHx: 22, lHy: -18, rt: 40, hx: 5, ff: 19, fb: -14, drop: 10, tip: -22, ey: 2, cl: 1.8 });
}
const N4_STH = 25, N4_STR = 44;          // how high the seat is; how far from you he pulls up
function n4StS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), G = N4_SEAT, R = N.R, n = N.M.length, l = N.M[n - 1], cx = R.reduce((m, u) => m + u.x, 0) / R.length, Y = R.map(u => u.y), y0 = Math.min(...Y), y1 = Math.max(...Y), O = N.O, w0 = N.W[0], wl = N.W[N.W.length - 1], q = O[O.length - 1], s = O.length > 1 ? Math.sign(q.y - O[0].y) || 1 : 1;
  const Q = [[0, H.x, H.y], [G.sit + 0.1, H.x, H.y], [G.sit + 0.5, H.x, H.y], ...N.P.flatMap((t, i) => [[t - 0.34, N.M[i].x - d * N4_STR, N.M[i].y + 1.2], [t + 0.2, N.M[i].x - d * N4_STR, N.M[i].y + 1.2]]), [N.e + 0.3, l.x - d * N4_STR, l.y + 1.2], [w0 - 0.85, cx - d * 92, clamp(O[0].y - s * 22, 222, 338)], [w0 - 0.4, O[0].x - d * 70, O[0].y - s * 18], ...O.map((u, i) => [N.W[i], u.x - d * 8 * (i % 2 ? 1 : -1), u.y + 1]), [wl + 0.3, q.x + d * 20, clamp(q.y + s * 18, 222, 334)], [wl + 0.95, cx - d * 70, y1 - 2], [wl + 1.2, cx - d * 76, y1 - 2], [N.Z + 1, cx - d * 76, y1 - 2]];
  // how far round it has gone
  const V = [[w0 - 1.0, 0], [w0 - 0.5, 1.5, k => k * k], [w0, 4], [wl + 0.2, 4 + (wl - w0 + 0.2) * 5.2], [wl + 0.95, Math.ceil(4 + (wl - w0 + 0.2) * 5.2 + 1.4), easeOut]];
  return (N.X = { d, n, l, cx, y0, y1, at: N4.path(Q), V, w0, wl, up: wl + 1.25, hold: wl + 1.5, C: { x: cx - d * 76, y: y1 - 2 } });
}
const n4StSpun = (a, t) => { const X = n4StS(a); return smooth(N4.U(t, X.w0 - 1.0, X.w0 - 0.6)) * (1 - smooth(N4.U(t, X.wl + 0.6, X.wl + 0.92))); };
// the chair at t: where the middle of its seat is, how far over it is, which way it looks
function n4StChair(a, t) {
  const X = n4StS(a), G = N4_SEAT, p = X.at(t), H = a.actor, d = X.d, sp = n4StSpun(a, t), tr = nobKeyed(X.V, t), bob = 2.2 * Math.sin(t * 2.6), v = X.at(t + 0.03)[0] - X.at(t - 0.03)[0];
  return { x: p[0], y: p[1], h: N4_STH + bob * smooth(N4.U(t, 1.2, 1.8)) * (1 - smooth(N4.U(t, X.wl + 0.9, X.up))) + 6 * sp, ro: clamp(-d * v * d * 1.2, -12, 12) * (1 - sp) - 13 * smooth(N4.U(t, n4Seat(a).e + 0.45, X.w0 - 0.95)) * (1 - sp), tr, sp, face: sp > 0.5 ? (Math.cos(tr * TAU) >= 0 ? 1 : -1) : 1 };
}
const n4Seat = a => a.nb;
// each sword in it, in the chair's own middle: [along, up, which way it points (0 in front of him, 90 up)]
const N4_STIN = [[-17, 4, -27], [-21, 0, 0], [-15, -9, 101]];
// O: where on the stage, m: the place in the chair that is there, ro: how far it is turned (the way he sees it), f, sc
const n4StPut = (O, m, ro, f, sc) => N4_STIN.map(([x, y, an]) => { const r = ro * D2R, X = (x - m[0]) * sc, Y = (y - m[1]) * sc, c = Math.cos(r), s = Math.sin(r); return { x: O.x + f * (X * c - Y * s), y: O.y - (X * s + Y * c), a: f > 0 ? -(an + ro) : 180 + an + ro, sc, lx: 1, wk: 1 }; });
// which way the chair is held when he has hold of it: from his hands to the seat of it
function n4StHold(a) { const N = a.nb, X = n4StS(a), Z = N.Z; return N.K || (N.K = [[X.hold, 250], [X.hold + 0.3, 235, smooth], [Z - 0.62, 130, smooth], [Z - 0.18, 142], [Z, -4, k => k * k], [Z + 0.5, -4]]); }
N4.add('nobSeat', {
  way(a, t) {
    const X = n4StS(a), N = a.nb, G = N4_SEAT, H = a.actor, d = X.d, q = N3.how(a), E = N3.end(a, t); if (t < G.sit - 0.3) return { x: H.x, y: H.y, up: 0 };
    if (t < X.up) { const c = n4StChair(a, t), hop = N4.U(t, G.sit - 0.3, G.sit), off = NOB.hip - 5, up = c.h - off; return { x: c.x, y: c.y, up: lerp(0, up, hop) + 4 * 20 * hop * (1 - hop) + (t > X.up - 0.22 ? -up * smooth(N4.U(t, X.up - 0.22, X.up)) : 0), face: c.face, roll: c.sp > 0.02 ? 0 : -X.d * c.ro * -1 * c.face * -1 }; }
    const o = { x: X.C.x, y: X.C.y, up: 13 * castBump(t, N.Z - 0.34, N.Z, 0.2, 0.1) * 1.4, face: 1 }; if (q !== 'end' || E < G.home) return o; const h = smooth(N4.U(E, G.home, G.home + 0.9)); return { x: lerp(o.x, H.x, h), y: lerp(o.y, H.y, h), up: 4 * 46 * h * (1 - h), face: 1 };
  },
  blades(a, t, v) {
    const X = n4StS(a), N = a.nb, G = N4_SEAT, d = X.d, q = N3.how(a), E = N3.end(a, t), e = a.lastL - a.t0, brk = q && q !== 'end'; if (t < 0.3) return null; const tl = brk ? Math.min(t, e) : t, y = N4.at(a, t).y; let L;
    if (tl < X.hold) {
      const c = n4StChair(a, tl), f = d * c.face, O = { x: c.x, y: c.y - c.h }; L = n4StPut(O, [0, 0], c.ro, d, G.sc);
      if (c.sp > 0.01) L = L.map((o, i) => { const th = c.tr * TAU + i * TAU / 3 + 0.4, C = Math.cos(th), S = Math.sin(th), w = { x: O.x + C * 10, y: O.y + 2 + S * 5, a: (C > 0 ? 0 : 180) + 0.01 }, da = ((w.a - o.a) % 360 + 540) % 360 - 180, k = c.sp; return { x: lerp(o.x, w.x, k), y: lerp(o.y, w.y, k), a: o.a + da * k, sc: lerp(o.sc, 1.5, k), lx: lerp(1, Math.max(0.14, Math.abs(C)), k), wk: lerp(1, 0.5, k), z: S * k, side: lerp(Math.cos(o.a * D2R) < 0 ? -1 : 1, -1, k) }; });
      L.forEach((o, i) => { o.row = (v ? v.y : c.y) + (c.sp > 0.3 ? (o.z > 0 ? 3 : -3) : i === 2 ? 3 : -3); o.k = N4.U(t, 0.3 + 0.07 * i, 0.82 + 0.07 * i); o.arc = 26 + 16 * i; o.spin = i % 2 ? 1 : -1; });
    } else {
      const H = N4.hands(a, t), an = nobKeyed(n4StHold(a), tl), g = lerp(1.25, 2.1, smooth(N4.U(tl, N.Z - 0.7, N.Z - 0.1))), m = [-21, 22], k0 = N4.U(tl, X.hold, X.hold + 0.16), S = n4StPut(H.h[0], m, an + 80, H.f, g), F = n4StPut({ x: X.C.x, y: X.C.y - N4_STH }, [0, 0], 0, d, G.sc); L = S.map((o, i) => { if (k0 >= 1) return o; const w = F[i], da = ((o.a - w.a) % 360 + 540) % 360 - 180; return Object.assign(o, { x: lerp(w.x, o.x, k0), y: lerp(w.y, o.y, k0), a: w.a + da * k0, sc: lerp(w.sc, o.sc, k0) }); }); L.forEach((o, i) => { o.row = y + (tl > N.Z - 0.2 ? 0.8 : i === 1 ? 0.6 : -0.4); o.k = 1; });
    }
    // it comes apart: off whatever it hit, each its own way, and back to their places
    const g0 = brk ? 0.02 : q === 'end' ? 0.16 : null; if (g0 != null && E > g0) { const s = E - g0, k = N4.U(s, 0, 0.95); if (k >= 1) return null; L = L.map((o, i) => Object.assign(o, { k: 1 - k, arc: [112, 74, 92][i], spin: [2, -2, 1][i], ease: false })); } return L;
  },
  toss(a, T, u) {
    const X = n4StS(a), N = a.nb, d = X.d, b = nmLast(a, u, T); if (!b) return null; const k = b.def.k, s = T - b.nobT, dead = N4.out(a, u, T), i = N.R.indexOf(u); if (nobSafe(b)) return N4.held(s);
    if (k === 'boot') { const j = b.bt; if (dead) return N4.fly(s, { D: 0.6, x: d * 16, h: 34, r: d, dead }); if (j === 0) return N4.fly(s, { D: 0.58, x: d * 12, h: 44, r: d, lie: 0.06 }); if (j === 1) { const w = smooth(N4.U(s, 0, 0.16)) * (1 - smooth(N4.U(s, 0.42, 0.86))); return w > 0.01 || s < 0.1 ? { x: d * 30 * w + 0.01, up: 0, roll: d * 12 * w, pose: 'hurt', w: Math.max(0.3, w) } : null; } if (j === 2) return N4.fly(s, { D: 0.3, x: d * 3, h: 5, r: -d, lie: 0.16 }); const w = castBump(s, 0, 0.5, 0.04, 0.3); return { x: d * 7 * w + 0.01, up: 5 * w, roll: d * 20 * w, pose: 'hurt', w }; }
    if (k === 'heel2') return N4.fly(s, { D: 0.5, x: d * 8, h: 22, r: -d, lie: 0.42, dead, from: { x: 0, up: -6, r: 0 } }); if (k === 'round' || k === 'round2') { const f = N.O.indexOf(u) % 2 ? -d : d; return N4.fly(s, { D: 0.74, x: f * 34, h: 48, r: f * 3, lie: 0.16, dead }); }
    const w = 0.2; return s < w ? { x: 0.01, up: -13, roll: d * 90, pose: 'hurt' } : N4.fly(s - w, { D: 0.86, x: d * (20 + 7 * i), h: 62 + 10 * i, r: d * 2, lie: 0.55, dead, from: { x: 0, up: -13, r: d * 90 } });
  },
  cam(a, s, c, E) {
    const X = n4StS(a), N = a.nb, H = a.actor, d = X.d, p = N4.at(a, s), e = a.lastL - a.t0, K = [[0.15, 0.6, { x: H.x + d * 4, y: H.y - 34, z: 2.1 }], [1.5, 2.0, { x: p.x + d * 24, y: p.y - 34, z: 1.75 }], [N.e + 0.3, N.e + 0.8, { x: p.x + d * 12, y: p.y - 38, z: 1.8 }], [X.w0 - 0.6, X.w0 - 0.2, { x: X.cx - d * 14, y: (X.y0 + X.y1) / 2 - 36, z: 1.5 }], [X.wl + 0.6, X.wl + 1.1, { x: X.C.x + d * 16, y: X.C.y - 36, z: 1.9 }], [N.Z - 0.8, N.Z - 0.3, { x: X.cx - d * 36, y: X.y1 - 66, z: 1.4 }], [N.Z - 0.1, N.Z, { x: X.cx - d * 24, y: X.y1 - 42, z: 1.6 }]];
    if (N3.how(a) === 'end') K.push([N.Z + 0.14, N.Z + 0.4, { x: X.cx - d * 10, y: X.y0 - 22, z: 1.32 }], [N.Z + 1.2, N.Z + 1.9, c]); return a.done && N3.how(a) !== 'end' ? K.filter(z => z[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) { const N = a.nb, X = n4StS(a), G = N4_SEAT; Sp('n4Leave', 0.3); for (let i = 0; i < 3; i++) Sp('tksClick', 0.82 + 0.07 * i); Sp('tksSit', G.sit); [...N.P, ...N.Q, N.e].forEach(t => Sp('nobSwish', t - 0.1)); Sp('tksWind', X.w0 - 1.0); N.W.forEach(t => Sp('tksRound', t - 0.2)); Sp('nobLand', X.up); Sp('nobGrip', X.hold); Sp('tksLift', N.Z - 0.7); Fx.kind('tksDisc', { a, t0: a.t0 + X.w0 - 1, life: X.wl - X.w0 + 2.1 }); },
  stop(a, d, Sp) { Sp('nmRing'); Sp('tksClick', 0.02); Sp('n4Back', 0.4); },
  land(a, u, k, hit, d, Sp, e) {
    const X = n4StS(a), N = a.nb, b = e.blow; if (k === 'boot' || k === 'heel2') { Sp('nobKick'); const dn = k === 'heel2' || b.bt === 2; N3.shake(k === 'heel2' ? 8 : 4, dn ? 0 : d, 0.18); if (hit) { Fx.kind('tksBoot', { hitBehind: u, x: u.x - d * 2, y: u.y - (dn ? 34 : b.bt === 0 ? 34 : 24), an: dn ? 90 : b.bt === 0 ? (d > 0 ? -60 : -120) : d > 0 ? 0 : 180, big: k === 'heel2', t0: e.t, life: 0.34 }); if (dn) { N3.dust(u.x, u.y, 8); Sp('nobFlat', 0.04); } } return; }
    if (k === 'round' || k === 'round2') { const f = N.O.indexOf(u) % 2 ? -d : d; Sp('n4Slice'); N3.shake(6, f, 0.2); if (hit) { Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 27, a: f > 0 ? 3 : 183, n: 5, L: 92, w: 4.4, gap: 5, sd: b.i + 4, t0: e.t, life: 0.4 }); N3.dust(u.x + f * 34, u.y, 7, 0.74); Sp('nobFlat', 0.74); } return; }
    if (N.f1) return; N.f1 = 1; Sp('tksCrash'); Sp('n4Break', 0.02); N3.shake(14, 0, 0.45); if (a.nobBrk) return; const x = X.cx + d * 6, y = X.y1; Fx.kind('tksDent', { floor: true, x, y: (X.y0 + X.y1) / 2 + 8, t0: e.t, life: 2.8 }); Fx.kind('tksBang', { hitBehind: N.R.slice().sort((p, q) => p.y - q.y)[0], x, y: y - 30, d, t0: e.t, life: 0.4 }); for (let i = 0; i < 5; i++) N3.dust(x + (i - 2) * 26, y + 4, 8, 0.02 * i); Fx.kind('n4Rocks', { x, y: y + 4, n: 9, v: 170, w: 110, sd: 71, t0: e.t + 0.16, life: 1.2 }); Sp('nobFlat', 1.06); for (const h of N.R) N3.dust(h.x + d * 22, h.y, 6, 1.06); Sp('n4Back', 0.7);
  },
});
Object.assign(FX_KINDS, {
  // the sole of a boot, going in: two bent bars of air, one behind the other, with the shine along the first
  tksBoot(q, e, u, dt) { const g = easeOut(clamp(dt / 0.07, 0, 1)), c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R), Z = e.big ? 1.6 : 1; for (let j = 0; j < 3; j++) { const r = (6 + 9 * j + 22 * g * (1 - 0.25 * j) + 8 * u) * Z, w = (3.4 - j) * (1 - u) * Z, sp = (46 - 8 * j) * D2R; if (w < 0.5) continue; for (let k = -1; k <= 1; k += 0.022) { if (hash2(Math.round(k * 12), j, 3) < u * 0.9) continue; const W = w * Math.sqrt(1 - k * k), an = k * sp, X = e.x + (Math.cos(an) * r - 10) * c - Math.sin(an) * r * s, Y = e.y + (Math.cos(an) * r - 10) * s + Math.sin(an) * r * c; for (let l = -W; l <= W; l += 1) { q.fillStyle = l > W - 1.1 ? '#ffffff' : j === 0 && l < -W + 1.4 ? N4.oil(k * 5 + dt * 12) : j === 0 ? '#0c0c14' : '#3a3c52'; q.fillRect(Math.round(X + (c * Math.cos(an) - s * Math.sin(an)) * l), Math.round(Y + (s * Math.cos(an) + c * Math.sin(an)) * l), 1, 1); } } } },
  // the blades of it, going round: thin rings of steel round the seat, one over another, the near half over him and the far half behind
  tksDisc(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a); if (a.done && N3.how(a) !== 'end') return; const c = n4StChair(a, t), k = c.sp; if (k < 0.15) return; const O = { x: c.x, y: c.y - c.h + 2 }, w = c.tr * TAU;
    for (let j = 0; j < 7; j++) { const r = 24 + j * 6.4, n = Math.round(r * 5.4); for (let i = 0; i < n; i++) { const th = i / n * TAU, C = Math.cos(th), S = Math.sin(th); let ph = ((w - th) % (TAU / 3) + TAU / 3) % (TAU / 3) / (TAU / 3); if (S < 0 && j < 2) continue; if (ph > 0.75 * k || hash2(Math.floor(th * 9), j, Math.floor(t * 30)) < ph * 1.05) continue; q.fillStyle = j === 6 ? (ph < 0.25 ? '#ffffff' : N4.oil(th * 2 + j)) : ph < 0.16 ? '#e8ebf8' : ph < 0.4 ? '#8c90ac' : '#34364a'; q.fillRect(Math.round(O.x + C * r), Math.round(O.y + S * r * 0.3), 2, 1); } }
  },
  // the chair, on all of you: long black splinters out of the middle of it, each with one white side
  tksBang(q, e, u, dt) { const g = easeOut(clamp(dt / 0.06, 0, 1)), k0 = clamp((dt - 0.08) / (e.life - 0.08), 0, 1), n = 16; N3.paint(q, e.x - 170, e.y - 120, 340, 190, (put, D, w, h) => { for (let i = 0; i < n; i++) { const z = k => hash2(i, 17, k), an = (i + 0.7 * z(1)) / n * TAU, c = Math.cos(an), s = Math.sin(an) * 0.72, L = (58 + 92 * z(2)) * g * (1 + 0.15 * k0), l0 = L * (0.12 + 0.85 * k0), W = 5.5 + 5 * z(3); for (let l = l0; l < L; l += 0.8) { const m = (l - l0) / (L - l0), b = W * (m < 0.3 ? m / 0.3 : (1 - m) / 0.7) * (1 - 0.5 * k0); for (let j = -b; j <= b; j += 0.8) { const X = Math.round(170 + c * l - s * j), Y = Math.round(120 + s * l + c * j); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; D[Y * w + X] = j < -b + 1.4 ? NobMetal.C[5] : j > b - 1.5 ? NobMetal.HUE[(i + Math.floor(l / 20)) % 6][2] : NobMetal.C[j < 0 ? 1 : 0]; } } } }); },
  // where it landed: a dent, cracked all round, the stones of it tipped in
  tksDent(q, e, u, dt) { const g = easeOut(clamp(dt / 0.1, 0, 1)), al = 1 - smooth(clamp((u - 0.72) / 0.28, 0, 1)), R = 62 * g, sq = 0.5; q.save(); q.globalAlpha = al; for (const p of [0, 1]) { for (let i = 0; i < 15; i++) { const z = k => hash2(i, 23, k), an0 = (i + 0.6 * z(1)) / 15 * TAU, L = R * (1 + 0.9 * z(2)); let x = 0, y = 0, an = an0; for (let l = 0; l < L; l += 1) { if (l % 9 === 0) an = an0 + 0.7 * (hash2(i, l, 3) - 0.5); x += Math.cos(an); y += Math.sin(an) * sq; const w = Math.max(0.5, 2.4 * (1 - l / L)); if (p) { q.fillStyle = '#0e0818'; q.fillRect(Math.round(e.x + x - w / 2), Math.round(e.y + y - w / 2), Math.ceil(w), Math.ceil(w)); } else { q.fillStyle = '#b094c4'; q.fillRect(Math.round(e.x + x - w / 2), Math.round(e.y + y + w / 2), Math.ceil(w) + 1, 1); } } } for (const r0 of [0.42, 0.78]) for (let i = 0; i < 80; i++) { if (hash2(i >> 2, r0 * 100, 2) < 0.3) continue; const an = i / 80 * TAU, r = R * r0 * (0.9 + 0.22 * hash2(i >> 3, r0 * 10, 5)); q.fillStyle = p ? '#0e0818' : '#b094c4'; q.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * sq) + (p ? 0 : 2), 3, 2); } } q.restore(); },
});
FX_FLOOR.add('tksDent');
Object.assign(SOUNDS, {
  tksClick(S, t) { S.burst(t, { dur: 0.03, f: 4200, f1: 2600, q: 2, gain: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 1480, f1: 1472, gain: 0.04, attack: 0.001 }); S.thump(t, { f0: 210, f1: 90, dur: 0.1, gain: 0.3 }); },
  tksSit(S, t) { S.burst(t, { dur: 0.12, f: 700, f1: 260, type: 'lowpass', gain: 0.3 }); S.tone(t + 0.02, 0.4, { type: 'triangle', f0: 380, f1: 330, gain: 0.03, attack: 0.02 }); },
  tksWind(S, t) { for (let i = 0; i < 9; i++) S.swish(t + 0.92 * (1 - (1 - i / 9) ** 1.7), { dur: 0.22, f0: 500 + 90 * i, fp: 1600 + 260 * i, f1: 700, q: 1, gain: 0.1 + 0.02 * i, peak: 0.5, pan: i % 2 ? 0.3 : -0.3 }); },
  tksRound(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.1, { dur: 0.15, f0: 900, fp: 4200, f1: 1100, q: 1.2, gain: 0.22, peak: 0.5, pan: i % 2 ? 0.3 : -0.3 }); },
  tksLift(S, t) { S.swish(t, { dur: 0.5, f0: 260, fp: 1100, f1: 500, q: 0.8, gain: 0.26, peak: 0.6 }); },
  tksCrash(S, t) { S.burst(t, { dur: 0.08, f: 5200, f1: 1400, q: 0.8, gain: 0.7 }); S.thump(t, { f0: 200, f1: 36, dur: 0.4, gain: 0.8 }); [[523, 0.07], [1244, 0.06], [1865, 0.045], [2793, 0.03]].forEach(([f, g], i) => S.tone(t + 0.008 * i, 1.1, { type: 'sine', f0: f, f1: f * 0.985, gain: g, attack: 0.001 })); for (let i = 0; i < 4; i++) S.burst(t + 0.1 + i * 0.09, { dur: 0.04, f: 3600 - 500 * i, q: 2, gain: 0.16 }); },
});
