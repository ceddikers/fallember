'use strict';
// Concepts for two new normal enemies (2026-12-04), for the user's approval before any animating.
// The user: "the normal enemies should have 2-3 different attack patterns and styles so players need
// to learn those"; they chose "I design 1-2 new normal enemies (looks shown to you before animating)".
// Not loaded by the game. tools/foes.html puts them on the stage beside the hero.
//
// Both are sculpted the Gravecaller way (GC.M, through monsters-gc.js's helpers) on a skeleton of their
// own build, and follow the user's monster references: dense strokes, a broken outline, a near-black
// body and one accent colour. Neither uses an accent already taken (amber, red, the blue counter cue).
//
// The Hollowmaw: a gaunt, long-armed ghoul that walks on its knuckles. High shoulders, a bone skull of
// a face with two slits far apart, ribs standing out of a starved flank, matted black fur in ropes.
// Acid green, only deep in its throat and eyes, and between its ribs when it is about to strike.
//
// The Barbtail: a scorpion-like beast as long as the Tusker, low and wide on eight legs, its tail arched
// high over its back. A dark plated shell fringed with coarse bristles, two heavy pincers. Violet venom
// in the barb, which wells up as it cocks the tail.

// ---------------------------------------------------------------- the Hollowmaw

const HM_S = 1.35;
const HM_BASE = { lean: 0, crouch: 0, rise: 0, head: 0, jaw: 0.35, aN: -100, bN: -62, aF: -96, bF: -60, hollow: 0, tilt: 0, yaw: 0, hyaw: 0, breath: 0, gait: 0 };
const hmPose = o => Object.assign({}, HM_BASE, o);
const HM_POSES = {
  idle: hmPose({ yaw: 24 }),
  home: hmPose({ yaw: 24 }),
  // the hammer: up on its hind legs, both fists high over its head, the chest lit
  hammer: hmPose({ rise: 0.62, head: -16, jaw: 1, aN: 112, bN: 150, aF: 104, bF: 140, hollow: 1 }),
  // the rake: low and wound, the near arm flung far back, the far one planted
  rake: hmPose({ lean: 9, crouch: 4, head: -4, jaw: 0.9, aN: 128, bN: 168, aF: -100, bF: -64, hollow: 0.6 }),
};
const HM = {
  tilt: 0.5,
  pal: {
    fur: [['#030407', '#07090e', '#0d1118', '#151b24', '#202a36', '#33404e', '#55667a'], 'body', 1],
    skin: [['#040305', '#09070b', '#110d13', '#1b151d', '#28202a', '#3a2e3a'], 'body', 5],
    bone: [['#141416', '#2a2828', '#44403c', '#625c54', '#847e72', '#a8a292'], 'bone', 2],
    rib: [['#0a080c', '#16121a', '#262028', '#3a3238', '#50464a'], 'body', 0],
    claw: [['#030304', '#08080b', '#111116', '#1e1e26', '#34343e', '#5a5a66'], 'iron'],
    mouth: [['#020301', '#0a1404', '#18300a', '#2e5412'], 'body', 9],
  },
  light: { eye: '#e4ff8a', glow: '#9ae02a' },
  furS: ['#030407', '#07090e', '#0d1118', '#151b24', '#202a36', '#33404e', '#55667a'].map(PK),
  acid: ['#2e5412', '#6aa81e', '#b8f048', '#eaffa8'].map(PK),
};
const hmAt = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });

