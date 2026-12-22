'use strict';
// THE SKIFF MAN, drawn: him and his boat, their effects, sounds, entrance and fall (moves: skiffman-moves.js). The look picked 2026-12-19 (A, the Ferryman:
// docs/look/foes/area3act2/1-skiff-man.png).
//
// The boat and the man are two things. by: how far the boat floats off the floor, bx: how far forward, tl: how it's tilted (180: upside down). mx my: where the
// man's feet are from its deck. wa: which way the pole points, k0 k1: how much of it is behind and before his near hand. wt: he has the iron (Moor).

const SKFK = clbPerson({ cloth: ['#071014', '#12262c', '#20424a', '#3c6c74'], red: ['#3c1004', '#8c3410', '#e07020', '#ffc060'], dims: { hip: 24, sh: 12.4, thigh: 11, shin: 11.6, headUp: 31, arm: 12.5 }, pal: { y: '#2c2010', Y: '#6c5428', Z: '#a48844', X: '#dcc47c', k: '#06080a', i: '#ffc060', J: '#68707c', W: '#a8b4bc', V: '#e4ecf0' }, ramps: Object.assign({}, EDG_R, { punt: ['#06070a', '#16181f', '#2c3038', '#606876'] }) });
SKFK.head = clbHead(['............X...........', '..........yYZXy.........', '........yYYZZXXYy.......', '......yYYYZZZZXXYYy.....', '....yYYYYZZZZZZXXXYYYy..', '..yYYYYYYZZZZZZZXXXYYYYy', '..yyyyyyyyyyyyyyyyyyyyyy', '.......kkkkkkkkkkkk.....', '.......kkkkkkkkkkkkk....', '.......kkkkkiikkkkii....', '........kkkkkkkkkkkk....', '.........kkkkJWWJWk.....', '.........JWWJWVWWVWJ....', '..........JWVWVVWVWJ....', '..........JWWVWVWVJ.....', '...........JWVWVWWJ.....', '............JWVWWJ......', '.............JWVJ.......', '..............WJ........']);
SKFK.torso = clbTorso(CLB_TM, { 10: '..1qAAAAAAAAq1..', 11: '..12qqqqqqq21...' });
const SKF_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 6, fb: -6, lean: 0, tip: 4, rHx: 13, rHy: -30, lHx: 12, lHy: -42, wa: 84, k0: -46, k1: 60, by: 15, bx: 0, tl: -2, mx: 2, my: 0, wt: 0 })), P = { idle: b({}) }; P.home = P.idle;
  P.skDeck = b({ adv: 1, drop: 8, lean: 4, tip: 12, tl: -6, by: 12, rHy: -26, lHy: -34 }); P.skHome = b({ adv: 0.2, lean: -4, tl: -6, by: 18 });
  // ---- over the pole
  P.skRun = b({ adv: 0.8, drop: 5, lean: 10, tip: -4, tl: 6, by: 14, rHx: 16, rHy: -34, lHx: 2, lHy: -34, wa: 12, k0: -40, k1: 64 });
  P.skPlant = b({ adv: 1, drop: 7, lean: 8, ff: 12, fb: -10, tl: 10, by: 10, mx: 12, rHx: 20, rHy: -44, lHx: 14, lHy: -36, wa: 62, k0: -34, k1: 62 });
  P.skVault = b({ adv: 1, mx: 40, my: 44, lean: -14, tip: -10, ff: 14, fb: 4, ffy: 18, fby: 16, rHx: 12, rHy: -30, lHx: 6, lHy: -22, wa: 96, k0: -24, k1: 72, tl: -8, by: 9 });
  P.skKick = b({ adv: 1, mx: 70, my: 2, lean: -20, tip: -10, ff: 28, fb: 25, ffy: 24, fby: 18, rHx: -8, rHy: -32, lHx: -12, lHy: -24, wa: 112, k0: -20, k1: 60, tl: -6, by: 12 }); P.skKickF = b({ mx: 62, my: 14, ff: 18, fb: 8, ffy: 14, lean: -8 }, P.skKick);
  P.skOver = b({ adv: 1, mx: 46, my: 40, lean: -12, tip: -12, ff: 8, fb: -6, ffy: 12, fby: 10, rHx: -2, rHy: -56, lHx: 4, lHy: -50, wa: -118, k0: -20, k1: 66, tl: -2, by: 14 });
  P.skSlam = b({ adv: 1, mx: 48, my: -14, drop: 8, lean: 15, tip: 10, ff: 16, fb: -13, rHx: 20, rHy: -28, lHx: 12, lHy: -30, wa: 14, k0: -24, k1: 58, by: 15 }); P.skSlamF = b({ drop: 12, rHy: -20, lHy: -23, wa: 20 }, P.skSlam);
  P.skHop = b({ adv: 1, mx: 22, my: 26, lean: 8, ffy: 10, fby: 12, ff: 6, fb: -4, rHx: 14, rHy: -38, lHx: 6, lHy: -32, wa: 70, by: 15 });
  // ---- the wave
  P.skReach = b({ lean: -6, tip: -6, rHx: 8, rHy: -44, lHx: 12, lHy: -52, wa: 66, tl: -6 }); P.skDig = b({ drop: 8, lean: 12, tip: 8, ff: 12, fb: -10, rHx: 22, rHy: -24, lHx: 12, lHy: -38, wa: 54, k0: -34, k1: 70, tl: 9, by: 8 });
  P.skTurn = b({ drop: 9, lean: -13, tip: -8, ff: 14, fb: -8, rHx: 0, rHy: -26, lHx: 10, lHy: -38, wa: 138, k0: -34, k1: 66, tl: -15, by: 14 }); P.skTurnF = b({ wa: 160, tl: -19, by: 24, rHx: -5 }, P.skTurn); P.skRise = b({ tl: -10, by: 26, drop: 4, lean: -4 });
  // ---- the hook, and the boot
  P.skCast = b({ lean: -12, tip: -8, drop: 3, rHx: -10, rHy: -44, lHx: 2, lHy: -40, wa: -20, k0: -50, k1: 60, tl: -6 }); P.skHook = b({ lean: 16, drop: 7, ff: 14, fb: -12, mx: 12, rHx: 24, rHy: -38, lHx: 10, lHy: -34, wa: 2, k0: -30, k1: 96, tl: 7 });
  P.skPull = b({ lean: -14, drop: 8, ff: 16, fb: -6, mx: -6, rHx: 4, rHy: -34, lHx: 10, lHy: -38, wa: -8, k0: -44, k1: 48, tl: -5 });
  P.skTip = b({ mx: -14, lean: -7, drop: 6, tl: 12, rHx: 2, rHy: -44, lHx: -6, lHy: -38, wa: 84 }); P.skBoot = b({ mx: -14, lean: -12, drop: 4, ff: 7, ffy: 17, tl: 17, rHx: -6, rHy: -40, lHx: -10, lHy: -34, wa: 98 }); P.skPunt = b({ mx: 2, lean: -15, drop: 3, ff: 30, ffy: 22, fb: -4, tl: 24, rHx: -12, rHy: -44, lHx: -12, lHy: -32, wa: 110 }); P.skPuntF = b({ ff: 24, ffy: 14, tl: 12 }, P.skPunt);
  // ---- the iron over the side
  P.skStoop = b({ drop: 12, lean: 14, tip: 20, rHx: 15, rHy: -14, lHx: 9, lHy: -13, wt: 1, tl: 2 }); P.skHeft = b({ lean: -10, tip: -14, rHx: 4, rHy: -58, lHx: -3, lHy: -56, wt: 1, tl: -9, by: 18 });
  P.skDrop = b({ lean: 15, tip: 12, drop: 3, ff: 12, fb: -10, rHx: 23, rHy: -40, lHx: 17, lHy: -40, tl: 10, wt: 0.2 }); P.skDropF = b({ lean: 17, tip: 22, rHy: -26, lHy: -26 }, P.skDrop); P.skHaul = b({ lean: -13, drop: 9, rHx: 5, rHy: -30, lHx: -2, lHy: -26, tl: -7, wt: 0.2, by: 13 });
  // ---- run down
  P.skBack = b({ adv: -0.15, lean: 10, drop: 7, ff: 12, fb: -10, tl: -10, rHx: 18, rHy: -36, lHx: 8, lHy: -42, wa: 52 }); P.skBackB = b({ adv: -0.34, lean: 14, drop: 12, tl: -17, by: 22, rHx: 12, rHy: -26, lHx: 3, lHy: -34, wa: 40, tip: -4 }, P.skBack);
  P.skRam = b({ adv: 1, lean: -10, drop: 11, ff: 15, fb: -9, tl: 13, by: 17, rHx: -8, rHy: -34, lHx: -2, lHy: -40, wa: 162, k0: -30, k1: 60 }); P.skRamF = b({ tl: -8, by: 23, lean: 8, tip: 16 }, P.skRam);
  // ---- turned over
  P.skLook = b({ tip: -20, lean: -5, rHy: -38, lHy: -50, tl: -5, by: 20 }); P.skSky = b({ adv: 1, bx: 36, by: 112, drop: 8, lean: 2, tip: 20, tl: -7, wa: 4, k0: -38, k1: 42, rHx: 12, rHy: -28, lHx: -4, lHy: -30 }); P.skSkyB = b({ tl: -22, by: 116 }, P.skSky);
  P.skRoll = b({ adv: 1, bx: 36, by: 108, tl: -166, mx: -24, my: -56, lean: 6, tip: -20, ff: 3, fb: -8, ffy: 6, rHx: -4, rHy: -56, lHx: 5, lHy: -56, wa: 92, k0: -40, k1: 44 }); P.skRollF = b({ tl: -184, by: 96 }, P.skRoll);
  P.skHangH = b({ adv: 0.2, by: 62, tl: -184, mx: -20, my: -56, lean: -3, tip: -8, ff: 5, fb: -5, ffy: 4, rHx: -4, rHy: -56, lHx: 5, lHy: -56, wa: 92, k0: -40, k1: 44 }); P.skHang = b({ adv: 0, by: 60 }, P.skHangH);
  P.guard = b({ drop: 6, lean: -7, tip: 2, rHx: 13, rHy: -38, lHx: 6, lHy: -30, wa: -62, k0: -40, k1: 46, tl: -6 });
  P.daze = b({ drop: 9, lean: 10, tip: 30, rHx: 13, rHy: -24, lHx: 10, lHy: -36, wa: 78, tl: 9, by: 5 });
  P.arRide = b({ lean: 6, tl: 5, by: 34, wa: 70 }); P.flHit = b({ lean: -15, tip: -20, drop: 2, rHx: -8, rHy: -48, lHx: 12, lHy: -50, wa: 60, tl: -13, by: 15 }); P.flSit = b({ drop: 21, lean: 4, tip: 34, ff: 10, fb: -8, rHx: 13, rHy: -14, lHx: 8, lHy: -18, wa: 60, tl: 4, by: 2 }); P.flGo = b({ by: 150 }, P.flSit);
  return P;
})();
const skfIron = (h, R) => { prPart(); prPoly([clbOff(h, -8, 2), clbOff(h, -6, -9), clbOff(h, 6, -9), clbOff(h, 9, 2), clbOff(h, 6, 7), clbOff(h, -6, 7)], R.iron, 1); prLine(clbOff(h, -5, -8), clbOff(h, 5, -8), R.iron.h, true); prPart(); prCap(clbOff(h, -3, -11), clbOff(h, 3, -11), 1.4, 1.4, R.iron); };
edgArt('skiffman', SKF_POSES, p => {
  const ch = castRamps(SKFK), R = SKFK.R, G = clbRig(SKFK, p), c = { x: p.bx, y: -p.by }, dx = Math.round(p.bx + p.mx), dy = Math.round(-p.by - p.my - 2), aboard = Math.abs(p.my) < 3, T = Math.cos(p.tl * D2R); prBegin(-84 + Math.min(0, Math.round(p.bx)), -Math.ceil(Math.max(0, p.by + p.my) + 116), 148 + Math.max(0, Math.round(p.bx)), 18 + Math.max(0, Math.round(-p.by)));
  const stick = () => { const q = clbStick(G.hand, p.wa, p.k0, p.k1, 1.6, R.wood); prPart(); prCap(q(p.k1 - 6), q(p.k1), 2.2, 1.6, R.iron); prPart(); prChain([q(p.k1 - 3), q(p.k1 + 3, 1), q(p.k1 + 4, 6), q(p.k1 - 1, 8)], [1.4, 1.4, 1.2, 0.6], R.iron); }, far = p.wa > 40 && p.wa < 130 || p.wa < -90;
  const hull = castAt(c, p.tl); if (T > 0) { prPart(); prPoly([hull(-38, -7), hull(38, -8), hull(30, -2), hull(-30, -2)], R.punt, 0.4); }
  PR.ox -= dx; PR.oy -= dy;
  clbBody(SKFK, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'lead', handF: 'lead', leg: 'cloth', legF: 'clothF', boot: 'iron',
    back() { if (far && p.wt < 0.1) stick(); },
    mid() { const b = { x: G.lean * 0.3, y: G.hipY }, y = aboard ? 3 : Math.min(-4, G.hipY + 18), w = aboard ? 13 : 10, sw = p.sw * 0.7; prPart(); prPoly([clbOff(b, -6, -3), clbOff(b, 6, -3), { x: w - sw * 0.4, y }, { x: -w - sw, y: y + (aboard ? 0 : 2) }], R.cloth, 0.9); for (const k of [-7, -2, 4, 9]) edgFold(clbOff(b, k * 0.5, -1), { x: k * w / 10 - sw * 0.7, y: y - 1 }, R.cloth[k === -2 || k === 9 ? 'l' : 'd']); },
    held() { for (const s of [-1, 1]) { const q = { x: G.sR.x + (s > 0 ? 5 : -1), y: G.sR.y + 1 }; prPart(); prPoly([clbOff(q, -7, -2), clbOff(q, 6, -3), clbOff(q, 7, 6), clbOff(q, 1, 9), clbOff(q, -8, 7)], s > 0 ? R.cloth : R.clothF, 0.9); edgFold(clbOff(q, -2, 0), clbOff(q, -3, 8), R.cloth.l); } if (!far && p.wt < 0.1) stick(); if (p.wt > 0.7) skfIron(clbMix(G.hand, G.handL, 0.5), R); } });
  PR.ox += dx; PR.oy += dy;
  const h = edgHull(c, p.tl, 46, 12, R, R.punt, 20, 12), e = h.T[14], q = T > 0 ? 1 : -1; prPart(); prChain([e, clbOff(e, 3, -6 * q), clbOff(e, 9, -7 * q)], [1.4, 1.3, 1], R.iron);
  const l = clbOff(e, 9 - p.sw * 0.3, 1 + (q < 0 ? 12 : 0)); prPart(); prPoly([clbOff(l, -3.6, -5), clbOff(l, 3.6, -5), clbOff(l, 4.4, 4), clbOff(l, -4.4, 4)], R.iron, 0.7); for (let y = -3; y < 3; y++) for (let x = -2; x < 3; x++) prDot(clbOff(l, x, y), EDG_FIRE[Math.abs(x) + Math.abs(y) < 3 ? 3 : 2]);
  if (T > 0 && p.by > 6) edgDrip(h.B[3], h.B[10], 13, Math.min(26, p.by - 2), p.tm, 3);
}, {
  hitY: 48, rim: '#ffd8a0', art: { high: true, tall: 106, wide: 78, hitY: 48, front: 34, face: { x: 4, y: -78 }, stepSfx: 'skfCreak', mass: 1.3 },
  // The boat rides a swell that isn't there, and he rides the boat. Now and then he lifts the pole out and sets it again
  live(p, q, still) { const s = Math.sin(q * 1.3); p.by += 3.4 * s; p.tl += 2.6 * Math.cos(q * 1.3); p.lean -= 1.8 * Math.cos(q * 1.3 - 0.3); p.tip += 2 * Math.sin(q * 1.3 - 0.8); const k = castBump(q % 6.5, 3, 4.8, 0.5, 0.4) * still; p.rHy -= 9 * k; p.lHy -= 7 * k; p.rHx += 3 * k; p.wa -= 14 * k; p.lean -= 3 * k; },
  state(v, p, t, a, w) {
    if (v.u.stance === 'skHang' && !a) { const s = Math.sin(t * 1.7); p.lean += 5 * s; p.ff += 4 * Math.sin(t * 5); p.fb -= 4 * Math.sin(t * 5); p.by += 2 * Math.sin(t * 1.2); }
    // (2026-12-22) Come Aboard: the boat runs in with the pole, so the hook is on their belt as it lands (it caught them from half a field away)
    if (a && a.id === 'skfAboard') { const L = a.blows[0].L, h = View.of(a.blows[0].tgt || a.target), k = t < L ? easeIn(clamp((t - L + 0.36) / 0.36, 0, 1)) : 1 - smooth(clamp((t - L - 0.2) / 0.66, 0, 1)); if (h && k > 0) { const T = w(castAt(clbOff(clbRig(SKFK, p).hand, p.bx + p.mx, -p.by - p.my - 2), p.wa)(p.k1)), o = w({ x: 0, y: 0 }), i = w({ x: 1, y: 1 }); if (t <= L || !v.skfRun) v.skfRun = { x: (h.x - T.x) / (i.x - o.x), y: (h.y + (h.lift || 0) - 20 - T.y) / (i.y - o.y) }; p.bx += v.skfRun.x * k; p.by -= v.skfRun.y * k; }
      if (h && t > L && h.skfK > 0) { const H = w(clbOff(clbRig(SKFK, p).hand, p.bx + p.mx, -p.by - p.my - 2)), d = Math.max(0, p.k1 - Math.max(26, Math.abs(h.x - H.x) + 9)); p.k1 -= d; p.k0 -= d; } }          // (and hauls it in through his hands, them on the end of it)
    const G = clbRig(SKFK, p), dx = p.bx + p.mx, dy = -p.by - p.my - 2, h = clbOff(G.hand, dx, dy), u = castAt(h, p.wa), bow = castAt({ x: p.bx, y: -p.by }, p.tl); v.skfTip = w(u(p.k1)); v.skfHand = w(h); v.skfBoat = w({ x: p.bx, y: -p.by }); v.skfBow = w(bow(48, -20));
    const by = !a ? 0 : a.id === 'skfPole' && a.bi === 0 ? 1 : a.id === 'skfRam' ? 2 : a.id === 'skfBail' ? 1 : 0; if (v.skfBy !== by) { v.skfBy = by; if (v.clbTr) v.clbTr.length = 0; }
    if (by === 1) clbTrail(v, t, w({ x: dx + p.ff, y: dy - p.ffy }), w({ x: dx + p.ff + 5, y: dy - p.ffy - 5 })); else if (by === 2) clbTrail(v, t, w(bow(40, 2)), w(bow(50, -24))); else clbTrail(v, t, w(u(p.k1 * 0.55)), w(u(p.k1)));
  },
});
NUM_STYLE.skiffman = { slant: 0.04, line: '#071014', drop: '#12262c', fill: ['#ffffff', '#d8f2ff', '#5aa4dc', '#2c629c', '#16304e'] };
// whoever is in the boat stands in the front of it
{
  // (2026-12-22) and his boot lands on them there, not on the empty spot they left
  const ca0 = View.contactAt; View.contactAt = function (a) { const h = a && a.id === 'skfBail' && this.of(a.target); return h ? { x: h.x - this.dirOf(a.actor) * 5, y: h.y + (h.lift || 0) - 22 } : ca0.apply(this, arguments); };
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po0.call(this, v, t), F = this.F; if (!F || v.u.side !== 'hero') return r; const u = skfHost(F, v.u), dt = v.skfCT == null ? 0 : clamp(t - v.skfCT, 0, 0.1); v.skfCT = t; if (u) v.skfHv = this.of(u);
    const act = F.act && F.act.actor === v.u; v.skfK = clamp((v.skfK || 0) + (u && !act ? dt / 0.4 : -dt / 0.35), 0, 1); const b = v.skfHv && v.skfHv.skfBoat; if (v.skfK > 0 && b) { const k = smooth(v.skfK), B = v.skfHv; r.dx = (r.dx || 0) + Math.round((b.x + View.dirOf(B.u) * 27 - v.u.x) * k); r.dy = (r.dy || 0) + Math.round((b.y - 5 - v.u.y) * k - Math.sin(k * Math.PI) * 16); } return r;
  };
}

