'use strict';
// Two of Tess's learned moves, drawn again (polish, 2026-12-23). Rime Coffin was a see-through box with thin pillars that stood in front of the middle of
// a big enemy; Thunderhead's cloud was a ring of flat circles. House rules for both: whole pixels, short ramps, see-through in quarters only.
const LoreBig = {
  ICE: ['#0c1c2a', '#2a5574', '#5d9cc2', '#a6dcf2', '#e6fbff'],
  STORM: ['#0b0e1e', '#1b2140', '#323c6a', '#55669e', '#8ea4dc', '#dfe8ff'],
  bounds: {},
  // how far a fighter's drawing really reaches from its feet: { l, r, h }
  box(u) {
    const kind = KITS[u.kind].art; if (this.bounds[kind]) return this.bounds[kind];
    const A = ART[kind]; let B = { l: -(A.w || 40) * 0.5, r: (A.w || 40) * 0.5, h: A.tall || 46 };
    try {
      const st = Portraits.of(u), d = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data; let x0 = st.w, x1 = 0, y0 = st.h;
      for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (d[(y * st.w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
      if (x1 > x0) B = { l: x0 + st.ox, r: x1 + st.ox, h: -(y0 + st.oy) };
    } catch (err) { /* (a drawing that can't be read back: the numbers its art gives) */ }
    return this.bounds[kind] = B;
  },
  size(Z) { return [Math.round(clamp((Z.r - Z.l) / 2 + 5, 16, 92)), Math.round(clamp(Z.h + 9, 40, 150))]; },
  // a ball of dust: three lobes in one body, light on top, dark at its foot; a: how much of it is left (1 to 0), the rest gone in specks
  DUSTS: new Map(),
  dust(q, x, y, r, a) {
    const R = Math.min(16, Math.round(r)), k = Math.min(4, Math.ceil(clamp(a * 1.5, 0, 1) * 4)), key = R * 5 + k; let c = this.DUSTS.get(key);
    if (!c) {
      const C = ['#38281f', '#5c4638', '#86694f', '#ab8c6e'], W = R * 3 + 4, H = R * 2 + 3; c = this.canvas(W, H); const g = c.getContext('2d'), L = [[W * 0.34, R * 1.25, R * 0.72], [W * 0.5, R * 0.95, R * 0.95], [W * 0.68, R * 1.3, R * 0.66]];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let b = null, z = -1; for (const l of L) { const d = (i - l[0]) ** 2 + (j - l[1]) ** 2; if (d < l[2] * l[2] && l[2] * l[2] - d > z) { z = l[2] * l[2] - d; b = l; } } if (!b || hash2(i, j, 71) > k / 4 + 0.02) continue; const n = (b[1] - j) / b[2] + (b[0] - i) / b[2] * 0.4; g.fillStyle = C[n > 0.6 ? 3 : n > 0 ? 2 : n > -0.55 ? 1 : 0]; g.fillRect(i, j, 1, 1); }
      this.DUSTS.set(key, c);
    }
    q.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2));
  },
  canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; },

  // The ice for a body so wide and so high: the block (faceted, clear enough to see who is in it), the spikes at its foot, and the pieces it breaks into.
  ICES: new Map(),
  ice(w, H, seed) {
    const key = w + ':' + H; if (this.ICES.has(key)) return this.ICES.get(key);
    const I = this.ICE, P = 10, W = w * 2 + P * 2, T = H + P, c = this.canvas(W, T), buf = new Uint8ClampedArray(W * T * 4), RGB = new Map(), cx = W / 2, h2 = (i, k) => hash2(i, seed, k);
    // peaks along its top: the tallest in the middle; each one is a crystal with a light side and a dark side
    const n = clamp(Math.round(w / 9), 4, 9), pk = [...Array(n)].map((_, i) => { const s = (i + 0.5) / n * 2 - 1; return { x: cx + s * w * 0.92 + (h2(i, 3) - 0.5) * 5, h: H * (1 - Math.abs(s) * Math.abs(s) * 0.42) * (0.88 + h2(i, 4) * 0.12) + 4, m: 2.2 + h2(i, 5) * 1.2 }; });
    const at = (x, y) => {          // which crystal a point is in, and how deep under its face; y up from the floor
      const side = w * (0.84 + 0.16 * Math.sin(Math.PI * clamp(y / H, 0, 1) * 0.9 + 0.3)); if (y < 0 || Math.abs(x - cx) > side) return null;
      let best = null, d = 0; for (let i = 0; i < n; i++) { const p = pk[i], e = p.h - Math.abs(x - p.x) * p.m - y; if (e > 0 && (best === null || p.h - Math.abs(x - p.x) * p.m > d)) { best = i; d = p.h - Math.abs(x - p.x) * p.m; } }
      return best;
    };
    // (put together in memory: read back off a canvas it could take a sixth of a second)
    const px = (x, y, col, a) => { let C = RGB.get(col); if (!C) RGB.set(col, C = [1, 3, 5].map(k => parseInt(col.slice(k, k + 2), 16))); const i = ((T - 1 - y) * W + x) * 4, A = buf[i + 3] / 255, o = a + A * (1 - a); for (let k = 0; k < 3; k++) buf[i + k] = (C[k] * a + buf[i + k] * A * (1 - a)) / o; buf[i + 3] = o * 255; };
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) {
      const k = at(x, y); if (k === null) continue;
      const p = pk[k], L = at(x - 1, y), R = at(x + 1, y), U = at(x, y + 1), D = y ? at(x, y - 1) : k, bend = Math.round(p.x + (y - p.h) * 0.06 * (k % 2 ? 1 : -1)), lit = x < bend;
      if (L === null || R === null || U === null || D === null) px(x, y, L === null || U === null ? I[4] : I[1], 1);          // (its rim: bright toward the light, dark away from it)
      else if (R !== k && R !== null) px(x, y, I[1], 0.75);          // (where two crystals meet)
      else if (L !== k && L !== null) px(x, y, I[4], 0.75);
      else if (x === bend) px(x, y, I[4], 0.75);          // (the edge down the front of each)
      else { const low = y / H, thick = low < 0.16 ? 0.75 : low < 0.4 ? 0.5 : 0.5; px(x, y, lit ? I[3] : I[2], lit ? thick - 0.25 + (low < 0.16 ? 0.25 : 0) : thick); }
    }
    // two bands of light across the whole of it
    for (const [o, bw] of [[w * 0.35, 5], [w * 0.35 + 9, 2]]) for (let y = 3; y < T; y++) for (let j = 0; j < bw; j++) { const x = Math.round(cx - w * 0.5 + o + (y - H / 2) * 0.55 + j); if (at(x, y) !== null && at(x + 1, y) !== null && at(x, y + 1) !== null) px(x, y, I[4], 0.5); }
    const IMG = new ImageData(buf, W, T); c.getContext('2d').putImageData(IMG, 0, 0);
    // the spikes: solid, leaning out, thickest at the two sides
    const m = clamp(Math.round(w / 6), 6, 13), spikes = [...Array(m)].map((_, i) => { const s = i / (m - 1) * 2 - 1; return { s, x: s * (w + 3) + (h2(i, 11) - 0.5) * 4, h: Math.round((0.18 + 0.24 * Math.abs(s) + h2(i, 12) * 0.12) * Math.min(H, 90)) + 5, lean: s * 0.42 + (h2(i, 13) - 0.5) * 0.12, w: 3 + Math.round(h2(i, 14) * 2 + Math.abs(s)), at: 0.03 + Math.abs(s + 1) * 0.045 }; }).sort((p, q) => Math.abs(q.s) - Math.abs(p.s));
    // the pieces: every pixel of the block goes with the nearest of some scattered points
    const N = clamp(Math.round(w * H / 260), 12, 26), S = [...Array(N)].map((_, i) => ({ x: P + h2(i, 21) * w * 2, y: h2(i, 22) * H })), src = IMG, bits = S.map(() => null);
    const own = new Int16Array(W * T).fill(-1), B = S.map(() => [W, T, -1, -1]);
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (!src.data[(y * W + x) * 4 + 3]) continue; let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const dx = x - S[i].x, dy = (T - 1 - y - S[i].y) * 0.8, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } } own[y * W + x] = b; const Z = B[b]; Z[0] = Math.min(Z[0], x); Z[1] = Math.min(Z[1], y); Z[2] = Math.max(Z[2], x); Z[3] = Math.max(Z[3], y); }
    B.forEach((Z, i) => {
      if (Z[2] < 0) return; const bw = Z[2] - Z[0] + 1, bh = Z[3] - Z[1] + 1, k = this.canvas(bw, bh), q = k.getContext('2d'), o = q.createImageData(bw, bh);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const X = x + Z[0], Y = y + Z[1]; if (own[Y * W + X] !== i) continue; const a = (Y * W + X) * 4, b = (y * bw + x) * 4, edge = own[Y * W + X - 1] !== i || own[(Y - 1) * W + X] !== i; if (edge) { o.data[b] = 230; o.data[b + 1] = 251; o.data[b + 2] = 255; o.data[b + 3] = 255; } else { o.data[b] = src.data[a]; o.data[b + 1] = src.data[a + 1]; o.data[b + 2] = src.data[a + 2]; o.data[b + 3] = Math.max(191, src.data[a + 3]); } }
      q.putImageData(o, 0, 0); bits[i] = { c: k, x: Z[0] - cx, y: Z[1] - T, w: bw, h: bh, vx: (S[i].x - cx) / w * 95 + (h2(i, 31) - 0.5) * 40, vy: -40 - h2(i, 32) * 90 - S[i].y / H * 30, late: h2(i, 33) * 0.05, flip: h2(i, 34) < 0.5 };
    });
    // the cracks that run through it just before
    const crack = []; for (let y = 1; y < T - 1; y++) for (let x = 1; x < W - 1; x++) { const o = own[y * W + x]; if (o >= 0 && own[y * W + x + 1] >= 0 && own[y * W + x + 1] !== o || o >= 0 && own[(y + 1) * W + x] >= 0 && own[(y + 1) * W + x] !== o) crack.push([x - cx, y - T, Math.hypot(x - cx, (T - y - H * 0.5))]); }
    const white = this.canvas(W, T), wq = white.getContext('2d'); wq.drawImage(c, 0, 0); wq.globalCompositeOperation = 'source-in'; wq.fillStyle = '#ffffff'; wq.fillRect(0, 0, W, T);
    const out = { c, white, W, T, cx, H, w, spikes, bits: bits.filter(Boolean), crack, far: Math.max(1, ...crack.map(k => k[2])) };
    if (this.ICES.size > 12) this.ICES.clear(); this.ICES.set(key, out); return out;
  },
  spike(q, x, y, h, lean, w) {
    const I = this.ICE;
    for (let r = 0; r < h; r++) { const k = r / h, hw = Math.max(0.5, w * (1 - k)), X = Math.round(x + lean * r), l = Math.round(hw); for (let j = -l; j <= l; j++) fxPx(q, X + j, Math.round(y - r), Math.abs(j) === l && l ? (j < 0 ? I[3] : I[1]) : j < 0 ? I[4] : j === 0 ? '#ffffff' : I[2]); }
  },
};

