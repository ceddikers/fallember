'use strict';
// THE BELL WARDENS, rebuilt (plan 23): how their new fight looks. Moves and rules: js/foes/warden2-moves.js; bodies
// and the moves kept from before: js/foes/warden.js. Effects at Sable's level (the user, 2026-12-07): every blow has a
// gathering wind-up and a layered landing (a flash, the bronze ring of sound, a mark left on the floor), the stage's
// light answers the bells, and the Full Peal is a set piece with its own camera, slow motion and dark. Their colours:
// the bells' green bronze, the pale green-white of the ringing, the house's gold. From the fight clock and hashed noise.

// ---------------------------------------------------------------- new poses
{
  const T = BWT_POSES, Q = BWQ_POSES;
  // Pendulum: the bell let out on the whole chain, swung low across the floor, forward and back
  T.pdSet = bwT(6, -25, 96, 7, { adv: 1, ff: 8, fb: -7, drop: 3, lean: 1 });
  T.pdLet = bwT(-2, -22, 148, 18, { adv: 1, ff: 9, fb: -9, drop: 5, lean: -4, tip: 5, lw: 0 });
  // (v0.89.1, plan 43) the bell set going in two short pumps, his weight rocking with it, before it is let right out
  T.pdPump1 = bwT(12, -27, 46, 9, { adv: 1, ff: 9, fb: -7, drop: 1, lean: 4, tip: -2, lw: 0 });
  T.pdPump2 = bwT(13, -29, 34, 12, { adv: 1, ff: 10, fb: -7, drop: 1, lean: 5, tip: -4, lw: 0 });
  T.pdFwd = bwT(12, -26, 40, 22, { adv: 1, ff: 9, fb: -7, drop: 3, lean: 3, tip: -2, lw: 0 });
  T.pdFwd2 = bwT(15, -27, 16, 24, { adv: 1, ff: 10, fb: -7, drop: 3, lean: 5, tip: -4, lw: 0, ring: 1 });
  T.pdBack = bwT(1, -23, 130, 22, { adv: 1, ff: 9, fb: -8, drop: 4, lean: -2, tip: 4, lw: 0 });
  T.pdBack2 = bwT(-3, -22, 164, 24, { adv: 1, ff: 8, fb: -8, drop: 4, lean: -3, tip: 6, lw: 0, ring: 1 });
  // (the bell carries on up to the end of its chain and drags him after it, then he hauls it round again)
  T.pdHangF = bwT(17, -31, -6, 24, { adv: 1, ff: 12, fb: -6, drop: 1, lean: 8, tip: -9, lw: 0, ring: 0.6 });
  T.pdHangB = bwT(-6, -25, 184, 24, { adv: 1, ff: 8, fb: -11, drop: 5, lean: -8, tip: 8, lw: 0, ring: 0.6 });
  T.pdReel = bwT(7, -28, 84, 9, { adv: 1, ff: 7, fb: -6, drop: 2, lean: 1, ring: 0.4 });
  // Shelter: he turns to her and lifts the bell up and over her like a roof
  T.shTurn = bwT(5, -26, 96, 7, { ff: 6, fb: -5, drop: 2, fl: 0 });
  T.shLift = bwT(-2, -46, -100, 10, { ff: 7, fb: -6, drop: 0, lean: -2, tip: -8, bz: 0, lw: 0, fl: 0 });
  T.shRoof = bwT(-8, -44, -160, 12, { ff: 7, fb: -7, drop: 1, lean: -3, tip: -6, bz: 0, lw: 0, fl: 0, ring: 0.5 });
  // Ring Out: she runs round behind them (bk: carried past; fl 0: turned back to face them) and strikes from there
  Q.roRun1 = bwQ(2, -17, 130, 1, -16, 60, { adv: 1, bk: 0.5, ff: 7, fb: -6, drop: 2, lean: 3, tip: 4, fl: 0.5 });
  Q.roBA = bwQ(-5, -19, -165, 2, -15, 80, { adv: 1, bk: 1, ff: 5, fb: -6, drop: 2, lean: -1, tip: -4, fl: 0 });
  Q.roB = bwQ(13, -19, 8, -4, -14, 120, { adv: 1, bk: 1, ff: 8, fb: -5, drop: 3, lean: 4, tip: 8, ring: 1, fl: 0 });
  Q.roBF = bwQ(12, -14, 50, -3, -16, 140, { adv: 1, bk: 1, ff: 8, fb: -5, drop: 3, lean: 4, tip: 6, ring: 0.5, fl: 0 });
  Q.roRun2 = bwQ(5, -17, 50, -4, -16, 140, { adv: 1, bk: 0.5, ff: -4, fb: 7, drop: 1, lean: 3, tip: 4, ffy: 2, fl: 0.5 });
  // Wrong Note: the bells held to her ears, humming; lifted out
  Q.wnHum = bwQ(3, -28, 100, 2, -29, 80, { ff: 4, fb: -4, drop: 1, tip: -6 });
  Q.wnLift = bwQ(10, -30, 30, -6, -30, 150, { ff: 6, fb: -4, drop: 0, tip: -10, ring: 0.6 });
  // Last Peal: a breath; both bells rung high and hard, over and over; spent, bent over after
  Q.lpBreath = bwQ(3, -16, 100, -2, -16, 96, { ff: 4, fb: -4, drop: 2, tip: 10, lean: 2 });
  Q.lpRing1 = bwQ(14, -34, -20, 12, -35, -30, { ff: 8, fb: -6, drop: 1, lean: 2, tip: -14, ring: 1 });
  Q.lpRing2 = bwQ(10, -36, -60, 14, -33, -10, { ff: 8, fb: -6, drop: 1, lean: 3, tip: -12, ring: 1 });
  // (before the first, right down with both bells behind her; after each, her arms dropped with the weight of it)
  Q.lpSink = bwQ(-8, -29, -134, -9, -30, -116, { ff: 6, fb: -7, drop: 6, lean: -4, tip: -2 });
  Q.lpSag = bwQ(11, -18, 52, 6, -19, 60, { ff: 8, fb: -6, drop: 5, lean: 5, tip: 8, ring: 0.5 });
  Q.lpSpent = bwQ(6, -8, 100, -2, -9, 96, { ff: 5, fb: -4, drop: 6, lean: 4, tip: 22 });
  // (v0.89.1, plan 43: she froze bent over for a second) getting her breath back, shoulders going
  Q.lpPant = bwQ(5, -10, 96, -1, -11, 92, { ff: 5, fb: -4, drop: 4, lean: 2, tip: 8 });
  Q.lpPant2 = bwQ(6, -7, 104, -3, -8, 99, { ff: 5, fb: -4, drop: 7, lean: 5, tip: 27 });
}
ART.bwtall.bw2 = true;

