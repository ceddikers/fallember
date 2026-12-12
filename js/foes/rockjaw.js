'use strict';
// Rockjaw (area 1 act 1): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A lizard-mole: long and low, sprawled on short legs like a monitor lizard, with a mole's huge spade hands
// (five long claws each) and a mole's soft back of dark velvet fur. Its head is the one hard thing on it: a
// broad shovel of slate plates over the skull and down the snout, chisel-edged at the front for digging, with
// a ragged collar of stone spikes behind. Tiny amber eyes under the plate; amber in the plate's seams (its
// one accent), brighter when it means to do something. A long scaled tail that drags.
// Its trick: it burrows. It digs in, a ridge of earth runs across the floor, the floor cracks under its target
// and it bursts up under him jaws first. The head is the fight's one plate (KITS.rockjaw.plates): the mage's
// Sunder breaks it and it stays broken.
//
// Its own skeleton, in real depth (f forward, s toward the viewer, u up; build units, drawn RJ_K times), so it
// turns right round to go home:
//  - a long low spine (tail, hips, shoulders, neck), pitched about a pivot (pv: the hips, or the shoulders when
//    it bursts up out of the floor);
//  - four sprawled legs, the feet planted and stepped by the distance walked; the front hands lift and swing
//    for digging and flinging (nfx nfy ffx ffy);
//  - the head on a short neck that draws back and thrusts out, its jaw hinged under the plate;
//  - sink: how far it is under the floor. Whatever is under the floor is cut away pixel by pixel (from the
//    depth of each pixel), and a mound of broken earth is drawn over the hole (mound).
//
// Pose channels:
//   adv    0 at home, 1 at the place it strikes from      gait, run  set by the view (steps; 1 while it walks)
//   bx     the body carried forward (+) or back           crouch  sunk on its legs (units)
//   lean   degrees, nose down        rear  degrees, front up        pv  the pitch's pivot (f, units)
//   sink   units under the floor     mound  0..1, the heap of earth over it
//   neck   -1 drawn back .. 1 thrust out                  head  degrees, nose up     jaw  0..1 open
//   nfx nfy ffx ffy   a front hand's swing (near, far): forward, and up (negative is up)
//   tail   degrees, side to side      tailUp  the tail's tip raised (units)
//   hot    0..1, amber in the plate's seams               yaw hyaw breath  as the Shellback's
//   tilt   set by the view when hit  pl  set by state(): 1 while its head plate is whole
//   pad    steps taken on the spot (cycles; with run), so it walks itself round when it turns

const RJ = {
  tilt: 0.5,
  pal: {
    fur: [['#050406', '#0b090d', '#131017', '#1d1822', '#28212e', '#372d3e', '#4a3e52'], 'body', 1],
    scale: [['#060504', '#0d0b09', '#17130f', '#231d17', '#322921', '#46392d', '#5f4e3d'], 'body', 3],
    plate: [['#07080a', '#111318', '#1e2128', '#2e323b', '#434852', '#5e6470', '#858c98', '#b8bec8'], 'iron', 2],
    claw: [['#080706', '#16120f', '#2a231c', '#44392d', '#675846', '#9a8a70'], 'bone'],
    tooth: [['#1a1612', '#3a332a', '#6a5f4e', '#a89a80', '#d8ccb0'], 'bone'],
    mouth: [['#0a0304', '#1a0608', '#2e0c10', '#4a161a'], 'body'],
    raw: [['#2a0e04', '#6a2608', '#b8500e', '#f08a22', '#ffc060'], 'body', 9],
    dirt: [['#0d0a08', '#1a1510', '#2a2219', '#3b3024', '#4f4231', '#685842', '#857258'], 'body', 2],
  },
  light: { eye: '#ffe0a0', glow: '#ff9a2a' },
};
const RJ_K = 1.5;
const RJ_FUR = ['#040305', '#0b090d', '#151119', '#201a26', '#2d2434', '#3e3247', '#55465e', '#6e5c78'].map(PK);
const RJ_AMBER = ['#3a1604', '#8a3a0a', '#e07018', '#ffb040', '#ffe0a0'].map(PK);

const RJ_BASE = { adv: 0, gait: 0, run: 0, bx: 0, crouch: 0, lean: 0, rear: 0, pv: -10, sink: 0, mound: 0, neck: 0, head: 0, jaw: 0.05,
  nfx: 0, nfy: 0, ffx: 0, ffy: 0, tail: 0, tailUp: 0, hot: 0, yaw: 0, hyaw: 0, breath: 0, tilt: 0, pad: 0 };
const rjP = o => Object.assign({}, RJ_BASE, o);

// ---------------------------------------------------------------- its skeleton
const RJ_STRIDE = 13;          // stage pixels to a step
const RJ_LEGS = [
  { front: false, s: -1, hip: [-10, -4.5, 7], foot: [-8.5, -10.5], o: 0.5 },
  { front: true, s: -1, hip: [8, -4.5, 7], foot: [11, -9.5], o: 0 },
  { front: false, s: 1, hip: [-10, 4.5, 7], foot: [-8.5, 10.5], o: 0 },
  { front: true, s: 1, hip: [8, 4.5, 7], foot: [11, 9.5], o: 0.5 },
];
function rjStep(c) {
  const fr = c - Math.floor(c);
  if (fr < 0.34) { const k = fr / 0.34; return { k: -0.5 + smooth(k), lift: Math.sin(Math.PI * k) }; }
  return { k: 0.5 - (fr - 0.34) / 0.66, lift: 0 };
}

function rjRig(p) {
  const K = RJ_K, Y = (p.yaw || 0) * D2R, cy = Math.cos(Y), sy = Math.sin(Y);
  const pit = ((p.rear || 0) - (p.lean || 0) - (p.tilt || 0)) * D2R, cp = Math.cos(pit), sp = Math.sin(pit);
  const c = (p.gait || 0) * cy / 2 + (p.pad || 0), bob = (p.run || 0) > 0.3 ? Math.round(Math.abs(Math.sin(c * 2 * Math.PI)) * 0.8) : 0;
  const bx = p.bx || 0, ck = p.crouch || 0, PF = p.pv === undefined ? -10 : p.pv, PU = 4, sink = p.sink || 0;
  // a point of the body in its own frame, posed: pitched about the pivot, carried, sunk on its legs, sunk in the floor
  const body = (f, s, u) => { const df = f - PF, du = u - PU; return [PF + df * cp - du * sp + bx, s, PU + df * sp + du * cp - ck + bob - sink]; };
  const bdir = (f, s, u) => [f * cp - u * sp, s, f * sp + u * cp];
  const rot = q => [q[0] * cy - q[1] * sy, q[0] * sy + q[1] * cy, q[2]];
  const scr = q => ({ x: -q[0] * K, y: q[1] * K, u: q[2] * K });
  // the head's frame, from the root of the neck: pitched (nose up +), turned (hyaw), drawn back or thrust out
  const nk = p.neck || 0, NB = [12.5, 0, 8.5], thrust = nk < 0 ? nk * 4.5 : nk * 4;
  const hp = -(p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy);
  const hrot = (f, s, u) => { const f1 = f * hc + u * hn, u1 = -f * hn + u * hc; return [f1 * yc - s * ys, f1 * ys + s * yc, u1]; };
  const head = (f, s, u) => { const q = hrot(f + thrust, s, u); return body(NB[0] + q[0], NB[1] + q[1], NB[2] + q[2]); };
  return { K, Y, cy, sy, c, body, bdir, rot, scr, hrot, head, bx, ck, pit, sink };
}

// Cut away whatever is under the floor: each pixel of the depth buffer knows its own height (from where it
// is on screen and how near it is), so the cut follows the body's real shape, not a line across the sprite.
function rjCut(cut) {
  const S = GC.SC, T = GC.MO.T, B = S.b, SW = PR.SW, kk = 1 / T + T;
  for (let y = Math.max(0, B[1]); y <= B[3]; y++) {
    const ys = y + PR.oy + 0.5;
    for (let x = Math.max(0, B[0]); x <= B[2]; x++) {
      const i = y * SW + x;
      if (!S.m[i]) continue;
      if ((S.z[i] / 0.9 - ys / T) / kk < cut) { S.m[i] = 0; S.z[i] = -1e6; }
    }
  }
}

