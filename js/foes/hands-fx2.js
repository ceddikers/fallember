'use strict';
// THE GIANT'S HANDS, the rest of the fight: the poses of the other ten moves, how the two hands work together, being lifted, being inside the
// fist, and the left hand's fall. (rules and moves: hands-moves.js; bodies: hands.js; the first four moves: hands-fx.js)

// ---------------------------------------------------------------- poses (places on the stage, with the one they are after at 232, 288)
// Sweep: the hand on its edge, fingers laid along the floor one over the other
const HND_EDGE = (x, o) => Object.assign({ m: [x + 168, 214], w: [x + 262, 176], rot: -24, f0: [x + 18, 232, 170], f1: [x, 258, 174], f2: [x + 6, 282, 178], f3: [x + 34, 304, 182], t: [x + 96, 150, 220], eye: 1.2 }, o);
hndPose('R', 'hdFlat', HND_EDGE(404, {})); hndPose('R', 'hdSwBack', HND_EDGE(470, { lit: 0.6, eye: 1.5, rot: -30 }));
hndPose('R', 'hdSwA', HND_EDGE(206, { lit: 0.8, eye: 1.5 })); hndPose('R', 'hdSwB', HND_EDGE(206, { lit: 0.8, eye: 1.5 })); hndPose('R', 'hdSwC', HND_EDGE(206, { lit: 0.9, eye: 1.5 })); hndPose('R', 'hdSwD', HND_EDGE(176, { lit: 0.4, rot: -8 }));
// Pinch: one finger and the thumb, the rest folded away
const HND_PIN = (x, y, gap, o) => Object.assign({ m: [x + 98, y - 124], w: [x + 206, y - 178], rot: -6, f0: [x - gap, y - (gap > 20 ? 32 : 0), 66], f1: [x + 62, y - 92, 24], f2: [x + 84, y - 104, 24], f3: [x + 108, y - 112, 24], t: [x + gap, y - (gap > 20 ? 26 : 2), 122], eye: 1.3 }, o);
hndPose('R', 'hdPiUp', HND_PIN(372, 236, 40, {})); hndPose('R', 'hdPiOver', HND_PIN(232, 266, 46, { lit: 0.3, eye: 1.5 })); hndPose('R', 'hdPiShut', HND_PIN(232, 272, 10, { lit: 0.6, eye: 1.5 }));
hndPose('R', 'hdPiHigh', HND_PIN(250, 136, 9, { lit: 0.9, eye: 1.7, rot: 8, ay: -60 })); hndPose('R', 'hdPiDown', HND_PIN(232, 278, 14, { lit: 1, eye: 1.6, ay: -80 }));
// Knuckle Walk: up on two fingers
hndPose('R', 'hdWalk', { m: [440, 112], w: [548, 72], rot: -4, f0: [402, 292, 96], f1: [366, 272, 98], f2: [438, 166, 30], f3: [460, 156, 30], t: [472, 180, 100], eye: 1.2 });
// Cover
hndPose('R', 'hdCover', { m: [520, 128], w: [632, 190], rot: 46, fan: 1, f0: [338, 138, 176], f1: [330, 66, 190], f2: [366, 8, 206], f3: [424, -18, 226], t: [402, 232, 168], eye: 1.2, lit: 0.2 });
hndPose('L', 'hlCover', { m: [428, 84], w: [476, -20], rot: 6, fan: 0.9, f0: [304, 206, 112], f1: [346, 232, 102], f2: [394, 236, 94], f3: [446, 170, 90], t: [320, 150, 136], eye: 1.2, lit: 0.2 });
// up and out of sight, while it is all round them
hndPose('R', 'hdAway', { m: [470, -250], w: [560, -330], f0: [400, -120, 110], f1: [380, -110, 100], f2: [410, -110, 95], f3: [450, -120, 90], t: [480, -100, 100], eye: 1 });
// Clap: the right with its fingers up, the left hanging with its fingers down
const HND_UP = (x, o) => Object.assign({ m: [x + 46, 210], w: [x + 150, 190], rot: 58, f0: [x + 2, 88, 264], f1: [x + 18, 62, 266], f2: [x + 38, 60, 270], f3: [x + 62, 78, 274], t: [x + 6, 236, 190], eye: 1.4, lit: 0.6 }, o);
hndPose('R', 'hdClOpen', HND_UP(244, {})); hndPose('R', 'hdClWide', HND_UP(244, { lit: 1, eye: 1.7, rot: 64 })); hndPose('R', 'hdClShut', HND_UP(244, { lit: 1, rot: 54 }));
hndPose('L', 'hlClap', { m: [196, 96], w: [150, -30], rot: -34, f0: [212, 276, 84], f1: [200, 290, 88], f2: [184, 286, 92], f3: [172, 170, 90], t: [226, 200, 78], eye: 1.4, lit: 0.6 });
// Cat's Cradle: the left above, the right below, palms toward each other
hndPose('L', 'hlCrA', { m: [404, 18], rot: -6, fan: 0.6, f0: [276, 96, 126], f1: [318, 122, 108], f2: [362, 132, 96], f3: [384, 90, 0], t: [304, 58, 160], lit: 0.5, eye: 1.3 });
hndPose('L', 'hlCrB', { m: [420, -8], rot: 8, fan: 0.4, f0: [304, 52, 140], f1: [342, 76, 118], f2: [380, 86, 104], f3: [396, 60, 0], t: [330, 22, 170], lit: 0.9, eye: 1.5 });
hndPose('L', 'hlCrC', { m: [436, -34], rot: 18, fan: 0.2, f0: [330, 10, 160], f1: [362, 34, 130], f2: [396, 46, 110], f3: [406, 30, 0], t: [350, -10, 180], lit: 1, eye: 1.7 });
hndPose('R', 'hdCrA', { m: [566, 204], w: [662, 186], rot: -2, fan: 0.6, f0: [420, 322, 160], f1: [388, 286, 168], f2: [402, 250, 176], f3: [442, 226, 182], t: [486, 344, 150], lit: 0.4, eye: 1.3 });
// The Pointing
const HND_PT = (x, y, o) => Object.assign({ m: [x + 118, y - 62], w: [x + 176, y - 118], rot: -8, f0: [x, y, 124], f1: [x + 78, y + 8, 340], f2: [x + 96, y + 16, 340], f3: [x + 90, y, 0], t: [x + 56, y + 2, 20] }, o);
hndPose('L', 'hlPtUp', HND_PT(316, 52, { lit: 0.2, eye: 1.2 })); hndPose('L', 'hlPt', HND_PT(300, 106, { lit: 0.6, eye: 1.5 })); hndPose('L', 'hlPtB', HND_PT(308, 96, { lit: 1, eye: 1.6 }));
hndPose('L', 'hlPtGo', HND_PT(278, 138, { lit: 1, eye: 1.8 })); hndPose('L', 'hlPtLift', HND_PT(292, 70, { lit: 0.8, eye: 1.5, rot: 10 }));
// Written Rain
hndPose('L', 'hlPull', { m: [440, -2], rot: 16, fan: 0.6, f0: [330, 40, 196], f1: [356, 92, 330], f2: [376, 104, 330], f3: [380, 74, 0], t: [344, 40, 190], w: [480, -46], lit: 0.8, eye: 1.5 });
hndPose('L', 'hlDrag', { m: [378, 44], rot: -16, fan: 0.6, f0: [222, 108, 148], f1: [262, 132, 140], f2: [300, 146, 128], f3: [346, 110, 0], t: [264, 84, 160], w: [440, -14], lit: 1, eye: 1.6 });
// the left hand's fall: hit, shut, and drawn back up through the hole
hndPose('L', 'hlFlHit', { m: [446, -4], rot: 22, fan: 1.1, f0: [300, 24, 200], f1: [346, 104, 60], f2: [392, 116, 70], f3: [404, 78, 0], t: [330, 40, 190], lit: 1, eye: 1.8 });
hndPose('L', 'hlFlShut', { m: [438, 20], rot: -6, f0: [384, 86, 20], f1: [392, 96, 10], f2: [404, 100, 4], f3: [412, 88, 0], t: [372, 74, 30], lit: 0.3, eye: 0.6 });
hndPose('L', 'hlFlUp', { m: [470, -200], w: [510, -290], rot: -10, f0: [424, -120, 60], f1: [430, -112, 50], f2: [444, -112, 50], f3: [450, -120, 60], t: [420, -130, 60], eye: 0 });

