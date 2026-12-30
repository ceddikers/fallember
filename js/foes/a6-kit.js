'use strict';
// AREA 6: what its enemies share (docs/plan/84-area-6-designs.md, docs/plan/85-area-6-build.md; 2026-12-25). Loads after a5-kit.js, whose brush they're all painted with.
//
//   a6Art(kind, act, POSES, paint, o)    a body on the stage: a5Art with the light of that act on it. The sun's always behind the enemy, on the right
//   a6Pic(t0, life, where, fn)           takes hold of the whole picture for a while. fn(C, s, t): s seconds in, t the fight's clock
//       where: 'back'  only the place, before anybody's drawn on it
//              'all'   the place, everybody on it and every effect. The bars, names and numbers stay where they are
//     and in fn, with C:
//       a6Rows(C, f, o)      it bends sideways, a line at a time: f(y) says how far across
//       a6Cols(C, f, o)      it bends up and down, a strip at a time: f(x) says how far down
//       a6Turn(C, deg, o)    it turns, everything in it with it. It never shows an empty corner
//       a6Flip(C, k, o)      it turns over, top to bottom. k: 0 as it was, 1 upside down
//       a6Slide(C, L, o)     it's cut along a line, and one half goes along it. What's in the gap is yours to paint
//       a6In(C, pts, fn)     fn paints, and only inside that shape
//       a6Tone(C, col, a, how)   a wash over all of it (or, inside a6In, over some of it)
//       a6Night(C, k, lamps, o)  it all goes dark but for round the lamps
//       a6Field(C, id)       another place, where this one was (inside a6In: through a hole in it)
//   All of it's in the stage's own pixels, 640 by 360, as everywhere. The camera has to be out (z 1) for the edges of the picture to be the edges of the screen.
//
// Rules for these: they're for the big moments. It comes back smoothly to how it was. Nobody has to press while they can't see who's being hit.

// ---------------------------------------------------------------- the light. Gold down the enemy's back, cool on its front, and dark between
const A6_LIT = { 1: { sun: '#ffc488', cool: '#7c98e8', dim: 0.2, to: '#0c1236', wash: 0.2 }, 2: { sun: '#ffdcae', cool: '#a48cdc', dim: 0.14, to: '#2a1c48', wash: 0.2 }, 3: { sun: '#fff0a8', cool: '#6c88d8', dim: 0.16, to: '#1c2450', wash: 0.2 } };
let A6_SRC = null, A6_ON = null, A6_NR = null;
// o: anything out of A6_LIT, k how much of it, front: true for when what they're holding is brighter than the sun (then the gold's on the front)
function a6Light(act = 1, o = {}) {
  const { SW, col, id, w, h, nr } = PR, L = Object.assign({}, A6_LIT[act], o), N = SW * h, S = hexRGB(L.sun), C = hexRGB(L.cool), T = hexRGB(L.to), k = o.k == null ? 1 : o.k, fr = !!L.front, v = fr ? -1 : 1; if (k <= 0) return;
  if (!A6_ON || A6_ON.length < N) { A6_ON = new Uint8Array(N); A6_NR = new Uint8Array(N); } const on = A6_ON, near = A6_NR; let top = h, bot = -1;
  for (let y = 0; y < h; y++) {
    let run = 0, any = false; if (!fr) for (let x = 0, i = y * SW; x < w; x++, i++) { const z = col[i] && id[i] !== SMEAR ? 1 : 0; on[i] = z; run = z ? Math.min(99, run + 1) : 0; near[i] = run; if (z) any = true; } else for (let x = w - 1, i = y * SW + w - 1; x >= 0; x--, i--) { const z = col[i] && id[i] !== SMEAR ? 1 : 0; on[i] = z; run = z ? Math.min(99, run + 1) : 0; near[i] = run; if (z) any = true; }
    if (any) { if (y < top) top = y; bot = y; }
  }
  if (bot < 0) return; const H = bot - top || 1, at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? on[y * SW + x] : 0);
  for (let y = top; y <= bot; y++) {
    const deep = (y - top) / H, dm = (L.dim + 0.12 * deep) * k; for (let x = 0, i = y * SW; x < w; x++, i++) {
      if (!on[i] || nr[id[i]]) continue; let r = col[i] & 255, q = (col[i] >> 8) & 255, b = (col[i] >> 16) & 255; const lum = (r * 0.3 + q * 0.59 + b * 0.11) / 255, nx = near[i]; r += (T[0] - r) * dm; q += (T[1] - q) * dm; b += (T[2] - b) * dm;
      let A = null, z = 0; if (nx <= 3 || !at(x, y - 1) || !at(x + v, y) || !at(x + 2 * v, y)) {
        const n = hash2((x + y) / 5 | 0, (y - x) / 7 | 0, 9), f1 = !at(x + v, y); if (nx === 1 && n > 0.1) { A = S; z = 0.72 + 0.24 * lum; } else if ((nx === 2 || (!at(x, y - 1) && !f1)) && n > 0.22) { A = S; z = 0.46 + 0.2 * lum; } else if (nx === 3 && n > 0.5) { A = S; z = 0.24; } else if (f1 && n > 0.24) { A = C; z = 0.34 + 0.18 * lum; } else if (!at(x + 2 * v, y) && n > 0.55) { A = C; z = 0.16; }
        if (A) { z *= k; r += (A[0] - r) * z; q += (A[1] - q) * z; b += (A[2] - b) * z; } }
      if (nx < 12 && L.wash) { z = L.wash * (0.35 + lum) * (1 - nx / 12) * k; r += (S[0] - r) * z; q += (S[1] - q) * z; b += (S[2] - b) * z; }
      col[i] = packRGB(r < 0 ? 0 : r > 255 ? 255 : r | 0, q < 0 ? 0 : q > 255 ? 255 : q | 0, b < 0 ? 0 : b > 255 ? 255 : b | 0);
    } }
}
// a body. act: 1, 2 or 3, whose light it's in. o: everything a5Art takes, and lit: options for a6Light, or a function of the pose giving them (null: leave it off this time)
const a6Art = (kind, act, POSES, paint, o = {}) => a5Art(kind, POSES, (p, st, d) => { paint(p, st, d); const L = typeof o.lit === 'function' ? o.lit(p, st, d) : o.lit; if (L !== null) a6Light(act, L || {}); }, Object.assign({ rim: act === 1 ? '#ffd8b0' : act === 2 ? '#ffe8c8' : '#fff4c8' }, o, { dark: true }));

