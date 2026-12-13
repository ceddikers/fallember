'use strict';
// THE CAIRN'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: cairn-moves.js; body: cairn.js).
//
// What's its own: a stone skipping over the wet ground, a crown of water thrown up at each touch; a long dark smear behind any stone
// in flight with a blue edge to it; cracks that run out through the ground with light in them; chips of slate that bounce; stones that
// really come off it and lie there; and the clack of one stone on another, lower the taller it gets.

const CNF_DUST = ['#7c879a', '#4c5668', '#2a303e'], CNF_CSS = new Map(), cnfCss = c => { let s = CNF_CSS.get(c); if (!s) CNF_CSS.set(c, s = `rgb(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255})`); return s; };
const cnrAt = (v, q) => ({ x: v.x + View.dirOf(v.u) * q.x, y: v.y + (v.lift || 0) + q.y }), cnrOf = (v, k) => { const P = v.cnG && v.cnG.P, q = P && (k === 'last' ? P[P.length - 1] : P.find(e => e.k === k)); return q ? cnrAt(v, q) : { x: v.x, y: v.y - 40 }; };
const cnfPut = q => (x, y, c, w) => { q.fillStyle = cnfCss(c); if (w) { q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } else q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a stone as a picture, for the ones that have come loose
function cnrPic(k) { const o = CNR_S[k], B = cnrBake(k); if (B.cv) return B; const cv = document.createElement('canvas'); cv.width = B.W; cv.height = B.H; const g = cv.getContext('2d'), I = g.createImageData(B.W, B.H), d = new Uint32Array(I.data.buffer); for (let i = 0; i < d.length; i++) d[i] = B.c[i] ? CNR_T[B.c[i] - 1] : 0; g.putImageData(I, 0, 0); B.cv = cv; return B; }
const cnrPicDraw = (q, k, x, y, a, al = 1) => { const B = cnrPic(k); q.save(); q.globalAlpha = al; q.translate(Math.round(x), Math.round(y)); q.rotate(Math.round(a / 3) * 3 * D2R); q.imageSmoothingEnabled = false; q.drawImage(B.cv, -(B.W >> 1), -(B.H >> 1)); q.restore(); };

// ---------------------------------------------------------------- the pieces
FX_KINDS.cnrDust = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + (e.dx || 0) * k, e.y + (e.dy || 0) * k, e.r * (0.55 + 0.75 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.98, CNF_DUST, e.seed, dt); };
const cnrDusts = (x, y, T, n, r, o = {}) => { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, 5 + (Math.round(x) & 31)), w = n > 1 ? i / (n - 1) * 2 - 1 : 0; Fx.kind('cnrDust', { x: x + w * r * 0.5, y: y - r * 0.25 * H(1), dx: w * r * (o.wide || 1.6), dy: (o.dy == null ? -r * 0.5 : o.dy) * (0.5 + H(2)), r: r * (0.4 + 0.25 * H(3)), t0: T + 0.03 * H(4), life: (o.life || 0.7) * (0.8 + 0.4 * H(5)), seed: i + 3, floor: true }); } };
// chips of slate: flat splinters that turn over, fall, and bounce once. fy: the ground under them
FX_KINDS.cnrChips = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 4), a = (e.an + (H(1) - 0.5) * (e.sp || 150)) * D2R, v = e.v * (0.4 + 0.8 * H(2)), x = e.x + Math.cos(a) * v * dt, y0 = Math.sin(a) * v, g = 620, y = e.y + y0 * dt + g * dt * dt / 2, fl = e.fy + 4 * (H(3) - 0.5), T = (-y0 + Math.sqrt(Math.max(0, y0 * y0 + 2 * g * (fl - e.y)))) / g, l = dt - T;
    let Y = y; if (l > 0) { const b = 0.16 + 0.1 * H(6); Y = fl - (l < b ? 4 * (5 + 6 * H(7)) * (l / b) * (1 - l / b) : 0); } const al = 1 - smooth(clamp(u * 2.4 - 1.4, 0, 1)); if (al < 0.05) continue;
    const s = (2 + 4 * H(4)) * (e.k || 1), r = (l > 0.26 ? 0.2 : 1) * Math.cos(dt * (9 + 12 * H(5)) + i), X = x + (l > 0 ? 0 : 0), w = Math.max(1, Math.round(s)), h = Math.max(1, Math.round(s * 0.5 * Math.abs(r) + 0.6)); q.globalAlpha = al; q.fillStyle = r > 0.2 ? '#667487' : '#2b3340'; q.fillRect(Math.round(X - w / 2), Math.round(Y - h), w, h); q.fillStyle = r > 0.2 ? '#c8d8e6' : '#07080d'; q.fillRect(Math.round(X - w / 2), Math.round(r > 0.2 ? Y - h : Y - 1), Math.max(1, w - 1), 1);
  } q.globalAlpha = 1;
};
// one skip over the wet ground: a flat ring going out, and a crown of drops, higher on the far side
FX_KINDS.cnrSkip = (q, e, u, dt) => {
  const k = easeOut(u), R = e.r * (0.35 + 0.9 * k), w = 2.4 * (1 - u); for (let a = 0; a < 360; a += 3) { const A = a * D2R, n = hash2(a, 1, e.seed); if (n < u * 1.1 - 0.1) continue; const x = e.x + Math.cos(A) * R, y = e.y + Math.sin(A) * R * 0.28; q.fillStyle = Math.sin(A) < 0 ? '#7fa6d8' : n > 0.6 ? '#e2f0fa' : '#a3c4e6'; q.fillRect(Math.round(x), Math.round(y), 2, Math.max(1, Math.round(w * (0.5 + 0.5 * n)))); }
  for (let i = 0; i < 15; i++) { const H = j => hash2(i, j, e.seed + 9), a = (i / 15) * TAU, v = 62 + 80 * H(1), x = e.x + Math.cos(a) * (R * 0.5 + 34 * dt) + e.d * 36 * dt * H(4), y = e.y + Math.sin(a) * 4 - v * dt + 330 * dt * dt; if (y > e.y + 4) continue; const s = H(2) > 0.6 ? 2 : 1; q.fillStyle = H(3) > 0.5 ? '#e2f0fa' : '#86b4ea'; q.fillRect(Math.round(x), Math.round(y), s, s + (dt < 0.14 ? 2 : 0)); }
};
// the air behind a stone in flight: a dark smear as deep as the stone is, torn at the old end, with light along its top edge. Every
// stone that's off on its own has one while this lasts
FX_KINDS.cnrWake = (q, e, u, dt, t) => {
  const v = e.v, H = e.H || (e.H = {}), K = 0.16; if (t <= e.s1 && v.cnG) for (const s of v.cnG.P) if (s.free || s.out > 0.1) { const p = cnrAt(v, s), L = H[s.k] || (H[s.k] = []), l = L[L.length - 1]; if (!l || t > l.t) L.push({ t, x: p.x, y: p.y }); }
  const N = hmlTile()[1]; for (const k in H) { const L = H[k], h = CNR_S[k].h; while (L.length && t - L[0].t > K) L.shift(); for (let i = 1; i < L.length; i++) {
    const a = L[i - 1], b = L[i], d = Math.hypot(b.x - a.x, b.y - a.y), sp = d / Math.max(0.001, b.t - a.t), p = clamp((sp - 190) / 300, 0, 1); if (p <= 0 || d > 90) continue; const n = Math.max(1, Math.ceil(d / 1.3)), nx = -(b.y - a.y) / (d || 1), ny = (b.x - a.x) / (d || 1), s = ny < 0 ? 1 : -1;
    for (let j = 0; j < n; j++) { const z = j / n, age = (t - lerp(a.t, b.t, z)) / K, w = h * 1.05 * p * Math.pow(Math.max(0, 1 - age), 0.6), x = lerp(a.x, b.x, z), y = lerp(a.y, b.y, z); for (let m = -w; m <= w; m++) { const g = N[((Math.round(m * 6) + 960) % 96) * 96 + ((Math.round(x * 2 + y) + 1920) % 96)]; if (g < 0.3 + 0.7 * age) continue; const top = m * s > w - 2; q.fillStyle = top ? (age < 0.45 ? '#86c8ff' : '#2e78d8') : g > 0.7 ? '#414c5c' : '#1b202b'; q.fillRect(Math.round(x + nx * m), Math.round(y + ny * m), 1, 1); } }
  } }
};
// the ground broken under a blow: cracks running out from it, the light in them dying from the ends in
FX_KINDS.cnrRift = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.16, 0, 1)), dk = clamp(1 - u * 1.15, 0, 1); for (let i = 0; i < e.n; i++) { let a = (i / e.n) * TAU + (hash2(i, 1, 8) - 0.5) * 0.5, x = e.x, y = e.y; const L = e.r * (0.6 + 0.6 * hash2(i, 2, 8)), S = 9; for (let s = 0; s < S; s++) { const k = s / S; if (k > g) break; a += (hash2(i, s, 9) - 0.5) * 1.1; const nx = x + Math.cos(a) * L / S, ny = y + Math.sin(a) * L / S * 0.36, n = Math.ceil(L / S), w = (1 - k) * 2.4; for (let j = 0; j <= n; j++) { const X = Math.round(lerp(x, nx, j / n)), Y = Math.round(lerp(y, ny, j / n)); q.globalAlpha = Math.min(1, dk * 2.2); q.fillStyle = '#05070c'; q.fillRect(X, Y, Math.ceil(w) + 1, Math.ceil(w * 0.6) + 1); const hot = dk * 1.5 - k * 0.9; if (hot > 0.15 && w > 0.5) { q.fillStyle = hot > 0.9 ? '#e2f4ff' : hot > 0.5 ? '#86c8ff' : '#2e78d8'; q.fillRect(X, Y, Math.max(1, Math.round(w * 0.7)), 1); } } x = nx; y = ny; } } q.globalAlpha = 1;
};
// where a stone lands on somebody: long flat splinters of light and slate, thrown out wide
FX_KINDS.cnrSmack = (q, e, u) => {
  const k = easeOut(u); for (let i = 0; i < 13; i++) { const an = e.an + (i - 6) * 25 + 12 * (hash2(i, 1, e.seed || 3) - 0.5), L = e.r * (0.55 + 0.75 * hash2(i, 2, e.seed || 3)) * (1 - u * u), r0 = e.r * (0.16 + 0.85 * k), big = i % 3 === 0; if (L < 2) continue; A1FX.shard(q, e.x + Math.cos(an * D2R) * r0, e.y + Math.sin(an * D2R) * r0, an, L, big ? 5 : 2.8, [null, '#2b3340', big ? '#8fb4dc' : '#667487', '#f2fbff']); }
  if (u < 0.5) { const p = cnfPut(q), s = Math.floor(u * 14) * 7 + (e.seed || 0); for (let i = 0; i < 4; i++) { const a = (i * 90 + 40 * hash2(i, s, 4)) * D2R, r = e.r * (0.9 + 0.5 * hash2(i, s, 6)); cnrArc({ x: e.x + Math.cos(a) * 6, y: e.y + Math.sin(a) * 6 }, { x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r }, (s + i * 31) & 1023, { amp: 5, few: 0.6, seg: 6, w: i % 2, put: p }); } }
};
// a bolt out of the cloud onto the pile: it comes down in a dozen kinks, again and again for a few frames, and runs down the stones
FX_KINDS.cnrBolt = (q, e, u, dt) => { if (u > 0.85) return; const p = cnfPut(q), s = Math.floor(dt * 22); if (s % 4 === 3) return; const T = { x: e.x + (hash2(s, 1, 5) - 0.5) * 60, y: -20 }; cnrArc(T, { x: e.x, y: e.y }, (s * 13 + 5) & 1023, { amp: 20, seg: 15, few: 0.45, put: p }); cnrArc({ x: T.x + 12, y: T.y }, { x: e.x - 5, y: e.y }, (s * 17 + 9) & 1023, { amp: 26, seg: 18, few: 0.5, w: 0, put: p }); if (e.h) for (const d of [-1, 1]) cnrArc({ x: e.x, y: e.y }, { x: e.x + d * 34, y: e.y + e.h }, (s * 19 + d + 3) & 1023, { amp: 9, seg: 9, few: 0.5, put: p }); };
// a stone that has come off it: over it goes, down, it bounces twice and rocks, and then it's only a stone, and sinks
FX_KINDS.cnrLoose = (q, e, u, dt) => {
  const g = 520, o = CNR_S[e.k], fl = e.fy - o.h * 0.8, v0 = e.vy, T = (-v0 + Math.sqrt(v0 * v0 + 2 * g * Math.max(1, fl - e.y))) / g, l = dt - T; let x = e.x + e.vx * Math.min(dt, T), y = e.y + v0 * dt + g * dt * dt / 2, a = e.a + e.w * Math.min(dt, T); const a1 = Math.round((e.a + e.w * T) / 180) * 180;
  if (l > 0) { const b = [0.26, 0.15]; let z = l, h = 0, s = 0; for (const [i, B] of b.entries()) { if (z < B) { h = 4 * (i ? 4 : 13) * (z / B) * (1 - z / B); s += z; z = 0; break; } z -= B; s += B; } x += e.vx * 0.45 * s; y = fl - h; a = lerp(e.a + e.w * T, a1, smooth(clamp(l / 0.4, 0, 1))) + (l > 0.4 ? 5 * Math.exp(-6 * (l - 0.4)) * Math.sin((l - 0.4) * 16) : 0); }
  const sink = smooth(clamp((u - 0.75) / 0.25, 0, 1)); q.save(); q.beginPath(); q.rect(-4000, -4000, 8000, 4000 + e.fy + 3); q.clip(); cnrPicDraw(q, e.k, x, y + sink * o.h * 2.4, a); q.restore();
};
for (const k of ['cnrRift', 'cnrSkip', 'cnrChips', 'cnrLoose']) FX_FLOOR.add(k);
// the pebble that won't stay off: it rolls off the top, bounces, thinks about it, and climbs back up a stone at a time
const cnfPebble = (q, x, y) => { q.fillStyle = '#07080d'; q.fillRect(Math.round(x) - 2, Math.round(y) - 3, 5, 4); q.fillStyle = '#667487'; q.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); q.fillStyle = '#c8d8e6'; q.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 1); };
FX_KINDS.cnrPebble = (q, e, u, dt) => {
  const v = e.v, P = v.cnG && v.cnG.P; if (!P || v.cnFell != null || v.u.down) return; const d = View.dirOf(v.u), top = cnrAt(v, P[P.length - 1]), Y = top.y - 10; let x, y;
  if (dt < 0.55) { const k = dt / 0.55; x = top.x - d * (8 + 40 * k); y = lerp(Y, v.y, k * k) - 8 * Math.sin(Math.PI * k); } else if (dt < 0.85) { const k = (dt - 0.55) / 0.3; x = top.x - d * (48 + 9 * k); y = v.y - 9 * 4 * k * (1 - k); } else if (dt < 1.5) { x = top.x - d * 57; y = v.y - (dt > 1.3 ? Math.abs(Math.sin(dt * 40)) : 0); }
  else { const n = P.length + 1, f = clamp((dt - 1.5) / 0.22, 0, n - 0.001), i = Math.floor(f), k = f - i, at = j => (j <= 0 ? { x: top.x - d * 57, y: v.y } : j > P.length ? { x: top.x, y: Y } : (o => ({ x: o.x - d * (CNR_S[P[j - 1].k].w - 5), y: o.y - CNR_S[P[j - 1].k].h + 2 }))(cnrAt(v, P[j - 1]))), a = at(i), b = at(i + 1), z = smooth(k); x = lerp(a.x, b.x, z); y = lerp(a.y, b.y, z) - 9 * Math.sin(Math.PI * z); }
  if (dt > 1.5) cnrArc({ x, y: y - 2 }, top, Math.floor(dt * 11), { amp: 3, w: 0, few: 0.95, put: (X, Y2) => { if ((Math.round(X + Y2) & 3) === 0) { q.fillStyle = '#2e78d8'; q.fillRect(Math.round(X), Math.round(Y2), 1, 1); } } }); cnfPebble(q, x, y);
};
// and the one it gives away: to whoever stood still for a turn. On their head, for luck, until they move
FX_KINDS.cnrGift = (q, e, u, dt) => {
  const h = View.of(e.h), v = e.v, F = View.F; if (!h || !F) return; const H = { x: h.x + View.dirOf(e.h), y: h.y + (h.lift || 0) - 40 }; if (dt < 1) { const a = cnrAt(v, { x: 30, y: -24 }), k = smooth(dt); cnfPebble(q, lerp(a.x, H.x, k), lerp(a.y, H.y, k) - 34 * Math.sin(Math.PI * k)); return; }
  if (e.off == null && ((F.act && F.act.actor === e.h) || e.h.down || (h.hurtT != null && h.hurtT > e.t0 + 1))) e.off = e.t0 + dt; if (e.off == null) { cnfPebble(q, H.x, H.y); e.lx = H.x; e.ly = H.y; return; } const o = e.t0 + dt - e.off; if (o < 0.5 && e.lx != null) cnfPebble(q, e.lx - 22 * o, Math.min(h.u.y, e.ly - 40 * o + 260 * o * o));
};

