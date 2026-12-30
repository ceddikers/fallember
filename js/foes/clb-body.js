'use strict';
// SHARED PARTS OF THE CLIMB'S PEOPLE (area 3 act 1, plan 54): the Chain Warden, the Bead Counter, the Sweeper and the Roped Man stand on the same
// bones. Here: the bones, the plain body over them, chain, rope and locks, the easing in and out of "aimed at" and "dazed", and the small tools
// their effects files use. js/foes/clb-kit.js has the hides and masses. Every name starts with clb.

const CLB_T = ['.....1sSSs1.....', '...1223SS3221...', '..122334433221..', '..123344443321..', '.12334444443321.', '.12334444443321.', '.12334444443321.', '..123344443321..', '..123344443321..', '..123344443321..', '..aAAAAAAAAAAa..', '..aABAAAAAABAa..', '...12333333321..', '..123344443321..', '..123344443321..', '.1233443.344321.'];
const clbTorso = (m, edit = {}) => CLB_T.map((r, i) => (edit[i] || r).replace(/[1234aAB]/g, c => m[c] || c));
const clbHead = L => { const r = L.slice(); while (r.length < 19) r.unshift(''); return r.map(s => (s + '.'.repeat(24)).slice(0, 24)); };
const CLB_TM = { 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'q', A: 'r', B: 'R' };
const CLB_SKIN = ['#5a3424', '#b07c5c', '#e0b088', '#f4cca8'], CLB_PALE = ['#6a4a48', '#c8a090', '#f0d4c0', '#fff0e4'], CLB_DSKIN = ['#2c1610', '#6a4028', '#98643e', '#c8946a'];
// a person from their cloth, an accent and a skin: letters c C d D, q r R Q, a s S T
function clbPerson(o) {
  const c = o.cloth, r = o.red, sk = o.skin || CLB_SKIN, f = o.clothF || c.map(h => '#' + hexRGB(h).map(n => Math.round(n * 0.66).toString(16).padStart(2, '0')).join(''));
  return Object.assign({ hip: 17, sh: 11.6, thigh: 7.6, shin: 8, headUp: 29, arm: 11, pal: Object.assign({ a: sk[0], s: sk[1], S: sk[2], T: sk[3], e: '#0a0608', w: '#f4f2ec', c: c[0], C: c[1], d: c[2], D: c[3], q: r[0], r: r[1], R: r[2], Q: r[3] }, o.pal),
    ramps: Object.assign({ cloth: c, clothF: f, skin: sk, red: r, wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], iron: ['#0b0b10', '#24252f', '#4a4c5c', '#a4a8ba'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], chain: ['#101018', '#3a3c4a', '#787c90', '#d8dcec'] }, o.ramps) }, o.dims);
}
// the bones for a pose. K.arm: each half of an arm; K.step: how far a walking foot goes; p.go gait walking
function clbRig(K, p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1), S = K.step || 12;
  if (go > 0) { const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph), up = K.lift || 6; q.ff = lerp(p.ff, 1 + S * s, go); q.fb = lerp(p.fb, -1 - S * s, go); q.ffy = go * Math.max(0, c) * up; q.fby = go * Math.max(0, -c) * up; q.drop = p.drop + go * (K.bob || 2) * Math.abs(s); if (!K.handsStill) { q.rHx = p.rHx + go * 2 * s; q.lHx = p.lHx - go * 5 * s; } }
  const G = castRig(K, q), A = K.arm || 11, fit = (s, h) => { const D = Math.hypot(h.x - s.x, h.y - s.y), m = A * 2 - 0.6; return D > m ? clbMix(s, h, m / D) : h; }, el = (s, h) => clbMix(clbBend(s, h, A, A, -1), clbBend(s, h, A, A, 1), smooth(clamp((h.x - s.x + 5) / 10, 0, 1)));
  G.q = q; G.hand = fit(G.sR, G.hand); G.handL = fit(G.sL, G.handL); G.elR = el(G.sR, G.hand); G.elL = el(G.sL, G.handL); G.fitL = h => { G.handL = fit(G.sL, h); G.elL = el(G.sL, G.handL); }; G.fitR = h => { G.hand = fit(G.sR, h); G.elR = el(G.sR, G.hand); }; return G;
}
// the plain body: far arm, legs, a long skirt if any, torso, head, near arm. o's hooks draw what is theirs: back, heldL, mid, held, front
function clbBody(C, p, R, G, ch, o) {
  const t = o.thick || 1; if (o.back) o.back(); if (o.heldL) o.heldL();
  const armL = () => { castArm(G.sL, G.elL, G.handL, R[o.armF], R[o.handF || o.armF], 1.9 * t); if (o.sleeve) { prPart(); prCap(G.elL, clbMix(G.elL, G.handL, 0.88), 2.4, 3.2, R[o.armF]); } };
  if (!(p.lf > 0.5)) armL();
  for (const [L, W] of [[G.back, R[o.legF]], [G.front, R[o.leg]]]) { prPart(); prCap(L.H, L.K, 2.7 * t, 2.4 * t, W); prPart(); prCap(L.K, L.F, 2.3 * t, 1.8 * t, W); prPart(); prCap(clbOff(L.F, -0.6, 0), clbOff(L.F, 2.8, 0.3), 1.4 * t, 1.1, R[o.boot]); }
  if (o.skirt) { const h = { x: G.front.H.x * 0.5 + G.back.H.x * 0.5, y: G.hipY }, a = Math.min(G.front.F.x, G.back.F.x), b = Math.max(G.front.F.x, G.back.F.x), y = -2.5 - (G.air || 0), sw = o.swing || 0; prPart(); prPoly([clbOff(h, -4.4, -1), clbOff(h, 4.4, -1), clbOff(h, 6 + (b - h.x) * 0.55, (y - h.y) * 0.55), { x: b + 3.5 + sw, y }, { x: a - 3.5 + sw, y }, clbOff(h, -6 + (a - h.x) * 0.55, (y - h.y) * 0.55)], R[o.skirt]); prLine(clbOff(h, 0.5, 2), { x: (a + b) / 2 + 1 + sw, y: y - 0.5 }, R[o.skirt].d, true); prLine(clbOff(h, -2.5, 3), { x: a - 1 + sw, y: y - 0.5 }, R[o.skirt].d, true); prLine(clbOff(h, 3, 4), { x: b + sw, y: y - 2 }, R[o.skirt].l, true); }
  castTorso(C, G, C.torso, ch); if (o.mid) o.mid();
  prPart(); prArtRot(p.shut > 0.5 && C.headShut ? C.headShut : C.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  if (p.lf > 0.5) armL(); if (o.held) o.held();
  castArm(G.sR, G.elR, G.hand, R[o.arm], R[o.hand || o.arm], 2.1 * t);
  if (o.sleeve) { prPart(); prCap(G.elR, clbMix(G.elR, G.hand, 0.9), 2.5, 3.5, R[o.arm]); }
  if (o.front) o.front();
}
// evenly spaced points along a line of points; a smooth line through a few; one hanging between two
function clbAlong(P, step) { const out = [P[0]]; let d = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b.x - a.x, b.y - a.y); let k = step - d; while (k <= L) { out.push(clbMix(a, b, k / L)); k += step; } d = (d + L) % step; } return out; }
function clbSmooth(P, n = 4) { const g = i => P[clamp(i, 0, P.length - 1)], out = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push({ x: f('x'), y: f('y') }); } out.push(P[P.length - 1]); return out; }
const clbHang = (a, b, sag, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + sag * 4 * k * (1 - k) }; });
// chain: links seen flat and edge-on by turns
function clbChain(P, R, s = 1) {
  const Q = clbAlong(P, 4.1 * s);
  for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], m = clbMix(a, b, 0.5), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, p = clbOff(m, -ux * 2.1 * s, -uy * 2.1 * s), q = clbOff(m, ux * 2.1 * s, uy * 2.1 * s); prPart(); if (i % 2) prCap(p, q, 1.05 * s, 1.05 * s, R); else { prCap(p, q, 2 * s, 2 * s, R); prLine(clbOff(m, -ux * s, -uy * s), clbOff(m, ux * s, uy * s), R.d, true); } prDot(clbOff(m, -0.6, -1.2 * s), R.h); }
}
const CLB_HOLE = PK('#050407');
// a padlock. open 0..1: the shackle swung up off it
function clbLock(c, s, R, turn = 0, B = R, open = 0) {
  const u = castAt(c, turn), q = (x, y) => u(x * s, y * s), k = open * 3.4; prPart(); prChain([q(-3, 0 - k * 0.2), q(-3, -4 - k), q(0 + k * 0.3, -6.4 - k), q(3 + k * 0.6, -4 - k), q(3 + k, 0 - k * 1.4)], [1.1 * s, 1.1 * s, 1.1 * s, 1.1 * s, 1.1 * s], R);
  prPart(); prPoly([q(-5, -1), q(5, -1), q(5.6, 3), q(4.4, 8), q(-4.4, 8), q(-5.6, 3)], B, 0.85); prLine(q(-4, 0), q(3.6, 0), B.h, true); prLine(q(-4.4, 1), q(-3.6, 7), B.l, true);
  const h = q(0, 3), r = 1.1 * s; for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (Math.hypot(x, y) <= r + 0.2) prDot(clbOff(h, x, y), CLB_HOLE); prLine(h, q(0, 5.8), CLB_HOLE);
}
// rope: a thick line with its twist showing
function clbRope(P, w, R) { prPart(); prChain(P, P.map(() => w), R.rope); const Q = clbAlong(P, 2.6); for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * w, ny = (b.x - a.x) / L * w; prLine(clbOff(a, nx, ny), clbOff(b, -nx, -ny), R.rope[i % 2 ? 'd' : 'h'], true); } }
const clbCoil = (c, rx, ry, n, w, R, turn = 0) => { for (let i = 0; i < n; i++) { const u = castAt(clbOff(c, (hash2(i, 1, 3) - 0.5) * 2, i * 0.9), turn + (hash2(i, 2, 3) - 0.5) * 12); clbRope(Array.from({ length: 19 }, (_, k) => u(Math.cos(k / 18 * TAU) * (rx - i * 0.7), Math.sin(k / 18 * TAU) * (ry - i * 0.4))), w, R); } };
// a held stick: from k0 to k1 along ang
function clbStick(h, ang, k0, k1, r, W) { const u = castAt(h, ang); prPart(); prCap(u(k0), u(k1), r, r * 0.9, W); prLine(u(k0 + 1, -r * 0.5), u(k1 - 1, -r * 0.5), W.l, true); return u; }

