'use strict';
// THE ASH MOTHER'S ULTIMATE, LIGHTS OUT (2026-12-13; the user: "give her an ultimate, creative, move first"). Loads after
// ashmother-fx.js; the move itself is with her others (ashmother-moves.js).
//
// Her whole fight has been about the lit eyes: they are how you know her. So she puts out every other light there is.
//   1. She breathes in all the fire on the field, her own mane with it, and shuts her mouth on it. Black.
//   2. Eyes open in it, all round them. One pair after another runs in and bites. A bite blocked perfectly strikes a spark, and
//      that fighter stays lit: the last bite takes less off them.
//   3. The eyes go out. Then one opens that is as wide as a door. All the ash on the field is one head, hers, and it comes in from
//      her side with them between its jaws and the fire she swallowed coming up its throat. They hold it open; it is forced shut on
//      each of them in turn, a third at a time, and the last third all at once.
//   4. It falls apart, the light comes back, and she is sitting where she was.
const AD = { gulp: 1.75, first: 2.75, gap: 0.5, wide: 2.85, chew: 0.5 };          // (seconds: her mouth shuts; the first bite and between them; from the last of them to the big one; between one third and the next)
// the beats of it, from its blows
function adT(a) {
  if (a.adT && a.adT.n === a.blows.length) return a.adT; const E = a.blows.filter(b => !b.def.wide), W = a.blows.filter(b => b.def.wide), l = b => b.L - a.t0;
  return a.adT = { n: a.blows.length, E, W, e0: l(E[0]), e1: l(E[E.length - 1]), w0: l(W[0]), w1: l(W[W.length - 1]) };
}
const adOn = () => { const F = View.F, a = F && (F.act || F.lastAct); return a && a.id === 'amDark' && a.blows.length ? a : null; };
// how dark it is
function adNight(a, s) { const T = adT(a); return smooth(clamp((s - 0.55) / (AD.gulp - 0.6), 0, 1)) * 0.84 * (1 - smooth(clamp((s - T.w1 - 0.12) / 0.5, 0, 1))) + 0.16 * smooth(clamp((s - AD.gulp) / 0.15, 0, 1)) * (1 - smooth(clamp((s - T.w1 - 0.1) / 0.25, 0, 1))); }
// how far her jaws are open round them: wide, then forced down a step for each of them, shaking against whoever holds them, and shut on the last
function adJaw(a, s) {
  const T = adT(a), N = T.W.length, go = s - T.w0; let m = smooth(clamp((go + 0.98) / 0.2, 0, 1)) * 0.1 + 0.9 * smooth(clamp((go + 0.8) / 0.42, 0, 1));
  T.W.forEach((b, i) => {
    const d = s - (b.L - a.t0), from = 1 - 0.62 * i / Math.max(1, N - 1) , to = i === N - 1 ? 0 : 1 - 0.62 * (i + 1) / (N - 1); if (d < -0.16) return; const k = d < 0 ? Math.pow((d + 0.16) / 0.16, 2.2) : 1;
    m = lerp(i ? from + 0.05 : m, to, k) + (d > 0 && i < N - 1 ? 0.05 * smooth(clamp(d / 0.3, 0, 1)) + 0.014 * Math.sin(d * 70) * (1 - 0.5 * clamp(d / 0.4, 0, 1)) : 0);          // (they push it back up a little)
  });
  return Math.max(0, m);
}

