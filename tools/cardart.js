'use strict';
// CARD PICTURES, drawn for the card (2026-12-21). The user, on the large card showing the monsters' own sprites: "noo like can you design from bottom up,
// dont just take their models but actually build their art from their design". So each picture here is a new drawing of the monster, composed for a
// 124 x 94 card window, taking from its design only what makes it that monster: its colours, its build, the thing nobody else has.
// Drawn the sprite library's way (sprite-library/GUIDE.md, section 2): by the pixel, shapes filled by pixel centre, short hand-picked ramps with big
// steps, edges in colour and never black, light from one place, see-through in fixed steps of a dot weave. Nothing is a scaled sprite.
// One card first, for a verdict, before any more are drawn (DESIGN-PHILOSOPHY.md, section 1: "making many things before one is approved").
//   CARDART[id]()  ->  a 124 x 94 canvas
const CARDART = {};
const CardKit = (() => {
  const W = 124, H = 94, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const bay = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16;
  const ramp = (cols, v, x, y) => { const f = Math.max(0, Math.min(0.9999, v)) * (cols.length - 1), i = Math.floor(f); return cols[f - i > bay(x, y) ? i + 1 : i]; };
  function pic() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    const set = (x, y, q) => { if (x < 0 || y < 0 || x >= W || y >= H || !q) return; const o = (y * W + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; };
    const get = (x, y) => { const o = (Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))) * 4; return [d[o], d[o + 1], d[o + 2]]; };
    return { c, set, get, done() { g.putImageData(im, 0, 0); return c; } };
  }
  const mask = () => new Uint8Array(W * H);
  // a shape with straight sides, filled where a pixel's centre is inside it
  function poly(pts, m = mask()) {
    for (let y = 0; y < H; y++) { const cy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= cy) !== (b[1] <= cy)) xs.push(a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(W - 1, Math.floor(xs[k + 1] - 0.5)); x++) m[y * W + x] = 1; }
    return m;
  }
  // a limb or a horn: a line that is thick at one end and thin at the other
  function cap(m, x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1) - R)); y <= Math.min(H - 1, Math.ceil(Math.max(y0, y1) + R)); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1) - R)); x <= Math.min(W - 1, Math.ceil(Math.max(x0, x1) + R)); x++) {
      const t = Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L2)), px = x0 + dx * t - x - 0.5, py = y0 + dy * t - y - 0.5, r = r0 + (r1 - r0) * t;
      if (px * px + py * py <= r * r) m[y * W + x] = 1; }
    return m;
  }
  function path(pts, r0, r1, m = mask()) {
    let L = 0; const seg = []; for (let i = 0; i + 1 < pts.length; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let a = 0; for (let i = 0; i + 1 < pts.length; i++) { cap(m, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * a / L, r0 + (r1 - r0) * (a + seg[i]) / L); a += seg[i]; }
    return m;
  }
  const disc = (cx, cy, r, m = mask()) => cap(m, cx, cy, cx, cy, r, r);
  const join = (...ms) => { const m = mask(); for (const q of ms) for (let i = 0; i < m.length; i++) if (q[i]) m[i] = 1; return m; };
  const cut = (m, q) => { const o = mask(); for (let i = 0; i < m.length; i++) o[i] = m[i] && !q[i] ? 1 : 0; return o; };
  // paint a shape. The shader is told how deep each pixel is inside it from the left, the top, the right and the bottom (1 at the very edge)
  function fill(P, m, shade) {
    const L = new Int16Array(W * H), U = new Int16Array(W * H), R = new Int16Array(W * H), D = new Int16Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i]) { L[i] = (x ? L[i - 1] : 0) + 1; U[i] = (y ? U[i - W] : 0) + 1; } }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (m[i]) { R[i] = (x < W - 1 ? R[i + 1] : 0) + 1; D[i] = (y < H - 1 ? D[i + W] : 0) + 1; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i]) P.set(x, y, shade(x, y, { l: L[i], u: U[i], r: R[i], d: D[i], edge: L[i] === 1 || U[i] === 1 || R[i] === 1 || D[i] === 1 })); }
  }
  return { W, H, rgb, mix, hash, bay, ramp, pic, mask, poly, cap, path, disc, join, cut, fill };
})();

// ---------------------------------------------------------------- WHITE STAG (Cup 3)
// From its design (js/foes, ART.stag): a shaggy coat the colour of ice in shadow, a black muzzle and black legs, bone antlers taller than its body with
// frost on the tips. The picture: close on its head and neck as it bellows into a cold dawn, the sun low behind its muzzle so the coat is dark and
// its edge burns gold, the antlers too big for the frame. One cold body, one warm light.
CARDART.c3 = () => {
  const K = CardKit, { W, H, rgb, mix, hash, ramp, poly, path, cap, disc, join, cut, fill } = K, P = K.pic();
  const FUR = ['#141a26', '#1c2433', '#2a3444', '#46546a', '#6c7e96', '#98aac0', '#c4d2e0', '#e6eef6'].map(rgb), BONE = ['#1c1614', '#3a3630', '#625a4e', '#8e8472', '#bcb29c', '#e8dcc0'].map(rgb);
  const BLK = ['#07080c', '#10131a', '#1c2129', '#2c333e', '#46546a'].map(rgb), GOLD = rgb('#ffc062'), CREAM = rgb('#fff2cc'), INK = rgb('#120d0e'), PLUM = rgb('#1a0d14');
  const SKY = ['#120d0e', '#1e1210', '#3a1e10', '#6a3a14', '#a8641c', '#e09a34', '#ffc062', '#ffe09a'].map(rgb), SNOW = ['#0e0f18', '#161a28', '#222a3c', '#34405a', '#56688a'].map(rgb);
  const sunX = 22, sunY = 63, hy = 64;
  // the dawn: dark overhead, gold along the ground, a low sun, a far line of pines, snow that takes the light
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - sunX, dy = y - sunY, d = Math.hypot(dx, dy * 1.25); let q;
    if (y < hy) {
      const band = Math.sin(y * 0.55 + x * 0.045) * 0.035;          // (long thin clouds)
      q = d < 13 ? (d < 10 ? CREAM : rgb('#ffe09a')) : ramp(SKY, 0.06 + Math.pow(y / hy, 1.5) * 0.62 + Math.max(0, 0.42 - d / 95) + band, x, y);
      const pine = hy - 3 - (hash(x >> 1, 3, 5) * 5 | 0) - (((x + 3) % 7 < 2) ? 3 : 0) - Math.round(Math.sin(x * 0.06) * 2);
      if (y > pine && d >= 13) q = d < 26 ? mix(rgb('#3a1e10'), INK, 0.3) : mix(rgb('#1e1210'), INK, 0.5);
    } else {
      const u = (y - hy) / (H - hy), lane = Math.max(0, 1 - Math.abs(dx) / (7 + u * 26));
      q = ramp(SNOW, 0.62 - u * 0.6 + (hash(x >> 2, y, 2) - 0.5) * 0.12, x, y);
      if (lane > 0 && hash(x >> 1, y, 8) < lane * 0.75 * (1 - u * 0.6)) q = u < 0.25 ? rgb('#ffe09a') : u < 0.6 ? GOLD : rgb('#a8641c');
    }
    const vx = (x - W / 2) / (W / 2), vy = (y - H / 2) / (H / 2); if (vx * vx * 0.5 + vy * vy * 0.5 > 0.62 + K.bay(x, y) * 0.45) q = mix(q, INK, 0.5);
    P.set(x, y, q);
  }
  // ---- shapes. It stands side-on facing left, head carried high; the neck comes up out of the lower right. The antlers are the picture.
  const antler = (beam, tines, r) => { const m = path(beam, r, r * 0.5); for (const t of tines) path(t, r * 0.66, 0.5, m); return m; };
  const farAnt = antler([[60, 30], [57, 19], [49, 11], [39, 7], [29, 9]], [[[59, 27], [52, 23], [46, 24]], [[53, 14], [51, 4], [53, -3]], [[45, 9], [42, -2]], [[36, 7], [32, -2]], [[29, 9], [22, 5]], [[29, 9], [23, 14]]], 2.6);
  const nearAnt = antler([[66, 31], [72, 20], [82, 11], [96, 7], [109, 10]], [[[67, 28], [60, 20], [53, 18]], [[73, 18], [68, 8], [69, -2]], [[80, 12], [79, 0], [81, -5]], [[90, 8], [93, -4]], [[101, 8], [106, -3]], [[109, 10], [117, 5]], [[109, 10], [116, 16]]], 3.3);
  let body = poly([[61, 94], [56, 82], [54, 70], [55, 58], [59, 48], [64, 42], [70, 36], [76, 38], [83, 45], [92, 56], [102, 68], [112, 80], [120, 88], [124, 90], [124, 94]]);
  // the coat hangs in long locks under the throat
  for (let i = 0; i < 6; i++) { const y = 50 + i * 7, ex = 57 - Math.sin((y - 50) / 44 * Math.PI) * 3 + (y > 70 ? (y - 70) * 0.2 : 0); poly([[ex + 4, y - 3], [ex - 3 - hash(i, 1, 4) * 2, y + 6 + hash(i, 2, 4) * 3], [ex + 5, y + 8]], body); }
  const skull = poly([[60, 28], [66, 29], [71, 33], [72, 40], [68, 45], [61, 47], [52, 46], [42, 45], [34, 44], [30, 42], [27, 39], [27, 36], [30, 34], [37, 33], [46, 31], [53, 29]]);
  const earFar = poly([[66, 30], [72, 22], [77, 20], [77, 26], [72, 32]]), earNear = poly([[69, 33], [78, 26], [86, 24], [87, 28], [80, 35], [72, 38]]);
  // ---- paint, back to front
  fill(P, farAnt, (x, y, e) => mix(ramp(BONE, 0.28 + (e.l <= 1 ? 0.3 : 0) + (e.u <= 1 ? 0.12 : 0), x, y), rgb('#6a3a14'), 0.3));
  fill(P, earFar, (x, y, e) => (e.edge ? FUR[1] : ramp(FUR, 0.3, x, y)));
  // the coat: white where the dawn reaches it, going to ice-blue shadow along its back, in long strands
  const coat = (x, y, e) => {
    const strand = hash(Math.floor(x * 0.8 - y * 0.3), y >> 3, 11), clump = hash((x + y) >> 3, (y - x) >> 4, 7);
    let v = 0.97 - Math.min(e.l, 40) / 40 * 0.46 + (strand - 0.5) * 0.09 + (clump - 0.5) * 0.06 - Math.max(0, y - 74) / 94 * 0.5;
    if (e.l === 1) return CREAM; if (e.l === 2 && y > 50) return rgb('#ffe09a');
    if (e.r === 1) return FUR[1]; if (e.r <= 3) v -= 0.16;
    if (e.u <= 2 && x > 74) v += 0.12;          // (the sky along its nape)
    return ramp(FUR, v, x, y);
  };
  fill(P, body, coat);
  // locks of the coat: a few long dark partings falling from the nape, each with a pale edge on the sun's side
  for (const L of [[[72, 44], [70, 56], [66, 68], [64, 82]], [[80, 50], [79, 62], [75, 76], [73, 92]], [[89, 60], [89, 72], [86, 84], [85, 94]], [[99, 72], [99, 82], [97, 94]], [[64, 52], [61, 62], [60, 74]]]) {
    fill(P, cut(path(L, 0.8, 0.5), cut(K.mask().fill(1), body)), () => FUR[3]);
    fill(P, cut(path(L.map(q => [q[0] - 1.4, q[1]]), 0.7, 0.4), cut(K.mask().fill(1), body)), (x, y) => (x > 60 ? FUR[7] : null));
  }
  // the shadow of its jaw across the throat
  fill(P, cut(poly([[56, 46], [70, 44], [76, 40], [78, 48], [68, 54], [57, 54]]), cut(K.mask().fill(1), body)), (x, y) => (K.bay(x, y) < 0.7 ? mix(P.get(x, y), FUR[2], 0.55) : null));
  // the head: a long narrow face, pale, going to a black nose; short hair, so smooth
  fill(P, skull, (x, y, e) => {
    if (x < 33) { const v = 0.2 + (e.u <= 1 ? 0.55 : e.u <= 2 ? 0.25 : 0) + (e.l <= 1 ? 0.2 : 0); return e.d === 1 ? BLK[0] : ramp(BLK, v, x, y); }
    let v = 0.98 - (y - 28) / 44 - Math.max(0, x - 60) / 60 + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.06; if (x < 39) v -= (39 - x) * 0.08;
    if (e.u === 1) return x < 62 ? FUR[7] : FUR[5];
    if (e.d === 1) return x < 56 ? rgb('#ffe09a') : FUR[2];          // (the gold coming up under its jaw)
    if (e.d === 2 && x < 56) v += 0.1; if (e.r === 1) return FUR[2];
    return ramp(FUR, v, x, y);
  });
  // the mouth line, the nostril, and the eye: dark, calm, one cold pixel, a brow over it
  for (let x = 30; x < 44; x++) P.set(x, 41 + (x > 38 ? 1 : 0), x < 34 ? BLK[0] : FUR[3]);
  for (const [x, y] of [[29, 37], [30, 37], [29, 38]]) P.set(x, y, BLK[0]);
  for (const [x, y, q] of [[56, 35, BLK[0]], [57, 35, BLK[0]], [58, 35, BLK[0]], [56, 36, BLK[0]], [57, 36, BLK[0]], [58, 36, BLK[1]], [56, 35, rgb('#bfe4ff')], [54, 34, FUR[4]], [55, 33, FUR[3]], [56, 33, FUR[3]], [57, 33, FUR[3]], [58, 33, FUR[3]], [59, 34, FUR[3]], [55, 37, FUR[5]], [59, 37, FUR[4]], [60, 36, FUR[4]]]) P.set(x, y, q);
  fill(P, earNear, (x, y, e) => (e.u === 1 ? FUR[6] : e.edge ? FUR[1] : x > 74 && e.u > 2 && e.d > 2 ? rgb('#4a2a32') : ramp(FUR, 0.6, x, y)));
  // the near antler: bone, lit from the left and above, dark underneath
  fill(P, nearAnt, (x, y, e) => { if (e.d === 1 || e.r === 1) return BONE[0]; if (e.l === 1 && e.u === 1) return BONE[5]; const v = 0.5 + (e.u === 1 ? 0.36 : e.u === 2 ? 0.14 : 0) + (e.l === 1 ? 0.22 : 0) - (x - 66) / 170 + (hash(x, y >> 1, 9) - 0.5) * 0.12; return ramp(BONE, v, x, y); });
  // frost on the tips: a cold point with short arms
  for (const [x, y] of [[53, 18], [69, 0], [81, 0], [93, 0], [105, 0], [117, 5], [116, 16], [46, 24], [22, 5], [23, 14], [42, 0], [32, 0]]) { const ice = rgb('#e6f6ff'), arm = rgb('#8ec4ea'); P.set(x, y, ice); if (hash(x, y, 6) > 0.35) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.set(x + ox, y + oy, arm); }
  // its breath: two thin curls from the nostril, thinning as they rise
  fill(P, join(path([[26, 37], [21, 35], [17, 31], [16, 26]], 1.5, 0.5), path([[25, 39], [19, 39], [13, 36], [9, 30], [10, 24]], 1.3, 0.5)), (x, y) => mix(P.get(x, y), rgb('#fff2cc'), y < 30 ? 0.35 : 0.6));
  // frost in the air
  for (let i = 0; i < 26; i++) { const x = (hash(i, 1, 20) * W) | 0, y = (hash(i, 2, 20) * (H - 8)) | 0; P.set(x, y, hash(i, 3, 20) < 0.5 ? rgb('#ffe09a') : rgb('#c4d2e0')); }
  return P.done();
};

