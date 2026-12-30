'use strict';
// THE HUNTER AT HER NEST, AGAIN (2026-12-28, docs/plan/90-areas-1-to-3-again.md). An old storm wyvern standing over what's hers. The skeleton, the poses and the way she moves stay (js/foes/nest-body.js, the user liked them);
// what's new is her skin, closer to the user's own picture (docs/look/foes/nest-ref.webp), and what her moves leave behind. Hers: broad dark feathers as long as an arm, violet light running along their shafts, and the nest's roots and old swords.
Object.assign(NM.pal, {
  hide: [['#0f0d15', '#1b1826', '#2a263a', '#3c3750', '#524b69', '#6c6486', '#8a82a4', '#aea6c4'], 'body', 3],
  belly: [['#2a2530', '#433c48', '#5f5662', '#7e7480', '#9c919c', '#b8aeb6', '#d2c9ce', '#e8e2e4'], 'body', 0],
  plume: [['#0e0c15', '#191623', '#272336', '#383249', '#4c4560', '#645c7a', '#827a98', '#a8a0ba'], 'veil', 0],
  cover: [['#15121c', '#25212e', '#393344', '#51495c', '#6c6276', '#887d90', '#a69bac', '#c8becb'], 'veil', 0],
  cover2: [['#0f0d15', '#1c1926', '#2c2839', '#3f394e', '#565066', '#706982', '#8e879f', '#b2abc0'], 'veil', 0],
  violet: [['#1a0a38', '#30166a', '#4a24a0', '#6a38d2', '#8c56f2', '#ae80ff', '#d2b6ff'], 'body', 0],
  beak: [['#24222a', '#3a3740', '#56525c', '#75707a', '#95909a', '#b6b1b9', '#d6d2d8'], 'bone', 0],
  face: [['#24202b', '#38333f', '#504a58', '#6b6472', '#88818d', '#a69fa9'], 'bone', 0],
  horn: [['#121016', '#201d26', '#322e39', '#48434f', '#625c69', '#807a87', '#a29ca8'], 'iron', 0],
  talon: [['#38322c', '#5a5248', '#827868', '#aa9f8c', '#ccc2af', '#e6decd', '#f8f3e8'], 'bone', 0],
});
const REHN_SEAM = PK('#352e3a'), REHN_SHAFT = ['#8e86a6', '#aaa0b0', '#6e6880'].map(PK), REHN_BOLT = ['#2a1660', '#6a3cd8', '#b48cff', '#f4ecff'];
NM.HS = 1.56;
function reHnDraw(p, st, o = {}) {
  const J = nmJoints(p, st), { B } = J, H = (x, y) => J.H(x * NM.HS, y * NM.HS), S = NM.S, T = q => ({ x: -q.x * S, y: q.y * S });
  const top = Math.round(Math.min(J.hip.y - 320, -420) * S), bot = Math.min(30, Math.round((J.hip.y + 220) * S));
  // (v0.89.1: as wide and as low as her long feathers reach this frame, so a wing swung down or forward isn't cut off flat)
  let x0 = -200, x1 = 300, y1 = bot / S;
  for (const W of [J.wingN, J.wingF]) if (W.fo < 0.6) for (const [q, a, L] of [[W.T, W.t3, 14], [W.T, W.t3 - 0.45, 140], [W.W, W.t3 - 1.4, 145], [W.W, W.t2 - 1.6, 100], [W.E, W.t2 - 1.8, 90]]) { const e = nmGo(q, a, L); x0 = Math.min(x0, -e.x - 24); x1 = Math.max(x1, -e.x + 24); y1 = Math.max(y1, e.y + 24); }
  const K = scStart(st, NM, [Math.round(Math.max(-340, x0) * S), top, Math.round(Math.min(420, x1) * S), Math.round(Math.min(y1, bot / S + 190) * S)], Math.floor((p.beat || 0) * 24), p.yaw || 0);
  // the sculptor's tools at her size: sizes scale with her; points come through P, already scaled
  const M0 = scM(), M = Object.assign({}, M0, {
    mass: (a, b, r0, r1, m, g) => M0.mass(a, b, r0 * S, r1 * S, m, g), ball: (a, r, m, g) => M0.ball(a, r * S, m, g),
    horn: (q, d, to, len, w, m, n, g) => M0.horn(q, d, to, len * S, Math.max(0.6, w * S), m, n, g), glow: (q, r, a, c) => M0.glow(q, r * S, a, c) });
  const P0 = scPoint(T, NM.tilt), PH0 = scHead(T, NM.tilt, H(0, 0), p.hyaw || 0), P = (q, d = 0) => P0(q, d * S), PH = (q, d = 0) => PH0(q, d * S);
  const tips = [], glowTips = [], scars = [], shafts = [], plates = [], sp = p.spark || 0;

  // ---- a feather: a long leaf from its root along angle a; w its half width; torn: its end ragged. Lit along its
  // leading edge (the side toward the arm), dark along its trailing edge.
  const feather = (q, a, L, w, d, mat, torn, lead = 1) => {
    if (J.ruf > 0.02) { const hz = hash2(Math.round(q.x * 3), Math.round(q.y * 3), 91); a += J.ruf * (hz - 0.5) * 0.55; L *= 1 + J.ruf * 0.12 * hz; }          // (ruffled by a blow or a landing)
    const f = nmDir(a), n = { x: -f.y * lead, y: f.x * lead }, at = (s, k) => ({ x: q.x + f.x * L * s + n.x * w * k, y: q.y + f.y * L * s + n.y * w * k });
    const pts = torn ? [at(0, 0.5), at(0.35, 1), at(0.78, 0.8), at(0.93, 0.45), at(0.84, 0), at(0.97, -0.4), at(0.72, -0.85), at(0.35, -1), at(0, -0.5)]
      : [at(0, 0.5), at(0.35, 1), at(0.8, 0.7), at(1, 0), at(0.75, -0.8), at(0.35, -1), at(0, -0.5)];
    const n0 = pts.length, b = pts.map((_, i) => (i < n0 / 2 ? 0.24 - i * 0.012 : 0.02) + (i === 0 || i === n0 - 1 ? -0.1 : 0));
    M.poly(pts.map(r => P(r, d)), mat, { b });
    return at(1, 0);
  };
  // ---- a wing: the long feathers off the hand (primaries) and the forearm (secondaries) and near the body, two rows
  // of shorter ones over them (coverts), then the arm along the leading edge and the clawed thumb
  const wing = (W, d, far) => {
    const F = [], row = (A, Bp, ta, n, k0, k1, len, w, layer) => { for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; F.push({ q: nmLerpP(A, Bp, s), ta, k: lerp(k0, k1, s), len, w, layer, i }); } };
    row(W.W, W.T, W.t3, 8, 0.55, 1, 100, 11, 0); row(W.E, W.W, W.t2, 6, 0.2, 0.55, 80, 11, 0); row(W.S, W.E, W.t1, 3, 0, 0.2, 58, 11, 0);
    row(W.E, W.W, W.t2, 6, 0.2, 0.55, 50, 9.5, 1); row(W.W, W.T, W.t3, 6, 0.55, 0.92, 56, 9, 1); row(W.S, W.E, W.t1, 3, 0, 0.2, 38, 9, 1);
    row(W.S, W.E, W.t1, 4, 0, 0.2, 21, 7, 2); row(W.E, W.W, W.t2, 6, 0.2, 0.55, 24, 7, 2); row(W.W, nmLerpP(W.W, W.T, 0.7), W.t3, 5, 0.55, 0.82, 25, 6.5, 2);
    const back = J.la + Math.PI + 0.1, prim = [];
    for (const f of F.sort((a, b) => a.layer - b.layer || b.k - a.k)) {
      const bend = f.k < 0.55 ? lerp(1.9, 1.55, f.k / 0.55) : lerp(1.55, 0.45, Math.pow((f.k - 0.55) / 0.45, 0.9));
      let a = f.ta - (bend * (1 + 0.12 * W.sp) - (f.layer ? 0.1 * f.layer : 0)) * (1 - 0.2 * W.flex) + W.lag * 0.18 * (f.layer ? 0.5 : 1) + (hash2(f.i, f.layer, 611) - 0.5) * 0.1;
      a = nmAng(a, back + f.k * 0.05, W.fo);
      const sp2 = f.layer ? 1 : f.k > 0.55 ? 1 + 0.3 * Math.sin(Math.PI * Math.min(1, (f.k - 0.55) / 0.55)) : 0.72 + 0.28 * Math.min(1, f.k * 2.2);
      const L = f.len * sp2 * (0.86 + 0.24 * hash2(f.i, f.layer, 613)) * (1 - W.fo * 0.15), torn = !f.layer && hash2(f.i, 3, 619) < 0.45;
      const dd = d + f.layer * 2.6 + (far ? -1 : 1) * f.i * 0.22 - (f.layer ? 0 : 1.2);
      const tip = feather(f.q, a, L, f.w, dd, f.layer === 1 ? 'cover' : f.layer ? 'cover2' : 'plume', torn); shafts.push({ q: f.q, a, L, d: dd, y: f.layer, far });
      if (!f.layer && f.k > 0.3) { prim.push({ q: f.q, a, L, d: dd, tip }); glowTips.push({ q: f.q, a, L, d: dd, far, w: f.w }); }
    }
    // the arm along the leading edge: thick at the shoulder, a bulge on the forearm, thin to the hand; the thumb claw
    M.mass(P(W.S, d + 5), P(W.E, d + 5), 9, 6, 'hide'); M.mass(P(W.E, d + 5), P(W.W, d + 5), 6, 4.4, 'hide');
    M.mass(P(W.W, d + 5), P(nmLerpP(W.W, W.T, 0.45), d + 4), 4.2, 2.6, 'hide'); M.mass(P(nmLerpP(W.W, W.T, 0.45), d + 2), P(W.T, d + 1), 2, 1, 'plume');
    const tu = nmGo(W.W, W.t2 - 0.6, 3);
    tips.push(M.horn(P(tu, d + 6), M.norm({ x: -Math.cos(W.t2 - 1.1), y: 0, u: -Math.sin(W.t2 - 1.1) }), M.norm({ x: -1, y: 0, u: -0.6 }), 16, 3.6, 'talon', 3, 1.3));
    return prim;
  };
  // ---- a front leg: a heavy upper arm, a forearm with a violet tuft at the elbow, a scaled wrist, the foot, big hooked talons
  const frontLeg = (L, d, s) => {
    M.mass(P(L.sh, d), P(L.el, d), 21 * s, 15 * s, 'hide'); M.mass(P(L.el, d), P(L.wr, d), 14 * s, 10 * s, 'hide');
    M.mass(P(L.wr, d), P(L.ft, d), 10 * s, 7.5 * s, 'hide');
    const fw = Math.atan2(L.ft.y - L.wr.y, L.ft.x - L.wr.x);
    for (let i = 0; i < 3; i++) {
      const r = P({ x: L.ft.x, y: L.ft.y - 1 }, d + (i - 1) * 4), a = fw + (L.k > 0.5 ? -0.3 : 0.2) + (i - 1) * 0.12;
      tips.push(M.horn(r, M.norm({ x: -Math.cos(a), y: (i - 1) * 0.3, u: -Math.sin(a) }), M.norm({ x: 0, y: 0, u: -1 }), (18 + (i === 1 ? 4 : 0)) * s, 4.4 * s, 'talon', 3, 1.4));
    }
    tips.push(M.horn(P(nmGo(L.ft, fw + Math.PI, 7), d), M.norm({ x: Math.cos(fw) * 0.6, y: 0, u: -0.8 }), M.norm({ x: 0.5, y: 0, u: -1 }), 7 * s, 2 * s, 'talon', 2, 1.3));
    // the tuft at the elbow: violet feathers laid back down the forearm
    for (let i = 0; i < 4; i++) feather(nmGo(L.el, -1.2, 3), Math.atan2(L.wr.y - L.el.y, L.wr.x - L.el.x) + Math.PI * 0.85 + i * 0.16, 19 + i * 3, 3.8, d + 6 + i * 0.3, 'violet', false);
  };
  const hindLeg = (L, d, s) => {
    M.mass(P(L.hp, d), P(L.kn, d), 15 * s, 11 * s, 'hide'); M.mass(P(L.kn, d), P(L.hk, d), 9 * s, 6.5 * s, 'hide'); M.mass(P(L.hk, d), P(L.ft, d), 5.5 * s, 4.5 * s, 'hide');
    const fw = Math.atan2(L.ft.y - L.hk.y, L.ft.x - L.hk.x);
    for (let i = 0; i < 3; i++) tips.push(M.horn(P({ x: L.ft.x, y: L.ft.y - 1 }, d + (i - 1) * 3.5), M.norm({ x: -Math.cos(fw + 0.4), y: (i - 1) * 0.3, u: -Math.sin(fw + 0.4) }), M.norm({ x: 0, y: 0, u: -1 }), 16 * s, 3.8 * s, 'talon', 3, 1.4));
  };

  // ---- behind: the far wing, the far legs
  const primF = wing(J.wingF, -26, true);
  frontLeg(J.legF, -15, 0.92); hindLeg(J.hindF, -14, 0.95);

  // ---- the tail: thick, scaled, violet tufts down its top, the fin at its end
  const tl = J.tail, tr = [18, 15.5, 13, 11, 9, 7.5, 6, 4.5, 3.4], tdz = i => -2 + i * 1.6;
  for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], tdz(i)), P(tl[i + 1], tdz(i + 1)), tr[i], tr[i + 1], 'hide');
  for (let i = 1; i < tl.length - 1; i += 1) {
    const a = Math.atan2(tl[i + 1].y - tl[i].y, tl[i + 1].x - tl[i].x), upN = { x: Math.sin(a), y: -Math.cos(a) }, s = upN.y < 0 ? 1 : -1;
    const q = { x: tl[i].x + upN.x * s * tr[i] * 0.8, y: tl[i].y + upN.y * s * tr[i] * 0.8 };
    for (let j = 0; j < 2; j++) feather(q, a + Math.PI * (j ? 1.05 : 1.2) * 0 + (j ? -0.35 : -0.6) * s * -1 + Math.PI * 0, 18 + (8 - i) * 1.7 - j * 4, 4.6, tdz(i) + 3 + j, 'violet', false, -s);
  }
  const te = tl[tl.length - 1], tb = tl[tl.length - 2], ta = Math.atan2(te.y - tb.y, te.x - tb.x);
  for (let k = 0; k < 7; k++) { const a = ta + (k - 3) * 0.1 - 0.25, L = 28 + Math.sin(Math.PI * k / 6) * 20; feather(nmGo(te, ta, -9 + k * 1.5), a, L, 5, tdz(8) + 1 + k * 0.3, 'violet', k % 3 === 1, k < 3 ? 1 : -1); glowTips.push({ q: nmGo(te, ta, -9 + k * 1.5), a, L, d: tdz(8) + 1, fin: true }); }

  // ---- the body: haunch, barrel, a deep chest with the pale plates down its front
  const br = 1 + 0.04 * (p.breath || 0);
  M.ball(P(B(-2, 0), 8), 34, 'hide'); M.ball(P(B(-4, -2), -10), 30, 'hide');
  M.mass(P(B(2, -6)), P(B(56, -16)), 29, 29 * br, 'hide');
  M.ball(P(B(76, -24)), 30 * br, 'hide');
  M.mass(P(B(80, -4), 14), P(B(96, -38), 12), 21 * br, 16, 'belly'); M.mass(P(B(48, 7), 10), P(B(80, -2), 14), 15, 20 * br, 'belly'); for (let i = 0; i < 6; i++) { const f = i / 5, q = f < 0.45 ? nmLerpP(B(52, 6), B(80, -2), f / 0.45) : nmLerpP(B(82, -4), B(98, -38), (f - 0.45) / 0.55), a = J.la + lerp(1.35, 0.12, f), R0 = 21 * br, e = r => P({ x: q.x + Math.cos(a) * R0 * r, y: q.y + Math.sin(a) * R0 * r }, 14 + 15 * Math.sqrt(Math.max(0, 1 - r * r))); plates.push([e(1), e(0.55), e(0)]); }
  // ---- the near hind leg (the haunch's leg, folded) and the neck
  hindLeg(J.hindN, 16, 1);
  const nk = J.neck, nr = [24, 19, 14.5, 12, 11];
  for (let i = 0; i < 4; i++) {
    M.mass(P(nk[i]), P(nk[i + 1]), nr[i], nr[i + 1], 'hide');
    // the plates down its front: a pale band on the side toward the party, standing out toward the viewer
    const dx = nk[i + 1].x - nk[i].x, dy = nk[i + 1].y - nk[i].y, l = Math.hypot(dx, dy) || 1, fr = dy / l > 0 ? { x: dy / l, y: -dx / l } : { x: -dy / l, y: dx / l };
    const fw = fr.x < 0 ? { x: -fr.x, y: -fr.y } : fr;
    M.mass(P({ x: nk[i].x + fw.x * nr[i] * 0.5, y: nk[i].y + fw.y * nr[i] * 0.5 }, nr[i] * 0.45), P({ x: nk[i + 1].x + fw.x * nr[i + 1] * 0.5, y: nk[i + 1].y + fw.y * nr[i + 1] * 0.5 }, nr[i + 1] * 0.45), nr[i] * 0.68, nr[i + 1] * 0.68, 'belly'); for (let j = 0; j < 2; j++) { const s = (j + 0.5) / 2, c = nmLerpP(nk[i], nk[i + 1], s), r = lerp(nr[i], nr[i + 1], s); plates.push([P({ x: c.x + fw.x * r * 1.05, y: c.y + fw.y * r * 1.05 + 2 }, r * 0.5), P({ x: c.x + fw.x * r * 0.72, y: c.y + fw.y * r * 0.72 }, r * 0.98), P({ x: c.x + fw.x * r * 0.2, y: c.y + fw.y * r * 0.2 - 2 }, r * 1.08)]); }
    scars.push([P(nmLerpP(nk[i], nk[i + 1], 0.3), nr[i] * 0.8), P(nmLerpP(nk[i], nk[i + 1], 0.75), nr[i + 1] * 0.8), i]);
  }

  // ---- the head: a feathered skull, a heavy brow, the paler face round the eye, the great hooked beak
  const op = Math.max(0, p.mouth), ja = op * (0.6 + 0.35 * (p.roar || 0)), cr = p.crest || 0;
  const hp = (pts, mat, d, b) => M.poly(pts.map(([u, v]) => PH(H(u, v), d)), mat, { b });
  const jw = (u, v) => { const du = u - 8, dv = v - 3; return [8 + du * Math.cos(ja) - dv * Math.sin(ja), 3 + du * Math.sin(ja) + dv * Math.cos(ja)]; };
  // the far horn, behind the skull
  const hornAt = (pts, rr, d, mat) => { for (let i = 0; i < pts.length - 1; i++) M.mass(PH(H(...pts[i]), d), PH(H(...pts[i + 1]), d), rr[i], rr[i + 1], mat); };
  const hl = k => [[-2, -7], [-12, -11 - k * 3], [-23, -13 - k * 5], [-32, -11 - k * 7]];
  hornAt(hl(cr), [4, 3.2, 2, 0.8], -6, 'horn');
  // the lower beak (it swings open about the hinge), the mouth's dark inside
  hp([jw(8, 3), jw(26, 3), jw(30, 5), jw(24, 7.5), jw(10, 8.5)], 'beak', 9, [0.16, 0.2, 0.14, 0.04, 0.04]);
  if (ja > 0.12) hp([[10, 2], [28, 3], jw(26, 4), jw(10, 5)], 'hide', 8, -0.3);
  // the skull: feathered, round at the back
  M.mass(PH(H(-6, 0)), PH(H(6, -1)), 13 * NM.HS, 11 * NM.HS, 'hide');
  M.mass(PH(H(4, 2), 2), PH(H(13, 1), 2), 9 * NM.HS, 7 * NM.HS, 'hide');
  // the upper beak: thick at the root, a ridge along its top, hooking down to the point
  hp([[12, -8], [22, -8], [30, -5], [35, -1], [37, 4], [30, 4], [22, 3], [13, 3]], 'beak', 6, [0.4, 0.42, 0.38, 0.32, 0.22, 0.12, 0.1, 0.14]);
  hp([[37, 4], [35, 9], [33, 10.5], [32, 7], [30, 4]], 'beak', 6, [0.24, 0.14, 0.06, 0.04, 0.12]);
  // the face: paler grey round the eye and down the cheek, under the heavy dark brow
  hp([[3, -6], [14, -6], [15, 3], [8, 7], [0, 6], [-3, 1]], 'face', 9, [0.26, 0.28, 0.2, 0.12, 0.1, 0.18]);
  hp([[1, -10], [9, -11], [17, -8.5], [16, -5], [8, -5.5], [2, -6]], 'hide', 11, [0.1, 0.12, 0.06, -0.12, -0.16, -0.1]);
  // the near horn, over the crest
  hornAt([[1, -8], [-13, -13 - cr * 3], [-27, -15 - cr * 5], [-38, -12 - cr * 7]], [5.5, 4.2, 2.6, 0.9], 7, 'horn');
  // the crest: violet feathers raked back off the head
  for (let i = 0; i < 12; i++) {
    const q = H(-4 - i * 1.4, -6 + i * 1.6), a = Math.PI + J.ha - 0.15 - cr * 0.4 + i * 0.11;
    feather(q, a, (30 + hash2(i, 1, 641) * 14 - i * 0.5) * (1 + cr * 0.3), 5, 5 + i * 0.25, 'violet', false, 1);
  }
  // ---- the mane: violet feathers laid back down the back of the neck
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const s = (j + 0.5) / 3, q0 = nmLerpP(nk[4 - i], nk[3 - i], s), a = Math.atan2(nk[3 - i].y - nk[4 - i].y, nk[3 - i].x - nk[4 - i].x), r = lerp(nr[4 - i], nr[3 - i], s);
    const bk = { x: -Math.sin(a), y: Math.cos(a) }, sgn = bk.x < 0 ? 1 : -1, q = { x: q0.x + bk.x * sgn * r * 0.7, y: q0.y + bk.y * sgn * r * 0.7 };
    feather(q, a + sgn * -0.35 * (1 + cr * 0.6), (27 + hash2(i, j, 659) * 13) * (1 + cr * 0.2), 5.2, 6 + j * 0.4, 'violet', false, sgn);
  }
  // ---- tufts down the spine: clumps at the shoulders, over the back, at the rump
  for (const [x0, y0, n, L] of [[56, -34, 6, 32], [26, -31, 5, 27], [-4, -32, 5, 24]]) for (let i = 0; i < n; i++) {
    const q = B(x0 - i * 3, y0 + i * 0.5), a = J.la + Math.PI + 0.5 + i * 0.08;
    feather(q, a, L - i * 1.5 + hash2(i, x0, 655) * 7, 5.4, 12 + i * 0.4, 'violet', false, -1);
  }
  // ---- the near front leg and the near wing, over it all
  frontLeg(J.legN, 17, 1);
  const primN = wing(J.wingN, 12, false);
  M.flush();

  // ---- after the flush: the gold eye under the brow, the scar cracks, the claw tips, the violet tips glowing, lightning
  for (const L of plates) for (let i = 1; i < L.length; i++) M.line(L[i - 1], L[i], REHN_SEAM, 3.4);
  for (const s of shafts) { if (s.far) continue; const f = nmDir(s.a), at = k => P({ x: s.q.x + f.x * s.L * k, y: s.q.y + f.y * s.L * k }, s.d + 0.8); M.line(at(s.y ? 0.42 : 0.5), at(0.86), sp > 0.35 && !s.y && hash2(Math.floor(p.beat * 9), Math.round(s.L * 3), 5) < sp ? NM.spark[1] : REHN_SHAFT[s.y], 2.2); }
  const eN = PH(H(10, -3), 11);
  const hot = o.angry || (p.roar || 0) > 0.4 ? 1 : 0;
  if (M.dot(eN, NM.gold[1], 2.6)) { M.dot({ ...eN, x: eN.x + 1 }, NM.gold[0], 2.6); M.dot({ ...eN, x: eN.x - 2 }, NM.gold[0], 2.6); void hot; M.dot({ ...eN, x: eN.x - 1 }, NM.gold[0], 2.6); M.dot({ ...eN, u: eN.u + 1 }, NM.brow, 2.6); M.dot({ ...eN, x: eN.x + 1, u: eN.u + 1 }, NM.brow, 2.6); M.dot({ ...eN, x: eN.x - 2, u: eN.u + 1 }, NM.brow, 2.6); M.dot({ ...eN, x: eN.x - 1, u: eN.u + 1 }, NM.brow, 2.6); }
  M.glow(eN, 5, 0.42 + 0.24 * (p.roar || 0), NM.light.glow);
  // the cracks: over the face and down the neck, red-orange, glowing a little
  const crack = (a, b, seed, c) => { let q = a; for (let i = 1; i <= 5; i++) { const k = i / 5, n = { x: lerp(a.x, b.x, k) + (hash2(seed, i, 501) - 0.5) * 3, y: lerp(a.y, b.y, k), u: lerp(a.u, b.u, k) + (hash2(seed, i, 503) - 0.5) * 2 }; M.line(q, n, NM.scar[c], 3, true); q = n; } };
  crack(PH(H(6, -7), 11), PH(H(4, 4), 10), 1, 1);
  for (const [a, b, i] of scars) if (i === 1) crack(a, b, 10 + i, 0);
  for (const q of tips) M.dot(q, NM.clawTip, 2);
  // the violet tips: the last of each lit feather glowing; brighter with the storm in her
  for (const g of glowTips) {
    const f = nmDir(g.a), n = Math.round(g.L * (g.fin ? 0.3 : 0.2 + 0.12 * sp)) + 2, nx = { x: -f.y, y: f.x };
    for (let i = 0; i < n; i++) { const s = 1 - i / g.L * 1.2, q = P({ x: g.q.x + f.x * g.L * s, y: g.q.y + f.y * g.L * s }, g.d + 1); M.line(q, q, NM.vtip[i < 3 ? 3 : i < 8 ? 2 : i < 14 ? 1 : 0], 2.5); if (!g.far && !g.fin && i > 3) for (const e of [-1, 1]) { const w = Math.min(g.w * 0.62, i * 0.42) * e, q2 = P({ x: g.q.x + f.x * g.L * s + nx.x * w, y: g.q.y + f.y * g.L * s + nx.y * w }, g.d + 1); M.dot(q2, NM.vtip[i < 7 ? 2 : i < 13 ? 1 : 0], 2.5); } }
    if (!g.fin && hash2(Math.round(g.q.x), Math.round(g.q.y), 7) < 0.3 + sp * 0.5) M.glow(P({ x: g.q.x + f.x * g.L, y: g.q.y + f.y * g.L }, g.d), 5 + 4 * sp, 0.06 + 0.24 * sp, '#9a6aff');
  }
  // lightning crawling from tip to tip along the trailing edge of each wing
  if (sp > 0.05) {
    const f = Math.floor(GC.MO.tick * 1.5);
    for (const [prim, dd] of [[primN, 12], [primF, -26]]) {
      const pts = prim.map(q => q.tip).sort((a, b) => a.x - b.x);
      for (let i = 0; i < pts.length - 1; i++) {
        if (hash2(f, i + dd, 71) > 0.25 + 0.6 * sp) continue;
        let q = pts[i];
        for (let s = 1; s <= 4; s++) { const k = s / 4, nq = { x: lerp(pts[i].x, pts[i + 1].x, k) + (hash2(f, i * 5 + s, 74) - 0.5) * 6, y: lerp(pts[i].y, pts[i + 1].y, k) + (hash2(f, i * 5 + s, 75) - 0.5) * 6 }; M.line(P(q, dd + 4), P(nq, dd + 4), NM.spark[s === 2 ? 3 : 2], 8); q = nq; }
        M.glow(P(pts[i], dd), 9, 0.16 * sp, '#a084ff');
      }
    }
  }
  if (op > 0.3) M.glow(PH(H(14, 4), 2), 6 + 5 * (p.roar || 0), 0.08 + 0.16 * (p.roar || 0), '#a084ff');
  const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
  nmRim();
  sprKeep(st, true, tint, '#b8a8ff');
}
ART.nestMother.draw = reHnDraw;

