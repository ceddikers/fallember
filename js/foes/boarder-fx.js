'use strict';
// THE BOARDER (area 5 act 1, plan 77), his effects and sounds.
Object.assign(SOUNDS, {
  // a rope with a man on it, taking the strain
  brdCreak(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.5; for (let i = 0; i < 7; i++) S.burst(t + L * (i / 7) + 0.012 * (i % 2), { dur: 0.018, f: 340 + 46 * i, q: 9, gain: 0.2 * g }); S.tone(t, L, { type: 'sawtooth', f0: 92, f1: 126, gain: 0.05 * g, attack: L * 0.4 }); },
  // all of him going by, louder and louder and then gone
  brdSwoop(S, t, o = {}) { const L = o.L || 0.8, g = o.g || 1; S.noise(t, L, { filter: 'bandpass', f0: 240, f1: 1500, q: 1.2, gain: 0.34 * g, attack: L * 0.86 }); S.noise(t + L * 0.55, L * 0.45, { filter: 'highpass', f0: 1200, f1: 3800, gain: 0.1 * g, attack: L * 0.4 }); },
  brdOut(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.5, { filter: 'bandpass', f0: 1300, f1: 260, q: 1.2, gain: 0.26 * g, attack: 0.02 }); },
  brdCut(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.16, f0: 2600 * k, f1: 900 * k, gain: 0.5 * g }); S.ring(t + 0.03, { f: 1960 * k, dur: 0.34, gain: 0.05 * g }); S.noise(t + 0.02, 0.06, { filter: 'highpass', f0: 4200, f1: 6400, gain: 0.18 * g, attack: 0.001 }); },
  brdTing(S, t, o = {}) { const k = o.k || 1; for (const [f, a] of [[2093, 0.13], [3136, 0.09], [4186, 0.05]]) S.ring(t, { f: f * k, dur: 0.7, gain: a }); },
  // bare feet
  brdFeet(S, t, o = {}) { const g = o.g || 1; for (const d of [0, 0.045]) { S.thump(t + d, { f0: 170, f1: 70, dur: 0.09, gain: 0.34 * g }); S.noise(t + d, 0.04, { filter: 'bandpass', f0: 1700, f1: 700, q: 1.4, gain: 0.24 * g, attack: 0.001 }); } },
  brdCatch(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.05, { filter: 'bandpass', f0: 1300, f1: 600, q: 1.4, gain: 0.4 * g, attack: 0.001 }); for (let i = 0; i < 4; i++) S.burst(t + 0.05 + i * 0.05, { dur: 0.02, f: 420 + 50 * i, q: 8, gain: 0.16 * g }); },
  // something that was tight isn't
  brdSnap(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 0.8, gain: 0.8 }); S.pluck(t + 0.01, { f: 196, gain: 0.3, dur: 0.4 }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 2600, f1: 500, q: 2, gain: 0.24, attack: 0.01 }); },
  brdFlap(S, t) { for (let i = 0; i < 5; i++) S.noise(t + i * 0.075, 0.05, { filter: 'bandpass', f0: 520 + 130 * (i % 2), f1: 300, q: 1.6, gain: 0.26, attack: 0.008 }); },
  brdDrips(S, t) { for (let i = 0; i < 5; i++) S.tone(t + [0, 0.17, 0.26, 0.5, 0.61][i], 0.05, { type: 'sine', f0: 900 + 260 * (i % 3), f1: 1700 + 200 * i, gain: 0.07, attack: 0.004 }); },
  // two notes, going down: evening
  brdHail(S, t, o = {}) { const k = o.k || 1; for (const [d, f, l] of [[0, 1318, 0.12], [0.15, 988, 0.26]]) S.tone(t + d, l, { type: 'sine', f0: f * k * 0.97, f1: f * k, gain: 0.13, attack: 0.02 }); },
});

