'use strict';
// THE CANTOR, drawn: his body, effects, sounds, entrance and fall (moves: cantor-moves.js). The look picked 2026-12-20 (A, the Choir Robe:
// docs/look/foes/area3act3/5-cantor.png): a long pale robe, a gold stole, gold beads in long braids, and a hand bell with embers in its mouth.
//
// Pose channels over cast.js's (x+ toward the party):
//   rHx rHy  the hand with the bell   ba  which way the bell's mouth points (84 down, 0 ahead, minus up)   lit  how bright its mouth burns
//   br  how far his braids float out behind (0 hanging, 1 straight back)   two  the far hand is on the bell too

const CTR_W = WNDR(['#2c2848', '#6c6890', '#b8b4cc', '#f8f4ff']), CTR_G = WND_GOLD, CTR_D = WNDR(['#0c0a14', '#221c30', '#40344e', '#786488']), CTR_B = WNDR(['#08060c', '#1c1626', '#3c3048', '#6c587c']);
const CTR_H = ['......JJJJJJ.....', '....JJWVWVWWJJ...', '...JWVXVWVWVWWJ..', '..JWVXVWVWWVWVWJ.', '..JVXVWVWVJGGGGG.', '..JWVWVWJsSSSSSS.', '..JVWVWJsSSSSSSS.', '..JWVWJssJJSSSJJ.', '..JVWVJasSSSSTTS.', '...JWJ.asSSSSTS..', '....J...asSSSS...', '.........aSs.....', '.........aSs.....'];
const CTR_PAL = { a: '#1c0e0c', s: '#4c2c20', S: '#7c4c34', T: '#b07850', J: '#08060c', W: '#1c1626', V: '#3c3048', X: '#6c587c', G: '#ffd868' };
const CTR_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 3, fb: -4, rHx: 16, rHy: -33, lHx: 17, lHy: -28, ba: 84, lit: 0, br: 0, two: 0 })), P = { idle: b({}) }; P.home = P.idle;
  P.ctWalk = b({ adv: 0.96, go: 1, lean: 5, tip: 2, rHx: 12, rHy: -31, ba: 96, br: 0.3 }); P.ctHome = b({ adv: 0, go: 1, lean: -2, rHx: 13, rHy: -31, br: 0.1 });
  // ---- Ring Back: he bows over the bell to wake it, and then he's all the way up and so is it
  P.ctBow = b({ drop: 4, lean: 9, tip: 26, rHx: 17, rHy: -25, lHx: 22, lHy: -22, ba: 70, two: 1, lit: 0.4 }); P.ctBowB = b({ drop: 7, lean: 12, tip: 34, rHy: -21, lHy: -17, ba: 60, lit: 0.8, br: 0.2 }, P.ctBow);
  P.ctRise = b({ ff: 6, fb: -8, lean: -4, tip: -18, rHx: 8, rHy: -74, lHx: 20, lHy: -30, ba: -110, lit: 0.8, br: 0.7 }); P.ctRingA = b({ lean: -8, tip: -24, rHx: 2, rHy: -75, ba: -140, br: 0.8 }, P.ctRise);
  P.ctRing = b({ ff: 10, fb: -10, lean: 1, tip: -16, rHx: 20, rHy: -71, lHx: 23, lHy: -34, ba: -24, lit: 1, br: 1 }, P.ctRise); P.ctRingF = b({ rHx: 22, rHy: -66, ba: -6, lean: 4, br: 1 }, P.ctRing);
  // ---- Low Note: both hands, wound back by the hip, and through
  P.ctBoth = b({ ff: 5, fb: -8, drop: 3, lean: -3, tip: 4, rHx: 8, rHy: -31, lHx: 11, lHy: -27, ba: 70, two: 1 }); P.ctBothB = b({ ff: 2, fb: -13, drop: 8, lean: -11, tip: 8, rHx: -13, rHy: -24, lHx: -8, lHy: -21, ba: 150, lit: 0.5, two: 1 }, P.ctBoth);
  P.ctLow = b({ ff: 14, fb: -12, drop: 7, lean: 9, tip: 4, rHx: 25, rHy: -31, lHx: 22, lHy: -26, ba: 4, lit: 1, br: 0.9, two: 1 }); P.ctLowF = b({ rHx: 27, rHy: -35, lHy: -30, ba: -14, lean: 11, br: 1 }, P.ctLow);
  // ---- Carry: a flick of the wrist out of the side, and one back across
  P.ctSide = b({ ff: 5, fb: -7, lean: -2, tip: 6, rHx: 5, rHy: -42, lHx: 18, lHy: -26, ba: 110 }); P.ctSideB = b({ lean: -7, rHx: -5, rHy: -47, ba: -160, lit: 0.5, drop: 2 }, P.ctSide);
  P.ctFlick = b({ ff: 10, fb: -9, drop: 3, lean: 6, tip: 4, rHx: 25, rHy: -44, lHx: 4, lHy: -26, ba: -6, lit: 1, br: 0.5 }); P.ctFlickF = b({ rHx: 26, rHy: -38, ba: 24, lit: 0.5 }, P.ctFlick); P.ctFlickB = b({ ff: 11, lean: 9, drop: 5, rHx: 25, rHy: -27, ba: -40, lit: 1, br: 0.6 }, P.ctFlick); P.ctFlickBF = b({ rHx: 25, rHy: -36, ba: -60, lit: 0.4 }, P.ctFlickB);
  // ---- Stand Up Again
  P.ctLowHand = b({ adv: 1, ff: 7, fb: -11, drop: 9, lean: -3, tip: 10, rHx: -10, rHy: -16, lHx: 18, lHy: -30, ba: 140 }); P.ctUp = b({ adv: 1, ff: 13, fb: -10, drop: 1, lean: 6, tip: -8, rHx: 27, rHy: -35, lHx: -7, lHy: -30, ba: -34, lit: 1, br: 0.6 }); P.ctUpF = b({ lean: 2, tip: -14, rHx: 19, rHy: -62, ba: -80, br: 0.2 }, P.ctUp);
  P.ctOver = b({ adv: 1, ff: 8, fb: -10, lean: -7, tip: -12, rHx: -4, rHy: -72, lHx: 12, lHy: -36, ba: -140, lit: 0.6, br: 0.5 }); P.ctDown = b({ adv: 1, ff: 17, fb: -12, drop: 8, lean: 14, tip: 14, rHx: 30, rHy: -32, lHx: -4, lHy: -32, ba: 32, lit: 1, br: 1 }); P.ctDownF = b({ drop: 10, rHx: 27, rHy: -20, ba: 78, lean: 16, br: 0.5 }, P.ctDown);
  P.guard = b({ ff: 5, fb: -8, drop: 3, lean: -5, tip: 4, rHx: 15, rHy: -40, lHx: 13, lHy: -33, ba: 60 }); P.daze = b({ ff: 7, fb: -8, drop: 7, lean: 8, tip: 30, rHx: 8, rHy: -15, lHx: 12, lHy: -15, ba: 100 });
  P.flHit = b({ lean: -12, tip: -26, rHx: -8, rHy: -46, lHx: 12, lHy: -50, ba: -100, br: 0.6 }); P.flKnee = b({ drop: 20, ff: 8, fb: -12, lean: 5, tip: 12, rHx: 17, rHy: -17, lHx: 13, lHy: -14, ba: 88 }); P.flBow = b({ drop: 24, lean: 15, tip: 42, rHx: 24, rHy: -14, lHx: 17, lHy: -8, ba: 90 }, P.flKnee);
  return P;
})();
function ctrRig(p) { const g = wndGait(p, 10, 4), n = { x: p.lean, y: -47 + p.drop + g.bob }, f = clbFrame(n, p.lean * 1.4), [e, h] = wndArm(f(p.lit > 0 || p.rHy < -50 ? 4 : -3, 6), { x: p.rHx, y: p.rHy }, 16, p.rHy < -52 ? 1 : -1); return { g, n, f, e, h, u: castAt(h, p.ba) }; }
edgArt('cantor', CTR_POSES, (p, st, d) => {
  const { g, n, f, e, h, u } = ctrRig(p), W = CTR_W, sw = p.sw; prBegin(-60, Math.min(-74, p.rHy - 30), Math.max(44, p.rHx + 30), 12); wndAt(n); wndBoot(g.fb, g.by); wndBoot(g.ff, g.fy);
  // the braids: hanging, they swing; when the note's held they float
  for (const [a, b, l, s] of [[112, 194, 34, 1], [100, 212, 38, 2], [124, 176, 30, 3]]) { const C = clbCurve(f(-4, -10), lerp(a, b, p.br) - sw * 1.6, 10, l / 9, lerp(0.2, -0.1, p.br), 13, s + p.tm * 0.16); prPart(); prChain(C, C.map((_, i) => 1.9 - i * 0.08), CTR_B); for (const i of [3, 6, 9]) { prPart(); prEll(C[i], 1.7, 1.7, CTR_G); } }
  const hip = { x: n.x * 0.4, y: -28 + p.drop * 0.5 }, r = Math.max(g.ff, g.fb) + 9, l = Math.min(g.ff, g.fb) - 10 + Math.min(0, sw), dir = (x, y) => Math.atan2(y - n.y + 34, x - n.x * 0.7), robe = (R, r1, l1, y, k, s) => wndCloth([f(-8, 2 + k), f(-3, k), f(4, k), f(8, 3 + k), { x: hip.x + 7.4, y: hip.y }, ...wndPt(wndHem(r1 + sw * 0.4, l1 + sw * 0.8, y, 10, s, y ? 7 : 5)), { x: hip.x - 8, y: hip.y }], R, dir, s);
  robe(CTR_D, r + 2, l - 3, 0, 8, 3); const farArm = () => { const [fe, fh] = wndArm(f(4, 6), { x: p.lHx, y: p.lHy }, 13.4, 1); wndSleeve(f(4, 6), fe, fh, W, 10, 4); wndHand(fh, Math.atan2(fh.y - fe.y, fh.x - fe.x) / D2R, WND_BROWN, 0.8, p.two > 0.5 ? WND_GRIP : undefined); }; if (!(p.two > 0.5)) farArm(); robe(W, r, l, -6, 0, 5);
  for (const [x, k] of [[-3, 0], [3, 1]]) { const q = { x: hip.x * 0.6 + x * 1.5 + 1 + sw * 0.5, y: -15 + k * 3 + p.drop * 0.2 }; wndCloth([f(x - 2, 2), f(x + 2, 2), clbOff(q, 2.4, -3), q, clbOff(q, -3, -3)], CTR_G, Math.atan2(q.y - n.y, q.x - n.x - x), 3 + k); }
  wndCloth([f(-9, 3), f(-3, -2), f(5, -1), f(9, 4), f(5, 8), f(0, 10), f(-6, 8)], CTR_G, 0.5, 2); const H = f(1, 1), bell = () => { prPart(); prCap(u(-5), u(5), 1.5, 1.5, WND_WOOD); wndCap(u(4), p.ba, 15, 8.4, CTR_G, { bell: 1, lit: p.lit > 0.6 ? 1 : 0, bands: [0.62] }); if (p.lit > 0.05 || p.tm % 9 < 5) wndGlow(u(19), p.lit > 0.6 ? 2 : 1, CLB_G, 4 + (p.tm % 5)); }, hand = () => wndHand(h, p.ba - 70, WND_BROWN, 0.8, WND_GRIP), over = p.rHy < -52;
  if (over) { wndSleeve(f(4, 6), e, h, W, 14, 2); bell(); hand(); } wndHead(CTR_H, CTR_PAL, H.x, H.y, p.lean * 0.8 + p.tip - 8); if (!over) { wndSleeve(f(-4, 5), e, h, W, 14, 2); if (p.two > 0.5) farArm(); bell(); hand(); }
}, {
  hitY: 32, rim: '#fff4ff', art: { tall: 80, hitY: 32, hitX: 5, front: 10, stride: 20, stepSfx: 'edgStep', face: { x: 3, y: -56 } },
  // He keeps time: the bell rocks, barely, and his head goes with it. Every so often he holds still with his eyes shut and the braids lift by themselves
  live(p, q, still) { const s = Math.sin(q * 1.7); p.ba += 9 * s; p.rHy += 1.2 * s; p.tip += 4 * Math.sin(q * 1.7 - 0.7); p.drop += 0.7 + 0.7 * Math.sin(q * 3.4); const k = castBump(q % 9, 5, 7.8, 0.7, 0.8) * still; p.br += 0.5 * k; p.tip -= 12 * k; p.lit += 0.5 * k; p.rHy -= 4 * k; },
  state(v, p, t, a, w) { const { u } = ctrRig(p); v.ctrMouth = w(u(20)); v.ctrTop = w(u(6)); clbTrail(v, t, w(u(6)), w(u(21))); },
});
NUM_STYLE.cantor = { slant: 0, line: '#2c2848', drop: '#3c1c08', fill: ['#ffffff', '#fff0a8', '#d89c30', '#8c5410', '#3c1c08'] };

