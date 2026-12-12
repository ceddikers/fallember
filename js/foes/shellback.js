'use strict';
// Shellback (area 1 act 1): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A young one of the Shell Beast's kind, the size of a big dog. Low and wide: a back of six overlapping
// stone-shell bands (a pill bug's, or an armadillo's), each one's rear edge lifted over the next and lit along
// its lip, a stub of a spike on each (its parent's spikes, not grown yet); short thick sprawled legs; a blunt
// head with a stone brow, two small horns and a hooked beak; a short tail with a knob of shell. It has its
// parent's colours: near-black slate shell, dark sea-green flesh under it, and the same sea-green light in the
// seams (its one accent), which only shows when it is about to do something.
// Its trick is its parent's: it tucks into its plates. Three of its bands are the fight's plates
// (KITS.shellback.plates); the mage's Sunder cracks them, and Shell Up grows them back.
//
// Its own skeleton (the sprite guide: never the shared defaults), built in real depth like its parent's
// (f forward, s toward the viewer, u up; in build units, drawn SHB_K times), so it turns right round to go home:
//  - the shell is one arc of bands round a centre. Open, a low wide arch over the body; curled, the arc closes
//    into a ball with the head and tail meeting underneath (curl). The same drawing opens, closes and rolls;
//  - the head on a short thick neck that pulls back under the front band (neck -1);
//  - four short legs, sprawled, each foot planted where it was put and stepped by the distance walked;
//  - the front can lift on the hind legs (rear) so the front claws can rake.
//
// Pose channels:
//   adv    0 at home, 1 at the place it strikes from      gait, run  set by the view (steps; 1 while it walks)
//   bx     the body carried forward (+) or back over its feet       crouch  sunk (units)
//   lean   degrees, nose down        rear  degrees, its front lifted on its hind legs
//   curl   0..1, rolled into a ball  spin  degrees the ball has turned (forward +)  rollG  1: it also turns
//          by the distance it has rolled (and by bx)                 hop   the ball off the floor (units)
//   neck   -1 drawn in under the front band .. 0 .. 1 thrust out    head  degrees, nose up   jaw  0..1 open
//   nfx nfy ffx ffy   a raised front foot's offset (near, far), when it rears up to rake
//   rip    0..1, a clatter running down the bands (Shell Up)        hot   0..1, the seams glowing
//   grow   0..1, broken bands growing back   tail  degrees   yaw hyaw breath  as the Tusker's (js/monsters-gc.js)
//   pad    steps taken on the spot (cycles; with run), so it walks itself round when it turns
//   tilt   set by the view when hit          pl  set by state(): how many of the fight's plates are whole

const SHB = {
  tilt: 0.5,
  pal: {
    shell: [['#06070a', '#0d0f14', '#16191f', '#22262e', '#32374a', '#4c5468', '#7a849a', '#b4bccc'], 'iron', 2],
    skin: [['#050707', '#0c1211', '#17201e', '#24322e', '#354840', '#4e6a5c', '#729280'], 'body', 3],
    flesh: [['#020807', '#03110f', '#061d19', '#0a2c26', '#0f4238', '#17604f', '#2a9a80'], 'body', 5],
    horn: [['#070606', '#100e0d', '#1c1916', '#2e2923', '#494035', '#74664f', '#bca97e'], 'bone'],
    claw: [['#060505', '#14110f', '#2a2520', '#463e33', '#6e604c', '#a8977a'], 'bone'],
    mouth: [['#010504', '#03100d', '#072019', '#0c382c'], 'body', 9],
  },
  light: { eye: '#d8fff2', glow: '#3af0c0' },
};
const SHB_K = 1.25, SHB_N = 6;
const SHB_VEIN = ['#0b3a31', '#1f8a72', '#3ee0b8', '#b8ffe8'].map(PK);
const SHB_WEED = ['#030506', '#060a0a', '#0a1211', '#101d1a', '#182b26', '#243f37', '#3a5e50'].map(PK);
// the bands that are the fight's three plates, in the order they break (counted from the head)
const SHB_BREAK = [2, 4, 1];
// the light (as the sculptor's: from the upper left, toward the viewer), for the shell's own shading
const SHB_L = (() => { const l = [-0.5, -0.66, 0.56], n = Math.hypot(...l); return l.map(v => v / n); })();
const SHB_H = (() => { const h = [SHB_L[0], SHB_L[1], SHB_L[2] + 1], n = Math.hypot(...h); return h.map(v => v / n); })();

const SH_BASE = { adv: 0, gait: 0, run: 0, bx: 0, crouch: 0, lean: 0, rear: 0, curl: 0, spin: 0, rollG: 0, hop: 0, neck: 0, head: 0, jaw: 0.1,
  nfx: 0, nfy: 0, ffx: 0, ffy: 0, rip: 0, hot: 0, grow: 0, tail: 0, yaw: 0, hyaw: 0, breath: 0, tilt: 0, pad: 0, flip: 0, fu: 0, twirl: 0 };
const shP = o => Object.assign({}, SH_BASE, o);

// ---------------------------------------------------------------- its skeleton
const SH_STRIDE = 14;          // stage pixels to a step
const SH_RB = 12.5;            // the ball's radius (units)
// the legs: hip on the body, foot at rest on the floor, and where each is in the walk (diagonal pairs)
const SH_LEGS = [
  { front: false, s: -1, hip: [-9, -8, 7], foot: [-12, -12.5], o: 0.5 },
  { front: true, s: -1, hip: [9, -8, 7], foot: [12.5, -12.5], o: 0 },
  { front: false, s: 1, hip: [-9, 8, 7], foot: [-12, 12.5], o: 0 },
  { front: true, s: 1, hip: [9, 8, 7], foot: [12.5, 12.5], o: 0.5 },
];
// a foot's step: swung forward in the first third of each cycle, planted for the rest
function shStep(c) {
  const fr = c - Math.floor(c);
  if (fr < 0.34) { const k = fr / 0.34; return { k: -0.5 + smooth(k), lift: Math.sin(Math.PI * k) }; }
  return { k: 0.5 - (fr - 0.34) / 0.66, lift: 0 };
}

// Where everything is for a pose: the body's frame, the shell's arc, the turn.
function shRig(p) {
  const K = SHB_K, cu = clamp(p.curl || 0, 0, 1), open = 1 - cu;
  const Y = ((p.yaw || 0) + ((p.twirl || 0) % 360)) * D2R, cy = Math.cos(Y), sy = Math.sin(Y);
  const pit = ((p.rear || 0) - (p.lean || 0) - (p.tilt || 0)) * D2R * open, cp = Math.cos(pit), sp = Math.sin(pit);
  // (turned round it walks the way it faces)
  const c = (p.gait || 0) * cy / 2 + (p.pad || 0), bob = (p.run || 0) > 0.3 && cu < 0.5 ? Math.round(Math.abs(Math.sin(c * 2 * Math.PI)) * 0.8) : 0;
  const bx = p.bx || 0, ck = (p.crouch || 0) * open, PF = -10, PU = 5;
  // a point of the body in its own frame, posed: pitched about its hind feet, carried, sunk
  const body = (f, s, u) => { const df = f - PF, du = u - PU; return [PF + df * cp - du * sp + bx, s, Math.max(0.5, PU + df * sp + du * cp - ck + bob)]; };
  const bdir = (f, s, u) => [f * cp - u * sp, s, f * sp + u * cp];
  // (plan 19, Shell Spin) flip: degrees rolled over about its long axis (180: on its back, the shell's dome on the
  // floor and its legs in the air), turning about a line FH units up; fu lifts it off the floor (the hop over)
  const FL = (p.flip || 0) * D2R, fc = Math.cos(FL), fs = Math.sin(FL), FH = 10, fu = p.fu || 0;
  const roll = (q, pt) => (FL ? (pt ? [q[0], q[1] * fc - (q[2] - FH) * fs, FH + q[1] * fs + (q[2] - FH) * fc + fu] : [q[0], q[1] * fc - q[2] * fs, q[1] * fs + q[2] * fc]) : q);
  const yawR = q => [q[0] * cy - q[1] * sy, q[0] * sy + q[1] * cy, q[2]];
  const rot = q => yawR(roll(q, true)), rotD = q => yawR(roll(q, false));
  const scr = q => ({ x: -q[0] * K, y: q[1] * K, u: q[2] * K });
  // the shell's arc: its centre, its radius, how far round it goes, and the cross-section of a band
  // (rolling, it jolts a little over the flagstones)
  const travel = (p.gait || 0) * SH_STRIDE / K + bx;
  const jolt = cu > 0.9 && (p.rollG || 0) > 0.5 ? Math.round(Math.abs(Math.sin(travel * 0.21)) * 1.2) * 0.8 : 0;
  const Rc = lerp(32, SH_RB, cu), hh = lerp(12, SH_RB, cu), sw = lerp(14, 11.5, cu), span = lerp(86, 332, cu) * D2R;
  // (the arc's centre lies under the floor, so the open shell is a low wide arch; pitched with the body)
  const co0 = body(-1, 0, 5), cd0 = bdir(0, 0, -17), co = co0.map((v, i) => v + cd0[i]);
  const cb = [bx, 0, SH_RB + (p.hop || 0) + jolt], C = co.map((v, i) => lerp(v, cb[i], cu));
  // how far the arc is turned: pitched with the body, and rolled (forward +: by the pose, and by the distance rolled)
  const turn = -pit + ((p.spin || 0) * D2R + (p.rollG || 0) * travel / SH_RB) * cu;
  // a point of the shell: a (radians along the back from its top, forward +, before the turn), th round the body
  // from its ridge (+ the near flank), lift off the surface
  const shell = (a, th, lift) => {
    const ae = a + turn, ct = Math.cos(th), st = Math.sin(th), k = a / (span / 2), w = (sw * (1 - 0.2 * k * k * open) + lift), r = Rc - hh + (hh + lift) * ct;
    return [C[0] + Math.sin(ae) * r, w * st, C[2] + Math.cos(ae) * r];
  };
  // the outward and the forward directions on the back at a
  const nrm = (a, th) => { const ae = a + turn, ct = Math.cos(th); return [Math.sin(ae) * ct, Math.sin(th), Math.cos(ae) * ct]; };
  const fwd = a => { const ae = a + turn; return [Math.cos(ae), 0, -Math.sin(ae)]; };
  // the head's own frame, from the root of the neck: pitched (nose up +), turned (hyaw), drawn in or thrust out
  const nk = Math.min(p.neck || 0, 1 - cu * 3), NB = [14.5, 0, 8.5];
  const hp = -(p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy);
  const thrust = Math.min(0, nk) * 9.5 + Math.max(0, nk) * 5;
  const hrot = (f, s, u) => { const f1 = f * hc + u * hn, u1 = -f * hn + u * hc; return [f1 * yc - s * ys, f1 * ys + s * yc, u1]; };
  const head = (f, s, u) => { const q = hrot(f + thrust, s, u); return body(NB[0] + q[0], NB[1] + q[1], NB[2] + q[2] + Math.min(0, nk) * 1.5); };
  return { K, cu, open, Y, cy, sy, c, body, bdir, rot, rotD, scr, C, Rc, hh, sw, span, turn, shell, nrm, fwd, nk, hrot, head, bx, ck, pit };
}

