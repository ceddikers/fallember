'use strict';
// THE SECRET BOSS, FORM 4: HALF EACH (plan 51, section 7). The split sword: he takes it out of the ring and pulls it in two, one half in each hand. Blows: nobody4-moves.js
// (HALF). Near hand down across you, far hand up across you; on the last of you the second one comes late. Then up into the air with that one, through them and back through
// them, and the two halves shut on them like a pair of scissors.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, gl: 0, bo: 1 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o), S = (n, ...o) => { P[n] = A(...o); P[n + 'S'] = A(...o, { ey: 2 }); };
  P.hf4See = A({ pk: 1, pl: 1, tip: 10, rt: 4, cl: 0.2 }); P.hfTake = A({ pl: 1, rHx: 13, rHy: -30, rt: 8, ff: 8, fb: -6, tip: 4, cl: 0.4 }); P.hfHold = A({ rHx: 7, rHy: -31, lHx: 9, lHy: -33, rt: -4, ff: 7, fb: -5, tip: 12, cl: 0.2 });
  P.hfPull = A({ rHx: -13, rHy: -36, lHx: 18, lHy: -38, rt: -6, ff: 10, fb: -9, drop: 3, tip: 4, cl: 1 }); P.hfGo = A({ rHx: -12, rHy: -22, lHx: 2, lHy: -18, rt: 34, hx: 2, ff: 14, fb: -15, fby: 5, drop: 6, tip: -18, cl: 1.4 });
  // the near one: from over his shoulder, down and across
  P.hfAw = A({ rHx: -10, rHy: -46, lHx: 8, lHy: -20, rt: -16, hx: -3, ff: 7, fb: -9, drop: 2, tip: 8, cl: 0.5 }); P.hfAm = A({ rHx: 7, rHy: -50, lHx: 2, lHy: -19, rt: 2, hx: 1, ff: 13, ffy: 2, fb: -10, drop: 4, tip: 2, cl: 0.9 });
  P.hfA = A({ rHx: 20, rHy: -32, lHx: -6, lHy: -20, rt: 20, hx: 5, ff: 18, fb: -12, drop: 7, tip: -8, cl: 1.2 }); P.hfAf = A({ rHx: 14, rHy: -14, lHx: -10, lHy: -22, rt: 28, hx: 6, ff: 18, fb: -12, drop: 8, tip: -12, cl: 1.3 });
  // the far one: from behind him, low, and up
  S('hfBw', { rHx: -2, rHy: -20, lHx: -9, lHy: -15, rt: 26, hx: 2, ff: 16, fb: -11, drop: 9, tip: -14, cl: 0.7 }); S('hfBm', { rHx: -8, rHy: -22, lHx: 8, lHy: -14, rt: 14, hx: 4, ff: 17, fb: -11, drop: 8, tip: -6, cl: 1 });
  S('hfB', { rHx: -12, rHy: -26, lHx: 21, lHy: -32, rt: 2, hx: 6, ff: 17, fb: -10, drop: 4, tip: 0, cl: 1.2 }); P.hfBf = A({ rHx: -14, rHy: -30, lHx: 14, lHy: -52, rt: -14, hx: 5, ff: 15, fb: -8, drop: 1, tip: 12, cl: 1.3 });
  P.hfFlip = A({ rHx: -12, rHy: -30, lHx: 12, lHy: -22, rt: 10, ff: 6, ffy: 14, fb: -3, fby: 12, tip: -16, cl: 1.4 });
  P.hfKw = A({ rHx: -13, rHy: -34, lHx: 12, lHy: -38, ff: -8, ffy: 5, fb: 1, drop: 4, rt: 10, hx: -3, tip: -2, cl: 0.3 }); P.hfK = A({ rHx: -16, rHy: -24, lHx: 4, lHy: -40, ff: 15, ffy: 33, fb: -3, rt: -28, hx: 2, tip: 22, cl: 1.4 }, W(110, -24, { wr: 27 }));
  // up there: both arms as wide as they go; shut; and off again
  P.hfWide = A({ rHx: 2, rHy: -55, lHx: 8, lHy: -8, rt: -8, ff: 6, ffy: 9, fb: -6, fby: 5, ey: 2, tip: 10, cl: 0.8 }); P.hfWideB = A(P.hfWide, { rHx: -2, rHy: -56, lHx: 4, lHy: -7, rt: -14, cl: 1 }); P.hfShm = A({ rHx: 12, rHy: -46, lHx: 14, lHy: -18, rt: 4, hx: 2, ff: 8, ffy: 8, fb: -8, fby: 6, ey: 2, tip: 2, cl: 1.2 });
  P.hfSh = A({ rHx: 20, rHy: -33, lHx: 20, lHy: -30, rt: 18, hx: 4, ff: 9, ffy: 6, fb: -11, fby: 8, ey: 2, tip: -6, cl: 1.6 }); P.hfOpen = A({ rHx: 8, rHy: -52, lHx: 12, lHy: -14, rt: -12, ff: 8, ffy: 8, fb: -5, fby: 4, tip: 14, cl: 1.2 });
  P.hfOne = A({ rHx: 9, rHy: -31, lHx: 11, lHy: -33, rt: 2, ff: 6, fb: -5, tip: 14, ey: 1, cl: 0.2 }); P.hfLet = A({ pl: 1, rHx: 4, rHy: -50, rt: -8, ff: 5, fb: -5, tip: -18, cl: 0.4 });
}
const HF_SC = 1.25;
// who, in what order, which side of each of them he stops on, and which way each half points all the way through (A0 the near one, A1 the far one)
function hfS(a) {
  const N = a.nb; if (N.X) return N.X; const G = HALF, H = a.actor, d = View.dirOf(H), M = N.M, n = M.length, sd = i => (i % 2 ? -1 : 1), sl = sd(n - 1), L = N.L;
  const A0 = [[0, 70], [G.pull - 0.06, 88], [G.pull + 0.08, 128, easeOut], [1.46, 128], [1.74, 200, smooth]], A1 = [[0, 70], [G.pull - 0.06, 92], [G.pull + 0.08, 48, easeOut], [1.46, 48], [1.74, -150, smooth]];
  const one = t => A0.push([t - 0.16, 152, smooth], [t - 0.1, 152], [t, 5], [t + 0.09, -58, easeOut], [t + 0.2, -58]), two = t => A1.push([t - 0.13, -165, smooth], [t - 0.1, -165], [t, 5], [t + 0.1, 88, easeOut], [t + 0.22, 88]);
  M.forEach((u, i) => { const t = N.P[i]; one(t); two(i === n - 1 ? N.e : t + G.pair); }); G.air.forEach((g, i) => (i % 2 ? two : one)(L + g));
  A0.push([L + 1.86, 72, smooth], [N.S - 0.2, 72], [N.S - 0.12, 92, smooth], [N.S, 3]); A1.push([L + 1.86, -72, smooth], [N.S - 0.2, -72], [N.S - 0.12, -90, smooth], [N.S, -3]);
  return (N.X = { d, M, n, sd, sl, A0, A1 });
}
// how high the last of you is, from the boot under the chin on; and how many times he has been through them
const hfUp = (a, t) => { const N = a.nb; return 100 * easeOut(N4.U(t, N.L, N.L + 0.46)) + 8 * smooth(N4.U(t, N.L + 0.5, N.S - 0.3)); }, hfThru = (a, t) => HALF.air.reduce((m, g) => m + smooth(N4.U(t, a.nb.L + g - 0.15, a.nb.L + g + 0.15)), 0);
N4.WIDE.nobHalf = (a, t) => { const e = a.done ? a.lastL - a.t0 : 1e9; return 1 + 0.75 * smooth(N4.U(t, 1.5, 2.1)) * (1 - smooth(N4.U(t, e + 0.5, e + 1.4))); };
N4.add('nobHalf', {
  way(a, t) {
    const X = hfS(a), N = a.nb, G = HALF, H = a.actor, d = X.d, M = X.M, at = (i, z = 24) => ({ x: M[i].x - d * z * X.sd(i), y: M[i].y + 1.2, up: 0, face: X.sd(i) }); if (t < 1.64) return { x: H.x, y: H.y, up: 0 };
    { const k = N4.U(t, 1.64, N.P[0] - 0.12); if (k < 1) { const B = at(0, 30), e = smooth(k); return { x: lerp(H.x, B.x, e), y: lerp(H.y, B.y, e), up: 9 * Math.sin(k * Math.PI) }; } }
    for (let i = 0; i < X.n; i++) {
      const t0 = N.P[i], q = t0 + G.pair, l = i === X.n - 1, A = at(i, 30 - 8 * smooth(N4.U(t, t0 - 0.12, t0 + 0.04)) - (l ? 0 : 5) * smooth(N4.U(t, q - 0.08, q + 0.06))); if (l) { if (t < N.L) return A; break; }
      // over them, all the way round in the air, and down on the other side of the next of you
      const a0 = q + 0.15, b0 = N.P[i + 1] - 0.16; if (t < a0) return A; if (t < b0) { const k = (t - a0) / (b0 - a0), B = at(i + 1, 30), e = smooth(k), g = Math.sign(B.x - A.x) || 1; return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), up: 4 * 56 * k * (1 - k), roll: g * 360 * smooth(N4.U(k, 0.08, 0.92)), face: k < 0.5 ? A.face : B.face }; } if (t < N.P[i + 1] - 0.12) return at(i + 1, 30);
    }
    const z = N.z, sl = X.sl, E = N3.how(a) === 'end' ? N3.end(a, t) : -1, n = hfThru(a, t), c = Math.cos(n * Math.PI), j = G.air.filter(g => t > N.L + g + 0.16).length, up = hfUp(a, Math.min(t, N.S)) - 6, w = smooth(N4.U(t, N.L + 0.1, N.L + 0.46)), R = lerp(lerp(22, 36, w), 27, smooth(N4.U(t, N.L + 1.9, N.S - 0.1)));
    const o = { x: z.x - d * sl * R * c, y: z.y + 1.2, up: up * smooth(N4.U(t, N.L + 0.06, N.L + 0.44)) + 9 * Math.abs(Math.sin(n * Math.PI)), face: sl * (j % 2 ? -1 : 1), roll: 0 }; if (E < 0) return o;
    // off them, and down; then home
    const f = N4.U(E, 0.42, 0.98), X1 = clamp(z.x - d * sl * 62, 40, 600), h = smooth(N4.U(E, 1.84, 2.68)); o.x = lerp(lerp(o.x, X1, easeOut(f)), H.x, h); o.up = up * (1 - f * f) + 20 * Math.sin(f * Math.PI) + 4 * 46 * h * (1 - h); o.y = lerp(o.y, H.y, h); if (E > 1.86) o.face = 1; return o;
  },
  blades(a, t, v) {
    const X = hfS(a), G = HALF, q = N3.how(a), E = N3.end(a, t), e = a.lastL - a.t0, end = q === 'end', brk = q && !end; if (t < 0.34 || brk && E > 0.95 || end && E > 2.1) return null;
    const tl = brk ? Math.min(t, e) : t, H = N4.hands(a, t), an = (K, r) => { let z = nobKeyed(K, tl); if (end) z = nobKeyed([[0.34, r ? -3 : 3], [0.48, r ? -58 : 64, easeOut], [0.9, r ? -58 : 64], [1.22, 90, smooth], [1.4, 90], [1.6, 60]], E); if (brk) z = lerp(z, r ? 150 : 100, smooth(N4.U(E, 0, 0.4))); return z; }, a0 = N4.face(H, an(X.A0, 0)), a1 = N4.face(H, an(X.A1, 1));
    const two = t > G.pull - 0.04 && !(end && E > 1.24) && !(brk && E > 0.5), k = brk ? 1 - N4.U(E, 0.5, 0.95) : end ? 1 - N4.U(E, 1.44, 2.1) : N4.U(t, 0.34, G.take);
    return [null, { k, x: H.h[0].x, y: H.h[0].y, a: a0, sc: HF_SC, wk: 1, half: two ? -1 : 0, side: -H.f, row: N4.at(a, t).y + 0.6, arc: end || brk ? 40 : -4, spin: end ? -1 : 0, also: two ? (g, T) => NobWing.blade(g, 1, H.h[1].x, H.h[1].y, a1, T, undefined, 1, 0, HF_SC, 1, -1, H.f) : null }, null];          // (his near hand cuts down and his far one up: the edge goes first in both)
  },
  toss(a, T, u) {
    const X = hfS(a), N = a.nb, G = HALF, d = X.d, b = nmLast(a, u, T), t = T - a.t0; if (!b) return null; const k = b.def.k, s = T - b.nobT, ok = nobSafe(b), i = X.M.indexOf(u), f = d * X.sd(i);          // (f: the way he is facing when he gets to them)
    if (a.nobBrk) return a.nobBrk.tgt !== u ? null : k === 'shut' ? (s < 0.4 ? { x: 0.01, up: hfUp(a, N.S) * (1 - (s / 0.4) ** 2), roll: 0, pose: 'guard' } : null) : N4.held(s);
    if (k === 'cut') { if (ok) return N4.held(s); const second = a.blows.indexOf(b) % 2 === 1; if (second && u !== N.z) return N4.fly(s, { D: 0.52, x: f * 20, h: 30, r: -f, lie: 0.2, dead: N4.out(a, u, T) }); if (N4.out(a, u, T)) return N4.fly(s, { D: 0.6, x: f * 14, h: 26, r: f, dead: true }); const w = castBump(s, 0, 0.5, 0.04, 0.34); return { x: f * 7 * w + 0.01, up: 2 * w, roll: f * 16 * w, pose: 'hurt', w }; }
    if (k === 'late') { if (ok) return N4.held(s); if (N4.out(a, u, T)) return N4.fly(s, { D: 0.7, x: f * 18, h: 40, r: f, dead: true }); const w = castBump(s, 0, 1.2, 0.05, 0.5); return { x: f * 5 * w + 0.01, up: 0, roll: f * 22 * castBump(s, 0, 0.4, 0.04, 0.3), pose: 'hurt', w }; }
    // up, and turned half over by every one of them
    const R = z => { let r = 70 * easeOut(N4.U(z, N.L, N.L + 0.4)); G.air.forEach((g, j) => { r += (j % 2 ? 150 : 170) * easeOut(N4.U(z, N.L + g, N.L + g + 0.4)); }); return r; }, hu = hfUp(a, Math.min(t, N.S)); if (N4.out(a, u, T) && k !== 'shut') return N4.fly(s, { D: 0.8, x: f * 24, h: hu + 14, r: f * 2, dead: true, from: { x: 0, up: hfUp(a, b.L - a.t0), r: f * R(b.L - a.t0) } });
    const r1 = lerp(R(t), 720, smooth(N4.U(t, N.L + 1.8, N.S - 0.1))); if (k !== 'shut' || s < 0.38) return { x: k === 'shut' && s < 0.3 ? (Math.floor(T * 40) % 2 ? 1 : -1) : 0.01, up: hu, roll: f * r1, pose: 'hurt', w: ok && k === 'chin' ? 0.4 : 1 };
    return N4.fly(s - 0.38, { D: 0.78, x: f * 34, h: hu + 22, r: f * 2, lie: 0.5, dead: N4.out(a, u, T), from: { x: 0, up: hu, r: 0 } });
  },
  cam(a, s, c, E) {
    const X = hfS(a), N = a.nb, H = a.actor, d = X.d, G = HALF, z = N.z, p = N4.at(a, s), e = a.lastL - a.t0, K = [[0.2, 0.7, { x: H.x + d * 8, y: H.y - 34, z: 2.1 }], [1.6, 2.0, { x: p.x + d * 22, y: p.y - 34, z: 1.6 }], [N.e - 0.5, N.e - 0.1, { x: z.x - d * 6, y: z.y - 32, z: 1.95 }], [N.L - 0.1, N.L + 0.3, { x: z.x, y: z.y - 30 - hfUp(a, Math.min(s, N.S)), z: 1.6 }], [N.L + 1.8, N.S - 0.1, { x: z.x - d * 8, y: z.y - 34 - hfUp(a, N.S), z: 2.1 }]];
    if (N3.how(a) === 'end') K.push([N.S + 0.02, N.S + 0.1, { x: z.x, y: z.y - 104, z: 1.3 }], [N.S + 0.9, N.S + 1.3, { x: lerp(z.x, p.x, 0.5), y: z.y - 38, z: 1.5 }], [N.S + 1.9, N.S + 2.6, c]); return a.done && N3.how(a) !== 'end' ? K.filter(q => q[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) {
    const N = a.nb, G = HALF, X = hfS(a), cut = (t, far, u) => { Sp('hfSwish' + (far ? 1 : 0), t - 0.08); Fx.kind('hfArc', { a, far, L: t, hitBehind: u, t0: a.t0 + t - 0.09, life: 0.24 }); }; Sp('n4Leave', 0.3); Sp('nobGrip', G.take); Sp('hfPart', G.pull); Fx.kind('hfSplit', { a, t0: a.t0 + G.pull - 0.02, life: 0.4 }); Sp('nobCloth', 1.64);
    N.M.forEach((u, i) => { const l = i === X.n - 1; cut(N.P[i], 0, u); cut(l ? N.e : N.P[i] + G.pair, 1, u); if (!l) Sp('nobCloth', N.P[i] + G.pair + 0.18); }); G.air.forEach((g, i) => cut(N.L + g, i % 2, N.z)); Sp('hfOpen', N.L + 1.72); Fx.kind('hfJaws', { a, hitBehind: N.z, t0: a.t0 + N.S - 0.2, life: 0.9 });
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('n4Back', 0.4); },
  land(a, u, k, hit, d, Sp, e) {
    const X = hfS(a), N = a.nb, i = X.M.indexOf(u), f = d * X.sd(i), up = k === 'air' || k === 'shut' ? hfUp(a, e.blow.L - a.t0) : 0, n = e.blow.i;
    if (k === 'chin') { Sp('nobKick'); N3.shake(6, 0, 0.2); if (hit) { Fx.kind('nobLift', { x: u.x, y: u.y, t0: e.t, life: 0.5, h: 78, seed: 5 }); N3.dust(u.x, u.y, 7); } return; }
    if (k !== 'shut') { const far = k === 'air' ? (n - 2 * X.n - 1) % 2 === 1 : n % 2 === 1, late = k === 'late'; Sp('n4Slice'); N3.shake(late ? 7 : 3.5, n % 2 ? -f : f, 0.18); if (hit) Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 26 - up, a: (f > 0 ? 0 : 180) + (f > 0 ? 1 : -1) * (far ? -48 : 48) + (k === 'air' ? 20 * Math.sin(n * 2) : 0), n: late ? 5 : 3, L: late ? 86 : 58, w: late ? 5 : 3.4, gap: 6, sd: n + 3, t0: e.t, life: 0.36 }); return; }
    if (N.f1) return; N.f1 = 1; Sp('hfShut'); N3.shake(12, d, 0.35); if (hit && !a.nobBrk) { Sp('n4Break', 0.02); Sp('hfOpen', 0.38); Sp('nobFlat', 1.16); N3.dust(u.x + f * 34, u.y, 9, 1.16); View.nmShake = [{ t: e.t + 0.4, amp: 6 }, { t: e.t + 1.16, amp: 5 }]; Sp('n4Back', 1.5); Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 26 - up, a: f > 0 ? 0 : 180, n: 7, L: 150, w: 6, gap: 5, sd: 31, t0: e.t + 0.38, life: 0.5 }); }
  },
});
// one half of the split sword as big as it gets, for the last of it: a straight edge and a round back
NobMetal.SH.n4half = { L: 170, W: 20, at(s, w) { const u = s / 170, top = 18 * Math.sqrt(Math.max(0, Math.min(1, u * 5) * (1 - Math.max(0, (u - 0.5) / 0.5) ** 1.7))); if (w < -0.5 || w > top) return null; const e = top - w; return [w < 1.6 ? 5 : w < 3 ? 4 : e < 1.6 ? 3 : e < 4 ? 2 : 1, w > 5 && e > 4 && Math.abs(w - top * 0.5 - 2 * Math.sin(s * 0.09)) < 2.4 * (1 - u * 0.6) ? [s * 0.03, Math.abs(w - top * 0.5) < 1 ? 2 : 1] : null]; } };
Object.assign(FX_KINDS, {
  // where each half has just been
  hfArc(q, e, u, dt) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), X = hfS(a), K = e.far ? X.A1 : X.A0; if (a.done && N3.how(a) !== 'end' && t > a.lastL - a.t0) return; const f = s => { if (s < e.L - 0.11) return null; const H = N4.hands(a, s), h = H.h[e.far ? 1 : 0]; return { x: h.x, y: h.y, a: N4.face(H, nobKeyed(K, s)) }; }; N4.smear(q, f, Math.min(t, e.L + 0.09), 18, 41 * HF_SC, 0.1 * (1 - smooth(clamp((t - e.L - 0.07) / 0.08, 0, 1))) + 0.004, { hue: e.L * 3 }); },
  // it comes apart: light down the middle of it, and then there are two
  hfSplit(q, e, u, dt) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const H = N4.hands(a, N3.now(a)), x = (H.h[0].x + H.h[1].x) / 2, y = Math.min(H.h[0].y, H.h[1].y), L = 58 * easeOut(clamp(dt / 0.08, 0, 1)), w = 4 * (1 - u) ** 1.5; for (let l = -12; l < L; l++) { const W = w * (1 - l / 60); if (W < 0.4 || hash2(l >> 2, 3, 4) < u * 0.9) continue; q.fillStyle = N4.oil(l / 9 + dt * 20); q.fillRect(Math.round(x - W - 1), Math.round(y - l), Math.round(W * 2) + 2, 1); q.fillStyle = '#ffffff'; q.fillRect(Math.round(x - W), Math.round(y - l), Math.max(1, Math.round(W * 2)), 1); } },
  // the last one, as big as it feels: two black jaws either side of you, shut, with one line of light where they meet, and then open again
  hfJaws(q, e, u, dt) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), N = a.nb, X = hfS(a), s = t - N.S, q0 = N3.how(a); if (s < -0.14 || q0 && q0 !== 'end') return; const d = X.d * X.sl, z = N.z, c = { x: z.x - d * 66, y: z.y - 25 - hfUp(a, N.S) }, an = s < 0 ? 62 * (1 - ((s + 0.14) / 0.14) ** 1.6) : s < 0.38 ? 0.6 * (Math.floor(t * 40) % 2) : 70 * easeOut(clamp((s - 0.38) / 0.2, 0, 1)), al = s < 0.38 ? clamp((s + 0.14) / 0.05, 0, 1) : 1 - smooth(clamp((s - 0.4) / 0.2, 0, 1)); if (al <= 0) return;
    q.save(); q.globalAlpha = al; for (const k of [-1, 1]) { const r = k * an * D2R; N3.stretch(q, 'n4half', { x: c.x, y: c.y }, { x: c.x + d * Math.cos(r) * 170, y: c.y + Math.sin(r) * 170 }, t, k * d); } q.restore();
    if (s > -0.01 && s < 0.4) { const L = 420 * easeOut(clamp((s + 0.01) / 0.12, 0, 1)), w = s < 0.06 ? 2 : 1; q.fillStyle = '#ffffff'; q.fillRect(Math.round(z.x - L), Math.round(c.y - w / 2), Math.round(L * 2), w); for (let i = -L; i < L; i += 3) { if (hash2(Math.floor(i / 12), Math.floor(t * 24), 3) < 0.5) continue; q.fillStyle = N4.oil(i / 40 + t * 9); q.fillRect(Math.round(z.x + i), Math.round(c.y + (i & 1 ? 1 : -2)), 3, 1); } }
  },
});
Object.assign(SOUNDS, {
  hfPart(S, t) { S.swish(t - 0.02, { dur: 0.3, f0: 1400, fp: 6800, f1: 3400, q: 1.8, gain: 0.3, peak: 0.5 }); S.tone(t, 1.1, { type: 'sine', f0: 1975, f1: 1990, gain: 0.045, attack: 0.004 }); S.tone(t + 0.05, 1.1, { type: 'sine', f0: 2637, f1: 2620, gain: 0.035, attack: 0.004 }); },
  hfSwish0(S, t) { S.swish(t, { dur: 0.17, f0: 900, fp: 4600, f1: 1200, q: 1.1, gain: 0.26, peak: 0.5, pan: -0.15 }); }, hfSwish1(S, t) { S.swish(t, { dur: 0.17, f0: 1300, fp: 6000, f1: 2100, q: 1.2, gain: 0.26, peak: 0.5, pan: 0.15 }); },
  hfOpen(S, t) { S.tone(t, 0.6, { type: 'triangle', f0: 700, f1: 1400, gain: 0.04, attack: 0.05 }); S.swish(t, { dur: 0.36, f0: 900, fp: 3600, f1: 1800, q: 1.6, gain: 0.18, peak: 0.6 }); },
  hfShut(S, t) { S.burst(t, { dur: 0.05, f: 6800, f1: 2800, q: 1, gain: 0.6 }); S.thump(t, { f0: 240, f1: 34, dur: 0.5, gain: 0.8 }); for (const [f, g] of [[1975, 0.06], [2637, 0.045], [3951, 0.02]]) S.tone(t, 1.6, { type: 'sine', f0: f, f1: f * 0.996, gain: g, attack: 0.001 }); },
});
