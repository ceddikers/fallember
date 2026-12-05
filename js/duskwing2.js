'use strict';
// The Duskwing, redrawn after the user's shrine pictures (v0.21.0 draft, 2026-12-05). The user: "can we make
// enemies that look more like the enemies in that cutscene picture so it fits the game better?"
//
// What the pictures show (docs/look/cutscenes/shrine.png, shrine-together.png): not a crow but a hunched
// wyvern-bird. Violet-black all over, its outline broken everywhere by spikes and torn feathers:
//  - a long crested head, the crest a fan of spines swept back; a dark hooked beak, open, with small teeth;
//    one burning red eye;
//  - long bony forelimbs held out in front, each ending in long hooked claws;
//  - huge ragged wings, many layers of narrow pointed feathers, their edges caught in ember light;
//  - a body bristling with spiky tufts, a tail of long ragged streamers.
// The one hot colour is ember orange on the feather and spine tips (the light of the wound they climb down
// from), with the red eye; the pale beak and the red ruff of the old design are gone.
//
// It is drawn on the old skeleton (ART.duskwing.joints) and pose channels, so every move, its timing and
// what it telegraphs are unchanged; only the drawing is new. Until it is approved, the game keeps the old
// one: tools/film.html &dw=2 films this one.

const DUSK4 = {
  tilt: 0.5,
  pal: {
    plume: [['#06040c', '#100b1e', '#1c1430', '#2a1f46', '#3c2c60', '#56427e', '#7c66a8'], 'veil', 1],
    vane: [['#050309', '#0c0818', '#161028', '#22193c', '#322552', '#4a3a6e', '#6a5694'], 'veil', 4],
    bone: [['#08060c', '#141020', '#221c32', '#342c48', '#4c4262', '#6a5e84'], 'iron', 3],
    beak: [['#060508', '#100d16', '#1e1a26', '#302a3a', '#463e52', '#6a6078', '#948aa4'], 'iron', 6],
    claw: [['#030204', '#09070b', '#151116', '#262026', '#3c343a', '#5c5258'], 'iron'],
    mouth: [['#14030a', '#320812', '#58101c'], 'body', 9],
  },
  light: { eye: '#ff3a4a', glow: '#ff2a3a' },
  // a spine or a feather tip: dark at the root, ember at the end
  spine: ['#05030a', '#100a1c', '#20163a', '#3a2650', '#6a2e3a', '#b8501e', '#ff9a3c', '#ffd890'].map(PK),
  tuft: ['#06040c', '#120c22', '#22183a', '#352852', '#4e3c70', '#7460a0'].map(PK),
  ember: ['#a8401a', '#ff8a3a', '#ffd08a'].map(PK),
  tooth: PK('#e4d8d0'), clawTip: PK('#a898a8'),
};