// The coffin. Frost runs over the floor and up from where the arrow struck; spikes break out of the floor one after another; the block comes up out of the
// ground round the whole body, and as it stops it goes white and rings; light slides over it; cracks run out from its middle, and it breaks into pieces.
FX_KINDS.rcCoffin = (q, e, u, dt) => {
  const L = LoreBig, I = L.ICE, X = Math.round(e.x + e.mid), G = L.ice(e.w, e.h, 5), BRK = e.life - 0.62, CR = BRK - 0.16;
  // frost on the floor
  { const k = easeOut(dt / 0.22) * (1 - clamp((dt - BRK - 0.2) / 0.4, 0, 1)), R = (e.w + 14) * k; for (let i = 0; i < 90; i++) { const an = hash2(i, 5, 41) * TAU, r = Math.sqrt(hash2(i, 5, 42)) * R; if (hash2(i, 5, 43) > k + 0.1) continue; const x = Math.round(X + Math.cos(an) * r), y = Math.round(e.y + 1 + Math.sin(an) * r * 0.2), n = 1 + Math.round(hash2(i, 5, 44) * 3); for (let j = 0; j < n; j++) fxPx(q, x + j, y, j ? I[3] : I[4]); } }
  // the branches running out from the arrow
  if (dt < 0.34) {
    mfxQuarter(q, dt < 0.22 ? 1 : (0.34 - dt) / 0.12);
    for (let b = 0; b < 8; b++) { let x = e.hx, y = e.hy, an = b / 8 * TAU + hash2(b, e.seed, 1); const n = Math.min(1, dt / 0.12) * (12 + hash2(b, e.seed, 2) * e.w * 0.5); for (let s = 0; s < n; s++) { x += Math.cos(an); y += Math.sin(an); if (s % 4 === 3) an += (hash2(s, b, 3) - 0.5) * 1.4; fxPx(q, Math.round(x), Math.round(y), s < 5 ? '#ffffff' : I[4]); fxPx(q, Math.round(x), Math.round(y) + 1, I[2]); } }
    q.globalAlpha = 1;
  }
  const RISE = 0.12, UP = 0.13, up = clamp((dt - RISE) / UP, 0, 1), gone = dt > BRK;
  if (up > 0 && !gone && e.shut !== false) {
    // it overshoots by a few pixels and settles
    const k = easeIn(up), over = dt > RISE + UP ? Math.max(0, 1 - (dt - RISE - UP) / 0.09) * 4 : 0, sink = Math.round((1 - k) * G.T - over), sh = dt > CR ? (Math.floor(dt * 50) % 2 ? 1 : -1) : 0;
    q.save(); q.beginPath(); q.rect(X - G.cx - 4, e.y - G.T - 8, G.W + 8, G.T + 10); q.clip();
    q.drawImage(G.c, Math.round(X - G.cx) + sh, Math.round(e.y + 2 - G.T + sink));
    const wf = (dt - RISE - UP) / 0.08; if (wf >= 0 && wf < 1) { mfxQuarter(q, wf < 0.4 ? 1 : 0.5); q.drawImage(G.white, Math.round(X - G.cx), Math.round(e.y + 2 - G.T + sink)); q.globalAlpha = 1; }
    q.restore();
    // a line of light goes across it once
    const s = (dt - RISE - UP - 0.14) / 0.3; if (s > 0 && s < 1) { q.save(); q.globalAlpha = 0.5; const x0 = Math.round(X - e.w - 20 + s * (e.w * 2 + 40)); for (let y = 6; y < e.h * 0.86; y++) { const x = Math.round(x0 + y * 0.4 - e.h * 0.2); if (Math.abs(x - X) < e.w * 0.82) { q.fillStyle = '#ffffff'; q.fillRect(x, Math.round(e.y - y), 3, 1); } } q.restore(); }
    // cracks
    if (dt > CR) { const r = clamp((dt - CR) / 0.12, 0, 1) * G.far; for (const c of G.crack) if (c[2] < r) fxPx(q, Math.round(X + c[0]) + sh, Math.round(e.y + 2 + c[1]), c[2] > r - 6 ? '#ffffff' : I[1]); }
  }
  // the spikes at its foot: each snaps up, and stands
  for (const s of G.spikes) {
    const a = dt - s.at; if (a <= 0) continue; const k = gone ? 1 - (dt - BRK) / 0.2 : a < 0.05 ? a / 0.05 * 1.2 : a < 0.12 ? 1.2 - 0.2 * (a - 0.05) / 0.07 : 1; if (k <= 0.05) continue;
    L.spike(q, X + s.x, e.y + 2, Math.round(s.h * k * (e.shut === false ? 1.5 : 1)), s.lean, s.w);
  }
  // it breaks
  if (gone && e.shut !== false) for (const b of G.bits) {
    const a = dt - BRK - b.late; if (a < 0 || a > 0.55) continue; const x = X + b.x + b.vx * a, y = e.y + 2 + b.y + b.vy * a + 330 * a * a; if (y > e.y + 4) continue;
    if (a > 0.38 && Math.floor(a * 40) % 2) continue;
    const turn = b.flip && Math.floor(a * 11) % 2, w = turn ? b.h : b.w, h = turn ? b.w : b.h, k = 1 - clamp((a - 0.2) / 0.5, 0, 0.6);
    q.save(); q.translate(Math.round(x + b.w / 2), Math.round(y + b.h / 2)); if (turn) q.rotate(Math.PI / 2); q.drawImage(b.c, Math.round(-b.w * k / 2), Math.round(-b.h * k / 2), Math.max(1, Math.round(b.w * k)), Math.max(1, Math.round(b.h * k))); q.restore();
  }
  if (gone) { const a = dt - BRK; for (let i = 0; i < 26; i++) { const an = hash2(i, 5, 51) * TAU, sp = 50 + hash2(i, 5, 52) * 110, x = X + Math.cos(an) * (e.w * 0.4 + sp * a), y = e.y - e.h * 0.45 + Math.sin(an) * sp * a * 0.7 + 90 * a * a; if (y < e.y && hash2(i, Math.floor(a * 22), 53) < 1 - a / 0.6) { fxPx(q, Math.round(x), Math.round(y), i % 3 ? I[4] : '#ffffff'); if (i % 4 === 0) { fxPx(q, Math.round(x) + 1, Math.round(y), I[3]); fxPx(q, Math.round(x), Math.round(y) + 1, I[3]); } } } }
};

