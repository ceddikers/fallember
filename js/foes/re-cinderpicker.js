'use strict';
// AREAS 1 TO 3, AGAIN: the Cinder Picker (docs/plan/90-areas-1-to-3-again.md). Loaded last. Rules: cinderpicker-moves.js, body: cinderpicker.js, sounds: cinderpicker-fx.js.
//
// Whatever falls from the sky is hers first. Low knees, quick feet, and an ember that has to keep moving or it burns through. What she hits with is the
// ember itself: a lump with a violet-black crust and fire in its cracks. Thrown, it skips over the flags like a flat stone over water, and every time it
// touches, the seams of the floor light up. Fling: she goes right round on her heel with it, twice, and lets go.

for (const id of ['cdrScoop', 'cdrFling', 'cdrFlat', 'cdrHand']) FOE_SHAPES[id] = () => {};
const RECD = { crust: ['#0e0812', '#241530', '#42284e', '#745084'], fire: ['#3a0c06', '#8a260a', '#d2540e', '#ff962a', '#ffd070'], soot: ['#08060a', '#151017', '#261c26', '#3e2e38'] };
CDR_HEAD.forEach((r, i) => { CDR_HEAD[i] = r.replace('wwww', 'SSSs'); });          // (eyes only)

// ================================================================ the body: the pan is a third bigger, black outside and red inside once there's something in it
{
  const L = CDR_L, W = 19;
  cdrPan = function (G, p, R, t) {
    const { u } = G, s = clamp(G.ux * 3, -1, 1), D = (s < 0 ? -1 : 1) * Math.max(1.6, Math.abs(s) * 7), n = Math.ceil(p.pan - 0.01), up = -D / 7;
    prPart(); prCap(u(-16), u(L), 1.3, 1.1, R.wood); prLine(u(-14, -0.6), u(L - 1, -0.6), R.wood.l, true); prPart(); prCap(u(L - 6), u(L + 2, 0.6), 1.8, 1.7, R.iron);
    if (p.pf > 0.3) {          // its black bottom, or the hollow of it
      const c = u(L + W * 0.5, 0), rx = Math.max(5, W * G.len * 0.55), ry = lerp(3.4, 8.6, p.pf), N = 20, ring = k => Array.from({ length: N }, (_, i) => { const an = i / N * TAU, x = Math.cos(an) * rx * k, y = Math.sin(an) * ry * k; return { x: c.x + x * G.ux - y * G.uy, y: c.y + x * G.uy + y * G.ux }; });
      prPart(); prPoly(ring(1), R.iron, 0.6); prPart(); prNoRim(); prPoly(ring(0.76), R.ironIn, 0.7); for (const [x, y] of [[-3, 1], [2, -2], [4, 3], [-1, -4]]) prDot(clbOff(c, x, y), R.iron.l); return;
    }
    for (let i = 0; i < Math.min(2, n); i++) { const c = u(L + W * (i ? 0.7 : 0.34), up * (2.6 + 0.6 * Math.sin(t * 5 + i * 2))); clbEmber(c, 3.4, 1); for (let g = 0; g < 7; g++) { const a = hash2(g, i, 5) * TAU, r = 1.6 + 2.2 * hash2(g, i, 6); clbSpeck({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }, PK(RECD.crust[g % 3]), 0, true); } }
    prPart(); prPoly([u(L, up), u(L + W, up), u(L + W - 1.6, up + D * 0.62), u(L + W - 5.5, up + D * 0.98), u(L + 5, up + D * 0.98), u(L + 1.6, up + D * 0.62)], R.iron, 0.8);
    if (n) { prLine(u(L + 1, up + D * 0.1), u(L + W - 1, up + D * 0.1), CLB_G[3], true); prLine(u(L + 2, up + D * 0.28), u(L + W - 2, up + D * 0.28), CLB_G[1], true); } prLine(u(L, up), u(L + W, up), n ? CLB_G[4] : R.iron.h, true); prLine(u(L + 4, up + D * 0.7), u(L + W - 5, up + D * 0.7), R.iron.l, true);
  };
  // the pan is behind her for the far half of a turn
  const r0 = cdrRig; cdrRig = function (p) { const G = r0(p), y = ((p.yw % 360) + 360) % 360; if (y > 185 && y < 355) G.behind = true; return G; };
}

