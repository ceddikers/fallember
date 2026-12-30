'use strict';
// The Hunter, the mother of the Duskwings: her body, how she moves, her storm, her effects and sounds.
// docs/plan/done/18-finish-area-1.md section 3, docs/plan/12-story.md section 8. Her moves and kit: js/foes/hunter-moves.js.
//
// The Duskwing's skeleton (js/wyvern.js, approved), with her own build on it, so she reads as the same kind of animal
// and not as a recolour:
//  - far bigger than her flock (drawn 2.15x her build, the Duskwing 1.45x), heavier everywhere: a deep chest, a thick
//    neck that is shorter for its weight, a longer and heavier tail ending in a three-bladed barb;
//  - a crown: four spikes rising over the skull between the two great swept horns, and the far horn snapped off short;
//  - old wings: the membranes torn deep along the trailing edge, holed through, patched grey where they healed, with
//    pale scar lines across them;
//  - the scar: the hero's cut from the shrine runs over her near eye from brow to cheek, and that eye is pale and dead;
//    the far eye is the one that hunts, hot gold, and her head turns so it can see;
//  - storm-dark: slate near-black with a cold blue rim; her one hot colour is gold, in that eye and in her throat.
//    The storm she carries is violet-white lightning and grey rain (effects, not her body).
// She hangs heavier in the air than her flock: slower, deeper wingbeats (HU.beat), and each beat heaves her.
//
// Pose channels: the wyvern's (js/wyvern.js, js/duskwing.js: adv hov lean wing flap fold talon mouth look yaw hyaw
// breath neck tailA tailCurl swipe spread roar bx trail fly), and
//   bk fl     as the party's: carried past the target (bk 1: as far behind it as the strike point is before it), and
//             turned to face the other way (fl > 0.5)
//   crest     0..1 the crown raised and the horns laid back (anger, a call)
//   spark     0..1 lightning crawling over the crown (her storm moves)

const HU = {
  tilt: 0.5, k: 1.95, beat: 0.82, stride: 96,
  pal: {
    hide: [['#030408', '#07090f', '#0c0f18', '#131724', '#1c2232', '#2a3246', '#414c66', '#66728e'], 'body', 3],
    belly: [['#07080c', '#0f1118', '#191c26', '#262a36', '#383c4a', '#525666'], 'body', 3],
    wing: [['#040508', '#080a10', '#0e111a', '#151a26', '#1f2534', '#2c3346'], 'veil', 1],
    old: [['#0a0a0e', '#141419', '#202027', '#2e2d36', '#423f4a'], 'veil', 4],
    bone: [['#06070b', '#0f1118', '#1b1e2a', '#2b3040', '#41475c', '#646c84'], 'bone', 6],
    horn: [['#040406', '#0b0b0f', '#16161c', '#24242c', '#38373f', '#56535c', '#827c86', '#b4aeb4'], 'iron', 6],
    claw: [['#020203', '#08080a', '#121216', '#202026', '#34343c', '#55545e'], 'iron'],
    maw: [['#1a0c04', '#3a1e06', '#6a3a0c', '#a8681a', '#e0a030'], 'fire', 9],
  },
  light: { eye: '#ffc83a', glow: '#ffb030' },
  tooth: PK('#d8d0c4'), clawTip: PK('#a8a4b4'), vein: PK('#05060a'),
  scar: ['#3a2c34', '#6e5a64', '#a8949c'].map(PK), dead: PK('#9aa4aa'), deadD: PK('#5a6268'),
  gold: ['#ffc83a', '#fff0b0'].map(PK), spark: ['#6a58c8', '#a89cff', '#e2deff', '#ffffff'].map(PK),
};
const HU_BASE = Object.assign({}, WYV_BASE, { bk: 0, fl: 0, crest: 0, spark: 0 });
const huPose = o => Object.assign({}, HU_BASE, o);

// ---------------------------------------------------------------- her skeleton
// The Duskwing's (ART.duskwingGC3.joints3), at her size and build: the same links and bends, with a heavier neck, a
// longer tail, longer fingers, and legs that hang lower.
function huJoints(p, mem) {
  const k = HU.k, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * k, y: (q.x * sn + q.y * ct) * k });
  const amt = p.flap * (1 - p.fold), ph = p.beat * HU.beat + (p.fly || 0), bt = wingBeat(ph);
  // (her height in whole art pixels, not whole build units: at her size a build unit is two pixels and more)
  const cy = -Math.round((p.hov + 15 + bt.bob * 6 * amt) * k) / k, la = p.lean * D2R;
  const bx = p.bx || 0, B = (x, y) => ({ x: bx + x * Math.cos(la) - y * Math.sin(la), y: cy + x * Math.sin(la) + y * Math.cos(la) });
  const go = (o, a, L) => ({ x: o.x + Math.cos(a) * L, y: o.y + Math.sin(a) * L });
  const ft = wyvFollow(p, mem);
  const nk = (p.neck || 0) + ft.neck * clamp(1 - Math.max(0, (p.neck || 0) - 0.6) * 2.5, 0, 1), neck = [B(8, -5)];
  for (let i = 0; i < 5; i++) {
    const bend = nk > 0 ? nk * (40 - i * 5) : nk * (28 - i * 13);
    const a = la * (1 - 0.55 * (i + 1) / 5) + (-84 + i * 19 + bend) * D2R - p.look * D2R * 0.5 * (i / 4) + Math.sin(p.beat * 1.7 + i * 0.7) * 0.035 * amt;
    neck.push(go(neck[i], a, 4.3 * (1 + 0.12 * Math.max(0, nk))));
  }
  const hc = neck[5], ha = la * 0.35 - p.look * D2R + 0.12 + Math.max(0, nk) * 0.25;
  const H = (x, y) => ({ x: hc.x + x * Math.cos(ha) - y * Math.sin(ha), y: hc.y + x * Math.sin(ha) + y * Math.cos(ha) });
  const tA = (p.tailA || 0) + ft.tail * ((p.yaw || 0) > 90 ? 0 : 1), tC = p.tailCurl || 0, tail = [B(-9, 3)];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + la * (1 - i * 0.075) - 0.42 + i * 0.055 + tA * (0.33 + i * 0.08) + tC * i * 0.09
      + Math.sin(p.beat * HU.beat * TAU * 0.5 - i * 0.7) * (0.06 + i * 0.03) * (0.5 + amt) + Math.sin(p.beat * 1.1 - i * 0.45) * 0.05 * i + clamp((p.drag || 0) * 0.02, -0.2, 0.34) * (i / 9);
    tail.push(go(tail[i], a, 7 - i * 0.28));
    if (tail[i + 1].y > -2) tail[i + 1].y = -2;
  }
  const sp0 = 1 + 0.3 * (p.spread || 0);
  const mkWing = (sx, dA, far) => {
    const S = B(sx, -8), fo = p.fold, dir = (o, a, L) => ({ x: o.x - Math.cos(a) * L, y: o.y - Math.sin(a) * L });
    const b = far ? wingBeat(ph - 0.05) : bt, flex = clamp(b.flex * amt + ft.flex, 0, 1), lag = b.lag * amt + ft.lag;
    const wa = (lerp(p.wing + (b.a > 0 ? 54 : 40) * b.a * amt, -100 + p.lean, fo) + dA) * D2R;
    const E = dir(S, wa, 16 * (1 - fo * 0.35));
    const fa = wa + lerp(-0.25 + 0.4 * lag - 1.15 * flex, -0.12, fo);
    const W = dir(E, fa, 18 * (1 - fo * 0.45) * (1 - 0.12 * flex));
    const spread = lerp((1 + 0.25 * Math.max(0, lag) - 0.55 * flex) * sp0, 0.1, fo);
    const fl = [37, 34, 28, 21].map(L => L * (1 - fo * 0.5)), f = [0.05, 0.6, 1.15, 1.7].map((d, i) => dir(W, fa - d * spread, fl[i]));
    const kn = f.map((q, i) => { const m = { x: lerp(W.x, q.x, 0.4), y: lerp(W.y, q.y, 0.4) }, L = Math.hypot(q.x - W.x, q.y - W.y) || 1; return { x: m.x + (q.y - W.y) / L * 1.4, y: m.y - (q.x - W.x) / L * 1.4 }; });
    return { S, E, W, f, kn, fa, spread, root: B(-7, 3), flank: B(0, 1) };
  };
  const wingN = mkWing(1, 0, false), wingF = mkWing(-1, 10, true);
  const tN = clamp(p.talon + (p.swipe || 0) * 0.6, 0, 1), tF = clamp(p.talon - (p.swipe || 0) * 0.6, 0, 1);
  const tr = clamp((p.trail || 0) + clamp((p.drag || 0) * 0.03, 0, 0.4), 0, 1);
  const hangN = { x: lerp(1, -16, tr), y: cy + lerp(20, 10, tr) }, hangF = { x: lerp(-2, -18, tr), y: cy + lerp(19, 9, tr) };
  const foot = { x: bx + lerp(hangN.x, 27, tN), y: lerp(hangN.y, cy + 11, tN) }, footF = { x: bx + lerp(hangF.x, 24, tF), y: lerp(hangF.y, cy + 12, tF) };
  return { T, B, H, neck, tail, wingN, wingF, foot, footF, hipN: B(-3, 6), hipF: B(-5, 5), cy, tA };
}

