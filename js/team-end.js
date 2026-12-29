'use strict';
// THE KNIGHT'S PART OF THE TEAM MOVE (2026-12-27, docs/plan/89-pair-moves-storm.md, "The team move"). It stands up, pushes the black bars open with its
// wings, looks down at them, and then what every one of them gave it runs together up its sword and becomes one blade as long as the sky is high.
//   hero, look           all of it at once, and the look (the way up it is js/team-climb.js)
//   swing                the five colours, the braid, the blade, and the blow
//   ink, over            whose blow it is; then from behind it, the cut going all the way to the edge of the world and the sunset behind the night (js/team-dusk.js)
// The pictures of the knight itself are js/team-knight.js. OFS (js/team.js) plays these by the name of the part of the film they belong to.

const OFE = {
  // the knight's own picture with a breath in it: everything over row hip comes up by as many pixels as up says, a little more the higher it is
  breath(q, shot, n, x, y, hip, up) {
    const e = Knight.get(shot + ':' + n); up = Math.round(up); if (!e || !e.c || up < 1) { ofuKn(q, shot, n, x, y); return; } q.imageSmoothingEnabled = false; const X = Math.round(x + e.x), Y = Math.round(y + e.y), b = clamp(hip - e.y, 1, e.h); if (e.h > b) q.drawImage(e.c, 0, b, e.w, e.h - b, X, Y + b, e.w, e.h - b);
    for (let s = 1; s <= up; s++) { const r1 = b - (s - 1) * 22, r0 = s === up ? 0 : Math.max(0, r1 - 22); if (r1 <= r0) break; q.drawImage(e.c, 0, r0, e.w, r1 - r0 + 1, X, Y + r0 - s, e.w, r1 - r0 + 1); }
  },
  // an enemy as it is now, dark with a lit edge, turned over by so many degrees. Its foot (or its side, when it's down) at (x, y)
  fallen(q, S, i, x, y, sc, deg, col, rim) { const v = View.of(S.foes[i]), L = S.J.L[i]; if (!v || !v.st || v.alpha === 0 || !L) return; const r = deg * D2R; OFS.edge(q, v, x, y + (L.lie ? Math.max(0, L.piv - 12) : 5) * sc * Math.abs(Math.sin(r)), sc, col, rim, { roll: r || 0.0001, piv: L.piv }); },
  // One of them for the picture of whose blow it is: all its own light and dark in that one's colours, a lit edge on the side the blow is, and nothing open in the
  // middle of it (a gap between a tusk and a jaw came out as a little square with a line round it). { c, x, y }: the picture, and the middle of it
  card(S, i, k) {
    const M = S.mem, K = M.cards || (M.cards = {}), key = k + i; if (K[key] !== undefined) return K[key]; const v = View.of(S.foes[i]), L = S.J.L[i]; if (!v || !v.st || v.alpha === 0 || !L) return K[key] = null; const R = Duo.ramp(OFU_R[k]), T = [R[0], R[1], R[1], R[2], R[4], R[5]], w = 300, h = 220, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); Duo.blit(g, v.st, w / 2, h - 34, { sc: Math.min(1, 84 / L.tall) });
    const im = g.getImageData(0, 0, w, h), B = im.data, D = new Uint32Array(B.buffer), n = w * h, on = new Uint8Array(n), Y = new Float32Array(n), st = [0]; let lo = 255, hi = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; for (let j = 0; j < n; j++) if (B[j * 4 + 3] > 90) { on[j] = 1; const y = Y[j] = B[j * 4] * 0.35 + B[j * 4 + 1] * 0.5 + B[j * 4 + 2] * 0.15, X = j % w, W = (j / w) | 0; if (y < lo) lo = y; if (y > hi) hi = y; if (X < x0) x0 = X; if (X > x1) x1 = X; if (W < y0) y0 = W; if (W > y1) y1 = W; } if (x1 <= x0) return K[key] = null;
    on[0] = 2; while (st.length) { const j = st.pop(), x = j % w; if (x > 0 && !on[j - 1]) { on[j - 1] = 2; st.push(j - 1); } if (x < w - 1 && !on[j + 1]) { on[j + 1] = 2; st.push(j + 1); } if (j >= w && !on[j - w]) { on[j - w] = 2; st.push(j - w); } if (j < n - w && !on[j + w]) { on[j + w] = 2; st.push(j + w); } }
    for (let j = 0; j < n; j++) { const x = j % w, out = d => on[j + d] === 2; if (on[j] === 2) { D[j] = j > w && j < n - w && x > 0 && x < w - 1 && (on[j - 1] !== 2 || on[j + 1] !== 2 || on[j - w] !== 2 || on[j + w] !== 2) ? R[0] : 0; continue; } if (out(-w) || out(-1) && (j & 1)) { D[j] = R[6]; continue; } if (out(-w * 2) || out(-1)) { D[j] = R[4]; continue; } D[j] = on[j] === 1 ? T[clamp(Math.floor(((Y[j] - lo) / Math.max(1, hi - lo)) ** 0.75 * 6 + (bayer(x, (j / w) | 0) - 0.5) * 0.6), 0, 5)] : R[0]; }
    g.putImageData(im, 0, 0); return K[key] = { c, x: Math.round((x0 + x1) / 2), y: Math.round((y0 + y1) / 2) };
  },
  // ---------------------------------------------------------------- the great blade
  // Its hilt at (x, y), pointing along ang (radians), L long and w half as wide: gold, with fire down the groove of it and the five of them in that. o:
  //   form 0 .. 1    how far it has set (0: still white hot)     floor    nothing of it is drawn below that line     hz
  GOLD: ['#6e2a18', '#b85a28', '#e8983c', '#ffc868', '#ffe8b0', '#fff8e4'], COPPER: ['#24080e', '#451420', '#742a22', '#a8502c', '#d8843c'],
  // what is in the groove at (a along it, b across it, half as wide as g): fire, and one vein in it, that is one of the five of them after another
  weave(a, b, g, t, C, F, len = 74, v = 150) { const s = (a - t * v) / len, n = Math.floor(s), f = s - n, j = ((n % C.length) + C.length) % C.length, k = len > 100 ? 1 : 0, r = g * ((k ? 0.12 : 0.34) + (k ? 0.74 : 0.3) * Duo.nz(a * (k ? 0.05 : 0.11) - t * 6, b * 0.12 + 5)) * Math.sin(Math.PI * f) ** 0.6, d = Math.abs(b - g * ((k ? 0.16 : 0.34) * Math.sin(a * (k ? 0.03 : 0.055) - t * 3) + (k ? 0.9 : 0.22) * (Duo.nz(a * (k ? 0.028 : 0.05) - t * 3, 12) - 0.5))); if (d < r && r > 0.7) { const l = k ? (Duo.nz(a * 0.05 - t * 8, b * 0.55 + 21) - 0.5) * 3 : 0; return C[j][clamp(Math.floor((d < r * 0.42 ? 5.3 : d < r * 0.8 ? 4.4 : 3.4) + l), 3, 5)]; } return F[clamp(Math.floor(1.5 + 3.9 * Duo.nz(a * 0.055 - t * 7, b * (3.4 / Math.max(3, g)) + 3) - (d < r + 1.2 ? 1 : 0)), 1, 5)]; },
  great(q, name, T, x, y, ang, L, w, RR, o = {}) {
    if (L < 8) return; const c = Math.cos(ang), s = Math.sin(ang), form = o.form == null ? 1 : o.form, C = RR.map(R => Duo.ramp(R)), F = Duo.ramp(OFU_R.fire), OUT = Duo.hex('#14060e'), HOT = Duo.ramp(['#e8842c', '#ffb84c', '#ffd880', '#fff0c0', '#ffffff']), G = Duo.ramp(this.GOLD), K = Duo.ramp(this.COPPER), lit = -c * 0.86 + s * 0.4 > 0 ? 1 : -1, W = w * 1.5 + 3, floor = o.floor == null ? 999 : o.floor;
    const xs = [x, x + c * L], ys = [y, y + s * L], x0 = Math.min(...xs) - W, x1 = Math.max(...xs) + W, y0 = Math.min(...ys) - W, y1 = Math.min(floor, Math.max(...ys) + W), gl = (T * 520) % (L * 2.2); Duo.cel(q, name, T, o.hz || 24, x0, y0, x1 - x0, y1 - y0, (X, Y, t) => {
      const dx = X + 0.5 - x, dy = Y + 0.5 - y, a = dx * c + dy * s; if (a < 0 || a > L) return 0; const b = -dx * s + dy * c, ab = b < 0 ? -b : b; if (ab > W) return 0; const u = a / L, z = a / w;
      // a waist, two barbs over it, then straight, then the point
      const hw = w * (z < 0.7 ? 0.62 + 0.2 * z : z < 1.5 ? 0.76 + 0.7 * (1.5 - z) / 0.8 : u < 0.8 ? 0.84 + 0.16 * smooth(clamp((z - 1.5) / 6, 0, 1)) : (1 - ((u - 0.8) / 0.2) ** 1.8)); if (ab > hw + 1.5) return 0; if (ab > hw) return OUT;
      const e = ab / Math.max(1, hw), side = b * lit < 0 ? 1 : 0; if (form < 1) { const m = Duo.nz(a * 0.05 + 3, b * 0.12 + t * 3); if (m > form * 1.25) { const gw = w * 0.36 * (u < 0.86 ? 1 : Math.max(0, 1 - (u - 0.86) / 0.1)); return HOT[clamp(Math.floor(0.9 + (side ? 1.5 : 0.2) + (ab < gw && z > 1.1 ? 2.2 : 0) + (e > 0.86 ? 1.4 : 0) + (m - 0.5) * 2.4 + (Duo.nz(a * 0.05 - t * 9, b * 0.2 + 4) - 0.5) * 1.6 + (bayer(X, Y) - 0.5) * 0.5), 0, 4)]; } }
      const gr = w * 0.4 * (u < 0.86 ? 1 : 1 - (u - 0.86) / 0.1), gm = Math.abs(a + b * 0.6 - gl) < 8 ? 1 : 0; if (ab < gr && z > 1.1) { if (gr - ab < 1.1) return side ? K[0] : G[2]; return this.weave(a, b, gr - 1, t, C, F); }
      const st = Duo.nz(a * 0.035, b * 1.1) - 0.5, rl = a % 46 < 1.4 && e < 0.86 ? -1 : 0; if (side) return G[clamp(Math.floor((e > 0.87 ? 4 : 2.5 + (1 - e) * 0.7 + st * 1.4) + gm + rl + (bayer(X, Y) - 0.5) * 0.4), 0, 5)]; return K[clamp(Math.floor((e > 0.87 ? 3.2 : 1.6 - (1 - e) * 0.8 + st * 1.2) + gm + rl + (bayer(X, Y) - 0.5) * 0.4), 0, 4)];
    });
  },
  // the same blade lying on the land, from its hands to the edge of the world. k: how much of that. hot: it is about to go
  laid(q, T, k, hot) {
    const { vx, vy, sx, sy } = OFD, F = Duo.ramp(OFU_R.fire), OUT = Duo.hex('#14060e'), G = Duo.ramp(this.GOLD), K = Duo.ramp(this.COPPER), y0 = lerp(sy, vy + 2, k); Duo.cel(q, 'ofeLaid', T, 24, sx - 40, y0, vx - sx + 80, sy - y0 + 6, (x, y, t) => {
      const d = y + 0.5 - vy; if (d < 1.5) return 0; const c = vx + (sx - vx) * d / (sy - vy), hw = d * 0.12 * Math.min(1, (sy + 6 - y) / 7), b = x + 0.5 - c, ab = Math.abs(b); if (ab > hw + 1.2) return 0; if (ab > hw) return OUT; const e = ab / hw, side = b < 0 ? 1 : 0, a = 9000 / d; if (e < 0.42 && hw > 3) return e > 0.36 ? (side ? K[0] : G[2]) : F[clamp(Math.floor(2.4 + 3.6 * Duo.nz(a * 0.05 - t * 7, b * 0.5 + 3)), 2, hot ? 6 : 5)];
      return side ? G[clamp((e > 0.85 ? 4 : 2) + (hot ? 1 : 0), 0, 5)] : K[clamp((e > 0.85 ? 3 : 1) + (hot ? 1 : 0), 0, 4)];
    });
  },
  // where each of them's own part of the knight is
  FEED: { hero: ['heart', 0, 26, -30], mage: ['neck', -6, 6, -46], duelist: ['shoulder', 0, 0, 34], archer: ['wingWristR', 0, 0, -60], healer: ['lantern', 0, 0, 44] },

  // ---------------------------------------------------------------- the land it stands in, seen from the side: woods with trees no bigger than its rivets
  plainY: x => 330 + 3 * Math.sin(x * 0.021 + 1) + 2 * Math.sin(x * 0.06),
  plain: () => ofuStill('plain', g => {
    const F = Duo.ramp(['#0a0f24', '#111936', '#1b2549', '#2b3768']), M = Duo.ramp(['#070c1a', '#0c1424', '#13202e', '#1e3038', '#30484a']), N = Duo.ramp(['#04070e', '#080e16', '#0e181e', '#16252a', '#22383a', '#3a5450']); Duo.raster(g, -8, 200, AW + 16, AH - 192, (x, y) => {
      const n0 = OFE.plainY(x), tr = 4.5 * Math.abs(Math.sin(x * 0.9 + 2 * Duo.nz(x * 0.1, 3))) * (Duo.nz(x * 0.045, 8) > 0.42 ? 1 : 0.2), n1 = 303 + 9 * Math.sin(x * 0.013 + 2) + 8 * (Duo.nz(x * 0.03, 12) - 0.5) - tr * 0.8, n2 = 268 + 22 * Math.sin(x * 0.0105 + 3.6) + 40 * (Duo.nz(x * 0.019, 5) - 0.5) + 8 * (Duo.nz(x * 0.09, 6) - 0.5);
      if (y >= n0 - tr) { if (y < n0) return N[1]; const d = y - n0; if (d < 1.3) return N[5]; return N[clamp(Math.floor(3.4 - d * 0.1 + 1.8 * (Duo.nz(x * 0.3, y * 0.4) - 0.5) + (bayer(x, y) - 0.5) * 0.5), 0, 4)]; }
      if (y >= n1) { const d = y - n1; if (d < 1.2) return M[4]; const t = Duo.nz(x * 0.5, y * 0.6); return M[clamp(Math.floor(2.6 - d * 0.05 + 1.6 * (t - 0.5) + (bayer(x, y) - 0.5) * 0.5), 0, 3)]; } if (y >= n2) { const d = y - n2; return F[d < 1.2 ? 3 : clamp(Math.floor(1.8 - d * 0.03 + 1.2 * (Duo.nz(x * 0.1 + y * 0.05, y * 0.09) - 0.5) + (bayer(x, y) - 0.5) * 0.6), 0, 2)]; } return 0;
    });
  }),
  // a bank of cloud split where the blade goes through it, the two halves pushed g apart
  parted(q, c, x, y, g) { y = Math.round(y); if (g < 1) { q.drawImage(c, -8, y); return; } g = Math.round(g); for (let r = 0; r < c.height; r += 2) { if (y + r > AH + 9 || y + r < -12) continue; const h = Math.min(2, c.height - r), e = 0.5 + Math.min(1, g / 24), w = s => e * (26 * (Duo.nz(r * 0.045, s) - 0.5) - 9 * Math.abs(Math.sin(r * 0.11 + s + 2 * Duo.nz(r * 0.06, s + 4))) + 4), m = clamp(Math.round(x + 8 - w(3)), 1, c.width - 1), n = clamp(Math.round(x + 8 + w(9)), 1, c.width - 1); q.drawImage(c, 0, r, m, h, -8 - g, y + r, m, h); q.drawImage(c, n, r, c.width - n, h, n - 8 + g, y + r, c.width - n, h); } },
  // ---------------------------------------------------------------- the evening they sit down in
  pixels(W, H, x0, y0, f) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = f(x + x0, y + y0); g.putImageData(im, 0, 0); return c; },
  kept(name, f) { return ofuKept[name] || (ofuKept[name] = f.call(this)); },
  // the hill they camp on, in the same light: what's grass, what's bare earth and what's far away each get their own colours
  hillEve() { return this.kept('ofeHe', () => { const N = ofuHillPic(), W = N.width, H = N.height, src = new Uint32Array(N.getContext('2d').getImageData(0, 0, W, H).data.buffer), tp = new Int16Array(W).fill(H), far = (p, x, y) => p >>> 24 && y - 8 < ofuCrest(x - 8) && (p >> 16 & 255) > (p & 255), P = [['#18141e', '#241e28', '#36302a', '#544a2e', '#86703a', '#c89a48', '#f8cc78'], ['#24161e', '#3c2426', '#5e362c', '#8c5234', '#bc7c44', '#eeb46c'], ['#4a1c40', '#662644', '#b4503c', '#f0944c']].map(r => Duo.ramp(r)); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (far(src[y * W + x], x, y)) { tp[x] = y; break; }
    return this.pixels(W, H, 0, 0, (x, y) => { const p = src[y * W + x]; if (!(p >>> 24)) return 0; const r = p & 255, g = p >> 8 & 255, b = p >> 16 & 255, k = far(p, x, y) ? 2 : r > g + 4 ? 1 : 0; if (k === 2) { const e = y - tp[x], s = Math.exp(-(((x - 258) / 96) ** 2)), v = 0.55 + (e < 1.5 ? 0.9 + 1.6 * s : 0) + s * (2.7 * Math.exp(-e / 9) + 1.5 * (Duo.nz(x * 0.07, y * 0.24) - 0.5)) + (bayer(x, y) - 0.5) * 0.8 * Math.min(1, s * 4); return P[2][clamp(Math.floor(v), 0, 3)]; } const          // (the far hills: dark on this side, the sun behind them on their edge, and less of it the further off)
        l = (r + g * 1.3 + b * 0.7) / 765, w = 0.25 * Math.exp(-(((x - 258) / 170) ** 2)) * Math.exp(-Math.max(0, y - 238) / 40); return P[k][clamp(Math.floor((l * [2.3, 2.2][k] + w) * P[k].length), 0, P[k].length - 1)]; }); }); },
  bars(C, T) { return T < C.hero + 0.34 ? 1 : T < C.sit - 0.16 ? 1 - easeOut(clamp((T - C.hero - 0.34) / 0.12, 0, 1)) : smooth(clamp((T - C.sit + 0.16) / 0.16, 0, 1)); },
  LEN: { hero: 1.95, look: 1.8, swing: 3.5, over: 6.1 }, DOWN: 2.72, L: 344,
};