ART.hollowmaw = {
  rest: 'idle', facing: 'left', stepSfx: 'step', poses: HM_POSES, mass: 1.1,
  hitY: 40, hitX: 20, front: 22, face: { x: -24, y: -52 },
  shoulder: p => ({ x: -10, y: -60 + Math.round(p.crouch) }),
  idle(p, t, id) { const q = Math.floor(t * 12) / 12 + id * 2.3; p.breath = 0.5 + 0.5 * Math.sin(q * 2.6); p.crouch += p.breath > 0.6 ? 1 : 0; p.hyaw = Math.sin(q * 0.8) * 10; },
  joints(p) {
    const tl = p.tilt * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
    const T = q => ({ x: -(q.x * ct - q.y * sn) * HM_S, y: (q.x * sn + q.y * ct) * HM_S });
    const cr = Math.round(p.crouch), rot = (p.rise * 55 - p.lean) * D2R, piv = { x: -13, y: -30 };
    const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y, c = Math.cos(rot), s = Math.sin(rot); return { x: piv.x + dx * c + dy * s, y: piv.y - dx * s + dy * c + cr }; };
    const neck = B(15, -39), ha = rot * 0.7 + p.head * D2R;
    const H = (x, y) => { const c = Math.cos(ha), s = Math.sin(ha); return { x: neck.x + x * c + y * s, y: neck.y - x * s + y * c }; };
    const arm = (sh, a, b) => { const E = hmAt(sh, a, 18), W = hmAt(E, b, 19), K = hmAt(W, b, 4); return { S: sh, E, W, K, b }; };
    const shN = B(7, -43), shF = B(9, -44);
    return { T, B, H, rot, neck, cr, armN: arm(shN, p.aN, p.bN), armF: arm(shF, p.aF, p.bF), hip: B(-13, -30), hipF: B(-11, -31) };
  },
  edge(p) { const J = ART.hollowmaw.joints(p); return [J.T(J.armN.W), J.T(J.armN.K)]; },
  draw(p, st, o = {}) {
    const S = HM_S, J = ART.hollowmaw.joints(p), { T, B, H } = J;
    const K = scStart(st, HM, [-100, -130, 100, 16], Math.floor((p.breath || 0) * 6), p.yaw || 0), M = scM();
    const P = scPoint(T, HM.tilt), PH = scHead(T, HM.tilt, J.neck, p.hyaw || 0), br = 1 + 0.05 * (p.breath || 0);
    const dir = (a, b) => M.norm(M.sub(b, a)), hol = p.hollow || 0;

    // hind legs: a lean thigh, the knee forward, a long shank back to a high hock, splayed toes
    const leg = (hip, d, fx) => {
      const k = { x: hip.x + 6 + J.cr * 0.5, y: -19 + J.cr * 0.7 }, h = { x: fx - 5, y: -8 }, f = { x: fx, y: 0 };
      M.mass(P(hip, d), P(k, d), 6 * S, 3.4 * S, 'fur');
      M.mass(P(k, d), P(h, d), 2.6 * S, 1.8 * S, 'skin');
      M.mass(P(h, d), P({ x: f.x - 1, y: -1.5 }, d), 1.8 * S, 1.4 * S, 'skin');
      for (let i = -1; i <= 1; i++) M.horn(P({ x: f.x, y: -1 }, d + i * 1.3), scDir(M.norm({ x: -1, y: i * 0.4, u: -0.2 })), M.norm({ x: 0, y: 0, u: -1 }), 3.6 * S, 0.8 * S, 'claw', 2, 1.4);
      return k;
    };
    // an arm: a ropy upper arm, a long forearm, a bony knuckled hand with three hooked claws
    const arm = (A, d) => {
      M.mass(P(A.S, d), P(A.E, d), 4.2 * S, 1.8 * S, 'fur');
      M.ball(P(A.E, d), 1.9 * S, 'rib', 1.3);
      M.mass(P(A.E, d), P(A.W, d), 2.2 * S, 1.1 * S, 'skin');
      M.mass(P(A.W, d), P(A.K, d), 2 * S, 2.3 * S, 'skin', 1.3);
      const u = { x: Math.cos(A.b * D2R), y: -Math.sin(A.b * D2R) }, cdir = M.norm({ x: -u.x, y: 0, u: -u.y });
      for (let i = -1; i <= 1; i++) M.horn(P(A.K, d + i * 1.6), scDir(cdir), M.norm({ x: -1, y: 0, u: -1.4 }), 6 * S, 1.1 * S, 'claw', 3, 1.5);
    };
    leg(J.hipF, -6, -15); arm(J.armF, -8);
    // the body: a narrow pelvis, a starved ribcage, the shoulders humped high
    M.ball(P(J.hip), 6.4 * S, 'fur');
    M.mass(P(B(-9, -33)), P(B(2, -38)), 6.2 * S * br, 8 * S * br, 'skin');
    M.ball(P(B(6, -42)), 9.2 * S, 'fur');
    M.mass(P(B(2, -45)), P(B(-6, -40)), 6 * S, 5 * S, 'fur');
    // ribs standing out of the flank, near side
    M.mass(P(B(-2, -38), 6.5), P(B(5, -36), 6.5), 3.4 * S, 2.6 * S, 'mouth', 0);
    for (let i = 0; i < 3; i++) {
      const x = -3 + i * 3.4, a = P(B(x - 0.6, -41.5 + i * 0.6), 8.2), b = P(B(x + 1.4, -37.5), 9.6), c = P(B(x + 0.8, -33.8 + i * 0.4), 8.6);
      M.mass(a, b, 1 * S, 0.9 * S, 'rib', 1.5); M.mass(b, c, 0.9 * S, 0.65 * S, 'rib', 1.5);
    }
    // the neck, thrust forward and down from the hump
    M.mass(P(B(9, -46)), PH(H(0, 0)), 5.2 * S, 4 * S, 'fur');
    // the head: a bone skull, a heavy brow, a long face, the jaw hanging open
    M.ball(PH(H(1.5, -1.5)), 4.4 * S, 'bone');
    M.mass(PH(H(2, -0.5)), PH(H(10, 1.6)), 3.8 * S, 2.4 * S, 'bone');
    for (const d of [-2.6, 2.6]) M.mass(PH(H(2.2, -4), d), PH(H(7.4, -2.6), d * 1.1), 1.7 * S, 1.2 * S, 'bone', 1.4);
    const jw = p.jaw || 0, j0 = PH(H(3, 3.4)), j1 = PH(H(9.5, 3.6 + jw * 4.2));
    M.mass(PH(H(3.5, 2.6)), PH(H(9.2, 2.8 + jw * 2)), 1.8 * S, 1.2 * S, 'mouth', 0);
    M.mass(j0, j1, 1.5 * S, 1 * S, 'bone', 1.2);
    // teeth, with gaps: down from the upper jaw, up from the lower
    for (let i = 0; i < 4; i++) {
      M.horn(PH(H(4.2 + i * 1.7, 2), 1.6), M.norm({ x: 0, y: 0.2, u: -1 }), M.norm({ x: 0, y: 0, u: -1 }), (1.6 + (i % 2) * 0.6) * S, 0.5 * S, 'bone', 1, 1.6);
      if (jw > 0.3) M.horn(M.add(M.mix(j0, j1, 0.2 + i * 0.22), { x: 0, y: 1.6, u: 0 }), M.norm({ x: 0, y: 0.2, u: 1 }), M.norm({ x: 0, y: 0, u: 1 }), 1.4 * S, 0.5 * S, 'bone', 1, 1.6);
    }
    // the near arm and leg in front
    leg(J.hip, 6, -10); arm(J.armN, 8);
    M.flush();

    // the eyes: two slits sunk far apart under the brow
    for (const d of [-3.2, 3.2]) M.eye(PH(H(4.6, -1.9), d), { x: -0.3, y: 1, u: 0 }, 2, 2.4, 0.35 + 0.3 * hol);
    // the throat, glowing deep in the open mouth
    M.glow(PH(H(5, 3.2)), 3 + jw * 2, 0.12 + 0.2 * jw, K.C.glow);
    // between the ribs, the hollow lights up before it strikes
    if (hol > 0.05) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
      const q = P(B(-1.6 + i * 2.2 + k * 0.6, -40 + k * 2.6), 8.6);
      if (M.dot(q, HM.acid[Math.min(3, (hash2(i, k, 3) * 2.4 + hol * 1.6) | 0)], 1.2)) M.ember(q, HM.acid[2], 0.5 * hol);
    }
    if (hol > 0.05) M.glow(P(B(2, -37), 9), 6, 0.2 * hol, K.C.glow);

    // matted fur: ropes standing off the spine and hump, a mane over the neck, rags under the belly,
    // and fringes hanging from the arms
    for (let i = 0; i <= 56; i++) {
      const k = hash2(i, 1, 1), x = lerp(-15, 13, k), y = -33 - 12 * Math.sin(Math.PI * Math.min(1, k * 1.05)) + (k > 0.85 ? 6 * (k - 0.85) / 0.15 : 0);
      const a = (150 + 22 * k + (hash2(i, 4, 1) - 0.5) * 36) * D2R + J.rot;
      const len = (2 + 7 * Math.pow(Math.sin(Math.PI * k), 2) + hash2(i, 5, 1) * 4) * S;
      M.hair(P(B(x, y + 2.5), (hash2(i, 6, 1) - 0.5) * 12), { x: -Math.cos(a), y: 0.15, u: Math.sin(a) }, len, HM.furS, (0.25 + hash2(i, 7, 1) * 0.6) * (0.45 + 0.55 * k), i % 3 ? 1 : 2, 0.09, 3);
    }
    for (let i = 0; i < 22; i++) {
      const q = P(B(9 + hash2(i, 1, 2) * 7, -45 + hash2(i, 2, 2) * 8), 4 + hash2(i, 3, 2) * 10);
      M.hair(q, { x: -0.5, y: 0.3, u: -0.8 }, (4 + hash2(i, 4, 2) * 5) * S, HM.furS, 0.35 + hash2(i, 5, 2) * 0.55, i % 3 ? 1 : 2, 0.05, 2.5);
    }
    for (let i = 0; i < 64; i++) {
      const q = P(B(-14 + hash2(i, 1, 8) * 26, -46 + hash2(i, 2, 8) * 14), 12 + hash2(i, 3, 8) * 5);
      M.hair(q, { x: 1, y: 0.25, u: -0.25 - hash2(i, 6, 8) * 0.4 }, (2.5 + hash2(i, 4, 8) * 3.5) * S, HM.furS, 0.35 + hash2(i, 5, 8) * 0.55, i % 4 ? 1 : 2, 0.04, 2);
    }
    for (let i = 0; i <= 14; i++) M.hair(P(B(lerp(-14, 6, i / 14), -31 + Math.sin(i / 14 * Math.PI) * 1.5), 5 + hash2(i, 3, 3) * 2), { x: 0.2, y: 0.3, u: -1 }, (2.5 + hash2(i, 1, 3) * 3) * S, HM.furS, 0.3 + hash2(i, 2, 3) * 0.3, 1, 0, 2);
    for (const [A, d] of [[J.armN, 14], [J.armF, -2]]) for (let i = 0; i < 9; i++) {
      const q = P({ x: lerp(A.S.x, A.E.x, 0.15 + i * 0.1), y: lerp(A.S.y, A.E.y, 0.15 + i * 0.1) }, d);
      M.hair(q, { x: 0.7, y: 0.2, u: -1 }, (4 + hash2(i, d, 4) * 5) * S, HM.furS, 0.4 + hash2(i, d, 5) * 0.5, 1, 0.04, 2);
    }
    const tint = o.tint;
    if (o.smear) prSweep(s => ART.hollowmaw.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#f6ffe4', '#d8f0a8', '#7aa040', '#30461a'], o.smear.seed);
    sprKeep(st, true, tint, '#ffd6a8');
  },
};