// ================================================================ how she stands and goes
{
  const P = CDR_POSES, set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^(F|Sag|In)?(6[23]b?|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); };
  for (const k of ['idle', 'home']) Object.assign(P[k], { drop: 5, lean: 6, ff: 13, fb: -11, tip: 2, rHx: -6, rHy: -30, wa: -150, lHx: 15, lHy: -25 });
  set('scRun', { drop: 6, lean: 13, rHx: -11, rHy: -22, wa: -176 }); set('scSet', { drop: 10, lean: 12, ff: 15, fb: -15 }); set('flDone', { ff: 26, fb: 6, fby: 0 });
  const L = {
    // Scoop: her hand all but on the stones, one leg out, the pan flat behind her; under it without stopping; once round with it; and up through them
    reCdLow: { adv: 1, go: 1, drop: 10, lean: 17, tip: 10, rHx: -13, rHy: -17, wa: 176, lHx: 15, lHy: -13 },
    reCdSlide: { adv: 1, drop: 14, lean: -3, tip: 6, ff: 24, fb: -9, rHx: -14, rHy: -13, wa: 172, lHx: 12, lHy: -20 },
    reCdDip: { adv: 1, drop: 13, lean: 13, tip: 16, ff: 25, fb: -13, rHx: 11, rHy: -17, wa: 14, tw: 1 },
    reCdUnder: { adv: 1, drop: 7, lean: 8, tip: 2, ff: 17, fb: -13, rHx: 14, rHy: -25, wa: -14, tw: 1 },
    reCdRound: { adv: 1, go: 0.7, drop: 7, lean: 3, tip: 4, ff: 11, fb: -11, rHx: 9, rHy: -26, wa: -3, tw: 1 },
    reCdLoad: { adv: 1, drop: 13, lean: -7, tip: 8, ff: 14, fb: -17, rHx: -12, rHy: -14, wa: 166, tw: 1 },
    reCdUp: { adv: 1, drop: 1, lean: 9, tip: -10, ff: 21, fb: -17, rHx: 17, rHy: -37, wa: -50, tw: 1 },
    reCdUpF: { adv: 1, drop: -2, lean: 1, tip: -18, ff: 18, fb: -13, fby: 5, rHx: 9, rHy: -50, wa: -98, tw: 1 },
    // Fling: a look at what she's got; arms and pan in one line, leaning out against it; round, and round; and it goes
    reCdLook: { drop: 6, lean: 8, tip: 16, rHx: 8, rHy: -23, wa: -8, tw: 1, ff: 13, fb: -11 },
    reCdLean: { drop: 9, lean: -13, tip: -4, rHx: -14, rHy: -28, wa: -172, tw: 1, ff: 17, fb: -11 },
    reCdTurn: { drop: 8, lean: -7, tip: 2, rHx: 15, rHy: -28, wa: -3, tw: 1, ff: 10, fb: -10 },
    reCdLet: { drop: 9, lean: 14, tip: 4, rHx: 19, rHy: -25, wa: 4, tw: 1, ff: 24, fb: -17 },
    reCdLetF: { drop: 11, lean: 17, tip: 10, rHx: 12, rHy: -22, wa: 30, tw: 0.6, ff: 22, fb: -16, fby: 6, lHx: -4, lHy: -22 },
    // Pan Flat: wound up behind her own back; off the hip and through; then right up in the air, bent like a bow, and down on them
    reCdCoil: { adv: 1, drop: 9, lean: -9, tip: 6, ff: 12, fb: -16, rHx: -13, rHy: -22, wa: 2, yw: 172, pf: 0.5, tw: 1 },
    reCdBack: { adv: 1, drop: 6, lean: 12, tip: 2, ff: 22, fb: -16, rHx: 17, rHy: -26, wa: -4, yw: 14, pf: 1, tw: 1 },
    reCdBackF: { adv: 1, drop: 5, lean: 8, tip: -6, ff: 20, fb: -13, fby: 4, rHx: 10, rHy: -30, wa: -8, yw: -56, pf: 0.7, tw: 1 },
    reCdGather: { adv: 1, drop: 14, lean: 7, tip: 8, ff: 12, fb: -12, rHx: 5, rHy: -22, wa: -60, tw: 1 },
    reCdLeap: { adv: 1, air: 30, drop: 0, lean: -12, tip: -14, ff: -4, fb: -17, ffy: 10, fby: 15, rHx: -9, rHy: -51, wa: -168, tw: 1 },
    reCdLand: { adv: 1, drop: 13, lean: 18, tip: 14, ff: 21, fb: -17, rHx: 15, rHy: -25, wa: 18, tw: 1 },
    reCdLandF: { adv: 1, drop: 16, lean: 19, tip: 20, ff: 22, fb: -16, rHx: 14, rHy: -19, wa: 14, tw: 1 },
    // Hot Handful: hand, back, knee, shoulder; and she's under it when it comes down
    reCdH0: { lf: 1, drop: 6, lean: 3, tip: 4, lHx: 14, lHy: -27, ff: 13, fb: -10 },
    reCdH1: { drop: 9, lean: 10, tip: 16, lHx: -13, lHy: -20, ff: 15, fb: -10, rHx: -8, rHy: -34 },
    reCdH2: { lf: 1, drop: 4, lean: -6, tip: 10, lHx: 4, lHy: -39, ff: 15, ffy: 15, fb: -8 },
    reCdH3: { lf: 1, drop: 10, lean: 2, tip: -4, lHx: 7, lHy: -32, ff: 14, fb: -13 },
    reCdH4: { lf: 1, drop: 0, lean: -12, tip: -24, lHx: 6, lHy: -56, ff: 9, ffy: 12, fb: -9 },
    reCdH5: { lf: 1, drop: 6, lean: 14, tip: 2, lHx: 22, lHy: -34, ff: 23, fb: -16 },
    reCdH6: { lf: 1, drop: 10, lean: 17, tip: 10, lHx: 13, lHy: -17, ff: 22, fb: -15, fby: 5 },
    reCdShake: { lf: 1, drop: 7, lean: 5, tip: 14, lHx: 11, lHy: -30, ff: 13, fb: -11 },
    reCdHurt: { drop: 7, lean: -14, tip: -14, ff: 16, fb: -9, ffy: 5, rHx: 9, rHy: -32, wa: -12, yw: 60, lHx: -8, lHy: -34 },
    reCdSky: { drop: 5, lean: 2, tip: -20, rHx: -5, rHy: -31, wa: -146, lHx: 13, lHy: -28, ff: 13, fb: -11 },
  };
  rePoses(['cinderpicker'], CDR_BASE, L);
  reKeys('cdrScoop', { lead: [[0.12, 'scSet', 0.12], [0.56, 'reCdLow', 0.42, 'lin'], [0.72, 'reCdSlide', 0.15, 'out'], [0.87, 'reCdDip', 0.13, 'in'], [1.0, 'reCdUnder', 0.12, 'out'], [1.08, 'reCdRound', 0.1], [1.36, 'reCdRound', 0.1], [1.54, 'reCdLoad', 0.17, 'out']], blows: [[[0, 'reCdUp', 0.13, 'in'], [0.16, 'reCdUpF', 0.15, 'out'], [0.28, 'reCdUpF', 0.1]]] });
  reKeys('cdrFling', { lead: [[0.24, 'reCdLook', 0.22], [0.48, 'reCdLean', 0.2, 'out'], [0.6, 'reCdTurn', 0.1, 'in'], [1.0, 'reCdTurn', 0.1]], blows: [[[-0.36, 'reCdLet', 0.1, 'in'], [-0.16, 'reCdLetF', 0.18, 'out']], [[-0.6, 'reCdTurn', 0.18], [-0.36, 'reCdLet', 0.1, 'in'], [-0.14, 'reCdLetF', 0.2, 'out']]] });
  reKeys('cdrFlat', { lead: [[0.12, 'scSet', 0.12], [0.62, 'scRun', 0.5, 'lin'], [0.96, 'reCdCoil', 0.32, 'out']], blows: [[[0, 'reCdBack', 0.14, 'in'], [0.14, 'reCdBackF', 0.14, 'out']], [[-0.38, 'reCdGather', 0.18], [-0.14, 'reCdLeap', 0.22, 'out'], [0, 'reCdLand', 0.13, 'in'], [0.14, 'reCdLandF', 0.12, 'out']]] });
  reKeys('cdrHand', { lead: [[0.3, 'hhDip', 0.28], [0.5, 'reCdH0', 0.18, 'out'], [0.8, 'reCdH1', 0.2], [1.1, 'reCdH2', 0.2], [1.32, 'reCdH3', 0.18], [1.46, 'reCdH4', 0.13, 'out'], [1.58, 'reCdH4', 0.1]], blows: [[[-0.28, 'reCdH5', 0.12, 'in'], [-0.1, 'reCdH6', 0.18, 'out']]], tail: [[0.3, 'reCdShake', 0.26], [0.86, 'reCdShake', 0], [1.14, 'idle', 0.28]] });
}