// ================================================================ what her moves leave
// one feather of hers, as long as an arm: a dark leaf with a lit leading edge, a pale shaft, its tip violet. (x, y): the end of its quill; a: the way it points; L: how long; w: half its width
// o.bend: how it curves; o.sd; o.torn: pieces out of its trailing edge; o.C: seven colors (the rim, shade, mid, light, shaft, tip, the tip's light)
const REHN_FC = ['#0b0912', '#2a2538', '#464058', '#7a7092', '#b8aec8', '#6430c8', '#b088ff'], REHN_GC = ['#1e1048', '#3c1e8c', '#5a34c0', '#8c60f4', '#e6daff', '#7c4ef0', '#d2bcff'];
function reHnPlume(q, x, y, a, L, w, o = {}) {
  const C = o.C || REHN_FC, sd = o.sd || 1, side = o.side || 1, bend = o.bend || 0, n = Math.max(6, Math.ceil(L / 0.62)), tip = 0.66 + 0.1 * hash2(sd, 3, 641); let cx = x, cy = y;
  for (let i = 0; i <= n; i++) {
    const s = i / n, b = a + bend * (s - 0.3), ux = Math.cos(b), uy = Math.sin(b); cx += ux * L / n; cy += uy * L / n;
    if (s < 0.14) { fxPx(q, Math.round(cx), Math.round(cy), C[4]); continue; }
    const g = (s - 0.14) / 0.86, hw = w * Math.min(1, Math.pow(g / 0.22, 0.6)) * (g > 0.62 ? Math.sqrt(Math.max(0, 1 - Math.pow((g - 0.62) / 0.38, 2))) : 1), cut = o.torn && hash2(Math.floor(g * 9), sd, 643) < 0.4 ? 0.45 : 1, T = s > tip + 0.05 * hash2(i >> 1, sd, 645);
    for (let k = -hw * cut; k <= hw; k += 0.7) {
      const e = k > 0 ? k / Math.max(0.1, hw) : -k / Math.max(0.1, hw * cut), lead = k > 0, bar = (Math.floor(s * L + Math.abs(k) * 0.9) + sd) % 5 === 0;
      const c = Math.abs(k) < 0.55 && g < 0.9 ? C[4] : e > 0.8 || g > 0.96 ? (lead ? (T ? C[6] : C[3]) : C[0]) : T ? (bar ? C[1] : C[5]) : bar ? C[1] : lead ? C[2] : C[1];
      fxPx(q, Math.round(cx - uy * k * side), Math.round(cy + ux * k * side), c);
    }
  }
}
// feathers driven into the rock like blades, leaning the way the blow went: they shiver, the light runs down into the ground, and one after the other they tip over and are gone
// { x, y: the floor, dir, n, L, w, wide: how far they stand to either side, out: they lean away from the middle, t0, life }
FX_KINDS.reHnStuck = EnPaint.wrap((q, e, u, dt) => {
  const n = e.n || 4, T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 7;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(sd, i * 11 + j, 647), s = n > 1 ? i / (n - 1) * 2 - 1 : 0, t = dt - Math.abs(s) * 0.03; if (t < 0) continue;
    const L = (e.L || 40) * (0.72 + 0.45 * h(1)), bx = e.x + s * (e.wide || 20) + (h(2) - 0.5) * 6, by = e.y + (h(3) - 0.5) * 9, end = e.life - 0.42 + 0.2 * h(4), f = clamp((t - end) / 0.3, 0, 1); if (f >= 1) continue;
    const lean = (e.out ? s * 0.75 : (e.dir || 1) * (0.28 + 0.4 * h(5)) + s * 0.12), a = -Math.PI / 2 + lean + Math.sin(t * 70 + i) * 0.13 * Math.exp(-t * 9) + Math.sign(lean) * f * f * 1.1, k = 1 - clamp(t / 0.05, 0, 1), ox = -Math.cos(a) * -46 * k, oy = -Math.sin(a) * -46 * k;
    const lit = t > 0.03 && t < 0.3 ? 1 - t / 0.3 : 0;
    if (k <= 0) { const R = 5; for (let x = -R; x <= R; x++) { fxPx(q, Math.round(bx + x), Math.round(by), T[0]); if (Math.abs(x) < 4) fxPx(q, Math.round(bx + x), Math.round(by) + 1, T[Math.abs(x) < 2 ? 0 : 3]); } }
    reHnPlume(q, bx + ox, by + oy, a, L * (1 - f * 0.5), (e.w || 7) * (1 - f * 0.6), { sd: sd + i * 3, torn: h(6) < 0.6, side: lean > 0 ? -1 : 1, bend: Math.sign(lean) * 0.55, C: lit > 0.45 ? REHN_GC : null });
  }
});
// the storm let out of her: a wing of light opening behind them, feather by feather, and going out the same way
// { x, y: where it's rooted, n, L, lean, spread, w, t0, life }
FX_KINDS.reHnLit = EnPaint.wrap((q, e, u, dt) => {
  const n = e.n || 7, sd = (e.seed || 1) + 17, sp = e.spread || 1.9;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(sd, i * 7 + j, 649), s = n > 1 ? i / (n - 1) : 0.5, t = dt - (e.lean || 0 ? (e.lean < 0 ? 1 - s : s) : Math.abs(s - 0.5) * 2) * 0.07; if (t < 0) continue;
    const L = (e.L || 40) * (0.5 + 0.5 * Math.pow(Math.sin(Math.PI * (0.12 + 0.76 * s)), 0.8)) * (0.82 + 0.3 * h(1)), k = 1 - Math.pow(1 - clamp(t / 0.06, 0, 1), 2), out = e.life * (0.42 + 0.45 * h(2)), g = clamp((t - out) / 0.09, 0, 1); if (g >= 1) continue;
    const a = -Math.PI / 2 + (e.lean || 0) + (s - 0.5) * sp + Math.sin(t * 40 + i) * 0.03, r0 = 5, C = t < 0.13 ? REHN_GC : REHN_FC;
    reHnPlume(q, e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0 * 0.6, a, L * k * (1 - g * 0.3), (e.w || L * 0.13) * (1 - g), { sd: sd + i, side: s < 0.5 ? 1 : -1, bend: (s - 0.5) * 0.7, C });
    if (t < 0.2 && t > 0.03) { const x1 = e.x + Math.cos(a) * L, y1 = e.y + Math.sin(a) * L, J = sdJag(x1, y1, x1 + Math.cos(a) * 14 * h(3), y1 + Math.sin(a) * 14 * h(4), sd + i + Math.floor(dt * 24) * 3, 0.5); if (J && J.length) for (let j = 1; j < J.length; j++) skLine(q, J[j - 1][0], J[j - 1][1], J[j][0], J[j][1], '#b48cff'); }
  }
});
// rain water off the rock, thrown up in one low wave that runs away to one side: it stands up, leans over its own foot, and falls into drops
// { x, y, dir, w: how far, h: how high, t0, life }
const REHN_W = ['#171b30', '#2c345a', '#54639a', '#a4b4e6'];
FX_KINDS.reHnWater = EnPaint.wrap((q, e, u, dt) => {
  // one low sheet, thrown up along the edge of whatever pressed it out: high at the front, torn into fingers there, running out to nothing behind
  const sd = (e.seed || 1) + 23, D = e.dir || 1, F = (e.w || 60) * easeOut(clamp(u * 1.15, 0, 1)), H0 = (e.h || 14) * 1.35 * Math.min(1, dt / 0.05) * Math.pow(1 - u, 1.1), L = F * 0.7;
  for (let r = 0; r < 2; r++) {
    const f = F * (r ? 0.86 : 1), yy = e.y - 4 + r * 6;
    for (let i = 0; i < L; i++) {
      const k = i / L, n = A2FX.vn((f - i) * 0.09 + r * 9, dt * 2, sd), fing = Math.pow(Math.max(0, A2FX.vn((f - i) * 0.3 + r * 31, dt * 3, sd + 5) - 0.35) / 0.65, 1.4), H = H0 * (r ? 0.55 : 1) * Math.pow(1 - k, 1.1) * Math.min(1, (i + 3) / 7) * (0.45 + 0.6 * n + 1.1 * fing); if (H < 0.8 || A2FX.vn((f - i) * 0.2, 3, sd + 8) < k * 0.6 + u * 0.6 - 0.35) continue;
      for (let j = 0; j < H; j++) { const g = j / H, x = e.x + D * (f - i + g * g * H * 0.7), hole = A2FX.vn((f - i) * 0.35, j * 0.3 - dt * 9, sd + 11); if (g > 0.5 && hole < 0.02 + 0.3 * g + u * 0.2) continue; fxPx(q, Math.round(x), Math.round(yy - j), REHN_W[j > H - 1.2 ? 3 : i < 2 && g > 0.3 ? 3 : hole > 0.66 ? 2 : g < 0.3 ? 0 : 1]); }
    }
  }
  for (let i = 0; i < Math.round(12 + (e.w || 60) * 0.2); i++) { const h = j => hash2(sd, i * 5 + j, 651), s0 = h(1) * 0.12, t = dt - s0; if (t < 0) continue; const [X, z] = reArc(t, (e.h || 14) * (0.8 + 1.7 * h(2)), D * (e.w || 60) * (0.3 + 0.9 * h(3)), 0.1 + 0.08 * h(4)), [X2, z2] = reArc(Math.max(0, t - 0.03), (e.h || 14) * (0.8 + 1.7 * h(2)), D * (e.w || 60) * (0.3 + 0.9 * h(3)), 0.1 + 0.08 * h(4)); if (z < 0) continue; const y0 = e.y + (h(5) - 0.5) * 10; A1FX.ln(q, e.x + X2, y0 - Math.max(0, z2), e.x + X, y0 - z, h(6) > 0.5 ? '#9fb8e4' : '#4a5f96', 1, h(6) > 0.8 ? 2 : 1); }
});
// the beak: one deep black wedge down the way it came, violet on the side that took the light; it shuts from the top
FX_KINDS.reHnBeakCut = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir || -1, k = clamp(dt / 0.035, 0, 1), c = clamp((dt - 0.12) / (e.life - 0.12), 0, 1), S = e.s || 1, x0 = e.x - D * 34 * S, y0 = e.y - 62 * S, x1 = e.x + D * 7 * S, y1 = e.y + 3, at = f => [lerp(x0, x1, f) + D * Math.sin(f * Math.PI) * 5, lerp(y0, y1, f)];
  for (let i = 0; i <= 80; i++) { const f = i / 80; if (f > k || f < c) continue; const [x, y] = at(f), w = 9.5 * S * Math.pow(1 - f, 0.75) * (1 - c * 0.6) + 1.2, jag = (hash2(i >> 2, 3, 653) - 0.5) * 2; for (let j = -w; j <= w; j += 0.8) { const e2 = Math.abs(j) / w; fxPx(q, Math.round(x + j + (e2 > 0.7 ? jag : 0)), Math.round(y), j * D > 0 && e2 > 0.72 ? '#b48cff' : e2 > 0.72 ? '#4a24a0' : e2 > 0.5 ? '#24124e' : '#0a0616'); } }
});
// what a tail like hers does to rock: it splits along the tail, and both halves tip up like an open book. glow: the storm down in the split
// { x, y, dir, L, H: how high the far half stands, t0, life, floor: true }
FX_KINDS.reHnBook = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), L = e.L || 52, up = 1 - Math.pow(1 - clamp(dt / 0.07, 0, 1), 2), dn = clamp((u - 0.72) / 0.28, 0, 1), sd = (e.seed || 1) + 31, D = e.dir || -1, H = (e.H || 20) * up * (1 - dn * dn), hot = e.glow ? 1 - clamp((dt - 0.1) / 1.1, 0, 1) : 0, W = L * 1.36, px = (x, y, c) => fxPx(q, Math.round(x), Math.round(y), c), t0 = f => Math.sin(Math.PI * clamp(0.08 + f * 0.86, 0, 1));
  // pieces of road along it, each its own length, tip and lean, so no two edges line up
  const C = e.C || (e.C = (() => { const O = []; let x = 0; for (let i = 0; x < 1; i++) { const w = 0.13 + 0.16 * hash2(i, 1, sd); O.push([x, Math.min(1, x + w), 0.62 + 0.6 * hash2(i, 2, sd), (hash2(i, 3, sd) - 0.5) * 0.5, i]); x += w; } return O; })());
  for (const [a, b, hi, sl, id] of C) for (let i = 0, n = (b - a) * W; i < n; i++) {
    const k = i / n, f = a + (b - a) * k, x = e.x - D * L * 0.42 + D * f * W, c = e.y + (e.slope || 0.06) * (x - e.x) * D * D + (A2FX.vn(f * 9, 1, sd) - 0.5) * 5, m = t0(f), jag = (A2FX.vn(f * 34, 2, sd) - 0.5) * 5, h = H * m * hi * (1 + sl * (k - 0.5)) + jag * up * m, deep = (8 + 6 * m) * (0.5 + 0.5 * up), gp = (2.4 + 2.6 * m) * up * (1 - dn * 0.7), lit = i < 1.5 || i > n - 1.5;
    // far half: the road's own top, tipped toward us, darker toward the split, with its broken edge along the top
    for (let j = 0; j <= deep + h; j++) { const g = j / (deep + h), n1 = A2FX.vn(x * 0.13, (c - j) * 0.17, sd + 3), n2 = A2FX.vn(x * 0.4, (c - j) * 0.35, sd + 4), ck = Math.abs(A2FX.vn(x * 0.075 + id * 3, j * 0.08, sd + 6) - 0.5) < 0.02; px(x + D * g * (3 + h * 0.22), c - gp - j, ck || lit ? T[0] : T[clamp((g < 0.18 ? 0 : g < 0.42 ? 1 : 2) + (n1 > 0.64 ? 1 : n1 < 0.3 ? -1 : 0) + (n2 > 0.76 ? 1 : 0), 0, 3)]); }
    for (let j = 0; j < 2 + 3.5 * m * up; j++) px(x + D * (3 + h * 0.22) + D * j * 0.4, c - gp - deep - h - j, T[j < 1 ? 4 : 3 - (j > 3 ? 1 : 0)]);
    // the split
    for (let j = -gp; j <= gp; j++) { const z = Math.abs(j) / (gp + 0.01); px(x, c + j, hot > 0.05 ? (z < 0.35 ? (hot > 0.7 ? '#e6daff' : hot > 0.35 ? '#ae80ff' : '#4a24a0') : z < 0.75 ? (hot > 0.5 ? '#8c56f2' : '#3a1c80') : '#150a30') : '#06050a'); }
    // near half: tipped away from us, so what shows is the broken side of it
    const h2 = H * 0.5 * m * (1.5 - hi * 0.6), d2 = 7 + 3 * m; for (let j = 0; j < d2; j++) px(x - D * 1.5, c + gp + j - h2 * 0.3, T[A2FX.vn(x * 0.2, j * 0.4, sd + 9) > 0.6 ? 2 : 1]); px(x - D * 1.5, c + gp + d2 - h2 * 0.3 - 0.4, T[4]); for (let j = 0; j < h2 * 0.55 + 2; j++) px(x - D * 1.5, c + gp + d2 - h2 * 0.3 + 1 + j, lit ? '#05060a' : hash2(i >> 2, (j + id) >> 1, sd) > 0.72 ? T[1] : T[0]);
  }
});
// cracks with the storm still in them, out from where it struck, going cold from the ends in      { x, y, r, n, T: five tones, cool }
FX_KINDS.reHnSeam = (q, e, u, dt) => {
  const G = e.T || REHN_SEAMC, C = nvCracks(e, e.n || 8, e.r), heat = 1 - clamp(dt / (e.cool || 1.2), 0, 1), open = clamp(dt / 0.09, 0, 1); if (heat <= 0) return;
  for (const P of C) for (let k = 1; k < P.length; k++) { if (k / P.length > open) break; const hk = heat * 1.3 - k / P.length * 0.7; if (hk < 0.08) continue; const [ax, ay] = P[k - 1], [bx, by] = P[k]; if (hk > 0.4) skLine(q, e.x + ax, e.y + ay + 1, e.x + bx, e.y + by + 1, G[1]); skLine(q, e.x + ax, e.y + ay, e.x + bx, e.y + by, G[hk > 0.8 ? 4 : hk > 0.55 ? 3 : hk > 0.3 ? 2 : 1]); }
};
const REHN_SEAMC = ['#120826', '#36186e', '#6430c8', '#a47cff', '#e6daff'];
// the tree breaks on them: the crown goes on past, turning over; the root end is flung up and comes down behind; and one of the old swords that was stuck in it drops point first into the ground
FX_KINDS.reHnHalves = (q, e, u, dt) => {
  const D = e.dir || -1, sink = clamp((u - 0.8) / 0.2, 0, 1), roll = (x0, y0, vx, up, g0, an, sp, L, sd, root, T1) => {
    let t = dt, b = 0, H = up, x = x0, z = y0, gone = 0, Tl = T1; while (b < 3 && t > Tl) { t -= Tl; x += vx * Tl; gone += Tl; vx *= 0.42; H *= 0.22; Tl *= 0.5; z = 0; b++; }
    if (b >= 3) { t = 0; } const f = b >= 3 ? 0 : t / Tl, y = e.y + g0 - (b ? 4 * H * f * (1 - f) : lerp(z, 0, f) + 4 * H * f * (1 - f)) - 4, a = an + sp * (gone * (b ? 0.8 : 1) + t * (b >= 3 ? 0 : b ? 0.4 : 1)), lie = b >= 3 ? Math.round(a / Math.PI) * Math.PI + 0.1 : a;
    if (sink >= 1) return; q.save(); if (sink > 0) { q.beginPath(); q.rect(0, 0, AW + 32, e.y + g0 + 2); q.clip(); }
    hnTrunk(q, x + vx * (b >= 3 ? 0 : t), y + sink * 14, lie, L, sd, root); q.restore();
  };
  roll(e.x + D * 6, 20, D * 190, 12, 3, 0.4, D * 8, 30, 5, false, 0.3); roll(e.x - D * 6, 22, -D * 46, 40, -6, 2.6, -D * 7, 30, 6, true, 0.46);
  // the sword: up, over, and down on its point
  const t = dt, tl = 0.62, sx = e.x + D * 26 * Math.min(1, t / tl), k = Math.min(1, t / tl), sy = e.y - 10 - 4 * 52 * k * (1 - k) - 16 * (1 - k), sa = t < tl ? Math.PI / 2 - D * (1 - k) * 9 : Math.PI / 2 + Math.sin((t - tl) * 60) * 0.12 * Math.exp(-(t - tl) * 8) + D * 0.16, c = Math.cos(sa), s = Math.sin(sa); if (sink < 1) { for (let i = -13; i <= (t < tl ? 11 : 8); i++) { const x = Math.round(sx + c * i), y = Math.round(sy + s * i + sink * 20); if (y > e.y + 1) continue; q.fillStyle = i < -9 ? '#5a4030' : i === -9 ? '#8a7a5a' : i % 7 === 3 ? '#7a5a48' : '#8e94ac'; q.fillRect(x, y, 1, 1); q.fillStyle = i < -9 ? '#2c1e16' : '#3c4058'; q.fillRect(x + 1, y, 1, 1); } for (let j = -3; j <= 3; j++) { q.fillStyle = '#8a7a5a'; q.fillRect(Math.round(sx + c * -8 - s * j), Math.round(sy + s * -8 + c * j + sink * 20), 1, 1); } }
};
// her voice, and what it brings with it: loose feathers and rain torn off her and driven flat across the stage      { x, y, dir, r: how far, t0, life }
FX_KINDS.reHnGale = (q, e, u, dt) => {
  const D = e.dir || -1, sd = (e.seed || 1) + 41;
  for (let i = 0; i < 74; i++) { const h = j => hash2(sd, i * 5 + j, 655), t = dt - 0.42 * h(1), k = t / 0.36; if (k < 0 || k > 1) continue; const L = 12 + 20 * h(2), r = e.r * 1.15 * Math.pow(k, 0.8), a = (h(3) - 0.5) * 0.9, x = e.x + D * r, y = lerp(e.y + a * 30, e.y + 34 + a * 150, Math.min(1, k * 1.6)); skLine(q, x, y, x + D * L, y + L * 0.12, REHN_W[h(4) > 0.7 ? 3 : 2]); if (h(5) > 0.5) skLine(q, x, y + 1, x + D * L * 0.7, y + 1 + L * 0.1, REHN_W[1]); }
};
FX_KINDS.reHnFlock = (q, e, u, dt) => {
  const D = e.dir || -1, sd = (e.seed || 1) + 43, n = e.n || 12;
  for (let i = 0; i < n; i++) { const h = j => hash2(sd, i * 9 + j, 657), t = dt - 0.26 * h(1), k = t / (0.42 + 0.2 * h(2)); if (k < 0 || k > 1) continue; const x = e.x + D * e.r * 1.2 * Math.pow(k, 0.85), y = lerp(e.y + (h(3) - 0.5) * 50, e.y + 30 + (h(3) - 0.5) * 170, Math.min(1, k * 1.3)) + Math.sin(t * 13 + i) * 4, a = (D < 0 ? Math.PI : 0) + Math.sin(t * 11 + i * 2) * 0.4; reHnPlume(q, x, y, a, 17 + 15 * h(4), 3 + 1.6 * h(5), { sd: sd + i, torn: h(6) < 0.5, side: i % 2 ? 1 : -1, bend: 0.3 * Math.sin(t * 9 + i) }); }
};
// the way she has just flown: feathers she's lost on it, still turning, and the rain she dragged up
FX_KINDS.reHnWake = (q, e) => { const P = e.pts || []; for (let i = 2; i < P.length - 3; i += 3) { const [x, y] = P[i], h = j => hash2(Math.round(x / 9), Math.round(y / 9) + j * 31, 659), k = i / P.length; if (h(1) > 0.62) continue; reHnPlume(q, x + (h(2) - 0.5) * 22, y + (h(3) - 0.5) * 22 + (1 - k) * 12, h(4) * TAU + (1 - k) * 2, 9 + 9 * k * h(5) + 4, 2 + 1.6 * k, { sd: 5 + (Math.round(x) % 9), torn: true }); } };
['reHnBook', 'reHnSeam', 'reHnHalves'].forEach(k => FX_FLOOR.add(k)); FX_FLOOR.delete && FX_FLOOR.delete('reHnHalves');

