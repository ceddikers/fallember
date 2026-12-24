'use strict';
// THE SWARM, drawn (plan 46 section 4.3; rules and moves in swarm-moves.js, effects in swarm-fx.js).
//
// No body of its own: FLK_N bats, each flying after its own place in whatever shape the mind is holding. A shape is a list of
// limbs (a line of points with a thickness at each), the places are spread through the limbs, and every bat chases its place on a
// spring. So nothing is ever swapped for something else: it pours from one shape into the next, a finger that comes down drags
// its bats after it, and a blow that goes through it pushes the bats out of the way. The bats it has lost are gone for good.
//
// Places are kept forward of where it stands (x toward the party, y up is negative); the sprite follows v.x.

const FLK_N = 240;
// one bat, half of it drawn and mirrored: 1 its body, 2 the lit edge of a wing. Wings up, level, down, folded (falling or hanging)
const FLK_BATS = {
  big: [['2......', '12.....', '112..1.', '1112.11', '.111211', '..1.111', '.....11'], ['.....1.', '.2.2211', '2122111', '1111111', '1.11.11', '1..1..1'], ['.....1.', '...2211', '.221111', '2111111', '11.1.11', '1..1..1', '1......'], ['..1.', '..11', '.211', '2111', '2111', '.211', '..11', '...1']],
  small: [['2....', '12.1.', '11211', '.1111', '...11'], ['...1.', '22211', '11111', '1.1.1'], ['...1.', '.2211', '21111', '1.1.1', '1....'], ['.1.', '.11', '211', '211', '.11', '..1']],
};
const FLK_T = [['#0b0814', '#2c2142'], ['#0d0a17', '#4a3866'], ['#100c1c', '#7c62a0'], ['#151023', '#ae94cc']];          // far to near: the body, the wing's edge
const FLK_MASS = ['#0b0814', '#130e20', '#21193a'];
// each bat's pixels once: [dx, dy, lit] and the dark gap round it
const FLK_PX = (() => {
  const O = {};
  for (const k in FLK_BATS) O[k] = FLK_BATS[k].map(M => {
    const w = M[0].length, P = [], on = new Set(); M.forEach((r, j) => { for (let i = 0; i < w; i++) if (r[i] !== '.') for (const s of i === w - 1 ? [0] : [-1, 1]) { const x = s * (w - 1 - i), y = j - 3; P.push([x, y, r[i] === '2' ? 1 : 0]); on.add(x + ',' + y); } });
    const G = []; for (const [x, y] of P) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + a) + ',' + (y + b); if (!on.has(q)) { on.add(q); G.push([x + a, y + b]); } }
    return { P, G };
  });
  return O;
})();
// ragged dark patches, the far side of the crowd
const FLK_BLOB = [0, 1, 2, 3].map(s => { const L = []; for (let y = -5; y <= 5; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x / 6, y / 4.8) < 0.72 + 0.42 * hash2(x >> 1, y >> 1, s + 31) - 0.1) L.push([x, y]); return L; });
// what never changes about each bat
const FLK_B = Array.from({ length: FLK_N }, (_, i) => { const h = n => hash2(i, n, 46); return { small: h(1) < 0.42, ph: h(2) * 9, rate: 8 + 5 * h(3), seen: h(4), k: h(5), eye: h(6) < 0.6, jx: h(7) * TAU, jy: h(8) * TAU, jf: 1.2 + 1.6 * h(9), roll: (h(10) - 0.5) * 0.5, out: h(11), blob: Math.floor(h(12) * 4), mass: Math.floor(h(13) * 2.4), last: h(14) }; });