// The cloud: one body of rolling lobes, lit along its tops, black under it. Before the bolt it flickers from inside, and the whole of it lights from there.
FX_KINDS.thCloud = (q, e, u, dt, t) => {
  const R = e.a.th; if (!R) return; const S = LoreBig.STORM, after = clamp((t - R.tB) / 0.6, 0, 1), grow = easeOut(clamp(dt / 0.42, 0, 1)); if (after >= 1) return;
  const W = 132, H = 58, f = Math.floor(t * 12), C = e.cv || (e.cv = LoreBig.canvas(W, H));
  const lit = t < R.tB ? hash2(Math.floor(t * 16), e.seed, 5) < 0.18 + 0.4 * grow * clamp((dt - 0.15) / 0.3, 0, 1) : t < R.tB + 0.14, lx = t < R.tB ? W * (0.25 + 0.5 * hash2(Math.floor(t * 16), e.seed, 6)) : W / 2;
  if (e.f !== f || e.lit !== lit) {
    e.f = f; e.lit = lit;
    const g = C.getContext('2d'), o = g.createImageData(W, H), N = 17, B = [...Array(N)].map((_, i) => {
      const s = i / (N - 1) * 2 - 1, top = i % 2, wob = Math.sin(t * (1.1 + hash2(i, e.seed, 2)) + i * 2.1), sp = (0.35 + 0.65 * grow) + after * 0.35;
      return { x: W / 2 + s * 46 * sp + wob * 1.6, y: H * 0.56 - (top ? 9 + (1 - s * s) * 9 : 0) * grow + Math.cos(t * 1.3 + i) * 1.4, r: ((top ? 9 : 11) + hash2(i, e.seed, 3) * 5 - Math.abs(s) * 4) * grow * (1 - after * 0.8), top };
    });
    const RGB = S.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let b = null, z = -1, d2 = 0; for (const p of B) { const dx = x - p.x, dy = (y - p.y) * 1.25, d = dx * dx + dy * dy, r2 = p.r * p.r; if (d < r2) { const h = Math.sqrt(r2 - d) + (p.top ? 0 : 3); if (h > z) { z = h; b = p; d2 = d; } } }
      if (!b) continue;
      // lit from above and a little behind; each lobe rounds off to dark at its foot
      let n = -(y - b.y) / b.r * 0.9 - (x - b.x) / b.r * 0.35 + (H * 0.5 - y) / H * 0.5, c = n > 0.98 ? 4 : n > 0.55 ? 3 : n > 0.05 ? 2 : n > -0.55 ? 1 : 0;
      if (c && hash2(x, y, 7) < 0.12) c--;          // (a little broken along the edges between tones)
      if (lit) { const k = 1 - Math.hypot(x - lx, (y - H * 0.6) * 1.4) / 44; if (k > 0) c = Math.min(5, c + (k > 0.7 ? 4 : k > 0.42 ? 2 : 1)); }
      const i = (y * W + x) * 4, col = RGB[c]; o.data[i] = col[0]; o.data[i + 1] = col[1]; o.data[i + 2] = col[2]; o.data[i + 3] = after && hash2(x, y, 9) < after * 1.1 ? 0 : 255;
    }
    // (an outline all round, so that it stands off any sky)
    const a = (x, y) => x >= 0 && y >= 0 && x < W && y < H && o.data[(y * W + x) * 4 + 3] === 255 && !(o.data[(y * W + x) * 4] === 3), edge = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) edge.push((y * W + x) * 4);
    if (after < 0.15) for (const i of edge) { o.data[i] = 3; o.data[i + 1] = 4; o.data[i + 2] = 12; o.data[i + 3] = 255; }
    g.putImageData(o, 0, 0);
  }
  const cx = Math.round(R.cloud.x), cy = Math.round(R.cloud.y);
  // rain, thin and slanting, only under it
  if (dt > 0.2 && after < 0.6) for (let i = 0; i < 16; i++) { const x = cx - 44 + hash2(i, e.seed, 8) * 88, ph = (hash2(i, e.seed, 9) + dt * 2.6) % 1, y = cy + 12 + ph * (R.floor - cy - 12); mfxQuarter(q, 0.5); for (let s = 0; s < 5; s++) fxPx(q, Math.round(x - ph * 12 - s * 0.4), Math.round(y + s), S[4]); q.globalAlpha = 1; }
  q.drawImage(C, cx - W / 2, cy - Math.round(H * 0.56));
  // threads of light under it, looking for the ground
  if (lit && t < R.tB && dt > 0.25) { let x = cx + (lx - W / 2), y = cy + 8; const n = 10 + Math.round(hash2(f, e.seed, 12) * 16); for (let s = 0; s < n; s++) { y++; if (hash2(s, f, 13) < 0.55) x += hash2(s, f, 14) < 0.5 ? -1 : 1; fxPx(q, Math.round(x), Math.round(y), s < n * 0.6 ? S[5] : S[4]); } }
};

