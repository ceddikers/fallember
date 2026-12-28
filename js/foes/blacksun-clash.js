// The Black Sun's Ember Clash, as a scene (2026-12-12, the user: "as the dragon's fire beam is approaching them, then hero sends
// his out as a sort of response. Because otherwise it's kind of weird to have them come out at the same time"):
//   1. He draws his breath and lets it go. Nobody has moved.
//   2. It bears down on the one it is for. The hero, if he is standing. If he is down it is one of the others, and he gets up off
//      his knee and runs to stand in front of them.
//   3. With it nearly on him he swings, over his head and down, and his own fire comes off the blade and stops it.
//   4. The pushes (blkClash in blacksun-moves.js, with the rules: blkClashStep).
//   5. Won: he drops low with the fire drawn into his blade while the black fire comes at him, and cuts upward. The cut goes
//      through it and down the dragon's throat. While it burns in there he leaps over him, the fire off his blade grown as
//      long as the dragon is tall, and brings it down on him: a column of gold fire goes up to the sky and spreads across it.
//      (times: BLK_WIN in blacksun-moves.js). The hero steps back to his place. Lost: it breaks over him; if he had stepped in for
//      someone it throws him back where he was.
// Seconds from the start of the move: his breath leaves him at BLK_JET, the swing is BLK_SWING before the first push.
const BLK_JET = 2.05, BLK_SWING = 0.62;
const blkSwingT = a => a.blows[0].L - BLK_SWING;

// Ember Clash, the two fires in one picture. Theirs is bright, his is black with burning edges; they run at each other along one
// line and stop dead where they meet: a white-hot edge between them, and each of them thrown back off it, up and down.
const BLK_DARK32 = blkHexes(['#ff9a30', '#f2460e', '#a8100e', '#560612', '#24040c', '#0b0207']), BLK_GOLD32 = blkHexes(['#a8440a', '#f08a1c', '#ffbc3c', '#ffe27a', '#fff8d0', '#ffffff']);
const blkOurs = h => (h && h.kind === 'hero' ? BLK_GOLD32 : blkKin(h));
FX_KINDS.blkTwo = (q, e, u, dt, t) => {
  const T = e.t0 + dt, T1 = e.end(), cut = e.cut(), big = cut == null ? 0 : smooth(clamp((T - cut) / 0.12, 0, 1)), o = T > T1 && e.last ? e.last : e.seam(T); if (!o) return; e.last = o; const A = o.A, M = o.m, D = Math.hypot(M.x - A.x, M.y - A.y) || 1, ux = (M.x - A.x) / D, uy = (M.y - A.y) / D, sp = D * o.k, sd = e.seed, over = T - T1, won = e.won();
  const q2 = T - e.S, met = smooth(clamp((q2 - 0.03) / 0.22, 0, 1)) * (1 - smooth(clamp((over - (big ? 0 : 0.12)) / (big ? 0.1 : 0.2), 0, 1))), side = ux < 0 ? -1 : 1;          // n: across the line, below it positive
  const lone = 1 - smooth(clamp(q2 / 0.08, 0, 1)), edge = n => sp + lone * (Math.min(70, n * n / 11) + (bzNoise(n / 6 + 60, t * 9, sd) - 0.5) * 16) + (bzNoise(n / 9 + 30, t * 7, sd) - 0.5) * 9 + o.j * 7 * Math.exp(-n * n / 260), PU = (72 + 44 * big) * met, PD = (42 + 6 * big) * met, x0 = Math.min(A.x, M.x) - 34, x1 = Math.max(A.x, M.x) + 34, y0 = Math.min(A.y, M.y) - 84 - 44 * big, y1 = Math.max(A.y, M.y) + 54;
  const field = ours => (x, y) => {
    const X = x - A.x, Y = y - A.y, l = X * ux + Y * uy, n = (Y * ux - X * uy) * side, ed = edge(n), d = ours ? ed - l : l - ed; if (d < -1) return 0;
    const len = ours ? sp : D - sp, f = ours ? l : D - l, run = ours ? (won ? 950 : 520) : 640; if ((ours && (q2 <= 0 || f > 900 * q2)) || f < (over > 0 ? over * run - 7 : -7) || (over > 0 && ours !== won)) return 0; const g = clamp(f / Math.max(30, len), 0, 1);          // (f: how far from where it starts)
    const w = (ours ? lerp(6, 20, g) * (1 + 0.7 * big) : lerp(8, 25, g)) * (1 + 0.16 * Math.sin(f / 13 - T * 17) + (ours ? 0.3 : -0.12) * Math.max(0, o.j)) * clamp((f + 8 - Math.max(0, over) * run) / (over > 0 ? 40 : 10), 0.2, 1), r = Math.abs(n) / w;
    let v = r < 1.5 ? (ours ? 1.1 : 1.2) - 0.8 * r * r : 0; v += (bzNoise((f - T * run * 0.6) / 17, n / 5, sd + (ours ? 0 : 9)) - 0.5) * 0.6 * clamp(r + 0.3, 0, 1);
    if (big) v -= ours ? 1.5 * smooth(clamp((T - cut - 0.02) / 0.14, 0, 1)) : Math.max(0, over) * 12;
    if (lone > 0) v -= lone * 0.85 * (1 - clamp(d / 15, 0, 1));
    const P = n < 0 ? PU : PD, a = Math.abs(n) / Math.max(1, P); if (a < 1) { const back = a * a * 34 * (0.8 + 0.4 * bzNoise(n / 16, T * 4, sd + 3)), th = 5 + 17 * (1 - a), z = (d - back) / th, s = ((ours ? 1.06 : 1.2) - 0.66 * a) * (z < 0 ? Math.exp(-z * z * 0.8) : Math.exp(-z * z * 1.4)) + (bzNoise(d / 7, (Math.abs(n) - T * 150) / 9, sd + (ours ? 5 : 14)) - 0.5) * 0.62; if (s > v) v = s; }
    return v;
  };
  blkHeat(q, x0, y0, x1, y1, field(false), BLK_DARK32); blkHeat(q, x0, y0, x1, y1, field(true), e.pal);
  // (the edge itself)
  if (met > 0.05 && over < 0) for (let n = -PU * 0.72; n < PD * 0.72; n += 1) { const l = edge(n), a = Math.abs(n) / (n < 0 ? PU : PD), w = Math.max(1, Math.round(4.5 * (1 - a) + (bzNoise(n / 4, t * 11, sd + 8) - 0.5) * 3)), x = A.x + ux * l - uy * n * side, y = A.y + uy * l + ux * n * side; q.fillStyle = a > 0.5 ? '#ffe9a0' : '#ffffff'; q.fillRect(Math.round(x - w / 2), Math.round(y), w, 2); }
};