// ---------------------------------------------------------------- her body
function huDraw(p, st, o = {}) {
  const S = 2.07, J = huJoints(p, st), { T, B, H } = J, k = HU.k;
  if (st) st.huTip = T(J.tail[J.tail.length - 1]);          // (where the tail's tip is really drawn: the swing carries it a little behind its keys)
  const top = Math.round(J.cy * k);
  const K = scStart(st, HU, [-178, top - 178, 178, Math.min(24, top + 176)], Math.floor((p.beat || 0) * 24), p.yaw || 0);
  const M = scM(), P = scPoint(T, HU.tilt), PH = scHead(T, HU.tilt, H(0, 0), p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
  const tips = [], edges = [], veins = [], scars = [], holes = [];
  const mid = (a, b, t = 0.5) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

  // ---- a wing: panel by panel, torn deep along the trailing edge; one panel healed grey (old), scars across it
  const wing = (W, d, far) => {
    const seed = far ? 40 : 10, D = q => d - q * 1.5;
    const torn = (a, b, n, s, deep) => {
      const out = [];
      for (let q = 1; q < n; q++) {
        const t = q / n, m = mid(a, b, t), h = hash2(q, s, 3);
        const pull = Math.sin(Math.PI * t) * 0.2 + (q % 2 ? (h < 0.5 ? 0.16 : 0.07) : 0) + (deep === q ? 0.34 : 0);
        out.push(mid(m, W.W, pull));
      }
      return out;
    };
    const panels = [[W.f[0], W.f[1]], [W.f[1], W.f[2]], [W.f[2], W.f[3]]];
    panels.forEach(([a, b], i) => {
      const rim = torn(a, b, 5, seed + i, i === 1 ? 2 : i === 2 && !far ? 3 : 0);
      const mat = (far ? i === 2 : i === 0) ? 'old' : 'wing';
      M.poly([W.W, a, ...rim, b].map((q, j) => P(q, D(0.4 + i * 0.3) + (j ? -0.6 : 0.8))), mat, { b: [0.08, -0.04, ...rim.map((_, j) => (j % 2 ? 0.02 : -0.07)), -0.04], edge: 0.02 });
      edges.push([[a, ...rim, b], d - 0.6]);
      veins.push([W.W, mid(a, b, 0.5), d]);
      // the scars across it: old tears that healed, from near the bone out toward the edge
      if (i !== 1 || far) scars.push([mid(W.W, a, 0.35 + 0.1 * i), mid(W.W, rim[1], 0.8), d + 0.4]);
      // holes right through it, in the outer panels (clear of the body)
      if (i === 0 || (i === 1 && far)) holes.push({ q: mid(mid(W.W, a, 0.62), mid(W.W, b, 0.62), 0.5), r: far ? 2 : 2.6, d: D(0.4 + i * 0.3) });
    });
    const rim = torn(W.f[3], W.root, 6, seed + 7, 3);
    M.poly([W.S, W.E, W.W, W.f[3], ...rim, W.root, W.flank].map((q, j) => P(q, D(1.4) + (j < 3 ? 0.8 : -0.4))), 'wing', { b: [0.06, 0.1, 0.06, -0.04, ...rim.map((_, j) => (j % 2 ? 0 : -0.08)), -0.02, 0.02], edge: 0.02 });
    edges.push([[W.f[3], ...rim, W.root], d - 1.8]);
    veins.push([W.E, mid(W.f[3], W.root, 0.4), d - 1]);
    scars.push([mid(W.E, W.f[3], 0.3), mid(W.f[3], W.root, 0.55), d - 0.6]);
    M.mass(P(W.S, d + 1), P(W.E, d + 1.5), 2.7 * S, 2 * S, 'bone'); M.mass(P(W.E, d + 1.5), P(W.W, d + 1), 2 * S, 1.45 * S, 'bone');
    W.f.forEach((q, i) => { M.mass(P(W.W, d + 1), P(W.kn[i], d + 0.6), 1.15 * S, 0.85 * S, 'bone'); M.mass(P(W.kn[i], d + 0.6), P(q, d), 0.85 * S, 0.45 * S, 'bone'); });
    tips.push(M.horn(P(W.W, d + 1.6), M.norm({ x: -Math.cos(W.fa) * 0.5 - 0.5, y: 0, u: 0.7 }), M.norm({ x: -1, y: 0, u: -0.4 }), 5 * S, 1 * S, 'claw', 3, 1.4));
  };
  wing(J.wingF, -15, true);

  // ---- the tail, heavier, its spines, and the three-bladed barb at its end
  const tl = J.tail, tw = q => (3.4 - q * 0.3) * S, tdz = -2;
  for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], tdz + i * 0.1), P(tl[i + 1], tdz + i * 0.1), tw(i), tw(i + 1), 'hide');
  const te = tl[tl.length - 1], tb = tl[tl.length - 2], ta = Math.atan2(te.y - tb.y, te.x - tb.x);
  const blade = (side, len, w) => {
    const n = { x: Math.cos(ta + side * 1.9), y: Math.sin(ta + side * 1.9) }, f = { x: Math.cos(ta), y: Math.sin(ta) };
    M.poly([te, { x: te.x + n.x * w, y: te.y + n.y * w }, { x: te.x + f.x * len + n.x * 1.5, y: te.y + f.y * len + n.y * 1.5 }, { x: te.x + f.x * 4.5, y: te.y + f.y * 4.5 }].map(q => P(q, tdz + 1)), 'horn', { b: 0.05, edge: 0.04 });
  };
  blade(1, 8, 5); blade(-1, 8, 5);
  tips.push(M.horn(P(te, tdz + 1), M.norm({ x: -Math.cos(ta), y: 0, u: -Math.sin(ta) }), M.norm({ x: -Math.cos(ta), y: 0, u: -Math.sin(ta) - 0.3 }), 9 * S * 0.5, 1.1 * S, 'horn', 3, 1.4));

  // ---- the far hind leg
  const leg = (hip, foot, d) => {
    const m = mid(hip, foot), L = Math.hypot(foot.x - hip.x, foot.y - hip.y) || 1, bend = Math.max(1.5, 6.5 - L * 0.25);
    const knee = { x: m.x + (foot.y - hip.y) / L * bend, y: m.y - (foot.x - hip.x) / L * bend };
    const hock = { x: lerp(knee.x, foot.x, 0.55) - 2.4, y: lerp(knee.y, foot.y, 0.55) };
    M.mass(P(hip, d), P(knee, d), 3.4 * S, 2.4 * S, 'hide'); M.mass(P(knee, d), P(hock, d), 2.1 * S, 1.4 * S, 'hide'); M.mass(P(hock, d), P(foot, d), 1.4 * S, 1.1 * S, 'bone');
    const fw = dir(P(hock, d), P(foot, d)), curl = 1 - p.talon * 0.7;
    for (let i = 0; i < 3; i++) tips.push(M.horn(P(foot, d + (i - 1) * 1.4), M.norm({ x: fw.x * 0.6 - 0.5, y: (i - 1) * 0.4, u: -0.3 - 0.4 * curl }), M.norm({ x: 0, y: 0, u: -1 }), (4.8 + (i === 1 ? 1.6 : 0)) * S, 0.85 * S, 'claw', 3, 1.5));
  };
  leg(J.hipF, J.footF, -4);

  // ---- the body: a deep chest, the belly ridged and paler; the heavy neck
  const br = 1 + 0.05 * (p.breath || 0);
  M.mass(P(B(-7, 2)), P(B(6, -3)), 5 * S, 6.9 * S * br, 'hide');
  M.mass(P(B(-3, 4.5), 2.5), P(B(6, 0.5), 3), 3.8 * S, 4.9 * S * br, 'belly');
  const nk = J.neck;
  for (let i = 0; i < 5; i++) { M.mass(P(nk[i]), P(nk[i + 1]), (4.2 - i * 0.36) * S, (3.86 - i * 0.36) * S, 'hide'); M.mass(P(nk[i], 1.8), P(nk[i + 1], 1.6), (2.8 - i * 0.26) * S, (2.54 - i * 0.26) * S, 'belly'); }

  // ---- the head: a heavier wedge than her flock's, the jaw dropping open on the gold in her throat
  const op = Math.max(0.12, p.mouth), ja = op * (0.55 + 0.2 * (p.roar || 0));
  M.mass(PH(H(-2.4, -0.4)), PH(H(3, -0.7)), 3.8 * S, 3.2 * S, 'hide');
  M.mass(PH(H(3, -0.7)), PH(H(11.5, 0.5)), 2.7 * S, 1.35 * S, 'hide');
  M.mass(PH(H(0.5, -2.8), 0.7), PH(H(5.5, -2.1), 0.7), 1.6 * S, 1.05 * S, 'bone');                // the heavy brow
  const jaw = q => H(0.5 + Math.cos(ja) * 10.5 * q, 1.8 + Math.sin(ja) * 10.5 * q);
  M.mass(PH(jaw(0)), PH(jaw(1)), 1.95 * S, 0.9 * S, 'hide');
  if (op > 0.2) M.poly([H(2, 1.3), H(11, 1.3), jaw(0.95), jaw(0.2)].map(q => PH(q, -0.5)), 'maw', { self: true, b: [0.9, 0.5, 0.5, 0.9] });
  // the crown: the two great horns swept back (the far one snapped off short, long ago), and four spikes rising
  // over the skull between them; crest lifts it all
  const cr = p.crest || 0, hornA = (30 + p.look * 0.3 - p.lean * 0.3 + cr * 14) * D2R;
  for (const [q, len, w, dd] of [[0, 9, 2.1, -1.3], [1, 21, 1.9, 1.3]]) {
    const r = PH(H(-1.6 + q * 1.2, -2.8), dd), a = hornA + q * 0.16;
    const e = M.horn(r, M.norm({ x: Math.cos(a), y: 0, u: Math.sin(a) }), M.norm({ x: 1, y: 0, u: -0.3 }), len * S, w * S, 'horn', q ? 4 : 2, 1.4);
    if (q) tips.push(e);
  }
  for (let i = 0; i < 4; i++) {
    const a = (84 - i * 12 + cr * 14 + p.look * 0.2) * D2R, len = [6, 9.5, 8.5, 6][i];
    tips.push(M.horn(PH(H(-3.2 + i * 1.7, -3.3 + Math.abs(i - 1.5) * 0.3), 0.2), M.norm({ x: Math.cos(a), y: 0, u: Math.sin(a) }), M.norm({ x: 0.8, y: 0, u: 0.2 }), len * S, 1.05 * S, 'horn', 2, 1.3));
  }
  for (let i = 0; i < 3; i++) M.horn(PH(H(-2.8 + i * 1.7, 0.8 + i * 0.25), 2.6), M.norm({ x: 0.9, y: 0.2, u: -0.2 - i * 0.1 }), M.norm({ x: 1, y: 0, u: -0.3 }), (4.6 - i * 0.7) * S, 0.8 * S, 'horn', 2, 1.3);

  // ---- spines down the neck and the back to the tail
  for (let i = 1; i < 5; i++) M.horn(P(nk[i], -0.4), M.norm({ x: 0.75, y: 0, u: 0.6 }), M.norm({ x: 1, y: 0, u: -0.2 }), (6 - i * 0.4) * S, 1 * S, 'horn', 2, 1.3);
  for (let i = 0; i < 5; i++) M.horn(P(B(4.5 - i * 2.8, -6.8 + i * 0.6), -0.4), M.norm({ x: 0.7, y: 0, u: 0.7 }), M.norm({ x: 1, y: 0, u: 0 }), (6.5 - i * 0.5) * S, 1.1 * S, 'horn', 2, 1.3);
  for (let i = 1; i < 8; i++) M.horn(P(tl[i], tdz + 0.6), M.norm({ x: 0.6, y: 0, u: 0.8 }), M.norm({ x: 1, y: 0, u: 0 }), (4.4 - i * 0.42) * S, 0.85 * S, 'horn', 2, 1.3);

  // ---- the near leg and the near wing, over it all
  leg(J.hipN, J.foot, 4);
  wing(J.wingN, 15, false);
  M.flush();

  // ---- after the flush: holes through the membranes, the scars, the eyes, the teeth, the veins
  const K0 = K.m.wing, K1 = K.m.old;
  for (const h of holes) {
    const c = M.Q(P(h.q, h.d)), R = h.r;
    for (let y = -R; y <= R; y++) for (let x = -Math.ceil(R * 1.4); x <= Math.ceil(R * 1.4); x++) {
      if ((x / (R * 1.4)) ** 2 + (y / R) ** 2 > 1) continue;
      const X = Math.floor(c.x - PR.ox) + x, Y = Math.floor(c.y - PR.oy) + y;
      if (X < 1 || Y < 1 || X >= PR.w - 1 || Y >= PR.h - 1) continue;
      const i = Y * PR.SW + X;
      if ((GC.SC.m[i] === K0 || GC.SC.m[i] === K1) && Math.abs(GC.SC.z[i] - c.z) < 4) PR.col[i] = 0;
    }
  }
  for (const [a, b, d] of veins) M.line(P(a, d), P(b, d), HU.vein, 1.6, true);
  for (const [a, b, d] of scars) M.line(P(a, d), P(b, d), HU.scar[1], 1.6, true);
  // the eyes: the near one under the scar, pale and dead; the far one gold (its light shows even when the skull hides it)
  // (depths in art pixels: her skull is about 8 across)
  const eN = PH(H(3.2, -1.5), 6.6), eF = PH(H(3.6, -1.6), -6.6), hy = p.hyaw || 0;
  for (const [dx, du, c] of [[0, 0, HU.dead], [1, 0, HU.dead], [0, -1, HU.deadD], [1, -1, HU.deadD], [-1, 0, HU.deadD]]) M.dot({ ...eN, x: eN.x + dx, u: eN.u + du }, o.whole ? HU.gold[c === HU.dead ? 1 : 0] : c, 4);          // (whole: both eyes good, before the hero's cut: js/hugeone.js)
  if (o.whole) M.glow(eN, 6, 0.4, HU.light.glow);
  else {
    M.line(PH(H(1.2, -4.4), 7.2), PH(H(5.6, 2.0), 6.4), HU.scar[2], 3, true);
    M.line(PH(H(1.8, -4.4), 7.0), PH(H(6.2, 1.8), 6.2), HU.scar[0], 3, true);
  }
  // the gold eye shows round the skull as her head turns (hyaw), and its light always does
  const hot = o.angry || (p.roar || 0) > 0.4 ? 1 : 0, gold = M.dot(eF, HU.gold[hot], 2.4 + Math.max(0, Math.abs(hy) - 12) * 0.35);
  if (gold) M.dot({ ...eF, x: eF.x - 1 }, HU.gold[0], 2.4 + Math.max(0, Math.abs(hy) - 12) * 0.35);
  M.glow(eF, gold ? 5 : 4, (gold ? 0.42 : 0.3) + 0.2 * (p.roar || 0), HU.light.glow);
  for (let i = 0; i < 5; i++) { M.dot(PH(H(3.5 + i * 1.8, 1.6), 3), HU.tooth); if (i < 4) M.dot(PH(jaw(0.3 + i * 0.17), 3), HU.tooth); }
  for (const q of tips) M.dot(q, HU.clawTip, 2);
  if (op > 0.2) M.glow(PH(H(6, 1.8), 1), 8 + 6 * (p.roar || 0), 0.1 + 0.12 * op + 0.22 * (p.roar || 0), HU.light.glow);
  // lightning crawling over the crown: short forks hopping from spike to spike, a new path every few frames
  if ((p.spark || 0) > 0.05) {
    const f = Math.floor(GC.MO.tick * 1.5), n = Math.round(2 + 4 * p.spark);
    for (let i = 0; i < n; i++) {
      if (hash2(f, i, 71) > 0.35 + 0.6 * p.spark) continue;
      let q = PH(H(-3.5 + hash2(f, i, 72) * 7, -4 - hash2(f, i, 73) * 4), 0.5);
      for (let s = 0; s < 3; s++) {
        const nq = { x: q.x + (hash2(f, i * 5 + s, 74) - 0.5) * 6, y: q.y, u: q.u + 2 + hash2(f, i * 5 + s, 75) * 3 };
        M.line(q, nq, HU.spark[s === 0 ? 3 : s === 1 ? 2 : 1], 6);
        q = nq;
      }
    }
    M.glow(PH(H(0, -5), 0.5), 10, 0.18 * p.spark, '#a89cff');
  }
  const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
  if (o.smear) huTrail(o.smear, p);
  sprKeep(st, true, tint, '#b8c8ff');
}

// ---------------------------------------------------------------- her talons' trails
// As the Duskwing's (wyvTrail): three thin lines, the paths of the three claw tips of the striking foot, bright where
// they are now and fading behind. Hers are storm-pale, not violet.
const HU_TRAIL = ['#2e3448', '#5a6888', '#a8b8d8', '#eef2ff'].map(PK);
function huEdge(p) {
  const J = huJoints(p), f = (p.swipe || 0) < -0.2 ? J.footF : J.foot, h = (p.swipe || 0) < -0.2 ? J.hipF : J.hipN;
  return [J.T(h), J.T({ x: f.x + 4, y: f.y + 2 })];
}
function huTrail(sm, p) {
  if ((p.yaw || 0) > 90 || (p.neck || 0) > 0.6) return;
  const N = 16, s0 = Math.max(0.2, clamp(sm.tail, 0, 1));
  if (s0 > 0.95) return;
  const tips = [];
  for (let i = 0; i <= N; i++) { const s = s0 + (1 - s0) * i / N, e = huEdge(poseMix(sm.from, p, s)); tips.push({ s, a: e[0], b: e[1] }); }
  const yc = Math.cos((p.yaw || 0) * D2R), ys = Math.sin((p.yaw || 0) * D2R), Y = q => ({ x: q.x * yc, y: q.y - q.x * ys * HU.tilt });
  for (const q of tips) { q.a = Y(q.a); q.b = Y(q.b); }
  prPart();
  for (let i = 1; i < tips.length; i++) {
    const A = tips[i - 1], Bq = tips[i], kk = (Bq.s - s0) / (1 - s0), col = HU_TRAIL[Math.min(3, Math.floor(kk * 4))];
    const L = Math.hypot(Bq.b.x - Bq.a.x, Bq.b.y - Bq.a.y) || 1, nx = -(Bq.b.y - Bq.a.y) / L, ny = (Bq.b.x - Bq.a.x) / L;
    for (const o of [-3, 0, 3]) prLine({ x: A.b.x + nx * o, y: A.b.y + ny * o }, { x: Bq.b.x + nx * o, y: Bq.b.y + ny * o }, col);
  }
}