// ---------------------------------------------------------------- the shapes
const flkP = (...L) => L.map(([x, y]) => ({ x, y }));
// the places in a shape: which limb, how far along it, how far to the side; shared out by how big each limb is, and ordered across
// the shape so that a bat's neighbours in one shape are near it in the next
const FLK_PLACES = new Map();
function flkPlaces(key, S) {
  const id = key + ':' + S.length; let L = FLK_PLACES.get(id); if (L) return L;
  const A = S.map(([P, r, w]) => { let a = 0; for (let i = 0; i + 1 < P.length; i++) a += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y) * (r[i] + r[i + 1]); return (a + Math.PI * r[0] * r[0] * 0.6) * (w || 1); }), T = A.reduce((n, a) => n + a, 0);
  L = []; let acc = 0; for (let l = 0; l < S.length; l++) { const n0 = Math.round(acc / T * FLK_N); acc += A[l]; const n1 = Math.round(acc / T * FLK_N); for (let i = n0; i < n1; i++) { const j = i - n0, n = n1 - n0; L.push({ l, s: (j + 0.5) / n, u: (((j * 0.6180339) % 1) * 2 - 1) * 0.94 }); } }
  for (const q of L) { const o = flkSpot(S, q, 0); q.o = o.x + o.y * 0.35; } L.sort((a, b) => a.o - b.o); FLK_PLACES.set(id, L); return L;
}
const FLK_O = { x: 0, y: 0 };
function flkSpot(S, q, ds) {
  const [P, r] = S[q.l], n = P.length - 1; let s = q.s + ds; s -= Math.floor(s); if (n < 1) { const a = s * TAU, d = Math.sqrt(Math.abs(q.u)) * r[0]; FLK_O.x = P[0].x + Math.cos(a) * d; FLK_O.y = P[0].y + Math.sin(a) * d; return FLK_O; }
  const k = Math.min(n - 1, Math.floor(s * n)), f = s * n - k, a = P[k], b = P[k + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, R = lerp(r[k], r[k + 1], f), u = q.u * R, e = (k === 0 && f < 0.12 ? -(0.12 - f) / 0.12 : k === n - 1 && f > 0.88 ? (f - 0.88) / 0.12 : 0) * R * 0.55 * Math.sqrt(1 - q.u * q.u);
  FLK_O.x = a.x + dx * f - dy / d * u + dx / d * e; FLK_O.y = a.y + dy * f + dx / d * u + dy / d * e; return FLK_O;
}
const FLK_SH = {
  // at rest: a drift of them with a tail curling up behind and another trailing under
  cloud(o) {
    const t = o.t, w = (a, f, k) => a * Math.sin(t * f + k), c = o.sc, y = -44 + w(3, 0.9, 0) + o.gy, x = w(3, 0.55, 1) + o.gx, m = (a, b) => ({ x: x - a * c, y: y + b * c });
    return [[[m(3, 2), m(-10, 2)], [25 * c, 24 * c], 1.15], [[m(20, 4), m(38 + w(2, 1.1, 2), -6 + w(3, 0.8, 3)), m(48 + w(3, 1.1, 2.6), -22 + w(4, 0.8, 3.5)), m(42 + w(4, 1.1, 3.2), -38 + w(4, 0.8, 4)), m(28 + w(4, 1.1, 3.8), -44 + w(4, 0.8, 4.5))], [18 * c, 14 * c, 10.5 * c, 7 * c, 3 * c]], [[m(-12, 18), m(4, 27), m(28, 29 + w(2, 1, 1)), m(44, 24 + w(4, 1, 2))], [13 * c, 10 * c, 7 * c, 3 * c]]];
  },
  // the hand over the party: a wrist coming from high behind it, the palm over their heads, a finger for each of them
  hand(o) {
    const T = o.tips, mx = o.mid - 14, py = -132 + 3 * Math.sin(o.t * 2), S = [[flkP([mx - 118, py - 40], [mx - 86, py - 34], [mx - 54, py - 20], [mx - 26, py - 8]), [4, 8, 11, 15]], [flkP([mx - 18, py - 4], [mx + 12, py + 2]), [20, 17], 1.1]];
    T.forEach((q, i) => {
      const n = i - 1, kx = mx - 8 + n * 20, ky = py + 10 + 3 * n, up = Math.max(0, -q.f), dn = Math.max(0, q.f), tx = lerp(lerp(kx + n * 22 + 6, q.x, 0.45), q.x, dn) + 16 * up * (n || 0.4), ty = lerp(-74 + 5 * Math.abs(n) + 2 * Math.sin(o.t * 2.6 + i * 1.9), q.y - 8, dn) - 46 * up, bx = lerp(kx, tx, 0.42) + (n < 0 ? -10 : 10) * (1 - dn * 0.5), by = lerp(ky, ty, 0.3) - 8 - 20 * up;
      S.push([[{ x: kx, y: ky }, { x: bx, y: by }, { x: lerp(bx, tx, 0.6) + 2 * n, y: lerp(by, ty, 0.55) }, { x: tx, y: ty }], [10, 8.5, 7.5, 4.5], 3.2]);
    });
    S.push([flkP([mx + 18, py - 2], [mx + 44, py - 10], [mx + 62, py + 8], [mx + 64, py + 28]), [9, 7.5, 6, 3], 1.4]);
    S.push([flkP([mx - 32, py + 2], [mx - 52, py + 24], [mx - 54, py + 46], [mx - 44, py + 60]), [9, 8, 6.5, 3], 1.4]);
    // a claw at the end of every finger, pointing the way it bends
    S.teeth = S.slice(2).map(([P]) => { const a = P[P.length - 2], b = P[P.length - 1], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; return [{ x: b.x - ux, y: b.y - uy }, 12, 1, Math.atan2(-ux, uy) / D2R]; }); return S;
  },
  // closed, and kept
  fist(o) {
    const y = -50 + 2 * Math.sin(o.t * 1.6) + o.gy, x = o.gx + 4; const S = [[flkP([x - 50, y - 40], [x - 36, y - 26], [x - 20, y - 12]), [5, 9, 13]], [flkP([x - 10, y], [x + 8, y + 2]), [20, 19]]];
    for (let i = 0; i < 4; i++) S.push([flkP([x + 6, y - 15 + i * 11], [x + 23 - i, y - 14 + i * 11], [x + 24 - i, y - 8 + i * 11], [x + 11, y - 7 + i * 10.4]), [6.4, 6.6, 5.6, 4.6]]);
    S.push([flkP([x - 8, y + 17], [x + 8, y + 23], [x + 21, y + 17]), [8, 7, 5]]); return S;
  },
  // a long head with nothing behind it: the brow and upper jaw, the lower jaw, a row of teeth in each
  head(o) {
    const x = o.gx - 12, y = -50 + 2 * Math.sin(o.t * 1.7) + o.gy, turn = (px, py, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: x + px * c - py * s, y: y + px * s + py * c }; }, U = (px, py) => turn(px, py, -o.ju), L = (px, py) => turn(px, py, o.jl);
    const S = [[[turn(-34, -8, -o.ju * 0.4), turn(-18, -8, -o.ju * 0.5), U(-2, -12)], [5, 13, 17]], [[U(-2, -14), U(22, -15), U(44, -10), U(60, -5)], [15, 13, 10, 6]], [[L(-8, 8), L(16, 15), L(38, 13), L(54, 6)], [12, 10, 8, 5]], [[U(0, -26), U(-12, -38), U(-26, -44)], [8, 5, 2]], [[turn(-30, -2, 0), turn(-48, 6, 0), turn(-64, 4 + 5 * Math.sin(o.t * 3), 0)], [10, 6, 2]]];
    S.teeth = [[18, 8], [27, 11], [36, 12], [45, 11], [54, 8]].map(([a, n]) => [U(a, 4 - (a > 40 ? 3 : 0)), n, 1]).concat([[22, 7], [31, 9], [40, 10], [49, 8]].map(([a, n]) => [L(a, 5 + (a < 36 ? 2 : 0)), n, -1])); S.teeth.U = -o.ju; S.teeth.L = o.jl; S.eye = U(12, -19); return S;
  },
  wheel(o) { const R = o.R, P = [], r = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU; P.push({ x: o.gx + Math.cos(a) * R, y: o.gy + Math.sin(a) * R }); r.push(o.th); } const S = [[P, r, 2.2]];
    // arms flung out behind the turn, so the turning shows
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + (o.rot || 0), at = (d, b) => ({ x: o.gx + Math.cos(a - b) * d, y: o.gy + Math.sin(a - b) * d }); S.push([[at(R + 3, 0), at(R + 10, 0.28), at(R + 13, 0.62)], [5, 3.4, 1.4], 1.5]); } return S; },
  // it tries on whoever is standing opposite: a head of hair, a body, two legs, an arm with something long in it
  man(o) {
    const y = o.gy, x = o.gx, k = o.k, a = -2.4 * k + 0.45 * (1 - k), s = { x: x + 8, y: y - 47 }, h = { x: s.x + 17 * Math.cos(a), y: s.y + 17 * Math.sin(a) }, b = a - 0.15, w = 2 * Math.sin(o.t * 2.3);
    return [[[{ x: x + w, y: y - 70 }], [13], 1.2], [flkP([x + w - 4, y - 78], [x + w - 15, y - 86]), [8, 3]], [flkP([x, y - 54], [x - 1, y - 30]), [12, 9]], [flkP([x - 3, y - 28], [x - 10, y - 14], [x - 12, y - 2]), [7, 6, 5]], [flkP([x + 3, y - 28], [x + 10, y - 15], [x + 11, y - 2]), [7, 6, 5]], [[s, h], [6, 5]], [[h, { x: h.x + 46 * Math.cos(b), y: h.y + 46 * Math.sin(b) }], [4.5, 2], 1.4], [flkP([x - 8, y - 48], [x - 20, y - 38], [x - 30, y - 22 + w]), [6, 5, 3]]];
  },
  heap(o) { const x = o.gx; return [[flkP([x - 40, -4], [x - 18, -9], [x + 4, -12], [x + 26, -8], [x + 44, -4]), [4, 8, 11, 8, 4]]]; },
  // where the lamp is, for the ones that cover it
  lamp(o) { return [[[{ x: o.lx, y: o.ly }], [13]]]; },
};