// ---------------------------------------------------------------- drawn
function shDraw(p, st, o = {}) {
  const R = shRig(p), { K, cu, open, body, bdir, rot, rotD, scr, C, span, shell, nrm, fwd, hrot } = R, M = GC.M;
  const KC = scStart(st, SHB, [-100, -95, 100, 20], 0, 0);
  const W = (f, s, u) => scr(rot(body(f, s, u))), Wg = q => scr(rot(q));
  const D = (f, s, u) => M.norm(scr(rotD(bdir(f, s, u)))), Dg = q => M.norm(scr(rotD(q)));
  const HW = (f, s, u) => scr(rot(R.head(f, s, u))), HD = (f, s, u) => { const q = hrot(f, s, u); return D(q[0], q[1], q[2]); };
  const hot = clamp(p.hot || 0, 0, 1.2), br = 1 + 0.03 * (p.breath || 0);
  const whole = p.pl === undefined ? 3 : p.pl, gone = new Set(SHB_BREAK.slice(0, 3 - whole)), grow = clamp(p.grow || 0, 0, 1);
  const lit = (n, gloss = 1) => {
    const x = n.x, y = n.y * SHB.tilt - n.u, z = (n.y + n.u * SHB.tilt) * 0.9, l = Math.hypot(x, y, z) || 1;
    let dif = (x * SHB_L[0] + y * SHB_L[1] + z * SHB_L[2]) / l, sp = (x * SHB_H[0] + y * SHB_H[1] + z * SHB_H[2]) / l;
    dif = Math.max(0, dif); sp = sp > 0 ? Math.pow(sp, 16) : 0;
    return 0.15 + dif * dif * 0.52 + sp * 0.34 * gloss;
  };

  // ---- the body under the shell (curled, the ball's middle), and the short tail with its knob of shell
  if (cu < 0.9) {
    M.mass(W(-13, 0, 8), W(12, 0, 8), 6.4 * K * br * (1 - cu * 0.4), 6.6 * K * br * (1 - cu * 0.4), 'skin');
    for (const s of [-6, 6]) M.mass(W(-12, s, 7), W(11, s, 7), 4.6 * K * open, 4.8 * K * open, 'skin');
  }
  if (cu > 0.05) M.ball(Wg(C), (SH_RB - 2.6) * cu * K, 'skin');
  if (cu < 0.6) {
    const ta = (p.tail || 0) * D2R, t0 = body(-17, 0, 8), t1 = body(-22, 0, 6.5 + Math.sin(ta) * 1.5), t2 = body(-26.5, 0, 5 + Math.sin(ta) * 5);
    M.mass(Wg(t0), Wg(t1), 3.4 * K * open, 2.4 * K * open, 'skin'); M.mass(Wg(t1), Wg(t2), 2.4 * K * open, 1.7 * K * open, 'skin');
    M.ball(Wg([t2[0] - 1, 0, t2[2] + 0.6]), 2.7 * K * open, 'shell', 1.2);
    for (const s of [-1, 1]) M.horn(Wg([t2[0] - 1, s * 1.2, t2[2] + 1.6]), D(-0.6, s * 0.5, 0.7), D(-1, 0, 0.1), 2.6 * K * open, 1.2 * K, 'shell', 2, 1.4);
  }

  // ---- the legs: thick and short, three blunt claws; each foot planted (stepping by the distance walked),
  // a raised front foot goes with the body (rear); curled, they fold away into the ball
  const upF = clamp((p.rear || 0) / 14, 0, 1) * open;
  if (cu < 0.7) for (const L of SH_LEGS) {
    const stp = shStep(R.c - L.o), run = clamp(p.run || 0, 0, 1), E = SH_STRIDE / K * 2 * 0.66, sz = 1 - cu * 0.7;
    let foot = [L.foot[0] + stp.k * E * run, L.foot[1], 3.2 * stp.lift * run], raised = 0;
    if (L.front && upF > 0) {
      const ox = L.s > 0 ? (p.nfx || 0) : (p.ffx || 0), oy = L.s > 0 ? (p.nfy || 0) : (p.ffy || 0), r = [R.bx + 23 + ox, L.s * 7.5, 7 - oy * 1.6 - R.ck];
      foot = foot.map((v, j) => lerp(v, r[j], upF)); raised = upF;
    }
    let hip = body(...L.hip);
    if (cu > 0) { const to = [C[0] + (L.front ? 5 : -5), L.s * 6, C[2] - 5]; foot = foot.map((v, j) => lerp(v, to[j], cu)); hip = hip.map((v, j) => lerp(v, C[j] + (j === 1 ? L.s * 5 : 0), cu)); }
    const knee = [lerp(hip[0], foot[0], 0.5) + (L.front ? 1.6 : -2), lerp(hip[1], foot[1], 0.55) + L.s * 2.2, lerp(hip[2], foot[2], 0.5) + 1.6 + raised * 1.5];
    const an = [foot[0], foot[1], foot[2] + 1.6];
    M.mass(Wg(hip), Wg(knee), 4 * K * sz, 3.1 * K * sz, 'skin', 0.6);
    M.mass(Wg(knee), Wg(an), 2.9 * K * sz, 2.4 * K * sz, 'skin', 0.6);
    const fw = raised > 0.5 ? [0.85, 0, -0.5] : [L.front ? 1 : 0.9, L.s * 0.25, 0];
    M.mass(Wg([an[0] - fw[0] * 1.2, an[1], an[2] - 0.4]), Wg([an[0] + fw[0] * 2.2, an[1] + fw[1] * 2, an[2] - 0.5 + fw[2] * 2]), 2.1 * K * sz, 1.8 * K * sz, 'skin', 0.6);
    for (let j = -1; j <= 1; j++) {
      const cd = Dg([fw[0], fw[1] + j * 0.3, fw[2] - 0.15]);
      M.horn(Wg([an[0] + fw[0] * 3 , an[1] + fw[1] * 3 + j * 1.5, Math.max(0.9, an[2] - 0.6 + fw[2] * 3)]), cd, Dg([0, 0, -1]), (raised > 0.5 ? 3.8 : 2.6) * K * sz, 0.95 * K, 'claw', 2, 1.4);
    }
  }

  // ---- the head: a blunt skull under a stone brow, a short snout, a hooked beak, two small horns swept back
  if (R.nk > -0.97 && cu < 0.55) {
    const jw = clamp(p.jaw || 0, 0, 1.2), HK = K * (1 - cu * 0.5);
    M.mass(W(10.5, 0, 8.5), HW(1.5, 0, 0), 5.2 * HK, 4.6 * HK, 'skin', 0.7);
    M.ball(HW(3, 0, 0.6), 5.1 * HK, 'skin', 0.8);
    M.mass(HW(4, 0, 0.2), HW(10, 0, -0.9), 4.1 * HK, 2.7 * HK, 'skin', 0.8);
    // the brow: a slab of shell over the skull and down the nose, a ridge over each eye
    M.mass(HW(0.5, 0, 3.4), HW(8.2, 0, 1.3), 3.5 * HK, 2.3 * HK, 'shell', 0.9);
    for (const s of [-1, 1]) M.mass(HW(1.5, s * 3, 2.6), HW(6.4, s * 2.6, 1.5), 1.8 * HK, 1.2 * HK, 'shell', 1.2);
    M.horn(HW(10.4, 0, -0.5), HD(1, 0, -0.25), HD(-0.2, 0, -1), 4.8 * HK, 2.1 * HK, 'horn', 4, 1.5);
    // the lower jaw, hinged under the skull
    const ja = jw * 34 * D2R, jp = k => [2 + 7.4 * k * Math.cos(ja), -2.9 - 7.4 * k * Math.sin(ja) - 0.4 * k];
    if (jw > 0.2) M.mass(HW(3, 0, -2), HW(...[jp(0.8)[0], 0, jp(0.8)[1] + 1.2]), 2.2 * HK, 1.4 * HK, 'mouth', 0);
    M.mass(HW(jp(0)[0], 0, jp(0)[1]), HW(jp(1)[0], 0, jp(1)[1]), 2.7 * HK, 1.7 * HK, 'skin', 0.8);
    M.horn(HW(jp(1)[0], 0, jp(1)[1] + 0.3), HD(0.6, 0, 0.8), HD(-0.3, 0, 1), 2.4 * HK, 1.1 * HK, 'horn', 2, 1.5);
    for (const s of [-1, 1]) M.horn(HW(1.2, s * 3.2, 3.6), HD(-0.75, s * 0.4, 0.55), HD(-1, 0, 0.2), (s > 0 ? 5.6 : 4.4) * HK, 1.5 * HK, 'horn', 3, 1.5);
    M.horn(HW(-0.5, 0, 4.6), HD(-0.7, 0, 0.7), HD(-1, 0, 0.2), 3.6 * HK, 1.5 * HK, 'shell', 2, 1.4);
  }

  // ---- the shell: six bands along the arc, front over back, each a little mesh lit on its own (the parent's
  // way): a ring of growth lines, its rear edge lifted and chipped, its lip lit. A broken band (the mage's
  // Sunder) is a jagged stump with the flesh showing under it; grow brings it back.
  const NF = 4, NT = 12, TH = 78 * D2R, wA = span / SHB_N, bands = [];
  for (let i = 0; i < SHB_N; i++) {
    const aF = span / 2 - i * wA, aR = aF - wA * (i < SHB_N - 1 ? 1.3 : 1), broken = gone.has(i) && grow < 1, regrow = gone.has(i) ? grow : 1;
    const rip = (p.rip || 0) > 0 ? Math.max(0, Math.sin(clamp(((p.rip || 0) * 1.5 - i * 0.1) * 2.4, 0, 1) * Math.PI)) * 2.2 : 0;
    const V = [];
    for (let a = 0; a <= NF; a++) {
      const t = a / NF, row = [];
      for (let b = 0; b <= NT; b++) {
        const th = lerp(-TH, TH, b / NT) * (1 + (a === 0 ? (hash2(b, i, 37) - 0.5) * 0.04 : 0));
        const chip = a === 0 ? (hash2(b, i, 17) - 0.5) * 0.05 + (b % 3 === 1 ? 0.035 : 0) : 0;
        const ang = lerp(aR, aF, t) + chip, keel = 0.9 * Math.exp(-(th / 0.3) * (th / 0.3));
        const lift = (0.5 + (2.7 + rip) * Math.pow(1 - t, 1.5) + keel * (1 - t * 0.6)) * (0.75 + 0.25 * open) * br;
        const nn = nrm(ang, th), ff = fwd(ang), sl = 0.5 * Math.sqrt(1 - t) * Math.cos(th);
        const n = Dg([nn[0] + ff[0] * sl, nn[1], nn[2] + ff[2] * sl]);
        const ring = 0.04 * Math.sin(t * 13 + Math.abs(th) * 1.4 + i * 1.7) * (1 - t * 0.5);
        let v = lit(n, 1.2) + ring + (a === 0 ? 0.3 : a === 1 ? 0.06 : 0) + (b === 0 || b === NT ? 0.06 : 0) - 0.09 * smooth((t - 0.55) / 0.45) + (i % 2 ? -0.02 : 0.02);
        if (broken) v -= 0.04;
        row.push({ p: Wg(shell(ang, th, lift)), v, th, n, ang });
      }
      V.push(row);
    }
    const cut = b => (0.5 + 0.36 * hash2(b >> 1, i, 53) - 0.3 * Math.exp(-Math.pow((b - NT * 0.56) / 2.2, 2))) * (1 - regrow);
    for (let a = 0; a < NF; a++) for (let b = 0; b < NT; b++) {
      if (broken && (a + 0.5) / NF < cut(b)) continue;
      const q = [V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b]];
      const edge = broken && (a - 0.5) / NF < cut(b) ? 0.16 + 0.25 * grow : 0;
      M.poly(q.map(e => e.p), 'shell', { self: true, b: q.map((e, j) => e.v + (j < 2 ? edge : 0)) });
    }
    if (broken) {
      // the flesh under the stump, its own dim light
      for (let b = 1; b < NT - 1; b++) {
        const q = [[aR + wA * 0.1, b], [aR + wA * 0.1, b + 1], [aF - wA * 0.15, b + 1], [aF - wA * 0.15, b]].map(([an, bb]) => ({ p: Wg(shell(an, lerp(-TH, TH, bb / NT), -0.9)), v: 0.3 + 0.3 * Math.cos(lerp(-TH, TH, bb / NT) - 0.5) + 0.1 * hot }));
        M.poly(q.map(e => e.p), 'flesh', { self: true, b: q.map(e => e.v) });
      }
    } else {
      // its stub of a spike on the ridge, two nubs beside it, a tooth at each flank's edge
      for (const [b, len, r] of [[NT / 2, [5.5, 8, 9, 7.5, 5.5, 3.5][i], 2.3], [NT / 2 + 2, 2.4, 1.5], [NT / 2 - 2, 2.4, 1.5], [NT / 2 + 4, 2, 1.3], [NT / 2 - 4, 2, 1.3]]) {
        const e = V[0][b], ff = fwd(e.ang), nn = nrm(e.ang, e.th), sp = b === NT / 2, out = Dg([nn[0] * (sp ? 1 : 0.8) - ff[0] * (sp ? 0.75 : 0.6), nn[1] * 0.8, nn[2] * (sp ? 1 : 0.8) - ff[2] * (sp ? 0.75 : 0.6)]);
        M.horn(M.add(e.p, out, -1.2), out, Dg([-ff[0], 0, -ff[2]]), len * K * (0.8 + 0.2 * open), r * K, 'shell', sp ? 4 : 2, 1.5);
      }
      for (const b of [0, NT]) { const e = V[1][b], sd = b ? 1 : -1, nn = nrm(e.ang, e.th); M.horn(e.p, Dg([nn[0] * 0.5, sd * 0.3, nn[2] * 0.5 - 0.8 * open]), Dg([0, -0.3 * sd, -1]), (2.2 + hash2(i, b, 5) * 1.4) * K, 1.3 * K, 'shell', 2, 1.3); }
    }
    bands.push({ i, V, broken, aF, aR });
  }
  M.flush(1.05);

  // ================================================================ details
  const SR = KC.R.shell, KR = KC.R.skin;
  // the eyes: small and bright under the brow
  if (R.nk > -0.6 && cu < 0.5) for (const s of [-1, 1]) {
    const e = HW(5.4, s * 3.7, 0.9);
    if (M.face(HD(0.3, s, 0.1)) < -0.05 || !M.dot(e, KC.C.eyeP, 3)) continue;
    M.dot(M.add(e, { x: -1, y: 0, u: 0 }), SHB_VEIN[2], 3); M.dot(M.add(e, { x: 0, y: 0, u: 1 }), SR[0], 3); M.dot(M.add(e, { x: -1, y: 0, u: 1 }), SR[0], 3);
    M.glow(e, 3.2, 0.4 + 0.3 * hot, KC.C.glow);
  }
  if (R.nk > -0.6 && cu < 0.5) {
    // scratches along the brow, and its beak's lit point
    for (let k = 0; k < 5; k++) { const f = 1 + hash2(k, 1, 131) * 5, s = (hash2(k, 2, 131) - 0.3) * 4; M.line(HW(f, s, 4.2 - f * 0.26), HW(f + 1.5 + hash2(k, 3, 131) * 2, s, 3.9 - f * 0.26), SR[hash2(k, 4, 131) < 0.5 ? 6 : 1], 2, true); }
    if ((p.jaw || 0) > 0.3) M.glow(HW(6, 1, -3.5), 3 + 2 * (p.jaw || 0), 0.1 + 0.12 * hot, KC.C.glow);
  }
  for (const B0 of bands) {
    const { V, i, broken } = B0, rim = V[0];
    if (broken) {
      // veins of light in the flesh
      for (let k = 0; k < 4; k++) {
        let an = lerp(B0.aR + wA * 0.2, B0.aF - wA * 0.3, hash2(k, i, 61)), th = -0.3 + hash2(k, i, 62) * 1.3, prev = Wg(shell(an, th, -0.4));
        for (let n = 0; n < 3; n++) { an += (hash2(k * 7 + n, i, 63) - 0.5) * 0.12; th += 0.1 + hash2(k * 7 + n, i, 64) * 0.12; const cur = Wg(shell(an, th, -0.4)); M.line(prev, cur, SHB_VEIN[(k % 2) + 1 + (hot > 0.8 ? 1 : 0)], 1.6); prev = cur; }
      }
      const g = Wg(shell((B0.aR + B0.aF) / 2, 0.5, 0)); if (M.seen(g, 4)) M.glow(g, 7, 0.22 + 0.2 * hot, KC.C.glow);
      continue;
    }
    // the lit lip along its lifted rear edge
    for (let b = 0; b < NT; b++) {
      const th = rim[b].th / D2R, c = SR[th > -30 && th < 40 ? 6 : Math.abs(th) < 66 ? 5 : 4];
      M.line(M.add(rim[b].p, rim[b].n, 0.5), M.add(rim[b + 1].p, rim[b + 1].n, 0.5), c, 1.6);
    }
    // growth lines: short strokes along the band, dark, or light where the light falls
    for (let k = 0; k < 7; k++) {
      const a = 1 + Math.floor(hash2(k, i, 81) * (NF - 1)), b = Math.floor(hash2(k, i, 82) * (NT - 3)), n = 1 + Math.floor(hash2(k, i, 83) * 3);
      const light = V[a][b].v > 0.36 && hash2(k, i, 84) < 0.4;
      for (let j = 0; j < n; j++) M.line(M.add(V[a][b + j].p, V[a][b + j].n, 0.4), M.add(V[a][b + j + 1].p, V[a][b + j + 1].n, 0.4), light ? SR[5] : SR[0], 1.4);
    }
    // a crack or two down it
    for (let k = 0; k < 1; k++) { const b = 2 + Math.floor(hash2(k, i, 91) * (NT - 4)); for (let a = 0; a < 2; a++) M.line(M.add(V[a][b + (a % 2)].p, V[a][b].n, 0.4), M.add(V[a + 1][b + ((a + 1) % 2)].p, V[a][b].n, 0.4), SR[0], 1.4); }
    // sea green light leaking from the seam behind its edge: nearly nothing at rest, bright when it is hot
    // (one unbroken thread of light along the seam, longer and brighter the hotter it is: never loose dots)
    if (i < SHB_N - 1 && hot > 0.2) {
      const reach = Math.min(1, hot) * (NT / 2 - 1), mid = NT / 2, hk = hot > 0.95 ? 3 : hot > 0.5 ? 2 : 1;
      const sq = b => { const ff = fwd(rim[b].ang); return M.add(M.add(rim[b].p, Dg([-ff[0], 0, -ff[2]]), 1.4), rim[b].n, -1.6); };
      for (let b = Math.ceil(mid - reach); b < mid + reach; b++) M.line(sq(b), sq(b + 1), SHB_VEIN[Math.abs(b + 0.5 - mid) < reach * 0.5 ? hk : hk - 1], 1.5);
    }
    if (i < SHB_N - 1 && hot > 0.55) { const g = M.add(rim[NT / 2 + 2].p, rim[NT / 2 + 2].n, -1); if (M.seen(g, 5)) M.glow(g, 5 + 2 * hot, 0.16 * (hot - 0.3), KC.C.glow); }
  }
  // weed hanging off the flanks' edges
  prPart(); prNoRim();
  if (cu < 0.5) for (const B0 of bands) for (let k = 0; k < 4; k++) {
    const far = k % 2, a = 1 + Math.floor(hash2(k, B0.i, 101) * (NF - 1)), e = B0.V[a][far ? 0 : NT];
    M.hair(M.add(e.p, { x: 0, y: 0, u: -0.5 }), Dg([(hash2(k, B0.i, 102) - 0.6) * 0.5, far ? -0.25 : 0.25, -1]), (2.5 + hash2(k, B0.i, 103) * 4.5) * K, SHB_WEED, 0.3 + hash2(k, B0.i, 104) * 0.55, k % 3 ? 1 : 2, 0.03, 2.5);
  }
  // folds in the skin of the neck
  if (R.nk > -0.3 && cu < 0.4) for (let k = 0; k < 3; k++) {
    let prev = null;
    for (let th = -10; th <= 110; th += 20) { const a = th * D2R, t = 0.3 + k * 0.25, c0 = M.mix(W(10.5, 0, 8.5), HW(1.5, 0, 0), t), cur = M.add(c0, D(0.1, Math.sin(a), Math.cos(a)), lerp(5.2, 4.6, t) * K + 0.4); if (prev) M.line(prev, cur, KR[th < 50 ? 1 : 0], 1.5, true); prev = cur; }
  }
  prPart();
  sprKeep(st, true, o.tint, '#c8f0e4');
}

