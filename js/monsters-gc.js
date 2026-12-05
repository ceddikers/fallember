'use strict';
// The enemies sculpted the Gravecaller way (v0.4.0 trial, 2026-12-04): "can we try using the 3d
// pixelated look we do for gravecaller, but use it here for enemies?"
//
// Gravecaller's sculptor (pixel/beasts.js, pixel/sculpt.js, in js/gc/hunter.js as GC.M) builds a body
// from rounded masses with real depth: each is lit from the upper left with a hard gloss, they merge by
// depth, a dark crease runs wherever one passes behind another, and each material is cut to a short
// ramp of tones with its own texture (fur, stone, feathers). Strands of fur, eyes, teeth and claws go on
// afterwards and hide behind whatever is nearer.
//
// The monsters are still our own designs, and each keeps the skeleton and pose channels of its flat
// drawing (js/tusker.js, js/duskwing.js, js/golem.js), so every move, its timing and what it telegraphs
// are unchanged. Points are art pixels from the feet: x across the screen, y toward the viewer, u up.

// How the body is turned: yaw degrees about the upright, its head toward the camera. Standing by they
// stand turned toward you, the way Octopath's monsters do, and turn side-on to the hero to attack.
const SCY = { c: 1, s: 0 };
const scTurn = (x, d, c, s) => ({ x: x * c + d * s, y: -x * s + d * c });

// Starts a sculpted frame: the buffer, the depth buffer, the colours and the turn.
function scStart(st, kit, box, tick, yaw = 0) {
  const K = GC.kitColors(kit, 'A', false);
  SCY.c = Math.cos(yaw * D2R); SCY.s = Math.sin(yaw * D2R);
  prBegin(box[0], box[1], box[2], box[3]);
  Object.assign(GC.MO, { rc: 1, rn: 0, o: { x: 0, y: 0, u: 0 }, T: kit.tilt || 0.5, st, K, tick, floor: 0 });
  st.glow = []; st.fx = [];
  GC.scBegin(K.mats);
  return K;
}

// A point of a flat skeleton (T maps it to the screen), out toward the viewer by d. It stays where the
// flat drawing has it on screen (so feet stay on the floor and smears follow the same edges); d only
// says what is in front of what, and how the light falls.
// Turned toward the camera, what comes forward comes nearer, and so lower on the floor.
function scAt(s, d, tilt, d0 = d) { const r = scTurn(s.x, d, SCY.c, SCY.s); return { x: r.x, y: r.y, u: -s.y + d0 * tilt }; }
const scPoint = (T, tilt) => (q, d = 0) => scAt(T(q), d, tilt);
// a point of the head, which turns on its own about the neck by hy degrees (looking about)
function scHead(T, tilt, neck, hy) {
  const n = T(neck), c = Math.cos(hy * D2R), sn = Math.sin(hy * D2R);
  return (q, d = 0) => { const p = T(q), r = scTurn(p.x - n.x, d, c, sn); return scAt({ x: n.x + r.x, y: p.y }, r.y, tilt, d); };
}
// a direction, turned with the body; and the sculptor's tools, taking their directions turned
const scDir = v => { const r = scTurn(v.x, v.y, SCY.c, SCY.s); return { x: r.x, y: r.y, u: v.u }; };
const scM = () => Object.assign({}, GC.M, {
  hair: (p, v, ...a) => GC.M.hair(p, scDir(v), ...a),
  eye: (p, out, ...a) => GC.M.eye(p, scDir(out), ...a),
  horn: (p, d, to, ...a) => GC.M.horn(p, d, scDir(to), ...a),
});

// ---------------------------------------------------------------- the Tusker

const TUSK3 = {
  tilt: 0.5,
  pal: {
    hide: [['#0c0708', '#1c1112', '#301c1a', '#4c2c22', '#70422c', '#9a6038', '#c88a52'], 'body', 1],
    low: [['#08050a', '#140c0e', '#221614', '#36241e', '#4e3628'], 'body', 1],
    hoof: [['#060408', '#120c12', '#221a20', '#3a3036', '#5c5054'], 'iron', 6],
    tusk: [['#3a3226', '#6e624c', '#a89a7a', '#d6cbaa', '#f4ecd4', '#fffaee'], 'bone'],
    nose: [['#1a0e10', '#36201f', '#5c3836', '#865652', '#b07c74'], 'body', 5],
    mouth: [['#050304', '#0c0607', '#160a0c'], 'body', 9],
  },
  light: { eye: '#ffd070', glow: '#ff7a2a' },
  bristle: ['#070406', '#120a0c', '#1e1010', '#3a1c14', '#7a3a1c', '#c4682e', '#f0a05a'].map(PK),
  shag: ['#0c0708', '#1c1112', '#301c1a', '#4c2c22', '#70422c', '#9a6038'].map(PK),
};