// the old names, with her new things behind them
FX_KINDS.nvFeather = (q, e, u, dt) => {          // (loose feathers: thrown up, each rocks from side to side as it sinks, and lies where it lands)
  const N = Math.min(e.n, 16);
  for (let i = 0; i < N; i++) {
    const h = j => hash2(e.seed || 3, i * 11 + j, 4931), t = dt - h(1) * 0.08; if (t < 0) continue;
    const vx = (h(2) - 0.5) * 2 * (e.wide || 90) + (e.dir || 0) * 60, up = (e.up || 60) * (0.4 + h(3)), k = 1 - Math.exp(-t * 4), fs = 30 + 22 * h(6), sway = Math.sin(t * (2.6 + h(4)) + h(5) * 6), gy = e.gy + (h(7) - 0.5) * 12;
    let x = e.x + vx * k * 0.6 + sway * 8 * Math.min(1, t * 2), y = e.y - up * k + Math.max(0, t - 0.15) * fs; const lie = y >= gy, tl = 0.15 + (gy - e.y + up) / fs; if (lie) { x = e.x + vx * 0.6 + Math.sin(tl * (2.6 + h(4)) + h(5) * 6) * 8; y = gy; }
    const f = clamp((u - 0.72 - 0.15 * h(9)) / 0.13, 0, 1); if (f >= 1) continue; const L = (13 + 12 * h(10)) * (1 - f * 0.6), a = lie ? (h(8) < 0.5 ? 0 : Math.PI) + (h(8) - 0.5) * 0.4 : (h(8) < 0.5 ? 0 : Math.PI) + sway * 0.8;
    reHnPlume(q, x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2, a, L, (lie ? 2 : 3.2) * (1 - f), { sd: 3 + i, torn: h(9) < 0.6, bend: lie ? 0.1 : sway * 0.6, side: i % 2 ? 1 : -1 });
  }
};
FX_KINDS.nmRake = (q, e, u, dt) => {          // (four hooked cuts, black inside, lit on one side only)
  const s = e.size || 1, C = e.red ? ['#16040a', '#5a0a12', '#c02a2c', '#ff8a70'] : ['#0a0616', '#2a1660', '#7a4ad8', '#c8a8ff'];
  for (let i = 0; i < 4; i++) {
    const t = dt - i * 0.014; if (t < 0) continue; const b = clamp(t / 0.055, 0, 1), a = clamp((t - 0.12) / 0.2, 0, 1), L = (46 - Math.abs(i - 1.3) * 7) * s, ox = (i - 1.5) * 11 * s; if (a >= 1) continue;
    for (let k = a; k < b; k += 1 / (L * 1.4)) { const x = e.x + ox - e.dir * (L * 0.36 - L * 0.62 * k) + e.dir * Math.sin(k * Math.PI) * 6 * s, y = e.y - L / 2 + L * k - Math.abs(i - 1.5) * 2, w = 3.4 * s * Math.sin(clamp(k * 0.85 + 0.1, 0, 1) * Math.PI); for (let j = -w; j <= w; j += 0.8) { const g = j / Math.max(0.4, w); q.fillStyle = g * e.dir > 0.62 ? C[3] : g * e.dir > 0.25 ? C[2] : g * e.dir < -0.6 ? C[1] : C[0]; q.fillRect(Math.round(x + j), Math.round(y), 1, 1); } }
  }
};
const REHN_BR = ['#130b38', '#2b1880', '#5230c0', '#8258e8', '#b094fa', '#ece4ff'];
FX_KINDS.nmBeam = (q, e, u, dt) => {          // (her breath: one torn torrent, dark at the edges, streaks of light running down it, and it splits and licks along the ground where it lands)
  const T = e.t0, DX = e.x1 - e.x0, DY = e.y1 - e.y0, L = Math.hypot(DX, DY) || 1, ux = DX / L, uy = DY / L, R = 4 + (e.w || 2) * 1.9, up = Math.abs(uy) > Math.abs(ux), N = Math.round(Math.abs(up ? DY : DX)), sg = (up ? DY : DX) > 0 ? 1 : -1, sl = up ? DX / (DY || 1) : DY / (DX || 1), mj = Math.abs(up ? uy : ux), C = REHN_BR, vn = A2FX.vn, F = 5000 - T * 21;
  for (let i = 0; i <= N; i++) {
    const a = i / N * L, k = i / N, r = R * (0.42 + 0.6 * Math.min(1, k * 2.6) + 0.34 * smooth(clamp((k - 0.72) / 0.28, 0, 1))), c = (Math.sin(a * 0.045 - T * 21) * 2.6 + (vn(a * 0.06 + F * 1.3, 9, 5) - 0.5) * 5) * Math.min(1, k * 3), h = Math.ceil((r * 1.25) / mj), mid = i * sg * sl + c / mj; let from = 0, tone = -1;
    for (let j = -h; j <= h + 1; j++) {
      const s = j * mj, g = Math.abs(s) / r; let t = -1;
      if (j <= h) { const n = vn(a * 0.05 + F, s * 0.34 + 40, 3), m = vn(a * 0.1 + F * 1.7, s * 0.8 + 40, 7), v = 1.02 - g * g * 1.05 + (n - 0.5) * 1.25 + (m - 0.5) * 0.4; if (v > 0.12) t = v < 0.4 ? 0 : v < 0.72 ? 1 : v < 1.02 ? 2 : v < 1.3 ? 3 : v < 1.5 ? 4 : 5; if (t > 3 && g > 0.6) t = 3; }
      if (t !== tone) { if (tone >= 0) { q.fillStyle = C[tone]; const p = Math.round(mid) + from; if (up) q.fillRect(Math.round(e.x0) + p, Math.round(e.y0) + i * sg, j - from, 1); else q.fillRect(Math.round(e.x0) + i * sg, Math.round(e.y0) + p, 1, j - from); } tone = t; from = j; }
    }
  }
  // where it lands: tongues that lick away along the ground, longest the way it was going
  for (let i = 0; i < 7; i++) { const h = w => hash2(i, w, 4495 + (Math.floor(T * 15) % 50)), D = i % 2 ? 1 : -1, W = (14 + 20 * h(1)) * (D * ux > 0.2 ? 1.3 : 0.9) * R / 9, H = (5 + 11 * h(2)) * R / 9, x0 = e.x1 + (h(3) - 0.5) * 8, y0 = e.y1 + 2 + (i % 3) * 2;
    for (let x = 0; x < W; x++) { const z = x / W, y = y0 - H * Math.pow(z, 1.5) - 1.5 * Math.sin(z * 7 + i + T * 30), b = Math.max(0.6, R * 0.36 * (1 - z) * (0.75 + 0.5 * h(4))), X = Math.round(x0 + D * x); q.fillStyle = C[0]; q.fillRect(X, Math.round(y - b) - 1, 1, Math.round(2 * b) + 2); q.fillStyle = C[z > 0.6 ? 1 : 2]; q.fillRect(X, Math.round(y - b), 1, Math.max(1, Math.round(2 * b))); if (z < 0.7) { q.fillStyle = C[z < 0.3 ? 4 : 3]; q.fillRect(X, Math.round(y - b * 0.5), 1, Math.max(1, Math.round(b * 0.7))); } } }
};
{ const tr0 = FX_KINDS.hnTree; FX_KINDS.hnTree = (q, e, u, dt) => { if (dt < e.land) tr0(q, e, u, dt); }; }          // (what's left of it once it has landed: reHnHalves)
for (const k of ['hnPounce', 'hnWing', 'hnTail', 'hnToss', 'hnDraw', 'hnBreath', 'hnCarry', 'hnStrafe', 'hnStrafe2', 'hnFunnel', 'hnReck', 'hnReckMiss', 'hnStorm', 'hnLast']) FOE_SHAPES[k] = () => {};

