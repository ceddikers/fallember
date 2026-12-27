'use strict';
// THE ARENA, FIRE, ROUND 2: THE FENCE LINE AT NIGHT (docs/plan/87, 2.2). Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arstars         a dry plain under a very big sky, the last of the day still lying low on the right. One fence goes right across it, ARN_FY is where its posts stand
//     .parts.fence         the fence by itself (it gets kicked), 660 wide, its feet at y ARN_FY. ARN_POST: where each post is
//     .parts.way           the same sky with no moon to outshine it: the long road of stars, lit right up. js/foes/ar-sixshot-fx.js fades it in when he shoots the moon black
//     .parts.mill          the wind pump: { c: its tower, wheel: [6 pictures of its wheel, a sixth of a blade apart], x, y: where its hub is }
//     .parts.wind          the same grass, leaning over and lit: laid over the ground in bands, so the wind goes through it
//     .parts.halo          the light round the moon
//     .parts.coin[side]    the moon, which is a coin: { R: how big each picture of it is, c: [pictures] }, side 0 silver, 1 black, 2 only its outline (for its edge as it turns)
//     .parts.star[k]       one of the coins up there, from flat on (0) to edge on (4)
// Everything here only draws. What moves it: js/foes/ar-sixshot.js and ar-sixshot-fx.js
const ARN_FY = 240, ARN_RAIL = 25, ARN_POST = Array.from({ length: 14 }, (_, i) => -24 + 52 * i), ARN_MOON = [58, 84], ARN_HZ = 203;
{
  const SKY = arRamp(['#04060f', '#070b1a', '#0a1126', '#0e1833', '#142243', '#1c2f56', '#284069', '#39577f', '#527495', '#7496b0', '#a3bdcd']), MT = arRamp(['#0a1122', '#0f1a31', '#15243f', '#1d304e', '#283f5f', '#385473']);
  const GR = arRamp(['#050810', '#080e1b', '#0c1525', '#121e33', '#192a43', '#243a57', '#345070', '#4c6c8b', '#7090a8', '#a2bcca', '#dbe9ee']), WD = arRamp(['#04060c', '#090d18', '#111827', '#1c263a', '#2d3b52', '#465a74', '#7088a0', '#a9bdcb', '#dfeaee']);
  const SV = arRamp(['#141b2d', '#243148', '#3b4d69', '#5a7089', '#8398ac', '#aebfcc', '#d3dfe5', '#f2f7f6', '#ffffff']), BK = arRamp(['#04060b', '#080b14', '#0e1320', '#161d2e', '#212b40', '#33415a', '#566882', '#8b9db2', '#c8d6e0']);
  const mk = (w, h, ox, oy) => arPaint(w, h, ox, oy);
  // ---- one tuft: blades out of one spot, leaning with the wind, dark at the foot and light at the tip. b: how far over they lean
  function tuft(c, x, y, h, sd, v, b) {
    const n = 4 + Math.round(h / 4.5), A = lerp(0.3, 1, clamp((h - 2) / 11, 0, 1)); for (let i = 0; i < n; i++) {
      const H = k => hash2(i, k, sd), a = (H(1) - 0.42) * 0.9 + b * (0.7 + 0.5 * H(2)), l = h * (0.5 + 0.62 * H(3)), m = Math.max(2, Math.ceil(l * 1.15)), x0 = x + (H(4) - 0.5) * h * 0.55, lt = 2.6 * H(5); for (let j = 0; j <= m; j++) { const u = j / m, X = x0 + a * l * u * (0.35 + 0.65 * u), Y = y - l * u * (1 - 0.16 * u * Math.abs(a)); c.put(X, Y, arPick(GR, v - 2.2 * A + A * (3.2 + lt) * Math.pow(u, 1.5) + (u > 0.9 ? 0.7 * A : 0), Math.round(X), Math.round(Y))); }
    }
  }
  const tread = (x, y) => clamp(1.25 - Math.pow((x - 322) / 286, 2) - Math.pow((y - 290) / 27, 2), 0, 1);          // (where people have been standing: short, and some bare ground)
  const sheen = (x, y) => 1.5 * Math.exp(-Math.pow((x - 40 - (y - 200) * 1.1) / 150, 2)) + 0.75 * Math.exp(-Math.pow((x - 300) / 250, 2) - Math.pow((y - 286) / 50, 2)) - 1.3 * Math.pow(Math.max(0, (x - 330) / 330), 2);
  function grass(c, wind) {
    for (let r = 0, y = ARN_HZ + 1; y < AH + 12; r++) { const d = (y - ARN_HZ) / (AH - ARN_HZ), h = 1.6 + 15 * Math.pow(d, 0.95), gap = 2.2 + 7 * d; for (let x = -12 + (r % 2) * gap * 0.5; x < AW + 12; x += gap) { const s = r * 911 + Math.round(x * 3), H = k => hash2(k, 7, s), px = x + (H(1) - 0.5) * gap * 1.4, py = y + (H(2) - 0.5) * h * 0.5, t = tread(px, py); if (H(3) < t * 0.86) continue; const big = arN2(px / 58, py / 13, 71); tuft(c, px, py, h * (0.5 + 0.85 * big) * (1 - 0.68 * t), s, 3 + sheen(px, py) + 2.8 * (big - 0.5) + 1.3 * (arN2(px / 130 + py / 60, py / 9, 73) - 0.5) + (wind ? 1.5 : 0) - (py > 330 ? (py - 330) * 0.03 : 0), wind ? 1.05 : 0.42); } y += 0.9 + 6.2 * d; }
  }
  // ---- the fence. Weathered posts, split at the top, every one its own height. The top rail goes all the way: somebody walks on it
  function fence() {
    const c = mk(664, 66, 12, 56), line = (x0, y0, x1, y1, w, sd, sag) => { for (let x = Math.round(x0); x <= x1; x++) { const u = (x - x0) / (x1 - x0), y = lerp(y0, y1, u) + sag * Math.sin(Math.PI * u) + 0.7 * (arN(x / 9, 1, sd) - 0.5), ww = w * (0.86 + 0.28 * arN(x / 14, 2, sd)); for (let j = -Math.round(ww); j <= Math.round(ww); j++) { const e = j / ww, g = arN(x / 13, j * 0.9, sd + 3); c.put(x, y + j, arPick(WD, (e < -0.6 ? 5.7 : e < 0 ? 3.9 : e < 0.55 ? 2.3 : 0.8) + 1.5 * (g - 0.5) - (x > 380 ? (x - 380) * 0.004 : 0), x, Math.round(y) + j)); } if (hash2(x, 5, sd) > 0.93) c.put(x, y, WD[1]); } };
    ARN_POST.forEach((x, i) => { const n = ARN_POST[i + 1]; if (n == null) return; line(x, -ARN_RAIL + 1.6, n, -ARN_RAIL + 1.6, 1.7, 41 + i, 0.8); const q = hash2(i, 1, 44); if (q > 0.28) line(x, -11 + 2 * hash2(i, 2, 44), n, -11 + 2 * hash2(i, 3, 44), 1.4, 61 + i, 1.4); else if (q > 0.1) line(x, -11, x + 36, -1, 1.4, 61 + i, 0); });
    ARN_POST.forEach((x, i) => { const H = k => hash2(i, k, 45), h = 33 + 9 * H(1), w = 2.4 + 0.9 * H(2), ln = (H(3) - 0.5) * 3.4; for (let j = 0; j < h; j++) { const u = j / h, X = x + ln * u, ww = w * (1 - 0.12 * u); for (let a = -Math.ceil(ww); a <= Math.ceil(ww); a++) { const e = a / ww; if (Math.abs(e) > 1.05) continue; if (j > h - 5 && (h - j) < 3.2 * hash2(a + 9, i, 46) + (e > 0 ? 1.2 : 0)) continue; const g = arN(a * 0.9 + i * 7, j / 9, 47); c.put(X + a, -j, arPick(WD, (e < -0.55 ? 6 : e < 0.05 ? 4 : e < 0.6 ? 2.2 : 0.7) + 1.9 * (g - 0.5) + (j > h - 3 ? 1 : 0) - (j < 5 ? (5 - j) * 0.4 : 0) - (x > 380 ? (x - 380) * 0.004 : 0), Math.round(X + a), -j)); } } for (const y of [-ARN_RAIL + 1.6, -10]) for (let a = -4; a <= 4; a++) for (let b = -1; b <= 1; b++) c.put(x + a + ln * -y / h, y + b - a * 0.22, WD[b < 0 ? 4 : b ? 1 : 2]); });
    return c.done();
  }
  // ---- a coin, r big. Six chambers and one in the middle, pressed into it: from down here they look like the marks on the moon
  function coin(r, side) {
    const s = Math.ceil(r) + 2, c = mk(s * 2, s * 2, s, s), R = side ? BK : SV, hole = [[0, 0, 0.15]].concat(Array.from({ length: 6 }, (_, i) => [0.5 * Math.cos(i * Math.PI / 3 + 0.52), 0.5 * Math.sin(i * Math.PI / 3 + 0.52), 0.185]));
    for (let y = -s; y < s; y++) for (let x = -s; x < s; x++) {
      const X = (x + 0.5) / r, Y = (y + 0.5) / r, d = Math.hypot(X, Y); if (d > 1) continue; if (side > 1) { c.put(x, y, SV[1]); continue; } const lx = -(X * 0.62 + Y * 0.72); let v;
      if (d > 0.86) { const q = (d - 0.86) / 0.14; v = (side ? 4.2 : 5.4) + (q > 0.5 ? 2.6 : -2) * lx / d; if (r > 30 && q < 0.45) v += (Math.floor(Math.atan2(Y, X) * r * 0.32) & 1 ? 1 : -1.2); }
      else { v = (side ? 1.4 : 4.7) + (side ? 0.6 : 1.5) * lx + (side ? 0.8 : 1.7) * (arN2(X * 3.1 + 5, Y * 3.1 + 9, 81) - 0.5) + (r > 20 ? 0.8 * (arN(X * 11, Y * 11, 82) - 0.5) : 0) - (d > 0.8 ? 1.4 : 0); for (const [a, b, h] of hole) { const e = Math.hypot(X - a, Y - b) / h; if (e < 1.14) { const l = -((X - a) * 0.62 + (Y - b) * 0.72) / h; v = e > 0.8 ? (side ? 3.2 - 3.6 * l : 4.4 - 3.4 * l) : (side ? 0.4 : 2.4 - 1.1 * l + 0.6 * (arN(X * 5, Y * 5, 83) - 0.5)); } } }
      c.put(x, y, arPick(R, v, x, y));
    }
    return c.done();
  }
  function star(k) { const c = mk(11, 11, 5, 5), w = [4, 3.3, 2.2, 1.1, 0.4][k]; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const e = (x / w) ** 2 + (y / 4.1) ** 2; if (e > 1.06) continue; const v = 5.5 - (x * 0.9 + y * 0.8) * (k < 3 ? 0.46 : 0.3) - (k < 3 && e < 0.5 ? 1 : 0) - (k < 3 && !x && !y ? 1.6 : 0); c.put(x, y, SV[clamp(Math.round(v), 2, 8)]); } return c.done(); }
  function halo() { const c = mk(260, 230, 130, 115); for (let y = -115; y < 115; y++) for (let x = -130; x < 130; x++) { const d = Math.hypot(x, y), k = 0.9 * Math.exp(-Math.pow(d / 38, 1.25)); if (k < 0.03) continue; const b = bayer(x & 7, y & 7); if (b < k * 1.25 - 0.02) c.put(x, y, d < 34 ? SKY[8] : d < 50 ? SKY[7] : d < 76 ? SKY[6] : SKY[5]); } return c.done(); }
  // ---- colors of the sky from the top down to the ground: where the sun went (SK), and away from it (SC). Second number: with the moon shot out
  const SK0 = [[0, 6, 10, 28], [0.34, 11, 21, 54], [0.6, 26, 40, 92], [0.77, 60, 60, 122], [0.88, 124, 76, 130], [0.95, 204, 104, 106], [1, 255, 168, 92]], SC0 = [[0, 6, 10, 28], [0.34, 11, 21, 54], [0.6, 24, 42, 92], [0.8, 46, 74, 126], [0.93, 82, 114, 152], [1, 120, 150, 172]];
  const SK1 = [[0, 6, 4, 20], [0.34, 13, 9, 42], [0.6, 30, 18, 74], [0.77, 66, 30, 104], [0.88, 118, 44, 110], [0.95, 186, 66, 96], [1, 244, 122, 78]], SC1 = [[0, 6, 4, 20], [0.34, 11, 9, 42], [0.6, 20, 18, 72], [0.8, 36, 34, 100], [0.93, 56, 58, 124], [1, 74, 86, 140]];
  const WAY = [[0, 0, 0, 0], [0.16, 20, 26, 84], [0.34, 66, 52, 150], [0.52, 146, 80, 176], [0.7, 226, 128, 160], [0.88, 255, 190, 140], [1.05, 255, 232, 184], [1.3, 255, 252, 242]];
  const stop = (S, k) => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < k) i++; const a = S[i], b = S[i + 1], u = clamp((k - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
  const dth = (x, y, c, m = 1) => { const q = bayer(x & 3, y & 3), f = v => clamp(Math.floor(v * m / 11 + q) * 11, 0, 255); return packRGB(f(c[0]), f(c[1]), f(c[2])); };
  const warm = x => Math.exp(-Math.pow((x - 500) / 215, 2));
  // the road of stars: how much of it there is here. u along it (up to the right), w across. It's widest and hottest low down on the left, and there's dust lying in the middle of it
  const along = (x, y) => { const u = (x - 330) * 0.908 - (y - 84) * 0.418, w = (x - 330) * 0.418 + (y - 84) * 0.908 + 13 * Math.sin(u / 118 + 0.6); return [u, w]; };
  function road(x, y) {
    const [u, w] = along(x, y), hot = Math.exp(-Math.pow((u + 120) / 165, 2)), sg = 25 + 17 * hot, wp = 26 * (arN2(u / 46, w / 34, 36) - 0.5), m = Math.exp(-1.15 * Math.pow(w / sg, 2)); if (m < 0.02) return 0;
    const n1 = arN2(u / 50 + 3, (w + wp) / 21, 31), n2 = arN2(u / 13, w / 8, 33), ln = clamp((arN2(u / 40 + 7, (w + wp * 1.3) / 9.5, 35) - 0.5) * 6.4, 0, 1) * Math.exp(-Math.pow(w / (sg * 0.66), 2)), rf = Math.exp(-Math.pow((w - 3 + wp * 1.1) / (3.4 + 7 * arN(u / 26, 1, 38)), 2)) * clamp(1.5 * arN2(u / 64, 2, 39), 0.25, 1);
    return m * (0.3 + 1.25 * n1) * (0.6 + 0.8 * n2) * (1 - 0.84 * ln) * (1 - 0.8 * rf) * (0.7 + 0.62 * hot);
  }
  const hill = [[-30, 58, 13, 9], [148, 236, 8, 12], [402, 516, 17, 7], [548, 676, 11, 10], [268, 330, 4, 16]], top = x => { let h = 1.5 * arN(x / 30, 1, 41); for (const [a, b, t, s] of hill) h = Math.max(h, t * clamp(Math.min(x - a, b - x) / s, 0, 1) + (Math.min(x - a, b - x) > s ? 1.4 * (arN(x / 9, 2, 41) - 0.5) : 0)); return ARN_HZ - h; };
  // all of it down to the tops of the hills. K 0: the moon's up · 1: it's out
  function sky(put, K) {
    const x0 = -8, x1 = AW + 8, T = []; for (let x = x0; x < x1; x++) T.push(Math.round(top(x)));
    for (let x = x0; x < x1; x++) { const w = warm(x); for (let y = -8; y < T[x + 8]; y++) {
      const k = clamp((y + 8 + 9 * (arN2(x / 90, y / 26, 32) - 0.5)) / 212, 0, 1), a = stop(K ? SC1 : SC0, k), b = stop(K ? SK1 : SK0, k), c = mixRGB(a, b, w), d = road(x, y) * (1 - 0.75 * Math.pow(k, 7)), r = stop(WAY, K ? 1.1 * (1 - Math.exp(-1.22 * d)) : d * 0.52), g = K ? 0.94 : 0.62; let C = [c[0] * (1 - 0.3 * d) + r[0] * g, c[1] * (1 - 0.3 * d) + r[1] * g, c[2] * (1 - 0.3 * d) + r[2] * g];
      if (K) for (const [X, Y, R, P, Q, B] of [[196, 122, 11, 210, 40, 96], [262, 131, 8, 220, 60, 110], [300, 78, 9, 190, 40, 110], [152, 168, 9, 200, 50, 90], [398, 60, 8, 60, 130, 170]]) { const e = Math.hypot(x - X, (y - Y) * 1.25) / R; if (e < 2.2) { const z = Math.exp(-e * e) * clamp(1.7 * arN2(x / 5, y / 4, 58) - 0.2, 0, 1.2); C = [C[0] + P * z * 0.8, C[1] + Q * z * 0.8, C[2] + B * z * 0.8]; } }
      put(x, y, dth(x, y, C)); } }
    // the stars themselves: most of them in the road, every one its own color
    const TN = [[214, 226, 255], [255, 255, 255], [255, 232, 200], [255, 206, 176], [180, 206, 255], [226, 196, 255]], n = K ? 3400 : 900; for (let i = 0; i < n; i++) { const H = k => hash2(i, k, 133), x = Math.round(x0 + (AW + 16) * H(1)), y = Math.round(-8 + 200 * Math.pow(H(2), 0.94)); if (y >= T[clamp(x + 8, 0, AW + 15)] - 3) continue; const d = road(x, y); if (i > (K ? 760 : 260) && H(3) > d * 1.25) continue; const v = Math.pow(H(4), 2.1) * (1 - 0.6 * Math.pow(clamp(y / 200, 0, 1), 4)), c = TN[Math.floor(H(5) * 6)], m = (K ? 0.4 : 0.34) + 0.75 * v; const z = d * (K ? 150 : 60), l = q => Math.min(255, Math.round((q * m + z * (0.5 + 0.5 * v)) / 11) * 11); put(x, y, packRGB(...c.map(l))); if (K && v > 0.86 && d < 0.3) { const f = packRGB(...c.map(q => Math.round(q * 0.5))); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y + b, f); } }
    // long thin clouds, low: the moon on the tops of them, and what's left of the sun under them
    for (const [cx, cy, w, h, sd] of [[470, 181, 170, 4, 51], [250, 190, 210, 3.4, 52], [612, 192, 120, 3, 53], [70, 172, 110, 3.4, 54], [350, 172, 74, 2.2, 55], [540, 166, 96, 2.6, 56]]) for (let x = Math.round(cx - w); x <= cx + w; x++) { if (x < x0 || x >= x1) continue; const e = 1 - Math.abs(x - cx) / w, t = h * Math.pow(e, 0.6) * (0.5 + arN(x / 24, 1, sd)), y = cy + 2 * Math.sin(x / 50 + sd), wm = warm(x); for (let j = -Math.round(t); j <= t * 0.7; j++) { const X = x, Y = Math.round(y + j); if (Y >= T[x + 8] || bayer(X & 3, Y & 3) >= e * 3.2) continue; const u = j / Math.max(1, t), c = u < -0.45 ? mixRGB(K ? [58, 48, 110] : [150, 176, 206], K ? [120, 60, 130] : [150, 120, 170], wm) : u < 0.25 ? mixRGB(K ? [26, 22, 66] : [52, 74, 118], K ? [66, 26, 80] : [92, 58, 110], wm) : mixRGB(K ? [40, 36, 92] : [74, 100, 140], K ? [250, 116, 96] : [255, 156, 104], wm); put(X, Y, dth(X, Y, c)); } }
  }
  function way() { const c = arPaint(AW + 16, ARN_HZ + 16, 8, 8); sky((x, y, v) => c.put(x, y, v), 1); return c.done(); }
  // ---- the wind pump, a long way behind him: four thin legs, cross pieces, a wheel of fourteen blades and its tail
  function mill() {
    const DK = [22, 20, 44], LT = [232, 138, 104], MD = [74, 56, 88], t = arPaint(60, 84, 22, 24), dot = (c, x, y, k) => c.put(Math.round(x), Math.round(y), packRGB(...mixRGB(k < 0.5 ? DK : MD, k < 0.5 ? MD : LT, k < 0.5 ? k * 2 : k * 2 - 1).map(Math.round))), ln = (c, x0, y0, x1, y1, k) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) dot(c, lerp(x0, x1, i / n), lerp(y0, y1, i / n), k); }, hw = y => lerp(1.6, 10, y / 58);
    for (let r = 0; r < 5; r++) { const a = 6 + r * r * 1.6 + r * 5, b = Math.min(58, 6 + (r + 1) * (r + 1) * 1.6 + (r + 1) * 5); ln(t, -hw(a), a, hw(b), b, 0.14); ln(t, hw(a), a, -hw(b), b, 0.14); ln(t, -hw(b), b, hw(b), b, 0.2); } for (let y = 0; y <= 58; y++) { const w = hw(y); dot(t, -w, y, 0.78); dot(t, -w + 1, y, 0.2); dot(t, w, y, 0.12); if (y > 20) dot(t, w - 1, y, 0.05); if (y > 14) { dot(t, -w * 0.32, y, 0.16); dot(t, w * 0.42, y, 0.08); } } for (let x = -5; x <= 5; x++) { dot(t, x, 8, 0.7); dot(t, x, 9, 0.1); }
    for (let i = 0; i < 24; i++) { const h = i < 9 ? 0.5 : 1 + (i - 9) * 0.34; for (let j = -Math.round(h); j <= h; j++) dot(t, 3 + i, 1 + j - i * 0.05, i < 9 ? 0.3 : j < -h + 1.2 ? 0.8 : 0.12 + 0.1 * (i % 5 === 0 ? 1 : 0)); }
    const wheel = Array.from({ length: 6 }, (_, f) => { const c = arPaint(44, 44, 22, 22), N = 14, sx = 0.84; for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) { const X = x / sx, d = Math.hypot(X, y); if (d > 18.4) continue; const a = (Math.atan2(y, X) / 6.2832 + 1) * N + f / 6, z = a - Math.floor(a), l = clamp(0.5 - 0.5 * (X * 0.8 + y * 0.45) / 18, 0, 1); if (d > 6.5 && d < 17.8 && z < 0.62) dot(c, x, y, z < 0.2 ? 0.45 + 0.55 * l : 0.1 + 0.34 * l); else if (Math.abs(d - 10.4) < 0.5) dot(c, x, y, 0.26); else if (d < 1.7) dot(c, x, y, 0.7 - d * 0.3); else if (d < 6.5 && z < 0.12) dot(c, x, y, 0.16); } return c.done(); });
    return { c: t.done(), wheel, x: 517, y: ARN_HZ - 55 };
  }
  function paint(ST) {
    const S = fieldCanvas(), Z = fieldCanvas(), M = 8, x0 = -M, x1 = AW + M;
    // ---- the sky, and flat hills a long way off with the last of the light on their edges
    sky((x, y, v) => S.put(x, y, v), 0);
    for (let x = x0; x < x1; x++) { const t = Math.round(top(x)), sl = top(x + 3) - top(x - 3), wm = warm(x); for (let y = t; y < ARN_HZ + 4; y++) { S.put(x, y, arPick(MT, 1.4 - clamp(sl * 0.5, -1.6, 1.4) + (y - t < 1 ? 1.4 : 0) + 1.6 * (arN(x / 3, y / 9, 42) - 0.5) + (y - t) * 0.09, x, y)); if (y - t < 2 && bayer(x & 3, y & 3) < wm * (y - t < 1 ? 1.2 : 0.35)) S.put(x, y, dth(x, y, mixRGB([84, 74, 116], [255, 150, 104], wm * wm))); } }
    // ---- the ground under the grass, then the grass
    const soil = (c, v0) => { for (let y = ARN_HZ; y < AH + M; y++) for (let x = x0; x < x1; x++) { const t = tread(x, y), n = arN2(x / 26, y / 6, 61); c.put(x, y, arPick(GR, v0 + 1.9 + sheen(x, y) * 0.8 + 1.7 * (n - 0.5) + t * (0.9 + 1.3 * (arN(x / 5, y / 1.7, 62) - 0.5)) + (y < ARN_HZ + 3 ? 1.1 : 0) - (y > 326 ? (y - 326) * 0.02 : 0), x, y)); } }; soil(S, 0); const sh = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (bayer(x & 7, y & 7) < k) S.put(x, y, GR[1]); };
    for (const px of ARN_POST) for (let j = 0; j < 46; j++) for (let a = -2; a <= 2; a++) sh(px + 4 + j * 1.5 + a, ARN_FY + j * 0.42, 0.8 * (1 - j / 46)); for (let x = x0; x < x1; x++) for (let j = 0; j < 3; j++) sh(x, ARN_FY + 9 + j + 0.8 * Math.sin(x / 26), 0.55);
    grass(S, false); const W = arPaint(AW + 16, AH + 16 - ARN_HZ, 8, 8 - ARN_HZ - 8 + 0); { const w = { put: (x, y, c) => W.put(x, y, c), get: W.get }; for (let y = ARN_HZ; y < AH + M; y++) for (let x = x0; x < x1; x++) W.put(x, y, S.P ? 0 : 0); grass(w, true); }
    // the last of the sun on the tips of the grass farthest off
    for (let y = ARN_HZ + 1; y < ARN_HZ + 40; y++) for (let x = x0; x < x1; x++) { const k = warm(x + 6) * Math.pow(1 - (y - ARN_HZ) / 40, 1.3), o = (y + M) * S.W + x + M, p = S.P[o], g = (p >> 8) & 255; if (g > 40 && bayer(x & 3, y & 3) < k * (0.35 + g / 150)) S.put(x, y, dth(x, y, mixRGB([p & 255, g, (p >> 16) & 255], [224, 128, 104], 0.12 + 0.34 * k))); }
    // ---- right in front: tall grass at both ends
    for (let i = 0; i < 120; i++) { const H = k => hash2(i, k, 91), s = i & 1 ? 1 : -1, x = 320 + s * (210 + 124 * Math.pow(H(1), 0.6)), y = AH + 10 + 4 * H(2), e = Math.abs(x - 320) / 330; tuft(Z, x, y, 14 + 44 * Math.pow(e, 4) * (0.6 + 0.6 * H(3)), 5000 + i, 1.9 + (s < 0 ? 1 : 0.1), 0.5); }
    ST.bg = S.done(); ST.front = Z.done();
    const R = [9, 14, 19, 24, 32, 42, 54, 66]; return { way: way(), mill: mill(), fence: fence(), wind: W.done(), halo: halo(), coin: [0, 1, 2].map(s => ({ R, c: R.map(r => coin(r, s)) })), star: [0, 1, 2, 3, 4].map(star) };
  }
  FIELDS.arstars = { name: 'Under the Stars', sun: { x: 58, y: 84 }, sunCol: [196, 218, 255], amb: [0.74, 0.86, 1.08], lights: [{ x: 290, y: 256, r: 300, col: [150, 185, 255], a: 0.2 }], paint(ST) { this.parts = paint(ST); } };
}