// ---------------------------------------------------------------- its poses
// (adv is where it stands between home and the place it strikes from; every pose of an attack names it.)
const SH_POSES = {
  idle: shP({ yaw: 14, neck: 0.25, head: -2 }),
  home: shP({ yaw: 14, neck: 0.25, head: -2 }),
  // the scuttle in: low and quick on its short legs, nose out, then it brakes on its front feet
  scut1: shP({ adv: 0.42, run: 1, bx: 2, crouch: 0.5, lean: 3, neck: 0.25, head: -4, tail: 12 }),
  scut2: shP({ adv: 0.88, run: 1, bx: 3, crouch: 0.5, lean: 4, neck: 0.3, head: -6, tail: 8 }),
  arrive: shP({ adv: 1, run: 0.4, bx: -1.5, crouch: 1.2, lean: -2, neck: 0.05, head: 4, tail: -6 }),
  // Snap: the head drawn back under the front band and the body set back on its hind feet (the shape that
  // will strike), then all of it thrown forward behind the beak
  snCoil: shP({ adv: 1, bx: -5, crouch: 2.2, lean: 2, neck: -0.65, head: -6, jaw: 0.35, hot: 0.55, tail: 16 }),
  snCoil2: shP({ adv: 1, bx: -5.6, crouch: 2.6, lean: 2.5, neck: -0.75, head: -8, jaw: 0.45, hot: 0.7, tail: 18 }),
  snGo: shP({ adv: 1, bx: 3, crouch: 0.5, lean: -1, rear: 3, neck: 0.75, head: 10, jaw: 1, hot: 0.6, tail: 4 }),
  snap: shP({ adv: 1, bx: 6, crouch: 0, lean: -2, rear: 6, neck: 1, head: 16, jaw: 0, hot: 0.4, tail: -4 }),
  snapF: shP({ adv: 1, bx: 4.5, crouch: 1.2, lean: 2, rear: 1, neck: 0.65, head: 4, jaw: 0.15, hot: 0.2, tail: -10 }),
  back1: shP({ adv: 0.96, bx: 0, crouch: 1, lean: 0, neck: 0.1, head: 0, jaw: 0.1, tail: 6 }),
  // turning round to go home, and the scuttle back
  // (the head leads the turn, the body follows, and the feet walk it round: it comes round through facing us)
  trnA: shP({ adv: 0.93, yaw: 72, hyaw: 38, run: 0.8, pad: 0.5, crouch: 1, lean: 1, neck: 0.3, head: -2, tail: -16 }),
  turn: shP({ adv: 0.86, yaw: 180, hyaw: 4, run: 0.7, pad: 1, crouch: 0.8, lean: 2, neck: 0.15, tail: 10 }),
  homeRun: shP({ adv: 0.14, yaw: 180, run: 1, pad: 1, bx: 2, crouch: 0.5, lean: 3, neck: 0.25, head: -4, tail: 12 }),
  hmA: shP({ adv: 0.02, yaw: 112, hyaw: -38, run: 0.8, pad: 1.5, crouch: 0.9, lean: 1, neck: 0.3, head: -2, tail: 16 }),
  homeT: shP({ yaw: 14, pad: 2, neck: 0.25, head: -2 }),
  // Shell Roll: the head in, the legs in, a ball; it rocks back and goes
  tuck0: shP({ neck: -0.8, crouch: 2.4, lean: 2, hot: 0.35, tail: 14, rollG: 1, yaw: 6 }),
  tuck: shP({ curl: 1, neck: -1, hot: 0.7, rollG: 1 }),
  rlRock: shP({ curl: 1, neck: -1, bx: -7, hot: 0.9, rollG: 1 }),
  rlRock2: shP({ curl: 1, neck: -1, bx: -8.5, hot: 1, rollG: 1 }),
  rlGo: shP({ curl: 1, neck: -1, bx: 0, hot: 1, rollG: 1 }),
  rolling: shP({ adv: 1, curl: 1, neck: -1, bx: 2, hot: 1, rollG: 1 }),
  ram: shP({ adv: 1, curl: 1, neck: -1, bx: 3, hot: 0.9, rollG: 1 }),
  ramF: shP({ adv: 1, curl: 1, neck: -1, bx: -13, hop: 7, hot: 0.6, rollG: 1 }),
  rlLand: shP({ adv: 1, curl: 1, neck: -1, bx: -18, hop: 0, hot: 0.4, rollG: 1 }),
  rlHome: shP({ adv: 0.06, curl: 1, neck: -1, bx: -18, hot: 0.3, rollG: 1 }),
  rlStop: shP({ adv: 0, curl: 1, neck: -1, bx: -14, hot: 0.2, rollG: 1 }),
  rlOpen: shP({ adv: 0, curl: 0.35, neck: -0.7, bx: -4, crouch: 1.5, hot: 0.1, rollG: 1, yaw: 8 }),
  // Claw Flurry: up on its hind legs, its front claws raking down in turn, the body thrown into each one
  rkRise: shP({ adv: 1, rear: 16, bx: -2, crouch: 0.6, nfx: 0, nfy: -6, ffx: -2, ffy: -3, neck: 0.35, head: 8, jaw: 0.5, hot: 0.45, tail: -8 }),
  rkUpN: shP({ adv: 1, rear: 27, bx: -3, nfx: -1, nfy: -14, ffx: 3, ffy: -1, neck: 0.4, head: 10, jaw: 0.7, hot: 0.55, tail: -12 }),
  rkN: shP({ adv: 1, rear: 13, bx: 4, lean: 0, nfx: 6, nfy: -6.5, ffx: -3, ffy: -7, neck: 0.55, head: 2, jaw: 0.3, hot: 0.4, tail: 6 }),
  rkNF: shP({ adv: 1, rear: 15, bx: 3, nfx: 4, nfy: -1, ffx: -3, ffy: -9, neck: 0.5, head: 4, jaw: 0.35, hot: 0.4, tail: 4 }),
  rkUpF: shP({ adv: 1, rear: 27, bx: -2, nfx: 2, nfy: -5, ffx: -1, ffy: -14, neck: 0.4, head: 9, jaw: 0.7, hot: 0.55, tail: -12 }),
  rkF: shP({ adv: 1, rear: 13, bx: 4, nfx: -2, nfy: -8, ffx: 6, ffy: -6.5, neck: 0.55, head: 2, jaw: 0.3, hot: 0.4, tail: 6 }),
  rkFF: shP({ adv: 1, rear: 17, bx: 2.5, nfx: -1, nfy: -10, ffx: 4, ffy: -0.5, neck: 0.5, head: 5, jaw: 0.4, hot: 0.4, tail: 2 }),
  rkHigh: shP({ adv: 1, rear: 33, bx: -4, crouch: 0.4, nfx: -2, nfy: -17, ffx: 1, ffy: -6, neck: 0.3, head: 14, jaw: 1, hot: 0.85, tail: -16 }),
  rkCock: shP({ adv: 1, rear: 35, bx: -5, nfx: -3, nfy: -18, ffx: 2, ffy: -5, neck: 0.25, head: 15, jaw: 1, hot: 0.9, tail: -18 }),
  rkN2: shP({ adv: 1, rear: 11, bx: 5, lean: 1, nfx: 7, nfy: -6.5, ffx: -1, ffy: -6, neck: 0.6, head: 0, jaw: 0.3, hot: 0.5, tail: 8 }),
  rkEnd: shP({ adv: 1, rear: 5, bx: 5, crouch: 1.5, lean: 3, nfx: 4, nfy: 1, ffx: 3, ffy: 0, neck: 0.5, head: -2, jaw: 0.2, hot: 0.3, tail: 10 }),
  rkDown: shP({ adv: 1, rear: 0, bx: 0, crouch: 1.6, lean: 1, neck: 0.15, head: 0, jaw: 0.1, tail: 6 }),
  // Shell Up: it draws everything in, grips the floor, a shudder runs down its bands from front to back and
  // the broken ones grow back, then it locks them with a jolt
  suIn: shP({ yaw: 6, neck: -0.9, crouch: 2.5, lean: 1, hot: 0.4, tail: 14 }),
  suGrip: shP({ yaw: 4, neck: -1, crouch: 4, lean: 1.5, hot: 0.9, tail: 18 }),
  suRip: shP({ yaw: 4, neck: -1, crouch: 4.2, lean: 1, hot: 1.1, rip: 1, grow: 0.85, tail: 18 }),
  suLock: shP({ yaw: 4, neck: -1, crouch: 5.5, lean: 2.5, hot: 1.2, rip: 1, grow: 1, tail: 20 }),
  suRise: shP({ yaw: 10, neck: -0.2, crouch: 0.5, lean: -1.5, hot: 0.3, rip: 1, grow: 1, tail: 4, head: 6 }),
  suHome: shP({ yaw: 14, rip: 1, grow: 1 }),
  // ---- (more moves, Shellback) Shell Slam: up onto its hind legs a little at a time, the head drawn in under the
  // front band, the front claws tucked up, the seams lighting and the bands clattering as it climbs; a last
  // heave to the top; then the whole front, shell first, dropped on him
  slRise0: shP({ adv: 1, yaw: 6, rear: 16, bx: -3, crouch: 1.6, neck: -0.45, head: 4, nfx: -1, nfy: -5, ffx: 0, ffy: -3, hot: 0.4, rip: 0.3, tail: -6 }),
  slRise: shP({ adv: 1, yaw: -6, rear: 34, bx: -5, crouch: 0.8, neck: -0.85, head: 8, nfx: -2, nfy: -12, ffx: -1, ffy: -10, hot: 0.75, rip: 0.7, tail: -14 }),
  slTop: shP({ adv: 1, yaw: 7, rear: 46, bx: -6, crouch: 0.6, neck: -1, head: 10, nfx: -3, nfy: -16, ffx: -2, ffy: -14, hot: 0.95, rip: 1, tail: -18 }),
  slHitch: shP({ adv: 1, yaw: 0, rear: 60, bx: -7, crouch: 0.2, neck: -1, head: 12, nfx: -4, nfy: -18, ffx: -3, ffy: -17, hot: 1.15, rip: 1, tail: -22 }),
  slam: shP({ adv: 1, rear: 0, lean: 7, bx: 6, crouch: 2.6, neck: -1, head: -4, nfx: 5, nfy: 1, ffx: 4, ffy: 1, hot: 1, rip: 1, tail: 10 }),
  slamF: shP({ adv: 1, rear: 0, lean: 5, bx: 5, crouch: 3.4, neck: -0.6, head: -6, nfx: 3, nfy: 0.5, ffx: 3, ffy: 0.5, hot: 0.5, rip: 1, tail: 14 }),
  slUp: shP({ adv: 1, rear: 2, bx: 1, crouch: 1.4, neck: 0.1, head: 0, hot: 0.2, rip: 1, tail: 6 }),
  // ---- (plan 19 section 2) Shell Spin: rear, throw itself over sideways onto its back (flip), rock on the dome, then
  // kick round faster and faster (twirl: degrees spun, kept apart from yaw so the turn home is not unwound), legs
  // pedalling in the air, and skitter into him like a top, the rim a buzz-saw; thrown off, it runs down, wobbles and
  // hops back onto its feet (twirl ends on a whole number of turns: facing him again)
  ssRun: shP({ adv: 0.72, run: 1, bx: 3, crouch: 0.5, lean: 4, neck: 0.2, head: -6, tail: -8 }),
  ssBrake: shP({ adv: 0.78, run: 0.3, bx: -2, crouch: 2.2, rear: 9, neck: -0.85, head: 6, hot: 0.45, tail: 16, hyaw: -10 }),
  ssTipA: shP({ adv: 0.8, flip: 30, fu: 5, rear: 6, bx: -1, crouch: 1, neck: -1, hot: 0.55, tail: 6, pad: 0.15 }),
  ssTip: shP({ adv: 0.8, flip: 100, fu: 9, bx: 0, crouch: 0.6, neck: -1, hot: 0.6, tail: -14, pad: 0.3 }),
  ssOver: shP({ adv: 0.8, flip: 180, fu: 0, neck: -1, hot: 0.6, tail: 10, pad: 0.6 }),
  ssRock: shP({ adv: 0.8, flip: 164, fu: 0, twirl: 14, neck: -1, hot: 0.65, tail: -10, run: 1, pad: 1.2 }),
  ssWind1: shP({ adv: 0.81, flip: 176, twirl: 200, neck: -1, hot: 0.85, tail: 6, run: 1, pad: 2.6, bx: -1 }),
  ssWind2: shP({ adv: 0.82, flip: 179, twirl: 560, neck: -1, hot: 1, tail: 0, run: 1, pad: 4.2, bx: 1 }),
  ssSkit: shP({ adv: 0.9, flip: 176, twirl: 920, fu: 1, neck: -1, hot: 1, run: 1, pad: 5.6, bx: -4 }),
  ssSkit2: shP({ adv: 0.97, flip: 181, twirl: 1180, fu: 0, neck: -1, hot: 1.05, run: 1, pad: 6.8, bx: 3 }),
  ssBite: shP({ adv: 1, flip: 178, twirl: 1400, neck: -1, hot: 1.15, run: 1, pad: 7.8, bx: 6 }),
  ssGrind: shP({ adv: 1, flip: 176, twirl: 1640, fu: 1.5, neck: -1, hot: 1.05, run: 1, pad: 8.8, bx: 3 }),
  ssBite2: shP({ adv: 1, flip: 181, twirl: 1880, fu: 0, neck: -1, hot: 1.15, run: 1, pad: 9.8, bx: 7 }),
  ssGrind2: shP({ adv: 1, flip: 177, twirl: 2100, fu: 1, neck: -1, hot: 1.05, run: 1, pad: 10.8, bx: 4 }),
  ssKick: shP({ adv: 1, flip: 172, twirl: 2300, fu: 5, neck: -1, hot: 1.1, run: 1, pad: 11.6, bx: 1 }),
  ssBite3: shP({ adv: 1, flip: 180, twirl: 2400, fu: 0, neck: -1, hot: 1.2, run: 1, pad: 12, bx: 9 }),
  ssOff: shP({ adv: 0.9, flip: 170, twirl: 2590, fu: 5, neck: -1, hot: 0.8, run: 1, pad: 12.8, bx: -10 }),
  ssSlow: shP({ adv: 0.84, flip: 176, twirl: 2760, fu: 0, neck: -1, hot: 0.5, run: 0.6, pad: 13.6, bx: -12 }),
  ssWob: shP({ adv: 0.84, flip: 158, twirl: 2856, neck: -1, hot: 0.3, run: 0.8, pad: 14.4, bx: -12 }),
  ssHop: shP({ adv: 0.84, flip: 80, fu: 9, twirl: 2880, neck: -0.6, hot: 0.2, pad: 14.8, bx: -10, crouch: 0.5 }),
  ssUp: shP({ adv: 0.84, flip: 0, fu: 0, twirl: 2880, neck: 0.2, head: 6, crouch: 2.2, pad: 15, bx: -8, tail: 14 }),
  ssTrnA: shP({ adv: 0.8, yaw: 72, twirl: 2880, hyaw: 38, run: 0.8, pad: 15.5, crouch: 1, lean: 1, neck: 0.3, head: -2, tail: -16 }),
  ssTurn: shP({ adv: 0.74, yaw: 180, twirl: 2880, hyaw: 4, run: 0.7, pad: 16, crouch: 0.8, lean: 2, neck: 0.15, tail: 10 }),
  ssHomeRun: shP({ adv: 0.14, yaw: 180, twirl: 2880, run: 1, pad: 16, bx: 2, crouch: 0.5, lean: 3, neck: 0.25, head: -4, tail: 12 }),
  ssHmA: shP({ adv: 0.02, yaw: 112, twirl: 2880, hyaw: -38, run: 0.8, pad: 16.5, crouch: 0.9, lean: 1, neck: 0.3, head: -2, tail: 16 }),
  ssHomeT: shP({ yaw: 14, twirl: 2880, pad: 17, neck: 0.25, head: -2 }),
  // beaten: it slumps flat on its belly, head out on the floor, the seams gone dark
  down: shP({ yaw: 14, crouch: 4.5, lean: 6, neck: 0.8, head: -22, jaw: 0.6, tail: -18, hot: 0 }),
};