// ---------------------------------------------------------------- more tools, for the rest of the set
// (2026-12-21, on the Stag: "yeah like that but each doing its own, suitable thing".)
//   sh      a shader: a ramp lit from one side, with a grain, a rim on the lit side and a dark edge elsewhere
//   scene   the place behind: a sky, a sun or moon, a far outline, ground, dark corners
//   glow    light laid over what is there, in fixed steps
const CardKit2 = (() => {
  const K = CardKit, { W, H, rgb, mix, hash, ramp, bay } = K;
  const C = h => (typeof h === 'string' ? rgb(h) : h), R = a => a.map(C);
  function sh(o) {
    const cols = R(o.ramp), side = o.side || 'l', depth = o.depth || 20, fall = o.fall == null ? 0.4 : o.fall, tex = o.tex || 0, ts = o.ts || [1, 2], rim = o.rim && R(o.rim), out = o.out && C(o.out);
    return (x, y, e) => {
      const d = side === 'l' ? e.l : side === 'r' ? e.r : side === 'u' ? e.u : e.d;
      if (rim && d === 1) return rim[0]; if (rim && rim[1] && d === 2) return rim[1];
      if (out && e.edge) return out;
      const v = (o.base == null ? 0.7 : o.base) - Math.min(d, depth) / depth * fall + (hash(Math.floor(x / ts[0]), Math.floor(y / ts[1]), o.seed || 1) - 0.5) * tex + (e.u <= 2 ? (o.top || 0) : 0) - (o.fy ? Math.max(0, y - o.fy[0]) / o.fy[1] : 0);
      return ramp(cols, v, x, y);
    };
  }
  function scene(P, o) {
    const sky = R(o.sky), gr = R(o.ground || o.sky.slice(0, 3)), hy = o.hy == null ? 66 : o.hy, sun = o.sun, sc = sun && R(o.sunC || ['#fff2cc', '#ffe09a']), INK = rgb('#120d0e'), lane = o.lane && R(o.lane);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = sun ? x - sun[0] : 999, dy = sun ? y - sun[1] : 999, d = Math.hypot(dx, dy); let q;
      if (y < hy) {
        q = sun && d < sun[2] ? (d < sun[2] - 2.5 ? sc[0] : sc[1]) : ramp(sky, (o.lo || 0.06) + Math.pow(y / hy, o.pow || 1.5) * (o.span || 0.62) + (sun ? Math.max(0, (o.glow == null ? 0.42 : o.glow) - d / (o.reach || 95)) : 0) + (o.band ? Math.sin(y * 0.55 + x * 0.045) * o.band : 0), x, y);
        if (o.far && y > o.far(x) && !(sun && d < sun[2])) q = C(o.farC);
        if (o.near && y > o.near(x)) q = C(o.nearC);
      } else {
        const u = (y - hy) / (H - hy); q = ramp(gr, (o.gbase == null ? 0.62 : o.gbase) - u * 0.6 + (hash(x >> 2, y, 2) - 0.5) * 0.12, x, y);
        if (lane && sun) { const l = Math.max(0, 1 - Math.abs(dx) / (7 + u * 26)); if (l > 0 && hash(x >> 1, y, 8) < l * 0.75 * (1 - u * 0.6)) q = u < 0.25 ? lane[0] : u < 0.6 ? lane[1] : lane[2]; }
      }
      const vx = (x - W / 2) / (W / 2), vy = (y - H / 2) / (H / 2); if (vx * vx * 0.5 + vy * vy * 0.5 > (o.vig == null ? 0.62 : o.vig) + bay(x, y) * 0.45) q = mix(q, INK, 0.5);
      P.set(x, y, q);
    }
  }
  function glow(P, cx, cy, r, col, k = 0.7) {
    col = C(col);
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, Math.ceil(cx + r)); x++) {
      const d = Math.hypot(x - cx, y - cy); if (d >= r) continue; const t = 1 - d / r, st = Math.floor(k * t * t * 6 + bay(x, y)); if (st > 0) P.set(x, y, mix(P.get(x, y), col, Math.min(0.75, st / 6 * 0.9)));
    }
  }
  const put = (P, list, col) => { col = C(col); for (const [x, y] of list) P.set(x, y, col); };
  const flat = (P, m, col) => { col = C(col); K.fill(P, m, () => col); };
  const both = (a, b) => { const o = K.mask(); for (let i = 0; i < o.length; i++) o[i] = a[i] && b[i] ? 1 : 0; return o; };
  const star = (P, x, y, n, col, arm) => { P.set(x, y, C(col)); for (let i = 1; i <= n; i++) for (const [ox, oy] of [[i, 0], [-i, 0], [0, i], [0, -i]]) P.set(x + ox, y + oy, C(arm || col)); };
  // specks in the air: [count, colours, seed, x0, y0, x1, y1]
  const specks = (P, n, cols, seed, x0 = 0, y0 = 0, x1 = W, y1 = H) => { cols = R(cols); for (let i = 0; i < n; i++) P.set((x0 + hash(i, 1, seed) * (x1 - x0)) | 0, (y0 + hash(i, 2, seed) * (y1 - y0)) | 0, cols[(hash(i, 3, seed) * cols.length) | 0]); };
  // an eye: two dark pixels wide, one lit pixel
  const eye = (P, x, y, lit, dark = '#07080c') => { put(P, [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], dark); P.set(x, y, C(lit)); };
  return { C, R, sh, scene, glow, put, flat, both, star, specks, eye };
})();

// ---------------------------------------------------------------- DUSKWING (Blade 1)
// Design: a small black-violet wyvern, a long thin snout, bat wings, a whip tail with a spade on it, a magenta eye. Doing: stooping out of a red
// dusk with the sun behind one wing, so the skin of the wing is lit through and the bones show dark.
CARDART.b1 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const jag = x => 80 - Math.abs(((x + 6) % 26) - 13) * 0.9 - Math.sin(x * 0.11) * 3, jag2 = x => 86 - Math.abs(((x + 17) % 18) - 9) * 0.7;
  T.scene(P, { sky: ['#120d0e', '#2a0c10', '#4a1418', '#6a1c10', '#b0361c', '#e06a2a', '#ffc062'], hy: 94, sun: [40, 28, 13], sunC: ['#fff2cc', '#ffc062'], glow: 0.5, reach: 80, pow: 1.2, span: 0.5, band: 0.03, far: jag, farC: '#3a1014', near: jag2, nearC: '#160a0c' });
  const DK = ['#07060c', '#0e0c18', '#1a1830', '#2a2850', '#3e3c78', '#6a66b0'];
  // the far wing, up and behind
  const farW = poly([[68, 38], [84, 9], [108, 3], [101, 14], [115, 20], [103, 26], [109, 35], [88, 35]]);
  fill(P, farW, T.sh({ ramp: ['#07060c', '#120a14', '#22101c', '#3a1620'], base: 0.5, side: 'u', depth: 26, fall: 0.5, out: '#07060c' }));
  for (const f of [[[84, 9], [108, 3]], [[84, 9], [115, 20]], [[84, 9], [109, 35]], [[68, 38], [84, 9]]]) T.flat(P, path(f, 1.1, 0.5), '#07060c');
  // the tail, whipping out behind, and its spade
  fill(P, join(path([[78, 34], [96, 37], [109, 46], [117, 60]], 3.2, 0.9), poly([[113, 58], [122, 60], [117, 70]])), T.sh({ ramp: DK, base: 0.45, side: 'u', depth: 5, fall: 0.5, out: DK[0] }));
  // the near wing over the sun: red where the light comes through, darker toward its edge
  const nearW = poly([[60, 43], [50, 14], [27, 7], [35, 21], [24, 30], [39, 34], [35, 45], [51, 46]]);
  fill(P, nearW, (x, y, e) => { if (e.edge) return rgb('#1a0810'); const d = Math.hypot(x - 40, y - 28); return ramp(T.R(['#ffc062', '#e06a2a', '#b0361c', '#6a1c10', '#3a1014', '#1a0810']), d / 30 + (hash(x >> 1, y >> 1, 4) - 0.5) * 0.12, x, y); });
  for (const f of [[[50, 14], [27, 7]], [[50, 14], [24, 30]], [[50, 14], [35, 45]], [[60, 43], [50, 14]]]) T.flat(P, path(f, 1.3, 0.5), '#0a0610');
  // body and head: a line from the shoulders down to the open jaws
  const body = join(path([[80, 33], [70, 36], [56, 45], [42, 54], [31, 61]], 5.4, 3.4), path([[31, 61], [21, 67], [12, 72]], 3, 1.1), path([[33, 58], [41, 51], [45, 46]], 1.3, 0.5));
  fill(P, body, T.sh({ ramp: DK, base: 0.62, side: 'u', depth: 7, fall: 0.55, tex: 0.1, rim: ['#6a66b0'], out: DK[0] }));
  fill(P, path([[27, 65], [20, 72], [15, 77]], 1.6, 0.7), T.sh({ ramp: DK, base: 0.4, side: 'u', depth: 3, fall: 0.3, out: DK[0] }));
  T.flat(P, poly([[26, 64], [20, 68], [16, 74], [20, 72]]), '#5a1020');
  T.put(P, [[22, 68], [19, 70], [16, 73], [20, 73], [17, 76]], '#e8dcc0');          // (teeth)
  T.eye(P, 28, 60, '#ff4a9a'); T.put(P, [[30, 60]], '#ff9ac8');
  // claws reaching, and the wind it leaves
  for (const c of [[[48, 54], [42, 62], [37, 64]], [[54, 50], [50, 60], [45, 63]]]) T.flat(P, path(c, 1.5, 0.5), DK[1]);
  for (const [x0, y0, n] of [[86, 44, 14], [94, 52, 10], [76, 50, 9], [100, 30, 8]]) for (let i = 0; i < n; i++) if (i % 3 !== 2) P.set(x0 + i, y0 - Math.round(i * 0.6), rgb('#ffc062'));
  return P.done();
};

// ---------------------------------------------------------------- ASH JACKAL (Blade 2)
// Design: a lean black-brown jackal, tall ears, an amber eye, ash settled grey along its back. Doing: head back, calling the pack from a ledge with
// the whole sun behind it, the ash blowing off its coat.
CARDART.b2 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#120d0e', '#2a0c10', '#4a1418', '#8a2a14', '#c8401c', '#ff7a2a', '#ffc062'], hy: 94, sun: [72, 48, 34], sunC: ['#ffc062', '#ff9a3a'], glow: 0.5, reach: 110, pow: 1.1, span: 0.42, band: 0.04 });
  const JK = ['#080506', '#140a0a', '#26140f', '#3e2216', '#63381f', '#96592f'], RIM = ['#fff2cc', '#ff7a2a'];
  // the ledge it stands on
  fill(P, poly([[0, 94], [0, 82], [20, 79], [44, 80], [70, 78], [100, 80], [124, 77], [124, 94]]), T.sh({ ramp: ['#080506', '#140a0a', '#2a1410', '#4a1c14'], base: 0.3, side: 'u', depth: 5, fall: 0.3, rim: ['#c8401c'], tex: 0.2 }));
  // the whole animal inside the sun's disc, so its outline is the picture: far legs and far ear first
  const dark = T.sh({ ramp: JK, base: 0.2, side: 'u', depth: 6, fall: 0.15, out: JK[0] });
  fill(P, join(path([[62, 62], [63, 79]], 2, 1.5), path([[86, 62], [87, 79]], 2.2, 1.6), poly([[54, 33], [60, 19], [60, 35]])), dark);
  const body = join(poly([[52, 50], [66, 46], [86, 47], [96, 52], [95, 62], [80, 65], [62, 65], [52, 61]]), poly([[52, 61], [50, 50], [46, 40], [52, 33], [58, 38], [63, 50]]), disc(50, 35, 5.2), path([[48, 33], [41, 26], [36, 21]], 3.2, 1.6),
    path([[56, 62], [55, 79]], 2.5, 1.7), path([[91, 59], [95, 68], [92, 79]], 3.2, 1.7), path([[95, 54], [106, 60], [111, 71]], 3.2, 1.6), poly([[49, 31], [52, 15], [56, 31]]));
  fill(P, body, (x, y, e) => {
    if (e.u === 1) return rgb(RIM[0]); if (e.u === 2 && y < 60) return rgb(RIM[1]);          // (the sun along its back)
    if (e.edge) return rgb(JK[0]);
    if (y > 46 && y < 52 && x > 62 && x < 96 && hash(x >> 1, y, 5) < 0.55) return rgb(hash(x, y, 6) < 0.5 ? '#6a6660' : '#8e8a84');          // (the ash on it)
    return ramp(T.R(JK), 0.3 + (hash(Math.floor(x * 0.7 + y * 0.3), y >> 2, 3) - 0.5) * 0.2 + (e.u <= 5 ? 0.16 : 0), x, y);
  });
  // the open mouth, the inside of the ear, the eye
  fill(P, path([[51, 39], [45, 34], [41, 31]], 1.4, 0.8), dark);
  T.flat(P, poly([[49, 36], [43, 30], [40, 28], [44, 33]]), '#6a1418'); T.put(P, [[39, 26], [42, 30]], '#e8dcc0'); T.put(P, [[35, 20], [36, 20], [35, 21]], '#07080c');
  T.flat(P, poly([[51, 29], [52, 20], [54, 29]]), '#4a1a1c'); T.eye(P, 47, 33, '#ffc062');
  // ash lifting off its back into the wind
  for (let i = 0; i < 60; i++) { const u = hash(i, 1, 30), x = 66 + u * 58, y = 47 - hash(i, 2, 30) * (6 + u * 34) + u * 2; P.set(x | 0, y | 0, rgb(hash(i, 3, 30) < 0.4 ? '#2a1410' : hash(i, 4, 30) < 0.5 ? '#8e8a84' : '#4a4444')); }
  T.specks(P, 14, ['#ffc062', '#ff7a2a'], 31, 0, 0, 124, 70);
  return P.done();
};

