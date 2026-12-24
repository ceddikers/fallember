'use strict';
// SHARED DRAWING PARTS FOR AREA 4, THE OTHER SIDE (plan 75). There is no sun there: the light comes out of the ground, so everything in it is lit from
// below. a4Lit goes last in a body's draw, just before sprKeep, and does that to whatever has been drawn. Loaded in the pages only (not in the node tools:
// nothing in a -moves.js file may use it). Every name starts with a4.

const A4_LIGHT = { shore: ['#d8ffe0', '#58c8a0', '#0c1c24'], town: ['#ffd890', '#d88030', '#101838'], pier: ['#f4fbff', '#8cb4d0', '#1c2434'] };          // [the near light, the far edge of it, what the top falls away to]
const A4_RGB = {}; for (const k in A4_LIGHT) A4_RGB[k] = A4_LIGHT[k].map(hexRGB);
const a4Mix = (c, T, k) => ((255 << 24) | (Math.round(((c >> 16) & 255) * (1 - k) + T[2] * k) << 16) | (Math.round(((c >> 8) & 255) * (1 - k) + T[1] * k) << 8) | Math.round((c & 255) * (1 - k) + T[0] * k)) >>> 0;
// the light off the ground: every under-edge catches it (two pixels deep), more the nearer the floor; every top edge falls away a little. k: how much (1 as usual)
function a4Lit(place = 'shore', k = 1, floor = 0) {
  const { SW, col, id } = PR, L = A4_RGB[place] || A4_RGB.shore, y0 = -PR.oy; let top = PR.h, bot = 0;
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) if (col[y * SW + x] && id[y * SW + x] !== SMEAR) { if (y < top) top = y; if (y > bot) bot = y; }
  if (bot <= top) return; const H = bot - top || 1, base = y0 + floor;
  // (from the bottom up, so what a pixel has under it is still as it was drawn)
  for (let y = top; y <= bot; y++) for (let x = 0; x < PR.w; x++) {
    const i = y * SW + x, c = col[i]; if (!c || id[i] === SMEAR || PR.nr[id[i]]) continue;
    const under = y + 1 >= PR.h ? 0 : col[i + SW], under2 = y + 2 >= PR.h ? 0 : col[i + SW * 2], own = y + 1 < PR.h && id[i + SW] === id[i], over = y > 0 ? col[i - SW] : 0, near = clamp(1 - (base - y) / (H * 1.25), 0.25, 1);
    let v = c; if (!under) v = a4Mix(v, L[0], 0.62 * near * k); else if (!own) v = a4Mix(v, L[1], 0.34 * near * k); else if (!under2) v = a4Mix(v, L[1], 0.36 * near * k); if (!over) v = a4Mix(v, L[2], 0.34 * k); else if ((base - y) / H > 0.72) v = a4Mix(v, L[2], 0.1 * k);
    col[i] = v;
  }
}
// what stands on a wet floor, upside down under it, in broken lines. Call it in a prop's draw: q, a finished sprite (st) and where its feet are
function a4Mirror(q, st, x, y, t, a = 0.22, len = 0.5) {
  if (!st || !st.c) return; const h = Math.min(st.h, Math.round(st.h * len)), s0 = q.globalAlpha; q.imageSmoothingEnabled = false;
  for (let j = 0; j < h; j++) { const sy = Math.round(-st.oy) - 1 - j; if (sy < 0) break; if (hash2(j, Math.floor(t * 5), 7) > 0.9) continue; q.globalAlpha = s0 * a * (1 - j / h); q.drawImage(st.c, 0, sy, st.w, 1, Math.round(x + st.ox + Math.sin(t * 3 + j * 0.6) * (0.4 + j / h * 1.4)), Math.round(y + 1 + j), st.w, 1); }
  q.globalAlpha = s0;
}
// rings on wet sand or water, one inside the other. T light to dark
FX_KINDS.a4Ripple = (q, e, u) => { const T = e.T || ['#f4fff8', '#a8ecd0', '#4c9c8c']; for (const d of [0, 0.34, 0.6]) { const k = u * 1.25 - d * 0.5; if (k <= 0 || k > 1) continue; const r = (e.r || 26) * easeOut(k); for (let a = 0; a < 360; a += 60 / Math.max(5, r)) { if (hash2(Math.floor(a / 9), Math.round(d * 10), e.seed || 3) < k * 0.75) continue; q.globalAlpha = (1 - k) * 0.95; q.fillStyle = T[k < 0.25 ? 0 : k < 0.6 ? 1 : 2]; q.fillRect(Math.round(e.x + Math.cos(a * D2R) * r), Math.round(e.y + Math.sin(a * D2R) * r * 0.3), 2, 1); } } q.globalAlpha = 1; };
// wet sand or water thrown up in a crown: ropes of it that thin out, with drops off their ends. e.dir leans it, e.h how high, e.w how wide, e.T light to dark
// (2026-12-24, the user: "overall, improve visuals". It was a fan of loose squares.) Now a real crown: a thin sheet of it hangs between the ropes and tears open as they
// pull apart, each rope is one piece with a light side and a dark one, heavy at the end, and it comes apart into drops that are long the way they're going
FX_KINDS.a4Splash = (q, e, u, dt) => {
  const T = e.T || ['#eafff4', '#a4d8c4', '#5c8c84', '#2c4c50'], n = e.n || 11, S = e.seed || 5, W0 = e.w || 34, big = clamp((e.h || 40) / 60, 0.7, 2.1), tail = 0.1 + 0.05 * big, R = [], G = 330;
  for (let i = 0; i < n; i++) { const H = j => hash2(i, j, S), a = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0; R.push({ a, vx: a * W0 * 2.6 * (0.7 + 0.5 * H(1)) + (e.dir || 0) * 46, vy: (e.h || 40) * 4.4 * (0.55 + 0.6 * H(2)) * (1 - 0.35 * Math.abs(a)), w: (0.8 + 0.8 * H(3)) * big, h: H(4) }); }
  const D = 1.9 * (big - 0.7), X = (r, s) => e.x + r.a * 7 + r.vx * s + Math.sin(s * 15 / big + r.h * 9) * 3.2 * big * Math.min(1, s * 5), Y = (r, s) => e.y - (D > 0.05 ? r.vy * (1 - Math.exp(-D * s)) / D : r.vy * s) + G * s * s;
  // the sheet between them
  const tear = clamp((dt - 0.1) / 0.3, 0, 1), up = 60 * Math.max(0, dt - 0.16) * big; if (tear < 1) for (let i = 0; i + 1 < n; i++) {
    const A = R[i], B = R[i + 1], xa = X(A, dt), xb = X(B, dt), ha = Math.max(0, e.y - Y(A, dt)) * 0.66, hb = Math.max(0, e.y - Y(B, dt)) * 0.66, L = Math.min(xa, xb), N = Math.ceil(Math.abs(xb - xa)); for (let c = 0; c < N; c++) {
      const f = (c + 0.5) / N, x = Math.round(L + c), v = hash2(x, 7, S), h = (xa < xb ? lerp(ha, hb, f) : lerp(hb, ha, f)) * (1 - 0.9 * f * (1 - f)) * (0.9 + 0.2 * v) * (1 - 0.8 * Math.pow(Math.abs(lerp(A.a, B.a, f)), 3)); if (h < 2 || hash2(x >> 1, 3, S) < tear * 1.15) continue; const y1 = e.y - up * (0.4 + v), y0 = e.y - h - up * 0.2; if (y1 - y0 < 2) continue;
      const l = Math.round(y1 - y0), a0 = q.globalAlpha; q.globalAlpha = a0 * (0.6 - 0.4 * tear); q.fillStyle = v > 0.72 ? T[1] : v < 0.3 ? T[3] : T[2]; q.fillRect(x, Math.round(y0), 1, l); if (v > 0.5) { q.fillStyle = T[1]; q.fillRect(x, Math.round(y0 + l * 0.3 * v), 1, Math.round(l * 0.28)); } q.globalAlpha = a0; q.fillStyle = T[0]; q.fillRect(x, Math.round(y0) - 1, 1, 1 + (v > 0.6 ? 1 : 0)); } }
  // the ropes, and what they come apart into
  const br = clamp((u - 0.2) / 0.55, 0, 1); for (let i = 0; i < n; i++) { const r = R[i], K = Math.max(6, Math.ceil(tail * (r.vy + Math.abs(r.vx)) * 0.62)), fat = r.w * (1 - 0.55 * u); let px = null;
    for (let k = K; k >= 0; k--) { const s = dt - tail * k / K; if (s < 0) continue; const x = X(r, s), y = Y(r, s), f = 1 - k / K; if (y > e.y + 2) { px = null; continue; } if (f < 0.94 && hash2(k >> 1, i, S + 2) < br * 1.5 - 0.5 * f) { px = [x, y]; continue; }
      const w = Math.max(0.5, fat * (f > 0.8 ? 1.55 * Math.sqrt(Math.max(0.06, 1 - Math.pow((f - 0.86) / 0.14, 2))) : 0.3 + 0.75 * f)), ww = Math.max(1, Math.round(w * 2)), xx = Math.round(x - w), dy = px ? Math.min(4, Math.max(1, Math.ceil(Math.abs(px[1] - y)))) : 1, yy = Math.round(y); q.fillStyle = f < 0.42 ? T[3] : f < 0.8 ? T[2] : T[1]; q.fillRect(xx, yy, ww, dy); if (ww > 2) { q.fillStyle = T[3]; q.fillRect(xx + ww - 1, yy, 1, dy); } if (f > 0.5) { q.fillStyle = T[f > 0.84 ? 0 : 1]; q.fillRect(xx, yy, Math.max(1, Math.round(ww * (f > 0.86 ? 0.55 : 0.34))), dy); } px = [x, y]; }
    // drops off the end of it
    for (let d = 0; d < 3; d++) { const H = j => hash2(i * 5 + d, j, S + 8), s = dt - 0.05 - 0.05 * d; if (s < 0) continue; const vx = r.vx * (1.1 + 0.6 * H(1)) + 26 * (H(2) - 0.5) * big, vy = r.vy * (0.7 + 0.5 * H(3)), x = e.x + r.a * 7 + vx * s, y = e.y - vy * s + G * s * s; if (y > e.y + 3 || u > 0.75 + 0.25 * H(4)) continue; const V = vy - 2 * G * s, l = clamp(Math.abs(V) / 70, 1, 3.4) | 0, sx = clamp(Math.round(vx / Math.max(40, Math.abs(V))), -1, 1); for (let z = 0; z < l; z++) { q.fillStyle = T[z === 0 ? 0 : 1]; q.fillRect(Math.round(x) - sx * z, Math.round(y) + (V > 0 ? z : -z), H(5) > 0.7 && big > 1 ? 2 : 1, 1); } } }
  // and the foam it leaves where it came out of
  const fw = W0 * (0.22 + 0.4 * clamp(dt / 0.25, 0, 1)); if (big < 1.2) for (let x = -fw; x < fw; x++) { const v = hash2(Math.round(e.x + x) >> 1, 5, S); if (v < 0.35 + 1.1 * u + 0.3 * Math.abs(x / fw)) continue; q.fillStyle = T[v > 0.85 ? 0 : 1]; q.fillRect(Math.round(e.x + x), Math.round(e.y + 1 + 5 * (hash2(Math.round(e.x + x) >> 2, 9, S) - 0.4)), 1, 1); }
};
Object.assign(SOUNDS, {
  a4Wet(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.16, { filter: 'bandpass', f0: 700 * k, f1: 260 * k, q: 0.9, gain: 0.2 * g, attack: 0.004 }); S.thump(t, { f0: 120 * k, f1: 48, dur: 0.12, gain: 0.24 * g }); },
  a4Splash(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.42, { filter: 'bandpass', f0: 1700 * k, f1: 420, q: 0.7, gain: 0.24 * g, attack: 0.006 }); S.thump(t, { f0: 110 * k, f1: 36, dur: 0.26, gain: 0.32 * g }); [0.08, 0.15, 0.24, 0.31].forEach((d, i) => S.pluck(t + d, { f: (620 + 240 * i) * k, gain: 0.014 * g, dur: 0.06 })); },
});