// ---------------------------------------------------------------- the Barbtail

const BT_S = 1.6;
const BT_BASE = { lean: 0, crouch: 0, cock: 0, raise: 0, snap: 0.2, venom: 0, tilt: 0, yaw: 0, hyaw: 0, breath: 0, gait: 0, q: 0 };
const btPose = o => Object.assign({}, BT_BASE, o);
const BT_POSES = {
  idle: btPose({ yaw: 22, raise: 0.35 }),
  home: btPose({ yaw: 22, raise: 0.35 }),
  // the sting: the tail cocked far back and high, the barb dripping, the body low
  sting: btPose({ cock: 1, crouch: 2, lean: -3, raise: 0.3, snap: 0.5, venom: 1 }),
  // the pincers: both raised wide open
  pinch: btPose({ raise: 1, snap: 1, lean: 4, crouch: 1, cock: 0.3, venom: 0.3 }),
};
const BT = {
  tilt: 0.5,
  pal: {
    shell: [['#050306', '#0b070c', '#140d14', '#1f141d', '#2e1e2a', '#43303e', '#5e4858', '#86707e'], 'iron', 6],
    soft: [['#050304', '#0c080b', '#160f14', '#22171e', '#30222a'], 'body', 1],
    barb: [['#2a2420', '#4e463c', '#7a705e', '#a89c84', '#d2c8ae'], 'bone'],
    venom: [['#1a0420', '#3a0a44', '#6a1678', '#a02cb0', '#d65ae0', '#f6a8ff'], 'fire', 9],
  },
  light: { eye: '#ff9af4', glow: '#c040e0' },
  bristle: ['#050306', '#100a10', '#21151f', '#3a2836', '#6a5060', '#a08a96'].map(PK),
  drip: ['#6a1678', '#a02cb0', '#d65ae0', '#f6a8ff'].map(PK),
};
// the tail's joint angles (degrees: 90 up, 180 back), at rest and cocked
const BT_TAIL0 = [116, 96, 66, 32, -8, -52], BT_TAIL1 = [146, 130, 110, 82, 48, 6], BT_SEG = [8, 8, 8, 7.5, 7, 5.5];