// ---------------------------------------------------------------- drawn
function rjDraw(p, st, o = {}) {
  const R = rjRig(p), { K, body, bdir, rot, scr, hrot } = R, M = GC.M;
  const KC = scStart(st, RJ, [-110, -90, 110, 24], 0, 0);
  const W = (f, s, u) => scr(rot(body(f, s, u))), Wg = q => scr(rot(q));
  const D = (f, s, u) => M.norm(scr(rot(bdir(f, s, u)))), Dg = q => M.norm(scr(rot(q)));
  const HW = (f, s, u) => scr(rot(R.head(f, s, u))), HD = (f, s, u) => { const q = hrot(f, s, u); return D(q[0], q[1], q[2]); };
  const up = q => q.u > 0.6;          // (details are drawn only above the floor)
  const hot = clamp(p.hot || 0, 0, 1.2), br = 1 + 0.035 * (p.breath || 0), whole = p.pl === undefined ? 1 : p.pl;
  const under = (p.sink || 0) > 0.3, deep = (p.sink || 0) > 30;

  if (!deep) {
    // ---- the tail: thick at the root, dragging, swinging side to side, its tip raised when it dives
    const ta = (p.tail || 0) * D2R, tu = p.tailUp || 0, TP = [];
    for (let k = 0; k <= 5; k++) { const f = -13 - k * 5.2, sw = Math.sin(ta) * k * k * 0.5; TP.push(body(f, sw, Math.max(1.2, 6.5 - k * 1.25) + tu * (k / 5) * (k / 5))); }
    // (dragging: the tail's points rest on the floor unless it is lifted)
    for (let k = 0; k < 5; k++) M.mass(Wg(TP[k]), Wg(TP[k + 1]), (4.3 - k * 0.72) * K, (4.3 - (k + 1) * 0.72) * K, 'scale', 0.7);

    // ---- the body: hips, belly, shoulders; furred along the back, scaled underneath
    M.mass(W(-12, 0, 7), W(-2, 0, 8.4), 5.4 * K * br, 6.2 * K * br, 'fur', 0.5);
    M.mass(W(-2, 0, 8.4), W(9, 0, 8.4), 6.2 * K * br, 5.8 * K * br, 'fur', 0.5);
    M.mass(W(-10, 0, 4.4), W(8, 0, 4.8), 4.2 * K, 4.2 * K, 'scale', 0.6);
    M.mass(W(9, 0, 8.4), W(12.5, 0, 8.6), 5.4 * K, 4.8 * K, 'fur', 0.5);

    // ---- the legs: sprawled, elbows and knees out to the side. The front hands are a mole's: a broad
    // paddle of a palm and five long claws. A hand swung (digging, flinging) goes with the body.
    for (const L of RJ_LEGS) {
      const stp = rjStep(R.c - L.o), run = clamp(p.run || 0, 0, 1), E = RJ_STRIDE / K * 2 * 0.62;
      let foot = [L.foot[0] + stp.k * E * run + R.bx * 0.15, L.foot[1], 2.8 * stp.lift * run], sw = 0;
      if (L.front) {
        const ox = L.s > 0 ? (p.nfx || 0) : (p.ffx || 0), oy = L.s > 0 ? (p.nfy || 0) : (p.ffy || 0);
        sw = clamp(Math.hypot(ox, oy) / 6, 0, 1);
        if (sw > 0) { const at = body(13 + ox, L.s * 10, 1.5 - oy); foot = foot.map((v, j) => lerp(v, at[j], sw)); }
      }
      // (sunk, the feet sink with it)
      foot[2] -= (p.sink || 0) * (1 - sw);
      const hip = body(...L.hip), knee = [lerp(hip[0], foot[0], 0.45) + (L.front ? -1 : 1), L.s * 10.5, lerp(hip[2], foot[2], 0.4) + 2.4];
      const an = [foot[0], foot[1], foot[2] + 1.4];
      M.mass(Wg(hip), Wg(knee), (L.front ? 3.9 : 3.6) * K, 2.9 * K, 'scale', 0.6);
      M.mass(Wg(knee), Wg(an), 2.8 * K, (L.front ? 2.5 : 2.1) * K, 'scale', 0.6);
      if (L.front) {
        // the palm, turned out and down like a spade; flung, it turns up and forward
        const fw = [lerp(0.8, 0.75, sw), L.s * lerp(0.55, 0.2, sw), lerp(-0.25, 0.55, sw)], fl = Math.hypot(...fw), d = fw.map(v => v / fl);
        const tip = [an[0] + d[0] * 3.4, an[1] + d[1] * 3.4, Math.max(0.6 - (p.sink || 0), an[2] + d[2] * 3.4 - 0.6)];
        M.mass(Wg(an), Wg(tip), 2.7 * K, 2.4 * K, 'scale', 0.7);
        for (let j = -2; j <= 2; j++) {
          const side = [-d[1] * 0.9, d[0] * 0.9, 0], cd = Dg([d[0], d[1] + j * 0.12, d[2] - 0.3]);
          const base = [tip[0] + side[0] * j * 0.7, tip[1] + side[1] * j * 0.7, tip[2] + (Math.abs(j) === 2 ? 0.4 : 0)];
          M.horn(Wg(base), cd, Dg([0, 0, -1]), (Math.abs(j) === 2 ? 3.6 : 5.2) * K, 1.05 * K, 'claw', 3, 1.4);
        }
      } else {
        for (let j = -1; j <= 1; j++) M.horn(Wg([an[0] + 1.6, an[1] + j * 1.1, Math.max(0.6, an[2] - 0.8)]), Dg([0.9, L.s * 0.3 + j * 0.3, -0.2]), Dg([0, 0, -1]), 2.6 * K, 0.85 * K, 'claw', 2, 1.3);
      }
    }

    // ---- the head: a broad flat skull, a long snout, the lower jaw hinged under it
    const jw = clamp(p.jaw || 0, 0, 1.2), ja = jw * 38 * D2R;
    M.mass(W(11, 0, 8.6), HW(1, 0, 0), 5 * K, 4.4 * K, 'fur', 0.6);
    M.mass(HW(0, 0, 0), HW(8, 0, -0.6), 4.6 * K, 3.6 * K, 'scale', 0.7);
    M.mass(HW(8, 0, -0.6), HW(14, 0, -1.2), 3.6 * K, 2.5 * K, 'scale', 0.7);
    const jp = k => [1.5 + 12.4 * k * Math.cos(ja), -2.4 - 12.4 * k * Math.sin(ja) - 0.6 * k];
    if (jw > 0.15) M.mass(HW(2.5, 0, -2.2), HW(...[jp(0.75)[0], 0, jp(0.75)[1] + 1.4]), 2.8 * K, 1.8 * K, 'mouth', 0);
    M.mass(HW(jp(0)[0], 0, jp(0)[1]), HW(jp(0.55)[0], 0, jp(0.55)[1]), 3.3 * K, 2.6 * K, 'scale', 0.7);
    M.mass(HW(jp(0.55)[0], 0, jp(0.55)[1]), HW(jp(1)[0], 0, jp(1)[1]), 2.6 * K, 1.8 * K, 'scale', 0.7);
    // teeth: a row along the upper snout pointing down, and along the jaw pointing up; long ones at the front
    for (let k = 0; k < 6; k++) {
      const f = 4.5 + k * 1.9, ln = (k > 3 ? 2.3 : 1.5) * K;
      for (const s of [-1.6, 1.6]) {
        M.horn(HW(f, s, -1.9 - k * 0.12), HD(0.1, 0, -1), HD(-0.3, 0, -1), ln, 0.6 * K, 'tooth', 2, 1.4);
        if (jw > 0.15) { const q = jp(0.3 + k * 0.12); M.horn(HW(q[0], s * 0.9, q[1] + 1.2), HD(-Math.sin(ja) * 0.3, 0, 1), HD(0.2, 0, 1), ln * 0.85, 0.55 * K, 'tooth', 2, 1.4); }
      }
    }
    // the plate: a shovel of slate over the skull and down the snout, wider than the head, chisel-edged at the
    // front; side slabs over the cheeks; a ragged collar of stone spikes behind. Broken (Sunder), the front
    // half is gone and what is left is split.
    const pK = whole ? 1 : 0.86;
    // (three slabs, each lapped over the one behind it, so a dark seam and a lit lip cross the plate)
    M.mass(HW(-3, 0, 4.7), HW(2.2, 0, 4.5), 4.5 * K * pK, 4.2 * K * pK, 'plate', 1.1);
    M.mass(HW(2.4, 0, 4.7), HW(7.4, 0, 3.7), 4.1 * K * pK, 3.4 * K * pK, 'plate', 1.2);
    if (whole) M.mass(HW(7.8, 0, 3.6), HW(14.5, 0, 1.2), 3.4 * K, 2.3 * K, 'plate', 1.2);
    else M.mass(HW(7.8, 0, 3.2), HW(9.6, 0, 2.6), 2.9 * K, 2.4 * K, 'plate', 1.0);
    // (broken: the raw hide under where the front slab was, hot with the amber in it)
    if (!whole) M.mass(HW(9.6, 0, 1.9), HW(13.6, 0, 0.4), 2.3 * K, 1.6 * K, 'raw', 0.4);
    for (const s of [-1, 1]) {
      M.mass(HW(-1, s * 3.6, 3.2), HW(7, s * 3.3, 1.6), 2.8 * K * pK, 2.1 * K * pK, 'plate', 1.1);
      if (whole) M.mass(HW(7, s * 2.6, 1.8), HW(12.5, s * 1.8, 0.2), 2.1 * K, 1.5 * K, 'plate', 1.1);
      // the brow over each eye, jutting
      M.horn(HW(4.6, s * 3.6, 2.8), HD(0.6, s * 0.7, 0.1), HD(1, 0, -0.3), 2.4 * K, 1.3 * K, 'plate', 2, 1.3);
    }
    if (whole) M.horn(HW(13.8, 0, 1.6), HD(1, 0, -0.5), HD(0.2, 0, -1), 2.4 * K, 2 * K, 'plate', 2, 1.5);
    // the collar: spikes of stone fanned back over the neck
    for (let k = -2; k <= 2; k++) {
      const s = k * 2.4, ln = (7.2 - Math.abs(k) * 1.3) * (whole ? 1 : 0.8) * K;
      M.horn(HW(-2.8, s, 4.6 - Math.abs(k) * 0.7), HD(-0.75, k * 0.36, 0.62), HD(-1, 0, -0.2), ln, 1.8 * K, 'plate', 3, 1.4);
    }
  }

  // ---- under the floor: cut away what is below it; then the heap of broken earth over the hole or the tunnel
  if (under) rjCut(0.4);
  const mo = clamp(p.mound || 0, 0, 1);
  if (mo > 0.02) {
    const cx = R.bx + (deep ? 4 : 13), L = 12 * mo;
    for (let k = 0; k < 13; k++) {
      const h = j => hash2(k, j, 71), f = cx + (h(1) - 0.5) * L * 2, s = (h(2) - 0.5) * 7, hh = (1.2 + 2.6 * h(3)) * mo * (1 - Math.abs(f - cx) / (L + 4) * 0.6);
      M.ball(Wg([f, s, hh * 0.5]), (2 + 2.4 * h(4)) * mo * K, 'dirt', 0.5);
    }
    // broken slabs of the floor tipped up on its back
    for (let k = 0; k < 4; k++) {
      const h = j => hash2(k, j, 77), f = cx + (h(1) - 0.5) * L * 1.6, s = (h(2) - 0.5) * 10, a = (h(3) - 0.5) * 1.2, w = (2.2 + 1.6 * h(4)) * mo;
      const c0 = [f, s, 0.3], up2 = [Math.sin(a) * 0.5, 0.25, 1].map(v => v * 3.2 * mo), sd = [Math.cos(a) * w, Math.sin(a) * w * 0.4, 0];
      M.poly([[c0[0] - sd[0], c0[1] - sd[1], 0.3], [c0[0] + sd[0], c0[1] + sd[1], 0.3], [c0[0] + sd[0] + up2[0], c0[1] + sd[1] + up2[1], up2[2]], [c0[0] - sd[0] + up2[0], c0[1] - sd[1] + up2[1], up2[2]]].map(Wg), 'dirt', { b: 0.1, edge: 0.55 });
    }
  }
  M.flush(1.05);

  // ================================================================ details
  if (!deep) {
    const PR0 = KC.R.plate, FR = KC.R.fur;
    // the fur of its back: dense short strokes laid back from the head toward the tail, lit along the ridge
    prPart(); prNoRim();
    for (let k = 0; k < 70; k++) {
      const h = j => hash2(k, j, 211), f = 11 - h(1) * 23, th = (h(2) - 0.5) * 2.4, rr = (f > 4 ? 5.6 : f < -8 ? 5.2 : 6.1) * br;
      const pt = W(f, Math.sin(th) * rr, 8.4 + Math.cos(th) * rr);
      if (!up(pt)) continue;
      const tone = clamp(0.25 + 0.5 * Math.cos(th + 0.5) + (h(3) - 0.5) * 0.3, 0, 1);
      M.hair(pt, D(-1, Math.sin(th) * 0.35, Math.cos(th) * 0.45 + 0.1), (2 + h(4) * 2.6) * K, RJ_FUR, tone, 1, 0.08, 1.8);
    }
    // a few long guard hairs standing off the ridge (the broken outline)
    for (let k = 0; k < 9; k++) {
      const h = j => hash2(k, j, 223), f = 9 - h(1) * 20, pt = W(f, (h(2) - 0.5) * 3, 8.4 + 6);
      if (up(pt)) M.hair(pt, D(-0.7, (h(3) - 0.5) * 0.6, 0.8), (3 + h(4) * 2.5) * K, RJ_FUR, 0.6 + h(5) * 0.3, 1, 0.12, 1.6);
    }
    prPart();
    // the eyes: tiny and amber under the brow
    for (const s of [-1, 1]) {
      const e = HW(5.6, s * 3.5, 1.2);
      if (!up(e) || M.face(HD(0.2, s, 0.1)) < -0.1 || !M.dot(e, KC.C.eyeP, 3)) continue;
      M.dot(M.add(e, { x: -1, y: 0, u: 0 }), RJ_AMBER[3], 3);
      M.glow(e, 3, 0.35 + 0.3 * hot, KC.C.glow);
    }
    // the plate's edges lit, its seams dark, and amber in them when it is hot; broken, a split down it
    const lip = (a, b, c) => { if (up(a) && up(b)) M.line(a, b, c, 2, true); };
    lip(HW(-2, -3, 6.2), HW(6, -2.6, 5.4), PR0[7]); lip(HW(6, -2.6, 5.4), HW(whole ? 14 : 9, -1.4, whole ? 3 : 4.4), PR0[6]);
    for (let k = 0; k < 6; k++) { const f = 1 + hash2(k, 1, 231) * (whole ? 11 : 6), s = (hash2(k, 2, 231) - 0.5) * 5; lip(HW(f, s, 4.3 - f * 0.2), HW(f + 1 + hash2(k, 3, 231) * 2, s + 0.4, 4.1 - f * 0.2), PR0[hash2(k, 4, 231) < 0.5 ? 6 : 1]); }
    // the slabs' front lips lit, the seams behind them dark (amber when it is hot)
    const arc = (f, u0, r, c, off) => { let prev = null; for (let th = -70; th <= 70; th += 20) { const a = th * D2R, cur = HW(f + off, Math.sin(a) * r, u0 + Math.cos(a) * r * 0.55); if (prev) lip(prev, cur, c); prev = cur; } };
    for (const [f, u0, r] of [[2.3, 4.9, 4.4], [7.6, 3.6, 3.6]]) {
      if (f > 7 && !whole) continue;
      arc(f, u0 + 0.3, r, PR0[6], 0.3);
      arc(f, u0 - 0.2, r * 0.95, hot > 0.35 ? RJ_AMBER[hot > 0.8 ? 3 : 2] : PR0[0], -0.5);
    }
    if (!whole) {
      // the split: a jagged crack from the broken front edge back over the skull, amber deep in it
      let a = HW(9, 0.4, 3.2);
      for (let k = 0; k < 6; k++) { const b = HW(9 - k * 1.8, (hash2(k, 5, 233) - 0.5) * 2.4, 3.6 + k * 0.3); lip(a, b, RJ_AMBER[k < 3 ? 3 : 2]); a = b; }
      const g = HW(7, 0, 3.4); if (up(g)) M.glow(g, 7, 0.22 + 0.2 * hot, KC.C.glow);
    }
    if (hot > 0.5) { const g = HW(5, 0, 4.2); if (up(g)) M.glow(g, 6 + 3 * hot, 0.1 * hot, KC.C.glow); }
    // folds in the soft skin of the neck
    for (let k = 0; k < 3; k++) {
      let prev = null;
      for (let th = -20; th <= 100; th += 20) { const a = th * D2R, t = 0.3 + k * 0.22, c0 = M.mix(W(11, 0, 8.6), HW(1, 0, 0), t), cur = M.add(c0, D(0.1, Math.sin(a), Math.cos(a)), lerp(5, 4.4, t) * K + 0.3); if (prev && up(prev) && up(cur)) M.line(prev, cur, FR[th < 40 ? 1 : 0], 1.5, true); prev = cur; }
    }
  }
  // (glows of what is under the floor are dropped)
  if (under) st.glow = st.glow.filter(g => g.y < 2);
  prPart();
  sprKeep(st, true, o.tint, '#f0d8b0');
}