// a word with nobody to go over (the pier's HEAVE! is one) goes over whoever is nearest: the numbers are kept by who they belong to, and drawing one that
// belongs to nobody threw an error on every frame, which stopped the fight
{ const n0 = View.num; View.num = function (u, x) { if (!u && this.F) { const L = this.F.units.filter(h => !h.down && !h.off && this.of(h)); u = L.sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (!u) return null; return n0.call(this, u, ...Array.prototype.slice.call(arguments, 1)); } return n0.apply(this, arguments); }; }

// ---------------------------------------------------------------- the bosses' own hits, one shape each (named in a4boss-hooks.js; e.T dark to light, e.dir the way the blow goes)
// a lantern opened in your face: three beams of it past you, the middle one longest, white where they leave the glass, and nothing where you stand
FX_KINDS.a4Lamp = (q, e, u, dt) => {
  const R = e.R * bxPop(dt, 0.06), T = e.T, shut = bxFade(u, 0.34), D = e.dir || 1; if (R < 2) return;
  for (const [a, L, W] of [[-0.56, 1.3, 0.24], [0.02, 1.95, 0.32], [0.56, 1.15, 0.22]]) {
    const c = Math.cos(a) * D, s = Math.sin(a), r0 = R * (0.34 + 0.5 * shut), r1 = R * L * (1 + 0.1 * u), w1 = R * W * (1 - 0.8 * shut), nx = -s, ny = c; if (r1 <= r0) continue;
    for (let r = r0; r <= r1; r += 0.7) { const k = (r - r0) / (r1 - r0), w = 0.8 + (w1 - 0.8) * k, n = Math.ceil(w * 1.4); for (let j = -n; j <= n; j++) { const X = Math.round(e.x + c * r + nx * j / 1.4), Y = Math.round(e.y + s * r + ny * j / 1.4), f = Math.abs(j) / (n || 1), out = Math.max(0, (k - 0.52) / 0.48) * 1.02 + shut * 0.5 + (f > 0.8 ? 0.18 : 0); if (bayer(X, Y) < out) continue; fxPx(q, X, Y, k < 0.3 && f < 0.6 ? T[4] : k < 0.62 && f < 0.72 ? T[3] : T[2]); } }
  }
};
// sand (or anything) standing up on both sides of where something long came down: thick tongues that lean away with a torn edge, and fall
FX_KINDS.a4Crown = (q, e, u, dt) => {
  const R = e.R, T = e.T, k0 = bxPop(dt, 0.09), drop = 230 * Math.max(0, dt - 0.1) ** 2, fade = bxFade(u, 0.46);
  for (const [m, h0, w0] of [[0.42, 1.22, 0.19], [0.78, 0.94, 0.17], [1.08, 0.56, 0.13]]) for (const s of [-1, 1]) {
    const v = hash2(Math.round(m * 10), s + 2, e.seed), H = R * h0 * (0.84 + 0.32 * v) * k0, out = R * (0.2 + 0.62 * m), x = e.x + s * R * m * 0.72, n = Math.ceil(H * 1.7), W = R * w0;
    for (let j = 0; j <= n; j++) { const g = j / n, y = Math.round(e.y + 2 - H * Math.sin(g * 1.4) / Math.sin(1.4) + drop * g * g), cx = x + s * out * g * g, w = W * Math.pow(1 - g, 0.62) * (1 + 0.1 * Math.sin(j * 0.5 + v * 9)) + 0.5; for (let z = -Math.ceil(w); z <= w; z++) { const X = Math.round(cx + z); if (!bxKeep(X, y, fade, e.seed)) continue; const f = z / w * -s; fxPx(q, X, y, f > 0.66 ? T[4] : f > 0.12 ? T[3] : f > -0.55 ? T[2] : T[1]); } }          // (the side of it toward the light is the bright one)
    for (let j = 0; j < 4; j++) { const p = hash2(j, s + 5, e.seed + m * 9), d = dt * (70 + 90 * p); if (p < fade) continue; q.fillStyle = T[j % 2 ? 3 : 2]; q.fillRect(Math.round(x + s * (out + d * 0.7)), Math.round(e.y - H * (0.7 + 0.3 * p) - d * 0.35 + 210 * dt * dt), 2, 2); }
  }
};
// boards broken across: they fly out of the place, long and thin and snapped at the ends, turning over, then fall. e.a: which way the middle one points
FX_KINDS.a4Splint = (q, e, u, dt) => {
  const R = e.R, T = e.T, D = e.dir || 1, k0 = bxPop(dt, 0.07), fade = bxFade(u, 0.56), n = e.n || 6, mid = e.a == null ? -Math.PI / 2 : e.a;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, e.seed), a = mid + ((i + 0.5) / n - 0.5) * (e.fan || 3.5) + (h(1) - 0.5) * 0.36, L = R * (0.62 + 0.62 * h(2)), W = Math.max(1.6, R * (0.05 + 0.032 * h(3))) * (e.wide || 1), go = R * (0.26 + 0.42 * easeOut(clamp(dt / 0.34, 0, 1)) * (0.6 + 0.8 * h(5))) * k0, tw = a + (h(4) - 0.5) * 5 * Math.max(0, dt - 0.04), X = e.x + Math.cos(a) * D * go, Y = e.y + Math.sin(a) * go + 210 * Math.max(0, dt - 0.1) ** 2, c = Math.cos(tw) * D, s = Math.sin(tw), nx = -s, ny = c, up = ny < 0 ? 1 : -1, len = L * Math.min(1, k0);
    for (let z = -W; z <= W; z += 0.6) { const c0 = 5 * hash2(Math.floor((z + W) / 1.6), i, 3), c1 = 9 * hash2(Math.floor((z + W) / 1.6), i, 8); for (let r = c0; r <= len - c1; r += 0.7) { const x = Math.round(X + c * r + nx * z), y = Math.round(Y + s * r + ny * z); if (!bxKeep(x, y, fade, e.seed)) continue; const f = z / W * up; fxPx(q, x, y, r > len - c1 - 1.4 || r < c0 + 0.8 ? T[4] : f > 0.5 ? T[3] : f < -0.6 ? T[1] : T[2]); } }
  }
};
// the hour: the twelve marks of a clock's face round you, struck one after the other, and the last at the top, the biggest
FX_KINDS.a4Hour = (q, e, u, dt) => {
  const R = e.R, T = e.T, fade = bxFade(u, 0.48);
  for (let i = 1; i <= 12; i++) {
    const t0 = (i - 1) * 0.011, d = dt - t0; if (d <= 0) continue; const a = i / 12 * TAU - Math.PI / 2, big = i === 12, main = i % 3 === 0, k = bxPop(d, 0.05), sh = Math.sin(d * 80 + i) * 1.6 * Math.max(0, 1 - d / 0.25), r0 = R * (0.78 + 0.16 * easeOut(clamp(d / 0.4, 0, 1))) + sh, L = R * (big ? 0.62 : main ? 0.4 : 0.22) * k, W = R * (big ? 0.085 : main ? 0.066 : 0.042), c = Math.cos(a), s = Math.sin(a);
    for (let r = 0; r <= L; r += 0.7) { const w = W * (big || main ? (r < L * 0.75 ? 0.55 + 0.6 * r / L : 1.8 * (1 - r / L) + 0.55) : 1), n = Math.ceil(w * 1.4); for (let j = -n; j <= n; j++) { const X = Math.round(e.x + c * (r0 + r) - s * j / 1.4), Y = Math.round(e.y + s * (r0 + r) + c * j / 1.4); if (bxKeep(X, Y, fade, e.seed)) fxPx(q, X, Y, Math.abs(j) > n - 1 && n > 1 ? T[1] : j * (c + s) < 0 ? T[4] : T[3]); } }
  }
};
// a gong: three thick bows of it either side of you, each a little after the last, shivering
FX_KINDS.a4Gong = (q, e, u, dt) => {
  const R = e.R, T = e.T;
  for (let r = 0; r < 3; r++) { const d = dt - r * 0.05; if (d <= 0) continue; const k = bxPop(d, 0.06), fade = clamp((d - 0.24) / 0.42, 0, 1); if (fade >= 1) continue; const rr = R * (0.72 + 0.34 * r) * k + Math.sin(d * 90) * 2.2 * (1 - fade), arc = 0.92 - 0.13 * r, W = R * (0.115 - 0.024 * r), N = Math.ceil(rr * arc * 3); for (const s of [-1, 1]) for (let i = -N; i <= N; i++) { const a = i / N * arc, w = W * Math.sqrt(Math.max(0, 1 - (i / N) ** 2)), n = Math.ceil(w * 1.3); for (let j = -n; j <= n; j++) { const X = Math.round(e.x + s * Math.cos(a) * (rr + j / 1.3)), Y = Math.round(e.y + Math.sin(a) * (rr + j / 1.3)); if (bxKeep(X, Y, fade, e.seed)) fxPx(q, X, Y, j > n * 0.6 ? T[4] : j > -n * 0.3 ? T[3] : j > -n * 0.75 ? T[2] : T[1]); } } }
};
// the light off the ceiling comes down round you: its candles in a ring, every one of them flaring up and going out
FX_KINDS.a4Candles = (q, e, u, dt) => {
  const R = e.R, T = e.T, n = 9;
  const L = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.35; L.push([Math.sin(a), Math.cos(a), i]); } L.sort((p, o) => p[0] - o[0]);
  for (const [s, c, i] of L) {
    const d = dt - 0.012 * i, k = bxPop(d, 0.07); if (k <= 0) continue; const fade = bxFade(u, 0.5), go = 1 + 0.2 * easeOut(clamp(d / 0.4, 0, 1)), x = e.x + c * R * go, y = e.y + s * R * 0.36 * go + R * 0.22, sz = 0.8 + 0.24 * s, H = R * 0.62 * sz * k * (1 - 0.7 * fade), W = R * 0.15 * sz * (1 - 0.3 * fade), lean = c * 0.34 + 0.1 * Math.sin(d * 26 + i * 2);
    for (let j = 0; j <= H; j++) { const g = j / H, w = W * (g < 0.3 ? 0.55 + 1.5 * g : Math.pow((1 - g) / 0.7, 0.8)), cx = x + lean * H * g * g; for (let z = -Math.ceil(w); z <= w; z++) { const X = Math.round(cx + z), Y = Math.round(y - j); if (!bxKeep(X, Y, fade, e.seed)) continue; const f = Math.abs(z) / (w || 1); fxPx(q, X, Y, f > 0.76 || g > 0.84 ? T[1] : f > 0.46 || g > 0.64 ? T[2] : g < 0.1 ? T[2] : f < 0.3 && g < 0.42 ? T[4] : T[3]); } }
    q.fillStyle = '#e8dcc8'; if (fade < 0.6) q.fillRect(Math.round(x - 1.5 * sz), Math.round(y), Math.round(3 * sz), Math.round(6 * sz));
  }
};
// her star come down: one long point up and one each side, and it is empty in the middle, where you are
FX_KINDS.a4Star = (q, e, u, dt) => {
  const R = e.R * bxPop(dt, 0.07), T = e.T, fade = bxFade(u, 0.4); if (R < 2) return;
  for (const [a, L, W] of [[-Math.PI / 2, 2.05, 0.17], [0, 1.5, 0.14], [Math.PI, 1.5, 0.14], [Math.PI / 2, 0.72, 0.13], [-Math.PI / 4, 0.86, 0.09], [-Math.PI * 0.75, 0.86, 0.09]]) bxShard(q, e.x + Math.cos(a) * R * 0.3, e.y + Math.sin(a) * R * 0.3, a, R * (L - 0.3) * (1 - 0.35 * fade), R * W * (1 - 0.5 * fade), T, clamp(fade * 1.2, 0, 1), e.seed);
};
// a plate smashed: two halves of it and a bit off the edge, going three ways and turning over, and you can still see it was a plate
FX_KINDS.a4Crock = (q, e, u, dt) => {
  const R = e.R, T = e.T, D = e.dir || 1, k0 = bxPop(dt, 0.06), fade = bxFade(u, 0.56), G = e.gilt || '#94642c';
  for (const [i, a, sp, big, far] of [[0, -2.55, 1.48, 1, 0.62], [1, -0.72, 1.36, 1, 0.66], [2, -1.6, 0.62, 0.92, 0.94]]) {
    const h = j => hash2(i, j, e.seed), r = R * 0.5 * big * Math.min(1, 0.4 + 0.6 * k0), go = R * (far + 0.34 * easeOut(clamp(dt / 0.34, 0, 1)) * (0.7 + 0.6 * h(3))) * k0, X = e.x + Math.cos(a) * D * go, Y = e.y + Math.sin(a) * go * 0.8 + 240 * Math.max(0, dt - 0.09) ** 2, rot = (D < 0 ? Math.PI - a : a) + (h(4) - 0.5) * 9 * dt, off = r * (sp > 1 ? 0.42 : 0.72), N = Math.ceil(r * 1.1), flat = 0.86 + 0.14 * Math.cos(dt * 9 + i);
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) {
      const px = x + Math.cos(rot) * off, py = y / flat + Math.sin(rot) * off, d = Math.hypot(px, py) / r, w = Math.atan2(Math.sin(Math.atan2(py, px) - rot), Math.cos(Math.atan2(py, px) - rot)), jag = 0.2 * (hash2(Math.floor(d * 5), i + (w > 0 ? 9 : 0), 5) - 0.5);
      if (d > 1 || Math.abs(w) > sp + jag) continue; const gx = Math.round(X + x), gy = Math.round(Y + y); if (!bxKeep(gx, gy, fade, e.seed)) continue;
      fxPx(q, gx, gy, d > 0.94 || (Math.abs(w) > sp + jag - 0.09 / Math.max(d, 0.12) && d > 0.1) ? T[0] : d > 0.86 ? G : d > 0.64 ? (py < 0 ? T[4] : T[3]) : d > 0.56 ? T[1] : py > 0.12 * r ? T[3] : T[2]);
    }
  }
};
// the corkscrew comes out: the turn of it, pulled out of you like a spring, the near side of every loop bright and the far side dark, and the cork gone off the end
FX_KINDS.a4Pop = (q, e, u, dt) => {
  const R = e.R, T = e.T, D = -(e.dir || 1), k0 = bxPop(dt, 0.09), fade = bxFade(u, 0.44), ax = -0.3, c = Math.cos(ax), s = Math.sin(ax), L = R * (1.75 + 0.5 * easeOut(clamp(dt / 0.4, 0, 1))) * k0, N = Math.ceil(R * 16), F = [];
  for (let i = 0; i <= N; i++) { const g = i / N, ph = g * TAU * 4.2 - dt * 13, A = R * 0.44 * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * g)), 0.7) * (1 + 0.25 * u), z = Math.cos(ph), al = R * 0.22 + L * g + z * A * 0.36, of = Math.sin(ph) * A; F.push([e.x + D * (c * al - s * of), e.y + s * al + c * of, z, (1.1 + 1.5 * (z + 1) / 2 * Math.sin(Math.PI * (0.1 + 0.8 * g))) * (R / 40)]); }
  for (const near of [0, 1]) for (const [X, Y, z, w] of F) { if ((z > 0) !== !!near) continue; for (let y = -Math.ceil(w); y <= w; y++) for (let x = -Math.ceil(w); x <= w; x++) { if (x * x + y * y > w * w + 0.4) continue; const gx = Math.round(X + x), gy = Math.round(Y + y); if (!bxKeep(gx, gy, fade, e.seed)) continue; fxPx(q, gx, gy, !near ? (y < 0 ? T[1] : T[0]) : y > w * 0.4 ? T[2] : y < -w * 0.3 && z > 0.35 ? T[4] : T[3]); } }
  const go = dt * R * 6.5, cx = e.x + D * c * (R * 1.9 * k0 + go), cy = e.y + s * (R * 1.9 * k0 + go) - 90 * dt + 330 * dt * dt, cc = Math.cos(dt * 22), z2 = Math.sin(dt * 22);
  if (u < 0.85) for (let i = -6; i <= 6; i += 0.7) for (let j = -3.4; j <= 3.4; j += 0.7) fxPx(q, Math.round(cx + cc * i - z2 * j), Math.round(cy + z2 * i + cc * j), Math.abs(j) > 2.5 || Math.abs(i) > 5.3 ? '#3c2414' : i > 3 ? '#d8b078' : '#a87440');
};