ART.tuskerGC = Object.assign({}, ART.tusker, {
  draw(p, st, o = {}) {
    const S = 1.35, J = ART.tusker.joints(p), { T, B, H } = J;
    const K = scStart(st, TUSK3, [-110, -120, 110, 16], Math.floor((p.ripple || 0) * 12), p.yaw || 0), M = scM();
    // a point of its skeleton, out toward the viewer by d
    const P = scPoint(T, TUSK3.tilt), PH = scHead(T, TUSK3.tilt, H(0, 0), p.hyaw || 0), br = 1 + 0.05 * (p.breath || 0);
    const dir = (a, b) => M.norm(M.sub(b, a));

    // legs: a heavy ham or shoulder, a thin dark shank and a split hoof. Hind legs bend back at the hock.
    const leg = (top, foot, hind, d) => {
      const mid = { x: lerp(top.x, foot.x, hind ? 0.55 : 0.5) + (hind ? -3.5 : 1), y: lerp(top.y, foot.y, hind ? 0.55 : 0.5) };
      const A = P(top, d), Mi = P(mid, d), F = P({ x: foot.x, y: foot.y - 2.2 }, d);
      M.mass(A, Mi, (hind ? 6.6 : 5.4) * S, (hind ? 3.2 : 2.9) * S, 'hide');
      M.mass(Mi, F, (hind ? 2.4 : 2.3) * S, 1.8 * S, 'low');
      const h0 = P({ x: foot.x - 1.6, y: foot.y - 1.4 }, d), h1 = P({ x: foot.x + 2.2, y: foot.y - 1.2 }, d);
      M.mass(h0, h1, 1.9 * S, 1.7 * S, 'hoof', 1.3);
    };
    leg(J.hipF, J.feet.hindF, true, -5.5); leg(J.shF, J.feet.frontF, false, -5);
    leg(J.hip, J.feet.hind, true, 5.5); leg(J.sh, J.feet.front, false, 5);

    // the body: haunch, a deep barrel, and the hump over the shoulders, its highest point
    M.ball(P(B(-18, -26)), 9.5 * S, 'hide');
    M.mass(P(B(-10, -24)), P(B(4, -25)), 10 * S * br, 10.6 * S * br, 'hide');
    M.mass(P(B(-16, -30)), P(B(4, -35)), 6.5 * S, 8 * S, 'hide');
    M.ball(P(B(7, -32 - (p.breath || 0) * 0.6)), 10.4 * S * (1 + 0.025 * (p.breath || 0)), 'hide');
    M.mass(P(B(13, -27)), P(B(17, -21)), 8 * S, 6 * S, 'hide');
    // the tail, a short rope
    const dg = p.drag || 0, ta = clamp(p.tail + dg * 4, -70, 80) * D2R, tr = (x, y) => B(-25 + x * Math.cos(ta) - y * Math.sin(ta), -28 + x * Math.sin(ta) + y * Math.cos(ta));
    M.mass(P(B(-25, -28)), P(tr(-5, 4)), 1.6 * S, 1.1 * S, 'hide');

    // the head: a long wedge carried low, heavy brows, the snout ending in a flat disc
    M.mass(P(B(14, -28)), PH(H(2, 0)), 7.6 * S, 6.4 * S, 'hide');
    M.mass(PH(H(2, -1)), PH(H(12, -1)), 6 * S, 4.8 * S, 'hide');
    M.mass(PH(H(11, 1)), PH(H(21, 3)), 4.4 * S, 3.2 * S, 'hide');
    M.mass(PH(H(5, -4.4), 2), PH(H(13, -3.4), 2), 2.2 * S, 1.6 * S, 'hide');
    M.mass(PH(H(5, -4.4), -2), PH(H(13, -3.4), -2), 2.2 * S, 1.6 * S, 'hide');
    M.mass(PH(H(6, 5)), PH(H(17, 6)), 3.2 * S, 2.2 * S, 'hide');
    M.mass(PH(H(9, 6.4)), PH(H(19, 5.4)), 1.2 * S, 0.9 * S, 'mouth', 0);
    const snout = PH(H(23, 4.2)), sd = dir(PH(H(12, 2)), snout);
    M.mass(snout, M.add(snout, sd, 1.2), 2.7 * S, 2.6 * S, 'nose', 1.4);
    // ears laid back
    const ear = clamp(p.ear + Math.abs(dg) * 0.08, 0, 1.4);
    for (const d of [-3.6, 3.6]) M.mass(PH(H(1, -6), d), PH(H(-4 - ear * 3, -13 + ear * 4), d * 1.2), 2.2 * S, 0.7 * S, 'hide');
    // the tusks: out of the jaw, then hooking up and back
    for (const d of [-4, 4]) {
      const a = PH(H(13.5, 6.5), d), b = PH(H(19, 7.5), d * 1.2);
      M.horn(a, dir(a, b), M.norm({ x: 0.55, y: d * 0.04, u: 1 }), 15 * S, 2.1 * S, 'tusk', 5, 1.6);
    }
    M.flush();

    // details: the eye, the nostrils, the bristles, the shag under the belly
    M.eye(PH(H(9, -2), 5.6), { x: -0.2, y: 1, u: 0.1 }, 1, 2.6, p.hackle > 0.5 || p.blue > 0.2 || o.angry ? 0.7 : 0.4);
    M.dot(M.add(snout, sd, 2.4), K.R.mouth[1]);
    for (let i = 0; i <= 34; i++) {
      const k = i / 34, x = lerp(-21, 17, k), y = -38 - 7 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + (k > 0.85 ? (k - 0.85) * 30 : 0);
      const len = (4 + 7 * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (i % 2 ? 0.7 : 1) + hash2(i, 3, 7) * 2.5) * (1 + 0.45 * p.hackle) * S;
      const a = (-100 - 30 * (1 - k) * (1 - 0.6 * p.hackle) + (hash2(i, 5, 7) - 0.5) * 16 + Math.sin(i * 0.9 - (p.ripple || 0) * 5) * 7 - dg * 2.2 * (0.5 + k)) * D2R + J.rot;
      const r0 = P(B(x, y + 2), (hash2(i, 9, 2) - 0.5) * 7);
      // (the screen's left is the boar's back: the angle is drawn mirrored)
      M.hair(r0, { x: -Math.cos(a), y: 0.2, u: -Math.sin(a) }, len, TUSK3.bristle, 0.15 + hash2(i, 2, 5) * 0.3, i % 3 ? 1 : 2, 0.02, 3);
    }
    for (let i = 0; i <= 18; i++) {
      const k = i / 18, q = P(B(lerp(-20, 16, k), -16 + Math.sin(k * Math.PI) * 1.5), 6 + hash2(i, 4) * 2);
      M.hair(q, { x: 0.3, y: 0.3, u: -1 }, (2 + hash2(i, 6, 1) * 2.4) * S, TUSK3.shag, 0.35 + hash2(i, 7) * 0.3, 1, 0, 2);
    }
    // a shaggy mane over the neck and shoulders, laid back and down, and clumps along the flank
    for (let i = 0; i < 26; i++) {
      const k = i / 25, q = P(B(lerp(18, 2, k) + hash2(i, 1, 9) * 3, lerp(-29, -36, k) + hash2(i, 2, 9) * 5), 4 + hash2(i, 3, 9) * 5);
      M.hair(q, { x: 0.8 + dg * 0.07, y: 0.3, u: -0.7 }, (4 + hash2(i, 4, 9) * 5) * S, TUSK3.shag, 0.25 + hash2(i, 5, 9) * 0.55, i % 3 ? 1 : 2, 0.04, 2.5);
    }
    for (let i = 0; i < 20; i++) {
      const q = P(B(-20 + hash2(i, 1, 4) * 30, -22 - hash2(i, 2, 4) * 12), 7 + hash2(i, 3, 4) * 3);
      M.hair(q, { x: 1, y: 0.2, u: -0.3 }, (3 + hash2(i, 4, 4) * 3) * S, TUSK3.shag, 0.3 + hash2(i, 5, 4) * 0.5, 1, 0.05, 2);
    }
    for (let i = 0; i <= 7; i++) M.hair(PH(H(-1 + i * 1.4, 4 + i * 0.5), 6), { x: 0.4, y: 0.2, u: -1 }, (2.5 + hash2(i, 8, 3) * 2) * S, TUSK3.shag, 0.3, 1, 0, 2);
    M.hair(P(tr(-6, 6), 1), { x: 0.1, y: 0.2, u: -1 }, 4 * S, TUSK3.bristle, 0.2, 2, 0, 2);

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) prSweep(s => ART.tusker.edge(poseMix(o.smear.from, p, s), o.smear.part), o.smear.tail, ['#fff6e4', '#e8dcc0', '#a89a80', '#6a5e50'], o.smear.seed);
    sprKeep(st, true, tint, '#ffd6a8');
  },
});