// ---------------------------------------------------------------- its poses
const RJ_POSES = {
  idle: rjP({ yaw: 12, head: -4, neck: 0.1 }),
  home: rjP({ yaw: 12, head: -4, neck: 0.1 }),
  // the scuttle in: low and fast, its tail swinging, then it brakes on its spade hands
  scut1: rjP({ adv: 0.42, run: 1, bx: 1.5, crouch: 0.8, lean: 2, neck: 0.4, head: -6, tail: 14 }),
  scut2: rjP({ adv: 0.88, run: 1, bx: 2, crouch: 0.8, lean: 2, neck: 0.4, head: -6, tail: -12 }),
  arrive: rjP({ adv: 1, run: 0.4, bx: -1.5, crouch: 1.6, lean: -2, neck: 0, head: 4, tail: 8 }),
  back1: rjP({ adv: 0.96, bx: -1, crouch: 1.2, lean: 0, neck: 0, head: 0, jaw: 0.1, tail: 6 }),
  // (the head leads the turn, the body follows, and the feet walk it round: it comes round through facing us)
  trnA: rjP({ adv: 0.93, yaw: 72, hyaw: 40, run: 0.8, pad: 0.5, crouch: 1.2, lean: 1, neck: 0.35, head: -3, tail: -22 }),
  turn: rjP({ adv: 0.86, yaw: 180, hyaw: 4, run: 0.7, pad: 1, crouch: 1, lean: 2, neck: 0.25, tail: 16 }),
  homeRun: rjP({ adv: 0.14, yaw: 180, run: 1, pad: 1, bx: 1.5, crouch: 0.8, lean: 2, neck: 0.4, head: -6, tail: -12 }),
  hmA: rjP({ adv: 0.02, yaw: 110, hyaw: -40, run: 0.8, pad: 1.5, crouch: 1.1, lean: 1, neck: 0.35, head: -4, tail: 22 }),
  homeT: rjP({ yaw: 12, pad: 2, head: -4, neck: 0.1 }),
  // Head Butt: the head drawn back and up on the neck and the body set back (the shape that will hit), then the
  // whole of it thrown forward and up behind the plate
  btBack: rjP({ adv: 1, bx: -4, crouch: 1.6, lean: -3, neck: -0.6, head: 12, jaw: 0.25, hot: 0.4, tail: 14 }),
  btBack2: rjP({ adv: 1, bx: -5.5, crouch: 2.2, lean: -4, neck: -0.85, head: 18, jaw: 0.35, hot: 0.6, tail: 20 }),
  btGo: rjP({ adv: 1, bx: 2, crouch: 0.8, lean: 2, rear: 4, neck: 0.4, head: -8, jaw: 0, hot: 0.6, tail: 6 }),
  butt: rjP({ adv: 1, bx: 7, crouch: 0.2, lean: 0, rear: 12, neck: 1, head: -20, jaw: 0, hot: 0.5, tail: -8 }),
  buttF: rjP({ adv: 1, bx: 5, crouch: 1.4, lean: 1, rear: 5, neck: 0.6, head: -10, jaw: 0.1, hot: 0.4, tail: -12 }),
  butt2: rjP({ adv: 1, bx: 6.5, crouch: 0.3, rear: 11, neck: 1, head: -18, jaw: 0, hot: 0.6, tail: 10 }),
  btSnap: rjP({ adv: 1, bx: 1, crouch: 1.8, lean: -2, rear: 2, neck: -0.5, head: 10, jaw: 0.3, hot: 0.8, tail: 16 }),
  butt3: rjP({ adv: 1, bx: 9, crouch: 0, rear: 15, neck: 1, head: -24, jaw: 0, hot: 0.9, tail: -14 }),
  butt3F: rjP({ adv: 1, bx: 6.5, crouch: 1.8, lean: 2, rear: 4, neck: 0.7, head: -14, jaw: 0.15, hot: 0.5, tail: -18 }),
  // Grit Spray: braced, a spade hand dragged back under its chest through the floor, then flung forward and up
  // with the shoulders behind it (each fling a lunge of the whole front)
  grPlant: rjP({ adv: 1, bx: -1, crouch: 1.6, lean: 3, neck: 0.2, head: -8, tail: 10 }),
  grCockN: rjP({ adv: 1, bx: -2.5, crouch: 2.2, lean: 6, neck: 0.1, head: -14, nfx: -9, nfy: 0.5, ffx: 1, ffy: 0, hot: 0.3, tail: 14 }),
  grFlingN: rjP({ adv: 1, bx: 3, crouch: 0.6, lean: -2, rear: 6, neck: 0.5, head: 4, jaw: 0.3, nfx: 8, nfy: -9, ffx: -2, ffy: 0, hot: 0.4, tail: -8 }),
  grCockF: rjP({ adv: 1, bx: -2.5, crouch: 2.2, lean: 6, neck: 0.1, head: -14, ffx: -9, ffy: 0.5, nfx: 2, nfy: -2, hot: 0.3, tail: -14 }),
  grFlingF: rjP({ adv: 1, bx: 3, crouch: 0.6, lean: -2, rear: 6, neck: 0.5, head: 4, jaw: 0.3, ffx: 8, ffy: -9, nfx: -2, nfy: 0, hot: 0.4, tail: 8 }),
  grSettle: rjP({ adv: 1, bx: 0, crouch: 1.6, lean: 2, neck: 0.3, head: -4, nfx: 3, nfy: -1, tail: 4 }),
  grDeep: rjP({ adv: 1, bx: -3.5, crouch: 2.8, lean: 9, neck: 0, head: -20, nfx: -9, nfy: 0.5, ffx: -7, ffy: 0.5, hot: 0.6, tail: 18 }),
  grBoth: rjP({ adv: 1, bx: 4.5, crouch: 0.2, lean: -3, rear: 10, neck: 0.6, head: 10, jaw: 0.6, nfx: 9, nfy: -10, ffx: 8, ffy: -9, hot: 0.8, tail: -14 }),
  grEnd: rjP({ adv: 1, bx: 2, crouch: 1.6, lean: 1, rear: 2, neck: 0.4, head: 0, jaw: 0.2, nfx: 4, nfy: -1, ffx: 3, ffy: 0, tail: -6 }),
  // Burrow: nose down and side-on, the spade hands churning, sinking out of sight with the tail last
  dg0: rjP({ lean: 10, neck: 0.3, head: -26, crouch: 1, nfx: -2, nfy: -3, ffx: 2, ffy: -1, tail: 8, hot: 0.2 }),
  dgA: rjP({ sink: 4, lean: 22, neck: 0.3, head: -30, nfx: -6, nfy: 0, ffx: 4, ffy: -4, mound: 0.45, tail: 14, tailUp: 4, hot: 0.3 }),
  dgB: rjP({ sink: 9, lean: 28, neck: 0.3, head: -30, nfx: 4, nfy: -4, ffx: -6, ffy: 0, mound: 0.7, tail: -10, tailUp: 7, hot: 0.3 }),
  dgC: rjP({ sink: 14, lean: 32, neck: 0.3, head: -30, nfx: -6, nfy: 0, ffx: 4, ffy: -4, mound: 0.9, tail: 12, tailUp: 10, hot: 0.3 }),
  dgD: rjP({ sink: 22, lean: 30, neck: 0.3, head: -30, mound: 1, tail: -8, tailUp: 13, hot: 0.3 }),
  dgGone: rjP({ sink: 36, lean: 0, mound: 1 }),
  tun1: rjP({ adv: 0.5, sink: 36, mound: 1 }),
  tun2: rjP({ adv: 1, sink: 36, mound: 1 }),
  lurk: rjP({ adv: 1, sink: 36, mound: 0.3 }),
  lurk2: rjP({ adv: 1, sink: 36, mound: 0 }),
  // the burst: up out of the floor steeply, pitched on its shoulders, jaws wide, the stone head driven up into him
  // as the jaws snap shut
  // (it breaks the floor with its jaws already gaping, teeth up, and they slam shut on him: a bite, not a butt)
  bur0: rjP({ adv: 1, sink: 16, rear: 62, pv: 6, neck: 0.1, head: 6, jaw: 1.2, nfx: 3, nfy: -7, ffx: 2, ffy: -6, hot: 1, tail: 0 }),
  burOpen: rjP({ adv: 1, sink: 10, rear: 56, pv: 6, neck: 0.6, head: -8, jaw: 1.2, nfx: 5, nfy: -8, ffx: 4, ffy: -7, hot: 1, mound: 0.3 }),
  burst: rjP({ adv: 1, sink: 9, rear: 52, pv: 6, neck: 0.85, head: -4, jaw: 0.05, nfx: 6, nfy: -9, ffx: 5, ffy: -8, hot: 0.9, mound: 0.35 }),
  burstF: rjP({ adv: 1, sink: 7, rear: 46, pv: 6, neck: 0.5, head: -8, jaw: 0.25, nfx: 7, nfy: -6, ffx: 6, ffy: -5, hot: 0.6, mound: 0.4 }),
  hang: rjP({ adv: 1, sink: 7, rear: 48, pv: 6, neck: 0.6, head: -4, jaw: 0.2, nfx: 7, nfy: -5, ffx: 6, ffy: -4, hot: 0.5, mound: 0.45, hyaw: 14 }),
  drop: rjP({ adv: 1, sink: 24, rear: 40, pv: 6, neck: 0.2, head: -10, jaw: 0.3, nfx: 4, nfy: -6, ffx: 3, ffy: -5, hot: 0.3, mound: 0.75 }),
  drop2: rjP({ adv: 1, sink: 36, rear: 0, mound: 1 }),
  tunHome: rjP({ adv: 0, sink: 36, mound: 1 }),
  riseA: rjP({ adv: 0, sink: 14, lean: -14, neck: 0.4, head: 14, jaw: 0.4, mound: 0.8, yaw: 4 }),
  riseB: rjP({ adv: 0, sink: 0, lean: 0, neck: 0.2, head: 2, mound: 0.3, yaw: 10, hyaw: -10 }),
  // beaten: it slumps flat, head out along the floor, tail limp, the seams gone dark
  // ---- (more moves, Rockjaw) Lunge Bite: gathered back on its haunches with the head drawn in and the plate
  // lowered; one low dart across the floor, legs a blur, nose out; the jaws gape as it arrives and it throws the
  // whole body in behind them; it clamps on, and wrenches: the tail swings one way, the head and shoulders the other
  lnCoil: rjP({ bx: -4.5, crouch: 2.6, lean: -2, neck: -0.7, head: 10, jaw: 0.15, hot: 0.6, tail: 18, yaw: 6 }),
  lnDash: rjP({ adv: 0.62, run: 1, bx: 2.5, crouch: 0.6, lean: 3, neck: 0.5, head: -8, jaw: 0.2, hot: 0.7, tail: -14 }),
  lnReach: rjP({ adv: 1, run: 0.6, bx: 3.5, crouch: 0.8, lean: 1, rear: 3, neck: 0.55, head: 4, jaw: 0.7, hot: 0.8, tail: 10 }),
  lnOpen: rjP({ adv: 1, bx: 3, crouch: 1.2, rear: 6, neck: 0.45, head: 14, jaw: 1.15, hot: 0.9, tail: 14 }),
  lnBite: rjP({ adv: 1, bx: 7, crouch: 0.2, rear: 10, neck: 1, head: -6, jaw: 0, hot: 1, tail: -10 }),
  lnHold: rjP({ adv: 1, bx: 6.5, crouch: 1, rear: 6, neck: 0.85, head: -4, jaw: 0.05, hot: 0.8, tail: -14, hyaw: -8 }),
  lnTwist: rjP({ adv: 1, bx: 6, crouch: 1.4, rear: 5, lean: 1, neck: 0.8, head: -2, jaw: 0.05, hot: 0.9, tail: -26, hyaw: -24 }),
  lnWrench: rjP({ adv: 1, bx: 3, crouch: 0.6, rear: 7, neck: 0.5, head: 8, jaw: 0.05, hot: 1, tail: 26, hyaw: 30 }),
  lnWrenchF: rjP({ adv: 1, bx: 0.5, crouch: 1.8, rear: 2, neck: 0.15, head: 6, jaw: 0.4, hot: 0.5, tail: 14, hyaw: 12 }),

  // ---- (plan 19 section 2) Hammerhead: claws planted; the front reared and the neck drawn far back, the stone head
  // tipped up over its shoulders, creeping higher; the front thrown down behind it and the plate swung down through
  // him into the floor; then it wrenches its head out of the broken floor
  hhSet: rjP({ adv: 1, bx: -1, crouch: 2.2, lean: 5, neck: 0.1, head: -12, nfx: 2, nfy: 0, ffx: 1, hot: 0.3, tail: 12 }),
  hhRear: rjP({ adv: 1, bx: -4, crouch: 0.6, rear: 18, neck: -1.2, head: 38, jaw: 0.35, nfx: 1, nfy: -3, ffx: 0, ffy: -2, hot: 0.7, tail: 22, tailUp: 4 }),
  hhTop: rjP({ adv: 1, bx: -8, crouch: 0.3, rear: 34, neck: -2.2, head: 72, jaw: 0.5, nfx: 0, nfy: -5, ffx: -1, ffy: -4, hot: 1, tail: 28, tailUp: 7 }),
  hhSwing: rjP({ adv: 1, bx: 2, crouch: 0.6, rear: 14, neck: -0.4, head: 10, jaw: 0.2, nfx: 4, nfy: -4, ffx: 3, ffy: -3, hot: 1, tail: 6, tailUp: 5 }),
  hhSmash: rjP({ adv: 1, bx: 4, crouch: 0.4, rear: 6, lean: 0, neck: 0.9, head: -34, jaw: 0, nfx: 5, nfy: 0, ffx: 4, ffy: 0, hot: 1, tail: -18, tailUp: 9 }),
  hhSmashF: rjP({ adv: 1, bx: 4, crouch: 1.6, rear: 0, lean: 6, neck: 0.9, head: -52, jaw: 0.1, nfx: 5, nfy: 0, ffx: 4, ffy: 0, hot: 0.6, tail: -24, tailUp: 3 }),
  hhPry: rjP({ adv: 1, bx: 2, crouch: 1.8, rear: 2, lean: 8, neck: 0.5, head: -24, jaw: 0.3, hot: 0.4, tail: 8, hyaw: 16 }),
  hhFree: rjP({ adv: 0.98, bx: 0, crouch: 1.3, rear: 4, neck: 0.1, head: 8, jaw: 0.2, hot: 0.2, tail: 14, hyaw: -12 }),

  down: rjP({ yaw: 12, crouch: 4, lean: 4, neck: 0.8, head: -14, jaw: 0.5, tail: -16, hot: 0 }),
};