// ---------------------------------------------------------------- effects
const CTR_T = ['#ffffff', '#fff2b8', '#ffc450', '#f07818', '#a83408'];
// a curved front of sound that goes along a way, what came before still behind it. c: where it was made
FX_KINDS.ctrWave = (q, e, u, dt, t) => { for (let j = 0; j < (e.n || 5); j++) { const T = t - j * 0.05; if (T < e.t0 || T > e.t1 + 0.12) continue; const p = e.P(Math.min(T, e.t1 + 0.1)), r = Math.hypot(p.x - e.c.x, p.y - e.c.y), a = Math.atan2(p.y - e.c.y, p.x - e.c.x), w = (e.w || 24) / Math.max(20, r); if (r < 6) continue; const n = Math.ceil(w * r * 1.6); for (let i = -n; i <= n; i++) { const k = i / n, A = a + k * w; if (hash2(i >> 2, j + Math.floor(t * 20), 3) < Math.abs(k) * 0.5 + j * 0.08) continue; const R = r - 3 * k * k * 3; A1FX.ln(q, e.c.x + Math.cos(A) * R, e.c.y + Math.sin(A) * R, e.c.x + Math.cos(A) * (R - 3 + j * 0.4), e.c.y + Math.sin(A) * (R - 3 + j * 0.4), CTR_T[Math.min(4, j + (Math.abs(k) > 0.6 ? 1 : 0))], 1 - j * 0.13, 1); } } };
// one note by itself: a ring of sound seen nearly edge on, a white spark in the middle of it, and the rings it has left opening out and breaking up behind
// (2026-12-22: bigger, with an edge of its own; it was a few dots nobody could see)
const ctrNote = (P, t0, t1) => edgDo(t0, t1 - t0 + 0.1, (q, u, dt, t) => {
  for (let i = 9; i >= 0; i--) {
    const s = t - i * 0.018; if (s < t0 || s > t1) continue; const p = P(s), b = P(s - 0.02), a = Math.atan2(p.y - b.y, p.x - b.x), ca = Math.cos(a), sa = Math.sin(a), R = i ? 9 + i * 0.7 : 10, w = i ? 4 : 5, n = Math.round(R * 5);
    for (let k = 0; k < n; k++) { const A = k / n * TAU; if (i > 1 && hash2(k >> 2, i + Math.floor(t * 20), 5) < i * 0.1) continue; const X = Math.cos(A) * w, Y = Math.sin(A) * R, x = Math.round(p.x + X * ca - Y * sa), y = Math.round(p.y + X * sa + Y * ca); if (!i) { q.fillStyle = CTR_T[4]; q.fillRect(x - 1, y - 1, 4, 4); } else { q.fillStyle = CTR_T[Math.min(4, 1 + (i >> 1))]; q.fillRect(x, y, i < 4 ? 2 : 1, i < 4 ? 2 : 1); } }
    if (i) continue;
    for (let k = 0; k < n; k++) { const A = k / n * TAU, X = Math.cos(A) * w, Y = Math.sin(A) * R; q.fillStyle = CTR_T[Math.cos(A) > 0.2 ? 0 : 1]; q.fillRect(Math.round(p.x + X * ca - Y * sa), Math.round(p.y + X * sa + Y * ca), 2, 2); }
    for (let j = -4; j <= 4; j++) { const l = 4 - Math.abs(j); A1FX.ln(q, p.x - l, p.y + j, p.x + l, p.y + j, CTR_T[l > 1 ? 0 : 2], 1, 1); }
  }
});
const ctrBurst = (b, x, y, v) => { Fx.kind('wndRing', { x: v.u.x, y: y, r0: 6, r: 24, T: CTR_T, t0: b.L, life: 0.28 }); Fx.kind('wndBurst', { x: v.u.x, y, fy: v.u.y, T: CTR_T.slice(1), n: 14, sp: 170, t0: b.L, life: 0.5, seed: 5 }); };
// the ember over a foe he can still call back
function ctrWatch(V) { const F = V.F; if (!F || !F.units.some(ctrIs)) return; for (const v of V.vis) if (v.u.side === 'enemy' && !ctrIs(v.u) && v.ctrF !== F) { v.ctrF = F; let on = null; (V.props || (V.props = [])).push({ F, t0: F.t - 0.01, t1: 1e9, y: () => v.u.y + 1, draw: (q, t) => { const L = v.fallT !== null && FALL[v.u.kind] ? FALL[v.u.kind].len * 0.6 : 0.6, live = v.u.down && ctrHere(F) && !v.u.ctrUsed && (v.fallT === null || t > v.fallT + L); if (!live) { on = null; return; } if (on === null) on = t; const k = smooth((t - on) / 0.7); flnEmber(q, v.u.x, v.u.y - 19 + (1 - k) * 12, t, CTR_T.slice().reverse(), 0.4 + 0.8 * k, v.u.id); } }); } }
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), V = this, T = e.t; ctrWatch(V);
  if (e.type === 'ctrRose') { const v = V.of(e.unit); if (v) { v.fallT = null; v.fallFrom = undefined; v.rise = { t0: T }; v.alpha = 1; Sfx.play('flnClean'); edgDo(T, 0.9, (q, u, dt, t) => { const k = Math.sin(Math.min(1, u * 1.1) * Math.PI); for (let i = 0; i < 11; i++) { const o = 1 - Math.abs(i / 10 - 0.5) * 1.3; wndFlameS(q, v.u.x + (i / 10 - 0.5) * 42, v.u.y + 1, 3.8, (14 + 50 * o) * k, t, i * 2.3, CTR_T); } }, { hitBehind: v.u }); V.lights.push({ x: v.u.x, y: v.u.y - 24, r: 100, col: [255, 180, 90], a: 0.5, t0: T, life: 0.7 }); V.num(v.u, null, 0, 'BACK UP', 'haste', T + 0.3); } } return r; }; }
