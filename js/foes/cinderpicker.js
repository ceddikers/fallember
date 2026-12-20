'use strict';
// THE CINDER PICKER's body (moves: cinderpicker-moves.js; effects: cinderpicker-fx.js). The look picked 2026-12-19 (B, the Runner:
// tools/stair-people.js, docs/look/foes/area3act1/1-cinder-picker.png). Head and torso in pixel letters, the limbs, the pan, the bucket
// and the ends of her kerchief in code.
//
// Pose channels over cast.js's (x+ toward the party):
//   rHx rHy  the near hand, always on the pan      wa  the way the pan points (-90 up, 0 at the party, 180 behind)
//   yw  the pan swung round her, level (90 toward us, 0 at the party)      pf  the flat of it turned to us 0..1      np  it's not in her hand
//   tw  the far hand on the handle too      lHx lHy  where it is when it isn't      lf  it's in front of her
//   go gait  running      fl  facing the party (0: going home)
// and worked out as she goes (state()): pan (embers in it), sc (the kerchief's ends), coal (a coal over her far hand; -1 none)

const CDRK = { hip: 18, sh: 11.6, thigh: 8.2, shin: 8.6, headUp: 28,
  pal: { a: '#2c1610', s: '#6a4028', S: '#98643e', T: '#c8946a', e: '#0a0608', w: '#f4f2ec', c: '#1a1410', C: '#4a3828', d: '#7c6044', D: '#b0906a', q: '#4a0c0c', r: '#8c2018', R: '#d84428', Q: '#ff9468', k: '#0c0808', K: '#241614', L: '#4a2c24', g: '#503010', G: '#c88830', O: '#ffd880', W: '#e8dcc8', V: '#a89478' },
  ramps: { skin: ['#2c1610', '#6a4028', '#98643e', '#c8946a'], red: ['#4a0c0c', '#8c2018', '#d84428', '#ff9468'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], iron: ['#0b0b10', '#24252f', '#4a4c5c', '#a4a8ba'], ironIn: ['#08080c', '#16161e', '#2c2c38', '#5c5c6c'], trou: ['#0c0e14', '#1e2430', '#343e50', '#58667c'], trouF: ['#080a0e', '#141820', '#222a36', '#3c4656'], shirt: ['#5a4c40', '#a89478', '#e8dcc8', '#ffffff'], shirtF: ['#3c322a', '#746454', '#a89478', '#d0c0a8'] } };
const CDR_HEAD = (L => { const r = L.slice(); while (r.length < 19) r.unshift(''); return r.map(s => (s + '.'.repeat(24)).slice(0, 24)); })(['..........rRRRRr........', '.......rrRRQQQRRRr......', '......rRRQQQRRRRRRr.....', '....qrRRRRRRRRRRRRRr....', '...qrRRRgGGGgGGGGgrr....', '...qrRRgGOOGGGOOOGG.....', '..qrR.KKgGGGgGGGGg......', '..qr.kKLKSSSSSSSSS......', '.qr..kKLKSSSSSSSSSS.....', '.q...kKKsSeeSSSSee......', '......kKsSeeSSTSee......', '.......ksSSSSSTSSs......', '.........sSSwwwwSs......', '..........asSSSSs.......', '...........asSSa........', '............sSs.........']);
const CDR_TORSO = ['.....VsSSsV.....', '...VVWSSWVV.....', '..1Cd33443d3C1..', '..1Cd33443dCC1..', '.12CdddddddC321.', '.12CdDDDDddC321.', '.12CdDDDDddC321.', '..1CdDDDDddC21..', '..1CddddddCC21..', '..1CddddddCC21..', '..cCCCCCCCCCCc..', '..cCGCCCCCGCCc..', '...V2333333V21..', '..V233444433V1..', '..V233444433V1..', '.V233443.344V21.'].map(r => r.replace(/[1234]/g, c => ({ 1: 'V', 2: 'V', 3: 'W', 4: 'W' }[c])));
const CDR_L = 24, CDR_W = 14;          // the handle from her hand to the dish, and how wide the dish is

