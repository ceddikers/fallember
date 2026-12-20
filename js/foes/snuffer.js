'use strict';
// THE SNUFFER, drawn: his body, effects, sounds, entrance and fall (moves: snuffer-moves.js). The look picked 2026-12-20 (A, the Tall Cap:
// docs/look/foes/area3act3/4-snuffer.png): a long dark robe, two embers for eyes, and a brass candle snuffer as tall as a child on his head.
//
// Pose channels over cast.js's (x+ toward the party):
//   cp   how far the cap is off his head (0 on, 1 where cx, cy, ca say: its top, and which way its mouth points: 90 down, 0 ahead)
//   fg   his fingers: 0 resting, 1 finger and thumb together, 2 spread
//   far  how much of the near arm is the long thin one from inside the sleeve

const SNF_C = WNDR(['#08080f', '#181a2a', '#2e3250', '#6c7298']);
const SNF_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 3, fb: -5, rHx: 14, rHy: -31, lHx: 6, lHy: -29, cp: 0, cx: -2, cy: -101, ca: 86, fg: 0, far: 0 })), P = { idle: b({}) }; P.home = P.idle; P.lateIdle = P.idle;
  P.snWalk = b({ adv: 0.96, go: 1, lean: 5, tip: 2, rHx: 15, rHy: -30 }); P.snHome = b({ adv: 0, go: 1, lean: -2, rHx: 10, rHy: -28 });
  // ---- Cap: both hands to the brim, up off his head, a bow, and down over it
  P.snLift = b({ adv: 1, ff: 6, fb: -7, lean: 3, tip: -6, rHx: 15, rHy: -60, lHx: -12, lHy: -60, fg: 2, cp: 0.6, cx: 5, cy: -112, ca: 88 }); P.snLiftB = b({ lean: 6, drop: 2, rHx: 22, rHy: -66, lHx: 4, lHy: -70, cp: 1, cx: 18, cy: -110, ca: 84 }, P.snLift);
  P.snSet = b({ adv: 1, ff: 13, fb: -12, drop: 10, lean: 22, tip: 14, rHx: 37, rHy: -13, lHx: 34, lHy: -24, fg: 2, cp: 1, cx: 46, cy: -46, ca: 90 }); P.snSetF = b({ drop: 12, lean: 23, tip: 20 }, P.snSet);
  P.snBare = b({ adv: 1, ff: 6, fb: -7, lean: 2, tip: 6, rHx: 13, rHy: -27, lHx: 15, lHy: -26 });
  // ---- Long Reach: he folds his arms away in his sleeves, and then one of them comes out
  P.snFold = b({ adv: 0.5, go: 0.6, lean: -3, tip: 8, rHx: 6, rHy: -28, lHx: 9, lHy: -27 }); P.snFoldB = b({ adv: 1, go: 0, ff: 5, fb: -10, drop: 5, lean: -10, tip: -4, rHx: -10, rHy: -31, lHx: 5, lHy: -26, far: 0.2 }, P.snFold);
  P.snReach = b({ adv: 1, ff: 15, fb: -13, drop: 5, lean: 14, tip: 10, rHx: 78, rHy: -30, lHx: -9, lHy: -26, fg: 2, far: 1 }); P.snReachF = b({ rHx: 81, rHy: -22, lean: 15, fg: 0 }, P.snReach);
  // ---- Trim the Wick
  P.snPinchA = b({ adv: 1, ff: 5, fb: -8, drop: 1, lean: -5, tip: 5, rHx: 6, rHy: -56, lHx: 9, lHy: -26, fg: 2 }); P.snPinch = b({ adv: 1, ff: 12, fb: -10, drop: 3, lean: 9, tip: 12, rHx: 31, rHy: -38, lHx: -6, lHy: -27, fg: 1 }); P.snPinchF = b({ rHx: 33, rHy: -34, drop: 4 }, P.snPinch);
  P.snPinchB = b({ adv: 1, ff: 9, fb: -10, lean: 3, tip: 14, rHx: 14, rHy: -46, lHx: -4, lHy: -27, fg: 2 }); P.snPinch2 = b({ adv: 1, ff: 14, fb: -11, drop: 6, lean: 12, tip: 18, rHx: 33, rHy: -24, lHx: -8, lHy: -30, fg: 1 }); P.snPinch2F = b({ rHx: 34, rHy: -29, lean: 10 }, P.snPinch2);
  // ---- Cold Smoke: off his head, wound back by the point, and swung through with its mouth to them
  P.snDoff = b({ ff: 6, fb: -7, lean: -1, tip: 10, rHx: 17, rHy: -52, lHx: 9, lHy: -44, fg: 1, cp: 1, cx: 14, cy: -62, ca: 78 }); P.snSwingA = b({ ff: 2, fb: -13, drop: 5, lean: -13, tip: 2, rHx: -17, rHy: -40, lHx: -10, lHy: -34, fg: 1, cp: 1, cx: -18, cy: -44, ca: 196 });
  P.snSwing = b({ ff: 16, fb: -12, drop: 6, lean: 12, tip: 8, rHx: 24, rHy: -38, lHx: 18, lHy: -31, fg: 1, cp: 1, cx: 24, cy: -40, ca: 8 }); P.snSwingF = b({ lean: 14, rHy: -44, cy: -46, ca: -16, rHx: 25 }, P.snSwing);
  // ---- Lid
  P.snOver = b({ adv: 1, ff: 5, fb: -8, lean: -4, tip: -12, rHx: 9, rHy: -68, lHx: -4, lHy: -70, fg: 2, cp: 1, cx: 5, cy: -126, ca: 92 }); P.snOverB = b({ adv: 1, drop: 4, lean: -9, rHx: 3, rHy: -70, cx: -3, cy: -129, ca: 98 }, P.snOver);
  P.snLid = b({ adv: 1, ff: 14, fb: -11, drop: 7, lean: 15, tip: 8, rHx: 30, rHy: -38, lHx: 23, lHy: -42, fg: 2, cp: 1, cx: 35, cy: -59, ca: 90 }); P.snLidF = b({ drop: 9, cy: -56, rHy: -36, lean: 17 }, P.snLid);
  P.snTwistA = b({ lean: 11, rHx: 24, rHy: -40, lHx: 34, lHy: -42, ca: 98, cx: 37 }, P.snLidF); P.snTwist = b({ lean: 19, drop: 10, rHx: 38, rHy: -36, lHx: 18, lHy: -40, ca: 80, cx: 31, cy: -57 }, P.snLidF);
  P.guard = b({ ff: 6, fb: -8, drop: 3, lean: -6, tip: 12, rHx: 17, rHy: -42, lHx: 15, lHy: -35, fg: 2 }); P.daze = b({ ff: 8, fb: -9, drop: 8, lean: 8, tip: 22, rHx: 7, rHy: -15, lHx: 10, lHy: -15 });
  P.flHit = b({ lean: -12, tip: -20, rHx: -10, rHy: -44, lHx: 10, lHy: -50, fg: 2 }); P.flSink = b({ drop: 27, lean: 2, tip: 6, rHx: 12, rHy: -17, lHx: 5, lHy: -14, cp: 0 }); P.flGone = b({ drop: 49, lean: 0, tip: 0, rHx: 6, rHy: 8, lHx: 4, lHy: 8, cp: 1, cx: 0, cy: -45, ca: 90 });
  P.arCap = P.flGone; P.arUp = b({ drop: 22, lean: 1, tip: 10, rHx: 10, rHy: -16, lHx: 8, lHy: -10, cp: 0 });
  return P;
})();
// the cap, its top at c
const snfCapDraw = (c, ang, lit) => { wndCap(c, ang, 45, 14, WND_BRASS, { bands: [0.24, 0.8], lit }); prPart(); prEll(castAt(c, ang)(-2), 2, 2, WND_BRASS); };
const SNF_FG = [WND_GRIP, [[-14, 6.5], [10, 6]], [[-40, 6], [-16, 8], [8, 8], [30, 6.5], [72, 5]]];
function snfRig(p) {
  const g = wndGait(p, 11, 5), n = { x: -1 + p.lean, y: -51 + p.drop + g.bob }, f = clbFrame(n, p.lean * 1.5), h = clbFrame(f(2.6, -3), p.lean * 1.1 + p.tip * 0.8), c0 = h(-3.4, -47), C = { x: lerp(c0.x, p.cx, p.cp), y: lerp(c0.y, p.cy, p.cp) }, ca = lerp(86 + h.a * 0.9, p.ca, p.cp); return { g, n, f, h, C, ca };
}
edgArt('snuffer', SNF_POSES, (p, st, d) => {
  const { g, n, f, h, C, ca } = snfRig(p), R = SNF_C, x1 = Math.max(46, p.rHx + 18, C.x + 26); prBegin(-62, Math.min(-96, C.y - 36), x1, 14); wndAt(n); const bare = p.bare, sw = p.sw, capOn = () => { if (!bare) snfCapDraw(C, ca, p.cp > 0.5 && p.ca < 60 ? 1 : 0); }, behind = p.cp > 0.5 && Math.cos(ca * D2R) < -0.2;
  wndBoot(g.fb, g.by); wndBoot(g.ff, g.fy); if (behind) capOn();
  const arm = (s, hx, hy, side, sd, w) => { let H = { x: hx, y: hy }; const L = p.far > 0.02 && sd === 2 ? p.far : 0; if (!L) { const [e, q] = wndArm(s, H, 13.4, side); wndSleeve(s, e, q, R, w, sd); wndHand(q, Math.atan2(q.y - e.y, q.x - e.x) / D2R, WND_GLOVE, 0.8, SNF_FG[Math.round(p.fg)]); return; }
    // the long one: out of the mouth of the sleeve, two elbows too many
    const m = clbMix(s, H, Math.min(0.5, 19 / Math.max(1, Math.hypot(H.x - s.x, H.y - s.y)))), D = Math.hypot(H.x - m.x, H.y - m.y), a = { x: lerp(m.x, H.x, 0.36), y: lerp(m.y, H.y, 0.36) - 6 * Math.min(1, D / 40) }, c = { x: lerp(m.x, H.x, 0.7), y: lerp(m.y, H.y, 0.7) + 3 }; prPart(); prChain([m, a, c, H], [2, 1.9, 1.6, 1.6], WND_GLOVE); for (const q of [a, c]) { prPart(); prNoRim(); prEll(q, 2.3, 2.1, WND_GLOVE); } wndSleeve(s, clbMix(s, m, 0.55), m, R, w, sd); wndHand(H, Math.atan2(H.y - c.y, H.x - c.x) / D2R, WND_GLOVE, 1.15, SNF_FG[Math.round(p.fg)]); };
  const farUp = p.lHy < n.y + 14; if (farUp) arm(f(5, 5), p.lHx, p.lHy, 1, 5, 9);
  // the robe: the back goes over and down, the hem trails behind as he goes
  const hip = { x: n.x * 0.35, y: Math.min(-8, -30 + p.drop * 0.55) }, r = Math.max(g.ff, g.fb) + 11, l = Math.min(g.ff, g.fb) - 15 + Math.min(0, sw) * 1.2, A = f(8, 3), B = f(-8, 2); wndCloth([B, f(-3, 0), f(4, 0), A, { x: hip.x + 8, y: hip.y }, ...wndPt(wndHem(r + sw * 0.4, l + sw * 0.8, 0, 11, 4, 6)), { x: hip.x - 9, y: hip.y - 1 }], R, (x, y) => Math.atan2(y - n.y + 30, x - n.x * 0.7 - 1), 4); for (let i = 0; i < 6; i++) { const k = i / 5, q = clbMix(f(3, 18), { x: hip.x + (g.ff + g.fb) * 0.3 + 3, y: -7 }, k); prDot(q, WND_BRASS.l); }
  if (!farUp) arm(f(5, 5), p.lHx, p.lHy, 1, 5, 9);
  wndCloth([f(-8, 1), f(3, -2), f(12, 3), f(14, 14), f(8, 11), f(4, 17), f(-3, 12), f(-9, 18), f(-12, 13)], R, (x, y) => Math.atan2(y - n.y + 19, x - n.x + 1), 7);
  prPart(); prEll(h(0, 0), 7, 5, WND_INK); if (bare) { prPart(); prEll(h(-1.5, -3), 6.4, 5.4, R); prPart(); prEll(h(1, 0.4), 5.2, 4, WND_INK); wndWisp(h(-1, -9), 22, 5, 0.3, p.tm); }
  if (!(p.blink > 0.5)) wndEyes(h(0, 0), [[0, 1], [4, 1]]);
  if (!behind) { if (p.cp > 0.5 && p.cx > 10) { arm(f(-3, 6), p.rHx, p.rHy, -1, 2, 13); capOn(); const s = f(-3, 6), [e, q] = wndArm(s, { x: p.rHx, y: p.rHy }, 13.4, -1); wndHand(q, Math.atan2(q.y - e.y, q.x - e.x) / D2R, WND_GLOVE, 0.8, SNF_FG[Math.round(p.fg)]); } else { capOn(); arm(f(-3, 6), p.rHx, p.rHy, p.rHy < -56 ? 1 : -1, 2, 13); } } else arm(f(-3, 6), p.rHx, p.rHy, -1, 2, 13);
  if (!bare) { const u = castAt(C, ca); wndWisp(u(-5), p.cp > 0.5 ? 12 : 26, 2, 0.4 - sw * 0.1, p.tm); if (p.cp < 0.5) { const a = u(45, -14), q = clbOff(a, -sw * 0.4 + p.bw, 7); prLine(a, q, WND_BRASS.m); wndCap(q, 90, 5, 2.6, WND_BRASS, { bell: 1, bands: [] }); } }
}, {
  hitY: 38, rim: '#c8d0ff', art: { tall: 100, hitY: 38, hitX: 4, front: 12, stride: 22, stepSfx: 'wndCloth', face: { x: 2, y: -56 } },
  // He stands with one hand out of his sleeve. Every so often he tries the air between his finger and thumb, and the little bell on his brim swings
  live(p, q, still) { p.drop += 0.8 + 0.8 * Math.sin(q * 1.5); p.lean += 0.8 * Math.sin(q * 0.75); p.tip += 3 * Math.sin(q * 0.75 - 0.6); const k = castBump(q % 7, 3.4, 5.6, 0.5, 0.5) * still; p.rHx += 5 * k; p.rHy -= 11 * k; p.tip += 10 * k; if (k > 0.5) p.fg = Math.sin(q * 8) > 0 ? 1 : 2; },
  state(v, p, t, a, w) { const { C, ca, h } = snfRig(p), u = castAt(C, ca); p.bare = v.u.flnHolds || t < (v.snfTill || 0) ? 1 : 0; p.bw = Math.sin(t * 2.3) * 1.2; p.blink = (t + v.u.id) % 4.3 < 0.1 ? 1 : 0; v.snfMouth = w(u(47)); v.snfHat = w(h(-3.4, -47)); v.snfHand = w({ x: p.rHx, y: p.rHy }); if (p.cp > 0.5) clbTrail(v, t, w(u(20)), w(u(48))); else clbTrail(v, t, w({ x: p.rHx - 5, y: p.rHy }), w({ x: p.rHx + 5, y: p.rHy })); },
});
NUM_STYLE.snuffer = { slant: 0, line: '#08080f', drop: '#241204', fill: ['#ffffff', '#ffe498', '#b07820', '#643c0c', '#241204'] };

