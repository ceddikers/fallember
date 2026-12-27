'use strict';
// THE ARENA, STONE, ROUND 4: THE CLOCK (docs/plan/87, 1.4). A clock face as big as a town square, lying flat in nothing, with everybody standing on it. Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arclock   black glass with white numbers. On its other side it's white with black ones (the fight turns it over)
//   ckAt(r, deg, up)   where a place on the face is on the screen. r 0 the middle, 1 the rim · deg 0 at twelve (away from you), going round the way a clock does · up px over the glass. ckOf(x, y) is the way back
//   ckHand(q, deg, o)  one of its hands, lying just over the glass. Both of them are swords
//   CKW.see(t)         set by the fight: { m, h where the two hands point, noH the short one's gone, pale 1 the white side's up, k how far over it is (1 flat, 0 on its edge), lit how many numbers are lit, split x: white to the right of it, dark: how far the light behind has gone down }
//   CKW.under(q, t)    set by the fight: whoever is under the glass
//   CKW.deep(q, t, S)  set by the fight: what's behind the clock and in front of the works (Midnight, ar-sable-big.js). Its pictures are made here: parts.dial the far clock when it's come near (CKB2: R how big, x y its middle then, cuts: the lines it gets cut along as [degrees, how far off its middle], the last two through the middle), parts.gold its numbers lit up, parts.letters I V X as big as a person (columns) struck, gold and going out (rows), parts.bits the pieces it comes apart into (list: [x, y, w, h in the picture, x, y of its middle]), parts.bare what's left of the far one
// Everything here only draws
const CK_D = Math.PI / 180, CKF = { cx: 334, hy: 100, zc: (1 / 106 + 1 / 246) / 2, R: (1 / 106 - 1 / 246) / 2, f: 692, yc: 248, far: 206, near: 346, rim: 1.05, side: 13 };
const ckAt = (r, deg, up = 0) => { const a = deg * CK_D, X = r * CKF.R * Math.sin(a), Z = CKF.zc + r * CKF.R * Math.cos(a); return [CKF.cx + CKF.f * X / Z, CKF.hy + 1 / Z - up]; };
const ckOf = (x, y) => { const Z = 1 / Math.max(1, y - CKF.hy), u = (x - CKF.cx) / CKF.f * Z / CKF.R, v = (Z - CKF.zc) / CKF.R; return { r: Math.hypot(u, v), deg: (Math.atan2(u, v) / CK_D + 360) % 360 }; };
const CKW = { see: null, under: null, deep: null, F: null, now: null }, CKB2 = { R: 236, x: 268, y: 150, fx: 334, fy: 112, fr: 88, cuts: [[-13, -34], [10, 38], [-25, -92], [19, 84], [-5, 6], [31, -58], [-20, 66]], last: [[38, 0], [-38, 0]], LH: 80, LW: 76 };
{
  const GLASS = arRamp(['#080a11', '#0d111a', '#141926', '#1c2333', '#262f42', '#323d53', '#414e66', '#55627b', '#707d94', '#939fb2']), PALE = arRamp(['#343845', '#4c5160', '#636978', '#787e8c', '#8b909d', '#9a9fab', '#a8acb7', '#b6bac3', '#c6c9d0']), IRON = arRamp(['#06070b', '#0c0e15', '#151924', '#212736', '#30384a', '#465064', '#626d82', '#8b96a8', '#c3cad6']), VOID = arRamp(['#030409', '#05070d', '#080b14', '#0c101c', '#121726', '#1a2133', '#242d42', '#323c53', '#465169', '#606b82', '#808a9e', '#a2aaba']);
  // ---------------------------------------------------------------- the numbers. u across, in letters' widths from the middle of it, v 0 its foot (nearer the middle of the clock) .. 1 its head
  const WORD = [null, 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], WIDE = { I: 0.34, V: 0.78, X: 0.78 };
  const stroke = (u, v, a, b, w) => Math.abs(u - lerp(b, a, v)) < w, foot = (u, v, a, at) => Math.abs(u - a) < 0.15 && (at ? v > 0.92 : v < 0.08);
  const LETTER = { I: (u, v) => Math.abs(u) < 0.072 || foot(u, v, 0, 1) || foot(u, v, 0, 0), V: (u, v) => stroke(u, v, -0.26, 0, 0.085) || stroke(u, v, 0.26, 0, 0.04) || foot(u, v, -0.26, 1) || foot(u, v, 0.26, 1), X: (u, v) => stroke(u, v, -0.25, 0.25, 0.085) || stroke(u, v, 0.25, -0.25, 0.04) || foot(u, v, -0.25, 1) || foot(u, v, 0.25, 1) || foot(u, v, -0.25, 0) || foot(u, v, 0.25, 0) };
  function ink(n, u, v) { if (v < 0 || v > 1) return false; const W = WORD[n]; let w = 0; for (const c of W) w += WIDE[c]; let x = -w / 2; for (const c of W) { if (u >= x && u < x + WIDE[c]) return LETTER[c](u - x - WIDE[c] / 2, v); x += WIDE[c]; } return false; }
  const N0 = 0.735, N1 = 0.915, NH = N1 - N0;
  // what's there: 1 ink, 0 the bare face, and how deep the cutting in it is (v)
  function mark(r, deg) {
    if (r > 0.945 && r < 0.953) return 1; if (r > 0.697 && r < 0.704) return 1; if (r > 0.301 && r < 0.307) return 1; if (r > 0.052 && r < 0.058) return 1;
    if (r >= 0.953 && r < 0.995) { const m = deg / 6, d = Math.abs(m - Math.round(m)) * 6 * CK_D * r, five = Math.round(m) % 5 === 0; return d < (five ? 0.0105 : 0.0034) ? 1 : 0; }
    if (r > N0 && r < N1) { const n = Math.round(deg / 30) % 12 || 12, d = ((deg - (n % 12) * 30 + 540) % 360 - 180) * CK_D * r / NH; return ink(n, d, (r - N0) / NH) ? 1 : 0; }
    return 0;
  }
  const cut = (r, deg) => {          // the fine engraving: rays that weave through each other, a rose in the middle
    if (r < 0.3) return 0.8 * Math.sin(r * 190 + 2.6 * Math.sin(deg * CK_D * 24)); if (r > 0.31 && r < 0.695) return 0.75 * Math.sin(deg * CK_D * 90 + 3.4 * Math.sin(r * 46)); if (r > 0.72 && r < 0.94) return 0.3 * Math.sin(r * 330); return 0;
  };
  // the light that's behind everything, in the glass
  const shine = (x, y) => Math.exp(-Math.pow((x - CKF.cx) / 74, 2)) * smooth(clamp((330 - y) / 120, 0, 1)) + 0.42 * Math.exp(-Math.pow((x - CKF.cx) / 190, 2)) * clamp((320 - y) / 100, 0, 1);
  const VX0 = -8, VY0 = 198;
  function face(pale) {
    const c = arPaint(AW + 16, AH + 8 - VY0, -VX0, -VY0), S = [[0.17, 0.17], [0.5, 0.17], [0.83, 0.17], [0.17, 0.5], [0.5, 0.5], [0.83, 0.5], [0.17, 0.83], [0.5, 0.83], [0.83, 0.83]], R = pale ? PALE : GLASS;
    for (let y = VY0; y < AH + 8; y++) for (let x = VX0; x < AW + 8; x++) {
      let on = 0, hit = 0, rim = 0, r = 0, deg = 0; for (const [a, b] of S) { const q = ckOf(x + a, y + b); if (y + b <= CKF.hy + 2 || q.r > CKF.rim) continue; on++; if (q.r > 0.995) rim++; else hit += mark(q.r, q.deg); r = q.r; deg = q.deg; }
      if (on < 5) {          // over its edge: the band round it, iron, with a white line along the top and rivets
        const Z2 = CKF.rim * CKF.R, dx = (x + 0.5 - CKF.cx) / CKF.f; let ye = null; { const A = 1 + dx * dx, B = -2 * CKF.zc, C = CKF.zc * CKF.zc - Z2 * Z2, D = B * B - 4 * A * C; if (D > 0) ye = CKF.hy + 1 / ((-B - Math.sqrt(D)) / (2 * A)); }
        if (ye != null && y >= ye - 1 && y < ye + CKF.side) { const j = y - ye, q = ckOf(x, ye - 0.5), g = Math.abs(((q.deg / 3) % 1) - 0.5); c.put(x, y, arPick(IRON, j < 1 ? 7.4 : j < 2 ? 2 : j > CKF.side - 2 ? 4.6 : 2.6 + (g < 0.1 && j > 4 && j < 8 ? 3 : 0) - 0.14 * j + 0.8 * shine(x, 300), x, y)); }
        continue;
      }
      if (rim > 4) { c.put(x, y, arPick(IRON, (r > 1.036 ? 7.2 : r > 1.01 ? 3.6 : 1.4) + 1.4 * shine(x, y), x, y)); continue; }
      const L = shine(x, y), far = clamp((346 - y) / 140, 0, 1), side = Math.pow(Math.abs(x - CKF.cx) / 310, 3), g = arN2(x / 60, y / 14, 471) - 0.5, k = hit / on;
      const v = pale ? 4 + 1.5 * L + 0.5 * far - 1.5 * side + 0.7 * g + 0.45 * cut(r, deg) : 2.7 + 3.4 * L + 0.9 * far - 1.2 * side + 1.1 * g + 0.62 * cut(r, deg) * (0.6 + 0.6 * L);
      const base = arPick(R, v - (r > 0.953 ? (pale ? 1.2 : 0.9) : 0), x, y); if (k < 0.2) { c.put(x, y, base); continue; }
      const full = pale ? PK('#0c0d13') : PK(y < 236 ? '#aeb7c6' : '#c6ccd8'), half = pale ? PK('#474b58') : PK('#76819a'); c.put(x, y, k > 0.6 ? full : k > 0.36 ? half : arPick(R, v + (pale ? -1.8 : 1.6), x, y));
    }
    return c;
  }
  // the twelve numbers by themselves, lit up
  function lit() {
    const c = arPaint(AW + 16, AH + 8 - VY0, -VX0, -VY0); for (let y = VY0; y < AH + 8; y++) for (let x = VX0; x < AW + 8; x++) { let k = 0, r = 0; for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const q = ckOf(x + a, y + b); if (y > CKF.hy + 3 && q.r > N0 - 0.01 && q.r < N1 + 0.01) { r = q.r; k += mark(q.r, q.deg); } } if (k >= 3) c.put(x, y, PK('#f6ecd2')); else if (k >= 1) c.put(x, y, PK('#c9a868')); }
    // a bit of light on the glass round each of them
    const src = new Uint32Array(c.P); for (let y = VY0 + 4; y < AH; y++) for (let x = 4; x < AW - 4; x++) { if (c.get(x, y)) continue; let n = 0; for (let j = -4; j <= 4; j += 2) for (let i = -6; i <= 6; i += 2) if (src[(y + j - VY0) * c.w + x + i - VX0]) n++; if (n > 5 && bayer(x, y) < (n - 5) / 30) c.put(x, y, PK('#7c6236')); }
    return c;
  }
  // ---------------------------------------------------------------- behind it: nothing, another clock a very long way off with a light in it, and the works
  function back(S) {
    const X = CKF.cx, Y = 112, R = 88;
    for (let y = -8; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) {
      const d = Math.hypot(x - X, y - Y), h = clamp((d - R) / 230, 0, 1), dust = arN2(x / 74, y / 40, 472) - 0.5;
      if (d < R) {          // the far one: milk glass with a lamp behind it
        const deg = (Math.atan2(x - X, Y - y) / CK_D + 360) % 360, q = d / R, n = Math.round(deg / 30), nd = Math.abs(deg - n * 30) * CK_D * d; let v = 8.3 - 2.4 * q * q + 1.1 * (arN2(x / 40, y / 40, 473) - 0.5);
        if (q > 0.965) v = 2.4; else if (q > 0.9 && q < 0.915) v = 5; else if (q > 0.7 && q < 0.875 && (nd < (n % 3 ? 1.7 : 3.4))) v = 3.4; else if (q > 0.915 && Math.abs(deg / 6 - Math.round(deg / 6)) < 0.11) v = 4.6;
        // its bars, holding the glass
        if (Math.abs(d - R * 0.6) < 0.9) v = 4.8; const s = Math.abs(((deg + 15) / 30) % 1 - 0.5) * 30 * CK_D * d; if (q < 0.6 && q > 0.12 && Math.abs(((deg / 30) % 1) - 0.5) > 0.5 - 0.9 / Math.max(6, d * 30 * CK_D)) v = Math.min(v, 5.4);
        S.put(x, y, arPick(VOID, v, x, y)); continue;
      }
      S.put(x, y, arPick(VOID, 5.6 * Math.pow(1 - h, 2.4) + 0.5 + 1.2 * dust + (y < 40 ? -0.6 : 0), x, y));
    }
    for (let i = 0; i < 120; i++) { const x = AW * hash2(i, 1, 474), y = AH * hash2(i, 2, 474), d = Math.hypot(x - X, y - Y); if (d > R + 24 && hash2(i, 3, 474) > 0.4) S.put(x, y, VOID[hash2(i, 4, 474) > 0.8 ? 8 : 6]); }
  }
  // a wheel out of the works: teeth, a rim, spokes, a hub. Dark, with a thin pale edge
  function gear(r, teeth, spokes, seed, tone) {
    const n = Math.ceil(r) + 3, c = arPaint(2 * n, 2 * n, n, n);
    for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) {
      const d = Math.hypot(x + 0.5, y + 0.5), a = Math.atan2(y + 0.5, x + 0.5), t = Math.abs((((a / (2 * Math.PI)) * teeth) % 1 + 1) % 1 - 0.5) * 2, top = r - (t < 0.5 ? 0 : t < 0.62 ? 7 * (t - 0.5) / 0.12 : 7), rim = r * 0.76, hub = r * 0.2, s = Math.abs((((a / (2 * Math.PI)) * spokes) % 1 + 1) % 1 - 0.5) * 2 * Math.PI / spokes * d;
      let e = top - d; if (e < 0) continue; const inR = d > rim, spoke = d < rim && d > hub && s < 3 + 3.5 * d / r, inH = d <= hub; if (!inR && !spoke && !inH) continue; if (inH && d < r * 0.07) continue;
      const near = inR ? Math.min(e, d - rim) : inH ? Math.min(hub - d + 3, d - r * 0.07) : 3 + 3.5 * d / r - s; c.put(x, y, arPick(IRON, tone + (near < 1.1 ? 2.6 : near < 2.2 ? 0.7 : 0) + 0.9 * (arN(x / 9, y / 9, seed) - 0.5) - (Math.abs(d - r * 0.87) < 0.8 ? 1.2 : 0), x, y));
    } return c;
  }
  // ---------------------------------------------------------------- Midnight: the far clock when it's near. Blue glass in lead and iron with a lamp behind it, dark in the middle where the number of the stroke is
  const DEEP = arRamp(['#04060c', '#080d1a', '#0f1830', '#182648', '#243766', '#334d88', '#486aab', '#6a8dca', '#9cb9e6', '#d2e2fa']), GOLD = arRamp(['#3a2408', '#6e4614', '#a87024', '#d9a03c', '#f4cc6c', '#fff0be']);
  const B0 = 0.715, B1 = 0.885, BH = B1 - B0, bigInk = (q, deg) => { if (q <= B0 || q >= B1) return false; const n = Math.round(deg / 30) % 12 || 12, d = ((deg - (n % 12) * 30 + 540) % 360 - 180) * CK_D * q / BH; return ink(n, d, (q - B0) / BH); };
  function dial() {
    const R = CKB2.R, n = R + 3, c = arPaint(2 * n, 2 * n, n, n), arch = (h, k) => k * (h < 0.3 ? 1 : 1 - Math.pow((h - 0.3) / (0.66 * Math.sqrt(k)), 1.8));
    for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) {
      const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X, Y); if (d > R) continue; const q = d / R, deg = (Math.atan2(X, -Y) / CK_D + 360) % 360, L = Math.exp(-Math.pow((q - 0.45) / 0.19, 2)), fog = arN2(X / 46, Y / 30, 611) - 0.5; let v;
      const line = (w, on, off) => (w < 1.1 ? on : off);
      if (q > 0.955) { const m = Math.abs(((deg / 6) % 1) - 0.5) * 6 * CK_D * d; v = q > 0.994 ? 6.2 : q > 0.985 ? 1 : q < 0.96 ? 5.4 : 1.5 + (m > 0.36 * 6 * CK_D * d && q > 0.966 && q < 0.98 ? 2.6 : 0) + 0.7 * fog; }
      else if (q > 0.9) { const m = deg / 6, w = Math.abs(m - Math.round(m)) * 6 * CK_D * d, five = Math.round(m) % 5 === 0; v = w < (five ? 3.4 : 1.1) ? 6.4 : 2.2 + 0.8 * fog; if (q < 0.905) v = 0.6; }
      else if (q > 0.7) { v = 2.9 + 1.1 * (1 - Math.abs(q - 0.8) / 0.1) + 1.3 * fog + 0.25 * Math.sin(d * 1.3); if (bigInk(q, deg)) v = 0.3; else if (bigInk(q, deg - 0.45)) v += 1.5; if (q < 0.7075) v = q < 0.7035 ? 0.4 : 6; }
      else if (q > 0.365) {          // a window like a church's: twelve arches, a smaller one in each, a round pane between every two of them
        const u = Math.abs(((deg % 30) / 15) - 1), h = (q - 0.365) / 0.335, hw = 15 * CK_D * d, a = arch(h, 1), b = arch(h * 1.02 + 0.02, 0.6), cx = (1 - u) * hw, cy = (h - 0.8) * 0.335 * R, ro = Math.hypot(cx, cy), wa = (u - a) * hw, wb = (u - b) * hw; v = 3.9 + 2.5 * L + 1.2 * fog + (wb < 0 ? 0.9 : wa < 0 ? 0.1 : -0.7) + (ro < 11 ? 1.5 : 0);
        for (const w of [wa, wb]) { if (Math.abs(w) < 1.25) v = 0.5; else if (w < -1.25 && w > -2.4) v += 1.5; } if (ro < 12.6 && ro > 10.6) v = 0.5; else if (ro < 10.6 && ro > 9.2) v += 1.4; else if (ro > 12.6 && (1 - u) * hw < 1.1 && h < 0.72) v = 0.5; if (q < 0.3785) v = q < 0.37 ? 7 : 0.6;
      } else { const e = q / 0.365; v = 0.9 + 1.7 * Math.pow(e, 4) + 0.5 * fog + 0.4 * Math.sin(deg * CK_D * 36 + 7 * Math.sin(d * 0.075)) * e; if (e > 0.955 && e < 0.97) v = 4.6; }
      c.put(x, y, arPick(DEEP, v, x, y));
    } return c;
  }
  // its numbers lit up, with some of their light on the glass
  function gold() {
    const R = CKB2.R, n = R + 3, c = arPaint(2 * n, 2 * n, n, n); for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) { const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X, Y), q = d / R; if (q < B0 - 0.01 || q > B1 + 0.01) continue; const deg = (Math.atan2(X, -Y) / CK_D + 360) % 360; if (bigInk(q, deg)) c.put(x, y, arPick(GOLD, bigInk(q, deg - 0.5) && bigInk(q + 0.006, deg) ? 3.4 + 4 * (q - 0.8) : 5, x, y)); }
    const src = new Uint32Array(c.P); for (let y = -n + 6; y < n - 6; y++) for (let x = -n + 6; x < n - 6; x++) { const i = (y + n) * c.w + x + n; if (src[i]) continue; const d = Math.hypot(x, y) / R; if (d < B0 - 0.03 || d > B1 + 0.03) continue; let k = 0; for (let j = -5; j <= 5; j += 2.5) for (let h = -5; h <= 5; h += 2.5) if (src[i + Math.round(j) * c.w + Math.round(h)]) k++; if (k > 2 && bayer(x, y) < (k - 2) / 22) c.put(x, y, GOLD[k > 9 ? 2 : 1]); } return c;
  }
  // I, V and X, as tall as somebody standing: just struck, gold, and nearly out
  function letters() {
    const W = CKB2.LW, H = CKB2.LH + 8, c = arPaint(3 * W, 3 * H, 0, 0), HOT = arRamp(['#ffe9a8', '#fff4cc', '#fffdf0', '#ffffff']), OUT = arRamp(['#2a1806', '#4e2f0e', '#7a4e1c', '#a5722e']), big = Uint32Array.from([PK('#8a5e1c'), PK('#140b04'), PK('#0a0a12')]);
    ['I', 'V', 'X'].forEach((l, i) => { const f = LETTER[l], at = (x, y) => { let k = 0; for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) if (f((x + a - W / 2) / CKB2.LH, 1 - (y + b - 4) / CKB2.LH) && y + b > 4 && y + b < CKB2.LH + 4) k++; return k > 1; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const on = at(x, y); if (on) { const e = !at(x - 1, y) || !at(x, y - 1), z = !at(x + 1, y) || !at(x, y + 1), t = 1 - y / H, g = arN2(x / 9, y / 14, 77 + i) - 0.5; c.put(i * W + x, y, arPick(HOT, e ? 3 : z ? 0.6 : 2 + g, x, y)); c.put(i * W + x, H + y, arPick(GOLD, e ? 5 : z ? 1.6 : 2.5 + 1.5 * t + g, x, y)); c.put(i * W + x, 2 * H + y, arPick(OUT, e ? 3 : z ? 0.4 : 1.2 + 0.8 * t + g, x, y)); } else { let near = 9; for (let j = -2; j <= 2; j++) for (let h = -2; h <= 2; h++) if (at(x + h, y + j)) near = Math.min(near, Math.max(Math.abs(h), Math.abs(j))); if (near < 3) for (let r = 0; r < 3; r++) c.put(i * W + x, r * H + y, near === 1 ? big[r] : PK('#05070e')); } } }); return c;
  }
  // the pieces it comes apart into: whatever's on the same side of all nine cuts
  function bits(D, G, N) {
    // (the last number goes with it)
    const xii = (x, y) => { if (y < -44 || y >= CKB2.LH + 8 - 44) return 0; let X = -(0.8 + 0.72) * CKB2.LH / 2; for (const [i, w] of [[2, 0.8], [0, 0.36], [0, 0.36]]) { const m = w * CKB2.LH, l = Math.round(X + m / 2 - CKB2.LW / 2); if (x >= l && x < l + CKB2.LW) { const v = N.P[(CKB2.LH + 8 + y + 44) * N.w + i * CKB2.LW + x - l]; if (v) return v; } X += m; } return 0; };
    const R = CKB2.R, n = R + 3, lines = CKB2.cuts.concat(CKB2.last).map(([a, o]) => [Math.cos(a * CK_D), Math.sin(a * CK_D), o]), P = new Map(); for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) { const i = (y + n) * D.w + x + n; if (!D.P[i]) continue; let key = 0, near = 9; lines.forEach(([c, s, o], j) => { const w = -s * (x + 0.5) + c * (y + 0.5) - o; if (w > 0) key |= 1 << j; near = Math.min(near, Math.abs(w)); }); let p = P.get(key); if (!p) P.set(key, p = { px: [], x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }); p.px.push(x, y, near < 0.8 ? PK('#ffffff') : near < 1.8 ? PK('#9cb9e6') : xii(x, y) || G.P[i] || D.P[i]); p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y0 = Math.min(p.y0, y); p.y1 = Math.max(p.y1, y); }
    const L = [...P.values()].filter(p => p.px.length > 120).sort((a, b) => b.y1 - b.y0 - (a.y1 - a.y0)), W = 960; let X = 0, Y = 0, row = 0; for (const p of L) { const w = p.x1 - p.x0 + 3, h = p.y1 - p.y0 + 3; if (X + w > W) { X = 0; Y += row; row = 0; } p.X = X; p.Y = Y; X += w; row = Math.max(row, h); } const c = arPaint(W, Y + row, 0, 0), list = []; for (const p of L) { for (let i = 0; i < p.px.length; i += 3) c.put(p.X + 1 + p.px[i] - p.x0, p.Y + 1 + p.px[i + 1] - p.y0, p.px[i + 2]); list.push([p.X, p.Y, p.x1 - p.x0 + 3, p.y1 - p.y0 + 3, (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2]); } return { c, list };
  }
  // where the far one was: its iron, some of its glass still in it, and the lamp
  function bare() {
    const R = CKB2.fr, n = R + 6, c = arPaint(2 * n, 2 * n, n, n); for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) { const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X, Y); if (d > R + 1) continue; const q = d / R, a = Math.atan2(Y, X), deg = (a / CK_D + 360) % 360, B = 17, j = Math.floor(deg * B / 360), f = deg * B / 360 - j, m = 0.25 + 0.5 * hash2(j, 3, 613), hi = i => 0.93 - 0.06 * hash2(i % B, 1, 613), lo = 0.66 - 0.3 * hash2(j, 2, 613), tall = hash2(j, 4, 613) > 0.35, r0 = hi(j), r1 = hi(j + 1), rm = tall ? lo : 0.86, da = f < m ? f / m : (f - m) / (1 - m), k = f < m ? r0 * rm / (rm + (r0 - rm) * da) : rm * r1 / (r1 + (rm - r1) * da), e = q - k; let v = 1.1 + 7.4 * Math.exp(-d / 11) + 1.6 * Math.exp(-d / 46) + 0.5 * (arN2(x / 40, y / 40, 473) - 0.5); if (d < 5.5) v = 11; if (q > 0.955) v = q > 0.985 ? 6.4 : q < 0.965 ? 4.6 : 2; else if (e > 0) v = e < 0.022 ? 8.6 : 4.1 + 2 * (arN2(x / 12, y / 12, 615) - 0.5); c.put(x, y, arPick(VOID, v, x, y)); } return c;
  }
  function bob() { const r = 25, n = 28, c = arPaint(2 * n, 2 * n, n, n); for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d > r) continue; const l = (-x * 0.3 - y * 0.8) / r; c.put(x, y, arPick(IRON, d > r - 1.3 ? 7 : d > r - 4 ? 4.4 + 1.6 * l : d > r - 5.2 ? 1 : d < 4 ? 6.6 + l : 3 + 2 * l + 0.5 * Math.sin(d * 1.9), x, y)); } return c; }
  FIELDS.arclock = {
    name: 'The Clock', sun: { x: CKF.cx, y: 112 }, sunCol: [206, 216, 240], amb: [0.7, 0.72, 0.8], lights: [{ x: 300, y: 268, r: 250, col: [196, 208, 240], a: 0.3 }, { x: 470, y: 262, r: 170, col: [206, 216, 246], a: 0.3 }],
    paint(ST) { const S = fieldCanvas(), Z = fieldCanvas(); back(S); ST.bg = S.done(); ST.front = Z.done(); this.parts = { dark: face(false).done(), pale: face(true).done(), lit: lit().done(), g0: gear(92, 40, 5, 475, 1.5).done(), g1: gear(112, 48, 6, 476, 1.2).done(), g2: gear(46, 22, 4, 477, 2.4).done(), bob: bob().done() }; const D = dial(), G = gold(), N = letters(), B = bits(D, G, N); Object.assign(this.parts, { dial: D.done(), gold: G.done(), letters: N.done(), bits: B.c.done(), list: B.list, bare: bare().done() }); },
  };
}
// ---------------------------------------------------------------- filling a shape row by row, hard pixels
function ckPoly(q, P, col) {
  let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } q.fillStyle = col; const a = Math.max(-40, Math.ceil(y0 - 0.5)), b = Math.min(420, Math.floor(y1 - 0.5));
  if (b < a) { let l = 1e9, r = -1e9; for (const p of P) { l = Math.min(l, p[0]); r = Math.max(r, p[0]); } q.fillRect(Math.round(l), Math.round((y0 + y1) / 2 - 0.5), Math.max(1, Math.round(r - l)), 1); return; }
  for (let y = a; y <= b; y++) { const Y = y + 0.5, X = []; for (let i = 0, n = P.length; i < n; i++) { const p = P[i], s = P[(i + 1) % n]; if ((p[1] > Y) !== (s[1] > Y)) X.push(p[0] + (Y - p[1]) / (s[1] - p[1]) * (s[0] - p[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const l = Math.round(X[i]); q.fillRect(l, y, Math.max(1, Math.round(X[i + 1]) - l), 1); } }
}
const ckLine = (q, x0, y0, x1, y1, col, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); q.fillStyle = col; for (let i = 0; i <= n; i++) q.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); };
// ---------------------------------------------------------------- its two hands. A ring that goes round the pin, a short neck, a bar across, and a long blade
// how wide it is (half) at l along it, both as parts of its length
const CK_BLADE = [[0.2, 0.024], [0.24, 0.034], [0.62, 0.046], [0.84, 0.05], [1, 0]], ckWide = l => { for (let i = 1; i < CK_BLADE.length; i++) if (l <= CK_BLADE[i][0]) { const [a, p] = CK_BLADE[i - 1], [b, q] = CK_BLADE[i]; return lerp(p, q, clamp((l - a) / (b - a), 0, 1)); } return 0; };
// its outline, through at(l, s): a place on it, l along it (0 the ring .. 1 the point) and s to the side of it
function ckShape(at, fat = 1) {
  const L = [0.2, 0.24, 0.4, 0.62, 0.84, 1], up = L.map(l => at(l, ckWide(l) * fat)), dn = L.slice(0, -1).reverse().map(l => at(l, -ckWide(l) * fat)), ring = [], hole = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ring.push(at(0.05 * Math.cos(a), 0.05 * Math.sin(a) * fat)); hole.push(at(0.024 * Math.cos(a), 0.024 * Math.sin(a) * fat)); }
  return { blade: up.concat(dn), up, dn, mid: L.map(l => at(l, 0)), neck: [at(0.045, 0.014 * fat), at(0.2, 0.014 * fat), at(0.2, -0.014 * fat), at(0.045, -0.014 * fat)], bar: [at(0.185, 0.085 * fat), at(0.215, 0.075 * fat), at(0.215, -0.075 * fat), at(0.185, -0.085 * fat)], ring, hole };
}
const CK_TONE = [['#07080d', '#151823', '#262b3a', '#5c667a', '#e9ecf4'], ['#1a1c25', '#8d93a1', '#bfc4ce', '#e8eaef', '#ffffff']];          // (outline, dark side, light side, edge, the bright one. 0 the black one, 1 the white one)
function ckDrawHand(q, S, tone, thick) {
  const [o, d, l, e, h] = CK_TONE[tone]; const low = P => P.map(p => [p[0], p[1] + thick]);
  if (thick) { ckPoly(q, low(S.blade), o); ckPoly(q, low(S.bar), o); ckPoly(q, low(S.ring), o); ckPoly(q, low(S.neck), o); }
  ckPoly(q, S.ring, d); ckPoly(q, S.neck, d); ckPoly(q, S.bar, l); ckPoly(q, S.blade, d); ckPoly(q, S.up.concat(S.mid.slice().reverse()), l);
  const run = (P, c) => { for (let i = 1; i < P.length; i++) ckLine(q, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], c); }; run(S.dn.slice().reverse().concat([S.up[S.up.length - 1]]), tone ? o : e); run(S.up, tone ? e : h); run(S.bar.concat([S.bar[0]]), tone ? o : e); run(S.ring.concat([S.ring[0]]), tone ? o : e);
}
// lying on the clock. o: len (parts of the face: the long one 0.93, the short one 0.7), tone, up, thick, k, y0, y1: only the part of it that's over the floor between those two rows (so somebody can stand in the middle of it)
function ckHand(q, deg, o = {}) {
  const L = o.len || 0.93, up = o.up ?? 5, k = o.k ?? 1, a = deg * CK_D, at = u => (l, s) => { const x = l * L, y = s * 0.93, X = x * Math.sin(a) + y * Math.cos(a), Z = x * Math.cos(a) - y * Math.sin(a), r = Math.hypot(X, Z), p = ckAt(r, Math.atan2(X, Z) / CK_D, u); return [p[0], CKF.yc + (p[1] - CKF.yc) * k]; };
  const cutTo = o.y0 != null || o.y1 != null; if (cutTo) { q.save(); q.beginPath(); q.rect(-50, (o.y0 ?? -400) - up, 800, (o.y1 ?? 900) - (o.y0 ?? -400)); q.clip(); }
  if (!o.noShadow) { const s = q.globalAlpha; q.globalAlpha = s * 0.42; ckPoly(q, ckShape(at(0)).blade.map(p => [p[0] + 2, p[1] + 1]), '#04050a'); q.globalAlpha = s; }
  ckDrawHand(q, ckShape(at(up)), o.tone || 0, o.thick ?? 3); if (cutTo) q.restore();
}
// and one of them in somebody's hands: its ring at (x, y), pointing along ang (degrees, 0 to the right, 90 down), len px long. o.turn how much of its flat side you see (1 all of it, 0.2 nearly edge on)
function ckSword(q, x, y, ang, len, tone = 1, o = {}) { const a = ang * CK_D, c = Math.cos(a), s = Math.sin(a), t = o.turn ?? 1, S = (dx, dy) => ckShape((l, w) => [x + dx + c * l * len - s * w * len * t, y + dy + s * l * len + c * w * len * t], o.fat ?? 1); if (tone) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2]]) { const P = S(dx, dy); for (const k of ['ring', 'neck', 'bar', 'blade']) ckPoly(q, P[k], '#14161e'); } ckDrawHand(q, S(0, 0), tone, 0); }
// ---------------------------------------------------------------- putting it on the stage
{
  const TICK = 1;          // (the works move once a second, all at once, and then everything is still again)
  const step = (t, b) => { const n = Math.floor(t / TICK), s = t - n * TICK; return (n - 1 + AR_TICK(clamp(s / 0.16, 0, 1))) * (b ? -1 : 1); };
  function floor(q, S) {
    const K = FIELDS.arclock.parts, put = (img, x0, x1) => { const k = S.k ?? 1; q.save(); if (x0 != null) { q.beginPath(); q.rect(x0, -100, x1 - x0, 700); q.clip(); } if (k !== 1) { q.translate(0, CKF.yc); q.scale(1, Math.max(0.02, Math.abs(k))); q.translate(0, -CKF.yc); } q.drawImage(img, -8, 198); q.restore(); };
    if (S.split != null) { put(K.dark, -20, S.split); put(K.pale, S.split, 700); } else put(S.pale ? K.pale : K.dark);
    if (S.k != null && Math.abs(S.k) < 0.1) { const h = Math.round(7 * (1 - Math.abs(S.k) * 6)), x0 = 24, w = 620; if (h > 0) { q.fillStyle = '#c3cad6'; q.fillRect(x0, CKF.yc - h - 1, w, 1); q.fillStyle = '#151924'; q.fillRect(x0, CKF.yc - h, w, 2 * h); q.fillStyle = '#626d82'; q.fillRect(x0, CKF.yc + h, w, 1); for (let x = x0 + 6; x < x0 + w; x += 15) { q.fillStyle = '#30384a'; q.fillRect(x, CKF.yc - 1, 3, 2); } } }
    if (S.night > 0.01) { const f = b => Math.round(255 + (b - 255) * S.night); q.save(); q.beginPath(); for (let d = 0; d < 360; d += 4) { const [x, y] = ckAt(1.05, d); if (d) q.lineTo(x, y); else q.moveTo(x, y); } q.closePath(); q.clip(); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${f(92)},${f(112)},${f(184)})`; q.fillRect(-20, 190, 700, 200); q.restore(); }
    if (S.lit) { const n = clamp(S.lit, 0, 12); for (let i = 1; i <= Math.ceil(n); i++) { const a = i < n || n === Math.floor(n) ? 1 : n - Math.floor(n), m = (i % 12) * 30; q.save(); q.globalAlpha = a * (S.litA ?? 1); q.beginPath(); const c = ckAt(0.4, m); q.moveTo(...c); for (let d = -15; d <= 15; d += 5) q.lineTo(...ckAt(1, m + d)); q.closePath(); q.clip(); q.drawImage(K.lit, -8, 198); q.restore(); } }
  }
  FIELD_ANIM.arclock = {
    back(q, t) {
      const K = FIELDS.arclock.parts; if (!K) return; const S = CKW.now = (CKW.see && CKW.see(t)) || { m: 6 * step(t), h: 300 + 0.5 * step(t) }, b = S.back, T = S.stop != null ? S.stop : t, g = (img, x, y, a, al = 1) => { q.save(); q.globalAlpha = al; q.translate(x, y); q.rotate(a * CK_D); q.drawImage(img, -img.width / 2, -img.height / 2); q.restore(); }; q.imageSmoothingEnabled = false;
      const n = step(T, b); g(K.g1, 596, 128, -7.5 * n + 2); g(K.g0, 78, 152, 9 * n); g(K.g2, 182, 196, -360 / 22 * n + 5);
      // the pendulum: once across a second
      { const a = (S.pend != null ? S.pend : 25 * Math.cos(Math.PI * T)) * CK_D, L = 404, px = CKF.cx, py = -244, x = px + L * Math.sin(a), y = py + L * Math.cos(a), nx = Math.cos(a), ny = -Math.sin(a); ckLine(q, px + (x - px) * 0.4 - nx, py + (y - py) * 0.4 - ny, x - nx, y - ny, '#8b96a8'); ckLine(q, px + (x - px) * 0.4, py + (y - py) * 0.4, x, y, '#151924', 2); q.drawImage(K.bob, Math.round(x) - 28, Math.round(y) - 28); }
      if (S.dark) { q.fillStyle = `rgba(3,4,9,${S.dark})`; q.fillRect(-20, -20, 700, 420); }
      if (CKW.deep) CKW.deep(q, t, S); floor(q, S); if (CKW.under) CKW.under(q, t, S);
      const k = S.k ?? 1; if (Math.abs(k) > 0.12) { if (!S.noH) ckHand(q, S.h, { len: 0.7, tone: 1, k, up: 4 }); if (!S.noM) ckHand(q, S.m, { len: 0.93, tone: 0, k, up: 8 }); const [px, py] = ckAt(0, 0, 11); q.fillStyle = '#07080d'; q.fillRect(Math.round(px) - 6, Math.round(py) - 2, 12, 6); q.fillStyle = '#8b96a8'; q.fillRect(Math.round(px) - 5, Math.round(py) - 3, 10, 3); q.fillStyle = '#e9ecf4'; q.fillRect(Math.round(px) - 4, Math.round(py) - 3, 5, 1); }
    },
  };
  CKW.step = step;
}
// (a hand of a clock moving on: it goes too far, and comes back)
function AR_TICK(u) { return u >= 1 ? 1 : 1 - Math.pow(1 - u, 2) * Math.cos(u * 7.5); }
