'use strict';
// THE WHITE STAG, a concept (2026-12-06): act 2's elite (docs/plan/12-story.md section 8, docs/plan/done/16-monsters.md).
// "A huge pale stag in the mist. Every cut meets mist until the duelist's Marks wear its Evasion down."
// Shown in tools/stag.html beside the hero, three looks side by side, for the user to pick before anything is
// animated or put in the game.
//
// Its own skeleton, for a deer's build (the sprite guide's rule: never the shared defaults):
//  - long thin legs: the front ones nearly straight with the knee low, the hind ones folding back at the hock;
//  - a deep chest and a slim waist, the withers the highest point of the back, a short white tail;
//  - a long neck carried high and forward, a winter ruff hanging from the throat;
//  - a long narrow head, ears out to the sides;
//  - antlers: two beams sweeping up, back, then forward, each with a brow tine, two forward tines and a forked
//    crown. Their tips are its one cold glow (the mist it hides in); the eyes match.
// Points are build units from the feet (x forward, y down); drawn mirrored (it faces the hero, on its left) and
// 1.1 times its build size.

const STAG_LOOKS = {
  // A: pale. White hide in cold shadows, charcoal legs and muzzle, bone antlers.
  A: { name: 'A · pale', pal: {
    hide: [['#2a3444', '#46546a', '#6c7e96', '#98aac0', '#c4d2e0', '#e6eef6', '#ffffff'], 'body', 1],
    belly: [['#2a3444', '#4a586c', '#7a8aa0', '#b0bccc', '#e0e8f0', '#ffffff'], 'body', 1],
    low: [['#07080c', '#10131a', '#1c2129', '#2c333e', '#434c58', '#5e6874'], 'body', 1],
    hoof: [['#040406', '#0c0c10', '#18181e', '#2a2a32', '#44444e'], 'iron', 6],
    antler: [['#3a3630', '#625a4e', '#8e8472', '#bcb29c', '#e2dac6', '#fbf6ea'], 'bone', 6],
    nose: [['#06070a', '#111319', '#1e222a', '#30353f'], 'body', 5],
  }, light: { eye: '#cfeeff', glow: '#7cc8ff' }, mane: ['#3a4658', '#6a7a90', '#a0b0c4', '#d0dce8', '#f4f8fc', '#ffffff'], tip: '#bfe8ff' },
  // B: ash-brown. A wild deer's colour gone cold: grey-brown hide, a pale ruff, dark antlers tipped with ice.
  B: { name: 'B · ash-brown', pal: {
    hide: [['#0c0a0a', '#1a1614', '#2a2420', '#3e352e', '#564a40', '#746456', '#968472'], 'body', 1],
    belly: [['#1a1614', '#2e2824', '#4a4038', '#6c6052', '#94887a', '#c0b6a8'], 'body', 1],
    low: [['#050609', '#0b0e14', '#141922', '#1f2632', '#2f3846', '#44505e'], 'body', 1],
    hoof: [['#040406', '#0c0c10', '#18181e', '#2a2a32', '#44444e'], 'iron', 6],
    antler: [['#08090c', '#13161c', '#20242c', '#323844', '#4c5666', '#7a8ca4', '#c8e8ff'], 'bone', 6],
    nose: [['#06070a', '#111319', '#1e222a', '#30353f'], 'body', 5],
  }, light: { eye: '#9fe0ff', glow: '#5ab0ff' }, mane: ['#4a4440', '#7a7268', '#aaa296', '#d6d0c6', '#f4f0ea'], tip: '#a8e4ff' },
  // C: night. Near-black, a pale ruff, antlers that pale to glowing ice at the tips. The darkest, most like the
  // game's other monsters.
  C: { name: 'C · night', pal: {
    hide: [['#05060a', '#0a0d14', '#11161f', '#1a212e', '#252f40', '#36435a', '#55657e'], 'body', 1],
    belly: [['#0a0d14', '#141a24', '#202836', '#2e384a', '#44506a', '#64728c'], 'body', 1],
    low: [['#030406', '#07090d', '#0d1016', '#151a22', '#20262f', '#2e3540'], 'body', 1],
    hoof: [['#030304', '#09090c', '#131318', '#22222a', '#3a3a44'], 'iron', 6],
    antler: [['#0a0b10', '#181b24', '#2a3040', '#44506a', '#6c84a8', '#a8d0f0', '#e8f8ff'], 'bone', 6],
    nose: [['#040507', '#0c0e13', '#171a21', '#262a33'], 'body', 5],
  }, light: { eye: '#bfeaff', glow: '#4aa8ff' }, mane: ['#2a3444', '#4c5a70', '#7a8aa2', '#aab8cc', '#d8e2ee', '#f4f8fc'], tip: '#bfe8ff' },
};
const STAG_KIT = {};
for (const k in STAG_LOOKS) STAG_KIT[k] = { tilt: 0.5, pal: STAG_LOOKS[k].pal, light: STAG_LOOKS[k].light, mane: STAG_LOOKS[k].mane.map(PK), coat: STAG_LOOKS[k].pal.hide[0].map(PK), coatB: STAG_LOOKS[k].pal.belly[0].map(PK) };