// the tip of its snout on the screen from its feet (for the checks)
const rjTip = p => { const R = rjRig(p), q = R.scr(R.rot(R.head(14, 0, -1.5))); return { x: q.x, y: q.y * RJ.tilt - q.u }; };

ART.rockjaw = {
  rest: 'idle', facing: 'left', stepSfx: 'rjStep', stride: RJ_STRIDE, mass: 1.3, poses: RJ_POSES,
  hitY: 14, hitX: 22, front: 30, wide: 56, face: { x: -34, y: -12 },
  shoulder: p => ({ x: -14, y: -14 + Math.round(p.crouch || 0) }),
  // struck: the head snatched up and back, the body knocked back on its haunches, the tail lashing;
  // from above, flattened
  hurt: h => (h.down ? { crouch: 4, lean: 4, neck: -0.4, hot: 0.2, tail: 20 } : { bx: -4, crouch: 1.8, lean: -6, rear: 3, neck: -0.6, head: 16, jaw: 0.7, hot: 0.4, tail: 24, hyaw: -10 }),
  // Standing by: it breathes, its head sweeps low, snuffling; now and then one spade hand scrapes at the floor
  // twice (it can't help digging), and every so often it shakes its head hard, the plate rattling.
  // Aimed at, it lowers the plate at the one aiming.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 2.3, cyc = P => (q + 3) % P;
    p.q = q; p.breath = Math.sin(q * 2.2);
    p.hyaw += Math.sin(q * 0.6) * 10; p.head += Math.sin(q * 1.4) * 2 - 2; p.tail += Math.sin(q * 0.9) * 10;
    const sn = bump(cyc(5.3), 1.6, 1.4); p.head -= sn * 14; p.neck += sn * 0.4; p.jaw += sn * 0.12 * Math.max(0, Math.sin(q * 24));
    // the scrape: the near hand back and forward twice, quick
    const sc = cyc(7.9); if (sc > 5 && sc < 5.9) { const k = (sc - 5) / 0.9, w = Math.sin(k * Math.PI * 2); p.nfx = -5 * Math.max(0, -w) + 3 * Math.max(0, w); p.nfy = -2 * Math.abs(w); p.lean += 3 * Math.sin(k * Math.PI); }
    // the head shake: three quick swings, fading
    const hs = cyc(11.3); if (hs > 8 && hs < 8.75) { const k = (hs - 8) / 0.75; p.hyaw = Math.sin(k * Math.PI * 6) * 26 * (1 - k); p.hot = Math.max(p.hot, 0.4 * (1 - k)); p.head += 6; }
    if (c && c.aimed) { p.head = Math.min(p.head, -14); p.neck = Math.min(p.neck, -0.2); p.crouch += 0.8; p.hot = Math.max(p.hot, 0.4); p.hyaw = 0; }
  },
  // what of the fight shows on its body: whether its head plate is whole
  state(v, p) {
    const u = v.u; if (!u.platesMax) return;
    if (RJ_FILM.plates !== null && !v.rjFilm) { v.rjFilm = 1; u.plates = Math.min(u.plates, RJ_FILM.plates); if (typeof fightPlates === 'function') fightPlates(u); }
    p.pl = u.plates;
  },
  idleFx(v, t) {
    // grit shaken off its plate when it shakes its head
    const q = Math.floor(t * 30) / 30 + (v.u.id || 0) * 2.3, hs = (q + 3) % 11.3, n = Math.floor((q + 3) / 11.3);
    if (hs > 8.1 && hs < 8.1 + 1 / 12 + 1e-6 && v.rjShake !== n) {
      v.rjShake = n;
      Fx.kind('rjRubble', { x: v.x - 30, y: v.y - 16, dir: 1, spread: 40, up: 40, n: 5, floorY: v.y + 2, t0: t, life: 0.9, seed: 5 + n, small: 1 });
      Sfx.play('rjClack', 0);
    }
  },
  hitFx(v, t, dir, k, c) {
    Fx.kind('rjRubble', { x: c.x, y: c.y, dir, spread: 70, up: 70, n: Math.round(2 + 3 * k), floorY: v.y + 2, t0: t, life: 0.8, seed: Math.floor(t * 30), small: 1 });
  },
  onSunder(V, v, e) {
    // the plate splits: slabs of it thrown off the head, amber light out of the crack
    Fx.kind('rjRubble', { x: v.x - 30, y: v.y - 18, dir: 1, spread: 90, up: 110, n: 9, floorY: v.y + 2, t0: e.t + 0.02, life: 1.6, seed: 9 + (e.t * 10 | 0), amber: 1 });
    V.lights.push({ x: v.x - 30, y: v.y - 18, r: 36, col: [255, 160, 60], a: 0.35, t0: e.t + 0.02, life: 0.3 });
  },
  draw: rjDraw,
};
// (filming pages only: ?plates=0 its head plate starts broken)
const RJ_FILM = { plates: null };
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname)) {
  const q = new URLSearchParams(location.search);
  if (q.has('plates')) RJ_FILM.plates = +q.get('plates');
}

// ---------------------------------------------------------------- its effects
// Whole pixels, see-through only in quarter steps, hashed, never random.
const RJ_STONE = ['#0b0907', '#231c16', '#3a3027', '#4f4334', '#6e5f4b', '#968468'];
const RJ_SLATE = ['#07080a', '#1b1e24', '#3d424c', '#575d68', '#7c8390', '#aab0ba'];
const rjQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
// a chunk of stone: an irregular lump (never a square), dark edged, lit along its top, turned by `turn` (0..3)
function rjChunk(q, x, y, w, h, T, lit, turn, seed = 0) {
  const r = Math.max(w, h) / 2 + 0.6, cx = x + w / 2, cy = y + h / 2, a = turn * 0.8;
  const ca = Math.cos(a), sa = Math.sin(a), rx = w / 2 + 0.6, ry = h / 2 + 0.6;
  for (let yy = Math.floor(cy - r - 1); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(cx - r - 1); xx <= Math.ceil(cx + r); xx++) {
    const dx = xx + 0.5 - cx, dy = yy + 0.5 - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
    const d = Math.hypot(u, v) - 0.3 * hash2(Math.round(Math.atan2(v, u) * 2), seed, 13);
    if (d > 1) continue;
    q.fillStyle = d > 0.72 ? T[0] : dy < -h * 0.2 ? (lit || T[4]) : dx > w * 0.15 ? T[2] : T[3];
    q.fillRect(xx, yy, 1, 1);
  }
}
// rubble: chunks of earth and floor thrown up from (x, y), turning, falling, lying a moment where they land
// (each at its own depth, so they never line up). small: grit off its body; amber: plate slabs, lit amber.
FX_KINDS.rjRubble = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), vx = (e.dir || 1) * (h(1) - 0.3) * e.spread * 1.6, vy = -(e.up * (0.45 + 0.75 * h(2))), g = 420;
    const fy = e.floorY + Math.round((h(5) - 0.35) * 12), sz = e.small ? 1 + Math.floor(h(4) * 2) : 3 + Math.floor(h(4) * 3);
    const Tl = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, fy - e.y))) / g, T = Math.min(dt, Tl), landed = dt > Tl;
    if (landed && dt - Tl > (e.small ? 0.15 : 0.3)) continue;
    const x = Math.round(e.x + (h(3) - 0.5) * 10 + vx * T), y = Math.round(e.y + vy * T + 0.5 * g * T * T) - (landed ? sz : 0), turn = landed ? 0 : Math.floor(dt * 12 + i) % 4;
    rjQ(q, landed && dt - Tl > (e.small ? 0.08 : 0.16) ? 0.5 : 1);
    rjChunk(q, x, y, sz + 1, sz, e.amber ? RJ_SLATE : RJ_STONE, e.amber && i % 2 ? '#ffb040' : null, turn, i + e.seed);
  }
  rjQ(q, 1);
};
// the floor cracking under him: a star of cracks spreading out from one point over `grow` seconds, forking as
// they go, flattened onto the floor; just before it breaks, amber light seeps up them. After the burst the
// middle is a broken hole, its edge lifted, fading away.
FX_KINDS.rjCrack = (q, e, u, dt) => {
  const grow = e.grow, k = clamp(dt / grow, 0, 1), broke = dt > grow, fade = broke ? clamp((dt - grow - (e.life - grow) * 0.55) / ((e.life - grow) * 0.45), 0, 1) : 0;
  const heat = broke ? Math.max(0, 1 - (dt - grow) / 0.3) : smooth((dt - grow * 0.6) / (grow * 0.4));
  rjQ(q, 1 - fade);
  const px = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const line = (x0, y0, x1, y1, t) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let j = 0; j <= n; j++) {
      const x = lerp(x0, x1, j / n), y = lerp(y0, y1, j / n);
      const core = heat > 0.25 && t < 0.6 ? (heat > 0.7 && t < 0.3 ? '#ffd27a' : '#e07018') : '#140e0a';
      px(x, y - 1, '#d8c8a8'); px(x, y, core);
      if (t < 0.5) { px(x + 1, y, core); px(x, y + 1, '#0a0705'); }
    }
  };
  for (let b = 0; b < e.n; b++) {
    const h = j => hash2(b, j, e.seed), a0 = (b / e.n) * Math.PI * 2 + (h(1) - 0.5) * 0.7, len = e.r * (0.65 + 0.5 * h(2)), seg = 5;
    let x = e.x, y = e.y, a = a0;
    const reach = len * smooth(k * (1.1 - 0.2 * h(3)));
    for (let s = 0; s < seg; s++) {
      const L = len / seg, t = s / seg;
      if (t * len > reach) break;
      a += (hash2(b, s, e.seed + 3) - 0.5) * 0.9;
      const l = Math.min(L, reach - t * len), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l * e.ry;
      line(x, y, nx, ny, t);
      // a fork off it, now and then
      if (s > 0 && hash2(b, s, e.seed + 5) < 0.45 && l > L * 0.6) {
        const fa = a + (hash2(b, s, e.seed + 6) < 0.5 ? -1 : 1) * (0.6 + 0.5 * hash2(b, s, e.seed + 7)), fl = L * (0.4 + 0.5 * hash2(b, s, e.seed + 8)) * clamp((reach - t * len - L) / L + 1, 0, 1);
        line(nx, ny, nx + Math.cos(fa) * fl, ny + Math.sin(fa) * fl * e.ry, t + 0.3);
      }
      x = nx; y = ny;
    }
  }
  if (broke) {
    // the hole: dark, with its broken rim lifted and lit on the far side
    const r = e.hole;
    for (let yy = -Math.ceil(r * e.ry) - 1; yy <= Math.ceil(r * e.ry) + 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
      const d = Math.hypot(xx / r, yy / (r * e.ry)), jag = 0.82 + 0.25 * hash2(Math.round(Math.atan2(yy, xx) * 5), 1, e.seed);
      if (d > jag + 0.12) continue;
      px(e.x + xx, e.y + yy, d > jag ? (yy < 0 ? '#86745c' : '#2a231c') : d > jag - 0.2 ? '#1a1410' : '#070504');
    }
  }
  rjQ(q, 1);
};
// grit flung at him from a spade hand: a fan of pebbles thrown along the ground and up into his face, with a
// plume of dust that follows them and hangs
FX_KINDS.rjSpray = (q, e, u, dt) => {
  const D = ['#d8cfc4', '#a89e8c', '#6f6458'];
  // the plume: puffs along the throw, swelling and thinning
  for (let i = 0; i < 6; i++) {
    const h = j => hash2(i, j, e.seed), late = i * 0.025, a = dt - late;
    if (a < 0) continue;
    const kk = clamp(a / (e.life - late), 0, 1), r = (2.4 + 2.6 * h(1)) * (0.5 + kk), along = Math.min(1, a / e.fly) * (0.35 + 0.65 * (i / 5));
    const cx = lerp(e.x, e.tx, along) + (h(2) - 0.5) * 6, cy = lerp(e.y, e.ty, along) - 2 - a * 8 + (h(3) - 0.5) * 6;
    for (let yy = -Math.ceil(r); yy <= Math.ceil(r); yy++) for (let xx = -Math.ceil(r); xx <= Math.ceil(r); xx++) {
      const d = Math.hypot(xx, yy * 1.2) / r, hx = Math.round(cx + xx), hy = Math.round(cy + yy);
      if (d > 1 || hash2(hx, hy, e.seed + i) < kk * 1.1 - 0.05 + d * 0.3) continue;
      rjQ(q, 0.75); q.fillStyle = D[yy < -r * 0.3 ? 0 : d > 0.7 ? 2 : 1]; q.fillRect(hx, hy, 1, 1);
    }
  }
  // the pebbles: out along the throw, a little arc, then falling past him
  rjQ(q, 1);
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed + 1), late = h(1) * 0.05, a = dt - late;
    if (a < 0 || a > e.fly * 1.6) continue;
    const k = a / e.fly, spread = (h(2) - 0.5) * 18, x = lerp(e.x, e.tx + (h(3) - 0.3) * 10 * (e.dir || 1), k), y = lerp(e.y, e.ty + spread, k) - Math.sin(Math.min(1, k) * Math.PI) * 6 + (k > 1 ? (k - 1) * (k - 1) * 90 : 0);
    rjChunk(q, Math.round(x), Math.round(y), 1 + (i % 3 === 0 ? 1 : 0), 1, RJ_STONE, null, i % 4, i);
  }
};

