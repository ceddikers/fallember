'use strict';
// THE SIREN (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects and sounds. Names of its own start with srn.
//
// Everything here is one of two things: a line out of her hand, or a piece of the sea that's standing up.
//   srnArc, srnLines   the lines. While they keep coming, the block's held. When she stops they come apart where they are (srnShed)
//   SRN_PIC, srnWork   the paintings: columns, their tops and feet, the foam on them, the ships, the lit side of the boat. Painted once, a few at a time as the fight starts, never in a move
//   srnCol, srnBar     a column, and how high it's standing: like the bars of a sound, up at once and down slowly
//   srnSlab, srnLand   a piece of it coming down, and what that does to the deck
//   srnHigh            HIGH WATER: the whole picture
const SRN_S5 = ['#0c3c48', '#1c6470', '#48a496', '#a4e0c8', '#eafff2'], SRN_L5 = ['#0c4450', '#3c9c94', '#98e8cc', '#f0fff4', '#ffffff'], SRN_V5 = ['#1c3868', '#4470b4', '#94bcf0', '#e4f0ff', '#ffffff'], SRN_F5 = ['#1c6c74', '#5cb8a4', '#b8f0d4', '#f4fff0', '#ffffff'], SRN_D5 = ['#083038', '#1c6c74', '#4ca898', '#a8e4cc', '#f0fff4'];
const SRN_COLD = ['#02060e', '#04142a', '#083048', '#105868', '#28908c', '#70d0b4', '#d0fce0', '#ffffff'], SRN_WARM = ['#040612', '#0c1430', '#1c2c4c', '#2c5468', '#5c8c88', '#b8b890', '#fcdca8', '#fff4dc'];
const srnCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced', srnMod = (a, b) => ((a % b) + b) % b, srnSpn = L => L / (typeof fightPace === 'function' ? fightPace() : 1), srnCv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const srnR = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };

// ================================================================ the paintings
const SRN_PIC = { q: null, tex: {}, ship: [], n: 0 }, SRN_PH = 240, SRN_WD = [[8, 10, 13], [15, 18, 22], [25, 30, 36], [42, 52, 64]], SRN_DK = [1.5, 0.6, 0, -0.35];
// one pixel of water that's standing up. e: how far across the column (0 to 1), st and fine: two sorts of noise, dark: how far back it is
const srnWater = (e, st, fine, dark) => 0.6 + 1.5 * st + 1.1 * (fine - 0.5) + 3 * Math.exp(-Math.pow((e - 0.76) / 0.13, 2)) * (0.6 + 0.6 * st) + 1.1 * Math.exp(-Math.pow((e - 0.14) / 0.1, 2)) - dark - (e < 0.06 || e > 0.95 ? 1.2 : 0);
function srnPaintTex(r, k, warm) {
  const w = SRN_WD[r][k], dark = SRN_DK[r], P = SRN_PH, sd = 401 + r * 10 + k * 3 + (warm ? 5 : 0), T = (warm ? SRN_WARM : SRN_COLD).map(PK), K = { w }, col = (v, x, y) => T[clamp(Math.floor(v + bayer(x, y) * 0.98), 0, 7)] >>> 0, N = (e, y) => { const f = z => flbNoise(e * 3 + sd * 7, z / 33 + sd, sd + 1), z = y - (P - 56); return z <= 0 ? f(y) : lerp(f(y), f(y - P), smooth(z / 56)); };
  const seg = [], F = (x, y) => { let s = seg[x]; if (!s) { const m = Math.max(5, Math.round(P / (13 + 16 * hash2(x, 1, sd + 4)))); s = seg[x] = [P / m, P * hash2(x, 3, sd), m]; } return hash2(x, Math.floor(srnMod(y + s[1], P) / s[0]) % s[2], sd); };
  const put = (W, H, f, keep) => { const [c, g] = srnCv(W, H), I = g.createImageData(W, H), D = new Uint32Array(I.data.buffer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = f(x, y) >>> 0; g.putImageData(I, 0, 0); if (keep) K.px = D; return c; };
  const one = put(w, P, (x, y) => col(srnWater((x + 0.5) / w, N((x + 0.5) / w, y), F(x, y), dark), x, y), true), [c, g] = srnCv(w, P * 2); g.drawImage(one, 0, 0); g.drawImage(one, 0, P); K.tex = c;
  K.cap = put(w, 34, (x, y) => { const e = (x + 0.5) / w, d = 5.4 * Math.pow(Math.abs(e * 2 - 1), 2.4) * (w / 14); if (y < d || (y > 22 && bayer(x, y) < (y - 22) / 12)) return 0; return col(srnWater(e, N(e, y + 30), F(x, y + 30), dark) + 3.6 * Math.exp(-(y - d * 0.5) / 10) * (dark > 1 ? 0.8 : 1), x, y); });
  K.foot = put(w + 8, 30, (x, y) => { const e = (x - 4 + 0.5) / w; if (e < 0 || e > 1) return y > 25 && hash2(x, y, sd) > 0.55 ? T[hash2(x, y, sd + 1) > 0.6 ? 5 : 4] : 0; if (y < 8 && bayer(x, y) > (y + 1) / 9) return 0; if (y > 26 + 2.4 * Math.sin(e * Math.PI)) return 0; const v = srnWater(e, N(e, y + 90), F(x, y + 90), dark) + 1.7 * Math.exp(-(27 - y) / 12) + (y > 24 && hash2(x >> 1, y, sd) > 0.5 ? 2.2 : 0); return col(v, x, y); });
  K.top = [0, 1, 2].map(f => {
    const W = Math.ceil(w * 1.2) + 10, [cc, gg] = srnCv(W, 64), T = r === 0 ? ['#08303c', '#10505c', '#24746f', '#489c8c', '#74bca4', '#a0d8bc'] : r === 1 ? ['#0a3844', '#1c6470', '#3c9088', '#6cbca4', '#a4e0c4', '#dcf8e4'] : ['#0a3c48', '#1c6c74', '#409c90', '#7cccb0', '#bcf0d4', '#f0fff4'], hh = r === 2 ? 13 : r ? 9 : 5, n1 = (x, k) => flbNoise(x / 5.4 + f * 9, k, sd + 71), n2 = (x, k) => hash2(x, k + f * 7, sd + 72), b = 32;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W * 2 - 1, au = Math.abs(u), up = hh * Math.pow(Math.max(0, 1 - Math.pow(au, 2.6)), 0.7) * (0.1 + 1.25 * n1(x, 1)) * (n2(x >> 1, 2) > 0.8 ? 1.6 : 1), lip = au > 0.72 ? 1 : 0, dn = (2 + (r === 2 ? 9 : 6) * n1(x + 40, 3) * (0.5 + 0.8 * au)) * (n2(x >> 1, 4) > 0.7 ? 1.7 : 1) * (1 - 0.45 * lip), y0 = Math.round(b - up + 3 * au * au), y1 = Math.round(b + dn);
      for (let y = y0; y <= y1; y++) { const d = y - y0, e = y1 - y; if ((y > b - 1 && n2(x, 100 + y) < 0.2 * (y - b) / 4) || (d > 1 && n1(x * 2.1 + 5, y / 2.2 + 20) < 0.3)) continue; const v = 5.3 - 0.62 * d * (hh > 10 ? 0.8 : 1.2) + 3 * (n1(x * 2.3 + 11, y / 3.2) - 0.5) - (e < 2 ? 0.8 : 0) - (u > 0.1 ? 0 : 0.6); gg.fillStyle = T[clamp(Math.floor(v + bayer(x, y) * 0.9), 0, 5)]; gg.fillRect(x, y, 1, 1); }
    }
    // what's torn off it
    for (let i = 0; i < (r === 2 ? 15 : r ? 10 : 5); i++) { const X = W / 2 + (n2(i, 6) - 0.5) * W * 0.96 - 3, Y = b - hh * (0.9 + 1.1 * n2(i, 7)); gg.fillStyle = n2(i, 8) > 0.5 ? T[5] : T[3]; gg.fillRect(Math.round(X), Math.round(Y), n2(i, 9) > 0.7 ? 2 : 1, n2(i, 5) > 0.7 ? 2 : 1); }
    return cc; });
  // (the widest ones are for when it all comes down: what's in front of a piece of it, torn, hanging, and what's left at the top end of it)
  if (r === 3) K.tail = put(w, 90, (x, y) => { const e = (x + 0.5) / w, n = 0.55 * flbNoise(x / 4.6, 3, sd + 11) + 0.45 * hash2(x, 8, sd + 12), d = y - 74 * (1 - n) * (0.55 + 0.6 * Math.abs(e * 2 - 1)); if (d < 0 || (d < 34 && hash2(x >> 1, Math.floor((y + 9 * hash2(x >> 1, 2, sd)) / 9), sd + 14) > 0.18 + d / 34)) return 0; return col(srnWater(e, N(e, y + 30), F(x, y + 30), dark) + 2.6 * Math.exp(-d / 6), x, y); });
  if (r === 3) K.front = [0, 1, 2].map(f => {
    const W = w + 28, H = 100, [cc, gg] = srnCv(W, H), I = gg.createImageData(W, H), D = new Uint32Array(I.data.buffer), C = ['#0c4450', '#1c6c74', '#409c90', '#70c0a8', '#a8e0c4', '#e0f8e8'].map(q => PK(q) >>> 0), n = (x, y, k) => flbNoise(x / 6 + f * 11, y, sd + k);
    for (let x = 0; x < W; x++) { const u = (x + 0.5 - W / 2) / (w / 2), au = Math.abs(u), side = au > 0.94, yb = 90 - 15 * Math.pow(Math.min(1.3, au), 2.6) - 12 * n(x, 2, 61) + (hash2(x >> 1, f, sd + 62) > 0.8 ? 5 : 0); for (let y = 0; y < Math.min(H, yb); y++) { const d = yb - y, S = flbNoise(x / 1.9 + f * 5, (y + 7 * hash2(x >> 1, 4, sd)) / 21, sd + 63), al = side ? clamp((au - 0.94) / 0.4, 0, 1) : 0; if (side ? S < 0.42 + 0.5 * al + d / 210 || d < 5 + 22 * al : S < 0.12 + 0.72 * smooth(clamp((d - 12) / 70, 0, 1))) continue; const v = 4.9 - d / (side ? 20 : 9) + 3.6 * (S - 0.5) + (d < 3 ? 1 : 0) - (side ? 0.8 : 0); D[y * W + x] = C[clamp(Math.floor(v + bayer(x, y) * 0.9), 0, 5)]; } }
    gg.putImageData(I, 0, 0); for (let i = 0; i < 16; i++) { const h = k => hash2(i, k, sd + 64 + f); gg.fillStyle = h(3) > 0.5 ? '#f4fff4' : '#7cccb0'; gg.fillRect(Math.round(h(1) * W), Math.round(66 + 30 * h(2)), 1, h(4) > 0.6 ? 3 : 1); } return cc; });
  SRN_PIC.tex[r + '' + k + (warm ? 'w' : '')] = K;
}
// a ship seen from the side, as on the card. s how big (1: 90 long, 95 tall). Drawn in the middle of its canvas, its water line at y 0
function srnShip(g, x, y, s, o = {}) {
  const SL = o.sail || ['#060919', '#0a1026', '#101838', '#1c284c'], HL = o.hull || ['#04060f', '#070a1a', '#0c1126', '#161d38'], E = o.rim || '#2c3868', P = (u, v) => [x - u * s, y + v * s], ln = (a, b, c, w = 1) => { const [x0, y0] = P(...a), [x1, y1] = P(...b), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), w, w); }, M = [[-24, 62], [2, 88], [26, 72]];
  const poly = (L, f) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let Y = Math.floor(y0); Y <= y1; Y++) { const X = []; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > Y + 0.5) !== (L[j][1] > Y + 0.5)) X.push((L[j][0] - L[i][0]) * (Y + 0.5 - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let q = Math.round(X[i]); q < Math.max(Math.round(X[i]) + 1, Math.round(X[i + 1])); q++) { const c = f(q, Y, (q - x0) / (x1 - x0 || 1), (Y - y0) / (y1 - y0 || 1)); if (c) { g.fillStyle = c; g.fillRect(q, Y, 1, 1); } } } };
  for (const [m, H] of M) for (const e of [-40, 44]) ln([m, -H * 0.96], [lerp(m, e, 0.55), -13], HL[1]); ln([26, -70], [63, -27], HL[1]); ln([26, -48], [58, -25], HL[1]);
  for (const [m, H] of M) { ln([m, -11], [m - 1, -H], HL[2], Math.max(1, Math.round(1.6 * s))); for (let i = 2; i >= 0; i--) { const v0 = -H * (0.95 - i * 0.29), v1 = -H * (0.69 - i * 0.27), w = 9 + 5 * i; poly(a5Sp([[...P(m - w * 0.82, v0), 1], [...P(m + w * 0.82, v0), 1], P(m + w + 3.4, lerp(v0, v1, 0.55)), [...P(m + w * 0.98, v1), 1], [...P(m, v1 - 2.4), 0], [...P(m - w * 0.9, v1), 1], P(m - w + 2.6, lerp(v0, v1, 0.55))], 6).map(q => [q.x, q.y]), (X, Y, u, v) => { const z = 1 - u, sm = Math.abs(((u * w * 2 * s) % (5 * s)) - 0.5) < 0.6, n = hash2(X >> 1, Y >> 2, m + 60 + i); if (o.up) return o.up[clamp(Math.floor(0.7 + 1.2 * z + 0.9 * Math.sin(v * 2.6) + 2.1 * v * v + (2 - i) * -0.28 + 0.5 + (n - 0.5) * 1.1 - (v < 0.08 ? 1.2 : 0) - (sm ? 0.8 : 0)), 0, o.up.length - 1)]; return SL[clamp(Math.floor(0.5 + 2.1 * z + 1.1 * Math.sin(v * 2.6) + (n - 0.5) * 0.9 - (v < 0.08 ? 1.4 : 0) - (sm ? 0.8 : 0)), 0, 3)]; }); ln([m - w * 0.86, v0], [m + w * 0.86, v0], E); } }
  poly([[-44, -15], [-30, -11], [10, -10], [34, -13], [47, -18], [43, -6], [36, 1], [-34, 1], [-41, -5]].map(q => P(...q)), (X, Y, u, v) => (o.up && v > 0.8 && hash2(X >> 1, Y, 6) > 0.3 ? (v > 0.93 ? '#58b8a4' : '#1c6470') : HL[clamp(Math.floor(2.7 - 2.6 * v + (hash2(X >> 3, Y, 5) - 0.5) * 1.2 + (Math.round(v * 9) % 3 ? 0 : 0.7)), 0, 3)])); ln([-43, -15], [-30, -11.5], E); ln([-30, -11.5], [34, -13.5], E); ln([34, -13.5], [47, -18.5], E); ln([44, -17], [64, -27], HL[2], Math.max(1, Math.round(s)));
  for (const [u, v] of [[-42, -17], [-14, -14], [16, -13], [44, -20], [-30, -6], [-6, -5], [18, -5.5]]) { const [X, Y] = P(u, v), z = s > 0.8 ? 3 : 2; srnR(g, X, Y - 1, z, z, '#ffc468'); srnR(g, X, Y - 1, 1, 1, '#fff0c0'); }
}
// the sea while she's doing it: teal, and round her broken rings of light that go out and out. Which ring a bit of it's on is worked out once (ph), so that they move costs next to nothing
const SRN_SEA = { W: 328, H: 218, y0: 150, cx: 500, cy: 289, at: 0 };
function srnSeaRow(j) {
  const S = SRN_SEA, y = S.y0 + j, W = S.W; if (!S.ph) { const N = W * S.H; S.ph = new Uint8Array(N); S.rr = new Uint16Array(N); S.a = new Uint32Array(N); S.b = new Uint32Array(N); S.d = new Uint8Array(N); [S.c, S.g] = srnCv(W, S.H); S.im = S.g.createImageData(W, S.H); S.P = new Uint32Array(S.im.data.buffer); }
  const T = SRN_COLD.map(PK), w5 = SRN_WARM.map(PK), hz = clamp((y - S.y0) / 34, 0, 1);
  for (let i = 0; i < W; i++) {
    const x = i * 2 - 8, k = j * W + i, dx = x - S.cx, dy = (y - S.cy) * 3.4, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = flbNoise(x / 35, y / 4.8, 441), v = (0.7 + 1.6 * n + 2.4 * Math.exp(-r / 96)) * (0.72 + 0.28 * hz), sun = clamp(1 - Math.abs(x - 604) / (60 + 90 * (y - 150) / 200), 0, 1) * (1 - 0.6 * hz), c = z => (sun > 0.18 + 0.5 * hash2(i, j, 3) ? w5 : T)[clamp(Math.floor(z + bayer(i, y) * 0.98), 0, 7)] >>> 0;
    S.ph[k] = srnMod((r / 8.3 + 0.5 * Math.sin(a * 5)) / TAU, 1) * 256; S.rr[k] = y > 200 && x < FLEET.edge(y) + 7 ? 65535 : r; /* (not on the boat) */ S.a[k] = c(v + sun * 1.6); S.b[k] = flbNoise(a * 6 + 9, r / 48, 442) > 0.36 ? c(v + sun * 1.6 + (2.8 * Math.exp(-r / 368) + 0.4) * (0.4 + 0.6 * hz)) : S.a[k]; S.d[k] = 255 * hash2(i, j, 447);
  }
}
const SRN_ONR = (() => { const L = new Uint8Array(256); for (let i = 0; i < 256; i++) L[i] = Math.cos(i / 256 * TAU) > 0.72 ? 1 : 0; return L; })();
// R: how far out from her it has got. sh: how far the rings have moved. gone: how much of it has come apart again. flat: no rings
function srnSea(g, R, sh, gone = 0, flat = 0) {
  const S = SRN_SEA; if (!S.ph || S.at < S.H) return; const { ph, rr, a, b, d, P } = S, N = P.length, s = (srnMod(sh, 1) * 256) | 0, z = gone * 262, fl = flat * 255; for (let i = 0; i < N; i++) P[i] = rr[i] > R || d[i] < z ? 0 : SRN_ONR[(ph[i] - s) & 255] && d[i] >= fl ? b[i] : a[i];
  S.g.putImageData(S.im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(S.c, -8, S.y0, S.W * 2, S.H);
}
// their own boat, with that light on it
function srnLitBoat() { const B = typeof FIELDS !== 'undefined' && FIELDS[Stage.field] && FIELDS[Stage.field].boat; if (!B || SRN_PIC.boat === B) return; const [c, g] = srnCv(B.width, B.height), M = Stage.M; g.drawImage(B, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#74a8b8'; g.fillRect(0, 0, B.width, SRN_DKY + M); g.globalCompositeOperation = 'destination-in'; g.drawImage(B, 0, 0); g.globalCompositeOperation = 'source-atop'; const G = g.createLinearGradient(0, 130, 0, 330); G.addColorStop(0, 'rgba(40,190,176,0.16)'); G.addColorStop(0.3, 'rgba(24,120,124,0.12)'); G.addColorStop(0.42, 'rgba(24,120,124,0)'); G.addColorStop(1, 'rgba(24,120,124,0)'); g.fillStyle = G; g.fillRect(0, 0, B.width, B.height); g.globalCompositeOperation = 'source-over'; SRN_PIC.lit = c; SRN_PIC.boat = B; }
function srnQueue() {
  const Q = [() => srnNz(0, 0)]; for (const r of [2, 1, 0, 3]) for (let k = 0; k < 3; k++) for (const w of r === 3 ? [0] : [0, 1]) Q.push(() => srnPaintTex(r, k, !!w)); for (let j = 0; j < SRN_SEA.H; j += 9) Q.push(() => { for (let i = j; i < Math.min(SRN_SEA.H, j + 9); i++) srnSeaRow(i); SRN_SEA.at = Math.max(SRN_SEA.at, Math.min(SRN_SEA.H, j + 9)); });
  [0.36, 0.66, 1].forEach((s, i) => Q.push(() => { const W = Math.ceil(150 * s) + 8, H = Math.ceil(110 * s) + 8, [c, g] = srnCv(W, H); srnShip(g, W / 2, H - 6, s, i ? { rim: '#4c6890', hull: ['#04060f', '#0a1024', '#141c3a', '#243058'], up: ['#0a1232', '#16224c', '#26406c', '#3c6c88', '#64a8a0', '#a8dcc0'] } : { rim: '#3c5480', up: ['#0c1636', '#1c3058', '#2c5474', '#4c9090'] }); SRN_PIC.ship[i] = { c, x: W / 2, y: H - 6 }; })); return Q;
}
// broken water, for wherever it's running over boards: 256 by 64, and it goes round
const SRN_NZ = { n: null }, srnNz = (x, y) => { let N = SRN_NZ.n; if (!N) { N = SRN_NZ.n = new Float32Array(256 * 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) { const f = (a, b) => 0.62 * flbNoise(a / 21, b / 3.1, 471) + 0.38 * flbNoise(a / 7, b / 1.6, 472), u = smooth(clamp((i - 208) / 48, 0, 1)), v = smooth(clamp((j - 52) / 12, 0, 1)); N[j * 256 + i] = lerp(lerp(f(i, j), f(i - 256, j), u), lerp(f(i, j - 64), f(i - 256, j - 64), u), v); } } return N[((y | 0) & 63) * 256 + ((x | 0) & 255)]; };
// a few of them each frame, as the fight starts. all: whatever's left, now
function srnWork(all) { const P = SRN_PIC; if (!P.q) P.q = srnQueue(); const t0 = performance.now(); while (P.q.length && (all || performance.now() - t0 < 3)) P.q.shift()(); if (!P.q.length) srnLitBoat(); return !P.q.length; }

// ================================================================ a column of the sea
// how high it's standing, 0 to 1: a new height ten times a second, up to it at once, and down from it slowly. pit: which end of the row is loudest just now (0 to 1), u: where in the row this one is
function srnBar(i, u, t, pit = 0.5, sd = 1) { const Z = 0.105; let m = 0; const k0 = Math.floor(t / Z); for (let j = 0; j < 7; j++) { const k = k0 - j, a = t - k * Z, n = hash2(i, k, sd + 700), l = Math.exp(-Math.pow((u - pit) / 0.42, 2)), v = n * (0.35 + 0.65 * l) * smooth(clamp(a / 0.07, 0, 1)) * Math.exp(-Math.max(0, a - 0.07) * 4.6); if (v > m) m = v; } return clamp(m * 1.25, 0, 1); }
// c: { x its left edge, y0 the water it stands in, r which row, k how wide, warm, sd }, top: where the top of it is now, fl: how far up through it the water has run
function srnCol(g, c, top, fl, t) {
  const K = SRN_PIC.tex[c.r + '' + c.k + (c.warm ? 'w' : '')], H = Math.round(c.y0 - top); if (!K || H < 4) return; const x = Math.round(c.x), y = Math.round(top), w = K.w, P = SRN_PH; let o = Math.floor(srnMod(fl + c.sd * 37, P)), d = Math.min(12, H >> 1);
  while (d < H) { const n = Math.min(H - d, P * 2 - o); g.drawImage(K.tex, 0, o, w, n, x, y + d, w, n); d += n; o = 0; } if (H > 34) g.drawImage(K.cap, x, y); else g.drawImage(K.cap, 0, 0, w, H, x, y, w, H); const fh = Math.min(30, H); g.drawImage(K.foot, 0, 30 - fh, w + 8, fh, x - 4, Math.round(c.y0) - fh + 3, w + 8, fh);
  if (c.top !== false) { const f = K.top[Math.floor(t * 8 + c.sd) % 3]; g.drawImage(f, Math.round(x + w / 2 - f.width / 2), y - 31); }
}

// ================================================================ the lines
// r: how far out one is, a seconds after it left her. Every one's the same way broken from when it leaves till it gets there
const SRN_PER = 0.115, srnRad = a => 11 + 226 * a + 130 * a * a, srnAge = r => (-226 + Math.sqrt(226 * 226 + 520 * (r - 11))) / 260;
// one of them. x y her hand, th the way it goes, r how far out. o: sp how much of a circle (half of it, degrees), w how thick, gap: [half an angle] left out round th, up: it's stretched that much from top to bottom
function srnArc(q, x, y, th, r, T, fade, sd, o = {}) {
  const sp = (o.sp || 32) * D2R, w = o.w || 1, n = Math.max(8, Math.ceil(r * sp * 2)), up = o.up || 1.14, st = w > 1.6 ? [0, 1, -1, 2, -2, -3] : [0, 1, -1, -2];
  for (const j of st) {
    const h = hash2(j + 5, 1, sd), h2 = hash2(j + 5, 2, sd), L = 5 + 13 * h2, cut = fade + (j === 0 ? 0 : j === 1 ? 0.2 : 0.16 + 0.17 * Math.abs(j)); let rx = null, ry = 0, rh = 0, rc = null; const out = () => { if (rh) { q.fillStyle = rc; q.fillRect(rx, ry, 1, rh); } rh = 0; };
    for (let i = 0; i <= n; i++) {
      const u = i / n, e = Math.abs(u * 2 - 1), a = th - sp + 2 * sp * u, half = (0.5 + 1.5 * Math.sin(Math.PI * u)) * w; if (Math.abs(j) > half + 0.35 || hash2(Math.floor((u * r * sp * 2 + 60 * h) / L), j + 9, sd) < cut + 0.3 * e * e || (o.gap && Math.abs(a - th) < o.gap)) { out(); continue; }
      const R = r + j, X = Math.round(x + Math.cos(a) * R), Y = Math.round(y + Math.sin(a) * R * up), c = T[j === 0 ? (e < 0.62 ? 3 : 2) : j === 1 ? (e < 0.4 && w > 1.4 ? 4 : 2) : j === -1 ? 2 : j < -1 ? 1 : 0];
      if (rh && X === rx && c === rc && (Y === ry + rh || Y === ry - 1 || (Y >= ry && Y < ry + rh))) { if (Y === ry + rh) rh++; else if (Y === ry - 1) { ry--; rh++; } } else { out(); rx = X; ry = Y; rh = 1; rc = c; }
    } out();
  }
}
// where a held note's lines go: from whichever hand it is, to the middle of whoever it's for
const srnFrm = (v, n) => (n.v ? v.srnHL : v.srnHR) || { x: v.x - 42, y: v.y - 90 }, srnTo = h => { const g = View.of(h); return { x: (g ? g.x : h.x) + 6, y: (g ? g.y + (g.lift || 0) : h.y) - 22 }; };
function srnLines(q, v, N, t) {
  const A = srnFrm(v, N), G = srnTo(N.h()), dx = G.x - A.x, dy = G.y - A.y, D = Math.hypot(dx, dy / 1.14), th = Math.atan2(dy / 1.14, dx), T = N.v ? SRN_V5 : SRN_L5, m = Math.ceil((Math.min(t, N.t1) - N.t0) / SRN_PER), up = N.held();
  if (t < N.t1) { for (let i = Math.max(0, m - 14); i < m; i++) { const age = t - N.t0 - i * SRN_PER; if (age < 0) continue; const r = srnRad(age), past = r - D; if (past > (up ? 34 : 76)) continue; const z = clamp(past / (up ? 34 : 76), 0, 1); srnArc(q, A.x, A.y, th, r, T, 0.1 + 0.16 * r / 200 + 0.7 * z * z, 70 + i * 3 + N.sd, { sp: 33 - 5 * clamp(r / 300, 0, 1), w: (1.24 + 0.5 * clamp(r / 160, 0, 1)) * (N.w || 1), gap: up && past > -7 ? 0.1 + 0.12 * clamp((past + 7) / 40, 0, 1) : 0 }); } }
  // it breaks on their guard, or it doesn't
  if (t < N.t1 + 0.1) { const f = srnMod(t - N.t0 - srnAge(Math.max(20, D)), SRN_PER) / SRN_PER, n = Math.floor((t - N.t0 - srnAge(Math.max(20, D))) / SRN_PER); if (n >= 0 && up) for (let i = 0; i < 9; i++) { const h = k => hash2(i, k, n + 31), s = i & 1 ? 1 : -1, l = 4 + 9 * h(1); if (h(2) < f * 0.9) continue; const X = G.x + 7 - 13 * f * h(3), Y = G.y + s * (4 + 24 * f * (0.5 + h(4))); srnR(q, X, s > 0 ? Y : Y - l * (1 - f), 1, Math.max(1, Math.round(l * (1 - f))), T[h(5) > 0.5 ? 4 : 2]); } }
}
// and when she stops: they stay where they were and fall out of the air
function srnShed(q, v, N, t) {
  const s = t - N.t1; if (s < 0 || s > 0.62) return; const A = N.A1 || (N.A1 = srnFrm(v, N)), G = N.G1 || (N.G1 = srnTo(N.h())), dx = G.x - A.x, dy = G.y - A.y, D = Math.hypot(dx, dy / 1.14), th = Math.atan2(dy / 1.14, dx), T = N.v ? SRN_V5 : SRN_L5, m = Math.ceil((N.t1 - N.t0) / SRN_PER);
  for (let i = Math.max(0, m - 14); i < m; i++) { const r = srnRad(N.t1 - N.t0 - i * SRN_PER); if (r > D + 50) continue; const n = Math.ceil(r * 1.12 / 5), sd = 70 + i * 3 + N.sd; for (let j = 0; j < n; j++) { const h = k => hash2(j, k, sd + 9), life = 0.24 + 0.36 * h(1); if (s > life || h(2) < 0.24) continue; const a = th + (j / n * 2 - 1) * 33 * D2R, k = s / life, X = A.x + Math.cos(a) * r + 26 * Math.cos(a) * s * h(3), Y = A.y + Math.sin(a) * r * 1.14 + 300 * s * s * (0.5 + h(4)); srnR(q, X, Y, 1, Math.max(1, Math.round((5 - 3 * k) * (0.5 + h(5)))), T[k < 0.25 ? 4 : k < 0.6 ? 2 : 1]); } }
}
// one line by itself, there at T: whoever it's for blocks it as it gets there. big: from the bottom of the sea to the top of the sky
function srnBolt(v, from, T, h, far, o = {}) {
  const t0 = T - from, A0 = { x: 0, y: 0, on: false }, G = () => srnTo(h()), life = from + 0.3; sfkStand(t0, life, o.y || 5e5, (q, s, t) => {
    if (!A0.on) { const a = far ? v.srnHL : v.srnHR; A0.x = (a || v).x; A0.y = a ? a.y : v.y - 90; A0.on = true; } const g = G(), dx = g.x - A0.x, dy = g.y - A0.y, up = o.up || 1.14, D = Math.hypot(dx, dy / up), th = Math.atan2(dy / up, dx), k = s / from, r = lerp(10, D, k < 1 ? 0.34 * k + 0.66 * k * k : 1 + (k - 1) * 1.7), past = Math.max(0, r - D), z = clamp(past / 90, 0, 1), b = o.b && o.b(), cut = b && b.grade && b.grade !== 'miss' && b.key !== 'dodge';
    for (let j = 2; j >= 0; j--) { const R = r - j * (7 + 9 * k) * (o.w || 1); if (R > 8) srnArc(q, A0.x, A0.y, th, R, o.T || SRN_L5, 0.03 + 0.24 * j + 0.8 * z, (o.sd || 5) + j * 3, { sp: (o.sp || 30) + 4 * j, w: (j ? 0.8 : 1.9) * (o.w || 1), up, gap: cut && past > 0 ? 0.16 : 0 }); }
  });
}

// ================================================================ behind the boat, and on it
// how high the rail is there. Past the bow there isn't one, only water
const srnRail = x => (x < 215 ? 157 : x > 350 ? 224 : 224 - Math.sqrt((350 - x) / 0.03));
// their boat again, over whatever has been drawn behind it, in the light the rest of the picture's in. teal: how much of her light there is on it
function srnBoat(g, t, teal = 0) {
  const B = typeof FIELDS !== 'undefined' && FIELDS[Stage.field] && FIELDS[Stage.field].boat; if (!B || typeof FLEET === 'undefined') return; let L = SRN_PIC.bt; if (!L || L[0].width !== B.width) L = SRN_PIC.bt = srnCv(B.width, B.height); const [c, q] = L, M = Stage.M;
  q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.drawImage(B, 0, 0); q.globalCompositeOperation = 'source-over'; if (teal > 0 && SRN_PIC.lit) { q.globalAlpha = Math.min(1, teal); q.drawImage(SRN_PIC.lit, 0, 0); q.globalAlpha = 1; }
  if (typeof Light !== 'undefined' && Light.c) { q.globalCompositeOperation = 'multiply'; q.imageSmoothingEnabled = true; q.drawImage(Light.c, M - LPAD / APX, M - LPAD / APX, Light.c.width * Light.Q / APX, Light.c.height * Light.Q / APX); q.imageSmoothingEnabled = false; q.globalCompositeOperation = 'destination-in'; q.drawImage(B, 0, 0); q.globalCompositeOperation = 'source-over'; }
  g.drawImage(c, -M, -M); const w = App.wall || 0, a = 0.1 * Math.sin(w * 1.1), [X, Y] = FLEET.lamp, x = X + Math.sin(a) * 18, y = Y - 18 + Math.cos(a) * 18; for (let j = 0; j < 14; j++) srnR(g, lerp(X, x, j / 18), lerp(Y - 18, y, j / 18), 1, 1, '#2c2838'); srnR(g, x - 4, y - 4, 9, 2, '#2c2838'); srnR(g, x - 4, y + 7, 9, 2, '#2c2838'); srnR(g, x - 3, y - 2, 7, 9, '#ffb04c'); srnR(g, x - 2, y - 1, 5, 7, '#ffe49c'); srnR(g, x - 1, y + 1, 3, 4, '#fffbe4');
}
// a column that's bending: water running along a path from its foot to its head, a pixel at a time. W(k): half as wide as it is there. rag(k): how torn it is there. fl: how far the water in it has run
const SRN_TB = {}, srnBuf = (id, w, h) => { let I = SRN_TB[id]; if (!I || I.w < w || I.h < h) { const [c, g] = srnCv(Math.max(w, I ? I.w : 0), Math.max(h, I ? I.h : 0)), im = g.createImageData(c.width, c.height); I = SRN_TB[id] = { c, g, im, w: c.width, h: c.height, px: new Uint32Array(im.data.buffer) }; } for (let y = 0; y < h; y++) I.px.fill(0, y * I.w, y * I.w + w); return I; };
const SRN_COLP = SRN_COLD.map(c => PK(c) >>> 0);
function srnTube(q, P, W, fl, o = {}) {
  const K = SRN_PIC.tex[(o.r == null ? 2 : o.r) + '' + (o.k == null ? 1 : o.k) + (o.warm ? 'w' : '')], n = P.length; if (!K || !K.px || n < 2) return; const L = [0]; let mw = 2, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); mw = Math.max(mw, W(i / (n - 1))); x0 = Math.min(x0, P[i][0]); x1 = Math.max(x1, P[i][0]); y0 = Math.min(y0, P[i][1]); y1 = Math.max(y1, P[i][1]); } const D = L[n - 1]; if (D < 1) return;
  x0 = Math.max(-16, Math.floor(x0 - mw - 2)); y0 = Math.max(-16, Math.floor(y0 - mw - 2)); x1 = Math.min(AW + 16, Math.ceil(x1 + mw + 2)); y1 = Math.min(AH + 16, Math.ceil(y1 + mw + 2)); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
  const I = srnBuf(o.id || 'a', w, h), px = I.px, Sw = I.w;
  let e = 1; for (let d = 0; d < D; d += 0.62) { while (e < n - 1 && L[e] < d) e++; const G = L[e] - L[e - 1] || 1, z = (d - L[e - 1]) / G, ux = (P[e][0] - P[e - 1][0]) / G, uy = (P[e][1] - P[e - 1][1]) / G, X = lerp(P[e - 1][0], P[e][0], z), Y = lerp(P[e - 1][1], P[e][1], z), k = d / D, H = W(k), ty = Math.floor(srnMod(d - fl, SRN_PH)) * K.w, rg = o.rag ? o.rag(k) : 0; if (H < 0.6) continue;
    for (let j = -H; j <= H; j += 0.68) { const u = (j / H + 1) / 2, tx = Math.min(K.w - 1, Math.floor(u * K.w)); if (rg > 0 && hash2(tx >> 1, Math.floor((d - fl) / 9), 83) < rg * (0.5 + Math.abs(j / H))) continue; const ix = Math.round(X - uy * j) - x0, iy = Math.round(Y + ux * j) - y0; if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue; px[iy * Sw + ix] = K.px[ty + tx]; } }
  I.g.putImageData(I.im, 0, 0, 0, 0, w, h); q.drawImage(I.c, 0, 0, w, h, x0, y0, w, h);
}
const srnBez = (A, B, C, D, u) => { const v = 1 - u; return [v * v * v * A[0] + 3 * v * v * u * B[0] + 3 * v * u * u * C[0] + u * u * u * D[0], v * v * v * A[1] + 3 * v * v * u * B[1] + 3 * v * u * u * C[1] + u * u * u * D[1]]; };
// the torn white head of water that's on its way: strands that run back from its front. th: which way it's going
function srnHead(q, x, y, th, W, L, t, sd, T = SRN_F5) { const c = Math.cos(th), s = Math.sin(th); for (let i = 0; i < 9; i++) { const f = (i - 4) / 4, h = k => hash2(i, k, sd), l = L * (0.45 + 0.7 * h(1)) * (0.8 + 0.2 * Math.sin(t * 40 + i * 2)), bx = x - s * f * W + c * W * 0.6 * Math.sqrt(1 - f * f * 0.9), by = y + c * f * W + s * W * 0.6 * Math.sqrt(1 - f * f * 0.9), sp = 1 + 0.16 * h(3); hrStroke(q, [[bx, by, 1.2 + 1.8 * (1 - f * f)], [bx - c * l * 0.4 - s * f * W * 0.12, by - s * l * 0.4 + c * f * W * 0.12, 1.4 + 1.2 * h(2)], [bx - c * l * sp - s * f * W * 0.34, by - s * l * sp + c * f * W * 0.34, 0.4]], T, 0.1 + 0.2 * h(4), sd + i, 1); } }
// a piece of it coming down on somebody. T: when it's there, D: how long it's on its way. A(): where it comes off. B(): who's under it
function srnSlab(T, D, A, B, o = {}) {
  let a0 = null; sfkStand(T - D, D + 0.36, o.y == null ? 5e5 : o.y, (q, s, t) => {
    a0 = a0 || A(); const b = B(), k = s / D, hd = k < 1 ? Math.pow(Math.max(0, k), 1.75) : 1, tl = k < 1 ? 0.4 * Math.pow(clamp((k - 0.5) / 0.5, 0, 1), 1.6) : 0.4 + 0.6 * Math.min(1, (t - T) / 0.3); if (tl > 0.985 || hd - tl < 0.01) return;
    const c1 = [a0[0] + (o.c1x || 0), a0[1] - (o.up == null ? 40 : o.up)], c2 = [b[0] + (o.c2x || 0), Math.min(a0[1] - 6, b[1] - 60)], N = 18, P = []; for (let i = 0; i <= N; i++) P.push(srnBez(a0, c1, c2, b, lerp(tl, hd, i / N))); const w0 = o.w0 || 9, w1 = o.w1 || 17, dr = k < 1 ? 0 : clamp((t - T) / 0.3, 0, 1);
    srnTube(q, P, z => { const u = lerp(tl, hd, z), e = z > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((z - 0.9) / 0.1, 2))) : 1; return Math.max(0.5, lerp(w0, w1, u) * (z < 0.1 && tl > 0.02 ? 0.3 + 7 * z : 1) * (k < 1 ? e : 1) * (1 - 0.45 * dr)); }, t * 560, { id: o.id, r: o.r, k: o.k, warm: o.warm, rag: z => 0.5 * dr + (tl > 0.02 ? 0.55 * Math.max(0, 0.35 - z) / 0.35 : 0) });
    const p = P[N], r = P[N - 2], th = Math.atan2(p[1] - r[1], p[0] - r[0]); if (k < 1 && hd > 0.04) srnHead(q, p[0], p[1], th, lerp(w0, w1, hd) * 1.04, 16 + 44 * hd, t, o.sd || 7);
  });
}
// broken white water sliding out over the boards from where it came down: W by H, half of it. u: 0 to 1, how far it's got
function srnSheet(q, x, y, W, H, u, sd, o = {}) {
  const T = o.T || SRN_S5, g = 1 - Math.pow(1 - Math.min(1, u * 1.6), 2), w = W * (0.3 + 0.7 * g), h = H * (0.34 + 0.66 * g), thin = 0.36 + 0.5 * Math.pow(u, 1.3), fl = (o.flow || 0) * u, X0 = Math.round((x - w) / 2) * 2; if (h < 1) return;
  for (let j = -Math.floor(h); j <= h; j++) { const Y = Math.round(y + j), hw = w * Math.sqrt(Math.max(0, 1 - j * j / (h * h))); let c0 = null, s0 = 0; for (let X = X0; X <= x + w + 2; X += 2) { const dx = Math.abs(X - x) / (hw || 1); let c = null; if (dx <= 1 && (!o.on || o.on(X, Y))) { const rm = Math.hypot(dx, j / h), z = srnNz(X * 0.8 + sd * 31 - clamp((X - x) / (w * 0.6 + 1), -1, 1) * 70 * g - fl, Y * 1.0 + sd * 7) + (o.rim == null ? 0.3 : o.rim) * Math.exp(-Math.pow((rm - 0.93) / 0.09, 2)) * (1 - u) * (hash2(X >> 4, Y >> 1, sd) > 0.45 ? 1 : 0) - thin; if (z > 0) c = T[clamp(Math.floor(1.1 + z * 11 - 2.2 * u), 0, 4)]; } if (c !== c0) { if (c0) { q.fillStyle = c0; q.fillRect(s0, Y, X - s0, 1); } c0 = c; s0 = X; } } if (c0) { q.fillStyle = c0; q.fillRect(s0, Y, 2, 1); } }
}
const srnOnDeck = (x, y) => typeof FLEET === 'undefined' || (x < FLEET.edge(y) + 6 && y > srnRail(x) + 24);
// drops off everything for a while after
const srnRain = (x, y, t0, w, n, sd, life = 0.8) => sfkStand(t0, life, 4.8e5, (q, s) => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd), a = s - 0.4 * life * h(1); if (a < 0) continue; const X = x + (h(2) - 0.5) * w * 2 + (h(3) - 0.5) * 40 * a, Y = y - 90 - 70 * h(4) + 30 * a + 420 * a * a, fl = y - 6 + 16 * h(5); if (Y > fl) { if (Y < fl + 26) srnR(q, X - 1 - (Y - fl) * 0.16, fl, 3 + Math.round((Y - fl) * 0.3), 1, SRN_F5[2]); continue; } srnR(q, X, Y, 1, 2 + Math.round(5 * a), SRN_F5[h(6) > 0.6 ? 4 : 2]); } });

