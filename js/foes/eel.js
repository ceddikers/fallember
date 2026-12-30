'use strict';
// THE CLOUD EEL (area 2 act 2's second elite, plan 25 section 2.6): its body, poses and idle. Moves: eel-moves.js; effects: eel-fx.js.
//
// Far longer than the screen. It swims in the low cloud over the stage, and what you see of it is a long jaw on a long neck and
// one, two or three loops of body hanging down behind. The one light on it is the charge that runs along it from tail to head:
// where it is, the skin lights up from inside and you can see the ribs.
// Drawn in the party's own pixels, facing +x, shown mirrored. The whole thing hangs from the cloud line, CE_CL above the ground.

const ceP = L => L.map(PK), CE_CL = -152, CE_STEP = 47;
const CE = {
  back: ceP(['#04060c', '#080d17', '#0e1624', '#172336', '#24354c', '#3d5670', '#86aabf']), belly: ceP(['#0b0f18', '#151c29', '#243042', '#3a4a5c', '#5a6f80', '#8fa6b2']),
  far: ceP(['#04060b', '#070b13', '#0b111c', '#111a28', '#1a2638', '#293a4e', '#4a6276']), fin: ceP(['#0a1522', '#12293a', '#1e4356', '#3a6f80']), tooth: ceP(['#3a4a58', '#8fa6b0', '#e4f0f2']),
  lit: ceP(['#16244e', '#2450a4', '#3f92e6', '#8ad2ff', '#d6f4ff', '#ffffff']), maw: ceP(['#06040c', '#100a1c', '#1e1230']), sep: PK('#03040a'),
};
const ceTone = (R, t) => R[clamp(Math.round(t), 0, R.length - 1)], cePt = (x, y) => ({ x, y }), ceOn = (o, a, x, y) => { const c = Math.cos(a), s = Math.sin(a); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
const ceLight = (nx, ny) => clamp((nx * PLX + ny * PLY + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * PLZ + 0.25) / 1.25, 0, 1);

// ---------------------------------------------------------------- paint: shapes filled pixel by pixel
// one part: at(x, y) gives a packed colour or 0; a dark line is left where it crosses another part
let CE_C = new Uint32Array(4096);          // (the part being filled, kept from one to the next)
function ceFill(x0, y0, x1, y1, at, J) {
  const [a, b, c, d] = prBox(x0 - 2, y0 - 2, x1 + 2, y1 + 2), w = c - a + 1, h = d - b + 1; if (w < 1 || h < 1) return; if (CE_C.length < w * h) CE_C = new Uint32Array(w * h * 2); const C = CE_C, SW = PR.SW, col = PR.col, id = PR.id, X0 = a + PR.ox, Y0 = b + PR.oy; prPart(); const cur = PR.cur;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++) C[k++] = at(x + X0 + 0.5, y + Y0 + 0.5) || 0;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0, i = (y + b) * SW + a; x < w; x++, k++, i++) {
    if (C[k]) { col[i] = C[k]; id[i] = cur; }
    else if (col[i] && id[i] !== cur && ((x && C[k - 1]) || (x < w - 1 && C[k + 1]) || (y && C[k - w]) || (y < h - 1 && C[k + w])) && !(J && Math.hypot(x + X0 - J.x, y + Y0 - J.y) < J.r)) col[i] = CE.sep;
  }
}
function ceSpline(P, step = 1.5) {          // a smooth run through [x, y, r]; s is the distance along it; tag: which piece (P[i][3])
  const O = []; let s = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, q = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t), p = { x: q(0), y: q(1), r: Math.max(0.6, q(2)), g: b[3] || 0 }, l = O[O.length - 1]; if (l) s += Math.hypot(p.x - l.x, p.y - l.y); p.s = s; O.push(p); }
  }
  return O;
}
const ceT = {};
function ceTube(D, paint, J) {          // a round body along D: paint(s along, v across -1..1, r, lit, x, y)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of D) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r); }
  x0 = Math.max(x0, PR.ox); y0 = Math.max(y0, PR.oy); x1 = Math.min(x1, PR.ox + PR.w); y1 = Math.min(y1, PR.oy + PR.h); if (x1 <= x0 || y1 <= y0) return;
  const X0 = Math.floor(x0) - 3, Y0 = Math.floor(y0) - 3, W = Math.ceil(x1) + 4 - X0, H = Math.ceil(y1) + 4 - Y0, N = W * H; if (!ceT.d || ceT.d.length < N) { ceT.d = new Float32Array(N); ceT.i = new Int16Array(N); ceT.t = new Float32Array(N); }
  const Z = ceT.d, I = ceT.i, K = ceT.t; Z.fill(1.0001, 0, N); I.fill(-1, 0, N);
  for (let i = 0; i < D.length - 1; i++) {
    const a = D[i], b = D[i + 1], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6, R = Math.max(a.r, b.r) + 1, xa = Math.max(0, Math.floor(Math.min(a.x, b.x) - R) - X0), xb = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x) + R) - X0), ya = Math.max(0, Math.floor(Math.min(a.y, b.y) - R) - Y0), yb = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y) + R) - Y0);
    const m = R - 0.8, ax = X0 + 0.5 - a.x, dr = b.r - a.r;
    for (let y = ya; y <= yb; y++) {          // (only along the stretch of the row it can reach)
      const Y = y + Y0 + 0.5 - a.y, Yd = Y * dy; let s0 = 0, s1 = 1; if (dy > 0.001 || dy < -0.001) { const p = (Y - m) / dy, q = (Y + m) / dy; s0 = Math.max(0, Math.min(p, q)); s1 = Math.min(1, Math.max(p, q)); if (s0 > s1) continue; }
      const e0 = dx * s0, e1 = dx * s1, xc = Math.max(xa, Math.floor(Math.min(e0, e1) - m - ax)), xd = Math.min(xb, Math.ceil(Math.max(e0, e1) + m - ax));
      for (let x = xc, k = y * W + xc; x <= xd; x++, k++) { const X = x + X0 + 0.5 - a.x; let t = (X * dx + Yd) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a.r + dr * t, ex = X - dx * t, ey = Y - dy * t, d = Math.sqrt(ex * ex + ey * ey) / r; if (d < Z[k]) { Z[k] = d; I[k] = i; K[k] = t; } }
    }
  }
  let li = -1, a = null, dx = 0, dy = 0, L = 1, dr = 0, ds = 0;
  ceFill(x0, y0, x1, y1, (x, y) => {
    const k = (Math.floor(y) - Y0) * W + Math.floor(x) - X0, i = k < 0 || k >= N ? -1 : I[k]; if (i < 0) return 0;
    if (i !== li) { li = i; a = D[i]; const b = D[i + 1]; dx = b.x - a.x; dy = b.y - a.y; L = Math.hypot(dx, dy) || 1; dr = b.r - a.r; ds = b.s - a.s; }
    const t = K[k], r = a.r + dr * t, ex = x - a.x - dx * t, ey = y - a.y - dy * t; return paint(a.s + ds * t, (ex * -dy + ey * dx) / L / r, r, ceLight(ex / r, ey / r), x, y);
  }, J);
}
function cePoly(pts, paint) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 || 1, hy = (y1 - y0) / 2 || 1;
  // where a row crosses the outline is worked out once for the row, and how deep a dot is in only for one that is in (and only if anybody asks)
  const n = pts.length, X = new Float64Array(n), deep = paint.length !== 2 && paint.length !== 3; let ry = NaN, nc = 0;
  ceFill(x0, y0, x1, y1, (x, y) => {
    if (y !== ry) { ry = y; nc = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > y) !== (b.y > y)) X[nc++] = (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x; } }
    let on = false; for (let k = 0; k < nc; k++) if (x < X[k]) on = !on; if (!on) return 0;
    let md = 1e18; if (deep) for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j], ex = b.x - a.x, ey = b.y - a.y; let t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = x - a.x - ex * t, qy = y - a.y - ey * t, d = qx * qx + qy * qy; if (d < md) md = d; }
    return paint(x, y, ceLight(clamp((x - cx) / hx, -1, 1) * 0.7, clamp((y - cy) / hy, -1, 1) * 0.8), Math.sqrt(md));
  });
}

