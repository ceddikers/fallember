'use strict';
// THE SECRET BOSS, FORM 4: NOT LOOKING (plan 51, section 7). He yawns, turns his back on all of you and looks at the sky, and the wing does it. Blows: nobody4b-moves.js
// (N4_BACK). It is an arm with a hand as big as a door (N4.WING): down on you, back up under you, along the road under everybody. The last one he does turn round for: it goes up
// over him, as big as the road is, and comes down flat, and leaves its print.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 });
  P.nlkYawn = A({ rt: -8, tip: -20, co: 1, ya: 1, ey: 1, sh: -1.4, ff: 5, fb: -5, cl: 0.2 }); P.nlkAway = A({ rt: 2, tip: 6, ey: 1, ff: 6, fb: -4, cl: 0.7 }); P.nlkUp = A({ rt: -6, tip: -24, ff: 6, ffy: 3, fb: -5, cl: 0.3 });
  P.nlkIdle = A({ rt: -4, tip: -16, ff: 6, ffy: 4, fb: -4, fby: 1, cl: 0.3 }); P.nlkIdle2 = A({ rt: 2, tip: 10, ff: 7, ffy: 2, fb: -5, fby: 3, cl: 0.3 });
  // (all he does about it is let it: up on his toes as it goes up, down a little as it lands)
  P.nlkRise = A({ rt: 12, hx: 2, tip: -6, ff: 9, ffy: 5, fb: -7, fby: 2, cl: 0.6 }); P.nlkDip = A({ rt: -16, hx: -2, tip: 4, ff: 8, fb: -8, drop: 4, cl: 1.2 });
  P.nlkNail = A({ pk: 0, rHx: 9, rHy: -33, rt: -4, tip: 14, ff: 7, ffy: 4, fb: -3, fby: 6, cl: 0.25 });
  P.nlkTurn = A({ rt: 2, tip: 12, ey: 2, ff: 6, fb: -6, cl: 0.8 }); P.nlkTall = A({ pk: 0, pl: 0, rHx: -13, rHy: -30, lHx: -8, lHy: -27, rt: -22, hx: -4, tip: 16, ey: 2, ff: 8, ffy: 5, fb: -8, fby: 7, cl: 1 });
  P.nlkOver = A({ pk: 0, pl: 0, rHx: 6, rHy: -44, lHx: 10, lHy: -40, rt: 10, hx: 2, tip: 0, ey: 2, ff: 12, ffy: 4, fb: -9, fby: 3, cl: 1.6 }); P.nlkDown = A({ pk: 0, pl: 0, rHx: 18, rHy: -13, lHx: 20, lHy: -15, rt: 46, hx: 5, tip: -28, ey: 2, ff: 17, fb: -15, drop: 11, cl: 1.8 });
}
const N4_BKP = {}, N4_BKR = 104;          // how far off he stands: a slap's length
function n4BkS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), R = N.R, n = N.M.length, G = N4_BACK, cx = R.reduce((m, u) => m + u.x, 0) / R.length, Y = R.map(u => u.y), y0 = Math.min(...Y), y1 = Math.max(...Y), A = [[0, 240], [1.5, 236], [G.first - 0.6, 250, smooth]];
  // (which way it points: 180 is straight out behind him, at you; 270 straight up)
  const dn = t => A.push([t - 0.26, 282, smooth], [t - 0.13, 286], [t, 172], [t + 0.12, 152, easeOut], [t + 0.24, 154]), up = t => A.push([t - 0.24, 126, smooth], [t - 0.13, 122], [t, 180], [t + 0.14, 256, easeOut], [t + 0.26, 262]);
  N.P.forEach((t, i) => (i % 2 ? up : dn)(t)); (n % 2 ? up : dn)(N.e); const B = N.B2, Z = N.Z; A.push([N.e + 0.7, 236, smooth], [B - 0.62, 236], [B - 0.34, 204, smooth], [B - 0.16, 200], [B, 176], [B + 0.18, 158, easeOut], [B + 0.6, 200, smooth], [B + G.look, 232, smooth], [Z - 0.7, 258, smooth], [Z - 0.18, 250], [Z, 368, k => k * k], [Z + 0.5, 370], [Z + 0.86, 270, smooth], [Z + 1.2, 240, smooth]);
  const S = [[1.0, 1], [G.first - 0.3, 1.5, smooth], [N.e + 0.3, 1.5], [B - 0.4, 1.75, smooth], [B + 0.3, 1.75], [B + G.look, 1.4, smooth], [Z - 0.5, 3.1, smooth], [Z + 0.5, 3.3], [Z + 0.95, 1.2, smooth], [Z + 1.3, 1, smooth]];
  const Q = [[0, H.x, H.y, 0], [1.1, H.x, H.y, 8], ...N.P.map((t, i) => [t - 0.2, N.M[i].x - d * N4_BKR, N.M[i].y - 1.5, 12]), ...N.P.map((t, i) => [t + 0.2, N.M[i].x - d * N4_BKR, N.M[i].y - 1.5, 10]), [N.e + 0.2, N.M[n - 1].x - d * (N4_BKR + 3), N.M[n - 1].y - 1.5, 14], [B - 0.5, cx - d * 116, y0 - 16, 20], [B - 0.2, cx - d * 116, y0 - 16, 14], [B + 0.14, cx - d * 112, y1 - 1.5, 5], [B + 0.5, cx - d * 118, y1 - 1.5, 12], [B + G.look + 0.2, cx - d * 128, y0, 14], [Z - 0.5, cx - d * 136, y0 - 2, 40], [Z - 0.16, cx - d * 136, y0 - 2, 42], [Z, cx - d * 128, y0 - 2, 2], [Z + 0.6, cx - d * 128, y0 - 2, 2]].sort((p, q) => p[0] - q[0]);
  return (N.X = { d, cx, y0, y1, n, A, S, Q, at: N4.path(Q), T2: B + G.look + 0.06 });
}
N4.WING.nobBack = (a, s) => {
  const X = n4BkS(a), q = N3.how(a), e = a.lastL - a.t0, brk = q && q !== 'end'; if (brk && s > e) { const E = s - e, k = smooth(N4.U(E, 0.3, 0.9)), w = N4.WING.nobBack(a, e - 0.01); return { an: w.an + 60 * easeOut(N4.U(E, 0, 0.3)), sc: lerp(w.sc, 1, k), m: 1 - k }; }
  const m = smooth(N4.U(s, 1.0, 1.6)) * (1 - smooth(N4.U(s, a.nb.Z + 0.8, a.nb.Z + 1.3))), sc = nobKeyed(X.S, s); return { an: nobKeyed(X.A, s), sc: m < 0.01 ? 1 : sc, m, sp: s > a.nb.Z - 0.1 ? 0.8 : 0.62, st: s > a.nb.Z - 0.4 ? 1 - N4.U(s, a.nb.Z - 0.1, a.nb.Z - 0.01) : 1 };
};
N4.add('nobBack', {
  way(a, t) {
    const X = n4BkS(a), N = a.nb, H = a.actor, d = X.d, p = X.at(t), o = { x: p[0], y: p[1], up: Math.max(0, p[2]), face: t < 0.9 || t > X.T2 ? 1 : -1 }; if (N3.how(a) !== 'end') return o;
    const E = N3.end(a, t), h = smooth(N4.U(E, 1.24, 2.1)), b = X.at(N.Z + 0.6); return { x: lerp(E > 0.6 ? b[0] : o.x, H.x, h), y: lerp(E > 0.6 ? b[1] : o.y, H.y, h), up: E > 0.6 ? 2 + 4 * 46 * h * (1 - h) : o.up, face: 1 };
  },
  blades() { return null; },
  toss(a, T, u) {
    const X = n4BkS(a), N = a.nb, d = X.d, b = nmLast(a, u, T); if (!b) return null; const k = b.def.k, s = T - b.nobT, dead = N4.out(a, u, T), i = N.R.indexOf(u); if (nobSafe(b)) return N4.held(s);
    // (down: flat on the road where they are, and off it again; up: over on their backs; the sweep: their feet go and the rest of them follows; the last: flat, and then up off the road with everything else)
    if (k === 'slap' || k === 'slap2') { const up = (k === 'slap2' ? X.n : a.blows.indexOf(b)) % 2; return N4.fly(s, up ? { D: 0.66, x: d * 20, h: 58, r: d * 2, lie: 0.14, dead } : { D: 0.42, x: d * 14, h: 14, r: d, lie: 0.06, dead }); }
    if (k === 'broom') return N4.fly(s, { D: 0.6 + 0.05 * i, x: d * (30 + 8 * i), h: 30 + 8 * i, r: -d * 2, lie: 0.3, dead });
    const w = 0.3; if (s < w) return { x: 0.01, up: -13, roll: d * 90, pose: 'hurt' }; return N4.fly(s - w, { D: 0.95, x: d * (14 + 7 * i), h: 84 + 12 * i, r: d * 2, lie: 0.5, dead, from: { x: 0, up: -13, r: d * 90 } });
  },
  cam(a, s, c, E) {
    const X = n4BkS(a), N = a.nb, H = a.actor, d = X.d, p = N4.at(a, s), e = a.lastL - a.t0, K = [[0.15, 0.6, { x: H.x + d * 6, y: H.y - 36, z: 2.1 }], [1.1, 1.8, { x: p.x + d * 52, y: p.y - 38, z: 1.6 }], [N.e + 0.5, N.e + 0.9, { x: p.x + d * 62, y: (X.y0 + X.y1) / 2 - 36, z: 1.55 }], [N.B2 + 0.5, N.B2 + 1.1, { x: p.x + d * 10, y: p.y - p.up - 36, z: 1.9 }], [N.Z - 1.0, N.Z - 0.5, { x: lerp(X.cx, p.x, 0.5), y: 176, z: 1.12 }], [N.Z - 0.1, N.Z + 0.02, { x: lerp(X.cx, p.x, 0.3), y: X.y0 - 18, z: 1.34 }]];
    if (N3.how(a) === 'end') K.push([N.Z + 0.35, N.Z + 0.7, { x: X.cx - d * 10, y: X.y0 - 30, z: 1.26 }], [N.Z + 1.4, N.Z + 2.1, c]); return a.done && N3.how(a) !== 'end' ? K.filter(z => z[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) { const N = a.nb, X = n4BkS(a); Sp('nobYawn', 0.3); Sp('nobCloth', 0.9); Sp('nlkStretch', 1.1); [...N.P, N.e].forEach((t, i) => Sp((i === N.P.length ? X.n : i) % 2 ? 'nlkWhipUp' : 'nlkWhip', t - 0.16)); Sp('nlkBroom', N.B2 - 0.2); Sp('nobCloth', X.T2); Sp('nlkStretch', N.Z - 1.1); Sp('nlkFall', N.Z - 0.2); { const bk = N.R.slice().sort((p, q) => p.y - q.y)[0]; [...N.P, N.e, N.B2, N.Z].forEach((L, i) => Fx.kind('nlkArc', { a, L, hitBehind: i < X.n ? N.M[i] : i === X.n ? N.M[X.n - 1] : bk, t0: a.t0 + L - 0.14, life: 0.5 })); } },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nlkStretch', 0.2); },
  land(a, u, k, hit, d, Sp, e) {
    const X = n4BkS(a), N = a.nb; if (k === 'slap' || k === 'slap2') { const up = (k === 'slap2' ? X.n : e.blow.i) % 2; Sp('nlkSmack'); N3.shake(k === 'slap2' ? 8 : 5, up ? 0 : d, 0.2); if (hit) { Fx.kind('nlkPuff', { hitBehind: u, x: u.x, y: u.y - (up ? 22 : 16), d, up, n: k === 'slap2' ? 9 : 6, sd: e.blow.i + 2, t0: e.t, life: 1.5 }); N3.dust(u.x + d * 8, u.y, up ? 5 : 9, 0.02); Sp('nobFlat', up ? 0.66 : 0.42); } return; }
    if (k === 'broom') { if (!N.f1) { N.f1 = 1; Sp('nlkSmack'); Sp('rdSkid'); N3.shake(9, d, 0.35); if (!a.nobBrk) { Fx.kind('nlkSwept', { floor: true, a, t0: e.t - 0.14, life: 0.8 }); for (let i = 0; i < 6; i++) Fx.dust({ x: X.cx - d * 40 + d * 18 * i, y: lerp(X.y0, X.y1, i / 5) + 4, dir: d, n: 8, t0: e.t + 0.02 * i }); } } if (hit && !a.nobBrk) { Fx.kind('nlkPuff', { hitBehind: u, x: u.x, y: u.y - 14, d, up: 0, n: 5, sd: e.blow.i + 5, t0: e.t, life: 1.4 }); N3.dust(u.x + d * 34, u.y, 6, 0.64); Sp('nobFlat', 0.64); } return; }
    if (N.f2) return; N.f2 = 1; Sp('n4Break'); Sp('nlkSmack'); N3.shake(17, 0, 0.6); if (a.nobBrk) return; const sx = N4.hands(a, N.Z).sh.x; Fx.kind('nlkPrint', { floor: true, x: sx + d * 14, y: lerp(X.y0, X.y1, 0.6), d, t0: e.t, life: 3.2 }); Fx.kind('nlkGust', { x: X.cx, y: X.y1, t0: e.t, life: 0.7 }); Fx.kind('n4Rocks', { x: X.cx, y: X.y1 + 4, n: 15, v: 210, w: 170, sd: 61, big: 1, t0: e.t + 0.26, life: 1.5 }); for (let i = 0; i < 7; i++) N3.dust(X.cx + (i - 3) * 30, X.y1 + 6, 9, 0.02 * i);
    Fx.kind('nlkPuff', { x: X.cx, y: X.y0 - 10, d, up: 1, n: 20, big: 1, w: 190, sd: 77, t0: e.t + 0.02, life: 3.2 }); View.nmShake = [{ t: e.t + 0.3, amp: 7 }, { t: e.t + 1.25, amp: 4 }]; Sp('nlkLift', 0.3); Sp('nobFlat', 1.25); for (const h of N.R) N3.dust(h.x + d * 20, h.y, 6, 1.25);
  },
});
Object.assign(FX_KINDS, {
  // where the wing has just been: white at the front of it, then the colour of its feathers, coming apart
  nlkArc(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), N = a.nb, q0 = N3.how(a); if (q0 && q0 !== 'end') return; const L = e.L; if (t < L - 0.14 || t > L + 0.2) return; const sw = L === N.B2, big = L === N.Z, fl = big ? N4.at(a, L).y + 6 : null, fade = 1 - smooth(clamp((t - L - 0.08) / 0.12, 0, 1));
    N4.smear(q, s => { if (s < L - 0.15) return null; const o = N4.wingAt(a, s), H = N4.hands(a, s), z = H.sh, r = o.an + o.bend * 0.7 - 8; return { x: z.x, y: z.y, a: (H.f > 0 ? r : 180 - r), s: o.sc }; }, big ? Math.min(t, L) : Math.min(t, L + 0.12), 52, 96, (sw ? 0.2 : 0.11) * fade + 0.003, { pale: true, hue: L * 4, floor: fl });
  },
  // feathers out of it, thrown: they go off fast and then they are only feathers
  nlkPuff(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.sd || 1, k), an = (e.up ? -90 + 130 * (h(1) - 0.5) : (e.d > 0 ? 0 : 180) + 100 * (h(1) - 0.5)) * D2R, v = (70 + 150 * h(2)) * (e.big ? 1.4 : 1), f = (1 - Math.exp(-4.2 * dt)) / 4.2, x0 = e.x + (h(3) - 0.5) * (e.w || 16), x = x0 + Math.cos(an) * v * f + 9 * Math.sin(dt * (2 + 2 * h(4)) + i) * Math.min(1, dt * 1.4), y = e.y + Math.sin(an) * v * f + 17 * dt * dt * (0.7 + 0.6 * h(5)) + 8 * dt, life = e.life * (0.6 + 0.4 * h(6)); if (dt > life) continue; const z = 1 - smooth(clamp((dt - life + 0.4) / 0.4, 0, 1)), sp = an / D2R + (1 - Math.exp(-3 * dt)) * 500 * (h(7) - 0.5) + 24 * Math.sin(dt * 3 + i), X0 = Math.floor(x) - 18, Y0 = Math.floor(y) - 18; q.save(); q.globalAlpha *= z;
      N3.paint(q, X0, Y0, 36, 36, (put, D, w, hh) => { NobWing.feather(D, { f: 1, x: x - X0 - Math.cos(sp * D2R) * 6, y: y - Y0 - Math.sin(sp * D2R) * 6, w, h: hh }, 0, 0, sp, (9 + 8 * h(8)) * (e.big ? 1.5 : 1), (1.5 + 0.8 * h(9)) * (e.big ? 1.35 : 1), 22, 0.3); NobWing.edge(D, w, hh); }); q.restore(); }
  },
  // the road, wiped: pale lines bent the way it went, from the back of it to the front
  nlkSwept(q, e, u, dt) { const a = e.a, X = n4BkS(a), g = easeOut(clamp(dt / 0.26, 0, 1)), al = 1 - smooth(clamp((u - 0.4) / 0.6, 0, 1)); q.save(); q.globalAlpha = al; for (let j = 0; j < 11; j++) { const r = 34 + j * 13 + 5 * hash2(j, 2, 9), x0 = X.cx - X.d * 112, n = Math.round((60 + 30 * hash2(j, 4, 4)) * g); for (let i = 0; i < n; i++) { if (hash2(i >> 3, j, 3) < u * 1.1) continue; const k = i / 80, y = lerp(X.y0 - 12, X.y1 + 12, k), x = x0 + X.d * r * (0.82 + 0.5 * Math.sin(k * Math.PI)); q.fillStyle = j % 4 === 1 ? N4.oil(j + i / 12) : j % 3 ? '#cfcce6' : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 2, 1); } } q.restore(); },
  // the air it pushed out from under itself, along the road both ways
  nlkGust(q, e, u, dt) { for (let i = 0; i < 46; i++) { const h = k => hash2(i, 5, k), s = i % 2 ? 1 : -1, v = 420 + 380 * h(1), x = e.x + s * (20 + v * dt * (1 - 0.4 * u)), y = e.y + 6 - 58 * h(2) * h(2) - 24 * u * h(3), l = (26 + 60 * h(4)) * (1 - u); q.fillStyle = h(5) > 0.8 ? N4.oil(i) : h(5) > 0.4 ? '#ffffff' : '#b8b4d4'; q.globalAlpha = 0.9 * (1 - u); q.fillRect(Math.round(s > 0 ? x - l : x), Math.round(y), Math.round(l), h(6) > 0.7 ? 2 : 1); } q.globalAlpha = 1; },
  // and its print: every feather of it, pressed into the road
  nlkPrint(q, e, u, dt) {
    const al = 1 - smooth(clamp((u - 0.75) / 0.25, 0, 1)), d = e.d, c = N4_BKP.c || (N4_BKP.c = ['#b094c4', '#1c1230'].map((z, i) => NobWing.shape(N4.wingShape({ an: 356, bend: 0, sc: 2.5, m: 1, sp: 0.9 }), i ? ['#0e0818', '#140d24', '#1e1434', '#2e2148'] : [z, z, z, z], i ? '#0a0612' : z))); q.save(); q.globalAlpha = al; q.imageSmoothingEnabled = false; q.translate(Math.round(e.x), Math.round(e.y)); q.scale(d, 0.5); for (const i of [0, 1]) q.drawImage(c[i], -120, -190 + (i ? 0 : 5)); q.restore(); q.save();
    if (dt < 0.9) for (let i = 0; i < 60; i++) { const r = hash2(i, 8, 8); if (r < dt) continue; q.fillStyle = N4.oil(i + dt * 9); q.fillRect(Math.round(e.x + d * (20 + 190 * hash2(i, 1, 6))), Math.round(e.y - 34 * hash2(i, 2, 6)), 2, 1); } q.restore();
  },
});
for (const k of ['nlkSwept', 'nlkPrint']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  nlkStretch(S, t) { S.swish(t, { dur: 0.6, f0: 200, fp: 900, f1: 420, q: 0.6, gain: 0.3, peak: 0.5 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + i * 0.07, { dur: 0.05, f: 1500 + 300 * (i % 3), f1: 900, q: 0.8, gain: 0.07 }); },
  nlkWhip(S, t) { S.swish(t, { dur: 0.24, f0: 500, fp: 2300, f1: 500, q: 0.6, gain: 0.42, peak: 0.7 }); }, nlkWhipUp(S, t) { S.swish(t, { dur: 0.26, f0: 400, fp: 1900, f1: 2600, q: 0.6, gain: 0.42, peak: 0.6 }); },
  nlkSmack(S, t) { S.burst(t, { dur: 0.07, f: 2100, f1: 500, q: 0.7, gain: 0.6 }); S.thump(t, { f0: 170, f1: 44, dur: 0.26, gain: 0.7 }); S.burst(t + 0.02, { dur: 0.3, f: 900, f1: 300, type: 'lowpass', gain: 0.22 }); },
  nlkBroom(S, t) { S.swish(t, { dur: 0.55, f0: 260, fp: 1500, f1: 420, q: 0.5, gain: 0.5, peak: 0.45 }); },
  nlkFall(S, t) { S.swish(t, { dur: 0.26, f0: 160, fp: 700, f1: 1900, q: 0.5, gain: 0.6, peak: 0.9 }); },
  nlkLift(S, t) { S.swish(t, { dur: 0.9, f0: 300, fp: 1300, f1: 600, q: 0.5, gain: 0.3, peak: 0.3 }); },
});