// ================================================================ who's thrown, and who walks
const srnBack = (q, L = 0.86) => { const k = q / L; return k <= 0 || k >= 1 ? 0 : k < 0.3 ? easeOut(k / 0.3) : 1 - smooth((k - 0.3) / 0.7); }, srnHop = (q, L = 0.42) => (q <= 0 || q >= L ? 0 : Math.sin(Math.PI * q / L));
// COME HERE: how far along the walker is, s seconds in
function srnWalkX(a, s) {
  const S = a.sf, W = S.walk, T2 = W.t1, sp = SRN_WALK.to / (T2 - W.t0), f = q => clamp((q - W.t0) * sp, 0, SRN_WALK.to); let x = f(Math.min(s, T2)); for (const z of W.turns || []) if (s > z) x -= SRN_WALK.back * smooth(clamp((s - z - 0.05) / 0.34, 0, 1)); x = Math.max(0, x);
  if (s > T2 + 0.3) x *= 1 - smooth(clamp((s - T2 - 0.3) / 0.78, 0, 1)); return x;
}
{
  const ro = View.runOff; View.runOff = function (v, t) { const R = v.run; return R && R.srn ? srnWalkX(R.srn, t - R.srn.t0) : ro.apply(this, arguments); };
  // (and it hits them where they've got to, and the ring on the floor goes along)
  const wk = V => { const a = V.F && V.F.act; return a && a.id === 'srnCome' && a.sf && a.sf.walk ? a : null; }, ca = View.contactAt; View.contactAt = function (a) { const c = ca.apply(this, arguments); if (a && a.id === 'srnCome' && a.sf && a.sf.walk && a.sf.walk.w === a.target) c.x += srnWalkX(a, Math.min(this.F.t - a.t0, a.sf.walk.t1)); return c; };
  const af = View.drawAimFloor; View.drawAimFloor = function (q, t) { const a = wk(this), v = a && this.of(a.sf.walk.w); if (!v) return af.apply(this, arguments); const x = v.x; v.x = v.u.x + srnWalkX(a, t - a.t0); const r = af.apply(this, arguments); v.x = x; return r; };
}
const srnAt = (a, h, s) => h.x + (a.sf && a.sf.walk && a.sf.walk.w === h ? srnWalkX(a, s) : 0);
const SRN_THROW = { srnOne: [34, 11], srnTwo: [29, 9], srnCome: [-24, 5], srnBreath: [62, 17], srnFin: [28, 9] };
ART.siren.carryOf = function (v, t, a) {
  const S = a && a.sf, u = v.u; if (!S || u.side !== 'hero') return null; let x = 0, y = 0; const [dx, up] = SRN_THROW[a.id] || [0, 0];
  for (const b of a.blows) { const h = b.tgt || a.target, q = t - b.L; if (q <= 0 || (h !== u && !b.def.srnAll) || (b.def.srnAll && !b.def.srnAll)) continue; if (h !== u || (b.key === 'dodge' && b.grade && b.grade !== 'miss')) continue; const g = b.grade === 'clean' ? 0.12 : b.grade === 'good' ? 0.42 : 1, big = b.def.srnAll ? 1.5 : 1, L = b.def.srnAll ? 1.15 : 0.86, D = dx * big * g; x -= (dx > 0 ? Math.min(D, Math.max(0, u.x - 26)) : D) * srnBack(q, L); y += up * big * g * srnHop(q, 0.34 + 0.12 * big); }
  if (S.walk && S.walk.w === u && !(v.run && v.run.srn && t < v.run.t0 + v.run.dur)) x += srnWalkX(a, t - a.t0); return x || y ? { x, y: -y } : null;
};
ART.siren.cineCam = (V, a, t, c) => (a.sf && !srnCalm() ? se5Frame(V, a, t, c, -10, 650, { z: 1, up: 112, ease: 0.8, stay: a.sf.fin ? 2.2 : 0.7 }) : null);