// ---------------------------------------------------------------- the mind: which shape, where, how tight
// grip: how hard each bat pulls for its place. seen: the share of them drawn as bats and not just as dark. wob: how much they drift
function flkWant(v, p, t, a) {
  const u = v.u, F = View.F, dir = View.dirOf(u), fwd = (v.x - u.x) * dir, o = { t, sc: p.sc, gx: fwd + p.gx, gy: p.gy, ju: p.ju, jl: p.jl }, W = { grip: 8, seen: 0.36, wob: 3.6, flow: 0.02 }, X = x => (x - u.x) * dir, mine = a && a.actor === u, q = mine ? t - a.t0 : 0;
  const set = (key, shape, w) => Object.assign(W, w, { key, S: shape }); W.lane = 0;          // (lane: how far below its own floor line the one it rolls over stands)
  if (v.flkFall != null) {
    const f = t - v.flkFall; if (f < 1.15) { o.k = smooth(clamp((f - 0.55) / 0.4, 0, 1)); o.gy = 0; return set('man', FLK_SH.man(o), { grip: 13, seen: 0.5, lite: 0.6, wob: 3 + 4 * smooth(clamp((f - 0.9) / 0.25, 0, 1)), flow: 0 }); }
    W.leave = f - 1.15; return set('cloud', FLK_SH.cloud(o), { grip: 4, wob: 12, seen: 1 });
  }
  if (v.flkArr != null && t - v.flkArr < 2.3) { const s = t - v.flkArr; if (s < 0.6) W.hang = 1; else W.drop = s - 0.6; set('cloud', FLK_SH.cloud(o), { grip: 7, seen: s < 1.7 ? 1 : 0.5, wob: 4, lite: s < 1.7 ? 1.6 : 0 }); return W; }
  if (v.dazeT != null && t >= v.dazeT && !v.rise) return set('heap', FLK_SH.heap(o), { grip: 9, seen: 0.5, wob: 1, flow: 0, limp: 1 });
  if (u.flkLost && !mine || mine && a.flkBurst) return set('lost', FLK_SH.cloud(o), { grip: 3.2, seen: 1, wob: 30, lost: 1 });
  if (mine && a.id === 'flkHand' && q > 0.24 && t < a.blows[2].L + 0.52 && !a.cut) {
    const B = a.blows, xs = B.map(b => { const h = View.of(b.tgt || a.target); return { x: X(h ? h.u.x : 232), y: h ? h.u.y - u.y : 0 }; }), mid = (Math.min(...xs.map(h => h.x)) + Math.max(...xs.map(h => h.x))) / 2 - 6;
    // (they fly to where the finger is and get there 0.05 s behind it, so it comes down that much before the blow)
    const ord = [0, 1, 2].sort((i, j) => xs[i].x - xs[j].x || i - j), tips = ord.map((i, n) => {
      const L = B[i].L, s = t - L, same = xs.filter(h => Math.abs(h.x - xs[i].x) < 4).length, f = s < -0.5 ? 0 : s < -0.17 ? -smooth(clamp((s + 0.5) / 0.3, 0, 1)) : s < 0 ? lerp(-1, 1, Math.pow(clamp((s + 0.17) / 0.11, 0, 1), 1.6)) : s < 0.12 ? 1 : 1 - smooth(clamp((s - 0.12) / 0.26, 0, 1));
      return { x: xs[i].x + (same > 1 ? (n - 1) * 9 : 0), y: xs[i].y, f };
    });
    o.tips = tips; o.mid = mid; v.flkTips = tips; const hot = B.some(b => t > b.L - 0.6 && t < b.L + 0.3);
    return set('hand', FLK_SH.hand(o), { grip: hot ? 34 : lerp(5, 16, clamp((q - 0.24) / 0.9, 0, 1)), seen: 0.75, wob: 1.6, flow: 0.01, lite: 1 });
  }
  if (mine && a.id === 'flkHand' && q > 1) return set('fist', FLK_SH.fist(o), { grip: 9, seen: 0.5, wob: 1.4 });
  if (mine && a.id === 'flkJaw' && q > 0.28) return set('head', FLK_SH.head(o), { grip: q < 0.8 ? 11 : 32, seen: 0.5, wob: 1.2, flow: 0 });
  if (mine && a.id === 'flkWheel' && q > 0.28) {
    const b = a.blows[0], L0 = b.L - a.t0, L1 = a.blows[1].L - a.t0, h = View.of(b.tgt || a.target), tx = X(h ? h.u.x : 232), ty = h ? h.u.y - u.y : 0, wall = X(26), tight = smooth(clamp((q - 0.5) / 0.75, 0, 1)), G = L0 - 0.36;
    o.R = lerp(34, 27, tight); o.th = lerp(10, 7, tight); v.flkSpin = (v.flkSpinT != null ? (v.flkSpin || 0) + clamp(t - v.flkSpinT, 0, 0.05) * lerp(5, 19, tight) : 0); v.flkSpinT = t; o.rot = v.flkSpin;
    const dist = Math.abs(wall - tx), sp = Math.max(1, tx) / 0.36, E = L0 + dist / sp;
    W.lane = Math.max(0, ty); if (q < E) { const k = q < G ? 0 : (q - G) / 0.36, back = 16 * smooth(clamp((q - (G - 0.3)) / 0.24, 0, 1)) * (1 - clamp((q - G) / 0.06, 0, 1)), x = q < G ? -back : tx * k; o.gx = x; o.gy = lerp(-46, -37, tight) + ty * smooth(clamp(k * 1.6, 0, 1)) - 7 * bump(q, L0 + 0.03, 0.14); v.flkAt = { x, y: o.gy }; W.spin = o.rot / TAU; W.arms = 1; return set('wheel', FLK_SH.wheel(o), { grip: q < 0.7 ? 11 : 44, seen: 0.55, wob: 1, flow: 0 }); }
    // up the wall, and back past them
    W.burst = { s: q - E, x: wall, y: ty, back: q - (L1 - 0.42), tx, ty, home: q - (L1 + 0.1) }; return set('cloud', FLK_SH.cloud(o), { grip: q > L1 + 0.1 ? 7 : 13, seen: 1, wob: 4 });
  }
  if (u.flkHold && !mine) { const f = u.flkHold === 'flkFist'; return f ? set('fist', FLK_SH.fist(o), { grip: 10, seen: 0.5, wob: 1.6 }) : (o.ju = 4 + 3 * Math.sin(t * 1.3), o.jl = 5 + 4 * Math.sin(t * 1.3 + 0.4), set('head', FLK_SH.head(o), { grip: 11, seen: 0.5, wob: 1.4, flow: 0 })); }
  if (v.flkMan) { o.gy = -2; o.k = v.flkMan; return set('man', FLK_SH.man(o), { grip: 9, seen: 0.55, wob: 1.8, flow: 0, lite: 0.6 }); }
  return set('cloud', FLK_SH.cloud(o), { grip: mine ? 12 : 7 });
}
// one step of all of them, 60 a second
function flkFly(v, W, t, dt) {
  const M = v.flkM, u = v.u, F = View.F, dir = View.dirOf(u), PL = flkPlaces(W.key === 'lost' ? 'cloud' : W.key, W.S), X = x => (x - u.x) * dir, dark = F.flkDark && F.flkDark.by === u.id || W.lampGo, ring = u.flkRing && View.of(F.units.find(q => q.id === u.flkRing.id)), L = dark || W.lampGo ? flkLamp(t) : null, H = v.flkHole, floor = -2;
  const alive = Math.round(FLK_N * (0.5 + 0.5 * clamp(v.hpLag / u.hpMax, 0, 1))); let hr = 0; if (H) { const s = t - H.t0; hr = H.r * smooth(clamp(s / 0.07, 0, 1)) * (H.hold ? 1 : 1 - smooth(clamp((s - 0.16) / 0.4, 0, 1))); }
  for (let i = 0; i < FLK_N; i++) {
    const b = M[i], C = FLK_B[i]; let w = W.grip * (0.8 + 0.4 * C.out), wob = W.wob, tx, ty; b.fold = 0;
    if (C.last >= alive / FLK_N && !b.dead && u.hp < u.hpMax && v.flkFall == null) { b.dead = t; b.vy -= 40 * C.out; b.vx += (C.k - 0.5) * 120; }
    if (b.dead || b.fell) {          // knocked out of the air: down to the floor, and up again if it isn't finished
      const s = t - (b.dead || b.fell); if (b.y < floor - 4 * C.k) { b.vy += 620 * dt; b.vx *= 1 - 1.5 * dt; } else { b.y = floor - 4 * C.k; b.vy = 0; b.vx *= 0.7; } b.x += b.vx * dt; b.y += b.vy * dt; b.fold = 1; if (b.fell && s > 0.75 + 0.5 * C.k) { b.fell = 0; b.vy = -90; } continue;
    }
    const o = flkSpot(W.S, PL[i], W.arms && PL[i].l ? 0 : W.spin != null ? W.spin : W.flow * t * (C.out < 0.5 ? 1 : -1) * 2 * (0.5 + C.k)); tx = o.x; ty = o.y;
    if (W.lost) { const k = t * (0.7 + C.k) + C.jx; tx = (C.out - 0.5) * 150 + 30 * Math.cos(k * 1.3); ty = -58 + (C.k - 0.5) * 86 + 18 * Math.sin(k * 1.7); wob = 8; w = 4; }
    if (W.hang) { [tx, ty] = flkRoof(i, u, X); w = 60; wob = 0; b.fold = 2; }
    if (W.drop != null && W.drop < 1.3) { const go = flkGo(i); if (W.drop < go) { [tx, ty] = flkRoof(i, u, X); w = 60; wob = 0; b.fold = 2; } else if (W.drop < go + 0.24) { b.vy += 900 * dt; b.y += b.vy * dt; b.fold = 3; continue; } }
    if (W.leave != null) { if (C.last < 0.1) { const s = Math.max(0, W.leave - 0.5 - 1.4 * C.k); tx = 26 * Math.sin(t * 1.4 + C.jx) - 20; ty = s > 0 ? -380 : -70 - 30 * C.k; w = s > 0 ? 2.4 : 4; } else if (W.leave > 0.5 * C.k) { b.dead = t; b.vx += (C.k - 0.5) * 160; b.vy -= 70 * C.out; continue; } }
    if (W.burst) {
      const B = W.burst, hi = (C.out + C.roll + 0.25) / 1.5 + 0.1, dl = 0.34 * (0.55 * C.k + 0.45 * Math.abs(hi - 0.5) * 2); if (B.home > dl * 0.6) { w = 7; } else if (B.back > dl - 0.16) { const k = clamp((B.back - dl + 0.16) / 0.52, 0, 1.25); tx = lerp(B.x, B.tx - 34, k); const bow = Math.sin(Math.PI * Math.min(1, k)); tx += 26 * (C.k - 0.5) * (0.4 + bow); ty = B.ty - 34 - (hi - 0.5) * (30 + 46 * bow) - 10 * bow * Math.sin(C.jx); w = 30; wob = 2; } else { tx = B.x - 14 + 44 * C.k * (1 - C.out); ty = B.ty - 3 - 124 * Math.pow(C.out, 1.7) * smooth(clamp(B.s / 0.22, 0, 1)); w = 24; }
    }
    if (L && i % 5 < 2) { const k = (i * 0.6180339) % 1 * TAU + (v.flkLampT && t - v.flkLampT < 0.6 ? t * 6 : 0), d = 3 + 12 * Math.sqrt(C.k); tx = X(L.x) + Math.cos(k) * d; ty = L.y - u.y + Math.sin(k) * d * 0.95; w = 11; wob = 0.8; if (Math.hypot(b.x - tx, b.y - ty) < 9) { b.fold = C.k < 0.6 ? 2 : 0; w = 22; } b.lamp = 1; } else b.lamp = 0;
    if (ring && i % 2) { const k = t * 3.1 + i * 2.399, d = 46 + 9 * C.k; tx = X(ring.x) + Math.cos(k) * d; ty = ring.y - u.y + (ring.lift || 0) - 72 + Math.sin(k) * d * 0.3 + (C.out - 0.5) * 9; w = 20; wob = 1; b.ring = 1; } else b.ring = 0;
    if (wob) { const q = t * C.jf * (wob > 6 ? 1.4 : 2.1); tx += wob * Math.sin(q + C.jx); ty += wob * 0.8 * Math.sin(q * 1.27 + C.jy); }
    if (hr > 1 && !b.lamp && !b.ring) { const dx = tx - H.x, dy = ty - H.y, d = Math.hypot(dx, dy) || 1; if (d < hr) { const k = hr + 4 * C.k; tx = H.x + dx / d * k; ty = H.y + dy / d * k; w = Math.max(w, 30); } }
    const low = W.key === 'hand' && v.flkTips ? floor + Math.max(0, ...v.flkTips.map(q => q.y)) : floor + (W.lane || 0); if (ty > low) ty = low - 2 * C.k;          // (the hand's fingers reach whoever stands nearer than it does)
    if (w > 44) w = 44;          // (any harder and the spring overshoots for good)
    b.vx += ((tx - b.x) * w * w - b.vx * 2 * w * 0.86) * dt; b.vy += ((ty - b.y) * w * w - b.vy * 2 * w * 0.86) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.off = Math.hypot(tx - b.x, ty - b.y);
  }
}
const flkGo = i => 0.09 * Math.abs(i % 5 - 2.6) + 0.14 * hash2(i, 16, 46);          // (and when it lets go: the middle clumps first)
// where each one hangs: five clumps of them along the roof, longest in the middle
function flkRoof(i, u, X) { const C = FLK_B[i], g = i % 5, w = 22 + 8 * hash2(g, 1, 7), a = (C.k + C.out - 1) * 1.1, d = 1 - Math.abs(a); return [X(292 + g * 62 + a * w * 1.3), -u.y + 18 + (4 + (14 + 20 * hash2(g, 2, 7)) * d) * hash2(i, 15, 46)]; }
// the lamp on the field, or where one would hang
function flkLamp(t) { const A = typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM[Stage.field]; if (A && A.lamp) { const p = A.lamp(App.wall || t); return { x: p.x, y: p.y }; } const l = (Stage.lanterns || [])[0]; return l ? { x: l.x, y: l.y } : { x: 320, y: 92 }; }