// ---------------------------------------------------------------- her poses
// Heights: her feet are (hov + 4) x 2.15 art pixels off the floor with the legs thrown forward (talon 1), so a rake
// meets the party's chests at hov 9-10 and a landing on someone's shoulders at hov 11-16. The forward reach of a
// thrown foot is (bx + 27) x 2.15 (talon 1) from where she is.
const HU_POSES = {
  idle: huPose({ yaw: 26, hov: 22, wing: 36 }),
  home: huPose({ yaw: 26, hov: 22, wing: 36 }),
  // up in her storm, off the top of the stage (before she drops in, and while she carries someone off)
  huAway: huPose({ adv: 0.1, hov: 440, lean: -12, wing: 56, flap: 1, neck: -0.2, tailA: -0.3 }),
  huAwayR: huPose({ adv: -0.5, hov: 440, lean: 44, wing: -36, flap: 0, fold: 0.6, mouth: 0.6, neck: 0.8, tailA: 0.2, trail: 1 }),
  huAwayC: huPose({ adv: 1, hov: 400, lean: -16, wing: 60, flap: 1, talon: 0.75, neck: -0.4, look: -20, tailA: -0.2, bx: -23 }),
  // ---- crossing the floor: a heavy spring, low hard rowing, the brake with her wings thrown wide
  huLaunch: huPose({ adv: 0.03, hov: 15, lean: 18, wing: 72, flap: 0.3, neck: -0.6, tailA: 0.5, talon: 0.2, yaw: 10, crest: 0.3 }),
  huGlide: huPose({ adv: 0.7, hov: 21, lean: 24, wing: 30, flap: 1, neck: 0.4, tailA: -0.1, trail: 1, spread: 0.2 }),
  huFlare: huPose({ adv: 0.97, hov: 22, lean: -32, wing: 10, flap: 0, spread: 1, talon: 0.4, neck: -0.5, mouth: 0.5, tailA: 0.35, bx: 4, yaw: 12, crest: 0.5 }),
  huBack: huPose({ adv: 0.5, hov: 32, lean: -22, wing: 46, flap: 1, neck: -0.3, tailA: 0.15, talon: 0.2, look: -10 }),
  // ---- Out of the Storm: stooping out of the top right of the stage, folded, and down on them feet first
  huHigh: huPose({ adv: 0.42, hov: 210, lean: 48, wing: -38, flap: 0, fold: 0.6, mouth: 0.6, neck: 0.8, tailA: 0.2, trail: 1 }),
  huStoop: huPose({ adv: 0.74, hov: 118, lean: 50, wing: -40, flap: 0, fold: 0.58, mouth: 0.8, neck: 0.85, tailA: 0.25, trail: 1, crest: 0.6 }),
  huStoop2: huPose({ adv: 1, hov: 24, lean: 40, wing: -30, flap: 0, fold: 0.5, talon: 0.6, mouth: 1, neck: 0.7, tailA: 0.3, trail: 0.4, bx: -10, crest: 0.8 }),
  huSlam: huPose({ adv: 1, hov: 11, lean: 4, wing: 112, flap: 0, spread: 1, talon: 1, mouth: 1, roar: 1, neck: 0.1, look: -12, tailA: 0.95, bx: -15, crest: 1 }),
  huSlamF: huPose({ adv: 1, hov: 15, lean: -14, wing: -12, flap: 0, spread: 0.8, talon: 0.75, mouth: 0.8, roar: 0.6, neck: -0.4, look: -22, tailA: 0.5, bx: -11, crest: 0.6 }),
  huHeave: huPose({ adv: 0.9, hov: 35, lean: -26, wing: 104, flap: 0, spread: 0.9, talon: 0.3, mouth: 0.4, neck: -0.6, look: -16, tailA: 0.3, bx: -6 }),
  // ---- Talon Rake: reared at the top of the brake, the near leg cocked; down on them; off the rebound the far
  // foot; a downstroke throws her up with both legs drawn up; both feet together, a clutch that rips back
  huRkBack: huPose({ adv: 0.98, hov: 24, lean: -44, wing: 116, flap: 0, spread: 0.9, talon: 0.2, swipe: 0.3, mouth: 1, roar: 0.7, neck: -1.0, look: -16, tailA: 0.45, tailCurl: 0.3, bx: -3, yaw: 14, crest: 0.8 }),
  huRkTop: huPose({ adv: 0.99, hov: 27, lean: -46, wing: 108, flap: 0, spread: 1, talon: 0.5, swipe: 0.35, mouth: 1, roar: 0.5, neck: -1.1, look: -26, tailA: 0.5, tailCurl: 0.3, bx: -6, yaw: 6, crest: 0.8 }),
  huRk1: huPose({ adv: 1, hov: 10, lean: -18, wing: 82, flap: 0, spread: 0.9, talon: 0.5, swipe: 0.5, mouth: 0.8, neck: -0.9, look: -32, tailA: 0.7, tailCurl: -0.1, bx: 16 }),
  huRk1F: huPose({ adv: 1, hov: 13, lean: -6, wing: 8, flap: 0, spread: 1, talon: 0.4, swipe: 0.5, mouth: 0.5, neck: -0.75, look: -24, tailA: 0.85, tailCurl: -0.2, bx: 6 }),
  huRk2G: huPose({ adv: 1, hov: 16, lean: -24, wing: 40, flap: 0, spread: 0.9, talon: 0.4, swipe: -0.5, mouth: 0.8, neck: -0.8, look: -26, tailA: 0.7, bx: 4 }),
  huRk2: huPose({ adv: 1, hov: 10.5, lean: -22, wing: 70, flap: 0, spread: 0.7, talon: 0.5, swipe: -0.4, mouth: 0.7, neck: -1.0, look: -32, tailA: 0.6, bx: 17 }),
  huRk2F: huPose({ adv: 1, hov: 13, lean: -4, wing: 4, flap: 0, spread: 0.9, talon: 0.45, swipe: -0.6, mouth: 0.3, neck: -0.6, look: -22, tailA: 0.85, tailCurl: -0.25, bx: 9 }),
  huClBack: huPose({ adv: 0.99, hov: 29, lean: -40, wing: 120, flap: 0, spread: 1, talon: 0.1, mouth: 1, roar: 0.9, neck: -1.15, look: -20, tailA: 0.4, tailCurl: 0.4, bx: -2, yaw: 10, crest: 1 }),
  huClTop: huPose({ adv: 0.99, hov: 30, lean: -36, wing: 112, flap: 0, spread: 1, talon: 0.3, mouth: 1, roar: 0.8, neck: -1.2, look: -26, tailA: 0.45, tailCurl: 0.45, bx: -5, yaw: 6, crest: 1 }),
  huClutch: huPose({ adv: 1, hov: 9.5, lean: -8, wing: 96, flap: 0, spread: 1, talon: 1, mouth: 1, roar: 1, neck: -0.4, look: -30, tailA: 0.9, bx: 16, crest: 1 }),
  huClutchF: huPose({ adv: 1, hov: 18, lean: -28, wing: -8, flap: 0, spread: 0.8, talon: 0.6, mouth: 0.6, neck: -0.8, look: -18, tailA: 0.7, tailCurl: -0.2, bx: 2 }),
  // ---- Tail Lash: she turns her back on them in the air, the tail coiled high over her like a raised whip, and
  // looks back over her shoulder with the gold eye; the tail sweeps low along the floor through them; carried on
  // round behind her, it whips back up through them
  huLsTurn: huPose({ adv: 0.97, hov: 21, lean: -10, wing: 90, flap: 0, spread: 0.8, talon: 0.2, mouth: 0.5, neck: -0.4, look: -10, tailA: 1.1, tailCurl: 0.4, yaw: 110, bx: 8 }),
  huLsCoil: huPose({ adv: 0.97, hov: 24, lean: -20, wing: 40, flap: 0, spread: 0.8, talon: 0.25, mouth: 0.8, neck: -0.6, look: -18, tailA: 1.6, tailCurl: 0.85, yaw: 172, hyaw: -30, bx: 8, crest: 0.7 }),
  huLsCoil2: huPose({ adv: 0.97, hov: 25, lean: -22, wing: 48, flap: 0, spread: 0.85, talon: 0.25, mouth: 0.9, neck: -0.65, look: -20, tailA: 1.66, tailCurl: 0.9, yaw: 174, hyaw: -30, bx: 7, crest: 0.8 }),
  huLsSweep: huPose({ adv: 1, hov: 18, lean: 18, wing: 96, flap: 0, spread: 0.7, talon: 0.3, mouth: 0.8, neck: -0.5, look: -18, tailA: -0.7, tailCurl: -0.25, yaw: 180, hyaw: -24, bx: 14 }),
  huLsSweepF: huPose({ adv: 1, hov: 17, lean: 24, wing: 34, flap: 0, spread: 0.5, talon: 0.3, mouth: 0.6, neck: -0.4, look: -14, tailA: -0.95, tailCurl: -0.4, yaw: 196, hyaw: -20, bx: 12 }),
  huLsCock: huPose({ adv: 1, hov: 16, lean: 26, wing: 100, flap: 0, spread: 0.6, talon: 0.3, mouth: 0.8, neck: -0.5, look: -16, tailA: -1.05, tailCurl: -0.6, yaw: 204, hyaw: -20, bx: 11 }),
  huLsUp: huPose({ adv: 1, hov: 19, lean: -6, wing: 20, flap: 0, spread: 0.8, talon: 0.3, mouth: 1, roar: 0.6, neck: -0.6, look: -22, tailA: 0.5, tailCurl: 0.3, yaw: 180, hyaw: -26, bx: 13, crest: 0.8 }),
  huLsUpF: huPose({ adv: 1, hov: 22, lean: -14, wing: 70, flap: 0, spread: 0.7, talon: 0.25, mouth: 0.6, neck: -0.5, look: -18, tailA: 1.0, tailCurl: 0.5, yaw: 168, hyaw: -20, bx: 11 }),
  huLsTurnBack: huPose({ adv: 0.95, hov: 26, lean: -18, wing: 60, flap: 0.5, spread: 0.6, talon: 0.2, mouth: 0.3, neck: -0.3, look: -10, tailA: 0.4, yaw: 70, bx: 5 }),
  // ---- Wing Buffet: rising tall where she hangs, the wings lifted as high as they will go and spread to their
  // widest (her biggest outline), the tail low, the crown up; then one great downstroke, the wings thrown down and
  // forward, her body heaved up by it
  huBfRise: huPose({ hov: 27, lean: -26, wing: 86, flap: 0, spread: 0.7, neck: -0.6, look: -12, tailA: -0.2, talon: 0.2, yaw: 12, crest: 0.6 }),
  huBfHigh: huPose({ hov: 34, lean: -40, wing: 128, flap: 0, spread: 1, neck: -1.0, look: -20, mouth: 0.9, roar: 0.6, tailA: -0.45, tailCurl: 0.3, talon: 0.3, yaw: 6, crest: 1, bx: -3 }),
  huBfHigh2: huPose({ hov: 35, lean: -42, wing: 132, flap: 0, spread: 1, neck: -1.05, look: -22, mouth: 1, roar: 0.8, tailA: -0.5, tailCurl: 0.35, talon: 0.3, yaw: 4, crest: 1, bx: -4 }),
  // (v0.89.1, plan 43) she hung with her wings up for half a second: she sinks under them first, drawn back like a bow
  huBfCoil: huPose({ hov: 27, lean: -49, wing: 141, flap: 0, spread: 1, neck: -1.35, look: -30, mouth: 0.6, roar: 0.3, tailA: -0.75, tailCurl: 0.6, talon: 0.1, yaw: 2, crest: 1, bx: -9 }),
  huBfDown: huPose({ hov: 40, lean: 6, wing: -52, flap: 0, spread: 1, neck: 0.3, look: -6, mouth: 1, roar: 1, tailA: 0.6, talon: 0.6, yaw: 4, crest: 1, bx: 4 }),
  huBfDownF: huPose({ hov: 43, lean: 10, wing: -60, flap: 0, spread: 0.9, neck: 0.35, look: -4, mouth: 0.9, roar: 0.8, tailA: 0.75, talon: 0.5, yaw: 4, crest: 0.9, bx: 5 }),
  huBfDownF2: huPose({ hov: 48, lean: 17, wing: -74, flap: 0, spread: 0.85, neck: 0.5, look: -2, mouth: 0.9, roar: 0.6, tailA: 1.0, talon: 0.5, yaw: 5, crest: 0.85, bx: 5 }),
  huBfHold: huPose({ hov: 41, lean: 3, wing: -40, flap: 0, spread: 0.75, neck: 0.05, look: -12, mouth: 0.6, roar: 0.4, tailA: 0.55, talon: 0.45, yaw: 6, crest: 0.8, bx: 4 }),
  huBfSettle: huPose({ hov: 26, lean: -10, wing: 50, flap: 0.6, spread: 0.4, neck: -0.2, look: -10, tailA: 0.3, yaw: 18 }),
  // ---- Snatch: up over the party, hanging over the one at the back with her feet open (the shape that takes
  // them), dropping onto their shoulders with the wings thrown up; and away, hauling them up on heavy beats
  huSnHigh: huPose({ adv: 0.55, hov: 70, lean: 10, wing: 60, flap: 1, neck: 0.2, tailA: -0.2, trail: 0.6, talon: 0.2 }),
  huSnOver: huPose({ adv: 1, hov: 42, lean: -24, wing: 104, flap: 0, spread: 1, talon: 0.7, mouth: 0.8, neck: -0.7, look: -40, tailA: 0.3, bx: -23, yaw: 8, crest: 0.6 }),
  huSnHang: huPose({ adv: 1, hov: 37, lean: -28, wing: 116, flap: 0, spread: 1, talon: 0.85, mouth: 1, neck: -0.8, look: -44, tailA: 0.35, bx: -23, yaw: 6, crest: 0.8 }),
  huSnGrab: huPose({ adv: 1, hov: 17, lean: -6, wing: 112, flap: 0, spread: 1, talon: 1, mouth: 1, roar: 0.8, neck: -0.5, look: -40, tailA: 0.8, bx: -24, crest: 1 }),
  huSnGrabF: huPose({ adv: 1, hov: 22, lean: -14, wing: -10, flap: 0, spread: 0.9, talon: 1, mouth: 0.8, neck: -0.6, look: -30, tailA: 0.6, bx: -24, crest: 0.8 }),
  huSnLift: huPose({ adv: 1, hov: 72, lean: -18, wing: 110, flap: 0, spread: 1, talon: 1, mouth: 0.6, neck: -0.5, look: -20, tailA: 0.2, bx: -23 }),
  huSnLift2: huPose({ adv: 0.95, hov: 170, lean: -14, wing: -20, flap: 0, spread: 0.9, talon: 1, mouth: 0.6, neck: -0.4, look: -16, tailA: -0.2, bx: -23 }),
  // (blocked in time: her claws knocked aside up and back, and she wheels away)
  huSnKnock: huPose({ adv: 1, hov: 27, lean: -40, wing: 96, flap: 0, spread: 1, talon: 0.3, swipe: 0.5, mouth: 1, roar: 0.6, neck: -1.0, look: -10, tailA: 0.9, tailCurl: 0.4, bx: -30, yaw: 20 }),
  // ---- Let Fall: down out of the sky with them hanging from her feet, a hold over their place, and she lets go
  huLtDown: huPose({ adv: 1, hov: 84, lean: -16, wing: 96, flap: 0.4, spread: 0.9, talon: 0.75, neck: -0.5, look: -30, tailA: 0.1, bx: -23 }),
  huLtHold: huPose({ adv: 1, hov: 72, lean: -20, wing: 60, flap: 1, spread: 0.8, talon: 0.75, mouth: 0.4, neck: -0.6, look: -34, tailA: 0.2, bx: -23 }),
  huLtOpen: huPose({ adv: 1, hov: 76, lean: -26, wing: 110, flap: 0, spread: 1, talon: 0.1, mouth: 1, roar: 0.6, neck: -0.8, look: -40, tailA: 0.4, bx: -23, crest: 0.8 }),
  huLtWatch: huPose({ adv: 1, hov: 64, lean: -10, wing: 30, flap: 1, spread: 0.6, talon: 0.2, mouth: 0.5, neck: -0.2, look: -36, tailA: 0.2, bx: -20 }),
  // ---- Storm Call: reared at home, wings right up and back, jaws wide, lightning crawling over her crown; the
  // downstroke slams the wings down and throws the head forward (the bolt comes with it); and up again
  huStRear: huPose({ hov: 26, lean: -44, wing: 118, flap: 0, spread: 0.9, talon: 0.15, mouth: 1, roar: 0.8, neck: -1.0, look: -18, tailA: 0.45, tailCurl: 0.3, bx: -4, yaw: 16, crest: 1, spark: 0.8 }),
  huStRear1: huPose({ hov: 28, lean: -46, wing: 122, flap: 0, spread: 1, talon: 0.15, mouth: 1, roar: 0.9, neck: -1.05, look: -20, tailA: 0.5, tailCurl: 0.32, bx: -5, yaw: 15, crest: 1, spark: 1 }),
  huStRear2: huPose({ hov: 29, lean: -40, wing: 110, flap: 0, spread: 1, talon: 0.2, mouth: 0.9, roar: 0.7, neck: -1.05, look: -20, tailA: 0.5, tailCurl: 0.35, bx: -5, yaw: 14, crest: 1, spark: 1 }),
  huStRear3: huPose({ hov: 26, lean: -30, wing: 86, flap: 0, spread: 0.9, talon: 0.2, mouth: 0.9, roar: 0.6, neck: -0.9, look: -16, tailA: 0.55, bx: -2, yaw: 14, crest: 1, spark: 1 }),
  huStCall: huPose({ hov: 22, lean: -6, wing: 2, flap: 0, spread: 1, talon: 0.3, mouth: 1, roar: 1, neck: -0.15, look: -6, tailA: 0.85, tailCurl: -0.1, bx: 7, yaw: 18, crest: 1, spark: 0.5 }),
  huStCall2: huPose({ hov: 21, lean: -2, wing: -6, flap: 0, spread: 1, talon: 0.3, mouth: 1, roar: 1, neck: 0, look: -4, tailA: 0.9, tailCurl: -0.15, bx: 9, yaw: 18, crest: 1, spark: 0.6 }),
  huStCallF: huPose({ hov: 22, lean: -18, wing: 48, flap: 0, spread: 0.8, talon: 0.2, mouth: 0.6, roar: 0.4, neck: -0.5, look: -12, tailA: 0.6, bx: 3, yaw: 20, crest: 0.6, spark: 0.2 }),
  // ---- Skyfall: climbing on hard beats right out of the top of the stage; tipped over and folded up there; falling
  huClimb: huPose({ adv: 0.26, hov: 80, lean: -28, wing: 60, flap: 1, neck: -0.3, tailA: -0.45, spread: 0.4, talon: 0.2 }),
  huRise: huPose({ adv: 0.55, hov: 160, lean: -30, wing: 62, flap: 1, neck: -0.3, tailA: -0.45, spread: 0.4, talon: 0.2 }),
  huGone: huPose({ adv: 1, hov: 260, lean: -22, wing: 50, flap: 1, neck: -0.2, tailA: -0.4, spread: 0.3, talon: 0.2 }),
  huTip: huPose({ adv: 1, hov: 240, lean: 54, wing: -40, flap: 0, fold: 0.62, mouth: 0.8, neck: 0.8, tailA: 0.2, trail: 1, bx: -10 }),
  huDrop: huPose({ adv: 1, hov: 24, lean: 40, wing: -30, flap: 0, fold: 0.5, talon: 0.6, mouth: 1, neck: 0.7, tailA: 0.3, trail: 0.4, bx: -12, crest: 0.8 }),
  // ---- False Dive: from up there, round behind them (out of sight), and in low from behind, turned to face them,
  // a rake through their back; up and round over them, and home
  huFtRound: huPose({ adv: 1, bk: 3.2, hov: 70, lean: 24, wing: 30, flap: 1, neck: 0.4, tailA: -0.1, trail: 1, fl: 1 }),
  huFtIn: huPose({ adv: 1, bk: 1.05, hov: 21, lean: -30, wing: 104, flap: 0, spread: 1, talon: 0.5, swipe: 0.35, mouth: 1, roar: 0.6, neck: -0.9, look: -24, tailA: 0.4, bx: -2, fl: 1, crest: 0.9 }),
  huFtTop: huPose({ adv: 1, bk: 1.03, hov: 22, lean: -34, wing: 112, flap: 0, spread: 1, talon: 0.55, swipe: 0.4, mouth: 1, roar: 0.6, neck: -1.0, look: -28, tailA: 0.45, bx: -4, fl: 1, crest: 1 }),
  huFtRake: huPose({ adv: 1, bk: 1, hov: 10, lean: -16, wing: 80, flap: 0, spread: 0.9, talon: 0.5, swipe: 0.5, mouth: 0.8, neck: -0.9, look: -32, tailA: 0.7, bx: 16, fl: 1 }),
  huFtRakeF: huPose({ adv: 1, bk: 1, hov: 14, lean: -4, wing: 6, flap: 0, spread: 1, talon: 0.4, swipe: 0.5, mouth: 0.5, neck: -0.7, look: -22, tailA: 0.85, bx: 6, fl: 1 }),
  huFtUp: huPose({ adv: 1, bk: 0.6, hov: 70, lean: -24, wing: 60, flap: 1, neck: -0.3, tailA: 0.2, talon: 0.2, yaw: 90, fl: 0.5 }),
  huFtTurn: huPose({ adv: 0.9, bk: 0, hov: 48, lean: -16, wing: 50, flap: 1, neck: -0.2, tailA: 0.1, talon: 0.2, yaw: 60, fl: 0 }),
  // beaten: down on the floor, a wing crumpled under her, the neck laid out, the gold eye still open
  down: huPose({ hov: 1, lean: 6, wing: -20, flap: 0, fold: 0.55, neck: 1.2, look: 38, mouth: 0.35, tailA: -0.5, tailCurl: 0.3, yaw: 20 }),
};
// Snatch when the grab was blocked in time: the same key times, her claws knocked aside and a wheel back home
const HU_SN_MISS = { huSnGrabF: 'huSnKnock', huSnLift: 'huBack', huSnLift2: 'home', huAway: 'home' };
// Let Fall: she lets go of them this long before they land
const HU_DROP = 0.5;

