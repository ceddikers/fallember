'use strict';
// (plan 25 section 3.3) The dragon, area 2's last boss: his body. Look C, the tall one, picked by the user 2026-12-12 from
// their own picture (docs/look/art-round2/dragon-concepts/). He isn't sculpted like the other foes: he is redrawn over that
// picture. tools/mkdragon.py makes his paint (each part as clean flat shapes) and his lines (every plate, crack, wing bone
// and claw, traced as a path); this file bends both over a skeleton and inks the lines last, one clean pixel wide, so he
// stays sharp however he turns. DR.fine: 1 draws him at half the party's pixel (twice as fine), 0 at their own.
//
// Places are in the picture's own pixels (x right, so away from the party; y down; the floor at DR.floor). He faces left.
// Standing at rest (every channel 0, wk 1) the parts fall back exactly where they were in the picture.
//
// Pose channels (DR_BASE), angles in degrees:
//   adv bk fl tilt     the view's
//   x y hov            the hips carried along the floor (+ back), sunk (+) or lifted (-); the whole body off the floor (hov)
//   lean arch          the trunk turned about the hips (+ rears up), and the chest lifted on top of that
//   nA nB nC           the neck's lower, middle and upper part, each turned (+ forward and down, - back)
//   look               the head's own pitch (+ nose down); the head keeps its level when the neck moves under it
//   jaw                the mouth, opened past how it hangs in the picture (degrees; -8 shut)
//   tA tC tS           the tail lifted, its end curled up, and swung (the sway; its waves are its own)
//   arm fore           the near wing's arm and forearm turned (+ down and back); armF foreF: the far wing's, added
//   fold spread        0..1 the fingers closed onto the arm; thrown wide
//   wk wt              how far up the wing stands: 1 as in the picture, 0 edge on, below 0 beaten down under him; wt: its
//                      tips, which trail it (both wings; wF adds to the far one's)
//   flap               0..1 the wings beating on their own clock
//   fnx fny ffx ffy hnx hny hfx hfy   each foot moved from where it stands (near fore, far fore, near hind, far hind)
//   gr                 1 the feet stand on the floor; 0 they hang from him
//   up                 0..1 only the forefeet hang (he rears)
//   run gait           the view's: striding
//   heat glow climb    his fire: how hot he runs (1 as in the picture), and the fire going up his neck (glow 0..1 how
//                      bright, climb 0 in the chest to 1 in the mouth)
//   breath beat fly    the view's clocks
const DR = { fine: 1, S: 0.28, floor: 638, ax: 205, beat: 0.62, stride: 34 };
const DR_BASE = { adv: 0, bk: 0, jy: 0, fl: 0, tilt: 0, x: 0, y: 0, hov: 0, lean: 0, arch: 0, nA: 0, nB: 0, nC: 0, look: 0, jaw: 0, tA: 0, tC: 0, tS: 0,
  arm: 0, fore: 0, armF: 0, foreF: 0, fold: 0, spread: 0, wk: 1, wt: 1, wF: 0, flap: 0, fnx: 0, fny: 0, ffx: 0, ffy: 0, hnx: 0, hny: 0, hfx: 0, hfy: 0,
  gr: 1, up: 0, run: 0, gait: 0, heat: 1, glow: 0, climb: 0, breath: 0.5, beat: 0, fly: 0, eye: 1 };
const drPose = o => Object.assign({}, DR_BASE, o);