// ---------------------------------------------------------------- the Duskwing

const DUSK3 = {
  tilt: 0.5,
  pal: {
    plume: [['#040308', '#0a0812', '#14101e', '#201a30', '#342a48', '#50446a', '#7c6e9c'], 'veil', 1],
    vane: [['#030206', '#08060e', '#100c18', '#1a1526', '#2a2238', '#3e3454', '#5c5078'], 'veil', 4],
    red: [['#160306', '#30080e', '#5a1018', '#8a1a22', '#ba2e2c', '#e85a3e'], 'fire', 1],
    beak: [['#26201a', '#524838', '#8a8068', '#bcb296', '#e6dec4', '#fffaea'], 'bone'],
    leg: [['#0c0a0e', '#1e1a22', '#34303a', '#524c58', '#76707c'], 'iron', 3],
    claw: [['#030204', '#09070b', '#151116', '#262026', '#3c343a'], 'iron'],
    mouth: [['#0c0206', '#22060c', '#3a0a14'], 'body', 9],
  },
  light: { eye: '#ff6a4a', glow: '#ff3a2a' },
  crest: ['#040308', '#0c0a14', '#1a1528', '#2e2644', '#4c4068', '#7a6c9c'].map(PK),
  ruff: ['#1a0408', '#3a0a12', '#6a1420', '#a02428', '#d8463a', '#ff8a5a'].map(PK),
};

