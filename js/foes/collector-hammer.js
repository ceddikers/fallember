'use strict';
// THE COLLECTOR WITH THE METEOR HAMMER (plan 45, 3.2; step 17): how its moves look. Their timings and the rule:
// collector-moves.js. His poses with it: collector-hammer-poses.js. Its effects, sounds and words: collector-hammer-fx.js.
//
// He stands still and the weight does the moving. From the first moment of a move until he has it hanging from his hand again,
// the rope and the weight are out in the world (p.chOut: he draws only the coil in his near hand). Three parts:
//   WHERE THE WEIGHT IS: chBall(a, T), worked out from the move's own times, so every effect can ask where it is at any moment.
//     { x, y (on the stage, its middle), gy (the ground under it), f (nearer us than him), sl (slack in the rope, px),
//       lie (lying in the road), coil (the rope wound round something on the way: { c, rx, ry, n }) }
//   THE ROPE: a chain of 22 links between his hand and the weight (chRope), with gravity and a floor, so it goes tight, sags and
//     snakes by itself.
//   DRAWING both: chDraw, behind everybody (ART.collector.drawBack) or before them (FX_KINDS.chFront).
// A fighter dragged about by it: chHeroAt, through View.posHook.
const CH_HANG = 27;          // (how far below his hand it hangs)
const chBlows = a => a.blows.filter(b => !b.def.yank);
// whirled round a point: ph 90 below it, or nearest us, and there going toward the party (counting down, away from them)
const chWhirl = (c, d, ph, r, k) => ({ x: c.x - d * r * Math.cos(ph * D2R), y: c.y + r * k * Math.sin(ph * D2R), f: Math.sin(ph * D2R) >= 0 });
const chGround = (u, d) => ({ x: u.x + d * 30, y: u.y + 3 });          // (where it lies once it has gone past somebody)
const chHand = (a, T) => { const W = cqWhere(a, T); return W.out(W.G.H); };