// ---------------------------------------------------------------- its moves
ART.cairn.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const id = a.id, T0 = a.t0, B = a.blows, n = a.actor.cnN || 4, live = i => !(a.done && i >= a.bi), play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life) => V.lights.push({ x, y, r, col: [130, 190, 255], a: A, t0: T, life }), tv = b => V.of(b.tgt || a.target);
  if (id === 'cnrSkim' && B[0]) {
    const L = B[0].L, S = L - 0.42, h = tv(B[0]); if (!h) return; const X = h.u.x - dir * 32, sx = z => lerp(v.u.x, X, easeOut(z) * 0.35 + z * 0.65), sy = z => lerp(v.u.y, h.u.y, z);
    if (due('gr', T0 + 0.1)) play('cnrGrind', T0 + 0.1, { d: 1.1 }); for (let i = 0; i < 4; i++) if (due('ck' + i, T0 + 0.3 + i * 0.24)) { play('cnrClack', T0 + 0.3 + i * 0.24, { n, i, g: 0.35 }); cnrDusts(v.x, v.y, T0 + 0.3 + i * 0.24, 2, 8, { wide: 5, dy: -3 }); }
    if (due('go', S)) { play('cnrShoot', S); Fx.kind('cnrWake', { v, s1: L + 0.4, t0: S, life: 1 }); cnrDusts(v.x + dir * 20, v.y, S, 5, 14, { wide: 2, dy: -6 }); light(v.x, v.y - 10, 60, S, 0.14, 0.2); }
    if (due('dr', S + 0.11)) { play('cnrClack', S + 0.11, { n, i: 1, g: 1.2 }); cnrKick(v, 6, S + 0.1); cnrDusts(v.x, v.y, S + 0.11, 5, 12, { wide: 3, dy: -4 }); shake(S + 0.11, 2.4); }
    [0.4, 0.74].forEach((z, i) => { const T = S + 0.42 * z; if (due('sk' + i, T)) { play('cnrSkip', T, { i }); Fx.kind('cnrSkip', { x: sx(z), y: sy(z), r: 17 - i * 2, d: dir, seed: i + 2, t0: T, life: 0.46 }); Fx.kind('cnrChips', { x: sx(z), y: sy(z) - 3, fy: sy(z), n: 5, an: dir > 0 ? -60 : -120, v: 120, sp: 70, seed: 5 + i, t0: T, life: 0.9 }); } });
    if (live(0) && due('h0', L)) { const x = h.u.x - dir * 4, y = h.u.y - 22; play('cnrHit', L, { big: 1 }); Fx.kind('cnrSmack', { x, y, r: 30, an: dir > 0 ? 0 : 180, seed: 3, t0: L, life: 0.36, floor: true }); Fx.kind('cnrChips', { x, y, fy: h.u.y, n: 12, an: dir > 0 ? -50 : -130, v: 190, t0: L, life: 1.1, seed: 8 }); light(x, y, 80, L, 0.16, 0.22); shake(L, 6, 0.28, dir); }
    if (a.done) { if (due('ld', L + 0.42)) { play('cnrClack', L + 0.42, { n, i: 2 }); Fx.kind('cnrSkip', { x: X - dir * 34, y: h.u.y, r: 13, d: -dir, seed: 6, t0: L + 0.42, life: 0.4 }); } if (due('sl', L + 0.46)) play('cnrGrind', L + 0.46, { d: 0.55 }); if (due('in', L + 1.02)) { play('cnrClack', L + 1.02, { n, i: 0, g: 1.1 }); cnrKick(v, 5, L + 1.02); cnrDusts(v.x, v.y, L + 1.02, 4, 10, { wide: 3, dy: -3 }); } }
  }
  if (id === 'cnrBow' && B[0]) {
    const L = B[0].L, h = tv(B[0]); for (const [i, T] of [[0, T0 + 0.46], [1, T0 + 0.86]]) if (due('hp' + i, T)) { play('cnrStomp', T, { n }); play('cnrClack', T + 0.03, { n, i }); cnrKick(v, 5, T); cnrDusts(v.x, v.y, T, 6, 14, { wide: 3.4, dy: -5 }); Fx.kind('cnrSkip', { x: v.x, y: v.y, r: 30, d: 0, seed: i + 11, t0: T, life: 0.45 }); shake(T, 3.4, 0.18); }
    if (due('cr', T0 + 1.2)) play('cnrGroan', T0 + 1.2, { d: 1.3, n }); if (due('wh', L - 0.34)) { play('cnrFall', L - 0.34); Fx.kind('cnrWake', { v, s1: L + 0.02, t0: L - 0.34, life: 0.7 }); }
    if (h && live(0) && due('h0', L)) { const x = h.u.x, y = h.u.y - 32; play('cnrSlam', L, { n }); Fx.kind('cnrRift', { x: h.u.x, y: h.u.y + 1, r: 62, n: 9, t0: L, life: 1.2 }); Fx.kind('cnrSmack', { x, y, r: 38, an: 90, seed: 7, t0: L, life: 0.42, floor: true }); Fx.kind('cnrChips', { x, y: y + 10, fy: h.u.y, n: 18, an: -90, v: 230, sp: 170, k: 1.3, t0: L, life: 1.3, seed: 12 }); cnrDusts(x, h.u.y, L, 10, 24, { wide: 2.8, dy: -8, life: 0.9 }); light(x, y, 110, L, 0.2, 0.3); shake(L, 9, 0.42, 0); }
    if (a.done) { if (due('up', L + 0.3)) { play('cnrGroan', L + 0.3, { d: 0.5, n, up: 1 }); } for (const [i, s] of [[0, 0.7], [1, 0.98], [2, 1.48], [3, 1.84]]) if (due('bk' + i, L + s)) { if (i < 2) { play('cnrClack', L + s, { n, i, g: 0.9 }); cnrKick(v, i ? 2 : 5, L + s); } else { play('cnrStomp', L + s, { n }); cnrKick(v, 4, L + s); cnrDusts(v.x, v.y, L + s, 5, 12, { wide: 3, dy: -4 }); shake(L + s, 2.4); } } }
  }
  if (id === 'cnrScatter' && B[0]) {
    const S = B[0].L - 0.96, E = B[B.length - 1].L + 0.34; for (let i = 0; i < n; i++) if (due('w' + i, T0 + 0.3 + i * 0.7 / n)) play('cnrBuzz', T0 + 0.3 + i * 0.7 / n, { i }); if (due('gr', T0 + 0.2)) play('cnrGroan', T0 + 0.2, { d: 0.8, n, up: 1 }); if (due('ti', S - 0.1)) play('cnrClack', S - 0.1, { n, g: 1.2 });
    if (due('go', S)) { play('cnrBurst', S); Fx.kind('cnrWake', { v, s1: E + 0.5, t0: S, life: E - S + 1 }); Fx.kind('cnrRift', { x: v.x, y: v.y, r: 46, n: 8, t0: S, life: 1.3 }); cnrDusts(v.x, v.y, S, 12, 24, { wide: 3, dy: -6, life: 0.9 }); light(v.x, v.y - 54, 130, S, 0.2, 0.35); shake(S, 5, 0.3); } for (let T = S + 0.2; T < E; T += 0.26) if (due('rd' + Math.round((T - S) * 100), T)) { play('cnrRound', T); light(v.x, v.y - 54, 90, T, 0.08, 0.26); }
    B.forEach((b, i) => { const L = b.L, h = tv(b); if (live(i) && due('s' + i, L - 0.26)) play('cnrShoot', L - 0.26, { g: 0.7 }); if (h && live(i) && due('h' + i, L)) { const x = h.u.x, y = h.u.y - 26; play('cnrHit', L, { i }); Fx.kind('cnrSmack', { x, y, r: 27, an: dir > 0 ? 40 : 140, seed: 4 + i * 5, t0: L, life: 0.34, floor: true }); Fx.kind('cnrChips', { x, y, fy: h.u.y, n: 9, an: dir > 0 ? 0 : 180, v: 170, sp: 120, t0: L, life: 1, seed: 3 + i }); light(x, y, 74, L, 0.15, 0.2); shake(L, 4 + 0.6 * i, 0.2, dir); } });
    if (a.done) for (let i = 0; i < n; i++) { const T = E + 0.32 + i * 0.085; if (due('st' + i, T)) { play('cnrClack', T, { n: 4 + i, i, g: 0.8 + 0.06 * i }); if (!i || i === n - 1) { cnrKick(v, i ? 7 : 2, T); cnrDusts(v.x, v.y, T, 5, 12, { wide: 3, dy: -4 }); } } }
  }
  if (id === 'cnrOffer') { if (due('li', T0 + 0.1)) { play('cnrChime', T0 + 0.1); play('cnrBuzz', T0 + 0.15, { i: 2 }); } if (due('gr', T0 + 0.5)) play('cnrGroan', T0 + 0.5, { d: 0.8, n, up: 1 }); if (due('dn', T0 + 1.5)) { play('cnrClack', T0 + 1.5, { n }); cnrKick(v, 3, T0 + 1.5); } }
  if (id === 'cnrHeap') for (let i = 0; i < 3; i++) if (due('st' + i, T0 + 0.3 + i * 0.26)) { play('cnrClack', T0 + 0.3 + i * 0.26, { n: 4 + i, g: 0.4 }); play('cnrBuzz', T0 + 0.3 + i * 0.26, { i, g: 0.5 }); cnrDusts(v.x + (i - 1) * 34, v.y, T0 + 0.3 + i * 0.26, 2, 8, { dy: -3 }); }
  if (id === 'cnrStack') { if (due('bu', T0 + 0.1)) play('cnrGroan', T0 + 0.1, { d: 1, n: 4, up: 1 }); for (let i = 0; i < 4; i++) { const T = T0 + 0.3 + i * 0.24 + 0.4; if (due('st' + i, T)) { play('cnrClack', T, { n: 4 + i, i }); cnrKick(v, 3 + i, T); cnrDusts(v.x, v.y, T, 3, 10, { wide: 3, dy: -3 }); } } }
};
// the Rod Bearer's bolt: up into the cloud, and down onto the top stone
if (ART.rodbearer) {
  const fx0 = ART.rodbearer.actFx;
  ART.rodbearer.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'cnrFeed') return fx0 && fx0.call(this, V, a, t, due, dir); const C = a.cnC && V.of(a.cnC), v = V.of(a.actor), T0 = a.t0, play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o); if (!C || !v) return; if (due('ch', T0 + 0.5)) play('cnrBuzz', T0 + 0.5, { i: 3 }); if (due('cb', T0 + 0.9)) play('cnrBuzz', T0 + 0.9, { i: 5 });
    if (due('bo', T0 + 1.5)) { const p = cnrOf(C, 'last'); play('cnrThunder', T0 + 1.5); Fx.kind('cnrBolt', { x: p.x, y: p.y - 8, h: C.u.y - p.y - 4, t0: T0 + 1.5, life: 0.5 }); Fx.kind('cnrRift', { x: C.x, y: C.u.y, r: 54, n: 8, t0: T0 + 1.5, life: 1.2 }); Fx.kind('cnrSmack', { x: p.x, y: p.y - 4, r: 30, an: -90, seed: 15, t0: T0 + 1.5, life: 0.36, floor: true }); V.lights.push({ x: p.x, y: p.y, r: 150, col: [150, 205, 255], a: 0.24, t0: T0 + 1.5, life: 0.4 }); V.shake = { t0: T0 + 1.5, amp: 5, dir: 0, len: 0.3 }; cnrKick(C, 8, T0 + 1.5); }
  };
}