// ================================================================ a held note
// on the page: the lines, what they're going to, and the piece of the sea that's standing up behind them
const srnN = (a, b, i) => ({ w: a.sf && a.sf.fin ? 1.3 : 1, t0: b.srnH.t0, t1: b.srnH.t1, v: b.srnV || 0, sd: i * 13, h: () => b.tgt || a.target, held: () => srnNow(a) === b && a.srnDn != null });
function srnSing(X, a, b, i, pitch) { const N = srnN(a, b, i), v = X.av, V = View; sfkStand(N.t0, N.t1 - N.t0 + 0.1, 5e5, (q, s, t) => srnLines(q, v, N, t)); sfkStand(N.t1, 0.64, 5e5, (q, s, t) => srnShed(q, v, N, t)); const now = V.F.t; Sfx.play('srnNote', Math.max(0, N.t0 - now), { d: srnSpn(N.t1 - N.t0), f: pitch, v: N.v }); Sfx.play('srnStop', Math.max(0, N.t1 - now)); { const h = v.srnHR || { x: v.x - 42, y: v.y - 90 }; X.light(h.x, h.y, 50, N.t0, 0.24, N.t1 - N.t0 + 0.1, N.v ? [110, 160, 255] : [110, 255, 214]); } return N; }
const SRN_TW = [[-70, 1, 0, 0.62], [-46, 1, 2, 0.8], [-14, 2, 1, 1], [22, 1, 1, 0.78], [46, 1, 0, 0.56]];
// the sea at the rail behind them. It goes up with the note, like the bars of a sound, and it's all still for as long as it takes to come down
function srnTower(N, L, o = {}) {
  let x0 = null; const h0 = o.h0 || 58, h1 = o.h1 || 112; const at = (c, i, t) => { const p = clamp((t - N.t0) / (N.t1 - N.t0), 0, 1), on = smooth(clamp((t - N.t0 + 0.06 - Math.abs(i - 2) * 0.05) / 0.3, 0, 1)), tt = Math.min(t, N.t1), H = on * c[3] * (lerp(h0, h1, p) + (srnCalm() ? 10 : 34) * srnBar(i, i / 5, tt, 0.4 + 0.2 * Math.sin(tt * 7), 31 + (o.sd || 0))), gone = i === 2 ? smooth(clamp((t - N.t1 - 0.02) / 0.34, 0, 1)) * 0.72 : 0, d = clamp((t - L - 0.02 - 0.04 * i) / 0.42, 0, 1); return H * (1 - gone) * (1 - d * d); };
  // (two of them at once stand apart, wherever it is they're going to come down)
  const at0 = () => { const x = clamp(srnTo(N.h()).x - 6, 74, 292), q = o.off ? clamp(srnTo(o.off()).x - 6, 74, 292) : null; return q == null || Math.abs(x - q) > 118 ? x : q + 122 <= 300 ? q + 122 : q - 122; };
  const top = (i, t) => { const X = x0 + SRN_TW[i][0]; return srnRail(X) - at(SRN_TW[i], i, t); };
  a6Pic(N.t0 - 0.06, L + 0.62 - N.t0, 'back', (C, s, t) => { if (x0 == null) x0 = at0(); const g = C.g; SRN_TW.forEach((c, i) => { const w = SRN_WD[c[1]][c[2]], X = x0 + c[0] - w / 2, y = top(i, t), y0 = Math.min(212, srnRail(x0 + c[0]) + 26); if (y0 - y < 30) return; srnCol(g, { x: X, y0, r: c[1], k: c[2], warm: false, sd: 3 + i }, y, Math.min(t, N.t1) * -190, Math.min(t, N.t1)); }); srnBoat(g, t, 0.5 * clamp((t - N.t0) / 0.4, 0, 1) * clamp((L + 0.5 - t) / 0.4, 0, 1)); });
  srnSlab(L, L - N.t1 - 0.01, () => { if (x0 == null) x0 = at0(); return [x0 + SRN_TW[2][0], top(2, N.t1) + 5]; }, () => { const g = srnTo(N.h()); return [g.x - 5, g.y + 1]; }, { id: 't' + (N.v || 0), up: 15, c1x: 10, c2x: 10, w0: 13, w1: 19, sd: 7 + (o.sd || 0) });
}
// it's down: what it does to the boards, and how much of a noise it makes. k: how big
function srnLand(X, b, L, x, y, k, out) { X.play('srnSlap', L, { g: (out ? 0.7 : 1) * k }); X.shake(L, srnCalm() ? 0 : (out ? 3 : 8) * k, 0.26); const w = 62 * k; sfkStand(L, 0.95, -2e5, (q, s) => srnSheet(q, x, y + 5, w * 1.2, 15 * k, s / 0.95, 3 + b.i, { on: srnOnDeck })); srnRain(x, y, L + 0.1, w * 0.8, Math.round(26 * k), 60 + b.i); X.light(x, y - 40, 100 * k, L, 0.26, 0.3, [120, 230, 210]); }

// ================================================================ COME HERE
function srnLure(q, v, S, t, T0, wk) {          // the lines going the wrong way: from whoever it is into her hand
  const s = t - T0, t1 = S.walk.t1; if (s < 0.4 || s > t1 + 0.1) return; const A = v.srnHR || { x: v.x - 42, y: v.y - 90 }, G = srnTo(wk), dx = G.x - A.x, dy = G.y - A.y, D = Math.hypot(dx, dy / 1.14), th = Math.atan2(dy / 1.14, dx), per = 0.2, go = 0.62, end = Math.max(clamp((s - t1 + 0.05) / 0.15, 0, 1), ...(S.walk.turns || []).map(z => (s > z ? 1 - clamp((s - z - 0.3) / 0.25, 0, 1) : 0)));
  for (let i = Math.floor((s - go) / per); i <= s / per; i++) { const z = (s - i * per) / go; if (z < 0 || z > 1 || i * per < 0.36) continue; const r = D * (1 - Math.pow(z, 1.5)) + 8; srnArc(q, A.x, A.y, th, r, SRN_L5, 0.2 + 0.4 * (1 - Math.min(1, z * 4)) + 0.6 * end, 40 + i, { sp: 11 + 17 * z, w: 0.95 }); }
}
// the sea, running along the boards: it leans over its own front, the top of it's torn off, and what's behind thins out into strands. xF: where the front is, y: the line it runs on, H: how high, len: how long. on(x): how much of it there is there
function srnHill(q, xF, y, H, len, t, sd, on) {
  const x0 = Math.max(-16, Math.floor(xF - len)), x1 = Math.min(AW + 16, Math.ceil(xF + 14)), top = Math.ceil(H * 1.3) + 4, w = x1 - x0, h = top + 5; if (w < 3 || H < 3) return; const I = srnBuf('hill' + (sd & 3), w, h), px = I.px, Sw = I.w, C = SRN_COLP;
  for (let i = 0; i < w; i++) {
    const X = x0 + i, z = (xF - X) / len, k = on ? on(X) : 1; if (k <= 0.03) continue; const r = srnNz((X - xF) * 1.3 + sd * 50, 11 + sd * 5 + t * 5), r2 = srnNz((X - xF) * 3.1 + sd * 20, 40 + t * 9), hh = H * k * (z < 0 ? 1 : Math.pow(Math.max(0, 1 - z), 0.95)) * (0.72 + 0.42 * r + 0.2 * r2) * (z > 0 ? 1 - 0.1 * Math.sin(z * 17 + t * 7) : 1); if (hh < 1.2) continue;
    for (let j = 0; j < hh + 3; j++) {          // (j: up from the boards)
      const u = 1 - j / hh, front = xF + 11 * Math.pow(clamp(1 - u, 0, 1), 1.6) - 7 * Math.sin(Math.PI * clamp(u, 0, 1)) + 3 * (r2 - 0.5); if (X > front || j > hh) continue; const S = srnNz((X - xF) * 0.62 + t * 46, j * 1.7 + sd * 13), near = front - X, tl = clamp((z - 0.42) / 0.58, 0, 1); if (S < tl * 0.66 - 0.06 || (j < 2 && hash2(X, j, sd) < 0.4)) continue;
      const crest = hh - j, v = 0.9 + 4.4 * (S - 0.28) + 0.9 * (1 - u) + 4.6 * Math.exp(-crest / 2.6) * (0.55 + 0.7 * r2) + 3.4 * Math.exp(-near / 4.2) * (u < 0.55 ? 1 : 0.35) - 1.9 * Math.exp(-Math.pow((near - 11) / 7, 2)) * Math.sin(Math.PI * clamp(u, 0, 1)); px[(top - j) * Sw + i] = C[clamp(Math.floor(v + bayer(X, y - j) * 0.98), 0, 7)];
    } }
  I.g.putImageData(I.im, 0, 0, 0, 0, w, h); q.drawImage(I.c, 0, 0, w, h, x0, Math.round(y) - top, w, h);
  // what it throws out ahead
  const k = on ? on(xF) : 1; for (let i = 0; i < 26; i++) { const n = m => hash2(i, m, sd + 77), a = (t * (2.2 + 2 * n(1)) + n(2)) % 1, X = xF - 10 + 6 * n(3) + (26 + 30 * n(4)) * a, Y = y - H * k * (0.75 + 0.4 * n(5)) - 14 * a * n(6) + 46 * a * a; if (k < 0.3 || Y > y || n(7) < 0.3) continue; srnR(q, X, Y, n(6) > 0.6 ? 2 : 1, 1, a < 0.5 ? '#f0fff4' : '#a4e0c8'); }
}
function srnSurge(X, a, b, i, L) {
  const h = b.tgt || a.target, y = h.y + 3, sp = 560, T = L, at = () => srnAt(a, h, L - a.t0) - 4, far = h.x + SRN_WALK.to + 26; sfkStand(T - far / sp, far / sp + 0.62, y, (q, s, t) => { const x1 = at(), xF = x1 + (t - T) * sp * (t < T ? 1 : 0.62), k = t < T ? 1 : 1 - (t - T) / 0.62, cut = b.grade && b.grade !== 'miss', E = FLEET.edge(h.y) + 4; srnHill(q, Math.min(xF, E + 34), y, (36 + 6 * i) * Math.pow(k, 0.6), 168, t, 5 + i, X2 => (X2 > E ? Math.max(0, 1 - (X2 - E) / 30) : cut && t > T ? clamp(Math.abs(X2 - x1) / 26, 0.16, 1) : 1)); });
  sfkStand(T - 0.5, 1.4, -2e5, (q, s, t) => { const xF = at() + (t - T) * sp * (t < T ? 1 : 0.62); srnSheet(q, Math.max(0, Math.min(xF, E0(h)) - 80), h.y + 2, 90, 10, clamp((t - T + 0.4) / 1.3, 0.05, 1), 9 + i, { on: srnOnDeck, flow: 80 }); }); X.play('srnSurge', T - 0.5, { g: 0.8 + 0.1 * i });
}
const E0 = h => (typeof FLEET === 'undefined' ? 340 : FLEET.edge(h.y));

