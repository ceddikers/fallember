'use strict';
// THE TIGER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with tgr.
//
// A real one, in long grass. Weight, shoulders, patience.
//
// ITS RULE: YOU CAN'T TELL WHICH OF IT IS GRASS.
//  - there's tall grass all round you, and it goes down into it, and all that's left of it is its stripes. The wind goes over the hill in waves and they don't move with it. That's where it is, and that's where it comes from;
//  - block the last hit of a move clean and it's out in the open until its next turn: half again as much;
//  - if nobody hits it, it gets nearer, and its next move's twice as quick.
//
//   tgrOut     Out of It             it goes down into the grass, and comes out of it: in front of you, or behind you, or from the other side      1
//   tgrBy      Going By              a paw on the way past, and one on the way back                                                               2, wild
//   tgrDown    Down                  it takes somebody off their feet and into the grass, and the grass shakes                                    3
//   tgrRound   All Around You        through all of you, from one side of the grass to the other                                                  4, wild
//   tgrHill    THE HILLSIDE          (once, on its second or third turn) the wind drops. The whole hill's a tiger                                  4, wild, uneven; and out of the middle of it, a real one
const tgrIs = u => !!u && u.kind === 'tiger', tgrIt = F => F && F.units.find(tgrIs), TGR_OPEN = 1.5, TGR_OUT = 110, TGR_NR = 22;
// the grass: how far in it's in it, on each side, and the strip of it along behind them (its floor line)
const TGR_GR_ = { r: 418, l: 62, n: 225 };
const TGR_BT = {
  // how long it's in there
  tgrOut: [0.42, 0.95, 1.7],
  // before it goes, and how long it's in the grass on the other side
  tgrBy: [[0.05, 0.62], [0.4, 0.12], [0.2, 1.15]],
  tgrDown: [[0.1, 0.5, 0.36], [0.5, 0.36, 0.62], [0.24, 0.86, 0.4]],
  // before the first, and from each to the next
  tgrRound: [[0.1, 0.86, 1.3, 0.84], [0.3, 1.24, 0.84, 1.12], [0, 0.84, 0.88, 1.5]],
  // before the first, from each to the next, and before the real one
  tgrHill: [[0, 0.62, 0.98, 0.52, 1.12], [0.4, 0.94, 0.52, 0.76, 0.8], [0.2, 0.54, 0.6, 1.16, 1.4]],
};
const tgrB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
// what it does, one thing after another. po: a pose, by then. go: it's there, by then. face: 1 the way of the party, 0 the other way
function tgrPath(u) {
  const S = { P: [[0, u.x, 0]], K: [[0.01, u.tgPos === 'open' ? 'stand' : 'idle', 0]], fl: [[0, 1]] };
  S.po = (t, n, d = 0, e) => { S.K.push(e ? [t, n, d, e] : [t, n, d]); return S; }; S.go = (t, x, gy, e = 'io', up = 0, hop = 0) => { S.P.push([t, x, gy, e, up, hop]); return S; }; S.stay = t => { const p = S.P[S.P.length - 1]; S.P.push([t, p[1], p[2], 'lin', p[4] || 0]); return S; }; S.face = (t, d) => { S.fl.push([t, d]); return S; };
  // (that last place goes with whoever hit i's for: this much of the way across, and this much up or down the stage. If somebody else gets it, it goes for them)
  S.by = (i, fx, fy) => { const p = S.P[S.P.length - 1]; p[7] = i; p[8] = fx; p[9] = fy; return S; };
  // (it's in the grass: nobody sees it get from here to there)
  S.jump = (t, x, gy) => { S.stay(t); S.P.push([t + 0.012, x, gy, 'lin', 0]); return S; };
  return S;
}
function tgrBegin(F, a, m) { const u = a.actor, S = tgrPath(u); if (u.tgX0 == null) u.tgX0 = u.x; S.m = m; S.q = u.tgQuick ? 0.5 : 1; S.home = u.tgX0; S.end = S.home; S.was = u.tgPos; a.tgQ = S.q; return S; }
// down into the grass, by t
const tgrSink = (S, t) => S.po(t - 0.16, 'crouch', Math.min(0.24, t - 0.17)).po(t, 'hide', 0.16);
// off its hind feet at t0, on you at T: x and gy are where it is then. d: which way it's going (-1 left)
function tgrLeap(S, t0, T, x, gy, hop = 30) { S.po(t0 - 0.03, 'coil').po(t0 + 0.07, 'off', 0.09, 'in').po(T - 0.09, 'leap', Math.max(0.05, T - t0 - 0.18)).po(T, 'pounce', 0.08, 'in'); S.stay(t0).go(T, x, gy, 'lin', 9, hop); }
// and home again, through the grass: it's nothing but stripes till it's back where it was, and then it's a tiger
function tgrHome(S, t) { S.po(t, 'hide').po(t + 0.34, 'creep', 0.1).po(t + 0.62, 'hide', 0.12).po(t + 1.05, 'idle', 0.4); S.jump(t, S.home + 34, 0).face(t + 0.006, 1).go(t + 0.6, S.home, 0, 'out'); return t + 1.15; }
// what comes after the last hit is hung on it
function tgrAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// it's been stopped: it comes down out on the short grass, where you can see all of it. T: when, x gy: where it was, d: which way it was going
function tgrStop(S, T, x, gy, d) {
  const X = S.home - TGR_OUT, back = d > 0; return { end: 1.5, tail: [[0, 'pounce', 0], [0.07, 'hurt', 0.06], [0.3, 'hurt', 0], [0.5, 'land', 0.12], [0.9, 'stand', 0.3], [1.3, 'stand', 0]], sf: { m: S.m, P: [[0, x, gy], [T, x, gy, 'lin', 9], [T + 0.07, x - d * 8, gy, 'out', 12], [T + 0.5, back ? X - 4 : Math.max(x + 40, X + 4), gy * 0.4, 'lin', 0, back ? 46 : 28], [T + 1.0, X, 0, 'io', 0]], fl: back ? [[0, 0], [T + 0.3, 1]] : [[0, 1]], W: S.W, end: X, open: true, stop: T, home: { at: 9, dur: 0.1 } } };
}
// somebody's gone down before their turn came: whoever gets it now, that's where it goes
function tgrAim(a) {
  const S = a.sf; if (!S || !S.W || S.open) return; for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i], g = S.W[i]; if (!b || !b.tgt || !g || b.tgt === g) continue; const dx = b.tgt.x - g.x, dy = b.tgt.y - g.y; for (const p of S.P) if (p[7] === i) { p[1] += dx * p[8]; p[2] += dy * p[9]; } if (S.alt && i === S.T.length - 1) S.alt.sf.P.forEach((p, j) => { if (j < 3) { p[1] += dx; p[2] += dy; } }); S.W = S.W.slice(); S.W[i] = b.tgt; S.tgX = null; }
}
// whoever it's got hold of has gone down, with more to come: it lets go of them, and it's off, the way it would've gone afterward
const tgrAt = (P, t) => { let p = P[0], n = null; for (const q of P) { if (q[0] <= t + 1e-6) p = q; else { n = q; break; } } if (typeof sfkPt === 'function') return sfkPt(P, t); const k = n ? (t - p[0]) / Math.max(0.001, n[0] - p[0]) : 0, m = (i, d) => (p[i] || d) + (((n || p)[i] || d) - (p[i] || d)) * k; return { x: m(1, 0), gy: m(2, 0), z: m(4, 0) }; };          // sfkPt comes with the bodies; the simulators run this file without them
function tgrShort(a, b) {
  const S = a.sf, t = S.T[b.i], n = S.T[S.T.length - 1], cut = L => L.filter(q => q[0] <= t + 1e-6), on = L => L.filter(q => q[0] > n + 1e-6).map(q => [q[0] - (n - t), ...q.slice(1)]), at = tgrAt(S.P, t); let f = 1; for (const q of S.fl) if (n >= q[0]) f = q[1];
  S.P = [...cut(S.P), [t, at.x, at.gy, 'lin', at.z], ...on(S.P)]; S.fl = [...cut(S.fl), [t + 0.1, f], ...on(S.fl)]; S.cut = b.i; S.tgX = null; a.blows.length = b.i + 1; a.move = Object.assign({}, a.move, { lead: (a.move.lead || []).filter(k => k[0] <= t + 0.005) }); if (S.dn) S.dn = b.i ? Object.assign({}, S.dn, { up: t + 0.34, end: t + 1.2 }) : null;
}
function tgrSet(F, a, S, blows, alt, o) { const T = blows.map(b => b.L - a.t0); sfkSet(F, a, S.K, blows, Object.assign({ m: S.m, P: S.P, fl: S.fl, past: true, W: S.W, g: S.W && S.W[0], T, q: S.q, end: S.end, was: S.was, alt, home: { at: 99, dur: 0.1 } }, S.x, o)); }