// ---------------------------------------------------------------- his parts, unpacked once
const drV = (x, y) => ({ x, y });
// the skeleton as it lies in the picture
const DR_REST = {
  trunk: [[290, 450], [240, 438], [188, 424], [130, 408]],          // hips to chest
  neck: [[112, 402], [86, 362], [72, 314], [76, 268], [94, 226], [110, 186], [117, 150], [110, 112]],
  tail: [[290, 450], [336, 477], [382, 510], [426, 550], [466, 582], [512, 600], [558, 603], [606, 600], [660, 630]],
  foreN: [[130, 404], [140, 486], [108, 570], [98, 616], [56, 632]], foreF: [[84, 424], [94, 492], [68, 566], [60, 608], [22, 628]],
  hindN: [[296, 462], [302, 532], [362, 556], [358, 614], [326, 632]], hindF: [[256, 478], [228, 534], [288, 562], [270, 612], [236, 626]],
  wing: { sh: [165, 368], el: [287, 284], wr: [294, 72], f1: [[462, 18], [664, 76]], f2: [[465, 145], [558, 212], [654, 400], [645, 530]], f3: [[380, 190], [424, 300], [436, 482]], tr: [270, 456] },
};
const DRGS = []; let DRG = null;
function drReady() {
  const v = DR.fine ? 1 : 0; if (DRGS[v]) return (DRG = DRGS[v]); DRG = DRGS[v] = {};
  const X = DRAGON_TEX[v], hex = s => { const o = []; for (let i = 0; i < s.length; i += 6) o.push([0, 2, 4].map(k => parseInt(s.substr(i + k, 2), 16))); return o; }, rgb = hex(X.pal), n = rgb.length;
  // the colours at every heat (0..2 in 33 steps): the fire's own ones cool to dull red and dark, or run up to white gold
  const ramp = [[40, 16, 26], [92, 26, 30], [150, 42, 28], [206, 72, 26], [240, 118, 36], [255, 172, 66], [255, 220, 128], [255, 246, 208]];
  const onRamp = v => { const q = clamp(v, 0, 1) * 7, i = Math.min(6, Math.floor(q)), f = q - i; return ramp[i].map((c, k) => c + (ramp[i + 1][k] - c) * f); };
  const heats = (list, burns) => [1, 0.6].map(sh => {
    const m = list.length, T = new Uint32Array(33 * m);
    for (let h = 0; h < 33; h++) for (let i = 0; i < m; i++) {
      let c = list[i]; const H = h / 16;
      if (burns(i)) { const l = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 215, t = onRamp(H < 1 ? l * (0.3 + 0.7 * H) : Math.min(Math.max(l, 0.86), l + (H - 1) * 0.2)), k = H < 1 ? 1 - H * H : Math.min(0.8, (H - 1) * 1.4); c = c.map((v, j) => v + (t[j] - v) * k); }
      else if (H > 1.2) { const k = (H - 1.2) * 0.16; c = [c[0] + (190 - c[0]) * k, c[1] + (80 - c[1]) * k, c[2] + (40 - c[2]) * k]; }
      if (sh < 1) c = [c[0] * sh + 8, c[1] * sh + 4, c[2] * sh + 12];
      T[h * m + i] = packRGB(Math.round(c[0]), Math.round(c[1]), Math.round(c[2]));
    }
    return T;
  });
  DRG.D = v + 1; DRG.lut = heats(rgb, i => i >= X.F0); const hot = hex(DRAGON_HOT); DRG.hot = heats(hot, i => DRAGON_HOTF[i]); DRG.nh = hot.length;
  DRG.n = n; DRG.K = X.K; DRG.buf = new Uint32Array(PR.SW * PR.SH * 4 + 8); DRG.was = new Uint32Array(DRG.buf.length); DRG.mix = new Uint32Array(DRG.buf.length);
  for (const k of ['body', 'head', 'jaw', 'wing', 'foreN', 'foreF', 'hindN', 'hindF', 'sword1', 'sword2']) {
    const P = X[k], s = atob(P.d), px = new Uint8Array(P.w * P.h); let o = 0;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c < 128) px[o++] = c; else { px.fill(s.charCodeAt(++i), o, o + c - 128); o += c - 128; } }
    DRG[k] = { x: P.x, y: P.y, w: P.w, h: P.h, px };
  }
  // each part's mesh: squares over it wherever there is something to draw, every corner tied to the bones near it
  const R = DR_REST, W = R.wing, seg = (name, pts) => pts.slice(1).map((q, i) => ({ c: name, i, a: drV(...pts[i]), b: drV(...q) }));
  const bonesOf = {
    body: [...seg('trunk', R.trunk), ...seg('neck', R.neck), ...seg('tail', R.tail)],
    foreN: seg('foreN', R.foreN), foreF: seg('foreF', R.foreF), hindN: seg('hindN', R.hindN), hindF: seg('hindF', R.hindF),
    wing: [...seg('arm', [W.sh, W.el, W.wr]), ...seg('f1', [W.wr, ...W.f1]), ...seg('f2', [W.wr, ...W.f2]), ...seg('f3', [W.wr, ...W.f3]), { c: 'tr', i: 0, a: drV(...W.sh), b: drV(...W.tr) }],
  };
  DRG.bones = bonesOf;
  const CELL = v ? { body: 9, wing: 10 } : { body: 5, wing: 6 };
  for (const k of ['body', 'wing', 'foreN', 'foreF', 'hindN', 'hindF', 'head', 'jaw', 'sword1', 'sword2']) {
    const T = DRG[k], B = bonesOf[k], c = CELL[k] || (B ? (v ? 6 : 4) : 64), nx = Math.ceil(T.w / c), ny = Math.ceil(T.h / c), at = new Map(), V = [], Q = [];
    const tie = (x, y) => {          // (the bones near a place, and how much each holds it; s: how far up the neck it is)
      let w = null, s = 0;
      if (B) {
        const d = B.map(b => { const ex = b.b.x - b.a.x, ey = b.b.y - b.a.y, q = clamp(((x - b.a.x) * ex + (y - b.a.y) * ey) / (ex * ex + ey * ey), 0, 1); return { b, q, d: Math.hypot(x - b.a.x - ex * q, y - b.a.y - ey * q) }; });
        const near = [...d].sort((p, q) => p.d - q.d), m = near[0].d, pw = k === 'wing' ? 2.6 : 3.2; let sum = 0;
        w = near.slice(0, 5).map(q => { const a = Math.pow((m + 9) / (q.d + 9), pw * 2); return [B.indexOf(q.b), a]; }).filter(q => q[1] > 0.01);
        sum = w.reduce((a, q) => a + q[1], 0); w.forEach(q => (q[1] /= sum));
        if (k === 'body') { const nk = near.find(q => q.b.c !== 'tail'); s = nk.b.c === 'neck' && near[0].b.c !== 'tail' ? (nk.b.i + nk.q) / 7 : -0.2 - 0.15 * (near[0].b.c === 'tail' ? 3 + near[0].b.i : 3 - near[0].b.i - near[0].q); }
      }
      return { x, y, w, s };
    };
    const vert = (i, j) => {
      const id = j * (nx + 1) + i; if (at.has(id)) return at.get(id);
      const u = Math.min(i * c, T.w), v = Math.min(j * c, T.h);
      V.push(Object.assign(tie((T.x + u) / DRG.K, (T.y + v) / DRG.K), { u, v })); at.set(id, V.length - 1); return V.length - 1;
    };
    // its lines, tied to the same bones. Those too short to show at this size are left out
    T.L = [];
    for (const [part, kind, len, q, c] of DRAGON_LINES) {
      if (part !== k || len * DRG.K < (kind ? 2.6 : 3.2)) continue;
      const P = [], st = kind === 1 ? 3 : 2; for (let i = 0; i < q.length; i += st) P.push(Object.assign(tie(q[i], q[i + 1]), { c: st === 3 ? q[i + 2] : 0 }));
      T.L.push({ kind, f: (v ? [0.7, 0.5] : [0.74, 0.56])[len > 26 ? 1 : 0], c: c ? PK(c) : 0, P });
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      let any = false;
      for (let y = j * c; y < Math.min(T.h, j * c + c) && !any; y++) for (let x = i * c; x < Math.min(T.w, i * c + c); x++) if (T.px[y * T.w + x]) { any = true; break; }
      if (any) Q.push([vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)]);
    }
    T.V = V; T.Q = Q; T.X = new Float32Array(V.length); T.Y = new Float32Array(V.length); T.H = new Float32Array(V.length);
  }
  return DRG;
}