// The bolt: a thick white trunk on the first strike, two more down the same way, thinner, and what is left of it hanging in the air for a moment.
{
  const path = (x0, y0, x1, y1, seed, wide = 24) => { const P = [[x0, y0]], N = 9; for (let i = 1; i < N; i++) { const s = i / N; P.push([lerp(x0, x1, s) + (hash2(i, seed, 1) - 0.5) * wide * Math.sin(Math.PI * s), lerp(y0, y1, s) + (hash2(i, seed, 2) - 0.5) * 5]); } P.push([x1, y1]); return P; };
  const line = (q, P, w, C) => { for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], n = Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))); for (let s = 0; s <= n; s++) { const x = Math.round(lerp(A[0], B[0], s / n)), y = Math.round(lerp(A[1], B[1], s / n)); for (let j = -w - 1; j <= w + 1; j++) fxPx(q, x + j, y, Math.abs(j) > w ? C[2] : Math.abs(j) === w && w ? C[1] : C[0]); } } };
  FX_KINDS.thBolt = (q, e, u, dt) => {
    const S = LoreBig.STORM, hot = ['#ffffff', S[5], S[4]], n = Math.floor(dt / 0.055), P = path(e.x, e.y, e.tx, e.ty, e.seed);
    if (n < 3 && dt % 0.055 < 0.04) {
      const w = n ? 0 : e.big ? 2 : 1; line(q, n ? path(e.x, e.y, e.tx, e.ty, e.seed + n * 3, 16) : P, w, hot);
      for (const b of [2, 4, 6]) { const p = P[b], sd = hash2(b, e.seed + n, 4) < 0.5 ? -1 : 1; line(q, path(p[0], p[1], p[0] + sd * (22 + hash2(b, e.seed + n, 5) * 26), p[1] + 20 + hash2(b, e.seed + n, 6) * 18, e.seed + b + n * 7, 12), 0, hot); }
    } else if (dt < 0.36) { const k = (dt - 0.1) / 0.26; for (let i = 0; i < P.length - 1; i++) { const A = P[i], B = P[i + 1], m = Math.ceil(Math.abs(B[1] - A[1])); for (let s = 0; s < m; s++) if (hash2(s, i, 61) > k) fxPx(q, Math.round(lerp(A[0], B[0], s / m)), Math.round(lerp(A[1], B[1], s / m)), k < 0.5 ? S[5] : S[4]); } }
    // where it struck: light thrown flat along the ground, arcs crawling off through it, stones up
    if (dt < 0.1) { const r = 10 + dt * 160; for (let y = -3; y <= 3; y++) { const w = Math.round(r * Math.sqrt(1 - y * y / 12)); q.fillStyle = Math.abs(y) < 2 ? '#ffffff' : S[5]; q.fillRect(Math.round(e.tx - w), Math.round(e.ty + y * 1.4), w * 2, 1); } }
    if (dt < 0.4) for (let b = 0; b < 6; b++) { let x = e.tx, y = e.ty; const sd = b % 2 ? 1 : -1, L = Math.min(1, dt / 0.1) * (24 + hash2(b, e.seed, 15) * 34); if (dt > 0.22 && Math.floor(dt * 40 + b) % 2) continue; for (let s = 0; s < L; s++) { x += sd; if (hash2(s, b + Math.floor(dt * 18), 16) < 0.4) y += hash2(s, b, 17 + Math.floor(dt * 18)) < 0.5 ? -1 : 1; if (Math.abs(y - e.ty) > 5) y -= Math.sign(y - e.ty); if (s > L * dt * 1.8) fxPx(q, Math.round(x), Math.round(y), s % 5 ? S[4] : '#ffffff'); } }
    for (let i = 0; i < 18; i++) { const an = -Math.PI / 2 + (hash2(i, e.seed, 8) - 0.5) * 2.4, sp = 80 + hash2(i, e.seed, 9) * 120, x = e.tx + Math.cos(an) * sp * dt, y = e.ty - 2 + Math.sin(an) * sp * dt + 280 * dt * dt; if (y > e.ty + 1 || (u > 0.6 && i % 2)) continue; fxPx(q, Math.round(x), Math.round(y), i % 3 ? S[5] : '#ffffff'); if (i % 3 === 0) fxPx(q, Math.round(x) + 1, Math.round(y), S[4]); }
  };
}