// OUT OF IT. how: 0 from in front of you, 1 from behind you, 2 from the other side
function tgrOutPlan(F, a) {
  const S = tgrBegin(F, a, 'out'), g = sfkOne(a), gy = sfkGy(a, g, 4), B = jgBeat(F, a, TGR_BT.tgrOut), how = TGR_BT.tgrOut.indexOf(B), s = 0.3 + 0.12 * S.q, c = s + Math.max(0.3, B * S.q), d = how === 2 ? 1 : -1, T = c + 0.24 + (how === 1 ? 0.42 : 0.36), X = g.x - d * 42, st = how === 0 ? [TGR_GR_.r - 6, gy] : how === 1 ? [g.x + 92, TGR_GR_.n - a.actor.y] : [TGR_GR_.l, gy];
  tgrSink(S, s); S.stay(s - 0.06); if (how === 0) S.go(c, st[0], gy, 'io'); else { const n = TGR_GR_.n - a.actor.y, k = c - s; S.go(s + k * (how === 1 ? 0.4 : 0.26), TGR_GR_.r, n, 'in'); if (how === 1) S.go(c, st[0], n, 'out'); else S.go(s + k * 0.76, TGR_GR_.l + 10, n, 'lin').go(c, st[0], gy, 'out').face(c - 0.04, 0); }
  S.po(s + 0.08, 'creep', 0.08).po(c - 0.02, how ? 'slink' : 'creep', 0.1).po(c + 0.12, 'coil', 0.12); S.stay(c + 0.24); tgrLeap(S, c + 0.24, T, X, gy, how === 1 ? 26 : 32);
  // it goes on past you, and into the grass
  const z = T + 0.62; S.po(T + 0.1, 'land', 0.09).po(T + 0.2, 'run', 0.1).po(z - 0.16, 'run').po(z, 'hide', 0.14); S.go(T + 0.1, g.x - d * 30, gy + 5, 'out', 0).go(T + 0.2, g.x + d * 14, gy + 9, 'lin').go(z, d < 0 ? TGR_GR_.l - 20 : TGR_GR_.r + 30, gy + 8, 'lin'); tgrHome(S, z + 0.1);
  S.W = [g]; S.x = { how, s, c, d }; tgrSet(F, a, S, [tgrB(a, T, g, { str: 1.72, wt: 18, tgM: 'out', tgI: 0, tgD: d })], tgrStop(S, T, X, gy, d)); tgrAfter(a, 2.0);
}
// GOING BY. T[0]: on the way past. T[1]: on the way back
const TGR_SP = 610;
// past somebody at a run, with a paw out, at T: x and gy where it is then
function tgrSwat(S, T) { S.po(T - 0.12, 'swA', 0.09).po(T - 0.05, 'swA').po(T, 'swB', 0.05, 'in').po(T + 0.1, 'swC', 0.09).po(T + 0.24, 'run', 0.12); }
function tgrByPlan(F, a) {
  const S = tgrBegin(F, a, 'by'), u = a.actor, B = jgBeat(F, a, TGR_BT.tgrBy), W = jgWho(F, a, 2), [g, h] = W, y1 = sfkGy(a, g, 9), y2 = sfkGy(a, h, 9), go = 0.4 + B[0] * S.q, x1 = g.x + 47, x2 = h.x - 47, L = TGR_GR_.l - 24, T1 = go + 0.12 + (u.x - x1) / TGR_SP, in1 = T1 + (x1 - L) / TGR_SP, out = in1 + 0.12 + B[1] * S.q, T2 = out + 0.1 + (x2 - L) / TGR_SP, R = S.home + 26, in2 = T2 + (R - x2) / TGR_SP;
  S.po(0.28, 'crouch', 0.26).po(go, 'crouch').po(go + 0.1, 'run', 0.1); S.stay(go).go(go + 0.12, u.x - 20, y1 * 0.3, 'in').go(T1, x1, y1, 'lin').go(in1, L, y1, 'lin'); tgrSwat(S, T1); S.po(in1 - 0.12, 'run').po(in1 + 0.02, 'hide', 0.12);
  S.stay(in1 + 0.05).face(in1 + 0.08, 0).go(out, L - 6, y2, 'io').by(1, 0, 1).po(out - 0.02, 'hide').po(out + 0.1, 'run', 0.11).go(out + 0.1, L + 6, y2, 'in').by(1, 0, 1).go(T2, x2, y2, 'lin').by(1, 1, 1).go(in2 - 0.1, R - 60, y2 * 0.4, 'lin').by(1, 0, 0.4).go(in2 + 0.06, R, 0, 'out'); tgrSwat(S, T2); S.po(in2 - 0.2, 'run').po(in2, 'hide', 0.18); tgrHome(S, in2 + 0.12);
  S.W = W; S.x = { go, in1, out, in2 }; tgrSet(F, a, S, [tgrB(a, T1, g, { str: 0.9, wt: 12, tgM: 'by', tgI: 0, tgD: -1 }), tgrB(a, T2, h, { str: 1.0, wt: 14, tgM: 'by', tgI: 1, tgD: 1 })], tgrStop(S, T2, x2, y2, 1)); tgrAfter(a, 2.0);
}
// DOWN. X: where the grass is that it takes you into. T[0]: it's on you
const TGR_DX = 88;
function tgrDownPlan(F, a) {
  const S = tgrBegin(F, a, 'down'), u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, 4), B = jgBeat(F, a, TGR_BT.tgrDown), c = 0.36 + B[0] * S.q, x0 = Math.min(u.x, g.x + 176), T1 = c + 0.5, X = g.x + 42, sl = 0.44, T2 = T1 + sl + B[1], T3 = T2 + B[2], Y = clamp(gy, -6, 22), dx = TGR_DX + 40;
  S.po(0.3, 'crouch', 0.27).po(c, 'coil', 0.1).go(0.3, u.x, 0, 'lin').go(c + 0.12, x0, gy * 0.5, 'io'); tgrLeap(S, c + 0.12, T1, X, gy, 34);
  S.po(T1 + 0.12, 'rear', 0.1).po(T1 + sl, 'rear').go(T1 + 0.08, X - 6, gy, 'lin', 4).go(T1 + sl, dx, Y, 'out', 0); for (const t of [T2, T3]) S.po(t - 0.18, 'rearA', 0.09).po(t - 0.08, 'rearA').po(t, 'rearB', 0.07, 'in').po(t + 0.08, 'rearB'); S.stay(T3 + 0.2).po(T3 + 0.3, 'land', 0.14).po(T3 + 0.5, 'hide', 0.16).go(T3 + 0.56, dx - 34, Y - 6, 'io'); tgrHome(S, T3 + 0.62);
  S.W = [g, g, g]; S.x = { dn: { g, x: TGR_DX, gy: Y, t0: T1, sl, up: T3 + 0.34, end: T3 + 1.2 }, c }; tgrSet(F, a, S, [tgrB(a, T1, g, { str: 0.86, wt: 15, tgM: 'down', tgI: 0, tgD: -1 }), tgrB(a, T2, g, { str: 0.44, wt: 9, tgM: 'down', tgI: 1, tgD: -1 }), tgrB(a, T3, g, { str: 0.54, wt: 11, tgM: 'down', tgI: 2, tgD: -1 })], tgrStop(S, T3, dx, Y, -1)); tgrAfter(a, 2.1);
}
// ALL AROUND YOU. It's in the grass between one and the next. s: it comes back from the side it went in on. n: it goes round behind them first
const TGR_RD = ['ssns', 'nssn', 'snss'];
function tgrRoundPlan(F, a) {
  const S = tgrBegin(F, a, 'round'), u = a.actor, B = jgBeat(F, a, TGR_BT.tgrRound), W = jgWho(F, a, 4), Q = TGR_RD[Math.floor(F.rng() * 3)], n = TGR_GR_.n - u.y, IN = 0.32, OUT = 0.27, s = 0.4, T = [s + 0.62 + B[0] * S.q]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + B[i]); for (const h of sfkRow(F).H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  tgrSink(S, s); S.stay(s - 0.05).po(s + 0.08, 'creep', 0.06); const D = []; let at = 'r';
  W.forEach((g, i) => {
    const gy = sfkGy(a, g, 6), t = T[i], up = Q[i] === 'n', d = at === 'r' ? -1 : 1, x0 = up ? g.x - d * 104 : at === 'r' ? TGR_GR_.r : TGR_GR_.l, y0 = up ? n : gy, x1 = d < 0 ? TGR_GR_.l - 6 : TGR_GR_.r + 6, prev = i ? T[i - 1] + OUT : s, go = t - IN;
    if (i) S.face(prev + 0.06, d < 0 ? 1 : 0); S.go(go, x0, y0, 'io').by(i, up ? 1 : 0, up ? 0 : 1);
    S.po(go - 0.08, i ? 'slink' : 'creep').po(go, 'coil', 0.08).po(go + 0.08, 'off', 0.07, 'in').po(t - 0.12, 'leapA', 0.1).po(t, 'leapB', 0.07, 'in').po(t + 0.1, 'leapC', 0.09); S.go(t, g.x - d * 47, gy, 'lin', 15, up ? 22 : 26).by(i, 1, 1).go(t + OUT, x1, gy * 0.8, 'lin', 0, 12).by(i, 0, 0.8); S.po(t + OUT - 0.03, 'land', 0.1).po(t + OUT + 0.07, 'hide', 0.09); if (i < 3) S.po(t + OUT + 0.13, 'slink', 0.06); at = d < 0 ? 'l' : 'r'; D.push(d);
  });
  const z = T[3] + OUT + 0.2; S.stay(z); tgrHome(S, z); S.W = W; S.x = { Q, D, in: IN, out: OUT, s }; tgrSet(F, a, S, T.map((t, i) => tgrB(a, t, W[i], { str: i === 3 ? 0.56 : 0.48, wt: i === 3 ? 12 : 9, tgM: 'round', tgI: i, tgD: D[i] })), tgrStop(S, T[3], W[3].x - D[3] * 47, sfkGy(a, W[3], 6), D[3])); tgrAfter(a, 1.9);
}
// THE HILLSIDE. All in seconds from the start of it:
//   low: there's no wind. fm: the shadows between the blades have lined up. op: its eyes. rs: it's on its way. T: four times one of its stripes gets to somebody, and then the real one. go: when that's off the ground. br: there's nothing there but grass, and the wind
function tgrHillPlan(F, a) {
  const S = tgrBegin(F, a, 'hill'), B = jgBeat(F, a, TGR_BT.tgrHill), W = jgWho(F, a, 5), low = 1.15, fm = 2.35, op = 2.75, rs = 3.9, T = [rs + 0.62 + B[0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]); T[4] += 0.34; for (const h of sfkRow(F).H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; } if (W[4] === W[3] && sfkRow(F).H.length > 1) { const i = W.findIndex(x => x !== W[4]); [W[i], W[3]] = [W[3], W[i]]; }
  const g = W[4], gy = sfkGy(a, g, 5), go = T[4] - 0.6, br = T[4] + 0.24, X = g.x + 43; tgrSink(S, 0.6); S.stay(0.6).po(1.0, 'hide').po(1.02, 'gone', 0); S.jump(go - 0.3, 486, gy).by(4, 0, 1).go(go - 0.1, 486, gy, 'lin', 50).by(4, 0, 1).po(go - 0.012, 'gone').po(go, 'offj', 0).po(T[4] - 0.36, 'leapj', 0.2).po(T[4] - 0.08, 'leapj').po(T[4], 'pouncej', 0.08, 'in'); S.stay(go).by(4, 0, 1).go(T[4], X, gy, 'lin', 10, 34).by(4, 1, 1);
  const z = T[4] + 0.78; S.po(T[4] + 0.12, 'land', 0.1).po(T[4] + 0.24, 'run', 0.1).po(z - 0.16, 'run').po(z, 'hide', 0.14); S.go(T[4] + 0.12, g.x + 30, gy + 6, 'out', 0).by(4, 1, 1).go(T[4] + 0.24, g.x - 12, gy + 9, 'lin').by(4, 1, 1).go(z, TGR_GR_.l - 20, gy + 8, 'lin').by(4, 0, 1); S.po(z + 0.7, 'hide'); tgrHome(S, z + 0.72);
  S.W = W; S.x = { fin: true, low, fm, op, rs, go, br, R0: sfkRow(F) }; const alt = tgrStop(S, T[4], X, gy, -1); Object.assign(alt.sf, S.x); alt.end = 2.3; tgrSet(F, a, S, T.map((t, i) => tgrB(a, t, W[i], i < 4 ? { str: 0.42, wt: 8, tgM: 'hill', tgI: i, tgD: -1 } : { str: 1.14, wt: 20, tgM: 'hill', tgI: 4, tgD: -1 })), alt); tgrAfter(a, 2.9);
}
// (it stays where its move takes it: if somebody falls first, it doesn't go and look for somebody else)
const tgrM = (name, plan, o) => Object.assign({ name, who: 'tiger', ranged: true, delay: 1, camTall: 112, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), TGR_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  tgrOut: tgrM('Out of It', tgrOutPlan), tgrBy: tgrM('Going By', tgrByPlan, TGR_ROW), tgrDown: tgrM('Down', tgrDownPlan), tgrRound: tgrM('All Around You', tgrRoundPlan, TGR_ROW),
  tgrHill: tgrM('THE HILLSIDE', tgrHillPlan, Object.assign({ delay: 1.2 }, TGR_ROW)),
});
KITS.tiger = { name: 'The Tiger', art: 'tiger', hp: 1850, stats: { str: 74, mag: 30, def: 15, res: 14, spd: 46, eva: 4 }, stagger: 54, weak: ['fire'], resist: ['wind'], pickY: 52, moves: ['tgrOut', 'tgrBy', 'tgrDown', 'tgrRound', 'tgrHill'],
  ai: (F, u) => { const m = u.mem, n = F.living('hero').length; if (!m.tgH && m.n && (m.n > 1 || u.hp < u.hpMax * 0.6 || F.rng() < 0.5)) { m.tgH = 1; return sfkSay(u, 'tgrHill'); } if (!m.n) return sfkSay(u, 'tgrOut'); return sfkPick(F, u, [['tgrOut', 1], ['tgrBy', n > 1 ? 1.05 : 0.8], ['tgrDown', 1], ['tgrRound', n > 1 ? 1.15 : 0.7], ['tgrHill', sfkAgo(u, 'tgrHill') > 4 ? 0.9 : 0]]); } };