// ================================================================ BREATH
// the whole sea, flat as glass: the sky's in it, and so is she
function srnGlass(C, k, wob, t) {
  const D = Stage.cache[Stage.field]; if (!D || k <= 0) return; const g = C.g, M = Stage.M, pts = [[-16, 150], [660, 150], [660, 378]]; for (let y = 376; y >= 206; y -= 6) pts.push([(typeof FLEET === 'undefined' ? 340 : FLEET.edge(y)) + 7, y]); pts.push([(typeof FLEET === 'undefined' ? 340 : FLEET.edge(206)) + 7, 200], [-16, 200]);
  a6In(C, pts, () => { for (let y = 158; y < 366; y += 3) { g.globalAlpha = k * smooth(clamp((y - 156) / 30, 0, 1)); const sy = clamp(150 - (y - 150) * 0.68, 0, 147), dx = wob > 0 ? Math.round(wob * 11 * Math.sin(y * 0.23 + t * 13) * (y - 140) / 120) : 0; g.drawImage(D.bg, 0, sy + M - 3, D.bg.width, 3, -M + dx, y, D.bg.width, 3); } g.globalAlpha = 0.42 * k; g.fillStyle = '#081634'; g.fillRect(-16, 186, 680, 194); g.globalAlpha = 1;
    for (const v of View.vis) if (v.u.side === 'enemy' && v.st && v.st.c && v.x != null) { g.save(); g.globalAlpha = 0.62 * k * (v.alpha == null ? 1 : v.alpha); g.translate(Math.round(v.x), Math.round(v.y) + 2); g.scale(v.flip ? -1 : 1, -0.86); g.drawImage(v.st.c, 0, 0, v.st.w, v.st.h, v.st.ox, v.st.oy, v.st.w, v.st.h); g.restore(); }
    });
  srnBoat(g, t);
}
// from the bottom of the sea to the top of the sky, and it's going past
function srnWall(q, X, t, s, k, sd, cut) {
  const P = [], P2 = []; for (let i = 0; i <= 26; i++) { const u = i / 13 - 1, y = 168 + 206 * u, x = X + 58 * u * u + 3 * Math.sin(u * 9 + t * 30); P.push([x, y, (10 + 34 * Math.pow(1 - u * u, 0.7)) * k]); P2.push([x + 26 + 20 * u * u, y, (3 + 14 * Math.pow(1 - u * u, 0.7)) * k]); }
  const D5 = ['#051c28', '#0c4450', '#1c7478', '#4cb4a4', '#a8ecd0']; hrBlade(q, P, D5, 0.16 + (cut || 0), sd, { side: -1, bits: 16 }); hrBlade(q, P2, [D5[0], D5[0], D5[1], D5[1], D5[2]], 0.34 + (cut || 0), sd + 5, { side: -1 }); hrStroke(q, P.map(([x, y], i) => [x - 1, y, 0.8 + 1.5 * Math.sin(Math.PI * i / 26)]), SRN_L5, 0.04 + (cut || 0), sd + 2, 1);
}

// ================================================================ HIGH WATER
// the sun's glow is put on over the whole picture, so with all that standing in front of it there has to be less of it
const SRN_GL = { k: 0, now: 0 };
{
  const l0 = Light.glow; Light.glow = function (g, e) { SRN_GL.now = SRN_GL.k; SRN_GL.k = 0; if (!SRN_GL.now) return l0.apply(this, arguments); const s0 = Stage.sun; Stage.sun = { x: -900, y: -900 }; try { return l0.apply(this, arguments); } finally { Stage.sun = s0; } };
  if (typeof faBlob === 'function') { const b0 = faBlob; faBlob = function (g, x, y, r, c, a) { return b0(g, x, y, r, c, SRN_GL.now && x > 400 ? a * (1 - 0.74 * SRN_GL.now) : a); }; }
}
// every column there is, three rows of them. f: how high that part of the picture stands, like the tops of a crowd: up at the sides, down where it's getting light
const srnRows = S => { if (S.cols) return S.cols; const L = S.cols = [], P = [1, 0, 2, 1, 2, 0, 1], f = x => clamp(0.2 + Math.pow(Math.abs(x - 556) / 556 * 1.5, 0.8), 0, 1.22);
  const add = (r, x0, x1, y0, H, on, warm) => { let x = x0, n = 0; while (x < x1) { const k = P[(n * 3 + r) % 7], w = SRN_WD[r][k], m = x + w / 2, sd = n * 3 + r * 17 + Math.round(x0 > 340 ? 60 + x0 / 9 : 0); L.push({ r, k, x, w, u: m / AW, y0, sd, warm: warm && m > warm, top: true, H: H(m) * (0.76 + 0.24 * Math.cos((n % 7) / 7 * TAU)) + 18 * hash2(n, r, 611), on: on(m) + 0.1 * hash2(n, r, 613), ship: r === 2 && Math.abs(m - 197) < 36, wall: r > 0 && m < 262 }); x += w + (hash2(n, 2, 612) > 0.72 ? 2 : -1); n++; } };
  const [a, b, c] = S.rise; add(0, -14, 650, 172, x => 108 * f(x), x => a + 0.95 * x / AW, 500); add(1, -18, 338, 204, x => 158 * f(x), x => b + 0.85 * (1 - (x + 18) / 360)); add(1, 352, 446, 205, x => 128 - 0.9 * (x - 352), x => b + 0.1 + 0.3 * (x - 352) / 94); add(1, 580, 606, 214, () => 132, () => b + 0.3, 570); add(2, -26, 262, 212, x => 172 * f(x) - 8, x => c + 0.75 * (x + 26) / 290); add(2, 604, 664, 248, x => 150 + 0.9 * (x - 604), x => c + 0.2 + 0.4 * (664 - x) / 60, 570); return L; };