// the point of its beak on the screen from its feet (for the checks)
const shTip = p => { const R = shRig(p), q = R.scr(R.rot(R.head(15, 0, -1.5))); return { x: q.x, y: q.y * SHB.tilt - q.u }; };

ART.shellback = {
  rest: 'idle', facing: 'left', stepSfx: 'shStep', stride: SH_STRIDE, mass: 1.4, poses: SH_POSES,
  hitY: 20, hitX: 24, front: 22, wide: 50, face: { x: -32, y: -16 },
  shoulder: p => ({ x: -16, y: -16 + Math.round(p.crouch || 0) }),
  // struck: it flinches into its shell, the head snatched in and the body knocked back on its hind feet;
  // from above, flattened onto the floor
  hurt: h => (h.down ? { crouch: 5, lean: 5, neck: -1, hot: 0.2, tail: 20 } : { bx: -4, crouch: 2, lean: -5, rear: 4, neck: -0.85, head: 10, jaw: 0.6, hot: 0.35, tail: 22, hyaw: -10 }),
  // Standing by: it breathes, its head swings slowly to look about, now and then it sniffs the floor;
  // every few seconds it snatches its head in under the front band and eases it back out, and a shiver runs
  // down its bands with the seams lit. Aimed at, it draws its head half in and the seams glow.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => (q + 5) % P;
    p.q = q; p.breath = Math.sin(q * 2.4);
    p.hyaw += Math.sin(q * 0.7) * 12; p.head += Math.sin(q * 1.3) * 2; p.tail += Math.sin(q * 1.1) * 8;
    const sniff = bump(cyc(6.1), 2.2, 1.2); p.head -= sniff * 16; p.neck += sniff * 0.4; p.hyaw *= 1 - sniff; p.jaw += sniff * 0.15 * Math.max(0, Math.sin(q * 26));
    // snatched in fast, out slowly
    const ph = cyc(8.3), inn = ph < 4 ? 0 : ph < 4.15 ? (ph - 4) / 0.15 : ph < 5 ? 1 : ph < 6.2 ? 1 - smooth((ph - 5) / 1.2) : 0;
    p.neck -= inn * 1.05; p.crouch += inn * 1.2;
    const rp = cyc(11.7); if (rp > 7 && rp < 8.4) { p.rip = (rp - 7) / 1.1; p.hot = Math.max(p.hot, 0.75 * Math.sin((rp - 7) / 1.4 * Math.PI)); }
    if (c && c.aimed) { p.neck = Math.min(p.neck, -0.5); p.crouch += 1; p.hot = Math.max(p.hot, 0.35); p.hyaw = 0; }
  },
  // what of the fight shows on its body: how many of its plates are whole
  state(v, p) {
    const u = v.u; if (!u.platesMax) return;
    if (SH_FILM.plates !== null && !v.shFilm) { v.shFilm = 1; u.plates = Math.min(u.plates, SH_FILM.plates); if (typeof fightPlates === 'function') fightPlates(u); }
    p.pl = u.plates;
  },
  idleFx(v, t) {
    // a few grains shaken off its back when the shiver runs down it
    const q = Math.floor(t * 30) / 30 + (v.u.id || 0) * 1.9, rp = (q + 5) % 11.7;
    if (rp > 7.3 && rp < 7.3 + 1 / 12 + 1e-6 && v.shRip !== Math.floor((q + 5) / 11.7)) {
      v.shRip = Math.floor((q + 5) / 11.7);
      Fx.kind('grit', { x: v.x + 4, y: v.y - 30, w: 30, n: 7, floor0: v.y + 2, t0: t, life: 0.9, seed: 3 + v.shRip });
      Sfx.play('shClack', 0);
    }
  },
  hitFx(v, t, dir, k, c) {
    Fx.kind('shFlake', { x: c.x, y: c.y, dir, n: Math.round(3 + 4 * k), floorY: v.y + 2, t0: t, life: 0.8, seed: Math.floor(t * 30) });
  },
  onSunder(V, v, e) {
    Fx.kind('shChips', { x: v.x + 2, y: v.y, h: 30, n: 7 * e.sunder, t0: e.t + 0.02, life: 2.0, seed: 9 + e.sunder + (e.t * 10 | 0) });
    V.lights.push({ x: v.x + 2, y: v.y - 26, r: 36, col: [60, 240, 190], a: 0.3, t0: e.t + 0.02, life: 0.3 });
  },
  draw: shDraw,
};
// (filming pages only: ?plates=N how many of its plates are whole at the start)
const SH_FILM = { plates: null };
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname)) {
  const q = new URLSearchParams(location.search);
  if (q.has('plates')) SH_FILM.plates = +q.get('plates');
}

// ---------------------------------------------------------------- its effects
// Whole pixels in the shell's own tones, see-through only in quarter steps (sbQ's way), hashed, never random.
const SH_STONE = ['#07080b', '#1a1e25', '#373d49', '#505767', '#767f91', '#a7afbf'];
const shQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
// flakes of shell knocked off where it is struck: thrown back the way the blow went, turning, landing
FX_KINDS.shFlake = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    // (each lands at its own depth on the floor, so the fallen ones never line up in a row)
    const h = j => hash2(i, j, e.seed), vx = e.dir * (30 + 70 * h(1)), vy = -(40 + 70 * h(2)), g = 380, fy = e.floorY + Math.round((h(5) - 0.35) * 10);
    const Tl = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, fy - e.y))) / g, T = Math.min(dt, Tl), landed = dt > Tl;
    if (landed && dt - Tl > 0.22) continue;
    const x = Math.round(e.x + vx * T), y = Math.round(e.y + vy * T + 0.5 * g * T * T), turn = landed ? 0 : Math.floor(dt * 16 + i) % 2, sz = 2 + (i % 3 === 0 ? 1 : 0);
    shQ(q, landed ? 0.5 : 1);
    q.fillStyle = SH_STONE[0]; q.fillRect(x - 1, y - 1, (turn ? sz : sz + 1) + 2, (turn ? sz + 1 : sz) + 2 - (landed ? 1 : 0));
    q.fillStyle = SH_STONE[2 + (i % 3)]; q.fillRect(x, y, turn ? sz : sz + 1, (turn ? sz + 1 : sz) - (landed ? 1 : 0));
    q.fillStyle = SH_STONE[5]; q.fillRect(x, y, turn ? 1 : sz, 1);
  }
  shQ(q, 1);
};
// a broken plate: chunks of the band thrown up, turning, falling and lying a moment; teal where it broke
FX_KINDS.shChips = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), vx = (h(1) - 0.4) * 130, vy = -(60 + 100 * h(2)), g = 420, fall = e.h * (0.5 + 0.5 * h(4)) + 6 * h(6);
    const Tl = (-vy + Math.sqrt(vy * vy + 2 * g * fall)) / g, T = Math.min(dt, Tl), landed = dt > Tl, sz = 2 + Math.floor(h(5) * 2.5);
    if (landed && dt - Tl > 0.9) continue;
    const x = Math.round(e.x + (h(3) - 0.5) * 30 + vx * T), y = Math.round(e.y - fall + vy * T + 0.5 * g * T * T), turn = landed ? 0 : Math.floor(dt * 14 + i) % 2;
    shQ(q, landed && dt - Tl > 0.6 ? 0.5 : 1);
    q.fillStyle = SH_STONE[0]; q.fillRect(x - 1, y - 1, (turn ? sz : sz + 1) + 2, (turn ? sz + 1 : sz) + 2 - (landed ? 1 : 0));
    q.fillStyle = SH_STONE[2 + (i % 2)]; q.fillRect(x, y, turn ? sz : sz + 1, (turn ? sz + 1 : sz) - (landed ? 1 : 0));
    q.fillStyle = i % 3 ? SH_STONE[5] : '#3ee0b8'; q.fillRect(x, y, turn ? 1 : sz, 1);
  }
  shQ(q, 1);
};
// sparks ground out where the rolling shell scrapes the floor: short bright streaks thrown back and up,
// falling and dying in steps (white, gold, dull orange)
FX_KINDS.shGrind = (q, e, u, dt) => {
  const T = ['#fff6dc', '#ffd27a', '#c8702e'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), late = h(7) * e.spread, a = dt - late, life = 0.16 + 0.14 * h(8);
    if (a < 0 || a > life) continue;
    const x0 = (e.follow ? e.follow.x + e.ox : e.x) + (h(6) - 0.5) * 4, vx = e.dir * (60 + 90 * h(1)), vy = -(30 + 70 * h(2));
    const x = x0 + vx * a, y = e.y + vy * a + 260 * a * a, k = a / life, c = T[k < 0.3 ? 0 : k < 0.65 ? 1 : 2];
    const px = x - vx * 0.022, py = y - (vy + 520 * a) * 0.022;
    q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    if (k < 0.65) { q.fillStyle = T[Math.min(2, (k < 0.3 ? 0 : 1) + 1)]; q.fillRect(Math.round((x + px) / 2), Math.round((y + py) / 2), 1, 1); }
  }
};
// the dust the ball throws up behind it: rolling puffs left on the floor where it passed, lit from the
// upper left, eaten away by hashed holes
FX_KINDS.shDust = (q, e, u, dt) => {
  const T = ['#b8ad9c', '#8a8072', '#5e564c'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), late = h(1) * 0.12, a = dt - late;
    if (a < 0) continue;
    const k = a / (e.life - 0.12), r = (2 + 3.5 * h(2)) * (0.5 + 0.8 * Math.min(1, k * 3)), x = e.x + e.dir * (2 + 18 * h(3) * Math.sqrt(k)) + (h(4) - 0.5) * e.w, y = e.y - 2 - r * 0.6 - 6 * h(5) * k;
    for (let yy = -Math.ceil(r); yy <= Math.ceil(r); yy++) for (let xx = -Math.ceil(r); xx <= Math.ceil(r); xx++) {
      const d = Math.hypot(xx, yy * 1.2) / r, hx = Math.round(x + xx), hy = Math.round(y + yy);
      if (d > 1 || hash2(hx, hy, e.seed + i) < k * 1.15 - 0.15 + d * 0.25) continue;
      shQ(q, 0.75); fxPx(q, hx, hy, T[(xx + yy) < -r * 0.4 ? 0 : d < 0.7 ? 1 : 2]);
    }
  }
  shQ(q, 1);
};
// Shell Up's seam light: a sea green line runs down the shell's back from front to back as the bands
// clatter, and flares where the broken ones close
FX_KINDS.shSeam = (q, e, u, dt) => {
  const v = e.follow, n = 16;
  for (let j = 0; j < n; j++) {
    const k = j / (n - 1), a = (200 - 170 * k) * D2R, at = dt / e.run;
    if (at < k || at > k + 0.5) continue;
    const f = (at - k) / 0.5, x = Math.round(v.x - Math.cos(a) * 26 * SHB_K * 0.8 * e.fl), y = Math.round(v.y - 14 - Math.sin(a) * 22 * SHB_K * 0.8);
    shQ(q, f < 0.3 ? 1 : f < 0.6 ? 0.75 : 0.5);
    q.fillStyle = f < 0.25 ? '#b8ffe8' : f < 0.6 ? '#3ee0b8' : '#1f8a72'; q.fillRect(x, y, 2, 1);
  }
  shQ(q, 1);
};