// ---------------------------------------------------------------- where he is, and where they are dragged to
Object.assign(CQ_PATH, {
  cqLong: (a, H) => [[a.t0, H], [a.t0 + 1, H]], cqSkip: (a, H) => [[a.t0, H], [a.t0 + 1, H]], cqKnots: (a, H) => [[a.t0, H], [a.t0 + 1, H]],
  cqWrap(a, H) { const [A, B] = chBlows(a), d = View.dirOf(a.actor), s = { x: H.x + d * 34, y: H.y }, cut = a.done && a.bi < a.blows.length; return [[A.L - 0.34, H], [A.L, s], [cut ? A.L + 0.3 : B.L + 0.2, s], [cut ? A.L + 1 : B.L + 0.9, H]]; },
});
// Wrap: how far along he is with them (0 at home .. 1 at his elbow), off the ground, turned about
function chDrag(a, T) {
  const [A, B] = chBlows(a), cut = a.done && a.bi < a.blows.length, d = View.dirOf(a.actor), u = A.tgt || a.target, out = cut ? A.L + 0.05 : B.L, D = { x: a.actor.x + d * 82, y: a.actor.y + 1 };
  let k = 0, up = 0, flip = null;
  if (T > A.L - 0.27 && T <= A.L) { const q = (T - A.L + 0.27) / 0.27; k = q * q * (1.6 - 0.6 * q); up = 11 * Math.sin(q * Math.PI); }
  else if (T > A.L && T < out) k = 1 - 0.05 * Math.sin(Math.min((T - A.L) * 9, Math.PI));
  else if (T >= out) { const q = clamp((T - out) / 0.62, 0, 1); k = Math.pow(1 - q, 2.2); up = 13 * Math.sin(Math.min(1, q * 1.5) * Math.PI); if (!cut && q < 0.82) flip = Math.floor((T - out) / 0.07) % 2 === 0; }
  if (!cut && T > B.L - 0.24 && T < out) flip = Math.floor((T - B.L + 0.24) / 0.06) % 2 === 0;
  return { x: lerp(u.x, D.x, k), y: lerp(u.y, D.y, k), up, flip, k, u };
}
// Every Knot: pulled into a bundle (0..1), and thrown out of it
const chTight = a => chBlows(a).find(b => b.def.crash) || null;
const chBundle = (a, T) => { const C = chTight(a); if (!C) return 0; const s = T - C.L; return s < -0.3 || s > 0.62 ? 0 : s < 0 ? Math.pow((s + 0.3) / 0.3, 2.4) : s < 0.12 ? 1 : 1 - easeOut((s - 0.12) / 0.5); };
const chParty = a => { const L = View.F.units.filter(u => u.side === 'hero' && !u.off), n = L.length || 1; return { x: L.reduce((s, u) => s + u.x, 0) / n, y: L.reduce((s, u) => s + u.y, 0) / n, w: Math.max(...L.map(u => u.x)) - Math.min(...L.map(u => u.x)), h: Math.max(...L.map(u => u.y)) - Math.min(...L.map(u => u.y)) }; };
function chHeroAt(v, t) {
  const a = View.F && View.F.act, u = v.u; if (!a || u.side !== 'hero' || a.actor.kind !== 'collector' || a.actor.wpn !== 2 || u.down) return null; const T = cqClock(a, t);
  if (a.id === 'cqWrap' && T >= a.t0) { const D = chDrag(a, T); return D.u === u && (D.k > 0.001 || D.flip != null) ? { x: Math.round(D.x), y: Math.round(D.y), up: Math.round(D.up), flip: D.flip } : null; }
  if (a.id === 'cqKnots') { const k = chBundle(a, T); if (k <= 0.002) return null; const C = chParty(a), L = chTight(a).L; return { x: Math.round(lerp(u.x, C.x + (u.x - C.x) * 0.36, k)), y: Math.round(lerp(u.y, C.y + (u.y - C.y) * 0.3, k)), up: T > L + 0.12 ? Math.round(16 * Math.sin(k * Math.PI)) : 0, flip: null }; }
  return null;
}
// the hoop shot i leaves round the party: at(g) the point g of the way round it, from the one it hit, each tipped its own way
function chHoop(a, i, u) {
  const C = chParty(a), rx = C.w / 2 + 30 + 4 * (i % 3), ry = C.h / 2 + 13 + 3 * ((i + 1) % 3), g0 = Math.atan2((u.y - C.y) / ry, (u.x - C.x) / rx), s = i % 2 ? -1 : 1, t0 = [14, -17, 5, -9, 19][i % 5], t1 = [-10, 9, 18, -15, 4][i % 5], up = [25, 30, 20, 34, 15][i % 5];
  return g => { const an = g0 + s * g * TAU; return { x: C.x + Math.cos(an) * rx, y: C.y - up + Math.sin(an) * ry + Math.cos(an) * t0 + Math.sin(an) * t1 * 0.5, f: Math.sin(an) > 0 }; };
}
// (what a blow's flash, numbers and dust go by: where they have been dragged to, not where they stood)
{ const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.target, v = u && a.actor && a.actor.kind === 'collector' && a.actor.wpn === 2 ? this.of(u) : null, o = v && chHeroAt(v, this.F.t); return o ? { x: c.x + o.x - u.x, y: c.y + o.y - u.y - o.up } : c; }; }
{
  const hook = () => { if (View.posHook && View.posHook.ch) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || chHeroAt(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.ch = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { hook(); return r0.apply(this, arguments); }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', hook);
}

// ---------------------------------------------------------------- where the weight is
const CH_WIND = 0.38, CH_SHOT = 0.16;          // (Every Knot: how long it winds on him; from the shot to the hit)
const chFly = (A, B, q, up = 0) => ({ x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q) - 4 * up * q * (1 - q) });          // (from A to B over q 0..1, up px higher than straight half way)
function chBall(a, T) {
  const d = View.dirOf(a.actor), Y = a.cqYank, gy0 = a.actor.y, H = chHand(a, T), at = (o, gy, x) => Object.assign({ f: true, sl: 2, gy }, o, x);
  // swinging itself still under his hand, u seconds after he caught it
  const still = u => { const g = 70 * Math.exp(-u * 3.4) * Math.cos(u * 9) * D2R; return at({ x: H.x + d * CH_HANG * Math.sin(g), y: H.y + CH_HANG * Math.cos(g) }, gy0); }, caught = { x: H.x + d * CH_HANG * Math.sin(70 * D2R), y: H.y + CH_HANG * Math.cos(70 * D2R) };
  if (Y && T < a.t0) {
    const s = T - Y.L, G = chGround(Y, d), u = Y.tgt, c = u ? { x: u.x + d * 5, y: u.y - 27 } : { x: Y.x, y: Y.y - 24 };
    if (s < -0.13) { const j = s > -0.45 ? (s + 0.45) / 0.32 : 0; return at({ x: G.x + (j > 0 ? Math.sin(s * 90) * 1.2 * j : 0), y: G.y - 2.5 * j * j }, G.y, { lie: true, sl: 46 * (1 - smooth(clamp((s + 0.75) / 0.36, 0, 1))), f: false }); }
    if (s < 0) return at(chFly(G, c, (s + 0.13) / 0.13, 6), G.y);
    if (s < 0.36) { const q = s / 0.36; return at(chFly(c, caught, q * (1.25 - 0.25 * q), 26), lerp(G.y, gy0, q), { sl: 14 }); }
    return still(s - 0.36);
  }
  const B = chBlows(a), E = B[B.length - 1], chest = (u, up = 27) => ({ x: u.x, y: u.y - up }), tg = b => b.tgt || a.target;
  if (a.id === 'cqLong') {
    const L = B[0].L, u = tg(B[0]), R = L - 0.27, c = chest(u), G = chGround(u, d);
    const whirl = T => { const q = clamp((T - a.t0 - 0.22) / (R - a.t0 - 0.22), 0, 1); return chWhirl(chHand(a, T), d, 90 + 1440 * Math.pow(q, 1.55), lerp(CH_HANG, 68, smooth(q)), lerp(1, 0.24, smooth(clamp(q / 0.42, 0, 1)))); };
    if (T < R) return at(whirl(T), gy0, { sl: 1 });
    if (T < L) { const q = (T - R) / (L - R); return at(chFly(whirl(R), c, Math.pow(q, 0.9), 4), lerp(gy0, u.y, q), { sl: 3 }); }
    if (T < L + 0.13) return at(chFly(c, G, (T - L) / 0.13, 2), u.y, { f: false });
    return at(G, G.y, { lie: true, f: false, sl: 1 + 45 * smooth(clamp((T - L - 0.5) / 0.7, 0, 1)) });
  }
  if (a.id === 'cqWrap') {
    const A = B[0].L, M = B[1].L, cut = a.done && a.bi < a.blows.length, R = a.t0 + 1.0, W0 = R + 0.2, W1 = R + 0.58, D = chDrag(a, T), c = { x: D.x, y: D.y - D.up - 23 };
    const sw = T => { const q = clamp((T - a.t0 - 0.2) / 0.8, 0, 1); return chWhirl(chHand(a, T), d, 90 + 720 * Math.pow(q, 1.4), lerp(CH_HANG, 35, q), 0.92); }, wr = n => ({ c, rx: 8.5, ry: 3.4, n });
    if (T < R) return at(sw(T), gy0, { sl: 1 });
    if (T < W0) { const q = (T - R) / (W0 - R); return at(chFly(sw(R), chWhirl({ x: c.x, y: c.y + 6 }, d, 90, 40, 0.28), q, 3), lerp(gy0, D.y, q), { sl: 3 }); }
    if (T < W1) { const q = (T - W0) / (W1 - W0); return at(chWhirl({ x: c.x, y: c.y + lerp(6, -5, q) }, d, 90 + 900 * (1.35 * q - 0.35 * q * q), lerp(40, 9, q), 0.28), D.y, { sl: 3, coil: wr(3 * q) }); }
    const off = cut ? A : M - 0.24;
    if (T < off) return at({ x: c.x - d * 9, y: c.y - 1 }, D.y, { sl: T < A ? 2 : 1 + 15 * smooth(clamp((T - A) / 0.2, 0, 1)) * (1 - smooth(clamp((T - M + 0.5) / 0.2, 0, 1))), coil: wr(3) });
    if (!cut && T < M) { const q = (T - off) / (M - off), r = q < 0.82 ? lerp(9, 34, q / 0.82) : lerp(34, 7, (q - 0.82) / 0.18); return at(chWhirl(c, d, 360 - 900 * (1 - q), r, 0.3), D.y, { coil: wr(3 * (1 - q)) }); }
    const e0 = cut ? A : M, q = clamp((T - e0) / 0.42, 0, 1), p0 = { x: a.actor.x + d * 73, y: a.actor.y - 23 };
    return q < 1 ? at(chFly(p0, caught, q, 34), gy0, { sl: 12, coil: cut && q < 0.5 ? wr(3 * (1 - 2 * q)) : null }) : still(T - e0 - 0.42);
  }
  if (a.id === 'cqSkip') {
    const n = B.length, G = chGround(tg(E), d), gp = b => ({ x: tg(b).x - d * 24, y: tg(b).y + 1 }), cp = b => ({ x: tg(b).x - d * 5, y: tg(b).y - 33 }), R = B[0].L - 0.3;
    const sw = T => { const q = clamp((T - a.t0 - 0.2) / (R - a.t0 - 0.2), 0, 1); return chWhirl(chHand(a, T), d, 90 - 990 * Math.pow(q, 1.5), lerp(CH_HANG, 40, smooth(q)), 1); };
    if (T < R) return at(sw(T), gy0, { sl: 1 });
    if (T < B[0].L - 0.13) { const q = (T - R) / (B[0].L - 0.13 - R); return at(chFly(sw(R), gp(B[0]), q, 12), lerp(gy0, tg(B[0]).y, q), { sl: 3 }); }
    for (let i = 0; i < n; i++) {
      const b = B[i], L = b.L; if (T < L) return at(chFly(gp(b), cp(b), (T - L + 0.13) / 0.13), tg(b).y, { sl: 6 });
      const z = B[i + 1]; if (z && T < z.L - 0.13) { const q = (T - L) / (z.L - 0.13 - L); return at(chFly(cp(b), gp(z), q, 46), lerp(tg(b).y, tg(z).y, q), { sl: 16 }); }
    }
    const q = (T - E.L) / 0.42; if (q < 1) return at(chFly(cp(E), G, q, 62), tg(E).y, { sl: 12, f: q < 0.5 });
    return at(G, G.y, { lie: true, f: false, sl: 1 + 45 * smooth(clamp((T - E.L - 0.85) / 0.6, 0, 1)) });
  }
  // Every Knot
  const S = B.filter(b => b.def.part), C = chParty(a), flat = P => (P === 'Ne' || P === 'Ba' ? 0.3 : 0.95);
  const part = (b, T) => { const W = cqWhere(a, T), G = W.G, P = b.def.part, x = G.lean; return W.out(P === 'Ne' ? { x: G.headX + 8, y: G.headY + 22 } : P === 'El' ? G.elL : P === 'Ba' ? { x: x * 0.6 + 1, y: G.hipY - 9 } : P === 'Kn' ? G.front.K : { x: G.back.F.x, y: G.back.F.y - 3 }); };
  const wind = (b, T) => { const q = clamp((T - b.L + CH_SHOT + CH_WIND) / CH_WIND, 0, 1), c = part(b, T), k = flat(b.def.part); return Object.assign(chWhirl(c, d, 90 - 630 * (1 - Math.pow(q, 1.15)), q < 0.8 ? lerp(30, 12, q / 0.8) : lerp(12, 20, (q - 0.8) / 0.2), k), { coil: { c, rx: b.def.part === 'Ba' ? 13 : 7, ry: k < 0.5 ? 3 : 6, n: 1.75 * q } }); };
  for (let i = 0; i < S.length; i++) {
    const b = S[i], u = tg(b), w0 = b.L - CH_SHOT - CH_WIND;
    if (i === 0 && T < w0) { const q = clamp((T - a.t0 - 0.2) / (w0 - a.t0 - 0.3), 0, 1), o = chWhirl(chHand(a, T), d, 90 + 1170 * Math.pow(q, 1.2), lerp(CH_HANG, 31, smooth(q)), 0.95), k = smooth(clamp((T - w0 + 0.16) / 0.16, 0, 1)), e = wind(b, w0); return at({ x: lerp(o.x, e.x, k), y: lerp(o.y, e.y, k) }, gy0, { sl: 1, f: o.f }); }
    if (T < b.L - CH_SHOT && T >= w0) return at(wind(b, T), gy0);
    if (T >= b.L - CH_SHOT && T < b.L) { const q = (T - b.L + CH_SHOT) / CH_SHOT, p = wind(b, b.L - CH_SHOT); return at(chFly(p, chest(u), q, i % 2 ? 7 : -2), lerp(gy0, u.y, q), { sl: 3, coil: q < 0.4 ? Object.assign({}, p.coil, { n: 1.75 * (1 - q * 2.5) }) : null }); }
    // on past them, half way round the lot of them (the hoop it leaves: chHoop), and home onto the next
    const z = S[i + 1], t1 = z ? z.L - CH_SHOT - CH_WIND : b.L + 0.42; if (T < t1) {
      const q = (T - b.L) / (t1 - b.L), O = chHoop(a, i, u), k = q < 0.62 ? q / 0.62 : 1, h = O(0.62 * k), c = chest(u), j = clamp(q / 0.16, 0, 1), p = { x: lerp(c.x, h.x, j), y: lerp(c.y, h.y, j), f: h.f }; if (q < 0.62) return at(p, lerp(u.y, C.y, k), { sl: 8, f: p.f });
      const r = (q - 0.62) / 0.38, e = z ? wind(z, t1) : caught; return at(chFly(O(0.62), e, r * (1.2 - 0.2 * r), 12), lerp(C.y, gy0, r), { sl: 12 });
    }
  }
  return still(T - S[S.length - 1].L - 0.4);
}

// ---------------------------------------------------------------- the rope
// n links from A to B, L px long in all: it falls, lies on the floor (ga under one end, gb under the other), and can't stretch
function chRope(S, A, B, L, t, ga, gb) {
  const n = 22; if (!S.P || t < S.t - 1e-6 || t - S.t > 0.4) { S.P = Array.from({ length: n + 1 }, (_, i) => { const p = cqMix(A, B, i / n); return { x: p.x, y: p.y, u: p.x, v: p.y }; }); S.t = t - 2; S.A = A; S.B = B; S.L = L; }          // (new: two seconds to hang itself)
  const k = Math.min(240, Math.floor((t - S.t) * 120 + 1e-6)), P = S.P, A0 = S.A, B0 = S.B, L0 = S.L;
  for (let j = 1; j <= k; j++) {
    const q = j / k, a = cqMix(A0, A, q), b = cqMix(B0, B, q), l = Math.max(lerp(L0, L, q), Math.hypot(a.x - b.x, a.y - b.y)) / n;
    for (let i = 1; i < n; i++) { const p = P[i], x = p.x, y = p.y; p.x += (x - p.u) * 0.975; p.y += (y - p.v) * 0.975 + 0.075; p.u = x; p.v = y; }
    P[0].x = a.x; P[0].y = a.y; P[n].x = b.x; P[n].y = b.y;
    for (let m = 0; m < 14; m++) for (let i = 0; i < n; i++) { const p = P[i], r = P[i + 1], dx = r.x - p.x, dy = r.y - p.y, D = Math.hypot(dx, dy) || 0.001, e = (D - l) / D, w0 = i === 0 ? 0 : 0.5, w1 = i === n - 1 ? 0 : 0.5, s = w0 + w1 || 1; p.x += dx * e * w0 / s; p.y += dy * e * w0 / s; r.x -= dx * e * w1 / s; r.y -= dy * e * w1 / s; }
    for (let i = 1; i < n; i++) { const g = lerp(ga, gb, i / n); if (P[i].y > g) { P[i].y = g; P[i].u = lerp(P[i].u, P[i].x, 0.4); } }
  }
  if (k) { S.t += k / 120; S.A = A; S.B = B; S.L = L; } return P;
}
const CH_ROPE = ['#2e2416', '#5c4a2e', '#8e7850', '#c4ae80'];
// a rope through points, two px thick, its strands catching the light
function chLine(q, P) {
  let s = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)))); for (let j = 0; j < n; j++, s++) { const x = Math.round(lerp(a.x, b.x, j / n)), y = Math.round(lerp(a.y, b.y, j / n)), w = s % 4; q.fillStyle = CH_ROPE[0]; q.fillRect(x, y + 2, 1, 1); q.fillRect(x, y - 1, 1, 1); q.fillStyle = CH_ROPE[w < 1 ? 1 : w < 3 ? 2 : 3]; q.fillRect(x, y, 1, 1); q.fillStyle = CH_ROPE[w < 2 ? 2 : 1]; q.fillRect(x, y + 1, 1, 1); } }
}
// wound round something: n turns, one above another, the near half of each (or the far half)
function chCoil(q, C, near) {
  for (let k = 0; k < Math.ceil(C.n); k++) { const part = Math.min(1, C.n - k), P = [], y = C.c.y + (k - 1) * 5 + (k % 2); for (let i = 0; i <= 10; i++) { const g = i / 10; if (g > part * 1.2) break; const an = near ? Math.PI * g : Math.PI * (1 + g); P.push({ x: C.c.x + Math.cos(an) * C.rx, y: y + Math.sin(an) * C.ry }); } if (P.length > 1) chLine(q, P); }
}
// the weight, turned over as it goes
function chSprite(q, S, x, y, turn) {
  const k = Math.floor((((turn / D2R) % 360 + 360) % 360) / 15); S.spr = S.spr || {}; const st = S.spr[k] || (S.spr[k] = {});
  if (!st.done) { st.done = true; castRamps(CQ); prBegin(-14, -14, 14, 14); cqWeight({ x: 0, y: 0 }, CQ.R, 6.6, k * 15 * D2R); sprKeep(st, true, null, '#ffe6cc'); }
  const l = Light.at(x); sprDraw(q, st, Math.round(x), Math.round(y), { flip: false, shade: l.shade, rimL: l.rimL, rimR: l.rimR });
}
// the hole it lies in: broken road thrown up round a dark dent
function chPit(q, x, y, seed) {
  for (let i = -15; i <= 15; i++) { const f = i / 15, h = 4.4 * Math.sqrt(1 - f * f), X = Math.round(x + i); q.fillStyle = '#120b09'; q.fillRect(X, Math.round(y - h * 0.5), 1, Math.max(1, Math.round(h))); q.fillStyle = hash2(i, 1, seed) < 0.5 ? '#7c5c46' : '#5a4234'; q.fillRect(X, Math.round(y + h * 0.5), 1, 1 + Math.round(2 * hash2(i >> 1, 2, seed))); q.fillStyle = '#b08a68'; q.fillRect(X, Math.round(y + h * 0.5), 1, 1); }
  for (let i = 0; i < 7; i++) { const z = j => hash2(i, j, seed), s = i % 2 ? 1 : -1, w = 3 + 3 * z(1), h = 2 + 4 * z(2), X = x + s * (9 + 8 * z(3)), Y = y + (z(4) - 0.4) * 5; for (let j = 0; j < w; j++) { const g = Math.round(h * (1 - Math.abs(j / w - 0.5) * 1.4)); q.fillStyle = j < w / 2 ? '#8a6850' : '#4a352a'; q.fillRect(Math.round(X + s * j), Math.round(Y - g), 1, g + 1); } }
}
// what there is of it out in the world at time t, or null: { A his end of the rope, B the weight, a the move }
function chNow(v, t) {
  if (v.chT === t) return v.chN; v.chT = t; const u = v.u, a = View.F && View.F.act && View.F.act.actor === u ? View.F.act : null, M = u.mem || {}; let N = null;
  if (u.wpn === 2 && v.p && v.p.w === 2 && v.p.chOut) {
    const A = cqAt(v, cqRig(v.p).H);
    if (a) N = { A, B: chBall(a, cqClock(a, t)), a };
    else if (M.cqBall) N = { A, B: Object.assign(chGround(M.cqBall, View.dirOf(u)), { gy: M.cqBall.y + 3, lie: true, sl: 46, f: false }) };
  }
  return (v.chN = N);
}
// its tassel: a few links of blue silk off the end of the rope
function chTail(T, B, e, t) {
  const n = 8, g = Math.hypot(e.x - B.x, e.y - B.y) || 1, k = { x: B.x + (e.x - B.x) / g * 8, y: B.y + (e.y - B.y) / g * 8 };
  if (!T.P || t < T.t - 1e-6 || t - T.t > 0.4) { T.P = Array.from({ length: n }, (_, i) => ({ x: k.x + i * 1.6, y: k.y + i * 2, u: k.x + i * 1.6, v: k.y + i * 2 })); T.t = t - 2; T.k = k; }
  const m = Math.min(240, Math.floor((t - T.t) * 120 + 1e-6));
  for (let j = 1; j <= m; j++) {
    const K = cqMix(T.k, k, j / m); for (let i = 1; i < n; i++) { const p = T.P[i], x = p.x, y = p.y; p.x += (x - p.u) * 0.94; p.y += (y - p.v) * 0.94 + 0.05; p.u = x; p.v = y; } T.P[0].x = K.x; T.P[0].y = K.y;
    for (let h = 0; h < 4; h++) for (let i = 1; i < n; i++) { const p = T.P[i - 1], r = T.P[i], D = Math.hypot(r.x - p.x, r.y - p.y) || 1; r.x = p.x + (r.x - p.x) / D * 2.6; r.y = p.y + (r.y - p.y) / D * 2.6; } for (const p of T.P) if (p.y > B.gy + 1) p.y = B.gy + 1;
  }
  if (m) { T.t += m / 120; T.k = k; } return T.P;
}
// behind everybody (near false), or before them
function chDraw(q, v, t, near) {
  const N = chNow(v, t), S = v.chS || (v.chS = {}); if (!N) { S.lx = null; if (!near && v.cqGone && v.cqGone.w === 2) chGone(q, v, t); return; }
  const { A, B } = N, C = B.coil && B.coil.n > 0.05 ? B.coil : null, from = C ? { x: C.c.x, y: C.c.y } : A;
  if (S.ft !== t) {          // (once a frame: the rope, and how far over the weight has turned)
    S.P2 = chRope(S, from, B, Math.hypot(from.x - B.x, from.y - B.y) + B.sl, t, (C ? B.gy : v.y) + 1, B.gy + 1);
    if (S.lx != null && t > S.ft) S.turn = (S.turn || 0) + (B.lie ? 0 : (B.x - S.lx) * 0.05); S.lx = B.x; S.ft = t; S.T2 = chTail(S.T || (S.T = {}), B, S.P2[S.P2.length - 2], t);
  }
  if (C && near) { chLine(q, [A, { x: C.c.x, y: C.c.y }]); chCoil(q, C, true); }
  if (B.lie && !near) chPit(q, B.x, B.gy, Math.round(B.x));
  if (near !== !!B.f) return;
  chLine(q, S.P2); chSprite(q, S, B.x, B.lie ? B.y - 3 : B.y, S.turn || 0);
  if (B.lie) { q.fillStyle = '#8a6850'; for (let i = -8; i <= 8; i++) if (hash2(i, 3, 5) < 0.75) q.fillRect(Math.round(B.x + i), Math.round(B.gy + 2 - 2 * (1 - Math.abs(i) / 9)), 1, 3); }
  const R = CQ_R.blue, P = S.T2; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 3; j++) { const x = Math.round(lerp(P[i].x, P[i + 1].x, j / 3)), y = Math.round(lerp(P[i].y, P[i + 1].y, j / 3)); q.fillStyle = R[i % 3 === 2 ? 1 : 2]; q.fillRect(x - 1, y, i > 1 ? 3 : 2, 1); q.fillStyle = R[3]; q.fillRect(x - 1, y, 1, 1); }
}
// knocked out of his hand: the weight drops and rolls, and the rope comes down after it. Far out when he was hit (L.T), his jerk
// on the rope brings it skipping back over the road to his feet
function chGone(q, v, t) {
  const L = v.cqGone, s = t - L.t0, S = L.S || (L.S = {}), k = clamp(s / L.T, 0, 1), far = L.T > 0.5, n = far ? 3 : 1, gx = far ? k : easeOut(clamp(s / 0.7, 0, 1)), g = lerp(far ? L.by : L.y1 + 2, L.y1 + 2, gx);
  const hop = far ? 26 * (1 - 0.7 * Math.floor(k * n) / n) * Math.abs(Math.sin(k * n * Math.PI)) : 0, h = far ? g - 5 - hop : k < 1 ? lerp(L.by, g - 5, k * k) : g - 5, after = 7 * Math.max(0, Math.sin(clamp((s - L.T) / 0.24, 0, 1) * Math.PI)), B = { x: lerp(L.bx, L.x1, gx), y: h - after };
  const e = clamp(s / 0.5, 0, 1), A = { x: lerp(L.x0, L.x1 - L.d * 30, easeOut(e)), y: lerp(L.y0, L.y1 + 2, e * e) - 20 * e * (1 - e) };
  chLine(q, chRope(S, A, B, Math.max(72, Math.hypot(A.x - B.x, A.y - B.y) + 4), t, L.y1 + 2, g + 1)); chSprite(q, S, B.x, B.y, (B.x - L.bx) * 0.08);
}
FX_KINDS.chFront = (q, e, u, dt, t) => chDraw(q, e.v, t, true);
{ const b0 = ART.collector.drawBack; ART.collector.drawBack = function (q, v, t) { if (b0) b0.call(this, q, v, t); chDraw(q, v, t, false); }; }