// ---------------------------------------------------------------- its skin. o: far, flow (px the skin has slid), at (s of the charge, or null), all 0..1 (lit all over), cold
function ceSkin(o = {}) {
  const B = o.far ? CE.far : CE.back, all = o.all || 0, fl = o.flow || 0;
  return (s, v, r, l, x, y) => {
    const q = s + fl, d = o.at == null ? 1e9 : s - o.at, near = Math.max(0, 1 - Math.abs(d) / (o.wide || 15)), was = d > 0 ? 0 : 0, rib = ((q % 5) + 5) % 5;
    // where the charge is: lit through from inside, the ribs dark against it
    const g = Math.max(near, all * (0.55 + 0.45 * bzNoise(q / 9, o.ft || 0, 3)));
    if (g > 0.05) { const e = g * 1.25 - Math.abs(v) * 0.42 - (rib < 1.5 && Math.abs(v) > 0.14 ? 0.42 : 0); if (e > 0.12) return ceTone(CE.lit, e * (near > 0.05 ? 5.6 : 4.2)); }
    if (v < -0.34) { const k = rib / 5; return ceTone(CE.belly, l * 4.6 + (k < 0.25 ? -1.5 : k < 0.45 ? 0.7 : 0) + (v < -0.8 ? -0.6 : 0)); }          // (the pale ringed belly)
    if (Math.abs(v - 0.06) < 1.1 / r && ((q % 7) + 7) % 7 < 2.4) return ceTone(CE.lit, 1 + (all > 0 || near > 0 ? 2 : 0) + (hash2(Math.floor(q / 7), 1, 4) < 0.3 ? 1 : 0));          // (the line of sense organs down its side)
    const n = bzNoise(q / 8, v * r / 4.5, 5), net = Math.abs(n - 0.5) < 0.075 ? 1.1 : n < 0.3 ? -0.7 : 0;
    return ceTone(B, Math.pow(l, 1.7) * 6.2 + net + (v > 0.86 && l > 0.5 ? 1 : 0));
  };
}
// the frill down its back: thin rays with skin between them, raised (h px) and rippling
function ceFrill(D, i0, i1, h, t, o = {}) {
  prPart(); prNoRim(); const S = o.side || 1;
  for (let i = Math.max(1, i0); i < Math.min(D.length - 1, i1); i++) {
    const p = D[i], a = D[i - 1], b = D[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / L, ty = (b.y - a.y) / L, nx = -ty * S, ny = tx * S, ray = Math.floor((p.s + (o.flow || 0)) / 1.5) % 4 === 0, H = h * (0.75 + 0.25 * Math.sin(p.s * 0.16 - t * 5)) * (ray ? 1.25 : 0.86) * Math.min(1, p.r / 8);
    const lean = 0.5; for (let d = p.r - 1.4; d < p.r + H; d += 0.8) { const k = (d - p.r) / H, q = cePt(p.x + nx * d + tx * (d - p.r) * lean * (o.dir || 1), p.y + ny * d + ty * (d - p.r) * lean * (o.dir || 1)), lit = o.at != null && Math.abs(p.s - o.at) < 12; prDot(q, lit ? CE.lit[ray ? 3 : 2] : o.all > 0.3 && ray ? CE.lit[2] : ray ? CE.fin[k > 0.6 ? 3 : 2] : CE.fin[k > 0.55 ? 0 : 1]); }
  }
}
// ---------------------------------------------------------------- its head, side on. H where the skull joins the neck, a (rad), z size
function ceHead(H, a, p, t, o = {}) {
  const z = o.z || 1.38, at = (x, y) => ceOn(H, a, x * z, y * z), jaw = Math.max(0, p.jaw), ja = a + jaw * D2R, J = at(2, 5), jt = (x, y) => ceOn(J, ja, (x - 2) * z, (y - 5) * z), mo = clamp(p.mo, 0, 1.4), fr = p.fr;
  const L = (P, R, w) => { prPart(); for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], R, false); };
  // the fan of spines behind its jaw, the far ones first
  const fan = (n, a0, a1, len, far) => { const T = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), an = a + (180 + lerp(a0, a1, k)) * D2R, l = len * z * (0.7 + 0.45 * Math.sin(Math.PI * (0.25 + 0.6 * k))) * (0.45 + 0.55 * fr), b = at(-3, lerp(-9, 5, k)); T.push([b, cePt(b.x + Math.cos(an) * l, b.y + Math.sin(an) * l + Math.sin(t * 4 + i) * 0.8)]); }
    for (let i = 1; i < n; i++) cePoly([T[i - 1][0], T[i - 1][1], cePt((T[i - 1][1].x + T[i][1].x) / 2 * 0.86 + T[i][0].x * 0.14, (T[i - 1][1].y + T[i][1].y) / 2 * 0.86 + T[i][0].y * 0.14), T[i][1], T[i][0]], (x, y) => CE.fin[far ? 0 : hash2(Math.floor(x), Math.floor(y), 3) < 0.3 ? 0 : 1]); prPart(); for (const [b, e] of T) { prLine(b, e, CE.fin[far ? 1 : 3]); if (!far) prDot(e, CE.lit[p.ch > 0.2 || mo > 0.5 ? 3 : 2]); } };
  fan(5, 62, -22, 21, true);
  // inside its mouth, and what is lit down its throat
  if (jaw > 4) cePoly([at(0, 2), at(27, 2), cePt((at(11, 3).x + jt(11, 6).x) / 2, (at(11, 3).y + jt(11, 6).y) / 2), jt(25, 6), jt(2, 9)], (x, y) => { const d = Math.hypot(x - at(6, 5).x, y - at(6, 5).y) / z, k = mo * 1.15 - d / 34; return k > 0.12 ? ceTone(CE.lit, k * 5.5) : CE.maw[d < 12 ? 2 : d < 22 ? 1 : 0]; });
  // the lower jaw: long, hooked up at its end
  const teeth = (root, tip, w) => { prPart(); prNoRim(); const n = Math.hypot(tip.x - root.x, tip.y - root.y); for (let i = 0; i <= n; i += 0.6) { const k = i / n, q = cePt(lerp(root.x, tip.x, k), lerp(root.y, tip.y, k)); prDot(q, CE.tooth[k > 0.55 ? 2 : 1]); if (k < 0.45 && w > 1) prDot(cePt(q.x + 1, q.y), CE.tooth[1]); } };
  for (const [x, l] of [[12, 3.5], [18, 5], [24, 4], [30, 6.5]]) teeth(jt(x, 5.6), jt(x - 0.5, 5.6 - l), l > 4.6 ? 2 : 1);
  cePoly([jt(-7, 4), jt(4, 6), jt(18, 5.6), jt(30, 4.6), jt(35, 1.6), jt(36, 4.4), jt(32, 8.6), jt(18, 11), jt(6, 13), jt(-6, 13)], (x, y, l, d) => d < 1.1 && l > 0.55 ? CE.belly[4] : ceTone(CE.belly, l * 4.2 - 0.6));
  // the skull and the long muzzle
  const P = [at(-11, 8), at(-13, 0), at(-10, -8), at(-2, -12), at(7, -11.5), at(14, -7.6), at(26, -5), at(35, -5.4), at(39.5, -2), at(38, 2.2), at(33, 3), at(26, 2.2), at(14, 3.6), at(5, 5), at(-2, 10)];
  cePoly(P, (x, y, l, d) => {
    const u = ((x - H.x) * Math.cos(a) + (y - H.y) * Math.sin(a)) / z, v = (-(x - H.x) * Math.sin(a) + (y - H.y) * Math.cos(a)) / z;
    if (v > 1.2 + (14 - u) * 0.06 && u > 3) return CE.belly[l > 0.5 ? 3 : 2];                  // (its pale lip)
    if (d < 1.2 && v < -2) return CE.back[u > 12 ? 5 : 4]; if (Math.hypot(u - 2, v + 1) < 6.5 && Math.abs(Math.hypot(u - 2, v + 1) - 5.8) < 0.7) return CE.back[1];          // (the edge of its gill cover)
    const n = bzNoise(u / 3.4, v / 3, 8); return ceTone(CE.back, Math.pow(l, 1.5) * 6 + (Math.abs(n - 0.5) < 0.08 ? 1 : n < 0.28 ? -0.8 : 0));
  });
  for (const [x, l] of [[35.5, 8], [31, 4], [26.5, 5.5], [21, 3.6], [15.5, 4.6]]) teeth(at(x, 2), at(x - 1, 2 + l), l > 5 ? 2 : 1);
  // the eye, set under a hard brow
  prPart(); { const E = at(11, -5); cePoly([at(6, -8), at(16.5, -4.6), at(14, -2), at(8.5, -2.6)], (x, y) => { const d = Math.hypot(x - E.x, (y - E.y) * 1.3); return d < 1.1 ? CE.sep : CE.lit[d < 2.4 ? 5 : d < 3.6 ? 4 : 2]; }); } prPart(); prLine(at(4.5, -9.4), at(17.5, -5), CE.back[5]); prLine(at(4.5, -8.6), at(17.5, -4.2), CE.sep);
  for (let i = 0; i < 3; i++) prDot(at(17 + i * 4, -3.4 + i * 0.4), CE.lit[2]);
  fan(4, 44, -16, 15, false);
  // two long whiskers off the end of its nose
  const wk = p.wh; for (const s of [1, 0]) { prPart(); prNoRim(); const b = at(35, -2 + s * 2.4); let q = b, an = a + lerp(lerp(150, 120, s), lerp(28, -8, s), clamp(wk, 0, 1)) * D2R, l = lerp(2.6, 4.2, clamp(wk, 0, 1)); for (let i = 0; i < 17; i++) { an += (0.075 * Math.sin(t * 2.2 - i * 0.5 + s * 2) - 0.055 * (1 - wk) * (i > 3 ? 1 : 0)); const e = cePt(q.x + Math.cos(an) * l, q.y + Math.sin(an) * l); prLine(q, e, i > 14 ? CE.lit[p.ch > 0.2 || wk > 0.3 ? 4 : 2] : CE.back[s ? 3 : 5]); q = e; } }
}