// (plan 19, Shell Spin) sparks struck off the floor by the spinning rim: thrown flat and low along the tangent of the
// spin, each skips once off the flagstones and dies (white, gold, dull orange); never up in a fountain like the roll's
FX_KINDS.ssSkip = (q, e, u, dt) => {
  const T = ['#ffffff', '#fff2c8', '#ffc860', '#c8702e'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), late = h(7) * e.spread, a = dt - late, life = 0.2 + 0.18 * h(8);
    if (a < 0 || a > life) continue;
    // where on the rim it leaves (near side, far side), and which way round: the near side throws toward him, the far away
    const side = h(1) < 0.5 ? 1 : -1, x0 = (e.follow ? e.follow.x : e.x) + side * (8 + 10 * h(2)) * (e.w || 1), y0 = e.y + (h(3) - 0.5) * 6;
    const vx = side * e.spin * (80 + 110 * h(4)), vy0 = -(10 + 26 * h(5)), g = 520, tb = -2 * vy0 / g;
    // one skip: up a little, down to the floor, a smaller hop on, then flat
    const tt = a < tb ? a : a - tb, vy = a < tb ? vy0 : vy0 * 0.4, x = x0 + vx * a, y = y0 + vy * tt + 0.5 * g * tt * tt;
    const k = a / life, c = T[k < 0.18 ? 0 : k < 0.4 ? 1 : k < 0.7 ? 2 : 3];
    q.fillStyle = c; q.fillRect(Math.round(x), Math.round(Math.min(y, y0)), 1, 1);
    const tl = k < 0.3 ? 3 : k < 0.6 ? 2 : 0;
    for (let j = 1; j <= tl; j++) { q.fillStyle = T[Math.min(3, (k < 0.18 ? 0 : 1) + j)]; q.fillRect(Math.round(x - Math.sign(vx) * j), Math.round(Math.min(y, y0) - (a < tb ? Math.sign(vy0 + g * tt) * j * 0.4 : 0)), 1, 1); }
  }
};
// the ring it scores in the floor where it spins: short pale scratches round an ellipse, appearing as it turns, then fading
FX_KINDS.ssScore = (q, e, u, dt) => {
  const n = 22, cx = e.follow ? e.follow.x : e.x;
  for (let i = 0; i < n; i++) {
    const born = (i / n) * e.grow;
    if (dt < born) continue;
    const age = (dt - born) / (e.life - born), a0 = (i / n) * TAU + hash2(i, 1, e.seed) * 0.2, a1 = a0 + 0.22;
    if (hash2(i, 3, e.seed) < age * 1.3 - 0.2) continue;
    q.globalAlpha = age < 0.5 ? 0.75 : 0.5;
    for (let s = 0; s <= 3; s++) {
      const a = lerp(a0, a1, s / 3), x = Math.round(cx + Math.cos(a) * e.r), y = Math.round(e.y + Math.sin(a) * e.r * 0.34);
      q.fillStyle = s === 1 && age < 0.3 ? '#d8d0c0' : '#8a8072'; q.fillRect(x, y, 1, 1);
    }
  }
  q.globalAlpha = 1;
};

// set off by the view as its moves play
ART.shellback.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), id = a.id;
  if (id === 'shSnap') {
    const b = a.blows[0];
    if (due('push', b.L - 0.12)) { Fx.dust({ x: av.x + dir * -6, y: av.y, dir: -dir, n: 4, t0: b.L - 0.12 }); }
    if (due('bite', b.L)) { Sfx.play('shSnap', b.L - t); Fx.dust({ x: tv.x - dir * 10, y: tv.y, dir, n: 3, t0: b.L }); }
  }
  if (id === 'shRoll') {
    const b = a.blows[0], T0 = a.t0 + 0.62, Tgo = b.L - 0.42;
    // it tucks: the plates clack shut round it
    if (due('tuck', a.t0 + 0.42)) { Sfx.play('shClack', a.t0 + 0.42 - t); Fx.kind('grit', { x: av.x, y: av.y - 26, w: 26, n: 6, floor0: av.y + 2, t0: a.t0 + 0.42, life: 0.8, seed: 21 }); }
    // rocked back: grit squeezed out under it
    if (due('rock', T0 + 0.1)) { Fx.dust({ x: av.x - dir * 14, y: av.y, dir: -dir, n: 4, t0: T0 + 0.1 }); Sfx.play('shGrind', T0 + 0.1 - t); }
    // the roll: the grind, a spray of sparks under it all the way, dust left behind it
    if (due('go', Tgo)) {
      Sfx.play('shRoll', Tgo - t);
      Fx.kind('shGrind', { follow: av, ox: 0, y: av.y, dir: -dir, n: 26, spread: 0.42, t0: Tgo, life: 0.62, seed: 31 });
      V.lights.push({ x: av.x, y: av.y - 2, r: 22, col: [255, 190, 110], a: 0.14, t0: Tgo, life: 0.42 });
    }
    for (let k = 0; k < 6; k++) { const T = Tgo + 0.04 + k * 0.065; if (due('rd' + k, T)) Fx.kind('shDust', { x: lerp(a.actor.x, V.strikeAt(a).x, smooth(clamp((T - Tgo) / 0.42, 0, 1)) ** 1.6) - dir * 4, y: av.y, dir: -dir, w: 6, n: 3, t0: T, life: 0.7, seed: 40 + k }); }
    // it smashes into him: chips of his guard and its shell, a jolt, and it bounces off
    if (due('ram', b.L)) {
      Sfx.play('shThud', b.L - t); V.shake = { t0: b.L, amp: 4 };
      Fx.kind('shFlake', { x: tv.x - dir * 4, y: tv.y - 20, dir: -dir, n: 9, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 51 });
      Fx.kind('shGrind', { x: tv.x - dir * 2, y: tv.y - 18, dir: -dir, n: 12, spread: 0.04, t0: b.L, life: 0.4, seed: 53 });
      Fx.ring({ x: tv.x - dir * 4, y: tv.y, r0: 4, r1: 22, ry: 0.32, t0: b.L, life: 0.3, tones: ['#d8d0c0', '#8a8072', '#4a443c'] });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 40, col: [255, 220, 170], a: 0.25, t0: b.L, life: 0.12 });
    }
    if (due('land', b.L + 0.5)) { Sfx.play('shStep', b.L + 0.5 - t); Fx.kind('shDust', { x: av.x, y: av.y, dir: -dir, w: 14, n: 5, t0: b.L + 0.5, life: 0.7, seed: 61 }); }
    if (due('home', b.L + 1.3)) { Fx.kind('shDust', { x: av.x, y: av.y, dir: dir, w: 10, n: 3, t0: b.L + 1.3, life: 0.6, seed: 63 }); }
    if (due('open', b.L + 1.6)) Sfx.play('shClack', b.L + 1.6 - t);
  }
  // (more moves, Shellback) Shell Slam: a strain and grit sifting off its bands as it climbs, the clatter at the
  // top, the seam light swelling; the drop shakes the floor and throws shell flakes and dust both ways
  if (id === 'shSlam') {
    const b = a.blows[0], T0 = a.t0;
    if (due('heave', T0 + 0.62)) Sfx.play('shHeave', T0 + 0.62 - t);
    if (due('sift', T0 + 0.9)) Fx.kind('grit', { x: av.x + 4, y: av.y - 34, w: 22, n: 6, floor0: av.y + 2, t0: T0 + 0.9, life: 1.0, seed: 81 });
    if (b && due('top', b.L - 0.62)) {
      Sfx.play('shRattle', b.L - 0.62 - t);
      V.lights.push({ x: av.x, y: av.y - 34, r: 44, col: [60, 240, 190], a: 0.16, t0: b.L - 0.62, life: 0.6, grow: true });
      Fx.kind('grit', { x: av.x + 2, y: av.y - 44, w: 26, n: 8, floor0: av.y + 2, t0: b.L - 0.62, life: 1.0, seed: 83 });
    }
    if (b && due('slam', b.L)) {
      Sfx.play('shSlam', b.L - t); V.shake = { t0: b.L, amp: 5 };
      Fx.kind('shFlake', { x: tv.x - dir * 6, y: tv.y - 18, dir: -dir, n: 10, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 85 });
      Fx.ring({ x: lerp(av.x, tv.x, 0.5), y: tv.y, r0: 6, r1: 34, ry: 0.32, t0: b.L, life: 0.36, tones: ['#d8d0c0', '#8a8072', '#4a443c'] });
      for (const dd of [-1, 1]) Fx.dust({ x: av.x - dir * 22 + dd * 12, y: av.y, dir: dd, n: 6, t0: b.L });
      V.lights.push({ x: av.x - dir * 20, y: av.y - 14, r: 50, col: [70, 245, 200], a: 0.3, t0: b.L, life: 0.18 });
    }
  }
  // (plan 19) Shell Spin: a clack as it lands on its back; a rising whirr and sparks skipping off the floor as it spins
  // up; the ring scored in the floor; a saw's bite on each hit, with sparks and his guard's chips; thrown off on the last
  if (id === 'shSpin') {
    const T0 = a.t0, [b1, b2, b3] = a.blows;
    if (due('tip', T0 + 0.56)) Sfx.play('shHiss', T0 + 0.56 - t);
    if (due('over', T0 + 0.8)) { Sfx.play('shClack', T0 + 0.8 - t); Sfx.play('shStep', T0 + 0.8 - t); V.shake = { t0: T0 + 0.8, amp: 1.5 }; for (const dd of [-1, 1]) Fx.dust({ x: av.x + dd * 14, y: av.y, dir: dd, n: 4, t0: T0 + 0.8 }); }
    if (due('whirr', T0 + 1.0)) {
      Sfx.play('ssWhirr', T0 + 1.0 - t);
      Fx.kind('ssScore', { follow: av, y: av.y + 1, r: 22, grow: 0.5, t0: T0 + 1.0, life: 2.0, seed: 401 });
      V.lights.push({ x: av.x, y: av.y - 6, r: 30, col: [60, 240, 190], a: 0.14, t0: T0 + 1.0, life: 0.9, grow: true });
    }
    // sparks all the way through the spin, heavier as it speeds up
    for (let k = 0; k < 9; k++) { const T = T0 + 1.16 + k * 0.16; if (due('sk' + k, T)) Fx.kind('ssSkip', { follow: av, y: av.y, w: 1.2, spin: dir, n: 8 + 2 * k, spread: 0.16, t0: T, life: 0.6, seed: 410 + k }); }
    const bite = (key, b, big) => {
      if (!b || !due(key, b.L)) return;
      Sfx.play(big ? 'shThud' : 'ssSaw', b.L - t); if (big) Sfx.play('ssSaw', b.L - t);
      V.shake = { t0: b.L, amp: big ? 4 : 1.5 };
      Fx.kind('ssSkip', { x: tv.x - dir * 4, y: tv.y, w: 0.6, spin: -dir, n: big ? 26 : 14, spread: 0.06, t0: b.L, life: 0.6, seed: 430 + key.length * 3 + (big ? 7 : 0) });
      Fx.kind('shFlake', { x: tv.x - dir * 4, y: tv.y - 12, dir: -dir, n: big ? 8 : 4, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 440 + key.length + (big ? 5 : 0) });
      V.lights.push({ x: tv.x - dir * 4, y: tv.y - 10, r: big ? 36 : 24, col: [255, 220, 160], a: big ? 0.3 : 0.2, t0: b.L, life: 0.1 });
      if (big) Fx.ring({ x: tv.x - dir * 4, y: tv.y, r0: 4, r1: 26, ry: 0.32, t0: b.L, life: 0.3, tones: ['#d8d0c0', '#8a8072', '#4a443c'] });
    };
    bite('b1', b1, false); bite('b2', b2, false); bite('b3', b3, true);
    if (b3 && due('flop', b3.L + 0.78)) { Sfx.play('shClack', b3.L + 0.78 - t); Fx.dust({ x: av.x, y: av.y, dir: -dir, n: 3, t0: b3.L + 0.78 }); }
    if (b3 && due('up', b3.L + 1.16)) { Sfx.play('shClack', b3.L + 1.16 - t); Sfx.play('shStep', b3.L + 1.16 - t); for (const dd of [-1, 1]) Fx.dust({ x: av.x + dd * 12, y: av.y, dir: dd, n: 3, t0: b3.L + 1.16 }); }
  }
  if (id === 'shClaw') a.blows.forEach((b, i) => {
    // each rake drags its claws down through him: grit thrown off the floor where the foot comes down
    if (due('cl' + i, b.L)) { Sfx.play('shScrape', b.L - t); Fx.dust({ x: tv.x - dir * 8, y: tv.y, dir: -dir, n: i === 4 ? 5 : 2, t0: b.L + 0.04 }); }
    if (i === 4 && due('cl5', b.L)) V.shake = { t0: b.L, amp: 1.5 };
  });
  if (id === 'shShell') {
    const T1 = a.t0 + 0.7, T2 = a.t0 + 1.32, T3 = a.t0 + 1.5;
    if (due('grip', a.t0 + 0.32)) Sfx.play('shHiss', a.t0 + 0.32 - t);
    if (due('rip', T1)) { Sfx.play('shRattle', T1 - t); V.lights.push({ x: av.x, y: av.y - 22, r: 46, col: [60, 240, 190], a: 0.12, t0: T1, life: 0.8, grow: true }); }
    if (due('grit', T1 + 0.2)) Fx.kind('grit', { x: av.x + 2, y: av.y - 32, w: 34, n: 10, floor0: av.y + 2, t0: T1 + 0.2, life: 1.0, seed: 71 });
    if (due('lock', T3)) {
      Sfx.play('shThud', T3 - t); Sfx.play('shClack', T3 + 0.02 - t); V.shake = { t0: T3, amp: 2.5 };
      V.lights.push({ x: av.x, y: av.y - 22, r: 56, col: [70, 245, 200], a: 0.35, t0: T3, life: 0.25 });
      for (const dd of [-1, 1]) Fx.dust({ x: av.x + dd * 20, y: av.y, dir: dd, n: 5, t0: T3 });
    }
    if (due('chip', T2)) Fx.kind('shFlake', { x: av.x + 6, y: av.y - 26, dir: 1, n: 4, floorY: av.y + 2, t0: T2, life: 0.8, seed: 77 });
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // its short feet: a soft thud and the shell's knock
  shStep(S, t) {
    S.burst(t, { dur: 0.04, f: 700, f1: 200, type: 'lowpass', gain: 0.08, air: 0.1 });
    S.thump(t, { f0: 120, f1: 60, dur: 0.06, gain: 0.13 });
    S.burst(t + 0.008, { dur: 0.025, f: 1800, q: 4, gain: 0.05, air: 0 });
  },
  // the beak clapping shut: a hard click with a hollow knock under it
  shSnap(S, t) {
    S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.24 });
    S.burst(t, { dur: 0.04, f: 1100, q: 3, gain: 0.1 });
    S.tone(t, 0.06, { type: 'square', f0: 700, f1: 300, gain: 0.045, attack: 0.002 });
    S.thump(t, { f0: 190, f1: 88, dur: 0.11, gain: 0.22 });
  },
  // a breathy hiss through the beak
  shHiss(S, t) {
    S.noise(t, 0.3, { filter: 'bandpass', f0: 3200, f1: 2200, q: 1.5, gain: 0.065, attack: 0.04 });
    S.scrape(t, { dur: 0.3, f0: 2800, f1: 2000, q: 2, gain: 0.03, flutter: 70, peak: 0.25 });
  },
  // the plates knocking shut: a run of stone clacks
  shClack(S, t) { for (let i = 0; i < 4; i++) { S.burst(t + i * 0.035, { dur: 0.03, f: 1400 + i * 260, q: 5, gain: 0.14 - i * 0.02 }); S.thump(t + i * 0.035, { f0: 380 - i * 30, f1: 200, dur: 0.045, gain: 0.07 }); } },
  // the long rattle down the bands (Shell Up)
  shRattle(S, t) {
    for (let i = 0; i < 9; i++) { const k = i / 8; S.burst(t + k * 0.6 + (i % 2) * 0.012, { dur: 0.03, f: 1100 + 900 * k, q: 6, gain: 0.1 }); S.thump(t + k * 0.6, { f0: 300 + 120 * k, f1: 170, dur: 0.035, gain: 0.035 }); }
    S.noise(t, 0.7, { filter: 'lowpass', f0: 300, f1: 500, gain: 0.04, attack: 0.2 });
  },
  // rocked back on the stone floor
  shGrind(S, t) { S.scrape(t, { dur: 0.22, f0: 500, f1: 300, q: 2, gain: 0.08, flutter: 30, peak: 0.3 }); },
  // rolling: a rough grinding rumble that rises as it comes
  shRoll(S, t) {
    S.scrape(t, { dur: 0.46, f0: 240, f1: 620, q: 1.4, gain: 0.15, flutter: 14, peak: 0.8 });
    S.noise(t, 0.46, { filter: 'highpass', f0: 2600, f1: 4200, gain: 0.035, attack: 0.15 });
    S.tone(t, 0.46, { type: 'sawtooth', f0: 50, f1: 75, gain: 0.04, attack: 0.1 });
    S.debris(t + 0.1, 3, 0.3, 1500, 3000, 0.02);
  },
  // the ball striking: a deep stone thump
  shThud(S, t) {
    S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.14 });
    S.burst(t, { dur: 0.12, f: 1200, f1: 200, type: 'lowpass', gain: 0.24 });
    S.thump(t, { f0: 140, f1: 45, dur: 0.2, gain: 0.36 });
    S.debris(t + 0.02, 3, 0.12, 1000, 2400, 0.03);
  },
  // (more moves, Shellback) heaving itself up: a creaking strain of stone that climbs
  shHeave(S, t) {
    for (let i = 0; i < 5; i++) S.scrape(t + i * 0.2, { dur: 0.14, f0: 380 + i * 90, f1: 300 + i * 90, q: 3, gain: 0.07 + i * 0.01, flutter: 24, peak: 0.4 });
    S.tone(t, 1.0, { type: 'sawtooth', f0: 48, f1: 70, gain: 0.03, attack: 0.3 });
  },
  // (more moves, Shellback) the shelled front dropped on him: a heavy stone boom and a clatter of bands
  shSlam(S, t) {
    S.burst(t, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.22 });
    S.thump(t, { f0: 110, f1: 30, dur: 0.42, gain: 0.4 });
    S.burst(t, { dur: 0.3, f: 1000, f1: 120, type: 'lowpass', gain: 0.36 });
    for (let i = 0; i < 4; i++) S.burst(t + 0.04 + i * 0.04, { dur: 0.03, f: 1300 + i * 240, q: 5, gain: 0.1 });
    S.debris(t + 0.05, 4, 0.25, 1000, 2400, 0.035);
  },
  // (plan 19, Shell Spin) the spin winding up: a stone whirr that climbs in pitch, grit rattling under it
  ssWhirr(S, t) {
    S.tone(t, 1.0, { type: 'sawtooth', f0: 60, f1: 190, gain: 0.04, attack: 0.3 });
    S.scrape(t, { dur: 1.0, f0: 400, f1: 1400, q: 2, gain: 0.08, flutter: 26, peak: 0.85 });
    S.debris(t + 0.2, 5, 0.8, 1800, 3600, 0.018);
  },
  // the rim biting: a buzz-saw's snarl, sharp at the front
  ssSaw(S, t) {
    S.burst(t, { dur: 0.02, f: 3600, type: 'highpass', gain: 0.18 });
    S.tone(t, 0.16, { type: 'sawtooth', f0: 420, f1: 300, gain: 0.07, attack: 0.002 });
    S.scrape(t, { dur: 0.18, f0: 2400, f1: 1500, q: 3, gain: 0.12, flutter: 90, peak: 0.1 });
    S.thump(t, { f0: 160, f1: 80, dur: 0.08, gain: 0.16 });
  },
  // claws dragged through: a short scrape
  shScrape(S, t) {
    S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.08 });
    S.scrape(t, { dur: 0.1, f0: 2600, f1: 1200, q: 2.5, gain: 0.1, flutter: 70, peak: 0.1 });
  },
});