// ---------------------------------------------------------------- how they find them, and each other
// where a thing that has to be at P[k] at time P[k].L is at T: it waits `hold` at each, then goes
const hndPath = (T, P, hold = 0.06) => {
  if (T <= P[0].L) return { x: P[0].x, y: P[0].y, i: 0 };
  for (let i = 1; i < P.length; i++) if (T <= P[i].L) { const a = P[i - 1], b = P[i], k = smooth(hndK(T, a.L + hold, b.L)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), i }; }
  const z = P[P.length - 1]; return { x: z.x, y: z.y, i: P.length - 1 };
};
const hndSpots = (v, a) => a.blows.map(b => Object.assign({ x: 232, y: 288 }, hndAim(v, b, a), { L: b.L })), hndEndK = (T, a, s, e) => { const E = a.blows[a.blows.length - 1].L; return 1 - smooth(hndK(T, E + s, E + e)); };
const hndLike = (p, side, name, k) => { const Q = HND_P[side][name]; for (const c in Q) if (c !== 'tick' && c !== 'blink' && typeof p[c] === 'number') p[c] = lerp(p[c], Q[c], k); };
// writing a letter: the fingertip where the stroke is
function hndWrites(v, p, T, a, G, len) {
  const s = a.t0 + 0.34, e = s + len, w = smooth(hndK(T, s - 0.16, s)) * (1 - smooth(hndK(T, e, e + 0.16))); if (w <= 0) return;
  const q = hndSignAt(hndK(T, s, e), G), dx = (G.x + q[0] - v.u.x - p.x0) * w, dy = (G.y + q[1] - v.u.y - p.y0) * w;
  p.x0 += dx; p.y0 += dy; p.mx += dx * 0.45; p.my += dy * 0.4; p.wx += dx * 0.2; for (const c of ['x1', 'x2', 'x3', 'xt']) p[c] += dx * 0.5; for (const c of ['y1', 'y2', 'y3', 'yt']) p[c] += dy * 0.45; p.rot += dy * 0.12 * w;
}
const HND_SIGN2 = { x: 226, y: 90, P: [[-34, -30], [34, -38], null, [-20, -26], [-30, 34], null, [2, -32], [-8, 44], null, [26, -36], [16, 30]] };
{ const G = HND_SIGN2; let s = 0; G.Q = []; G.P.forEach((b, i) => { const a = G.P[i - 1] || (b && G.P[i - 2]); if (!b || !i) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), up = !G.P[i - 1]; G.Q.push({ a, b, s0: s, l, up }); s += l * (up ? 0.6 : 1); }); G.L = s; }
// the claps: between which x, how far apart (1 open, 0 shut), how far into the move
function hndClapAt(a, T, v) {
  const P = hndSpots(v, a), q = P.length ? hndPath(T, P, 0.16) : { x: 232, y: 288 }, on = smooth(hndK(T, a.t0 + 0.1, a.t0 + 0.8)) * hndEndK(T, a, 0.6, 1.4); let gap = 1;
  P.forEach((b, i) => {
    const big = i === P.length - 1 && P.length > 1, w = big ? 1.7 : 1, s = b.L - (big ? 0.22 : 0.18);
    if (big && T > P[i - 1].L + 0.2) gap = Math.max(gap, lerp(1, w, smooth(hndK(T, P[i - 1].L + 0.2, s - 0.05))));
    if (T > s) { const d = hndK(T, s, b.L), o = smooth(hndK(T, b.L + (big ? 0.4 : 0.14), b.L + (big ? 0.9 : 0.42))); gap = T < b.L ? w * (1 - d * d * d) : o; }
  });
  return { x: q.x, y: q.y, gap, on };
}
Object.assign(HND_LIVE, {
  hndSweep(v, p, T, a) {
    const P = hndSpots(v, a); if (!P.length) return;
    const on = smooth(hndK(T, a.t0 + 1.12, P[0].L)) * hndEndK(T, a, 0.45, 1.0), q = hndPath(T, P, 0), j = Math.sin(T * 60) * 1.2 * on * (T < P[P.length - 1].L + 0.1 ? 1 : 0); hndShift(p, q.x - 232 + j, (q.y - 288) * 0.6, on);
  },
  hndPinch(v, p, T, a, t) {
    const b = a.blows[0], c = b && hndAim(v, b, a); if (!c) return;
    const E = a.blows[a.blows.length - 1].L, on = smooth(hndK(T, a.t0 + 0.55, a.t0 + 1.1)) * (1 - smooth(hndK(T, E + 0.45, E + 0.95))); hndShift(p, c.x - 232, c.y - 288, on);
    const tv = View.of(b.tgt || a.target), got = a.blows.length > 1 && b.grade && !(b.grade === 'clean' || b.grade === 'good'); if (!tv || !got || t < b.L || t > E + 0.02) return;
    const z = Math.sin(T * 38) * 1.6; p.x0 += z; p.xt += z;          // (they go where it goes)
    const x = v.u.x + (p.x0 + p.xt) / 2, y = v.u.y + (p.y0 + p.yt) / 2 + 22, k = smooth(hndK(t, b.L, b.L + 0.1)); tv.x = Math.round(lerp(tv.x, x, k)); tv.lift = Math.round(lerp(tv.lift || 0, Math.min(0, y - tv.y), k));
  },
  hndWalk(v, p, T, a) {
    const P = hndSpots(v, a), n = P.length; if (!n) return; const t0 = a.t0, w = smooth(hndK(T, t0 + 0.2, t0 + 0.5)) * hndEndK(T, a, 0.45, 1.2), F = [{ x: 402, y: 292 }, { x: 366, y: 272 }], up = [0, 0];
    for (let i = 0; i < n; i++) {
      const hop = i === n - 1 && n > 1, L = P[i].L, st = hop ? 0.4 : 0.46, k = hndK(T, L - st, L); if (k <= 0) break;
      for (const j of hop ? [0, 1] : [i % 2]) { const to = { x: P[i].x + (hop && j === 0 ? 26 : 0), y: P[i].y + (hop && j === 0 ? 5 : 2) }, e = k * k * (3 - 2 * k), f = F[j]; F[j] = { x: lerp(f.x, to.x, e), y: lerp(f.y, to.y, e) }; up[j] = k < 1 ? (hop ? 92 : 58) * Math.sin(Math.PI * Math.pow(k, 0.8)) : 0; }
    }
    const cx = (F[0].x + F[1].x) / 2, cy = (F[0].y + F[1].y) / 2, lf = Math.min(up[0], up[1]), X = v.u.x, Y = v.u.y, dx = cx - 384, dy = cy - 282, bob = (up[0] + up[1]) * 0.12 - lf * 0.7, set = (c, val) => { p[c] = lerp(p[c], val, w); };
    for (const c of ['mx', 'wx', 'x2', 'x3', 'xt']) p[c] += (c === 'wx' ? 0.85 : 1) * dx * w; for (const c of ['my', 'wy', 'y2', 'y3', 'yt']) p[c] += (dy * 0.5 + bob) * w; p.rot += (up[0] - up[1]) * 0.09 * w;
    set('x0', F[0].x - X); set('y0', F[0].y - up[0] - Y); set('x1', F[1].x - X); set('y1', F[1].y - up[1] - Y);
  },
  hndPoint(v, p, T, a) {
    const b = a.blows[0], c = b && hndAim(v, b, a); if (!c) return; const on = smooth(hndK(T, a.t0 + 0.5, a.t0 + 0.95)) * hndEndK(T, a, 0.5, 1); hndShift(p, (c.x - 232) * 0.8, (c.y - 288) * 0.5, on);
    const A = Math.atan2(c.y - 24 - (v.u.y + p.y0), c.x - (v.u.x + p.x0)) / D2R; p.c0 = lerp(p.c0, A, on); const g = hndK(T, a.t0 + 1, b.L - 0.12), z = T < b.L - 0.12 ? Math.sin(T * 84) * 1.5 * g * g : 0; p.x0 += z; p.y0 += z;
  },
  hndRain(v, p, T, a) {
    hndWrites(v, p, T, a, HND_SIGN2, 1.0); const B = a.blows; if (!B.length) return; let i = 0; while (i < B.length - 1 && T > B[i].L + 0.12) i++;
    const c = hndAim(v, B[i], a), o = i ? hndAim(v, B[i - 1], a) : c; if (!c || !o) return; const k = i ? smooth(hndK(T, B[i - 1].L + 0.12, B[i].L)) : 1; hndShift(p, (lerp(o.x, c.x, k) - 232) * 0.7, 0, smooth(hndK(T, a.t0 + 1.55, a.t0 + 1.8)) * hndEndK(T, a, 0.4, 0.9));
  },
  hndClap(v, p, T, a) { if (!a.blows.length) return; const c = hndClapAt(a, T, v); hndShift(p, c.x + 12 + c.gap * 92 - 244, (c.y - 288) * 0.5, c.on); p.rot += 10 * c.gap * c.on; },
});