// ---------------------------------------------------------------- ASHWALKER (Blade 3)
// Design: a walker in a wide grey hat and a dark coat, a pale face with its eyes shut, a smouldering bundle carried on a pole over one shoulder.
// Doing: walking into the ash-fall, head down under the brim, the coat blown back, sparks trailing from the bundle behind.
CARDART.b3 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const dune = x => 74 - Math.sin(x * 0.05 + 1) * 5 - Math.sin(x * 0.13) * 2, dune2 = x => 84 - Math.sin(x * 0.07 + 3) * 4;
  T.scene(P, { sky: ['#120d0e', '#1e1012', '#34161a', '#52201c', '#7a2c1c', '#a8401c'], hy: 94, sun: null, pow: 1.0, span: 0.7, band: 0.05, far: dune, farC: '#2a1216', near: dune2, nearC: '#150b0e' });
  T.glow(P, 104, 18, 46, '#ff7a2a', 0.8);
  const CT = ['#0a070a', '#140e16', '#221824', '#382834', '#54424e'], HT = ['#161214', '#2a2628', '#46403f', '#69605c', '#928880'], SKN = ['#3a221c', '#6a4030', '#a06a4a', '#c9976f'], HOTR = ['#fff2cc', '#ff7a2a'];
  // the pole and the bundle: a sack of live ash with a hot heart
  T.flat(P, path([[58, 72], [84, 43], [103, 20]], 1.3, 1.1), '#2a1a14'); T.put(P, [[70, 57], [78, 48], [90, 34], [98, 25]], '#6a4030');
  fill(P, join(disc(106, 17, 9.5), poly([[98, 22], [104, 30], [112, 26]])), (x, y, e) => { const d = Math.hypot(x - 107, y - 18); if (e.edge) return rgb('#1a0c0c'); if (hash(x, y, 4) < 0.28 - d / 40) return rgb(d < 4 ? '#fff2cc' : '#ff7a2a'); return ramp(T.R(['#c8401c', '#6a1c10', '#3a1414', '#1e1012']), d / 10 + (hash(x >> 1, y >> 1, 2) - 0.5) * 0.3, x, y); });
  // the coat, blown back to the right, lit along that side by the bundle
  const coat = join(poly([[36, 94], [38, 64], [44, 55], [68, 53], [78, 61], [84, 94]]), poly([[76, 68], [100, 76], [92, 83], [108, 92], [84, 94]]), path([[70, 58], [80, 50], [84, 43]], 4.4, 3));
  fill(P, coat, T.sh({ ramp: CT, base: 0.75, side: 'r', depth: 22, fall: 0.6, tex: 0.12, ts: [1, 4], rim: HOTR, out: CT[0] }));
  for (const L of [[[52, 60], [50, 76], [48, 94]], [[62, 60], [62, 78], [64, 94]], [[72, 64], [74, 80], [72, 94]]]) T.flat(P, path(L, 0.6, 0.5), CT[0]);
  fill(P, poly([[41, 51], [67, 49], [72, 58], [40, 60]]), T.sh({ ramp: ['#1a0c0c', '#3a1414', '#6a1c10', '#8a2a14'], base: 0.7, side: 'r', depth: 20, fall: 0.5, out: '#120808' }));          // (a scarf, the one warm thing it wears)
  fill(P, disc(85, 42, 3.4), T.sh({ ramp: SKN, base: 0.8, side: 'r', depth: 5, fall: 0.5, out: '#2a1614' }));
  // the face in the brim's shadow: eyes shut, mouth set
  fill(P, poly([[47, 38], [63, 38], [62, 47], [56, 51], [49, 47]]), T.sh({ ramp: SKN, base: 0.72, side: 'r', depth: 14, fall: 0.5, out: '#2a1614' }));
  T.put(P, [[50, 42], [51, 42], [52, 42], [57, 42], [58, 42], [59, 42], [54, 47], [55, 47], [56, 47], [54, 44]], '#2a1614'); for (let x = 47; x < 64; x++) P.set(x, 38, rgb('#1a1012')), P.set(x, 39, mix(P.get(x, 39), rgb('#1a1012'), 0.5));
  // the hat
  fill(P, join(poly([[28, 35], [43, 29], [66, 28], [84, 33], [72, 38], [44, 39]]), poly([[45, 30], [48, 16], [62, 14], [67, 29]])), T.sh({ ramp: HT, base: 0.7, side: 'r', depth: 26, fall: 0.55, tex: 0.08, rim: ['#ffc062'], out: HT[0] }));
  for (let x = 46; x < 67; x++) P.set(x, 27, rgb('#1a0c0c'));
  // ash falling across everything, and sparks behind
  for (let i = 0; i < 70; i++) { const x = (hash(i, 1, 40) * 124) | 0, y = (hash(i, 2, 40) * 94) | 0, q = rgb(hash(i, 3, 40) < 0.5 ? '#8e8a84' : '#544a4a'); P.set(x, y, q); if (hash(i, 4, 40) < 0.4) P.set(x - 1, y + 1, q); }
  for (let i = 0; i < 16; i++) P.set((104 + hash(i, 1, 41) * 20 - i) | 0, (20 + hash(i, 2, 41) * 30 + i * 2) | 0, rgb(i % 3 ? '#ff7a2a' : '#fff2cc'));
  return P.done();
};

// ---------------------------------------------------------------- MIRE STALKER (Blade 4)
// Design: a tall marsh bird the colour of deep water, pale blue along its feather edges, a spear of a beak, a crest, stilt legs. Doing: the strike:
// neck thrown down in an S, the beak through the surface, the water going up around it.
CARDART.b4 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const reeds = x => 50 - (((x * 7) % 11 < 2) ? 10 + (x % 5) * 2 : 0) - (hash(x >> 1, 1, 9) * 4 | 0);
  T.scene(P, { sky: ['#120d0e', '#2a0c10', '#4a1418', '#8a2a14', '#c8401c', '#e06a2a'], hy: 58, sun: [18, 50, 9], sunC: ['#fff2cc', '#ffc062'], glow: 0.36, reach: 70, pow: 1.3, far: reeds, farC: '#1a0a0e', ground: ['#06080c', '#0c121a', '#141e2a', '#3a1418', '#8a2a14'], gbase: 0.95, lane: ['#ffc062', '#e06a2a', '#8a2a14'] });
  const ST = ['#05080d', '#0a121c', '#142434', '#213e56', '#33607e', '#5a90b4', '#a4d0e8'], RIM = ['#a4d0e8'];
  // one leg, far back
  T.flat(P, path([[110, 40], [107, 62], [111, 94]], 1.6, 1.2), ST[1]); T.flat(P, disc(107, 62, 2.2), ST[2]);
  // the body, folded wings hanging in long edged feathers
  const body = poly([[82, 8], [102, 2], [124, 4], [124, 46], [106, 46], [92, 36], [84, 24]]);
  fill(P, body, (x, y, e) => { if (e.l === 1 || e.d === 1) return rgb(ST[0]); const f = (x * 0.5 + y) % 9; return f < 1.2 ? rgb(ST[5]) : ramp(T.R(ST), 0.42 - (x - 84) / 120 + (e.u <= 3 ? 0.2 : 0) - f / 40, x, y); });
  for (let i = 0; i < 5; i++) fill(P, poly([[96 + i * 6, 42], [94 + i * 6, 54 + (i % 2) * 4], [101 + i * 6, 44]]), T.sh({ ramp: ST, base: 0.4, side: 'l', depth: 4, fall: 0.3, rim: [ST[5]], out: ST[0] }));
  // the neck, the head, the crest thrown back by the speed of it
  for (const c of [[[53, 57], [63, 49], [72, 49]], [[54, 55], [63, 45], [69, 43]], [[52, 59], [61, 55], [68, 56]]]) T.flat(P, path(c, 1.1, 0.5), ST[5]);
  fill(P, join(path([[93, 26], [79, 23], [67, 31], [61, 45], [53, 58]], 5.4, 3.2), disc(50, 60, 4.6)), T.sh({ ramp: ST, base: 0.74, side: 'l', depth: 9, fall: 0.6, tex: 0.1, ts: [2, 1], rim: [ST[6]], out: ST[0] }));
  fill(P, path([[48, 62], [37, 73], [28, 82]], 2.3, 0.9), T.sh({ ramp: ['#0a0a0c', '#22262c', '#4a505a', '#8a909a'], base: 0.7, side: 'u', depth: 4, fall: 0.6, out: '#05080d' }));
  T.eye(P, 49, 58, '#bfe4ff');
  // the water: rings going out from the strike, and the splash
  for (const [rx, ry, c] of [[10, 3, '#fff2cc'], [18, 5, '#ffc062'], [28, 7, '#8a2a14']]) for (let a = 0; a < 360; a += 3) { const x = Math.round(26 + Math.cos(a * Math.PI / 180) * rx), y = Math.round(84 + Math.sin(a * Math.PI / 180) * ry); if ((a / 3 | 0) % 4 !== 3) P.set(x, y, rgb(c)); }
  for (const [x0, y0, x1, y1] of [[24, 82, 16, 66], [27, 81, 28, 62], [30, 82, 40, 68], [22, 83, 8, 74], [32, 83, 46, 76]]) fill(P, path([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 2], [x1, y1]], 1.3, 0.5), (x, y) => rgb(y < 70 ? '#ffe09a' : '#fff2cc'));
  T.specks(P, 16, ['#fff2cc', '#ffc062'], 50, 4, 56, 52, 82);
  return P.done();
};

// ---------------------------------------------------------------- LANTERN MOTH (Cup 1)
// Design: a moth as dark as the night it flies in, a pale stitch along the wing edges, and under it a bulb that burns gold. Doing: hanging in the
// dark with the lantern lit, so the light comes up from below onto its own wings and smaller things come in to it.
CARDART.c1 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#07060a', '#0e0a0c', '#1a100c', '#2a180c', '#3e220e'], hy: 94, sun: null, pow: 0.9, span: 0.8, vig: 0.5 });
  T.glow(P, 62, 76, 52, '#ffc062', 0.75); T.glow(P, 62, 76, 26, '#ffe09a', 0.7);
  const MV = ['#06050a', '#100c18', '#1c162a', '#2e2642', '#5a3a2a', '#a8641c', '#ffc062'];
  const wing = (m, root) => fill(P, m, (x, y, e) => {
    const d = Math.hypot(x - 62, y - 76), a = Math.atan2(y - root[1], x - root[0]);
    if (e.edge) return (x + y) % 3 === 0 && e.u === 1 ? rgb('#b8aec0') : rgb(MV[0]);
    if (Math.abs(Math.sin(a * 7)) < 0.09) return rgb(MV[0]);          // (veins from the root)
    return ramp(T.R(MV), 0.92 - d / 62 + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.12 - (e.u <= 4 ? 0.12 : 0), x, y);
  });
  wing(poly([[57, 41], [41, 11], [21, 5], [8, 17], [9, 35], [25, 46], [45, 49]]), [58, 44]); wing(poly([[67, 41], [83, 11], [103, 5], [116, 17], [115, 35], [99, 46], [79, 49]]), [66, 44]);
  wing(poly([[57, 48], [35, 52], [26, 63], [37, 71], [54, 61]]), [58, 48]); wing(poly([[67, 48], [89, 52], [98, 63], [87, 71], [70, 61]]), [66, 48]);
  // eye marks on the upper wings, catching the light
  for (const cx of [30, 94]) { fill(P, disc(cx, 26, 6), (x, y) => (Math.hypot(x - cx, y - 26) > 4 ? rgb('#a8641c') : Math.hypot(x - cx, y - 26) > 2 ? rgb(MV[0]) : rgb('#ffe09a'))); }
  // antennae, head, the furred body, and the lantern under it
  for (const s of [-1, 1]) { T.flat(P, path([[62 + s * 2, 33], [62 + s * 9, 22], [62 + s * 15, 19]], 0.9, 0.5), '#2e2642'); for (let i = 0; i < 5; i++) P.set(62 + s * (7 + i * 2), 22 - i + (i % 2 ? -2 : 1), rgb('#5a4a6a')); }
  fill(P, join(disc(62, 36, 4.2), disc(62, 44, 6.4), path([[62, 49], [62, 60], [62, 67]], 5.2, 4)), (x, y, e) => { if (e.edge) return rgb(MV[0]); return ramp(T.R(['#100c18', '#1c162a', '#2e2642', '#6a4222', '#c8842a']), 0.2 + Math.max(0, y - 40) / 34 + (hash(x, y >> 1, 6) - 0.5) * 0.3, x, y); });
  T.put(P, [[60, 35], [64, 35]], '#ffc062');
  fill(P, disc(62, 77, 8.4), (x, y) => { const d = Math.hypot(x - 61, y - 76); return d < 3.2 ? rgb('#fff2cc') : d < 5.6 ? rgb('#ffe09a') : d < 7.4 ? rgb('#ffc062') : rgb('#c8641c'); });
  for (const a of [0, 60, 120, 180, 240, 300]) { const r = a * Math.PI / 180; for (let k = 11; k < 15; k++) P.set(Math.round(62 + Math.cos(r) * k), Math.round(77 + Math.sin(r) * k), rgb('#ffe09a')); }
  // the small ones it draws in
  for (const [x, y] of [[20, 70], [102, 72], [36, 86], [92, 86], [14, 52], [110, 56]]) { T.put(P, [[x, y]], '#2a1c14'); T.put(P, [[x - 1, y - 1], [x + 1, y - 1]], '#c8842a'); }
  T.specks(P, 20, ['#ffc062', '#a8641c'], 60, 0, 40, 124, 94);
  return P.done();
};

// ---------------------------------------------------------------- GLEANER (Cup 2)
// Design: a small bald figure in dark green, a long rake, a fire bowl carried on a hooked pole over its own head. Doing: what its name says: bent
// double in a cut field at dusk under its own light, fingers closing on something that shines.
CARDART.c2 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const stacks = x => 64 - Math.max(0, 9 - Math.abs(x - 22) * 0.9) - Math.max(0, 7 - Math.abs(x - 108) * 0.8);
  T.scene(P, { sky: ['#120d0e', '#1e1210', '#3a1e10', '#6a3a14', '#a8641c', '#e09a34'], hy: 66, sun: null, pow: 1.6, span: 0.9, band: 0.03, far: stacks, farC: '#241408', ground: ['#0c0806', '#1a1008', '#2e1c0c', '#4a2e12', '#6a4418'], gbase: 0.7 });
  for (let x = 2; x < 124; x += 3) for (let y = 68; y < 94; y += 5) { const h = 2 + (hash(x, y, 3) * 3 | 0), ox = (hash(x, y, 4) * 3) | 0; for (let k = 0; k < h; k++) P.set(x + ox, y + (y - 68) * 0 - k, rgb(k === h - 1 ? '#c8842a' : '#6a4418')); }          // (stubble)
  T.glow(P, 72, 12, 60, '#ffc062', 0.8);
  const GR = ['#080e0a', '#101a12', '#1c2c1e', '#2c442e', '#456646', '#6a8a5a'], SKN = ['#3a221c', '#6a4030', '#a06a4a', '#c9976f', '#f0c8a0'];
  // the rake lying in the cut straw, the pole, the bowl and its fire
  T.flat(P, path([[4, 90], [60, 84]], 1, 0.9), '#3a2414'); for (let i = 0; i < 5; i++) T.flat(P, path([[5 + i * 2, 90], [4 + i * 2, 94]], 0.6, 0.5), '#3a2414');
  T.flat(P, path([[93, 52], [91, 26], [83, 13], [74, 15]], 1.2, 1.1), '#2a1a10');
  fill(P, poly([[64, 17], [81, 17], [78, 24], [67, 24]]), T.sh({ ramp: ['#1a100c', '#3a2414', '#6a4418'], base: 0.4, side: 'u', depth: 5, fall: -0.4, rim: ['#ffc062'] }));
  fill(P, poly([[66, 17], [68, 9], [71, 13], [73, 4], [76, 11], [79, 7], [80, 17]]), (x, y) => (y > 13 ? rgb('#fff2cc') : y > 9 ? rgb('#ffc062') : rgb('#ff7a2a')));
  // the legs, the bent back, the hood, the reaching arm
  fill(P, join(path([[84, 76], [82, 91]], 4.2, 3.4), path([[96, 74], [100, 91]], 4.4, 3.6)), T.sh({ ramp: GR, base: 0.3, side: 'u', depth: 8, fall: 0.2, out: GR[0] }));
  fill(P, join(poly([[60, 46], [80, 38], [96, 44], [104, 60], [102, 80], [78, 82], [68, 62]]), poly([[56, 40], [70, 36], [74, 50], [64, 56]])), T.sh({ ramp: GR, base: 0.86, side: 'u', depth: 26, fall: 0.7, tex: 0.12, ts: [3, 1], rim: ['#ffe09a', '#a8a05a'], out: GR[0] }));
  fill(P, path([[69, 57], [56, 67], [46, 76]], 3.2, 2.1), T.sh({ ramp: GR, base: 0.7, side: 'u', depth: 5, fall: 0.5, rim: ['#a8a05a'], out: GR[0] }));
  // the head down, bald, looking at what it has found
  fill(P, disc(56, 49, 7.2), T.sh({ ramp: SKN, base: 0.95, side: 'u', depth: 12, fall: 0.6, rim: ['#fff2cc'], out: '#2a1614' }));
  T.put(P, [[51, 51], [52, 51], [55, 52], [56, 52], [52, 55], [53, 55]], '#2a1614');
  fill(P, disc(44, 78, 2.4), T.sh({ ramp: SKN, base: 0.8, side: 'u', depth: 4, fall: 0.4, out: '#2a1614' }));
  // what it has found
  T.glow(P, 38, 82, 9, '#fff2cc', 0.8); T.star(P, 38, 82, 3, '#fff2cc', '#ffc062');
  T.specks(P, 12, ['#ffc062', '#ff7a2a'], 70, 60, 0, 90, 14);
  return P.done();
};

