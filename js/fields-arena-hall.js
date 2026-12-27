'use strict';
// THE ARENA, FIRE, ROUND 3: THE SMITH'S HALL (docs/plan/87, 2.3). Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arhall     a black hall inside a mountain, seen along the river of fire that runs through it toward us. The sword lies across the river, and it's the floor
//   FIELDS.arhallup   the same hall from the floor of it, once he has picked the sword up
//   FIELDS.arhallend  the same again with the top of the mountain gone: a moon at the far end, stars, and the river out
//     .parts.deck       the sword as a floor (SMH.deck: how it lies), with his anvil under the hot end. Drawn over the river, and in slices when a blow runs along it
//     .parts.riv        the river, flat, as if from straight above, for smhRiver: { a: [burning, dead] for the far part, b: the same twice as big for the near part }
//     .parts.under      the sword's underside, as big as the picture, for the moment it goes by right in front of you
//     .parts (arhallend) for the moment it all comes off (js/foes/ar-smith-big.js): sky { c, y } more of it than fits, low the hall under the cut, see-through over it, dim the same before there's a moon, vault [{ c, x, y, k, bot }] what stood on it, from the far end to
//                       us, face { n, T } the cut itself from below, as if you lay under it (two px to every one at k 1): the low 4 bits how light, the high 4 how much of a glowing seam
// Everything here only draws. What moves it: js/foes/ar-smith.js, ar-smith-fx.js and ar-smith-up.js
const smhNone = () => { if (typeof document === 'undefined') return new OffscreenCanvas(AW + 16, AH + 16); const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; return c; };
const SMH = { vx: 322, vy: [150, 128, 128], riv: 98, bank: 78, half: 196, deck: { y: 238, h: 100, far: 240, near: 314, low: 328 }, floor: 236, hot: x => 0.36 * smooth(clamp((x - 268) / 110, 0, 1)) + 0.3 * smooth(clamp((x - 344) / 60, 0, 1)) + 0.2 * Math.exp(-Math.pow((x - 398) / 34, 2)) - 0.26 * smooth(clamp((x - 430) / 190, 0, 1)), cut: x => 70 - 0.055 * (x - 320), hc: 50, lean: 0.055, end: 1 / 15, D: [11, 7.6, 5.4, 3.9, 2.85, 2.05, 1.45, 1], up: 28, moon: { x: 322, y: 105, r: 47 } };
// how high the cut is in the picture at x, once the top's gone: on the pillar that's there, or else on the wall behind it. (He cut at one height, SMH.hc over your eyes, so it runs together at the far end)
SMH.top = (() => { const L = []; for (let x = -8; x < AW + 8; x++) { const dx = x - SMH.vx, l = SMH.lean * dx; let k = Math.max(SMH.end, Math.abs(dx) / 352); for (const d of SMH.D) { const q = 1 / d; if (Math.abs(Math.abs(dx) - 258 * q) <= 37 * q) k = Math.max(k, q); } L.push(SMH.vy[2] - SMH.hc * k - l); } return x => L[clamp(Math.round(x) + 8, 0, L.length - 1)]; })();
{
  const RK = arRamp(['#040306', '#08060b', '#0e0a10', '#160f16', '#21151a', '#311b1c', '#46221c', '#65301b', '#8c431b', '#bb5f22', '#e88a36', '#ffc06a']);          // rock with the fire on it
  const RN = arRamp(['#030407', '#06080e', '#0a0d16', '#0f1420', '#161d2c', '#1f283a', '#2b374c', '#3b4a62', '#50627b', '#6d8198', '#93a7b9', '#c0d0da']);          // the same rock by starlight
  const FR = arRamp(['#2a0705', '#4c0c06', '#7c1807', '#b2300a', '#e05512', '#f9821e', '#ffb03c', '#ffd874', '#fff2bc']), FD = arRamp(['#07060a', '#0b090e', '#110e14', '#19151b', '#241d22', '#33262a', '#4a2c28', '#6e3120', '#a23f18']);
  // steel, from cold (0) to white hot (18). Every one of them the same eight steps, dark to light
  const S4 = [['#08090f', '#10121b', '#1a1e2a', '#272d3b', '#38404f', '#505b6b', '#76838f', '#a9b4ba'], ['#160709', '#2a0c0c', '#46120e', '#691b10', '#8f2912', '#b63d16', '#d8602a', '#f29a5c'], ['#4a0f07', '#7a1c08', '#ac300a', '#d84c10', '#f2701c', '#ff983a', '#ffc070', '#ffe2ac'], ['#c0480c', '#e8701a', '#ff9a34', '#ffbc58', '#ffd684', '#ffe9b0', '#fff6da', '#ffffff']].map(L => L.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))), ST = []; for (let i = 0; i <= 18; i++) { const k = i / 6, a = Math.min(2, Math.floor(k)), f = k - a; ST.push(arRamp(S4[a].map((c, j) => '#' + c.map((q, n) => Math.round(q + (S4[a + 1][j][n] - q) * f).toString(16).padStart(2, '0')).join('')))); }
  SMH.steel = ST;
  // ---- one spot of the sword. u along it, v across it (-1 the far edge, 1 the near one), h how hot (0 .. 3)
  function steel(u, v, h, x, y, sd = 0) {
    const a = Math.abs(v), dent = arN(u / 7.5 + v * 2, v * 5.2, 311 + sd), dent2 = arN(u / 3.2, v * 9, 317 + sd), sc = arN(u / 34, v * 11, 331 + sd); let t = a > 0.72 ? (v < 0 ? 2.1 : 4.5) + (a > 0.93 ? 1.9 : 0) : a < 0.2 ? 1.5 + (v > 0.13 ? 2.8 : v < -0.14 ? -1.1 : 0) : 3.1 - v * 0.5; t += 2 * (dent - 0.5) + 1.1 * (dent2 - 0.5) + (sc > 0.72 ? 1.1 : 0) + 0.9 * (1 - Math.min(1, h * 1.4)) * (0.6 + 1.3 * Math.max(0, arN2(u / 46, v * 1.6, 351 + sd) - 0.42)) - (Math.abs(a - 0.72) < 0.03 ? 1.4 : 0);
    const k = clamp(h + 0.5 * (arN2(u / 23, v * 2.2, 341 + sd) - 0.5) * (h > 0.05 ? 1 : 0), 0, 2.98) * 6, i = Math.floor(k), R = bayer((x + 3) & 7, (y + 5) & 7) < k - i ? ST[i + 1] : ST[i]; return R[clamp(Math.floor(t + bayer(x & 7, y & 7) * 0.95), 0, 7)];
  }
  // ---- the hall. o.vy where the river comes from, o.y1 down to where, o.night: by starlight
  function hall(c, o) {
    const vx = SMH.vx, vy = o.vy, R = o.night ? RN : RK, N = o.night, x0 = -8, x1 = AW + 8;
    for (let y = -8; y < o.y1; y++) for (let x = x0; x < x1; x++) {
      const dx = x - vx, dy = y - vy, ks = Math.abs(dx) / 352, kf = dy > 0 ? dy / SMH.bank : -dy / 330, k = Math.max(ks, kf, 0.03), z = 1 / k, fog = Math.exp(-k * 5.2), r = Math.hypot(dx * 0.8, dy); let v;
      if (kf >= ks) v = dy > 0 ? 2.1 + 3.4 * Math.exp(-(Math.abs(dx) / k - 196) / 60) : 0.4; else v = 0.5 + 2.4 * Math.exp(-((vy - y) / k + 40) / 80);
      v += 1.1 * (arN2(z * 9 + (dx > 0 ? 40 : 0), (kf >= ks ? dx / k : dy / k) / 26, 401) - 0.5) + (N ? 2.6 : 6.6) * fog * (0.5 + 0.5 * Math.exp(-r / 60)) + (N ? 0 : 1.6 * Math.exp(-r / 34)); if (N) v += 0.7 + 0.8 * clamp(Math.abs(dy) / 90, 0, 1) - 3.2 * Math.exp(-r / 26); if (N && kf >= ks && dy > 0 && Math.abs(dx) / k < 204) v = 0.6 + 1.2 * arN(x / 3, y / 1.5, 402); c.put(x, y, arPick(R, v, x, y));
    }
    // pillars, from the far end to right beside us, and an arch from each to the one across from it
    const D = [11, 7.6, 5.4, 3.9, 2.85, 2.05, 1.45, 1]; for (let n = 0; n < D.length; n++) {
      const k = 1 / D[n], fog = Math.exp(-k * 5.2), hw = 37 * k, yb = vy + SMH.bank * k, sp = vy - 118 * k, ap = vy - 384 * k, cx = 258 * k, light = (x, y, u, sd, s) => {          // u -1 .. 1 across it from the river's side, s the seed of it
        const up = clamp((yb - y) / (250 * k), 0, 1), rib = Math.cos(u * 7.4) * 0.8, nx = -u; let v = N ? 1.1 + 2.7 * up + 1.5 * Math.max(0, sd < 0 ? u : -u) * up : 0.5 + (7.8 * Math.max(0, 0.35 + 0.75 * nx)) * Math.exp(-up * 2.7) + 0.9 * Math.max(0, nx); v += rib * (0.35 + 0.5 * (1 - up)); v += 1.5 * (arN2(x / (13 * k + 2), y / (22 * k + 2), s) - 0.5) + 1.1 * (arN(x / (4 * k + 1), y / (3 * k + 1), s + 3) - 0.5); const sm = (y - vy) / k / 31 + 40, f = sm - Math.floor(sm); if (f < 0.06 / Math.max(0.5, k)) v -= 1.7; return v + (N ? 1.4 : 5) * fog;
      };
      for (const sd of [-1, 1]) for (let y = Math.max(-8, Math.floor(vy - 300 * k)); y < Math.min(o.y1, yb); y++) {
        const foot = (yb - y) / k, w = hw * (foot < 9 ? 1.5 : foot < 15 ? 1.28 : foot > 176 && foot < 196 ? 1.24 + (foot - 176) / 80 : 1), X = vx + sd * cx; for (let x = Math.ceil(X - w); x <= X + w; x++) { const u = (x - X) / w * sd; if (Math.abs(u) > 0.97 && hash2(x, y, 7) > 0.5) continue; c.put(x, y, arPick(R, light(x, y, u, sd, 411 + n * 7 + (sd > 0 ? 50 : 0)) + (foot < 9 || (foot > 176 && foot < 196) ? 0.9 : 0), x, y)); }
      }
      const th = 25 * k; for (let y = Math.max(-8, Math.floor(ap - th)); y < sp + 8 * k; y++) for (let x = Math.max(x0, Math.floor(vx - cx - hw)); x <= Math.min(x1 - 1, vx + cx + hw); x++) {          // (pointed, like a church: each side a piece of a circle round the other side's foot)
        const a = Math.abs(x - vx), H = sp - ap, L = cx - hw * 0.7, rr = (L * L + H * H) / (2 * L), d = Math.hypot(a + rr - L, y - sp), e = (d - rr) / th; if (y > sp || e < 0 || e > 1) continue; const dn = Math.exp(-(yb - y) / (160 * k)); let v = N ? 1.5 + 1.6 * e : (e < 0.24 ? 5.2 : 1.7) * (0.35 + 1.5 * dn) + 0.4; v += 1.2 * (arN2(x / (9 * k + 2), y / (9 * k + 2), 431 + n) - 0.5) + (N ? 1.2 : 4.6) * fog; c.put(x, y, arPick(R, v, x, y));
      }
      // what hangs in it: chains, and here and there a hook
      if (n > 2) for (let i = 0; i < 3; i++) { const H = q => hash2(n * 5 + i, q, 441), x = vx + (H(1) - 0.5) * 2 * (cx - hw) * 0.92, y2 = lerp(ap, sp, 0.5 + 0.7 * H(2)), t = Math.max(1, 2.6 * k), l = 5 * k + 1.4; for (let y = Math.max(-8, vy - 300 * k); y < y2; y++) { const f = ((y - y2) / l % 2 + 2) % 2, w = f < 1.1 ? t : t * 0.45; for (let q = -Math.round(w); q <= Math.round(w); q++) c.put(x + q, y, arPick(R, 0.6 + (N ? 2 : 4.4 * Math.exp(-(yb - y) / (120 * k))) + (q * (x < vx ? 1 : -1) > 0 ? 1.2 : 0) + (N ? 1 : 3.4) * fog, Math.round(x + q), y)); } if (H(3) > 0.5) for (let a = -0.4; a < 4; a += 0.12) { const rr = 7 * k + 1; c.put(x + Math.sin(a) * rr, y2 + rr * 1.1 - Math.cos(a) * rr, R[N ? 4 : 5]); } }
    }
    // the edges of the river: a wall down to it on both sides
    for (let y = Math.round(vy + 2); y < o.y1; y++) for (let x = x0; x < x1; x++) { const a = Math.abs(x - vx), k = a / SMH.half, d = (y - vy) / k; if (d < SMH.bank || d > SMH.riv + 1 || k < 0.02) continue; const f = (d - SMH.bank) / (SMH.riv - SMH.bank), fog = Math.exp(-k * 5.2); c.put(x, y, arPick(R, (N ? 1.2 + (f < 0.12 ? 2 : 0) : 4 + 5.4 * f + (f < 0.12 ? 1.8 : 0)) + 1.6 * (arN2(9 / k, d / 7, 451) - 0.5) + (N ? 1 : 2.4) * fog, x, y)); }
  }
  // ---- the river from straight above, w by h, running down. Plates of crust drift on it, bright where it's open. s: how big one px of it is
  function river(w, h, s, dead) {
    const c = arPaint(w, h, 0, 0), R = dead ? FD : FR, G = 34 * s, GY = 30 * s, NY = Math.round(h / GY), n1 = (x, y, f, sd) => { const F = f * s, per = Math.round(h / F), yy = y / F, j = Math.floor(yy), t = smooth(yy - j), xx = x / F, i = Math.floor(xx), q = smooth(xx - i), H = (a, b) => hash2(a, ((b % per) + per) % per, sd); return lerp(lerp(H(i, j), H(i + 1, j), q), lerp(H(i, j + 1), H(i + 1, j + 1), q), t); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + 9 * s * (n1(x, y, 21, 461) - 0.5), Y = y + 11 * s * (n1(x, y, 17, 462) - 0.5), gx = Math.floor(X / G), gy = Math.floor(Y / GY); let b = 9, b2 = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = gx + i, e = gy + j, m = ((e % NY) + NY) % NY, px = (a + 0.5 + 0.86 * (hash2(a, m, 463) - 0.5)) * G, py = (e + 0.5 + 0.86 * (hash2(a, m, 464) - 0.5)) * GY, d = Math.hypot((X - px) / G, (Y - py) / GY); if (d < b) { b2 = b; b = d; id = hash2(a, m, 465); } else if (d < b2) b2 = d; }
      const e = b2 - b, mid = 1 - Math.abs(x / w - 0.5) * 2, open = id > 0.86 - 0.24 * mid, seam = clamp(1 - e / (0.13 + 0.13 * mid), 0, 1); let v = open ? 3.9 + 2.4 * (n1(x, y, 8, 466) - 0.5) + 1.6 * seam : 0.5 + 1.7 * (n1(x, y, 6, 467) - 0.4) + 5.9 * Math.pow(seam, 1.7); if (!open && seam > 0 && seam < 0.24) v -= 0.6; if (dead) v = open ? 2.2 + 2.2 * (n1(x, y, 8, 466) - 0.5) : 1.3 + 1.8 * (n1(x, y, 6, 467) - 0.4) + (seam > 0.72 ? 5.6 * (hash2(gx, ((gy % NY) + NY) % NY, 468) > 0.55 ? 1 : 0.35) : 0); c.put(x, y, arPick(R, v, x, y));
    } return c.done();
  }
  // ---- the sword, lying there, and the anvil it lies on
  function deck() {
    const M = 8, D = SMH.deck, c = arPaint(AW + 2 * M, D.h + 30, M, -D.y + 0), x0 = -M, x1 = AW + M, an = x => x > 372 && x < 604;
    for (let y = D.low - 4; y < D.y + D.h + 30; y++) for (let x = x0; x < x1; x++) { const j = y - D.low, l = j < 13 ? 308 + 0.42 * j * j : 378 + 3.2 * (j - 13), r = 604 - 2.6 * Math.max(0, j - 13); if (x < l || x > r) continue; const e = x - l, f = r - x; let v = 1.1 + 1.6 * (arN2(x / 17, y / 7, 471) - 0.5) + 0.8 * (arN(x / 3, y / 3, 472) - 0.5) + (j < 2 ? 2.6 : j < 13 ? 0.7 : -0.2) + 3.6 * Math.exp(-e / 5) + 1.4 * Math.exp(-f / 5) + 2.8 * Math.exp(-(D.y + D.h + 22 - y) / 9); if (j === 13 || j === 14) v -= 1.1; c.put(x, y, arPick(RK, v, x, y)); }
    for (let x = x0; x < x1; x++) { const h = 3 * SMH.hot(x), wob = 0.8 * (arN(x / 11, 1, 473) - 0.5); for (let y = D.far; y < D.near; y++) { const v = clamp((y + wob - D.far) / (D.near - D.far - 1) * 2 - 1, -1, 1); c.put(x, y, steel(x, v, h * (1 - 0.16 * Math.abs(v)), x, y)); }
      for (let y = D.near; y < D.low; y++) { const f = (y - D.near) / (D.low - D.near), dk = an(x) ? 0.4 : 1; c.put(x, y, h > 0.95 - 0.8 * arN2(x / 26, y / 5, 477) ? arPick(ST[Math.min(18, Math.round(h * 6))], 3.4 - 2.8 * f + (y === D.near ? 2 : 0), x, y) : arPick(RK, (y === D.near ? 9.4 : 1.4 + 6.2 * f * f * dk) + 1.4 * (arN(x / 6, f * 2, 474) - 0.5), x, y)); }
      if (h < 0.6) c.put(x, D.near - 1, ST[0][hash2(x, 3, 475) > 0.12 ? 7 : 5]); }
    return c.done();
  }
  function under() {          // w 656, h 420: steel going by an arm's length away
    const c = arPaint(AW + 16, 420, 8, 0); for (let y = 0; y < 420; y++) for (let x = -8; x < AW + 8; x++) { const v = y / 210 - 1, a = Math.abs(v), h = 2.9 * SMH.hot(x + 60 * (arN(y / 60, 1, 481) - 0.5)); let t = a > 0.7 ? (v < 0 ? 2.4 : 3.8) : a < 0.24 ? 1.4 + (v > 0.16 ? 2.4 : 0) : 2.8; t += 2.2 * (arN(x / 21, y / 17, 482) - 0.5) + 1.3 * (arN(x / 7, y / 6, 483) - 0.5) - (Math.abs(a - 0.7) < 0.012 ? 1.6 : 0) - 0.6 * a; const R = ST[Math.round(clamp(h, 0, 3) * 6)]; const e = Math.min(y, 419 - y), rag = 3 + 3 * arN(x / 13, y < 210 ? 1 : 2, 484); if (e < rag) continue; c.put(x, y, e < rag + 3 ? (h > 0.7 ? ST[18][6] : RK[10 - Math.round(e - rag)]) : R[clamp(Math.floor(t + bayer(x & 7, y & 7) * 0.95), 0, 7)]); } return c.done();
  }
  // ---- the floor of the hall: slabs of black stone, worn, the light of the river on their far edges
  function floor(c, night) {
    const R = night ? RN : RK, y0 = SMH.floor; for (let y = y0; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) {
      const d = (y - y0) / (AH - y0), s = arSlabs(SMH.vx + (x - SMH.vx) / (0.72 + 0.5 * d), y0 + 74 * Math.pow(d, 0.72), { h: 15, w: 58, seed: 491, y0 }), lit = Math.exp(-(y - y0) / 26) * Math.exp(-Math.pow((x - 322) / 250, 2)); let v = 2.7 + 2 * (s.id - 0.5) + 1.9 * (arN2(x / 27, y / 8, 492) - 0.5) + 1.1 * (arN(x / 4, y / 1.6, 493) - 0.5) + (night ? 1.9 - 0.9 * d : 4.6 * lit + 1.3 * (1 - d)); if (s.e < 0.045) v = night ? 0.2 : 0.2 + 1.4 * lit; else if (s.e < 0.12) v += night ? 1.3 : 1.3 + lit; if (arN(x / 13, y / 4.4, 497) > 0.8) v -= 1.3; if (arN2(x / 40, y / 12, 494) > 0.64) v -= 0.8; c.put(x, y, arPick(R, v, x, y));
    }
    for (let x = -8; x < AW + 8; x++) for (let j = -3; j < 2; j++) c.put(x, y0 + j, arPick(R, night ? 4.4 - Math.abs(j) : 7.6 - 1.4 * Math.abs(j + 1) - Math.abs(x - 322) / 110 + 1.4 * (arN(x / 9, j, 495) - 0.5), x, y0 + j));
  }
  // ================================================================ the top off the mountain
  const NS = arRamp(['#04060f', '#060a18', '#091022', '#0d172e', '#12203b', '#1a2c4a', '#253c5c', '#34506f', '#4a6a86']), NC = arRamp(['#0a1122', '#111b32', '#1a2844', '#273a58', '#3a5270', '#587390', '#86a0b6', '#b8cbd8']);
  const RM = arRamp(['#0f1420', '#1b2536', '#2b3a52', '#40546f', '#5b738e', '#7d96ae', '#a4b9ca', '#cbd9e2', '#eef4f6']);          // stone with the moon on it
  const MO = arRamp(['#5d7690', '#6f889f', '#839bb0', '#97adbf', '#abbecc', '#c0d0da']);
  // from y0 to y1, and it's all there is up there: the moon low over the end of the river, a road of stars, thin cloud
  function sky(y0, y1) {
    const H = y1 - y0, c = arPaint(AW + 16, H, 8, -y0), M = SMH.moon, w = (x, y) => 9 * (arN2(x / 34, y / 13, 511) - 0.5);
    for (let y = y0; y < y1; y++) for (let x = -8; x < AW + 8; x++) {
      const r = Math.hypot(x - M.x, (y - M.y) * 1.06) - M.r, near = Math.exp(-Math.max(0, r) / 62), a = ((x - 322) * 0.42 + (y - 6) + 26) / 30 + 0.7 * (arN2(x / 58, y / 30, 512) - 0.5), way = Math.exp(-a * a) * (1 - near); let v = 0.5 + 1.5 * clamp((y + 40) / 170, 0, 1) + 4.2 * near * near + way * (0.9 + 2.6 * Math.max(0, arN2(x / 21, y / 13, 513) - 0.36));
      if (way > 0.3 && arN2(x / 17 + 3, y / 9, 514) > 0.6) v -= 1.5 * way; c.put(x, y, arPick(NS, v, x, y));
    }
    for (let i = 0; i < 900; i++) { const h = k => hash2(i, k, 515), x = Math.round(-8 + (AW + 16) * h(1)), y = Math.round(y0 + H * h(2) * h(4)), b = h(3), r = Math.hypot(x - M.x, y - M.y) - M.r, a = ((x - 322) * 0.42 + (y - 6) + 26) / 30; if (r < 16 + 40 * h(5) || (b < 0.5 && Math.exp(-a * a) < h(6))) continue; c.put(x, y, PK(b > 0.95 ? '#ffffff' : b > 0.82 ? '#bcd0e2' : b > 0.5 ? '#6f8bab' : '#41597a')); if (b > 0.982) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.put(x + p, y + q, PK('#6f8bab')); }
    // the moon: seas on it, light at the edge, and old hits with a pale rim
    for (let y = M.y - M.r - 1; y <= M.y + M.r + 1; y++) for (let x = M.x - M.r - 1; x <= M.x + M.r + 1; x++) {
      const dx = (x - M.x) / M.r, dy = (y - M.y) / M.r, d = dx * dx + dy * dy; if (d > 1) continue; const sea = arN2(dx * 2.1 + 5, dy * 2.4 + 2, 516), v = 3.5 + 1.1 * Math.pow(d, 3) - 3.1 * clamp((sea - 0.5) * 5, 0, 1) + 0.9 * (arN(x / 3, y / 3, 517) - 0.5) - 0.5 * dy; c.put(x, y, arPick(MO, v, x, y));
    }
    for (const [ux, uy, r] of [[-0.42, 0.34, 5], [0.36, -0.5, 4], [0.5, 0.22, 6], [-0.1, -0.68, 3], [-0.66, -0.16, 3.4], [0.12, 0.5, 3]]) { const X = M.x + ux * M.r, Y = M.y + uy * M.r; for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x, y); if (d < r - 1) c.put(X + x, Y + y, MO[x + y < 0 ? 2 : 3]); else if (d < r + 0.4) c.put(X + x, Y + y, MO[x + y < 0 ? 1 : 5]); } }
    // the cloud: long and thin, and what's near the moon has light on its edge
    for (const [cy, h, x0, x1, sd] of [[118, 7, 196, 420, 521], [96, 4.4, 300, 520, 523], [70, 6, 40, 268, 525], [112, 5, -20, 190, 527], [46, 7, 380, 660, 529], [104, 5.6, 470, 660, 531], [20, 8, 60, 330, 533], [-22, 9, 300, 640, 535]]) for (let x = x0; x < x1; x++) {
      const u = (x - x0) / (x1 - x0), e = Math.sin(Math.PI * u), m = cy + 5 * (arN(x / 70, 1, sd) - 0.5) - 0.02 * (x - 320), up = h * e * (0.35 + 1.1 * arN2(x / 15, 2, sd + 1)), dn = h * 0.5 * e * (0.4 + arN(x / 24, 3, sd + 1)), near = Math.exp(-Math.max(0, Math.hypot(x - M.x, cy - M.y) - M.r) / 40);
      for (let y = Math.round(m - up); y <= m + dn; y++) { const f = (y - m + up) / Math.max(1, up + dn), v = (f < 0.2 ? 3.4 + 3.4 * near : 1.6 + 1.2 * near - 0.8 * f) + 1.2 * (arN(x / 9, y / 3, sd + 2) - 0.5); if (e < 0.16 && bayer(x & 7, y & 7) > e * 6) continue; c.put(x, y, arPick(NC, v, x, y)); }
    }
    void w; return { c: c.done(), P: c.P, y: y0 };
  }
  // the crust of the river, from straight above: how light a spot of it is, by the light that comes along it from the far end (m 0 .. 1)
  function crust(X, Z, m) {
    const G = 34, x = X + 9 * (arN(X / 21, Z / 21, 461) - 0.5), y = Z + 11 * (arN(X / 17, Z / 17, 462) - 0.5), gx = Math.floor(x / G), gy = Math.floor(y / 30); let b = 9, b2 = 9, id = 0, qx = 0, qy = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const p = (gx + i + 0.5 + 0.86 * (hash2(gx + i, gy + j, 463) - 0.5)) * G, q = (gy + j + 0.5 + 0.86 * (hash2(gx + i, gy + j, 464) - 0.5)) * 30, d = Math.hypot((x - p) / G, (y - q) / 30); if (d < b) { b2 = b; b = d; id = hash2(gx + i, gy + j, 465); qx = (x - p) / G; qy = (y - q) / 30; } else if (d < b2) b2 = d; }
    return { e: b2 - b, id, far: qy, side: qx };
  }
  function endHall(F, ST0) {
    const vx = SMH.vx, vy = SMH.vy[2], M = 8, up = SMH.up, W = fieldCanvas(); hall(W, { vy, y1: SMH.floor, night: true }); floor(W, true);
    const T = sky(-M - up, 150), K = PK, low = arPaint(AW + 16, AH + 16, M, M), at = (x, y) => W.P[(y + M) * W.W + x + M], top = SMH.top, EM = arRamp(['#1c0806', '#3c100a', '#6e1c0c', '#a83612', '#dc5c1a']);
    for (let x = -M; x < AW + M; x++) for (let y = Math.max(-M, Math.ceil(top(x))); y < AH + M; y++) {
      const dx = x - vx, dy = y - vy, k = dy > 0 ? dy / SMH.riv : 0; let c = at(x, y);
      if (y < SMH.floor && dy > 0 && Math.abs(dx) < SMH.half * k) {          // the river: dead, and the moon lies on it all the way to us
        const X = dx / k, Z = 211 / k, m = Math.exp(-Math.pow(X / (26 + 74 * Math.min(1, k)), 2)), q = crust(X, Z, m), rim = clamp(1 - q.e / (0.05 + 0.03 / Math.max(k, 0.2)), 0, 1); let v = 1.2 + 1.1 * (arN(X / 5, Z / 5, 541) - 0.5) + m * (1.2 + 5.2 * Math.pow(q.id, 1.6) + 2.4 * clamp(-q.far * 2, 0, 1)) + 1.4 * Math.exp(-k * 9); if (rim > 0.5) v = 0.2; else if (rim > 0) v += 1.6 * m + 0.7;
        c = m > 0.3 && rim <= 0.5 ? arPick(RM, v - 1.2, x, y) : arPick(RN, v, x, y); if (rim > 0.62 && hash2(Math.floor(X / 60), Math.floor(Z / 44), 542) > 0.62) c = arPick(EM, 1.2 + 2.4 * arN(X / 13, Z / 13, 543), x, y);
      }
      low.put(x, y, c);
    }
    // the light comes along the river, so it's on the side of every pillar that looks at it, and it gets less the nearer they are to us
    for (let n = 0; n < SMH.D.length; n++) { const k = 1 / SMH.D[n], hw = 37 * k, yb = vy + SMH.bank * k, g = 8.8 - 1.5 * k; for (const sd of [-1, 1]) { const X = vx + sd * 258 * k; for (let y = Math.max(-M, Math.floor(vy - SMH.hc * k - 24)); y < yb; y++) { const foot = (yb - y) / k, w = hw * (foot < 9 ? 1.5 : foot < 15 ? 1.28 : 1), e = X - sd * w; for (let i = 0; i < w * 0.62; i++) { const x = Math.round(e + sd * i); if (x < -M || x >= AW + M || y < top(x)) continue; const u = i / w, j = ((y - vy) / k / 31 + 40) % 1, v = g - (i < 1 + 1.4 * k ? 0 : 3 + 15 * u) - (j < 0.06 / Math.max(0.5, k) ? 3 : 0) + 1.3 * (arN(x / 4, y / 9, 545 + n) - 0.5) - 1.6 * clamp((26 - foot) / 26, 0, 1) - 1.1 * clamp((foot - 60) / 70, 0, 1); if (v > 1.4) low.put(x, y, arPick(RM, Math.min(v, 8.4), x, y)); } } } }
    // and it comes over the edge onto the floor
    for (let y = SMH.floor; y < AH + M; y++) for (let x = -M; x < AW + M; x++) { const d = (y - SMH.floor) / (AH - SMH.floor), dx = x - vx, m = Math.exp(-Math.pow(dx / (118 + 90 * d), 2)) * (1 - 0.55 * d), s = arSlabs(vx + dx / (0.72 + 0.5 * d), SMH.floor + 74 * Math.pow(d, 0.72), { h: 15, w: 58, seed: 491, y0: SMH.floor }), v = m * (1.4 + 5.2 * Math.pow(s.id, 1.5) + 2.2 * (arN2(x / 23, y / 5, 547) - 0.4)) + (s.e < 0.12 && s.e > 0.045 ? 1.8 * m : 0); if (s.e >= 0.045 && v > 1.2) low.put(x, y, arPick(RM, 0.2 + 0.92 * v, x, y)); }
    for (let x = -M; x < AW + M; x++) { const m = Math.exp(-Math.pow((x - vx) / 170, 2)); for (let j = -2; j < 1; j++) low.put(x, SMH.floor + j, arPick(RN, 3 + 6.6 * m - 1.4 * Math.abs(j + 1) + 1.2 * (arN(x / 9, j, 495) - 0.5), x, SMH.floor + j)); }
    // the top of everything that's left standing: straight as a ruler, and polished
    for (let x = -M; x < AW + M; x++) { const y = Math.ceil(top(x)); const m = Math.exp(-Math.abs(x - vx) / 260); for (let j = 0; j < 3; j++) low.put(x, y + j, RM[j < 1 ? Math.round(6 + 2 * m) : j < 2 ? 4 : 2]); }
    // the same by the light of the cut, for as long as that's over you
    const IX = new Map(); for (const [R, k] of [[RN, 1], [RK, 1]]) R.forEach((c, i) => IX.set(c, i * k)); const RW = arRamp(['#050407', '#0b080c', '#130e12', '#1e1519', '#2d1d1e', '#432925', '#623a2c', '#8a5236', '#bb7444', '#e6a05c']), dim = arPaint(AW + 16, AH + 16, M, M);
    for (let x = -M; x < AW + M; x++) for (let y = Math.max(-M, Math.ceil(top(x))); y < AH + M; y++) {
      const dx = x - vx, dy = y - vy, k = dy > 0 ? dy / SMH.riv : 0, h = y - top(x); if (y < SMH.floor && dy > 0 && Math.abs(dx) < SMH.half * k) { const X = dx / k, Z = 211 / k, q = crust(X, Z, 0), rim = clamp(1 - q.e / (0.05 + 0.03 / Math.max(k, 0.2)), 0, 1), v = 1.4 + 2.6 * Math.pow(q.id, 1.5) + 1.4 * clamp(q.far * 1.6, 0, 1) + 1.1 * (arN(X / 5, Z / 5, 541) - 0.5) + (rim > 0.5 ? -9 : rim > 0 ? 0.8 : 0); dim.put(x, y, rim > 0.62 && hash2(Math.floor(X / 60), Math.floor(Z / 44), 542) > 0.62 ? arPick(EM, 1.2 + 2.4 * arN(X / 13, Z / 13, 543), x, y) : arPick(RW, v, x, y)); continue; }
      const i = IX.get(at(x, y)) ?? 2, fl = y >= SMH.floor, v = fl ? 0.4 + 0.86 * i + 0.7 * (1 - (y - SMH.floor) / 124) : 0.5 + 0.62 * i + 5.6 * Math.exp(-h / (5 + 20 * Math.max(SMH.end, Math.abs(dx) / 300))); dim.put(x, y, arPick(RW, v, x, y));
    }
    const L = low.done(), bg = fieldCanvas(); { const g = bg; for (let y = -M; y < AH + M; y++) for (let x = -M; x < AW + M; x++) { const c = low.get(x, y); g.put(x, y, c >>> 24 ? c : y < 150 ? T.P[(y - T.y) * (AW + 16) + x + M] : RN[1]); } }
    ST0.bg = bg.done(); ST0.front = smhNone(); F.parts = { sky: { c: T.c, y: T.y }, low: L, dim: dim.done(), vault: vault(), face: face(), puff: [0, 1, 2, 3].map(n => { const c = arPaint(120, 96, 0, 0), d = arPaint(120, 96, 0, 0); arPuff(c, 60, 94, 112, 88, NC, { seed: 575 + n, n: 34, v: -0.7 }); for (let y = 0; y < 96; y++) for (let x = 0; x < 120; x++) { const o = c.get(119 - x, y); if (o >>> 24) d.put(x, y, o); } return d.done(); }) };
  }
  // what stood on it: each pair of pillars from the cut up, with the arch between them, by itself. (Lit from below, by the cut)
  function vault() {
    const vx = SMH.vx, vy = SMH.vy[2], M = 8, y0 = -M - SMH.up, out = [], HOT = arRamp(['#3a0c06', '#7c1807', '#c4400c', '#f0701c', '#ffac40', '#ffe0a0']);
    SMH.D.forEach((d, n) => {
      const k = 1 / d, hw = 37 * k, cx = 258 * k, sp = vy - 118 * k, ap = vy - 384 * k, th = 25 * k, cut = x => vy - SMH.hc * k - SMH.lean * (x - vx), xa = Math.max(-60, Math.floor(vx - cx - hw * 1.3)), xb = Math.min(AW + 60, Math.ceil(vx + cx + hw * 1.3)), ya = Math.max(y0, Math.floor(ap - th)), yb = Math.ceil(vy - SMH.hc * k + SMH.lean * (cx + hw)) + 1, c = arPaint(xb - xa, yb - ya, -xa, -ya), glow = (x, y) => 6.4 * Math.exp(-(cut(x) - y) / (15 * k + 3)), fog = Math.exp(-k * 5.2);
      for (let y = ya; y < sp + 8 * k; y++) for (let x = Math.max(xa, Math.floor(vx - cx - hw)); x <= Math.min(xb - 1, vx + cx + hw); x++) { const a = Math.abs(x - vx), H = sp - ap, L = cx - hw * 0.7, rr = (L * L + H * H) / (2 * L), D = Math.hypot(a + rr - L, y - sp), e = (D - rr) / th; if (y > sp || e < 0 || e > 1) continue; c.put(x, y, arPick(RK, (e < 0.24 ? 3 : 1.2) + 1.2 * (arN2(x / (9 * k + 2), y / (9 * k + 2), 431 + n) - 0.5) + glow(x, y) * 0.7 + 1.4 * fog, x, y)); }
      for (const sd of [-1, 1]) { const X = vx + sd * cx; for (let y = Math.max(ya, Math.floor(vy - 300 * k)); y < yb; y++) { const foot = (vy + SMH.bank * k - y) / k, w = hw * (foot > 176 && foot < 196 ? 1.24 + (foot - 176) / 80 : 1); for (let x = Math.ceil(X - w); x <= X + w; x++) { const h = cut(x) - y; if (h < 0) continue; const u = (x - X) / w * sd, sm = ((y - vy) / k / 31 + 40) % 1; let v = 1.2 + 0.9 * Math.cos(u * 7.4) + 1.6 * (arN2(x / (13 * k + 2), y / (22 * k + 2), 411 + n * 7) - 0.5) + 1.1 * (arN(x / (4 * k + 1), y / (3 * k + 1), 414 + n) - 0.5) + glow(x, y) * (0.8 + 0.3 * Math.max(0, -u)) - (sm < 0.06 / Math.max(0.5, k) ? 1.7 : 0) + 1.4 * fog + (foot > 176 && foot < 196 ? 0.9 : 0); if (h < 1.6 + 1.2 * k) c.put(x, y, HOT[h < 1 ? 5 : 3]); else c.put(x, y, arPick(RK, v, x, y)); } } }
      out.push({ c: c.done(), x: xa, y: ya, k });
    }); return out;
  }
  // the cut from below: the inside of a mountain, cut through and polished. Rings of old stone round and round each other, seams that still glow, and here and there a hollow full of crystal
  function face() {
    const N = 1024, T = new Uint8Array(N * N), G = 6, n2 = (x, y, f, sd) => { const P = Math.round(N / f), a = x / f, b = y / f, i = Math.floor(a), j = Math.floor(b), u = smooth(a - i), v = smooth(b - j), H = (p, q) => hash2(((p % P) + P) % P, ((q % P) + P) % P, sd); return lerp(lerp(H(i, j), H(i + 1, j), u), lerp(H(i, j + 1), H(i + 1, j + 1), u), v); };
    // a small grid of the slow parts first, then every spot out of that
    const m = N / 8, A = new Float32Array((m + 1) * (m + 1)), B = new Float32Array((m + 1) * (m + 1)), E = []; for (let i = 0; i < G; i++) E.push([hash2(i, 1, 551) * N, hash2(i, 2, 551) * N, 60 + 90 * hash2(i, 3, 551), hash2(i, 4, 551)]);
    for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) { const x = i * 8, y = j * 8, w1 = n2(x, y, 128, 552), w2 = n2(x, y, 128, 553), X = x + 90 * (w1 - 0.5), Y = y + 90 * (w2 - 0.5); let v = n2(X, Y, 256, 554) * 1.5 + n2(X, Y, 128, 555) * 0.6; let g = 9; for (const [a, b, r] of E) { let dx = Math.abs(X - a), dy = Math.abs(Y - b); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = Math.hypot(dx, dy * 1.25) / r; g = Math.min(g, d); v += 0.9 * Math.exp(-d * d * 0.8); } A[j * (m + 1) + i] = v; B[j * (m + 1) + i] = g; }
    const at = (L, x, y) => { const a = x / 8, b = y / 8, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, o = j * (m + 1) + i; return lerp(lerp(L[o], L[o + 1], u), lerp(L[o + m + 1], L[o + m + 2], u), v); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = at(A, x, y), g = at(B, x, y), f = v * 11 + 0.35 * n2(x, y, 16, 556), b = Math.floor(f), u = f - b, id = hash2(b, 7, 557), fine = n2(x, y, 4, 558); let t = 1.2 + 4.6 * Math.pow(id, 1.6) + (u < 0.1 ? -1.2 : u > 0.9 ? 1.5 : 0) + 1.3 * (fine - 0.5) + 2.2 * (n2(x, y, 32, 559) - 0.5), h = 0;
      if (id > 0.72 && u > 0.34 && u < 0.56) t += 1.6; if (hash2(b, 9, 560) > 0.42) { const w = 0.07 + 0.2 * n2(x, y, 64, 561), d = Math.abs(u - 0.5); if (d < w) h = Math.round(15 * (1 - d / w) * clamp(2.1 * n2(x, y, 64, 562) - 0.35, 0, 1)); }
      const c1 = Math.abs(n2(x + 40 * n2(x, y, 64, 563), y, 128, 564) - 0.5); if (c1 < 0.02) h = Math.max(h, Math.round(15 * (1 - c1 / 0.02)));
      t = clamp(Math.round(t), 0, 11); if (g < 0.5) { const q = g / 0.5; h = 0; if (q > 0.9) t = 11; else if (q > 0.84) t = 3; else if (q > 0.78) t = 10; else { const o = Math.floor(hash2(Math.floor((x + 9 * fine) / 7), Math.floor((y + 9 * n2(x, y, 8, 566)) / 9), 567) * 4); t = 12 + clamp(Math.floor(o - 1.6 * (1 - q) * 1.4 + 0.6), 0, 3); } }          // (12 to 15 are crystal. That doesn't glow)
      T[y * N + x] = t | (clamp(h, 0, 15) << 4);
    }
    const L = [T]; for (let n = N / 2; n >= 128; n /= 2) { const p = L[L.length - 1], q = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, b = 0; for (const o of [0, 1, 2 * n, 2 * n + 1]) { const v = p[y * 4 * n + 2 * x + o]; a += v & 15; b += v >> 4; } const p0 = p[y * 4 * n + 2 * x] & 15; q[y * n + x] = (p0 > 11 ? p0 : Math.min(11, Math.round(a / 4))) | (Math.min(15, Math.round(b / 3)) << 4); } L.push(q); }
    return { n: N, T: L };
  }
  const fill = (c, r, dead, vy, y0, y1) => { const g = c; void g; void r; void dead; void vy; void y0; void y1; };
  const mk = (n, night) => ({ paint(ST0) {
    if (night) { endHall(this, ST0); return; } const S = fieldCanvas(), y1 = n ? SMH.floor : AH + 8; hall(S, { vy: SMH.vy[n], y1, night }); if (n) floor(S, night); fill(S); const P = { riv: { a: [river(392, 510, 1, false), river(392, 510, 1, true)], b: n ? null : [river(784, 510, 1.7, false)] } };
    if (n < 1) { P.deck = deck(); P.under = under(); }
    ST0.bg = S.done(); ST0.front = smhNone(); this.parts = P;
  } });
  FIELDS.arhall = Object.assign({ name: "The Smith's Hall", sun: { x: 322, y: 200 }, sunCol: [255, 150, 70], amb: [1.0, 0.8, 0.72], lights: [{ x: 322, y: 236, r: 230, col: [255, 130, 50], a: 0.34 }, { x: 470, y: 288, r: 150, col: [255, 120, 44], a: 0.4 }] }, mk(0, false));
  FIELDS.arhallup = Object.assign({ name: "The Smith's Hall", sun: { x: 322, y: 200 }, sunCol: [255, 150, 70], amb: [0.98, 0.8, 0.74], lights: [{ x: 322, y: 232, r: 250, col: [255, 130, 50], a: 0.36 }] }, mk(1, false));
  FIELDS.arhallend = Object.assign({ name: 'The Top Off the Mountain', sun: { x: 322, y: 105 }, sunCol: [180, 210, 255], amb: [0.8, 0.92, 1.1], lights: [{ x: 322, y: 250, r: 270, col: [150, 190, 255], a: 0.24 }] }, mk(2, true));
}
// the river, row by row, running toward us: n which place, t, y0 .. y1 which rows. o.dead(k) 0 .. 1: how much of it is out, that far off (k 1: level with the bridge, 0: the far end)
function smhRiver(q, n, t, y0, y1, o = {}) {
  const P = FIELDS[['arhall', 'arhallup', 'arhallend'][n]].parts; if (!P) return; const vy = SMH.vy[n], A = P.riv.a, B = P.riv.b; for (let y = Math.max(y0, Math.round(vy) + 9); y < y1; y++) {
    const k = (y - vy) / SMH.riv, w = Math.round(SMH.half * k) * 2, big = B && k > 1.3, T = big ? B[0] : A[o.dead && o.dead(k) > bayer(3, y & 7) ? 1 : 0], z = 211 / k - t * (o.v ?? 26); let s = Math.floor(z * (big ? 1.7 : 1)) % T.height; if (s < 0) s += T.height; q.drawImage(T, 0, s, T.width, 1, SMH.vx - w / 2, y, w, 1);
  }
}