// ================================================================ what she hits with
FX_FLOOR.add('reCdLip');
// one of the thrown lumps: faceted, violet-black, fire in its cracks      (x, y: its middle, R, an: how far it has turned, hot 0..1)
const reCdLump = (q, x, y, R, an, hot, sd = 1) => { const r = Math.ceil(R) + 1, c = Math.cos(an), s = Math.sin(an), C = RECD.crust, F = RECD.fire; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = i * c + j * s, b = j * c - i * s, A = Math.atan2(b, a), k = Math.floor((A + 3.15) / 6.3 * 7), d = Math.hypot(a, b * 1.15) / (R * (0.86 + 0.24 * hash2(k, 1, sd))); if (d > 1) continue; const crack = Math.abs(((A + 3.15) / 6.3 * 7) % 1 - 0.5) > 0.36 || Math.abs(d - 0.52) < 0.13 && hash2(k, 4, sd) > 0.4; fxPx(q, Math.round(x + i), Math.round(y + j), crack && hot > 0.1 && d < 0.94 ? F[clamp(Math.round(hot * 4 - d * 1.4 + 0.6), 1, 4)] : C[j < -R * 0.3 ? 3 : j < R * 0.25 ? 2 : d > 0.86 ? 0 : 1]); } };
// on its way: from the pan, down onto the flags, three times off them, and up into them      { P(t) → {x, y}, r, dir, t0, life }
FX_KINDS.reCdSkip = (q, e, u, dt, t) => { const F = RECD.fire, p = e.P(t); for (let i = 26; i > 0; i--) { const T = t - i * 0.0042; if (T < e.t0) continue; const b = e.P(T), k = 1 - i / 27, w = Math.max(1, Math.round(e.r * 1.7 * k * (0.75 + 0.5 * hash2(i, Math.floor(t * 40), 3)))), y = Math.round(b.y - w / 2), x = Math.round(b.x); q.fillStyle = F[0]; q.fillRect(x - 1, y, 3, w); q.fillStyle = F[k > 0.7 ? 3 : k > 0.35 ? 2 : 1]; q.fillRect(x - 1, y + (w > 3 ? 1 : 0), 3, Math.max(1, w - 2)); } reCdLump(q, p.x, p.y, e.r, t * 26 * e.dir, 1, 3); };
// it goes off low behind them and runs up in one ragged sheet, crust at its edge, leaning the way it was thrown      { x, y: the floor, dir, W, H, seed, life }
FX_KINDS.reCdSheet = EnPaint.wrap((q, e, u, dt) => { const F = RECD.fire, C = RECD.crust, sd = e.seed || 1, up = easeOut(clamp((dt + 0.03) / 0.13, 0, 1)), die = clamp((dt - 0.2) / 0.28, 0, 1), n = Math.ceil(e.H * up * 1.05); for (let j = 0; j < n; j++) { const z = j / e.H, row = j >> 2, l = e.W * (0.1 + 0.2 * z) * (0.7 + 0.6 * hash2(row, 1, sd)), r = e.W * (0.95 - 0.62 * z) * (0.72 + 0.5 * hash2(row, 2, sd)), lean = e.dir * (26 * Math.pow(z, 1.4) + 10 * die * z); if (z > up * (0.86 + 0.2 * hash2(row, 3, sd))) continue; for (let i = -Math.ceil(l); i <= r; i++) { const a = A2FX.vn(i * 0.16 + z * 2, j * 0.1 - dt * 9, sd + 5), rim = i < -l + 1.8 || i > r - 2.6; if (a < die * 1.25 - 0.18) continue; const m = clamp(Math.min(i + l, r - i) / (0.5 * (l + r)), 0, 1), h = 0.35 + 0.62 * m - z * 0.28 - die * 0.45 + (a - 0.5) * 0.8; fxPx(q, Math.round(e.x + lean + e.dir * i), Math.round(e.y - j), rim ? C[a > 0.55 ? 2 : 1] : F[clamp(Math.round(h * 3.3), 0, 3)]); } }
  for (let i = 0; i < 9; i++) { const h = g => hash2(i, g, sd + 9), f = A1FX.fly(e.x + e.dir * 6, e.y - 10, e.dir * (20 + 90 * h(1)), 70 + 110 * h(2), 460, dt, e.y + 3); if (h(3) < u * 1.3 - 0.4) continue; reCdLump(q, f.x, f.y, 1.7 + 1.5 * h(4), dt * 14 + i, 1 - u, i); } });