ART.duskwingGC = Object.assign({}, ART.duskwing, {
  draw(p, st, o = {}) {
    const S = 1.25, J = ART.duskwing.joints(p), { T, B, H } = J;
    const K = scStart(st, DUSK3, [-125, -185, 125, 16], Math.floor((p.beat || 0) * 24), p.yaw || 0), M = scM();
    const P = scPoint(T, DUSK3.tilt), PH = scHead(T, DUSK3.tilt, H(0, 0), p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));

    // one feather: a long blade, cupped (its tip a little further back than its root, so the light runs
    // along it), torn at the end on some, with a darker line round it to part it from the next
    const feather = (root, ang, L, w, d, mat, i) => {
      const u = { x: -Math.cos(ang), y: -Math.sin(ang) }, v = { x: -u.y, y: u.x }, torn = hash2(i, 3, 11) < 0.35 ? 0.86 : 1;
      const at = (k, s, dd = 0) => P({ x: root.x + u.x * L * k + v.x * w * s * S, y: root.y + u.y * L * k + v.y * w * s * S }, d - k * 2.4 + dd);
      M.poly([at(0, -0.6), at(0.35, -1, 0.6), at(0.8, -0.8, 0.4), at(torn, -0.25), at(torn * 0.97, 0.3), at(0.75, 1, -0.6), at(0.3, 0.9, -0.4), at(0, 0.6)], mat,
        { b: [0.04, 0.1, 0.06, 0, -0.02, -0.05, -0.04, 0].map(x => x + (hash2(i, 5, 2) - 0.5) * 0.06), edge: 0.05 });
    };
    // a wing: secondaries off the forearm, primaries fanned from the wrist, the bones and coverts over them
    const wing = (W, d, far) => {
      const sp = W.spread, fo = p.fold;
      for (let i = 0; i < 5; i++) {
        const k = 0.15 + i * 0.2, r = { x: lerp(W.S.x, W.W.x, k), y: lerp(W.S.y, W.W.y, k) };
        feather(r, W.fa - lerp(1.15, 1.55, k) * sp - fo * 0.2, lerp(12, 15, k) * (1 - fo * 0.35), 2, d - 0.5, 'vane', i + (far ? 20 : 0));
      }
      for (let i = 6; i >= 0; i--) feather(W.W, W.fa + 0.3 - i * 0.2 * sp, lerp(25, 16, i / 6) * (1 - fo * 0.4), 2.1, d - 1 - i * 0.3, 'vane', i + 7 + (far ? 20 : 0));
      const cov = [W.S, W.E, W.W, { x: W.W.x + Math.cos(W.fa - 1.3) * -6, y: W.W.y + Math.sin(W.fa - 1.3) * -6 }, { x: W.S.x + Math.cos(W.fa - 1.3) * -7, y: W.S.y + Math.sin(W.fa - 1.3) * -7 }];
      M.poly(cov.map(q => P(q, d + 0.6)), 'red', { b: 0.04, edge: 0.08 });
      M.mass(P(W.S, d + 1), P(W.E, d + 1.5), 2.6 * S, 2.1 * S, 'plume'); M.mass(P(W.E, d + 1.5), P(W.W, d + 1), 2.1 * S, 1.5 * S, 'plume');
    };
    wing(J.wingF, -13, true);
    wing(J.wingN, 13, false);

    // the tail: a fan of ragged feathers behind and below
    const dg = p.drag || 0, swish = Math.sin((p.beat || 0) * 2.1) * 0.12;
    for (let i = 0; i < 5; i++) feather(B(-3, 9), -0.25 * Math.PI - 0.5 + i * 0.22 - p.lean * D2R * 0.3 + dg * 0.045 + swish * (0.6 + i * 0.2) + (J.tailA || 0), 11 + (i % 2) * 3, 1.8, (i - 2) * 1.5, 'plume', 40 + i);
    // legs: scaly shanks, and black talons hooked forward
    for (const [hip, foot, d] of [[B(-2, 8), J.footF, -3], [B(2, 8), J.foot, 3]]) {
      M.mass(P(hip, d), P(foot, d), 1.9 * S, 1.2 * S, 'leg');
      for (let i = -1; i <= 1; i++) M.horn(P(foot, d + i * 1.2), scDir(M.norm({ x: -0.8, y: i * 0.3, u: -0.4 })), M.norm({ x: 0.2, y: 0, u: -1 }), 4.5 * S, 0.8 * S, 'claw', 3, 1.4);
    }
    // the body, hunched, with the red ruff at its throat
    M.mass(P(B(-1, 8)), P(B(0, -8)), 7.2 * S * (1 + 0.04 * (p.breath || 0)), 7.6 * S * (1 + 0.05 * (p.breath || 0)), 'plume');
    M.ball(P(B(4, -9), 3), 5.2 * S, 'red');
    // the head: a round skull, the beak hooking down, the lower beak opening
    M.mass(P(B(3, -11)), PH(H(0, 0)), 4.6 * S, 4.4 * S, 'plume');
    M.ball(PH(H(0, -1.5)), 5 * S, 'plume');
    const b0 = PH(H(5, -1.6)), op = p.mouth * 2;
    M.horn(b0, dir(b0, PH(H(12, -1.6))), M.norm({ x: 0, y: 0, u: -1 }), 11 * S, 2.4 * S, 'beak', 4, 1.6);
    M.mass(PH(H(6, 1 + op * 0.4)), PH(H(11, 1.6 + op)), 1.3 * S, 0.7 * S, 'beak', 1.2);
    if (op > 0.5) M.mass(PH(H(6, 0.6), 1), PH(H(10, 1 + op * 0.6), 1), 1.1 * S, 0.8 * S, 'mouth', 0);
    M.flush();

    M.eye(PH(H(3, -2.4), 5.2), { x: -0.1, y: 1, u: 0.1 }, 1, 2.2, p.blue > 0.2 || o.angry ? 0.7 : 0.45);
    // a ragged crest, and the ruff's feathers standing out
    for (let i = 0; i < 7; i++) {
      const a = (-160 + i * 10 - dg * 2.5 + Math.sin((p.beat || 0) * 3 + i * 0.6) * 4) * D2R + p.look * D2R * 0.5;
      M.hair(PH(H(-2 + i * 1, -5.5 + i * 0.3), (i - 3) * 0.8), { x: -Math.cos(a), y: 0, u: -Math.sin(a) }, (5 + hash2(i, 4, 13) * 4 - i * 0.4) * S, DUSK3.crest, 0.3 + hash2(i, 2) * 0.4, 1, 0.02, 3);
    }
    for (let i = 0; i < 12; i++) M.hair(P(B(4 + i * 0.35, -12 + i * 1.6), 6), { x: -0.8, y: 0.3, u: -0.4 }, (2.5 + hash2(i, 2, 9) * 2.5) * S, DUSK3.ruff, 0.3 + hash2(i, 3, 9) * 0.4, 1, 0.03, 2.5);
    for (let i = 0; i < 16; i++) M.hair(P(B(-6 + hash2(i, 1, 5) * 12, -6 + hash2(i, 2, 5) * 14), 7), { x: 0.6, y: 0.2, u: -0.8 }, (2 + hash2(i, 3, 5) * 2.5) * S, DUSK3.crest, 0.35 + hash2(i, 4, 5) * 0.4, 1, 0.02, 2.5);

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) prSweep(s => ART.duskwing.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#fff0ec', '#ffb0a0', '#b8283a', '#4a1020'], o.smear.seed);
    sprKeep(st, true, tint, '#ffd0c8');
  },
});