// ---------------------------------------------------------------- the end of it, won
// the fire along his blade as he holds it low: more of it the longer he holds
FX_KINDS.blkEdgeF = (q, e, u, dt, t) => {          // (off the blade and on past its point, to a tip of its own; it streams back and lifts)
  const s = e.at(); if (!s) return; const T = e.t0 + dt, k = easeOut(clamp(dt / e.dur, 0, 1)), off = smooth(clamp((T - e.T1) / 0.16, 0, 1)), [a, b] = s, L0 = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L0, uy = (b.y - a.y) / L0, L = L0 + (6 + 40 * k) * (1 - off), w = (2.2 + 4.2 * k) * (1 - off), lift = 5 + 16 * k, sd = e.seed, m = w + lift + 8; if (w < 0.8) return; const X1 = a.x + ux * L, Y1 = a.y + uy * L;
  blkHeat(q, Math.min(a.x, X1) - m, Math.min(a.y, Y1) - m, Math.max(a.x, X1) + m, Math.max(a.y, Y1) + m, (x, y) => {
    const f0 = ((x - a.x) * ux + (y - a.y) * uy) / L, f = clamp(f0, 0, 1), up = lift * Math.pow(Math.max(0, f - 0.3) / 0.7, 1.6) * Math.abs(ux), X = x - a.x, Y = y - a.y + up, l = X * ux + Y * uy, n = X * -uy + Y * ux + Math.sin(l / 8 - t * 22) * 2.4 * f; if (l < -3 || l > L) return 0;
    const ww = w * (0.45 + 1.2 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * l / L))) * Math.min(1, (L - l) / 12), r = Math.abs(n) / Math.max(0.7, ww); if (r > 1.6) return 0;
    return 1.3 - 0.85 * r * r - 0.3 * f + (bzNoise((l - t * 170) / 11, n / 3.4 + 20, sd) - 0.5) * 0.6 * clamp(r + f * 0.5, 0, 1);
  }, e.pal);
};
// the cut itself: a tall blade of fire, bowed toward him, standing on its point and going the whole way across
FX_KINDS.blkMoon = (q, e, u, dt, t) => {          // (at his mouth it closes up and goes in)
  const o = e.at(e.t0 + dt); if (!o) return; const g = easeOut(clamp(dt / 0.2, 0, 1)), inn = smooth(clamp((dt - e.go + 0.03) / (e.life - e.go), 0, 1)), U = lerp(30, 112, g) * (1 - 0.9 * inn), D = lerp(20, 40, g) * (1 - 0.8 * inn), dr = e.dir, sd = e.seed, TL = (70 * g + 8) * (1 - 0.5 * inn), bU = 54 * (1 - 0.7 * inn), far = (TL * 1.5 + 64) * dr;
  blkHeat(q, Math.min(o.x + 10 * dr, o.x - far), o.y - U - 6, Math.max(o.x + 10 * dr, o.x - far), o.y + D + 4, (x, y) => {
    const n = y - o.y, a = Math.abs(n) / (n < 0 ? U : D); if (a >= 1) return 0; const l = (x - o.x) * dr, z = -a * a * (n < 0 ? bU : 20) - l; if (z < -4) return 0;          // (z: how far behind its edge)
    const th = (20 * (1 - a * a) + 3) * (1 - 0.5 * inn); if (z < th) return 1.42 - 0.42 * Math.pow(z / th, 2) - 0.3 * a * a;
    // (the fire it draws after it: each strand runs back from the edge without a break, long ones and short)
    const st = 0.62 * bzNoise(n / 19 + 40, dt * 4, sd) + 0.38 * bzNoise(n / 6 + 80, l / 30 + dt * 9, sd + 1), len = TL * (0.35 + 1.1 * st) * (1.05 - a * a), f = (z - th) / Math.max(4, len); return f > 1 ? 0 : (1 - f) * (1.0 - 0.3 * a) + (bzNoise((l + t * 300) / 30, n / 7, sd + 3) - 0.5) * 0.3 * (1 - f);
  }, e.pal, true);
};
// what is inside him getting out: his heart lit in front (blkCracks), and behind him one fire along the whole of him
// that starts at his heart, runs out to his head and tail and rises off him (blkAlight); both are drawn back in from
// P0 to P1, and only his heart is left until it goes
const blkPull = (e, T) => smooth(clamp((T - e.P0) / (e.P1 - e.P0), 0, 1));
FX_KINDS.blkCracks = (q, e, u, dt, t) => {
  const v = e.v, p = v.p; if (!p) return; const T = e.t0 + dt, m = v.u.side === 'enemy' ? -1 : 1, h = blkJoints(p).heart, g = clamp(dt / (e.P0 - e.t0), 0, 1), off = smooth(clamp((dt - e.dur) / 0.12, 0, 1)), sd = e.seed; if (off >= 1) return;
  const X = v.x + m * h.x, Y = v.y + (v.lift || 0) + h.y, R = 9 + 8 * smooth(g) * (1 - 0.6 * blkPull(e, T)) + Math.sin(t * 19);
  blkHeat(q, X - R * 2.2, Y - R * 3, X + R * 2.2, Y + R * 2, (x, y) => {
    const a = (x - X) / R, b = (y - Y) / R, d = Math.hypot(a, b > 0 ? b * 1.15 : b * 0.72) * (1 + 0.5 * (bzNoise(x / 5, y / 8 + t * 9, sd) - 0.5)); return d < 2 ? 1.28 * Math.exp(-d * d * 1.3) - off * 0.9 : 0;
  }, e.pal);
};
FX_KINDS.blkAlight = (q, e, u, dt, t) => {
  const v = e.v, p = v.p; if (!p) return; const T = e.t0 + dt, m = v.u.side === 'enemy' ? -1 : 1, J = blkJoints(p), g = clamp(dt / (e.P0 - e.t0), 0, 1), k = 1 - blkPull(e, T), sd = e.seed; if (k <= 0.02) return;
  const at = (x, y) => [v.x + m * x, v.y + (v.lift || 0) + y], H = at(J.heart.x, J.heart.y), S = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const o of J.P) { const c = at(o[0], o[1]), far = Math.hypot(c[0] - H[0], c[1] - H[1]), z = smooth(clamp(g * 2.1 - far / 130, 0, 1)) * k, r = o[2] * (0.5 + 0.62 * z); S.push([c[0], c[1], r, z]); if (z > 0.02) { x0 = Math.min(x0, c[0] - r * 2); x1 = Math.max(x1, c[0] + r * 2); y0 = Math.min(y0, c[1] - r - 46 * z); y1 = Math.max(y1, c[1] + r * 1.7); } }
  if (x1 < x0) return;
  blkHeat(q, x0, y0, x1, y1, (x, y) => {
    let b = 0; const sway = (bzNoise(x / 22, y / 30 + t * 3, sd) - 0.5) * 12;
    for (let i = 0; i < S.length - 1; i++) {
      const A = S[i], B = S[i + 1], z0 = Math.max(A[3], B[3]); if (z0 < 0.03) continue; const dx = B[0] - A[0], dy = B[1] - A[1], f = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), z = lerp(A[3], B[3], f), r = lerp(A[2], B[2], f);
      const up = A[1] + dy * f - y, X = x - A[0] - dx * f - sway * clamp(up / 30, 0, 1), d = Math.hypot(X, up > r * 0.6 ? r * 0.6 + (up - r * 0.6) * r / (r + 34 * z) : up) / Math.max(1, r), val = z * (1.5 - 0.72 * d * d); if (val > b) b = val;
    }
    return b <= 0 ? 0 : b + (bzNoise(x / 8, y / 19 + t * 8, sd + 5) - 0.5) * 0.62;
  }, e.pal, true);
};
// and out it comes: a column of it from the floor to past the top of the screen, broad at its foot, him dark in the middle of
// it. It narrows and lets go of the floor last
FX_KINDS.blkOut = (q, e, u, dt, t) => {          // (its foot stands on the floor in a round, its head is round as it goes up, and at the end it lets go of the floor and follows itself up)
  const o = e.at(), up = easeOut(clamp(dt / 0.18, 0, 1)), H = 380 * up, off = smooth(clamp((dt - 0.8) / (e.life - 0.8), 0, 1)), sw = easeOut(clamp(dt / 0.3, 0, 1)), W0 = lerp(24, 92, sw) * (1 - 0.72 * off), FT = lerp(24, 96, sw) * (1 - off), sd = e.seed, X1 = W0 * 1.45 + FT + 10, lift = 400 * Math.pow(clamp((off - 0.35) / 0.65, 0, 1), 1.5);
  blkHeat(q, o.x - X1, e.y - H - 10, o.x + X1, e.y + 26, (x, y) => {
    const Y = e.y - y, X = x - o.x, foot = X / (W0 + FT), low = Math.abs(foot) < 1 ? -21 * Math.sqrt(1 - foot * foot) : 0, y2 = Math.max(0, Y - low); if (Y < low) return 0;
    const c = Math.sin(Y / 46 - dt * 8) * 7 * clamp(Y / 60, 0, 1), L = X < c ? 3 : 40, side = (bzNoise(Y / 34 - dt * 14, L, sd) - 0.5) * 30 + (bzNoise(Y / 13 - dt * 24, L + 20, sd) - 0.5) * 10, w = Math.max(3, W0 * (1 + 0.14 * Y / 340) + side * (1 - 0.6 * off) * clamp(Y / 30, 0.2, 1) + FT * Math.exp(-y2 / 17)), d = Math.abs(X - c) / w; if (d > 1.15) return 0;
    const top = H - 46 * d * d * (up < 1 ? 1 : 0), head = clamp((top - Y) / 22, 0, 1), flow = bzNoise((X - c) / 14 + 40, (Y - dt * 620) / 52, sd + 7) - 0.5, gone = lift > 0 ? clamp((lift - Y + (60 * (bzNoise(X / 30, dt * 4, sd + 11) - 0.5) + 26 * (bzNoise(X / 10, dt * 7, sd + 12) - 0.5))) / 50, 0, 1) : 0;
    return (1.2 - 0.62 * d * d - 0.34 * Math.pow(d, 6)) * (up < 1 ? head : 1) + flow * 0.62 * clamp(1.5 - 1.2 * d, 0.1, 1) - off * 0.22 - gone * 1.5 - clamp(1 - y2 / 4, 0, 1) * 0.35;
  }, e.pal, true);
};
// the fire off his blade grown into a sword as long as the dragon is tall: it follows the blade in his hands, and leaves a
// sheet of fire behind it as it comes round. e.k(T): how long it is, 0 to 1
FX_KINDS.blkGreat = (q, e, u, dt, t) => {
  const s = e.at(), T = e.t0 + dt, k = e.k(T); if (!s || k <= 0.02) return; const [a, b] = s, an = Math.atan2(b.y - a.y, b.x - a.x), L = 26 + 116 * k, w = 3.6 + 7.6 * k, off = smooth(clamp((T - e.E - 0.2) / 0.34, 0, 1)), sd = e.seed, H = e.H || (e.H = []); if (off >= 1) return;
  if (!H.length || T > H[H.length - 1].T) H.push({ T, an }); while (H.length > 2 && T - H[0].T > 0.085) H.shift();
  let bk = H[0].an - an; bk = Math.atan2(Math.sin(bk), Math.cos(bk)); const ux = Math.cos(an), uy = Math.sin(an), sg = bk < 0 ? -1 : 1, ab = Math.abs(bk), R = L + 22, lk = 13 * k * (1 - clamp(ab * 2, 0, 1));
  blkHeat(q, a.x - R, a.y - R, a.x + R, a.y + R, (x, y) => {
    const X = x - a.x, Y = y - a.y, d = Math.hypot(X, Y); if (d > L + 20) return 0; const l = X * ux + Y * uy, n = -X * uy + Y * ux; let v = 0;
    // (the sword: straight, its edges true, drawn to a point over its last third)
    if (l > -4 && l < L) { const f = clamp(l / L, 0, 1), ww = w * Math.min(1, 0.5 + 2.6 * f) * Math.min(1, Math.pow((1 - f) / 0.36, 0.85)) * (1 - 0.8 * off), r = Math.abs(n) / Math.max(0.7, ww); if (r < 1.35) v = 1.36 - 0.34 * r * r - 0.42 * Math.pow(r, 6); 
      // (what burns off it: it lifts while he holds still)
      const out = r * ww - ww, up = (n * ux < 0 || Math.abs(ux) < 0.35) ? 1 : 0.35, fl = lk * up * (0.35 + 1.1 * bzNoise((l - t * 150) / 13, n < 0 ? 4 : 30, sd)) * Math.min(1, f * 3) * Math.min(1, (1 - f) * 1.5); if (out > 0 && out < fl) v = Math.max(v, 0.95 - 0.68 * out / fl); }
    // (the sheet it leaves as it comes round)
    if (ab > 0.1 && d > 14 && d < L) { let z = Math.atan2(Y, X) - an; z = Math.atan2(Math.sin(z), Math.cos(z)) * sg; if (z > 0 && z < ab) { const ed = bzNoise(d / 30, 7, sd + 3), g = 1 - z / (ab * (0.62 + 0.3 * ed) * (0.45 + 0.55 * d / L)); if (g > 0) v = Math.max(v, 1.12 * Math.pow(g, 0.8) * clamp((L - d) / 8, 0, 1) * clamp((d - 14) / 26, 0, 1)); } }
    return v - off * 0.9;
  }, e.pal);
};
// where the column meets the sky it spreads out along it, all the way past both sides of the screen
FX_KINDS.blkSkyRing = (q, e, u, dt, t) => {          // (the same thing goes out along the floor from its foot, smaller: far, fl, th)
  const g = easeOut(clamp(dt / e.life, 0, 1)), R = 30 + e.far * g, die = smooth(clamp((dt - e.life * 0.4) / (e.life * 0.6), 0, 1)), fl = e.fl, th = e.th * (1 + 0.7 * g) * (1 - 0.6 * die), sd = e.seed, yh = R * fl + th * 0.6 + 8, far1 = R + th * 4;
  blkHeat(q, Math.max(-30, e.x - R - th * 2), e.y - yh, Math.min(AW + 30, e.x + R + th * 2), e.y + yh, (x, y) => {
    const X = x - e.x, Y = (y - e.y) / fl, d = Math.sqrt(X * X + Y * Y) || 1; if (d < R * 0.3 || d > far1) return 0; const cx = X / d, cy = Y / d, n = bzNoise(cx * 4 + 12, cy * 4 + dt * 2, sd), z = (d - R) / (th * (0.55 + 0.9 * n) * (1 + 1.5 * Math.abs(cy))); if (z > 1.1) return 0;
    const back = e.tail * (0.5 + bzNoise(cx * 9 + 30, cy * 9, sd + 5)); if (z < -back) return 0; const mid = smooth(clamp((d / R - 0.3) / 0.35, 0, 1));
    return mid * (z > 0 ? 1.22 - 1.05 * z * z : 1.22 * (1 + z / back)) + (bzNoise(cx * 14 + 40, (d - dt * 420) / 60 + cy * 6, sd + 9) - 0.5) * 0.34 - die * 1.05;
  }, e.pal, e.far > 300);
};
FX_KINDS.blkFloorRing = FX_KINDS.blkSkyRing;
// his swords blown out of the ring, turning over as they go, and called back to their places when he can lift his head
FX_KINDS.blkBlown = (q, e, u, dt) => {
  const v = e.v, p = v.p; if (!p) return; const J = blkJoints(p), m = v.u.side === 'enemy' ? -1 : 1, at = i => { const z = blkSword(J, p, i); return { x: v.x + m * z.x, y: v.y + (v.lift || 0) + z.y, an: m < 0 ? Math.PI - z.a : z.a }; };
  if (!e.S) e.S = e.on.map(i => at(i));
  e.on.forEach((i, n) => {
    const s = e.S[n], W = BLK_SW[i], far = 120 + 70 * hash2(i, 2, e.seed), o = easeOut(clamp(dt / 0.75, 0, 1)), back = smooth(clamp((dt - e.back - n * 0.05) / 0.5, 0, 1)), c = Math.cos(s.an), z = Math.sin(s.an), sp = (i % 2 ? 1 : -1) * (6 + 3 * hash2(i, 4, e.seed));
    let x = s.x + c * far * o, y = s.y + z * far * 0.8 * o - 10 * o + 26 * Math.pow(Math.max(0, dt - 0.5), 2), an = s.an + sp * o + sp * 0.25 * Math.max(0, dt - 0.4); if (back > 0) { const h = at(i); x = lerp(x, h.x, back); y = lerp(y, h.y, back) - 22 * Math.sin(Math.PI * back); an = blkTurn(an, h.an, back); }
    blkBlade(q, x, y, an, W.l, W.w, Math.max(0.9 * (1 - dt / 0.8), 0.5 * Math.sin(Math.PI * back)));
  });
};
for (const k of ['blkSkyRing', 'blkFloorRing', 'blkBlown', 'blkAlight']) FX_FLOOR.add(k);
// the light of it on the sky, and the dark before it
FX_KINDS.blkHush = (q, e, u, dt) => {
  const T = e.t0 + dt, k = 0.34 * smooth(clamp(dt / 0.5, 0, 1)) + 0.3 * smooth(clamp((T - e.H) / 0.4, 0, 1)), z = T - e.E - 0.15; q.fillStyle = '#05020a'; q.globalAlpha = z < 0 ? k : k * Math.max(0, 1 - z / 0.1); if (q.globalAlpha > 0.01) q.fillRect(-60, -80, AW + 120, AH + 160);
  if (z > 0) { q.globalAlpha = 0.5 * easeOut(clamp(z / 0.12, 0, 1)) * (1 - smooth(clamp((z - 0.35) / 1.2, 0, 1))); q.fillStyle = '#ffb648'; q.fillRect(-60, -80, AW + 120, AH + 160); }
  q.globalAlpha = 1;
};
for (const k of ['blkOut', 'blkHush']) FX_FLOOR.add(k);