// ---------------------------------------------------------------- the art
ART.hunterHU = Object.assign({}, ART.duskwingGC3, {
  rest: 'idle', facing: 'left', floats: true, poses: HU_POSES,
  hitY: 54, hitX: 14, front: 10, wide: 80, tall: 110, tagUp: 70, face: { x: -46, y: -90, size: 44 }, mass: 3,
  stepSfx: 'huBeat', wingStride: HU.stride,
  joints3: huJoints, draw: huDraw,
  edge: p => huEdge(p),
  shoulder: p => ({ x: -6, y: -Math.round((p.hov + 18) * HU.k) }),
  beatAt: p => p.beat * HU.beat + (p.fly || 0),
  // struck: her head thrown back on the heavy neck, the crown laid flat, the wings flung up, the tail lashing and the
  // scarred side of her face turned away; a blow from above drives her down, head low and wings up behind her
  hurt: h => (h.down ? { lean: 30, wing: 100, flap: 0, fold: 0, talon: 0.6, mouth: 1, look: 16, neck: 0.5, tailA: 0.9, crest: 0 }
    : { lean: -38, wing: 92, flap: 0, fold: 0, talon: 0.9, mouth: 1, roar: 0.4, look: -26, neck: -0.9, tailA: 1.1, tailCurl: 0.6, spread: 0.9, hyaw: 24, crest: 0 }),
  // Standing by: she hangs on slow, deep beats that heave her up and let her sink. The head moves less than her
  // flock's and stays on them; the tail swings slowly. Every so often she turns her head right round to look at them
  // with the gold eye (the dead one turned away), holds it, and a growl rolls in her throat with the gold showing.
  // Now and then she shakes the rain off her wings: a stretch up, a shudder. Aimed at by the player: the crown goes
  // up, the head drops, the jaws part on the gold.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => q % P;
    p.hov += Math.sin(q * 0.8) * 2.5;
    p.look = Math.sin(q * 0.45) * 5 + Math.sin(q * 1.3) * 2;
    p.neck = 0.12 * Math.sin(q * 0.4);
    p.tailA = 0.18 * Math.sin(q * 0.9); p.tailCurl = 0.14 * Math.sin(q * 0.7 + 1);
    p.yaw += Math.sin(q * 0.35) * 8; p.hyaw = Math.sin(q * 0.6) * 10;
    p.breath = 0.5 + 0.5 * Math.sin(q * 1.4);
    p.lean += Math.sin(q * 0.8) * 3;
    // the look with the good eye: the head turned round toward the party, held, a growl
    const lk = cyc(7.9);
    if (lk < 2.6) {
      const k = smooth(clamp(lk / 0.45, 0, 1)) * (1 - smooth(clamp((lk - 2.0) / 0.6, 0, 1)));
      p.hyaw = lerp(p.hyaw, -46, k); p.look -= 10 * k; p.neck += 0.25 * k; p.yaw -= 8 * k;
      const gr = bump(lk, 1.2, 0.5);
      p.mouth = Math.max(p.mouth, 0.35 * gr); p.roar = Math.max(p.roar || 0, 0.3 * gr); p.crest = Math.max(p.crest || 0, 0.5 * k);
    }
    // the rain shaken off: a stretch of the wings up and wide, a shudder, and down
    const sh = cyc(11.3);
    if (sh > 5 && sh < 6.6) {
      const s = sh - 5, up = smooth(clamp(s / 0.5, 0, 1)) * (1 - smooth(clamp((s - 1.1) / 0.5, 0, 1)));
      p.wing += 50 * up; p.spread = Math.max(p.spread || 0, up); p.flap *= 1 - up; p.lean -= 8 * up;
      if (s > 0.55 && s < 1.1) p.wing += (Math.floor(q * 24) % 2 ? 5 : -5);
    }
    if (c.aimed) { p.crest = 1; p.neck = 0.4; p.look = 8; p.mouth = Math.max(p.mouth, 0.5); p.tailA = 0.45; p.hyaw = -40; }
  },
  idleFx: null,
});
// the poses she holds between turns and where the view draws her (a pose that is a stance needs to be in poses)

// ---------------------------------------------------------------- her storm on the stage
// While she lives the sky over the field is hers: it darkens to the colour of her storm, a low cloud rolls along the
// top of the stage, rain falls slanting across everything, and now and then far-off lightning lights the cloud from
// inside (a flash, the roll of thunder a moment later). It comes in over two seconds as the fight begins (she brings
// it) and clears over three after she falls. Cheap: a darkening, a band of lobes, a hundred strokes of rain.
const HU_SKY = { veil: '#0a0c1c', floor: '#0c0e1a', cloud: ['#07080f', '#0d0f1a', '#151827', '#20243a'], lit: '#5a50a0', rain: ['#3a4260', '#545e80', '#7a84a8'] };
FX_FLOOR.add('huVeil');
Object.assign(FX_KINDS, {
  // behind the fighters: the sky darkened, the field a little less, and the cloud along the top
  huVeil(q, e, u, dt, t) {
    const k = e.k;
    if (k <= 0.01) return;
    q.save();
    q.globalAlpha = 0.42 * k; q.fillStyle = HU_SKY.veil; q.fillRect(-20, -20, AW + 40, FLOOR_TOP + 24);
    q.globalAlpha = 0.24 * k; q.fillStyle = HU_SKY.floor; q.fillRect(-20, FLOOR_TOP + 4, AW + 40, AH - FLOOR_TOP + 20);
    q.globalAlpha = 0.18 * k; q.fillRect(-20, FLOOR_TOP - 6, AW + 40, 10);
    // the cloud: lobes along the top, drifting slowly, lit from inside in a flash
    q.globalAlpha = 0.9 * k;
    for (let i = 0; i < 16; i++) {
      const rx = 22 + hash2(i, 3, 81) * 26, ry = Math.round(rx * 0.45), cx = Math.round((i * 46 + t * (4 + hash2(i, 4, 81) * 3)) % (AW + 120) - 60), cy = Math.round(4 + hash2(i, 5, 81) * 22);
      for (let j = -ry; j <= ry; j++) {
        const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2));
        q.fillStyle = j > ry * 0.4 ? (e.lit > 0 && hash2(i, 6, 81) < 0.6 ? HU_SKY.lit : HU_SKY.cloud[2]) : j < -ry * 0.4 ? HU_SKY.cloud[0] : HU_SKY.cloud[1];
        q.fillRect(cx - w, cy + j, w * 2 + 1, 1);
      }
    }
    q.restore();
  },
  // in front of everything: rain slanting down across the stage, and small splashes on the floor
  huRainAll(q, e, u, dt, t) {
    const k = e.k, n = Math.round(110 * k);
    for (let i = 0; i < n; i++) {
      const sp = 1.1 + hash2(i, 9, 82) * 0.5, ph = (t * sp + hash2(i, 8, 82)) % 1, x0 = hash2(i, 7, 82) * (AW + 80) - 40;
      const y = Math.round(lerp(-10, FLOOR_TOP + 120 * hash2(i, 6, 82), ph)), x = Math.round(x0 - ph * 40);
      skLine(q, x, y, x + 2, y - 6, HU_SKY.rain[i % 3 ? 0 : 1]);
      if (ph > 0.96 && y > FLOOR_TOP) { fxPx(q, x - 1, y, HU_SKY.rain[2]); fxPx(q, x + 1, y, HU_SKY.rain[1]); }
    }
  },
  // the far lightning: a thin bolt down out of the cloud, somewhere along the back of the sky
  huFar(q, e, u, dt) {
    if (u > 0.5 && Math.floor(dt * 30) % 2) return;
    let x = e.x, y = 18;
    for (let s = 0; s < 7; s++) {
      const nx = x + Math.round((hash2(e.seed, s, 83) - 0.5) * 10), ny = y + 8 + Math.round(hash2(e.seed, s, 84) * 6);
      skLine(q, x, y, nx, ny, u < 0.3 ? '#e2deff' : '#8a80d0');
      x = nx; y = ny;
      if (y > FLOOR_TOP - 30) break;
    }
  },
});
// how much of her storm is over the stage, from her state (set each frame by state below)
function huStormK(v, t) {
  const u = v.u;
  if (v.huT0 == null) v.huT0 = t;
  const inK = smooth(clamp((t - v.huT0) / 2, 0, 1));
  if (!u.down) { v.huDownT = null; return inK; }
  if (v.huDownT == null) v.huDownT = t;
  return inK * (1 - smooth(clamp((t - v.huDownT - 0.6) / 3, 0, 1)));
}
// (Snatch blocked in time: her claws knocked aside, and she wheels back home: the same times, other poses. v0.57.2: as the
// move's keys (View.poseOf, A.keysOf), so her place follows too; laid over the drawn pose, she jumped home as it ended)
ART.hunterHU.keysOf = function (a, K) {
  if (a.id !== 'huSnatch' || typeof fightEscaped !== 'function' || !fightEscaped(a)) return K;
  const K2 = K.map(q => Object.assign({}, q, { pose: HU_SN_MISS[q.pose] || q.pose }));
  K2.move = K.move;
  return K2;
};
ART.hunterHU.state = function (v, p, t, a) {
  // her storm: only the first living hunter draws it
  const first = View.vis.find(w => w.art === ART.hunterHU && (!w.u.down || w.fallT == null || t - w.fallT < 4));
  if (first !== v) return;
  const k = huStormK(v, t);
  if (k <= 0.01) return;
  // the far lightning, every 5-9 seconds, somewhere along the back
  const slot = Math.floor((t + 3) / 7), at = slot * 7 - 3 + hash2(slot, 1, 85) * 2.5;
  const lit = t >= at && t < at + 0.14 ? 1 : 0;
  if (v.huFlash !== slot && t >= at && t < at + 0.3) {
    v.huFlash = slot;
    Fx.kind('huFar', { x: Math.round(40 + hash2(slot, 2, 85) * (AW - 80)), t0: at, life: 0.32, seed: slot });
    View.lights.push({ x: AW / 2, y: 20, r: 330, col: [150, 140, 240], a: 0.16 * k, t0: at, life: 0.22 });
    Sfx.play('huFarThunder', 0.4 + hash2(slot, 3, 85) * 0.5);
  }
  Fx.kind('huVeil', { t0: t, life: 1 / 30, k, lit });
  Fx.kind('huRainAll', { t0: t, life: 1 / 30, k });
};

// ---------------------------------------------------------------- the carry, drawn
// Snatch: the one she takes hangs from her feet from the grab until the move ends (up out of the top of the stage);
// between turns they are off the stage (js/view.js: u.off); Let Fall brings them down hanging from her feet, until she
// lets go HU_DROP before the landing; then they fall, faster and faster, onto their place.
function huFeetAt(a, P) {
  const av = View.of(a.actor);
  if (!av) return null;
  const J = huJoints(P), f = J.T({ x: (J.foot.x + J.footF.x) / 2, y: (J.foot.y + J.footF.y) / 2 }), c = Math.cos((P.yaw || 0) * D2R);
  const x0 = lerp(a.actor.x, View.strikeAt(a).x, P.adv || 0) + View.pastOf(a, P);
  return { x: x0 + f.x * c * ((P.fl || 0) > 0.5 ? -1 : 1), y: av.y + f.y };
}
ART.hunterHU.carryOf = function (v, t, a) {
  const hang = 46;          // from her feet to theirs: they hang by the shoulders
  if (a.id === 'huSnatch') {
    if (typeof fightEscaped === 'function' && fightEscaped(a)) return null;
    const b0 = a.blows[0];
    if (!b0 || (a.done && a.bi < 1) || t < b0.L - 0.02) return null;
    const P = poseAt(actionKeys(a), HU_POSES, 'idle', View.dispTime(a, t)), f = huFeetAt(a, P);
    if (!f) return null;
    const k = smooth(clamp((t - b0.L + 0.02) / 0.12, 0, 1));
    return { x: (f.x - v.u.x) * k, y: Math.min(0, f.y + hang - v.u.y) * k };
  }
  if (a.id === 'huLet') {
    const b = a.blows[0];
    if (!b || t > b.L) return null;
    const rel = b.L - HU_DROP, K = actionKeys(a), at = tt => huFeetAt(a, poseAt(K, HU_POSES, 'idle', View.dispTime(a, tt)));
    if (t <= rel) { const f = at(t); return f ? { x: f.x - v.u.x, y: Math.min(0, f.y + hang - v.u.y) } : null; }
    const f = at(rel), s = clamp((t - rel) / HU_DROP, 0, 1);
    return f ? { x: (f.x - v.u.x) * (1 - s), y: Math.min(0, f.y + hang - v.u.y) * (1 - s * s) } : null;
  }
  return null;
};
if (typeof FX_LOST_WORD !== 'undefined') FX_LOST_WORD.carried = 'CARRIED OFF';

