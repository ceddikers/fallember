'use strict';
// Area 1's boss, the shell beast: a concept for the user's approval before any animating (2026-12-05).
// The user: "the boss will be something that plates up and gets armor, rendering hero useless basically";
// of its body, "Shell beast"; of the hero, "he will attack but do low damage, waiting for her to break
// through the shell"; and "Yes, Sunder" to her spells breaking plates.
// Not loaded by the game. tools/shellbeast.html puts it on the stage beside the hero.
//
// What it is: something heavy that has hauled itself over the sea wall. A low, wide body on four
// sprawled legs, a great hooked head carried low, a clubbed tail. Its back is four soft segments, and
// over each one lies a plate of black shell, lapped like roof tiles from the head back. Under the shell
// the flesh is wet and dark with sea-green light in its veins. That light is its one colour, and it is
// how the fight reads: every plate you can count is armour; wherever the green shows, the sword bites.
//
// Sculpted the Gravecaller way (GC.M), on a skeleton of its own build in three real dimensions: a point
// is (f, s, u), forward along its body, sideways toward the viewer, and up. Pose channels:
//   plates 0..4 (how many are whole; they break in SB_ORDER), yaw, hyaw, head (nose down), jaw, neck
//   (thrust out), lean (nose down), crouch, tail (lifted), hot (the light swells), breath.

const SB_S = 1;
const SB_ORDER = [1, 2, 0, 3];                      // the order the plates break in, counted from the head
// each plate's reach along the body, from its free rear edge to its root under the plate ahead
const SB_SEG = [[12, 38], [-8, 16], [-30, -4], [-52, -26]];
const SB_BASE = { yaw: 0, hyaw: 0, head: 0, jaw: 0.3, neck: 0, lean: 0, crouch: 0, tail: 0, plates: 4, hot: 0, breath: 0, q: 0, tilt: 0 };
const sbPose = o => Object.assign({}, SB_BASE, o);
const SB_POSES = {
  idle: sbPose({ yaw: 14, jaw: 0.5 }),
  home: sbPose({ yaw: 14, jaw: 0.5 }),
  side: sbPose({}),
  roar: sbPose({ yaw: 22, head: -22, jaw: 1, neck: 0.5, lean: -4, hot: 1 }),
};
const SB = {
  tilt: 0.5,
  pal: {
    shell: [['#050509', '#0b0b12', '#14151d', '#1f212b', '#2e313d', '#4b5062', '#8f97aa'], 'iron', 2],
    flesh: [['#020807', '#03110f', '#061d19', '#0a2c26', '#0f4238', '#17604f', '#2a9a80'], 'body', 5],
    skin: [['#040506', '#090c0d', '#111616', '#1a2221', '#27322f', '#3a4a44', '#5a6e64'], 'body', 3],
    horn: [['#070606', '#100e0d', '#1c1916', '#2e2923', '#494035', '#74664f', '#bca97e'], 'bone'],
    mouth: [['#010504', '#03100d', '#072019', '#0c382c'], 'body', 9],
  },
  light: { eye: '#d8fff2', glow: '#3af0c0' },
  vein: ['#0f4a3e', '#1f8a72', '#3ee0b8', '#b8ffe8'].map(PK),
  weed: ['#030506', '#060a0a', '#0a1211', '#101d1a', '#182b26', '#243f37', '#3a5e50'].map(PK),
  crust: ['#3a3a3c', '#6a685f', '#a09a88'].map(PK),
};
// the light the sculptor uses, for the plates (which are lit corner by corner)
const SB_L = (() => { const l = [-0.5, -0.66, 0.56], n = Math.hypot(...l); return l.map(v => v / n); })();
const SB_H = (() => { const h = [SB_L[0], SB_L[1], SB_L[2] + 1], n = Math.hypot(...h); return h.map(v => v / n); })();

// the shell's shape: its radius and the height of its middle, along the body
const sbK = f => Math.sqrt(Math.max(0, 1 - ((f + 7) / 50) ** 2));
const sbR = f => 27 * (0.48 + 0.52 * sbK(f));
const sbU = f => 30 - 4 * (1 - sbK(f));
const SB_EU = 0.8;                                  // the shell is wider than it is tall