// set off by the view as its moves play
ART.rockjaw.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), id = a.id;
  if (id === 'rjButt') a.blows.forEach((b, i) => {
    if (due('bt' + i, b.L)) {
      Sfx.play(i === 2 ? 'rjCrunch' : 'rjKnock', b.L - t);
      Fx.kind('rjRubble', { x: tv.x - dir * 6, y: tv.y - 18, dir: -dir, spread: 50, up: 60, n: i === 2 ? 5 : 3, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 11 + i, small: 1 });
      Fx.dust({ x: av.x - dir * 14, y: av.y, dir: -dir, n: i === 2 ? 5 : 3, t0: b.L });
      if (i === 2) { V.shake = { t0: b.L, amp: 2.5 }; V.lights.push({ x: tv.x, y: tv.y - 18, r: 30, col: [255, 170, 80], a: 0.2, t0: b.L, life: 0.12 }); }
    }
  });
  if (id === 'rjGrit') a.blows.forEach((b, i) => {
    // each throw: grit kicked up where the hand rips through the floor, then the spray into his face
    const T0 = b.L - 0.07;
    if (due('gs' + i, T0)) {
      Sfx.play('rjScoop', T0 - t);
      const near = i % 2 === 0 || i === 4, hx = av.x + dir * (16 + (near ? 2 : 0)), hy = av.y - (near ? 2 : 4);
      Fx.kind('rjSpray', { x: hx, y: hy, tx: tv.x - dir * 2, ty: tv.y - 24, dir, n: i === 4 ? 14 : 9, fly: 0.08, t0: T0, life: 0.55, seed: 21 + i });
      Fx.dust({ x: hx, y: av.y, dir: -dir, n: 3, t0: T0 });
    }
    if (due('gh' + i, b.L)) { Sfx.play('rjPelt', b.L - t); if (i === 4) Fx.dust({ x: tv.x, y: tv.y - 20, dir, n: 6, t0: b.L }); }
  });
  // (more moves, Rockjaw) Lunge Bite: dust thrown back as it pushes off and as it brakes; the plate's seams flare
  // amber as the jaws gape; the bite cracks shut; the wrench throws grit off him
  if (id === 'rjLunge') {
    const T0 = a.t0, live = i => !(a.done && i >= a.bi);
    if (due('push', T0 + 0.16)) { Sfx.play('rjScrabble', T0 + 0.16 - t); Fx.dust({ x: av.x + dir * 4, y: av.y, dir: -dir, n: 5, t0: T0 + 0.16 }); }
    if (due('brake', T0 + 0.6)) Fx.dust({ x: av.x - dir * 10, y: av.y, dir, n: 4, t0: T0 + 0.6 });
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      if (i === 0 && due('gape', b.L - 0.16)) V.lights.push({ x: av.x + dir * 30, y: av.y - 14, r: 22, col: [255, 160, 60], a: 0.22, t0: b.L - 0.16, life: 0.2 });
      if (due('ln' + i, b.L)) {
        Sfx.play(i === 0 ? 'rjSnap' : 'rjCrunch', b.L - t);
        Fx.kind('rjRubble', { x: tv.x - dir * 4, y: tv.y - 20, dir: i === 0 ? -dir : dir, spread: 50, up: 60, n: i === 0 ? 3 : 5, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 101 + i, small: 1 });
        if (i === 1) { V.shake = { t0: b.L, amp: 2 }; Fx.dust({ x: av.x - dir * 10, y: av.y, dir: -dir, n: 4, t0: b.L }); }
      }
    });
  }
  if (id === 'rjBurrow') {
    const b = a.blows[0], T0 = a.t0;
    // digging in: the floor ripped up and thrown back over its shoulders, a beat to each churn of the hands
    for (let k = 0; k < 5; k++) {
      const T = T0 + 0.34 + k * 0.16;
      if (due('dg' + k, T)) {
        Sfx.play('rjDig', T - t);
        Fx.kind('rjRubble', { x: av.x + dir * 14, y: av.y - 2, dir: -dir, spread: 60, up: 110, n: 6, floorY: av.y + 2, t0: T, life: 1.0, seed: 31 + k });
        Fx.dust({ x: av.x + dir * 10, y: av.y, dir: -dir, n: 4, t0: T });
      }
    }
    if (due('gone', T0 + 1.04)) { Sfx.play('rjRumble', T0 + 1.04 - t); V.shake = { t0: T0 + 1.04, amp: 1.5 }; }
    // the ridge of earth running under the floor: dust thrown off it, and its rumble
    for (let k = 0; k < 8; k++) {
      const T = T0 + 1.1 + k * 0.1;
      if (due('tn' + k, T)) { Fx.dust({ x: av.x - dir * 6, y: av.y, dir: -dir, n: 3, t0: T }); if (k % 2 === 0) Sfx.play('rjDig', T - t); }
    }
    // the warning: the floor under him cracks, slowly and then all at once; a rumble; amber at the end
    const Tc = b.L - 0.72;
    if (due('crack', Tc)) {
      Fx.kind('rjCrack', { x: tv.x - dir * 32, y: tv.y + 1, n: 8, r: 38, ry: 0.36, hole: 12, grow: 0.72, t0: Tc, life: 2.2, seed: 61, floor: true });
      Sfx.play('rjCrackle', Tc - t); Sfx.play('rjRumble', Tc - t);
      V.shake = { t0: Tc, amp: 1 };
    }
    if (due('crack2', b.L - 0.3)) { Sfx.play('rjCrackle', b.L - 0.3 - t); V.lights.push({ x: tv.x - dir * 32, y: tv.y, r: 34, col: [255, 140, 40], a: 0.3, t0: b.L - 0.3, life: 0.34, grow: true }); }
    // it breaks through: slabs of floor thrown up round it, a crash, a jolt
    if (due('burst', b.L - 0.1)) {
      Sfx.play('rjBurst', b.L - 0.1 - t); V.shake = { t0: b.L - 0.1, amp: 5 };
      Fx.kind('rjRubble', { x: av.x + dir * 10, y: av.y, dir: 1, spread: 70, up: 120, n: 6, floorY: tv.y + 2, t0: b.L - 0.1, life: 1.2, seed: 71 });
      Fx.dust({ x: av.x + dir * 22, y: av.y, dir: 1, n: 6, t0: b.L - 0.08 }); Fx.dust({ x: av.x, y: av.y, dir: -1, n: 6, t0: b.L - 0.08 });
      V.lights.push({ x: av.x + dir * 10, y: av.y - 8, r: 44, col: [255, 170, 80], a: 0.3, t0: b.L - 0.1, life: 0.2 });
    }
    if (due('bite', b.L)) Sfx.play('rjCrunch', b.L - t);
    // it drops back down its hole: the edge caves in after it
    if (due('drop', b.L + 0.6)) { Sfx.play('rjThud', b.L + 0.6 - t); Sfx.play('rjDig', b.L + 0.64 - t); V.shake = { t0: b.L + 0.6, amp: 2 }; Fx.dust({ x: av.x + dir * 20, y: av.y, dir: 1, n: 5, t0: b.L + 0.6 }); Fx.dust({ x: av.x + dir * 8, y: av.y, dir: -1, n: 4, t0: b.L + 0.62 }); }
    for (let k = 0; k < 5; k++) { const T = b.L + 0.86 + k * 0.1; if (due('th' + k, T)) { Fx.dust({ x: av.x + dir * 4, y: av.y, dir: dir, n: 2, t0: T }); if (k % 2 === 0) Sfx.play('rjDig', T - t); } }
    // and comes up at home, shaking the earth off
    if (due('up', b.L + 1.4)) {
      Sfx.play('rjBurst', b.L + 1.4 - t);
      Fx.kind('rjRubble', { x: av.x + dir * 8, y: av.y - 2, dir: 1, spread: 60, up: 110, n: 6, floorY: av.y + 2, t0: b.L + 1.4, life: 1.0, seed: 91 });
      Fx.dust({ x: av.x, y: av.y, dir: -dir, n: 5, t0: b.L + 1.4 });
    }
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // its feet: a soft scuff with a claw click
  rjStep(S, t) {
    S.burst(t, { dur: 0.04, f: 700, f1: 200, type: 'lowpass', gain: 0.08, air: 0.1 });
    S.thump(t, { f0: 140, f1: 70, dur: 0.05, gain: 0.1 });
    S.burst(t + 0.006, { dur: 0.015, f: 2600, q: 5, gain: 0.05, air: 0 });
  },
  // a low throaty growl
  rjGrowl(S, t) {
    S.tone(t, 0.34, { type: 'sawtooth', f0: 70, f1: 58, gain: 0.065, attack: 0.05 });
    S.noise(t, 0.34, { filter: 'bandpass', f0: 500, f1: 380, q: 2, gain: 0.05, attack: 0.05 });
    S.scrape(t, { dur: 0.34, f0: 420, f1: 320, q: 4, gain: 0.05, flutter: 26, peak: 0.35 });
  },
  // a snort through the nose as it braces to throw
  rjHuff(S, t) {
    S.burst(t, { dur: 0.02, f: 1400, q: 1.4, gain: 0.07 });
    S.noise(t, 0.16, { filter: 'bandpass', f0: 1400, f1: 900, q: 1.4, gain: 0.07, attack: 0.01 });
  },
  // the stone head against him: a hard knock
  rjKnock(S, t) {
    S.burst(t, { dur: 0.02, f: 3500, type: 'highpass', gain: 0.16 });
    S.burst(t, { dur: 0.04, f: 1700, q: 3, gain: 0.14 });
    S.thump(t, { f0: 220, f1: 85, dur: 0.11, gain: 0.26 });
    S.debris(t + 0.015, 2, 0.06, 1500, 2800, 0.025);
  },
  // the heavy butt, or the jaws: a crunch of stone and teeth
  rjCrunch(S, t) {
    S.burst(t, { dur: 0.02, f: 3200, type: 'highpass', gain: 0.16 });
    S.burst(t, { dur: 0.1, f: 1800, f1: 400, type: 'lowpass', gain: 0.22 });
    S.thump(t, { f0: 160, f1: 50, dur: 0.16, gain: 0.3 });
    S.scrape(t + 0.01, { dur: 0.08, f0: 1600, f1: 900, q: 2, gain: 0.06, flutter: 80, peak: 0.1 });
    S.debris(t + 0.02, 3, 0.1, 1200, 2800, 0.03);
  },
  // its plate rattling when it shakes
  rjClack(S, t) { for (let i = 0; i < 3; i++) { S.burst(t + i * 0.05, { dur: 0.03, f: 1300 + i * 200, q: 5, gain: 0.09 }); S.thump(t + i * 0.05, { f0: 300 + i * 30, f1: 160, dur: 0.03, gain: 0.04 }); } },
  // a spade hand ripping through the floor
  rjScoop(S, t) {
    S.burst(t, { dur: 0.02, f: 1500, q: 1.5, gain: 0.08 });
    S.scrape(t, { dur: 0.1, f0: 900, f1: 2400, q: 1.6, gain: 0.1, flutter: 60, peak: 0.2 });
    S.debris(t + 0.03, 3, 0.1, 1500, 3200, 0.03);
  },
  // grit pattering on him
  rjPelt(S, t) { S.debris(t, 5, 0.08, 2800, 4400, 0.08); },
  // digging: a crunching scrape of earth
  rjDig(S, t) {
    S.burst(t, { dur: 0.04, f: 700, f1: 300, type: 'lowpass', gain: 0.12 });
    S.scrape(t, { dur: 0.12, f0: 700, f1: 400, q: 1.4, gain: 0.08, flutter: 50, peak: 0.15 });
    S.debris(t + 0.03, 2, 0.06, 2000, 3200, 0.03);
  },
  // under the floor: a deep rumble
  rjRumble(S, t) {
    S.noise(t, 0.7, { filter: 'lowpass', f0: 160, f1: 260, gain: 0.18, attack: 0.2 });
    S.tone(t, 0.7, { type: 'sawtooth', f0: 38, f1: 46, gain: 0.05, attack: 0.25 });
    S.scrape(t, { dur: 0.7, f0: 200, f1: 320, q: 2, gain: 0.08, flutter: 16, peak: 0.6 });
  },
  // the floor cracking: dry snaps, faster and faster
  rjCrackle(S, t) {
    for (let i = 0; i < 6; i++) { const k = 1 - Math.pow(1 - i / 6, 1.6); S.burst(t + k * 0.6, { dur: 0.02, f: 2200 + i * 200, q: 1.5, gain: 0.08 + i * 0.014 }); }
    S.scrape(t, { dur: 0.65, f0: 400, f1: 700, q: 2, gain: 0.04, flutter: 20, peak: 0.9 });
  },
  // bursting up through it: a crash of stone
  rjBurst(S, t) {
    S.burst(t, { dur: 0.03, f: 3500, type: 'highpass', gain: 0.24 });
    S.thump(t, { f0: 110, f1: 36, dur: 0.32, gain: 0.34 });
    S.burst(t, { dur: 0.32, f: 2400, f1: 300, type: 'lowpass', gain: 0.32 });
    S.debris(t + 0.04, 7, 0.3, 1000, 2800, 0.055);
  },
  // (more moves, Rockjaw) its claws scrabbling on stone as it darts: a fast patter
  rjScrabble(S, t) {
    for (let i = 0; i < 7; i++) S.burst(t + i * 0.04, { dur: 0.018, f: 2200 + (i % 3) * 400, q: 4, gain: 0.07, air: 0.1 });
    S.scrape(t, { dur: 0.3, f0: 900, f1: 600, q: 2, gain: 0.04, flutter: 25, peak: 0.3 });
  },
  // (more moves, Rockjaw) a dry hiss through the jaws as it comes
  rjHiss(S, t) {
    S.noise(t, 0.26, { filter: 'bandpass', f0: 2600, f1: 3400, q: 1.8, gain: 0.06, attack: 0.03 });
    S.scrape(t, { dur: 0.26, f0: 3000, f1: 3800, q: 2, gain: 0.035, flutter: 85, peak: 0.25 });
    S.tone(t, 0.2, { type: 'sawtooth', f0: 90, f1: 120, gain: 0.03, attack: 0.02 });
  },
  // (more moves, Rockjaw) the jaws slamming shut: a sharp stone clack with a wet thud
  rjSnap(S, t) {
    S.burst(t, { dur: 0.02, f: 2800, type: 'highpass', gain: 0.26 });
    S.burst(t, { dur: 0.03, f: 1400, q: 3, gain: 0.1 });
    S.tone(t, 0.05, { type: 'square', f0: 520, f1: 240, gain: 0.05, attack: 0.002 });
    S.thump(t, { f0: 170, f1: 68, dur: 0.11, gain: 0.26 });
  },
  // flopping onto its belly
  rjThud(S, t) {
    S.burst(t, { dur: 0.1, f: 900, f1: 200, type: 'lowpass', gain: 0.2 });
    S.thump(t, { f0: 120, f1: 45, dur: 0.16, gain: 0.3 });
    S.debris(t + 0.02, 2, 0.06, 1200, 2400, 0.02);
  },
});