// ---------------------------------------------------------------- its poses: only numbers the shapes ask for
const FLK_BASE = { adv: 0, gx: 0, gy: 0, sc: 1, ju: 4, jl: 5 }, flkPose = o => Object.assign({}, FLK_BASE, o);
const FLK_POSES = {
  idle: flkPose({}), flkRise: flkPose({ gy: -9, sc: 0.82 }), flkHand: flkPose({}), flkHandB: flkPose({}), flkFist: flkPose({}), flkHead: flkPose({}),
  flkJawGo: flkPose({ adv: 1, gx: -12, gy: -4, ju: 14, jl: 12 }), flkJawUp: flkPose({ adv: 1, gx: -10, gy: 4, ju: 52, jl: 22 }), flkJawTop: flkPose({ adv: 1, gx: 2, gy: 27, ju: -4, jl: 22 }), flkJawLow: flkPose({ adv: 1, gx: 0, gy: 18, ju: 22, jl: 22 }), flkJawBite: flkPose({ adv: 1, gx: 4, gy: 22, ju: 2, jl: -4 }),
  flkWheel: flkPose({}), flkWheelT: flkPose({}), flkWheelR: flkPose({}), flkSplash: flkPose({}), flkBack: flkPose({}), flkLamp: flkPose({ sc: 0.8 }),
};
ART.swarm = {
  rest: 'idle', hz: 60, facing: 'left', poses: FLK_POSES, mass: 0.9, noSwing: true, hitY: 42, hitX: 4, front: 16, tall: 92, face: { x: -6, y: -54, size: 46 },
  hurt: () => ({}),
  // Standing by: it drifts. Every so often it tries to look like whoever is opposite, and can't keep it up. Aimed at: there is
  // already a hole where the blow would go
  idle(p, t, id, c) {
    const v = c && c.flkV; if (!v) return; const T = (t + id * 3.7) % 13, calm = !v.u.flkHold && !v.u.flkLost && !View.F.flkDark && !(v.dazeT != null && t >= v.dazeT);
    v.flkMan = View.F.over === 'lost' ? smooth(clamp((t - (v.flkWonT || (v.flkWonT = t)) - 0.7) / 0.4, 0, 1)) || 0.01 : calm && !c.aimed && T > 8 && T < 10.4 ? 0.01 : v.flkCheer && t - v.flkCheer < 1.8 ? smooth(clamp((t - v.flkCheer - 0.6) / 0.35, 0, 1)) || 0.01 : 0;
    const H = v.flkHole; if (c.aimed && calm) { if (!H || !H.hold) v.flkHole = { t0: t, x: 4, y: -42, r: 15, hold: true }; } else if (H && H.hold) v.flkHole = { t0: t - 0.16, x: H.x, y: H.y, r: H.r };
  },
  state(v, p, t, a) {
    const W = flkWant(v, p, t, a && a.actor === v.u ? a : null), q = a && a.actor === v.u ? t - a.t0 : 0; if (a && a.actor === v.u && a.id === 'flkDark') { W.lampGo = q > 0.45; if (W.lampGo && !v.flkLampT) v.flkLampT = t; }
    const M = v.flkM; if (!M || t < v.flkAtT - 1e-6 || t - v.flkAtT > 0.6) {          // the first time, or after a jump in time: everyone in their place
      const PL = flkPlaces(W.key === 'lost' ? 'cloud' : W.key, W.S), N = v.flkM = M || FLK_B.map(() => ({})); N.forEach((b, i) => { const o = flkSpot(W.S, PL[i], W.spin || 0); Object.assign(b, { x: o.x, y: o.y, vx: 0, vy: 0, off: 0, fell: 0, dead: b.dead || 0 }); }); v.flkAtT = t; for (let i = 0; i < 20; i++) flkFly(v, W, t, 1 / 60);
    }
    // a blow that lands knocks a dozen of them out of the air and shoves the rest
    const h = v.hit; if (h && h !== v.flkHit && t >= h.t0) { v.flkHit = h; const x = 4 + (v.x - v.u.x) * View.dirOf(v.u), y = -42; let n = 5 + Math.round(clamp(h.amp, 0, 8)); for (let i = 0; i < FLK_N; i++) { const b = v.flkM[(i * 37) % FLK_N], d = Math.hypot(b.x - x, b.y - y); if (d < 46 && !b.dead) { b.vx -= 150 * (1 - d / 46); b.vy -= 60 * (hash2(i, 3, 5) - 0.4); if (n > 0 && d < 30 && !b.fell) { n--; b.fell = t; b.vy = -60 - 80 * hash2(i, 4, 5); b.vx = -70 * hash2(i, 5, 5) + 20; } } } }
    const n = Math.min(36, Math.floor((t - v.flkAtT) * 60 + 1e-6)); for (let i = 0; i < n; i++) flkFly(v, W, v.flkAtT + (i + 1) / 60, 1 / 60); v.flkAtT += n / 60;
    v.flkSeen = v.flkSeen == null ? W.seen : v.flkSeen + (W.seen - v.flkSeen) * Math.min(1, n * 0.08); v.flkW = W; v.flkForm = v.flkKey !== W.key ? 0 : Math.min(1, (v.flkForm || 0) + n / 50); v.flkKey = W.key; v.flkLite = (v.flkLite || 0) + ((W.lite || 0) - (v.flkLite || 0)) * Math.min(1, n * 0.06);
    p.flkM = v.flkM; p.flkT = t; p.clk = Math.round(t * 60);          // (clk: View only draws a fighter again when a number in its pose has moved by a quarter; they never stop moving)
    p.flkS = v.flkSeen; p.flkF = (v.x - v.u.x) * View.dirOf(v.u); p.flkV = v; v.flkP = p;
  },
  draw(p, st, o = {}) {
    let M = p.flkM, PS = null; const t = p.flkT || 0, fw = p.flkF || 0;
    if (!M) { const S = PS = FLK_SH.head({ t: 0, gx: 0, gy: 0, ju: 6, jl: 8 }), PL = flkPlaces('head', S); M = FLK_B.map((_, i) => { const q = flkSpot(S, PL[i], 0); return { x: q.x, y: q.y, vx: 0, vy: 0, off: 0 }; }); }          // (a picture of it, for the turn strip: the head)
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const gone = b => b.dead && t - b.dead > 1.5; for (const b of M) { if (gone(b)) continue; x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x); y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y); }
    if (x1 < x0) { x0 = x1 = 0; y0 = y1 = -40; } [x0, x1] = [fw - x1, fw - x0]; const c = (x0 + x1) / 2; x0 = Math.max(x0, c - 208); x1 = Math.min(x1, c + 208); y0 = Math.max(y0, -400);
    prBegin(x0 - 12, y0 - 10, x1 + 12, y1 + 10); const { col, id, SW, w, h, ox, oy } = PR, T = FLK_T.map(q => q.map(PK)), D = FLK_MASS.map(PK), K = PK('#040308'), E1 = PK('#ff2a1c'), E2 = PK('#ff9a78'), eyes = [], lite = p.flkV && p.flkV.flkLite || 0;
    prPart(); const n0 = PR.cur, put = (x, y, C) => { if (x >= 0 && y >= 0 && x < w && y < h) { const i = y * SW + x; col[i] = C; id[i] = n0; } }, seen = p.flkS == null ? 0.36 : p.flkS, lag = p.flkV && p.flkV.flkW && p.flkV.flkW.key === 'hand' && p.flkV.flkForm > 0.4 ? 34 : 11;
    let yt = 1e9, yb = -1e9; for (const b of M) if (!b.dead && !b.fell && !b.lamp && b.off < 20) { yt = Math.min(yt, b.y); yb = Math.max(yb, b.y); }
    for (let i = 0; i < FLK_N; i++) { const b = M[i], C = FLK_B[i]; if (b.dead || b.fell || b.ring || b.off > lag) continue; const X = Math.round(fw - b.x) - ox, Y = Math.round(b.y) - oy, Q = FLK_BLOB[C.blob], m = D[C.mass]; for (const [dx, dy] of Q) put(X + dx, Y + dy, m); }
    for (let i = 0; i < FLK_N; i++) {
      const b = M[i], C = FLK_B[i]; if (gone(b)) continue; const loose = b.off > lag || b.dead || b.fell || b.ring; if (!loose && C.seen > (b.lamp ? 0.8 : seen)) continue;
      if (b.dead && t - b.dead > 1 && (i + Math.floor(t * 20)) % 2) continue;          // (the ones it has lost, going)
      const f = b.fold === 3 || !b.fold && b.vy > 170 ? 0 : b.fold ? 3 : Math.floor((t * (C.rate + Math.min(6, Math.hypot(b.vx, b.vy) / 50)) + C.ph) % 3), small = C.small, A = FLK_PX[small ? 'small' : 'big'][f], X = Math.round(fw - b.x) - ox, Y = Math.round(b.y) - oy, up = 1 - clamp((b.y - yt) / (yb - yt || 1), 0, 1), n = clamp(Math.floor(up * 2.1 + C.k * 1.5 + (loose ? 0.6 : 0) + lite), 0, 3), q = T[n], s = b.fold === 2 ? -1 : 1, roll = f === 3 ? 0 : C.roll - clamp(b.vx / 500, -0.4, 0.4);
      for (const [dx, dy] of A.G) { const x = X + dx, y = Y + dy * s + Math.round(dx * roll); if (x >= 0 && y >= 0 && x < w && y < h && col[y * SW + x]) put(x, y, K); }
      for (const [dx, dy, l] of A.P) put(X + dx, Y + dy * s + Math.round(dx * roll), q[l]);
      if (C.eye && n > 0 && !b.dead && !b.fell) { const ey = Y + (f === 0 ? 1 : f === 3 ? -s : -1); put(X - 1, ey, E1); put(X + 1, ey, E2); eyes.push(b.x, b.y + (f === 0 ? 1 : -1)); }
    }
    // the head's teeth are the ones hanging with their wings shut, all in a row; and where it has an eye they all look out together
    const S = p.flkV && p.flkV.flkW && p.flkV.flkW.S.teeth ? p.flkV.flkW.S : PS;
    const Fm = PS ? 1 : p.flkV ? p.flkV.flkForm : 0; if (S && Fm > 0.5) {
      const G = smooth((Fm - 0.5) * 2), W1 = PK('#f4ecff'), W2 = PK('#cbb6e6'), W3 = PK('#7c62a0'); for (const [q, n, d, an] of S.teeth) { const a = (an != null ? an : d > 0 ? S.teeth.U : S.teeth.L) * D2R, L = n * G; for (let j = 0; j < L; j++) { const hw = Math.max(0, Math.round((1 - j / L) * 2.6)), lx = Math.sin(a) * j * -d, X = Math.round(fw - q.x - lx) - ox, Y = Math.round(q.y + d * j * Math.cos(a)) - oy; for (let k = -hw - 1; k <= hw + 1; k++) { const m = Math.abs(k) > hw; if (m && !(j < L - 2)) continue; put(X + k, Y, m ? K : j > L - 4 ? W1 : k < 0 ? W2 : W3); } } }
      const e = S.eye; if (e) { const X = Math.round(fw - e.x) - ox, Y = Math.round(e.y) - oy; for (let y = -4; y <= 4; y++) for (let x = -7; x <= 7; x++) { const m = Math.hypot(x / 7, (y + x * 0.28) / 3.6) / Math.max(0.1, G); if (m < 1.02) put(X + x, Y + y, m > 0.8 ? K : m > 0.5 ? E1 : m > 0.22 ? E2 : W1); } eyes.push(e.x - 2, e.y, e.x + 2, e.y, e.x, e.y + 1, e.x, e.y - 1); }
    }
    if (p.flkV) p.flkV.flkEyes = eyes;
    sprKeep(st, false, o.tint, '#d8c8f0');
  },
};
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.swarm = { slant: 0, line: '#0a0612', drop: '#2c1430', fill: ['#ffffff', '#e2ccff', '#ff9a78', '#ff3a24', '#5a1420'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'swarm') c.flkV = v; return c; };
}