// ---------------------------------------------------------------- its own shapes
const BRD_ST = ['#3c1408', '#a8481c', '#f0a040', '#ffe49c', '#ffffff'], BRD_SV = ['#14243c', '#3c6c94', '#8cc4d8', '#dcf8fc', '#ffffff'], BRD_RD = ['#48060c', '#a01820', '#f04834', '#ffa078', '#fff0d8'];
// one long cut that belongs to the swing: a wide, shallow curve, thick where it met somebody, the ends going up with him. a: tipped; up: it's the way back, and it climbs
FX_KINDS.brdSmile = (q, e, u, dt) => {
  const T = e.T, o = bxPop(dt, 0.05), f = bxFade(u, 0.45), R = e.R, d = e.dir, a = (e.a || 0) * d, c = Math.cos(a), s = Math.sin(a), k0 = 0.8 * smooth((u - 0.35) / 0.65), up = e.up ? 1 : 0, P = (x, y) => [e.x + d * (x * c) - y * s * d, e.y + x * s * d + y * c];
  for (let j = 0; j < 2; j++) { const pts = [], sh = j * R * 0.24; for (let i = 0; i <= 20; i++) { const z = i / 20; if (z < k0 || z > o) continue; const v = z * 2 - 1, x = v * R * (1.32 - j * 0.3), y = up ? R * (0.5 - 0.95 * Math.pow(z, 1.9)) + sh : R * (0.34 - 0.62 * v * v) - sh + R * 0.12 * z; pts.push([...P(x, y), Math.max(0.5, R * (j ? 0.045 : 0.16) * Math.pow(Math.sin(Math.PI * clamp(0.06 + z * 0.9, 0, 1)), 1.4) * (1 - 0.5 * u))]); } if (pts.length > 1) bxStroke(q, pts, j ? [T[1], T[2], T[2], T[3], T[3]] : T, f, e.seed + j, 1); }
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), z = h(1), [x, y] = P((z * 2 - 1) * R * 1.2 + 90 * dt * h(2), R * 0.1 - 50 * dt * h(3) + 130 * dt * dt); if (h(4) < u * 1.25 - 0.15) continue; fxPx(q, Math.round(x), Math.round(y), T[h(5) > 0.5 ? 4 : 3]); if (h(6) > 0.6) fxPx(q, Math.round(x) + 1, Math.round(y), T[3]); }
};
// from behind: one straight line in at the shoulder blades and out at the front, and what came off it
FX_KINDS.brdThru = (q, e, u, dt) => {
  const T = e.T, o = bxPop(dt, 0.04), f = bxFade(u, 0.36), R = e.R, d = e.dir; for (const [y0, l, w, b] of [[0, 1, 0.12, 0], [-0.3, 0.62, 0.05, 0.12], [0.26, 0.5, 0.045, 0.2]]) { const pts = []; for (let i = 0; i <= 10; i++) { const z = i / 10, x = R * (-0.95 + b + (2.1 - b) * l * z * o); pts.push([e.x + d * x, e.y + y0 * R + z * R * 0.06, Math.max(0.5, R * w * Math.pow(Math.sin(Math.PI * clamp(0.1 + z * 0.8, 0, 1)), 1.2))]); } bxStroke(q, pts, T, f, e.seed + y0 * 9, 1); }
  for (let i = 0; i < 6; i++) { const a = -0.8 + i * 0.32, g = 1 - Math.exp(-dt * 11), r0 = R * (0.5 + 0.5 * g), r1 = r0 + R * 0.3 * (1 - u); bxStroke(q, [[e.x + d * Math.cos(a) * r0, e.y + Math.sin(a) * r0 * 0.8, 1.6], [e.x + d * Math.cos(a) * r1, e.y + Math.sin(a) * r1 * 0.8, 0.5]], T, f, e.seed + i, 1); }
};
// straight down on somebody: a tall blade of light, bent over at the top, and the deck knocked about at the foot of it
FX_KINDS.brdChop = (q, e, u, dt) => {
  const T = e.T, o = bxPop(dt, 0.045), f = bxFade(u, 0.42), R = e.R, d = e.dir, k0 = 0.7 * smooth((u - 0.35) / 0.65), pts = [], Y = e.fy != null ? e.fy : e.y + 22; for (let i = 0; i <= 18; i++) { const z = i / 18; if (z < k0 || z > o) continue; const g = (-128 + 142 * z) * D2R; pts.push([e.x - d * R * 0.42 + d * Math.cos(g) * R * 0.86, e.y + R * 0.1 + Math.sin(g) * R * 1.0, Math.max(0.5, R * 0.17 * Math.pow(Math.sin(Math.PI * clamp(0.05 + z * 0.85, 0, 1)), 1.3) * (1 - 0.4 * u))]); } if (pts.length > 1) bxStroke(q, pts, T, f, e.seed, 1);
  for (let i = 0; i < 8; i++) { const h = j => hash2(i, j, e.seed), vx = (h(1) - 0.35) * 170 * d, y = -(70 + 120 * h(2)) * dt + 420 * dt * dt; if (y > 5 || h(3) < u - 0.2) continue; se5Px(q, e.x + d * R * 0.4 + vx * dt, Y + y, h(4) > 0.5 ? '#dc9c54' : '#ffe0ac', h(5) > 0.6 ? 4 : 2, 2); }
};
// the point goes in under a chain and comes out with it: a small bright cross and a thread
FX_KINDS.brdNick = (q, e, u, dt) => {
  const T = e.T, o = bxPop(dt, 0.04), f = bxFade(u, 0.36), R = e.R, d = e.dir, g = 1 - Math.exp(-dt * 10); for (const [a, l, w] of [[-78, 1, 0.09], [12, 0.8, 0.07], [102, 0.7, 0.07], [192, 0.62, 0.06]]) { const c = Math.cos(a * D2R) * d, s = Math.sin(a * D2R), r = R * 0.16 + R * 0.2 * g; bxStroke(q, [[e.x + c * r, e.y - 6 + s * r, R * w], [e.x + c * (r + R * l * 0.5 * o), e.y - 6 + s * (r + R * l * 0.5 * o), R * w * 0.7], [e.x + c * (r + R * l * o), e.y - 6 + s * (r + R * l * o), 0.5]], T, f, e.seed + a, 1); }
};
if (typeof EnPaint !== 'undefined') for (const k of ['brdSmile', 'brdThru', 'brdChop', 'brdNick']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);