// ---------------------------------------------------------------- the head
const adRamp = L => L.map(c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0);
const AD_ASH = adRamp(['#070609', '#110f14', '#1e1b21', '#302c31', '#4a4548', '#6b6461', '#918879', '#b8ad97']);
const AD_HOT = adRamp(['#0b0506', '#220a08', '#48140b', '#7e2a0f', '#bb4a15', '#ee8028', '#ffb653', '#ffe6a8']);
const AD_THR = adRamp(['#070203', '#1c0605', '#420d07', '#7c200a', '#c24510', '#f58322', '#ffc04c', '#fff0b8']);
let adTile = null;
function adNoise(u, v) {          // (one tile of it, worked out once)
  if (!adTile) { adTile = new Float32Array(65536); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) adTile[y * 256 + x] = bzNoise(x / 7, y / 24, 3) * 0.6 + bzNoise(x / 3, y / 11, 8) * 0.4; }
  return adTile[((Math.floor(v) & 255) << 8) + (Math.floor(u) & 255)];
}
// Side on, as she is in the rest of the fight: she comes at them from her own side of the stage. Worked out as a height, cell by
// cell: tapered rounded masses laid over one another, the highest showing, lit by its own eye, by the fire in its throat and a
// little from above. Everything is measured from the hinge of the jaw, in heads; the upper half and the lower turn about it.
// What is outside of her is nearer to us than they are, so it is drawn over them: shut, she has them.
// [x, y, r, to x, y, r, how far forward, how round, made of: 0 fur 1 bone 2 nose]
const AD_UP = [
  [0.1, -0.27, 0.25, 0.42, -0.2, 0.28, 0, 0.5, 0], [-0.02, -0.07, 0.17, 0.3, 0.06, 0.2, 0.08, 0.36, 0], [0.4, -0.1, 0.3, 0.72, 0.02, 0.28, -0.14, 0.4, 0],          // (skull, cheek, neck)
  [-0.16, -0.185, 0.16, -0.5, -0.115, 0.098, 0.2, 0.34, 1], [-0.5, -0.115, 0.098, -0.83, -0.075, 0.066, 0.24, 0.28, 1],          // (the long muzzle)
  [0.0, -0.4, 0.028, -0.29, -0.29, 0.05, 0.4, 0.2, 1], [0.0, -0.16, 0.06, -0.3, -0.12, 0.03, 0.42, 0.14, 1],          // (the brow; the cheekbone)
  [-0.868, -0.108, 0.03, -0.895, -0.084, 0.02, 0.42, 0.12, 2],
];
const AD_LO = [[0.1, 0.0, 0.17, -0.2, 0.075, 0.085, 0.02, 0.34, 0], [-0.2, 0.072, 0.085, -0.56, 0.05, 0.055, 0.06, 0.28, 0], [-0.56, 0.05, 0.055, -0.76, 0.03, 0.036, 0.08, 0.24, 1]];
const AD_EYE = [-0.14, -0.265], AD_CORNER = 0.16, AD_BONE = adRamp(['#0b0709', '#21110f', '#452318', '#7a4527', '#b27642', '#dfac70', '#f6dba6', '#fff4d4']);
const adLipU = x => -0.012 - 0.03 * Math.exp(-Math.pow((x + 0.6) / 0.07, 2)) + 0.016 * Math.sin(x * 11 + 1), adLipL = x => 0.016 + 0.012 * Math.sin(x * 9);
// her teeth: [along, how long, how wide, how far it leans]. The long ones cross just behind the nose
const AD_TU = [[-0.845, 0.045, 0.014, -0.3], [-0.81, 0.055, 0.015, -0.2], [-0.715, 0.2, 0.029, 0.16], [-0.6, 0.05, 0.019, 0], [-0.535, 0.062, 0.022, 0], [-0.465, 0.07, 0.025, 0.05], [-0.385, 0.1, 0.034, 0.08], [-0.295, 0.085, 0.032, 0.08], [-0.22, 0.055, 0.026, 0.1]];
const AD_TL = [[-0.755, 0.035, 0.012, -0.2], [-0.725, 0.042, 0.013, -0.2], [-0.655, 0.17, 0.026, -0.12], [-0.55, 0.045, 0.018, 0], [-0.49, 0.058, 0.021, 0], [-0.42, 0.066, 0.024, 0.04], [-0.34, 0.085, 0.031, 0.06], [-0.255, 0.06, 0.027, 0.08]];
const adCvs = {};
function adCanvas(k) { if (!adCvs[k]) { const c = document.createElement('canvas'); c.width = 760; c.height = 440; adCvs[k] = c; } return adCvs[k]; }
const AD_EARS = [[0.06, -0.5, 0.36, -0.8, -0.12, 0], [0.2, -0.44, 0.62, -0.64, 0.12, 1]];
// Bound the capsules once. Include the maximum fur displacement before
// rejecting a sample. This is also used when the jaw opens and closes.
for (const c of [...AD_UP, ...AD_LO]) {
  const r = Math.max(c[2], c[5]) * 1.4;
  c.minX = Math.min(c[0], c[3]) - r; c.maxX = Math.max(c[0], c[3]) + r;
  c.minY = Math.min(c[1], c[4]) - r; c.maxY = Math.max(c[1], c[4]) + r;
}
function adCap(c, x, y) { const dx = c[3] - c[0], dy = c[4] - c[1], t = clamp(((x - c[0]) * dx + (y - c[1]) * dy) / (dx * dx + dy * dy), 0, 1), r = c[2] + (c[5] - c[2]) * t, ex = x - c[0] - dx * t, ey = y - c[1] - dy * t; return 1 - (ex * ex + ey * ey) / (r * r); }
const adTurns = o => { const u = o.tilt + 0.5 * o.m, l = o.tilt - 0.56 * o.m; return [Math.cos(u), Math.sin(u), Math.cos(l), Math.sin(l)]; };
// the outside of it (front), or what shows between the jaws (the far side of her mouth, and the fire)
function adHead(q, cx, cy, s, o, front, step = 2) {
  const x0 = Math.max(-40, Math.floor(cx - 1.02 * s)) & ~1, x1 = Math.min(AW + 40, Math.ceil(cx + (front ? 1.15 : 0.1) * s)), y0 = Math.max(-36, Math.floor(cy - 1.2 * s)) & ~1, y1 = Math.min(AH + 30, Math.ceil(cy + 0.95 * s)), w = Math.floor((x1 - x0) / step), h = Math.floor((y1 - y0) / step); if (w < 4 || h < 4) return;
  const n = w * h, H = adHead, t = o.t, [uc, us, lc, ls] = adTurns(o); if (!H.Z || H.Z.length < n) { H.Z = new Float32Array(n); H.M = new Uint8Array(n); H.X = new Float32Array(n); H.Y = new Float32Array(n); } const Z = H.Z, K = H.M, LX = H.X, LY = H.Y;
  const PW = w * step, PH = h * step, cv = adCanvas(front ? 'f' : 'b'), g2 = cv.getContext('2d'), im = g2.createImageData(PW, PH), px = new Uint32Array(im.data.buffer);
  const put = (i, j, R, c) => { c = clamp(c, 0, 7); const b = Math.floor(c), r = c - b, X = i * step, Y = j * step; for (let yy = Y; yy < Y + step; yy++) for (let xx = X; xx < X + step; xx++) { px[yy * PW + xx] = R[Math.min(7, b + (r > bayer(xx, yy) ? 1 : 0))]; } };
  const gone = (x, y) => (o.cut > 0 ? adNoise(x * s * 1.7 + 40, y * s * 2.1 + 9) * 0.75 + adNoise(x * s * 0.35, y * s * 0.5) * 0.4 - o.cut * 1.5 + 0.22 * (y + 0.5) + 0.14 : 9);
  if (!front) {
    if (o.m < 0.02) return;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = (x0 + i * step - cx) / s, dy = (y0 + j * step - cy) / s, ux = dx * uc + dy * us, uy = dy * uc - dx * us, lx = dx * lc + dy * ls, ly = dy * lc - dx * ls, r = Math.hypot(dx, dy); if (dx > 0 || ux < -0.8 || lx < -0.73 || uy < adLipU(ux) - 0.02 || ly > adLipL(lx) + 0.02 || r > 0.9) continue; if (gone(dx, dy) < 0) continue;
      // the roof of it, ribbed; the tongue; and between them the way down
      const pal = 0.085 * smooth(clamp((ux + 0.84) / 0.2, 0, 1)), tg = 0.075 * smooth(clamp((lx + 0.72) / 0.16, 0, 1)) + 0.012 * Math.sin(lx * 14 - t * 3), f = bzNoise(r * 13 - t * 5.5, Math.atan2(dy, -dx) * 5, 5), fire = o.thr * (7.6 * Math.pow(Math.max(0, 1 - r / 0.74), 1.25) + (f - 0.5) * 3.4 * Math.max(0, 1 - r / 0.85));
      if (uy < pal) { const e = uy / Math.max(0.01, pal); put(i, j, AD_THR, 0.8 + o.thr * (1.4 + 2.6 * Math.max(0, 1 - r / 0.8)) * (0.4 + 0.6 * e) + 1.1 * Math.max(0, Math.sin(ux * 62)) * o.thr); continue; }
      if (ly > -tg) { const e = (ly + tg) / Math.max(0.01, tg); put(i, j, AD_THR, 0.9 + o.thr * (3.4 - 2.4 * e) * (0.5 + 0.7 * Math.max(0, 1 - r / 0.8)) + (e < 0.16 ? 1.3 * o.thr : 0)); continue; }
      if (fire > 0.7 + bayer(i, j) * 1.5) put(i, j, AD_THR, fire);
    }
    adTeeth(null, o, s, (X, Y, c) => { const a = Math.round(cx + X - x0), b = Math.round(cy + Y - y0); if (a >= 0 && b >= 0 && a < PW && b < PH && gone(X / s, Y / s) >= 0) px[b * PW + a] = c; }, true);
    g2.putImageData(im, 0, 0); q.drawImage(cv, 0, 0, PW, PH, x0, y0, PW, PH); return;
  }
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    const dx = (x0 + i * step - cx) / s, dy = (y0 + j * step - cy) / s, ux = dx * uc + dy * us, uy = dy * uc - dx * us, lx = dx * lc + dy * ls, ly = dy * lc - dx * ls; let z = -9, mat = 0, X = ux, Y = uy;
    // Skip the empty corners of the head before evaluating the fur noise.
    if ((uy < -0.96 || uy > 0.45 || ux < -1.02) && (ly < -0.2 || ly > 0.43 || lx > 0.3 || lx < -1)) {
      Z[k] = -9; continue;
    }
    // (fur: long points of it, streaming back off her)
    const ang = Math.atan2(uy + 0.12, ux + 0.75), rr = Math.hypot(ux + 0.75, uy + 0.12), st = adNoise(ang * 66 + 130, rr * 46), tuft = (st - 0.5) * 1.1 + (adNoise(ang * 170 + 60, rr * 70) - 0.5) * 0.5, back = clamp((ux - 0.3) / 0.6, 0, 1);
    const r = Math.hypot(dx, dy), web = r < AD_CORNER + 0.02 * Math.sin(Math.atan2(dy, dx) * 7), inU = uy < adLipU(ux) || ux > -0.02 || web, inL = ly > adLipL(lx) || lx > -0.02 || web;
    if (inU) for (const c of AD_UP) { if (uy < c.minY || uy > c.maxY || ux < Math.min(c[0] - c[2], c[3] - c[5]) - 0.12 || ux > Math.max(c[0] + c[2], c[3] + c[5]) + 0.12) continue; const d = adCap(c, ux, uy) + (c[8] ? 0.04 * tuft : tuft * (0.35 + 0.7 * back) - back * back * (0.5 + 0.75 * (1 - st))); if (d <= 0) continue; const q0 = c[6] + c[7] * Math.sqrt(Math.min(1, d)); if (q0 > z) { z = q0; mat = c[8]; } }
    if (inL && lx < 0.3) for (const c of AD_LO) { if (ly < c.minY || ly > c.maxY || lx < c.minX || lx > c.maxX) continue; const d = adCap(c, lx, ly) + (c[8] ? 0.05 * tuft : tuft * 0.55 * (ly > 0.05 ? 1 : 0.2)); if (d <= 0) continue; const q0 = c[6] + c[7] * Math.sqrt(Math.min(1, d)); if (q0 > z) { z = q0; mat = c[8]; X = lx; Y = ly; } }
    if (z < -8 && web && uy > -0.1 && dx < 0.02) { z = 0.1; mat = 0; }
    // (her ears, laid flat back: the far one, and the torn one over it)
    if (ux > -0.12 && ux < 0.75 && uy < -0.23 && uy > -0.95) for (const [bx, by, tx, ty, zz, torn] of AD_EARS) { const ex = tx - bx, ey = ty - by, L2 = ex * ex + ey * ey, f = ((ux - bx) * ex + (uy - by) * ey) / L2, e = ((uy - by) * ex - (ux - bx) * ey) / L2; if (f < -0.15 || f > 1) continue; const hw = 0.23 * Math.pow(1 - Math.max(0, f), 0.75) * (f < 0 ? 1 + f * 2 : 1); if (Math.abs(e) > hw * (1 + tuft * 0.2)) continue; if (torn && f > 0.5 && e > 0.02 + 0.1 * Math.abs(Math.sin(f * 21)) - 0.06) continue; let q0 = zz + 0.16 * Math.sqrt(Math.max(0, 1 - Math.pow(e / hw, 2))); const inner = torn && f > 0.06 && Math.abs(e - 0.02) < hw * 0.55; if (inner) q0 -= 0.1; if (q0 > z || (torn && f > 0.05)) { z = q0; mat = inner ? 3 : 0; X = ux; Y = uy; } }
    if (z > -8 && X === ux) {
      const a = ux - AD_EYE[0], b = uy - AD_EYE[1] + a * 0.45, d = 1 - a * a / 0.0085 - b * b / 0.0032; if (d > 0) { z -= 0.16 * d; if (d > 0.35) mat = 0; }          // (the socket)
      if (mat === 1 && ux > -0.78 && ux < -0.24 && uy > -0.17) z += 0.011 * Math.sin(ux * 88 + uy * 60) * smooth(clamp((uy + 0.17) / 0.1, 0, 1)) * (0.5 + 0.5 * o.m);          // (her lip drawn back)
    }
    Z[k] = z; K[k] = mat; LX[k] = X; LY[k] = Y;
  }
  const g = s / (13 * step);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
    const k = j * w + i, z = Z[k]; if (z < -8) continue; const ux = LX[k], uy = LY[k], mat = K[k], dx = (x0 + i * step - cx) / s, dy = (y0 + j * step - cy) / s, e = gone(dx, dy); if (e < 0) continue;
    const fx = b => (b < -4 ? z - 0.1 : b), zu = Z[k - w], zd = Z[k + w], zl = Z[k - 1], zr = Z[k + 1], nx = (fx(zl) - fx(zr)) * g, ny = (fx(zu) - fx(zd)) * g, l = Math.sqrt(nx * nx + ny * ny + 1), Nx = nx / l, Ny = ny / l;
    const ex = ux - AD_EYE[0], ey = uy - AD_EYE[1], ed = Math.exp(-(ex * ex + ey * ey) / 0.016) * 0.85, toEye = Math.max(0, 0.42 - (Nx * ex + Ny * ey) * 4), lo = dy > 0 && ux === LX[k] && Z[k] > -8 && uy > -0.02, r = Math.hypot(dx, dy);
    const lip = Math.exp(-Math.abs(uy) / 0.055) * Math.exp(-Math.max(0, r - 0.5) * 2.2), warm = o.eye * ed * (0.2 + 1.1 * toEye) + o.thr * (0.2 + 0.8 * o.m) * (lip * 0.85 * (0.4 + 0.6 * Math.max(0, lo ? -Ny : Ny)) + 0.05), cool = o.see * (0.13 + 0.95 * Math.pow(Math.max(0, -Ny * 0.85 - Nx * 0.35), 1.4));
    const b = (warm + cool) * 6.4 + 0.2, hot = warm / (warm + cool + 0.001) > 0.25 + 0.5 * bayer(i, j); let R, c;
    if (mat === 1) { R = AD_BONE; c = b * 1.2 + 0.45 * Math.min(1, o.see * 3); const cr = Math.abs(bzNoise(ux * 10 + 4, uy * 17, 7) - 0.5); if (cr < 0.02 && ux > -0.76) { c = o.thr > 0.3 && cr < 0.011 ? 3.4 + 1.6 * o.thr * Math.sin(t * 6 + ux * 20) : c - 2; if (o.thr > 0.3 && cr < 0.011) R = AD_HOT; } }          // (the bone of it is cracked, and the fire shows through)
    else if (mat === 2) { R = AD_ASH; c = b * 0.7 + (Ny < -0.5 ? 1.8 : 0); if (Math.hypot((ux + 0.893) / 0.011, (uy + 0.088) / 0.008) < 1) c = 0; }
    else { const ang = Math.atan2(uy + 0.12, ux + 0.75), rr = Math.hypot(ux + 0.75, uy + 0.12), f = (adNoise(ang * 120 + 130, rr * 58) - 0.5) * 3.4; R = hot ? AD_HOT : AD_ASH; c = b + f * (0.3 + Math.min(1.1, b * 0.45)) - (mat === 3 ? 1 : 0) ; }
    if (zu < -8 && z > -8) c += 1.5 * o.see * 2; else if (z - fx(zu) > 0.09 && zu > -4) c -= 0.9;
    if (e < 0.07) { R = AD_HOT; c = 6 - e * 40; }
    put(i, j, R, c);
  }
  adTeeth(null, o, s, (X, Y, c) => { const a = Math.round(cx + X - x0), b = Math.round(cy + Y - y0); if (a >= 0 && b >= 0 && a < PW && b < PH && gone(X / s, Y / s) >= 0) px[b * PW + a] = c; }, false);
  g2.putImageData(im, 0, 0); q.globalAlpha = clamp(o.eye * 2.5 + o.thr, 0, 1); q.drawImage(cv, 0, 0, PW, PH, x0, y0, PW, PH); q.globalAlpha = 1;
  if (o.eye > 0.02 && o.cut < 0.2) { const X = AD_EYE[0] * uc - AD_EYE[1] * us, Y = AD_EYE[0] * us + AD_EYE[1] * uc; adEye(q, cx + X * s, cy + Y * s, 0.066 * s, o.lid * 0.74, 1); }
}
// the teeth, put down point by point from the hinge: each a curved cone, its root in the gum. far: those on the other side of her
const AD_TC = adRamp(['#2a0e0a', '#5e3220', '#a0734c', '#d8bc90', '#fbf0d4', '#fbf0d4', '#fbf0d4', '#fbf0d4']);
function adTeeth(q, o, s, dot, far) {
  const [uc, us, lc, ls] = adTurns(o);
  for (const [L, up] of [[AD_TL, 0], [AD_TU, 1]]) for (const [x, len, hw, lean] of L) {
    const c = up ? uc : lc, n = up ? us : ls, d = up ? 1 : -1, y0 = up ? adLipU(x) : adLipL(x), N = Math.ceil(len * s), X0 = x + (far ? 0.035 : 0), k0 = far ? 0.82 : 1;
    for (let j = -Math.round(hw * s * 0.5); j < N * k0; j++) { const g = Math.max(0, j) / (N * k0), ww = hw * s * Math.pow(1 - g, 0.75) * k0, bend = (lean * g + (len > 0.15 ? 0.22 * g * g : 0)) * len * s; for (let e = -ww; e <= ww; e += 0.7) { const f = e / Math.max(1, ww), X = X0 * s + e + bend, Y = y0 * s + d * j, v = clamp(3.7 - Math.abs(f + 0.3) * 2.1 - (j < 2 ? 0.9 : 0) - (far ? 1.5 : 0) - (1 - o.thr) * 1.2 + g * 0.5, 0, 4); dot(X * c - Y * n, X * n + Y * c, AD_TC[Math.abs(f) > 0.93 && ww > 2 ? (far ? 0 : 1) : Math.floor(v)]); } }
  }
}
// one eye: an almond, its outer corner high; white at the heart of it, a slit down the middle. w: half as wide as it is
function adEye(q, x, y, w, lid, side) {
  const H = w * 0.52 * lid; if (H < 0.5) { for (let i = -w; i <= w; i++) bzPx(q, x + i, y - side * i * 0.42, 1, 1, '#8a200c'); return; }
  const C = ['#5a1208', '#b8380e', '#ff7a1e', '#ffc050', '#fff2c8'], r = Math.ceil(w * 1.1);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const f = i / w; if (Math.abs(f) > 1) continue; const c = -side * i * 0.42, top = c - H * Math.pow(1 - f * f, 0.45) * 0.5, bot = c + H * Math.pow(1 - f * f, 1.1) * 1.05; if (j < top || j > bot) continue;
    const e = Math.min(j - top, bot - j) / (H * 0.8), d = Math.hypot(i / (w * 0.62), (j - c) / (H * 0.95)), slit = w > 5 && Math.abs(i) < w * 0.085 * (1 - Math.pow((j - c) / (H + 0.5), 2)) + 0.8; let k = clamp((1.25 - d) * 3.4 + e * 1.2, 0, 4); if (e < 0.12) k = Math.min(k, 1);
    const n = Math.floor(k) + (k % 1 > bayer(Math.round(x + i), Math.round(y + j)) ? 1 : 0); bzPx(q, x + i, y + j, 1, 1, slit ? '#1a0504' : C[clamp(n, 0, 4)]);
  }
}
// where the big head is, and what it is doing, at s
// (it opens its eye well back in the dark, draws itself up, and comes)
function adHeadAt(a, s) {
  const T = adT(a), C = amMid(View.F), o = s - (T.w0 - AD.wide), go = s - T.w0; if (o < 0.62) return null;
  const back = smooth(clamp((go + 1.15) / 0.35, 0, 1)) * (1 - smooth(clamp((go + 0.78) / 0.2, 0, 1))), come = easeOut(clamp((go + 0.8) / 0.42, 0, 1)), cut = clamp((s - T.w1 - 0.14) / 0.75, 0, 1), m = adJaw(a, s); let jolt = 0; for (const b of T.W) jolt += bump(s, b.L - a.t0 + 0.03, 0.17); const last = bump(s, T.w1 + 0.05, 0.2), shut = go > -0.2 ? smooth(clamp((1 - m) / 0.95, 0, 1)) : 0;
  return { x: C.x + lerp(232, 158, come) + 22 * back - 10 * jolt, y: lerp(212, 238, come) - 12 * back + 3 * Math.sin(s * 1.6) * (1 - come) + 5 * jolt + 10 * cut * cut + 46 * shut, s: lerp(250, 300, come) + 34 * shut, m, t: s, cut, tilt: lerp(0.06, -0.02, come) + 0.1 * back + 0.05 * shut - 0.03 * last,
    lid: smooth(clamp((o - 0.62) / 0.75, 0, 1)) * (1 - 0.9 * bump(o, 1.28, 0.16)) * (1 - 0.3 * jolt), eye: smooth(clamp((o - 0.7) / 0.6, 0, 1)),
    see: (0.62 + 0.2 * m) * smooth(clamp((o - 1.2) / 0.6, 0, 1)), thr: (0.4 * smooth(clamp((go + 1.15) / 0.3, 0, 1)) + 0.6 * come) * (0.92 + 0.1 * Math.sin(s * 11) + 0.3 * jolt) * (1 - cut) };
}
FX_FLOOR.add('adHead');
// ash and sparks let go of: each grain drops, catches on the air, lies on the ground a moment. late: over how long they let go, the top ones first
FX_KINDS.adGrain = (q, e, u, dt) => {
  const G = ['#d9cfba', '#a39a8c', '#6f6862', '#48424a'], FI = ['#ffe39a', '#ff9a38', '#b8380e'];
  for (let i = 0; i < e.n; i++) {
    const z = k => hash2(i, k, e.seed), a = z(1) * TAU, r = Math.sqrt(z(2)), py = Math.sin(a) * r, x = e.x + Math.cos(a) * r * e.w, y = e.y + py * e.h, d = dt - (e.late ? (0.3 + 0.35 * py + 0.35 * z(3)) * e.late : 0); if (d < 0) continue;
    const fl = e.fy - 60 * Math.pow(z(4), 1.6) * (e.w > 60 ? 1 : 0.1), Y = Math.min(fl, y - e.up * d * (0.5 + z(5)) + (150 + 110 * z(6)) * d * d), down = Y >= fl, X = x + (down ? 0 : Math.sin(d * 5 + i) * 4) + (z(7) - 0.5) * 60 * d * (e.w > 60 ? 0.6 : 1), al = 1 - clamp((dt / e.life - 0.6) / 0.4, 0, 1), fire = z(8) < 0.22, age = clamp(d / 1.1, 0, 0.99); if (Y < -10 || al <= 0) continue;
    const sp = down ? 1 : Math.min(7, 1 + d * 9); bzPx(q, X, Y - sp, z(9) < 0.4 ? 2 : 1, down ? 1 : sp, fire ? FI[Math.floor(age * 3)] : G[Math.floor(z(10) * 4)], al * (fire ? 1 : 0.85));
  }
};
FX_KINDS.adHead = (q, e, u, dt, t) => { const o = adHeadAt(e.a, amS(e.a, t)); if (o) adHead(q, o.x, o.y, o.s, o, false); };
// If shading the huge head alone repeatedly takes more than a frame, coarsen
// only its lighting grid for the rest of this cast. Teeth, eyes, mouth interior
// and strike timing keep their original resolution. Ignore a single cold frame.
FX_KINDS.adTeeth = (q, e, u, dt, t) => {
  const o = adHeadAt(e.a, amS(e.a, t));
  if (!o) return;
  const start = performance.now();
  adHead(q, o.x, o.y, o.s, o, true, e.grid || 2);
  if (e.grid) return;
  const cost = performance.now() - start;
  if (cost > 17 && e.previousCost > 17) e.grid = Math.min(cost, e.previousCost) > 32 ? 4 : 3;
  e.previousCost = cost;
};
// its breath: sparks blown out of its throat past them while it is open
FX_KINDS.adBreath = (q, e, u, dt, t) => {
  const o = adHeadAt(e.a, amS(e.a, t)); if (!o || o.cut > 0) return;
  for (let i = 0; i < 90; i++) { const z = n => hash2(i, n, 83), P = 0.45 + 0.35 * z(1), k = (dt / P + z(2)) % 1; if (dt < z(2) * 0.3) continue; const an = (z(3) - 0.45) * 0.9 * Math.max(0.12, o.m), R = 40 + 330 * k, al = clamp(k * 6, 0, 1) * (1 - k) * Math.min(1, o.m * 2); if (al < 0.05) continue; const l = 2 + Math.round(5 * (1 - k)); bzPx(q, o.x - Math.cos(an) * R, o.y + Math.sin(an) * R + Math.sin(k * 9 + i) * 3, l, z(4) < 0.3 ? 2 : 1, k < 0.3 ? '#ffe39a' : k < 0.65 ? '#ff9a38' : '#b8380e', al); }
};