// ---------------------------------------------------------------- MILLSTONE MAN (Cup 4)
// Design: an old man with red hair and a white beard, a white apron, and a millstone studded with red that he carries like a door. Doing: rolling
// it up the road on its edge, shoulder to the stone, looking over the top of it to see who is coming.
CARDART.c4 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const hills = x => 62 - Math.sin(x * 0.045 + 2) * 6 - Math.sin(x * 0.11) * 2;
  T.scene(P, { sky: ['#120d0e', '#2a180c', '#6a3a14', '#a8641c', '#e09a34', '#ffc062', '#ffe09a'], hy: 80, sun: [104, 60, 12], sunC: ['#fff2cc', '#ffe09a'], glow: 0.4, reach: 90, pow: 1.3, span: 0.7, band: 0.03, far: hills, farC: '#5a3212', ground: ['#0c0806', '#1a1008', '#2e1c0c', '#4a2e12'], gbase: 0.8 });
  const ST = ['#16141a', '#2c2a32', '#4a4850', '#706e74', '#9c9a9a', '#c8c4bc', '#e8e2d4'], SKN = ['#3a221c', '#6a4030', '#a06a4a', '#c9976f', '#f0c8a0'], WH = ['#3a3440', '#6a6470', '#a09aa0', '#d0cac8', '#f4eee4'];
  // the man behind it: apron, pushing arm, beard, the red hair
  fill(P, poly([[78, 48], [100, 46], [110, 60], [112, 94], [80, 94], [76, 70]]), T.sh({ ramp: WH, base: 0.9, side: 'r', depth: 30, fall: 0.6, tex: 0.08, ts: [1, 5], rim: ['#fff2cc'], out: WH[0] }));
  T.flat(P, path([[86, 50], [96, 70], [98, 94]], 1.3, 1.2), '#6a3a1c');          // (a strap)
  fill(P, disc(88, 31, 8.4), T.sh({ ramp: SKN, base: 0.9, side: 'r', depth: 16, fall: 0.55, out: '#2a1614' }));
  fill(P, poly([[79, 34], [94, 33], [95, 44], [88, 52], [80, 44]]), T.sh({ ramp: WH, base: 0.95, side: 'r', depth: 14, fall: 0.5, tex: 0.14, ts: [1, 3], out: WH[0] }));
  fill(P, poly([[78, 28], [81, 19], [88, 16], [96, 20], [98, 29], [93, 25], [84, 25]]), T.sh({ ramp: ['#3a1008', '#6a1c10', '#b0361c', '#e06a2a'], base: 0.8, side: 'r', depth: 14, fall: 0.5, tex: 0.2, ts: [1, 2], rim: ['#ffc062'], out: '#2a0c08' }));
  T.put(P, [[83, 29], [84, 29], [89, 29], [90, 29]], '#1a1012'); T.put(P, [[82, 27], [83, 27], [84, 27], [89, 27], [90, 27], [91, 27]], '#6a1c10'); T.put(P, [[86, 32], [86, 33]], '#a06a4a');
  // the stone: bigger than he is, turning, lit along its top-right rim
  fill(P, disc(48, 54, 31), (x, y, e) => {
    const dx = x - 48, dy = y - 54, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 29.4) return rgb(dx + -dy > 18 ? '#ffe09a' : ST[0]);
    if (d < 4.2) return rgb(d < 3 ? '#07060a' : ST[1]);
    if (d > 24 && d < 26 && Math.abs(Math.sin(a * 5 + 0.4)) > 0.93) return rgb('#e0402a');          // (the red studs)
    if (Math.abs(Math.sin(a * 6 + 0.3)) < 0.07 && d > 7 && d < 23) return rgb(ST[1]);          // (the cut grooves)
    return ramp(T.R(ST), 0.52 + (dx - dy) / 110 + (hash(x >> 1, y >> 1, 4) - 0.5) * 0.2 - (d > 26 ? 0.14 : 0), x, y);
  });
  for (const a of [0.4, 1.66, 2.92, 4.17, 5.43]) { const x = Math.round(48 + Math.cos(a) * 25), y = Math.round(54 + Math.sin(a) * 25); fill(P, disc(x, y, 2.2), (px, py) => rgb(py < y ? '#ff7a5a' : '#b0261c')); }
  // his hand flat on it, and the arm
  fill(P, path([[86, 54], [76, 50], [70, 44]], 4.2, 3), T.sh({ ramp: SKN, base: 0.9, side: 'u', depth: 8, fall: 0.55, rim: ['#fff2cc'], out: '#2a1614' }));
  // where the stone meets the road: grit and dust kicked back
  for (let i = 0; i < 30; i++) { const u = hash(i, 1, 80); P.set((50 + u * 30 + hash(i, 2, 80) * 6) | 0, (86 - hash(i, 3, 80) * (2 + u * 10)) | 0, rgb(i % 3 ? '#a8641c' : '#ffe09a')); }
  for (let x = 30; x < 70; x++) P.set(x, 86 + (hash(x, 1, 81) * 2 | 0), rgb('#0c0806'));
  // (2026-12-21, "make all the stronger cards more cool/epic": where it bites the road it throws sparks, and the low sun rakes across the dust)
  T.glow(P, 50, 86, 22, '#ff7a2a', 0.9); T.glow(P, 50, 86, 9, '#fff2cc', 0.9);
  for (let i = 0; i < 16; i++) { const a = -0.25 - hash(i, 1, 82) * 2.6, r = 6 + hash(i, 2, 82) * 26, x0 = 50, y0 = 86; for (let k = 0.45; k < 1; k += 0.07) P.set((x0 + Math.cos(a) * r * k) | 0, (y0 + Math.sin(a) * r * k * 0.8) | 0, rgb(k > 0.85 ? '#fff2cc' : k > 0.65 ? '#ffc062' : '#ff7a2a')); }
  for (const [x, y] of [[28, 70], [70, 66], [20, 84], [78, 80], [40, 62]]) T.star(P, x, y, 1, '#fff2cc', '#ffc062');
  for (let y = 40; y < 94; y++) for (let x = 0; x < 124; x++) { const ray = Math.sin((x + (y - 60) * 2.6) * 0.16); if (ray > 0.8 && x > 60 && K.bay(x, y) < 0.3 && Math.hypot(x - 48, y - 54) > 32) P.set(x, y, mix(P.get(x, y), rgb('#ffe09a'), 0.35)); }
  return P.done();
};

// ---------------------------------------------------------------- STORM KITE (Leaf 2)
// Design: a flat blue flyer shaped like a kite, a pale edge all the way round, a tail three times its own length. Doing: banking hard under a
// thunderhead with the bolt coming down behind it, seen from underneath.
CARDART.l2 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#050a08', '#0a1612', '#12261e', '#1c3a2e', '#2a5642', '#3c7a5a'], hy: 94, sun: null, pow: 1.0, span: 0.75 });
  // thunderheads: heaped dark above, their undersides lit
  for (const [cx, cy, r, v] of [[20, 10, 22, 0], [52, 2, 20, 0], [90, 8, 26, 0], [116, 22, 18, 0], [8, 34, 14, 1], [104, 40, 12, 1]]) fill(P, disc(cx, cy, r), (x, y) => { const d = Math.hypot(x - cx, y - cy) / r, low = (y - cy) / r; return ramp(T.R(['#040806', '#08120e', '#102018', '#1c3a2e', '#3c7a5a']), 0.1 + Math.max(0, low) * 0.6 * d + (hash(x >> 2, y >> 1, 5) - 0.5) * 0.25, x, y); });
  // the bolt, and the light it throws
  const bolt = [[100, 0], [94, 16], [102, 20], [90, 40], [98, 44], [86, 70], [90, 94]];
  T.glow(P, 94, 38, 44, '#c4f0d8', 0.6); T.flat(P, path(bolt, 1.6, 0.9), '#fff2cc'); T.flat(P, path([[102, 20], [112, 30], [110, 42]], 0.8, 0.5), '#c4f0d8'); T.flat(P, path([[90, 40], [80, 50]], 0.8, 0.5), '#c4f0d8');
  const KB = ['#03070d', '#081220', '#0e2038', '#163254', '#234e7c', '#3a80c0', '#9cd0f8'];
  // the tail, cracking like a whip
  fill(P, path([[80, 48], [96, 56], [104, 70], [98, 82], [84, 86], [72, 80]], 2.4, 0.6), T.sh({ ramp: KB, base: 0.5, side: 'r', depth: 4, fall: 0.3, rim: [KB[6]], out: KB[0] }));
  // the body from below: a dark kite, a paler belly, the edge catching the flash
  const kite = poly([[20, 44], [38, 26], [56, 6], [68, 30], [84, 48], [68, 58], [50, 86], [40, 60]]);
  fill(P, kite, (x, y, e) => { if (e.r === 1 || e.u === 1) return rgb(KB[6]); if (e.r === 2) return rgb(KB[5]); if (e.edge) return rgb(KB[0]); return ramp(T.R(KB), 0.3 + (x - 30) / 150 + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.12, x, y); });
  fill(P, poly([[30, 44], [44, 34], [60, 38], [72, 48], [60, 54], [46, 58]]), (x, y, e) => (e.edge ? null : ramp(T.R(KB), 0.5 + (x - 30) / 120, x, y)));
  for (let i = 0; i < 5; i++) T.flat(P, path([[40 + i * 6, 40 + i * 1.5], [42 + i * 6, 52 - i]], 0.5, 0.5), KB[2]);          // (gill lines)
  for (const f of [[[56, 6], [52, 30], [46, 46]], [[50, 86], [50, 64], [46, 50]]]) T.flat(P, path(f, 0.7, 0.5), KB[1]);          // (the ribs of each wing)
  T.eye(P, 26, 42, '#9cf0d0'); T.eye(P, 29, 47, '#9cf0d0');
  // rain driven sideways
  for (let i = 0; i < 46; i++) { const x = (hash(i, 1, 90) * 124) | 0, y = (hash(i, 2, 90) * 94) | 0; for (let k = 0; k < 4; k++) P.set(x - k, y + k * 2, rgb(k < 2 ? '#3c7a5a' : '#1c3a2e')); }
  return P.done();
};

// ---------------------------------------------------------------- TUSKER (Leaf 3)
// Design: a boar the size of an ox, brown going to black, a crest of red bristle down its spine, yellowed tusks, a small hot eye. Doing: the charge:
// head down and coming straight through the undergrowth at whoever is looking.
CARDART.l3 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#050a08', '#0a1810', '#123020', '#1e4a30', '#3c7a4a', '#7ab070'], hy: 76, sun: [98, 30, 10], sunC: ['#e8f4c8', '#b8e090'], glow: 0.5, reach: 80, pow: 0.9, span: 0.5, ground: ['#050806', '#0a140c', '#142414', '#22381e'], gbase: 0.8 });
  for (const [x, w] of [[6, 9], [28, 5], [112, 10], [84, 4]]) fill(P, poly([[x, 0], [x + w, 0], [x + w + 1, 80], [x - 1, 80]]), T.sh({ ramp: ['#040806', '#0a140e', '#142418', '#22381e'], base: 0.3, side: 'r', depth: 5, fall: -0.5 }));
  for (let i = 0; i < 30; i++) fill(P, disc(hash(i, 1, 100) * 124, hash(i, 2, 100) * 14, 4 + hash(i, 3, 100) * 5), (x, y) => ramp(T.R(['#040806', '#0a140e', '#142418']), hash(x >> 1, y >> 1, 4), x, y));          // (leaves overhead)
  const TB = ['#0a0505', '#1a0c0a', '#301812', '#4a2a1a', '#744224', '#9c6436', '#c89058'];
  // the body behind the head, and the crest standing up along it
  for (let i = 0; i < 13; i++) { const x = 58 + i * 5.4, y = 27 - Math.sin(i / 12 * Math.PI) * 6; fill(P, poly([[x - 3, y + 6], [x + 2 + hash(i, 1, 6) * 2, y - 7 - hash(i, 2, 6) * 5], [x + 5, y + 6]]), T.sh({ ramp: ['#3a0c08', '#6a1c10', '#a8401c', '#e07a3a'], base: 0.7, side: 'r', depth: 5, fall: 0.5, rim: ['#ffc062'] })); }
  fill(P, poly([[42, 40], [58, 28], [90, 21], [124, 24], [124, 86], [72, 86], [52, 78], [40, 64]]), T.sh({ ramp: TB, base: 0.6, side: 'u', depth: 30, fall: 0.5, tex: 0.22, ts: [1, 4], rim: ['#c89058'], out: TB[0] }));
  fill(P, join(path([[62, 78], [54, 92]], 5.4, 4), path([[96, 80], [102, 92]], 6, 4.4)), T.sh({ ramp: TB, base: 0.3, side: 'u', depth: 6, fall: 0.2, out: TB[0] }));
  // the head: a wedge with the weight low, ear back, the eye a coal
  fill(P, poly([[52, 42], [61, 31], [64, 45]]), T.sh({ ramp: TB, base: 0.5, side: 'r', depth: 5, fall: 0.3, out: TB[0] }));
  const head = poly([[18, 62], [26, 50], [42, 42], [56, 46], [60, 58], [56, 70], [44, 78], [28, 77], [19, 71]]);
  fill(P, head, T.sh({ ramp: TB, base: 0.72, side: 'u', depth: 22, fall: 0.6, tex: 0.16, ts: [2, 2], rim: ['#c89058'], out: TB[0] }));
  fill(P, disc(21, 66, 6.2), (x, y, e) => (e.edge ? rgb(TB[0]) : ramp(T.R(['#3a1c1c', '#6a3a34', '#9a5e54', '#c08a7a']), 0.7 - (y - 61) / 12, x, y)));
  T.put(P, [[18, 65], [19, 65], [18, 66], [23, 67], [24, 67], [23, 68]], '#1a0c0a');
  T.flat(P, poly([[24, 72], [40, 76], [46, 72], [36, 71]]), '#1a0808');
  // tusks, the near one big
  fill(P, path([[40, 74], [38, 64], [41, 56]], 1.8, 0.6), T.sh({ ramp: ['#6a5a3a', '#a89a6a', '#e8dcc0'], base: 0.5, side: 'l', depth: 3, fall: 0.4, out: '#3a2e1c' }));
  fill(P, path([[30, 75], [24, 64], [25, 53]], 2.6, 0.7), T.sh({ ramp: ['#6a5a3a', '#a89a6a', '#e8dcc0', '#fff2cc'], base: 0.9, side: 'l', depth: 4, fall: 0.5, out: '#3a2e1c' }));
  T.glow(P, 45, 52, 5, '#ff7a2a', 0.7); T.eye(P, 44, 51, '#ffc062', '#1a0808'); for (let x = 40; x < 50; x++) P.set(x, 49 - (x > 45 ? 1 : 0), rgb(TB[0]));
  // what it throws up: clods, torn leaves, the dust under its feet
  for (let i = 0; i < 40; i++) { const u = hash(i, 1, 101), x = 6 + u * 60, y = 90 - hash(i, 2, 101) * (4 + (1 - Math.abs(u - 0.5) * 2) * 22); const q = rgb(hash(i, 3, 101) < 0.5 ? '#301812' : hash(i, 4, 101) < 0.5 ? '#3c7a4a' : '#744224'); P.set(x | 0, y | 0, q); if (i % 3 === 0) P.set((x + 1) | 0, y | 0, q); }
  for (const [cx, cy, r] of [[40, 90, 7], [58, 92, 6], [24, 91, 5]]) fill(P, disc(cx, cy, r), (x, y) => (K.bay(x, y) < 0.45 ? mix(P.get(x, y), rgb('#7a6a4a'), 0.5) : null));
  return P.done();
};