const STAG_POSES = {
  // standing tall, head up, looking down its nose at the hero
  idle: { crouch: 0, lean: 0, neck: 58, head: -18, ear: 0, tail: 0, breath: 0, yaw: 0, hyaw: 0, kneeF: 0 },
  // head down, antlers levelled at the hero, weight back on the haunches: about to charge
  charge: { crouch: 3, lean: 7, neck: 18, head: -52, ear: 1, tail: 30, breath: 0, yaw: 0, hyaw: 0, kneeF: 0.4 },
  // reared up on its hind legs, forelegs folded, antlers thrown back
  rear: { crouch: 0, lean: -34, neck: 70, head: 4, ear: 1, tail: 20, breath: 0, yaw: 0, hyaw: 0, kneeF: 1 },
};

function stagJoints(p) {
  const S = 1.1, T = q => ({ x: -q.x * S, y: q.y * S });
  const rot = -(p.lean || 0) * D2R, piv = { x: -16, y: -40 }, cr = p.crouch || 0;
  // a point of the body, turned about the hips
  const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y, c = Math.cos(rot), s = Math.sin(rot); return { x: piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c + cr }; };
  // the neck: from the withers, up and forward
  const na = (p.neck || 58) * D2R + rot, N0 = B(13, -44), NL = 19;
  const N1 = { x: N0.x + Math.cos(na) * NL, y: N0.y - Math.sin(na) * NL };
  const ha = (p.head || 0) * D2R + rot;
  const H = (x, y) => { const c = Math.cos(ha), s = Math.sin(ha); return { x: N1.x + x * c + y * s, y: N1.y - x * s + y * c }; };
  return { S, T, B, H, N0, N1, rot };
}