// both of them, every frame: what one does while the other is at work, and whoever is hanging in the air
{
  const wrap = (A, side) => {
    const s0 = A.state;
    A.state = function (v, p, t, a0) {
      const V = View, F = V.F, a = F && F.act, mate = a && a.actor !== v.u && hndIs(a.actor) && !v.u.down && !v.u.broken ? a : null; let keep = 0;
      if (mate && mate.blows.length) {
        const T = V.dispTime ? V.dispTime(mate, t) : t;
        if (mate.id === 'hndClap' && side === 'L') { const c = hndClapAt(mate, T, v); hndLike(p, 'L', 'hlClap', c.on); hndShift(p, (c.x - 12 - c.gap * 92 - 216) * c.on, (c.y - 288) * 0.5 * c.on, 1); v.ord = { t, y: 292 }; keep = 1; }
        if (mate.id === 'hndCradle' && side === 'R') {
          const k = smooth(hndK(T, mate.t0 + 0.05, mate.t0 + 0.6)) * hndEndK(T, mate, 0.6, 1.2); hndLike(p, 'R', 'hdCrA', k);
          let j = 0; for (const b of mate.blows) if (T > b.L - 0.16) j = Math.exp(-Math.max(0, T - b.L) * 7) * hndK(T, b.L - 0.16, b.L) * (b.def.big ? 1.8 : 1); hndShift(p, 26 * j * k, 10 * j * k, 1);
        }
      }
      // (while it is all round them there is no hand out on the floor, not even to flinch)
      if (side === 'R' && F && F.hnd && F.hnd.view && F.hnd.view.k > 0 && !v.u.down) { const S = F.hnd.view; hndLike(p, 'R', 'hdAway', Math.min(1, S.k * 1.5) * (1 - smooth(clamp((S.x - 0.2) / 0.8, 0, 1)))); }
      if (side === 'L') {
        // (shut out of the fist; and down where a sword can get at it, once it is the only one left)
        const r = F && hndOf(F, 'handR'), d = v.hndT2 == null ? 5 : clamp(t - v.hndT2, 0, 5); v.hndT2 = t; const out = F && F.hnd && F.hnd.fist && !v.u.down, low = r && r.down && !v.u.down;
        v.hndOut = clamp((v.hndOut || 0) + (out ? d * 2 : -d * 1.4), 0, 1); v.hndLow = clamp((v.hndLow || 0) + (low ? d * 0.8 : 0), 0, 1);
        const dy = -320 * smooth(v.hndOut) - (low && v.u.y > HND_AT.L[1] ? HND_LOWBY * (1 - smooth(v.hndLow)) : 0); if (dy) for (const c of ['my', 'wy', 'y0', 'y1', 'y2', 'y3', 'yt']) p[c] += dy;
        if (keep) v.hndAw = 0; if (v.u.stance === 'hlCover' || (a && a.id === 'hndCoverL')) v.ord = { t, y: 330 };
      }
      s0.call(this, v, p, t, a0); if (side === 'L' && keep) v.hndAw = 0; if (F && F.hnd) hndHang(V, F, t);
    };
  };
  wrap(ART.handR, 'R'); wrap(ART.handL, 'L');
}
// how high each fighter is: held up by the wound (it draws them up, they sway), or jumping for the hand in the sky
function hndHang(V, F, t) {
  const H = F.hnd; if (H.hangT === t) return; H.hangT = t; const a = F.act;
  for (const v of V.vis) if (v.u.side === 'hero') {
    const d = v.hndT == null ? 5 : clamp(t - v.hndT, 0, 5), up = hndUpNow(v.u) && !v.u.down; v.hndT = t; v.hndQ = clamp((v.hndQ || 0) + (up ? d / 0.55 : -d / 0.3), 0, 1);
    const k = up ? easeOut(v.hndQ) : v.hndQ * v.hndQ, h = v.hndL = k * (HND_UPBY + 4 * Math.sin(t * 2.2 + v.u.id)), off = h - hndHi(v), jump = a && a.actor === v.u && a.target && a.target.kind === 'handL' && v.p && v.p.adv > 0 ? v.p.adv : 0;
    if (Math.abs(off) > 0.5) v.lift = (v.lift || 0) - Math.round(off); if (h > 0.5 || jump) { v.hndSh = true; v.shK = h > 0.5 ? 0 : Math.max(0, 1 - jump * 1.6); } else if (v.hndSh) { v.hndSh = false; v.shK = null; }
  }
}

