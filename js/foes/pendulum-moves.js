'use strict';
// THE PENDULUM (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with pnd.
//
// It hangs from nothing by one hand, so its feet never touch anything, and hooked on its feet there's a round black blade as wide as a table.
// EVERYTHING IT DOES IS ONE PENDULUM. A move is a list of swings (S.M): where it's holding on, when the blade goes through the one it's for, and where it comes to rest on either side. pndAt(S, s) says where its hand is
// and which way it's hanging, s seconds in. The hits land when that says so, and the body (pendulum.js) and everything it cuts (pendulum-fx.js) ask the same thing.
//   A: degrees from straight down, more is toward the party. L: how far it is from its hand to the middle of the blade
// A longer wait is a higher swing: that's how you can tell. Between two swings it lets go and catches hold somewhere else, and goes over the top of its own blade to get there.
//
// ITS RULE: IT GETS QUICKER
//  - after each of its turns every gap in what it does is a sixth shorter, five steps (u.pndN 0 to 4). On the fifth it goes all the way round
//  - block the last hit of a move clean and it stops dead: it hangs there, its next turn's gone, and it starts from slow again
//
//   pndSwing   Swing               three long lazy ones, at whoever
//   pndOther   Other Hand          it changes hands at the top and comes back at you facing the other way. Four, the third a beat late
//   pndLetGo   Let Go              it climbs up over you, and lets go of nothing. One heavy
//   pndRound   All the Way Round   each swing's higher than the last one, and then one doesn't come back
const PND_L = 150, PND_B = 28, PND_HH = 192, PND_TOP = 4, PND_IN = 20, PND_R = Math.PI / 180, pndIs = u => !!u && u.kind === 'pendulum', pndQ = n => Math.pow(5 / 6, clamp(n || 0, 0, PND_TOP));
// the middle of the blade, for a hand at x, y
const pndV = (x, y, A, L = PND_L) => ({ x: x - Math.sin(A * PND_R) * L, y: y + Math.cos(A * PND_R) * L });
// ---------------------------------------------------------------- where it is
function pndSeg(m, s) {
  const k = clamp((s - m.t0) / Math.max(1e-6, m.t1 - m.t0), 0, 1);
  // sw: a swing. f: -1 at the top on this side, 0 as it goes through them, 1 at the top on the other
  if (m.k === 'sw') { const d = s - m.T, f = clamp(d < 0 ? d / m.p : d / m.q, -1, 1), z = f * Math.PI / 2; return { x: m.x, y: m.y, gy: m.gy, A: m.ah + m.dir * (d < 0 ? m.Bp : m.Bq) * Math.sin(z), L: m.L - m.d * (1 - Math.cos(z)), f, dir: m.dir, k: 'sw' }; }
  // fl: it's let go, and it's on its way to the next place, over the top of the blade
  if (m.k === 'fl') { const e = lerp(k, smooth(k), 0.7), A = lerp(m.a0, m.a1, e), L = lerp(m.L0, m.L1, e) - m.tuck * Math.sin(Math.PI * k), x = lerp(m.C0.x, m.C1.x, e), y = lerp(m.C0.y, m.C1.y, e) - m.hop * 4 * k * (1 - k); return { x: x + Math.sin(A * PND_R) * L, y: y - Math.cos(A * PND_R) * L, gy: lerp(m.gy0, m.gy1, smooth(k)), A, L, f: k, dir: m.a1 > m.a0 ? 1 : -1, k: 'fl' }; }
  // sy: it hangs over somebody, swaying, drawn up small
  if (m.k === 'sy') { const e = s - m.t0; return { x: m.x, y: m.y, gy: m.gy, A: -m.amp * Math.cos(Math.PI * e / m.hp), L: lerp(m.L0, m.L1, smooth(clamp(e / 0.4, 0, 1))), f: k, dir: Math.sin(Math.PI * e / m.hp) > 0 ? 1 : -1, k: 'sy' }; }
  // dr: it drops. tc: when the blade gets there
  if (m.k === 'dr') { const g = (s - m.t0) / (m.tc - m.t0), v = 2 * (m.yc - m.y0) / (m.tc - m.t0), y = g <= 1 ? m.y0 + (m.yc - m.y0) * g * g : Math.min(m.y1, m.yc + v * (s - m.tc)), A = m.a0 * (1 - smooth(clamp(g * 1.5, 0, 1))), L = lerp(m.L0, m.L1, easeOut(clamp(g * 1.15, 0, 1))); return { x: m.x + Math.sin(A * PND_R) * L, y: y - Math.cos(A * PND_R) * L, gy: m.gy, A, L, f: g, dir: 1, k: 'dr' }; }
  // yo: and it's caught itself
  if (m.k === 'yo') { const e = s - m.t0; return { x: m.x, y: m.y, gy: m.gy, A: 5 * Math.exp(-5 * e) * Math.sin(17 * e), L: m.L - 4 + 12 * Math.exp(-7 * e) * Math.cos(21 * e), f: k, dir: 1, k: 'yo' }; }
  // cl: it's been stopped. It shakes against whatever stopped it
  if (m.k === 'cl') return { x: m.x, y: m.y, gy: m.gy, A: lerp(m.A0, m.A1, easeOut(clamp(k * 2.2, 0, 1))) + 2.6 * Math.sin((s - m.t0) * 70) * (1 - k), L: m.L, f: k, dir: m.dir, k: 'cl' };
  // tb: a real one, worked out beforehand (pndHalf), for when it goes high
  if (m.k === 'tb') { const e = clamp(s - m.t0, 0, m.t1 - m.t0), T = m.t; let i = 0, j = T.length - 1; while (j - i > 1) { const h = (i + j) >> 1; if (T[h] <= e) i = h; else j = h; } const g = clamp((e - T[i]) / Math.max(1e-6, T[j] - T[i]), 0, 1), A = lerp(m.a[i], m.a[j], g); return { x: m.x, y: m.y, gy: m.gy, A, L: lerp(m.l[i], m.l[j], g), f: 2 * (A - m.a[0]) / (m.a[m.a.length - 1] - m.a[0]) - 1, dir: m.a[1] > m.a[0] ? 1 : -1, k: 'tb' }; }
  // hm: back where it always hangs, till that's all gone out of it
  const e = s - m.t0; return { x: m.x, y: m.y, gy: 0, A: m.A0 * Math.exp(-2.1 * e) * Math.cos(TAU * e / m.per), L: PND_L, f: 0, dir: 1, k: 'hm' };
}
const pndIdx = (S, s) => { const M = S.M; let i = 0; while (i < M.length - 1 && s >= M[i + 1].t0) i++; return i; };
// all of it. w: how fast it's turning (degrees a second)
function pndAt(S, s) { const i = pndIdx(S, s), m = S.M[i], O = pndSeg(m, s), a = Math.max(m.t0, s - 0.008), b = Math.min(m.t1, s + 0.008); O.w = b > a ? (pndSeg(m, b).A - pndSeg(m, a).A) / (b - a) : 0; O.i = i; O.fl = 1; for (const q of S.fl || []) if (s >= q[0]) O.fl = q[1]; return O; }
// ---------------------------------------------------------------- putting one together
const pndEnd = m => Object.assign({ t: m.t1 }, pndSeg(m, m.t1)), pndLast = M => M[M.length - 1], pndC = q => pndV(q.x, q.y, q.A, q.L);
function pndOn(M, m, o = {}) {
  const l = pndLast(M); if (l) { const p = pndEnd(l), q = pndSeg(m, m.t0); if (m.t0 - p.t > 0.004) M.push({ k: 'fl', t0: p.t, t1: m.t0, C0: pndC(p), C1: pndC(q), a0: p.A, a1: q.A + (o.spin || 0), L0: p.L, L1: q.L, gy0: p.gy, gy1: q.gy, hop: o.hop == null ? 8 : o.hop, tuck: o.tuck == null ? 26 : o.tuck }); } M.push(m); return m;
}
// a swing that goes through X at T. C: where the blade is now. It takes hold wherever moves the blade least. w: how fast, at the bottom
function pndThru(C, X, gy, dir, T, p, q, w, L = PND_L, d = 10) {
  const Bp = Math.min(82, w * p * 2 / Math.PI), Bq = Math.min(82, w * q * 2 / Math.PI); let b = null;
  for (let ah = -26; ah <= 26; ah += 2) { const x = X.x + Math.sin(ah * PND_R) * L, y = X.y - Math.cos(ah * PND_R) * L; if (y < 10) continue; const Q = pndV(x, y, ah - dir * Bp, L - d), c = Math.hypot(Q.x - C.x, Q.y - C.y) + Math.abs(ah - dir * 4) * 0.8; if (!b || c < b.c) b = { c, ah, x, y }; }
  if (!b) b = { ah: 0, x: X.x, y: Math.max(10, X.y - L) }; return { k: 'sw', t0: T - p, T, t1: T + q, p, q, x: b.x, y: b.y, gy, ah: b.ah, dir, Bp, Bq, L, d };
}
// off from where it hangs: back a little, and away. c: 1 slow, less is quicker
const pndOff = (u, c, B = 40) => { const x = u.x, y = u.y - PND_HH, b = 26, t = 0.23 * c, p = 0.18 * c, q = 0.24 * c, m = { k: 'sw', x, y, gy: 0, ah: 0, L: PND_L, d: 6 }; return [Object.assign({}, m, { t0: 0, T: 0, t1: t, p: 1e-3, q: t, dir: -1, Bp: 0, Bq: b }), Object.assign({}, m, { t0: t, T: t + p, t1: t + p + q, p, q, dir: 1, Bp: b, Bq: B })]; };
// and home. From your end of the place it takes one more swing first, small, high over everybody's heads; then once round itself in the air, and it's got hold of where it always hangs
function pndHome(M, u, c, w) {
  let e = pndEnd(pndLast(M)), C = pndC(e);
  if (C.x < u.x - 180) { const L = 112, B = 58, p = B * Math.PI / 2 / Math.max(w || 0, 350), y = clamp(C.y - 96, 12, 62), t0 = e.t + 0.19 * c; pndOn(M, { k: 'sw', t0, T: t0 + p, t1: t0 + 2 * p, p, q: p, x: C.x + Math.sin(B * PND_R) * L, y, gy: e.gy, ah: 0, dir: -1, Bp: B, Bq: B, L, d: 0 }, { hop: 2, tuck: 14 }); e = pndEnd(pndLast(M)); }
  pndOn(M, { k: 'hm', t0: e.t + 0.38 * lerp(1, c, 0.5), t1: 1e9, x: u.x, y: u.y - PND_HH, A0: 30, per: 1.5 }, { hop: 40, tuck: 50, spin: e.A < 0 ? -360 : 0 }); return pndLast(M).t0;
}
const pndX = (g, dir) => ({ x: g.x + dir * PND_IN, y: g.y - 38 }), pndC1 = n => lerp(1, 0.74, clamp(n || 0, 0, PND_TOP) / PND_TOP);
function pndSet(F, a, L, M, o) { const u = a.actor, T = Math.max(...L.map(b => b.L - a.t0)), h = Math.max(0.6, pndLast(M).t0 - T + 0.16); sfkSet(F, a, [[0.1, 'on', 0.1]], L, Object.assign({ M, P: [[0, u.x, 0]], fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }, o)); mntEnd(a, [[0.05, 'on', 0], [h - 0.1, 'on', 0], [h + 0.1, 'idle', 0.2]], h + 0.12); }
// a row of swings, W: who each is for, G: the waits between them. It goes left, right, left...
function pndRow(F, a, W, G, o) {
  const u = a.actor, n = u.pndN || 0, r = pndQ(n), c = pndC1(n), N = W.length, gap = G.map((g, i) => Math.max(W[i] === W[i + 1] ? 0.38 : 0.46, g * r)), fly = gap.map(g => clamp(g * 0.27, 0.13, 0.23)), half = gap.map((g, i) => (g - fly[i]) / 2), Tq = half.reduce((s, h) => s + h, 0) / half.length, w = o.B * Math.PI / 2 / Tq, M = pndOff(u, c), T = [], fl = [[0, 1]];
  for (let i = 0; i < N; i++) {
    const g = W[i], dir = i % 2 ? -1 : 1, l = pndLast(M); T.push(i ? T[i - 1] + gap[i - 1] : l.t1 + 0.21 * c + Tq); let m = null; const X = pndX(g, dir), q = i < N - 1 ? half[i] : Tq;
    // the same one again on the way back: it needn't take hold of anything new
    if (i && W[i - 1] === g && !o.turn) { const s = (l.x - X.x) / l.L; if (Math.abs(s) < 0.5) { const ah = Math.asin(s) / PND_R, d = l.dir * (l.ah - ah) * Math.PI / (2 * w), p1 = (gap[i - 1] + d) / 2, q0 = gap[i - 1] - p1; if (p1 > 0.12 && q0 > 0.12) { l.q = q0; l.t1 = l.T + q0; l.Bq = w * q0 * 2 / Math.PI; m = Object.assign({}, l, { t0: l.t1, T: T[i], t1: T[i] + q, p: p1, q, ah, dir, Bp: w * p1 * 2 / Math.PI, Bq: w * q * 2 / Math.PI }); } } }
    if (!m) { m = pndThru(pndC(pndEnd(l)), X, g.y - u.y + 2, dir, T[i], i ? half[i - 1] : Tq, q, w); if (o.turn && i) fl.push([(l.t1 + m.t0) / 2, dir > 0 ? 1 : 0]); }
    pndOn(M, m, { hop: 9, tuck: o.turn ? 40 : 28 });
  }
  if (o.turn) fl.push([pndLast(M).t1 + 0.12, 1]); pndHome(M, u, c, w); pndSet(F, a, W.map((g, i) => sfkB(a, T[i], g, o.def(i, N))), M, { T, fl, w, turn: !!o.turn, W });
}
// the waits. Each one's a sixth shorter with every step
const PND_BT = { pndSwing: [[0.9, 0.9], [0.76, 1.18], [1.14, 0.78]], pndOther: [[0.62, 1.06, 0.62], [0.76, 1.22, 0.56], [0.56, 0.98, 0.82]], pndLetGo: [0, 2, 1], pndRound: [[1, 1.3], [0.7, 1.62], [1.3, 1.45]] };
const pndSwingPlan = (F, a) => pndRow(F, a, jgWho(F, a, 3), jgBeat(F, a, PND_BT.pndSwing), { B: 50, def: (i, N) => ({ wt: i === N - 1 ? 11 : 8, str: i === N - 1 ? 0.68 : 0.52, big: true, pndK: i }) });
const pndOtherPlan = (F, a) => pndRow(F, a, jgWho(F, a, 4), jgBeat(F, a, PND_BT.pndOther), { B: 42, turn: true, def: (i, N) => ({ wt: i === N - 1 ? 10 : 7, str: i === N - 1 ? 0.54 : 0.4, big: i === N - 1, pndK: i, back: i % 2 === 1 }) });
// LET GO. hp: how long one sway takes. It lets go as it comes past straight down, the first time, or the second, or the third
function pndLetGoPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = u.pndN || 0, c = pndC1(n), k = jgBeat(F, a, PND_BT.pndLetGo), gy = g.y - u.y + 2, M = pndOff(u, c, 44), hp = 0.36 * c, L = 98, x = g.x + 2, y = 14, t0 = pndLast(M).t1 + 0.27 * c, tg = t0 + (k + 0.5) * hp, td = 0.27 * lerp(1, c, 0.5), yb = y + L, yc = g.y - 60;
  pndOn(M, { k: 'sy', t0, t1: tg, x, y, gy, amp: 17, hp, L0: 112, L1: L }, { hop: 12, tuck: 22 }); const T = tg + td, y1 = g.y - 30, v = 2 * (yc - yb) / td, tb = T + (y1 - yc) / v; pndOn(M, { k: 'dr', t0: tg, tc: T, t1: tb, x, y0: yb, yc, y1, a0: pndEnd(pndLast(M)).A, L0: L, L1: PND_L + 8, gy }); pndOn(M, { k: 'yo', t0: tb, t1: tb + 0.42, x, y: y1 - PND_L - 8, gy, L: PND_L });
  // up again, one swing, and home
  const e = pndEnd(pndLast(M)), B = 50, p = B * Math.PI / 2 / 330, X = { x: g.x + 74, y: Math.max(12, y1 - 196) }; pndOn(M, { k: 'sw', t0: e.t + 0.2 * c, T: e.t + 0.2 * c + p * 0.6, t1: e.t + 0.2 * c + p * 1.6, p: p * 0.6, q: p, x: X.x, y: X.y, gy, ah: 0, dir: -1, Bp: 30, Bq: B, L: 122, d: 6 }, { hop: 6, tuck: 30 }); pndHome(M, u, c, 330);
  pndSet(F, a, [sfkB(a, T, g, { wt: 15, str: 1.75, big: true, pndD: true })], M, { T: [T], tg, t0, tb, x, g, sway: hp });
}
// ALL THE WAY ROUND. A real pendulum, for this one: from rest at a0 to rest at a1, with what it picks up on the way (E: how much it has left, 0 to 1 of the way there). G: how heavy the air is
const PND_G = 26;
function pndHalf(a0, a1, L, o = {}) {
  const N = o.n || 44, G = PND_G, c = (a0 + a1) / 2, h = (a1 - a0) / 2, t = [0], a = [a0], E0 = -G * Math.cos(a0 * PND_R), E1 = -G * Math.cos(a1 * PND_R), E = o.E || (z => lerp(E0, E1, smooth(z)));
  for (let j = 1; j <= N; j++) { const A0 = a[j - 1], A1 = c - h * Math.cos(j / N * Math.PI), m = c - h * Math.cos((j - 0.5) / N * Math.PI); t.push(t[j - 1] + Math.abs(A1 - A0) * PND_R / Math.sqrt(Math.max(1e-4, 2 * (E((m - a0) / (a1 - a0), m) + G * Math.cos(m * PND_R))))); a.push(A1); }
  return { t, a, l: a.map((A, j) => L(A, j / N)) };
}
const pndWhen = (H, A) => { for (let j = 1; j < H.a.length; j++) { const u = (A - H.a[j - 1]) / (H.a[j] - H.a[j - 1]); if (u >= 0 && u <= 1) return lerp(H.t[j - 1], H.t[j], u); } return 0; };
function pndRoundPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [k0, shut] = jgBeat(F, a, PND_BT.pndRound), H = { x: clamp(R.cx + 104, 300, 360), y: clamp(R.cy - 108, 178, 184) }, gy = R.cy - u.y + 1, c = 0.8, M = pndOff(u, c, 44), W = jgWho(F, a, 4), top = [102 + 8 * k0, -126, 150 + 5 * k0];
  // where each of you is, from there: which way, and how far
  const at = g => { const x = H.x - g.x, y = g.y - 24 - H.y; return { a: Math.atan2(x, y) / PND_R, d: clamp(Math.hypot(x, y), 118, 162) }; }, reach = (A, L) => { let r = 0; for (const [q, d] of L) { const z = clamp(1 - Math.abs(A - q) / 42, 0, 1); r += (d - PND_L) * smooth(z); } return PND_L + r; };
  const rest = [-62, 24, -80, top[0], top[1], top[2]], T = [], L = []; let t = pndLast(M).t1 + 0.3; const st = t;
  for (let i = 0; i < 5; i++) {
    const h = i - 2, dir = i % 2 ? -1 : 1, g = h >= 0 ? W[h] : null, p = g && at(g), A = g && p.a - dir * 9, Q = pndHalf(rest[i], rest[i + 1], z => reach(z, g ? [[A, p.d]] : []) - (g ? 0 : 6)); if (g) T.push(t + pndWhen(Q, A));
    pndOn(M, Object.assign({ k: 'tb', t0: t, t1: t + Q.t[Q.t.length - 1], x: H.x, y: H.y, gy, i }, Q), { hop: 14, tuck: 30 }); t = pndLast(M).t1;
  }
  // and the one that doesn't come back. wt: how nearly it stops at the top
  const a0 = rest[5], a1 = -424, wt = 0.86 + 0.3 * k0, G = PND_G, E0 = -G * Math.cos(a0 * PND_R), Et = G + wt * wt / 2, E2 = -G * Math.cos(64 * PND_R), g3 = W[3], p3 = at(g3), A3 = p3.a + 9, am = R.H.reduce((s, q) => s + at(q).a, 0) / R.H.length, Ab = am + 9 - 360;
  const Q = pndHalf(a0, a1, z => reach(z, [[A3, p3.d]]), { n: 190, E: (z, A) => (A > -60 ? lerp(E0, Et, smooth((a0 - A) / (a0 + 60))) : A > -318 ? Et : lerp(Et, E2, smooth((-318 - A) / (-318 - a1)))) }); T.push(t + pndWhen(Q, A3)); const big = t + pndWhen(Q, Ab), sh = big + shut, cut = t + pndWhen(Q, am + 16);
  pndOn(M, Object.assign({ k: 'tb', t0: t, t1: t + Q.t[Q.t.length - 1], x: H.x, y: H.y, gy, i: 5, round: true }, Q)); const over = t + pndWhen(Q, -180); pndHome(M, u, 0.9, 330);
  // two in a row, near enough at once, have to be for the same one of you
  for (let i = 1; i < 4; i++) if (T[i] - T[i - 1] < 0.45 && W[i] !== W[i - 1]) T[i] = T[i - 1] + 0.45;
  pndSet(F, a, T.map((q, i) => sfkB(a, q, W[i], { wt: 7, str: 0.38, big: i > 1, pndK: i })).concat(rfeAll(F, a, big, { wt: 17, str: 1.0, pndB: true }), rfeAll(F, a, sh, { wt: 15, str: 0.62, pndS: true })), M, { T, W, rd: { x: H.x, y: H.y, st, cut, over, big, shut: sh, am, a0: am + 16, gy, cx: R.cx, cy: R.cy } });
}
// ---------------------------------------------------------------- stopped dead: what's left of the plan is thrown away. It bounces off you, and that sends it home
function pndHalt(a, z) {
  const S = a.sf, M = S.M, i = pndIdx(S, z), m = M[i], h = pndLast(M); if (m.k === 'hm' || m.k === 'cl' || h.t0 - z < 0.4) return; const e = pndSeg(m, z), g = Math.min(h.t0, z + 0.86), c = { k: 'cl', t0: z, t1: z + 0.17, x: e.x, y: e.y, gy: e.gy, A0: e.A, A1: m.k === 'dr' ? e.A : e.A - e.dir * 13, L: e.L, dir: e.dir };
  S.M = M.slice(0, i).concat([Object.assign({}, m, { t1: Math.max(m.t0 + 0.01, z), full: m.t1 }), c]); if (m.tau) S.M[i].tau = m.tau; pndOn(S.M, Object.assign({}, h, { t0: g, A0: 34 }), { hop: 52, tuck: 6, spin: e.A < 60 ? -360 : 0 }); S.halt = z;
}
// ---------------------------------------------------------------- what it knows
const pndM = (name, prep, o) => Object.assign({ name, who: 'pendulum', ranged: true, delay: 1, camTall: 210, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { pndSwing: pndM('Swing', pndSwingPlan, RFE_ROW), pndOther: pndM('Other Hand', pndOtherPlan, RFE_ROW), pndLetGo: pndM('Let Go', pndLetGoPlan, { delay: 1.1 }), pndRound: pndM('All the Way Round', pndRoundPlan, Object.assign({ delay: 1.15 }, RFE_ROW)) });
KITS.pendulum = { name: 'The Pendulum', art: 'pendulum', hp: 1700, stats: { str: 74, mag: 30, def: 20, res: 18, spd: 33, eva: 0 }, stagger: 44, weak: ['wind'], resist: ['earth'], pickY: 96, moves: ['pndSwing', 'pndOther', 'pndLetGo', 'pndRound'],
  ai: (F, u) => { if ((u.pndN || 0) >= PND_TOP) return sfkSay(u, 'pndRound'); if (!u.mem.n) return sfkSay(u, 'pndSwing'); return sfkPick(F, u, [['pndSwing', 1], ['pndOther', 1], ['pndLetGo', 1.1]]); } };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (pndIs(u)) u.pndN = def && def.pndN != null ? def.pndN : 0; return F; };
  // the last hit of a move, blocked clean by everybody it was for: it stops dead
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const his = a && b && pndIs(a.actor) && !b.pndSeen; if (his) b.pndSeen = true; const r = fr0.apply(this, arguments); if (!his || a.pndDead || a.actor.down) return r; const B = a.blows, l = B[B.length - 1]; if (!l || Math.abs(b.L - l.L) > 0.02) return r;
    const Q = B.filter(q => Math.abs(q.L - l.L) < 0.02 && q.grade != null); if (B.some(q => Math.abs(q.L - l.L) < 0.02 && q.grade == null && (q.tgt || a.target) && !(q.tgt || a.target).down) || !Q.length || !Q.every(q => se5Clean(q))) return r; a.pndDead = true; pndHalt(a, Math.max(F.t, b.L) - a.t0); a.actor.pndN = 0; a.actor.pndStop = true; fightEmit(F, 'pndStop', { unit: a.actor, at: b.L }); return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = en0.apply(this, arguments); if (!a || !pndIs(a.actor) || a.actor.down) return r; const u = a.actor; if (a.pndDead) { if (!u.skip) u.skip = true; return r; } u.pndN = a.id === 'pndRound' ? 2 : Math.min(PND_TOP, (u.pndN || 0) + 1); fightEmit(F, 'pndUp', { unit: u, n: u.pndN }); return r;
  };
  // the turn it's lost has come and gone
  const nt0 = fightNextTurn; fightNextTurn = function (F) { const r = nt0.apply(this, arguments); for (const u of F.units) if (pndIs(u) && u.pndStop && !u.skip && !(F.act && F.act.actor === u && !F.act.done)) { u.pndStop = false; if (!u.down) fightEmit(F, 'pndGo', { unit: u }); } return r; };
}
{ const load = () => {
  sfkFights('pendulum', 'The Pendulum', { x: 500 }); for (const e of ['', 'Act']) if (FIGHTS['pendulum' + e]) FIGHTS['pendulum' + e] = Object.assign({}, FIGHTS['pendulum' + e], { field: 'fleet', act: 1, area: 6 }); if (FIGHTS.pendulumAct) { FIGHTS.pendulumFast = Object.assign({}, FIGHTS.pendulumAct, { pndN: 4 }); FIGHTS.pendulumMid = Object.assign({}, FIGHTS.pendulumAct, { pndN: 2 }); }
  SFK_STAT.push((F, u, add) => { if (!pndIs(u) || u.down) return; if (u.pndStop) add('pndHalt'); else add('pndSp', { n: (u.pndN || 0) + 1 }); }); SFK_AUTO.push((F, u, id, m, t) => (pndIs(t) && !t.pndStop ? 3 * (t.pndN || 0) : 0));
  sfkGloss([
    { id: 'pndSp', name: 'Swing', icon: 'pndSp', short: 'How fast it is, 1 to 5. Block the last hit of its move clean to stop it.', full: 'The number is how fast The Pendulum is swinging. It goes up by 1 after each of its turns, and its hits come closer together. At 5 it uses its biggest move, and then it is back at 3. Blocking the last hit of any move CLEAN stops it: it loses its next turn and starts again from 1.' },
    { id: 'pndHalt', name: 'Stopped dead', icon: 'pndHalt', short: 'It loses its next turn. Then it starts again from slow.', full: 'The last hit was blocked CLEAN, so The Pendulum has stopped. It loses its next turn, and after that its swing starts again from 1.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