const CDR_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 9, fb: -8, lean: 3, tip: 4, drop: 2, rHx: -5, rHy: -31, lHx: 14, lHy: -27, wa: -152, yw: 0, pf: 0, np: 0, tw: 0, lf: 0, go: 0, gait: 0, pan: 0, sc: 142, coal: -1, shut: 0 });
const CDR_POSES = (function () {
  const b = (o, from = CDR_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  // ---- off at a run, low, the pan trailing; and home again the same way
  P.scSet = b({ drop: 7, lean: 9, ff: 12, fb: -12, rHx: -8, rHy: -26, wa: -164, lHx: 10, lHy: -18, tip: 8 });
  P.scRun = b({ adv: 1, go: 1, drop: 3, lean: 10, tip: 6, rHx: -9, rHy: -25, wa: -168, lHx: 12, lHy: -24 });
  P.cdrHome = b({ go: 1, fl: 0, drop: 2, lean: 8, tip: 4, rHx: -6, rHy: -29, wa: -156, lHx: 12, lHy: -24 });
  // ---- Scoop. Over the top, the lip down on the boards, under the ember; up with it and a look; then the pan goes through somebody
  P.scLow = b({ adv: 1, drop: 4, lean: 5, ff: 14, fb: -12, rHx: 3, rHy: -36, wa: -82, tw: 1, tip: 6 });
  P.scDip = b({ adv: 1, drop: 10, lean: 14, ff: 18, fb: -15, rHx: 10, rHy: -24, wa: 13, tw: 1, tip: 14 });
  P.scLift = b({ adv: 1, drop: 4, lean: 4, ff: 13, fb: -11, rHx: 7, rHy: -22, wa: -10, tw: 1, tip: 10 });
  P.scCarry = b({ go: 1, drop: 4, lean: 8, rHx: 5, rHy: -23, wa: -14 }, P.scLift);
  P.scWind = b({ adv: 1, drop: 9, lean: -3, ff: 10, fb: -14, rHx: -7, rHy: -18, wa: 3, tw: 1, tip: 2 });
  P.scHit = b({ adv: 1, drop: 3, lean: 10, ff: 19, fb: -16, rHx: 15, rHy: -30, wa: -42, tw: 1, tip: -4 });
  P.scHitF = b({ drop: 0, lean: 6, rHx: 11, rHy: -41, wa: -82, fby: 3 }, P.scHit);
  P.scEase = b({ adv: 1, drop: 4, lean: 3, ff: 11, fb: -10, rHx: 4, rHy: -28, wa: -70, tw: 0.4 });
  // ---- Fling. A look in the pan; right round behind her; and out flat
  P.flLook = b({ drop: 3, lean: 5, tip: 14, rHx: 6, rHy: -23, wa: -12, lHx: 14, lHy: -33, ff: 10, fb: -8 });
  P.flWind = b({ drop: 4, lean: -5, tip: -2, rHx: -9, rHy: -29, wa: -158, tw: 0.2, lHx: 16, lHy: -31, ff: 13, fb: -9, ffy: 3 });
  P.flWindB = b({ drop: 7, lean: -9, rHx: -12, rHy: -26, wa: -184, ff: 12, fb: -11, ffy: 6 }, P.flWind);
  P.flThrow = b({ drop: 6, lean: 12, tip: 2, rHx: 15, rHy: -31, wa: -34, lHx: -4, lHy: -22, ff: 19, fb: -15 });
  P.flThru = b({ drop: 9, lean: 15, tip: 8, rHx: 14, rHy: -24, wa: 14, lHx: -8, lHy: -24, fby: 4 }, P.flThrow);
  P.flEase = b({ drop: 4, lean: 5, rHx: 5, rHy: -22, wa: -10, ff: 12, fb: -9 });
  // ---- Pan Flat. Round from behind her, the flat of it first; then over the top with both hands
  P.paSide = b({ adv: 1, drop: 6, lean: -5, ff: 10, fb: -13, rHx: -9, rHy: -24, wa: 2, yw: 172, pf: 0.4, tw: 1, tip: 2 });
  P.paSwat = b({ adv: 1, drop: 5, lean: 9, ff: 17, fb: -14, rHx: 13, rHy: -27, wa: -6, yw: 12, pf: 1, tw: 1, tip: 4 });
  P.paSwatF = b({ lean: 7, rHx: 10, rHy: -28, yw: -42, pf: 0.8, fby: 3 }, P.paSwat);
  P.paUp = b({ adv: 1, drop: 1, lean: -2, ff: 9, fb: -9, rHx: 0, rHy: -44, wa: -112, tw: 1, tip: -4 });
  P.paTop = b({ drop: -1, lean: -6, rHx: -5, rHy: -46, wa: -150, ffy: 5, ff: 12 }, P.paUp);
  P.paDown = b({ adv: 1, drop: 10, lean: 15, ff: 19, fb: -14, rHx: 12, rHy: -27, wa: 12, tw: 1, tip: 12 });
  P.paDownF = b({ drop: 11, rHy: -24, wa: 14, fby: 3 }, P.paDown);
  P.paEase = b({ adv: 1, drop: 5, lean: 5, ff: 12, fb: -10, rHx: 4, rHy: -24, wa: -30, tw: 0.5 });
  // ---- Hot Handful. In the bucket with her bare hand; up it goes, up it goes, up it goes; and away
  P.hhDip = b({ lf: 1, drop: 4, lean: 1, tip: 18, lHx: -4, lHy: -15, ff: 8, fb: -9 });
  P.hhOut = b({ lf: 1, drop: 1, lean: 1, tip: 2, lHx: 11, lHy: -24, ff: 8, fb: -8 });
  P.hhA = b({ lHx: 13, lHy: -22, drop: 3, lean: 2 }, P.hhOut);
  P.hhB = b({ lHx: 16, lHy: -25, drop: 2, lean: 4, ffy: 3, ff: 10 }, P.hhOut);
  P.hhBack = b({ lf: 1, drop: 5, lean: -7, tip: -4, lHx: -8, lHy: -36, ff: 13, fb: -10, ffy: 4 });
  P.hhThrow = b({ lf: 1, drop: 5, lean: 11, tip: 2, lHx: 20, lHy: -33, ff: 18, fb: -14 });
  P.hhThru = b({ drop: 8, lean: 14, lHx: 15, lHy: -18, tip: 8, fby: 4 }, P.hhThrow);
  P.hhBlow = b({ lf: 1, drop: 3, lean: 3, tip: 12, lHx: 9, lHy: -29, ff: 9, fb: -8 });
  // ---- dazed, coming in, falling
  P.cdrDaze = b({ drop: 9, lean: 8, tip: 22, ff: 13, fb: -12, rHx: 6, rHy: -22, wa: 12, lHx: 4, lHy: -38 });
  P.cdrReady = b({ drop: 6, lean: 8, tip: 4, ff: 12, fb: -11, rHx: 2, rHy: -25, wa: -44, lHx: 13, lHy: -24 });
  P.cdrGuard = b({ drop: 5, lean: -2, tip: 2, rHx: 8, rHy: -28, wa: -76, tw: 0.8, ff: 11, fb: -10 });
  P.arRun = b({ go: 1, drop: 3, lean: 10, tip: 4, rHx: -8, rHy: -27, wa: -160, lHx: 12, lHy: -24 });
  P.arSkid = b({ drop: 9, lean: -9, ff: 18, fb: -9, rHx: -4, rHy: -33, wa: -120, lHx: 16, lHy: -33, tip: -2 });
  P.arSpin = b({ drop: 3, lean: 2, rHx: 6, rHy: -33, wa: -30 });
  P.arSpinB = b({ drop: 2, lean: 0, rHx: 3, rHy: -36, wa: 208 });
  P.flHit = b({ drop: 2, lean: -11, tip: -16, ff: 14, fb: -6, ffy: 6, rHx: 6, rHy: -38, wa: -100, np: 1, lHx: 14, lHy: -38, shut: 1 });
  P.flSit = b({ drop: 15, lean: -8, tip: 0, ff: 19, fb: 13, rHx: -12, rHy: -13, np: 1, lHx: -5, lHy: -14, shut: 1 });
  P.flClang = b({ tip: 22, lean: -2, drop: 16, rHx: -9, rHy: -13 }, P.flSit);
  P.flDone = b({ tip: 34, lean: 6, drop: 16, rHx: -2, rHy: -15, lHx: 6, lHy: -15, ff: 21, fb: 15 }, P.flSit);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function cdrRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go, 0, 1);
  if (go > 0) { const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph); q.ff = lerp(p.ff, 2 + 13 * s, go); q.fb = lerp(p.fb, -1 - 13 * s, go); q.ffy = go * Math.max(0, c) * 7; q.fby = go * Math.max(0, -c) * 7; q.drop = p.drop + go * 2.4 * Math.abs(s); q.rHy = p.rHy + go * 1.5 * Math.abs(c); q.lHx = p.lHx - go * 7 * s; q.lHy = p.lHy + go * 2 * s; }
  const G = castRig(CDRK, q); G.q = q; const a = p.wa * D2R, y = p.yw * D2R, lv = Math.cos(a), d = G.d = { x: lv * Math.cos(y), y: Math.sin(a) + lv * Math.sin(y) * 0.42 }, l = Math.hypot(d.x, d.y) || 0.01; G.len = Math.max(0.3, l); G.ux = d.x / l; G.uy = d.y / l;
  const fit = (s, h, m) => { const D = Math.hypot(h.x - s.x, h.y - s.y); return D > m ? clbMix(s, h, m / D) : h; };
  G.hand = fit(G.sR, G.hand, 21.4); G.u = (k, s = 0) => ({ x: G.hand.x + k * G.len * G.ux - s * G.uy, y: G.hand.y + k * G.len * G.uy + s * G.ux });
  if (p.tw > 0) G.handL = clbMix(G.handL, G.u(d.x > 0 ? 8 : -8), smooth(clamp(p.tw, 0, 1))); G.handL = fit(G.sL, G.handL, 21.4);
  const el = (s, h) => clbMix(clbBend(s, h, 11, 11, -1), clbBend(s, h, 11, 11, 1), smooth(clamp((h.x - s.x + 5) / 10, 0, 1)));          // (an elbow hangs, whichever side the hand is)
  G.elR = el(G.sR, G.hand); G.elL = el(G.sL, G.handL);
  G.behind = d.x < -0.25 && p.yw < 60; G.dish = G.u(CDR_L + CDR_W * 0.5, -1); G.bucket = { x: G.front.H.x - 8, y: Math.min(G.front.H.y + 6, -5.5) }; return G;
}
// the pan: the handle, the dish (its hollow always up, its flat toward us when pf), and what's in it
function cdrPan(G, p, R, t) {
  const { u } = G, s = clamp(G.ux * 3, -1, 1), D = (s < 0 ? -1 : 1) * Math.max(1.2, Math.abs(s) * 5), L = CDR_L, W = CDR_W, n = Math.ceil(p.pan - 0.01), w1 = W * G.len;
  prPart(); prCap(u(-15), u(L), 1.1, 1, R.wood); prLine(u(-13, -0.5), u(L - 1, -0.5), R.wood.l, true); prPart(); prCap(u(L - 5), u(L + 2, 0.6), 1.5, 1.5, R.iron);
  if (p.pf > 0.3) {          // the flat of it: a round iron dish, dented
    const c = u(L + W * 0.5, 0), rx = Math.max(4, w1 * 0.56), ry = lerp(3, 6.6, p.pf), N = 18, ring = k => Array.from({ length: N }, (_, i) => { const an = i / N * TAU, x = Math.cos(an) * rx * k, y = Math.sin(an) * ry * k; return { x: c.x + x * G.ux - y * G.uy, y: c.y + x * G.uy + y * G.ux }; });
    prPart(); prPoly(ring(1), R.iron, 0.7); prPart(); prNoRim(); prPoly(ring(0.72), R.ironIn, 0.8); for (const [x, y] of [[-2, 1], [2, -2], [3, 2]]) prDot(clbOff(c, x, y), R.iron.l); return;
  }
  for (let i = 0; i < Math.min(2, n); i++) clbEmber(u(L + W * (i ? 0.68 : 0.34), -D / 5 * (1.6 + 0.5 * Math.sin(t * 5 + i * 2))), 2.6, 1);
  prPart(); prPoly([u(L, -0.8 * D / 5), u(L + W, -0.8 * D / 5), u(L + W - 2.4, D - D / 5), u(L + W - 5, D), u(L + 4, D), u(L + 1.6, D - D / 5)], R.iron, 0.9); prLine(u(L, -0.8 * D / 5), u(L + W, -0.8 * D / 5), n ? CLB_G[3] : R.iron.h, true); if (n) { prLine(u(L + 2, 0.4 * D / 5), u(L + W - 2, 0.4 * D / 5), CLB_G[2], true); prLine(u(L + 4, D - D / 5), u(L + W - 5, D - D / 5), CLB_G[1], true); }
}