// ---------------------------------------------------------------- FOGFANG (Leaf 4)
// Design: a grey wolf with black legs and one cold green eye. Doing: coming out of the fog between the trunks, low, most of it still not there.
CARDART.l4 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  // (2026-12-21, the user: "make all the stronger cards more cool/epic". Before, it lay in the fog and looked out. Now it is what the fog was
  // hiding: mid-leap out of it, straight at whoever is holding the card, the moon huge behind its shoulders, both eyes lit.)
  T.scene(P, { sky: ['#050908', '#0a1410', '#12241c', '#1e382c', '#34564a', '#5a8272'], hy: 94, sun: [84, 28, 22], sunC: ['#eefaf0', '#b8dcc8'], glow: 0.46, reach: 74, pow: 0.9, span: 0.5, vig: 0.72 });
  const FOG = rgb('#a8c8b8'), WG = ['#05070a', '#0e1216', '#1a2228', '#2c383f', '#46565d', '#6c7e86', '#a8b8bc', '#e4f0ec'], WR = T.R(WG);
  for (const [x, w, k] of [[2, 7, 0.15], [20, 4, 0.4], [114, 9, 0.15], [44, 3, 0.55]]) fill(P, poly([[x, 0], [x + w, 0], [x + w + 1, 94], [x - 1, 94]]), () => mix(rgb('#050908'), rgb('#5a8272'), k * 0.7));
  const fur = (base, o = {}) => (x, y, e) => { if (e.edge) return WR[0]; if (e.u <= 1) return WR[o.rim || 7]; if (e.u === 2) return WR[5];
    return ramp(WR, base - Math.min(e.u, 16) / 16 * 0.42 + (hash(x, y >> 2, 6) - 0.5) * 0.2 + (o.l && e.l <= 2 ? 0.2 : 0), x, y); };
  // the body behind, across the moon: hackles up, hind legs still in the fog
  fill(P, poly([[60, 36], [74, 22], [92, 17], [110, 22], [124, 36], [124, 78], [100, 80], [78, 66], [64, 54]]), fur(0.5));
  for (let i = 0; i < 9; i++) { const x = 70 + i * 6, y = 24 - Math.sin(i / 8 * Math.PI) * 7 + (i > 6 ? (i - 6) * 5 : 0); fill(P, poly([[x - 3, y + 4], [x + 1, y - 7 - hash(i, 1, 5) * 4], [x + 4, y + 4]]), fur(0.45)); }
  // forelegs thrown forward, claws out
  for (const L of [[[84, 60], [74, 76], [64, 88]], [[66, 58], [50, 72], [36, 82]]]) { fill(P, path(L, 6.4, 4.6), fur(0.62, { l: true })); const [fx, fy] = L[2]; fill(P, disc(fx - 1, fy + 1, 5.6), fur(0.66, { l: true })); for (const o of [-4, -1, 2]) T.flat(P, poly([[fx + o - 2, fy + 3], [fx + o, fy + 3], [fx + o - 4, fy + 9]]), '#e8dcc0'); }
  // ears laid back, the ruff, then the head: jaws as wide as they go
  fill(P, poly([[66, 32], [82, 10], [80, 38]]), fur(0.4)); fill(P, poly([[54, 30], [65, 6], [70, 31]]), fur(0.56)); T.flat(P, poly([[59, 28], [65, 13], [67, 29]]), '#2a1c20');
  for (let i = 0; i < 7; i++) fill(P, poly([[66 + i * 1.5, 40 + i * 4], [80 + i * 0.5, 44 + i * 4.4], [68 + i * 1.5, 47 + i * 4]]), fur(0.56));
  T.flat(P, poly([[35, 48], [50, 50], [66, 50], [68, 62], [50, 66], [39, 62]]), '#2a060c');          // (the mouth, behind everything in it)
  fill(P, path([[60, 60], [50, 61], [42, 59]], 3.6, 2), (x, y, e) => rgb(e.u <= 1 ? '#f08a9a' : '#b83a52'));          // (tongue)
  fill(P, poly([[70, 27], [77, 42], [72, 52], [58, 52], [45, 50], [34, 48], [30, 43], [35, 39], [46, 35], [55, 27]]), fur(0.78, { l: true }));
  fill(P, poly([[37, 62], [47, 65], [58, 63], [70, 54], [75, 60], [63, 72], [49, 74], [39, 69]]), fur(0.62, { l: true }));
  for (const [x, y, h] of [[36, 48, 9], [41, 49, 5], [46, 49.5, 4], [51, 50, 4], [56, 50, 3]]) T.flat(P, poly([[x - 1.6, y], [x + 1.8, y + 0.4], [x, y + h]]), '#f4eee4');
  for (const [x, y, h] of [[40, 63, 7], [45, 64.5, 4], [50, 65, 3]]) T.flat(P, poly([[x - 1.6, y + 0.5], [x + 1.8, y], [x, y - h]]), '#f4eee4');
  fill(P, disc(32, 42, 3.2), () => WR[0]); T.put(P, [[31, 41], [32, 41]], WG[5]);
  for (const [x, y] of [[39, 41], [43, 42], [47, 43]]) T.put(P, [[x, y], [x + 1, y + 1]], WG[1]);          // (the muzzle, wrinkled back)
  // the eyes: the one colour in the picture
  for (const [ex, ey] of [[61, 36], [50, 34]]) { T.glow(P, ex, ey, 7, '#5ef0c8', 0.85); T.put(P, [[ex - 2, ey - 1], [ex - 1, ey - 1], [ex, ey], [ex + 1, ey], [ex + 2, ey + 1], [ex - 1, ey], [ex, ey + 1], [ex + 1, ey + 1]], '#5ef0c8'); T.put(P, [[ex, ey], [ex - 1, ey - 1]], '#e4fff6'); for (let k = -3; k <= 3; k++) P.set(ex + k, ey - 2 + (k > 0 ? (k + 1) >> 1 : 0), WR[0]); }
  // the fog: torn open where it came through, thick along the ground, streaked the way it is moving
  for (let y = 0; y < 94; y++) for (let x = 0; x < 124; x++) { const band = Math.sin(x * 0.05 + y * 0.21) * 0.5 + 0.5, streak = Math.sin((x * 0.7 + y) * 0.35) > 0.86 && x > 60 && y > 50 ? 0.4 : 0, hole = Math.max(0, 1 - Math.hypot(x - 50, (y - 76) * 1.2) / 52);
    const den = Math.max(0, (y - 62) / 32) * 0.95 * (1 - hole * 0.75) + (y > 66 ? band * 0.2 : 0) + streak; if (K.bay(x, y) < den) P.set(x, y, mix(P.get(x, y), FOG, y > 84 ? 0.75 : 0.5)); }
  T.specks(P, 18, ['#a8c8b8', '#e4f0ec'], 61, 0, 50, 70, 94);
  return P.done();
};

// ---------------------------------------------------------------- EMBER WHELP (Leaf 5)
// Design: a dragon not yet grown: stubby, dark as char, one small horn, a spiked tail, and seams of live ember across its hide. Doing: its first
// real breath of fire, and it is as surprised as anything in front of it.
CARDART.l5 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#040806', '#08120c', '#0e2014', '#16301e', '#22482c'], hy: 94, sun: null, pow: 1.0, span: 0.8 });
  for (const [x, w] of [[100, 12], [4, 6], [118, 8]]) T.flat(P, poly([[x, 0], [x + w, 0], [x + w, 94], [x, 94]]), '#040806');
  T.glow(P, 24, 46, 46, '#ff7a2a', 0.85); T.glow(P, 22, 46, 22, '#ffc062', 0.8);
  const WB = ['#070403', '#130907', '#22130d', '#382015', '#553420', '#7c5234'], HOT = ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c'];
  // the rock it sits on, mossed, lit on the side the fire is
  fill(P, poly([[48, 94], [52, 78], [70, 72], [100, 74], [114, 84], [118, 94]]), T.sh({ ramp: ['#060a08', '#101a12', '#1e2e20', '#34482e', '#6a6a3a'], base: 0.9, side: 'l', depth: 40, fall: 0.8, tex: 0.2, rim: ['#ffc062'] }));
  // tail with its spikes, hind leg, the round body
  fill(P, path([[98, 66], [110, 72], [119, 64], [121, 52]], 3.4, 0.9), T.sh({ ramp: WB, base: 0.4, side: 'u', depth: 4, fall: 0.3, out: WB[0] }));
  for (const [x, y] of [[106, 68], [113, 66], [118, 59]]) T.flat(P, poly([[x - 2, y], [x + 1, y - 6], [x + 2, y]]), WB[1]);
  const body = join(poly([[54, 46], [74, 36], [94, 40], [104, 56], [100, 72], [74, 78], [56, 68]]), path([[90, 70], [95, 80]], 5.4, 4.4), path([[64, 70], [60, 80]], 4.2, 3.4));
  fill(P, body, T.sh({ ramp: WB, base: 0.9, side: 'l', depth: 30, fall: 0.75, tex: 0.14, rim: ['#ffc062', '#c8401c'], out: WB[0] }));
  for (let i = 0; i < 5; i++) T.flat(P, poly([[70 + i * 7, 38 + i * 1.5], [73 + i * 7, 30 + i * 2], [76 + i * 7, 39 + i * 1.5]]), WB[1]);          // (back spines)
  // the seams of ember: each a bright core in a red channel
  for (const L of [[[66, 50], [72, 56], [70, 64]], [[78, 46], [84, 54], [92, 56]], [[82, 62], [88, 68]], [[60, 58], [64, 66]], [[92, 46], [97, 52]]]) { T.flat(P, path(L, 1.4, 1), '#c8401c'); T.flat(P, path(L, 0.6, 0.5), '#ffc062'); }
  // the head: big for the body, jaws wide, the horn, the eye gone round
  fill(P, path([[55, 32], [63, 23], [69, 21]], 1.8, 0.5), T.sh({ ramp: WB, base: 0.6, side: 'l', depth: 3, fall: 0.3, out: WB[0] }));
  fill(P, poly([[36, 40], [43, 31], [55, 29], [63, 37], [62, 47], [52, 50], [40, 46]]), T.sh({ ramp: WB, base: 0.95, side: 'l', depth: 20, fall: 0.7, rim: ['#fff2cc', '#ff7a2a'], out: WB[0] }));
  fill(P, poly([[38, 49], [50, 52], [60, 50], [58, 56], [46, 57]]), T.sh({ ramp: WB, base: 0.8, side: 'l', depth: 14, fall: 0.6, rim: ['#ffc062'], out: WB[0] }));
  T.flat(P, poly([[38, 46], [52, 50], [60, 49], [50, 53], [39, 49]]), '#ff7a2a');
  fill(P, disc(52, 37, 3.4), (x, y) => { const d = Math.hypot(x - 51.5, y - 36.5); return d < 1.2 ? rgb('#07080c') : d < 2.6 ? rgb('#ffc062') : rgb(WB[0]); });
  // the fire: tongues, white at the mouth, red at their tips, each its own length
  for (const [pts] of [[[[38, 47], [24, 36], [28, 44], [8, 38], [20, 47], [2, 48], [20, 51], [8, 60], [28, 54], [24, 62]]]]) fill(P, poly(pts), (x, y) => { const d = Math.hypot(x - 40, y - 48); return rgb(d < 9 ? HOT[0] : d < 18 ? HOT[1] : d < 28 ? HOT[2] : HOT[3]); });
  T.specks(P, 22, ['#ffc062', '#ff7a2a', '#fff2cc'], 110, 0, 20, 44, 70);
  return P.done();
};