// ---------------------------------------------------------------- the dark, over everyone; those who struck a spark stay lit in it
FX_KINDS.adShade = (q, e, u, dt, t) => {
  const a = e.a, s = amS(a, t), T = adT(a), big = smooth(clamp((s - T.w0 + AD.wide - 0.35) / 0.5, 0, 1)), al = adNight(a, s) * (0.58 - 0.4 * big); if (al <= 0.01) return;
  const L = (a.amLit || []).map(id => View.of(View.F.units.find(h => h.id === id))).filter(Boolean), all = () => q.rect(-60, -60, AW + 120, AH + 120);
  q.save(); q.beginPath(); all(); q.clip(); for (const v of L) { q.beginPath(); all(); q.ellipse(v.x, v.y - 22, 24, 34, 0, 0, TAU); q.clip('evenodd'); }
  q.globalAlpha = al; q.fillStyle = '#050308'; q.fillRect(-60, -60, AW + 120, AH + 120); q.restore(); q.globalAlpha = 1;
  for (const v of L) for (let i = 0; i < 16; i++) { const z = n => hash2(i, n, v.u.id), f = (t * 0.7 + z(1)) % 1, r = f < 0.5 ? 2 : 1; bzPx(q, v.x + (z(2) - 0.5) * 34 + Math.sin(f * 6 + i) * 3, v.y - f * 52, r, r, f < 0.35 ? '#ffe39a' : f < 0.7 ? '#ff9a38' : '#b8380e'); }
};