// ---------------------------------------------------------------- where all of it is. p.n loops, p.lp how far they are let down, p.dr 0..1 fallen out of the sky
function ceRig(p) {
  const a = p.ha * D2R, dr = clamp(p.dr, 0, 1), CL = lerp(CE_CL - (p.gy || 0), -16, dr), H = cePt(p.hx, p.hy), sg = Math.sin(p.ph), P = [], R = k => lerp(11.5, 7.5, k);
  const e0 = H.x * 0.4 - 12 + p.sw, top = CL - lerp(30, 30, dr);
  P.push([H.x + Math.cos(a) * 2, H.y + Math.sin(a) * 2, 8.6, 0], [H.x - Math.cos(a) * 15, H.y - Math.sin(a) * 15 - 1, 10.4, 0]);
  const mid = cePt(lerp(H.x - Math.cos(a) * 15, e0, 0.62) + p.nk * 0.5, lerp(H.y, CL, 0.45)); if (H.y - CL > 34) P.push([mid.x, mid.y, 11.6, 0]); P.push([e0, CL - 12 * (1 - dr), 11.8, 0], [e0 - 11, top, 11.6, 0]);
  for (let i = 0; i < 3; i++) {
    const k = smooth(clamp(p.n - i, 0, 1)) * clamp(p.lp, 0, 1) * (1 - dr), x = e0 - 20 - i * CE_STEP, dep = ([84, 98, 72][i] + p.dp + 5 * Math.sin(p.ph + i * 2.1)) * k, sx = 5 * Math.sin(p.ph * 0.8 + i * 1.7) * k + p.sw * 0.3 * k, r = R((i + 0.5) / 3.4), far = i + 1, by = CL - 14 + dep + dr * 10;
    P.push([x, CL - 14 * (1 - dr), r, far], [x - 5 + sx, lerp(CL - 14, by, 0.62), r, far], [x - 17 + sx, by, r, far], [x - 30 + sx, lerp(CL - 14, by, 0.6), r, far], [x - 35, CL - 14 * (1 - dr), r, far], [x - 41, top, r * 0.96, far]);
  }
  const D = ceSpline(P), cut = [0, 1, 2, 3].map(g => [D.findIndex(q => q.g === g), 0]); cut.forEach((c, g) => { let j = D.length - 1; while (j > 0 && D[j].g !== g) j--; c[1] = j; });
  const n = clamp(Math.ceil(p.n - 0.02), 0, 3), tail = n > 0 ? D[cut[n][1]].s : D[cut[0][1]].s;          // (the far end of the last loop that is down)
  return { a, H, CL, D, cut, n, tail, at: f => lerp(tail, 0, clamp(f, 0, 1)), pt(f) { const s = this.at(f); let i = 0; while (i < D.length - 1 && D[i].s < s) i++; return D[i]; }, mouth: ceOn(H, a, 42, 4), bot: i => { const [b, e] = cut[i + 1]; let m = D[b]; for (let j = b; j <= e; j++) if (D[j].y > m.y) m = D[j]; return m; } };
}