// ---------------------------------------------------------------- EMBER DRAKE (what the Ember Whelp hatches into; Leaf 6)
// (2026-12-21, the user on Hatch: "in Ember Whelp's case, you can show the evolved form card appear next to it if hovered for 2 seconds".)
// Design: the same animal grown: the same char hide and ember seams, the one horn now two, and wings it did not have. Doing: what the whelp was
// only learning to do. It is over the wood it sat in, wings up, and the breath that surprised it is now a river poured on the trees.
CARDART.l5x = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  // (2026-12-21, the user: "make the ember drake painting more epic". The first one was a small dark animal in a corner. This one is seen from
  // below and in front: wings across the whole card, a low sun through the smoke behind it so the body is a shape before it is anything else,
  // every edge that faces the fire lit, and the fire itself the brightest thing in the picture.)
  const SUN = [66, 30];
  T.scene(P, { sky: ['#0a0403', '#1e0806', '#40120a', '#742410', '#b04a1c', '#e88a3a'], hy: 94, sun: [SUN[0], SUN[1], 23], sunC: ['#ffe9b0', '#ffc062'], glow: 0.5, reach: 78, pow: 1.2, span: 0.46, band: 0.035, vig: 0.74 });
  const WB = ['#070403', '#130907', '#22130d', '#382015', '#553420', '#7c5234'], HOT = ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c'], MEM = T.R(['#150605', '#300c08', '#5a180c', '#8e2e12', '#c4581e', '#f09a40']);
  // the wood, far below, already alight
  for (let i = 0; i < 11; i++) { const x = 4 + i * 12 + hash(i, 1, 7) * 6, h = 12 + hash(i, 2, 7) * 12; T.flat(P, poly([[x - 6, 94], [x, 94 - h], [x + 6, 94]]), '#0a0403'); if (i % 3 !== 1) T.flat(P, poly([[x - 2, 95 - h], [x, 88 - h - hash(i, 3, 7) * 4], [x + 2, 95 - h]]), i % 2 ? '#ff7a2a' : '#ffc062'); }
  T.glow(P, 12, 86, 48, '#ff7a2a', 0.95); T.glow(P, 8, 88, 20, '#fff2cc', 0.85);
  // wings: skin with the sun and the fire showing through it, four fingers from each wrist
  const mir = L => L.map(([x, y]) => [130 - x, y]);
  const SL = [56, 46], WL = [32, 12], tipsL = [[9, 2], [1, 21], [4, 43], [27, 53]], memL = [SL, [45, 27], WL, tipsL[0], [16, 16], tipsL[1], [13, 30], tipsL[2], [22, 41], tipsL[3], [42, 48]];
  const wing = (mem, wr, tips, sh) => {
    fill(P, poly(mem), (x, y, e) => { if (e.edge) return rgb(WB[0]); if (e.d <= 2) return rgb(e.d === 1 ? HOT[1] : HOT[2]);
      const fold = Math.abs(Math.sin(Math.atan2(y - wr[1], x - wr[0]) * 3.1 + 0.5)), sun = Math.max(0, 0.42 - Math.hypot(x - SUN[0], y - SUN[1]) / 70);
      return ramp(MEM, 0.4 + (y / 94) * 0.34 + sun * 1.2 - (1 - fold) * 0.3 + (hash(x, y >> 1, 4) - 0.5) * 0.07, x, y); });
    for (const tp of tips) fill(P, path([wr, tp], 1.6, 0.6), (x, y, e) => rgb(e.d <= 1 ? HOT[2] : WB[1]));
    fill(P, path([sh, mem[1], wr], 3.4, 2), T.sh({ ramp: WB, base: 0.7, side: 'd', depth: 3, fall: 0.4, rim: ['#ffc062'], out: WB[0] }));
    fill(P, path([wr, [wr[0] + (wr[0] < 65 ? -2 : 2), wr[1] - 6]], 1.6, 0.5), () => rgb(WB[1]));          // (the thumb claw)
  };
  wing(memL, WL, tipsL, SL); wing(mir(memL), mir([WL])[0], mir(tipsL), mir([SL])[0]);
  // tail, then hind legs with their claws
  fill(P, path([[70, 64], [86, 77], [102, 75], [112, 63], [116, 50]], 4.6, 0.8), T.sh({ ramp: WB, base: 0.6, side: 'd', depth: 4, fall: 0.4, rim: ['#ff7a2a'], out: WB[0] }));
  for (const [x, y] of [[88, 74], [97, 73], [106, 67], [112, 58]]) T.flat(P, poly([[x - 2, y], [x + 2, y - 7], [x + 3, y + 1]]), WB[1]);
  for (const L of [[[73, 60], [84, 69], [81, 80]], [[58, 63], [49, 71], [51, 80]]]) { fill(P, path(L, 4.4, 2.2), T.sh({ ramp: WB, base: 0.75, side: 'd', depth: 4, fall: 0.4, rim: ['#ffc062'], out: WB[0] })); const [fx, fy] = L[2]; for (const o of [-3, 0, 3]) T.flat(P, poly([[fx + o - 1, fy], [fx + o + 1, fy], [fx + o - 1, fy + 4]]), o ? '#7c5234' : '#c9a57a'); }
  // the body: chest plates lit from under, the whelp's seams of ember now wide
  fill(P, poly([[53, 42], [64, 35], [77, 40], [81, 54], [76, 68], [63, 72], [52, 62]]), T.sh({ ramp: WB, base: 0.95, side: 'd', depth: 30, fall: 0.7, tex: 0.12, rim: ['#ffc062', '#c8401c'], out: WB[0] }));
  for (let i = 0; i < 5; i++) { const y = 45 + i * 5, w = 9 - Math.abs(i - 2) * 1.5; T.flat(P, path([[65 - w, y + 1], [65, y + 2.5], [65 + w, y + 1]], 0.7, 0.7), WB[5 - (i < 2 ? 2 : 0)]); }
  for (const L of [[[56, 50], [60, 57], [58, 64]], [[74, 46], [77, 54], [74, 62]], [[62, 40], [66, 43], [71, 41]]]) { T.flat(P, path(L, 1.5, 1), '#c8401c'); T.flat(P, path(L, 0.7, 0.5), '#ffc062'); }
  // neck with its spines, then the head: two horns, jaws wide, looking where the fire goes
  fill(P, path([[58, 42], [47, 37], [38, 42]], 6.2, 4.8), T.sh({ ramp: WB, base: 0.9, side: 'd', depth: 8, fall: 0.6, rim: ['#ffc062'], out: WB[0] }));
  for (let i = 0; i < 4; i++) T.flat(P, poly([[41 + i * 5, 37 - i * 0.6], [45 + i * 5, 28 - i * 0.4], [47 + i * 5, 36 - i * 0.6]]), WB[1]);
  fill(P, path([[44, 37], [54, 29], [66, 30]], 2.6, 0.6), T.sh({ ramp: WB, base: 0.5, side: 'd', depth: 3, fall: 0.3, rim: ['#ff7a2a'], out: WB[0] }));
  fill(P, path([[42, 34], [50, 23], [60, 19]], 2.3, 0.6), T.sh({ ramp: WB, base: 0.4, side: 'd', depth: 3, fall: 0.3, out: WB[0] }));
  fill(P, poly([[45, 33], [48, 42], [43, 50], [30, 53], [14, 51], [12, 47], [20, 41], [33, 35]]), T.sh({ ramp: WB, base: 0.62, side: 'd', depth: 9, fall: 0.5, tex: 0.1, rim: ['#fff2cc', '#ff7a2a'], out: WB[0] }));
  fill(P, poly([[43, 49], [48, 46], [50, 52], [45, 55]]), T.sh({ ramp: WB, base: 0.5, side: 'd', depth: 4, fall: 0.3, rim: ['#ff7a2a'], out: WB[0] }));          // (the hinge of the jaw)
  fill(P, poly([[18, 58], [30, 60], [44, 54], [46, 58], [34, 66], [20, 64]]), T.sh({ ramp: WB, base: 0.75, side: 'u', depth: 6, fall: 0.5, rim: ['#fff2cc', '#ffc062'], out: WB[0] }));
  T.flat(P, poly([[14, 52], [30, 54], [43, 51], [44, 54], [30, 60], [18, 58]]), '#ff7a2a'); T.flat(P, poly([[16, 53], [30, 55], [38, 54], [28, 58], [19, 57]]), '#fff2cc');
  for (const x of [17, 22, 27, 33, 38]) { T.flat(P, poly([[x - 1, 52], [x + 1.5, 52.5], [x, 56]]), '#f4eee4'); if (x > 18 && x < 36) T.flat(P, poly([[x + 1, 60], [x + 3.5, 59.5], [x + 2, 56.5]]), '#f4eee4'); }
  T.put(P, [[15, 47], [16, 46]], WB[0]);          // (nostril)
  T.glow(P, 35, 43, 5, '#ff7a2a', 0.7); T.put(P, [[32, 42], [33, 42], [34, 43], [35, 43], [36, 43], [37, 44]], '#fff2cc'); T.put(P, [[33, 43], [34, 44], [35, 44], [36, 44]], '#ff7a2a'); T.put(P, [[35, 43]], '#07080c');
  for (let x = 30; x < 40; x++) { P.set(x, 40 + ((x - 30) >> 2), rgb(WB[0])); P.set(x, 41 + ((x - 30) >> 2), rgb(WB[0])); }          // (the brow, drawn down hard)
  // the fire: one river from the mouth to the corner, white where it leaves, breaking into tongues
  fill(P, poly([[18, 55], [8, 56], [13, 62], [1, 63], [8, 71], [0, 72], [0, 94], [48, 94], [36, 86], [43, 81], [31, 75], [37, 69], [28, 64], [32, 59]]), (x, y) => { const d = Math.hypot(x - 22, y - 57); return rgb(d < 20 ? HOT[1] : d < 32 ? HOT[2] : HOT[3]); });
  fill(P, path([[24, 57], [16, 70], [9, 90]], 3.2, 7), (x, y, e) => rgb(e.edge ? HOT[1] : HOT[0]));
  T.specks(P, 34, ['#ffc062', '#ff7a2a', '#fff2cc'], 111, 0, 40, 124, 94); T.specks(P, 10, ['#ffc062', '#ff7a2a'], 113, 40, 0, 124, 40);
  return P.done();
};

// ---------------------------------------------------------------- CINDER BEETLE (Stone 3)
// Design: a horned beetle with a shell like cooled slag, lines of fire still showing in the cracks, a horn as long as its body. Doing: what dung
// beetles do, with a ball of live cinder: horn under it, legs braced, rolling it home across the quarry floor at night.
CARDART.s3 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const cliff = x => 44 - Math.floor(hash((x + 3) >> 3, 2, 5) * 5) * 5 - (x > 80 ? 8 : 0);
  T.scene(P, { sky: ['#0a0a0e', '#14141a', '#22222a', '#34343e', '#4c4c58'], hy: 74, sun: [100, 14, 6], sunC: ['#e8e4dc', '#a8a6a8'], glow: 0.3, reach: 50, pow: 1.0, span: 0.7, far: cliff, farC: '#101014', ground: ['#07070a', '#101014', '#1c1c22', '#2c2c34'], gbase: 0.8 });
  T.glow(P, 36, 54, 50, '#ff7a2a', 0.8);
  const BB = ['#070403', '#150906', '#27130b', '#3e2113', '#5c351f', '#84522e'];
  // far legs, then the shell: a dome with the fire showing along its plates
  for (const L of [[[80, 68], [74, 80], [66, 86]], [[100, 70], [100, 84], [94, 90]]]) T.flat(P, path(L, 1.8, 0.7), BB[0]);
  const shell = poly([[64, 52], [76, 38], [96, 32], [114, 36], [124, 48], [124, 70], [70, 72]]);
  fill(P, shell, T.sh({ ramp: BB, base: 0.86, side: 'l', depth: 44, fall: 0.7, tex: 0.1, rim: ['#ffc062', '#c8401c'], out: BB[0] }));
  for (const L of [[[70, 54], [84, 42], [104, 38], [120, 44]], [[78, 62], [92, 54], [112, 54]], [[90, 40], [92, 54], [90, 70]], [[106, 38], [108, 56], [106, 70]]]) { T.flat(P, path(L, 1.2, 0.9), '#c8401c'); T.flat(P, path(L, 0.5, 0.5), '#ffc062'); }
  // the head, low, and the horn going under the ball and up
  fill(P, poly([[54, 58], [64, 48], [72, 54], [72, 70], [60, 70]]), T.sh({ ramp: BB, base: 0.9, side: 'l', depth: 16, fall: 0.6, rim: ['#ffc062'], out: BB[0] }));
  T.eye(P, 61, 56, '#ffc062', '#070403');
  // the cinder: a black crust breaking over a white heart
  fill(P, disc(34, 54, 21), (x, y, e) => {
    const dx = x - 34, dy = y - 54, d = Math.hypot(dx, dy), crack = Math.abs(Math.sin(dx * 0.45 + Math.sin(dy * 0.4) * 2)) < 0.16 || Math.abs(Math.sin(dy * 0.5 + Math.sin(dx * 0.33) * 2 + 1)) < 0.14;
    if (crack) return rgb(d < 9 ? '#fff2cc' : d < 16 ? '#ffc062' : '#ff7a2a');
    if (e.edge) return rgb('#1a0806');
    return ramp(T.R(['#6a1c10', '#3a1410', '#22100c', '#120808']), d / 21 + (hash(x >> 1, y >> 1, 7) - 0.5) * 0.4, x, y);
  });
  fill(P, path([[60, 62], [52, 72], [38, 78], [24, 74], [16, 64]], 3, 1), T.sh({ ramp: BB, base: 0.5, side: 'u', depth: 4, fall: -0.4, rim: ['#ffc062'], out: BB[0] }));
  // near legs, braced
  for (const L of [[[70, 70], [62, 82], [54, 90]], [[90, 72], [88, 86], [80, 92]], [[112, 72], [116, 86], [122, 92]]]) fill(P, path(L, 2.4, 0.8), T.sh({ ramp: BB, base: 0.6, side: 'l', depth: 3, fall: 0.4, rim: ['#c8401c'], out: BB[0] }));
  // the track it has rolled, and what comes off the ball
  for (let x = 40; x < 124; x += 2) if (hash(x, 1, 120) < 0.6) P.set(x, 88 + (hash(x, 2, 120) * 3 | 0), rgb(x < 70 ? '#c8401c' : '#3a1410'));
  T.specks(P, 26, ['#ffc062', '#ff7a2a', '#fff2cc'], 121, 6, 14, 64, 40);
  return P.done();
};

// ---------------------------------------------------------------- ROAD OGRE (Stone 4)
// Design: a green ogre in a dented pot helm, straps across his chest, a studded club. Doing: his job. He stands in the road leaning on the club
// with his other hand held out flat, and there is one coin in it already.
CARDART.s4 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const crag = x => 50 - Math.floor(hash((x + 5) >> 3, 3, 5) * 4) * 4 - (x < 30 ? 10 : 0);
  T.scene(P, { sky: ['#0a0a0e', '#14141a', '#22222a', '#34343e', '#4c4c58', '#7a7884', '#b0aca8'], hy: 64, sun: [16, 26, 8], sunC: ['#f4eee4', '#d0cac8'], glow: 0.4, reach: 80, pow: 1.2, span: 0.6, far: crag, farC: '#1a1a20', ground: ['#07070a', '#101014', '#1c1c22', '#2c2c34', '#46464e'], gbase: 0.85 });
  fill(P, poly([[52, 64], [60, 64], [86, 94], [6, 94]]), (x, y) => ramp(T.R(['#1c1a1a', '#2e2a28', '#48423c', '#6a6256']), 0.75 - (y - 64) / 50 + (hash(x >> 1, y, 3) - 0.5) * 0.3, x, y));          // (the road, running back to where you came from)
  const OG = ['#0a140c', '#142416', '#233c22', '#3a5a32', '#587e46', '#7ea45e', '#b0cc86'], BR = ['#1a0e08', '#2e1a0e', '#4a2c16', '#6e4420', '#966232'], RIMC = ['#d8e4b8'];
  // the club, planted, and the hand on top of it
  fill(P, path([[110, 94], [112, 60], [114, 34]], 3.2, 4.4), T.sh({ ramp: BR, base: 0.7, side: 'l', depth: 6, fall: 0.5, tex: 0.2, ts: [1, 5], out: BR[0] }));
  fill(P, disc(114, 22, 10.4), T.sh({ ramp: BR, base: 0.8, side: 'l', depth: 14, fall: 0.6, tex: 0.2, rim: ['#c8a070'], out: BR[0] }));
  for (const [x, y] of [[108, 18], [114, 14], [119, 21], [111, 26], [118, 28], [107, 25]]) { T.put(P, [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], '#2c2a32'); T.put(P, [[x, y]], '#c8c4bc'); }
  // the body: a wall of him
  const body = poly([[40, 94], [38, 62], [46, 46], [64, 38], [90, 38], [104, 48], [110, 66], [112, 94]]);
  fill(P, body, T.sh({ ramp: OG, base: 0.82, side: 'l', depth: 46, fall: 0.6, tex: 0.1, ts: [3, 2], rim: RIMC, out: OG[0] }));
  for (const L of [[[58, 58], [70, 64], [86, 62]], [[62, 76], [74, 80], [90, 78]]]) T.flat(P, path(L, 0.7, 0.5), OG[1]);          // (the folds of his belly)
  fill(P, path([[50, 42], [78, 66], [104, 90]], 2.6, 2.6), T.sh({ ramp: BR, base: 0.7, side: 'u', depth: 4, fall: 0.4, out: BR[0] })); T.put(P, [[76, 64], [77, 64], [76, 65], [77, 65]], '#c8c4bc');
  fill(P, join(path([[100, 50], [108, 42], [112, 34]], 6, 5), disc(113, 33, 6)), T.sh({ ramp: OG, base: 0.7, side: 'l', depth: 10, fall: 0.5, rim: RIMC, out: OG[0] }));
  // the head: mostly jaw, the helm down over his brow, two teeth up
  fill(P, poly([[60, 30], [88, 30], [91, 42], [84, 50], [66, 50], [57, 42]]), T.sh({ ramp: OG, base: 0.9, side: 'l', depth: 26, fall: 0.6, rim: RIMC, out: OG[0] }));
  fill(P, poly([[59, 31], [61, 16], [74, 9], [86, 14], [90, 31]]), T.sh({ ramp: BR, base: 0.9, side: 'l', depth: 24, fall: 0.6, tex: 0.1, rim: ['#c8a070'], out: BR[0] }));
  for (let x = 58; x < 92; x++) { P.set(x, 31, rgb(BR[0])); P.set(x, 32, mix(P.get(x, 32), rgb('#0a140c'), 0.6)); } for (const x of [63, 70, 77, 84]) T.put(P, [[x, 28]], '#c8c4bc');
  T.put(P, [[66, 35], [67, 35], [78, 35], [79, 35]], '#ffe09a'); T.put(P, [[65, 34], [66, 34], [67, 34], [68, 34], [77, 34], [78, 34], [79, 34], [80, 34]], OG[0]);
  for (let x = 62; x < 86; x++) P.set(x, 43, rgb(OG[0])); T.put(P, [[71, 38], [72, 38], [73, 39], [70, 39]], OG[1]);
  for (const x of [65, 81]) fill(P, poly([[x - 1, 44], [x + 1, 37], [x + 3, 44]]), () => rgb('#e8dcc0'));
  // the arm out, the open hand, the coin
  fill(P, path([[46, 52], [34, 64], [24, 70]], 7.4, 5.4), T.sh({ ramp: OG, base: 0.9, side: 'u', depth: 12, fall: 0.6, rim: RIMC, out: OG[0] }));
  fill(P, join(disc(17, 72, 8), path([[10, 70], [3, 66]], 2.2, 1.6), path([[10, 74], [2, 73]], 2.2, 1.6), path([[11, 78], [4, 80]], 2.2, 1.6), path([[19, 66], [18, 58]], 2.2, 1.6)), T.sh({ ramp: OG, base: 0.95, side: 'u', depth: 12, fall: 0.5, rim: RIMC, out: OG[0] }));
  T.glow(P, 16, 71, 7, '#ffc062', 0.8); fill(P, disc(16, 71, 2.6), (x, y) => rgb(y < 71 ? '#fff2cc' : '#ffc062')); T.put(P, [[18, 73], [17, 73]], '#a8641c');
  return P.done();
};