// ---------------------------------------------------------------- every fire there is, going in at her mouth
FX_KINDS.adGulp = (q, e, u, dt, t) => {
  const v = e.v; if (!v.p) return; const m = amPt(v, 'mouth'), S = [];
  for (let i = 0; i < 15; i++) {          // (long tongues of it along the ground and down out of the air, each ending at her mouth)
    const z = n => hash2(i, n, 71), st = z(1) * 0.55, k = clamp((dt - st) / 0.62, 0, 1), k0 = clamp((dt - st - 0.2) / 0.62, 0, 1); if (k <= 0 || k0 >= 1) continue;
    const an = (i / 15 + 0.04 * z(2)) * TAU, R = 190 + 150 * z(3), A = { x: m.x + Math.cos(an) * R * 1.35, y: clamp(m.y + Math.sin(an) * R * 0.55, 90, 350) }, b = (z(4) - 0.5) * 55;
    for (let j = 0; j <= 40; j++) { const f = lerp(k0, k, j / 40), g = f * f * (1.5 - 0.5 * f), sw = Math.sin(g * Math.PI) * b, w = Math.sin(j / 40 * Math.PI * 0.85 + 0.25); S.push([lerp(A.x, m.x, g) + sw, lerp(A.y, m.y, g) - sw + Math.sin(g * 14 - dt * 16) * 3 * (1 - g), (2 + 4.4 * w) * (1 - 0.5 * f), 0.8]); }
  }
  for (let i = 0; i < 110; i++) {
    const z = n => hash2(i, n, 13), r = dt * 1.1 + z(1), k = r % 1, g = k * k * k, an = z(2) * TAU, R = 120 + 260 * z(3), y = m.y + Math.sin(an) * R * 0.6 * (1 - g); if (y > 352) continue;
    bzPx(q, m.x + Math.cos(an) * R * (1 - g), y, k > 0.6 ? 2 : 1, 1, k > 0.75 ? '#ffe39a' : k > 0.45 ? '#ff9a38' : '#b8380e', clamp(k * 4, 0, 1) * clamp(dt * 4, 0, 1));
  }
  const g = smooth(clamp(dt / 0.8, 0, 1)); for (let i = 0; i < 6; i++) S.push([m.x - 2 + i * 1.6, m.y + 1, (3 + i * 0.6) * g, 0.9]);
  bzBlaze(q, S, { t, seed: 31, lick: 5, big: true });
};