// the pan going up through somebody with a live ember in it: one long tear of fire up behind them, and its crust coming off in two halves      { x, y: the floor, dir, H, seed, life }
FX_KINDS.reCdTear = EnPaint.wrap((q, e, u, dt) => { const F = RECD.fire, sd = e.seed || 1, up = easeOut(clamp((dt + 0.03) / 0.1, 0, 1)), die = clamp((dt - 0.16) / 0.26, 0, 1), H = e.H; for (let j = 0; j < H * up; j++) { const z = j / H, w = 9.5 * Math.pow(Math.sin(Math.PI * clamp(0.1 + 0.88 * z, 0, 1)), 0.8) * (0.66 + 0.6 * hash2(j >> 2, 1, sd)) * (1 - 0.4 * die), cx = e.x + e.dir * (4 + 22 * z * z + 4 * Math.sin(z * 9 + sd)); for (let i = -Math.ceil(w); i <= w; i++) { const a = A2FX.vn(i * 0.24, j * 0.1 - dt * 8, sd); if (Math.abs(i) > w || a < die * 1.15 - 0.1) continue; const m = Math.abs(i) / (w + 0.5); fxPx(q, Math.round(cx + i), Math.round(e.y - 4 - j), F[m > 0.78 ? 0 : m > 0.5 ? 1 : a > 0.5 ? 3 : 2]); } }
  for (const s of [-1, 1]) { const g = 1 - Math.exp(-dt * 5), X = e.x + e.dir * (10 + 30 * g) + s * 17 * g, Y = e.y - 34 - 44 * g + 150 * dt * dt, an = s * dt * 9; if (Y > e.y + 2 || u > 0.94) continue; const c = Math.cos(an), n = Math.sin(an); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const a = (i * c + j * n) * s, b = j * c - i * n, d = Math.hypot(a, b) / 6.4; if (d > 1 || a < -0.6) continue; fxPx(q, Math.round(X + i), Math.round(Y + j), d < 0.62 ? RECD.fire[clamp(3 - Math.round(u * 3), 1, 3)] : RECD.crust[j < -2 ? 3 : d > 0.88 ? 0 : 2]); } } });