// ---------------------------------------------------------------- a swing's trail
// clbStreak went straight from frame to frame, so a fast swing came out with corners in it. This draws it as the round it was: the near end, the reach and the angle each go smoothly through every frame.
// First for area 4's acts 1 and 2; since 2026-12-24 for everybody who swings anything (?boost=old in the address: as it was). And it's painted now: a bright edge where the weapon's end went, and inside it
// strands that run the way it moved, each as long as it likes, with gaps between them. It used to thin out into a checkerboard
const a4Strand = Array.from({ length: 64 }, (_, i) => [hash2(i, 1, 23), hash2(i, 2, 23), hash2(i, 3, 23)]);
function a4Arc(q, e, t) {
  const L = e.v.clbTr; if (!L || L.length < 2) return; const life = e.hold || 0.13, N = e.T.length - 1, P = [];
  for (const s of L) { let g = Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x); const l = P[P.length - 1]; if (l) { while (g - l.v[2] > Math.PI) g -= TAU; while (g - l.v[2] < -Math.PI) g += TAU; } P.push({ t: s.t, f: s.f, v: [s.a.x, s.a.y, g, Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y)] }); }
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], A0 = L[i - 1], B0 = L[i], age1 = (t - b.t) / life, age0 = Math.min(1, (t - a.t) / life), far = Math.hypot(B0.b.x - A0.b.x, B0.b.y - A0.b.y); if (age1 > 1 || age1 < 0 || b.t < e.t0 || a.f !== b.f || far < 2.2) continue;
    const pr = i > 1 && P[i - 2].f === a.f ? P[i - 2] : null, nx = i + 1 < P.length && P[i + 1].f === b.f ? P[i + 1] : null, at = k => a.v.map((p, c) => { const d = b.v[c] - p; let m0 = pr ? (b.v[c] - pr.v[c]) / 2 : null, m1 = nx ? (nx.v[c] - p) / 2 : null; if (m0 == null) m0 = m1 == null ? d : 2 * d - m1; if (m1 == null) m1 = 2 * d - m0; const k2 = k * k, k3 = k2 * k; return p + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * d + (k3 - k2) * m1; });
    const n = Math.ceil(far * 1.35); for (let j = 0; j < n; j++) {
      const k = j / n, [ax, ay, g, len] = at(k), c = Math.cos(g), s = Math.sin(g), age = lerp(age0, age1, k), W0 = len * (e.wide || 0.6), wd = W0 * Math.min(1, 0.4 + age * 3), bx = ax + c * len, by = ay + s * len; if (len < 1) continue;
      for (let d = 0; d <= wd; d++) {
        const z = d / Math.max(1, W0), R = a4Strand[((d >> 1) + e.T.length * 7) & 63], end = d < 2 ? 1 : (1 - 0.72 * Math.pow(z, 0.7)) * (0.62 + 0.5 * R[0]); if (age > end || z > 0.24 && R[1] < 0.12 + 0.34 * z) continue;
        const h = z * 0.62 + (age / end) * 0.5 + (R[2] - 0.5) * 0.2; fxPx(q, Math.round(bx - c * d), Math.round(by - s * d), e.T[d < 2 && age < 0.62 ? 0 : clamp(Math.round(h * N), 0, N)]);
      }
    }
  }
}
{ const s0 = FX_KINDS.clbStreak; FX_KINDS.clbStreak = (q, e, u, dt, t) => (BOOST ? a4Arc(q, e, t) : s0(q, e, u, dt, t)); }