// ---------------------------------------------------------------- effects
const SNF_S = ['#141626', '#2c3458', '#5c6ca0', '#b4c4ec'], SNF_G = ['#ffffff', '#ffe498', '#b07820', '#643c0c'], SNF_P = ['#ffffff', '#e4e6f0', '#a4a6bc', '#55566c'];
// the cap by itself on the stage, its top at x, y
const snfCapStage = (q, st, x, y, a) => { const A = Math.round(a / 6) * 6; clbStamp(q, st, 'c' + A, [-50, -50, 50, 50], () => { wndAt({ x: 0, y: 0 }); snfCapDraw({ x: 0, y: 0 }, A); }, x, y, { rim: '#ffe498' }); };
// a pinch: two short white lines closing on a spark, then a curl of smoke
const snfTss = (x, y, t0) => edgDo(t0, 0.7, (q, u, dt) => { const c = 1 - clamp(dt / 0.07, 0, 1); if (dt < 0.12) for (const s of [-1, 1]) A1FX.ln(q, x - 7, y + s * (2 + 7 * c), x + 5, y + s * (1 + 2 * c), SNF_P[0], 1, 2); if (dt < 0.22) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = 4 + dt * 70; A1FX.ln(q, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), i % 2 ? '#ffc450' : '#fff2b8', 1, 1); } for (let i = 0; i < 24 * Math.min(1, u * 2); i++) if (hash2(i, Math.floor(dt * 14), 3) > u) A1FX.px(q, x + Math.sin(i * 0.4 + dt * 5) * (1 + i * 0.2), y - i, SNF_S[i < 8 ? 3 : 2]); });
{
  const sa0 = View.strikeAt; View.strikeAt = function (a) { const h = a.snfAt; if (!h) return sa0.call(this, a); const v = this.of(h); return { x: (v ? v.u.x : h.x) - this.dirOf(a.actor) * 46, y: (v ? v.u.y : h.y) }; };
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), V = this, T = e.t;
    if (e.type === 'flnCap') { const h = V.of(e.unit), st = {}; if (h) (V.props || (V.props = [])).push({ F: V.F, t0: T, t1: 1e9, y: () => h.y + 2, draw: (q, t) => { if (!e.unit.flnCap && t > T + 0.05) return; const j = Math.sin(t * 1.3) * 0.5; for (let x = -11; x <= 11; x++) if (hash2(x, Math.floor(t * 6), 2) > 0.35) A1FX.ln(q, h.x + x, h.y + 1, h.x + x, h.y + 2 + (j > 0 ? 1 : 0), flnTones(h)[Math.abs(x) < 6 ? 4 : 2], 1, 1); snfCapStage(q, st, h.x, h.y - 46, 90); } }); }
    if (e.type === 'flnUncap') { const h = V.of(e.unit), v = V.of(e.by); if (h && v) { const A = { x: h.x, y: h.y - 46 }, st = {}, ok = !e.by.down, D = ok ? 0.5 : 0.9; Sfx.play('snfOff'); if (ok) v.snfTill = T + D; Fx.dust({ x: h.x, y: h.y, dir: 1, n: 5, t0: T });
      edgDo(T, D, (q, u, dt) => { if (ok) { const B = v.snfHat || { x: v.x, y: v.y - 100 }, k = smooth(u); snfCapStage(q, st, lerp(A.x, B.x, k), lerp(A.y, B.y, k) - 34 * 4 * k * (1 - k), 90 + 360 * k * -V.dirOf(v.u)); } else { const k = easeIn(Math.min(1, u * 2)); if (u < 0.75 || Math.floor(dt * 20) % 2) snfCapStage(q, st, A.x - 40 * k * V.dirOf(v.u) * -1, A.y + 36 * k, 90 + 84 * k); } }); } }
    if (e.type === 'snfOut') { const h = V.of(e.unit); if (h) { snfTss(h.u.x, h.u.y - 42, T + 0.1); V.num(h.u, null, 0, 'PUT OUT', 'slow', T + 0.12); } }
    return r; };
}
ART.snuffer.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, at } = X; if (!av) return; const id = a.id, B = wndBlows(a);
  if (id === 'snfCap') { at('u', T0 + 0.62, T => play('snfBrass', T, { k: 1.4, g: 0.5 })); X.pre(0, 0.24, 's', (b, T) => play('edgSwish', T, { k: 0.5, dur: 0.22 })); X.pre(0, 0.06, 'w', (b, T) => { play('snfClang', T); const v = V.of(a.snfAt) || av, x = v.u.x, y = v.u.y; for (const r of [60, 120, 190]) Fx.kind('wndRing', { x, y, r0: 12, r, sq: 0.28, T: SNF_G, t0: T + r * 0.0004, life: 0.5 }); for (const s of [1, -1]) Fx.dust({ x: x + s * 12, y, dir: s, n: 7, t0: T }); V.shake = { t0: T, amp: 3.6, dir, len: 0.2 }; X.light(x, y - 20, 70, T, 0.3, 0.3); }); edgLand(X, 0, { amp: 3, spray: SNF_G }); }
  if (id === 'snfReach') { at('f', T0 + 0.5, T => play('wndCloth', T)); X.pre(0, 0.24, 's', (b, T) => play('snfArm', T)); edgStreak(X, 0, 0.2, 0.34, SNF_P, { wide: 1, hold: 0.16 }); edgLand(X, 0, { snd: 'snfSlap', amp: 3.4, spray: SNF_P }); at('b', B[0].L + 0.34, T => play('snfArm', T, { back: 1 })); }
  if (id === 'snfTrim') B.forEach((b, i) => { X.pre(i, 0.14, 's', (q, T) => play('edgSwish', T, { k: 1.5 + i * 0.2, dur: 0.12 })); edgLand(X, i, { star: 0, amp: 1.4, any: (q, x, y, out, v) => { const h = av.snfHand || { x, y }; snfTss(h.x + dir * 6, h.y, b.L); play('snfTss', b.L, { k: 1 + i * 0.15 }); } }); });
  if (id === 'snfSmoke') { at('d', T0 + 0.3, T => play('snfBrass', T, { k: 1.5, g: 0.4 })); B.forEach((b, i) => { X.pre(i, 0.26, 'c', (b, T, v) => { play('snfSmoke', T, { k: 1 - i * 0.08 }); if (!v) return; const A = { x: V.of(u).x + dir * 60, y: u.y - 34 }, E = { x: v.u.x, y: v.u.y - 20 }; Fx.kind('wndCloud', { P: wndWay([[b.L - 0.2, A.x, A.y], [b.L, E.x, E.y], [b.L + 0.22, E.x + dir * 16, E.y - 8]]), t0: b.L - 0.2, t1: b.L + 0.22, T: SNF_S, r: 12, life: 1.0, hold: 0.4 }); }); edgStreak(X, i, 0.2, 0.3, ['#e8f0ff', '#8c9ccc', '#5c6ca0', '#2c3458'], { wide: 0.5 }); }); B.forEach((b, i) => edgLand(X, i, { snd: 'snfChill', amp: 1.6, spray: SNF_S.slice().reverse() })); }
  if (id === 'snfLid') { at('u', T0 + 0.56, T => play('snfBrass', T, { k: 1.4, g: 0.5 })); X.pre(0, 0.16, 's', (b, T) => play('edgSwish', T, { k: 0.55, dur: 0.18 })); edgStreak(X, 0, 0.16, 0.3, SNF_G, { wide: 0.8 }); edgLand(X, 0, { snd: 'snfClang', amp: 5, star: 0, then: (b, x, y, v) => { Fx.kind('wndRing', { x: v.u.x, y: v.u.y, r0: 12, r: 70, sq: 0.28, T: SNF_G, t0: b.L, life: 0.45 }); } }); X.pre(1, 0.16, 'g', (b, T) => play('snfGrind', T)); edgLand(X, 1, { snd: 'snfTss', amp: 2, then: (b, x, y, v) => { for (let i = -1; i < 2; i += 2) Fx.spray({ x: v.u.x + i * 13, y: v.u.y - 6, ang: i > 0 ? -20 : 200, n: 10, speed: 180, t0: b.L, tones: ['#ffffff', '#ffc450', '#f07818', '#a83408'] }); } }); }
};
// He comes in under his hat: it slides along the floor by itself, stops, and he stands up out of it. He goes the same way
const snfClip = (v, on) => { if (on) v.clipY = v.u.y + 2; };
ARRIVE.snuffer = { len: 2.5, keys: [[0, 'arCap', 0], [1.3, 'arCap', 0], [1.62, 'arUp', 0.3, 'out'], [1.8, 'arUp', 0], [2.2, 'idle', 0.4, 'out'], [2.5, 'idle', 0]], at(v, s) { snfClip(v, s < 2.2); return { dx: Math.round(-View.dirOf(v.u) * 200 * (1 - smooth(clamp(s / 1.1, 0, 1)))), dy: 0 }; }, cues: [[0.02, () => Sfx.play('snfSlide')], [1.1, () => Sfx.play('snfBrass', 0, { k: 1.2, g: 0.5 })], [1.36, () => Sfx.play('wndCloth')]] };
FALL.snuffer = { len: 2.9, lie: 0.2, at(v, s) { snfClip(v, s > 0.5); return { dx: 0, dy: 0 }; }, keys: [[0, 'flHit', 0.1, 'out'], [0.42, 'flHit', 0], [0.92, 'flSink', 0.46, 'in'], [1.12, 'flSink', 0], [1.4, 'flGone', 0.26, 'in'], [2.9, 'flGone', 0]], cues: [[0.5, () => Sfx.play('wndCloth')], [1.38, (V, v, t) => { Sfx.play('snfClang'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 12, y: v.u.y, dir: s, n: 8, t0: t }); Fx.kind('wndRing', { x: v.u.x, y: v.u.y, r0: 12, r: 80, sq: 0.28, T: SNF_G, t0: t, life: 0.6 }); }], [1.5, (V, v, t) => edgDo(t, 1.3, (q, u, dt) => { for (let i = 0; i < 40; i++) { const k = i / 40; if (k < u * 3 && hash2(i, Math.floor(dt * 12), 3) > u * 0.9 + k * 0.3) A1FX.px(q, v.u.x + Math.sin(i * 0.28 - dt * 5) * 4 * k, v.u.y - 50 - i, SNF_S[k < 0.4 ? 3 : 2]); } })]] };
Object.assign(SOUNDS, {
  snfBrass(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.ring(t, { f: 310 * k, dur: 0.9, gain: 0.14 * g, parts: [1, 2.1, 3.4, 5.1] }); S.burst(t, { dur: 0.014, f: 2200, q: 1.4, gain: 0.2 * g }); },
  snfClang(S, t) { S.ring(t, { f: 196, dur: 1.8, gain: 0.22, parts: [1, 2.1, 2.74, 3.9, 5.4] }); S.thump(t, { f0: 170, f1: 40, dur: 0.24, gain: 0.55 }); S.burst(t, { dur: 0.02, f: 1800, q: 0.8, gain: 0.36 }); },
  snfOff(S, t) { S.ring(t, { f: 262, dur: 1.2, gain: 0.16, parts: [1, 2.1, 2.74, 3.9] }); S.swish(t + 0.04, { dur: 0.4, f0: 400, fp: 1400, f1: 500, q: 0.9, gain: 0.18, peak: 0.5 }); S.burst(t, { dur: 0.02, f: 2400, q: 1, gain: 0.26 }); },
  snfArm(S, t, o = {}) { S.swish(t, { dur: 0.26, f0: 300, fp: o.back ? 900 : 1500, f1: 380, q: 0.9, gain: 0.2, peak: o.back ? 0.3 : 0.8 }); for (let i = 0; i < 4; i++) S.burst(t + 0.03 + i * 0.045, { dur: 0.01, f: 1300 + i * 260 * (o.back ? -1 : 1), q: 4, gain: 0.16 }); },
  snfSlap(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 0.8, gain: 0.42 }); S.thump(t, { f0: 190, f1: 60, dur: 0.14, gain: 0.44 }); },
  snfTss(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.01, f: 2600 * k, q: 3, gain: 0.26 }); S.noise(t + 0.01, 0.34, { filter: 'highpass', f0: 5200 * k, f1: 2800, gain: 0.12, attack: 0.004 }); S.thump(t, { f0: 240, f1: 110, dur: 0.06, gain: 0.2 }); },
  snfSmoke(S, t) { S.swish(t, { dur: 0.4, f0: 220, fp: 900, f1: 300, q: 0.7, gain: 0.26, peak: 0.6 }); S.noise(t + 0.2, 1.1, { filter: 'lowpass', f0: 900, f1: 200, q: 0.5, gain: 0.2, attack: 0.16 }); },
  snfChill(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 2600, f1: 1200, q: 2, gain: 0.09, attack: 0.03 }); S.thump(t, { f0: 130, f1: 50, dur: 0.2, gain: 0.32 }); },
  snfGrind(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 1500, q: 3, gain: 0.2, attack: 0.02 }); S.ring(t, { f: 233, dur: 0.3, gain: 0.07, parts: [1, 2.1, 3.9] }); },
  snfSlide(S, t) { S.noise(t, 1.1, { filter: 'bandpass', f0: 900, f1: 500, q: 1.6, gain: 0.12, attack: 0.1 }); },
});