// ---------------------------------------------------------------- poses. hx, hy the head; ha its angle (down is +); jaw; n loops; nk how the neck bows; fr the spines; wh the whiskers flung out; mo lit mouth; ch lit all over
const CE_BASE = { adv: 0, fl: 1, hov: 4, hx: 40, hy: -69, ha: 10, jaw: 5, n: 1, lp: 1, dp: 0, sw: 0, nk: 0, fr: 0.35, wh: 0, mo: 0, ch: 0, dr: 0, ph: 0, T: 0, bd: -1, fw: 0 };
const CE_POSES = (function () {
  const A = o => Object.assign({}, CE_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)), P = { idle: A({}) }; P.home = P.idle;
  P.hurt = A({ hx: 24, hy: -92, ha: -24, jaw: 22, nk: -12, fr: 0.9, sw: -8 }); P.guard = P.idle;
  // swimming across the sky to somebody, and back
  P.ceSwim = S({ hx: 48, hy: -92, ha: 6, jaw: 3, sw: -6, nk: -4 }); P.ceSwimB = A({ hx: 30, hy: -98, ha: -2, jaw: 3, sw: 7 });
  // Coil: it rears its head back and hauls another length of itself down
  P.ceHaulW = A({ hx: 46, hy: -62, ha: 26, jaw: 3, sw: 6, nk: 6, fr: 0.2, dp: -12 }); P.ceHaul = A({ hx: 18, hy: -112, ha: -30, jaw: 26, sw: -10, nk: -12, fr: 1, dp: 12, ch: 0.3 }); P.ceHaulF = A({ hx: 24, hy: -106, ha: -18, jaw: 14, sw: -6, nk: -8, fr: 0.9, dp: 4, ch: 0.2 });
  P.ceShakeA = A({ hx: 28, hy: -100, ha: -10, jaw: 12, sw: 9, fr: 1, dp: 5, ch: 0.35 }); P.ceShakeB = A({ hx: 22, hy: -104, ha: -20, jaw: 16, sw: -9, fr: 1, dp: -3, ch: 0.35 });
  // Bead Bite: over them, jaws open, waiting; then shut
  P.ceOver = S({ hx: 28, hy: -92, ha: 42, jaw: 30, nk: 6, fr: 0.7, sw: -2 }); P.ceOverH = S({ hx: 21, hy: -101, ha: 46, jaw: 44, nk: 10, fr: 1, sw: -4 });
  P.ceBite = S({ hx: 52, hy: -50, ha: 34, jaw: 4, nk: 0, fr: 1, sw: 4, mo: 1.2 }); P.ceBiteF = S({ hx: 55, hy: -46, ha: 40, jaw: 2, nk: 4, fr: 0.8, sw: 5, mo: 0.6 }); P.ceTear = S({ hx: 34, hy: -84, ha: -14, jaw: 16, nk: -10, fr: 0.9, sw: -5 });
  // its head goes up into the cloud and stays there
  P.ceUpW = A({ hx: 44, hy: -66, ha: 18, jaw: 3, fr: 0.1, nk: 8, sw: 4 }); P.ceGone = A({ hx: 14, hy: -196, ha: -66, jaw: 3, fr: 0, nk: -6, sw: 0 }); P.ceGoneL = A({ hx: 14, hy: -196, ha: -66, jaw: 3, fr: 0, lp: 0 }); P.ceBackW = A({ hx: 30, hy: -120, ha: 30, jaw: 6, fr: 0.3 });
  // Constrict: it watches what the rest of it is doing
  P.ceWatch = A({ hx: 46, hy: -86, ha: 16, jaw: 10, fr: 0.6, nk: 4 }); P.ceWatchB = A({ hx: 38, hy: -93, ha: 6, jaw: 16, fr: 0.8, nk: 0, sw: 4, dp: 5 }); P.ceSqz = A({ hx: 30, hy: -98, ha: -8, jaw: 24, fr: 1, nk: -8, sw: -8, dp: -14 });
  // Whisker Lash
  P.ceWhW = A({ hx: 22, hy: -104, ha: -22, jaw: 6, fr: 0.8, wh: 0.1, nk: -8, sw: -6 }); P.ceWh1 = A({ hx: 54, hy: -80, ha: 12, jaw: 10, fr: 1, wh: 1, nk: 4, sw: 5 }); P.ceWhW2 = A({ hx: 36, hy: -66, ha: 26, jaw: 6, fr: 0.8, wh: 0.35, nk: 6 }); P.ceWh2 = A({ hx: 52, hy: -94, ha: -6, jaw: 12, fr: 1, wh: 1, nk: -4, sw: 4 });
  // Discharge: rigid, every loop lit
  P.ceRigW = A({ hx: 26, hy: -84, ha: 4, jaw: 2, fr: 0.2, dp: -8, sw: 4 }); P.ceRig = A({ hx: 34, hy: -104, ha: -34, jaw: 34, fr: 1, dp: 10, ch: 0.78, nk: -10 }); P.ceRigF = A({ hx: 42, hy: -78, ha: 16, jaw: 8, fr: 0.3, dp: 0, ch: 0.1 });
  // arriving, and falling out of the sky
  P.ceHid = A({ hx: 10, hy: -206, ha: -40, jaw: 3, fr: 0, lp: 0 }); P.ceLoop = A({ hx: 10, hy: -206, ha: -40, jaw: 3, fr: 0 }); P.ceLook = A({ hx: 34, hy: -112, ha: 34, jaw: 5, fr: 0.2, nk: 6 }); P.ceCry = A({ hx: 50, hy: -86, ha: -4, jaw: 36, fr: 1, nk: -2, sw: 4, ch: 0.2 });
  P.ceFlJolt = A({ hx: 20, hy: -112, ha: -44, jaw: 40, fr: 1, nk: -14, sw: -10, dp: -16, ch: 0.6 }); P.ceFlSag = A({ hx: 40, hy: -72, ha: 30, jaw: 26, fr: 0.4, dp: 16, sw: 3 }); P.ceFlDown = A({ hx: 46, hy: -13, ha: 14, jaw: 24, fr: 0.2, dr: 1, hov: 4 }); P.ceFlLie = A({ hx: 48, hy: -10, ha: 8, jaw: 12, fr: 0, dr: 1, hov: 4 });
  return P;
})();