// ---------------------------------------------------------------- on him, every frame
// taking it up off the road (a.cqPick, no other weapon to take)
const CQ_PULL2 = [[0, 'cqNone'], [0.26, 'cqLean'], [0.36, 'cqLean'], [0.52, 'chPickT', 'in'], [0.74, 'chPickF', 'out'], [1.0, 'idleH', 'in']];
const CQ_PULL2_CUES = [[0.3, cqSay('cqCloth')], [0.42, cqSay('cqRope')], [0.94, cqSay('cqRope')]];
{
  // (a move starts from how he stands with it, not from how he stands with the halberd)
  const k0 = ART.collector.keysOf; ART.collector.keysOf = function (a, K) {
    if (k0) K = k0.call(this, a, K); if (a.actor.wpn !== 2 || !CQ_PATH[a.id]) return K; const N = [{ t: -1e3, pose: a.cqYank ? 'idleHo' : 'idleH', in: 0.01, ease: 'lin' }].concat(K); N.move = K.move; return N;
  };
  const END = { cqLong: 1.43, cqSkip: 1.1, cqWrap: 1.0, cqKnots: 1.3 };
  const s0 = ART.collector.state; ART.collector.state = function (v, p, t, a) {
    s0.call(this, v, p, t, a); v.chT = null; const mine = p.w === 2 && v.u.wpn === 2, on = a && CQ_PATH[a.id] && a.blows.length && !(a.cqPick && t < a.cqPick.t0 + CQ_PICK);
    // the pull of the weight going round him: he leans away from it
    if (mine && on) { const T = cqClock(a, t), s = T - a.t0, E = END[a.id]; if (s > 0.2 && s < E) { const B = chBall(a, T), H = chHand(a, T), k = 0.9 * Math.sin((s - 0.2) / (E - 0.2) * Math.PI), x = clamp(View.dirOf(v.u) * (B.x - H.x) / 60, -1, 1); p.lean -= 4 * x * k; p.lHx += 3.5 * x * k; p.lHy += (B.f ? 1.5 : -1) * k; p.tw += 0.2 * x * k; } }
    p.chOut = mine && (on || (!a && v.u.mem && v.u.mem.cqBall)) ? 1 : 0;
  };
}
