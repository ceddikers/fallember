'use strict';
// THE ARENA, THE LAST, ROUND 3: THE CRATER (docs/plan/88-arena-salt-glass-last.md 6.3). A mile wide, and an hour old. Its wall goes all the way round; where the sword came down it cut a notch in the rim, and the first light comes in through that. Ash comes down like snow and there's no wind.
// Loads after fields-arena-kit.js and fields-arena-quarry.js (the slabs are its solid stones). The painting worker loads it too.
//   FIELDS.arash      first light. The round before this one ends in it as well (the Shrouded Man falls into it with you)
//   FIELDS.arashday   the same, with the clouds torn open over it and daylight on the ground (after his big move)
//   CRA               where things are, in stage px: hz the row everything on the floor runs to · sun where the light comes from · cut where the notch meets the floor · rim(x) the wall's top edge · foot(x) where it stands on the floor
const CRA = { hz: 172, sun: [398, 152], cut: [398, 199], end: [391, 236],
  rim: x => { const t = (x - 320) / 328, a = Math.abs(t); return 151 - 55 * Math.pow(a, 2.1) - 9 * (arN(x / 41, 1, 9101) - 0.5) - 7 * (arN(x / 13, 2, 9102) - 0.5) - 3 * (arN(x / 4.2, 3, 9103) - 0.5); },
  foot: x => 196 + 15 * Math.pow(Math.abs((x - 320) / 328), 2.4) + 2 * (arN(x / 19, 4, 9104) - 0.5) };
{
  const SKY = arRamp(['#100e17', '#181522', '#221d2d', '#2f2738', '#413243', '#59404b', '#764f50', '#976456', '#bb8061', '#dba475', '#f3cb96', '#ffeac0', '#fffaea']);
  const DAY = arRamp(['#33384e', '#3d4560', '#4b5674', '#5d6b8a', '#7484a2', '#8fa0b8', '#abbacb', '#c8d2da', '#e2e4e0', '#f6eedb', '#fff8e8']);
  const WALL = arRamp(['#0f0d14', '#17141e', '#201c29', '#2b2634', '#383240', '#48404d', '#5b515c', '#71656d', '#8b7d80', '#a89894']);
  const LIT = arRamp(['#2c2028', '#45303a', '#644548', '#875f55', '#ac7f66', '#cfa57f', '#ecca9e', '#ffeac6']);
  const FLOOR = arRamp(['#0c0b11', '#13111a', '#1c1923', '#27232e', '#342f3a', '#443d48', '#574f59', '#6d646b', '#867b7f', '#a29694', '#c0b3ac', '#ddcfc2', '#f4e6d4']);
  const GOLD = arRamp(['#3a2a30', '#5a4040', '#7f5c50', '#a67c62', '#c99e78', '#e6c094', '#fadeb4', '#fff2d2']);
  const NOTCH = y => { const k = clamp((y - 118) / 80, 0, 1.1); return [lerp(383, 392.5, k), lerp(424, 403.5, k)]; };          // (its two sides at row y: straight, and one's steeper than the other)
  const cutIn = (x, y) => { const [a, b] = NOTCH(y); return x > a && x < b; };

  function paint(ST, day) {
    const S = fieldCanvas(), M = S.M, x0 = -M, x1 = AW + M, Z = fieldCanvas(), sx = CRA.sun[0], sy = CRA.sun[1], hzS = 178;
    // ---- the cloud, seen from under it: it runs away to the horizon behind the rim, and the light gets in there and lies along the bottom of it
    for (let y = -M; y < 203; y++) for (let x = x0; x < x1; x++) {
      const h = Math.max(-20, hzS - y), k = 1 / (h + 60), U = (x - sx) * k * 5, D = 900 * k, n = arN2(U * 0.5 + 3, D * 0.4, 9110), m = arN2(U * 1.5 + 1.2 * n, D * 0.9 + n * 1.4, 9111), up = arN2(U * 1.5 + 1.2 * n, D * 0.9 + n * 1.4 + 0.42, 9111), far = Math.hypot((x - sx) * 0.62, (y - sy) * 1.12), core = 12.6 - Math.hypot((x - sx) * 0.95, (y - sy - 5) * 0.8) / 5.4, rel = clamp((m - up) * 3.6 + 0.42, 0, 1);
      const lit = 6.6 * Math.exp(-far / 52) + 4.2 * Math.exp(-far / 150), hung = clamp((m - 0.42) * 3.2, 0, 1); let v = 1 + 2.5 * n + lit * (0.5 + 0.72 * rel) + 1.4 * hung * Math.exp(-far / 230) - 0.8 * clamp((90 - y) / 90, 0, 1); v = Math.max(v, core);
      if (!day) { S.put(x, y, arPick(SKY, v, x, y)); continue; }
      // torn open: one long rip from the notch, up and over everybody's heads. Blue in it, and its edges are the brightest thing there is
      const w = (h + 6) * 0.9 + 26, c = sx - 26 + (120 - y) * -0.62 + 26 * (arN(D * 0.3, 1, 9114) - 0.5), e = (Math.abs(x - c) + 40 * (arN2(U * 1.9 + 9, D * 0.8, 9115) - 0.5) + 11 * (arN2(x / 9, y / 6, 9116) - 0.5)) / Math.max(20, w * (0.42 + 0.0042 * h));
      if (e < 1) { const b = 1 + 5.4 * Math.exp(-far / 120) + 1.5 * clamp((y - 20) / 150, 0, 1), wisp = clamp((arN2(U * 0.9 + D * 0.5, D * 1.1 - U * 0.4, 9117) - 0.5) * 3.4, 0, 1); S.put(x, y, arPick(DAY, Math.max(core - 1.5, b + 2.2 * wisp * wisp + (e > 0.88 ? 2.6 * (e - 0.88) / 0.12 : 0)), x, y)); }
      else { const g = clamp(1 - (e - 1) * 1.7, 0, 1); v += 0.7 + 5.4 * Math.pow(g, 1.8) * (0.55 + 0.7 * rel) + 0.8; S.put(x, y, arPick(SKY, Math.min(v, 11.8), x, y)); }
    }
    // ---- the wall, all the way round. It came down in steps: a cliff with buttresses, then what fell off it lying in fans, and the next cliff
    const E = (x, k) => { const T = CRA.rim(x), F = CRA.foot(x), f = [0, 0.33, 0.68, 1][k]; return k === 0 ? T : k === 3 ? F : lerp(T, F, f) + 12 * (arN(x / 47, k * 5, 9120) - 0.5) + 6 * (arN(x / 12, k * 7, 9121) - 0.5); };
    for (let x = x0; x < x1; x++) {
      const t = (x - 320) / 328, a = Math.abs(t), Q = [0, 1, 2, 3].map(k => E(x, k)), near = Math.pow(a, 1.6), hz = 1 - 0.75 * near, sd = x < sx ? 1 : -1, W = lerp(11, 30, near);
      for (let y = Math.floor(Q[0]); y < Q[3]; y++) {
        if (cutIn(x, y)) continue; let k = 0; while (k < 2 && y >= Q[k + 1]) k++; const L = Math.max(1, Q[k + 1] - Q[k]), q = (y - Q[k]) / L;
        // the nearest buttress: which of its two sides this is, and how far from the gully beside it
        const s = x + 0.34 * (y - Q[k]) * (hash2(Math.floor(x / W), k, 9122) - 0.5) + 2.6 * (arN(x / 5, y / 6, 9123) - 0.5), ci = Math.floor(s / W + k * 0.43); let b1 = 99, b2 = 99, id = 0, dx = 0; for (let i = -2; i <= 2; i++) { const n = ci + i; if (hash2(n, k, 9118) < 0.34) continue; const p = (n + 0.5 + 0.74 * (hash2(n, k, 9124) - 0.5) - k * 0.43) * W, d = Math.abs(s - p); if (d < b1) { b2 = b1; b1 = d; id = hash2(n, k, 9126); dx = s - p; } else if (d < b2) b2 = d; }
        const gul = clamp((b2 - b1) / (W * 0.5), 0, 1), face = dx > 0 ? 1 : -1, cl = 0.34 + 0.4 * gul + 0.14 * (id - 0.5), nz = arN(x / 2.4, y / 3.4, 9125) - 0.5, st = arN(x / 3.1, k * 7 + y / 30, 9119) - 0.5; let v = 2 + 1.7 * hz + 0.4 * k, sunK = 0;
        if (q < cl) { const on = face === sd; v += (on ? 0.6 : -1.1) + 1.3 * (id - 0.5) + 0.9 * nz + 0.7 * st - (gul < 0.16 ? 1.1 : 0) + (b1 < W * 0.05 + 0.4 ? 0.9 : 0) - 0.5 * q; sunK = on ? 0.5 + 0.8 * (id - 0.45) + 0.4 * nz + (b1 < W * 0.06 + 0.5 ? 0.25 : 0) : -1; if (y - Q[k] < 1.2) v += k ? 1.6 : 0.9; }
        else { const u = (q - cl) / Math.max(0.05, 1 - cl); v += 0.7 + 1.1 * u - 1.1 * gul + 1.1 * nz + (face === sd ? 0.35 : -0.35) + (hash2(x, y, 9127) > 0.972 ? 1.1 : 0); sunK = 0.42 + 0.3 * nz + (face === sd ? 0.16 : -0.16) - 0.25 * u; }
        // the first sun: on whatever's turned to it, high up on both sides. By day it's down to the floor
        const reach = day ? 200 : lerp(2, 44, Math.pow(a, 1.2)) * (x < sx ? 1 : 0.8), sun = clamp((Q[0] + reach + 11 * (arN(x / 15, 3, 9128) - 0.5) - y) / 6, 0, 1) * sunK * clamp((Math.abs(x - sx) - (day ? 40 : 84)) / 120, 0, 1);
        if (sun > 0.16 + 0.12 * bayer(x, y)) { S.put(x, y, arPick(LIT, 0.4 + 7 * sun - (day ? 0.5 * k : 0), x, y)); continue; }
        // the notch is light, and what's right beside it gets some
        v += Math.exp(-Math.abs(x - sx) / 17) * 2.2 + (day ? 1.5 : 0); if (y - Q[0] < 1.4 && Math.abs(x - sx) < 190) { S.put(x, y, arPick(SKY, 10.4 - Math.abs(x - sx) / 27, x, y)); continue; } S.put(x, y, arPick(WALL, v, x, y));
      }
    }
    for (let y = 122; y < 200; y++) { const [a, b] = NOTCH(y); for (const [x, s] of [[a, 1], [b, -1]]) for (let i = 0; i < 4; i++) if (y > CRA.rim(x - s * 3)) { const X = Math.round(x) - s * i; S.put(X, y, arPick(SKY, 11.4 - 1.6 * i - (y < 128 ? 1 : 0) + (hash2(y >> 1, i, 9129) - 0.5), X, y)); } }
    // ---- the floor. Bare rock, with ash lying in everything that isn't flat
    for (let y = 190; y < AH + M; y++) for (let x = x0; x < x1; x++) {
      const F = CRA.foot(x); if (y < F) continue; const d = Math.max(9, y - CRA.hz), gx = (x - 320) / d * 60, gz = 6400 / d, sc = 60 / d;
      const big = arN2(gx / 26 + 3, gz / 21, 9130), mid = arN2(gx / 8.5, gz / 7, 9131), nx = arN2((gx + 1.4 * sc) / 8.5, gz / 7, 9131) - mid, ash = clamp((0.62 * big + 0.38 * mid - 0.455) * 7, 0, 1), side = Math.pow(Math.abs((x - 320) / 328), 3);
      // rock: broken flat plates, each with a tilt of its own
      const wx = gx + 5 * (arN(gx / 9, gz / 8, 9132) - 0.5), wz = gz + 5 * (arN(gx / 8, gz / 9, 9133) - 0.5), W = 13, H = 10; let b1 = 9, b2 = 9, id = 0; const cx = Math.floor(wx / W), cz = Math.floor(wz / H); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = (cx + i + 0.5 + 0.8 * (hash2(cx + i, cz + j, 9134) - 0.5)) * W, r = (cz + j + 0.5 + 0.8 * (hash2(cx + i, cz + j, 9135) - 0.5)) * H, D = Math.hypot((wx - p) / W, (wz - r) / H); if (D < b1) { b2 = b1; b1 = D; id = hash2(cx + i, cz + j, 9136); } else if (D < b2) b2 = D; }
      const seam = (b2 - b1) * Math.min(1.6, d / 60), rock = 3.0 + 1.5 * (id - 0.5) + 1.2 * (arN(x / 2.6, y / 1.5, 9137) - 0.5) + (seam < 0.05 ? -2 : seam < 0.12 ? 0.55 : 0), dust = 5.3 + 1.1 * (mid - 0.5) - 9 * nx * (x < sx ? -1 : 1) + 0.6 * (arN(x / 3, y / 1.6, 9138) - 0.5) + (hash2(x, y, 9139) > 0.985 ? -0.9 : 0);
      let v = lerp(rock, dust, bayer(x + 1, y + 2) < ash ? 1 : 0) + 1.5 * Math.exp(-(y - F) / 16) - 1.5 * side - (y > 330 ? (y - 330) * 0.035 : 0);
      // the light that gets in through the notch lies over the floor in one long wedge
      const lx = (x - sx) / d, wd = 0.33 + 0.02 * (arN(x / 9, y / 5, 9140) - 0.5), edge = clamp((wd - Math.abs(lx + 0.01)) * d / 7 + 0.5, 0, 1), fade = clamp(1.12 - (y - 200) / 250, 0.25, 1), pool = Math.exp(-Math.hypot((x - 398) / 200, (y - 205) / 44));
      const on = day ? clamp(1.05 - 0.55 * side, 0, 1) : edge * fade; if (day) v += 1.4; v += 1.2 * pool;
      if (on > 0.15 + 0.7 * bayer(x, y) && !(day && seam < 0.05 && !ash)) { S.put(x, y, arPick(GOLD, (day ? -0.3 : 0.2) + (v - 1.2) * (day ? 0.98 : 0.93), x, y)); continue; }
      S.put(x, y, arPick(FLOOR, v, x, y));
    }
    // ---- where the sword went into the floor: the end of the cut, and the cracks that ran out from it
    { const [cx, cy] = CRA.cut, [ex, ey] = CRA.end; for (let y = Math.floor(CRA.foot(cx)) - 1; y <= ey; y++) { const u = clamp((y - cy) / (ey - cy), 0, 1), w = 5.4 * (1 - Math.pow(u, 1.7)) * (1 + 0.9 * u), X = lerp(cx, ex, u) + 1.4 * (arN(y / 5, 2, 9141) - 0.5); for (let i = -Math.ceil(w) - 1; i <= w + 1; i++) { const x = Math.round(X + i); S.put(x, y, Math.abs(i) > w ? arPick(SKY, i < 0 ? 9.6 - 2.4 * u : 7.6 - 2 * u, x, y) : arPick(SKY, Math.max(1.1 - u, 11.6 - 34 * u - 1.2 * Math.abs(i) / w), x, y)); } } }
    // (long zigzags: a piece one way, the next one the other, thinner all the time)
    const crack = (gx, gz, a, l, w0, sd, deep) => { let run = 0, n = 0, px = null, py = null; const P = []; while (run < l) { const st = 3 + 9 * hash2(n, sd, 9142), A = a + (n & 1 ? 1 : -1) * (0.14 + 0.5 * hash2(n, sd, 9143)); for (let i = 0; i < st; i++) { gx += Math.cos(A); gz += Math.sin(A); run++; if (gz < 32 || gz > 250) { run = 1e9; break; } P.push([gx, gz, run]); } if (deep && n > 0 && hash2(n, sd, 9144) > 0.45) crack(gx, gz, A + (n & 1 ? 0.95 : -0.95), l * (0.12 + 0.2 * hash2(n, sd, 9145)), w0 * 0.5, sd * 7 + n, false); n++; }
      for (const [x1, z1, r] of P) { const d = 6400 / z1, X = 320 + x1 * d / 60, Y = CRA.hz + d, w = w0 * Math.pow(1 - r / l, 0.8) * d / 100; if (Y > AH + 9 || Y < CRA.foot(X) + 2) break; if (px != null) { const m = Math.max(1, Math.ceil(Math.max(Math.abs(X - px), Math.abs(Y - py)))); for (let q = 0; q < m; q++) { const x = lerp(px, X, q / m), y = lerp(py, Y, q / m), k = Math.round(w), h = Math.round(w * 0.42), dk = w > 0.8 ? 0 : 1; for (let j = -h; j <= h; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) * 2 <= k + 0.6) S.put(Math.round(x + i), Math.round(y + j), FLOOR[dk]); const yb = Math.round(y) + h + 1; if (w > 0.45) S.put(Math.round(x), yb, arPick(day ? GOLD : FLOOR, (day ? 5.4 : 7.6) - 2 * r / l, Math.round(x), yb)); } } px = X; py = Y; } };
    { const g0 = [(CRA.end[0] - 320) / (CRA.end[1] - CRA.hz) * 60, 6400 / (CRA.end[1] - CRA.hz)]; for (const [a, l, w, s] of [[-1.28, 58, 2.5, 1], [-2.12, 64, 2.1, 2], [-0.55, 74, 1.8, 4], [-2.9, 88, 1.3, 5], [0.25, 60, 1.1, 8]]) crack(g0[0], g0[1], a, l, w, s, true); }
    // ---- what's lying about: small stuff everywhere, more of it near the edges, and ash on every one
    const stone = (cx, cy, r, sd, far) => { const s = cx < sx ? 1 : -1, a0 = hash2(sd, 1, 9150) * 6, G = day ? GOLD : FLOOR; for (let i = -Math.ceil(r * 2.6); i <= r * 1.5; i++) for (let j = 0; j <= r * 0.5; j++) { const u = i / (r * (i < 0 ? 2.6 : 1.5)); if (u * u + (j / (r * 0.5)) ** 2 < 1 && bayer(cx + i, cy + j) < 0.75) S.put(cx - s * i * -1, cy + Math.round(r * 0.45) + j - 1, FLOOR[2]); }          // (its shadow comes toward us)
      for (let j = -Math.ceil(r * 1.2); j <= r * 0.7; j++) for (let i = -Math.ceil(r * 1.4); i <= r * 1.4; i++) { const an = Math.atan2(j, i), q = r * (0.84 + 0.15 * Math.sin(an * 3 + a0) + 0.1 * Math.sin(an * 5 + a0 * 2.3)); if (Math.hypot(i / 1.26, j) > q || j > r * 0.55) continue; const k = (i * s * 0.62 - j * 0.6) / r, top = j < -r * 0.38 + 0.5 * Math.sin(i * 1.7 + a0); S.put(cx + i, cy + j, top ? arPick(FLOOR, (far ? 6.6 : 8.2) + 1.6 * k, cx + i, cy + j) : k > 0.34 ? arPick(G, day ? 3.4 + 2 * k : 6 + 2 * k, cx + i, cy + j) : arPick(FLOOR, 2.4 + 1.6 * k + 0.9 * (arN((cx + i) / 2, (cy + j) / 1.7, sd) - 0.5), cx + i, cy + j)); } };
    { const L = []; for (let i = 0; i < 190; i++) { const H = k => hash2(i, k, 9151), sd = Math.pow(H(1), 0.62), x = H(2) < 0.5 ? 320 - 326 * sd : 320 + 326 * sd, y = 203 + 156 * Math.pow(H(3), 1.5), d = (y - CRA.hz) / 116; if (Math.abs(x - 320) < 236 && y > 228 && H(4) > 0.2) { if (H(5) > 0.5) L.push([x, y, 0.9 * d + 0.4, i]); continue; } L.push([x, y, (1.2 + 3.4 * Math.pow(H(6), 3)) * d + 0.5, i]); } L.sort((a, b) => a[1] - b[1]); for (const [x, y, r, i] of L) stone(Math.round(x), Math.round(y), r, i, y < 222); }
    // ---- the big slabs at the edges: pieces of the ridge that came down with everybody. On end, leaning, half under
    const slab = (dst, mir, seed, w, h, dp, x, y, rx, ry, rz, foot, o = {}) => {
      const c = arPaint(AW + 16, AH + 16, 8, 8), T = gmATo(c), X0 = mir ? AW - 1 - x : x, to = X => (mir ? AW - 1 - X : X), cut = X => foot + 2.2 * Math.sin(X / 6.1 + seed) + 1.6 * Math.sin(X / 2.7) - 2; gmAPut(T, gmABlock(seed, w, h, dp, { cut: 0.17, tilt: 0.16, saw: 0 }), X0, y, 0, gmASee(gmATurn(rx, mir ? -ry : ry, mir ? -rz : rz)), { R: o.R || (day ? SLIT : SLAB), C: o.C || SCOLD, line: true });
      const r = Math.ceil(Math.hypot(w, h, dp)) + 6; let l = 999, e = -999; for (let i = -r; i <= r; i++) { const X = Math.round(X0) + i; if (c.get(X, Math.round(cut(X)) - 1) >>> 24) { l = Math.min(l, X); e = Math.max(e, X); } }
      if (!o.near) for (let j = 0; j < 26; j++) for (let i = l - 4 - j * 2.2; i <= e - j * 0.9; i++) { const X = Math.round(to(i)), Y = Math.round(foot - 1 + j); if (bayer(X, Y) < 0.8 - j / 32) S.put(X, Y, FLOOR[day ? 3 : 1]); }          // (its shadow: away from the light, and toward us)
      for (let Y = -8; Y < AH + 8; Y++) for (let X = Math.max(-8, Math.round(X0) - r); X < Math.min(AW + 8, X0 + r); X++) { if (Y > cut(X)) break; const p = c.get(X, Y); if (!(p >>> 24)) continue; let q = 0; while (q < 4 && c.get(X, Y - q - 1) >>> 24) q++; const deep = 1 + 2.8 * arN(X / 8, seed, 9155); dst.put(to(X), Y, !o.near && q < deep ? arPick(FLOOR, (day ? 11 : 9.2) - 1.1 * q + (hash2(X, Y, 9156) - 0.5), X, Y) : p); }
      if (!o.near) for (let X = l - 7; X <= e + 6; X++) { const u = (X - (l + e) / 2) / ((e - l) / 2 + 7), hi = 4.6 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.6 + 0.8 * arN(X / 5, seed, 9157)); for (let j = -Math.round(hi); j <= 2; j++) { const Y = Math.round(cut(X)) + j; S.put(to(X), Y, arPick(FLOOR, (day ? 9.4 : 6.9) + (j < -hi + 1.4 ? 0.5 : 0) - 0.5 * (j + hi) - 0.8 * u, X, Y)); } }          // (and the ash that's piled up round it)
    };
    for (const L of [[1, 32, 15, 36, 12, 78, 208, -4, 4, -20, -17, 229], [1, 31, 23, 60, 15, 24, 210, 8, 34, 13, 0, 250], [0, 34, 13, 32, 10, 562, 206, -4, 24, -21, 0, 225], [0, 33, 21, 56, 14, 610, 206, 6, -30, 15, 0, 246], [0, 35, 12, 24, 10, 641, 246, 4, 12, 28, 0, 266]]) { const [m, sd, w, h, dp, x, y, a, b, c0, d, f] = L; if (sd === 32) slab(S, m, sd, w, h, dp, x, y, a, -20, -17, f); else slab(S, m, sd, w, h, dp, x, y, a, b, c0, f); void d; }
    // right in front: the nearest ones, dark
    slab(Z, 1, 41, 46, 30, 22, 10, 362, 12, 24, 16, 420, { near: true, R: NEAR, C: NEAR }); slab(Z, 0, 42, 52, 28, 24, 632, 364, 8, -26, -14, 420, { near: true, R: NEAR, C: NEAR });
    ST.bg = S.done(); ST.front = Z.done(); return { sun: CRA.sun, wall: CRA.rim(320) };
  }
  const SLAB = arRamp(['#1b1820', '#2a2530', '#3d3640', '#544a50', '#6f6163', '#907d78', '#b59d8e', '#dbc2a8', '#f8e4c6']), SLIT = arRamp(['#241d24', '#3a2e34', '#574447', '#7a6059', '#9f8070', '#c4a48a', '#e4c8a8', '#fae8cc', '#fffaec']), SCOLD = arRamp(['#0d0b12', '#15121b', '#1e1a26', '#292433', '#363041', '#463e50', '#5a5061']), NEAR = arRamp(['#07060a', '#0a090e', '#0e0c13', '#13101a', '#1a1621', '#241e2a', '#332a36', '#4c3f45', '#7a655c']);
  const F = (id, name, day) => { FIELDS[id] = { name, sun: { x: CRA.sun[0], y: CRA.sun[1] }, sunCol: day ? [255, 240, 214] : [255, 214, 164], amb: [1, 1, 1], lights: [], paint(ST) { this.parts = paint(ST, day); } }; };
  F('arash', 'The Crater', 0); F('arashday', 'The Crater, by Day', 1);
  if (typeof AR_BARE !== 'undefined') { AR_BARE.add('arash'); AR_BARE.add('arashday'); }
  // ash, straight down, with no wind at all. The near ones are bigger and quicker
  const COL = ['#6c6370', '#8f8488', '#b7aaa6', '#ded0c6'], fall = (q, t, n0, n1, near) => { for (let i = n0; i < n1; i++) { const H = k => hash2(i, k, 9160), z = near ? 1.1 + 0.9 * H(1) : 0.3 + 0.7 * H(1), v = 9 + 15 * z, y = ((H(2) * 390 + t * v) % 390) - 14, x = H(3) * 660 - 10 + 5 * z * Math.sin(t * (0.5 + 0.5 * H(4)) + i); q.fillStyle = COL[clamp(Math.floor(z * 1.9 + 0.6 * H(5)), 0, 3)]; const X = Math.round(x), Y = Math.round(y); if (z < 0.75) q.fillRect(X, Y, 1, 1); else if (z < 1.35) q.fillRect(X, Y, 2, 1); else { q.fillRect(X, Y, 3, 2); q.fillRect(X + 1, Y - 1, 1, 1); } } };
  if (typeof FIELD_ANIM !== 'undefined') for (const id of ['arash', 'arashday']) FIELD_ANIM[id] = { back(q, w) { const t = typeof View !== 'undefined' && View.F ? View.F.t : w; fall(q, t, 0, 90, false); if (typeof aknBack === 'function') aknBack(q, t, id); }, front(q, w) { const t = typeof View !== 'undefined' && View.F ? View.F.t : w; fall(q, t, 90, 128, true); if (typeof aknFront === 'function') aknFront(q, t, id); } };
}