Object.assign(OFS, {
  // ---------------------------------------------------------------- and all of it: the wings go out, and the black bars with them
  five0() { return [[236, ofuLowY(236) + 1, 'ready'], [254, ofuLowY(254) + 2, 'ready'], [388, ofuLowY(388) + 2, 'ready', true, -1], [406, ofuLowY(406) + 2, 'ready', true, -1], [424, ofuLowY(424) + 1, 'ready', true, -1]]; },
  heroBack(q, T, S, C, W) {
    const d = T - C.hero, n = ofuStep(d, [0, 0.12, 0.24, 0.34, 0.4, 0.47, 0.56, 0.68]), L = ofuStep(d, [0, 0.8, 0.92, 1.05, 1.16, 1.25, 1.4, 1.5, 1.62, 1.74, 1.86]), up = d > 0.7 ? 1.6 - 1.6 * Math.cos((d - 0.7) * 4.6) : 0; ofuBank(q, T, 4 - 5 * d, 6, 0.12); OFE.breath(q, 'hero', n < 7 ? n : [7, 6, 5, 6, 7, 4, 7, 6, 5, 6, 7][L], -8, 14, 221, up);          // (its wings settle, beat once more, slowly, and settle; and it breathes)
    ofuPut(q, ofuLowPic(), 0, 40); Duo.rect(q, -9, 398, AW + 18, 20, '#060810'); q.save(); q.translate(0, 40); ofuLowGlow(q, T, 320, 240, 1); this.tiny(q, S, W, this.five0(), 0.36); q.restore();
    // what the wings throw out: the air itself, in two great curls along the ground, and feathers
    const e = d - 0.36; if (e > 0 && e < 0.9) { const u = easeOut(clamp(e / 0.6, 0, 1)), g = clamp((e - 0.25) / 0.6, 0, 1); for (const s of [-1, 1]) { const x = 320 + s * (90 + 250 * u); Duo.cel(q, 'ofeGst' + s, T, 20, x - 120, 268, 240, 90, null, { paint: (c, t) => { const B = []; for (let i = 0; i < 16; i++) { const a = i / 16; B.push([x - s * (a * 110 - 40) + 4 * Math.sin(t * 5 + i), 338 - 40 * Math.sin(Math.PI * (1 - a) * 0.8) * (0.6 + 0.4 * hash2(i, 1, 3553)) * (1 - 0.3 * g), 9 + 13 * (1 - a) * (0.6 + 0.5 * hash2(i, 2, 3553)), 5 * hash2(i, 3, 3553)]); } Duo.billow(c, B, ['#0c0a16', '#1c1626', '#362634', '#5e3a3a', '#985034', '#d8843c'], { light: [-s * 0.7, -0.4, 0.4], rough: 0.3, seed: 6 + s, eat: 0.12 + 0.95 * g }); } }); }
      if (h2(W, 'archer')) for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, 1, 3555), k = easeOut(clamp(e / 0.85, 0, 1)), x = 320 + s * (70 + (120 + 260 * h) * k), y = 150 + 120 * (hash2(i, 2, 3555) - 0.5) - 60 * k * hash2(i, 3, 3555) + 90 * e * e, a = i + e * 8 * s, l = 7 * (0.6 + 0.7 * h); Duo.poly(q, [[x + Math.cos(a) * l, y + Math.sin(a) * l], [x - Math.sin(a) * l * 0.3, y + Math.cos(a) * l * 0.3], [x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.sin(a) * l * 0.3, y - Math.cos(a) * l * 0.3]], OFU_R.archer[2 + i % 4]); } }
    ofuSparks(q, T * 1.5, 50, 3557, { speed: 90 });
  },
  // ---------------------------------------------------------------- it looks down. They stop where they are
  lookBack(q, T, S, C, W) {
    const d = T - C.look, n = ofuStep(d, [0, 0.42, 0.52, 0.62, 0.72, 0.82, 0.92, 1.02]), up = 2 - 2 * Math.cos(d * 4.4) + 9 * smooth(clamp((d - 1.36) / 0.4, 0, 1)); ofuBank(q, T, 6 - 6 * d, -4, 0.2); OFE.breath(q, 'look', n, -8, 16, 330, up); const A = Knight.at('look', 7), e = d - 1.12; if (A && e > 0) { const k = easeOut(clamp(e / 0.12, 0, 1)) * (1 - 0.45 * smooth(clamp((e - 0.2) / 0.4, 0, 1))), L = [A.eyeR, A.eyeL].flatMap((p, i) => { const x = p[0] - 8, y = p[1] + 17 - up, s = i ? 1 : -1; return [[x - s * 3, y, 2.6 * k, x + s * 5, y - 1, 3.4 * k, 1], [x + s * 5, y - 1, 3 * k, x + s * (7 + 15 * k), y - 5 - 9 * k, 1.3 * k, 0.9]]; }), X = A.eyeR[0] - 8 - 40, Y = A.eyeR[1] - 32; Duo.cel(q, 'ofeEy', T, 24, X, Y, 96, 64, null, { paint: (g, t) => Duo.blaze(g, L, X, Y, 96, 64, 15, t, 23, {}) }); }
    ofuSparks(q, T * 0.5, 30, 3559, { speed: 50 }); ofuPut(q, ofuLowPic(), 0, 24); Duo.rect(q, -9, 380, AW + 18, 20, '#060810'); q.save(); q.translate(0, 24); ofuLowGlow(q, T, 300, 260, 1.05); q.restore();
    // the enemies, in front of it, no higher than its boots: dark, with its light along their edges, giving ground
    const J = S.J, m = J.n; for (let i = m - 1; i >= 0; i--) { const v = View.of(S.foes[i]), L = J.L[i]; if (!v || !v.st || v.alpha === 0) continue; const x = (m === 1 ? 398 : 432 - (m - 1 - i) * Math.min(46, 100 / (m - 1))), f = d - 0.07 * (m - 1 - i); let X = x, up = 0; for (const t of [0.5, 0.86, 1.16, 1.4, 1.6]) { const z = clamp((f - t) / 0.17, 0, 1); X += 11 * easeOut(z); up += 5 * L.w * Math.sin(Math.PI * z); } if (f > 0.5) X += Math.floor(T * 20) % 2; this.edge(q, v, X, ofuLowY(X) + 28 + (i % 2) * 3 - up, Math.min(1, (m === 1 ? 74 : 56) / L.tall)); }          // (back, and back again, a hop at a time, and shaking)
  },
  // What the end needs drawn for the first time, done early, one thing a frame: the enemies while the hill is black, the five of them small while the knight is being
  // dressed. (All of it in the frame it's first seen in was a stop of a tenth of a second, three times)
  ahead(S, T, C, W) {
    const M = S.mem, A = M.ahead || (M.ahead = [...S.foes.flatMap((u, i) => [[C.give + 1.12, q => { const v = View.of(u); if (v && v.st && v.alpha !== 0) this.edge(q, v, 0, 0, 1); }], [C.give + 1.12, () => { if (OFD.shapeOf && !(M.duskF && M.duskF[i])) (M.duskF || (M.duskF = []))[i] = OFD.shapeOf(S, i); }]]), ...W.map((k, i) => [C.climb + 0.3 + 0.12 * i, q => this.tiny(q, S, [k], [this.five0()[i % 5]], 0.36)]), ...OFK.ahead(W).map((f, i) => [C.climb + 0.36 + 0.04 * i, f]), ...W.map((k, i) => [C.climb + 0.84 + 0.05 * i, () => { const e = Knight.get(k === 'mage' ? 'mantle:8' : 'grasp:8'); if (e && e.c) Knight.dusk(e, 'dusk' + k, OFU_R[k]); }]), ...W.flatMap((k, i) => S.foes.map((u, j) => [C.climb + 0.9 + 0.1 * i + 0.02 * j, () => OFE.card(S, j, k)]))].sort((a, b) => a[0] - b[0]));
    if (A.length && T >= A[0][0]) { const c = M.aheadC || (M.aheadC = document.createElement('canvas').getContext('2d')); A.shift()[1](c); }
  },
  // one of them small and dark, the light on the side it comes from
  edge(q, v, x, y, sc, col = '#07050c', rim = '#ff9440', o = {}) { const f = DuoFoe.made(v.st, [col, col, col, col, '#241420', '#5a2c26']); Duo.blit(q, v.st, x - 1, y - 1, Object.assign({ sc, col: rim }, o)); Duo.blit(q, v.st, x, y - 1, Object.assign({ sc, col: rim }, o)); Duo.blit(q, f, x, y, Object.assign({ sc }, o)); },

  // ---------------------------------------------------------------- the blow
  swingView(T, C) { const d = T - C.swing; return 236 * (smooth(clamp((d - 0.95) / 0.62, 0, 1)) - easeIn(clamp((d - 2.12) / 0.3, 0, 1))); },
  swingBack(q, T, S, C, W) {
    const s = C.swing, d = T - s, e = T - C.down, vy = Math.round(this.swingView(T, C)), RR = W.map(k => OFU_R[k]), n = e >= 0 ? 10 + ofuStep(e, [0, 0.045, 0.085, 0.13, 0.2]) : d > 2.44 ? 9 : d > 2.2 ? 8 : d < 0.45 ? ofuStep(d, [0, 0.13, 0.25, 0.36]) : 4 + Math.floor(d * 10) % 4, A = Knight.at('swing', n) || { hilt: [182, 158], tip: [182, 62], heart: [174, 212] }, sh = d > 2.2 && e < 0 ? Math.round(Math.sin(T * 95) * 1.6 * clamp((d - 2.2) * 4, 0, 1)) : 0, px = -8 + sh, py = 16 + vy, gx = A.hilt[0] + px, gy = A.hilt[1] + py, ang = Math.atan2(A.tip[1] - A.hilt[1], A.tip[0] - A.hilt[0]);
    const H = OFE.L * easeOut(clamp((d - 0.62) / 0.95, 0, 1)), set = clamp((d - 1.56) / 0.16, 0, 1), gap = set > 0 ? 34 * easeOut(clamp((d - 1.7) / 0.5, 0, 1)) + 130 * easeOut(clamp((d - 2.12) / 0.4, 0, 1)) : 0;
    q.drawImage(ofuTallSky(), -8, Math.round(-276 + vy * 0.4)); OFE.parted(q, ofuBelt(3), 205, -150 + vy * 0.95, gap * 0.7); OFE.parted(q, ofuBelt(2), 205, 176 + vy * 0.7, gap * 0.4); if (vy < 170) { ofuPut(q, OFE.plain(), 0, vy); Duo.rect(q, -9, 366 + vy, AW + 18, 20, '#04070e'); }
    // its light on the country
    if (vy < 170 && d > 0.6) { const k = clamp((d - 0.6) * 0.8, 0, 1), F = Duo.ramp(['#1e1a28', '#3a2630', '#70403a']); Duo.cel(q, 'ofePl', T, 12, -8, 262 + vy, AW + 16, 70, (x, y, t) => { const a = Math.abs(x - 205) / 330, v = k * (1 - a) - 0.35 + 0.7 * (Duo.nz(x * 0.16, (y - vy) * 0.3) - 0.5), yy = y - vy; if (v <= 0 || yy < OFE.plainY(x) - 30 * (1 - a) || yy > 331 || bayer(x, y) > v * 1.6) return 0; return F[clamp(Math.floor(v * 3.4), 0, 2)]; }); }
    this.small(q, T, S, C, vy); if (d < 1.72 && d > 0.34) OFE.feed(q, T, A, px, py, W, clamp((d - 1.3) / 0.4, 0, 1), clamp((d - 0.34) / 0.36, 0, 1)); ofuKn(q, 'swing', n, px, py);          // (behind it: its head and its arms are what you look at, and it all comes out at the guard)
    const amp = 17 * (1 - 0.86 * easeIn(clamp((d - 1.36) / 0.22, 0, 1)));
    if (d > 0.62 && set < 0.5) OFE.braid(q, T, gx, gy - 6, W, H, amp, 3.7); if (set > 0) { const w = 17 * (0.55 + 0.45 * easeOut(set)) * (1 + 0.35 * Math.sin(Math.PI * clamp((d - 1.56) / 0.3, 0, 1))); OFE.great(q, 'ofeGr', T, gx + Math.cos(ang) * 8, gy + Math.sin(ang) * 8, ang, OFE.L * (e >= 0 ? 1.12 : 1), w, RR, { form: clamp((d - 1.66) / 0.34, 0, 1), hz: d < 2.05 || e > -0.6 ? 60 : 30, floor: e > 0 ? OFE.plainY(400) + 2 : 999 }); }
    // the moment it sets: light thrown off it both ways, and off its point
    if (set > 0) for (let i = 0; i < 46; i++) { const h = k => hash2(i, k, 3561), z = d - 1.6 - 0.34 * h(1); if (z < 0 || z > 0.9) continue; const f = i % 2 ? 1 : -1, x = gx + f * (12 + (30 + 120 * h(2)) * z), y = gy - 14 - 330 * h(3) - 40 * z + 260 * z * z, l = (2 + 6 * h(4)) * (1 - z), a = i + z * 9 * f, c = Math.cos(a), s = Math.sin(a); if (l < 0.8) continue; Duo.poly(q, [[x + c * l, y + s * l], [x - s * l * 0.45, y + c * l * 0.45], [x - c * l * 0.8, y - s * l * 0.8], [x + s * l * 0.4, y - c * l * 0.4]], OFU_R.fire[z < 0.16 ? 6 : z < 0.4 ? 5 : 3]); }
    OFE.leap(q, 'ofeLp', T, gx, gy - OFE.L - 2, d - 1.72, 0.62, 13, -Math.PI / 2);
    if (e >= 0) {          // all the way over, and into the land
      const a1 = [66, 22, -9, -22, -23][n - 10], cx = 190 + px, cy = 206 + py; OFE.arc(q, 'ofeArc', T, cx, cy, 384, 0.4, 150, a1, RR, clamp((e - 0.16) / 0.42, 0, 1), OFE.plainY(400) + 1, W); const b = T - C.blow; if (b >= 0) { this.land(q, T, b); this.thrown(q, S, b); }
    }
    ofuSparks(q, T * 1.6, 40, 3563, { speed: 120, R: RR }); if (d > 2.2 && e < 0) for (let i = 0; i < 40; i++) { const u = 1 - ((d * 2.6 + hash2(i, 1, 3565)) % 1), a = hash2(i, 2, 3565) * TAU, r = 230 * u; Duo.rect(q, gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.7, 2, 2, RR[i % RR.length][u < 0.4 ? 6 : 4]); }
  },
  // the ground along the blade going up, all the way out
  land(q, T, b) {
    const a = 1 - smooth(clamp((b - 0.25) / 0.6, 0, 1)), g = clamp((b - 0.3) / 0.7, 0, 1), k = easeOut(clamp(b / 0.13, 0, 1)); for (const [x, r, s] of [[560, 118, 47], [350, 104, 53], [455, 132, 59]]) Duo.rupture(q, x, 329, r, k, OFU_ROCKY, s, { n: 26, hot: 0.9 * Math.exp(-b * 1.4), fire: OFU_COALS });
    // what it threw up: country, in one long wall, and the fire under it
    Duo.cel(q, 'ofeWall', T, 24, 236, 150, 412, 196, null, { paint: (c, t) => { const B = []; for (let i = 0; i < 46; i++) { const h = hash2(i, 1, 3567), f = hash2(i, 2, 3567), t0 = b - 0.05 * h, u = 1 - Math.exp(-Math.max(0, t0) * 15); B.push([lerp(250, 640, (i + f) / 46) + 14 * (f - 0.5) * u, 336 - (20 + 108 * h * (0.55 + 0.45 * Math.sin(i * 0.5 + 1))) * u + 46 * Math.max(0, t0) ** 2, (9 + 15 * f) * (0.35 + 0.65 * u), 7 * hash2(i, 3, 3567) - h * 4]); } Duo.billow(c, B, a > 0.45 ? ['#14080c', '#2c141a', '#542a24', '#8e4a2a', '#cc7c38'] : ['#100a12', '#221822', '#3c2a30', '#604440', '#8a6652'], { light: [-0.25, 0.75, 0.4], rough: 0.36, seed: 5, eat: 0.1 + 0.95 * g }); } });
    if (a > 0.02) Duo.cel(q, 'ofeLf', T, 24, 236, 226, 412, 112, null, { paint: (c, t) => Duo.blaze(c, OFF.line(256, 652, 331, 15, 6 * a, 3), 236, 226, 412, 112, 58 * a, t, 15, {}) }); for (let i = 0; i < 30; i++) { const h = hash2(i, 4, 3569), f = hash2(i, 5, 3569); Duo.chunk(q, 240 + i * 13.4 + 26 * f, 338 + 4 * f, (3 + 13 * h * h) * k, i * 1.7, OFU_ROCKY, i + 5); } for (const [x, s] of [[320, 3], [400, 4], [480, 5], [560, 6]]) Duo.debris(q, x, 330, b, OFU_ROCKY, { n: 18, spread: 190, h: 170, size: 6, seed: s, g: 640 });
  },
  // and them, up out of it over and over with the ground they stood on, as high as its knees
  thrown(q, S, b) { const J = S.J, n = J.n; for (let i = 0; i < n; i++) { const L = J.L[i], h = m => hash2(i, m, 3573), x0 = 452 + (i - (n - 1) / 2) * 38, hi = lerp(0.6, 1, L.w) * (0.85 + 0.3 * h(1)), s = i % 2 ? -1 : 1, at = t => [x0 + (30 + 60 * h(2)) * t * (i < (n - 1) / 2 ? 0.4 : 1), OFE.plainY(x0) - hi * (640 * t - 860 * t * t)]; for (let j = 5; j > 0; j--) { const t = b - 0.035 * j; if (t < 0) continue; const [x, y] = at(t); Duo.chunk(q, x + 12 * (hash2(i, j, 3575) - 0.5), y - 6 + 8 * hash2(j, i, 3575), 5.5 - j * 0.7, j + b * 9, OFU_ROCKY, j + i * 6); } const [x, y] = at(b); OFE.fallen(q, S, i, x, y, 0.4 * Math.min(1, 100 / L.tall), s * (30 + 560 * b) * Math.max(0.3, L.w), '#0c060c', '#ffb868'); } },
  // the enemies next to it, no bigger than the trees
  small(q, T, S, C, vy) { const J = S.J, n = J.n, b = T - C.blow; if (vy > 120 || b > 0.03) return; S.foes.forEach((u, i) => { const v = View.of(u); if (!v || !v.st || v.alpha === 0) return; const L = J.L[i], k = 0.24 * Math.min(1, 100 / L.tall), x = 452 + (i - (n - 1) / 2) * 38, y = OFE.plainY(x) + 1 + vy; this.edge(q, v, x, y, k); }); },

  // ---------------------------------------------------------------- whose blow it is: one picture each, the knight a flat black shape, and the part of it that's theirs
  inkOver(q, T, S, C, W) {
    const n = W.length, i = Duo.calm() ? n - 1 : clamp(Math.floor((T - C.ink) / OFT.INK), 0, n - 1), k = W[i], R = OFU_R[k], u = clamp((T - C.ink - i * OFT.INK) / OFT.INK, 0, 1), z = Math.round(6 * u); Duo.rect(q, -9, -9, AW + 18, AH + 18, R[i % 2 ? 2 : 3]); for (let j = 0; j < 13; j++) { const a = j / 13 * TAU + i, x = 330 + Math.cos(a) * 430, y = 180 + Math.sin(a) * 300; Duo.brush(q, x, y, 330 + Math.cos(a) * 150, 180 + Math.sin(a) * 100, 6 + 13 * hash2(j, i, 3529), R[i % 2 ? 1 : 2], j * 7 + i * 31); }
    const f = k === 'mage' ? 'mantle:8' : 'grasp:8', g = k === 'mage' ? f : 'grasp:3', dx = -8 + (i % 2 ? z : -z); Knight.drawDusk(q, f, dx, 16, k, R) || Knight.drawDusk(q, g, dx, 16, k, R); Knight.draw(q, 'ink:' + k, dx, 16);
    // and the ones it lands on, thrown along in front of it from one blow to the next
    const J = S.J, m = J.n, big = m < 2 ? 1.4 : m < 3 ? 1.15 : 1, t = Math.max(0, T - C.ink), h = easeOut(u), cx = (m < 2 ? 418 : 392) + 150 * t, cy = 282 - 380 * t + 520 * t * t - 9 * h, [ax, ay] = [[-190, -40], [-180, 50], [-120, -150], [30, -190], [-170, -110]][i % 5]; for (let j = 0; j < m; j++) { const L = J.L[j], s = j % 2 ? -1 : 1; const c = OFE.card(S, j, k); if (!c) continue; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(cx + (j - (m - 1) / 2) * Math.min(56, 160 / m) + 12 * h), Math.round(cy - 26 + (j % 2) * 24)); q.rotate(s * (24 + 620 * t + 26 * h) * Math.max(0.25, L.w) * D2R); q.scale(big, big); q.drawImage(c.c, -c.x, -c.y); q.restore(); }
    if (u > 0) { OFF.stroke(q, cx + ax, cy - 26 + ay, cx - ax * 0.75, cy - 26 - ay * 0.75, 17, R, clamp((u + 0.1) / 0.28, 0, 1), clamp((u - 0.7) / 0.62, 0, 1)); Duo.debris(q, cx, cy - 20, 0.04 + 0.2 * u, R.slice(1, 6), { n: 14, spread: 260, h: 120, size: 7, seed: i + 3, g: 500 }); }
  },

  // ---------------------------------------------------------------- the cut, all the way to the sun. The places in it are js/team-dusk.js
  overBack(q, T, S, C, W) {
    const D = OFD, d = T - C.over, e = T - C.cut, l = T - C.line, RR = W.map(k => OFU_R[k]), jx = e > 0 && e < 0.8 ? Math.round(Math.sin(T * 80) * 2.4 * (1 - e / 0.8)) : 0, ty = Math.round(46 * smooth(clamp((e - 0.5) / 1.5, 0, 1)));
    Duo.rect(q, -9, -9, AW + 18, AH + 18, '#0a0610'); q.save(); q.translate(jx, ty);
    if (e < 0) { q.drawImage(D.night(), -8, -D.UP); ofuTwinkle(q, T, 120); D.skyThread(q, easeOut(clamp((l - 0.2) / 0.16, 0, 1))); }
    else { q.drawImage(D.dusk(), -8, -D.UP); D.ball(q, T, e); D.halves(q, e); }
    if (e >= 0) D.deep(q, T, e); D.split(q, D.land(T, e), e); D.lit(q, T, e < 0 ? 0.8 * clamp((l - 0.02) / 0.2, 0, 1) : (0.85 + 0.3 * clamp((e - D.GO) / 0.2, 0, 1)) * (1 - clamp((e - 0.95) / 0.6, 0, 1))); if (e > 0.8) D.glint(q, T, clamp((e - 0.8) / 0.7, 0, 1));
    if (l < 0.04) OFE.laid(q, T, easeOut(clamp(d / 0.07, 0, 1)), l > -0.16); if (l >= 0 && e < 0) D.thread(q, easeOut(clamp(l / 0.2, 0, 1)));
    if (l < 0.75) OFRD.five(q, T, l, W, false); D.run(q, T, e); D.foes(q, T, S, C, e, l); if (l < 0) this.landed(q, T, S, C, W); if (l < 0.75) OFRD.five(q, T, l, W, true); D.steam(q, T, e); D.birds(q, e); D.brim(q, e - D.FAR);
    const f = Math.floor(T * 10) % 4, kx = 40, ky = 122; if (e > 1.55) Knight.draw(q, 'over:' + f, kx + 1, ky - 1, 1, e > 1.8 ? '#ffb860' : '#c05c38'); ofuKn(q, 'over', f, kx, ky); if (l < 0.04) OFE.great(q, 'ofeGrO', T, 215 + kx, 139 + ky, Math.atan2(D.vy - D.sy, D.vx - D.sx), 26, 8, RR, {});
    if (e > 0.6) this.feathers(q, e - 0.6, W); q.restore(); ofuSparks(q, e < 0 ? C.over * 1.5 + d * 0.12 : T * 1.4, e < 0 ? 16 : 60, 3533, { speed: e < 0 ? 60 : 130 });
  },
  // the five of them come down on the blade behind the enemies. When what they are goes down the line (OFRD.five), it goes from where they stand
  landed(q, T, S, C, W) {
    const D = OFD, d = T - C.over, l = T - C.line; W.forEach((k, i) => { const p = 126 - 6.5 * i, v = 1 - (p / 150) ** (1 / 1.7), t1 = 0.6 * v - 0.14 + i * 0.022, z = clamp((d + 0.02 - 0.04 * i) / 0.2, 0, 1); if (l >= t1 || z <= 0) return; const s = i % 2 ? 1 : -1, x = D.lineX(p) + s * 6 - 18 * (1 - z), y = D.vy + p + s * 4 - 76 * (1 - z * z), g = clamp((d - 0.18 - 0.04 * i) / 0.12, 0, 1); this.tiny(q, S, [k], [[x, y, z < 1 || g < 1 ? 'kneel' : 'ready']], 0.38); if (z >= 1 && g < 1) for (let j = 0; j < 5; j++) Duo.rect(q, x + (j - 2) * (3 + 7 * g), y - 5 * Math.sin(Math.PI * g) * (0.5 + hash2(i, j, 3659)), 2, 1, OFU_R[k][5]); });
  },
  // what the wings let go of, on the wind it made
  feathers(q, t, W) { if (h2(W, 'archer')) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, 1, 3655), k = 1 - Math.exp(-t * 0.9), x = 320 + s * (60 + (90 + 300 * h) * k) + 10 * Math.sin(t * 2 + i), y = 90 + 150 * (hash2(i, 2, 3655) - 0.4) - 50 * k + 26 * t, a = i + t * (2 + 3 * h) * s, l = 5 + 4 * h; Duo.poly(q, [[x + Math.cos(a) * l, y + Math.sin(a) * l], [x - Math.sin(a) * l * 0.3, y + Math.cos(a) * l * 0.3], [x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.sin(a) * l * 0.3, y - Math.cos(a) * l * 0.3]], i % 3 ? '#1c3a22' : '#6a7a34'); } },
  overOver(q, T, S, C) { const e = T - C.cut; if (!Duo.calm() && e >= 0 && e < 0.034) { q.globalAlpha = 0.8; Duo.rect(q, -9, -9, AW + 18, AH + 18, '#fff0c8'); q.globalAlpha = 1; } this.warm(q, clamp((T - C.sit + 0.1) / 0.1, 0, 1)); },
  sitOver(q, T, S, C) { this.warm(q, 1 - clamp((T - C.sit) / 0.13, 0, 1)); },
  warm(q, f) { if (f <= 0) return; q.globalAlpha = Math.ceil(f * 5) / 5; Duo.rect(q, -9, -9, AW + 18, AH + 18, '#f0a458'); q.globalAlpha = 1; },
});

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  ofuSea(S, t, o) { const d = (o && o.d) || 1.8; S.noise(t, d, { filter: 'lowpass', f0: 420, f1: 1900, q: 0.8, gain: 0.5, attack: d * 0.5 }); S.noise(t + 0.1, d * 0.9, { filter: 'bandpass', f0: 1200, f1: 3400, q: 0.7, gain: 0.16, attack: d * 0.6 }); S.noise(t + d * 0.75, 0.9, { filter: 'highpass', f0: 3200, f1: 1800, q: 0.7, gain: 0.12, attack: 0.05 }); [146.8, 220, 277.2, 370, 440].forEach((f, i) => S.tone(t + 0.2 + i * 0.16, d + 1.2 - i * 0.12, { f0: f, f1: f, gain: 0.07, attack: 0.5 })); },
  ofuBars(S, t) { S.thump(t, { f0: 150, f1: 28, dur: 0.8, gain: 0.95 }); S.swish(t, { dur: 0.6, f0: 200, fp: 1800, f1: 260, gain: 0.8, peak: 0.2 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 2600, f1: 130, q: 0.8, gain: 0.5, attack: 0.01 }); [146.8, 220, 293.7, 370].forEach(f => S.tone(t + 0.02, 1.5, { f0: f, f1: f, gain: 0.08, attack: 0.03 })); },
  ofuBraid(S, t, o) { const n = (o && o.n) || 5; for (let i = 0; i < n; i++) { const f = [146.8, 185, 220, 293.7, 370][i]; S.tone(t + i * 0.16, 1.2 - i * 0.12, { f0: f, f1: f * 2, gain: 0.08, attack: 0.3 }); } S.noise(t, 1.2, { filter: 'bandpass', f0: 240, f1: 3200, q: 1, gain: 0.32, attack: 1.0 }); },
  ofuSet(S, t) { S.ring(t, { f: 880, dur: 2.0, gain: 0.16, parts: [1, 1.5, 2.01, 2.76, 4.07] }); S.thump(t, { f0: 200, f1: 50, dur: 0.4, gain: 0.7 }); S.noise(t, 0.4, { filter: 'highpass', f0: 5200, f1: 2200, q: 0.7, gain: 0.22, attack: 0.003 }); },
});