// ---------------------------------------------------------------- SPARRING GOLEM (Stone 5)
// Design: a golem of pale stone with moss on its shoulders, a chain round it, a rune and an eye that burn orange. Doing: what it was made for:
// guard up, taking the blow on its forearm, the stone chipping and the rune flaring as it does.
CARDART.s5 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const wall = x => 56 - ((x % 22) < 3 ? 14 : 0);
  T.scene(P, { sky: ['#0a0a0e', '#14141a', '#22222a', '#34343e', '#4c4c58', '#7a7884'], hy: 76, sun: null, pow: 1.1, span: 0.8, far: wall, farC: '#16161c', ground: ['#07070a', '#101014', '#1c1c22', '#2c2a2a', '#46423c'], gbase: 0.85 });
  T.glow(P, 26, 34, 40, '#fff2cc', 0.7);
  const GS = ['#12100f', '#24211e', '#3c3832', '#5a544a', '#7e7666', '#a69c86', '#cfc6ac', '#efe8d2'], MOSS = ['#1c3014', '#34521e', '#5a8030'];
  const stone = o => { const f = T.sh(Object.assign({ ramp: GS, tex: 0.24, ts: [3, 2], out: GS[0] }, o)); return (x, y, e) => (e.u <= 3 && !o.bare && hash(x >> 1, y, 12) < 0.55 ? rgb(MOSS[(hash(x, y, 13) * 3) | 0]) : f(x, y, e)); };
  // the body, the head set low between the shoulders
  fill(P, poly([[56, 94], [52, 58], [60, 38], [80, 28], [106, 32], [120, 50], [124, 94]]), stone({ base: 0.8, side: 'l', depth: 50, fall: 0.6, rim: ['#efe8d2'] }));
  for (const L of [[[66, 44], [74, 58], [70, 76]], [[96, 40], [100, 60], [112, 72]], [[78, 80], [92, 84]]]) T.flat(P, path(L, 0.6, 0.5), GS[1]);          // (old cracks)
  fill(P, poly([[76, 32], [78, 16], [90, 10], [102, 16], [104, 34]]), stone({ base: 0.86, side: 'l', depth: 22, fall: 0.55, rim: ['#efe8d2'] }));
  T.glow(P, 84, 23, 6, '#ff7a2a', 0.8); T.put(P, [[81, 23], [82, 23], [83, 23], [84, 23], [85, 23], [86, 22]], '#ff7a2a'); T.put(P, [[82, 23], [83, 23]], '#fff2cc');
  // the chain over one shoulder
  for (let i = 0; i < 14; i++) { const t = i / 13, x = 62 + t * 54, y = 40 + t * 26 + Math.sin(t * Math.PI) * 8; fill(P, disc(x, y, 2.3), (px, py) => (Math.hypot(px - x, py - y) < 1 ? null : rgb(py < y ? '#5a5a6a' : '#16161c'))); }
  // the rune: cut deep, lit from inside
  T.glow(P, 88, 58, 13, '#ff7a2a', 0.8);
  for (const L of [[[88, 48], [88, 70]], [[88, 52], [94, 56]], [[88, 58], [82, 54]], [[88, 64], [94, 68]], [[84, 48], [92, 48]]]) { T.flat(P, path(L, 1.3, 1.3), '#c8401c'); T.flat(P, path(L, 0.5, 0.5), '#ffc062'); }
  // the forearm across, taking it
  fill(P, join(path([[64, 60], [48, 46], [36, 32]], 8.4, 10), disc(34, 26, 10.4)), stone({ base: 0.95, side: 'l', depth: 20, fall: 0.6, rim: ['#fff2cc', '#efe8d2'], bare: true }));
  for (const L of [[[30, 30], [38, 36], [40, 44]], [[32, 34], [26, 40]]]) T.flat(P, path(L, 0.7, 0.5), GS[0]);          // (new cracks, from where it landed)
  // the blow: a flash, lines out of it, chips of the arm going with them
  for (let a = 0; a < 12; a++) { const r = a / 12 * Math.PI * 2 + 0.2, l = a % 2 ? 9 : 16; T.flat(P, path([[23 + Math.cos(r) * 5, 33 + Math.sin(r) * 5], [23 + Math.cos(r) * l, 33 + Math.sin(r) * l]], 1, 0.5), a % 2 ? '#ffc062' : '#fff2cc'); }
  fill(P, disc(23, 33, 4.4), () => rgb('#fff2cc'));
  for (let i = 0; i < 14; i++) { const r = hash(i, 1, 140) * Math.PI * 2, d = 12 + hash(i, 2, 140) * 22, x = 24 + Math.cos(r) * d, y = 34 + Math.sin(r) * d * 0.8, s = 1 + hash(i, 3, 140) * 2.2; fill(P, poly([[x - s, y], [x, y - s], [x + s, y + 1], [x, y + s]]), (px, py) => rgb(py < y ? GS[6] : GS[3])); }
  return P.done();
};

// ---------------------------------------------------------------- ROCKJAW (Stone 6)
// Design: a burrowing lizard, black and glassy as obsidian, a jaw half the length of its body, a ridge of violet bristle. Doing: coming up through
// the quarry floor with its mouth already open.
CARDART.s6 = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const crag = x => 40 - Math.floor(hash((x + 2) >> 3, 4, 5) * 5) * 4;
  T.scene(P, { sky: ['#0a0a0e', '#14141a', '#22222a', '#34343e', '#4c4c58', '#7a7884', '#b0aca8'], hy: 70, sun: [14, 14, 7], sunC: ['#f4eee4', '#d0cac8'], glow: 0.36, reach: 70, pow: 1.1, span: 0.6, far: crag, farC: '#1c1c22', ground: ['#07070a', '#101014', '#1c1c22', '#2c2c34', '#46464e'], gbase: 0.9 });
  const OB = ['#030305', '#0a0a10', '#14141e', '#22222e', '#3a3a4a', '#6a6a80', '#b0b0c8', '#e8e8f4'], VI = ['#1a0c2a', '#341a52', '#5a2e86', '#8a52c0'];
  const gloss = (hx0, hy0, hx1, hy1) => (x, y, e) => {
    if (e.edge) return rgb(OB[0]); if (e.u === 2) return rgb(OB[5]);
    const t = ((x - hx0) * (hx1 - hx0) + (y - hy0) * (hy1 - hy0)) / ((hx1 - hx0) ** 2 + (hy1 - hy0) ** 2), d = Math.abs((x - hx0) * (hy1 - hy0) - (y - hy0) * (hx1 - hx0)) / Math.hypot(hx1 - hx0, hy1 - hy0);
    if (t > 0.1 && t < 0.6 && d < 0.8) return rgb(OB[7]); if (t > 0.05 && t < 0.9 && d < 0.8) return rgb(OB[5]); if (t > 0.04 && t < 0.96 && d < 2.2) return rgb(OB[4]);          // (the long shine down the plate)
    return ramp(T.R(OB), 0.2 + (e.u <= 6 ? 0.2 : 0) + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.1, x, y);
  };
  // the neck and shoulders out of the hole, bristles standing
  for (let i = 0; i < 12; i++) { const t = i / 11, x = 84 + t * 38, y = 34 + t * 26; fill(P, poly([[x - 3, y + 5], [x + 3 + hash(i, 1, 9) * 3, y - 8 - hash(i, 2, 9) * 5], [x + 4, y + 6]]), T.sh({ ramp: VI, base: 0.7, side: 'l', depth: 4, fall: 0.5, rim: ['#c89af0'] })); }
  fill(P, poly([[66, 46], [86, 36], [108, 44], [124, 62], [124, 94], [66, 94], [60, 70]]), gloss(84, 46, 118, 70));
  // the mouth: red dark, the far teeth, then the two jaws over it
  fill(P, poly([[26, 20], [48, 40], [72, 60], [76, 68], [46, 58], [22, 50]]), (x, y) => ramp(T.R(['#12040a', '#2e0a14', '#5a1420', '#8a2430']), 0.2 + (72 - x) / 80, x, y));
  fill(P, path([[70, 62], [52, 52], [40, 44]], 3, 1.4), (x, y, e) => rgb(e.u <= 1 ? '#e06a7a' : '#a8344a'));          // (tongue)
  const upper = poly([[20, 12], [32, 11], [58, 24], [82, 42], [86, 58], [72, 60], [48, 40], [27, 22]]), lower = poly([[16, 50], [24, 47], [48, 56], [74, 64], [82, 74], [68, 80], [40, 70], [20, 60]]);
  fill(P, upper, gloss(30, 14, 78, 44)); fill(P, lower, gloss(24, 53, 70, 70));
  for (let i = 0; i < 8; i++) { const t = i / 7, x = 28 + t * 40, y = 23 + t * 34; fill(P, poly([[x - 1.5, y - 1], [x + 1.5, y + 1.5], [x - 1.5, y + 5 + (i % 2) * 2]]), () => rgb('#f4eee4')); }
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 24 + t * 40, y = 48 + t * 13; fill(P, poly([[x - 1.5, y + 1], [x + 1.5, y + 1.5], [x + 1, y - 4 - (i % 2) * 2]]), () => rgb('#f4eee4')); }
  T.glow(P, 74, 46, 9, '#c89af0', 0.85); T.eye(P, 73, 45, '#e8d0ff', '#030305'); T.put(P, [[72, 44], [75, 45]], '#c89af0');
  T.glow(P, 62, 56, 15, '#ff4a6a', 0.55);          // (2026-12-21, "more cool/epic": the throat is lit from inside)
  for (const [x, y, h] of [[38, 33, 9], [50, 43, 7]]) { for (let k = 0; k < h; k++) P.set(x, y + k, rgb(k < 2 ? '#f4eee4' : '#c8b8d8')); }          // (strings of spit between the jaws)
  // the floor it came through: slabs tipped up around it, and what is still in the air
  for (const [pts, v] of [[[[36, 94], [44, 72], [58, 80], [60, 94]], 0.8], [[[96, 94], [104, 76], [122, 70], [124, 94]], 0.5], [[[56, 94], [66, 82], [84, 88], [86, 94]], 0.6], [[[10, 94], [18, 84], [34, 88], [36, 94]], 0.7]]) fill(P, poly(pts), T.sh({ ramp: ['#101014', '#22222a', '#3a3a44', '#5c5c66', '#8a8890'], base: v, side: 'u', depth: 12, fall: 0.6, tex: 0.2, rim: ['#b0aca8'], out: '#07070a' }));
  for (let i = 0; i < 16; i++) { const x = 8 + hash(i, 1, 150) * 108, y = 50 + hash(i, 2, 150) * 34 - Math.abs(x - 62) * 0.1, s = 1 + hash(i, 3, 150) * 2.6; if (x > 20 && x < 84 && y < 78) continue; fill(P, poly([[x - s, y], [x, y - s], [x + s, y + 1], [x, y + s]]), (px, py) => rgb(py < y ? '#8a8890' : '#2c2c34')); }
  T.specks(P, 24, ['#7a7884', '#46464e'], 151, 0, 40, 124, 90);
  return P.done();
};