// the dragon in it: he bears down while the hero is low; the cut goes in and snaps his head back; he shuts his mouth on it and
// curls round it, shaking; he looks up at what is over him; the blow drives him into the ground and what is in him throws him
// open with his head to the sky; and he comes down
Object.assign(BLK_POSES, {
  blkVp: blkPose({ a: 6, b: 40, c: 10, look: -10, jaw: 40, glow: 1.3, climb: 1, heat: 1.9, rr: 1.36, rh: 2.1, nS: 22, nE: 10, nC: 1, fS: 18, fC: 1, tA: 24, tC: 8, x: 0 }),
  blkVh: blkPose({ a: -24, b: -28, c: -18, look: -26, jaw: 42, glow: 1.6, climb: 0.95, heat: 1.5, rr: 1.1, rh: 1.2, rs: -14, nS: -46, nE: -36, nC: 1, fS: -40, fE: -24, fC: 1, tA: 14, tC: 12, x: -10 }),
  blkVc: blkPose({ a: 4, b: 34, c: 34, look: 18, jaw: 2, glow: 1.7, climb: 0.45, heat: 1.2, rr: 0.84, rh: 0.8, nS: 34, nE: 30, nC: 0.3, fS: 30, fE: 24, fC: 0.3, tA: -4, x: -6 }),
  blkVd: blkPose({ a: 10, b: 46, c: 38, look: 20, jaw: 5, glow: 2, climb: 0.02, heat: 2, rr: 0.7, rh: 0.6, nS: 40, nE: 34, fS: 36, fE: 28, tA: -8, tC: -6, x: -6 }),
  blkVl: blkPose({ a: -6, b: 0, c: -20, look: -34, jaw: 22, glow: 2, climb: 0.1, heat: 2, rr: 0.72, rh: 0.8, nS: 10, nE: 20, nC: 0.6, fS: 4, fE: 16, fC: 0.6, tA: -6, tC: -4, x: -10 }),
  blkVs: blkPose({ a: 36, b: 104, c: 4, look: -34, jaw: 34, glow: 2, climb: 0.1, heat: 2, rr: 0.8, rh: 1.2, nS: 30, nE: -16, nC: 1, fS: 20, fC: 1, tA: 12, tC: 10, x: -2, rx: 14, ry: 22 }),
  blkVo: blkPose({ a: -30, b: -26, c: -34, look: -50, jaw: 48, glow: 1.4, climb: 0.6, heat: 2, rr: 1.75, rh: 2.6, rs: -46, nS: -96, nE: -40, nC: 1, fS: -88, fE: -26, fC: 1, tA: 24, tC: 20, x: -14, ry: -8 }),
  blkVq: blkPose({ a: -26, b: -18, c: -36, look: -46, jaw: 42, glow: 0.9, climb: 0.8, heat: 1.5, rr: 1.5, rh: 1.6, rs: -70, nS: -84, nE: -26, nC: 1, fS: -78, fE: -16, fC: 1, tA: 18, tC: 14, x: -12, ry: -4 }),
  blkVf: blkPose({ a: 30, b: 92, c: 6, look: -30, jaw: 14, glow: 0.1, climb: 1, heat: 0.5, rr: 0.9, rh: 0.3, rs: -70, nS: 26, nE: -10, fS: 14, tA: -4, x: -2, rx: 16, ry: 26, eye: 0.5 }),
});
function blkWonPose(p, T, a) {
  const W = a.blows[7].L, s = (a.done && View.F ? Math.max(T, View.F.t) : T) - W, E = BLK_WIN.burst, X = BLK_WIN.cut, H = BLK_WIN.hit; if (s < 0.16) return;
  const q = Object.assign({}, poseAt([{ t: 0.16, pose: 'blkC', in: 0 }, { t: BLK_WIN.coil + 0.3, pose: 'blkVp', in: 0.4 }, { t: H - 0.02, pose: 'blkVp', in: 0 }, { t: H + 0.08, pose: 'blkVh', in: 0.1, ease: 'out' }, { t: H + 0.18, pose: 'blkVh', in: 0 }, { t: H + 0.48, pose: 'blkVc', in: 0.3 }, { t: BLK_WIN.top - 0.1, pose: 'blkVd', in: 0.34 }, { t: BLK_WIN.top + 0.32, pose: 'blkVl', in: 0.36 }, { t: E - 0.03, pose: 'blkVl', in: 0 }, { t: E + 0.05, pose: 'blkVs', in: 0.08, ease: 'in' }, { t: E + 0.16, pose: 'blkVs', in: 0 }, { t: E + 0.3, pose: 'blkVo', in: 0.14, ease: 'out' }, { t: E + 0.98, pose: 'blkVq', in: 0.6 }, { t: E + 1.5, pose: 'blkVf', in: 0.48, ease: 'in' }, { t: E + 2.05, pose: 'blkVf', in: 0 }], BLK_POSES, 'idle', s));
  const sh = (s > H + 0.3 && s < E ? (s - H - 0.3) / (E - H - 0.3) : s >= E && s < E + 1 ? 1 - (s - E) : 0), k = smooth(clamp((s - 0.16) / 0.14, 0, 1)) * (1 - smooth(clamp((s - E - 2.05) / 0.9, 0, 1)));
  q.x += 2.4 * sh * Math.sin(T * 62); q.b += 2 * sh * Math.sin(T * 47); q.look += 3 * sh * Math.sin(T * 55);
  for (const n in q) if (typeof q[n] === 'number' && typeof p[n] === 'number' && n !== 'beat' && n !== 'gone' && n !== 'fl' && n !== 'swim' && n !== 'walked') p[n] = lerp(p[n], q[n], k);
  if (a.blkBlown && s > E + 0.14 && s < E + 0.15 + 1.9) p.gone = 7;
}