// ---------------------------------------------------------------- things drawn on the stage with the bodies' own brush, each picture kept until it changes
const clbRamp = L => ({ d: PK(L[0]), m: PK(L[1]), l: PK(L[2]), h: PK(L[3]), sep: PK(L[0]), rgb: hexRGB(L[1]) });
const CLB_CHAIN = clbRamp(['#101018', '#3a3c4a', '#787c90', '#d8dcec']), CLB_GOLD = clbRamp(['#4e3208', '#a0701c', '#dca83c', '#ffe69c']), CLB_ROPE = { rope: clbRamp(['#3c240c', '#8c6028', '#cc9c4c', '#ffe4a0']) };
// paints a picture (paint() draws it about 0, 0 in stage directions) and lays it down at x, y. st: where it's kept, key: what it depends on
function clbStamp(q, st, key, box, paint, x, y, o = {}) { if (st.key !== key) { st.key = key; prBegin(box[0], box[1], box[2], box[3]); paint(); sprKeep(st, o.line !== false, null, o.rim || '#ffffff'); } const l = Light.at(x); sprDraw(q, st, Math.round(x), Math.round(y), Object.assign({ shade: l.shade, rimL: l.rimL, rimR: l.rimR }, o)); }
// a line of chain or rope through stage points P. Painted fresh each frame (it moves every frame)
function clbLine(q, st, P, paint, rim) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } x0 = Math.floor(Math.max(-60, x0)); y0 = Math.floor(Math.max(-80, y0)); x1 = Math.min(720, x1); y1 = Math.min(420, y1); if (x1 - x0 < 1 && y1 - y0 < 1) return; prBegin(-6, -6, Math.ceil(x1 - x0) + 6, Math.ceil(y1 - y0) + 6); paint(P.map(p => ({ x: p.x - x0, y: p.y - y0 }))); sprKeep(st, true, null, rim || '#ffffff'); const l = Light.at((x0 + x1) / 2); sprDraw(q, st, x0, y0, { shade: l.shade, rimL: l.rimL, rimR: l.rimR }); }