// ---------------------------------------------------------------- effects
// a fall of water from A to B (points that may move), w wide, g how far down it has got 0..1
function skfPour(q, A, B, w, g, t, o = 1) { edgStream(q, k => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }), k => w * (0.42 + 0.3 * k), g, t, o, { n: Math.max(3, Math.round(w / 3.4)), fat: w > 20 ? 1.5 : 0.8 }); }
ART.skiffman.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows, wet = s => (b, x, y, o, v) => Fx.kind('edgSplash', { x: v.u.x, y: v.u.y - 4, fy: v.u.y, s, t0: b.L, life: 0.7, seed: b.i + 3 });
  if (id === 'skfPole') { at('c', T0 + 0.3, T => play('skfCreak', T)); at('p', T0 + 0.84, T => { play('edgTap', T, { k: 0.7 }); play('edgWind', T, { dur: 0.3 }); }); edgStreak(X, 0, 0.13, 0.28, EDG_WATER.slice().reverse()); edgLand(X, 0, { snd: 'edgHeavy', amp: 3, spray: EDG_DUST }); X.pre(1, 0.2, 'w', (b, T) => play('edgSwish', T, { k: 0.8 })); edgStreak(X, 1, 0.18, 0.34, ['#ffffff', '#ffe4a0', '#b07c48', '#4a2a16'], { wide: 1 }); edgLand(X, 1, { snd: 'skfCrack', amp: 5.4, any: (b, x, y, o, v) => Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 9, t0: b.L, life: 0.8, seed: 3 }) }); at('d', B[1].L + 0.96, T => play('skfCreak', T)); }
  if (id === 'skfWake') {
    at('d', T0 + 0.6, T => play('skfCreak', T)); at('e', T0 + 1.0, T => { const p = av.skfTip; if (p) Fx.kind('edgSplash', { x: p.x, y: p.y, fy: u.pulY, s: 0.7, t0: T, life: 0.6, seed: 5 }); play('edgWater', T, { k: 0.8 }); });
    // a wave of its own for each turn of the boat, straight at whoever it's for, and it breaks just past them
    B.forEach((b0, i) => X.pre(i, 0.36, 'g', (b, T, v) => { if (!v) return; play('skfWave', T, { k: 1 + i * 0.08 }); if (i) { play('skfCreak', T - 0.1, { k: 0.9 }); const p = av.skfTip; if (p) Fx.kind('edgSplash', { x: p.x, y: p.y, fy: u.pulY, s: 0.6, t0: T, life: 0.5, seed: 5 + i }); } const L = b.L, h = v.u, sx = u.x + dir * 40, sy = u.pulY, hy = h.pulY || h.y, P = s => { const k = (s - T) / (L - T); return k < 1 ? { x: lerp(sx, h.x, k), y: lerp(sy, hy, smooth(clamp(k * 1.5, 0, 1))) } : { x: h.x + dir * (s - L) * 220, y: hy }; };
      edgDo(T, L - T + 0.36, (q, uu, dt, tt) => { const end = clamp((tt - L) / 0.36, 0, 1), rise = clamp(dt / 0.2, 0, 1); const p = P(tt); edgSurge(q, p.x - dir * 6, p.y, dir, 56 * rise * (1 - 0.7 * end), 62 * rise, tt, 1 - end, { seed: 3 + i }); }, { hitBehind: v.u }); }));
    B.forEach((b, i) => edgLand(X, i, { snd: 'edgWater', amp: 3, spray: EDG_WATER.slice().reverse(), any: wet(0.8) }));
  }
  if (id === 'skfAboard') { at('s', T0 + 0.9, T => play('edgSwish', T, { k: 0.9, dur: 0.36 })); edgStreak(X, 0, 0.2, 0.3, EDG_IRON); X.hit(0, (b, x, y, o) => { if (o) return; play('skfCatch', b.L); shake(b.L, 2); Fx.star({ x, y, t0: b.L, size: 8 }); }); }
  if (id === 'skfBail') { at('c', T0 + 0.3, T => play('skfCreak', T)); at('d', T0 + 0.8, T => play('skfCreak', T, { k: 0.8 })); X.pre(0, 0.14, 'w', (b, T) => play('edgSwish', T)); X.hit(0, (b, x, y, o, v) => { if (o) return; const px = v.x - dir * 5, py = v.y + (v.lift || 0) - 22; Fx.star({ x: px, y: py, t0: b.L, size: 11 }); Fx.spray({ x: px, y: py, ang: dir > 0 ? 0 : 180, n: 14, speed: 210, t0: b.L, tones: EDG_DUST }); shake(b.L, 5.6, 0.22); play('edgHeavy', b.L); }); at('l', B[0].L + 0.36, T => { const h = B[0].tgt || a.target; play('edgHeavy', T, { k: 0.8 }); Fx.kind('krFloorRing', { x: h.x, y: h.pulY || h.y, r: 24, t0: T, life: 0.4, floor: true, seed: 2 }); for (const s of [1, -1]) Fx.dust({ x: h.x + s * 8, y: h.pulY || h.y, dir: s, n: 9, t0: T }); }); }
  if (id === 'skfMoor') {
    at('c', T0 + 0.4, T => play('edgIron', T, { k: 0.7 })); X.pre(0, 0.24, 'd', (b, T, v) => { if (!v) return; play('edgWind', T, { dur: 0.26, k: 1.5 }); const st = {}, s2 = {}, A = av.skfHand || { x: u.x + dir * 24, y: u.y - 60 }, A0 = { x: A.x, y: A.y }; edgDo(T, 0.24 + 1.0, (q, uu, dt, tt) => { const k = clamp((tt - T) / (b.L - T), 0, 1), r = clamp((tt - b.L - 0.5) / 0.5, 0, 1), F = { x: v.u.x, y: (v.u.pulY || v.u.y) - 8 }, H = av.skfHand || A0, p = r > 0 ? { x: lerp(F.x, H.x, r), y: lerp(F.y, H.y, r) - 20 * Math.sin(r * Math.PI) } : { x: lerp(A0.x, F.x, k), y: lerp(A0.y, F.y, k * k) - 20 * Math.sin(k * Math.PI) }; clbLine(q, st, clbHang(H, { x: p.x, y: p.y - 10 }, k < 1 ? -4 : 5 * (1 - r), 14), L => clbRope(L, 0.9, CLB_ROPE), '#ffe4a0'); if (r < 1) clbStamp(q, s2, 'i', [-16, -18, 16, 14], () => skfIron({ x: 0, y: 0 }, EDG_RAMP), p.x, p.y, { rim: '#ffd8a0' }); }); });
    edgLand(X, 0, { snd: 'ancCrash', amp: 6.5, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x, y: v.u.pulY || v.u.y, n: 16, t0: b.L, life: 0.9, seed: 4 }); if (o) { play('ancCrash', b.L); shake(b.L, 5); } } });
  }
  if (id === 'skfRam') {
    at('c', T0 + 0.3, T => play('skfCreak', T, { k: 0.8 })); at('d', T0 + 0.9, T => play('skfCreak', T, { k: 0.65 })); X.pre(0, 0.32, 'r', (b, T) => { play('edgWind', T, { dur: 0.36, k: 1.6 }); play('edgWater', T); edgDo(T, 0.6, (q, uu, dt, tt) => { const p = av.skfBoat; if (!p) return; for (let i = 0; i < 26; i++) { const z = j => hash2(i, j, 5), L = 20 + 50 * z(1), y = p.y - 36 + 50 * z(2), o = (1 - uu) * (z(3) < 0.8 ? 1 : 0); const x = p.x - dir * (26 + 60 * ((z(4) + dt * 3) % 1)); A1FX.ln(q, x, y, x - dir * L, y, EDG_WATER[i % 3 ? 3 : 4], o, i % 3 ? 1 : 2); A1FX.ln(q, x, y + 1, x - dir * L * 0.7, y + 1, EDG_WATER[1], o, 1); } }); });
    edgStreak(X, 0, 0.3, 0.4, EDG_WATER.slice().reverse(), { wide: 1 }); edgLand(X, 0, { snd: 'skfCrack', amp: 8, spray: EDG_WATER.slice().reverse(), any: (b, x, y, o, v) => { wet(1.4)(b, x, y, o, v); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 12, dx: dir * 80, t0: b.L, life: 0.9, seed: 6 }); } });
  }
  if (id === 'skfCapsize') {
    at('c', T0 + 0.3, T => play('skfCreak', T, { k: 0.7 })); at('u', T0 + 0.6, T => play('edgWind', T, { dur: 0.8, k: 0.8 }));
    B.forEach((b0, i) => { X.pre(i, 0.2, 'p', (b, T, v) => { if (!v) return; play('skfCreak', T, { k: 1.2 }); play('skfWave', T); edgDo(T, 0.72, (q, uu, dt, tt) => { const p = av.skfBoat; if (!p) return; const F = { x: v.u.x, y: v.u.pulY || v.u.y }, g = clamp((tt - T) / 0.2, 0, 1), o = 1 - clamp((tt - b.L - 0.22) / 0.3, 0, 1); skfPour(q, { x: p.x, y: p.y + 6 }, F, 34, g * g, tt, o); }, { hitBehind: v.u }); }); edgLand(X, i, { snd: 'edgWater', amp: 6, spray: EDG_WATER.slice().reverse(), any: wet(1.7) }); });
  }
};
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit); if (e.type === 'skfTide' && v) { Sfx.play(e.high ? 'pulUp' : 'skfCreak', 0, { k: 0.7 }); if (!e.high) Sfx.play('edgWater', 0.2, { k: 0.6 }); } if (e.type === 'skfOn' && !e.kept) { Sfx.play('skfCreak', 0.36, { k: 0.8 }); Sfx.play('edgHeavy', 0.4, { k: 1.2 }); } return r; }; }
ARRIVE.skiffman = { len: 2.8, keys: [[0, 'arRide', 0], [0.7, 'skDig', 0.5], [1.3, 'skTurn', 0.5], [2.0, 'skRise', 0.5], [2.76, 'idle', 0.5]], at(v, s) { const k = 1 - smooth(clamp(s / 2, 0, 1)); return { dx: Math.round(-View.dirOf(v.u) * 250 * k), dy: -Math.round(90 * k) }; }, cues: [[0.1, () => Sfx.play('skfCreak', 0, { k: 0.8 })], [0.7, () => Sfx.play('edgWater', 0, { k: 0.8 })], [1.2, () => Sfx.play('skfCreak')], [2.1, () => Sfx.play('skfCreak', 0, { k: 1.2 })]] };
// he sits down in the bottom of it, and it goes up without him steering
FALL.skiffman = { len: 3.6, lie: 0, keys: [[0, 'flHit', 0.1, 'out'], [0.5, 'flHit', 0], [1.0, 'flSit', 0.44, 'in'], [1.9, 'flSit', 0], [3.6, 'flGo', 1.6, 'in']], cues: [[0.2, () => Sfx.play('skfCreak', 0, { k: 0.7 })], [0.96, (V, v, t) => { Sfx.play('edgHeavy'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 24, y: v.u.pulY || v.u.y, dir: s, n: 8, t0: t }); }], [1.9, () => Sfx.play('pulUp')], [2.2, () => Sfx.play('skfCreak', 0, { k: 0.8 })]] };
Object.assign(SOUNDS, {
  skfCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 11; i++) S.burst(t + i * 0.03 * (1 + 0.05 * i), { dur: 0.02, f: (210 + 18 * i) * k, q: 9, gain: 0.15 }); S.thump(t + 0.04, { f0: 110 * k, f1: 70, dur: 0.16, gain: 0.12 }); },
  skfCrack(S, t) { S.burst(t, { dur: 0.026, f: 1100, q: 0.9, gain: 0.46 }); S.burst(t + 0.02, { dur: 0.03, f: 620, q: 1.4, gain: 0.34 }); S.thump(t, { f0: 180, f1: 40, dur: 0.24, gain: 0.6 }); },
  skfCatch(S, t) { S.ring(t, { f: 720, dur: 0.4, gain: 0.12, parts: [1, 2.76] }); S.burst(t, { dur: 0.02, f: 1800, q: 1, gain: 0.26 }); S.thump(t, { f0: 180, f1: 70, dur: 0.12, gain: 0.3 }); },
  skfWave(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 500, f1: 1900, q: 0.6, gain: 0.3, attack: 0.3 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 300, f1: 700, q: 0.6, gain: 0.24, attack: 0.2 }); },
});
clbIcons(A => {
  A.skfIn = { pal: { a: '#ffffff', b: '#dcc47c', c: '#606876', d: '#5aa4dc' }, rows: ['...a...', '..aaa..', '...a...', 'cbbbbbc', '.ccccc.', 'd.d.d.d', '.d.d.d.'] };
  A.skfOver = { pal: { b: '#dcc47c', c: '#606876', d: '#5aa4dc', e: '#b8e4fa' }, rows: ['..ccc..', '.ccccc.', 'cbbbbbc', '.e.d.e.', '.d.e.d.', '.e.d.e.', 'd..e..d'] };
});