// ---------------------------------------------------------------- what happens outside its own moves
{
  const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (cnrIs(v.u)) c.cnrV = v; return c; };
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, T = e.t;
    // somebody who stood still for a turn gets a pebble
    if (e.type === 'actEnd' && e.act && e.act.actor.side === 'hero' && !e.act.blows.some(b => b.dmg > 0) && !e.act.actor.down) { const C = this.F.living('enemy').find(q => cnrIs(q) && !q.cnDown && !q.broken), v = C && this.of(C); if (v && !Fx.list.some(q => q.gift === e.act.actor)) { Fx.kind('cnrGift', { gift: e.act.actor, h: e.act.actor, v, t0: T + 0.15, life: 60 }); Sfx.play('cnrClack', 1.15, { n: 2, g: 0.3 }); } }
    const v = u && this.of(u); if (!v || !String(e.type).startsWith('cnr')) return r; const d = this.dirOf(u);
    if (e.type === 'cnrAdd') { const L = e.why === 'bolt' ? 0.22 : 0; for (let i = 0; i < e.k; i++) { const s = (e.n - e.k + i) & 1 ? -1 : 1, x = v.x + d * s * 78, D = i * 0.22; Sfx.play('cnrRise', D, { n: e.n }); Sfx.play('cnrClack', D + 0.5, { n: e.n, g: 1.1 }); cnrDusts(x, v.y, T + D, 6, 13, { wide: 2, dy: -8 }); Fx.kind('cnrChips', { x, y: v.y - 4, fy: v.y, n: 7, an: -90, v: 130, sp: 110, t0: T + D, life: 0.9, seed: 20 + i }); cnrKick(v, 4 + e.n - 4, T + D + 0.5); } this.num(u, null, 0, e.n >= CNR_TALL ? 'TOO TALL' : e.n + ' STONES', 'weak', T + 0.45 + L); }
    if (e.type === 'cnrKnock') { const p = cnrOf(v, (CNR_ADD.slice().reverse().find(k => v.cnL && v.cnL.some(q => q.k === k && !q.gone))) || 'top'), k = CNR_ADD.slice().reverse().find(q => v.cnL && v.cnL.some(z => z.k === q && !z.gone)) || 'e1'; Fx.kind('cnrLoose', { k, x: p.x, y: p.y, fy: v.y + 3, vx: -d * 95, vy: -110, a: 0, w: -d * 420, t0: T, life: 2.6 }); Fx.kind('cnrChips', { x: p.x, y: p.y, fy: v.y, n: 10, an: d > 0 ? 200 : -20, v: 150, sp: 120, t0: T, life: 1, seed: 31 }); Sfx.play('cnrHit', 0.02); Sfx.play('cnrClack', 0.2, { n: e.n, g: 1.2 }); Sfx.play('cnrStomp', 0.55, { n: 3, g: 0.6 }); cnrKick(v, 9, T + 0.18); this.num(u, null, 0, e.n + ' STONES', 'weak', T + 0.3); }
    if (e.type === 'cnrCrash') { const N = e.n || 7; Sfx.play('cnrCrash', 0.02, { n: N }); cnrDusts(v.x, v.y, T + 0.28, 14, 30, { wide: 3.4, dy: -14, life: 1.1 }); Fx.kind('cnrRift', { x: v.x, y: v.y, r: 78, n: 11, t0: T + 0.3, life: 1.6 }); for (let i = 0; i < 3; i++) Fx.kind('cnrChips', { x: v.x + (i - 1) * 34, y: v.y - 14, fy: v.y, n: 11, an: -90, v: 210, sp: 160, k: 1.3, t0: T + 0.3 + i * 0.09, life: 1.4, seed: 40 + i }); this.shake = { t0: T + 0.28, amp: 9, dir: 0, len: 0.6 }; this.lights.push({ x: v.x, y: v.y - 40, r: 140, col: [130, 190, 255], a: 0.22, t0: T, life: 0.4 }); this.num(u, null, 0, 'IT ALL FALLS DOWN', 'weak', T + 0.1); this.num(u, null, 0, e.dmg, 'weak', T + 0.42); }
    if (e.type === 'cnrWard') { Sfx.play('cnrChime', 0); }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (!this.F) return r;
    for (const u of this.F.units) { if (!cnrIs(u) || u.down || u.cnDown || u.broken) continue; const v = this.of(u), busy = this.F.act && this.F.act.actor === u, C = (t + u.id * 1.7) % 10; if (!v || !v.cnG) continue; if (!busy && v.cnC != null && v.cnC < 4 && C >= 4 && !(this.F.arrive && t < (this.F.arrive[u.id] || -9) + 4)) { Fx.kind('cnrPebble', { v, t0: t, life: 1.5 + 0.22 * (v.cnG.P.length + 1) }); Sfx.play('cnrClack', 0.55, { n: 1, g: 0.25 }); Sfx.play('cnrClack', 0.85, { n: 1, g: 0.15 }); } v.cnC = C; }
    return r;
  };
}