// ---------------------------------------------------------------- the skeleton, posed
const drRot = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; };
// a chain of bones from where its first joint is put, each turned by its own amount (radians, from the picture)
function drChain(pts, at, turn) {
  const out = []; let p = at;
  for (let i = 0; i < pts.length - 1; i++) { const r = turn[i], e = drRot({ x: pts[i + 1][0] - pts[i][0], y: pts[i + 1][1] - pts[i][1] }, r); out.push({ a: drV(...pts[i]), p, r }); p = { x: p.x + e.x, y: p.y + e.y }; }
  out.end = p; return out;
}
const drOn = (F, x, y) => { const q = drRot({ x: x - F.a.x, y: y - F.a.y }, F.r); return { x: F.p.x + q.x, y: F.p.y + q.y }; };
const drAng = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function drJoints(p) {
  const D = D2R, t = p.beat || 0, gr = clamp(p.gr, 0, 1), R = DR_REST, gait = p.gait || 0, run = p.run || 0;
  const ph = t * DR.beat + (p.fly || 0), amp = clamp(p.flap, 0, 1), br = (p.breath - 0.5) * 2;
  // the beat: down fast and hard, up slower; the body rides up on the downstroke
  const wave = c => { const q = ((c % 1) + 1) % 1; return q < 0.4 ? Math.cos(q / 0.4 * Math.PI) : -Math.cos((q - 0.4) / 0.6 * Math.PI); };
  const bob = -10 * amp * wave(ph - 0.2) * (1 - gr * 0.7), step = Math.abs(Math.sin(gait * Math.PI)) * 5 * run;
  const hip = { x: 290 + p.x, y: 450 + p.y - p.hov + bob - step - br * 1.2 * gr };
  const la = (p.lean + (p.tilt || 0)) * D, ar = p.arch * D, sw = Math.sin(gait * Math.PI) * 2 * D * run;
  const trunk = drChain(R.trunk, hip, [la * 0.8, la + ar * 0.5, la + ar + br * 0.7 * D + sw]);
  const L = trunk[2], nb = drOn(L, ...R.neck[0]);
  // the neck: turned against its root, each part spread over its bones; a small wave of breathing runs up it
  const nk = [p.nA * 0.5, p.nA, p.nA + p.nB * 0.5, p.nA + p.nB, p.nA + p.nB + p.nC * 0.4, p.nA + p.nB + p.nC * 0.8, p.nA + p.nB + p.nC];
  const neck = drChain(R.neck, nb, nk.map((a, i) => L.r * (0.75 - i * 0.08) - a * D + (br * 0.9 - 0.4 * i * br * 0.3) * D - sw * 1.2 * (i / 6)));
  const hr = neck[6].r * 0.22 + L.r * 0.12 - p.look * D, head = { a: drV(108, 108), p: drOn(neck[6], 108, 108), r: hr };
  const jaw = { a: drV(84, 106), p: drOn(head, 84, 106), r: hr - p.jaw * D };
  const wv = i => Math.sin(t * 1.15 - i * 0.62) * (0.6 + i * 0.5) * D + Math.sin(gait * Math.PI - i * 0.7) * (1 + i) * D * run * 0.8 + Math.sin(ph * TAU - i * 0.55) * (1 + i * 0.7) * D * amp;
  const tail = drChain(R.tail, { x: hip.x, y: hip.y }, R.tail.slice(1).map((_, i) => la * 0.35 - p.tA * D * (0.55 + 0.45 * Math.min(1, i / 3)) - p.tC * D * Math.max(0, i - 2) * 0.2 + p.tS * D * i * 0.16 + wv(i) * (1 - 0.35 * gr)));
  // (it lies along the floor, never through it)
  for (let i = 1; i < tail.length; i++) { const e = i < tail.length - 1 ? tail[i + 1].p : tail.end; if (e.y > DR.floor - 7) { const a = tail[i], len = Math.hypot(e.x - a.p.x, e.y - a.p.y), q = R.tail[i], n = R.tail[i + 1], want = Math.asin(clamp((DR.floor - 7 - a.p.y) / len, -1, 1)), now = Math.atan2(e.y - a.p.y, e.x - a.p.x); const fix = want - now; for (let k = i; k < tail.length; k++) { tail[k].r += fix; if (k > i) { const pr = tail[k - 1], d = drRot({ x: R.tail[k][0] - R.tail[k - 1][0], y: R.tail[k][1] - R.tail[k - 1][1] }, pr.r); tail[k].p = { x: pr.p.x + d.x, y: pr.p.y + d.y }; } } const l = tail[tail.length - 1], d = drRot({ x: R.tail[8][0] - R.tail[7][0], y: R.tail[8][1] - R.tail[7][1] }, l.r); tail.end = { x: l.p.x + d.x, y: l.p.y + d.y }; } }
  // the legs: the root rides on the body; the foot stands on the floor, hangs, or goes where it is sent; the two long
  // bones between are solved for it, bending the way they do in the picture
  const leg = (name, fr, fx, fy, hang, gp) => {
    const q = R[name], A = drOn(fr, ...q[0]), st = drV(q[3][0], q[3][1]), g = ((gait * 0.5 + gp) % 1 + 1) % 1;
    let F = { x: st.x + fx, y: st.y + fy }, roll = 0;
    if (run) { const K = 60 * run; if (g < 0.5) F.x += K * (4 * g - 1); else { const s = (g - 0.5) * 2; F.x += K * (1 - 2 * smooth(s)); F.y -= 26 * run * Math.sin(s * Math.PI); roll = -0.5 * run * Math.sin(s * Math.PI); } }
    const h = drOn(fr, st.x + (name[0] === 'f' ? 26 : 34), st.y - 34), k = clamp(hang, 0, 1);
    F = { x: lerp(F.x, h.x + fx * k, k), y: lerp(F.y, h.y + fy * k, k) };
    const lift = clamp((st.y - F.y) / 60, 0, 1), mr = lerp(roll, (name[0] === 'f' ? -0.5 : -0.35) + fr.r * 0.6, Math.max(k, lift * 0.6));          // (the shank over the foot)
    const m = drRot({ x: q[3][0] - q[2][0], y: q[3][1] - q[2][1] }, mr * 0.7), Wp = { x: F.x - m.x, y: F.y - m.y };
    const L1 = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), L2 = Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]);
    const d = clamp(Math.hypot(Wp.x - A.x, Wp.y - A.y), Math.abs(L1 - L2) + 2, L1 + L2 - 0.5), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const cr = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]), sgn = cr > 0 ? -1 : 1, f = Math.atan2(Wp.y - A.y, Wp.x - A.x);
    const J = { x: A.x + Math.cos(f + sgn * al) * L1, y: A.y + Math.sin(f + sgn * al) * L1 }, E = { x: A.x + Math.cos(f) * d, y: A.y + Math.sin(f) * d };
    const r0 = drAng(A, J) - drAng(drV(...q[0]), drV(...q[1])), r1 = drAng(J, E) - drAng(drV(...q[1]), drV(...q[2])), AN = { x: E.x + m.x, y: E.y + m.y };
    const pr = Math.atan2(Math.sin(r1), Math.cos(r1)) * 0 + lerp(roll * 1.3, 0.75 + fr.r * 0.5, Math.max(k, 0));
    return [{ a: drV(...q[0]), p: A, r: r0 }, { a: drV(...q[1]), p: J, r: r1 }, { a: drV(...q[2]), p: E, r: mr * 0.7 }, { a: drV(...q[3]), p: AN, r: -pr * 0.6 }];
  };
  const fh = Math.max(1 - gr, p.up), hh = 1 - gr, T0 = trunk[0];
  const legs = { foreN: leg('foreN', L, p.fnx, p.fny, fh, 0), foreF: leg('foreF', L, p.ffx, p.ffy, fh, 0.5), hindN: leg('hindN', T0, p.hnx, p.hny, hh, 0.25), hindF: leg('hindF', T0, p.hfx, p.hfy, hh, 0.75) };
  // the wings: an arm, a forearm, three fingers; folding turns the fingers down onto the arm. How high they stand is wk
  // (it is the wing turning about his own length, seen from the side): the tips trail the shoulder, so it bends as it beats
  const mk = farW => {
    const W = R.wing, o = farW ? { x: 10, y: -12 } : { x: 0, y: 0 }, sh = drOn(L, W.sh[0] + o.x, W.sh[1] + o.y), fo = clamp(p.fold + (farW ? 0.2 * (1 - p.spread) : 0), 0, 1), sp = p.spread;
    const a0 = L.r * 0.8 + (p.arm + (farW ? p.armF - 24 * (1 - sp) : 0) + 16 * fo) * D, a1 = a0 + (p.fore + (farW ? p.foreF + 12 * (1 - sp) : 0) - 22 * fo) * D;
    const arm = drChain([W.sh, W.el, W.wr], sh, [a0, a1]), wr = arm.end, b = a1 + 22 * fo * D;
    const f1 = drChain([W.wr, ...W.f1], wr, [b + (50 * fo - 9 * sp) * D, b + (44 * fo - 13 * sp) * D]);
    const f2 = drChain([W.wr, ...W.f2], wr, [0, 0, 0, 0].map((_, i) => b + (13 * fo - 5 * sp - i * (3 * fo + 1.5 * sp)) * D));
    const f3 = drChain([W.wr, ...W.f3], wr, [0, 0, 0].map((_, i) => b + (-16 * fo - 1 * sp - i * (3 * fo + 2 * sp)) * D));
    const tr = { a: drV(...W.sh), p: sh, r: L.r * 0.8 + (a0 - L.r * 0.8) * 0.45 - 6 * fo * D };
    const lo = farW ? 1 - 0.24 * (1 - sp) : 1; let k = (p.wk + (farW ? p.wF : 0)) * lo, kt = (p.wt + (farW ? p.wF : 0)) * lo; const c = ph - (farW ? 0.04 : 0);
    if (amp) { k = lerp(k, 0.16 + 0.86 * wave(c), amp); kt = lerp(kt, 0.1 + 0.95 * wave(c - 0.13), amp); }
    return { sh, F: [...arm, ...f1, ...f2, ...f3, tr], k, kt, far: farW, arm };
  };
  return { hip, trunk, neck, tail, head, jaw, legs, wingN: mk(false), wingF: mk(true), L, br };
}
// a place on the wing, with its rise
function drLift(W, q) {
  const dx = q.x - W.sh.x, dy = q.y - W.sh.y, r = clamp(Math.hypot(dx, dy) / 460, 0, 1.1), k = lerp(W.k, W.kt, r * r);
  const y = W.sh.y + dy * k;
  return { x: q.x + (1 - k) * dy * 0.1 - (1 - Math.abs(k)) * dx * 0.06, y: y > DR.floor - 30 ? DR.floor - 30 + 24 * (1 - Math.exp((DR.floor - 30 - y) / 60)) : y };          // (a tip that reaches the floor drags along it)
}