// ---------------------------------------------------------------- eyes in the dark
// where each pair waits: all round them, near and far (from the middle of the party: x, y, when it opens, when it blinks)
const AD_EYES = Array.from({ length: 17 }, (_, i) => { const z = n => hash2(i, n, 47), an = (i + 0.35 * z(1)) / 17 * TAU, r = i % 2 ? 1 : 0.72; return { x: 130 * Math.cos(an) * r * (1.25 + 0.35 * z(2)), y: 74 * Math.sin(an) * r * (1 + 0.2 * z(3)), o: 0.12 + 0.75 * z(4), b: 0.6 + z(5) * 1.6 }; });
// which pair goes at each bite: from the right, the left, behind; never one that has gone already
function adRush(a) { return a.adR || (a.adR = adT(a).E.map((b, i) => [0, 8, 13, 2, 10, 5][i % 6])); }
FX_KINDS.adEyes = (q, e, u, dt, t) => {
  const a = e.a, s = amS(a, t), T = adT(a), R = adRush(a), C = amMid(View.F); if (s < AD.gulp) return;
  const pair = (x, y, w, lid, turn) => {
    if (lid <= 0.05) return;
    for (const d of [-1, 1]) { const X = x + d * w * 1.35 - turn * w * 0.5, W = w * (1 - 0.3 * Math.max(0, d * turn)); for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; bzPx(q, X + Math.cos(an) * W * 1.7, y + Math.sin(an) * W * 1.1, 1, 1, '#4a1006', 0.7 * lid); } adEye(q, X, y, W, lid, d); }
  };
  AD_EYES.forEach((E, j) => {
    const i = R.indexOf(j), L = i >= 0 ? T.E[i].L - a.t0 : 99, go = L - 0.42, X = C.x + E.x + Math.sin(s * 0.7 + j) * 4, Y = clamp(C.y + E.y, 206, 346) - 26, w = 3.8 + 3.2 * clamp((Y - 170) / 150, 0, 1);
    if (s < go) {
      const shut = T.e1 + 0.25 + (j * 5 % 17) * 0.035, blink = 1 - bump((s + E.b * 3) % 2.6, 1.3, 0.18);
      pair(X, Y, w, smooth(clamp((s - AD.gulp - E.o) / 0.16, 0, 1)) * (s > go - 0.16 ? 0.55 : blink) * (1 - smooth(clamp((s - shut) / 0.12, 0, 1))), X > C.x ? 1 : -1); return;
    }
    if (s > L) return; const c = amTo(T.E[i]); if (!c) return;
    const dir = X > c.x ? 1 : -1, at = k => { const g = k * k * (1.7 - 0.7 * k); return [lerp(X, c.x + dir * 22, g), lerp(Y + 26, c.fy + 1, g) - 14 * Math.sin(k * Math.PI), g]; }, k = (s - go) / (L - go), [x, y, g] = at(k), al = clamp((k - 0.25) / 0.45, 0, 1);
    if (al > 0) sprDraw(q, amPackSprite(Math.floor(s * 27) % 8, 0), Math.round(x + dir * 14), Math.round(y), { flip: dir < 0, alpha: 0.95 * al });          // (near enough, its own eyes show what is carrying them)
    for (let n = 1; n < 7; n++) { const k1 = k - n * 0.045; if (k1 <= 0) break; const [xx, yy] = at(k1); for (const d of [-2, 4]) bzPx(q, xx + d * dir, yy - 27 + (d > 0 ? 1 : 0), 5, 1, n < 3 ? '#ff9a38' : '#b8380e', 1 - n / 7); }
    pair(x - dir * 6, y - 27, w + 1.6 * g, 0.7, dir);
  });
};