const SRN_AM = [24, 38, 50];
// how loud it is, and where in the row it's loudest
function srnLoud(a, z) { const S = a.sf, T0 = a.t0; let am = 0.42, pit = 0.5 + 0.42 * Math.sin(z * 1.1); for (const b of a.blows) if (b.srnH) { const n0 = b.srnH.t0 - T0, n1 = b.srnH.t1 - T0, k = clamp((z - n0) / 0.12, 0, 1) * clamp((n1 + 0.1 - z) / 0.1, 0, 1); if (k > 0) { am = lerp(am, 1.1, k); pit = lerp(pit, lerp(0.05, 0.95, clamp((z - n0) / (n1 - n0), 0, 1)), k); } } if (z > S.up) am = lerp(am, 1.2, clamp((z - S.up) / 0.3, 0, 1)); return [srnCalm() ? am * 0.3 : am, pit]; }
function srnTall(a, c, s, am, pit) {
  const S = a.sf, q = s - c.on; if (q <= 0) return 0; const big = smooth(clamp((s - S.T[2] - 0.1) / 1.3, 0, 1)); const z = Math.min(s, S.shut), up = q < 0.46 ? 1.14 * (1 - Math.pow(1 - q / 0.46, 2.6)) : 1 + 0.14 * Math.exp(-(q - 0.46) * 6) * Math.cos((q - 0.46) * 12), gr = lerp(0.55, 1, smooth(clamp((s - S.rise[1]) / (S.rise[3] - S.rise[1]), 0, 1))) + 0.06 * clamp((s - S.rise[3]) / 8, 0, 1);
  let H = up * ((c.ship ? 132 : c.H + (c.wall ? 74 * big * (c.r === 2 ? 1 : 0.7) : 0)) * gr + SRN_AM[c.r] * (c.ship ? 0.34 : 1) * am * (srnBar(c.ship ? 7 : c.sd, c.u, z, pit, 5 + c.r) - 0.3) + (c.ship ? 9 * (hash2(c.sd, 3, 8) - 0.5) : 0)); for (const d of S.dips || []) if (d.c === c && d.cut) { if (s > d.t0) H = Math.min(H, 24) + Math.max(0, H - 24) * smooth(clamp((s - d.t1) / 0.8, 0, 1)); } else if (d.c === c) H -= Math.max(0, H - 60) * 0.62 * smooth(clamp((s - d.t0) / 0.3, 0, 1)) * (1 - smooth(clamp((s - d.t1) / 0.7, 0, 1)));
  if (s > S.up) H += Math.pow(clamp((z - S.up) / (S.shut - S.up), 0, 1), 1.4) * (200 + 90 * hash2(c.sd, 9, 3)); if (s > S.drop) { const d = clamp((s - S.drop - 0.07 * hash2(c.sd, 4, 7)) / (S.TF - S.drop + 0.16), 0, 1); H *= 1 - d * d; } return Math.max(0, H);
}
// the ones that got carried up on it: [which picture, how far across, how far it's leaning, which row it's in front of]
const SRN_SH = [[0, 352, -7, 0], [0, 452, 5, 0], [1, 300, -9, 1], [1, 592, 9, 1], [2, 197, -7, 2]];
function srnShipAt(g, i, x, y, deg) { const P = SRN_PIC.ship[i]; if (!P) return; const n = clamp(Math.round(deg / 3), -9, 9), K = 'r' + n; let r = P[K]; if (!r) { const R = Math.ceil(Math.hypot(P.c.width, P.c.height)), [c, q] = srnCv(R, R); q.translate(R / 2, R / 2); q.rotate(n * 3 * D2R); q.drawImage(P.c, -P.x, -P.y + 0); r = P[K] = { c, R }; } g.drawImage(r.c, Math.round(x - r.R / 2), Math.round(y - r.R / 2)); }
function srnHighPic(C, a, v, t) {
  const S = a.sf, g = C.g, s = t - a.t0, on = smooth(clamp((s - 0.35) / 2.6, 0, 1)) * (1 - smooth(clamp((s - S.TF - 0.9) / 1.2, 0, 1))), z = Math.min(s, S.shut), [am, pit] = srnLoud(a, z), cols = srnRows(S), still = clamp((s - S.shut) / 0.1, 0, 1) * (1 - clamp((s - S.drop) / 0.25, 0, 1)), H = new Map(); if (on <= 0) return;
  // the sky over it
  g.save(); g.beginPath(); g.rect(-16, -16, 672, 168); g.clip(); a6Tone(C, '#3c7c94', 0.62 * on, 'multiply'); g.restore();
  srnSea(g, 40 + 760 * Math.pow(clamp((s - 0.4) / 2.6, 0, 1), 1.3), (z * 1.5 + 0.6 * am * Math.sin(z * 3)), smooth(clamp((s - S.TF - 0.9) / 1.2, 0, 1)));
  for (const c of cols) H.set(c, srnTall(a, c, s, am, pit)); const fl = -190 * z - (s > S.drop ? 620 * Math.pow(s - S.drop, 1.5) : 0);
  for (let r = 0; r < 3; r++) {
    for (const c of cols) if (c.r === r && H.get(c) > 3) srnCol(g, c, c.y0 - H.get(c), fl, z);
    // (they're on top of whatever's highest under them, and when that drops away they hang there for a moment first)
    for (const [i, x, dg, row] of SRN_SH) { if (row !== r) continue; const n = cols.filter(c => c.r === r && Math.abs(c.x + c.w / 2 - x) < (i === 2 ? 36 : i ? 24 : 14)); if (!n.length) continue; const top = s2 => { const z2 = Math.min(s2, S.shut), [m2, p2] = srnLoud(a, z2); return Math.min(...n.map(c => c.y0 - srnTall(a, c, s2, m2, p2))); }; let y = top(s); for (let j = 1; j <= 5; j++) y = Math.min(y, top(s - j * 0.07) + 300 * j * j * 0.0049); const wl = n[0].y0 - 4, dn = clamp((s - S.TF - 0.3) / 1.1, 0, 1); if (y > wl - 3 && s < n[0].on + 0.1 && s < S.TF) continue; y = Math.min(y, wl) + 46 * dn * dn; if (dn >= 1) continue;
      const deg = dg + (srnCalm() ? 0 : 3.4 * Math.sin(z * 1.9 + i * 2 + x) + (i === 2 ? 15 * smooth(still ? clamp((s - S.shut) / (S.drop - S.shut), 0, 1) : s > S.drop ? 1 : 0) * -1 : 0) + (s > S.drop ? 24 * clamp((s - S.drop) / 0.6, 0, 1) * (x > 300 ? 1 : -1) * (1 - dn) : 0)); g.save(); g.beginPath(); g.rect(-16, -16, 680, wl + 22); g.clip(); srnShipAt(g, i, x + 2 * Math.sin(z * 1.3 + x), y + (i === 2 ? -2 : 1), deg); g.restore(); const K = n[n.length >> 1]; if (y < wl - 8) { const T = SRN_PIC.tex[K.r + '' + K.k + (K.warm ? 'w' : '')]; if (T) { const f = T.top[Math.floor(z * 8 + 1) % 3], w = i === 2 ? 2 : 1; for (let e = 0; e <= w; e++) g.drawImage(f, Math.round(x + (e - w / 2) * 22 - f.width / 2), Math.round(y) - 26); } } }
  }
  // where all of it goes back in: white, all along
  if (s > S.TF - 0.12) { const u = clamp((s - S.TF + 0.12) / 1.9, 0, 1), P = []; for (let i = 0; i < 15; i++) { const h = k => hash2(i, k, 641), x = -10 + i * 46 + 16 * h(1), q = clamp((u - 0.06 * h(2)) * 1.5, 0, 1); P.push([x, 30 + 18 * h(3), (46 + 60 * h(4)) * Math.sin(Math.PI * Math.pow(q, 0.5)), (h(5) - 0.5) * 16, 0.2 + 0.75 * u]); } hrSpray(g, P.filter((_, i) => i % 2), 188, SRN_D5, { seed: 5 }); hrSpray(g, P.filter((_, i) => !(i % 2)), 206, SRN_F5, { seed: 9 }); }
  if (typeof a6WetDraw === 'function') { g.save(); g.globalAlpha = on; a6WetDraw(g, t); g.restore(); }
  if (still > 0) { g.save(); g.beginPath(); g.rect(-16, -16, 672, 400); g.clip(); a6Tone(C, '#4c7c98', 0.55 * still, 'multiply'); g.restore(); }
  SRN_GL.k = on; srnBoat(g, t, on * (1 - 0.5 * still));
  srnGlow(g, cols, H, on, z, still, am);
}
// the light of it on the boards, from the rail toward us. Each of them has a long broken streak of its own, and it jumps when they do
const SRN_DKY = 213;
function srnGlow(g, cols, H, on, z, still, am) {
  if (on <= 0 || typeof FLEET === 'undefined') return; const pts = [[-16, SRN_DKY], [FLEET.edge(SRN_DKY) + 2, SRN_DKY]]; for (let y = SRN_DKY + 3; y < 378; y += 6) pts.push([FLEET.edge(y) + 2, y]); pts.push([-16, 378]);
  g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.62 * on; g.fillStyle = still > 0.5 ? '#5c80a8' : '#84b4cc'; g.fillRect(-16, SRN_DKY, 400, 170); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const T = still > 0.5 ? ['#2c3c50', '#2c4c5c', '#30606c'] : ['#38545c', '#2c7470', '#4ca494'];
  for (const c of cols) { if (!c.r || c.x > 350) continue; const h = clamp((H.get(c) || 0) / 190, 0, 1.2) * on; if (h < 0.12) continue; const m = c.x + c.w / 2, n = Math.round((c.r === 2 ? 17 : 9) * Math.min(1, 0.3 + 0.75 * h)); for (let j = 0; j < n; j++) { const k = j / 17, y = Math.round(SRN_DKY + 2 + 128 * Math.pow(k, 1.25) + 3 * hash2(j, c.sd, 5)), v = srnNz(m * 1.9 + j * 41, j * 13 + z * 2.4 + c.sd * 5); if (v < 0.44 + 0.2 * k - 0.12 * h) continue; const X = 330 + (m - 330) * (1 + (y - SRN_DKY) / 420), w = c.w * (0.14 + 0.8 * (v - 0.36)) * (1 + 0.7 * k); srnR(g, X - w * 0.5 + 9 * (hash2(j, c.sd, 6) - 0.5), y, Math.max(2, Math.round(w)), 1, T[clamp(Math.floor(2.7 - 2.6 * k + 3 * (v - 0.6)), 0, 2)]); } }
  g.restore();
}
// and all of it at once. [across, how wide, the line it comes down on, how late]
const SRN_DN = [[-22, 1, 268, 0.05], [30, 2, 256, 0.02], [92, 0, 262, 0.06], [140, 2, 270, 0], [204, 1, 262, 0.03], [262, 2, 258, 0.05], [326, 0, 252, 0.09], [574, 1, 236, 0.1], [618, 2, 244, 0.04], [-8, 2, 330, 0.04], [62, 1, 344, 0], [122, 2, 338, 0.03], [186, 0, 346, 0.01], [236, 2, 336, 0], [300, 1, 342, 0.05], [364, 2, 322, 0.08], [420, 0, 300, 0.12]];
function srnDownPic(q, a, t, near) {
  const S = a.sf, s = t - a.t0; SRN_DN.forEach(([x, k, yE, d], i) => {
    if ((yE > 300) !== near) return; const T0 = S.drop + 0.02 + 0.16 * hash2(i, 3, 646) + 0.9 * d, T1 = S.TF + d * 0.5, z = clamp((s - T0) / (T1 - T0), 0, 1), K = SRN_PIC.tex['3' + k]; if (z <= 0 || !K) return; const y = lerp(-110 - 120 * hash2(i, 4, 646), yE, Math.pow(z, 1.8)), g = clamp((s - T1) / 0.5, 0, 1), top = g > 0 ? lerp(-150, yE - 26, Math.pow(g, 1.3)) : -40; if (g >= 1) return; const w = K.w, X = Math.round(x - w / 2), B = Math.round(y) - 26; let o = Math.floor(srnMod(-t * 760 + i * 61, SRN_PH)), Y = Math.round(top);
    if (g > 0) { const n = Math.min(90, B - Y); if (n > 0) q.drawImage(K.tail, 0, 0, w, n, X, Y, w, n); Y += 90; for (let j = 0; j < 9; j++) { const h = m => hash2(j, i * 7 + m, 645), X2 = x + (h(1) - 0.5) * w * 1.1 + (h(2) - 0.5) * 30 * g, Y2 = top + 34 * h(3) - 46 * g * h(4) + 60 * g * g; if (h(5) > g * 0.7) srnR(q, X2, Y2, 1, 2 + Math.round(4 * g), h(6) > 0.6 ? '#ecfff0' : '#58ac9c'); } }
    while (Y < B) { const n = Math.min(B - Y, SRN_PH * 2 - o); q.drawImage(K.tex, 0, o, w, n, X, Y, w, n); Y += n; o = 0; } { const fy = g > 0 ? Math.max(Math.round(top) + 20, B - 74) : B - 74; if (g < 0.4 && fy > -100) q.drawImage(K.front[Math.floor(t * 20 + i) % 3], X - 14, fy); } });
}
// one of them goes over, like a tower. A: where it stands, B(): who's under the end of it, o.L0: how tall it is before it goes, o.grow: it isn't there yet, it stands up first
function srnFell(T, A, B, o = {}) {
  const U = o.U || 0.98; let L0 = null; const lay = (t, z) => {
    const b = B(), d = Math.sign(b[0] - A[0]) || -1, dx = b[0] - A[0], dy = b[1] - A[1]; let th1 = Math.atan2(dy, dx); if (d < 0 && th1 > 0) th1 -= TAU; if (L0 == null) L0 = o.L0 ? o.L0() : 150; const k = clamp((z + 0.36) / 0.36, 0, 1), ln = smooth(clamp((z + 0.7) / 0.3, 0, 1)), sh = ln > 0.7 && k < 0.12 ? 0.012 * Math.sin(t * 84) : 0, th0 = -Math.PI / 2 - d * (0.15 * ln + sh), L = lerp(L0, Math.hypot(dx, dy), smooth(k)) * (o.grow ? easeOut(clamp((z + U) / 0.34, 0, 1)) : 1), n = 16, P = [[A[0], A[1]]], G = []; for (let i = 0; i < n; i++) { const th = lerp(th0, th1, Math.pow(k, 1.9 + 1.5 * i / n)); G.push(th); P.push([P[i][0] + Math.cos(th) * L / n, P[i][1] + Math.sin(th) * L / n]); } return { P, G, d, k, L };
  };
  sfkStand(T - U, U + 0.34, 5e5, (q, s, t) => {
    const z = t - T, { P, G, d, k, L } = lay(t, Math.min(0, z)), rag = clamp(z / 0.3, 0, 1), w = o.w || 15; if (L < 8) return;
    srnTube(q, P, u => w * (1.06 - 0.12 * u) * (u > 0.93 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.93) / 0.07, 2) * 0.8)) : 1) * (1 - 0.5 * rag), t * (150 + 420 * k), { id: o.id || 'f', r: 2, k: o.k == null ? 1 : o.k, rag: u => 1.1 * rag });
    // what it loses on the way: off its back, and more the further out
    if (k > 0.02 && z < 0.12) { const v = Math.pow(k, 1.1) * (1 - clamp(z / 0.12, 0, 1)), E = P.map(([x, y], i) => { const th = G[Math.min(15, i)], u = i / 16; return [x + d * Math.sin(th) * w * 0.7 - Math.cos(th) * 8 * v, y - d * Math.cos(th) * w * 0.7 - Math.sin(th) * 8 * v, (5 + 62 * Math.pow(u, 1.5)) * v * (0.6 + 0.6 * srnNz(i * 23 + (o.sd || 3) * 31, t * 20))]; }); hrBlade(q, E, ['#0c4450', '#1c6c74', '#3c9890', '#84ccb4', '#d8f8e4'], 0.1 + 0.16 * (1 - v), (o.sd || 3) + Math.floor(t * 20) % 3, { side: -d, bits: 12 }); }
    // white where it's going first, all down the front of it
    if (z < 0) { const F = P.map(([x, y], i) => { const th = G[Math.min(15, i)]; return [x - d * Math.sin(th) * w * 0.86, y + d * Math.cos(th) * w * 0.86, (0.4 + 2.6 * k) * (0.4 + 0.6 * i / 16)]; }); hrStroke(q, F, SRN_S5, 0.24 - 0.1 * k, 9 + Math.floor(t * 18) % 3, 1); const K = SRN_PIC.tex['2' + (o.k == null ? 1 : o.k)]; if (K && k < 0.08) { const f = K.top[Math.floor(t * 8) % 3], [x, y] = P[16]; q.drawImage(f, Math.round(x - f.width / 2), Math.round(y) - 30); } else srnHead(q, P[16][0], P[16][1], G[15], w * 0.96, 10 + 30 * k, t, o.sd || 5, SRN_S5); }
    if (o.grow && z < 0.1) hrSpray(q, [[A[0], w * 1.8, 11 + 5 * Math.sin(t * 20), 0, 0.3]], A[1] + 4, SRN_S5, { seed: Math.floor(t * 9) % 5 });
  });
  // all along where it lies
  sfkStand(T, 0.62, 4.9e5, (q, s, t) => { const u = s / 0.62, { P } = lay(t, 0), up = Math.sin(Math.PI * Math.pow(u, 0.45)); for (let j = 0; j < 7; j++) { const h = m => hash2(j, m, (o.sd || 3) + 49), [x, y] = P[4 + Math.round(j * 1.7)]; hrSpray(q, [[x, 15 + 5 * h(1), (22 + 26 * h(2)) * up, 22 * (h(3) - 0.5), 0.12 + 0.86 * Math.pow(u, 1.2)]], y + 6, SRN_S5, { seed: j + 3 }); } });
}
function srnHigh(X, a) {
  const V = View, F = V.F, S = a.sf, T0 = X.T0, v = X.av, B = a.blows, R = S.R0, T = i => T0 + S.T[i], P = (n, s, o) => X.play(n, T0 + s, o), at = b => () => { const g = srnTo(b.tgt || a.target); return [g.x - 5, g.y + 1]; }; srnWork(true); S.dips = [];
  a6Pic(T0 + 0.3, S.TF + 2.3, 'back', (C, _, t) => srnHighPic(C, a, v, t)); const cols = srnRows(S), near = x => cols.filter(c => c.r === 2 && c.x < 300 && !c.ship).reduce((m, c) => (Math.abs(c.x + c.w / 2 - x) < Math.abs(m.x + m.w / 2 - x) ? c : m)), topOf = (c, s) => { const z = Math.min(s, S.shut), [m, p] = srnLoud(a, z); return [c.x + c.w / 2, c.y0 - srnTall(a, c, s, m, p) + 6]; };
  // the two she holds
  for (const i of [0, 3]) { const b = B[i], N = srnSing(X, a, b, i, i ? 440 : 330), c = near(clamp((b.tgt || a.target).x - 14, 10, 250)), n1 = b.srnH.t1 - T0, A = topOf(c, n1); S.dips.push({ c, t0: n1, t1: S.T[i] + 0.3 }); srnSlab(T(i), SRN_LAG - 0.01, () => A, at(b), { id: 'h', up: 44, c1x: 8, c2x: -6, w0: 13, w1: 21, sd: 7 + i }); void N; }
  // the two she doesn't: one line, and one of them goes over. The first's already standing there behind the rail, the second gets up out of the water at the bow
  { const b = B[1], c = near(clamp((b.tgt || a.target).x - 104, 0, 150)), x = c.x + c.w / 2; S.dips.push({ c, t0: S.T[1] - 0.98, t1: S.T[1] + 0.4, cut: true }); srnBolt(v, 0.3, T(1), () => b.tgt || a.target, false, { b: () => b, sd: 21 }); srnFell(T(1), [x, 190], at(b), { id: 'n1', L0: () => Math.max(60, 190 - topOf(c, S.T[1] - 1)[1]), w: c.w / 2, k: c.k, sd: 3 }); }
  { const b = B[2]; srnBolt(v, 0.3, T(2), () => b.tgt || a.target, true, { b: () => b, T: SRN_V5, sd: 27 }); srnFell(T(2), [398, 304], at(b), { id: 'n2', grow: true, w: 16, sd: 9 }); }
  // all of it
  sfkHush(F, T0 + S.shut, T0 + S.drop, 0); sfkStand(T0 + S.drop, S.TF - S.drop + 0.6, 4.4e5, (q, s, t) => srnDownPic(q, a, t, false)); sfkStand(T0 + S.drop, S.TF - S.drop + 0.6, 5.2e5, (q, s, t) => srnDownPic(q, a, t, true));
  // the drops coming off the top of it, while there's nothing else to hear
  sfkStand(T0 + S.shut, S.drop - S.shut + 0.2, 4.6e5, (q, s) => { for (let i = 0; i < 16; i++) { const h = k => hash2(i, k, 651), z = s - 1.3 * h(1); if (z < 0) continue; const x = h(2) * 640, y = 20 + 80 * h(3) + 40 * z + 300 * z * z, fl = x < 340 ? 190 + 130 * h(4) : 180 + 120 * h(4); if (y < fl) srnR(q, x, y, 1, 3 + Math.round(5 * z), i & 1 ? '#b8f0d4' : '#f4fff0'); else if (y < fl + 46) { const k = (y - fl) / 46; srnR(q, x - 2 - 7 * k, fl, 5 + 14 * k, 1, k < 0.5 ? '#b8f0d4' : '#3c9c94'); } } });
  P('srnRise', S.rise[0], { k: 0.7 }); P('srnRise', S.rise[1], { k: 0.85 }); P('srnRise', S.rise[2], { k: 1.05 }); P('srnGo', S.up, { d: srnSpn(S.shut - S.up) }); P('srnShut', S.shut); P('srnDrip', S.shut + 0.42); P('srnCreak', S.shut + 0.6 * (S.drop - S.shut)); P('srnDown', S.drop + 0.1); X.light(150, 150, 300, T0 + 0.9, 0.34, S.shut - 0.9, [90, 230, 200]); V.lights[V.lights.length - 1].in = 1.3; X.light(R.cx, R.cy - 30, 240, T0 + S.TF, 0.26, 0.5, [120, 230, 210]);
}
function srnHighDown(X, a) {
  const S = a.sf, R = S.R0, T = X.T0 + S.TF; X.play('srnSlap', T, { g: 1.3 }); X.shake(T, srnCalm() ? 0 : 13, 0.7); const W = Math.max(110, (R.x1 - R.x0) / 2 + 90), cx = Math.max(150, R.cx);
  // one bank of white, all along the row, and then it runs off the boards
  sfkStand(T - 0.02, 1.15, 5.3e5, (q, s) => { const k = s / 1.15, up = Math.sin(Math.PI * Math.pow(k, 0.42)), g = clamp((k - 0.22) / 0.78, 0, 1), P = []; for (let i = 0; i < 9; i++) { const f = (i - 4) / 4, h = z => hash2(i, z, 661); P.push([cx + f * W * (1 + 0.35 * k), 34 + 16 * h(1), (70 + 92 * h(2)) * up * (1 - 0.2 * Math.abs(f)), f * 44 * (0.4 + k), 0.14 + 0.84 * g]); } hrSpray(q, P, R.cy + 30, SRN_S5, { seed: 13 }); hrSpray(q, P.filter((_, i) => i % 2 === 0).map(p => [p[0] + 17, p[1] * 0.7, p[2] * 0.6, p[3], p[4]]), R.cy + 60, SRN_D5, { seed: 17 }); });
  sfkStand(T, 2.3, -2e5, (q, s) => srnSheet(q, 190, 282, 420, 150, s / 2.3, 31, { on: srnOnDeck, flow: 150, rim: 0 })); srnRain(cx, R.cy, T + 0.35, W, 90, 71, 1.5); srnRain(500, 290, T + 0.3, 130, 30, 77, 1.2);
}