// ---------------------------------------------------------------- drawing him
// Each part: its paint laid down, what is behind it darkened along its edge, then its lines.
const DRB = { x0: 0, y0: 0, w: 0, h: 0, ax: 0, ay: 0, bx: 0, by: 0 };
function drTri(T, a, b, c, sh) {
  const { X, Y, H, V, px, w: tw, h: th } = T, x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c], den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (Math.abs(den) < 0.02) return;
  const A = V[a], B = V[b], C = V[c], W = DRB.w, buf = DRG.buf, n = DRG.n, lut = DRG.lut[sh];
  const ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(DRB.h - 1, Math.floor(Math.max(y0, y1, y2) + 0.5)), i1 = 1 / den, e = 0.0005;
  const l1x = (y2 - y0) * i1, l1y = -(x2 - x0) * i1, l2x = -(y1 - y0) * i1, l2y = (x1 - x0) * i1;
  const ux = (B.u - A.u) * l1x + (C.u - A.u) * l2x, vx = (B.v - A.v) * l1x + (C.v - A.v) * l2x, hx = (H[b] - H[a]) * l1x + (H[c] - H[a]) * l2x;
  const xa = Math.max(0, Math.floor(Math.min(x0, x1, x2))), xb = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
  for (let y = ya; y <= yb; y++) {
    const dy = y - y0; let l1 = (xa - x0) * l1x + dy * l1y, l2 = (xa - x0) * l2x + dy * l2y, o = y * W + xa;
    let u = A.u + (B.u - A.u) * l1 + (C.u - A.u) * l2, v = A.v + (B.v - A.v) * l1 + (C.v - A.v) * l2, h = H[a] + (H[b] - H[a]) * l1 + (H[c] - H[a]) * l2;
    let on = false;
    for (let x = xa; x <= xb; x++, o++, l1 += l1x, l2 += l2x, u += ux, v += vx, h += hx) {
      if (l1 < -e || l2 < -e || l1 + l2 > 1 + e) { if (on) break; continue; }
      on = true;
      const iu = u < 0 ? 0 : u >= tw ? tw - 1 : u | 0, iv = v < 0 ? 0 : v >= th ? th - 1 : v | 0, q = px[iv * tw + iu];
      if (q) buf[o] = lut[(h <= 0 ? 0 : h >= 2 ? 32 : (h * 16 + 0.5) | 0) * n + q];
    }
  }
}
function drPart(T, place, sh, edge) {
  const K = DR.S * DRG.D, { buf } = DRG, W = DRB.w; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < T.V.length; i++) { const q = place(T.V[i]), x = T.X[i] = (q.x - DR.ax) * K - DRB.x0, y = T.Y[i] = (q.y - DR.floor) * K - DRB.y0; T.H[i] = q.h; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(1, Math.floor(x0) - 1); y0 = Math.max(1, Math.floor(y0) - 1); x1 = Math.min(W - 2, Math.ceil(x1) + 1); y1 = Math.min(DRB.h - 2, Math.ceil(y1) + 1);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, cut = edge && bw > 0 && bh > 0, was = DRG.was, mix = DRG.mix;
  if (cut) for (let y = 0; y < bh; y++) { const o = (y0 + y) * W + x0; was.set(buf.subarray(o, o + bw), y * bw); buf.fill(0, o, o + bw); }          // (a part in front of another: drawn apart first, then laid over with a dark edge round it)
  for (const [a, b, c, d] of T.Q) { drTri(T, a, b, c, sh); drTri(T, a, c, d, sh); }
  const hot = DRG.hot[sh], nh = DRG.nh;
  for (const l of T.L) {
    let px, py, ph, pc;
    for (let i = 0; i < l.P.length; i++) {
      const q = place(l.P[i]), x = Math.floor((q.x - DR.ax) * K - DRB.x0), y = Math.floor((q.y - DR.floor) * K - DRB.y0), h = clamp(Math.round(q.h * 16), 0, 32), c = l.P[i].c;
      if (i) {
        const n = Math.max(Math.abs(x - px), Math.abs(y - py), 1);
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const f = j / n, X = Math.round(px + (x - px) * f), Y = Math.round(py + (y - py) * f); if (X < 1 || Y < 1 || X >= W - 1 || Y >= DRB.h - 1) continue;
          const o = Y * W + X, u = buf[o];
          if (l.kind === 0) { if (u) { const k = l.f, r = (u & 255) * k, g = (u >>> 8 & 255) * k, b = (u >>> 16 & 255) * k; buf[o] = r > 75 * 1 && (u & 255) > 150 ? packRGB(r | 0, g * 0.84 | 0, b | 0) : packRGB(r + 2 | 0, g | 0, b + 4 | 0); } }
          else buf[o] = l.kind === 2 ? l.c : hot[(f < 0.5 ? ph : h) * nh + (f < 0.5 ? pc : c)];
        }
      }
      px = x; py = y; ph = h; pc = c;
    }
  }
  if (!cut) return;
  // (read from him alone, written to one side: a neighbour is always this part's own. Never past its box, where it is the others)
  for (let y = 0, i = 0; y < bh; y++) for (let x = 0, o = (y0 + y) * W + x0; x < bw; x++, o++, i++) {
    const c = buf[o], u = was[i]; if (c || !u) { mix[i] = c; continue; }
    mix[i] = (x && buf[o - 1]) || (x < bw - 1 && buf[o + 1]) || (y && buf[o - W]) || (y < bh - 1 && buf[o + W]) ? packRGB((u & 255) * 0.34 | 0, (u >>> 8 & 255) * 0.3 | 0, (u >>> 16 & 255) * 0.4 | 0) : u;
  }
  for (let y = 0; y < bh; y++) buf.set(mix.subarray(y * bw, y * bw + bw), (y0 + y) * W + x0);
}
const drSkin = (F, v) => {
  let x = 0, y = 0; const w = v.w;
  for (let i = 0; i < w.length; i++) { const b = F[w[i][0]], k = w[i][1]; if (b.cs === undefined) { b.cs = Math.cos(b.r); b.sn = Math.sin(b.r); } const dx = v.x - b.a.x, dy = v.y - b.a.y; x += (b.p.x + dx * b.cs - dy * b.sn) * k; y += (b.p.y + dx * b.sn + dy * b.cs) * k; }
  return { x, y };
};
function drDraw(p, st) {
  const G = drReady(), J = drJoints(p), S = DR.S, toS = q => ({ x: (q.x - DR.ax) * S, y: (q.y - DR.floor) * S });
  // the box: round everything he has this frame
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const see = (q, m = 0) => { const s = toS(q); x0 = Math.min(x0, s.x - m); x1 = Math.max(x1, s.x + m); y0 = Math.min(y0, s.y - m); y1 = Math.max(y1, s.y + m); };
  for (const F of [...J.neck, ...J.tail, ...J.trunk, ...Object.values(J.legs).flat()]) see(F.p, 26);
  see(J.tail.end, 10); see(drOn(J.head, 0, 100), 14); see(drOn(J.head, 222, 72), 6); see(drOn(J.jaw, 4, 118), 6); see({ x: J.hip.x, y: DR.floor }, 3);
  for (const W of [J.wingN, J.wingF]) for (const [i, e] of [[0, [165, 368]], [1, [250, 90]], [1, [310, 26]], [3, [462, 10]], [3, [668, 82]], [5, [558, 212]], [7, [645, 532]], [10, [436, 484]], [9, [424, 300]], [11, [270, 460]]]) see(drLift(W, drOn(W.F[i] || W.F[0], ...e)), 10);
  x0 = Math.max(Math.floor(x0), Math.floor(x1) - PR.SW + 2); y0 = Math.max(Math.floor(y0), -PR.SH + 12);
  prBegin(x0, y0, Math.min(Math.ceil(x1) + 1, x0 + PR.SW - 1), Math.min(Math.ceil(y1) + 1, y0 + PR.SH - 1)); prPart();
  const Z = G.D; DRB.x0 = PR.ox * Z; DRB.y0 = PR.oy * Z; DRB.w = PR.w * Z; DRB.h = PR.h * Z; G.buf.fill(0, 0, DRB.w * DRB.h);
  st.glow = []; st.fx = [];
  // his fire: the picture's own light, the breath's slow rise and fall, and the fire on its way up the neck
  const ht = p.heat + J.br * 0.07, gl = p.glow, cl = p.climb * 1.15, heatAt = s => ht + gl * 1.05 * Math.exp(-Math.pow((s - cl) / 0.2, 2)) + gl * 0.35 * (s < cl && s > -0.15 ? 1 : 0);
  const bodyF = [...J.trunk.slice(0, 3), ...J.neck, ...J.tail], bulge = (J.br * 0.5 + gl * 0.9 * Math.exp(-Math.pow((cl - 0.05) / 0.3, 2))) * 0.045;
  const wing = W => drPart(G.wing, v => { const q = drLift(W, drSkin(W.F, v)); q.h = clamp(ht, 0.5, 1.5) + (W.far ? -0.15 : 0); return q; }, W.far ? 1 : 0, !W.far);
  const limb = (k, h) => drPart(G[k], v => { const q = drSkin(J.legs[k], v); q.h = ht + h; return q; }, 0, true);
  const rigid = (k, F, h) => drPart(G[k], v => { const q = drOn(F, v.x, v.y); q.h = h(v); return q; }, 0, true);
  wing(J.wingF); limb('hindF', -0.12); limb('foreF', -0.12);
  drPart(G.body, v => {
    const k = Math.exp(-((v.x - 96) ** 2 + (v.y - 392) ** 2) / 5200) * bulge, q = drSkin(bodyF, { x: v.x, y: v.y, w: v.w });
    if (k > 0.002) { const c = drOn(J.L, 120, 392); q.x += (q.x - c.x) * k * 1.6; q.y += (q.y - c.y) * k; }
    q.h = heatAt(v.s); return q;
  }, 0, true);
  limb('hindN', 0);
  rigid('jaw', J.jaw, v => heatAt(1) - 0.1); rigid('head', J.head, v => (v.y > 92 || v.x > 80 ? heatAt(1) : 1)); drMouth(J, p, heatAt(1));
  rigid('sword2', J.trunk[0], () => 1); limb('foreN', 0); rigid('sword1', J.L, () => 1); wing(J.wingN);
  // the line round all of him
  const { buf } = G, W2 = DRB.w, H2 = DRB.h, INK = packRGB(16, 8, 18), ed = [];
  for (let y = 0, o = 0; y < H2; y++) for (let x = 0; x < W2; x++, o++) if (!buf[o] && ((x && buf[o - 1]) || (x < W2 - 1 && buf[o + 1]) || (y && buf[o - W2]) || (y < H2 - 1 && buf[o + W2]))) ed.push(o);
  for (const o of ed) buf[o] = INK;
  // the light he gives off: the eye, the mouth, the chest
  const gp = (q, r, a, c) => { const s = toS(q); st.glow.push({ x: s.x, y: s.y, r, a, c }); }, hm = heatAt(1);
  if (p.eye > 0.1) gp(drOn(J.head, 67, 85), 4, 0.3 * p.eye, '#ff8a3a');
  gp(drOn(J.head, 50, 100), 7 + 9 * Math.max(0, hm - 1), clamp(0.16 * hm + 0.16 * (hm - 1), 0, 0.45), '#ff7a2a');
  gp(drOn(J.L, 78, 392), 26, clamp(0.1 * heatAt(0.02), 0, 0.2), '#ff7a2a');
  if (gl > 0.05) { const i = clamp(Math.floor(cl * 7), 0, 6); gp(J.neck[i].p, 18, 0.14 * gl, '#ff8a2a'); }
  if (Z === 1) {
    const { col, id, SW } = PR; for (let y = 0; y < PR.h; y++) { col.set(buf.subarray(y * W2, y * W2 + W2), y * SW); for (let x = 0; x < W2; x++) id[y * SW + x] = buf[y * W2 + x] ? PR.cur : 0; }
    st.sc = 1; return sprKeep(st, false, p.tint, p.rim || '#ffb070');
  }
  return drKeep(st, p.rim || '#ffb070');
}
// kept at half the party's pixel: the same four pictures side by side as sprKeep makes (him, his shadow, his lit left and
// right edges). st.sc says how big one of its pixels is
function drKeep(st, rim) {
  const { buf } = DRG, W = DRB.w, H = DRB.h, w4 = W * 4;
  if (!DRG.sheet || DRG.sheet.width < w4 || DRG.sheet.height < H) { DRG.sheet = new ImageData(Math.max(w4, DRG.sheet ? DRG.sheet.width : 0), Math.max(H, DRG.sheet ? DRG.sheet.height : 0)); DRG.s32 = new Uint32Array(DRG.sheet.data.buffer); }
  const out = DRG.s32, ST = DRG.sheet.width, rc = packRGB(...hexRGB(rim));
  for (let y = 0; y < H; y++) for (let x = 0, o = y * W, d = y * ST; x < W; x++, o++, d++) {
    const c = buf[o], up = c && (!y || !buf[o - W]);
    out[d] = c; out[d + W] = c ? SIL : 0; out[d + W * 2] = c && (!x || !buf[o - 1] || (up && x < W / 2)) ? rc : 0; out[d + W * 3] = c && (x === W - 1 || !buf[o + 1] || (up && x >= W / 2)) ? rc : 0;
  }
  if (!st.c) { st.c = document.createElement('canvas'); st.g = st.c.getContext('2d'); }
  if (st.c.width < w4 || st.c.height < H) { st.c.width = Math.max(st.c.width, w4 + 40); st.c.height = Math.max(st.c.height, H + 10); }
  st.g.clearRect(0, 0, st.c.width, st.c.height); st.g.putImageData(DRG.sheet, 0, 0, 0, 0, w4, H);
  st.w = W; st.h = H; st.ox = DRB.x0 / 2; st.oy = DRB.y0 / 2; st.sc = 0.5; st.drawn = (st.drawn || 0) + 1; return st;
}
// the inside of his mouth once it opens: the fire sits deep in the throat and dims toward the lips, its front edge
// hollowed back between the jaws. Almost shut, the picture's own fire shows instead
function drMouth(J, p, h) {
  if (p.jaw < 5) return;
  const S2 = DR.S * DRG.D, P = q => [(q.x - DR.ax) * S2 - DRB.x0, (q.y - DR.floor) * S2 - DRB.y0], a = P(drOn(J.head, 82, 103)), u = P(drOn(J.head, 33, 97)), l = P(drOn(J.jaw, 31, 105)), cv = 0.5;
  const pts = [a, P(drOn(J.head, 70, 100)), P(drOn(J.head, 56, 97)), P(drOn(J.head, 45, 98.5)), u];
  for (const f of [0.2, 0.4, 0.6, 0.8]) { const m = [lerp(u[0], l[0], f), lerp(u[1], l[1], f)], k = cv * Math.sin(f * Math.PI); pts.push([lerp(m[0], a[0], k), lerp(m[1], a[1], k)]); }
  pts.push(l, P(drOn(J.jaw, 46, 106.5)), P(drOn(J.jaw, 62, 107)), P(drOn(J.jaw, 76, 106)));
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), t = p.beat || 0, R = Math.hypot(u[0] - a[0], u[1] - a[1]) || 1, ax = Math.atan2((u[1] + l[1]) / 2 - a[1], (u[0] + l[0]) / 2 - a[0]);
  const C = [[58, 14, 26], [112, 28, 28], [186, 56, 26], [240, 112, 34], [255, 178, 70], [255, 232, 160]].map(c => packRGB(...c));
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(DRB.h - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(DRB.w - 1, Math.max(...xs)); x++) {
    let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > y) !== (pts[j][1] > y) && x < (pts[j][0] - pts[i][0]) * (y - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c;
    if (!c) continue;
    const d = Math.hypot(x - a[0], y - a[1]) / R, th = Math.atan2(y - a[1], x - a[0]) - ax, lick = Math.sin(th * 9 + t * 7) * 0.5 + Math.sin(d * 11 - t * 13 + th * 4) * 0.5;
    const v = 0.92 + (clamp(h, 0.2, 1.8) - 1) * 0.3 - d * 0.83 - Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) * 0.3 + lick * 0.11;
    DRG.buf[y * DRB.w + x] = C[v > 0.86 ? 5 : v > 0.68 ? 4 : v > 0.48 ? 3 : v > 0.28 ? 2 : v > 0.1 ? 1 : 0];
  }
}
// a place on him as he stands on the stage (art px from where he stands)
const drAt = (p, pick) => { const J = drJoints(p), q = pick(J); return { x: (q.x - DR.ax) * DR.S, y: (q.y - DR.floor) * DR.S }; };
const drMuzzle = J => drOn(J.head, 10, 98), drSkull = J => drOn(J.head, 80, 90), drClaw = J => drOn(J.legs.foreN[3], 50, 636);