// ---------------------------------------------------------------- acts 1 and 2: their own hits, one shape each (named in shore-hooks.js and town-hooks.js; e.T dark to light)
// a picture painted pixel by pixel, quicker: it takes fillStyle ('#rrggbb') and fillRect as a canvas does, keeps the pixels itself, and puts them down all at once at done()
const a4Ink = c => {
  const g = c.getContext('2d'), W = c.width, H = c.height, im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer), M = new Map(); let k = 0;
  return { set fillStyle(s) { k = M.get(s); if (k === undefined) { const n = parseInt(s.slice(1), 16); M.set(s, k = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); } }, fillRect(x, y, w, h) { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) D[j * W + i] = k; }, done() { g.putImageData(im, 0, 0); } };
};
// a cannonball that has gone through: what it ploughed up curls back past you above and below in two pairs of horns, hot on the inside and smoke on the outside. Nothing in the middle but you
FX_KINDS.a4Shot = (q, e, u, dt) => {
  const R = e.R, T = e.T, D = e.dir || 1, k0 = bxPop(dt, 0.07), fade = bxFade(u, 0.36);
  for (const [m, len, w0, open] of [[-1, 1.9, 0.21, 0.98], [1, 1.45, 0.17, 0.62], [-1, 1.0, 0.13, 1.42], [1, 0.8, 0.11, 1.0]]) {
    const n = Math.ceil(R * len * 2.2), v = hash2(m + 3, Math.round(len * 10), e.seed);
    for (let i = 0; i < n; i++) {
      const g = i / n; if (g > k0 || g < fade * 0.96) continue; const go = 1 + 0.16 * u, X = e.x + D * R * (-0.42 + len * g * go), Y = e.y + m * R * (0.36 + open * 0.8 * Math.pow(g, 1.5)) - 14 * u * g, w = R * w0 * Math.pow(1 - g, 0.55) * Math.min(1, 0.35 + g * 5) * (1 + 0.24 * (hash2(Math.floor(g * 13 + v * 9), m + 2, e.seed) - 0.5)) + 0.6, N = Math.ceil(w * 1.3), tx = len, ty = m * open * 1.2 * Math.sqrt(g), l = Math.hypot(tx, ty), nx = -ty / l * D, ny = tx / l;
      for (let j = -N; j <= N; j++) { const f = j / N * m, x = Math.round(X + nx * j / 1.3 * m * m), y = Math.round(Y + ny * j / 1.3); if (f > 0.3 && bayer(x, y) < (f - 0.3) * 0.7 + g * 0.35 + fade * 0.4) continue; fxPx(q, x, y, T[clamp(Math.round(3.9 - 1.5 * (f + 1) - g * 1.5 - fade * 1.6), 0, 4)]); }
    }
  }
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), d = R * (0.5 + 5.2 * dt * (0.5 + h(1))), a = (h(2) - 0.5) * 1.5, s = 2 + Math.round(h(4) * 2); if (u > 0.5 + 0.4 * h(3)) continue; const x = Math.round(e.x + D * Math.cos(a) * d), y = Math.round(e.y + Math.sin(a) * d + 200 * dt * dt); q.fillStyle = T[0]; q.fillRect(x, y, s, s); q.fillStyle = T[i % 3 ? 2 : 3]; q.fillRect(x, y, s - 1, 1); }
};
// a brushful of suds: a collar of fat bubbles that comes up round one side of you and goes, bubble by bubble. Every one of them is empty, so you are there behind it
FX_KINDS.a4Suds = (q, e, u, dt) => {
  const R = e.R, T = e.T, D = e.dir || 1, n = 15;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, e.seed), g = i / (n - 1), d = dt - g * 0.05; if (d <= 0) continue; const k = bxPop(d, 0.07), end = 0.5 + 0.46 * h(1); if (u > end) { if (u < end + 0.09) for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + h(2), r = R * 0.2; fxPx(q, Math.round(e.x + D * Math.cos(-2.75 + 3.5 * g) * -R + Math.cos(a) * r), Math.round(e.y + Math.sin(-2.75 + 3.5 * g) * R * 0.86 - 30 * dt * h(3) + Math.sin(a) * r), T[4]); } continue; }
    const a = -2.75 + 3.5 * g, far = (0.92 + 0.24 * (h(4) - 0.5) + 0.22 * u) * Math.min(1, k), X = e.x - D * Math.cos(a) * R * far + Math.sin(dt * 5 + i) * 1.5, Y = e.y + Math.sin(a) * R * 0.86 * far - 30 * dt * h(3), r = R * (0.1 + 0.17 * Math.sin(Math.PI * (0.12 + 0.76 * g)) * (0.55 + 0.75 * h(5))) * k, N = Math.ceil(r);
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const z = Math.hypot(x, y) / r; if (z > 1) continue; const lit = (-x - y) / r, px = Math.round(X + x), py = Math.round(Y + y); if (z > 1 - 1.5 / r) fxPx(q, px, py, lit > 0.3 ? T[4] : lit > -0.6 ? T[3] : T[1]); else if (z > 0.52 && lit < -0.5 && bayer(px, py) < 0.62) fxPx(q, px, py, T[2]); else if (Math.abs(x + r * 0.42) < 1 && Math.abs(y + r * 0.42) < 1.4) fxPx(q, px, py, T[4]); else if (z > 0.6 && bayer(px, py) < 0.3) fxPx(q, px, py, T[2]); }
  }
};
// (end of acts 1 and 2)