// ---------------------------------------------------------------- effects
// what holds a lifted fighter: pale light drawn up off the floor in threads, and bits of the floor going with it
FX_KINDS.hndHold = (q, e, u, dt, t) => {
  const v = e.v, k = v.hndQ || 0; if (k <= 0.01) return; const x0 = v.x, y0 = v.u.y + hndHi(v), h = (v.hndL || 0);
  for (let y = -8; y <= 8; y++) { const w = Math.round(25 * k * Math.sqrt(1 - y * y / 81)); q.fillStyle = '#1a1038'; q.globalAlpha = 0.62; q.fillRect(Math.round(x0) - w, Math.round(y0) + 2 + y, w * 2, 1); } q.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + t * 0.7; if (i % 8 > 5) continue; q.fillStyle = i % 8 < 2 ? '#ffffff' : '#b0a4f0'; q.fillRect(Math.round(x0 + Math.cos(a) * 24 * k), Math.round(y0 + 2 + Math.sin(a) * 8 * k), 2, 1); }
  for (let i = 0; i < 26; i++) {
    const z = j => hash2(i, j, 3), s = (t * (0.5 + 0.5 * z(1)) + z(2)) % 1, y = y0 + 4 - s * (h + 74), w = 19 * (1 - 0.6 * s), x = x0 + Math.sin(z(3) * 6.3 + t * 1.4 + s * 3) * w, L = 8 + 13 * z(4); if (z(5) > k) continue;
    const X = Math.round(x), Y = Math.round(y - L); q.fillStyle = '#3a1e8c'; q.fillRect(X + 1, Y + 1, 1, Math.max(1, Math.round(L * (1 - s * 0.6)))); q.fillStyle = s < 0.3 ? '#ffffff' : s < 0.65 ? '#c8b8ff' : '#9a7cf0'; q.fillRect(X, Y, 1, Math.max(1, Math.round(L * (1 - s * 0.6))));
  }
  for (let i = 0; i < 7; i++) {
    const z = j => hash2(i, j, 7), s = (t * 0.3 + z(1)) % 1, x = x0 + (z(2) - 0.5) * 46, y = y0 + 4 - s * 52 * (0.5 + z(3)) * k, r = z(4) < 0.4 ? 2 : 1; if (s > 0.85) continue;
    q.fillStyle = '#1c1430'; q.fillRect(Math.round(x) - r, Math.round(y) - r + 1, r * 2 + 1, r * 2); q.fillStyle = '#b09cc0'; q.fillRect(Math.round(x) - r, Math.round(y) - r, r * 2, 1);
  }
};
// The Pointing: a hair of light from the fingertip, then all of it at once
FX_KINDS.hndLine = (q, e, u, dt, t) => {
  const c = e.to(), o = e.from(); if (!c || !o) return; const s = t - e.L, dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, g = clamp(dt / 0.35, 0, 1), big = s >= 0 ? Math.exp(-s * 8) : 0, n = Math.ceil(d * g);
  for (let i = 0; i < n; i++) {
    const f = i / d, tp = Math.sin(Math.PI * Math.min(1, f * 1.1 + 0.08)), wb = Math.sin(i * 0.11 - t * 30) * (s < 0 ? 0.8 : 2.4 * big), w = s < 0 ? 0.5 + 0.7 * clamp((s + 0.5) / 0.5, 0, 1) : 10 * big * (0.6 + 0.4 * tp); if (s < 0 && hash2(i >> 2, Math.floor(t * 20), 3) < 0.25) continue;
    for (const v of [-w - 2, -w - 1, w + 1, w + 2]) { q.fillStyle = '#2c1c58'; q.fillRect(Math.round(o.x + dx * f + nx * (v + wb)), Math.round(o.y + dy * f + ny * (v + wb)), 1, 1); }          // (a dark edge: the sky behind it is nearly white)
    for (let v = -w; v <= w; v += 0.9) { const m = Math.abs(v) / (w || 1); q.fillStyle = m < 0.45 ? '#ffffff' : m < 0.8 ? '#d8d0ff' : '#8a7ac8'; q.fillRect(Math.round(o.x + dx * f + nx * (v + wb)), Math.round(o.y + dy * f + ny * (v + wb)), 1, 1); }
  }
};
// Written Rain: one of the falls, bent over: a sheet of water that comes down its whole length, breaks on them and runs off
FX_KINDS.hndSheet = (q, e, u, dt, t) => {
  const D = e.L - e.t0, s = t - e.L, head = Math.pow(clamp(dt / D, 0, 1), 2), tail = s < 0.1 ? 0 : clamp((s - 0.1) / 0.36, 0, 1), X0 = e.x + 250, Y0 = -50, cx = e.x + 24, cy = -70, N = 230;
  const pt = f => { const g = 1 - f; return [g * g * X0 + 2 * g * f * cx + f * f * e.x, g * g * Y0 + 2 * g * f * cy + f * f * (e.y + 2)]; };
  for (let i = 0; i < N; i++) {
    const f = i / N; if (f > head || f < tail) continue; const [x, y] = pt(f), [x2, y2] = pt(Math.min(1, f + 0.01)), dx = x2 - x, dy = y2 - y, d = Math.hypot(dx, dy) || 1, W = (9 + 15 * f) * Math.min(1, (f - tail) * 9 + 0.15) * Math.min(1, (head - f) * 14 + 0.5);
    for (let v = -W; v <= W; v++) { const r = hash2(Math.round(v * 0.9) + 60, Math.floor(f * 22 - t * 9), e.seed), m = Math.abs(v) / W; if (r < 0.1 + 0.3 * m * m) continue; q.fillStyle = m > 0.86 || r > 0.93 ? '#ffffff' : r > 0.72 ? '#c8ecff' : r > 0.4 ? '#6ab0f0' : r > 0.22 ? '#3a78d0' : '#204a98'; q.fillRect(Math.round(x - dy / d * v), Math.round(y + dx / d * v), 1, 2); }
  }
  if (s > 0) for (let i = 0; i < 60; i++) {
    const z = j => hash2(i, j, e.seed + 9), k = s - z(6) * 0.22; if (k < 0 || k > 0.8) continue; const f = A1FX.fly(e.x + (z(1) - 0.5) * 26, e.y, (z(2) - 0.5) * 260, 70 + 170 * z(3), 520, k, e.y + 6 * z(4)); if (f.landed) continue;
    q.fillStyle = z(5) > 0.7 ? '#ffffff' : z(5) > 0.3 ? '#a8dcff' : '#4a90e0'; q.fillRect(Math.round(f.x), Math.round(f.y), z(7) > 0.7 ? 2 : 1, 2);
  }
  if (s > 0.02) { const k = clamp(s / 0.7, 0, 1), R = 18 + 52 * easeOut(k); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; if (hash2(i, 2, e.seed) < k * 1.05) continue; q.fillStyle = i % 3 ? '#8accff' : '#ffffff'; q.fillRect(Math.round(e.x + Math.cos(a) * R), Math.round(e.y + 2 + Math.sin(a) * R * 0.3), 2, 1); } }
};
// a chain along a curve: links turned edge on, then flat, by turns
function hndChain(q, P, hot, seed) {
  let acc = 0, k = 0;
  for (let i = 1; i < P.length; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0) || 1, c = (x1 - x0) / d, s = (y1 - y0) / d;
    while (acc <= d) {
      const x = x0 + c * acc, y = y0 + s * acc, flat = k++ % 2;
      for (let u = -3; u <= 3; u += 0.7) for (const v of flat ? [-1.7, 0, 1.7] : [-0.6, 0.6]) {
        if (flat && v === 0 && Math.abs(u) < 2) continue; const X = Math.round(x + c * u - s * v), Y = Math.round(y + s * u + c * v), h = hash2(k, 4, seed) < hot;
        q.fillStyle = h ? '#7a1e10' : '#07070b'; q.fillRect(X, Y + 1, 1, 1); q.fillStyle = h ? (v < 0 ? '#fff2c0' : '#f07c24') : v < 0 ? '#c8d0dc' : flat ? '#6a7184' : '#8a90a0'; q.fillRect(X, Y, 1, 1);
      }
      acc += 5;
    }
    acc -= d;
  }
}
// Cat's Cradle: from a finger of the left, round behind one of you along the floor, and back to a finger of the right. Slack, then not
FX_KINDS.hndLoop = (q, e, u, dt, t) => {
  const A = e.a(), B = e.b(), c = e.c(); if (!A || !B || !c) return; const n = 34, inn = easeOut(clamp(dt / 0.6, 0, 1)), k = t < e.L ? Math.pow(clamp((t - e.L + 0.16) / 0.16, 0, 1), 2) : 1, o = t > e.L + 0.16 ? smooth(clamp((t - e.L - 0.16) / 0.3, 0, 1)) : 0, tr = t < e.L && t > e.L - 0.5 ? Math.sin(t * 70 + e.i) * 1.6 : 0; if (o >= 1) return;
  const bx = lerp(c.x - 46, c.x - 3, k) + 240 * o, by = lerp(c.y + 7, c.y - 20, k) - 80 * o, sag = (1 - k) * 46, P = [];
  const leg = (P0, P1, sg, rev) => { for (let i = 0; i <= n; i++) { const f = rev ? 1 - i / n : i / n; P.push([lerp(P0.x, P1.x, f), lerp(P0.y, P1.y, f) + Math.sin(Math.PI * f) * sg + tr * Math.sin(f * 16)]); } };
  leg(A, { x: bx, y: by }, sag * 0.5, false); leg(B, { x: bx, y: by + 4 }, sag * 0.12, true); hndChain(q, P.slice(0, Math.ceil(P.length * inn)), k > 0.4 ? Math.exp(-Math.max(0, t - e.L) * 5) : 0, e.i);
};
// the wind off the clap
FX_KINDS.hndGust = (q, e, u, dt) => {
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const z = j => hash2(i, j, e.seed + s), y = e.y - 130 * z(1) + 10, d = easeOut(clamp(dt / (0.22 + 0.3 * z(2)), 0, 1)) * (70 + 170 * z(3)), L = (16 + 40 * z(4)) * (1 - u); q.fillStyle = z(5) > 0.6 ? '#ffffff' : '#c8b8e0'; q.fillRect(Math.round(s > 0 ? e.x + d : e.x - d - L), Math.round(y), Math.ceil(L), z(6) > 0.8 ? 2 : 1); }
};
// scraped off the floor along a sweep
FX_KINDS.hndScrape = (q, e, u, dt) => {
  const k = clamp(dt / e.D, 0, 1), out = clamp((dt - e.D) / 0.7, 0, 1), x1 = lerp(e.x0, e.x1, k);
  for (let x = Math.round(x1); x < e.x0; x++) for (const [dy, w] of [[0, 2], [9, 1], [17, 2], [24, 1]]) { const h = hash2(x >> 1, dy, 4); if (h < 0.18 + out || x < x1 + dy * 0.4) continue; q.fillStyle = h > 0.86 && x - x1 < 90 ? '#f07c24' : '#120a20'; q.fillRect(x, Math.round(e.y + dy - 12 + Math.sin(x * 0.05) * 1.5), 1, w); }
};
FX_FLOOR.add('hndScrape');

