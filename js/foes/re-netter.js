'use strict';
// AREAS 1 TO 3, AGAIN: the Eel-Netter (docs/plan/90-areas-1-to-3-again.md). Loaded last. Her rules are in netter-moves.js, her old body and effects in netter.js and netter-fx.js.
//
// What she fights with: rope, brown water, mud, lead, and corks for the one bright color. No blue, no iron, nothing that glows.
//   Haul  the moment. She stays far off, slings the fork on her back and takes the rope in both hands. Two short pulls, hand over hand. She lets it go slack, sets a heel in a joint of the paving, and lies back with all of her: the
//         rope comes up off the wet floor from her end to theirs with the water still hanging off it, and as it comes tight they're both off their feet. The fork comes over her shoulder and rakes the second one.
//   Gig   three stabs, each nearer; the fourth goes in under their feet, a twist, and her weight on the end of the pole: a clod of the shore comes up on the five teeth.
//   Eel   three flops, twice round their shins, and over with them
//   Cast  the net sags over their head and shoulders, the leads swing in, and it draws up into the rope
// Pose channels on top of the old ones: rec  the upper body tipped about the hips (degrees, minus is back)      sl  the fork slung on her back      rop  the rope in her hands      tau  how tight it is      tw  the fork turned about its own pole
const RENT_W = ['#1d1512', '#45362a', '#7d6850', '#bda98a', '#ece2c4'], RENT_M = ['#120c0a', '#2e2018', '#5a4030', '#8c6a4c', '#c4a278'], RENT_G = ['#18200e', '#3a4a1c', '#6a7c30', '#a4b452'], RENT_LEAF = ['#1c0a10', '#5c1418', '#a02a20', '#d8582c'];
const RENT_CH = { rec: 0, sl: 0, rop: 0, tau: 0, tw: 0 };
const RENT_R = typeof a5R === 'function' ? {
  oil: a5R(['#060b0a', '#13201c', '#22382f', '#38564a', '#5c7c6c', '#94b09a']), oilF: a5R(['#040706', '#0c1513', '#172620', '#263c33', '#3c564a']), wad: a5R(['#0b0b08', '#24241a', '#434430', '#6a6848', '#98926a', '#c6bc90']), wadF: a5R(['#070705', '#171710', '#2a2b1e', '#424330', '#605e44']),
  boot: a5R(['#050607', '#13181a', '#28302f', '#46524d', '#7a8a7e']), bootF: a5R(['#040405', '#0c1011', '#1a2020', '#2c3532', '#46524c']), cuff: a5R(['#171207', '#4a4028', '#7c7048', '#b0a270', '#dccf9c']), skin: a5R(['#4a2c24', '#8a5c46', '#bd8a68', '#e2b48c']), strap: a5R(['#160c06', '#3a2414', '#64432a', '#94704a']),
} : null;
if (typeof ART !== 'undefined' && ART.netter) {
  // ---------------------------------------------------------------- the water of the Mere is brown, and an eel is the color of the bottom
  NT_WET.splice(0, 4, '#2a201a', '#5f4e3c', '#a48f6e', '#e2d5b0'); NT_EELC.splice(0, 4, '#060706', '#1f241a', '#565634', '#c2c48c');
  NTK.ramps.eel = ['#070806', '#1f241a', '#4c4c30', '#b0b07c']; NTK.ramps.water = ['#2a201a', '#5f4e3c', '#a48f6e', '#e2d5b0']; NTK.R = null;
  NT_HEAD.forEach((r, i) => { if (r.includes('kk')) NT_HEAD[i] = r.replace('Skk', 'SSS').replace(/k/g, 'S'); });
  FX_KINDS.ntRings = () => {}; FX_KINDS.ntFan = () => {}; FX_KINDS.ntLeads = () => {};
  FX_KINDS.ntSplash = function (q, e, u, dt, t) { if (!e.T) { e.T = RENT_W; e.n = Math.round((e.n || 12) * 1.9); e.lean = Math.abs(e.dir || 0) * 16; e.dir = Math.sign(e.dir || 0) || 1; e.h = (e.h || 26) * 1.1; } return FX_KINDS.reSpray.call(this, q, e, u, dt, t); };
  // what comes off the fork as it's swung: mud, in clots, each falling on from where it was let go
  FX_KINDS.ntTines = (q, e, u, dt) => { e.P.forEach(([x, y, a], i) => { for (let s = -2; s <= 2; s++) { const h = j => hash2(i, s + 9, j + 3); if (h(1) < 0.45) continue; const A = a * D2R, d = dt + 0.02 * (e.P.length - i), X = x - Math.sin(A) * s * 4.2 + (h(2) - 0.5) * 6, Y = y + Math.cos(A) * s * 4.2 + 260 * d * d, r = h(3) > 0.7 ? 2 : 1; if (h(4) < u) continue; q.fillStyle = RENT_M[0]; q.fillRect(Math.round(X), Math.round(Y) + 1, r + 1, r); q.fillStyle = RENT_M[h(5) > 0.5 ? 3 : 2]; q.fillRect(Math.round(X), Math.round(Y), r + 1, r); } }); };

  // ---------------------------------------------------------------- her body: the same bones, with an upper body that can lie back, and the fork on her back when both hands are wanted
  // eslint-disable-next-line no-func-assign
  ntRig = function (p) {
    const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
    if (go > 0) { const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph); q.ff = lerp(p.ff, 1 + 12 * s, go); q.fb = lerp(p.fb, 1 - 12 * s, go); q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 6; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 6; q.drop = p.drop + go * 2.6 * Math.abs(s); q.lean = p.lean + go * 1.6 * s; q.tip = p.tip + go * 2 * Math.abs(s); }
    const G = castRig(NTK, q); G.p = q; const rec = q.rec || 0;
    if (Math.abs(rec) > 0.3) { const r = rec * D2R, c = Math.cos(r), s = Math.sin(r), y0 = G.hipY, rot = P => ({ x: P.x * c - (P.y - y0) * s, y: y0 + P.x * s + (P.y - y0) * c }), h = rot({ x: G.headX + 8, y: G.headY + 16 }); G.sR = rot(G.sR); G.sL = rot(G.sL); G.headX = h.x - 8; G.headY = h.y - 16; }
    G.tip = q.tip + rec * 0.7; G.u = castAt(G.hand, p.wa);
    if (p.two > 0) { const h = G.u(p.lk); G.handL = ntMix(G.handL, h, smooth(clamp(p.two, 0, 1))); }
    const fit = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y), m = 20.5; return d > m ? ntMix(s, h, m / d) : h; };
    G.handL = fit(G.sL, G.handL); if (p.sl > 0.5) G.hand = fit(G.sR, G.hand);
    G.elR = ntElbow(G.sR, G.hand); G.elL = ntElbow(G.sL, G.handL, p.eb);
    const sl = smooth(clamp(p.sl || 0, 0, 1)); G.sf = p.sf;
    if (sl > 0) { const b = { x: G.sR.x - 4, y: G.sR.y + 5 }, a1 = -100 + rec * 0.8 + q.lean * 0.5; let da = ((a1 - p.wa) % 360 + 540) % 360 - 180; if (da > 60) da -= 360; G.u = castAt(ntMix(G.hand, b, sl), p.wa + da * sl); G.sf = lerp(p.sf, 31, sl); }          // (over the shoulder and down behind her, never through her front)
    G.trapA = 102 + p.tr + q.lean * 0.6 + rec * 0.8; G.trap = castAt({ x: G.sR.x - 9, y: G.sR.y - 7 }, G.trapA);
    G.mouth = G.trap(-1); G.point = G.u(G.sf + 15); G.hips = { x: G.lean * 0.1, y: G.hipY - 2 };
    return G;
  };
  const reNtHand = (h, e) => { const a = Math.atan2(h.y - e.y, h.x - e.x) / D2R, u = castAt(h, a); a5Mass([['c', u(-0.6), u(1.4), 1.9, 1.7]], RENT_R.skin, { grain: 0, soft: 0, amb: 0.3 }); };
  const reNtArm = (s, e, h, near) => { a5eSleeve(s, e, h, near ? 3.1 : 2.8, near ? RENT_R.oil : RENT_R.oilF, { k: 0.74, r2: 0.9, cuff: RENT_R.cuff, cw: 1.5, m: { amb: near ? 0.22 : 0.16 } }); reNtHand(h, e); };
  ART.netter.draw = function (p, st, o = {}) {
    const ch = castRamps(NTK), R = NTK.R, G = ntRig(p), q = G.p, t = st.t || 0, y = G.hipY, sx = G.sR.x, sy = G.sR.y, rj = i => (p.rat > 0.05 ? Math.sin(t * 46 + i * 2.4) * 1.5 * p.rat : 0), slung = (p.sl || 0) > 0.5;
    prBegin(-105, -112, 105, 24); if (slung) ntSpear(G.u, G.sf, R, 0); ntTrap(G, p, R, t);
    const front = p.lf > 0.5; if (!front) reNtArm(G.sL, G.elL, G.handL, false);
    // the waders: heavy, creased at the knee, down into rubber boots
    for (const [L, W, B, k] of [[G.back, RENT_R.wadF, RENT_R.bootF, 0], [G.front, RENT_R.wad, RENT_R.boot, 1]]) { a5eTrouser(L.H, L.K, L.F, k ? 4.1 : 3.9, W, { r2: 0.78, m: { amb: k ? 0.2 : 0.14 } }); a5eBoot({ x: L.F.x, y: L.F.y - 0.6 }, B, { s: 0.74, h: 8, t: clamp((L.F.y + 2) * -2.4, 0, 26) }); }
    // the coat: a body with a front and a back to it, along the line from her hips to her shoulders
    const S = { x: (G.sR.x + G.sL.x) / 2, y: (G.sR.y + G.sL.y) / 2 }, hp = { x: 0, y }, Ls = Math.max(8, Math.hypot(S.x - hp.x, S.y - hp.y)), u = castAt(hp, Math.atan2(S.y - hp.y, S.x - hp.x) / D2R);
    const b = clamp(-q.lean * 0.55 - (q.rec || 0) * 0.12 - 5 * clamp(p.go, 0, 1), -10, 9), up = Math.abs(b) * 0.25, fl = Y => Math.min(Y, -1), w = Math.max(0, p.drop - 12) * 0.5;
    const H = [{ x: -11 + b - w, y: fl(y + 9 - up) }, { x: -5 + b * 0.8 - w * 0.5, y: fl(y + 11 - up) }, { x: b * 0.6, y: fl(y + 9) }, { x: 5 + b * 0.5, y: fl(y + 10 - up * 0.5) }, { x: 9 + b * 0.4, y: fl(y + 7) }], T = [u(2, -6), u(2, 6.4), H[4], H[3], H[2], H[1], H[0]];
    a5Mass([['p', T, 5, 0.7]], RENT_R.oil, { dir: 1.5 - b * 0.05, len: 9, wid: 1.8, grain: 0.18, amb: 0.14, folds: [{ p: [u(1, -3), H[1]], w: 3, d: 0.3, sp: false }, { p: [u(1, 2), H[3]], w: 3, d: 0.26, sp: false }] }); ntMesh(T, R, 5, 0.8, 0.9);
    H.forEach((h, i) => (i % 2 ? ntLead(ntOff(h, rj(i) * 0.6, 1.4), R) : ntCork(ntOff(h, rj(i), 1 + rj(i + 3) * 0.5), R, 1.8)));
    a5Mass([['p', [u(Ls + 2, -2), u(Ls + 2, 4), u(Ls - 2, 7.4), u(Ls * 0.4, 7), u(-1.5, 6.6), u(-1.5, -6.4), u(Ls * 0.4, -7), u(Ls - 2, -7.6)], 6, 0.75]], RENT_R.oil, { dir: 1.5, len: 8, wid: 1.8, grain: 0.16, amb: 0.18, folds: [{ p: [u(Ls - 1, 3), u(Ls * 0.45, 4.6), u(0, 2)], w: 2.6, d: 0.24 }, { p: [u(Ls * 0.7, -3), u(1, -4)], w: 2.4, d: 0.2, sp: false }] });
    a5Mass([['c', u(0.6, -6.2), u(0.6, 6.2), 1.5, 1.5]], RENT_R.strap, { grain: 0.1, amb: 0.2 }); a5Mass([['c', u(Ls, -3.4), u(1.6, 5), 1.1, 1.1]], RENT_R.strap, { grain: 0, amb: 0.3 });          // (her belt, and the strap of the trap)
    const N = [-3, 0, 3, 6].map((x, i) => { const z = u(Ls - 1.5 - Math.sin((i + 0.5) / 4 * Math.PI) * 3, x); return { x: z.x + rj(i), y: z.y }; }); ntLine(N, R.net.d); for (const h of N) ntCork(h, R, 1.3);
    prPart(); prArtRot(NT_HEAD, ch, G.headX - 2, G.headY - 3, Math.round(G.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (p.net > 0.05) {          // the net, wet and heavy, folded over the near shoulder and trailing behind her to the floor
      const k = clamp(p.net, 0, 1), dy = G.drop + Math.abs(q.rec || 0) * 0.12, P = [[4, -1], [5, 5], [1, 9], [-2, 17], [-4, 25 - dy], [-8, 31 - dy], [-17 - b * 0.3, 32 - dy], [-20 - b * 0.3, 29 - dy], [-13, 25 - dy], [-10, 14], [-8, 4], [-4, -2]].map(([x, Y]) => ({ x: sx + x * lerp(0.5, 1, k), y: Math.min(sy + Y * k, 1) }));
      a5Mass([['p', P, 4, 0.8]], RENT_R.oilF, { dir: 1.6, len: 8, wid: 1.6, grain: 0.2, amb: 0.12 }); ntMesh(P, R, 4, 1, 0.8);
      for (const i of [2, 3, 4, 6, 7]) ntCork(ntOff(P[i], rj(i), 0), R, 1.9); for (const i of [9, 8, 10]) ntLead(P[i], R);
    }
    if (!slung) ntSpear(p.tw > 0.02 ? (k, s = 0) => { const z = Math.cos(p.tw * Math.PI); return G.u(k, k > G.sf + 0.5 ? s * (0.18 + 0.82 * Math.abs(z)) : s); } : G.u, G.sf, R, p.mud);
    if (p.bun > 0.12) ntBundle(G, p, R);
    if (front) reNtArm(G.sL, G.elL, G.handL, false);
    if (p.mend > 0.1) {          // (a length of the net held up in front of her, the rest of it hanging down)
      const h = G.handL, k = clamp(p.mend, 0, 1), M = [[1, -2], [3, 5], [2, 13], [-3, 18], [-10, 17], [-9, 9], [-4, 3]].map(([x, Y]) => ({ x: h.x + x * lerp(0.4, 1, k), y: h.y + Y * k })); a5Mass([['p', M, 3, 0.7]], RENT_R.oilF, { grain: 0.1 }); ntMesh(M, R, 4, 1, 0.8); ntCork(M[2], R, 1.7); ntCork(M[4], R, 1.7); ntLead(M[3], R); reNtHand(h, G.elL);
    }
    reNtArm(G.sR, G.elR, G.hand, true);
    if (p.wrp > 0.05) {          // the net pulled round the whole of her
      const k = clamp(p.wrp, 0, 1), hx = G.headX + 7, hy = G.headY, bot = lerp(sy + 8, 1, k), P = [{ x: hx - 5, y: hy + 1 }, { x: hx + 4, y: hy }, { x: hx + 10, y: hy + 8 }, { x: hx + 11, y: lerp(hy + 14, bot, 0.6) }, { x: Math.max(hx + 8, 12 * k), y: bot }, { x: 2, y: bot + 1 }, { x: -13 * k - 4, y: bot }, { x: -16, y: lerp(sy, bot, 0.5) }, { x: sx - 9, y: sy - 3 }].map(h => ({ x: h.x, y: Math.min(h.y, 1) }));
      prPart(); ntMesh(P, R, 9, 1, 0.9); ntLine(P.concat(P[0]), R.net.m); for (const i of [0, 2, 4, 6, 8]) ntCork(P[i], R, 1.8); for (const i of [3, 5, 7]) ntLead(P[i], R);
    }
    sprKeep(st, true, o.tint, '#e4dcb8');
  };

  // ---------------------------------------------------------------- poses
  for (const k in NT_POSES) for (const c in RENT_CH) if (typeof NT_POSES[k][c] !== 'number') NT_POSES[k][c] = 0;
  const base = Object.assign({}, NT_POSES.idle, { go: 0, gait: 0, run: 0 }), tug = { sl: 1, rop: 1, lf: 1, eb: 0.7, sf: 21, wa: -100, two: 0, net: 1 };
  const L = {
    // Haul
    haWalk: { adv: 0.24, go: 1, run: 1, lean: 3, drop: 2, tip: 6 },
    haSling: { adv: 0.3, sl: 1, lean: -3, drop: 3, tip: 10, rHx: -6, rHy: -38, lHx: 10, lHy: -20, ff: 9, fb: -8 },
    haStoop: Object.assign({}, tug, { adv: 0.31, rec: 34, lean: 4, tip: 0, drop: 12, ff: 13, fb: -9, rHx: 12, rHy: -9, lHx: 19, lHy: -8 }),
    haRise: Object.assign({}, tug, { adv: 0.3, lean: 1, drop: 5, tip: 8, ff: 11, fb: -10, rHx: 6, rHy: -23, lHx: 17, lHy: -22, tau: 0.35 }),
    haReachA: Object.assign({}, tug, { adv: 0.31, rec: 10, lean: 3, drop: 7, tip: 2, ff: 15, fb: -9, rHx: 21, rHy: -24, lHx: 15, lHy: -22, tau: 0.5 }),
    haPullA: Object.assign({}, tug, { adv: 0.275, rec: -20, lean: -3, drop: 9, tip: 4, ff: 16, fb: -1, rHx: 4, rHy: -21, lHx: 14, lHy: -23, tau: 0.85, rat: 0.2 }),
    haReachB: Object.assign({}, tug, { adv: 0.29, rec: 8, lean: 3, drop: 7, tip: 2, ff: 15, fb: -8, rHx: 10, rHy: -21, lHx: 23, lHy: -24, tau: 0.5 }),
    haPullB: Object.assign({}, tug, { adv: 0.25, rec: -25, lean: -3, drop: 10, tip: 6, ff: 17, fb: 1, rHx: 13, rHy: -22, lHx: 5, lHy: -22, tau: 0.9, rat: 0.3 }),
    haGive: Object.assign({}, tug, { adv: 0.29, rec: 6, lean: 1, drop: 4, tip: 14, ff: 7, ffy: 6, fb: -8, rHx: 9, rHy: -19, lHx: 17, lHy: -18, tau: 0 }),
    haFoot: Object.assign({}, tug, { adv: 0.3, rec: 12, lean: 2, drop: 9, tip: 10, ff: 17, fb: -6, rHx: 14, rHy: -19, lHx: 21, lHy: -18, tau: 0 }),
    haDeep: Object.assign({}, tug, { adv: 0.31, rec: 24, lean: 4, drop: 12, tip: 4, ff: 17, fb: -4, rHx: 18, rHy: -17, lHx: 25, lHy: -17, tau: 0.08 }),
    haHeave: Object.assign({}, tug, { adv: 0.19, rec: -37, lean: -5, drop: 9, tip: -4, ff: 19, fb: 11, rHx: 1, rHy: -19, lHx: 8, lHy: -21, tau: 1, rat: 1, lid: 0.3 }),
    haHeaveF: Object.assign({}, tug, { adv: 0.13, rec: -42, lean: -6, drop: 10, tip: 4, ff: 19, fb: 12, rHx: -2, rHy: -16, lHx: 6, lHy: -18, tau: 1, rat: 0.5 }),
    haUp: { adv: 0.17, sl: 0.6, rop: 0.3, rec: -16, lean: -4, drop: 8, tip: 0, ff: 13, fb: -3, rHx: -7, rHy: -38, lHx: 8, lHy: -24, lf: 1, wa: -112, sf: 22, tau: 0.2 },
    haOver: { adv: 0.36, rec: -14, lean: -5, tip: -4, drop: 3, ff: 13, fb: -10, wa: -122, sf: 24, rHx: -4, rHy: -44, two: 1, lk: -13, lf: 1 },
    haSlap: { adv: 0.52, rec: 20, lean: 7, tip: 2, drop: 9, ff: 18, fb: -13, wa: 12, sf: 26, rHx: 16, rHy: -25, two: 1, lk: -13, lf: 1 },
    haSlapF: { adv: 0.54, rec: 28, lean: 9, tip: 4, drop: 12, ff: 18, fb: -13, wa: 40, sf: 26, rHx: 12, rHy: -20, two: 1, lk: -13, lf: 1 },
    haDrop: { adv: 0.52, lean: 0, drop: 3, tip: 2, ff: 9, fb: -7, wa: -50, sf: 28, rHx: -6, rHy: -23 },
    haTip: Object.assign({}, tug, { adv: 0.12, rop: 0, rec: -62, lean: -6, tip: -8, drop: 12, ff: 19, ffy: 11, fb: 12, fby: 5, lHx: 4, lHy: -44, rHx: -8, rHy: -40, rat: 1, lid: 0.7 }),
    haSit: { adv: 0.09, sl: 1, rec: -26, lean: -4, tip: 14, drop: 20, ff: 20, ffy: 3, fb: 15, lHx: -9, lHy: -10, rHx: -15, rHy: -9, wa: -100, sf: 21, rat: 1, lid: 1 },
    haSitB: { adv: 0.05, sl: 1, rec: -8, lean: -3, tip: 4, drop: 18.5, ff: 18, fb: 13, lHx: -6, lHy: -12, rHx: -12, rHy: -12, wa: -100, sf: 21, rat: 0.6, lid: 0.2 },
    // Gig: the pole straight up and down, the elbows out
    giUp1: { adv: 0.5, go: 0.8, run: 1, two: 1, lk: 11, lf: 1, eb: 1, rHx: 7, rHy: -46, wa: 80, sf: 15, lean: -1, drop: 1, tip: 10 },
    giIn1: { adv: 0.54, two: 1, lk: 11, lf: 1, rec: 18, rHx: 12, rHy: -25, wa: 82, sf: 24, drop: 8, lean: 4, tip: 6, ff: 14, fb: -9, mud: 1 },
    giUp2: { adv: 0.76, go: 0.8, run: 1, two: 1, lk: 11, lf: 1, rHx: 7, rHy: -48, wa: 78, sf: 15, lean: -2, drop: 0, tip: 10 },
    giIn2: { adv: 0.79, two: 1, lk: 11, lf: 1, rec: 20, rHx: 13, rHy: -24, wa: 80, sf: 25, drop: 8, lean: 4, tip: 6, ff: 14, fb: -10, mud: 1 },
    giUp3: { adv: 0.97, go: 0.8, run: 1, two: 1, lk: 11, lf: 1, rHx: 7, rHy: -49, wa: 74, sf: 15, lean: -3, drop: 0, tip: 8 },
    giIn3: { adv: 1, two: 1, lk: 11, lf: 1, rec: 22, rHx: 14, rHy: -23, wa: 76, sf: 26, drop: 9, lean: 4, tip: 6, ff: 15, fb: -10, mud: 1 },
    giUp4: { adv: 1.05, two: 1, lk: 11, lf: 1, rec: -12, rHx: 8, rHy: -55, wa: 58, sf: 14, lean: -4, drop: -2, tip: 4, ff: 11, fb: -9, rat: 0.2 },
    giIn4: { adv: 1.09, two: 1, lk: 11, lf: 1, rec: 28, rHx: 17, rHy: -22, wa: 54, sf: 25, drop: 11, lean: 6, tip: 8, ff: 16, fb: -12, mud: 1, rat: 0.6 },
    giTwist: { adv: 1.09, two: 1, lk: -12, lf: 1, rec: 22, rHx: 16, rHy: -24, wa: 50, sf: 28, drop: 12, lean: 5, tip: 12, ff: 16, fb: -12, mud: 1, tw: 1 },
    giSink: { adv: 1.07, two: 1, lk: -13, lf: 1, rec: 4, rHx: 12, rHy: -26, wa: 40, sf: 30, drop: 13, lean: 1, tip: 14, ff: 16, fb: -11, mud: 1, tw: 1 },
    giHeave: { adv: 1.05, two: 1, lk: -14, lf: 1, rec: -30, rHx: 8, rHy: -19, wa: -40, sf: 26, drop: 11, lean: -4, tip: 0, ff: 18, fb: -4, rat: 1 },
    giHeaveF: { adv: 1.04, two: 1, lk: -14, lf: 1, rec: -36, rHx: 6, rHy: -20, wa: -66, sf: 26, drop: 10, lean: -5, tip: -6, ff: 18, fb: -4, rat: 0.6 },
    // struck: down on the fork, and up by it
    reNtHurt: { rec: -22, lean: -7, tip: -10, drop: 6, ff: 12, fb: -11, rHx: -12, rHy: -30, wa: -108, lHx: 9, lHy: -38, lid: 0.6 },
    reNtProp: { rec: 22, lean: 5, tip: 8, drop: 12, ff: 11, fb: -13, rHx: 14, rHy: -24, wa: -88, sf: 24, two: 1, lk: -9, lf: 1 },
    // Eel: watching it go, her hand wiped down her coat, the other ready on the lid
    eeWipe: { lean: 2, tip: -8, drop: 4, tr: 6, eel: 0, lid: 0.5, lHx: 5, lHy: -15, lf: 1, ff: 10, fb: -8, wa: -88 }, eeWipeB: { lean: 3, tip: -10, drop: 5, tr: 6, eel: 0, lid: 0.5, lHx: 8, lHy: -23, lf: 1, ff: 10, fb: -8, wa: -88 },
  };
  rePoses(['netter'], base, L); if (typeof reCopies === 'function') reCopies(NT_POSES, new Set(Object.keys(L))); for (const k in NT_POSES) for (const c in RENT_CH) if (typeof NT_POSES[k][c] !== 'number') NT_POSES[k][c] = 0;
  if (NT_POSES._sm && NT_POSES._sm.hold) NT_POSES._sm.hold.rec = 1.2;

  // ---------------------------------------------------------------- when she does what
  reKeys('ntHaul', {
    lead: [[0.46, 'haWalk', 0.46, 'lin'], [0.78, 'haSling', 0.3], [1.02, 'haStoop', 0.24], [1.24, 'haRise', 0.21, 'out'], [1.38, 'haReachA', 0.14], [1.64, 'haPullA', 0.25, 'out'], [1.82, 'haReachB', 0.17], [2.1, 'haPullB', 0.27, 'out'], [2.38, 'haGive', 0.26], [2.6, 'haFoot', 0.17, 'in'], [2.86, 'haDeep', 0.24]],
    blows: [[[0, 'haHeave', 0.12, 'in'], [0.17, 'haHeaveF', 0.16, 'out']], [[-0.29, 'haUp', 0.14], [-0.13, 'haOver', 0.16, 'out'], [0, 'haSlap', 0.11, 'in'], [0.16, 'haSlapF', 0.15, 'out']]],
  });
  reKeys('ntGig', {
    lead: [[0.4, 'giUp1', 0.38], [0.62, 'giIn1', 0.1, 'in'], [0.72, 'giIn1', 0], [0.9, 'giUp2', 0.17], [1.0, 'giIn2', 0.08, 'in'], [1.08, 'giIn2', 0], [1.28, 'giUp3', 0.18], [1.42, 'giIn3', 0.1, 'in'], [1.5, 'giIn3', 0], [1.7, 'giUp4', 0.19, 'out'], [1.82, 'giIn4', 0.1, 'in'], [1.96, 'giTwist', 0.12], [2.05, 'giSink', 0.09]],
    blows: [[[0, 'giHeave', 0.1, 'in'], [0.17, 'giHeaveF', 0.16, 'out']]],
  });
  reKeys('ntEel', {
    lead: [[0.4, 'eeTurn', 0.38], [0.72, 'eeCock', 0.28], [0.86, 'eeThump', 0.1, 'in'], [0.89, 'eeOut', 0.03], [1.1, 'eeOutF', 0.2, 'out'], [1.3, 'eeDip', 0.18, 'in'], [1.5, 'eeWipeB', 0.18, 'out'], [1.68, 'eeWipe', 0.17], [1.88, 'eeWipeB', 0.18]],
    blows: [[[0, 'eeWatch', 0.12], [0.16, 'eeGot', 0.15, 'out']]],
  });

  // ---------------------------------------------------------------- the rope
  // how far they've been dragged: two short pulls, then nearly all of it in the long one
  NT_HEAVE.splice(0, 3, [1.4, 0.28], [1.86, 0.28], [3.0, 0.34]);
  // eslint-disable-next-line no-func-assign
  ntDragOf = function (v, t, a) {
    if (a.id !== 'ntHaul' || v.u.side !== 'hero' || !a.blows.length) return 0;
    if (a.ntWith === undefined) { const F = View.F; a.ntWith = [...new Set(a.blows.map(b => b.tgt || a.target))]; if (F) { const S = View.strikeAt(a), x = lerp(a.actor.x, S.x, 0.52); a.ntGo = a.ntWith.map((h, i) => Math.max(0, x + View.dirOf(a.actor) * (i || a.ntWith.length < 2 ? 50 : 60) - h.x)); } }
    const i = a.ntWith.indexOf(v.u); if (i < 0 || !a.ntGo) return 0; const s = t - a.t0, L0 = a.blows[0].L, d = t - L0, over = a.done && t > a.lastL + 0.1 ? t - a.lastL - 0.1 : 0, back = over ? smooth(clamp(over / 0.55, 0, 1)) : 0, cut = a.ntSat || (a.blows[0].grade === 'clean');
    return Math.round(a.ntGo[i] * (0.12 * easeOut(clamp((s - 1.42) / 0.28, 0, 1)) + 0.14 * easeOut(clamp((s - 1.88) / 0.28, 0, 1)) + (cut ? 0.05 : 0.74) * (1 - Math.pow(1 - clamp((d + 0.02) / 0.36, 0, 1), 2.4))) * (1 - back));
  };
  { const co0 = ART.netter.carryOf; ART.netter.carryOf = function (v, t, a) { const r = co0.call(this, v, t, a); if (a.id !== 'ntHaul' || !r) return r; const b = a.blows[0], d = b ? t - b.L : -1, off = d > 0 && d < 0.34 && !a.ntSat && b.grade !== 'clean' ? -8 * Math.sin(Math.PI * d / 0.34) : 0; return { x: r.x, y: Math.round(off) }; }; }
  // a rope between two places: hanging, and lying on the floor where it reaches it. sh: how it shakes
  const reNtSeg = (A, B, sag, fa, fb, sh, t, n = 16) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, hm = Math.sin(Math.PI * u), S = typeof sag === 'function' ? sag(u) : sag, f = lerp(fa, fb, u) + 2 + 0.9 * Math.sin(u * 17); let y = lerp(A.y, B.y, u) + S * 4 * u * (1 - u); if (y > f) y = f; P.push([lerp(A.x, B.x, u) + (y >= f ? 1.6 * Math.sin(u * 23) : 0), y + sh * Math.sin(u * Math.PI * 9 + t * 95) * hm]); } return P; };
  // where the rope is, all of it, while she hauls: from each of them to where the two ends meet, and on to her hands
  const reNtPath = (v, a, t, e) => {
    const U = v.u, F = View.F, R = F && ntTied(F, U); if (!R) return null; const A = View.of(R.a), B = R.b && View.of(R.b); if (!A || (R.b && !B)) return null;
    const p = v.p || {}, s = t - a.t0, G = ntRig(p), dd = v.flip ? -1 : 1, W = h => ({ x: v.x + dd * h.x, y: v.y + (v.lift || 0) + h.y }), hd = W(G.handL), hn = W(G.hand), D = View.dirOf(U), lead = (hd.x - hn.x) * D > 0 ? hd : hn, rear = lead === hd ? hn : hd, wst = q => ({ x: q.x, y: q.y + (q.lift || 0) - 12 });
    const L0 = a.blows[0].L, near = t > L0 - 0.13 && t <= L0, pre = clamp((t - L0 + 0.13) / 0.13, 0, 1), sh = t > L0 && t < L0 + 0.4 ? 1.3 * (1 - (t - L0) / 0.4) ** 2 : 0, rop = clamp(p.rop || 0, 0, 1), grab = smooth(clamp((s - 0.86) / 0.2, 0, 1)) * (a.done && t > a.lastL + 0.15 ? 1 - smooth(clamp((t - a.lastL - 0.15) / 0.5, 0, 1)) : 1), tau = near ? pre : clamp(p.tau || 0, 0, 1);
    const Pa = wst(A); let Pb, fb0; if (B) { Pb = wst(B); fb0 = B.u.y; } else { if (e.sx == null) e.sx = A.u.x - View.dirOf(A.u) * 30; const far = A.x - e.sx; if (Math.abs(far) > 34) e.sx = A.x - Math.sign(far) * 34; fb0 = Math.round(A.y + 5); Pb = { x: Math.round(e.sx), y: fb0 - 9 }; }
    const fl = { x: v.x + D * 20, y: v.y + 2 }, end = { x: lerp(fl.x, lead.x, rop), y: lerp(fl.y, lead.y, rop) }, mx = (Pa.x + Pb.x) / 2, my = (Pa.y + Pb.y) / 2, fm = (A.u.y + fb0) / 2, f = 0.3 * grab, fk = lerp(fm, v.y, f) + 2, K = { x: lerp(mx, end.x, f), y: lerp(Math.min(fk, my + 13), lerp(my, end.y, f), tau * grab) };
    // slack, it lies on the floor; as she throws herself back it comes up from her end first
    const sg = u1 => { const up = near ? clamp((pre * 1.5 - (1 - u1)) / 0.5, 0, 1) : tau; return 44 * (1 - up) * (1 - up); }, sa = 14 * (1 - tau);
    return { A, B, Pb, K, lead, rear, rop, grab, s, D, segs: [{ L: reNtSeg(Pa, K, sa, A.u.y, fk - 2, sh * 0.6, t, 10), fa: A.u.y, fb: fk }, { L: reNtSeg(Pb, K, sa, fb0, fk - 2, sh * 0.6, t, 10), fa: fb0, fb: fk }, { L: reNtSeg(K, end, sg, fk - 2, v.y, sh, t, 20), fa: fk, fb: v.y }] };
  };
  const rope0 = FX_KINDS.ntRope;
  FX_KINDS.ntRope = function (q, e, u, dt, t) {
    const v = e.v, U = v.u, F = View.F, a = F && F.act && F.act.actor === U && F.act.id === 'ntHaul' ? F.act : null; if (!a || !ntTied(F, U) || t - a.t0 < 0.8 || (a.done && t > a.lastL + 0.75)) return rope0.apply(this, arguments);
    if (View.vis.indexOf(v) < 0) return; const P = reNtPath(v, a, t, e); if (!P) return; ntTurns(q, P.A); if (P.B) ntTurns(q, P.B);
    else { const X = P.Pb.x, Y = P.Pb.y + 9; for (let j = -9; j <= 2; j++) { const w = Math.round(9 * Math.sqrt(Math.max(0, 1 - Math.pow((j + 3) / 6.2, 2)))); q.globalAlpha = 1; q.fillStyle = NT_LEADC[0]; q.fillRect(X - w - 1, Y + j, w * 2 + 2, 1); if (w > 0) { q.fillStyle = NT_LEADC[j < -5 ? 2 : j < 0 ? 1 : 0]; q.fillRect(X - w, Y + j, w * 2, 1); } } }
    ntCord(q, P.segs[0].L); ntCord(q, P.segs[1].L); if (P.grab <= 0.05) return; ntCord(q, P.segs[2].L); ntDot(q, P.K.x, P.K.y, 2, NT_ROPE);
    if (P.rop > 0.5) { ntCord(q, [[P.lead.x, P.lead.y], [P.rear.x, P.rear.y]]); const c = { x: v.x + P.D * 6, y: v.y + 3 }; ntCord(q, ntHang(P.rear, c, 5, 8)); const n = P.s > 2 ? 2 : P.s > 1.5 ? 1.5 : 0.8, W = []; for (let i = 0; i <= 14 * n; i++) { const z = i / 14 * TAU; W.push([c.x + Math.cos(z) * (6 + i * 0.12), c.y + 1 + Math.sin(z) * 2.2]); } ntCord(q, W); }
  };
  // the water of the floor, hanging off the whole length of the rope as it's snatched up     { v: hers }
  FX_KINDS.reNtSheet = (q, e, u, dt, t) => {
    const P = dt < 0.24 && reNtPath(e.v, e.a, t, e), Q = P ? P.segs : e.P; if (!Q) return; e.P = Q; const sd = e.seed || 5, gone = clamp((dt - 0.1) / (e.life - 0.1), 0, 1);
    for (const { L, fa, fb } of Q) { const n0 = L.length - 1; for (let i = 1; i <= n0; i++) { const [xa, ya] = L[i - 1], [xb, yb] = L[i], n = Math.max(1, Math.round(Math.abs(xb - xa))); for (let j = 0; j < n; j++) {
      const f0 = (i - 1 + j / n) / n0, x = Math.round(lerp(xa, xb, j / n)), y0 = lerp(ya, yb, j / n) + 2, fl = lerp(fa, fb, f0) + 3, w = A2FX.vn(x * 0.06, 2.5, sd), w2 = A2FX.vn(x * 0.42, 7.1, sd + 1), h = (5 + 25 * w + 17 * (w2 - 0.45)) * clamp(0.4 + dt / 0.09, 0.4, 1) * (1 + 0.5 * gone), top = y0 + 300 * Math.max(0, dt - 0.08) ** 2 * (0.4 + 1.1 * w2);
      if (h < 2) continue; for (let k = 0; k < h; k++) { const y = Math.round(top + k); if (y > fl) break; const f = k / h, z = A2FX.vn(x * 0.33, y * 0.07 - dt * 2.4, sd + 2); if (k > 1 && (z < 0.22 + gone * 0.8 + f * f * 0.34 || (f > 0.55 && ((x + y) & 1) && z < 0.7))) continue; q.fillStyle = RENT_W[k < 1 ? 4 : k < 2 ? 3 : z > 0.84 ? 3 : z > 0.5 ? 2 : f > 0.7 ? 0 : 1]; q.fillRect(x, y, 1, 1); }
      if (dt < 0.5 && hash2(x, 3, sd) > 0.72) { const s = dt - 0.02 * hash2(x, 4, sd), y = y0 + h - 30 * hash2(x, 5, sd) * s + 320 * s * s; if (s > 0 && y < fl) { q.fillStyle = RENT_W[3]; q.fillRect(x, Math.round(y), 1, 2); q.fillStyle = RENT_W[0]; q.fillRect(x + 1, Math.round(y), 1, 2); } }
    } } }
  };
  // five teeth's worth of mud, dragged off the floor and through where they stand: one strip at her side of it, five tongues at the other
  FX_KINDS.reNtRake = (q, e, u, dt) => {
    const D = e.dir, sd = e.seed || 3, gone = bxFade(u, 0.36), X = e.v ? e.v.x : e.x, R = e.R || 46, g = easeOut(clamp(dt / 0.08, 0, 1)), len = R * 1.45 * g + 22 * easeOut(clamp(dt / 0.6, 0, 1)), sink = 95 * dt * dt, x0 = X - D * (R * 0.5 - 14 * easeOut(clamp(dt / 0.5, 0, 1))), sp = R * 0.155, H = sp * 5; if (len < 3) return;
    for (let c = 0; c < len; c++) { const f = c / len, xr = x0 + D * c, rise = 9 * Math.sin(Math.PI * f * 0.8), sag = sink * (0.3 + 1.3 * f * f); for (let k = -4; k < H + 5; k++) {
      if (c < 7 * hash2(k >> 1, 4, sd)) continue; const x = Math.round(xr); let hit = -1, edge = 0; for (let i = 0; i < 5; i++) { const w = (f < 0.2 ? sp * 0.62 : lerp(sp * 0.6, 1.1, Math.pow((f - 0.2) / 0.8, 0.8))) * (0.72 + 0.6 * A2FX.vn(c * 0.13, i * 7 + 2, sd)), L = 0.72 + 0.28 * hash2(i, 5, sd), y = (i + 0.5) * sp + (i - 2) * 2.4 * f * f * 3; if (f > L) continue; const d = (k - y) / w; if (Math.abs(d) <= 1 && (hit < 0 || Math.abs(d) < Math.abs(edge))) { hit = i; edge = d; } } if (hit < 0) continue;
      const Y = Math.round(e.fy - 1 - k - rise * (0.3 + k / H) + sag), z = A2FX.vn(x * 0.16, Y * 0.22, sd + 4), z2 = hash2(x >> 1, Y >> 1, sd); if (z < gone * 1.2 - 0.05 || Y > e.fy + 4) continue; const l = edge * 0.95 + (z - 0.5) * 1.1 + (z2 - 0.5) * 0.3; q.fillStyle = RENT_M[l > 0.8 ? 4 : l > 0.36 ? 3 : l > -0.22 ? 2 : l > -0.68 ? 1 : 0]; q.fillRect(x, Y, 1, 1); } }
    if (dt < 0.7) for (let i = 0; i < 13; i++) { const h = j => hash2(i, j, sd + 9), s = dt, x = X + D * (R * (0.4 + 0.6 * h(1)) + (70 + 100 * h(2)) * s), y = e.fy - 5 - 30 * h(3) - 50 * h(4) * s + 330 * s * s; if (y > e.fy + 3) continue; enRock(q, x, y, 1.4 + 2 * h(5), s * 9 + i, [RENT_M[0], RENT_M[1], RENT_M[2], RENT_M[4]], 0, sd + i); }
  };
  // a clod of the shore on the five teeth: moss on top, wet mud under it, roots hanging. It goes up with the fork, comes loose and breaks     { v: hers, X, fy }
  FX_KINDS.reNtClod = (q, e, u, dt) => {
    const sd = e.seed || 7, R = (e.R || 24), av = e.v, D = e.dir; let P; if (av && av.p && dt < 0.2) { const G = ntRig(av.p), z = G.u(G.sf + 11), s = av.flip ? -1 : 1; P = { x: lerp(av.x + s * z.x, e.X, 0.55), y: Math.min(e.fy - 8, av.y + z.y) }; e.L = P; e.T0 = dt; } else P = e.L || { x: e.X, y: e.fy - 30 };
    const s = Math.max(0, dt - (e.T0 || 0)), rot = D * (0.25 + 1.6 * dt), br = clamp((dt - 0.2) / 0.16, 0, 1), c0 = Math.cos(rot), s0 = Math.sin(rot);
    // the six pieces it's made of: together at first, and then not
    const N = 7; for (let i = 0; i < N; i++) { const h = j => hash2(i, j, sd), an = i / (N - 1) * TAU, rr = i === N - 1 ? 0 : R * 0.55, dx = Math.cos(an) * rr, dy = Math.sin(an) * rr * 0.66, x = P.x + dx * c0 - dy * s0 + (dx * 2.4 + D * 18 * h(1)) * br * s * 3, y = P.y + dx * s0 + dy * c0 - 62 * s * (0.4 + h(2)) * (br > 0 ? 1 : 0) + 250 * s * s, r = R * (i === N - 1 ? 0.62 : 0.4 + 0.14 * h(3)); if (y > e.fy + 2 || h(6) < bxFade(u, 0.8)) continue;
      const m = Math.ceil(r * 1.2), a0 = rot + s * (h(4) - 0.5) * 9; for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const ang = Math.atan2(b, a), d = Math.hypot(a, b * 1.12) / (r * (0.84 + 0.12 * Math.sin(Math.round((ang - a0) * 1.4) * 2.1 + i) + 0.12 * hash2(Math.floor((ang - a0 + 9) * 2.4), i, sd))); if (d > 1) continue; const z = hash2((x + a) >> 1, (y + b) >> 1, sd), l = (-b * 0.9 + a * 0.35 * -D) / r + (z - 0.5) * 0.7, moss = l > 0.42 && (i === N - 1 || dy < 1) && dt < 0.9; q.fillStyle = d > 0.86 && l < 0.3 ? RENT_M[0] : moss ? RENT_G[l > 0.9 ? 3 : l > 0.62 ? 2 : 1] : RENT_M[l > 0.3 ? 3 : l > -0.15 ? 2 : l > -0.6 ? 1 : 0]; q.fillRect(Math.round(x + a), Math.round(y + b), 1, 1); }
      if (dt < 0.4) for (let k = 0; k < 2; k++) { const l = 5 + 9 * h(7 + k); for (let j = 0; j < l; j++) { q.fillStyle = j > l - 3 ? RENT_M[3] : RENT_M[1]; q.fillRect(Math.round(x + (k - 0.5) * r * 0.8 + Math.sin(j * 0.5 + i) * 1.2 - D * j * 0.3), Math.round(y + r * 0.7 + j), 1, 1); } } }
  };
  // the net over somebody: it hangs off their head and shoulders, its leads swing in under the knees, and it's drawn up to the waist     { v: whose, end: when it's the rope }
  FX_KINDS.reNtDrape = (q, e, u, dt, t) => {
    const v = e.v, X = Math.round(v.x), Y = Math.round(v.y + (v.lift || 0)), dn = easeOut(clamp(dt / 0.1, 0, 1)), k = smooth(clamp((t - e.end + 0.3) / 0.3, 0, 1)), top = lerp(-42, -19, k), bot = lerp(-30 + 24 * dn, -11, k), W = f => lerp(7 + 11 * Math.pow(f, 0.7) + (1 - Math.min(1, dt / 0.3)) * 6 * f, 8, k), sw = Math.sin(dt * 16) * 3 * Math.exp(-dt * 4);
    for (let y = Math.round(top); y <= bot; y++) { const f = clamp((y - top) / Math.max(1, bot - top), 0, 1), w = W(f), cx = sw * f; for (let x = -Math.round(w); x <= w; x++) { const ed = Math.abs(x) > w - 1, a = (((x + y) % 5) + 5) % 5 === 0, b = (((x - y) % 5) + 5) % 5 === 0; if (!a && !b && !ed) continue; q.fillStyle = ed ? '#6a5c3a' : a && b ? '#f0e4b4' : x * e.dir < 0 ? '#c0b080' : '#7c7048'; q.fillRect(Math.round(X + cx + x), Y + y + (f > 0.8 ? Math.round(2 * Math.cos(x * 0.5)) : 0), 1, 1); } }
    const n = 7; for (let i = 0; i < n; i++) { const z = i / (n - 1) * 2 - 1, w = W(1) + 2, x = X + sw + z * w * (1 - 0.25 * clamp((dt - 0.1) / 0.25, 0, 1)), y = Y + bot + 2 + 3 * (1 - z * z); ntDot(q, x, y, i % 2 ? 1 : 2, i % 2 ? NT_LEADC : NT_CORK); }
  };
  // where the net lay, wet, on the stones
  FX_KINDS.reNtPrint = (q, e, u) => { const gone = bxFade(u, 0.5), R = e.R || 26, sd = e.seed || 2; for (let y = -Math.round(R * 0.34); y <= R * 0.34; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x / R, y / (R * 0.34)) / (0.8 + 0.3 * hash2(Math.floor((Math.atan2(y * 3, x) + 4) * 2), 1, sd)); if (d > 1) continue; const Yy = y * 2, a = (((x + Yy) % 9) + 9) % 9, b = (((x - Yy) % 9) + 9) % 9; if (a > 1 && b > 1) continue; if (hash2(x >> 1, y, sd) < gone + (d > 0.75 ? 0.35 : 0.08)) continue; q.fillStyle = hash2(x, y, 5) > 0.86 ? RENT_W[2] : RENT_W[0]; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); } };
  // an eel: dark along the back, paler under, a fin the length of it, and wet: the light on it comes and goes as it rolls. r(f): how thick it is, f from 0 to 1 along P
  const reNtEel = (q, P, r, dt = 0) => {
    const S = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y))); for (let j = 0; j < n; j++) { const f = (i + j / n) / (P.length - 1), dx = P[i + 1].x - P[i].x, dy = P[i + 1].y - P[i].y, L = Math.hypot(dx, dy) || 1; S.push([lerp(P[i].x, P[i + 1].x, j / n), lerp(P[i].y, P[i + 1].y, j / n), r(f), dx / L, dy / L]); } }
    const disc = (x, y, w, c) => { q.fillStyle = c; for (let j = -Math.ceil(w); j <= w; j++) { const k = Math.sqrt(Math.max(0, w * w - j * j)); if (k > 0.2 || !j) q.fillRect(Math.round(x - k), Math.round(y + j), Math.max(1, Math.round(k * 2)), 1); } }; q.globalAlpha = 1;
    for (const [x, y, w] of S) disc(x, y, w + 1, NT_EELC[0]); for (const [x, y, w] of S) disc(x, y, w, NT_EELC[1]); for (const [x, y, w] of S) if (w > 1) disc(x, y + w * 0.36, w * 0.5, NT_EELC[2]);
    S.forEach(([x, y, w, ux, uy], i) => { if (w > 1 && (i >> 1) % 5 < 3) { q.fillStyle = NT_EELC[0]; q.fillRect(Math.round(x + uy * (w + 1) * (ux < 0 ? -1 : 1)), Math.round(y - Math.abs(ux) * (w + 1)), 1, 1); } if (A2FX.vn(i * 0.16 - dt * 9, 3, 5) > 0.6) { q.fillStyle = NT_EELC[3]; q.fillRect(Math.round(x), Math.round(y - w * 0.5), 1, 1); } }); return S;
  };
  // eslint-disable-next-line no-func-assign
  ntEelBody = function (q, P, r, head) { const S = reNtEel(q, P, f => (head ? r * (f < 0.12 ? 1.1 : 1 - 0.75 * f * f) : r), P[0].x * 0.02); if (head && S.length) { const [x, y] = S[0], [x1, y1] = S[Math.min(4, S.length - 1)], L = Math.hypot(x - x1, y - y1) || 1, c = (x - x1) / L, s = (y - y1) / L; for (let i = 0; i < 4; i++) { q.fillStyle = NT_EELC[i < 3 ? 1 : 0]; q.fillRect(Math.round(x + c * i - 1), Math.round(y + s * i - 1), 3, i > 2 ? 2 : 3); } q.fillStyle = NT_EELC[2]; q.fillRect(Math.round(x + c * 2), Math.round(y + s * 2 + 1), 2, 1); q.fillStyle = NT_CORK[3]; q.fillRect(Math.round(x + c), Math.round(y - 1), 1, 1); } };
  // round their shins, and its back end coming over like a whip and down flat on the side they fall to     { v: whose }
  FX_KINDS.reNtWhip = (q, e, u, dt) => { const v = e.v, X = v.x, Y = v.u.y, D = e.dir, k = clamp(dt / 0.2, 0, 1), a = lerp(-90 - D * 50, -90 + D * 104, k * k * (3 - 2 * k)) * D2R, R = e.R * (0.95 + 0.25 * Math.sin(Math.PI * k)), P = []; if (u > 0.88) return; for (let i = 0; i <= 16; i++) { const f = i / 16, an = a - D * (1 - f) * 0.9 * (1 - k) - D * 0.5 * (1 - f), r = 5 + R * f; P.push({ x: X + Math.cos(an) * r, y: Math.min(Y + 2, Y - 6 + Math.sin(an) * r + (dt > 0.2 ? Math.sin(f * 7 + dt * 30) * 1.6 * f : 0)) }); } reNtEel(q, P, f => 3.4 * (1 - 0.78 * f * f), dt); };
  FX_KINDS.reNtTurns = (q, e, u, dt) => { const v = e.v, X = v.x, Y = v.y + (v.lift || 0), g = easeOut(clamp(dt / 0.1, 0, 1)); for (let j = 0; j < 2; j++) { if (dt < j * 0.03) continue; const P = [], w = lerp(13, 7.5 - j * 0.6, g); for (let i = 0; i <= 10; i++) { const b = Math.PI * i / 10; P.push({ x: X - Math.cos(b) * w, y: Y - 1 - j * 5 + Math.sin(b) * 2.6 - 2 * Math.cos(b) }); } reNtEel(q, P, () => 1.7, dt + j); } };
  // the net after its first edge has come down: what's left of it goes on over to the other one, and then it's a cord between them
  { const net0 = FX_KINDS.ntNet; FX_KINDS.ntNet = function (q, e, u, dt, t) {
    if (t <= e.L0) return net0.apply(this, arguments); const A = e.A, B = e.B, pa = ntWaist(A), pb = B ? ntWaist(B) : e.stone; if (t > e.T2) return; const k = clamp((t - e.L0) / (e.L1 - e.L0), 0, 1), h = e.v && ntHandNow(e.v), mx = (A.x + pb.x) / 2, my = (A.y + pb.y) / 2, R = Math.abs(A.x - pb.x) / 2 + 25;
    if (k < 1) { const s = smooth(k), x = lerp(mx, pb.x, s), y = lerp(my - 30, pb.y - (B ? 28 : 4), k * k) - 16 * Math.sin(Math.PI * k), rx = lerp(R * 0.8, 21, s), ry = lerp(R * 0.36, 9, s), ti = (Math.sign(A.x - pb.x) || 1) * 0.35 * (1 - k); ntCord(q, ntHang(pa, { x: x - (x - pa.x) * 0.2, y: y + ry * 0.7 }, 6 * k, 10)); if (h) ntCord(q, ntHang(h, { x: x + Math.sign(h.x - x) * rx * 0.96, y }, 6 + 6 * k, 14)); const E = ntDisc(q, { x, y }, rx, ry, ti, 3 + k * 1.2); for (let i = 0; i < 12; i++) { const [X, Y] = E(i / 12 * TAU + k); if (i % 2) ntDot(q, X, Y, 2, NT_CORK); else { A1FX.ln(q, X, Y, X + 1, Y + 5, NT_ROPE[1]); ntDot(q, X + 1, Y + 5, 1, NT_LEADC); } } }
    else { const M = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 + 11 }; ntCord(q, ntHang(pa, pb, 11, 12)); if (h) ntCord(q, ntHang(h, M, 12, 14)); }
  }; }
  for (const k of ['reNtPrint']) FX_FLOOR.add(k);
  // the rope's cut: the same two whips, without the pale stroke across them
  { const sn0 = FX_KINDS.ntSnap; FX_KINDS.ntSnap = function (q, e, u, dt, t) { const C = e.C, s0 = A1FX.shard; A1FX.shard = (g, x, y, an, l, w, T, a) => (T && T[3] === '#ffffff' ? null : s0.call(A1FX, g, x, y, an, l, w, T, a)); try { return sn0.call(this, q, e, u, dt, t); } finally { A1FX.shard = s0; } }; }

  // ---------------------------------------------------------------- what each hit is
  Object.assign(FOE_SHAPES, {
    ntHaul: (V, o) => { const v = V.of(o.u); if (!o.b.def.haul) { o.put('reNtSheet', { v: o.foe, a: o.a, life: 0.62, y: 'floor', seed: 5 }); } else o.put('reNtRake', { v, R: 50, y: 'floor', life: 0.75, dir: o.g === 'clean' || o.g === 'good' ? o.dir : V.dirOf(o.a.actor) }); },
    ntGig: (V, o) => { o.put('reNtClod', { v: o.foe, X: o.x, R: 21, y: 'floor', life: 1.05 }); o.put('reSpray', { T: RENT_M, grass: RENT_G, w: 15, h: o.g === 'hit' ? 40 : 24, n: 46, lean: 8, R: 1, y: 'floor', life: 0.8 }); },
    ntEel: (V, o) => { const v = V.of(o.u), hit = o.g === 'hit'; o.put('reNtWhip', { v, R: 40, y: 'floor', life: 0.5, dir: hit ? V.dirOf(o.a.actor) : -V.dirOf(o.a.actor) }); if (o.g !== 'clean') Fx.kind('reNtTurns', { v, x: v.x, y: v.u.y, t0: o.t, life: 0.42, dir: o.dir }); },
    ntCast: (V, o) => { const v = V.of(o.u), a = o.a, last = a.blows[a.blows.length - 1].L; o.put('reSpray', { T: RENT_W, w: 24, h: 17, n: 44, lean: 0, R: 1, y: 'floor', life: 0.65 }); if (o.g !== 'clean' && v) Fx.kind('reNtDrape', { v, x: v.x, y: v.u.y, end: last + 0.5, t0: o.t, life: Math.max(0.3, last + 0.5 - o.t), dir: o.dir }); },
  });
  reQuietSnd('ntCast', 'ntHaul', 'ntGig', 'ntEel');

  // ---------------------------------------------------------------- the moves
  const act0 = ART.netter.actFx;
  const reNtMoves = {
    ntHaul(V, a, t, due, dir) {
      const K = reDo(V, a, t, due, dir), T0 = a.t0, b0 = a.blows[0], b1 = a.blows[1], av = K.av; if (!b0) return; const L = b0.L, vs = [b0, b1].filter(Boolean).map(K.tv).filter(Boolean), u = a.actor, foot = (T, w) => ntAt(a, T, G => (w ? G.back : G.front).F);
      K.once('sw', T0 + 0.5, T => K.play('ntSwing', T)); K.once('gr', T0 + 0.98, T => K.play('reNtTake', T));
      [[1.42, 0], [1.88, 1]].forEach(([s, i]) => K.once('p' + i, T0 + s, T => { K.play('reNtPull', T, { i }); for (const v of vs) { av.ntYankT = -9; Fx.kind('reSpray', { x: v.x - dir * 7, y: v.u.y + 1, w: 7, h: 9, n: 14, T: RENT_W, dir: -dir, lean: 8, t0: T + 0.03, life: 0.5, seed: 4 + i }); } const f = foot(T + 0.12, 0); K.furrow('ff' + i, T, [[T, f.x + dir * 3, f.fy + 1, 1.4], [T + 0.22, f.x - dir * 5, f.fy + 1, 2.4]]); }));
      K.once('sl', T0 + 2.22, T => K.play('reNtSlack', T)); K.once('ft', T0 + 2.6, T => { K.play('reNtHeel', T); const f = foot(T, 0); K.brk('fb', T, f.x + dir * 3, f.fy + 2, 9, { life: 2.2, n: 7 }); K.jolt('fj', T, 0.9); }); K.once('cr', L - 0.36, T => K.play('reNtCreak', T));
      // tight
      K.once('tw', L, T => {
        K.play('reNtTight', T); K.jolt('tj', T, 3.4, { dir, len: 0.26 }); const A = foot(T, 0), B = foot(T, 1); for (const [P, i] of [[A, 0], [B, 1]]) Fx.kind('reFurrow', { P: [[T, P.x, P.fy + 1 + i * 3, 1.6], [T + 0.08, P.x - dir * 6, P.fy + 1 + i * 3, 3.6], [T + 0.24, P.x - dir * 15, P.fy + 2 + i * 3, 2]], t0: T, life: 4, floor: true, seed: i + 3 });
        Fx.kind('reSpray', { x: A.x - dir * 3, y: A.fy + 2, w: 8, h: 15, n: 24, dir: dir, lean: 14, t0: T, life: 0.65, seed: 8, hitBehind: u });
        Fx.kind('rePebbles', { B: [T], x: (vs[0] ? vs[0].x : u.x) * 0.5 + u.x * 0.5, y: 300, w: 210, h: 66, n: 20, amp: 12, T: RENT_LEAF, t0: T, life: 2.6, seed: 6, floor: true });
      });
      // their heels, through the moss, all the way to her
      const clean = b0.grade === 'clean' || a.ntSat; if (!clean && t > L && t < L + 0.42) for (const v of vs) { const M = a.reNtTr || (a.reNtTr = new Map()); for (const s of [0, 1]) { const key = v.u.id + '_' + s, y = v.u.y + (s ? 3 : 0), x = v.x + (s ? -4 : 3); let e = M.get(key); if (!e) { e = Fx.kind('reFurrow', { x, y, P: [[t, x, y, 1]], T: ['#120c16', '#221826', '#30301e', '#5c5a3a'], t0: t, life: 5, floor: true, seed: 11 + s }); M.set(key, e); } else if (e.P) { const z = e.P[e.P.length - 1]; if (Math.abs(x - z[1]) > 4) e.P.push([t, x, y + (hash2(e.P.length, s, 3) - 0.5), s ? 3 : 3.6]); } } }
      if (!clean) for (const [i, v] of vs.entries()) K.once('hs' + i, L + 0.3, T => Fx.kind('reSpray', { x: v.x + dir * -6, y: v.u.y + 1, w: 9, h: 14, n: 22, T: RENT_W, dir: -dir, lean: 14, t0: T, life: 0.6, seed: 21 + i, hitBehind: v.u }));
      if (b1) {
        K.once('un', b1.L - 0.36, T => K.play('ntRattle', T)); K.once('w1', b1.L - 0.15, T => K.play('ntSwing', T)); if (due('retn', b1.L - 0.07)) { const P = []; for (let i = 0; i <= 10; i++) { const p = ntAt(a, b1.L - 0.13 + 0.15 * i / 10, G => G.u(G.sf + 13)); P.push([p.x, p.y, p.an]); } Fx.kind('ntTines', { P, t0: b1.L - 0.03, life: 0.42 }); }
        K.hit(1, (b, x, y, dod, v) => { K.play('reNtRakeS', b.L); K.jolt('rj', b.L, 2.8, { dir, len: 0.2 }); for (let i = 0; i < 5; i++) { const y0 = v.u.y - 5 + i * 3.4, x0 = v.x - dir * (10 - 5 * hash2(i, 1, 4)), l = 15 + 13 * hash2(i, 2, 4); Fx.kind('reFurrow', { P: [[b.L, x0, y0, 1], [b.L + 0.05, x0 + dir * l * 0.5, y0 + 0.6, 2], [b.L + 0.1, x0 + dir * l, y0 + 1.4, 0.7]], t0: b.L, life: 4, floor: true, seed: 30 + i }); } });
      }
      if (a.ntSat) K.once('si', L + (a.tailLate || 0) + 0.42, T => { K.play('ntSit', T); Fx.kind('reSpray', { x: av.x, y: av.y + 2, w: 22, h: 22, n: 40, T: RENT_W, dir, lean: 0, t0: T, life: 0.8, seed: 5, hitBehind: u }); K.jolt('sj', T, 2.4); });
    },
    ntGig(V, a, t, due, dir) {
      const K = reDo(V, a, t, due, dir), T0 = a.t0, b = a.blows[0]; if (!b) return; const L = b.L;
      [0.62, 1.0, 1.42, 1.82].forEach((s, i) => { if (!due('rest' + i, T0 + s)) return; const p = ntAt(a, T0 + s + 0.02, G => { const z = G.u(G.sf + 6); return { x: z.x, y: 0 }; }), T = T0 + s; K.play('ntStab', T, { i }); Fx.kind('ntHole', { x: p.x, y: p.fy + 1, r: 7 + i, t0: T, life: 3.6 - i * 0.3, seed: i + 2 }); Fx.kind('reSpray', { x: p.x, y: p.fy + 1, w: 7 + i, h: 11 + 5 * i, n: 16 + 6 * i, T: RENT_M, grass: i > 1 ? RENT_G : null, dir, lean: 3, t0: T, life: 0.6, seed: 9 + i }); K.jolt('gj' + i, T, 0.8 + 0.5 * i); });
      K.once('tws', T0 + 1.86, T => K.play('reNtTwist', T)); const v = K.tv(b); if (v) K.once('stir', T0 + 1.9, T => Fx.kind('reBreak', { x: v.u.x, y: v.u.y + 1, R: 20, n: 9, T: [RENT_M[0], RENT_M[1], RENT_G[1], RENT_M[3]], t0: T, life: 3.4, floor: true, seed: 5 }));
      if (due('regt', L - 0.03)) { const P = []; for (let i = 0; i <= 10; i++) { const p = ntAt(a, L - 0.1 + 0.18 * i / 10, G => G.u(G.sf + 13)); P.push([p.x, p.y, p.an]); } Fx.kind('ntTines', { P, t0: L, life: 0.5 }); }
      K.hit(0, (q, x, y, dod, w) => { K.play('reNtClodS', q.L); K.jolt('cj', q.L, 3.6, { dir, len: 0.26 }); Fx.kind('ntHole', { x: w.u.x - dir * 3, y: w.u.y + 1, r: 16, t0: q.L, life: 3.4, seed: 9 }); });
    },
  };
  ART.netter.actFx = function (V, a, t, due, dir) {
    if (!V.of(a.actor)) return; if (reNtMoves[a.id]) return reNtMoves[a.id].call(this, V, a, t, due, dir); if (a.id !== 'ntCast' && a.id !== 'ntEel') return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, () => undefined, { sparks: true, lamp: 0.2 });
    const K = reDo(V, a, t, due, dir);
    if (a.id === 'ntCast') a.blows.forEach((b, i) => K.hit(i, (q, x, y, dod, v) => { K.play('reNtFlopS', q.L, { i }); Fx.kind('reNtPrint', { x: v.u.x, y: v.u.y + 1, R: 27, t0: q.L + 0.05, life: 4.5, seed: 2 + i }); }));
    if (a.id === 'ntEel') K.hit(0, (q, x, y, dod, v) => { K.play('reNtSlapS', q.L + 0.2); const T = q.L + 0.2; Fx.kind('reSpray', { x: v.u.x + dir * (q.grade === 'clean' ? -26 : 26), y: v.u.y + 1, w: 15, h: 27, n: 46, T: RENT_W, dir: q.grade === 'clean' ? -dir : dir, lean: 20, t0: T, life: 0.75, seed: 6, hitBehind: v.u }); K.jolt('sl', T, 2.2); });
  };
  // the picture for Haul: all of them, and the whole rope
  { const cc0 = ART.netter.cineCam; ART.netter.cineCam = function (V, a, t, c) { if (a.id === 'ntHaul' && typeof sfkFrame === 'function' && a.blows[0]) { const H = a.blows.map(b => V.of(b.tgt || a.target)).filter(Boolean), v = V.of(a.actor); if (H.length && v) { const s = t - a.t0, r = sfkFrame(V, a, t, c, Math.min(...H.map(h => h.x)) - 56, v.x + 62, { from: 0.5, z: s > 2.2 && s < 3.3 ? 1.62 : 1.42, up: 26, y: (Math.max(...H.map(h => h.u.y)) + Math.min(...H.map(h => h.u.y))) / 2 * 0.6 + v.y * 0.4, ease: 6, stay: 0.4 }); if (r) return r; } } return cc0 ? cc0.apply(this, arguments) : null; }; }

  // ---------------------------------------------------------------- standing by, and struck
  ART.netter.idle = function (p, t, id, c) {
    castBreath(p, t, id); const v = c && c.ntV, sat = c && c.stance === 'ntSat', T = (t + id * 3.1) % 13, s = v ? t - (v.ntCheck || -9) : 9, ck = s > 0 && s < 1.5 ? castBump(s, 0.15, 1.45, 0.28, 0.3) : 0, pat = ck ? Math.max(0, Math.sin((s - 0.5) * 15)) * castBump(s, 0.5, 1.1, 0.08, 0.08) : 0;
    p.eel += 0.12 * Math.sin(t * 0.8 + id) - 0.1; if (sat) { p.tip += 4 * Math.sin(t * 2.2); p.lHx += 1.5 * Math.sin(t * 2.2 + 1); return; }
    p.lean += 0.8 * Math.sin(t * 1.5 + id); p.rec += 1.2 * Math.sin(t * 1.5 + id + 0.6);
    // the net through her fingers, a hand's breadth at a time; and once, whatever is in the basket throws itself at the lid
    const m = (c && c.aimed ? 0 : castBump(T, 2.6, 8, 0.5, 0.5)) * (1 - ck), h = (T - 3.1) / 1.2, st = h - Math.floor(h), pull = smooth(clamp(st / 0.45, 0, 1)) * (1 - smooth(clamp((st - 0.7) / 0.3, 0, 1))); p.mend = m; p.lf = Math.max(p.lf, m > 0.2 ? 1 : 0); p.lHx = lerp(p.lHx, 11 + 5 * pull, m); p.lHy = lerp(p.lHy, -27 + 7 * pull, m); p.tip += (17 - 5 * pull) * m; p.rec += 3 * m;
    const jm = castBump(T, 9.6, 10.1, 0.07, 0.3), lk = castBump(T, 9.75, 11.3, 0.2, 0.4) * (1 - ck); if (!(c && c.aimed)) { p.tr += 9 * jm * Math.sin(T * 34); p.lid = Math.max(p.lid, 0.5 * jm); p.eel += 0.5 * jm; p.rat = Math.max(p.rat, 0.5 * jm); p.drop += 1.5 * jm; p.tip -= 10 * lk; p.rec -= 6 * lk; }
    if (ck) { p.lHx = lerp(p.lHx, -15, ck); p.lHy = lerp(p.lHy, -30 + 2.5 * pat, ck); p.lean -= 2 * ck; p.tip -= 8 * ck; p.eel = lerp(p.eel, 0.35 - 0.15 * pat, ck); p.lid = 0.15 * pat; p.eb = lerp(p.eb, -1, ck); }
    if (c && c.aimed) { p.tip -= 10; p.rec -= 5; p.lHx -= 3; p.lHy -= 4; p.drop += 1; }
  };
  ART.netter.hurt = (h, p) => ({ lean: p.lean - 3, rec: (p.rec || 0) - 8, tip: p.tip - 8, drop: p.drop + 2, rat: 1, lid: 0.4 });
  if (!ART.netter.state) ART.netter.state = () => {};
  reHurt('netter', NT_POSES, 'reNtHurt', 'reNtProp', ['rec', 'lean', 'tip', 'drop', 'ff', 'fb', 'rHx', 'rHy', 'lHx', 'lHy', 'wa', 'two', 'lk', 'sf', 'lf', 'lid'], { hold: 0.14, out: 0.3, when: v => !(View.F && View.F.act && View.F.act.actor === v.u) && v.u.stance !== 'ntSat' });

  // ---------------------------------------------------------------- sounds
  Object.assign(SOUNDS, {
    reNtTake(S, t) { S.scrape(t, { dur: 0.22, f0: 420, f1: 640, q: 6, gain: 0.09, flutter: 26 }); S.noise(t + 0.05, 0.2, { filter: 'bandpass', f0: 900, f1: 500, q: 1, gain: 0.07, attack: 0.02 }); S.drop(t + 0.2, 700, 0.03); },
    reNtPull(S, t, o = {}) { const i = o.i || 0; S.scrape(t, { dur: 0.3, f0: 230 + 50 * i, f1: 400 + 90 * i, q: 7, gain: 0.13, flutter: 22 }); S.thump(t + 0.02, { f0: 105, f1: 44, dur: 0.13, gain: 0.17 }); S.noise(t + 0.03, 0.28, { filter: 'lowpass', f0: 480, f1: 900, gain: 0.13, attack: 0.07 }); },
    reNtSlack(S, t) { S.burst(t + 0.06, { dur: 0.06, f: 480, q: 0.8, gain: 0.16 }); S.thump(t + 0.06, { f0: 130, f1: 60, dur: 0.1, gain: 0.12 }); S.noise(t, 0.25, { filter: 'bandpass', f0: 1100, f1: 420, q: 0.9, gain: 0.05, attack: 0.03 }); },
    reNtHeel(S, t) { S.thump(t, { f0: 150, f1: 48, dur: 0.12, gain: 0.3 }); S.burst(t, { dur: 0.03, f: 1500, q: 1.4, gain: 0.14 }); S.debris(t + 0.04, 4, 0.12, 800, 1600, 0.04); },
    reNtCreak(S, t) { S.scrape(t, { dur: 0.36, f0: 180, f1: 760, q: 9, gain: 0.13, flutter: 38 }); },
    reNtTight(S, t) { S.thump(t, { f0: 165, f1: 34, dur: 0.32, gain: 0.5 }); S.burst(t, { dur: 0.035, f: 1700, q: 1, gain: 0.26 }); S.tone(t, 0.5, { type: 'triangle', f0: 118, f1: 88, gain: 0.17, attack: 0.002 }); S.tone(t, 0.28, { type: 'sawtooth', f0: 236, f1: 180, gain: 0.03, attack: 0.002 }); S.noise(t + 0.02, 0.44, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.7, gain: 0.2, attack: 0.02 }); S.debris(t + 0.12, 12, 0.5, 500, 1500, 0.045); },
    reNtRakeS(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.013, { dur: 0.026, f: 1900 - i * 190, q: 1.6, gain: 0.15 }); S.thump(t, { f0: 180, f1: 50, dur: 0.18, gain: 0.36 }); S.noise(t + 0.01, 0.24, { filter: 'bandpass', f0: 1300, f1: 380, q: 0.8, gain: 0.2, attack: 0.004 }); S.debris(t + 0.08, 9, 0.35, 400, 1200, 0.05); },
    reNtTwist(S, t) { S.scrape(t, { dur: 0.22, f0: 210, f1: 330, q: 5, gain: 0.15, flutter: 18 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 260, f1: 560, q: 3, gain: 0.13, attack: 0.08 }); },
    reNtClodS(S, t) { S.thump(t, { f0: 200, f1: 32, dur: 0.36, gain: 0.52 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 380, f1: 1500, q: 2, gain: 0.26, attack: 0.01 }); S.noise(t + 0.04, 0.36, { filter: 'lowpass', f0: 1900, f1: 240, gain: 0.26, attack: 0.004 }); S.debris(t + 0.2, 16, 0.6, 260, 900, 0.07); S.thump(t + 0.52, { f0: 120, f1: 50, dur: 0.12, gain: 0.18 }); },
    reNtSlapS(S, t) { S.burst(t, { dur: 0.06, f: 720, q: 0.6, gain: 0.32 }); S.thump(t, { f0: 190, f1: 58, dur: 0.14, gain: 0.28 }); S.noise(t + 0.01, 0.3, { filter: 'bandpass', f0: 1700, f1: 480, q: 0.7, gain: 0.17, attack: 0.004 }); S.debris(t + 0.1, 8, 0.4, 900, 1900, 0.03); },
    reNtFlopS(S, t, o = {}) { S.burst(t, { dur: 0.07, f: 560 - 60 * (o.i || 0), q: 0.7, gain: 0.26 }); S.noise(t, 0.26, { filter: 'lowpass', f0: 1500, f1: 300, gain: 0.18, attack: 0.004 }); },
  });
}