// ---------------------------------------------------------------- her effects
// Struck: chips of her dark scale, a few with a glint of gold.
ART.hunterHU.hitFx = function (v, t, dir, k, c) {
  Fx.add({ type: 'scales', life: 1.2, x: c.x + dir * 6, y: c.y - 6, dir, n: Math.round(8 + 10 * k), floorY: v.y + 2, hot: k > 0.6, t0: t });
};
ART.hunterHU.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, STORM = [150, 130, 255], GOLD = [255, 200, 90], y = a.actor.y;
  const strike = V.strikeAt(a);
  const gust = (key, at, x, n, d = dir) => { if (due(key, at)) { Fx.dust({ x, y, dir: d, n, t0: at }); } };
  const land = (key, T, x, big) => {
    if (!due(key, T)) return;
    Sfx.play('huLand', T - t);
    V.shake = { t0: T, amp: big ? 5 : 3.5, down: true, len: 0.3 };
    V.lights.push({ x, y: y - 30, r: 80, col: STORM, a: 0.28, t0: T, life: 0.2 });
    Fx.ring({ x, y: y + 1, r0: 8, r1: big ? 64 : 48, life: 0.46, t0: T, tones: ['#e2deff', '#8a90c8', '#3a3e6a'] });
    Fx.dust({ x: x - 16, y, dir: -1, n: 8, t0: T }); Fx.dust({ x: x + 16, y, dir: 1, n: 8, t0: T });
  };
  // the wingbeats that carry her (a heavy whump at each), on the way in and out
  const beats = (list, k = 'bt') => list.forEach((at, i) => { if (due(k + i, at)) Sfx.play('huBeat', at - t); });
  if (a.id === 'huEnter') {
    const b = a.blows[0];
    if (!b) return;
    if (due('sh', t0 + 0.2)) Fx.kind('huShadow', { x0: AW + 30, x1: tv.x, y: tv.y + 1, t0: t0 + 0.2, life: b.L - t0 - 0.2 });
    if (due('cry', t0 + 0.55)) { Sfx.play('huCry', t0 + 0.55 - t); V.lights.push({ x: tv.x + 120, y: 0, r: 160, col: STORM, a: 0.3, t0: t0 + 0.55, life: 0.18 }); }
    if (due('in', b.L - 0.3)) Fx.dust({ x: tv.x, y: tv.y, dir: dir, n: 4, t0: b.L - 0.3 });
    land('land', b.L, tv.x, true);
    beats([b.L + 0.42, b.L + 0.9]);
  }
  if (a.id === 'huRake' || a.id === 'huLash') {
    beats([t0 + 0.5]);
    if (due('brake', t0 + 0.74)) Fx.dust({ x: strike.x - dir * 10, y, dir: -dir, n: 5, t0: t0 + 0.74 });
    a.blows.forEach((b, i) => { if (b.def.body && due('sw' + i, b.L)) Fx.dust({ x: tv.x + dir * 10, y: tv.y, dir, n: 6, t0: b.L }); });
    if (a.id === 'huRake') { const b = a.blows[2]; if (b && due('cl', b.L)) { V.shake = { t0: b.L, amp: 3 }; V.lights.push({ x: tv.x, y: tv.y - 26, r: 44, col: GOLD, a: 0.16, t0: b.L, life: 0.12 }); } }
    if (a.id === 'huLash') {
      // the tail along the floor: a line of dust thrown up under it, from her side through them
      const b = a.blows[0];
      if (b && due('fl', b.L - 0.05)) for (let i = 0; i < 4; i++) Fx.dust({ x: lerp(strike.x, tv.x, i / 3) + dir * 12, y, dir, n: 4, t0: b.L - 0.05 + i * 0.025 });
    }
  }
  if (a.id === 'huBuffet') {
    const b = a.blows[0];
    if (due('lift', t0 + 0.3)) Sfx.play('huBeat', t0 + 0.3 - t);
    if (b && due('g', b.L - 0.06)) {
      // the gust: rain driven flat across the stage, dust off the floor under each of them as it reaches them
      Fx.kind('huGust', { x0: a.actor.x - 30, x1: -40, y0: y - 120, y1: y + 6, t0: b.L - 0.06, life: 0.9, seed: 7 });
      V.shake = { t0: b.L, amp: 2.5, len: 0.5 };
    }
    a.blows.forEach((q, i) => { const tg = q.tgt ? V.of(q.tgt) : null; if (tg && due('d' + i, q.L)) { Fx.dust({ x: tg.x + 8, y: tg.y, dir, n: 7, t0: q.L }); Fx.dust({ x: tg.x - 6, y: tg.y, dir, n: 4, t0: q.L + 0.04 }); } });
  }
  if (a.id === 'huSnatch') {
    beats([t0 + 0.2, t0 + 0.6]);
    const b = a.blows[0];
    if (!b) return;
    // her shadow over the one at the back as she hangs above them: the warning
    if (due('sh', t0 + 0.6)) Fx.kind('huShadow', { x0: lerp(a.actor.x, tv.x, 0.6), x1: tv.x, y: tv.y + 1, t0: t0 + 0.6, life: b.L - t0 - 0.6 + 0.05 });
    if (!fightEscaped(a)) { if (b.grade && due('up', b.L + 0.5)) { Sfx.play('huBeat', b.L + 0.5 - t); Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 6, t0: b.L + 0.5 }); Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 6, t0: b.L + 0.5 }); } if (b.grade && due('up2', b.L + 0.95)) Sfx.play('huBeat', b.L + 0.95 - t); }
    else if (due('knock', b.L)) { Sfx.play('huKnock', b.L - t); V.lights.push({ x: tv.x, y: tv.y - 50, r: 40, col: [220, 230, 255], a: 0.3, t0: b.L, life: 0.12 }); }
  }
  if (a.id === 'huLet') {
    const b = a.blows[0];
    if (!b) return;
    beats([t0 + 0.3, t0 + 0.8, t0 + 1.3]);
    if (due('sh', t0 + 0.4)) Fx.kind('huShadow', { x0: tv.x, x1: tv.x, y: tv.y + 1, t0: t0 + 0.4, life: b.L - t0 - 0.4 });
    if (due('go', b.L - HU_DROP)) Sfx.play('huCry', b.L - HU_DROP - t);
    land('land', b.L, tv.x, false);
  }
  if (a.id === 'huStorm') {
    const cx = tv.x - dir * 6, cy = tv.y - 136, bl = a.blows[a.blows.length - 1], life = (bl ? bl.L : t0 + 1.8) + 0.5 - (t0 + 0.08);
    if (due('cloud', t0 + 0.08)) {
      Sfx.play('huGale', t0 + 0.08 - t);
      Fx.kind('huCloud', { x: cx, y: cy, w: 42, t0: t0 + 0.08, life, flash: a.blows.map(b => b.L - 0.04), seed: 11 });
      Fx.kind('huRain', { x: cx, y0: cy + 6, y1: tv.y + 2, w: 34, slant: -dir * 10, t0: t0 + 0.3, life: life - 0.2, seed: 5 });
      Sfx.play('huCrackle', t0 + 0.2 - t);
    }
    a.blows.forEach((b, i) => {
      if (!due('bolt' + i, b.L - 0.04)) return;
      const T = b.L - 0.04;
      Sfx.play('huThunder', T - t);
      Fx.kind('huBolt', { x0: cx + (i - 1) * 9, y0: cy + 6, x1: tv.x, y1: tv.y - 20, t0: T, life: 0.26, seed: 31 + i * 17 });
      V.lights.push({ x: tv.x, y: tv.y - 60, r: 120, col: STORM, a: 0.36, t0: T, life: 0.16 });
      V.lights.push({ x: tv.x, y: tv.y - 10, r: 40, col: [230, 226, 255], a: 0.3, t0: T, life: 0.1 });
      V.shake = { t0: T, amp: i === 2 ? 3 : 2 };
      Fx.dust({ x: tv.x - 8, y: tv.y, dir: -1, n: 3, t0: T + 0.04 }); Fx.dust({ x: tv.x + 8, y: tv.y, dir: 1, n: 3, t0: T + 0.04 });
    });
  }
  if (a.id === 'huSky' || a.id === 'huFeint') {
    const b = a.blows[0];
    gust('off', t0 + 0.12, a.actor.x + dir * 20, 6);
    beats([t0 + 0.5, t0 + 0.92]);
    if (!b) return;
    if (a.id === 'huSky') {
      if (due('shadow', t0 + 1.2)) Fx.kind('huShadow', { x0: lerp(a.actor.x, tv.x, 0.55), x1: tv.x, y: tv.y + 1, t0: t0 + 1.2, life: b.L - (t0 + 1.2) });
      if (due('cry', b.L - 1.0)) { Sfx.play('huCry', b.L - 1.0 - t); V.lights.push({ x: tv.x, y: tv.y - 170, r: 110, col: STORM, a: 0.26, t0: b.L - 1.0, life: 0.18 }); }
      if (due('in', b.L - 0.3)) Fx.dust({ x: tv.x, y: tv.y, dir: dir, n: 3, t0: b.L - 0.3 });
      land('land', b.L, tv.x, true);
    } else {
      // the same shadow and cry as Skyfall... and then the shadow slides away off the left, rain blows in from
      // behind them, and she comes in low out of it
      const sh0 = t0 + 1.2, cry = t0 + 1.5, away = b.L - 0.9;
      if (due('shadow', sh0)) Fx.kind('huShadow', { x0: lerp(a.actor.x, tv.x, 0.55), x1: tv.x, y: tv.y + 1, t0: sh0, life: away - sh0 });
      if (due('cry', cry)) { Sfx.play('huCry', cry - t); V.lights.push({ x: tv.x, y: tv.y - 170, r: 110, col: STORM, a: 0.26, t0: cry, life: 0.18 }); }
      if (due('away', away)) Fx.kind('huShadow', { x0: tv.x, x1: -60, y: tv.y + 1, t0: away, life: 0.5 });
      if (due('wind', b.L - 0.5)) { Sfx.play('huGale', b.L - 0.62 - t); Fx.kind('huGust', { x0: -40, x1: tv.x + 60, y0: y - 90, y1: y + 4, t0: b.L - 0.5, life: 0.6, seed: 9 }); }
      if (due('hit', b.L)) { V.shake = { t0: b.L, amp: 3.5 }; Fx.dust({ x: tv.x - 10, y: tv.y, dir: 1, n: 6, t0: b.L }); }
      beats([b.L + 0.5, b.L + 1.0, b.L + 1.5], 'bu');
    }
  }
};
// the gust of Wing Buffet (and False Dive's wind from behind): rain driven nearly flat across the stage from x0 to x1,
// streaks long and fast, thinning out
FX_KINDS.huGust = function (q, e, u, dt) {
  const n = Math.round(70 * (1 - u * 0.6)), d = Math.sign(e.x1 - e.x0);
  for (let i = 0; i < n; i++) {
    const late = hash2(i, e.seed, 86) * 0.25, a = dt - late;
    if (a < 0) continue;
    const ph = a / (e.life * 0.75);
    if (ph > 1) continue;
    const x = Math.round(lerp(e.x0, e.x1, ph) + (hash2(i, e.seed, 87) - 0.5) * 60), yy = Math.round(lerp(e.y0, e.y1, hash2(i, e.seed, 88)) + ph * 10), L = 8 + Math.round(hash2(i, e.seed, 89) * 10);
    skLine(q, x, yy, x - d * L, yy - 1, i % 4 ? '#5a6488' : '#a0aad0');
  }
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) her effects renewed
// Up to the Sable bar, in her own colours (storm violet, rain, the gold of her eye) and her own shapes: torn air in
// threes where her talons pass, static that crawls over her before the storm answers, rain thrown up in a crown when
// she lands, the tail's barb cracking like a whip. Hashed and on the fight clock; quarter-step see-through only.
const HU_ST = ['#ffffff', '#e2deff', '#a89cff', '#6a58c8', '#2a1e58', '#120a1e'];          // white, lilac, violet, deep, indigo, night
const HU_WET = ['#eef2ff', '#a0aad0', '#5a6488', '#2a3050'];          // rain water, light to dark
const huQ = a => Math.round(clamp(a, 0, 1) * 4) / 4;
function huPx(q, x, y, c, a = 1) { if (a <= 0.12) return; q.globalAlpha = huQ(a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
function huGlow(q, x, y, r, rgb, a) {
  if (a <= 0.01 || r < 1) return;
  q.save(); q.globalCompositeOperation = 'lighter';
  const g = q.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore();
}
// a jagged pixel line (static): kinks every few pixels, hashed per frame so it crawls
function huZag(q, x0, y0, x1, y1, c, a, seed, f) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 4)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) {
    const k = i / n, j = i < n ? (hash2(i, f, seed) - 0.5) * 5 : 0, x = lerp(x0, x1, k) + nx * j, y = lerp(y0, y1, k) + ny * j;
    const m = Math.max(1, Math.ceil(Math.hypot(x - px, y - py)));
    for (let s = 0; s <= m; s++) huPx(q, lerp(px, x, s / m), lerp(py, y, s / m), c, a);
    px = x; py = y;
  }
}
// a point of her body (pick: from huJoints, before its transform) on the stage, at time T of her action, as drawn
function huPartAt(a, T, pick, raw) {
  const av = View.of(a.actor);
  if (!av) return null;
  const P = poseAt(actionKeys(a), HU_POSES, 'idle', View.dispTime && !raw ? View.dispTime(a, T) : T), J = huJoints(P), f = J.T(pick(J)), c = Math.cos((P.yaw || 0) * D2R);
  const x0 = lerp(a.actor.x, View.strikeAt(a).x, P.adv || 0) + View.pastOf(a, P);
  return { x: x0 + f.x * c * ((P.fl || 0) > 0.5 ? -1 : 1), y: av.y + f.y };
}
// Her talons through the air: three thin scratches, one behind each claw tip, along the way the foot went. Each bows out
// from the straight line as a raking hand does, starts a little later than the last, and is gone as the foot stops.
function huClaws(q, e, a, from, end, out) {
  const pts = []; for (let i = 0; i <= 14; i++) { const P = huPartAt(a, lerp(from, end, i / 14), e.pick, true); if (P) pts.push(P); }
  if (pts.length < 3) return;
  const A = pts[0], B = pts[pts.length - 1], L = Math.hypot(B.x - A.x, B.y - A.y); if (L < 8) return;
  const nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, side = ny > 0 ? -1 : 1;
  [-1, 0, 1].forEach((c, j) => {
    const Q = pts.slice(Math.floor(pts.length * (0.12 + 0.13 * j))).map((P, i, K) => { const f = i / (K.length - 1), b = side * Math.sin(f * Math.PI) * Math.min(20, L * 0.2) + c * 7 * (0.35 + 0.65 * f); return { x: P.x + nx * b, y: P.y + ny * b }; });
    if (Q.length > 2) efStreak(q, Q, k => (c ? 1.1 : 1.5) * Math.sin(clamp(k * 0.9 + 0.06, 0, 1) * Math.PI) * (1 - out), [HU_ST[4], HU_ST[3], HU_ST[0]]);
  });
}
// ---- drawing tools for area 1's elites and bosses (the Hunter, the Road Ogre, the Thing on the Roof, the Shell Beast),
// after the user's effect sheets: solid shapes in hard bands of colour, never loose dots.
// A tapered streak along pts ([{ x, y }]), wide at w(k) (k 0..1 along it), in bands from T[0] (the rim) to the last (the core)
function efStreak(q, pts, w, T) {
  const P = [];
  for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y))); for (let j = 0; j < n; j++) P.push([lerp(A.x, B.x, j / n), lerp(A.y, B.y, j / n)]); }
  T.forEach((col, b) => {
    q.fillStyle = col;
    const f = 1 - b / T.length;
    for (let i = 0; i < P.length; i++) {
      const r = w(i / Math.max(1, P.length - 1)) * f - b * 0.2;
      if (r < 0.2) continue;
      const x = Math.round(P[i][0]), y = Math.round(P[i][1]), R = Math.round(r), h = Math.round(r * 0.6);
      q.fillRect(x - h, y - R, h * 2 + 1, R * 2 + 1); if (R > h) q.fillRect(x - R, y - h, R * 2 + 1, h * 2 + 1);
    }
  });
}
// A fan of jets thrown up off the floor at (x, y) and falling back (water, grit): each one solid tapered throw along its
// own arc, white at the front. o: n, v (speed), g, wide (how far out they lean, 0..1), dir (leaning one way, -1..1), w
function efJets(q, x, y, dt, T, seed, o) {
  for (let i = 0; i < o.n; i++) {
    const h = j => hash2(i, j, seed), side = o.n > 1 ? (i + 0.3 + 0.4 * h(1)) / o.n * 2 - 1 : 0, vx = (side * (o.wide || 0.7) + (o.dir || 0)) * o.v, vy = -o.v * (1 - 0.45 * side * side) * (0.6 + 0.4 * h(2)), g = o.g || 420;
    const t1 = dt, t0 = Math.max(0, dt - 0.12 - 0.08 * h(3)), pts = [];
    for (let k = 0; k <= 8; k++) { const t = lerp(t0, t1, k / 8), py = y + vy * t + g * t * t / 2; if (py <= y + 1 + (o.fall || 0)) pts.push({ x: x + side * (o.r0 || 4) + vx * t, y: py }); }
    if (pts.length > 1) efStreak(q, pts, k => (o.w || 2.4) * (0.5 + 0.5 * h(4)) * Math.sin(Math.min(1, k * 1.15 + 0.08) * Math.PI) * (1 - 0.5 * clamp(dt / 0.6, 0, 1)), T);
  }
}
// One broad sweep of a blade or a club: the whole sheet of air between the way its end went (O) and a line further in (I),
// both [{ x, y }] from the tail of the swing to its front, the same length. Hard and bright on the outer edge, darker inward,
// and torn into long shreds on the inner side. T: rim to core. o: w (0..1 how much of the width is filled), out (0..1 gone)
function efBlade(q, O, I, T, seed, o = {}) {
  const n = O.length - 1, out = o.out || 0; let L = 0, all = 0; if (n < 2) return;
  for (let i = 0; i < n; i++) all += Math.hypot(O[i + 1].x - O[i].x, O[i + 1].y - O[i].y);
  for (let i = 0; i < n; i++) {
    const a = O[i], b = O[i + 1], c = I[i], d = I[i + 1], m = Math.max(1, Math.ceil(Math.max(Math.hypot(b.x - a.x, b.y - a.y), Math.hypot(d.x - c.x, d.y - c.y)) * 1.3)), l = Math.hypot(b.x - a.x, b.y - a.y);
    for (let j = 0; j < m; j++) {
      const f = j / m, k = (L + l * f) / Math.max(1, all), ox = lerp(a.x, b.x, f), oy = lerp(a.y, b.y, f), dx = lerp(c.x, d.x, f) - ox, dy = lerp(c.y, d.y, f) - oy, W = Math.hypot(dx, dy), at = L + l * f;
      const full = (o.w || 1) * Math.sin(clamp(Math.pow(k, 1.2) * 0.96 + 0.02, 0, 1) * Math.PI) * (1 - 0.75 * out); if (full * W < 0.7) continue;
      for (let r = 0; r <= W * full; r += 0.8) {
        const v = r / (W * full), shred = efNoise(at * 0.035, r * 0.42, seed);
        if (v > 0.3 && shred < (v - 0.3) * 0.95 + out * 0.4) continue;
        q.fillStyle = r < 1.7 && v < 0.6 ? T[3] : v < 0.26 ? T[2] : v < 0.58 ? (shred > 0.62 ? T[2] : T[1]) : T[0];
        q.fillRect(Math.round(ox + dx * r / W), Math.round(oy + dy * r / W), 1, 1);
      }
    }
    L += l;
  }
}
// A splash: a rounded sheet of water thrown up and out of (x, y), its lip ragged; it thins from the top and breaks into
// drops, which arc over and fall to the floor. T: dark, body, light, white. o: r (half its width), h (how high the lip gets),
// dir (-1..1, thrown one way), floor (how far below y the drops land), n (how many drops)
function efSplash(q, mem, x, y, dt, T, seed, o) {
  const G = 900, r = o.r, h = o.h, dir = o.dir || 0, v0 = Math.sqrt(2 * G * h), air = 2 * v0 / G, s = dt / air, fl = o.floor || 0;
  // (the lip: a row of round lobes side by side, each its own height, the whole of it lower toward its ends)
  const lobes = Math.max(3, Math.round(r / 6)), lip = c => {
    const z = (c + 1) / 2 * lobes + efNoise(c * 3, dt * 2, seed) * 0.8, i = Math.floor(z), f = z - i, ht = k => 0.5 + 0.62 * hash2(k, 3, seed), m = Math.sqrt(Math.max(0, 1 - (f * 2 - 1) * (f * 2 - 1)));
    return lerp(lerp(ht(i - 1), ht(i), clamp(f * 2, 0, 1)), ht(i + 1), clamp(f * 2 - 1, 0, 1) * 0.5) * (0.7 + 0.3 * m) * Math.sqrt(Math.max(0, 1 - c * c * 0.92));
  };
  const rise = Math.max(0, v0 * dt - G * dt * dt / 2), wide = r * (0.42 + 0.58 * easeOut(clamp(s * 1.7, 0, 1)));
  if (s < 1) {
    const w = Math.ceil(r * 1.5 + Math.abs(dir) * r + 6), top = Math.ceil(h * 1.35 + 4), by = Math.ceil(r * 0.3) + 3;
    efImg(q, mem, Math.floor(dt * 30), Math.round(x) - w, Math.round(y) - top, w * 2, top + by, (px, S, H) => {
      const C = T.map(c => efRGBA(c, 1)), C2 = T.map(c => efRGBA(c, 0.75)), tear = smooth(clamp((s - 0.32) / 0.6, 0, 1));
      for (const back of [1, 0]) for (let i = -w; i < w; i++) {
        // (the lip leans out further than the foot: each row of the sheet is a little wider than the one below it)
        for (let j = -top; j < by; j++) {
          const up = -j / Math.max(6, rise), lean = dir * r * 0.75 * clamp(up, 0, 1.3) * clamp(s * 2, 0, 1), c = (i - lean) / (wide * (0.84 + 0.2 * Math.sin(clamp(up, 0, 1.2) * 1.5)));
          if (c <= -1 || c >= 1) continue;
          const bow = Math.sqrt(1 - c * c) * r * 0.2 * (back ? -1 : 1), hi = rise * lip(c * (back ? -1 : 1) + back * 5) * (back ? 1.06 : 0.86), z = -(j - bow);          // (height above the foot of the sheet here)
          if (z < 0 || z > hi) continue;
          const e = hi - z, hole = efNoise(c * 5 + back * 20, z * 0.11 - dt * 5, seed + 3);
          if (tear > 0 && hole < tear * (0.55 + 0.6 * z / hi)) continue;
          const rib = efNoise(c * 4.5 + back * 11, z * 0.1 - dt * 6, seed + 4), o2 = (j + top) * S + i + w;
          px[o2] = e < 1.5 ? C[3] : e < 2.4 + 2 * rib ? C[2] : back ? C2[0] : rib > 0.74 ? C2[2] : rib > 0.36 ? C2[1] : C2[0];
        }
      }
    });
  }
  // the drops off the lip: round, a bright spot on each, drawn out a little only while they are fast
  for (let i = 0, n = o.n || 22; i < n; i++) {
    const a = j => hash2(i, j, seed + 5), c = (i + a(1)) / n * 2 - 1, born = air * (0.1 + 0.42 * a(2)), t = dt - born; if (t < 0) continue;
    const hb = (v0 * born - G * born * born / 2) * (0.75 + 0.4 * a(3)), vx = (c * 0.9 + dir * 1.1) * (60 + 70 * a(4)) * Math.sqrt(r / 24), vy = (v0 - G * born) * 0.7 + 60 * a(5), yy = y - hb - vy * t + G * t * t / 2;
    const bx = x + c * r * (0.42 + 0.58 * easeOut(clamp(born / air * 1.7, 0, 1))) + dir * r * 0.5 + vx * t, R = a(6) < 0.3 ? 2 : a(6) < 0.7 ? 1 : 0;
    if (yy > y + fl + 2 * a(7)) { const ld = (yy - y - fl) / Math.max(60, G * t - vy); if (ld < 0.1 && R) { q.fillStyle = T[2]; const k = 1 + Math.round(ld * 40); q.fillRect(Math.round(bx) - k, Math.round(y + fl), 1, 1); q.fillRect(Math.round(bx) + k, Math.round(y + fl), 1, 1); } continue; }
    const fast = Math.abs(G * t - vy) > 190 ? 1 : 0, X = Math.round(bx), Y = Math.round(yy);
    q.fillStyle = T[R ? 0 : 2]; q.fillRect(X - R, Y - Math.max(0, R - 1) - fast, R * 2 + 1, Math.max(1, R * 2 - 1) + fast); if (R) q.fillRect(X - R + 1, Y - R - fast, R * 2 - 1, R * 2 + 1 + fast);
    if (R) { q.fillStyle = T[1]; q.fillRect(X - R + 1, Y - R + 1, R * 2 - 1, R * 2 - 1); q.fillStyle = T[3]; q.fillRect(X - R + 1, Y - R + 1, 1, 1); }
  }
}
// A river of breath, steam or boiling water from (x0, y0) to (x1, y1), reach px of it out so far: its edges roll and curl as
// it goes and it opens from w0 to w1. T: four tones, light to dark. off (0..1): wearing away
function efRiver(q, mem, x0, y0, x1, y1, reach, w0, w1, t, T, seed, off = 0) {
  if (reach < 1) return;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, R = Math.ceil(Math.max(w0, w1) * 1.5) + 2;
  const ex = x0 + ux * reach, ey = y0 + uy * reach, bx = Math.floor(Math.min(x0, ex)) - R, by = Math.floor(Math.min(y0, ey)) - R, W = Math.ceil(Math.abs(ex - x0)) + R * 2 + 2, H = Math.ceil(Math.abs(ey - y0)) + R * 2 + 2;
  efImg(q, mem, Math.floor(t * 24), bx, by, W, H, (px, S) => {
    const C = [0.5, 0.75, 1].map(a => T.map(c => efRGBA(c, a)));
    for (let d = 0; d < reach; d++) {
      const f = Math.min(1, d / L), w = lerp(w0, w1, f), end = Math.sqrt(clamp((reach - d) / (w + 1), 0, 1)), N = Math.ceil(w * 1.5);
      for (let j = -N; j <= N; j++) {
        const v0 = (1 - Math.abs(j) / (w * 1.5)) * end - off * 0.9, amp = 0.35 + 0.5 * f; if (v0 + amp * 0.5 < 0.12) continue;
        const v = v0 + (efNoise(d * 0.075 - t * 11, j * 0.13 + (j > 0 ? 50 : 0), seed) - 0.5) * amp; if (v < 0.12) continue;
        const g = efNoise(d * 0.05 - t * 16, j * 0.35, seed + 3);
        px[(Math.round(y0 + uy * d + ux * j) - by) * S + Math.round(x0 + ux * d - uy * j) - bx] = C[v < 0.25 ? 0 : v < 0.4 ? 1 : 2][v > 0.6 && g > 0.66 ? 0 : v > 0.45 && g > 0.54 ? 1 : v > 0.3 && g > 0.36 ? 2 : 3];
      }
    }
  });
}
// Smoke, dust: one billowing body thrown up at (x, y), w wide each way and h high, curling, lit along its tops, then worn
// through into wisps and gone by the end of its life (u 0..1). T: four tones, light to dark. low: it keeps to the floor
// (from a table of 64 x 64 numbers, wrapping: it is read many thousands of times a frame)
const EF_RND = new Float32Array(4096); for (let i = 0; i < 4096; i++) EF_RND[i] = hash2(i & 63, i >> 6, 4711);
function efNoise(x, y, s) {
  x += s * 7.31; y += s * 3.77;
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), r0 = (yi & 63) << 6, r1 = ((yi + 1) & 63) << 6, c0 = xi & 63, c1 = (xi + 1) & 63;
  const p = EF_RND[r0 + c0], q = EF_RND[r1 + c0], m = p + (EF_RND[r0 + c1] - p) * a;
  return m + (q + (EF_RND[r1 + c1] - q) * a - m) * b;
}
// a colour as the number an image's pixel holds, at one of four strengths
const EF_COL = new Map();
function efRGBA(hex, a) { const k = hex + a; let v = EF_COL.get(k); if (v === undefined) { const n = parseInt(hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&').slice(1) : hex.slice(1), 16); v = ((Math.round(a * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; EF_COL.set(k, v); } return v; }
// A body of smoke or water is worked out pixel by pixel into one picture, 24 times a second, and that picture is drawn:
// mem: what keeps it between frames (the effect itself), key: its step; make(px, W): fills the pixels
function efImg(q, mem, key, x, y, W, H, make) {
  const m = mem.efm || (mem.efm = { cv: document.createElement('canvas') });
  if (m.key !== key) {
    m.key = key; m.x = x; m.y = y;
    if (m.cv.width < W || m.cv.height < H) { m.cv.width = Math.max(W, m.cv.width); m.cv.height = Math.max(H, m.cv.height); m.cx = null; }
    if (!m.cx) m.cx = m.cv.getContext('2d');
    const img = m.cx.createImageData(m.cv.width, m.cv.height); make(new Uint32Array(img.data.buffer), m.cv.width, H); m.cx.putImageData(img, 0, 0);
  }
  q.globalAlpha = 1; q.drawImage(m.cv, m.x, m.y);
}
function efSmoke(q, mem, x, y, w, h, u, dt, T, seed, o = {}) {
  efImg(q, mem, Math.floor(dt * (w > 80 ? 15 : 24)), Math.round(x - w * 1.35 - 14), Math.round(y - h * 1.5 - 10), Math.round(w * 2.7 + 28), Math.round(y) + 7 - Math.round(y - h * 1.5 - 10), (pix, S) => {
  // a few soft heaps that swell and lean apart as they rise; the noise bends their edges into curls
  const L = [], n = o.n || 7, up = easeOut(clamp(u * 2.2, 0, 1));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n * 2 - 1, r = j => hash2(i, j, seed), tall = o.low ? 0.5 + 0.3 * r(1) : (1 - Math.abs(f) * 0.7) * (0.6 + 0.4 * r(1));
    L.push([f * w * (0.3 + 0.7 * up), -h * tall * (0.2 + 0.8 * up), (o.low ? h * 0.6 : h * 0.3) * (0.75 + 0.4 * r(2)) * (0.5 + 0.5 * up), 0.5 + 0.5 * r(3)]);
  }
  const x0 = Math.round(x - w * 1.35 - 14), y0 = Math.round(y - h * 1.5 - 10), W = Math.round(w * 2.7 + 28), H = Math.round(y - y0) + 7, wear = smooth(clamp((u - 0.15) / 0.85, 0, 1));
  // which 4 x 4 blocks could hold any of it (a heap, or the stem under it, plus as far as the noise can push)
  const NW = (W >> 2) + 2, near = new Uint8Array(NW * ((H >> 2) + 2)), cols = Array.from({ length: NW }, () => []);
  for (const heap of L) {
    const [lx, ly, lr] = heap;
    const i0 = Math.max(0, Math.floor((x + Math.min(lx, lx * 0.4) - lr - 12 - x0) / 4)), i1 = Math.min(NW - 1, Math.ceil((x + Math.max(lx, lx * 0.4) + lr + 12 - x0) / 4)), j0 = Math.max(0, Math.floor((y + ly - lr - 9 - y0) / 4));
    for (let k = i0; k <= i1; k++) cols[k].push(heap);
    for (let b = j0; b <= H >> 2; b++) near.fill(1, b * NW + i0, b * NW + i1 + 1);
  }
  const C = [0.25, 0.5, 0.75].map(a => T.map(c => efRGBA(c, a)));
  let wx = 0, wy = 0, last = -2;
  const footH = new Float32Array(W), footY = new Float32Array(W); for (let i = 0; i < W; i++) { const z = efNoise((x0 + i) * 0.055, dt * 1.2, seed + 9) * 0.7 + efNoise((x0 + i) * 0.19, dt * 2, seed + 2) * 0.3; footH[i] = 4 + Math.min(h, 60) * (0.06 + 2.1 * z * z); footY[i] = 13 * (efNoise((x0 + i) * 0.035, dt * 0.8, seed + 14) - 0.35) + 5 * efNoise((x0 + i) * 0.14, dt * 1.6, seed + 17); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = x0 + i, py = y0 + j, hi = (y - py) / h;
    // (well clear of every heap: nothing to work out)
    if (!near[((j >> 2) * NW) + (i >> 2)]) continue;
    if (!(i & 1) || i !== last + 1) { wx = (efNoise(px * 0.07, py * 0.07 + dt * 1.1, seed) - 0.5) * 20; wy = (efNoise(px * 0.07 + 40, py * 0.07 + dt * 1.1, seed) - 0.5) * 14; }
    last = i;
    // (its foot: nothing solid meets the floor in a line. It frays over the lowest third of a heap, more here, less there)
    const fh = footH[i], fz = (y + 6 - Math.max(0, footY[i]) - py) / fh, foot = fz < 1 ? (1 - fz) * (1 - fz) * 1.15 : 0;
    let b = 0, s = 0;
    const C4 = cols[i >> 2];
    for (let n2 = 0; n2 < C4.length; n2++) {
      const M = C4[n2], lx = M[0], ly = M[1], lr = M[2], k = M[3];
      const dx = px + wx - x - lx, dy = py + wy - y - ly, d = 1 - Math.sqrt(dx * dx + dy * dy) / lr, stem = dy > 0 ? 0.55 * (1 - Math.abs(dx + dy * lx / (w * 2)) / (lr * 0.8)) : 0, v = Math.max(d, stem);
      if (v > 0) { const a = b; b = Math.min(1, b + v * (1 - b * 0.5)); if (v > a) s = -dy / lr * 0.9 - dx / lr * 0.3 + (k - 0.75) * 0.3; }
    }
    if (b <= 0) continue;
    // worn through from below and outside by long rising threads of clear air
    const g = efNoise(px * 0.17, py * 0.08 + dt * 2.2, seed + 5), v = b + (g - 0.5) * 0.35 - wear * (0.75 + 0.5 * g + 0.25 * (1 - hi)) - foot;
    if (v < 0.07) continue;
    const l = s + (g - 0.5) * 0.45 - wear * 0.25;
    pix[j * S + i] = C[v < 0.2 ? 0 : v < 0.34 || u > 0.6 ? 1 : 2][l > 0.5 ? 0 : l > 0.12 ? 1 : l > -0.35 ? 2 : 3];
  }
  });
}
FX_FLOOR.add('huScorch');
Object.assign(FX_KINDS, {
  // Torn air where her talons went through: three gashes side by side along ang, opening white and wide, then thin
  // violet lines that split into flecks and drift down. cross: a second three across them (the clutch, both feet).
  huGash(q, e, u, dt) {
    const sets = e.cross ? [e.ang - 34, e.ang + 30] : [e.ang], L = e.len || 26;
    sets.forEach((ang, si) => {
      const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), open = smooth(clamp(dt / 0.05, 0, 1));
      for (let k = -1; k <= 1; k++) {
        const off = k * (e.gap || 5), ox = e.x - s * off, oy = e.y + c * off, len = L * (k ? 0.82 : 1) * open;
        for (let d = -len / 2; d <= len / 2; d += 0.5) {
          const w = 2 * d / Math.max(1, len), body = 1 - w * w;
          if (u > 0.45 && hash2(Math.round(d * 2), k + si * 3, e.seed) < (u - 0.45) * 2.2) continue;          // (splitting into flecks)
          const drop = u > 0.45 ? (u - 0.45) * 22 * hash2(Math.round(d), k, e.seed + 1) : 0, x = ox + c * d, y = oy + s * d + drop;
          const col = dt < 0.06 ? HU_ST[0] : u < 0.3 ? (body > 0.5 ? HU_ST[1] : HU_ST[2]) : u < 0.6 ? HU_ST[2] : HU_ST[3];
          huPx(q, x, y, col, 1 - u * 0.5);
          if (u < 0.3 && body > 0.35) { huPx(q, x - s, y + c, HU_ST[u < 0.12 ? 1 : 3], 0.75); huPx(q, x + s, y - c, HU_ST[4], 0.5); }
        }
      }
    });
    if (dt < 0.1) huGlow(q, e.x, e.y, (e.len || 26) * (e.cross ? 1.2 : 0.8), e.gold ? '255,210,120' : '200,190,255', 0.45 * (1 - dt / 0.1));
    q.globalAlpha = 1;
  },
  // Static crawling over her (the gathering before Storm Call): small jagged arcs that jump between points round
  // her head and wings, more and brighter as the call comes; a violet glow building on her crown.
  huStatic(q, e, u, dt, t) {
    const a = e.act;
    if (!a) return;
    const H = huPartAt(a, t, J => J.H(0, -2)), W = huPartAt(a, t, J => J.wingN.W);
    if (!H || !W) return;
    const f = Math.floor(t * 30), n = 1 + Math.floor(u * 4), k = easeIn(u);
    huGlow(q, H.x, H.y, 10 + 22 * k, '170,150,255', 0.12 + 0.3 * k);
    for (let i = 0; i < n; i++) {
      if (hash2(i, f, e.seed) < 0.35) continue;
      const P = i % 2 ? W : H, an = hash2(i, f, e.seed + 1) * TAU, r = 6 + 10 * hash2(i, f, e.seed + 2);
      huZag(q, P.x + Math.cos(an) * r, P.y + Math.sin(an) * r, P.x + Math.cos(an + 2) * r * 0.6, P.y + Math.sin(an + 2) * r * 0.6, i ? HU_ST[2] : HU_ST[1], 0.75 + 0.25 * k, e.seed + 3, f);
    }
    q.globalAlpha = 1;
  },
  // She lands: rain off the wet floor thrown up in a crown of solid jets, static forking out along the floor under it.
  // big: the crown higher and wider.
  huCrown(q, e, u, dt) {
    const R = e.big ? 46 : 30, f = Math.floor(dt * 30), n = e.big ? 8 : 5;
    if (dt < 0.1) huGlow(q, e.x, e.y - 4, R * 0.7, '150,130,255', 0.3 * (1 - dt / 0.1));
    if (dt < 0.4 && (dt < 0.2 || f % 2)) for (let i = 0; i < n; i++) {
      const h = j => hash2(i, j, e.seed), an = (i + 0.5 * h(1)) / n * TAU, reach = R * (0.75 + 0.6 * h(2)) * easeOut(clamp(dt / 0.1, 0, 1)), pts = [];
      for (let k = 0; k <= 7; k++) { const r = reach * k / 7, j = k % 7 ? (hash2(k, i * 3 + (f >> 1), e.seed) - 0.5) * 9 : 0; pts.push({ x: e.x + Math.cos(an) * r + j, y: e.y + Math.sin(an) * r * 0.3 + j * 0.35 }); }
      efStreak(q, pts, k => (dt < 0.16 ? 2 : 1.2) * (1 - k * 0.7), dt < 0.16 ? [HU_ST[3], HU_ST[0]] : [HU_ST[3], HU_ST[2]]);
    }
    efSplash(q, e, e.x, e.y, dt, [HU_WET[3], HU_WET[2], HU_WET[1], HU_WET[0]], e.seed + 7, { r: R * 0.72, h: e.big ? 40 : 24, n: e.big ? 34 : 20 });
  },
  // The mark she leaves on the floor: a dark wet ring, still crawling with a little static, drying out
  huScorch(q, e, u, dt) {
    const rx = e.r || 22, ry = rx * 0.28, f = Math.floor(dt * 15), a = 0.75 * (1 - smooth(clamp((u - 0.3) / 0.7, 0, 1)));
    for (let i = 0; i < 90; i++) {
      const an = i / 90 * TAU, rr = 1 - 0.25 * hash2(i, 1, e.seed), x = e.x + Math.cos(an) * rx * rr, y = e.y + Math.sin(an) * ry * rr;
      huPx(q, x, y, HU_ST[5], a);
      if (hash2(i, 2, e.seed) < 0.4) huPx(q, x * 0.9 + e.x * 0.1, y * 0.9 + e.y * 0.1, HU_ST[4], a * 0.75);
      if (hash2(i, f, e.seed + 3) < 0.04 && u < 0.6) huPx(q, x, y - 1, HU_ST[2], 1);
    }
    q.globalAlpha = 1;
  },
  // Water off the floor where the tail sweeps along it: solid jets, each thrown up as the tail reaches it, leaning its way
  huSpray(q, e, u, dt) {
    for (let i = 0; i < 6; i++) { const k = i / 5, T = dt - k * (e.sweep || 0.1); if (T > 0) efJets(q, lerp(e.x0, e.x1, k), e.y, T, [HU_WET[3], HU_WET[2], HU_WET[1], HU_WET[0]], e.seed + i * 5, { n: 3, v: 190 + 80 * k, w: 2.2, g: 900, wide: 0.25, dir: e.dir * 0.5 }); }
  },
  // The path of her tail's barb through the air: a crescent from where it is drawn now back along the way it came, a dark
  // rim, violet, and white along the cutting side; it thins away behind the swing
  huBarb(q, e, u, dt, t) {
    const a = e.act;
    if (!a || !View.of(a.actor)) return;
    const now = View.dispTime ? View.dispTime(a, t) : t, end = Math.min(now, e.t1), from = Math.max(e.t0, lerp(e.t0, e.t1, clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1))), pts = [];
    if (e.claw) return huClaws(q, e, a, from, end, clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1));
    const tip = J => J.tail[J.tail.length - 1], v = View.of(a.actor), at = huPartAt(a, end, tip, true), dr = v.st && v.st.huTip, fc = Math.cos(((v.p && v.p.yaw) || 0) * D2R) * (((v.p && v.p.fl) || 0) > 0.5 ? -1 : 1);
    if (dr && at && (t <= e.t1 || !e.o)) e.o = { x: clamp(v.x + dr.x * fc - at.x, -40, 40), y: clamp(v.y + dr.y - at.y, -40, 40) };
    const ox = e.o ? e.o.x : 0, oy = e.o ? e.o.y : 0;
    for (let i = 0; i <= 30; i++) { const f = i / 30, P = huPartAt(a, lerp(from, end, f), tip, true); if (P) pts.push({ x: P.x + ox * f, y: P.y + oy * f }); }
    // (no corners: a whip's path is round)
    for (let g = 0; g < 5; g++) for (let i = 1; i < pts.length - 1; i++) pts[i] = { x: (pts[i - 1].x + pts[i].x * 2 + pts[i + 1].x) / 4, y: (pts[i - 1].y + pts[i].y * 2 + pts[i + 1].y) / 4 };
    if (pts.length > 2) efStreak(q, pts, k => (e.w || 5) * Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.62) * (1 - 0.6 * u), [HU_ST[4], HU_ST[3], HU_ST[2], HU_ST[0]]);
  },
  // The barb cracks like a whip: a small hard star of her violet, four long points and four short, and a ring of
  // static ticks thrown off it
  huSnap(q, e, u, dt) {
    const k = 1 - easeOut(u), r = (e.r || 12) * (0.5 + 0.5 * easeOut(clamp(dt / 0.05, 0, 1)));
    huGlow(q, e.x, e.y, r * 1.6, '200,180,255', 0.5 * k);
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU + 0.2, L = (i % 2 ? 0.45 : 1) * r * k;
      for (let d = 0; d <= L; d += 0.5) huPx(q, e.x + Math.cos(an) * d, e.y + Math.sin(an) * d, d < L * 0.35 ? HU_ST[0] : d < L * 0.7 ? HU_ST[1] : HU_ST[3], 1);
    }
    for (let i = 0; i < 10; i++) { const an = hash2(i, 1, e.seed) * TAU, d = r * (1.1 + u * 1.4); huPx(q, e.x + Math.cos(an) * d, e.y + Math.sin(an) * d, HU_ST[2], 1 - u); }
    q.globalAlpha = 1;
  },
  // The stoop: the air she tears down with her, long streaks closing in round the one she falls on
  huStoop(q, e, u, dt) {
    for (let i = 0; i < 9; i++) {
      const h = j => hash2(i, j, e.seed), x = e.x + ((i + 0.5) / 9 * 2 - 1) * lerp(62, 22, u), y1 = e.y - 190 + (190 + 40 * h(1)) * easeIn(clamp(u * 1.2 - 0.25 * h(2), 0, 1)), L = 34 + 60 * u;
      if (y1 > e.y - 2) continue;
      efStreak(q, [{ x: x + (x - e.x) * 0.5, y: y1 - L }, { x, y: y1 }], k => 1.6 * k, [HU_WET[2], HU_WET[0]]);
    }
  },
  // Wing Buffet's wind: crescents of torn air off her downstroke, bowed the way they go, long tails streaming back from
  // both ends. path: the front's place in time (it meets each of them as their blow lands)
  huBand(q, e, u, dt, t) {
    for (let b = 0; b < 4; b++) {
      const h = j => hash2(b, j, e.seed), T = t - b * 0.055, x = e.path(T), r = [38, 27, 33, 20][b], cy = e.y + [2, -24, 24, -2][b], fade = 1 - smooth(clamp((dt - e.life * 0.6) / (e.life * 0.4), 0, 1));
      if (dt < b * 0.055 || fade < 0.1) continue;
      const pts = [];
      for (let k = 0; k <= 20; k++) { const v = k / 20 * 2 - 1, back = Math.pow(Math.abs(v), 2.2); pts.push({ x: x - e.dir * back * r * (v > 0 ? 2.3 : 1.5), y: cy + v * r * (0.62 + 0.1 * h(1)) + Math.sin(v * 3 + T * 9) * 1.5 }); }
      efStreak(q, pts, k => (b ? 3.6 : 5.6) * Math.pow(Math.sin(clamp(k, 0.02, 0.98) * Math.PI), 1.5) * fade, ['#2a3050', '#5a6488', '#a0aad0', '#eef2ff']);
    }
  },
});
// Laid over her old effects (the shadows, cloud, bolts, rain and dust stay): what each move adds
{
  const old = ART.hunterHU.actFx;
  ART.hunterHU.actFx = function (V, a, t, due, dir) {
    old.call(this, V, a, t, due, dir);
    const tv = V.of(a.target), t0 = a.t0, STORM = [150, 130, 255], GOLD = [255, 200, 90], id = a.id;
    if (!tv) return;
    const L1 = (V.lights || []), light = o => L1.push(o);
    // her landings (Out of the Storm, Skyfall, Let Fall): the stoop's streaks, then the crown of rain and a wet mark
    const land = (key, T, x, big) => {
      if (due('n43st' + key, T - 0.36)) Fx.kind('huStoop', { x, y: tv.y, t0: T - 0.36, life: 0.38, seed: 3 });
      if (!due('n43' + key, T)) return;
      Fx.kind('huCrown', { x, y: tv.y + 1, big, t0: T, life: 0.7, seed: 5 + (big ? 1 : 0) });
      Fx.kind('huScorch', { x, y: tv.y + 1, r: big ? 26 : 18, t0: T, life: 2.6, seed: 9 });
      if (typeof HeroFx !== 'undefined' && big) HeroFx.flashes.push({ t0: T, life: 0.06, col: '#e2deff', a: 0.22 });
      light({ x, y: tv.y - 4, r: big ? 70 : 50, col: STORM, a: 0.3, t0: T, life: 0.3 });
    };
    if (id === 'huEnter' || id === 'huSky') { const b = a.blows[0]; if (b) land('land', b.L, tv.x, true); }
    if (id === 'huLet') { const b = a.blows[0]; if (b) land('land', b.L, tv.x, false); }
    // Talon Rake: her gold eye flares as she rears; each rake leaves torn air on them; the clutch tears it both ways
    if (id === 'huRake') {
      const b0 = a.blows[0];
      if (b0 && due('n43eye', b0.L - 0.44)) { const H = huPartAt(a, b0.L - 0.3, J => J.H(4, -1)); if (H) light({ x: H.x, y: H.y, r: 26, col: GOLD, a: 0.4, t0: b0.L - 0.44, life: 0.3 }); }
      a.blows.forEach((b, i) => {
        if ((a.done && i >= a.bi) || !due('n43g' + i, b.L)) return;
        const last = i === 2, ang = i === 1 ? 62 : 118;          // (down and through, one way then the other: the feet swap)
        Fx.kind('huGash', { x: tv.x, y: tv.y - 22, ang: dir < 0 ? 180 - ang : ang, len: last ? 34 : 26, cross: last, gold: last, t0: b.L, life: last ? 0.6 : 0.42, seed: 20 + i });
        Fx.burst({ x: tv.x, y: tv.y - 22, r: last ? 14 : 9, t0: b.L, tones: [HU_ST[0], HU_ST[1], HU_ST[2], HU_ST[3], HU_ST[4], HU_ST[5]] });
        light({ x: tv.x, y: tv.y - 22, r: last ? 46 : 30, col: last ? GOLD : STORM, a: last ? 0.34 : 0.22, t0: b.L, life: 0.14 });
        if (last) V.shake = { t0: b.L, amp: 4, dir, len: 0.22 };
      });
    }
    // False Dive: the rake from behind them tears the air the other way
    // her talons' own paths, through every rake and the snatch: whichever foot is drawn reaching them
    if (id === 'huRake' || id === 'huFeint' || id === 'huSnatch') a.blows.forEach((b, i) => {
      const v = V.of(b.tgt || a.target); if (!v || b.def.let || (a.done && i >= a.bi) || !due('n43ta' + i, b.L - 0.14)) return;
      const off = pk => { const P = huPartAt(a, b.L, pk, true); return P ? Math.hypot(P.x - v.x, P.y - v.y + 22) : 1e9; }, pk = off(J => J.foot) <= off(J => J.footF) ? J => J.foot : J => J.footF;
      Fx.kind('huBarb', { act: a, claw: true, pick: pk, t0: b.L - 0.12, t1: b.L + 0.03, life: 0.27 });
    });
    if (id === 'huFeint') { const b = a.blows[0]; if (b && !(a.done && a.bi < 1) && due('n43g', b.L)) { Fx.kind('huGash', { x: tv.x, y: tv.y - 22, ang: dir < 0 ? 62 : 118, len: 30, t0: b.L, life: 0.5, seed: 27 }); Fx.burst({ x: tv.x, y: tv.y - 22, r: 11, t0: b.L, tones: HU_ST }); light({ x: tv.x, y: tv.y - 22, r: 36, col: STORM, a: 0.26, t0: b.L, life: 0.14 }); } }
    // Tail Lash: water thrown off the floor under the sweep; the barb cracks at the end of the sweep and of the whip
    if (id === 'huLash') {
      const b0 = a.blows[0], b1 = a.blows[1];
      if (b0 && due('n43sp', b0.L - 0.06)) Fx.kind('huSpray', { x0: V.strikeAt(a).x - dir * 6, x1: tv.x + dir * 20, y: tv.y, dir, sweep: 0.12, t0: b0.L - 0.06, life: 0.6, seed: 31 });
      // (the barb's own path, through each swing and a little past it)
      [b0, b1].forEach((b, i) => { if (b && due('n43ba' + i, b.L - 0.14)) Fx.kind('huBarb', { act: a, t0: b.L - (i ? 0.07 : 0.12), t1: b.L + 0.05, life: 0.34 }); });
      [b0, b1].forEach((b, i) => {
        if (!b || (a.done && i >= a.bi) || !due('n43sn' + i, b.L)) return;
        const tip = huPartAt(a, b.L, J => J.tail[J.tail.length - 1]) || { x: tv.x, y: tv.y - 20 };
        const x = lerp(tip.x, tv.x, 0.5), y = lerp(tip.y, tv.y - (i ? 26 : 10), 0.5);
        Fx.kind('huSnap', { x, y, r: i ? 14 : 10, t0: b.L, life: 0.22, seed: 33 + i });
        light({ x, y, r: 34, col: STORM, a: 0.28, t0: b.L, life: 0.12 });
        if (i) V.shake = { t0: b.L, amp: 3, dir: 0, len: 0.16 };
      });
    }
    // Wing Buffet: the downstroke's wind seen as bands of air rolling out over the party
    if (id === 'huBuffet') { const b = a.blows[0]; if (b && due('n43band', b.L - 0.16)) { const at = [[b.L - 0.16, V.of(a.actor).x + dir * 36]].concat(a.blows.map(q2 => [q2.L, (V.of(q2.tgt || a.target) || tv).x])); Fx.kind('huBand', { path: T => { let i = 1; while (i < at.length - 1 && T > at[i][0]) i++; const A = at[i - 1], B = at[i], x = lerp(A[1], B[1], (T - A[0]) / Math.max(0.01, B[0] - A[0])); return T > at[at.length - 1][0] ? at[at.length - 1][1] + dir * 300 * (T - at[at.length - 1][0]) : x; }, y: a.actor.y - 22, dir, t0: b.L - 0.16, life: 0.95, seed: 41 }); light({ x: V.of(a.actor).x, y: a.actor.y - 60, r: 120, col: [120, 130, 180], a: 0.14, t0: b.L - 0.1, life: 0.3 }); } }
    // Storm Call: static crawls over her as she rears and calls (the gathering); each bolt leaves a crown and a mark
    if (id === 'huStorm') {
      const b0 = a.blows[0];
      if (b0 && due('n43stat', t0)) Fx.kind('huStatic', { act: a, t0, life: b0.L - t0 + 0.05, seed: 51 });
      a.blows.forEach((b, i) => {
        if ((a.done && i >= a.bi) || !due('n43bolt' + i, b.L - 0.04)) return;
        Fx.kind('huCrown', { x: tv.x, y: tv.y + 1, big: i === 2, t0: b.L - 0.04, life: 0.5, seed: 60 + i });
        if (i === 0 || i === 2) Fx.kind('huScorch', { x: tv.x, y: tv.y + 1, r: 14 + i * 3, t0: b.L - 0.04, life: 2, seed: 64 + i });
      });
    }
    // Snatch: her talons glint gold over them as she hangs, the moment before she drops
    if (id === 'huSnatch') { const b = a.blows[0]; if (b && due('n43tg', b.L - 0.3)) { const f = huPartAt(a, b.L - 0.3, J => J.foot); if (f) { light({ x: f.x, y: f.y, r: 22, col: GOLD, a: 0.4, t0: b.L - 0.3, life: 0.2 }); Fx.kind('huSnap', { x: f.x, y: f.y, r: 7, t0: b.L - 0.3, life: 0.16, seed: 71 }); } } }
  };
}

