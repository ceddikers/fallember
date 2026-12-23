'use strict';
// THE SHORT WAY UP, the places (docs/plan/72-the-far-secret-bosses.md, 2.6). Five of the game's own fields and, over them all, the one the fight is in, each on
// a shelf of rock of its own, one above another. You fall past all of them, and then they go by underneath you, and at the end of each you're thrown up past the
// edge of the next. (The far part goes slowly, the floor quicker the nearer it is.) The one you're fighting in never moves sideways: it's the real one.
//
// CluRoad.at(t): what climber2-ult.js says is going on: null, or { Y how far up (0 the first road, 5 x CU.D here), X how far along, xm where you are half way
// through each, fall you're on the way down, hole how far open the ground is here, 0 to 1 }

const CluRoad = (function () {
  const IDS = ['cliff', 'steppe', 'ridge', 'laststair', 'tornedge'], N = IDS.length, D = CU.D, M = 8, W0 = AW + 16, FT = FLOOR_TOP, SKY = 200, LIP = [346, 346, 346, 346, 334, 366], HO = { x: 312, y: 290, rx: 206, ry: 60 };
  const ROCK = [['#120c18', '#2a1c2c', '#4a3240', '#705058', '#a07c78'], ['#0c0406', '#220c0c', '#40180f', '#6c2c18', '#b0582c'], ['#04060c', '#0e141e', '#1c2634', '#32404f', '#587088'], ['#100c20', '#241c3c', '#443764', '#6c5c94', '#a898c8'], ['#140a1e', '#2e1a38', '#543454', '#80566c', '#b88c88']], TOP = ['#8a6068', '#8c4428', '#48566c', '#b0a0d0', '#7c9c50'];
  const P = [], cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, mod = (n, m) => ((n % m) + m) % m;
  // how fast the ground goes by at this height on the screen, next to where the fighters are (nobody4-place.js, the same)
  const sp = y => (0.45 + (y - FT) / (AH - FT)) / (0.45 + (290 - FT) / (AH - FT)), FAR = sp(FT);

  // ---------------------------------------------------------------- the rock a place stands on, seen from the front: ragged, longer at the back, roots out of it
  function rock(w, h, R, top, seed, grass) {
    const c = cv(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), Q = new Uint32Array(I.data.buffer), C = R.map(PK), T = PK(top), H = (a, b, k) => hash2(a, b, seed * 13 + k), put = (x, y, v) => { x = mod(x, w); if (y >= 0 && y < h) Q[y * w + x] = v; };
    for (let l = 0; l < 3; l++) {
      const wide = [64, 46, 34][l], len = [0.5, 0.34, 0.16][l] * h, more = [0.44, 0.34, 0.26][l] * h, n = Math.round(w / wide);
      for (let i = 0; i < n; i++) {
        const x0 = Math.round(w * (i + 0.5 * (l % 2)) / n), W = Math.round(w / n * (1.1 + 0.4 * H(i, l, 1))), L = len + more * H(i, l, 2), tip = 0.3 + 0.4 * H(i, l, 11);
        for (let x = 0; x < W; x++) {
          const u = x / W, q = u - 0.5, z = u < tip ? u / tip : (1 - u) / (1 - tip), b = L * (0.16 + 0.84 * Math.floor(z * 4.999 + 0.6 * H(x0 + x >> 3, l, 12)) / 5 * 0.55 + 0.84 * 0.45 * z) + 6 * (H(x0 + x >> 2, l, 3) - 0.5), fold = tip + 0.12 * (H(i, l, 4) - 0.5), cut = u < fold;
          for (let y = 0; y < b; y++) { const k = y / L, yy = y + (cut ? x * 0.45 : (W - x) * 0.3), rw = Math.floor(yy / (9 + 6 * H(i, l, 5))), cl = Math.floor(x / (7 + 5 * H(i, rw, 13))), st = H(i * 7 + cl, rw, 6), ed = yy % (9 + 6 * H(i, l, 5)) < 1.1 ? -1.1 : (yy - 1.2) % (9 + 6 * H(i, l, 5)) < 1.1 ? 0.7 : 0, v = [1, 1.8, 2.6][l] + (cut ? 0.8 : -0.7) + (st - 0.5) * 1.5 + ed - k * 0.7 + (bayer(x0 + x, y) - 0.5) * 0.8 - (x < 1 ? 1 : 0); put(x0 + x, y, C[y > b - 1.6 ? 0 : clamp(Math.round(v), 0, 4)]); }
        }
      }
    }
    for (let i = 0; i < w / 17; i++) { let x = H(i, 1, 7) * w; const L = h * (0.25 + 0.5 * H(i, 2, 7)), y0 = h * 0.1 + h * 0.22 * H(i, 3, 7); for (let j = 0; j < L; j++) { x += (H(i, j >> 2, 8) - 0.5) * 1.1; put(Math.round(x), Math.round(y0 + j), C[j < L * 0.5 ? 2 : 1]); } }
    for (let x = 0; x < w; x++) { const d = 2 + Math.floor(3 * H(x >> 1, 0, 9)) + (grass && H(x, 0, 10) < 0.4 ? Math.floor(7 * H(x, 1, 10)) : 0); for (let y = 0; y < d; y++) put(x, y, y < d - 1 ? T : C[3]); put(x, d, C[H(x >> 2, 4, 9) < 0.4 ? 0 : 1]); }
    g.putImageData(I, 0, 0); return c;
  }
  const hx = v => '#' + v.map(n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('');
  // the look of a bit of a picture, on average
  function mean(c, x, y, w, h) { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, w, h).data, o = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 28) { if (d[i + 3] < 200) continue; for (let j = 0; j < 3; j++) o[j] += d[i + j]; n++; } return o.map(v => v / Math.max(1, n)); }

  // one place, ready to go by: itself with its reflection on both sides, for ever
  function make(k) {
    if (P[k]) return P[k]; const id = IDS[k]; if (!Stage.cache[id]) Stage.warmOne(id); const b = Stage.cache[id].bg, fh = FT + M, lip = LIP[k], far = cv(W0 * 2, SKY + fh), g = far.getContext('2d');
    const flip = (q, x, sx, sw, y, sy, h, m) => { q.save(); if (m) { q.translate(x + sw, 0); q.scale(-1, 1); q.drawImage(b, sx, sy, sw, h, 0, y, sw, h); } else q.drawImage(b, sx, sy, sw, h, x, y, sw, h); q.restore(); };
    for (const up of [0, 1]) { g.save(); if (up) { g.translate(0, SKY); g.scale(1, -1); } else g.translate(0, SKY); flip(g, W0 / 2, 0, W0, 0, 0, up ? SKY : fh, 0); flip(g, 0, 0, W0 / 2, 0, 0, up ? SKY : fh, 1); flip(g, W0 * 1.5, W0 / 2, W0 / 2, 0, 0, up ? SKY : fh, 1); g.restore(); }
    const x0 = k === 4 ? 122 : 0, w = k === 4 ? 416 : W0, h = lip - FT + 2, floor = cv(w * 2 + W0 + 2, h), q = floor.getContext('2d'), have = k === 4 ? 336 - fh : h; for (let i = 0; i * w < floor.width; i++) { flip(q, i * w, x0, w, 0, fh, Math.min(h, have), i % 2); if (have < h) flip(q, i * w, x0, w, have, fh + have - (h - have) - 2, h - have, i % 2); }
    const s0 = rock(840, 124, ROCK[k], TOP[k], k + 3, k === 4 || k === 1), slab = cv(840 + W0, 124), z = slab.getContext('2d'); z.drawImage(s0, 0, 0); z.drawImage(s0, 840, 0);
    return (P[k] = { k, far, floor, w2: w * 2, base: x0 ? mod(-x0, w * 2) : 0, h, lip, slab, sky: mean(b, 150, 10, 340, 90), amb: FIELDS[id].amb, R: ROCK[k] });
  }
  // the one the fight is in
  let H0 = null; function home() { const b = Stage.bg; if (H0 && H0.b === b) return H0; const m = mean(b, 180, 330, 300, 36), t = (n, a, u) => hx([m[0] * n + a, m[1] * n + a * 0.8, m[2] * n + u]), R = [t(0.16, 0, 8), t(0.32, 2, 12), t(0.55, 4, 12), t(0.85, 4, 8), t(1.25, 8, 6)]; return (H0 = { b, k: N, lip: LIP[N], slab: rock(W0, 124, R, hx(m), 9, 0), amb: Light.amb, R }); }

  // ---------------------------------------------------------------- the hole: a rough edge, the rock you can see through it, and whatever is underneath
  const rim = i => 1 + 0.07 * (hash2(Math.floor(i / 5), 3, 41) - 0.5) + 0.03 * (hash2(i, 4, 41) - 0.5), edgeOf = (x, o) => { const q = (x - HO.x) / (HO.rx * o); return Math.abs(q) >= 1 ? 0 : Math.sqrt(1 - q * q) * HO.ry * o; };
  function hole(g, p, o, oy, t, glow) {
    if (o <= 0.02 || !p.k) return; const R = p.R, rx = HO.rx * o, x0 = Math.round(HO.x - rx), x1 = Math.round(HO.x + rx), ry = HO.ry * o + 4;
    g.save(); g.beginPath(); for (let x = x0; x <= x1; x += 4) g.lineTo(x, HO.y + oy - edgeOf(x, o) * rim(x)); for (let x = x1; x >= x0; x -= 4) g.lineTo(x, HO.y + oy + edgeOf(x, o) * rim(x + 700)); g.closePath(); g.clip(); g.drawImage(make(p.k - 1).far, W0 / 2, SKY - 40, W0, 150, -M, HO.y + oy - HO.ry - 8, W0, 150);
    const sh = g.createLinearGradient(0, HO.y + oy - ry, 0, HO.y + oy + ry); sh.addColorStop(0, 'rgba(6,3,14,0.8)'); sh.addColorStop(0.45, 'rgba(6,3,14,0.42)'); sh.addColorStop(1, 'rgba(6,3,14,0)'); g.fillStyle = sh; g.fillRect(x0, HO.y + oy - ry, rx * 2, ry * 2); g.restore();
    for (let x = x0; x <= x1; x += 2) {
      const e = edgeOf(x + 1, o), a = Math.round(HO.y - e * rim(x)), b = Math.round(HO.y + e * rim(x + 700)), h = b - a, wall = Math.min(h, Math.round(26 + 12 * hash2(x >> 3, 1, 5) + 5 * hash2(x, 2, 5))), l = hash2(x >> 3, 8, 6); if (h < 1) continue;
      g.fillStyle = R[l < 0.4 ? 2 : l < 0.75 ? 1 : 3]; g.fillRect(x, a + oy, 2, Math.round(wall * 0.45)); g.fillStyle = R[l < 0.5 ? 1 : 0]; g.fillRect(x, a + oy + Math.round(wall * 0.45), 2, wall - Math.round(wall * 0.45)); g.fillStyle = R[4]; g.fillRect(x, a + oy - 1, 2, 2);
      if (glow > 0) { const f = hash2(x, Math.floor(t * 14), 7); g.globalAlpha = glow; g.fillStyle = f < 0.3 ? '#eaffd0' : f < 0.7 ? '#a4e87c' : '#5cc04c'; g.fillRect(x, a + oy - 1 - Math.round(3 * f), 2, 2 + Math.round(3 * f)); g.fillRect(x, b + oy - 1, 2, 2); g.globalAlpha = 1; }
    }
  }
  // the ground in front of the hole, and the rock below it: over anybody who's gone down past it. (Drawn after the light, so it's darkened here)
  function front(g, p, o, oy) {
    if (o <= 0.02) return; const c = front.c || (front.c = cv(W0, 320)), q = c.getContext('2d'), n = p.k === N, y0 = HO.y - 4; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W0, 320); q.setTransform(1, 0, 0, 1, M, -y0); q.save(); q.beginPath(); q.moveTo(-M, HO.y);
    for (let x = Math.round(HO.x - HO.rx * o); x <= HO.x + HO.rx * o; x += 4) q.lineTo(x, HO.y + edgeOf(x, o) * rim(x + 700)); q.lineTo(AW + M, HO.y); q.lineTo(AW + M, p.lip + 2); q.lineTo(-M, p.lip + 2); q.closePath(); q.clip();
    if (n) q.drawImage(Stage.bg, -M, -M); else q.drawImage(p.floor, p.base, 0, W0, p.h, -M, FT, W0, p.h); q.restore(); q.drawImage(p.slab, 0, 0, W0, 124, -M, p.lip, W0, 124);
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(6,4,14,' + (1 - Math.min(0.95, (p.amb[0] + p.amb[1] + p.amb[2]) / 3 + 0.16)).toFixed(2) + ')'; q.fillRect(-M, y0, W0, 320); g.imageSmoothingEnabled = false; g.drawImage(c, -M, y0 + oy);
  }

  // ---------------------------------------------------------------- all of it, as it is now
  const stage0 = Stage.draw, front0 = Stage.drawFront;
  const oyOf = (k, W) => Math.round(W.Y - k * D);
  function place(g, k, W, t) {
    const oy = oyOf(k, W); if (oy < -FT - 130 - 146 || oy > AH + SKY) return; g.imageSmoothingEnabled = false;
    if (k === N) {
      const p = home(); g.save(); g.translate(0, oy); const ch = Lens.chunky; if (oy) Lens.chunky = function (fn, op, al) { return ch.call(Lens, q => { q.save(); q.translate(0, oy); fn(q); q.restore(); }, op, al); }; try { stage0.call(Stage, g); } finally { Lens.chunky = ch; } g.restore();
      g.imageSmoothingEnabled = false; hole(g, p, W.hole, oy, t, W.hole > 0.02 && W.fall ? 1 : 0); if (oy) g.drawImage(p.slab, -M, p.lip + oy); return;
    }
    const p = make(k), X = W.fall && k ? 0 : W.X - W.xm[k]; g.drawImage(p.far, clamp(Math.round(W0 / 2 + X * FAR), 0, W0), 0, W0, SKY + FT + M, -M, oy - M - SKY, W0, SKY + FT + M);
    for (let y = 0; y < p.h; y += 2) g.drawImage(p.floor, mod(Math.round(p.base + X * sp(FT + y)), p.w2), y, W0, 2, -M, FT + y + oy, W0, 2);
    if (W.fall && k) hole(g, p, 1, oy, t, 0); g.drawImage(p.slab, mod(Math.round(X * sp(p.lip)), 840), 0, W0, 124, -M, p.lip + oy, W0, 124);
  }
  let held = null; const back = () => { if (!held) return; Stage.lanterns = held.la; Stage.sun = held.sun; Light.amb = held.amb; Light.extra = held.ex; Light.sunCol = held.sc; held = null; };
  // the light: their own colours, one into the next as you go up
  function light(W) {
    held = { la: Stage.lanterns, sun: Stage.sun, amb: Light.amb, ex: Light.extra, sc: Light.sunCol }; const oy = oyOf(N, W), k = clamp(W.Y / D, 0, N), i = Math.min(N - 1, Math.floor(k)), f = smooth(k - i), am = j => (j === N ? held.amb : make(j).amb), A = am(i), B = am(i + 1), near = Math.abs(oy) < AH;
    Light.amb = A.map((v, j) => lerp(v, B[j], f)); Stage.lanterns = near ? held.la.map(l => Object.assign({}, l, { y: l.y + oy })) : [];
    // (their own lamps too, going by with them)
    for (const j of [i, i + 1]) if (j < N) { const y = oyOf(j, W), X = (W.fall && j ? 0 : W.X - W.xm[j]) * FAR; if (Math.abs(y) < AH) for (const l of FIELDS[IDS[j]].lanterns || []) for (const x of [l.x, AW * 2 + 2 * M - l.x, -2 * M - l.x]) if (x - X > -60 && x - X < AW + 60) Stage.lanterns.push({ x: x - X, y: l.y + y }); }
    Stage.sun = { x: held.sun ? held.sun.x : 320, y: (held.sun ? held.sun.y : 60) + (near ? oy : -900) }; if (held.ex) Light.extra = near ? held.ex.map(l => Object.assign({}, l, { y: l.y + oy })) : null;
  }
  Stage.draw = function (g) {
    back(); const W = R.at && R.at(R.t); R.now = W || null; if (!W) return stage0.apply(this, arguments); R.ready(true);
    g.fillStyle = '#08060e'; g.fillRect(-M, -M, W0, AH + 16); for (let k = 0; k <= N; k++) place(g, k, W, R.t); light(W);
  };
  Stage.drawFront = function (g) {
    const W = R.now; if (!W) return front0.apply(this, arguments); const oy = oyOf(N, W); if (Math.abs(oy) < AH && !W.fall) { g.save(); g.translate(0, oy); g.globalAlpha = clamp(1 - Math.abs(oy) / 160, 0, 1); g.imageSmoothingEnabled = false; if (Stage.front) g.drawImage(this.frontCut(), -M, -M); g.restore(); }
    if (W.fall) for (let k = 1; k <= N; k++) { const y = oyOf(k, W); if (y > -300 && y < AH - 200) front(g, k === N ? home() : make(k), k === N ? W.hole : 1, y); }
  };
  { const u0 = Stage.use; Stage.use = function (id) { if (held && this.field !== id) back(); return u0.apply(this, arguments); }; const v0 = View.update; View.update = function (t) { R.t = t; return v0.apply(this, arguments); }; }
  // one that hasn't been painted yet, if any: each takes a moment (js/fieldwork.js has usually done them long before this)
  const ready = (all, only) => { for (let k = 0; k < N; k++) if (!P[k] && (!only || Stage.cache[IDS[k]])) { make(k); if (!all) return true; } if (!all && !(H0 && H0.b === Stage.bg)) { home(); return true; } return false; };
  const R = { IDS, at: null, t: 0, now: null, ready, home, sp, FAR, HO, edgeOf, drop() { P.length = 0; H0 = null; }, oyOf, back }; return R;
})();