ART.cinderpicker = {
  rest: 'idle', facing: 'left', poses: CDR_POSES, mass: 0.85, stride: 24, stepSfx: 'cdrStep', noSwing: true, hz: 60, hitY: 26, hitX: 4, front: 14, tall: 60, wide: 50, face: { x: 3, y: -36 },
  shoulder: () => ({ x: 0, y: -30 }),
  hurt: (h, p) => ({ lean: p.lean - 8, tip: p.tip - 12, drop: p.drop + 2, ffy: 3, rHy: p.rHy - 4, wa: p.wa + 12, lHx: p.lHx - 4, lHy: p.lHy - 8 }),
  // Standing by: up and down on her toes, never still. Now and then she flips a coal out of the bucket and catches it on the way past.
  // An ember on the boards: she's half-way to it already. Aimed at: the pan comes up in front of her
  idle(p, t, id, c) {
    const v = c && c.cdrV, q = t + id * 1.9, hop = Math.abs(Math.sin(q * 3.3)), dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
    const A = v ? v.cdrW || (v.cdrW = { k: 0, a: 0, t }) : { k: 0, a: 0, t }, dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (v && v.cdrSees ? dt : -dt) / 0.35, 0, 1); A.a = clamp(A.a + (c && c.aimed ? dt : -dt) / 0.16, 0, 1);
    const mix = (P, k) => { for (const n of ['drop', 'lean', 'tip', 'ff', 'fb', 'rHx', 'rHy', 'wa', 'tw', 'lHx', 'lHy']) p[n] = lerp(p[n], P[n], k); };
    p.drop += 1.6 * hop; p.rHy += 0.6 * hop; p.wa += 3 * Math.sin(q * 3.3); p.lHy += 1.4 * Math.sin(q * 3.3 + 1); p.lean += 0.6 * Math.sin(q * 1.6); p.fby += 1.8 * Math.max(0, Math.sin(q * 3.3)); p.ffy += 1.8 * Math.max(0, -Math.sin(q * 3.3));
    const w = smooth(A.k) * (1 - dz), aim = smooth(A.a) * (1 - dz), T = q % 8.5, j = castBump(T, 4, 6.1, 0.3, 0.3) * (1 - w) * (1 - aim) * (1 - dz); p.coal = -1;
    if (j > 0) { const P = T < 4.55 ? CDR_POSES.hhDip : CDR_POSES.hhA; mix(P, j); p.lf = 1; if (T > 4.5 && T < 5.85) { const k = (T - 4.65) / 1.0; p.coal = T < 4.65 ? 0.1 : k < 1 ? 26 * 4 * k * (1 - k) : 0.1; p.tip -= 10 * castBump(T, 4.7, 5.6, 0.2, 0.2); if (T > 5.62) p.coal = -1; } }
    if (w > 0) { mix(CDR_POSES.cdrReady, w); p.drop += 1.4 * hop * w; p.lean += 1.6 * Math.sin(t * 6.6) * w; }
    if (aim > 0) mix(CDR_POSES.cdrGuard, aim);
    if (dz > 0) { mix(CDR_POSES.cdrDaze, dz); p.lean += 4 * Math.sin(t * 2) * dz; p.tip += 5 * Math.sin(t * 2 - 0.6) * dz; p.lHy += Math.sin(t * 2) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, S = v.cdrS || (v.cdrS = { n: u.pan || 0, a: 142, t }), dt = clamp(t - S.t, 0, 0.1); S.t = t; v.cdrSees = !mine && View.F && emfFree(View.F).length > 0;
    S.n = u.pan || 0; p.pan = S.n;
    // the kerchief's ends stream out behind her, and hang when she's still
    const dg = View.dragOf(v, t) * (p.fl > 0.5 ? 1 : -1), want = clamp(142 + 44 * clamp(p.go, 0, 1) + dg * 4.5 - p.lean * 0.8, 96, 214); S.a += (want - S.a) * (1 - Math.exp(-dt * 9)); p.sc = S.a + 3 * Math.sin(t * 3.1 + u.id);
    if (mine) p.coal = -1;
    if (mine && a.id === 'cdrHand') { const s = t - a.t0; if (s > 0.36 && s < 1.7) { const k = ((s - 0.5) / 0.3) % 1; p.coal = s < 0.5 || s > 1.42 ? 0.1 : 13 * 4 * k * (1 - k); } }
    // (where the pan has just been: the streak behind it)
    { const G = v.cdrG = cdrRig(p), L = v.cdrTr || (v.cdrTr = []), d = View.dirOf(u) * (v.flip ? 1 : -1), w = q => ({ x: v.x + d * q.x, y: v.y - (v.lift || 0) + q.y }); v.cdrDish = w(G.dish); v.cdrPalm = w(G.handL); L.push({ t, a: w(G.u(CDR_L - 2)), b: w(G.u(CDR_L + CDR_W)), hot: S.n > 0 }); while (L.length && (L[0].t < t - 0.2 || L[0].t > t)) L.shift(); }
    v.cdrP = p;
  },
  draw(p, st, o = {}) {
    const ch = castRamps(CDRK), R = CDRK.R, G = cdrRig(p), t = p.sc * 0.2;
    prBegin(-72, -108 - Math.round(p.air || 0), 72, 12);
    // the ends of the kerchief, off the back of her head
    { const n = { x: G.headX + 4, y: G.headY + 11 }; for (const s of [0, 1]) { const q = clbCurve(n, p.sc + (p.sc > 165 ? s * 12 : s * 22), 8, 2.6, 0.5 - 0.3 * clamp((p.sc - 150) / 40, 0, 1), 18, s + p.sc * 0.06); prPart(); prChain(q, q.map((_, i) => 1.8 - i * 0.12), R.red); } }
    if (G.behind && !p.np) cdrPan(G, p, R, t);
    const armL = () => { castArm(G.sL, G.elL, G.handL, R.shirtF, R.skin, 1.9); };
    if (!p.lf) armL();
    for (const [L, W] of [[G.back, R.trouF], [G.front, R.trou]]) { prPart(); prCap(L.H, L.K, 2.7, 2.4, W); prPart(); prCap(L.K, L.F, 2.3, 1.8, W); prPart(); prCap(clbOff(L.F, -0.6, 0), clbOff(L.F, 2.8, 0.3), 1.4, 1.1, R.wood); }
    castTorso(CDRK, G, CDR_TORSO, ch);
    prPart(); prArtRot(CDR_HEAD, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (p.lf > 0.5) armL();
    if (p.coal >= 0) clbEmber({ x: G.handL.x + 1.5, y: G.handL.y - 3 - p.coal }, 2.3, 1);
    if (!G.behind && !p.np) cdrPan(G, p, R, t);
    castArm(G.sR, G.elR, G.hand, R.shirt, R.skin, 2.1);
    // the bucket at her hip, always with a few in it
    { const u = castAt(G.bucket, 92 + p.lean * 1.2 + clamp((p.sc - 142) * 0.35, -14, 20)); clbEmber(u(-5, 1), 2); clbEmber(u(-5, -2), 1.8); prPart(); prPoly([u(-5, -5), u(-5, 5), u(5, 3.4), u(5, -3.4)], R.iron, 0.95); prLine(u(-5, -5), u(-5, 5), R.iron.h, true); prLine(u(0, -4), u(0, 4), R.iron.d, true); }
    sprKeep(st, true, o.tint, '#ffc890');
  },
};
smoothArt(ART.cinderpicker, { lag: { wa: 0.02 }, hold: { lean: 0.6, tip: 0.8 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.cinderpicker = { slant: 0, line: '#1a0c08', drop: '#4a0c0c', fill: ['#fff2b8', '#ffb060', '#f0602c', '#b83420', '#5c140c'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'cinderpicker') c.cdrV = v; return c; };
}