// ---------------------------------------------------------------- the rope
function brdLine(q, A, B, sag = 0) { const L = Math.hypot(B.x - A.x, B.y - A.y), n = Math.ceil(L); if (n > 900) return; const nx = -(B.y - A.y) / (L || 1), ny = (B.x - A.x) / (L || 1), st = Math.abs(nx) > 0.6; for (let i = 0; i <= n; i++) { const k = i / n, b = sag * 4 * k * (1 - k), x = Math.round(lerp(A.x, B.x, k) + nx * b), y = Math.round(lerp(A.y, B.y, k) + ny * b), v = ((n - i) >> 1) % 3; if (y < -4) continue; if (st) { se5Px(q, x - 1, y, BRD_RP[v === 0 ? 1 : 0]); se5Px(q, x, y, BRD_RP[v === 0 ? 3 : v === 1 ? 2 : 1]); se5Px(q, x + 1, y, BRD_RP[v === 2 ? 2 : 0]); } else { se5Px(q, x, y - 1, BRD_RP[v === 0 ? 3 : 1]); se5Px(q, x, y, BRD_RP[v === 0 ? 2 : v === 1 ? 3 : 1]); se5Px(q, x, y + 1, BRD_RP[0]); } } }
const brdRope = v => sfkProp(v, '!rope', () => Math.min(v.y - 1, v.brdHeld ? 9e3 : v.u.y - 1), (q, t) => {
  if (v.brdEx == null || (!v.u.down && View.F && View.F.arrive && t < (View.F.arrive[v.u.id] ?? -9))) return; const A = { x: v.brdPx, y: Math.min(v.brdUp, -6) }, B = { x: v.brdEx, y: v.brdEy }; if (A.y > B.y - 8) return; const k = (-8 - v.brdUp) / Math.max(1, B.y - v.brdUp); if (v.brdUp < -8) { A.x = lerp(v.brdPx, B.x, clamp(k, 0, 1)); A.y = -8; } brdLine(q, A, B, v.brdHeld ? 0 : 4 * Math.sin(t * 2.4));
  // nobody on the end of it: it hangs in a loop, or it's been cut and it's all ends
  if (!v.brdHeld) { if (v.brdCut) for (const [dx, l] of [[-4, 6], [-1, 9], [2, 7], [4, 5]]) for (let i = 0; i < l; i++) se5Px(q, B.x + dx * i / l, B.y + i, BRD_RP[2 + (i + dx & 1)]); else for (let i = 0; i <= 26; i++) { const g = -Math.PI / 2 + i / 26 * TAU; se5Px(q, B.x + Math.cos(g) * 6, B.y + 11 + Math.sin(g) * 11, BRD_RP[1 + i % 3], 2, 2); } }
});
const brdStreak = (av, T, life = 0.34, wide = 0.75, hold = 0.15) => Fx.kind('clbStreak', { v: av, T: ['#ffffff', '#ffecc0', '#f0a040', '#a8481c'], t0: T - 0.02, life, wide, hold });
// a charm going from one place to another, end over end
function brdCharmFly(A, B, t0, t1, h) { sfkStand(t0, t1 - t0, () => 9e3, (q, s) => { const g = z => { const a = A(), b = B(); return [lerp(a.x, b.x, z), lerp(a.y, b.y, z) - h * 4 * z * (1 - z)]; }, k = clamp(s / (t1 - t0), 0, 1); for (let i = 7; i > 0; i--) { const z = k - i * 0.04; if (z < 0) continue; const [x, y] = g(z); se5Px(q, x, y, i < 3 ? '#ffd8ee' : '#e03c94', i < 4 ? 2 : 1, i < 4 ? 2 : 1); } const [x, y] = g(k); for (let j = -4; j <= 4; j++) { const w = Math.max(1, Math.round((4 - Math.abs(j) * 0.8) * (0.4 + 0.6 * Math.abs(Math.cos(s * 16))))); se5Px(q, x - w, y + j, j < -1 ? '#ffd8ee' : j < 2 ? '#ff7cc0' : '#a02070', w * 2, 1); } se5Px(q, x - 1, y - 6, '#f0bc4c', 2, 2); }); }