// a part of it drawn by itself somewhere else on the stage (a tail, a coil, the whole length round the screen). P: [x, y, r] in stage
// pixels, tail last. o: at (px along), all, flow, head {ha, jaw, ...}, box. Returns pictures to put down at (0, 0)
function cePart(q, P, t, o = {}) {
  if (o.flip) P = P.map(p => [-p[0], ...p.slice(1)]); const D = ceSpline(P), seam = 400, fl = o.flip ? -1 : 1, lx = o.x0 == null ? -60 : o.x0, rx = o.x1 == null ? 700 : o.x1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of D) { x0 = Math.min(x0, p.x - 22); x1 = Math.max(x1, p.x + 22); y0 = Math.min(y0, p.y - 22); y1 = Math.max(y1, p.y + 22); }
  if (o.head) { x0 -= 50; x1 += 50; y0 -= 50; y1 += 50; } y0 = Math.max(y0, o.y0 == null ? FIGHT_Y + CE_CL - 32 : o.y0); if (o.y1 != null) y1 = Math.min(y1, o.y1); x0 = Math.max(x0, fl > 0 ? lx : -rx); x1 = Math.min(x1, fl > 0 ? rx : -lx); if (x1 <= x0 || y1 <= y0) return D;
  const S = cePart.S = cePart.S || []; let k = cePart.k = (cePart.k || 0) + 1;
  for (let X = x0; X < x1; X += seam) {
    const st = S[k % 12] = S[k % 12] || {}; k++; prBegin(X, y0, Math.min(x1, X + seam), y1); const G = o.parts || [[0, D.length - 1]];
    for (const [a, b] of G) { const d = D.slice(a, b + 1); if (o.frill) ceFrill(D, a, b, o.frill, t, o); ceTube(d, ceSkin(o)); }
    if (o.head) ceHead(cePt(D[0].x, D[0].y), o.head.ha * D2R, o.head, t, { z: o.head.z });
    sprKeep(st, true, null, '#a8dcff'); q.save(); if (o.a != null) q.globalAlpha = o.a; sprDraw(q, st, 0, 0, { alpha: o.a == null ? 1 : o.a, flip: !!o.flip }); q.restore();
  }
  cePart.k = k; return D;
}