// ---------------------------------------------------------------- colours, pixels
const BW2_TONE = ['#ffffff', '#e8fff4', '#9ef0cc', '#3ab08a', '#155a46'], BW2_GOLD = ['#ffffff', '#fff0b0', '#e8b84a', '#8a5a18'];
const BW2_LIGHT = [160, 255, 215], BW2_WARM = [255, 225, 150];
const bw2Q = a => Math.round(clamp(a, 0, 1) * 4) / 4;
function bw2Px(q, x, y, c, a = 1) { const A = bw2Q(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }

// ---------------------------------------------------------------- effect kinds
// The bronze ring of a great strike: a thick ring of sound flattened on the floor, a second one inside it, the air
// shimmering (short radial ticks), breaking into arcs as it fades
FX_FLOOR.add('bw2Floor');
FX_KINDS.bw2Floor = function (q, e, u) {
  for (let j = 0; j < 2; j++) {
    const uj = clamp(u * 1.15 - j * 0.15, 0, 1); if (uj <= 0) continue;
    const r = lerp(e.r0 || 6, e.r1 * (1 - j * 0.3), easeOut(uj)), n = Math.ceil(r * 6), w = Math.max(1, Math.round(4 * (1 - uj)));
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU; if (uj > 0.45 && hash2(i >> 2, j, e.seed) < (uj - 0.45) * 1.8) continue;
      for (let d = 0; d < w; d++) bw2Px(q, e.x + Math.cos(a) * (r - d), e.y + Math.sin(a) * (r - d) * 0.28, (e.T || BW2_TONE)[Math.min(4, d + j + (uj > 0.6 ? 1 : 0))], 1 - uj * 0.5);
    }
  }
};
// Sound in the air: thin rings of the ringing, rippling out from a bell, each a broken circle (the bell's voice)
// (v0.89.1, plan 43: broken dots before.) Each ring is three long strokes, fat in the middle, turning as they open
FX_KINDS.bw2Air = function (q, e, u) {
  const T = e.T || BW2_TONE;
  for (let j = 0; j < (e.n || 3); j++) {
    const uj = clamp(u * 1.3 - j * 0.14, 0, 1); if (uj <= 0 || uj >= 0.98) continue;
    const r = lerp(Math.min(12, e.r1 * 0.5), e.r1, easeOut(uj));
    for (let s = 0; s < 3; s++) {
      const a0 = s / 3 * TAU + hash2(s, j, e.seed) * 0.8 + uj * (j % 2 ? -0.9 : 0.9), len = 1.7 * (1 - 0.5 * uj), pts = [];
      for (let i = 0; i <= 12; i++) { const a = a0 + len * i / 12; pts.push({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r * 0.9 }); }
      efStreak(q, pts, k => Math.min(2.8 - j * 0.6, r * 0.09) * (1 - uj * 0.8) * Math.sin(clamp(k, 0.05, 0.95) * Math.PI) + 0.2, [T[3], T[2], T[0]]);
    }
  }
};
// A bell's flash at the moment it's struck: a starburst of long thin rays in the bell's colour, quick
// (v0.89.1, plan 43: tapered rays, long and short by turns, letting go of the middle as they fly)
FX_KINDS.bw2Flash = function (q, e, u) {
  const n = Math.round((e.n || 12) * 0.6), k = 1 - u, T = e.T || BW2_TONE;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + e.seed, L = (e.r || 26) * (i % 2 ? 0.65 : 1.15) * (0.6 + 0.4 * hash2(i, e.seed, 1)), r1 = L * easeOut(clamp(u * 2.5, 0.2, 1)), r0 = r1 * smooth(clamp((u - 0.1) / 0.9, 0, 1)), c = Math.cos(a), s = Math.sin(a);
    efStreak(q, [{ x: e.x + c * r0, y: e.y + s * r0 }, { x: e.x + c * r1, y: e.y + s * r1 }], z => (i % 2 ? 1 : 1.9) * k * (1 - z) + 0.2, [T[3], T[2], T[0]]);
  }
};
// (v0.89.1, plan 43) A bell on the swing: the crescent its mouth leaves through the air, worked out from the bell itself as
// she swings it; bronze-green, white along the leading edge. which: the near or far hand bell of the quick one
const bw2BellAt = (tall, p, which) => { const G = tall ? bwTallRig(p) : bwQuickRig(p); return tall ? G.bell : which === 'far' ? G.bF.mid : G.bN.mid; };
FX_KINDS.bw2Swing = function (q, e, u, dt, t) {
  const v = View.of(e.act.actor); if (!v || !v.p) return;
  const tall = v.art === ART.bwtall, K = actionKeys(e.act), P = tall ? BWT_POSES : BWQ_POSES, at = View.dispTime ? View.dispTime(e.act, t) : t, out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), from = lerp(e.t0, e.t1, out * 0.94), to = Math.max(from, Math.min(at, e.t1));
  const full = p => Object.assign({}, P.idle, p), now = bw2BellAt(tall, full(poseAt(K, P, 'idle', at)), e.which), real = bw2BellAt(tall, full(v.p), e.which);
  if (t < e.t1 || !e.o) e.o = { x: v.x, y: v.y, dx: clamp(real.x - now.x, -14, 14), dy: clamp(real.y - now.y, -14, 14), m: v.flip ? -1 : 1 };
  const o = e.o, w = tall ? 6 : 3.4, pts = [];
  for (let i = 0; i <= 18; i++) { const b = bw2BellAt(tall, full(poseAt(K, P, 'idle', lerp(from, to, i / 18))), e.which), f = i / 18; pts.push({ x: o.x + (b.x + o.dx * f) * o.m, y: o.y + b.y + o.dy * f + (tall ? 5 : 2) }); }
  if (Math.hypot(pts[0].x - pts[18].x, pts[0].y - pts[18].y) < 5) return;
  efStreak(q, pts, k => w * Math.sin(clamp(Math.pow(k, 1.3) * 0.95 + 0.02, 0, 1) * Math.PI) * (1 - 0.7 * out), [BW2_TONE[4], BW2_TONE[3], BW2_TONE[2], BW2_TONE[0]]);
};
// The long chain's arc: where the bell went on its swing, a fading band of bronze light with sparks off its edge
FX_KINDS.bw2Arc = function (q, e, u, dt) {
  const k = 1 - smooth(u);
  for (let s = 0; s < 3; s++) for (let i = 0; i <= 50; i++) {
    const f = i / 50, a = lerp(e.a0, e.a1, f) * D2R, r = e.r - s * 3, x = e.x + Math.cos(a) * r * e.dir, y = e.y + Math.sin(a) * r;
    if (f > clamp(dt / 0.12, 0, 1)) break;
    bw2Px(q, x, y, s === 0 ? '#ffffff' : BW2_TONE[1 + s], k * (0.4 + 0.6 * f));
  }
};
// The dome of Shelter: the great bell's shape over her, see-through bronze, a slow shimmer moving round its edge
FX_KINDS.bw2Dome = function (q, e, u, dt, t) {
  const h = 46, w = 20, A = e.a == null ? 1 : e.a;
  for (let y = 0; y <= h; y++) {
    const f = y / h, half = w * (0.35 + 0.65 * Math.pow(f, 0.7));
    for (const s of [-1, 1]) bw2Px(q, e.x + s * half, e.y - h + y, Math.floor(t * 10 + y / 4) % 5 === 0 ? '#ffffff' : BW2_TONE[2], A * 0.75);
  }
  for (let x = -w; x <= w; x++) bw2Px(q, e.x + x, e.y, BW2_GOLD[2], A * 0.8);
  for (let i = 0; i < 18; i++) { const f = hash2(i, 1, 77), y = e.y - h * f, half = w * (0.35 + 0.65 * Math.pow(f, 0.7)) * (hash2(i, 2, 77) * 2 - 1); bw2Px(q, e.x + half, y, BW2_TONE[3], A * 0.3); }
};
// The tuned bell: a small bell of light over a warden's head, glowing, its sound rings coming off it
FX_KINDS.bw2Tune = function (q, e, u, dt, t) {
  const A = e.a == null ? 1 : e.a, p = 0.6 + 0.4 * Math.sin(t * 6);
  for (let y = 0; y < 6; y++) { const half = Math.round(1 + y * 0.6); for (let x = -half; x <= half; x++) bw2Px(q, e.x + x, e.y + y, x === -half || y === 5 ? '#ffffff' : BW2_TONE[2], A * p); }
  bw2Px(q, e.x, e.y - 1, BW2_GOLD[2], A);
  const r = 5 + ((t * 10) % 8); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; bw2Px(q, e.x + Math.cos(a) * r, e.y + 3 + Math.sin(a) * r * 0.8, BW2_TONE[3], A * (1 - (r - 5) / 8) * 0.8); }
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  // a duet: the two bells struck together, a sweet fifth
  bw2Duet(S, t) { S.ring(t, { f: 523, dur: 1.4, gain: 0.07, parts: [1, 2.01, 2.99] }); S.ring(t + 0.03, { f: 784, dur: 1.2, gain: 0.06, parts: [1, 2.0, 3.0] }); },
  // in tune: a soft hum rising
  bw2Tune(S, t) { S.ring(t, { f: 660, dur: 0.8, gain: 0.04, parts: [1, 2.0], bend: 1.04 }); },
  // knocked out of tune: a note bent down and choked
  bw2Detune(S, t) { S.ring(t, { f: 660, dur: 0.5, gain: 0.05, parts: [1, 2.13, 3.4], bend: 0.8 }); S.burst(t, { dur: 0.03, f: 2000, q: 3, gain: 0.12 }); },
  // the bell rings back off Shelter
  bw2Shelter(S, t) { S.ring(t, { f: 220, dur: 1.6, gain: 0.1, parts: [1, 2.01, 2.4, 3.0, 4.2] }); S.thump(t, { f0: 120, f1: 60, dur: 0.3, gain: 0.25 }); },
  // the huge peal: a deep bell under everything, the floor shaking
  bw2Peal(S, t) { S.ring(t, { f: 98, dur: 3.2, gain: 0.16, parts: [1, 2.0, 2.4, 3.0, 4.07, 5.2] }); S.thump(t, { f0: 70, f1: 30, dur: 0.8, gain: 0.4 }); S.burst(t, { dur: 0.6, f: 300, f1: 80, type: 'lowpass', gain: 0.2 }); },
});