// ---------------------------------------------------------------- a standing body's own clock: how far it is into being aimed at, dazed, or wanting something
function clbMind(v, t, c, want) {
  const dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0, A = v ? v.clbW || (v.clbW = { k: 0, a: 0, t }) : { k: 0, a: 0, t }, dt = clamp(t - A.t, 0, 0.1);
  A.t = t; A.k = clamp(A.k + (want ? dt : -dt) / 0.35, 0, 1); A.a = clamp(A.a + (c && c.aimed ? dt : -dt) / 0.18, 0, 1); return { dz, aim: smooth(A.a) * (1 - dz), want: smooth(A.k) * (1 - dz) };
}
const clbMixIn = (p, P, k, keys) => { if (k > 0) for (const n of keys) if (n in P) p[n] = lerp(p[n], P[n], k); };
const CLB_STAND = ['drop', 'lean', 'tip', 'ff', 'fb', 'rHx', 'rHy', 'lHx', 'lHy', 'wa', 'wb'];
// a point of the body (facing the party, from the feet) on the stage
const clbWorld = v => { const d = View.dirOf(v.u) * (v.flip ? 1 : -1); return q => ({ x: v.x + d * q.x, y: v.y + (v.lift || 0) + q.y }); };
// where a striking edge has just been, for the streak behind it: a and b its two ends
function clbTrail(v, t, a, b) { const L = v.clbTr || (v.clbTr = []); L.push({ t, a, b, f: v.flip }); while (L.length && (L[0].t < t - 0.25 || L[0].t > t)) L.shift(); }
// the streak: e.v whose, e.T its tones light to dark, e.wide how much of the edge shows (1: all of it)
FX_KINDS.clbStreak = (q, e, u, dt, t) => {
  // a crescent: a bright edge where the weapon's end went, thinning inward and back along its path, streaked the way it moved
  const L = e.v.clbTr; if (!L || L.length < 2) return; const life = e.hold || 0.13, N = e.T.length - 1;
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1], b = L[i], age1 = (t - b.t) / life, age0 = Math.min(1, (t - a.t) / life), far = Math.hypot(b.b.x - a.b.x, b.b.y - a.b.y); if (age1 > 1 || age1 < 0 || b.t < e.t0 || a.f !== b.f || far < 2.2) continue;
    const n = Math.ceil(far * 1.2); for (let j = 0; j < n; j++) {
      const k = j / n, age = lerp(age0, age1, k), A = clbMix(a.a, b.a, k), B = clbMix(a.b, b.b, k), len = Math.hypot(A.x - B.x, A.y - B.y), wd = len * (e.wide || 0.6) * Math.pow(1 - age, 0.8) * Math.min(1, 0.4 + age * 3); if (len < 1) continue;
      for (let d = 0; d <= wd; d++) {
        const z = d / Math.max(1, wd), x = Math.round(B.x + (A.x - B.x) * d / len), y = Math.round(B.y + (A.y - B.y) * d / len), streak = hash2(d, e.T.length, 5);
        if (z > 0.35 && bayer(x, y) < (z - 0.35) * 0.95 + (streak < 0.35 ? 0.3 : 0)) continue; if (age > 0.55 && bayer(x, y) < (age - 0.55) * 1.9) continue;
        const c = z * 0.75 + age * 0.55 + (streak - 0.5) * 0.18; fxPx(q, x, y, e.T[d < 1.5 && age < 0.7 ? 0 : clamp(Math.round(c * N), 0, N)]);
      }
    }
  }
};
// the little tools of an effects file: clbDo(V, a, t, due, dir)
function clbDo(V, a, t, due, dir) {
  const av = V.of(a.actor), u = a.actor, T0 = a.t0, X = { av, u, T0 };
  // Three ways an effect got lost, all cured here (2026-12-30): two things asked for at one blow (only the first came), a name a move had used itself ('h0' for a wind-up: the blow named h0 came to nothing),
  // and what's asked for in code that runs for one frame, for a moment later. The Arena's fights (kinds that start with ar) are left as they were approved
  const old = /^ar[A-Z]/.test(u.kind), N = a.clbNow || (a.clbNow = { t, was: -1e9, late: new Map() }), got = {}; if (N.t !== t) { N.was = N.t; N.t = t; }
  X.live = i => !(a.done && i >= a.bi); X.play = (n, T, o) => Sfx.play(n, Math.max(0, T - N.t), o); X.sd = i => (Math.floor(T0 * 17) + i) & 63; X.tv = b => V.of(b.tgt || a.target); X.out = b => b.key === 'dodge' && b.grade && b.grade !== 'miss';
  X.shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }; X.light = (x, y, r, T, A, life, col) => V.lights.push({ x, y, r, col: col || [255, 170, 80], a: A, t0: T, life });
  X.at = (k, T, fn) => { if (due(k, T)) fn(T); else if (!old && T > t + 0.06) { const e = N.late.get(k); if (e) { e.n++; e.last = t; } else N.late.set(k, { T, fn, n: 1, last: t }); } };
  // (asked for once, and not again in the whole frame after it: nobody else is going to do it)
  if (N.late.size) for (const [k, e] of [...N.late]) if (e.n === 1 && e.last < N.was && t + 0.06 >= e.T) { N.late.delete(k); if (due(k, e.T)) e.fn(e.T); }
  // as blow i lands: fn(b, x, y, dodged, v); x, y about where it lands on them
  X.hit = (i, fn, up = 22) => { const b = a.blows[i]; if (!b || !b.grade || !X.live(i)) return; if (due(old ? 'h' + i : 'hit~' + i, b.L)) got[i] = 1; else if (old || !got[i]) return; const v = X.tv(b); if (!v) return; const o = X.out(b); fn(b, v.u.x - dir * (o ? 20 : 5), v.u.y - (o ? 8 : up), o, v); };
  // before blow i lands, s seconds ahead of it
  X.pre = (i, s, k, fn) => { const b = a.blows[i]; if (b && X.live(i) && due(old ? k + i : 'pre~' + k + i, b.L - s)) fn(b, b.L - s, X.tv(b)); };
  X.run = (n = 6, T = 0.14) => { if (due('run', T0 + T)) Fx.dust({ x: u.x - dir * 8, y: u.y, dir: -dir, n, t0: T0 + T }); };
  return X;
}
const clbIcons = fn => { if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof STATUS_ART !== 'undefined') fn(STATUS_ART); }); };