ART.cloudeel = {
  rest: 'idle', hz: 60, facing: 'left', poses: CE_POSES, mass: 2, floats: true, noSwing: true, hitY: 58, hitX: 50, front: 46, wide: 150, tall: 110, camTall: 250, tagUp: 30, stepSfx: 'ceSlide', face: { x: 66, y: -66, size: 44 },
  shoulder: p => ({ x: p.hx, y: p.hy }),
  hurt: (h, p) => ({ hx: p.hx - 14, hy: p.hy - 10, ha: p.ha - 24, jaw: Math.max(p.jaw, 22), sw: p.sw - 9, dp: p.dp - 10, fr: 1 }),
  // It is never still and never straight: the loops slide through the cloud, the skin with them. Every so often it leans down and
  // its whiskers feel about in front of it; later its spines stand up and a spark runs down its side.
  idle(p, t, id, ctx) {
    const T = (t + id * 1.7) % 10.5, w = castBump(T, 2, 4.6, 0.8, 0.8), f = castBump(T, 7.2, 8.4, 0.2, 0.6);
    p.hx += 5 * Math.sin(t * 0.7) + 8 * w; p.hy += 4 * Math.sin(t * 0.9 + 1) + 16 * w; p.ha += 4 * Math.sin(t * 0.7 + 0.8) + 10 * w; p.sw += 3 * Math.sin(t * 0.5); p.wh += 0.45 * w * (0.7 + 0.3 * Math.sin(t * 6)); p.jaw += 1.5 * Math.sin(t * 1.1) + 6 * f; p.fr += 0.6 * f; p.ch += 0.22 * f;
    if (ctx && ctx.aimed) { p.hy -= 6; p.hx -= 5; p.fr += 0.4; p.ha += 5; }
  },
  state(v, p, t, a) {
    const u = v.u, n = u.ceLoops || 1; p.gy = v.y + (v.lift || 0) - FIGHT_Y;          // (the cloud stays where it is, wherever it swims)
    if (a && a.actor === u && a.id === 'ceBite') p.hy = Math.max(p.hy, CE_CL - p.gy + 46);          // (and its head hangs clear of it)
    p.T = Math.floor(t * 20) / 20; p.fw = Math.floor(t * 9); p.ph = t * 0.85;
    // the loops come down, or go up, as it makes them
    if (v.ceTo == null) { v.ceTo = n; v.ceFrom = n; v.ceT0 = -9; } let to = n; if (a && a.actor === u && a.ceLoops != null) to = t >= a.ceAt ? a.ceLoops : v.ceTo; if (to !== v.ceTo) { v.ceFrom = v.ceTo; v.ceTo = to; v.ceT0 = t; }
    const k = clamp((t - v.ceT0) / 0.55, 0, 1); p.n = lerp(v.ceFrom, v.ceTo, 1 - Math.pow(1 - k, 3)) + 0.14 * Math.sin(Math.PI * k) * Math.sign(v.ceTo - v.ceFrom) * (v.ceTo < 3 ? 1 : 0);
    const c = a && a.actor === u && a.ceRun; p.bd = -1; if (c && t >= c.t0 && t <= c.L + 0.04) p.bd = clamp((t - c.t0) / (c.L - c.t0), 0, 1);
    if (u.ceHalf && !u.down) p.ch = Math.max(p.ch, 0.2 + 0.16 * (hash2(Math.floor(t * 14), 3, 7) < 0.4 ? 1 : 0));
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p || !p.T) return; const s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha, G = ceRig(p), y = v.y + (v.lift || 0);
    if (p.bd >= 0) { const q = G.pt(p.bd), up = q.y < G.CL; out.push({ x: v.x + s * q.x, y: y + Math.max(q.y, G.CL - 4), r: up ? 74 : 54, col: [120, 190, 255], a: (up ? 0.12 : 0.4) * al }); }
    if (!p.dr) { const e = ceOn(G.H, G.a, 15, -7); if (e.y > G.CL + 18) out.push({ x: v.x + s * e.x, y: y + e.y, r: 15, col: [150, 210, 255], a: 0.35 * al }); }
    if (p.ch > 0.05) for (let i = 0; i < G.n; i++) { const b = G.bot(i); out.push({ x: v.x + s * b.x, y: y + b.y - 14, r: 46, col: [110, 170, 255], a: 0.3 * p.ch * al }); }
    if (p.mo > 0.1) out.push({ x: v.x + s * G.mouth.x, y: y + G.mouth.y, r: 56, col: [150, 210, 255], a: 0.45 * p.mo * al });
  },
  draw(p, st, o = {}) {
    const G = ceRig(p), t = p.T, at = p.bd >= 0 ? G.at(p.bd) : null, base = { flow: p.fw, at, all: p.ch, ft: Math.floor(t * 12) }; prBegin(-235, Math.max(-262, CE_CL - (p.gy || 0) - 34), 110, 8);          // (nothing of it shows over the top of the cloud)
    for (let g = G.n; g >= 1; g--) { const [a, b] = G.cut[g]; ceFrill(G.D, a, b, 4 + 5 * p.fr, t, Object.assign({ side: 1, flow: p.fw }, base)); ceTube(G.D.slice(a, Math.min(G.D.length, b + 2)), ceSkin(Object.assign({ far: g > 1 }, base))); }
    const [a, b] = G.cut[0]; ceFrill(G.D, a + 6, b, 5 + 6 * p.fr, t, Object.assign({ side: 1, flow: p.fw }, base)); ceTube(G.D.slice(a, b + 2), ceSkin(base));
    if (p.bd > 0.9) p = Object.assign({}, p, { mo: Math.max(p.mo, (p.bd - 0.9) * 10) }); ceHead(G.H, G.a, p, t);
    sprKeep(st, true, o.tint, '#a8dcff');
  },
};
smoothArt(ART.cloudeel, { lag: { sw: 0.2, dp: 0.16, nk: 0.1, fr: 0.06 }, hold: { hx: 1.5, hy: 2, ha: 1.4 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.cloudeel = { slant: 8, line: '#050914', drop: '#122440', fill: ['#ffffff', '#d6f4ff', '#8ad2ff', '#3f92e6', '#1c3c86'] };