// ================================================================ what each one looks and sounds like
ART.siren.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, v = X.av, B = a.blows, T0 = X.T0, F = V.F; if (!S || !v) return;
  if (due('on', T0)) {
    srnWork(true); if (a.id === 'srnOne') { const N = srnSing(X, a, B[0], 0, 440); srnTower(N, B[0].L, { h1: 112 }); X.play('srnRise', N.t0 - 0.1, { k: 0.8 }); }
    if (a.id === 'srnTwo') B.forEach((b, i) => { const N = srnSing(X, a, b, i, i ? 554 : 392); srnTower(N, b.L, { h0: i ? 66 : 50, h1: i ? 116 : 96, sd: i * 9, off: i ? () => B[0].tgt || a.target : null }); if (!i) X.play('srnRise', N.t0 - 0.1, { k: 0.8 }); });
    if (a.id === 'srnCome') { const W = S.walk; sfkStand(T0 + 0.3, W.t1, 4.7e5, (q, s, t) => srnLure(q, v, S, t, T0, W.w)); X.play('srnLure', T0 + 0.36, { d: srnSpn(W.t1 - 0.36) }); B.forEach((b, i) => srnSurge(X, a, b, i, b.L)); { const h = v.srnHR || { x: v.x - 42, y: v.y - 80 }; X.light(h.x, h.y, 50, T0 + 0.4, 0.24, W.t1, [110, 255, 214]); } }
    if (a.id === 'srnBreath') srnBreathFx(X, a);
    if (a.id === 'srnFin') srnHigh(X, a);
  }
  if (a.id === 'srnCome') { const W = S.walk, w = V.of(W.w), q = t - T0; if (w) { const busy = w.u.down || B.some(b => (b.tgt || a.target) === W.w && t > b.L - 0.03 && t < b.L + 0.46) || (w.react && t - w.react.t0 < 0.3); if (q > W.t0 && q < W.t1 - 0.03 && !busy) { if (!w.run || w.run.srn !== a) w.run = { t0: t, dur: W.t1 - q, from: 0, to: SRN_WALK.to, srn: a }; } else if (w.run && w.run.srn === a) w.run = null; } }
  B.forEach((b, i) => X.hit(i, (h, x, y, out, tv) => {
    const L = h.L, fy = tv.u.y, gx = tv.x; if (h.def.srnAll) { if (due('all', L)) srnHighDown(X, a); return; }
    if (a.id === 'srnCome') { X.play('srnSlap', L, { g: out ? 0.4 : 0.6, k: 1.3 }); X.shake(L, srnCalm() ? 0 : out ? 2 : 5, 0.2); srnRain(gx, fy, L + 0.06, 40, 14, 60 + i, 0.6); return; }
    if (a.id === 'srnBreath') { X.play('srnSlap', L, { g: out ? 0.8 : 1.1 }); X.shake(L, srnCalm() ? 0 : out ? 5 : 12, 0.4); srnRain(gx - 30, fy, L + 0.12, 90, 34, 60, 0.9); return; }
    srnLand(X, h, L, gx, fy, h.srnH ? 1 : 0.85, out);
  }));
};
function srnBreathFx(X, a) {
  const V = View, F = V.F, S = a.sf, T0 = X.T0, v = X.av, b = a.blows[0], h = () => b.tgt || a.target, G = T0 + S.go, L = b.L, D = L - G; sfkHush(F, T0 + 0.5, G, 0.02);
  // it all runs in to her feet first
  sfkStand(T0 + 0.2, S.hush, -1.5e5, (q, s) => { const e = s / S.hush; for (let i = 0; i < 90; i++) { const n = k => hash2(i, k, 681), z = clamp((e - 0.45 * n(1)) / 0.55, 0, 1); if (z <= 0 || z >= 1) continue; const th = n(2) * TAU, r = (60 + 190 * n(3)) * (1 - Math.pow(z, 1.7)), x = v.x + Math.cos(th) * r, y = v.y + 1 + Math.sin(th) * r * 0.29, w = 3 + 13 * n(4) * (0.4 + z); if (typeof FLEET !== 'undefined' && x < FLEET.edge(y) + 10 || y < 156) continue; srnR(q, x - w / 2, y, w, 1, z < 0.3 ? '#28527c' : z < 0.75 ? '#7cbcc8' : '#f0fff4'); } });
  a6Pic(T0 + S.hush - 0.45, S.go - S.hush + 2.3, 'back', (C, s, t) => srnGlass(C, smooth(clamp(s / 0.4, 0, 1)) * (1 - smooth(clamp((t - G - 0.4) / 1.3, 0, 1))), t > G ? clamp((t - G) / 0.5, 0, 1.6) : 0, t));
  // there. It tears the sea open on the way
  const x0 = v.x - 60, xT = () => { const g = V.of(h()); return (g ? g.x : h().x) + 6; }; let xt = null; const Xof = t => { if (xt == null) xt = xT(); const k = (t - G) / D; return k < 1 ? lerp(x0, xt, 0.42 * k + 0.58 * k * k) : xt - (t - L) * 900; };
  sfkStand(G - 0.02, D + 0.42, 5e5, (q, s, t) => { const x = Xof(t), k = smooth(clamp((t - G) / 0.1, 0, 1)), cut = b.grade && b.grade !== 'miss' && b.key !== 'dodge' ? 0.4 : 0; if (x > -90) srnWall(q, x, t, s, 0.55 + 0.45 * k, 3 + Math.floor(t * 24) % 4, clamp((t - L) / 0.36, 0, 1) * (0.5 + cut)); });
  sfkStand(G, D + 0.95, () => Math.max(v.y, h().y) + 3, (q, s, t) => { const y1 = h().y + 4, P = [], n = 15; for (let i = 0; i < n; i++) { const f = i / (n - 1), x = lerp(x0, (xt == null ? 260 : xt) - 60, f), age = t - G - D * Math.sqrt(Math.max(0, f * (x0 - (xt || 260) + 60) / Math.max(1, x0 - (xt || 260)))); if (age < 0) continue; const e = clamp(age / 0.6, 0, 1); P.push([x, 20 + 8 * hash2(i, 1, 5), (34 + 44 * hash2(i, 2, 5)) * Math.sin(Math.PI * Math.pow(Math.max(0.02, e), 0.45)), 14 * hash2(i, 3, 5), 0.15 + 0.85 * e, lerp(v.y + 4, y1, f)]); } for (const p of P) hrSpray(q, [p], p[5], SRN_S5, { seed: Math.round(p[0]) }); });
  X.play('srnIn', T0 + 0.12, { d: srnSpn(S.hush - 0.12) }); X.play('srnDrip', T0 + S.hush + 0.3); X.play('srnBlast', G, { d: srnSpn(D) }); X.light(v.x - 60, v.y - 90, 190, G, 0.3, 0.5, [120, 230, 210]); V.lights[V.lights.length - 1].in = 0.1;
}
// what a piece of it does where it hits: out to both sides and up, with them in the middle of it
FX_KINDS.srnCrown = (q, e, u) => { const R = e.R, W = R * (0.5 + 0.85 * easeOut(u)), up = Math.sin(Math.PI * Math.pow(Math.min(1, u), 0.4)), g = clamp((u - 0.2) / 0.8, 0, 1), d = e.dir < 0 ? 1 : 0.74, y = e.fy + 3; hrSpray(q, [[e.x - W * 0.7, W * 0.44, R * 1.5 * up * d, -(8 + 34 * u), 0.08 + 0.88 * g], [e.x + W * 0.7, W * 0.44, R * 1.5 * up * (1.74 - d), 8 + 34 * u, 0.08 + 0.88 * g], [e.x, W * 0.62, R * 0.42 * up, 0, 0.25 + 0.7 * g]], y, e.T || SRN_S5, { seed: e.seed }); };
// and what the big line leaves on them: torn off past them, all the height of them
FX_KINDS.srnRip = (q, e, u) => { const R = e.R, f = bxFade(u, 0.3), d = e.dir || -1, x = e.x + d * (8 + 46 * easeOut(u)), P = []; for (let i = 0; i <= 14; i++) { const k = i / 7 - 1; P.push([x - d * R * 0.5 * k * k, e.y - 6 + k * R * 1.2, (6 + 24 * Math.pow(1 - k * k, 0.7)) * (1 - 0.3 * u)]); } hrBlade(q, P, e.T || SRN_S5, f, e.seed, { side: d < 0 ? -1 : 1, bits: 12 }); };

// ================================================================ always there: her hair on the water, and what drips off her
function srnFloat(q, v, F, t) {
  const Z = v.srnFl || (v.srnFl = { c: null, at: -9 }); if (Math.abs(t - Z.at) > 0.09) {
    Z.at = t; if (!Z.c) [Z.c, Z.g] = srnCv(220, 64); const g = Z.g; g.clearRect(0, 0, 220, 64); const arr = F.arrive && F.arrive[v.u.id], gr = arr != null ? clamp((t - arr) / 1.3, 0, 1) : 1;
    for (let i = 0; i < 30; i++) { const h = k => hash2(i, k, 691), fr = i > 23, sg = fr ? -1 : 1, n = Math.round((fr ? 9 : 17) * gr * (0.55 + 0.45 * h(1))), T = t * (0.24 + 0.2 * h(5)); let x = 78 + (fr ? -8 - 14 * h(2) : 10 + 30 * h(2)), y = 24 + 7 * (h(3) - 0.3), th = (h(4) - 0.5) * 1.5 + (fr ? 0.3 : 0.1), c = i % 6 === 2 ? '#1c3444' : i % 9 === 4 ? '#3c6478' : '#02040a'; for (let j = 0; j < n; j++) { th += 0.34 * Math.sin(T * 2 + j * 0.62 + i * 1.7) + 0.05 * (h(6) - 0.5); const L = 6, X = x + Math.cos(th) * L * sg, Y = y + Math.sin(th) * L * 0.46; const m = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y), 1)), w = j < n * 0.4 ? 2 : 1; for (let k = 0; k < m; k++) srnR(g, lerp(x, X, k / m), lerp(y, Y, k / m), w, 1, c); x = X; y = Y; } }
  }
  const dn = v.u.down && v.fallT != null ? smooth(clamp((t - Math.max(v.fallT, v.fallShownT || 0) - 2.5) / 0.9, 0, 1)) : 0; if (dn >= 1) return; const X = Math.round(v.x) - 78, Y = Math.round(v.y) - 23; if (dn > 0) { for (let y = 0; y < 64; y++) if (hash2(y, 3, 695) > dn) q.drawImage(Z.c, 0, y, 220, 1, X, Y + y, 220, 1); } else q.drawImage(Z.c, X, Y);
  // now and then a drop off her fingers
  const z = t % 3.7; if (!v.u.down && v.srnHR && z < 1.1 && !(F.act && F.act.actor === v.u)) { const p = v.srnHR, y = p.y + 3 + 230 * z * z; if (y < v.y - 2) srnR(q, p.x, y, 1, 2 + Math.round(3 * z), '#b8f0d4'); else { const k = clamp((z - Math.sqrt(Math.max(0, v.y - 5 - p.y) / 230)) / 0.45, 0, 1); if (k < 1) for (const sg of [-1, 1]) srnR(q, p.x + sg * (2 + 9 * k) - 2, v.y - 1, 4, 1, k < 0.5 ? '#b8f0d4' : '#3c7c8c'); } }
}
function srnEach(v, F, t) {
  srnWork(); sfkProp(v, '!srnFloat', () => v.y - 0.6, (q, tt) => srnFloat(q, v, F, tt));
  // a guard that's being held stays up till it's let go, and if it's let go in time it stays up till the water's there
  const a = F.act; for (const h of View.vis) { const R = h.react; if (h.u.side !== 'hero' || !R || R.kind !== 'srnHold') continue; const b = R.b; if (!a || !srnIs(a.actor) || a.srnDn != null && b && !b.grade) continue; if (b && !b.grade && t < b.L + 0.1 && t >= b.srnH.t1 - 0.12) h.react = { kind: 'srnWait', t0: t, b }; else if (b && b.grade) h.react = { kind: 'guard', t0: t - 0.36 }; else h.react = { kind: 'guard', t0: t - 0.36 }; }
}
if (typeof REACT !== 'undefined') { REACT.srnHold = { life: 6, keys: [[0, 'idle'], [0.06, 'guard'], [5.8, 'guard'], [6, 'idle']] }; REACT.srnWait = { life: 0.62, keys: [[0, 'guard'], [0.5, 'guard'], [0.62, 'idle']] }; }
{
  const p0 = View.press; View.press = function (key, t) { const a = srnAct(this.F), b = srnNow(a); if (a && key === 'release') return; if (b && key === 'act') { const v = this.of(b.tgt || a.target); if (!v || (v.react && v.react.kind === 'srnHold')) return; v.react = { kind: 'srnHold', t0: t, b }; Sfx.play('guardTap'); const bl = this.bladeAt(v); Fx.star({ x: bl.x, y: bl.y, t0: t + 0.04, size: 3, life: 0.09 }); return; } return p0.apply(this, arguments); }; for (const k in p0) View.press[k] = p0[k];
  // and the line at the bottom of the screen says so
  if (typeof uiWrapLines === 'function') { const w0 = uiWrapLines; uiWrapLines = function (text, w, o) { if (typeof text === 'string' && text.includes(': block') && typeof View !== 'undefined' && View.F && srnNow(srnAct(View.F))) text = text.replace('  ·  block every hit clean to counter', '').replace(/(\S+): block/, 'Hold $1 while the lines keep coming, let go when they stop'); return w0.call(this, text, w, o); }; }
}