// ---------------------------------------------------------------- the move
AM_ACT.amDark = ({ a, av, K, due }) => {
  const T0 = a.t0, T = adT(a), C = amMid(View.F), W0 = T0 + T.w0, W1 = T0 + T.w1, O = W0 - AD.wide;
  if (due('in', T0 + 0.4)) {
    Fx.kind('adShade', { a, t0: T0 + 0.4, life: T.w1 + 0.4 }); K.play('adDraw', T0 + 0.4, { dur: AD.gulp - 0.45 }); Fx.kind('adGulp', { v: av, t0: T0 + 0.45, life: AD.gulp - 0.5 }); K.shake(T0 + 0.9, 1.6, 0.8);
    const m = amPt(av, 'mouth'); K.light(m.x, m.y, 130, T0 + 0.5, AD.gulp - 0.5, 0.35); adNoise(0, 0);
  }
  if (due('gu', T0 + AD.gulp)) { K.play('adGulp', T0 + AD.gulp); Fx.kind('adEyes', { a, t0: T0 + AD.gulp, life: T.e1 - AD.gulp + 1.4 }); for (let i = 0; i < 5; i++) K.play('adBlink', T0 + AD.gulp + 0.3 + i * 0.16, { i }); }
  T.E.forEach((b, i) => {
    const L = b.L, c = amTo(b); if (!c) return; if (due('ru' + i, L - 0.42)) { K.play('amDash', L - 0.42); K.play('amPads', L - 0.4, { i }); }
    if (!K.live(i) || !due('eh' + i, L)) return; const d = AD_EYES[adRush(a)[i]].x + C.x > c.x ? -1 : 1, y = c.y + 4, ok = b.grade === 'clean';
    K.play('amBite', L); Fx.kind('amBite', { x: c.x, y, own: true, t0: L - 0.05, life: 0.28 }); Fx.kind('amTear', { P: [[c.x - d * 32, y - 4], [c.x - d * 10, y + 2], [c.x + d * 10, y + 3], [c.x + d * 32, y - 3]], own: true, t0: L - 0.02, life: 0.4 });
    Fx.kind('adGrain', { x: c.x, y: c.y, w: 16, h: 14, n: 46, up: 46, fy: c.fy, t0: L, life: 0.8, seed: 5 + i });
    K.light(c.x, y, ok ? 130 : 84, L, ok ? 0.6 : 0.3, ok ? 0.6 : 0.4); K.shake(L, 2.2); K.sparks({ x: c.x, y }, L, ok ? 30 : 12, { dx: d, speed: ok ? 260 : 190 }); if (ok) K.play('adLit', L);
  });
  // one, as wide as a door
  if (due('hs', T0 + T.e1 + 0.45)) K.play('adHush', T0 + T.e1 + 0.45);
  if (due('op', O + 0.55)) { Fx.kind('adHead', { a, t0: O + 0.55, life: W1 - O + 0.6 }); Fx.kind('adTeeth', { a, t0: O + 0.55, life: W1 - O + 0.6 }); Fx.kind('adBreath', { a, t0: W0 - 0.7, life: W1 - W0 + 0.7 }); K.play('adOpen', O + 0.62); K.shake(O + 0.7, 1.2, 0.9); }
  if (due('rr', W0 - 1.05)) { K.play('adRoar', W0 - 1.05); K.shake(W0 - 0.85, 4, 0.6); K.light(C.x + 60, C.y - 20, 190, W0 - 0.7, 1.2, 0.3); }
  T.W.forEach((b, i) => {
    const L = b.L, c = amTo(b); if (!c || !K.live(T.E.length + i) || !due('wh' + i, L)) return;
    K.play('adCrunch', L, { i }); K.shake(L, i === T.W.length - 1 ? 9 : 5, i === T.W.length - 1 ? 0.45 : 0.3); K.light(c.x, c.y, 170, L, 0.4, 0.5); K.sparks(c, L, 26, { dx: 0, dy: -0.6, speed: 260 }); Fx.kind('adGrain', { x: c.x, y: c.y, w: 26, h: 20, n: 80, up: 120, fy: c.fy, t0: L, life: 0.8, seed: 21 + i }); Fx.kind('bzCrown', { x: c.x, y: c.fy + 2, r: 30, t0: L, life: 0.5, seed: 5 + i });
    Fx.kind('adGrain', { x: C.x + 90, y: 130, w: 210, h: 60, n: 170, up: 20, fy: C.y + 40, t0: L, life: 0.9, seed: 3 + i });          // (shaken off her)
    if (i < T.W.length - 1) return;
    // and it all comes down
    K.play('adFall', L + 0.12); K.play('amBoom', L); Fx.kind('adGrain', { x: C.x + 130, y: 165, w: 270, h: 130, n: 1200, up: 8, fy: C.y + 44, t0: L + 0.14, life: 2.3, late: 0.62, seed: 61 });
    Fx.kind('a2Flakes', { x: C.x + 110, y: 150, w: 420, h: 150, n: 130, fy: C.y + 34, t0: L + 0.15, life: 2.2, seed: 9 }); Fx.kind('amSettle', { x: C.x + 60, fy: C.y + 30, t0: L + 0.3, life: 2.6 });
    Fx.kind('adGrain', { x: av.u.x + 4, y: av.u.y - 34, w: 58, h: 30, n: 170, up: 6, fy: av.u.y + 3, t0: L + 0.05, life: 1.3, late: 0.4, seed: 77 });          // (and off her own back)
  });
  if (due('lk', W1 + 1.2)) K.play('adLick', W1 + 1.2);
};
// in the dark there is no seeing any of her: they are gone from when it shuts till it falls
for (const k of ['ashmother', 'amcopy']) {
  const st0 = ART[k].state, nt = ART[k].noTag;
  ART[k].state = function (v, p, t, a) {
    const A = adOn(); v.amHide = 0;
    if (A) { const s = amS(A, t), T = adT(A); if (s > AD.gulp - 0.05 && s < T.w1 + 0.6) v.amHide = s < T.w1 ? smooth(clamp((s - AD.gulp + 0.05) / 0.2, 0, 1)) * 2 : 1 - smooth(clamp((s - T.w1 - 0.04) / 0.45, 0, 1)); if (k === 'ashmother' && s > 0.5 && s < T.w1 + 0.3) p.lit = Math.max(p.lit, 1.8); }
    st0.call(this, v, p, t, a);
  };
  ART[k].noTag = (v, t) => { const a = View.F && View.F.act; return (!!a && a.id === 'amDark' && t > a.t0 + 0.4) || (nt ? nt(v, t) : false); };
}
{ const db = ART.ashmother.drawBack; ART.ashmother.drawBack = function (q, v, t) { const a = adOn(); if (a) { const s = amS(a, t); if (s > 1 && s < adT(a).w1 + 1.1) return; } db.call(this, q, v, t); }; }          // (her mane went in with the rest)
// (nor any dust off her feet, when it isn't her that jumps)
{ const d0 = Fx.dust; Fx.dust = function (o) { const a = adOn(); if (a && o && Math.abs(o.x - a.actor.x) < 24 && Math.abs(o.y - a.actor.y) < 12 && (o.t0 || 0) > a.t0 + AD.gulp && (o.t0 || 0) < a.t0 + adT(a).w1 + 0.2) return; return d0.apply(this, arguments); }; }
// the camera: in on her breathing it in; out to all of them in the dark; back for the head; held while it is forced shut
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), cam = ART.ashmother.cineCam, dk = ART.ashmother.cineDark, R0 = View.rate0;
  ART.ashmother.cineCam = function (V, a, t, c) {
    if (a.id !== 'amDark' || !a.blows.length) return cam.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null; const s = t - a.t0, T = adT(a), C = amMid(V.F), k = win(s, 0.1, T.w1 + 0.15, 0.7, 0.5); if (k <= 0) return null;
    let x = a.actor.x - 40, y = a.actor.y - 52, z = 1.4; const to = (X, Y, Z, w) => { x = lerp(x, X, w); y = lerp(y, Y, w); z = lerp(z, Z, w); };
    to(C.x + 10, C.y - 26, 1.48, smooth(clamp((s - AD.gulp - 0.05) / 0.55, 0, 1))); to(C.x + 72, 180, 1.0, smooth(clamp((s - T.w0 + AD.wide - 0.2) / 0.9, 0, 1))); to(C.x + 60, 184, 1.04, smooth(clamp((s - T.w0 + 0.6) / 0.6, 0, 1)));
    return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
  };
  ART.ashmother.cineDark = function (V, a, t) { return a.id === 'amDark' && a.blows.length ? Math.min(1, adNight(a, t - a.t0)) : dk.call(this, V, a, t); };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || a.id !== 'amDark' || Settings.motion === 'reduced') return r; const s = t - a.t0, T = adT(a); return r * Math.min(lerp(1, 0.6, win(s, T.w0 - 0.42, T.w0 - 0.1, 0.12, 0.08)), lerp(1, 0.4, win(s, T.w1 + 0.01, T.w1 + 0.14, 0.02, 0.14))); };
}