// ---------------------------------------------------------------- the hero in it
const blkAtHeart = v => { const J = blkJoints(v.p || BLK_POSES.idle), d = v.u.side === 'enemy' ? -1 : 1; return { x: v.x + d * J.heart.x, y: v.y + (v.lift || 0) + J.heart.y }; };
const blkClashOf = (V, v) => { const a = V.F && V.F.act; return a && a.id === 'blkClash' && a.blkHero === v.u ? a : null; };
// his run across (k 0..1, n: pairs of strides): long ones, each foot down flat and drawn back under him, then lifted and swung through; leaning
// into it with the blade trailed behind
function blkRunPose(v, k, n) {
  const P = v.art.poses, R = P.ready; if (!R || R.stOn === undefined) return null;
  const ph = k * n, foot = q => { q = ((q % 1) + 1) % 1; return q < 0.45 ? [15 - 30 * q / 0.45, 0] : [-15 + 30 * smooth((q - 0.45) / 0.55), 9 * Math.sin(Math.PI * (q - 0.45) / 0.55)]; }, L = foot(ph), B = foot(ph + 0.5), sw = Math.sin(TAU * ph);
  return Object.assign({}, R, { stOn: 1, sth: 11 + 1.4 * Math.abs(sw), stf: 4, stt: 6, sLf: L[0], sLs: -3, sLu: L[1], sRf: B[0], sRs: 3, sRu: B[1], crouch: 6, leanF: 0.5, twist: 0.3 * sw, hRf: -6 + 3 * sw, hRs: 12, hRu: 56, hLf: 12 - 6 * sw, hLs: -8, hLu: 62, bYaw: 2.7, bPitch: -0.25 });
}
// where he is from the leap until he is home again: feet on the stage, and how far off it
function blkLeap(a, v, t) {
  const W = BLK_WIN, s = t - a.blows[7].L, h = s - W.burst - W.home, u = v.u, D = a.actor, X = D.x - 92, Y = D.y + 3; if (s < W.rise || h > 0.5) return null;
  const g = clamp((s - W.rise) / (W.top - W.rise), 0, 1), f = clamp((s - W.fall) / (W.burst - W.fall), 0, 1), k = h > 0 ? 1 - smooth(clamp(h / 0.46, 0, 1)) : 1, go = 1 - Math.pow(1 - g, 1.7);
  return { x: lerp(u.x, X - 22 * (1 - f), go * k), y: lerp(u.y, Y, go * k), up: h > 0 ? 46 * Math.sin(Math.PI * clamp(h / 0.46, 0, 1)) : (100 * (1 - Math.pow(1 - g, 2.2)) + 8 * smooth(clamp((s - W.top) / (W.fall - W.top), 0, 1))) * (1 - f * f) };
}
// his poses: [seconds, pose, how long it takes to get there, ease]
function blkClashPose(V, v, a, t) {
  const P = v.art.poses, S = blkSwingT(a), B = a.blows, E = B[8].L, T = t, K = [];
  const add = (w, pose, d, e) => K.push({ t: w, pose, in: d, ease: e });
  if (a.blkIn) add(a.t0, 'ready', 0); else if (a.blkFor) { add(a.t0, 'kneel', 0); add(a.t0 + BLK_STAND, 'kneel', 0); add(a.t0 + BLK_STAND + 0.42, 'ready', 0.42); } else { add(a.t0 + BLK_JET + 0.08, 'idle', 0); add(a.t0 + BLK_JET + 0.28, 'braced', 0.18, 'out'); }
  add(S - 0.3, 'gatherA', 0.24, 'out'); add(S - 0.06, 'coilC', 0.2); add(S + 0.02, 'cutA', 0.07, 'in'); add(S + 0.1, 'cutA', 0); add(S + 0.3, 'counter', 0.2);
  for (let i = 0; i < 8; i++) { const b = B[i]; if (!b.grade || T < b.L) break; const ok = b.grade === 'clean' || b.grade === 'good'; add(b.L + 0.07, ok ? 'hfThrust' : 'braced', 0.07, 'out'); add(b.L + 0.36, 'counter', 0.24); }
  // (won: low, his blade down and back, and up through it with all of him; then up over him and down on him)
  if (a.blkWon) { const W = B[7].L, X = W + BLK_WIN.cut, G = E + BLK_WIN.home; add(W + BLK_WIN.coil + 0.26, 'cwLow', 0.26, 'out'); add(X - 0.1, P.blkLow ? 'blkLow' : 'cwLow', 0.4); add(X, 'reRise', 0.09, 'in'); add(X + 0.08, 'reUp', 0.08, 'out'); add(X + 0.2, 'reUp', 0); add(X + 0.4, 'ulCall2', 0.2, 'in'); add(W + BLK_WIN.rise, 'reLow', 0.16); const N = (n, o) => (P[n] ? n : o); add(W + BLK_WIN.top - 0.1, N('blkTop', 'ulHang'), 0.36); add(W + BLK_WIN.fall, N('blkTopC', 'ulCoil'), 0.36); add(E, N('blkDown', 'ulSlam'), 0.26, 'in'); add(E + 0.14, N('blkDownF', 'ulSlamF'), 0.14, 'out'); add(G - 0.2, N('blkDownF', 'ulSlamF'), 0); add(G - 0.01, 'reLow', 0.18); add(G + 0.2, 'hop', 0.18, 'out'); add(G + 0.48, 'reLow', 0.16); add(G + 1.05, 'settle', 0.4); add(G + 1.5, 'idle', 0.35); }
  return poseAt(K, P, v.art.rest, T);
}
{
  const po0 = View.poseOf;
  View.poseOf = function (v, t) {
    const a = blkClashOf(this, v), r = po0.call(this, v, t); if (!a || (a.blkFor && !a.blkUp && t < a.t0 + BLK_STAND - 0.1 && !v.blkSc)) return r;
    const s = t - a.t0, E = a.blows[8].L; if (!a.blkFor && s < BLK_JET + 0.08) return r;
    const bk = a.blkAt && a.blkBack > 0 && a.blkBack < 1 ? Math.sin(Math.PI * a.blkBack) : 0;          // (off the floor on his way home)
    if (a.blkAt && s < blkStepOf(a) + blkRunOf(a)) { const rp = blkRunPose(v, clamp((s - blkStepOf(a)) / blkRunOf(a), 0, 1), a.blkIn ? 3.5 : 2); if (rp) { const q = poseMix(blkClashPose(this, v, a, t), rp, smooth(clamp((s - blkStepOf(a)) / 0.1, 0, 1)) * (1 - smooth(clamp((s - blkStepOf(a) - blkRunOf(a) + 0.1) / 0.1, 0, 1)))); v.brDrawn = Object.assign({}, q); return { p: q, dx: 0, dy: 0, dz: 0, smear: null }; } }
    // (lost: the blow's own hurt or fall shows)
    if (a.done && !a.blkWon) return bk ? Object.assign({}, r, { dx: 0, dy: (r.dy || 0) - Math.round(34 * bk) }) : r;
    const k = a.blkFor ? 1 : smooth(clamp((s - BLK_JET - 0.08) / 0.12, 0, 1)), out = a.blkWon ? 1 - smooth(clamp((t - E - BLK_WIN.home - 1.5) / 0.2, 0, 1)) : 1, p = poseMix(r.p, blkClashPose(this, v, a, Math.floor(t * 60) / 60), k * out);
    v.brDrawn = Object.assign({}, p); const J = a.blkWon ? blkLeap(a, v, t) : null; if (J) return { p, dx: Math.round(J.x - v.u.x), dy: -Math.round(J.up), dz: Math.round(v.u.y - J.y), smear: null };
    return { p, dx: Math.round(r.dx * (1 - k * out)), dy: -Math.round(14 * bk), dz: 0, smear: null };
  };
  // the interface and its notes are away from when his fire leaves him until the whole scene is over (main.js drawHud asks)
  const sh0 = View.sceneHide;          // (2026-12-25: it used to put away whoever asked before it: the Harbour Master's lighthouse and his own rise)
  View.sceneHide = function (F, t) {
    const z = sh0 ? sh0.apply(this, arguments) || 0 : 0; if (z > 0) return z;
    const a = F && F.act, m = this.scHid; if (a && a.id === 'blkClash' && a.blows[8] && !F.over) { const k = smooth(clamp((t - a.t0 - 2.3) / 0.35, 0, 1)); this.scHid = { F, t, k }; return k; }
    return m && m.F === F && t >= m.t ? m.k * (1 - smooth(clamp((t - m.t - 0.1) / 0.4, 0, 1))) : 0;
  };
  const busy = () => App.screen === 'fight' && App.F && App.F === View.F && View.sceneHide(App.F, App.F.t) > 0;
  if (typeof GlossNote !== 'undefined') { const d0 = GlossNote.draw; let was = 0; GlossNote.draw = function (now) { const d = now - was; was = now; if (busy()) { if (this.cur && d > 0 && d < 1) this.t0 += d; return; } return d0.call(this, now); }; }
  if (typeof Coach !== 'undefined') { const d0 = Coach.draw; let was = 0; Coach.draw = function (t) { const d = App.wall - was; was = App.wall; if (!this.on && busy()) { if (this.tip && d > 0 && d < 1) this.tip.t0 += d; return; } return d0.apply(this, arguments); }; }
  const af0 = View.drawAimFloor; View.drawAimFloor = function () { const a = this.F && this.F.act; if (a && a.blkWon && this.F.t > a.blows[7].L + 0.2) return; return af0.apply(this, arguments); };
  const on0 = View.on;
  View.on = function (e) {
    if (e.type === 'land' && e.act.blkWon && e.blow.def.over && !e.counter && !e.party) return;          // (won: nothing lands on him, so no guard's spark)
    const r = on0.call(this, e);
    // (from the bench: he has their place, and their own picture stays on by itself until it runs off)
    if (e.type === 'blkCame') { const old = this.vis[e.slot], v = this.vis[e.slot] = this.mkVis(e.unit); v.blkSc = true; v.downSeen = null; old.blkOff = true; this.vis.push(old); Sfx.play('dash', 0); return r; }
    if (e.type !== 'blkStood') return r; const v = this.of(e.unit), u = e.unit, t = e.t; if (!v) return r;
    v.fallT = null; v.downSeen = null; v.blkSc = true; v.react = null; this.kinSay = { u, t0: t + 0.15, text: 'Not yet.' };
    this.num(u, null, 0, '+' + e.heal, 'heal', t + 0.1); Sfx.play('ignite', 0); Sfx.play('bellHit', 0);
    for (const i of [0, 1]) Fx.ring({ x: u.x, y: u.y, t0: t + i * 0.14, r0: 34, r1: 5, ry: 0.35, life: 0.3, tones: ['#fff6dc', '#ffb04a', '#e0502a'] });
    this.lights.push({ follow: v, r: 46, col: [255, 160, 80], a: 0.28, t0: t, life: 0.7, grow: true });
    return r;
  };
  // the camera: on the hero as he gets up and as it comes at him, then on the place where the two meet
  const c0 = ART.blackSun.cineCam;
  ART.blackSun.cineCam = function (V, a, t, c) {
    if (a.id !== 'blkClash') return c0.call(this, V, a, t, c);
    const B = a.blows, h = B[0].tgt || a.target, S = blkSwingT(a), v = V.of(a.blkHero || h), up = a.blkIn ? a.t0 + BLK_COME - 0.2 : a.blkFor ? a.t0 + BLK_STAND - 0.45 : a.t0 + BLK_JET - 0.25; if (!h || !v) return null;
    if (a.blkWon && t > B[7].L + 0.2) {
      const s = t - B[7].L, W = BLK_WIN, o = blkAtHeart(V.of(a.actor)), hx = v.x, hy = v.y || h.y, go = smooth(clamp((s - W.cut + 0.04) / 0.36, 0, 1)), out = smooth(clamp((s - W.fall) / 0.28, 0, 1)), end = smooth(clamp((s - W.burst - 1.4) / 1.2, 0, 1)), k = smooth(clamp((s - 0.2) / 0.5, 0, 1)), mid = lerp(hx, a.actor.x, 0.42);
      let x = lerp(mid, hx + 26, k), y = hy - 62 + 16 * k, z = lerp(1.42, 1.95, k); x = lerp(x, o.x, go); y = lerp(y, a.actor.y - 84, go); z = lerp(z, 1.55 + 0.22 * clamp((s - W.hit) / 0.6, 0, 1), go);
const up = smooth(clamp((s - W.rise + 0.05) / 0.45, 0, 1)), hg = smooth(clamp((s - W.top) / (W.fall - W.top), 0, 1));
      x = lerp(x, lerp(v.x, a.actor.x, lerp(0.5, 0.36, hg)), up); y = lerp(y, a.actor.y - lerp(132, 148, hg), up); z = lerp(z, lerp(1.2, 1.24, hg), up);
      x = lerp(x, a.actor.x - 92, out); y = lerp(y, a.actor.y - 116, out); z = lerp(z, 1.05, out); return { x: lerp(x, c.x, end), y: lerp(y, c.y, end), z: lerp(z, c.z, end) };
    }
    const vx = a.blkIn && a.blkTo ? Math.max(v.x, a.blkTo.x - 40) : v.x, k = smooth(clamp((t - up) / 0.7, 0, 1)) * (1 - smooth(clamp((t - B[8].L - 0.5) / 0.7, 0, 1))), m = smooth(clamp((t - S + 0.02) / 0.6, 0, 1)), hy = v.y || h.y; if (k <= 0) return null;
    return { x: lerp(c.x, lerp(vx, a.actor.x, lerp(t < a.t0 + BLK_JET ? 0.42 : lerp(0.42, 0.32, smooth(clamp((t - a.t0 - BLK_JET) / 0.5, 0, 1))), 0.42, m)), k), y: lerp(c.y, hy - lerp(50, 62, m), k), z: lerp(c.z, Math.max(c.z, lerp(1.42 + 0.2 * smooth(clamp((t - a.t0 - BLK_JET) / 0.5, 0, 1)), 1.42, m)), k) };
  };
}

