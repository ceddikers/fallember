'use strict';
// THE EMBER SMITH: THE TOP OFF THE MOUNTAIN, from the cut on (docs/plan/87-arena-stone-fire-sky.md 2.3). Rules and times: SMI_TOP in ar-smith-moves.js. What he does up to the cut, the slabs and what's left of the
// sword: ar-smith-up.js. The place: js/fields-arena-hall.js (arhallend). Loads after ar-smith-up.js.
//
//   SMB           when: at it turns into the last place (behind the cut going by), up0 up1 the picture tips up so you see what's over you, go gone the top of the mountain, moon0 moon1 its light comes over the floor,
//                 crash it arrives at the bottom, off top he's in the air, turn turned once round against the moon, come back at you, dn0 dn1 the picture tips back
//   smbTilt(s)    how far the picture is tipped, px. All of it goes: the place, everybody, what flies about, the marks over their heads
//   smbSlid(s)    how far the top has gone, in px at the nearest pillars
//   smbLid        the cut from below, as big as the mountain, going over you
//   smbFar(s, P)  where he is between the jump and the blow
const SMB = { at: 5.955, up0: 6.0, up1: 6.66, go: 6.36, gone: 9.2, far: 1520, wide: 620, moon0: 8.44, moon1: 8.92, crash: 9.6, off: 9.47, top: 10.06, turn: 10.02, turned: 10.62, come: 10.75, dn0: 10.72, dn1: 11.24, K: 0.26 };
const smbTilt = s => SMH.up * smooth(clamp((s - SMB.up0) / (SMB.up1 - SMB.up0), 0, 1)) * (1 - smooth(clamp((s - SMB.dn0) / (SMB.dn1 - SMB.dn0), 0, 1)));
// how hot the cut still is, and where the edge of the moonlight is on its way over the floor (from the right to the left)
const smbHot = s => clamp(1.05 - (s - SMI_TOP.cut) / 4.4, 0, 1), smbLit = s => lerp(AW + 12, -112, clamp((s - SMB.moon0) / (SMB.moon1 - SMB.moon0), 0, 1));
// how high the cut is over the party's row
const smbOver = x => SMH.vy[2] - SMH.hc * 2.05 - SMH.lean * (x - SMH.vx);
const smbSlid = s => (s <= SMB.go ? 0 : SMB.far * Math.pow((s - SMB.go) / (SMB.gone - SMB.go), 1.76));
// ================================================================ the cut, from below
// how far out the mountain goes over there: r is a row of the picture, counted up from the far end
const smbEdge = r => { const v = 220 * Math.log(r); return 352 + SMB.wide + 170 * (arN(v / 120, 1, 571) - 0.5) + 60 * (arN(v / 31, 2, 572) - 0.5); };
// the colors: hot 0..11 how much of the heat is still in it, fog 0..15 how far off that row is
const SMB_LUT = {};
function smbLut(hot, fog) {
  const key = hot * 16 + fog; if (SMB_LUT[key]) return SMB_LUT[key]; const L = new Uint32Array(256), H = hexRGB, mixL = (S, v) => { const f = clamp(v, 0, 1) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)); return mixRGB(S[i], S[i + 1], f - i); }, R = ['#07060b', '#0f0c15', '#191421', '#261d2f', '#372a3e', '#4d394d', '#695061', '#8c7078', '#b89c98'].map(H), G = ['#160509', '#2c0a0a', '#4e1209', '#7a200a', '#a8380e', '#d25c1a', '#f0883a'].map(H), Q = ['#231d4c', '#4c43a0', '#8f8ae0', '#e8e6ff'].map(H), E = ['#7c1807', '#c4400c', '#f0701c', '#ffac40', '#ffd888', '#fff6dc'].map(H), h = hot / 11, f = fog / 15, F = mixRGB([20, 8, 12], [150, 42, 12], h);
  for (let i = 0; i < 256; i++) { const t = i & 15, s = (i >> 4) / 15; let c = t > 11 ? Q[t - 12] : mixRGB(mixL(R, t / 11), mixL(G, t / 11), 0.1 + 0.42 * h); if (s > 0) c = mixRGB(c, mixL(E, s * (0.3 + 0.75 * h)), Math.min(1, s * 2.4) * (0.35 + 0.65 * h)); c = mixRGB(c, F, f * 0.9); L[i] = packRGB(Math.round(c[0]), Math.round(c[1]), Math.round(c[2])); }
  return (SMB_LUT[key] = L);
}
const SMB_B = {}, SMB_COLD = ['#26364c', '#5b738e', '#a4b9ca', '#eef4f6'];
// one row: from i0 to i1, x the first spot of the cut that's in it, st how far apart two of them are
function smbRow(P, o, i0, i1, x, st, T, m, row, L) { for (let i = i0; i < i1; i++) { P[o + i] = L[T[row + ((x | 0) & m)]]; x += st; } }
function smbLid(q, D, hot, t) {
  const F = FIELDS.arhallend.parts; if (!F || !F.face) return; const M = 8, W = AW + 2 * M, H = SMH.vy[2] + M + SMH.up + 20;          // (20: it hangs lower on the left)
   let B = SMB_B.b; if (!B) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); B = SMB_B.b = { c, g, im, P: new Uint32Array(im.data.buffer), cold: SMB_COLD.map(PK) }; }
  const P = B.P, vx = SMH.vx, n = F.face.n, hl = clamp(Math.round(hot * 11), 0, 11), RED = SMB_B.red || (SMB_B.red = ['#3a0c06', '#7c1807', '#c4400c', '#f0701c', '#ffd08a'].map(PK)); P.fill(0); void t;
  for (let j = 0; j < H; j++) {
    const r = H - j - 0.5, k = r / SMH.hc, st = 1 / k, X0 = (0.5 - M - vx) * st + D, xe = smbEdge(r), i0 = Math.max(0, Math.ceil((352 - X0) / st)), iE = Math.ceil((xe - X0) / st), i1 = Math.min(W, iE), o = j * W; if (i1 <= 0) continue;
    // (the wall of the hall, over the cut: what the heat of the cut lights at its foot)
    if (i0 > 0 && i0 < W + 60 && D > 2) { const w = Math.round(9 * k + 2); for (let i = Math.max(0, i0 - w); i < Math.min(W, i0); i++) { const u = (i0 - i) / w; if (bayer(i & 7, j & 7) > 1.15 - u) continue; P[o + i] = RED[u < 0.2 ? 3 : u < 0.45 ? 2 : u < 0.7 ? 1 : 0]; } }
    if (i0 >= W || i1 <= i0) continue; const lv = st < 0.9 ? 0 : st < 1.9 ? 1 : st < 4 ? 2 : 3, sc = 2 / (1 << lv), m = (n >> lv) - 1, row = ((Math.floor(220 * Math.log(r)) >> lv) & m) * (n >> lv), fog = clamp(Math.round(15 * Math.exp(-r / 17)), 0, 15); smbRow(P, o, i0, i1, (X0 + i0 * st + 4096) * sc, st * sc, F.face.T[lv], m, row, smbLut(hl, fog));
    if (i0 > 0 && D > 2) { P[o + i0] = RED[4]; if (k > 0.7) P[o + Math.min(W - 1, i0 + 1)] = RED[3]; }
    // the outside of it: broken, and the moon's on that
    { const w = Math.max(3, Math.round((15 + 13 * arN(j / 5, 1, 573)) * k * 0.8)); if (iE < W + w) for (let i = Math.max(i0, iE - w); i < i1; i++) { const u = (iE - i) / w, v = 3.4 * (1 - u) - 0.4 + 1.5 * (arN(i / 4, j / 3, 574) - 0.5) + (bayer(i & 7, j & 7) - 0.5) * 0.8; P[o + i] = v < 0 ? RED[0] : B.cold[clamp(Math.floor(v), 0, 3)]; } }
  }
  B.g.putImageData(B.im, 0, 0); q.imageSmoothingEnabled = false; const y0 = -M - SMH.up - 20; let a = 0; const at = i => Math.round(SMH.lean * (i - M - vx)); for (let i = 1; i <= W; i++) if (i === W || at(i) !== at(a)) { q.drawImage(B.c, a, 0, i - a, H, a - M, y0 - at(a), i - a, H); a = i; }
}
// the hall that stood on it: the dark in there first, then every pair of pillars with its arch
function smbVault(q, D) {
  const F = FIELDS.arhallend.parts, vx = SMH.vx, vy = SMH.vy[2], X = 352 - D, y0 = -10 - SMH.up; if (X < -352) return; const ray = k => [vx + X * k, vy - SMH.hc * k - SMH.lean * X * k]; q.fillStyle = '#070508'; q.beginPath(); q.moveTo(vx, vy + 1); const [ax, ay] = ray(3.6); q.lineTo(ax, ay); if (ax > AW + 10) q.lineTo(AW + 10, y0); q.lineTo(-10, y0); q.lineTo(-10, vy); q.closePath(); q.fill();
  for (const L of F.vault) { const x = Math.round(L.x - D * L.k), y = Math.round(L.y + SMH.lean * D * L.k); if (x + L.c.width > -10 && x < AW + 10) q.drawImage(L.c, x, y); }
}
// the line where he went through it, on everything that's still standing. d how long ago
function smbLine(q, d) {
  if (d > 4.2) return; for (let x = -8; x < AW + 8; x++) { const y = Math.ceil(SMH.top(x)), n = arN(x / 7, 3, 241), hot = 1.25 - d / 3.1 - 0.4 * n; if (hot < 0.05) continue; q.fillStyle = hot > 0.78 ? '#fff6da' : hot > 0.5 ? '#ffc070' : hot > 0.25 ? '#f2701c' : '#ac300a'; q.fillRect(x, y, 1, d < 0.2 ? 3 : 2); if (hot > 0.3) { q.fillStyle = hot > 0.7 ? '#f2701c' : '#8a2408'; q.fillRect(x, y + 2, 1, 1 + Math.round(2 * n * hot)); } }
}
// ================================================================ the last place, live
// the top arrives at the bottom of the mountain, and you see the dust of that come up behind the wall
function smbDust(q, s) {
  const d = s - SMB.crash, L = FIELDS.arhallend.parts.puff; if (d < 0.05 || d > 5.6 || !L) return; q.save(); for (let i = 0; i < 15; i++) {
    const h = k => hash2(i, k, 581), e = d - 0.08 - 0.8 * h(1); if (e < 0) continue; const u = ((i * 7) % 15) / 14, g = 1 - Math.exp(-e * 1.9), z = (0.62 + 0.5 * h(2)) * (0.3 + 0.7 * g) * (1.1 - 0.4 * u), a = Math.ceil(clamp((4.6 - e) / 1.7, 0, 1) * 6) / 6, c = L[i % L.length], w = Math.round(c.width * z), H = Math.round(c.height * z), x = lerp(-6, 226, u) + 7 * e, y = lerp(66, 116, u) + 26 - (96 - 48 * u) * (0.55 + 0.6 * h(3)) * g; if (a <= 0) continue;
    q.globalAlpha = a; q.drawImage(c, Math.round(x - w / 2), Math.round(y - H * 0.4), w, H);
  } q.restore();
}
function smiEndBack(q, v, S, t) {
  const F = FIELDS.arhallend, P = F.parts, top = S.sm && S.sm.id === 'top', s = top ? S.s : 99; q.imageSmoothingEnabled = false;
  if (top) {
    // the sky, the hall that stood on the cut, the cut itself, and the half of it that stays where it is
    const D = smbSlid(s), e = smbLit(s), m = smooth(clamp((s - SMB.moon0) / (SMB.moon1 - SMB.moon0), 0, 1)), h = smbHot(s), W = AW + 16, H = AH + 16; q.drawImage(P.sky.c, -8, P.sky.y); smbDust(q, s); if (s < SMB.gone + 0.3) { smbVault(q, D); smbLid(q, D, h, t); }
    if (s < SMB.at + 0.8) { const d = s - SMI_TOP.cut; q.save(); q.translate(0, 330 * d * d); smiHooks(q, t, 1); q.restore(); }          // (what hung from the roof is cut off too)
    if (e > -104) q.drawImage(P.dim, -8, -8); if (e <= -104) q.drawImage(P.low, -8, -8); else if (e < AW + 8) { for (let i = 0; i < 24; i++) { const x = Math.round(e) + i * 4; if (x < -8 || x >= AW + 8) continue; q.globalAlpha = (i + 0.5) / 24; q.drawImage(P.low, x + 8, 0, 4, H, x, -8, 4, H); } q.globalAlpha = 1; const x = Math.max(-8, Math.round(e) + 96); if (x < AW + 8) q.drawImage(P.low, x + 8, 0, W - x - 8, H, x, -8, W - x - 8, H); }
    smbLine(q, s - SMI_TOP.cut);
    // light: first there's only the heat of the cut over you, then there's the moon
    const A = [0.98, 0.86, 0.76], op = smooth(clamp(D / 500, 0, 1)); Light.amb = F.amb.map((c, i) => lerp(A[i], c, m)); Light.sunCol = F.sunCol.map(c => c * m); Light.extra = (F.lights || []).map(l => Object.assign({}, l, { a: l.a * m })); if (m < 1 && h * op > 0.02) Light.extra.push({ x: 322, y: 120, r: 340, ry: 0.7, col: [255, 140, 70], a: 0.3 * h * op * (1 - m) });
  } else smiLightTo(F, 0);
  // dust, coming down through the light
  if (s > SMB.moon1) for (let i = 0; i < 26; i++) { const h = k => hash2(i, k, 247), T0 = 7 + 6 * h(1), k = ((t + h(2) * T0) % T0) / T0, x = 60 + 520 * h(3) + 16 * Math.sin(t * 0.4 + i), y = 40 + 220 * k; if (hash2(i, Math.floor(t * 3), 8) > 0.72) continue; q.fillStyle = h(4) > 0.6 ? '#8fb0d0' : '#4a6284'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  smiRent(q, v, S, t); smiPieces(q, v, S, t, false);
}
// ================================================================ the picture, tipped up
let SMB_T = 0, SMB_E = -112;          // (as it is in the picture that's being drawn: how far, and where the edge of the moonlight is)
if (typeof Lens !== 'undefined' && typeof View !== 'undefined' && typeof Light !== 'undefined') {
  const b0 = Lens.begin; Lens.begin = function () { const g = b0.apply(this, arguments), on = Stage.field === 'arhallend' && View.F, v = on ? smiV() : null, a = v ? smiAct(v) : null, s = a && a.sf.sm.id === 'top' ? arS(v, a, View.F.t) : null; SMB_T = s == null ? 0 : Math.round(smbTilt(s)); SMB_E = s == null ? -112 : smbLit(s); if (SMB_T) g.setTransform(APX, 0, 0, APX, LPAD, LPAD + SMB_T * APX); return g; };
  const c0 = Lens.chunky; Lens.chunky = function (fn, op, al) { return c0.call(this, SMB_T ? q => { q.translate(0, SMB_T); fn(q); } : fn, op, al); };
  const l0 = Light.apply; Light.apply = function () { if (!SMB_T) return l0.apply(this, arguments); const L = this.list; this.list = L.map(l => Object.assign({}, l, { y: l.y + SMB_T })); const r = l0.apply(this, arguments); this.list = L; return r; };
  const u0 = View.toUI; View.toUI = function () { const r = u0.apply(this, arguments); if (SMB_T) r.y += Math.round(SMB_T * (this.camNow ? this.camNow.z : 1)); return r; };
  // the moon's behind everybody: an edge of light on both sides. Before that there's only what glows up there
  const a0 = Light.at; Light.at = function (x) { const r = a0.apply(this, arguments); if (Stage.field !== 'arhallend') return r; const m = clamp((x - SMB_E) / 96, 0, 1); r.shade = lerp(0.4, 0.3, m); r.rimL = lerp(0.18, x > 322 ? 0.5 : 0.34, m); r.rimR = lerp(0.18, x > 322 ? 0.34 : 0.55, m); r.sh = lerp(0.2, 0.4, m); return r; };
}
// ================================================================ up, once round, and down
const smbTurn = s => { const k = clamp((s - SMB.turn) / (SMB.turned - SMB.turn), 0, 1); return k * k * (3 - 2 * k); };
// x y where the middle of him is, k how big, a how far he's turned (the way the sword comes down), px py his middle in his own numbers, ink how black he is against the moon
function smbFar(s, P) {
  const vx = SMH.vx, vy = SMH.vy[2], K = SMB.K, my = SMH.moon.y - 1, px = P.x + 4, py = P.y - (P.z + 62) * LMN_KY; let x, y, k; if (s < SMB.come) { const u = 1 - Math.pow(1 - clamp((s - SMB.off) / (SMB.top - SMB.off), 0, 1), 1.7), d = lerp(1, 1 / K, u); k = 1 / d; x = vx + (px - vx) * (1 - u) * k; y = vy + (lerp(py - vy, (my - vy) / K, u) - 230 * u * (1 - u)) * k - 3 * Math.sin(Math.PI * clamp((s - SMB.top) / (SMB.come - SMB.top), 0, 1)); }
  else { const u = clamp((s - SMB.come) / (SMI_TOP.T[4] - 0.16 - SMB.come), 0, 1); k = 1 / (1 + (1 / K - 1) * (1 - Math.pow(u, 1.7))); const j = (k - K) / (1 - K); x = lerp(vx, px, j); y = lerp(my, py, j) + 14 * Math.sin(Math.PI * j) * (1 - j); }
  return { x, y, k, a: -2 * Math.PI * smbTurn(s), px, py, ink: clamp((0.62 - k) / 0.26, 0, 1) };
}
// what the sword leaves in the air when it goes round: one ring of white fire, round the moon. Every bit of it is as old as it is since the sword was there
const SMB_RG = {}, SMB_RR = ['#3a0c06', '#8a2408', '#dc5412', '#ff9a34', '#ffd878', '#fff2c4', '#ffffff'];
function smbRing(q, s) {
  if (s < SMB.turn || s > SMB.turned + 0.95) return; const N = 512, R1 = 116, R0 = 46; let G = SMB_RG.g;
  if (!G) { const c = document.createElement('canvas'), W = R1 * 2, X = [], T = new Float32Array(N); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - R1, dy = y + 0.5 - R1, r = Math.hypot(dx, dy); if (r < R0 || r >= R1) continue; const f = (((-83.6 * D2R - Math.atan2(dy, dx)) / (2 * Math.PI)) % 1 + 1) % 1; X.push(y * W + x, Math.min(N - 1, Math.floor(f * N)), Math.round(r * 16), Math.round(255 * (0.62 * arN(r / 3.1 + 40, f * 9, 591) + 0.38 * arN(r / 1.4, f * 26, 595)))); }          // (streaks that run round with the sword)
    for (let i = 0, k = 0; i < N; i++) { while (k < 1 && k * k * (3 - 2 * k) < (i + 0.5) / N) k += 0.001; T[i] = SMB.turn + k * (SMB.turned - SMB.turn); } G = SMB_RG.g = { c, g, im, P: new Uint32Array(im.data.buffer), X: Int32Array.from(X), T, a: new Float32Array(N), b: new Float32Array(N), h: new Float32Array(N), C: SMB_RR.map(PK) }; }
  // how far in and out it reaches all the way round, licking after the sword
  for (let i = 0; i < N; i++) { const d = s - G.T[i]; if (d < 0) { G.h[i] = -1; continue; } const u = smooth(clamp(d / 0.26, 0, 1)), n = arN(i / 15 + s * 7, s * 3, 592), m = arN(i / 6 + s * 11, s * 4, 593), z = arN(i / 23 + s * 3, s * 2, 594), go = smooth(clamp((d - 0.3 - 0.3 * z) / 0.5, 0, 1)), out = 98 + 9 * d + (1 + 15 * u) * (n * 0.65 + m * 0.35 - 0.25), inn = lerp(50, 80, u) + 9 * d + 7 * (m - 0.5) * u, c = lerp(inn, out, 0.6); G.a[i] = lerp(inn, c, go); G.b[i] = lerp(out, c, go); G.h[i] = go >= 0.97 ? -1 : 1.0 - d * 0.9; }
  const P = G.P, X = G.X, C = G.C, n = X.length; P.fill(0); for (let i = 0; i < n; i += 4) { const b = X[i + 1], h = G.h[b]; if (h < 0) continue; const r = X[i + 2] / 16, a = G.a[b], z = G.b[b]; if (r < a || r > z) continue; const e = (r - a) / (z - a + 0.01), v = 0.94 * h + 0.06 - 2.1 * (e - 0.56) * (e - 0.56) + (X[i + 3] - 128) / 300; P[X[i]] = C[v < 0.16 ? 0 : v > 1 ? 6 : (v * 6) | 0]; }
  G.g.putImageData(G.im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(G.c, SMH.moon.x - R1, SMH.moon.y - 1 - R1);
}
if (typeof View !== 'undefined') { const rs2 = View.reset; View.reset = function () { const r = rs2.apply(this, arguments), u = this.F && smiOf(this.F); if (u) { const v = this.of(u); sfkProp(v, '!smiR', () => 199, (q, t) => { const S = smiNow(v, t); if (S.sm && S.sm.id === 'top' && S.n === 2) smbRing(q, S.s); }); } return r; }; }
