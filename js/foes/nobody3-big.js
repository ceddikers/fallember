'use strict';
// THE SECRET BOSS, FORM 3: TOO BIG (plan 51, section 6): a sword longer than the stage is tall, and he can't lift it. Blows: nobody3-moves.js.
// Everything comes from how far over it is (tbR: 0 standing, 90 down on the party's side, below 0 the other way round: -90 behind him, -180 straight down
// through the road, -270 coming up under you, -360 over the top, -450 behind him again) and where its grip is (tbAt). Loads after nobody3.js.

// ---------------------------------------------------------------- poses
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, bo: 1 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o), pk = { pk: 1, pl: 1 }, b = { fl: 0 };
  P.tbTurn = A(pk, { ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25 }); P.tbTurnB = A(P.tbTurn, b);
  // both arms round it; everything he has; and up it goes, his head, all the way to the top of it
  P.tbHug = A(b, { rHx: 14, rHy: -31, lHx: 14, lHy: -23, rt: 8, ff: 8, fb: -5, tip: 4, cl: 0.15 }); P.tbHeave = A(b, { rHx: 15, rHy: -28, lHx: 15, lHy: -21, rt: -20, hx: -5, drop: 6, ff: 10, fb: -9, tip: 34, ey: 1, cl: 0.3 }); P.tbLook = A(b, pk, { rt: -8, ff: 3, fb: -4, tip: -30, cl: 0.1 });
  P.tbRound = A(P.walk, b, { bo: 1, tip: 2 }); P.tbRoundB = A(P.walk, { bo: 1, tip: 2 });
  P.tbKickW = A(pk, { ff: -5, ffy: 18, fb: 1, drop: 3, rt: 14, hx: -2, tip: -4, cl: 0.2 }); P.tbKick = A(pk, { ff: 20, ffy: 26, fb: -4, rt: -28, hx: 3, lean: -1, tip: 20, cl: 1.2 }, W(118, -8, { wr: 25 }));
  P.tbWatch = A({ pl: 1, rHx: 9, rHy: -46, rt: 6, ff: 5, fb: -5, tip: -8, cl: 0.2 });
  P.tbCr = A({ rHx: -9, rHy: -20, lHx: -2, lHy: -19, rt: 24, drop: 9, ff: 7, fb: -7, tip: -16, cl: 0.4 }); P.tbHop = A({ rHx: -11, rHy: -30, lHx: 12, lHy: -36, rt: 6, ff: 9, ffy: 10, fb: -7, fby: 9, tip: -6, cl: 1.2 });
  // down it with his hands in his pockets; a boot out of the same slide; the other one, higher
  P.tbSl = A(pk, { rt: -14, hx: -4, drop: 6, ff: 14, fb: -8, tip: 14, cl: 1.2 }); P.tbK1w = A(pk, { rt: 8, hx: -2, drop: 4, ff: 2, ffy: 15, fb: -5, tip: 0, cl: 0.9 }); P.tbK1 = A(pk, { rt: -26, hx: 2, drop: 3, ff: 21, ffy: 22, fb: -6, tip: 20, cl: 1.5 }, W(112, 6, { wr: 25 }));
  P.tbK2w = A(pk, { rt: -8, hx: -1, drop: 3, ff: 4, ffy: 18, fb: -5, tip: 4, ey: 2, cl: 0.9 }); P.tbK2 = A(pk, { rt: -38, hx: 2, drop: 1, ff: 17, ffy: 34, fb: -5, tip: 30, ey: 2, cl: 1.5 }, W(92, -36, { wr: 27 }));
  P.tbUp = A({ rHx: -11, rHy: -22, lHx: 9, lHy: -46, rt: -10, ff: 7, ffy: 5, fb: -5, fby: 11, tip: -14, cl: 1.5 }); P.tbTuck = A(pk, { ff: 7, ffy: 14, fb: 1, fby: 12, drop: 3, rt: 30, tip: 14, cl: 1.4 }); P.tbSee = A({ rHx: -12, rHy: -34, lHx: 12, lHy: -38, rt: 8, ff: 5, ffy: 13, fb: -3, fby: 15, tip: 20, ey: 2, cl: 1.4 });
  P.tbStamp = A({ rHx: -13, rHy: -29, lHx: 13, lHy: -30, ff: 6, fb: -5, drop: 9, rt: 14, tip: 10, cl: 1.6 }); P.tbWait = A(pk, { ff: 4, fb: -4, rt: -8, tip: -28, cl: 0.2 });
  P.tbCt = A({ rHx: 3, rHy: -50, lHx: 7, lHy: -48, rt: -6, ff: 6, fb: -5, tip: -20, cl: 0.5 }); P.tbWd = A({ rHx: -13, rHy: -33, lHx: -9, lHy: -30, rt: -32, hx: 2, drop: 6, ff: 15, ffy: 2, fb: -7, tip: 22, cl: 0.4 });
  P.tbSwA = A({ rHx: 0, rHy: -14, lHx: 5, lHy: -15, rt: 22, hx: 1, drop: 10, ff: 13, fb: -11, tip: -10, cl: 1 }); P.tbSw = A({ rHx: 19, rHy: -29, lHx: 18, lHy: -25, rt: 16, hx: 6, drop: 6, ff: 16, fb: -12, tip: -10, ey: 2, cl: 1.6 });
  P.tbFol = A({ rHx: 5, rHy: -52, lHx: 8, lHy: -50, rt: -14, hx: 3, ff: 9, fb: -4, tip: -16, cl: 1.2 }); P.tbPull = A({ rHx: -13, rHy: -43, lHx: -8, lHy: -45, rt: -30, hx: 2, ff: 11, ffy: 5, fb: -3, tip: 4, cl: 0.6 }); P.tbHang = A({ rHx: -2, rHy: -52, lHx: 3, lHy: -52, rt: 0, ff: 4, fb: -3, tip: 16, cl: 0.1 });
  P.tbDu = A({ rHx: 8, rHy: -28, lHx: 13, lHy: -24, ff: 4, fb: -4, tip: 8, cl: 0.1 }); P.tbDuB = A({ rHx: 12, rHy: -23, lHx: 8, lHy: -30, ff: 4, fb: -4, tip: 8, cl: 0.1 }); P.tbRing = A({ rHx: 15, rHy: -30, lHx: 15, lHy: -26, rt: -4, drop: 3, ff: 9, fb: -8, tip: 8, ey: 1, sh: -1.5, cl: 0.4 });
}

