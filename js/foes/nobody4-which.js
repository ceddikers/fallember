'use strict';
// THE SECRET BOSS, FORM 4: N4_WHICH ONE? (plan 51, section 7). The cup game. All three swords, grown as tall as two of him, stood up in the road in front of you. He goes behind
// one and they change places. A few feathers stick out of the right one. Then he puts his shoulder to the last of them, and they go over like dominoes. Blows: nobody4b-moves.js
// (N4_WHICH). N.J: where each of the three is, and when it changes; N.B: which of them he is behind.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), B = (...o) => A({ pk: 0, pl: 0 }, ...o);
  P.wcSee = A({ rt: -4, tip: -10, ff: 6, fb: -4, cl: 0.3 }); P.wcHop = A({ ff: 12, ffy: 9, fb: 2, fby: 12, rt: 8, tip: 4, cl: 1 }); P.wcHide = A({ ff: 3, fb: -3, rt: 2, tip: 4, cl: 0.1, ey: 1 });
  P.wcCoil = A({ ff: 4, fb: -9, drop: 8, rt: 26, hx: -2, tip: -10, ey: 2, cl: 0.4 }); P.wcKnee = A({ ff: 17, ffy: 19, fb: -14, fby: 9, rt: -8, hx: 5, tip: 8, ey: 2, cl: 1.8 }, { wd: 1, w0: 40, w1: -22, wr: 23 }); P.wcTuck = A({ ff: 8, ffy: 16, fb: 1, fby: 15, rt: 18, tip: 10, cl: 1.2 });
  P.wcPeek = B({ rHx: 12, rHy: -38, lHx: 9, lHy: -20, rt: 14, hx: 5, ff: 8, fb: -7, tip: 12, ey: 0, cl: 0.2 }); P.wcLoad = A({ rt: -16, hx: -5, ff: 8, fb: -8, drop: 3, tip: 10, cl: 0.4 }); P.wcPush = A({ rt: 34, hx: 5, ff: 14, fb: -15, drop: 6, tip: -12, ey: 2, cl: 1.3 });
  P.wcYawn = A({ rt: -8, tip: -18, co: 1, ya: 1, ey: 1, sh: -1.4, ff: 5, fb: -5, cl: 0.2 }); P.wcRise = A({ ff: 5, ffy: 3, fb: -6, fby: 5, rt: -6, tip: -14, cl: 1.5 }); P.wcHang = A({ ff: 9, ffy: 18, fb: 3, fby: 17, rt: 10, tip: 12, ey: 2, cl: 0.9 }); P.wcStamp = A({ ff: 6, fb: -6, drop: 10, rt: 18, tip: 4, ey: 2, cl: 1.9 });
}
const N4_WCL = 118;          // how much of one stands up out of the road
function n4WcS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), R = N.R, Y = R.map(u => u.y), y0 = Math.min(...Y), y1 = Math.max(...Y), y = (y0 + y1) / 2 + 3, f = R.reduce((m, u) => (d * (u.x - m) < 0 ? u.x : m), R[0].x), cx = R.reduce((m, u) => m + u.x, 0) / R.length;
  return (N.X = { d, y0, y1, y, cx, f, slot: j => f - d * (46 + 41 * j) });
}
// where sword i is, j along, and whether it is going by in front (z 1) or behind (z -1) while it changes places
function n4WcJ(a, i, t) { const J = a.nb.J; let k = 0; while (k < J.length - 1 && t >= J[k + 1].t) k++; const c = J[k], p = J[Math.max(0, k - 1)], j1 = c.at.indexOf(i), j0 = p.at.indexOf(i), u = k ? smooth(N4.U(t, c.t, c.t + c.len)) : 1; return { j: lerp(j0, j1, u), z: j0 === j1 ? 0 : (j1 > j0 ? 1 : -1) * Math.sin(u * Math.PI), u }; }
// how far over each of them is (degrees from standing up), by how far along it stood: 2 is the one he pushes
function n4WcLean(a, j, t) { const N = a.nb, G = N4_WHICH, D = N.D, p = [D - G.fall, D - G.fall * 1.7, D - G.fall * 2.4][j], e = p + G.fall, k = N4.U(t, p, e); if (t < p) return 0; const fin = [90, 68, 60][j], hit = fin * k * k, b = t > e ? -7 * Math.exp(-7 * (t - e)) * Math.abs(Math.sin((t - e) * 14)) : 0, z = t > N.Z ? easeOut(N4.U(t, N.Z, N.Z + 0.08)) : 0; return lerp(hit + b, [90, 86, 84][j], z); }
N4.WING.nobWhich = (a, s) => {          // (behind one of them it is folded up, and it still sticks out over the top)
  const N = a.nb, q = N3.how(a), e = a.lastL - a.t0, s1 = q && q !== 'end' ? Math.min(s, e) : s; let m = 0; for (const [t0, t1] of N.H) m = Math.max(m, smooth(N4.U(s1, t0 - 0.12, t0 + 0.12)) * (1 - smooth(N4.U(s1, t1 - 0.06, t1 + 0.1)))); if (q && q !== 'end') m *= 1 - smooth(N4.U(s, e, e + 0.4)); return { an: 274 + 3 * Math.sin(s * 7), sc: lerp(1, 0.94, m), m, sp: lerp(0.6, 0.16, m), st: 1 - m };
};
N4.add('nobWhich', {
  way(a, t) {
    const X = n4WcS(a), N = a.nb, G = N4_WHICH, H = a.actor, d = X.d, q = N3.how(a), E = N3.end(a, t), bh = (i, T) => ({ x: X.slot(n4WcJ(a, i, T).j) - d * 2, y: X.y - 2 + 5 * n4WcJ(a, i, T).z, up: 0 }); let hop = (p, r, u, h) => ({ x: lerp(p.x, r.x, u), y: lerp(p.y, r.y, u), up: 4 * h * u * (1 - u) });
    if (t < G.hide - 0.5) return { x: H.x, y: H.y, up: 0 }; if (t < G.hide) return hop(H, bh(N.B[0], G.hide), N4.U(t, G.hide - 0.5, G.hide), 24);
    for (let i = 0; i < N.W.length; i++) {
      const L = N.W[i], h = N.M[i], o = bh(N.B[i], L - G.out), c = { x: h.x - d * 21, y: h.y + 1.5, up: 8 }, r = bh(N.B[i + 1], L + G.back); if (t < L - G.out) return bh(N.B[i], t);
      if (t < L) { const u = N4.U(t, L - G.out, L), k = u * u; return { x: lerp(o.x, c.x, k), y: lerp(o.y, c.y, Math.min(1, u * 1.6)), up: 8 * k }; } if (t < L + 0.1) return { x: c.x, y: c.y, up: 8 };
      if (t < L + G.back) { const u = N4.U(t, L + 0.1, L + G.back); return { x: lerp(c.x, r.x, u), y: lerp(c.y, r.y, smooth(N4.U(u, 0.4, 0.9))), up: lerp(8, 0, u) + 4 * (N4_WCL + 6) * u * (1 - u), roll: -d * 360 * smooth(N4.U(u, 0.08, 0.92)) }; }
    }
    const P0 = bh(N.B[N.B.length - 1], 99), pu = N.D - G.fall * 2.4, at = { x: P0.x - d * (7 * smooth(N4.U(t, pu - 0.45, pu - 0.2)) - 13 * easeOut(N4.U(t, pu - 0.1, pu + 0.06))), y: P0.y }, Z = { x: X.cx + d * -14, y: X.y + 1 }, j = N.Z - G.jump; if (t < j) return { x: at.x, y: at.y, up: 0 };
    if (t < N.Z) { const u = N4.U(t, j, N.Z), k = u < 0.72 ? easeOut(u / 0.72) : 1 - ((u - 0.72) / 0.28) ** 2; return { x: lerp(at.x, Z.x, smooth(N4.U(u, 0, 0.72))), y: lerp(at.y, Z.y, u), up: 150 * k + 5 * N4.U(u, 0.8, 1), roll: d * 360 * smooth(N4.U(u, 0.12, 0.6)) }; }
    const o = { x: Z.x, y: Z.y, up: 5 }; if (q !== 'end' || E < G.home) return o; const h = smooth(N4.U(E, G.home, G.home + 0.8)); return { x: lerp(o.x, H.x, h), y: lerp(o.y, H.y, h), up: lerp(5, 0, h) + 4 * 46 * h * (1 - h), face: 1 };
  },
  blades(a, t, v) {
    const X = n4WcS(a), N = a.nb, G = N4_WHICH, d = X.d, q = N3.how(a), E = N3.end(a, t), e = a.lastL - a.t0, brk = q && q !== 'end', tl = brk ? Math.min(t, e) : t, g0 = brk ? 0.34 : q === 'end' ? 1.0 : 1e9; if (t < 0.3) return null; const up = (k, x) => ({ k, ease: true, x, y: X.y - 360, a: -90, sc: 1.1, wk: 1, row: X.y });
    return [0, 1, 2].map(i => {
      const c = n4WcJ(a, i, tl), L = G.fly + 0.12 * N.J[0].at.indexOf(i), x = X.slot(c.j); if (t < L - 0.34) return up(smooth(N4.U(t, 0.3 + 0.04 * i, L - 0.36)), x);
      const S = E - g0 - 0.05 * i; if (S > 0.55) { const k = N4.U(S, 0.55, 1.15); return k >= 1 ? null : up(1 - smooth(k), x); }
      const fall = t < L ? 520 * (L - t) / 0.2 : 0, rise = S > 0 ? 1700 * S * (0.25 + S) : 0, le = n4WcLean(a, Math.round(c.j), tl) * (S > 0 ? Math.max(0, 1 - S * 4) : 1), y = X.y + 7 * c.z, me = N.H.find(([t0, t1, b]) => b === i && tl > t0 && tl < t1), w = t < L + 0.5 ? 5 * Math.exp(-7 * (t - L)) * Math.sin((t - L) * 30) : 0, go = me && me[3] ? me[3] - G.out - tl : 9, tell = go > 0 && go < 0.5 ? 2.4 * Math.sin(tl * 60) * (0.4 + (0.5 - go)) : 0, hit = brk ? 8 * Math.exp(-5 * E) * Math.sin(E * 24) : 0;
      if (t < L && fall > 500) return { k: 1, x: 0, y: 0, a: 0, row: -1e9, draw() {} };
      const lean = (le * d + (Math.abs(c.z) > 0.02 ? d * 9 * Math.cos(c.u * Math.PI) * c.z : 0) + w + tell + hit) * D2R, hp = 5 * Math.abs(c.z), cut = le < 70 && S <= 0 && fall <= 0;
      // (over: behind the ones it is lying on, so they can be seen)
      return { k: 1, x: 0, y: 0, a: 0, row: le > 20 ? Math.min(X.y0 - 2, X.y) - 0.2 * c.j : y + 0.5, draw: (g, T) => { const dp = 24 * (1 - le / 90), bx = x, by = y - fall - rise - hp, A = { x: bx + Math.sin(lean) * N4_WCL, y: by - Math.cos(lean) * N4_WCL - (le > 60 ? 6 : 0) }, B = { x: bx - Math.sin(lean) * dp, y: by + Math.cos(lean) * dp }; g.save(); if (cut) { g.beginPath(); g.rect(-400, -700, 1600, 700 + y - hp + 1.5); g.clip(); } N3.stretch(g, 'n4slab', A, B, T, 1.22); g.restore(); } };
    });
  },
  toss(a, T, u) {
    const X = n4WcS(a), N = a.nb, d = X.d, b = nmLast(a, u, T); if (!b) return null; const k = b.def.k, s = T - b.nobT, dead = N4.out(a, u, T), i = N.R.indexOf(u), z = a.blows.indexOf(b); if (nobSafe(b)) return N4.held(s);
    if (k === 'pop') return N4.fly(s, [{ D: 0.6, x: d * 34, h: 24, r: -d, lie: 0.2, dead }, { D: 0.68, x: d * 22, h: 52, r: d * 2, lie: 0.16, dead }, { D: 0.6, x: d * 40, h: 30, r: d, lie: 0.2, dead }][z % 3]);
    if (k === 'dom') { if (dead) return N4.fly(s, { D: 0.3, x: d * 4, h: 4, r: d, dead }); if (s > 2.4) return N4.fly(s - 2.4, { D: 0.3, x: 0, h: 6, r: d, lie: 0, from: { x: 0, up: -13, r: d * 90 } }); const f = n4U1(s / 0.09); return { x: 0.01, up: -13 * f, roll: d * 90 * f, pose: 'hurt' }; }
    const f = { x: 0, up: -13, r: d * 90 }; return N4.fly(s, { D: 0.9, x: d * (22 + 9 * i), h: 74 + 12 * i, r: d * 2, lie: 0.5, dead, from: f });
  },
  cam(a, s, c, E) {
    const X = n4WcS(a), N = a.nb, H = a.actor, d = X.d, G = N4_WHICH, e = a.lastL - a.t0, m = X.f - d * 46, K = [[0.15, 0.5, { x: H.x + d * 30, y: H.y - 44, z: 1.7 }], [G.fly - 0.5, G.fly - 0.1, { x: m - d * 24, y: X.y - 62, z: 1.42 }], [G.hide - 0.1, G.hide + 0.5, { x: m, y: X.y - 48, z: 1.62 }], [N.D - 1.3, N.D - 0.8, { x: m - d * 20, y: X.y - 46, z: 1.75 }], [N.D - 0.4, N.D, { x: X.cx - d * 34, y: X.y - 44, z: 1.5 }], [N.Z - 0.95, N.Z - 0.5, { x: X.cx - d * 24, y: X.y - 88, z: 1.22 }], [N.Z - 0.14, N.Z, { x: X.cx - d * 14, y: X.y - 40, z: 1.56 }]];
    if (N3.how(a) === 'end') K.push([N.Z + 0.14, N.Z + 0.5, { x: X.cx - d * 10, y: X.y - 66, z: 1.3 }], [N.Z + 1.2, N.Z + 1.9, c]); return a.done && N3.how(a) !== 'end' ? K.filter(z => z[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) {
    const N = a.nb, G = N4_WHICH, X = n4WcS(a); Sp('n4Leave', 0.3); for (let i = 0; i < 3; i++) { const t = G.fly + 0.12 * i; Sp('wcStand', t); N3.dust(X.slot(i), X.y + 2, 6, t); Fx.kind('n4Rocks', { x: X.slot(i), y: X.y + 3, n: 4, v: 110, w: 20, sd: 90 + i, t0: a.t0 + t, life: 0.9 }); }
    View.nmShake = [0, 1, 2].map(i => ({ t: a.t0 + G.fly + 0.12 * i, amp: 4 })); Sp('nobCloth', G.hide - 0.5); N.J.slice(1).forEach(j => Sp('wcSlide', j.t)); N.W.forEach(t => { Sp('wcShake', t - G.out - 0.46); Sp('wcOut', t - G.out); Sp('nobCloth', t + 0.12); }); Sp('nobYawn', N.D + 0.16); Sp('nobCloth', N.Z - G.jump); Fx.kind('wcDash', { a, t0: a.t0 + G.hide, life: 14 });
    const p = N.D - G.fall * 2.4; Sp('nobKick', p); Sp('wcTopple', p + G.fall); Sp('wcTopple', p + G.fall * 1.7);
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('wcShake', 0.02); Sp('dpGone', 0.4); Sp('n4Back', 0.95); },
  land(a, u, k, hit, d, Sp, e) {
    const X = n4WcS(a), N = a.nb, b = e.blow; if (k === 'pop') { Sp('nobKick'); N3.shake(6, d, 0.2); if (hit) { Fx.kind('wcPow', { hitBehind: u, x: u.x - d * 4, y: u.y - 25, d, sd: b.i + 3, t0: e.t, life: 0.36 }); N3.dust(u.x + d * 30, u.y, 6, 0.62); Sp('nobFlat', 0.62); } return; }
    const bk = N.R.slice().sort((p, q) => p.y - q.y)[0]; if (k === 'dom') { if (N.f1) return; N.f1 = 1; Sp('wcSlam'); N3.shake(11, 0, 0.4); if (a.nobBrk) return; for (let i = 0; i < 5; i++) N3.dust(X.slot(0) + d * (10 + 26 * i), X.y1 + 5, 8, 0.015 * i); Fx.kind('wcFlat', { floor: true, x: X.slot(0), y: X.y + 4, d, t0: e.t, life: 3.6 }); return; }
    if (N.f2) return; N.f2 = 1; Sp('wcSlam'); Sp('n4Break', 0.02); N3.shake(16, 0, 0.55); if (a.nobBrk) return; Fx.kind('wcBurst', { hitBehind: bk, x: X.cx - d * 14, y: X.y - 4, t0: e.t, life: 0.5 }); Fx.kind('n4Rocks', { x: X.cx, y: X.y1 + 4, n: 14, v: 210, w: 130, sd: 97, big: 1, t0: e.t, life: 1.4 }); for (let i = 0; i < 6; i++) N3.dust(X.cx + (i - 2.5) * 28, X.y1 + 6, 9, 0.02 * i); Sp('nobFlat', 0.9); for (const h of N.R) N3.dust(h.x + d * 24, h.y, 6, 0.9); Sp('dpGone', 1.0); Sp('n4Back', 1.6);
  },
});
function n4U1(x) { return clamp(x, 0, 1); }
Object.assign(FX_KINDS, {
  // how he left: the air behind him pulled out straight, and the gap where he was still full of it; and the swords, sliding
  wcDash(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), N = a.nb, X = n4WcS(a), G = N4_WHICH; if (a.done && N3.how(a) !== 'end') return;
    const c = N.J.find(j => j.len && t > j.t && t < j.t + j.len + 0.1); if (c) for (const i of [0, 1, 2]) { const p = n4WcJ(a, i, t), o = n4WcJ(a, i, t - 0.09); if (Math.abs(p.j - o.j) < 0.02) continue; const x0 = X.slot(o.j), x1 = X.slot(p.j), y = X.y + 7 * p.z + 3; for (let k = 0; k < 7; k++) { const h = hash2(k, i, Math.floor(t * 30)), l = (x1 - x0) * (0.5 + h); q.fillStyle = k % 3 ? (k % 2 ? '#e8d8f0' : '#9c88b4') : N4.oil(k + t * 8); q.fillRect(Math.round(Math.min(x1, x1 - l)), Math.round(y - k * (k > 2 ? 11 : 1)), Math.max(2, Math.round(Math.abs(l))), 1); } }
    const i = N.W.findIndex(L => t > L - G.out && t < L + 0.16); if (i < 0) return; const L = N.W[i], fade = 1 - n4U1((t - L) / 0.16), p = N4.at(a, Math.min(t, L)), s = N4.at(a, L - G.out), n = 17; for (let j = 0; j < n; j++) { const h = k => hash2(j, i + 5, k), len = (p.x - s.x) * (0.35 + 0.75 * h(1)), y = p.y - p.up - 4 - 44 * h(2), w = Math.abs(len) * fade, x = p.x - X.d * 4; q.fillStyle = h(3) < 0.3 ? '#ffffff' : h(3) < 0.5 ? N4.oil(j) : h(3) < 0.8 ? '#1a1826' : '#8c86a4'; q.fillRect(Math.round(X.d > 0 ? x - w : x), Math.round(y), Math.round(w), h(4) > 0.6 ? 2 : 1); }
  },
  // a knee going through where they were: a fan of thick black teeth, the way they went, each with a white side and one colour down it
  wcPow(q, e, u, dt) { const g = easeOut(n4U1(dt / 0.06)), k0 = n4U1((dt - 0.07) / (e.life - 0.07)), n = 7; N3.paint(q, e.x - 110, e.y - 80, 220, 160, (put, D, w, h) => { for (let i = 0; i < n; i++) { const z = k => hash2(i, e.sd, k), f = (i - (n - 1) / 2) / (n / 2), an = (e.d > 0 ? 0 : Math.PI) + e.d * f * 1.25, c = Math.cos(an), s = Math.sin(an), L = (88 - 46 * Math.abs(f) + 16 * z(1)) * g, l0 = 10 + (L - 10) * k0 * 1.05, W = 8 - 3 * Math.abs(f); for (let l = l0; l < L; l += 0.8) { const m = (l - 8) / (L - 8), b = W * (m < 0.2 ? m / 0.2 : 1 - (m - 0.2) / 0.8) * (1 - 0.4 * k0); for (let j = -b; j <= b; j += 0.8) { const X = Math.round(110 + c * l - s * j), Y = Math.round(80 + s * l + c * j); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; D[Y * w + X] = j < -b + 1.5 ? NobMetal.C[5] : Math.abs(j) < 0.9 ? NobMetal.HUE[(i + Math.floor(l / 14)) % 6][2] : NobMetal.C[j < 0 ? 1 : 0]; } } } }); },
  // the road under it: one long dent, its whole length, with the stones along both sides stood on end
  wcFlat(q, e, u, dt) { const al = 1 - smooth(n4U1((u - 0.78) / 0.22)), L = 124; q.save(); q.globalAlpha = al; for (const p of [0, 1]) for (let i = 0; i < L; i++) { const r = hash2(i >> 2, 4, 6), w = 11 * Math.sqrt(Math.max(0.05, 1 - Math.abs(i / L * 2 - 1) ** 5)) + 2 * r, X = Math.round(e.x + e.d * i); if (!p) { q.fillStyle = '#b094c4'; q.fillRect(X, Math.round(e.y + w), 1, 2); if (r > 0.5) q.fillRect(X, Math.round(e.y - w) - 1, 1, 1); } else { q.fillStyle = '#120b20'; q.fillRect(X, Math.round(e.y - w), 1, Math.round(w * 2)); if (r > 0.6) { q.fillStyle = '#2a1c3e'; q.fillRect(X, Math.round(e.y - w * 0.5 + 6 * r), 1, 2); } } } q.fillStyle = '#120b20'; for (let j = 0; j < 14; j++) { const s = j % 2 ? 1 : -1, n = 10 + 22 * hash2(j, 9, 1), i0 = 8 + j * 8; for (let i = 0; i < n * easeOut(n4U1(dt / 0.1)); i++) q.fillRect(Math.round(e.x + e.d * (i0 + i * 0.8 * (hash2(j, 2, 2) - 0.3))), Math.round(e.y + s * (10 + i * 0.6)), i < n * 0.5 ? 2 : 1, 1); } q.restore(); },
  // both boots: the air goes out sideways from under the steel in flat torn sheets, black underneath and white on top
  wcBurst(q, e, u, dt) { const g = easeOut(n4U1(dt / 0.09)), k0 = n4U1((dt - 0.1) / (e.life - 0.1)); N3.paint(q, e.x - 200, e.y - 90, 400, 130, (put, D, w, h) => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = k => hash2(i, s + 9, k), y0 = 88 - i * 7, L = (185 - 22 * i + 20 * z(1)) * g, l0 = 18 + (L - 18) * k0, lift = 0.1 + 0.11 * i; for (let l = l0; l < L; l += 0.9) { const m = l / L, b = (7 - 0.6 * i) * Math.sin(Math.min(1, m * 1.2) * Math.PI * 0.8 + 0.4) * (1 - 0.6 * k0) * (1 - m * m * 0.8), Y0 = y0 - l * lift * m; for (let j = -b; j <= b; j++) { const X = Math.round(200 + s * l), Y = Math.round(Y0 + j); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; D[Y * w + X] = j < -b + 1.3 ? NobMetal.C[5] : j > b - 1.3 ? NobMetal.HUE[(i + Math.floor(l / 26)) % 6][2] : NobMetal.C[j < 0 ? 1 : 0]; } } } }); },
});
FX_FLOOR.add('wcFlat');
Object.assign(SOUNDS, {
  wcStand(S, t) { S.thump(t, { f0: 180, f1: 42, dur: 0.24, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 2600, f1: 900, q: 1, gain: 0.35 }); S.tone(t, 0.6, { type: 'sine', f0: 466, f1: 460, gain: 0.05, attack: 0.001 }); },
  wcSlide(S, t) { S.burst(t, { dur: 0.22, f: 1100, f1: 1900, q: 1.4, gain: 0.16 }); S.swish(t, { dur: 0.24, f0: 500, fp: 1700, f1: 700, q: 1, gain: 0.2, peak: 0.5 }); S.thump(t + 0.22, { f0: 150, f1: 70, dur: 0.07, gain: 0.25 }); },
  wcShake(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.07, 0.09, { type: 'triangle', f0: 720 + 60 * (i % 2), f1: 690, gain: 0.05, attack: 0.001 }); },
  wcOut(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 3000, f1: 900, q: 0.8, gain: 0.4, peak: 0.8 }); },
  wcTopple(S, t) { S.burst(t, { dur: 0.05, f: 3200, f1: 1200, q: 1, gain: 0.4 }); S.thump(t, { f0: 240, f1: 70, dur: 0.18, gain: 0.5 }); S.tone(t, 0.7, { type: 'sine', f0: 392, f1: 388, gain: 0.07, attack: 0.001 }); },
  wcSlam(S, t) { S.thump(t, { f0: 150, f1: 30, dur: 0.5, gain: 0.95 }); S.burst(t, { dur: 0.1, f: 2400, f1: 500, q: 0.7, gain: 0.6 }); for (const [f, g] of [[196, 0.1], [294, 0.07], [587, 0.04]]) S.tone(t, 1.2, { type: 'sine', f0: f, f1: f * 0.99, gain: g, attack: 0.001 }); },
});