// ---------------------------------------------------------------- the golem

const GOLEM3 = {
  tilt: 0.5,
  pal: {
    stone: [['#24201e', '#3e3834', '#5c544c', '#7e766a', '#a29a8a', '#c4bcaa', '#e4dece'], 'bone', 2],
    iron: [['#06060a', '#121218', '#24262e', '#3e424e', '#646a7a', '#a0a6b6'], 'iron', 6],
    moss: [['#0c120a', '#1a2812', '#2e421c', '#466228', '#6a8a38'], 'body', 1],
    slit: [['#3a1406', '#a04a18', '#ffa63a'], 'fire', 9],
  },
  light: { eye: '#ffd890', glow: '#ff9a3a' },
  moss: ['#0c120a', '#1a2812', '#2e421c', '#466228', '#6a8a38', '#9cb456'].map(PK),
};

ART.golemGC = Object.assign({}, ART.golem, {
  draw(p, st, o = {}) {
    const K = scStart(st, GOLEM3, [-80, -100, 80, 12], 0, p.yaw || 0), M = scM(), br = 1 + 0.03 * (p.breath || 0);
    const dg = p.drag || 0, G = golemRig(p, p.lean - dg * 0.35), lean = G.lean, cr = G.cr, tl = p.tilt * D2R;
    const T = q => { const c = Math.cos(tl), s = Math.sin(tl); return { x: -(q.x * c - q.y * s), y: q.x * s + q.y * c }; };
    const P = scPoint(T, GOLEM3.tilt), Bq = G.Bq, B = (x, y, d = 0) => P(Bq(x, y), d);
    const PH = scHead(T, GOLEM3.tilt, Bq(11, -48), p.hyaw || 0), BH = (x, y, d = 0) => PH(Bq(x, y), d);
    const ang = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });

    // legs: two stubby pillars on slab feet
    const hipY = G.hipY;
    for (const [hx, fx, lift, d] of [[G.feet[0].hx, G.feet[0].fx, G.feet[0].lift, -6], [G.feet[1].hx, G.feet[1].fx, G.feet[1].lift, 6]]) {
      M.mass(P({ x: hx, y: hipY }, d), P({ x: fx, y: -8 - lift }, d), 6.2, 5.4, 'stone');
      M.mass(P({ x: fx - 5, y: -4 - lift }, d), P({ x: fx + 7, y: -4 - lift }, d), 4, 4.2, 'stone', 0.8);
    }
    M.mass(P({ x: Math.round(lean * 0.5) - 8, y: hipY - 1 }), P({ x: Math.round(lean * 0.5) + 8, y: hipY - 1 }), 7, 7, 'stone');
    // the body: one great hunched boulder, highest behind the head
    M.ball(B(-4, -34), 14 * br, 'stone', 0.8);
    M.ball(B(-6, -50 - (p.breath || 0) * 0.7), 13.5 * br, 'stone', 0.8);
    M.ball(B(8, -44), 12, 'stone', 0.8);
    M.ball(B(-14, -50), 8, 'stone', 0.8);
    // an iron band round its middle, studded
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = B(Math.cos(a) * 19.5 + 0.5, -40 + Math.cos(a) * 1.5, Math.sin(a) * 14.5); M.ball(q, 1.9, 'iron', 1.4); }
    // the head: a heavy block sunk low and forward
    M.mass(BH(12, -50), BH(23, -50), 6.4, 5.4, 'stone', 0.8);
    M.mass(BH(13, -54, 0), BH(24, -53, 0), 3.6, 3, 'stone', 0.8);
    // arms: stone, an iron ring at each elbow, a block of a fist
    const arm = (S, a, b, d) => {
      const E = ang(S, a, 13), F = ang(E, b, 12), U = { x: Math.cos(b * D2R), y: -Math.sin(b * D2R) };
      M.mass(P(S, d), P(E, d), 5.8, 5, 'stone', 0.8); M.mass(P(E, d), P(F, d), 5.2, 4.8, 'stone', 0.8);
      M.mass(P({ x: E.x - U.x * 1.4, y: E.y - U.y * 1.4 }, d), P({ x: E.x + U.x * 1.4, y: E.y + U.y * 1.4 }, d), 3.4, 3.4, 'iron', 1.3);
      M.mass(P({ x: F.x + U.x * 2, y: F.y + U.y * 2 }, d), P({ x: F.x + U.x * 8, y: F.y + U.y * 8 }, d), 6.4, 6, 'stone', 0.7);
    };
    arm(Bq(-8, -51), G.aF, G.bF, -11);
    arm(Bq(3, -48), G.aN, G.bN, 11);
    M.ball(B(3, -51, 10), 7.8, 'stone', 0.8);
    M.flush(1.2);

    // the eye slit and the rune on its chest, glowing; moss along the top and in the seams
    const rune = [PK('#a0501c'), PK('#ffa63a'), PK('#ffe6a0')];
    M.line(BH(19, -49, 6.2), BH(24, -49, 5), rune[1], 2.5); M.dot(BH(23, -49, 5.5), rune[2], 2.5); M.glow(BH(22, -49, 6), 3, 0.25 + p.blue * 0.4, '#ff9a3a');
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; M.dot(B(8 + Math.round(Math.cos(a) * 3), -32 + Math.round(Math.sin(a) * 3), 14), rune[i % 3 === 0 ? 2 : 1], 3); }
    M.line(B(8, -37, 14), B(8, -28, 14), rune[1], 3); M.glow(B(8, -32, 14), 5, 0.18, '#ff9a3a');
    for (let i = 0; i < 26; i++) {
      const x = -20 + hash2(i, 1, 6) * 34, top = -60 - Math.max(0, 6 - Math.abs(x + 4) * 0.4);
      M.hair(B(x, top + hash2(i, 2, 6) * 6, -8 + hash2(i, 3, 6) * 16), { x: 0.2 + dg * 0.09 + Math.sin((p.mossT || 0) * 1.3 + i) * 0.25, y: 0.3, u: -1 }, 1.5 + hash2(i, 4, 6) * 3, GOLEM3.moss, 0.3 + hash2(i, 5, 6) * 0.5, 1, 0, 2);
    }

    if (o.smear) prSweep(s => ART.golem.edge(poseMix(o.smear.from, p, s), o.smear.part), o.smear.tail, ['#f2eadb', '#cfc6b4', '#948c7e', '#5e5750'], o.smear.seed);
    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.62 * p.blue } : o.tint;
    sprKeep(st, true, tint, '#ffd6a8');
    st.eyeGlow = p.blue;
  },
});