// soot: the black bottom of the pan has gone by. A thick smear hanging in the air, streaked the way it went, glowing along the edge that led      { x, y, dx, dy: how it went (unit), L, W, seed, life }
FX_KINDS.reCdSoot = EnPaint.wrap((q, e, u, dt) => { const S = RECD.soot, F = RECD.fire, sd = e.seed || 1, k = easeOut(clamp((dt + 0.03) / 0.09, 0, 1)), die = clamp((dt - 0.16) / 0.3, 0, 1), n = Math.ceil(e.L * k); for (let i = 0; i < n; i++) { const z = i / e.L, w = e.W * (0.34 + 0.66 * Math.sin(Math.PI * clamp(0.12 + z * 0.62, 0, 1))) * (i > n - 5 ? 0.55 + 0.45 * (n - i) / 5 : 1); for (let j = -Math.ceil(w); j <= w; j++) { const lane = Math.floor((j + 40) / 2.6), h = hash2(lane, 1, sd), a = 0.6 * A2FX.vn(i * 0.06, j * 0.16 + 9, sd) + 0.4 * A2FX.vn(i * 0.05, lane * 1.7, sd), nz = n - 9 * h * h - 7 * (j / (w + 1)) ** 2; if (i > nz || i < e.L * 0.24 * h || Math.abs(j) > w * (0.8 + 0.3 * hash2(i >> 2, lane, sd)) || a < die * 1.2 - 0.12 * (1 - z)) continue; const head = nz - i, y = e.y + e.dy * i + e.dx * j + 26 * dt * dt * 8 * (1 - z), x = e.x + e.dx * i - e.dy * j; if (y > e.fy) continue; fxPx(q, Math.round(x), Math.round(y), head < 3 - die * 3 ? F[head < 1.5 ? 3 : 2] : head < 6 - die * 6 && h > 0.3 ? F[1] : S[a > 0.62 ? 3 : a > 0.42 ? 2 : h > 0.5 ? 1 : 0]); } } });
// small and hard: a lump that sticks to the ground behind them, comes apart, and one tall flame bent over      { x, y: the floor, dir, H, seed, life }
FX_KINDS.reCdSplit = EnPaint.wrap((q, e, u, dt, t) => { const F = RECD.fire, up = easeOut(clamp((dt - 0.03) / 0.1, 0, 1)), die = clamp((dt - 0.24) / 0.3, 0, 1), H = e.H * up; for (let j = 0; j < H; j++) { const z = j / e.H, w = (10.5 * Math.pow(1 - z, 0.62) * (0.55 + 0.45 * Math.min(1, z * 5)) + 0.6) * (0.62 + 0.62 * A2FX.vn(j * 0.12 - dt * 14, 2, 5)) * (1 - 0.45 * die), cx = e.x + e.dir * (30 * z * z * z + 6.5 * Math.sin(z * 6.4 - dt * 13) * Math.min(1, z * 2.4)); for (let i = -Math.ceil(w); i <= w; i++) { if (Math.abs(i) > w) continue; const a = A2FX.vn(i * 0.3, j * 0.12 - dt * 10, 9); if (a < die * 1.2 - (1 - z) * 0.3) continue; const m = Math.abs(i) / (w + 0.4); fxPx(q, Math.round(cx + i), Math.round(e.y - 3 - j), F[clamp(Math.round((1 - m) * 2.6 + (1 - z) * 1.3 - die * 1.2), 0, 4)]); } } const o = 7 * easeOut(clamp((dt - 0.05) / 0.12, 0, 1)); for (const s of [-1, 1]) reCdLump(q, e.x + s * o, e.y - 2, 4.6, s * 0.6, 1 - u * 0.9, 3 + s); });
// where the lip of the pan has run along the stone
FX_KINDS.reCdLip = (q, e, u, dt) => { const n = Math.ceil(e.L * clamp(dt / e.dur, 0, 1)), F = RECD.fire; for (let i = 0; i < n; i++) { const age = dt - i / e.L * e.dur, k = 1 - age / 0.7, x = Math.round(e.x + e.dir * i), y = Math.round(e.y + (i & 7 ? 0 : 1)); if (hash2(i, 1, 3) < bxFade(u, 0.6)) continue; q.fillStyle = '#17102a'; q.fillRect(x, y + 1, 1, 1); q.fillStyle = k > 0.8 ? F[4] : k > 0.5 ? F[3] : k > 0.2 ? F[2] : '#b4a4d8'; q.fillRect(x, y, 1, 1); } };

