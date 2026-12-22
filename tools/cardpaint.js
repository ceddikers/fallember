'use strict';
// THE CARD PAINTER (2026-12-22). The user: "redesign the art ... i want it to look great, look at references for other card games and design based on that".
// What the references showed (Gwent, Marvel Snap, Slay the Spire 2, Wildfrost, Hearthstone, Balatro), and what this file does about it:
//   the picture is the card          full height, behind the name and the rule (128 x 184), not a window in the middle
//   big and cropped                  a face or a gesture fills the card; nobody stands small in the middle of a sky
//   a few big values                 dark figure on a lit place or the other way round, the brightest spot behind the head
//   it breaks out of the frame       a layer painted with { out: 1 } is also kept where it crosses the card's edge
//   clean clusters                   tones change along a clean edge. No woven dots over everything
// How a form is made: its outline is drawn as a smooth curve, the inside is raised like a cushion (bumps and creases are added by hand), a light with a
// direction falls on it, and the light is cut to a short hand-picked ramp. Fur, feathers and stone are laid along the form, each stroke taking its light.
// Everything is in card units, so the small card is PAINTED AGAIN at its own size through a closer window. It is never a shrunk copy.
const CardPaint = (() => {
  const UW = 128, UH = 184, MX = 22, MT = 40;          // (the card's inside in units; and the room kept round it for what breaks out)
  const rgb = h => typeof h !== 'string' ? h : [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const hash = (x, y, s = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v; };
  const fbm = (x, y, s = 0) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.29 + noise(x * 4.3, y * 4.3, s + 2) * 0.16;

  // ---- outlines, in units. S: a closed smooth curve; a point [x, y, 1] is a sharp corner. L: a limb along points with a width at each. E: an ellipse.
  function curve(p, closed) {          // (Catmull-Rom, broken at the corners)
    const n = p.length, out = [], at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2), N = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.2));
      for (let k = 0; k < N; k++) { const t = k / N, t2 = t * t, t3 = t2 * t, q = []; for (let e = 0; e < 2; e++) q[e] = 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3); out.push(q); }
    }
    if (!closed) out.push([p[n - 1][0], p[n - 1][1]]);
    return out;
  }
  const closer = (c, d) => { const o = [c[0]]; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
  const S = pts => curve(pts, true);
  const G = pts => pts.map(p => [p[0], p[1]]);          // (straight sides)
  function E(x, y, rx, ry = rx, rot = 0) { const o = [], c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, u = Math.cos(a) * rx, v = Math.sin(a) * ry; o.push([x + u * c - v * s, y + u * s + v * c]); } return o; }
  function L(pts, w) {
    if (typeof w === 'number') w = [w, w]; const c = curve(pts, false), l = [], r = [], cum = [0]; for (let i = 1; i < c.length; i++) cum.push(cum[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const T = cum[cum.length - 1] || 1, wa = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); };
    for (let i = 0; i < c.length; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, q = wa(cum[i] / T); l.push([c[i][0] + dy / m * q, c[i][1] - dx / m * q]); r.push([c[i][0] - dy / m * q, c[i][1] + dx / m * q]); }
    const cap = (i, j, q, s) => { const a = Math.atan2(c[j][1] - c[i][1], c[j][0] - c[i][0]), o = []; for (let k = 1; k < 8; k++) { const t = a + s * (Math.PI / 2 - k / 8 * Math.PI); o.push([c[i][0] - Math.cos(t) * q, c[i][1] - Math.sin(t) * q]); } return o; };
    return [...l, ...(w[w.length - 1] > 0.8 ? cap(c.length - 1, c.length - 2, w[w.length - 1], 1) : []), ...r.reverse(), ...(w[0] > 0.8 ? cap(0, 1, w[0], 1) : [])];
  }
  const M = (pts, x = 64) => pts.map(p => [2 * x - p[0], ...p.slice(1)]).reverse();          // (a mirror image about a line)
  const isPoly = a => typeof a[0][0] === 'number';

  // ---------------------------------------------------------------- a painter: w x h pixels showing the units from (ox, oy) at s pixels a unit
  function Painter(w, h, s, ox, oy) {
    const N = w * h, col = new Float32Array(N * 3), fig = new Uint8Array(N), out = new Uint8Array(N), P = { w, h, s, ox, oy, col, fig, out };
    const X = x => (x - ox) * s, Y = y => (y - oy) * s, ux = i => (i + 0.5) / s + ox, uy = j => (j + 0.5) / s + oy;
    const put = (i, q) => { const o = i * 3; col[o] = q[0]; col[o + 1] = q[1]; col[o + 2] = q[2]; }, get = i => [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
    P.ux = ux; P.uy = uy; P.X = X; P.Y = Y;
    // the light on everything, unless a form says otherwise: key (where it comes from), amb and pow (how much), rim (the side the edge light is on), rc (its two tones)
    P.light = { key: [-0.5, -0.65, 0.57], amb: 0.2, pow: 0.75, rim: [0.8, -0.6], rc: ['#fff2cc', '#ffc062'], rw: 1.6 };
    const fine = s >= 2, cutRamp = (R, v, i, j, soft) => { const u = i / s + 40, y = j / s + 9, f = clamp(v + (noise(u * 0.3, y * 0.3, 77) - 0.5) * soft * (fine ? 0.5 : 1), 0, 0.9999) * R.length, k = Math.floor(f); if (!fine) return R[k]; const e = clamp((f - k - 0.45) / 0.55); return e > 0 && k + 1 < R.length ? mix(R[k], R[k + 1], e * e * (3 - 2 * e)) : R[k]; };
    P.ramp = (R, v, i, j, soft = 0.1) => cutRamp(R, v, i, j, soft);

    function raster(polys) {          // (filled where a pixel's middle is inside)
      let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; const E2 = [];
      for (const p of polys) { const q = p.map(a => [X(a[0]), Y(a[1])]); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; E2.push([a, b]); if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; if (a[0] < x0) x0 = a[0]; if (a[0] > x1) x1 = a[0]; } }
      const bx = Math.max(0, Math.floor(x0) - 1), by = Math.max(0, Math.floor(y0) - 1), ex = Math.min(w - 1, Math.ceil(x1) + 1), ey = Math.min(h - 1, Math.ceil(y1) + 1), bw = ex - bx + 1, bh = ey - by + 1;
      if (bw < 1 || bh < 1) return null;
      const m = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++) { const cy = y + by + 0.5, xs = []; for (const [a, b] of E2) if ((a[1] <= cy) !== (b[1] <= cy)) xs.push([a[0] + (cy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); xs.sort((p, q) => p[0] - q[0]);
        let wd = 0; for (let k = 0; k + 1 < xs.length; k++) { wd += xs[k][1]; if (wd) for (let x = Math.max(bx, Math.ceil(xs[k][0] - 0.5)); x <= Math.min(ex, Math.floor(xs[k + 1][0] - 0.5)); x++) m[y * bw + x - bx] = 1; } }
      return { bx, by, bw, bh, m };
    }
    P.raster = raster;
    // the cushion: how high each dot stands, as if the outline were filled with air
    function inflate(R) {
      const { bw, bh, m } = R, u = new Float32Array(bw * bh), l = new Float32Array(bw * bh), t = new Float32Array(bw * bh);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (m[i]) { l[i] = (x ? l[i - 1] : 0) + 1; t[i] = (y ? t[i - bw] : 0) + 1; } }
      let r = 0; const d = new Float32Array(bw);
      for (let y = bh - 1; y >= 0; y--) { r = 0; for (let x = bw - 1; x >= 0; x--) { const i = y * bw + x; if (m[i]) { r++; d[x]++; u[i] = Math.min(l[i] * r, t[i] * d[x]); } else { r = 0; d[x] = 0; } } }
      const it = Math.min(70, 16 + Math.max(bw, bh) / 2 | 0), om = 1.7;
      for (let k = 0; k < it; k++) for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (!m[i]) continue; const q = ((x ? u[i - 1] : 0) + (x < bw - 1 ? u[i + 1] : 0) + (y ? u[i - bw] : 0) + (y < bh - 1 ? u[i + bw] : 0) + 2) / 4; u[i] += (q - u[i]) * om; if (u[i] < 0) u[i] = 0; }
      for (let i = 0; i < u.length; i++) u[i] = Math.sqrt(u[i]);
      return u;
    }
    // A form. polys: one outline or several joined. o:
    //   ramp [dark..light]   puff how round (1 = a tube)   bumps [[x, y, rx, ry, height, turn]]   creases [[points, width, depth]]   cut [outlines taken away]   clip a form to stay inside
    //   lit adds to the light everywhere   tex (x, y, light, i, j) -> more light   edge the dark edge's colour (false: none)   rim false, or its own [tones]   rw its width in units
    //   cast [dx, dy, how much] its shadow on what is behind   out 1: it may cross the card's edge   key, amb, pow: its own light   soft: how rough the tones' edges are
    P.form = (polys, o = {}) => {
      const R = raster(isPoly(polys) ? [polys] : polys); if (!R) return null; const { bx, by, bw, bh, m } = R, Q = Object.assign({}, P.light, o), rp = (o.ramp || ['#222222', '#888888']).map(rgb);
      if (o.cut) { const C = raster(isPoly(o.cut) ? [o.cut] : o.cut); if (C) for (let y = 0; y < C.bh; y++) for (let x = 0; x < C.bw; x++) if (C.m[y * C.bw + x]) { const a = x + C.bx - bx, b = y + C.by - by; if (a >= 0 && b >= 0 && a < bw && b < bh) m[b * bw + a] = 0; } }
      if (o.clip) { const C = o.clip; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const a = x + bx - C.bx, b = y + by - C.by; if (a < 0 || b < 0 || a >= C.bw || b >= C.bh || !C.m[b * C.bw + a]) m[y * bw + x] = 0; } }
      const H = inflate(R), puff = o.puff == null ? 1 : o.puff;
      for (let i = 0; i < H.length; i++) H[i] *= puff;
      if (o.bumps) for (const [x, y, rx, ry, hh, rot = 0] of o.bumps) { const c = Math.cos(rot), q = Math.sin(rot), cx = X(x), cy = Y(y), r = Math.max(rx, ry) * s; for (let b = Math.max(0, Math.floor(cy - r) - by); b < Math.min(bh, cy + r - by + 1); b++) for (let a = Math.max(0, Math.floor(cx - r) - bx); a < Math.min(bw, cx + r - bx + 1); a++) { const dx = a + bx + 0.5 - cx, dy = b + by + 0.5 - cy, u = (dx * c + dy * q) / (rx * s), v = (-dx * q + dy * c) / (ry * s), d = 1 - u * u - v * v; if (d > 0) H[b * bw + a] += hh * s * d * d * (3 - 2 * d) * 1.2; } }
      if (o.creases) for (const [pts, wd, dp] of o.creases) { const r = Math.max(0.8, wd * s), c = fine ? closer(curve(pts, false), r * 0.4 / s) : curve(pts, false); for (let k = 0; k < c.length; k++) { const cx = X(c[k][0]), cy = Y(c[k][1]), f = Math.min(1, Math.min(k, c.length - 1 - k) / (c.length * 0.2) + 0.25); for (let b = Math.max(0, Math.floor(cy - r * 2) - by); b <= Math.min(bh - 1, cy + r * 2 - by); b++) for (let a = Math.max(0, Math.floor(cx - r * 2) - bx); a <= Math.min(bw - 1, cx + r * 2 - bx); a++) { const i = b * bw + a, d = Math.hypot(a + bx + 0.5 - cx, b + by + 0.5 - cy) / r, g = dp * s * f * Math.exp(-d * d); if (!R.cr) { R.cr = new Float32Array(bw * bh); } if (g > R.cr[i] || (dp < 0 && g < R.cr[i])) R.cr[i] = g; } } }
      if (R.cr) for (let i = 0; i < H.length; i++) H[i] -= R.cr[i];
      const V = R.v = new Float32Array(bw * bh), hh = (x, y, d) => x < 0 || y < 0 || x >= bw || y >= bh || !m[y * bw + x] ? d : H[y * bw + x];
      const K = Q.key, kl = Math.hypot(...K), kx = K[0] / kl, ky = K[1] / kl, kz = K[2] / kl; R.nx = new Float32Array(bw * bh); R.ny = new Float32Array(bw * bh);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (!m[i]) continue;
        const c = H[i], gx = (hh(x + 1, y, c - 1.2) - hh(x - 1, y, c - 1.2)) / 2, gy = (hh(x, y + 1, c - 1.2) - hh(x, y - 1, c - 1.2)) / 2, l = Math.sqrt(gx * gx + gy * gy + 1), nx = -gx / l, ny = -gy / l, nz = 1 / l; R.nx[i] = nx; R.ny[i] = ny;
        let v = Q.amb + Q.pow * Math.max(0, nx * kx + ny * ky + nz * kz) + (o.lit || 0); if (R.cr && R.cr[i] > 0) v -= Math.min(0.3, R.cr[i] * 0.16);
        if (o.tex) v += o.tex(ux(x + bx), uy(y + by), v, x + bx, y + by) || 0; V[i] = v; }
      if (o.cast) { const [dx, dy, am] = o.cast, sx = Math.round(dx * s), sy = Math.round(dy * s), dk = rgb(o.castc || '#120810'); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (m[y * bw + x]) { const a = x + bx + sx, b = y + by + sy; if (a < 0 || b < 0 || a >= w || b >= h) continue; const u = a - bx, v = b - by; if (u >= 0 && v >= 0 && u < bw && v < bh && m[v * bw + u]) continue; const i = b * w + a; if (fig[i]) put(i, mix(get(i), dk, am)); } }
      if (o.hide) return R;          // (only worked out, not painted: for fur that is its own surface)
      const rc = o.rim === false ? null : (Array.isArray(o.rim) ? o.rim : Q.rc).map(rgb), rd = Array.isArray(Q.rim) && typeof Q.rim[0] === 'number' ? Q.rim : P.light.rim, rw = Math.max(1, Math.round(Q.rw * s)), ed = o.edge === false ? null : rgb(o.edge || mix(rp[0], [18, 8, 16], 0.5));
      const inn = (x, y) => x + bx < 0 || y + by < 0 || x + bx >= w || y + by >= h ? 1 : x >= 0 && y >= 0 && x < bw && y < bh && m[y * bw + x];
      R.rim = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (!m[i]) continue; const a = x + bx, b = y + by, k = b * w + a; let q = cutRamp(rp, V[i], a, b, o.soft == null ? 0.1 : o.soft), hit = 0;
        if (rc) for (let e = 1; e <= rw && !hit; e++) if (!inn(Math.round(x + rd[0] * e), Math.round(y + rd[1] * e))) hit = e;
        const E1 = fine ? Math.round(s * 0.75) : 1, n4 = !inn(x - E1, y) || !inn(x + E1, y) || !inn(x, y - E1) || !inn(x, y + E1);
        if (hit) { q = rc[Math.min(rc.length - 1, fine ? Math.floor((hit - 1) / s) : rw > 1 ? hit - 1 : 0)]; R.rim[i] = fine ? Math.ceil(hit / s) : hit; } else if (ed && n4) q = ed;
        put(k, q); fig[k] = 1; out[k] = o.out ? 1 : 0; }
      return R;
    };
    // Hair, feathers, grass: strokes laid along a form, lit by where they grow. F: a form. o: flow (x, y) -> angle; len, wide (units); ramp; every (units apart); rag: tips may pass the edge;
    //   tone: a spread of light between strokes; tip: how much lighter toward the point; seed; rim: false or tones; where (x, y) -> 0..1 how likely
    P.fur = (F, o) => {
      if (!F) return; const st = Math.max(1, (o.every || 2.2) * s), rp = o.ramp.map(rgb), rc = o.rim === false ? null : (Array.isArray(o.rim) ? o.rim : P.light.rc).map(rgb), sd = o.seed || 1, L0 = [], tone = o.tone == null ? 0.2 : o.tone;
      for (let gy = 0; gy * st < F.bh; gy++) for (let gx = 0; gx * st < F.bw; gx++) { const px = (gx + hash(gx, gy, sd) * 0.95) * st, py = (gy + hash(gx, gy, sd + 1) * 0.95) * st, i = (py | 0) * F.bw + (px | 0); if ((px | 0) >= F.bw || (py | 0) >= F.bh || !F.m[i]) continue; const x = (px + F.bx) / s + ox, y = (py + F.by) / s + oy; if (o.where && hash(gx, gy, sd + 5) > o.where(x, y)) continue; const cl = noise(x / 5.5, y / 5.5, sd + 9) - 0.5, a = o.flow(x, y) + (hash(gx, gy, sd + 2) - 0.5) * (o.mess == null ? 0.25 : o.mess) + cl * (o.clump == null ? 0.7 : o.clump); L0.push([px + F.bx, py + F.by, a, F.v[i] + cl * (o.clump == null ? 0.7 : o.clump) * 0.34, hash(gx, gy, sd + 3), F.rim ? F.rim[i] : 0, hash(gx, gy, sd + 4)]); }
      const od = typeof o.order === 'function' ? o.order : (d => (x, y) => x * d[0] + y * d[1])(o.order || [0, 1]);          // (which lie underneath: the greatest first. By default the lower ones, as hair hangs)
      for (const q of L0) q.push(od(q[0] / s + ox, q[1] / s + oy)); L0.sort((p, q) => q[7] - p[7]);
      for (const [px, py, a, v, r, rim, r2] of L0) {
        const ln = Math.max(2, (typeof o.len === 'function' ? o.len((px) / s + ox, (py) / s + oy) : o.len) * s * (0.7 + r2 * 0.6)), wd = Math.max(0.5, (o.wide || 1) * s * 0.5), bend = (o.bend || 0) * (r - 0.3), n = Math.ceil(ln * (fine ? 1.6 : 1.3)); let x = px, y = py, an = a;
        for (let k = 0; k <= n; k++) { const t = k / n, ww = wd * (1 - t * t); x += Math.cos(an) * ln / n; y += Math.sin(an) * ln / n; an += bend / n;
          for (let e = -Math.floor(ww); e <= Math.floor(ww); e++) { const ix = Math.floor(x - Math.sin(an) * e), iy = Math.floor(y + Math.cos(an) * e); if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue; const fx = ix - F.bx, fy = iy - F.by, ins = fx >= 0 && fy >= 0 && fx < F.bw && fy < F.bh && F.m[fy * F.bw + fx]; if (!ins && !o.rag) continue;
            const kk = iy * w + ix; let q; if (!fine && rc && rim && r > 0.35 && t > 0.3) q = rc[Math.min(rc.length - 1, rim > 1 || t < 0.65 ? 1 : 0)];
            if (!q) { const vv = clamp(v + (r - 0.5) * tone * (fine ? 0.75 : 1) + t * (o.tip == null ? 0.16 : o.tip) - (k === 0 && !fine ? 0.14 : fine ? 0.1 * (1 - t) * (Math.abs(e) / (wd + 0.1)) : 0), 0, 0.9999); q = fine ? cutRamp(rp, vv, ix, iy, 0) : rp[Math.floor(vv * rp.length)]; if (fine && rc && rim && r > 0.5) q = mix(q, rc[Math.min(rc.length - 1, 1)], 0.5 * t); }
            put(kk, q); fig[kk] = 1; if (o.out) out[kk] = 1; else if (!ins) out[kk] = 0; } } }
    };
    // small things, by the unit but never thinner than a dot
    P.fill = (polys, c, o = {}) => { const R = raster(isPoly(polys) ? [polys] : polys); if (!R) return null; c = typeof c === 'function' ? c : rgb(c); for (let y = 0; y < R.bh; y++) for (let x = 0; x < R.bw; x++) if (R.m[y * R.bw + x]) { const a = x + R.bx, b = y + R.by, k = b * w + a; if (o.on && !fig[k]) continue; if (o.clip) { const u = a - o.clip.bx, v = b - o.clip.by; if (u < 0 || v < 0 || u >= o.clip.bw || v >= o.clip.bh || !o.clip.m[v * o.clip.bw + u]) continue; } let q = typeof c === 'function' ? c(ux(a), uy(b), a, b, get(k)) : c; if (!q) continue; q = rgb(q); put(k, o.a ? mix(get(k), q, o.a) : q); if (o.fig !== 0) fig[k] = 1; if (o.out != null) out[k] = o.out; else if (o.fig !== 0 && !o.on) out[k] = 0; } return R; };
    P.line = (pts, wd, c, o = {}) => { if (typeof wd === 'number') wd = [wd, wd]; const C = curve(pts, false); c = rgb(c); const n = C.length; for (let i = 0; i < n - 1; i++) { const a = C[i], b = C[i + 1], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * s * 1.6)), f = i / (n - 1) * (wd.length - 1), k = Math.min(wd.length - 2, Math.floor(f)), r = Math.max(fine ? s * 0.28 : 0, (wd[k] + (wd[k + 1] - wd[k]) * (f - k)) * s / 2);
      for (let q = 0; q <= m; q++) { const x = X(a[0] + (b[0] - a[0]) * q / m), y = Y(a[1] + (b[1] - a[1]) * q / m); if (r < 0.75) dot(Math.floor(x), Math.floor(y), c, o); else for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(x - r); u <= x + r; u++) if ((u + 0.5 - x) ** 2 + (v + 0.5 - y) ** 2 <= r * r) dot(u, v, c, o); } } };
    function dot(x, y, c, o = {}) { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = y * w + x; if (o.on && !fig[k]) return; if (o.clip) { const u = x - o.clip.bx, v = y - o.clip.by; if (u < 0 || v < 0 || u >= o.clip.bw || v >= o.clip.bh || !o.clip.m[v * o.clip.bw + u]) return; } put(k, o.a ? mix(get(k), c, o.a) : c); if (o.fig) fig[k] = 1; if (o.out) out[k] = 1; }
    P.dot = (x, y, c, o) => { if (!fine) return dot(Math.floor(X(x)), Math.floor(Y(y)), rgb(c), o); const r = s * 0.62, q = rgb(c), cx = X(x), cy = Y(y); for (let v = Math.floor(cy - r); v <= cy + r; v++) for (let u = Math.floor(cx - r); u <= cx + r; u++) if ((u + 0.5 - cx) ** 2 + (v + 0.5 - cy) ** 2 <= r * r) dot(u, v, q, o); };
    // light laid over what is there, in rings with an uneven edge
    P.glow = (x, y, r, c, o = {}) => { const cx = X(x), cy = Y(y), R = r * s, n = o.steps || 5, am = o.a || 0.6, ry = o.ry ? o.ry * s : R; c = rgb(c); for (let b = Math.max(0, Math.floor(cy - ry)); b < Math.min(h, cy + ry); b++) for (let a = Math.max(0, Math.floor(cx - R)); a < Math.min(w, cx + R); a++) { const k = b * w + a; if (o.bg && fig[k]) continue; if (o.on && !fig[k]) continue; let d = 1 - Math.hypot((a + 0.5 - cx) / R, (b + 0.5 - cy) / ry); if (d <= 0) continue; if (fine) d = d * d * (1.5 - 0.5 * d); else d = Math.floor(clamp(d + (noise(a * 0.3, b * 0.3, 5) - 0.5) * 0.12) * n + 0.35) / n; if (d <= 0) continue; const q = get(k), t = d * am; put(k, o.screen === false ? mix(q, c, t) : [q[0] + (255 - q[0]) * c[0] / 255 * t, q[1] + (255 - q[1]) * c[1] / 255 * t, q[2] + (255 - q[2]) * c[2] / 255 * t]); } };
    // the place: every dot of the ground behind, by a function of where it is; val gives a light (0..1) cut to the ramp
    P.back = (R, val, soft = 0.05) => { R = R.map(rgb); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const v = val(ux(a), uy(b), a, b); put(b * w + a, Array.isArray(v) || typeof v === 'string' ? rgb(v) : cutRamp(R, v, a, b, soft)); } };
    // a far shape: everything below a line
    P.ridge = (top, c, o = {}) => { c = rgb(c); const c2 = o.lit ? rgb(o.lit) : null; for (let a = 0; a < w; a++) { const t = top(ux(a)); for (let b = 0; b < h; b++) { const y = uy(b); if (y < t) continue; const k = b * w + a; if (o.over ? 0 : fig[k]) continue; let q = c2 && y - t < (o.lw || 1.2) ? c2 : c; if (o.fade) q = mix(q, rgb(o.fade[0]), (fine ? clamp((y - t) / o.fade[1]) : Math.floor(clamp((y - t) / o.fade[1]) * 5) / 5)); put(k, q); } } };
    // mist lying in long shapes: y0..y1, thickest in the middle
    P.mist = (y0, y1, c, am = 0.5, o = {}) => { c = rgb(c); for (let b = 0; b < h; b++) { const y = uy(b); if (y < y0 || y > y1) continue; const e = Math.sin((y - y0) / (y1 - y0) * Math.PI); for (let a = 0; a < w; a++) { const k = b * w + a; if (o.bg && fig[k]) continue; const n = fbm(ux(a) * (o.sx || 0.035) + (o.seed || 0), y * (o.sy || 0.13), 9 + (o.seed || 0)), tt = clamp((n - 0.42 + e * 0.3) * 2.2 * e), t = fine ? tt : Math.floor(tt * 4) / 4; if (t > 0) put(k, mix(get(k), c, t * am)); } } };
    P.sparks = (n, cols, o = {}) => { const [x0, y0, x1, y1] = o.box || [0, 0, UW, 130]; for (let i = 0; i < n; i++) { const x = x0 + hash(i, 1, o.seed || 3) * (x1 - x0), y = y0 + hash(i, 2, o.seed || 3) * (y1 - y0), q = rgb(cols[Math.floor(hash(i, 3, o.seed || 3) * cols.length)]), l = o.len || 0, an = (o.ang || 0) + (hash(i, 4, o.seed || 3) - 0.5) * (o.mess || 0.4); if (fine && !o.on && !o.front) { const u = Math.floor(X(x)), v = Math.floor(Y(y)); if (u >= 0 && v >= 0 && u < w && v < h && fig[v * w + u]) continue; } if (l) P.line([[x, y], [x + Math.cos(an) * l * hash(i, 5, 3), y + Math.sin(an) * l * hash(i, 5, 3)]], 0.4, q, o); else { P.dot(x, y, q, o); if (hash(i, 6, 3) > 0.75 && s >= 0.8 && !fine) { dot(Math.floor(X(x)) + 1, Math.floor(Y(y)), q, o); if (hash(i, 7, 3) > 0.5) { dot(Math.floor(X(x)), Math.floor(Y(y)) + 1, q, o); dot(Math.floor(X(x)) + 1, Math.floor(Y(y)) + 1, q, o); } } } } };
    // dark toward the edges, in steps
    P.shade = (am = 0.55, c = '#120d0e', cx = 64, cy = 62) => { c = rgb(c); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const x = (ux(a) - cx) / 64, y = (uy(b) - cy) / 70, d = clamp((x * x * 0.6 + y * y * 0.62 - 0.38 + (fine ? 0 : (noise(a * 0.25, b * 0.25, 4) - 0.5) * 0.1)) * 1.5), t = fine ? d : Math.floor(d * 5) / 5; if (t > 0) { const k = b * w + a; if (out[k] && (ux(a) < 2 || uy(b) < 2 || ux(a) > 126)) continue; put(k, mix(get(k), c, t * am)); } } };
    P.get = (x, y) => get(clamp(Math.floor(Y(y)), 0, h - 1) * w + clamp(Math.floor(X(x)), 0, w - 1));
    P.canvas = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let i = 0; i < N; i++) { im.data[i * 4] = col[i * 3]; im.data[i * 4 + 1] = col[i * 3 + 1]; im.data[i * 4 + 2] = col[i * 3 + 2]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; };
    return P;
  }

  // ---------------------------------------------------------------- the pictures. SCENES[id] = { small: [x, y, width in units] for the little card, paint(P) }
  const SCENES = {}, big = {}, small = {};
  // the large card's picture: { art: 128 x 184, over: a clear sheet with only what crosses the edge, set MX, MT out from the art's corner }
  function large(id) {
    if (big[id]) return big[id];
    const w = UW + MX * 2, h = UH + MT, P = Painter(w, h, 1, -MX, -MT); SCENES[id].paint(P);
    const all = P.canvas(), art = document.createElement('canvas'); art.width = UW; art.height = UH; art.getContext('2d').drawImage(all, -MX, -MT);
    const over = document.createElement('canvas'); over.width = w; over.height = h; const g = over.getContext('2d'), im = g.createImageData(w, h); let any = 0;
    for (let i = 0; i < w * h; i++) { const x = i % w - MX, y = (i / w | 0) - MT; if (P.out[i] && y < 122 && (x < 0 || y < 0 || x >= UW)) { any = 1; im.data[i * 4] = P.col[i * 3]; im.data[i * 4 + 1] = P.col[i * 3 + 1]; im.data[i * 4 + 2] = P.col[i * 3 + 2]; im.data[i * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0); return (big[id] = { art, over: any ? over : null });
  }
  // the little card's picture, painted at its own size
  function little(id, w, h) { const k = id + w + 'x' + h; if (small[k]) return small[k]; const v = SCENES[id].small, s = w / v[2], P = Painter(w, h, s, v[0], v[1]); P.tiny = true; SCENES[id].paint(P); return (small[k] = P.canvas()); }
  // painted k times over and brought down to n dots a unit, so every edge comes out clean. { all, out } cover the room round the card too
  function fine(id, n = 2, k = 2, view) {
    const [ox, oy, uw, uh] = view || [-MX, -MT, UW + MX * 2, UH + MT], w = Math.round(uw * n), h = Math.round(uh * n), P = Painter(w * k, h * k, n * k, ox, oy); P.tiny = !!view; SCENES[id].paint(P);
    const c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = d.width = w; c.height = d.height = h; const g = c.getContext('2d'), q = d.getContext('2d'), a = g.createImageData(w, h), b = q.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0], z = [0, 0, 0]; let m = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) { const i = (y * k + v) * w * k + x * k + u; for (let e = 0; e < 3; e++) { const t = clamp(P.col[i * 3 + e], 0, 255) ** 2; s[e] += t; if (P.out[i]) z[e] += t; } if (P.out[i]) m++; }
      const o = (y * w + x) * 4; for (let e = 0; e < 3; e++) { a.data[o + e] = Math.sqrt(s[e] / k / k); if (m) b.data[o + e] = Math.sqrt(z[e] / m); } a.data[o + 3] = 255; b.data[o + 3] = m / k / k * 255; }
    g.putImageData(a, 0, 0); q.putImageData(b, 0, 0); return { all: c, out: d };
  }
  // the two a card uses, at n dots a unit (2 on the painters' page; the kept files, tools/bake-cards.js, are 4): { art, over } for the large one (as large() gives, twice as fine), and the little one's picture
  function bigFine(id, n = 2) {
    const F = fine(id, n, 2), art = document.createElement('canvas'); art.width = UW * n; art.height = UH * n; art.getContext('2d').drawImage(F.all, -MX * n, -MT * n);
    const g = F.out.getContext('2d'), im = g.getImageData(0, 0, F.out.width, F.out.height), w = F.out.width; let any = 0;
    for (let i = 0; i < im.data.length / 4; i++) { const x = (i % w) / n - MX, y = Math.floor(i / w) / n - MT; if (y >= 122 || (x >= 1 && y >= 1 && x < UW - 1)) im.data[i * 4 + 3] = 0; else if (im.data[i * 4 + 3]) any = 1; }
    g.putImageData(im, 0, 0); return { art, over: any ? F.out : null };
  }
  function littleFine(id, w, h, n = 2) { const v = SCENES[id].small; return fine(id, w * n / v[2], n > 2 ? 2 : 3, [v[0], v[1], v[2], v[2] * h / w]).all; }
  return { fine, bigFine, littleFine, UW, UH, MX, MT, rgb, mix, clamp, hash, noise, fbm, S, G, E, L, M, curve, Painter, SCENES, large, little, has: id => !!SCENES[id] };
})();