// ---------------------------------------------------------------- the whole picture
const A6P = { L: [], n: 0, pads: {} };
// a copy of the picture as it is at this moment, one for each effect that asks, so one can work on what another one left
const a6Pad = (C, id = 'a') => { const g = C.g, W = g.canvas.width, H = g.canvas.height; let p = A6P.pads[id]; if (!p || p.width !== W || p.height !== H) { p = A6P.pads[id] = document.createElement('canvas'); p.width = W; p.height = H; p.getContext('2d').imageSmoothingEnabled = false; } const q = p.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(g.canvas, 0, 0); q.globalCompositeOperation = 'source-over'; return p; };
function a6Pic(t0, life, where, fn, o = {}) { const F = View.F; A6P.L = A6P.L.filter(e => e.F === F && F.t < e.t1); const e = { F, t0, t1: t0 + life, where, fn, z: o.z || 0 }; A6P.L.push(e); A6P.L.sort((a, b) => a.z - b.z); return e; }
function a6PicRun(where, g, t) {
  if (!A6P.L.length) return; const F = View.F; for (const e of A6P.L) { if (e.where !== where || e.F !== F || t < e.t0 || t >= e.t1) continue; g.save(); const C = { g, t, s: t - e.t0, F, S: APX, P: LPAD, W: g.canvas.width, H: g.canvas.height }; a6On(C); g.imageSmoothingEnabled = false; try { e.fn(C, t - e.t0, t); } catch (err) { console.error(err); e.t1 = t; } g.restore(); }
  if (A6P.L.some(e => e.F !== F || t >= e.t1)) A6P.L = A6P.L.filter(e => e.F === F && t < e.t1);
}
// counting in the stage's pixels from here
const a6On = C => { const g = C.g; g.setTransform(C.S, 0, 0, C.S, C.P, C.P); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; return g; };
const a6All = (C, col) => { const g = C.g, a = g.globalAlpha; g.fillStyle = col; g.fillRect(-LPAD, -LPAD, AW + 2 * LPAD, AH + 2 * LPAD); g.globalAlpha = a; };
// it bends sideways. f(y): how far to the right that line goes, or { dx, y: whose line to show there }. o.h: how many lines to a strip (2), o.y0, o.y1: only between these. What was at the edge is held there, so there's no gap
function a6Rows(C, f, o = {}) {
  const g = C.g, p = a6Pad(C, 'r'), h = o.h || 2, y0 = o.y0 == null ? -8 : o.y0, y1 = o.y1 == null ? AH + 8 : o.y1; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const W = C.W, k = C.S;
  for (let y = y0; y < y1; y += h) { const r = f(y), dx = Math.round((typeof r === 'object' ? r.dx || 0 : r) * k), sy = typeof r === 'object' && r.y != null ? clamp(r.y, -8, AH + 8 - h) : y, Y = Math.round(y * k + C.P), S = Math.round(sy * k + C.P), n = h * k; if (!dx && S === Y) continue; g.drawImage(p, 0, S, W, n, dx, Y, W, n); if (dx > 0) g.drawImage(p, 0, S, dx, n, 0, Y, dx, n); else if (dx < 0) g.drawImage(p, W + dx, S, -dx, n, W + dx, Y, -dx, n); }
  g.restore();
}
// it bends up and down. f(x): how far down that strip goes (above 0 down). o.w: how many across to a strip (2), o.y0: nothing above this line moves, o.soft: how many lines under that one stretch to make up for it (without it, one line is smeared)
function a6Cols(C, f, o = {}) {
  const g = C.g, p = a6Pad(C, 'c'), w = o.w || 2, k = C.S, H = C.H, T = o.y0 == null ? 0 : Math.round(o.y0 * k + C.P), So = Math.round((o.soft || 0) * k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  for (let x = o.x0 == null ? -8 : o.x0; x < (o.x1 == null ? AW + 8 : o.x1); x += w) { const dy = Math.round(f(x) * k), X = Math.round(x * k + C.P), n = w * k; if (!dy) continue; if (So) { const e = Math.max(k, So + dy); g.drawImage(p, X, T, n, So, X, T, n, e); const r = H - T - Math.max(So, e); g.drawImage(p, X, T + So, n, r, X, T + e, n, r); if (e < So) g.drawImage(p, X, H - 1, n, 1, X, T + e + r, n, H - T - e - r); } else if (dy > 0) { g.drawImage(p, X, T, n, H - T - dy, X, T + dy, n, H - T - dy); g.drawImage(p, X, T, n, 1, X, T, n, dy); } else { g.drawImage(p, X, T - dy, n, H - T + dy, X, T, n, H - T + dy); g.drawImage(p, X, H - 1, n, 1, X, H + dy, n, -dy); } }
  g.restore();
}
// it turns. o: x, y what it turns about (the middle), z how close as well, tight: false lets the corners show (o.col is what's there)
function a6Turn(C, deg, o = {}) {
  const a = deg * D2R, g = C.g, x = o.x == null ? AW / 2 : o.x, y = o.y == null ? AH / 2 : o.y; if (Math.abs(a) < 1e-4 && (o.z || 1) === 1) return; const p = a6Pad(C, 't'), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), W = AW, H = AH, need = o.tight === false ? 1 : Math.max(c + s * H / W, c + s * W / H);
  g.save(); if (o.tight === false) a6All(C, o.col || '#05060e'); g.translate(x, y); g.rotate(a); g.scale(need * (o.z || 1), need * (o.z || 1)); g.translate(-x, -y); g.imageSmoothingEnabled = false; g.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); g.restore();
}
// it turns over, top to bottom, like a card with this place on both sides. o.y: the line it turns about, o.col: what's behind it while it's edge on, o.edge: the color of its edge
function a6Flip(C, k, o = {}) { if (k <= 0) return; const g = C.g, p = a6Pad(C, 'f'), y = o.y == null ? AH / 2 : o.y, z = Math.cos(Math.PI * Math.min(1, k)), m = -C.P / C.S, w = C.W / C.S, h = C.H / C.S; g.save(); a6All(C, o.col || '#05060e'); g.translate(0, y); g.scale(1, Math.abs(z) < 0.012 ? 0.012 * (z < 0 ? -1 : 1) : z); g.translate(0, -y); g.imageSmoothingEnabled = false; g.drawImage(p, m, m, w, h); g.restore(); if (o.edge && Math.abs(z) < 0.98) { g.fillStyle = o.edge; for (const e of [-1, 1]) g.fillRect(-LPAD, Math.round(y + e * (e < 0 ? y - m : h + m - y) * Math.abs(z)), AW + 2 * LPAD, 1); } }
// only inside a shape. pts: [[x, y], ...]
function a6In(C, pts, fn) { const g = C.g; g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); fn(g); g.restore(); }
// cut along a line and slid. L: { x, y, a (degrees), side: 1 what's under the line goes, -1 what's over it }. o: d how far along the line, n how far apart they come, gap(g) paints what's between, lit the color of the cut edge, sd for the tear, rough how torn
function a6Slide(C, L, o = {}) {
  const g = C.g, d = o.d || 0, n = o.n || 0, sd = o.side || L.side || -1, a = (L.a || 0) * D2R, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, ro = o.rough == null ? 0 : o.rough, q = o.sd || 3; if (Math.abs(d) + Math.abs(n) < 0.3) return; const p = a6Pad(C, 's'), M = 900, E = [];
  for (let s = -M; s <= M; s += 4) { const j = ro ? (hash2(Math.round(s / 4), 3, q) - 0.5) * 2 * ro : 0; E.push([L.x + ux * s + nx * j, L.y + uy * s + ny * j]); } const far = E.map(e => e).concat([[L.x + ux * M + nx * sd * M, L.y + uy * M + ny * sd * M], [L.x - ux * M + nx * sd * M, L.y - uy * M + ny * sd * M]]), mx = ux * d + nx * sd * n, my = uy * d + ny * sd * n;
  a6In(C, far, h => { if (o.gap) o.gap(h); else a6All(C, '#04050c'); }); g.save(); g.translate(Math.round(mx * 2) / 2, Math.round(my * 2) / 2); a6In(C, far, h => { h.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); }); if (o.lit) { g.fillStyle = o.lit; for (const e of E) g.fillRect(Math.round(e[0]) - 2, Math.round(e[1] + (sd < 0 ? -1 : 0)), 4, 1); } g.restore(); if (o.lit2) { g.fillStyle = o.lit2; for (const e of E) g.fillRect(Math.round(e[0]) - 2, Math.round(e[1]), 4, 1); }
}
// a wash. how: 'multiply', 'screen', 'color', 'saturation', 'overlay' ... or nothing for paint
const a6Tone = (C, col, a = 1, how) => { const g = C.g; if (a <= 0) return; g.save(); g.globalAlpha = a; if (how) g.globalCompositeOperation = how; a6All(C, col); g.restore(); };
// dark, but for round the lamps: [{ x, y, r, k (how bright, 1) }]. In steps, with their edges broken up, never a soft round glow. o.col: how dark it is
function a6Night(C, k, lamps = [], o = {}) {
  if (k <= 0) return; let D = A6P.dk; if (!D) { D = A6P.dk = document.createElement('canvas'); D.width = AW / 2; D.height = AH / 2; } const q = D.getContext('2d'); if (!A6P.dkI) { A6P.dkI = q.createImageData(D.width, D.height); A6P.dkP = new Uint32Array(A6P.dkI.data.buffer); } const P = A6P.dkP, [r, gg, b] = hexRGB(o.col || '#04060f'), base = r | gg << 8 | b << 16, W = D.width, H = D.height;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { let a = 1; for (const L of lamps) { const dx = (x * 2 - L.x) / L.r, dy = (y * 2 - L.y) / (L.r * (L.ry || 0.8)), d = dx * dx + dy * dy; if (d < 1) a = Math.min(a, 1 - (L.k == null ? 1 : L.k) * (1 - d)); } const v = Math.floor(a * 6 + bayer(x, y) * 0.98) / 6; P[i] = (base | clamp(Math.round(255 * v * k), 0, 255) << 24) >>> 0; }
  q.putImageData(A6P.dkI, 0, 0); C.g.imageSmoothingEnabled = false; C.g.drawImage(D, 0, 0, AW, AH); C.g.globalAlpha = k; C.g.fillStyle = o.col || '#04060f'; C.g.fillRect(-LPAD, -LPAD, AW + 2 * LPAD, LPAD); C.g.fillRect(-LPAD, AH, AW + 2 * LPAD, LPAD); C.g.fillRect(-LPAD, 0, LPAD, AH); C.g.fillRect(AW, 0, LPAD, AH); C.g.globalAlpha = 1;
}
// another place. It has to have been painted beforehand: a6Need(kind, ['fieldid'])
const a6Field = (C, id, dx = 0, dy = 0) => { const D = Stage.cache[id]; if (!D) return false; C.g.imageSmoothingEnabled = false; C.g.drawImage(D.bg, -Stage.M + dx, -Stage.M + dy); return true; };
const A6_NEED = {}, a6Need = (kind, ids) => { A6_NEED[kind] = (A6_NEED[kind] || []).concat(ids); };
if (typeof View !== 'undefined') {
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); A6P.L = []; try { if (F && F.units) for (const u of F.units) for (const id of A6_NEED[u.kind] || []) if (typeof FIELDS !== 'undefined' && FIELDS[id] && !Stage.cache[id]) Stage.warmOne(id); } catch (e) { console.error(e); } return r; }; for (const k in rs0) View.reset[k] = rs0[k];
  const sb0 = View.drawSlowBack; View.drawSlowBack = function (g, t) { a6PicRun('back', g, t); return sb0.apply(this, arguments); }; for (const k in sb0) View.drawSlowBack[k] = sb0[k];
  const im0 = View.drawImpact; View.drawImpact = function (g, t) { a6PicRun('all', g, t); return im0.apply(this, arguments); }; for (const k in im0) View.drawImpact[k] = im0[k];
}

