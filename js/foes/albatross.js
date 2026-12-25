'use strict';
// THE ALBATROSS, drawn (area 5 act 2, docs/plan/82 section 4). A real wandering albatross: a white head with a long pale pink bill and a dark brow, a heavy white body finely barred with gray, and wings that are mostly forearm,
// a hand's breadth across and over three meters from end to end, white underneath with black ends, black on top. It hangs on the wind with hardly a beat. Names start with alb. Moves: albatross-moves.js, effects: albatross-fx.js
const ALB = {
  wht: a5R(['#3c4866', '#7484a4', '#b0c0d4', '#dce8f0', '#fbffff', '#ffffff']), shade: a5R(['#28324c', '#56668a', '#8c9cba', '#b8c8da', '#e0ecf4']), bill: a5R(['#5c2c34', '#a4606c', '#e0a4a0', '#fcd8c8', '#fffaf0']), foot: a5R(['#4c3440', '#8c6470', '#c49ca0', '#ecd0cc']),
  pri: WNDR(['#05060c', '#12141f', '#262a3a', '#565e78']), sec: WNDR(['#0a0c14', '#1c2030', '#363c50', '#6c7690']), cov: WNDR(['#1a1e2c', '#3a4256', '#6c7890', '#b4c0d0']), patch: WNDR(['#4c5870', '#8c9cb4', '#ccd8e4', '#ffffff']), arm: WNDR(['#343c50', '#6c7a92', '#b4c2d2', '#f4fafc']),
  uPri: WNDR(['#0a0c16', '#20243a', '#3c445c', '#7884a0']), uSec: WNDR(['#48546e', '#8494b0', '#bccada', '#f0f6fa']), uCov: WNDR(['#606e8a', '#a0b0c6', '#d8e4ee', '#ffffff']), uArm: WNDR(['#5c6a84', '#a4b4c8', '#e0eaf2', '#ffffff']), ink: PK('#0a0a14'), brow: PK('#3c4458'), lit: PK('#ffffff'), bar: PK('#8c9cb4'), dk: PK('#8c5058'), pk: PK('#f0b0a8'),
};
// hh: how high its middle is; ba: the way its body points; hx hy ha: its head from its middle, and the way the bill points; f1 f2 f3 / n1 n2 n3: the far wing and the near one, the way each part of it points (upper arm, forearm, hand);
// up: 1 as high up as it hangs, 0 down where you are (albHigh). fl2 nl: how much of each you can see (1 all of it); cd: how far round its quills hang; bk: how far it's leaning (both wings and the body); ft: feet out; fold: 1 the wings are shut
const ALB_B = Object.assign({}, EDG_STAND, { hh: 62, ba: -8, hx: 19, hy: -7, ha: 6, f1: -58, f2: -42, f3: -26, n1: 128, n2: 142, n3: 158, fl2: 1, nl: 1, cd: 0, bk: 0, ft: 0, fold: 0, ruf: 0, glr: 0, up: 1 }), ALB_POSES = {};
{
  const P = ALB_POSES, W = (n, o, m) => { P[n] = Object.assign({}, m ? P[m] : ALB_B, o); };
  // on the wind
  W('idle', {}); W('guard', { ba: -20, hx: 16, hy: -10, ha: 12, f1: -76, f2: -60, f3: -40, n1: 146, n2: 160, n3: 172, hh: 66 });
  W('hurt', { ba: -34, hx: 12, hy: -14, ha: -30, f1: -100, f2: -84, f3: -118, n1: 98, n2: 84, n3: 118, hh: 56, ruf: 1 }); W('daze', { ba: 14, hx: 17, hy: 6, ha: 52, f1: -30, f2: 6, f3: 38, n1: 118, n2: 98, n3: 82, hh: 40, ruf: 0.4 });
  // round and away; along the floor; into somebody, with the bill and the edge of the wing
  W('tnA', { ba: -26, hx: 15, hy: -12, ha: -14, f1: -88, f2: -76, f3: -60, n1: 104, n2: 112, n3: 126, hh: 70 }); W('tnB', { ba: -18, hx: 17, hy: -10, ha: -4, f1: -72, f2: -58, f3: -44, n1: 116, n2: 124, n3: 138, hh: 68 });
  W('gl', { ba: 2, hx: 21, hy: -3, ha: 4, f1: -40, f2: -30, f3: -18, n1: 150, n2: 160, n3: 170, hh: 30, glr: 1, up: 0 }); W('skA', { ba: -14, hx: 13, hy: -9, ha: 10, f1: -66, f2: -52, f3: -44, n1: 158, n2: 176, n3: 190, hh: 33, glr: 1 }, 'gl'); W('skB', { ba: 12, hx: 25, hy: 3, ha: 14, f1: -118, f2: -140, f3: -156, n1: 128, n2: 148, n3: 164, hh: 28, glr: 1 }, 'gl');
  // up
  W('upA', { ba: -46, hx: 14, hy: -16, ha: -40, f1: -112, f2: -96, f3: -78, n1: -148, n2: -134, n3: -112, hh: 58 }); W('upB', { ba: -52, hx: 13, hy: -17, ha: -48, f1: 28, f2: 48, f3: 76, n1: 128, n2: 112, n3: 90, hh: 64 }, 'upA'); W('dvU', { ba: -70, hx: 8, hy: -20, ha: -68, f1: -30, f2: 40, f3: 78, n1: -170, n2: 128, n3: 100, hh: 60, fl2: 0.9, nl: 0.9 });
  // and straight down: the wings half shut, all of it behind the bill
  W('dv', { ba: 72, hx: 7, hy: 20, ha: 76, f1: 6, f2: -92, f3: -106, n1: 156, n2: -104, n3: -100, hh: 34, fl2: 0.92, nl: 0.92, cd: 0, glr: 1, up: 0 }); W('sl', { ba: 50, hx: 13, hy: 14, ha: 56, f1: -22, f2: -48, f3: -72, n1: 164, n2: -168, n3: -146, hh: 30, glr: 1, up: 0 }); W('sl2', { ba: 26, hx: 17, hy: 4, ha: 40, f1: -34, f2: -56, f3: -84, n1: 176, n2: -160, n3: -136, hh: 25, ft: 0.7, glr: 1, up: 0 });
  // down, next to somebody
  W('brk', { ba: -48, hx: 13, hy: -14, ha: -8, f1: -84, f2: -64, f3: -40, n1: -142, n2: -128, n3: -154, hh: 34, ft: 1, up: 0 }); W('sit', { ba: -12, hx: 15, hy: -19, ha: 8, hh: 14, ft: 1, fold: 1, up: 0 }); W('look', { ba: -14, hx: 18, hy: -14, ha: 26, hh: 14, ft: 1, fold: 1, up: 0 });
  // beaten: it drops, catches itself just over the floor, and goes
  W('fa1', { ba: 46, hx: 12, hy: 14, ha: 60, f1: -96, f2: -110, f3: -92, n1: -138, n2: -118, n3: -96, hh: 40, ruf: 1 }); W('fa2', { ba: 6, hx: 20, hy: 1, ha: 10, f1: -34, f2: -26, f3: -12, n1: 156, n2: 166, n3: 176, hh: 22, up: 0 });
}
// with somebody else on its side it hangs higher up, out over the middle, where it isn't behind them
const albHigh = u => (u && u.albHi ? 8 : 0);
// one wing. S where it leaves the body, A the way its three parts point, L how much of it shows, cd the way its quills hang, un: its white side
function albWing(S, A, L, cd, un, sw) {
  const K = ALB, C = c => (un ? [K.uPri, K.uSec, K.uCov, K.uArm] : [K.pri, K.sec, K.cov, K.arm])[c], E = castAt(S, A[0])(15 * L), W = castAt(E, A[1])(21 * L), H = castAt(W, A[2])(11 * L), n1 = 8, n2 = 13, near = (a, b, k) => { const d = ((b - a) % 360 + 540) % 360 - 180; return a + d * k; }, fan = k => near(cd, A[2], Math.pow(k, 0.7) * 0.97) + sw * k;
  for (let i = n1 - 1; i >= 0; i--) { const k = i / (n1 - 1); sfkFeather(clbMix(W, H, 0.05 + 0.95 * k), fan(k), (11 + 9 * Math.sin(Math.PI * (0.18 + 0.44 * k))) * (0.6 + 0.4 * L), 1.9, C(0), 0, 0.35); }
  for (let i = n2 - 1; i >= 0; i--) { const k = i / (n2 - 1), q = k < 0.34 ? clbMix(S, E, 0.12 + k * 2.6) : clbMix(E, W, (k - 0.34) / 0.66); sfkFeather(q, near(cd, A[1], 0.1 * k) + sw * 0.4 * k, 11.5 - 1.2 * k, 2, un ? K.uSec : K.sec, 0, 0.9); if (un && i % 2 === 0) { prPart(); prNoRim(); const c = castAt(q, near(cd, A[1], 0.1 * k)); prCap(c(9.6), c(11.4 - 1.2 * k), 1, 0.8, K.uPri); } }
  for (let i = 15; i >= 0; i--) { const k = i / 15, q = k < 0.3 ? clbMix(S, E, k / 0.3) : k < 0.78 ? clbMix(E, W, (k - 0.3) / 0.48) : clbMix(W, H, (k - 0.78) / 0.22); sfkFeather(q, k < 0.78 ? near(cd, A[1], 0.16 * k) : fan((k - 0.78) / 0.22 * 0.8), 7.4 - 1.8 * k, 2.1, un ? K.uCov : k > 0.12 && k < 0.42 ? K.patch : K.cov, 0, 0.9); }
  prPart(); prChain([S, E, W, H], [3.6, 2.8, 2.2, 1], C(3)); return { E, W, H };
}
const albMid = p => ({ x: 0, y: -p.hh }), albTip = (S, A, L) => { const E = castAt(S, A[0])(15 * L), W = castAt(E, A[1])(21 * L), H = castAt(W, A[2])(11 * L); return castAt(H, A[2])(13); };
const albRig = p => { const c = albMid(p), ba = p.ba + p.bk * 0.35, u = castAt(c, ba); return { c, ba, u, h: { x: p.hx, y: p.hy - p.hh }, F: [p.f1 + p.bk, p.f2 + p.bk, p.f3 + p.bk], N: [p.n1 + p.bk, p.n2 + p.bk, p.n3 + p.bk], Sf: u(5, -4), Sn: u(3, -1), cd: ba + 180 + p.cd }; };
function albDraw(p, st) {
  const K = ALB, G = albRig(p), { u, ba, h } = G, sw = clamp(p.sw || 0, -8, 8), q = castAt(h, p.ha), shut = p.fold > 0.5; prBegin(-86, -178, 92, 30);
  if (!shut) albWing(G.Sf, G.F, p.fl2, G.cd, true, sw);
  // its feet
  if (p.ft > 0.05) for (const [x, d] of [[-3, -1], [1, 1]]) { const a = u(x, 6), b = shut ? { x: a.x + 1 + d, y: 0 } : castAt(a, ba + 96 - 34 * p.ft)(10 * p.ft + 3); prPart(); prNoRim(); prCap(a, b, 1.3, 1, K.foot); prPart(); prNoRim(); const t = castAt(b, shut ? 4 : ba + 62 - 50 * p.ft); prPoly([t(-1.5, -1), t(7, -1.6), t(6, 0.6), t(7.4, 2.6), t(-1, 1.4)], K.foot, 0.6); }
  // the tail, then all of the body in one long shape, and its neck running into its head without a corner
  for (let i = 4; i >= 0; i--) sfkFeather(u(-15, -1.6 + i * 0.9), ba + 172 + i * 4 - sw * 0.5, 11, 2.2, i % 2 ? K.sec : K.pri, 0, 0.8);
  const nk = clbMix(u(12, -3), h, 0.5); a5Mass([['c', u(-15, -0.6), u(-3, 0.6), 3.2, 8], ['c', u(-4, 0.6), u(7, 0), 8.2, 7.6], ['c', u(7, -0.4), nk, 7.2, 5.6], ['c', nk, h, 5.6, 4.7], ['c', h, q(2.4, -0.3), 4.8, 4]], K.wht, { soft: 2, seed: 5, dir: (ba + 180) * D2R, len: 6, grain: 0.1 });
  for (let i = 0; i < 16; i++) { const a = u(-12 + (i % 8) * 2.6, (i < 8 ? 1.5 : 4.6) + hash2(i, 3) * 1.6); prDot(a, K.bar); if (i % 3 === 0) prDot(clbOff(a, 1, 0), K.bar); }
  if (p.ruf > 0.2) for (let i = 0; i < 7; i++) { const a = u(-8 + i * 3, -7 + Math.abs(i - 3) * 0.5); sfkFeather(a, ba + 196 + i * 9, 5 + 3 * p.ruf, 1.4, K.patch, 0, 0.4); }
  // the head: the brow, the eye under it, the long bill with its hook
  prPart(); prPoly([q(3, -2.9), q(7, -2.5), q(13, -2.2), q(16.4, -2.4), q(18.6, -0.8), q(18.4, 2.8), q(16.6, 1.6), q(13, 1.7), q(4, 2.7)], K.bill, 0.7); prLine(q(4, -2.1), q(15.6, -1.7), K.lit, true); prLine(q(7.4, -0.9), q(10, -0.9), K.dk, true); prLine(q(17.6, 0), q(17.7, 1.8), K.pk, true); prLine(q(4, 2), q(14, 1.2), K.dk, true);
  prPart(); prNoRim(); prCap(q(-0.6, -2.4), q(3.4, -1.4), 0.9, 0.5, a5R(['#28304a', '#3c4660', '#56627e'])); clbSpeck(q(1.4, -0.7), K.ink, 0, true); clbSpeck(q(2.3, -0.5), K.ink, 0, true); clbSpeck(q(1.6, 0.2), K.ink, 0, true); prDot(q(2.4, -1.1), K.lit); prPart(); prNoRim(); prCap(q(-3.4, 1), q(-2, 1.8), 0.8, 0.6, a5R(['#e8b4b0', '#f4ccc4', '#ffe4dc']));
  if (!shut) albWing(G.Sn, G.N, p.nl, G.cd, Math.cos((p.n2 + p.bk) * D2R) * Math.sin(ba * D2R) - Math.sin((p.n2 + p.bk) * D2R) * Math.cos(ba * D2R) > 0.35, sw);
  else { const a = u(8, -2.6), b = u(-6, -4.4), c = u(-22, -3); for (let i = 5; i >= 0; i--) sfkFeather(clbMix(b, c, i / 6), ba + 178 + i, 13 - i, 1.8, K.pri, 0, 0.4); for (let i = 7; i >= 0; i--) sfkFeather(clbMix(a, b, i / 7), ba + 168 + i, 10, 2.2, i < 3 ? K.patch : K.cov, 0, 0.9); prPart(); prChain([a, clbMix(a, b, 0.5), b], [3, 3.2, 2.6], K.cov); }
}
a5Art('albatross', ALB_POSES, albDraw, { rim: '#e8f4ff', piv: 62, hitY: 60, hitX: 4, stride: 90, lamp: { k: 0.75 }, smooth: { hold: {} },
  live(p, q, k) {          // it leans one way and then the other, and its wingtips give. Now and then it looks down at you
    if (p.fold > 0.5) { p.hy += 0.8 * Math.sin(q * 1.7) * k; return; } const g = p.glr > 0.5 ? 0.35 : 1, c = q % 7.4; p.hh += 3.4 * Math.sin(q * 1.15) * k * g; p.bk += 6 * Math.sin(q * 0.62) * k * g; p.f3 += 7 * Math.sin(q * 1.15 - 0.9) * k; p.n3 -= 7 * Math.sin(q * 1.15 - 0.9) * k; p.f2 += 2.4 * Math.sin(q * 1.15 - 0.5) * k; p.n2 -= 2.4 * Math.sin(q * 1.15 - 0.5) * k; p.sw += 2 * Math.sin(q * 5.2) * k; if (g === 1 && c > 4.4) { const z = smooth(clamp((c - 4.4) / 0.4, 0, 1)) * (1 - smooth(clamp((c - 6.4) / 0.5, 0, 1))) * k; p.ha += 26 * z; p.hy += 2.4 * z; } },
  state(v, p, t) { { const h = albHigh(v.u) * p.up; if (h) { p.hh += h; const z = h / 8; p.f1 += 16 * z; p.f2 += 12 * z; p.f3 += 6 * z; p.n1 += 16 * z; p.n2 += 12 * z; p.n3 += 6 * z; } } const G = albRig(p), W = clbWorld(v); v.albB = W(castAt(G.h, p.ha)(17)); v.albF = W(albTip(G.Sf, G.F, p.fl2)); v.albN2 = W(albTip(G.Sn, G.N, p.nl)); v.albS = p.fold > 0.5; void t; },
  art: { tall: 96, camTall: 190, wide: 60, front: 16, mass: 0.9, face: { x: 17, y: -68 }, hurt: (h, p) => ({ ba: p.ba - 14, hx: p.hx - 5, hy: p.hy - 5, ha: p.ha - 18, f1: p.f1 - 24, f2: p.f2 - 20, n1: p.n1 - 20, n2: p.n2 - 16, hh: p.hh + 5 }) } });