// ---------------------------------------------------------------- inside the fist. The pictures are drawn once, big, and moved
const HND_IN = {};
function hndBig(name, x0, y0, x1, y1, fn) {
  if (HND_IN[name]) return HND_IN[name]; const st = {}; hndBegin(x0, y0, x1, y1);
  const P = HND_PAL[0], R = k => P.subarray(HND_R[k] * 8, HND_R[k] * 8 + 8), steel = [1, 4, 6, 7].map(i => R('iron')[i]), hilt = [R('rust')[2], R('brz')[4], R('brz')[6]];
  fn({
    bone: (a, b, ra, rb, seed, m = 1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) / m; hndBone(a, b, ra, rb, hndSkin(seed, L, Math.max(ra, rb) / m, true), P, { len: L, heat: 0.2, flick: 0, v: seed * 37 % HND_VB }); },          // (m: how many times bigger than life the plates are)
    head: (x, y, z, kind, metal, r, s) => hndHead(x, y, z, hndHelm(kind, metal, r, 2, s), P),
    blade: (x, y, z, an, len, w) => hndBlade(x, y, z, an, len, w, steel, { point: 0.72, hilt, nick: 12 }),
  });
  hndKeep(st); return (HND_IN[name] = st);
}
// one finger, hanging straight down, its point at 0, 0
const hndInFinger = () => hndBig('finger', -44, -330, 44, 6, D => {
  D.bone([14, -340, -8], [4, -214, 0], 27, 24, 61); D.bone([4, -214, 0], [-4, -118, 4], 23, 19, 62); D.bone([-4, -118, 4], [0, -64, 6], 18, 13, 63);
  for (const [da, o, l] of [[0.05, 8, 0.86], [-0.05, -8, 0.92], [0, 0, 1]]) D.blade(o * 0.9, -78, 26, Math.PI / 2 + da, 77 * l, o ? 4.4 : 5.6);
  D.head(4, -214, 6, 1, 'brz', 31, 5); D.head(-4, -118, 8, 2, 'iron', 25, 6);
});
const hndInPalm = () => hndBig('palm', -150, -190, 260, 200, D => {
  D.bone([40, -260, -30], [30, 260, -20], 128, 120, 64, 2.6); D.bone([-40, -230, 10], [-10, -70, 10], 60, 52, 65, 1.7); D.bone([-44, 90, 12], [-14, 250, 12], 66, 60, 66, 1.7);
  for (const [x, y, k, m, r] of [[-76, -112, 0, 'iron', 30], [-84, 84, 2, 'rust', 34], [10, -158, 1, 'blue', 26], [24, 148, 1, 'iron', 30]]) D.head(x, y, 60, k, m, r, 9 + r);
});
const hndInThumb = () => hndBig('thumb', -40, -50, 470, 60, D => {
  D.bone([480, 26, 0], [300, 14, 4], 44, 34, 67); D.bone([300, 14, 4], [120, 20, 6], 32, 25, 68); D.bone([120, 20, 6], [66, 24, 6], 24, 18, 69);
  for (const [da, o, l] of [[0.04, 9, 0.86], [-0.04, -9, 0.92], [0, 0, 1]]) D.blade(84, 24 + o, 34, Math.PI + da, 110 * l, o ? 5 : 6.4);
  D.head(300, 14, 8, 1, 'iron', 40, 12); D.head(120, 20, 10, 0, 'brz', 31, 14);
});
const hndInPut = (q, st, x, y, dark, rot) => {
  q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (rot) q.rotate(rot); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h);
  if (dark > 0) { if (!st.dk) { const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const g = c.getContext('2d'); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05030a'; g.fillRect(0, 0, st.w, st.h); st.dk = c; } q.globalAlpha *= dark; q.drawImage(st.dk, st.ox, st.oy); }
  q.restore();
};
// k: shut (0 to 1); s: how hard it has squeezed (0 to 3); x: thrown open (0 to 1)
function hndInNow(V, t) {
  const F = V.F, H = F && F.hnd; if (!H) return null; const a = F.act, on0 = H.fist && !(a && a.move.hndShuts && t < a.t0 + 2) ? 1 : 0, S = H.view || (H.view = { k: on0, s: 0, x: 0, t }), d = clamp(t - S.t, 0, 5); S.t = t; let want = H.fist ? 1 : 0, sq = Math.max(0, H.fist - 1) * 0.85;
  if (H.fist && a && a.move.hndShuts) want = t > a.t0 + 1.45 ? 1 : 0; if (a && a.move.hndSq && a.blows.length) { const B = a.blows, q = a.move.hndSq; sq = (q - 1) * 0.85 + 0.85 * smooth(hndK(t, a.t0 + 0.35, B[B.length - 1].L)); }
  if (want) { S.x = 0; S.k = Math.min(1, S.k + d / 0.5); } else if (S.k > 0) { S.x = Math.min(1, S.x + d / 0.6); if (S.x >= 1) S.k = 0; }
  S.s += (sq - S.s) * Math.min(1, d * 9); S.spot = H.need ? Math.min(1, H.spot / H.need) : 0; return S.k > 0 ? S : null;
}
const HND_BARS = [[66, 236, 0.5], [176, 224, 0.62], [292, 222, 0.62], [396, 226, 0.55]], HND_PALM = { x: 548, y: 190 }, hndSpotAt = S => ({ x: HND_PALM.x - 58 - 16 * S.s, y: 188 });
function hndInBack(q, V, t) {
  const S = hndInNow(V, t); if (!S) return; const k = S.k * S.k, x = easeOut(S.x), br = Math.sin(t * 1.3) * 1.5; q.save(); q.globalAlpha = 0.93 * k * (1 - x); q.fillStyle = '#05030a'; q.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); q.restore();
  const Fg = hndInFinger();
  HND_BARS.forEach(([bx, by, dk], i) => { const j = clamp(S.k * 1.6 - i * 0.12, 0, 1), y = by - 330 * (1 - j * j) - 380 * x + 5 * S.s + br, X = lerp(bx, 250, 0.1 * S.s) - 60 * x * (bx < 250 ? 1 : -1); hndInPut(q, Fg, X, y, dk - 0.05 * S.s, (bx - 250) * 0.0003 + 0.02 * Math.sin(t * 0.9 + i)); });
  const jx = t - (S.hitT || -9), jolt = jx < 0.25 ? 6 * Math.exp(-jx * 14) * Math.cos(jx * 60) : 0, off = 300 * (1 - k) + 360 * x + jolt; hndInPut(q, hndInPalm(), HND_PALM.x - 16 * S.s + off, HND_PALM.y + br, 0.4);
  // the cracked place: what has been done to it shows
  const P = hndSpotAt(S), cx = P.x + off, cy = P.y + br, K = S.spot, hi = Math.sin(t * 5) > 0.2; if (k * (1 - x) < 0.2) return;
  for (let i = 0; i < 11; i++) {
    let an = i / 11 * TAU + hash2(i, 1, 4), X = cx, Y = cy; const m = 5, l = (24 + 22 * hash2(i, 2, 4)) * (0.75 + 1.1 * K) / m;
    for (let s = 0; s < m; s++) {
      const X2 = X + Math.cos(an) * l, Y2 = Y + Math.sin(an) * l * 1.15, w = (3.4 + 3.4 * K) * (1 - s / m) + 0.6, c = s / m < 0.3 + 0.5 * K ? (hi ? '#ffffff' : '#e4dcff') : s / m < 0.7 + 0.3 * K ? '#b0a4f0' : '#5c4ca0';
      for (let u = 0; u <= l; u += 0.8) { const ax = lerp(X, X2, u / l), ay = Math.round(lerp(Y, Y2, u / l)); q.fillStyle = '#05030a'; q.fillRect(Math.round(ax - w / 2 - 1), ay, Math.ceil(w) + 2, 1); q.fillStyle = c; q.fillRect(Math.round(ax - w / 2), ay, Math.ceil(w), 1); }
      X = X2; Y = Y2; an += (hash2(i, s + 3, 4) - 0.5) * 1.5;
    }
  }
}
function hndInFront(q, V, t) {
  const S = V.F.hnd.view; if (!S || S.k <= 0) return; const k = S.k * S.k, x = easeOut(S.x), br = Math.sin(t * 1.3 + 0.6) * 1.5;
  hndInPut(q, hndInThumb(), 214 + 500 * (1 - k) + 460 * x, 350 - 5 * S.s + br, 0.42); hndInPut(q, hndInFinger(), -10 + 11 * S.s - 170 * (1 - k) - 220 * x, 330 + br, 0.4, 0.05);
  // the fingers that are after someone, this blow
  const a = V.F.act; if (!a || !(a.move.hndShuts || a.move.hndSq)) return;
  a.blows.forEach((b, i) => {
    const tv = V.of(b.tgt || a.target); if (!tv) return; const o = b.key === 'dodge' && b.grade && b.grade !== 'miss', s = t - b.L, dn = s < 0 ? Math.pow(clamp((s + 0.17) / 0.17, 0, 1), 2) : 1, lo = smooth(clamp((s + 0.55) / 0.3, 0, 1)), up = s > 0.2 ? smooth(clamp((s - 0.2) / 0.34, 0, 1)) : 0; if (s < -0.55 || up >= 1) return;
    const y = lerp(-20 + 70 * lo, tv.u.y + 3, dn) - 380 * up + (s > 0 ? 4 * Math.exp(-s * 12) * Math.cos(s * 60) : Math.sin(t * 60) * 0.8 * lo * (1 - dn)); hndInPut(q, hndInFinger(), tv.u.x + (o ? 22 : 1), y, b.def.big ? 0 : 0.12, 0.03 * (i - 1));
  });
}
{
  const sb0 = View.drawSlowBack; View.drawSlowBack = function (g, t) { const r = sb0.call(this, g, t); if (this.F && this.F.hnd) hndInBack(g, this, t); return r; };
  const gl0 = Light.glow; Light.glow = function () { const H = View.F && View.F.hnd, S = H && H.view; if (!S || S.k < 0.6 || S.x > 0.4) return gl0.apply(this, arguments); const l = Stage.lanterns, u = this.sunCol; Stage.lanterns = []; this.sunCol = [0, 0, 0]; try { return gl0.apply(this, arguments); } finally { Stage.lanterns = l; this.sunCol = u; } };          // (no lamp shines in there)
  const df0 = View.drawFx; View.drawFx = function (q, t) { if (this.F && this.F.hnd) hndInFront(q, this, t); return df0.apply(this, arguments); };
}