// Knell's bell. It was thin dotted lines over each enemy. A great brass bell swings out behind the whole row as the arrow strikes, tolls once, hard, and
// rings itself slower; on a clean shot it stops dead where it hangs and goes dark, and that is the Silence. It goes in specks. (Drawn on the floor's layer, behind them.)
LoreBig.BELL = { C: ['#1c1006', '#4a2e10', '#85602a', '#b88c3e', '#dcb866', '#f6e6b4'], W: 132, H: 122, at: new Map(), DEG: [-26, -21, -16, -11, -6, 0, 6, 11, 16, 21, 26] };
LoreBig.bell = function (k, dark) {
  const B = this.BELL, key = k + (dark ? 'd' : ''); if (B.at.has(key)) return B.at.get(key);
  const { W, H, C } = B, c = this.canvas(W, H), buf = new Uint8ClampedArray(W * H * 4), an = B.DEG[k] * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an), RGB = C.map(h => [1, 3, 5].map(q => parseInt(h.slice(q, q + 2), 16)));
  // its half-width, y down from the crown: a round shoulder, a waist that hardly narrows, and the lip thrown out wide
  const half = y => y < 0 || y > 92 ? -1 : y < 16 ? 30 * Math.sqrt(1 - ((16 - y) / 16) ** 2) : y < 62 ? 30 + (y - 16) * 0.06 : y < 84 ? 32.8 + ((y - 62) / 22) ** 1.8 * 13 : 45.8 + (y - 84) * 0.25;
  const tone = (x, y) => {
    if (y < 0) { const r = Math.hypot(x, y + 7); return r < 8.5 && r > 4 ? (r > 7.6 || r < 4.8 ? 0 : x < -1 ? 4 : 2) : -1; }          // (the loop it hangs by)
    const h = half(y); if (h < 0 || Math.abs(x) > h) return -1; if (h - Math.abs(x) < 1.3 || y > 90.8) return 0;
    const s = x / h; let n = s < -0.82 ? 3 : s < -0.62 ? 4 : s < -0.42 ? 5 : s < -0.2 ? 4 : s < 0.28 ? 3 : s < 0.66 ? 2 : s < 0.9 ? 1 : 2;          // (round: a bright streak on the left, dark on the right, a thin light back off the edge)
    if ((y > 22 && y < 24.4) || (y > 60 && y < 62.4)) n = Math.max(0, n - 2); else if ((y >= 24.4 && y < 26) || (y >= 62.4 && y < 64)) n = Math.min(5, n + 1);          // (two bands, cut in)
    if (y > 83) n = Math.min(5, n + 1);          // (the lip catches the light)
    const fx = x + 1, fy = y - 44, fl = Math.abs(fx) < 7 * (1 - Math.max(0, -fy) / 15) * (fy > 6 ? 1 - (fy - 6) / 5 : 1) && fy > -14 && fy < 10; if (fl) n = Math.abs(fx) < 2.4 && fy > -3 ? Math.max(0, n - 1) : Math.max(0, n - 2);          // (a flame cut into its side)
    if (hash2(Math.round(x), Math.round(y), 81) < 0.05 && n > 1) n--; return n;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - W / 2, Y = y - 16, u = X * ca + Y * sa, v = -X * sa + Y * ca; let n = tone(u, v); if (n < 0) continue; if (dark) n = Math.max(0, n - 2); const i = (y * W + x) * 4; buf.set(RGB[n], i); buf[i + 3] = 255; }
  c.getContext('2d').putImageData(new ImageData(buf, W, H), 0, 0); B.at.set(key, c); return c;
};
LoreBig.swing = (dt, hush) => { const K = [[0, -26], [0.05, -26], [0.13, 26], [0.3, -19], [0.47, 13], [0.62, hush ? 0 : -9], [0.78, hush ? 0 : 6], [2, 0]]; for (let i = 1; i < K.length; i++) if (dt < K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i], k = (dt - a) / (b - a); return lerp(x, y, i === 2 ? k * k : (1 - Math.cos(Math.PI * k)) / 2); } return 0; };
FX_FLOOR.add('knBell');
FX_KINDS.knBell = (q, e, u, dt) => {
  const B = LoreBig.BELL, C = B.C, HUSH = 0.62, dark = e.hush && dt > HUSH, out = clamp((dt - (e.hush ? 0.8 : 0.66)) / 0.36, 0, 1), inn = clamp(dt / 0.05, 0, 1); if (out >= 1) return;
  const at = LoreBig.swing(dt, e.hush), k = B.DEG.reduce((b, d, i) => Math.abs(d - at) < Math.abs(B.DEG[b] - at) ? i : b, 0), c = LoreBig.bell(k, dark), x0 = Math.round(e.x - B.W / 2), y0 = Math.round(e.y - 112);
  const jolt = dark && dt < HUSH + 0.06 ? (Math.floor(dt * 60) % 2 ? 1 : -1) : 0;
  // where it swung from: two fainter bells in the air, only while it goes fast
  if (dt > 0.06 && dt < 0.2) for (const [b, a] of [[0.035, 0.5], [0.018, 0.75]]) { const p = LoreBig.swing(dt - b, e.hush), j = B.DEG.reduce((m, d, i) => Math.abs(d - p) < Math.abs(B.DEG[m] - p) ? i : m, 0); if (j === k) continue; mfxQuarter(q, a * 0.5); q.drawImage(LoreBig.bell(j, false), x0, y0); q.globalAlpha = 1; }
  // the clapper, seen under the lip, a beat behind the bell
  { const p = LoreBig.swing(dt - 0.05, e.hush) * Math.PI / 180 * 1.5, L = 88, X = e.x - Math.sin(p) * L, Y = y0 + 16 + Math.cos(p) * L; if (!out) { for (let j = -5; j <= 5; j++) { const w = Math.round(Math.sqrt(30 - j * j)); q.fillStyle = C[dark ? 0 : j < -1 ? 3 : 1]; q.fillRect(Math.round(X - w), Math.round(Y + j), w * 2 + 1, 1); } } }
  if (inn < 1 || out > 0) {          // it comes, and goes, in rows of specks
    const kk = inn < 1 ? inn : 1 - out; for (let y = 0; y < B.H; y += 2) { const r = hash2(y, 3, 82); if (r > kk * 1.15) continue; const lift = out ? Math.round(out * out * 14 * r) : 0; q.drawImage(c, 0, y, B.W, 2, x0 + (out ? Math.round((hash2(y, 4, 83) - 0.5) * 10 * out) : 0), y0 + y - lift, B.W, out > 0.5 && y % 4 ? 1 : 2); }
  } else q.drawImage(c, x0 + jolt, y0);
  // the toll: its lip goes white, and the sound comes off both sides of it in three hard strokes
  const T = dt - 0.13; if (T >= 0 && T < 0.34) {
    const a = B.DEG[k] * Math.PI / 180, lx = e.x - Math.sin(a) * 90, ly = y0 + 16 + Math.cos(a) * 90;
    if (T < 0.05) for (let i = -46; i <= 46; i++) { const X = Math.round(lx + i * Math.cos(a)), Y = Math.round(ly + i * Math.sin(a)); fxPx(q, X, Y, '#ffffff'); fxPx(q, X, Y - 1, '#ffffff'); fxPx(q, X, Y - 2, C[5]); }
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const s = T - j * 0.045; if (s < 0 || s > 0.24) continue; const R = 54 + s * 190, n = 22 - j * 4; for (let i = -n; i <= n; i++) { const an2 = i / 46 * 1.15, X = Math.round(e.x + sd * Math.cos(an2) * R), Y = Math.round(ly - 26 + Math.sin(an2) * R * 0.8); if (s > 0.15 && (i + j) % 2) continue; const w = Math.max(1, Math.round((1 - Math.abs(i) / n) * 3 * (1 - s / 0.26))); q.fillStyle = s < 0.07 ? '#ffffff' : C[4]; q.fillRect(sd > 0 ? X - w : X, Y, w, 1); } }
  }
};
