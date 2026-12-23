// THE FRAME OF A SPECIAL CARD (2026-12-21). For tools/threepots.js; a concept, not wired into the game.
// The user asked for "a special border ... kinda like hearthstone legendary cards? maybe animated/ shiny", turned down thin edges and things
// stamped on by code ("ok make it look actually good tho"), and liked a frame drawn as a picture the way the card pictures are (tools/cardart.js:
// shapes filled dot by dot, short hand-picked ramps, light from the top left, outlines in colour). Then: "less in your face", "change dragon
// based on color and make it more cohesive and blended", "more blended with the border", and at last "can you give me 5 unique options and then
// really see what i like the most". So there are FIVE frames here, each its own idea, each cast in the card's suit colour:
//   dragon  a dragon's head on the top edge, wings folded along it, the edge in its scales
//   royal   a crown, laurel along the top, capped corners, a roped edge
//   forge   black iron, riveted corner plates, a seam of fire in the groove, a brazier on top that burns
//   thorn   no metal at all: two briars wound round the card, thorns, leaves, one flower
//   tarot   a thin gilt line round a band of night sky, a sun on top, moons and stars
// What moves is small and slow, and is laid over the picture in fixed steps.
const CardFrame = (() => {
  const FW = 176, FH = 256, OX = 20, OY = 44, CWD = 136, CHT = 192;          // (the card sits at OX, OY inside the frame's own picture)
  const X0 = OX - 3, X1 = OX + CWD + 2, Y0 = OY - 3, Y1 = OY + CHT + 2;          // (the edge: seven wide, three outside the card and four over it)
  const STYLES = ['dragon', 'royal', 'forge', 'thorn', 'tarot', 'briar', 'drake', 'gem'];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), css = q => `rgb(${q[0]},${q[1]},${q[2]})`;
  const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const bay = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16;
  const ramp = (cols, v, x, y) => { const f = Math.max(0, Math.min(0.9999, v)) * (cols.length - 1), i = Math.floor(f); return cols[f - i > bay(x, y) ? i + 1 : i]; };
  const mask = () => new Uint8Array(FW * FH);
  function poly(pts, m = mask()) {
    for (let y = 0; y < FH; y++) { const cy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= cy) !== (b[1] <= cy)) xs.push(a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(FW - 1, Math.floor(xs[k + 1] - 0.5)); x++) m[y * FW + x] = 1; }
    return m;
  }
  function cap(m, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(FH - 1, Math.ceil(Math.max(y0, y1) + R)); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(FW - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
      const t = Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L2)), px = x0 + dx * t - x - 0.5, py = y0 + dy * t - y - 0.5, r = r0 + (r1 - r0) * t;
      if (px * px + py * py <= r * r) m[y * FW + x] = 1; }
    return m;
  }
  function path(pts, r0, r1, m = mask()) {
    let L = 0; const seg = []; for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let a = 0; for (let i = 0; i + 1 < pts.length; i++) { cap(m, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * a / L, r0 + (r1 - r0) * (a + seg[i]) / L); a += seg[i]; }
    return m;
  }
  const disc = (cx, cy, r, m = mask()) => cap(m, cx, cy, cx, cy, r, r);
  const join = (...ms) => { const m = mask(); for (const q of ms) for (let i = 0; i < m.length; i++) if (q[i]) m[i] = 1; return m; };
  const minus = (m, q) => { const o = mask(); for (let i = 0; i < m.length; i++) o[i] = m[i] && !q[i] ? 1 : 0; return o; };
  const flip = pts => pts.map(([x, y]) => [FW - x, y]).reverse();          // (shapes are drawn on the right and turned over for the left)
  const both = pts => join(poly(pts), poly(flip(pts)));
  const bothPath = (pts, r0, r1) => join(path(pts, r0, r1), path(pts.map(([x, y]) => [FW - x, y]), r0, r1));

  // each suit's metal, shadow to light (a hue that turns as it lightens, never black to white), and what its stones and eyes are
  const PAL = {
    blade: { metal: ['#240a0c', '#561214', '#8c2218', '#bc3c20', '#e0643a', '#ffb890'], gem: ['#3a2408', '#8a5a14', '#e0a020', '#ffe09a'], eye: ['#ffc062', '#fff2cc', '#c8801c'] },
    cup: { metal: ['#241008', '#5c2c0e', '#9a5a16', '#d08a22', '#f6c04e', '#fff0b8'], gem: ['#3a0a0e', '#8a1c14', '#e0401c', '#ff9a5a'], eye: ['#ff7a2a', '#fff2cc', '#c8401c'] },
    leaf: { metal: ['#0a1a10', '#163a22', '#266238', '#3e9058', '#7cc88a', '#dcf6cc'], gem: ['#3a2408', '#8a5a14', '#e0a020', '#ffe09a'], eye: ['#ffc062', '#fff2cc', '#c8801c'] },
    stone: { metal: ['#131317', '#2e2e36', '#565660', '#878790', '#bcbcc2', '#f2f2f0'], gem: ['#3a0a0e', '#8a1c14', '#e0401c', '#ff9a5a'], eye: ['#ff7a2a', '#fff2cc', '#c8401c'] },
  };
  const BONE = ['#3a2a1c', '#7a6444', '#b8a274', '#e8dcb0', '#fff8e0'].map(rgb);
  const IRON = ['#0c0a0c', '#1e1a1e', '#343036', '#524c54', '#7a727a', '#a8a0a4'].map(rgb);
  const WOOD = ['#140c08', '#2e1c10', '#4e321c', '#74502c', '#a07a48', '#d0b078'].map(rgb);
  const NIGHT = ['#0e0a14', '#16101e', '#1e1830'].map(rgb);

  const built = {};
  function build(style, suit) {
    style = STYLES.includes(style) ? style : 'dragon'; suit = PAL[suit] ? suit : 'cup';
    const key = style + ':' + suit; if (built[key]) return built[key];
    const M = PAL[suit].metal.map(rgb), GEM = PAL[suit].gem.map(rgb), EYE = PAL[suit].eye.map(rgb);
    const c = document.createElement('canvas'); c.width = FW; c.height = FH; const g = c.getContext('2d'), im = g.createImageData(FW, FH), d = im.data;
    const kind = new Uint8Array(FW * FH);          // (1 the main material, which the shine crosses; 2 the part that glows; 3 everything else)
    const T = { K: 1, M, GEM, EYE, suit, lights: [] };
    const set = T.set = (x, y, q) => { if (x < 0 || y < 0 || x >= FW || y >= FH || !q) return; const o = (y * FW + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; kind[y * FW + x] = T.K; };
    const fill = T.fill = (m, shade) => {
      const L = new Int16Array(FW * FH), U = new Int16Array(FW * FH), R = new Int16Array(FW * FH), D = new Int16Array(FW * FH);
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (m[i]) { L[i] = (x ? L[i - 1] : 0) + 1; U[i] = (y ? U[i - FW] : 0) + 1; } }
      for (let y = FH - 1; y >= 0; y--) for (let x = FW - 1; x >= 0; x--) { const i = y * FW + x; if (m[i]) { R[i] = (x < FW - 1 ? R[i + 1] : 0) + 1; D[i] = (y < FH - 1 ? D[i + FW] : 0) + 1; } }
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (m[i]) set(x, y, shade(x, y, { l: L[i], u: U[i], r: R[i], d: D[i], edge: L[i] === 1 || U[i] === 1 || R[i] === 1 || D[i] === 1 })); }
    };
    // a worked piece: a dark line round it, a bright line just inside its top and left, falling away to the bottom right
    const solid = T.solid = (cols, o = {}) => (x, y, e) => {
      if (e.edge) return cols[0];
      const lit = Math.min(e.u, e.l * 1.2), dep = o.depth || 7;
      if (lit <= 2 && !(e.d <= 2 || e.r <= 2)) return cols[cols.length - 1];
      if (e.d === 2 || e.r === 2) return cols[1];
      return ramp(cols, (o.base == null ? 0.78 : o.base) - Math.min(lit, dep) / dep * (o.fall == null ? 0.42 : o.fall) - (o.scale && (x + y * 2) % 4 === 0 ? 0.16 : 0), x, y);
    };
    // the edge. face(along, dd, light) may answer with a colour for the two rows of its face, for a pattern; cols is the material.
    T.ring = (cols, face) => { for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const dl = x - X0, dr = X1 - x, du = y - Y0, db = Y1 - y, dd = Math.min(dl, dr, du, db); if (dd > 6) { x = X1 - 7; continue; }
      if (dl + du < 2 || dr + du < 2 || dl + db < 2 || dr + db < 2) continue;
      const light = dd === du || dd === dl, along = dd === du || dd === db ? x : y;
      let q = dd === 0 ? cols[0] : dd === 1 ? (light ? cols[5] : cols[2]) : dd === 4 ? (light ? cols[1] : cols[4]) : dd === 5 ? cols[2] : dd === 6 ? cols[0] : (face && face(along, dd, light, x, y)) || (light ? cols[4 - (dd === 3 ? 1 : 0)] : cols[3 - (dd === 3 ? 1 : 0)]);
      set(x, y, q); } };
    T.stone = (cx, cy, r, ph = 0) => { const k = T.K; T.K = 3; fill(disc(cx, cy, r + 1.4), () => M[0]); fill(disc(cx, cy, r), (x, y) => { const v = Math.hypot(x + 0.5 - (cx - r * 0.35), y + 0.5 - (cy - r * 0.35)) / (r * 1.5); return v < 0.22 ? rgb('#fff2cc') : ramp(GEM, 0.95 - v, x, y); }); T.K = k; T.lights.push([cx, cy, ph, css(GEM[3])]); };
    const anim = DRAW[style](T) || null;
    g.putImageData(im, 0, 0);
    // the same picture twice more for the light to use: its main material gone pale (the shine), and its glowing part gone hot
    const alt = (want, fn) => { const c2 = document.createElement('canvas'); c2.width = FW; c2.height = FH; const g2 = c2.getContext('2d'), im2 = g2.createImageData(FW, FH), d2 = im2.data; for (let i = 0; i < FW * FH; i++) if (kind[i] === want) { const q = fn([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); if (q) { d2[i * 4] = q[0]; d2[i * 4 + 1] = q[1]; d2[i * 4 + 2] = q[2]; d2[i * 4 + 3] = 255; } } g2.putImageData(im2, 0, 0); return c2; };
    const lum = q => (q[0] * 2 + q[1] * 3 + q[2]) / 6, S = T.shineOf || M;
    const shine = alt(1, q => (lum(q) < lum(S[2]) - 1 ? null : lum(q) > lum(S[3]) ? [255, 255, 255] : S[5]));
    const hot = alt(2, T.hotOf || (q => (lum(q) <= lum(M[1]) ? null : lum(q) >= lum(M[3]) ? M[4] : M[3])));
    return (built[key] = { over: c, shine, hot, lights: T.lights, anim, M: M.map(css), every: T.every || 6 });
  }

  const DRAW = {
    // ------------------------------------------------------------ 1 THE DRAGON
    dragon(T) {
      const { M, EYE, fill, solid, set } = T;
      if (!T.noRing) {
      T.ring(M, (along, dd, light) => { const s = (along + (dd === 3 ? 2 : 0)) % 4; return s === 0 ? M[light ? 2 : 1] : s === 1 && dd === 2 && light ? M[5] : null; });          // (scales: the edge is its body carried round the card)
      if (!T.quiet) for (const cx of [X1 - 2, X0 + 3]) { fill(disc(cx, Y1 - 2, 6.4), (x, y, e) => { if (e.edge) return M[0]; const v = Math.hypot(x - cx + 2, y - (Y1 - 2) + 2) / 9; return v > 0.86 ? M[1] : ramp(M, 1 - v * 0.8, x, y); }); T.stone(cx, Y1 - 2, 2.4, cx); }
      if (T.quiet) { fill(poly([[82, Y1 - 2], [88, Y1 - 5], [94, Y1 - 2], [88, Y1 + 5]]), solid(M, { depth: 4 })); T.stone(88, Y1 - 1, 1.6, 4.2); }
      else { fill(poly([[77, Y1 - 3], [88, Y1 - 7], [99, Y1 - 3], [94, Y1 + 3], [88, Y1 + 9], [82, Y1 + 3]]), solid(M, { depth: 5 })); T.stone(88, Y1, 2.4, 4.2); }
      }
      const WR = [127, 29], skin = [[104, 40], [114, 33], WR, [144, 28], [145, 34], [155, 35], [154, 40], [160, 45], [152, 46], [120, 46]];
      // (quiet: no wings, no outer horns, no bosses on the lower corners; the head and its two horns are all that stands above the card)
      if (T.quiet) fill(both([[136, Y0 + 2], [136, Y0 - 1], [122, Y0 - 4], [104, Y0 - 5], [104, Y0 + 4]]), solid(M, { depth: 4 }));
      else fill(both([[X1 + 1, Y0 + 4], [X1 + 1, Y0 - 1], [150, Y0 - 6], [122, Y0 - 9], [104, Y0 - 6], [104, Y0 + 4]]), solid(M, { depth: 5 }));          // (the top edge lifts toward the shoulders)
      if (!T.quiet) {
      T.K = 2;
      fill(both(skin), (x, y, e) => { if (e.edge) return M[0]; if (e.u === 2) return M[2]; const fx = x < 88 ? FW - x : x, fold = Math.abs(Math.sin(Math.atan2(y - WR[1], fx - WR[0]) * 4.2 + 0.4)); return ramp(M, 0.6 - Math.min(e.u, 9) / 9 * 0.26 - (1 - fold) * 0.2 - ((x + y * 2) % 4 === 0 ? 0.1 : 0), x, y); });
      T.K = 1;
      for (const f of [[WR, [136, 27], [144, 28]], [WR, [142, 30], [155, 35]], [WR, [144, 36], [160, 45]]]) fill(bothPath(f, 1.5, 0.8), (x, y, e) => (e.u === 1 ? M[5] : e.d === 1 ? M[1] : M[4]));
      fill(bothPath([[102, 40], [114, 33], WR], 3.4, 2.2), solid(M, { depth: 5, scale: true }));
      fill(bothPath([[WR[0], WR[1] - 1], [WR[0] + 2, WR[1] - 5]], 1.5, 0.5), solid(M, { depth: 3 }));
      }
      fill(poly([[58, 47], [66, 40], [70, 32], [77, 24], [99, 24], [106, 32], [110, 40], [118, 47]]), solid(M, { base: 0.62, depth: 9, fall: 0.3, scale: true }));
      fill(bothPath([[97, 17], [104, 10], [108, 4], [107, 0]], 3.3, 0.8), solid(M, { depth: 4, fall: 0.5 })); if (!T.quiet) fill(bothPath([[102, 25], [110, 22], [115, 16]], 2.4, 0.6), solid(M, { depth: 4, fall: 0.5 }));
      fill(poly([[85, 15], [88, 6], [91, 15]]), solid(M, { depth: 3 }));
      const half = [[88, 13], [96, 14], [103, 18], [104, 24], [101, 28], [99, 34], [96, 41], [93, 46], [88, 48]];
      fill(poly(half.concat(flip(half).slice(1, -1))), solid(M, { base: 0.74, depth: 10, fall: 0.36 }));
      fill(both([[103, 24], [108, 27], [102, 29]]), solid(M, { depth: 3 })); fill(both([[100, 30], [104, 34], [99, 35]]), solid(M, { depth: 3 }));
      fill(poly([[85, 23], [91, 23], [92.5, 40], [88, 45], [83.5, 40]]), (x, y, e) => (e.l <= 1 ? M[5] : e.r <= 1 ? M[2] : x < 88 ? M[5] : M[4]));
      for (const s of [1, -1]) for (let k = 0; k < 4; k++) set(Math.round(88 + s * (2 + k * 0.5)) - (s < 0 ? 1 : 0), Math.round(27 + k * 3.4), M[2]);
      fill(both([[89, 20], [95, 16], [103, 16], [106, 20], [99, 23], [91, 24]]), (x, y, e) => (e.d === 1 ? M[0] : e.u === 1 ? M[5] : e.edge ? M[1] : e.u === 2 ? M[5] : M[4]));
      T.K = 3;
      fill(both([[91, 24], [99, 23], [102, 25], [100, 28], [93, 28]]), () => M[0]);
      for (const s of [1, -1]) { const X = x => (s > 0 ? x : FW - 1 - x); for (let x = 95; x <= 99; x++) set(X(x), 25, EYE[0]); for (let x = 93; x <= 98; x++) set(X(x), 26, EYE[0]); for (let x = 94; x <= 97; x++) set(X(x), 27, EYE[2]); set(X(96), 25, EYE[1]); set(X(96), 26, EYE[1]);
        set(X(91), 42, M[0]); set(X(92), 42, M[0]); set(X(92), 41, M[0]); set(X(91), 43, EYE[2]); for (let k = 0; k < 6; k++) set(X(93 + Math.round(k * 0.9)), 45 - Math.round(k * 1.5), M[0]); }
      for (const t of [[[91, 46], [94, 45], [92.5, 51]], [[95, 42], [98, 40], [97, 46]], [[98, 36], [100, 35], [100, 40]]]) fill(both(t), (x, y, e) => (e.l === 1 && x >= 88 || e.r === 1 && x < 88 ? BONE[2] : BONE[4]));
      return (g, fx, fy, t, B) => {
        if (T.quiet) { const e = Math.sin(t * 0.7); if (e > 0.82) for (const ex of [96, 79]) { g.fillStyle = '#fff2cc'; g.fillRect(fx + ex, fy + 25, 1, 2); } return; }          // (only the eyes, slowly)
        const br = 0.5 + 0.5 * Math.sin(t * 1.1), reach = 6 + br * 16;          // (a little light in the wings, near the shoulders)
        for (const s of [1, -1]) for (let k = 0; k < reach; k += 2) { const sx = s > 0 ? 106 + k : 70 - k - 2; if (k > reach - 6 && (k >> 1) % 2) continue; g.drawImage(B.hot, sx, 0, 2, 60, fx + sx, fy, 2, 60); }
        const e = 0.5 + 0.5 * Math.sin(t * 1.5); if (e > 0.6) for (const ex of [96, 79]) { g.fillStyle = '#fff2cc'; g.fillRect(fx + ex - 1, fy + 25, 3, 2); if (e > 0.9) { g.fillStyle = '#ffc062'; g.fillRect(fx + ex - 3, fy + 26, 7, 1); } }
      };
    },

    // (2026-12-21, the user, after the briar dragon: "i think just the dragon is fine for the special cards but i want it to be more subtle")
    drake(T) { T.quiet = true; const a = DRAW.dragon(T); T.every = 16; return a; },

    // ------------------------------------------------------------ 2 ROYAL: a crown, laurel, capped corners, a roped edge
    royal(T) {
      const { M, fill, solid, set } = T;
      T.ring(M, (along, dd, light, x, y) => ((x + y + (dd === 3 ? 1 : 0)) % 4 === 0 ? M[light ? 2 : 1] : (x + y + (dd === 3 ? 1 : 0)) % 4 === 1 && light ? M[5] : null));          // (a twisted rope)
      // a cap on each corner: an L of thicker metal, a stone set in its angle
      for (const [cx, cy, sx, sy] of [[X1, Y0, -1, 1], [X0, Y0, 1, 1], [X1, Y1, -1, -1], [X0, Y1, 1, -1]]) {
        const o = -3, a = 16, w = 8, P = (u, v) => [cx + sx * (u + o) + (sx < 0 ? 1 : 0), cy + sy * (v + o) + (sy < 0 ? 1 : 0)];
        fill(poly([P(0, 0), P(a, 0), P(a - 3, w), P(w, w), P(w, a - 3), P(0, a)]), solid(M, { depth: 4 }));
        T.stone(cx + sx * 2.5 + 0.5, cy + sy * 2.5 + 0.5, 1.8, cx + cy);
      }
      // laurel: a stem along the top from the crown to each corner, leaves in pairs leaning outward
      fill(bothPath([[104, 38], [124, 35], [142, 37]], 1.1, 0.7), () => M[2]);
      for (let k = 0; k < 6; k++) { const x = 108 + k * 6.4, y = 37 - Math.sin(k / 5 * Math.PI) * 2.4;
        fill(both([[x - 1, y], [x + 4, y - 7 + k * 0.4], [x + 7, y - 6 + k * 0.4], [x + 5, y]]), (px, py, e) => (e.u === 1 ? M[5] : e.edge ? M[1] : M[4]));
        fill(both([[x, y + 1], [x + 6, y + 2], [x + 8, y + 5], [x + 3, y + 5]]), (px, py, e) => (e.edge ? M[1] : M[3])); }
      // the crown: a band with three stones, five points with a ball on each, the middle one tallest
      fill(poly([[69, 39], [66, 21], [75, 30], [80, 15], [88, 27], [96, 15], [101, 30], [110, 21], [107, 39]]), solid(M, { base: 0.8, depth: 8, fall: 0.4 }));
      fill(poly([[86, 27], [88, 9], [90, 27]]), solid(M, { depth: 3 }));
      for (const [bx, by, r] of [[66, 20, 2.4], [80, 14, 2.6], [88, 7, 3], [96, 14, 2.6], [110, 20, 2.4]]) fill(disc(bx, by, r), (x, y, e) => (e.edge ? M[0] : x < bx && y < by ? M[5] : M[3]));
      fill(poly([[67, 44], [68, 36], [108, 36], [109, 44]]), solid(M, { base: 0.84, depth: 5, fall: 0.4 }));
      for (let x = 70; x < 107; x += 2) set(x, 37, M[5]);
      T.stone(88, 40.5, 2.6, 0); T.stone(76, 40.5, 1.7, 1.5); T.stone(100, 40.5, 1.7, 3);
      for (const hx of [70, 82, 94, 105]) { set(hx, 40, M[5]); set(hx, 41, M[2]); }
      // under the middle: a small shield hung on the edge
      fill(poly([[78, Y1 - 5], [98, Y1 - 5], [98, Y1 + 3], [88, Y1 + 11], [78, Y1 + 3]]), solid(M, { depth: 5 })); T.stone(88, Y1 + 1, 2.6, 4.2);
      fill(bothPath([[100, Y1 - 1], [108, Y1 + 3], [114, Y1 + 1]], 1.8, 0.6), solid(M, { depth: 2 }));
      return null;
    },

    // ------------------------------------------------------------ 3 FORGE: black iron, a seam of fire, a brazier that burns
    forge(T) {
      const { M, fill, solid, set } = T, HOTC = T.suit === 'stone' ? ['#8a2416', '#e0401c', '#ff7a2a', '#ffc062'].map(rgb) : [M[2], M[3], M[4], M[5]];          // (the fire is the suit's colour; grey Stone gets plain ember)
      T.shineOf = IRON; T.every = 9;
      T.ring(IRON, (along, dd, light, x, y) => { if (dd !== 3) { T.K = 1; return (x * 3 + y * 5) % 11 === 0 ? IRON[2] : null; } T.K = 2; return HOTC[Math.floor((Math.sin(along * 0.19) * 0.5 + 0.5 + hash(along >> 1, 1, 3) * 0.5) * 2.6) % 4]; });          // (the groove is full of fire)
      T.K = 1;
      T.hotOf = q => [255, 242, 204];
      // a plate bolted over each corner: eight-sided, four rivets, a crack with the fire showing
      for (const [cx, cy, sx, sy] of [[X1 - 2, Y0 + 2, 1, -1], [X0 + 3, Y0 + 2, -1, -1], [X1 - 2, Y1 - 2, 1, 1], [X0 + 3, Y1 - 2, -1, 1]]) {
        const r = 9, k = 4; fill(poly([[cx - r + k, cy - r], [cx + r - k, cy - r], [cx + r, cy - r + k], [cx + r, cy + r - k], [cx + r - k, cy + r], [cx - r + k, cy + r], [cx - r, cy + r - k], [cx - r, cy - r + k]]), solid(IRON, { depth: 5, base: 0.7 }));
        fill(poly([[cx + sx * 9, cy + sy * 5], [cx + sx * 14, cy + sy * 12], [cx + sx * 6, cy + sy * 9]]), solid(IRON, { depth: 3 }));          // (a spike outward)
        for (const [ox, oy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { set(cx + ox, cy + oy, IRON[5]); set(cx + ox + 1, cy + oy, IRON[1]); set(cx + ox, cy + oy + 1, IRON[1]); }
        T.K = 3; for (let i = 0; i < 7; i++) set(cx - 3 + i + (i > 3 ? -1 : 0), cy - 2 + Math.round(i * 0.7) + (i === 3 ? 1 : 0), HOTC[i % 3 + 1]); T.K = 1;
      }
      // the brazier: a bowl on two feet, coals heaped in it (the flame itself is drawn live)
      fill(both([[96, 45], [101, 45], [104, 38], [99, 38]]), solid(IRON, { depth: 3 }));
      fill(poly([[66, 30], [110, 30], [106, 38], [100, 42], [76, 42], [70, 38]]), solid(IRON, { depth: 7, base: 0.72 }));
      fill(poly([[63, 27], [113, 27], [113, 31], [63, 31]]), (x, y, e) => (e.edge ? IRON[0] : y === 28 ? IRON[5] : IRON[3]));
      for (let x = 68; x < 110; x += 6) { set(x, 29, IRON[5]); set(x + 1, 29, IRON[1]); }
      T.K = 3; for (const [cx, cy, r] of [[72, 25, 3], [79, 23, 3.6], [87, 22, 4], [95, 23, 3.6], [103, 25, 3], [83, 26, 3], [92, 26, 3]]) fill(disc(cx, cy, r), (x, y, e) => (e.edge ? IRON[1] : hash(x, y, 9) < 0.45 ? HOTC[2] : hash(x, y, 4) < 0.5 ? HOTC[1] : IRON[2])); T.K = 1;
      // under the middle: a plate with one slot cut in it
      fill(poly([[76, Y1 - 4], [100, Y1 - 4], [103, Y1 + 2], [96, Y1 + 8], [80, Y1 + 8], [73, Y1 + 2]]), solid(IRON, { depth: 5, base: 0.7 }));
      T.K = 3; for (let x = 82; x <= 94; x++) { set(x, Y1 + 1, HOTC[x % 3 === 0 ? 3 : 2]); set(x, Y1 + 2, HOTC[1]); } T.K = 1; T.lights.push([88, Y1 + 2, 2, css(HOTC[3])]);
      const F = HOTC.map(css);
      return (g, fx, fy, t, B) => {
        // the fire runs along the groove: a few bright lengths going round
        const per = 2 * (CWD + CHT); for (let n = 0; n < 3; n++) { const s = ((t * 0.11 + n / 3) % 1) * per; for (let k = 0; k < 26; k += 1) { const u = (s + k) % per, px = u < CWD ? X0 + 3 + u : u < CWD + CHT ? X1 - 3 : u < 2 * CWD + CHT ? X1 - 3 - (u - CWD - CHT) : X0 + 3, py = u < CWD ? Y0 + 3 : u < CWD + CHT ? Y0 + 3 + (u - CWD) : u < 2 * CWD + CHT ? Y1 - 3 : Y1 - 3 - (u - 2 * CWD - CHT); if (k > 20 && k % 2) continue; g.drawImage(B.hot, Math.round(px), Math.round(py), 1, 1, fx + Math.round(px), fy + Math.round(py), 1, 1); } }
        // the flame over the coals, and a spark or two off it
        for (let i = 0; i < 38; i++) { const x = 69 + i, env = Math.sin(i / 37 * Math.PI), h = Math.round(env * (7 + Math.sin(i * 0.5 + t * 6) * 2.5 + Math.sin(i * 0.23 - t * 3.7) * 2 + hash(i, Math.floor(t * 10), 2) * 3)); for (let k = 0; k < h; k++) { const u = k / h; if (u > 0.6 && hash(i, k + Math.floor(t * 10), 5) < (u - 0.6) * 1.8) continue; g.fillStyle = u < 0.25 ? '#fff2cc' : u < 0.5 ? F[3] : u < 0.78 ? F[2] : F[1]; g.fillRect(fx + x, fy + 22 - k, 1, 1); } }
        for (let i = 0; i < 5; i++) { const u = (t * (0.3 + i * 0.07) + i * 0.21) % 1, px = fx + 74 + hash(i, 1, 61) * 28 + Math.sin(t * 2 + i) * 3, py = fy + 16 - u * 18; g.fillStyle = u < 0.4 ? '#fff2cc' : u < 0.75 ? F[3] : F[1]; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
      };
    },

    // ------------------------------------------------------------ 4 THORN: two briars wound round the card, leaves, one flower
    thorn(T) {
      const { M, fill, solid, set } = T; T.shineOf = WOOD; T.every = 11;
      T.ring(WOOD.map((q, i) => WOOD[Math.max(0, i - 1)]), (along, dd, light, x, y) => ((along + dd) % 5 === 0 ? WOOD[1] : null));          // (old dark wood under them)
      // the briars: two stems on each side, weaving over and under; then thorns, then leaves
      const stems = [];
      for (const ph of [0, Math.PI]) {
        const a = [], b = []; for (let y = Y1 + 2; y >= Y0 - 2; y -= 4) a.push([X1 - 3 + Math.sin(y * 0.11 + ph) * 3.4, y]); for (let x = 88; x <= X1 + 1; x += 4) b.push([x, Y1 - 3 + Math.sin(x * 0.13 + ph) * 3]);
        const top = []; for (let x = X1 + 1; x >= 104; x -= 4) top.push([x, Y0 + 3 + Math.sin(x * 0.13 + ph) * 3]);
        stems.push([a, ph ? 2 : 2.6], [b, ph ? 1.8 : 2.4], [top, ph ? 1.8 : 2.4]);
      }
      for (const [pts, r] of stems) fill(bothPath(pts, r, r * 0.85), (x, y, e) => { if (e.edge) return WOOD[0]; const lit = Math.min(e.u, e.l); return lit <= 2 ? WOOD[5 - ((x + y) % 5 === 0 ? 1 : 0)] : (e.d <= 2 || e.r <= 2) ? WOOD[1] : WOOD[3]; });
      T.K = 3;
      for (let k = 0; k < 13; k++) { const y = Y0 + 12 + k * 14.6, out = 4 + (k % 2) * 1.5; fill(both([[X1 - 1, y - 2], [X1 + out + 2, y - 4 + (k % 3)], [X1 - 1, y + 2]]), (x, y2, e) => (e.u === 1 ? BONE[4] : e.edge ? WOOD[1] : BONE[2])); }
      for (let k = 0; k < 5; k++) { const x = 104 + k * 11; for (const [yy, s] of [[Y0 - 1, -1], [Y1 + 1, 1]]) fill(both([[x - 2, yy], [x + 1 + (k % 2), yy + s * (4.5 + (k % 2))], [x + 2, yy]]), (px, py, e) => (e.edge ? WOOD[1] : BONE[3])); }
      const leaf = (x, y, dx, dy, big = 1) => { const nx = -dy, ny = dx, L = 8 * big, W2 = 3 * big; fill(poly([[x, y], [x + dx * L * 0.45 + nx * W2, y + dy * L * 0.45 + ny * W2], [x + dx * L, y + dy * L], [x + dx * L * 0.45 - nx * W2, y + dy * L * 0.45 - ny * W2]]), (px, py, e) => { if (e.edge) return M[0]; const side = (px - x) * nx + (py - y) * ny; return Math.abs(side) < 0.6 ? M[1] : side < 0 ? M[4] : M[2]; }); };
      for (const [x, y, dx, dy, b] of [[X1, 78, 0.8, -0.6, 1], [X1 - 1, 124, 0.9, 0.44, 1.1], [X1, 176, 0.7, -0.7, 1], [X1 - 1, 214, 0.86, 0.5, 0.9], [134, Y0, 0.5, -0.86, 1], [146, Y1, 0.6, 0.8, 1], [116, Y1 + 1, -0.3, 0.95, 0.9]]) { leaf(x, y, dx, dy, b); leaf(FW - x, y, -dx, dy, b); }
      // a tendril curling up off each top corner
      fill(bothPath([[X1 - 4, Y0], [X1 + 3, Y0 - 7], [X1 - 1, Y0 - 13], [X1 - 7, Y0 - 9], [X1 - 5, Y0 - 5]], 1.7, 0.6), (x, y, e) => (e.u === 1 ? WOOD[5] : WOOD[3]));
      // the flower on top: two leaves under it, five petals, a stone for its heart
      if (!T.noFlower) {
      leaf(98, 38, 0.92, -0.38, 1.7); leaf(78, 38, -0.92, -0.38, 1.7);
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5, px = 88 + Math.cos(a) * 7.4, py = 31 + Math.sin(a) * 7.4; fill(disc(px, py, 5.6), (x, y, e) => { if (e.edge) return M[0]; const v = Math.hypot(x - 88, y - 31) / 13; return ramp([M[2], M[3], M[4], M[5]], v + (x < px ? 0.15 : -0.1), x, y); }); }
      T.stone(88, 31, 3, 0);
      }
      // a knot of roots under the middle
      if (!T.noFlower) {
      for (const [dx, l] of [[-7, 8], [0, 12], [7, 8]]) fill(path([[88 + dx * 0.4, Y1 - 2], [88 + dx, Y1 + l * 0.5], [88 + dx * 1.3, Y1 + l]], 2.2, 0.6), (x, y, e) => (e.l === 1 ? WOOD[5] : e.edge ? WOOD[0] : WOOD[3]));
      }
      T.leaf = leaf;
      const pc = [M[5], M[4], M[3]].map(css);
      return (g, fx, fy, t) => {          // (a petal lets go now and then and comes down past the card)
        for (let i = 0; i < 3; i++) { const u = (t * 0.09 + i * 0.37) % 1; if (u > 0.75) continue; const k = u / 0.75, px = fx + 88 + (i - 1) * 14 + Math.sin(k * 9 + i * 2) * 10 + k * (i - 1) * 40, py = fy + 34 + k * 190; g.fillStyle = pc[i % 3]; g.fillRect(Math.round(px), Math.round(py), 2, 1); g.fillRect(Math.round(px) + (Math.sin(k * 20) > 0 ? 1 : 0), Math.round(py) + 1, 1, 1); }
      };
    },

    // ------------------------------------------------------------ 5 TAROT: a gilt line round a band of night, a sun, moons and stars
    tarot(T) {
      const { M, fill, solid, set } = T; T.every = 8;
      const stars = [];
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const dl = x - X0, dr = X1 - x, du = y - Y0, db = Y1 - y, dd = Math.min(dl, dr, du, db); if (dd > 6) { x = X1 - 7; continue; }
        if (dl + du < 2 || dr + du < 2 || dl + db < 2 || dr + db < 2) continue;
        T.K = dd >= 2 && dd <= 4 ? 3 : 1;
        let q = dd === 0 || dd === 6 ? M[0] : dd === 1 ? (dd === du || dd === dl ? M[5] : M[3]) : dd === 5 ? M[3] : ramp(NIGHT, 0.5 + Math.sin((x + y) * 0.05) * 0.5, x, y);
        if (dd === 3 && hash(x, y, 11) < 0.07) { q = M[4]; stars.push([x, y]); }
        set(x, y, q);
      }
      T.K = 1;
      const star = (cx, cy, r, w = 0.28) => { const p = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * w : r; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } fill(poly(p), (x, y, e) => (e.edge ? M[1] : x < cx && y < cy ? M[5] : M[4])); set(Math.round(cx - 0.5), Math.round(cy - 0.5), rgb('#ffffff')); };
      const moon = (cx, cy, r, s) => fill(minus(disc(cx, cy, r), disc(cx + s * r * 0.55, cy, r * 0.82)), (x, y, e) => (e.edge ? M[1] : e.u <= 2 ? M[5] : M[4]));
      // the sun: long rays and short ones by turns, a rim, a face of plain gold with a stone for its eye
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, long = k % 2 === 0, r0 = 10, r1 = long ? 22 : 16, w = long ? 0.2 : 0.16;
        fill(poly([[88 + Math.cos(a - w) * r0, 28 + Math.sin(a - w) * r0], [88 + Math.cos(a) * r1, 28 + Math.sin(a) * r1], [88 + Math.cos(a + w) * r0, 28 + Math.sin(a + w) * r0]]), (x, y, e) => (e.edge ? M[2] : long ? M[5] : M[4])); }
      fill(disc(88, 28, 11.4), (x, y, e) => { if (e.edge) return M[0]; const dd = Math.hypot(x + 0.5 - 88, y + 0.5 - 28); if (dd > 8.6 && dd < 9.8) return M[1]; return ramp(M, 1.05 - Math.hypot(x - 84, y - 24) / 34, x, y); });
      T.stone(88, 28, 2.6, 0);
      // a moon on each top corner turned toward the sun, a star on each lower corner, one half-way down each side, one under the middle
      moon(X1 - 5, Y0 - 8, 6.4, -1); moon(X0 + 6, Y0 - 8, 6.4, 1);
      star(X1 - 2, Y1 - 2, 8); star(X0 + 3, Y1 - 2, 8); star(X1 - 2, 140, 5.5); star(X0 + 3, 140, 5.5); star(88, Y1 + 1, 9, 0.24);
      for (const s of [1, -1]) for (const [dx, dy] of [[14, 0], [20, 1], [25, -1]]) set(88 + s * dx, Y1 + 1 + dy, M[4]);
      for (const cx of [X1 - 2, X0 + 3, 88]) T.lights.push([cx, cx === 88 ? Y1 + 1 : Y1 - 2, cx, '#ffffff']);
      const hi = css(M[5]);
      return (g, fx, fy, t) => {          // (the stars in the band come and go; a ring of light breathes out from the sun)
        for (let i = 0; i < stars.length; i++) { const ph = t * 0.7 + hash(i, 1, 71) * 6.28, s = Math.sin(ph); if (s > 0.86) { const [x, y] = stars[i]; g.fillStyle = '#ffffff'; g.fillRect(fx + x, fy + y, 1, 1); if (s > 0.95) { g.fillStyle = hi; g.fillRect(fx + x - 1, fy + y, 3, 1); g.fillRect(fx + x, fy + y - 1, 1, 3); } } }
        const u = (t * 0.22) % 1, r = 12 + u * 14; if (u < 0.8) for (let k = 0; k < 48; k++) { if ((k + Math.floor(u * 8)) % (u < 0.4 ? 2 : 4)) continue; const a = k * Math.PI / 24, px = Math.round(88 + Math.cos(a) * r), py = Math.round(28 + Math.sin(a) * r); if (py > Y0 - 1) continue; g.fillStyle = u < 0.4 ? '#fff2cc' : hi; g.fillRect(fx + px, fy + py, 1, 1); }
      };
    },
  };

  // ------------------------------------------------------------ 6 THE BRIAR DRAGON (2026-12-21, the user: "i like the dragon and thornwood the
  // most", then "can you combine them to make a better design"). One idea, not two stacked: the dragon has lain on this card so long the briars
  // have grown round it. The edge is the briars; the head and folded wings are the suit's metal, rising out of them; stems cross over the wings
  // and hang leaves on them; the flower that was on top is under the card now, where the tail would be.
  DRAW.briar = T => {
    const { M, fill, set } = T;
    T.noFlower = true; const petals = DRAW.thorn(T);
    T.noRing = true; T.K = 1; const live = DRAW.dragon(T);
    T.every = 8; T.K = 1;
    const wood = (x, y, e) => { if (e.edge) return WOOD[0]; const lit = Math.min(e.u, e.l); return lit <= 2 ? WOOD[5] : (e.d <= 2 || e.r <= 2) ? WOOD[2] : WOOD[4]; };
    // a stem climbs out of the edge, over each wing and back down, and a thinner one runs up to wind once round each horn
    fill(bothPath([[157, 48], [150, 39], [139, 34], [128, 36], [119, 42], [112, 47]], 2.4, 2), wood);
    fill(bothPath([[110, 46], [108, 36], [111, 27], [107, 20]], 1.5, 0.8), wood);
    fill(bothPath([[101, 14], [107, 13], [110, 9]], 1.2, 0.7), wood); fill(bothPath([[103, 8], [108, 7]], 1, 0.6), wood);
    T.K = 3;
    for (const [x, y, dx, dy] of [[144, 37, 0.3, -1], [131, 36, -0.4, -1], [121, 42, 0.2, 1]]) fill(both([[x - 1.5, y], [x + dx * 4.5, y + dy * 4.5], [x + 1.5, y]]), (px, py, e) => (e.edge ? WOOD[1] : BONE[3]));
    // under the card: two leaves and the flower, its heart a stone
    T.leaf(96, Y1 + 1, 0.94, 0.34, 1.5); T.leaf(80, Y1 + 1, -0.94, 0.34, 1.5);
    for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * Math.PI * 2 / 5, px = 88 + Math.cos(a) * 5.6, py = Y1 + 2 + Math.sin(a) * 5.6; fill(disc(px, py, 4.4), (x, y, e) => { if (e.edge) return M[0]; const v = Math.hypot(x - 88, y - (Y1 + 2)) / 10; return ramp([M[2], M[3], M[4], M[5]], v + (x < px ? 0.15 : -0.1), x, y); }); }
    T.stone(88, Y1 + 2, 2.4, 0);
    // a bud where each lower corner was
    for (const cx of [X1 - 1, X0 + 2]) { fill(disc(cx, Y1 - 1, 3.6), (x, y, e) => (e.edge ? M[0] : x < cx && y < Y1 - 1 ? M[5] : y > Y1 ? M[2] : M[4])); set(cx, Y1 - 1, M[1]); }
    return (g, fx, fy, t, B) => { live(g, fx, fy, t, B); petals(g, fx - 0, fy + 196, t * 0.6); };          // (the dragon's eyes and wings; now and then a petal falls from the flower)
  };

  // THE GEM (2026-12-23): a rare card. The same scaled edge as the dragon's, so the two are one family, but nothing lives on it: a stone in a plain setting on the top edge.
  DRAW.gem = T => {
    const { M, fill, solid } = T; T.every = 16;
    T.ring(M, (along, dd, light) => { const s = (along + (dd === 3 ? 2 : 0)) % 4; return s === 0 ? M[light ? 2 : 1] : s === 1 && dd === 2 && light ? M[5] : null; });
    fill(poly([[82, Y1 - 2], [88, Y1 - 5], [94, Y1 - 2], [88, Y1 + 5]]), solid(M, { depth: 4 })); T.stone(88, Y1 - 1, 1.6, 4.2);
    fill(both([[122, Y0 + 2], [122, Y0 - 1], [110, Y0 - 3], [98, Y0 - 7], [98, Y0 + 4]]), solid(M, { depth: 4 })); fill(poly([[74, Y0 + 2], [77, Y0 - 5], [83, Y0 - 11], [88, Y0 - 13], [93, Y0 - 11], [99, Y0 - 5], [102, Y0 + 2], [88, Y0 + 9]]), solid(M, { base: 0.76, depth: 7 }));
    T.stone(88, Y0 - 2, 4.4, 0); return null; };
  // TWO SUITS (2026-12-23): the dragon cast in both metals, one half each, joined down the middle of its face
  const half = (a, b) => { const c = document.createElement('canvas'), w = c.width = a.width, h = c.height = a.height, m = w >> 1, g = c.getContext('2d'); g.drawImage(a, 0, 0, m, h, 0, 0, m, h); g.drawImage(b, m, 0, w - m, h, m, 0, w - m, h); return c; };
  function pair(style, a, b) { const key = style + ':' + a + '+' + b; if (built[key]) return built[key]; const A = build(style, a), B = build(style, b); return (built[key] = Object.assign({}, A, { two: [A, B], over: half(A.over, B.over), shine: half(A.shine, B.shine), hot: half(A.hot, B.hot), lights: A.lights.filter(l => l[0] < FW / 2).concat(B.lights.filter(l => l[0] >= FW / 2)), fine: null, part: null })); }

  // (the fine copy is made again when the screen's own dots change. ready() makes it a step at a time, for CardFace.warm(); fineOf() wants it now, and finishes what ready() began)
  const begun = B => { if (!B.part || B.partAt !== CardFace.DD) { B.part = CardFace.smoothing(B.over, { near: 30, pass: 1 }); B.partAt = CardFace.DD; } return B.part; }, done = (B, c) => { B.fine = c; B.fineAt = CardFace.DD; B.part = null; };
  const fineOf = B => { if (B.fine && B.fineAt === CardFace.DD) return; if (B.two) { B.two.forEach(fineOf); done(B, half(B.two[0].fine, B.two[1].fine)); } else done(B, CardFace.finish(begun(B))); };
  const fresh = B => B.fine && B.fineAt === CardFace.DD;
  function* refine(B) { if (B.two) { for (const q of B.two) yield* refine(q); fineOf(B); return; } while (!fresh(B)) { const r = begun(B).next(); if (r.done) done(B, r.value); else yield; } }
  function* ready(suit, style = 'drake') { const B = build(style, suit); yield; yield* refine(B); }
  // (wanted while the queue is still running: the plain copy for now, and the fine one is next. It used to be made on the spot, and the title stopped for a fifth of a second)
  const later = B => { if (fresh(B)) return false; if (B.asked === CardFace.DD) return true; if (!CardFace.soon(() => refine(B))) return false; B.asked = CardFace.DD; return true; };
  function over(g, x, y, t, suit, style, suit2) {
    const B = suit2 ? pair(style, suit, suit2) : build(style, suit), fx = x - OX, fy = y - OY;
    if (typeof CardFace !== 'undefined' && CardFace.smooth && g.getTransform && g.getTransform().a > 1 && !later(B)) { B.asked = 0; fineOf(B); CardFace.put(g, B.fine, fx, fy); } else g.drawImage(B.over, fx, fy);          // (on a finer stage, the finer copy)
    if (B.anim) B.anim(g, fx, fy, t, B);
    const q = ((t / B.every) % 1) * (FW + FH) * (B.every / 2.4) - 40;          // (one thin shine across the main material, every few seconds)
    if (q < FW + FH) for (let j = 0; j < FH; j++) { const a = Math.max(0, Math.round(q - j * 0.55)), b = Math.min(FW, a + 4); if (b > a) g.drawImage(B.shine, a, j, b - a, 1, fx + a, fy + j, b - a, 1); }
    for (const [sx, sy, ph, col] of B.lights) if (Math.sin(t * 1.6 + ph) > 0.7) { g.fillStyle = col; g.fillRect(fx + Math.round(sx) - 2, fy + Math.round(sy) - 1, 2, 2); }          // (the stones, each on its own beat)
  }
  return { FW, FH, OX, OY, STYLES, build, over, ready };
})();