function stagDraw(look) {
  return function (p, st, o = {}) {
    const L = STAG_LOOKS[look], kit = STAG_KIT[look], J = stagJoints(p), { S, T, B, H } = J;
    const K = scStart(st, kit, [-120, -170, 120, 16], 0, p.yaw || 0), M = scM();
    const P = scPoint(T, kit.tilt), PH = scHead(T, kit.tilt, J.N1, p.hyaw || 0), br = 1 + 0.04 * (p.breath || 0);
    const dir = (a, b) => M.norm(M.sub(b, a));

    // legs. Front: shoulder, elbow tucked under the chest, a knot of a knee low down, the long thin cannon, the
    // pastern sloping to the hoof. Hind: the big haunch, the stifle forward under the belly, the hock sharp
    // and well back, the cannon straight down. Reared, the forelegs fold up under the chest.
    const fold = p.kneeF || 0;
    const front = (fx, d) => {
      const sh = B(11, -39), el = B(12, -27);
      const up = fold > 0.5;
      const kn = up ? B(21, -27) : { x: fx - 0.5, y: -13 }, fe = up ? B(16, -19) : { x: fx, y: -3.4 }, hf = up ? B(19, -17) : { x: fx + 1.8, y: 0 };
      M.mass(P(sh, d), P(el, d), 4.4 * S, 3 * S, 'hide');
      M.mass(P(el, d), P(kn, d), 2.5 * S, 1.4 * S, 'low');
      M.ball(P(kn, d), 1.55 * S, 'low');
      M.mass(P(kn, d), P(fe, d), 1.25 * S, 1.05 * S, 'low');
      M.mass(P(fe, d), P(hf, d), 1.2 * S, 1.35 * S, 'hoof', 1.3);
    };
    const hind = (hx, d) => {
      const hp = B(-15, -41), sf = B(-8, -27), hk = { x: hx - 6 + fold * 2, y: -15 }, fe = { x: hx - 4, y: -3.4 }, hf = { x: hx - 2.2, y: 0 };
      M.mass(P(hp, d), P(sf, d), 6.8 * S, 4.2 * S, 'hide');
      M.mass(P(sf, d), P(hk, d), 3.6 * S, 1.5 * S, 'low');
      M.ball(P(hk, d), 1.6 * S, 'low');
      M.mass(P(hk, d), P(fe, d), 1.3 * S, 1.05 * S, 'low');
      M.mass(P(fe, d), P(hf, d), 1.2 * S, 1.35 * S, 'hoof', 1.3);
    };
    hind(-12, -5); front(17, -5);
    hind(-15, 5); front(13, 5);

    // the body as one shape: the haunch, a slim waist, the deep chest, the withers the top of the back
    M.mass(P(B(-17, -40)), P(B(-5, -38.5)), 7.8 * S, 6.4 * S * br, 'hide');
    M.mass(P(B(-5, -38.5)), P(B(9, -37)), 6.4 * S * br, 9.6 * S * br, 'hide');
    M.mass(P(B(6, -43)), P(B(12, -44)), 5.6 * S, 5.6 * S, 'hide');
    M.mass(P(B(-8, -31), 2), P(B(9, -30), 2), 4 * S, 5.4 * S, 'belly');
    // the tail: a short white flag, raised when it means it
    const ta = (p.tail || 0) * D2R;
    M.mass(P(B(-24, -44)), P(B(-26 - Math.sin(ta) * 3, -39.5 - Math.sin(ta) * 4.5)), 2.3 * S, 1.3 * S, 'belly');

    // the neck, thick at the base, rising out of the chest
    M.mass(P(J.N0), P(J.N1), 6.4 * S, 3.8 * S, 'hide');
    M.mass(P(B(14, -38), 2), P({ x: lerp(J.N0.x, J.N1.x, 0.65) + 2.2, y: lerp(J.N0.y, J.N1.y, 0.65) + 1.5 }, 2), 4.4 * S, 2.6 * S, 'belly');
    // the head: a long narrow wedge, dark at the muzzle
    M.ball(PH(H(0.5, 0)), 4.2 * S, 'hide');
    M.mass(PH(H(1.5, 0.6)), PH(H(10, 3.4)), 3.6 * S, 2.3 * S, 'hide');
    M.mass(PH(H(8.5, 3)), PH(H(13, 4.2)), 2.3 * S, 1.9 * S, 'nose');
    // ears out to the sides, laid back when it means it
    const ear = p.ear || 0;
    for (const d of [-3.4, 3.4]) M.mass(PH(H(-1.5, -2.4), d), PH(H(-6.5 - ear * 2, -3.5 + ear * 3), d * 2.2), 2 * S, 0.6 * S, 'hide');

    // the antlers. Seen from the side the two would sit on one another, so the far one stands a little back
    // and higher, and the pair reads as one wide crown. Each: a beam up and back, then curving forward, a brow
    // tine over the face, two forward tines, a forked crown, and one tine back.
    const beam = [[-1, -3.4], [-5.5, -7.5], [-9.5, -12], [-11.5, -17], [-11.5, -22], [-9.5, -26]];
    const tines = [[0, [10, 0], 12], [1, [8, -4.5], 8], [2, [8, -6.5], 12.5], [3, [6, -7], 9], [4, [-7, -3.5], 6.5], [5, [5, -6.5], 8.5], [5, [-0.5, -8.5], 8], [5, [-6.5, -4.5], 6.5]];
    const tips = [];
    for (const side of [1, -1]) {
      const far = side < 0, sx = far ? -6 : 0, sy = far ? -1.5 : 0, dd = far ? -2 : 2;
      const at = i => PH(H(beam[i][0] + sx, beam[i][1] + sy), dd + side * (1.5 + i * 0.9));
      for (let i = 0; i < beam.length - 1; i++) M.mass(at(i), at(i + 1), (2.2 - i * 0.3) * S, (1.9 - i * 0.3) * S, 'antler', 1.3);
      for (const [i, v, len] of tines) {
        const a = at(i), b = PH(H(beam[i][0] + sx + v[0], beam[i][1] + sy + v[1]), dd + side * (1.5 + i * 0.9));
        const dv = dir(a, b); tips.push(M.horn(a, dv, M.norm(M.add(dv, { x: 0, y: 0, u: 1 }, 0.9)), len * S, 1.5 * S, 'antler', 4));
      }
      tips.push(at(beam.length - 1));
    }
    M.flush();

    // details: the eye, a nostril, the winter ruff hanging from the throat, long hair along the belly
    M.eye(PH(H(3, -0.8), 4.8), { x: -0.2, y: 1, u: 0.1 }, 1, 2.4, 0.5);
    M.dot(PH(H(13, 3.8), 1.5), K.R.nose[0]);
    // the coat: short strokes laid back along the body and down the neck, lighter where the light falls
    for (let i = 0; i < 150; i++) {
      const x = -23 + hash2(i, 1, 21) * 36, y = -47 + hash2(i, 2, 21) * 17, hi = clamp((-y - 30) / 17, 0, 1);
      const q = P(B(x, y), 6 + hash2(i, 3, 21) * 4);
      M.hair(q, { x: 0.9, y: 0.25, u: -0.35 - (1 - hi) * 0.4 }, (2.2 + hash2(i, 4, 21) * 2.2) * S, kit.coat, 0.25 + hi * 0.55 + (hash2(i, 5, 21) - 0.5) * 0.2, 1, 0.02, 2.5);
    }
    for (let i = 0; i < 40; i++) {
      const k = hash2(i, 1, 22), q0 = { x: lerp(J.N0.x, J.N1.x, k) + (hash2(i, 2, 22) - 0.5) * 6, y: lerp(J.N0.y, J.N1.y, k) + (hash2(i, 3, 22) - 0.5) * 5 };
      M.hair(P(q0, 3.5 + hash2(i, 4, 22) * 3), { x: 0.5, y: 0.25, u: -0.8 }, (2 + hash2(i, 5, 22) * 2) * S, kit.coat, 0.4 + hash2(i, 6, 22) * 0.4, 1, 0.02, 2.5);
    }
    // the ruff: long pale hair hanging from the jaw down the throat to the chest
    for (let i = 0; i < 56; i++) {
      const k = i / 55, x = lerp(J.N1.x + 2.5, J.N0.x + 5, k), y = lerp(J.N1.y + 3, J.N0.y + 7, k);
      const q = P({ x: x + (hash2(i, 1, 5) - 0.5) * 3, y: y + (hash2(i, 2, 5) - 0.5) * 3 }, 2 + hash2(i, 3, 5) * 5);
      M.hair(q, { x: -0.1 + hash2(i, 6, 5) * 0.3, y: 0.2, u: -1 }, (4.5 + hash2(i, 4, 5) * 5 * (0.6 + k * 0.6)) * S, kit.mane, 0.3 + hash2(i, 5, 5) * 0.6, i % 3 ? 1 : 2, 0.04, 2.5);
    }
    for (let i = 0; i <= 12; i++) M.hair(P(B(lerp(-8, 8, i / 12), -26.5), 6 + hash2(i, 6) * 2), { x: 0.2, y: 0.3, u: -1 }, (1.4 + hash2(i, 7) * 1.8) * S, kit.mane, 0.2 + hash2(i, 8) * 0.3, 1, 0, 2);
    // the antler tips: its one cold glow
    for (const q of tips) { M.glow(q, 2.6, 0.32, kit.light.glow); M.dot(q, PK(L.tip), 2.4); }

    sprKeep(st, true, o.tint, '#d8ecff');
  };
}

for (const k in STAG_LOOKS) {
  ART['stag' + k] = { rest: 'idle', facing: 'left', poses: STAG_POSES, hitY: 52, hitX: 30, front: 30, wide: 70, face: { x: -40, y: -80 },
    idle(p, t, id) { p.breath = Math.sin((t + id) * 2.4); p.ear += Math.max(0, Math.sin((t + id * 2) * 0.9) - 0.9) * 8; },
    draw: stagDraw(k) };
  KITS['stag' + k] = { name: 'White Stag ' + k, art: 'stag' + k, hp: 2600, stats: { str: 34, def: 18, res: 22, spd: 26, eva: 55 }, stagger: 34, moves: ['gore'], ai: () => 'gore' };
}