// with the fires gone the lights of the place are out too: the wound's, the tower's, whatever each fighter sheds
{
  const gl = View.glows, f0 = Stage.drawFront, out = t => { const a = adOn(); return a ? adNight(a, amS(a, t)) : 0; };
  View.glows = function (t) { const o = gl.call(this, t), k = this.adK = out(t), own = this.lights.filter(l => t >= l.t0).length; return k < 0.05 ? o : o.map((l, i) => (i < own ? l : Object.assign({}, l, { a: l.a * (1 - k) }))); };
  const lg = Light.glow;          // (the sun's and the lanterns' own glow)
  Light.glow = function (g, extra) { const k = View.F ? View.adK || 0 : 0; if (k < 0.05) return lg.apply(this, arguments); const L = Stage.lanterns, sun = Stage.sun; Stage.lanterns = []; if (k > 0.5) Stage.sun = Object.assign({}, sun, { y: -900 }); try { return lg.call(this, g, extra); } finally { Stage.lanterns = L; Stage.sun = sun; } };
  Stage.drawFront = function (g) {
    const k = View.F ? View.adK || 0 : 0; if (k < 0.45) return f0.apply(this, arguments); if (k > 0.97) return;
    const A = typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM[this.field], glow = A && A.glow, W = typeof WoundLive !== 'undefined' && WoundLive.of; if (A) A.glow = null; if (W) WoundLive.of = () => null;
    try { return f0.apply(this, arguments); } finally { if (A) A.glow = glow; if (W) WoundLive.of = W; }
  };
}