// what each of the old calls turns into
function reHnTurn(a, kind0) {
  const id = a.id;
  return (k, o = {}) => {
    if (k === 'nvWave') { const w = (o.r1 || 60) * 0.95, h = Math.min(24, (o.h || 14) * 1.05), life = (o.life || 0.5) * 1.05; kind0('reHnWater', { x: o.x - 4, y: o.y, dir: -1, w, h, t0: o.t0, life, seed: 3 + Math.round(o.x) % 40 }); return kind0('reHnWater', { x: o.x + 4, y: o.y, dir: 1, w: w * 0.9, h: h * 0.9, t0: o.t0, life, seed: 8 + Math.round(o.x) % 40 }); }
    if (k === 'nvPit' || k === 'nmCrater') { const R = Math.min(k === 'nmCrater' ? 78 : 58, (o.r || 40) * 1.15); if (o.glow || k === 'nmCrater') kind0('reHnSeam', { x: o.x, y: o.y, r: R * 1.35, n: o.n || 10, seed: o.seed || 7, T: o.glow === HN_RED ? HN_RED : null, cool: (o.cool || 1.4) * 1.1, t0: o.t0, life: 2 }); return id === 'hnTail' ? null : kind0('reBreak', { x: o.x, y: o.y, R, n: 13, seed: Math.round(o.x) % 90, t0: o.t0, life: o.life, floor: true }); }
    if (k === 'nmBurst') { const big = id === 'hnLast' ? [15, 92, 2.7] : id === 'hnFunnel' ? [11, 70, 2.3] : [7, 40, 1.8]; return kind0('reHnLit', { x: o.x, y: o.y + 8, n: big[0], L: big[1], spread: big[2], seed: o.seed, t0: o.t0, life: Math.max(0.5, o.life || 0.5), hitBehind: o.tgt || a.target }); }
    if (k === 'nvRoar') { kind0('reHnGale', { x: o.x, y: o.y, dir: o.dir, r: o.r, t0: o.t0, life: 0.85 }); return kind0('reHnFlock', { x: o.x, y: o.y, dir: o.dir, r: o.r, n: 14, t0: o.t0, life: 0.95 }); }
    if (k === 'nmRibbon') return kind0('reHnWake', o);
    if (k === 'nmShock') { kind0('reHnWater', { x: o.x, y: o.y, dir: -1, w: 235, h: 34, t0: o.t0, life: 0.95 }); return kind0('reHnWater', { x: o.x, y: o.y, dir: 1, w: 220, h: 32, t0: o.t0, life: 0.95, seed: 9 }); }
    if (k === 'esPuff' || k === 'nvEye' || k === 'nmPeck' || k === 'nmBlind' || k === 'nmAura' || k === 'nvSweep') return null;
    if (k === 'nmBeam') { const V = View, v = V.of(a.actor), b = v && hnPt(V, a, V.dispTime(a, o.t0), hnBeakTip); if (b) { o.x0 = b.x; o.y0 = b.y + 2; } a.reBeam = { t: o.t0, o }; }
    if (k === 'nmRake') o.hitBehind = a.target;
    return kind0(k, o);
  };
}
{
  const A = ART.nestMother, act0 = A.actFx;
  A.actFx = function (V, a, t, due, dir) {
    if (!/^hn/.test(a.id)) return act0.call(this, V, a, t, due, dir);
    const kind0 = Fx.kind, ring0 = Fx.ring, burst0 = Fx.burst, n0 = V.lights.length, call = (k, o) => kind0.call(Fx, k, o);
    Fx.kind = reHnTurn(a, call); Fx.ring = Fx.burst = () => {};
    try { act0.call(this, V, a, t, due, dir); } finally { Fx.kind = kind0; Fx.ring = ring0; Fx.burst = burst0; }
    if (a.reBeam && t > a.reBeam.t + 1e-4 && t - a.reBeam.t < 0.12) call('nmBeam', Object.assign({}, a.reBeam.o, { t0: t, life: 1 / 30 }));          // (while a blow holds everything still, so does her breath)
    for (let i = n0; i < V.lights.length; i++) { const L = V.lights[i]; if (L.r < 300) L.a = Math.min(L.a, 0.17); }
    const K = reDo(V, a, t, due, dir), id = a.id, av = K.av, bl = a.blows, FC = (o, T) => Fx.kind('reHnStuck', Object.assign({ dir, t0: T, life: 1.5, seed: Math.round(T * 37) % 80 }, o));
    // she stands behind the one she strikes: what lands on them is hers, but you see who it lands on
    if (['hnPounce', 'hnWing', 'hnTail', 'hnReck', 'hnFunnel', 'hnCarry', 'hnLast'].includes(id)) for (const b of bl) { const T = b.tgt || a.target; if (T && b.def.call == null && t > b.L - 0.12 && t < b.L + 0.36) av.ord = { t, y: T.y - 1 }; }
    const rake = (key, b, x, y, o = {}) => [-9, -4, 5, 9].slice(0, o.n || 4).forEach((dy, i) => { const x0 = x + dir * (22 - i * 2), x1 = x - dir * (30 - i * 5), T = b.L, P = []; for (let j = 0; j <= 6; j++) { const k = j / 6; P.push([T + k * 0.09 + i * 0.012, lerp(x0, x1, k), y + dy + Math.sin(k * 3 + i) * 1.2, j === 0 || j === 6 ? 1 : (o.w || 2.6)]); } K.furrow(key + i, T, P, { life: 4 }); });
    if (id === 'hnPounce') {
      K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; rake('rk', b, X, Y); K.spray('a', b.L, X + 20, Y + 2, { dir: 1, w: 9, h: 28, lean: 34, n: 26 }); K.spray('b', b.L, X - 18, Y + 2, { dir: -1, w: 9, h: 26, lean: 30, n: 24, seed: 5 }); if (!out) FC({ x: X + dir * 30, y: Y + 1, n: 3, L: 36, wide: 12 }, b.L + 0.04); });
      K.hit(1, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; Fx.kind('reHnBeakCut', { x: X, y: Y, dir, hitBehind: v.u, t0: b.L - 0.01, life: 0.42 }); K.brk('bk', b.L, X + dir * 6, Y + 3, 22, { n: 9 }); K.spray('bs', b.L, X + dir * 8, Y + 2, { w: 5, h: 34, lean: 20, n: 18 }); });
    }
    if (id === 'hnWing') bl.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; [-6, 1, 7].forEach((dy, j) => K.furrow('wf' + i + j, b.L, [0, 1, 2, 3, 4].map(k => [b.L + k * 0.018 + j * 0.01, X - dir * 20 + dir * k * (13 + j), Y + dy + k * 0.6, k % 4 ? 1.6 : 0.8]), { life: 3 })); FC({ x: X + dir * 24, y: Y + 1, n: i ? 3 : 5, L: i ? 38 : 50, wide: 20, w: 8 }, b.L + 0.01); K.spray('ws' + i, b.L, X + dir * 14, Y + 2, { w: 10, h: 24, lean: 44, n: 22 }); }));
    if (id === 'hnTail') {
      K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; Fx.kind('reHnBook', { x: X, y: Y + 1, dir, L: 74, H: 26, glow: !!a.nsCh, t0: b.L, life: 1.9, seed: 4 }); K.spray('ta', b.L, X - 6, Y - 10, { w: 34, h: 46, lean: 10, n: 34 }); K.jolt('tj', b.L, 5, { down: true, len: 0.3 }); });
      bl.slice(1).forEach((b0, i) => K.hit(i + 1, (b, x, y, out, v) => { Fx.kind('reHnBook', { x: v.u.x, y: v.u.y + 1, dir, L: 40, H: 14, glow: !!a.nsCh, t0: b.L, life: 1.5, seed: 6 + i }); K.spray('tb' + i, b.L, v.u.x, v.u.y - 4, { w: 15, h: 28, n: 18 }); }));
    }
    if (id === 'hnToss') {
      K.hit(0, (b, x, y, out, v) => { Fx.kind('reHnHalves', { x: v.u.x, y: v.u.y + 1, dir, hitBehind: v.u, t0: b.L, life: 2.4 }); K.spray('to', b.L, v.u.x, v.u.y + 2, { w: 16, h: 36, lean: 16, n: 30, T: ['#1a120c', '#3a281a', '#5c4530', '#86694a', '#b08e66'] }); K.brk('tok', b.L, v.u.x, v.u.y + 3, 26, { n: 9 }); });
      bl.slice(1).forEach((b0, i) => K.hit(i + 1, (b, x, y, out, v) => K.spray('ts' + i, b.L, v.u.x, v.u.y + 2, { w: 8, h: 24, n: 14, T: ['#1a120c', '#3a281a', '#5c4530', '#86694a', '#b08e66'] })));
    }
    if (id === 'hnBreath' || id === 'hnStrafe' || id === 'hnStrafe2') bl.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { Fx.kind('reHnLit', { x: v.u.x, y: v.u.y - 2, n: out ? 4 : 6, L: a.nsCh ? 54 : 42, lean: dir * 0.35, spread: 1.5, hitBehind: v.u, t0: b.L, life: 0.55, seed: 3 + i * 5 }); }));
    if (id === 'hnCarry') {
      K.hit(0, (b, x, y, out, v) => { rake('cr', b, v.u.x, v.u.y, { n: 3, w: 2.2 }); });
      K.hit(1, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; K.spray('cp', b.L, X + dir * 4, Y + 1, { w: 13, h: 84, lean: 34, n: 52, life: 1.1 }); K.spray('cq', b.L + 0.02, X - dir * 12, Y + 3, { dir: -dir, w: 10, h: 30, lean: 30, n: 22 }); FC({ x: X - dir * 26, y: Y - 2, n: 3, L: 34, wide: 14, out: true }, b.L + 0.24); });
    }
    if (id === 'hnFunnel') bl.forEach((b0, i) => { const f = b0.def.fin; K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; if (f === 0) { Fx.kind('reHnWater', { x: X, y: Y - 8, dir: -1, w: 210, h: 46, t0: b.L + 0.03, life: 1.1, seed: 21 }); Fx.kind('reHnWater', { x: X, y: Y - 8, dir: 1, w: 260, h: 46, t0: b.L + 0.03, life: 1.1, seed: 27 }); K.spray('fs', b.L, X, Y + 2, { w: 26, h: 60, n: 40 }); FC({ x: X, y: Y, n: 7, L: 52, wide: 52, out: true, w: 8 }, b.L + 0.06); } else if (f == null) { rake('fr' + i, b, X, Y, { n: 3 }); K.spray('fq' + i, b.L, X + dir * 10, Y + 2, { w: 8, h: 26, lean: 20, n: 18 }); } }); });
    if (id === 'hnReck') K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; rake('re', b, X, Y, { w: 4 }); K.spray('ra', b.L, X + 24, Y + 2, { dir: 1, w: 12, h: 52, lean: 44, n: 34 }); K.spray('rb', b.L, X - 22, Y + 2, { dir: -1, w: 12, h: 48, lean: 42, n: 32, seed: 5 }); FC({ x: X, y: Y - 1, n: 7, L: 58, wide: 48, out: true, w: 9, life: 2 }, b.L + 0.02); K.jolt('rj', b.L, 6, { down: true, len: 0.35 }); });
    if (id === 'hnReckMiss') { const L = a.t0 + 2.22; K.once('ms', L, T => { const p = hnAtU(a.target); K.spray('mz', T, p.x, p.y + 2, { w: 20, h: 40, lean: 20, n: 34 }); FC({ x: p.x + dir * 20, y: p.y, n: 5, L: 44, wide: 34, out: true }, T + 0.03); }); }
    if (id === 'hnLast') bl.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; if (b.def.call != null) { Fx.kind('reHnLit', { x: X, y: Y - 2, n: 6, L: 44, spread: 1.7, hitBehind: v.u, t0: b.L, life: 0.6, seed: 11 + i }); K.brk('lb' + i, b.L, X, Y + 3, 24, { n: 9 }); } else { K.spray('lz', b.L, X, Y + 2, { w: 40, h: 78, n: 60, life: 1.1 }); FC({ x: X, y: Y, n: 9, L: 64, wide: 70, out: true, w: 9.6, life: 2.2 }, b.L + 0.3); } }));
  };
  // the storm in her: when she takes it all in, it runs out along one feather after another until both wings are lit (it used to be a violet sun in front of her)
  const st0 = A.state;
  A.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    if (a && a.actor === v.u && a.id === 'hnLast' && p) { const b = nsLastFin(a), T = View.dispTime(a, t); if (b && T > b.L - 2.4 && T < b.L) p.spark = 1 + 1.4 * clamp((T - b.L + 2.4) / 1.5, 0, 1); }
    if (a && a.actor === v.u && a.id === 'hnDraw' && p) { const T = View.dispTime(a, t) - a.t0; if (T > 1.2 && T < 2.4) p.spark = Math.max(p.spark || 0, 2.4 - Math.abs(T - 1.6) * 1.2); }
  };
  const cd0 = A.cineDark; A.cineDark = function (V, a, t) { const k = cd0 ? cd0.call(this, V, a, t) : 0; if (a && a.id === 'hnMark') return Math.max(k || 0, 0.42 * smooth(clamp((t - a.t0 - 0.3) / 0.35, 0, 1)) * (1 - smooth(clamp((t - a.t0 - 1.6) / 0.4, 0, 1)))); return k; };
  // struck: the neck whips back, her near foreleg comes off the ground, the wings half open to catch her
  A.hurt = (h, p) => ({ neck: p.neck - 0.62, look: p.look - 24, lean: p.lean - 7, bx: (p.bx || 0) - 9, paw: 0.55, crest: 1, tailA: p.tailA + 0.45, mouth: 0.8, wing: p.wing + 16, ruf: 1 });
  A.camTall = 196;
}
