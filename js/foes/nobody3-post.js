'use strict';
// THE SECRET BOSS, FORM 3: GOING UP (plan 51, section 6): Tess's bow, and he has to lie down and use his boots. It shoots fence posts. Blows:
// nobody3-moves.js (POST). Everything in the second half hangs off the post he rides (pgRide: where its blunt end is, and which way it points).
{
  const P = NOB_POSES, pk = { pk: 1, pl: 1 }, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, bo: 1 }, ...o, { adv: 0 });
  P.pgLook = A({ fl: 0, rHx: 12, rHy: -38, pl: 1, rt: -4, tip: -16, ff: 5, fb: -4, cl: 0.1 }); P.pgTip = A({ rHx: 14, rHy: -34, lHx: 16, lHy: -26, rt: 18, hx: 4, drop: 4, ff: 11, fb: -9, tip: 4, cl: 0.6 });
  // flat on his back, both boots on the grip of it
  P.pgSit = A({ rHx: -12, rHy: -5, lHx: 10, lHy: -18, rt: -34, hx: -4, drop: 14, ff: 14, ffy: 4, fb: 8, fby: 1, tip: 14, cl: 0.3 }); const lie = { rt: -78, hx: -7, drop: 14.6, ly: 0.8, ff: 10, ffy: 18, fb: 10, fby: 13, lean: 0, tip: 34 };
  P.pgLie = A(lie, { rHx: -2, rHy: -22, lHx: -1, lHy: -17, cl: 0.1 }); P.pgDr = A(lie, { rHx: -19, rHy: -20, lHx: -17, lHy: -15, rt: -86, ff: 13, fb: 13, tip: 26, ey: 1, cl: 0.1 }); P.pgLs = A(lie, { rHx: -22, rHy: -26, lHx: -25, lHy: -13, rt: -72, ff: 11, fb: 11, tip: 46, cl: 0.7 });
  // and up on it. Hands back in his pockets
  P.pgHop = A({ rHx: -11, rHy: -28, lHx: 13, lHy: -32, rt: 14, drop: 4, ff: 8, ffy: 7, fb: -6, fby: 8, tip: -8, cl: 1.4 }); P.pgRd = A(pk, { rt: 8, drop: 7, ff: 11, fb: -11, tip: -2, cl: 1.5 }); P.pgRh = A(pk, { rt: 16, hx: 2, drop: 10, ff: 11, fb: -11, tip: 8, cl: 1.1 });
  P.pgLn = A({ rHx: -17, rHy: -34, lHx: 10, lHy: -44, rt: -30, hx: -5, drop: 8, ff: 13, fb: -9, tip: 20, ey: 2, cl: 1.6 }); P.pgCl = A({ rHx: 5, rHy: -15, lHx: 8, lHy: -13, rt: 34, drop: 11, ff: 8, fb: -8, tip: -22, cl: 1.6 });
  P.pgDn = A({ rHx: -13, rHy: -46, lHx: 13, lHy: -48, rt: 4, drop: 9, ff: 3, fb: -3, tip: 8, ey: 2, cl: 1.6 }); P.pgDl = A({ rHx: -14, rHy: -24, lHx: 14, lHy: -25, rt: 14, drop: 13, ff: 4, fb: -4, tip: -6, cl: 0.3 }); P.pgTop = A(pk, { ff: 2, fb: -2, rt: -3, tip: -14, cl: 0.5 });
}
function pgS(a) {
  const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), R = N.R, z = R[R.length - 1], bx = H.x + d * 6; return (N.S0 = { d, o: { x: bx, y: H.y, up: 0 }, g: { x: bx + d * 12, y: H.y - 17 }, home: NobMetal.foot(H, 'archer'), e: { x: d < 0 ? Math.max(46, z.x - 44) : Math.min(AW - 46, z.x + 44), y: z.y + 1, up: 26 },
    m: { x: R.reduce((m, u) => m + u.x, 0) / R.length + d * -4, y: R.reduce((m, u) => m + u.y, 0) / R.length + 3 } });
}
// how far back the string is (px), and where the bow's two ends are
function pgPull(a, t) { const G = POST, C = [...G.k.map((x, j) => [x - G.fly, j === 2 ? 0.8 : 0.5]), [G.go, 0.72]]; if (a.done) return 0; for (const [c, w] of C) { if (t > c - w + 0.14 && t <= c) return 17 * smooth(clamp((t - c + w - 0.14) / (w - 0.26), 0, 1)) + (t > c - 0.2 ? N3.sh(t, 0.6) : 0); if (t > c && t < c + 0.4) return -6 * Math.exp(-9 * (t - c)) * Math.cos((t - c) * 60); } return 0; }
// the post he is on: its blunt end, its angle on the stage (180: at the party, 270: straight up), and how far he is along it
function pgRide(a, t) {
  const S = pgS(a), G = POST, N = a.nb, d = S.d, R = N.R, s = t - N.L, lft = d < 0 ? 180 : 0, sg = d < 0 ? 1 : -1; if (t < G.go) return null;
  if (t < N.L) { const K = [[G.go, S.g.x + d * 62, S.o.y + 1, 18], ...R.map((u, i) => [G.on + G.gap * i, u.x - d * 8, u.y + 1, 25]), [N.L, S.e.x, S.e.y, 22]]; let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const p = K[i], q = K[i + 1], k = clamp((t - p[0]) / (q[0] - p[0]), 0, 1), l = i === K.length - 2, e = l ? easeOut(k) * 0.6 + k * 0.4 : k; return { x: lerp(p[1], q[1], e), y: lerp(p[2], q[2], k), up: lerp(p[3], q[3], k) + (i && !l ? -4 * Math.sin(k * Math.PI) : 0), an: lft + sg * 52 * Math.pow(clamp((s + 0.3) / 0.3, 0, 1), 2) }; }
  const T = N.Z - N.L; if (s < T - 0.55) { const z = Math.min(s, 1.2); return { x: S.e.x + d * -14 * easeOut(clamp(z / 0.5, 0, 1)), y: S.e.y, up: 22 + 330 * z + 760 * z * z, an: lft + sg * lerp(52, 90, smooth(clamp(z / 0.2, 0, 1))) }; }
  const k = clamp((s - T + 0.55) / 0.55, 0, 1); return { x: S.m.x, y: S.m.y, up: 560 * (1 - k * k), an: 90, dn: true };
}
NOB_WAY.nobUp = function (a, T) {
  const S = pgS(a), G = POST, N = a.nb, d = S.d, H = a.actor, m = N3.mix, h = { x: H.x, y: H.y, up: 0 }, q = N3.how(a); let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = N3.end(a, t), on = z => { const p = pgRide(a, z); if (p.dn) return { x: p.x, y: p.y + 1, up: p.up + 96 }; const r = p.an * D2R, b = 60; return { x: p.x - Math.cos(r) * b, y: p.y + 1, up: p.up + Math.sin(r) * b + 3 * Math.abs(Math.cos(r)) }; };
  if (q === 'far') return m(m(S.o, { x: S.o.x - d * 10, y: H.y, up: 0 }, easeOut(clamp(E / 0.3, 0, 1))), h, smooth(clamp((E - 1.25) / 0.5, 0, 1)));
  if (q === 'lift' || q === 'drop') { const p = q === 'lift' ? on(N.L - 0.01) : { x: S.m.x, y: S.m.y, up: 118 }, z = { x: S.m.x - d * 92, y: H.y, up: 0 }; return m(m(p, z, clamp(E / 0.42, 0, 1), 20), h, smooth(clamp((E - 1.2) / 0.65, 0, 1))); }
  if (q === 'end') { const top = { x: S.m.x, y: S.m.y + 1, up: 84 + 9 * Math.exp(-9 * E) }, b = { x: S.m.x - d * 46, y: S.m.y + 3, up: 0 }; return E < 1.42 ? top : m(m(top, b, clamp((E - 1.42) / 0.3, 0, 1), 12), h, smooth(clamp((E - 2.0) / 0.9, 0, 1))); }
  if (q === 'early' && a.done) return m(t < G.go ? S.o : { x: S.m.x - d * 70, y: H.y, up: 0 }, h, smooth(clamp((T - a.lastL - 0.5) / 1, 0, 1)));
  if (t < G.go) return t < 0.6 ? h : m(h, S.o, smooth(clamp((t - 0.6) / 0.3, 0, 1))); if (t < G.go + 0.2) return m(S.o, on(t), smooth((t - G.go) / 0.2), 10); return on(t);
};
// the bow: upright at home, over, and flat along the road with its ends going away from us and towards us
NobMetal.AT.nobUp = function (a, t, u) {
  if (!a.nb || t < 0.5) return { home: 9 }; const S = pgS(a), q = N3.how(a), E = N3.end(a, t), G = POST, d = S.d, hm = q ? (q === 'end' ? 1.7 : 0.8) : 0; if (q && E > hm) return { home: E - hm }; const pull = pgPull(a, t), o = NOB_WAY.nobUp(a, a.t0 + t);
  return { row: u.y - 14, draw(g, T) {
    const k = smooth(clamp((t - 0.5) / 0.42, 0, 1)), f = S.home, sk = q ? clamp((E - hm + 0.3) / 0.3, 0, 1) : 0, pl = k, by = t < G.go ? 0 : smooth(clamp((t - G.go - 0.3) / 0.5, 0, 1)) * 17, c = { x: S.g.x - d * 14 - d * 0, y: S.g.y + by }, n = d < 0 ? 1 : -1, tw = lerp(-1, 1, smooth(clamp((t - 0.5) / 0.3, 0, 1))), bd = (1 + Math.max(0, pull) * 0.014) * (Math.abs(tw) < 0.14 ? 0.14 : tw), hy = 33 - Math.max(0, pull) * 0.3;
    if (sk > 0) NobMetal.pool(g, c.x, c.y, 34 * (1 - Math.abs(sk - 0.4)), T); if (sk > 0.9) return; 
    // (he twists it round to point at you, and lays it down)
    const r = k * 180 * D2R, Lg = lerp(88, hy, k), m0 = { x: lerp(f.x, c.x, k), y: lerp(f.y - 88, c.y, k * k) }, lx = d * lerp(0, 5, k) + d * 16 * Math.sin(r) , A = { x: m0.x - lx * 0.5, y: m0.y + Lg * (1 - sk) }, B = { x: m0.x + lx * 0.5 + d * 22 * Math.sin(r), y: m0.y - Lg * (1 - sk) }; if (d < 0) N3.stretch(g, 'archer', B, A, T, bd, -1); else N3.stretch(g, 'archer', A, B, T, bd, -1);
    // its string, to wherever his hands have it
    const L = { x: A.x - d * 11 * bd * (k < 0.5 ? 1 : 1), y: lerp(A.y, B.y, 0.06) }, N = { x: B.x - d * 11 * bd, y: lerp(A.y, B.y, 0.94) }, M = { x: (L.x + N.x) / 2 - d * pull, y: (L.y + N.y) / 2 }; for (const [p, z] of [[L, M], [M, N]]) { const m = Math.ceil(Math.max(Math.abs(z.x - p.x), Math.abs(z.y - p.y))); for (let i = 0; i <= m; i++) { const x = lerp(p.x, z.x, i / m), y = lerp(p.y, z.y, i / m); NobMetal.R(g, '#0a0a12', x - 1, y, 3, 1); NobMetal.R(g, i % 9 < 2 ? '#ffffff' : NobMetal.oil((i + T * 30) / 14), x, y, 1, 1); } }
  } };
};
// ---------------------------------------------------------------- what it shoots
function pgPosts(q, a, t, T, front) {
  const S = pgS(a), G = POST, N = a.nb, d = S.d, out = N3.how(a), E = N3.end(a, t), an0 = d < 0 ? 180 : 0, sg = d < 0 ? 1 : -1, up0 = S.o.y - S.g.y, D = (p, an, sc, s = 96, fl) => NobMetal.draw(q, 'post', p.x, p.y - (p.up || 0), an, T, { s, sc, floor: fl });
  const nock = (c, w, sc) => { const k = clamp((t - c + w - 0.06) / 0.2, 0, 1); if (k <= 0 || t > c) return; const p = pgPull(a, t), y = S.g.y + 1; if (k < 1) NobMetal.pool(q, S.g.x - d * 26, S.o.y + 2, 12 * Math.sin(k * Math.PI), T); D({ x: S.g.x - d * (24 + p) + d * 96 * sc, y: lerp(S.o.y + 8, y, easeOut(k)) }, an0, sc, 96, k < 1 ? S.o.y + 2 : null); };
  G.k.forEach((L, j) => {
    const b = a.blows[j], sc = j === 2 ? 1.3 : 1, c = L - G.fly; if (!b || a.done && a.bi < j) return; if (!front) { if (t <= c) nock(c, j === 2 ? 0.8 : 0.5, sc); } const u = b.tgt, f = { x: u.x - d * 8, y: u.y + 1, up: 26 }, p0 = { x: S.g.x + d * 72 * sc, y: S.o.y, up: up0 }; if (t <= c) return;
    if (t < L) { if (front) D(N3.mix(p0, f, (t - c) / G.fly), an0, sc); return; } if (a.nobBrk === b) { if (!front || E > 0.75) return; const k = clamp(E / 0.22, 0, 1), z = N3.mix(f, { x: S.g.x + d * 20, y: S.o.y, up: up0 }, k), r = E - 0.22; D(r > 0 ? { x: z.x + d * 60 * r, y: z.y, up: z.up + 150 * r - 520 * r * r } : z, an0 + sg * 540 * Math.max(0, r), sc, 60, z.y + 2); return; }
    // past you, and into the road: there is a fence there now
    if (front) return; const X = u.x + d * (j === 2 ? 58 : 34), w = { x: d < 0 ? Math.max(16, X) : Math.min(AW - 16, X), y: u.y - 3, up: -10 }, k = clamp((t - L) / 0.2, 0, 1), g = t - L - 0.2, sink = smooth(clamp((out === 'far' || out === 'early' ? E - 0.5 : t - Math.min(L + 1.5, G.go - 0.55)) / 0.5, 0, 1))          // (gone again before he gets on the last one: they would be in front of you)
     , lean = an0 - sg * lerp(0, 74 - j * 6, k) + (g > 0 ? sg * 7 * Math.exp(-7 * g) * Math.sin(g * 46) : 0); if (sink >= 1) return; const p = N3.mix(f, w, k, 10); if (sink > 0) { NobMetal.pool(q, w.x, w.y + 1, 12 * Math.sin(sink * Math.PI), T); p.up -= 100 * sc * sink; } D(p, lean, sc, 96, k >= 1 ? w.y + 1 : null);
  });
  if (a.blows.length < 4 || out && out !== 'end' && out !== 'lift' && out !== 'drop') return; if (!front) { nock(G.go, 0.72, 1.2); return; }
  if (t <= G.go) return; if (out === 'lift' || out === 'drop') { if (E > 0.8) return; const p = out === 'lift' ? pgRide(a, N.L - 0.01) : { x: S.m.x, y: S.m.y, up: 14, an: 90 }; D({ x: p.x - d * 150 * E, y: p.y, up: p.up + 250 * E - 480 * E * E }, p.an + sg * 700 * E, 1.2, 60, p.y + 3); return; } if (out === 'early') return;
  if (t >= N.Z) { const sk = smooth(clamp((E - 1.6) / 0.45, 0, 1)); if (sk >= 1) return; if (sk > 0) NobMetal.pool(q, S.m.x, S.m.y, 18 * Math.sin(sk * Math.PI), T); D({ x: S.m.x, y: S.m.y + 26 + 120 * sk }, 90 + 4 * Math.exp(-6 * E) * Math.sin(E * 44), 1.2, 96, S.m.y + 1); return; }
  const p = pgRide(a, t); D(p, p.an, 1.2, 96, null);
}
// ---------------------------------------------------------------- and you, on the front of it
NOB_TOSS.nobUp = function (a, T, u) {
  const S = pgS(a), G = POST, N = a.nb, d = S.d, t = T - a.t0, q = N3.how(a), E = N3.end(a, t), i = N.R.indexOf(u), n = N.R.length; if (i < 0) return null; const tR = G.on + G.gap * i, b = nmLast(a, u, T);
  const at = z => { const p = pgRide(a, z), r = p.an * D2R, k = 11 + 13 * (n - 1 - i) * 0, o = 12 + 12 * i; if (p.dn) return { x: p.x + (i - (n - 1) / 2) * 10 - u.x, y: p.y + 2 + i, up: Math.max(-14, p.up - 22 - 6 * i), roll: d * 90 + (z * 400 + i * 130) % 360 * 0 }; return { x: p.x + Math.cos(r) * o - u.x, y: p.y + 1 + (i % 2), up: p.up - 22 - Math.sin(r) * o + (z < N.L ? 3 * Math.sin(z * 30 + i * 2) : 0), roll: d * (22 + (z > N.L - 0.1 ? 90 * smooth(clamp((z - N.L + 0.1) / 0.3, 0, 1)) + (z > N.L + 0.1 ? 220 * (z - N.L - 0.1) * (i % 2 ? 1 : 0.7) : 0) : 0)) }; };
  // (stopped: you come off it, and down on your own feet)
  if (a.nobBrk && (q === 'lift' || q === 'drop')) { const p = q === 'lift' ? at(N.L - 0.01) : { x: S.m.x + (i - 1) * 18 - u.x, y: S.m.y, up: 34, roll: 0 }, D = 0.42, k = E / D; return k >= 1 ? null : { x: p.x * (1 - smooth(k)), y: lerp(p.y, u.y, k), up: nobArc(E, D, p.up, 0, 620), roll: lerp(p.roll, 0, smooth(k)), pose: 'guard', w: 0.7 * (1 - k) }; }
  if (q !== 'far' && q !== 'early' && t >= tR && b && a.blows.length > 3) {
    if (t < N.Z) { const z = at(t), w = smooth(clamp((t - tR) / 0.07, 0, 1)); return { x: z.x * w, y: lerp(u.y, z.y, w), up: z.up * w, roll: z.roll * w, pose: 'hurt' }; }
    // flat, all round the bottom of it
    const s = t - N.Z, X = S.m.x + [-34, 30, -6, 12][i % 4] - u.x, Y = S.m.y + [2, 1, 11, -9][i % 4], J = 0.34, rl = [-90, 90, 90, -90][i % 4]; if (s < J) { const k = s / J; return { x: lerp(S.m.x - u.x, X, easeOut(k)), y: lerp(S.m.y, Y, k), up: lerp(-2, -14, k) + 26 * Math.sin(k * Math.PI), roll: rl * easeOut(k) + 360 * k * Math.sign(rl) * 0, pose: 'hurt' }; } if (u.down) return { x: X, y: Y, up: 0, roll: 0, pose: null };
    const f = 1.25 + 0.12 * i, k = clamp((s - f) / 0.55, 0, 1); return k >= 1 ? null : { x: X * (1 - smooth(k)), y: lerp(Y, u.y, smooth(k)), up: -14 * (1 - k) + 24 * Math.sin(k * Math.PI), roll: rl * (1 - smooth(Math.min(1, k * 1.5))), pose: k < 0.6 ? 'hurt' : null };
  }
  if (b && !nobSafe(b) && (b.def.k === 'post' || b.def.k === 'far') && !u.down) { const s = T - b.nobT, big = b.def.k === 'far'; if (!big) { const w = castBump(s, 0, 0.6, 0.05, 0.36); return w > 0.02 ? { x: d * 14 * w, up: 5 * Math.sin(Math.min(1, s / 0.3) * Math.PI), roll: d * 24 * w, pose: 'hurt', w } : null; }
    const X = d * 46, D = 0.46, k = s / D; if (k < 1) return { x: X * easeOut(k), up: nobArc(s, D, 4, 0, 520), roll: d * 360 * smooth(k), pose: 'hurt' }; const w = 1 - smooth(clamp((s - D - 0.3) / 0.4, 0, 1)); return w > 0.01 ? { x: X * w, up: 0, roll: 0, pose: 'kneel', w: Math.min(1, w * 1.5) } : null; } return null;
};
N3.move('nobUp', {
  state(v, p, s, a) { const N = a.nb, q = N3.how(a); if (!q && s > POST.go + 0.2) { const z = pgRide(a, s), d = View.dirOf(a.actor), k = z.dn ? 0 : Math.abs(z.an - (d < 0 ? 180 : 0)); p.roll = k * -d; p.piv = 2; } },
  cam(a, s, c, E) {
    const S = pgS(a), G = POST, N = a.nb, d = S.d, H = a.actor, K = [[0.15, 0.6, { x: S.g.x, y: H.y - 58, z: 1.25 }], [0.8, 1.3, { x: S.g.x + d * 14, y: H.y - 30, z: 1.75 }], [1.8, 2.2, N3.WIDE], [2.35, 2.7, N3.WIDE], [3.2, 3.8, { x: S.g.x + d * 10, y: H.y - 28, z: 1.7 }], [3.98, 4.25, N3.WIDE], [4.7, 5.3, { x: S.g.x + d * 10, y: H.y - 30, z: 1.6 }], [G.go, G.go + 0.4, { x: S.m.x - d * 20, y: S.m.y - 44, z: 1.25 }], [N.L - 0.2, N.L + 0.3, { x: AW / 2, y: AH / 2 - 8, z: 1.02 }], [N.Z - 1.0, N.Z - 0.1, { x: S.m.x, y: S.m.y - 56, z: 1.45 }]].filter(z => !a.done || z[0] < a.lastL - a.t0); if (a.done) { const e = a.lastL - a.t0; K.push([e + 0.9, e + 1.7, c]); } return K;
  },
  act(a, d, Sp, e) {
    const G = POST, S = pgS(a), N = a.nb; Sp('nobCloth', 0.5); Sp('nmThud', 0.9); for (const L of [...G.k, G.go + G.fly]) { Sp('pgPull', L - G.fly - 0.5); Sp('pgLoose', L - G.fly); } Sp('tbSlide', G.go + 0.2); Sp('tbWhirl', N.L - 0.1); Sp('nobTumble', N.Z - 1.0); Fx.kind('pgFly', { a, t0: a.t0, life: 16 }); Fx.kind('pgShade', { floor: true, a, t0: a.t0, life: 16 }); View.nmShake = [{ t: a.t0 + 0.92, amp: 3 }];
    const F = View.F; (View.props = View.props || []).push({ F, t0: 0, t1: e.t + 16, y: () => (F.act === a ? a.actor.y - 10 : 1e9), draw(g, t) { if (F.act === a) pgPosts(g, a, N3.now(a), t, false); } });
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nmGrow', 1.0); },
  land(a, u, k, hit, d, Sp, e) {
    const S = pgS(a), N = a.nb, c = { x: u.x - d * 4, y: u.y - 27 };
    if (k === 'post' || k === 'far') { Sp('pgHit'); Fx.kind('pgPick', { hitBehind: hit ? u : null, x: c.x, y: c.y, fy: u.y, d, n: k === 'far' ? 9 : 5, t0: e.t, life: k === 'far' ? 0.7 : 0.5, seed: e.blow.i }); N3.shake(k === 'far' ? 9 : 5, d, 0.25); if (e.blow !== a.nobBrk) { const X = u.x + d * (k === 'far' ? 58 : 34); N3.dust(d < 0 ? Math.max(16, X) : Math.min(AW - 16, X), u.y - 3, 6, 0.2); Sp('nmThud', 0.2); if (hit && k === 'far') { Sp('nobSkid', 0.1); N3.dust(u.x + d * 44, u.y, 6, 0.46); } } }
    if (k === 'ride') { Sp('pgHit'); Fx.kind('pgPick', { hitBehind: hit ? u : null, x: c.x, y: c.y, fy: u.y, d, n: 4, t0: e.t, life: 0.45, seed: e.blow.i }); N3.shake(5, d, 0.2); }
    if (k === 'lift' && !N.f1) { N.f1 = 1; Sp('nobLift'); Sp('nobQuake'); N3.shake(10, 0, 0.35); for (const z of [0, 16, 34]) N3.dust(S.e.x - d * z, S.e.y, 8, 0.01 * z); Fx.kind('pgGust', { x: S.e.x, y: S.e.y, d, t0: e.t, life: 0.7 }); }
    if (k === 'drop' && !N.f2) { N.f2 = 1; Sp('nobQuake'); Sp('nmThud'); Sp('nobRock', 0.02); N3.shake(16, 0, 0.6); Fx.kind('nobCrack', { x: S.m.x, y: S.m.y + 2, r: 96, n: 8, seed: 5, t0: e.t, life: 2.4 }); for (let i = 0; i < 6; i++) for (const q of [1, -1]) Fx.dust({ x: S.m.x + q * (8 + 17 * i), y: S.m.y + 4 * Math.sin(i * 2), dir: q, n: 8, t0: e.t + 0.03 * i }); Fx.kind('pgBurst', { x: S.m.x, y: S.m.y, t0: e.t, life: 0.8, hitBehind: N.R[0] }); if (!a.nobBrk) { for (const t of [0.34, 0.36]) Sp('nobFlat', t); Sp('nobStep', 1.72); } }
  },
});
Object.assign(FX_KINDS, {
  pgFly(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a); pgPosts(q, a, t, View.F.t, true);
    // air coming off the front of it while he is on it
    const G = POST, N = a.nb; if (!a.done && t > G.go + 0.05 && t < N.L + 0.5) { const p = pgRide(a, t), r = p.an * D2R, c = Math.cos(r), n = Math.sin(r); for (let i = 0; i < 16; i++) { const z = (hash2(i, 3, 5) + t * (3 + 2 * hash2(i, 1, 5))) % 1, s = i % 2 ? 1 : -1, L = 10 + 18 * hash2(i, 2, 5), w = 11 + 12 * Math.sqrt(z) + 5 * hash2(i, 6, 5); for (let k = 0; k < L; k++) { const b = 8 - z * 130 - k, x = p.x + c * b - n * s * w, y = p.y - p.up + n * b + c * s * w; q.fillStyle = i % 7 === 3 ? nobOilC(i) : k < 4 ? '#ffffff' : '#a49cc0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } } } },
  // it is coming down there
  pgShade(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } if (a.done && N3.how(a) !== 'end') return; const t = N3.now(a), N = a.nb, S = pgS(a), k = clamp((t - N.Z + 1.25) / 1.25, 0, 1) * (1 - clamp((t - N.Z) / 0.2, 0, 1)); if (k <= 0) return; const r = 8 + 52 * k * k, ry = r * 0.3; for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); for (let x = -w; x <= w; x++) { if (Math.abs(x) > w - 5 && (x + j) & 1) continue; q.fillStyle = 'rgba(6,4,12,' + (0.35 + 0.5 * k).toFixed(2) + ')'; q.fillRect(Math.round(S.m.x + x), Math.round(S.m.y + j), 1, 1); } } },
  // bits of fence, going on without it
  pgPick(q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.seed + 1, k), v = 90 + 190 * h(1), x = e.x + e.d * v * dt * (1 - 0.35 * u), y = Math.min(e.fy, e.y + (h(2) - 0.62) * 190 * dt + 330 * dt * dt), an = h(3) * 6 + dt * (14 + 12 * h(4)) * (y >= e.fy ? 0 : 1), L = (5 + 8 * h(5)) * (1 - u * u), c = Math.cos(an), s = Math.sin(an); for (let k = -L; k <= L; k++) for (let j = -2; j <= 2; j++) { q.fillStyle = Math.abs(j) === 2 ? '#05050a' : j === -1 ? '#e8e8f6' : j === 0 ? nobOilC(i + Math.floor(dt * 12)) : '#1a1a28'; q.fillRect(Math.round(x + c * k - s * j), Math.round(y + s * k + c * j), 1, 1); } }
    const g = easeOut(clamp(dt / 0.12, 0, 1)), z = 1 - u; for (let i = -22; i <= 22; i++) { const a = i / 22 * 1.45, r = 22 * g; if (hash2(i + 30, e.seed, 2) < u * 1.3) continue; const x = e.x + e.d * (Math.cos(a) * r * 0.5 + 4 + 30 * u), y = e.y + Math.sin(a) * r * 1.1; q.fillStyle = i % 6 ? '#ffffff' : nobOilC(i); q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(4 * z)), 1); } },
  // the road where he left it
  pgGust(q, e, u, dt) { for (let i = 0; i < 26; i++) { const h = k => hash2(i, 9, k), x = e.x + (h(1) - 0.5) * 60 + e.d * -10, v = 260 + 330 * h(2), y = e.y - v * dt + 20 * h(3), L = (14 + 34 * h(4)) * (1 - u); if (y - L < -60) continue; for (let k = 0; k < L; k++) { q.fillStyle = i % 5 === 2 ? nobOilC(i) : k < 5 ? '#ffffff' : k < L * 0.6 ? '#b8b0d0' : '#6a6290'; q.fillRect(Math.round(x), Math.round(y + k), i % 4 ? 1 : 2, 1); } } },
  pgBurst(q, e, u, dt) { for (let i = 0; i < 22; i++) { const h = k => hash2(i, 4, k), an = Math.PI + (i + 0.5) / 22 * Math.PI, v = 130 + 150 * h(1), x = e.x + Math.cos(an) * v * dt * 1.5, y = e.y + Math.sin(an) * v * dt + 260 * dt * dt, L = (7 + 10 * h(2)) * (1 - u), r = Math.atan2(Math.sin(an) * v + 520 * dt, Math.cos(an) * v * 1.5), c = Math.cos(r), s = Math.sin(r); if (y > e.y + 12) continue; for (let k = 0; k < L; k++) for (let j = -1; j <= 1; j++) { q.fillStyle = j ? '#07070c' : k < 3 ? '#ffffff' : nobOilC(i); q.fillRect(Math.round(x - c * k - s * j), Math.round(y - s * k + c * j), 1, 1); } } },
});
Object.assign(SOUNDS, {
  pgPull(S, t) { S.tone(t, 0.46, { type: 'sawtooth', f0: 60, f1: 150, gain: 0.05, attack: 0.1 }); for (let i = 0; i < 5; i++) S.burst(t + 0.08 * i, { dur: 0.02, f: 900 + 160 * i, q: 3, gain: 0.12 }); }, pgLoose(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 150, f1: 74, gain: 0.22, attack: 0.002 }); S.swish(t, { dur: 0.22, f0: 600, fp: 2600, f1: 700, q: 0.8, gain: 0.3, peak: 0.3, pan: -0.3 }); S.thump(t, { f0: 170, f1: 60, dur: 0.12, gain: 0.4 }); },
  pgHit(S, t) { S.thump(t, { f0: 210, f1: 54, dur: 0.18, gain: 0.6 }); S.burst(t, { dur: 0.07, f: 1200, f1: 400, q: 0.8, gain: 0.35 }); S.tone(t, 0.35, { type: 'triangle', f0: 320, f1: 300, gain: 0.07, attack: 0.001 }); }, nobTumble(S, t) { S.tone(t, 0.98, { type: 'sine', f0: 1500, f1: 420, gain: 0.07, attack: 0.1 }); S.swish(t + 0.4, { dur: 0.6, f0: 300, fp: 1400, f1: 1800, q: 0.6, gain: 0.2, peak: 0.9 }); },
});