// ---------------------------------------------------------------- the moves
ART.boarder.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return; const rail = x => osRail(clamp(x, 0, 640)) - 1;
  if (id === 'brdUp') { at('s0', T0 + 0.2, q => { play('se5Splash', q, { g: 0.4, k: 1.4 }); se5Splash(u.x, rail(u.x), q, 0.7); }); at('s1', T0 + 0.5, q => { play('brdFeet', q, { g: 0.6 }); play('brdDrips', q + 0.05); }); at('s2', T0 + 1.14, q => { play('brdFlap', q); for (let i = 0; i < 2; i++) sfkStand(q, 0.7, () => av.y + 1, (g, s) => { for (let j = 0; j < 16; j++) { const h = k => hash2(j, k + i * 9, 7), d = 0.32 * h(1); if (s < d) continue; const z = s - d, c = av.brdHd || av; se5Px(g, c.x + (h(2) - 0.5) * 14 + (h(3) - 0.5) * 220 * z, c.y + 16 * h(4) - 60 * h(5) * z + 230 * z * z, h(4) > 0.5 ? '#e8fff6' : '#a0dcdc', h(5) > 0.7 ? 2 : 1, 1); } }); }); at('s3', T0 + S.grab, q => { play('brdCatch', q); play('brdCreak', q + 0.08, { g: 0.7 }); }); return; }
  const go = T0 + S.go; at('pl', T0 + 0.12, q => play('brdCreak', q, { L: Math.max(0.3, S.go - 0.2) })); if (id === 'brdIn') at('hi', T0 + 0.16, q => play('brdHail', q));
  const T1 = id === 'brdBehind' ? T0 + S.let - 0.1 : id === 'brdRide' ? T0 + S.on : B[0].L; at('go', go, q => play('brdSwoop', q, { L: Math.max(0.2, T1 - q) }));
  const cut = (i, k, big) => { X.pre(i, 0.075, 'c', (b, q) => { play('brdCut', q, { k, g: big ? 1.2 : 0.9 }); brdStreak(b.def.brdO ? brdOther(V) || av : av, q, 0.36, big ? 0.9 : 0.75, big ? 0.18 : 0.14); }); X.hit(i, (b, x, y, o) => { shake(t, big ? 8 : 4, big ? 0.24 : 0.16); if (big) { V.punch = { t0: t, amp: 0.05, x, y }; if (!o) light(x, y, 54, t, 0.2, 0.2, [255, 226, 160]); } }); };
  // off the rope and into the sea
  const off = i => { const b = B[i]; if (S.splash == null || !b || !b.grade) return; at('sn', b.L + 0.08, q => { play('brdFlap', q); play('brdSwoop', q, { L: 0.6, g: 0.7 }); }); };
  if (id === 'brdIn') { cut(0, 1, true); if (S.splash == null && B[0].grade) at('ou', B[0].L + 0.14, q => play('brdOut', q)); off(0); }
  if (id === 'brdHat') { X.pre(0, 0.06, 'c', (b, q) => { play('brdCut', q, { k: 1.5, g: 0.6 }); brdStreak(av, q, 0.3, 0.4, 0.1); }); X.hit(0, (b, x, y) => { shake(t, 3, 0.14); play('brdTing', b.L); }); off(0); if (a.brdGot != null) at('wr', B[0].L + 0.62, q => { play('brdTing', q, { k: 1.26 }); const c = av.brdHd || av; for (let i = 0; i < 4; i++) sfkStand(q + 0.05 * i, 0.26, () => 9e3, (g, s) => { const h = av.brdHd || c, r = 3 + 9 * Math.sin(Math.PI * s / 0.26), x = h.x + [-9, 8, -3, 11][i], y = h.y + [-6, -10, -14, 0][i]; se5Px(g, x - r / 2, y, '#ffffff', r, 1); se5Px(g, x, y - r / 2, '#ffd8ee', 1, r); }); }); }
  if (id === 'brdTwice') { cut(0, 1.1, false); if (B[0].grade) { at('ou', B[0].L + 0.1, q => play('brdOut', q, { g: 0.7 })); at('sw', T0 + S.top, q => play('brdSwoop', q, { L: S.T2 - S.top, g: 0.9 })); } cut(1, 0.86, true); if (S.splash == null && B[1].grade) at('o2', B[1].L + 0.1, q => play('brdOut', q)); off(1); }
  if (id === 'brdBehind') {
    at('le', T0 + S.let, q => { play('brdCatch', q, { g: 0.5 }); play('brdFlap', q + 0.04); }); at('la', T0 + S.land, q => { play('brdFeet', q, { g: 1.2 }); shake(q, 4, 0.16); Fx.dust({ x: av.x - 8, y: av.y + 1, dir: -1, n: 4, t0: q }); Fx.dust({ x: av.x + 8, y: av.y + 1, dir: 1, n: 4, t0: q }); }); cut(0, 1.3, false); cut(1, 0.72, true); if (B[1].grade && S.splash == null) { at('gb', T0 + S.grab, q => { play('brdCatch', q); play('brdOut', q + 0.05); }); } off(1);
  }
  if (id === 'brdRide') { const R = V.F.brdRd, fv = R && V.vis.find(v => v.u.id === R.id); at('le', T0 + S.let, q => play('brdFlap', q)); at('on', T0 + S.on, q => { play('brdFeet', q); play('swfLeap', q); play('se5Splash', q); const x = fv ? fv.x : av.x; se5Splash(x - 10, rail(x), q, 1.7, { dir: dir * 0.8 }); se5Splash(x + 18, rail(x), q + 0.04, 1); shake(q, 5, 0.2); if (fv) swfDrip(fv, q, q + 1); }); X.pre(0, 0.12, 'c', (b, q) => play('swfPoint', q)); X.hit(0, (b, x, y) => { shake(t, 6, 0.2); V.punch = { t0: t, amp: 0.04, x, y }; }); cut(1, 0.9, true); if (B[1].grade) at('of', T0 + S.e - 0.04, q => { play('se5Splash', q, { g: 0.8, k: 0.8 }); se5Splash(-8, 316, q, 1.8, { dir: 0.8 }); }); }
  if (id === 'brdSwap') { cut(0, 1.1, false); if (B[0].grade) at('s2', T0 + S.T2 - 0.5, q => play('brdSwoop', q, { L: 0.5 })); cut(1, 1, false); if (B[1].grade) { at('ha', T0 + S.T2 + 0.04, q => { play('brdFlap', q); play('brdHail', q + 0.3, { k: 1.12 }); }); at('s3', T0 + (S.T2 + S.T3) / 2, q => play('brdSwoop', q, { L: (S.T3 - S.T2) / 2 })); } cut(2, 0.8, true); }
};
const brdOther = V => { const S = V.F.brdSw; return S && V.vis.find(v => v.u.id === S.b); };
ART.boarder.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor), u = a.actor; if (!S || !v) return null; if (a.id === 'brdUp') return se5Bare(V, a, t, c, u.x - 230, u.x + 110, 1.6, { z: 1.6, up: 92, y: 262 }); const b = a.blows[a.done ? a.blows.length - 1 : Math.min(a.bi, a.blows.length - 1)], g = b.tgt || a.target, s = t - a.t0;
  if (s < S.go + 0.1) return se5Frame(V, a, t, c, g.x - 90, u.x + 110, { z: 1.16, up: 110, y: g.y - 6, ease: 4 }); const back = a.id === 'brdTwice' && a.bi > 0; return se5Frame(V, a, t, c, a.id === 'brdBehind' ? Math.min(g.x - 110, 130) : back ? g.x - 170 : g.x - 100, a.id === 'brdRide' ? Math.max(g.x + 150, Math.min(560, v.x + 60)) : Math.max(g.x + (back ? 170 : 130), Math.min(v.x + 60, 560)), { z: 1.42, up: 78, y: g.y - 6, ease: 6, stay: 0.4 });
};
{
  // they've heard him land. They look round
  SE5_POS.push((v, t, o) => { const F = View.F, a = F && (F.act || View.shownLast(t)); if (!a || a.id !== 'brdBehind' || !a.sf || a.sf.land == null || Settings.motion === 'reduced') return null; const s = t - a.t0, S = a.sf; if (s < S.land + 0.1 || s > S.T2 + (S.splash != null ? -0.02 : 0.5) || (v.react && t >= v.react.t0 && a.blows.every(b => b.tgt !== v.u || b.grade))) return null; return { x: o && o.x != null ? o.x : v.x, y: o && o.y != null ? o.y : v.y, up: (o && o.up) || 0, flip: true }; });
  const s0 = ART.boarder.state; ART.boarder.state = function (v, p, t, a) {
    const r = s0.call(this, v, p, t, a); brdRope(v); const F = View.F, A = a || (brdHelp(v.u) && F.act); if (v.alpha > 0 && A && p.bl > 0.5 && A.blows.some(b => t > b.L - 0.11 && t < b.L + 0.07 && !!b.def.brdO === !a)) clbTrail(v, t, v.brdMid, v.brdTip); else if (v.clbTr) v.clbTr.length = 0;
    // into the water, wherever it was that he went in
    if (v.brdW0 != null && v.brdW1 !== v.brdW0) { v.brdW1 = v.brdW0; const q = v.brdW0 + BRD_FALL * 0.86, x = v.x; Sfx.play('se5Splash', Math.max(0, q - t), { g: 0.9 }); se5Splash(x, osRail(clamp(x, 0, 640)) - 1, q, 1.6); Sfx.play('brdDrips', Math.max(0, v.brdW0 + 1.3 - t)); sfkStand(v.brdW0 + 1.02, 0.5, () => v.u.y - 2, (g, s) => { for (let i = 0; i < 10; i++) { const h = k => hash2(i, k, 3); se5Px(g, v.x + (h(1) - 0.5) * 40, osRail(clamp(v.x, 0, 640)) - 40 * h(2) * s + 110 * s * s, h(3) > 0.5 ? '#ffffff' : '#a0dcdc', h(4) > 0.6 ? 2 : 1, 1); } }); }
    return r;
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (!e.type || !e.type.startsWith('brd') || !e.unit) return r; const V = this, u = e.unit, v = V.of(u), t = e.t != null ? e.t : V.F.t; if (!v) return r;
    if (e.type === 'brdDrop') { if (e.why === 'rope') { v.brdCut = 1; Sfx.play('brdSnap', 0.02); V.num(u, null, 0, 'ROPE CUT', 'slow', t + 0.16); } else V.num(u, null, 0, 'IN THE WATER', 'slow', Math.max(t + 0.3, e.at + 0.3)); }
    if (e.type === 'brdGot') { const b = V.of(e.by); V.num(u, null, 0, 'CHARM TAKEN', 'slow', t + 0.2); if (b) { b.brdOnS = t + 0.6; b.brdGotT = t; } }
    if (e.type === 'brdBack') { const b = V.of(e.by), at = e.why === 'wet' && e.by.brdWet ? Math.max(t, e.by.brdWet.at - 0.3) : t; if (b) { const h = b.brdHd || { x: b.x, y: b.y - 60 }, c = { x: h.x, y: h.y }; brdCharmFly(() => c, () => ({ x: v.x, y: v.y - 26 }), at + 0.05, at + 0.72, 46); } Sfx.play('brdTing', Math.max(0, at - t) + 0.7); V.num(u, null, 0, 'CHARM BACK', 'slow', at + 0.72); }
    return r;
  };
}
if (typeof clbIcons === 'function') clbIcons(A => { A.brdWet = { pal: { a: '#d88854', b: '#e02c28', c: '#a0dcff', d: '#3464c0', e: '#ffffff' }, rows: ['..bbb..', '.bbbbb.', '..aaa..', 'a.aaa.a', 'ecceccc', 'cddcddc', 'ddddddd'] }; A.brdHas = { pal: { a: '#ecfcff', b: '#6088a0', c: '#e03c94', d: '#ffd8ee', e: '#f0bc4c' }, rows: ['a......', 'ba.....', '.ba.ee.', '..ba.e.', '...badc', '....cdc', '.....c.'] }; });