// ---------------------------------------------------------------- the moves, moment by moment
{
  const C = [255, 140, 60], PALE = [196, 180, 255], f0 = ART.handR.actFx, FIRST = new Set(['hndDrum', 'hndFlick', 'hndHammer', 'hndStone']);
  const ground = (x, y, T, k, seed) => { Fx.kind('hndBreak', { x, y, r: 24 + 26 * k, up: 4 + 9 * k, n: Math.round(6 + 3 * k), t0: T, life: 1.6 + 0.7 * k, seed }); Fx.kind('hndBits', { x, y, r: 16 * k, n: Math.round(8 + 10 * k), sp: 90 + 70 * k, big: k > 1.4, t0: T, life: 1.3, seed: seed + 3 }); };
  const tip = (w, i) => { const G = w && w.hndG, f = G && (i === 4 ? G.T : G.F[i]), q = f && f[f.length - 1]; return q ? { x: w.u.x + q[0], y: w.u.y + q[1] } : null; };
  const sparks = (x, y, T, n, sp, dx, dy) => Fx.sparks({ x, y, dx, dy, n, speed: sp, t0: T, tones: HNDF }), shed = (x, y, T, n, o) => Fx.kind('hndEmbers', Object.assign({ x, y, w: 70, h: 50, sp: 50, n, fall: 60, t0: T, life: 1.1, seed: n }, o));
  const M = {
    hndSweep(X, a, av, u, T0, B, E) {
      const { at, play, shake, light } = X; at('cr', T0 + 0.06, T => play('hndCreak', T)); at('ly', T0 + 0.42, T => { play('hndDrag', T); for (let i = 0; i < 4; i++) Fx.dust({ x: 400 + i * 30, y: 306, dir: -1, n: 3, t0: T + i * 0.04 }); });
      const P = hndSpots(av, a), z = P[P.length - 1], G0 = B[0].L - 0.3;
      at('go', G0, T => { if (!X.live(0)) return; play('hndScour', T, { d: E - T }); Fx.kind('hndScrape', { x0: 470, x1: z.x - 46, y: z.y, D: E - T + 0.1, t0: T, life: E - T + 1.3 }); for (let i = 1; i < 4; i++) Fx.kind('hndTrail', { v: av, i, t0: T, T1: E + 0.2, life: E - T + 0.4 }); });
      for (let i = 0; i < 12; i++) at('du' + i, G0 + 0.06 + i * (E - G0) / 12, T => { const p = tip(av, 2); if (p && X.live(0)) { Fx.dust({ x: p.x, y: 304, dir: -1, n: 4, t0: T }); sparks(p.x, p.y, T, 3, 110, -1, -0.5); } });
      B.forEach((b, i) => X.hit(i, (q, x, y, o, v) => { play('hndCrack', b.L, { k: 0.8 }); shake(b.L, o ? 1.6 : 4 + i, 0.2); light(v.u.x, v.u.y - 20, 120, b.L, 0.3, 0.4, C); if (!o) { sparks(x, y, b.L, 18, 230, -1, -0.8); Fx.star({ x, y, t0: b.L, size: 11 + 3 * i }); } Fx.kind('hndBits', { x: v.u.x, y: v.u.y + 4, r: 22, n: 10, sp: 110, t0: b.L, life: 1, seed: X.sd(i) }); }));
    },
    hndPinch(X, a, av, u, T0, B) {
      const { at, play, shake, light } = X; at('cr', T0 + 0.06, T => play('hndCreak', T)); at('ov', T0 + 0.6, T => play('hndLift', T, { i: 1 })); at('ck', T0 + 1.0, T => play('hndHook', T, { k: 1.3 }));
      X.hit(0, (q, x, y, o, v) => { play('hndStab', q.L, { i: 3 }); shake(q.L, 2.6, 0.16); sparks(v.u.x, v.u.y - 20, q.L, 14, 170, 0, -1); if (B.length > 1 && !o) play('hndRise', q.L + 0.25); });
      if (B.length > 1) X.hit(1, (q, x, y, o, v) => { play('hndHammer', q.L, { k: 0.8 }); ground(v.u.x, v.u.y + 2, q.L, 1.9, 7); Fx.kind('hndWave', { x: v.u.x, y: v.u.y, r: 110, t0: q.L, life: 0.6, seed: 9 }); shake(q.L, 7, 0.4); light(v.u.x, v.u.y - 20, 180, q.L, 0.4, 0.4, C); sparks(v.u.x, v.u.y - 12, q.L, 24, 260, 0, -1); Fx.star({ x: v.u.x, y: v.u.y - 18, t0: q.L, size: 16 }); });
    },
    hndWalk(X, a, av, u, T0, B) {
      const { at, play, shake, light } = X; at('cr', T0 + 0.06, T => play('hndCreak', T));
      B.forEach((b, i) => {
        const big = i === B.length - 1 && B.length > 1; X.pre(i, big ? 0.4 : 0.44, 'l', (q, T) => { play('hndLift', T, { i: i + 1 }); const p = tip(av, i % 2); if (p) Fx.dust({ x: p.x, y: p.y, dir: 1, n: 4, t0: T }); });
        X.pre(i, 0.15, 'f', (q, T) => { play('hndFall', T, { i, big }); for (const j of big ? [0, 1] : [i % 2]) Fx.kind('hndTrail', { v: av, i: j, t0: T, T1: b.L + 0.02, life: 0.3, big }); });
        X.hit(i, (q, x, y, o, v) => { play('hndStab', b.L, { i: i * 2, big }); ground(v.u.x, v.u.y + 2, b.L, big ? 1.6 : 0.7, X.sd(i)); if (big) Fx.kind('hndWave', { x: v.u.x, y: v.u.y, r: 100, t0: b.L, life: 0.55, seed: 4 }); shake(b.L, big ? 6 : 3, big ? 0.34 : 0.16); light(v.u.x, v.u.y - 20, big ? 150 : 100, b.L, 0.3, 0.4, C); if (!o) sparks(x, y, b.L, big ? 22 : 13, 190, -1, -0.8); });
      });
    },
    hndPoint(X, a, av, u, T0, B) {
      const { at, play, shake, light } = X, b = B[0]; at('cr', T0 + 0.05, T => play('hndCreak', T));
      at('ln', T0 + 0.95, T => { if (!X.live(0)) return; play('hndHum', T, { d: b.L - T }); Fx.kind('hndLine', { from: () => tip(av, 0), to: () => { const c = hndAim(av, b, a); return c && { x: c.x, y: c.y - 24 }; }, L: b.L, t0: T, life: b.L - T + 0.4 }); }); at('gl', T0 + 1.3, T => { const p = tip(av, 0); if (p) light(p.x, p.y, 70, T, 0.4, 0.6, PALE); });
      X.hit(0, (q, x, y, o, v) => { play('hndToll', b.L); shake(b.L, 4.6, 0.26); light(v.u.x, v.u.y - 24, 190, b.L, 0.5, 0.6, PALE); if (!o) { Fx.star({ x, y, t0: b.L, size: 15 }); Fx.sparks({ x, y, dx: -0.5, dy: -1, n: 22, speed: 200, t0: b.L, tones: ['#ffffff', '#d8d0ff', '#8a7ac8'] }); } Fx.kind('hndBreak', { x: v.u.x, y: v.u.y + 2, r: 34, up: 8, n: 8, t0: b.L, life: 1.8, seed: 6 }); });
    },
    hndRain(X, a, av, u, T0, B, E) {
      const { at, play, shake, light } = X, s = T0 + 0.34; at('wr', s, T => { play('hndWrite', T, { d: 1, k: 1.5 }); Fx.kind('hndSign', { S: HND_SIGN2, x: HND_SIGN2.x, y: HND_SIGN2.y, w: 1, hits: B.map(b => b.L - 0.3), T1: E + 0.2, t0: T, life: E + 0.8 - T }); });
      for (let i = 0; i < 10; i++) at('wl' + i, s + i * 0.1, T => { const p = tip(av, 0); if (p) light(p.x, p.y, 80, T, 0.2, 0.2, C); });
      B.forEach((b, i) => {
        X.pre(i, 0.34, 'w', (q, T, v) => { const c = hndAim(av, b, a); play('hndPour', T, { i }); if (c) Fx.kind('hndSheet', { x: c.x, y: c.y, L: b.L, t0: T, life: 1.2, seed: X.sd(i) }); light(HND_SIGN2.x, HND_SIGN2.y, 130, T, 0.3, 0.3, C); });
        X.hit(i, (q, x, y, o, v) => { play('hndSplash', b.L, { i }); shake(b.L, 3 + i * 0.6, 0.22); light(v.u.x, v.u.y - 20, 130, b.L, 0.3, 0.4, [120, 180, 255]); });
      });
    },
    hndCradle(X, a, av, u, T0, B) {
      const { at, play, shake, light } = X, rr = hndOf(View.F, 'handR'), rv = rr && View.of(rr); at('cr', T0 + 0.05, T => { play('hndCreak', T); play('hndChains', T + 0.3); });
      B.forEach((b, i) => {
        const k = Math.min(i, 2), fA = [0, 1, 2][k], fB = [1, 2, 0][k], last = i === B.length - 1 && B.length > 1;
        at('lp' + i, last ? B[i - 1].L + 0.25 : T0 + 0.5 + i * 0.22, T => { if (!X.live(i)) return; if (!last) play('hndChains', T, { k: 0.5 }); for (const j of last ? [0, 1, 2] : [0]) Fx.kind('hndLoop', { i: i + j, a: () => tip(av, last ? j : fA), b: () => tip(rv, last ? (j + 1) % 4 : fB), c: () => { const q = hndAim(av, b, a); return q && { x: q.x - j * 4, y: q.y - j * 7 }; }, L: b.L, t0: T, life: b.L - T + 0.5 }); });
        X.pre(i, 0.16, 't', (q, T) => play('hndTight', T, { big: last }));
        X.hit(i, (q, x, y, o, v) => { const Y = v.u.y - 20; play('hndStab', b.L, { i: 5 + i, big: last }); shake(b.L, last ? 6 : 3, last ? 0.34 : 0.16); light(v.u.x, Y, last ? 170 : 110, b.L, 0.3, 0.4, C); if (!o) { sparks(v.u.x - 4, Y, b.L, last ? 26 : 14, 210, 1, -0.5); Fx.star({ x: v.u.x - 2, y: Y, t0: b.L, size: last ? 17 : 10 }); } });
      });
    },
    cover(X, a, av, u, T0) {
      const { at, play, shake, light } = X; at('cr', T0 + 0.04, T => { play('hndCreak', T); play('hndRise', T + 0.1); });
      at('in', T0 + 0.62, T => { play('hndShut', T); play('hndShut', T + 0.07, { i: 2 }); shake(T, 2.4, 0.2); const m = av.hndG; if (m) { shed(u.x + m.M[0], u.y + m.M[1], T, 26, { w: 130, h: 80 }); light(u.x + m.M[0], u.y + m.M[1], 150, T, 0.24, 0.4, C); } });
    },
    hndFist(X, a, av, u, T0) {
      const { at, play, shake } = X; at('op', T0 + 0.05, T => { play('hndCreak', T); play('hndRise', T + 0.4); });
      HND_BARS.forEach(([x, y], i) => at('b' + i, T0 + 1.72 + i * 0.05, T => { play('hndStab', T, { i: i * 2 }); shake(T, 5, 0.24); Fx.dust({ x, y, dir: i % 2 ? 1 : -1, n: 7, t0: T }); })); at('dk', T0 + 1.96, T => { play('hndHammer', T, { k: 0.8 }); play('hndWake', T + 0.1); shake(T, 8, 0.5); });
    },
    squeeze(X, a, av, u, T0, B, E) {
      const { at, play, shake } = X, n = a.move.hndSq, N = 5 + n * 2; at('sq', T0 + 0.3, T => { play('hndSqueeze', T, { d: E - T, k: 1 + 0.12 * n }); shake(T, 1.4 + n * 0.7, E - T); });
      for (let i = 0; i < N; i++) at('gr' + i, T0 + 0.4 + i * (E - T0 - 0.4) / N, T => shed(90 + 330 * hash2(i, n, 3), 20, T, 7 + n, { w: 60, h: 10, sp: 10, fall: 280, life: 0.8, seed: i }));
    },
    fingers(X, a, av, u, T0, B) {
      const { play, shake, light } = X, n = a.move.hndSq || 0;
      B.forEach((b, i) => { X.pre(i, 0.17, 'f', (q, T) => play('hndFall', T, { i, big: b.def.big })); X.hit(i, (q, x, y, o, v) => { play('hndStab', b.L, { i, big: b.def.big }); shake(b.L, 3.4 + n * 1.3, 0.24); ground(v.u.x, v.u.y + 2, b.L, 0.6 + n * 0.4, X.sd(i)); light(v.u.x, v.u.y - 20, 130 + n * 20, b.L, 0.5, 0.5, C); if (!o) sparks(x, y, b.L, 14 + n * 4, 200, -1, -0.8); }); });
    },
    hndClap(X, a, av, u, T0, B) {
      const { at, play, shake, light } = X; at('cr', T0 + 0.05, T => { play('hndCreak', T); play('hndRise', T + 0.2); });
      B.forEach((b, i) => {
        const big = i === B.length - 1 && B.length > 1; X.pre(i, 0.2, 'f', (q, T) => play('hndFall', T, { i, big: true }));
        X.hit(i, (q, x, y, o, v) => {
          const x0 = v.u.x, Y = v.u.y - 40; play(big ? 'hndHammer' : 'hndClapS', b.L, { k: big ? 1 : 1 + i * 0.08 }); shake(b.L, big ? 9 : 5, big ? 0.6 : 0.26); Fx.kind('hndGust', { x: x0, y: v.u.y, seed: i + 2, t0: b.L, life: big ? 0.8 : 0.5 }); light(x0, Y, big ? 280 : 170, b.L, 0.5, 0.5, C);
          for (const s of [-1, 1]) { sparks(x0 + s * 4, Y - 40, b.L, big ? 22 : 12, big ? 300 : 210, s * 0.3, -1); sparks(x0 + s * 4, Y + 20, b.L, big ? 16 : 8, 200, s, -0.2); } if (!o) Fx.star({ x: x0, y: v.u.y - 24, t0: b.L, size: big ? 20 : 13 });
          if (big) { Fx.kind('hndWave', { x: x0, y: v.u.y, r: 210, t0: b.L, life: 0.75, seed: 3 }); ground(x0, v.u.y + 2, b.L, 1.6, 8); shed(x0, v.u.y - 90, b.L, 44, { w: 80, h: 140, sp: 220, rise: 40, life: 1.4 }); }
        });
      });
    },
  };
  ART.handR.actFx = ART.handL.actFx = function (V, a, t, due, dir) {
    if (FIRST.has(a.id)) return f0.call(this, V, a, t, due, dir); const X = clbDo(V, a, t, due, dir), { av, u, T0 } = X, m = a.move; if (!av) return; const B = a.blows, E = B.length ? B[B.length - 1].L : T0;
    if (m.hndCovers) return M.cover(X, a, av, u, T0); if (!B.length) return; if (M[a.id]) M[a.id](X, a, av, u, T0, B, E); if (m.hndSq) M.squeeze(X, a, av, u, T0, B, E); if (m.hndSq || m.hndShuts) M.fingers(X, a, av, u, T0, B, E);
  };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.apply(this, arguments), V = this, v = e.unit && V.of(e.unit); if (!v || !V.F || !V.F.hnd) return r; const PALE = ['#ffffff', '#d8d0ff', '#8a7ac8'], S = V.F.hnd.view;
    if (e.type === 'hndUp') { if (!e.kept) Sfx.play('hndUpS', 0.1); for (const q of Fx.list) if (q.type === 'hndHold' && (q.v === v || !hndUpNow(q.v.u))) q.life = 0; Fx.kind('hndHold', { v, t0: e.t + 0.05, life: 60 }); }
    if (e.type === 'hndDown') { for (const q of Fx.list) if (q.type === 'hndHold' && q.v === v) q.life = e.t + 0.3 - q.t0; Sfx.play('hndStab', 0.26, { i: 2 }); for (const s of [-1, 1]) Fx.dust({ x: v.u.x + s * 6, y: v.u.y, dir: s, n: 5, t0: e.t + 0.27 }); }
    if (e.type === 'hndTook') Sfx.play('hndShut', 0.02);
    if (e.type === 'hndSpot' && S) { S.hitT = e.t; const P = hndSpotAt(S); Sfx.play('hndPalm', 0.02, { k: e.k }); Fx.sparks({ x: P.x, y: P.y, dx: -1, dy: -0.3, n: 14, speed: 180, t0: e.t, tones: PALE }); V.lights.push({ x: P.x, y: P.y, r: 130, col: [196, 180, 255], a: 0.4, t0: e.t, life: 0.35 }); }
    if (e.type === 'hndOpen' && S) {
      const P = hndSpotAt(S), hard = e.how !== 'done'; Sfx.play(hard ? 'hndHammer' : 'hndRise'); V.shake = { t0: e.t, amp: hard ? 9 : 3, dir: 0, len: 0.6 };
      if (hard) { Sfx.play('hndToll', 0.02); V.lights.push({ x: P.x, y: P.y, r: 360, col: [220, 210, 255], a: 0.8, t0: e.t, life: 0.7 }); Fx.kind('hndEmbers', { x: 420, y: 160, w: 300, h: 160, sp: 420, n: 90, rise: 40, t0: e.t, life: 1.6, seed: 7 }); for (let i = 0; i < 4; i++) Fx.sparks({ x: P.x, y: P.y, dx: -1 + i * 0.6, dy: -0.8, n: 16, speed: 320, t0: e.t, tones: ['#ffffff', '#d8d0ff', '#ffae40'] }); }
    }
    return r;
  };
}
FALL.handL = { len: 3.6, lie: 0, keys: [[0.1, 'hlFlHit', 0.1, 'out'], [0.6, 'hlFlHit', 0], [1.0, 'hlFlShut', 0.34], [2.1, 'hlFlShut', 0], [3.1, 'hlFlUp', 0.9, 'in'], [3.6, 'hlFlUp', 0]],
  cues: [[0, () => Sfx.play('hndCrack')], [0.06, (V, v, t) => { Fx.kind('hndEmbers', { x: 380, y: 70, w: 140, h: 90, sp: 220, n: 60, fall: 160, t0: t, life: 1.7, seed: 5 }); V.shake = { t0: t, amp: 4, dir: 0, len: 0.4 }; }], ...[0.72, 0.8, 0.88, 0.96].map((s, i) => [s, () => Sfx.play('hndShut', 0, { i })]),
    [2.1, (V, v, t) => { Sfx.play('hndCreak'); Sfx.play('hndRise', 0.3); Fx.kind('hndEmbers', { x: 420, y: 60, w: 90, h: 60, sp: 40, n: 40, fall: 220, t0: t, life: 1.6, seed: 6 }); }]] };

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  hndScour(S, t, o = {}) { const d = o.d || 1.2; S.noise(t, d + 0.2, { filter: 'lowpass', f0: 500, f1: 1500, q: 0.8, gain: 0.34, attack: 0.1 }); hndIron(S, t, 22, d, 0.035, 0.8); S.tone(t, d, { type: 'sawtooth', f0: 48, f1: 66, gain: 0.09, attack: 0.1 }); },
  hndHum(S, t, o = {}) { const d = o.d || 0.9; S.tone(t, d, { type: 'sine', f0: 440, f1: 660, gain: 0.07, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: 443, f1: 668, gain: 0.06, attack: d * 0.7 }); },
  hndToll(S, t) { S.ring(t, { f: 330, dur: 1.8, gain: 0.16, parts: [1, 2, 2.99, 4.2] }); S.thump(t, { f0: 150, f1: 36, dur: 0.4, gain: 0.5 }); S.noise(t, 0.5, { filter: 'highpass', f0: 5200, f1: 2400, gain: 0.12, attack: 0.004 }); },
  hndUpS(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 300, f1: 1700, q: 1.6, gain: 0.16, attack: 0.3 }); for (let i = 0; i < 4; i++) S.tone(t + i * 0.08, 0.6, { type: 'sine', f0: [330, 440, 554, 660][i], f1: [336, 450, 566, 676][i], gain: 0.045, attack: 0.06 }); },
  hndPour(S, t, o = {}) { const k = Math.pow(2, (o.i || 0) / 6); S.noise(t, 0.4, { filter: 'bandpass', f0: 2600 * k, f1: 700 * k, q: 0.7, gain: 0.3, attack: 0.22 }); },
  hndSplash(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.3, gain: 0.46 }); S.noise(t, 0.8, { filter: 'bandpass', f0: 1700, f1: 500, q: 0.5, gain: 0.42, attack: 0.004 }); for (let i = 0; i < 9; i++) S.tone(t + 0.12 + i * 0.05 * (1 + Math.random()), 0.05, { f0: 700 + 900 * Math.random(), f1: 1300, gain: 0.03 }); },
  hndChains(S, t, o = {}) { const g = o.k || 1; for (let i = 0; i < 12; i++) { const z = t + i * 0.035 + 0.02 * Math.random(); S.ring(z, { f: 1500 + 1400 * Math.random(), dur: 0.12, gain: 0.03 * g, parts: [1, 2.7] }); S.burst(z, { dur: 0.01, f: 3000, q: 1.4, gain: 0.05 * g }); } },
  hndTight(S, t, o = {}) { S.noise(t, 0.16, { filter: 'bandpass', f0: 900, f1: 3600, q: 2.2, gain: 0.24, attack: 0.1 }); S.tone(t, 0.18, { type: 'sawtooth', f0: 90, f1: o.big ? 300 : 220, gain: 0.08, attack: 0.1 }); },
  hndSqueeze(S, t, o = {}) { const d = o.d || 1.6, k = o.k || 1; S.tone(t, d, { type: 'sawtooth', f0: 40 * k, f1: 70 * k, gain: 0.16, attack: d * 0.5 }); S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 620 * k, q: 3, gain: 0.26, attack: d * 0.5 }); hndIron(S, t, 26, d, 0.035, 0.7 * k); },
  hndPalm(S, t, o = {}) { const k = 1 + 0.5 * (o.k || 0); S.ring(t, { f: 392 * k, dur: 0.7, gain: 0.1, parts: [1, 2.4, 3.8] }); S.debris(t, 10, 0.3, 900, 3000, 0.05); },
  hndClapS(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.05, f: 1200 * k, q: 0.5, gain: 0.6 }); S.thump(t, { f0: 180 * k, f1: 34, dur: 0.4, gain: 0.64 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 2200, f1: 500, q: 0.6, gain: 0.36, attack: 0.003 }); hndIron(S, t + 0.02, 8, 0.2, 0.04); },
});
if (typeof clbIcons === 'function') clbIcons(A => {
  A.hndCov = { pal: { a: '#e6ecf0', b: '#6a7184', c: '#2b2e3c', d: '#ffae40' }, rows: ['.a.a.a.', 'abababa', 'bbbbbbb', 'bddbddb', 'bbbbbbc', '.bbbbc.', '..ccc..'] };
  A.hndUp = { pal: { a: '#ffffff', b: '#d8d0ff', c: '#8a7ac8' }, rows: ['...a...', '..aab..', '.aabbb.', 'a.ab..c', '..ab...', '.......', '.cbbbc.'] };
  A.hndSpot = { pal: { a: '#ffffff', b: '#b0a4f0', c: '#434859', d: '#1b1d28' }, rows: ['.ccccc.', 'ccacccd', 'cacabcd', 'ccaabad', 'cabaccd', 'ccacbcd', '.ddddd.'] };
});