// ---------------------------------------------------------------- its entrance and its fall
// It was here before you were: an old heap of stones by the road, with moss on it. Then there's light in the cracks.
ARRIVE.cairn = {
  len: 2.9, there: true, keys: [[0, 'enStill', 0], [0.9, 'enStill', 0], [1.15, 'enCrack', 0.1, 'in'], [1.5, 'enCrack', 0], [1.72, 'enOpen', 0.2, 'out'], [2.0, 'enOpen', 0], [2.25, 'enSettle', 0.2, 'in'], [2.9, 'idle', 0.6]],
  cues: [[0.5, () => Sfx.play('cnrClack', 0, { n: 1, g: 0.3 })], [1.12, (V, v, t) => { Sfx.play('cnrBuzz', 0, { i: 1 }); Sfx.play('cnrGrind', 0, { d: 0.5 }); cnrDusts(v.x, v.y, t, 5, 10, { wide: 4, dy: -3 }); }], [1.56, (V, v, t) => { Sfx.play('cnrBurst', 0, { g: 0.6 }); Fx.kind('cnrChips', { x: v.x, y: v.y - 44, fy: v.y, n: 16, an: -90, v: 150, sp: 260, t0: t, life: 1.1, seed: 17 }); V.lights.push({ x: v.x, y: v.y - 50, r: 100, col: [130, 190, 255], a: 0.16, t0: t, life: 0.4 }); }], [2.22, (V, v, t) => { Sfx.play('cnrStomp', 0, { n: 4 }); Sfx.play('cnrClack', 0.02, { n: 4 }); cnrKick(v, 5, t); cnrDusts(v.x, v.y, t, 8, 14, { wide: 3.6, dy: -5 }); V.shake = { t0: t, amp: 3, dir: 0, len: 0.2 }; }]],
};
// Beaten, the light goes out of it, and it slides: one stone off another, all the way down. The last one lands, rocks, and stops.
FALL.cairn = {
  len: 3.1, lie: 0.8, keys: [[0, 'flHit', 0.1, 'out'], [0.34, 'flHit', 0], [0.36, 'flGo', 0.02, 'lin'], [2.56, 'flEnd', 2.2, 'lin'], [3.1, 'flEnd', 0]],
  cues: [[0.02, (V, v) => { Sfx.play('cnrBuzz', 0, { i: 5 }); Sfx.play('cnrGroan', 0.05, { d: 0.5, n: 6 }); }], [0.7, (V, v, t) => { if (v.cnFell != null) { Sfx.play('cnrClack', 0, { n: 3 }); return; } const n = (v.cnL || []).length || 4; Sfx.play('cnrSlide', 0, { n }); for (let i = 1; i < n; i++) { const D = i * 0.17; Sfx.play('cnrClack', D, { n: 4 + i, i, g: 1 - i * 0.05 }); cnrDusts(v.x + V.dirOf(v.u) * (i * 18 - 34), v.y, t + D, 4, 13, { wide: 2.4, dy: -5 }); } V.shake = { t0: t + 0.1, amp: 4, dir: 0, len: 0.5 }; }], [1.75, (V, v, t) => { if (v.cnFell != null) return; Sfx.play('cnrStomp', 0, { n: 3, g: 0.8 }); Sfx.play('cnrClack', 0.22, { n: 3, g: 0.4 }); Sfx.play('cnrClack', 0.42, { n: 3, g: 0.2 }); cnrDusts(v.x + V.dirOf(v.u) * 66, v.y, t, 5, 12, { wide: 2.6, dy: -4 }); }]],
};