// ---------------------------------------------------------------- each frame: the tune over a head, the dome over her
{
  for (const A of [ART.bwtall, ART.bwquick]) {
    const st0 = A.state;
    A.state = function (v, p, t, a) {
      if (st0) st0.call(this, v, p, t, a);
      const u = v.u; if (u.down || !(KITS[u.kind] && KITS[u.kind].tuneRule)) return;
      v.bw2TuneK = lerp(v.bw2TuneK || 0, u.tune ? 1 : 0, 0.15);
      if (v.bw2TuneK > 0.05) Fx.kind('bw2Tune', { x: v.x, y: v.y + (v.lift || 0) - (A === ART.bwtall ? 70 : 56), a: v.bw2TuneK, t0: t, life: 1 / 30 });
      v.bw2DomeK = lerp(v.bw2DomeK || 0, u.shelter ? 1 : 0, 0.12);
      if (v.bw2DomeK > 0.05) Fx.kind('bw2Dome', { x: v.x, y: v.y + 2, a: v.bw2DomeK, t0: t, life: 1 / 30 });
      if (p.ring > 0.05) v.bwRing = p.ring;
    };
    const gl0 = A.glowOf;
    A.glowOf = function (v, t, out) {
      if (gl0) gl0.call(this, v, t, out);
      if ((v.bw2TuneK || 0) > 0.05) out.push({ x: v.x, y: v.y - (A === ART.bwtall ? 66 : 52), r: 26, col: BW2_LIGHT, a: 0.16 * v.bw2TuneK * (0.8 + 0.2 * Math.sin(t * 6)) });
      if ((v.bw2DomeK || 0) > 0.05) out.push({ x: v.x, y: v.y - 22, r: 40, col: BW2_LIGHT, a: 0.12 * v.bw2DomeK });
    };
  }
  // the rule's moments: in tune, a duet, knocked out of tune, the bell ringing back off Shelter
  const on0 = View.on;
  View.on = function (e) {
    const V = this, at = u => { const v = V.of(u); return v ? { x: v.x, y: v.y - (u.kind === 'bwtall' ? 66 : 52) } : null; };
    if (e.type === 'bwTune' && at(e.unit)) { const c = at(e.unit); Fx.kind('bw2Air', { x: c.x, y: c.y + 3, r1: 18, n: 2, t0: e.t, life: 0.6, seed: 3 }); Sfx.play('bw2Tune', 0.01); }
    if (e.type === 'bwDuet' && at(e.unit)) { const c = at(e.unit); Fx.kind('bw2Flash', { x: c.x, y: c.y + 3, r: 22, n: 10, t0: e.t, life: 0.3, seed: 5 }); Sfx.play('bw2Duet', 0.01); if (e.target) { const tv = V.of(e.target); if (tv) Fx.kind('bwClose', { x: tv.x, y: tv.y - 20, r0: 28, t0: e.t, life: 0.5, seed: 9, T: BW2_GOLD }); } }
    if (e.type === 'bwDetune' && at(e.unit)) { const c = at(e.unit); Fx.sparks({ x: c.x, y: c.y + 3, dx: 0, dy: -1, n: 10, speed: 90, t0: e.t, tones: BW2_TONE.slice(0, 3) }); Sfx.play('bw2Detune', 0.01); }
    if (e.type === 'bwShelter') {
      const v = V.of(e.unit), hv = V.of(e.by);
      if (v) { Fx.kind('bw2Flash', { x: v.x, y: v.y - 30, r: 34, n: 14, t0: e.t, life: 0.35, seed: 7 }); Fx.kind('bw2Floor', { x: v.x, y: v.y + 1, r1: 50, t0: e.t, life: 0.6, seed: 8 }); V.lights.push({ x: v.x, y: v.y - 30, r: 70, col: BW2_LIGHT, a: 0.5, t0: e.t, life: 0.3 }); }
      if (hv) Fx.kind('bw2Air', { x: hv.x, y: hv.y - 20, r1: 22, n: 3, t0: e.t + 0.08, life: 0.5, seed: 11 });
      Sfx.play('bw2Shelter', 0.01); V.shake = { t0: e.t, amp: 3 };
    }
    if (e.type === 'fxEnd' && e.how === 'wrong' && e.unit) { const v = V.of(e.unit); if (v) Fx.kind('bwClose', { x: v.x, y: v.y - 18, r0: 14, t0: e.t, life: 0.4, seed: e.unit.id * 5, T: BW_SOUR }); }
    return on0.call(this, e);
  };
}
if (typeof FX_END_WORD !== 'undefined') FX_END_WORD.wrong = 'UNDONE';