// ---------------------------------------------------------------- her sounds
Object.assign(SOUNDS, {
  // one beat of her wings: a deep whump of air, heavier than her flock's
  huBeat(S, t) {
    S.swish(t, { dur: 0.34, f0: 160, fp: 520, f1: 220, q: 0.9, gain: 0.16, peak: 0.35, pan: 0.3 });
    S.thump(t + 0.1, { f0: 70, f1: 40, dur: 0.22, gain: 0.12 });
    S.noise(t + 0.06, 0.2, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.08, attack: 0.04 });
  },
  // her screech: lower and rougher than the Duskwing's, with a rattle in it
  huScreech(S, t) {
    S.tone(t, 0.42, { type: 'sawtooth', f0: 720, f1: 430, gain: 0.07, attack: 0.03, air: 0.4 });
    S.noise(t, 0.42, { filter: 'bandpass', f0: 1500, f1: 900, q: 4, gain: 0.1, attack: 0.03, air: 0.4 });
    S.scrape(t, { dur: 0.4, f0: 1200, f1: 700, q: 3, gain: 0.06, flutter: 55, peak: 0.25 });
  },
  // the stoop out of the sky: wind tearing past her folded wings, rising to the landing
  huStoop(S, t) {
    S.swish(t, { dur: 0.62, f0: 260, fp: 2600, f1: 2000, q: 1.1, gain: 0.12, peak: 0.95, pan: 0.6 });
    S.noise(t, 0.6, { filter: 'highpass', f0: 1200, f1: 3200, gain: 0.05, attack: 0.5 });
  },
  // her whole weight landing
  huLand(S, t) {
    S.burst(t, { dur: 0.03, f: 2600, type: 'highpass', gain: 0.18 });
    S.burst(t, { dur: 0.55, f: 800, f1: 90, type: 'lowpass', gain: 0.34 });
    S.thump(t, { f0: 85, f1: 34, dur: 0.48, gain: 0.38 });
    S.debris(t + 0.03, 5, 0.3, 800, 2000, 0.04);
  },
  // the tail: a heavy whip through the air and the crack of the barb
  huLash(S, t) {
    S.swish(t, { dur: 0.3, f0: 240, fp: 1800, f1: 900, q: 1.4, gain: 0.15, peak: 0.85, pan: 0.5 });
    S.burst(t + 0.28, { dur: 0.02, f: 3800, type: 'highpass', gain: 0.14 });
  },
  // Wing Buffet: the great downstroke, a roar of wind that rolls across
  huBuffet(S, t) {
    S.swish(t + 0.3, { dur: 0.9, f0: 120, fp: 900, f1: 260, q: 0.7, gain: 0.22, peak: 0.3, pan: -0.6 });
    S.noise(t + 0.4, 1.0, { filter: 'bandpass', f0: 500, f1: 220, q: 1.2, gain: 0.16, attack: 0.08 });
    S.thump(t + 0.5, { f0: 60, f1: 32, dur: 0.4, gain: 0.2 });
  },
  // Snatch: her claws closing, a grunt of effort
  huSnatch(S, t) {
    S.swish(t, { dur: 0.3, f0: 300, fp: 1400, f1: 600, q: 1.2, gain: 0.12, peak: 0.85, pan: 0.2 });
    S.burst(t + 0.31, { dur: 0.05, f: 1800, q: 2, gain: 0.12 });
    S.tone(t + 0.32, 0.2, { type: 'sawtooth', f0: 220, f1: 160, gain: 0.05, attack: 0.02 });
  },
  // the grab knocked aside: claws on steel, and her shriek of surprise
  huKnock(S, t) {
    S.ring(t, { f: 2100, dur: 0.25, gain: 0.05, parts: [1, 2.41], vary: 0.03 });
    S.burst(t, { dur: 0.03, f: 4000, type: 'highpass', gain: 0.12 });
    S.tone(t + 0.05, 0.25, { type: 'sawtooth', f0: 900, f1: 1300, gain: 0.05, attack: 0.02 });
  },
  // Let Fall: wind past them as they fall
  huDrop(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 1500, f1: 1200, q: 1.2, gain: 0.08, peak: 0.95, pan: 0 }); },
  // lightning crawling over her crown
  huCrackle(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.07 + Math.random() * 0.03, { dur: 0.012, f: 5000 + Math.random() * 2000, type: 'highpass', gain: 0.05 }); },
  // far thunder: a long low roll, quiet
  huFarThunder(S, t) {
    S.burst(t, { dur: 1.6, f: 380, f1: 60, type: 'lowpass', gain: 0.12 });
    for (let i = 0; i < 3; i++) S.burst(t + 0.3 + i * 0.3 + Math.random() * 0.1, { dur: 0.35, f: 260, f1: 70, type: 'lowpass', gain: 0.07 });
  },
});