Object.assign(SOUNDS, {
  adDraw(S, t, o) { const d = (o && o.dur) || 1.3; S.noise(t, d, { filter: 'bandpass', f0: 240, f1: 2600, q: 0.9, gain: 0.26, attack: d * 0.85 }); S.fire(t, { dur: d, f0: 300, fp: 2800, f1: 1800, gain: 0.22, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: 70, f1: 210, gain: 0.12, attack: d * 0.85 }); },
  adGulp(S, t) { S.burst(t, { dur: 0.05, f: 1600, type: 'highpass', gain: 0.2 }); S.thump(t, { f0: 170, f1: 32, dur: 0.34, gain: 0.5 }); },
  adBlink(S, t, o) { const i = (o && o.i) || 0; S.tone(t, 0.14, { type: 'sine', f0: 900 + (i * 7 % 5) * 140, f1: 820, gain: 0.018, attack: 0.02, air: 0.8 }); S.scrape(t, { dur: 0.22, f0: 170 + i * 12, f1: 130, q: 3, gain: 0.05, flutter: 25, peak: 0.4 }); },
  adLit(S, t) { S.ring(t, { f: 1250, dur: 0.6, gain: 0.05, parts: [1, 2.01, 3.4] }); S.fire(t, { dur: 0.6, f0: 600, fp: 2600, f1: 700, gain: 0.14, attack: 0.02 }); },
  adHush(S, t) { S.tone(t, 1.5, { type: 'sine', f0: 48, f1: 40, gain: 0.1, attack: 0.9 }); },
  adOpen(S, t) { S.tone(t, 1.6, { type: 'sawtooth', f0: 38, f1: 52, gain: 0.09, attack: 0.9 }); S.scrape(t, { dur: 1.4, f0: 110, f1: 80, q: 3, gain: 0.2, flutter: 17, peak: 0.6 }); for (const f of [233, 247]) S.tone(t + 0.1, 1.3, { type: 'triangle', f0: f, f1: f * 1.03, gain: 0.03, attack: 0.7, air: 0.8 }); },
  adRoar(S, t) { S.tone(t, 1, { type: 'sawtooth', f0: 92, f1: 58, gain: 0.2, attack: 0.1 }); S.tone(t, 1, { type: 'sawtooth', f0: 139, f1: 80, gain: 0.12, attack: 0.1 }); S.fire(t + 0.05, { dur: 1.1, f0: 260, fp: 2600, f1: 500, gain: 0.34, attack: 0.3, lick: 8 }); S.noise(t, 1, { filter: 'bandpass', f0: 500, f1: 1400, q: 0.8, gain: 0.2, attack: 0.3 }); },
  adCrunch(S, t, o) { const k = 1 - 0.07 * ((o && o.i) || 0); S.thump(t, { f0: 150 * k, f1: 26, dur: 0.45, gain: 0.6 }); S.burst(t, { dur: 0.07, f: 1900 * k, q: 1.2, gain: 0.3 }); S.scrape(t, { dur: 0.3, f0: 900 * k, f1: 300, q: 2, gain: 0.16, flutter: 48, peak: 0.1 }); S.debris(t + 0.03, 12, 0.45, 600, 2200, 0.04); },
  adFall(S, t) { S.noise(t, 1.9, { filter: 'lowpass', f0: 1800, f1: 160, gain: 0.3, attack: 0.1 }); S.debris(t, 26, 1.4, 900, 3200, 0.02); },
  adLick(S, t) { for (const d of [0, 0.28]) S.burst(t + d, { dur: 0.07, f: 1500, f1: 900, q: 1.6, gain: 0.07 }); },
});