// ---------------------------------------------------------------- standing by
// The flat drawings' idles, with more on top that only a body with depth can do: the whole body drifts
// a little round and back, the head looks about on its own, the chest swells with each breath.
// v0.5.0 (the user: "enemies still stiff"): bigger, and never quite still. Each breathes with its whole
// body (the back rises and falls, not only the chest), rocks its weight, and now and then does
// something: the Tusker snorts and scrapes the floor, the Duskwing ruffles and snaps at the air, the
// golem rolls its shoulders and sheds grit. What is drawn apart from the body (idleFx) is timed by hashed
// time slots, like the Duskwing's feathers, so it is the same in every replay and never touches a fight.
const SNORT = 4.6, SCRAPE = 7.3, ROLL = 6.1;
ART.tuskerGC.idle = (p, t, id, c) => {
  ART.tusker.idle(p, t, id, c);
  const q = Math.floor(t * 15) / 15 + id * 2.9, br = Math.sin(q * TAU / 2.4);
  p.yaw += Math.sin(q * 0.37) * 9;
  p.hyaw = Math.sin(q * 0.9) * 14 + Math.sin(q * 2.3) * 4;
  p.breath = 0.5 + 0.5 * br;
  p.crouch += 0.8 - br * 1.2; p.head -= br * 4;
  p.lean += Math.sin(q * 0.6) * 3.5;
  // the snort: the head tossed up, the bristles stood up, the ears back
  const sn = bump((q + 0.3) % SNORT, 0, 0.5); p.head += sn * 12; p.hackle = Math.max(p.hackle, sn); p.ear = Math.max(p.ear, sn);
  // the scrape: a front hoof dragged back twice
  const sc = (q + 1.7) % SCRAPE; if (sc < 1.2) { p.paw = Math.max(p.paw, Math.abs(Math.sin(sc / 1.2 * TAU))); p.lean += 2; p.head -= 6; }
  if (c.aimed) p.hyaw = -p.yaw * 0.8;           // aimed at, it turns its head to stare at the hero
};
ART.tuskerGC.idleFx = (v, t) => {
  const id = v.u.id, q = t + id * 2.9, dir = -1;
  // breath steam from the snout as it snorts, and grit kicked back by the scrape
  const s1 = Math.floor((q + 0.3) / SNORT);
  if (s1 !== v.snortSlot && (q + 0.3) % SNORT > 0.18) {
    v.snortSlot = s1;
    Fx.kind('steam', { x: v.x + dir * 34, y: v.y - 18, dir, n: 6, life: 0.7, t0: t });
  }
  const s2 = Math.floor((q + 1.7) / SCRAPE);
  if (s2 !== v.scrapeSlot && (q + 1.7) % SCRAPE > 0.25) { v.scrapeSlot = s2; Fx.dust({ x: v.x + dir * 22, y: v.y, dir: -dir, n: 4, t0: t }); }
};
ART.duskwingGC.idle = (p, t, id, c) => {
  ART.duskwing.idle(p, t, id, c);
  const q = Math.floor(t * 15) / 15 + id * 1.9;
  p.yaw += Math.sin(q * 0.5) * 10;
  // a bird's head: it snaps to a new angle and holds it
  p.hyaw = (hash2(Math.floor(q / 0.8), id, 41) - 0.5) * 60;
  p.breath = 0.5 + 0.5 * Math.sin(q * 4.2);
  p.hov += Math.sin(q * 2.1) * 4 + Math.sin(q * 0.7) * 2;
  p.lean += Math.sin(q * 1.05) * 4;
  // now and then it snaps at the air
  const sn = bump(q % 5.6, 3, 0.3); p.mouth = Math.max(p.mouth, sn); p.lean += sn * 8;
  if (c.aimed) p.hyaw = -p.yaw;
};
ART.golemGC.idle = (p, t, id, c) => {
  ART.golem.idle(p, t, id, c);
  const q = Math.floor(t * 12) / 12 + id * 1.7, br = Math.sin(q * TAU / 3.4);
  p.yaw += Math.sin(q * 0.3) * 7;
  p.hyaw = Math.sin(q * 0.55 + 1) * 16;
  p.breath = 0.5 + 0.5 * br;
  p.crouch += br > 0.3 ? 0 : 1;
  p.lean += Math.sin(q * 0.45) * 1.6;
  p.aN += br * 5; p.aF += br * 4;
  p.mossT = q;
  // the shoulder roll: both arms heaved up and round, and dropped
  const r = (q + 2) % ROLL;
  if (r < 1.3) { const k = Math.sin(Math.PI * r / 1.3); p.aN += 26 * k; p.aF += 20 * Math.sin(Math.PI * clamp((r - 0.15) / 1.15, 0, 1)); p.bN -= 18 * k; p.bF -= 14 * k; p.lean -= 2 * k; p.crouch -= k; }
  if (c.aimed) p.hyaw = -p.yaw;
};
ART.golemGC.idleFx = (v, t) => {
  // grit shaken loose as the shoulders drop
  const q = t + v.u.id * 1.7, s = Math.floor((q + 2) / ROLL);
  if (s !== v.rollSlot && (q + 2) % ROLL > 1.15) {
    v.rollSlot = s;
    Fx.kind('grit', { x: v.x + 6, y: v.y - 66, n: 9, w: 24, floor0: v.y, life: 0.9, t0: t });
  }
};