// ---------------------------------------------------------------- where it all is
const TB_L = NobMetal.SH.hero.L, TB_G = 24, TB_END = { lift: 0.42, hang: 0.64, go: 1.3, flat: 1.5, sink: 1.72, home: 1.98 };
const tbEnd = a => (a.done ? (a.nobBrk ? a.nobBrk.def.k : a.blows.some(b => b.def.k === 'swung' && b.nobT != null) ? 'end' : 'early') : null), tbSh = (t, w = 1) => w * (Math.floor(t * 38) % 2 ? 1 : -1);
function tbS(a) {
  const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), p = { x: H.x - d * NobMetal.HOME.hero.back, y: H.y - 1 }, my = N.R.reduce((m, u) => m + u.y, 0) / N.R.length, rl = 90 + Math.asin(clamp((my + 3 - p.y) / TB_L, -0.3, 0.3)) / D2R, R = rl * D2R;
  const on = s => ({ x: p.x + d * s * Math.sin(R), y: p.y - s * Math.cos(R), up: 0 }), st = u => Math.abs(u.x - p.x) - 17; return (N.S0 = { d, p, rl, on, st, gx: on(TB_G).x - d * 13 });
}
// he stands here for the catch and the swing
const tbHand = (a, t) => nmHand(a, t, { x: 0, y: 0 });
function tbR(a, t) {
  const N = a.nb, G = BIG, S = tbS(a), q = tbEnd(a), E = a.done ? t - (a.lastL - a.t0) : -1, rl = S.rl; if (q === 'early') t = Math.min(t, a.lastL - a.t0);
  if (t < G.kick) return t > 0.82 && t < 1.12 ? tbSh(t, 0.5) + 0.5 : 0; if (t < G.fall) return rl * Math.pow((t - G.kick) / (G.fall - G.kick), 2.3) + 3 * Math.sin(Math.min(1, (t - G.kick) / 0.3) * Math.PI);
  if (t < N.S || q === 'plank') { const s = t - G.fall; return rl - (s < 0.5 ? 3.4 * Math.exp(-5 * s) * Math.abs(Math.sin(s * 13)) : 0) + (q === 'plank' && E < 0.7 ? tbSh(t, 0.8 * (1 - E / 0.7)) : 0); }
  const s = t - N.S; if (s < G.grab) return rl * Math.pow(1 - s / G.grab, 1.35); const h0 = Math.max(6, -tbHand(a, t).y), lay = Math.asin(Math.min(0.5, h0 / (TB_L - TB_G))) / D2R;
  if (s < G.go) return -(90 + lay) * Math.pow((s - G.grab) / (G.go - G.grab), 1.8); if (s < G.swing && !a.done) return lerp(-(90 + lay), -277, Math.pow((s - G.go) / (G.swing - G.go), 1.5));
  if (q === 'swung') return -277 + (E < 0.7 ? tbSh(t, 1.6 * (1 - E / 0.7)) : 7 * smooth(clamp((E - 0.7) / 0.2, 0, 1)));
  const Z = TB_END, fi = smooth(clamp((E - Z.lift) / (Z.hang - Z.lift), 0, 1)) * 15; if (E < Z.lift) { const k = E / Z.lift; return lerp(-277, -(450 + lay), k < 0.5 ? 0.6 * k / 0.5 : 0.6 + 0.4 * Math.pow((k - 0.5) / 0.5, 1.4)); }
  if (E < Z.go) return -(450 + Math.max(lay * (1 - fi / 15) + fi, fi)) - 1.2 * Math.sin((E - Z.hang) * 9) * (E > Z.hang ? Math.exp(-3 * (E - Z.hang)) : 0); return lerp(-465, -450, Math.pow(clamp((E - Z.go) / (Z.flat - Z.go), 0, 1), 2));
}
// the grip of it on the stage, how far over, and how flat
function tbAt(a, t) {
  const N = a.nb, G = BIG, S = tbS(a), d = S.d, q = tbEnd(a), E = a.done ? t - (a.lastL - a.t0) : -1, r = tbR(a, t); if (q === 'early') t = Math.min(t, a.lastL - a.t0); const s = t - N.S, sq = lerp(1, 0.6, smooth(clamp((r - 50) / 40, 0, 1)));
  const foot = (x, y) => { const R = r * D2R; return { x: x + d * TB_G * Math.sin(R), y: y - TB_G * Math.cos(R), r, sq }; }; if (t < N.S || q === 'plank') return foot(S.p.x, S.p.y);
  const o = NOB_WAY.nobBig(a, a.t0 + t), at = () => { const h = tbHand(a, t), f = d * (o.fl0 ? -1 : 1); return { x: o.x + h.x * 1, y: o.y - o.up + h.y, r, sq: 1 }; };
  if (s < G.grab) { const k = s / G.grab, A = foot(S.p.x, S.p.y), h = tbHand(a, N.S + G.grab), B = { x: S.gx + h.x, y: S.p.y + 1 + h.y }, dip = 7 * Math.sin(Math.min(1, s / 0.2) * Math.PI); return { x: lerp(A.x, B.x, smooth(k)), y: lerp(S.p.y, B.y, k) - 260 * s * (G.grab - s) + dip, r, sq: lerp(0.6, 1, clamp(k * 3, 0, 1)) }; }
  if (q === 'swung' && E > 0.7) { const z = at(), k = Math.pow(clamp((E - 0.7) / 0.2, 0, 1), 2); return { x: N.hx || (N.hx = z.x), y: lerp(N.hy || (N.hy = z.y), S.p.y - 4, k), r, sq: lerp(1, 0.6, k) }; }
  if (E > TB_END.lift) { const R = -(r + 450) * D2R, y = o.gy, k = clamp((E - TB_END.go) / (TB_END.flat - TB_END.go), 0, 1); return { x: o.tx + d * (TB_L - TB_G) * Math.cos(R), y: S.p.y - 2 - (TB_L - TB_G) * Math.sin(R), r, sq: lerp(1, 0.6, k) }; } return at();
}
NOB_WAY.nobBig = function (a, T) {
  const N = a.nb, G = BIG, S = tbS(a), d = S.d, H = a.actor, q = tbEnd(a); let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = a.done ? t - (a.lastL - a.t0) : -1, y = H.y, A = { x: H.x + d * -1, y, up: 0 }, B = { x: S.p.x - d * 19, y, up: 0 }, mix = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: 0 });
  if (t < 1.36) return mix({ x: H.x, y }, A, smooth(clamp((t - 0.2) / 0.25, 0, 1))); if (t < 1.8) return mix(A, B, smooth((t - 1.36) / 0.4)); if (t < G.fall + 0.14) return B;
  const L = N.R.map(S.st), n = L.length, P = S.on(66), bt = i => G.boot + G.gap * i; if (t < G.on) { const s = t - G.fall - 0.14, D = G.on - G.fall - 0.14, z = mix(B, P, s / D); z.up = nobArc(s, D, 0, 3, 620); return z; }
  // the one it fell across he gets to on it; the rest he leaves it for, boot first
  const by = i => { const u = N.R[i], z = S.on(L[i]), off = Math.abs(u.y - z.y) > 9; return { x: u.x - d * 17, y: off ? u.y + 1 : z.y + 1, up: off ? 11 : 3, off }; };
  if (t < N.e + G.jump || q === 'early' && t < N.S) {
    let i = 0; while (i < n && t >= bt(i)) i++; if (!i) { const k = clamp((t - G.on) / (bt(0) - G.on), 0, 1), e = k * (0.6 + 0.4 * k), z = S.on(lerp(66, L[0], e)), w = by(0), h = smooth(clamp((k - 0.55) / 0.45, 0, 1)); return { x: lerp(z.x, w.x, h), y: lerp(z.y + 1, w.y, h), up: lerp(3, w.up, h) }; }
    const p = by(i - 1), t0 = bt(i - 1) + 0.11; if (t < t0) return p; if (i < n) { const w = by(i), D = bt(i) - t0, k = (t - t0) / D, z = mix(p, w, smooth(k)); z.up = nobArc(t - t0, D, p.up, w.up, 760); return z; }
    const z = S.on(L[n - 1] + 12), k = clamp((t - t0) / (N.e + G.jump - 0.05 - t0), 0, 1), w = mix(p, z, smooth(k)); w.y = lerp(p.y, z.y + 1, smooth(k)); w.up = lerp(p.up, 3, k * k); return w;
  }
  const Q = S.on(TB_G), J = S.on(L[n - 1] + 12); if (t < N.S) { const s = t - N.e - G.jump, D = G.air, z = mix(J, Q, s / D); z.y += 1; z.up = nobArc(s, D, 3, 3, 560); return z; }
  if (q === 'plank') { const k = smooth(clamp((E - 1.25) / 0.55, 0, 1)); return { x: lerp(Q.x, H.x, k) + (E < 0.6 ? tbSh(t, 1) : 0), y: lerp(Q.y + 1, y, k), up: 3 * (1 - clamp((E - 0.75) / 0.2, 0, 1)) }; }
  const s = t - N.S, C = { x: S.gx, y, up: 0 }, Z = TB_END; if (s < G.grab) return mix({ x: Q.x, y: Q.y + 1 }, C, smooth(clamp((s - 0.22) / 0.3, 0, 1)));
  if (q === 'swung') return { x: lerp(C.x, H.x, smooth(clamp((E - 1.25) / 0.55, 0, 1))) + (E < 0.65 ? tbSh(t, 1.2 * (1 - E / 0.65)) : 0), y, up: 0 }; if (E <= Z.lift) return C;
  // the point is in the road behind him, a long way off, and the rest of it is still coming: up he goes
  const l0 = (TB_L - TB_G), h0 = tbHand(a, N.W + Z.lift - 0.001), r0 = Math.asin(Math.min(0.5, (-h0.y - 2) / l0)), tx = C.x + h0.x - d * l0 * Math.cos(r0); const R = -(tbR(a, Math.min(t, N.W + Z.go)) + 450) * D2R, h = tbHand(a, Math.min(t, N.W + Z.go)), gx = tx + d * l0 * Math.cos(R), gy = l0 * Math.sin(R), z = { x: gx - h.x, y, up: Math.max(0, gy + 1 + h.y), tx };
  if (E > Z.go) { const k = clamp((E - Z.go) / 0.17, 0, 1), w = smooth(clamp((E - 2.3) / 0.6, 0, 1)); z.up *= 1 - k * k; z.x = lerp(z.x, H.x, w); } return z;
};
NobMetal.AT.nobBig = function (a, t, u) {
  if (!a.nb) return { home: 9 }; const N = NobMetal, S = tbS(a), q = tbEnd(a), E = a.done ? t - (a.lastL - a.t0) : -1, D = q === 'end' ? [TB_END.sink, TB_END.home] : q === 'plank' ? [0.85, 1.1] : q === 'swung' ? [1.0, 1.25] : [1e9, 1e9]; if (t < BIG.kick && !a.done) { if (t < 0.8) return { home: 9 }; }
  if (E > D[1]) return { home: E - D[1] }; const z = tbAt(a, t), sk = smooth(clamp((E - D[0]) / (D[1] - D[0]), 0, 1)), low = Math.min(...N_ROWS(a)); const s = t - a.nb.S, up = t > a.nb.S && q !== 'plank';
  return { k: 'hero', x: z.x, y: z.y + sk * 26, s: TB_G, an: -90 + S.d * z.r, sq: z.sq, floor: up || sk > 0 ? S.p.y + (up && z.r > -180 && z.r < -100 ? 2 : 4) : t < BIG.fall ? S.p.y : null, row: t > BIG.kick && t < a.nb.S + 0.1 || q === 'plank' ? low - 1 : u.y - 1.5 };
};
const N_ROWS = a => a.nb.R.map(u => u.y).concat(a.actor.y);