// its numbers: pale slate, edged in its sea green, heavy and upright like its shell
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.shellback = {
  slant: 0, bold: true, line: '#06100e', drop: '#0f3a32',
  fill: ['#f0fbf8', '#bfe8de', '#7fbfb0', '#3e8a7a', '#163a34'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, the tail drags
// (smoothing pass 2, 2026-12-07, the user: "they could have much smoother animations as whole") the head, jaw and
// the head's turn trail the body too (a move that strikes with them turns that off: lagOff), the tail drags longer
smoothArt(ART.shellback, { lag: { tail: 0.11, hyaw: 0.09, head: 0.06, neck: 0.05, jaw: 0.05 }, hold: { crouch: 1, head: 3, lean: 1, rear: 2 }, damp: 0.5 });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on rolled up: a ball of shell bowling in from off the right, its seams lit, slowing as it comes; it rocks
// back and forth as it stops, then uncurls, the head peeking out last. It falls the way its Shell Spin starts: a blow
// tips it up and over onto its back, it lies there with its legs paddling at the air, slower and slower, and the seams
// go dark.
Object.assign(SH_POSES, {
  lfBall: shP({ curl: 1, neck: -1, hot: 0.8, rollG: 1 }),
  lfBallB: shP({ curl: 1, neck: -1, hot: 0.7, rollG: 1, bx: -3.5 }),
  lfBallF: shP({ curl: 1, neck: -1, hot: 0.55, rollG: 1, bx: 1.5 }),
  lfOpen: shP({ curl: 0.3, neck: -0.75, bx: 0, crouch: 1.6, hot: 0.25, rollG: 1, yaw: 8, tail: 12 }),
  lfPeek: shP({ yaw: 12, neck: 0.55, head: 8, hyaw: -14, crouch: 0.6, tail: -6 }),
  lfJolt: shP({ rear: 12, crouch: 1, neck: -0.3, head: 14, jaw: 0.9, hot: 0.9, tail: -14, yaw: 6 }),
  lfTipA: shP({ flip: 46, fu: 5, rear: 4, crouch: 0.6, neck: -0.5, head: 10, jaw: 0.8, hot: 0.8, tail: 10, yaw: 6 }),
  lfTip: shP({ flip: 124, fu: 8, neck: -0.2, head: 4, jaw: 0.6, hot: 0.75, tail: -12, yaw: 8 }),
  lfOver: shP({ flip: 184, fu: 0, neck: 0.1, head: -6, jaw: 0.7, hot: 0.7, tail: 12, run: 1, pad: 0.2, yaw: 10 }),
  lfPad: shP({ flip: 176, neck: 0.2, head: -10, jaw: 0.6, hot: 0.5, tail: -8, run: 1, pad: 1.6, yaw: 10 }),
  lfPad2: shP({ flip: 181, neck: 0.3, head: -12, jaw: 0.6, hot: 0.25, tail: 6, run: 0.7, pad: 2.6, yaw: 10 }),
  lfStill: shP({ flip: 179, neck: 0.45, head: -16, jaw: 0.65, hot: 0, tail: -6, run: 0, pad: 3, yaw: 10 }),
});
ARRIVE.shellback = {
  len: 1.7,
  keys: [[0, 'lfBall', 0], [0.72, 'lfBall', 0], [0.86, 'lfBallB', 0.14, 'out'], [1.0, 'lfBallF', 0.14], [1.08, 'lfBall', 0.08], [1.34, 'lfOpen', 0.26], [1.52, 'lfPeek', 0.18], [1.7, 'idle', 0.18]],
  // bowled in, slowing steadily (it is rolling against the floor), stopping at 0.72
  at(v, s) { const k = 1 - LIFE.k(s, 0, 0.74); return { dx: LIFE.edge(v, 40) * k * k, dy: s < 0.74 ? -Math.round(2 * Math.abs(Math.sin(s * 22)) * k) : 0 }; },
  cues: [[0.02, () => Sfx.play('shRoll')], [0.72, (V, v, t) => { Sfx.play('shClack'); Fx.dust({ x: v.x - 12, y: v.u.y, dir: 1, n: 5, t0: t }); }],
    [1.2, (V, v, t) => Sfx.play('shRattle')]],
};
FALL.shellback = {
  len: 1.7, lie: 0.6,
  keys: [[0, 'lfJolt', 0], [0.16, 'lfJolt', 0.16], [0.34, 'lfTipA', 0.18, 'in'], [0.5, 'lfTip', 0.16, 'lin'], [0.62, 'lfOver', 0.12, 'in'], [0.98, 'lfPad', 0.36, 'lin'], [1.36, 'lfPad2', 0.38, 'lin'], [1.7, 'lfStill', 0.34, 'out']],
  cues: [[0.62, (V, v, t) => { Sfx.play('shThud'); Fx.dust({ x: v.x - 14, y: v.u.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: v.x + 14, y: v.u.y, dir: -1, n: 5, t0: t }); LIFE.shake(V, t, 1.5, 0.2); }],
    [0.8, () => Sfx.play('shClack')]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) area 1's foes: the shared pen
// The effects renewal for act 1-3's common foes (the Shellback, Rockjaw, Sackhead, Quarry Ox, Millstone Man, Fogfang,
// Mire Stalker, Lantern Moth and Mine Crawler), measured against Sable's (js/foes/sable-fx.js): each move gets a
// wind-up that gathers, a trail as it travels, an impact that flashes, and an after that stays a moment (a mark on the
// floor, debris settling). Each foe draws its own shapes in its own colours, in a block at the end of its own file,
// chained after its actFx; these are only the pen they share. Here because this file loads before the others' (as LIFE
// is in js/tusker.js). Nothing in it touches a blow: hits land when they did, for what they did.
// ?vfx=old in the address leaves the renewal out, to film old against new.
const A1FX = {
  on: !(typeof location !== 'undefined' && /[?&]vfx=old\b/.test(location.search)),
  // see-through only in quarter steps, whole pixels, as every foe's effects are
  al(q, a) { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; },
  px(q, x, y, c, a = 1) { if (a <= 0.12) return; A1FX.al(q, a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; },
  ln(q, x0, y0, x1, y1, c, a = 1, w = 1) {
    if (a <= 0.12) return;
    A1FX.al(q, a); q.fillStyle = c;
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) q.fillRect(Math.round(lerp(x0, x1, i / n)) - o, Math.round(lerp(y0, y1, i / n)) - o, w, w);
    q.globalAlpha = 1;
  },
  // a filled shape, a row at a time
  poly(q, P, c, a = 1) {
    if (a <= 0.12) return;
    let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    A1FX.al(q, a); q.fillStyle = c;
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const X = [];
      for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length]; if ((A[1] <= y) !== (B[1] <= y)) X.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }
      X.sort((m, n) => m - n);
      for (let i = 0; i + 1 < X.length; i += 2) { const l = Math.round(X[i]), r = Math.round(X[i + 1]); q.fillRect(l, y, Math.max(1, r - l), 1); }
    }
    q.globalAlpha = 1;
  },
  // a pointed splinter from x, y along ang (degrees, 90 = down), len long and w wide at its thickest (a third of the way
  // along), lit down one side: T = [outline, shade, face, lit edge]
  shard(q, x, y, ang, len, w, T, a = 1) {
    const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), m = len * 0.34, at = (d, o) => [x + c * d - s * o, y + s * d + c * o], h = w / 2;
    if (T[0]) A1FX.poly(q, [at(-1, 0), at(m, -h - 1), at(len + 1, 0), at(m, h + 1)], T[0], a);
    A1FX.poly(q, [at(0, 0), at(m, -h), at(len, 0), at(m, h)], T[1], a);
    const up = c >= 0 ? -1 : 1;          // (the lit side is the upper one)
    A1FX.poly(q, [at(0, 0), at(m, h * up), at(len, 0)], T[2], a);
    const p0 = at(m, h * up), p1 = at(len * 0.9, 0); A1FX.ln(q, p0[0], p0[1], p1[0], p1[1], T[3], a);
  },
  // a thick arc of a circle (flattened by ry) from a0 to a1 degrees (0 = the way it faces, 90 = down), pointed at both
  // ends, R its outer edge and w its thickness: T = [outer edge, light, deep]. eat 0..1: how far it has broken up
  band(q, x, y, R, w, a0, a1, ry, dir, T, eat = 0, seed = 1, a = 1) {
    const Y = Math.ceil(R * ry) + 1, lo = Math.min(a0, a1), sp = Math.abs(a1 - a0);
    A1FX.al(q, a); if (a <= 0.12) { q.globalAlpha = 1; return; }
    for (let yy = -Y; yy <= Y; yy++) for (let xx = -Math.ceil(R); xx <= Math.ceil(R); xx++) {
      const dy = yy / ry, rad = Math.hypot(xx, dy); if (rad > R || rad < R - w - 1) continue;
      let an = Math.atan2(dy, xx * dir) / D2R - lo; an = ((an % 360) + 360) % 360; if (an > sp) continue;
      const th = sp >= 359 ? w : w * Math.pow(Math.sin(Math.PI * an / sp), 0.6), d = R - rad; if (d > th) continue;
      const hx = Math.round(x) + xx, hy = Math.round(y) + yy;
      if (eat > 0 && hash2(hx >> 1, hy >> 1, seed) < eat * 1.25 - 0.2 + (d / Math.max(1, th)) * 0.25 * eat) continue;
      q.fillStyle = d < 1.2 ? T[0] : d < th * 0.55 ? T[1] : T[2]; q.fillRect(hx, hy, 1, 1);
    }
    q.globalAlpha = 1;
  },
  // where it is drawn now: a view it follows (e.v, with ox, oy) or a fixed point
  at: e => (e.v ? { x: e.v.x + (e.ox || 0), y: e.v.y + (e.oy || 0) } : { x: e.x, y: e.y }),
  // where a blow meets its fighter: on the side it came from, about 20 px up (the party are all one height)
  hit(V, a, b, dir, up = 20, side = 6) { const v = V.of(b.tgt || a.target); return v ? { x: v.x - dir * side, y: v.u.y - up, fx: v.x, fy: v.u.y, v } : null; },
  // a thrown point: from x0, y0 at vx and up (both a second) under g, stopped on the floor at fy (landed: how long it has lain)
  fly(x0, y0, vx, up, g, dt, fy) {
    const tl = (up + Math.sqrt(up * up + 2 * g * Math.max(0, fy - y0))) / g, T = Math.min(dt, tl);
    return { x: x0 + vx * T, y: Math.min(fy, y0 - up * T + 0.5 * g * T * T), landed: dt > tl ? dt - tl : 0 };
  },
  // a faceted chunk of stone (sheet C05), about s across, turned by k (any whole number): T as shard's
  chunk(q, x, y, s, k, T, a = 1) {
    const r = s / 2 + 0.5, t0 = k * 0.7, P = []; for (let i = 0; i < 5; i++) { const an = t0 + i / 5 * TAU; P.push([x + Math.cos(an) * r * (i % 2 ? 0.8 : 1.1), y + Math.sin(an) * r * (i % 2 ? 1 : 0.75)]); }
    A1FX.poly(q, P.map(p => [x + (p[0] - x) * (1 + 1.2 / r), y + (p[1] - y) * (1 + 1.2 / r)]), T[0], a); A1FX.poly(q, P, T[1], a);
    A1FX.poly(q, P.map(p => [x - 0.4 + (p[0] - x) * 0.75, y - 0.6 + (p[1] - y) * 0.6]), T[2], a);
    if (s >= 3) A1FX.ln(q, x - s * 0.3, y - s * 0.35, x + s * 0.15, y - s * 0.4, T[3], a);
  },
  // chunks thrown out of x, y: dt since; e: n, sp (how hard), up, dir (0 both ways), g, fy, size, seed; they lie a while, then go
  debris(q, e, dt, T) {
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, e.seed), side = e.dir ? e.dir * (h(1) < 0.8 ? 1 : -0.5) : (i % 2 ? 1 : -1), fy = e.fy + Math.round((h(6) - 0.4) * 8);
      const p = A1FX.fly(e.x + (h(5) - 0.5) * (e.w || 10), e.y, side * e.sp * (0.25 + h(2)), e.up * (0.5 + 0.7 * h(3)), e.g || 420, dt, fy), lie = (e.lie || 0.5) * (0.6 + 0.8 * h(7));
      if (p.landed > lie) continue;
      A1FX.chunk(q, p.x, p.y - 1, (e.size || 4) * (0.5 + 0.8 * h(4)), p.landed ? i : i + Math.floor(dt * 12), T, p.landed > lie * 0.7 ? 0.5 : 1);
    }
  },
  // a round puff of dust or cloud, eaten away from its rim as k goes 0..1, lit from the upper left: T = [lit, mid, shade]
  puff(q, x, y, r, k, T, seed, a = 1) {
    const R = Math.ceil(r); A1FX.al(q, a); if (a <= 0.12) { q.globalAlpha = 1; return; }
    for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
      const d = Math.hypot(xx, yy * 1.1) / r, hx = Math.round(x + xx), hy = Math.round(y + yy);
      if (d > 1 || hash2(hx >> 1, hy >> 1, seed) < k * 1.25 - 0.25 + d * 0.25 * k) continue;
      q.fillStyle = xx + yy < -r * 0.5 ? T[0] : xx + yy < r * 0.45 ? T[1] : T[2]; q.fillRect(hx, hy, 1, 1);
    }
    q.globalAlpha = 1;
  },
  // a bank of puffs rolling out along the floor from x, y (dir 0: both ways), w far, thinning as it goes (u 0..1)
  bank(q, e, u, T) {
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, e.seed), side = e.dir || (i % 2 ? 1 : -1), go = easeOut(u) * (0.35 + 0.65 * h(1)), r = (e.r || 6) * (0.55 + 0.6 * h(2)) * (0.6 + 0.6 * easeOut(Math.min(1, u * 2)));
      A1FX.puff(q, e.x + side * (4 + e.w * go), e.y - r * 0.7 - u * (e.rise || 5) * h(3), r, clamp((u - 0.08) / (0.55 + 0.35 * h(4)), 0, 1), T, e.seed + i * 7, u < 0.45 ? 1 : 0.75);
    }
  },
  // cracks run out over the floor from x, y (a floor effect): n of them, r long, forking; lit in SEAM while they are hot
  // (SEAM hot to cold), black under. hot: seconds they take to cool. straight 0..1: how little they wander
  cracks(q, e, u, dt, SEAM) {
    const grow = easeOut(clamp(dt / (e.grow || 0.12), 0, 1)), gone = clamp((u - 0.65) / 0.35, 0, 1), heat = clamp(dt / (e.hot || 0.9), 0, 1), seam = SEAM[Math.min(SEAM.length - 1, Math.floor(heat * SEAM.length))], wob = 1 - (e.straight || 0);
    const run = (x, y, an, L, w, s) => {
      for (let d = 0; d < L; d++) {
        if (hash2(d, s, e.seed) < 0.25) an += (hash2(d, s + 1, e.seed) - 0.5) * 1.5 * wob;
        x += Math.cos(an); y += Math.sin(an) * 0.34;
        if (hash2(d, s + 5, e.seed) < gone * 1.3 - (1 - d / L) * 0.3) continue;
        const ww = d < L * 0.45 ? w : 1;
        q.fillStyle = '#060508'; q.fillRect(Math.round(x) - (ww >> 1), Math.round(y), ww, ww > 1 ? 2 : 1);
        if (d < L * (1 - heat * 0.5) && heat < 1) { q.fillStyle = seam; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
        if (w > 1 && d === Math.round(L * 0.4)) run(x, y, an + (hash2(s, 8, e.seed) < 0.5 ? 0.8 : -0.8), L * 0.45, 1, s + 20);
      }
    };
    for (let j = 0; j < e.n; j++) run(e.x, e.y, (e.a0 || 0) + (j / e.n) * TAU + (hash2(j, 1, e.seed) - 0.5) * 0.8 * wob, e.r * (0.6 + 0.5 * hash2(j, 2, e.seed)) * grow, 3, j * 31 + 3);
  },
  // a tooth: wide at the root (x, y), hooked over to a point len away, up or down (dn -1 or 1); T as a shard's
  tooth(q, x, y, dn, len, w, T, a = 1, lean = 0) {
    const tx = x + lean, ty = y + dn * len, mx = x + lean * 0.25, my = y + dn * len * 0.55;
    A1FX.poly(q, [[x - w / 2 - 1, y - dn], [x + w / 2 + 1, y - dn], [mx + w * 0.36 + 1, my], [tx, ty + dn * 1.5], [mx - w * 0.36 - 1, my]], T[0], a);
    A1FX.poly(q, [[x - w / 2, y], [x + w / 2, y], [mx + w * 0.34, my], [tx, ty], [mx - w * 0.34, my]], T[1], a);
    A1FX.poly(q, [[x - w / 2, y], [x + w * 0.15, y], [mx + w * 0.05, my], [tx, ty], [mx - w * 0.34, my]], T[2], a);
    A1FX.ln(q, x - w / 2 + 1, y, mx - w * 0.34 + 1, my, T[3], a);
  },
  // the path a point of its body really took over the last len seconds, from the move's own poses (as the Lantern Moth's
  // lure does it), drawn as one ribbon, thin at the old end: o.pt(pose) is that point from its feet on the screen, facing
  // the party. Call it every frame. (2026-12-12, the user: "no stray trail lines") It draws only in a strike: from o.pre
  // seconds before a blow lands to just after it, and only while the point moves fast on the body itself; what the body
  // travels does not count, so walking in and home leave nothing.
  trail(V, a, t, o) {
    if (a.done) return;
    const b = a.blows.find(q => t > q.L - (o.pre || 0.2) && t < q.L + 0.05); if (!b) return;
    const art = V.artOf(a.actor), K = art.keysOf ? art.keysOf(a, actionKeys(a)) : actionKeys(a), st = a.move.ranged ? a.actor : V.strikeAt(a), td = V.dispTime(a, t), from = Math.max(td - o.len, b.L - (o.pre || 0.2)); let P = [], L = 0, s0 = null;
    for (let j = Math.ceil((td - from) * 90); j >= 0; j--) {
      const p = poseAt(K, art.poses, art.rest, td - j / 90), s = o.pt(p, K, td - j / 90); if (!s) { P = []; L = 0; s0 = null; continue; }
      if (s0) L += Math.hypot(s.x - s0.x, s.y - s0.y); s0 = s; P.push([lerp(a.actor.x, st.x, p.adv || 0) + s.x, lerp(a.actor.y, st.y, p.adv || 0) + s.y]);
    }
    if (P.length < 3 || L / ((P.length - 1) / 90) <= (o.min || 16) / o.len) return;
    // the corners between two keys rounded off, the ends kept where the part really is
    for (let k = 0; k < 4; k++) P = P.map((p, i) => !i || i === P.length - 1 ? p : [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4]);
    for (let k = 0; k < 2; k++) P = P.flatMap((p, i) => i ? [[P[i - 1][0] * 0.25 + p[0] * 0.75, P[i - 1][1] * 0.25 + p[1] * 0.75]].concat(i < P.length - 1 ? [[p[0] * 0.75 + P[i + 1][0] * 0.25, p[1] * 0.75 + P[i + 1][1] * 0.25]] : [p]) : [p]);
    Fx.kind('a1Ribbon', { P, w: o.w, T: o.T, t0: t, life: 1 / 45, seed: Math.floor(t * 30) });
  },
  // afterimages of its own poses (view.js ghostsOf) while one of these moves drives it: M = { move: [from, to], seconds
  // round its first blow }. Only then, so a walk home leaves none.
  ghosts(art, tint, M) {
    art.ghostTint = tint;
    Object.defineProperty(art, 'ghosts', { configurable: true, get() {
      const F = typeof View !== 'undefined' && View.F, A = F && F.act, w = A1FX.on && A && M[A.id]; if (!w || !A.blows[0]) return false;
      const s = F.t - A.blows[0].L; return s > w[0] && s < w[1];
    } });
  },
  // a light on the stage that swells through a wind-up, or flashes at a hit
  glow(V, o) { V.lights.push(Object.assign({ a: 0.25, life: 0.16 }, o)); },
};