// ---------------------------------------------------------------- how he comes, and how he goes
// in from nowhere, right across in front of everybody, out over the other side, and back to where he meant to stop. A word with his sword
ARRIVE.boarder = { len: 2.7, there: false, keys: [[0, 'swA', 0], [0.3, 'fly', 0.2], [0.8, 'swA', 0.2], [1.5, 'fly', 0.3], [1.96, 'wv', 0.2], [2.36, 'wv', 0], [2.7, 'idle', 0.26]],
  at: (v, s) => { const x = v.u.x, y = v.u.y; if (s < 0.78) { const k = s / 0.78; return { dx: lerp(700, -90, k) - x, dy: 262 - y - 8 - 74 * Math.pow(2 * k - 1, 2) }; } const k = clamp((s - 0.78) / 1.1, 0, 1), e = 1 - Math.pow(1 - k, 2); return { dx: lerp(-90, x, e) - x, dy: (lerp(262, y, smooth(Math.min(1, e * 1.3))) - y) - lerp(60, 0, e) * Math.pow(2 * e - 1, 2) + 8 * Math.sin(Math.PI * e) }; },
  cues: [[0.02, () => Sfx.play('brdSwoop', 0, { L: 0.44, g: 1.1 })], [0.46, () => Sfx.play('brdOut', 0)], [0.72, () => Sfx.play('brdSwoop', 0, { L: 0.44, g: 0.7 })], [1.7, () => Sfx.play('brdCreak', 0, { L: 0.5 })], [1.98, () => Sfx.play('brdHail', 0)]] };