// she is the hunter the game draws (act2.js's recoloured Duskwing is the fallback)
ART.hunter = ART.hunterGC = ART.hunterHU;
// (smoothing pass) the keys run on; her tail, neck and wings follow on their own springs (wyvFollow)
smoothArt(ART.hunterHU, { hold: { hov: 1.5, lean: 1.5 } });

// ---------------------------------------------------------------- (plan 30) how she falls
// The Hunter does not crash. Beaten, she gives two slow, failing wingbeats that let her down instead of holding her
// up, sets her feet on the floor, and stands a moment with her wings half open; then she folds one wing over herself
// the way she would over the nest, lowers her neck and lays her head down on the floor, the gold eye closing last.
// With her down the storm thins and goes (huStormK); one last far roll of thunder sees it off.
Object.assign(HU_POSES, {
  lfFail: huPose({ hov: 30, lean: -20, wing: 96, flap: 0, spread: 0.8, talon: 0.5, neck: -0.4, mouth: 0.5, tailA: 0.3, yaw: 18 }),
  lfFailD: huPose({ hov: 14, lean: -6, wing: -10, flap: 0, spread: 0.9, talon: 0.6, neck: -0.1, mouth: 0.3, tailA: 0.4, yaw: 20 }),
  lfSet: huPose({ hov: 2, lean: 4, wing: 50, flap: 0, spread: 0.6, talon: 0.3, neck: 0.3, look: 10, mouth: 0.2, tailA: -0.2, yaw: 20 }),
  lfFold: huPose({ hov: 1, lean: 8, wing: 20, flap: 0, fold: 0.35, neck: 0.8, look: 24, mouth: 0.1, tailA: -0.4, tailCurl: 0.2, yaw: 20 }),
  lfRest: huPose({ hov: 1, lean: 6, wing: -20, flap: 0, fold: 0.55, neck: 1.25, look: 40, mouth: 0, tailA: -0.5, tailCurl: 0.4, yaw: 20 }),
});
FALL.hunter = {
  len: 1.8, lie: 0.6,
  keys: [[0, 'lfFail', 0], [0.22, 'lfFailD', 0.22], [0.44, 'lfFail', 0.22], [0.7, 'lfSet', 0.26, 'in'], [0.92, 'lfSet', 0], [1.3, 'lfFold', 0.38], [1.8, 'lfRest', 0.5]],
  cues: [[0.2, () => Sfx.play('huBeat')], [0.6, () => Sfx.play('huBeat')],
    [0.7, (V, v, t) => { Sfx.play('huLand'); Fx.dust({ x: v.u.x - 20, y: v.u.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.u.x + 20, y: v.u.y, dir: 1, n: 6, t0: t }); LIFE.shake(V, t, 2, 0.25); }],
    [1.3, () => Sfx.play('huBeat')],
    [1.7, (V, v, t) => { Sfx.play('huFarThunder'); Fx.dust({ x: v.u.x - 36, y: v.u.y, dir: -1, n: 3, t0: t }); }]],
};