ART.duskwingGC2 = Object.assign({}, ART.duskwingGC, {
  draw(p, st, o = {}) {
    const S = 1.4, J = ART.duskwing.joints(p), { T, B, H } = J;
    const K = scStart(st, DUSK4, [-140, -200, 140, 16], Math.floor((p.beat || 0) * 24), p.yaw || 0), M = scM();
    const P = scPoint(T, DUSK4.tilt), PH = scHead(T, DUSK4.tilt, H(0, 0), p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
    const lit = [], tips = [];        // feather edges to catch the ember light, and claw tips, after the flush

    // one feather: narrow and pointed, some torn short or split at the tip, cupped so the light runs along it
    const feather = (root, ang, L, w, d, mat, i, edge) => {
      const u = { x: -Math.cos(ang), y: -Math.sin(ang) }, v = { x: -u.y, y: u.x }, r = hash2(i, 3, 11), torn = r < 0.3 ? 0.82 : 1, split = r > 0.78;
      const at = (k, s, dd = 0) => P({ x: root.x + u.x * L * k + v.x * w * s * S, y: root.y + u.y * L * k + v.y * w * s * S }, d - k * 2.4 + dd);
      const tip = split ? [at(torn * 0.94, -0.5), at(torn * 0.86, 0), at(torn, 0.25)] : [at(torn, 0.05)];
      M.poly([at(0, -0.55), at(0.3, -0.95, 0.6), at(0.72, -0.7, 0.4), ...tip, at(0.7, 0.75, -0.6), at(0.28, 0.85, -0.4), at(0, 0.55)], mat,
        { b: [0.05, 0.1, 0.06, ...tip.map(() => 0), -0.05, -0.04, 0].map(x => x + (hash2(i, 5, 2) - 0.5) * 0.06), edge: 0.04 });
      if (edge) lit.push([at(0.66, -0.75, 1), at(torn * 0.97, -0.15, 1), i]);
    };
    // a wing, half again as long as the old one: secondaries off the forearm, primaries fanned from the wrist
    // (nine, long and narrow), a row of coverts over them, the bones on top with a spur at the wrist
    const wing = (W, d, far) => {
      const sp = W.spread, fo = p.fold, k1 = 1.3;
      for (let i = 0; i < 7; i++) {
        const k = 0.08 + i * 0.14, r = { x: lerp(W.S.x, W.W.x, k), y: lerp(W.S.y, W.W.y, k) };
        feather(r, W.fa - lerp(1.1, 1.65, k) * sp - fo * 0.2, lerp(13, 20, k) * k1 * (1 - fo * 0.35) * (0.85 + hash2(i, 8, far ? 3 : 4) * 0.3), 1.9, d - 0.5, 'vane', i + (far ? 30 : 0), false);
      }
      for (let i = 10; i >= 0; i--) feather(W.W, W.fa + 0.36 - i * 0.15 * sp, lerp(33, 18, i / 10) * k1 * (1 - fo * 0.4) * (0.88 + hash2(i, 9, far ? 5 : 6) * 0.24), 1.75, d - 1 - i * 0.22, 'vane', i + 10 + (far ? 30 : 0), !far && i % 3 === 0);
      // coverts: short dark feathers in a row along the arm
      for (let i = 0; i < 6; i++) {
        const k = 0.1 + i * 0.17, r = { x: lerp(W.S.x, W.W.x, k), y: lerp(W.S.y, W.W.y, k) };
        feather(r, W.fa - 1.3 * sp - 0.2, 10 + hash2(i, 7, far ? 1 : 2) * 4, 1.8, d + 0.4, 'plume', i + 60 + (far ? 30 : 0), false);
      }
      M.mass(P(W.S, d + 1), P(W.E, d + 1.5), 2.3 * S, 1.8 * S, 'bone'); M.mass(P(W.E, d + 1.5), P(W.W, d + 1), 1.8 * S, 1.2 * S, 'bone');
      tips.push(M.horn(P(W.W, d + 1.4), M.norm({ x: Math.cos(W.fa - 0.5), y: 0, u: Math.sin(W.fa - 0.5) }), M.norm({ x: -0.3, y: 0, u: 0.6 }), 5 * S, 0.9 * S, 'claw', 3, 1.4));
    };
    wing(J.wingF, -13, true);

    // the tail: long ragged streamers trailing down and back, swishing
    const dg = p.drag || 0, swish = Math.sin((p.beat || 0) * 2.1) * 0.12;
    for (let i = 0; i < 6; i++) feather(B(-4, 9), -0.25 * Math.PI - 0.55 + i * 0.17 - p.lean * D2R * 0.3 + dg * 0.045 + swish * (0.6 + i * 0.2) + (J.tailA || 0), (15 + (i % 3) * 5) * 1.1, 1.3, (i - 2.5) * 1.3, i % 2 ? 'vane' : 'plume', 40 + i, i === 2);

    // the forelimbs: long and bony, out from the chest, a joint bent back, and four hooked claws on each
    // (rest: hanging forward under it, curled; raking: thrown out to where the old talons struck)
    const limb = (hand, d, far) => {
      const sh = B(3, -3), c0 = B(0, 0), rest = { x: 9, y: c0.y + 7 }, k = clamp(p.talon * 1.4, 0, 1), h = { x: lerp(rest.x, hand.x + 1, k), y: lerp(rest.y, hand.y, k) }, m = { x: (sh.x + h.x) / 2, y: (sh.y + h.y) / 2 };
      const L = Math.hypot(h.x - sh.x, h.y - sh.y) || 1, bend = Math.max(0, 9 - L * 0.45);
      const el = { x: m.x - (h.y - sh.y) / L * bend * -1 - 2, y: m.y + (h.x - sh.x) / L * bend * -1 + 1.5 };
      M.mass(P(sh, d), P(el, d), 2 * S, 1.4 * S, 'bone'); M.mass(P(el, d), P(h, d), 1.4 * S, 1 * S, 'bone');
      const fw = dir(P(el, d), P(h, d)), curl = 1 - p.talon * 0.8;
      for (let i = 0; i < 4; i++) {
        const spread = (i - 1.5) * 0.35;
        tips.push(M.horn(P(h, d + (i - 1.5) * 1.1), M.norm({ x: fw.x + spread * 0.3, y: fw.y + spread, u: fw.u - 0.2 * curl }), M.norm({ x: -0.2, y: 0, u: -1 }), (6 + (i === 1 || i === 2 ? 2 : 0)) * S, 0.8 * S, 'claw', 3, 1.5));
      }
      M.ball(P(h, d), 1.3 * S, 'bone');
    };
    limb(J.footF, -4, true);

    // the body: a hunched chest over a narrower belly
    const br = 1 + 0.04 * (p.breath || 0);
    M.mass(P(B(-3, 7)), P(B(1, -6)), 6 * S * br, 7.4 * S * br, 'plume');
    M.mass(P(B(-6, 2), -1), P(B(-4, 9), -1), 4.5 * S, 3.5 * S, 'plume');
    // the neck, and the head: a long skull, a heavy brow, the hooked beak, the jaw dropping open
    M.mass(P(B(3, -11)), PH(H(-1, 0)), 4 * S, 3.4 * S, 'plume');
    M.mass(PH(H(-3, -0.6)), PH(H(3, -1.2)), 3.8 * S, 3.2 * S, 'plume');
    M.mass(PH(H(0, -2.6), 0.5), PH(H(4, -2.2), 0.5), 1.6 * S, 1.2 * S, 'bone');
    const b0 = PH(H(3.5, -1.2)), op = Math.max(0.45, p.mouth * 2);      // (its maw is never quite shut)
    M.horn(b0, dir(b0, PH(H(10, 0))), M.norm({ x: 0, y: 0, u: -1 }), 9 * S, 3 * S, 'beak', 4, 1.6);
    M.mass(PH(H(3.5, 1.2 + op * 0.5)), PH(H(8.5, 1.8 + op * 1.4)), 1.7 * S, 0.7 * S, 'beak', 1.2);
    if (op > 0.25) M.mass(PH(H(4, 0.6), 1), PH(H(8, 1 + op * 0.9), 1), 1.4 * S, 0.9 * S, 'mouth', 0);
    // the crest: five big spines swept back off the skull, and smaller ones down the back of the neck
    // (directions here are on the screen, where it faces left: back is +x)
    for (let i = 0; i < 7; i++) {
      const a = (8 + i * 8 + dg * 2 + Math.sin((p.beat || 0) * 3 + i * 0.6) * 3 - p.lean * 0.4) * D2R;
      M.horn(PH(H(-2 + i * 0.8, -3.6 + Math.abs(i - 3) * 0.2), (i - 3) * 0.7), M.norm({ x: Math.cos(a), y: 0, u: Math.sin(a) }), M.norm({ x: 1, y: 0, u: 0.1 }), (16 - Math.abs(i - 2) * 1.8 + hash2(i, 4, 13) * 4) * S, (1.4 - Math.abs(i - 2) * 0.12) * S, 'plume', 3, 1.3);
    }
    for (let i = 0; i < 5; i++) M.horn(P(B(-1 - i * 1.6, -10 + i * 2.4), 0), M.norm({ x: 0.75, y: 0, u: 0.65 - i * 0.1 }), M.norm({ x: 1, y: 0, u: 0 }), (7 - i * 0.7) * S, 1.1 * S, 'plume', 2, 1.2);
    limb(J.foot, 4, false);
    wing(J.wingN, 13, false);
    M.flush();

    // after the flush: the eye, the teeth, the ember on every tip and edge, and the tufts that break its outline
    M.eye(PH(H(1.5, -2), 5), { x: -0.1, y: 1, u: 0.1 }, 1, 2.4, p.blue > 0.2 || o.angry ? 0.8 : 0.6);
    for (let i = 0; i < 3; i++) { M.dot(PH(H(4.6 + i * 1.3, 0.5 + i * 0.15), 2.5), DUSK4.tooth); M.dot(PH(H(4.9 + i * 1.3, 0.9 + op * (0.5 + i * 0.2)), 2.5), DUSK4.tooth); }
    for (const [a, b, i] of lit) M.line(a, b, DUSK4.ember[hash2(i, 13, 7) < 0.35 ? 1 : 0], 1.2);
    // spiky tufts all over the body and the neck, some tipped with ember
    for (let i = 0; i < 22; i++) {
      const at = B(-6 + hash2(i, 1, 5) * 12, -10 + hash2(i, 2, 5) * 19), ang = (0.9 + hash2(i, 6, 5) * 0.8) * Math.PI;
      M.hair(P(at, 7), { x: Math.cos(ang) * 0.9, y: 0.2, u: -Math.sin(ang) * 0.6 - 0.3 }, (2.5 + hash2(i, 3, 5) * 3.5) * S, hash2(i, 7, 5) < 0.25 ? DUSK4.spine : DUSK4.tuft, 0.3 + hash2(i, 4, 5) * 0.5, 1, 0.02, 2.5);
    }
    for (let i = 0; i < 9; i++) M.hair(PH(H(-3 + i * 0.5, -1 + i * 0.4), 4), { x: 0.9, y: 0.1, u: -0.2 + i * 0.05 }, (3 + hash2(i, 9, 3) * 3) * S, DUSK4.tuft, 0.4, 1, 0.02, 2.5);
    // the claws' tips, pale
    for (const q of tips) M.dot(q, DUSK4.clawTip, 2);

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) prSweep(s => ART.duskwing.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#fff0e0', '#ffc080', '#c8501e', '#4a1020'], o.smear.seed);
    sprKeep(st, true, tint, '#ffb878');
  },
});