ART.cantor.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, at } = X; if (!av) return; const id = a.id, B = wndBlows(a);
  if (id === 'ctrBack') {
    at('b', T0 + 0.7, T => { play('wndFlare', T, { k: 0.8 }); Fx.kind('clbStreak', { v: av, T: CTR_T, t0: T0 + 1.02, life: 0.3, wide: 0.7, hold: 0.16 }); }); X.pre(0, 0.2, 'r', (b, T) => { const c = { x: av.x + dir * 24, y: av.y - 74 }, v = X.tv(b); play('wndBell', b.L - 0.14, { k: 1 }); for (const [r, d] of [[70, 0], [130, 0.06], [200, 0.12]]) Fx.kind('wndRing', { x: c.x, y: c.y, r0: 10, r, T: CTR_T, t0: b.L - 0.14 + d, life: 0.6 }); if (v) Fx.kind('ctrWave', { c, P: wndWay([[b.L - 0.14, c.x, c.y], [b.L, v.u.x, v.u.y - 22]]), t0: b.L - 0.14, t1: b.L, life: 0.36, w: 34 }); X.light(c.x, c.y, 90, b.L - 0.14, 0.4, 0.4); }); edgLand(X, 0, { amp: 2.4, spray: CTR_T, then: ctrBurst }); }
  if (id === 'ctrLow') { at('b', T0 + 0.8, T => play('wndCloth', T)); edgStreak(X, 0, 0.24, 0.34, CTR_T, { wide: 0.7 }); X.pre(0, 0.2, 'w', (b, T) => { const c = { x: av.u.x + dir * 44, y: av.u.y - 34 }; play('wndLow', b.L - 0.14); play('wndBell', b.L - 0.14, { k: 0.5 }); Fx.kind('ctrWave', { c, P: wndSweepWay(V, a, c, b.L - 0.16), t0: b.L - 0.16, t1: B[B.length - 1].L, life: 0.8, w: 30, n: 7 }); V.shake = { t0: b.L - 0.14, amp: 2.6, dir, len: 0.5 }; X.light(c.x, c.y, 80, b.L - 0.16, 0.4, 0.5); }); B.forEach((b, i) => edgLand(X, i, { amp: 2, spray: CTR_T, then: ctrBurst })); }
  if (id === 'ctrCarry') B.forEach((b, i) => { X.pre(i, 0.24, 'n', (q, T, v) => { if (!v) return; const A = { x: av.x + dir * 44, y: av.y - (i ? 36 : 44) }, C = { x: v.u.x, y: v.u.y - 22 }, t0 = b.L - 0.22, h = i ? -26 : 34; play('wndBell', T, { k: i ? 1.5 : 1.19, g: 0.7 }); ctrNote(s => { const k = clamp((s - t0) / 0.22, 0, 1); return { x: lerp(A.x, C.x, k), y: lerp(A.y, C.y, k) - h * 4 * k * (1 - k) }; }, t0, b.L); }); edgStreak(X, i, 0.32, 0.3, CTR_T, { wide: 0.5 }); edgLand(X, i, { snd: 'ctrHit', amp: 1.8, spray: CTR_T, then: ctrBurst }); });
  if (id === 'ctrStand') B.forEach((b, i) => { X.pre(i, 0.18, 's', (q, T) => play('edgSwish', T, { k: i ? 0.7 : 1 })); edgStreak(X, i, 0.18, 0.34, CTR_T, { wide: 1 }); edgLand(X, i, { snd: 'ctrClonk', snO: { k: i ? 0.75 : 1 }, amp: i ? 4 : 2.4, spray: CTR_T, then: (b, x, y, v) => Fx.kind('wndRing', { x, y, r0: 5, r: i ? 48 : 32, T: CTR_T, t0: b.L, life: 0.34 }) }); });
};
ARRIVE.cantor = { len: 2.5, keys: [[0, 'ctWalk', 0], [1.5, 'ctWalk', 0], [1.76, 'ctBow', 0.26], [2.0, 'ctBow', 0], [2.46, 'idle', 0.4]], at(v, s) { return { dx: Math.round(-View.dirOf(v.u) * 210 * (1 - clamp(s / 1.5, 0, 1))), dy: 0 }; }, cues: [[0.36, () => Sfx.play('wndBell', 0, { k: 1, g: 0.4 })], [0.98, () => Sfx.play('wndBell', 0, { k: 1.19, g: 0.4 })], [1.76, () => Sfx.play('wndBell', 0, { k: 1.5, g: 0.5 })]] };
FALL.cantor = { len: 2.9, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.4, 'flHit', 0], [0.84, 'flKnee', 0.4, 'in'], [1.4, 'flKnee', 0], [1.8, 'flBow', 0.38, 'in'], [2.9, 'flBow', 0]], cues: [[0.8, (V, v, t) => { Sfx.play('edgHeavy', 0, { k: 1.2 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 6, t0: t }); }], [1.78, (V, v, t) => { Sfx.play('ctrClonk', 0, { k: 0.6 }); const d = View.dirOf(v.u); Fx.kind('wndBurst', { x: v.u.x + d * 26, y: v.u.y - 4, fy: v.u.y, T: CTR_T.slice(1), n: 20, sp: 110, t0: t, life: 0.9 }); }]] };
Object.assign(SOUNDS, {
  ctrHit(S, t) { S.burst(t, { dur: 0.016, f: 2400, q: 1.4, gain: 0.26 }); S.thump(t, { f0: 210, f1: 70, dur: 0.12, gain: 0.34 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 1800, f1: 700, q: 0.8, gain: 0.14, attack: 0.004 }); },
  ctrClonk(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 440 * k, dur: 0.7, gain: 0.2, parts: [1, 2, 2.4, 3] }); S.thump(t, { f0: 200, f1: 54, dur: 0.16, gain: 0.5 }); S.burst(t, { dur: 0.018, f: 1700, q: 0.9, gain: 0.3 }); },
});
clbIcons(A => { A.ctrRing = { pal: { a: '#fff0a8', b: '#d89c30', c: '#8c5410', d: '#f07818' }, rows: ['...c...', '..abb..', '..abb..', '..abb..', '.aabbb.', 'ccccccc', '...d...'] }; });