// the rope goes. He's left standing on the rail with nothing to hold on to, and he knows it; so he bows, and goes over backwards
FALL.boarder = { len: 2.9, lie: 0, at: (v, s) => { v.brdFl = s; return { dx: 0, dy: 0 }; }, keys: [[0, 'hurt', 0.05, 'out'], [0.26, 'let2', 0.14], [0.36, 'crh', 0.07, 'in'], [0.56, 'wbA', 0.16], [0.74, 'wbB', 0.16], [0.92, 'wbA', 0.16], [1.12, 'std', 0.16], [1.36, 'bow', 0.18], [1.6, 'bow', 0], [1.84, 'kn', 0.2, 'in'], [2.9, 'kn', 0]],
  cues: [[0.04, (V, v, t) => { if (v.u.brdWet) return; v.brdCut = 1; Sfx.play('brdSnap', 0); }], [0.35, (V, v) => v.u.brdWet || Sfx.play('brdFeet', 0)], [0.5, (V, v) => v.u.brdWet || Sfx.play('brdFlap', 0)], [0.84, (V, v) => v.u.brdWet || Sfx.play('brdFlap', 0)], [1.12, (V, v) => { if (v.u.brdWet) Sfx.play('brdDrips', 0); }], [1.66, (V, v) => v.u.brdWet || Sfx.play('brdHail', 0, { k: 0.84 })], [2.02, (V, v, t) => { if (v.u.brdWet) return; Sfx.play('se5Splash', 0); se5Splash(v.u.x + 10, osRail(v.u.x) - 1, t, 1.7); V.shake = { t0: t, amp: 3, dir: 0, len: 0.16 }; }]] };