// ================================================================ how she comes, and how she goes
ARRIVE.siren = { len: 3.4, there: false, cam: { z: 0.3, dx: -20, dy: -20 }, keys: [[0, 'uA', 0], [1.5, 'uA', 0], [2.5, 'uB', 0.9], [3.4, 'idle', 0.8]], at: (v, s) => ({ dx: 0, dy: 128 * (1 - smooth(clamp((s - 0.75) / 1.9, 0, 1))) }), cues: [
  [0.02, (V, v, t) => { Sfx.play('srnDrip', 0.1); }],
  [0.7, (V, v, t) => { Sfx.play('srnUp', 0); sfkStand(t, 2.2, v.u.y + 0.4, (q, s) => { const e = s / 2.2, w = 34 * (1 - 0.3 * e); hrSpray(q, [[v.u.x - 6, w, 8 * Math.sin(Math.PI * Math.min(1, e * 1.1)), 0, 0.3 + 0.6 * e]], v.u.y + 3, SRN_D5, { seed: Math.floor(s * 9) % 4 }); for (let i = 0; i < 26; i++) { const h = k => hash2(i, k, 697), z = s - 1.6 * h(1); if (z < 0 || z > 0.6) continue; const y0 = v.u.y - 96 * smooth(clamp((s - 0.3) / 1.7, 0, 1)) * h(3), y = y0 + 220 * z * z; if (y < v.u.y) srnR(q, v.u.x + (h(2) - 0.45) * 46, y, 1, 2 + Math.round(4 * z), h(4) > 0.6 ? '#f4fff0' : '#7cd0c0'); } }); }],
  [2.7, () => Sfx.play('srnHum', 0, { d: 0.9 })]] };
FALL.siren = { len: 3.7, lie: 0, at: (v, s) => ({ dx: 0, dy: 136 * Math.pow(clamp((s - 1.05) / 2.1, 0, 1), 1.5) }), keys: [[0, 'hurt', 0.05, 'out'], [0.34, 'hurt', 0], [0.95, 'dA', 0.5], [1.7, 'dA', 0], [2.5, 'dB', 0.8], [3.7, 'dB', 0]], cues: [
  [0.4, () => Sfx.play('srnHum', 0, { d: 1.5, dn: 1 })], [1.0, (V, v, t) => { Sfx.play('srnUnder', 0); sfkStand(t, 2.6, v.u.y + 0.4, (q, s) => { const e = s / 2.6; hrSpray(q, [[v.u.x - 4, 36 * (1 - 0.6 * e), 9 * Math.sin(Math.PI * e), 0, 0.35 + 0.6 * e]], v.u.y + 3, SRN_D5, { seed: Math.floor(s * 8) % 4 }); for (let j = 0; j < 3; j++) { const u = clamp((s - 0.7 * j) / 1.4, 0, 1); if (u <= 0 || u >= 1) continue; const r = 16 + 70 * Math.pow(u, 0.7); for (let i = 0; i < 60; i++) { const an = i / 60 * TAU; if (hash2(i >> 1, j, 699) < 0.3 + 0.7 * u) continue; srnR(q, v.u.x + Math.cos(an) * r, v.u.y + 1 + Math.sin(an) * r * 0.26, 3, 1, u < 0.4 ? '#a8e4cc' : '#1c6c74'); } } }); }], [3.3, () => Sfx.play('srnDrip', 0)]] };
if (typeof clbIcons === 'function') clbIcons(A => { A.srnNote = { pal: { w: '#f0fff4', c: '#98e8cc', d: '#3c9c94' }, rows: ['...d..c', '..d..c.', '.d..c.w', '.d..c.w', '.d..c.w', '..d..c.', '...d..c'] }; });

// ================================================================ what you hear
// her voice: a thin reed of a sound through the shape of a mouth, and it lasts exactly as long as it's told to (d, in real seconds). f to f1: how high. fade: it dies away; without it, it's cut off dead
function srnSingOut(S, t, o = {}) {
  const ac = S.ac, d = Math.max(0.1, o.d || 1), f0 = o.f || 440, f1 = o.f1 || f0, g = ac.createGain(), pk = 0.95 * (o.g || 1), end = t + d; g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk * 0.5, t + Math.min(0.09, d * 0.3)); if (o.fade) { g.gain.linearRampToValueAtTime(pk, t + d * 0.4); g.gain.linearRampToValueAtTime(0, end); } else { g.gain.linearRampToValueAtTime(pk, end - 0.014); g.gain.linearRampToValueAtTime(0, end); }
  const lfo = ac.createOscillator(), ld = ac.createGain(), mix = ac.createGain(); lfo.frequency.value = 5.2; ld.gain.setValueAtTime(0, t); ld.gain.linearRampToValueAtTime(f0 * 0.012, t + Math.min(0.55, d * 0.6)); lfo.connect(ld); lfo.start(t); lfo.stop(end + 0.05);
  for (const [m, k, ty] of [[1, 0.5, 'sawtooth'], [1.0036, 0.34, 'sawtooth'], [0.5, 0.2, 'triangle'], [2, 0.12, 'triangle']]) { const q = ac.createOscillator(), a = ac.createGain(); q.type = ty; q.frequency.setValueAtTime(f0 * m, t); if (f1 !== f0) q.frequency.exponentialRampToValueAtTime(f1 * m, end); ld.connect(q.frequency); a.gain.value = k; q.connect(a); a.connect(mix); q.start(t); q.stop(end + 0.05); }
  for (const [c0, c1, Q, k] of [[430, 660, 5, 1], [880, 1200, 8, 0.7], [2650, 2850, 10, 0.32], [3500, 3600, 10, 0.16]]) { const b = ac.createBiquadFilter(), a = ac.createGain(); b.type = 'bandpass'; b.Q.value = Q; b.frequency.setValueAtTime(c0, t); b.frequency.linearRampToValueAtTime(c1, end); a.gain.value = k; mix.connect(b); b.connect(a); a.connect(g); } S._to(g, o.pan == null ? 0.2 : o.pan, o.air == null ? 0.5 : o.air);
}
Object.assign(SOUNDS, {
  srnNote(S, t, o = {}) { const d = Math.max(0.12, o.d || 1), f = o.f || 440; srnSingOut(S, t, { d, f, g: o.v ? 0.8 : 1, pan: o.v ? -0.05 : 0.25 }); S.noise(t, d, { filter: 'lowpass', f0: 90, f1: 300, q: 1.2, gain: 0.3, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: f / 8, f1: f / 8 * 1.06, gain: 0.14, attack: d * 0.6 }); },
  srnStop(S, t) { S.noise(t, 0.16, { filter: 'highpass', f0: 5200, f1: 8000, q: 0.7, gain: 0.09, attack: 0.002 }); for (let i = 0; i < 5; i++) S.drop(t + 0.03 + i * 0.045, 1500 - i * 140, 0.05); },
  srnRise(S, t, o = {}) { const k = o.k || 1; S.noise(t, 1.15, { filter: 'lowpass', f0: 110, f1: 700 * k, q: 0.9, gain: 0.32 * k, attack: 0.5 }); S.noise(t + 0.1, 0.95, { filter: 'bandpass', f0: 480, f1: 1500, q: 0.6, gain: 0.08 * k, attack: 0.45, air: 0.4 }); S.tone(t, 1.15, { type: 'sine', f0: 36, f1: 60, gain: 0.24 * k, attack: 0.4 }); },
  srnSlap(S, t, o = {}) { const g = o.g == null ? 1 : o.g, k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 36, dur: 0.28, gain: 0.7 * g }); S.noise(t, 0.08, { filter: 'lowpass', f0: 4200 * k, f1: 900, q: 0.6, gain: 0.7 * g, attack: 0.001 }); S.noise(t + 0.02, 0.7, { filter: 'bandpass', f0: 1800 * k, f1: 420, q: 0.5, gain: 0.32 * g, attack: 0.012, air: 0.4 }); for (let i = 0; i < 4; i++) S.drop(t + 0.22 + i * 0.08, 800 + 190 * i, 0.014 * g); },
  srnSurge(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.98, { filter: 'bandpass', f0: 240, f1: 1200, q: 0.6, gain: 0.42 * g, attack: 0.48, pan: -0.5, air: 0.3 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 90, f1: 340, q: 0.8, gain: 0.46 * g, attack: 0.46, pan: -0.4 }); },
  srnLure(S, t, o = {}) { const d = o.d || 2; srnSingOut(S, t, { d: d * 0.52, f: 523, f1: 494, g: 0.62, fade: true }); srnSingOut(S, t + d * 0.44, { d: d * 0.56, f: 392, f1: 370, g: 0.68, fade: true }); },
  srnIn(S, t, o = {}) { const d = o.d || 0.9; S.noise(t, d + 0.05, { filter: 'bandpass', f0: 420, f1: 2900, q: 1.1, gain: 0.11, attack: d * 0.86, air: 0.4 }); S.tone(t, d, { type: 'sine', f0: 70, f1: 44, gain: 0.12, attack: d * 0.6 }); },
  srnBlast(S, t, o = {}) { const d = (o.d || 0.36) + 0.16; srnSingOut(S, t, { d, f: 784, f1: 988, g: 0.9 }); srnSingOut(S, t, { d, f: 587, f1: 740, g: 0.55, pan: -0.2 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 2600, f1: 260, q: 0.7, gain: 0.6, attack: 0.02, air: 0.4 }); S.thump(t, { f0: 90, f1: 30, dur: 0.4, gain: 0.74 }); S.noise(t + 0.04, 0.5, { filter: 'bandpass', f0: 700, f1: 3200, q: 0.7, gain: 0.18, attack: 0.3 }); },
  srnDrip(S, t) { S.drop(t, 860, 0.09); S.tone(t + 0.012, 0.42, { type: 'sine', f0: 1490, f1: 1476, gain: 0.02, attack: 0.004, air: 0.9 }); },
  srnGo(S, t, o = {}) { const d = o.d || 1; srnSingOut(S, t, { d, f: 440, f1: 1174, g: 0.8 }); srnSingOut(S, t, { d, f: 330, f1: 880, g: 0.45, pan: -0.25 }); S.noise(t, d, { filter: 'lowpass', f0: 160, f1: 1500, q: 0.8, gain: 0.34, attack: d * 0.85 }); S.tone(t, d, { type: 'sine', f0: 44, f1: 82, gain: 0.26, attack: d * 0.8 }); },
  srnShut(S, t) { S.noise(t, 0.045, { filter: 'lowpass', f0: 1300, f1: 400, q: 0.8, gain: 0.3, attack: 0.002 }); },
  srnCreak(S, t) { for (let i = 0; i < 11; i++) S.burst(t + 0.052 * i + 0.012 * Math.sin(i * 2.3), { dur: 0.03, f: 330 + 26 * i + 40 * Math.sin(i * 1.7), q: 4, gain: 2 }); },
  srnDown(S, t) { S.noise(t, 2.9, { filter: 'lowpass', f0: 200, f1: 1500, q: 0.6, gain: 0.85, attack: 0.55 }); S.noise(t + 0.1, 2.6, { filter: 'bandpass', f0: 500, f1: 1900, q: 0.5, gain: 0.34, attack: 0.5, air: 0.5 }); S.tone(t, 2.5, { type: 'sine', f0: 62, f1: 27, gain: 0.42, attack: 0.4 }); for (let i = 0; i < 6; i++) S.thump(t + 0.46 + 0.11 * i, { f0: 96 - 7 * i, f1: 28, dur: 0.34, gain: 0.55 }); for (let i = 0; i < 9; i++) S.drop(t + 1.5 + 0.13 * i, 700 + 130 * (i % 4), 0.016); },
  srnUp(S, t) { S.noise(t, 1.9, { filter: 'bandpass', f0: 300, f1: 1100, q: 0.7, gain: 0.32, attack: 0.7, air: 0.4 }); for (let i = 0; i < 9; i++) S.drop(t + 0.5 + 0.15 * i, 620 + 170 * (i % 5), 0.05); },
  srnHum(S, t, o = {}) { srnSingOut(S, t, { d: o.d || 1, f: o.dn ? 392 : 440, f1: o.dn ? 262 : 440, g: 0.66, fade: true }); },
  srnUnder(S, t) { S.noise(t, 2.1, { filter: 'lowpass', f0: 1300, f1: 150, q: 0.8, gain: 0.4, attack: 0.3 }); for (let i = 0; i < 10; i++) S.drop(t + 0.6 + 0.13 * i, 640 - 40 * i, 0.06); },
});