// ---------------------------------------------------------------- THE DEALER (special)
// Design: an old man, grey hair and beard, a dark coat, a pipe, a deck he is never without. Doing: looking at you over a fanned hand, under the one
// lamp, with the stake already on the felt.
CARDART.xDealer = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#0a0607', '#120d0e', '#1e1210', '#2e1810', '#44220e'], hy: 94, sun: null, pow: 0.8, span: 0.7, vig: 0.5 });
  // the lamp and its cone
  for (let y = 12; y < 94; y++) for (let x = 0; x < 124; x++) { const w = 10 + (y - 12) * 0.62, d = Math.abs(x - 62) / w; if (d < 1 && K.bay(x, y) < (1 - d) * 0.6) P.set(x, y, mix(P.get(x, y), rgb('#ffc062'), 0.3)); }
  T.flat(P, path([[62, 0], [62, 6]], 0.6, 0.6), '#2a1a10'); fill(P, poly([[52, 12], [57, 5], [67, 5], [72, 12]]), T.sh({ ramp: ['#1a100c', '#3a2414', '#6a4418', '#a8641c'], base: 0.5, side: 'd', depth: 5, fall: -0.5 })); for (let x = 54; x < 71; x++) P.set(x, 12, rgb('#fff2cc')); T.glow(P, 62, 14, 12, '#fff2cc', 0.9);
  const CT = ['#07060a', '#100e14', '#1c1a22', '#2e2c36', '#48464e', '#6e6a6a'], SKN = ['#2a1614', '#5a3426', '#8e5c40', '#bb8660', '#e8b88a'], GH = ['#2a2a30', '#4a4a52', '#74747a', '#a2a2a4', '#d4d2cc', '#f4f0e4'];
  // the coat, shoulders lit from above
  fill(P, poly([[26, 94], [30, 62], [46, 50], [80, 50], [96, 62], [100, 94]]), T.sh({ ramp: CT, base: 0.86, side: 'u', depth: 26, fall: 0.8, tex: 0.08, rim: ['#c8a070', '#6e6a6a'], out: CT[0] }));
  fill(P, poly([[54, 50], [63, 64], [72, 50], [68, 48], [58, 48]]), T.sh({ ramp: ['#2a2a30', '#74747a', '#d4d2cc'], base: 0.8, side: 'u', depth: 12, fall: 0.7 }));          // (shirt)
  T.flat(P, path([[52, 50], [62, 68], [62, 94]], 0.7, 0.6), CT[0]); T.flat(P, path([[74, 50], [63, 68]], 0.7, 0.6), CT[0]);
  // the head: lit crown, eyes in the shadow of the brow, the beard
  fill(P, disc(63, 34, 11), T.sh({ ramp: SKN, base: 0.95, side: 'u', depth: 20, fall: 0.6, out: SKN[0] }));
  fill(P, poly([[51, 32], [53, 21], [63, 17], [74, 21], [76, 33], [71, 26], [57, 26]]), T.sh({ ramp: GH, base: 1, side: 'u', depth: 12, fall: 0.6, tex: 0.16, ts: [1, 3], rim: ['#fff2cc'], out: GH[0] }));
  fill(P, poly([[52, 37], [58, 40], [68, 40], [75, 37], [74, 46], [64, 54], [54, 47]]), T.sh({ ramp: GH, base: 0.8, side: 'u', depth: 16, fall: 0.55, tex: 0.2, ts: [1, 3], out: GH[0] }));
  for (let x = 56; x < 71; x++) P.set(x, 31, rgb(SKN[0])); T.put(P, [[58, 33], [59, 33], [67, 33], [68, 33]], '#07060a'); T.put(P, [[59, 33], [68, 33]], '#ffc062'); T.put(P, [[63, 36], [63, 37], [64, 38]], SKN[1]);
  for (let x = 60; x < 67; x++) P.set(x, 42, rgb(GH[0]));
  // the pipe, and its smoke going up into the lamp
  T.flat(P, path([[66, 42], [76, 45], [80, 44]], 1, 1), '#2a1a10'); fill(P, poly([[79, 40], [85, 40], [84, 47], [80, 47]]), T.sh({ ramp: ['#1a100c', '#3a2414', '#6a4418'], base: 0.7, side: 'u', depth: 5, fall: 0.5 })); T.put(P, [[81, 40], [82, 40], [83, 40]], '#ff7a2a');
  for (let i = 0; i < 26; i++) { const x = 82 + Math.sin(i * 0.5) * 4 + i * 0.3, y = 38 - i * 1.1; if (i % 4 !== 3) P.set(x | 0, y | 0, rgb(i < 12 ? '#a2a2a4' : '#74747a')); if (i % 3 === 0) P.set((x + 1) | 0, y | 0, rgb('#4a4a52')); }
  // the table and the stake
  fill(P, poly([[0, 94], [0, 82], [124, 82], [124, 94]]), (x, y) => (y === 82 ? rgb('#c8a070') : y === 83 ? rgb('#3a2414') : ramp(T.R(['#0a1810', '#123020', '#1e4a30', '#2e6a44']), 0.85 - Math.abs(x - 62) / 80 + (hash(x, y, 3) - 0.5) * 0.1, x, y)));
  for (const [x, n, c] of [[100, 4, '#c8401c'], [108, 2, '#f4f0e4'], [92, 3, '#ffc062']]) for (let k = 0; k < n; k++) { for (let i = -3; i <= 3; i++) { P.set(x + i, 88 - k * 2, rgb(c)); P.set(x + i, 89 - k * 2, rgb('#120d0e')); } }
  // the hand, and the five cards fanned in it, faces to you
  const suit = ['#c8401c', '#e0a020', '#3c7a4a', '#7a7884', '#c8401c'];
  for (let i = 0; i < 5; i++) {
    const a = (-1.15 + i * 0.36) - Math.PI / 2 + 0.45, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, bx = 30, by = 84, L = 34, Wd = 9;
    const c = poly([[bx - vx * Wd + ux * 6, by - vy * Wd + uy * 6], [bx + vx * Wd + ux * 6, by + vy * Wd + uy * 6], [bx + vx * Wd + ux * L, by + vy * Wd + uy * L], [bx - vx * Wd + ux * L, by - vy * Wd + uy * L]]);
    fill(P, c, (x, y, e) => (e.edge ? rgb('#3a2a1c') : (e.l === 2 || e.u === 2) ? rgb('#fff8e4') : ramp(T.R(['#a89878', '#d8caa8', '#f4ead0']), 0.9 - i * 0.04 - (y - 50) / 90, x, y)));
    const mx = Math.round(bx + ux * (L - 7) - vx * 4), my = Math.round(by + uy * (L - 7) - vy * 4); T.put(P, [[mx, my], [mx + 1, my], [mx, my + 1], [mx + 1, my + 1], [mx, my - 1]], suit[i]);
  }
  fill(P, join(disc(32, 82, 6.4), path([[30, 78], [40, 74]], 2, 1.6), path([[36, 84], [50, 92]], 4, 5)), T.sh({ ramp: SKN, base: 0.95, side: 'u', depth: 10, fall: 0.6, out: SKN[0] }));
  return P.done();
};

// ---------------------------------------------------------------- THE MASON (special; the Quarry Ox's man stands in for him)
// Design: a bald, bearded quarryman, bare to the waist, a round stone shield on his back. Doing: carrying a cut block up out of the quarry on
// one shoulder at the end of the day.
CARDART.xMason = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  const steps = x => 30 + Math.floor(x / 20) * 7;
  T.scene(P, { sky: ['#120d0e', '#2a180c', '#6a3a14', '#a8641c', '#e09a34', '#ffc062', '#ffe09a'], hy: 94, sun: [20, 30, 11], sunC: ['#fff2cc', '#ffe09a'], glow: 0.46, reach: 100, pow: 1.0, span: 0.7, band: 0.03, far: steps, farC: '#3a2414' });
  for (let x = 0; x < 124; x++) for (let y = Math.round(steps(x)) + 1; y < 94; y++) { const top = y - steps(x) < 2, edge = x % 20 === 0; P.set(x, y, top ? rgb('#c8842a') : edge ? rgb('#1a100c') : ramp(T.R(['#1a100c', '#2e1c10', '#4a2e16', '#6a4418']), 0.7 - (y - steps(x)) / 60 + (hash(x >> 2, y >> 1, 3) - 0.5) * 0.2, x, y)); }
  const SKN = ['#2a1410', '#5a3020', '#8e5636', '#c08454', '#e8b480', '#ffe0b0'], ST = ['#16141a', '#2c2a32', '#4a4850', '#706e74', '#9c9a9a', '#c8c4bc', '#f4eee4'], BR = ['#1a0e08', '#2e1a0e', '#4a2c16', '#6e4420'];
  // the shield slung behind him
  fill(P, disc(92, 66, 17), (x, y, e) => { const d = Math.hypot(x - 92, y - 66); if (e.edge) return rgb(ST[0]); if (d < 3) return rgb(BR[2]); if (d > 13 && d < 15) return rgb(ST[1]); return ramp(T.R(ST), 0.36 - (x - 80) / 80 + (hash(x >> 1, y >> 1, 4) - 0.5) * 0.2, x, y); });
  // the block: squared, heavy, its lit face toward the sun
  fill(P, poly([[52, 6], [100, 2], [110, 10], [108, 34], [60, 38], [50, 30]]), (x, y, e) => { if (e.edge) return rgb(ST[0]); const lit = x < 60 + (y - 6) * 0.1; return ramp(T.R(ST), (lit ? 0.92 : 0.56) - (x - 50) / 160 + (hash(x >> 2, y >> 1, 6) - 0.5) * 0.2 - (y > 30 ? 0.16 : 0), x, y); });
  for (let y = 8; y < 36; y++) P.set(60 + Math.round((y - 6) * 0.1), y, rgb(ST[2])); for (const L of [[[70, 10], [76, 20], [72, 32]], [[92, 6], [96, 18]]]) T.flat(P, path(L, 0.6, 0.5), ST[2]);
  // the man: back bent under it, both arms up
  fill(P, poly([[42, 94], [40, 62], [46, 46], [62, 40], [82, 44], [90, 60], [88, 94]]), T.sh({ ramp: SKN, base: 0.92, side: 'l', depth: 40, fall: 0.6, tex: 0.06, rim: ['#fff2cc', '#ffe0b0'], out: SKN[0] }));
  for (const L of [[[56, 56], [66, 60], [78, 56]], [[64, 60], [65, 78]], [[54, 72], [64, 76], [76, 72]]]) T.flat(P, path(L, 0.7, 0.5), SKN[1]);          // (chest and belly)
  fill(P, path([[46, 86], [88, 82]], 3.4, 3.4), T.sh({ ramp: BR, base: 0.7, side: 'u', depth: 4, fall: 0.4, out: BR[0] })); T.put(P, [[64, 84], [65, 84], [64, 85], [65, 85]], '#c8c4bc');
  fill(P, join(path([[48, 50], [44, 36], [52, 30]], 6, 4.6), disc(54, 30, 4.6)), T.sh({ ramp: SKN, base: 0.95, side: 'l', depth: 9, fall: 0.6, rim: ['#fff2cc'], out: SKN[0] }));
  fill(P, join(path([[84, 48], [92, 40], [94, 34]], 6, 4.6), disc(95, 33, 4.6)), T.sh({ ramp: SKN, base: 0.6, side: 'l', depth: 9, fall: 0.4, out: SKN[0] }));
  // the head pushed forward and down, bald, the beard, teeth set
  fill(P, disc(66, 44, 9), T.sh({ ramp: SKN, base: 0.95, side: 'l', depth: 18, fall: 0.55, rim: ['#fff2cc'], out: SKN[0] }));
  fill(P, poly([[58, 47], [74, 47], [73, 54], [66, 59], [59, 54]]), T.sh({ ramp: ['#1a0e08', '#2e1a0e', '#4a2c16', '#6e4420'], base: 0.8, side: 'l', depth: 14, fall: 0.6, tex: 0.2, out: BR[0] }));
  T.put(P, [[61, 43], [62, 43], [69, 43], [70, 43]], '#1a0e08'); for (let x = 60; x < 72; x++) if (x < 64 || x > 67) P.set(x, 41, rgb(SKN[0])); T.put(P, [[64, 50], [65, 50], [66, 50], [67, 50]], '#f4eee4');
  T.put(P, [[58, 38], [56, 41], [74, 40]], '#c8e8ff');          // (sweat)
  // dust in the low light
  T.specks(P, 26, ['#ffe09a', '#ffc062', '#a8641c'], 160, 0, 20, 124, 94);
  return P.done();
};

// ---------------------------------------------------------------- THE GRINDER (special; the Ember Smith stands in)
// Design: a hooded smith with a furnace strapped to his back, a chimney on it, and a hammer whose head stays red. Doing: the strike, at the instant
// it lands: the only light in the picture is where the hammer is.
CARDART.xGrinder = () => {
  const K = CardKit, T = CardKit2, { rgb, mix, hash, ramp, poly, path, disc, join, fill } = K, P = K.pic();
  T.scene(P, { sky: ['#070506', '#0e0a0a', '#1a100e', '#2a1610', '#3e1e10'], hy: 94, sun: null, pow: 0.8, span: 0.6, vig: 0.5 });
  T.glow(P, 34, 62, 62, '#ff7a2a', 0.85); T.glow(P, 34, 62, 26, '#ffc062', 0.85);
  const DK = ['#060506', '#100c0e', '#1e1618', '#322426', '#4e3832', '#7a5640'], IR = ['#07070a', '#14141a', '#26262e', '#3e3e48', '#62626c'], HOTR = ['#fff2cc', '#ff7a2a'];
  // the furnace on his back: an iron drum, a grille with the fire behind it, the chimney and its smoke
  fill(P, path([[104, 28], [104, 10], [98, 4]], 2.6, 2.2), T.sh({ ramp: IR, base: 0.5, side: 'l', depth: 4, fall: 0.4, out: IR[0] }));
  for (let i = 0; i < 30; i++) { const x = 96 - i * 0.8 + Math.sin(i * 0.6) * 3, y = 3 + Math.sin(i * 0.3) * 2; fill(P, disc(x, y, 1.5 + i * 0.08), (px, py) => (K.bay(px, py) < 0.5 - i / 80 ? rgb('#2a2224') : null)); }
  fill(P, poly([[90, 30], [116, 28], [120, 36], [120, 74], [92, 76], [88, 66]]), T.sh({ ramp: IR, base: 0.7, side: 'l', depth: 30, fall: 0.6, tex: 0.1, out: IR[0] }));
  fill(P, poly([[98, 42], [114, 41], [114, 62], [98, 63]]), (x, y, e) => (e.edge ? rgb(IR[0]) : (x - 98) % 4 === 3 ? rgb(IR[0]) : rgb(y > 56 ? '#fff2cc' : y > 50 ? '#ffc062' : y > 45 ? '#ff7a2a' : '#c8401c')));
  T.glow(P, 106, 52, 13, '#ff7a2a', 0.6); for (const [x, y] of [[93, 34], [117, 33], [93, 70], [117, 70]]) T.put(P, [[x, y]], '#62626c');
  // the smith: apron and hood, bent into the blow
  fill(P, poly([[60, 94], [58, 64], [64, 44], [78, 36], [92, 40], [98, 58], [100, 94]]), T.sh({ ramp: DK, base: 0.9, side: 'l', depth: 34, fall: 0.75, tex: 0.1, ts: [1, 4], rim: HOTR, out: DK[0] }));
  fill(P, path([[62, 70], [98, 68]], 2.2, 2.2), T.sh({ ramp: DK, base: 0.3, side: 'u', depth: 3, fall: 0.2, out: DK[0] })); T.put(P, [[70, 69], [71, 69], [70, 70], [71, 70]], '#ffc062');
  fill(P, poly([[60, 36], [62, 22], [72, 15], [84, 19], [88, 34], [80, 42], [66, 43]]), T.sh({ ramp: DK, base: 0.86, side: 'l', depth: 22, fall: 0.7, rim: HOTR, out: DK[0] }));
  fill(P, poly([[62, 28], [72, 26], [74, 38], [66, 40]]), () => rgb('#060506'));          // (inside the hood)
  T.put(P, [[65, 32], [66, 32], [69, 32], [70, 32]], '#ffc062'); T.put(P, [[65, 32], [69, 32]], '#fff2cc');
  // the anvil
  fill(P, poly([[10, 68], [52, 68], [56, 72], [44, 75], [42, 84], [50, 94], [14, 94], [22, 84], [20, 75], [6, 72]]), T.sh({ ramp: IR, base: 0.9, side: 'u', depth: 18, fall: 0.8, rim: ['#fff2cc', '#ffc062'], out: IR[0] }));
  // the arm, the haft, the head of the hammer down on the work
  fill(P, path([[70, 48], [58, 54], [50, 56]], 5.4, 4), T.sh({ ramp: DK, base: 0.95, side: 'l', depth: 8, fall: 0.6, rim: HOTR, out: DK[0] }));
  fill(P, path([[54, 55], [44, 58], [38, 60]], 1.6, 1.6), T.sh({ ramp: ['#1a0e08', '#4a2c16', '#96623a'], base: 0.9, side: 'u', depth: 3, fall: 0.5 }));
  fill(P, poly([[26, 52], [42, 52], [43, 66], [27, 66]]), (x, y, e) => (e.edge ? rgb('#6a1c10') : y > 62 ? rgb('#fff2cc') : y > 58 ? rgb('#ffc062') : y > 55 ? rgb('#ff7a2a') : rgb('#c8401c')));
  // the sparks: long ones along the anvil, short ones up, each white at the root
  for (let i = 0; i < 26; i++) { const up = i % 3 === 0, a = up ? -Math.PI / 2 + (hash(i, 1, 170) - 0.5) * 1.6 : (hash(i, 1, 170) < 0.5 ? Math.PI : 0) + (hash(i, 2, 170) - 0.5) * 0.9 - 0.3, l = 8 + hash(i, 3, 170) * (up ? 16 : 30), x0 = 34 + Math.cos(a) * 6, y0 = 66 + Math.sin(a) * 3;
    for (let k = 0; k < l; k++) { const t = k / l, x = x0 + Math.cos(a) * k, y = y0 + Math.sin(a) * k + t * t * 8; if (k % 4 === 3 && t > 0.4) continue; P.set(x | 0, y | 0, rgb(t < 0.3 ? '#fff2cc' : t < 0.65 ? '#ffc062' : '#ff7a2a')); } }
  T.star(P, 34, 66, 4, '#fff2cc', '#ffe09a');
  T.specks(P, 20, ['#ffc062', '#ff7a2a'], 171, 0, 20, 70, 70);
  return P.done();
};