ART.boarder.state0 = null;
{ const s1 = ART.boarder.state; ART.boarder.state = function (v, p, t, a) {
  const u = v.u; if (u.down && v.brdFl != null && !v.brdDn) { const wet = !!u.brdWet; v.brdDn = (w, q, T) => { const s = w.brdFl, rail = osRail(clamp(w.x, 0, 640)) - 1; q.rp = 0; q.lp = 0; w.shK = 0; if (wet) { const k = clamp((s - 0.7) / 0.9, 0, 1); for (const n in BRD_POSES.cl) if (typeof BRD_POSES.cl[n] === 'number' && !['tm', 'fl', 'piv', 'roll', 'hid'].includes(n)) q[n] = BRD_POSES.cl[n]; q.ey = 2; q.tip = 16; w.lift = rail - (u.y - 43) + 40 * k * k; w.clipY = rail; if (s > 1.7) { q.hid = 1; w.alpha = 0; } return; }
    const st = u.y - rail; w.lift = s < 0.34 ? -lerp(BRD_UP, st, clamp(s / 0.34, 0, 1) ** 2) : -st; if (s > 1.62) { const k = clamp((s - 1.62) / 0.44, 0, 1); q.roll = 105 * k * k; q.piv = 8; w.x += Math.round(26 * k); w.lift = -st + 78 * k * k * k; if (k > 0.35) w.clipY = rail; if (k >= 1) { q.hid = 1; w.alpha = 0; } } }; } if (!u.down) v.brdDn = null; return s1.apply(this, arguments);
}; }