OFT.build(OFU_LINE);

// ---------------------------------------------------------------- what the five of them are made of
// (2026-12-28. The user: "i want visuals improved on it on another pass".) What each of them gives was a smooth rope in their colour. Now it's the thing itself: his
// fire, her water with foam down the edge of it, ice growing out along the way, a creeper in leaf with her arrow at the end of it, and the chain with the lantern going first
const OFM = {
  G: null,
  // a strip along P, [x, y, half as wide], the oldest first. Each dot of it finds out how far along it is (a, in dots), how far across (b, -1 .. 1), how much of it
  // faces the light (t), how new it is (f, 0 .. 1) and how wide it is there (w), and mat(a, b, t, f, w, x, y, T) gives it a colour, or 0 where it's torn away
  skin(q, name, T, hz, P, mat) {
    const n = P.length - 1; if (n < 1) return; let x0 = 1e4, x1 = -1e4, y0 = 1e4, y1 = -1e4; for (const p of P) { const r = p[2] * 1.3 + 2; if (p[0] - r < x0) x0 = p[0] - r; if (p[0] + r > x1) x1 = p[0] + r; if (p[1] - r < y0) y0 = p[1] - r; if (p[1] + r > y1) y1 = p[1] + r; }
    x0 = Math.max(-8, Math.floor(x0 / 8) * 8); y0 = Math.max(-8, Math.floor(y0 / 8) * 8); x1 = Math.min(AW + 8, Math.ceil(x1 / 8) * 8); y1 = Math.min(AH + 8, Math.ceil(y1 / 8) * 8); const W = x1 - x0, H = y1 - y0; if (W <= 0 || H <= 0) return;
    let made = false; const N = (AW + 16) * (AH + 16), G = this.G || (this.G = { e: new Float32Array(N), a: new Float32Array(N), b: new Float32Array(N), t: new Float32Array(N), w: new Float32Array(N) }), len = { v: 1 };
    const make = () => {
      made = true; G.e.fill(9, 0, W * H); let A = 0; for (let i = 0; i < n; i++) {
        const [ax, ay, aw] = P[i], [bx, by, bw] = P[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < 0.01) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, r = Math.max(aw, bw) * 1.3 + 1, X0 = Math.max(x0, Math.floor(Math.min(ax, bx) - r)), X1 = Math.min(x1, Math.ceil(Math.max(ax, bx) + r)), Y0 = Math.max(y0, Math.floor(Math.min(ay, by) - r)), Y1 = Math.min(y1, Math.ceil(Math.max(ay, by) + r)), lit = 0.55 * uy - 0.84 * ux;
        for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const dx = x + 0.5 - ax, dy = y + 0.5 - ay, k = clamp((dx * ux + dy * uy) / L, 0, 1), w = aw + (bw - aw) * k; if (w < 0.3) continue; const e = Math.hypot(dx - ux * L * k, dy - uy * L * k) / w, j = (y - y0) * W + x - x0; if (e < 1.3 && e < G.e[j]) { const b = ux * dy - uy * dx < 0 ? -e : e; G.e[j] = e; G.a[j] = A + L * k; G.b[j] = b; G.t[j] = b * lit; G.w[j] = w; } } A += L;
      } len.v = Math.max(1, A);
    };
    Duo.cel(q, name, T, hz, x0, y0, W, H, (x, y, t) => { if (!made) make(); const j = (y - y0) * W + x - x0; return G.e[j] > 1.3 ? 0 : mat(G.a[j], G.b[j], G.t[j], G.a[j] / len.v, G.w[j], x, y, t); });
  },
  // water going along it: long currents, a pale lip on the side the light is, foam that comes and goes, and an edge that never keeps still
  water(q, name, T, P, o = {}) {
    const S = Duo.ramp(OFK.SEA), sd = o.seed || 0, sp = o.sp == null ? 7 : o.sp, dim = o.dim || 0; this.skin(q, name, T, o.hz || 24, P, (a, b, t, f, w, x, y, T) => {
      const e = b < 0 ? -b : b, s = b < 0 ? 3 : 11, rim = 0.6 + 0.62 * Duo.nz(a * 0.062 - T * sp, s + sd) - 0.55 * (1 - f) ** 3, d = (rim - e) * w; if (d < 0) return 0; const B = bayer(x, y); if (d < 1.2) return S[t > 0.05 ? (dim ? 4 : 6) : 1]; if (t > 0.12 && d < 1.6 + 2.6 * Duo.nz(a * 0.11 - T * sp * 1.3, s + 5) && B > 0.3) return S[dim ? 4 : 6];
      const c = Duo.nz(a * 0.028 - T * sp * 0.55, b * 2.1 + sd * 3) * 0.6 + Duo.nz(a * 0.075 - T * sp * 1.2, b * 4.6 + 9 + sd) * 0.4; return S[clamp(Math.floor(2.5 + t * 1.3 + (c - 0.5) * 6.5 + (B - 0.5) * 0.5 - dim), 1, 5)];
    });
  },
  // and what comes off it
  spray(q, T, P, n, seed, r = 1) { const m = P.length - 1; for (let i = 0; i < n; i++) { const h = k => hash2(i, k + seed * 7, 4201), u = (h(1) + T * (1.1 + 0.7 * h(2))) % 1, j = Math.min(m - 1, Math.floor((0.15 + 0.85 * h(3)) * m)), p = P[j], w = p[2], s = h(4) < 0.72 ? -1 : 1, x = p[0] + (h(5) - 0.5) * 16 * r * u + (P[j + 1][0] - p[0]) * h(6), y = p[1] + s * w * 0.8 - 15 * r * h(7) * Math.sin(Math.PI * Math.min(1, u * 1.2)) + 20 * r * u * u, z = u < 0.55 ? 2 : 1; if (w > 1) Duo.rect(q, x, y, h(8) > 0.6 ? z + 1 : z, z, OFK.SEA[u < 0.35 ? 6 : u < 0.7 ? 5 : 4]); } },
  // one leaf, L long, from its stalk at (x, y) out along a
  leaf(q, x, y, a, L, R, dim = 0) { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u * L - s * v * L, y + s * u * L + c * v * L], up = c > 0 ? -1 : 1; Duo.poly(q, [P(-0.08, 0), P(0.3, -0.36), P(0.72, -0.27), P(1.1, 0), P(0.72, 0.27), P(0.3, 0.36)], R[0]); Duo.poly(q, [P(0, 0), P(0.3, 0.27 * -up), P(0.72, 0.19 * -up), P(1, 0)], R[Math.max(1, 2 - dim)]); Duo.poly(q, [P(0, 0), P(0.3, 0.27 * up), P(0.72, 0.19 * up), P(1, 0)], R[4 - dim]); if (L > 6) Duo.poly(q, [P(0.06, 0), P(0.5, 0.1 * up), P(0.92, 0), P(0.5, 0.02 * up)], R[5 - dim]); },
  // a creeper: two stems turned round each other, and leaves standing off it either side that shake as it goes
  vine(q, name, T, P, o = {}) {
    const R = OFU_R.archer, S = Duo.ramp(R), K = Duo.ramp(['#1a1008', '#3a2412', '#6a4420', '#9a6c34']), sd = o.seed || 0, dim = o.dim || 0; this.skin(q, name, T, o.hz || 24, P, (a, b, t, f, w, x, y) => { const e = b < 0 ? -b : b; if (e > 0.86) return e * w < w + 0.6 ? S[0] : 0; const m = Math.sin(a * 0.2 + b * 1.9 + sd), v = 2.2 + t * 1.7 + m * 0.9 + (Duo.nz(a * 0.3, b * 2 + sd) - 0.5) * 1.6 - dim; return m < -0.86 ? S[0] : (Duo.nz(a * 0.05 + sd, 3) > 0.62 ? K[clamp(Math.floor(v - 0.6), 0, 3)] : S[clamp(Math.floor(v), 1, 5)]); });
    const n = P.length - 1; let A = 0, nx = 3; for (let i = 0; i < n; i++) { const [ax, ay, aw] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay); while (nx < A + L) { const k = (nx - A) / Math.max(0.01, L), j = Math.round(nx / 6.5), h = m => hash2(j, m + sd * 3, 4203), s = j % 2 ? 1 : -1, g = Math.atan2(by - ay, bx - ax) + s * (0.75 + 0.5 * h(1)) + 0.22 * Math.sin(T * 13 + j * 1.7), z = (o.leaf || 8) * (0.65 + 0.7 * h(2)) * Math.min(1, aw / 2.2); if (z > 2) this.leaf(q, ax + (bx - ax) * k, ay + (by - ay) * k, g, z, R, dim); nx += 6.5; } A += L; }
  },
  // ice growing out along it, each piece leaning the way it's going
  ice(q, T, P, o = {}) { const n = P.length - 1, st = o.step || 7; let A = 0, nx = 0, j = 0; for (let i = 0; i < n; i++) { const [ax, ay, aw] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay); while (nx < A + L) { const k = (nx - A) / Math.max(0.01, L), h = m => hash2(Math.round(nx / st), m + (o.seed || 0) * 3, 4205), s = Math.round(nx / st) % 2 ? 1 : -1, a = Math.atan2(by - ay, bx - ax) + s * (0.35 + 0.8 * h(1)), z = aw * (1.5 + 1.9 * h(2)), x = ax + (bx - ax) * k, y = ay + (by - ay) * k; if (z > 2.5) OFF.shard(q, x + Math.cos(a) * z, y + Math.sin(a) * z, a, z * 1.12); nx += st; j++; } A += L; } void T; void j; },
  chain(q, P, o = {}) { const n = P.length - 1, G = o.G || OFF.GOLD; let A = 0, nx = 0, i0 = 0; for (let i = 0; i < n; i++) { const [ax, ay, aw] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay); while (nx < A + L) { const k = (nx - A) / Math.max(0.01, L), s = Math.max(2.4, aw * 1.7); if (aw > 0.8) OFF.link(q, ax + (bx - ax) * k, ay + (by - ay) * k, Math.atan2(by - ay, bx - ax), s, i0 % 2 === 1, G); nx += s * 0.92; i0++; } A += L; } },
  fire(q, name, T, P, o = {}) { const L = []; let x0 = 1e4, x1 = -1e4, y0 = 1e4, y1 = -1e4; for (let i = 0; i < P.length; i++) { const p = P[i]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); if (i) L.push([P[i - 1][0], P[i - 1][1], P[i - 1][2], p[0], p[1], p[2], 1]); } const g = o.len || 22; x0 = Math.floor(x0 - 32); y0 = Math.floor(y0 - g - 12); const w = Math.ceil(x1 + 32) - x0, h = Math.ceil(y1 + 12) - y0; if (L.length) Duo.cel(q, name, T, 24, x0, y0, w, h, null, { paint: (c, t) => Duo.blaze(c, L, x0, y0, w, h, g, t, 67 + (o.seed || 0), {}) }); },
  // what one of them is, along P. o: dim (it's round the back), head (whatever goes first), seed
  strand(q, name, T, k, P, o = {}) {
    if (P.length < 2) return; if (k === 'hero') this.fire(q, name, T, P, o); else if (k === 'mage') { this.water(q, name, T, P, o); if (!o.dim) this.spray(q, T, P, Math.min(22, P.length), 3 + (o.seed || 0)); } else if (k === 'duelist') this.ice(q, T, P, o); else if (k === 'archer') this.vine(q, name, T, P.map(p => [p[0], p[1], p[2] * 0.56]), o); else this.chain(q, P.map(p => [p[0], p[1], p[2] * 0.9]), o);
    if (!o.head) return; const n = P.length - 1, p = P[n], z = P[Math.max(0, n - 2)], a = Math.atan2(p[1] - z[1], p[0] - z[0]), h = o.head; if (k === 'healer') ofuLamp(q, p[0], p[1], 0.62 * h, 0.5 * Math.sin(T * 12), T); else if (k === 'archer') OFB.dart(q, p[0] + Math.cos(a) * 12 * h, p[1] + Math.sin(a) * 12 * h, a, 34 * h); else if (k === 'duelist') for (const [d, l] of [[-0.5, 16], [0.5, 15], [0, 26]]) OFF.shard(q, p[0] + Math.cos(a + d) * l * h, p[1] + Math.sin(a + d) * l * h, a + d, l * h * 1.1); else if (k === 'mage') for (let i = 0; i < 9; i++) { const g = m => hash2(i, m, 4207), u = (T * 3 + g(1)) % 1, b = a + (g(2) - 0.5) * 2.4; Duo.rect(q, p[0] + Math.cos(b) * 20 * u * h, p[1] + Math.sin(b) * 20 * u * h, 3 - Math.round(u * 2), 3 - Math.round(u * 2), OFK.SEA[u < 0.5 ? 6 : 5]); }
  },
};
Object.assign(OFE, {
  // what each of them put into it, running from their own part of the knight to its hands
  feed(q, T, A, x, y, W, u0, u1) {
    const G = [A.hilt[0] + x, A.hilt[1] + y - 3]; W.forEach((k, i) => { const f = this.FEED[k], a = A[f[0]] || A.heart, sx = a[0] + x + f[1], sy = a[1] + y + f[2], t1 = clamp(u1 * 1.4 - i * 0.08, 0, 1), t0 = clamp(u0 * 1.4 - i * 0.08, 0, 1); if (t1 - t0 < 0.05) return; const P = []; for (let j = 0; j <= 22; j++) { const u = lerp(t0, t1, j / 22), b = Math.sin(u * Math.PI); P.push([lerp(sx, G[0], u) + (9 + 5 * i) * b + 5 * Math.sin(u * 8 - T * 11 + i * 2) * b, lerp(sy, G[1], u) + (6 - 5 * i) * b, 4.6 * Math.min(1, 0.25 + j / 9) * (k === 'hero' ? 0.35 + 1.05 * Duo.nz(j * 0.5 - T * 7, 21) : 1)]); } OFM.strand(q, 'ofmFd' + k, T, k, P, { seed: i, len: k === 'hero' ? 24 : 15, step: 6, leaf: 7, head: t1 < 1 ? 0.6 : 0 }); });
  },
  // fire thrown off the end of something, in pieces, each on its own way: e seconds of D, r as big, going the way of a
  leap(q, name, T, x, y, e, D, r, a) {
    if (e <= 0 || e >= D) return; const k = 1 - e / D, L = [[x, y, r * k, x + Math.cos(a) * r * 2 * k, y + Math.sin(a) * r * 2 * k, r * 0.45 * k, 1]]; for (let i = 0; i < 8; i++) { const h = j => hash2(i, j, 4261), g = a + (h(1) - 0.5) * 2.6, at = t => { const v = (26 + 92 * h(2)) * (1 - Math.exp(-Math.max(0, t) * 6)); return [x + Math.cos(g) * v, y + Math.sin(g) * v + 90 * t * t]; }, z = r * (0.24 + 0.34 * h(3)) * k ** 0.8 * (1 - 0.4 * h(2)); if (z < 0.8) continue; const n = 4; const back = 0.07 + 0.07 * h(4); let p = at(e - back); for (let j = 1; j <= n; j++) { const b = at(e - back * (1 - j / n)); L.push([p[0], p[1], z * (0.12 + 0.88 * ((j - 1) / n) ** 1.6), b[0], b[1], z * (0.12 + 0.88 * (j / n) ** 1.6), 0.95]); p = b; } }
    const R = 118, x0 = Math.max(-8, Math.round(x - R)), y0 = Math.max(-8, Math.round(y - R)), w = Math.min(AW + 8, x + R) - x0, h = Math.min(AH + 8, y + R) - y0; if (w > 4 && h > 4) Duo.cel(q, name, T, 24, x0, y0, w, h, null, { paint: (g, t) => Duo.blaze(g, L, x0, y0, w, h, 20 * k + 6, t, 73, {}) });
    for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 4263), g = a + (h(1) - 0.5) * 3.4, t = e - 0.05 * h(5), v = (60 + 150 * h(2)) * (1 - Math.exp(-t * 4)) / 1.6; if (t < 0 || e > D * (0.5 + 0.5 * h(3))) continue; Duo.rect(q, x + Math.cos(g) * v, y + Math.sin(g) * v + 130 * t * t, i % 3 ? 1 : 2, i % 3 ? 1 : 2, OFU_R.fire[t < 0.12 ? 6 : t < 0.3 ? 5 : 4]); }
  },
  // the five of them going up round the sword, over and under each other, each with its own thing at the front. H: how high they have got; A: how wide they swing
  braid(q, T, x, y, W, H, A, w, part) {          // (part: only what's behind (0) or in front of (1) something else that burns there)
    const n = W.length, L = []; W.forEach((k, j) => {
      if (part != null && k === 'hero') return; const h = Math.max(0,          // (his is the fire they go round)
        H - (H < this.L * 0.96 ? 15 * ((j * 2) % n) : 0)), m = Math.max(3, Math.round(h / 6)), at = v => { const p = v * (part == null ? 0.031 : 0.052) - T * 9 + j * TAU / n, a = A * 1.3 * Math.min(1, v / 26 + 0.2) * (0.22 + 0.78 * Math.min(1, (h - v) / 90)), z = Math.cos(p); return [x + Math.sin(p) * a, y - v, w * (part != null && k === 'mage' ? 2.3 : 1.75) * (0.7 + 0.3 * z) * Math.min(1, (part != null && k === 'mage' ? 0.7 : 0.3) + (h - v) / 60) * (part == null ? 1 : clamp((v + 1) / 16, 0.08, 1) * clamp((h - v + 1) / 12, 0.08, 1)), z]; }; if (h < 6) return; let P = [at(0)], r = 0, side = P[0][3] > 0; const end = last => { if (P.length > 1) L.push([P.reduce((s, p) => s + p[3], 0) / P.length, k, j, r++, P, last]); };
      for (let i = 1; i <= m; i++) { const p = at(h * i / m); P.push(p); if (i < m && (p[3] > 0) !== side && P.length > 2) { end(false); P = [P[P.length - 2], p]; side = !side; } } end(true);
    }); L.sort((a, b) => a[0] - b[0]); const draw = ([z, k, j, r, P, last]) => OFM.strand(q, 'ofmBr' + j + '_' + r, T, k, P, { seed: j, dim: z > 0 && (part == null || k !== 'mage') ? 0 : 1, len: 15, step: part == null ? 6 : 5, leaf: part == null ? 8 : 6, head: part == null && last && H > 24 && H < this.L * 0.96 ? 0.8 : 0 });
    if (part !== 1) L.filter(l => l[0] <= 0).forEach(draw); if (part === 0) return;
    // the fire they're wound round: the sword's own, as tall as they've got
    if (H > 30 && part == null) { const x0 = x - 44, y0 = Math.max(-9, y - H - 30), h = Math.min(AH + 9, y + 6) - y0; Duo.cel(q, 'ofeCore', T, 24, x0, y0, 88, h, null, { paint: (g, t) => Duo.blaze(g, [[x, y, 9, x, y - H * 0.9, 6.5, 1]], x0, y0, 88, h, 26, t, 7, {}) }); }
    L.filter(l => l[0] > 0).forEach(draw);
  },
  // everything the blade went through on its way down: one heavy crescent of fire with a white front to it, torn into tongues along the inside, and what the other four
  // put in the sword coming off it behind, turning round each other
  arc(q, name, T, cx, cy, R, th, a0, a1, RR, eat, floor, W = []) {
    if (a0 - a1 < 4 || eat >= 1) return; const G = Duo.ramp(['#22060e', '#4c0e16', '#8c1e1a', '#cc3c18', '#f4761e', '#ffae40', '#ffe092', '#ffffff']), r0 = R * (1 - th), D = R - r0, sd = Math.floor(T * 24) * 0.31, x0 = Math.max(-8, Math.floor(cx - R)), y0 = Math.max(-8, Math.floor(cy - R)); Duo.cel(q, name, T, 30, x0, y0, Math.min(AW + 8, cx + R + 1) - x0, Math.min(floor, cy + R) - y0, (X, Y) => {
      const dx = X + 0.5 - cx, dy = cy - Y - 0.5, r2 = dx * dx + dy * dy; if (r2 > R * R || r2 < r0 * r0) return 0; let a = Math.atan2(dy, dx) / D2R; if (a < -120) a += 360; if (a > a0 || a < a1) return 0; const u = (a - a1) / (a0 - a1), v = (R - Math.sqrt(r2)) / D, w = Math.min(1, 0.5 + u * 7) * (1 - u) ** 0.6; if (w < 0.02) return 0; const e = v / w, s = a * 0.075 - e * 1.9 + sd, big = Duo.nz(s, e * 0.9 + 3), fine = Duo.nz(s * 2.6 + 5, e * 2.4 + 9);          // (s: along it, and bent back the further in it is)
      const edge = 0.42 + 0.78 * big + 0.26 * (fine - 0.5) - 0.2 * u; if (e > edge) return 0; if (big * 0.6 + fine * 0.4 + 0.35 * (1 - u) - 0.25 * e < eat * 1.35 - 0.28) return 0; if (v < 0.045 * (1 - u * 0.6) * (1 - eat)) return G[7]; const q0 = e / edge;
      return G[clamp(Math.floor(6.9 - q0 * 4.6 - u * 1.6 + (fine - 0.5) * 2.6 + (big - 0.5) * 1.4 - eat * 2 + (bayer(X, Y) - 0.5) * 0.45), 0, 6)];
    });
    const L = W.filter(k => k !== 'hero'), n = L.length, b0 = lerp(a0, a1, clamp(0.22 + eat * 0.9, 0, 1)), m = Math.round((b0 - a1) / 4); if (m < 3) return; L.forEach((k, j) => { const P = []; for (let i = 0; i <= m; i++) { const f = i / m, a = lerp(b0, a1 + 2, f), p = a * 0.062 + T * 7 + j * TAU / n, r = R - D * (0.13 + 0.36 * (1 - f * 0.55) + 0.2 * (1 - f * 0.5) * Math.sin(p)), X = cx + Math.cos(a * D2R) * r, Y = cy - Math.sin(a * D2R) * r; if (Y > floor - 4) break; P.push([X, Y, 8 * Math.min(1, 0.15 + f * 1.3) * (1 - eat * 0.6)]); } if (P.length > 3) OFM.strand(q, name + k, T, k, P, { seed: j + 3, step: 9, leaf: 13 }); });
  },
});
// Sophie's water behind her, wherever she goes: the same water
OFK.sheet = function (q, T, P, w, R, seed) { const n = P.length - 1; if (n < 3) return; const S = P.map((p, i) => [p[0], p[1], w * 1.1 * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, i / n * 0.6 + 0.03))) * (0.8 + 0.4 * Duo.nz(i * 0.24 - T * 6, seed))]); OFM.water(q, 'ofmSh' + seed + (w | 0), T, S, { seed }); OFM.spray(q, T, S, Math.round(w * 1.4), seed, w / 9); };
Object.assign(OFF, {
  // what's wound round the arrow: whatever the one who made it is made of, creeper, ice or water. f: the near half of it
  wound(q, T, a, f) {
    const { x, L, y, k, by } = a; if (k < 0.4) return; const n = Math.max(8, Math.round(L / 5)), turns = 12.4 * L / 172, P = []; for (let i = 0; i <= n; i++) { const u = i / n, p = u * turns - T * 11, R = (6 + 7 * k) * Math.sin(Math.PI * clamp(u * 1.04, 0.03, 0.98)) ** 0.5 * (0.8 + 0.4 * Duo.nz(i * 0.33, 3)), c = f ? Math.cos(p) : -Math.cos(p); P.push([x - L + 12 + u * (L - 26), y + Math.sin(p) * R, c > 0 ? (1.6 + 3.2 * k) * Math.min(1, 0.4 + c) : 0]); }
    OFM.strand(q, 'ofmWd' + by + (f ? 1 : 0), T, by, P, { seed: f ? 1 : 2, dim: f ? 0 : 1, leaf: 10, step: 8 });
  },
  // and what comes loose from it on the way
  shed(q, T, a) { const G = this.MAKE[a.by].G; for (let i = 0; i < 24; i++) { const h = m => hash2(i, m, 4211), u = (h(1) + T * (1.3 + 0.9 * h(2))) % 1, x = a.x - 40 - (a.L + 210) * u * (0.55 + 0.5 * h(3)), y = a.y + (h(4) - 0.5) * 22 + (14 + 16 * h(5)) * Math.sin(u * 6 + i) * u + 20 * u * u, l = (6 + 6 * h(6)) * (1 - 0.45 * u), g = i * 2 + T * (8 + 6 * h(7)); if (a.by === 'archer') OFM.leaf(q, x, y, g, l, G); else if (a.by === 'duelist') this.shard(q, x, y, g, l * 1.3); else Duo.rect(q, x, y, l > 7 ? 3 : 2, 2, G[u < 0.5 ? 6 : 5]); } },
  // a pine: 3 kinds. lit: as it is with a fire going past it
  pine: (v, lit) => Duo.still('ofuPine' + v + (lit ? 'L' : ''), 120, 190, (put, D, W, H) => {
    const R = Duo.ramp(lit ? ['#120a12', '#241719', '#3f281c', '#6c4220', '#ac7030', '#ecb466'] : ['#070a14', '#0c131e', '#111d28', '#193036', '#2b4a44', '#53765e']), B = [150, 184, 124][v], hw = [40, 45, 36][v], N = [8, 10, 7][v]; for (let y = H - B; y < H; y++) { const s = (y - H + B) / B, j0 = (s / 0.94) ** 0.86 * N; for (let x = 0; x < W; x++) { const jt = Math.max(0, j0 + (s < 0.94 ? 0.62 * Math.min(1, j0) * (Duo.nz(x * 0.26 + v * 11, 7) + 0.5 * Duo.nz(x * 0.6 + v * 5, 19) - 0.75) : 0)), j = Math.floor(jt), f = jt - j;
      const m = 2.2 * Math.sin(j * 2.7 + v), dx = x + 0.5 - 60 - (s < 0.94 ? m * (1 - s) : 0), d = dx < 0 ? 0 : 1, ad = Math.abs(dx); if (s >= 0.94 || (f < 0.2 && ad < 2.5)) { if (ad < 3.4) D[y * W + x] = R[dx < 0 ? 2 : 1]; continue; }
      const g = f - 0.2 * ad / hw, w = hw * (0.1 + 0.9 * (j + 0.4) / N) * (0.8 + 0.4 * hash2(j, d, 4213 + v)) * (0.3 + 0.7 * clamp(g + 0.2, 0, 1) ** 0.8) * (0.78 + 0.44 * Duo.nz(y * 0.42 + j * 7, d * 3 + v * 5)); if (ad > w + (f < 0.06 ? -2 : 0)) continue; const e = ad / Math.max(1, w), n = Duo.nz(x * 0.3 + 40, y * 0.42 + v * 9) - 0.5;
      D[y * W + x] = R[clamp(Math.floor(1.9 + n * 2.8 - (g < 0.12 ? 1.3 : 0) + (g > 0.55 && e > 0.45 ? 0.9 : 0) + (lit ? 0.7 * (1 - e) + 0.4 : dx < 0 ? 0.9 * e : -0.7 * e) + (bayer(x, y) - 0.5) * 0.5), 0, 5)]; } }
  }),
  // a row of them going past. off: how far; base: where they stand; hot [x, reach, k]: a fire, and how strong it is
  pines(q, off, base, hot, sp = 118, n = 8) { const w = sp * n; for (let i = 0; i < n; i++) { const h = m => hash2(i, m, 4217), z = Math.round((((i + 0.7 * h(1)) * sp - off) % w + w) % w - 130), v = Math.floor(h(2) * 2.99), y = Math.round(base - 186 + 7 * h(3)); if (z > AW + 8) continue; q.drawImage(this.pine(v), z, y); if (!hot || hot[2] <= 0) continue; const k = 0.85 * Math.round(6 * hot[2] * clamp(1.25 - Math.abs(z + 60 - hot[0]) / hot[1], 0, 1)) / 6; if (k > 0.01) { const a = q.globalAlpha; q.globalAlpha = a * k; q.drawImage(this.pine(v, 1), z, y); q.globalAlpha = a; } } },
});
// the ice that comes up out of the top of the tree where the two of them land: big faceted pieces behind them and low ones in front (front), that break up and go everywhere
OFF.iceUp = function (q, e, front) {
  const I = OFW.ICE, t = e - 0.24; if (t > 0.62) return; for (let i = front ? 9 : 0; i < (front ? 19 : 9); i++) {
    const h = m => hash2(i, m, 4221), back = !front, k = easeOut(clamp((e - 0.07 * h(14)) / 0.13, 0, 1)), a = -Math.PI * (0.05 + 0.9 * (back ? (i + 0.15 + 0.7 * h(1)) / 9 : (i - 9 + 0.1 + 0.8 * h(1)) / 10)), c = Math.cos(a), s = Math.sin(a), l = ((back ? 84 : 40) + (back ? 118 : 70) * h(2) ** 1.7) * k * (back ? 1 - 0.34 * Math.abs(c) : 0.42 + 0.5 * Math.abs(c)), w = (back ? 6 : 8) + 8 * h(3), x0 = 326 + 58 * c * h(4), y0 = 294 + 7 * h(5), P = (u, v) => [x0 + c * u - s * v, y0 + s * u + c * v];
    if (t > 0) { const g = 1 - t / 0.62; for (let j = 0; j < 4; j++) { const m = n => hash2(i * 4 + j, n, 4223), u = (j + 0.7) / 4 * l, p = P(u, 0), v = 60 + 190 * m(1) + 40 * j, b = a + (m(2) - 0.5) * 1.1, L = l * 0.42 * (0.7 + 0.5 * m(3)) * g ** 0.7, r = a + (m(4) - 0.5) * 16 * t; if (L > 2.5) OFF.shard(q, p[0] + Math.cos(b) * v * t + Math.cos(r) * L * 0.5, p[1] + Math.sin(b) * v * t + 300 * t * t + Math.sin(r) * L * 0.5, r, L); } continue; }
    const sh = l * (0.58 + 0.14 * h(6)), r = w * (h(7) - 0.5) * 0.9, d = back ? -1.4 : 0, T = v => I[clamp(Math.round(v + d), 1, 6)], n = 3.1 + 1.5 * c + 0.5; Duo.poly(q, [P(-2, -w * 0.75 - 1.2), P(sh, -w - 1.2), P(l + 2.5, 0), P(sh * 1.04, w + 1.2), P(-2, w * 0.75 + 1.2)], I[0]);
    Duo.poly(q, [P(0, -w * 0.75), P(sh, -w), P(sh * 0.9, r), P(0, r * 0.7)], T(n)); Duo.poly(q, [P(0, r * 0.7), P(sh * 0.9, r), P(sh * 1.04, w), P(0, w * 0.75)], T(6 - n - 0.6)); Duo.poly(q, [P(sh, -w), P(l, 0), P(sh * 0.9, r)], T(n + 1.5)); Duo.poly(q, [P(sh * 0.9, r), P(l, 0), P(sh * 1.04, w)], T(6 - n + 0.7));
    Duo.poly(q, [P(l * 0.12, r * 0.75), P(sh * 0.9, r - 0.8), P(l * 0.98, 0), P(sh * 0.9, r + 0.7)], T(6.4)); for (let j = 0; j < 3; j++) { const u = sh * (0.18 + 0.26 * j + 0.1 * h(8 + j)), z = w * (0.5 + 0.4 * h(11 + j)); Duo.poly(q, [P(u, r), P(u + z * 0.9, -z), P(u + z * 0.9 + 1.6, -z * 0.9), P(u + 1.4, r)], T(n + (j % 2 ? 1.4 : -1.3))); }
  }
};