// ---------------------------------------------------------------- effects timed to their moves
const BW2_IDS = new Set(['bw2Pend', 'bw2Ring', 'bw2Wrong', 'bw2Shelt', 'bw2Last', 'bwPeal', 'bwToll', 'bwPatter']);
const bw2Tv = (V, u) => V.of(u) || u;
// a great blow landing: the flash, the bell's rings in the air, the bronze ring on the floor, light, dust, the shake
function bw2Land(V, L, x, y, fy, k = 1, T = BW2_TONE) {
  Fx.kind('bw2Flash', { x, y, r: 18 + 12 * k, n: Math.round(8 + 6 * k), t0: L, life: 0.22, seed: Math.floor(L * 31) % 7, T });
  Fx.kind('bw2Air', { x, y, r1: 26 + 20 * k, n: 3, t0: L, life: 0.6, seed: Math.floor(L * 37), T });
  Fx.kind('bw2Floor', { x, y: fy, r1: 30 + 30 * k, t0: L, life: 0.55, seed: Math.floor(L * 41), T });
  V.lights.push({ x, y, r: 50 + 40 * k, col: T === BW2_GOLD ? BW2_WARM : BW2_LIGHT, a: 0.12 + 0.05 * k, t0: L, life: 0.25 });     // (low: the full light hid the bell and the blow)
  for (const dd of [-1, 1]) Fx.dust({ x: x + dd * 8, y: fy, dir: dd, n: Math.round(3 + 3 * k), t0: L });
  Fx.sparks({ x, y, dx: -1, dy: -0.5, n: Math.round(6 + 6 * k), speed: 140, t0: L, tones: [T[0], T[2], T[3]] });
  V.shake = { t0: L, amp: 1.5 + 3 * k };
}
const BW2_FX = {};
BW2_FX.bw2Pend = function (V, a, t, due) {
  const av = bw2Tv(V, a.actor), strike = V.strikeAt(a);
  if (due('let', a.t0 + 1.4)) { Sfx.play('bwSwish', a.t0 + 1.4 - t); Fx.kind('bw2Air', { x: av.x - 10, y: av.y - 20, r1: 20, n: 2, t0: a.t0 + 1.4, life: 0.5, seed: 1 }); }
  for (const b of a.blows) {
    const tv = bw2Tv(V, b.tgt), i = b.def.pend, L = b.L, fwd = i % 2 === 0;
    if (due('cue' + i, L - 0.9)) Fx.kind('bwClose', { x: tv.x, y: b.tgt.y + 1, r0: 26, t0: L - 0.9, life: 0.9, seed: 50 + i });
    if (due('arc' + i, L - 0.14)) { Sfx.play('bwSwish', L - 0.14 - t); }
    if (due('h' + i, L)) bw2Land(V, L, tv.x + 2, tv.y - 22, b.tgt.y + 1, 0.8);
  }
};
BW2_FX.bw2Ring = function (V, a, t, due) {
  const tv = bw2Tv(V, a.target);
  a.blows.forEach((b, i) => {
    const L = b.L;
    if (due('h' + i, L)) { bw2Land(V, L, tv.x + (i === 1 ? 6 : -2), tv.y - 20, a.target.y + 1, i === 2 ? 1 : 0.5); Sfx.play('bwClank', L - t); }
    // the circle she runs: a ring of sound traced on the floor round them, closing at the end
    if (i < 2 && due('tr' + i, L + 0.1)) Fx.kind('bw2Air', { x: tv.x, y: tv.y - 14, r1: 16, n: 2, t0: L + 0.1, life: 0.4, seed: 60 + i });
  });
  const b3 = a.blows[2];
  if (b3 && due('close', b3.L)) { Fx.kind('bwClose', { x: tv.x, y: tv.y - 18, r0: 40, t0: b3.L - 0.2, life: 0.6, seed: 61 }); Fx.kind('bw2Floor', { x: tv.x, y: a.target.y + 1, r0: 40, r1: 8, t0: b3.L, life: 0.4, seed: 62 }); }
};
BW2_FX.bw2Wrong = function (V, a, t, due) {
  const av = bw2Tv(V, a.actor);
  if (due('hum', a.t0 + 0.6)) { Sfx.play('bwHum', a.t0 + 0.6 - t); V.lights.push({ x: av.x, y: av.y - 30, r: 50, col: [200, 230, 120], a: 0.3, t0: a.t0 + 0.6, life: 1.0, grow: true }); }
  for (const b of a.blows) {
    const tv = bw2Tv(V, b.tgt), i = b.def.wrong, L = b.L;
    if (due('w' + i, L - 0.36)) { Fx.kind('bwWave', { x: av.x - 8, y: av.y - 26, dir: -1, r0: 6, r1: Math.abs(av.x - tv.x), ry: 0.9, half: 0.4, n: 3, t0: L - 0.36, life: 0.5, sour: true, seed: 70 + i }); }
    if (due('h' + i, L)) { Fx.kind('bwClose', { x: tv.x, y: tv.y - 18, r0: 18, t0: L, life: 0.35, seed: 80 + i, T: BW_SOUR }); Fx.kind('bw2Flash', { x: tv.x, y: tv.y - 22, r: 14, n: 8, t0: L, life: 0.18, seed: i, T: BW_SOUR }); }
  }
};
BW2_FX.bw2Shelt = function (V, a, t, due) {
  const av = bw2Tv(V, a.actor), b = a.blows[0], tv = bw2Tv(V, a.target), mate = V.F.units.find(q => q.kind === 'bwquick' && !q.down), mv = mate && V.of(mate);
  if (mv && due('roof', a.t0 + 1.3)) { Fx.kind('bw2Air', { x: mv.x, y: mv.y - 50, r1: 30, n: 3, t0: a.t0 + 1.3, life: 0.7, seed: 90 }); Fx.kind('bw2Floor', { x: mv.x, y: mv.y + 1, r1: 34, t0: a.t0 + 1.3, life: 0.6, seed: 91 }); V.lights.push({ x: mv.x, y: mv.y - 30, r: 60, col: BW2_LIGHT, a: 0.4, t0: a.t0 + 1.3, life: 0.6 }); Sfx.play('bwChime', a.t0 + 1.3 - t); }
  if (b && due('cl', b.L - 0.12)) { Fx.kind('bwWave', { x: av.x - 12, y: av.y - 30, dir: -1, r0: 6, r1: Math.abs(av.x - tv.x) + 34, flight: 0.12, radius: Math.abs(av.x - 12 - tv.x) - 6, ry: 0.9, half: 0.3, n: 2, t0: b.L - 0.12, life: 0.3, seed: 92 }); Sfx.play('bwSharp', b.L - 0.12 - t); }
  if (b && due('h', b.L)) bw2Land(V, b.L, tv.x, tv.y - 22, a.target.y + 1, 0.6);
};
BW2_FX.bw2Last = function (V, a, t, due) {
  const av = bw2Tv(V, a.actor);
  if (due('br', a.t0 + 0.4)) V.lights.push({ x: av.x, y: av.y - 40, r: 60, col: BW2_LIGHT, a: 0.35, t0: a.t0 + 0.4, life: 1.0, grow: true });
  for (const b of a.blows) {
    const tv = bw2Tv(V, b.tgt), i = b.def.last, L = b.L;
    const c0 = i ? L - 0.7 : L - 0.9;
    if (due('cue' + i, c0)) { Fx.kind('bwClose', { x: tv.x, y: b.tgt.y + 1, r0: 26, t0: c0, life: L - c0, seed: 100 + i }); Fx.kind('bw2Pillar', { x: tv.x, y: b.tgt.y + 1, t0: c0, life: L - c0, seed: 160 + i }); Sfx.play('bwChime', c0 - t); }
    if (due('r' + i, L - 0.32)) { Fx.kind('bw2Flash', { x: av.x - 8, y: av.y - 40, r: 20, n: 10, t0: L - 0.32, life: 0.2, seed: i }); Fx.kind('bwWave', { x: av.x - 8, y: av.y - 38, dir: -1, r0: 6, r1: Math.abs(av.x - tv.x) + 6, ry: 0.9, half: 0.6, n: 3, t0: L - 0.32, life: 0.4, seed: 110 + i }); Sfx.play('bwChime', L - 0.32 - t); }
    if (due('h' + i, L)) bw2Land(V, L, tv.x, tv.y - 22, b.tgt.y + 1, 0.7);
  }
};
// the old moves, given more: Great Toll and the Patter get the layered landings; the Full Peal a set piece
BW2_FX.bwToll = function (V, a, t, due) {
  const b = a.blows[0], tv = b && bw2Tv(V, b.tgt || a.target);
  if (b && due('g', b.L - 0.5)) V.lights.push({ x: tv.x + 30, y: tv.y - 70, r: 60, col: BW2_LIGHT, a: 0.3, t0: b.L - 0.5, life: 0.5, grow: true });
  if (b && due('x', b.L)) { bw2Land(V, b.L, tv.x, tv.y - 24, tv.y + 1, 1.3); Fx.wave({ x0: tv.x + 6, x1: tv.x - 70, y: tv.y + 2, dur: 0.3, t0: b.L }); }
};
BW2_FX.bwPatter = function (V, a, t, due) {
  const tv = bw2Tv(V, a.target);
  a.blows.forEach((b, i) => { if (due('x' + i, b.L)) bw2Land(V, b.L, tv.x + 2, tv.y - 20, tv.y + 1, b.def.clap ? 0.9 : 0.35); });
};
// Full Peal's aim: a pillar of bell-light stands on the one fighter the next beat will hit (it narrows and brightens to the hit)
FX_KINDS.bw2Pillar = (q, e, u) => {
  const w = lerp(9, 3, smooth(u)), h = 46, T = BW_TONE;
  for (let y = 0; y < h; y += 1) for (let x = -w; x <= w; x++) {
    const edge = Math.abs(x) >= w - 1, k = 1 - y / h;
    if (!edge && hash2(x + 40, y, e.seed + Math.floor(u * 8)) > 0.18 + u * 0.3) continue;
    bw2Px(q, e.x + x, e.y - y, T[edge ? (u > 0.75 ? 0 : 1) : 2], (0.35 + u * 0.65) * k);
  }
};
// and the peal itself flying to them: a sound wave (three bronze arcs) from the bell to that one fighter
FX_KINDS.bw2Bolt = (q, e, u) => {
  const s = smooth(u), x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s), d = Math.sign(e.x1 - e.x0) || -1;
  for (let j = 0; j < 3; j++) {
    const r = 5 + j * 4, cx = x - d * j * 6;
    for (let a = -1.1; a <= 1.1; a += 0.08) bw2Px(q, cx + d * Math.cos(a) * r, y + Math.sin(a) * r, BW_TONE[j ? 1 : 0], 1 - j * 0.25);
  }
};
BW2_FX.bwPeal = function (V, a, t, due) {
  const av = bw2Tv(V, a.actor), peals = a.blows.filter(b => b.def.pealBeat != null), p0 = peals[0];
  if (!p0) return;
  for (const b of peals) { const tv = bw2Tv(V, b.tgt), i = b.def.pealBeat; const c0 = i ? b.L - 0.7 : b.L - 0.9;
    if (due('cue' + i, c0)) { Fx.kind('bwClose', { x: tv.x, y: b.tgt.y + 1, r0: 26, t0: c0, life: b.L - c0, seed: 120 + i }); Fx.kind('bw2Pillar', { x: tv.x, y: b.tgt.y + 1, t0: c0, life: b.L - c0, seed: 140 + i }); Sfx.play('bwChime', c0 - t); V.lights.push({ x: tv.x, y: tv.y - 20, r: 50, col: BW2_LIGHT, a: 0.35, t0: c0, life: b.L - c0 + 0.1 }); }
    if (due('bolt' + i, b.L - 0.22)) Fx.kind('bw2Bolt', { x0: av.x - 20, y0: a.actor.y - 30, x1: tv.x, y1: tv.y - 20, t0: b.L - 0.22, life: 0.22 }); }
  // the slam: a blinding bronze flash on the floor, the huge peal, the dust of the whole hall lifting
  if (due('slam', p0.L)) {
    const x = av.x - 26;
    Fx.kind('bw2Flash', { x, y: a.actor.y - 10, r: 60, n: 20, t0: p0.L, life: 0.4, seed: 3 });
    Fx.kind('bw2Floor', { x, y: a.actor.y + 1, r1: 130, t0: p0.L, life: 0.8, seed: 131 });
    Fx.kind('bw2Air', { x, y: a.actor.y - 20, r1: 100, n: 2, t0: p0.L, life: 0.8, seed: 132 });
    V.lights.push({ x, y: a.actor.y - 20, r: 160, col: BW2_LIGHT, a: 0.16, t0: p0.L, life: 0.5 });
    V.shake = { t0: p0.L, amp: 7, len: 0.7 };
    Sfx.play('bw2Peal', p0.L - t);
    for (let i = 0; i < 8; i++) Fx.dust({ x: 60 + i * 70, y: FIGHT_Y + (i % 2 ? 8 : -12), dir: i % 2 ? 1 : -1, n: 6, t0: p0.L + 0.1 + i * 0.04 });
  }
  for (const b of peals) { const tv = bw2Tv(V, b.tgt), i = b.def.pealBeat; if (due('h' + i, b.L)) bw2Land(V, b.L, tv.x, tv.y - 22, b.tgt.y + 1, 0.8); }
};
{
  for (const A of [ART.bwtall, ART.bwquick]) {
    const af0 = A.actFx;
    A.actFx = function (V, a, t, due, dir) {
      for (const b of a.blows) if (!b.tgt) b.tgt = a.target;
      const r = af0 ? af0.call(this, V, a, t, due, dir) : undefined;          // (the old effects of the moves kept from before)
      if (BW2_FX[a.id]) BW2_FX[a.id](V, a, t, (k, at) => due('2' + k, at), dir);
      // (v0.89.1, plan 43) the bells' own swings, on every blow of every move
      a.blows.forEach((b, i) => { if ((a.done && i >= a.bi) || !due('n43s' + i, b.L - 0.18)) return; for (const which of a.actor.kind === 'bwtall' ? ['near'] : ['near', 'far']) Fx.kind('bw2Swing', { act: a, which, t0: b.L - 0.18, t1: b.L + 0.1, life: 0.5 }); });
      return r;
    };
  }
  // the Full Peal: the camera comes in on the pair as the bell climbs; held wide on the slam; dark round them
  const cc0 = ART.bwtall.cineCam;
  ART.bwtall.cineCam = function (V, a, t, c) {
    if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return cc0 ? cc0.call(this, V, a, t, c) : null;
    const sv = V.of(a.actor), p0 = a.blows.find(b => b.def.pealBeat === 0);
    if (a.id === 'bwPeal' && sv && p0) {
      const k = smooth(clamp((t - a.t0 - 0.6) / 0.9, 0, 1)) * (1 - smooth(clamp((t - p0.L + 0.15) / 0.3, 0, 1)));
      if (k > 0) { const s = V.holdIn({ x: sv.x - 30, y: a.actor.y - 70, z: 1.9 }, [sv.x + 30].concat(V.hitXs(a))); return { x: lerp(c.x, s.x, k), y: lerp(c.y, s.y, k), z: lerp(c.z, s.z, k) }; }          // (2026-12-22: with the ones it is ringing at)
    }
    return cc0 ? cc0.call(this, V, a, t, c) : null;
  };
  const cd0 = ART.bwtall.cineDark;
  ART.bwtall.cineDark = function (V, a, t) {
    const last = a.blows[a.blows.length - 1];
    if (a.id === 'bwPeal' && last) return 0.5 * smooth(clamp((t - a.t0 - 0.5) / 0.8, 0, 1)) * (1 - smooth(clamp((t - last.L - 0.3) / 0.6, 0, 1)));
    return cd0 ? cd0.call(this, V, a, t) : 0;
  };
  // where the blows that go round the party land: on whoever each is for
  const ca0 = View.contactAt;
  View.contactAt = function (a) {
    if (a && a.move && (a.move.who === 'bwtall' || a.move.who === 'bwquick') && a.blows.some(b => b.def.bw2Each)) { const b = a.blows[a.bi] || a.blows[a.blows.length - 1], u = b && b.tgt || a.target, A = this.artOf(u); return { x: u.x + 4, y: u.y - (A.hitY || 25) }; }
    return ca0.call(this, a);
  };
}