ART.barbtail = {
  rest: 'idle', facing: 'left', stepSfx: 'step', poses: BT_POSES, mass: 1.3,
  hitY: 22, hitX: 34, front: 30, face: { x: -26, y: -20 },
  shoulder: p => ({ x: -20, y: -24 + Math.round(p.crouch) }),
  idle(p, t, id) { const q = Math.floor(t * 12) / 12 + id * 1.7; p.breath = 0.5 + 0.5 * Math.sin(q * 3.1); p.q = q; p.hyaw = Math.sin(q * 0.7) * 8; },
  joints(p) {
    const tl = p.tilt * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
    const T = q => ({ x: -(q.x * ct - q.y * sn) * BT_S, y: (q.x * sn + q.y * ct) * BT_S });
    const cr = Math.round(p.crouch), rot = -p.lean * D2R, piv = { x: 0, y: -12 };
    const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y, c = Math.cos(rot), s = Math.sin(rot); return { x: piv.x + dx * c + dy * s, y: piv.y - dx * s + dy * c + cr }; };
    // the tail: a chain of segments from the rump, each joint between rest and cocked, quivering
    const tail = [B(-19, -19)];
    let a0 = 0;
    for (let i = 0; i < 6; i++) {
      const qv = p.cock > 0.5 ? Math.sin((p.q || 0) * 31 + i) * 2.5 * p.cock : Math.sin((p.q || 0) * 1.3 + i * 0.7) * 2;
      a0 = lerp(BT_TAIL0[i], BT_TAIL1[i], p.cock) + qv - p.lean;
      tail.push(hmAt(tail[i], a0, BT_SEG[i]));
    }
    const head = B(17, -13);
    return { T, B, rot, cr, tail, tailA: a0, head };
  },
  edge(p) { const J = ART.barbtail.joints(p), n = J.tail.length - 1; return [J.T(J.tail[n - 1]), J.T(hmAt(J.tail[n], J.tailA, 5))]; },
  draw(p, st, o = {}) {
    const S = BT_S, J = ART.barbtail.joints(p), { T, B } = J;
    const K = scStart(st, BT, [-120, -120, 120, 16], Math.floor((p.q || 0) * 12), p.yaw || 0), M = scM();
    const P = scPoint(T, BT.tilt), br = 1 + 0.04 * (p.breath || 0), ven = p.venom || 0;
    const dir = (a, b) => M.norm(M.sub(b, a));

    // eight legs, four a side: thin, kneed high above the body, the front pairs reaching forward
    const FX = [16, 8, -7, -15], RX = [9, 4, -2, -8];
    const leg = (i, d) => {
      const far = d < 0, r = B(RX[i], -13), fx = RX[i] + FX[i] * 1.15 + (far ? 2 : 0), k = { x: RX[i] + FX[i] * 0.55, y: -21 + J.cr * 0.6 - (far ? 2 : 0) };
      const f = { x: fx, y: far ? -3 : 0 };
      M.mass(P(r, d * 0.4), P(k, d * 0.8), 1.7 * S, 1.3 * S, 'shell');
      M.ball(P(k, d * 0.8), 1.4 * S, 'soft');
      M.mass(P(k, d * 0.8), P(f, d), 1.3 * S, 0.5 * S, 'shell');
      return { k, f, d };
    };
    const legsF = [0, 1, 2, 3].map(i => leg(i, -12));
    // a pincer: a jointed arm, a swollen claw, a fixed finger and a moving one
    const pincer = (d, far) => {
      const rz = p.raise || 0, sh = B(15, -15), el = { x: sh.x + 5, y: sh.y - 9 - rz * 8 }, hb = { x: el.x + 7, y: el.y + 1 - rz * 5 }, ht = { x: hb.x + 6, y: hb.y - rz * 2 };
      const o2 = far ? { x: 2, y: -3 } : { x: 0, y: 0 }, A = q => P({ x: q.x + o2.x, y: q.y + o2.y }, d);
      M.mass(A(sh), A(el), 2.6 * S, 2 * S, 'shell'); M.mass(A(el), A(hb), 2 * S, 2.4 * S, 'shell');
      M.mass(A(hb), A(ht), 5.2 * S, 3.6 * S, 'shell', 1.3);
      const fw = dir(A(hb), A(ht)), sn = 0.35 + (p.snap || 0) * 0.9;
      M.horn(M.add(A(ht), { x: 0, y: 0, u: 1.4 * S }), M.norm(M.add(fw, { x: 0, y: 0, u: 1 }, -0.1)), M.norm({ x: fw.x, y: 0, u: -1 }), 8.5 * S, 1.9 * S, 'barb', 3, 1.4);
      M.horn(M.add(A(ht), { x: 0, y: 0, u: -1.4 * S }), M.norm(M.add(fw, { x: 0, y: 0, u: -1 }, sn)), M.norm({ x: fw.x, y: 0, u: 1 }), 7.5 * S, 1.7 * S, 'barb', 3, 1.4);
      return { el, hb, ht, o2 };
    };
    const pinF = pincer(-8, true);
    // the body: a plated head, then the segments of the back, lowest at the rump
    M.mass(P(B(4, -16)), P(J.head), 7 * S * br, 5.2 * S, 'shell', 1.2);
    M.ball(P(B(-3, -16)), 7.6 * S * br, 'shell', 1.2);
    M.ball(P(B(-10, -17)), 6.8 * S * br, 'shell', 1.2);
    M.ball(P(B(-16, -18)), 5.4 * S, 'shell', 1.2);
    // the ridges where one plate laps the next
    // mouthparts under the head
    for (const d of [-2, 2]) M.mass(P(B(19, -11), d), P(B(22, -9), d * 1.2), 1.6 * S, 0.9 * S, 'soft');
    // the tail: soft rings between hard segments, thinning to a heavy bulb and the barb
    const tl = J.tail, n = tl.length - 1;
    for (let i = 0; i < n; i++) {
      const r = lerp(4.6, 3, i / (n - 1)) * S;
      M.mass(P(tl[i], -1), P(tl[i + 1], -1), r, r * 0.92, 'shell', 1.2);
      M.ball(P(tl[i + 1], -1), r * 0.78, 'soft');
    }
    const bulbDir = { x: Math.cos(J.tailA * D2R), y: -Math.sin(J.tailA * D2R) }, bulbEnd = { x: tl[n].x + bulbDir.x * 6, y: tl[n].y + bulbDir.y * 6 };
    M.mass(P(tl[n], -1), P(bulbEnd, -1), 3.6 * S, 4.4 * S, 'shell', 1.3);
    const barb = M.horn(P(bulbEnd, -1), dir(P(tl[n], -1), P(bulbEnd, -1)), M.norm({ x: -0.3, y: 0, u: -1 }), 8 * S, 1.8 * S, 'barb', 3, 1.6);
    const legsN = [0, 1, 2, 3].map(i => leg(i, 12));
    const pinN = pincer(9, false);
    M.flush(1.1);

    // eyes: a pair on top of the head and two small ones beside them
    M.eye(P(B(15, -17), 2.5), { x: -0.5, y: 0.6, u: 0.6 }, 1, 2, 0.3 + 0.3 * ven);
    M.eye(P(B(15, -17), -1.5), { x: -0.5, y: 0.6, u: 0.6 }, 1, 2, 0.3 + 0.3 * ven);
    for (const d of [4.5, -3.5]) M.dot(P(B(18, -14), d), PK('#d65ae0'));
    // venom: a seam down the bulb, wells and drips at the barb as it cocks
    for (let k = 0; k <= 4; k++) M.dot(P({ x: lerp(tl[n].x, bulbEnd.x, k / 4), y: lerp(tl[n].y, bulbEnd.y, k / 4) + 1.5 }, 3), BT.drip[k < 2 ? 0 : ven > 0.5 ? 2 : 1], 2);
    M.dot(barb, BT.drip[ven > 0.5 ? 3 : 2], 3);
    if (ven > 0.5) for (const [dx, du] of [[1, 0], [0, -1], [-1, 0], [0, -2]]) M.dot(M.add(barb, { x: dx, y: 0, u: du }), BT.drip[du < -1 ? 1 : 2], 3);
    if (ven > 0.05) {
      M.glow(barb, 3 + ven * 3, 0.25 * ven + 0.08, K.C.glow);
      for (let k = 1; k <= Math.round(ven * 3); k++) M.ember(M.add(barb, { x: 0, y: 0, u: -k * 1.2 }), BT.drip[3 - Math.min(2, k - 1)], 0.8);
    }
    // bristles: fringes along the plates' edges, the legs and the pincers, and tufts on the tail
    for (const [x, y, w] of [[1, -23.5, 7], [-6, -23.5, 7], [-13, -22.5, 6], [-18, -21.5, 4.5]]) {
      M.line(P(B(x - 1.2, y - 1), -w * 0.9), P(B(x - 1.2, y - 1.2), w * 0.9), K.R.shell[6], 1.4, true);
      for (let i = 0; i < 5; i++) {
        const d = lerp(-w, w, hash2(i, x, 1)), side = d > 0 ? 1 : -1;
        M.hair(P(B(x - 1.5, y + 1), d), { x: 0.9, y: side * 0.5, u: 0.15 }, (2 + hash2(i, x, 2) * 3) * S, BT.bristle, 0.3 + hash2(i, x, 3) * 0.5, 1, 0.12, 2.5);
      }
    }
    for (const L of legsN.concat(legsF)) for (let i = 0; i < 2; i++) {
      const q = P({ x: lerp(L.k.x, L.f.x, 0.15 + i * 0.3), y: lerp(L.k.y, L.f.y, 0.15 + i * 0.3) }, L.d * 0.9);
      M.hair(q, { x: L.f.x > L.k.x ? -0.7 : 0.7, y: 0.2, u: 0.4 }, (1.8 + hash2(i, L.d, L.f.x) * 1.5) * S, BT.bristle, 0.4, 1, 0, 2);
    }
    for (const [Pn, d] of [[pinN, 9], [pinF, -8]]) for (let i = 0; i < 6; i++) {
      const q = P({ x: lerp(Pn.el.x, Pn.ht.x, i / 5) + Pn.o2.x, y: lerp(Pn.el.y, Pn.ht.y, i / 5) + 3 + Pn.o2.y }, d);
      M.hair(q, { x: 0.3, y: 0.3, u: -1 }, (1.6 + hash2(i, d, 7) * 2) * S, BT.bristle, 0.35, 1, 0, 2);
    }
    for (let i = 0; i < 46; i++) {
      const x = -19 + hash2(i, 1, 6) * 36, y = -18 - hash2(i, 2, 6) * 7, d = (hash2(i, 3, 6) - 0.35) * 12, L = 1.5 + hash2(i, 4, 6) * 2;
      M.line(P(B(x, y), d + 3), P(B(x - L, y + 0.3), d + 3), K.R.shell[hash2(i, 5, 6) < 0.3 ? 6 : 5], 3.2, true);
    }
    for (let i = 1; i < n; i++) for (let k = 0; k < 3; k++) M.hair(P(tl[i], 2 + k), { x: 0.8, y: 0.3, u: 0.3 - k * 0.3 }, (1.5 + hash2(i, k, 9) * 2) * S, BT.bristle, 0.3 + hash2(k, i, 9) * 0.4, 1, 0.05, 2.5);

    if (o.smear) prSweep(s => ART.barbtail.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#fff0fe', '#f0b0f8', '#a02cb0', '#3a0a44'], o.smear.seed);
    sprKeep(st, true, o.tint, '#ffd6a8');
  },
};

KITS.hollowmaw = { name: 'Hollowmaw', art: 'hollowmaw', hp: 60, passive: true };
KITS.barbtail = { name: 'Barbtail', art: 'barbtail', hp: 60, passive: true };