{
  const A = ART.cinderpicker, act0 = A.actFx, st0 = A.state, id0 = A.idle, hf0 = A.hitFx, db0 = A.drawBack, do0 = A.drawOver, warm = [255, 150, 64], DROP = new Set(['cdrStreak', 'cdrClang', 'cdrCoal', 'cdrCrown', 'cdrScrape', 'krSmoke']);
  A.camTall = 104; MOVES.cdrFlat.camTall = 128; MOVES.cdrHand.camTall = 120;
  // when she goes round with it: [from, to, how many times]
  const spin = a => a.id === 'cdrFling' ? [[0.56, 1.13, 2]].concat(a.blows && a.blows[1] ? [[a.blows[1].L - a.t0 - 0.72, a.blows[1].L - a.t0 - 0.38, 1]] : []) : a.id === 'cdrScoop' ? [[1.0, 1.4, 1]] : [];
  // where the hot one is, hand to hand: from her feet, x toward the party
  const HOT = [[0.5, 16, -30, 0], [0.8, -14, -23, 34], [1.1, 14, -25, 20], [1.38, 9, -38, 16], [1.71, 22, -40, 40]], hotAt = s => { if (s < 0.36 || s > 1.715) return null; if (s < 0.5) return [lerp(-3, 16, (s - 0.36) / 0.14), lerp(-17, -30, (s - 0.36) / 0.14)]; for (let i = 1; i < HOT.length; i++) if (s <= HOT[i][0]) { const [a, x0, y0] = HOT[i - 1], [b, x1, y1, h] = HOT[i], k = clamp((s - a - 0.03) / (b - a - 0.03), 0, 1); return [lerp(x0, x1, k), lerp(y0, y1, k) - h * 4 * k * (1 - k)]; } return [22, -40]; };
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av || !/^cdr/.test(id)) return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, k => DROP.has(k) ? null : undefined, { lamp: 0.16, sparks: true });
    const K = reDo(V, a, t, due, dir), u = a.actor, T0 = a.t0, ply = (n, T, o) => { try { Sfx.play(n, Math.max(0, T - t), o); } catch (e) { /* no sound */ } };
    const throwIt = (i, T1, from, r) => { const b = B[i], v = b && K.tv(b); if (!v || !K.live(i)) return; K.once('sk' + i, T1, S => { const o = from(), P0 = { x: o.x, y: o.y }, X = v.u.x - dir * 2, Y = v.u.y, D = b.L - S, C = [0, 0.24, 0.5, 0.76, 1], at = s => { const k = clamp((s - S) / D, 0, 1), fl = lerp(u.y + 2, Y + 2, k) - 4; let i2 = 1; while (i2 < 4 && k > C[i2]) i2++; const z = (k - C[i2 - 1]) / (C[i2] - C[i2 - 1]), h = i2 === 1 ? (fl - P0.y) * (1 - z * z) : i2 === 4 ? 24 * Math.sin(z * Math.PI * 0.5) : [0, 0, 17, 12][i2] * 4 * z * (1 - z); return { x: lerp(P0.x, X, k), y: fl - h }; };
      Fx.kind('reCdSkip', { P: at, r, dir, t0: S, life: D, hitBehind: v.u }); const J = [1, 2, 3].map(n => { const p = at(S + C[n] * D); return [S + C[n] * D, p.x, p.y + 5, 30]; }); Fx.kind('reJoints', { P: J, cool: 1.2, t0: S, life: 2.2 }); J.forEach(([T, x, y], n) => { ply('reCdTick', T, n); K.light(x, y - 4, 40, T, 0.22, 0.2, warm); K.spray('ks' + i + n, T, x, y, { w: 4, h: 9, lean: 10, n: 6, life: 0.4 }); }); }); };
    if (id === 'cdrScoop') {
      if (a.emf) K.once('lip', T0 + 0.76, T => { Fx.kind('reCdLip', { x: a.emf.x - dir * 34, y: a.emf.y + 2, dir, L: 58, dur: 0.18, t0: T, life: 3, floor: true }); Fx.kind('reJoints', { P: [[T + 0.1, a.emf.x, a.emf.y + 2, 32]], cool: 0.9, t0: T, life: 1.3 }); K.jolt('lj', T + 0.1, 1.2, { len: 0.08 }); });
      K.hit(0, (b, x, y, out, v) => { if (out) return; const T = b.L, X = v.u.x, Y = v.u.y; Fx.kind('reCdTear', { x: X + dir * 4, y: Y + 3, dir, H: 70, seed: 3, t0: T, life: 0.5, hitBehind: v.u }); K.light(X, Y - 28, 58, T, 0.24, 0.28, warm); K.jolt('uj', T, 3.4, { up: true, len: 0.18 }); });
    }
    if (id === 'cdrFling') { B.forEach((b, i) => { throwIt(i, b.L - 0.36, () => av.cdrDish || { x: u.x, y: u.y - 26 }, 5);
      K.hit(i, (b2, x, y, out, v) => { const T = b2.L, X = v.u.x + (out ? dir * 22 : 0), Y = v.u.y, low = i > 0; Fx.kind('reCdSheet', { x: X + dir * 8, y: Y + 4, dir, W: low ? 38 : 32, H: low ? 82 : 66, seed: 4 + i * 5, t0: T, life: 0.52, hitBehind: v.u }); Fx.kind('reJoints', { P: [[T, X + dir * 6, Y + 3, 44]], cool: 1.1, t0: T, life: 1.5 }); K.light(X + dir * 8, Y - 26, 72, T, 0.24, 0.32, warm); K.jolt('fj' + i, T, 3.8 + i, { dir, len: 0.2 }); }); });
      for (const [s0, s1, n] of spin(a)) for (let g = 0; g < n; g++) K.once('wh' + s0.toFixed(2) + g, T0 + s0 + (s1 - s0) * (g + 0.3) / n, T => { ply('cdrWhoosh', T); K.dust('hd' + g + s0.toFixed(1), T, u.x, u.y + 2, 13, { life: 0.4 }); }); }
    if (id === 'cdrFlat') {
      K.hit(0, (b, x, y, out, v) => { if (out) return; const T = b.L; Fx.kind('reCdSoot', { x: v.u.x - dir * 14, y: v.u.y - 27, fy: v.u.y + 4, dx: dir, dy: -0.06, L: 66, W: 11, seed: 3, t0: T, life: 0.5, hitBehind: v.u }); K.jolt('pj', T, 2.4, { dir, len: 0.14 }); });
      K.hit(1, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 18 : dir * 5), Y = v.u.y; if (!out) Fx.kind('reCdSoot', { x: X, y: Y - 66, fy: Y + 4, dx: dir * 0.16, dy: 0.98, L: 68, W: 16, seed: 8, t0: T, life: 0.55, hitBehind: v.u }); K.brk('pb', T, X - dir * 6, Y + 3, 24, { life: 3 }); K.spray('ps', T, X, Y + 3, { w: 14, h: 24, lean: 14, n: 16 }); Fx.kind('reJoints', { P: [[T, X, Y + 3, 50]], cool: 0.7, k: 0.85, t0: T, life: 1 }); K.jolt('pk', T, 4.6, { down: true, len: 0.2 }); });
      if (B[1] && K.live(1)) K.dust('lp', B[1].L - 0.36, av.x, av.y + 2, 15, { life: 0.45 });
    }
    if (id === 'cdrHand' && B[0]) {
      HOT.forEach(([s, x, y], i) => K.once('ht' + i, T0 + s, T => { K.light(av.x + dir * x, av.y + y, 42, T, 0.3, 0.22, warm); K.jolt('hj' + i, T, 0.5, { len: 0.05 }); }));
      throwHand(K, a, av, u, B[0], dir, ply);
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x + dir * (out ? 26 : 12), Y = v.u.y; Fx.kind('reCdSplit', { x: X, y: Y + 3, dir, H: 58, t0: T, life: 0.62, hitBehind: v.u }); Fx.kind('reJoints', { P: [[T + 0.03, X, Y + 4, 28]], cool: 1, t0: T, life: 1.3 }); K.light(X, Y - 18, 56, T, 0.24, 0.3, warm); K.jolt('hk', T, 2.6, { dir, len: 0.14 }); });
    }
  };
  // swatted out of the air: straight, and hard
  const throwHand = (K, a, av, u, b, dir, ply) => { const v = K.tv(b); if (!v || !K.live(0)) return; K.once('sw', b.L - 0.29, S => { const A0 = { x: av.x + dir * 22, y: av.y - 40 }, X = v.u.x - dir * 2, Y = v.u.y - 22, D = b.L - S; Fx.kind('reCdSkip', { P: s => { const k = clamp((s - S) / D, 0, 1); return { x: lerp(A0.x, X, k), y: lerp(A0.y, Y, k) - 5 * 4 * k * (1 - k) }; }, r: 4, dir, t0: S, life: D, hitBehind: v.u }); ply('reCdTick', S, 2); K.jolt('sj', S, 1.4, { dir, len: 0.08 }); }); };
  // the lump over her hands; the path of what's in the pan while she goes round with it, the far half of it behind her
  const track = (q, v, t, far) => { const L = v.reCdT; if (!L || L.length < 2) return; const F = RECD.fire; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], age = (t - b.t) / 0.2; if (b.far !== far || age > 1 || age < 0 || b.t - a.t > 0.06) continue; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))), w = Math.max(1, Math.round(8 * (1 - age))); for (let g = 0; g < n; g++) { const x = Math.round(lerp(a.x, b.x, g / n)), y = Math.round(lerp(a.y, b.y, g / n)); if (age > 0.55 && hash2(x >> 1, y, 3) < (age - 0.55) * 2) continue; q.fillStyle = F[0]; q.fillRect(x, y - (w >> 1), 2, w); q.fillStyle = F[age < 0.25 ? 3 : age < 0.6 ? 2 : 1]; q.fillRect(x, y - (w >> 1) + (w > 4 ? 2 : w > 2 ? 1 : 0), 2, Math.max(1, w - 3)); } } };
  A.drawBack = function (q, v, t) { if (db0) db0.call(this, q, v, t); track(q, v, t, true); };
  A.drawOver = function (q, v, t) { if (do0) do0.call(this, q, v, t); track(q, v, t, false); const h = v.reCdHot; if (h) { const F = RECD.fire; for (let i = 6; i > 0; i--) { const b = v.reCdHotAt(t - i * 0.016); if (!b) continue; q.fillStyle = F[i > 4 ? 1 : i > 2 ? 2 : 3]; q.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, i > 3 ? 2 : 3, i > 3 ? 2 : 3); } reCdLump(q, h.x, h.y, 3.8, t * 11, 1, 3); } };
  A.hurt = (h, p) => ({ lean: p.lean - 3, lHy: p.lHy - 4 });
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reCd = { t, d: dir, k: 0.7 + 0.4 * clamp(k || 0, 0, 1) }; };
  A.state = function (v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u); let turn = null; if (mine) for (const [s0, s1, n] of spin(a)) { const s = t - a.t0; if (s >= s0 && s < s1) turn = n * 360 * Math.pow((s - s0) / (s1 - s0), n > 1 ? 1.25 : 1); }
    if (turn != null) { const y = turn % 360, back = y > 90 && y < 270; p.yw = back ? 180 - y : y; if (p.yw < 0) p.yw += 360; p.tw = 1; if (back) { v.flip = !v.flip; } v.reCdBk = y > 185 && y < 355; } else v.reCdBk = false;
    // struck: the pan takes her half round with it
    const h = v.reCd, s = h ? t - h.t : 9; if (h && s >= 0 && s < 0.56 && !u.down && !mine) { const k = easeOut(clamp(s / 0.07, 0, 1)) * (1 - smooth(clamp((s - 0.2) / 0.34, 0, 1))) * h.k, D = CDR_POSES.reCdHurt; for (const n of ['drop', 'lean', 'tip', 'ff', 'fb', 'ffy', 'rHx', 'rHy', 'lHx', 'lHy', 'wa', 'yw']) p[n] = lerp(p[n], D[n], Math.min(1, k)); v.x += h.d * 6 * k; }
    st0.call(this, v, p, t, a);
    if (turn != null || mine && (a.id === 'cdrFling' || a.id === 'cdrScoop')) { p.sc = lerp(p.sc, 190, turn != null ? 0.85 : 0); }
    { const L = v.reCdT || (v.reCdT = []); if (L.length && L[L.length - 1].t > t) L.length = 0; if (turn != null && (u.pan || 0) > 0 && v.cdrDish) L.push({ t, x: v.cdrDish.x, y: v.cdrDish.y - 3, far: !!v.reCdBk }); while (L.length && L[0].t < t - 0.25) L.shift(); }
    v.reCdHot = null; if (mine && a.id === 'cdrHand') { p.coal = -1; v.reCdHotAt = T => { const c = hotAt(T - a.t0); return c && { x: v.x + dir * c[0], y: v.y + (v.lift || 0) + c[1] }; }; v.reCdHot = v.reCdHotAt(t); }
  };
  // standing by: from one foot to the other (as before); a look up at the sky; the pan turned over in her hand
  A.idle = function (p, t, id, c) { id0.call(this, p, t, id, c); const v = c && c.cdrV, busy = v && (v.dazeT != null || v.cdrSees || v.rise) || c && c.aimed, q = (t + id * 1.9) % 8.5, k = busy ? 0 : castBump(q, 0.6, 2.6, 0.25, 0.3), s = busy ? 0 : castBump(q, 2.7, 3.7, 0.2, 0.3); if (k > 0) { const D = CDR_POSES.reCdSky; for (const n of ['lean', 'tip', 'lHx', 'lHy']) p[n] = lerp(p[n], D[n], k); } if (s > 0) { p.wa += 360 * smooth(clamp((q - 2.75) / 0.75, 0, 1)) * (q < 3.6 ? 1 : 0); p.rHy -= 6 * s; p.rHx += 5 * s; } };
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a live coal off a flagstone
  reCdTick(S, t, i = 0) { S.burst(t, { dur: 0.018, f: 1500 + 260 * i, q: 2.4, gain: 0.2 }); S.thump(t, { f0: 260 + 40 * i, f1: 120, dur: 0.06, gain: 0.14 }); S.noise(t, 0.16, { filter: 'highpass', f0: 5200, f1: 3000, gain: 0.05, attack: 0.004 }); },
});