// ---------------------------------------------------------------- his poses
const DR_POSES = {
  idle: drPose({}), home: drPose({}),
  down: drPose({ y: 112, lean: 2, nA: 64, nB: 44, nC: -18, look: -4, jaw: 4, arm: 26, fore: 10, fold: 0.6, wk: 0.42, wt: 0.2, hnx: 46, hfx: 30, fnx: -70, ffx: -80, tA: -6, heat: 0.35, eye: 0 }),
};
ART.dragon = {
  rest: 'idle', facing: 'left', floats: false, poses: DR_POSES, mass: 4, stride: DR.stride, noSwing: true,
  hitY: 62, hitX: 14, front: 34, wide: 100, tall: 150, tagUp: 156, face: { x: -38, y: -150, size: 40 },
  draw: drDraw,
  edge: p => [drAt(p, J => J.legs.foreN[1].p), drAt(p, drClaw)], shoulder: p => drAt(p, J => drOn(J.L, 130, 404)), beatAt: p => p.beat * DR.beat + (p.fly || 0),
  hurt: h => (h.down ? { y: 30, lean: -5, nA: 26, nB: 20, look: 14, jaw: 16, tA: 12, arm: -8, wk: 1.04, wt: 1.1 }
    : { x: 8, y: 6, lean: 5, arch: 4, nA: -16, nB: -14, nC: -10, look: -16, jaw: 24, tA: 10, tC: 24, arm: -10, spread: 0.5, wk: 1.06, wt: 1.12, heat: 1.15 }),
  // Standing by (a loop of about 18 s): he breathes slowly and the fire in his chest rises and falls with it; the neck
  // sways like something heavy; he looks down his nose at them. Now and then the wings lift half open and settle; the tail
  // tip taps the floor twice, like a cat's; he sniffs, and a little fire runs up his throat and out between his teeth
  idle(p, t, id, c) {
    const q = t + id * 2.1, cyc = q % 18, B = (a, b, i = 0.5, o = 0.7) => castBump(cyc, a, b, i, o);
    p.breath = 0.5 + 0.5 * Math.sin(q * 1.15); p.heat += 0.06 * Math.sin(q * 1.15);
    const sway = Math.sin(q * 0.42), low = B(3.2, 6.4, 0.9, 1), lift = B(9, 10.3, 0.5, 0.8), snuff = B(13.2, 15, 0.4, 0.8);
    p.nA += 3 * sway + 16 * low; p.nB += 2.4 * Math.sin(q * 0.42 - 0.7) + 14 * low - 6 * snuff; p.nC += 3 * Math.sin(q * 0.42 - 1.3) + 5 * low; p.look += 3 * Math.sin(q * 0.5 - 1) + 9 * low - 5 * snuff;
    p.wk += 0.02 * Math.sin(q * 1.15 - 0.4); p.wt += 0.035 * Math.sin(q * 1.15 - 0.9); p.arm += 1.2 * Math.sin(q * 0.6);
    p.arm -= 9 * lift; p.spread += 0.9 * lift; p.lean += 2 * lift; p.wt += 0.1 * lift - 0.2 * B(10.4, 10.7, 0.15, 0.5); p.y += 3 * B(10.4, 10.7, 0.15, 0.5);
    p.glow += 0.55 * snuff; p.climb += clamp((cyc - 13.1) / 1.3, 0, 1); p.jaw += 9 * B(14.4, 14.9, 0.2, 0.5);
    p.tC += 10 * Math.sin(q * 0.7) + 26 * (B(7.4, 7.5, 0.16, 0.14) + B(7.95, 8.05, 0.16, 0.14));
    if (c && c.aimed) { p.nA += 14; p.nB += 16; p.look += 12; p.jaw += 8; p.heat += 0.15; p.arm -= 6; p.spread += 0.4; }
  },
};
smoothArt(ART.dragon, { hold: { hov: 1.5, lean: 1 }, damp: 0.5, lag: { nC: 0.07, look: 0.08, tA: 0.12, tC: 0.15, tS: 0.12, spread: 0.07, wt: 0.1, fold: 0.05 } });