// ---------------------------------------------------------------- and where you are
NOB_TOSS.nobBig = function (a, T, u) {
  const N = a.nb, d = View.dirOf(a.actor), b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, k = b.def.k, ok = nobSafe(b), fly = BIG.swing;
  if (k === 'fell') { if (u.down) return null; if (ok) { const w = castBump(s, 0, 0.35, 0.05, 0.25); return w > 0.02 ? { x: 0, up: 5 * w, roll: 0, pose: null } : null; } const D = 0.34, z = 1 - smooth(clamp((s - D - 0.28) / 0.3, 0, 1)); return s < D ? { x: d * 4 * s / D, up: nobArc(s, D, 0, 0, 1100), roll: d * 22 * Math.sin(s / D * Math.PI), pose: 'hurt' } : z > 0.02 ? { x: d * 4 * z, up: 0, roll: 0, pose: 'kneel', w: z } : null; }
  if (k === 'boot') { if (u.down || ok) return null; const w = castBump(s, 0, 0.46, 0.04, 0.34); return w > 0.02 ? { x: d * 13 * w, up: 5 * w, roll: d * 24 * w, pose: 'hurt', w } : null; }
  // the other end of it, up under you: as high as the screen, and on your way down when he has got it swinging
  if (k === 'plank') {
    if (ok) { const D = 0.4; return s < D ? { x: 0, up: nobArc(s, D, 0, 0, 900), roll: 0, pose: null } : null; } const i = N.R.indexOf(u), X = d * (4 + 9 * i), ro = q => d * (40 + 620 * q), K = a.nobBrk, h = q => nobArc(q, fly, 4, 22, 390 + 30 * i);
    if (u.down) { const D = 1.5, q = s / D; return q >= 1 ? null : { x: X * Math.sin(q * Math.PI), up: nobArc(s, D, 0, 0, 390), roll: d * 720 * smooth(q), pose: 'hurt' }; }
    if (K && K.nobT != null && T >= K.nobT && K.def.k === 'swung') { const z = T - K.nobT, D = 0.34, q = z / D; return q >= 1 ? null : { x: X * (1 - q), up: h(fly) * (1 - q * q), roll: lerp(ro(1), d * 720, smooth(q)), pose: q < 0.5 ? 'hurt' : null }; }
    const q = Math.min(1, s / fly); return { x: X * q, up: Math.max(0, h(Math.min(s, fly))), roll: ro(q), pose: 'hurt' }; }
  const p = a.blows.find(z => z.tgt === u && z.def.k === 'plank'), air = p && p.nobT != null && !nobSafe(p), i = N.R.indexOf(u), x0 = air ? d * (4 + 9 * i) : 0, h0 = air ? 22 : 0, r0 = air ? d * 660 : 0; if (ok) { const D = 0.36, q = s / D; return q >= 1 ? null : { x: lerp(x0, 0, smooth(q)) - d * -7 * Math.sin(q * Math.PI), up: h0 * (1 - q * q), roll: lerp(r0, air ? d * 720 : 0, smooth(q)), pose: null }; }
  const D = 1.25, q = s / D, X = d * 46; if (q < 1) return { x: lerp(x0, X, easeOut(q)), up: nobArc(s, D, h0, u.down ? 0 : -14, 800), roll: lerp(r0, d * (u.down ? 1080 : 1170), q), pose: 'hurt' }; if (u.down) return null;
  const z = s - D, j = 5 * Math.max(0, Math.sin(Math.min(1, z / 0.2) * Math.PI)); if (z < 0.5) return { x: X, up: -14 + j, roll: d * 90, pose: 'hurt' }; const w = (z - 0.5) / 0.46; return w >= 1 ? null : { x: X * (1 - smooth(w)), up: -14 * (1 - w) + 20 * Math.sin(w * Math.PI), roll: d * lerp(90, 0, smooth(Math.min(1, w * 1.4))), pose: w < 0.5 ? 'hurt' : null };
};