// the ribbon of a trail: T = [edge (the outer side), light, deep], broken up toward the old end
FX_KINDS.a1Ribbon = (q, e) => {
  // five strands side by side along the path, the outer one brightest, each worn away at its own place, over a thin veil
  const P = e.P, n = P.length, W = e.w;
  for (let s = 5; s >= 0; s--) for (let i = 1; i < n; i++) {
    const k = i / (n - 1), A = P[i - 1], B = P[i], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy); if (d < 0.5) continue;
    const nx = -dy / d, ny = dx / d, veil = s === 5, off = veil ? 0 : (s / 4 - 0.5) * W * Math.pow(k, 0.6), r = veil ? Math.max(1, Math.round(W * Math.pow(k, 0.8))) : s === 0 && k > 0.5 ? 2 : 1;
    if (!veil && hash2(i >> 2, s, e.seed) > 0.25 + k * 0.9) continue;
    A1FX.al(q, veil ? 0.25 * k : 0.5 + 0.5 * k); q.fillStyle = e.T[veil ? 2 : s === 0 || (s === 2 && k > 0.8) ? 0 : s < 3 ? 1 : 2];
    for (let j = 0; j < d; j++) { const x = Math.round(lerp(A[0], B[0], j / d) + nx * off), y = Math.round(lerp(A[1], B[1], j / d) + ny * off); if (veil && ((x + (y >> 1)) & 1 || y & 1)) continue; q.fillRect(x - (r >> 1), y - (r >> 1), r, r); }
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Shellback's renewal
// Its one accent is the sea green in its seams, so every move gathers that light and spends it: motes run into the
// seams on the wind-up; the bite is a hooked beak of light snapping shut; the claws leave three gouges; a crash throws
// up the floor in plates like its own shell, over cracks that stay lit green a while; the ball leaves curved bands of
// speed behind it; the spin is a toothed disc; and Shell Up locks with six plates snapping home. The old effects stay
// under these.
{
  const V4 = ['#0b3a31', '#1f8a72', '#3ee0b8', '#b8ffe8'], ST = SH_STONE, X = A1FX, PLATE = [ST[0], ST[2], ST[3], ST[5]], DUST = ['#b8ad9c', '#8a8072', '#5e564c'], HOT = ['#f0fff8', V4[3], V4[2], V4[1], V4[0]];
  // motes drawn in along curling paths, each a short comet, and a core that swells where they meet
  FX_KINDS.a1sbGather = (q, e, u) => {
    const c = X.at(e);
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, e.seed), late = h(1) * 0.45, k = (u - late) / (1 - late); if (k <= 0 || k >= 1) continue;
      const tw = h(3) < 0.5 ? 1 : -1, P = kk => { const r = e.r * (1 - easeIn(kk)), an = h(2) * TAU + kk * 2.4 * tw; return [c.x + Math.cos(an) * r, c.y + Math.sin(an) * r * 0.75]; };
      const p = P(k), b = P(Math.max(0, k - 0.1)), d = P(Math.max(0, k - 0.2));
      X.ln(q, d[0], d[1], b[0], b[1], V4[1], 0.75); X.ln(q, b[0], b[1], p[0], p[1], V4[2], 1); X.ln(q, p[0], p[1], p[0], p[1], V4[3], 1, 2);
    }
    if (u > 0.4) { const s = 1 + 3 * smooth((u - 0.4) / 0.6); X.shard(q, c.x - s * 2, c.y, 0, s * 4, s, [null, V4[2], V4[2], V4[3]]); X.shard(q, c.x, c.y - s * 1.6, 90, s * 3.2, s, [null, V4[2], V4[3], '#ffffff']); }
  };
  // the bite: the beak in light, a long hook above and a short one below, shut in the first tenth; a white snap between them
  FX_KINDS.a1sbBite = (q, e, u, dt) => {
    const shut = easeIn(clamp(dt / 0.05, 0, 1)), k = clamp((u - 0.3) / 0.7, 0, 1), d = e.dir, gap = 9 * (1 - shut);
    const hook = (s, L, H) => {
      const y = e.y + s * (gap + 1), B = e.x - d * L * 0.6;
      X.poly(q, [[B - d * 2, y + s * H], [B + d * L * 0.5, y + s * (H + 2)], [B + d * L, y + s * H * 0.5], [B + d * (L + 1), y - s * 3], [B + d * (L - 5), y + s * 2], [B + d * L * 0.4, y + s * H * 0.45]], ST[1], 1 - k);
      X.poly(q, [[B, y + s * H], [B + d * L * 0.5, y + s * (H + 1)], [B + d * (L - 1), y + s * H * 0.5], [B + d * L, y - s * 2], [B + d * (L - 4), y + s * 3], [B + d * L * 0.4, y + s * H * 0.6]], u < 0.22 ? V4[3] : V4[2], 1 - k);
    };
    hook(-1, 20, 9); hook(1, 15, 6);
    if (dt > 0.04 && dt < 0.16) { const L = 18 * (1 - (dt - 0.04) / 0.14); for (const an of [0, 180, 62, 242, -58, 122]) X.shard(q, e.x, e.y, an, an % 180 ? L * 0.7 : L, 4, [null, V4[3], '#ffffff', '#ffffff']); }
    if (dt > 0.04) X.debris(q, { x: e.x, y: e.y, n: 6, sp: 90, up: 90, dir: d, fy: e.fy, size: 3, seed: e.seed, lie: 0.15 }, dt - 0.04, PLATE);
  };
  // the claws: three curved gouges torn down through him, thick in the middle, white then green then slate
  FX_KINDS.a1sbRake = (q, e, u) => {
    const head = easeOut(u / 0.22), eat = clamp((u - 0.35) / 0.65, 0, 1), T = u < 0.2 ? ['#ffffff', '#ffffff', V4[3]] : u < 0.5 ? ['#ffffff', V4[3], V4[2]] : [V4[3], V4[2], V4[1]];
    for (let c = 0; c < 3; c++) X.band(q, e.x - e.dir * (26 - c * 6), e.y + (e.fl ? 6 : -6) + c * 3, 30, e.w - (c === 1 ? 0 : 1), e.fl ? 52 - 104 * head : -52, e.fl ? 52 : -52 + 104 * head, 0.85, e.dir, T, eat, e.seed + c);
  };
  // a crash: the floor thrown up in plates round it, each a splinter of slate lit green at its foot, then rubble and dust
  FX_KINDS.a1sbBreak = (q, e, u, dt) => {
    const rise = dt < 0.07 ? easeOut(dt / 0.07) : dt < 0.22 ? 1 : 1 - easeIn((dt - 0.22) / 0.26);
    X.bank(q, { x: e.x, y: e.y, n: e.n * 2 + 4, w: e.r * 2.1, r: 4 + e.r * 0.07, seed: e.seed + 9 }, u, DUST);
    if (rise > 0) for (let i = 0; i < e.n; i++) {
      const f = e.n > 1 ? i / (e.n - 1) - 0.5 : 0, h = hash2(i, 1, e.seed), L = e.r * (0.65 + 0.6 * h) * (1.2 - Math.abs(f)) * rise; if (L < 2) continue;
      const x = e.x + f * e.r * 1.3; X.shard(q, x, e.y + 1 + Math.abs(f) * -3, -90 + f * 95 + (h - 0.5) * 14, L, 5 + e.r * 0.14, PLATE);
      if (dt < 0.2) X.shard(q, x, e.y - 1, -90 + f * 95, L * 0.4, 3, [null, V4[2], V4[2], dt < 0.08 ? '#ffffff' : V4[3]]);
    }
    X.debris(q, { x: e.x, y: e.y - 4, n: e.n, sp: 60 + e.r * 2, up: 110 + e.r * 1.6, fy: e.fy || e.y + 2, size: 4.5, seed: e.seed + 3, lie: 0.5 }, dt, PLATE);
  };
  // the shove of it: two bands of light bowed the way it was going, opening fast and breaking up
  FX_KINDS.a1sbShock = (q, e, u) => {
    for (let r = 0; r < 2; r++) { const k = clamp(u * 1.25 - r * 0.2, 0, 1); if (k <= 0) continue;
      X.band(q, e.x - (e.flat ? 0 : e.dir * e.r * 0.5), e.y, e.r * (0.5 + 0.8 * easeOut(k)), (7 - r * 2) * (1 - k * 0.6), e.flat ? 0 : -62, e.flat ? 360 : 62, e.flat ? 0.34 : 1.05, e.dir, k < 0.2 ? ['#ffffff', V4[3], V4[3]] : k < 0.55 ? [V4[3], V4[2], V4[1]] : [V4[2], V4[1], V4[0]], clamp((k - 0.4) / 0.6, 0, 1), e.seed + r); }
  };
  FX_KINDS.a1sbCrack = (q, e, u, dt) => X.cracks(q, e, u, dt, HOT);          // what it leaves in the floor
  FX_FLOOR.add('a1sbCrack');
  // the ball's speed: curved bands left standing where its back edge was, thinning behind it
  FX_KINDS.a1sbRoll = (q, e, u) => X.band(q, e.x, e.y, 19, 5 * (1 - u), 122, 238, 0.95, e.dir, u < 0.3 ? [V4[3], V4[2], V4[1]] : [V4[2], V4[1], V4[0]], clamp((u - 0.25) / 0.75, 0, 1), e.seed);
  // the spin: a disc of teeth turning at shin height round it, faster and brighter as it winds up
  FX_KINDS.a1sbSaw = (q, e, u, dt) => {
    const c = X.at(e), on = Math.min(1, u * 3, (1 - u) * 8), n = 9, turn = dt * (6 + 10 * Math.min(1, u * 1.6));
    X.band(q, c.x, c.y, 27, 3, 0, 360, 0.3, 1, [V4[2], V4[1], V4[1]], 1 - on * 0.75, Math.floor(dt * 20));
    for (let i = 0; i < n; i++) { const an = turn * e.dir + i / n * TAU, cs = Math.cos(an), sn = Math.sin(an), x = c.x + cs * 26, y = c.y + sn * 8; X.shard(q, x, y, Math.atan2(cs * 0.3 * e.dir, -sn * e.dir) / D2R + 180, 11 * on, 4, [ST[0], V4[1], sn > 0 ? V4[3] : V4[2], '#ffffff'], sn > 0 ? 1 : 0.5); }
  };
  // Shell Up's lock: six plates of light stood off from it, then snapped home
  FX_KINDS.a1sbPlates = (q, e, u) => {
    const c = X.at(e), out = u < 0.5 ? easeOut(u / 0.5) : 1 - easeIn((u - 0.5) / 0.12), k = clamp((u - 0.6) / 0.4, 0, 1);
    for (let p = 0; p < 6; p++) { const a0 = -170 + p * 27; X.band(q, c.x, c.y + 14, 34 + 14 * out, 5, a0, a0 + 23, 0.9, 1, u > 0.58 && u < 0.72 ? ['#ffffff', '#ffffff', V4[3]] : ['#ffffff', V4[2], V4[1]], k, e.seed + p); }
  };
  X.ghosts(ART.shellback, '#1f8a72', { shRoll: [-0.42, 0.02], shSnap: [-0.12, 0.02], shBounce: [-0.2, 1.6] });

  const ax0 = ART.shellback.actFx;
  ART.shellback.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const G = [60, 240, 190], sd = 100 + ((a.t0 * 10) | 0);
    const gather = (k, T, life, ox, oy, r, n) => { if (due('43g' + k, T)) { Fx.kind('a1sbGather', { v: av, ox: dir * ox, oy, r, n, t0: T, life, seed: sd + n }); X.glow(V, { follow: av, r: r + 20, col: G, a: 0.26, t0: T, life, grow: true }); } };
    const crash = (k, T, x, y, r, n, life) => { if (due('43c' + k, T)) {
      Fx.kind('a1sbCrack', { x, y: y + 1, r: r * 1.5, n: n + 2, t0: T, life, hot: 1.1, seed: sd + r }); Fx.kind('a1sbBreak', { x, y: y + 2, r, n, t0: T, life: 0.95, seed: sd + r + 1 });
      X.glow(V, { x, y: y - 10, r: r * 2 + 24, col: [150, 255, 220], a: 0.36, t0: T }); } };
    const shock = (k, T, x, y, r, flat) => { if (due('43w' + k, T)) Fx.kind('a1sbShock', { x, y, r, flat, dir, t0: T, life: flat ? 0.4 : 0.32, seed: sd + 5 }); };
    const back = (k, T) => { if (due('43b' + k, T)) Fx.kind('a1sbRoll', { x: av.x - dir * 2, y: av.y - 15, dir, t0: T, life: 0.24, seed: sd + k }); };
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'shSnap') {
        gather('s', L - 0.36, 0.34, 26, -15, 15, 9);
        if (due('43b', L - 0.03)) { Fx.kind('a1sbBite', { x: c.x + dir * 2, y: c.y, dir, fy: c.fy + 2, t0: L - 0.03, life: 0.3, seed: sd }); X.glow(V, { x: c.x, y: c.y, r: 36, col: G, a: 0.34, t0: L }); }
      }
      if (id === 'shClaw') {
        if (i === 0) gather('c', L - 0.44, 0.4, 20, -28, 16, 9);
        if (i === 2) gather('d', L - 0.42, 0.38, 20, -32, 16, 9);
        if (due('43r' + i, L - 0.03)) { Fx.kind('a1sbRake', { x: c.x + dir * 4, y: c.y, w: i === 4 ? 6 : 4, fl: i % 2, dir, t0: L - 0.03, life: i === 4 ? 0.42 : 0.3, seed: sd + i * 5 }); X.glow(V, { x: c.x, y: c.y, r: i === 4 ? 40 : 26, col: G, a: i === 4 ? 0.34 : 0.2, t0: L, life: 0.1 }); }
        if (i === 4) crash('l', L + 0.02, c.fx - dir * 8, c.fy, 9, 3, 1.5);
      }
      if (id === 'shRoll') {
        gather('t', a.t0 + 0.2, 0.75, 0, -15, 28, 16);
        for (let k = 0; k < 9; k++) back(k, L - 0.36 + k * 0.04);
        shock('r', L, c.x, c.y, 24); crash('r', L, c.fx - dir * 6, c.fy, 15, 5, 1.8);
      }
      if (id === 'shSlam') {
        gather('u', L - 1.3, 1.24, 14, -44, 32, 20);
        crash('m', L, c.fx - dir * 10, c.fy, 26, 8, 2.3); shock('m', L, c.fx - dir * 10, c.fy + 1, 46, true);
      }
      if (id === 'shSpin') {
        if (i === 0 && due('43sw', a.t0 + 1.0)) { Fx.kind('a1sbSaw', { v: av, oy: -6, dir, t0: a.t0 + 1.0, life: (a.blows[2] || b).L - a.t0 - 0.9, seed: sd }); X.glow(V, { follow: av, r: 48, col: G, a: 0.22, t0: a.t0 + 1.0, life: 0.9, grow: true }); }
        if (i === 2) { shock('s', L, c.x, c.fy - 10, 22); crash('s', L, c.fx - dir * 6, c.fy, 12, 4, 1.4); } else if (due('43q' + i, L)) Fx.kind('a1sbRake', { x: c.x + dir * 4, y: c.fy - 8, w: 4, fl: i, dir, t0: L, life: 0.24, seed: sd + i });
      }
      if (id === 'shBounce') {
        if (i === 0) gather('o', a.t0 + 0.2, 0.75, 0, -15, 28, 16);
        if (i === 2) gather('p', L - 0.62, 0.5, 0, -16, 24, 12);
        crash('o' + i, L, c.fx - dir * 6, c.fy, i === 2 ? 24 : 9, i === 2 ? 8 : 3, i === 2 ? 2.2 : 1.1);
        if (i === 2) shock('o', L, c.fx, c.fy + 1, 42, true);
      }
    });
    if (id === 'shShell') {
      gather('h', a.t0 + 0.68, 0.84, 0, -20, 38, 24);
      if (due('43k', a.t0 + 1.2)) Fx.kind('a1sbPlates', { v: av, oy: -22, t0: a.t0 + 1.2, life: 0.6, seed: sd });
    }
  };
}