// its numbers: stone grey, edged in its amber, blocky and a little forward-leaning, like it digs
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.rockjaw = {
  slant: 0.08, bold: true, line: '#120a04', drop: '#4a2408',
  fill: ['#f4f0ea', '#cfc6b8', '#a0927e', '#e07018', '#3a1604'],
};

// ---------------------------------------------------------------- (plan 19) Hammerhead
// The split it leaves: from under the plate a fissure races away along the floor (away from the Rockjaw, under him
// and past), jagged, forking twice, its lips lit and dark inside, amber in it for a moment; and the flagstones where
// the head came down tipped up on edge either side.
FX_KINDS.hhFissure = (q, e, u, dt) => {
  const run = clamp(dt / e.run, 0, 1), fade = clamp((dt - e.life * 0.6) / (e.life * 0.4), 0, 1), heat = Math.max(0, 1 - dt / 0.35);
  rjQ(q, 1 - fade);
  const px = (x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const crack = (x0, y0, ang, len, w, seed) => {
    let x = x0, y = y0, a = ang;
    const n = Math.ceil(len * smooth(run));
    for (let s = 0; s < n; s++) {
      if (s % 4 === 0) a = ang + (hash2(s, 1, seed) - 0.5) * 0.9;
      x += e.dir * Math.cos(a); y += Math.sin(a) * 0.4;
      const t = s / len, wid = Math.max(1, Math.round(w * (1 - t)));
      px(x, y - 1, '#c8b898');
      for (let k = 0; k < wid; k++) px(x, y + k, k === 0 && heat > 0.2 && t < 0.6 ? (heat > 0.6 ? '#ffd27a' : '#e07018') : '#0a0705');
      if (s === Math.round(len * 0.35) || s === Math.round(len * 0.62)) crack(x, y, ang + (hash2(s, 2, seed) < 0.5 ? -0.8 : 0.8), len * 0.3, 1, seed + s);
    }
  };
  crack(e.x, e.y, 0.1, e.len, 3, e.seed);
  crack(e.x, e.y, Math.PI - 0.3, e.len * 0.3, 2, e.seed + 9);
  // the tipped slabs: two flagstones either side of the blow, stood on edge, settling back as it fades
  for (const sd of [-1, 1]) {
    const tip = Math.max(0, 1 - dt / (e.life * 0.7)), w = 7, h = Math.round(1 + 5 * tip * (dt < 0.05 ? dt / 0.05 : 1));
    const x0 = Math.round(e.x + sd * 9 - (sd < 0 ? w : 0)), y0 = Math.round(e.y + sd * 2);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) px(x0 + xx + (sd > 0 ? yy >> 1 : -(yy >> 1)), y0 - yy, yy === h - 1 ? RJ_STONE[5] : xx === 0 || xx === w - 1 ? RJ_STONE[0] : RJ_STONE[yy > h / 2 ? 3 : 2]);
  }
  rjQ(q, 1);
};

(function () {
  const prev = ART.rockjaw.actFx;
  ART.rockjaw.actFx = function (V, a, t, due, dir) {
    if (prev) prev.call(this, V, a, t, due, dir);
    if (a.id !== 'rjHammer') return;
    const av = V.of(a.actor), tv = V.of(a.target), b = a.blows[0];
    if (!b) return;
    // the hands dug in; the head raised: gravel sliding off the plate down its back, the seams lit
    if (due('set', b.L - 0.9)) { Sfx.play('rjDig', b.L - 0.9 - t); Fx.dust({ x: av.x + dir * 16, y: av.y, dir: -dir, n: 3, t0: b.L - 0.9 }); }
    if (due('raise', b.L - 0.5)) {
      Sfx.play('hhCreak', b.L - 0.5 - t);
      Fx.kind('rjRubble', { x: av.x + dir * 8, y: av.y - 40, dir: -dir, spread: 30, up: 20, n: 5, floorY: av.y + 2, t0: b.L - 0.5, life: 0.8, seed: 171, small: 1 });
      V.lights.push({ x: av.x + dir * 6, y: av.y - 42, r: 30, col: [255, 160, 60], a: 0.18, t0: b.L - 0.5, life: 0.5, grow: true });
    }
    if (due('swing', b.L - 0.12)) Sfx.play('hhSwing', b.L - 0.12 - t);
    // the plate comes down through him and into the floor: the split races off under him, slabs tip up, the floor jumps
    if (due('hit', b.L)) {
      const cx = tv.x - dir * 14, cy = a.target.y + 1;
      Sfx.play('hhSmash', b.L - t); V.shake = { t0: b.L, amp: 6, dir: 1 };
      Fx.kind('hhFissure', { x: cx, y: cy, dir, len: 70, run: 0.22, t0: b.L, life: 1.8, seed: 181 });
      Fx.kind('rjRubble', { x: cx, y: cy - 6, dir: -dir, spread: 70, up: 120, n: 5, floorY: cy + 1, t0: b.L, life: 0.9, seed: 183, amber: 1 });
      Fx.kind('rjRubble', { x: cx, y: cy - 4, dir, spread: 60, up: 90, n: 4, floorY: cy + 1, t0: b.L, life: 0.8, seed: 185, small: 1 });
      for (const dd of [-1, 1]) Fx.dust({ x: cx + dd * 10, y: cy, dir: dd, n: 6, t0: b.L });
      Fx.ring({ x: cx, y: cy, r0: 6, r1: 38, ry: 0.3, t0: b.L, life: 0.32, tones: ['#d8c8a8', '#86745c', '#3a3027'] });
      V.lights.push({ x: cx, y: cy - 8, r: 46, col: [255, 170, 80], a: 0.32, t0: b.L, life: 0.14 });
    }
    // worked free: a twist and a spill of grit
    if (due('pry', b.L + 0.36)) { Sfx.play('rjScrabble', b.L + 0.36 - t); Fx.kind('rjRubble', { x: tv.x - dir * 14, y: a.target.y - 6, dir: -dir, spread: 40, up: 50, n: 4, floorY: a.target.y + 2, t0: b.L + 0.36, life: 0.8, seed: 187, small: 1 }); }
  };
})();
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the head raised: stone grinding on stone at the collar, a long low strain
  hhCreak(S, t) {
    S.scrape(t, { dur: 0.42, f0: 260, f1: 180, q: 3, gain: 0.09, flutter: 18, peak: 0.6 });
    S.tone(t, 0.42, { type: 'sawtooth', f0: 70, f1: 54, gain: 0.04, attack: 0.15 });
    S.debris(t + 0.1, 4, 0.3, 1600, 3000, 0.02);
  },
  // the hammer coming down: a short heavy whoom
  hhSwing(S, t) { S.swish(t, { dur: 0.14, f0: 180, fp: 900, f1: 500, q: 1, gain: 0.18, peak: 0.85 }); },
  // stone on him and on into the floor: a crack, a deep boom, the floor splitting away
  hhSmash(S, t) {
    S.burst(t, { dur: 0.03, f: 3800, type: 'highpass', gain: 0.26 });
    S.thump(t, { f0: 96, f1: 28, dur: 0.46, gain: 0.42 });
    S.burst(t, { dur: 0.34, f: 1800, f1: 160, type: 'lowpass', gain: 0.34 });
    for (let i = 0; i < 5; i++) S.burst(t + 0.05 + i * 0.045, { dur: 0.02, f: 2600 - i * 240, q: 1.5, gain: 0.08 });
    S.debris(t + 0.04, 6, 0.35, 900, 2600, 0.05);
  },
});