// ---------------------------------------------------------------- where it is. tgPos: 'open' out on the short grass, 'near' nobody's hit it and it's on its way, or nothing. u.x's where it stands, so whoever goes for it goes there
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (tgrIs(u)) { u.tgX0 = u.x; u.tgPos = null; u.tgSt = 0; u.tgHit = 1; u.tgHp = u.hp; u.stance = undefined; } return F; };
  const near = (F, u) => { u.tgSt++; u.tgPos = 'near'; u.x = u.tgX0 - TGR_NR * Math.min(3, u.tgSt); fightEmit(F, 'tgrNear', { unit: u, n: u.tgSt }); }, back = u => { u.tgSt = 0; if (u.tgPos === 'near') { u.tgPos = null; u.x = u.tgX0; } };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments);
    if (type === 'actEnd' && o && o.act) {
      const A = o.act.actor; if (tgrIs(A)) { const s = o.act.sf; A.tgPos = s && s.open ? 'open' : null; A.stance = A.tgPos === 'open' ? 'stand' : undefined; A.x = s && s.end != null ? s.end : A.tgX0; A.tgSt = 0; A.tgHit = 0; A.tgHp = A.hp; A.tgQuick = 0; if (s && s.open) fightEmit(F, 'tgrOpen', { unit: A }); }
      else if (A.side === 'hero') for (const u of F.units) { if (!tgrIs(u) || u.down) continue; if (u.hp < u.tgHp) { u.tgHit = 1; u.tgHp = u.hp; back(u); } else if (!u.tgHit && u.tgPos !== 'open' && !u.broken) near(F, u); }
    }
    // its turn: if nobody's touched it, this one's quick
    if (type === 'turn' && o && tgrIs(o.unit)) { const u = o.unit; u.tgQuick = u.tgPos === 'near' && !u.tgHit ? 1 : 0; }
    if (type === 'land' && o && o.act && tgrIs(o.unit || o.tgt || (o.blow && o.blow.tgt) || o.act.target) && o.act.actor.side === 'hero') { const u = tgrIt(F); if (u && u.tgPos === 'near') { u.tgHit = 1; } }
    return r;
  };
  // blocked clean, before the engine's counted it: it's out in the open
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    if (a && tgrIs(a.actor) && a.sf && a.sf.alt && b && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge' && !b.evaded) { const Q = a.sf.alt, T = b.L - a.t0, dn = a.sf.dn; a.sf.alt = null; sfkCut(a, b, Q.tail, Q.end, Q.sf); if (dn) a.sf.dn = Object.assign({}, dn, { up: T + 0.02, end: T + 0.5, off: true }); }
    const r = fr0.apply(this, arguments); if (a && tgrIs(a.actor) && a.sf && a.sf.T && b) { if (!a.done) tgrAim(a); else if (!a.sf.open && b.i < a.sf.T.length - 1) tgrShort(a, b); } return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('tiger'); sfkFights('tiger', 'The Tiger', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['tiger' + e]) FIGHTS['tiger' + e] = Object.assign({}, FIGHTS['tiger' + e], { field: 'dunes' });
  SFK_DMG.push((F, u) => (tgrIs(u) && u.tgPos === 'open' && F.act && F.act.actor && F.act.actor.side === 'hero' ? TGR_OPEN : 1)); SFK_AUTO.push((F, u, id, m, t) => (tgrIs(t) ? (t.tgPos === 'open' ? 5 : t.tgHit ? 0 : 3) : 0));
  SFK_STAT.push((F, u, add) => { if (!tgrIs(u)) return; if (u.tgPos === 'open') add('tgrOpen'); else if (u.tgPos === 'near') add('tgrNear'); else add('tgrIn'); });
  sfkGloss([{ id: 'tgrIn', name: 'In the Grass', icon: 'tgrIn', short: 'Watch for the stripes that don\'t move with the wind.', full: 'The grass moves with the wind and its stripes do not. That is where it is, and that is where it comes from. Block the last hit of a move clean and it is out in the open. If nobody hits it, it gets nearer.' }, { id: 'tgrOpen', name: 'Out in the Open', icon: 'tgrOpen', short: 'It is out of the grass. Your hits do half again as much.', full: 'It is out of the grass, where you can see all of it. Until its next turn your hits do half again as much.' }, { id: 'tgrNear', name: 'Nearer', icon: 'tgrNear', short: 'Nobody has hit it. Its next move comes twice as fast.', full: 'Nobody has hit it since its last turn, so it has crept nearer, and its next move comes twice as fast. Any hit sends it back.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