// ---------------------------------------------------------------- the camera, and what comes off it
{
  const big = a => a && a.nb && a.nb.id === 'big', st0 = ART.nobody.state;
  ART.nobody.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); if (!(a && a.actor === v.u && big(a))) return; const N = a.nb, s = View.dispTime(a, t) - a.t0, j = s - N.e - BIG.jump, d = View.dirOf(v.u);
    if (j > 0.12 && s < N.S - 0.3) { const D = BIG.air - 0.42; p.roll = -d * 720 * smooth(clamp((j - 0.12) / D, 0, 1)) % 360; p.piv = 24; } if (s > BIG.on - 0.4 && s < N.S + 0.2) v.ord = { t, y: Math.max(...N_ROWS(a)) + 1 };
  };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) {
    if (!big(a)) return cam0.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const N = a.nb, G = BIG, S = tbS(a), q = tbEnd(a), s = V.dispTime(a, t) - a.t0, E = a.done ? s - (a.lastL - a.t0) : -1, d = S.d, o = NOB_WAY.nobBig(a, a.t0 + s), wide = { x: AW / 2, y: AH / 2, z: 1 }, mid = N.R.reduce((m, u) => m + u.x, 0) / N.R.length;
    // [from, to, what it looks at]
    const K = [[0, 0, c], [0.15, 0.7, { x: S.p.x + d * 4, y: a.actor.y - 50, z: 1.75 }], [1.9, 2.3, wide], [G.fall + 0.1, G.on, { x: lerp(mid, S.p.x, 0.35), y: a.actor.y - 34, z: 1.3 }], [N.e + 0.15, N.e + 0.8, { x: AW / 2, y: AH / 2 + 4, z: 1.06 }], [N.S, N.S + 0.15, wide]]; if (q === 'end') K.push([N.W + 0.5, N.W + 0.9, { x: lerp(AW / 2, o.x, 0.4), y: a.actor.y - 52, z: 1.3 }], [N.W + 2.2, N.W + 3, c]); else if (a.done) K.push([a.lastL - a.t0 + 0.5, a.lastL - a.t0 + 1.2, c]);
    let z = c; for (const [f, g, w] of K) if (s >= f) { const k = g > f ? smooth(clamp((s - f) / (g - f), 0, 1)) : 1; z = { x: lerp(z.x, w.x, k), y: lerp(z.y, w.y, k), z: lerp(z.z, w.z, k) }; } return z;
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act; if (!big(a) || a.actor.side !== 'enemy') return r; const N = a.nb, G = BIG, S = tbS(a), u = a.target, d = S.d, Sp = (id, at) => Sfx.play(id, at), dust = (x, y, n, at = 0) => { for (const q of [1, -1]) Fx.dust({ x, y, dir: q, n, t0: e.t + at }); };
    if (e.type === 'act') { Sp('nobGrip', 0.42); Sp('tbStrain', 0.8); Sp('tbStrain', 1.0); dust(S.p.x, S.p.y, 3, 0.84); Sp('nobKick', G.kick); Sp('tbTip', G.kick + 0.1); Sp('tbFall', G.kick + 0.5); Sp('tbSlide', G.on); Fx.kind('tbShade', { a, t0: a.t0 + G.kick, life: 1.2 }); Fx.kind('tbWind', { a, t0: a.t0 + G.kick, life: 14 }); Fx.kind('tbSpark', { a, t0: a.t0 + G.on, life: 4 }); Sp('nobCloth', N.e + G.jump); Sp('tbWhirl', N.S + 0.04); Sp('nobGrip', N.S + G.grab); Sp('nmThud', N.S + G.go); Sp('tbPlow', N.S + G.go); this.nmShake = [{ t: a.t0 + N.S + G.go, amp: 5 }]; return r; }
    if (e.type === 'nobStop') { Sp('nmRing'); Sp('nmGrow', 1.2); return r; } if (e.type !== 'land') return r; const k = e.blow.def.k, hit = !nobSafe(e.blow);
    if (k === 'fell' && !N.f1) { N.f1 = 1; for (let i = 0; i < 9; i++) { const z = S.on(30 + i * 40); dust(z.x, z.y, 7, 0.012 * i); if (i % 2) Fx.kind('nobShards', { x: z.x, y: z.y - 2, floorY: z.y + 6, d: i % 4 === 1 ? 1 : -1, n: 4, seed: i + 20, t0: e.t + 0.012 * i, life: 1 }); } for (const i of [110, 235, 345]) { const z = S.on(i); Fx.kind('nobCrack', { x: z.x, y: z.y + 2, r: 74, n: 6, seed: i, t0: e.t, life: 3 }); } this.shake = { t0: e.t, amp: 14, down: true, len: 0.55 }; Sp('nobQuake'); Sp('nmRing', 0.02); }
    if (k === 'boot') { Sp('nobKick'); Fx.kind('nobBurst', { x: u.x - d * 5, y: u.y - 27, d, t0: e.t, life: 0.34, r: 36, seed: e.blow.i + 2 }); this.shake = { t0: e.t, amp: 4, dir: d, len: 0.2 }; }
    if (k === 'plank') { if (!N.f2) { N.f2 = 1; dust(S.on(TB_G).x, S.p.y, 8); Sp('nobFlat'); Sp('tbBoing'); this.shake = { t0: e.t, amp: 9, down: true, len: 0.35 }; } if (hit) { Fx.kind('nobLift', { x: u.x, y: u.y, t0: e.t, life: 0.6, h: 96, seed: e.blow.i }); dust(u.x, u.y, 6); Sp('nobLift'); } }
    if (k === 'swung') { if (!N.f3) { N.f3 = 1; Sp('nobQuake'); Sp('nobKick'); Fx.kind('tbGash', { x0: S.gx - d * 150, x1: Math.min(...N.R.map(q => q.x)) - 20, y: S.p.y + 2, d, t0: e.t - 0.3, life: 3.4 }); this.shake = { t0: e.t, amp: 14, dir: d, len: 0.5 }; if (!a.nobBrk) { Sp('tbWhirl', 0.06); Sp('nobQuake', TB_END.lift); Sp('nobCloth', TB_END.go); Sp('nobFlat', TB_END.go + 0.17); Sp('nmThud', TB_END.flat); Sp('nobWet', TB_END.sink); this.nmShake = [{ t: e.t + TB_END.lift, amp: 8 }, { t: e.t + TB_END.flat, amp: 4 }]; for (let i = 0; i < 4; i++) dust(S.p.x - d * (60 + 40 * i), S.p.y, 7, TB_END.lift + 0.03 * i); dust(S.gx, S.p.y, 6, TB_END.go + 0.17); for (let i = 0; i < 5; i++) dust(S.gx - d * 50 * i, S.p.y, 5, TB_END.flat); } } if (hit) { Fx.kind('nobBurst', { x: u.x, y: u.y - 34, d, an: d < 0 ? -125 : -55, t0: e.t, life: 0.44, r: 54, seed: e.blow.i }); dust(u.x + d * 46, u.y, 8, 1.25); Sp('nobFlat', 1.25); this.nobThud = { t: e.t + 1.25 }; } }
    return r;
  };
}
Object.assign(FX_KINDS, {
  // where it is going to come down
  tbShade(q, e, u, dt) { const a = e.a; if (View.F.act !== a || a.done) { e.life = 0; return; } const t = nmNow(a), S = tbS(a), k = clamp((t - BIG.kick - 0.15) / 0.85, 0, 1); if (k <= 0 || t > BIG.fall) return; q.save(); q.globalAlpha = 0.12 + 0.42 * k * k; q.fillStyle = '#06040c'; for (let s = 0; s < TB_L; s += 2) { const z = S.on(s), w = (s < 60 ? 3 : s > 340 ? (TB_L - s) / 3.4 : 10) * (0.5 + 0.5 * k); q.fillRect(Math.round(z.x), Math.round(z.y - w), 2, Math.round(w * 2)); } q.restore(); },
  // the air it goes through: streaks along the way the blade came, thick near the point
  tbWind(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = nmNow(a), N = a.nb, S = tbS(a), E = a.done ? t - (a.lastL - a.t0) : -1; if (a.nobBrk || E > 0.6 || t > BIG.fall + 0.08 && t < N.S) return; const C = ['#f4f2f6', '#a8a4b8', '#5e5a72'], P = []; for (let i = 0; i < 15; i++) { const z = t - i * 0.008; P.push(z < BIG.kick ? null : tbAt(a, z)); }
    for (let i = 0; i < 14; i++) { const A = P[i], B = P[i + 1]; if (!A || !B) continue; const w = Math.abs(A.r - B.r); if (w < 0.55 || w > 60) continue; for (const [l, th] of [[346, 2], [330, 1], [300, 1], [262, 2], [215, 1], [160, 1], [110, 1]]) { const f = z => [z.x + S.d * l * Math.sin(z.r * D2R), z.y - l * Math.cos(z.r * D2R)], [x0, y0] = f(A), [x1, y1] = f(B), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k < n; k++) { const y = lerp(y0, y1, k / n); if (y > S.p.y + 3 || hash2(i * 3 + (k >> 4), l, 9) < 0.15 + i / 20) continue; q.fillStyle = l === 346 || l === 215 ? nobOilC(i >> 2) : C[Math.min(2, Math.floor(i / 5))]; q.fillRect(Math.round(lerp(x0, x1, k / n)), Math.round(y), th, th); } } }
    // ploughing through the road: where the edge of the ground is, stones
    const s = t - N.S - BIG.go; if (s > 0 && s < 0.5) for (let i = 0; i < 46; i++) { const h = k => hash2(i, 31, k), at = 0.3 * i / 46, z = s - at; if (z < 0) continue; const X = S.gx - S.d * lerp(140, -230, i / 46) + (h(1) - 0.5) * 24 + S.d * 60 * z, Y = S.p.y - (130 + 150 * h(2)) * z + 520 * z * z; if (Y > S.p.y + 3) continue; nobRock(q, X, Y, (i + Math.floor(z * 16)) & 3, i % 3 ? 1 : 0); }
  },
  // his boots on it
  tbSpark(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = nmNow(a), N = a.nb; for (let i = 0; i < 40; i++) { const n = Math.floor(t * 70) - i, z = t - n / 70; if (z < 0 || z > 0.34 || n / 70 < BIG.on || n / 70 > N.e + 0.1) continue; const p = NOB_WAY.nobBig(a, a.t0 + n / 70), w = NOB_WAY.nobBig(a, a.t0 + n / 70 - 0.03); if (Math.hypot(p.x - w.x, p.y - w.y) < 1) continue; const h = k => hash2(n, 8, k), d = View.dirOf(a.actor), x = p.x - d * (8 + (50 + 110 * h(1)) * z), y = p.y - 2 - (30 + 70 * h(2)) * z + 260 * z * z; q.fillStyle = h(3) < 0.4 ? '#ffffff' : nobOilC(n); q.fillRect(Math.round(x), Math.round(y), z < 0.12 ? 3 : 2, 1); } },
  // and what it left: a furrow, the width of the stage, its near lip pale
  tbGash(q, e, u, dt) { const k = clamp(dt / 0.34, 0, 1), L = e.x0 > e.x1 ? [e.x0, e.x1] : [e.x1, e.x0], x1 = lerp(L[0], L[1], k), al = clamp((1 - u) / 0.25, 0, 1); q.save(); q.globalAlpha = al; for (let x = Math.round(x1); x < L[0]; x++) { const m = (x - L[1]) / (L[0] - L[1]), w = 4.5 * Math.sin(Math.PI * clamp(m, 0.02, 0.98)) + 1.5 * hash2(x >> 2, 4, 6), y = Math.round(e.y + 2 * hash2(x >> 3, 2, 5)); q.fillStyle = '#7d68a2'; q.fillRect(x, y + Math.round(w), 1, 1); q.fillStyle = '#0e0918'; q.fillRect(x, y - Math.round(w * 0.4), 1, Math.round(w * 1.4)); } q.restore(); },
});
FX_FLOOR.add('tbShade'); FX_FLOOR.add('tbGash');
Object.assign(SOUNDS, {
  tbStrain(S, t) { S.tone(t, 0.14, { type: 'sawtooth', f0: 92, f1: 78, gain: 0.05, attack: 0.02 }); S.burst(t, { dur: 0.1, f: 320, f1: 220, type: 'lowpass', gain: 0.16 }); },
  tbTip(S, t) { for (let i = 0; i < 5; i++) S.burst(t + 0.1 * i + 0.02 * i * i, { dur: 0.07, f: 260 - 20 * i, q: 3, gain: 0.16 }); },
  tbFall(S, t) { S.swish(t, { dur: 0.64, f0: 160, fp: 1500, f1: 900, q: 0.6, gain: 0.34, peak: 0.92, pan: -0.3 }); S.tone(t, 0.62, { type: 'triangle', f0: 260, f1: 84, gain: 0.06, attack: 0.1 }); },
  tbSlide(S, t) { S.swish(t, { dur: 1.5, f0: 2200, fp: 3400, f1: 2600, q: 2.4, gain: 0.1, peak: 0.3, pan: -0.3 }); S.tone(t, 1.3, { type: 'sawtooth', f0: 620, f1: 880, gain: 0.014, attack: 0.05 }); },
  tbBoing(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 110, f1: 320, gain: 0.14, attack: 0.004 }); S.tone(t + 0.02, 0.5, { type: 'triangle', f0: 220, f1: 660, gain: 0.05, attack: 0.004 }); },
  tbWhirl(S, t) { S.swish(t, { dur: 0.6, f0: 300, fp: 1300, f1: 260, q: 0.6, gain: 0.28, peak: 0.4, pan: 0.1 }); },
  tbPlow(S, t) { S.burst(t, { dur: 0.34, f: 420, f1: 180, type: 'lowpass', gain: 0.5 }); S.thump(t + 0.04, { f0: 90, f1: 30, dur: 0.4, gain: 0.5 }); S.swish(t, { dur: 0.36, f0: 500, fp: 2600, f1: 1200, q: 0.8, gain: 0.26, peak: 0.85 }); },
});