// ---------------------------------------------------------------- sounds: slate on slate, wet ground, and a live wire
Object.assign(SOUNDS, {
  // one stone set down on another: two knocks close together and the ring of it, lower the taller the pile (n)
  cnrClack(S, t, o = {}) { const g = (o.g || 1) * 0.8, k = Math.pow(0.9, (o.n || 4) - 4) * [1, 1.09, 0.94, 1.04][(o.i || 0) % 4]; S.burst(t, { dur: 0.014, f: 1650 * k, q: 3.5, gain: 0.3 * g }); S.burst(t + 0.021, { dur: 0.02, f: 980 * k, q: 3, gain: 0.22 * g }); S.tone(t, 0.09, { type: 'triangle', f0: 520 * k, f1: 430 * k, gain: 0.1 * g, attack: 0.001 }); S.thump(t, { f0: 170 * k, f1: 70, dur: 0.1, gain: 0.26 * g }); },
  cnrStomp(S, t, o = {}) { const g = o.g || 1, k = Math.pow(0.95, (o.n || 4) - 4); S.thump(t, { f0: 130 * k, f1: 32, dur: 0.28, gain: 0.6 * g }); S.noise(t, 0.26, { filter: 'lowpass', f0: 800, f1: 180, gain: 0.2 * g, attack: 0.005 }); },
  cnrGrind(S, t, o = {}) { const d = o.d || 0.6; for (let i = 0; i < d / 0.07; i++) S.noise(t + i * 0.07, 0.08, { filter: 'bandpass', f0: 480 + 160 * ((i * 7) % 3), f1: 360, q: 2.4, gain: 0.09, attack: 0.01 }); S.noise(t, d, { filter: 'lowpass', f0: 260, f1: 200, gain: 0.12, attack: 0.05 }); },
  cnrGroan(S, t, o = {}) { const d = o.d || 1, k = Math.pow(0.93, (o.n || 4) - 4), a = o.up ? 62 : 92, b = o.up ? 96 : 54; S.tone(t, d, { type: 'sawtooth', f0: a * k, f1: b * k, gain: 0.07, attack: d * 0.3 }); S.tone(t, d, { type: 'triangle', f0: a * 1.51 * k, f1: b * 1.47 * k, gain: 0.07, attack: d * 0.3 }); for (let i = 0; i < d * 6; i++) S.burst(t + d * Math.sqrt((i + 1) / (d * 6 + 1)), { dur: 0.012, f: 700 * k, q: 4, gain: 0.06 }); },
  cnrBuzz(S, t, o = {}) { const g = o.g || 1, k = 1 + 0.09 * (o.i || 0); for (let i = 0; i < 4; i++) S.burst(t + i * 0.028 + 0.006 * ((i * 5) % 3), { dur: 0.012, f: 3400 * k, q: 1.2, gain: 0.1 * g }); S.tone(t, 0.14, { type: 'sawtooth', f0: 118 * k, f1: 122 * k, gain: 0.04 * g, attack: 0.004 }); },
  cnrShoot(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.3, { filter: 'bandpass', f0: 500, f1: 2000, q: 0.9, gain: 0.26 * g, attack: 0.03 }); S.burst(t, { dur: 0.03, f: 900, q: 1.5, gain: 0.24 * g }); },
  cnrSkip(S, t, o = {}) { const k = o.i ? 1.18 : 1; S.burst(t, { dur: 0.014, f: 1900 * k, q: 3, gain: 0.26 }); S.tone(t, 0.1, { type: 'sine', f0: 620 * k, f1: 1150 * k, gain: 0.1, attack: 0.002 }); S.noise(t + 0.01, 0.22, { filter: 'highpass', f0: 2400, f1: 3600, gain: 0.1, attack: 0.01 }); },
  cnrHit(S, t, o = {}) { const g = o.big ? 1.15 : 0.95, k = 1 + 0.05 * (o.i || 0); S.thump(t, { f0: 210 * k, f1: 44, dur: 0.2, gain: 0.6 * g }); S.burst(t, { dur: 0.03, f: 1150 * k, q: 1.4, gain: 0.4 * g }); S.burst(t + 0.03, { dur: 0.04, f: 620 * k, q: 1.8, gain: 0.24 * g }); S.noise(t, 0.16, { filter: 'highpass', f0: 3000, f1: 1800, gain: 0.12 * g, attack: 0.002 }); },
  cnrFall(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 240, f1: 1100, q: 0.8, gain: 0.3, attack: 0.16 }); S.tone(t, 0.34, { type: 'triangle', f0: 130, f1: 52, gain: 0.1, attack: 0.08 }); },
  cnrSlam(S, t, o = {}) { S.thump(t, { f0: 120, f1: 24, dur: 0.6, gain: 0.95 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1500, f1: 160, gain: 0.4, attack: 0.002 }); S.burst(t, { dur: 0.04, f: 900, q: 1.2, gain: 0.45 }); for (let i = 0; i < (o.n || 4); i++) SOUNDS.cnrClack(S, t + 0.03 + i * 0.03, { n: 4 + i, i, g: 0.6 }); },
  cnrBurst(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.34, { filter: 'bandpass', f0: 3200, f1: 700, q: 0.7, gain: 0.34 * g, attack: 0.002 }); S.thump(t, { f0: 160, f1: 40, dur: 0.24, gain: 0.5 * g }); for (let i = 0; i < 5; i++) S.burst(t + i * 0.03, { dur: 0.014, f: 4200 - 400 * i, q: 1, gain: 0.16 * g }); },
  cnrRound(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 380, f1: 760, q: 1.1, gain: 0.09, attack: 0.1 }); S.tone(t, 0.22, { type: 'sawtooth', f0: 100, f1: 110, gain: 0.022, attack: 0.05 }); },
  cnrRise(S, t, o = {}) { S.noise(t, 0.32, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.22, attack: 0.08 }); S.thump(t, { f0: 70, f1: 110, dur: 0.22, gain: 0.3 }); SOUNDS.cnrBuzz(S, t + 0.2, { i: o.n || 4, g: 0.7 }); },
  cnrChime(S, t) { for (const [i, f] of [784, 1046, 1318].entries()) S.tone(t + i * 0.11, 0.7, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.01 }); },
  cnrSlide(S, t, o = {}) { const d = 0.17 * (o.n || 4) + 0.3; S.noise(t, d, { filter: 'bandpass', f0: 900, f1: 260, q: 0.8, gain: 0.24, attack: 0.05 }); },
  cnrCrash(S, t, o = {}) { const n = o.n || 7; SOUNDS.cnrBurst(S, t, { g: 0.7 }); S.thump(t + 0.28, { f0: 110, f1: 24, dur: 0.7, gain: 0.95 }); S.noise(t + 0.26, 0.9, { filter: 'lowpass', f0: 1300, f1: 150, gain: 0.42, attack: 0.02 }); for (let i = 0; i < n + 3; i++) SOUNDS.cnrClack(S, t + 0.26 + i * 0.055 + 0.02 * ((i * 5) % 3), { n: 3 + (i * 3) % 6, i, g: 1.1 - i * 0.07 }); },
  cnrThunder(S, t) { S.noise(t, 0.14, { filter: 'highpass', f0: 1800, f1: 4200, gain: 0.5, attack: 0.001 }); S.noise(t + 0.03, 1.3, { filter: 'lowpass', f0: 900, f1: 90, gain: 0.5, attack: 0.02 }); S.thump(t + 0.02, { f0: 90, f1: 26, dur: 0.8, gain: 0.7 }); for (let i = 0; i < 6; i++) S.burst(t + i * 0.04, { dur: 0.016, f: 3600 - 350 * i, q: 0.9, gain: 0.2 }); },
});