// ---------------------------------------------------------------- what is seen and heard
function blkClashFx(V, a, t, due, dir, av, o) {
  const { play, shake, light, hit, sparks, wave, sd } = o, B = a.blows, u = a.actor, T0 = a.t0, E = B[8], J = T0 + BLK_JET, S = blkSwingT(a), W = B[7].L, end = () => (a.blkWon ? B[7].L + BLK_WIN.hit : E.L), cut = () => (a.blkWon ? B[7].L + BLK_WIN.cut : null), T1 = end(), hero = a.blkHero, H = () => hit(B[0], 26);
  [0.1, 0.55, 1.0, 1.4].forEach((s, i) => { if (due('g' + i, T0 + s)) play('blkGlow', T0 + s, { i: Math.min(2, i) }); });
  // (the end of the blade, held out at it)
  const tip = () => { const c = H(); return c && { x: c.x - dir * (hero ? 34 : 12), y: c.fy - (hero ? 25 : 26) }; };
  // (how far along from them to him the two meet: 1 his teeth, 0 them. It comes on alone until the swing)
  const seam = T => {
    const A = tip(), m = blkMouthAt(av), c = H(); if (!A) return null; let k = 0.42, j = 0;
    if (T < S) { const q = clamp((T - J) / (S - J), 0, 1); k = 1 - 0.95 * (0.35 * easeOut(q) + 0.65 * q); }
    else { const q = T - S; k = lerp(0.05, 0.42, easeOut(clamp(q / 0.34, 0, 1))) + 0.07 * Math.sin(Math.PI * clamp(q / 0.5, 0, 1)); j = Math.exp(-q * 7); }
    for (let i = 0; i < 8; i++) { const b = B[i]; if (!b || !b.grade || T < b.L) break; const q = T - b.L, g = b.grade === 'clean' ? 0.05 : b.grade === 'good' ? 0.03 : -0.07, on = smooth(clamp(q / 0.12, 0, 1)), kick = Math.exp(-q * 7) * on; k += g * on + (g > 0 ? 0.07 : -0.07) * kick; j = g > 0 ? Math.max(j, kick) : Math.min(j, -kick); }          // (a shove, and it gives a little of it back)
    const X = cut(), z = X == null ? smooth(clamp((T - end() + 0.35) / 0.35, 0, 1)) : clamp((T - X) / (end() - X), 0, 1);
    if (X == null) k = lerp(k, 0, z); else { k = lerp(k, 0.05, smooth(clamp((T - W - BLK_WIN.coil) / 0.6, 0, 1))); k = lerp(k, 1, z); if (z > 0) j = 1 - z; }          // (won: it comes at him while he is low, and goes the whole way back)
    k = clamp(k + Math.sin(T * 31) * 0.005 * (1 - z), 0, 1); return { x: lerp(A.x, m.x, k), y: lerp(A.y, m.y, k), j, c, k, A, m };
  };
  if (due('jet', J)) { Fx.kind('blkTwo', { seam, S, end, cut, won: () => a.blkWon, pal: blkOurs(hero || B[0].tgt || a.target), t0: J, life: E.L + 1.2 - J, seed: sd(1) }); play('blkRoar', J - 0.05); play('blkBreath', J, { dur: T1 - J + 0.2, big: true }); shake(J, 3, 0.4); }
  // it is one of the others it is for: they cover up, and he comes
  if (a.blkFor) {
    const f = V.vis.find(q => q.u === a.blkFor && !q.runner), v = V.of(hero), G = blkStepOf(a), D = blkRunOf(a);
    // (covered, they get away while he holds it)
    if (a.blkIn && a.blkUp && f && due('flee', S + 0.75)) { f.react = null; f.runner = true; f.run = { t0: S + 0.75, dur: 0.8, from: 0, to: -(f.u.x + 70), away: true }; play('dash', S + 0.75); Fx.dust({ x: f.u.x, y: f.u.y, dir: 1, n: 6, t0: S + 0.75 }); }
    if (f && due('cov', J - 0.1)) f.react = { kind: 'braced', t0: J - 0.1, w: 0.3 };
    if (f && due('cov2', J + 0.3)) f.react = { kind: 'braced', t0: J + 0.3, w: 0.3 };
    if (v && a.blkAt && due('run', T0 + G)) { play('dash', T0 + G); if (!a.blkIn) Fx.dust({ x: a.blkAt.x, y: a.blkAt.y, dir: -1, n: 6, t0: T0 + G }); }
    if (a.blkAt && due('stop', T0 + G + D - 0.04)) Fx.dust({ x: hero.x + 8, y: hero.y, dir: 1, n: 7, t0: T0 + G + D - 0.04 });
    if (a.done && !a.blkWon && a.blkAt && due('back', E.L + 0.55)) { play('dash', E.L + 1); Fx.dust({ x: a.blkAt.x, y: a.blkAt.y, dir: -1, n: 7, t0: E.L + 0.6 }); }
  }
  // the swing
  if (due('draw', S - 0.4)) { const v = V.of(hero || B[0].tgt); play('flare', S - 0.34); if (v) { Fx.ring({ x: v.x, y: v.u.y, t0: S - 0.4, r0: 40, r1: 6, ry: 0.35, life: 0.34, tones: ['#fff6dc', '#ffb04a', '#e0502a'] }); V.lights.push({ follow: v, r: 44, col: [255, 170, 80], a: 0.3, t0: S - 0.4, life: 0.4, grow: true }); } }
  if (due('swing', S - 0.05)) {
    const c = H(), z = seam(S); play('whoosh', S - 0.04); play('ignite', S + 0.01); play('crack', S + 0.02); play('blkLick', S, { i: 1, big: true }); shake(S, 5, 0.3);
    if (c && hero) { Fx.slash({ x: c.x - dir * 4, y: c.fy - 32, dir: -dir, t0: S - 0.05, a0: 150, a1: -40, r: 40, w: 12, life: 0.3, tones: ['#ffffff', '#ffe27a', '#f08a1c'] }); Fx.kind('flameArc', { x: c.x - dir * 4, y: c.fy - 32, r: 46, w: 15, a0: 150, a1: -40, dir: -dir, ry: 0.92, sweep: 0.05, h: 40, t0: S - 0.05, life: 0.5, seed: 77 }); Fx.dust({ x: c.x - 10, y: c.fy, dir: -1, n: 8, t0: S }); }
    if (z) { light(z.x, z.y, 130, S, 0.3, 0.6, [255, 220, 150]); Fx.ring({ x: z.x, y: z.y, t0: S + 0.02, r0: 5, r1: 46, ry: 0.92, life: 0.3, tones: ['#ffffff', '#ffe27a', '#f08a1c'] }); sparks(z.x, z.y, S + 0.02, 26, 300, -0.5); }
  }
  for (let i = 0, T = J; T < T1 + 0.1; i++, T += 0.08) if (due('l' + i, T)) { const z = seam(T); if (z) { const own = T > S; light(z.x, z.y, own ? 110 : 80, T, 0.16, own ? 0.3 : 0.2, own ? [255, 190, 110] : [255, 90, 40]); if (i % 2 && own) Fx.sparks({ x: z.x, y: z.y, dx: i % 4 ? 0.4 : -0.4, dy: -1, n: 4, speed: 170, t0: T, tones: ['#ffffff', '#ffe0a0', '#ff9030'] }); } }
  B.slice(0, 8).forEach((b, i) => { if (due('h' + i, b.L)) { const z = seam(b.L), ok = b.grade === 'clean' || b.grade === 'good'; play('blkLick', b.L, { i: i % 3, big: b.grade === 'clean' }); shake(b.L, 1.6 + i * 0.2, 0.14); if (z) Fx.sparks({ x: z.x, y: z.y, dx: ok ? -dir : dir, dy: -0.5, n: 12, speed: 230, t0: b.L, tones: ['#ffffff', '#ffe0a0', '#ff9030'] }); } });
  if (!a.blkWon) { if (due('end', T1)) { const c = hit(E); if (c) { play('blkSlam', T1, { big: true }); play('blkHit', T1, { i: 2 }); shake(T1, 11, 0.7); light(c.x, c.y, 200, T1, 0.5, 0.34, [255, 210, 150]); Fx.kind('blkRingDie', { x: c.x, y: c.y, r: 16, t0: T1, life: 0.9, seed: sd(5) }); sparks(c.x, c.y, T1, 34, 320, -0.7); if (a.blkAt) wave(c.x, c.fy + 2, 46, T1, 0.42, sd(6)); else wave(c.x, c.fy + 2, 96, T1, 0.8, sd(6)); } } return; }
  // won
  const v = V.of(hero || B[0].tgt || a.target), pal = blkOurs(hero || B[0].tgt || a.target), L0 = W + BLK_WIN.coil, X = cut(), O = E.L, gold = [255, 200, 110]; if (!v) return;
  if (due('low', L0)) {
    Fx.kind('blkHush', { t0: L0, H: T1, E: O, life: O + 1.7 - L0 }); play('slowmo', L0); play('flare', L0 + 0.1); play('charge', L0 + 0.1); shake(L0 + 0.1, 2.4, X - L0);
    Fx.kind('blkEdgeF', { at: () => { if (!v.art.edge || !v.p) { const c = V.bladeAt(v); return [c, { x: c.x, y: c.y - 14 }]; } const f = v.flip ? -1 : 1; return v.art.edge(v.p).map(q => ({ x: v.x + q.x * f, y: v.y + v.lift + q.y })); }, dur: X - L0, T1: X + 0.3, pal, t0: L0 + 0.12, life: X + 0.5 - L0, seed: sd(11) });
    V.lights.push({ follow: v, r: 74, col: gold, a: 0.3, t0: L0 + 0.1, life: X - L0 - 0.1, grow: true });
  }
  if (due('cut', X - 0.03)) {
    const c = V.bladeAt(v), gx = v.x, gy = v.u.y; play('whoosh', X - 0.03); play('ignite', X); play('crack', X + 0.01); play('blkLick', X, { i: 2, big: true }); play('blkSlam', X + 0.02, { big: true }); shake(X, 8, 0.35); light(gx + 20, gy - 40, 190, X, 0.35, 0.8, gold);
    Fx.kind('blkMoon', { at: T => { const z = seam(Math.min(T, end())); return z && { x: z.x - dir * Math.max(0, T - end()) * 60, y: z.y }; }, dir: -dir, go: T1 - X, t0: X, life: T1 - X + 0.2, pal, seed: sd(12) });
    for (const s of [-1, 1]) { Fx.dust({ x: gx + s * 8, y: gy, dir: s, n: 8, t0: X }); Fx.dust({ x: gx + s * 6, y: gy, dir: s, n: 5, t0: X + 0.4 }); }
  }
  if (due('in', T1)) { const m = blkMouthAt(av); play('blkGulp', T1, { i: 2 }); play('blkHit', T1, { i: 2 }); shake(T1, 7, 0.3); light(m.x, m.y, 150, T1, 0.4, 0.5, gold); }
  if (due('hold', T1 + 0.3)) { const d = O - T1 - 0.3; play('blkGlow', T1 + 0.3, { i: 2 }); play('blkBeat', T1 + 0.3); play('blkBeat', T1 + 0.85); play('blkCreak', T1 + 0.42, { i: 1 }); play('blkCreak', T1 + 0.6, { i: 3 }); shake(T1 + 0.4, 2, d); Fx.kind('blkCracks', { v: av, dur: d, P0: W + BLK_WIN.top + 0.12, P1: W + BLK_WIN.fall - 0.08, t0: T1 + 0.3, life: d + 0.16, pal, seed: sd(13) }); Fx.kind('blkAlight', { v: av, dur: d, P0: W + BLK_WIN.top + 0.12, P1: W + BLK_WIN.fall - 0.08, t0: T1 + 0.3, life: d + 0.16, pal, seed: sd(13) }); V.lights.push({ x: av.x, y: u.y - 70, r: 120, col: gold, a: 0.24, t0: T1 + 0.3, life: d, grow: true }); }
  // up over him
  const RI = W + BLK_WIN.rise, TP = W + BLK_WIN.top, FA = W + BLK_WIN.fall;
  if (due('up', RI)) {
    play('dash', RI); play('whoosh', RI + 0.02); shake(RI, 3, 0.2); for (const s of [-1, 1]) Fx.dust({ x: v.x + s * 8, y: v.u.y, dir: s, n: 9, t0: RI });
    Fx.kind('blkGreat', { at: () => { if (!v.art.edge || !v.p) { const c = V.bladeAt(v); return [c, { x: c.x, y: c.y - 14 }]; } const f = v.flip ? -1 : 1; return v.art.edge(v.p).map(q => ({ x: v.x + q.x * f, y: v.y + v.lift + q.y })); }, k: T => smooth(clamp((T - RI - 0.18) / (FA - RI - 0.3), 0, 1)), E: O, pal, t0: RI + 0.1, life: O + 0.6 - RI, seed: sd(16) });
  }
  if (due('hang', TP - 0.1)) { play('slowmo', TP - 0.1); play('charge', TP); play('blkLick', TP, { i: 2, big: true }); shake(TP, 2, FA - TP); V.lights.push({ follow: v, r: 130, col: gold, a: 0.3, t0: TP - 0.1, life: O - TP, grow: true }); }
  if (due('fall', FA)) { play('whoosh', FA); play('ignite', FA + 0.02); }
  // it lands
  if (due('out', O)) {
    const z = O + 0.15; play('blkSlam', O, { big: true }); play('crack', O); play('blkHit', O, { i: 2 }); play('blkErupt', z); play('blkRoar', z + 0.06); play('ignite', z); play('blkErupt', O + 0.34, { i: 2 }); shake(O, 14, 1.3);
    Fx.kind('blkOut', { at: () => ({ x: blkAtHeart(av).x }), y: u.y + 3, t0: z, life: 1.75, pal, seed: sd(14) }); Fx.kind('blkSkyRing', { x: u.x, y: 34, t0: z + 0.16, life: 1.25, far: 470, fl: 0.17, th: 26, tail: 4.2, pal, seed: sd(17) }); Fx.kind('blkFloorRing', { x: u.x, y: u.y + 4, t0: z + 0.02, life: 0.8, far: 250, fl: 0.2, th: 9, tail: 3, pal, seed: sd(15) });
    const on = [0, 1, 2, 3, 4, 5, 6].filter(i => BLK_ORDER.indexOf(i) >= (u.mem.broke || 0)); a.blkBlown = 1.95; if (on.length) { Fx.kind('blkBlown', { v: av, on, back: 1.1, t0: O + 0.15, life: 1.9, seed: sd(18) }); play('blkClang', O + 0.12); on.forEach((i, n) => play('blkHome', O + 1.7 + n * 0.05, { i: n })); }
    for (let i = 0; i < 4; i++) light(u.x - dir * -70, u.y - 40 - i * 60, 220, O + i * 0.1, 0.9, 0.35, gold);
    for (const f of V.F.living('hero')) if (f !== hero) { const q = V.of(f); if (q) q.react = { kind: 'braced', t0: O + 0.1, w: 0.9 }; Fx.dust({ x: f.x - 6, y: f.y, dir: -1, n: 5, t0: O + 0.2 }); }
  }
  if (due('hm', O + BLK_WIN.home)) { play('dash', O + BLK_WIN.home); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 6, t0: O + BLK_WIN.home }); Fx.dust({ x: (a.blkAt || hero || v.u).x, y: (a.blkAt || hero || v.u).y, dir: -1, n: 6, t0: O + BLK_WIN.home + 0.44 }); }
  if (due('drop', O + 1.48)) { play('blkSlam', O + 1.48, { big: true }); shake(O + 1.48, 5, 0.4); for (let i = -2; i <= 2; i++) Fx.dust({ x: u.x + i * 30, y: u.y, dir: i < 0 ? -1 : 1, n: 6, t0: O + 1.48 }); }
}
// the second cut's wind-up: lower than any of his others, the blade right back behind him
{
  const c0 = View.mkVis;
  View.mkVis = function (u) { const v = c0.call(this, u), P = v.art && v.art.poses; if (P && P.cwLow && !P.blkLow && u.kind === 'hero') P.blkLow = Object.assign({}, P.cwLow, { crouch: (P.cwLow.crouch || 0) + 5, leanF: (P.cwLow.leanF || 0) + 0.12 });
    // (over him: the blade straight up, cocked back, then over his head and down in front with both hands)
    if (P && u.kind === 'hero' && !P.blkTop && P.ulHang && P.cutC && 'bPitch' in P.cutC) { P.blkTop = Object.assign({}, P.ulHang, { bYaw: 0, bPitch: 1.75, spin: 0 }); P.blkTopC = Object.assign({}, P.ulCoil, { bYaw: 0, bPitch: 2.2, spin: 0 }); P.blkDown = Object.assign({}, P.cutC, { bYaw: 0, bPitch: -0.06, spin: 0 }); P.blkDownF = Object.assign({}, P.cutC, { bYaw: 0, bPitch: -0.14, spin: 0, crouch: P.cutC.crouch + 2 }); }
    return v; };
}