// breath steam: pale puffs blown out ahead, swelling and thinning
FX_KINDS.steam = (q, e, u, dt) => {
  const T = ['#e8e2ee', '#b8b2c4', '#8a8498'];
  for (let i = 0; i < e.n; i++) {
    const late = hash2(i, e.seed, 1) * 0.15, a = dt - late;
    if (a < 0) continue;
    const r = 1 + a * 6 * (0.6 + hash2(i, e.seed, 2) * 0.6), x = e.x + e.dir * (4 + a * 30 * (0.5 + hash2(i, e.seed, 3))), y = e.y + (hash2(i, e.seed, 4) - 0.5) * 4 - a * 6;
    for (let yy = -Math.ceil(r); yy <= Math.ceil(r); yy++) for (let xx = -Math.ceil(r); xx <= Math.ceil(r); xx++) {
      const d = Math.hypot(xx, yy) / r, hx = Math.round(x + xx), hy = Math.round(y + yy);
      if (d > 1 || hash2(hx, hy, e.seed + i) < u * 1.2 - 0.1 + d * 0.3) continue;
      fxPx(q, hx, hy, T[d < 0.4 ? 0 : d < 0.75 ? 1 : 2]);
    }
  }
};
// grit: bits of stone falling from (x, y) to the floor, bouncing once
FX_KINDS.grit = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const late = hash2(i, e.seed, 1) * 0.3, a = dt - late;
    if (a < 0) continue;
    const x = Math.round(e.x + (hash2(i, e.seed, 2) - 0.5) * e.w + a * (hash2(i, e.seed, 3) - 0.5) * 20);
    let y = e.y + 160 * a * a, fl = e.floor0 - hash2(i, e.seed, 4) * 4;
    if (y > fl) { const b = a - Math.sqrt((fl - e.y) / 160); y = fl - Math.max(0, 30 * b - 160 * b * b); }
    fxPx(q, x, Math.round(y), i % 3 ? '#7e766a' : '#c4bcaa');
  }
};

// How heavy each is, for the recoil (View.recoilOf): the golem barely rocks, the Duskwing is thrown.
for (const [k, m] of [['tusker', 1.25], ['duskwing', 0.7], ['golem', 2.3]]) ART[k].mass = ART[k + 'GC'].mass = m;