// (smoothing pass, 2026-12-06) keys run on, holds settle, the tail drags
// (smoothing pass 2, 2026-12-07, the user: "they could have much smoother animations as whole") the head, jaw and
// the head's turn trail the body too (a move that strikes with them turns that off: lagOff), the tail drags longer
smoothArt(ART.rockjaw, { lag: { tail: 0.12, tailUp: 0.12, hyaw: 0.09, head: 0.06, neck: 0.05, jaw: 0.05 }, hold: { crouch: 1, head: 3, lean: 1, rear: 2 }, damp: 0.5 });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on from under the floor: the floor cracks where it will stand and heaves up into a mound, then it bursts out
// jaws first in a spray of slabs, flops forward onto its hands, and shakes the dirt off like a wet dog, grit flying.
// It falls trying to get away the only way it knows: it noses into the dirt to burrow, gets halfway, and stops, stuck
// with its back end in the air; the tail gives one twitch and goes limp.
Object.assign(RJ_POSES, {
  lfUnder: rjP({ sink: 36, mound: 0 }),
  lfHeave: rjP({ sink: 36, mound: 0.75 }),
  lfBurst: rjP({ sink: 14, rear: 60, pv: 6, neck: 0.3, head: 10, jaw: 1.2, nfx: 4, nfy: -8, ffx: 3, ffy: -7, hot: 1, mound: 0.6, tail: 0 }),
  lfHang: rjP({ sink: 6, rear: 44, pv: 6, neck: 0.6, head: -2, jaw: 0.3, nfx: 7, nfy: -6, ffx: 6, ffy: -5, hot: 0.7, mound: 0.5 }),
  lfFlop: rjP({ sink: 0, rear: 0, pv: 6, crouch: 2.4, lean: 4, neck: 0.3, head: -6, jaw: 0.2, nfx: 2, nfy: 0, ffx: 1, ffy: 0, hot: 0.4, mound: 0.35, tail: 10, yaw: 6 }),
  lfShake: rjP({ crouch: 1, lean: 0, neck: 0.2, head: 4, jaw: 0.3, hot: 0.2, mound: 0.25, yaw: 10, tail: 0 }),
  lfDig0: rjP({ bx: 1, lean: 12, crouch: 1, neck: 0.3, head: -24, jaw: 0.4, nfx: -3, nfy: -3, ffx: 2, ffy: -1, tail: 10, tailUp: 2, hot: 0.3, yaw: 6 }),
  lfDigA: rjP({ bx: 1, sink: 4, lean: 22, neck: 0.3, head: -30, nfx: -6, nfy: 0, ffx: 4, ffy: -4, mound: 0.4, tail: 16, tailUp: 5, hot: 0.25, yaw: 6 }),
  lfDigB: rjP({ bx: 1, sink: 8, lean: 28, neck: 0.3, head: -30, nfx: 4, nfy: -4, ffx: -6, ffy: 0, mound: 0.6, tail: -12, tailUp: 8, hot: 0.15, yaw: 6 }),
  lfStuck: rjP({ bx: 1, sink: 9, lean: 30, neck: 0.3, head: -30, nfx: -1, nfy: -1, ffx: 0, ffy: -1, mound: 0.65, tail: 4, tailUp: 10, hot: 0, yaw: 6 }),
  lfLimp: rjP({ bx: 1, sink: 9, lean: 30, neck: 0.3, head: -30, nfx: 0, nfy: 0, ffx: 0, ffy: 0, mound: 0.65, tail: -6, tailUp: 2, hot: 0, yaw: 6 }),
});
ARRIVE.rockjaw = {
  len: 1.75,
  keys: [[0, 'lfUnder', 0], [0.42, 'lfHeave', 0.38], [0.56, 'lfBurst', 0.12, 'out'], [0.74, 'lfHang', 0.16], [0.92, 'lfFlop', 0.16, 'in'], [1.06, 'lfShake', 0.14], [1.48, 'lfShake', 0], [1.75, 'idle', 0.26]],
  // the shake: the whole body wrung from head to tail and back, fast, and dying away
  at(v, s, p) {
    const k = LIFE.bump(s, 1.02, 0.5), w = Math.sin((s - 1.02) * 42);
    if (k > 0) { p.hyaw += 34 * w * k; p.yaw += 10 * w * k; p.tail += -40 * w * k; p.head += 6 * k; p.jaw += 0.3 * k; }
  },
  cues: [[0.02, (V, v, t) => { Sfx.play('rjRumble'); Fx.kind('rjCrack', { x: v.u.x, y: v.u.y + 1, n: 7, r: 30, ry: 0.36, hole: 10, grow: 0.42, t0: t, life: 1.6, seed: 61, floor: true }); LIFE.shake(V, t, 1, 0.45); }],
    [0.3, () => Sfx.play('rjCrackle')],
    [0.52, (V, v, t) => { Sfx.play('rjBurst'); LIFE.shake(V, t, 3, 0.3); Fx.kind('rjRubble', { x: v.u.x - 8, y: v.u.y, dir: 1, spread: 70, up: 120, n: 6, floorY: v.u.y + 2, t0: t, life: 1.1, seed: 71 }); Fx.dust({ x: v.u.x - 18, y: v.u.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: v.u.x + 10, y: v.u.y, dir: -1, n: 5, t0: t }); V.lights.push({ x: v.u.x, y: v.u.y - 8, r: 40, col: [255, 170, 80], a: 0.25, t0: t, life: 0.2 }); }],
    [0.92, (V, v, t) => { Sfx.play('rjThud'); Fx.dust({ x: v.u.x - 20, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [1.06, (V, v, t) => { Sfx.play('rjHuff'); Fx.kind('rjRubble', { x: v.u.x + 4, y: v.u.y - 14, dir: 1, spread: 40, up: 50, n: 4, floorY: v.u.y + 2, t0: t, life: 0.7, seed: 77, small: 1 }); Fx.kind('rjRubble', { x: v.u.x + 4, y: v.u.y - 14, dir: -1, spread: 40, up: 50, n: 4, floorY: v.u.y + 2, t0: t + 0.1, life: 0.7, seed: 78, small: 1 }); }]],
};
FALL.rockjaw = {
  len: 1.6, lie: 0.6,
  keys: [[0, 'lfDig0', 0], [0.2, 'lfDig0', 0.2], [0.42, 'lfDigA', 0.2], [0.62, 'lfDigB', 0.18], [0.84, 'lfDigA', 0.2], [1.0, 'lfStuck', 0.16, 'out'], [1.2, 'lfStuck', 0], [1.32, 'lfLimp', 0.12, 'in'], [1.6, 'lfLimp', 0]],
  at(v, s, p) { const k = LIFE.bump(s, 1.14, 0.18); p.tail += 30 * k; p.tailUp += 4 * k; },          // the tail's one twitch
  cues: [[0.4, (V, v, t) => { Sfx.play('rjDig'); Fx.kind('rjRubble', { x: v.x - 14, y: v.u.y - 2, dir: 1, spread: 50, up: 90, n: 5, floorY: v.u.y + 2, t0: t, life: 0.9, seed: 33 }); }],
    [0.62, (V, v, t) => { Sfx.play('rjDig'); Fx.kind('rjRubble', { x: v.x - 14, y: v.u.y - 2, dir: 1, spread: 50, up: 90, n: 4, floorY: v.u.y + 2, t0: t, life: 0.9, seed: 34 }); Fx.dust({ x: v.x - 12, y: v.u.y, dir: -1, n: 4, t0: t }); }],
    [0.84, (V, v, t) => { Sfx.play('rjDig'); Fx.dust({ x: v.x - 12, y: v.u.y, dir: -1, n: 3, t0: t }); }],
    [1.0, () => Sfx.play('rjThud')]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Rockjaw's renewal
// Earth and the amber in its plate's seams. Grit lifts off the floor and shakes while it winds up; the butts drive a
// blunt fan of slate off his guard; the spade claws throw real clods in an arc of dirt; the bite is two rows of stone
// teeth; the wrench tears sideways; the burrow leaves a furrow across the floor and comes up through a crown of earth;
// the hammer splits the floor in a row of slabs that runs on past him. Its old effects stay under these.
{
  const X = A1FX, AM = ['#fff2d0', '#ffb040', '#e07018', '#8a3a0a', '#3a1604'], SL = [RJ_SLATE[0], RJ_SLATE[2], RJ_SLATE[3], RJ_SLATE[5]], ER = [RJ_STONE[0], RJ_STONE[2], RJ_STONE[4], '#b89a70'], DUST = ['#c0a888', '#8f7a60', '#5c4c3c'];
  // the wind-up: grit and small stones lifted off the floor round it, shivering, then drawn to the head as the seams glow
  FX_KINDS.a1rjLift = (q, e, u) => {
    const c = X.at(e), fy = e.v ? e.v.u.y : e.fy;
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, e.seed), k = clamp((u - h(1) * 0.3) / 0.7, 0, 1); if (k <= 0 || k >= 1) continue;
      const x0 = c.x + (h(2) - 0.5) * e.r * 2.4, up = smooth(Math.min(1, k * 1.7)) * (6 + h(3) * e.r * 0.9), pull = easeIn(clamp((k - 0.55) / 0.45, 0, 1));
      const x = lerp(x0 + (hash2(Math.floor(u * 40), i, 3) < 0.5 ? 1 : 0), c.x, pull), y = lerp(fy - up, c.y, pull);
      if (pull > 0.1) X.ln(q, lerp(x0, c.x, pull - 0.1), lerp(fy - up, c.y, pull - 0.1), x, y, AM[2], 0.75);
      X.chunk(q, x, y, 2 + 2 * h(4), i + Math.floor(u * 9), ER);
    }
    if (u > 0.45) { const s = (u - 0.45) / 0.55; X.shard(q, c.x - 5 * s, c.y, 0, 10 * s, 3, [null, AM[2], AM[1], AM[0]]); X.shard(q, c.x, c.y - 5 * s, 90, 10 * s, 3, [null, AM[2], AM[1], AM[0]]); }
  };
  // a butt: a blunt fan of slate driven out the way the head came, round a hot amber heart
  FX_KINDS.a1rjKnock = (q, e, u, dt) => {
    const go = easeOut(Math.min(1, u * 2.2)), k = clamp((u - 0.4) / 0.6, 0, 1);
    if (u < 0.2) for (let i = 0; i < 5; i++) X.shard(q, e.x, e.y, i * 72 + e.seed * 40, e.r * (0.7 + 0.5 * hash2(i, 7, e.seed)), e.r * 0.6, [null, AM[1], AM[0], '#ffffff'], 1);
    for (let i = 0; i < 6; i++) { const f = i / 5 - 0.5, an = f * 150 + (hash2(i, 1, e.seed) - 0.5) * 16, L = e.r * (1.1 - Math.abs(f) * 0.5) * (1 - k * 0.8), d = e.r * (0.3 + 0.8 * go), c = Math.cos(an * D2R) * e.dir, s = Math.sin(an * D2R);
      X.shard(q, e.x + c * d, e.y + s * d, Math.atan2(s, c) / D2R, L, e.r * 0.4, u < 0.12 ? [AM[2], AM[1], AM[0], '#ffffff'] : SL, 1 - k); }
    X.debris(q, { x: e.x, y: e.y, n: e.big ? 9 : 4, sp: e.big ? 120 : 80, up: 100, dir: e.dir, fy: e.fy, size: 4, seed: e.seed + 2 }, dt, SL);
  };
  // a throw of the claws: the floor torn out in an arc of dirt, heavy clods at its front, breaking over his face
  FX_KINDS.a1rjThrow = (q, e, u, dt) => {
    const k = clamp(dt / e.fly, 0, 1), cx = (e.x + e.tx) / 2, top = Math.min(e.y, e.ty) - 10, B = s => { const i = 1 - s; return [i * i * e.x + 2 * i * s * cx + s * s * e.tx, i * i * e.y + 2 * i * s * top + s * s * e.ty]; };
    const tail = clamp((dt - e.fly * 0.6) / 0.28, 0, 1), N = 26;
    for (let i = 0; i < N; i++) { const s = i / (N - 1); if (s > k || s < tail) continue; const p = B(s), w = 2 + 5 * Math.sin(Math.PI * Math.min(1, (s - tail) / Math.max(0.05, k - tail))); X.puff(q, p[0], p[1], w, tail * 0.5, DUST, e.seed + i); }
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), s = k * (0.55 + 0.45 * h(1)); if (k >= 1) break; const p = B(s); X.chunk(q, p[0] + (h(2) - 0.5) * 9, p[1] + (h(3) - 0.5) * 11, 2 + 3 * h(4), i + Math.floor(dt * 30), ER); }
    if (dt > e.fly) { const b = dt - e.fly; X.debris(q, { x: e.tx, y: e.ty, n: e.n, sp: 70, up: 60, dir: e.dir, fy: e.fy, size: 4, seed: e.seed + 4, lie: 0.5 }, b, ER); if (b < 0.35) for (let i = 0; i < 5; i++) X.puff(q, e.tx + e.dir * b * 40 * hash2(i, 2, e.seed) + (hash2(i, 5, e.seed) - 0.5) * 14, e.ty + (hash2(i, 6, e.seed) - 0.5) * 16, 5 + 12 * b, b / 0.35, DUST, e.seed + i); }
  };
  // the jaws: two rows of stone teeth, five above and four below, shut through him; torn: the rows dragged off aside
  FX_KINDS.a1rjJaws = (q, e, u, dt) => {
    const shut = easeIn(clamp(dt / 0.05, 0, 1)), k = clamp((u - 0.35) / 0.65, 0, 1), slide = e.torn ? -e.dir * 22 * easeOut(u) : 0;
    if (e.torn) for (let r = 0; r < 3; r++) X.band(q, e.x, e.y + (r - 1) * 7, 24, 4, e.dir > 0 ? 150 : 150, 260, 0.5, e.dir, [AM[0], '#c0a888', '#8f7a60'], u, e.seed + r);
    for (const s of [-1, 1]) for (let i = 0; i < (s < 0 ? 4 : 3); i++) {
      const n = s < 0 ? 4 : 3, f = i / (n - 1) - 0.5, x = e.x + f * e.r * 1.9 + slide * (1 + hash2(i, s + 2, e.seed) * 0.5), root = e.y + s * (e.r * (0.85 - Math.abs(f) * 0.3) + 10 * (1 - shut) + k * 5);
      X.tooth(q, x, root, -s, e.r * (1.15 - Math.abs(f) * 0.5), 8 - Math.abs(f) * 3, [RJ_SLATE[0], dt < 0.1 ? AM[2] : RJ_SLATE[2], dt < 0.1 ? AM[0] : RJ_SLATE[4], dt < 0.1 ? '#ffffff' : AM[1]], 1 - k, -f * 4 + (e.torn ? -e.dir * 7 * u : 0));
    }
    if (dt > 0.04 && dt < 0.14) X.ln(q, e.x - e.r, e.y, e.x + e.r, e.y, '#ffffff', 1, 3);
  };
  // a crown of earth: splinters of the floor thrown up round the hole, amber at their feet, clods and a long roll of dust
  FX_KINDS.a1rjCrown = (q, e, u, dt) => {
    const rise = dt < 0.06 ? easeOut(dt / 0.06) : dt < 0.3 ? 1 : 1 - easeIn((dt - 0.3) / 0.35);
    X.bank(q, { x: e.x, y: e.y, n: 8 + (e.r >> 1), w: e.r * 2, r: 4 + e.r * 0.09, rise: 10, seed: e.seed + 8 }, u, DUST);
    if (rise > 0) for (const back of [1, 0]) for (let i = 0; i < 7; i++) { const f = i / 6 - 0.5, h = hash2(i, back, e.seed), L = e.r * (0.5 + 0.6 * h) * (back ? 1.15 : 0.7) * rise; if (L < 2) continue;
      const x = e.x + f * e.r * 1.7; X.shard(q, x, e.y + (back ? -3 : 2) * (1 - Math.abs(f)), -90 + f * 70 + (h - 0.5) * 12, L, 5 + e.r * 0.12, ER); if (dt < 0.2) X.shard(q, x, e.y, -90 + f * 70, L * 0.4, 3, [null, AM[2], AM[1], AM[0]]); }
    X.debris(q, { x: e.x, y: e.y - 6, n: 6 + (e.r >> 2), sp: 50 + e.r * 2.4, up: 130 + e.r * 2, fy: e.y + 2, size: 5.5, w: e.r, seed: e.seed + 1, lie: 0.7 }, dt, ER);
  };
  // slabs heaved up one after another, running on from where the hammer struck
  FX_KINDS.a1rjRow = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) { const a = dt - i * 0.045; if (a < 0) continue; const h = hash2(i, 1, e.seed), up = a < 0.06 ? easeOut(a / 0.06) : a < 0.28 ? 1 : 1 - easeIn((a - 0.28) / 0.3); if (up <= 0) continue;
      const x = e.x + e.dir * i * 12, L = (26 - i * 2.6) * (0.8 + 0.4 * h) * up; X.shard(q, x, e.y + (h - 0.5) * 5, -90 + e.dir * (24 + h * 14), L, 9, i % 2 ? ER : SL); X.shard(q, x - e.dir * 4, e.y + 1, -90 - e.dir * 14, L * 0.5, 6, ER); if (a < 0.16) X.shard(q, x, e.y, -90 + e.dir * 24, L * 0.45, 4, [null, AM[2], AM[1], AM[0]]); }
    X.debris(q, { x: e.x + e.dir * 12, y: e.y - 6, n: 10, sp: 130, up: 150, dir: e.dir, fy: e.y + 2, size: 5, seed: e.seed + 5, lie: 0.7 }, dt, SL);
  };
  FX_KINDS.a1rjCracks = (q, e, u, dt) => X.cracks(q, e, u, dt, AM);
  // the furrow its tunnel leaves: the floor humped and split along the way it went, sinking back
  FX_KINDS.a1rjFurrow = (q, e, u, dt) => {
    const n = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0) || 1, gone = clamp((u - 0.55) / 0.45, 0, 1);
    for (let i = 0, w = 0; i < n; i += 4 + w) {
      const h = hash2(i, 1, e.seed), g = hash2(i, 2, e.seed), a = dt - (i / n) * e.run, x = e.x0 + d * i, y = lerp(e.y0, e.y1, i / n) + (hash2(i, 3, e.seed) - 0.5) * 5; w = Math.floor(h * 6); if (a < 0) continue;
      if (gone < 0.3 + 0.7 * g) { X.ln(q, x - 3, y + 2, x + 4, y + 1 + g * 2, RJ_STONE[0], 1, g > 0.6 ? 2 : 1); if (g < 0.35) X.ln(q, x, y + 1, x + (h - 0.5) * 12, y + (g < 0.18 ? -5 : 6), RJ_STONE[0]); }
      const up = (a < 0.1 ? a / 0.1 : 1 - clamp(a / 0.9, 0, 1) * 0.5 - gone * 0.5) * (2 + 9 * h * g); if (up > 2.2 && h > 0.25) X.shard(q, x, y + 1, -90 - d * (50 * g - 10), up + 2, 4 + 4 * g, ER);
      X.shard(q, e.x0 + d * i, y + 1, -90 - d * (20 + 30 * h), up + 2, 5, ER); X.ln(q, e.x0 + d * i, y + 2, e.x0 + d * (i + 4), y + 2, RJ_STONE[0]); }
  };
  FX_FLOOR.add('a1rjCracks'); FX_FLOOR.add('a1rjFurrow');
  X.ghosts(ART.rockjaw, '#b06a2a', { rjLunge: [-0.6, 0.02], rjButt: [-0.1, 0.02], rjHammer: [-0.1, 0.02] });

  const ax0 = ART.rockjaw.actFx;
  ART.rockjaw.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const G = [255, 160, 60], sd = 200 + ((a.t0 * 10) | 0), T0 = a.t0;
    const lift = (k, T, life, ox, oy, r, n) => { if (due('43g' + k, T)) { Fx.kind('a1rjLift', { v: av, ox: dir * ox, oy, r, n, t0: T, life, seed: sd + n }); X.glow(V, { follow: av, r: r + 24, col: G, a: 0.22, t0: T, life, grow: true }); } };
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.tx || o.x, y: (o.ty || o.y) - 4, r: glow, col: G, a: 0.34, t0: T }); } };
    const furrow = (k, T, x0, x1, y0, y1, run, life) => put(k, T, 'a1rjFurrow', { x0, x1, y0, y1, run, life, x: x0, y: y0 });
    const hole = (k, T, x, y, r, life) => { put('h' + k, T, 'a1rjCrown', { x, y, r, life: 1.1 }, r * 2 + 20); put('i' + k, T, 'a1rjCracks', { x, y: y + 1, r: r * 1.6, n: 8, hot: 1.2, life }); };
    if (id === 'rjHammer') X.trail(V, a, t, { pt: rjTip, len: 0.1, w: 9, T: [AM[0], '#c0a070', '#6e5f4b'], min: 26 });
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'rjButt') {
        if (i < 2) lift('b' + i, L - 0.36, 0.34, 22, -18, 18, 9);
        put('k' + i, L, 'a1rjKnock', { x: c.x, y: c.y, r: i === 2 ? 20 : 13, big: i === 2, fy: c.fy + 2, life: i === 2 ? 0.8 : 0.6 }, i === 2 ? 52 : 34);
        if (i === 2) put('kc', L, 'a1rjCracks', { x: c.fx - dir * 14, y: c.fy + 1, r: 22, n: 5, hot: 0.7, life: 1.5 });
      }
      if (id === 'rjGrit') {
        if (i === 0 || i === 3) lift('g' + i, L - 0.3, 0.24, 18, -4, 16, 8);
        const near = i % 2 === 0 || i === 4;
        put('t' + i, L - 0.1, 'a1rjThrow', { x: V.strikeAt(a).x + dir * (near ? 18 : 15), y: a.actor.y - 2, tx: c.x + dir * 2, ty: c.y - 3, fy: c.fy + 2, fly: 0.1, n: i === 4 ? 14 : 7, life: i === 4 ? 1.1 : 0.85 });
      }
      if (id === 'rjLunge') {
        if (i === 0) lift('l', T0 + 0.02, 0.3, 18, -12, 18, 8);
        put('j' + i, L - 0.04, 'a1rjJaws', { x: c.x + dir * 3, y: c.y, r: i ? 12 : 13, torn: i === 1, life: i ? 0.42 : 0.34 }, 40);
      }
      if (id === 'rjBurrow') {
        const x = c.fx - dir * 30; lift('d', T0 + 0.3, 0.6, 14, -6, 24, 14);
        furrow('f', T0 + 1.1, a.actor.x + dir * 8, x, a.actor.y, c.fy, 0.75, 2.6); hole('b', L - 0.1, x, c.fy + 1, 30, 2.4);
        put('j', L - 0.03, 'a1rjJaws', { x: c.x + dir * 3, y: c.y, r: 14, life: 0.34 }); furrow('h', L + 0.9, x, a.actor.x, c.fy, a.actor.y, 0.5, 1.8); put('u', L + 1.4, 'a1rjCrown', { x: a.actor.x + dir * 8, y: a.actor.y + 1, r: 16, life: 0.9 });
      }
      if (id === 'rjDeep') {
        const st = V.strikeAt(a), x = i ? st.x + 2 * (a.target.x - st.x) - dir * 6 : c.fx - dir * 30;
        if (!i) { lift('d', T0 + 0.25, 0.6, 14, -6, 24, 14); furrow('f', T0 + 1.0, a.actor.x + dir * 8, x, a.actor.y, c.fy, 0.6, 2.4); }
        hole('b' + i, L - 0.1, x, c.fy + 1, i ? 34 : 15, i ? 2.4 : 1.4); put('j' + i, L - 0.03, 'a1rjJaws', { x: c.fx + (i ? dir * 6 : -dir * 4), y: c.y, r: i ? 15 : 11, dir: i ? -dir : dir, life: 0.34 });
      }
      if (id === 'rjHammer') {
        lift('m', L - 0.8, 0.72, 2, -44, 30, 18);
        put('mk', L, 'a1rjKnock', { x: c.x, y: c.y, r: 18, big: true, fy: c.fy + 2, life: 0.7 }, 60); put('mr', L, 'a1rjRow', { x: c.fx - dir * 14, y: c.fy + 2, n: 7, life: 1.4 }); put('mc', L, 'a1rjCracks', { x: c.fx - dir * 14, y: c.fy + 1, r: 46, n: 7, hot: 1.2, life: 2.2 });
      }
    });
  };
}