// ---------------------------------------------------------------- paint: the colors of the three places, five to a set, dark to light
const A6_C = {
  sea: ['#050a1c', '#0e1c44', '#28406c', '#6c7c98', '#f8cc98'], deep: ['#030712', '#081230', '#12264e', '#2c5478', '#8cc4d0'], foam: ['#1c2c54', '#4c6890', '#94aec4', '#dce8ec', '#ffffff'], dawn: ['#423c74', '#9c607c', '#d48674', '#f8b670', '#ffe2a4'], green: ['#062028', '#0c4048', '#1c7470', '#5cc0a4', '#d4fce0'],
  sand: ['#4c3a5c', '#8c6474', '#c89c84', '#f0c8a0', '#fff4dc'], wet: ['#2c2448', '#5c5c9c', '#8c78ac', '#d4a4b4', '#fff0e0'], pink: ['#443c7c', '#8c6494', '#dc989a', '#f8c4a8', '#fff0d0'], iron: ['#07060e', '#16121f', '#2c2436', '#5c4858', '#d49c84'], glass: ['#141034', '#3c2c78', '#8c6cd4', '#ccb8fc', '#ffffff'],
  grass: ['#0c1c34', '#1c4054', '#3c7064', '#84a068', '#fcec9c'], gold: ['#7c4c14', '#c48828', '#f4c448', '#ffe890', '#fffce0'], blue: ['#0c1a44', '#1c3a84', '#4474c4', '#94c0ec', '#f0f8ff'],
};
// bits thrown up from a place: sand, water, grass. n of them, T five tones. o: vx, vy, sp how hard, g how heavy, w how wide a place they come from, len: they're streaks that long
function a6Toss(x, y, t0, n, T, o = {}) { const sd = (o.seed || 1) + 9600, L = o.life || 0.9; sfkStand(t0, L, o.y == null ? 5e5 : o.y, (q, s) => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd), l = L * (0.45 + 0.55 * h(1)); if (s > l) continue; const a = (o.a == null ? -90 : o.a) + (h(2) - 0.5) * (o.fan == null ? 120 : o.fan), v = (o.sp || 160) * (0.35 + 0.75 * h(3)), vx = Math.cos(a * D2R) * v + (o.vx || 0), vy = Math.sin(a * D2R) * v + (o.vy || 0), G = o.g == null ? 420 : o.g, X = x + (h(4) - 0.5) * (o.w || 10) + vx * s, Y = y + (h(5) - 0.5) * (o.h || 4) + vy * s + G * s * s / 2; if (o.floor != null && Y > o.floor + 6 * h(6)) continue; const u = s / l, c = T[clamp(Math.floor((o.hot == null ? 4.6 : o.hot) - 3.2 * u - 1.4 * h(7)), 0, 4)]; if (o.len) { const VY = vy + G * s, D = Math.hypot(vx, VY) || 1, m = o.len * (0.4 + h(8)) * (1 - u); for (let j = 0; j < m; j++) fxPx(q, Math.round(X - vx / D * j), Math.round(Y - VY / D * j), j < m * 0.4 ? c : T[1]); } else { q.fillStyle = c; const z = h(8) > 0.72 && u < 0.6 ? 2 : 1; q.fillRect(Math.round(X), Math.round(Y), z, z); } } }); }
// ================================================================ single dots: fn(dot) with dot(x, y, 0xAABBGGRR). Whatever's been put down goes to the picture in one piece, on a sheet that isn't much bigger than it is (a big one takes over a millisecond every time)
const A6_PB = { M: 40, W: AW + 80, H: AH + 80, u: null, pad: {} };
function a6Dots(q, fn) {
  const B = A6_PB, { M, W, H } = B; if (!B.u) { B.d = new ImageData(W, H); B.u = new Uint32Array(B.d.data.buffer); } const u = B.u; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  fn((x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x < 0 || y < 0 || x >= W || y >= H) return; u[y * W + x] = c; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
  if (x1 < 0) return; const w = x1 - x0 + 1, h = y1 - y0 + 1, kw = w <= 64 ? 64 : w <= 160 ? 160 : w <= 400 ? 400 : W, kh = h <= 64 ? 64 : h <= 160 ? 160 : h <= 280 ? 280 : H, key = kw + '.' + kh; let P = B.pad[key];
  if (!P) { const c = document.createElement('canvas'); c.width = kw; c.height = kh; P = B.pad[key] = { c, g: c.getContext('2d', { willReadFrequently: true }) }; }
  P.g.putImageData(B.d, -x0, -y0, x0, y0, w, h); q.drawImage(P.c, 0, 0, w, h, x0 - M, y0 - M, w, h); for (let y = y0; y <= y1; y++) u.fill(0, y * W + x0, y * W + x1 + 1);
}
// ================================================================ THE SMALL PICTURE ON THE MAP
// for whoever can't just be cut out of their own drawing: at(W, H) gives { c, x, y, w, h: which part of which picture, n: how many times over (thin lines), sm: smoothed, up: how much stays free at the bottom, where the name is }
const A6_BUST = {};
function a6Bust(kind, at) {
  if (typeof destBust !== 'function') return; A6_BUST[kind] = at; if (A6_BUST.on) return; A6_BUST.on = {}; const b0 = destBust;
  destBust = function (k, W, H) {
    const f = A6_BUST[k], id = k + ',' + W + ',' + H; if (typeof f !== 'function') return b0.apply(this, arguments); if (A6_BUST.on[id]) return A6_BUST.on[id];
    const o = f(W, H), c = document.createElement('canvas'), up = o.up || 0, s = Math.min((W - 2) / o.w, (H - 2 - up) / o.h), w = Math.round(o.w * s), h = Math.round(o.h * s); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = !!o.sm; if (o.sm) g.imageSmoothingQuality = 'high';
    for (let i = 0; i < (o.n || 1); i++) g.drawImage(o.c, o.x, o.y, o.w, o.h, Math.round((W - w) / 2), Math.max(1, Math.round((H - up - h) / 2)), w, h);
    if (!up) { g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * 0.6, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    return (A6_BUST.on[id] = c);
  };
}
// ================================================================ A BODY OUT OF MUSCLES
// an animal, painted from round shapes that melt into each other: what's under its skin. Whatever's on the skin (stripes, single hairs) is laid along the body, so it stays where it is on it when it moves
//   G      [{ m: [[x0, y0, x1, y1, r0, r1, z, u0, u1, v0, vk], …], z how far in front of the others, k how softly its shapes melt together, tone, hair how many, len how long, fur 1 or -1: which way along the shapes they lie, tuft how far they stick out }, …]
//          u goes along it, from u0 to u1. v goes across it, -1 to 1: for something drawn left to right -1's its back and 1's its belly; for a leg drawn downward -1's the front of it (v0 and vk: v is v0 + vk times that, for a small shape that only covers part of the body)
//   T      its colors, dark to light
//   tint   (u, v, g, x, y): other colors for that dot (dark to light), or null. Its light stays the same
const A6SCN = { n: 0 };
function a6Sculpt(G, T, tint, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const g of G) for (const m of g.m) { const r = Math.max(m[4], m[5]) + 4; x0 = Math.min(x0, m[0] - r, m[2] - r); x1 = Math.max(x1, m[0] + r, m[2] + r); y0 = Math.min(y0, m[1] - r, m[3] - r); y1 = Math.max(y1, m[1] + r, m[3] + r); }
  const [bx, by, cx1, cy1] = prBox(x0, y0, x1, y1), W = cx1 - bx + 3, Q = cy1 - by + 3, N = W * Q, S = A6SCN; if (W < 4 || Q < 4) return; if (S.n < N) { S.n = N; for (const k of ['H', 'U', 'V', 'h', 'q', 'u', 'v']) S[k] = new Float32Array(N); S.I = new Int8Array(N); S.D = new Int8Array(N); S.R = new Array(N); }
  const { H, U, V, h, q, u, v, I, D, R } = S, X0 = bx - 1 + PR.ox + 0.5, Y0 = by - 1 + PR.oy + 0.5; H.fill(-1e9, 0, N); I.fill(-1, 0, N);
  for (let gi = 0; gi < G.length; gi++) {
    const g = G[gi], K = g.k || 5, gz = g.z || 0; let a0 = W, b0 = 0, c0 = Q, d0 = 0; const B = g.m.map(m => { const r = Math.max(m[4], m[5]), a = Math.max(1, Math.floor(Math.min(m[0], m[2]) - r - X0)), b = Math.min(W - 2, Math.ceil(Math.max(m[0], m[2]) + r - X0)), c = Math.max(1, Math.floor(Math.min(m[1], m[3]) - r - Y0)), d = Math.min(Q - 2, Math.ceil(Math.max(m[1], m[3]) + r - Y0)); a0 = Math.min(a0, a); b0 = Math.max(b0, b); c0 = Math.min(c0, c); d0 = Math.max(d0, d); return [a, b, c, d]; });
    if (b0 < a0 || d0 < c0) continue; for (let y = c0; y <= d0; y++) h.fill(-1e9, y * W + a0, y * W + b0 + 1);
    for (let j = 0; j < g.m.length; j++) {
      const m = g.m[j], ax = m[0], ay = m[1], ex = m[2] - ax, ey = m[3] - ay, r0 = m[4], dr = m[5] - r0, z = m[6] || 0, u0 = m[7] || 0, du = (m[8] == null ? 1 : m[8]) - u0, L2 = ex * ex + ey * ey || 1e-6, L = Math.sqrt(L2), vo = m[9] || 0, vk = m[10] == null ? 1 : m[10], [a, b, c, d] = B[j];
      const rm = Math.max(m[4], m[5]) + 0.01; for (let y = c; y <= d; y++) {          // (only along the stretch of the row it can reach)
        const py = y + Y0 - ay; let s0 = 0, s1 = 1; if (ey > 0.001 || ey < -0.001) { const p = (py - rm) / ey, s = (py + rm) / ey; s0 = Math.max(0, Math.min(p, s)); s1 = Math.min(1, Math.max(p, s)); if (s0 > s1) continue; }
        const e0 = ax + ex * s0, e1 = ax + ex * s1, xc = Math.max(a, Math.floor(Math.min(e0, e1) - rm - X0)), xd = Math.min(b, Math.ceil(Math.max(e0, e1) + rm - X0)); for (let x = xc, i = y * W + xc; x <= xd; x++, i++) {
        const px = x + X0 - ax, tt = (px * ex + py * ey) / L2, t = tt < 0 ? 0 : tt > 1 ? 1 : tt, r = r0 + dr * t, dx = px - ex * t, dy = py - ey * t, dd = dx * dx + dy * dy; if (dd >= r * r) continue; const f = Math.sqrt(r * r - dd) * 0.85 + z, e = h[i];
        if (e < -1e8) { h[i] = f; q[i] = f; u[i] = u0 + du * tt; v[i] = vo + vk * (ex * py - ey * px) / (L * r); } else { const k = K - Math.abs(e - f); h[i] = (e > f ? e : f) + (k > 0 ? k * k / (4 * K) : 0); if (f > q[i]) { q[i] = f; u[i] = u0 + du * tt; v[i] = vo + vk * (ex * py - ey * px) / (L * r); } }
      } }
    }
    for (let y = c0; y <= d0; y++) for (let x = a0, i = y * W + a0; x <= b0; x++, i++) if (h[i] > -1e8 && h[i] + gz > H[i]) { H[i] = h[i] + gz; I[i] = gi; U[i] = u[i]; V[i] = v[i]; }
  }
  prPart(); const n0 = o.amb == null ? 0.42 : o.amb, SW = PR.SW, col = PR.col, pid = PR.id, cur = PR.cur;
  for (let y = 1; y < Q - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) {
    const id = I[i]; if (id < 0) { D[i] = -1; continue; } const c = H[i], l = I[i - 1] >= 0 && Math.abs(H[i - 1] - c) < 5, r = I[i + 1] >= 0 && Math.abs(H[i + 1] - c) < 5, a = I[i - W] >= 0 && Math.abs(H[i - W] - c) < 5, b = I[i + W] >= 0 && Math.abs(H[i + W] - c) < 5, g = G[id];
    const gx = l && r ? (H[i + 1] - H[i - 1]) / 2 : l ? Math.min(c - H[i - 1], 0) - (I[i + 1] < 0 ? 0.8 : 0) : r ? Math.max(H[i + 1] - c, 0) + (I[i - 1] < 0 ? 0.8 : 0) : 0, gy = a && b ? (H[i + W] - H[i - W]) / 2 : a ? Math.min(c - H[i - W], 0) - 0.8 : b ? Math.max(H[i + W] - c, 0) + 0.8 : 0, n = 1 / Math.sqrt(gx * gx + gy * gy + 1);
    let t = n0 + 0.36 * (-gx * 0.26 + gy * 0.7) * n + 0.12 * n + (g.tone || 0) + 0.05 * (hash2(U[i] * 40 | 0, V[i] * 9 | 0, 31 + id) - 0.5);
    if ((I[i - 1] !== id && I[i - 1] >= 0 && H[i - 1] > c + 2.2) || (I[i + 1] !== id && I[i + 1] >= 0 && H[i + 1] > c + 2.2) || (I[i - W] !== id && I[i - W] >= 0 && H[i - W] > c + 2.2) || (I[i + W] !== id && I[i + W] >= 0 && H[i + W] > c + 2.2)) t -= 0.2;          // (a soft dark line where one goes behind another)
    const C = (tint && tint(U[i], V[i], id, x + X0, y + Y0)) || g.T || T, m = C.length, k = t * m, w = k < 0 ? 0 : k >= m ? m - 1 : k | 0, p = (y + by - 1) * SW + x + bx - 1; D[i] = w; R[i] = C; col[p] = C[w]; pid[p] = cur;
  }
  // single hairs: one tone off the coat, lying the way it lies. At the edge of the body some of them stick out a little
  for (let gi = 0; gi < G.length; gi++) { const g = G[gi]; if (!g.hair) continue; const M = g.m, L = M.map(m => Math.hypot(m[2] - m[0], m[3] - m[1]) + 0.6 * (m[4] + m[5]) / 2), all = L.reduce((a, b) => a + b, 0), fu = g.fur || 1;
    for (let j = 0; j < g.hair; j++) {
      const s = 71 + gi * 13, z = hash2(j, 1, s) * all; let c = 0, w = z; while (c < M.length - 1 && w > L[c]) { w -= L[c]; c++; } const m = M[c], t = w / L[c] * 1.16 - 0.08, vv = hash2(j, 2, s) * 2 - 1, ex = m[2] - m[0], ey = m[3] - m[1], l = Math.hypot(ex, ey) || 1, r = (m[4] + (m[5] - m[4]) * clamp(t, 0, 1)) * vv * 0.97, a = Math.atan2(ey, ex) + (fu < 0 ? Math.PI : 0) + (hash2(j, 3, s) - 0.5) * 0.5 - 0.34 * vv * fu * (g.fan == null ? 1 : g.fan), ca = Math.cos(a), sa = Math.sin(a), n = (g.len || 5) * (0.6 + 0.8 * hash2(j, 4, s)), up = hash2(j, 5, s) > 0.5 ? 1 : -1;
      const X = m[0] + ex * t - ey / l * r - X0, Y = m[1] + ey * t + ex / l * r - Y0; let i0 = Math.round(Y) * W + Math.round(X), out = 0; if (X < 1 || Y < 1 || X >= W - 1 || Y >= Q - 1 || I[i0] !== gi || D[i0] < 0) continue; const C = R[i0], d0 = D[i0];
      for (let k = 0; k < n; k++) { const x = Math.round(X + ca * k), y = Math.round(Y + sa * k); if (x < 1 || y < 1 || x >= W - 1 || y >= Q - 1) break; const i = y * W + x, p = (y + by - 1) * PR.SW + x + bx - 1; if (I[i] < 0) { if (++out > (g.tuft == null ? 2 : g.tuft) || y + Y0 > (o.floor == null ? 1e9 : o.floor)) break; if (PR.col[p] && PR.id[p] !== PR.cur) break; PR.col[p] = C[clamp(d0 + (up > 0 ? 1 : 0), 0, C.length - 1)]; PR.id[p] = PR.cur; continue; } if (I[i] !== gi || R[i] !== C || Math.abs(H[i] - H[i0]) > 9) break; PR.col[p] = C[clamp(D[i] + up, 0, C.length - 1)]; }
    } }
}
// ================================================================ A CAMERA OF THEIR OWN, ON THE WAY IN AND ON THE WAY OUT
// (whoever has one of those has the camera from the start: the opening's own sweep on top of it goes past the edge of the painting)
// (js/main.js and js/breath.js load after this one in the game itself, and before it on the filming page)
const a6Late = fn => { if (typeof document === 'undefined') return; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); };
a6Late(() => { if (typeof introCam !== 'function') return; const i0 = introCam; introCam = function (F, t) { return F && F.units && typeof ARRIVE !== 'undefined' && F.units.some(u => u.side === 'enemy' && ARRIVE[u.kind] && ARRIVE[u.kind].shot) ? null : i0.apply(this, arguments); }; });
// ARRIVE[kind].shot, FALL[kind].shot: [[seconds, [zoom, x, y], or null: the ordinary one], …]. Before the first of them it's the first of them, after the last it's the ordinary one
const a6Keys = (K, s, c) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; const A = K[i], B = K[Math.min(K.length - 1, i + 1)], k = B === A ? 1 : smooth(clamp((s - A[0]) / (B[0] - A[0]), 0, 1)), f = q => q || [c.z, c.x, c.y], p = f(A[1]), q = f(B[1]); if (!A[1] && !B[1]) return null; const z = lerp(p[0], q[0], k), hw = AW / 2 / z, hh = AH / 2 / z, m = LPAD / APX; return { z, x: clamp(lerp(p[1], q[1], k), hw - m, AW - hw + m), y: clamp(lerp(p[2], q[2], k), hh - m, AH - hh + m) }; };
if (typeof View !== 'undefined' && View.camera) {
  const c0 = View.camera; View.camera = function (t) {
    const c = c0.apply(this, arguments), F = this.F; if (!F || !c || !this.vis || Settings.motion === 'reduced') return c;
    for (const v of this.vis) { if (!v || v.u.side !== 'enemy') continue; const A = ARRIVE[v.u.kind], G = FALL[v.u.kind], down = v.u.down && v.fallT != null && t >= v.fallT; if (down) { if (G && G.shot) return a6Keys(G.shot, t - v.fallT, c) || c; continue; } const s = A && A.shot && F.arrive && F.arrive[v.u.id] != null ? t - F.arrive[v.u.id] : 1e9; if (s < 1e8 && s < A.shot[A.shot.length - 1][0]) return a6Keys(A.shot, s, c) || c; }
    return c;
  };
}