ART.shellbeast = {
  rest: 'idle', facing: 'left', stepSfx: 'step', poses: SB_POSES, mass: 3,
  hitY: 30, hitX: 44, front: 64, face: { x: -62, y: -26 },
  shoulder: () => ({ x: -30, y: -40 }),
  idle(p, t, id) {
    const q = Math.floor(t * 12) / 12 + id * 1.3;
    p.q = q; p.breath = 0.5 + 0.5 * Math.sin(q * 1.9); p.hyaw += Math.sin(q * 0.6) * 7; p.jaw += 0.12 * Math.sin(q * 1.9 + 1);
  },
  edge() { return [{ x: -64, y: -26 }, { x: -80, y: -18 }]; },
  draw(p, st, o = {}) {
    const S = SB_S, M = GC.M, K = scStart(st, SB, [-160, -128, 160, 36], Math.floor((p.q || 0) * 12), 0);
    const yw = (p.yaw || 0) * D2R, cy = Math.cos(yw), sy = Math.sin(yw), ln = (p.lean || 0) * D2R, cl = Math.cos(ln), sl = Math.sin(ln), cr = p.crouch || 0, PU = 26;
    const turn = (f, s, u) => ({ x: (-f * cy + s * sy) * S, y: (f * sy + s * cy) * S, u: u * S });
    const W = (f, s, u) => turn(f * cl + (u - PU) * sl, s, PU - f * sl + (u - PU) * cl - cr);   // a point of the body
    const G = (f, s, u) => turn(f, s, u);                                                         // a point on the floor
    const D = (f, s, u) => M.norm(turn(f * cl + u * sl, s, -f * sl + u * cl));                      // a direction
    // the head's own frame, from the root of the neck: pitched, turned, thrust out
    const NB = [33, 0, 27], hp = (p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy), nk = (p.neck || 0) * 14;
    const hrot = (f, s, u) => { const f1 = f * hc + u * hn, u1 = -f * hn + u * hc; return [f1 * yc - s * ys, f1 * ys + s * yc, u1]; };
    const HS = 1.15, HR = S * HS;
    const HW = (f, s, u) => { const q = hrot(f * HS + nk, s * HS, u * HS); return W(NB[0] + q[0], NB[1] + q[1], NB[2] + q[2]); };
    const HD = (f, s, u) => { const q = hrot(f, s, u); return D(q[0], q[1], q[2]); };
    const br = 1 + 0.03 * (p.breath || 0), hot = p.hot || 0, jw = p.jaw || 0;
    const gone = new Set(p.gone || SB_ORDER.slice(0, 4 - Math.round(p.plates == null ? 4 : p.plates)));
    // brightness of a surface facing n (a direction as drawn)
    const lit = (n, gloss = 1) => {
      const x = n.x, y = n.y * SB.tilt - n.u, z = (n.y + n.u * SB.tilt) * 0.9, l = Math.hypot(x, y, z) || 1;
      let dif = (x * SB_L[0] + y * SB_L[1] + z * SB_L[2]) / l, sp = (x * SB_H[0] + y * SB_H[1] + z * SB_H[2]) / l;
      dif = Math.max(0, dif); sp = sp > 0 ? Math.pow(sp, 16) : 0;
      return 0.12 + dif * dif * 0.4 + sp * 0.3 * gloss;
    };

    // ---- the body under the shell: a scaled belly and flanks, and the four soft segments of the back
    M.mass(W(-40, 0, 18), W(30, 0, 19), 14 * S, 15 * S, 'skin');
    for (const s of [-14, 14]) M.mass(W(-40, s, 15), W(30, s, 16), 11 * S, 12 * S, 'skin');
    M.ball(W(35, 0, 25), 16 * S, 'skin'); M.ball(W(-50, 0, 24), 13 * S, 'skin');
    const segR = [], segF = [];
    for (let i = 0; i < 4; i++) {
      const fm = (SB_SEG[i][0] + SB_SEG[i][1]) / 2 - (i ? 0 : 3), r = (sbR(fm) - 2.5 - (i ? 0 : 1.5)) * br;
      segR.push(r); segF.push(fm);
      for (const sd of [-5, 5]) M.ball(W(fm, sd, sbU(fm) - 1), r * 0.84 * S, 'flesh', 1);
    }
    const onSeg = (i, f, th, up = 0.6) => { const r0 = segR[i] * 0.84, r = Math.sqrt(Math.max(4, r0 * r0 - (f - segF[i]) * (f - segF[i]))) + up, a = th * D2R; return W(f, (th < 0 ? -5 : 5) + r * Math.sin(a), sbU(segF[i]) - 1 + r * Math.cos(a)); };

    // ---- the plates: each a curved slab over one segment, rooted at its front under the plate ahead,
    // its rear edge lifted clear of the plate behind, chipped along the rear and lower edges
    const NT = 22, NF = 8, TH0 = -44, rims = [];
    const plate = i => {
      const [f0, f1] = SB_SEG[i], broken = gone.has(i), V = [], rim = [];
      for (let a = 0; a <= NF; a++) {
        const t = a / NF, row = [];
        for (let b = 0; b <= NT; b++) {
          const k = b / NT, th1 = 106 + (hash2(a, i, 31) - 0.4) * 16 + (a % 3 === 1 ? 7 : 0), th = lerp(TH0, th1, k), ar = th * D2R;
          const chip = (hash2(b, i, 17) - 0.5) * 4 - (b % 4 === 2 ? 3.5 : 0);
          const f = lerp(f0 + chip * (1 - t), f1, t), keel = 2.2 * Math.exp(-(th / 13) * (th / 13));
          const lift = 1.6 + 8 * Math.pow(1 - t, 1.5) + keel * (0.4 + 0.6 * (1 - t)), R = sbR(f) + lift;
          const slope = 12 * Math.pow(1 - t, 0.5) / (f1 - f0) - (sbR(f + 1) - sbR(f - 1)) / 2;
          const n = D(slope, Math.sin(ar), Math.cos(ar) / SB_EU);
          // growth ridges that follow the rear edge, a pale lip on the edge itself
          const ring = 0.045 * Math.sin(t * 15 + Math.abs(th) * 0.02 + i) * (1 - t * 0.5);
          let v = lit(n, 1.2) + ring + (a === 0 ? 0.3 : a === 1 ? 0.05 : 0) + (b === NT ? 0.08 : 0) - 0.1 * smooth((t - 0.6) / 0.4) - (a > 1 ? 0.07 * (1 - t) : 0);
          if (broken) v -= 0.05;
          row.push({ p: W(f, R * Math.sin(ar), sbU(f) + R * Math.cos(ar) * SB_EU), v, f, th, R });
        }
        V.push(row);
      }
      // a broken plate: a ragged stump at its root, the rest gone
      const cut = b => 0.52 + 0.34 * hash2(b >> 1, i, 53) - 0.3 * Math.exp(-Math.pow((lerp(TH0, 106, b / NT) - 4) / 16, 2));
      for (let a = 0; a < NF; a++) for (let b = 0; b < NT; b++) {
        if (broken && (a + 0.5) / NF < cut(b)) continue;
        const q = [V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b]];
        const edge = broken && (a - 0.5) / NF < cut(b) ? 0.16 : 0;
        M.poly(q.map(e => e.p), 'shell', { self: true, b: q.map((e, j) => e.v + (j < 2 ? edge : 0)) });
      }
      if (broken) {
        // the snapped root of its spine blade
        const e = V[NF - 3][5]; M.horn(e.p, D(-0.5, 0, 0.85), D(-1, 0, 0), 5 * S, 3.6 * S, 'shell', 2, 1.2);
        rims.push(null); return V;
      }
      // spurs along the rear edge: a tall one on the spine, shorter ones down the flanks
      // one tall blade on the spine (count the blades to count the plates), short spurs down the flanks
      for (const [b, len, r] of [[6, 25, 5.6], [12, 6, 2.4], [15, 5, 2.2], [18, 5, 2.1]]) {
        const e = V[b === 6 ? 1 : 0][b], ar = e.th * D2R, up = b === 6 ? 1.7 : 0.7, out = D(b === 6 ? -0.45 : -0.6, Math.sin(ar) * 0.7, Math.cos(ar) * up);
        M.horn(M.add(e.p, out, b === 6 ? -3 : -1.5), out, D(-1, 0, b === 6 ? 0.1 : 0.35), (len + (b === 6 ? [0, 4, 1, -5][i] : 0)) * S, r * S, 'shell', b === 6 ? 6 : 3, 1.5);
      }
      // teeth hanging from the lower edge
      for (const a of [1, 4, 6]) { const e = V[a][NT]; M.horn(e.p, D(0, 0.25, -1), D(0, -0.4, -1), (4 + hash2(a, i, 5) * 3) * S, 1.9 * S, 'shell', 2, 1.3); }
      rims.push(V[0]);
      return V;
    };
    const PL = [0, 1, 2, 3].map(plate);

    // ---- the head: an armoured skull carried low on a thick neck. No lips: shearing blades of bone,
    // one hooked down from the snout, one up from the jaw, and the light of its throat between them
    M.mass(W(28, 0, 26), HW(13, 0, -5), 13.5 * HR, 11 * HR, 'skin', 0.7);
    M.mass(W(26, 0, 18), HW(12, 0, -11), 9 * HR, 7 * HR, 'skin', 0.7);                // the throat's sag
    M.ball(HW(19, 0, -2.5), 11 * HR, 'shell', 0.9);
    M.mass(HW(22, 0, -2), HW(39, 0, -5.5), 9.6 * HR, 6.2 * HR, 'shell', 0.9);
    for (const s of [-1, 1]) M.mass(HW(18, s * 7.2, 3.2), HW(31, s * 6, 0.4), 3.6 * HR, 2.2 * HR, 'shell', 1.3);   // the brows
    const beak = M.horn(HW(41, 0, -5), HD(1, 0, -0.3), HD(-0.15, 0, -1), 14 * HR, 5.2 * HR, 'horn', 5, 1.5);
    const hinge = [16, -10], tip = [37, -15.5 - jw * 10];
    M.mass(HW(20, 0, -10), HW(36, 0, -11.5 - jw * 4.5), 5.4 * HR, 3.6 * HR, 'mouth', 0);
    M.mass(HW(hinge[0], 0, hinge[1]), HW(tip[0], 0, tip[1]), 6.2 * HR, 3.9 * HR, 'shell', 0.9);
    M.mass(HW(hinge[0] - 2, 0, hinge[1] - 4), HW(tip[0] - 9, 0, tip[1] - 3), 5 * HR, 3 * HR, 'skin', 0.7);    // the soft underside
    M.horn(HW(tip[0], 0, tip[1] + 1.5), HD(0.55, 0, 0.85), HD(-0.4, 0, 1), 8.5 * HR, 3.1 * HR, 'horn', 4, 1.5);
    // more blades behind the first, with gaps
    for (const s of [-1, 1]) {
      M.horn(HW(34, s * 4.4, -10.5), HD(0.15, s * 0.1, -1), HD(-0.4, 0, -1), 6 * HR, 2 * HR, 'horn', 3, 1.6);
      if (s > 0) M.horn(HW(27.5, s * 5.4, -10.5), HD(0.1, s * 0.1, -1), HD(-0.4, 0, -1), 3.6 * HR, 1.6 * HR, 'horn', 2, 1.6);
      if (jw > 0.2) M.horn(HW(lerp(hinge[0], tip[0], 0.66), s * 3.6, lerp(hinge[1], tip[1], 0.66) + 3), HD(0, s * 0.1, 1), HD(0.3, 0, 1), 4.4 * HR, 1.7 * HR, 'horn', 2, 1.6);
    }
    // a crest of horns swept back from the brow and the back of the skull (the far brow horn snapped
    // short), and spikes at the hinge of the jaw
    for (const s of [-1, 1]) {
      M.horn(HW(16, s * 7.6, 4.5), HD(-0.75, s * 0.45, 0.5), HD(-1, 0, 0.25), (s > 0 ? 16 : 6) * HR, 3.7 * HR, 'horn', s > 0 ? 4 : 2, 1.5);
      M.horn(HW(10, s * 5.5, 7), HD(-0.8, s * 0.3, 0.5), HD(-1, 0, 0.3), 10 * HR, 3 * HR, 'shell', 3, 1.4);
      M.horn(HW(14, s * 9.4, -8), HD(-0.8, s * 0.55, -0.15), HD(-1, 0, 0.3), 9 * HR, 2.6 * HR, 'horn', 3, 1.4);
    }
    M.horn(HW(8, 0, 9), HD(-0.7, 0, 0.7), HD(-1, 0, 0.2), 11 * HR, 3.2 * HR, 'shell', 3, 1.4);

    // ---- the legs: sprawled, the elbows out, a shell cap on each, three heavy claws
    const legs = [];
    for (const s of [-1, 1]) for (const front of [true, false]) {
      const hip = front ? W(24, s * 14, 24) : W(-36, s * 14, 24), ff = front ? 31 : -31, fs = s * (front ? 30 : 31);
      const kn = front ? [34, s * 28, 17 - cr * 0.5] : [-26, s * 29, 18 - cr * 0.5], knee = G(kn[0], kn[1], kn[2]);
      M.mass(hip, knee, 12 * S, 8.6 * S, 'skin', 0.5);
      M.mass(knee, G(ff - 2, fs, 9), 8.4 * S, 7.6 * S, 'skin', 0.5);
      M.mass(G(ff - 4, fs, 5.6), G(ff + 6, fs, 4.8), 7.6 * S, 6.4 * S, 'skin', 0.5);
      M.horn(G(kn[0] - 2, kn[1] + s * 5, kn[2] + 3), D(-0.6, s * 0.7, 0.4), D(-1, 0, 0.2), 9 * S, 2.6 * S, 'shell', 3, 1.5);
      for (let j = -1; j <= 1; j++) M.horn(G(ff + 9, fs + j * 4.6, 4), D(0.95, j * 0.32 + s * 0.12, 0.1), D(0, 0, -1), 9.5 * S, 3 * S, 'horn', 3, 1.5);
      legs.push({ kn, ff, fs, s, front });
    }

    // ---- the tail: thick at the root, a scute and a spur on each joint, a spiked club at the end
    const tl = p.tail || 0, TP = [[-56, 0, 27], [-68, 3, 22 + tl * 4], [-79, 6, 16 + tl * 10], [-89, 8, 11 + tl * 17], [-98, 9, 10 + tl * 24], [-106, 9, 13 + tl * 30]], TR = [12, 10, 8, 6.4, 5.4, 5];
    for (let i = 0; i < 5; i++) {
      M.mass(W(...TP[i]), W(...TP[i + 1]), TR[i] * S, TR[i + 1] * S, 'skin');
      if (i > 0 && i < 4) { const q = TP[i]; M.ball(W(q[0], q[1], q[2] + TR[i] * 0.55), TR[i] * 0.74 * S, 'shell', 1); M.horn(W(q[0], q[1], q[2] + TR[i] * 1.05), D(-0.5, 0, 0.85), D(-1, 0, 0), (11 - i * 2) * S, 2.6 * S, 'shell', 3, 1.5); }
    }
    // the club: two fused lobes of shell, studded
    const cb = [TP[5][0] - 5, TP[5][1], TP[5][2] + 2];
    M.ball(W(cb[0], cb[1] + 3, cb[2]), 9.4 * S, 'shell', 1.2);
    M.ball(W(cb[0] - 3, cb[1] - 4, cb[2] + 3), 8.2 * S, 'shell', 1.2);
    for (const d of [[-0.6, 0.5, 0.6], [-0.9, -0.2, 0.3], [-0.2, -0.3, 1], [-0.7, 0.6, -0.3]]) {
      const v = D(d[0], d[1], d[2]);
      M.horn(M.add(W(cb[0] - 1, cb[1], cb[2] + 1), v, 7.5 * S), v, v, 4.5 * S, 3 * S, 'shell', 2, 1.5);
    }
    M.flush(1.1);

    // ================================================================ details
    const SR = K.R.shell, KR = K.R.skin, FR = K.R.flesh;
    // the eyes: two lit slits, far apart under the brow
    for (const s of [-1, 1]) {
      const e = HW(27, s * 8.6, -3);
      if (M.face(HD(0.35, s, 0.1)) < -0.05 || !M.dot(e, K.C.eyeP, 3)) continue;
      M.dot(M.add(e, { x: -1, y: 0, u: 0 }), K.C.eyeP, 3); M.dot(M.add(e, { x: 0, y: 0, u: -1 }), SB.vein[2], 3); M.dot(M.add(e, { x: -1, y: 0, u: -1 }), SB.vein[2], 3);
      M.dot(M.add(e, { x: 1, y: 0, u: 0 }), SB.vein[1], 3); M.dot(M.add(e, { x: -2, y: 0, u: 0 }), SB.vein[1], 3);
      for (let k = -2; k <= 1; k++) M.dot(M.add(e, { x: k, y: 0, u: 1 }), SR[0], 3);
      M.glow(e, 5 * S, 0.55 + 0.3 * hot, K.C.glow);
    }
    // scratches and pits along the skull
    for (let k = 0; k < 12; k++) {
      const f = 16 + hash2(k, 1, 131) * 20, a = (-10 + hash2(k, 2, 131) * 75) * D2R, r = (f < 22 ? 11 : lerp(9.6, 6.2, (f - 22) / 17)) + 0.4, L = 2 + hash2(k, 3, 131) * 4;
      const at = ff => HW(ff, r * Math.sin(a), (f < 22 ? -2.5 : -2 - (ff - 22) * 0.2) + r * Math.cos(a));
      M.line(at(f), at(f + L), SR[hash2(k, 4, 131) < 0.45 ? 5 : 1], 1.6, true);
    }
    // the throat: a light deep in the open mouth
    M.glow(HW(27, 2, -12 - jw * 3), (4 + jw * 4) * S, 0.2 + 0.25 * jw + 0.2 * hot, K.C.glow);
    for (let k = 0; k < 5; k++) M.dot(HW(22 + k * 2.6, 4.6, -11.5 - jw * (1 + k * 0.9)), SB.vein[k < 2 ? (jw > 0.6 ? 3 : 2) : k < 4 ? 1 : 0], 2.5);

    // the bare segments: seams and veins of light, brightest where a plate has just gone
    for (let i = 0; i < 4; i++) {
      const bare = gone.has(i), fm = segF[i], f0 = SB_SEG[i][0], f1 = SB_SEG[i][1];
      if (!bare) continue;
      // the seam where it meets the next segment back, and its own long vein down the flank
      for (const [fa, c] of [[f0 + 2.5, 2], [fm + 1, 1]]) {
        let prev = null;
        for (let th = -30; th <= 104; th += 6) {
          const cur = onSeg(i, fa + Math.sin(th * 0.11 + i) * (c === 2 ? 0.8 : 2.4), th, 0.7);
          if (prev) M.line(prev, cur, SB.vein[c === 2 ? (th > 10 && th < 70 ? 2 : 1) : (th > 20 && th < 56 ? 1 : 0)], 1.3);
          prev = cur;
        }
      }
      // short branching veins
      for (let k = 0; k < 4; k++) {
        let f = lerp(f0 + 4, f1 - 5, hash2(k, i, 61)), th = -18 + hash2(k, i, 62) * 80, prev = onSeg(i, f, th);
        for (let n = 0; n < 3; n++) {
          f += (hash2(k * 7 + n, i, 63) - 0.5) * 5; th += 5 + hash2(k * 7 + n, i, 64) * 6;
          const cur = onSeg(i, f, th);
          M.line(prev, cur, SB.vein[k % 2], 1.3);
          prev = cur;
        }
      }
      // wet glints, and the soft light it gives off
      for (let k = 0; k < 3; k++) M.dot(onSeg(i, lerp(f0 + 5, f1 - 4, hash2(k, i, 71)), -12 + hash2(k, i, 72) * 40), SB.vein[3], 1.3);
      const g = onSeg(i, fm, 34, 2);
      if (M.seen(g, 3)) M.glow(g, 15 * S, 0.2 + 0.25 * hot, K.C.glow);
    }

    // the whole plates: a pale lip along each rear edge where the light catches it, grooves and
    // scratches that follow the growth ridges, a crust of shellfish low on the flanks
    for (let i = 0; i < 4; i++) {
      const rim = rims[i], V = PL[i];
      if (!rim) {
        // the stump's cracks carry the light from underneath
        for (let k = 0; k < 4; k++) { const b = 3 + k * 5, a = NF - 1 - (k % 2); M.line(M.add(V[a][b].p, D(0, 0, 1), 0.4), M.add(V[Math.max(0, a - 2)][b + 1].p, D(0, 0, 1), 0.4), SB.vein[k % 2 ? 1 : 0], 1.2); }
        continue;
      }
      for (let b = 0; b < NT; b++) {
        const th = rim[b].th;
        M.line(M.add(rim[b].p, D(0, 0, 1), 0.5), M.add(rim[b + 1].p, D(0, 0, 1), 0.5), SR[th > -34 && th < 44 ? 6 : th < 80 ? 5 : 4], 1.6);
      }
      for (let k = 0; k < 9; k++) {
        const a = 1 + Math.floor(hash2(k, i, 81) * (NF - 2)), b = Math.floor(hash2(k, i, 82) * (NT - 4)), n = 2 + Math.floor(hash2(k, i, 83) * 3);
        const light = V[a][b].v > 0.42 && hash2(k, i, 84) < 0.35;
        for (let j = 0; j < n; j++) M.line(M.add(V[a][b + j].p, D(0, 0, 1), 0.4), M.add(V[a][b + j + 1].p, D(0, 0, 1), 0.4), light ? SR[5] : SR[0], 1.4);
      }
      // cracks across the ridges
      for (let k = 0; k < 2; k++) {
        const b = 2 + Math.floor(hash2(k, i, 91) * (NT - 4)), a0 = Math.floor(hash2(k, i, 92) * 3);
        for (let a = a0; a < a0 + 3; a++) M.line(M.add(V[a][b + (a % 2)].p, D(0, 0, 1), 0.4), M.add(V[a + 1][b + ((a + 1) % 2)].p, D(0, 0, 1), 0.4), SR[0], 1.4);
      }
      // light leaking from the joint behind each lifted edge: dim at rest, bright when it is hot
      if (i < 3) for (let b = 4; b < NT - 1; b++) {
        const h = hash2(b, i, 99);
        if (h < 0.5 - 0.45 * hot) continue;
        M.dot(M.add(rim[b].p, D(-1, 0.1, -0.45), 2.2), SB.vein[hot > 0.5 ? (h > 0.8 ? 3 : 2) : h > 0.86 ? 1 : 0], 6);
      }
    }

    prPart(); prNoRim();
    // weed and bristle: strands hanging from under the plates' lower edges, a ragged collar where the
    // neck leaves the shell, tufts under the jaw and along the tail
    for (let i = 0; i < 4; i++) {
      const V = PL[i], whole = !gone.has(i);
      for (let k = 0; k < (whole ? 13 : 5); k++) {
        const a = Math.floor(hash2(k, i, 101) * NF), e = V[whole ? a : NF - 1][NT - (whole ? 0 : Math.floor(hash2(k, i, 106) * 8))];
        M.hair(M.add(e.p, D(0, 0, -1), 0.5), D((hash2(k, i, 102) - 0.6) * 0.5, 0.25, -1), (4 + hash2(k, i, 103) * 8) * S, SB.weed, 0.25 + hash2(k, i, 104) * 0.6, k % 3 ? 1 : 2, 0.03, 2.5);
      }
    }
    for (let k = 0; k < 30; k++) {
      const th = (-40 + hash2(k, 1, 111) * 160) * D2R, q = W(37 + hash2(k, 2, 111) * 3, Math.sin(th) * 15, 26 + Math.cos(th) * 14);
      M.hair(q, D(0.9, Math.sin(th) * 0.5, Math.cos(th) * 0.5 - 0.2), (4 + hash2(k, 3, 111) * 7) * S, SB.weed, 0.3 + hash2(k, 4, 111) * 0.6, k % 3 ? 1 : 2, 0.07, 3);
    }
    for (let k = 0; k < 7; k++) M.hair(HW(10 + k * 1.6, 3 + hash2(k, 5, 2) * 3, -17), HD(-0.2, 0.2, -1), (3 + hash2(k, 6, 2) * 5) * S, SB.weed, 0.3 + hash2(k, 7, 2) * 0.5, 1, 0.02, 2.5);
    for (let i = 1; i < 5; i++) for (let k = 0; k < 4; k++) {
      const q = TP[i];
      M.hair(W(q[0] + k * 2 - 3, q[1] + 3, q[2] - TR[i] * 0.6), D(-0.3, 0.3, -1), (3 + hash2(i, k, 121) * 4) * S, SB.weed, 0.3 + hash2(k, i, 122) * 0.5, 1, 0.03, 2.5);
    }
    // folds round the neck and across the limbs, and pale tips on the claws and horns
    for (let k = 0; k < 4; k++) {
      let prev = null;
      for (let th = -20; th <= 120; th += 14) {
        const a = th * D2R, t = 0.25 + k * 0.2, c = M.mix(W(28, 0, 26), HW(15, 0, -5), t), r = lerp(13.5, 11, t) * S + 0.4;
        const cur = M.add(c, D(0.15, Math.sin(a), Math.cos(a)), r);
        if (prev) M.line(prev, cur, KR[th < 50 ? 1 : 0], 1.5, true);
        prev = cur;
      }
    }
    M.dot(beak, K.R.horn[6], 2.5);
    prPart();

    if (o.smear) prSweep(s => ART.shellbeast.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#eafff8', '#a8e8d4', '#3a8a74', '#143a30'], o.smear.seed);
    sprKeep(st, true, o.tint, '#ffd6a8');
  },
};

KITS.shellbeast = { name: 'Shell beast', art: 'shellbeast', hp: 60, passive: true };
